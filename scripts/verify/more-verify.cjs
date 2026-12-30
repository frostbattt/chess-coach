const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {Chess} = require('chess.js')
const digest = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase()
const approved = {
  "data/sources/raw.csv": "E13E9517258C612AA2DF363E8CACE1E280A86480A66DA57378AA5661D498D953",
  "content/trainers/practice/more-positions.json": "6E606A30411A444587A0FBE76CF731804573C836A0E929F1C932406F61449610",
  "content/trainers/practice/middle-notes.json": "47A6BEC592841C4F0BD12678C652C886CB1A5F42689422EAD88CA7CD75C1637D",
  "content/trainers/practice/ending-notes.json": "21CEA32CC111A13E1301C92AFEBA36901F511B5442B2D705E2D808CDD6149798",
  "content/trainers/core/phase-paths.json": "DE44B083F8ABC976856C11F99BDCDC05C99A3998312B32F21A357F4A2593EFBF"
}
for(const [file,expected] of Object.entries(approved))
  assert.equal(digest(file),expected,file+' changed since review.')
const positions=new Map(),summary=[]
const csv = new Map(fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>[x.split(',')[0],x.split(',')]))
const lessons = require('../../content/trainers/practice/more-positions.json')
const paths = require('../../content/trainers/core/phase-paths.json')
const all = lessons.concat(require('../../content/trainers/core/phase-positions.json'))
const ids = []
for(const phase of ['middlegame','endgame']){
  assert.equal(paths[phase].length,6)
  for(const stage of paths[phase]){
    assert(stage.name.trim() && stage.goal.trim())
    assert.equal(stage.ids.length,3)
    for(const id of stage.ids){
      ids.push(id)
      assert(all.find(p=>p.id===id)?.themes.includes(phase),id)
    }
  }
}
assert.deepEqual(ids.sort(),all.map(p=>p.id).sort())
assert.equal(new Set(ids).size,36)
summary.push('- Reviewed all 12 stage goals. Each of the 36 drills appears once in its corresponding phase.')
const middle=require('../../content/trainers/practice/middle-notes.json'), ending=require('../../content/trainers/practice/ending-notes.json')
const instructions = {...middle,...ending}
assert.deepEqual(Object.keys(middle).sort(), lessons.slice(0,12).map(p=>p.id).sort())
assert.deepEqual(Object.keys(ending).sort(), lessons.slice(12).map(p=>p.id).sort())
assert.deepEqual(Object.keys(instructions).sort(), lessons.map(p=>p.id).sort())
assert.equal(new Set(lessons.map(x=>x.id)).size,24)
assert.equal(lessons.length,24)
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
  assert(themes.includes(middle[id]?'middlegame':'endgame'))
  assert.equal(game.isCheckmate(),themes.split(' ').includes('mate'))
  if(['0BQS5','0eeZ4','0AEXb'].includes(id)){
    assert.equal(moves.length,3)
    assert(game.isCheckmate())
    const forcingMate=(fen,n)=>{
      const b=new Chess(fen)
      return b.isCheckmate() || (n>0 && !b.isStalemate() &&
        b.moves({verbose:true}).every(reply=>
          new Chess(reply.after).moves({verbose:true}).some(m=>
            /[#+]$/.test(m.san) && forcingMate(m.after,n-1))))
    }
    assert(forcingMate(moves[0].after,(moves.length-1)/2))
    const finishes=new Chess(moves[2].before).moves().filter(x=>x.endsWith('#'))
    assert(finishes.includes(moves[2].san))
    summary.push('- '+id+' legal mating finishes after the recorded defense — '+finishes.join(', '))
  }
  for(const [i,m] of moves.entries()){
    assert(!positions.has(m.before))
    positions.set(m.before,new Map([[m.san,new Set([id+(i%2?' reply':' solution')])]]))
    total++
  }
}
summary.push('- Practice — 24 setups and '+total+' follow-up plies matched raw.csv exactly.')
const extra = require('../../data/evaluations/more-evals.json')
assert.deepEqual(new Set(Object.keys(extra)),new Set(positions.keys()))
const gaps = []
let count = 0
for(const [fen,branches] of positions){
  const scores = extra[fen]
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
  '# Additional middlegame and endgame drills','',
  'PASS for exact CC0 source matches, legal moves, note coverage and evaluation coverage. chess.js verified each move against the legal move list and replayed the corresponding SAN in strict mode.','',
  ...summary,'',
  'Reviewed the titles, goals and move explanations against the relevant boards. The three mating lines also passed a forcing-mate check against every legal defense. Opponent replies in the practice positions illustrate the original puzzle line and can differ from the engine choice. Setup moves establish each puzzle and are excluded from engine comparisons. Scores with magnitude above 99000 encode mate distance rather than centipawns.','',
  '## Engine coverage','',
  positions.size+' positions include '+Object.keys(extra).length+' new entries. All '+count+' legal move entries appear once per position at depth 14, ordered by mover score. This checks stored Stockfish output without repeating the search.','',
  '### Course choices more than 30 centipawns below the highest score','',
  ...(gaps.length?gaps:['None.']),'',
  'The threshold applies to mover-relative scores. Solution moves are learner turns. Replies are illustrative opponent moves.','',
  '## SHA-256','',
  ...Object.entries({...approved,'data/evaluations/more-evals.json':digest('data/evaluations/more-evals.json')}).map(([file,value])=>'- '+file+' `'+value+'`'),
  '', 'Run `node scripts/verify/more-verify.cjs` to check the approved source and content hashes and refresh this report. Re-review changed lesson text before approving new hashes.',''
].join('\n')
fs.writeFileSync('docs/reports/MORE-CHECK.md',report)
console.log(gaps.join('\n'))
