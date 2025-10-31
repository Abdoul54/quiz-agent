'use server';

import { db } from '@/lib/db';
import { quizzes } from '@/lib/db/schema/quizzes';
import { eq, desc } from 'drizzle-orm';

/**
 * Save a quiz to the database
 */
export async function saveQuiz({
    topic,
    quizData,
    conversationId,
}: {
    topic: string;
    quizData: any;
    conversationId?: string;
}) {
    try {
        const [quiz] = await db
            .insert(quizzes)
            .values({
                topic,
                quizData,
                conversationId: conversationId || null,
            })
            .returning();

        return quiz;
    } catch (error) {
        console.error('❌ Error saving quiz:', error);
        throw new Error('Failed to save quiz');
    }
}

/**
 * Get all quizzes for a conversation
 */
export async function getQuizzesByConversation(conversationId: string) {
    try {
        const conversationQuizzes = await db
            .select()
            .from(quizzes)
            .where(eq(quizzes.conversationId, conversationId))
            .orderBy(desc(quizzes.createdAt));

        return conversationQuizzes;
    } catch (error) {
        console.error('❌ Error fetching quizzes:', error);
        throw new Error('Failed to fetch quizzes');
    }
}

/**
 * Get a single quiz by ID
 */
export async function getQuizById(quizId: string) {
    try {
        const [quiz] = await db
            .select()
            .from(quizzes)
            .where(eq(quizzes.id, quizId))
            .limit(1);

        return quiz;
    } catch (error) {
        console.error('❌ Error fetching quiz:', error);
        throw new Error('Failed to fetch quiz');
    }
}

/**
 * Delete a quiz
 */
export async function deleteQuiz(quizId: string) {
    try {
        await db.delete(quizzes).where(eq(quizzes.id, quizId));
        return { success: true };
    } catch (error) {
        console.error('❌ Error deleting quiz:', error);
        throw new Error('Failed to delete quiz');
    }
}

/**
 * Get all quizzes (for admin/overview)
 */
export async function getAllQuizzes() {
    try {
        const allQuizzes = await db
            .select()
            .from(quizzes)
            .orderBy(desc(quizzes.createdAt));

        return allQuizzes;
    } catch (error) {
        console.error('❌ Error fetching all quizzes:', error);
        throw new Error('Failed to fetch all quizzes');
    }
}