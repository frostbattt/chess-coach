const fs=require('fs'),{Chess}=require('chess.js')
module.exports=function extract(target,ids){
 const rows=new Map(fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>[x.split(',')[0],x.split(',')]))
 const lessons=ids.map(id=>{
  if(!rows.has(id))throw Error('Unknown puzzle '+id)
  const [,start,uci,rating,,,,themes,url]=rows.get(id)
  const game=new Chess(start)
  const [setup,...moves]=uci.split(' ').map(m=>game.move(m)).map(({before,after,san,lan})=>({before,after,san,lan}))
  return {id,rating,themes,url,setup,moves}
 })
 const data=JSON.stringify(lessons,null,2)
 if(process.argv.includes('--check'))require('node:assert/strict').equal(data,fs.readFileSync(target,'utf8'))
 else fs.writeFileSync(target,data)
}
