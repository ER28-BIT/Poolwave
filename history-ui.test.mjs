import {test} from 'node:test'
import assert from 'node:assert/strict'
import {model,validated} from './history-ui.mjs'
const pool='58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2',T=1800000000000,step=1800000
const data={version:'stakelens-public-liquidity-history-v1',market:'SOL/USDC',observedOnly:true,sizesSol:[10,50,100],freshness:'recent',collectorStatus:'available',points:[3,2].map(i=>({at:new Date(T-i*step).toISOString(),impactBps:{raydium:[i,i,i],orca:[0,0,0]}}))}
test('history ring only compares adjacent completed buckets; improvement is mint',()=>{
 const r=model(data,pool,T)
 assert.equal(r.covered,2);assert.equal(r.metrics[1].median,2.5)
 assert.equal(r.ring.filter(Boolean).length,1)
 assert.ok(r.ring[4].change>0)
 assert.equal(r.ring[5],null)
 assert.equal(model(data,'other',T),null)
})
test('reject malformed/future data and mark stale history',()=>{
 assert.throws(()=>validated({...data,points:[...data.points,data.points[0]]},T))
 assert.throws(()=>validated({...data,points:[{...data.points[0],at:new Date(T+60000).toISOString()}]},T))
 assert.ok(model(data,pool,T+step*4).stale)
})
