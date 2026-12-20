import {writeFileSync} from 'node:fs'
import {catalog,plan} from './research.mjs'
const examples=[]
for(const p of catalog.products){
 for(const symbol of p.assets)examples.push(await plan(p.id,symbol,1000,p.id==='gap'?50:25,true))
}
writeFileSync(new URL('./dist/requests.json',import.meta.url),JSON.stringify({
 notice:'Unsigned devnet examples only. No payment or mint consent. Check the matching local service using check-research.mjs and an independently verified payee.',
 examples
},null,2)+'\n')
