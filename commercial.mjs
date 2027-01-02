import {validDemo} from './demos.mjs'
import {validProgress} from './signins.mjs'
import {validUsage} from './growth.mjs'
const products=['research','depth','cnft','gap','history']
const mainnet=['mainnet-exit','mainnet-sizing','mainnet-sample','mainnet-audit']
const sizes=[100,500,1000,2000]
export function valid(m){
 return !!m&&typeof m==='object'&&Object.keys(m).length===7&&typeof m.id==='string'&&/^[0-9a-f]{32}$/.test(m.id)&&
 ['internal','public','automated'].includes(m.group)&&['pool','estimate'].includes(m.source)&&
 ['SOL','JitoSOL','JUP','BONK'].includes(m.asset)&&(
 (m.product==='fortisx'&&m.asset==='SOL'&&m.source==='pool'&&m.size===0&&['visible','outbound'].includes(m.stage))||
 (m.stage==='open'&&m.product==='panel'&&m.size===0)||
 (m.stage==='outbound'&&mainnet.includes(m.product)&&sizes.includes(m.size)&&(m.product!=='mainnet-sizing'||m.asset==='SOL'))||
 (['select','export'].includes(m.stage)&&products.includes(m.product)&&
 (m.product!=='cnft'||['SOL','JitoSOL'].includes(m.asset))&&
 (['depth','history'].includes(m.product)?m.size===0:sizes.includes(m.size))))
}
export async function collect(request,env,usage=false){
 const fail=(status=400)=>new Response(null,{status})
 // Non-simple header forces cross-origin browsers through preflight, which we deny.
 const origin=request.headers.get('origin'),site=request.headers.get('sec-fetch-site')
 if(request.method!=='POST'||request.headers.get('x-poolwave-event')!=='1'||
    (!origin&&!site)||(origin&&origin!=='https://poolwave.measuretwice.xyz')||(site&&site!=='same-origin'))return fail(403)
 if(request.headers.get('content-type')?.split(';')[0]!=='application/json'||request.headers.has('content-encoding'))return fail(415)
 if(!request.body||Number(request.headers.get('content-length'))>512)return fail(413)
 let m
 try{
  const reader=request.body.getReader(),bytes=new Uint8Array(512)
  let offset=0
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   if(offset+value.length>512){void reader.cancel();return fail(413)}
   bytes.set(value,offset);offset+=value.length
  }
  m=JSON.parse(new TextDecoder().decode(bytes.subarray(0,offset)))
 }catch{return fail()}
 if(usage){
  if(request.headers.get('Sec-GPC')==='1'||request.headers.get('DNT')==='1')return fail(204)
  if(m?.kind==='proDemo'){
   if(!validDemo(m))return fail()
   await env.DISCOVERY.getByName('public-pilot-v1').demo(m)
   return fail(204)
  }
  if(m?.kind==='signin'){
   if(!validProgress(m))return fail()
   await env.DISCOVERY.getByName('public-pilot-v1').signIn(m)
   return fail(204)
  }
  if(!validUsage(m))return fail()
  await env.DISCOVERY.getByName('public-pilot-v1').usage(m,request.cf?.country||'XX')
  return fail(204)
 }
 if(!valid(m))return fail()
 await env.DISCOVERY.getByName('public-pilot-v1').interest(m)
 return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}})
}
