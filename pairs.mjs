export const markets=['SOL-USDC','BONK-USDC','JitoSOL-SOL','JUP-SOL','JUP-USDC','BONK-SOL','JitoSOL-USDC','JUP-JitoSOL','XSGD-USDC','XSGD-SOL']
export function matching(feeds,market,tokens){
 if(!markets.includes(market))throw Error('Unknown pair')
 const [a,b]=market.split('-').map(k=>'solana_'+tokens[k])
 const seen=new Map()
 for(const row of feeds.flat()){
  const r=row?.relationships,base=r?.base_token?.data?.id,quote=r?.quote_token?.data?.id
  const address=row?.attributes?.address
  if(!address||seen.has(address))continue
  if((a===base&&b===quote)||(b===base&&a===quote))seen.set(address,row)
 }
 return [...seen.values()]
}
export function pageFor(rows,address){
 return Math.max(0,Math.floor(rows.findIndex(p=>p.id===address)/5))
}
