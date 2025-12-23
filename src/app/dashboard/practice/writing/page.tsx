'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { aiScoringAndFeedback, AIScoringAndFeedbackOutput } from '@/ai/flows/ai-scoring-and-feedback';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const writingPrompt = "Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer. What, in your opinion, should be the main function of a university?";

export default function WritingPracticePage() {
  const [essay, setEssay] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AIScoringAndFeedbackOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!essay.trim()) {
      setError("Please write an essay before submitting.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await aiScoringAndFeedback({
        submissionType: 'writing',
        submissionContent: `Task: ${writingPrompt}\n\nEssay: ${essay}`,
      });
      setResult(response);
    } catch (e) {
      setError("An error occurred while scoring your essay. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Writing Task 2</CardTitle>
            <CardDescription>{writingPrompt}</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Start writing your essay here..."
              className="min-h-[300px] text-base"
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              disabled={isLoading}
            />
            <Button onClick={handleSubmit} disabled={isLoading} className="mt-4 w-full">
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting for Scoring...</>
              ) : (
                <><Wand2 className="mr-2 h-4 w-4" /> Get AI Score & Feedback</>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Sparkles className="text-accent" />
              AI Feedback
            </CardTitle>
            <CardDescription>Your score and feedback will appear here once you submit your essay.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="font-semibold">Our AI examiner is reading your essay...</p>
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
              <div className="space-y-4 animate-in fade-in-50">
                 <div className="text-center bg-primary/10 p-6 rounded-lg">
                    <p className="text-sm font-medium text-primary">Estimated Band Score</p>
                    <p className="font-bold text-7xl text-primary">{result.bandScore.toFixed(1)}</p>
                 </div>
                 <div>
                    <h3 className="font-semibold text-lg mb-2">Detailed Feedback:</h3>
                    <div className="prose prose-sm max-w-none text-foreground bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
                        {result.feedback}
                    </div>
                 </div>
              </div>
            )}
            {!isLoading && !result && !error && (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-10">
                    <div className="border-2 border-dashed rounded-full p-6">
                        <Sparkles className="h-12 w-12" />
                    </div>
                    <p className="mt-4 font-semibold">Ready for your review</p>
                    <p className="text-sm">Complete your essay and hit submit.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
