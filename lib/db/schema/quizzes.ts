import { pgTable, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { conversations } from './conversations';

export const quizzes = pgTable('quizzes', {
    id: text('id')
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    conversationId: text('conversationId')
        .references(() => conversations.id, { onDelete: 'cascade' }),
    topic: text('topic').notNull(),
    quizData: jsonb('quizData').notNull(), // Stores the full quiz JSON
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt')
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const quizzesRelations = relations(quizzes, ({ one }) => ({
    conversation: one(conversations, {
        fields: [quizzes.conversationId],
        references: [conversations.id],
    }),
}));
