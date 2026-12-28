// Six adjacent comparisons, ending at the visible replay frame.
// A missing pool or a gap over 90 seconds breaks the chain.
export function attachRings(pools,frames,index,data){
 const samples=frames[index]===data?frames.slice(Math.max(0,index-6),index+1):[]
 const observations=samples.map(f=>({
  time:Date.parse(f.at),
  pools:new Map(f.data.map(({attributes:a})=>[a.address,Number(a.reserve_in_usd)]))
 }))
 for(const p of pools){
  p.ring=Array(6).fill(null)
  observations.slice(1).forEach((end,i)=>{
   const start=observations[i],a=start.pools.get(p.id),b=end.pools.get(p.id)
   if(end.time>start.time&&end.time-start.time<=90000&&a>0&&b>0&&Number.isFinite(a+b+b/a))
    p.ring[7-observations.length+i]={from:start.time,to:end.time,change:(b-a)/a}
  })
 }
}
export function describe(point){
 if(!point)return 'No comparison'
 const n=point.change*100
 return n===0?'Unchanged':(n>0?'Up ':'Down ')+(Math.abs(n)<.01?'<0.01':Math.abs(n).toFixed(2))+'%'
}
export function orbitSVG(ring){
 const segments=ring.map((point,i)=>{
  const color=!point?'#b6c9e4':point.change>0?'#45ffcc':point.change<0?'#ff779d':'#ffdf86'
  const x=-85+i*170/6+1,end=x+170/6-2
  const y=v=>22*Math.sqrt(1-(v/85)**2)
  return '<path d="M'+x+' '+y(x)+' A85 22 0 0 0 '+end+' '+y(end)+'" stroke="'+color+'" '+(!point?'stroke-dasharray="3 4" opacity=".65"':'')+'/>'
 }).join('')
 return '<svg aria-hidden="true" class="historyRing" viewBox="-90 -90 180 180" fill="none" stroke-width="2.6"><g transform="rotate(-16)"><path d="M-85 0 A85 22 0 1 0 85 0" stroke="#1c1835" stroke-width="4" opacity=".5"/>'+segments+'</g></svg>'
}
export function ringDetails(ring){
 const example=[3,-2,0,null,-1,4].map(n=>n===null?null:{change:n/100})
 const stamp=t=>new Date(t).toISOString().slice(11,19)
 const list=ring.map(p=>'<li>'+(p?stamp(p.from)+' → '+stamp(p.to)+' · '+describe(p):'No comparison')+'</li>').join('')
 return '<p>Read the front of the ring from left to right. Each segment compares two consecutive readings of the same pool in this tab. The newest is on the right.</p>'+
 '<div class="ringSample">'+orbitSVG(example)+'</div><strong>Color example · illustrative only</strong>'+
 '<p>Mint ↑ rising · Rose ↓ falling · Gold = unchanged · Dashes indicate missing data or more than 90 seconds between readings.</p>'+
 '<strong>Selected pool · UTC</strong><ol>'+list+'</ol><p>USD reserves can change with token prices. This is not a measure of executable exit depth. Refreshes may reuse provider data.</p>'
}
