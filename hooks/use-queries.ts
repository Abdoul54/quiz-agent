'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Types
export interface Conversation {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

interface Message {
    id: string;
    role: string;
    content: string;
    createdAt: string;
}

interface ConversationWithMessages extends Conversation {
    messages: Message[];
}

export interface Quiz {
    id: string;
    conversationId: string;
    topic: string;
    quizData: {
        topic: string;
        questions: Array<{
            type: 'multiple-choice' | 'single-choice' | 'true-false';
            question: string;
            options: Array<{
                text: string;
                correct: boolean;
            }>;
        }>;
    };
    createdAt: string;
    updatedAt: string;
}

// Query Keys
export const conversationKeys = {
    all: ['conversations'] as const,
    detail: (id: string) => ['conversations', id] as const,
    quizzes: (id: string) => ['conversations', id, 'quizzes'] as const,
};

// Fetch functions
async function fetchConversations(): Promise<Conversation[]> {
    const response = await fetch('/api/conversations');
    if (!response.ok) {
        throw new Error('Failed to fetch conversations');
    }
    return response.json();
}

async function createConversation(title: string): Promise<Conversation> {
    const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
    });
    if (!response.ok) {
        throw new Error('Failed to create conversation');
    }
    return response.json();
}

async function fetchConversation(conversationId: string): Promise<ConversationWithMessages> {
    const response = await fetch(`/api/conversations/${conversationId}`);
    if (!response.ok) {
        throw new Error('Failed to fetch conversation');
    }
    return response.json();
}

async function fetchConversationQuizzes(conversationId: string): Promise<Quiz[]> {
    const response = await fetch(`/api/conversations/${conversationId}/quizzes`);
    if (!response.ok) {
        throw new Error('Failed to fetch quizzes');
    }
    return response.json();
}

async function deleteConversation(id: string): Promise<void> {
    const response = await fetch(`/api/conversations/${id}`, {
        method: 'DELETE'
    });
    if (!response.ok) {
        throw new Error('Failed to delete conversation');
    }
}

async function updateConversation({
    id,
    title
}: {
    id: string;
    title: string
}): Promise<Conversation> {
    const response = await fetch(`/api/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
    });
    if (!response.ok) {
        throw new Error('Failed to update conversation');
    }
    return response.json();
}

// Hooks
export function useConversations() {
    return useQuery({
        queryKey: conversationKeys.all,
        queryFn: fetchConversations,
    });
}

export function useConversation(conversationId: string) {
    return useQuery({
        queryKey: conversationKeys.detail(conversationId),
        queryFn: () => fetchConversation(conversationId),
        enabled: !!conversationId,
    });
}

export function useConversationQuizzes(conversationId: string) {
    return useQuery({
        queryKey: conversationKeys.quizzes(conversationId),
        queryFn: () => fetchConversationQuizzes(conversationId),
        enabled: !!conversationId,
    });
}

export function useCreateConversation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createConversation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: conversationKeys.all });
        },
    });
}

export function useDeleteConversation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteConversation,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: conversationKeys.all });
        },
    });
}

export function useUpdateConversation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateConversation,
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: conversationKeys.all });
            queryClient.invalidateQueries({ queryKey: conversationKeys.detail(variables.id) });
        },
    });
}
