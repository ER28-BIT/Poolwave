// Input rows are in the displayed best-price-first order.
export function allocation(rows,filled){
 return rows.map(row=>{
  const q=BigInt(row.quantity),used=filled<q?filled:q
  filled-=used
  return {used,state:used===0n?'unused':used===q?'full':'partial',pct:Number(used*10000n/q)/100}
 })
}
