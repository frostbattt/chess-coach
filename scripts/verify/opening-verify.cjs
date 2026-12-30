const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {Chess} = require('chess.js')

const reviewed = {
  'data/sources/opening-source.tsv':'EBAE9B555B1D2B9384865F6085EE51C30779AA5D4572D447901B43D173A3F571',
  'content/openings/italian/opening-lines.json':'4C3AB240D48EFEE30405982FEB27FF5E349F06D307E3F0DEE90BC7B5F292085C',
  'content/openings/italian/opening-notes.json':'3A6F0299D2B74B3A267E844EB3BDD5A9820728AEA3D4A65CE13270E262B4F2F9'
}
const hash = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex').toUpperCase()
for (const [file,digest] of Object.entries(reviewed))
  assert.equal(hash(file),digest,file+' changed since review. Recheck before updating the approved hash.')
const source = new Set(fs.readFileSync('data/sources/opening-source.tsv','utf8').split(/\r?\n/))
const routes = require('../../content/openings/italian/opening-lines.json')
const notes = require('../../content/openings/italian/opening-notes.json')
const scores = require('../../data/evaluations/opening-evals.json')
const positions = new Set(), keys = new Set(), gaps = new Map()
let plies=0, alternatives=0
for (const {title,eco,name,pgn,plan} of routes) {
  assert(title.trim() && plan.trim() && source.has([eco,name,pgn].join('\t')),name)
  const c = new Chess()
  c.loadPgn(pgn,{strict:true})
  const history = c.history({verbose:true})
  assert(history.length)
  for (const {before,san,color} of history) {
    plies++
    const key = before+' '+san
    assert(notes[key]?.trim(),key)
    keys.add(key)
    const rows = scores[before]
    if (!positions.has(before)) {
      positions.add(before)
      const legal = new Chess(before).moves().sort()
      assert.deepEqual(rows.map(x=>x.san).sort(),legal,before)
      alternatives+=legal.length
      rows.forEach((x,i)=>{
        assert.equal(x.depth,14)
        assert(Number.isSafeInteger(x.score) && (!i || rows[i-1].score>=x.score),before)
      })
    }
    const value = rows.find(x=>x.san===san).score
    const gap = rows[0].score-value
    if (gap>30) {
      const label = before.split(' ')[5]+(color==='w'?'.':'...')+san
      if (!gaps.has(key)) gaps.set(key, label+' ('+value+' cp) trails '+rows[0].san+' ('+rows[0].score+' cp) by '+gap+' cp in ')
      gaps.set(key,gaps.get(key)+title+', ')
    }
  }
}
assert.deepEqual(new Set(Object.keys(notes)),keys)
assert.deepEqual(new Set(Object.keys(scores)),positions)
const report = [
  '# Italian opening review','',
  'PASS for source, legal moves, note coverage and evaluation coverage.','',
  routes.length+' complete ECO, name and PGN rows match the CC0 Lichess table exactly. chess.js replayed '+plies+' plies and checked '+keys.size+' distinct move notes across '+positions.size+' positions. The log contains all '+alternatives+' legal move entries exactly once per position at depth 14, sorted by mover score. This checks recorded data without rerunning Stockfish.','',
  '## Course moves over 30 centipawns behind the top move','',
  ...Array.from(gaps.values(),s=>'- '+s.slice(0,-2)+'.'),
  '', 'A gap flags a training choice. The gambit remains a documented opening. The estimate can change with search settings.','',
  '## Manual review','',
  'Reviewed all plans and notes against the positions, including the relative pin on f6, castling paths, central exchanges, both Evans bishop routes and the knight attack through Be2. The quiet Two Knights route reaches the same board, turn and castling rights as the quiet bishop route after four moves each. The halfmove clocks differ. The revised a4 note correctly describes a later advance to a5.','',
  '## SHA-256','',
  ...Object.entries({...reviewed,'data/evaluations/opening-evals.json':hash('data/evaluations/opening-evals.json')}).map(([file,digest])=>'- '+file+' `'+digest+'`'),
  '', 'Run `node scripts/verify/opening-verify.cjs` to validate the approved source, lines and notes and refresh this report. Changes to teaching content require another manual review.',''
].join('\n')
fs.writeFileSync('docs/reports/OPENING-CHECK.md',report)
console.log(report)
