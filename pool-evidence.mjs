import {isKey} from './mint.mjs'
import {poolLayout,tickKey,inspectPool} from './pool-accounts.mjs'

const clock='SysvarC1ock11111111111111111111111111111111'
const providers=['https://api.mainnet-beta.solana.com','https://solana-rpc.publicnode.com']

async function rpc(ids,minContextSlot,fetcher,urls){
 // Reject arbitrary account dumps and large data. Only decoded pool facts leave the Worker.
 const reasons=[]
 for(const endpoint of urls){
  try{
   const params=[ids,{encoding:'base64',commitment:'confirmed',minContextSlot,
    dataSlice:{offset:0,length:minContextSlot?11000:1544}}]
   const res=await fetcher(endpoint,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(endpoint===providers[1]?9500:3000),
    headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params})})
   if(!res.ok){reasons.push(res.status);continue}
   const {result,error}=await res.json(),slot=result?.context?.slot
   if(error||!Number.isSafeInteger(slot)||slot<(minContextSlot??1)||!Array.isArray(result.value)||result.value.length!==ids.length){reasons.push('data');continue}
   return {slot,endpoint,accounts:new Map(ids.map((id,i)=>[id,result.value[i]]))}
  }catch(e){reasons.push(e.name==='TimeoutError'?'timeout':'network')}
 }
 throw Object.assign(Error('No current snapshot'),{reason:reasons.join('-')})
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

async function snapshot(group,seed,fetcher,urls){
 const keys=[...new Set([clock,...group.flatMap(({p,ref})=>[p.id,...p.vaults,...p.mints,p.config,ref?.address].filter(Boolean))])]
 const {accounts,slot}=await rpc(keys,seed.slot,fetcher,urls)
 const bytes=Uint8Array.from(atob(accounts.get(clock).data[0]),c=>c.charCodeAt(0))
 const view=new DataView(bytes.buffer)
 const at=Number(view.getBigInt64(32,true))*1000
 if(bytes.length!==40||Number(view.getBigUint64(0,true))!==slot||Math.abs(Date.now()-at)>60000)
  throw Object.assign(Error('Stale slot'),{reason:'stale'})
 const pools=[]
 for(const {p:previous,ref} of group){
  try{
   const p=poolLayout(previous.id,accounts.get(previous.id))
   if(p.program!==previous.program||p.config!==previous.config||p.spacing!==previous.spacing||
    p.mints.some((m,j)=>m!==previous.mints[j]||p.vaults[j]!==previous.vaults[j]))continue
   pools.push({...inspectPool(p,accounts,ref,at/1000),slot,at})
  }catch{ /* A bad pool cannot invalidate its neighbors. */ }
 }
 return {at,slot,pools}
}

async function readGroups(group,seed,fetcher){
 if(seed.endpoint===providers[0]){
  try{return await snapshot(group,seed,fetcher,[providers[0]])}catch{}
 }
 // PublicNode accepts at most ten accounts. Keep a pool and all its inputs
 // together, even on failover. Each result carries its own slot and timestamp.
 const results=await Promise.allSettled(group.map(item=>snapshot([item],seed,fetcher,[providers[1]])))
 const ok=results.filter(x=>x.status==='fulfilled').map(x=>x.value)
 if(!ok.length)throw results[0].reason
 return {at:Math.min(...ok.map(r=>r.at)),slot:Math.min(...ok.map(r=>r.slot)),pools:ok.flatMap(r=>r.pools)}
}

export async function observe(ids,fetcher=fetch,direct=false){
 if(ids.length<1||ids.length>5||!ids.every(isKey))throw Error('Invalid pools')
 const seed=await rpc(ids,undefined,fetcher,direct?[providers[1]]:providers)
 const pools=ids.flatMap(id=>{try{return [poolLayout(id,seed.accounts.get(id))]}catch{return []}})
 if(!pools.length)return {at:Date.now(),pools:[]}
 const group=await Promise.all(pools.map(async p=>({p,ref:await tickKey(p).catch(()=>null)})))
 const [state,sol]=await Promise.all([readGroups(group,seed,fetcher),solPrice(fetcher)])
 return {...state,sol}
}

// Browser recovery uses fixed public HTTPS providers only. Do not send the
// current URL, wallet information, credentials, or any user-provided RPC.
export const directEvidence=ids=>observe(ids,(url,options)=>fetch(url,{
 ...options,credentials:'omit',referrerPolicy:'no-referrer'
}),true)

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
 }catch(e){
  const reason=/^(?:(?:[1-5]\d\d|network|stale|timeout|data)-?){1,2}$/.test(e?.reason)?e.reason:'unavailable'
  return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store','X-Pool-Check':reason}})
 }
}
