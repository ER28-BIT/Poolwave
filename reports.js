import {interest} from './interest.js'
import {mainnetOffers,AUDIT_DM} from './mainnet.mjs'
import tokens from './dist/tokens.json'
export function reports(symbol,modal,initial=1000,source='pool'){
 const {track,internal}=interest(symbol,source)
 const size=[100,500,1000,2000].includes(initial)?initial:1000
 const offers=mainnetOffers(symbol,tokens[symbol],size)
 const links=offers.map(o=>`<a class="mainnetOffer" data-offer="${o.id}" href="${o.url.replaceAll('&','&amp;')}" target="_blank" rel="noopener"><span>${o.title}<br><small>${o.note}</small></span><b>Open ↗</b></a>`).join('')
 modal('Research Report · '+symbol,`
 <div id="reports"><p class="sandbox">Mainnet · live StakeLens routes ${internal?'· Internal test':''}</p>
 <p>Start with the free sample. Paid routes are x402 for agent wallets: opening one shows its terms (HTTP 402) before any payment. No wallet connection, signing or payment happens in Poolwave.</p>
 <div id="mainnetOffers">${links}
 <a class="mainnetOffer" data-offer="audit" href="${AUDIT_DM}" target="_blank" rel="noopener"><span>Concierge Exit Audit · $249<br><small>Human review for token teams. DM EXIT to @salomouf on X; first check free.</small></span><b>DM ↗</b></a></div>
 <small>We count panel opens and mainnet link clicks by asset, size and entry point for 30 days. A random code groups actions in this panel only. No wallet is collected.</small></div>`)
 for(const a of document.querySelectorAll('.mainnetOffer'))a.onclick=()=>track('outbound','mainnet-'+a.dataset.offer,size)
}
