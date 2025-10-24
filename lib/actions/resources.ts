'use server';

import { db } from '@/lib/db';
import { embeddings, resources } from '@/lib/db/schema/resources';
import { generateEmbeddings } from '@/lib/ai/embedding';

export const createResource = async (input: { content: string }) => {
    try {
        console.log('🔵 Creating resource with content:', input.content);

        const [resource] = await db
            .insert(resources)
            .values({ content: input.content })
            .returning();

        console.log('✅ Resource created:', resource.id);

        const embeddingsData = await generateEmbeddings(input.content);
        console.log('🔵 Generated embeddings:', embeddingsData.length, 'chunks');

        await db.insert(embeddings).values(
            embeddingsData.map((embedding) => ({
                resourceId: resource.id,
                content: embedding.content,
                embedding: embedding.embedding,
            })),
        );

        console.log('✅ Embeddings inserted successfully');
        return 'Resource successfully created.';
    } catch (error) {
        console.error('❌ Error creating resource:', error);
        return 'Failed to create resource.';
    }
};