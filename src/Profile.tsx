import decisions from '../content/decisions/positions.json'
import {useState} from 'react'
import {Pencil, UserRound} from 'lucide-react'
import type {Progress} from './storage'
import {paths} from './phaseData'
import {routes} from './openings'
import './profile.css'

const basics = Object.values(import.meta.glob<{title:string,items:{id:string}[]}>('../content/basics/*.json',{eager:true,import:'default'}))
const beginner = basics.flatMap(m=>m.items.map(item=>item.id))
const middle = paths.middlegame.flatMap(stage=>stage.ids)
const endings = paths.endgame.flatMap(stage=>stage.ids)
const topics = new Map<string,string>()
for(const x of decisions) topics.set('best-'+x.id,'Best move · position '+(decisions.indexOf(x)+1))
for(const m of basics) for(const item of m.items) topics.set(item.id,m.title)
for(const stage of [...paths.middlegame,...paths.endgame]){
  for(const id of stage.ids) topics.set('drill-'+id,stage.name)
}

function nextFocus(p:Progress){
  const misses=new Map<string,number>()
  for(const a of p.attempts.slice(-30)){
    if(a.correct) continue
    const route=/^italian-(\d+)-/.exec(a.id)
    const topic=route?routes[Number(route[1])]?.title:topics.get(a.id)
    if(topic) misses.set(topic,(misses.get(topic)??0)+1)
  }
  const most=[...misses].sort((a,b)=>b[1]-a[1])[0]
  if(most) return <>Retry <strong>{most[0]}</strong>. You missed {most[1]} {most[1]===1?'move':'moves'} in this topic over your last {Math.min(30,p.attempts.length)} attempts.</>
  if(p.observation?.missed.length) return <>Practice finding {p.observation.missed.join(', ')} again in the observation trainer.</>
  if(!p.attempts.length) return 'Start with Read the board to practice finding squares and making captures.'
  return 'Try a line from memory in Openings to test your recall.'
}

type Props={p:Progress,save:(fn:(old:Progress)=>Progress)=>void}
export default function Profile({p,save}:Props){
  const [draft,setDraft]=useState<string|null>(null)
  const done=new Set(p.completed)
  const recalled=new Set(p.completed.flatMap(id=>/^italian-(\d+)-(?:black-)?recall$/.exec(id)?.slice(1)??[]))
  const domains:[string,number,number,string][]=[
    ['Basics',beginner.filter(id=>done.has(id)).length,beginner.length,'solved'],
    ['Openings',routes.filter((_,i)=>recalled.has(String(i))).length,routes.length,'lines recalled'],
    ['Middlegame',middle.filter(id=>done.has('drill-'+id)).length,middle.length,'solved'],
    ['Endgame',endings.filter(id=>done.has('drill-'+id)).length,endings.length,'solved'],
    ['Best move',decisions.filter(x=>done.has('best-'+x.id)).length,decisions.length,'top moves'],
    ['Observation',p.observation?.clean??0,p.observation?.total??0,'first try']
  ]
  const now=new Date()
  const days=Array.from({length:7},(_,i)=>{
    const date=new Date(now)
    date.setDate(now.getDate()-6+i)
    return {date,count:0}
  })
  const byDay=new Map(days.map(d=>[d.date.toDateString(),d]))
  for(const a of p.attempts){
    const day=byDay.get(new Date(a.time).toDateString())
    if(day) day.count++
  }
  const peak=Math.max(1,...days.map(d=>d.count))
  return <section className="card player-profile" aria-label="Player profile">
    <div className="player-identity">
      <span className="player-icon"><UserRound/></span>
      {draft===null?<><strong>{p.displayName||'Chess player'}</strong>
        <button onClick={()=>setDraft(p.displayName??'')}><Pencil size={15}/> Edit name</button></>:
        <form onSubmit={e=>{
          e.preventDefault()
          const displayName=draft.trim()||undefined
          save(old=>({...old,displayName}))
          setDraft(null)
        }}>
          <input autoFocus aria-label="Display name" placeholder="Chess player" maxLength={32} value={draft}
            onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setDraft(null)}}/>
          <button className="primary">Save</button>
          <button type="button" onClick={()=>setDraft(null)}>Cancel</button>
        </form>}
    </div>
    <div className="player-domains">{domains.map(([name,value,total,label])=>
      <div key={name}><b>{name}</b>
        <progress value={value} max={total||1} aria-label={name+' '+label}/>
        <span>{total?value+' / '+total+' '+label:'No attempts yet'}</span>
      </div>)}</div>
    <div className="player-summary">
      <div><b>Move attempts · Last 7 days</b>
        <div className="player-week">{days.map(({date,count},i)=>
          <div key={i} title={date.toLocaleDateString()}>
            {count}<i style={{height:3+count/peak*32,opacity:count?1:.18}}/>
            {i===6?'Today':date.toLocaleDateString('en',{weekday:'short'})}
          </div>)}</div>
      </div>
      <div className="player-focus"><b>What to practice next</b><div>{nextFocus(p)}</div></div>
    </div>
  </section>
}
