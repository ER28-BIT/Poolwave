export const sizes=[100,500,1000,2000]
export function scale(size,reserves){
 if(!sizes.includes(size)||!Number.isFinite(reserves)||reserves<=0)return null
 const pct=100*size/reserves
 if(!Number.isFinite(pct))return null
 return {pct,arc:Math.min(1,Math.log1p(pct*100)/Math.log1p(10000))}
}
export function comparison(data,size,now=Date.now()){
 const times=[data?.rayTime,data?.jupTime].map(t=>Date.parse(t))
 if(!sizes.includes(size)||!times.every(t=>t<=now+5000&&now-t<60000)||
 ![data?.ray,data?.jup].every(x=>Number.isFinite(x)&&x>0))return null
 return {gap:Math.abs(data.jup-data.ray),expires:Math.min(...times)+60000,
  rows:[['Raydium',data.ray,times[0]],['Jupiter',data.jup,times[1]]].map(([venue,value,time])=>
  ({venue,value,time:new Date(time).toISOString().slice(11,19),bps:(value-size)*10000/size}))}
}
