import test from 'node:test'
import assert from 'node:assert/strict'
import {attachRings,describe,orbitSVG} from './rings.mjs'
const frame=(i,value,id='A')=>({at:new Date(i*60000).toISOString(),data:[{attributes:{address:id,reserve_in_usd:value}}]})
function read(rows,i=rows.length-1,current=rows[i]){
 const p={id:'A'}
 attachRings([p],rows,i,current)
 return p.ring
}
test('match by address and preserve missing intervals',()=>{
 const r=read([frame(0,50),frame(1,100,'B'),frame(2,10),frame(3,12)])
 assert.equal(r.filter(Boolean).length,1)
 assert.equal(describe(r[5]),'Up 20.00%')
})
test('replay cannot see later observations',()=>{
 const rows=[frame(0,100),frame(1,80),frame(2,200)]
 assert.equal(describe(read(rows,1)[5]),'Down 20.00%')
 assert.ok(read(rows,0).every(p=>p===null))
 assert.ok(read(rows,2,frame(2,200)).every(p=>p===null))
})
test('missing, invalid and stale do not imply unchanged',()=>{
 for(const row of [frame(0,4),frame(2,4),frame(1,null),frame(1,Infinity)])
  assert.equal(describe(read([frame(0,4),row])[5]),'No comparison')
 assert.equal(describe(read([frame(0,4),frame(1,4)])[5]),'Unchanged')
})
test('last six intervals ordered oldest to newest',()=>{
 const r=read(Array.from({length:20},(_,i)=>frame(i,i+1)))
 assert.equal(r.length,6)
 assert.equal(r[0].from,13*60000)
 assert.equal(r[5].to,19*60000)
 assert.equal(orbitSVG(r).match(/#45ffcc/g).length,6)
})
