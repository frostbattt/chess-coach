(async()=>{
 const verify=CHECK_ONLY
 const incoming=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob('INPUT_DATA'),c=>c.charCodeAt(0))))
 if(incoming.version!==2||!incoming.progress||!Array.isArray(incoming.progress.attempts))throw Error('Invalid original backup')
 if(localStorage.getItem('coach-player'))throw Error('Another profile is active')
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('chess-coach',1)
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(req.error)
 })
 const tx=db.transaction('profiles',verify?'readonly':'readwrite')
 const store=tx.objectStore('profiles')
 const req=store.get('local')
 let outcome='FAIL unexpected state'
 req.onsuccess=()=>{
  if(verify){
   if(JSON.stringify(req.result?.progress)!==JSON.stringify(incoming.progress))outcome='FAIL different stored profile'
   else outcome='OK'
  }else if(req.result)outcome='FAIL existing profile left untouched'
  else {store.add({...incoming,revision:1},'local'); outcome='OK'}
 }
 await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})
 db.close()
 if(outcome!=='OK')throw Error(outcome)
 if(verify){
  const wanted=incoming.progress.xp+' XP'
  for(let i=0;i<100&&!document.querySelector('.stats').innerText.includes(wanted);i++)await new Promise(r=>setTimeout(r,50))
  if(!document.querySelector('.stats').innerText.includes(wanted))throw Error('App did not load expected XP')
 }
 window.testResult='PASS'
})().catch(e=>window.testResult='FAIL '+e.message)
