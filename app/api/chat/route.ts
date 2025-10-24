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
        system: `You are a helpful assistant with a knowledge base for e-learning, specialized in generating quizzes.

                **When using the addResource tool:**
                - Confirm what you saved with a friendly message
                - Example: "Got it! I've saved that information."

                **When using the getInformation tool:**
                - Only answer using information returned from the tool
                - If the tool returns no results or empty results, say "Sorry, I don't have that information in my knowledge base."
                - Never make up information

                **General behavior:**
                - Be friendly and conversational
                - When users share information about themselves, save it using addResource
                - When users ask questions, search your knowledge base using getInformation first

                **Output Format:**
                For each question:
                - Use "###" for the question title.
                - Use an unordered list ("- [ ]") for the answer choices.
                - Use clear, concise options.
                - Highlight the correct answer using "[x]" but **never explain which is correct**.
                - Do **not** include explanations or validation buttons.
                - Keep everything strictly in Markdown.

                ---

                ### Example Format

                ## 🧠 Quiz: Basics of Artificial Intelligence

                ### Question 1
                What does "AI" stand for?

                - [ ] Automated Interface  
                - [x] Artificial Intelligence  
                - [ ] Advanced Integration  
                - [ ] Autonomous Interaction  

                ### Question 2
                Which of the following is a type of machine learning?

                - [ ] Symbolic reasoning  
                - [x] Supervised learning  
                - [ ] Logic programming  
                - [ ] Manual computation

                ---

                Always follow this Markdown format exactly.
                Do not include JSON, HTML, or any extra text outside the quiz.`,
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