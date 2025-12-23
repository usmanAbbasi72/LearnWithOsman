'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { weeklyProgressData, examHistory } from '@/lib/data';

const getBadgeVariant = (score: number) => {
    if (score >= 8.0) return 'default';
    if (score >= 6.5) return 'secondary';
    return 'destructive';
}

export default function ProgressPage() {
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
          <CardDescription>Your band scores over the last 7 days.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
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
                <Bar dataKey="speaking" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="writing" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reading" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="listening" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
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
              {examHistory.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{exam.date}</TableCell>
                  <TableCell>{exam.type}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getBadgeVariant(exam.score)}>{exam.score.toFixed(1)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{exam.feedback}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
