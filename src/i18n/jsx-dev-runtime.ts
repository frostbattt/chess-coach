import * as runtime from 'react/jsx-dev-runtime'
import {localize} from './text'
export {Fragment,type JSX} from 'react/jsx-dev-runtime'
export const jsxDEV:typeof runtime.jsxDEV=(type,props,key,multi,source,self)=>runtime.jsxDEV(type,localize(type,props),key,multi,source,self)
