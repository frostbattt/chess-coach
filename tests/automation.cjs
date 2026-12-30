const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{spawnSync}=require('child_process')
const {sources,read,engine,line}=require('../scripts/content/common.cjs')
const {routes,positions}=require('../scripts/catalog.cjs')
fs.mkdirSync('artifacts',{recursive:true})
const cwd=fs.mkdtempSync('artifacts/fixture-')
for(const f of ['src','scripts','content','data','package.json','package-lock.json','tsconfig.json'])fs.cpSync(f,cwd+'/'+f,{recursive:true})
fs.mkdirSync(cwd+'/docs/reports',{recursive:true})
fs.symlinkSync(path.resolve('node_modules'),cwd+'/node_modules','junction')
function call(args,fail){
 const r=spawnSync(process.execPath,args,{cwd,encoding:'utf8',windowsHide:true})
 if(fail){assert(r.status);assert.match(r.stderr,fail)}
 else assert.equal(r.status,0,r.stderr.slice(-700))
 return r.stdout
}
const scores=engine(),used=new Set(routes.map(x=>x.pgn))
const [ref]=[...sources('opening')].find(([,x])=>!used.has(x.pgn)&&x.pgn.startsWith('1. e4 e5 2. Nf3')&&line(x.pgn).filter(m=>!scores[m.before]).length===1)
const tool='scripts/content/author.cjs',args=[tool,'opening','sample'],dir=cwd+'/drafts/sample/'
const save=(f,x)=>fs.writeFileSync(dir+f+'.json',JSON.stringify(x))
call([...args,ref])
const check=()=>call([...args,'--check'])
call([...args,'--check'],/missing/)
const d=read(dir+'lesson.json')
assert(Object.values(d.notes).some(Boolean))
for(const k in d)if(!d[k])d[k]='Fixture '+k
for(const k in d.notes)if(!d.notes[k])d.notes[k]='Fixture note'
Object.assign(d.entries[0],{title:'Fixture',plan:'Fixture'})
save('lesson',d);check()
call(['scripts/brief.cjs','reviewer','sample'])
const time=fs.statSync(dir+'engine.json').mtimeMs
const r=read(dir+'review.json')
for(const k in r)if(r[k]===false)r[k]=true
r.reviewer=d.author;r.findings='Fixture'
save('review',r)
call([...args,'--publish'],/Independent reviewer/)
r.reviewer='Fixture B';save('review',r)
d.level+=' changed';save('lesson',d)
call([...args,'--publish'],/out of date/)
check()
assert.equal(time,fs.statSync(dir+'engine.json').mtimeMs)
r.digest=read(dir+'review.json').digest;save('review',r)
call([...args,'--publish'])
const ids=[...sources('puzzles').values()].filter(p=>p.themes.includes('middlegame')&&!positions.some(y=>y.id===p.id)).slice(0,3).map(p=>p.id)
call([tool,'puzzles','example','middlegame',...ids])
assert.equal(read(cwd+'/drafts/example/lesson.json').positions.length,3)
fs.unlinkSync(cwd+'/node_modules')
console.log('PASS isolated opening publication, reuse, engine, cache, review safeguards and puzzle import')
