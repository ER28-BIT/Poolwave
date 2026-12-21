import {editions,editionOf,money,loadFX,difference} from './regions.mjs'
import {localize} from './korean.mjs'
const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const tx=params.get('token')==='TX'||params.get('network')==='tx'
export const region=tx?'global':editionOf(location.search,navigator.language)
export const ko=region==='kr'
const [,code,,zone]=editions[region]
export const suffix='&region='+region
const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
export const localTime=at=>clock.format(new Date(at))+' '+({kr:'KST',sg:'SGT',pk:'PKT',global:'UTC'})[region]
let fx=null,current,pending=false,attempt=0
function paint(){
 if(!current||region==='global')return
 const {pool:p,live,asset,at}=current
 const fresh=live&&Date.now()-Date.parse(at)<90000
 if(fx&&Date.now()-fx.ts>48*3600000)fx=null
 $('localBox').hidden=false
 $('localRates').hidden=!fx||!fresh
 $('localTop').hidden=!fx||!fresh
 if(fx&&fresh)$('localTop').textContent='≈ '+money(p.price,region,fx)
 $('fxLine').textContent=!fresh?(ko?'실시간 데이터에서만 환산가를 표시합니다.':'Conversion available for live readings only.'):
 pending?(ko?'환율 조회 중…':'Checking daily FX…'):!fx?(ko?'최신 환율 없음 · USD 기준':'Recent FX unavailable · USD only'):
 (ko?'일일 환율 기준 · ':'Daily FX · ')+localTime(fx.ts).slice(0,10)
 $('krCompare').hidden=!ko||asset!=='SOL'||!fresh||!fx
 if(!fx||!fresh)return
 if(!$('krCompare').hidden){
  const result=difference($('wonInput').value,p.price,fx.rate)
  $('wonResult').textContent=result?'입력가 − 환산가  '+new Intl.NumberFormat('ko-KR',{style:'currency',currency:'KRW',signDisplay:'exceptZero'}).format(result.diff)+' ('+result.percent.toFixed(2)+'%)':$('wonInput').value?'유효한 원화 가격을 입력하세요.':''
 }
 $('localPrice').textContent='≈ '+money(p.price,region,fx)
 $('localReserve').textContent=(ko?'유동성 ':'Reserves ')+money(p.liq,region,fx,true)
 $('localVolume').textContent=(ko?'24시간 거래량 ':'24h vol ')+(p.missingVolume?'—':money(p.vol,region,fx,true))
}
export function localQuote(pool,live,asset,at){
 if(region==='global')return
 if(current?.asset!==asset)$('wonInput').value=''
 current={pool,live,asset,at}
 if(!pending&&live&&(!fx||Date.now()-fx.ts>86400000)&&Date.now()-attempt>3600000){
  attempt=Date.now();pending=true
  loadFX(code).then(v=>{fx=v}).catch(()=>{fx=null}).finally(()=>{pending=false;paint()})
 }
 paint()
}
export function setup(){
 if(tx)return
 const menu=$('edition')
 menu.hidden=false
 menu.value=region
 menu.onchange=()=>{
  const u=new URL(location.href)
  u.searchParams.set('region',menu.value)
  location.assign(u.href)
 }
 document.documentElement.dataset.region=region
 if(ko){
  document.documentElement.lang='ko'
  document.title='풀웨이브 · 솔라나 유동성 지도'
  menu.setAttribute('aria-label','언어 및 통화 선택')
  $('localNote').textContent='USD 가격의 원화 환산값입니다. 국내 거래소 시세나 체결가가 아닙니다.'
  localize()
 }
 if(region!=='global'){
  $('wonInput').oninput=paint
  setInterval(()=>{if(!document.hidden&&current?.live&&Date.now()-Date.parse(current.at)>=90000)paint()},5000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()})
  $('localCurrency').textContent=code
  $('localNote').hidden=false
  $('localTime').textContent=zone
  $('sgPairs').hidden=region!=='sg'
  $('urdu').hidden=region!=='pk'
  $('fxSource').href='https://www.exchangerate-api.com'
 }
}
