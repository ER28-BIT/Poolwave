const products=['research','depth','cnft','gap','history']
const sizes=[100,500,1000,2000]
export function valid(m){
 return !!m&&typeof m==='object'&&Object.keys(m).length===7&&typeof m.id==='string'&&/^[0-9a-f]{32}$/.test(m.id)&&
 ['internal','public','automated'].includes(m.group)&&['pool','estimate'].includes(m.source)&&
 ['SOL','JitoSOL','JUP','BONK'].includes(m.asset)&&(
 (m.stage==='open'&&m.product==='panel'&&m.size===0)||
 (['select','export'].includes(m.stage)&&products.includes(m.product)&&
 (m.product!=='cnft'||['SOL','JitoSOL'].includes(m.asset))&&
 (['depth','history'].includes(m.product)?m.size===0:sizes.includes(m.size))))
}
export async function collect(request,env){
 const fail=()=>new Response(null,{status:400})
 if(request.method!=='POST'||request.headers.get('origin')!=='https://poolwave.measuretwice.xyz'||
 request.headers.get('content-type')!=='application/json'||request.headers.has('content-encoding')||
 !/^[1-9]\d{0,2}$/.test(request.headers.get('content-length')||''))return fail()
 let m
 try{m=await request.json()}catch{return fail()}
 if(!valid(m))return fail()
 await env.DISCOVERY.getByName('public-pilot-v1').interest(m)
 return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}})
}
