const fs=require('fs'),assert=require('node:assert/strict'),{Chess}=require('chess.js')
const {routes}=require('../catalog.cjs')
const source=new Set(['source','b','d'].flatMap(n=>fs.readFileSync('data/sources/opening-'+n+'.tsv','utf8').trim().split(/\r?\n/)))
const seen=new Set(),scores={}
for(const file of fs.readdirSync('data/evaluations').filter(f=>f.endsWith('-evals.json')))Object.assign(scores,require('../../data/evaluations/'+file))
const names=new Set()
let count=0
for(const p of routes){
 assert(!names.has(p.title),p.title);names.add(p.title)
}
for(const prefix of Object.values(require('../../content/openings/sets.json')).slice(13,20)){
 const path='../../content/openings/'+prefix
 const notes=require(path+'-notes.json'),keys=new Set()
 for(const {pgn,title,plan,name,eco} of require(path+'-lines.json')){
  assert(source.has([eco,name,pgn].join('\t')),name)
  assert(title.trim()&&plan.trim())
  const g=new Chess()
  g.loadPgn(pgn,{strict:true})
  for(const {san,before,after} of g.history({verbose:true})){
   const key=before+' '+san
   keys.add(key)
   assert(notes[key]?.trim(),key)
   count++
   const board=new Chess(before),rows=scores[before]
   assert.equal(board.move(san,{strict:true}).after,after)
   if(!seen.has(before)){
    assert.deepEqual(rows.map(x=>x.san).sort(),new Chess(before).moves().sort())
    assert(rows.every((x,i)=>x.depth===14&&Number.isInteger(x.score)&&(!i||x.score<=rows[i-1].score)))
    seen.add(before)
   }
  }
 }
 assert.deepEqual([...keys].sort(),Object.keys(notes).sort())
}
console.log('PASS 11 branches',count,'plies',seen.size,'positions')
