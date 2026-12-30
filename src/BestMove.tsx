import Coach from './Coach'
import {useState} from 'react'
import {Chess} from 'chess.js'
import {ArrowLeft,ArrowRight,Lightbulb,RotateCcw} from 'lucide-react'
import Board from './Board'
import {knock,retrySound} from './knock'
import type {Progress} from './storage'
import positions from '../content/decisions/positions.json'
import raw from '../content/decisions/notes.json'

const notes:Record<string,{title:string,hint:string,why:string[]}>=raw
const fmt=(n:number)=>(n>0?'+':'')+(n/100).toFixed(2)
type Props={p:Progress,save:(fn:(old:Progress)=>Progress)=>void,exit:()=>void}

export default function BestMove({p,save,exit}:Props){
 const solved=(i:number)=>p.completed.includes('best-'+positions[i].id)
 const [index,select]=useState(()=>Math.max(0,positions.findIndex((_,i)=>!solved(i))))
 const [choice,show]=useState(-1),[feedback,report]=useState(''),[compare,reveal]=useState(false)
 const {id,fen,choices}=positions[index],{title,hint,why}=notes[id]
 const flip=fen.includes(' b '),side=flip?'Black':'White',key='best-'+id
 const hints=p.revealed?.[key]??0
 const move=choices[choice],gap=choices[0].score-choices[1].score
 const total=positions.filter((_,i)=>solved(i)).length
 function start(i:number){
  select(i);show(-1);report('');reveal(false)
 }
 function help(stage:number){
  save(old=>({...old,revealed:{...old.revealed,[key]:Math.max(stage,hints)}}))
 }
 function play(lan:string){
  if(move||compare)return
  const m=new Chess(fen).move(lan)
  const rank=choices.findIndex(x=>x.lan===lan),correct=rank>=0
  if(p.sound!==false){if(correct)knock(!!m.captured);else retrySound()}
  report(correct?'':m.san+' is outside the top two. Check what your opponent can do next and try again.')
  show(rank)
  if(rank===0)reveal(true)
  save(old=>{
   const credit=rank===0?key:key+'-good'
   const first=correct&&!old.completed.includes(credit)
   const extra=first&&!old.completed.includes(key)
   const base=old.completed.includes(key+'-good')?0:4
   const earned=extra&&hints<3?base+(rank===0?(hints?3:8):0):0
   return {...old,xp:old.xp+earned,completed:first?[...old.completed,credit]:old.completed,
    attempts:[...old.attempts,{id:key,move:m.san,correct,hints,time:Date.now()}]}
  })
 }
 return <div className="phase decision">
 <div className="line top"><button onClick={exit}><ArrowLeft size={16}/> Practice</button><b>Best move</b><small>{total} / {positions.length} best moves found</small></div>
 <div className="study"><div>
 <Board fen={move?.after??fen} flip={flip} onMove={play} disabled={compare||!!move}
   arrow={move?.lan.slice(0,4)} highlight={!move&&!compare&&hints===2?choices[0].lan.slice(0,2):undefined}/>
 <div className="filters" aria-label="Select position">{positions.map((x,i)=><button key={x.id} className={index===i?'primary':'secondary'} aria-label={'Position '+(i+1)} aria-pressed={i===index} onClick={()=>start(i)}>{i+1}{solved(i)?' ✓':p.completed.includes('best-'+x.id+'-good')?' •':''}</button>)}</div>
 </div><section className="card notes">
 <span className="eyebrow">{side} {move?'played '+move.san:'to move'} · {index+1} / {positions.length}</span>
 <h2 role="status">{compare?feedback===''?'Best move · '+choices[0].san:'Compare the moves':move?'Good move · '+move.san:title}</h2>
 {compare?<><Coach mood={feedback?'thinking':'celebrate'}>{gap<=30?'These moves are close. Stockfish slightly prefers the first.':'Both score well. Compare what each move achieves.'} Select a move to see it on the board.</Coach>
 {choices.map((x,i)=><button className="secondary candidate" key={x.san} aria-pressed={i===choice} onClick={()=>show(i)}>
 <strong>{i===0?'Best':'Good'} · {x.san} · {fmt(x.score)}</strong><span>{why[i]}</span></button>)}
 <small>Stockfish 19 Lite · depth 18 · scores in pawns for {side}. This ranking can change with deeper analysis.</small>
 <button className="secondary" onClick={()=>start(index)}><RotateCcw size={16}/>Retry position</button></>:
 move?<><Coach mood="happy">{why[choice]}</Coach><p>This counts as a correct answer. Try to find the move Stockfish ranks higher.</p>
 <button className="primary" onClick={()=>show(-1)}>Find the best move</button></>:
 <><Coach mood={feedback?'retry':hints?'thinking':'ready'}>Think of two moves. Imagine the strongest reply to each, then play your favorite. Both top moves count as correct.</Coach>
 {feedback&&<p className="hint" role="alert">{feedback}</p>}
 {hints>0&&hints<3&&<p className="hint">{hints===1?hint:'Look at the piece on '+choices[0].lan.slice(0,2)+'.'}</p>}
 {hints<2&&<button className="secondary" onClick={()=>help(hints+1)}><Lightbulb size={17}/>{hints?'Show the piece':'Get a hint'}</button>}</>}
 {!compare&&<button className="secondary" onClick={()=>{help(3);report('revealed');show(0);reveal(true)}}>Compare both moves</button>}
 {(move||compare)&&<button className="primary" onClick={()=>index===positions.length-1?exit():start(index+1)}>{index===positions.length-1?'Finish practice':'Next position'} <ArrowRight size={17}/></button>}
 <small>General · Lichess CC0 · #{id}. This uses the position before the puzzle setup move. The two choices are ranked by Stockfish.</small>
 <a href={positions[index].url} target="_blank" rel="noreferrer">Source game ↗</a>
 </section></div></div>
}
