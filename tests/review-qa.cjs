const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage()
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const toggle=name=>p.getByRole('switch',{name}).click()
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',req=>{if(req.method()==='POST'&&req.postData().includes('['))errors.push('headers sent')})
 p.setDefaultTimeout(5000)
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await click('Quick settings')
 await click('Ocean');await toggle('Coordinates');await toggle('Legal move indicators');await toggle('Dark mode');await click('Close')
 await p.reload();await p.locator('.app.dark[data-board="Ocean"][data-legal=false][data-coordinates=false]').waitFor()
 await click('Continue training')
 assert.equal(await p.locator('.board-file').first().isVisible(),false)
 await p.locator('[data-square="c3"]').click()
 assert.equal(await p.locator('.board-dot').first().isVisible(),false)
 console.log('PASS settings reload')
 await p.locator('nav').getByText('Play').click()
 await p.locator('textarea').fill('bad game');await click('Review game');await p.getByRole('alert').waitFor()
 for(const game of ['tests/fixtures/short-game.pgn','tests/fixtures/test-game.pgn']){
 await p.getByLabel('Open PGN').setInputFiles(game)
 if(game==='tests/fixtures/test-game.pgn')await click('Black')
 await click('Review game')
 await p.locator('.game .notes,.game [role=alert]').first().waitFor({timeout:180000})
 console.log((await p.locator('.game').innerText()).slice(0,630))
 await click('Better move');await click('Their reply')
 await p.setViewportSize({width:360,height:740})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.locator('.game .notes button').click()
 await p.locator('.study .notes details').waitFor()
 await p.locator('nav').getByText('Play').click();await click('New game')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

