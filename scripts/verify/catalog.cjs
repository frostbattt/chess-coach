const assert=require('node:assert/strict'),fs=require('node:fs')
const {routes,positions,paths,notes}=require('../catalog.cjs')
const {courses}=require('../../content/openings/courses.ts')
const {stages}=require('../../content/openings/stages.ts')
const saved=require('../../content/openings/route-ids.json')
assert.deepEqual(routes.map(x=>x.pgn),saved,'Opening IDs changed. Append new PGNs without reordering saved routes.')
const indexes=routes.map((_,i)=>i)
const sorted=xs=>xs.slice().sort((a,b)=>a-b)
assert.deepEqual(sorted(stages.flatMap(s=>s.ids)),indexes)
assert.deepEqual(sorted(courses.flatMap(c=>c.indexes)),indexes)
for(const c of courses)assert.deepEqual(sorted(c.groups.flatMap(g=>g.routes)),sorted(c.indexes))
const ids=positions.map(p=>p.id).sort()
assert.equal(new Set(ids).size,ids.length)
assert.deepEqual(Object.keys(notes).sort(),ids)
assert.deepEqual(Object.values(paths).flatMap(a=>a.flatMap(s=>s.ids)).sort(),ids)
for(const [phase,list] of Object.entries(paths))for(const s of list){
 assert.equal(s.ids.length,3)
 for(const id of s.ids)assert(positions.find(p=>p.id===id).themes.split(' ').includes(phase))
}
const {Chess}=require('chess.js')
const seen=new Set(),dir='data/evaluations/'
for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('-evals.json'))){
 for(const fen of Object.keys(JSON.parse(fs.readFileSync(dir+file,'utf8')))){
  assert(!seen.has(fen),'Duplicate engine position '+fen)
  seen.add(fen)
 }
}
for(const route of routes){
 const game=new Chess()
 game.loadPgn(route.pgn,{strict:true})
 for(const m of game.history({verbose:true}))assert(seen.has(m.before),route.title)
}
for(const p of positions)for(const m of p.moves)assert(seen.has(m.before))
console.log('PASS stable route IDs, course groups, trainer coverage and engine batches')
