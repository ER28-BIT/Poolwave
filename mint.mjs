import {base58} from '@scure/base'

export function isKey(s){
 if(typeof s!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s))return false
 try{return base58.decode(s).length===32}catch{return false}
}

export function tokenKey(input,tokens){
 const value=input?.trim()
 if(Object.hasOwn(tokens,value))return value
 if(!isKey(value))return null
 return Object.keys(tokens).find(k=>tokens[k]===value)??value
}

export const shortKey=s=>s.slice(0,4)+'…'+s.slice(-4)

// GeckoTerminal may have no listing yet. Normalize only priced Solana pairs
// containing the requested mint, with the same base/quote semantics.
export function dexRows(rows,mint){
 if(!Array.isArray(rows))return []
 const seen=new Set()
 const label=token=>String(token.symbol||shortKey(token.address)).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,18)
 const relation=id=>({data:{id}})
 return rows.flatMap(p=>{
  const a=p?.baseToken,b=p?.quoteToken,id=p?.pairAddress
  if(p?.chainId!=='solana'||!isKey(id)||!isKey(a?.address)||!isKey(b?.address)||
    ![a.address,b.address].includes(mint)||a.address===b.address||seen.has(id))return []
  const usd=Number(p.priceUsd),native=Number(p.priceNative)
  if(!Number.isFinite(usd)||usd<=0||!(p.liquidity?.usd>0)||!p.txns?.m5)return []
  const quote=native>0?usd/native:null
  if(b.address===mint&&!Number.isFinite(quote))return []
  seen.add(id)
  return [{provider:'dexscreener',attributes:{
   address:id,name:label(a)+' / '+label(b),base_token_price_usd:usd,quote_token_price_usd:quote,
   reserve_in_usd:p.liquidity.usd,volume_usd:p.volume,transactions:p.txns,price_change_percentage:p.priceChange
  },relationships:{dex:relation(p.dexId),base_token:relation('solana_'+a.address),quote_token:relation('solana_'+b.address)}}]
 })
}
