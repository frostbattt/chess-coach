const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {positions,paths,quizzes,notes}=require('../scripts/catalog.cjs')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const ctx=await b.newContext({viewport:{width:1280,height:940},deviceScaleFactor:.75})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(String(e)))
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const square=async sq=>p.locator('[data-square="'+sq+'"]').click()
 const move=async m=>{
  await p.locator('[data-square="'+m.lan.slice(0,2)+'"][aria-disabled=false]').waitFor()
  await square(m.lan.slice(0,2));await square(m.lan.slice(2,4))
  if(m.lan.length===5)await click('Promote to '+({q:'queen',r:'rook',n:'knight',b:'bishop'})[m.lan[4]])
 }
 const practice=()=>p.locator('nav').getByText('Practice').click()
 const open=async i=>{
  const id=positions[i].id,mid=paths.middlegame.some(s=>s.ids.includes(id))
  await practice();await click(mid?'Middlegame':'Endgame')
  const stages=paths[mid?'middlegame':'endgame']
  const k=stages.findIndex(s=>s.ids.includes(id))
  const picker=p.locator('.phase .stages button')
  await p.locator('.phase .guide .primary').waitFor()
  assert.equal(await picker.first().isVisible(),false)
  assert.equal(await p.locator('.phase .map-progress span').count(),stages.length)
  if(i===0)await p.screenshot({path:'artifacts/screens/phase-map.png'})
  await p.locator('.phase-map summary').click()
  assert.equal(await picker.count(),stages.length)
  if(p.viewportSize().width===360)assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await picker.nth(k).click()
  assert.equal(await picker.first().isVisible(),false)
  await p.locator('[data-drill="'+id+'"]').click()
 }
 await p.addInitScript(()=>{const t=window.setTimeout;window.setTimeout=(fn,d,...a)=>t(fn,d===720?75:d,...a)})
 await p.goto(('http://127.0.0.1:'+(Number(process.env.COACH_QA_PORT)||4173)+'/'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await ctx.setOffline(true);await p.reload()
 for(const [i,x] of positions.entries()){
   await open(i)
   if(quizzes[x.id]){
    const q=quizzes[x.id]
    await p.locator('.plan-quiz').waitFor()
    if(i===36||i===42){
     await p.setViewportSize({width:360,height:740})
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     await click(q.trap)
     await p.reload();await open(i)
     await p.locator('.plan-quiz .hint').waitFor()
     await p.setViewportSize({width:1280,height:940})
    }
    await click(q.answer)
    if(i===36){await p.reload();await open(i)}
    await p.getByText('Review the idea',{exact:true}).waitFor()
   }
   if(x.id==='0julM'){
    await move({lan:'c3d4'})
    await p.getByText(/allows a draw with best play/).waitFor()
    await move({lan:'b2a2'})
    await p.getByText(/gives your opponent a win/).waitFor()
   }
   if(i===0||i===6){
    await click('Free play from start')
    await move(x.moves[0])
    await p.locator('.phase .notation span').nth(1).waitFor()
    await p.reload();await open(i)
    await click('Take back')
    assert.equal(await p.locator('.phase .notation span').count(),0)
    await click('Return to puzzle')
    await click('Get a hint');await click('Show the move')
    await p.locator('.board-arrow').waitFor()
   }
   for(let j=0;j<x.moves.length;j+=2){
    if(i===0&&j===2){await p.reload();await open(i)}
    if(i===6&&j===2){await p.locator('.reply').waitFor();await p.screenshot({path:'artifacts/screens/endgame-preview.png'})}
    await move(x.moves[j])
   }
   await p.getByText('Line complete',{exact:true}).waitFor()
   if(i===0||i===42||['0eeZ4','0AEXb'].includes(x.id)){
    await click('Replay from memory')
    assert.equal(await p.getByText('Get a hint').count(),0)
    for(let j=0;j<x.moves.length;j+=2)await move({lan:x.moves[j].lan.replace(/q$/,'r')})
    await p.getByText('Recalled without hints.').waitFor()
    if(i!==0&&i!==42){
     await p.reload();await open(i)
     assert.match(await p.locator('.notation span').last().innerText(),/=R#/)
    }
   }
   if(notes[x.id].tablebase||require('../content/trainers/technique/tablebase.json')[x.setup.after])await p.getByText(/Only move that keeps the win/).waitFor()
   if(x.id==='05ya7'){
    await click('Next position')
    await p.getByText(quizzes['0E0b2'].question,{exact:true}).waitFor()
   }
   console.log('PASS',x.id)
   if(i===6){
    await click('Play on from here')
    await p.locator('.phase .notation span').nth(3).waitFor()
    await click('Return to puzzle')
   }
 }
 await p.setViewportSize({width:360,height:740})
 for(const i of [0,6]){
  await open(i)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click(i===0?'Middlegame':'Endgame')
  const total=(i===0?paths.middlegame:paths.endgame).flatMap(s=>s.ids).length
  await p.getByText(total+' / '+total+' solved').waitFor()
  const count=(i===0?paths.middlegame:paths.endgame).length
  await p.getByText(count+' / '+count+' stages complete',{exact:true}).waitFor()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('PASS offline engine both phases, persistence, takeback, hints, play on, mobile and all drills')
 }catch(e){console.error((await pSafe()).slice(-400));throw e}
 finally{await b.close()}
 async function pSafe(){return b.contexts()[0].pages()[0].locator('body').innerText()}
})()
