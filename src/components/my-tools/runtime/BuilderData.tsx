import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getMyToolsBuilderData } from '@/lib/my-tools/builder.functions';
export function useBuilderData(){const fn=useServerFn(getMyToolsBuilderData);return useQuery({queryKey:['my-tools','builder-data'],queryFn:()=>fn(),retry:false,staleTime:60000});}