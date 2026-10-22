import { createFileRoute } from '@tanstack/react-router';
import { MyToolsBrowser } from '@/components/my-tools/MyToolsBrowser';

export const Route = createFileRoute('/_authenticated/my-tools')({
  validateSearch: (search: Record<string, unknown>): {dockItem?:string} => typeof search['dockItem']==='string'?{dockItem:search['dockItem']}:{},
  head: () => ({ meta: [
    { title: 'My Tools — ioneApps Toolbox' },
    { name: 'description', content: 'Browse, search and use converters, calculators and everyday tools in your ioneApps workspace.' },
    { property: 'og:title', content: 'My Tools — ioneApps Toolbox' },
    { property: 'og:description', content: 'Browse, search and use everyday tools in one place.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: () => <div className="mx-auto h-[100dvh] max-w-7xl"><MyToolsBrowser /></div>,
});
