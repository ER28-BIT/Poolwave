;(()=>{

const names={members:'Ranked watchlist',staking:'Staking Intelligence',tx:'TX Treasury Monitor',change:'Liquidity Change'}
const box=document.createElement('dialog')
box.id='observatory'
box.setAttribute('aria-labelledby','orbTitle')
document.body.append(box)
const make=(parent,tag,cls,label)=>{
 const node=document.createElement(tag)
 node.className=cls
 if(label!==undefined)node.textContent=label
 parent.append(node)
 return node
}
const btn=(parent,title,fn,cls='pwChip')=>{
 const b=make(parent,'button',cls,title)
 b.type='button'
 b.onclick=fn
 return b
}
const link=(parent,title,url,cls='pwChip')=>{
 const a=make(parent,'a',cls,title)
 a.href=url
 if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
const usd=n=>'$'+n.toLocaleString('en-US')
const num=n=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:6}):'—'
const time=t=>Number.isFinite(Date.parse(t))?new Date(t).toLocaleString():'Unavailable'
const samples=[
 ['Deep Reef',2400000,3100000,1840],['Wide Door',980000,2400000,1210],
 ['Steady Current',460000,890000,760],['Narrow Channel',120000,610000,390],['Thin Bubble',9500,1260000,210]
]
const score=([,l,v,w])=>Math.max(5,Math.min(97,Math.round(35+(Math.log10(l)-4)*24-Math.min(24,Math.log10(v/l+1)*18)+Math.min(10,w/160))))
let mode,field,side,tools,stamp,abort,unlocked=false,chosen=0,traceTimer
const checkout='https://stakelens-billing.onrender.com/checkout'
function offer(p,label,args){
 const q=new URLSearchParams(args)
 const pro=document.body.dataset.world==='cosmos'
 if(!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1')q.set('source',window.pwChannel?.()||(pro?'poolwave_pro':'poolwave'))
 const a=link(p,label+' ↗',checkout+'#'+q,'pwPrimary')
 if(pro)a.onclick=()=>window.dispatchEvent(new CustomEvent('pw-pro',{detail:'pro_checkout'}))
}
function panel(title,caption){
 clearInterval(traceTimer)
 side.dataset.view=caption.startsWith('SIMULATION')?'trace':'detail'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  side.animate([{transform:'translateX(22px)',opacity:.25},{transform:'none',opacity:1}],{duration:300})
 }
 side.replaceChildren()
 make(side,'small','pwOver',caption)
 make(side,'h3','',title)
}
function detail(k,v){
 const row=make(side,'div','pwStat')
 make(row,'span','',k)
 make(row,'strong','',v)
}
const note=t=>make(side,'p','',t)
function spheres(rows,select,start=0){
 field.replaceChildren()
 field.style.setProperty('--count',rows.length)
 const nodes=rows.map(([title,value,unit,sub],i)=>{
  const b=btn(field,'',()=>pick(i),'pwBody')
  b.style.setProperty('--i',i)
  b.style.setProperty('--gem','url(/gem'+[4,1,5,2,3][i]+'.webp)')
  const g=make(b,'span','pwGlobe')
  make(g,'small','',unit)
  make(g,'b','',value)
  make(b,'strong','',title)
  make(b,'small','',sub)
  return b
 })
 function pick(i){
  nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)))
  select(i)
 }
 pick(start)
}
function members(){
 stamp.textContent='Sample pools · '+(unlocked?'5 of 5 visible':'2 of 5 visible')+' · No enrollment'
 spheres(samples.map((p,i)=>i<2||unlocked?[p[0],score(p),'EXIT SCORE',i?'#0'+(i+1)+' / Watchlist':'#01 / Best exit']:['Pool 0'+(i+1),'••','LOCKED','Try preview']),i=>{
  chosen=i
  if(i>1&&!unlocked){
   panel('Reveal all five pools','MEMBER PREVIEW')
   note('Compare liquidity, volume and unique wallets across the sample watchlist. No account or signature required.')
   btn(side,'Unlock sample',toggle,'pwPrimary')
  }else{
   const [name,l,v,w]=samples[i]
   panel(name+' Pool','SAMPLE  /  0'+(i+1))
   detail('Exit score',score(samples[i])+' / 100')
   detail('Liquidity',usd(l))
   detail('24h volume',usd(v))
   detail('Turnover',(v/l).toFixed(1)+'×')
   detail('Unique wallets',num(w))
   note('Illustrative score based on depth, turnover and wallet breadth. No execution guarantee.')
  }

 },chosen)
}
function toggle(){unlocked=!unlocked;if(unlocked)window.dispatchEvent(new CustomEvent('pw-pro',{detail:'tier_unlock'}));document.getElementById('pwUnlock').textContent=unlocked?'Reset preview':'Unlock sample';members()}
function poll(){
 panel('What should come first?','ADVISORY POLL  /  PREVIEW')
 note('Choose a research priority. Your response stays in this tab. No binding vote or token.')
 const status=make(side,'p','','')
 status.setAttribute('role','status')
 for(const item of ['Depth alerts','Ranked watchlists','Treasury risk']){
  btn(side,item,()=>{
   try{sessionStorage.setItem('pw.poll',item)}catch{}
   status.textContent='Selected · '+item
  })
  try{if(sessionStorage.getItem('pw.poll')===item)status.textContent='Selected · '+item}catch{}
 }
 btn(side,'Back to watchlist',members)
}
function trace(){
 clearInterval(traceTimer)
 panel('Agent trace','SIMULATION  /  NO SIGNATURE')
 const steps=['Measure pool activity','Score exit depth','Prepare mock receipt',unlocked?'Reveal ranking':'Await sample unlock']
 const rows=steps.map(t=>make(side,'div','pwStep',t))
 let i=0
 function advance(){
  const r=rows[i]
  r.classList.add(i===3&&!unlocked?'wait':'done')
  if(++i===4)clearInterval(traceTimer)
 }
 traceTimer=setInterval(advance,440)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)while(i<4)advance()
 btn(side,'Replay',trace)
 btn(side,unlocked?'View ranking':'Unlock sample',unlocked?members:toggle,'pwPrimary')
}
function change(size=50){
 stamp.textContent='SOL / USDC · Raydium + Orca · Select a sale size'
 spheres([10,50,100].map(n=>[n+' SOL',n,'SOL','Now vs 24h ago']),i=>{
  const n=[10,50,100][i]
  panel(n+' SOL · 24 hours','SIGNED REPORT  /  0.05 USDC')
  note('Has selling become more expensive? Compare modeled impact at '+n+' and '+n/2+' SOL across both pools, now and 24 hours earlier.')
  detail('Networks','Base / Solana')
  detail('Wallet','Desktop extension')
  note('Preview availability free. Payment requires approval. Includes a signed report and receipt. No trade.')
  offer(side,'Preview availability',{product:'change',sizeSol:n})
  btn(side,'Agent setup',()=>{
   panel('Monitor before paying','BASE  /  NODE.JS 24+')
   note('Run one free check. The agent defaults to 50 SOL. No wallet or spending permission is needed.')
   make(side,'code','','npx stakelens-purchase-agent@1.0.1 --once')
   note('For automatic purchases, configure a spending policy and enable live mode separately. Review the package before running.')
   link(side,'Package guide ↗','https://stakelens-billing.onrender.com/checkout/go/npm')
   btn(side,'Back',()=>change(n))
  })
 },[10,50,100].indexOf(size))
}
function displayStake(data,size){
 if(data.positionUsd!==size||!data.rows?.length)throw Error()
 const rows=data.rows.slice(0,5)
 stamp.textContent=usd(size)+' · Observed '+time(data.observedAt)+' · Solana RPC + DEX Screener'
 spheres(rows.map(r=>[r.asset,num(r.positionBps),'BPS',r.band||'Unavailable']),i=>{
  const r=rows[i]
  panel(r.asset,'POSITION  /  '+usd(size))
  detail('Pool share',num(r.positionBps)+' bps')
  detail('Depth',r.band||'Unavailable')
  detail('Current vote accounts',num(data.network?.currentAccounts))
  detail('Delinquent stake',num(data.network?.delinquentPct)+'%')
  note('Position divided by the largest observed base-token pool. One basis point is 0.01%. This does not predict slippage.')
  if(['SOL','JitoSOL','JupSOL','mSOL'].includes(r.asset)&&Number.isFinite(r.positionBps))offer(side,'Exit report · 0.02 USDC',{asset:r.asset,positionUsd:size})
  if(r.asset==='SOL')link(side,'24h change','#change')
 })
}
function displayTx({market:m,feeds:f,networkFetchedAt},size){
 if(m?.exit&&m.exit.sizeTx!==size)throw Error()
 const x=m?.exit
 stamp.textContent='TX / USTX · '+(x?'Bids observed '+time(m.at):'Book unavailable')+' · No trade'
 const rows=[['Sale size',num(size),'TX','Display bids'],['Proceeds',num(x?.proceedsUstx),'USTX','Filled amount'],['Validators',num(f?.validators?.topFivePct)+'%','TOP FIVE','Stake share'],['Unbonding',num(f?.policy?.unbondingDays),'DAYS','Network policy']]
 spheres(rows,i=>{
  if(i<2){
   panel('Simulated sale','TX / USTX  ·  '+num(size)+' TX')
   if(x){
    detail('Filled TX',num(x.filledTx))
    detail('Unfilled TX',num(x.unfilledTx))
    detail('Proceeds USTX',num(x.proceedsUstx))
    detail('Spread',num(m.spreadBps)+' bps')
    detail('Bid block',num(m.bidBlock))
    note('USTX is not USD. Displayed bids only, excluding fees and rounding. Spread requires complete same-block books.')
    for(const r of m.ladder||[])detail(num(r.sizeTx)+' TX',num(r.proceedsUstx)+' USTX')
   }else note('No market estimate available. Select a network sphere or retry.')
  }else{
   panel('Network snapshot','FETCHED  /  '+time(networkFetchedAt))
   detail('Bonded TX',num(f?.staking?.bondedTx))
   detail('Validators',num(f?.validators?.count))
   detail('Top five',num(f?.validators?.topFivePct)+'%')
   detail('Unbonding',num(f?.policy?.unbondingDays)+' days')
   note('Feed heights can differ. Missing observations appear as dashes.')
  }
 })
}
function live(){
 const stake=mode==='staking'
 const form=make(tools,'form','')
 const label=make(form,'label','',stake?'USD ':'TX ')
 const input=make(label,stake?'select':'input','')
 if(stake)for(const n of [100,500,1000,2000])input.add(new Option(usd(n),n,false,n===1000))
 else Object.assign(input,{type:'number',required:true,min:1,max:1000000000,value:10000})
 make(form,'button','pwPrimary',stake?'Refresh':'Simulate').type='submit'
 link(tools,'Full data ↗','https://stakelens.onrender.com/'+mode)
 function clear(){
  abort?.abort()
  field.replaceChildren()
  side.replaceChildren()
  stamp.textContent='Submit the new size to refresh.'
 }
 input.oninput=clear
 async function refresh(e){
  e?.preventDefault()
  clear()
  const size=Number(input.value)
  abort=new AbortController()
  const {signal}=abort
  stamp.textContent='Checking StakeLens…'
  try{
   const res=await fetch('/api/intelligence/'+mode+'?size='+size,{signal})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!signal.aborted)(stake?displayStake:displayTx)(data,size)
  }catch{
   if(!signal.aborted)stamp.textContent='Snapshot unavailable. Retry or open Full data.'
  }
 }
 form.onsubmit=refresh
 if(stake)input.onchange=refresh
 refresh()
}
const invitation=document.querySelector('.suite [href="#members"]')
let invitationTimer
function settleInvite(){
 clearTimeout(invitationTimer)
 invitation.textContent='Membership'
 invitation.classList.remove('newOffer')
}
window.addEventListener('pw-arrival',()=>{
 settleInvite()
 invitation.textContent=innerWidth>620?'Preview Membership':'Membership'
 invitation.classList.add('newOffer')
 invitationTimer=setTimeout(settleInvite,10000)
})
new MutationObserver(()=>{if(document.body.dataset.world!=='cosmos')settleInvite()}).observe(document.body,{attributes:true,attributeFilter:['data-world']})
function dismiss(){
 history.replaceState(history.state,'',location.pathname+location.search)
 route()
}
function route(watch=false){
 abort?.abort()
 clearInterval(traceTimer)
 settleInvite()
 const id=location.hash.slice(1)
 mode=Object.hasOwn(names,id)?id:''
 if(id==='preview'){
  history.replaceState(history.state,'',location.pathname+location.search)
  if(box.open)box.close()
  window.dispatchEvent(new Event('pw-pro-gate'))
  return
 }
 if(id==='pro'){
  history.replaceState(history.state,'',location.pathname+location.search)
  window.dispatchEvent(new Event('pw-plans'))
  return
 }
 if(mode&&mode!=='members'&&!window.pwAccess?.active()){
  if(box.open)box.close()
  window.dispatchEvent(new Event('pw-pro-gate'))
  return
 }
 const onboarding=mode==='members'&&!watch
 window.dispatchEvent(new CustomEvent('pw-focus-world',{detail:onboarding?'':mode}))
 if(onboarding){
  if(box.open)box.close()
  window.dispatchEvent(new Event('pw-tiers'))
  return
 }
 if(!mode){if(box.open)box.close();return}
 box.replaceChildren()
 const head=make(box,'div','pwHead')
 const title=make(head,'div','')
 make(title,'small','pwOver',mode==='members'?'MEMBERS  /  SAMPLE DATA':'PRO SPACE  /  STAKELENS')
 make(title,'h2','',names[mode]).id='orbTitle'
 const tabs=make(head,'nav','pwTabs')
 if(mode==='members')btn(tabs,'Compare tiers',()=>route())
 else for(const [k,t] of Object.entries({staking:'Staking',tx:'TX',change:'24h Change',members:'Membership'})){
  const a=link(tabs,t,'#'+k)
  if(mode===k)a.setAttribute('aria-current','page')
 }
 btn(head,'×',dismiss,'pwX').setAttribute('aria-label','Return to Discovery')
 tools=make(box,'div','pwTools')
 stamp=make(box,'div','pwStamp')
 stamp.setAttribute('role','status')
 const stage=make(box,'div','pwStage')
 field=make(stage,'div','pwField')
 side=make(stage,'div','pwInspector')
 side.setAttribute('aria-live','polite')
 if(mode==='members'){
  Object.assign(make(tools,'img',''),{src:'/surfer.webp',alt:''})
  btn(tools,unlocked?'Reset preview':'Unlock sample',toggle,'pwPrimary').id='pwUnlock'
  btn(tools,'Council poll',poll)
  btn(tools,'Agent trace',trace)
  members()
  const price=make(box,'div','pwDemand')
  box.insertBefore(price,stage)
  window.dispatchEvent(new CustomEvent('pw-demand',{detail:price}))
 }else if(mode==='change'){
  link(tools,'Read sample report ↗','https://stakelens-billing.onrender.com/reports/liquidity-change/sample'+(window.pwChannel?.()?'?utm_source='+window.pwChannel():''),'pwPrimary')
  link(tools,'Agent API ↗','https://stakelens.onrender.com/developers')
  change()
 }else live()
 if(!box.open)box.showModal()
 box.scrollTop=0
 head.querySelector('.pwX').focus({preventScroll:true})
}
box.oncancel=e=>{e.preventDefault();dismiss()}
box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}e.stopPropagation()})
window.addEventListener('hashchange',()=>route())
window.addEventListener('pw-watchlist',()=>route(true))
window.addEventListener('pw-deep',()=>route())
window.addEventListener('pw-expired',()=>{if(box.open&&mode!=='members')dismiss()})
if(location.hash)window.pwAccess?.ready.then(()=>route())
})()
