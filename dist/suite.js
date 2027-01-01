const fmt = n => Number.isFinite(n) ? n.toLocaleString('en-US',{maximumFractionDigits:6}) : '—'
function add(parent,tag,value,cls=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=value
  parent.append(el)
  return el
}
function metric(group,title,value,note=''){
  const card=add(group,'article',title)
  add(card,'strong',value)
  if(note)add(card,'span',note)
  return card
}
function staking(out,data,size){
  if(data.positionUsd!==Number(size)||!data.rows?.length)throw Error()
  const group=add(out,'div','','metrics')
  for(const row of data.rows){
    const card=metric(group,row.asset,fmt(row.positionBps)+' bps',row.band||'Unavailable')
    if(['SOL','JitoSOL','mSOL','JupSOL'].includes(row.asset)&&Number.isFinite(row.positionBps)){
      const link=add(card,'a','Exit report · 0.02 USDC ↗')
      link.href='https://stakelens-billing.onrender.com/checkout#asset='+row.asset+'&positionUsd='+size+'&source=poolwave'
    }
  }
  add(out,'p','Current vote accounts · '+fmt(data.network?.currentAccounts)+'　 Delinquent stake · '+fmt(data.network?.delinquentPct)+'%')
  return 'Position $'+size+' · Observed '+data.observedAt
}
function treasury(out,{market:m,feeds:f,networkFetchedAt},size){
  if(m?.exit){
    const x=m.exit
    if(x.sizeTx!==Number(size))throw Error()
    const group=add(out,'div','','metrics')
    metric(group,'Filled TX',fmt(x.filledTx),'Of '+fmt(x.sizeTx)+' requested')
    metric(group,'Unfilled TX',fmt(x.unfilledTx),x.unfilledTx?'Insufficient depth':'Covered by displayed bids')
    metric(group,'Estimated USTX',fmt(x.proceedsUstx),'For filled amount only')
    metric(group,'Spread',fmt(m.spreadBps)+' bps','Bid block '+fmt(m.bidBlock))
    add(out,'h2','Compare sale sizes')
    const ladder=add(out,'div','','metrics')
    for(const r of m.ladder||[])metric(ladder,fmt(r.sizeTx)+' TX',fmt(r.proceedsUstx)+' USTX',fmt(r.unfilledTx)+' TX unfilled')
  }
  add(out,'h2','Network snapshot')
  const network=add(out,'div','','metrics')
  metric(network,'Bonded TX',fmt(f?.staking?.bondedTx))
  metric(network,'Top five validators',fmt(f?.validators?.topFivePct)+'%')
  metric(network,'Unbonding days',fmt(f?.policy?.unbondingDays))
  add(out,'p','Network fetched · '+(networkFetchedAt||'Unavailable'))
  return m?.exit?'Book observed · '+m.at:'Book unavailable. No estimate for this size.'
}
let active
async function show(){
  active?.abort()
  const id=['#tx','#members'].includes(location.hash)?location.hash.slice(1):'staking'
  const section=document.getElementById(id)
  for(const s of document.querySelectorAll('.desk section'))s.hidden=s!==section
  for(const a of document.querySelectorAll('.suite a')){
    if(a.hash==='#'+id)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  document.title=(section.querySelector('h1')?.textContent||'Members preview')+' · Poolwave'
  if(id==='members'){
    const frame=section.querySelector('iframe')
    if(frame.src==='about:blank')frame.src='/pilot'
    return
  }
  const size=section.querySelector('form').elements.size.value
  const status=section.querySelector('[role=status]')
  const results=section.querySelector('.results')
  results.replaceChildren()
  status.textContent='Checking StakeLens…'
  active=new AbortController()
  const {signal}=active
  try{
    const response=await fetch('/api/intelligence/'+id+'?size='+encodeURIComponent(size),{signal})
    if(!response.ok)throw Error()
    const data=await response.json()
    if(signal.aborted)return
    status.textContent=(id==='tx'?treasury:staking)(results,data,size)
  }catch{
    if(!signal.aborted){
      results.replaceChildren()
      status.textContent='Snapshot unavailable. Retry above or open the full dashboard below.'
    }
  }
}
for(const form of document.forms){
  form.onsubmit=e=>{e.preventDefault();show()}
  form.oninput=()=>{
    active?.abort()
    form.parentNode.querySelector('.results').replaceChildren()
    form.parentNode.querySelector('[role=status]').textContent='Submit the new size to update.'
  }
}
window.onhashchange=show
show()
