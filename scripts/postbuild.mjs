import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=process.argv.includes('--mobile')?'artifacts/mobile/site':'dist'
const read = file => readFileSync(file,'utf8')
const notices = ['react','react-dom','scheduler','lucide-react','chess.js'].map(name=>{
  const dir='node_modules/'+name+'/'
  return name+' '+JSON.parse(read(dir+'package.json')).version+'\n'+read(dir+'LICENSE')
})
notices.push(read(root+'/sounds/SOURCE.txt'))
notices.push(read(root+'/pieces/SOURCE.txt')+'\n'+read(root+'/pieces/LICENSE'))
writeFileSync(root+'/notices.txt',notices.join('\n\n'))
if(process.argv.includes('--mobile')){
  const {mkdirSync,copyFileSync}=await import('node:fs')
  mkdirSync(root+'/engine',{recursive:true})
  for(const ext of ['js','wasm']){
    const file='stockfish-19-lite-single.'+ext
    copyFileSync('node_modules/stockfish/bin/'+file,root+'/engine/'+file)
  }
  writeFileSync(root+'/index.html',read(root+'/index.html').replace('</head>','<link rel="apple-touch-icon" href="/icon-192.png"></head>'))
  writeFileSync(root+'/notices.txt',read(root+'/notices.txt')+'\nStockfish 19 Lite single-threaded. GPLv3 and corresponding source in /licenses/.\n'+read('node_modules/stockfish/Copying.txt'))
}
const files=readdirSync(root,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()).map(f=>('/'+f.parentPath+'/'+f.name).replaceAll('\\','/').slice(root.length+1))
  .filter(path=>path!='/sw.js').sort()
const hash=createHash('sha256')
for (const path of files) hash.update(path).update(readFileSync(root+path))
const prefix='chess-coach-'
writeFileSync(root+'/sw.js',`
const cacheName='${prefix}${hash.digest('hex')}'
const assets=${JSON.stringify(files)}
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
    assets.map(path=>new Request(path,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith('${prefix}') && key!==cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==self.location.origin) return
  const path=url.pathname==='/'?'/index.html':url.pathname
  if(assets.includes(path)) event.respondWith(caches.open(cacheName)
    .then(cache=>cache.match(path)).then(hit=>hit||fetch(event.request)))
})
`)

