import {supportsHistory} from './history-ui.mjs'
import {orbitSVG} from './rings.mjs'
const dialog=document.createElement('dialog')
dialog.id='threshold'
dialog.setAttribute('aria-labelledby','worldTitle')
document.body.append(dialog)
const key='poolwave.pro.tour.v1'
let seen=false
try{seen=localStorage.getItem(key)==='seen'}catch{}
function remember(){
 seen=true
 try{localStorage.setItem(key,'seen')}catch{}
}
const events=[]
export function count(kind){
 if(location.protocol==='file:')return
 if(window.poolwaveUsageReady)window.dispatchEvent(new CustomEvent('pw-pro',{detail:kind}))
 else events.push(kind)
}
window.addEventListener('pw-ready',()=>events.splice(0).forEach(count),{once:true})
const sample=orbitSVG([1,-1,0,null,-1,1].map(d=>d===null?null:{change:d}))
const still=()=>document.body.dataset.paused==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches
function show(html){
 dialog.innerHTML='<button class="dismiss" aria-label="Close">×</button>'+html
 dialog.querySelector('.dismiss').onclick=()=>dialog.close()
 const membership=document.createElement('button')
 membership.className='memberEntry'
 membership.textContent='Preview the five-pool Members watchlist ↗'
 membership.onclick=()=>{dialog.close();location.hash='members'}
 dialog.append(membership)
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('h2').focus()
}
const title=s=>'<h2 id="worldTitle" tabindex="-1">'+s+'</h2>'
export function install(portal,travel,selected){
 let viewed=false
 const observer=new IntersectionObserver(entries=>{
  if(!viewed&&entries[0].isIntersecting&&document.body.dataset.world==='reef'){
   viewed=true;count('pro_portal_view')
  }
 })
 observer.observe(portal)
 function compare(){
  const tx=selected()?.dex==='TX DEX'
  show(`<div class="kicker">POOLWAVE &nbsp; / &nbsp; FREE PREVIEW</div>
   ${title('What changes in Pro?')}
   <p id="context"></p>
   <div class="comparison">
    <section class="standard"><div class="orb bubble"></div><strong>Standard</strong>
     <b>See the market now</b><p>Compare pool reserves and recent swaps. Explore TX order-book depth.</p></section>
    <section class="premium"><div class="orb planet">${sample}</div><strong>Pro <em>Free</em></strong>
     <b>Compare exit conditions</b><p>See modeled impact for 10, 50 and 100 SOL over 48 hours. Two SOL/USDC pools on Raydium and Orca.</p></section>
   </div>
   <small>Illustrative rings · Coverage varies. No wallet needed. Signed reports cost 0.02 USDC separately.</small>
   <button class="enter">${supportsHistory(selected()?.id)?'Explore history for free':'Enter Pro for free'} →</button><button class="back">Stay underwater</button>`)
  dialog.querySelector('#context').textContent=tx?'Your TX book stays selected. Execution history covers SOL/USDC only.':selected()?'Keep exploring '+selected().name+' on '+selected().dex+'.':'Keep your current market as you travel into space.'
  dialog.querySelector('.back').onclick=()=>dialog.close()
  dialog.querySelector('.enter').onclick=()=>{dialog.close();travel()}
  count('pro_comparison_view')
 }
 portal.onclick=()=>{
  if(document.body.dataset.world==='cosmos')return travel()
  count('pro_portal_open')
  if(seen)travel()
  else compare()
 }
 const review=document.createElement('button')
 review.id='compareAgain';review.textContent='Compare'
 portal.after(review)
 review.onclick=()=>{count('pro_portal_open');compare()}
 function refresh(){review.hidden=!seen||document.body.dataset.world==='cosmos'}
 refresh()
 if(seen&&document.body.dataset.world==="cosmos"){count("pro_enter");count("pro_return")}
 function tour(step){
  const eligible=supportsHistory(selected()?.id)&&!document.getElementById('executionHistory').hidden
  show(`<div class="kicker">POOLWAVE PRO &nbsp; / &nbsp; ${step} OF 2</div>
    ${title(step===1?'Read the rings':'How has exit impact changed?')}
    <div class="orb planet">${sample}</div>
    <small>Illustration · Oldest on the left, newest on the right</small>
    ${step===1?`<p>Reserve rings compare readings from this tab. Execution rings compare modeled impact for 50 SOL every half hour.</p>
     <div class="key"><span>● Higher reserves / lower impact</span><span>● Lower reserves / higher impact</span><span>● Same</span><span>┄ Missing</span></div>`:
     `<p>${eligible?'Compare the latest estimate with the median and worst observed impact for 10, 50 and 100 SOL.':'Choose the supported Raydium or Orca SOL/USDC pool in live mode to see execution history. Your selection stays unchanged.'}</p>
     <p>Check the timestamp and gaps. Estimates use the pool’s 1 SOL reference and exclude routing and network fees.</p>`}
    <button class="enter">${step===1?'Next →':eligible?'View execution history →':'Explore Pro'}</button>
    <button class="back">${step===1?'Skip tour':'Back'}</button>`)
  dialog.querySelector('.enter').onclick=()=>{
   if(step===1)return tour(2)
   dialog.close()
   if(eligible){
    const panel=document.getElementById('executionHistory')
    if(panel.hidden||!supportsHistory(selected()?.id))return
    panel.tabIndex=-1
    panel.focus({preventScroll:true})
    panel.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'})
   }
  }
  dialog.querySelector('.back').onclick=()=>step===1?dialog.close():tour(1)
 }
 return pro=>{
  if(pro){
   window.dispatchEvent(new Event('pw-arrival'))
   count('pro_enter')
   if(seen)count('pro_return')
   else {remember();tour(1)}
  }else if(!viewed){viewed=true;count('pro_portal_view')}
  refresh()
 }
}
export function transformOrbs(screen,toPro){
 if(still())return
 for(const node of [...document.querySelectorAll('.node')].slice(0,5)){
  const rect=node.getBoundingClientRect()
  const orb=document.createElement('i')
  orb.className='traveler'
  const r=Math.min(86,rect.width*.65)
  Object.assign(orb.style,{width:r+'px',height:r+'px',left:rect.left+(rect.width-r)/2+'px',top:rect.top+(rect.height-r)/2+'px'})
  screen.append(orb)
  const dx=innerWidth/2-rect.left-rect.width/2,dy=innerHeight/2-rect.top-rect.height/2
  const start='radial-gradient(circle at 30% 20%,white,transparent 15%,#4afaff40 60%,#9dfff8)'
  const end='radial-gradient(circle at 25% 20%,#9afaff,#544fe8 35%,#17053b 80%)'
  orb.style.background=toPro?start:end
  if(!toPro)orb.classList.add('withRing')
  orb.animate([{opacity:0},{opacity:1,offset:.2},{transform:'translate('+dx*.46+'px,'+dy*.46+'px) scale(.7)',offset:.62},{transform:'translate('+dx+'px,'+dy+'px) scale(.08)',opacity:0}],{duration:1250,fill:'both'})
  setTimeout(()=>{orb.style.background=toPro?end:start;orb.classList.toggle('withRing',toPro)},560)
 }
}
