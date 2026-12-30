import {pickMove} from './spar'
self.onmessage=(e:MessageEvent<string>)=>self.postMessage(pickMove(e.data))
