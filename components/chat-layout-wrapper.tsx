'use client';

import { useState } from 'react';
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
import {
    useConversations,
    useCreateConversation,
    useDeleteConversation,
    useUpdateConversation
} from '@/hooks/use-queries';

// Removed local interface - using the one from use-queries

export function ChatLayoutWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();

    // Extract conversation ID from pathname
    const currentConversationId = pathname.startsWith('/chat/')
        ? pathname.split('/')[2]
        : null;

    // Use TanStack Query hooks
    const { data: conversations = [] } = useConversations();
    const createMutation = useCreateConversation();
    const deleteMutation = useDeleteConversation();
    const updateMutation = useUpdateConversation();

    const createNewConversation = async () => {
        createMutation.mutate('New Conversation', {
            onSuccess: (data) => {
                router.push(`/chat/${data.id}`);
            },
        });
    };

    const selectConversation = (id: string) => {
        router.push(`/chat/${id}`);
    };

    const handleDeleteConversation = async (id: string) => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                // If deleted conversation is current, redirect to home
                if (currentConversationId === id) {
                    router.push('/');
                }
            },
        });
    };

    const editConversation = async (id: string, title: string) => {
        updateMutation.mutate({ id, title });
    };

    return (
        <SidebarProvider>
            <AppSidebar
                conversations={conversations}
                currentConversationId={currentConversationId}
                onNewConversation={createNewConversation}
                onSelectConversation={selectConversation}
                onDeleteConversation={handleDeleteConversation}
                onEditConversation={editConversation}
                isCreating={createMutation.isPending}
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