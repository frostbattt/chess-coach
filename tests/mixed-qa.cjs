const {chromium}=require('playwright'),{Chess}=require('chess.js'),assert=require('node:assert/strict')

;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:840},deviceScaleFactor:.65})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true);await p.reload()
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const move=async (a,b)=>{for(const s of [a,b])await p.locator('[data-square="'+s+'"]').click()}
 await click('Practice');await p.locator('.course-picker summary').click();await p.locator('.course-link').nth(2).click()
 await click('Black')
 const outcomes=[]
 for(const n of [0.01,.5,.99]){
  await p.evaluate(n=>Math.random=()=>n,n)
  await click('Mixed practice')
  await p.locator('.reply').waitFor()
  await move('c7','c6')
  await p.locator('.reply').filter({hasText:'2.d4'}).waitFor()
  await move('d7','d5')
  const result=await p.locator('.reply b').filter({hasText:'3.'}).innerText()
  outcomes.push(result)
  await click('Variation tree')
 }
 assert.equal(new Set(outcomes).size,3)
 console.log('PASS offline mixed responses at default timing',outcomes)
 }finally{await b.close()}
})()
