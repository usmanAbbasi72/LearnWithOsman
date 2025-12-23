'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Mic, Send, Sparkles, User } from 'lucide-react';
import { chatWithSpeakingPartner, ChatSpeakingPartnerInput } from '@/ai/flows/chat-speaking-partner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/firebase';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export default function AIPartnerPage() {
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user: firebaseUser } = useUser();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = async () => {
    if (!userInput.trim()) return;

    const newConversation: ChatMessage[] = [...conversation, { role: 'user', content: userInput }];
    setConversation(newConversation);
    setUserInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatWithSpeakingPartner({
        userInput: userInput,
        conversationHistory: newConversation.slice(0, -1),
      });

      setConversation([...newConversation, { role: 'assistant', content: response.response }]);
    } catch (e) {
      console.error(e);
      setError("Sorry, I couldn't get a response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [conversation]);
  
  useEffect(() => {
    setConversation([{ role: 'assistant', content: "Hello! I'm your AI speaking partner. Let's practice for your IELTS test. We can start with some introductory questions. Tell me about the town where you grew up."}])
  }, []);

  const userAvatar = firebaseUser?.photoURL || undefined;

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-primary">AI Speaking Partner</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Practice your speaking skills with an AI that simulates a real IELTS examiner.
        </p>
      </div>
      <Card className="max-w-3xl mx-auto">
        <CardHeader className="flex flex-row items-center gap-4">
            <Avatar>
                <AvatarFallback><Sparkles /></AvatarFallback>
            </Avatar>
            <div>
                <CardTitle className="font-headline">IELTS Examiner</CardTitle>
                <CardDescription>I will ask you questions like in a real test.</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
            <ScrollArea className="h-[450px] w-full p-4 border rounded-lg" ref={scrollAreaRef}>
                <div className="space-y-4">
                    {conversation.map((msg, index) => (
                        <div key={index} className={cn("flex items-end gap-2", msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                           {msg.role === 'assistant' && (
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback><Sparkles className="size-4" /></AvatarFallback>
                                </Avatar>
                           )}
                           <div className={cn(
                                "p-3 rounded-lg max-w-sm md:max-w-md",
                                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                            )}>
                                <p className="text-sm">{msg.content}</p>
                           </div>
                           {msg.role === 'user' && (
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={userAvatar} alt="User avatar" />
                                    <AvatarFallback><User className="size-4" /></AvatarFallback>
                                </Avatar>
                           )}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-end gap-2 justify-start">
                             <Avatar className="h-8 w-8">
                                <AvatarFallback><Sparkles className="size-4" /></AvatarFallback>
                            </Avatar>
                            <div className="p-3 rounded-lg bg-muted">
                                <Loader2 className="size-5 animate-spin text-primary" />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
            {error && (
                <Alert variant="destructive" className="mt-4">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="mt-4 flex gap-2">
                <Input 
                    placeholder="Type your response..."
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                    disabled={isLoading}
                    className="flex-1"
                />
                <Button onClick={handleSendMessage} disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                </Button>
                <Button variant="outline" size="icon" disabled={isLoading}><Mic /></Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}