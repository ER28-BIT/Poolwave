import {isKey} from './mint.mjs'
import {poolLayout,tickKey,inspectPool} from './pool-accounts.mjs'

const clock='SysvarC1ock11111111111111111111111111111111'
const providers=['https://api.mainnet-beta.solana.com','https://solana-rpc.publicnode.com']

async function rpc(ids,minContextSlot,fetcher){
 // Reject arbitrary account dumps and large data. Only decoded pool facts leave the Worker.
 for(const endpoint of ids.length>10?providers.slice(0,1):providers){
  try{
   const params=[ids,{encoding:'base64',commitment:'confirmed',minContextSlot,
    dataSlice:{offset:0,length:minContextSlot?11000:1544}}]
   const res=await fetcher(endpoint,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(4000),
    headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params})})
   if(!res.ok)continue
   const {result,error}=await res.json(),slot=result?.context?.slot
   if(error||!Number.isSafeInteger(slot)||slot<(minContextSlot??1)||!Array.isArray(result.value)||result.value.length!==ids.length)continue
   return {slot,accounts:new Map(ids.map((id,i)=>[id,result.value[i]]))}
  }catch{}
 }
 throw Error('No current snapshot')
}

async function solPrice(fetcher){
 try{
  const res=await fetcher('https://api.exchange.coinbase.com/products/SOL-USD/ticker',
   {redirect:'manual',signal:AbortSignal.timeout(3500)})
  if(res.ok){
   const data=await res.json(),price=Number(data.price),time=Date.parse(data.time)
   if(Number.isFinite(price)&&price>0&&Math.abs(time-Date.now())<90000)return {price,time}
  }
 }catch{}
 return null
}

export async function observe(ids,fetcher=fetch){
 const seed=await rpc(ids,undefined,fetcher)
 const pools=ids.flatMap(id=>{try{return [poolLayout(id,seed.accounts.get(id))]}catch{return []}})
 if(!pools.length)return {at:Date.now(),pools:[]}
 const refs=await Promise.all(pools.map(p=>tickKey(p).catch(()=>null)))
 const keys=[...new Set([clock,...pools.flatMap((p,i)=>[p.id,...p.vaults,...p.mints,p.config,refs[i]?.address].filter(Boolean))])]
 const [{accounts,slot},sol]=await Promise.all([rpc(keys,seed.slot,fetcher),solPrice(fetcher)])
 const bytes=Uint8Array.from(atob(accounts.get(clock).data[0]),c=>c.charCodeAt(0))
 const view=new DataView(bytes.buffer)
 const at=Number(view.getBigInt64(32,true))*1000
 if(bytes.length!==40||Number(view.getBigUint64(0,true))!==slot||Math.abs(Date.now()-at)>60000)throw Error('Stale slot')
 const observations=[]
 for(const [i,previous] of pools.entries()){
  try{
   const p=poolLayout(previous.id,accounts.get(previous.id))
   if(p.program!==previous.program||p.config!==previous.config||p.spacing!==previous.spacing||
    p.mints.some((m,j)=>m!==previous.mints[j]||p.vaults[j]!==previous.vaults[j]))continue
   observations.push(inspectPool(p,accounts,refs[i],at/1000))
  }catch{ /* A bad pool cannot invalidate its neighbors. */ }
 }
 return {at,slot,sol,pools:observations}
}

export async function poolEvidence(req,ctx,fetcher=fetch,cache=globalThis.caches?.default){
 if(req.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}})
 const url=new URL(req.url),ids=url.searchParams.get('ids')?.split(',')??[]
 if(url.searchParams.size!==1||!ids.length||ids.length>5||!ids.every(isKey)||new Set(ids).size!==ids.length)
  return new Response(null,{status:400})
 url.search='?ids='+ids.sort().join(',')
 const key=new Request(url.href)
 try{
  const hit=await cache?.match(key)
  if(hit)return hit
  const data=await observe(ids,fetcher)
  const reply=Response.json(data,{headers:{'Cache-Control':'public, max-age=20'}})
  if(cache)ctx.waitUntil(cache.put(key,reply.clone()).catch(()=>{}))
  return reply
 }catch{return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}})}
}
