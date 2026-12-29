import {interest} from './interest.js'
import {mainnetOffers,AUDIT_DM,BILLING} from './mainnet.mjs'
import tokens from './dist/tokens.json'
export function reports(symbol,modal,initial=1000,source='pool'){
 const {track,internal}=interest(symbol,source)
 const size=[100,500,1000,2000].includes(initial)?initial:1000
 const offers=mainnetOffers(symbol,tokens[symbol],size)
 const supported=['SOL','JitoSOL','BONK','JUP'].includes(symbol)
 const campaign=document.body.dataset.world==='cosmos'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'?'poolwave_pro':'poolwave'
 const checkout=BILLING+'/checkout#'+new URLSearchParams({asset:symbol,positionUsd:size,source:campaign})
 const links=offers.map(o=>`<a class="mainnetOffer" data-offer="${o.id}" href="${o.url.replaceAll('&','&amp;')}" target="_blank" rel="noopener"><span>${o.title}<br><small>${o.note}</small></span><b>Open ↗</b></a>`).join('')
 modal('Research Report · '+symbol,`
 <div id="reports"><p class="sandbox">Mainnet · live StakeLens routes ${internal?'· Internal test':''}</p>
 ${supported?`<a class="previewCheckout" href="${checkout.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">Preview $${size.toLocaleString('en-US')} of ${symbol} free ↗</a>
 <p>See the liquidity verdict first. For 0.02 USDC, get estimated slippage and a signed receipt. Pay with desktop Phantom on Solana or Base. No trade. The pool may differ.</p>`:''}
 <p>Agent tools · Open x402 terms or a sample without paying.</p>
 <div id="mainnetOffers">${links}
 <a class="mainnetOffer" data-offer="audit" href="${AUDIT_DM}" target="_blank" rel="noopener"><span>Concierge Exit Audit · $249<br><small>Human review for token teams. DM EXIT to @salomouf on X; first check free.</small></span><b>DM ↗</b></a></div>
 <small>We count panel opens and agent link clicks by asset, size and entry point for 30 days. A random code groups actions in this panel only. No wallet is collected.</small></div>`)
 const preview=document.querySelector('#reports .previewCheckout')
 if(preview)preview.onclick=()=>{
  if(campaign==='poolwave_pro')window.dispatchEvent(new CustomEvent('pw-pro',{detail:'pro_checkout'}))
 }
 for(const a of document.querySelectorAll('.mainnetOffer'))a.onclick=()=>track('outbound','mainnet-'+a.dataset.offer,size)
}
