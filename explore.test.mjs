import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tradeFeed} from './explore.js'
test('flash only new, fresh trades for the selected live pool',async t=>{
 let now=Date.now()
 t.mock.method(Date,"now",()=>now)
 let poll,trade,failed
 t.mock.method(globalThis,'setTimeout',fn=>{poll=fn})
 globalThis.document={hidden:false}
 const label={},events=[]
 const start=tradeFeed(async()=>{if(failed)throw Error();return {data:[{attributes:trade}]}},'/',(...e)=>events.push(e),label)
 const pool={id:'sample'}
 start(pool,true)
 trade={kind:'sell',tx_hash:'x',block_timestamp:new Date(Date.now()-90000).toISOString()}
 await poll()
 assert.equal(events.length,0)
 start(pool,true);await poll()
 assert.match(label.textContent,/Waiting/)
 now+=21000
 trade.block_timestamp=new Date(now).toISOString()
 await poll();now+=21000;await poll()
 assert.deepEqual(events,[['sample',false]])
 now+=21000;failed=true;await poll()
 assert.match(label.textContent,/unavailable/)
 start(pool,false);await poll()
 assert.match(label.textContent,/Saved/)
 delete globalThis.document
})
