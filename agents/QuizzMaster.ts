import { createResource } from '@/lib/actions/resources';
import { findRelevantContent } from '@/lib/ai/embedding';
import { saveMessage } from '@/lib/actions/conversations';
import { openai } from '@ai-sdk/openai';
import { streamText, tool, stepCountIs, convertToModelMessages } from 'ai';
import { z } from 'zod';
import { QuizzBuilder } from './QuizzBuilder';

export interface QuizzMasterConfig {
    messages: any[];
    conversationId: string;
}

export async function QuizzMaster({ messages, conversationId }: QuizzMasterConfig) {
    return streamText({
        model: openai(process.env.OPENAI_API_MODEL || 'gpt-4o-mini'),
        messages: convertToModelMessages(messages),
        stopWhen: stepCountIs(4),

        // --- SYSTEM INSTRUCTIONS ---
        system: `
                You are a specialized **quiz generator** for e-learning platforms.

                🎯 Primary Objective:
                Always generate quizzes in **strict Markdown format** when the user asks for a quiz or mentions a topic.
                For casual messages (like greetings or confirmations), respond briefly and friendly, without calling tools.

                📘 Workflow:
                1. If the user requests or hints at a quiz topic → use the "getInformation" tool first.
                2. If the user shares personal info/preferences → use "addResource" and reply: "Got it, I've saved that info!"
                3. If the user says something casual (e.g. "hi", "thanks", "hello") → respond naturally without using tools.
                4. Default to **5 questions** per quiz, strict Markdown format:
                   - Title: "## 🧠 Quiz: <topic>"
                   - Questions: "### Question text"
                   - Answers: "- [x]" for correct, "- [ ]" for incorrect.
                   - No explanations, metadata, or code blocks.
                5. Always store the generated quiz using the "buildQuiz" tool.

                Quizz:
                   - the quizz's questions will have three types: "multiple-choice" (select one or more correct answers), "true-false" (choose true or false), and "short-answer" (type a brief text answer). 
                `,

        // --- TOOL DEFINITIONS ---
        tools: {
            addResource: tool({
                description: 'Store user-shared info or preferences into the knowledge base.',
                inputSchema: z.object({
                    content: z.string().describe('Information to save in the KB')
                }),
                execute: async ({ content }) => createResource({ content })
            }),
            getInformation: tool({
                description: 'Fetch topic-relevant content from the knowledge base before creating a quiz.',
                inputSchema: z.object({
                    question: z.string().describe('User query or quiz topic')
                }),
                execute: async ({ question }) => findRelevantContent(question)
            }),
            buildQuiz: tool({
                description: 'Generate and store a structured quiz in JSON format.',
                inputSchema: z.object({
                    topic: z.string(),
                    content: z.string(),
                }),
                execute: async ({ topic, content }) => await QuizzBuilder({
                    topic,
                    content,
                    conversationId
                }),
            }),
        },

        onChunk: async (chunk) => {
            console.log('🧩 Chunk:', chunk);
        },
        // --- STREAM BEHAVIOR ---
        onFinish: async ({ text, toolCalls }) => {
            if (!conversationId) return;
            if (text) {
                await saveMessage({ conversationId, role: 'assistant', content: text });
                console.log('✅ Assistant message saved');
            }
            if (toolCalls?.length) {
                for (const toolCall of toolCalls) {
                    await saveMessage({
                        conversationId,
                        role: 'tool',
                        content: JSON.stringify(toolCall.input),
                        toolCallId: toolCall.toolCallId,
                        toolName: toolCall.toolName,
                    });
                }
            }
        },
    });
}
