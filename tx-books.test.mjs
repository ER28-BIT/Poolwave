import test from 'node:test'
import assert from 'node:assert/strict'
import {txBooks} from './tx-books.mjs'
test('read-only fixed destination and no credentials',async()=>{
  const url='https://poolwave.measuretwice.xyz/api/tx/books'
  let calls=0
  const read=async(target,options)=>{
    calls++
    assert.equal(target,'https://stakelens.onrender.com/tx/books?id=85b0c003e548742f6384')
    assert.equal(options.headers,undefined)
    assert.equal(options.redirect,'error')
    return Response.json({ok:true})
  }
  for(const query of ['?url=https://example.org','?id=1','?id=85b0c003e548742f6384&id=a'])
    assert.equal((await txBooks(new Request(url+query),read)).status,400)
  assert.equal((await txBooks(new Request(url,{method:'POST'}),read)).status,405)
  assert.equal(calls,0)
  const response=await txBooks(new Request(url+'?id=85b0c003e548742f6384',{headers:{cookie:'private'}}),read)
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.equal(calls,1)
})
