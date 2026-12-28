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
// Thin, translucent soap film: clear center, bright iridescent rim, curved reflections.
export function bubble(c,x,y,r,t,tint){
 c.save();c.translate(x,y);c.scale(r,r)
 const tau=Math.PI*2
 const film=c.createRadialGradient(-.12,-.16,.05,0,0,1)
 for(const [at,color] of [[0,'#d7ffff04'],[.53,'#76e7ff0b'],[.78,tint+'24'],[.89,'#1b648b48'],[.96,'#b7ffffb9'],[1,'#faffff']])film.addColorStop(at,color)
 c.fillStyle=film;c.beginPath();c.arc(0,0,1,0,tau);c.fill()
 c.save()
 c.beginPath();c.arc(0,0,.985,0,tau);c.clip()
 // Soft refraction, rather than an opaque glass/planet-like interior.
 const refraction=c.createLinearGradient(-.7,-.9,.65,.8)
 for(const [at,color] of [[0,'#f1ffff8c'],[.19,'#a0ffff24'],[.43,'#91ecff00'],[.68,'#81eaff00'],[.88,'#c4b7ff36'],[1,'#d8ffffb2']])refraction.addColorStop(at,color)
 c.fillStyle=refraction;c.fillRect(-1,-1,2,2)
 c.globalCompositeOperation='screen'
 c.lineCap='round'
 // Curved specular bands follow the film; leave most of the center untouched.
 const gleam=c.createLinearGradient(-.85,-.7,.32,-.95)
 gleam.addColorStop(0,'#b4f9ff00');gleam.addColorStop(.27,'#e8ffffef');gleam.addColorStop(.56,'white');gleam.addColorStop(1,'#e6fffe00')
 c.strokeStyle=gleam;c.lineWidth=.083;c.beginPath();c.arc(0,0,.81,3.62,5.06);c.stroke()
 c.strokeStyle='#ffffffb8';c.lineWidth=.027;c.beginPath();c.arc(0,0,.90,3.77,4.55);c.stroke()
 const lower=c.createLinearGradient(-.12,.92,.89,.18)
 lower.addColorStop(0,'#d9ffff00');lower.addColorStop(.4,'#d9ffffd0');lower.addColorStop(.72,'#ffc4f1b0');lower.addColorStop(1,'#ffeeb800')
 c.strokeStyle=lower;c.lineWidth=.052;c.beginPath();c.arc(0,0,.88,.19,1.67);c.stroke()
 // A drifting glint and smaller reflection dots create a wet, glossy surface.
 const gx=-.52+.025*Math.sin(t*.8),gy=-.66
 const glint=c.createRadialGradient(gx,gy,0,gx,gy,.24)
 glint.addColorStop(0,'white');glint.addColorStop(.25,'#f1ffffbf');glint.addColorStop(1,'#c4ffff00')
 c.fillStyle=glint;c.fillRect(gx-.25,gy-.25,.5,.5)
 c.fillStyle='#ffffffed';c.beginPath();c.ellipse(gx,gy,.115,.04,-.65,0,tau);c.fill()
 c.beginPath();c.arc(-.77,-.32,.036,0,tau);c.fill()
 c.fillStyle='#ffffff9a';c.beginPath();c.ellipse(.61,.57,.089,.029,-.65,0,tau);c.fill()
 c.restore()
 // Iridescent thin-film arcs, distinct from the data-encoded activity ring.
 c.globalCompositeOperation='screen';c.lineCap='round'
 const colors=['#fbc6ff','#80f5ff','#ffffe2',tint,'#c8cfff']
 for(let i=0;i<colors.length;i++){
  const a=i*tau/colors.length+t*.065
  c.strokeStyle=colors[i];c.globalAlpha=.82;c.lineWidth=.029
  c.beginPath();c.arc(0,0,.965,a,a+.86);c.stroke()
 }
 c.globalAlpha=.78;c.strokeStyle='#e9ffff';c.lineWidth=.012
 c.beginPath();c.arc(0,0,.993,0,tau);c.stroke()
 // Tiny glossy foam beads follow the lower lip, within the original sphere radius.
 for(let i=0;i<12;i++){
  const a=.4+i*.122+.025*Math.sin(t+i),d=.79+.055*Math.cos(i*7+t)
  const bx=d*Math.cos(a),by=d*Math.sin(a),br=.018+.024*(.5+.5*Math.sin(i*9))
  c.globalAlpha=.58;c.strokeStyle='#e0ffff';c.lineWidth=.009
  c.beginPath();c.arc(bx,by,br,0,tau);c.stroke()
  c.globalAlpha=.88;c.fillStyle='#ffffff';c.beginPath();c.arc(bx-br*.34,by-br*.4,br*.25,0,tau);c.fill()
 }
 c.restore()
}
