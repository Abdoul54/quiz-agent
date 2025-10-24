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
import { CopyIcon, RefreshCcwIcon, Loader2 } from 'lucide-react';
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

interface MessageType {
    id: string;
    role: string;
    content: string;
    createdAt: string;
}

export default function ConversationPage({
    params,
}: {
    params: Promise<{ conversationId: string }>;
}) {
    const resolvedParams = use(params);
    const conversationId = resolvedParams.conversationId;

    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const { messages, setMessages, sendMessage, status, regenerate } = useChat();

    useEffect(() => {
        loadConversation();
    }, [conversationId]);

    const loadConversation = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/conversations/${conversationId}`);
            const data = await response.json();

            const formattedMessages = data.messages
                .filter(
                    (msg: MessageType) => msg.role === 'user' || msg.role === 'assistant'
                )
                .map((msg: MessageType) => ({
                    id: msg.id,
                    role: msg.role,
                    parts: [
                        {
                            type: 'text',
                            text: msg.content,
                        },
                    ],
                }));

            setMessages(formattedMessages);
        } catch (error) {
            console.error('Error loading conversation:', error);
        } finally {
            setIsLoading(false);
        }
    };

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

    if (isLoading) {
        return (
            <div className="flex flex-1 items-center justify-center h-screen">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* Scrollable conversation */}
            <div className="flex-1 overflow-y-auto h-[calc(100vh-4rem)]">
                <Conversation className="relative w-full">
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
            </div>

            {/* Fixed input at the bottom */}
            <div className="sticky bottom-0 bg-background px-4 py-3">
                <PromptInput
                    onSubmit={handleSubmit}
                    className="mt-2"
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
        </div>
    );
}
