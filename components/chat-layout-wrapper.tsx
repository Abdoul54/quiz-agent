'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppSidebar } from '@/components/app-sidebar';
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import { Toaster } from './ui/sonner';

interface Conversation {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

export function ChatLayoutWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isCreating, setIsCreating] = useState(false);

    // Extract conversation ID from pathname
    const currentConversationId = pathname.startsWith('/chat/')
        ? pathname.split('/')[2]
        : null;

    useEffect(() => {
        loadConversations();
    }, []);

    const loadConversations = async () => {
        try {
            const response = await fetch('/api/conversations');
            const data = await response.json();
            setConversations(data);
        } catch (error) {
            console.error('Error loading conversations:', error);
        }
    };

    const createNewConversation = async () => {
        setIsCreating(true);
        try {
            const response = await fetch('/api/conversations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: 'New Conversation' }),
            });
            const data = await response.json();
            setConversations([data, ...conversations]);
            router.push(`/chat/${data.id}`);
        } catch (error) {
            console.error('Error creating conversation:', error);
        } finally {
            setIsCreating(false);
        }
    };

    const selectConversation = (id: string) => {
        router.push(`/chat/${id}`);
    };

    const deleteConversation = async (id: string) => {
        try {
            await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
            setConversations(conversations.filter((c) => c.id !== id));

            // If deleted conversation is current, redirect to home
            if (currentConversationId === id) {
                router.push('/chat');
            }
        } catch (error) {
            console.error('Error deleting conversation:', error);
        }
    };

    const editConversation = async (id: string, title: string) => {
        try {
            await fetch(`/api/conversations/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title }),
            });

            // Update local state
            setConversations(
                conversations.map((c) => (c.id === id ? { ...c, title } : c))
            );
        } catch (error) {
            console.error('Error updating conversation:', error);
        }
    };

    return (
        <SidebarProvider>
            <AppSidebar
                conversations={conversations}
                currentConversationId={currentConversationId}
                onNewConversation={createNewConversation}
                onSelectConversation={selectConversation}
                onDeleteConversation={deleteConversation}
                onEditConversation={editConversation}
                isCreating={isCreating}
            />
            <SidebarInset>
                <header
                    className="flex h-16 sticky top-0 bg-background z-10 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        {/* <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                  <Breadcrumb>
                    <BreadcrumbList>
                      <BreadcrumbItem className="hidden md:block">
                        <BreadcrumbLink href="#">
                          Building Your Application
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                      <BreadcrumbSeparator className="hidden md:block" />
                      <BreadcrumbItem>
                        <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                      </BreadcrumbItem>
                    </BreadcrumbList>
                  </Breadcrumb> */}
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                    {children}
                    <Toaster />
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}