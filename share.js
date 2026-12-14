export function share(canvas,p,link,stamp,name){
 const row=document.createElement('div')
 row.className='row'
 row.innerHTML='<button class="action">Create 8s MP4</button><a target="_blank" rel="noopener noreferrer">Post on X</a>'
 const [btn,x]=row.children
 const note=document.createElement('p')
 note.textContent='Download the image or clip, then attach it to your draft on X.'
 document.getElementById('content').append(row,note)
 const intent=new URL('https://twitter.com/intent/tweet')
 intent.searchParams.set('text',p.name+' on '+p.dex+' · '+p.swaps+' swaps in 5 minutes.\nObserved '+stamp+' via CoinGecko / GeckoTerminal.\nExplore Poolwave by MeasureTwice:')
 intent.searchParams.set('url',link.href)
 x.href=intent.href
 btn.onclick=async()=>{
  btn.disabled=true
  let enc
  try{
   btn.textContent='Preparing…'
   if(!window.HME)await new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='encoder.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
   })
   enc=await HME.createH264MP4Encoder()
   enc.width=960;enc.height=540;enc.frameRate=24;enc.quantizationParameter=19;enc.initialize()
   const out=document.createElement('canvas');out.width=960;out.height=540
   const c=out.getContext('2d',{willReadFrequently:true});c.scale(.8,.8)
   for(let i=0;i<192;i++){
    if(!row.isConnected||!row.closest('dialog').open)return

    c.drawImage(canvas,0,0)
    const n=Math.ceil(Math.log2(1+p.swaps)*18)
    for(let k=0;k<n;k++){
     const buy=k<Math.round(n*p.buys/p.swaps)
     const t=(k*.618034+i/96)%1,r=194+88*(buy?1-t:t),a=k*2.4+(buy?1:-1)*t*2
     c.globalAlpha=Math.sin(t*Math.PI)
     c.fillStyle=buy?'#72ffd1':'#ff86b6';c.beginPath();c.arc(910+Math.cos(a)*r,330+Math.sin(a)*r,2+k%3,0,7);c.fill()
    }
    c.globalAlpha=1
    c.fillStyle='#70ffda';c.fillRect(0,669,1200*(i+1)/192,7)
    enc.addFrameRgba(c.getImageData(0,0,960,540).data)
    if(i%4===0){btn.textContent='Encoding '+Math.round(i/1.92)+'%';await new Promise(r=>setTimeout(r,5))}
   }
   enc.finalize()
   const bytes=enc.FS.readFile(enc.outputFilename)
   const a=document.createElement('a');a.className='action';a.download=name.replace('.png','.mp4')
   a.href=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));a.textContent='Save MP4';btn.replaceWith(a)
   row.closest('dialog')?.addEventListener('close',()=>URL.revokeObjectURL(a.href),{once:true})
  }catch{btn.textContent='MP4 unavailable';note.textContent='Try a browser with WebAssembly support or attach the PNG to your X draft.'}
  finally{enc?.delete()}
 }
}
if(location.protocol!=='file:'){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault()
  const b=document.getElementById('install');b.hidden=false;b.onclick=async()=>{await e.prompt();b.hidden=true}
 })
}
