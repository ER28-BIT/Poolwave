import {generateKeyPairSync,sign} from 'node:crypto'
import {base58} from '@scure/base'
import {trialMessage,lifetime} from './trial-message.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {passAction,initPasses,passCounts,passRequest,hasPass,reconcile} from './passes.mjs'
const day=86400000
const now=Date.UTC(2027,0,1)
const signature='a'.repeat(88)
function ledger(){
 const db=new DatabaseSync(':memory:')
 const sql={exec(q,...args){const s=db.prepare(q);if(!s.columns().length)s.run(...args);return {toArray:()=>s.all(...args)}}}
 initPasses(sql)
 return sql
}
function grant(sql,id,wallet,at){
 const c=passAction(sql,id,'challenge',0,{wallet},at)
 return passAction(sql,id,'trial',0,{wallet,...c},at)
}
test('7 days once, no automatic renewal, including after creating a backup',()=>{
 const sql=ledger()
 for(const id of ['new','backup']){
  if(id==='backup')passAction(sql,id,'create',0,null,now)
  const first=grant(sql,id,id,now)
  assert.equal(first.until,now+7*day)
  assert.equal(first.started,true)
  for(const n of [3,8]){
   const next=grant(sql,id+n,id,now+n*day)
   assert.equal(next.started,false)
   assert.equal(next.until,first.until)
  }
 }
 assert.equal(passAction(sql,'unknown','order',60,null,now).known,false)
})
test('both terms preserve trial time, require exact matching proof and reject replay',()=>{
 const sql=ledger()
 for(const [id,amount,days,signature] of [['A',60,365,'a'.repeat(88)],['B',8,30,'b'.repeat(88)]]){
  const act=(op,proof)=>passAction(sql,id,op,amount,proof,now)
  grant(sql,id,id,now)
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
 const counts=passCounts(sql,now/day)[0]
 assert.equal(counts.trialStarts,2)
 assert.equal(counts.converted,2)
 assert.equal(counts.firstPaidAt,now)
 assert.equal(counts.firstFromTrial,1)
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
 const first=await access('create')
 assert.match(first.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/)
 cookie=first.headers.get('set-cookie').split(';')[0]
 const {key}=await (await access('code')).json()
 assert(!JSON.stringify(await first.json()).includes(key))
 assert.equal(await hasPass(req('status'),env),false)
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
 assert.equal(settled.paid,clock+365*day)
})

test('wallet proof binds origin, cookie, address and challenge, consumes once and restores after clearing cookies',async()=>{
 const sql=ledger()
 let clock=Date.now()
 const env={DISCOVERY:{getByName:()=>({pass:(id,op,amt,proof)=>passAction(sql,id,op,amt,proof,clock)})}}
 const origin='https://poolwave.measuretwice.xyz'
 let cookie=''
 const post=async(op,more={})=>{
  const res=await passRequest(new Request(origin+'/api/pro/'+op,{method:'POST',headers:{origin,cookie,'x-poolwave-pass':'1',...more}}),env)
  if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
  return res
 }
 const wallet=()=>{
  const pair=generateKeyPairSync('ed25519')
  const address=base58.encode(pair.publicKey.export({format:'der',type:'spki'}).subarray(-32))
  const headers={'X-Poolwave-Wallet':address}
  return async()=>{
   const {nonce,issued}=await (await post('challenge',headers)).json()
   return {...headers,'X-Poolwave-Nonce':nonce,'X-Poolwave-Issued':String(issued),
    'X-Poolwave-Signature':sign(null,trialMessage(address,nonce,issued),pair.privateKey).toString('base64')}
  }
 }
 const alice=wallet(),bob=wallet()
 assert.equal((await post('trial')).status,401)
 const firstProof=await alice()
 assert.equal((await post('trial',{'X-Poolwave-Wallet':firstProof['X-Poolwave-Wallet']})).status,401)
 const saved=cookie
 cookie=''
 assert.equal((await post('trial',firstProof)).status,401)
 const other=await bob()
 assert.equal((await post('trial',firstProof)).status,401)
 cookie=saved
 assert.equal((await post('trial',{...firstProof,'X-Poolwave-Wallet':other['X-Poolwave-Wallet']})).status,401)
 assert.equal((await post('trial',{...firstProof,origin:'https://example.org'})).status,403)
 const started=await (await post('trial',firstProof)).json()
 assert.equal(started.started,true)
 assert.equal(started.until,clock+7*day)
 assert.equal((await post('trial',firstProof)).status,401)
 assert.equal((await post('challenge',{'X-Poolwave-Wallet':other['X-Poolwave-Wallet']})).status,409)
 cookie=''
 const restored=await (await post('trial',await alice())).json()
 assert.equal(restored.started,false)
 assert.equal(restored.until,started.until)
 assert.equal((await (await post('status')).json()).until,started.until)
 const trialRecord=sql.exec('SELECT * FROM pro_wallet_trials').toArray()
 assert.equal(trialRecord.length,1)
 assert(!JSON.stringify(trialRecord).includes(firstProof['X-Poolwave-Wallet']))
 cookie=''
 const stale=await bob()
 clock+=lifetime+1
 assert.equal((await post('trial',stale)).status,401)
 assert.equal(passCounts(sql,Math.floor(clock/day))[0].trialStarts,1)
})
test('a prior anonymous trial remains valid and a new browser cannot renew an expired wallet trial',()=>{
 const sql=ledger()
 sql.exec('INSERT INTO pro_accounts VALUES(?,?,0)','old',now+day)
 assert.equal(passAction(sql,'old','status').until,now+day)
 assert.equal(passAction(sql,'old','trial',0,null,now),null)
 const t=grant(sql,'new','wallet',now)
 const replay=grant(sql,'fresh','wallet',now+8*day)
 assert.equal(replay.until,t.until)
 assert.equal(replay.started,false)
 assert.equal(passCounts(sql,now/day)[0].trialStarts,1)
 assert.equal(passCounts(sql,now/day)[0].converted,0)
})

test('closed checkout recovery is read-only, bounded, retryable and counted once',async()=>{
 const sql=ledger(),tx=fn=>fn(),start=Date.now()-600000
 grant(sql,'account','wallet',start)
 const ticket=passAction(sql,'account','order',8,null,start)
 assert.equal(passCounts(sql,0)[0].month,0)
 let calls=0
 const get=async(url,opts)=>{
  calls++
  assert.equal(url,'https://stakelens.onrender.com/poolwave/v1/check')
  assert.equal(opts.headers['X-Poolwave-Reference'],ticket.ref)
  if(calls===1)throw Error('temporarily offline')
  return Response.json({treasury:'FxoHpMZWQcimAMqvepa8JXfEig3xaGcWcuWPuFWm77vt',mint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    paid:{signature,amount:8,at:start+180000}})
 }
 await reconcile(sql,tx,get,start+180000)
 assert.equal(passCounts(sql,0)[0].month,0)
 await reconcile(sql,tx,get,start+900000)
 await reconcile(sql,tx,get,start+day)
 assert.equal(calls,2)
 const totals=passCounts(sql,0)[0]
 assert.equal(totals.month,1)
 assert.equal(totals.converted,1)
 assert.equal(totals.firstFromTrial,1)
 assert.equal(sql.exec('SELECT count(*) n FROM pro_recheck').toArray()[0].n,0)
})
