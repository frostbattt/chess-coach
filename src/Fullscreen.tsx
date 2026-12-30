import {useEffect,useState} from 'react'
import {Maximize,Minimize} from 'lucide-react'

type WebView = EventTarget & {postMessage(message:string):void}
const desktop = location.origin==='https://coach.invalid'
  ? (window as Window & {chrome?:{webview?:WebView}}).chrome?.webview
  : undefined

export default function Fullscreen(){
  const [active,setActive]=useState(Boolean(document.fullscreenElement))
  useEffect(()=>{
    if(desktop){
      const receive=(event:Event)=>{
        const {data}=event as MessageEvent
        if(data==='fullscreen:on'||data==='fullscreen:off')setActive(data==='fullscreen:on')
      }
      const escape=(event:KeyboardEvent)=>{
        if(event.key==='Escape')desktop.postMessage('fullscreen:exit')
      }
      desktop.addEventListener('message',receive)
      desktop.postMessage('fullscreen:query')
      window.addEventListener('keydown',escape,true)
      return ()=>{
        desktop.removeEventListener('message',receive)
        window.removeEventListener('keydown',escape,true)
      }
    }
    const sync=()=>setActive(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange',sync)
    return ()=>document.removeEventListener('fullscreenchange',sync)
  },[])

  if(!desktop&&!document.fullscreenEnabled)return null
  const toggle=async()=>{
    if(desktop)return desktop.postMessage('fullscreen:toggle')
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{setActive(Boolean(document.fullscreenElement))}
  }
  const label=active?'Exit fullscreen':'Enter fullscreen'
  return <button type="button" className="icon" aria-label={label}
    title={desktop?label+' (F11)':label} onClick={toggle}>
    {active?<Minimize/>:<Maximize/>}
  </button>
}
