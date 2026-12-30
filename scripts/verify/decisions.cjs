const fs=require('fs'),assert=require('node:assert/strict'),{Chess}=require('chess.js')
const rows=fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>x.split(','))
const scores=require('../../data/evaluations/decision-scores.json'),positions=require('../../content/decisions/positions.json'),notes=require('../../content/decisions/notes.json')
for(const [file,hash] of Object.entries(require('./branches-reviewed.json'))){
 assert.equal(require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,'Review changes to '+file)
}
for(const {id,fen,url,themes,choices} of positions){
 const row=rows.find(x=>x[0]===id)
 assert.deepEqual([fen,themes,url],[row[1],row[7],row[8]])
 const {all,deeper}=scores[id],n=notes[id]
 assert(n.title.trim()&&n.hint.trim()&&n.why.length===2&&n.why.every(x=>x.trim()))
 assert.deepEqual(all.map(x=>x.san).sort(),new Chess(fen).moves().sort())
 assert(all.every((x,i)=>x.depth===14&&Number.isSafeInteger(x.score)&&(!i||all[i-1].score>=x.score)))
 assert.equal(choices.length,2)
 assert.equal(deeper.length,3)
 for(const [i,x] of deeper.entries()){
  assert(x.depth===18&&Number.isInteger(x.score)&&(!i||x.score<deeper[i-1].score))
  const g=new Chess(fen)
  const [m]=x.pv.map(san=>g.move(san,{strict:true}))
  if(i<2){
   assert(x.score>=0)
   assert.equal(all[i].san,m.san)
   assert.deepEqual(choices[i],{san:m.san,lan:m.lan,after:m.after,score:x.score})
  }
 }
}
console.log('PASS',positions.length,'two-answer positions verified at depths 14 and 18')
