// Read only the pool, vaults, mints, configuration and tick data named by the
// on-chain pool. Never infer identities from a ticker, pool name or reported USD.
import {base58,hex} from '@scure/base'
import {getProgramDerivedAddress} from '@solana/addresses'

const whirl='whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc'
const clmm='CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK'
const cpmm='CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C'
const classic='675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8'
const pump='pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA'
const spl='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
const extensions='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb'
const check=ok=>{if(!ok)throw Error('Unsupported account')}
function read(a,owner,limit=11000){
 check(a?.owner===owner&&a.executable===false&&a.data?.[1]==='base64'&&a.space<=limit)
 const bytes=Uint8Array.from(atob(a.data[0]),c=>c.charCodeAt(0))
 check(bytes.length===a.space)
 const d=new DataView(bytes.buffer)
 const u64=i=>d.getBigUint64(i,true)
 const u128=i=>u64(i)+(u64(i+8)<<64n)
 return {bytes,len:bytes.length,kind:hex.encode(bytes.subarray(0,8)),
  u8:i=>d.getUint8(i),u16:i=>d.getUint16(i,true),u32:i=>d.getUint32(i,true),
  i32:i=>d.getInt32(i,true),u64,u128,i128:i=>BigInt.asIntN(128,u128(i)),
  key:i=>{check(i+32<=bytes.length);return base58.encode(bytes.subarray(i,i+32))}}
}

// Layouts from the Raydium v2 SDK, Whirlpool client v7 and PumpSwap IDL.
// All offsets include the Anchor discriminator where applicable.
export function poolLayout(id,a){
 const program=a?.owner
 check([whirl,clmm,cpmm,classic,pump].includes(program))
 const b=read(a,program,1544)
 let m,v,settings={}
 if(program===clmm){
  check(b.len===1544&&b.kind==='f7ede3f5d7c3de46')
  m=[73,105];v=[137,169]
  settings={venue:'Raydium CLMM',config:b.key(9),spacing:b.u16(235),count:60,
   liquidity:b.u128(237),root:b.u128(253),tick:b.i32(269),
   paused:!!(b.u8(389)&16),opens:b.u64(1080),dynamic:b.bytes.slice(1096,1130).some(Boolean),
   feeOn:b.u8(390),customFee:b.u8(390)>2,owed:[b.u64(309)+b.u64(1064),b.u64(317)+b.u64(1072)]}
 }else if(program===whirl){
  check(b.len===653&&b.kind==='3f95d10ce1806309')
  m=[101,181];v=[133,213]
  settings={venue:'Orca Whirlpool',spacing:b.u16(41),count:88,fee:b.u16(45)/1e6,
   dynamic:b.u16(43)!==b.u16(41),liquidity:b.u128(49),root:b.u128(65),
   tick:b.i32(81),owed:[b.u64(85),b.u64(93)]}
 }else if(program===classic){
  check(b.len===752&&[1n,6n].includes(b.u64(0)))
  m=[400,432];v=[336,368]
  settings={venue:'Raydium AMM v4',fee:Number(b.u64(176))/Number(b.u64(184)),
   owed:[b.u64(192),b.u64(200)],customFee:b.u64(0)!==6n}
 }else if(program===cpmm){
  check(b.len===637&&b.kind==='f7ede3f5d7c3de46')
  m=[168,200];v=[72,104]
  settings={venue:'Raydium CPMM',config:b.key(8),paused:!!(b.u8(329)&4),opens:b.u64(373),
   feeOn:b.u8(390),customFee:b.u8(390)>2,owed:[b.u64(341)+b.u64(357)+b.u64(397),b.u64(349)+b.u64(365)+b.u64(405)]}
 }else{
  check(b.len>=211&&b.len<=1024&&b.kind==='f19a6d0411b16dbc')
  m=[43,75];v=[139,171]
  settings={venue:'PumpSwap',dynamic:true}
 }
 const mints=m.map(b.key),vaults=v.map(b.key)
 check(new Set([id,...mints,...vaults]).size===5)
 if(settings.count)check(settings.spacing>0&&Math.abs(settings.tick)<=443636&&settings.root>0n)
 return {id,program,mints,vaults,...settings}
}

export async function tickKey(p){
 if(!p.count)return null
 const step=p.count*p.spacing,start=Math.floor(p.tick/step)*step
 const index=new Uint8Array(4)
 new DataView(index.buffer).setInt32(0,start,false)
 const seeds=['tick_array',base58.decode(p.id),p.program===whirl?String(start):index]
 const [address]=await getProgramDerivedAddress({programAddress:p.program,seeds})
 return {address,start}
}

// Stop at the edge of this array. Do not extrapolate current liquidity through
// unseen ticks, a gap with zero liquidity, or Raydium limit orders.
export function tickWindow(p,ref,account){
 const {spacing,tick,count,program,id}=p
 const b=read(account,program)
 const ray=program===clmm,dynamic=b.kind==='11d8f68ee1c7da38'
 const start=b.i32(ray?40:8)
 check(start===ref.start&&start<=tick&&tick<start+count*spacing)
 if(ray)check(b.kind==='c09b55cd31f9812a'&&b.len===10240&&b.key(8)===id)
 else if(dynamic)check(b.key(12)===id)
 else check(b.kind==='4561bdbe6e0742bb'&&b.len===9988&&b.key(9956)===id)
 const changes=[]
 let pos=ray?44:dynamic?60:12
 for(let i=0;i<count;i++){
  const idx=start+i*spacing
  if(ray){
   check(b.u64(pos+124)===0n&&b.u64(pos+132)===0n)
   if(b.u128(pos+20)>0n){
    check(b.i32(pos)===idx)
    changes.push([idx,b.i128(pos+4).toString()])
   }
   pos+=168
  }else{
   const used=b.u8(pos)
   check(used<=1)
   if(used)changes.push([idx,b.i128(pos+1).toString()])
   pos+=used||!dynamic?113:1
  }
 }
 check(pos<=b.len)
 return {low:Math.max(-443636,start),high:Math.min(443636,start+count*spacing),changes}
}

function feeFor(p,accounts){
 if(!p.config)return p.fee
 const config=read(accounts.get(p.config),p.program,512)
 check(config.kind==='daf42168cbcb2b6f')
 if(p.program===clmm)check(config.u16(51)===p.spacing)
 return (p.program===clmm?config.u32(47):Number(config.u64(12)))/1e6
}

export function inspectPool(p,accounts,ref,seconds){
 let special=false
 const sides=p.mints.map((mint,i)=>{
  const m=accounts.get(mint),v=accounts.get(p.vaults[i])
  check([spl,extensions].includes(m?.owner)&&m.owner===v?.owner)
  const mb=read(m,m.owner),vb=read(v,m.owner)
  check(mb.u8(45)===1&&mb.u8(44)<=18&&vb.u8(108)===1&&vb.key(0)===mint)
  if(m.owner===spl)check(mb.len===82&&vb.len===165)
  else{
   check((mb.len===82||mb.u8(165)===1)&&(vb.len===165||vb.u8(165)===2))
   // Extension transfer fees and transfer hooks require separate simulation.
   special=true
  }
  if([whirl,clmm,pump].includes(p.program))check(vb.key(32)===p.id)
  const units=vb.u64(64)-(p.owed?.[i]??0n)
  check(units>=0n)
  return {mint,vault:p.vaults[i],decimals:mb.u8(44),units:units.toString()}
 })
 let fee=null
 try{const f=feeFor(p,accounts);if(Number.isFinite(f)&&f>=0&&f<1)fee=f}catch{}
 const inactive=!!(p.paused||p.opens>BigInt(seconds)||p.liquidity===0n||sides.some(x=>x.units==='0'))
 const note=inactive?'inactive':p.dynamic?'variable':special?'extensions':p.customFee?'special':fee===null?'fee':null
 const result={id:p.id,venue:p.venue,sides,fee,feeOn:p.feeOn??0,variable:!!(p.dynamic||p.customFee),note}
 if(p.count&&!note){
  try{
   const window=tickWindow(p,ref,accounts.get(ref.address))
   result.curve={...window,tick:p.tick,root:p.root.toString(),liquidity:p.liquidity.toString()}
  }catch{result.note='ticks'}
 }
 return result
}
