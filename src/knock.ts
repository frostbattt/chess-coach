let context:AudioContext|undefined
export function prepareAudio(){
 try{
  context??=new AudioContext()
  if(context.state==='suspended')void context.resume().catch(()=>{})
 }catch{/* Play remains available without Web Audio. */}
}

// A felted impact excites a few short, irregular resonances of a wooden board.
// A different noise impulse for each strike keeps repeated taps from sounding identical.
function strike(ctx:AudioContext,delay:number,scale:number,level:number){
 const rate=ctx.sampleRate
 const buffer=ctx.createBuffer(1,Math.ceil(rate*(.23)),rate)
 const out=buffer.getChannelData(0)
 const pitch=scale*(.95+.1*Math.random())
 const modes=[[198,.65,27],[307,.44,33],[481,.2,48]]
  .map(([hz,gain,decay])=>{
    const radius=Math.exp(-decay/rate)
    return {a:2*radius*Math.cos(2*Math.PI*hz*pitch/rate),b:radius*radius,gain:gain*hz/rate,x:0,y:0}
  })
 let filtered=0,peak=.00001
 const smooth=1-Math.exp(-2*Math.PI*(650)/rate)
 for(let i=0;i<out.length;i++){
  const t=i/rate
  filtered+=smooth*(Math.random()*2-1-filtered)
  const contact=filtered*(1-Math.exp(-t*(400)))*Math.exp(-t*(105))
  let value=contact*.28
  for(const mode of modes){
   const next=contact+mode.a*mode.x-mode.b*mode.y
   mode.y=mode.x;mode.x=next;value+=mode.gain*next
  }
  out[i]=value*Math.min(1,(out.length-i)/(.012*rate))
  peak=Math.max(peak,Math.abs(out[i]))
 }
 for(let i=0;i<out.length;i++)out[i]*=level/peak
 const impact=ctx.createBufferSource()
 impact.buffer=buffer
 impact.connect(ctx.destination)
 impact.start(ctx.currentTime+delay)
}
// Decode while the board loads. Only a user gesture opens the output device.
function preload(){
 try{
  const decoder=new OfflineAudioContext(1,1,44100)
  return ['move','capture'].map(kind=>[1,2,3].map(async n=>{
   try{
    const response=await fetch('/sounds/'+kind+n+'.wav')
    if(response.ok)return await decoder.decodeAudioData(await response.arrayBuffer())
   }catch{/* Missing samples leave the board playable. */}
  }))
 }catch{return []}
}
const samples=preload()
const next=[0,0]
export function knock(capture=false){
 prepareAudio()
 const ctx=context
 const kind=capture?1:0
 const bank=samples[kind]
 if(!ctx||!bank)return
 const sample=bank[next[kind]]
 next[kind]=(next[kind]+1)%bank.length
 const started=performance.now()
 void sample.then(buffer=>{
  if(performance.now()-started>300)return
  if(!buffer){if(capture)strike(ctx,0,1.3,.12);strike(ctx,capture?.07:0,1,.21);return}
  const source=ctx.createBufferSource()
  source.buffer=buffer
  source.connect(ctx.destination)
  source.start()
 })
}
export function retrySound(){
 prepareAudio()
 if(!context)return
 // A quiet pair of descending, padded taps instead of a buzzer.
 strike(context,0,1.2,.17)
 strike(context,.115,.81,.13)
}
