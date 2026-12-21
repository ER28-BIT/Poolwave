export const editions={global:['English','USD','en-US','UTC'],kr:['한국어','KRW','ko-KR','Asia/Seoul'],sg:['Singapore','SGD','en-SG','Asia/Singapore'],pk:['Pakistan','PKR','en-PK','Asia/Karachi']}
export function editionOf(search,language=''){
 const id=new URLSearchParams(search).get('region')
 if(Object.hasOwn(editions,id))return id
 return /^ko(-|$)/i.test(language)?'kr':'global'
}
export function checkedFX(data,code,now=Date.now()){
 const ts=data?.time_last_update_unix*1000,rate=data?.rates?.[code]
 if(data?.result!=='success'||data.base_code!=='USD'||!['KRW','SGD','PKR'].includes(code)||
 !Number.isFinite(rate)||rate<=0||!Number.isSafeInteger(ts)||ts>now+300000||now-ts>48*3600000)return null
 return {rate,ts}
}
export async function loadFX(code){
 const key='pw.fx.v1'
 try{
  const cached=JSON.parse(localStorage.getItem(key))
  const good=checkedFX(cached,code)
  if(good&&Date.now()-good.ts<86400000)return good
 }catch{}
 const res=await fetch('https://open.er-api.com/v6/latest/USD',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)})
 if(!res.ok)return null
 const data=await res.json(),valid=checkedFX(data,code)
 if(valid)try{localStorage.setItem(key,JSON.stringify(data))}catch{}
 return valid
}
export function money(value,edition,fx,short=false){
 const [,currency,locale]=editions[edition]
 if(!fx||!Number.isFinite(value)||!Number.isFinite(value*fx.rate))return '—'
 const n=value*fx.rate
 const valueText=new Intl.NumberFormat(locale,{style:'currency',currency,
  ...(short?{notation:'compact',maximumSignificantDigits:4}:{maximumSignificantDigits:6})}).format(n)
 return edition==='sg'?valueText.replace(/^\$/,'S$'):valueText
}
export function difference(input,usd,rate){
 const text=input.trim()
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,6})?$/.test(text))return null
 const local=Number(text.replaceAll(',','')),reference=usd*rate
 if(!Number.isFinite(local)||local<=0||!Number.isFinite(reference)||reference<=0)return null
 const diff=local-reference
 return {diff,percent:100*diff/reference}
}
