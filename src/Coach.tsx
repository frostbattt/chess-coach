import type {ReactNode} from 'react'
import dog from './coach.png'
import './coach.css'

export default function Coach({children}:{children:ReactNode}){
 return <div className="coach"><img src={dog} alt="Chess coach"/><div>{children}</div></div>
}
