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
