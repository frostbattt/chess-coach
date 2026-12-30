const sets=require('../content/openings/sets.json')
const packs=require('../content/trainers/index.json')
const load=name=>require('../content/trainers/'+name+'.json')
const routes=Object.values(sets).flatMap(name=>require('../content/openings/'+name+'-lines.json'))
const positions=packs.flatMap(p=>load(p.positions))
const paths={middlegame:[],endgame:[]},notes={},quizzes={}
for(const pack of packs){
 if(pack.paths)for(const key of Object.keys(paths))paths[key].push(...load(pack.paths)[key])
 for(const file of pack.notes)for(const [id,note] of Object.entries(load(file))){
  if(notes[id])throw Error('Duplicate notes '+id)
  notes[id]=note
  if(note.question)quizzes[id]=note
 }
}
module.exports={routes,positions,paths,notes,quizzes}
