import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const conversations = pgTable('conversations', {
    id: text('id')
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    title: text('title'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt')
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const messages = pgTable('messages', {
    id: text('id')
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    conversationId: text('conversationId')
        .references(() => conversations.id, { onDelete: 'cascade' })
        .notNull(),
    role: text('role').notNull(), // 'user' | 'assistant' | 'system' | 'tool'
    content: text('content').notNull(),
    toolCallId: text('toolCallId'),
    toolName: text('toolName'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const conversationsRelations = relations(conversations, ({ many }) => ({
    messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
    conversation: one(conversations, {
        fields: [messages.conversationId],
        references: [conversations.id],
    }),
}));