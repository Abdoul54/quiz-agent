'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageSquarePlus, Sparkles } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();

  const createNewConversation = async () => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Conversation' }),
      });
      const data = await response.json();
      router.push(`/chat/${data.id}`);
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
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