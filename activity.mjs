export function activityStats(pool){
 const {buys,sells,liq,vol}=pool
 const swaps=buys+sells
 if(![buys,sells,swaps].every(n=>Number.isSafeInteger(n)&&n>=0))return null
 const turnover=Number.isFinite(vol)&&vol>=0&&Number.isFinite(liq)&&liq>0?vol/liq:null
 return {swaps,buyShare:swaps?buys/swaps:null,turnover,
  brightness:turnover===null?0:Math.min(1,Math.log1p(turnover)/Math.log(11))}
}
export function rank(rows,activity){
 return rows.sort((a,b)=>(activity?b.swaps-a.swaps:0)||b.vol-a.vol)
}

// Compare only the selected pool, using observations at or before replay time.
export function sessionTrend(frames,id,at){
 const points=[]
 for(const frame of frames){
  if(frame.at>at)continue
  const row=frame.data.find(r=>r.attributes.address===id)?.attributes
  if(!row||row.volume_usd?.h24==null)continue
  const reserve=Number(row.reserve_in_usd),volume=Number(row.volume_usd.h24)
  if(!(reserve>0)||!Number.isFinite(reserve)||!Number.isFinite(volume)||volume<0)continue
  points.push({at:frame.at,reserve,ratio:volume/reserve})
 }
 if(points.length<2||points.at(-1).at!==at)return null
 const first=points[0],last=points.at(-1)
 return {points,change:last.ratio-first.ratio,low:Math.min(...points.map(x=>x.reserve))/first.reserve-1}
}
