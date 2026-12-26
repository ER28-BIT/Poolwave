import {reports} from './reports.js'
import {quotes} from './routes.mjs'
import tokens from './dist/tokens.json'
const $=id=>document.getElementById(id)
export function openLens(asset,modal){
 modal('Execution · '+asset,`<p>StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.</p>
 <form id="sizes"><label>Position <select id="size"><option value="100">$100</option><option value="500">$500</option><option selected value="1000">$1,000</option><option value="2000">$2,000</option></select></label>
 <button class="action">Get estimates</button></form>
 <div id="estimates" role="status"></div><button id="fromQuote">Research Report · Mainnet</button><p><a id="full" target="_blank" rel="noopener">Full assessment on StakeLens ↗</a></p>`)
 $('full').href=$('stakelens-assessment').href
 const form=$('sizes'),out=$('estimates'),size=$('size')
 const key='pw.sol.size.'+asset
 const remember=document.createElement('button')
 remember.type='button'
 const saved=()=>{try{return localStorage.getItem(key)}catch{return null}}
 if([...size.options].some(o=>o.value===saved()))size.value=saved()
 function label(){remember.textContent=saved()===size.value?'Forget saved size':'Save size on device'}
 remember.onclick=()=>{
  try{if(saved()===size.value)localStorage.removeItem(key);else localStorage.setItem(key,size.value);label()}
  catch{remember.textContent='Storage unavailable'}
 }
 label()
 form.after(remember)
 $('fromQuote').onclick=()=>reports(asset,modal,Number(size.value),'estimate')
 size.onchange=()=>{label();out.replaceChildren()}
 form.onsubmit=async e=>{
  e.preventDefault()
  const value=Number(size.value)
  size.disabled=form.querySelector('button').disabled=true
  out.textContent='Requesting two quotes…'
  try{
   const res=await quotes(asset,String(value),tokens)
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!out.isConnected)return
   const oldest=Math.min(Date.parse(data.rayTime),Date.parse(data.jupTime))
   if(!Number.isFinite(oldest)||Date.now()-oldest>=60000)throw Error()
   out.replaceChildren()
   const gap=document.createElement('p')
   gap.className='quoteGap'
   const diff=data.jup-data.ray
   gap.textContent=Math.abs(diff)<.00005?'Same proceeds at four decimals':(diff>0?'Jupiter':'Raydium')+' estimates '+Math.abs(diff).toFixed(4)+' USDC more · '+(10000*Math.abs(diff)/value).toFixed(1)+' bps of position'
   out.append(gap)
   for(const [name,amount,time] of [['Raydium',data.ray,data.rayTime],['Jupiter',data.jup,data.jupTime]]){
    const row=document.createElement('p'),title=document.createElement('b')
    const sphere=document.createElement('span')
    sphere.className='quoteSphere '+(name==='Jupiter'?'jupiter':'raydium')
    sphere.setAttribute('aria-hidden','true')
    title.append(sphere)
    title.append(name+' · '+amount.toFixed(4)+' USDC')
    row.append(title,document.createElement('br'), '$'+Math.abs(value-amount).toFixed(4)+(value>=amount?' below':' above')+' reference · '+time.slice(11,19)+' UTC')
    out.append(row)
   }
   const notes=document.createElement('small')
   notes.textContent=data.usage
   out.append(notes,document.createElement('br'))
   for(const credit of data.credits){
    const a=document.createElement('a')
    a.textContent=credit.label
    if(credit.url.startsWith('https://'))a.href=credit.url
    a.target='_blank';a.rel='noopener';out.append(a,'  ')
   }
   const first=out.firstChild
   setTimeout(()=>{if(first===out.firstChild)out.textContent='Estimates expired. Request fresh quotes.'},Math.max(0,oldest+60000-Date.now()))
  }catch{out.textContent='Two fresh verified quotes are unavailable. Try again or open StakeLens.'}
  finally{size.disabled=form.querySelector('button').disabled=false}
 }
}
