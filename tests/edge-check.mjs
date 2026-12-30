import {Chess} from 'chess.js'
import {explain} from '../src/review.ts'
import assert from 'node:assert/strict'
const board=new Chess()
board.loadPgn('1. e4 d5 2. e5 d4 3. c3')
const history=board.history({verbose:true})
const item=explain({fen:history[4].before,ply:5,played:'c3',best:'c4',reply:'dxc3',depth:12,before:{unit:'cp',score:0},after:{unit:'cp',score:0}},history)
assert(!item.why.includes('cannot be captured'))
const after=new Chess(item.best.after)
assert(after.move('dxc3').isEnPassant())
console.log('PASS en passant capture-square regression')
