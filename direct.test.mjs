import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,levels,directBook} from './dist/tx-direct.mjs'
const pair={base_denom:'ucore',quote_denom:'uustx-core1rfxrg75fzuq5hgnnymjgsxj70d9w9cs8xuza7x'}
const [market]=await catalog({order_books:[pair],pagination:{}})
test('canonical market ID and exact direct order aggregation',()=>{
 assert.equal(market.id,'85b0c003e548742f6384')
 assert.equal(market.featured,true)
 const order={...pair,price:'7e-4',remaining_base_quantity:'50000000',side:'SIDE_BUY'}
 const data={orders:[order,order],pagination:{next_key:'more'}}
 assert.deepEqual(levels(data,market,'BUY'),{partial:true,orders:2,levels:[{price:'7e-4',quantity:'100000000'}]})
 assert.throws(()=>levels(data,market,'SELL'))
})
test('direct books require the matching market ID and reject paths',async()=>{
 await assert.rejects(directBook({...market,id:'bad'}))
 await assert.rejects(directBook({...market,base:'../redirect'}))
})
