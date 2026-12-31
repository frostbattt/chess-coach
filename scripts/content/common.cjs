const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const {Chess}=require('chess.js')
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const digest=x=>crypto.createHash('sha256').update(x).digest('hex')
const fingerprint=data=>digest(JSON.stringify(data))
const need=(s,what)=>assert(typeof s==='string'&&s.trim(),what+' is missing')
function inputs(){
 const result={}
 function walk(f){
  if(fs.statSync(f).isDirectory())for(const n of fs.readdirSync(f).sort())walk(f+'/'+n)
  else if(!f.endsWith('.md'))result[f]=digest(fs.readFileSync(f))
 }
 walk('content');walk('data')
 return result
}
function sources(kind){
 const opening=kind==='opening',out=new Map()
 const files=opening?['opening-source.tsv','opening-b.tsv','opening-d.tsv']:['raw.csv','technique.csv','challenges.csv','study.csv','finish.csv','forks.csv','space.csv','chase.csv','techniqueplay.csv']
 for(const f of files){
  const rows=fs.readFileSync('data/sources/'+f,'utf8').trim().split(/\r?\n/)
  rows.forEach((row,i)=>{
   if(opening){
    if(!i)return
    const [eco,name,pgn]=row.split('\t')
    out.set((f==='opening-source.tsv'?'C':f[8].toUpperCase())+':'+(i+1),{eco,name,pgn})
   }else{
    const [id,fen,uci,rating,,,,themes,url]=row.split(',')
    out.set(id,{id,fen,uci,rating,themes,url})
   }
  })
 }
 return out
}
function puzzle({id,fen,uci,rating,themes,url}){
 const g=new Chess(fen)
 const [setup,...moves]=uci.split(' ').map(u=>{
  const {before,after,san,lan}=g.move(u)
  assert.equal(lan,u)
  return {before,after,san,lan}
 })
 assert(moves.length%2===1,'Expected learner to finish')
 return {id,rating,themes,url,setup,moves}
}
function line(pgn){
 const g=new Chess();g.loadPgn(pgn,{strict:true})
 return g.history({verbose:true}).map(({before,san,after,lan})=>({before,san,after,lan}))
}
function engine(){
 const rows={}
 for(const f of fs.readdirSync('data/evaluations').filter(n=>n.endsWith('-evals.json')))Object.assign(rows,read('data/evaluations/'+f))
 return rows
}
function validate(m,rows){
 const g=new Chess(m.before)
 assert(rows?.length,'Missing Stockfish results')
 assert.deepEqual(rows.map(x=>x.san).sort(),g.moves().sort())
 assert(rows.every((x,i)=>x.depth===14&&Number.isSafeInteger(x.score)&&(!i||x.score<=rows[i-1].score)))
 const move=g.move(m.san,{strict:true})
 assert.equal(move.after,m.after);assert.equal(move.lan,m.lan)
 return rows[0].score-rows.find(x=>x.san===m.san).score
}
function approved(review,author,hash){
 assert.equal(review.digest,hash,'Review is out of date')
 need(author,'Author');need(review.reviewer,'Reviewer');need(review.findings,'Position-specific review findings')
 assert.notEqual(author.trim().toLowerCase(),review.reviewer.trim().toLowerCase(),'Independent reviewer required')
 for(const field of ['reasoning','practicalValue','levelFit','alternatives','sources'])assert.equal(review[field],true,'Review required for '+field)
}
module.exports={read,digest,fingerprint,need,inputs,sources,puzzle,line,engine,validate,approved}
