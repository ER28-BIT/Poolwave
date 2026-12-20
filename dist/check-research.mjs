// Node 22+. Read-only, loopback-only. Never reads wallet keys or sends authorization.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [file,payee,port]=process.argv.slice(2)
assert.match(payee||'',/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
assert.ok(/^\d{2,5}$/.test(port)&&+port>=1024&&+port<=65535)
const d=JSON.parse(readFileSync(file,'utf8'))
const terms=new Map([
 ['history',['/research/v1/history',500000]],['research',['/research/v1',50000]],
 ['depth',['/research/v1',150000]],['cnft',['/assessment',100000]],['gap',['/research/v1/discrepancy',200000]]
])
assert.equal(d.version,'poolwave-x402-v1')
assert.equal(d.authorized,false)
assert.equal(d.network,'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1')
assert.equal(d.asset,'4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU')
const [path,total]=terms.get(d.product)
assert.equal(d.totalAtomic,String(total))
assert.equal(d.synthetic,d.product==='history')
assert.equal(d.requests.length,d.product==='depth'?3:1)
const origin='http://127.0.0.1:'+port
for(const [i,req] of d.requests.entries()){
 assert.equal(req.method,'GET')
 assert.equal(req.amount,String(total/d.requests.length))
 const url=new URL(req.resource,origin)
 assert.equal(url.origin,origin)
 assert.equal(url.pathname,path)
 assert.equal(url.href,origin+req.resource)
 assert.equal(url.searchParams.get('mint'),d.mint)
 if(d.product==='depth')assert.equal(url.searchParams.get('positionUsd'),['1000','5000','10000'][i])
 assert.match(req.memo,/^[\w-]{22}$/)
 const r=await fetch(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)})
 await r.body?.cancel()
 assert.equal(r.status,402,'Expected a devnet x402 challenge, received '+r.status)
 const offer=JSON.parse(Buffer.from(r.headers.get('payment-required')||'','base64').toString())
 assert.equal(offer.x402Version,2)
 assert.equal(offer.resource.url,url.href)
 assert.equal(offer.accepts.length,1)
 const [term]=offer.accepts
 assert.equal(term.scheme,'exact')
 assert.equal(term.network,d.network)
 assert.equal(term.asset,d.asset)
 assert.equal(term.amount,req.amount)
 assert.equal(term.payTo,payee)
 assert.equal(term.extra.memo,req.memo)
}
console.log(JSON.stringify({product:d.product,matched:d.requests.length,devnet:true,paid:false}))
