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
import Scene from './Scene'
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
 const [phase,setPhase]=useState<''|'decisions'|'observation'|'middlegame'|'endgame'>('')
 const [direct,setDirect]=useState(false)
 const [p,save]=useProgress(),[course,openCourse]=useState(-1),italian=course>=0
 const [page,go]=useState(0),[list,queue]=useState<Item[]>([]),[done,finish]=useState(false),[hint,hints]=useState(0),[error,wrong]=useState(''),[theme,filter]=useState(-1),[difficulty,level]=useState(0),[settings,configure]=useState(false),[secs,seconds]=useState(duration),[summary,end]=useState(false)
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
 function navigate(i:number){setPhase('');setDirect(false);openCourse(-1);reset();queue([]);go(i);configure(false)}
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
   return {...old,revealed,due,current:correct?'':item.id,completed:correct&&fresh?[...old.completed,item.id]:old.completed,
    attempts:[...old.attempts,{id:item.id,time:now,move:move.san,correct,hints:hint}],
    xp:old.xp+(correct&&fresh?(first&&clean?10:4):0),lastDay:correct?today:old.lastDay,
    streak:!correct||today===old.lastDay?old.streak:Math.round(gap)===1||freeze?old.streak+1:1,freeze:old.freeze-Number(freeze)}
  })
 }
 function next(){
  if(list.length===1){reset();queue([]);end(true)}
  else start(list.slice(1))
 }
 const resume=()=>start(due.includes(current)?due:inModule(current.i).slice(current.j).filter(x=>completed(current)||!completed(x)))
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
 <header><div className="bar"><button className="logo" onClick={()=>navigate(0)}><span><img src="/pieces/wn.svg" alt=""/></span>Chess Coach</button>
 <nav>{tabs.map((name,i)=>{const Icon=[BookOpen,Puzzle,Target,ChartNoAxesColumn][i];return <button key={name} className={page===i?'selected':''} onClick={()=>navigate(i)}><Icon size={19}/>{name}</button>})}</nav>
 <div className="stats"><span title="Day streak"><Flame color="#ea792c" fill="#ffb356" size={21}/>{p.streak}</span><span><Zap color="#dc9d18" fill="#ffc451" size={19}/>{p.xp} XP</span><Fullscreen/><button aria-label="Toggle dark mode" className="icon" onClick={()=>save(x=>({...x,dark:!x.dark}))}>{p.dark?<Sun/>:<Moon/>}</button><button aria-label="Quick settings" title="Quick settings" className="icon" onClick={()=>configure(true)}><Settings/></button></div></div></header>
 <main>{location.hostname==='coach.invalid'&&page===0&&!item&&!summary&&!p.displayName&&!p.attempts.length&&!p.observation&&!p.opening&&!p.drills&&<Players welcome/>}<div hidden={page!==2||!!item||summary}><GameReview titles={modules.map(m=>m.title)} train={i=>start(inModule(i))}/></div>
 {phase==='decisions'?<BestMove p={p} save={save} exit={()=>navigate(1)}/>:phase==='observation'?<ObservationTrainer p={p} save={save} exit={()=>navigate(1)}/>:phase?<PhaseTrainer phase={phase} p={p} save={save} paused={settings} exit={()=>navigate(1)}/>:italian?<Italian direct={direct} course={course} paused={settings} p={p} save={save} exit={()=>navigate(1)}/>:item?<><div className="line top"><button onClick={()=>navigate(page)}><ArrowLeft size={18}/>{tabs[page]}</button><b>{modules[item.i].title}</b><small>{item.j+1} / 5</small></div>
 <div className="study"><div><Board fen={done?item.after:item.fen} flip={item.fen.includes(' b ')} disabled={done} onMove={attempt} highlight={hint?item.reply.slice(0,2):undefined} arrow={hint>=2||done?item.reply.slice(0,4):undefined}/></div>
 <section className="card notes"><span className="eyebrow">{done?'Solved':(item.fen.includes(' b ')?'Black':'White')+' to move'}</span>
 <h2>{done?item.move+' · Well played!':item.task}</h2>
 {done?<><h3>Why?</h3><p>{item.why}</p><small>{item.move} = {item.hint.replace("Look at your ","").slice(0,-1)} to {item.reply.slice(2,4)}{item.reply.endsWith("q")?" (promote to queen)":""}</small><small>{item.label} · {item.source}</small><small>Stockfish 19 Lite · depth 14 · {item.evaluation} for the mover</small>
 <button className="primary" onClick={next}>{list.length===1?'Finish session':'Next exercise'}<ArrowRight/></button></>:<>
 <p>{modules[item.i].lesson}</p>
 {item.i<2&&<div className="legend">{Object.entries({k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'}).map(([id,name])=><span key={id}><img alt="" src={'/pieces/'+(item.fen.includes(' b ')?'b':'w')+id+'.svg'}/>{name}</span>)}</div>}
 <small>Last move · {item.last} &nbsp; / &nbsp; Tap or drag to move</small>
 <div aria-live="polite">{error&&<p className="error">{error}</p>}{hint>0&&<p className="hint">{hint===1?item.hint:'Follow the arrow to '+item.reply.slice(2,4)+(item.reply.endsWith('q')?' and choose a queen':'')+'.'}</p>}</div>
 <button className="secondary" disabled={hint>=2} onClick={()=>{hints(hint+1);save(old=>({...old,revealed:{...old.revealed,[item.id]:hint+1}}))}}><Lightbulb/>{hint?'Show the move':'Get a hint'}</button></>}
 <a href={'https://lichess.org/training/'+item.id} target="_blank" rel="noreferrer">Lichess #{item.id} ↗</a>
 <details><summary>Rules &amp; notation</summary><p>K king · Q queen · R rook · B bishop · N knight. A pawn has no letter. × or x means capture, + means check and # means mate.</p>
 <p>To castle, the king and chosen rook must never have moved. The space between them must be clear. The king moves two squares toward the rook and the rook crosses to the square beside it. The king cannot start, pass or finish in check.</p>
 <p>En passant lets a pawn capture an adjacent enemy pawn immediately after it advances two squares from home, as if it had advanced one. Your king must remain safe.</p>
 <p>A dead position is drawn if neither side can ever give mate by legal play. Only the player to move can claim a draw for three occurrences of the same position or 50 moves by each side without a pawn move or capture. The claim can also be made before playing a declared move that would reach either condition. Repetition requires the same side to move, piece placement and possible moves, including castling and en passant rights. Five occurrences or 75 such moves automatically draw the game, with checkmate on the last move taking precedence.</p>
 <a href="https://handbook.fide.com/chapter/E012023" target="_blank">General · FIDE articles 3, 5, 9 and Appendix C</a></details>
 </section></div></>:summary?<section className="card center"><Trophy size={48}/><h1>Session complete</h1><p>{total} of 25 exercises solved · {p.xp} XP earned so far</p><button className="primary" onClick={()=>navigate(0)}>Back to Learn</button></section>:page===0?<><section className="hero"><Scene/><div className="copy"><div className="badge"><GraduationCap size={17}/>Level 1 · First steps</div>
 <h1>{total===25?'First steps complete':modules[current.i].title}</h1>
 <p>{total===25?'Revisit a lesson or practice your skills.':modules[current.i].subtitle+' · Lesson '+(current.i+1)+' of 5'}</p>
 <button className="primary" onClick={resume}>Continue training<ArrowRight size={19}/></button></div></section>
 <div className="layout">{learning}<aside>{session}<section className="card review"><h3><RotateCcw size={19}/>Review queue</h3><p>{due.length?due.length+' exercises ready to revisit.':Object.keys(p.due).length?'Your next review is scheduled.':'Missed exercises will appear here for another try.'}</p>
 {due.length>0&&<button className="secondary" onClick={()=>start(due)}>Start review</button>}</section></aside></div></>:page===1?<><div className="line phase-top"><h1>Practice</h1><div className="phase-links"><button className="secondary" onClick={()=>{reset();setPhase('decisions')}}><Puzzle size={18}/>Best move <ChevronRight size={16}/></button><button className="secondary" onClick={()=>{reset();setPhase('observation')}}><Grid2X2 size={18}/>Observation <ChevronRight size={16}/></button>{(['middlegame','endgame'] as const).map((name,i)=><button key={name} className="secondary" onClick={()=>{reset();setPhase(name)}}>{i?<Crown size={18}/>:<Target size={18}/>}{i?'Endgame':'Middlegame'} <ChevronRight size={16}/></button>)}</div></div>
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
 <div className="preferences">
 <div>App theme</div>
 <div className="palettes" role="group" aria-label="App theme">{(['Forest','Coast','Plum'] as const).map(color=><button key={color} data-palette={color} aria-pressed={(p.appTheme??'Forest')===color} onClick={()=>save(x=>({...x,appTheme:color}))}><span/>{color}</button>)}</div>
 <div>Board theme</div>
 <div className="palettes">{(['Sage','Ocean','Walnut'] as const).map(color=><button key={color} data-board={color} aria-pressed={(p.boardTheme??'Sage')===color} onClick={()=>save(x=>({...x,boardTheme:color}))}><span/>{color}</button>)}</div>
 {([['coordinates','Coordinates'],['legalMoves','Legal move indicators'],['sound','Move sounds'],['dark','Dark mode']] as const).map(([field,label])=><button key={field} role="switch" aria-checked={p[field]??true} onClick={()=>save(x=>({...x,[field]:!(x[field]??true)}))}>{label}<span/></button>)}
 </div>
 <h3>Daily goal</h3><div className="filters">{[10,20,30].map(n=><button key={n} className={p.minutes===n?'primary':'secondary'} onClick={()=>save(old=>({...old,minutes:n}))}>{n} min</button>)}</div><h3>Local backup</h3><p>Progress stays on this device. Export this player before switching devices. To keep both profiles, import a new player under Progress.</p><button className="secondary" onClick={()=>download(p)}><Download/>Export progress</button>
 <label className="secondary"><Upload/>Import backup<input type="file" accept=".json" onChange={async ev=>{const f=ev.target.files?.[0];ev.target.value='';if(!f)return;try{const data=await readBackup(f);if(confirm('Replace local progress with this backup?')){save(()=>data);navigate(0)}}catch{alert('Invalid backup. Your progress is unchanged.')}}}/></label>
 <a href="/notices.txt" target="_blank">Software credits</a></section></dialog>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
if(location.hostname!=='coach.invalid'&&import.meta.env.PROD&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js')




