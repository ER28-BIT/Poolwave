import {shortKey} from './mint.mjs'

const SOL='So11111111111111111111111111111111111111112'
const USDC='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
const USDT='Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'
const names=new Map([[SOL,'SOL'],[USDC,'USDC'],[USDT,'USDT']])
export const assetName=mint=>names.get(mint)??shortKey(mint)
export const maxAge=90000
const positive=x=>Number.isFinite(x)&&x>0
export function assessBacking(pool,batch,now=Date.now()){
 const missing={status:'unknown'}
 const p=batch?.pools?.find(r=>r.id===pool.id)
 if(!p||!positive(pool.liq)||!Number.isSafeInteger(batch.slot)||batch.slot<=0||
  !Number.isSafeInteger(batch.at)||batch.at>now+5000||now-batch.at>=maxAge||
  !Array.isArray(p.sides)||p.sides.length!==2||p.sides[0].mint===p.sides[1].mint||
  !p.sides.every(s=>pool.assets.includes('solana_'+s.mint)&&/^\d{1,20}$/.test(s.units)&&
   Number.isInteger(s.decimals)&&s.decimals>=0&&s.decimals<=18))return missing
 const proof={...missing,p,at:p.at??batch.at,slot:p.slot??batch.slot}
 const anchors=p.sides.filter(s=>names.has(s.mint))
 if(!anchors.length)return proof
 const sol=batch.sol
 let usd=0
 for(const s of anchors){
  const native=s.mint===SOL
  if(s.decimals!==(native?9:6))return missing
  if(native&&(!positive(sol?.price)||!Number.isSafeInteger(sol.time)||sol.time>now+5000||now-sol.time>=maxAge))return proof
  usd+=Number(s.units)/10**s.decimals*(native?sol.price:1)
 }
 const ratio=usd/pool.liq
 if(!Number.isFinite(ratio))return proof
 // This is a coverage screen. An unrecognized mint contributes zero USD.
 const threshold=anchors.length===2?.8:.4
 const status=p.note==='inactive'?'inactive':ratio<threshold?'thin':ratio>1.2?'mismatch':'backed'
 return {...proof,status,usd,ratio,threshold,anchors:anchors.map(s=>assetName(s.mint)),sol:anchors.some(s=>s.mint===SOL)?sol:null}
}

const Q=1n<<64n
const ceil=(x,y)=>(x+y-1n)/y
const million=1000000n
// Model a sell into this pool only. Round inputs and fees up, outputs down.
// The tick boundary conversion is approximate. This is never a swap instruction.
function walk(curve,input,sellA,fee,outputFee){
 let root=BigInt(curve.root),L=BigInt(curve.liquidity),left=input,out=0n
 const changes=curve.changes.filter(([tick])=>sellA?tick<=curve.tick:tick>curve.tick)
 if(sellA)changes.reverse()
 changes.push([sellA?curve.low:curve.high,'0'])
 const spot=Number(root)/Number(Q)
 for(const [tick,net] of changes){
  if(L<=0n||!left)break
  let edge=BigInt(Math.round(1.0001**(tick/2)*Number(Q)))
  if(edge<=0n)return null
  // At an exact tick boundary the two fixed-point representations can differ slightly.
  if(sellA?edge>root:edge<root){
   if(Math.abs(Number(edge)/Number(root)-1)>1e-9)return null
   edge=root
  }
  const need=sellA?ceil(L*Q*(root-edge),root*edge):ceil(L*(edge-root),Q)
  const usable=outputFee?left:left*(million-fee)/million
  const full=usable>=need
  const next=full?edge:sellA?ceil(L*Q*root,L*Q+usable*root):root+usable*Q/L
  const received=sellA?L*(root-next)/Q:L*Q*(next-root)/(root*next)
  out+=outputFee?received*(million-fee)/million:received
  if(!full){left=0n;break}
  left-=outputFee?need:ceil(need*million,million-fee)
  root=next
  L+=BigInt(net)*(sellA?-1n:1n)
 }
 return {out,left,mid:sellA?spot**2:1/spot**2}
}

export function depthAtSize(proof,mint,price,usd){
 const p=proof?.p
 if(!p||p.note||p.variable||!positive(price)||!positive(usd)||usd>1e9||
    !Number.isFinite(p.fee)||p.fee<0||p.fee>=1)return null
 const i=p.sides.findIndex(s=>s.mint===mint)
 if(i<0)return null
 const a=p.sides[i],b=p.sides[1-i],scale=10**a.decimals
 const raw=Math.floor(usd/price*scale)
 if(!positive(raw)||raw>=2**64)return {reason:'size'}
 const input=BigInt(raw),x=BigInt(a.units),y=BigInt(b.units)
 if(!x||!y)return null
 const fee=BigInt(Math.round(p.fee*1e6))
 if(fee>=million)return null
 let out,mid
 if(p.curve){
  const r=walk(p.curve,input,i===0,fee,p.feeOn===2-i)
  if(!r)return null
  if(r.left)return {reason:'range',coveredUsd:Number(input-r.left)/scale*price}
  ;({out,mid}=r)
 }else{
  if(!['Raydium AMM v4','Raydium CPMM'].includes(p.venue))return null
  const effective=input*(million-fee)/million
  out=y*effective/(x+effective)
  mid=Number(y)/Number(x)
 }
 if(out>y)return {reason:'vault'}
 if(out<=0n||!positive(mid))return {reason:'size'}
 const impact=100*(1-Number(out)/Number(input)/mid)
 if(!Number.isFinite(impact)||impact< -0.000001)return null
 return {impact:Math.max(0,impact),amount:Number(input)/scale,output:Number(out)/10**b.decimals,receive:assetName(b.mint)}
}
