import { user } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';

export default function ProfilePage() {
  return (
    <div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-8">Profile & Settings</h1>
        <Card>
            <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your profile and learning preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                    <Image
                        src={user.avatarUrl}
                        width={80}
                        height={80}
                        alt="User Avatar"
                        className="rounded-full"
                        data-ai-hint="user avatar"
                    />
                    <div>
                        <h3 className="text-lg font-semibold">{user.name}</h3>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <Button variant="outline" size="sm" className="mt-2">Change Avatar</Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" defaultValue={user.name} />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="level">Current Skill Level</Label>
                        <Select defaultValue={user.level}>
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
                        <Input id="target-score" type="number" step="0.5" defaultValue={user.targetBand} />
                    </div>
                 </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button>Save Changes</Button>
            </CardFooter>
        </Card>
         <Card className="mt-8">
            <CardHeader>
                <CardTitle>Subscription</CardTitle>
                <CardDescription>Manage your subscription plan.</CardDescription>
            </CardHeader>
            <CardContent>
                {user.isPremium ? (
                     <p>You are on the <span className="font-semibold text-primary">Premium Plan</span>.</p>
                ) : (
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <h3 className="font-semibold">Upgrade to Premium</h3>
                            <p className="text-sm text-muted-foreground">Unlock all features and maximize your score.</p>
                        </div>
                        <Button asChild>
                            <a href="/dashboard/upgrade">Upgrade</a>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
