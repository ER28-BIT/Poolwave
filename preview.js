import {introMarkup,launchTour,demoLabel} from './tour.js'
import {active,ready,action,trial,plans,expired} from './access.js'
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
 const openPlans=()=>plans(count,async()=>{
  if(!inPro())await travel()
  if(['#staking','#tx','#change'].includes(location.hash))window.dispatchEvent(new Event('pw-deep'))
 })
 window.addEventListener('pw-plans',openPlans)
 document.getElementById('proPlan').onclick=openPlans
 async function compare(membership=false){
  await ready
  if(dialog.open||document.querySelector('#proPass[open]'))return
  const pro=inPro()
  const intro=!membership&&!active()&&!expired()
  dialog.className=intro?'proIntro':'tierPicker'
  dialog.innerHTML=intro?introMarkup():`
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
     <h3>Pro Space</h3><small>${active()?'Active':expired()?'Trial ended':'7 days free'} · No auto-renewal</small>
     <b>Research a position</b>
     <p>Compare staking liquidity, model a TX sale and see up to 48 hours of SOL exit history.</p>
     <div class="pwPrice"><strong>$5/month billed annually</strong><br>60 USDC upfront or 8 USDC for 30 days</div>
     ${!active()&&!expired()?'<button class="tryDemo">'+demoLabel+'</button>':''}
     <button class="spaceChoice">${pro?'Stay in Pro Space':action()}</button>
    </section>
    <section class="memberTier">
     <div class="illustration"></div>
     <h3>Members</h3><small>Proposed · $19/month</small>
     <b>Monitor five pools</b>
     <p>Rank five sample pools by exit score. Try the advisory poll and agent demo. Depth alerts are planned.</p>
     <button class="watchChoice">Try sample watchlist</button>
    </section>
   </div>
   <button class="pwPlans">Pro plans &amp; restore access →</button>
   <small class="foot" role="status">One free trial per Solana wallet. Sign a message only. Membership is a sample preview. Signed reports are separate at 0.02–0.05 USDC each.</small>`
  dialog.dataset.focus=membership?'members':'pro'
  dialog.querySelector('.dismiss').onclick=()=>dialog.close()
  dialog.onclose=()=>{
   if(location.hash==='#members'&&!document.querySelector('#observatory[open]'))
     history.replaceState(history.state,'',location.pathname+location.search)
  }
  dialog.querySelector('.pwPlans').onclick=()=>{dialog.close();openPlans()}
  const demo=()=>launchTour(()=>dialog.querySelector('.spaceChoice').click())
  const demoButton=dialog.querySelector('.tryDemo')
  if(demoButton)demoButton.onclick=demo
  const select=async next=>{
   if(next&&!active()){
    if(expired()){dialog.close();openPlans();return}
    const button=dialog.querySelector('.spaceChoice')
    button.disabled=true
    try{
     if(!await trial(count,demo))return
     if(!active()){dialog.close();openPlans();return}
    }catch{dialog.querySelector('.foot').textContent='Sign-in unavailable. Retry with a Solana wallet.';return}
    finally{button.disabled=false}
    if(!dialog.open)return
   }
   dialog.close()
   if(location.hash==='#members')history.replaceState(history.state,'',location.pathname+location.search)
   if(pro!==next)await travel()
   if(['#staking','#tx','#change'].includes(location.hash)){
    if(next)window.dispatchEvent(new Event('pw-deep'))
    else history.replaceState(history.state,'',location.pathname+location.search)
   }
  }
  if(!intro)dialog.querySelector('.seaChoice').onclick=()=>select(false)
  dialog.querySelector('.spaceChoice').onclick=()=>select(true)
  if(!intro)dialog.querySelector('.watchChoice').onclick=()=>{
   dialog.close()
   count('tier_preview')
   if(pro)count('tier_pro_preview')
   history.replaceState(history.state,'','#members')
   window.dispatchEvent(new Event('pw-watchlist'))
  }
  dialog.showModal()
  dialog.querySelector('h2').focus({preventScroll:true})
  dialog.scrollTop=0
  if(!intro)count('pro_comparison_view')
  if(membership){count('tier_members');if(pro)count('tier_pro_members')}
 }
 window.addEventListener('pw-pro-gate',()=>compare())
 window.addEventListener('pw-tiers',()=>compare(true))
 document.getElementById('spaceEntry').onclick=()=>{count('pro_portal_open');compare()}
 portal.onclick=()=>{
  if(inPro())return travel()
  count('pro_portal_open')
  if(seen&&active())travel()
  else compare()
 }

 return pro=>{
  if(pro){
   count('pro_enter');count('tier_active');count('tier_enter')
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
