const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {createInterface} = require('node:readline')
const {Chess} = require('chess.js')
module.exports=async function evaluate(positions,output){
const queue = [...positions.keys()].values()
const scores = new Map()
async function worker(){
  const engine=spawn(process.execPath,['node_modules/stockfish/bin/stockfish-19-lite-single.js'],
    {windowsHide:true,stdio:['pipe','pipe','inherit']})
  const lines=createInterface({input:engine.stdout})[Symbol.asyncIterator]()
  engine.stdin.write('uci\n')
  try{
    for(const fen of queue){
      const legal=new Map(new Chess(fen).moves({verbose:true}).map(move=>[move.lan,move.san]))
      const rows=new Map()
      engine.stdin.write('ucinewgame\nsetoption name MultiPV value '+legal.size+'\nposition fen '+fen+'\ngo depth 14\n')
      while(true){
        const {value,done}=await lines.next()
        if(done) throw Error('Stockfish exited before completing '+fen)
        if(value.startsWith('bestmove')) break
        const m=value.match(/^info depth 14 .* multipv (\d+) score (cp|mate) (-?\d+) .* pv (\S+)/)
        if(!m) continue
        const san=legal.get(m[4])
        if(!san) throw Error(value)
        const score=m[2]==='cp'?Number(m[3]):Math.sign(m[3])*(100000-Math.abs(m[3]))
        rows.set(san,{san,score,depth:14})
      }
      if(rows.size!==legal.size) throw Error('Incomplete analysis '+fen+' '+rows.size+'/'+legal.size)
      const sorted=[...rows.values()].sort((a,b)=>b.score-a.score)
      scores.set(fen,sorted)
      if(process.env.COACH_VERBOSE)console.log(scores.size+'/'+positions.size, fen, sorted.filter(r=>positions.get(fen).has(r.san)||sorted[0].score-r.score<=30))
    }
  }finally{engine.kill()}
}
return Promise.all(Array.from({length:Math.min(3,positions.size)},worker)).then(()=>{
  const results=Object.fromEntries([...positions.keys()].map(fen=>[fen,scores.get(fen)]))
  fs.writeFileSync(output,JSON.stringify(results,null,2)+'\n')
})
}
