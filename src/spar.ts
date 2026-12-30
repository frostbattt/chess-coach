import { Chess, type Piece, type PieceSymbol } from 'chess.js'

// chess.js 1.4's internal 0x88 moves avoid generating SAN and two FENs per node.
// The public legal move list remains authoritative at the root.
type Step = { from:number; to:number; piece:PieceSymbol; captured?:PieceSymbol; promotion?:PieceSymbol }
type SearchBoard = {
  _moves(): Step[]
  _makeMove(move:Step):void
  _undoMove():void
  _board:(Piece|undefined)[]
  _kings:{w:number;b:number}
  _hash:bigint
}
const value = {p:100,n:320,b:335,r:510,q:940,k:0}
const file = (i:number)=> i & 7
const row = (i:number)=> i >> 4
const distance = (a:number,b:number)=>Math.max(Math.abs(file(a)-file(b)),Math.abs(row(a)-row(b)))
const center = (i:number)=>7-Math.abs(file(i)-3.5)-Math.abs(row(i)-3.5)
const square = (i:number)=>'abcdefgh'[file(i)]+(8-row(i))
const lan = (m:Step)=>square(m.from)+square(m.to)+(m.promotion||'')
const priority = (m:Step)=>(m.promotion?value[m.promotion]*12:0)+(m.captured?value[m.captured]*10-value[m.piece]:0)

function evaluate(pos:SearchBoard, white:boolean) {
  const {w,b}=pos._kings
  let score=0, pieces=0, heavy=0, major=0
  const pawns:number[]=[]
  for(let i=0;i<120;i++){
    if(i&8){i+=7;continue}
    const p=pos._board[i]
    if(!p||p.type==='k') continue
    const sign=p.color==='w'?1:-1
    pieces++
    score+=sign*value[p.type]
    if(p.type==='p') pawns.push(i)
    else if(p.type==='r'||p.type==='q'){
      heavy+=value[p.type]
      major=i
      if(p.type==='r' && row(i)===(sign===1?1:6)) score+=sign*20
    } else score+=sign*center(i)*(p.type==='n'?7:4)
  }
  if(pieces===1 && heavy){
    // Restrict the bare king's rectangle with the rook or queen, then approach.
    const loser=score>0?b:w
    const span=(x:number,y:number)=>x===y?8:x<y?y:7-y
    const area=span(file(loser),file(major))*span(row(loser),row(major))
    score+=Math.sign(score)*(230-area*2-center(loser)*12-distance(w,b)*15)
  } else if(heavy<1400){
    score+=5*(center(w)-center(b))
  } else {
    for(const k of [w,b]) score+=(k===w?1:-1)*([2,6].includes(file(k))?25:-5*center(k))
  }
  for(const i of pawns){
    const whitePawn=pos._board[i]!.color==='w'
    const sign=whitePawn?1:-1
    const advance=whitePawn?6-row(i):row(i)-1
    const passed=!pawns.some(j=>pos._board[j]!.color!==pos._board[i]!.color &&
      Math.abs(file(i)-file(j))<=1 && sign*(row(i)-row(j))>0)
    score+=sign*(center(i)*3+advance*4)
    if(!passed) continue
    const enemy=whitePawn?b:w, friend=whitePawn?w:b
    const promotion=file(i)+(whitePawn?0:112)
    const turns=Math.min(5,6-advance)
    const escapes=distance(enemy,promotion)>turns-(white===whitePawn?1:0)
    score+=sign*(15+advance*advance*5+(distance(friend,i)<=1?14:0)+
      (pieces===pawns.length && escapes?100:0))
  }
  return white?score:-score
}

export function pickMove(fen:string):string {
  const until=performance.now()+340
  const game=new Chess(fen)
  const legal=game.moves({verbose:true})
  const mate=legal.find(m=>m.san.endsWith('#'))
  if(mate || legal.length<2) return mate?.lan || legal[0]?.lan || ''
  const pos=game as unknown as SearchBoard
  const path=new Set<bigint>()
  const best=new Map<bigint,Step>()
  const interrupted=Symbol()
  const win=30000
  function search(depth:number,ply:number,alpha:number,beta:number):number {
    if(performance.now()>=until) throw interrupted
    const hash=pos._hash
    if(path.has(hash)||game.isInsufficientMaterial()) return 0
    const check=game.inCheck()
    let moves=pos._moves()
    if(!moves.length) return check?ply-win:0
    if(game.isDrawByFiftyMoves()) return 0
    // Extend forcing captures and check evasions past the nominal horizon.
    if(depth<=0 && (!check || depth<=-4)){
      const stand=evaluate(pos,game.turn()==='w')
      if(depth<=-4||stand>=beta) return stand
      alpha=Math.max(alpha,stand)
      moves=moves.filter(m=>m.captured||m.promotion)
    }
    const previous=best.get(hash)
    const order=(m:Step)=>previous && previous.from===m.from && previous.to===m.to &&
      previous.promotion===m.promotion?1e6:priority(m)
    moves.sort((a,b)=>order(b)-order(a))
    path.add(hash)
    for(const move of moves){
      pos._makeMove(move)
      const score=-search(depth-1,ply+1,-beta,-alpha)
      pos._undoMove()
      if(score>alpha){
        alpha=score
        if(depth>0) best.set(hash,move)
        if(alpha>=beta) break
      }
    }
    path.delete(hash)
    return alpha
  }
  let answer=legal[0].lan
  try {
    for(let depth=1;depth<=12;depth++){
      const score=search(depth,0,-win,win)
      const move=best.get(pos._hash)
      if(!move) break
      answer=lan(move)
      if(Math.abs(score)>win-100) break
    }
  } catch(error) {
    // The local search board is discarded on timeout. Keep the last complete pass.
    if(error!==interrupted) throw error
  }
  return legal.some(m=>m.lan===answer)?answer:legal[0].lan
}
