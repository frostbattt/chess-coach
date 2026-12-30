const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {read,fingerprint,need,inputs,sources,puzzle,line,engine,validate,approved}=require('./common.cjs')
const {hash,write,run}=require('../tasks.cjs')
const evaluate=require('../engine/evaluate.cjs')
const ledgerFile='scripts/verify/published.json',ledger=read(ledgerFile)
const setsFile='content/openings/sets.json',sets=read(setsFile)
const trainers='content/trainers/index.json',routeFile='content/openings/route-ids.json'
const {positions,routes}=require('../catalog.cjs')
const [kind,key,...args]=process.argv.slice(2)
const opening=kind==='opening',refs=sources(kind)
const folder='drafts/'+key,base=folder+'/lesson.json',review=folder+'/review.json'
const text=x=>JSON.stringify(x,null,2)+'\n'
const normalized=fen=>fen.split(' ').slice(0,4).join(' ')
function lookup(){
 const q=args.join(' ').toLowerCase()
 const used=new Set(positions.map(x=>x.id))
 const lines=new Set(routes.map(x=>x.pgn))
 const found=[]
 for(const [id,x] of refs){
  if(opening?lines.has(x.pgn):used.has(id)||!/(middlegame|endgame)/.test(x.themes))continue
  const label=opening?[x.eco,x.name,x.pgn].join(' '):[x.rating,x.themes].join(' ')
  if(label.toLowerCase().includes(q))found.push(id+' '+label)
 }
 console.log(found.slice(0,12).join('\n')||'No matches', '\n'+found.length+' unused matches. Refine the query for a shorter list.')
}
function draft(){
 const phase=opening?undefined:args.shift(),ids=args
 if(!opening)assert(['middlegame','endgame'].includes(phase)&&ids.length===3,'Give a phase and three Lichess IDs')
 assert(ids.length&&new Set(ids).size===ids.length,'Choose distinct source IDs')
 const known=new Map()
 for(const set of Object.values(sets))for(const [k,v] of Object.entries(read('content/openings/'+set+'-notes.json'))){
  const pos=normalized(k)+' '+k.split(' ').at(-1)
  if(!known.has(pos))known.set(pos,v)
 }
 const titles=new Set(routes.map(x=>x.pgn)),used=new Set(positions.map(p=>normalized(p.setup.after)))
 const data={kind,key,author:'',level:'',objective:'',stage:'',stageGoal:'',ids}
 let reused=0
 if(opening){
  Object.assign(data,{course:'',root:'',group:'',branch:'',entries:[],notes:{}})
  for(const id of ids){
   const x=refs.get(id);assert(x,'Unknown source '+id)
   assert(!titles.has(x.pgn),'Duplicate opening line');titles.add(x.pgn)
   data.entries.push({...x,title:'',plan:''})
   for(const m of line(x.pgn)){
    const k=m.before+' '+m.san
    if(Object.hasOwn(data.notes,k))continue
    data.notes[k]=known.get(normalized(m.before)+' '+m.san)||''
    if(data.notes[k])reused++
   }
  }
 }else{
  Object.assign(data,{phase,positions:[],notes:{}})
  for(const id of ids){
   const x=refs.get(id);assert(x&&x.themes.split(' ').includes(phase),'Unknown ID or phase mismatch '+id)
   const p=puzzle(x),pos=normalized(p.setup.after)
   assert(!used.has(pos)&&!positions.some(y=>y.id===id),'Repeated puzzle '+id);used.add(pos)
   data.positions.push(p)
   data.notes[id]={title:'',goal:'',question:'',answer:'',trap:'',feedback:'',lesson:'',why:p.moves.map(()=> '')}
  }
 }
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(base,text(data),{flag:'wx'})
 console.log('Draft only:',base,'·',reused,'matching notes to recheck. Fill teaching fields before --check.')
}
async function inspect(d){
 assert.equal(d.kind,kind);assert.equal(d.key,key)
 const moves=[],seen=new Set(positions.map(p=>normalized(p.setup.after)))
 for(const name of ['author','objective','level','stage','stageGoal'])need(d[name],name)
 assert(new Set(d.ids).size===d.ids.length&&d.ids.length)
 if(opening){
  for(const name of ['course','root','group','branch'])need(d[name],name)
  assert.equal(d.ids.length,d.entries.length)
  const pgns=new Set(routes.map(x=>x.pgn)),titles=new Set(routes.map(x=>x.title)),keys=new Set()
  d.entries.forEach(({title,plan,...row},i)=>{
   assert.deepEqual(row,refs.get(d.ids[i]))
   need(title,'Title');need(plan,'Plan')
   assert(!pgns.has(row.pgn)&&!titles.has(title),'Duplicate route or title')
   pgns.add(row.pgn);titles.add(title)
   for(const m of line(row.pgn)){
    const k=m.before+' '+m.san
    need(d.notes[k],k);keys.add(k)
    moves.push({...m,role:'opening'})
   }
  })
  assert.deepEqual(Object.keys(d.notes).sort(),[...keys].sort())
 }else{
  assert(['middlegame','endgame'].includes(d.phase)&&d.ids.length===3)
  assert.deepEqual(d.positions,d.ids.map(id=>puzzle(refs.get(id))))
  assert.deepEqual(Object.keys(d.notes).sort(),d.ids.slice().sort())
  for(const p of d.positions){
   const n=d.notes[p.id],pos=normalized(p.setup.after)
   assert(p.themes.split(' ').includes(d.phase)&&!seen.has(pos)&&!positions.some(y=>y.id===p.id),'Duplicate or wrong phase')
   seen.add(pos)
   for(const field of ['title','goal','answer','trap','question','lesson','feedback'])need(n[field],field)
   assert.notEqual(n.answer,n.trap)
   assert.equal(n.why.length,p.moves.length)
   p.moves.forEach((m,i)=>{need(n.why[i],p.id+' why '+i);moves.push({...m,role:i%2?'reply':'learner'})})
  }
 }
 const scores=engine(),todo=new Map()
 for(const m of moves)if(!scores[m.before])todo.set(m.before,new Set([m.san]))
 const batch=folder+'/engine.json'
 const sig=fingerprint([hash(['scripts/engine/evaluate.cjs','node_modules/stockfish/bin/stockfish-19-lite-single.js','node_modules/stockfish/bin/stockfish-19-lite-single.wasm']),[...todo.keys()]])
 const previous=fs.existsSync(folder+'/cache.json')?read(folder+'/cache.json'):{}
 if(previous.sig!==sig||!fs.existsSync(batch)||previous.hash!==hash([batch])){
  if(todo.size)await evaluate(todo,batch)
  else write(batch,{})
  write(folder+'/cache.json',{sig,hash:hash([batch])})
 }
 const fresh=read(batch)
 assert.deepEqual(Object.keys(fresh).sort(),[...todo.keys()].sort())
 const differences=[],evidence={}
 for(const m of moves){
  const rows=scores[m.before]||fresh[m.before],gap=validate(m,rows)
  evidence[m.before]=rows
  if(gap>30)differences.push({fen:m.before,role:m.role,played:m.san,preferred:rows[0].san,gap})
 }
 write(folder+'/differences.json',differences)
 assert(!differences.some(x=>x.role==='learner'),'Puzzle move outside tolerance. See differences.json')
 const digest=fingerprint([d,evidence])
 return {digest,fresh,differences}
}
function publish(d,result){
 const r=read(review)
 approved(r,d.author,result.digest)
 assert.deepEqual(inputs(),ledger.files,'Existing content differs from independent review')
 const changes=new Map(),add=(f,x)=>{assert(!fs.existsSync(f),'Existing file '+f);changes.set(f,text(x))}
 if(opening){
  const name=key+'/'+key,first=routes.length,indexes=d.entries.map((_,i)=>first+i)
  changes.set(setsFile,text({...sets,[key]:name}))
  changes.set(routeFile,text([...read(routeFile),...d.entries.map(x=>x.pgn)]))
  add('content/openings/'+name+'-lines.json',d.entries);add('content/openings/'+name+'-notes.json',d.notes)
  const {courses}=require('../../content/openings/courses.ts'),{stages}=require('../../content/openings/stages.ts')
  let c=courses.find(x=>x.name===d.course)
  if(!c){c={name:d.course,root:d.root,indexes:[],groups:[]};courses.push(c)}
  assert.equal(c.root,d.root,'Use the existing course root')
  c.indexes.push(...indexes)
  const group=c.groups.find(x=>x.title===d.group)
  if(group){assert.equal(group.move,d.branch);group.routes.push(...indexes)}
  else c.groups.push({title:d.group,move:d.branch,routes:indexes})
  const stage=stages.find(x=>x.name===d.stage)
  if(stage){assert.equal(stage.goal,d.stageGoal);stage.ids.push(...indexes)}
  else stages.push({name:d.stage,goal:d.stageGoal,ids:indexes})
  for(const [k,v] of Object.entries({courses,stages}))changes.set('content/openings/'+k+'.ts','export const '+k+'=[\n '+v.map(x=>JSON.stringify(x)).join(',\n ')+'\n]\n')
 }else{
  const path='content/trainers/'+key+'/'
  const stages={middlegame:[],endgame:[]}
  stages[d.phase].push({name:d.stage,goal:d.stageGoal,ids:d.ids})
  add(path+'positions.json',d.positions);add(path+'notes.json',d.notes);add(path+'paths.json',stages)
  changes.set(trainers,text([...read(trainers),{positions:key+'/positions',notes:[key+'/notes'],paths:key+'/paths'}]))
 }
 if(Object.keys(result.fresh).length)add('data/evaluations/'+key+'-evals.json',result.fresh)
 const old=new Map()
 function put(f,body){
  old.set(f,fs.existsSync(f)?fs.readFileSync(f):null)
  fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,body)
 }
 try{
  for(const [f,v] of changes)put(f,v)
  ledger.packs.push({kind,key,ids:d.ids,author:d.author,level:d.level,objective:d.objective,review:r,digest:result.digest})
  ledger.files=inputs()
  put(ledgerFile,text(ledger))
  run('publish',['scripts/pipeline.cjs','verify','--full'])
  run('publish-types',['node_modules/typescript/bin/tsc'])
 }catch(e){
  for(const [f,v] of old)if(v===null)fs.unlinkSync(f);else fs.writeFileSync(f,v)
  throw e
 }
 console.log('Published to project only. Run npm run check before release.')
}
async function main(){
 assert(['opening','puzzles'].includes(kind))
 if(!key||key==='--help')return console.log('Use --search TERM, KEY '+(opening?'C:2 [C:3 ...]':'middlegame|endgame ID ID ID')+', KEY --check, or KEY --publish. See docs/AUTHORING.md.')
 if(key==='--search')return lookup()
 assert(/^[a-z][a-z0-9-]{1,39}$/.test(key)&&!(key in sets)&&!ledger.packs.some(x=>x.key===key),'Choose a unique lowercase pack name')
 if(!['--check','--publish'].includes(args[0]))return draft()
 const d=read(base),result=await inspect(d)
 if(args[0]==='--publish')return publish(d,result)
 if(!fs.existsSync(review)||read(review).digest!==result.digest){
  if(fs.existsSync(review))fs.renameSync(review,review+'.'+Date.now())
  write(review,{digest:result.digest,reviewer:'',reasoning:false,practicalValue:false,levelFit:false,alternatives:false,sources:false,findings:''})
 }
 console.log('Checks passed.',result.differences.length,'engine differences. Review',base,folder+'/differences.json','and complete',review,'independently.')
}
main().catch(e=>{console.error(e.message.slice(0,650));process.exitCode=1})
