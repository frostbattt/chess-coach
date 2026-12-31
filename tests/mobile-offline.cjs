const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root='artifacts/mobile/site'
const files=new Set(fs.readdirSync(root,{recursive:true}).map(s=>s.replaceAll('\\','/')))
const server=http.createServer((req,res)=>{
 const f=req.url==='/'?'index.html':req.url.slice(1)
 if(!files.has(f)||!fs.statSync(root+'/'+f).isFile())return res.writeHead(404).end()
 const types={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',wasm:'application/wasm',webmanifest:'application/manifest+json',wav:'audio/wav'}
 res.writeHead(200,{'Content-Type':types[path.extname(f).slice(1)]||'text/plain'})
 fs.createReadStream(root+'/'+f).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 const url='http://127.0.0.1:'+server.address().port+'/'
 browser=await chromium.launch({channel:'msedge'})
 const c=await browser.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true})
 const errors=[]
 c.on('request',r=>{if(r.method()==='POST'||!r.url().startsWith(url)&&r.url().startsWith('http'))errors.push(r.url())})
 let p=await c.newPage()
 await p.goto(url)
 await p.getByText('Ready offline',{exact:true}).waitFor()
 await p.getByRole('button',{name:'Quick settings'}).tap()
 await p.getByRole('button',{name:'Ocean',exact:true}).tap()
 await p.getByRole('button',{name:'Close',exact:true}).tap()
 await p.close()
 await c.setOffline(true)
 server.close()
 p=await c.newPage()
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(url)
 await p.locator('.app[data-board="Ocean"]').waitFor()
 await p.getByText('Ready offline',{exact:true}).waitFor()
 await p.locator('nav').getByText('Play').tap()
 await p.getByLabel('Open PGN').setInputFiles('tests/fixtures/short-game.pgn')
 await p.getByRole('button',{name:'Review game'}).tap()
 await p.locator('.game .notes').waitFor({timeout:60000})
 await p.getByRole('button',{name:'Better move'}).tap()
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS 360px touch, offline cold page, settings, Stockfish PGN and no external requests')
 }finally{server.close();await browser?.close()}
})
