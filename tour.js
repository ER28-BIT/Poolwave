import {examples,poolShares,sampleSale,sampleImpact} from './tour-data.mjs'
const arrow='<span aria-hidden="true">→</span>'
const play='<svg width="17" height="17" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 1 6 2 L16 8 Q17 9 16 10 L6 16 Q4 17 4 15Z"/></svg>'
export const demoLabel=play+'Try the wallet-free demo'
export const trialLabel='Start 7-day free trial'
export const terms='Sign a free Solana message. No transaction, gas fees or automatic renewal.'
function planet(key,label,value,color){
 return `<div class="guideOrb ${key}" style="--planet:url(/gem${color}.webp)">
  <span>${label}</span><strong>${value}</strong></div>`
}
function stake(i){
 const [a,b]=poolShares(i)
 return '<div class="guideGalaxy">'+planet('major','SOL',a+' bps',1)+planet('minor','JitoSOL',b+' bps',5)+'</div>'
}
export function introMarkup(){
 return `<button class="dismiss" aria-label="Close preview">×</button>
  <div class="guideVisual">
   <div class="guideStamp">Sample data · Staking</div>
   ${stake(1)}
   <div class="guideCaption"><strong>Same $1,000 position</strong>Five times the pool share in JitoSOL</div>
  </div>
  <div class="guideText">
   <div class="guideBrand">Poolwave　/　Pro Space</div>
   <h2 id="worldTitle" tabindex="-1">Check your exit <em>before you sell.</em></h2>
   <p>Compare staking pools, simulate a TX sale and review up to 48 hours of SOL exit history.</p>
   <button class="spaceChoice">${trialLabel} ${arrow}</button>
   <small class="foot" role="status">${terms} One trial per wallet.</small>
   <button class="tryDemo">${demoLabel}</button>
   <button class="pwPlans">Pro pricing &amp; restore access ${arrow}</button>
  </div>`
}
const fmt=n=>n.toLocaleString('en-US')
function chart(points){
 const top=Math.max(...points)+2
 const line=points.map((v,i)=>[i*15+10,151-v/top*135].join(',')).join(' ')
 const [,y]=line.split(' ').at(-1).split(',')
 return `<svg class="guideChart" viewBox="0 0 380 180" role="img" aria-label="Sample size impact from ${points[0]} to ${points.at(-1)} basis points, peaking at ${Math.max(...points)}">
  <defs><linearGradient id="impactShade" x2="0" y2="100%"><stop stop-color="#64ffe7" stop-opacity=".45"/><stop offset="1" stop-color="#64ffe7" stop-opacity="0"/></linearGradient></defs>
  <path d="M10 40H370M10 95H370M10 152H370M190 12V152" stroke="#affcff55" stroke-dasharray="3 5"/>
  <polygon points="10,152 ${line} 370,152" fill="url(#impactShade)"/>
  <polyline points="${line}" fill="none" stroke="#84ffea" stroke-linejoin="round" stroke-width="3"/>
  <circle cx="370" cy="${y}" r="5" fill="#e6fff7" stroke="#38fddd" stroke-width="3"/>
  <g fill="#d7e7ff" font-size="14"><text x="10" y="174">48h ago</text><text x="190" y="174" text-anchor="middle">24h ago</text><text x="370" y="174" text-anchor="end">Now</text></g>
 </svg>`
}
function scene(step,i){
 if(step===0)return [stake(i),'SOL pool $1.25M　·　JitoSOL pool $250k','The same position takes five times the share of the smaller pool. One basis point (bp) is 0.01% of the pool. This measures concentration. Slippage can vary.']
 if(step===1){
  const s=sampleSale(i)
  return ['<div class="guideGalaxy">'+planet('major','USTX proceeds',fmt(s.proceeds),4)+planet('minor','TX unfilled',fmt(s.left),2)+'</div>',
   fmt(s.filled)+' TX filled · '+fmt(s.left)+' TX unfilled',
   'Three bids each take 5,000 TX at 0.050, 0.049 and 0.048 USTX per TX. '+(s.left?'The remaining 5,000 TX has no bid.':'Try 20,000 TX to see where bids run out.')+' Fees excluded. Proceeds are in USTX tokens.']
 }
 const pts=sampleImpact(i)
 return ['<div class="guidePlot"><strong>'+pts.at(-1)+' bps <small>latest impact</small></strong>'+chart(pts)+'</div>',
  '48h ago '+pts[0]+' bps　·　Peak '+Math.max(...pts)+' bps',
  'Impact fell from '+pts[0]+' to '+pts.at(-1)+' basis points versus a 1 SOL sale. Lower impact means less price lost to order size. Network fees are excluded.']
}
function track(stage){try{window.pwDemoMetrics?.(stage)}catch{}}
export function launchTour(begin){
 if(document.querySelector('#pwGuide[open]'))return
 const d=document.createElement('dialog')
 d.id='pwGuide'
 d.setAttribute('aria-labelledby','exampleTitle')
 d.innerHTML=`<button class="dismiss" aria-label="Close demo">×</button>
  <div class="guideVisual"><div class="guideStamp">Pro demo · Sample data</div>
   <div class="guideArt"></div><div class="guideCaption"></div></div>
  <div class="guideText">
   <div class="guideBrand"></div>
   <h2 tabindex="-1" id="exampleTitle"></h2><p class="guideHelp"></p>
   <div class="guideOptions" role="group" aria-label="Position size"></div>
   <p class="guideInsight" aria-live="polite" aria-atomic="true"></p>
   <div class="guideNav"><button class="guideBack">← Back</button><button class="guideNext"></button></div>
   <button class="spaceChoice">${trialLabel} ${arrow}</button>
   <small>${terms}</small>
  </div>`
 document.body.append(d)
 const get=s=>d.querySelector(s)
 const indexes=[1,1,1]
 let step=0,completed=false
 const leave=()=>d.close()
 get('.dismiss').onclick=leave
 get('.spaceChoice').onclick=()=>{leave();begin()}
 d.onclose=()=>d.remove()
 function render(){
  const example=examples[step]
  get('.guideBrand').textContent='0'+(step+1)+' / 03　·　'+example.name
  get('h2').textContent=example.title
  get('.guideHelp').textContent=example.instruction
  const buttons=get('.guideOptions')
  function update(i){
   indexes[step]=i
   const [art,caption,note]=scene(step,i)
   get('.guideArt').innerHTML=art
   get('.guideCaption').textContent=caption
   get('.guideInsight').textContent=note
   Array.from(buttons.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  buttons.replaceChildren(...example.sizes.map((size,i)=>{
   const b=document.createElement('button')
   b.textContent=size
   b.onclick=()=>update(i)
   return b
  }))
  update(indexes[step])
  const last=step===examples.length-1
  get('.guideBack').textContent=step?'← Back':'Close demo'
  get('.guideBack').onclick=()=>{if(step===0)return leave();step--;render()}
  get('.guideNext').textContent=last?'Replay demo ↻':examples[step+1].name+' →'
  get('.guideNext').onclick=()=>{step=last?0:step+1;render()}
  if(!d.open)d.showModal()
  get('h2').focus({preventScroll:true})
  d.scrollTop=0
  if(last&&!completed){completed=true;track('complete')}
 }
 render()
 track('start')
}
