// Random per dialog. No account, URL, visitor ID or transaction details.
export function interest(asset,source){
 const mode=new URLSearchParams(location.search).get('qa')
 let internal=mode==='1'
 try{
  if(mode==='1')sessionStorage.setItem('poolwave.qa','1')
  if(mode==='0')sessionStorage.removeItem('poolwave.qa')
  internal=sessionStorage.getItem('poolwave.qa')==='1'||internal
 }catch{}
 const group=internal?'internal':navigator.webdriver?'automated':'public'
 const id=crypto.randomUUID?.().replaceAll('-','')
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
 track('open')
 return {track,internal}
}
