import {tokenKey,isKey,shortKey,dexRows} from './mint.mjs'
import {inspector} from './pool-inspector.js'
import {count} from './preview.js'
import {attachRings,describe,orbitSVG,ringDetails} from './rings.mjs'
import {installHistory} from './history-ui.mjs'
import {executionOrbit} from './scene.js'
import {react} from './worlds.js'
import {position} from './position.js'
import {setup,region,ko,suffix,localQuote,localTime} from './region-ui.js'
import {observeReferral} from './interest.js'
import {sessionTrend} from './activity.mjs'
import {activityStats,rank} from './activity.mjs'
import {markets,matching,pageFor} from './pairs.mjs'
import {txMap} from './tx-map.js'
import {reports} from './reports.js'
import {record,changes} from './timeline.mjs'
import {openLens} from './lens.js'
import {compare,tradeFeed} from './explore.js'
import {flash} from './scene.js'
import {share} from './share.js'
import {show,colors,playback} from './scene.js'
import tokens from './dist/tokens.json'
const $=id=>document.getElementById(id)
const inspect=inspector()
const renderHistory=installHistory($('executionHistory'),executionOrbit)
const paths={
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6M12 7v.4',
 down:'M5 9l7 7 7-7',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M5 5l14 14M19 5L5 19',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',pause:'M8 6v12M16 6v12',play:'M7 4l12 8-12 8z',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 1v5m0 12v5M1 12h5m12 0h5',
 pulse:'M1 12h6l3-8 4 16 3-8h6',size:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 link:'M10 5H4v15h15v-6M14 4h6v6M20 4L10 14'
}
const icon=name=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
playback(icon)
const api='https://api.geckoterminal.com/api/v2/networks/solana/'
const params=new URLSearchParams(location.search)
setup()
const isTX=params.get('token')==='TX'||params.get('network')==='tx'
const requestedMint=params.get('mint')??params.get('token')
let symbol=tokenKey(requestedMint,tokens)??'SOL'
const mintOf=key=>tokens[key]??key
const custom=()=>!Object.hasOwn(tokens,symbol)
const display=()=>custom()?shortKey(symbol):symbol
if(!isTX&&requestedMint&&tokenKey(requestedMint,tokens)&&location.protocol!=='file:'){
 const canonical=new URL(location.href)
 canonical.searchParams.delete('mint');canonical.searchParams.set('token',symbol)
 history.replaceState(null,'',canonical)
}
const market=!isTX&&markets.includes(params.get('pair'))?params.get('pair'):null
let activity=!isTX&&params.get('mode')==='activity',lastFrame
const defaultLegend=$('legend').innerHTML
function setMode(value){
 activity=value
 $('activityMode').setAttribute('aria-pressed',String(activity))
 $('liquidityMode').setAttribute('aria-pressed',String(!activity))
 $('legend').innerHTML=activity?'<span>Size · 5m swaps</span><span>Glow · turnover</span>':defaultLegend
 const url=new URL(location.href)
 if(activity)url.searchParams.set('mode','activity')
 else url.searchParams.delete('mode')
 if(location.protocol!=='file:'&&location.href!==url.href)history.replaceState(null,'',url)
 if(lastFrame)render(lastFrame,live)
}
if(!isTX){
 $('modes').hidden=false
 $('liquidityMode').onclick=()=>setMode(false)
 $('activityMode').onclick=()=>setMode(true)
 setMode(activity)
}
let all=[],page=0
if(market){
 symbol=market.split('-')[0]
 const url=new URL(location.href)
 url.searchParams.set('token',symbol)
 history.replaceState(null,'',url)
 document.title=market.replace('-',' / ')+(ko?' · 풀웨이브':' · Poolwave')
 document.body.classList.add('paired')
}
$('pairs').hidden=isTX
$('pairs').onclick=()=>{
 modal('Solana pairs','<p>Compare pools by reserve size and recent activity. Prices are in USD for the first asset.</p><div class="choices">'+markets.map(m=>'<a href="/?token='+m.split('-')[0]+'&pair='+m+suffix+(activity?'&mode=activity':'')+'">'+m.replace('-',' / ')+' ↗</a>').join('')+'</div>')
}
if(!isTX)observeReferral($('fortisx-preview'))
let pools=[],active=0,at,live=false,epoch=0,loading=false,historyTimer
let pinned=params.get('pool')
if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pinned||''))pinned=null
const cached=new Map(),candles=new Map()
const compact=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',notation:'compact',maximumFractionDigits:2})
const price=v=>'$'+Number(v).toLocaleString('en-US',{maximumSignificantDigits:6,minimumFractionDigits:2})
const names={orca:'Orca',raydium:'Raydium','raydium-clmm':'Raydium CLMM',meteora:'Meteora','meteora-dlmm':'Meteora DLMM',pumpswap:'PumpSwap'}
function parse(rows){
 return rank(rows.map(({attributes:a,relationships:r,provider})=>{
  if(!a||!isKey(a.address)||typeof a.name!=='string'||typeof r?.dex?.data?.id!=='string'||
   ![r.base_token?.data?.id,r.quote_token?.data?.id].every(id=>typeof id==='string'&&id.startsWith('solana_')&&isKey(id.slice(7))))return null
  const dex=r.dex.data.id,base=r.base_token.data.id==='solana_'+mintOf(symbol)
  if(!base&&r.quote_token.data.id!=='solana_'+mintOf(symbol))return null
  const m=a.transactions?.m5
  if(!m||!activityStats(m))return null
  return {provider,assets:[r.base_token.data.id,r.quote_token.data.id],id:a.address,name:a.name.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,64),dex:Object.hasOwn(names,dex)?names[dex]:dex.slice(0,28),base,activity,price:Number((base?a.base_token_price_usd:a.quote_token_price_usd)??a.token_price_usd),liq:Number(a.reserve_in_usd),vol:Number(a.volume_usd?.h24),missingVolume:a.volume_usd?.h24==null,buys:m.buys,sells:m.sells,swaps:m.buys+m.sells,delta:base?a.price_change_percentage?.h24:null}
 }).filter(p=>p&&p.liq>0&&p.price>0&&Number.isFinite(p.price)&&Number.isFinite(p.liq)&&Number.isFinite(p.vol)&&p.vol>=0),activity)
}
async function request(url){
 const response=await fetch(window.localAssets?.[url]??url,{signal:AbortSignal.timeout(11000)})
 if(!response.ok)throw Error(response.status)
 return response.json()
}
function stamp(){return localTime(at)}
function change(el,v){
 el.textContent=v==null?'':(v>0?'+':'')+Number(v).toFixed(2)+'%'+(el.id==='change'?' 24h':'')
 el.style.color=Number(v)>=0?'#61f2c7':'#ff8aa2'
}
function plot(list,p){
 const canvas=$('chart'),w=canvas.width=600,h=canvas.height=180,c=canvas.getContext('2d')
 const vals=list?.map(row=>Number(row[4])).reverse()||[]
 if(vals.length<2){
  $('charttitle').textContent='Swap count · 5m'
  $('delta').textContent=''
  c.font='26px Plex';c.fillStyle='#9caac6'
  for(const [i,v] of [p.buys,p.sells].entries()){
   c.fillText(ko?(i?'매도':'매수'):(i?'Sells':'Buys'),0,56+80*i);c.fillStyle=i?'#ff8aa2':'#60ecc5'
   c.fillRect(105,34+80*i,490*v/Math.max(1,p.buys,p.sells),20);c.fillStyle='#9caac6'
  }
  return
 }
 $('charttitle').textContent=display()+' price · '+vals.length+'h'
 change($('delta'),p.delta)
 const low=Math.min(...vals),high=Math.max(...vals),color=vals.at(-1)>=vals[0]?'#54edc6':'#ff879e'
 const points=vals.map((v,i)=>[i*(w-16)/(vals.length-1)+8,high===low?90:165-150*(v-low)/(high-low)])
 c.beginPath();points.forEach(pt=>c.lineTo(...pt));c.strokeStyle=color;c.lineWidth=4;c.lineJoin='round';c.stroke()
 c.lineTo(w-8,h);c.lineTo(8,h);const gradient=c.createLinearGradient(0,0,0,h)
 gradient.addColorStop(0,color+'55');gradient.addColorStop(1,color+'00');c.fillStyle=gradient;c.fill()
 c.fillStyle=color;c.beginPath();c.arc(...points.at(-1),6,0,7);c.fill()
}
const track=tradeFeed(request,api,flash,$('trade'))
$('compare').onclick=()=>compare(market?all:pools,market?page*5+active:active,display(),$('fresh').textContent,compact,price,modal)
const sessions=new Map()
let replay=false,interval,baseline
function frames(){
 if(!sessions.has(symbol))sessions.set(symbol,[])
 return sessions.get(symbol)
}
function stop(){
 clearInterval(interval);interval=null
 $('run').textContent='Play'
}
function seek(i){
 const frame=frames()[i]
 if(!frame)return
 replay=true
 $('seek').value=i
 render(frame,false)
}
$('seek').oninput=()=>{stop();seek(Number($('seek').value))}
$('run').onclick=()=>{
 if(interval)return stop()
 if(!replay||Number($('seek').value)===frames().length-1)seek(0)
 $('run').textContent='Pause'
 interval=setInterval(()=>{
  const i=Number($('seek').value)+1
  seek(i)
  if(i>=frames().length-1)stop()
 },2400)
}
$('now').onclick=()=>{
 stop();replay=false
 render(frames().at(-1),false)
 refresh()
}
$('report').onclick=()=>reports(symbol,modal,$('positionLab').hidden?1000:
 Number($('positionValue').textContent.replace(/[$,]/g,'')))
$('executionMode').onclick=$('routes').onclick=()=>openLens(symbol,modal)
function choosePool(i){
 pinned=null
 $('warning').hidden=true
 select(i);react()
}
function select(i){
 active=i;const p=pools[i];if(!p)return
 const ring=p.ring??Array(6).fill(null)
 const readout=$("ringReadout")
 readout.innerHTML=orbitSVG(ring)+"<span>Reserve history · "+describe(ring[5])+"<small>"+ring.filter(Boolean).length+" of 6 intervals · Ring guide ↗</small></span>"
 readout.onclick=()=>{count("pro_ring_explore");modal("Reserve history",ringDetails(ring))}
 $('details').hidden=false
 $('isolate').hidden=false
 $('report').hidden=$('routes').hidden=replay||custom()||['USDC','XSGD'].includes(symbol)||location.protocol==='file:'
 $('stakelens-assessment').parentNode.hidden=replay
 $('shift').textContent=p.move==null?'Waiting for a second observation':(p.move>0?'+':'')+compact(p.move)+' liquidity vs '+baseline
 $('shift').style.color=p.move==null||!p.move?'#bdc7de':p.move>0?'#67ffce':'#ff89ab'
 $('focus').style.setProperty('--tone',colors[i]);$('pair').textContent=p.name
 $('dex').textContent=p.dex;$('dex').insertAdjacentHTML('beforeend',icon('link'))
 $('dex').href='https://www.geckoterminal.com/solana/pools/'+p.id
 $('source').href=market?api+'pools/'+p.id:api+'tokens/'+mintOf(symbol)+'/pools?page=1'
 $('source').innerHTML='Data by CoinGecko · GeckoTerminal '+icon('link')
 if(p.provider==='dexscreener'){
  $('dex').href='https://dexscreener.com/solana/'+p.id
  $('source').href='https://api.dexscreener.com/token-pairs/v1/solana/'+mintOf(symbol)
  $('source').innerHTML='Pool data by DEX Screener '+icon('link')
 }
 $('liq').textContent=compact(p.liq);$('vol').textContent=compact(p.vol)
 for(const k of ['liq','vol'])$(k).title=price(p[k])
 $('swaps').textContent=p.swaps.toLocaleString()
 $('buy').textContent=p.buys+' buys';$('sell').textContent=p.sells+' sells'
 $('split').firstElementChild.style.width=(p.swaps?100*p.buys/p.swaps:0)+'%'
 $('split').hidden=!p.swaps
 localQuote(p,!replay&&(live||(lastFrame?.reused&&Date.now()-Date.parse(at)<60000)),symbol,at)
 $('price').textContent=price(p.price);change($('change'),p.delta)
 $('price').title='Selected token price in this pool'
 $('prev').disabled=$('next').disabled=pools.length<2
 $('compare').disabled=(market?all:pools).length<2
 $('executionMode').hidden=$('routes').hidden
 $('pulseInfo').hidden=!activity
 if(activity){
  const stats=activityStats(p)
  const trend=sessionTrend(frames(),p.id,at)
  $('turnHistory').textContent=trend?
   trend.points.length+' readings since '+localTime(trend.points[0].at).slice(11)+' · turnover '+(trend.change>0?'+':'')+trend.change.toFixed(2)+'× · lowest reserves '+(trend.low*100).toFixed(1)+'% vs first':
   'Session trend needs two live readings for this pool.'
  const graph=$('turnGraph')
  graph.hidden=!trend
  if(trend){
   const ctx=graph.getContext('2d'),vals=trend.points.map(x=>x.ratio)
   const max=Math.max(...vals),min=Math.min(...vals)
   ctx.clearRect(0,0,300,44);ctx.beginPath()
   vals.forEach((v,i)=>ctx.lineTo(3+i*294/(vals.length-1),max===min?22:40-(v-min)/(max-min)*36))
   ctx.strokeStyle='#81efcf';ctx.lineWidth=2;ctx.stroke()
  }
  $('pulseCount').textContent=p.swaps.toLocaleString()+' swaps · 5 min'
  $('pulseMix').textContent=stats.buyShare===null?'No swaps in this window':Math.round(stats.buyShare*100)+'% buys · '+p.name.split(' / ')[0]
  $('pulseRatio').textContent=p.missingVolume||stats.turnover===null?'Turnover unavailable':stats.turnover.toFixed(2)+'× turnover · 24h volume / reserves'
 }
 if(market){
  const url=new URL(location.href)
  url.searchParams.set('pool',p.id)
  history.replaceState(null,'',url)
  $('range').textContent=(page*5+1)+'–'+(page*5+pools.length)+' of '+all.length
  $('earlier').disabled=page===0
  $('later').disabled=(page+1)*5>=all.length
 }
 position(symbol,p,ko,!replay&&location.protocol!=='file:')
 track(p,live)
 show(pools,i,choosePool,compact)
 inspect(pools,p,mintOf(symbol),display(),lastFrame,live,replay)
 renderHistory(p,{replay,symbol})
 const key=symbol+p.id, prior=candles.get(key)
 plot(replay?null:(!live||Date.now()-prior?.at<300000)?prior?.list:null,p)
 clearTimeout(historyTimer)
 if(!live||Date.now()-prior?.at<300000)return
 historyTimer=setTimeout(async()=>{
  try{
   const {data}=await request(api+'pools/'+p.id+'/ohlcv/hour?aggregate=1&limit=24&currency=usd&token='+(p.base?'base':'quote'))
   const list=data.attributes.ohlcv_list
   candles.set(key,{at:Date.now(),list})
   if(p===pools[active])plot(list,p)
  }catch{ /* The pool response already provides five-minute activity. */ }
 },450)
}
function turnPage(step){
 const next=page+step
 if(next<0||next*5>=all.length)return
 page=next;pinned=null;pools=all.slice(page*5,page*5+5)
 $('warning').hidden=true
 select(0)
}
$('earlier').onclick=()=>turnPage(-1)
$('later').onclick=()=>turnPage(1)
function render(data,isLive){
 const parsed=parse(data.data)
 if(!parsed.length)throw Error('No priced pools')
 lastFrame=data
 const id=pinned||pools[active]?.id
 if(market){
  all=parsed
  page=pageFor(all,id)
  $('marketNav').hidden=false
  $('marketStats').textContent=all.length+(all.length===1?' pool · ':' pools · ')+compact(all.reduce((n,p)=>n+p.liq,0))+' reserves'
  $('coverage').textContent=(data.reused?'Recent tab data · refresh for live. ':'')+(data.partial?'Partial · one feed unavailable. ':'')+(activity?'Ranked by 5m swaps. ':'Ranked by 24h volume. ')+'First-page results and shared pool. Sizes relative to this page.'
 }
 pools=parsed.slice(page*5,page*5+5)
 const requested=parsed.find(p=>p.id===pinned)
 if(requested&&!pools.includes(requested))pools[4]=requested
 $('warning').hidden=!pinned||!!requested
 if(isLive)record(frames(),data)
 const n=frames().length,idx=replay?Number($('seek').value):n-1
 const prior=frames()[idx-1]
 attachRings(market?all:pools,frames(),idx,data)
 changes(market?all:pools,prior&&frames()[idx]===data?parse(prior.data):[])
 baseline=prior?localTime(prior.at).slice(11):''
 $('seek').max=Math.max(0,n-1)
 $('seek').value=Math.max(0,idx)
 $('run').disabled=$('seek').disabled=n<2
 $('now').hidden=!replay
 $('moment').textContent=(replay?'Replay · '+localTime(data.at).slice(11):n<2?'Replay starts after two live readings':n+' / 60 observations this session')
 $('fresh').disabled=replay
 document.body.classList.toggle('replaying',replay)
 at=data.at;live=isLive
 for(const [id,list] of Object.entries(data.history||{}))candles.set(symbol+id,{list,at:0})
 $('fresh').classList.toggle('live',live)
 $('fresh').textContent=live?'Live · '+stamp().slice(11):(replay?'Replay · ':'Saved · ')+stamp()
 $('fresh').title='Refresh · '+stamp()
 $('snap').disabled=false
 select(Math.max(0,pools.findIndex(p=>p.id===id)))
}
async function poolFeed(k,reset){
 const turnKey=symbol
 const url=api+'tokens/'+mintOf(k)+'/pools?page=1'
 const id='pw.feed.v1.'+mintOf(k)
 if(market&&reset){
  try{
   const entry=JSON.parse(sessionStorage.getItem(id))
   const age=Date.now()-entry.time
   if(age>=0&&age<45000&&Array.isArray(entry.data))return {...entry,reused:true}
  }catch{}
 }
 let data
 try{
  data=(await request(url)).data
  if(!Array.isArray(data)||(!Object.hasOwn(tokens,k)&&!parse(data).length))throw Error('No priced pools')
 }catch(error){
  if(Object.hasOwn(tokens,k)||turnKey!==symbol)throw error
  data=dexRows(await request('https://api.dexscreener.com/token-pairs/v1/solana/'+k),k)
 }
 const entry={data,time:Date.now()}
 try{sessionStorage.setItem(id,JSON.stringify(entry))}catch{}
 return entry
}
async function refresh(reset=false){
 if(!reset&&(loading||replay))return
 const turn=++epoch,key=symbol
 loading=true
 if(reset){
  $('executionMode').hidden=true;localQuote(null,false);lastFrame=null;stop();replay=false;$('fresh').disabled=false;$('isolate').hidden=true
  document.body.classList.remove('replaying')
  inspect([],null);position(null,null,ko,false);track(null,false);pools=[];$('details').hidden=true;show([],0,select,compact)
  $('snap').disabled=true;$('symbol').textContent=market?market.replace('-',' / '):display()
  $('symbol').classList.toggle('mintKey',custom())
  $('choose').title=custom()?key:'Select a token or paste a mint'
  $('coin').innerHTML=coin(key);$('price').textContent=$('change').textContent=''
  $('fresh').textContent='Fetching pools…';$('fresh').classList.remove('live')
  if(!market&&!custom()){
   try{
    const local=cached.get(key)||await request('data/'+key+'.json')
    if(turn===epoch)render(local,false)
   }catch{}
  }
 }
 if(turn!==epoch)return
 try{
  const feeds=await Promise.allSettled((market?market.split('-'):[key]).map(k=>poolFeed(k,reset)))
  const available=feeds.filter(x=>Array.isArray(x.value?.data)).map(x=>x.value.data)
  if(turn!==epoch)return
  const limited=feeds.some(x=>x.reason?.message==='429')
  if(!available.length){
   if(market&&limited&&!pools.length&&!replay){
    $('fresh').textContent='Rate limited · Try again in a minute'
    return
   }
   throw Error('No feeds')
  }
  const reused=feeds.some(x=>x.value?.reused)
  const observed=Math.min(...feeds.filter(x=>x.value).map(x=>x.value.time))
  const res={data:market?matching(available,market,tokens):available[0]}
  if(turn!==epoch)return
  const wanted=pinned
  if(wanted&&!res.data.some(row=>row.attributes.address===wanted)){
   try{
    const one=await request(api+'pools/'+wanted)
    if(one.data?.attributes?.address===wanted&&wanted===pinned&&(!market||matching([[one.data]],market,tokens).length))res.data.push(one.data)
   }catch{}
  }
  if(turn!==epoch)return
  if(custom()&&!parse(res.data).length&&!pools.length&&!replay){
   $('fresh').textContent='No priced pools for this mint · Retry'
   return
  }
  if(market&&!res.data.length&&!pools.length&&!replay){
   $('fresh').textContent=limited?'Rate limited · Retry in a minute':
    available.length<feeds.length?'Partial data · Retry':'No first-page matches · Retry'
   return
  }
  const data={at:new Date(observed).toISOString(),data:res.data,partial:available.length<feeds.length,reused}
  if(replay)return
  render(data,!reused);cached.set(key,data)
 }catch{
  if(turn===epoch&&!replay){
   track(null,false);live=false;if(pools[active]){localQuote(pools[active],false);inspect(pools,pools[active],mintOf(symbol),display(),lastFrame,false,false)};$('fresh').classList.remove('live')
   $('fresh').textContent=pools.length?'Saved · '+stamp():'Unavailable · Retry'
   if(market&&pools.length)$('coverage').textContent='Refresh incomplete · showing previous results.'
  }
 }finally{if(turn===epoch)loading=false}
}
function coin(k){return k==='SOL'?'<i class="sol"></i>':k==='USDC'?'$':k.slice(0,1)}
$('fresh').onclick=()=>refresh()
$('prev').onclick=()=>choosePool((active+pools.length-1)%pools.length)
$('next').onclick=()=>choosePool((active+1)%pools.length)
function modal(title,body){
 $('title').textContent=title;$('content').innerHTML=body;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0
}
$('close').onclick=()=>$('modal').close()
$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()}
$('choose').onclick=()=>{
 modal('Select an asset',`<form id="mintSearch">
 <label for="mintInput">Solana token mint</label>
 <div><input id="mintInput" type="text" placeholder="Paste mint" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="mintHelp"><button class="action" type="submit">Explore</button></div>
 <small id="mintHelp">Use a public mint address only. Pool availability varies.</small></form>`+Object.entries({...tokens,TX:'TX DEX / USTX'}).map(([k,id])=>'<button class="pick" data-token="'+k+'"><span class="coin">'+coin(k)+'</span>'+k+'<small>'+(k==='TX'?id:id.slice(0,5)+'…'+id.slice(-5))+'</small></button>').join(''))
 const field=$('mintInput')
 if(custom()&&!isTX)field.value=symbol
 $('mintSearch').onsubmit=e=>{
  e.preventDefault()
  const mint=field.value.trim()
  if(!isKey(mint)){
   $('mintHelp').setAttribute('role','alert')
   $('mintHelp').textContent='Enter a Solana mint that decodes to 32 bytes in base58.'
   field.focus();return
  }
  pick(tokenKey(mint,tokens))
 }
 document.querySelectorAll('.pick').forEach(el=>el.onclick=()=>pick(el.dataset.token))
 function pick(key){
  if(market||isTX||key==='TX'){location.assign('/?token='+key+(key==='TX'?'':suffix)+(activity&&key!=='TX'?'&mode=activity':''));return}
  symbol=key;pinned=null;$('fresh').onclick=()=>refresh();$('warning').hidden=true;params.delete('pool');$('modal').close()
  if(location.protocol!=='file:')window.history.replaceState(null,'','?token='+symbol+suffix+(activity?'&mode=activity':''));refresh(true)
 }
}
$('mintPick').hidden=isTX
$('mintPick').onclick=()=>{$('choose').click();$('mintInput').focus();$('mintInput').select()}
$('guide').onclick=()=>ko?modal('풀 지도 사용법','<p>자산이나 거래쌍을 선택하고 구를 눌러 풀을 비교하세요. 좌우로 드래그하면 지도가 회전합니다.</p><p>유동성 모드에서는 구의 크기가 풀의 달러 기준 유동성을 나타냅니다. 화면마다 상대적인 크기로 표시되며, 24시간 거래량순으로 정렬됩니다.</p><p>거래 활동 모드에서는 최근 5분 거래 수가 많을수록 구가 큽니다. 청록색은 매수, 분홍색은 매도 비율입니다. 기준은 풀 이름의 첫 번째 토큰입니다. 밝기는 24시간 거래량을 현재 유동성으로 나눈 회전율을 나타냅니다.</p><p>체결 비교는 해당 자산의 예상 매도 금액을 두 경로에서 비교합니다. 선택한 풀에만 한정되지 않습니다. 원화 환산값은 일일 환율 기준이며 국내 거래소의 호가가 아닙니다.</p><p>최근 관측값은 이 탭에서 최대 60개까지 재생할 수 있습니다. TX 화면과 외부 서비스는 영어로 제공됩니다.</p>'):modal('Reading the pool map',`
<p>Choose a Solana token or paste its mint. Tap a sphere to inspect the pool. Drag to rotate.</p>
<p><b>✓ Verified backing</b> compares on-chain SOL, USDC and USDT vault balances with reported liquidity. <b>! Thin backing</b> falls below the coverage threshold. <b>≠</b> indicates a mismatch. <b>?</b> means unverified. Open Vaults &amp; calculation for the thresholds and source accounts. Token names can be imitated.</p>
<p><b>Pool depth</b> models a sale into the selected pool. Compare live quotes can use different pools. Unsupported fees or ranges are left unquoted.</p>
<p><b>Activity</b> ranks and sizes spheres by five-minute swaps. The ring shows buys in teal and sells in pink for the first token in the pool. Glow increases with 24-hour volume divided by current reserves, up to 10×. Turnover measures trading intensity, not returns or wallet counts.</p><p><b>Liquidity mode size</b> reflects reported USD liquidity on a cube-root scale, with a minimum radius for visibility. The map shows up to five pools ranked by 24-hour volume from the first results page. Opening a shared link reserves a spot for that pool. Colors distinguish pools.</p>
<p>Curves connect the selected pool to pools with a shared asset. Brighter links share both assets. Teal trails move inward when reported USD liquidity rises, pink outward when it falls. Prices can move these totals without any transfers.</p><p>Replay keeps the last 60 successful readings per asset in this tab. Playback steps through observations, regardless of elapsed time. Latest resumes updates.</p><p>Drag to rotate. Hover, focus or tap a sphere to preview its activity. Compare two pools from one snapshot. A bright ring marks a newly sampled base-token trade from the last minute, inward for buys and outward for sells. Samples refresh every 20 seconds for the selected live pool.</p><p><b>Pulse speed</b> increases with swaps in the last five minutes. Green particles spiral inward for buys and pink particles spiral outward for sells. Their proportions reflect aggregate counts. Buys and sells refer to the first token in each pair. Price and hourly closes refer to your selected token. The 24h change appears for base tokens.</p>
<p>CoinGecko’s public GeckoTerminal feed refreshes every minute. Saved views show the original retrieval time in UTC. Use Snapshot to save a still or share the live pool link.</p>`)
function snapshot(){
 const p=pools[active], canvas=document.createElement('canvas')
 const captured=stamp()
 canvas.width=1200;canvas.height=675
 const c=canvas.getContext('2d')
 c.fillStyle='#070c1c';c.fillRect(0,0,1200,675)
 function text(label,x,y,size,color='#f2f5ff',max=610){
  c.fillStyle=color;c.font='bold '+size+'px Manrope';c.fillText(label,x,y,max)
 }
 text(ko?'풀웨이브   /   솔라나':'Poolwave by MeasureTwice   /   Solana',55,70,27,'#66f6d1')
 text(p.name,55,185,64)
 text(p.dex+'   ·   '+display()+' '+price(p.price),55,245,28,'#c2cce2')
 ;[[ko?'유동성':'Liquidity',compact(p.liq)],[ko?'24시간 거래량':'24h volume',compact(p.vol)],[ko?'5분 거래 건수':'5m swaps',p.swaps]].forEach(([k,v],i)=>{
  text(k,55,340+i*64,26,'#a7b1ca');text(v,315,340+i*64,30)
 })
 const backing=p.proof
 if(live&&backing?.ratio!=null&&Date.now()-backing.at<90000){
  text('Vault coverage  '+compact(backing.usd)+' in '+backing.anchors.join(' + ')+'  /  '+(backing.ratio*100<.01?'<0.01':(backing.ratio*100).toFixed(2))+'%',55,515,20,backing.status==='backed'?'#66f6d1':'#ffd394')
 }
 text((ko?(replay?'다시보기':live?'관측':'저장됨'):replay?'Replay':live?'Observed':'Saved')+'   '+stamp(),55,565,21)
 text(p.provider==='dexscreener'?'Data by DEX Screener':'Data by CoinGecko / GeckoTerminal',55,615,20,'#a7b1ca')
 const selected=new Image()
 const source='gem'+[4,2,5,1,3][active]+'.webp'
 const link=new URL(location.href);link.search='';link.searchParams.set('token',symbol);link.searchParams.set('pool',p.id);if(market)link.searchParams.set('pair',market);if(activity)link.searchParams.set('mode','activity');link.searchParams.set('region',region)
 const tone=colors[active],name='Poolwave-'+symbol+'-'+Date.parse(at)+'.png'
 selected.onload=()=>{
  const glow=c.createRadialGradient(910,330,130,910,330,300)
  glow.addColorStop(0,tone+'70');glow.addColorStop(1,tone+'00')
  c.fillStyle=glow;c.fillRect(605,25,610,610);c.drawImage(selected,720,140,380,380)
  text(p.id,675,615,17,'#a7b1ca',475)
  const url=canvas.toDataURL('image/png')
  modal('Share snapshot','<img alt="Timestamped pool snapshot" src="'+url+'"><div class="row"><a class="action" download="'+name+'" href="'+url+'">Save PNG</a><button id="copy">Copy live link</button></div><p>The PNG captures these figures. The link opens the current market view.</p>')
  if(location.protocol==='file:'){
   $('copy').textContent='Open pool'
   $('copy').onclick=()=>window.open('https://www.geckoterminal.com/solana/pools/'+p.id,'_blank','noopener')
   $('content').lastElementChild.textContent='The PNG captures these figures. Open pool shows the current market on GeckoTerminal.'
   return
  }
  share(canvas,p,link,captured,name)
  $('copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(link.href);$('copy').textContent='Link copied'}
   catch{const input=document.createElement('input');input.value=link.href;$('copy').replaceWith(input);input.select()}
  }
 }
 selected.src=window.localAssets?.[source]??source
}
$('snap').onclick=snapshot
if(isTX){
 const links=document.querySelectorAll('.chains a');links[0].removeAttribute('aria-current');links[1].setAttribute('aria-current','page')
 document.title='TX / USTX · Poolwave'
 txMap(modal)
}else{
if(requestedMint&&!market&&!tokenKey(requestedMint,tokens)){
 $('symbol').textContent='Choose mint'
 $('snap').disabled=true
 $('fresh').textContent='Invalid mint · Choose another asset'
 $('fresh').onclick=()=>$('choose').click()
 $('choose').click()
 $('mintHelp').textContent='Invalid mint. Paste a public Solana token mint or choose an asset.'
 $('mintHelp').setAttribute('role','alert')
}else refresh(true)
setInterval(()=>{if(!document.hidden&&epoch)refresh()},60000)
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&Date.now()-Date.parse(at)>60000)refresh()
})

}
