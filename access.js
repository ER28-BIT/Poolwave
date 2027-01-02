import {launchTour,trialLabel,terms} from './tour.js'
import {verifyTrial} from './wallet-trial.js'
import qr from 'qrcode-generator'

const api=async (op,headers={})=>{
 const channel=['trial','order'].includes(op)&&window.pwChannel?.()
 const r=await fetch('/api/pro/'+op,{method:'POST',credentials:'same-origin',redirect:'error',
  headers:{'X-Poolwave-Pass':'1',...(channel?{'X-Poolwave-Channel':channel}:{}),...headers},signal:AbortSignal.timeout(26000)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
let state={},expiry
export const active=()=>state.until>Date.now()
function update(data){
 state=data
 clearTimeout(expiry)
 const check=()=>{
  if(!active())return window.dispatchEvent(new Event('pw-expired'))
  expiry=setTimeout(check,Math.min(state.until-Date.now()+30,3600000))
 }
 if(active())check()
 const label=document.getElementById('proPlan')
 document.getElementById('spaceEntry').textContent=active()?'Enter Pro Space':state.trial||state.paid?'Explore Pro':'Pro · 7 days free'
 label.textContent=active()&&!state.paid?'Pro · '+Math.ceil((state.until-Date.now())/86400000)+'d':'Pro plan'
}
export const ready=location.protocol==='file:'?Promise.resolve():api('status').then(update).catch(()=>{})
window.pwAccess={ready,active}
export const expired=()=>!active()&&!!(state.trial||state.paid)
export const action=()=>active()?'Enter Pro Space':expired()?'Choose a Pro pass':trialLabel
export async function trial(count,demo){
 const result=await verifyTrial(api,!!demo)
 if(result==='demo'){demo();return false}
 if(!result)return false
 update(result)
 if(result.started)count('tier_trial')
 return true
}
const date=n=>new Date(n).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})
export function plans(count,enter){
 const d=document.createElement('dialog')
 d.id='proPass'
 d.setAttribute('aria-labelledby','passTitle')
 document.body.append(d)
 let timer,busy=false
 d.onclose=()=>{clearTimeout(timer);d.remove()}
 function frame(title){
  clearTimeout(timer)
  d.innerHTML='<button class="passClose" aria-label="Close">×</button><small>POOLWAVE　/　PRO SPACE</small><h2 id="passTitle"></h2>'
  d.querySelector('h2').textContent=title
  d.querySelector('button').onclick=()=>d.close()
  d.scrollTop=0
 }
 function add(tag,text,parent=d){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
 }
 function button(text,fn,cls=''){
  const b=add('button',text)
  b.className=cls
  b.onclick=async()=>{
   if(busy)return
   busy=true;b.disabled=true
   try{await fn()}catch{
    const status=d.querySelector('[role=status]')||add('p','')
    status.textContent='Unable to check access. If you paid, keep your code and retry verification. Do not pay again.'
   }finally{busy=false;b.disabled=false}
  }
  return b
 }
 function finish(){
  d.close()
  enter()
 }
 function restore(){
  frame('Restore your pass')
  add('p','Enter the private access code from your Poolwave Pro file. Never enter a wallet key or recovery phrase.')
  const input=add('input','')
  input.type='password';input.autocomplete='off';input.placeholder='64-character Poolwave code'
  input.setAttribute('aria-label','Poolwave access code')
  button('Restore access',async()=>{
   if(!/^[0-9a-f]{64}$/.test(input.value.trim())){msg.textContent='Enter the 64-character code from your pass file.';return}
   try{
    update(await api('restore',{'X-Poolwave-Code':input.value.trim()}))
    input.value=''
    menu()
   }catch{msg.textContent='Could not restore this code. Check it and try again.'}
  },'bright')
  const msg=add('p','');msg.setAttribute('role','status')
  button('Back to plans',menu)
 }
 async function save(){
  const {key}=await api('code')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['Poolwave Pro access code. Keep private.\n'+key+'\n\nRestore at https://poolwave.measuretwice.xyz/#pro\nSelect Restore access, then paste the 64-character code.\n'],{type:'text/plain'}))
  link.download='Poolwave-Pro-access.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 function checkout(amount,recover=false){
  const plan={'X-Poolwave-Plan':String(amount)}
  frame(amount===60?'One year · 60 USDC':'30 days · 8 USDC')
  add('p','One payment on Solana mainnet. Network fees may apply. No auto-renewal. Any trial time remaining is added to the pass.')
  const status=add('p','')
  status.setAttribute('role','status')
  const slot=add('div','')
  let attempts=0,checking=false
  async function check(first=false){
   if(!d.open||!slot.isConnected||checking)return
   checking=true
   clearTimeout(timer)
   status.textContent=first?'Checking Solana Pay availability…':'Checking for a finalized transfer…'
   try{
    const result=await api(first?'order':'check',plan)
    if(!d.open||!slot.isConnected)return
    update(result)
    if(result.paid>Date.now()&&!result.pending.includes(amount)){
     frame('Your Pro pass is active')
     add('p','Access through '+date(result.paid)+'. Keep your private code for other devices.')
     button('Enter Pro Space',finish,'bright')
     button('Save access code',save)
     return
    }
    if(result.uri&&first){
     state.pending=[...new Set([...(state.pending||[]),amount])]
     const code=qr(0,'M')
     code.addData(result.uri);code.make()
     const img=add('img','',slot)
     img.alt='Solana Pay QR for '+amount+' USDC'
     img.src=code.createDataURL(5,20)
     const a=add('a','Open Solana Pay · '+amount+' USDC',slot)
     a.href=result.uri
     add('small','Confirm the amount, USDC and recipient in your wallet. Use this code only once. Do not send a manual transfer.',slot)
     add('code',result.uri.slice(7).split('?')[0],slot)
    }
    if(first&&result.wait){status.textContent='A recent check is still pending. Wait a few seconds and reopen the plan.';return}
    status.textContent='Awaiting finality. If you paid, do not pay again.'
    if(++attempts<15)timer=setTimeout(()=>check(),12000)
   }catch{
    slot.replaceChildren()
    status.textContent='Verification unavailable. If you paid, keep your code and recheck later. Do not pay again.'
   }finally{checking=false}
  }
  if(recover){
   button('Check payment',()=>check(),'bright')
   check()
  }else{
   add('p','Save your private access code before paying. Anyone with this code can use the pass. You’ll need it to recover access if you clear cookies or switch devices.')
   const backup=button('1 · Save access code',async()=>{
    update(await api('create'))
    await save()
    next.disabled=false
   })
   const next=button('2 · I saved my code. Show payment',async()=>{
    next.hidden=true
    backup.hidden=true
    await check(true)
    if(slot.isConnected){
     if(!slot.children.length)next.hidden=false
     button('Check payment',()=>check())
    }
   },'bright')
   next.disabled=true
  }
  button('Back to plans',menu)
 }
 function menu(){
  const eligible=!active()&&!expired()
  frame(eligible?'Try Pro Space free':'Choose a Pro pass')
  add('p',active()?(state.paid?'Paid access':'Trial')+' through '+date(state.until)+'.':state.trial||state.paid?'Your access has ended. Ocean remains free.':terms+' One trial per wallet. Sign in again to resume.')
  if(eligible){
   const demo=()=>launchTour(()=>start.click())
   const start=button(trialLabel,async()=>{if(await trial(count,demo)){if(active())finish();else menu()}},'bright')
   button('Try the wallet-free demo',demo)
  }
  if(!(state.paid>Date.now())){
   if(state.pending?.length)add('p','Already sent USDC? Check the previous payment below before opening another request.')
   add('p','Both passes include staking comparisons, TX sale modeling and SOL exit history. Signed reports and Membership are separate.')
   button('$5/month billed annually · 60 USDC upfront',()=>{count('tier_year');checkout(60)},eligible?'':'bright')
   button('30 days · 8 USDC',()=>{count('tier_month');checkout(8)})
   add('small','Solana Pay · One-time approval · No auto-renewal')
  }
  for(const amount of state.pending||[])button('Check previous '+amount+' USDC payment',()=>checkout(amount,true))
  if(active())button('Enter Pro Space',finish)
  if(state.known)button('Save access code',save)
  button('Restore access',restore)
 }
 menu()
 d.showModal()
}
