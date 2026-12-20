const assets=['SOL','JitoSOL','JUP','BONK']
const reasons=['ok','invalid','unavailable','stale','future','wide_confidence','disabled']
export function validSample(d,today){
 const a=d.sample
 return d.op==='reference'&&[today,today-1].includes(d.day)&&typeof d.id==='string'&&/^[a-f0-9]{32}$/.test(d.id)&&
 Array.isArray(a)&&a.length===11&&assets.includes(a[0])&&['ok','invalid','unavailable','stale','future','divergent'].includes(a[1])&&
 a.slice(2,5).every(s=>reasons.includes(s))&&a.slice(5).every(n=>n===null||(Number.isSafeInteger(n)&&n>=0&&n<=1e9))
}
export function summary(rows){
 const groups={}
 for(const {sample} of rows){
  const [asset,result,cg,py,cb,x,y,z,gap,left,right]=JSON.parse(sample)
  const a=groups[asset]??={checks:0,pass:0,fail:{},sources:{},pairs:{}}
  a.checks++
  if(result==='ok')a.pass++
  else a.fail[result]=(a.fail[result]||0)+1
  for(const [name,status,age] of [['cg',cg,x],['py',py,y],['cb',cb,z]]){
   const s=a.sources[name]??={status:{},ageMs:0,n:0}
   s.status[status]=(s.status[status]||0)+1
   if(age!==null){s.ageMs+=age;s.n++}
  }
  for(const [name,value] of [['core',gap],['cg',left],['py',right]]){
   const p=a.pairs[name]??={n:0,sum:0,max:0,over:0}
   if(value===null)continue
   p.n++;p.sum+=value;p.max=Math.max(p.max,value)
   if(value>250000)p.over++
  }
 }
 return groups
}
