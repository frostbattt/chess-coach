import {Chess,type Move} from 'chess.js'
import type {Finding} from './review'

type Score=Finding['before']
type Evaluation=Score & {san:string,bestReply?:string}
const depth=12
const rank=(s:Score)=>s.unit==='mate'?Math.sign(s.score)*100000:s.score
const loss=(r:Finding)=>rank(r.before)-rank(r.after)

// Keep the search and scoring consistent with analysis.cjs in launcher mode.
export async function desktopReview(moves:Move[],color:'w'|'b',draw:boolean,signal:AbortSignal,
 update:(progress:{done:number,total:number})=>void){
 const total=moves.filter(m=>m.color===color).length
 if(!total)throw Error('Choose a side that played at least one move.')
 signal.throwIfAborted()
 const engine=new Worker('/engine/stockfish-19-lite-single.js')
 const board=new Chess(),history:string[]=[],results:Finding[]=[]
 let done=0
 let rejectSearch:(error:Error)=>void
 const cancel=()=>rejectSearch(signal.reason)
 const failed=()=>rejectSearch(Error('Local Stockfish review failed. Check the engine installation.'))
 engine.onerror=engine.onmessageerror=failed
 signal.addEventListener('abort',cancel)
 const timeout=setTimeout(()=>rejectSearch(Error('Review exceeded five minutes.')),300000)

 async function evaluate(sign:1|-1):Promise<Evaluation>{
  if(board.isStalemate()||board.isInsufficientMaterial()||(draw&&history.length===moves.length&&board.isDraw()))
   return {unit:'cp',score:0,san:''}
  return new Promise((resolve,reject)=>{
   rejectSearch=reject
   let result:Evaluation|undefined
   engine.onmessage=({data:line})=>{
    if(typeof line!=='string')return
    const info=line.match(/^info depth (\d+) .* score (cp|mate) (-?\d+) .* pv (\S+)(?: (\S+))?/)
    if(info&&Number(info[1])>=depth){
     try{
      const pv=new Chess(board.fen())
      result={unit:info[2] as Score['unit'],score:sign*Number(info[3]),san:pv.move(info[4]).san}
      if(sign===1&&info[5])result.bestReply=pv.move(info[5]).san
     }catch{failed()}
    }
    if(line.startsWith('bestmove'))result?resolve(result):failed()
   }
   engine.postMessage('position startpos moves '+history.join(' '))
   engine.postMessage('go depth '+depth)
  })
 }

 try{
  engine.postMessage('uci')
  engine.postMessage('ucinewgame')
  for(const move of moves){
   if(board.isCheckmate()||board.isStalemate()||board.isInsufficientMaterial())
    throw Error('The PGN contains moves after the game ended.')
   const prior=move.color===color&&await evaluate(1)
   board.move(move.san)
   history.push(move.lan)
   if(!prior)continue
   if(prior.san!==move.san&&!board.isCheckmate()){
    const {san:best,bestReply,...before}=prior
    const {san:reply,...after}=await evaluate(-1)
    const finding={fen:move.before,ply:history.length,played:move.san,best,bestReply,reply,before,after,depth}
    if(loss(finding)>80)results.push(finding)
   }
   update({done:++done,total})
  }
  return results.sort((a,b)=>loss(b)-loss(a)).slice(0,3)
 }finally{
  clearTimeout(timeout)
  signal.removeEventListener('abort',cancel)
  engine.terminate()
 }
}
