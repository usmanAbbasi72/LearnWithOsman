import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Gem } from 'lucide-react';
import Link from 'next/link';

const premiumFeatures = [
  "Unlimited AI Scoring & Feedback",
  "Full Access to All Exercises",
  "Adaptive Practice Tests",
  "AI Speaking Partner",
  "Detailed Pronunciation Analysis",
  "In-depth Progress Analytics",
  "Ad-free Experience"
];

export default function UpgradePage() {
  return (
    <div className="flex flex-col items-center justify-center text-center">
        <Gem className="size-16 text-yellow-500 mb-4" />
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary">Unlock Your Full Potential</h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
          Go premium to access our most powerful features and accelerate your journey to your dream score.
        </p>

        <div className="mt-12 w-full max-w-md">
            <Card className="shadow-2xl border-2 border-primary">
                <CardHeader className="bg-primary text-primary-foreground text-center rounded-t-lg">
                    <CardTitle className="font-headline text-2xl">Premium Bundle</CardTitle>
                    <CardDescription className="text-primary-foreground/80">All features. One simple price.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="text-center mb-6">
                        <span className="text-5xl font-bold">$49</span>
                        <span className="text-muted-foreground">/ lifetime access</span>
                    </div>
                    <ul className="space-y-3">
                        {premiumFeatures.map((feature, index) => (
                             <li key={index} className="flex items-start">
                                <Check className="size-5 text-accent mr-3 shrink-0 mt-0.5" />
                                <span className="text-muted-foreground">{feature}</span>
                             </li>
                        ))}
                    </ul>
                </CardContent>
                <CardFooter>
                    <Button size="lg" className="w-full" asChild>
                        <Link href="#">Proceed to Checkout</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  );
}
