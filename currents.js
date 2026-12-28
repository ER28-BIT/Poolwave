// Nested rotating currents on the visible hemisphere. The rim and reflection stay fixed.
export function liquid(material){
 const time={value:0}
 material.onBeforeCompile=shader=>{
  shader.uniforms.flowTime=time
  shader.fragmentShader='uniform float flowTime;\n'+shader.fragmentShader.replace(
   'vec4 matcapColor = texture2D( matcap, uv );',
   `vec2 p=2.0*uv-1.0;
    float depth=sqrt(max(0.,1.-dot(p,p)));
    float t=flowTime;
    float a=depth*depth*(0.48*sin(t+3.*depth)+0.17*sin(6.*p.y+2.*t));
    vec2 v=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    float stream=sin(10.*v.x+4.*sin(5.*v.y+t)+depth*11.-2.*t);
    float ribbon=sin(13.*v.y+2.*stream+5.*v.x+t);
    vec2 flow=v+0.038*depth*vec2(stream,ribbon);
    vec4 matcapColor=mix(texture2D(matcap,uv),texture2D(matcap,0.5+0.5*flow),
       0.87*smoothstep(0.15,0.75,depth));
    matcapColor.rgb+=vec3(.13,.31,.36)*pow(0.5+0.5*ribbon,9.)*depth*depth;`)
 }
 return time
}
// Canvas fallback projects winding filaments through a circular aperture.
export function filaments(c,x,y,r,t){
 c.save()
 c.translate(x,y);c.scale(r,r)
 c.globalCompositeOperation='screen'
 for(let j=0;j<7;j++){
  c.beginPath()
  for(let k=0;k<=36;k++){
   const u=k/36,angle=t*(j%2?1:-.67)+j*2.4+u*4.7
   const d=.1+.74*u+.07*Math.sin(t*2+u*8+j)
   c.lineTo(d*Math.cos(angle),d*Math.sin(angle)*.84)
  }
  c.strokeStyle=j%2?'#b5ffff50':'#ffffff36';c.lineWidth=.009+.006*Math.cos(t+j);c.stroke()
 }
 c.restore()
}
// Transparent film, specular glints and a cluster of tiny foam cells.
export function bubble(c,x,y,r,t,tint){
 c.save();c.translate(x,y);c.scale(r,r)
 const film=c.createRadialGradient(-.14,-.19,.08,0,0,1)
 for(const [at,color] of [[0,'#d7ffff16'],[.54,'#60d8ff1c'],[.77,tint+'46'],[.89,'#16447885'],[.964,'#adfffec2'],[1,'#f8fcff']])film.addColorStop(at,color)
 c.fillStyle=film;c.beginPath();c.arc(0,0,1,0,7);c.fill()
 c.globalCompositeOperation='screen'
 for(let i=0;i<5;i++){
  c.strokeStyle=['#ffd5fc','#9aeaff','#ffffff','#fff4b9',tint][i]
  c.globalAlpha=.7;c.lineWidth=.026+i*.004
  const a=i*1.31+t*.08
  c.beginPath();c.arc(0,0,.93,a,a+.52);c.stroke()
 }
 // Pale reflected surface ripples hug the upper film, leaving the center clear.
 c.save()
 c.beginPath();c.arc(0,0,.96,0,7);c.clip()
 const sheen=c.createLinearGradient(0,-1,0,.45)
 sheen.addColorStop(0,'#92faff72');sheen.addColorStop(.48,'#92eaff15');sheen.addColorStop(1,'#0cbaff00')
 c.fillStyle=sheen;c.fillRect(-1,-1,2,2)
 c.lineCap='round'
 for(let j=0;j<8;j++){
  c.beginPath()
  for(let k=0;k<=24;k++){
   const u=k/24,x=u*1.68-.84
   const y=-.83+.047*j+.32*x*x+.024*Math.sin(12*x+t+j*.76)+.014*Math.cos(23*x-t*.51+j)
   c.lineTo(x,y)
  }
  c.globalAlpha=.25-.021*j;c.strokeStyle=j%3?'#88faff':'#ffdffb';c.lineWidth=.014;c.stroke()
 }
 const gx=-.51+.042*Math.sin(t*.8),gy=-.69
 const glow=c.createRadialGradient(gx,gy,0,gx,gy,.33)
 glow.addColorStop(0,'white');glow.addColorStop(.3,'#d7ffffaf');glow.addColorStop(1,'#93edff00')
 c.globalAlpha=.91;c.fillStyle=glow;c.fillRect(gx-.34,gy-.34,.68,.68)
 c.globalAlpha=.73;c.lineWidth=.023;c.strokeStyle='#ffe9b4'
 c.beginPath();c.arc(0,0,.865,.23,1.18);c.stroke()
 c.restore()
 c.globalAlpha=.91;c.fillStyle='white'
 c.beginPath();c.ellipse(-.38,-.65,.27,.076,-.5,0,7);c.fill()
 c.beginPath();c.arc(-.68,-.4,.059,0,7);c.fill()
 c.globalAlpha=.42;c.beginPath();c.ellipse(.29,.71,.33,.06,-.42,0,7);c.fill()
 for(let i=0;i<16;i++){
  const a=1.05+i*.084+.09*Math.sin(t+i),d=.72+.1*Math.cos(i*7+t)
  c.beginPath();c.arc(d*Math.cos(a),d*Math.sin(a),.015+.029*(1+Math.sin(i*9)),0,7)
  c.strokeStyle='#dcffff';c.lineWidth=.012;c.stroke()
  c.globalAlpha=.78;c.beginPath();c.arc(d*Math.cos(a)-.014,d*Math.sin(a)-.016,.009,0,7);c.fill()
  c.globalAlpha=.46
 }
 c.restore()
}
