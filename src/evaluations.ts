export const evaluations:Record<string,{san:string,score:number,depth:number}[]>={}
const batches=import.meta.glob('../data/evaluations/*-evals.json',{eager:true,import:'default'})
for(const batch of Object.values(batches))Object.assign(evaluations,batch)
