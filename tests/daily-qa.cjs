const {chromium}=require('playwright'),{Chess}=require('chess.js'),assert=require('node:assert/strict')
const {routes,positions,paths,quizzes}=require('../scripts/catalog.cjs')
const {items}=require('../content/basics/1.json')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:740}})
  const p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const fits=async label=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+' overflows')
  const move=async lan=>{
   await p.locator('[data-square="'+lan.slice(0,2)+'"][aria-disabled=false]').click()
   await p.locator('[data-square="'+lan.slice(2,4)+'"]').click()
   if(lan.length===5)await click('Promote to '+({q:'queen',r:'rook',n:'knight',b:'bishop'})[lan[4]])
  }
  const next=async label=>{
   const button=p.locator('.daily-next')
   await button.waitFor()
   await fits(label)
   await button.click()
  }
  await p.goto('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/')
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await ctx.setOffline(true)
  await p.reload()
  await click('Session settings')
  await click('10 min')
  await click('Close')
  await p.locator('.coach img').first().evaluate(img=>img.decode())
  await fits('Home')
  await p.locator('.daily-card').screenshot({path:'artifacts/screens/daily-home.png'})
  await click('Continue training')
  await p.getByText(items[0].id).first().waitFor()
  await click('Get a hint')
  await move(items[0].reply)
  await next('Basics')

  const game=new Chess()
  game.loadPgn(routes[0].pgn)
  for(const [i,m] of game.history({verbose:true}).entries()){
   if(m.color!=='w')continue
   const cue=p.locator('.notes h2').filter({hasText:m.from+' → '+m.to})
   await cue.waitFor()
   if(i===2){
    await p.reload()
    await click('Continue training')
    await cue.waitFor()
   }
   await move(m.lan)
  }
  await next('Opening')
  for(const phase of ['middlegame','endgame']){
   const id=paths[phase][0].ids[0]
   const drill=positions.find(x=>x.id===id)
   if(quizzes[id])await click(quizzes[id].answer)
   for(let i=0;i<drill.moves.length;i+=2)await move(drill.moves[i].lan)
   await next(phase)
  }
  const complete=p.getByText('Daily path complete').first()
  await complete.waitFor()
  await p.reload()
  await complete.waitFor()
  await fits('Completed path')
  await p.clock.setFixedTime(new Date(Date.now()+86400000))
  await p.reload()
  await p.getByText('Scheduled review',{exact:true}).waitFor()
  await click('Continue training')
  await p.getByText(items[0].id).first().waitFor()
  await move(items[0].reply)
  await next('Review')
  await p.getByText('What comes next?',{exact:true}).waitFor()
  await move(game.history({verbose:true})[0].lan)
  await p.locator('.reply').waitFor()
  await click('Back one move')
  await p.reload()
  await click('Continue training')
  await p.getByText('What comes next?',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS offline mobile daily path, coach image, opening resume and saved completion')
 }finally{await browser.close()}
})()
