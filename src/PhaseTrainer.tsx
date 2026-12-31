import Coach from './Coach'
import {useEffect,useMemo,useRef,useState} from 'react'
import {Chess} from 'chess.js'
import {ArrowLeft,ArrowRight,Check,ChevronRight,Map,Lightbulb,RotateCcw,Swords} from 'lucide-react'
import Board from './Board'
import {prepareAudio,knock,retrySound} from './knock'
import type {Progress,Drill} from './storage'
import {positions,paths,lessons,notes,exact} from './phaseData'
import {evaluations as engine} from './evaluations'
import './phases.css'
const table:Record<string,{result:string,after:Record<string,string>}>=exact
const score=(n:number)=>Math.abs(n)>90000?(n>0?'Mate in ':'Opponent mates in ')+(100000-Math.abs(n)):(n>0?'+':'')+(n/100).toFixed(2)
type Props={dailyNext?:React.ReactNode,dailyId?:string,matePractice?:boolean,phase?:'middlegame'|'endgame',p:Progress,save:(fn:(old:Progress)=>Progress)=>void,exit:()=>void,paused:boolean}
const empty:Drill={ply:0,hints:0}
const key=(id:string)=>'drill-'+id

const mates=[1,2,3,4].map(n=>({
 name:'Mate in '+n,goal:'',
 ids:positions.filter(x=>x.themes.split(' ').includes('mateIn'+n)).sort((a,b)=>Number(a.rating)-Number(b.rating)).map(x=>x.id)
})).filter(s=>s.ids.length)

export default function PhaseTrainer({dailyNext,dailyId,matePractice,phase='middlegame',p,save,exit,paused}:Props){
 const path=matePractice?mates:paths[phase]
 const [browse,setBrowse]=useState<string>()
 const list=path.flatMap(s=>s.ids.map(x=>positions.find(pos=>pos.id===x)!))
 const [selected,preview]=useState<number|null>(null)
 const primary=useRef<HTMLButtonElement>(null)
 const title=matePractice?'Checkmate':phase==='middlegame'?'Middlegame':'Endgame'
 const [index,select]=useState(()=>dailyId?list.findIndex(x=>x.id===dailyId):-1),[feedback,report]=useState(''),[animation,animate]=useState('')
 const pos=list[Math.max(0,index)],{id,setup,moves}=pos
 const {goal,why,title:name}=notes[id]
 const drill=p.drills?.[id]??empty
 const {ply,hints,played}=drill
 const free=played!==undefined
 const lesson=matePractice?undefined:lessons[id]
 const planning=!!lesson&&!free&&!ply&&!drill.recall&&drill.plan!=='ready'
 function choose(choice:string){
  const correct=choice===lesson?.answer
  if(!correct&&p.sound!==false)retrySound()
  update({...drill,plan:correct?'ready':'retry'})
 }
 const finished=!free&&ply===moves.length
 const next=moves[ply]
 const game=useMemo(()=>{
  const g=new Chess(setup.after)
  for(const san of played??moves.slice(0,ply).map((m,k)=>k===moves.length-1&&drill.mate?drill.mate:m.san))g.move(san)
  return g
 },[setup,played,ply,moves,drill.mate])
 const flip=setup.after.includes(' b '),color=flip?'Black':'White'
 const over=game.isGameOver()||(played?.length??0)>=600
 const opponent=!finished&&!over&&game.turn()!==(flip?'b':'w')
 const solved=(x:typeof pos)=>p.completed.includes(key(x.id))
 const pending=list.findIndex(x=>!solved(x))
 const later=list.findIndex((x,i)=>i>index&&!solved(x))
 const doneId=(x:string)=>p.completed.includes(key(x))
 const recalled=(x:string)=>p.completed.includes('recall-'+x)
 const number=(x:string)=>list.findIndex(a=>a.id===x)
 const side=(x:string)=>list[number(x)].setup.after.includes(' b ')?'Black':'White'
 const started=(x:string)=>{
  const saved=p.drills?.[x]
  return !!(saved?.ply||saved?.plan||saved?.played||saved?.hints||saved?.recall)
 }
 const resume=list.find(x=>!solved(x)&&started(x.id))?.id
 const recommended=resume??list[pending]?.id??list.find(x=>!recalled(x.id))?.id??list[0].id
 const stageOf=(x:string)=>path.findIndex(s=>s.ids.includes(x))
 const active=stageOf(recommended)
 const stage=index>=0?stageOf(id):selected??active,section=path[stage]
 const target=stage===active?recommended:section.ids.find(x=>!doneId(x)&&started(x))??section.ids.find(x=>!doneId(x))??section.ids.find(x=>!recalled(x))??section.ids[0]
 const complete=(x:string)=>p.drills?.[x]?.ply===list[number(x)].moves.length&&!p.drills[x].played
 const action=(x:string)=>complete(x)?'Replay from memory':p.drills?.[x]?.played?'Resume free play':started(x)?'Resume position':'Continue training'
 function launch(x:string){
  if(complete(x))save(old=>({...old,drills:{...old.drills,[x]:{...empty,recall:true}}}))
  enter(number(x))
 }
 function enter(n:number){
  if(matePractice){preview(stageOf(list[n]?.id??id));setBrowse(undefined)}else preview(null)
  if(p.sound!==false)prepareAudio()
  report('');animate('');select(n);window.scrollTo(0,0)
 }
 function update(data:Drill){
  report('');animate('')
  save(old=>({...old,drills:{...old.drills,[id]:data}}))
 }
 function sound(lan:string){
  const m=new Chess(game.fen()).move(lan)
  if(p.sound!==false)knock(!!m.captured)
  return m
 }
 function play(lan:string,computer=false){
  if(planning||finished||over||opponent!==computer)return
  const m=new Chess(game.fen()).move(lan)
  const mate=!free&&ply===moves.length-1&&next.lan!==lan&&m.san.endsWith('#')
  const correct=free||mate||next.lan===lan
  const rows=free?[]:engine[next.before]
  const cp=rows.find(x=>x.san===m.san)?.score
  const outcome=free?undefined:table[next.before]?.after[lan]
  const mateDistance=matePractice&&cp!==undefined&&cp>90000?100000-cp:undefined
  const slower=mateDistance!==undefined&&mateDistance>Math.ceil((moves.length-ply)/2)
  const alternative=!correct&&(matePractice?mateDistance!==undefined&&!slower:outcome?outcome==='loss':cp!==undefined&&rows[0].score-cp<=30)
  if(correct){
   sound(lan);animate(computer?lan:'');report('')
  }else{
   if(!alternative&&p.sound!==false)retrySound()
   if(matePractice){
    report(m.san+(slower?' forces mate in '+mateDistance+', but you can mate sooner.':alternative?' is also strong. Stockfish sees mate in '+mateDistance+'. Try another move to follow the puzzle line.':' · Try again. Can the king escape, block or capture?'))
   }else if(outcome&&!alternative){
    const consequence=outcome==='draw'?'allows a draw':'gives your opponent a win'
    report(m.san+' '+consequence+' with best play. Look for a move that keeps the win.')
   }else report(m.san+(alternative?' is also strong. You can play it out against the computer or try the puzzle line.':' · Try again. '+(drill.recall?'':goal)))
  }
  const done=!free&&correct&&ply+1===moves.length
  const data:Drill=free?{...drill,played:[...played!,m.san]}:correct?{...drill,ply:ply+1,hints:0,mate:mate?m.san:undefined}:drill.recall&&!alternative?{...drill,missed:true}:drill
  save(old=>{
   const fresh=done&&!old.completed.includes(key(id))
   const bonus=done&&drill.recall&&!drill.missed&&!old.completed.includes('recall-'+id)
   const clean=hints===0&&!old.attempts.some(a=>a.id===key(id)&&(!a.correct||a.hints>0))
   return {...old,drills:{...old.drills,[id]:data},xp:old.xp+(bonus?5:0)+(fresh?(clean?15:6):0),
    completed:[...old.completed,...(fresh?[key(id)]:[]),...(bonus?['recall-'+id]:[])],
    attempts:computer||free?old.attempts:[...old.attempts,{id:key(id),move:m.san,correct:correct||alternative,hints,time:Date.now()}]}
  })
 }
 useEffect(()=>{
  if(index<0||!opponent||paused)return
  if(!free){
   const timer=setTimeout(()=>play(next.lan,true),720)
   return ()=>clearTimeout(timer)
  }
  const worker=new Worker(new URL('./spar-worker.ts',import.meta.url),{type:'module'})
  worker.onmessage=e=>play(e.data,true)
  worker.onerror=()=>report('The local opponent could not start. Reopen the trainer to retry.')
  worker.postMessage(game.fen())
  return ()=>worker.terminate()
 },[index,opponent,paused,free,game,p.sound])
 const current=matePractice&&index<0?browse??target:id
 const ordinal=section.ids.indexOf(current)
 const navigation=matePractice&&<div className="line mate-nav">
  <button className="secondary" disabled={!ordinal} onClick={()=>index<0?setBrowse(section.ids[ordinal-1]):launch(section.ids[ordinal-1])}><ArrowLeft size={16}/>Previous puzzle</button>
  <button className="secondary" disabled={ordinal===section.ids.length-1} onClick={()=>index<0?setBrowse(section.ids[ordinal+1]):launch(section.ids[ordinal+1])}>Next puzzle<ArrowRight size={16}/></button>
 </div>
 if(matePractice&&index<0)return <div className="phase">
 <button className="back" onClick={exit}><ArrowLeft size={17}/> Practice</button>
 <div className="line"><h1>Checkmate</h1><span className="badge">{list.filter(solved).length} / {list.length} solved</span></div>
 <section className="card mate-picker">
 <div className="stages">{path.map((group,i)=><button key={group.name} aria-label={group.name} aria-pressed={i===stage} onClick={()=>{preview(i);setBrowse(undefined)}}>
 <b>{group.name}</b><small>{group.ids.filter(doneId).length} / {group.ids.length} solved</small></button>)}</div>
 <small className="eyebrow">{current===target?'Recommended':'Puzzle'} · {ordinal+1} of {section.ids.length}{doneId(current)?' · Solved':''}</small>
 <h2>{section.name} · {side(current)} to move</h2>
 <p>Puzzle rating {list[number(current)].rating} · Only your moves count. Your opponent replies automatically.</p>
 <button className="primary" data-drill={current} onClick={()=>launch(current)}>{action(current)} <ArrowRight size={17}/></button>
 {navigation}
 </section></div>
 if(index<0)return <div className="phase">
 <button className="back" onClick={exit}><ArrowLeft size={17}/> Practice</button>
 <div className="line"><h1>{title} trainer</h1><span className="badge">{list.filter(solved).length} / {list.length} solved</span></div>
 <section className="card roadmap">
 <div className="guide"><div>
 <small>Stage {stage+1} of {path.length} · {section.name}</small>
 <h2>{notes[target].title}<span> · {side(target)}</span></h2>
 <p>{section.goal}</p>
 {lessons[target]&&!started(target)&&<p><b>Choose a plan</b> · Then play it on the board.</p>}
 <button ref={primary} className="primary" onClick={()=>launch(target)}>{action(target)} <ArrowRight size={17}/></button>
 {stage!==active&&<button className="return" onClick={()=>preview(null)}>Back to my step</button>}
 </div><div className="stage-list">
 <div className="line"><strong>{pending<0?'Roadmap complete':doneId(target)?'Stage complete':'This stage'}</strong><small>{section.ids.filter(doneId).length} / {section.ids.length} solved</small></div>
 {section.ids.map((x,k)=><button key={x} data-drill={x} onClick={()=>enter(number(x))} className={x===target?'current':''}>
 <span className="pin">{doneId(x)?<Check size={15}/>:k+1}</span>
 <span className="label">{notes[x].title}<small>{side(x)} · {(list[number(x)].moves.length+1)/2} moves for you</small></span>
 <small>{p.drills?.[x]?.played?'Free play':recalled(x)?'Recalled':doneId(x)?'Solved':started(x)?'Resume':'Start'}</small><ChevronRight size={14}/></button>)}
 </div></div>
 <div className="map-summary"><small><Check size={16}/>{path.filter(s=>s.ids.every(doneId)).length} / {path.length} stages complete</small><small>{list.filter(x=>recalled(x.id)).length} recalled</small></div>
 <div className="map-progress" aria-hidden="true">{path.map((s,k)=><span key={k}><i style={{width:100*s.ids.filter(doneId).length/s.ids.length+'%'}}/></span>)}</div>
 <details className="phase-map">
 <summary><Map size={17}/> Browse all {path.length} stages <ChevronRight size={17}/></summary>
 <div className="stages">{path.map((s,k)=>{
   const count=s.ids.filter(doneId).length,passed=count===s.ids.length
   return <button key={k} aria-pressed={stage===k} aria-label={'Stage '+(k+1)+' · '+s.name} className={passed?'passed':''} onClick={e=>{
    preview(k)
    e.currentTarget.closest('details')!.open=false
    primary.current?.focus()
    window.scrollTo(0,0)
   }}>
    <span>{passed?<Check size={16}/>:k+1}</span><b>{s.name}</b><small>{count} / {s.ids.length}</small>
   </button>
 })}</div>
 </details>
 <small>Solve each line with automatic replies. Replay from memory for 5 bonus XP once per position, or try your own plan in offline free play.</small>
 </section></div>

 const last=game.history().at(-1)
 const nextIndex=later<0?pending:later
 const nextStage=nextIndex>=0?stageOf(list[nextIndex].id):-1
 const result=game.isCheckmate()?(game.turn()===(flip?'b':'w')?'Computer wins by checkmate':'You win by checkmate'):game.isStalemate()?'Draw by stalemate':game.isInsufficientMaterial()?'Draw by insufficient material':game.isThreefoldRepetition()?'Draw by repetition':game.isDraw()?'Draw by the 50-move rule':'Practice limit reached'
 return <div className="phase"><div className="line top"><button onClick={()=>dailyNext?exit():enter(-1)}><ArrowLeft size={16}/> {dailyNext?'Pause':title}</button><b>{matePractice?section.name+' · Puzzle rating '+pos.rating:drill.recall&&!finished?'Memory practice':name}</b><small>{matePractice?ordinal+1:index+1} / {matePractice?section.ids.length:list.length}</small></div>
 <div className="study"><div>
 <Board fen={game.fen()} flip={flip} onMove={lan=>play(lan)} disabled={planning||opponent||finished||over} animate={animation}
  highlight={!free&&!finished&&hints?next.lan.slice(0,2):undefined} arrow={!free&&!finished&&hints===2?next.lan.slice(0,4):undefined}/>
 <div className="notation">{game.history().map((s,i)=><span key={i}>{s}</span>)}</div>
 <div className="line controls">
 <button onClick={()=>update(free?{...drill,played:[]}:empty)}><RotateCcw size={15}/>Restart</button>
 {free&&<button disabled={!played.length} onClick={()=>update({...drill,played:played.slice(0,played.length%2?-1:-2)})}>Take back</button>}
 </div>{navigation}</div>
 <section className="card notes"><span className="eyebrow">{free?'Free play':finished?'Solved':planning?'Choose a plan':lesson?'Apply your plan':'Puzzle'} · {opponent?'Opponent to move':over||finished?color:color+' to move'}</span>
 <h2>{free?(over?result:'Play against the computer'):finished?matePractice?'Checkmate!':'Line complete':matePractice?'Find the forced checkmate':planning?lesson.question:drill.recall?'Find the strongest continuation':goal}</h2>
 {planning?<div className="plan-quiz">
 <Coach mood={drill.plan==='retry'?'retry':'thinking'}>Study the board first. What changed after {setup.san}?</Coach>
 {(index%3===0||index%5===0?[lesson.answer,lesson.trap]:[lesson.trap,lesson.answer]).map(choice=>
  <button key={choice} disabled={drill.plan==='retry'&&choice===lesson.trap} className="secondary" onClick={()=>choose(choice)}>{choice}</button>)}
 {drill.plan==='retry'&&<p className="hint" role="status">{lesson.feedback} Try the other plan.</p>}
 </div>:free?<p>You play {color}. The local opponent calculates each reply and can make mistakes. Free play is unscored.</p>:<>
 <small>Position after {setup.san} · {Math.ceil(ply/2)} of {(moves.length+1)/2} moves found</small>
 {lesson&&!drill.recall&&!ply&&<div className="reason" role="status"><b>Your plan · {lesson.answer}</b><Coach mood="happy">{lesson.feedback}</Coach></div>}
 {lesson&&(finished||!drill.recall)&&<details className="principle" open={finished||undefined}><summary>{finished?'What to remember':'Review the idea'}</summary><p>{lesson.lesson}</p></details>}
 {moves.slice(Math.max(0,ply-(ply%2?1:2)),ply).map((m,j,arr)=>{
  const k=ply-arr.length+j,rows=engine[m.before],alt=k===moves.length-1&&drill.mate,san=alt||m.san,v=rows.find(r=>r.san===san)!
  return <div className={k%2?'reply':'reason'} key={k}><b>{k%2?'Puzzle reply':'Why?'} · {san}</b><Coach mood={k%2?'ready':finished&&drill.recall&&!drill.missed?'celebrate':'happy'}>{alt?'Checkmate. The king cannot escape, capture the checking piece or block the check. The puzzle also gives '+m.san+'.':why[k]}</Coach>
  {table[m.before]&&k%2===0&&<small>Endgame tablebase · Only move that keeps the win</small>}
  {v&&<small>Stockfish 19 Lite · depth {v.depth} · {score(v.score)} for the mover</small>}
  {v&&rows[0].score-v.score>30&&<small>Stockfish prefers {rows[0].san} here.</small>}</div>
 })}
 {finished&&<>
 {drill.recall&&<p>{drill.missed?'Try again for a clean recall.':'Recalled without hints.'}</p>}
 {dailyNext??<>{nextStage>=0&&stageOf(id)!==nextStage&&<p>Up next · {!matePractice&&'Stage '+(nextStage+1)+' · '}{path[nextStage].name}</p>}
 <button className="primary" onClick={()=>enter(nextIndex)}>{pending<0?matePractice?'Choose a distance':'View roadmap':'Next position'} <ArrowRight size={18}/></button>
 <button className="secondary" onClick={()=>update({...empty,recall:true})}>Replay from memory</button></>}</>}
 {!finished&&!opponent&&drill.recall&&<button className="secondary" onClick={()=>update(empty)}>Return to guided practice</button>}
 {!finished&&!opponent&&!drill.recall&&<><button className="secondary" disabled={hints>=2} onClick={()=>update({...drill,hints:hints+1})}><Lightbulb/>{hints?'Show the move':'Get a hint'}</button>
 {hints>0&&<Coach mood="thinking">{hints===1?'Start with the piece on '+next.lan.slice(0,2)+'.':next.san+' · '+why[ply]}</Coach>}</>}
 </>}
 {free&&last&&<small>Last move · {last}</small>}
 {feedback&&<div role="status"><Coach mood={feedback.includes('also strong')?'happy':'retry'}>{feedback}</Coach></div>}
 {dailyNext?null:free?<button className="secondary" onClick={()=>update({...drill,played:undefined})}>Return to puzzle</button>:<>
 {!game.isGameOver()&&ply>0&&<button className="secondary" onClick={()=>update({...drill,played:game.history()})}>Play on from here</button>}
 <button className="secondary" onClick={()=>update({...drill,played:[]})}><Swords size={17}/>Free play from start</button></>}
 {table[setup.after]&&<details className="principle"><summary>How do we know this wins?</summary><p>The endgame tablebase records the result with perfect play. Each of your turns in this puzzle has exactly one winning move. A different move can draw or lose. These results are saved offline for the puzzle line. Free play uses the local computer.</p><small>Lichess · Syzygy tablebase</small></details>}
 <small>General · Lichess CC0 · {title}</small>
 <a href={'https://lichess.org/training/'+id} target="_blank" rel="noreferrer">Puzzle #{id} ↗</a>
 </section></div></div>
}
