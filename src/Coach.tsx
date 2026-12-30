import type {ReactNode} from 'react'
import {useProgress} from './storage'
import dog from './coach.png'
import faces from './expressions.png'
import './coach.css'

type Mood='ready'|'happy'|'thinking'|'retry'|'celebrate'
const expressions={ready:'ready to help',happy:'smiling',thinking:'thinking',retry:'encouraging you',celebrate:'giving a high five'}
export const defaultName='Sheik'

export default function Coach({children,mood='ready'}:{children:ReactNode,mood?:Mood}){
 const [p]=useProgress()
 const name=p.coachName?.trim()||defaultName
 return <div className="coach" data-mood={mood}>
  <span className="portrait"><img src={mood==='ready'?dog:faces} alt={name+' is '+expressions[mood]}/></span>
  <div><strong className="coach-name">{name}</strong>{children}</div>
 </div>
}

export function CoachSettings(){
 const [p,save]=useProgress()
 return <section className="coach-settings">
  <img src={dog} alt="" width="58"/>
  <div><label htmlFor="coach-name">Coach name</label>
   <input type="text" id="coach-name" maxLength={24} placeholder={defaultName}
    value={p.coachName??defaultName} autoComplete="off"
    onChange={event=>{const coachName=event.target.value;save(old=>({...old,coachName}))}}
    onBlur={()=>save(old=>({...old,coachName:old.coachName?.trim()||undefined}))}/>
   <button onClick={()=>save(old=>({...old,coachName:undefined}))}>Reset to {defaultName}</button>
  </div>
 </section>
}
