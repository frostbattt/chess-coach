const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {positions}=require('../scripts/catalog.cjs')
const mates=positions.filter(p=>/\bmateIn[1-4]\b/.test(p.themes))
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
  const c=await b.newContext({viewport:{width:360,height:740}})
  const p=await c.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.setDefaultTimeout(6000)
  const click=name=>p.getByRole('button',{name,exact:true}).click()
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const open=async()=>{await click('Practice');await click('Checkmate')}
  await p.goto('http://127.0.0.1:'+process.env.COACH_QA_PORT+'/')
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  await c.setOffline(true);await p.reload();await open()
  for(let n=1;n<=4;n++){
   const group=mates.filter(x=>x.themes.includes('mateIn'+n)).sort((a,b)=>a.rating-b.rating)
   await click('Mate in '+n)
   await fits()
   const start=p.locator('.mate-picker [data-drill]')
   assert.equal(await start.getAttribute('data-drill'),group[0].id)
   await click('Next puzzle')
   assert.equal(await start.getAttribute('data-drill'),group[1].id)
   await click('Previous puzzle')
   if(n===4)await p.screenshot({path:'artifacts/screens/checkmate.png'})
   for(const x of group){
    await click('Mate in '+n)
    assert.equal(await start.getAttribute('data-drill'),x.id)
    await start.click()
    await p.getByText('Find the forced checkmate',{exact:true}).waitFor()
    if(x===group[0]){
     await click('Get a hint');await click('Show the move')
     await p.locator('.board-arrow').waitFor()
     await fits()
    }
    for(let i=0;i<x.moves.length;i+=2){
     // Phase QA plays the source line. Here exercise the other rook mate.
     const alternate=x.id==='0GAbv'&&i===x.moves.length-1
     if(alternate)assert.equal(x.moves[i].lan,'d6d7')
     const u=alternate?'g7d7':x.moves[i].lan
     if(n===4&&x===group[0]&&i===2){
      await p.reload();await open();await click('Mate in 4');await start.click()
     }
     await p.locator('[data-square="'+u.slice(0,2)+'"][aria-disabled=false]').click()
     await p.locator('[data-square="'+u.slice(2,4)+'"]').click()
     if(u.length===5)await click('Promote to '+({q:'queen',r:'rook',b:'bishop',n:'knight'})[u[4]])
    }
    await p.getByText('Checkmate!',{exact:true}).waitFor()
    await click('Checkmate')
   }
  }
  await p.reload();await open()
  await p.locator('.badge').filter({hasText:mates.length+' / '+mates.length+' solved'}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS '+mates.length+' offline mates, navigation, hints, mobile, resume and saved completions')
 }finally{await b.close()}
})()
