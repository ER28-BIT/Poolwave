import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {collect} from './commercial.mjs'
import {initDemos,recordDemo,demoTotals,validDemo} from './demos.mjs'
import {initSignIns,progress,verified} from './signins.mjs'
import {sampleSale,sampleImpact,poolShares} from './tour-data.mjs'

const day=86400000,now=day*80
const demo={kind:'proDemo',group:'public',tab:'a'.repeat(32),browser:'b'.repeat(32),stage:'start'}
const signin={kind:'signin',group:demo.group,tab:demo.tab,browser:demo.browser,id:'c'.repeat(32),seq:1,step:0,reason:'none'}
function setup(){
 const db=new DatabaseSync(':memory:')
 const sql={exec:(query,...args)=>{
  const s=db.prepare(query)
  if(!s.columns().length)s.run(...args)
  return {toArray:()=>s.all(...args)}
 }}
 initSignIns(sql)
 initDemos(sql)
 return {sql,read:(t=now+100,g='public')=>demoTotals(sql,Math.floor(t/day),t).find(r=>r.cohort===g)}
}
test('demo start, completion and subsequent server-verified trials count once per tab and opted-in browser',()=>{
 const {sql,read}=setup()
 recordDemo(sql,demo,now)
 recordDemo(sql,{...demo,stage:'complete'},now+1)
 progress(sql,signin,now+2)
 assert.equal(read().trialTabs,0)
 assert.equal(read().signInTabs,1)
 verified(sql,demo.group,signin.id,'resumed',now+3)
 assert.equal(read().trialTabs,0)
 for(const c of ['d','e']){
  const id=c.repeat(32)
  verified(sql,demo.group,id,'new',now+4)
  progress(sql,{...signin,id},now+6)
 }
 recordDemo(sql,demo,now+7)
 assert.deepEqual(read(),{cohort:'public',tabs:1,completedTabs:1,signInTabs:1,trialTabs:1,browsers:1,completedBrowsers:1,signInBrowsers:1,trialBrowsers:1})
 assert.equal(read(now+30*day).tabs,0)
 assert(!JSON.stringify(read()).includes(demo.tab))
})
test('older attempts, unsigned prompts, expiry and restores cannot become demo conversions',()=>{
 const {sql,read}=setup()
 progress(sql,signin,now)
 recordDemo(sql,demo,now+5)
 verified(sql,demo.group,signin.id,'new',now+8)
 assert.equal(read().signInTabs,0)
 for(const [i,result] of ['expired','resumed',''].entries()){
  const id=String(i).repeat(32)
  progress(sql,{...signin,id},now+10)
  verified(sql,demo.group,id,result,now+12)
 }
 assert.equal(read().signInTabs,1)
 assert.equal(read().trialTabs,0)
 assert.equal(read().trialBrowsers,0)
})
test('cross-tab conversion requires opt-in at both steps and audience match',()=>{
 const {sql,read}=setup()
 recordDemo(sql,demo,now)
 for(const [i,[browser,group]] of [['','public'],[demo.browser,'internal'],[demo.browser,'automated'],[demo.browser,'public']].entries()){
  const id=String(i).repeat(32)
  progress(sql,{...signin,id,tab:'e'.repeat(32),browser,group},now+4)
  verified(sql,group,id,'new',now+6)
  assert.equal(read().trialTabs,0)
  assert.equal(read().trialBrowsers,Number(i===3))
 }
})
test('no persistent ID necessary for same-tab trials, and completing the tour is optional',()=>{
 const {sql,read}=setup()
 recordDemo(sql,{...demo,browser:''},now)
 progress(sql,{...signin,browser:''},now+3)
 verified(sql,'public',signin.id,'new',now+4)
 assert.equal(read().trialTabs,1)
 assert.equal(read().completedTabs,0)
 assert.equal(read().browsers,0)
})
test('the demo endpoint honors privacy signals and rejects unsupported fields and claimed trial starts',async()=>{
 let calls=0
 const origin='https://poolwave.measuretwice.xyz'
 const env={DISCOVERY:{getByName:()=>({demo:()=>{calls++}})}}
 const post=(body,headers={})=>collect(new Request(origin+'/api/usage',{method:'POST',headers:{
  origin,'Content-Type':'application/json','X-Poolwave-Event':'1',...headers},body:JSON.stringify(body)}),env,true)
 for(const extra of [{stage:'new'},{wallet:'address'},{tab:'user'},{browser:'abc'},{group:'guest'}]){
  assert(!validDemo({...demo,...extra}))
  assert.equal((await post({...demo,...extra})).status,400)
 }
 for(const headers of [{DNT:'1'},{'Sec-GPC':'1'}])assert.equal((await post(demo,headers)).status,204)
 assert.equal(calls,0)
 assert.equal((await post(demo)).status,204)
 assert.equal(calls,1)
})
test('sample data maintains unit conversions, price levels and partial fills',()=>{
 assert.deepEqual(poolShares(1),[8,40])
 assert.deepEqual(sampleSale(1),{filled:10000,left:0,proceeds:495})
 assert.deepEqual(sampleSale(2),{filled:15000,left:5000,proceeds:735})
 assert.equal(sampleImpact(1).length,25)
 assert.equal(sampleImpact(1).at(-1),8)
})

import {initPasses,passAction} from './passes.mjs'
import {channelTotals,requestChannel} from './channels.mjs'
test('fixed campaign cohorts distinguish demo tabs, fresh trials and finalized passes',()=>{
 const {sql}=setup()
 initPasses(sql)
 initDemos(sql)
 const counts=()=>channelTotals(sql,Math.floor(now/day))
 for(const tag of ['agents','x']){
  assert.equal(requestChannel(new Headers({'X-Poolwave-Channel':tag})),tag)
  for(const h of ['DNT','Sec-GPC'])assert.equal(requestChannel(new Headers({'X-Poolwave-Channel':tag,[h]:'1'})),'')
 }
 assert.equal(requestChannel(new Headers({'X-Poolwave-Channel':'other'})),'')
 assert.equal(validDemo({...demo,channel:'other'}),false)
 recordDemo(sql,{...demo,channel:'agents'},now)
 recordDemo(sql,{...demo,channel:'x',stage:'complete'},now)
 recordDemo(sql,{...demo,channel:'x',group:'internal'},now)
 const act=(op,p,id='account',n=8)=>passAction(sql,id,op,n,p,now)
 for(const [id,channel] of [['account','x'],['restore','agents']]){
  const wallet='wallet'
  const challenge=act('challenge',{wallet},id)
  act('trial',{wallet,channel,...challenge},id)
 }
 const {ref}=act('order',{channel:'agents'})
 assert.equal(counts()[0].month,0)
 const proof={amount:8,at:now,signature:'a'.repeat(88),ref}
 act('settle',proof)
 act('settle',proof)
 act('create',null,'direct')
 const yearly=act('order',{channel:'agents'},'direct',60)
 act('settle',{ref:yearly.ref,amount:60,at:now,signature:'b'.repeat(88)},'direct',60)
 assert.deepEqual(counts().map(r=>({...r})),[
  {channel:'x',demoTabs:0,trialStarts:1,month:1,year:0,converted:1},
  {channel:'agents',demoTabs:1,trialStarts:0,month:0,year:1,converted:0},
  {channel:'unattributed',demoTabs:0,trialStarts:0,month:0,year:0,converted:0}
 ])
})
