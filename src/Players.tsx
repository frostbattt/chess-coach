import {tr} from './i18n/text'
import {useState} from 'react'
import {Users,Upload} from 'lucide-react'
import {activePlayer,blankPlayer,players,readBackup,switchPlayer} from './storage'

export default function Players({welcome=false}:{welcome?:boolean}){
 const [rows,list]=useState<Awaited<ReturnType<typeof players>>>()
 const [busy,working]=useState(false)
 const [name,setName]=useState('')
 async function act(fn:()=>Promise<void>){
  if(busy)return
  working(true)
  try{await fn()}catch(err){alert(tr(err instanceof Error?err.message:'Could not open this profile.'))}
  finally{working(false)}
 }
 return <section className="card local-players">
 <h3><Users size={20}/> {welcome?'Welcome to Chess Coach':'Local players'}</h3>
 <p>{welcome?'Continue below to start fresh. Already trained in your browser? Open the old app and choose Progress → Settings & backup → Export progress. Import that file here.':'Each player has separate training, settings and progress. Anyone using this Windows account can switch players.'}</p>
 <div className="filters">
 <label className="secondary"><Upload size={17}/>Import as new player<input type="file" accept=".json" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value=''
 if(file)await act(async()=>{
  const data=await readBackup(file)
  const who=data.displayName||'Imported player'
  if(confirm(tr('Open '+who+' with '+data.xp+' XP and '+data.attempts.length+' recorded attempts? Existing players will be kept.')))
   await switchPlayer(undefined,{...data,displayName:who})
 })
 }}/></label>
 <button className="secondary" disabled={busy} onClick={()=>act(async()=>list(rows?undefined:await players()))}>{rows?'Close players':'Switch or add player'}</button>
 </div>
 {rows&&<>
 {rows.map(x=><button key={x.id} className="lesson" disabled={busy||x.id===activePlayer} onClick={()=>act(()=>switchPlayer(x.id))}><span className="label"><span translate="no">{x.name}</span> · {x.xp} XP</span>{x.id===activePlayer?'Current':'Open'}</button>)}
 <form className="filters" onSubmit={e=>{e.preventDefault();if(name.trim())void act(()=>switchPlayer(undefined,blankPlayer(name.trim())))}}>
 <input aria-label="New player name" placeholder="New player name" maxLength={32} value={name} onChange={e=>setName(e.target.value)}/>
 <button className="primary" disabled={busy||!name.trim()}>Create player</button></form></>}
 </section>
}
