import {assessBacking,depthAtSize,assetName,maxAge} from './pool-model.mjs'
import {observe} from './pool-evidence.mjs'
import {sizes} from './position.mjs'

const $=id=>document.getElementById(id)
const states={
 checking:['…','Checking vaults'],backed:['✓','Verified backing'],thin:['!','Thin backing'],
 mismatch:['≠','Value mismatch'],inactive:['Ⅱ','Inactive'],unknown:['?','Unverified']
}
const notes={
 inactive:'Pool inactive or out of liquidity.',variable:'Variable fee. A current fee quote is required.',
 extensions:'Token-2022 transfer rules require a separate quote.',special:'Additional fees or order-book liquidity.',
 fee:'Fee configuration unavailable.',ticks:'Tick coverage unavailable.'
}
const fmt=v=>v.toLocaleString('en-US',{maximumSignificantDigits:5})
const percent=v=>v>0&&v<.001?'<0.001%':Number(v.toFixed(3))+'%'
const usd=v=>v>0&&v<.01?'<$0.01':'$'+v.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2})
const stamp=ms=>new Date(ms).toISOString().slice(11,19)+' UTC'
function mark(node,state){
 const [icon,text]=states[state]
 node.dataset.backing=state
 const chip=node.querySelector('.backingMark')
 chip.textContent=icon
 chip.title=text
 chip.setAttribute('aria-label',text)
}

export function inspector(){
 const card=$('poolCheck'),field=$('depthSize')
 let request,expiry,selection
 function draw(){
  if(!selection)return
  const {proof,mint,pool,label}=selection
  const size=Number(field.value)
  const result=$('depthResult'),caption=$('depthCost')
  result.textContent='';caption.textContent=''
  if(!field.validity.valid||size<=0){result.textContent='Enter $0.01 to $1 billion.';return}
  const row=depthAtSize(proof,mint,pool.price,size)
  if(!row){
   result.textContent=notes[proof.p?.note]??(proof.status==='checking'?'Reading pool balances…':'Pool depth unavailable')
   const vault=proof.p?.sides.find(s=>s.mint!==mint)
   if(vault)caption.textContent='Output vault · '+fmt(Number(vault.units)/10**vault.decimals)+' '+assetName(vault.mint)+' · No quote'
  }else if(row.reason==='range'){
   result.textContent='Beyond checked depth'
   caption.textContent=usd(row.coveredUsd)+' modeled before the next unchecked range or liquidity gap.'
  }else if(row.reason){
   result.textContent=row.reason==='vault'?'Exceeds available output':'Outside token precision or limits'
  }else{
   result.textContent=fmt(row.amount)+' '+label+' → '+fmt(row.output)+' '+row.receive
   caption.textContent=percent(row.impact)+' below spot incl. fee · Estimate only'
  }
 }
 field.addEventListener('input',draw)
 $('positionRange').addEventListener('input',e=>{
  field.value=sizes[Number(e.target.value)]
  draw()
 })
 function render(proof){
  selection.proof=proof
  const {pool}=selection,{status,p}=proof
  const [icon,title]=states[status]
  card.dataset.backing=status
  $('backingState').textContent=icon+' '+title
  $('tierFee').textContent=p?.fee!=null?(p.variable?'Base ':'')+percent(p.fee*100):p?.variable?'Variable':'Unknown'
  $('backingBar').hidden=proof.ratio==null
  $('backingFill').style.width=Math.min(100,(proof.ratio??0)*100)+'%'
  $('backingAmount').textContent=proof.ratio!=null?
   usd(proof.usd)+' in '+proof.anchors.join(' + ')+' · '+percent(100*proof.ratio)+' of '+usd(pool.liq):
   proof.message??(p?'No priced reference asset':'No verified vault data')
  const evidence=$('vaultList')
  evidence.replaceChildren()
  if(p){
   const line=document.createElement('span')
   line.textContent=p.venue+' · Slot '+proof.slot+' · '+stamp(proof.at)
   evidence.append(line)
   for(const side of p.sides){
    const a=document.createElement('a')
    a.href='https://explorer.solana.com/address/'+side.vault
    a.rel='noopener noreferrer';a.target='_blank'
    a.textContent=fmt(Number(side.units)/10**side.decimals)+' '+assetName(side.mint)+' · Vault ↗'
    a.title='Mint '+side.mint
    evidence.append(a)
   }
   if(proof.sol)evidence.append('Coinbase SOL '+usd(proof.sol.price)+' · '+stamp(proof.sol.time))
  }
  draw()
 }
 return function update(pools,pool,mint,label,frame,live,replay){
  clearTimeout(expiry)
  selection={pool,mint,label}
  if(!pool){selection=null;card.hidden=true;return}
  card.hidden=false
  $('depthLabel').textContent='Sell '+label+' · USD'
  const observed=Date.parse(frame.at)
  const ids=pools.map(p=>p.id).sort().join(',')
  const selected=selection
  function paint(batch,message,status='unknown'){
   if(selected!==selection)return
   const now=Date.now()
   for(const item of pools){
    item.proof=batch?.pending?.includes(item.id)?{status:'checking',message:'Matching both token mints…'}:
     batch?assessBacking(item,batch,now):{status,message}
    const node=$('labels').querySelector('[data-pool="'+item.id+'"]')
    if(node)mark(node,item.proof.status)
   }
   render(pool.proof)
   if(batch){
    clearTimeout(expiry)
    const until=Math.min(observed,batch.at,batch.sol?.time??Infinity)+maxAge
    if(Number.isFinite(until))expiry=setTimeout(()=>paint(null,'Expired · Refresh for a new check'),Math.max(0,until-now))
   }
  }
  if(!live||replay||!Number.isFinite(observed)||Date.now()-observed>=maxAge){
   paint(null,replay?'Replay · Live check off':'Saved view · Refresh for a live check')
   return
  }
  paint(null,'Matching both token mints…','checking')
  if(request?.ids!==ids||Date.now()-request.started>=24000){
   const current=request={ids,started:Date.now()}
   const ordered=[pool.id,...pools.filter(item=>item.id!==pool.id).map(item=>item.id)]
   current.pending=observe(ordered,fetch,data=>{
    current.partial=data
    current.paint?.(data)
   })
  }
  request.paint=paint
  if(request.partial)paint(request.partial)
  request.pending.then(data=>{
   if(!Array.isArray(data?.pools)||Date.now()-observed>=maxAge)throw Error()
   paint(data)
  }).catch(()=>paint(null,'Check unavailable · Refresh to retry'))
 }
}
