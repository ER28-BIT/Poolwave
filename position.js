import {sizes,scale,comparison} from './position.mjs'
import {quotes} from './routes.mjs'
import tokens from './dist/tokens.json'
import {halo} from './scene.js'
const $=id=>document.getElementById(id)
let current,revision=0,expiry
export function position(asset,pool,ko,enabled){
 const panel=$('positionLab')
 const t=(en,kr)=>ko?kr:en
 if(!enabled||!['SOL','BONK','JUP','JitoSOL'].includes(asset)){
  panel.hidden=true;current=null;revision++;clearTimeout(expiry);halo(null);return
 }
 panel.hidden=false
 const range=$('positionRange'),button=$('positionCheck'),out=$('positionResult')
 const key=asset+':'+pool.id
 function reset(){
  revision++;clearTimeout(expiry);out.replaceChildren()
  button.disabled=false;button.textContent=t('Compare live quotes','실시간 견적 비교')
 }
 function draw(){
  const size=sizes[Number(range.value)],s=scale(size,pool.liq)
  const amount='$'+size.toLocaleString('en-US')
  range.setAttribute('aria-valuetext',amount)
  $('positionValue').textContent=amount
  $('positionShare').textContent=s?(s.pct<.001?'<0.001':s.pct.toLocaleString('en-US',{maximumFractionDigits:3}))+
   t('% of displayed reserves · log ring','% · 표시된 준비금 대비 (로그 눈금)'):t('Reserve ratio unavailable','준비금 비율 없음')
  $('orbitMini').style.setProperty('--arc',((s?.arc??0)*360)+'deg')
  halo(s?.arc??null)
 }
 if(current!==key)reset()
 current=key
 $('positionTitle').textContent=t('Test position','포지션 시뮬레이션')+' · '+asset
 $('positionNote').textContent=t('Ring shows relative size, not price impact. Both routes can use other pools. No trade.','링은 가격 영향이 아닌 상대적 규모를 표시합니다. 두 경로 모두 다른 풀을 이용할 수 있습니다. 거래는 실행되지 않습니다.')
 range.oninput=()=>{reset();draw()}
 draw()
 button.onclick=async()=>{
  const id=++revision,size=sizes[Number(range.value)]
  clearTimeout(expiry);button.disabled=true
  out.textContent=t('Checking both routes…','두 경로 확인 중…')
  try{
   const res=await quotes(asset,String(size),tokens)
   if(!res.ok)throw Error()
   const data=await res.json(),result=comparison(data,size)
   if(id!==revision)return
   if(!result||!Array.isArray(data.credits)||!data.usage)throw Error()
   out.replaceChildren()
   for(const row of result.rows){
    const item=document.createElement('div'),name=document.createElement('strong')
    name.textContent=row.venue+' · '+row.value.toFixed(4)+' USDC'
    item.append(name,document.createElement('br'),(row.bps>0?'+':'')+row.bps.toFixed(1)+t(' bps vs reference',' bp 기준가 대비')+' · '+row.time+' UTC')
    out.append(item)
   }
   const gap=document.createElement('b')
   gap.textContent=t('Estimated gap · ','예상 차이 · ')+result.gap.toFixed(4)+' USDC'
   out.append(gap)
   const notes=document.createElement('details'),label=document.createElement('summary')
   label.textContent=t('Fees, sources & usage','수수료, 출처 및 이용 조건')
   notes.append(label,data.usage,document.createElement('br'))
   for(const credit of data.credits){
    const a=document.createElement('a')
    a.textContent=credit.label
    if(credit.url?.startsWith('https://'))a.href=credit.url
    a.rel='noopener';a.target='_blank';notes.append(a,' ')
   }
   out.append(notes)
   expiry=setTimeout(()=>{if(id===revision)out.textContent=t('Quotes expired. Refresh to compare.','견적 만료 · 다시 비교하세요.')},Math.max(0,result.expires-Date.now()))
  }catch{if(id===revision)out.textContent=t('Two fresh quotes unavailable. Try again.','최신 견적 두 개를 가져오지 못했습니다. 다시 시도하세요.')}
  finally{if(id===revision)button.disabled=false}
 }
}
