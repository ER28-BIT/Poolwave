import test from 'node:test'
import assert from 'node:assert/strict'
import {observation,update,compare,report,balance} from './dist/tx-research.mjs'
const now=Date.now(),side=prices=>({at:new Date(now).toISOString(),levels:prices.map(price=>({price,quantity:'1000000'}))})
const book={direct:true,bids:side(['1e-3','0.00099','0.000989']),asks:side(['1','1.01','1.0101'])}
test('inclusive depth, side isolation and incomplete data',()=>{
 for(const sell of [true,false])assert.equal(observation(book,sell).depth,'2000000')
 assert.equal(observation({...book,bids:{...book.bids,partial:true}},true),null)
 assert.throws(()=>report({...book,asks:{at:'invalid'}},true,'1'))
 const r=report(book,true,'4')
 assert.equal(r.unfilledMicroTX,'1000000')
 assert.equal(r.history[0].comparison,null)
 assert.doesNotThrow(()=>JSON.stringify(r))
})
test('sparse windows, retention and duplicate suppression',()=>{
 const current=observation(book,true),day=86400000
 const rows=update([{at:now-32*day,depth:'10'},{at:now-day,depth:'3000000'}],current,now)
 assert.equal(update(rows,current,now).length,2)
 assert.equal(compare(rows,current,24).delta,'-1000000')
 assert.equal(compare(rows,current,168),null)
})
test('spendable TX only, no signing or redirects',async()=>{
 const address='core1'+'q'.repeat(38)
 assert.equal(await balance(address,async(url,options)=>{
  assert.equal(options.redirect,'error')
  assert.ok(url.endsWith('/by_denom?denom=ucore'))
  return Response.json({balance:{denom:'ucore',amount:'123456789'}})
 }),'123.456789')
 await assert.rejects(balance('invalid'))
 await assert.rejects(balance(address,async()=>Response.json({balance:{denom:'other',amount:'1'}})))
})
