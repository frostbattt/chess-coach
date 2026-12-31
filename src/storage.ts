import {tr} from './i18n/text'
import {validStep,type Step} from './daily'
import {validObservation,type Observation} from './observation'
import {positions} from './phaseData'
import {Chess} from 'chess.js'
import {lines} from './openings'
﻿import { useSyncExternalStore } from 'react'

export type Opening = {
  side?:'w'|'b'
  mixed?:boolean
  route:number
  ply:number
  mode:'guide'|'recall'
  assisted:boolean
}
export type Drill = {ply:number,hints:number,plan?:"retry"|"ready",played?:string[],recall?:boolean,missed?:boolean,mate?:string}
export type Daily={date:string,steps:Step[],index:number,opening?:Opening}
export type Progress = {
  daily?:Daily
  coachName?:string
  displayName?:string
  observation?:Observation
  drills?:Record<string,Drill>
  sound?:boolean
  opening?:Opening
  revealed?: Record<string, number>
  appTheme?: 'Forest' | 'Coast' | 'Plum'
  boardTheme?: 'Sage' | 'Ocean' | 'Walnut'
  coordinates?: boolean
  legalMoves?: boolean
  dark: boolean
  minutes: number
  current: string
  attempts: { id: string; time: number; move: string; correct: boolean; hints: number }[]
  completed: string[]
  due: Record<string, number>
  xp: number
  streak: number
  lastDay: string
  freeze: number
}

const initial: Progress = {
  dark: false, minutes: 20, current: '', attempts: [], completed: [], due: {},
  xp: 0, streak: 0, lastDay: '', freeze: 1,
}

function record(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}
function count(x: unknown): x is number {
  return typeof x === 'number' && Number.isSafeInteger(x) && x >= 0
}
function id(x: unknown): x is string {
  return typeof x === 'string' && !!x.trim() && x.length <= 256 && !(x in Object.prototype)
}
function validDay(x: unknown): x is string {
  if (x === '') return true
  if (typeof x !== 'string') return false
  const date = new Date(x)
  return Number.isFinite(date.valueOf()) &&
    (date.toISOString().slice(0, 10) === x || date.toDateString() === x)
}
function invalid(): never {
  throw new Error('Invalid chess progress data. Choose a complete backup.')
}

export function decodeBackup(input: unknown): Progress {
  if (!record(input) || !record(input.progress)) invalid()
  if (input.version !== 1 && input.version !== 2) throw new Error('Unsupported backup version.')
  // Version 1 predates streaks and freeze balances.
  const data: Record<string, unknown> = input.version === 1
    ? { streak: 0, lastDay: '', freeze: 1, ...input.progress }
    : input.progress
  const { dark, minutes, current, attempts, completed, due, xp, streak, lastDay, freeze } = data
  const { appTheme, boardTheme, coordinates, legalMoves } = data
  if (appTheme !== undefined && appTheme !== 'Forest' && appTheme !== 'Coast' && appTheme !== 'Plum') invalid()
  if (boardTheme !== undefined && boardTheme !== 'Sage' && boardTheme !== 'Ocean' && boardTheme !== 'Walnut') invalid()
  if (coordinates !== undefined && typeof coordinates !== 'boolean') invalid()
  if (legalMoves !== undefined && typeof legalMoves !== 'boolean') invalid()
  if (typeof dark !== 'boolean' || !count(minutes) || ![10, 20, 30].includes(minutes) ||
      (current !== '' && !id(current)) || !Array.isArray(attempts) ||
      !Array.isArray(completed) || !completed.every(id) || !record(due) ||
      !count(xp) || !count(streak) || !validDay(lastDay) || !count(freeze)) invalid()
  const coachName=data.coachName
  if(coachName!==undefined&&(typeof coachName!=='string'||coachName.length>24))invalid()
  const displayName=data.displayName
  if(displayName!==undefined&&(typeof displayName!=='string'||displayName.length>32))invalid()
  const observation=data.observation
  if(observation!==undefined&&!validObservation(observation))invalid()
  const drills:Record<string,Drill>={}
  if(data.drills!==undefined){
    if(!record(data.drills))invalid()
    for(const [key,value] of Object.entries(data.drills)){
      const pos=positions.find(x=>x.id===key)
      if(!pos||!record(value))invalid()
      const {ply,hints,played}=value
      if(!count(ply)||ply>pos.moves.length||!count(hints)||hints>2)invalid()
      const drill:Drill={ply,hints}
      if(value.plan==="retry"||value.plan==="ready")drill.plan=value.plan
      if(value.recall===true){drill.recall=true;drill.missed=value.missed===true||hints>0}
      if(value.mate!==undefined){
        if(ply!==pos.moves.length||typeof value.mate!=='string')invalid()
        const g=new Chess(pos.moves[ply-1].before)
        if(!g.moves().includes(value.mate)||!g.move(value.mate).san.endsWith('#'))invalid()
        drill.mate=value.mate
      }
      if(played!==undefined){
        if(!Array.isArray(played)||played.length>600)invalid()
        const game=new Chess(pos.setup.after)
        drill.played=played.map(s=>{
          if(typeof s!=='string'||s.length>10||game.isGameOver())invalid()
          return game.move(s,{strict:true}).san
        })
      }
      drills[key]=drill
    }
  }
  function readOpening(data:Record<string,unknown>){
  let opening:Opening|undefined
  if(data.opening!==undefined){
    if(!record(data.opening))invalid()
    const {route,ply,mode,assisted,side,mixed}=data.opening
    if(side!==undefined&&side!=='w'&&side!=='b'||mixed!==undefined&&typeof mixed!=='boolean')invalid()
    if(!count(route)||route>=lines.length||!count(ply)||ply>lines[route].length||(mode!=='recall'&&mode!=='guide')||typeof assisted!=='boolean')invalid()
    opening={route,ply,mode,assisted,side,mixed}
  }
  return opening
  }
  const opening=readOpening(data)
  const revealed: Record<string,number> = {}
  if(data.revealed!==undefined){
    if(!record(data.revealed)) invalid()
    for(const [key,value] of Object.entries(data.revealed)){
      if(!id(key)||!count(value)||value>(key.startsWith("best-")?3:2))invalid()
      revealed[key]=value
    }
  }
  const dates: Record<string, number> = {}
  for (const [key, value] of Object.entries(due)) {
    if (!id(key) || !count(value) || value > 8.64e15) invalid()
    dates[key] = value
  }
  const history = attempts.map((entry: unknown) => {
    if (!record(entry)) invalid()
    const { id: key, time, move, correct, hints } = entry
    if (!id(key) || !count(time) || time > 8.64e15 || typeof move !== 'string' ||
        move.length > 256 || typeof correct !== 'boolean' || !count(hints)) invalid()
    return { id: key, time, move, correct, hints }
  })
  if(data.sound!==undefined&&typeof data.sound!=='boolean')invalid()
  let daily:Daily|undefined
  if(data.daily!==undefined){
    const d=data.daily
    if(!record(d)||!validDay(d.date)||!Array.isArray(d.steps)||d.steps.length<4||d.steps.length>6||
       !d.steps.every(validStep)||!count(d.index)||d.index>d.steps.length)invalid()
    const saved=readOpening(d)
    const line=d.steps[d.index]?.kind==='opening'?d.steps[d.index]:d.steps[d.index-1]
    if(saved&&(line?.kind!=='opening'||String(saved.route)!==line.id||line.side!==saved.side||line.mode!==saved.mode||saved.mixed))invalid()
    daily={date:d.date,steps:d.steps,index:d.index,opening:saved}
  }
  return { daily, coachName, displayName, observation, drills, sound:data.sound, opening, appTheme, boardTheme, coordinates, legalMoves, revealed, dark, minutes, current, attempts: history, completed: [...new Set(completed)],
    due: dates, xp, streak, lastDay, freeze }
}

export async function readBackup(file: File): Promise<Progress> {
  const text = await file.text()
  try {
    return decodeBackup(JSON.parse(text))
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Choose a valid JSON backup.')
    throw error
  }
}

export function download(progress: Progress) {
  const backup = { version: 2, progress }
  decodeBackup(backup)
  if(location.origin==='https://appassets.androidplatform.net'){
    window.prompt('coach-backup',JSON.stringify(backup))
    return
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }))
  link.download = 'chess-progress-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export const activePlayer=localStorage.getItem('coach-player')||'local'
export async function players():Promise<{id:string,name:string,xp:number}[]>{
 if(!db)throw Error('Storage unavailable')
 return new Promise((resolve,reject)=>{
  const rows:{id:string,name:string,xp:number}[]=[]
  const req=db!.transaction('profiles').objectStore('profiles').openCursor()
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const cur=req.result
   if(!cur){
    if(!rows.some(x=>x.id===activePlayer))rows.unshift({id:activePlayer,name:snapshot.displayName||'Chess player',xp:snapshot.xp})
    resolve(rows);return
   }
   const data=cur.value.progress
   rows.push({id:String(cur.key),name:data?.displayName||'Chess player',xp:data?.xp||0})
   cur.continue()
  }
 })
}
export async function switchPlayer(id?:string,data?:Progress){
 if(!db)throw Error('Automatic saving is unavailable.')
 const key=id||crypto.randomUUID()
 const connection=db
 await new Promise<void>((resolve,reject)=>{
  const tx=connection.transaction('profiles','readwrite')
  tx.oncomplete=()=>resolve()
  tx.onabort=()=>reject(Error('Could not save this profile.'))
  const store=tx.objectStore('profiles')
  if(!id)store.add({version:2,revision:1,progress:data??initial},key)
  const check=store.get(activePlayer)
  check.onsuccess=()=>{
   if(check.result===undefined)store.add({version:2,revision:0,progress:snapshot},activePlayer)
  }
 })
 localStorage.setItem('coach-player',key)
 location.reload()
}
export function blankPlayer(displayName:string):Progress{return {...initial,displayName}}

type Update = (p: Progress) => Progress
let snapshot = initial
let db: IDBDatabase | undefined
let loading = false
let pending: Update[] | undefined = []
export const profileReady=()=>pending===undefined
let revision = 0
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach(listener => listener())
}
function unavailable() {
  if (!pending && !db) return
  db?.close()
  db = undefined
  pending = undefined
  window.alert(tr('Automatic saving is unavailable. Export your progress before closing this page. If another tab is open, close it and reload.'))
}

function save(progress: Progress) {
  if (!db) return
  try {
    const tx = db.transaction('profiles', 'readwrite')
    tx.onabort = unavailable
    const store = tx.objectStore('profiles')
    const previous = store.get(activePlayer)
    previous.onsuccess = () => {
      // Avoid replacing a newer profile from a different tab.
      if (!db || (previous.result?.revision ?? 0) !== revision) {
        tx.abort()
        return
      }
      store.put({ version: 2, revision: ++revision, progress }, activePlayer)
    }
  } catch {
    unavailable()
  }
}

function update(fn: Update) {
  snapshot = fn(snapshot)
  pending?.push(fn)
  save(snapshot)
  notify()
}

function load() {
  loading = true
  try {
    const open = indexedDB.open('chess-coach', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('profiles')
    open.onerror = open.onblocked = unavailable
    open.onsuccess = () => {
      const connection = open.result
      if (!pending) return connection.close()
      connection.onversionchange = connection.onclose = unavailable
      const request = connection.transaction('profiles').objectStore('profiles').get(activePlayer)
      request.onerror = () => { connection.close(); unavailable() }
      request.onsuccess = () => {
        if (!pending) return connection.close()
        db = connection
        try {
          const row = request.result
          const loaded = row === undefined ? initial : decodeBackup(row)
          revision = row?.revision ?? 0
          if (!count(revision)) invalid()
          snapshot = pending.reduce((p, apply) => apply(p), loaded)
          const changed = pending.length > 0 || row?.version === 1
          pending = undefined
          if (changed) save(snapshot)
        } catch {
          unavailable()
        }
        notify()
      }
    }
  } catch {
    unavailable()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!loading) load()
  return () => { listeners.delete(listener) }
}
export function useProgress(): [Progress, (fn: Update) => void] {
  return [useSyncExternalStore(subscribe, () => snapshot, () => initial), update]
}


