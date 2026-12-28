import test from 'node:test'
import assert from 'node:assert/strict'
import {bubble} from './currents.js'

test('Ocean bubble has a clear center and luminous rim, without spilling beyond its pool radius',()=>{
 const gradients=[],arcs=[]
 let depth=0
 const noop=()=>{}
 const c={
  save(){depth++},restore(){depth--},
  translate:noop,scale:noop,beginPath:noop,fill:noop,stroke:noop,clip:noop,fillRect:noop,ellipse:noop,
  arc(...args){arcs.push(args)},
  createRadialGradient(){const stops=[];gradients.push(stops);return {addColorStop(at,color){stops.push([at,color])}}},
  createLinearGradient(){return {addColorStop:noop}}
 }
 for(const tint of ['#5fffe0','#b68aff','#ffac5c','#62bcff','#ff7bb6']){
  bubble(c,100,100,40,1,tint)
  assert.equal(depth,0,'canvas state must be restored')
 }
 assert.equal(Number.parseInt(gradients[0][0][1].slice(-2),16),4,'transparent center')
 assert.equal(gradients[0].at(-1)[1],'#faffff','bright rim')
 for(const [x,y,r] of arcs)assert.ok(Math.hypot(x,y)+r<=1.001,'bubble extends beyond the original radius')
})
