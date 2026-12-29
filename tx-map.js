import {balance,observation,update,compare,report} from './dist/tx-research.mjs'
import {allocation} from './tx-fill.mjs'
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
 <div class="switch"><button id="explore">Explore</button><button id="simulate">Simulate</button><a id="depth">Depth ↗</a></div>
 <div class="switch"><button id="bids">Bids · Sell TX</button><button id="asks">Asks · Buy TX</button></div>
 <div id="stamp" role="status"></div>
 <section id="txTrade">
 <label for="txSize">Position size in TX</label><input id="txSize" inputmode="decimal" maxlength="25" value="1000">
 <div class="switch" id="presets"><button data-q="100">100</button><button data-q="1000">1K</button><button data-q="10000">10K</button><button data-q="100000">100K</button></div>
 <strong id="total"></strong><div id="fill" aria-live="polite"></div>
 <small>Teal ring · full level used. Violet dashes · partial. Dim · unused. Visible orders only, excluding fees and trading restrictions.</small>
 <div class="switch"><button id="save">Save comparison</button><button id="clear">Clear</button></div>
 <small id="past" role="status"></small></section>
 <details id="research"><summary>Depth history &amp; research</summary>
 <small>Visible TX within 1% of the best price on this side. Samples every 15 minutes while open. Stored locally for 31 days. Gaps stay blank.</small>
 <div id="trend"></div><button id="erase">Clear history</button>
 <button id="exportTX">Export JSON</button>
 <small>Includes the simulated size. Unsigned and for local evaluation.</small><a href="/tx-research.md" target="_blank" rel="noopener">Agent guide ↗</a></details>
 <details id="wallet"><summary>Simulate my TX balance</summary>
 <small>Read only. Sends the public address to rest.mainnet-1.tx.org. No signatures. Private size stays out of links and saved comparisons. Spendable TX can exceed tradable TX.</small>
 <input id="accountTX" aria-label="Public TX address" placeholder="core1…" autocomplete="off" spellcheck="false">
 <button id="lookup">Use address</button> <button id="keplr">Use Keplr</button>
 <button id="resetTX">Reset size</button><small id="feedback" role="status"></small></details>
 <div id="chosen"></div>
 <div class="switch"><button id="backPage">‹ Prev</button><span id="pages"></span><button id="morePage">More ›</button></div>
 <small id="explain">Each sphere is a price level. Tap one to see depth or simulate a position.</small>`
 let trading=query.get('view')==='simulate'
 const key='pw.tx.v1'
 let past=[]
 try{past=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x&&typeof x.at==='string'&&typeof x.size==='string'&&Number.isFinite(+x.total)).slice(0,20)}catch{}
 const initial=query.get('size')??past[0]?.size
 document.querySelector('main').append(panel)
 if(simulate(initial||'','sell',[]))$('txSize').value=initial
 if(!query.has('side')&&past.length)sell=past[0].sell===true
 let privateSize=false
 const storage='pw.tx.depth.v1'
 let samples=[[],[]]
 function capture(next){
  try{
   const raw=JSON.parse(localStorage.getItem(storage)||'[[],[]]')
   samples=[true,false].map((bid,i)=>update(Array.isArray(raw?.[i])?raw[i]:[],observation(next,bid)))
   localStorage.setItem(storage,JSON.stringify(samples))
  }catch{$('trend').textContent='History storage unavailable';samples=null}
 }
 $('erase').onclick=()=>{
  try{localStorage.removeItem(storage);samples=[[],[]];estimate()}catch{$('trend').textContent='Storage unavailable'}
 }
 function historyView(live,r,input){
  const current=live?observation(book,sell):null,rows=samples?.[sell?0:1]||[]
  if(samples)$('trend').textContent=current?'Now  '+quantity(BigInt(current.depth))+' TX · '+rows.length+' samples\n'+
   [24,168,720].map((h,i)=>{
    const match=compare(rows,current,h),delta=BigInt(match?.delta||0)
    return ['24h','7d','30d'][i]+'  '+(match?(delta<0n?'−':'+')+quantity(delta<0n?-delta:delta)+' TX':'—')
   }).join('\n'):'Waiting for a fresh, nonempty, complete side.'
  $('exportTX').disabled=!r||privateSize||!trading
  $('exportTX').onclick=()=>{
   if(!fresh(book)||privateSize||!trading)return estimate()
   const data=report(book,sell,input,rows)
   const a=document.createElement('a')
   a.download='poolwave-TX-'+Date.now()+'.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
 }
 let seq=0
 async function lookup(wallet){
  const id=++seq
  $('feedback').textContent='Reading spendable TX…'
  try{
   let addr=$('accountTX').value.trim()
   if(wallet){
    if(!window.keplr){$('feedback').textContent='Keplr unavailable. Paste a public TX address.';return}
    await window.keplr.enable('coreum-mainnet-1')
    addr=(await window.keplr.getKey('coreum-mainnet-1')).bech32Address
   }
   const amount=await balance(addr)
   if(id!==seq)return
   privateSize=true;trading=true;sell=true;page=0
   $('accountTX').value='';$('txSize').value=amount
   $('feedback').textContent='Balance snapshot loaded. Reset or choose a preset to share or export again.'
   draw()
   $('txSize').scrollIntoView({block:'center'})
  }catch{if(id===seq)$('feedback').textContent='Unable to read spendable TX. Check address, funds and network.'}
 }
 $('lookup').onclick=()=>lookup(false)
 $('keplr').onclick=()=>lookup(true)
 function release(){
  seq++;privateSize=false;$('feedback').textContent='';$('accountTX').value=''
 }
 $('resetTX').onclick=()=>{release();$('txSize').value='1000';estimate()}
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
  const input=$('txSize').value.trim(),size=simulate(input,'sell',[])?.remaining
  const r=live&&size?simulate(input,sell?'sell':'buy',side().levels):null
  const params=new URLSearchParams({side:sell?'bid':'ask'})
  historyView(live,r,input)
  if(size&&!privateSize)params.set('size',input)
  $('depth').href='/tx?view=table&market=TX-USTX&'+params
  const url='/?token=TX&'+params+(trading?'&view=simulate':'')
  if(location.search!==url.slice(1))history.replaceState(null,'',url)
  $('txTrade').hidden=!trading
  $('explain').hidden=trading
  $('simulate').setAttribute('aria-pressed',String(trading))
  $('explore').setAttribute('aria-pressed',String(!trading))
  for(const btn of $('presets').children)btn.setAttribute('aria-pressed',String(btn.dataset.q===input))
  $('total').textContent=r?.filled?(sell?'Est. proceeds ':'Est. cost ')+r.total+' USTX':''
  const best=Number(side().levels[0]?.price)
  const impact=r?.filled&&best?100*(sell?1:-1)*(1-Number(r.average)/best):null
  $('fill').classList.toggle('warn',!!r?.remaining)
  $('fill').textContent=!live?'Waiting for fresh orders. You can set a size now.':!r?'Enter a positive amount, up to six decimals.':
   'Filled '+quantity(r.filled)+' TX · Unfilled '+quantity(r.remaining)+' TX\nAverage '+(r.average?r.average+' USTX / TX':'—')+
   (impact===null?'':'\nImpact vs best '+(sell?'bid ':'ask ')+impact.toFixed(2)+'%')+' · '+r.count+' levels'
  const used=r&&trading?allocation(side().levels,r.filled):[]
  Array.from($('labels').children).forEach((el,i)=>{
   const part=used[page*5+i]
   if(!part){delete el.dataset.use;el.removeAttribute('title');return}
   el.dataset.use=part.state
   el.style.setProperty('--arc',part.pct+'%')
   el.style.setProperty('--delay',i*90+'ms')
   el.title=quantity(part.used)+' TX used'
  })
  const prev=past.find(x=>x.sell===sell&&x.size===input)
  $('clear').disabled=!past.length
  $('save').disabled=privateSize||!r?.filled||!!r.remaining||prev?.at===side().at
  $('past').textContent=prev?'Saved '+prev.at.slice(0,16).replace('T',' ')+' UTC · '+prev.total+' USTX'+
   (r&&!r.remaining?' · Change '+(Number(r.total)-Number(prev.total)).toFixed(6)+' USTX':''):'Save a fully filled estimate on this device to compare later.'
  $('save').onclick=()=>{
   if(privateSize||!fresh(book)||!r?.filled||r.remaining)return estimate()
   const next=[{sell,size:input,total:r.total,at:side().at},...past].slice(0,20)
   try{localStorage.setItem(key,JSON.stringify(next));past=next;estimate()}catch{$('past').textContent='Storage unavailable'}
  }
 }
 $('clear').onclick=()=>{try{localStorage.removeItem(key);past=[];estimate()}catch{$('past').textContent='Storage unavailable'}}
 $('simulate').onclick=()=>{trading=true;estimate()}
 $('explore').onclick=()=>{trading=false;estimate()}
 for(const btn of $('presets').children)btn.onclick=()=>{release();$('txSize').value=btn.dataset.q;page=0;draw()}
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
  sell=value;page=0;draw()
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
   const next=await directBook(pair)
   if(!fresh(next))throw Error()
   book=next;capture(next)
  }catch{notice=' · Refresh failed'}
  finally{busy=false;draw(index)}
 }
 $('fresh').onclick=refresh
 draw();refresh()
 setInterval(()=>{if(!fresh(book)&&$('fresh').classList.contains('live'))estimate()},1000)
 setInterval(refresh,45000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){estimate();if(!fresh(book))refresh()}})
}
