import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate,quantity} from './dist/depth.mjs'
const levels=[{price:'66e-5',quantity:'50000000000'},{price:'0.0007',quantity:'50000000'}]
test('sell best first and consume only part of last bid',()=>{
 assert.deepEqual(simulate('100','sell',levels),{average:'0.00068',total:'0.068',count:2,filled:100000000n,remaining:0n})
})
test('buy cheapest first, exact boundary and a single atom left',()=>{
 assert.equal(simulate('50000','buy',levels).average,'0.00066')
 assert.equal(simulate('50000','buy',levels).count,1)
 const r=simulate('50050.000001','buy',levels)
 assert.equal(r.remaining,1n)
 assert.equal(r.average,simulate('50050','buy',levels).average)
 assert.equal(r.total,'33.035')
 assert.equal(quantity(r.remaining),'0.000001')
})
test('empty book, smallest order, exact large inputs and invalid sizes',()=>{
 assert.equal(simulate('10','buy',[]).average,null)
 assert.equal(simulate('0.000001','sell',levels).total,'<0.000001')
 assert.equal(quantity(simulate('999999999999999999.123456','sell',[]).remaining),'999,999,999,999,999,999.123456')
 for(const size of ['0','-1','1e3','','1.0000001','0.000000','Infinity','1,000'])assert.equal(simulate(size,'buy',levels),null)
})
