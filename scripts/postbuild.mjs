import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const read = file => readFileSync(file,'utf8')
const notices = ['react','react-dom','scheduler','lucide-react','chess.js'].map(name=>{
  const dir='node_modules/'+name+'/'
  return name+' '+JSON.parse(read(dir+'package.json')).version+'\n'+read(dir+'LICENSE')
})
notices.push(read('dist/sounds/SOURCE.txt'))
notices.push(read('dist/pieces/SOURCE.txt')+'\n'+read('dist/pieces/LICENSE'))
writeFileSync('dist/notices.txt',notices.join('\n\n'))
const files=readdirSync('dist',{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()).map(f=>('/'+f.parentPath+'/'+f.name).replaceAll('\\','/').slice(5))
  .filter(path=>path!='/sw.js').sort()
const hash=createHash('sha256')
for (const path of files) hash.update(path).update(readFileSync('dist'+path))
const prefix='chess-coach-'
writeFileSync('dist/sw.js',`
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

