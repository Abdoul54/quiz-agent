"use client"

import * as React from "react"
import { useState } from "react"
import { PlusIcon, MessageSquare, MoreHorizontal, Trash2, Pencil } from "lucide-react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { RemoveConversationDialog } from "@/components/remove-conversation-dialog"

interface Conversation {
    id: string
    title: string
    createdAt: string
    updatedAt: string
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
    conversations: Conversation[]
    currentConversationId: string | null
    onNewConversation: () => void
    onSelectConversation: (id: string) => void
    onDeleteConversation: (id: string) => void
    onEditConversation?: (id: string, title: string) => void
    isCreating: boolean
}

export function AppSidebar({
    conversations,
    currentConversationId,
    onNewConversation,
    onSelectConversation,
    onDeleteConversation,
    onEditConversation,
    isCreating,
    ...props
}: AppSidebarProps) {
    const { isMobile } = useSidebar()
    const [dialogState, setDialogState] = useState<{
        open: boolean
        conversation: Conversation | null
    }>({
        open: false,
        conversation: null,
    })

    const handleDeleteConfirm = () => {
        if (dialogState.conversation) {
            onDeleteConversation(dialogState.conversation.id)
            setDialogState({ open: false, conversation: null })
        }
    }

    return (
        <>
            <Sidebar {...props}>
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <div className="flex items-center gap-2 px-2 py-1">
                                <MessageSquare className="size-5" />
                                <span className="font-semibold">Chat Assistant</span>
                            </div>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Conversations</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <Button
                                onClick={onNewConversation}
                                className="w-full mb-2"
                                disabled={isCreating}
                            >
                                <PlusIcon className="size-4 mr-2" />
                                New Chat
                            </Button>
                        </SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
                        <SidebarMenu>
                            {conversations.map((conversation) => (
                                <SidebarMenuItem key={conversation.id}>
                                    <SidebarMenuButton
                                        onClick={() => onSelectConversation(conversation.id)}
                                        isActive={currentConversationId === conversation.id}
                                        tooltip={conversation.title}
                                    >
                                        <div className="flex flex-col flex-1 min-w-0">
                                            <span className="truncate text-sm font-medium">
                                                {conversation.title}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(conversation.updatedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </SidebarMenuButton>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <SidebarMenuAction showOnHover>
                                                <MoreHorizontal />
                                                <span className="sr-only">More</span>
                                            </SidebarMenuAction>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            className="w-48 rounded-lg"
                                            side={isMobile ? "bottom" : "right"}
                                            align={isMobile ? "end" : "start"}
                                        >
                                            {onEditConversation && (
                                                <>
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            const newTitle = prompt(
                                                                "Enter new title:",
                                                                conversation.title
                                                            )
                                                            if (newTitle && newTitle !== conversation.title) {
                                                                onEditConversation(conversation.id, newTitle)
                                                            }
                                                        }}
                                                    >
                                                        <Pencil className="text-muted-foreground" />
                                                        <span>Rename</span>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                </>
                                            )}
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setDialogState({ open: true, conversation })
                                                }
                                            >
                                                <Trash2 className="text-destructive" />
                                                <span className="text-destructive">Delete</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <div className="text-xs text-muted-foreground px-2">
                                {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
                            </div>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>
            <RemoveConversationDialog
                open={dialogState.open}
                onOpenChange={setDialogState}
                conversation={dialogState.conversation}
                onConfirm={handleDeleteConfirm}
            />
        </>
    )
}