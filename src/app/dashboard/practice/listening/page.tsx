'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ListeningPracticePage() {
  return (
    <div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-8">Listening Practice</h1>
        <Card>
            <CardHeader>
                <CardTitle>Coming Soon!</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">This section will contain listening practice tests. Check back later!</p>
            </CardContent>
        </Card>
    </div>
  );
}