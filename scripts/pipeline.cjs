const fs=require('node:fs'),{spawnSync}=require('node:child_process')
const {hash,run,read,write}=require('./tasks.cjs')
const mode=process.argv[2]||'verify'
const full=mode==='release'||process.argv.includes('--full')
const suites=require('./checks.json')
const cache='artifacts/cache/verified.json'
const releaseInputs=['scripts','data','content','src','public','tests','desktop','package.json','package-lock.json','analysis.cjs','serve.cjs','index.html','tsconfig.json']
function verify(){
 const inputs=['content','data','scripts/verify','scripts/content/common.cjs','scripts/engine','scripts/catalog.cjs','scripts/checks.json','scripts/tasks.cjs','scripts/pipeline.cjs','package-lock.json','node_modules/chess.js/dist/cjs/chess.js']
 const digest=hash(inputs)
 const last=read(cache)
 if(!full&&last.digest===digest&&last.reports===hash(['docs/reports'])){
  console.log('PASS unchanged verification inputs and reports (cached)');return
 }
 for(const file of suites)run('verify-'+file,['scripts/verify/'+file])
 if(hash(inputs)!==digest)throw Error('Inputs changed during verification')
 write(cache,{digest,reports:hash(['docs/reports'])})
 console.log('PASS '+suites.length+' checks covering sources, legal moves, reviews, engine results and saved IDs')
}
function build(){
 verify()
 run('types',['node_modules/typescript/bin/tsc'])
 run('bundle',['node_modules/vite/bin/vite.js','build'])
 run('offline',['scripts/postbuild.mjs'])
 console.log('PASS TypeScript and offline bundle')
}
function main(){
 if(mode==='verify')return verify()
 if(!['build','check','release'].includes(mode))throw Error('Unknown command')
 const before=hash(releaseInputs)
 build()
 if(mode==='build')return
 const built=hash(['dist'])
 run('browser',['scripts/qa.cjs',...(mode==='check'&&!full?['--changed']:[])])
 console.log(fs.readFileSync('artifacts/logs/browser.log','utf8').trim().replace(/PASS /g,'').split(/\r?\n/).join(', '))
 if(mode!=='release')return
 if(hash(releaseInputs)!==before||hash(['dist'])!==built)throw Error('Files changed during QA. Repeat the release.')
 const fd=fs.openSync('artifacts/logs/release.log','w')
 const r=spawnSync('pwsh',['-NoProfile','-File','desktop/release.ps1'],{stdio:['ignore',fd,fd],windowsHide:true})
 fs.closeSync(fd)
 const log=fs.readFileSync('artifacts/logs/release.log','utf8').trim()
 if(r.status!==0)throw Error('Windows release failed. See artifacts/logs/release.log\n'+(r.error?.message||log.slice(-600)))
 console.log(log.split(/\r?\n/).at(-1))
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}

