'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const getBadgeVariant = (score: number) => {
    if (score >= 8.0) return 'default';
    if (score >= 6.5) return 'secondary';
    return 'destructive';
}

type PracticeTest = {
  id: string;
  type: string;
  date: { seconds: number; nanoseconds: number; } | string;
  score: number;
  feedback: string;
  speaking?: number;
  writing?: number;
  reading?: number;
  listening?: number;
}

export default function ProgressPage() {
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const testsRef = useMemo(() => (firestore && firebaseUser) ? collection(firestore, 'users', firebaseUser.uid, 'tests') : null, [firestore, firebaseUser]);
  const allTestsQuery = useMemo(() => testsRef ? query(testsRef, orderBy('date', 'desc')) : null, [testsRef]);
  const recentTestsQuery = useMemo(() => testsRef ? query(testsRef, orderBy('date', 'desc'), limit(7)) : null, [testsRef]);
  
  const { data: examHistory, loading: historyLoading } = useCollection<PracticeTest>(allTestsQuery);
  const { data: weeklyTests, loading: weeklyLoading } = useCollection<PracticeTest>(recentTestsQuery);

  const isLoading = userLoading || historyLoading || weeklyLoading;

  const weeklyProgressData = useMemo(() => {
    if (!weeklyTests) return [];
    return weeklyTests.map(test => ({
      date: format(new Date((test.date as { seconds: number }).seconds * 1000), 'MMM d'),
      speaking: test.type === 'Speaking' ? test.score : undefined,
      writing: test.type === 'Writing' ? test.score : undefined,
      reading: test.type === 'Reading' ? test.score : undefined,
      listening: test.type === 'Listening' ? test.score : undefined,
    })).reverse(); // Reverse to show chronologically
  }, [weeklyTests]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary">Your Progress</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Track your performance and see how much you've improved.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Weekly Performance</CardTitle>
          <CardDescription>Your band scores over the last 7 tests.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            {isLoading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProgressData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} domain={[0, 9]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: 'var(--radius)',
                    }}
                  />
                  <Legend iconSize={10} />
                  <Bar dataKey="speaking" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Speaking" />
                  <Bar dataKey="writing" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Writing" />
                  <Bar dataKey="reading" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} name="Reading" />
                  <Bar dataKey="listening" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} name="Listening" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Exam History</CardTitle>
          <CardDescription>A detailed log of all your completed practice tests.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead>AI Feedback Summary</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                  </TableRow>
                ))
              )}
              {!isLoading && examHistory && examHistory.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{format(new Date((exam.date as { seconds: number }).seconds * 1000), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{exam.type}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getBadgeVariant(exam.score)}>{exam.score.toFixed(1)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground truncate max-w-xs">{exam.feedback}</TableCell>
                </TableRow>
              ))}
               {!isLoading && (!examHistory || examHistory.length === 0) && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                        You haven't completed any tests yet.
                    </TableCell>
                </TableRow>
               )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
