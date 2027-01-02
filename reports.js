import {interest} from './interest.js'
import {mainnetOffers,BILLING} from './mainnet.mjs'
import tokens from './dist/tokens.json'
export function reports(symbol,modal,initial=1000,source='pool'){
 const {track,internal}=interest(symbol,source)
 const size=[100,500,1000,2000].includes(initial)?initial:1000
 const offers=mainnetOffers(symbol,tokens[symbol],size)
 const supported=['SOL','JitoSOL','BONK','JUP'].includes(symbol)
 const campaign=navigator.globalPrivacyControl||navigator.doNotTrack==='1'?'':window.pwChannel?.()||(document.body.dataset.world==='cosmos'?'poolwave_pro':'poolwave')
 const checkout=BILLING+'/checkout#'+new URLSearchParams({asset:symbol,positionUsd:size,...campaign&&{source:campaign}})
 const links=offers.map(o=>`<label>${o.title}<input readonly aria-label="${o.id} API URL" value="${o.url.replaceAll('&','&amp;')}"></label>`).join('')
 modal('Research Report · '+symbol,`
 <div id="reports"><p class="sandbox">StakeLens · Mainnet ${internal?'· Internal test':''}</p>
 ${supported?`<a class="previewCheckout" data-offer="exit" href="${checkout.replaceAll('&','&amp;')}">Preview $${size.toLocaleString('en-US')} of ${symbol} free →</a>
 <p>See the liquidity verdict first. A signed exit report with estimated slippage costs 0.02 USDC. The pool may differ.</p>`:''}
 ${symbol==='SOL'?`<a class="previewCheckout" href="${BILLING}/reports/liquidity-change/sample${window.pwChannel?.()?"?utm_source="+window.pwChannel():""}">Free 24-hour Liquidity Change sample →</a>
 <p>See how the lower-impact pool for 50 SOL changes from Raydium to Orca in a synthetic example.</p>`:''}
 <div id="mainnetOffers">
 ${symbol==='SOL'?`<a data-offer="sizing" href="${BILLING}/checkout#product=sizing&amp;source=${campaign}"><span>Signed SOL sizing · 0.05 USDC<br><small>See how much SOL $1,000 represents at the reference price.</small></span><b>Review →</b></a>`:''}
 </div>
 <p>Review terms free. Payment requires your approval in a supported desktop wallet on Solana or Base. No trade.</p>
 <details class="sampleReport"><summary>View a free sample exit report</summary>
 <p>Synthetic example · SOL / USDC · No live quote</p>
 <dl><dt>Position</dt><dd>$2,500</dd><dt>Pool liquidity</dt><dd>$1,000,000</dd><dt>Estimated slippage</dt><dd>0.4975%</dd><dt>24h volume</dt><dd>$500,000</dd></dl>
 <small>Illustrative reserve model. Actual execution may differ.</small></details>
 <details><summary>API links for agents</summary><p>Select a URL to copy it into an x402 client. Paid endpoints return payment terms before purchase.</p>${links}</details>
 <small>Panel opens and link clicks are counted for 30 days. Poolwave collects no wallet here.</small></div>`)
 const panel=document.getElementById('reports')
 for(const field of panel.querySelectorAll('input'))field.onclick=()=>field.select()
 panel.querySelector('.sampleReport').ontoggle=e=>{if(e.target.open)track('outbound','mainnet-sample',size)}
 for(const a of panel.querySelectorAll('a[data-offer]'))a.onclick=()=>{
  if(campaign==='poolwave_pro')window.dispatchEvent(new CustomEvent('pw-pro',{detail:'pro_checkout'}))
  track('outbound','mainnet-'+a.dataset.offer,a.dataset.offer==='sizing'?1000:size)
 }
}
