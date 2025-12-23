'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  BookOpen,
  BotMessageSquare,
  Gem,
  LayoutDashboard,
  LineChart,
  Menu,
  Presentation,
  BookMarked,
  Settings,
  Mic,
  PencilRuler,
  Headphones,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useAuth, useUser } from '@/firebase';
import { Logo } from '../shared/Logo';
import { signOut } from 'firebase/auth';
import { useToast } from '../ui/use-toast';
import { Skeleton } from '../ui/skeleton';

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

function BreadcrumbNav() {
  const pathname = usePathname();
  const pathParts = pathname.split('/').filter(Boolean);

  return (
    <Breadcrumb className="hidden md:flex">
      <BreadcrumbList>
        {pathParts.map((part, index) => {
          const href = '/' + pathParts.slice(0, index + 1).join('/');
          const isLast = index === pathParts.length - 1;
          const label = part.charAt(0).toUpperCase() + part.slice(1);

          return (
            <React.Fragment key={href}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={href}>{label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}


export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const { user: firebaseUser, loading: userLoading } = useUser();
  const isPremium = false; // Replace with actual user data later

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/login');
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      console.error("Error signing out: ", error);
      toast({
        variant: 'destructive',
        title: "Logout Failed",
        description: "Could not log you out. Please try again.",
      });
    }
  };

  const isActive = (href: string) => pathname.startsWith(href);
  const isPracticePage = pathname.startsWith('/dashboard/practice');

  const avatarUrl = firebaseUser?.photoURL || 'https://picsum.photos/seed/avatar1/100/100';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <SheetTitle className="sr-only">Main Menu</SheetTitle>
          <nav className="grid gap-6 text-lg font-medium">
            <Logo inApp />
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-2.5 transition-colors ${
                    isActive(item.href) ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
                 {item.premium && !isPremium && (
                     <Gem className="ml-auto h-4 w-4 text-yellow-400" fill="currentColor"/>
                  )}
              </Link>
            ))}
             {isPracticePage && (
              <div className="mt-4 border-t pt-4 flex flex-col gap-4">
                   {practiceLinks.map((item) => (
                     <Link
                     key={item.href}
                     href={item.href}
                     className={`flex items-center gap-4 px-2.5 transition-colors ${
                         isActive(item.href) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                     }`}
                   >
                     <item.icon className="h-5 w-5" />
                     {item.label}
                   </Link>
                  ))}
              </div>
          )}
          </nav>
        </SheetContent>
      </Sheet>
      <BreadcrumbNav />
      <div className="relative ml-auto flex-1 md:grow-0" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {userLoading ? (
             <Skeleton className="h-9 w-9 rounded-full" />
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="overflow-hidden rounded-full"
            >
              <Image
                src={avatarUrl}
                width={36}
                height={36}
                alt="Avatar"
                className="overflow-hidden rounded-full"
                data-ai-hint="user avatar"
              />
            </Button>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>{firebaseUser?.displayName || 'My Account'}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild><Link href="/dashboard/profile">Settings</Link></DropdownMenuItem>
          <DropdownMenuItem>Support</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
