import {orbitSVG} from './rings.mjs'
export const historyURL='https://stakelens-billing.onrender.com/research/v1/public/liquidity-history'
const venues={'58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2':'raydium','Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE':'orca'}
export const supportsHistory=id=>Object.hasOwn(venues,id)
const step=1800000
export function validated(data,now=Date.now()){
 if(data?.version!=='stakelens-public-liquidity-history-v1'||data.market!=='SOL/USDC'||data.observedOnly!==true||
  JSON.stringify(data.sizesSol)!=='[10,50,100]'||!Array.isArray(data.points)||data.points.length>673||
  !['recent','stale','unavailable'].includes(data.freshness)||!['available','unavailable'].includes(data.collectorStatus))throw Error('Invalid history')
 const slots=new Map()
 for(const p of data.points){
  const time=Date.parse(p.at),bucket=Math.floor(time/step)
  if(!Number.isFinite(time)||time>now+30000||slots.has(bucket))throw Error('Invalid observation')
  for(const v of Object.values(venues)){
   const a=p.impactBps?.[v]
   if(!Array.isArray(a)||a.length!==3||a.some(n=>!Number.isFinite(n)||n< -10000||n>=10000))throw Error('Invalid impact')
  }
  slots.set(bucket,{time,impact:p.impactBps})
 }
 return slots
}
export function model(data,pool,now=Date.now()){
 const venue=venues[pool]
 if(!venue)return null
 const points=validated(data,now),current=Math.floor(now/step)
 const latest=[...points.values()].sort((a,b)=>b.time-a.time)[0]
 const ring=Array.from({length:6},(_,i)=>{
  const end=current-6+i,start=points.get(end-1),next=points.get(end)
  return start&&next?{from:start.time,to:next.time,change:(start.impact[venue][1]-next.impact[venue][1])/10000}:null
 })
 const window=[...points].filter(([b])=>b>=current-96&&b<current)
 let missing=0,longest=0
 for(let b=current-96;b<current;b++){missing=points.has(b)?0:missing+1;longest=Math.max(missing,longest)}
 const metrics=[10,50,100].map((size,i)=>{
  const values=window.map(([,p])=>p.impact[venue][i]).sort((a,b)=>a-b),mid=Math.floor(values.length/2)
  return {size,latest:latest?.impact[venue][i],median:values.length?(values[mid]+values[Math.floor((values.length-1)/2)])/2:null,worst:values.at(-1)}
 })
 return {ring,metrics,latest:latest?.time,stale:!latest||now-latest.time>90*60000,covered:window.length,longest:longest*30}
}
export function installHistory(panel,decorate=()=>{}){
 let asset,selected,replaying=false,cached=null,loaded=0,pending
 const el=id=>panel.querySelector('#'+id)
 const change=el('changeResearch'),size=el('changeSize'),buy=el('changeBuy')
 function updateOffer(){
  change.hidden=panel.hidden||asset!=='SOL'||!supportsHistory(selected?.id)
  const guide=el('watchGuide')
  guide?.removeAttribute('href')
  if(change.hidden&&el('positionWatch'))el('positionWatch').open=false
  buy.removeAttribute('href')
  if(change.hidden||!['10','50','100'].includes(size.value))return
  if(guide){
   guide.href='https://github.com/ER28-BIT/stakelens-mcp/blob/main/examples/watch.md#'+size.value+'-sol'
   guide.textContent='Set up '+size.value+' SOL monitoring ↗'
   el('watchScope').textContent='Check '+size.value+' SOL on Raydium and Orca every 30 minutes. Review the optional 0.05 USDC report when modeled impact moves by 5 bps or more.'
  }
  const params=new URLSearchParams({product:'change',sizeSol:size.value})
  if(!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1')params.set('source',window.pwChannel?.()||'poolwave_pro')
  buy.href='https://stakelens-billing.onrender.com/checkout#'+params
 }
 size.onchange=updateOffer
 buy.onclick=()=>window.dispatchEvent(new CustomEvent('pw-pro',{detail:'pro_checkout'}))
 const jump=el('historyPosition'),range=document.getElementById('positionRange')
 if(jump)jump.onclick=()=>{
  if(!range||!range.getClientRects().length)return
  range.focus({preventScroll:true})
  range.scrollIntoView({block:'center'})
 }
 const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—'
 const utc=n=>new Date(n).toISOString().slice(0,16).replace('T',' ')+' UTC'
 function paint(){
  const pro=document.body.dataset.world==='cosmos'
  panel.hidden=!pro||replaying||!selected
  updateOffer()
  decorate(null)
  if(panel.hidden)return
  const venue=venues[selected.id],status=el('executionHistoryStatus')
  el('executionHistoryData').hidden=true
  if(!venue){status.textContent='Historical execution data currently covers two SOL/USDC pools on Raydium and Orca.';return}
  if(!cached){status.textContent=pending?'Loading validated observations…':'Historical observations unavailable. Try again shortly.';return}
  const m=model(cached,selected.id)
  status.textContent=!m.latest?'No observations yet.':(m.stale?'Historical · stale · ':'Latest validated observation · ')+utc(m.latest)+
   (cached.collectorStatus==='unavailable'?' · collector unavailable':'')
  el('executionHistoryData').hidden=false
  if(jump)jump.hidden=!range||document.getElementById('positionLab').hidden
  el('executionHistoryRing').innerHTML=orbitSVG(m.ring)
  el('executionHistoryCoverage').textContent=m.covered+' / 96 completed half-hour buckets · longest missing stretch '+m.longest+' min'
  el('executionHistoryRows').replaceChildren(...m.metrics.map(r=>{
   const tr=document.createElement('tr')
   for(const v of [r.size+' SOL',fmt(r.latest),fmt(r.median),fmt(r.worst)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}
   return tr
  }))
  el('executionHistoryNote').textContent='50 SOL size-impact ring · six completed half-hour comparisons; mint = improved, rose = worsened, gold = unchanged, dashes = missing. Median and worst use observed completed buckets in the last 48h. Size impact relative to 1 SOL; modeled pool output, excluding routing and network fees.'
  decorate(m.stale?null:m.ring)
 }
 async function refresh(){
  if(document.body.dataset.world!=='cosmos'||replaying||!venues[selected?.id]||document.hidden){paint();return}
  if(!pending&&Date.now()-loaded>60000){
   loaded=Date.now()
   pending=(async()=>{
    try{
     const r=await fetch(historyURL,{credentials:'omit',signal:AbortSignal.timeout(9000)})
     if(!r.ok)throw Error('Unavailable')
     const data=await r.json();validated(data);cached=data
    }catch{cached=null}
    finally{pending=null;paint()}
   })()
  }
  paint()
 }
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-world']})
 document.addEventListener('visibilitychange',refresh)
 setInterval(refresh,60000)
 return (p,{replay=false,symbol}={})=>{asset=symbol;selected=p;replaying=replay;void refresh()}
}
