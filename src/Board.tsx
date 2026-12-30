import { Chess, type Square } from 'chess.js'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import './board.css'

type Props = {
  fen: string
  flip: boolean
  onMove: (uci: string) => void
  animate?: string
  arrow?: string
  highlight?: string
  disabled?: boolean
}
const names = {p:'pawn', n:'knight', b:'bishop', r:'rook', q:'queen', k:'king'}
const squares = Array.from({length:64}, (_,i) => ('abcdefgh'[i%8] + (8-Math.floor(i/8))) as Square)
const reversed = [...squares].reverse()
const pieceUrl = (id:string) => './pieces/'+id+'.svg'

export default function Board(props:Props) {
  return <Position key={props.fen+props.flip+!!props.disabled} {...props}/>
}

function Position({fen, animate, flip, onMove, arrow, highlight, disabled}:Props) {
  const chess = useMemo(() => new Chess(fen), [fen])
  const cells = flip ? reversed : squares
  const [selected, select] = useState<Square>()
  const [focus, setFocus] = useState(0)
  const [promotion, promote] = useState<string>()
  const [drag, setDrag] = useState<{x:number,y:number}>()
  const press = useRef<{id:number, from:Square,x:number,y:number,canDrag:boolean} | undefined>(undefined)
  const board = useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    function slide(from:string,to:string){
      const a=board.current?.querySelector('[data-square="'+from+'"]')
      const b=board.current?.querySelector('[data-square="'+to+'"]')
      const image=b?.querySelector('img')
      if(!a||!b||!image)return
      const start=a.getBoundingClientRect(),end=b.getBoundingClientRect()
      image.animate([{transform:'translate('+(start.x-end.x)+'px,'+(start.y-end.y)+'px)',zIndex:3},{transform:'translate(0,0)',zIndex:3}],{duration:225,easing:'ease-out'})
    }
    const from=animate.slice(0,2),to=animate.slice(2,4)
    slide(from,to)
    if(from[0]==='e'&&to[0]==='g'&&chess.get(to as Square)?.type==='k')slide('h'+to[1],'f'+to[1])
  },[animate,chess])
  const moves = useMemo(() => selected ? chess.moves({square:selected,verbose:true}) : [],[selected,chess])
  const focusAt = (index:number) => board.current?.querySelectorAll('button')[index]?.focus({preventScroll:true})
  function activate(square:Square) {
    if (disabled || promotion) return
    const move = moves.find(m=>m.to===square)
    if (move) {
      if (move.promotion) promote(move.from+move.to)
      else { select(undefined); onMove(move.from+move.to) }
    } else select(selected!==square && chess.get(square)?.color===chess.turn() ? square : undefined)
  }
  function cancel() {
    press.current=undefined
    setDrag(undefined)
    select(undefined)
    promote(undefined)
    focusAt(focus)
  }
  const start = cells.indexOf(arrow?.slice(0,2) as Square)
  const end = cells.indexOf(arrow?.slice(2,4) as Square)
  const dx = end%8-start%8
  const dy = Math.floor(end/8)-Math.floor(start/8)
  const length = Math.hypot(dx,dy)
  return <div ref={board} className="coach-board" role="group"
    aria-label={'Chessboard, '+(chess.turn()==='w'?'White':'Black')+' to move. Use arrow keys and Enter to move. Escape cancels.'}
    onKeyDown={e=>{if(e.key==='Escape') cancel()}}
    onContextMenu={e=>e.preventDefault()}>
    {cells.map((sq,i)=>{
      const piece=chess.get(sq)
      const id=piece && piece.color+piece.type
      const legal=moves.some(m=>m.to===sq)
      const check=piece?.type==='k' && piece.color===chess.turn() && chess.isCheck()
      const dark=(i%8+Math.floor(i/8))%2
      return <button type="button" key={sq} data-square={sq}
        className={'coach-cell'+(dark?' dark-square':'')+(check?' in-check':'')+(highlight===sq?' cue':'')}
        aria-pressed={selected===sq} aria-disabled={!!disabled || !!promotion}
        aria-label={[sq,piece?(piece.color==='w'?'White ':'Black ')+names[piece.type]:'empty',legal&&'legal destination',check&&'check',highlight===sq&&'highlighted'].filter(Boolean).join(', ')}
        tabIndex={i===focus && !promotion?0:-1}
        onFocus={()=>setFocus(i)}
        onKeyDown={e=>{
          const delta=({ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1} as Record<string,number>)[e.key]
          if (!delta) return
          e.preventDefault()
          if ((delta===1 && i%8===7)||(delta===-1 && i%8===0)) return
          focusAt(i+delta)
        }}
        onClick={e=>{if(!e.detail) activate(sq)}}
        onPointerDown={e=>{
          if(disabled || promotion || e.button!==0 || !e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          press.current={id:e.pointerId,from:sq,x:e.clientX,y:e.clientY,canDrag:piece?.color===chess.turn()}
        }}
        onPointerMove={e=>{
          const p=press.current
          if(!p?.canDrag || p.id!==e.pointerId || (!drag && Math.hypot(e.clientX-p.x,e.clientY-p.y)<5)) return
          select(sq)
          const b=board.current!.getBoundingClientRect()
          setDrag({x:e.clientX-b.left,y:e.clientY-b.top})
        }}
        onPointerCancel={cancel}
        onPointerUp={e=>{
          if(press.current?.id!==e.pointerId) return
          press.current=undefined
          setDrag(undefined)
          const b=board.current!.getBoundingClientRect()
          const x=Math.floor((e.clientX-b.left)*8/b.width)
          const y=Math.floor((e.clientY-b.top)*8/b.height)
          if(x<0 || x>7 || y<0 || y>7) return cancel()
          const to=cells[y*8+x]
          if(to===sq || drag) { focusAt(y*8+x); activate(to) }
        }}>
        {i%8===0 && <span className="board-rank">{sq[1]}</span>}
        {i>=56 && <span className="board-file">{sq[0]}</span>}
        {id && <img alt="" draggable={false} src={pieceUrl(id)} style={drag && sq===selected?{opacity:.25}:undefined}/>}
        {legal && <span className={piece?'board-ring':'board-dot'}/>}
      </button>
    })}
    {start>=0 && end>=0 && length>0 && <svg className="board-arrow" viewBox="0 0 8 8" aria-hidden="true">
      <g transform={'translate('+(start%8+.5)+' '+(Math.floor(start/8)+.5)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'}>
        <path d={'M0 -.085 H'+(length-.46)+' v-.16 L'+length+' 0 l-.46 .245 v-.16 H0 Z'}/>
      </g>
    </svg>}
    {drag && selected && <img className="board-drag" alt="" style={{left:drag.x,top:drag.y}} src={pieceUrl(chess.turn()+chess.get(selected)!.type)}/>}
    {promotion && <div className="board-promotion" role="group" aria-label="Promote pawn" onClick={cancel}>
      {(['q','r','b','n'] as const).map(type=><button type="button" key={type} autoFocus={type==='q'}
        aria-label={'Promote to '+names[type]} onClick={e=>{e.stopPropagation();cancel();onMove(promotion+type)}}>
        <img alt="" src={pieceUrl(chess.turn()+type)}/>
      </button>)}
      <button type="button" aria-label="Cancel promotion">×</button>
    </div>}
  </div>
}

