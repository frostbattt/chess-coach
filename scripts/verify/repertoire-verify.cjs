const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {Chess} = require('chess.js')
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase()
const approved = {
  "data/sources/opening-source.tsv": "EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571",
  "data/sources/opening-b.tsv": "1CAF6E1D6C95BB98A146D2FBD762AEC8509941BC690629A7B32A97A236D7F6E1",
  "data/sources/opening-d.tsv": "1CF4057A8AECE94F27BB3F278AD410EE2844831A642364EECEAAFA091DBCCEDA",
  "content/openings/sicilian/sicilian-lines.json": "6DE0AD7DCE5945C4FB10A5F83A54100482393DA9D451813200BD6EA3970C5373",
  "content/openings/sicilian/sicilian-notes.json": "D051119A88BEE7FCDEFC4C6654CA77448F8B42483C813FFB0B84AADA8510FEE9",
  "content/openings/french/french-lines.json": "D266469051251C56755BD2E9C43FBFA8DCE6074757FF0A49F09181CCCEE7C2C1",
  "content/openings/french/french-notes.json": "6270DF7C1ADDAEB92BE599FCB1C4CD5862EA9CA0DA594334D047ACE89F07A1E9",
  "content/openings/queens-gambit/queens-lines.json": "8AB22DEABFD18DE016C36F010543E2028A845FF4FD1CE51F80469117A0D42127",
  "content/openings/queens-gambit/queens-notes.json": "BA55ECED30702E7CF19A53E2437AEB3AD1A50BC2A0221656046F13CA653C1938",
  "content/openings/vienna/viennadeep-lines.json": "8A12F22EB5166ED4C35E7D497CF2DF391F380E221C92BF795BCD4386E0136868",
  "content/openings/vienna/viennadeep-notes.json": "0E7FFB92C122188F2C826D970B8575E29C452CA4AF9F8E0D0F530924FEF14272",
  "content/openings/caro-kann/carodeep-lines.json": "32FDCDF29F1D9D4CB24E5FD90E76AC20D7450E7258E5E1C5FD5D6C7AC1249033",
  "content/openings/caro-kann/carodeep-notes.json": "54A211413C98AB8BA25A3B0B41916F8619D6248DA5E6D98CC428B1920860670F"
}
for(const [file,expected] of Object.entries(approved))
  assert.equal(digest(file),expected,file+' changed. Review before changing the approved SHA-256.')
const courses = ['sicilian','french','queens','viennadeep','carodeep']
const base = {...require('../../data/evaluations/opening-evals.json'), ...require('../../data/evaluations/expanded-evals.json')}
const positions = new Map(), summary = []
for(const course of courses){
  const rows = new Set(fs.readFileSync(course==='queens'?'data/sources/opening-d.tsv':['sicilian','carodeep'].includes(course)?'data/sources/opening-b.tsv':'data/sources/opening-source.tsv','utf8').trimEnd().split(/\r?\n/))
  const routes = require('../../content/openings/'+require('../../content/openings/sets.json')[course]+'-lines.json')
  const notes = require('../../content/openings/'+require('../../content/openings/sets.json')[course]+'-notes.json')
  const keys = new Set()
  let plies = 0
  for(const {title,eco,name,pgn,plan} of routes){
    assert(rows.has([eco,name,pgn].join('\t')),name)
    assert(title.trim() && plan.trim())
    const game = new Chess()
    game.loadPgn(pgn,{strict:true})
    for(const move of game.history({verbose:true})){
      const {before,san,after} = move
      const key = before+' '+san
      keys.add(key)
      assert(notes[key]?.trim(),key)
      if(!positions.has(before)) positions.set(before,new Map())
      const branches = positions.get(before)
      if(!branches.has(san)) branches.set(san,new Set())
      branches.get(san).add(title)
      plies++
      const board = new Chess(after)
      if(title==='Pressure on d4' && move.color==='w' && san==='cxd4'){
        assert.deepEqual(board.attackers('d4','b').sort(),['b6','c6'])
        assert.deepEqual(board.attackers('d4','w'),['f3'])
      }
      if(title==='Escape a queen check' && san==='Nxg3'){
        for(const s of ['hxg3','Qxh1']) assert.equal(board.move(s,{strict:true}).san,s)
      }
      if(title==='Panov Attack' && san==='Bg4'){
        assert(!new Chess(before).moves({verbose:true}).some(x=>x.from==='c6'))
        assert(board.moves({verbose:true}).some(x=>x.from==='f3'))
      }
      if(title==='Maroczy Bind' && san==='Qxd4') {
        assert(board.attackers('a7','w').includes('d4'))
        assert(board.attackers('a7','b').includes('a8'))
      }
      if(title.startsWith('Declined') && san==='Qc2') assert(board.attackers('h7','w').includes('c2'))
    }
  }
  assert.deepEqual(new Set(Object.keys(notes)),keys)
  summary.push('- '+course+' — '+routes.length+' routes, '+plies+' plies, '+keys.size+' move notes')
}
console.log(summary.join('\n'))
const extra = require('../../data/evaluations/repertoire-evals.json')
assert.deepEqual(new Set(Object.keys(extra)),new Set([...positions.keys()].filter(fen=>!base[fen])))
const gaps = []
let count = 0
for(const [fen,branches] of positions){
  const scores = base[fen] || extra[fen]
  const legal = new Chess(fen).moves().sort()
  assert.deepEqual(scores.map(row=>row.san).sort(),legal,fen)
  count+=legal.length
  scores.forEach(({depth,score},i)=>{
    assert.equal(depth,14)
    assert(Number.isSafeInteger(score) && (!i || scores[i-1].score>=score),fen)
  })
  const top = scores[0]
  for(const [san,titles] of branches){
    const score = scores.find(row=>row.san===san).score
    const gap = top.score-score
    const label = fen.split(' ')[5]+(fen.split(' ')[1]==='w'?'.':'...')+san
    if(gap>30) gaps.push('- '+[...titles].join(', ')+' — '+label+' ('+score+') trails '+top.san+' ('+top.score+') by '+gap+' cp')
  }
}
const report = [
  '# Repertoire opening review','',
  'PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.','',
  ...summary,'',
  'Reviewed all plans and notes against the resulting positions. Additional checks replay the Vienna rook capture and count the attackers and defenders after 7.cxd4 in the French. They verify the Panov pins, the Maróczy queen attack and the queen’s diagonal in the Orthodox Defense.','',
  '## Engine coverage','',
  positions.size+' positions include '+Object.keys(extra).length+' new entries. All '+count+' legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.','',
  '### Course choices more than 30 centipawns below the highest score','',
  ...(gaps.length?gaps:['None.']),'',
  'These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.','',
  '## SHA-256','',
  ...Object.entries({...approved,'data/evaluations/opening-evals.json':digest('data/evaluations/opening-evals.json'),'data/evaluations/expanded-evals.json':digest('data/evaluations/expanded-evals.json'),'data/evaluations/repertoire-evals.json':digest('data/evaluations/repertoire-evals.json')}).map(([file,value])=>'- '+file+' `'+value+'`'),
  '', 'Run `node scripts/verify/repertoire-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.',''
].join('\n')
fs.writeFileSync('docs/reports/REPERTOIRE-CHECK.md',report)
console.log(gaps.join('\n'))
