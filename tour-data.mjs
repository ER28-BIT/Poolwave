// Illustrative inputs only. No live feeds, executable quotes or wallet calls.
export const examples=[
 {name:'Staking',title:'How big is your position?',instruction:'Change the dollar amount to compare your share of two staking pools.',sizes:['$500','$1,000','$2,000']},
 {name:'TX Treasury',title:'Would your whole sale fill?',instruction:'Choose a TX amount to see how far the displayed bids would take you.',sizes:['5,000 TX','10,000 TX','20,000 TX']},
 {name:'Exit history',title:'What changed in 48 hours?',instruction:'Change the sale size to see how SOL price impact moved over time.',sizes:['10 SOL','50 SOL','100 SOL']}
]
export function poolShares(i){
 const usd=[500,1000,2000][i]
 return [1250000,250000].map(depth=>10000*usd/depth)
}
export function sampleSale(i){
 const size=[5000,10000,20000][i]
 let left=size,milli=0
 for(const price of [50,49,48]){
  const fill=Math.min(left,5000)
  left-=fill
  milli+=fill*price
 }
 return {proceeds:milli/1000,filled:size-left,left}
}
// Two-hour samples, relative to the output rate for a 1 SOL sale.
export function sampleImpact(i){
 const base=[12,11,13,14,15,12,11,9,10,12,11,14,17,16,19,22,24,22,21,18,15,16,11,10,8]
 return base.map(n=>Math.round(n*[.2,1,2][i]))
}
