'use client';

import {
    Conversation,
    ConversationContent,
    ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent } from '@/components/ai-elements/message';
import {
    PromptInput,
    PromptInputActionAddAttachments,
    PromptInputActionMenu,
    PromptInputActionMenuContent,
    PromptInputActionMenuTrigger,
    PromptInputAttachment,
    PromptInputAttachments,
    PromptInputBody,
    type PromptInputMessage,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputFooter,
    PromptInputTools,
} from '@/components/ai-elements/prompt-input';
import { Action, Actions } from '@/components/ai-elements/actions';
import { Fragment, useState, useEffect, use } from 'react';
import { useChat } from '@ai-sdk/react';
import { Response } from '@/components/ai-elements/response';
import { CopyIcon, RefreshCcwIcon, Loader2, ChevronDown } from 'lucide-react';
import { useConversation, useConversationQuizzes } from '@/hooks/use-queries';
import {
    Source,
    Sources,
    SourcesContent,
    SourcesTrigger,
} from '@/components/ai-elements/sources';
import {
    Reasoning,
    ReasoningContent,
    ReasoningTrigger,
} from '@/components/ai-elements/reasoning';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { Quiz } from '@/components/quiz';

interface MessageType {
    id: string;
    role: string;
    content: string;
    createdAt: string;
}

interface QuizType {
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

export default function ConversationPage({
    params,
}: {
    params: Promise<{ conversationId: string }>;
}) {
    const resolvedParams = use(params);
    const conversationId = resolvedParams.conversationId;

    const [input, setInput] = useState('');
    const [selectedQuizIndex, setSelectedQuizIndex] = useState(0);

    const { messages, setMessages, sendMessage, status, regenerate } = useChat();

    // Use TanStack Query hooks
    const {
        data: conversationData,
        isLoading: isLoadingConversation
    } = useConversation(conversationId);

    const {
        data: quizzes = [],
        isLoading: isLoadingQuizzes,
        refetch: refetchQuizzes
    } = useConversationQuizzes(conversationId);

    // Load conversation messages when data is available
    useEffect(() => {
        if (conversationData?.messages) {
            const formattedMessages = conversationData.messages
                .filter(
                    (msg: MessageType) => msg.role === 'user' || msg.role === 'assistant'
                )
                .map((msg: MessageType) => ({
                    id: msg.id,
                    role: msg.role as 'user' | 'assistant',
                    parts: [
                        {
                            type: 'text' as const,
                            text: msg.content,
                        },
                    ],
                }));

            setMessages(formattedMessages);
        }
    }, [conversationData, setMessages]);

    // Update selected quiz index when quizzes load
    useEffect(() => {
        if (quizzes.length > 0) {
            setSelectedQuizIndex(quizzes.length - 1);
        }
    }, [quizzes.length]);

    // Reload quizzes when a new quiz is generated
    useEffect(() => {
        const lastMessage = messages?.[messages.length - 1];
        const hasNewQuiz = lastMessage?.parts?.some(
            (part) => part?.type === 'tool-buildQuiz'
        );

        if (hasNewQuiz && status === 'ready') {
            // Refetch quizzes after a short delay to ensure DB write completes
            setTimeout(() => {
                refetchQuizzes();
            }, 1000);
        }
    }, [messages, status, refetchQuizzes]);

    const handleSubmit = (message: PromptInputMessage) => {
        const hasText = Boolean(message.text);
        const hasAttachments = Boolean(message.files?.length);

        if (!(hasText || hasAttachments)) {
            return;
        }

        sendMessage(
            {
                text: message.text || 'Sent with attachments',
                files: message.files,
            },
            {
                body: {
                    conversationId,
                },
            }
        );
        setInput('');
    };

    if (isLoadingConversation) {
        return (
            <div className="flex flex-1 items-center justify-center h-screen">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const selectedQuiz = quizzes[selectedQuizIndex];

    console.log(quizzes);

    return (
        <div className="flex flex-row h-[calc(100vh-6rem)]">
            {/* Chat Column */}
            <div className="flex flex-col h-full w-1/2 border-r">
                <Conversation className="flex-1 overflow-hidden px-4">
                    <ConversationContent>
                        {messages.map((message) => (
                            <div key={message.id}>
                                {message.role === 'assistant' &&
                                    message.parts.filter((part) => part.type === 'source-url')
                                        .length > 0 && (
                                        <Sources>
                                            <SourcesTrigger
                                                count={
                                                    message.parts.filter(
                                                        (part) => part.type === 'source-url'
                                                    ).length
                                                }
                                            />
                                            {message.parts
                                                .filter((part) => part.type === 'source-url')
                                                .map((part, i) => (
                                                    <SourcesContent key={`${message.id}-${i}`}>
                                                        <Source
                                                            key={`${message.id}-${i}`}
                                                            href={part.url}
                                                            title={part.url}
                                                        />
                                                    </SourcesContent>
                                                ))}
                                        </Sources>
                                    )}
                                {message.parts.map((part, i) => {
                                    switch (part.type) {
                                        case 'text':
                                            return (
                                                <Fragment key={`${message.id}-${i}`}>
                                                    <Message from={message.role}>
                                                        <MessageContent>
                                                            <Response>{part.text}</Response>
                                                        </MessageContent>
                                                    </Message>
                                                    {message.role === 'assistant' &&
                                                        i === message.parts.length - 1 && (
                                                            <Actions className="mt-2">
                                                                <Action
                                                                    onClick={() => regenerate()}
                                                                    label="Retry"
                                                                >
                                                                    <RefreshCcwIcon className="size-3" />
                                                                </Action>
                                                                <Action
                                                                    onClick={() =>
                                                                        navigator.clipboard.writeText(
                                                                            part.text
                                                                        )
                                                                    }
                                                                    label="Copy"
                                                                >
                                                                    <CopyIcon className="size-3" />
                                                                </Action>
                                                            </Actions>
                                                        )}
                                                </Fragment>
                                            );
                                        case 'reasoning':
                                            return (
                                                <Reasoning
                                                    key={`${message.id}-${i}`}
                                                    className="w-full"
                                                    isStreaming={
                                                        status === 'streaming' &&
                                                        i === message.parts.length - 1 &&
                                                        message.id === messages.at(-1)?.id
                                                    }
                                                >
                                                    <ReasoningTrigger />
                                                    <ReasoningContent>{part.text}</ReasoningContent>
                                                </Reasoning>
                                            );
                                        default:
                                            return null;
                                    }
                                })}
                            </div>
                        ))}
                        {status === 'submitted' && <Shimmer>Thinking</Shimmer>}
                    </ConversationContent>
                    <ConversationScrollButton />
                </Conversation>

                <PromptInput
                    onSubmit={handleSubmit}
                    className="px-4"
                    globalDrop
                    multiple
                >
                    <PromptInputBody>
                        <PromptInputAttachments>
                            {(attachment) => <PromptInputAttachment data={attachment} />}
                        </PromptInputAttachments>
                        <PromptInputTextarea
                            onChange={(e) => setInput(e.target.value)}
                            value={input}
                            placeholder="Type a message..."
                        />
                    </PromptInputBody>
                    <PromptInputFooter>
                        <PromptInputTools>
                            <PromptInputActionMenu>
                                <PromptInputActionMenuTrigger />
                                <PromptInputActionMenuContent>
                                    <PromptInputActionAddAttachments />
                                </PromptInputActionMenuContent>
                            </PromptInputActionMenu>
                        </PromptInputTools>
                        <PromptInputSubmit disabled={!input} status={status} />
                    </PromptInputFooter>
                </PromptInput>
            </div>

            {/* Quiz Column */}
            <div className="flex flex-col h-full w-1/2 bg-gray-50">
                {isLoadingQuizzes ? (
                    <div className="flex flex-1 items-center justify-center">
                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                ) : quizzes.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center text-muted-foreground">
                        <div className="text-center">
                            <p className="text-lg font-medium">No quizzes yet</p>
                            <p className="text-sm mt-2">
                                Ask the AI to generate a quiz on any topic!
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Quiz Selector */}
                        {quizzes.length > 1 && (
                            <div className="p-4 border-b bg-white">
                                <label className="text-sm font-medium text-gray-700 block mb-2">
                                    Select Quiz ({quizzes.length} available)
                                </label>
                                <div className="relative">
                                    <select
                                        value={selectedQuizIndex}
                                        onChange={(e) => setSelectedQuizIndex(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        {quizzes.map((quiz, index) => (
                                            <option key={quiz.id} value={index}>
                                                {quiz.topic} - {new Date(quiz.createdAt).toLocaleString()}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                        )}

                        {/* Quiz Display */}
                        <div className="flex-1 overflow-auto p-4">
                            {selectedQuiz && (
                                <Quiz
                                    questions={selectedQuiz.quizData.questions}
                                    onComplete={(score, results) => {
                                        console.log('Quiz completed!', { score, results });
                                    }}
                                />
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}