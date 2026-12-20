import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summary,validSample} from './reliability.mjs'
test('reference counters preserve rejection, partial shadow coverage and exact threshold',()=>{
 const a=['SOL','divergent','ok','ok','stale',2000,4000,null,250001,null,null]
 const d={sample:a,op:'reference',day:10,id:'f'.repeat(32)}
 assert.ok(validSample(d,10))
 for(const change of [{day:7},{sample:[...a,'extra']},{sample:a.map((n,i)=>i===2?'bad':n)}])assert.ok(!validSample({...d,...change},10))
 const s=summary([a,['SOL','ok','ok','ok','ok',1000,4000,1000,250000,200,100]].map(sample=>({sample:JSON.stringify(sample)}))).SOL
 assert.deepEqual([s.checks,s.pass,s.fail.divergent,s.sources.cb.status.stale,s.pairs.core.over,s.pairs.cg.n],[2,1,1,1,1,1])
})
