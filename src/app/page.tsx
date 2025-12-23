import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ArrowRight, BookOpen, BotMessageSquare, BrainCircuit, LineChart, Mic, PencilRuler } from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { placeholderImages } from '@/lib/placeholder-images.json';

const features = [
  {
    icon: <BrainCircuit className="size-8 text-primary" />,
    title: 'AI-Powered Scoring',
    description: 'Get instant, detailed feedback on your speaking and writing tests, mimicking real examiner scoring.',
  },
  {
    icon: <Mic className="size-8 text-primary" />,
    title: 'Speaking Analysis',
    description: 'Improve your pronunciation with syllable-level analysis and targeted exercises.',
  },
  {
    icon: <PencilRuler className="size-8 text-primary" />,
    title: 'Writing & Grammar',
    description: 'Receive band scores and grammar corrections from our AI acting as an IELTS Examiner.',
  },
  {
    icon: <BookOpen className="size-8 text-primary" />,
    title: 'Adaptive Practice',
    description: 'Practice tests that adjust to your skill level, ensuring you’re always challenged but not overwhelmed.',
  },
  {
    icon: <LineChart className="size-8 text-primary" />,
    title: 'Progress Tracking',
    description: 'Visualize your improvement with weekly charts and detailed history of all your test scores.',
  },
  {
    icon: <BotMessageSquare className="size-8 text-primary" />,
    title: 'AI Speaking Partner',
    description: 'Practice your conversational English with an AI partner that simulates a real speaking test.',
  },
];

export default function Home() {
  const heroImage = placeholderImages.find(p => p.id === "hero-landing");

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
            <Link href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</Link>
            <Link href="#contact" className="text-sm font-medium hover:text-primary transition-colors">Contact</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Log In</Link>
            </Button>
            <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative py-20 md:py-32">
           {heroImage && <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="container relative mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="font-headline text-4xl md:text-6xl font-bold text-primary-foreground tracking-tight" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.3)'}}>
                Unlock Your Global Future with AI
              </h1>
              <p className="mt-6 text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto" style={{textShadow: '1px 1px 2px rgba(0,0,0,0.5)'}}>
                AcePrepAI provides personalized, AI-driven preparation for IELTS and TOEFL. Achieve your dream score with tools designed for success.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Button size="lg" asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                  <Link href="/signup">
                    Start Your Free Trial
                    <ArrowRight className="ml-2 size-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 md:py-28 bg-card">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">A Smarter Way to Prepare</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Our platform leverages cutting-edge AI to provide a learning experience previously available only with a personal tutor.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="flex flex-col items-center text-center p-6 rounded-lg transition-all hover:bg-background/50 hover:shadow-lg">
                  {feature.icon}
                  <h3 className="mt-4 font-headline text-xl font-bold">{feature.title}</h3>
                  <p className="mt-2 text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary">Premium Access, Unbeatable Value</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Choose a plan that fits your goals and unlock your full potential.
              </p>
            </div>
            <div className="mt-12 mx-auto max-w-md">
              <Card className="shadow-2xl border-2 border-accent transform hover:scale-105 transition-transform duration-300">
                <CardHeader className="text-center">
                  <CardTitle className="font-headline text-2xl">Premium Bundle</CardTitle>
                  <CardDescription>All features included. One-time payment.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <div className="text-5xl font-bold my-4">
                    $49<span className="text-lg font-normal text-muted-foreground">/ lifetime</span>
                  </div>
                  <ul className="space-y-3 text-sm text-muted-foreground mb-6">
                    <li className="flex items-center"><Check className="size-4 text-accent mr-2"/>Unlimited AI Scoring</li>
                    <li className="flex items-center"><Check className="size-4 text-accent mr-2"/>Full Access to All Exercises</li>
                    <li className="flex items-center"><Check className="size-4 text-accent mr-2"/>Adaptive Practice Tests</li>
                    <li className="flex items-center"><Check className="size-4 text-accent mr-2"/>AI Speaking Partner</li>
                    <li className="flex items-center"><Check className="size-4 text-accent mr-2"/>Detailed Progress Analytics</li>
                  </ul>
                  <Button size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" asChild>
                    <Link href="/signup">Upgrade Now</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-card border-t">
        <div className="container mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row justify-between items-center">
          <Logo />
          <p className="text-sm text-muted-foreground mt-4 md:mt-0">&copy; {new Date().getFullYear()} AcePrepAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

const Check = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
