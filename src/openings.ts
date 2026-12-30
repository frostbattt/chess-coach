import {Chess,type Move} from 'chess.js'
import manifest from '../content/openings/sets.json'
import type original from '../content/openings/italian/opening-lines.json'
export {courses} from '../content/openings/courses'

// Explicit manifest order preserves the numeric IDs stored in existing profiles.
const entries=import.meta.glob<typeof original>('../content/openings/*/*-lines.json',{eager:true,import:'default'})
const reasons=import.meta.glob<Record<string,string>>('../content/openings/*/*-notes.json',{eager:true,import:'default'})
export const routes=Object.values(manifest).flatMap(name=>{
 const prefix='../content/openings/'+name
 const notes=reasons[prefix+'-notes.json']
 return entries[prefix+'-lines.json'].map(entry=>({...entry,notes}))
})
export const lines=routes.map(({pgn})=>{const game=new Chess();game.loadPgn(pgn,{strict:true});return game.history({verbose:true})})
export function reason(index:number,m:Move){
 return routes[index].notes[m.before+' '+m.san]
}
