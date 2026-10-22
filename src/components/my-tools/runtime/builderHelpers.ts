import { useBuilderData } from './BuilderData';
import type { CompatRule, LineItem, SbProduct } from '@/lib/my-tools/runtime/solution-builder/types';
export function useProducts(categories:string[],_builderType?:string){const q=useBuilderData();return {...q,data:q.data?{products:q.data.products.filter(p=>categories.includes(p.category)) as SbProduct[]}:undefined};}
export function useCompatRules(){const q=useBuilderData();return {...q,data:q.data?.rules as CompatRule[]|undefined};}
export function productToLineItem(p:SbProduct,qty=1,category?:string):LineItem{return {id:p.id,kind:p.category.startsWith('service')?'service':'product',category:category??p.category,name_zh:p.name_zh,name_en:p.name_en,...(p.brand?{brand:p.brand}:{}),...(p.model?{model:p.model}:{}),qty,unit_price:Number(p.list_price)||0,install_fee:Number(p.install_fee)||0};}
export function pickerOptions(products:SbProduct[]|undefined,category:string){return (products??[]).filter(p=>p.category===category);}
export function pickById(products:SbProduct[]|undefined,id:string|null){return id?products?.find(p=>p.id===id):undefined;}