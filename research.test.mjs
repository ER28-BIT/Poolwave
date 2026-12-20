import {test} from 'node:test'
import assert from 'node:assert/strict'
import {plan,catalog} from './research.mjs'
import examples from './dist/requests.json' with {type:'json'}
test('all published examples match the UI and remain unsigned on devnet',async()=>{
 assert.equal(examples.examples.length,18)
 let calls=0
 for(const p of catalog.products){
  for(const symbol of p.assets){
   const d=await plan(p.id,symbol,1000,p.id==='gap'?50:25,true)
   assert.deepEqual(d,examples.examples.find(e=>e.symbol===symbol&&e.product===p.id))
   assert.equal(d.network,'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1')
   assert.equal(d.authorized,false)
   assert.equal(d.requests.reduce((a,r)=>a+Number(r.amount),0),p.total)
   calls+=d.requests.length
  }
 }
 assert.equal(calls,26)
})
test('no unsupported issuer, implicit mint, invalid threshold or stablecoin input',async()=>{
 for(const args of [['cnft','SOL',1000,0],['cnft','BONK',1000,0,true],['cnft','JUP',1000,0,true],['gap','JUP',100,0],['research','SOL',500,0.5],['depth','USDC',100,25]]){
  await assert.rejects(plan(...args))
 }
})
test('fixed depth grid and synthetic BONK reference',async()=>{
 const d=await plan('depth','JUP',500,40)
 assert.deepEqual(d.requests.map(r=>new URL(r.resource,'https://example.org').searchParams.get('positionUsd')),['1000','5000','10000'])
 const h=await plan('history','BONK')
 assert.equal(h.synthetic,true)
 assert.match(h.requests[0].resource,/digest=426c7fbcef9c916090c9a206b230436583a882fbc1054c06718d9d2a81c0852f$/)
})
