import home from '../pt-home.json'
import trainers from '../pt-trainers.json'
import basic from '../pt-basic.json'
import roadmap from '../pt-roadmap.json'
import assisted from '../pt-assisted.json'

const messages:Record<string,string>={...home,...trainers,...basic,...roadmap}
const lookup=(d:Record<string,string>,k:string)=>Object.hasOwn(d,k)?d[k]:undefined
const patterns=Object.entries(messages).filter(([k])=>k.includes('{0}')).sort(([a],[b])=>b.length-a.length).map(([k,v])=>{
 const parts=k.split(/\{\d+\}/)
 const re=new RegExp('^'+parts.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('(.+?)')+'$')
 return {re,v,anchor:parts.sort((a,b)=>b.length-a.length)[0]}
})
export type Language='en'|'pt'|'pt-auto'
const key='coach-language'
function initial():Language{
 const saved=localStorage.getItem(key)
 return saved==='pt'||saved==='pt-auto'?saved:'en'
}
export let language=initial()
const cache=new Map<string,string>()
export function setLanguage(next:Language){
 language=next
 cache.clear()
 document.documentElement.lang=next==='en'?'en':'pt-PT'
 localStorage.setItem(key,next)
}
document.documentElement.lang=language==='en'?'en':'pt-PT'
function translate(s:string,depth:number):string{
 const exact=lookup(messages,s)??(language==='pt-auto'?lookup(assisted,s):undefined)
 if(exact)return exact
 if(depth>4||!/[A-Za-z]{2}/.test(s))return s
 if(/^[a-h][1-8], /.test(s))return s.split(', ').map(x=>translate(x,depth+1)).join(', ')
 for(const {re,v,anchor} of patterns){
  if(!s.includes(anchor))continue
  const m=re.exec(s)
  if(m)return v.replace(/\{(\d+)\}/g,(_,n)=>translate(m[Number(n)+1]??'',depth+1))
 }
 if(s.includes(' · '))return s.split(' · ').map(x=>translate(x,depth+1)).join(' · ')
 return s
}
export function tr(s:string){
 if(language==='en'||!s.trim())return s
 const k=s.trim()
 let value=cache.get(k)
 if(value===undefined){
  value=translate(k,0)
  if(cache.size>5000)cache.clear()
  cache.set(k,value)
 }
 return s.replace(k,()=>value!)
}
function child(x:unknown):unknown{
 return typeof x==='string'?tr(x):Array.isArray(x)?x.map(child):x
}
// Translate only display strings, never component inputs, event handlers or stored chess data.
export function localize(type:unknown,raw:unknown){
 const props=raw as Record<string,unknown>
 if(language==='en'||!props||typeof type!=='string'&&typeof type!=='symbol'||props.translate==='no')return props
 const next={...props}
 if(type!=='textarea'&&type!=='script'&&type!=='style'&&type!=='code'&&props.className!=='coach-name'&&'children' in props)
  next.children=child(props.children)
 for(const key of ['aria-label','title','placeholder','alt'])if(typeof props[key]==='string')next[key]=tr(props[key])
 return next
}
