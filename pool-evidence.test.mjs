import test from 'node:test'
import assert from 'node:assert/strict'
import {base58} from '@scure/base'
import {isKey,tokenKey,dexRows} from './mint.mjs'
import {assessBacking,depthAtSize} from './pool-model.mjs'
import {observe} from './pool-evidence.mjs'
import {poolLayout,inspectPool,tickWindow,tickKey} from './pool-accounts.mjs'
import {validUsage} from './growth.mjs'

const sol='So11111111111111111111111111111111111111112'
const usdc='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
const id='Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE'
const orca='whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc'
const classic='675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8'
const token='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
const key=n=>base58.encode(new Uint8Array(32).fill(n))
const now=Date.now()
const pool={id,assets:['solana_'+sol,'solana_'+usdc],liq:100000}
const sides=[{mint:sol,units:'1000000000000',decimals:9},{mint:usdc,units:'50000000000',decimals:6}]
const cp={id,sides,fee:.0025,venue:'Raydium AMM v4'}
const batch={pools:[cp],sol:{price:50,time:now},slot:1,at:now}
test('canonical mint input and address privacy',()=>{
 assert.equal(tokenKey(' '+sol+' ',{SOL:sol}),'SOL')
 assert.equal(tokenKey(key(1),{}),key(1))
 for(const v of ['SOL','toString','0'.repeat(44),'1'.repeat(33),key(1)+'?','z'.repeat(44),'',null])assert(!isKey(v))
 const view={asset:'custom',kind:'view',group:'public',id:'a'.repeat(32),edition:'global',pool:'',visitor:''}
 assert(validUsage(view));assert(!validUsage({...view,asset:key(1)}))
})
test('mint fallback checks chain, address, exact mint, deduplication and reverse price',()=>{
 const row={chainId:'solana',pairAddress:id,dexId:'orca',baseToken:{address:sol},quoteToken:{address:usdc},
  liquidity:{usd:1},priceUsd:'50',priceNative:'50',txns:{m5:{buys:0,sells:0}}}
 const list=dexRows([{...row,chainId:'ethereum'},row,row],usdc)
 assert.equal(list.length,1);assert.equal(list[0].attributes.quote_token_price_usd,1)
 assert.deepEqual(dexRows([row],key(2)),[])
})
test('two recognized vaults, exact thresholds, excess, inactive and untrusted counterpart',()=>{
 assert.equal(assessBacking(pool,batch,now).status,'backed')
 assert.equal(assessBacking({...pool,liq:125000},batch,now).status,'backed')
 assert.equal(assessBacking({...pool,liq:125001},batch,now).status,'thin')
 assert.equal(assessBacking({...pool,liq:1000},batch,now).status,'mismatch')
 assert.equal(assessBacking(pool,{...batch,pools:[{...cp,note:'inactive'}]},now).status,'inactive')
 const other={...pool,assets:['solana_'+key(5),'solana_'+sol]}
 const spoof={...batch,pools:[{...cp,sides:[sides[0],{...sides[1],mint:key(5),units:'1000000000000000000'}]}]}
 const r=assessBacking({...other,liq:125000},spoof,now)
 assert.equal(r.usd,50000);assert.equal(r.status,'backed')
 assert.equal(assessBacking({...other,liq:1e9},spoof,now).status,'thin')
 assert.equal(assessBacking(pool,spoof,now).p,undefined)
})
test('no green flag for missing, mismatched or stale evidence',()=>{
 for(const patch of [{sol:null},{sol:{price:1,time:now-90100}},{slot:0},{at:now-90000},{at:now+6000},{pools:[]},{pools:[{...cp,id:key(4)}]}]){
  assert.equal(assessBacking(pool,{...batch,...patch},now).status,'unknown')
 }
 assert.equal(assessBacking(pool,undefined).status,'unknown')
})
test('constant product output uses the selected side, rounds down and includes fees',()=>{
 const r=depthAtSize({p:cp},sol,50,1000)
 assert.equal(r.output,Number(50000000000n*19950000000n/1019950000000n)/1e6)
 assert.equal(r.receive,'USDC')
 assert.equal(depthAtSize({p:cp},usdc,1,1000).receive,'SOL')
 assert(depthAtSize({p:cp},sol,50,2000).impact>r.impact)
 for(const size of [0,-1,Infinity,NaN,1000000001])assert.equal(depthAtSize({p:cp},sol,50,size),null)
 for(const patch of [{fee:null},{note:'ticks'},{variable:true},{note:'extensions'}])assert.equal(depthAtSize({p:{...cp,...patch}},sol,50,1),null)
 assert.equal(depthAtSize({p:cp},key(3),50,1),null)
})
test('concentrated model walks both directions, clips at gaps, vault and array limits',()=>{
 const c={...cp,fee:0,venue:'Orca Whirlpool',sides:sides.map(s=>({...s,units:'100000000000',decimals:6})),
  curve:{tick:0,root:String(1n<<64n),liquidity:'1000000000000',low:-100,high:100,changes:[]}}
 const sell=(p,size,mint=sol)=>depthAtSize({p},mint,1,size)
 assert.equal(sell(c,100).output,99.99)
 assert.equal(sell(c,100,usdc).output,99.99)
 assert.equal(sell(c,10000).reason,'range')
 const gap={...c,curve:{...c.curve,changes:[[-1,c.curve.liquidity],[1,'-'+c.curve.liquidity]]}}
 for(const mint of [sol,usdc]){
  const r=sell(gap,100,mint)
  assert.equal(r.reason,'range');assert(r.coveredUsd>49&&r.coveredUsd<51)
 }
 assert.equal(sell({...c,sides:[c.sides[0],{...c.sides[1],units:'1'}]},100).reason,'vault')
 assert(sell({...c,fee:.005,feeOn:2},100).output<99.5)
})
const account=(owner,bytes)=>({owner,executable:false,space:bytes.length,data:[bytes.toString('base64'),'base64']})
const put=(buf,offset,k)=>buf.set(base58.decode(k),offset)
function classicFixture(){
 const poolBytes=Buffer.alloc(752)
 poolBytes.writeBigUInt64LE(6n);poolBytes.writeBigUInt64LE(25n,176);poolBytes.writeBigUInt64LE(10000n,184)
 poolBytes.writeBigUInt64LE(17n,192)
 const accounts=new Map()
 for(const [i,mint] of [sol,usdc].entries()){
  const vault=key(10+i),mb=Buffer.alloc(82),vb=Buffer.alloc(165)
  put(poolBytes,336+i*32,vault);put(poolBytes,400+i*32,mint)
  mb[44]=i?6:9;mb[45]=1;put(vb,0,mint);vb[108]=1;vb.writeBigUInt64LE(500n,64)
  accounts.set(mint,account(token,mb));accounts.set(vault,account(token,vb))
 }
 return {accounts,poolBytes}
}
test('pool program, exact vault mint, initialized state and fees are checked',()=>{
 const {accounts,poolBytes}=classicFixture()
 assert.throws(()=>poolLayout(id,account(token,poolBytes)))
 const layout=poolLayout(id,account(classic,poolBytes))
 const r=inspectPool(layout,accounts,null,1)
 assert.equal(r.sides[0].units,'483');assert.equal(r.fee,.0025)
 accounts.set(key(10),accounts.get(key(11)))
 assert.throws(()=>inspectPool(layout,accounts,null,1))
})
test('Whirlpool tick data must identify this pool, array and program',async()=>{
 const layout={id,spacing:4,count:88,program:orca,tick:-1}
 const ref=await tickKey(layout)
 assert.equal(ref.start,-352)
 const bytes=Buffer.alloc(9988)
 bytes.set(Buffer.from('4561bdbe6e0742bb','hex'));bytes.writeInt32LE(-352,8);put(bytes,9956,id)
 bytes[12]=1;bytes.writeBigInt64LE(10n,13)
 assert.deepEqual(tickWindow(layout,ref,account(orca,bytes)).changes,[[-352,'10']])
 assert.throws(()=>tickWindow(layout,{...ref,start:0},account(orca,bytes)))
 assert.throws(()=>tickWindow(layout,ref,account(classic,bytes)))
 put(bytes,9956,key(2));assert.throws(()=>tickWindow(layout,ref,account(orca,bytes)))
})
test('reads are bounded, credential-free and limited to fixed RPC methods',async()=>{
 const fail=()=>{throw Error('not reached')}
 for(const ids of [[id,id],['bad'],[],Array.from({length:6},(_,i)=>key(i))])
  await assert.rejects(observe(ids,fail),/Invalid pools/)
 let calls=0
 await assert.rejects(observe([id],async()=>{calls++;return new Response(null,{status:429})}),/RPC unavailable/)
 assert.equal(calls,1)
 const data=await observe([id],async(u,opts)=>{
  assert.equal(u,'https://solana-rpc.publicnode.com')
  assert.equal(opts.credentials,'omit')
  assert.equal(opts.referrerPolicy,'no-referrer')
  assert.equal(JSON.parse(opts.body).method,'getMultipleAccounts')
  return Response.json({result:{context:{slot:1},value:[null]}})
 })
 assert.deepEqual(data.pools,[])
})
test('selected pool reads first and survives a failed neighbor, slot floor and clock are enforced',async()=>{
 const {accounts,poolBytes}=classicFixture()
 const response=(value,slot=15)=>Response.json({result:{context:{slot},value}})
 const record=account(classic,poolBytes), ids=[id,key(20),key(21)]
 const order=[],updates=[]
 let slot=16
 const rpc=async(url,opts)=>{
  if(url.startsWith('https://api.exchange.coinbase.com/'))return Response.json({price:'50',time:new Date().toISOString()})
  const [keys,params]=JSON.parse(opts.body).params
  if(!params.minContextSlot)return response(keys.map(()=>record))
  assert.equal(params.minContextSlot,15)
  assert(keys.length<=10)
  order.push(keys[1])
  if(keys[1]===key(20))return new Response(null,{status:429})
  const clock=Buffer.alloc(40)
  clock.writeBigUInt64LE(16n)
  clock.writeBigInt64LE(BigInt(Math.floor(Date.now()/1000)),32)
  return response([account(token,clock),record,...keys.slice(2).map(k=>accounts.get(k))],slot)
 }
 const result=await observe(ids,rpc,row=>updates.push(row))
 assert.deepEqual(order,ids)
 assert.equal(result.pools.length,2)
 assert.equal(result.pools[0].id,id)
 assert.equal(result.pools[0].slot,16)
 assert(updates.some(row=>row.pools[0].id===id))
 slot=17
 await assert.rejects(observe([id],rpc),/No current snapshot/)
 slot=14
 await assert.rejects(observe([id],rpc),/No current snapshot/)
})
