import {getWallets} from '@wallet-standard/app'
import {base58} from '@scure/base'
import {trialMessage} from './trial-message.mjs'

// Only request a public account and a message signature. Never request a
// transaction, chain change, token approval or private material.
const registry=getWallets()
function choices(){
 const list=new Map()
 for(const w of registry.get()){
  const connect=w.features['standard:connect'],signer=w.features['solana:signMessage']
  if(!connect||!signer)continue
  list.set(w.name,async()=>{
   const {accounts}=await connect.connect()
   const account=accounts.find(a=>a.chains.some(c=>c.startsWith('solana:'))&&a.features.includes('solana:signMessage'))
   if(!account)throw Error('account')
   return {address:account.address,async sign(message){
    const [r]=await signer.signMessage({account,message})
    return r.signature
   }}
  })
 }
 for(const [name,w] of [['Phantom',window.phantom?.solana||(window.solana?.isPhantom&&window.solana)],['Solflare',window.solflare]]){
  if(w?.connect&&w?.signMessage&&!list.has(name))list.set(name,async()=>{
   const connected=await w.connect()
   const address=(connected?.publicKey||w.publicKey)?.toString()
   return {address,async sign(bytes){
    const res=await w.signMessage(bytes,'utf8')
    return res.signature||res
   }}
  })
 }
 return list
}

export function verifyTrial(api,allowDemo=false){
 return new Promise(resolve=>{
  const panel=document.createElement('dialog')
  panel.id='walletTrial'
  panel.setAttribute('aria-labelledby','trialTitle')
  panel.innerHTML=`<button class="passClose" aria-label="Close sign-in">×</button>
   <small>PRO SPACE　/　7 DAYS FREE</small>
   <h2 id="trialTitle">Sign in with Solana</h2>
   <p>Choose your wallet and sign a free message for <strong>poolwave.measuretwice.xyz</strong>. No transaction, fees or spending approval.</p>
   <div class="walletChoices"></div><p role="status"></p>
   <button class="demoInstead" hidden>Try the wallet-free demo instead</button>
   <small>One trial per wallet. Signing in again restores the original expiry. We store a hash of your public address separately from site analytics.</small>`
  document.body.append(panel)
  const instead=panel.querySelector('.demoInstead')
  instead.onclick=()=>panel.close('demo')
  const buttons=panel.querySelector('.walletChoices'),status=panel.querySelector('[role=status]')
  // No telemetry failure should block a wallet or influence the sign-in result.
  let metrics
  try{metrics=window.pwSignInMetrics?.()}catch{}
  function track(step,reason){try{metrics?.mark(step,reason)}catch{}}
  let busy=false,result
  function render(){
   if(busy)return
   const wallets=choices()
   instead.hidden=!allowDemo||wallets.size>0
   track(0,wallets.size?'none':'no_wallet')
   buttons.replaceChildren()
   status.textContent=wallets.size?'':'No wallet detected. Open Poolwave in the Phantom or Solflare app browser, or use a wallet extension.'
   for(const [name,connect] of wallets){
    const b=document.createElement('button')
    b.type='button'
    b.className='bright'
    b.textContent='Continue with '+name
    buttons.append(b)
    b.onclick=async()=>{
     if(busy)return
     busy=true
     track(1)
     for(const item of buttons.children)item.disabled=true
     try{
      status.textContent='Choose your Solana account in '+name+'.'
      const {address,sign}=await connect()
      if(!panel.open)return
      if(typeof address!=='string'||base58.decode(address).length!==32)throw Error('account')
      track(2)
      const headers={'X-Poolwave-Wallet':address}
      const {nonce,issued}=await api('challenge',headers)
      if(!panel.open)return
      status.textContent='Review the free sign-in message in your wallet.'
      track(3)
      const signature=await sign(trialMessage(address,nonce,issued))
      if(!panel.open)return
      if(!(signature instanceof Uint8Array)||signature.length!==64)throw Error('signature')
      status.textContent='Checking your existing access…'
      track(4)
      if(metrics)headers['X-Poolwave-Flow']=metrics.header
      result=await api('trial',{...headers,'X-Poolwave-Nonce':nonce,'X-Poolwave-Issued':String(issued),
       'X-Poolwave-Signature':btoa(String.fromCharCode(...signature))})
      panel.close()
     }catch(error){
      if(!panel.open)return
      const declined=String(error?.code)==='4001'||error?.name==='UserRejectedRequestError'
      track(0,declined?'rejected':'error')
      status.textContent=error?.message==='409'?'This browser already has a pass or pending order. Keep your saved code and check your current access before switching wallets.':
       error?.message==='401'?'Sign-in expired or could not be verified. Allow first-party cookies and try again.':
       'Sign-in was cancelled or unavailable. Reconnect to try again.'
     }finally{
      busy=false
      for(const item of buttons.children)item.disabled=false
     }
    }
   }
  }
  const off=registry.on('register',render)
  panel.onclose=()=>{
   if(!result)try{metrics?.closed()}catch{}
   off();panel.remove();resolve(panel.returnValue==='demo'?'demo':result)
  }
  panel.querySelector('.passClose').onclick=()=>panel.close()
  render()
  panel.showModal()
 })
}
