import {test} from 'node:test'
import assert from 'node:assert/strict'
import {editionOf,checkedFX,money} from './regions.mjs'
test('Korean browser and explicit regional override',()=>{
 assert.equal(editionOf('','ko-KR'),'kr')
 assert.equal(editionOf('?region=global','ko'),'global')
 assert.equal(editionOf('?region=__proto__'),'global')
 assert.equal(editionOf('?region=pk'),'pk')
})
test('USD conversion requires valid recent daily data and keeps small prices',()=>{
 const t=Date.now(),data={result:'success',time_last_update_unix:Math.floor(t/1000),base_code:'USD',rates:{KRW:1350,SGD:1.3,PKR:280}}
 for(const c of ['SGD','PKR','KRW'])assert.ok(checkedFX(data,c,t))
 for(const change of [{result:'error'},{base_code:'EUR'},{rates:{KRW:-1}},{time_last_update_unix:1},{time_last_update_unix:t/1000+400}])
  assert.equal(checkedFX({...data,...change},'KRW',t),null)
 assert.match(money(.000001,'kr',checkedFX(data,'KRW')),/0\.00135/)
})
import {difference} from './regions.mjs'
test('Korean manual comparison is local price minus the USD equivalent',()=>{
 assert.deepEqual(difference('78,000',60,1250),{diff:3000,percent:4})
 assert.equal(difference('72000',60,1250).percent,-4)
 for(const input of ['','-1','0','1,0','Infinity','1e5'])assert.equal(difference(input,1,100),null)
 assert.equal(difference('1000',0,1),null)
 assert.match(money(1,'sg',{rate:1.3}),/^S\$/)
})
