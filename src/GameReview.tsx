import {useEffect,useRef,useState} from 'react'
import {ArrowRight,FileUp,ShieldCheck} from 'lucide-react'
import Board from './Board'
import {parseGame,explain,score,type Finding} from './review'
import {desktopReview} from './desktopReview'
const desktop=import.meta.env.MODE==='mobile'||typeof location!=='undefined'&&location.hostname==='coach.invalid'
type Review=ReturnType<typeof explain>
export default function GameReview({train,titles}:{train:(i:number)=>void,titles:string[]}){
 const [text,setText]=useState(''),[color,side]=useState<'w'|'b'>('w')
 const [results,setResults]=useState<Review[]>(),[error,fail]=useState('')
 const [progress,update]=useState<{done:number,total:number}>(),[active,select]=useState(0),[step,show]=useState(0)
 const controller=useRef<AbortController|null>(null)
 useEffect(()=>()=>controller.current?.abort(),[])
 async function run(){
  const job=controller.current=new AbortController()
  fail('');select(0);show(0)
  try{
   const {history,pgn}=parseGame(text)
   update({done:0,total:history.filter(m=>m.color===color).length})
   if(desktop){
    const findings=await desktopReview(history,color,pgn.endsWith('1/2-1/2'),job.signal,update)
    setResults(findings.map(r=>explain(r,history)))
    return
   }
   const response=await fetch('/review',{method:'POST',signal:job.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({color,pgn})})
   if(!response.ok||!response.body)throw Error('Restart Chess Coach.cmd to enable the local engine.')
   const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
   let buffer=''
   while(true){
    const chunk=await reader.read()
    if(chunk.done)throw Error('Review stopped early. Check that the local launcher is running.')
    buffer+=chunk.value
    const lines=buffer.split('\n');buffer=lines.pop()!
    for(const line of lines){
     if(!line)continue
     const x=JSON.parse(line)
     if(x.error)throw Error(x.error)
     if(x.results){setResults(x.results.map((r:Finding)=>explain(r,history)));return}
     update(x)
    }
   }
  }catch(e){if(!job.signal.aborted)fail(!desktop&&e instanceof TypeError?'Open Start Chess Coach.cmd to run the engine locally.':(e as Error).message)}
  finally{update(undefined)}
 }
 const r=results?.[active]
 return <div className="game">
 <div className="line"><h1>Game review</h1>{results&&<button className="secondary" onClick={()=>{setResults(undefined);setText('')}}>New game</button>}</div>
 {progress?<section className="card center" aria-live="polite"><h2>Reviewing your moves</h2><p>{progress.done} of {progress.total} checked</p><progress value={progress.done} max={progress.total||1}/><button className="secondary" onClick={()=>controller.current?.abort()}>Cancel</button></section>
 :!results?<div className="layout"><section className="card">
 <div className="line"><h3>Import one game</h3><label className="secondary"><FileUp size={18}/>Open PGN<input type="file" accept=".pgn,.txt" aria-label="Open PGN" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return
 try{if(file.size>200000)throw Error();setText(await file.text());fail('')}catch{fail('Choose a single PGN file under 200 KB.')}
 }}/></label></div>
 <textarea placeholder="Or paste your PGN here…" aria-label="PGN moves" value={text} maxLength={200000} onChange={e=>{setText(e.target.value);fail('')}}/>
 <b>I played as</b><div className="filters">{(['w','b'] as const).map(s=><button key={s} aria-pressed={s===color} className={s===color?'primary':'secondary'} onClick={()=>side(s)}>{s==='w'?'White':'Black'}</button>)}</div>
 {error&&<p role="alert" className="error">{error}</p>}
 <button className="primary" disabled={!text.trim()} onClick={run}>Review game <ArrowRight size={18}/></button>
 </section><aside><section className="card"><h3>From Chess.com</h3><p>Open a finished game and use its share or download menu to copy or save the PGN. This is the text record of the moves.</p><p>Choose your side to find up to three moves where the engine sees the biggest drop in your chances.</p><small>Standard chess · Up to 150 moves</small></section>
 <section className="card"><h3><ShieldCheck/>On this device</h3><p>{desktop?'Stockfish reviews your moves offline in this app.':'Keep the launcher running. Only moves and the result go to your local engine.'} The review clears when you reload.</p></section></aside></div>
 :!r?<section className="card center"><h2>No large drops found</h2><p>Stockfish found no loss above 0.80 pawns or missed or newly allowed forced mate for this side at depth 12. Smaller inaccuracies can still matter.</p></section>
 :<><div className="filters">{results.map((x,i)=><button key={x.ply} onClick={()=>{select(i);show(0)}} className={active===i?'primary':'secondary'}>Move {Math.ceil(x.ply/2)} · {x.played}</button>)}</div>
 <div className="study"><div>
 <Board fen={step===2?r.actual.after:step===3?r.best.after:r.fen} flip={color==='b'} onMove={()=>{}} disabled arrow={[r.actual.lan,r.best.lan,r.replyMove?.lan,r.line?.lan][step]}/>
 <div className="filters">{['You played','Better move',r.replyMove?'Their reply':'',r.line?'Best line':''].map((s,i)=>s&&<button key={s} className={step===i?'primary':'secondary'} onClick={()=>show(i)}>{s}</button>)}</div>
 <small>{['Before your move · '+r.played,'Before your move · '+r.best.san,'Possible response to '+r.played+' · '+r.reply,'Possible response to '+r.best.san+' · '+r.line?.san][step]}</small>
 </div><section className="card notes"><span className="eyebrow">Review {active+1} of {results.length}</span><h2>{r.played} → {r.best.san}</h2>
 <p>{r.response}</p><h3>Why?</h3><p>{r.why}</p>
 <div className="hint"><b>{score(r.before)} → {score(r.after)}</b><br/>Before and after your move. Positive numbers favor you, in pawn units.</div>
 <small>General · Your PGN · Stockfish 19 Lite, depth {r.depth} · Estimates can change with deeper analysis.</small>
 <button className="secondary" onClick={()=>train(r.lesson)}>Practice · {titles[r.lesson]} <ArrowRight size={16}/></button>
 </section></div></>}
 </div>
}

