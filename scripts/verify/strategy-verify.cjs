const fs=require('fs'), assert=require('node:assert/strict'),{Chess}=require('chess.js')
const rows=new Map(fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>[x.split(',')[0],x.split(',')]))
const positions=require('../../content/trainers/strategy/strategy-positions.json'),scores=require('../../data/evaluations/strategy-evals.json')
const paths=require('../../content/trainers/strategy/strategy-paths.json'),ids=new Set(require('../../content/trainers/core/phase-positions.json').concat(require('../../content/trainers/practice/more-positions.json')).map(x=>x.id))
let moves=0,count=0
for(const phase of ['middlegame','endgame']){
 const notes=phase==='middlegame'?require('../../content/trainers/strategy/strategy-middle.json'):require('../../content/trainers/strategy/strategy-end.json')
 assert.equal(paths[phase].length,2)
 for(const stage of paths[phase]){
  assert.equal(stage.ids.length,3)
  for(const id of stage.ids){
   assert(!ids.has(id));ids.add(id)
   const [,fen,uci,rating,,,,themes,url]=rows.get(id),g=new Chess(fen)
   assert(themes.split(' ').includes(phase))
   const [setup,...line]=uci.split(' ').map(u=>{
    const {before,after,san,lan}=g.move(u)
    assert.equal(new Chess(before).move(san,{strict:true}).lan,u)
    return {before,after,san,lan}
   })
   assert.deepEqual(positions.find(p=>p.id===id),{id,setup,moves:line,rating,themes,url})
   const n=notes[id]
   for(const k of ['title','goal','lesson','question','answer','trap','feedback'])assert(n[k].trim(),id+k)
   assert.notEqual(n.answer,n.trap)
   assert(n.why.length===line.length&&n.why.every(w=>w.trim()))
   line.forEach(({before,san},i)=>{
    const a=scores[before]
    assert.deepEqual(a.map(r=>r.san).sort(),new Chess(before).moves().sort())
    assert(a.every((r,j)=>r.depth===14&&Number.isInteger(r.score)&&(!j||r.score<=a[j-1].score)))
    const gap=a[0].score-a.find(r=>r.san===san).score
    if(i%2===0)assert(gap<=30,id+' '+san)
    else if(gap>30)console.log(id,'illustrative reply',san,'trails',a[0].san,gap,'cp')
    moves++;count+=a.length
   })
  }
 }
}
assert.equal(ids.size,48)
assert.equal(positions.length,12)
console.log('PASS 12 strategy lessons',moves,'plies',count,'legal moves')
