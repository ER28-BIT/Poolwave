import {test} from 'node:test'
import assert from 'node:assert/strict'
import {markets,matching,pageFor} from './pairs.mjs'
import {readFileSync} from 'node:fs'
const tokens=JSON.parse(readFileSync('dist/tokens.json'))
function row(address,a,b){
 const token=k=>({data:{id:'solana_'+tokens[k]}})
 return {attributes:{address,name:'SOL / USDC'},relationships:{base_token:token(a),quote_token:token(b)}}
}
for(const market of markets)test(market+' requires both mints and deduplicates reversed feeds',()=>{
 const [a,b]=market.split('-'),x=row('x',a,b),y=row('y',b,a)
 assert.deepEqual(matching([[x,row('fake',a,a)],[x,y,null]],market,tokens),[x,y])
})
test('page selected pool and reject unsupported markets',()=>{
 assert.equal(pageFor(Array.from({length:9},(_,id)=>({id})),8),1)
 assert.equal(pageFor([],null),0)
 assert.throws(()=>matching([],'FAKE-SOL',tokens))
})
