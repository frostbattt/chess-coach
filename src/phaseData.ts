import previous from '../content/trainers/technique/tablebase.json'
import packs from '../content/trainers/index.json'
import type core from '../content/trainers/core/phase-positions.json'
import type roadmap from '../content/trainers/core/phase-paths.json'

type RecordOfPlay={result:string,after:Record<string,string>}
export const exact:Record<string,RecordOfPlay>={...previous}
type Note={tablebase?:Record<string,RecordOfPlay>,title:string,goal:string,why:string[]}
type Lesson=Note & {question:string,answer:string,trap:string,feedback:string,lesson:string}
const files=import.meta.glob('../content/trainers/*/*.json',{eager:true,import:'default'})
function load<T>(name:string){
 const data=files['../content/trainers/'+name+'.json']
 if(!data)throw Error('Missing trainer file '+name)
 return data as T
}

export const positions=packs.flatMap(pack=>load<typeof core>(pack.positions))
const maps=packs.flatMap(pack=>pack.paths?[load<typeof roadmap>(pack.paths)]:[])
export const paths={
 middlegame:maps.flatMap(m=>m.middlegame),
 endgame:maps.flatMap(m=>m.endgame)
}
export const notes:Record<string,Note>={}
export const lessons:Record<string,Lesson>={}
for(const pack of packs)for(const file of pack.notes){
 for(const [id,note] of Object.entries(load<Record<string,Note|Lesson>>(file))){
  notes[id]=note
  if(note.tablebase)Object.assign(exact,note.tablebase)
  if('question' in note)lessons[id]=note
 }
}
