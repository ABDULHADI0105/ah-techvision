import { useEffect, useState } from 'react';
import { Asterisk, ArrowUpRight } from 'lucide-react';

const empty={services:[],projects:[],testimonials:[],packages:[],faqs:[],content:{}};
export async function api(path,options){options=options||{};let response=await fetch('/api'+path,{method:options.method||'GET',headers:Object.assign({'Content-Type':'application/json'},options.token?{Authorization:'Bearer '+options.token}:{}),body:options.body});let result=await response.json().catch(()=>({}));if(!response.ok){let error=new Error(result.error||'Something went wrong.');error.status=response.status;throw error;}return result;}
export function useSite(){let [data,setData]=useState(empty),[loading,setLoading]=useState(true);useEffect(()=>{let active=true;api('/public').then(result=>{if(active)setData(result);}).catch(error=>console.error(error)).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);return {...data,loading};}
export function sectionHref(id){return window.location.pathname==='/'?'#'+id:'/#'+id;}
export function Eyebrow({children,light}){return <div className={'eyebrow '+(light?'light':'')}><Asterisk size={14}/>{children}</div>}
export function Button({children,kind}){return <a href={sectionHref('contact')} className={'button button-'+(kind||'lime')}>{children}<ArrowUpRight size={16}/></a>}
