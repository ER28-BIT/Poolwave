import catalog from './dist/research.json' with {type:'json'}
import tokens from './dist/tokens.json' with {type:'json'}
import history from './history-index.json' with {type:'json'}
export {catalog}
async function memo(fields){
 const bytes=new TextEncoder().encode(JSON.stringify(fields))
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 return btoa(String.fromCharCode(...digest.slice(0,16))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
export async function plan(id,symbol,size,limit,consent=false){
 const p=catalog.products.find(item=>item.id===id)
 if(!p?.assets.includes(symbol))throw Error('Unsupported asset')
 const mint=tokens[symbol],gap=id==='gap',minting=id==='cnft',synthetic=id==='history'
 if(minting&&consent!==true)throw Error('Acknowledge the public mint before preparing the request.')
 if(!synthetic&&!p.sizes&&![100,500,1000,2000].includes(size))throw Error('Invalid position')
 if(!minting&&!synthetic&&(!Number.isInteger(limit)||limit<(gap?1:0)||limit>10000))throw Error('Check the basis point threshold.')
 const requests=[]
 for(const usd of p.sizes||[size]){
  const query=new URLSearchParams({mint})
  let expected
  if(synthetic){
   const sample=history[symbol]
   query.set('end',p.end);query.set('digest',sample.digest)
   expected=sample.memo
  }else{
   query.set('positionUsd',usd)
   if(minting){
    query.set('compare','jupiter');query.set('attest','cnft')
    expected=await memo(['stakelens-jupiter-cnft-v1',mint,usd])
   }else{
    query.set(gap?'minGapBps':'maxExitBps',limit)
    expected=await memo(gap?['stakelens-discrepancy-v1','200000',mint,[usd/10,usd/2,usd],limit]:['stakelens-research-v1',mint,usd,limit])
   }
  }
  requests.push({method:'GET',resource:p.path+'?'+query,amount:String(p.total/(p.sizes?.length||1)),memo:expected})
 }
 return {version:catalog.version,product:id,symbol,mint,synthetic,authorized:false,
  service:synthetic?'loopback-history':minting?'devnet-issuer':'devnet-research',
  x402Version:2,scheme:'exact',network:catalog.network,asset:catalog.asset,totalAtomic:String(p.total),requests}
}
