const assert=require('node:assert/strict')
const {inputs,read,approved,engine,sources,puzzle,line,need,validate}=require('../content/common.cjs')
const ledger=read('scripts/verify/published.json')
assert.deepEqual(inputs(),ledger.files,'Published files changed. Check review and source records.')
const evals=engine()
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
    if(!(i%2))assert(gap<=30,p.id+' outside engine tolerance')
   })
  }
 }
}
console.log('PASS published file ledger and '+ledger.packs.length+' new packs')
