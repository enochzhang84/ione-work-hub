import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/chat')({ server: { handlers: { POST: async ({ request }) => {
  const { handleAIChat } = await import('@/lib/ai/chat.server');
  return handleAIChat(request, { url: process.env['SUPABASE_URL'], key: process.env['SUPABASE_PUBLISHABLE_KEY'], aiKey: process.env['LOVABLE_API_KEY'] });
} } } });