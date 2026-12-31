import * as runtime from 'react/jsx-runtime'
import {localize} from './text'
export {Fragment,type JSX} from 'react/jsx-runtime'
export const jsx:typeof runtime.jsx=(type,props,key)=>runtime.jsx(type,localize(type,props),key)
export const jsxs:typeof runtime.jsxs=(type,props,key)=>runtime.jsxs(type,localize(type,props),key)
