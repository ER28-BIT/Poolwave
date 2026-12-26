import {interest} from './interest.js'
import {catalog,plan} from './research.mjs'
import {mainnetOffers,AUDIT_DM} from './mainnet.mjs'
import tokens from './dist/tokens.json'
const $=id=>document.getElementById(id)
const price=n=>(n/1e6).toFixed(2)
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
 <details id="devnetChecker"><summary>Internal devnet checker · test USDC, not mainnet</summary>
 <p>Prepare a request for a local x402 agent. Prices are in test USDC. No wallet connection, payment or mint occurs here.</p>
 <div id="catalog" role="group" aria-label="Research products"></div>
 <div id="config"><p id="description"></p>
 <div id="fields"><label>Position USD<select id="amount"><option>100</option><option>500</option><option>1000</option><option>2000</option></select></label>
 <label><span id="rule"></span><input type="number" id="bps" required step="1" max="10000"></label></div>
 <label id="ack"><input type="checkbox"> I understand that a later cNFT purchase would publicly link the wallet to this assessment.</label>
 <div id="summary"></div></div>
 <button class="action" id="export" disabled>Download agent request</button>
 <details><summary>Inspect request &amp; test locally</summary>
 <p>Run the matching StakeLens devnet service locally. The checker requests unsigned 402 challenges and checks the expected terms. It cannot sign or settle. Supply the independently verified devnet payee.</p>
 <a href="/check-research.mjs" download>Download checker</a>
 <pre id="command"></pre><pre id="payload"></pre></details></details><small>We count panel opens, mainnet link clicks, selections and export clicks by asset, size and entry point for 30 days. A random code groups actions in this panel only. No wallet is collected.</small></div>`)
 for(const a of document.querySelectorAll('.mainnetOffer'))a.onclick=()=>track('outbound','mainnet-'+a.dataset.offer,size)
 const out=$('payload'),save=$('export'),amount=$('amount'),bps=$('bps'),ack=$('ack').querySelector('input')
 amount.value=String(size)
 let current,revision=0,file
 const buttons=catalog.products.map(p=>{
  const b=document.createElement('button'),name=document.createElement('span'),cost=document.createElement('b')
  name.textContent=p.title+(p.synthetic?' · Synthetic':'')
  b.disabled=!p.assets.includes(symbol)
  cost.textContent=b.disabled?'SOL / JitoSOL':price(p.total)
  b.append(name,cost);$('catalog').append(b)
  b.onclick=()=>{select(p);track('select',p.id,Number(amount.value))}
  return b
 })
 function select(p){
  current=p
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(catalog.products[i]===p)))
  $('description').textContent=p.note
  amount.parentElement.hidden=!!p.sizes||!!p.synthetic
  bps.parentElement.hidden=p.id==='cnft'||!!p.synthetic
  const gap=p.id==='gap'
  $('rule').textContent=gap?'Min gap (bps)':'Max exit cost (bps)'
  bps.min=gap?'1':'0';bps.value=gap?'50':'25'
  $('ack').hidden=p.id!=='cnft';ack.checked=false
  update()
 }
 async function update(){
  const ticket=++revision
  save.disabled=true;out.textContent='';$('command').textContent=''
  const info=$('summary')
  try{
   const size=Number(amount.value)
   const data=await plan(current.id,symbol,size,bps.valueAsNumber,ack.checked)
   if(ticket!==revision||!out.isConnected)return
   file='poolwave-'+symbol+'-'+current.id+'.json'
   out.textContent=JSON.stringify(data,null,2)
   const count=data.requests.length
   info.textContent=(current.id==='gap'?'$'+[size/10,size/2,size].join(' / $')+' · ':'')+count+' request'+(count>1?'s':'')+' · '+price(current.total)+' test USDC total'
   $('command').textContent='Service: '+data.service+' · adjust port if needed\nnode check-research.mjs '+file+' DEVNET_PAYEE '+(data.synthetic?'38958':'3000')
   save.disabled=false
  }catch(error){if(ticket===revision)info.textContent=error.message}
 }
 for(const field of [amount,bps,ack])field.oninput=update
 save.onclick=()=>{
  if(save.disabled||!out.textContent)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([out.textContent],{type:'application/json'}))
  a.download=file;a.click()
  track('select',current.id,Number(amount.value))
  track('export',current.id,Number(amount.value));setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 select(catalog.products[0])
}
