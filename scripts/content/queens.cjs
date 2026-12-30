const fs=require('fs')
const rows=fs.readFileSync('data/sources/opening-d.tsv','utf8').split(/\r?\n/).map(x=>x.split('\t'))
const routes=[
['Accepted · Classical','dxc4 3. Nf3 Nf6 4. e3 e6 5. Bxc4 c5 6. O-O a6 7. Nc3','Recover the offered pawn through development. Watch how Black attacks d4 and prepares to chase the bishop.'],
['Declined · Orthodox','e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Qc2 c5','See how Black breaks a pin, castles and then strikes at the center.'],
['Declined · Exchange','e6 3. Nc3 Nf6 4. e3 Be7 5. cxd5 exd5 6. Bd3 O-O 7. Nf3 c6','Trade the c-pawn for a central pawn. Notice which side now has more pawns on the queenside.'],
['Slav · Czech Variation','c6 3. Nf3 Nf6 4. Nc3 dxc4 5. a4 Bf5 6. Ne5 e6','Compare supporting d5 with the c-pawn and the e-pawn. In this line Black develops the light-squared bishop before closing its diagonal.']
].map(([title,end,plan])=>{
 const pgn='1. d4 d5 2. c4 '+end
 const [eco,name]=rows.find(x=>x[2]===pgn)
 return {title,eco,name,pgn,plan}
})
fs.writeFileSync('content/openings/queens-gambit/queens-lines.json',JSON.stringify(routes,null,2))
const {Chess}=require('chess.js')
const notes={}
const lesson=[
[0,[
'White claims central space and controls e5. Moving this pawn also clears the way for the bishop on c1.',
'Black matches White in the center. The pawn controls e4 and opens a path for the bishop on c8.',
'White offers the c-pawn to challenge d5. If Black takes, the black d-pawn no longer controls e4.',
'Black accepts the offer. The pawn on c4 controls b3 and d3, but it has left the center.',
'White develops a knight and supports d4. The knight also helps prevent a quick enemy pawn advance to e5.',
'Black develops the knight to control e4 and d5, two central squares the original d-pawn has left behind or stopped guarding.',
'White clears the diagonal from f1 to c4. The bishop can now recover the offered pawn.',
'Black opens the bishop’s path from f8 and adds support to d5. This prepares development instead of trying to hold the extra pawn.',
'White regains the pawn while developing the bishop. The bishop points toward e6 and White is ready to castle.',
'Black attacks d4 with a flank pawn. White now has to consider an exchange in the center.',
'White castles to move the king away from the central files. The rook comes to f1.',
'Black controls b5 and prepares a possible advance of the b-pawn that would attack the bishop on c4.',
'White develops the last knight and controls d5. The rook on a1 now has an empty square next to it on b1.'
]],
[3,[
'Black supports d5 with a pawn instead of taking on c4. This keeps a pawn in the center but blocks the bishop on c8 along the diagonal through e6.',
'White increases the pressure on d5. The knight also supports a possible pawn advance to e4.',
'Black protects d5 with the knight and adds control over e4.',
'The bishop pins the f6 knight to the queen on d8. Moving the knight would now expose the queen.',
'Black places a bishop between the knight and queen. This breaks the pin to the queen and clears the way for castling.',
'White supports d4 and opens a path for the bishop on f1. The other bishop has already escaped the pawn chain.',
'Black castles while the center is still stable. The king moves to g8 and the rook comes to f8.',
'White adds another defender to d4 and brings the kingside knight into play.',
'Black develops the b8 knight to d7 where it protects the knight on f6. The c-pawn is still free to move.',
'The queen moves off the back rank and looks along the diagonal toward h7. This is possible because the c-pawn advanced earlier.',
'Black challenges the white center. The c-pawn attacks d4 while the knight on d7 supports c5.'
]],
[6,[
'White reinforces d4 and opens the diagonal for the bishop on f1. The bishop on c1 now has less room than in the line with an early pin.',
'Black develops the bishop and clears the way for castling. The bishop also covers g5.',
'White exchanges the c-pawn for the pawn on d5. This removes one of the pawns blocking the c-file.',
'Black recaptures and restores a pawn on d5. Moving the e-pawn frees the bishop on c8 along the diagonal toward g4.',
'White develops the bishop toward h7. The bishop also guards the e4 square.',
'Black castles, moving the king to g8. The knight on f6 helps guard h7 against the bishop.',
'White strengthens d4 and clears the last square between the king and rook for kingside castling.',
'Black reinforces d5. Black now has a third pawn on the queenside against White’s two on the a-, b- and c-files.'
]],
[3,[
'Black protects d5 with the c-pawn. Unlike a pawn on e6, it leaves the diagonal of the c8 bishop open.',
'White develops the knight and protects d4. The knight also controls the central square e5.',
'Black adds a defender to d5 and controls e4. The light-squared bishop can still move out.',
'White attacks d5 again. The new knight also supports a possible e4 advance.',
'Black takes the offered pawn and gives up control of e4 with the d-pawn. Black could try to hold c4 with a pawn on b5.',
'White makes that plan harder by controlling b5. This is why a pawn move on the edge matters to the fight over c4.',
'Black brings the bishop outside the future pawn chain. From f5 the bishop controls e4.',
'White moves the knight closer to Black’s position. The knight now attacks c4 and f7.',
'Black frees the bishop on f8 and supports the bishop on f5. The bishop on f5 has already come out, so the new pawn does not trap it on c8.'
]]]
routes.forEach(({pgn},i)=>{
 const game=new Chess();game.loadPgn(pgn)
 const [skip,list]=lesson[i]
 if(skip+list.length!==game.history().length)throw Error(i)
 game.history({verbose:true}).forEach((m,j)=>{
 const key=m.before+' '+m.san
 notes[key]=notes[key]||list[j-skip];if(!notes[key])throw Error(key)
 })
})
fs.writeFileSync('content/openings/queens-gambit/queens-notes.json',JSON.stringify(notes,null,2))
