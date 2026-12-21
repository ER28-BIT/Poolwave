// Random per dialog. No account, URL, visitor ID or transaction details.
export function interest(asset,source,referral=false){
 const mode=new URLSearchParams(location.search).get('qa')
 let internal=mode==='1'
 try{
  if(mode==='1')sessionStorage.setItem('poolwave.qa','1')
  if(mode==='0')sessionStorage.removeItem('poolwave.qa')
  internal=sessionStorage.getItem('poolwave.qa')==='1'||internal
 }catch{}
 const group=internal?'internal':navigator.webdriver?'automated':'public'
 let id=crypto.randomUUID?.().replaceAll('-','')
 if(referral&&id&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'){
  const key='pw.solid.'+group
  const day=Math.floor(Date.now()/86400000)
  try{
   const old=JSON.parse(sessionStorage.getItem(key))
   if(old?.day===day&&/^[0-9a-f]{32}$/.test(old.id))id=old.id
   else sessionStorage.setItem(key,JSON.stringify({day,id}))
  }catch{}
 }
 const seen=new Set()
 function track(stage,product='panel',size=0){
  if(!id||location.protocol==='file:'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
  const key=stage+':'+product
  if(seen.has(key))return
  seen.add(key)
  const body=JSON.stringify({id,stage,product,size:['depth','history'].includes(product)?0:size,asset,source,group})
  fetch('/api/interest',{method:'POST',headers:{'X-Poolwave-Event':'1','Content-Type':'application/json'},body,
   credentials:'omit',referrerPolicy:'strict-origin',redirect:'error',keepalive:true}).catch(()=>{})
 }
 if(!referral)track('open')
 return {track,internal}
}

export function observeReferral(panel){
 if(!window.IntersectionObserver||!panel)return
 const link=panel.querySelector('a')
 let active=null,day=-1
 function record(stage){
  if(document.hidden||panel.hidden||!panel.getClientRects().length)return
  const now=Math.floor(Date.now()/86400000)
  if(now!==day){
   day=now
   active=interest('SOL','pool',true)
  }
  active.track('visible','fortisx')
  if(stage==='outbound')active.track(stage,'fortisx')
 }
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.intersectionRatio>=.5))record('visible')
 },{threshold:.5})
 observer.observe(link)
 link.addEventListener('click',e=>{if(e.isTrusted)record('outbound')})
}
