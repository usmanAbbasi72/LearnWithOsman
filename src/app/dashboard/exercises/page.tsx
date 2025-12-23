'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAdaptivePracticeTest, AdaptivePracticeTestOutput } from '@/ai/flows/adaptive-practice-tests';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/auth';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

type ExamType = 'speaking' | 'listening' | 'reading' | 'writing';
type ExamBrand = 'IELTS' | 'TOEFL';
type UserLevel = 'beginner' | 'intermediate' | 'advanced';

export default function ExercisesPage() {
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = firebaseUser ? doc(firestore!, 'users', firebaseUser.uid) : null;
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);

  const [examBrand, setExamBrand] = useState<ExamBrand>('IELTS');
  const [examType, setExamType] = useState<ExamType>('speaking');
  const [userLevel, setUserLevel] = useState<UserLevel>('beginner');
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AdaptivePracticeTestOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateTest = async () => {
    if (!userLevel) {
        setError("Please select a skill level.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await getAdaptivePracticeTest({
        userLevel,
        examBrand,
        examType,
        topic: topic || undefined,
        performanceHistory: [], // Passing empty history for now
      });
      setResult(response);
    } catch (e) {
      console.error(e);
      setError("Failed to generate an adaptive test. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const pageLoading = userLoading || profileLoading;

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
                                <Select value={userLevel} onValueChange={(value) => setUserLevel(value as UserLevel)} disabled={isLoading}>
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
                                <Select value={examBrand} onValueChange={(value) => setExamBrand(value as ExamBrand)} disabled={isLoading}>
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
                                <Select value={examType} onValueChange={(value) => setExamType(value as ExamType)} disabled={isLoading}>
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
                                <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Environmental Issues" disabled={isLoading} />
                            </div>
                        </>
                    )}
                    <Button onClick={handleGenerateTest} disabled={isLoading || pageLoading} className="w-full">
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
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                            <p className="font-semibold">Our AI is creating your personalized test...</p>
                            <p className="text-sm">This may take a moment.</p>
                        </div>
                    )}
                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    {result && (
                        <div className="space-y-6 animate-in fade-in-50">
                            <div className="bg-primary/10 p-4 rounded-lg">
                                <h3 className="font-bold text-primary">Explanation</h3>
                                <p className="text-sm text-primary/80">{result.explanation}</p>
                                <Badge variant="secondary" className="mt-2 capitalize">{result.difficultyLevel}</Badge>
                            </div>
                             <div>
                                <h3 className="font-semibold text-lg mb-2">Test Content:</h3>
                                <div className="prose prose-sm max-w-none text-foreground bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
                                    {result.testContent}
                                </div>
                             </div>
                        </div>
                    )}
                    {!isLoading && !result && !error && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                            <div className="border-2 border-dashed rounded-full p-6">
                                <Wand2 className="h-12 w-12" />
                            </div>
                            <p className="mt-4 font-semibold">Ready to practice?</p>
                            <p className="text-sm">Generate an exercise to get started.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
