import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {init,record,growth,validUsage} from './growth.mjs'
import {collect} from './commercial.mjs'
const m={group:'public',asset:'SOL',edition:'pk',id:'a'.repeat(32),kind:'view',pool:'',visitor:'b'.repeat(32)}
test('distinct browsers, separate days, deduplication and expiration',()=>{
 const db=new DatabaseSync(':memory:')
 const sql={exec:(s,...p)=>({toArray:()=>db.prepare(s).all(...p),...(!s.startsWith('WITH')&&!s.startsWith('SELECT')?db.prepare(s).run(...p):{})})}
 init(sql)
 for(const day of [1,1,2])record(sql,day,{...m,id:String(day).repeat(32)},'KR')
 record(sql,2,{...m,visitor:''},'SG')
 record(sql,2,{...m,id:'f'.repeat(32),kind:'sphere',visitor:'',pool:'1'.repeat(32)},'KR')
 const r=growth(sql,30)
 assert.equal(r.overall[0].views,3);assert.equal(r.overall[0].uniques,1);assert.equal(r.overall[0].repeats,1)
 assert.equal(r.spheres[0].picks,1);assert.equal(r.editions[0].label,'pk');assert.equal(r.countries[0].label,'KR')
 assert.equal(growth(sql,31).overall[0].repeats,0)
 assert(!JSON.stringify(r).includes(m.visitor))
})
test('server country only and no self-reported conversions',async()=>{
 assert(validUsage(m))
 for(const bad of [{country:'KR'},{kind:'funded'},{kind:'registration'},{visitor:'wallet'},{edition:'bad'}])assert(!validUsage({...m,...bad}))
 const req=new Request('https://poolwave.measuretwice.xyz/api/usage',{method:'POST',headers:{Origin:'https://poolwave.measuretwice.xyz','Content-Type':'application/json','X-Poolwave-Event':'1'},body:JSON.stringify(m)})
 req.cf={country:'SG'}
 let cc
 assert.equal((await collect(req,{DISCOVERY:{getByName:()=>({usage:(_,c)=>cc=c})}},true)).status,204)
 assert.equal(cc,'SG')
})

test('Pro events are anonymous, deduplicated, segmented and cannot report purchases',()=>{
 const db=new DatabaseSync(':memory:')
 const sql={exec:(s,...p)=>({toArray:()=>db.prepare(s).all(...p),...(!s.startsWith('SELECT')&&!s.startsWith('WITH')?db.prepare(s).run(...p):{})})}
 init(sql)
 const pro={...m,visitor:'',kind:'pro_enter'}
 assert(validUsage(pro))
 for(const kind of ['pro_history_view','pro_offer_view']){
  assert(validUsage({...pro,kind}))
  assert(!validUsage({...pro,kind,visitor:m.visitor}))
 }
 for(const kind of ['pro_research_settled','pro_research_offer','pro_paid'])assert(!validUsage({...pro,kind}))
 assert(!validUsage({...pro,visitor:m.visitor}))
 for(const [i,group] of ['internal','public','automated'].entries()){
  for(let j=0;j<2;j++)record(sql,1,{...pro,group,id:String(i).repeat(32)},'XX')
 }
 assert.deepEqual(growth(sql,30).pro.map(r=>r.hits),[1,1,1])
 assert.equal(growth(sql,31).pro.length,0)
 db.close()
})

test('tier steps are per event, browsers are opt-in and anonymous responses cannot include visitor IDs',()=>{
 const db=new DatabaseSync(':memory:')
 const sql={exec:(s,...p)=>{const q=db.prepare(s);return {toArray:()=>q.all(...p),...(!q.columns().length?q.run(...p):{})}}}
 init(sql)
 const enter={...m,kind:'tier_enter'}
 assert(validUsage(enter))
 for(const kind of ['tier_paid','tier_m19_yes','tier_m19_seen'])assert(!validUsage({...m,kind}))
 const vote={...m,kind:'tier_m19_yes',visitor:'',id:'d'.repeat(32)}
 assert(validUsage(vote))
 for(const event of [enter,enter,{...enter,id:'c'.repeat(32)},vote,vote])record(sql,10,event,'SG')
 const g=growth(sql,30)
 assert.deepEqual(g.tiers.map(t=>[t.kind,t.hits,t.browsers]),[['tier_enter',2,1],['tier_m19_yes',1,0]])
 assert.equal(g.overall[0].uniques,0)
 assert(!JSON.stringify(g).includes(m.visitor))
 assert.equal(growth(sql,40).tiers.length,0)
 db.close()
})
