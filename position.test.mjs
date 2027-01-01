import test from 'node:test'
import assert from 'node:assert/strict'
import {scale,comparison,sizes} from './position.mjs'
import offers from './dist/agents.json' with {type:'json'}
import previews from './dist/research.json' with {type:'json'}
test('position ring follows reserves without extrapolating impact',()=>{
 assert.equal(scale(100,0),null)
 assert.equal(scale(500,10000).pct,5)
 assert.equal(scale(2000,200).arc,1)
 assert.equal(scale(300,2000),null)
 const arc=sizes.map(s=>scale(s,50000).arc)
 assert(arc.slice(1).every((x,i)=>x>arc[i]))
})
test('paired estimates expire together and preserve premiums',()=>{
 const now=Date.now(),data={rayTime:new Date(now-40000).toISOString(),jupTime:new Date(now).toISOString(),ray:995,jup:1001}
 const r=comparison(data,1000,now)
 assert.equal(r.gap,6);assert.equal(r.rows[1].bps,10);assert.equal(r.rows[0].bps,-50)
 assert.equal(comparison(data,1000,now+20000),null)
 assert.equal(comparison({...data,jup:NaN},1000,now),null)
})
test('exit check and fixed SOL sizing are advertised for mainnet',()=>{
 assert.equal(previews.mainnet,false)
 assert.equal(previews.products.length,5)
 assert.equal(offers.mainnet.length,3)
 assert.equal(offers.mainnet[2].url,'https://stakelens-billing.onrender.com/research/v1/public/liquidity-change?sizeSol=50')
 assert.equal(offers.mainnet[2].priceUSDC,'0.05')
 assert.equal(offers.mainnet[2].sample,offers.free.liquidityChangeSample)
 assert.equal(offers.free.liquidityChangeSample,'https://stakelens-billing.onrender.com/research/v1/public/liquidity-change/sample')
 assert.equal(offers.mainnet[0].priceUSDC,'0.02')
 assert.match(offers.mainnet[0].url,/\/research\/v1\/public\/exit\?mint=/)
 assert.equal(offers.mainnet[1].priceUSDC,'0.05')
 assert.equal(offers.mainnet[1].url,'https://stakelens-billing.onrender.com/research/v1/public/sizing?mint=So11111111111111111111111111111111111111112')
})
