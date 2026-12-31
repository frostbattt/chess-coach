const fs=require('fs'),{fork}=require('child_process'),{hash,run,read,write}=require('./tasks.cjs')
const suites=['qa','daily-qa','phase-qa','mate-qa','roadmap-qa','mixed-qa','review-qa','italian-qa','observation-qa','players-qa','decisions-qa','pt-qa']
const cache='artifacts/cache/browser.json',prev=read(cache)
const roots=['src','content','public','data/evaluations','scripts','tests','index.html','package.json','package-lock.json','analysis.cjs','serve.cjs','tsconfig.json']
const files={}
function collect(f){
 if(fs.statSync(f).isDirectory())for(const n of fs.readdirSync(f))collect(f+'/'+n)
 else files[f]=hash([f])
}
roots.forEach(collect)
function affected(f){
 if(f.startsWith('scripts/verify/'))return []
 if(f.startsWith('data/evaluations/')){
  const pack=require('./verify/published.json').packs.find(p=>f==='data/evaluations/'+p.key+'-evals.json')
  if(pack)return affected(pack.kind==='opening'?'content/openings/':'content/trainers/')
 }
 if(/^tests\/.*qa\.cjs$/.test(f))return suites.filter(x=>f==='tests/'+x+'.cjs')
 if(/^content\/openings\/|^src\/(Italian|italian|Roadmap|roadmap)/.test(f))return ['daily-qa','italian-qa','mixed-qa','roadmap-qa','players-qa']
 if(/^content\/trainers\/|^src\/(PhaseTrainer|phaseData|phases|spar)/.test(f))return ['daily-qa','phase-qa','mate-qa','players-qa','decisions-qa']
 if(/^content\/decisions\/|^src\/BestMove/.test(f))return ['decisions-qa','players-qa']
 if(/^src\/(Observation|observation)/.test(f))return ['observation-qa','players-qa']
 if(/^src\/(GameReview|review)|^analysis.cjs|^tests\/fixtures/.test(f))return ['review-qa']
 if(/^src\/(Players|Profile|profile)/.test(f))return ['players-qa','qa','decisions-qa']
 return suites
}
const changes=[...new Set([...Object.keys(files),...Object.keys(prev)])].filter(k=>files[k]!==prev[k])
const wanted=new Set(process.argv.includes('--changed')?changes.flatMap(affected):suites)
const selected=suites.filter(n=>wanted.has(n))
if(process.argv.includes('--plan')||!selected.length){
 console.log('Browser suites:',selected.join(', ')||'no affected inputs')
 process.exit()
}
const server=fork('serve.cjs',['--qa'],{silent:true,windowsHide:true})
const deadline=setTimeout(()=>{server.kill();throw Error('QA server did not start')},15000)
server.once('message',port=>{
 clearTimeout(deadline)
 try{
  for(const name of selected){
   run(name,['tests/'+name+'.cjs'],{env:{...process.env,COACH_QA_PORT:String(port)}})
   console.log('PASS '+name)
  }
  write(cache,files)
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{server.kill()}
})

