const fs=require('fs'),z=require('zlib'),{Chess}=require('chess.js')
const ids='05ya7 0E0b2 0M6ky 0Zuz6 01V4g 0XUWV 0julM 0HADi 0RwoN 0L2xO 0KFE3 0HwEu'.split(' ')
const file='data/sources/technique.csv'
if(process.argv.includes('--source')){
 const rows=z.zstdDecompressSync(fs.readFileSync('artifacts/rook-large.zst').subarray(12),{finishFlush:z.constants.ZSTD_e_flush}).toString().split('\n').slice(1,-1)
 const pool=new Map(rows.filter(r=>ids.includes(r.slice(0,5))).map(r=>[r.slice(0,5),r]))
 fs.writeFileSync(file,ids.map(id=>pool.get(id)).join('\n')+'\n')
}
const data=fs.readFileSync(file,'utf8').trim().split(/\r?\n/).map(row=>{
 const [id,fen,uci,rating,,,,themes,url]=row.split(','),g=new Chess(fen)
 const [setup,...moves]=uci.split(' ').map(u=>g.move(u)).map(({before,after,san,lan})=>({before,after,san,lan}))
 return {id,rating,themes,url,setup,moves}
})
fs.writeFileSync('content/trainers/technique/positions.json',JSON.stringify(data,null,2))
