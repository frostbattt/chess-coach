export const files='abcdefgh', ranks='12345678'
export const squares=[...ranks].reverse().flatMap(r=>[...files].map(f=>f+r))
export type Observation={
 deck:string[],at:number,missed:string[],wrong:string,solved:boolean,
 flip:boolean,labels:boolean,mode:'Find'|'Name'|'Mixed',total:number,clean:number
}
export function round(previous?:Observation,review=false):Observation{
 const deck=review&&previous?.missed.length?[...previous.missed]:[...squares]
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return {deck:deck.slice(0,10),at:0,missed:[],wrong:'',solved:false,
  flip:previous?.flip??false,labels:previous?.labels??true,mode:previous?.mode??'Mixed',
  total:previous?.total??0,clean:previous?.clean??0}
}
export function validObservation(value:unknown):value is Observation{
 if(!value||typeof value!=='object')return false
 const o=value as Observation
 return Array.isArray(o.deck)&&o.deck.length>0&&o.deck.length<=10&&o.deck.every(s=>squares.includes(s))&&
 new Set(o.deck).size===o.deck.length&&Number.isInteger(o.at)&&o.at>=0&&o.at<o.deck.length&&
 Array.isArray(o.missed)&&o.missed.every(s=>o.deck.includes(s)&&o.deck.indexOf(s)<=o.at)&&new Set(o.missed).size===o.missed.length&&
 (o.wrong===''||squares.includes(o.wrong))&&[o.solved,o.flip,o.labels].every(b=>typeof b==='boolean')&&
 ['Find','Name','Mixed'].includes(o.mode)&&Number.isSafeInteger(o.total)&&Number.isSafeInteger(o.clean)&&o.total>=o.clean&&o.clean>=0
}
