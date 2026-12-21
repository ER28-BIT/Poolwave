import {simulate} from './depth.mjs'
import {fresh} from './tx-market.mjs'

const hour=3600000
export function observation(book,sell){
 const side=sell?book.bids:book.asks
 if(!fresh(book)||!book.direct||side.partial||!side.levels.length)return null
 // Compare quoted prices as integers, including exponent notation.
 const prices=side.levels.map(({price})=>{
  const [mantissa,e]=price.toLowerCase().split('e')
  const [a,b='']=mantissa.split('.')
  return [BigInt(a+b),Number(e||0)-b.length]
 })
 const min=Math.min(...prices.map(p=>p[1]))
 const scaled=prices.map(([n,e])=>n*10n**BigInt(e-min))
 const depth=side.levels.reduce((sum,row,i)=>sum+
  ((sell?scaled[i]*100n>=scaled[0]*99n:scaled[i]*100n<=scaled[0]*101n)?BigInt(row.quantity):0n),0n)
 return {at:Date.parse(side.at),depth:String(depth)}
}
export function update(rows,sample,now=Date.now()){
 const recent=rows.filter(x=>Number.isSafeInteger(x?.at)&&x.at>=now-31*24*hour&&x.at<=now&&/^\d{1,90}$/.test(x.depth))
 if(sample&&sample.at<=now&&(!recent.length||sample.at-recent.at(-1).at>=hour/4))recent.push(sample)
 return recent.slice(-2977)
}
export function compare(rows,current,hours){
 if(!current)return null
 const target=current.at-hours*hour
 const near=rows.filter(x=>Math.abs(x.at-target)<=hour/4).sort((a,b)=>Math.abs(a.at-target)-Math.abs(b.at-target))[0]
 return near?{...near,delta:String(BigInt(current.depth)-BigInt(near.depth))}:null
}
export function report(book,sell,size,rows=[]){
 if(!fresh(book)||!book.direct)throw Error('Fresh TX data required')
 const side=sell?book.bids:book.asks,action=sell?'sell':'buy'
 const result=simulate(size,action,side.levels)
 if(!result)throw Error('Invalid size')
 const current=observation(book,sell)
 return {version:'poolwave.tx.v1',market:'TX/USTX',action,requestedTX:size,source:'rest.mainnet-1.tx.org',
 fetchedAt:side.at,partial:!!side.partial,levels:result.count,filledMicroTX:String(result.filled),
 unfilledMicroTX:String(result.remaining),averageUSTXPerTX:result.average,totalUSTX:result.total,
 depthWithinOnePercentMicroTX:current?.depth??null,
 history:[24,168,720].map(hours=>({hours,comparison:compare(rows,current,hours)})),
 methodology:'Best displayed prices first. Depth within 1% of same-side best. Historical depth and delta in micro TX within 15 minutes of target. Fetch time, not block time.',
 limitations:'Unsigned local simulation. Excludes fees and trading restrictions. No execution or redistribution rights implied.'}
}

export async function balance(address,request=fetch){
 if(!/^core1[ac-hj-np-z02-9]{38}$/.test(address))throw Error('Invalid TX account')
 const response=await request('https://rest.mainnet-1.tx.org/cosmos/bank/v1beta1/spendable_balances/'+address+'/by_denom?denom=ucore',
 {credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)})
 if(!response.ok)throw Error('Balance unavailable')
 const {balance:b}=await response.json()
 if(b?.denom!=='ucore'||!/^\d{1,24}$/.test(b.amount)||!BigInt(b.amount))throw Error('No spendable TX')
 const n=BigInt(b.amount)
 return (n/1000000n)+'.'+String(n%1000000n).padStart(6,'0')
}

// No server-side billing or stored wallets. One fresh read per invocation.
export async function evaluateTX(action='sell',size='1000'){
 if(typeof size!=='string'||!simulate(size,action,[]))throw Error('Use sell or buy and a positive decimal TX size')
 const {directBook}=await import('./tx-direct.mjs')
 const {pair}=await import('./tx-market.mjs')
 return report(await directBook(pair),action==='sell',size)
}
