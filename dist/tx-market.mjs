export const pair={base:'ucore',quote:'uustx-core1rfxrg75fzuq5hgnnymjgsxj70d9w9cs8xuza7x',id:'85b0c003e548742f6384'}
export function fresh(book){
 return [book.bids,book.asks].every(side=>{
  const elapsed=Date.now()-Date.parse(side.at)
  return elapsed>=-15000&&elapsed<60000
 })
}
export function spheres(side,sell,page){
 return side.levels.slice(page*5,page*5+5).map(({price,quantity},i)=>({
   id:(sell?'bid':'ask')+price,name:(sell?'Bid ':'Ask ')+Number(price),dex:'TX DEX',
   liq:Number(quantity)/1e6,assets:['TX','USTX'],swaps:0,
   hint:'USTX per TX · Level '+(page*5+i+1)
 }))
}
