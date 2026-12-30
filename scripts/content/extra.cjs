const fs=require('fs'),{Chess}=require('chess.js')
const rows=fs.readFileSync('data/sources/opening-source.tsv','utf8').split(/\r?\n/).map(x=>x.split('\t'))
const source=require('../../content/openings/italian/opening-notes.json'),notes={}
const routes=[
['Deutz Gambit','Castle before challenging the center. Compare this with the Center Attack, where White prepares d4 with c3.',6,[
'White moves the king off the central files and brings the rook to f1. Unlike c3, this does not add pawn support to d4.',
'Black develops the knight with an attack on e4. Black can now castle on the kingside too.',
'The pawn attacks the bishop on c5 and challenges e5. White offers material to open lines while the black king is still in the center.'
]],
['Fried Liver Attack','Study what changes when Black recaptures on d5 with a knight. White can offer a knight to draw the black king out.',9,[
'Black recaptures with the knight from f6. The knight on d5 now blocks the white bishop’s path to f7, so the white knight can jump there without bishop protection.',
'The knight takes a pawn and attacks the queen on d8 and rook on h8. The king can capture the knight, but that draws it away from safety and gives up castling rights.'
]],
['Lolli Attack','Compare an immediate jump to f7 with opening the center first. White brings another pawn into the fight.',9,[
'The knight from f6 recaptures on d5. It blocks the diagonal from c4 to f7, but the bishop already attacks that knight.',
'Instead of sacrificing a knight immediately, White challenges e5 and opens the diagonal for the bishop on c1. The black king is still on e8.'
]],
['Hungarian Defense','Black keeps the bishop close to home. Watch White open the center and chase the knight with a pawn.',5,[
'The bishop develops to e7 and covers g5. Unlike a bishop on c5, it does not put pressure on f2.',
'White takes more space in the center and attacks e5. The bishop on c1 now has room to develop.',
'Black’s e-pawn takes White’s d-pawn. The pawn on d4 controls c3 and e3.',
'White attacks the pawn on d4 with another pawn and offers an exchange that could free the c3 square for a knight.',
'Black develops a knight and attacks e4 instead of capturing on c3. Both kings are still in the center.',
'White advances the attacked pawn with a threat against the knight on f6. Black must account for the attack.',
'The knight moves out of the pawn’s attack and now attacks f2 and c3. White needs to watch both targets.'
]]
].map(([title,plan,skip,list])=>{
 const [eco,name,pgn]=rows.find(x=>x[1]?.startsWith('Italian Game:')&&(title!=='Hungarian Defense'&&x[1].endsWith(title)||title==='Hungarian Defense'&&x[1].endsWith('Hungarian Defense, Tartakower Variation')))
 const c=new Chess();c.loadPgn(pgn)
 if(c.history().length!==skip+list.length)throw Error(title)
 c.history({verbose:true}).forEach((m,j)=>{const key=m.before+' '+m.san;notes[key]=source[key]||notes[key]||list[j-skip];if(!notes[key])throw Error(key)})
 return {title,plan,eco,name,pgn}
})
fs.writeFileSync('content/openings/italian/extra-lines.json',JSON.stringify(routes,null,2))
fs.writeFileSync('content/openings/italian/extra-notes.json',JSON.stringify(notes,null,2))

