const {chromium}=require('playwright'),assert=require('node:assert/strict')
const positions=require('../content/decisions/positions.json')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:940},deviceScaleFactor:.7})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(String(e)))
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const move=async lan=>{for(const s of [lan.slice(0,2),lan.slice(2,4)])await p.locator('[data-square="'+s+'"]').click()}
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true);await p.reload()
 await click('Enter fullscreen');await click('Exit fullscreen')
 await click('Practice');await click('Best move')
 for(const [i,x] of positions.entries()){
  if(i===0){
   await move('a1b1')
   await p.getByRole('alert').waitFor()
  }
  await move(x.choices[1].lan)
  await p.getByText('Good move · '+x.choices[1].san,{exact:true}).waitFor()
  await click('Find the best move')
  await move(x.choices[0].lan)
  await p.getByText('Best move · '+x.choices[0].san,{exact:true}).waitFor()
  await p.locator('.candidate').last().click()
  if(i===0)await p.screenshot({path:'artifacts/screens/decision.png'})
  if(i===4){
   await p.setViewportSize({width:360,height:740})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  if(i<5)await click('Next position')
 }
 await click('Finish practice');await p.reload()
 await p.setViewportSize({width:1280,height:940})
 await click('Practice');await click('Best move')
 await p.getByText('6 / 6 best moves found').waitFor()
 await click('Compare both moves');await click('Retry position')
 await move(positions[0].choices[0].lan)
 await p.getByText('72 XP',{exact:true}).waitFor()
 await click('Progress')
 await p.getByText('6 / 6 top moves').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS offline fullscreen, 6 runner-up and 6 top moves, wrong move, comparison, first-time XP, mobile and persisted results')
 }finally{await b.close()}
})()
