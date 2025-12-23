import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ArrowRight, BookOpen, Headphones, Mic, PencilRuler } from 'lucide-react';
import Link from 'next/link';

const practiceSections = [
    {
      icon: <Mic className="size-10 text-primary" />,
      title: 'Speaking',
      description: 'Practice with an AI partner and get instant feedback on fluency, pronunciation, and grammar.',
      href: '/dashboard/practice/speaking',
      status: 'Ready'
    },
    {
      icon: <PencilRuler className="size-10 text-primary" />,
      title: 'Writing',
      description: 'Submit essays and get AI-powered band scores and detailed grammar corrections.',
      href: '/dashboard/practice/writing',
      status: 'Ready'
    },
    {
      icon: <Headphones className="size-10 text-primary" />,
      title: 'Listening',
      description: 'Engage with human-like audio exercises and test your comprehension skills.',
      href: '/dashboard/practice/listening',
      status: 'Ready'
    },
    {
      icon: <BookOpen className="size-10 text-primary" />,
      title: 'Reading',
      description: 'Tackle adaptive reading passages that match your skill level and improve your speed.',
      href: '/dashboard/practice/reading',
      status: 'Ready'
    },
];


export default function PracticePage() {
  return (
    <div>
        <div className="mb-8">
            <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary">Practice Tests</h1>
            <p className="mt-2 text-lg text-muted-foreground">
                Select a section to begin an adaptive, AI-powered practice test.
            </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
            {practiceSections.map((section) => (
                 <Link href={section.href} key={section.title} className="group">
                    <Card className="h-full hover:border-primary transition-all hover:shadow-lg">
                        <CardHeader className="flex flex-row items-center gap-4">
                            {section.icon}
                            <div>
                                <CardTitle className="font-headline text-2xl">{section.title}</CardTitle>
                                <CardDescription>{section.description}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-accent font-semibold">{section.status}</span>
                                <div className="flex items-center text-muted-foreground group-hover:text-primary transition-colors">
                                    Start Practice <ArrowRight className="size-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                 </Link>
            ))}
        </div>
    </div>
  );
}
