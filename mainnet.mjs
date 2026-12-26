// Live StakeLens mainnet routes. Links only: Poolwave never signs or pays here.
// An unpaid GET returns the x402 terms for an agent wallet to inspect.
export const BILLING='https://stakelens-billing.onrender.com'
export function mainnetOffers(symbol,mint,size=1000){
 if(!mint||![100,500,1000,2000].includes(size))return[]
 const offers=[
  {id:'exit',title:'Exit check · 0.02 USDC',note:'Any-mint exit depth at your position size, via x402 on Solana or Base.',
   url:BILLING+'/research/v1/public/exit?'+new URLSearchParams({mint,positionUsd:size})},
  {id:'sample',title:'Free exit sample',note:'Synthetic sample report. No payment, no wallet.',
   url:BILLING+'/research/v1/public/exit/sample'}
 ]
 if(symbol==='SOL')offers.splice(1,0,
  {id:'sizing',title:'Signed SOL sizing · 0.05 USDC',note:'USD 1,000 to indicative SOL with timestamp and signed receipt, via x402 on Solana or Base.',
   url:BILLING+'/research/v1/public/sizing?'+new URLSearchParams({mint})})
 return offers
}
export const AUDIT_DM='https://x.com/salomouf'
