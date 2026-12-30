import Coach from './Coach'
import {useState} from 'react'
import {ArrowLeft,ArrowRight,FlipVertical2,Eye} from 'lucide-react'
import type {Progress} from './storage'
import {files,ranks,squares,round,type Observation} from './observation'
import {prepareAudio,knock,retrySound} from './knock'
import './observation.css'

export default function ObservationTrainer({p,save,exit}:{p:Progress,save:(fn:(old:Progress)=>Progress)=>void,exit:()=>void}){
 const [first]=useState(()=>round()),[typed,type]=useState('')
 const o=p.observation??first
 const {deck,at,flip,labels,mode,missed,wrong,solved}=o
 const target=deck[at],name=mode==='Name'||(mode==='Mixed'&&at%2===1)
 const done=solved&&at===deck.length-1
 const cells=flip?[...squares].reverse():squares
 const axes=labels||!!wrong||solved
 function update(patch:Partial<Observation>){
  type('')
  save(old=>({...old,observation:{...o,...patch}}))
 }
 function guess(s:string){
  if(solved||!squares.includes(s))return
  const ok=s===target
  if(p.sound!==false){prepareAudio();if(ok)knock(false);else retrySound()}
  update(ok?{solved:true,wrong:'',total:o.total+1,clean:o.clean+Number(!missed.includes(target))}:
   {wrong:s,missed:missed.includes(target)?missed:[...missed,target]})
 }
 const prompt=name?'Name the marked square':'Find '+target
 const align=(s:string)=>s[0]===target[0]||s[1]===target[1]
 return <div className="observe">
 <div className="line top"><button onClick={exit}><ArrowLeft size={17}/> Practice</button><b>Observation</b><small>{at+1} / {deck.length}</small></div>
 <div className="study"><div>
 <div className="line obs-prompt"><strong>{solved?'Correct · '+target:prompt}</strong><small>{flip?'Black':'White'} view</small></div>
 <div className="coach-board obs-board" role="group" aria-label="Coordinate practice">
 {cells.map((s,i)=><button key={s} data-square={s} aria-label={name&&!solved?'Board square':s} disabled={name||solved}
 className={"coach-cell "+((i%8+Math.floor(i/8))%2?'dark-square ':'')+((wrong||solved)&&align(s)?'trace ':'')+(wrong===s?'miss ':'')}
 onClick={()=>guess(s)}>
 {axes&&i%8===0&&<span className="board-rank">{s[1]}</span>}
 {axes&&i>=56&&<span className="board-file">{s[0]}</span>}
 {(name||solved)&&target===s&&<span className="target-dot">{solved?target:''}</span>}
 </button>)}
 </div>
 <div className="line obs-tools"><button onClick={()=>update({flip:!flip})}><FlipVertical2 size={16}/>Flip board</button>
 <button aria-pressed={labels} onClick={()=>update({labels:!labels})}><Eye size={16}/>Labels {labels?'on':'off'}</button></div>
 </div>
 <section className="card notes"><span className="eyebrow">{done?'Round complete':'Square coordinates'}</span>
 <h2 aria-live="polite">{done?(deck.length-missed.length)+' / '+deck.length+' on the first try':solved?target+' · File '+target[0]+', rank '+target[1]:prompt}</h2>
 {!solved&&name&&<form onSubmit={e=>{e.preventDefault();guess(typed)}}>
 <div className="obs-input"><input aria-label="Square name" placeholder="e.g. c4" autoComplete="off" autoFocus maxLength={2} value={typed} onChange={e=>type(e.target.value.toLowerCase())}/>
 <button className="primary" disabled={!squares.includes(typed)}>Check</button></div>
 <div className="obs-pad">{[...files].map(f=><button type="button" key={f} aria-pressed={typed[0]===f} onClick={()=>type(f)}>{f}</button>)}
 {[...ranks].map(r=><button type="button" key={r} disabled={!files.includes(typed[0]??'!')} onClick={()=>guess(typed[0]+r)}>{r}</button>)}</div>
 </form>}
 {wrong&&!solved&&<div role="status"><Coach mood="retry">You chose {wrong}. {wrong[0]===target[0]?'Right file. Check the row.':wrong[1]===target[1]?'Right rank. Check the column.':'Follow the highlighted column and row to their crossing.'}</Coach></div>}
 {solved&&<Coach mood={done?'celebrate':'happy'}>{done?'Round complete. Take a breather!':'You found '+target+'.'}</Coach>}
 {done?<>{missed.length>0&&<><p>Practise again · {missed.join(', ')}</p><button className="primary" onClick={()=>update(round(o,true))}>Review missed squares</button></>}
 <button className={missed.length?'secondary':'primary'} onClick={()=>update(round(o))}>New round</button></>:
 solved?<button className="primary" autoFocus onClick={()=>update({at:at+1,solved:false})}>Next square <ArrowRight size={17}/></button>:
 <>{!wrong&&<Coach mood="thinking">Read the letter first. It names a column, called a <b>file</b>. The number names a row, called a <b>rank</b>. {flip?'From Black’s side, a1 is at the top right.':'From White’s side, a1 is at the bottom left.'}</Coach>}</>}
 <div className="obs-modes">{(['Find','Name','Mixed'] as const).map(m=><button key={m} disabled={solved&&!done} aria-pressed={m===mode} onClick={()=>update({mode:m})}>{m}</button>)}</div>
 <small>Mixed alternates finding and naming. Hide labels to practise from memory. They return for feedback.</small>
 {o.total>0&&<small>All rounds · {o.clean} / {o.total} correct first time</small>}
 </section></div></div>
}
