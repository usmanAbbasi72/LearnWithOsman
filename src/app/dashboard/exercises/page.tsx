'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAdaptivePracticeTest, AdaptivePracticeTestOutput } from '@/ai/flows/adaptive-practice-tests';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/auth';
import { Loader2, Sparkles, Wand2, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

type ExamType = 'speaking' | 'listening' | 'reading' | 'writing';
type ExamBrand = 'IELTS' | 'TOEFL';
type UserLevel = 'beginner' | 'intermediate' | 'advanced';
type TestStage = 'config' | 'reading' | 'questions' | 'results';

export default function ExercisesPage() {
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = firebaseUser ? doc(firestore!, 'users', firebaseUser.uid) : null;
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);

  const [examBrand, setExamBrand] = useState<ExamBrand>('IELTS');
  const [examType, setExamType] = useState<ExamType>('reading');
  const [userLevel, setUserLevel] = useState<UserLevel>('beginner');
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AdaptivePracticeTestOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [stage, setStage] = useState<TestStage>('config');
  const [timeLeft, setTimeLeft] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (userProfile?.level) {
      setUserLevel(userProfile.level.toLowerCase() as UserLevel);
    }
  }, [userProfile]);

  useEffect(() => {
    if (stage === 'reading' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (stage === 'reading' && timeLeft === 0) {
      setStage('questions');
    }
  }, [stage, timeLeft]);

  const handleGenerateTest = async () => {
    if (!userLevel) {
        setError("Please select a skill level.");
        return;
    }
    if (examType !== 'reading') {
        setError("This feature is currently only available for Reading tests.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);
    setStage('config');

    try {
      const response = await getAdaptivePracticeTest({
        userLevel,
        examBrand,
        examType,
        topic: topic || undefined,
        performanceHistory: [], // Passing empty history for now
      });
      setResult(response);
      setTimeLeft(response.timeLimitSeconds);
      setUserAnswers({});
      setScore(null);
      setStage('reading');
    } catch (e) {
      console.error(e);
      setError("Failed to generate an adaptive test. Please try again.");
      setStage('config');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setUserAnswers(prev => ({...prev, [questionIndex]: answer}));
  };

  const handleSubmitAnswers = () => {
    if (!result) return;
    let correctCount = 0;
    result.questions.forEach((q, i) => {
        if(userAnswers[i] === q.correctAnswer) {
            correctCount++;
        }
    });
    setScore((correctCount / result.questions.length) * 100);
    setStage('results');
  };

  const handleReset = () => {
    setStage('config');
    setResult(null);
    setError(null);
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const pageLoading = userLoading || profileLoading;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="font-semibold">Our AI is creating your personalized test...</p>
          <p className="text-sm">This may take a moment.</p>
        </div>
      );
    }
    
    if (error) {
      return (
          <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
          </Alert>
      );
    }

    if (stage === 'reading' && result) {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center justify-between gap-2">
              <span>Reading Passage</span>
              <div className="flex items-center gap-2 text-xl font-semibold text-primary">
                <Clock className="size-5" />
                <span>{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</span>
              </div>
            </CardTitle>
            <CardDescription>{result.explanation}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none text-foreground bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
              {result.essayText}
            </div>
            <Button onClick={() => setStage('questions')} className="w-full mt-4">
              Start Questions
            </Button>
          </CardContent>
        </Card>
      );
    }

    if (stage === 'questions' && result) {
      return (
          <Card>
              <CardHeader>
                  <CardTitle className="font-headline">Questions</CardTitle>
                  <CardDescription>Answer the questions based on the passage you just read.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                  {result.questions.map((q, qIndex) => (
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
    }
    
    if (stage === 'results' && result && score !== null) {
      return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Your Results</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">You scored</p>
                <p className="text-6xl font-bold text-primary">{score.toFixed(0)}%</p>
                <div className="space-y-4 text-left pt-4">
                  {result.questions.map((q, i) => {
                      const userAnswer = userAnswers[i];
                      const isCorrect = userAnswer === q.correctAnswer;
                      return (
                          <div key={i} className={`p-3 rounded-md ${isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                              <p className="font-semibold">{i+1}. {q.questionText}</p>
                              <p className="text-sm">Your answer: <span className={!isCorrect ? 'text-red-700 font-bold' : ''}>{userAnswer || "No answer"}</span></p>
                              {!isCorrect && <p className="text-sm text-green-700 font-bold">Correct answer: {q.correctAnswer}</p>}
                          </div>
                      )
                  })}
                </div>
                <Button onClick={handleReset} className="w-full">
                    Take Another Test
                </Button>
            </CardContent>
        </Card>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
        <div className="border-2 border-dashed rounded-full p-6">
          <Wand2 className="h-12 w-12" />
        </div>
        <p className="mt-4 font-semibold">Ready to practice?</p>
        <p className="text-sm">Generate an exercise to get started.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Generate Exercise</CardTitle>
                    <CardDescription>Select your preferences to generate a personalized practice test.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {pageLoading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="skill-level">Skill Level</Label>
                                <Select value={userLevel} onValueChange={(value) => setUserLevel(value as UserLevel)} disabled={isLoading || stage !== 'config'}>
                                    <SelectTrigger id="skill-level">
                                        <SelectValue placeholder="Select a level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="beginner">Beginner</SelectItem>
                                        <SelectItem value="intermediate">Intermediate</SelectItem>
                                        <SelectItem value="advanced">Advanced</SelectItem>
                                    </SelectContent>
                                </Select>
                                {userProfile?.level && <p className="text-xs text-muted-foreground">Your profile level is <span className="font-semibold">{userProfile.level}</span>. Set in <Link href="/dashboard/profile" className="underline">profile</Link>.</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="exam-brand">Exam Brand</Label>
                                <Select value={examBrand} onValueChange={(value) => setExamBrand(value as ExamBrand)} disabled={isLoading || stage !== 'config'}>
                                    <SelectTrigger id="exam-brand">
                                        <SelectValue placeholder="Select a brand" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="IELTS">IELTS</SelectItem>
                                        <SelectItem value="TOEFL">TOEFL</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="exam-type">Exam Type</Label>
                                <Select value={examType} onValueChange={(value) => setExamType(value as ExamType)} disabled={isLoading || stage !== 'config'}>
                                    <SelectTrigger id="exam-type">
                                        <SelectValue placeholder="Select an exam type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="speaking">Speaking</SelectItem>
                                        <SelectItem value="writing">Writing</SelectItem>
                                        <SelectItem value="reading">Reading</SelectItem>
                                        <SelectItem value="listening">Listening</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="topic">Topic (Optional)</Label>
                                <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Environmental Issues" disabled={isLoading || stage !== 'config'} />
                            </div>
                        </>
                    )}
                    <Button onClick={handleGenerateTest} disabled={isLoading || pageLoading || stage !== 'config'} className="w-full">
                        {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
                        {isLoading ? 'Generating Test...' : 'Generate Test'}
                    </Button>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-2">
            <Card className="min-h-[500px]">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <Sparkles className="text-accent" />
                        Your Custom Test
                    </CardTitle>
                    <CardDescription>Your AI-generated exercise will appear here.</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderContent()}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
