const fs=require('node:fs')
const {routes,paths,notes,positions}=require('./catalog.cjs')
const packs=require('../content/trainers/index.json')
const sets=Object.values(require('../content/openings/sets.json'))
const term=process.argv.slice(2).join(' ').toLowerCase()
const has=text=>text.toLowerCase().includes(term)
const basics=fs.readdirSync('content/basics').filter(f=>f.endsWith('.json'))
if(!term){
 console.log('Basics:',basics.length,'modules | Openings:',routes.length,'lines | Trainers:',positions.length,'positions')
 console.log('Opening sets:',sets.join(', '))
 for(const [phase,stages] of Object.entries(paths))console.log(phase,stages.map(s=>s.name).join(' / '))
 console.log('Search: npm run -s find -- vienna   |   npm run -s find -- 09iFa')
}else{
 for(const file of basics){
  const module=require('../content/basics/'+file)
  const ids=module.items.filter(x=>has(module.title+' '+x.id+' '+x.themes)).map(x=>x.id)
  if(ids.length)console.log('content/basics/'+file,module.title,ids.join(' '))
 }
 let i=0
 for(const name of sets){
  const lines=require('../content/openings/'+name+'-lines.json')
  for(const entry of lines){
   if(has([name,entry.name,entry.title,entry.eco,entry.pgn].join(' ')))console.log('#'+i,entry.title,'content/openings/'+name+'-{lines,notes}.json')
   i++
  }
 }
 for(const [phase,stages] of Object.entries(paths))for(const [k,s] of stages.entries())for(const id of s.ids){
  if(!has([phase,s.name,id,notes[id].title,positions.find(p=>p.id===id).themes].join(' ')))continue
  const file=packs.flatMap(p=>p.notes).find(f=>require('../content/trainers/'+f+'.json')[id])
  console.log(phase,k+1,id,notes[id].title,'content/trainers/'+file+'.json')
 }
}
