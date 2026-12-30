const fs=require('fs'), assert=require('node:assert/strict'),{Chess}=require('chess.js')
const rows=new Map(fs.readFileSync('data/sources/technique.csv','utf8').trim().split(/\r?\n/).map(x=>[x.split(',')[0],x.split(',')]))
const positions=require('../../content/trainers/technique/positions.json'),scores=require('../../data/evaluations/technique-evals.json')
const paths=require('../../content/trainers/technique/paths.json'),ids=new Set()
const tb=require('../../content/trainers/technique/tablebase.json')
const digest=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
for(const [file,hash] of Object.entries(require('./technique-reviewed.json')))assert.equal(digest(file),hash,'Recheck '+file)
let moves=0,count=0
for(const phase of ['middlegame','endgame']){
 const notes=phase==='middlegame'?require('../../content/trainers/technique/middle.json'):require('../../content/trainers/technique/end.json')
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
    if(phase==='endgame'){
     const x=tb[before],legal=new Chess(before).moves({verbose:true})
     assert.deepEqual(Object.keys(x.after).sort(),legal.map(m=>m.lan).sort())
     assert.equal(x.result,i%2?'loss':'win')
     assert.equal(x.after[line[i].lan],i%2?'win':'loss')
     assert(Object.values(x.after).every(v=>['win','loss','draw'].includes(v)))
     if(i%2===0)assert.equal(Object.values(x.after).filter(v=>v==='loss').length,1)
    }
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
assert.equal(ids.size,12)
assert.equal(Object.keys(tb).length,34)
assert.equal(positions.length,12)
console.log('PASS 12 technique lessons',moves,'plies',count,'legal moves')
