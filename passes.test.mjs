import assert from 'node:assert/strict'
import test from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {passAction,initPasses,passCounts,passRequest,hasPass} from './passes.mjs'
const day=86400000
const now=Date.UTC(2027,0,1)
const signature='a'.repeat(88)
function ledger(){
 const db=new DatabaseSync(':memory:')
 const sql={exec(q,...args){const s=db.prepare(q);if(!s.columns().length)s.run(...args);return {toArray:()=>s.all(...args)}}}
 initPasses(sql)
 return sql
}
test('7 days once, no automatic renewal, including after creating a backup',()=>{
 const sql=ledger()
 for(const id of ['new','backup']){
  if(id==='backup')passAction(sql,id,'create',0,null,now)
  for(const n of [0,3,8])assert.equal(passAction(sql,id,'trial',0,null,now+n*day).until,now+7*day)
 }
 assert.equal(passAction(sql,'unknown','order',60,null,now).known,false)
})
test('both terms preserve trial time, require exact matching proof and reject replay',()=>{
 const sql=ledger()
 for(const [id,amount,days,signature] of [['A',60,365,'a'.repeat(88)],['B',8,30,'b'.repeat(88)]]){
  const act=(op,proof)=>passAction(sql,id,op,amount,proof,now)
  act('trial')
  const {ref}=act('order')
  assert.match(ref,/^[1-9A-HJ-NP-Za-km-z]{32,44}$/)
  const proof={ref,amount,signature,at:now}
  for(const bad of [{ref:'other'},{amount:5},{at:now-day},{signature:'xx'}])assert.equal(act('settle',{...proof,...bad}),null)
  if(id==='B')assert.equal(act('settle',{...proof,signature:'a'.repeat(88)}),null)
  const end=now+(7+days)*day
  assert.equal(act('settle',proof).paid,end)
  assert.equal(act('settle',proof).paid,end)
  assert.equal(act('order').ref,undefined)
 }
 assert.equal(passCounts(sql,now/day)[0].year,1)
 assert.equal(passCounts(sql,now/day)[0].month,1)
 assert.equal(passCounts(sql,now/day+1)[0].year,0)
})
test('origin checks, secure cookie, recovery code, exact Solana Pay request and fail-closed verification',async()=>{
 const sql=ledger()
 let clock=now
 const env={DISCOVERY:{getByName:()=>({pass:(id,op,amt,proof)=>passAction(sql,id,op,amt,proof,clock)})}}
 const origin='https://poolwave.measuretwice.xyz'
 let cookie=''
 const req=(op,more={})=>new Request(origin+'/api/pro/'+op,{method:'POST',headers:{origin,cookie,'x-poolwave-pass':'1','x-poolwave-plan':'60',...more}})
 const access=(op,more,get)=>passRequest(req(op,more),env,get)
 assert.equal((await access('trial',{origin:'https://example.com'})).status,403)
 const first=await access('trial')
 assert.match(first.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/)
 cookie=first.headers.get('set-cookie').split(';')[0]
 const {key}=await (await access('code')).json()
 assert(!JSON.stringify(await first.json()).includes(key))
 assert.equal(await hasPass(req('status'),env),now+7*day>Date.now())
 cookie=''
 assert.equal(await hasPass(req('status'),env),false)
 const restored=await access('restore',{'x-poolwave-code':key})
 cookie=restored.headers.get('set-cookie').split(';')[0]
 assert.equal((await access('order',{},async()=>Response.json({}))).status,503)
 clock+=9000
 assert.equal((await access('order',{},async()=>Response.redirect('https://example.org'))).status,503)
 clock+=9000
 const result={treasury:'FxoHpMZWQcimAMqvepa8JXfEig3xaGcWcuWPuFWm77vt',mint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',paid:null}
 const get=async(url,init)=>{
  assert.equal(url,'https://stakelens.onrender.com/poolwave/v1/check')
  assert.equal(init.redirect,'manual')
  return Response.json(result)
 }
 const offer=await (await access('order',{},get)).json()
 assert(offer.uri.startsWith('solana:'+result.treasury+'?amount=60&spl-token='+result.mint+'&reference='))
 assert(!offer.uri.includes(key))
 clock+=9000
 result.paid={signature,amount:60,at:clock}
 const settled=await (await access('check',{},get)).json()
 assert.equal(settled.paid,now+372*day)
})
