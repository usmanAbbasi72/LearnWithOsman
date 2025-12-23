'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ExercisesPage() {
  return (
    <div>
      <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-8">Exercises</h1>
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon!</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">This section will contain targeted exercises for vocabulary, grammar, and pronunciation. Check back later!</p>
        </CardContent>
      </Card>
    </div>
  );
}
