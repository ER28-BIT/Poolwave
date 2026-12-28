// No wallet, URL, IP, or device fingerprint. Persistent counting is optional.
const params=new URLSearchParams(location.search)
const edition=document.documentElement.dataset.region||'global'
function selected(){const q=new URLSearchParams(location.search);return q.get('network')==='tx'?'TX':q.get('token')||'SOL'}
const key='pw.visits.v1'
const blocked=navigator.globalPrivacyControl||navigator.doNotTrack==='1'
const uuid=()=>crypto.randomUUID().replaceAll('-','')
let visitor='',group=navigator.webdriver?'automated':'public'
const toggle=document.getElementById('repeatAnalytics')
const label=document.getElementById('repeatLabel')
label.textContent=({
 kr:'재방문 분석 허용 · 이 브라우저에 임의 ID를 30일간 저장합니다. 해제하면 삭제됩니다.',
 pk:'دوبارہ آمد کی گنتی کی اجازت دیں۔ براؤزر میں ۳۰ دن کے لیے ایک بے ترتیب شناخت محفوظ ہوگی۔ بند کرنے پر یہ حذف ہو جائے گی۔'
})[edition]||'Allow return visit counts · Store a random ID in this browser for 30 days. Uncheck to clear it.'
function send(kind,pool=''){
 if(blocked||!crypto.randomUUID)return
 const body=JSON.stringify({kind,pool,edition,asset:selected(),group,id:uuid(),visitor:(kind==='sphere'||kind.startsWith('pro_'))?'':visitor})
 fetch('/api/usage',{method:'POST',headers:{'Content-Type':'application/json','X-Poolwave-Event':'1'},credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',keepalive:true,body}).catch(()=>{})
}
try{
 if(params.get('qa')==='1'||(params.get('qa')!=='0'&&sessionStorage.getItem('poolwave.qa')==='1'))group='internal'
 const saved=JSON.parse(localStorage.getItem(key)||'null')
 if(!blocked&&saved?.until>Date.now()&&/^[a-f0-9]{32}$/.test(saved.id))visitor=saved.id
 else if(saved)localStorage.removeItem(key)
 toggle.checked=!!visitor
 toggle.disabled=!!blocked
}catch{toggle.disabled=true}
toggle.onchange=()=>{
 try{
  if(toggle.checked&&!blocked){
   visitor=uuid()
   localStorage.setItem(key,JSON.stringify({id:visitor,until:Date.now()+30*86400000}))
   send('consent')
  }else{visitor='';localStorage.removeItem(key)}
 }catch{visitor='';toggle.checked=false;toggle.disabled=true}
}
send('view')
window.addEventListener('poolwave-pick',e=>send('sphere',e.detail))

const proKinds=['pro_portal_view','pro_portal_open','pro_comparison_view','pro_enter','pro_return','pro_ring_explore','pro_history_view','pro_offer_view','pro_checkout']
window.addEventListener('pw-pro',e=>{if(proKinds.includes(e.detail))send(e.detail)})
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
