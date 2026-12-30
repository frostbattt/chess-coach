import {Chess} from 'chess.js'
import fs from 'node:fs'
let a=[]
for(let line of fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/)){
let [id,start,moves,rating,,,,themes,url]=line.split(','), c=new Chess(start),[setup,reply,...rest]=moves.split(' '),last=c.move(setup).san,fen=c.fen(),check=c.inCheck(),m=c.move(reply),mate=c.isCheckmate(),safe=!c.moves({verbose:true}).some(x=>x.to===m.to)
if((mate||m.captured&&safe&&themes.includes('hangingPiece')&&!themes.includes('mate ' )&&'qrbn'.includes(m.captured))&&(!mate||new Chess(fen).moves().filter(x=>x.endsWith('#')).length===1))a.push({id,start,last,fen,check,move:m.san,reply,after:c.fen(),rating,themes,url,mate,piece:m.piece,capture:m.captured,size:c.board().flat().filter(Boolean).length})
}
a.sort((x,y)=>x.size-y.size)
fs.writeFileSync('data/sources/pool.json',JSON.stringify(a))
for(let f of [x=>!x.mate,x=>x.check&&x.mate,x=>x.mate&&x.capture,x=>x.mate&&!x.capture])console.log(a.filter(f).slice(0,20).map(x=>x.id+' '+(x.check?'!':'')+x.last+' '+x.move+' '+(x.capture||'')).join(', '))
