import {useEffect,useRef,useState} from 'react'
import {Award,BookOpen,Check,Crown,Flag,Puzzle,Sparkles,Target,Zap} from 'lucide-react'
import {profileReady} from './storage'
import type {Daily,Progress} from './storage'
import './journey.css'

const kinds={puzzle:'Puzzle',opening:'Opening',middlegame:'Strategy',endgame:'Endgame'}
const icons={puzzle:Puzzle,opening:BookOpen,middlegame:Target,endgame:Crown}
type Attempt=Progress['attempts'][number]
const solo=(a:Attempt)=>a.correct&&!a.hints

// Only count real learner attempts. Calendar days follow the existing local daily plan.
function week(p:Progress){
 const now=new Date()
 const days=Array.from({length:7},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i-6))
 const history=p.attempts.filter(a=>a.time>=days[0].getTime()&&a.time<=Date.now())
 const active=new Set(history.map(a=>new Date(a.time).toDateString()))
 const today=history.filter(a=>a.time>=days[6].getTime())
 const missed=new Set<string>(),recovered=new Set<string>()
 for(const a of today){
  if(!a.correct)missed.add(a.id)
  else if(solo(a)&&missed.has(a.id))recovered.add(a.id)
 }
 const independent=new Set(today.filter(solo).map(a=>a.id+' '+a.move))
 return {days,active,independent,clean:today.filter(solo).length,comebacks:recovered.size}
}

export function Journey({path,p}:{path:Daily,p:Progress}){
 const finished=path.index===path.steps.length
 const {days,active,independent,clean,comebacks}=week(p)
 return <section className={'journey'+(finished?' complete':'')} aria-label="Training journey">
  <div className="journey-main">
   <div className="journey-heading">{finished?<Award/>:<Flag/>}
    <strong>{finished?'All steps cleared':'Today’s route'}</strong>
    <small>{finished?'Nicely done':path.steps.length-path.index+' to go'}</small>
   </div>
   <ol>{path.steps.map(({kind,title},i)=>{
    const done=i<path.index,current=i===path.index,Icon=done?Check:icons[kind]
    return <li key={i} title={title} aria-current={current?'step':undefined} className={done?'earned':''}>
     <span><Icon size={18}/></span>{kinds[kind]}
    </li>
   })}</ol>
   {!finished&&<div className="daily-challenge"><Sparkles size={15}/><span>{independent.size>=3?'Challenge complete · 3 different moves without hints':'Find 3 different moves without hints'}</span><b>{Math.min(3,independent.size)} / 3</b></div>}
   {finished&&<p role="status">{clean?clean+' correct '+(clean===1?'move':'moves')+' without hints today. ':'You worked through every part of your plan. '}
   {comebacks?'You recovered from '+comebacks+(comebacks===1?' mistake.':' mistakes.'):'Your next path starts tomorrow.'}</p>}
  </div>
  <div className="journey-week">
   <div className="journey-heading"><strong>Last 7 days</strong><small>{active.size} active</small></div>
   <div className="journey-days">{days.map(d=>{
    const label=d.toDateString(),played=active.has(label)
    return <span key={label} aria-label={label+(played?' practiced':'')} title={label}>{d.toLocaleDateString('en',{weekday:'short'}).slice(0,2)}
     <i className={played?'played':''}>{played&&<Check size={12}/>}</i></span>
   })}</div>
   <div className="journey-xp"><Zap size={14}/><progress max="100" value={p.xp%100} aria-label="XP toward next milestone"/>{100-p.xp%100} XP to {p.xp+100-p.xp%100}</div>
  </div>
 </section>
}

// Short, non-blocking feedback. Never grant extra points or replay an award on load.
export function Reward({p}:{p:Progress}){
 const prev=useRef(profileReady()?p:null),chain=useRef(0)
 const [notice,setNotice]=useState<{text:string}|null>(null)
 useEffect(()=>{
  const old=prev.current
  prev.current=profileReady()?p:null
  if(!old)return
  const a=p.attempts.at(-1)
  const gained=p.xp-old.xp
  if(p.attempts.length<old.attempts.length||gained<0){chain.current=0;setNotice(null);return}
  let text=''
  if(a&&p.attempts.length===old.attempts.length+1){
   chain.current=solo(a)?chain.current+1:0
   if(solo(a)&&old.attempts.at(-1)?.id===a.id&&!old.attempts.at(-1)?.correct)text='Nice recovery'
   else if([3,5,10].includes(chain.current))text=chain.current+' in a row without hints'
  }
  if(gained>0&&Math.floor(p.xp/100)>Math.floor(old.xp/100))text=Math.floor(p.xp/100)*100+' XP milestone'
  if(gained>0||text)setNotice({text:[text,gained>0?'+'+gained+' XP':''].filter(Boolean).join(' · ')})
 },[p])
 useEffect(()=>{
  if(!notice)return
  const timer=setTimeout(()=>setNotice(null),1950)
  return ()=>clearTimeout(timer)
 },[notice])
 return notice?<div className="move-reward" role="status"><Sparkles size={17}/>{notice.text}</div>:null
}
