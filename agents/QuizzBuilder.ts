import { z } from 'zod';
import { openai } from '@ai-sdk/openai';
import { streamObject } from 'ai';
import { saveQuiz } from '@/lib/actions/quizzes';

// 🧩 Define quiz schema with updated question structure
export const QuizSchema = z.object({
    topic: z.string(),
    questions: z.array(
        z.object({
            type: z.enum(['multiple-choice', 'single-choice', 'true-false']),
            question: z.string(),
            options: z.array(
                z.object({
                    text: z.string(),
                    correct: z.boolean(),
                })
            ),
        })
    ),
});

export type QuizType = z.infer<typeof QuizSchema>;

// ⚡ QuizzBuilder: streams a structured JSON quiz and stores it
export async function QuizzBuilder({
    topic,
    content,
    conversationId,
}: {
    topic: string;
    content: string;
    conversationId?: string;
}) {
    const system = `
    You are a precise quiz builder for e-learning platforms.
    Your job is to generate strictly valid JSON quizzes based ONLY on the provided topic and content.
    Follow the schema exactly — do NOT include Markdown, explanations, or metadata.
  `;

    const prompt = `
  Generate a quiz for the topic: "${topic}"
  Based on this content:
  """
  ${content}
  """
  
  Create 5 well-structured questions.
  
  For each question, follow this structure:
  {
    "type": "multiple-choice" | "single-choice" | "true-false",
    "question": "Your question text here",
    "options": [
      { "text": "Option text", "correct": true/false }
    ]
  }
  
  Guidelines:
  - Use "multiple-choice" when multiple answers can be correct
  - Use "single-choice" when only one answer is correct
  - Use "true-false" for yes/no or true/false questions
  - Only include "media" field if there's relevant educational media for the question
  - Ensure at least one correct answer per question
  - For multiple-choice, at least 2 options should be correct
  - For single-choice and true-false, exactly one option should be correct
  
  Return only valid JSON that matches the schema.
  `;

    // Stream the structured JSON quiz
    const { partialObjectStream, object } = streamObject({
        model: openai(process.env.OPENAI_API_MODEL || 'gpt-4o-mini'),
        schema: QuizSchema,
        schemaName: 'Quiz',
        schemaDescription: 'A structured quiz with topic, type, optional media, questions, and answers.',
        system,
        prompt,
    });

    // Optional: log the live partial stream (for debugging or UI preview)
    for await (const partial of partialObjectStream) {
        console.log('🧩 Partial quiz stream:', partial);
    }

    // Wait for the full structured object
    const finalQuiz = await object;

    // Save it to the database
    const result = await saveQuiz({
        topic: finalQuiz.topic,
        quizData: finalQuiz,
        conversationId,
    });

    console.log('✅ Quiz stored successfully:', finalQuiz.topic, result);
    return finalQuiz;
}