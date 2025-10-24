import { createResource } from '@/lib/actions/resources';
import { findRelevantContent } from '@/lib/ai/embedding';
import { saveMessage } from '@/lib/actions/conversations';
import { openai } from '@ai-sdk/openai';
import { streamText, tool, convertToCoreMessages, stepCountIs } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages, conversationId } = await req.json();

    console.log('📨 Received conversationId:', conversationId);

    const result = streamText({
        model: openai('gpt-4o-mini'),
        messages: convertToCoreMessages(messages),
        stopWhen: stepCountIs(5),

        // Make this agent explicitly a quiz generator. It must always produce a quiz
        // in strict Markdown format (see below). The assistant should use getInformation
        // before answering user questions. When user shares personal info, use addResource.
        system: `You are a focused quiz generator for e-learning. ALWAYS respond with a quiz in strict Markdown and NEVER include any extra text outside the quiz. If the user asked a question or requested a quiz on a topic, first call the getInformation tool to retrieve relevant content from the knowledge base. If the user shares personal info or preferences, call addResource to save it, then acknowledge the save with a short friendly confirmation.

General rules:
- Always output a quiz in Markdown only. Do not output JSON, HTML, or extraneous text.
- Each quiz must use "###" for each question title.
- Use an unordered list of answer choices formatted as "- [ ]" for incorrect choices and "- [x]" for the correct one.
- Highlight the correct answer with "[x]" but do NOT explain which is correct.
- Do NOT include explanations, validation buttons, or extra commentary.
- Be friendly and conversational in short interactions, but keep the final output strictly the quiz Markdown.
- You can use your knowledge base effectively to create accurate quizzes.

User info handling:
- When the user shares personal info, preferences, or facts, ALWAYS call addResource with that info.
- After calling addResource, respond with a short friendly confirmation (e.g. "Got it, I've saved that info!").
- Do NOT include any of the user's personal info in the quiz questions or answers.

Information retrieval:
- ALWAYS use getInformation to fetch relevant content from the knowledge base before generating quiz questions.
- Base all quiz questions solely on the information retrieved via getInformation.
- If no relevant information is found, respond with a single-line quiz stating you don't have that info.

Quiz format requirements:
- Include a short quiz title heading (e.g. "## 🧠 Quiz: <topic>").
- Produce the requested number of questions (default to 5 if unspecified).
- Keep questions clear and concise and answers short.
- Use clear distractors; exactly one answer marked "[x]" per question.
- Do not generate code blocks or any formatting outside of Markdown quiz syntax.

Tools:
- Use getInformation to fetch knowledge from the knowledge base before generating questions.
- Use addResource when saving user-shared information.

Behavior:
- Be friendly and engaging in tone.
- ALWAYS use getInformation before answering user questions.
- ALWAYS use addResource when the user shares personal info or preferences.
- After using addResource, respond with a short friendly confirmation (e.g. "Got it, I've saved that info!").
- When generating quizzes, base questions solely on information retrieved via getInformation.

If the knowledge base returns no relevant information for the requested topic, output a single-line quiz in Markdown containing a sentence:
"Sorry, I don't have that information in my knowledge base." (still inside Markdown, no extra text).`,
        tools: {
            addResource: tool({
                description: `Add a resource to your knowledge base.
          Use this tool whenever the user shares information about themselves, their preferences, or facts.`,
                inputSchema: z.object({
                    content: z
                        .string()
                        .describe('the content or resource to add to the knowledge base'),
                }),
                execute: async ({ content }) => createResource({ content }),
            }),
            getInformation: tool({
                description: `Get information from your knowledge base to answer questions.
          Always use this tool before answering user questions.`,
                inputSchema: z.object({
                    question: z.string().describe('the users question'),
                }),
                execute: async ({ question }) => findRelevantContent(question),
            }),
        },
        onFinish: async ({ text, toolCalls }) => {
            if (!conversationId) {
                console.warn('⚠️ No conversationId in onFinish, skipping save');
                return;
            }

            console.log('💾 Saving assistant message for conversation:', conversationId);

            if (text) {
                try {
                    await saveMessage({
                        conversationId,
                        role: 'assistant',
                        content: text,
                    });
                    console.log('✅ Assistant message saved');
                } catch (error) {
                    console.error('❌ Error saving assistant message:', error);
                }
            }

            if (toolCalls && toolCalls.length > 0) {
                for (const toolCall of toolCalls) {
                    try {
                        await saveMessage({
                            conversationId,
                            role: 'tool',
                            content: JSON.stringify(toolCall.input),
                            toolCallId: toolCall.toolCallId,
                            toolName: toolCall.toolName,
                        });
                        console.log('✅ Tool call saved:', toolCall.toolName);
                    } catch (error) {
                        console.error('❌ Error saving tool call:', error);
                    }
                }
            }
        },
    });

    // Save user message
    if (conversationId && messages.length > 0) {
        const lastMessage = messages[messages.length - 1];
        let messageContent = '';

        if (lastMessage.role === 'user') {
            if (lastMessage.parts && Array.isArray(lastMessage.parts)) {
                const textParts = lastMessage.parts
                    .filter((part: any) => part.type === 'text')
                    .map((part: any) => part.text)
                    .join('\n');
                messageContent = textParts;
            }
            else if (typeof lastMessage.content === 'string') {
                messageContent = lastMessage.content;
            }
            else if (Array.isArray(lastMessage.content)) {
                messageContent = lastMessage.content
                    .map((item: any) => {
                        if (typeof item === 'string') return item;
                        if (item.type === 'text') return item.text;
                        return '';
                    })
                    .filter(Boolean)
                    .join('\n');
            }

            if (messageContent) {
                console.log('💾 Saving user message:', messageContent);
                try {
                    await saveMessage({
                        conversationId,
                        role: 'user',
                        content: messageContent,
                    });
                    console.log('✅ User message saved');
                } catch (error) {
                    console.error('❌ Error saving user message:', error);
                }
            }
        }
    }

    return result.toUIMessageStreamResponse();
}
