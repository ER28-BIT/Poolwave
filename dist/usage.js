// No wallet, URL, IP, or device fingerprint. Persistent counting is optional.
const params=new URLSearchParams(location.search)
const edition=document.documentElement.dataset.region||'global'
function selected(){const q=new URLSearchParams(location.search);const value=q.get('token')||'SOL';return q.get('network')==='tx'?'TX':(['TX','SOL','USDC','XSGD','JitoSOL','JUP','BONK'].includes(value)?value:'custom')}
const key='pw.visits.v1'
const blocked=navigator.globalPrivacyControl||navigator.doNotTrack==='1'
const uuid=()=>crypto.randomUUID().replaceAll('-','')
const uuidSafe=()=>!blocked&&crypto.randomUUID?uuid():''
let tierOptIn=false,visitor='',group=navigator.webdriver?'automated':'public'
const toggle=document.getElementById('repeatAnalytics')
const label=document.getElementById('repeatLabel')
label.textContent=({
 kr:'재방문 및 요금제 이용 분석 허용 · 이 브라우저에 임의 ID를 30일간 저장합니다. 해제하면 삭제됩니다.',
 pk:'دوبارہ آمد اور رکنیت کی گنتی کی اجازت دیں۔ براؤزر میں ۳۰ دن کے لیے ایک بے ترتیب شناخت محفوظ ہوگی۔ بند کرنے پر یہ حذف ہو جائے گی۔'
})[edition]||'Allow return visit and tier counts · Store a random ID in this browser for 30 days. Uncheck to clear it.'
function send(kind,pool='',id=uuidSafe()){
 if(blocked||!crypto.randomUUID)return
 const body=JSON.stringify({kind,pool,edition,asset:selected(),group,id,visitor:(kind==='sphere'||kind.startsWith('pro_')||kind.startsWith('tier_m19_'))?'':kind.startsWith('tier_')&&!tierOptIn?'':visitor})
 return fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json','X-Poolwave-Event':'1'},credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',keepalive:true,body}).then(r=>r.status===204).catch(()=>false)
}
try{
 if(params.get('qa')==='1'||(params.get('qa')!=='0'&&sessionStorage.getItem('poolwave.qa')==='1'))group='internal'
 const saved=JSON.parse(localStorage.getItem(key)||'null')
 if(!blocked&&saved?.until>Date.now()&&/^[a-f0-9]{32}$/.test(saved.id)){visitor=saved.id;tierOptIn=saved.tiers===true}
 else if(saved)localStorage.removeItem(key)
 toggle.checked=!!visitor
 toggle.disabled=!!blocked
}catch{toggle.disabled=true}
toggle.onchange=()=>{
 try{
  if(toggle.checked&&!blocked){
   visitor=uuid()
   localStorage.setItem(key,JSON.stringify({id:visitor,tiers:true,until:Date.now()+30*86400000}))
   tierOptIn=true
   send('consent')
  }else{visitor='';localStorage.removeItem(key)}
 }catch{visitor='';toggle.checked=false;toggle.disabled=true}
}
send('view')
window.addEventListener('poolwave-pick',e=>send('sphere',e.detail))

const proKinds=['pro_portal_view','pro_portal_open','pro_comparison_view','pro_enter','pro_return','pro_ring_explore','pro_history_view','pro_offer_view','pro_checkout']
const tierKinds=['tier_active', 'tier_enter', 'tier_members', 'tier_pro_members', 'tier_preview', 'tier_pro_preview', 'tier_unlock', 'tier_trial', 'tier_month', 'tier_year']
// A different random event ID per step per tab. Retries reuse that event ID.
// These tier events share no tab ID. Price responses never include a browser ID.
const memory=new Map()
const prefix='pw.tiers.1.'+group+'.'
function read(k){try{return sessionStorage.getItem(prefix+k)||memory.get(k)}catch{return memory.get(k)}}
function write(k,v){memory.set(k,v);try{sessionStorage.setItem(prefix+k,v)}catch{}}
// A fixed campaign name for this tab only. No referrer, full URL or cross-site ID.
const channelKey='campaign'
const tagged=params.getAll('utm_source')
const allowedChannel=v=>v==='x'||v==='agents'
if(!blocked&&group==='public'&&tagged.length)write(channelKey,tagged.length===1&&allowedChannel(tagged[0])?tagged[0]:'')
window.pwChannel=()=>{
 const v=!blocked&&group==='public'&&read(channelKey)
 return allowedChannel(v)?v:''
}
// Sign-in attempts use a separate tab ID so reopening a wallet picker after
// a cancellation does not inflate the number of tabs that never complete.
function signInTab(){
 let tab=read('signinTab')
 if(!/^[a-f0-9]{32}$/.test(tab||'')){tab=uuid();write('signinTab',tab)}
 return tab
}
window.pwDemoMetrics=stage=>{
 if(blocked||!crypto.randomUUID)return
 const body=JSON.stringify({kind:'proDemo',stage,channel:window.pwChannel()||undefined,group,tab:signInTab(),browser:tierOptIn?visitor:''})
 fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json','X-Poolwave-Event':'1'},
  credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,body}).catch(()=>{})
}
window.pwSignInMetrics=()=>{
 if(blocked||!crypto.randomUUID)return
 const tab=signInTab()
 const id=uuid()
 let seq=0,step=0,reason='none'
 function mark(at,why='none'){
  step=Math.max(at,step)
  reason=why
  const body=JSON.stringify({kind:'signin',group,id,tab,seq:++seq,step,reason,browser:tierOptIn?visitor:''})
  fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json','X-Poolwave-Event':'1'},
   credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,body}).catch(()=>{})
 }
 return {
  header:group+'.'+id,mark,
  closed(){if(reason==='none')mark(step,'dismissed')}
 }
}
const pending=new Set()
async function once(kind,key=kind){
 if(blocked||!crypto.randomUUID||pending.has(key))return false
 const prior=read(key)
 if(prior==='done')return true
 const id=prior||uuid()
 write(key,id)
 pending.add(key)
 const ok=await send(kind,'',id)
 pending.delete(key)
 if(ok)write(key,'done')
 return ok
}
window.addEventListener('pw-pro',e=>{
 if(proKinds.includes(e.detail))send(e.detail)
 if(tierKinds.includes(e.detail))void once(e.detail)
})
let disconnect
window.addEventListener('pw-demand',({detail:el})=>{
 disconnect?.()
 if(blocked||!crypto.randomUUID||read('answer')==='done')return
 const dialog=el.closest('dialog')
 const prompt=document.createElement('div')
 prompt.innerHTML='Would you pay $19/month for ranked pools and depth alerts?<small>Anonymous feedback · One response per tab · No charge</small>'
 el.append(prompt)
 el.setAttribute('role','group')
 el.setAttribute('aria-label','Membership price feedback')
 const seen=()=>once('tier_m19_seen')
 const observe=()=>{
  if(!document.hidden&&dialog.open&&el.isConnected)observer.observe(el)
 }
 const observer=new IntersectionObserver(entries=>{
  if(entries.at(-1).intersectionRatio>=0.5&&!document.hidden&&dialog.open){
   void seen()
   disconnect()
  }
 },{threshold:0.5})
 disconnect=()=>{observer.disconnect();document.removeEventListener('visibilitychange',observe);dialog.removeEventListener('close',disconnect)}
 document.addEventListener('visibilitychange',observe)
 dialog.addEventListener('close',disconnect,{once:true})
 requestAnimationFrame(observe)
 for(const title of ['Yes','Maybe','No']){
  const btn=document.createElement('button')
  btn.type='button'
  btn.textContent=title
  btn.onclick=async()=>{
   void seen()
   const buttons=el.querySelectorAll('button')
   buttons.forEach(b=>b.disabled=true)
   if(await once('tier_m19_'+title.toLowerCase(),'answer')){
    el.setAttribute('role','status')
    el.textContent='Thank you for the feedback. No signup or charge.'
   }else{
    buttons.forEach(b=>b.disabled=false)
    prompt.querySelector('small').textContent='Could not confirm your response. Please retry.'
   }
  }
  el.append(btn)
 }
})

document.getElementById('paidResearch')?.addEventListener('click',()=>{
 if(document.body.dataset.world==='cosmos')send('pro_checkout')
})
window.poolwaveUsageReady=true
window.dispatchEvent(new Event('pw-ready'))

// Count each visible Pro surface once per page. Ignore the tour and background tabs.
if(!blocked&&'IntersectionObserver' in window){
 for(const [id,kind] of [['executionHistoryData','pro_history_view'],['paidResearch','pro_offer_view']]){
  const el=document.getElementById(id)
  if(!el)continue
  const check=()=>{
   observer.disconnect()
   if(document.visibilityState==='visible'&&document.body.dataset.world==='cosmos'&&!document.querySelector('dialog[open],#passage'))observer.observe(el)
  }
  const observer=new IntersectionObserver(entries=>{
   if(entries.at(-1).intersectionRatio<0.2||document.hidden||document.body.dataset.world!=='cosmos'||document.querySelector('dialog[open],#passage')||!el.getClientRects().length)return
   observer.disconnect()
   changes.disconnect()
   document.removeEventListener('visibilitychange',check)
   send(kind)
  },{threshold:0.2})
  const changes=new MutationObserver(check)
  changes.observe(document.body,{childList:true,attributes:true,attributeFilter:['data-world']})
  changes.observe(document.getElementById('threshold')||document.body,{attributes:true,attributeFilter:['open']})
  document.addEventListener('visibilitychange',check)
  check()
 }
}
