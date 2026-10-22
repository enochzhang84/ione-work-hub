import { createFileRoute } from '@tanstack/react-router';
import { AiPage } from '@/components/apps/AiAssistant';
export const Route = createFileRoute('/_authenticated/app/ai/$conversationId')({
  head: () => ({ meta: [{ title: 'Private AI Conversation — ioneApps Toolbox' }, { name: 'description', content: 'Continue a private account-owned AI conversation.' }, { property: 'og:title', content: 'Private AI Conversation — ioneApps Toolbox' }, { property: 'og:description', content: 'Continue your private AI conversation and saved history.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }),
  component: AiPage,
});