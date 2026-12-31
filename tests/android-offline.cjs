const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=process.argv[2]
const url='https://appassets.androidplatform.net/'
const types={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',wasm:'application/wasm',webmanifest:'application/manifest+json',wav:'audio/wav'}
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const c=await b.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,serviceWorkers:'block'})
  const errors=[]
  await c.route('**/*',async r=>{
   const u=r.request().url(),f=new URL(u).pathname.slice(1)||'index.html'
   if(!u.startsWith(url)||!fs.existsSync(path.join(root,f))){errors.push(u);return r.abort()}
   await r.fulfill({path:path.join(root,f),contentType:types[path.extname(f).slice(1)]||'application/octet-stream'})
  })
  let p=await c.newPage()
  p.setDefaultTimeout(6000)
  await p.goto(url)
  await p.getByRole('button',{name:'Quick settings'}).tap()
  await p.getByRole('button',{name:'Ocean',exact:true}).tap()
  await p.locator('#language').selectOption('pt')
  await p.getByRole('button',{name:'Fechar',exact:true}).tap()
  await p.reload()
  await p.locator('.app[data-board="Ocean"]').waitFor()
  await p.getByRole('button',{name:'Continuar o treino'}).tap()
  await p.locator('[data-square="c3"]').tap()
  await p.locator('nav').getByText('Jogar').tap()
  await p.getByLabel('Abrir PGN').setInputFiles('tests/fixtures/short-game.pgn')
  await p.getByRole('button',{name:'Analisar partida'}).tap()
  await p.locator('.game .notes').waitFor({timeout:60000})
  await p.getByRole('button',{name:'Lance melhor'}).tap()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('PASS Android origin without server, asset loads, touch, settings, offline PGN')
 }finally{await b.close()}
})()
