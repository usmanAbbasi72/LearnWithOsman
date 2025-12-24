
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAdaptivePracticeTest, AdaptivePracticeTestOutput } from '@/ai/flows/adaptive-practice-tests';
import { Loader2, Sparkles, Wand2, BookOpen, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

type EssayLevel = 'B1' | 'B2' | 'C1' | 'C2' | 'C3';
type ExamBrand = 'IELTS' | 'TOEFL';
type TestStage = 'config' | 'reading' | 'questions' | 'results';

export default function ReadingPracticePage() {
  const [level, setLevel] = useState<EssayLevel>('B1');
  const [examBrand, setExamBrand] = useState<ExamBrand>('IELTS');
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AdaptivePracticeTestOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [stage, setStage] = useState<TestStage>('config');
  const [timeLeft, setTimeLeft] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (stage === 'reading' && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (stage === 'reading' && timeLeft === 0) {
      setStage('questions');
    }
  }, [stage, timeLeft]);

  const handleGenerateTest = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner';
      if (['B2'].includes(level)) userLevel = 'intermediate';
      if (['C1', 'C2', 'C3'].includes(level)) userLevel = 'advanced';

      const response = await getAdaptivePracticeTest({
        userLevel,
        examBrand,
        examType: 'reading',
        topic: topic || undefined,
        performanceHistory: [],
      });
      setResult(response);
      setTimeLeft(response.timeLimitSeconds);
      setStage('reading');
      setUserAnswers({});
      setScore(null);

    } catch (e) {
      console.error(e);
      setError("Failed to generate a reading test. Please try again.");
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

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const FormCard = () => (
     <Card>
        <CardHeader>
            <CardTitle className="font-headline">Generate Reading Test</CardTitle>
            <CardDescription>Select your preferences to generate a personalized reading exercise.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="exam-brand">Exam Type</Label>
                <Select value={examBrand} onValueChange={(value) => setExamBrand(value as ExamBrand)} disabled={isLoading}>
                    <SelectTrigger id="exam-brand">
                        <SelectValue placeholder="Select an exam type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="IELTS">IELTS</SelectItem>
                        <SelectItem value="TOEFL">TOEFL</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="level">Difficulty Level</Label>
                <Select value={level} onValueChange={(value) => setLevel(value as EssayLevel)} disabled={isLoading}>
                    <SelectTrigger id="level">
                        <SelectValue placeholder="Select a level" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="B1">B1 (Intermediate)</SelectItem>
                        <SelectItem value="B2">B2 (Upper-Intermediate)</SelectItem>
                        <SelectItem value="C1">C1 (Advanced)</SelectItem>
                        <SelectItem value="C2">C2 (Proficient)</SelectItem>
                        <SelectItem value="C3">C3 (Mastery)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label htmlFor="topic">Topic (Optional)</Label>
                <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Space Exploration" disabled={isLoading} />
            </div>
            <Button onClick={handleGenerateTest} disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 />}
                {isLoading ? 'Generating Test...' : 'Generate Test'}
            </Button>
        </CardContent>
    </Card>
  );

  const ReadingContent = () => {
    if (!result) return null;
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
  };
  
  const QuestionsContent = () => {
    if (!result) return null;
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
  };
  
  const ResultsContent = () => {
    if (score === null || !result) return null;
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
                              <p className="text-sm">Your answer: <span className={!isCorrect ? 'text-red-700 font-bold' : ''}>{userAnswer}</span></p>
                              {!isCorrect && <p className="text-sm text-green-700 font-bold">Correct answer: {q.correctAnswer}</p>}
                          </div>
                      )
                  })}
                </div>
                <Button onClick={() => setStage('config')} className="w-full">
                    Take Another Test
                </Button>
            </CardContent>
        </Card>
    );
  };

  const renderContent = () => {
    if (isLoading) {
       return (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="font-semibold">Our AI is crafting your reading passage...</p>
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
    switch (stage) {
      case 'reading': return <ReadingContent />;
      case 'questions': return <QuestionsContent />;
      case 'results': return <ResultsContent />;
      case 'config':
      default:
        return (
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
              <div className="border-2 border-dashed rounded-full p-6">
                  <BookOpen className="h-12 w-12" />
              </div>
              <p className="mt-4 font-semibold">Ready to read?</p>
              <p className="text-sm">Generate an exercise to get started.</p>
          </div>
        );
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
            <FormCard />
        </div>

        <div className="lg:col-span-2">
            <div className="min-h-[500px]">
                {renderContent()}
            </div>
        </div>
    </div>
  );
}
