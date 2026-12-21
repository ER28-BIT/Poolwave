import {pair,spheres,fresh} from './dist/tx-market.mjs'
import {directBook} from './dist/tx-direct.mjs'
import {simulate,quantity} from './dist/depth.mjs'
import saved from './dist/tx-snapshot.json'
import {show} from './scene.js'
const $=id=>document.getElementById(id)
export function txMap(modal){
 const query=new URLSearchParams(location.search)
 let sell=query.get('side')!=='ask',page=0,index=0,book=saved,busy=false,notice='Loading live orders…'
 const side=()=>sell?book.bids:book.asks
 const panel=document.createElement('aside')
 panel.id='txmap'
 panel.innerHTML=`<small>TX DEX · ORDER BOOK</small><h1>TX / USTX</h1>
 <div class="switch"><button id="bids">Bids · Sell TX</button><button id="asks">Asks · Buy TX</button></div>
 <div id="stamp" role="status"></div><div id="chosen"></div>
 <div class="switch"><button id="backPage">‹ Prev</button><span id="pages"></span><button id="morePage">More ›</button></div>
 <label for="txSize">Position size in TX</label><input id="txSize" inputmode="decimal" maxlength="25" value="1000">
 <div id="fill" aria-live="polite"></div>
 <small>Simulation across visible levels, best price first. Excludes fees and trading restrictions.</small>
 <a href="/tx?view=table&market=TX-USTX">Full depth &amp; markets ↗</a>`
 document.querySelector('main').append(panel)
 $('symbol').textContent='TX';$('coin').textContent='T'
 $('legend').textContent='Sphere size · TX at each price'
 $('space').setAttribute('aria-label','TX order book sphere map')
 $('snap').textContent='Copy link'
 $('snap').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('snap').textContent='Copied';setTimeout(()=>$('snap').textContent='Copy link',1600)}
  catch{prompt('Copy TX market URL',location.href)}
 }
 $('guide').onclick=()=>modal('TX / USTX','<p>Choose bids to sell TX or asks to buy. Each sphere is one price level. Larger spheres hold more TX on the current page. Tap to see quantity and depth. Drag to rotate. Prices are in USTX per TX.</p>')
 function estimate(){
  const live=book!==saved&&fresh(book)
  $('stamp').textContent=(live?'TX network':'Saved snapshot')+' · '+side().at.slice(0,19).replace('T',' ')+' UTC '+(side().partial?' · Partial depth ':'')+notice
  $('fresh').classList.toggle('live',live)
  $('fresh').textContent=busy?'Refreshing…':live?'Live · Refresh':'Saved · Retry'
  $('txSize').disabled=!live
  const r=live&&simulate($('txSize').value.trim(),sell?'sell':'buy',side().levels)
  $('fill').textContent=!live?'Estimates paused until fresh data arrives.':!r?'Enter a positive amount, up to six decimals.':
   'Filled  '+quantity(r.filled)+' TX\nUnfilled  '+quantity(r.remaining)+' TX\nAverage  '+(r.average?r.average+' USTX / TX':'—')+'\n'+(sell?'Proceeds  ':'Cost  ')+r.total+' USTX'
 }
 function draw(i=0){
  const rows=side().levels
  const pages=Math.max(1,Math.ceil(rows.length/5))
  page=Math.min(page,pages-1)
  const nodes=spheres(side(),sell,page)
  index=nodes[i]?i:0
  $('bids').setAttribute('aria-pressed',String(sell))
  $('asks').setAttribute('aria-pressed',String(!sell))
  $('pages').textContent=(page+1)+' / '+pages
  $('backPage').disabled=!page
  $('morePage').disabled=page+1>=pages
  $('isolate').hidden=!nodes.length
  const n=page*5+index,row=rows[n]
  $('price').textContent=rows.length?(sell?'Bid ':'Ask ')+Number(rows[0].price)+' USTX':'No orders'
  $('chosen').textContent=row?nodes[index].name+' USTX / TX\n'+quantity(BigInt(row.quantity))+' TX at this level\n'+quantity(rows.slice(0,n+1).reduce((s,r)=>s+BigInt(r.quantity),0n))+' TX cumulative':'No orders on this side.'
  show(nodes,index,draw,v=>v.toLocaleString('en-US',{maximumFractionDigits:6})+' TX')
  estimate()
 }
 function switchTo(value){
  sell=value;page=0;history.replaceState(null,'','/?token=TX&side='+(sell?'bid':'ask'));draw()
 }
 $('bids').onclick=()=>switchTo(true)
 $('asks').onclick=()=>switchTo(false)
 $('backPage').onclick=()=>{page--;draw()}
 $('morePage').onclick=()=>{page++;draw()}
 $('txSize').oninput=estimate
 async function refresh(){
  if(busy||document.hidden)return
  busy=true;notice='';estimate()
  try{
   let next
   try{
    const response=await fetch('/api/tx-depth',{cache:'no-store',signal:AbortSignal.timeout(6500)})
    if(!response.ok)throw Error()
    next=await response.json()
    if(!fresh(next))throw Error()
   }catch{next=await directBook(pair)}
   if(!fresh(next))throw Error()
   book=next
  }catch{notice=' · Refresh failed'}
  finally{busy=false;draw(index)}
 }
 $('fresh').onclick=refresh
 draw();refresh()
 setInterval(()=>{if(!fresh(book)&&!$('txSize').disabled)estimate()},1000)
 setInterval(refresh,45000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){estimate();if(!fresh(book))refresh()}})
}
