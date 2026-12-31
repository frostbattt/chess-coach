import {Journey,Reward} from './Journey'
import {language,setLanguage,tr,type Language} from './i18n/text'
import Scene from './Scene'
import Coach,{CoachSettings} from './Coach'
import {plan} from './daily'
import type {Daily,Progress} from './storage'
import {lines} from './openings'
import {positions} from './phaseData'
import BestMove from './BestMove'
import Fullscreen from './Fullscreen'
import Profile from './Profile'
import Players from './Players'
import ObservationTrainer from './ObservationTrainer'
import {knock,prepareAudio} from './knock'
import PhaseTrainer from './PhaseTrainer'
import {Roadmap} from './Roadmap'
import Italian,{courses} from './Italian'
import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Chess} from 'chess.js'
import {BookOpen, Puzzle, ChartNoAxesColumn, Flame, Zap, Moon, Sun, ArrowRight, ChevronRight, Clock3, Check, Grid2X2, Shield, Crown, Target, RotateCcw, Lightbulb, Download, Upload, ArrowLeft, Settings, Settings2, Trophy, CalendarDays, GraduationCap, X} from 'lucide-react'
import GameReview from './GameReview'
import Board from './Board'

import {useProgress,download,readBackup,activePlayer} from './storage'
import a from '../content/basics/1.json'
import b from '../content/basics/2.json'
import c from '../content/basics/3.json'
import d from '../content/basics/4.json'
import e from '../content/basics/5.json'
import './style.css'

const modules=[a,b,c,d,e],icons=[Grid2X2,Target,Shield,BookOpen,Crown]
const all=modules.flatMap((m,i)=>m.items.map((item,j)=>({...item,i,j})))
type Item=typeof all[number]
const tabs=['Learn','Practice','Play','Progress']
const day=()=>new Date().toDateString()
const key=()=> (activePlayer==='local'?'':activePlayer+'-')+'training-'+day()
const duration=()=>Number(localStorage.getItem(key())||0)
function App(){
 const [phase,setPhase]=useState<''|'mate'|'decisions'|'observation'|'middlegame'|'endgame'>('')
 const [direct,setDirect]=useState(false)
 const [p,save]=useProgress(),[course,openCourse]=useState(-1),italian=course>=0
 const [page,go]=useState(0),[list,queue]=useState<Item[]>([]),[done,finish]=useState(false),[hint,hints]=useState(0),[error,wrong]=useState(''),[theme,filter]=useState(-1),[difficulty,level]=useState(0),[settings,configure]=useState(false),[secs,seconds]=useState(duration),[summary,end]=useState(false)
 const [run,setRun]=useState<Daily>()
 const [,tick]=useState(0)
 useEffect(()=>{const t=setInterval(()=>tick(x=>x+1),15000);return ()=>clearInterval(t)},[])
 const item=list[0], completed=(x:Item)=>p.completed.includes(x.id)
 const due=all.filter(x=>p.due[x.id]<=Date.now())
 const current=due[0]||all.find(x=>x.id===p.current&&!completed(x))||all.find(x=>!completed(x))||all[0]
 const inModule=(i:number)=>all.filter(x=>x.i===i)
 const count=(i:number)=>inModule(i).filter(completed).length
 const total=all.filter(completed).length
 const reset=()=>{finish(false);wrong('');hints(0);end(false);window.scrollTo(0,0)}
 function start(xs:Item[]){
   if(!xs.length)return
   reset();hints(p.revealed?.[xs[0].id]||0);queue(xs);save(old=>({...old,current:xs[0].id}))
 }
 function navigate(i:number){setRun(undefined);setPhase('');setDirect(false);openCourse(-1);reset();queue([]);go(i);configure(false)}
 useEffect(()=>{
  if((!item&&!italian&&!phase)||settings)return
  const t=setInterval(()=>{if(document.visibilityState==='visible'){const s=duration()+1;localStorage.setItem(key(),String(s));seconds(s)}},1000)
  return ()=>clearInterval(t)
 },[item,settings,italian,phase])
 function attempt(uci:string){
  const game=new Chess(item.fen),move=game.move(uci),correct=move.san===item.move||(item.mate&&game.isCheckmate())
  if(correct&&p.sound!==false)knock(!!move.captured)
  const now=Date.now(),today=day()
  if(!correct){
   const reply=game.moves({verbose:true}).find(m=>m.to===move.to&&m.captured)
   wrong(move.san+' — '+(reply?'The opponent can capture on '+move.to+'.':item.mate?'The opponent still has a legal reply.':'Look again at the target and its defenders.')+' Try again.')
  }else{finish(true);wrong('')}
  save(old=>{
   const due={...old.due},first=!old.attempts.some(x=>x.id===item.id),fresh=!old.completed.includes(item.id)
   const clean=correct&&!hint&&!error
   if(!clean)due[item.id]=now+600000
   else if(due[item.id]!==undefined&&due[item.id]<=now){
    const hits=old.attempts.filter(x=>x.id===item.id&&x.correct&&!x.hints).length
    due[item.id]=now+[1,3,7,14][Math.min(3,hits)]*86400000
   }
   const gap=(Date.parse(today)-Date.parse(old.lastDay))/86400000,freeze=correct&&Math.round(gap)===2&&old.freeze>0
   const revealed={...old.revealed}
   if(correct)delete revealed[item.id]
   return {...old,daily:correct&&run?afterStep(run):old.daily,revealed,due,current:correct?'':item.id,completed:correct&&fresh?[...old.completed,item.id]:old.completed,
    attempts:[...old.attempts,{id:item.id,time:now,move:move.san,correct,hints:hint}],
    xp:old.xp+(correct&&fresh?(first&&clean?10:4):0),lastDay:correct?today:old.lastDay,
    streak:!correct||today===old.lastDay?old.streak:Math.round(gap)===1||freeze?old.streak+1:1,freeze:old.freeze-Number(freeze)}
  })
 }
 function next(){
  if(list.length===1){reset();queue([]);end(true)}
  else start(list.slice(1))
 }
 const today=p.daily?.date===day()?p.daily:{date:day(),steps:plan(p,all),index:0}
 const focus=today.steps[today.index]
 const retry=!focus?all.find(x=>today.steps.some(s=>s.kind==='puzzle'&&s.id===x.id)&&
  p.attempts.filter(a=>a.id===x.id&&new Date(a.time).toDateString()===today.date).at(-1)?.hints):undefined
 const step=run?.steps[run.index]
 function afterStep(path:Daily){return {...path,opening:undefined,index:path.index+1}}
 function launch(path:Daily){
  const x=path.steps[path.index]
  navigate(0)
  if(!x)return
  if(x.kind!=='opening')path={...path,opening:undefined}
  setRun(path)
  if(p.sound!==false)prepareAudio()
  save(old=>{
   if(x.kind==='opening'){
    const route=Number(x.id),prev=path.opening??old.opening
    const resume=prev&&prev.route===route&&prev.side===x.side&&!prev.mixed&&prev.mode===x.mode&&prev.ply<lines[route].length
    return {...old,daily:{...path,opening:resume?prev:{route,side:x.side,mode:x.mode!,assisted:false,ply:0}}}
   }
   if(x.kind!=='puzzle'){
    const d=old.drills?.[x.id]
    const finished=d&&d.ply===positions.find(pos=>pos.id===x.id)!.moves.length
    const drill=d&&!finished?d:{ply:0,hints:0,played:d?.played,recall:old.completed.includes('drill-'+x.id)}
    return {...old,daily:path,drills:{...old.drills,[x.id]:drill}}
   }
   return {...old,daily:path}
  })
  if(x.kind==='puzzle')start([all.find(item=>item.id===x.id)!])
  else if(x.kind==='opening'){setDirect(true);openCourse(courses.findIndex(c=>c.indexes.includes(Number(x.id))))}
  else setPhase(x.kind)
 }
 function view(old:Progress):Progress{
  if(step?.kind==='opening'&&old.daily?.opening)return {...old,opening:old.daily.opening}
  const d=step&&old.drills?.[step.id]
  if(step&&d?.played)return {...old,drills:{...old.drills,[step.id]:{...d,played:undefined}}}
  return old
 }
 function trainerSave(fn:(old:Progress)=>Progress){
  save(old=>{
   const updated=fn(view(old))
   if(!step||!run)return updated
   const complete=step.kind==='opening'?updated.opening?.ply===lines[Number(step.id)].length:
    updated.drills?.[step.id]?.ply===positions.find(pos=>pos.id===step.id)?.moves.length
   if(step.kind==='opening'){
    const manual=old.opening
    const same=manual&&manual.route===Number(step.id)&&manual.side===step.side&&!manual.mixed&&manual.mode===step.mode
    return {...updated,opening:same?updated.opening:manual,daily:{...(complete?afterStep(run):run),opening:updated.opening}}
   }
   const played=old.drills?.[step.id]?.played
   if(played&&updated.drills)updated.drills={...updated.drills,[step.id]:{...updated.drills[step.id],played}}
   return complete?{...updated,daily:afterStep(run)}:updated
  })
 }
 const dailyNext=run?<button className="primary daily-next" onClick={()=>launch(afterStep(run))}>{run.index+1===run.steps.length?'Finish daily path':'Next exercise'}<ArrowRight size={17}/></button>:undefined
 const track=(path:Daily)=><div className="daily-track" aria-hidden="true">{path.steps.map((_,i)=><span key={i} className={i<path.index?'filled':i===path.index?'here':''}/>)}</div>
 const pct=Math.min(100,secs/(p.minutes*60)*100)
 const session=<section className="card session"><div className="line"><h3>Daily goal</h3><button className="icon" aria-label="Session settings" onClick={()=>configure(true)}><Settings2/></button></div>
 <div className="row"><div className="ring" style={{background:'conic-gradient(var(--primary) '+pct+'%,var(--line) 0)'}}><div><Clock3 size={27}/></div></div><div><strong>{Math.floor(secs/60)} <small>/ {p.minutes} min</small></strong><p>{pct===100?'Goal reached!':secs?'Keep going at your pace.':'Ready when you are.'}</p></div></div></section>
 const learning=<section className="card path"><div className="line"><h3>Learning path</h3><small>{modules.filter((_,i)=>count(i)===5).length} of 5 lessons</small></div>
 {modules.map((m,i)=>{const Icon=icons[i],xs=inModule(i),left=xs.filter(x=>!completed(x))
 return <button key={i} className={'lesson '+(i===current.i?'active':'')} onClick={()=>start(left.length?left:xs)}><span className="tile">{left.length?<Icon/>:<Check/>}</span><span className="label"><b>{m.title}</b><small>{m.subtitle}</small></span><small>{count(i)}/5</small><ChevronRight size={17}/></button>})}</section>
 const results=modules.map((m,i)=>{
 const records=p.attempts.filter(r=>inModule(i).some(x=>x.id===r.id))
 const acc=records.length?Math.round(records.filter(r=>r.correct&&!r.hints).length/records.length*100):null
 return {i,acc,title:m.title}
 })
 const filtered=all.filter(x=>(theme===-1||x.i===theme)&&(!difficulty||(difficulty===1?+x.rating<600:+x.rating>=600)))
 return <div data-theme={p.appTheme??'Forest'} data-board={p.boardTheme??'Sage'} data-coordinates={p.coordinates??true} data-legal={p.legalMoves??true} className={p.dark?'app dark':'app'}>
 <Reward p={p}/>
 <header><div className="bar"><button className="logo" onClick={()=>navigate(0)}><span><img src="/pieces/wn.svg" alt=""/></span>Chess Coach</button>
 <nav>{tabs.map((name,i)=>{const Icon=[BookOpen,Puzzle,Target,ChartNoAxesColumn][i];return <button key={name} className={page===i?'selected':''} onClick={()=>navigate(i)}><Icon size={19}/>{name}</button>})}</nav>
 <div className="stats"><span title="Day streak"><Flame color="#ea792c" fill="#ffb356" size={21}/>{p.streak}</span><span><Zap color="#dc9d18" fill="#ffc451" size={19}/>{p.xp} XP</span><Fullscreen/><button aria-label="Toggle dark mode" className="icon" onClick={()=>save(x=>({...x,dark:!x.dark}))}>{p.dark?<Sun/>:<Moon/>}</button><button aria-label="Quick settings" title="Quick settings" className="icon" onClick={()=>configure(true)}><Settings/></button></div></div></header>
 <main>{location.hostname==='coach.invalid'&&page===0&&!item&&!summary&&!p.displayName&&!p.attempts.length&&!p.observation&&!p.opening&&!p.drills&&<Players welcome/>}<div hidden={page!==2||!!item||summary}><GameReview titles={modules.map(m=>m.title)} train={i=>start(inModule(i))}/></div>
 {run&&step&&<section className="daily-strip"><b>Daily path · {run.index+1} of {run.steps.length}</b>{track(p.daily?.date===run.date&&p.daily.index===run.index+1?p.daily:run)}<span>{step.kind==='puzzle'?'Puzzle':step.kind[0].toUpperCase()+step.kind.slice(1)} · {step.reason}</span></section>}
 {phase==='decisions'?<BestMove p={p} save={save} exit={()=>navigate(1)}/>:phase==='observation'?<ObservationTrainer p={p} save={save} exit={()=>navigate(1)}/>:phase==='mate'?<PhaseTrainer matePractice p={p} save={save} paused={settings} exit={()=>navigate(1)}/>:phase?<PhaseTrainer key={step?.id} dailyId={step?.id} dailyNext={dailyNext} phase={phase} p={view(p)} save={trainerSave} paused={settings} exit={()=>navigate(run?0:1)}/>:italian?<Italian direct={direct} course={course} dailyNext={dailyNext} paused={settings} p={view(p)} save={trainerSave} exit={()=>navigate(run?0:1)}/>:item?<><div className="line top"><button onClick={()=>navigate(page)}><ArrowLeft size={18}/>{tabs[page]}</button><b>{modules[item.i].title}</b><small>{item.j+1} / 5</small></div>
 <div className="study"><div><Board fen={done?item.after:item.fen} flip={item.fen.includes(' b ')} disabled={done} onMove={attempt} highlight={hint?item.reply.slice(0,2):undefined} arrow={hint>=2||done?item.reply.slice(0,4):undefined}/></div>
 <section className="card notes"><span className="eyebrow">{done?'Solved':(item.fen.includes(' b ')?'Black':'White')+' to move'}</span>
 <h2>{done?item.move+' · Well played!':item.task}</h2>
 {done?<><h3>Why?</h3><Coach mood="happy">{item.why}</Coach><small>{item.move} = {item.hint.replace("Look at your ","").slice(0,-1)} to {item.reply.slice(2,4)}{item.reply.endsWith("q")?" (promote to queen)":""}</small><small>{item.label} · {item.source}</small><small>Stockfish 19 Lite · depth 14 · {item.evaluation} for the mover</small>
 {dailyNext??<button className="primary" onClick={next}>{list.length===1?'Finish session':'Next exercise'}<ArrowRight/></button>}</>:<>
 {!hint&&!error&&<Coach>{modules[item.i].lesson}</Coach>}
 {item.i<2&&<div className="legend">{Object.entries({k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'}).map(([id,name])=><span key={id}><img alt="" src={'/pieces/'+(item.fen.includes(' b ')?'b':'w')+id+'.svg'}/>{name}</span>)}</div>}
 <small>Last move · {item.last} &nbsp; / &nbsp; Tap or drag to move</small>
 <div aria-live="polite">{error&&<Coach mood="retry"><span className="error">{error}</span></Coach>}{!error&&hint>0&&<Coach mood="thinking">{hint===1?item.hint:'Follow the arrow to '+item.reply.slice(2,4)+(item.reply.endsWith('q')?' and choose a queen':'')+'.'}</Coach>}</div>
 <button className="secondary" disabled={hint>=2} onClick={()=>{wrong('');hints(hint+1);save(old=>({...old,revealed:{...old.revealed,[item.id]:hint+1}}))}}><Lightbulb/>{hint?'Show the move':'Get a hint'}</button></>}
 <a href={'https://lichess.org/training/'+item.id} target="_blank" rel="noreferrer">Lichess #{item.id} ↗</a>
 <details><summary>Rules &amp; notation</summary><p>K king · Q queen · R rook · B bishop · N knight. A pawn has no letter. × or x means capture, + means check and # means mate.</p>
 <p>To castle, the king and chosen rook must never have moved. The space between them must be clear. The king moves two squares toward the rook and the rook crosses to the square beside it. The king cannot start, pass or finish in check.</p>
 <p>En passant lets a pawn capture an adjacent enemy pawn immediately after it advances two squares from home, as if it had advanced one. Your king must remain safe.</p>
 <p>A dead position is drawn if neither side can ever give mate by legal play. Only the player to move can claim a draw for three occurrences of the same position or 50 moves by each side without a pawn move or capture. The claim can also be made before playing a declared move that would reach either condition. Repetition requires the same side to move, piece placement and possible moves, including castling and en passant rights. Five occurrences or 75 such moves automatically draw the game, with checkmate on the last move taking precedence.</p>
 <a href="https://handbook.fide.com/chapter/E012023" target="_blank">General · FIDE articles 3, 5, 9 and Appendix C</a></details>
 </section></div></>:summary?<section className="card center"><Trophy size={48}/><h1>Session complete</h1><p>{total} of 25 exercises solved · {p.xp} XP earned so far</p><button className="primary" onClick={()=>navigate(0)}>Back to Learn</button></section>:page===0?<><section className="hero daily-card"><Scene/>
 <Coach mood={!focus?'celebrate':focus.reason==='Scheduled review'?'thinking':today.index?'happy':'ready'}><b>{focus?focus.reason:'All '+today.steps.length+' steps finished'}</b>
 <h1>{focus?focus.title:'Daily path complete'}</h1>
 <p>{!focus?'You covered all three phases of the game. Take a break or explore Practice.':focus.kind==='opening'?'Let’s play your line together. I’ll handle the other side.':focus.kind==='puzzle'?(focus.reason==='Scheduled review'?'Let’s revisit this one. What changed after the last move?':'Start with one puzzle. I’ll guide you through the next steps.'):'Take a moment to find a plan before moving.'}</p></Coach>
 <div className="daily-action"><b>Today · {today.index} of {today.steps.length} steps</b>{track(today)}
 <button className="primary" onClick={()=>focus?launch(today):navigate(1)}>{focus?'Continue training':'Explore practice'}<ArrowRight size={19}/></button></div></section>
 <Journey path={today} p={p}/>
 {retry&&<button className="secondary retry-solo" onClick={()=>start([retry])}><RotateCcw size={17}/>Try one hinted puzzle from memory</button>}
 <div className="layout">{learning}<aside>{session}<section className="card review"><h3><RotateCcw size={19}/>Review queue</h3><p>{due.length?due.length+' exercises ready to revisit.':Object.keys(p.due).length?'Your next review is scheduled.':'Missed exercises will appear here for another try.'}</p>
 {due.length>0&&<button className="secondary" onClick={()=>start(due)}>Start review</button>}</section></aside></div></>:page===1?<><div className="line phase-top"><h1>Practice</h1><div className="phase-links"><button className="secondary" onClick={()=>{reset();setPhase('mate')}}><Target size={18}/>Checkmate <ChevronRight size={16}/></button><button className="secondary" onClick={()=>{reset();setPhase('decisions')}}><Puzzle size={18}/>Best move <ChevronRight size={16}/></button><button className="secondary" onClick={()=>{reset();setPhase('observation')}}><Grid2X2 size={18}/>Observation <ChevronRight size={16}/></button>{(['middlegame','endgame'] as const).map((name,i)=><button key={name} className="secondary" onClick={()=>{reset();setPhase(name)}}>{i?<Crown size={18}/>:<Target size={18}/>}{i?'Endgame':'Middlegame'} <ChevronRight size={16}/></button>)}</div></div>
 <Roadmap p={p} launch={(i,opening)=>{
   if(p.sound!==false)prepareAudio()
   save(old=>({...old,opening}))
   setDirect(true);openCourse(i);reset()
 }}/>
 <details className="card library course-picker" name="library"><summary><BookOpen size={19}/> All openings <small>{courses.length} courses</small><ChevronRight size={17}/></summary><div className="courses">{courses.map((c,i)=><button key={c.name} className="course-link" onClick={()=>{openCourse(i);reset()}}><span className="tile"><BookOpen/></span><span className="label"><b>{c.name}</b><small>{c.indexes.length} variations · {c.indexes.filter(j=>p.completed.includes('italian-'+j+'-recall')||p.completed.includes('italian-'+j+'-black-recall')).length} recalled</small></span><ChevronRight/></button>)}</div></details><details className="card library puzzle-picker" name="library"><summary><Puzzle size={19}/> Puzzles <small>{all.length} exercises</small><ChevronRight size={17}/></summary><div className="filters"><select aria-label="Theme" value={theme} onChange={ev=>filter(+ev.target.value)}><option value="-1">All themes</option>{modules.map((m,i)=><option value={i} key={i}>{m.title}</option>)}</select><select aria-label="Difficulty" value={difficulty} onChange={ev=>level(+ev.target.value)}><option value="0">All difficulties</option><option value="1">Under 600</option><option value="2">600 and up</option></select></div>
 <p>Numbers are Lichess puzzle ratings. They measure puzzle difficulty, not your playing strength.</p>
 <section className="card">{filtered.map((x,i)=><button className="lesson" key={x.id} onClick={()=>start(filtered.slice(i,i+1))}><span className="tile">{completed(x)?<Check/>:<Puzzle/>}</span><span className="label"><b>{modules[x.i].title} · {x.j+1}</b><small>{x.task}</small></span><small>{x.rating}</small><ChevronRight/></button>)}{!filtered.length&&<p>No exercises in this range. Try all difficulties.</p>}</section></details></>:page===2?null:<>
 <h1>Progress</h1><Profile p={p} save={save}/><Players/><div className="layout"><section className="card"><h3>Level 1 · First steps</h3><p>{total} of 25 solved · Accuracy counts unassisted moves.</p>
 {results.map(r=><button key={r.i} className="lesson" onClick={()=>{filter(r.i);level(0);navigate(1)}}><span className="label"><b>{r.title}</b><progress max="5" value={count(r.i)}/></span>{r.acc===null?'—':r.acc+'%'}<ChevronRight/></button>)}
 <h3 className="space">Review schedule</h3>{!Object.keys(p.due).length&&<p>No reviews scheduled.</p>}{all.filter(x=>p.due[x.id]).map(x=><button className="lesson" key={x.id} onClick={()=>start([x])}>{modules[x.i].title} {x.j+1}<small>{new Date(p.due[x.id]).toLocaleString()}</small></button>)}</section>
 <aside>{session}<section className="card"><h3><CalendarDays size={20}/> {p.streak} day streak</h3><p>{p.freeze} automatic streak freeze left</p><p>{total===25?'🏆 First steps complete':total?'★ First solve earned':'Solve an exercise for your first star.'}</p><button className="secondary" onClick={()=>configure(true)}>Settings &amp; backup</button></section></aside></div></>}
 </main>
 {settings&&<dialog role="dialog" ref={el=>{if(el && !el.open)el.showModal()}} aria-label="Settings" className="overlay" onCancel={()=>configure(false)} onClick={()=>configure(false)}><section className="card dialog" onClick={ev=>ev.stopPropagation()}><div className="line"><h3>Quick settings</h3><button className="icon" aria-label="Close" onClick={()=>configure(false)}><X/></button></div>
 <div className="lang-choice"><label htmlFor="language">Language / Idioma</label>
 <select id="language" value={language==='en'?'en':'pt'} onChange={ev=>{setLanguage(ev.target.value as Language);tick(n=>n+1)}}>
 <option value="en" translate="no">English</option><option value="pt" translate="no">Português (Portugal)</option></select>
 {language!=='en'&&<><label><input type="checkbox" checked={language==='pt-auto'} onChange={ev=>{setLanguage(ev.target.checked?'pt-auto':'pt');tick(n=>n+1)}}/> Traduzir também as explicações avançadas</label>
 <small>Tradução automática opcional, guardada neste dispositivo. Pode conter erros. Desativa para ler os originais em inglês. Alguns textos continuam em inglês.</small></>}
 </div>
 <CoachSettings/>
 <div className="preferences">
 <div>App theme</div>
 <div className="palettes" role="group" aria-label="App theme">{(['Forest','Coast','Plum'] as const).map(color=><button key={color} data-palette={color} aria-pressed={(p.appTheme??'Forest')===color} onClick={()=>save(x=>({...x,appTheme:color}))}><span/>{color}</button>)}</div>
 <div>Board theme</div>
 <div className="palettes">{(['Sage','Ocean','Walnut'] as const).map(color=><button key={color} data-board={color} aria-pressed={(p.boardTheme??'Sage')===color} onClick={()=>save(x=>({...x,boardTheme:color}))}><span/>{color}</button>)}</div>
 {([['coordinates','Coordinates'],['legalMoves','Legal move indicators'],['sound','Move sounds'],['dark','Dark mode']] as const).map(([field,label])=><button key={field} role="switch" aria-checked={p[field]??true} onClick={()=>save(x=>({...x,[field]:!(x[field]??true)}))}>{label}<span/></button>)}
 </div>
 <h3>Daily goal</h3><div className="filters">{[10,20,30].map(n=><button key={n} className={p.minutes===n?'primary':'secondary'} onClick={()=>save(old=>({...old,minutes:n}))}>{n} min</button>)}</div><h3>Local backup</h3><p>Progress stays on this device. Export this player before switching devices. To keep both profiles, import a new player under Progress.</p><button className="secondary" onClick={()=>download(p)}><Download/>Export progress</button>
 <label className="secondary"><Upload/>Import backup<input type="file" accept=".json" onChange={async ev=>{const f=ev.target.files?.[0];ev.target.value='';if(!f)return;try{const data=await readBackup(f);if(confirm(tr('Replace local progress with this backup?'))){save(()=>data);navigate(0)}}catch{alert(tr('Invalid backup. Your progress is unchanged.'))}}}/></label>
 <a href="/notices.txt" target="_blank">Software credits</a></section></dialog>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
if(location.hostname!=='coach.invalid'&&location.hostname!=='appassets.androidplatform.net'&&import.meta.env.PROD){
 if(import.meta.env.MODE==='mobile'){
  const status=document.createElement('div')
  status.setAttribute('role','status')
  status.style.cssText='position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#143c33;color:white;padding:10px 16px;border-radius:12px;z-index:9999;font:14px system-ui;width:max-content;max-width:85vw;pointer-events:none'
  document.body.append(status)
  status.textContent='Saving lessons and Stockfish for offline play…'
  const failed=()=>{status.textContent='Offline setup incomplete. Reopen online using HTTPS or localhost.';setTimeout(()=>status.remove(),10000)}
  if(!('serviceWorker' in navigator))failed()
  else navigator.serviceWorker.register('/sw.js').then(async registration=>{
   const installing=registration.installing
   if(installing)await new Promise<void>((ok,fail)=>{
    const check=()=>{if(installing.state==='redundant')fail();else if(['installed','activated','activating'].includes(installing.state))ok()}
    installing.addEventListener('statechange',check);check()
   })
   await navigator.serviceWorker.ready
   if(!(await caches.match('/engine/stockfish-19-lite-single.wasm')))throw Error()
   status.textContent=registration.waiting?'Update saved. Close all Chess Coach windows and reopen.':'Ready offline'
   setTimeout(()=>status.remove(),3500)
  }).catch(failed)
 }else if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js')
}




