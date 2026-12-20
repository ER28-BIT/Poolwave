// No forwarded headers, payment payloads, redirects or user-controlled upstream URLs.
export async function quotes(request,tokens){
 const params=new URL(request.url).searchParams
 const asset=params.get('asset'), size=params.get('size')
 const reply=(data,status)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
 if(request.method!=='GET'||!['SOL','JitoSOL','JUP','BONK'].includes(asset)||!['100','500','1000','2000'].includes(size))return reply({},400)
 const mint=tokens[asset]
 try{
  const res=await fetch('https://stakelens.onrender.com/assessment?'+new URLSearchParams({mint,positionUsd:size,compare:'jupiter',entry:'poolwave'}),{redirect:'error',signal:AbortSignal.timeout(45000)})
  if(!res.ok)return reply({},503)
  const {report:r}=await res.json(), j=r.comparison
  if(!valid(r,mint,Number(size)))return reply({},503)
  return reply({ray:r.estimatedProceedsUsd,jup:j.proceedsUsdc,rayTime:r.quoteTimestamp,jupTime:j.timestamp,credits:r.disclosures.attribution,usage:r.disclosures.usage},200)
 }catch{return reply({},503)}
}
export function valid(r,mint,size,now=Date.now()){
 const j=r?.comparison
 return !!(j&&r.market?.reference&&r.tokenMint===mint&&r.positionUsd===size&&
 r.quote?.source?.startsWith('Raydium')&&r.quote.inputs.inputMint===mint&&j.inputMint===mint&&j.source?.startsWith('Jupiter')&&j.outputMint===r.quote.inputs.outputMint&&j.outputMint==='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'&&
 /^[1-9]\d*$/.test(j.inputAmountAtomic)&&j.inputAmountAtomic===r.quote.inputs.inputAmountAtomic&&
 [r.estimatedProceedsUsd,j.proceedsUsdc].every(n=>Number.isFinite(n)&&n>0)&&
 [j.timestamp,r.quoteTimestamp].every(t=>Math.abs(now-Date.parse(t))<60000&&Date.parse(t)<=now+5000))
}
