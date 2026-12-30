const { Chess, DEFAULT_POSITION } = require('chess.js')
const { spawn } = require('node:child_process')
const { createInterface } = require('node:readline')
const path = require('node:path')
const depth = 12
let busy = false

function parseGame(body) {
  const {pgn,color} = JSON.parse(body)
  if(typeof pgn !== 'string' || !['w','b'].includes(color) ||
    /^\s*\[\s*(fen|setup|variant)\b/im.test(pgn) ||
    (pgn.match(/^\s*\[Event\s/gim)||[]).length>1) throw Error()
  const game = new Chess()
  game.loadPgn(pgn)
  const moves = game.history({verbose:true})
  if(!moves.length || moves.length>300 || moves[0].before!==DEFAULT_POSITION ||
    !moves.some(m=>m.color===color)) throw Error()
  return {moves,color,draw:game.getHeaders().Result==='1/2-1/2'}
}

async function evaluate(engine,lines,position,history,sign,final=false) {
  if(position.isCheckmate()) return {unit:'mate',score:0,san:''}
  if(position.isStalemate() || position.isInsufficientMaterial() || (final && position.isDraw()))
    return {unit:'cp',score:0,san:''}
  engine.stdin.write('position startpos moves '+history.join(' ')+'\ngo depth '+depth+'\n')
  let result
  for(;;){
    const {value,done}=await lines.next()
    if(done) throw Error()
    const info=value.match(/^info depth (\d+) .* score (cp|mate) (-?\d+) .* pv (\S+)(?: (\S+))?/)
    if(info && +info[1]>=depth){
      const pv=new Chess(position.fen())
      result={unit:info[2],score:sign*Number(info[3]),san:pv.move(info[4]).san}
      if(sign===1 && info[5]) result.bestReply=pv.move(info[5]).san
    }
    if(value.startsWith('bestmove')){
      if(!result) throw Error()
      return result
    }
  }
}

function loss(before,after){
  // Mate distances are measured from opposite sides, so ignore changes
  // in length when the same player still has forced mate.
  if(before.unit==='mate' && after.unit==='mate' &&
    Math.sign(before.score)===Math.sign(after.score)) return 0
  const rank=s=>s.unit==='mate' ? Math.sign(s.score)*100000 : s.score
  return rank(before)-rank(after)
}

module.exports=async function review(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/x-ndjson; charset=utf-8')
  const emit=data=>res.write(JSON.stringify(data)+'\n')
  if(busy){emit({error:'A review is already running.'});return res.end()}
  busy=true
  let engine,game
  const cancel=()=>engine?.kill()
  res.once('close',cancel)
  const timeout=setTimeout(()=>{cancel();res.destroy()},300000)
  const upload=setTimeout(()=>req.destroy(),15000)
  try{
    const chunks=[]
    let size=0
    for await(const chunk of req.iterator({destroyOnReturn:false})){
      if((size+=chunk.length)>32768){
        res.setHeader('Connection','close')
        emit({error:'Game exceeds 32 KiB.'})
        return
      }
      chunks.push(chunk)
    }
    clearTimeout(upload)
    game=parseGame(Buffer.concat(chunks).toString())
    if(res.destroyed) return
    const total=game.moves.filter(m=>m.color===game.color).length
    let done=0
    emit({done,total})
    engine=spawn(process.execPath,[path.join(__dirname,'node_modules/stockfish/bin/stockfish-19-lite-single.js')],
      {windowsHide:true,stdio:['pipe','pipe','ignore']})
    engine.on('error',cancel)
    engine.stdin.on('error',cancel)
    const lines=createInterface({input:engine.stdout})[Symbol.asyncIterator]()
    engine.stdin.write('uci\nucinewgame\n')
    const board=new Chess(), history=[], results=[]
    for(const move of game.moves){
      if(res.destroyed) return
      if(board.isCheckmate() || board.isStalemate() || board.isInsufficientMaterial()) {game=null;throw Error()}
      const mine=move.color===game.color
      const prior=mine && await evaluate(engine,lines,board,history,1)
      board.move(move.san)
      history.push(move.lan)
      if(!mine) continue
      if(prior.san!==move.san && !board.isCheckmate()){
        const {san:best,bestReply,...before}=prior
        const {san:reply,...after}=await evaluate(engine,lines,board,history,-1,game.draw && history.length===game.moves.length)
        if(loss(before,after)>80) results.push({fen:move.before,ply:history.length,
          played:move.san,best,bestReply,reply,before,after,depth})
      }
      emit({done:++done,total})
    }
    results.sort((a,b)=>loss(b.before,b.after)-loss(a.before,a.after))
    emit({results:results.slice(0,3)})
  }catch{
    if(!res.destroyed) emit({error:game?'Local Stockfish review failed. Check the engine installation.':
      'Use one standard game with moves for your side, up to 300 half-moves.'})
  }finally{
    cancel()
    clearTimeout(upload)
    clearTimeout(timeout)
    busy=false
    res.end()
  }
}
