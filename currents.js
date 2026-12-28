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
