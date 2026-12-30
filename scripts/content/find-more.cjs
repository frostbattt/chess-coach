const fs=require('fs'),{Chess}=require('chess.js')
const used=new Set(require('../catalog.cjs').positions.map(x=>x.id))
const rows=fs.readFileSync('data/sources/raw.csv','utf8').trim().split(/\r?\n/).map(x=>x.split(','))
for(const phase of ['middlegame','endgame']){
 let groups={}
 for(const [id,fen,moves,r,,,,themes] of rows){
 if(!themes.includes(phase)||moves.split(' ').length<4||used.has(id))continue
 const key=themes.split(' ').filter(x=>!['short','long','advantage','crushing','defensiveMove','veryLong','endgame','middlegame','master','mate','masterVsMaster'].includes(x)).join(' ')
 if(!groups[key])groups[key]=[]
 if(groups[key].length>=2)continue
 const c=new Chess(fen)
 const san=moves.split(' ').map(m=>c.move(m).san).join(' ')
 groups[key].push(id+' '+san)
 }
 console.log(phase)
 for(const [k,v] of Object.entries(groups))if(!/mateIn/.test(k)||/backRankMate|sacrifice|smothered|discovered|deflection/.test(k))console.log(k,v.join(' | '))
}
