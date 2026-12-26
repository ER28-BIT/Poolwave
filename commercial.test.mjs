import {test} from 'node:test'
import assert from 'node:assert/strict'
import {collect,valid} from './commercial.mjs'
const m={id:'a'.repeat(32),group:'internal',source:'pool',product:'research',asset:'SOL',size:1000,stage:'export'}
test('only allow browser interest, no revenue or wallet fields',async()=>{
 for(const change of [{wallet:'fake'},{asset:'USDC'},{stage:'payment'},{group:'external_agent'},{id:1},{product:'history'},{product:'cnft',asset:'BONK'},{size:123}])assert.equal(valid({...m,...change}),false)
 for(const product of ['research','cnft','gap','depth','history'])assert.ok(valid({...m,product,size:['history','depth'].includes(product)?0:500}))
})
test('reject foreign posts and accept only validated events',async()=>{
 let count=0
 const env={DISCOVERY:{getByName:()=>({interest:()=>count++})}}
 for(const origin of ['https://evil.example','https://poolwave.measuretwice.xyz']){
  const body=JSON.stringify(m)
  const request=new Request(origin+'/api/interest',{method:'POST',body,headers:{origin,'X-Poolwave-Event':'1','Content-Type':'application/json','Content-Length':String(body.length)}})
  assert.equal((await collect(request,env)).status,origin.includes('evil')?403:204)
 }
 assert.equal(count,1)
})
test('mainnet outbound clicks validate without payment claims',()=>{
 for(const product of ['mainnet-exit','mainnet-sizing','mainnet-sample','mainnet-audit'])
  assert.ok(valid({...m,product,stage:'outbound'}))
 assert.equal(valid({...m,product:'mainnet-sizing',asset:'BONK',stage:'outbound'}),false)
 assert.equal(valid({...m,product:'mainnet-exit',stage:'payment'}),false)
})
test('referral reporting never records funds or a conversion claim',()=>{
 const x={...m,asset:'SOL',product:'fortisx',size:0,stage:'visible'}
 assert.ok(valid(x)&&valid({...x,stage:'outbound'}))
 for(const change of [{asset:'BONK'},{size:100},{source:'estimate'},{stage:'funded'},{address:'abc'}])
  assert.equal(valid({...x,...change}),false)
})
