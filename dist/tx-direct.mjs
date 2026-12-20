const root='https://rest.mainnet-1.tx.org/coreum/dex/v1/order-books';
const ustx='uustx-core1rfxrg75fzuq5hgnnymjgsxj70d9w9cs8xuza7x';
const unit=s=>s==='ucore'?'TX':s===ustx?'USTX':null;
const valid=s=>typeof s==='string'&&/^[A-Za-z][A-Za-z0-9:/._-]{2,127}$/.test(s);
export async function catalog(data){
 if(!Array.isArray(data?.order_books)||!data.pagination)throw Error('No catalog');
 return Promise.all(data.order_books.map(async b=>{
  const {base_denom:base,quote_denom:quote}=b;
  if(!valid(base)||!valid(quote)||base===quote)throw Error('Invalid pair');
  return {id:await pairId(base,quote),
   base,quote,baseUnit:unit(base),quoteUnit:unit(quote),supported:!base.includes('/')&&!quote.includes('/'),
   featured:base==='ucore'&&quote===ustx};
 }))
}
export function levels(data,pair,side){
 if(!Array.isArray(data?.orders)||!data.pagination||data.orders.length>100)throw Error('Invalid order page');
 const sizes=new Map();
 for(const row of data.orders){
  const p=row.price,q=row.remaining_base_quantity;
  if(row.base_denom!==pair.base||row.quote_denom!==pair.quote||row.side!=='SIDE_'+side||
    typeof p!=='string'||p.length>80||!/^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(p)||!Number.isFinite(Number(p))||Number(p)<=0||
    typeof q!=='string'||!/^\d{1,80}$/.test(q))throw Error('Unexpected order');
  if(BigInt(q)>0n)sizes.set(p,(sizes.get(p)??0n)+BigInt(q));
 }
 return {partial:!!data.pagination.next_key,orders:data.orders.length,
  levels:[...sizes.entries()].sort(([a],[b])=>(Number(a)-Number(b))*(side==='BUY'?-1:1))
   .map(([price,quantity])=>({price,quantity:quantity.toString()}))};
}

async function pairId(base,quote){
 const bytes=new TextEncoder().encode(base+' '+quote)
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash,0,10),b=>b.toString(16).padStart(2,'0')).join('')
}
async function get(path){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),15000)
 try{
  const response=await fetch(root+path,{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'})
  if(!response.ok)throw Error('TX HTTP '+response.status)
  const data=await response.json()
  return {data,at:new Date().toISOString()}
 }finally{clearTimeout(timer)}
}
export async function directCatalog(){
 const {data}=await get('?pagination.limit=100')
 return {pairs:await catalog(data),partial:!!data.pagination.next_key,direct:true}
}
export async function directBook(pair){
 const {base,quote}=pair
 if(!valid(base)||!valid(quote)||base.includes('/')||quote.includes('/')||
    await pairId(base,quote)!==pair.id)throw Error('Invalid book')
 async function read(side){
  const {data,at}=await get('/'+base+'/'+quote+'/orders?side=SIDE_'+side+'&pagination.limit=100')
  // The cross-origin response does not expose the block height.
  return {...levels(data,pair,side),at,block:null}
 }
 const [bids,asks]=await Promise.all([read('BUY'),read('SELL')])
 return {pair,bids,asks,direct:true,executable:false,spreadBps:null}
}
