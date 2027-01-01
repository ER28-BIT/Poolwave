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
const still=()=>document.body.dataset.paused==='true'||matchMedia('(prefers-reduced-motion: reduce)').matches
export function install(portal,travel){
 let viewed=false
 const observer=new IntersectionObserver(entries=>{
  if(!viewed&&entries[0].isIntersecting&&document.body.dataset.world==='reef'){
   viewed=true;count('pro_portal_view')
  }
 })
 observer.observe(portal)
 const inPro=()=>document.body.dataset.world==='cosmos'
 function compare(membership=false){
  if(dialog.open)return
  const pro=inPro()
  dialog.className='tierPicker'
  dialog.innerHTML=`
   <button class="dismiss" aria-label="Close">×</button>
   <div class="kicker">POOLWAVE　/　${membership?'MEMBERSHIP':'DISCOVERY'}</div>
   <h2 id="worldTitle" tabindex="-1">${membership?'What does Membership add?':'Choose how you explore'}</h2>
   <p class="intro">Pro checks one position at a time. Members would flag which pools on your watchlist need a closer look.</p>
   <div class="tierGrid">
    <section class="sea">
     <div class="illustration"></div>
     <h3>Ocean</h3><small>Free · Live explorer</small>
     <b>Explore pools</b>
     <p>Read liquidity, volume and recent swaps on the bubble map. Compare pools and share a snapshot.</p>
     <button class="seaChoice">${pro?'Return to':'Stay in'} Ocean</button>
    </section>
    <section class="spaceTier">
     <div class="illustration"></div>
     <h3>Pro Space</h3><small>Free · No signup</small>
     <b>Research a position</b>
     <p>Compare staking liquidity, model a TX sale and inspect up to 48 hours of SOL/USDC exit impact on Raydium and Orca.</p>
     <button class="spaceChoice">${pro?'Stay in Pro Space':'Enter Pro Space'}</button>
    </section>
    <section class="memberTier">
     <div class="illustration"></div>
     <h3>Members</h3><small>Proposed · $19/month</small>
     <b>Monitor five pools</b>
     <p>Rank five sample pools by exit score. Try the advisory poll and agent demo. Depth alerts are planned.</p>
     <button class="watchChoice">Try sample watchlist</button>
    </section>
   </div>
   <small class="foot">No enrollment or charge. The Members preview uses sample data. Signed reports cost 0.02–0.05 USDC each and always require separate payment.</small>`
  dialog.dataset.focus=membership?'members':'pro'
  dialog.querySelector('.dismiss').onclick=()=>dialog.close()
  dialog.onclose=()=>{
   if(location.hash==='#members'&&!document.querySelector('#observatory[open]'))
     history.replaceState(history.state,'',location.pathname+location.search)
  }
  const select=next=>{
   dialog.close()
   if(location.hash==='#members')history.replaceState(history.state,'',location.pathname+location.search)
   if(pro!==next)travel()
  }
  dialog.querySelector('.seaChoice').onclick=()=>select(false)
  dialog.querySelector('.spaceChoice').onclick=()=>select(true)
  dialog.querySelector('.watchChoice').onclick=()=>{
   dialog.close()
   history.replaceState(history.state,'','#members')
   window.dispatchEvent(new Event('pw-watchlist'))
  }
  dialog.showModal()
  dialog.querySelector('h2').focus({preventScroll:true})
  dialog.scrollTop=0
  count('pro_comparison_view')
 }
 window.addEventListener('pw-tiers',()=>compare(true))
 document.getElementById('spaceEntry').onclick=()=>{count('pro_portal_open');compare()}
 portal.onclick=()=>{
  if(inPro())return travel()
  count('pro_portal_open')
  if(seen)travel()
  else compare()
 }
 if(seen&&inPro()){count('pro_enter');count('pro_return')}
 return pro=>{
  if(pro){
   count('pro_enter')
   if(seen)count('pro_return')
   else remember()
   window.dispatchEvent(new Event('pw-arrival'))
  }else if(!viewed){viewed=true;count('pro_portal_view')}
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
