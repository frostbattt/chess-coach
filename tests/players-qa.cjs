const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1160,height:940}})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(String(e)))
 p.on('dialog',async d=>{if(d.type()==='alert')errors.push(d.message());await d.accept()})
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true);await p.reload()
 await click('Progress');await click('Edit name')
 await p.getByLabel('Display name').fill('First player');await click('Save')
 await click('Switch or add player');await p.getByLabel('New player name').fill('Second player')
 await Promise.all([p.waitForEvent('load'),click('Create player')])
 await click('Progress');await p.getByText('Second player',{exact:true}).waitFor()
 await click('Switch or add player')
 await Promise.all([p.waitForEvent('load'),p.locator('.local-players .lesson').filter({hasText:'First player'}).click()])
 await click('Progress');await p.getByText('First player',{exact:true}).waitFor()
 const data={version:2,progress:{xp:80,lastDay:'',completed:[],streak:1,freeze:1,displayName:'Backup',dark:false,minutes:20,attempts:[],due:{},current:''}}
 await Promise.all([p.waitForEvent('load'),p.locator('.local-players input[type=file]').setInputFiles({name:'training.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})])
 await p.locator('.stats').getByText('80 XP').waitFor()
 await click('Progress');await click('Switch or add player')
 await p.locator('.local-players .lesson').nth(2).waitFor()
 assert.equal(await p.locator('.local-players .lesson').count(),3)
 await p.setViewportSize({width:360,height:740})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS profile name, local switching, import as separate player, offline persistence and 360px')
 }finally{await b.close()}
})()

