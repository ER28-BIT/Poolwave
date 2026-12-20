// Compare a frozen pair from the same response, even across background refreshes.
export function compare(rows,index,asset,asOf,format,price,modal){
 modal('Compare pools','<div id="duo"></div><p id="asof"></p>')
 const duo=document.getElementById('duo')
 document.getElementById('asof').textContent=asset+' · '+asOf+' · Snapshot'
 for(const start of [index,index===0?1:0]){
  const card=document.createElement('section'),menu=document.createElement('select')
  menu.setAttribute('aria-label',start===index?'First pool':'Second pool')
  rows.forEach((p,i)=>menu.add(new Option(p.dex+' · '+p.id.slice(0,5),i)))
  menu.selectedIndex=start
  card.append(menu)
  duo.append(card)
 }
 const menus=[...duo.querySelectorAll('select')]
 function draw(){
  menus.forEach((menu,i)=>{
   const p=rows[menu.selectedIndex],card=menu.parentNode
   for(const option of menu.options)option.disabled=option.index===menus[1-i].selectedIndex
   card.replaceChildren(menu)
   for(const [label,value] of [['Pair',p.name],[asset+' price',price(p.price)],['Liquidity',format(p.liq)],['Volume · 24h',format(p.vol)],['Swaps · 5m',p.swaps.toLocaleString()],['Buys / sells · 5m',p.buys+' / '+p.sells]]){
    const key=document.createElement('small'),val=document.createElement('b')
    key.textContent=label;val.textContent=value;card.append(key,val)
   }
  })
 }
 menus.forEach(menu=>menu.onchange=draw)
 draw()
}

// One sampled trade per poll, only while the same pool remains selected.
export function tradeFeed(request,api,flash,label){
 const seen=new Map()
 let timer,generation=0,nextRequest=0
 return (pool,live)=>{
  clearTimeout(timer)
  const run=++generation
  label.textContent=live?'Checking recent swaps…':'Saved activity · 5m totals'
  if(!live)return
  async function poll(){
   if(run!==generation)return
   try{
    if(document.hidden)return
    if(Date.now()<nextRequest){
     label.textContent='Waiting for next trade sample'
     return
    }
    nextRequest=Date.now()+20000
    const {data}=await request(api+'pools/'+pool.id+'/trades')
    if(run!==generation)return
    const trade=data.map(row=>row.attributes).filter(t=>t.tx_hash&&['buy','sell'].includes(t.kind)&&
      Date.parse(t.block_timestamp)<=Date.now()&&Date.parse(t.block_timestamp)>Date.now()-60000)
      .sort((a,b)=>Date.parse(b.block_timestamp)-Date.parse(a.block_timestamp))[0]
    if(!trade){label.textContent='No recent trade in sample';return}
    const time=new Date(trade.block_timestamp).toISOString().slice(11,19)
    const buy=trade.kind==='buy'
    label.textContent='Sample · '+(buy?'Base buy':'Base sell')+' · '+time+' UTC'
    if(seen.get(pool.id)!==trade.tx_hash){
     seen.set(pool.id,trade.tx_hash)
     flash(pool.id,buy)
    }
   }catch(error){
    if(error.message==='429')nextRequest=Date.now()+60000
    if(run===generation)label.textContent='Trade sample unavailable'
   }
   finally{if(run===generation)timer=setTimeout(poll,Math.max(1000,nextRequest-Date.now()))}
  }
  timer=setTimeout(poll,700)
 }
}
