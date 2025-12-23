'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  BookOpen,
  BotMessageSquare,
  Gem,
  LayoutDashboard,
  LineChart,
  Mic,
  PencilRuler,
  Settings,
  Headphones,
  BookMarked,
  Presentation,
} from 'lucide-react';
import { Logo } from '../shared/Logo';
import { user } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/practice', icon: Presentation, label: 'Practice Tests' },
  { href: '/dashboard/exercises', icon: BookMarked, label: 'Exercises' },
  { href: '/dashboard/progress', icon: LineChart, label: 'Progress' },
  { href: '/dashboard/partner', icon: BotMessageSquare, label: 'AI Partner', premium: true },
];

const practiceLinks = [
    { href: '/dashboard/practice/speaking', icon: Mic, label: 'Speaking' },
    { href: '/dashboard/practice/writing', icon: PencilRuler, label: 'Writing' },
    { href: '/dashboard/practice/listening', icon: Headphones, label: 'Listening' },
    { href: '/dashboard/practice/reading', icon: BookOpen, label: 'Reading' },
]

export default function AppSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === href;
    return pathname.startsWith(href);
  };
  
  const isPracticePage = pathname.startsWith('/dashboard/practice');

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
      <TooltipProvider>
        <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
          <Link href="/dashboard" className="mb-4">
             <Logo inApp />
          </Link>
          {navItems.map((item) => (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                <Link
                  href={item.href}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8 ${
                    isActive(item.href)
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="sr-only">{item.label}</span>
                  {item.premium && !user.isPremium && (
                     <Gem className="absolute -top-2 -right-2 h-4 w-4 text-yellow-400" fill="currentColor"/>
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          ))}
          {isPracticePage && (
              <div className="mt-4 border-t pt-4 flex flex-col items-center gap-4">
                   {practiceLinks.map((item) => (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.href}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8 ${
                            isActive(item.href)
                              ? 'bg-primary/20 text-primary'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          <item.icon className="h-5 w-5" />
                          <span className="sr-only">{item.label}</span>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  ))}
              </div>
          )}
        </nav>
        <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
            {!user.isPremium && (
                 <Tooltip>
                 <TooltipTrigger asChild>
                   <Link
                     href="/dashboard/upgrade"
                     className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-300/20 text-yellow-500 transition-colors hover:bg-yellow-300/30 md:h-8 md:w-8"
                   >
                     <Gem className="h-5 w-5" />
                     <span className="sr-only">Upgrade</span>
                   </Link>
                 </TooltipTrigger>
                 <TooltipContent side="right">Upgrade to Premium</TooltipContent>
               </Tooltip>
            )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/dashboard/profile"
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8 ${
                    isActive('/dashboard/profile')
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <Settings className="h-5 w-5" />
                <span className="sr-only">Settings</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">Settings</TooltipContent>
          </Tooltip>
        </nav>
      </TooltipProvider>
    </aside>
  );
}
