const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
let host='127.0.0.1:4173'
let url='http://'+host+'/'
const root=fs.realpathSync(path.join(__dirname,'dist'))
const types={'.wav':'audio/wav','.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.wasm':'application/wasm'}
function openCoach(){
  console.log('Chess Coach at '+url)
  if(process.argv.includes('--open')) require('node:child_process').execFile('cmd.exe',['/d','/c','start','',url])
}
const server=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control','no-cache')
  if(req.url==='/review' && req.method==='POST'){
    if(req.headers.host!==host || req.headers.origin!=='http://'+host ||
      !/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return res.writeHead(403).end()
    return require('./analysis.cjs')(req,res)
  }
  if(req.headers.host!==host || !['HEAD','GET'].includes(req.method)) return res.writeHead(403).end()
  try{
    const route=decodeURIComponent(req.url.split('?')[0])
    if(!/^\/[a-zA-Z0-9._ /-]*$/.test(route)||route.includes('..')) throw Error()
    const file=fs.realpathSync(path.join(root,route==='/'?'index.html':route))
    if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()) throw Error()
    res.setHeader('Content-Type',types[path.extname(file)]||'text/plain; charset=utf-8')
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404).end()}
}).on('error',err=>{
  if(err.code!=='EADDRINUSE') throw err
  fetch(url+'sw.js',{redirect:'error'}).then(async response=>{
    if(await response.text()!==fs.readFileSync(path.join(root,'sw.js'),'utf8')) throw err
    openCoach()
  })
})
if(process.send&&process.argv.includes('--qa')){
 process.once('disconnect',()=>process.exit())
 server.listen(0,'127.0.0.1',()=>{
  const port=server.address().port
  host='127.0.0.1:'+port
  url='http://'+host+'/'
  process.send(port)
 })
}else server.listen(4173,'127.0.0.1',openCoach)

