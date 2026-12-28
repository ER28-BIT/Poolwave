// The visible shoulder is the pivot. Only the protruding wing moves.
// Eyelids follow the two different poses on the 300px character sheets.
const tau=2*Math.PI
export function mascot(button){
 const img=button.firstChild
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=300
 const c=canvas.getContext('2d')
 button.append(canvas)
 let last=-1,from=-10,lastPose
 return (time,surf,wave=false)=>{
  if(wave)from=time
  if(!img.complete||!img.naturalWidth||lastPose===surf&&time-last<1/30)return
  last=time;lastPose=surf
  c.clearRect(0,0,300,300)
  const t=time-from,hello=t<1.5?Math.sin(t*Math.PI/1.5)**2:0
  const [x,y]=surf?[231,126]:[240,146]
  // Separate the flipper beyond the chest and articulate it at the joint.
  const wing=new Path2D()
  wing.moveTo(x-3,y-7);wing.lineTo(289,y-56);wing.lineTo(300,y-56)
  wing.lineTo(300,y+20);wing.lineTo(x-3,y+20);wing.closePath()
  c.save()
  const body=new Path2D(wing);body.rect(0,0,300,300)
  c.clip(body,'evenodd')
  // Animate the trailing edge of the cape with a travelling standing wave.
  const hem=surf?87:70
  for(let i=0;i<hem;i+=2){
   const dy=(1-i/hem)**2*(8+7*hello)*Math.sin(time*3.5+i*.054)
   c.drawImage(img,i,0,2,300,i,dy,2,300)
  }
  c.drawImage(img,hem,0,300-hem,300,hem,0,300-hem,300)
  c.restore()
  c.save();c.translate(x,y)
  c.rotate(.075*Math.sin(time*2.7)-hello*(.29+.26*Math.sin(t*13)))
  c.translate(-x,-y);c.clip(wing);c.drawImage(img,0,0);c.restore()
  const phase=time%8.3
  const blink=Math.max(0,...[1.7,5.9,6.23].map(v=>1-Math.abs(phase-v)/.125))
  if(blink>0)for(const [a,b,w,h] of surf?[[181,84,11,11],[217,81,4,8]]:[[188,96,11,11],[229,94,5,9]]){
   c.save();c.beginPath();c.ellipse(a,b,w,h,0,0,tau);c.clip()
   const bottom=b-h+2*h*blink
   c.fillStyle='#e8e4dd';c.fillRect(a-w,b-h,2*w,2*h*blink)
   c.beginPath();c.moveTo(a-w,bottom-4);c.quadraticCurveTo(a,bottom+1,a+w,bottom-4)
   c.strokeStyle='#241e27';c.lineWidth=2.5;c.stroke();c.restore()
  }
 }
}
function ray(c,t){
 const beat=Math.sin(t*1.27)
 c.fillStyle='#023f5f';c.strokeStyle='#053754'
 c.beginPath();c.moveTo(-16,1);c.quadraticCurveTo(-48,8,-81,5+6*Math.cos(t));c.lineWidth=1.8;c.stroke()
 for(const side of [-1,1]){
  c.save();c.scale(1,side)
  const tip=23+beat*16
  c.beginPath();c.moveTo(29,0);c.bezierCurveTo(21,8,5,tip-5,-23,tip)
  c.bezierCurveTo(-9,tip*.6,-30,4,-31,0);c.fill();c.restore()
 }
 c.beginPath();c.ellipse(0,0,26,6,0,0,tau);c.fill()
}
function jelly(c,t){
 const pulse=Math.cos(t*2.9),w=17+2*pulse
 c.strokeStyle='#affaef';c.lineWidth=1.2
 for(let i=-3;i<=3;i++){
  c.beginPath()
  for(let j=0;j<=32;j++){
   const k=j/32
   c.lineTo(i*w*.22+Math.sin(k*9-t*3+i)*k*5+6*k*k,k*(37+11*Math.cos(i*2)))
  }
  c.stroke()
 }
 const g=c.createRadialGradient(0,-9,1,0,0,24)
 g.addColorStop(0,'#ffe2fe');g.addColorStop(.58,'#aa98ff88');g.addColorStop(1,'#56edff')
 c.fillStyle=g;c.beginPath();c.ellipse(0,0,w,17-2*pulse,0,Math.PI,tau)
 c.quadraticCurveTo(0,5,-w,0);c.fill();c.stroke()
}
export function oceanLife(c,w,h,t){
 c.save()
 for(let j=0;j<5;j++){
  const x=w*(.28+j*.15)+30*Math.sin(t*.22+j)
  const light=c.createLinearGradient(x,0,x,h*.75)
  light.addColorStop(0,'#ceffff19');light.addColorStop(1,'#91eeff00')
  c.fillStyle=light;c.beginPath();c.moveTo(x,0);c.lineTo(x+w*.022,0)
  c.lineTo(x-w*.1,h*.75);c.lineTo(x-w*.27,h*.75);c.fill()
 }
 c.save();c.translate(((t*17+w*.46)%(w+200))-90,h*.229+18*Math.cos(.36*t))
 c.scale(w<600?.65:1.12,.54);c.rotate(-.13);c.globalAlpha=.52;ray(c,t);c.restore()
 for(let i=0;i<3;i++){
  const y=h+65-(t*(7+i*2)+(h+140)*[.37,.54,.19][i])%(h+140)
  c.save();c.translate(w*[.082,.62,.133][i]+14*Math.sin(t*.46+i),y+3*Math.sin(t*2.9+i))
  const size=[.93,.54,.65][i];c.scale(size,size);c.globalAlpha=.7-i*.1;jelly(c,t+i);c.restore()
 }
 c.restore()
}
