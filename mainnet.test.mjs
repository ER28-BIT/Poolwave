import test from 'node:test'
import assert from 'node:assert/strict'
import {mainnetOffers} from './mainnet.mjs'
import tokens from './dist/tokens.json' with {type:'json'}
import {readFile} from 'node:fs/promises'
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
test('public Research Report panel has no devnet checker',async()=>{
 const panel=await readFile(new URL('./reports.js',import.meta.url),'utf8')
 assert.doesNotMatch(panel,/devnet|test USDC|Download agent request|Inspect request|Historical discrepancy|research\.mjs/i)
 assert.match(panel,/mainnetOffers/)
 assert.match(panel,/reports\/liquidity-change\/sample/)
 assert.match(panel,/Preview .* free/)
 assert.match(panel,/Payment requires your approval/)
})
test('discovery files advertise mainnet only, no devnet catalog',async()=>{
 const [index,llms,agents]=await Promise.all(['./dist/index.html','./dist/llms.txt','./dist/agents.json'].map(f=>readFile(new URL(f,import.meta.url),'utf8')))
 for(const doc of [index,llms,agents]) assert.doesNotMatch(doc,/devnet|research\.json/i)
 assert.match(index,/StakeLens mainnet offers/)
 assert.match(llms,/0\.02 USDC/)
 assert.match(agents,/"mainnet"/)
})
