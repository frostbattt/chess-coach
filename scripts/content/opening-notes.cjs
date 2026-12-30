const fs=require('fs'),{Chess}=require('chess.js')
const routes=require('../../content/openings/italian/opening-lines.json')
const notes=[
[0,[
'White takes central space, controls d5 and opens the diagonal for the bishop on f1.',
'Black matches White in the center. The pawn controls d4 and clears a path for the bishop on f8.',
'White develops a knight with a threat against the e5 pawn. The knight also helps control d4.',
'Black protects e5 while bringing a knight into play. The knight also watches d4.',
'The bishop looks through d5 toward f7, a pawn defended only by the king. White has now cleared the squares between the king and the rook on h1.',
'Black develops the bishop toward f2 and puts another piece in control of d4.',
'The pawn supports e4 and opens a path for the bishop on c1. A two-square push would change the center immediately.',
'Black attacks e4, but the pawn on d3 protects it. Moving the knight also clears the way for kingside castling.',
'White adds a second defender to e4. The knight also controls d5, though it takes the square the c-pawn could have used.',
'Black reinforces e5 and opens the diagonal for the bishop on c8.',
'White pins the f6 knight to the queen on d8. The knight can legally move, but moving it would expose the queen to the bishop.'
]],
[6,[
'White prepares a pawn advance to d4 by putting a pawn on c3 that can support or recapture there. The knight on b1 will need another route.',
'The knight attacks the undefended pawn on e4. White must weigh protecting it against opening the center.',
'White protects e4 and keeps the central pawns facing each other. The sharper d4 would attack the bishop on c5.',
'The pawn protects e5 and frees the bishop on c8. Both sides have built a stable center.',
'The knight from b1 helps protect e4 because c3 is occupied. Moving the knight from f3 instead would give up its attack on e5.',
'Black castles, moving the king to g8 and bringing the rook from h8 to f8.',
'White castles too. The king moves away from the central files before a possible pawn exchange there.'
]],
[8,[
'White attacks the bishop on c5 and the pawn on e5 at once. The pawn on c3 is ready to recapture on d4.',
'Black removes the pawn attacking the bishop. The black pawn on d4 now attacks c3.',
'White recaptures and attacks the bishop again. The pawns on d4 and e4 stand side by side, but e4 is still under attack.'
]],
[6,[
'White offers a pawn to pull the bishop away from c5. This is a gambit, so White is taking a material risk to gain time.',
'Black takes the offered pawn. The bishop now stands where White can attack it while preparing a central advance.',
'The pawn attacks the bishop on b4 and supports d4. White uses one move for both purposes.',
'Black retreats out of the pawn attack. The bishop now looks along the diagonal through c3 toward the white king.',
'White uses the time gained to challenge e5. Moving the d-pawn also opens the diagonal for the bishop on c1.',
'Black removes the new central pawn. White still needs to justify the material investment through active play.'
]],
[7,[
'Black retreats instead of taking the pawn. The bishop still points toward f2 along the diagonal.',
'White gains space and prepares to advance to a5, where it would attack the bishop.',
'Black frees a7 as a retreat square for the bishop on b6 and controls b5.',
'White develops the knight to defend e4 and control d5. The bishop chase has left the c3 square available.'
]],
[5,[
'Black develops the second knight and attacks e4 immediately. Unlike a bishop move to c5, this asks White how to handle the pawn threat.',
'White defends e4 with a pawn and frees the bishop on c1. This keeps the position quieter than jumping to g5.',
'The bishop points at f2. The same position arises if Black develops the bishop first and the knight second after White plays d3.'
]],
[6,[
'The knight joins the bishop in attacking f7. White moves a developed piece again to make a concrete threat.',
'Black blocks the bishop’s attack on f7 and attacks both the bishop on c4 and the pawn on e4.',
'White removes the attacking pawn. White’s own pawn now blocks the bishop’s diagonal to f7.',
'Black attacks the bishop on c4 instead of immediately recapturing. White must reckon with this new attack.',
'The bishop escapes the knight and gives check along the diagonal to e8. Black must answer the check.',
'Black blocks the check and attacks the bishop on b5. The pawn on c6 also attacks d5.',
'White removes the pawn attacking the bishop. The white pawn on c6 now attacks b7 and d7.',
'Black recaptures and attacks the bishop again. White has an extra pawn, but Black has gained time to chase the bishop.',
'The bishop retreats out of danger and guards the knight on g5 along the diagonal through f3 and g4.'
]]]
const why={}
routes.forEach(({pgn},i)=>{
 const c=new Chess();c.loadPgn(pgn)
 const [skip,list]=notes[i]
 c.history({verbose:true}).forEach((m,j)=>{
 const key=m.before+' '+m.san
 if(j>=skip)why[key]=list[j-skip]
 if(!why[key])throw Error(key)
 })
})
fs.writeFileSync('content/openings/italian/opening-notes.json',JSON.stringify(why,null,2))

