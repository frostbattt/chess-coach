const {chromium}=require('playwright'),assert=require('node:assert/strict'),{Chess}=require('chess.js')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:940},deviceScaleFactor:.75})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{
  window.hits=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){window.hits.push(this.buffer.length);return start.apply(this,args)}
 })
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const square=async sq=>p.locator('[data-square="'+sq+'"]').click()
 const practice=()=>p.locator('nav').getByText('Practice').click()
 const moves=new Chess()
 moves.loadPgn(require('../content/openings/italian/opening-lines.json')[0].pgn)
 const white=moves.history({verbose:true}).filter(m=>m.color==='w')
 const play=async m=>{await p.locator('[data-square="'+m.from+'"][aria-disabled=false]').waitFor();await square(m.from);await square(m.to)}
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true);await p.reload()
 await practice()
 await p.screenshot({path:'artifacts/screens/roadmap.png'})
 for(const r of ['move1','move2','move3','capture1','capture2','capture3']){
  const n=await p.evaluate(async r=>{const data=await (await fetch('/sounds/'+r+'.wav')).arrayBuffer();return (await new OfflineAudioContext(1,1,44100).decodeAudioData(data)).length},r)
  assert(n>=11025)
 }
 await click('Start guided line');await play(white[0]);await p.locator('.reply').waitFor()
 await p.reload();await practice();await click('Resume line')
 for(const m of white.slice(1))await play(m)
 await click('Play from memory')
 for(const m of white)await play(m)
 await click('Continue roadmap')
 await p.getByText('1 / '+require('../scripts/catalog.cjs').routes.length+' recalled',{exact:true}).waitFor()
 assert((await p.evaluate(()=>window.hits)).includes(11025))
 assert((await p.locator('.guide>div').first().innerText()).includes('Two Knights'))
 await p.setViewportSize({width:360,height:740})
 await p.screenshot({path:'artifacts/screens/roadmap-mobile.png'})
 const stages=require('../content/openings/stages.ts').stages
 assert.equal(await p.locator('.stages button').count(),stages.length)
 for(let i=0;i<stages.length;i++){
  await p.locator('.opening-picker summary').click()
  await p.locator('.stages button').nth(i).click()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 for(const stage of stages.slice(8)){
  await p.locator('.opening-picker summary').click()
  await click('Stage '+(stages.indexOf(stage)+1)+' · '+stage.name)
  await click('Start guided line')
  const black=[54,57,60,65].includes(stage.ids[0]) // Defense lines start with an automatic White move.
  if(black)await p.locator('.reply').waitFor()
  await p.getByText(black?'Black to move':'White to move',{exact:false}).first().waitFor()
  await click('Roadmap')
  await p.locator('.stage-heading').getByText(stage.name,{exact:false}).or(p.locator('.stage-heading').filter({hasText:stage.name})).first().waitFor()
 }
 await p.locator('.opening-picker summary').click()
 await p.locator('.stages button').first().click()
 await p.locator('.stage-list button').nth(2).click()
 await p.locator('.reply').waitFor()
 await p.getByText('Black to move',{exact:false}).first().waitFor()
 await click('Roadmap')
 await p.reload();await practice()
 await p.getByText('1 / '+require('../scripts/catalog.cjs').routes.length+' recalled',{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS offline samples, guided, resume, recall, next, stage selection, automatic Black orientation, mobile width and persistence')
 }finally{await b.close()}
})()
