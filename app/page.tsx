'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { MessageSquarePlus, Sparkles } from 'lucide-react';
import { useCreateConversation } from '@/hooks/use-queries';

export default function HomePage() {
  const router = useRouter();
  const createMutation = useCreateConversation();

  const createNewConversation = () => {
    createMutation.mutate('New Conversation', {
      onSuccess: (data) => {
        router.push(`/chat/${data.id}`);
      },
    });
  };

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="text-center space-y-6 max-w-2xl">
        <div className="flex justify-center">
          <Sparkles className="size-16 text-primary" />
        </div>
        <h1 className="text-4xl font-bold">Welcome to Chat Assistant</h1>
        <p className="text-lg text-muted-foreground">
          Your AI-powered chat assistant with knowledge base. Ask questions, get answers,
          and build your personal knowledge repository.
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={createNewConversation} size="lg">
            <MessageSquarePlus className="size-5 mr-2" />
            Start New Chat
          </Button>
          <Button variant="outline" size="lg" onClick={() => router.push('/chat')}>
            View All Chats
          </Button>
        </div>
      </div>
    </div>
  );
}