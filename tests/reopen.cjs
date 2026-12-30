const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict')
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'coach-reopen-'))
async function test(){
 for(const stage of [1,2]){
 const browser=await chromium.launchPersistentContext(profile,{channel:'msedge',headless:true})
 try{
 const p=browser.pages()[0]
 p.setDefaultTimeout(5000)
 if(stage===2){await p.clock.setFixedTime(new Date(Date.now()+11*60000));await browser.setOffline(true)}
 await p.goto('http://127.0.0.1:4173/')
 const click=s=>p.getByRole('button',{name:s,exact:true}).click()
 const sq=s=>p.locator('[data-square="'+s+'"]').click()
 if(stage===1){
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await click('Continue training')
  await sq('b2');await sq('b3');await sq('c3');await sq('e1')
  await click('Next exercise')
  await p.waitForTimeout(300)
 }else{
  await p.getByText('4 XP',{exact:true}).waitFor()
  await click('Start review')
  await sq('c3');await sq('e1');await click('Finish session')
  await click('Learn')
  assert.equal(await p.getByText('Start review').count(),0)
  await p.getByText('Your next review is scheduled.').waitFor()
  console.log('PASS full browser restart, offline progress, simulated +11 minutes, due review and reschedule')
 }
 }finally{await browser.close()}
 }
}
test().catch(error=>{console.error(error);process.exitCode=1})
