const fs=require('fs'),assert=require('assert/strict')
const [role,key]=process.argv.slice(2)
const scopes={
 ui:'src/App.tsx and only the relevant feature component and CSS. Check desktop and mobile.',
 qa:'scripts/qa.cjs and selected tests from npm run -s qa -- --changed --plan. Use isolated test profiles.',
 author:'docs/AUTHORING.md and drafts/<key>/lesson.json. Choose a learning objective, explain every move and check reused notes.',
 reviewer:'Check each source, position, explanation, alternatives, level and practical value independently. Record specific findings in review.json. Leave failures unapproved.'
}
assert(Object.hasOwn(scopes,role),'Choose ui, qa, author or reviewer')
if(role==='reviewer'){
 assert(/^[a-z][a-z0-9-]{1,39}$/.test(key||''))
 const {read,line,engine,sources,fingerprint,validate}=require('./content/common.cjs')
 const dir='drafts/'+key+'/',d=read(dir+'lesson.json'),refs=sources(d.kind)
 const scores={...read(dir+'engine.json'),...engine()},evidence={}
 const moves=d.entries?d.entries.flatMap(x=>line(x.pgn)):d.positions.flatMap(x=>x.moves)
 const analysis=moves.map(m=>{
  const rows=evidence[m.before]=scores[m.before]
  const gap=validate(m,rows)
  return {...m,gap,options:rows.filter(x=>x.san===m.san||rows[0].score-x.score<=30)}
 })
 assert.equal(read(dir+'review.json').digest,fingerprint([d,evidence]),'Repeat --check')
 require('./tasks.cjs').write(dir+'packet.json',{sources:d.ids.map(id=>[id,refs.get(id)]),analysis})
 console.log(dir+' only: lesson.json, packet.json, differences.json, review.json.')
}
console.log(scopes[role].replace('<key>',key||'<key>'),'Report in 200 words or fewer plus paths.')
