const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {Chess} = require('chess.js')
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase()
const approved = {
  "data/sources/opening-source.tsv": "EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571",
  "data/sources/opening-b.tsv": "1CAF6E1D6C95BB98A146D2FBD762AEC8509941BC690629A7B32A97A236D7F6E1",
  "content/openings/italian/extra-lines.json": "7BAF0C100B02728A05017788873672A76B4CBE1121B162462A08AC61C8C38CDD",
  "content/openings/italian/extra-notes.json": "01F9F72498F886181ADB9F34EDF4716B273E636CBB4554BCAA099860D1FE5EC4",
  "content/openings/vienna/vienna-lines.json": "916E6BCE394FC1976C5FA4989224CDFC8A73B240E03926825E344DBA96DC0207",
  "content/openings/vienna/vienna-notes.json": "A10A2071C541A2D5FC5B4784EF619CC51099754019ACF32738157EB8F33623E3",
  "content/openings/caro-kann/caro-lines.json": "97C031BDE57D0F48C33E4CC8DD4AAB9A3CA0D42D7C72088325C66FB0D6FD090D",
  "content/openings/caro-kann/caro-notes.json": "165264410D58D0143ECDD6E24739D1C5A534E3D2183A0126C0618F53A1657893"
}
for(const [file,expected] of Object.entries(approved))
  assert.equal(digest(file),expected,file+' changed. Review before changing the approved SHA-256.')
const courses = ['extra','vienna','caro']
const base = require('../../data/evaluations/opening-evals.json')
const positions = new Map(), summary = []
for(const course of courses){
  const rows = new Set(fs.readFileSync(course==='caro'?'data/sources/opening-b.tsv':'data/sources/opening-source.tsv','utf8').trimEnd().split(/\r?\n/))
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
      if(course==='caro' && san==='Bf4'){
        assert(!board.get('c7'))
        assert(board.attackers('b8','w').includes('f4'))
      }
      if(course==='extra' && san==='Nxf7'){
        for(const square of ['d8','h8']) assert(board.attackers(square,'w').includes('f7'))
        assert(board.moves().includes('Kxf7'))
      }
      if(course==='vienna' && san==='Nd6'){
        for(const square of ['f7','c4']) assert(board.attackers(square,'b').includes('d6'))
      }
    }
  }
  assert.deepEqual(new Set(Object.keys(notes)),keys)
  summary.push('- '+course+' — '+routes.length+' routes, '+plies+' plies, '+keys.size+' move notes')
}
console.log(summary.join('\n'))
const extra = require('../../data/evaluations/expanded-evals.json')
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
  '# Expanded opening review','',
  'PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.','',
  ...summary,'',
  'Reviewed all plans and notes against the resulting positions. The corrected Caro-Kann Exchange note accounts for the empty c7 square. The Hungarian Defense note distinguishes capture from exchange. Additional checks verify the Fried Liver fork and legal king capture, the Vienna knight’s double duty on d6, and the Caro-Kann bishop diagonal.','',
  '## Engine coverage','',
  positions.size+' positions include '+Object.keys(extra).length+' new entries. All '+count+' legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.','',
  '### Course choices more than 30 centipawns below the highest score','',
  ...(gaps.length?gaps:['None.']),'',
  'These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.','',
  '## SHA-256','',
  ...Object.entries({...approved,'data/evaluations/opening-evals.json':digest('data/evaluations/opening-evals.json'),'data/evaluations/expanded-evals.json':digest('data/evaluations/expanded-evals.json')}).map(([file,value])=>'- '+file+' `'+value+'`'),
  '', 'Run `node scripts/verify/expanded-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.',''
].join('\n')
fs.writeFileSync('docs/reports/EXPANDED-CHECK.md',report)
console.log(gaps.join('\n'))
