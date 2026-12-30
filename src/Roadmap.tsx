import {useEffect, useRef, useState} from 'react'
import {ArrowRight, Check, ChevronRight, Map as MapIcon, Flag, Trophy} from 'lucide-react'
import {routes,lines,courses} from './openings'
import type {Progress,Opening} from './storage'
import './roadmap.css'

export const openingId=(route:number,mode:string,side:string)=>'italian-'+route+'-'+(side==='b'?'black-':'')+mode
import {stages} from '../content/openings/stages'
const order=stages.flatMap(stage=>stage.ids)
if(order.length!==routes.length||new Set(order).size!==routes.length||order.some(i=>!routes[i]))throw Error('Incomplete opening roadmap')
function describe(p:Progress,i:number){
 const course=courses.findIndex(c=>c.indexes.includes(i))
 const side=([2,3,4,9,10,11].includes(course)||[26,27,28,53].includes(i))?'b':'w'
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
 const groups=stages.map(stage=>stage.ids.map(i=>describe(p,i)))
 const path=groups.flat()
 const target=path.find(x=>!x.done)
 const active=target?stages.findIndex(s=>s.ids.includes(target.state.route)):0
 const [preview,select]=useState<number|null>(()=>{
  const saved=p.opening
  if(!saved||saved.mixed)return null
  const last=groups.findIndex(group=>group.some(x=>x.state.route===saved.route&&x.state.side===saved.side))
  return last>=0&&groups[last].some(x=>!x.done)?last:null
 })
 const index=preview??active,stage=stages[index]
 const sequence=groups[index]
 const step=sequence.find(x=>!x.done&&x.state.route===p.opening?.route)??sequence.find(x=>!x.done)??sequence[0]
 const complete=path.filter(x=>x.done).length
 const remaining=sequence.filter(x=>!x.done).length
 const passedStages=groups.filter(group=>group.every(x=>x.done)).length
 const list=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const box=list.current, current=box?.querySelector<HTMLButtonElement>('.current')
  if(box&&current) box.scrollTop=current.offsetTop-current.offsetHeight
 },[index,step.state.route])
 const play=(x:typeof step)=>launch(x.course,x.state)
 return <section className="card roadmap opening-map" aria-label="Opening roadmap">
  <div className="line"><h3><MapIcon size={21}/> Opening roadmap</h3><small>{complete} / {path.length} recalled</small></div>
  <div className="map-progress" aria-hidden="true">{groups.map((group,k)=>
   <span key={k} style={{flex:group.length}}><i style={{width:100*group.filter(x=>x.done).length/group.length+'%'}}/></span>
  )}</div>
  <div className="map-summary"><small>{path.filter(x=>x.studied).length} guided lines completed</small>
   <small><Trophy size={15}/> {passedStages} of {groups.length} stages complete</small></div>
  <details className="library opening-picker"><summary><MapIcon size={16}/> Browse all {stages.length} stages<ChevronRight size={16}/></summary>
  <div className="stages" style={{'--stage-count':stages.length} as React.CSSProperties}>{stages.map((s,k)=>{
    const count=groups[k].filter(x=>x.done).length
    const passed=count===s.ids.length
    return <button key={k} aria-pressed={index===k} aria-label={'Stage '+(k+1)+' · '+s.name} onClick={e=>{select(k);e.currentTarget.closest("details")!.open=false}} className={passed?'passed':''}>
     <span>{passed?<Check size={16}/>:k+1}</span><b>{s.name}</b><small>{count} / {s.ids.length}</small>
    </button>
  })}</div>
  </details>
  <div className="guide">
   <div><small className="stage-heading">Stage {index+1} · {stage.name}</small>
   <h2>{step.name}<span> · {step.who}</span></h2>
   <b>{step.title}</b><p>{stage.goal}</p>
   <div className="map-goal">{step.done?<><Trophy size={16}/> All {sequence.length} lines recalled</>:<>
    <Flag size={16}/> {step.studied?'First unaided recall · +15 XP':'First guided finish · +5 XP'}</>}</div>
   <button className="primary" onClick={()=>play(step)}>{step.action}<ArrowRight size={17}/></button>
   {active!==index&&target&&<button className="return" onClick={()=>select(null)}>Back to my step</button>}</div>
   <div>
    <div className="line"><strong>{!target?'Roadmap complete':step.done?'Stage complete':'Your route'}</strong>
    {!!remaining&&<small>{remaining} {remaining===1?'line':'lines'} left in this stage</small>}</div>
    <div className="stage-list" ref={list}>
    {sequence.map(x=><button key={x.state.route} onClick={()=>play(x)} className={x.state.route===step.state.route?'current':''}>
     <span className="pin">{x.done?<Check size={15}/>:stage.ids.indexOf(x.state.route)+1}</span>
     <span className="label">{x.title}<small>{x.name} · {x.who}</small></span>
     <small>{x.done?'Recalled':x.studied?'Recall':'Guide'}</small><ChevronRight size={14}/></button>)}
    </div>
   </div>
  </div>
  <small>Recall every line without hints to finish a stage. You can explore any opening below.</small>
 </section>
}
