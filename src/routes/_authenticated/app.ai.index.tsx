import { createFileRoute } from '@tanstack/react-router';
import { AiPage } from '@/components/apps/AiAssistant';
export const Route = createFileRoute('/_authenticated/app/ai/')({
  head: () => ({ meta: [{ title: 'AI Assistant — ioneApps Toolbox' }, { name: 'description', content: 'Your private AI conversations with GPT-6 Astra.' }, { property: 'og:title', content: 'AI Assistant — ioneApps Toolbox' }, { property: 'og:description', content: 'Private AI conversations and account-owned history.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AiPage,
});