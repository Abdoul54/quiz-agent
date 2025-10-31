import { saveMessage } from '@/lib/actions/conversations';
import { QuizzMaster } from '@/agents/QuizzMaster';

export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages, conversationId } = await req.json();
    console.log('📨 Received conversationId:', conversationId);

    // ✅ STEP 1: Save the latest user message first
    if (conversationId && messages?.length > 0) {
        const last = messages[messages.length - 1];
        if (last.role === 'user') {
            let content = '';

            // Handle both `parts` and `content` structures
            if (Array.isArray(last.parts)) {
                content = last.parts
                    .filter((p: any) => p.type === 'text')
                    .map((p: any) => p.text)
                    .join('\n');
            } else if (typeof last.content === 'string') {
                content = last.content;
            } else if (Array.isArray(last.content)) {
                content = last.content
                    .map((c: any) =>
                        typeof c === 'string' ? c : c.type === 'text' ? c.text : ''
                    )
                    .join('\n');
            }

            if (content.trim()) {
                try {
                    await saveMessage({
                        conversationId,
                        role: 'user',
                        content,
                    });
                    console.log('✅ User message saved');
                } catch (err) {
                    console.error('❌ Error saving user message:', err);
                }
            }
        }
    }

    // ✅ STEP 2: Then stream the AI response using the QuizzMaster agent
    const result = await QuizzMaster({
        messages,
        conversationId,
    });

    return result.toUIMessageStreamResponse(); // ✅ Modern AI SDK stream helper
}
