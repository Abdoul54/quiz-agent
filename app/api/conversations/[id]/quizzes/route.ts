import { getQuizzesByConversation } from '@/lib/actions/quizzes';
import { NextResponse } from 'next/server';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const quizzes = await getQuizzesByConversation(id);

        return NextResponse.json(quizzes);
    } catch (error) {
        console.error('Error fetching quizzes for conversation:', error);
        return NextResponse.json(
            { error: 'Failed to fetch quizzes' },
            { status: 500 }
        );
    }
}