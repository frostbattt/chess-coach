const {chromium}=require('playwright'),{Chess}=require('chess.js'),assert=require('node:assert/strict')
const {routes}=require('../scripts/catalog.cjs')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:840},deviceScaleFactor:.65})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.addInitScript(()=>{
  window.hits=0;window.impacts=[]
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){window.hits++;window.impacts.push([this.buffer.duration,Math.max(...this.buffer.getChannelData(0).map(Math.abs))]);return play.apply(this,args)}
  const timer=window.setTimeout
  window.setTimeout=(f,delay,...args)=>timer(f,delay===650?50:delay,...args)
 })
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const square=async sq=>p.locator('[data-square="'+sq+'"]').evaluate(b=>b.click())
 const move=async m=>{await square(m.from);await square(m.to)}
 const enter=async i=>{await p.locator('nav').getByText('Practice').click();await p.locator('.course-picker summary').click();await p.locator('.course-link').nth(i).click()}
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true)
 await p.reload()
 await click('Quick settings');await click('Coast');await click('Walnut');await click('Close')
 await p.reload()
 await p.locator('.app[data-theme=Coast][data-board=Walnut]').waitFor()
 for(const side of ['White','Black']){
 for(const [i,r] of routes.entries()){
  const c=new Chess();c.loadPgn(r.pgn)
  const moves=c.history({verbose:true})
  const course=require('../content/openings/courses.ts').courses.findIndex(c=>c.indexes.includes(i))
  await enter(course)
  await click(side)
  await p.locator('.tree .lesson').filter({has:p.getByText(r.title,{exact:true})}).click()
  for(const [j,m] of moves.entries()){
   if(m.color!==side[0].toLowerCase())continue
   await p.locator('.notes h2').filter({hasText:m.from+' → '+m.to}).waitFor()
   if(!i&&j===2){await p.reload();await enter(course);await click('Resume line')}
   if(i===14&&j===3)await p.screenshot({path:'artifacts/screens/caro-board.png'})
   await move(m)
  }
  await p.getByText('Line complete',{exact:true}).waitFor()
  console.log(side,r.title)
 }
 }
 assert(await p.evaluate(()=>window.hits>0))
 await enter(5);await click('White');await click('Recall this line')
 await p.evaluate(()=>window.impacts=[])
 await move({from:'e2',to:'e4'})
 assert.equal(await p.evaluate(()=>window.impacts.length),0)
 await move({from:'g2',to:'g4'})
 const sounds=await p.evaluate(()=>window.impacts)
 assert.equal(sounds.length,2)
 assert(sounds.every(([t,a])=>t>=.23&&t<.231&&a>.1&&a<.2))
 await move({from:'d2',to:'d4'})
 await p.locator('.reply').waitFor()
 assert.equal(await p.evaluate(()=>window.impacts.length),4)
 console.log('PASS recall double tap, good alternative silent, normal reply sound')
 await click('Quick settings');await p.getByRole('switch',{name:'Move sounds'}).click();await click('Close')
 await p.reload();await enter(5);await click('White');await click('Recall this line')
 await move({from:'g2',to:'g4'})
 assert.equal(await p.evaluate(()=>window.hits),0)
 await enter(2);await click('Black');await click('Mixed practice')
 await p.locator('.reply').waitFor()
 await move({from:'c7',to:'c6'})
 await p.locator('.reply').filter({hasText:'2.d4'}).waitFor()
 await move({from:'d7',to:'d5'})
 await p.locator('.reply').filter({hasText:/3\.(e5|exd5|Nd2)/}).waitFor()
 assert.equal(await p.evaluate(()=>window.hits),0)
 await p.setViewportSize({width:360,height:740})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS offline, both sides, restart, mixed, sound, mute, mobile')
 }finally{await b.close()}
})()
