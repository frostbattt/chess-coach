(async()=>{
 const db=await new Promise((ok,no)=>{
  const req=indexedDB.open('chess-coach',1)
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(req.error)
 })
 const profiles=await new Promise((ok,no)=>{
  const req=db.transaction('profiles','readonly').objectStore('profiles').getAll()
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(req.error)
 })
 db.close()
 if(!profiles.length)throw Error('Missing local profiles')
 const bytes=new TextEncoder().encode(JSON.stringify([localStorage.getItem('coach-player'),profiles]))
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const digest=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 window.testResult='STATE '+profiles.length+' '+digest
})().catch(e=>window.testResult='FAIL '+e.message)
