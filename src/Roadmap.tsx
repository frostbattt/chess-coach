import {useState} from 'react'
import {ArrowRight, Check, ChevronRight, Map as MapIcon} from 'lucide-react'
import {routes,lines,courses} from './openings'
import type {Progress,Opening} from './storage'
import './roadmap.css'

export const openingId=(route:number,mode:string,side:string)=>'italian-'+route+'-'+(side==='b'?'black-':'')+mode
import {stages} from '../content/openings/stages'
const order=stages.flatMap(stage=>stage.ids)
if(order.length!==routes.length||new Set(order).size!==routes.length||order.some(i=>!routes[i]))throw Error('Incomplete opening roadmap')
function describe(p:Progress,i:number){
 const course=courses.findIndex(c=>c.indexes.includes(i))
 const side=([2,3,4,9].includes(course)||i===26||i===27||i===28||i===53)?'b':'w'
 const done=p.completed.includes(openingId(i,'recall',side))
 const studied=p.completed.includes(openingId(i,'guide',side))
 const mode=studied&&!done?'recall':'guide'
 const saved=p.opening
 const continuing=saved&&saved.route===i&&saved.side===side&&!saved.mixed&&saved.mode===mode&&saved.ply>0&&saved.ply<lines[i].length
 const state:Opening=continuing?saved:{route:i,ply:0,side,mode,assisted:false}
 return {course,done,studied,state,name:courses[course].name,title:routes[i].title,who:side==='w'?'White':'Black',
  action:continuing?'Resume line':done?'Review line':studied?'Play from memory':'Start guided line'}
}
export function Roadmap({p,launch}:{p:Progress,launch:(course:number,state:Opening)=>void}){
 const path=order.map(i=>describe(p,i))
 const target=path.find(x=>!x.done)
 const active=target?stages.findIndex(s=>s.ids.includes(target.state.route)):0
 const [preview,select]=useState<number|null>(null)
 const index=preview??active,stage=stages[index]
 const sequence=stage.ids.map(i=>describe(p,i))
 const step=sequence.find(x=>!x.done)??sequence[0]
 const complete=path.filter(x=>x.done).length
 const play=(x:typeof step)=>launch(x.course,x.state)
 return <section className="card roadmap" aria-label="Opening roadmap">
  <div className="line"><h3><MapIcon size={21}/> Opening roadmap</h3><small>{complete} / {path.length} recalled</small></div>
  <div className="stages">{stages.map((s,k)=>{
    const count=s.ids.filter(i=>describe(p,i).done).length
    const passed=count===s.ids.length
    return <button key={k} aria-pressed={index===k} aria-label={'Stage '+(k+1)+' · '+s.name} onClick={()=>select(k)} className={passed?'passed':''}>
     <span>{passed?<Check size={16}/>:k+1}</span><b>{s.name}</b><small>{count} / {s.ids.length}</small>
    </button>
  })}</div>
  <div className="guide">
   <div><small>Stage {index+1} · {stage.name}</small>
   <h2>{step.name}<span> · {step.who}</span></h2>
   <b>{step.title}</b><p>{stage.goal}</p>
   <button className="primary" onClick={()=>play(step)}>{step.action}<ArrowRight size={17}/></button>
   {active!==index&&target&&<button className="return" onClick={()=>select(null)}>Back to my step</button>}</div>
   <div className="stage-list">
    <strong>{!target?'Roadmap complete':step.done?'Stage complete':'Your route'}</strong>
    {sequence.map(x=><button key={x.state.route} onClick={()=>play(x)} className={x.state.route===step.state.route?'current':''}>
     <span className="pin">{x.done?<Check size={15}/>:stage.ids.indexOf(x.state.route)+1}</span>
     <span className="label">{x.title}<small>{x.name} · {x.who}</small></span>
     <small>{x.done?'Recalled':x.studied?'Recall':'Guide'}</small><ChevronRight size={14}/></button>)}
   </div>
  </div>
  <small>Follow the arrows, then replay without hints to finish a step. You can explore any opening below.</small>
 </section>
}
