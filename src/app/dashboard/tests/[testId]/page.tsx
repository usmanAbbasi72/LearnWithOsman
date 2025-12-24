'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { AdaptivePracticeTestOutput } from '@/ai/flows/adaptive-practice-tests';
import { useToast } from '@/components/ui/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type TestStage = 'loading' | 'reading' | 'questions' | 'results' | 'error';
type UserAnswer = Record<number, string>;
type PracticeTest = {
  id: string;
  type: string;
  date: any;
  score: number;
  status: 'not_started' | 'in_progress' | 'completed';
  content: AdaptivePracticeTestOutput;
  userAnswers?: UserAnswer;
  examBrand?: string;
};

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const testId = params.testId as string;

  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const testDocRef = useMemo(() => {
    if (firestore && firebaseUser && testId) {
      return doc(firestore, 'users', firebaseUser.uid, 'tests', testId);
    }
    return null;
  }, [firestore, firebaseUser, testId]);

  const { data: testData, loading: testLoading, error: testError } = useDoc<PracticeTest>(testDocRef);
  
  const [stage, setStage] = useState<TestStage>('loading');
  const [timeLeft, setTimeLeft] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer>({});

  const score = useMemo(() => {
    if (!testData || !testData.content) return 0;
     let correctCount = 0;
      testData.content.questions.forEach((q, i) => {
          if ((userAnswers[i] || testData.userAnswers?.[i]) === q.correctAnswer) {
              correctCount++;
          }
      });
      return (correctCount / testData.content.questions.length) * 9;
  }, [testData, userAnswers]);

  // Set initial state from Firestore data
  useEffect(() => {
    if (testData) {
      if (testData.status === 'completed') {
        setUserAnswers(testData.userAnswers || {});
        setStage('results');
      } else if (testData.content) {
        setTimeLeft(testData.content.timeLimitSeconds);
        setStage('reading');
      }
    }
    if (testError) {
      setStage('error');
    }
  }, [testData, testError]);

  // Countdown timer effect
  useEffect(() => {
    if (stage === 'reading' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (stage === 'reading' && timeLeft === 0) {
      setStage('questions');
    }
  }, [stage, timeLeft]);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [questionIndex]: answer }));
  };

  const handleSubmitAnswers = async () => {
    if (!testData || !testDocRef) return;

    let correctCount = 0;
    testData.content.questions.forEach((q, i) => {
      if (userAnswers[i] === q.correctAnswer) {
        correctCount++;
      }
    });
    
    const finalScore = (correctCount / testData.content.questions.length) * 9; // IELTS band score out of 9
    
    const updatedData = {
      score: finalScore,
      status: 'completed' as const,
      userAnswers: userAnswers,
      completedAt: serverTimestamp(),
    };

    updateDoc(testDocRef, updatedData)
      .then(() => {
        setStage('results');
        toast({
          title: "Test Complete!",
          description: `You scored ${finalScore.toFixed(1)}.`
        })
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: testDocRef.path,
          operation: 'update',
          requestResourceData: updatedData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const pageLoading = userLoading || testLoading;

  if (pageLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-1/2" />
        <Card>
          <CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader>
          <CardContent><Skeleton className="h-40 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  if (stage === 'error' || !testData) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Test Not Found</AlertTitle>
        <AlertDescription>
          There was an error loading your test, or it may not exist. Please try generating a new one.
        </AlertDescription>
        <Button onClick={() => router.push('/dashboard/exercises')} className="mt-4">Go to Exercises</Button>
      </Alert>
    );
  }

  const renderContent = () => {
    switch (stage) {
      case 'reading':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center justify-between gap-2">
                <span>Reading Passage - {testData.examBrand}</span>
                <div className="flex items-center gap-2 text-xl font-semibold text-primary">
                  <Clock className="size-5" />
                  <span>{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</span>
                </div>
              </CardTitle>
              <CardDescription>{testData.content.explanation}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-foreground bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
                {testData.content.essayText}
              </div>
              <Button onClick={() => setStage('questions')} className="w-full mt-4">
                Start Questions
              </Button>
            </CardContent>
          </Card>
        );
      
      case 'questions':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Questions</CardTitle>
              <CardDescription>Answer the questions based on the passage you just read.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {testData.content.questions.map((q, qIndex) => (
                <div key={qIndex} className="space-y-3">
                  <p className="font-semibold">{qIndex + 1}. {q.questionText}</p>
                  <RadioGroup onValueChange={(value) => handleAnswerChange(qIndex, value)}>
                    {q.options.map((opt, oIndex) => (
                      <div key={oIndex} className="flex items-center space-x-2">
                        <RadioGroupItem value={opt} id={`q${qIndex}o${oIndex}`} />
                        <Label htmlFor={`q${qIndex}o${oIndex}`}>{opt}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              ))}
              <Button onClick={handleSubmitAnswers} className="w-full">
                Submit Answers
              </Button>
            </CardContent>
          </Card>
        );

      case 'results':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Your Results</CardTitle>
              <CardDescription>Here's how you performed on this test.</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-muted-foreground">You scored an estimated band score of</p>
              <p className="text-7xl font-bold text-primary">{score.toFixed(1)}</p>
              <div className="space-y-4 text-left pt-4">
                {testData.content.questions.map((q, i) => {
                  const finalUserAnswers = testData.userAnswers || userAnswers;
                  const userAnswer = finalUserAnswers[i];
                  const isCorrect = userAnswer === q.correctAnswer;
                  return (
                    <div key={i} className={`p-3 rounded-md border ${isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                      <p className="font-semibold">{i + 1}. {q.questionText}</p>
                      <div className="flex items-center mt-2">
                        {isCorrect ? <CheckCircle className="size-4 text-green-600 mr-2"/> : <XCircle className="size-4 text-red-600 mr-2"/>}
                        <p className="text-sm">Your answer: <span className={!isCorrect ? 'text-red-700 font-bold' : 'text-green-700 font-bold'}>{userAnswer || "No answer"}</span></p>
                      </div>
                      {!isCorrect && <p className="text-sm text-blue-700 font-bold mt-1 pl-6">Correct answer: {q.correctAnswer}</p>}
                    </div>
                  )
                })}
              </div>
              <Button onClick={() => router.push('/dashboard/progress')} className="w-full mt-4">
                View All Progress
              </Button>
            </CardContent>
          </Card>
        );
      
      default:
        return (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="size-12 animate-spin text-primary"/>
          </div>
        );
    }
  }

  return <div>{renderContent()}</div>;
}
