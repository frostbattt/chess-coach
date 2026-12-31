const fs=require('fs'),z=require('zlib'),assert=require('assert/strict')
const {digest,inputs}=require('./common.cjs')
const groups={
 chase:'01Vrb 0156a 01Gjl 0HYrn 0GAbv 0JYM9',
 space:'05nKb 01Lo7 01xk5 0Rnfw 0Ui2q 0ewtL',
 forks:'00BNd 003r5 00BJm',
 finish:'00O9a 00BrZ 016rF 042fY 01oPU 08QBB',
 study:'0s1Fp 0qWib 02Yx1 01gA2 0idSV 11wtA 00HEh 00M92 00Sz9',
 challenges:'00NHK 007en 01B5q 09Ouj 0GiLf 062e9 00BM8 02nYL 05nh4',
 techniqueplay:'03jgY 03mei 01OYe 0k3Au 12Ory 0qUPV'
}
const group=process.argv[2]?.replace(/^--/,'')??'challenges'
assert(Object.hasOwn(groups,group),'Unknown source group')
const ids=groups[group].split(' ')
const raw=fs.readFileSync('artifacts/rook-large.zst')
assert.equal(digest(raw),'6db27f05dd42b37d61b9b4d4f945f2c9fe4cd857b5faa2f9b5a870a6bb7b585e')
const rows=z.zstdDecompressSync(raw.subarray(12),{finishFlush:z.constants.ZSTD_e_flush}).toString().split('\n').slice(1,-1)
const selected=rows.filter(x=>ids.includes(x.split(',',1)[0]))
assert.deepEqual(selected.map(x=>x.slice(0,5)).sort(),ids.sort())
const file='data/sources/'+group+'.csv',body=selected.join('\n')+'\n'
if(fs.existsSync(file))assert.equal(fs.readFileSync(file,'utf8'),body)
else{
 const path='scripts/verify/published.json',ledger=JSON.parse(fs.readFileSync(path))
 assert.deepEqual(inputs(),ledger.files)
 fs.writeFileSync(file,body,{flag:'wx'})
 ledger.files[file]=digest(body)
 fs.writeFileSync(path,JSON.stringify(ledger,null,2)+'\n')
}
console.log('PASS '+ids.length+' Lichess records from pinned December archive')
