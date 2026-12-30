const fs=require('fs')
let data=fs.readFileSync('data/sources/opening-source.tsv','utf8').split(/\r?\n/).map(x=>x.split('\t'))
let routes=[
 ['Quiet development','Bc5 4. d3 Nf6 5. Nc3 d6 6. Bg5','Keep the center steady. Notice how both sides protect their central pawns before White pins a knight to the queen.'],
 ['Castle both kings','Bc5 4. c3 Nf6 5. d3 d6 6. Nbd2 O-O 7. O-O','Use c3 for a pawn and d2 for the knight. Both kings reach safety before the center opens.'],
 ['Center Attack','Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4','Compare the quiet d3 with d4. White opens the center and uses the pawn from c3 to recapture.'],
 ['Evans accepted','Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4','Trade a pawn for time. Track how White attacks the bishop while building a center.'],
 ['Evans declined','Bc5 4. b4 Bb6 5. a4 a6 6. Nc3','Black refuses the pawn. Watch the space White gains and the escape square Black creates.'],
 ['Two Knights · quiet','Nf6 4. d3 Bc5','Protect e4 immediately. Compare this position with the first route after four moves each.'],
 ['Knight Attack','Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ c6 7. dxc6 bxc6 8. Be2','White doubles up on f7. Black fights back in the center and gains time by chasing the bishop.']
].map(([title,end,plan])=>{
 const pgn='1. e4 e5 2. Nf3 Nc6 3. Bc4 '+end
 const [eco,name]=data.find(x=>x[2]===pgn)
 return {title,eco,name,pgn,plan}
})
fs.writeFileSync('content/openings/italian/opening-lines.json',JSON.stringify(routes,null,2))
