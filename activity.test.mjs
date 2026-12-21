import {test} from 'node:test'
import assert from 'node:assert/strict'
import {activityStats,rank} from './activity.mjs'
test('swap mix, no trades, missing values and turnover bounds',()=>{
 const p={buys:3,sells:1,vol:250,liq:100}
 assert.equal(activityStats(p).buyShare,.75)
 assert.equal(activityStats(p).turnover,2.5)
 assert.equal(activityStats({...p,buys:0,sells:0}).buyShare,null)
 assert.equal(activityStats({...p,liq:0}).turnover,null)
 assert.equal(activityStats({...p,liq:1}).brightness,1)
 for(const buys of [-1,null,undefined,'1',Infinity])assert.equal(activityStats({...p,buys}),null)
})
test('activity rank uses swaps then volume, default rank uses volume',()=>{
 const rows=[{vol:10,swaps:3},{vol:50,swaps:1},{vol:30,swaps:3}]
 assert.deepEqual(rank(rows,true).map(x=>x.vol),[30,10,50])
 assert.deepEqual(rank(rows,false).map(x=>x.vol),[50,30,10])
})
