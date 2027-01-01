import {active,ready} from './access.js'
import {count} from './preview.js'
import {install,transformOrbs} from './preview.js'
import {supportsHistory} from './history-ui.mjs'
import {describe} from './rings.mjs'
import {mascot,oceanLife} from './wildlife.js'
const space=document.getElementById('space')
const dock=document.createElement('div')
dock.id='voyage'
dock.innerHTML=`
 <button id="penguin" aria-label="Ask Salo about the selected sphere" aria-expanded="false" aria-controls="insight"><img alt=""></button>
 <button id="portal"></button>
 <div id="insight" role="status" hidden></div>`
space.append(dock)
const [penguin,portal,insight]=dock.children
const pose=mascot(penguin)
let sceneTime=0
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>reduce.matches||document.body.dataset.paused==='true'
let pro=false, selected, timer, crossing=false
function closeTip(){
 clearTimeout(timer)
 insight.hidden=true
 penguin.setAttribute('aria-expanded','false')
}
function explain(auto){
 closeTip()
 const p=selected
 if(!p)return
 const tx=p.dex==='TX DEX'
 const heading=document.createElement('b')
 heading.textContent=tx?p.name+' USTX':p.dex+' · '+p.name
 const line=tx?p.liq.toLocaleString('en-US',{maximumFractionDigits:6})+' TX displayed at this level.':
  p.swaps.toLocaleString('en-US')+' swaps over 5 minutes at observation.'
 const note=tx?'Larger orders may span several prices.':p.activity?
  'In Activity view, size tracks swaps. Switch to Liquidity to compare reserves.':
  'Size tracks pool reserves. Check exit cost for your position.'
 insight.replaceChildren(heading,document.createTextNode(line+(auto?'':' '+note)+(pro&&p.ring?' Reserves · '+describe(p.ring[5]):'')))
 if(!auto&&supportsHistory(p.id)){
  const cue=document.createElement('div')
  cue.textContent=pro?'See Execution history in live mode to compare 10, 50 and 100 SOL.':'Try Pro for seven days to explore 48-hour exit history.'
  cue.style.color='#8affea'
  insight.append(cue)
 }
 insight.dataset.brief=String(auto)
 if(auto)insight.textContent=tx?line:p.dex+" · "+p.swaps.toLocaleString("en-US")+" swaps / 5m"
 insight.hidden=false
 penguin.setAttribute('aria-expanded','true')
 timer=setTimeout(closeTip,auto?3200:9500)
 if(!still())pose(sceneTime,pro,true)
 if(!still())penguin.animate([{transform:'translateY(0)'},{transform:'translateY(-11px) rotate(6deg)',offset:.44},{transform:'translateY(0)'}],{duration:610})
}
export function guide(p){
 if(p?.id!==selected?.id||p?.activity!==selected?.activity||p?.swaps!==selected?.swaps||p?.liq!==selected?.liq)closeTip()
 selected=p
 penguin.disabled=!p
}
export function react(){explain(true)}
// Salo acknowledges a mouse hover or keyboard focus with his existing wave.
function sayHello(){
 if(!penguin.disabled&&!still())pose(sceneTime,pro,true)
}
penguin.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')sayHello()})
penguin.addEventListener('focus',sayHello)
penguin.onclick=()=>insight.hidden||insight.dataset.brief==='true'?explain(false):closeTip()
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTip()})
function asset(file){return window.localAssets?.[file]??file}
function setWorld(next){
 pro=next
 document.body.dataset.world=pro?'cosmos':'reef'
 portal.textContent=pro?'Back to Ocean':'Enter Pro Space'
 portal.title=pro?'Return to the ocean':'Explore the space theme'
 penguin.firstChild.src=asset(pro?'surfer.webp':'king.webp')
}
setWorld(false)
ready.then(()=>{
 try{
  if(active()&&localStorage.getItem('poolwave.world')==='cosmos'&&!pro&&!crossing){
   setWorld(true)
   count('pro_enter');count('pro_return');count('tier_active')
  }
 }catch{}
})
window.addEventListener('pw-expired',()=>{if(pro)setWorld(false)})
for(const name of ['reef','cosmos','king','surfer'])new Image().src=asset(name+'.webp')
const arrived=install(portal,travel,()=>selected)
async function travel(){
 if(crossing||(!pro&&!active()))return
 crossing=true
 closeTip()
 const next=!pro
 const screen=document.createElement('div')
 try{
  if(!still()){
   screen.id='passage'
   screen.setAttribute('aria-hidden','true')
   screen.innerHTML='<div class="tunnel"><div class="arch"><div class="leaf"></div></div><div class="ripple"></div></div>'
   const [tunnel]=screen.children
   const arch=tunnel.firstChild
   arch.style.backgroundImage='url("'+asset(next?'cosmos.webp':'reef.webp')+'")'
   for(let i=0;i<54;i++){
    const spark=document.createElement('i')
    const angle=i*2.4
    spark.style.cssText='left:'+(50+Math.cos(angle)*(62+i%9*8))+'%;top:'+(53+Math.sin(angle)*(42+i%7*8))+'%;animation-delay:-'+(i%11)/10+'s'
    tunnel.append(spark)
   }
   document.body.append(screen)
   transformOrbs(screen,next)
   // Commit the world only when the camera has passed the threshold.
   const camera=tunnel.animate([
    {transform:'scale(.38)',opacity:0},
    {transform:'scale(.94)',opacity:1,offset:.23},
    {transform:'scale(1.05)',opacity:1,offset:.62,easing:'cubic-bezier(.7,0,.94,.65)'},
    {transform:'scale('+Math.max(8,innerWidth/arch.offsetWidth*1.6,innerHeight/arch.offsetHeight*1.6)+')',opacity:1}
   ],{duration:1640,fill:'forwards'})
   await camera.finished
  }
  setWorld(next)
  if(screen.isConnected)await screen.animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'}).finished
 }finally{
  screen.remove()
  arrived(pro)
  crossing=false
  try{localStorage.setItem('poolwave.world',document.body.dataset.world)}catch{}
 }
}
const tau=Math.PI*2
function guppy(c,x,y,s,t){
 c.save()
 c.translate(x,y);c.rotate(.09*Math.cos(t*2));c.scale(s,s)
 const fin=Math.sin(t*12)
 c.fillStyle='#ff9d4b'
 c.beginPath();c.moveTo(-5,0);c.lineTo(-13+3*fin,-5);c.quadraticCurveTo(-10,0,-13+3*fin,5);c.fill()
 const g=c.createLinearGradient(0,-4,0,4)
 g.addColorStop(0,'#0b587d');g.addColorStop(.46,'#66fff9');g.addColorStop(1,'#ffcd7f')
 c.fillStyle=g;c.beginPath();c.ellipse(0,0,8,3.6,0,0,tau);c.fill()
 c.fillStyle='#07243b';c.beginPath();c.arc(5,-.7,.95,0,tau);c.fill()
 c.restore()
}
function reef(c,w,h,t){
 oceanLife(c,w,h,t)
 // Two shoals at different depths.
 for(let k=0;k<2;k++){
  c.globalAlpha=k?.89:.51
  for(let j=0;j<7;j++){
   const phase=t+j*2.4+k
   const x=((t*(k?31:18)+w*(k?.72:.32)+j*19)%(w+180))-90
   const y=h*(k?.82:.28)+12*Math.sin(j*5)+9*Math.sin(phase*.82)+15*Math.sin(t*.35)
   guppy(c,x,y,(k?.93:.58)*(1+.17*Math.sin(j)),phase)
  }
 }
 for(let i=0;i<35;i++){
  const x=w*((i*.618)%1)+7*Math.sin(t+i),y=h-(i*97+t*(9+i%8))%h,r=1+i%5
  c.globalAlpha=.46;c.strokeStyle='#9deeff';c.lineWidth=.8
  c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
  c.strokeStyle='white';c.beginPath();c.arc(x,y,r*.8,3.7,4.9);c.stroke()
 }
 for(let i=0;i<42;i++){
  const x=(i%2?w:0)+(i%2?-1:1)*(i*37%(w*.165))
  const len=(.048+.133*(.5+.5*Math.cos(i*24)))*h
  const sway=12*Math.sin(t*1.35+x*.014)+16*Math.cos(i)
  c.globalAlpha=.85;c.fillStyle=['#007478','#10b596','#005875','#2c9393'][i%4]
  c.beginPath();c.moveTo(x-5,h)
  c.bezierCurveTo(x-12,h-len*.52,x+sway+4,h-len*.64,x+sway,h-len)
  c.bezierCurveTo(x+sway+15,h-len*.63,x-1,h-len*.53,x+6,h);c.fill()
 }
}
function cosmos(c,w,h,t){
 for(let j=0;j<3;j++){
  const p=(t+j*5.3+.54)%16
  if(p>1.6)continue
  const x=w*(.92-.28*j-.36*p),y=h*(.04+j*.09+.23*p)
  const dx=w*.116,dy=h*.074
  const glow=c.createLinearGradient(x,y,x+dx,y-dy)
  glow.addColorStop(0,'#fff');glow.addColorStop(.22,'#91daffbb');glow.addColorStop(1,'#947dff00')
  c.globalAlpha=Math.sin(Math.PI*p/1.6);c.strokeStyle=glow;c.lineWidth=1.6
  c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y-dy);c.stroke()
  c.fillStyle='white';c.beginPath();c.arc(x,y,1.7,0,tau);c.fill()
 }
}
export function atmosphere(c,w,h,t,stars){
 sceneTime=t;pose(t,pro)
 c.save()
 if(pro){c.drawImage(stars,0,0,w,h);cosmos(c,w,h,t)}
 else reef(c,w,h,t)
 c.globalCompositeOperation='screen'
 for(let i=0;i<10;i++){
  c.globalAlpha=.11+.09*Math.sin(i+t);c.lineWidth=1.2
  c.strokeStyle=pro&&i%2?'#c192ff':'#7defff'
  c.beginPath()
  for(let x=0;x<=w+6;x+=6){
   const u=x/w
   const center=pro?.95-.22*u*u:.04+.015*Math.sin(9*u-t)
   c.lineTo(x,h*center+Math.sin(u*10+t*.65+i*.23)*(pro?24:8)+i*3)
  }
  c.stroke()
 }
 c.restore()
}

// Temporarily use the real Pro renderer without changing the saved theme.
let restoreReef=false
window.addEventListener('pw-focus-world',({detail})=>{
 if(detail&&(detail==='members'||active())&&!pro&&!crossing){restoreReef=true;setWorld(true)}
 if(!detail&&restoreReef){restoreReef=false;setWorld(false)}
})
