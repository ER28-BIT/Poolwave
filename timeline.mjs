export function record(frames,data){
 if(frames.at(-1)?.at!==data.at)frames.push(data)
 if(frames.length>60)frames.shift()
}
export function changes(rows,prior){
 const before=new Map(prior.map(p=>[p.id,p.liq]))
 for(const p of rows){
  const old=before.get(p.id)
  p.move=old>0?p.liq-old:null
  p.relative=old>0?p.move/old:0
 }
}
