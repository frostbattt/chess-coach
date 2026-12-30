import {Chess,DEFAULT_POSITION,type Move} from 'chess.js'
type Score={unit:'cp'|'mate',score:number}
export type Finding={fen:string,ply:number,played:string,best:string,bestReply?:string,reply:string,before:Score,after:Score,depth:number}
export function parseGame(text:string){
 if(text.length>200000||(text.match(/^\s*\[Event "/gm)?.length??0)>1)throw Error('Choose one game at a time.')
 const game=new Chess()
 try{game.loadPgn(text.trim())}catch{throw Error('Check the PGN. Include the move list from the beginning of one standard game.')}
 const history=game.history({verbose:true})
 const {Result:result,Variant:variant}=game.getHeaders()
 if(!history.length||history.length>300||history[0].before!==DEFAULT_POSITION||variant&&!['standard','chess'].includes(variant.toLowerCase()))throw Error('Use a standard game of up to 150 moves from the starting position.')
 if(!['1-0','0-1','1/2-1/2'].includes(result))throw Error('Only completed games can be reviewed. Include the final result in the PGN.')
 const pgn=history.map((m,i)=>(i%2?'':(i/2+1)+'. ')+m.san).join(' ')+' '+result
 return {history,pgn}
}
const pieces={n:'knight',b:'bishop',r:'rook',p:'pawn',q:'queen',k:'king'}
export function score(s:Score){
 if(s.unit==='cp')return (s.score>0?'+':'')+(s.score/100).toFixed(2)
 return s.score>0?'Mate in '+s.score:s.score===0?'Checkmated':'Opponent mates in '+(-s.score)
}
function capturedSquare(x:Move){return x.isEnPassant()?x.to[0]+x.from[1]:x.to}
function describe(m:Move){
 if(m.isEnPassant())return 'the pawn on '+m.from+' captures the pawn on '+m.to[0]+m.from[1]+' en passant and lands on '+m.to
 return 'the '+pieces[m.piece]+' from '+m.from+(m.captured?' takes the '+pieces[m.captured]+' on ':' goes to ')+m.to+(m.promotion?', becoming a '+pieces[m.promotion]:'')+(m.san.endsWith('#')?' with checkmate':m.san.endsWith('+')?' with check':'')
}
export function explain(r:Finding,history:Move[]){
 const actual=history[r.ply-1]
 if(!actual||actual.before!==r.fen||actual.san!==r.played||!Number.isInteger(r.depth)||r.depth<12)throw Error('Review did not match the game.')
 const c=new Chess(r.fen),check=c.inCheck(),best=c.move(r.best)
 const game=new Chess(actual.after)
 const reply=r.reply?game.move(r.reply):null
 if(best.san!==r.best||best.san===actual.san||reply&&reply.san!==r.reply)throw Error('Review line mismatch.')
 const mate=best.san.endsWith('#')||reply?.san.endsWith('#')
 const line=r.bestReply?c.move(r.bestReply):null 
 const response=reply?'After '+actual.san+', one strong reply is '+reply.san+' — '+describe(reply)+'.':game.isStalemate()?'This leaves the opponent with no legal move and no check, drawing by stalemate.':'The played line ends in a draw.'
 const idea=best.san.endsWith('#')?'This ends the game immediately.':r.before.unit==='mate'&&r.before.score>0?'Stockfish finds a forced mate for your side.':r.after.unit==='mate'&&r.after.score<0&&r.before.unit==='cp'?'This avoids the forced mate seen in the played line at this depth.':reply?.captured&&capturedSquare(reply)===best.from&&best.to!==best.from?'This takes the piece away from the square targeted in the played line.':check?'This gets your king out of check with a better evaluation.':positionalDetail(new Chess(best.after),best,actual,reply)
 return {...r,line,actual,best,replyMove:reply,response,why:r.best+' — '+describe(best)+'. '+idea,lesson:mate?4:check||reply?.san.endsWith('+')?2:reply?.captured||best.captured?3:1}
}


function positionalDetail(board:Chess,m:Move,played:Move,reply:Move|null){
 const replies=board.moves({verbose:true})
 if(reply?.captured&&m.from===played.from&&capturedSquare(reply)===played.to&&!replies.some(x=>capturedSquare(x)===m.to&&x.captured))
  return 'On '+m.to+' your '+pieces[m.promotion??m.piece]+' cannot be captured immediately, unlike on '+played.to+'.'
 if(m.san.endsWith('+'))return 'The opponent must answer your check before carrying out any other plan.'
 if(m.isKingsideCastle()||m.isQueensideCastle())return 'Castling moves your king away from the center and brings your rook closer to it.'
 const targets=board.board().flat().filter(x=>x&&x.color!==m.color&&board.attackers(x.square,m.color).includes(m.to))
 const target=targets.sort((a,b)=>'pnbrqk'.indexOf(b!.type)-'pnbrqk'.indexOf(a!.type))[0]
 if(target)return 'From '+m.to+' your '+pieces[m.promotion??m.piece]+' attacks the '+pieces[target.type]+' on '+target.square+'.'
 if(m.captured&&!replies.some(x=>x.captured&&capturedSquare(x)===m.to))return 'The opponent has no immediate recapture on '+m.to+'.'
 const center=(['d4','e4','d5','e5'] as const).filter(s=>board.attackers(s,m.color).includes(m.to))
 if(center.length)return 'From here the '+pieces[m.promotion??m.piece]+' attacks '+center.join(' and ')+' in the center.'
 if(m.piece==='p'&&['d4','e4','d5','e5'].includes(m.to))return 'Your pawn now occupies a central square.'
 return 'This gives you a better engine evaluation at this depth. Compare the replies on the board.'
}


