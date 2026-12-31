const assert=require('node:assert/strict')
const {inputs,read,approved,engine,sources,puzzle,line,need,validate}=require('../content/common.cjs')
const ledger=read('scripts/verify/published.json')
assert.deepEqual(inputs(),ledger.files,'Published files changed. Check review and source records.')
const {Chess}=require('chess.js')
const evals=engine()
// Check the announced distance against both the recorded line and Stockfish's best defense.
for(const p of require('../catalog.cjs').positions){
 const mate=p.themes.match(/\bmateIn([1-4])\b/)
 if(!mate)continue
 assert.equal(p.moves.length,2*Number(mate[1])-1,p.id)
 assert(new Chess(p.moves.at(-1).after).isCheckmate(),p.id)
 p.moves.forEach((m,i)=>{
  const rows=evals[m.before]
  const expected=(i%2?-1:1)*(100000-Math.ceil((p.moves.length-i)/2))
  assert.equal(rows[0].score,expected,p.id+' best play at '+i)
  assert.equal(rows.find(r=>r.san===m.san).score,expected,p.id+' recorded play at '+i)
 })
}
for(const pack of ledger.packs){
 const {kind,key,author,review,digest,ids}=pack
 approved(review,author,digest)
 const refs=sources(kind)
 if(kind==='opening'){
  const base='content/openings/'+read('content/openings/sets.json')[key]
  const entries=read(base+'-lines.json'),notes=read(base+'-notes.json')
  assert.equal(entries.length,ids.length)
  entries.forEach(({title,plan,...row},i)=>{
   assert.deepEqual(row,refs.get(ids[i]));need(title,'Title');need(plan,'Plan')
   for(const m of line(row.pgn)){validate(m,evals[m.before]);need(notes[m.before+' '+m.san],'Why')}
  })
 }else{
  const path='content/trainers/'+key+'/'
  const positions=read(path+'positions.json'),notes=read(path+'notes.json')
  assert.deepEqual(positions,ids.map(id=>puzzle(refs.get(id))))
  for(const p of positions){
   const n=notes[p.id]
   for(const k of ['title','goal','question','answer','trap','feedback','lesson'])need(n[k],k)
   assert.notEqual(n.answer,n.trap)
   assert.equal(n.why.length,p.moves.length)
   p.moves.forEach((m,i)=>{
    need(n.why[i],'Why')
    const gap=validate(m,evals[m.before])
    if(n.tablebase||key==='liquidation'){
     const row=n.tablebase[m.before],game=new Chess(m.before)
     assert.deepEqual(Object.keys(row.after).sort(),game.moves({verbose:true}).map(move=>move.lan).sort())
     assert.equal(row.result,i%2?'loss':'win')
     assert.equal(row.after[m.lan],i%2?'win':'loss')
     assert(Object.values(row.after).every(x=>['win','loss','draw'].includes(x)))
     if(!(i%2))assert.equal(Object.values(row.after).filter(x=>x==='loss').length,1)
    }
    if(!(i%2))assert(gap<=30,p.id+' outside engine tolerance')
   })
  }
 }
}
console.log('PASS published file ledger and '+ledger.packs.length+' new packs')
