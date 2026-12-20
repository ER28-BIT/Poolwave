import test from 'node:test'
import assert from 'node:assert/strict'
import {record,changes} from './timeline.mjs'
import {valid,quotes} from './routes.mjs'

test('history keeps 60 distinct readings and uses pool addresses across rank changes',()=>{
 const frames=[]
 for(let i=0;i<62;i++){record(frames,{at:i});record(frames,{at:i})}
 assert.equal(frames.length,60)
 assert.equal(frames[0].at,2)
 const rows=[{id:'b',liq:12},{id:'a',liq:3},{id:'c',liq:7}]
 changes(rows,[{id:'a',liq:6},{id:'b',liq:10}])
 assert.deepEqual(rows.map(p=>p.move),[2,-3,null])
})
test('only matched, recent quantities from both live venues pass',()=>{
 const now=Date.now(),timestamp=new Date(now).toISOString()
 const inputs={inputMint:'mint',outputMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',inputAmountAtomic:'123'}
 const report={market:{reference:{}},tokenMint:'mint',positionUsd:500,quoteTimestamp:timestamp,
 estimatedProceedsUsd:498,quote:{source:'Raydium',inputs},comparison:{...inputs,source:'Jupiter',timestamp,proceedsUsdc:499}}
 assert.ok(valid(report,'mint',500,now))
 assert.ok(!valid(report,'mint',500,now+60001))
 assert.ok(!valid(report,'mint',100,now))
 assert.ok(!valid({...report,market:{}},'mint',500,now))
 report.comparison.inputAmountAtomic='122'
 assert.ok(!valid(report,'mint',500,now))
})
test('reject unsupported assets and sizes without fetching',async()=>{
 for(const query of ['asset=USDC&size=100','asset=SOL&size=99']){
  assert.equal((await quotes(new Request('https://example.org/api/exit?'+query),{})).status,400)
 }
})
