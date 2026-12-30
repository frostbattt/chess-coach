import fs from 'node:fs'
import {Chess} from 'chess.js'
const pool=JSON.parse(fs.readFileSync('data/sources/pool.json')),log=JSON.parse(fs.readFileSync('data/evaluations/engine.json'))
const names={k:'king',b:'bishop',r:'rook',q:'queen',p:'pawn',n:'knight'}
let groups=[
['Read the board','Find squares and make captures','Letters name columns and numbers name rows. Find the letter along the edge, then follow that column to the number. White and Black take turns. For an ordinary capture, land on an opposing piece and remove it.','0eh3O 0c4Ds 0EUQb 09bGw 0NyjV'],
['Follow the pieces','Paths, jumps and promotion','Rooks move straight, bishops diagonally and queens do both. They cannot jump. A knight jumps two squares along one axis and one across. A king steps one square into safety. Pawns advance straight toward the far end, one square or two from home if clear, and capture diagonally forward. On the last row choose a queen, rook, bishop or knight.','0Woqt 0iayv 0Ahyx 0FMJF 0TiN1'],
['Protect your king','Get out of check safely','Check means your king is attacked. Move it to safety, take the attacker or block a line of attack. Your king can capture only if its destination is safe. In these exercises look for a safe capture.','0mv36 0tRqc 0e8rX 0B20n 063On'],
['Piece safety','Spot undefended pieces','Look at what the last move changed. Which piece can you take without losing yours in return? Before committing, imagine the new position and check what the opponent can capture. Use the same test to protect your own pieces.','0xpTg 0dxsI 0olA8 0Bv81 0KKVK'],
['Finish the game','Find checkmate in one','Checkmate means the king is attacked and there is no legal reply. Test every escape, capture and block. If the player to move has no legal move but is not in check, the game is drawn by stalemate.','0mRia 0oviz 0tHKI 0G534 0set0']]
fs.mkdirSync('content/basics',{recursive:true})
for(let [i,[title,subtitle,lesson,ids]] of groups.entries()){
let items=ids.split(' ').map(id=>{
let p=pool.find(x=>x.id===id),[best,other]=log[id],c=new Chess(p.fen),m=c.move(p.reply)
if(best.san[0]!==p.move||best.depth<14)throw Error(id)
let piece=names[m.piece],target=names[m.captured],sq=m.to
let task=[ 'Capture the '+target+' on '+sq+'.',m.promotion?'Promote a pawn and give checkmate.':'Use your '+piece+' to capture a '+target+' safely.', 'Escape check by taking the attacker.', 'Find a safe capture that wins a '+target+'.', 'Deliver checkmate in one move.'][i]
let action=m.promotion?'The pawn becomes a queen on '+sq:'Your '+piece+' moves from '+m.from+' to '+sq+(target?', taking the '+target:'')
let why=action+(p.mate?' and gives check. There is no legal escape, capture or block, so this is checkmate.':(p.check?', ending the check':'')+'. Your opponent cannot take your '+piece+' back on '+sq+' next move.')
why+=' '+other.san[0]+(p.mate?' misses the immediate mate.':' leaves the '+target+' on '+sq+' and gives up the chance to win it now.')
return {...p,task,why,hint:'Look at your '+piece+' on '+m.from+'.',evaluation:best.unit==='mate'?'Mate in 1':'+'+(best.score/100).toFixed(2),label:'general',source:'FIDE Laws of Chess, articles 3 and 5 · Lichess puzzle '+id}
})
fs.writeFileSync('content/basics/'+(i+1)+'.json',JSON.stringify({title,subtitle,lesson,items},null,2))
}

