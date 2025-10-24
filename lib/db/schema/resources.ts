import { pgTable, text, timestamp, vector, index } from 'drizzle-orm/pg-core';

export const resources = pgTable('resources', {
    id: text('id')
        .primaryKey()
        .$defaultFn(() => crypto.randomUUID()),
    content: text('content').notNull(),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt')
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const embeddings = pgTable(
    'embeddings',
    {
        id: text('id')
            .primaryKey()
            .$defaultFn(() => crypto.randomUUID()),
        resourceId: text('resourceId')
            .references(() => resources.id, { onDelete: 'cascade' })
            .notNull(),
        content: text('content').notNull(),
        embedding: vector('embedding', { dimensions: 1536 }),
        createdAt: timestamp('createdAt').notNull().defaultNow(),
        updatedAt: timestamp('updatedAt')
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => ({
        embeddingIndex: index('embeddingIndex').using(
            'hnsw',
            table.embedding.op('vector_cosine_ops'),
        ),
    }),
);