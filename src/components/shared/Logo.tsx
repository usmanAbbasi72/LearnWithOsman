import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, inApp = false }: { className?: string; inApp?: boolean }) {
  const href = inApp ? '/dashboard' : '/';
  return (
    <Link href={href} className={cn("flex items-center gap-2 text-xl font-bold font-headline text-primary", className)}>
      <Sparkles className="size-6 text-accent" />
      <span>AcePrepAI</span>
    </Link>
  );
}
