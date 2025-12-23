'use client';

import { useUser, useFirestore, useDoc } from '@/firebase';
import { getGreeting } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, BookOpen, Headphones, Mic, PencilRuler, Target, Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { recommendations } from '@/lib/data';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';

const StatCard = ({ icon, title, value, footer, isLoading }: { icon: React.ReactNode, title: string, value: string | number, footer: string, isLoading?: boolean }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <>
          <Skeleton className="h-8 w-1/2 mb-1" />
          <Skeleton className="h-4 w-3/4" />
        </>
      ) : (
        <>
          <div className="text-2xl font-bold">{value}</div>
          <p className="text-xs text-muted-foreground">{footer}</p>
        </>
      )}
    </CardContent>
  </Card>
);

const practiceLinks = [
    { href: '/dashboard/practice/speaking', icon: <Mic className="size-6 text-primary" />, title: 'Speaking', description: 'Practice your conversational skills.' },
    { href: '/dashboard/practice/writing', icon: <PencilRuler className="size-6 text-primary" />, title: 'Writing', description: 'Hone your essay and report writing.' },
    { href: '/dashboard/practice/listening', icon: <Headphones className="size-6 text-primary" />, title: 'Listening', description: 'Test your comprehension abilities.' },
    { href: '/dashboard/practice/reading', icon: <BookOpen className="size-6 text-primary" />, title: 'Reading', description: 'Improve your reading speed and accuracy.' },
];

export default function DashboardPage() {
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = firebaseUser ? doc(firestore!, 'users', firebaseUser.uid) : null;
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);

  const greeting = getGreeting();
  const isLoading = userLoading || profileLoading;

  const userName = userProfile?.displayName || firebaseUser?.displayName || 'Welcome';
  const targetBand = userProfile?.targetBand || 7.5; // Default or from profile
  const overallScore = 7.5; // Mock data, replace with real data later
  const progressToTarget = (overallScore / targetBand) * 100;

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <div>
            {isLoading ? (
                <>
                    <Skeleton className="h-9 w-64 mb-2" />
                    <Skeleton className="h-5 w-80" />
                </>
            ) : (
                <>
                    <h2 className="text-3xl font-bold tracking-tight font-headline">{greeting}, {userName}!</h2>
                    <p className="text-muted-foreground">Here's your dashboard for today. Keep up the great work!</p>
                </>
            )}
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Trophy className="h-4 w-4 text-muted-foreground" />} title="Overall Score" value={overallScore} footer="Based on last 4 tests" isLoading={isLoading} />
        <StatCard icon={<Target className="h-4 w-4 text-muted-foreground" />} title="Target Score" value={targetBand} footer="Your personal goal" isLoading={isLoading} />
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle className="text-sm font-medium">Progress to Target</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <>
                        <Skeleton className="h-8 w-1/4 mb-1" />
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full" />
                    </>
                ) : (
                    <>
                        <div className="text-2xl font-bold">{progressToTarget.toFixed(1)}%</div>
                        <p className="text-xs text-muted-foreground">You're on your way to achieving your goal of {targetBand}!</p>
                        <Progress value={progressToTarget} className="mt-2" />
                    </>
                )}
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4">
          <CardHeader>
            <CardTitle className="font-headline">Start a New Practice</CardTitle>
            <CardDescription>Choose a section to begin a new AI-powered practice test.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {practiceLinks.map(link => (
              <Link href={link.href} key={link.href} className="group">
                  <div className="p-4 border rounded-lg hover:bg-accent/20 transition-colors flex items-start gap-4">
                      {link.icon}
                      <div>
                          <h3 className="font-semibold">{link.title}</h3>
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                      </div>
                      <ArrowRight className="size-5 ml-auto text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">{recommendations.title}</CardTitle>
            <CardDescription>{recommendations.introduction}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recommendations.points.map((rec, index) => (
                <div key={index} className="flex items-start">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary mr-3 mt-1">
                      <span className="font-bold text-xs text-primary-foreground">{index + 1}</span>
                    </div>
                    <div>
                        <h4 className="font-semibold">{rec.title}</h4>
                        <p className="text-sm text-muted-foreground">{rec.description}</p>
                    </div>
                </div>
            ))}
            <Button variant="outline" className="w-full mt-4">
                View all exercises
                <ArrowRight className="size-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
