import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import {Chess} from 'chess.js'
let pool=JSON.parse(fs.readFileSync('data/sources/pool.json'))
let engine=spawn(process.execPath,['node_modules/stockfish/bin/stockfish-19-lite-single.js'])
engine.stderr.pipe(process.stderr)
let lines=createInterface({input:engine.stdout})[Symbol.asyncIterator]()
function send(s){engine.stdin.write(s+'\n')}
send('uci')
send('setoption name MultiPV value 3')
let log={}
for(let p of pool.filter(x=>'0eh3O 0mv36 0c4Ds 0iayv 0EUQb 0tRqc 0lSY1 0e8rX 0Woqt 0Ahyx 0KKVK 0B20n 09bGw 0dxsI 0uG1I 0olA8 0CweW 0Bv81 0xpTg 0nJH0 063On 0NyjV 0FMJF 0tHKI 0G534 0mRia 0c9yz 0d7gs 0oviz 0GEB2 0TiN1 0AcJu 0wdqs 0set0'.split(' ').includes(x.id))){
send('ucinewgame');send('position fen '+p.fen);send('go depth 14')
let scores=[]
while(true){
let {value:l,done}=await lines.next();if(done)throw Error('engine')
let m=l.match(/info depth (\d+).* multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)/)
if(m){let c=new Chess(p.fen);scores[+m[2]-1]={depth:+m[1],unit:m[3],score:+m[4],san:m[5].trim().split(' ').map(u=>c.move(u).san)}}
if(l.startsWith('bestmove'))break
}
console.log(p.id,p.move,scores.map(s=>s.san[0]+' '+s.unit+s.score).join(' '))
log[p.id]=scores;fs.writeFileSync('data/evaluations/engine.json',JSON.stringify(log,null,2))
}
send('quit')
