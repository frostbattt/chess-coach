import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { Chess } from 'chess.js'
import assert from 'node:assert/strict'

const read = file => fs.readFileSync(file,'utf8')
const raw = new Map(read('data/sources/raw.csv').trim().split(/\r?\n/).map(line => {
  const [id,...fields] = line.split(',')
  return [id,fields]
}))
const engine = JSON.parse(read('data/evaluations/engine.json'))
const names = {p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}
const files = fs.readdirSync('content/basics').filter(f=>f.endsWith('.json')).sort()
const hash = createHash('sha256'), seen = new Set(), failures = [], rows = []
if(files.join()!=='1.json,2.json,3.json,4.json,5.json') failures.push('Unexpected file set')
for(const file of files){
  const bytes = read('content/basics/'+file)
  hash.update(bytes)
  const {title,subtitle,lesson,items} = JSON.parse(bytes)
  const level = Number.parseInt(file)
  const before = failures.length
  if(!title || !subtitle || !lesson || items.length!==5) failures.push(file+' incomplete')
  for(const p of items) try {
    assert(!seen.has(p.id))
    seen.add(p.id)
    const [start,line,rating,,,,themes,url] = raw.get(p.id)
    const [setup,reply] = line.split(' ')
    const c = new Chess(start)
    const last = c.move(setup).san, fen = c.fen(), check = c.inCheck()
    const moves = c.moves({verbose:true})
    const attacker = c.attackers(c.findPiece({type:'k',color:c.turn()})[0],c.turn()==='w'?'b':'w')
    const m = c.move(reply), mate = c.isCheckmate()
    const fields = {start,rating,themes,url,last,fen,check,reply,move:m.san,after:c.fen(),mate,piece:m.piece,capture:m.captured,size:c.board().flat().filter(Boolean).length}
    for(const [key,value] of Object.entries(fields)) assert.equal(p[key],value,key)
    const [best,alt] = engine[p.id]
    for(const pv of engine[p.id]){
      assert(pv.depth>=14)
      const board = new Chess(fen)
      for(const san of pv.san) assert.equal(board.move(san,{strict:true}).san,san)
    }
    assert.equal(best.san[0],m.san)
    assert(mate ? best.unit==='mate' && best.score===1 : best.unit==='cp' && best.score>0)
    assert.equal(p.evaluation,mate?'Mate in 1':'+'+(best.score/100).toFixed(2))
    const other = new Chess(fen)
    other.move(alt.san[0])
    assert(!other.isCheckmate())
    const piece = names[m.piece], victim = names[m.captured]
    assert.equal(p.hint,`Look at your ${piece} on ${m.from}.`)
    assert(p.source.includes(p.id))
    if(!mate){
      assert(m.captured && !c.moves({verbose:true}).some(x=>x.to===m.to))
      assert.equal(other.get(m.to)?.type,m.captured)
      assert(p.why.includes(`cannot take your ${piece} back on ${m.to}`))
      assert(p.why.includes(`${alt.san[0]} leaves the ${victim} on ${m.to}`))
    }else{
      assert(p.why.includes('gives check') && p.why.includes('this is checkmate'))
      assert(p.why.includes(alt.san[0]+' misses the immediate mate'))
    }
    assert(p.why.includes(m.promotion ? 'pawn becomes a '+names[m.promotion]+' on '+m.to :
      piece+' moves from '+m.from+' to '+m.to+(victim?', taking the '+victim:'')))
    const valid = moves.filter(x=>{
      const safe = x.captured && !new Chess(x.after).moves({verbose:true}).some(y=>y.to===x.to)
      switch(level){
        case 1:return x.captured && p.task.includes(names[x.captured]+' on '+x.to)
        case 2:return m.promotion ? x.promotion && x.san.endsWith('#') : safe && p.task.includes('your '+names[x.piece]) && p.task.includes(names[x.captured]+' safely')
        case 3:return check && attacker.includes(x.to) && x.captured
        case 4:return safe && (p.task.includes('wins material') || p.task.includes(names[x.captured]))
        case 5:return x.san.endsWith('#')
      }
    })
    assert.deepEqual(valid.map(x=>x.san),[m.san])
  } catch(e) { failures.push(p.id+' '+e.message) }
  rows.push('- '+title+' — '+(before===failures.length?'PASS':'FAIL')+' ('+items.length+' exercises)')
}
const digest=hash.digest('hex')
if(digest!=='0a3f6a87ea19288b5f73050638ed50cb743ce9d38f796d9cc5497fbf12772999')failures.push('Changed lesson content requires new independent review.')
const report = [
  '# Chess content verification','',failures.length?'FAIL':'PASS','',...rows,'',...failures,
  'SHA-256 of concatenated lesson JSON bytes in filename order','',digest,'',
  'Run `node scripts/verify/verify.mjs` to refresh this report. Source checks cover the setup and first puzzle reply only. chess.js replays both moves and every stored engine variation, compares positions and metadata, and tests answer uniqueness under the lesson prompt. Checks cover piece names, squares, recapture claims, mate, alternative moves and displayed scores. The Stockfish log is evidence at depth 14, not a fresh search or proof of optimal play.',
  '', 'The five introductory texts and explanation templates were reviewed separately for the initial release. Future wording changes need human review. The movement overview covers ordinary captures and omits special rules such as castling and en passant. No UI testing is included.',''
].join('\n')
fs.writeFileSync('docs/reports/VERIFICATION.md',report)
console.log(report)
if(failures.length) process.exitCode=1
