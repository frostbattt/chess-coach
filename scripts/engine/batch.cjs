const {Chess}=require('chess.js')
const sets=require('../../content/openings/sets.json')
const evaluate=require('./evaluate.cjs')

// Only earlier batches can supply scores for shared opening positions.
module.exports=function batch(name,{openings=[],trainer,previous=[]}){
 const positions=new Map()
 function add(m){
  if(!positions.has(m.before))positions.set(m.before,new Set())
  positions.get(m.before).add(m.san)
 }
 if(trainer)for(const p of require('../../content/trainers/'+trainer+'.json'))p.moves.forEach(add)
 for(const key of openings){
  for(const entry of require('../../content/openings/'+sets[key]+'-lines.json')){
   const game=new Chess()
   game.loadPgn(entry.pgn,{strict:true})
   const moves=game.history({verbose:true})
   if(!moves.length)throw Error('Empty line '+entry.name)
   moves.forEach(add)
  }
 }
 for(const source of previous){
  for(const fen of Object.keys(require('../../data/evaluations/'+source+'-evals.json')))positions.delete(fen)
 }
 if(process.argv.includes('--check')){
  const stored=require('../../data/evaluations/'+name+'-evals.json')
  require('node:assert/strict').deepEqual([...positions.keys()].sort(),Object.keys(stored).sort())
  console.log(name,positions.size,'positions matched')
  return
 }
 if(!positions.size)throw Error('No new positions for '+name)
 return evaluate(positions,'data/evaluations/'+name+'-evals.json')
}
