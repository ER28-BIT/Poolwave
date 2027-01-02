import {isKey} from './mint.mjs'
import {poolLayout,tickKey,inspectPool} from './pool-accounts.mjs'

const clock='SysvarC1ock11111111111111111111111111111111'
const endpoint='https://solana-rpc.publicnode.com'
const options={credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}

async function rpc(ids,minContextSlot,fetcher,retry=true){
 const params=[ids,{encoding:'base64',commitment:'confirmed',minContextSlot,
  dataSlice:{offset:0,length:minContextSlot?11000:1544}}]
 const res=await fetcher(endpoint,{...options,method:'POST',signal:AbortSignal.timeout(9500),
  headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params})})
 if(!res.ok)throw Error('RPC unavailable')
 const {result,error}=await res.json(),slot=result?.context?.slot
 // Different nodes serving successive reads can be a slot apart. Keep the
 // original slot floor. Never automatically retry rate limits.
 if(minContextSlot&&retry&&error?.code===-32016){
  await new Promise(resolve=>setTimeout(resolve,800))
  return rpc(ids,minContextSlot,fetcher,false)
 }
 if(error||!Number.isSafeInteger(slot)||slot<(minContextSlot??1)||!Array.isArray(result.value)||
    result.value.length!==ids.length)throw Error('No current snapshot')
 return {slot,accounts:new Map(ids.map((id,i)=>[id,result.value[i]]))}
}

async function solPrice(fetcher){
 try{
  const res=await fetcher('https://api.exchange.coinbase.com/products/SOL-USD/ticker',
   {...options,signal:AbortSignal.timeout(5000)})
  if(res.ok){
   const data=await res.json(),price=Number(data.price),time=Date.parse(data.time)
   if(Number.isFinite(price)&&price>0&&Math.abs(time-Date.now())<90000)return {price,time}
  }
 }catch{}
 return null
}

// Keep every input for one pool in one confirmed slot, including the clock.
// PublicNode accepts at most ten accounts, so each pool gets its own read.
async function snapshot(previous,seed,fetcher){
 const ref=await tickKey(previous).catch(()=>null)
 const keys=[clock,previous.id,...previous.vaults,...previous.mints,previous.config,ref?.address].filter(Boolean)
 const {accounts,slot}=await rpc(keys,seed.slot,fetcher)
 const bytes=Uint8Array.from(atob(accounts.get(clock).data[0]),c=>c.charCodeAt(0))
 const view=new DataView(bytes.buffer)
 const at=Number(view.getBigInt64(32,true))*1000
 if(bytes.length!==40||Number(view.getBigUint64(0,true))!==slot||Math.abs(Date.now()-at)>60000)throw Error('Stale slot')
 const p=poolLayout(previous.id,accounts.get(previous.id))
 if(p.program!==previous.program||p.config!==previous.config||p.spacing!==previous.spacing||
    p.mints.some((m,j)=>m!==previous.mints[j]||p.vaults[j]!==previous.vaults[j]))throw Error('Pool changed')
 return {...inspectPool(p,accounts,ref,at/1000),slot,at}
}

export async function observe(ids,fetcher=fetch,onProgress=()=>{}){
 if(ids.length<1||ids.length>5||!ids.every(isKey)||new Set(ids).size!==ids.length)throw Error('Invalid pools')
 const seed=await rpc(ids,undefined,fetcher)
 const queue=ids.flatMap(id=>{try{return [poolLayout(id,seed.accounts.get(id))]}catch{return []}})
 if(!queue.length)return {at:Date.now(),pools:[]}
 const price=queue.some(p=>p.mints.includes('So11111111111111111111111111111111111111112'))?solPrice(fetcher):null
 const pending=new Set(queue.map(p=>p.id)),pools=[]
 const batch=async()=>({at:Math.min(...pools.map(r=>r.at)),slot:Math.min(...pools.map(r=>r.slot)),
  pools:[...pools],pending:[...pending],sol:await price})
 // Start with the selected pool. Let the UI draw each result independently.
 async function next(){
  while(queue.length){
   const p=queue.shift()
   const row=await snapshot(p,seed,fetcher).catch(()=>null)
   pending.delete(p.id)
   if(row)pools.push(row)
   if(pools.length&&pending.size)onProgress(await batch())
  }
 }
 await Promise.all([next(),next()])
 if(!pools.length)throw Error('No current snapshot')
 return batch()
}
