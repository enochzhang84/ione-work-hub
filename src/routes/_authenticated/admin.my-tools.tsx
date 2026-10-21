import { createFileRoute } from '@tanstack/react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/toolbox/page-header';
import { ModuleManager } from '@/components/my-tools/ModuleManager';
import { ToolsWorkbenchPage } from '@/components/my-tools/ToolsWorkbench';
import { useT } from '@/i18n';

export const Route = createFileRoute('/_authenticated/admin/my-tools')({
  head: () => ({ meta: [
    { title: 'My Tools — ioneApps Toolbox Admin' },
    { name: 'description', content: 'LioneApps tool directory, nineteen real source-module candidates, dependency reviews and protected ZIP exports.' },
    { property: 'og:title', content: 'My Tools — ioneApps Toolbox Admin' },
    { property: 'og:description', content: 'Manage the imported LioneApps tool directory and review nineteen real source modules.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: MyToolsPage,
});

function MyToolsPage() {
  const t = useT();
  return <div className="space-y-6"><PageHeader title={t('admin.myTools')} /><Tabs defaultValue="tools"><TabsList><TabsTrigger value="tools">{t('myTools.directory')}</TabsTrigger><TabsTrigger value="modules">{t('myTools.modules')}</TabsTrigger></TabsList><TabsContent value="tools" forceMount className="mt-5 data-[state=inactive]:hidden"><ToolsWorkbenchPage /></TabsContent><TabsContent value="modules" className="mt-5"><ModuleManager /></TabsContent></Tabs></div>;
}