import {orbitSVG,describe} from './rings.mjs'
import {liquid,filaments,bubble} from './currents.js'
import {atmosphere,guide,react} from './worlds.js'
import {activityStats} from './activity.mjs'
import {WebGLRenderer, Scene, OrthographicCamera, Mesh, SphereGeometry, MeshMatcapMaterial, TextureLoader, SRGBColorSpace} from 'three'
const $=id=>document.getElementById(id)
export const colors=['#5fffe0','#b68aff','#ffac5c','#62bcff','#ff7bb6']
const sky=$('sky'), world=$('world'), ctx=sky.getContext('2d')
let W,H,width,midX,midY,zoom=1,angle=0,clock=0,previous=0,nodes=[],active=0,drag
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const scene=new Scene(), camera=new OrthographicCamera(-1,1,1,-1,1,3000)
camera.position.z=1500
let renderer
const textures=colors.map((_,i)=>{const img=new Image();const src='gem'+[4,2,5,1,3][i]+'.webp';img.src=window.localAssets?.[src]??src;return img})
if(world.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})){
 renderer=new WebGLRenderer({canvas:world,alpha:true,antialias:true,preserveDrawingBuffer:true})
 const geometry=new SphereGeometry(1,72,48)
 for(const img of textures){
  const map=new TextureLoader().load(img.src)
  map.colorSpace=SRGBColorSpace
  const mesh=new Mesh(geometry,new MeshMatcapMaterial({matcap:map}))
  mesh.userData.flow=liquid(mesh.material)
  scene.add(mesh)
 }
}
let stars
function resize(){
 W=sky.clientWidth;H=sky.clientHeight
 const scale=Math.min(devicePixelRatio,2)
 sky.width=W*scale;sky.height=H*scale;ctx.setTransform(scale,0,0,scale,0,0)
 renderer?.setPixelRatio(scale);renderer?.setSize(W,H,false)
 Object.assign(camera,{left:0,right:W,top:H,bottom:0});camera.updateProjectionMatrix()
 width=W<=760?W:W-($('txmap')||$('details')).getBoundingClientRect().width-W*.045
 midX=width*.51;midY=H*(W<=760?.52:.477)
 stars=document.createElement('canvas');stars.width=sky.width;stars.height=sky.height
 const c=stars.getContext('2d');c.scale(scale,scale)
 let seed=17
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 for(let j=0;j<W*H/540;j++){
  const x=rnd()*W,y=rnd()*H
  c.fillStyle='rgba(185,210,255,'+(rnd()**3*.68+.09)+')'
  c.beginPath();c.arc(x,y,rnd()**4*1.05+.25,0,7);c.fill()
 }
}
const positions=[[0,0],[-.252,-.21],[.258,.21],[.219,-.287],[-.249,.241]]
const txPositions=[[0,-.035],[-.238,-.15],[.23,.075],[.18,-.265],[-.217,.177]]
function layout(){
 const mobile=W<=760, base=Math.min(width*(mobile?.13:.106),H*(mobile?.106:.146))*zoom
 const max=Math.max(...nodes.map(n=>n.pool.activity?n.pool.swaps:n.pool.liq),1)
 for(const [i,n] of nodes.entries()){
  let [dx,dy]=(n.pool.dex==="TX DEX"?txPositions:positions)[i]
  if(mobile){dx*=1.24;dy*=.91}
  const depth=i===0?0:(i%2?-.11:.13)
  const turn=dx*Math.cos(angle)+depth*Math.sin(angle)
  n.z=depth*Math.cos(angle)-dx*Math.sin(angle)
  n.x=midX+turn*width*zoom
  n.y=midY+dy*H*zoom+Math.sin(clock*.47+i*2)*4
  n.r=base*(.19+.81*Math.cbrt((n.pool.activity?n.pool.swaps:n.pool.liq)/max))*(1+n.z*.38)
  if(i===1&&!mobile)n.y=Math.max(n.y,$("token").offsetTop+$("token").offsetHeight+n.r+20)
  if(i===3&&W<=1000)n.y=Math.max(n.y,$('token').offsetTop+$('token').offsetHeight+n.r+10)
  if(i===2)n.y-=mobile?27:32
  if(focusMix&&i===active){
   n.x+=(midX-n.x)*focusMix;n.y+=(H*.47-n.y)*focusMix;n.z+=(.25-n.z)*focusMix
   n.r+=(Math.min(width*.225,H*.2)*zoom-n.r)*focusMix
  }
  Object.assign(n.el.style,{width:n.r*2+'px',height:n.r*2+'px',left:n.x+'px',top:n.y+'px',zIndex:String(10+Math.round(n.z*10))})
 }
}
function orbit(rad,slant,ratio,alpha,index){
 ctx.save();ctx.translate(midX,midY);ctx.rotate(slant)
 ctx.beginPath();ctx.ellipse(0,0,rad,rad*ratio,0,0,7)
 ctx.strokeStyle='rgba(143,175,246,'+alpha+')';ctx.lineWidth=.9;ctx.stroke()
 for(let j=0;j<90;j++){
  const a=j*.069813+index+clock*.014
  ctx.fillStyle=j%15?'#a1c3ff45':'#bddeffae'
  ctx.beginPath();ctx.arc(rad*Math.cos(a),rad*ratio*Math.sin(a),j%15?.7:1.85,0,7);ctx.fill()
 }
 ctx.restore()
}
function connections(){
 const origin=nodes[active]
 if(!origin)return
 ctx.save()
 for(const n of nodes){
  if(n===origin||isolated)continue
  const shared=n.pool.assets.filter(id=>origin.pool.assets.includes(id)).length
  if(!shared)continue
  const {x,y}=origin,dx=n.x-x,dy=n.y-y
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo(x+dx*.5-dy*.22,y+dy*.5+dx*.22,n.x,n.y)
  ctx.strokeStyle=colors[active]+(shared===2?'98':'48')
  ctx.lineWidth=shared===2?2:1.2
  ctx.setLineDash([5,6]);ctx.lineDashOffset=-clock*7;ctx.stroke()
 }
 ctx.restore()
}
function trails(n){
 const v=n.pool.relative
 if(!v)return
 const count=Math.min(18,4+Math.round(Math.log1p(Math.abs(v)*1000)*3))
 ctx.save()
 ctx.lineWidth=2;ctx.lineCap='round'
 ctx.strokeStyle=v>0?'#5fffe0':'#ff82aa'
 for(let j=0;j<count;j++){
  const t=(clock*.46+j*.38196)%1,a=j*2.39996
  const r=n.r+14+(v>0?1-t:t)*Math.min(55,n.r*.8)
  ctx.globalAlpha=Math.sin(Math.PI*t)*.8
  ctx.beginPath();ctx.moveTo(n.x+r*Math.cos(a),n.y+r*Math.sin(a))
  ctx.lineTo(n.x+(r+10)*Math.cos(a),n.y+(r+10)*Math.sin(a));ctx.stroke()
 }
 ctx.restore()
}
let isolated=false,focusMix=0
function isolate(on){
 isolated=on
 $('isolate').textContent=on?'Show all':nodes[active]?.pool.hint?'Focus level':'Focus pool'
 $('isolate').setAttribute('aria-pressed',String(on))
 for(const [i,n] of nodes.entries())n.el.hidden=on&&i!==active
}
$('isolate').onclick=()=>isolate(!isolated)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open)isolate(false)})
let gauge=null,fill=0,executionRing=null
export function executionOrbit(ring){executionRing=ring}
export function halo(value){gauge=value}
function frame(now){
 const ocean=document.body.dataset.world==="reef"
 const dt=Math.min(.05,(now-previous)/1000);previous=now
 if(!paused)clock+=dt
 focusMix+=(Number(isolated)-focusMix)*(paused?1:1-Math.exp(-12*dt))
 if(Math.abs(Number(isolated)-focusMix)<.001)focusMix=Number(isolated)
 ctx.clearRect(0,0,W,H);atmosphere(ctx,W,H,clock,stars)
 layout()
 const span=Math.min(width,H*1.42)*zoom
 orbit(span*.31,-.32,.49,.23,1);orbit(span*.435,.28,.51,.2,2);orbit(span*.55,-.38,.51,.14,3);orbit(span*.61,.22,.66,.09,4)
 connections()
 for(const [i,n] of nodes.entries()){
  if(isolated&&i!==active)continue
  trails(n)
  if(document.body.dataset.world==="cosmos"&&n.pool.ring){
   ctx.save();ctx.translate(n.x,n.y);ctx.rotate(-16*Math.PI/180)
   ctx.strokeStyle="#bfdcff99";ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,0,1.7*n.r,.44*n.r,0,Math.PI,2*Math.PI);ctx.stroke();ctx.restore()
  }
  if(!ocean&&i===active&&executionRing){
   ctx.save();ctx.translate(n.x,n.y);ctx.rotate(.32);ctx.lineWidth=2.5
   executionRing.forEach((point,k)=>{
    ctx.strokeStyle=!point?'#b6c9e488':point.change>0?'#45ffcc':point.change<0?'#ff779d':'#ffdf86'
    ctx.setLineDash(point?[]:[3,5]);ctx.beginPath()
    ctx.ellipse(0,0,1.95*n.r,.64*n.r,0,Math.PI+k*Math.PI/6+.03,Math.PI+(k+1)*Math.PI/6-.03);ctx.stroke()
   });ctx.restore()
  }
  const {x,y,r,pool}=n
  n.flow=(n.flow??i*1.82)+(paused?0:dt)*(.36+.081*Math.log2(1+Math.max(0,pool.swaps||0)))
  if(n.flash && !paused){
   const t=(clock-n.flash.start)/1.35
   if(t>=1)delete n.flash
   else{
    ctx.save()
    ctx.strokeStyle=n.flash.buy?'#5fffe0':'#ff7bb6'
    ctx.globalAlpha=1-t;ctx.lineWidth=4
    ctx.beginPath();ctx.arc(x,y,r+4+42*(n.flash.buy?1-t:t),0,Math.PI*2);ctx.stroke()
    ctx.restore()
   }
  }
  if(pool.activity){
   const start=-Math.PI/2,end=start+2*Math.PI
   ctx.save()
   ctx.lineWidth=3
   ctx.beginPath();ctx.arc(x,y,r+3,start,end);ctx.strokeStyle=pool.swaps?'#ff78b1':'#73809c';ctx.stroke()
   if(pool.buys){ctx.beginPath();ctx.arc(x,y,r+3,start,start+2*Math.PI*pool.buys/pool.swaps);ctx.strokeStyle='#63ffdb';ctx.stroke()}
   ctx.restore()
  }
  const glow=ctx.createRadialGradient(x,y,r*.45,x,y,r*2.2)
  if(pool.activity)ctx.globalAlpha=.2+.8*pool.intensity
  glow.addColorStop(0,colors[i]+'61');glow.addColorStop(.38,colors[i]+'22');glow.addColorStop(1,colors[i]+'00')
  ctx.fillStyle=glow;ctx.fillRect(x-r*2.2,y-r*2.2,r*4.4,r*4.4);ctx.globalAlpha=1
  // Each orbit is a compressed view of five-minute activity.
  if(pool.swaps){
   const count=Math.ceil(10*Math.log2(pool.swaps+1))
   const buys=Math.round(count*pool.buys/pool.swaps)
   for(let j=0;j<count;j++){
    const buy=j<buys
    const phase=(j*.618034+clock*(.16+.032*Math.log2(1+pool.swaps)))%1
    const d=buy?1-phase:phase
    const theta=j*2.39996+(buy?1:-1)*(phase*1.8+clock*.15)
    const distance=r+5+d*(r*.7+16)
    const px=x+Math.cos(theta)*distance,py=y+Math.sin(theta)*distance
    ctx.globalAlpha=Math.sin(Math.PI*phase)*.85
    ctx.fillStyle=buy?'#67ffce':'#ff89ab'
    ctx.beginPath();ctx.arc(px,py,.8+j%4*.3,0,7);ctx.fill()
   }
   ctx.globalAlpha=1
  }
  const phase=(clock*(.15+Math.log10(1+pool.swaps)*.29)+i*.28)%1
  if(pool.swaps){
   ctx.globalAlpha=.38*(1-phase);ctx.strokeStyle=colors[i];ctx.lineWidth=1.5
   ctx.beginPath();ctx.arc(x,y,r*(1.02+phase*.43),0,7);ctx.stroke();ctx.globalAlpha=1
  }
  if(i===active&&gauge!==null){
   fill+=(gauge-fill)*(paused?1:1-Math.exp(-14*dt))
   const radius=r+19,start=-Math.PI/2,finish=start+Math.PI*2*fill
   ctx.save()
   ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#abc1f63b'
   ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke()
   const grad=ctx.createLinearGradient(x-radius,y,x+radius,y)
   grad.addColorStop(0,'#aa8bff');grad.addColorStop(1,'#65fff2')
   ctx.strokeStyle=grad;ctx.shadowColor='#7edaff';ctx.shadowBlur=10
   ctx.beginPath();ctx.arc(x,y,radius,start,finish);ctx.stroke()
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+radius*Math.cos(finish),y+radius*Math.sin(finish),4,0,Math.PI*2);ctx.fill()
   ctx.restore()
  }
  if(i===active){
   ctx.lineWidth=1;ctx.strokeStyle=colors[i]+'a8'
   ctx.beginPath();ctx.arc(x,y,r+7,0,7);ctx.stroke()
   ctx.setLineDash([2,7]);ctx.beginPath();ctx.arc(x,y,r+12,0,7);ctx.stroke();ctx.setLineDash([])
  }
  if(ocean)bubble(ctx,x,y,r,n.flow,colors[i])
  else if(!renderer&&textures[i].naturalWidth)ctx.drawImage(textures[i],x-r,y-r,r*2,r*2)
  if(!renderer&&!ocean)filaments(ctx,x,y,r,n.flow)
 }
 if(renderer&&!ocean){
  scene.children.forEach((mesh,i)=>{
   const n=nodes[i];mesh.visible=!!n&&(!isolated||i===active)
   if(n){mesh.userData.flow.value=n.flow??0;mesh.position.set(n.x,H-n.y,n.z*500);mesh.scale.setScalar(n.r)}
  })
  renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
}
export function flash(id,buy){
 const node=nodes.find(n=>n.pool.id===id)
 if(node&&!paused)node.flash={start:clock,buy}
}
export function show(pools,index,select,format){
 active=index
 guide(pools[index])
 const focused=document.activeElement?.dataset.pool
 $('labels').replaceChildren()
 nodes=pools.map((pool,i)=>{
  if(pool.activity)pool.intensity=activityStats(pool).brightness
  const el=document.createElement('button');el.className='node';el.style.setProperty('--tone',colors[i])
  el.setAttribute('aria-pressed',String(i===index))
  const tag=document.createElement('span');tag.className='tag';tag.textContent=pool.name
  const value=document.createElement('small');value.textContent=pool.dex+' · '+(pool.activity?pool.swaps.toLocaleString()+' swaps':format(pool.liq))
  tag.append(value);el.append(tag);$('labels').append(el)
  el.dataset.pool=pool.id
  if(pool.assets){
   const chip=document.createElement('span')
   chip.className='backingMark';chip.setAttribute('role','img')
   el.append(chip)
  }
  if(pool.ring){
   el.insertAdjacentHTML("afterbegin",orbitSVG(pool.ring))
   const note=document.createElement("span");note.className="ringLabel";note.textContent="Reserve change · "+describe(pool.ring[5]);el.append(note)
  }
  const preview=document.createElement('small')
  preview.className='preview'
  preview.textContent=pool.hint||pool.swaps+' swaps · 5m · '+pool.buys+' buys / '+pool.sells+' sells'
  tag.append(preview)
  if(i===index){
   const detail=document.createElement('small')
   detail.className='deep'
   detail.textContent=pool.hint||preview.textContent+' · '+format(pool.vol)+' volume (24h)'
   tag.append(detail)
  }
  el.onclick=e=>{
   if(e.detail&&moved)return
   if(e.isTrusted&&!document.body.classList.contains("replaying"))window.dispatchEvent(new CustomEvent("poolwave-pick",{detail:pool.id}))
   select(i)
   if(pool.dex==="TX DEX")react()
   const target=$('labels').children[i]
   if(!e.detail)target.focus({preventScroll:true})
   else {target.classList.add('peek');setTimeout(()=>target.classList.remove('peek'),3500)}
  }
  el.onblur=()=>el.classList.remove('peek')
  el.onpointerleave=e=>{if(e.pointerType==='mouse')el.classList.remove('peek')}
  return {pool,el}
 })
 isolate(isolated&&!!nodes.length)
 resize();layout()
 if(focused)nodes.find(n=>n.pool.id===focused)?.el.focus({preventScroll:true})
}
let moved=false
$('space').onpointerdown=e=>{
 moved=false
 if(e.target.closest('#token,.controls,#voyage,#isolate'))return
 drag={x:e.clientX,angle}
}
window.addEventListener('pointermove',e=>{
 if(!drag)return
 const offset=e.clientX-drag.x
 if(Math.abs(offset)>4)moved=true
 angle=Math.max(-.54,Math.min(.54,drag.angle+offset/width*2))
})
window.addEventListener('pointerup',()=>drag=null)
window.addEventListener('pointercancel',()=>drag=null)
$('reset').onclick=()=>{angle=0;zoom=1;isolate(false)}
$('plus').onclick=()=>zoom=Math.min(1.4,zoom+.1)
$('minus').onclick=()=>zoom=Math.max(.65,zoom-.1)
export function playback(icon){
 function update(){
  document.body.dataset.paused=String(paused)
  const name=paused?'Play motion':'Pause motion'
  $('play').title=name;$('play').setAttribute('aria-label',name);$('play').innerHTML=icon(paused?'play':'pause')
 }
 $('play').onclick=()=>{paused=!paused;update()};update()
}
window.addEventListener('resize',resize)
resize();requestAnimationFrame(frame)
