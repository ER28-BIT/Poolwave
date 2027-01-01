import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {initSignIns,progress,validProgress,verified,recordVerified,signInTotals} from './signins.mjs'
import {collect} from './commercial.mjs'

const origin='https://poolwave.measuretwice.xyz'
const day=86400000,minute=60000,now=day*100+day/2
const event={kind:'signin',id:'a'.repeat(32),tab:'b'.repeat(32),browser:'c'.repeat(32),group:'public',seq:1,step:0,reason:'none'}
function setup(){
 const db=new DatabaseSync(':memory:')
 const sql={exec:(query,...args)=>{
  const s=db.prepare(query)
  if(!s.columns().length)s.run(...args)
  return {toArray:()=>s.all(...args)}
 }}
 initSignIns(sql)
 return {sql,read:(t=now+15*minute,group='public')=>signInTotals(sql,Math.floor(t/day),t).find(r=>r.cohort===group)}
}
test('one attempt per opening, duplicate delivery and reordered steps cannot extend timeouts',()=>{
 const {sql,read}=setup()
 progress(sql,event,now)
 progress(sql,{...event,seq:3,step:3,reason:'rejected'},now+minute)
 progress(sql,{...event,seq:2,step:1},now+12*minute)
 progress(sql,{...event,seq:3,step:3,reason:'rejected'},now+14*minute)
 assert.equal(read().waiting,1)
 assert.equal(read().abandoned,0)
 const done=read(now+16*minute)
 for(const k of ['tabs','attempts','browsers','selected','connected','prompted','rejected','abandoned','lostTabs','lostBrowsers'])assert.equal(done[k],1,k)
 assert.equal(done.submitted,0)
 assert.equal(done.waiting,0)
 assert(!JSON.stringify(done).includes(event.tab))
 assert.equal(read(now+30*day).attempts,0)
})
test('retry in one tab, two tabs in an opted-in browser and delayed completion are deduplicated',()=>{
 const {sql,read}=setup()
 progress(sql,{...event,reason:'dismissed'},now)
 const retry={...event,id:'d'.repeat(32)}
 progress(sql,retry,now+minute)
 assert.equal(read().lostTabs,0)
 assert.equal(read().waiting,1)
 assert.equal(read().dismissed,1)
 assert.equal(read(now+16*minute).lostTabs,1)
 assert.equal(read(now+16*minute).inactive,1)
 verified(sql,event.group,retry.id,'new',now+17*minute)
 progress(sql,{...retry,seq:8,reason:'error'},now+18*minute)
 progress(sql,{...event,id:'e'.repeat(32),tab:'f'.repeat(32),reason:'no_wallet'},now+minute)
 const r=read(now+19*minute)
 assert.deepEqual([r.attempts,r.tabs,r.browsers,r.newTrials,r.abandoned,r.lostTabs,r.lostBrowsers,r.noWallet,r.errors],[3,2,1,1,2,1,0,1,0])
})
test('completion may arrive first and expired or restored sessions are not new signups',()=>{
 const {sql,read}=setup()
 for(const [i,g] of ['internal','public','automated'].entries()){
  verified(sql,g,event.id,['new','expired','resumed'][i],now)
  verified(sql,g,event.id,'new',now+10)
  progress(sql,{...event,group:g,reason:'error',browser:''},now+20)
 }
 assert.equal(read().expired,1)
 assert.equal(read().newTrials,0)
 assert.equal(read().errors,0)
 assert.equal(read().abandoned,0)
 assert.equal(read().browsers,0)
 assert.equal(read().submitted,1)
 assert.equal(read(undefined,'automated').resumed,1)
 assert.equal(read(undefined,'internal').newTrials,1)
})
test('privacy controls, strict shape and disallowed client outcomes',async()=>{
 for(const invalid of [{step:5},{reason:'new'},{wallet:'no'},{step:-1},{tab:'a'},{result:'new'},{seq:0},{group:'buyer'}])
  assert(!validProgress({...event,...invalid}))
 const {sql,read}=setup()
 const env={DISCOVERY:{getByName:()=>({signIn:m=>progress(sql,m,now),verifiedSignIn:(g,id,r)=>verified(sql,g,id,r,now)})}}
 const req=(extra={},body=event)=>new Request(origin+'/api/usage',{method:'POST',headers:{origin,'content-type':'application/json',
  'X-Poolwave-Event':'1','X-Poolwave-Flow':'public.'+event.id,...extra},body:JSON.stringify(body)})
 const success=()=>Response.json({known:true,started:true,until:Date.now()+day})
 for(const pref of [{DNT:'1'},{'Sec-GPC':'1'}]){
  assert.equal((await collect(req(pref),env,true)).status,204)
  await recordVerified(req(pref),success(),env)
 }
 await recordVerified(req(),new Response(null,{status:401}),env)
 assert.equal(read().attempts,0)
 assert.equal((await collect(req({},{...event,reason:'new'}),env,true)).status,400)
 assert.equal((await collect(req({origin:'https://example.org'}),env,true)).status,403)
 assert.equal((await collect(req({},{...event,reason:'error'}),env,true)).status,204)
 assert.equal(read().errors,1)
 await recordVerified(req(),success(),env)
 assert.equal(read().newTrials,1)
 assert.equal(read().abandoned,0)
})
