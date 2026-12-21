import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,spheres} from './dist/tx-market.mjs'
import {readFileSync} from 'node:fs'
const sample=JSON.parse(readFileSync(new URL('./dist/tx-snapshot.json',import.meta.url)))
test('page levels in groups of at most five, with real quantity and no synthetic swaps',()=>{
 const first=spheres(sample.bids,true,0),more=spheres(sample.bids,true,1)
 assert.equal(first.length,5)
 assert.equal(more.length,1)
 assert.equal(more[0].liq,Number(sample.bids.levels[5].quantity)/1e6)
 assert.equal(first[0].swaps,0)
 assert.match(spheres(sample.asks,false,0)[0].name,/^Ask /)
})
test('stale, future and unknown timestamps block estimates',()=>{
 const bids={at:new Date().toISOString()}
 assert.ok(fresh({bids,asks:bids}))
 for(const at of [0,Date.now()+60000,'bad'])assert.equal(fresh({bids,asks:{at}}),false)
})
import {allocation} from './tx-fill.mjs'
test('level consumption spans pages, preserves dust and stops at visible depth',()=>{
 const levels=Array.from({length:7},()=>({quantity:'1000000'}))
 const rows=allocation(levels,5000001n)
 assert.deepEqual(rows.map(x=>x.state),[...Array(5).fill('full'),'partial','unused'])
 assert.equal(rows[5].used,1n)
 assert.equal(allocation(levels,7000000n)[6].pct,100)
 assert.equal(allocation(levels,0n)[0].state,'unused')
})
