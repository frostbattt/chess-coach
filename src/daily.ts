import type {Progress} from './storage'
import {courses,lines,routes} from './openings'
import {stages} from '../content/openings/stages'
import {notes,paths,positions} from './phaseData'
import a from '../content/basics/1.json'
import b from '../content/basics/2.json'
import c from '../content/basics/3.json'
import d from '../content/basics/4.json'
import e from '../content/basics/5.json'

export type Step={
 kind:'puzzle'|'opening'|'middlegame'|'endgame'
 id:string
 title:string
 reason:string
 side?:'w'|'b'
 mode?:'guide'|'recall'
}

const basics=new Set([a,b,c,d,e].flatMap(m=>m.items.map(item=>item.id)))
// Match the repertoire sides and completion keys used by Roadmap.
const roadmap=stages.flatMap(stage=>stage.ids).map(route=>{
 const course=courses.findIndex(c=>c.indexes.includes(route))
 const black=[2,3,4,9,10,11].includes(course)||[26,27,28,53].includes(route)
 const prefix='italian-'+route+(black?'-black-':'-')
 return {route,side:black?'b' as const:'w' as const,guide:prefix+'guide',recall:prefix+'recall'}
})

export function validStep(x:unknown):x is Step{
 if(!x||typeof x!=='object'||Array.isArray(x))return false
 const {kind,id,title,reason,side,mode}=x as Partial<Step>
 if(typeof id!=='string'||typeof title!=='string'||typeof reason!=='string'||
    !title.trim()||!reason.trim()||title.length>512||reason.length>512)return false
 if(kind==='opening')return (mode==='guide'||mode==='recall')&&
   roadmap.some(line=>String(line.route)===id&&line.side===side)
 if(side!==undefined||mode!==undefined)return false
 if(kind==='puzzle')return basics.has(id)
 return (kind==='middlegame'||kind==='endgame')&&paths[kind].some(stage=>stage.ids.includes(id))
}

export function plan(p:Progress,items:{id:string,i:number,task:string}[]):Step[]{
 const completed=new Set(p.completed)
 const last=new Map<string,number>()
 const mistakes=new Set<string>()
 for(const attempt of p.attempts){
  const key=attempt.id.replace(/^(italian-\d+-(?:black-)?(?:guide|recall))-\d+$/,'$1')
  last.set(key,attempt.time)
  if(!attempt.correct||attempt.hints)mistakes.add(key)
  else mistakes.delete(key)
 }
 const age=(id:string)=>last.get(id)??-1
 const now=Date.now()
 const rank=(id:string)=>p.due[id]<=now?(mistakes.has(id)?0:1):
  !completed.has(id)?(id===p.current?2:3):4
 const puzzles=[...items].sort((a,b)=>rank(a.id)-rank(b.id)||
  (rank(a.id)<2?p.due[a.id]-p.due[b.id]:rank(a.id)===4?age(a.id)-age(b.id):0))
  .slice(0,p.minutes>=30?3:p.minutes>=20?2:1)
  .map<Step>(({id,task})=>({kind:'puzzle',id,title:task,
   reason:p.due[id]<=now?'Scheduled review':completed.has(id)?'Refresh an earlier skill':'Next basic skill'}))

 const saved=p.opening
 const resume=saved&&!saved.mixed&&saved.ply>0&&saved.ply<lines[saved.route]?.length?
  roadmap.find(x=>x.route===saved.route&&x.side===(saved.side??'w')&&!completed.has(x.recall)):undefined
 const line=resume??roadmap.find(x=>!completed.has(x.recall))??
  [...roadmap].sort((a,b)=>age(a.recall)-age(b.recall))[0]
 const mode=resume&&saved?saved.mode:completed.has(line.guide)||completed.has(line.recall)?'recall':'guide'
 const opening:Step={kind:'opening',id:String(line.route),side:line.side,mode,title:routes[line.route].title,
  reason:resume?'Resume your line':mode==='guide'?'Next guided line':'Play from memory'}

 function phase(kind:'middlegame'|'endgame'):Step{
  const ids=paths[kind].flatMap(stage=>stage.ids)
  const pending=ids.filter(id=>!completed.has('drill-'+id))
  const resume=pending.find(id=>{
   const drill=p.drills?.[id]
   return drill&&!drill.played&&(drill.plan||drill.hints||drill.ply)&&
    drill.ply<positions.find(pos=>pos.id===id)!.moves.length
  })
  const id=resume??pending[0]??ids.find(id=>!completed.has('recall-'+id))??
   ids.sort((a,b)=>age('drill-'+a)-age('drill-'+b))[0]
  return {kind,id,title:notes[id].title,
   reason:resume?'Resume your position':pending.length?'Next position on your roadmap':'Replay from memory'}
 }
 const split=p.minutes>=30?2:1
 return [...puzzles.slice(0,split),opening,phase('middlegame'),phase('endgame'),...puzzles.slice(split)]
}
