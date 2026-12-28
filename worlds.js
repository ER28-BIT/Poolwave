// All scenery runs on the same clock as the pool map, including pause and reduced motion.
const space=document.getElementById('space')
const portal=document.createElement('button')
portal.id='portal'
portal.innerHTML='<img alt=""><span></span>'
space.append(portal)
let pro=false
function setWorld(next){
 pro=next
 document.body.dataset.world=pro?'cosmos':'reef'
 portal.querySelector('span').textContent=pro?'Ocean':'Poolwave Pro'
 portal.title=pro?'Return to the ocean':'Explore the space theme'
 const src=pro?'surfer.webp':'king.webp'
 portal.firstChild.src=window.localAssets?.[src]??src
}
try{pro=localStorage.getItem('poolwave.world')==='cosmos'}catch{}
setWorld(pro)
portal.onclick=()=>{
 setWorld(!pro)
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&document.body.dataset.paused==="false")space.animate([{filter:"brightness(1.5) saturate(.7)"},{filter:"none"}],{duration:540})
 try{localStorage.setItem('poolwave.world',document.body.dataset.world)}catch{}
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
