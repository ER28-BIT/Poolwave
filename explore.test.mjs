import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tradeFeed} from './explore.js'
test('flash only new, fresh trades for the selected live pool',async t=>{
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
 trade.block_timestamp=new Date().toISOString()
 await poll();await poll()
 assert.deepEqual(events,[['sample',false]])
 failed=true;await poll()
 assert.match(label.textContent,/unavailable/)
 start(pool,false);await poll()
 assert.match(label.textContent,/Saved/)
 delete globalThis.document
})
