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
     <b>See what changed</b><p>Read the last six changes in Solana pool reserves. Replay earlier readings from this tab.</p></section>
   </div>
   <small>Illustrative rings · No wallet required. Optional paid reports are separate.</small>
   <button class="enter">Enter Pro for free →</button><button class="back">Stay underwater</button>`)
  dialog.querySelector('#context').textContent=tx?'Your TX book stays selected. Switch to Solana in Pro to see reserve history.':selected()?'Keep exploring '+selected().name+' on '+selected().dex+'.':'Keep your current market as you travel into space.'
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
  const tx=selected()?.dex==='TX DEX'
  show(`<div class="kicker">POOLWAVE PRO &nbsp; / &nbsp; ${step} OF 2</div>
    ${title(step===1?'Read the rings':'Follow your pool')}
    <div class="orb planet">${sample}</div>
    <small>Illustration · Oldest on the left, newest on the right</small>
    ${step===1?`<p>Each segment compares two readings of the same Solana pool’s USD reserves.</p>
     <div class="key"><span>● Up</span><span>● Down</span><span>● Same</span><span>┄ Missing</span></div>`:
     `<p>${tx?'Choose Solana to explore reserve rings. TX shows order-book levels.':'Choose a planet, then open Reserve history in Pool details.'} Rings fill after two readings in this tab. Gaps over 90 seconds stay dashed.</p>
     <p>Token prices can move reserves. Check exit cost separately.</p>`}
    <button class="enter">${step===1?'Next →':'Explore Pro'}</button>
    <button class="back">${step===1?'Skip tour':'Back'}</button>`)
  dialog.querySelector('.enter').onclick=()=>step===1?tour(2):dialog.close()
  dialog.querySelector('.back').onclick=()=>step===1?dialog.close():tour(1)
 }
 return pro=>{
  if(pro){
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
