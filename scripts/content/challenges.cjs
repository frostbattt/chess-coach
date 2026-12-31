const fs=require('fs'),z=require('zlib'),assert=require('assert/strict')
const {digest,inputs}=require('./common.cjs')
const ids='00NHK 007en 01B5q 09Ouj 0GiLf 062e9 00BM8 02nYL 05nh4'.split(' ')
const raw=fs.readFileSync('artifacts/rook-large.zst')
assert.equal(digest(raw),'6db27f05dd42b37d61b9b4d4f945f2c9fe4cd857b5faa2f9b5a870a6bb7b585e')
const rows=z.zstdDecompressSync(raw.subarray(12),{finishFlush:z.constants.ZSTD_e_flush}).toString().split('\n').slice(1,-1)
const selected=rows.filter(x=>ids.includes(x.split(',',1)[0]))
assert.deepEqual(selected.map(x=>x.slice(0,5)).sort(),ids.sort())
const file='data/sources/challenges.csv',body=selected.join('\n')+'\n'
if(fs.existsSync(file))assert.equal(fs.readFileSync(file,'utf8'),body)
else{
 const path='scripts/verify/published.json',ledger=JSON.parse(fs.readFileSync(path))
 assert.deepEqual(inputs(),ledger.files)
 fs.writeFileSync(file,body,{flag:'wx'})
 ledger.files[file]=digest(body)
 fs.writeFileSync(path,JSON.stringify(ledger,null,2)+'\n')
}
console.log('PASS nine Lichess records from pinned December archive')
