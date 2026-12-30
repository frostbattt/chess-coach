const fs=require('node:fs'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process')
for(const d of ['artifacts/logs','artifacts/cache','artifacts/screens'])fs.mkdirSync(d,{recursive:true})
function hash(paths){
 const h=crypto.createHash('sha256').update(process.version)
 function visit(f){
  h.update(f+'\0')
  if(fs.statSync(f).isDirectory())for(const n of fs.readdirSync(f).sort())visit(f+'/'+n)
  else h.update(fs.readFileSync(f))
 }
 paths.forEach(visit)
 return h.digest('hex')
}
function run(name,args,options={}){
 const file='artifacts/logs/'+name+'.log',fd=fs.openSync(file,'w')
 let r
 try{r=spawnSync(process.execPath,args,{stdio:['ignore',fd,fd],windowsHide:true,timeout:600000,...options})}
 finally{fs.closeSync(fd)}
 if(r.error||r.status!==0){
  const tail=fs.readFileSync(file,'utf8').trim().slice(-800)
  throw Error(name+' failed. See '+file+'\n'+(r.error?.message||tail))
 }
}
function read(file){try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return {}}}
function write(file,obj){const tmp=file+'.'+process.pid;fs.writeFileSync(tmp,JSON.stringify(obj,null,2)+'\n');fs.renameSync(tmp,file)}
module.exports={hash,run,read,write}
