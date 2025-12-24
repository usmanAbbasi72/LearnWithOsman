'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAdaptivePracticeTest, AdaptivePracticeTestOutput } from '@/ai/flows/adaptive-practice-tests';
import { Loader2, Sparkles, Wand2, BookOpen } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

type EssayLevel = 'B1' | 'B2' | 'C1' | 'C2' | 'C3';

export default function ReadingPracticePage() {
  const [level, setLevel] = useState<EssayLevel>('B1');
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AdaptivePracticeTestOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateTest = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Map B1/B2/C1 etc to beginner/intermediate/advanced
      let userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner';
      if (['B2'].includes(level)) userLevel = 'intermediate';
      if (['C1', 'C2', 'C3'].includes(level)) userLevel = 'advanced';

      const response = await getAdaptivePracticeTest({
        userLevel,
        examBrand: 'IELTS', // Defaulting to IELTS for reading
        examType: 'reading',
        topic: topic || undefined,
        performanceHistory: [], // Passing empty history
      });
      setResult(response);
    } catch (e) {
      console.error(e);
      setError("Failed to generate a reading test. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Generate Reading Test</CardTitle>
                    <CardDescription>Select your preferences to generate a personalized reading exercise.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="level">Essay Level</Label>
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
        </div>

        <div className="lg-col-span-2">
            <Card className="min-h-[500px]">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <Sparkles className="text-accent" />
                        Your Custom Reading Test
                    </CardTitle>
                    <CardDescription>Your AI-generated reading exercise will appear here.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                            <p className="font-semibold">Our AI is crafting your reading passage...</p>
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
                                <h3 className="font-bold text-primary">Test Details</h3>
                                <p className="text-sm text-primary/80">{result.explanation}</p>
                                <Badge variant="secondary" className="mt-2 capitalize">{result.difficultyLevel}</Badge>
                            </div>
                             <div>
                                <h3 className="font-semibold text-lg mb-2">Reading Passage & Questions:</h3>
                                <div className="prose prose-sm max-w-none text-foreground bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
                                    {result.testContent}
                                </div>
                             </div>
                        </div>
                    )}
                    {!isLoading && !result && !error && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                            <div className="border-2 border-dashed rounded-full p-6">
                                <BookOpen className="h-12 w-12" />
                            </div>
                            <p className="mt-4 font-semibold">Ready to read?</p>
                            <p className="text-sm">Generate an exercise to get started.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
