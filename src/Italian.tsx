import Coach from './Coach'
import {useEffect,useState} from 'react'
import {Chess,type Move} from 'chess.js'
import {ArrowLeft,ArrowRight,Check,ChevronRight,GitBranch,Lightbulb,RotateCcw,Shuffle} from 'lucide-react'
import type {Progress,Opening} from './storage'
import Board from './Board'
import {knock,prepareAudio,retrySound} from './knock'
import {courses,lines,reason,routes} from './openings'
export {courses} from './openings'
import {evaluations} from './evaluations'
import './italian.css'
import {openingId as id} from './Roadmap'
const format=(cp:number)=>Math.abs(cp)>90000?'Mate for '+(cp>0?'mover':'opponent'):(cp>0?'+':'')+(cp/100).toFixed(2)
const label=(i:number,san:string)=>String(Math.floor(i/2)+1)+(i%2?'...':'.')+san
function Evaluation({m}:{m:Move}){
 const rows=evaluations[m.before],value=rows.find(x=>x.san===m.san)!
 const gap=rows[0].score-value.score
 return <>{gap>30&&<p className="hint">This is a recorded variation. Stockfish favors {rows[0].san} by {(gap/100).toFixed(2)} pawns at this depth.</p>}
 <small>Stockfish 19 Lite · depth {value.depth} · {format(value.score)} for {m.color==='w'?'White':'Black'}</small></>
}
type Props={dailyNext?:React.ReactNode,dailyId?:string,direct:boolean,p:Progress,save:(fn:(old:Progress)=>Progress)=>void,exit:()=>void,course:number,paused:boolean}
export default function Italian({dailyNext,direct,p,save,exit,course,paused}:Props){
 const {indexes,groups,root,name}=courses[course]
 const saved=p.opening&&indexes.includes(p.opening.route)?p.opening:undefined
 const [side,choose]=useState<'w'|'b'>(saved?.side??([2,3,4,9,10,11].includes(course)?'b':'w'))
 const [map,setMap]=useState(!direct),[hint,setHint]=useState(false),[feedback,setFeedback]=useState('')
 const [animation,animate]=useState('')
 const resume=saved&&(saved.side??'w')===side?saved:undefined
 const state:Opening=resume??{route:indexes[0],ply:0,mode:'guide',assisted:false,side}
 const {route,mode,mixed}=state,line=lines[route],info=routes[route],ply=Math.min(state.ply,line.length)
 const complete=ply===line.length,move=line[ply],prior=line[ply-1],guided=mode==='guide'
 const theirs=!complete&&move.color!==side
 const passed=(i:number,m:string)=>p.completed.includes(id(i,m,side))
 const learned=indexes.filter(i=>passed(i,'guide')).length,recalled=indexes.filter(i=>passed(i,'recall')).length
 const matching=(at:number)=>indexes.filter(i=>lines[i][at]&&line.slice(0,at).every((m,j)=>lines[i][j]?.san===m.san))
 function change(next:Opening){
  if(p.sound!==false)prepareAudio()
  setMap(false);setHint(false);setFeedback('');animate('')
  save(old=>({...old,opening:next}))
 }
 function start(i:number,m:Opening['mode']='guide',at=0,shuffle=false){
  // Rewinding daily recall must keep the saved step and the board in the same mode.
  if(dailyNext)m=mode
  change({route:i,ply:at,mode:m,assisted:at>0&&m==='recall',side,mixed:shuffle})
  window.scrollTo(0,0)
 }
 function advance(i:number,actual?:Move,good=true){
  const step=lines[i][ply],matched=!actual||actual.san===step.san
  const next={...state,route:i,side,ply:ply+Number(matched),assisted:state.assisted||!good||hint}
  const key=id(i,mode,side)
  const earned=matched&&next.ply===lines[i].length&&(guided||!next.assisted)
  save(old=>({...old,opening:next,completed:earned&&!old.completed.includes(key)?[...old.completed,key]:old.completed,
   xp:old.xp+(earned&&!old.completed.includes(key)?guided?5:15:0),
   attempts:actual?[...old.attempts,{id:key+'-'+ply,time:Date.now(),move:actual.san,correct:matched||good,hints:guided||hint?1:0}]:old.attempts}))
  if(matched){
   if(p.sound!==false)knock(!!step.captured)
   animate(actual?'':step.lan);setHint(false);setFeedback('')
  }
 }
 useEffect(()=>{
  if(!theirs||map||paused)return
  const timer=setTimeout(()=>{
   // Sample distinct replies, not the number of lines containing each reply.
   const byMove=new Map<string,number>()
   for(const i of matching(ply)){
    const san=lines[i][ply].san,previous=byMove.get(san)
    if(previous===undefined||lines[i].length>lines[previous].length)byMove.set(san,i)
   }
   const options=[...byMove.values()]
   const opponent=mixed?options[Math.floor(Math.random()*options.length)]:route
   advance(opponent)
  },650)
  return ()=>clearTimeout(timer)
 },[map,paused,theirs,route,ply,side,mixed,mode])
 function play(uci:string){
  if(theirs||complete)return
  const entered=new Chess(move.before).move(uci)
  const rows=evaluations[move.before],value=rows.find(x=>x.san===entered.san)!
  const branch=matching(ply).filter(i=>lines[i][ply].san===entered.san).sort((a,b)=>lines[b].length-lines[a].length)[0]
  const selected=mixed&&branch!==undefined?branch:route
  if(lines[selected][ply].san===entered.san){advance(selected,entered);return}
  const good=rows[0].score-value.score<=30||branch!==undefined
  if(!guided&&!good&&p.sound!==false)retrySound()
  advance(route,entered,good)
  setFeedback(entered.san+' ('+format(value.score)+') · '+(branch!==undefined?'That follows another course branch.':good?'Good alternative outside this line.':'The engine prefers another move at this depth.')+' Try the move for this line.')
 }
 const branches=matching(ply).filter(i=>lines[i][ply].san!==move?.san)
 const nextRoute=indexes[indexes.indexOf(route)+1]
 const extension=complete?matching(ply)[0]:undefined
 // Offer a deeper branch at the first move that differs from the studied line.
 const related=complete?indexes.filter(i=>lines[i].length>ply&&i!==extension).map(i=>({
  i,at:line.findIndex((m,j)=>lines[i][j].san!==m.san)
 })).filter(x=>x.at>=4).sort((a,b)=>b.at-a.at)[0]:undefined
 const previousFork=line.findLastIndex((m,j)=>j<ply&&matching(j).some(i=>lines[i][j].san!==m.san))
 const reveal=guided||hint
 const who=side==='w'?'White':'Black'
 if(map)return <div className="italian">
 <button className="back" onClick={exit}><ArrowLeft size={17}/>Practice</button>
 <div className="line"><h1>{name}</h1><span className="badge">{learned} / {indexes.length} studied as {who}</span></div>
 <div className="filters"><b>Play as</b>{(['w','b'] as const).map(s=><button key={s} aria-pressed={side===s} className={side===s?'primary':'secondary'} onClick={()=>choose(s)}>{s==='w'?'White':'Black'}</button>)}
 <button className="secondary" onClick={()=>start(indexes[0],'recall',0,true)}><Shuffle size={17}/>Mixed practice</button></div>
 <div className="layout"><section className="card tree">
 <h3><GitBranch size={21}/>Variation tree</h3><p className="rootline">{root}</p>
 {groups.map(g=><section key={g.title}><div className="line"><b>{g.title}</b><small>{g.move}</small></div>
 {g.routes.map(i=><button key={i} className={'lesson '+(route===i?'active':'')} onClick={()=>start(i)}>
 <span className="label"><b>{routes[i].title}</b><small>{routes[i].eco} · {lines[i].filter(m=>m.color===side).length} moves for you</small></span>
 {passed(i,'recall')?<small>Recalled ✓</small>:passed(i,'guide')?<Check size={18}/>:null}<ChevronRight/></button>)}</section>)}
 </section><aside><section className="card">
 <span className="eyebrow">{resume?'Last variation':'Start here'}</span><h2>{info.title}</h2><p>{info.plan}</p>
 <button className="primary" onClick={()=>complete?start(route,'recall'):change(state)}>{complete?'Try from memory':ply?'Resume line':'Start training'}<ArrowRight size={18}/></button></section>
 <section className="card"><h3>How to train</h3><p>You play {who}. Your opponent replies automatically. In mixed practice, follow any taught branch and watch for different replies where the lines split.</p>
 <small>{recalled} of {indexes.length} recalled without help as {who}</small>
 <button className="secondary" onClick={()=>start(route,'recall')}>Recall this line</button>
 </section></aside></div></div>
 return <div className="italian">
 <div className="line top"><button onClick={()=>{if(direct)return exit();setMap(true);window.scrollTo(0,0)}}><ArrowLeft size={17}/>{dailyNext?'Pause':direct?'Roadmap':'Variation tree'}</button><b>{mixed&&!complete?name+' · Mixed practice':info.title}</b><small>{ply} / {line.length}</small></div>
 <div className="study"><div>
 <Board fen={complete?prior.after:move.before} flip={side==='b'} animate={animation} onMove={play} disabled={complete||theirs} arrow={!complete&&!theirs&&reveal?move.lan.slice(0,4):undefined} highlight={reveal&&!complete&&!theirs?move.from:undefined}/>
 <div className="notation">{line.slice(0,ply).map((m,j)=><button key={j} onClick={()=>start(route,'guide',j)}>{label(j,m.san)}</button>)}{!ply&&<small>Starting position · {who} at the bottom</small>}</div>
 <div className="line controls"><button onClick={()=>start(route,mode,0,!!mixed)}><RotateCcw size={16}/>Restart</button>
 {previousFork>=0&&<button onClick={()=>start(route,'guide',previousFork)}>Last branch</button>}
 <button disabled={ply<(side==='w'?1:2)} onClick={()=>start(route,'guide',Math.max(0,ply-(prior?.color===side?1:2)))}>Back one move</button></div>
 </div><section className="card notes">
 <span className="eyebrow">{complete?'Line complete':theirs?'Opponent is moving…':who+' to move · '+(guided?'Guided':'Recall')}</span>
 {prior&&prior.color!==side&&<div className="reply"><b>Opponent · {label(ply-1,prior.san)}</b><p>{reason(route,prior)}</p><Evaluation m={prior}/></div>}
 {complete?<><h2>{info.title}</h2><Coach mood={!guided&&!state.assisted?'celebrate':'happy'}>{info.plan}</Coach>{dailyNext??<><p>{guided?'Now try playing the line without arrows.':state.assisted?'Try again without help for a recall check.':'Recalled without help ✓'}</p>
 {direct&&!guided&&!state.assisted?<button className="primary" onClick={exit}>Continue roadmap <ArrowRight size={17}/></button>:<button className="primary" onClick={()=>start(route,'recall')}>Play from memory</button>}
 {direct&&(guided||state.assisted)&&<button className="secondary" onClick={exit}>Back to roadmap</button>}
 <button className="secondary" onClick={()=>start(indexes[0],'recall',0,true)}><Shuffle size={16}/>Mixed practice</button>
 {extension!==undefined&&<button className="secondary" onClick={()=>start(extension,'guide',ply)}>Continue into {routes[extension].title}</button>}
 {related&&extension===undefined&&<button className="secondary" onClick={()=>start(related.i,'guide',related.at)}>Compare {routes[related.i].title} from move {Math.floor(related.at/2)+1}</button>}
 {nextRoute!==undefined&&nextRoute!==extension&&<button className="secondary" onClick={()=>start(nextRoute)}>Next variation <ArrowRight size={16}/></button>}</>}</>
 :theirs?null:reveal?<><h2>{label(ply,move.san)} · {move.from} → {move.to}</h2>
 <h3>Why?</h3><Coach mood={feedback?feedback.includes('engine prefers')?'retry':'thinking':hint?'thinking':ply>1?'happy':'ready'}>{reason(route,move)}</Coach><Evaluation m={move}/>
 {!dailyNext&&branches.length>0&&<div className="fork"><b>Other branches here</b>{branches.map(i=><button key={i} onClick={()=>start(i,'guide',ply)}>{lines[i][ply].san} · {routes[i].title}<ChevronRight size={16}/></button>)}</div>}
 </>:<><h2>What comes next?</h2><Coach mood={feedback?.includes('engine prefers')?'retry':'thinking'}>Play {mixed?'a move from this course':'the next move in this variation'} for {who}.</Coach><button className="secondary" onClick={()=>{setHint(true);save(old=>({...old,opening:{...state,assisted:true}}))}}><Lightbulb/>Show hint</button></>}
 <div aria-live="polite">{feedback&&<p className="hint">{feedback}</p>}</div>
 {prior&&<details><summary>Moves &amp; reasons</summary>{line.slice(0,ply).map((m,i)=><p key={i}><b>{label(i,m.san)}</b> {reason(route,m)}</p>)}</details>}
 <details><summary>Line &amp; source</summary><p>{info.name} · {info.eco}</p><small>General · Lichess chess-openings, CC0 · {guided||complete?info.pgn:'Full line available in guided mode'}</small>
 <a href={'https://github.com/lichess-org/chess-openings/blob/468fab651fdf9d85683f1536b60a90c069b45c32/'+(info.eco[0].toLowerCase())+'.tsv'} target="_blank" rel="noreferrer">Opening database ↗</a></details>
 </section></div></div>
}

