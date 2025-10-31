import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as resourcesSchema from './schema/resources';
import * as conversationsSchema from './schema/conversations';
import * as quizzesSchema from './schema/quizzes';

const connectionString = process.env.DATABASE_URL!;

// Disable prefetch as it's not supported for "Transaction" pool mode
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, {
    schema: {
        ...resourcesSchema,
        ...conversationsSchema,
        ...quizzesSchema
    }
});