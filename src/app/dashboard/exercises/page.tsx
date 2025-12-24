'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAdaptivePracticeTest } from '@/ai/flows/adaptive-practice-tests';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { UserProfile } from '@/lib/auth';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/components/ui/use-toast';

type ExamType = 'speaking' | 'listening' | 'reading' | 'writing';
type ExamBrand = 'IELTS' | 'TOEFL';
type UserLevel = 'beginner' | 'intermediate' | 'advanced';

export default function ExercisesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = firebaseUser ? doc(firestore!, 'users', firebaseUser.uid) : null;
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);

  const [examBrand, setExamBrand] = useState<ExamBrand>('IELTS');
  const [examType, setExamType] = useState<ExamType>('reading');
  const [userLevel, setUserLevel] = useState<UserLevel>('beginner');
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile?.level) {
      setUserLevel(userProfile.level.toLowerCase() as UserLevel);
    }
  }, [userProfile]);

  const handleGenerateTest = async () => {
    if (!userLevel) {
      setError('Please select a skill level.');
      return;
    }
    if (examType !== 'reading') {
      setError('This feature is currently only available for Reading tests.');
      return;
    }
    if (!firestore || !firebaseUser) {
      setError('You must be logged in to generate a test.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Generate the test content from the AI flow
      const testContent = await getAdaptivePracticeTest({
        userLevel,
        examBrand,
        examType,
        topic: topic || undefined,
        performanceHistory: [], // Passing empty history for now
      });

      // 2. Save the generated test to Firestore
      const testsCollectionRef = collection(firestore, 'users', firebaseUser.uid, 'tests');
      
      const newTestData = {
        type: 'Reading',
        examBrand: examBrand,
        date: serverTimestamp(),
        score: 0, // Initial score
        status: 'not_started',
        content: testContent,
        userId: firebaseUser.uid,
      };

      const docRef = await addDoc(testsCollectionRef, newTestData)
        .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: testsCollectionRef.path,
            operation: 'create',
            requestResourceData: newTestData,
          });
          errorEmitter.emit('permission-error', permissionError);
          // Return null to indicate failure
          return null;
        });

      if (!docRef) {
        throw new Error("Failed to save the test to the database due to a permission error.");
      }

      // 3. Redirect to the new test page
      toast({
        title: 'Test Generated!',
        description: 'Redirecting you to your new practice test.',
      });
      router.push(`/dashboard/tests/${docRef.id}`);

    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Failed to generate a new test. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const pageLoading = userLoading || profileLoading;

  return (
    <div className="flex justify-center items-start pt-8">
        <div className="w-full max-w-xl">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <Wand2 className="text-primary"/>
                        Generate a New Exercise
                    </CardTitle>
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
                                        <SelectItem value="speaking" disabled>Speaking (coming soon)</SelectItem>
                                        <SelectItem value="writing" disabled>Writing (coming soon)</SelectItem>
                                        <SelectItem value="reading">Reading</SelectItem>
                                        <SelectItem value="listening" disabled>Listening (coming soon)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="topic">Topic (Optional)</Label>
                                <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Environmental Issues" disabled={isLoading} />
                            </div>
                        </>
                    )}

                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    
                    <Button onClick={handleGenerateTest} disabled={isLoading || pageLoading} className="w-full">
                        {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                        {isLoading ? 'Generating & Saving Test...' : 'Generate Test'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
