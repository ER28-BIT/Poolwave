import test from 'node:test'
import assert from 'node:assert/strict'
import {mainnetOffers} from './mainnet.mjs'
import tokens from './dist/tokens.json' with {type:'json'}
test('mainnet offers point at live billing routes with the selected mint and size',()=>{
 const sol=mainnetOffers('SOL',tokens.SOL,500)
 assert.deepEqual(sol.map(o=>o.id),['exit','sizing','sample'])
 assert.equal(sol[0].url,'https://stakelens-billing.onrender.com/research/v1/public/exit?mint='+tokens.SOL+'&positionUsd=500')
 assert.equal(sol[1].url,'https://stakelens-billing.onrender.com/research/v1/public/sizing?mint='+tokens.SOL)
 const bonk=mainnetOffers('BONK',tokens.BONK,1000)
 assert.deepEqual(bonk.map(o=>o.id),['exit','sample'])
 assert.match(bonk[0].url,new RegExp('mint='+tokens.BONK+'&positionUsd=1000$'))
 assert.deepEqual(mainnetOffers('SOL','',1000),[])
 assert.deepEqual(mainnetOffers('SOL',tokens.SOL,123),[])
})
