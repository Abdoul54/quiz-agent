"use client"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface RemoveConversationDialogProps {
    open: boolean
    onOpenChange: (state: { open: boolean; conversation: any }) => void
    conversation: {
        id: string
        title: string
    } | null
    onConfirm: () => void
}

export function RemoveConversationDialog({
    open,
    onOpenChange,
    conversation,
    onConfirm,
}: RemoveConversationDialogProps) {
    return (
        <AlertDialog
            open={open}
            onOpenChange={(isOpen) =>
                onOpenChange({ open: isOpen, conversation: null })
            }
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete Conversation?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete "{conversation?.title}"? This action
                        cannot be undone and all messages will be permanently deleted.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}