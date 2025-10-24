'use server';

import { db } from '@/lib/db';
import { conversations, messages } from '@/lib/db/schema/conversations';
import { eq, desc } from 'drizzle-orm';

export async function createConversation(title?: string) {
    const [conversation] = await db
        .insert(conversations)
        .values({ title: title || 'New Conversation' })
        .returning();
    return conversation;
}

export async function getConversation(conversationId: string) {
    const conversation = await db.query.conversations.findFirst({
        where: eq(conversations.id, conversationId),
        with: {
            messages: {
                orderBy: [messages.createdAt],
            },
        },
    });
    return conversation;
}

export async function getConversations() {
    const allConversations = await db
        .select()
        .from(conversations)
        .orderBy(desc(conversations.updatedAt));
    return allConversations;
}

export async function saveMessage(data: {
    conversationId: string;
    role: string;
    content: string;
    toolCallId?: string;
    toolName?: string;
}) {
    const [message] = await db.insert(messages).values(data).returning();

    // Update conversation's updatedAt timestamp
    await db
        .update(conversations)
        .set({ updatedAt: new Date() })
        .where(eq(conversations.id, data.conversationId));

    return message;
}

export async function updateConversationTitle(
    conversationId: string,
    title: string
) {
    await db
        .update(conversations)
        .set({ title })
        .where(eq(conversations.id, conversationId));
}

export async function deleteConversation(conversationId: string) {
    await db.delete(conversations).where(eq(conversations.id, conversationId));
}