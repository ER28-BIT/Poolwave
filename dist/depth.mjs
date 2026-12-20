// TX and USTX both have six decimal places. Keep quantities and price
// products exact until presentation, including scientific order prices.
const million=1000000n
export function quantity(n){
  const tail=String(n%million).padStart(6,'0').replace(/0+$/,'')
  return (n/million).toLocaleString('en-US')+(tail?'.'+tail:'')
}
function decimal(n,d,places){
  const scale=10n**BigInt(places)
  const rounded=(n*scale+d/2n)/d
  if(n && !rounded)return '<0.'+'0'.repeat(places-1)+'1'
  const tail=String(rounded%scale).padStart(places,'0').replace(/0+$/,'')
  return String(rounded/scale)+(tail?'.'+tail:'')
}
export function simulate(input,side,levels){
  if(!/^\d{1,18}(\.\d{1,6})?$/.test(input)||!['sell','buy'].includes(side))return null
  const [whole,part='']=input.split('.')
  const size=BigInt(whole)*million+BigInt(part.padEnd(6,'0'))
  if(!size)return null
  const rows=levels.map(({price,quantity})=>{
    const match=/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(price)
    if(!match||!/^\d+$/.test(quantity)||Math.abs(Number(match[3]||0))>400)throw Error()
    const fraction=match[2]||''
    const digits=BigInt(match[1]+fraction)
    if(!digits||!BigInt(quantity))throw Error()
    return {digits,places:fraction.length-Number(match[3]||0),q:BigInt(quantity)}
  })
  const places=Math.max(0,...rows.map(r=>r.places))
  for(const r of rows)r.p=r.digits*10n**BigInt(places-r.places)
  rows.sort((a,b)=>Math.sign(Number(side==='sell'?b.p-a.p:a.p-b.p)))
  let remaining=size,value=0n,count=0
  for(const row of rows){
    if(!remaining)break
    const take=remaining<row.q?remaining:row.q
    value+=take*row.p
    remaining-=take
    count++
  }
  const filled=size-remaining
  const scale=10n**BigInt(places)
  return {filled,remaining,count,average:filled?decimal(value,filled*scale,12):null,
    total:decimal(value,million*scale,6)}
}
