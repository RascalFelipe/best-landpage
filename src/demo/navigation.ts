import {notify} from './bridge';
export const useRouter=()=>({push:(href:string)=>notify('route',{href}),replace:(href:string)=>notify('route',{href}),back:()=>notify('route',{href:'/teacher/analytics'})});
export const useSearchParams=()=>new URLSearchParams(location.search);
