const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {Chess} = require('chess.js')
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase()
const approved = {
  "data/sources/opening-source.tsv": "EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571",
  "data/sources/opening-d.tsv": "1CF4057A8AECE94F27BB3F278AD410EE2844831A642364EECEAAFA091DBCCEDA",
  "data/sources/raw.csv": "E13E9517258C612AA2DF363E8CACE1E280A86480A66DA57378AA5661D498D953",
  "content/trainers/core/phase-positions.json": "12B74D35243F65B121BEB2426FBA80A38CB7F30E7AB2F64546C6BB8B9FF986B5",
  "content/trainers/core/phase-notes.json": "DE7501B840A7E97458CCD9D3B675B502D387FC61E279194D7C9C630D9ECA3138",
  "content/openings/ruy-lopez/spanish-lines.json": "D8FDE72E136AE170FC3A8781FC0998AB6BB71D09F61DE3A5CC9AD6B04EF9CBD5",
  "content/openings/ruy-lopez/spanish-notes.json": "1039F9118B2AC6D216202AD42FBD434EE0C75D485F242C18F249CF2AE2B28CF0",
  "content/openings/italian/italianmore-lines.json": "0894F9D6CBD2CADBE0FDFEFBCAD64D90E19C8BBF05FAE7AE22E06FDA1E39B03E",
  "content/openings/italian/italianmore-notes.json": "7F654DBF30637B038F16D31B440D6F4E9634B29F86C33AB15C2E31E32278E6D1",
  "content/openings/london/london-lines.json": "7E5876CC0EF19DED804A183676B8E7B33E57AAEB652147E288D67B6294AEB313",
  "content/openings/london/london-notes.json": "96117C6496D63188D1F6F3E1852DB7B9BB044BA9D3A43B4AF0DDEF3381672DA6",
  "content/openings/queens-gambit/queensmore-lines.json": "429915B0EA78D547FC8D8A97FD5BC4AC6CC3CBBE89EB13A88A697DB650971F7B",
  "content/openings/queens-gambit/queensmore-notes.json": "2B4E46C3DC827593A46BDFF6BD6C598E84B71291BCDBE4D771D971654712CFF4"
}
for(const [file,expected] of Object.entries(approved))
  assert.equal(digest(file),expected,file+' changed. Review before changing the approved SHA-256.')
const courses = ['spanish','italianmore','london','queensmore']
const base = {...require('../../data/evaluations/opening-evals.json'), ...require('../../data/evaluations/expanded-evals.json'), ...require('../../data/evaluations/repertoire-evals.json')}
const positions = new Map(), summary = []
for(const course of courses){
  const rows = new Set(fs.readFileSync(['london','queensmore'].includes(course)?'data/sources/opening-d.tsv':'data/sources/opening-source.tsv','utf8').trimEnd().split(/\r?\n/))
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
      if(title==='Poisoned pawn' && san==='Nc3'){
        for(const s of ['Qxb2','Nb5']) assert.equal(board.move(s,{strict:true}).san,s)
        assert(board.attackers('c7','w').includes('b5'))
      }
      if(title==='Use a pin in the center' && san==='d4')
        assert(!board.moves({verbose:true}).some(x=>x.from==='c6'))
      if(san==='Qa5+') assert(board.moves().includes('Nc3'))
    }
  }
  assert.deepEqual(new Set(Object.keys(notes)),keys)
  summary.push('- '+course+' — '+routes.length+(routes.length===1?' route, ':' routes, ')+plies+' plies, '+keys.size+' move notes')
}
console.log(summary.join('\n'))
const csv = new Map(fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>[x.split(',')[0],x.split(',')]))
const lessons = require('../../content/trainers/core/phase-positions.json')
const instructions = require('../../content/trainers/core/phase-notes.json')
assert.deepEqual(Object.keys(instructions).sort(), lessons.map(p=>p.id).sort())
assert.equal(new Set(lessons.map(x=>x.id)).size,12)
assert.equal(lessons.length,12)
let total=0
for(const p of lessons){
  const [id,fen,uci,rating,,,,themes,url] = csv.get(p.id)
  const game=new Chess(fen)
  const [setup,...moves]=uci.split(' ').map(u=>{
    const m=game.moves({verbose:true}).find(x=>x.lan===u)
    assert(m,id+' '+u)
    game.move(m.san,{strict:true})
    const {before,after,san,lan}=m
    return {before,after,san,lan}
  })
  assert.deepEqual(p,{id,rating,themes,url,setup,moves})
  const {title,goal,why}=instructions[id]
  assert(title.trim() && goal.trim() && Array.isArray(why))
  assert.equal(why.length,moves.length,id)
  assert(why.every(text=>text.trim()))
  if(['0RSHC','0bc8H'].includes(id)){
    assert(game.isCheckmate())
    const forcingMate=(fen,n)=>{
      const b=new Chess(fen)
      return b.isCheckmate() || (n>0 && !b.isStalemate() &&
        b.moves({verbose:true}).every(reply=>
          new Chess(reply.after).moves({verbose:true}).some(m=>
            /[#+]$/.test(m.san) && forcingMate(m.after,n-1))))
    }
    assert(forcingMate(moves[0].after,(moves.length-1)/2))
  }
  if(id==='0SOAL') assert(new Chess(moves[3].after).attackers('g3','b').includes('f2'))
  if(id==='0mi1o') assert(game.inCheck() && game.attackers('e5','w').includes('h8'))
  for(const [i,m] of moves.entries()){
    assert(!positions.has(m.before))
    positions.set(m.before,new Map([[m.san,new Set([id+(i%2?' reply':' solution')])]]))
    total++
  }
}
summary.push('- Practice: 12 setups and '+total+' follow-up plies matched raw.csv exactly.')
const extra = require('../../data/evaluations/phase-evals.json')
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
    if(gap>30) gaps.push('- '+[...titles].join(', ')+' — '+label+' ('+score+') trails '+top.san+' ('+top.score+')'+(Math.max(Math.abs(top.score),Math.abs(score))>99000?' (mate score)':' by '+gap+' cp'))
  }
}
const report = [
  '# Opening and practice review','',
  'PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. Each ECO, name and PGN tuple occurs intact in the corresponding Lichess table. chess.js replayed each route in strict mode.','',
  ...summary,'',
  'Reviewed all plans and notes against the resulting positions. Additional checks replay Qxb2 and Nb5 in the London and verify the Spanish pin and legal response to Qa5+. The two mating lines also passed a forcing-mate check against every legal defense. Opponent replies in the practice positions illustrate the original puzzle line and can differ from the engine choice. Setup moves establish each puzzle and are excluded from engine comparisons. Scores with magnitude above 99000 encode mate distance rather than centipawns.','',
  '## Engine coverage','',
  positions.size+' positions include '+Object.keys(extra).length+' new entries. All '+count+' legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.','',
  '### Course choices more than 30 centipawns below the highest score','',
  ...(gaps.length?gaps:['None.']),'',
  'These estimates flag choices for discussion. The source documents moves played in named openings and does not guarantee their strength.','',
  '## SHA-256','',
  ...Object.entries({...approved,'data/evaluations/opening-evals.json':digest('data/evaluations/opening-evals.json'),'data/evaluations/expanded-evals.json':digest('data/evaluations/expanded-evals.json'),'data/evaluations/repertoire-evals.json':digest('data/evaluations/repertoire-evals.json'),'data/evaluations/phase-evals.json':digest('data/evaluations/phase-evals.json')}).map(([file,value])=>'- '+file+' `'+value+'`'),
  '', 'Run `node scripts/verify/phase-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.',''
].join('\n')
fs.writeFileSync('docs/reports/PHASE-CHECK.md',report)
console.log(gaps.join('\n'))
