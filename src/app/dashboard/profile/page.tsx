'use client';

import { useUser, useFirestore, useDoc } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/auth';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';


export default function ProfilePage() {
  const { user: firebaseUser, loading: userLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = firebaseUser ? doc(firestore!, 'users', firebaseUser.uid) : null;
  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef);
  
  const [displayName, setDisplayName] = useState('');
  const [targetBand, setTargetBand] = useState<number | string>('');
  const [level, setLevel] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || firebaseUser?.displayName || '');
      setTargetBand(userProfile.targetBand || '');
      setLevel(userProfile.level || '');
    } else if (firebaseUser) {
      setDisplayName(firebaseUser.displayName || '');
    }
  }, [userProfile, firebaseUser]);
  
  const isLoading = userLoading || profileLoading;

  const handleSaveChanges = async () => {
    if (!firestore || !firebaseUser || !userProfileRef) return;
    
    setIsSaving(true);
    
    const updatedProfileData: Omit<UserProfile, 'id'> = {
        displayName: displayName,
        email: firebaseUser.email!,
        photoURL: firebaseUser.photoURL,
        createdAt: userProfile?.createdAt || serverTimestamp(),
        targetBand: Number(targetBand) || undefined,
        level: (level as UserProfile['level']) || undefined,
        isPremium: userProfile?.isPremium || false,
    };

    setDoc(userProfileRef, updatedProfileData, { merge: true })
      .then(() => {
        toast({
          title: "Profile Updated",
          description: "Your changes have been saved successfully.",
        });
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: userProfileRef.path,
          operation: 'update',
          requestResourceData: updatedProfileData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const avatarUrl = userProfile?.photoURL || firebaseUser?.photoURL || 'https://picsum.photos/seed/avatar1/100/100';

  return (
    <div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-8">Profile & Settings</h1>
        <Card>
            <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your profile and learning preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {isLoading ? (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-20 w-20 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-32" />
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-9 w-32" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-4">
                            <Image
                                src={avatarUrl}
                                width={80}
                                height={80}
                                alt="User Avatar"
                                className="rounded-full"
                                data-ai-hint="user avatar"
                            />
                            <div>
                                <h3 className="text-lg font-semibold">{displayName || firebaseUser?.displayName}</h3>
                                <p className="text-sm text-muted-foreground">{firebaseUser?.email}</p>
                                <Button variant="outline" size="sm" className="mt-2" disabled>Change Avatar</Button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} disabled={isSaving} />
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="level">Current Skill Level</Label>
                                <Select value={level} onValueChange={setLevel} disabled={isSaving}>
                                <SelectTrigger id="level">
                                    <SelectValue placeholder="Select your level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="target-score">Target Band Score</Label>
                                <Input id="target-score" type="number" step="0.5" value={targetBand} onChange={(e) => setTargetBand(e.target.value)} placeholder="e.g., 7.5" disabled={isSaving}/>
                            </div>
                         </div>
                    </>
                )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button onClick={handleSaveChanges} disabled={isSaving || isLoading}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </CardFooter>
        </Card>
         <Card className="mt-8">
            <CardHeader>
                <CardTitle>Subscription</CardTitle>
                <CardDescription>Manage your subscription plan.</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-6 w-48" /> : (
                  userProfile?.isPremium ? (
                     <p>You are on the <span className="font-semibold text-primary">Premium Plan</span>.</p>
                  ) : (
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <h3 className="font-semibold">Upgrade to Premium</h3>
                            <p className="text-sm text-muted-foreground">Unlock all features and maximize your score.</p>
                        </div>
                        <Button asChild>
                            <Link href="/dashboard/upgrade">Upgrade</Link>
                        </Button>
                    </div>
                  )
                )}
            </CardContent>
        </Card>
    </div>
  );
}
