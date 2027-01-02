(()=>{var rh=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};function Yn(n){return[n.bids,n.asks].every(e=>{let t=Date.now()-Date.parse(e.at);return t>=-15e3&&t<6e4})}function xp(n,e,t){return n.levels.slice(t*5,t*5+5).map(({price:i,quantity:s},r)=>({id:(e?"bid":"ask")+i,name:(e?"Bid ":"Ask ")+Number(i),dex:"TX DEX",liq:Number(s)/1e6,assets:["TX","USTX"],swaps:0,hint:"USTX per TX \xB7 Level "+(t*5+r+1)}))}var gp,Ou=rh(()=>{gp={base:"ucore",quote:"uustx-core1rfxrg75fzuq5hgnnymjgsxj70d9w9cs8xuza7x",id:"85b0c003e548742f6384"}});function fv(n,e,t){if(!Array.isArray(n?.orders)||!n.pagination||n.orders.length>100)throw Error("Invalid order page");let i=new Map;for(let s of n.orders){let r=s.price,o=s.remaining_base_quantity;if(s.base_denom!==e.base||s.quote_denom!==e.quote||s.side!=="SIDE_"+t||typeof r!="string"||r.length>80||!/^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(r)||!Number.isFinite(Number(r))||Number(r)<=0||typeof o!="string"||!/^\d{1,80}$/.test(o))throw Error("Unexpected order");BigInt(o)>0n&&i.set(r,(i.get(r)??0n)+BigInt(o))}return{partial:!!n.pagination.next_key,orders:n.orders.length,levels:[...i.entries()].sort(([s],[r])=>(Number(s)-Number(r))*(t==="BUY"?-1:1)).map(([s,r])=>({price:s,quantity:r.toString()}))}}async function pv(n,e){let t=new TextEncoder().encode(n+" "+e),i=await crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(i,0,10),s=>s.toString(16).padStart(2,"0")).join("")}async function mv(n){let e=new AbortController,t=setTimeout(()=>e.abort(),15e3);try{let i=await fetch(dv+n,{signal:e.signal,credentials:"omit",redirect:"error",cache:"no-store"});if(!i.ok)throw Error("TX HTTP "+i.status);return{data:await i.json(),at:new Date().toISOString()}}finally{clearTimeout(t)}}async function Mp(n){let{base:e,quote:t}=n;if(!bp(e)||!bp(t)||e.includes("/")||t.includes("/")||await pv(e,t)!==n.id)throw Error("Invalid book");async function i(o){let{data:a,at:l}=await mv("/"+e+"/"+t+"/orders?side=SIDE_"+o+"&pagination.limit=100");return{...fv(a,n,o),at:l,block:null}}let[s,r]=await Promise.all([i("BUY"),i("SELL")]);return{pair:n,bids:s,asks:r,direct:!0,executable:!1,spreadBps:null}}var dv,bp,wp=rh(()=>{dv="https://rest.mainnet-1.tx.org/coreum/dex/v1/order-books",bp=n=>typeof n=="string"&&/^[A-Za-z][A-Za-z0-9:/._-]{2,127}$/.test(n)});function qp(n){return n instanceof Uint8Array||ArrayBuffer.isView(n)&&n.constructor.name==="Uint8Array"}function ah(n,e){return Array.isArray(e)?e.length===0?!0:n?e.every(t=>typeof t=="string"):e.every(t=>Number.isSafeInteger(t)):!1}function $l(n,e){if(typeof e!="string")throw new Error(`${n}: string expected`);return!0}function lh(n){if(!Number.isSafeInteger(n))throw new Error(`invalid integer: ${n}`)}function Jl(n){if(!Array.isArray(n))throw new Error("array expected")}function ch(n,e){if(!ah(!0,e))throw new Error(`${n}: array of strings expected`)}function Yp(n,e){if(!ah(!1,e))throw new Error(`${n}: array of numbers expected`)}function $p(...n){let e=r=>r,t=(r,o)=>a=>r(o(a)),i=n.map(r=>r.encode).reduceRight(t,e),s=n.map(r=>r.decode).reduce(t,e);return{encode:i,decode:s}}function Jp(n){let e=typeof n=="string"?n.split(""):n,t=e.length;ch("alphabet",e);let i=new Map(e.map((s,r)=>[s,r]));return{encode:s=>(Jl(s),s.map(r=>{if(!Number.isSafeInteger(r)||r<0||r>=t)throw new Error(`alphabet.encode: digit index outside alphabet "${r}". Allowed: ${n}`);return e[r]})),decode:s=>(Jl(s),s.map(r=>{$l("alphabet.decode",r);let o=i.get(r);if(o===void 0)throw new Error(`Unknown letter: "${r}". Allowed: ${n}`);return o}))}}function Zp(n=""){return $l("join",n),{encode:e=>(ch("join.decode",e),e.join(n)),decode:e=>($l("join.decode",e),e.split(n))}}function oh(n,e,t){if(e<2)throw new Error(`convertRadix: invalid from=${e}, base cannot be less than 2`);if(t<2)throw new Error(`convertRadix: invalid to=${t}, base cannot be less than 2`);if(Jl(n),!n.length)return[];let i=0,s=[],r=Array.from(n,a=>{if(lh(a),a<0||a>=e)throw new Error(`invalid integer: ${a}`);return a}),o=r.length;for(;;){let a=0,l=!0;for(let c=i;c<o;c++){let h=r[c],d=e*a,u=d+h;if(!Number.isSafeInteger(u)||d/e!==a||u-h!==d)throw new Error("convertRadix: carry overflow");let f=u/t;a=u%t;let x=Math.floor(f);if(r[c]=x,!Number.isSafeInteger(x)||x*t+a!==u)throw new Error("convertRadix: carry overflow");if(l)x?l=!1:i=c;else continue}if(s.push(a),l)break}for(let a=0;a<n.length-1&&n[a]===0;a++)s.push(0);return s.reverse()}function Kp(n){lh(n);let e=2**8;return{encode:t=>{if(!qp(t))throw new Error("radix.encode input should be Uint8Array");return oh(Array.from(t),e,n)},decode:t=>(Yp("radix.decode",t),Uint8Array.from(oh(t,n,e)))}}var jp=n=>$p(Kp(58),Jp(n),Zp("")),_o=jp("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz");function Si(n){if(typeof n!="string"||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(n))return!1;try{return _o.decode(n).length===32}catch{return!1}}function dr(n,e){let t=n?.trim();return Object.hasOwn(e,t)?t:Si(t)?Object.keys(e).find(i=>e[i]===t)??t:null}var fr=n=>n.slice(0,4)+"\u2026"+n.slice(-4);function uh(n,e){if(!Array.isArray(n))return[];let t=new Set,i=r=>String(r.symbol||fr(r.address)).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"").slice(0,18),s=r=>({data:{id:r}});return n.flatMap(r=>{let o=r?.baseToken,a=r?.quoteToken,l=r?.pairAddress;if(r?.chainId!=="solana"||!Si(l)||!Si(o?.address)||!Si(a?.address)||![o.address,a.address].includes(e)||o.address===a.address||t.has(l))return[];let c=Number(r.priceUsd),h=Number(r.priceNative);if(!Number.isFinite(c)||c<=0||!(r.liquidity?.usd>0)||!r.txns?.m5)return[];let d=h>0?c/h:null;return a.address===e&&!Number.isFinite(d)?[]:(t.add(l),[{provider:"dexscreener",attributes:{address:l,name:i(o)+" / "+i(a),base_token_price_usd:c,quote_token_price_usd:d,reserve_in_usd:r.liquidity.usd,volume_usd:r.volume,transactions:r.txns,price_change_percentage:r.priceChange},relationships:{dex:s(r.dexId),base_token:s("solana_"+o.address),quote_token:s("solana_"+a.address)}}])})}var Zl="So11111111111111111111111111111111111111112",Qp="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",em="Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",hh=new Map([[Zl,"SOL"],[Qp,"USDC"],[em,"USDT"]]),pr=n=>hh.get(n)??fr(n),_s=9e4,xs=n=>Number.isFinite(n)&&n>0;function dh(n,e,t=Date.now()){let i={status:"unknown"},s=e?.pools?.find(u=>u.id===n.id);if(!s||!xs(n.liq)||!Number.isSafeInteger(e.slot)||e.slot<=0||!Number.isSafeInteger(e.at)||e.at>t+5e3||t-e.at>=_s||!Array.isArray(s.sides)||s.sides.length!==2||s.sides[0].mint===s.sides[1].mint||!s.sides.every(u=>n.assets.includes("solana_"+u.mint)&&/^\d{1,20}$/.test(u.units)&&Number.isInteger(u.decimals)&&u.decimals>=0&&u.decimals<=18))return i;let r={...i,p:s,at:e.at,slot:e.slot},o=s.sides.filter(u=>hh.has(u.mint));if(!o.length)return r;let a=e.sol,l=0;for(let u of o){let f=u.mint===Zl;if(u.decimals!==(f?9:6))return i;if(f&&(!xs(a?.price)||!Number.isSafeInteger(a.time)||a.time>t+5e3||t-a.time>=_s))return r;l+=Number(u.units)/10**u.decimals*(f?a.price:1)}let c=l/n.liq;if(!Number.isFinite(c))return r;let h=o.length===2?.8:.4,d=s.note==="inactive"?"inactive":c<h?"thin":c>1.2?"mismatch":"backed";return{...r,status:d,usd:l,ratio:c,threshold:h,anchors:o.map(u=>pr(u.mint)),sol:o.some(u=>u.mint===Zl)?a:null}}var ei=1n<<64n,yo=(n,e)=>(n+e-1n)/e,ti=1000000n;function tm(n,e,t,i,s){let r=BigInt(n.root),o=BigInt(n.liquidity),a=e,l=0n,c=n.changes.filter(([d])=>t?d<=n.tick:d>n.tick);t&&c.reverse(),c.push([t?n.low:n.high,"0"]);let h=Number(r)/Number(ei);for(let[d,u]of c){if(o<=0n||!a)break;let f=BigInt(Math.round(1.0001**(d/2)*Number(ei)));if(f<=0n)return null;if(t?f>r:f<r){if(Math.abs(Number(f)/Number(r)-1)>1e-9)return null;f=r}let x=t?yo(o*ei*(r-f),r*f):yo(o*(f-r),ei),_=s?a:a*(ti-i)/ti,m=_>=x,g=m?f:t?yo(o*ei*r,o*ei+_*r):r+_*ei/o,b=t?o*(r-g)/ei:o*ei*(g-r)/(r*g);if(l+=s?b*(ti-i)/ti:b,!m){a=0n;break}a-=s?x:yo(x*ti,ti-i),r=g,o+=BigInt(u)*(t?-1n:1n)}return{out:l,left:a,mid:t?h**2:1/h**2}}function fh(n,e,t,i){let s=n?.p;if(!s||s.note||s.variable||!xs(t)||!xs(i)||i>1e9||!Number.isFinite(s.fee)||s.fee<0||s.fee>=1)return null;let r=s.sides.findIndex(g=>g.mint===e);if(r<0)return null;let o=s.sides[r],a=s.sides[1-r],l=10**o.decimals,c=Math.floor(i/t*l);if(!xs(c)||c>=2**64)return{reason:"size"};let h=BigInt(c),d=BigInt(o.units),u=BigInt(a.units);if(!d||!u)return null;let f=BigInt(Math.round(s.fee*1e6));if(f>=ti)return null;let x,_;if(s.curve){let g=tm(s.curve,h,r===0,f,s.feeOn===2-r);if(!g)return null;if(g.left)return{reason:"range",coveredUsd:Number(h-g.left)/l*t};({out:x,mid:_}=g)}else{if(!["Raydium AMM v4","Raydium CPMM"].includes(s.venue))return null;let g=h*(ti-f)/ti;x=u*g/(d+g),_=Number(u)/Number(d)}if(x>u)return{reason:"vault"};if(x<=0n||!xs(_))return{reason:"size"};let m=100*(1-Number(x)/Number(h)/_);return!Number.isFinite(m)||m<-1e-6?null:{impact:Math.max(0,m),amount:Number(h)/l,output:Number(x)/10**a.decimals,receive:pr(a.mint)}}var Xi=[100,500,1e3,2e3];function ph(n,e){if(!Xi.includes(n)||!Number.isFinite(e)||e<=0)return null;let t=100*n/e;return Number.isFinite(t)?{pct:t,arc:Math.min(1,Math.log1p(t*100)/Math.log1p(1e4))}:null}function mh(n,e,t=Date.now()){let i=[n?.rayTime,n?.jupTime].map(s=>Date.parse(s));return!Xi.includes(e)||!i.every(s=>s<=t+5e3&&t-s<6e4)||![n?.ray,n?.jup].every(s=>Number.isFinite(s)&&s>0)?null:{gap:Math.abs(n.jup-n.ray),expires:Math.min(...i)+6e4,rows:[["Raydium",n.ray,i[0]],["Jupiter",n.jup,i[1]]].map(([s,r,o])=>({venue:s,value:r,time:new Date(o).toISOString().slice(11,19),bps:(r-e)*1e4/e}))}}var en=n=>document.getElementById(n),xh={checking:["\u2026","Checking vaults"],backed:["\u2713","Verified backing"],thin:["!","Thin backing"],mismatch:["\u2260","Value mismatch"],inactive:["\u2161","Inactive"],unknown:["?","Unverified"]},nm={inactive:"Pool inactive or out of liquidity.",variable:"Variable fee. A current fee quote is required.",extensions:"Token-2022 transfer rules require a separate quote.",special:"Additional fees or order-book liquidity.",fee:"Fee configuration unavailable.",ticks:"Tick coverage unavailable."},vo=n=>n.toLocaleString("en-US",{maximumSignificantDigits:5}),Kl=n=>n>0&&n<.001?"<0.001%":Number(n.toFixed(3))+"%",So=n=>n>0&&n<.01?"<$0.01":"$"+n.toLocaleString("en-US",{notation:"compact",maximumFractionDigits:2}),gh=n=>new Date(n).toISOString().slice(11,19)+" UTC";function im(n,e){let[t,i]=xh[e];n.dataset.backing=e;let s=n.querySelector(".backingMark");s.textContent=t,s.title=i,s.setAttribute("aria-label",i)}function _h(){let n=en("poolCheck"),e=en("depthSize"),t,i,s;function r(){if(!s)return;let{proof:a,mint:l,pool:c,label:h}=s,d=Number(e.value),u=en("depthResult"),f=en("depthCost");if(u.textContent="",f.textContent="",!e.validity.valid||d<=0){u.textContent="Enter $0.01 to $1 billion.";return}let x=fh(a,l,c.price,d);if(x)x.reason==="range"?(u.textContent="Beyond checked depth",f.textContent=So(x.coveredUsd)+" modeled before the next unchecked range or liquidity gap."):x.reason?u.textContent=x.reason==="vault"?"Exceeds available output":"Outside token precision or limits":(u.textContent=vo(x.amount)+" "+h+" \u2192 "+vo(x.output)+" "+x.receive,f.textContent=Kl(x.impact)+" below spot incl. fee \xB7 Estimate only");else{u.textContent=nm[a.p?.note]??(a.status==="checking"?"Reading pool balances\u2026":"Pool depth unavailable");let _=a.p?.sides.find(m=>m.mint!==l);_&&(f.textContent="Output vault \xB7 "+vo(Number(_.units)/10**_.decimals)+" "+pr(_.mint)+" \xB7 No quote")}}e.addEventListener("input",r),en("positionRange").addEventListener("input",a=>{e.value=Xi[Number(a.target.value)],r()});function o(a){s.proof=a;let{pool:l}=s,{status:c,p:h}=a,[d,u]=xh[c];n.dataset.backing=c,en("backingState").textContent=d+" "+u,en("tierFee").textContent=h?.fee!=null?(h.variable?"Base ":"")+Kl(h.fee*100):h?.variable?"Variable":"Unknown",en("backingBar").hidden=a.ratio==null,en("backingFill").style.width=Math.min(100,(a.ratio??0)*100)+"%",en("backingAmount").textContent=a.ratio!=null?So(a.usd)+" in "+a.anchors.join(" + ")+" \xB7 "+Kl(100*a.ratio)+" of "+So(l.liq):a.message??(h?"No priced reference asset":"No verified vault data");let f=en("vaultList");if(f.replaceChildren(),h){let x=document.createElement("span");x.textContent=h.venue+" \xB7 Slot "+a.slot+" \xB7 "+gh(a.at),f.append(x);for(let _ of h.sides){let m=document.createElement("a");m.href="https://explorer.solana.com/address/"+_.vault,m.rel="noopener noreferrer",m.target="_blank",m.textContent=vo(Number(_.units)/10**_.decimals)+" "+pr(_.mint)+" \xB7 Vault \u2197",m.title="Mint "+_.mint,f.append(m)}a.sol&&f.append("Coinbase SOL "+So(a.sol.price)+" \xB7 "+gh(a.sol.time))}r()}return function(l,c,h,d,u,f,x){if(clearTimeout(i),s={pool:c,mint:h,label:d},!c){s=null,n.hidden=!0;return}n.hidden=!1,en("depthLabel").textContent="Sell "+d+" \xB7 USD";let _=Date.parse(u.at),m=l.map(T=>T.id).sort().join(","),g=s;function b(T,M,P="unknown"){if(g!==s)return;let E=Date.now();for(let p of l){p.proof=T?dh(p,T,E):{status:P,message:M};let y=en("labels").querySelector('[data-pool="'+p.id+'"]');y&&im(y,p.proof.status)}if(o(c.proof),T){let p=Math.min(_,T.at,T.sol?.time??1/0)+_s;Number.isFinite(p)&&(i=setTimeout(()=>b(null,"Expired \xB7 Refresh for a new check"),Math.max(0,p-E)))}}if(!f||x||!Number.isFinite(_)||Date.now()-_>=_s){b(null,x?"Replay \xB7 Live check off":"Saved view \xB7 Refresh for a live check");return}if(b(null,"Matching both token mints\u2026","checking"),t?.ids!==m||Date.now()-t.started>=24e3){let T=fetch("/api/pool-evidence?ids="+m,{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(15e3)}).then(M=>{if(!M.ok)throw Error();return M.json()});t={ids:m,started:Date.now(),pending:T}}t.pending.then(T=>{if(!Array.isArray(T?.pools)||Date.now()-_>=_s)throw Error();b(T)}).catch(()=>b(null,"Check unavailable \xB7 Refresh to retry"))}}var bo=[{name:"Staking",title:"How big is your position?",instruction:"Change the dollar amount to compare your share of two staking pools.",sizes:["$500","$1,000","$2,000"]},{name:"TX Treasury",title:"Would your whole sale fill?",instruction:"Choose a TX amount to see how far the displayed bids would take you.",sizes:["5,000 TX","10,000 TX","20,000 TX"]},{name:"Exit history",title:"What changed in 48 hours?",instruction:"Change the sale size to see how SOL price impact moved over time.",sizes:["10 SOL","50 SOL","100 SOL"]}];function yh(n){let e=[500,1e3,2e3][n];return[125e4,25e4].map(t=>1e4*e/t)}function vh(n){let e=[5e3,1e4,2e4][n],t=e,i=0;for(let s of[50,49,48]){let r=Math.min(t,5e3);t-=r,i+=r*s}return{proceeds:i/1e3,filled:e-t,left:t}}function Sh(n){return[12,11,13,14,15,12,11,9,10,12,11,14,17,16,19,22,24,22,21,18,15,16,11,10,8].map(t=>Math.round(t*[.2,1,2][n]))}var jl='<span aria-hidden="true">\u2192</span>',sm='<svg width="17" height="17" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 1 6 2 L16 8 Q17 9 16 10 L6 16 Q4 17 4 15Z"/></svg>',Ql=sm+"Try the wallet-free demo",mr="Start 7-day free trial",To="Sign a free Solana message. No transaction, gas fees or automatic renewal.";function wo(n,e,t,i){return`<div class="guideOrb ${n}" style="--planet:url(/gem${i}.webp)">
  <span>${e}</span><strong>${t}</strong></div>`}function Mh(n){let[e,t]=yh(n);return'<div class="guideGalaxy">'+wo("major","SOL",e+" bps",1)+wo("minor","JitoSOL",t+" bps",5)+"</div>"}function wh(){return`<button class="dismiss" aria-label="Close preview">\xD7</button>
  <div class="guideVisual">
   <div class="guideStamp">Sample data \xB7 Staking</div>
   ${Mh(1)}
   <div class="guideCaption"><strong>Same $1,000 position</strong>Five times the pool share in JitoSOL</div>
  </div>
  <div class="guideText">
   <div class="guideBrand">Poolwave\u3000/\u3000Pro Space</div>
   <h2 id="worldTitle" tabindex="-1">Check your exit <em>before you sell.</em></h2>
   <p>Compare staking pools, simulate a TX sale and review up to 48 hours of SOL exit history.</p>
   <button class="spaceChoice">${mr} ${jl}</button>
   <small class="foot" role="status">${To} One trial per wallet.</small>
   <button class="tryDemo">${Ql}</button>
   <button class="pwPlans">Pro pricing &amp; restore access ${jl}</button>
  </div>`}var Mo=n=>n.toLocaleString("en-US");function rm(n){let e=Math.max(...n)+2,t=n.map((s,r)=>[r*15+10,151-s/e*135].join(",")).join(" "),[,i]=t.split(" ").at(-1).split(",");return`<svg class="guideChart" viewBox="0 0 380 180" role="img" aria-label="Sample size impact from ${n[0]} to ${n.at(-1)} basis points, peaking at ${Math.max(...n)}">
  <defs><linearGradient id="impactShade" x2="0" y2="100%"><stop stop-color="#64ffe7" stop-opacity=".45"/><stop offset="1" stop-color="#64ffe7" stop-opacity="0"/></linearGradient></defs>
  <path d="M10 40H370M10 95H370M10 152H370M190 12V152" stroke="#affcff55" stroke-dasharray="3 5"/>
  <polygon points="10,152 ${t} 370,152" fill="url(#impactShade)"/>
  <polyline points="${t}" fill="none" stroke="#84ffea" stroke-linejoin="round" stroke-width="3"/>
  <circle cx="370" cy="${i}" r="5" fill="#e6fff7" stroke="#38fddd" stroke-width="3"/>
  <g fill="#d7e7ff" font-size="14"><text x="10" y="174">48h ago</text><text x="190" y="174" text-anchor="middle">24h ago</text><text x="370" y="174" text-anchor="end">Now</text></g>
 </svg>`}function om(n,e){if(n===0)return[Mh(e),"SOL pool $1.25M\u3000\xB7\u3000JitoSOL pool $250k","The same position takes five times the share of the smaller pool. One basis point (bp) is 0.01% of the pool. This measures concentration. Slippage can vary."];if(n===1){let i=vh(e);return['<div class="guideGalaxy">'+wo("major","USTX proceeds",Mo(i.proceeds),4)+wo("minor","TX unfilled",Mo(i.left),2)+"</div>",Mo(i.filled)+" TX filled \xB7 "+Mo(i.left)+" TX unfilled","Three bids each take 5,000 TX at 0.050, 0.049 and 0.048 USTX per TX. "+(i.left?"The remaining 5,000 TX has no bid.":"Try 20,000 TX to see where bids run out.")+" Fees excluded. Proceeds are in USTX tokens."]}let t=Sh(e);return['<div class="guidePlot"><strong>'+t.at(-1)+" bps <small>latest impact</small></strong>"+rm(t)+"</div>","48h ago "+t[0]+" bps\u3000\xB7\u3000Peak "+Math.max(...t)+" bps","Impact fell from "+t[0]+" to "+t.at(-1)+" basis points versus a 1 SOL sale. Lower impact means less price lost to order size. Network fees are excluded."]}function bh(n){try{window.pwDemoMetrics?.(n)}catch{}}function Eo(n){if(document.querySelector("#pwGuide[open]"))return;let e=document.createElement("dialog");e.id="pwGuide",e.setAttribute("aria-labelledby","exampleTitle"),e.innerHTML=`<button class="dismiss" aria-label="Close demo">\xD7</button>
  <div class="guideVisual"><div class="guideStamp">Pro demo \xB7 Sample data</div>
   <div class="guideArt"></div><div class="guideCaption"></div></div>
  <div class="guideText">
   <div class="guideBrand"></div>
   <h2 tabindex="-1" id="exampleTitle"></h2><p class="guideHelp"></p>
   <div class="guideOptions" role="group" aria-label="Position size"></div>
   <p class="guideInsight" aria-live="polite" aria-atomic="true"></p>
   <div class="guideNav"><button class="guideBack">\u2190 Back</button><button class="guideNext"></button></div>
   <button class="spaceChoice">${mr} ${jl}</button>
   <small>${To}</small>
  </div>`,document.body.append(e);let t=l=>e.querySelector(l),i=[1,1,1],s=0,r=!1,o=()=>e.close();t(".dismiss").onclick=o,t(".spaceChoice").onclick=()=>{o(),n()},e.onclose=()=>e.remove();function a(){let l=bo[s];t(".guideBrand").textContent="0"+(s+1)+" / 03\u3000\xB7\u3000"+l.name,t("h2").textContent=l.title,t(".guideHelp").textContent=l.instruction;let c=t(".guideOptions");function h(u){i[s]=u;let[f,x,_]=om(s,u);t(".guideArt").innerHTML=f,t(".guideCaption").textContent=x,t(".guideInsight").textContent=_,Array.from(c.children).forEach((m,g)=>m.setAttribute("aria-pressed",String(u===g)))}c.replaceChildren(...l.sizes.map((u,f)=>{let x=document.createElement("button");return x.textContent=u,x.onclick=()=>h(f),x})),h(i[s]);let d=s===bo.length-1;t(".guideBack").textContent=s?"\u2190 Back":"Close demo",t(".guideBack").onclick=()=>{if(s===0)return o();s--,a()},t(".guideNext").textContent=d?"Replay demo \u21BB":bo[s+1].name+" \u2192",t(".guideNext").onclick=()=>{s=d?0:s+1,a()},e.open||e.showModal(),t("h2").focus({preventScroll:!0}),e.scrollTop=0,d&&!r&&(r=!0,bh("complete"))}a(),bh("start")}var am=function(n,e,t,i){if(t==="a"&&!i)throw new TypeError("Private accessor was defined without a getter");if(typeof e=="function"?n!==e||!i:!e.has(n))throw new TypeError("Cannot read private member from an object whose class did not declare it");return t==="m"?i:t==="a"?i.call(n):i?i.value:e.get(n)},lm=function(n,e,t,i,s){if(i==="m")throw new TypeError("Private method is not writable");if(i==="a"&&!s)throw new TypeError("Private accessor was defined without a setter");if(typeof e=="function"?n!==e||!s:!e.has(n))throw new TypeError("Cannot write private member to an object whose class did not declare it");return i==="a"?s.call(n,t):s?s.value=t:e.set(n,t),t},Ao,gr,Co=new Set;function cm(n){xr=void 0,Co.add(n)}function um(n){xr=void 0,Co.delete(n)}var ys={};function Ah(){if(gr||(gr=Object.freeze({register:Th,get:hm,on:dm}),typeof window>"u"))return gr;let n=Object.freeze({register:Th});try{window.addEventListener("wallet-standard:register-wallet",({detail:e})=>e(n))}catch(e){console.error(`wallet-standard:register-wallet event listener could not be added
`,e)}try{window.dispatchEvent(new ec(n))}catch(e){console.error(`wallet-standard:app-ready event could not be dispatched
`,e)}return gr}function Th(...n){return n=n.filter(e=>!Co.has(e)),n.length?(n.forEach(e=>cm(e)),ys.register?.forEach(e=>Eh(()=>e(...n))),function(){n.forEach(t=>um(t)),ys.unregister?.forEach(t=>Eh(()=>t(...n)))}):()=>{}}var xr;function hm(){return xr||(xr=[...Co]),xr}function dm(n,e){return ys[n]?.push(e)||(ys[n]=[e]),function(){ys[n]=ys[n]?.filter(i=>e!==i)}}function Eh(n){try{n()}catch(e){console.error(e)}}var ec=class extends Event{get detail(){return am(this,Ao,"f")}get type(){return"wallet-standard:app-ready"}constructor(e){super("wallet-standard:app-ready",{bubbles:!1,cancelable:!1,composed:!1}),Ao.set(this,void 0),lm(this,Ao,e,"f")}preventDefault(){throw new Error("preventDefault cannot be called")}stopImmediatePropagation(){throw new Error("stopImmediatePropagation cannot be called")}stopPropagation(){throw new Error("stopPropagation cannot be called")}};Ao=new WeakMap;function Ch(n,e,t){if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(n)||!/^[0-9a-f]{64}$/.test(e)||!Number.isSafeInteger(t)||t<=0)throw Error("Invalid sign-in fields");return new TextEncoder().encode(["poolwave.measuretwice.xyz wants you to sign in with your Solana account:",n,"","Start or resume your one 7-day Poolwave Pro trial. No transaction, fees or spending permission.","","URI: https://poolwave.measuretwice.xyz/","Version: 1","Chain ID: mainnet","Nonce: "+e,"Issued At: "+new Date(t).toISOString(),"Expiration Time: "+new Date(t+3e5).toISOString()].join(`
`))}var Rh=Ah();function fm(){let n=new Map;for(let e of Rh.get()){let t=e.features["standard:connect"],i=e.features["solana:signMessage"];!t||!i||n.set(e.name,async()=>{let{accounts:s}=await t.connect(),r=s.find(o=>o.chains.some(a=>a.startsWith("solana:"))&&o.features.includes("solana:signMessage"));if(!r)throw Error("account");return{address:r.address,async sign(o){let[a]=await i.signMessage({account:r,message:o});return a.signature}}})}for(let[e,t]of[["Phantom",window.phantom?.solana||window.solana?.isPhantom&&window.solana],["Solflare",window.solflare]])t?.connect&&t?.signMessage&&!n.has(e)&&n.set(e,async()=>({address:((await t.connect())?.publicKey||t.publicKey)?.toString(),async sign(r){let o=await t.signMessage(r,"utf8");return o.signature||o}}));return n}function Ph(n,e=!1){return new Promise(t=>{let i=document.createElement("dialog");i.id="walletTrial",i.setAttribute("aria-labelledby","trialTitle"),i.innerHTML=`<button class="passClose" aria-label="Close sign-in">\xD7</button>
   <small>PRO SPACE\u3000/\u30007 DAYS FREE</small>
   <h2 id="trialTitle">Sign in with Solana</h2>
   <p>Choose your wallet and sign a free message for <strong>poolwave.measuretwice.xyz</strong>. No transaction, fees or spending approval.</p>
   <div class="walletChoices"></div><p role="status"></p>
   <button class="demoInstead" hidden>Try the wallet-free demo instead</button>
   <small>One trial per wallet. Signing in again restores the original expiry. We store a hash of your public address separately from site analytics.</small>`,document.body.append(i);let s=i.querySelector(".demoInstead");s.onclick=()=>i.close("demo");let r=i.querySelector(".walletChoices"),o=i.querySelector("[role=status]"),a;try{a=window.pwSignInMetrics?.()}catch{}function l(f,x){try{a?.mark(f,x)}catch{}}let c=!1,h;function d(){if(c)return;let f=fm();s.hidden=!e||f.size>0,l(0,f.size?"none":"no_wallet"),r.replaceChildren(),o.textContent=f.size?"":"No wallet detected. Open Poolwave in the Phantom or Solflare app browser, or use a wallet extension.";for(let[x,_]of f){let m=document.createElement("button");m.type="button",m.className="bright",m.textContent="Continue with "+x,r.append(m),m.onclick=async()=>{if(!c){c=!0,l(1);for(let g of r.children)g.disabled=!0;try{o.textContent="Choose your Solana account in "+x+".";let{address:g,sign:b}=await _();if(!i.open)return;if(typeof g!="string"||_o.decode(g).length!==32)throw Error("account");l(2);let T={"X-Poolwave-Wallet":g},{nonce:M,issued:P}=await n("challenge",T);if(!i.open)return;o.textContent="Review the free sign-in message in your wallet.",l(3);let E=await b(Ch(g,M,P));if(!i.open)return;if(!(E instanceof Uint8Array)||E.length!==64)throw Error("signature");o.textContent="Checking your existing access\u2026",l(4),a&&(T["X-Poolwave-Flow"]=a.header),h=await n("trial",{...T,"X-Poolwave-Nonce":M,"X-Poolwave-Issued":String(P),"X-Poolwave-Signature":btoa(String.fromCharCode(...E))}),i.close()}catch(g){if(!i.open)return;let b=String(g?.code)==="4001"||g?.name==="UserRejectedRequestError";l(0,b?"rejected":"error"),o.textContent=g?.message==="409"?"This browser already has a pass or pending order. Keep your saved code and check your current access before switching wallets.":g?.message==="401"?"Sign-in expired or could not be verified. Allow first-party cookies and try again.":"Sign-in was cancelled or unavailable. Reconnect to try again."}finally{c=!1;for(let g of r.children)g.disabled=!1}}}}}let u=Rh.on("register",d);i.onclose=()=>{if(!h)try{a?.closed()}catch{}u(),i.remove(),t(i.returnValue==="demo"?"demo":h)},i.querySelector(".passClose").onclick=()=>i.close(),d(),i.showModal()})}var vs=function(n,e){let s=n,r=_r[e],o=null,a=0,l=null,c=[],h={},d=function(p,y){a=s*4+17,o=(function(C){let w=new Array(C);for(let A=0;A<C;A+=1){w[A]=new Array(C);for(let L=0;L<C;L+=1)w[A][L]=null}return w})(a),u(0,0),u(a-7,0),u(0,a-7),_(),x(),g(p,y),s>=7&&m(p),l==null&&(l=M(s,r,c)),b(l,y)},u=function(p,y){for(let C=-1;C<=7;C+=1)if(!(p+C<=-1||a<=p+C))for(let w=-1;w<=7;w+=1)y+w<=-1||a<=y+w||(0<=C&&C<=6&&(w==0||w==6)||0<=w&&w<=6&&(C==0||C==6)||2<=C&&C<=4&&2<=w&&w<=4?o[p+C][y+w]=!0:o[p+C][y+w]=!1)},f=function(){let p=0,y=0;for(let C=0;C<8;C+=1){d(!0,C);let w=Mi.getLostPoint(h);(C==0||p>w)&&(p=w,y=C)}return y},x=function(){for(let p=8;p<a-8;p+=1)o[p][6]==null&&(o[p][6]=p%2==0);for(let p=8;p<a-8;p+=1)o[6][p]==null&&(o[6][p]=p%2==0)},_=function(){let p=Mi.getPatternPosition(s);for(let y=0;y<p.length;y+=1)for(let C=0;C<p.length;C+=1){let w=p[y],A=p[C];if(o[w][A]==null)for(let L=-2;L<=2;L+=1)for(let N=-2;N<=2;N+=1)L==-2||L==2||N==-2||N==2||L==0&&N==0?o[w+L][A+N]=!0:o[w+L][A+N]=!1}},m=function(p){let y=Mi.getBCHTypeNumber(s);for(let C=0;C<18;C+=1){let w=!p&&(y>>C&1)==1;o[Math.floor(C/3)][C%3+a-8-3]=w}for(let C=0;C<18;C+=1){let w=!p&&(y>>C&1)==1;o[C%3+a-8-3][Math.floor(C/3)]=w}},g=function(p,y){let C=r<<3|y,w=Mi.getBCHTypeInfo(C);for(let A=0;A<15;A+=1){let L=!p&&(w>>A&1)==1;A<6?o[A][8]=L:A<8?o[A+1][8]=L:o[a-15+A][8]=L}for(let A=0;A<15;A+=1){let L=!p&&(w>>A&1)==1;A<8?o[8][a-A-1]=L:A<9?o[8][15-A-1+1]=L:o[8][15-A-1]=L}o[a-8][8]=!p},b=function(p,y){let C=-1,w=a-1,A=7,L=0,N=Mi.getMaskFunction(y);for(let I=a-1;I>0;I-=2)for(I==6&&(I-=1);;){for(let B=0;B<2;B+=1)if(o[w][I-B]==null){let V=!1;L<p.length&&(V=(p[L]>>>A&1)==1),N(w,I-B)&&(V=!V),o[w][I-B]=V,A-=1,A==-1&&(L+=1,A=7)}if(w+=C,w<0||a<=w){w-=C,C=-C;break}}},T=function(p,y){let C=0,w=0,A=0,L=new Array(y.length),N=new Array(y.length);for(let F=0;F<y.length;F+=1){let K=y[F].dataCount,W=y[F].totalCount-K;w=Math.max(w,K),A=Math.max(A,W),L[F]=new Array(K);for(let Ae=0;Ae<L[F].length;Ae+=1)L[F][Ae]=255&p.getBuffer()[Ae+C];C+=K;let $=Mi.getErrorCorrectPolynomial(W),ve=yr(L[F],$.getLength()-1).mod($);N[F]=new Array($.getLength()-1);for(let Ae=0;Ae<N[F].length;Ae+=1){let Z=Ae+ve.getLength()-N[F].length;N[F][Ae]=Z>=0?ve.getAt(Z):0}}let I=0;for(let F=0;F<y.length;F+=1)I+=y[F].totalCount;let B=new Array(I),V=0;for(let F=0;F<w;F+=1)for(let K=0;K<y.length;K+=1)F<L[K].length&&(B[V]=L[K][F],V+=1);for(let F=0;F<A;F+=1)for(let K=0;K<y.length;K+=1)F<N[K].length&&(B[V]=N[K][F],V+=1);return B},M=function(p,y,C){let w=Ih.getRSBlocks(p,y),A=Lh();for(let N=0;N<C.length;N+=1){let I=C[N];A.put(I.getMode(),4),A.put(I.getLength(),Mi.getLengthInBits(I.getMode(),p)),I.write(A)}let L=0;for(let N=0;N<w.length;N+=1)L+=w[N].dataCount;if(A.getLengthInBits()>L*8)throw"code length overflow. ("+A.getLengthInBits()+">"+L*8+")";for(A.getLengthInBits()+4<=L*8&&A.put(0,4);A.getLengthInBits()%8!=0;)A.putBit(!1);for(;!(A.getLengthInBits()>=L*8||(A.put(236,8),A.getLengthInBits()>=L*8));)A.put(17,8);return T(A,w)};h.addData=function(p,y){y=y||"Byte";let C=null;switch(y){case"Numeric":C=pm(p);break;case"Alphanumeric":C=mm(p);break;case"Byte":C=gm(p);break;case"Kanji":C=xm(p);break;default:throw"mode:"+y}c.push(C),l=null},h.isDark=function(p,y){if(p<0||a<=p||y<0||a<=y)throw p+","+y;return o[p][y]},h.getModuleCount=function(){return a},h.make=function(){if(s<1){let p=1;for(;p<40;p++){let y=Ih.getRSBlocks(p,r),C=Lh();for(let A=0;A<c.length;A++){let L=c[A];C.put(L.getMode(),4),C.put(L.getLength(),Mi.getLengthInBits(L.getMode(),p)),L.write(C)}let w=0;for(let A=0;A<y.length;A++)w+=y[A].dataCount;if(C.getLengthInBits()<=w*8)break}s=p}d(!1,f())},h.createTableTag=function(p,y){p=p||2,y=typeof y>"u"?p*4:y;let C="";C+='<table style="',C+=" border-width: 0px; border-style: none;",C+=" border-collapse: collapse;",C+=" padding: 0px; margin: "+y+"px;",C+='">',C+="<tbody>";for(let w=0;w<h.getModuleCount();w+=1){C+="<tr>";for(let A=0;A<h.getModuleCount();A+=1)C+='<td style="',C+=" border-width: 0px; border-style: none;",C+=" border-collapse: collapse;",C+=" padding: 0px; margin: 0px;",C+=" width: "+p+"px;",C+=" height: "+p+"px;",C+=" background-color: ",C+=h.isDark(w,A)?"#000000":"#ffffff",C+=";",C+='"/>';C+="</tr>"}return C+="</tbody>",C+="</table>",C},h.createSvgTag=function(p,y,C,w){let A={};typeof arguments[0]=="object"&&(A=arguments[0],p=A.cellSize,y=A.margin,C=A.alt,w=A.title),p=p||2,y=typeof y>"u"?p*4:y,C=typeof C=="string"?{text:C}:C||{},C.text=C.text||null,C.id=C.text?C.id||"qrcode-description":null,w=typeof w=="string"?{text:w}:w||{},w.text=w.text||null,w.id=w.text?w.id||"qrcode-title":null;let L=h.getModuleCount()*p+y*2,N,I,B,V,F="",K;for(K="l"+p+",0 0,"+p+" -"+p+",0 0,-"+p+"z ",F+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',F+=A.scalable?"":' width="'+L+'px" height="'+L+'px"',F+=' viewBox="0 0 '+L+" "+L+'" ',F+=' preserveAspectRatio="xMinYMin meet"',F+=w.text||C.text?' role="img" aria-labelledby="'+P([w.id,C.id].join(" ").trim())+'"':"",F+=">",F+=w.text?'<title id="'+P(w.id)+'">'+P(w.text)+"</title>":"",F+=C.text?'<description id="'+P(C.id)+'">'+P(C.text)+"</description>":"",F+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',F+='<path d="',B=0;B<h.getModuleCount();B+=1)for(V=B*p+y,N=0;N<h.getModuleCount();N+=1)h.isDark(B,N)&&(I=N*p+y,F+="M"+I+","+V+K);return F+='" stroke="transparent" fill="black"/>',F+="</svg>",F},h.createDataURL=function(p,y){p=p||2,y=typeof y>"u"?p*4:y;let C=h.getModuleCount()*p+y*2,w=y,A=C-y;return Sm(C,C,function(L,N){if(w<=L&&L<A&&w<=N&&N<A){let I=Math.floor((L-w)/p),B=Math.floor((N-w)/p);return h.isDark(B,I)?0:1}else return 1})},h.createImgTag=function(p,y,C){p=p||2,y=typeof y>"u"?p*4:y;let w=h.getModuleCount()*p+y*2,A="";return A+="<img",A+=' src="',A+=h.createDataURL(p,y),A+='"',A+=' width="',A+=w,A+='"',A+=' height="',A+=w,A+='"',C&&(A+=' alt="',A+=P(C),A+='"'),A+="/>",A};let P=function(p){let y="";for(let C=0;C<p.length;C+=1){let w=p.charAt(C);switch(w){case"<":y+="&lt;";break;case">":y+="&gt;";break;case"&":y+="&amp;";break;case'"':y+="&quot;";break;default:y+=w;break}}return y},E=function(p){p=typeof p>"u"?2:p;let C=h.getModuleCount()*1+p*2,w=p,A=C-p,L,N,I,B,V,F={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},K={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},W="";for(L=0;L<C;L+=2){for(I=Math.floor((L-w)/1),B=Math.floor((L+1-w)/1),N=0;N<C;N+=1)V="\u2588",w<=N&&N<A&&w<=L&&L<A&&h.isDark(I,Math.floor((N-w)/1))&&(V=" "),w<=N&&N<A&&w<=L+1&&L+1<A&&h.isDark(B,Math.floor((N-w)/1))?V+=" ":V+="\u2588",W+=p<1&&L+1>=A?K[V]:F[V];W+=`
`}return C%2&&p>0?W.substring(0,W.length-C-1)+Array(C+1).join("\u2580"):W.substring(0,W.length-1)};return h.createASCII=function(p,y){if(p=p||1,p<2)return E(y);p-=1,y=typeof y>"u"?p*2:y;let C=h.getModuleCount()*p+y*2,w=y,A=C-y,L,N,I,B,V=Array(p+1).join("\u2588\u2588"),F=Array(p+1).join("  "),K="",W="";for(L=0;L<C;L+=1){for(I=Math.floor((L-w)/p),W="",N=0;N<C;N+=1)B=1,w<=N&&N<A&&w<=L&&L<A&&h.isDark(I,Math.floor((N-w)/p))&&(B=0),W+=B?V:F;for(I=0;I<p;I+=1)K+=W+`
`}return K.substring(0,K.length-1)},h.renderTo2dContext=function(p,y){y=y||2;let C=h.getModuleCount();for(let w=0;w<C;w++)for(let A=0;A<C;A++)p.fillStyle=h.isDark(w,A)?"black":"white",p.fillRect(A*y,w*y,y,y)},h};vs.stringToBytes=function(n){let e=[];for(let t=0;t<n.length;t+=1){let i=n.charCodeAt(t);e.push(i&255)}return e};vs.createStringToBytes=function(n,e){let t=(function(){let s=ym(n),r=function(){let l=s.read();if(l==-1)throw"eof";return l},o=0,a={};for(;;){let l=s.read();if(l==-1)break;let c=r(),h=r(),d=r(),u=String.fromCharCode(l<<8|c),f=h<<8|d;a[u]=f,o+=1}if(o!=e)throw o+" != "+e;return a})(),i=63;return function(s){let r=[];for(let o=0;o<s.length;o+=1){let a=s.charCodeAt(o);if(a<128)r.push(a);else{let l=t[s.charAt(o)];typeof l=="number"?(l&255)==l?r.push(l):(r.push(l>>>8),r.push(l&255)):r.push(i)}}return r}};var zt={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},_r={L:1,M:0,Q:3,H:2},bi={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},Mi=(function(){let n=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,t=7973,i=21522,s={},r=function(o){let a=0;for(;o!=0;)a+=1,o>>>=1;return a};return s.getBCHTypeInfo=function(o){let a=o<<10;for(;r(a)-r(e)>=0;)a^=e<<r(a)-r(e);return(o<<10|a)^i},s.getBCHTypeNumber=function(o){let a=o<<12;for(;r(a)-r(t)>=0;)a^=t<<r(a)-r(t);return o<<12|a},s.getPatternPosition=function(o){return n[o-1]},s.getMaskFunction=function(o){switch(o){case bi.PATTERN000:return function(a,l){return(a+l)%2==0};case bi.PATTERN001:return function(a,l){return a%2==0};case bi.PATTERN010:return function(a,l){return l%3==0};case bi.PATTERN011:return function(a,l){return(a+l)%3==0};case bi.PATTERN100:return function(a,l){return(Math.floor(a/2)+Math.floor(l/3))%2==0};case bi.PATTERN101:return function(a,l){return a*l%2+a*l%3==0};case bi.PATTERN110:return function(a,l){return(a*l%2+a*l%3)%2==0};case bi.PATTERN111:return function(a,l){return(a*l%3+(a+l)%2)%2==0};default:throw"bad maskPattern:"+o}},s.getErrorCorrectPolynomial=function(o){let a=yr([1],0);for(let l=0;l<o;l+=1)a=a.multiply(yr([1,wi.gexp(l)],0));return a},s.getLengthInBits=function(o,a){if(1<=a&&a<10)switch(o){case zt.MODE_NUMBER:return 10;case zt.MODE_ALPHA_NUM:return 9;case zt.MODE_8BIT_BYTE:return 8;case zt.MODE_KANJI:return 8;default:throw"mode:"+o}else if(a<27)switch(o){case zt.MODE_NUMBER:return 12;case zt.MODE_ALPHA_NUM:return 11;case zt.MODE_8BIT_BYTE:return 16;case zt.MODE_KANJI:return 10;default:throw"mode:"+o}else if(a<41)switch(o){case zt.MODE_NUMBER:return 14;case zt.MODE_ALPHA_NUM:return 13;case zt.MODE_8BIT_BYTE:return 16;case zt.MODE_KANJI:return 12;default:throw"mode:"+o}else throw"type:"+a},s.getLostPoint=function(o){let a=o.getModuleCount(),l=0;for(let d=0;d<a;d+=1)for(let u=0;u<a;u+=1){let f=0,x=o.isDark(d,u);for(let _=-1;_<=1;_+=1)if(!(d+_<0||a<=d+_))for(let m=-1;m<=1;m+=1)u+m<0||a<=u+m||_==0&&m==0||x==o.isDark(d+_,u+m)&&(f+=1);f>5&&(l+=3+f-5)}for(let d=0;d<a-1;d+=1)for(let u=0;u<a-1;u+=1){let f=0;o.isDark(d,u)&&(f+=1),o.isDark(d+1,u)&&(f+=1),o.isDark(d,u+1)&&(f+=1),o.isDark(d+1,u+1)&&(f+=1),(f==0||f==4)&&(l+=3)}for(let d=0;d<a;d+=1)for(let u=0;u<a-6;u+=1)o.isDark(d,u)&&!o.isDark(d,u+1)&&o.isDark(d,u+2)&&o.isDark(d,u+3)&&o.isDark(d,u+4)&&!o.isDark(d,u+5)&&o.isDark(d,u+6)&&(l+=40);for(let d=0;d<a;d+=1)for(let u=0;u<a-6;u+=1)o.isDark(u,d)&&!o.isDark(u+1,d)&&o.isDark(u+2,d)&&o.isDark(u+3,d)&&o.isDark(u+4,d)&&!o.isDark(u+5,d)&&o.isDark(u+6,d)&&(l+=40);let c=0;for(let d=0;d<a;d+=1)for(let u=0;u<a;u+=1)o.isDark(u,d)&&(c+=1);let h=Math.abs(100*c/a/a-50)/5;return l+=h*10,l},s})(),wi=(function(){let n=new Array(256),e=new Array(256);for(let i=0;i<8;i+=1)n[i]=1<<i;for(let i=8;i<256;i+=1)n[i]=n[i-4]^n[i-5]^n[i-6]^n[i-8];for(let i=0;i<255;i+=1)e[n[i]]=i;let t={};return t.glog=function(i){if(i<1)throw"glog("+i+")";return e[i]},t.gexp=function(i){for(;i<0;)i+=255;for(;i>=256;)i-=255;return n[i]},t})(),yr=function(n,e){if(typeof n.length>"u")throw n.length+"/"+e;let t=(function(){let s=0;for(;s<n.length&&n[s]==0;)s+=1;let r=new Array(n.length-s+e);for(let o=0;o<n.length-s;o+=1)r[o]=n[o+s];return r})(),i={};return i.getAt=function(s){return t[s]},i.getLength=function(){return t.length},i.multiply=function(s){let r=new Array(i.getLength()+s.getLength()-1);for(let o=0;o<i.getLength();o+=1)for(let a=0;a<s.getLength();a+=1)r[o+a]^=wi.gexp(wi.glog(i.getAt(o))+wi.glog(s.getAt(a)));return yr(r,0)},i.mod=function(s){if(i.getLength()-s.getLength()<0)return i;let r=wi.glog(i.getAt(0))-wi.glog(s.getAt(0)),o=new Array(i.getLength());for(let a=0;a<i.getLength();a+=1)o[a]=i.getAt(a);for(let a=0;a<s.getLength();a+=1)o[a]^=wi.gexp(wi.glog(s.getAt(a))+r);return yr(o,0).mod(s)},i},Ih=(function(){let n=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e=function(s,r){let o={};return o.totalCount=s,o.dataCount=r,o},t={},i=function(s,r){switch(r){case _r.L:return n[(s-1)*4+0];case _r.M:return n[(s-1)*4+1];case _r.Q:return n[(s-1)*4+2];case _r.H:return n[(s-1)*4+3];default:return}};return t.getRSBlocks=function(s,r){let o=i(s,r);if(typeof o>"u")throw"bad rs block @ typeNumber:"+s+"/errorCorrectionLevel:"+r;let a=o.length/3,l=[];for(let c=0;c<a;c+=1){let h=o[c*3+0],d=o[c*3+1],u=o[c*3+2];for(let f=0;f<h;f+=1)l.push(e(d,u))}return l},t})(),Lh=function(){let n=[],e=0,t={};return t.getBuffer=function(){return n},t.getAt=function(i){let s=Math.floor(i/8);return(n[s]>>>7-i%8&1)==1},t.put=function(i,s){for(let r=0;r<s;r+=1)t.putBit((i>>>s-r-1&1)==1)},t.getLengthInBits=function(){return e},t.putBit=function(i){let s=Math.floor(e/8);n.length<=s&&n.push(0),i&&(n[s]|=128>>>e%8),e+=1},t},pm=function(n){let e=zt.MODE_NUMBER,t=n,i={};i.getMode=function(){return e},i.getLength=function(o){return t.length},i.write=function(o){let a=t,l=0;for(;l+2<a.length;)o.put(s(a.substring(l,l+3)),10),l+=3;l<a.length&&(a.length-l==1?o.put(s(a.substring(l,l+1)),4):a.length-l==2&&o.put(s(a.substring(l,l+2)),7))};let s=function(o){let a=0;for(let l=0;l<o.length;l+=1)a=a*10+r(o.charAt(l));return a},r=function(o){if("0"<=o&&o<="9")return o.charCodeAt(0)-48;throw"illegal char :"+o};return i},mm=function(n){let e=zt.MODE_ALPHA_NUM,t=n,i={};i.getMode=function(){return e},i.getLength=function(r){return t.length},i.write=function(r){let o=t,a=0;for(;a+1<o.length;)r.put(s(o.charAt(a))*45+s(o.charAt(a+1)),11),a+=2;a<o.length&&r.put(s(o.charAt(a)),6)};let s=function(r){if("0"<=r&&r<="9")return r.charCodeAt(0)-48;if("A"<=r&&r<="Z")return r.charCodeAt(0)-65+10;switch(r){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+r}};return i},gm=function(n){let e=zt.MODE_8BIT_BYTE,t=n,i=vs.stringToBytes(n),s={};return s.getMode=function(){return e},s.getLength=function(r){return i.length},s.write=function(r){for(let o=0;o<i.length;o+=1)r.put(i[o],8)},s},xm=function(n){let e=zt.MODE_KANJI,t=n,i=vs.stringToBytes;(function(o,a){let l=i(o);if(l.length!=2||(l[0]<<8|l[1])!=a)throw"sjis not supported."})("\u53CB",38726);let s=i(n),r={};return r.getMode=function(){return e},r.getLength=function(o){return~~(s.length/2)},r.write=function(o){let a=s,l=0;for(;l+1<a.length;){let c=(255&a[l])<<8|255&a[l+1];if(33088<=c&&c<=40956)c-=33088;else if(57408<=c&&c<=60351)c-=49472;else throw"illegal char at "+(l+1)+"/"+c;c=(c>>>8&255)*192+(c&255),o.put(c,13),l+=2}if(l<a.length)throw"illegal char at "+(l+1)},r},Dh=function(){let n=[],e={};return e.writeByte=function(t){n.push(t&255)},e.writeShort=function(t){e.writeByte(t),e.writeByte(t>>>8)},e.writeBytes=function(t,i,s){i=i||0,s=s||t.length;for(let r=0;r<s;r+=1)e.writeByte(t[r+i])},e.writeString=function(t){for(let i=0;i<t.length;i+=1)e.writeByte(t.charCodeAt(i))},e.toByteArray=function(){return n},e.toString=function(){let t="";t+="[";for(let i=0;i<n.length;i+=1)i>0&&(t+=","),t+=n[i];return t+="]",t},e},_m=function(){let n=0,e=0,t=0,i="",s={},r=function(a){i+=String.fromCharCode(o(a&63))},o=function(a){if(a<0)throw"n:"+a;if(a<26)return 65+a;if(a<52)return 97+(a-26);if(a<62)return 48+(a-52);if(a==62)return 43;if(a==63)return 47;throw"n:"+a};return s.writeByte=function(a){for(n=n<<8|a&255,e+=8,t+=1;e>=6;)r(n>>>e-6),e-=6},s.flush=function(){if(e>0&&(r(n<<6-e),n=0,e=0),t%3!=0){let a=3-t%3;for(let l=0;l<a;l+=1)i+="="}},s.toString=function(){return i},s},ym=function(n){let e=n,t=0,i=0,s=0,r={};r.read=function(){for(;s<8;){if(t>=e.length){if(s==0)return-1;throw"unexpected end of file./"+s}let l=e.charAt(t);if(t+=1,l=="=")return s=0,-1;if(l.match(/^\s$/))continue;i=i<<6|o(l.charCodeAt(0)),s+=6}let a=i>>>s-8&255;return s-=8,a};let o=function(a){if(65<=a&&a<=90)return a-65;if(97<=a&&a<=122)return a-97+26;if(48<=a&&a<=57)return a-48+52;if(a==43)return 62;if(a==47)return 63;throw"c:"+a};return r},vm=function(n,e){let t=n,i=e,s=new Array(n*e),r={};r.setPixel=function(c,h,d){s[h*t+c]=d},r.write=function(c){c.writeString("GIF87a"),c.writeShort(t),c.writeShort(i),c.writeByte(128),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(255),c.writeByte(255),c.writeByte(255),c.writeString(","),c.writeShort(0),c.writeShort(0),c.writeShort(t),c.writeShort(i),c.writeByte(0);let h=2,d=a(h);c.writeByte(h);let u=0;for(;d.length-u>255;)c.writeByte(255),c.writeBytes(d,u,255),u+=255;c.writeByte(d.length-u),c.writeBytes(d,u,d.length-u),c.writeByte(0),c.writeString(";")};let o=function(c){let h=c,d=0,u=0,f={};return f.write=function(x,_){if(x>>>_)throw"length over";for(;d+_>=8;)h.writeByte(255&(x<<d|u)),_-=8-d,x>>>=8-d,u=0,d=0;u=x<<d|u,d=d+_},f.flush=function(){d>0&&h.writeByte(u)},f},a=function(c){let h=1<<c,d=(1<<c)+1,u=c+1,f=l();for(let b=0;b<h;b+=1)f.add(String.fromCharCode(b));f.add(String.fromCharCode(h)),f.add(String.fromCharCode(d));let x=Dh(),_=o(x);_.write(h,u);let m=0,g=String.fromCharCode(s[m]);for(m+=1;m<s.length;){let b=String.fromCharCode(s[m]);m+=1,f.contains(g+b)?g=g+b:(_.write(f.indexOf(g),u),f.size()<4095&&(f.size()==1<<u&&(u+=1),f.add(g+b)),g=b)}return _.write(f.indexOf(g),u),_.write(d,u),_.flush(),x.toByteArray()},l=function(){let c={},h=0,d={};return d.add=function(u){if(d.contains(u))throw"dup key:"+u;c[u]=h,h+=1},d.size=function(){return h},d.indexOf=function(u){return c[u]},d.contains=function(u){return typeof c[u]<"u"},d};return r},Sm=function(n,e,t){let i=vm(n,e);for(let a=0;a<e;a+=1)for(let l=0;l<n;l+=1)i.setPixel(l,a,t(l,a));let s=Dh();i.write(s);let r=_m(),o=s.toByteArray();for(let a=0;a<o.length;a+=1)r.writeByte(o[a]);return r.flush(),"data:image/gif;base64,"+r},Nh=vs,Gv=vs.stringToBytes;var Ss=async(n,e={})=>{let t=["trial","order"].includes(n)&&window.pwChannel?.(),i=await fetch("/api/pro/"+n,{method:"POST",credentials:"same-origin",redirect:"error",headers:{"X-Poolwave-Pass":"1",...t?{"X-Poolwave-Channel":t}:{},...e},signal:AbortSignal.timeout(26e3)});if(!i.ok)throw Error(String(i.status));return i.json()},wt={},Uh,mt=()=>wt.until>Date.now();function vr(n){wt=n,clearTimeout(Uh);let e=()=>{if(!mt())return window.dispatchEvent(new Event("pw-expired"));Uh=setTimeout(e,Math.min(wt.until-Date.now()+30,36e5))};mt()&&e();let t=document.getElementById("proPlan");document.getElementById("spaceEntry").textContent=mt()?"Enter Pro Space":wt.trial||wt.paid?"Explore Pro":"Pro \xB7 7 days free",t.textContent=mt()&&!wt.paid?"Pro \xB7 "+Math.ceil((wt.until-Date.now())/864e5)+"d":"Pro plan"}var Sr=location.protocol==="file:"?Promise.resolve():Ss("status").then(vr).catch(()=>{});window.pwAccess={ready:Sr,active:mt};var qi=()=>!mt()&&!!(wt.trial||wt.paid),Oh=()=>mt()?"Enter Pro Space":qi()?"Choose a Pro pass":mr;async function tc(n,e){let t=await Ph(Ss,!!e);return t==="demo"?(e(),!1):t?(vr(t),t.started&&n("tier_trial"),!0):!1}var Fh=n=>new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",year:"numeric"});function Bh(n,e){let t=document.createElement("dialog");t.id="proPass",t.setAttribute("aria-labelledby","passTitle"),document.body.append(t);let i,s=!1;t.onclose=()=>{clearTimeout(i),t.remove()};function r(f){clearTimeout(i),t.innerHTML='<button class="passClose" aria-label="Close">\xD7</button><small>POOLWAVE\u3000/\u3000PRO SPACE</small><h2 id="passTitle"></h2>',t.querySelector("h2").textContent=f,t.querySelector("button").onclick=()=>t.close(),t.scrollTop=0}function o(f,x,_=t){let m=document.createElement(f);return m.textContent=x,_.append(m),m}function a(f,x,_=""){let m=o("button",f);return m.className=_,m.onclick=async()=>{if(!s){s=!0,m.disabled=!0;try{await x()}catch{let g=t.querySelector("[role=status]")||o("p","");g.textContent="Unable to check access. If you paid, keep your code and retry verification. Do not pay again."}finally{s=!1,m.disabled=!1}}},m}function l(){t.close(),e()}function c(){r("Restore your pass"),o("p","Enter the private access code from your Poolwave Pro file. Never enter a wallet key or recovery phrase.");let f=o("input","");f.type="password",f.autocomplete="off",f.placeholder="64-character Poolwave code",f.setAttribute("aria-label","Poolwave access code"),a("Restore access",async()=>{if(!/^[0-9a-f]{64}$/.test(f.value.trim())){x.textContent="Enter the 64-character code from your pass file.";return}try{vr(await Ss("restore",{"X-Poolwave-Code":f.value.trim()})),f.value="",u()}catch{x.textContent="Could not restore this code. Check it and try again."}},"bright");let x=o("p","");x.setAttribute("role","status"),a("Back to plans",u)}async function h(){let{key:f}=await Ss("code"),x=document.createElement("a");x.href=URL.createObjectURL(new Blob([`Poolwave Pro access code. Keep private.
`+f+`

Restore at https://poolwave.measuretwice.xyz/#pro
Select Restore access, then paste the 64-character code.
`],{type:"text/plain"})),x.download="Poolwave-Pro-access.txt",x.click(),setTimeout(()=>URL.revokeObjectURL(x.href),3e4)}function d(f,x=!1){let _={"X-Poolwave-Plan":String(f)};r(f===60?"One year \xB7 60 USDC":"30 days \xB7 8 USDC"),o("p","One payment on Solana mainnet. Network fees may apply. No auto-renewal. Any trial time remaining is added to the pass.");let m=o("p","");m.setAttribute("role","status");let g=o("div",""),b=0,T=!1;async function M(P=!1){if(!(!t.open||!g.isConnected||T)){T=!0,clearTimeout(i),m.textContent=P?"Checking Solana Pay availability\u2026":"Checking for a finalized transfer\u2026";try{let E=await Ss(P?"order":"check",_);if(!t.open||!g.isConnected)return;if(vr(E),E.paid>Date.now()&&!E.pending.includes(f)){r("Your Pro pass is active"),o("p","Access through "+Fh(E.paid)+". Keep your private code for other devices."),a("Enter Pro Space",l,"bright"),a("Save access code",h);return}if(E.uri&&P){wt.pending=[...new Set([...wt.pending||[],f])];let p=Nh(0,"M");p.addData(E.uri),p.make();let y=o("img","",g);y.alt="Solana Pay QR for "+f+" USDC",y.src=p.createDataURL(5,20);let C=o("a","Open Solana Pay \xB7 "+f+" USDC",g);C.href=E.uri,o("small","Confirm the amount, USDC and recipient in your wallet. Use this code only once. Do not send a manual transfer.",g),o("code",E.uri.slice(7).split("?")[0],g)}if(P&&E.wait){m.textContent="A recent check is still pending. Wait a few seconds and reopen the plan.";return}m.textContent="Awaiting finality. If you paid, do not pay again.",++b<15&&(i=setTimeout(()=>M(),12e3))}catch{g.replaceChildren(),m.textContent="Verification unavailable. If you paid, keep your code and recheck later. Do not pay again."}finally{T=!1}}}if(x)a("Check payment",()=>M(),"bright"),M();else{o("p","Save your private access code before paying. Anyone with this code can use the pass. You\u2019ll need it to recover access if you clear cookies or switch devices.");let P=a("1 \xB7 Save access code",async()=>{vr(await Ss("create")),await h(),E.disabled=!1}),E=a("2 \xB7 I saved my code. Show payment",async()=>{E.hidden=!0,P.hidden=!0,await M(!0),g.isConnected&&(g.children.length||(E.hidden=!1),a("Check payment",()=>M()))},"bright");E.disabled=!0}a("Back to plans",u)}function u(){let f=!mt()&&!qi();if(r(f?"Try Pro Space free":"Choose a Pro pass"),o("p",mt()?(wt.paid?"Paid access":"Trial")+" through "+Fh(wt.until)+".":wt.trial||wt.paid?"Your access has ended. Ocean remains free.":To+" One trial per wallet. Sign in again to resume."),f){let x=()=>Eo(()=>_.click()),_=a(mr,async()=>{await tc(n,x)&&(mt()?l():u())},"bright");a("Try the wallet-free demo",x)}wt.paid>Date.now()||(wt.pending?.length&&o("p","Already sent USDC? Check the previous payment below before opening another request."),o("p","Both passes include staking comparisons, TX sale modeling and SOL exit history. Signed reports and Membership are separate."),a("$5/month billed annually \xB7 60 USDC upfront",()=>{n("tier_year"),d(60)},f?"":"bright"),a("30 days \xB7 8 USDC",()=>{n("tier_month"),d(8)}),o("small","Solana Pay \xB7 One-time approval \xB7 No auto-renewal"));for(let x of wt.pending||[])a("Check previous "+x+" USDC payment",()=>d(x,!0));mt()&&a("Enter Pro Space",l),wt.known&&a("Save access code",h),a("Restore access",c)}u(),t.showModal()}var st=document.createElement("dialog");st.id="threshold";st.setAttribute("aria-labelledby","worldTitle");document.body.append(st);var kh="poolwave.pro.tour.v1",Ro=!1;try{Ro=localStorage.getItem(kh)==="seen"}catch{}function bm(){Ro=!0;try{localStorage.setItem(kh,"seen")}catch{}}var zh=[];function gt(n){location.protocol!=="file:"&&(window.poolwaveUsageReady?window.dispatchEvent(new CustomEvent("pw-pro",{detail:n})):zh.push(n))}window.addEventListener("pw-ready",()=>zh.splice(0).forEach(gt),{once:!0});var Mm=()=>document.body.dataset.paused==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches;function Gh(n,e){let t=!1;new IntersectionObserver(a=>{!t&&a[0].isIntersecting&&document.body.dataset.world==="reef"&&(t=!0,gt("pro_portal_view"))}).observe(n);let s=()=>document.body.dataset.world==="cosmos",r=()=>Bh(gt,async()=>{s()||await e(),["#staking","#tx","#change"].includes(location.hash)&&window.dispatchEvent(new Event("pw-deep"))});window.addEventListener("pw-plans",r),document.getElementById("proPlan").onclick=r;async function o(a=!1){if(await Sr,st.open||document.querySelector("#proPass[open]"))return;let l=s(),c=!a&&!mt()&&!qi();st.className=c?"proIntro":"tierPicker",st.innerHTML=c?wh():`
   <button class="dismiss" aria-label="Close">\xD7</button>
   <div class="kicker">POOLWAVE\u3000/\u3000${a?"MEMBERSHIP":"DISCOVERY"}</div>
   <h2 id="worldTitle" tabindex="-1">${a?"What does Membership add?":"Choose how you explore"}</h2>
   <p class="intro">Pro checks one position at a time. Members would flag which pools on your watchlist need a closer look.</p>
   <div class="tierGrid">
    <section class="sea">
     <div class="illustration"></div>
     <h3>Ocean</h3><small>Free \xB7 Live explorer</small>
     <b>Explore pools</b>
     <p>Read liquidity, volume and recent swaps on the bubble map. Compare pools and share a snapshot.</p>
     <button class="seaChoice">${l?"Return to":"Stay in"} Ocean</button>
    </section>
    <section class="spaceTier">
     <div class="illustration"></div>
     <h3>Pro Space</h3><small>${mt()?"Active":qi()?"Trial ended":"7 days free"} \xB7 No auto-renewal</small>
     <b>Research a position</b>
     <p>Compare staking liquidity, model a TX sale and see up to 48 hours of SOL exit history.</p>
     <div class="pwPrice"><strong>$5/month billed annually</strong><br>60 USDC upfront or 8 USDC for 30 days</div>
     ${!mt()&&!qi()?'<button class="tryDemo">'+Ql+"</button>":""}
     <button class="spaceChoice">${l?"Stay in Pro Space":Oh()}</button>
    </section>
    <section class="memberTier">
     <div class="illustration"></div>
     <h3>Members</h3><small>Proposed \xB7 $19/month</small>
     <b>Monitor five pools</b>
     <p>Rank five sample pools by exit score. Try the advisory poll and agent demo. Depth alerts are planned.</p>
     <button class="watchChoice">Try sample watchlist</button>
    </section>
   </div>
   <button class="pwPlans">Pro plans &amp; restore access \u2192</button>
   <small class="foot" role="status">One free trial per Solana wallet. Sign a message only. Membership is a sample preview. Signed reports are separate at 0.02\u20130.05 USDC each.</small>`,st.dataset.focus=a?"members":"pro",st.querySelector(".dismiss").onclick=()=>st.close(),st.onclose=()=>{location.hash==="#members"&&!document.querySelector("#observatory[open]")&&history.replaceState(history.state,"",location.pathname+location.search)},st.querySelector(".pwPlans").onclick=()=>{st.close(),r()};let h=()=>Eo(()=>st.querySelector(".spaceChoice").click()),d=st.querySelector(".tryDemo");d&&(d.onclick=h);let u=async f=>{if(f&&!mt()){if(qi()){st.close(),r();return}let x=st.querySelector(".spaceChoice");x.disabled=!0;try{if(!await tc(gt,h))return;if(!mt()){st.close(),r();return}}catch{st.querySelector(".foot").textContent="Sign-in unavailable. Retry with a Solana wallet.";return}finally{x.disabled=!1}if(!st.open)return}st.close(),location.hash==="#members"&&history.replaceState(history.state,"",location.pathname+location.search),l!==f&&await e(),["#staking","#tx","#change"].includes(location.hash)&&(f?window.dispatchEvent(new Event("pw-deep")):history.replaceState(history.state,"",location.pathname+location.search))};c||(st.querySelector(".seaChoice").onclick=()=>u(!1)),st.querySelector(".spaceChoice").onclick=()=>u(!0),c||(st.querySelector(".watchChoice").onclick=()=>{st.close(),gt("tier_preview"),l&&gt("tier_pro_preview"),history.replaceState(history.state,"","#members"),window.dispatchEvent(new Event("pw-watchlist"))}),st.showModal(),st.querySelector("h2").focus({preventScroll:!0}),st.scrollTop=0,c||gt("pro_comparison_view"),a&&(gt("tier_members"),l&&gt("tier_pro_members"))}return window.addEventListener("pw-pro-gate",()=>o()),window.addEventListener("pw-tiers",()=>o(!0)),document.getElementById("spaceEntry").onclick=()=>{gt("pro_portal_open"),o()},n.onclick=()=>{if(s())return e();gt("pro_portal_open"),Ro&&mt()?e():o()},a=>{a?(gt("pro_enter"),gt("tier_active"),gt("tier_enter"),Ro?gt("pro_return"):bm(),window.dispatchEvent(new Event("pw-arrival"))):t||(t=!0,gt("pro_portal_view"))}}function Vh(n,e){if(!Mm())for(let t of[...document.querySelectorAll(".node")].slice(0,5)){let i=t.getBoundingClientRect(),s=document.createElement("i");s.className="traveler";let r=Math.min(86,i.width*.65);Object.assign(s.style,{width:r+"px",height:r+"px",left:i.left+(i.width-r)/2+"px",top:i.top+(i.height-r)/2+"px"}),n.append(s);let o=innerWidth/2-i.left-i.width/2,a=innerHeight/2-i.top-i.height/2,l="radial-gradient(circle at 30% 20%,white,transparent 15%,#4afaff40 60%,#9dfff8)",c="radial-gradient(circle at 25% 20%,#9afaff,#544fe8 35%,#17053b 80%)";s.style.background=e?l:c,e||s.classList.add("withRing"),s.animate([{opacity:0},{opacity:1,offset:.2},{transform:"translate("+o*.46+"px,"+a*.46+"px) scale(.7)",offset:.62},{transform:"translate("+o+"px,"+a+"px) scale(.08)",opacity:0}],{duration:1250,fill:"both"}),setTimeout(()=>{s.style.background=e?c:l,s.classList.toggle("withRing",e)},560)}}function Hh(n,e,t,i){let r=(e[t]===i?e.slice(Math.max(0,t-6),t+1):[]).map(o=>({time:Date.parse(o.at),pools:new Map(o.data.map(({attributes:a})=>[a.address,Number(a.reserve_in_usd)]))}));for(let o of n)o.ring=Array(6).fill(null),r.slice(1).forEach((a,l)=>{let c=r[l],h=c.pools.get(o.id),d=a.pools.get(o.id);a.time>c.time&&a.time-c.time<=9e4&&h>0&&d>0&&Number.isFinite(h+d+d/h)&&(o.ring[7-r.length+l]={from:c.time,to:a.time,change:(d-h)/h})})}function Yi(n){if(!n)return"No comparison";let e=n.change*100;return e===0?"Unchanged":(e>0?"Up ":"Down ")+(Math.abs(e)<.01?"<0.01":Math.abs(e).toFixed(2))+"%"}function $i(n){return'<svg aria-hidden="true" class="historyRing" viewBox="-90 -90 180 180" fill="none" stroke-width="2.6"><g transform="rotate(-16)"><path d="M-85 0 A85 22 0 1 0 85 0" stroke="#1c1835" stroke-width="4" opacity=".5"/>'+n.map((t,i)=>{let s=t?t.change>0?"#45ffcc":t.change<0?"#ff779d":"#ffdf86":"#b6c9e4",r=-85+i*170/6+1,o=r+170/6-2,a=l=>22*Math.sqrt(1-(l/85)**2);return'<path d="M'+r+" "+a(r)+" A85 22 0 0 0 "+o+" "+a(o)+'" stroke="'+s+'" '+(t?"":'stroke-dasharray="3 4" opacity=".65"')+"/>"}).join("")+"</g></svg>"}function Wh(n){let e=[3,-2,0,null,-1,4].map(s=>s===null?null:{change:s/100}),t=s=>new Date(s).toISOString().slice(11,19),i=n.map(s=>"<li>"+(s?t(s.from)+" \u2192 "+t(s.to)+" \xB7 "+Yi(s):"No comparison")+"</li>").join("");return'<p>Read the front of the ring from left to right. Each segment compares two consecutive readings of the same pool in this tab. The newest is on the right.</p><div class="ringSample">'+$i(e)+"</div><strong>Color example \xB7 illustrative only</strong><p>Mint \u2191 rising \xB7 Rose \u2193 falling \xB7 Gold = unchanged \xB7 Dashes indicate missing data or more than 90 seconds between readings.</p><strong>Selected pool \xB7 UTC</strong><ol>"+i+"</ol><p>USD reserves can change with token prices. This is not a measure of executable exit depth. Refreshes may reuse provider data.</p>"}var wm="https://stakelens-billing.onrender.com/research/v1/public/liquidity-history",br={"58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2":"raydium",Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE:"orca"},nc=n=>Object.hasOwn(br,n),Xh=18e5;function qh(n,e=Date.now()){if(n?.version!=="stakelens-public-liquidity-history-v1"||n.market!=="SOL/USDC"||n.observedOnly!==!0||JSON.stringify(n.sizesSol)!=="[10,50,100]"||!Array.isArray(n.points)||n.points.length>673||!["recent","stale","unavailable"].includes(n.freshness)||!["available","unavailable"].includes(n.collectorStatus))throw Error("Invalid history");let t=new Map;for(let i of n.points){let s=Date.parse(i.at),r=Math.floor(s/Xh);if(!Number.isFinite(s)||s>e+3e4||t.has(r))throw Error("Invalid observation");for(let o of Object.values(br)){let a=i.impactBps?.[o];if(!Array.isArray(a)||a.length!==3||a.some(l=>!Number.isFinite(l)||l<-1e4||l>=1e4))throw Error("Invalid impact")}t.set(r,{time:s,impact:i.impactBps})}return t}function Tm(n,e,t=Date.now()){let i=br[e];if(!i)return null;let s=qh(n,t),r=Math.floor(t/Xh),o=[...s.values()].sort((u,f)=>f.time-u.time)[0],a=Array.from({length:6},(u,f)=>{let x=r-6+f,_=s.get(x-1),m=s.get(x);return _&&m?{from:_.time,to:m.time,change:(_.impact[i][1]-m.impact[i][1])/1e4}:null}),l=[...s].filter(([u])=>u>=r-96&&u<r),c=0,h=0;for(let u=r-96;u<r;u++)c=s.has(u)?0:c+1,h=Math.max(c,h);let d=[10,50,100].map((u,f)=>{let x=l.map(([,m])=>m.impact[i][f]).sort((m,g)=>m-g),_=Math.floor(x.length/2);return{size:u,latest:o?.impact[i][f],median:x.length?(x[_]+x[Math.floor((x.length-1)/2)])/2:null,worst:x.at(-1)}});return{ring:a,metrics:d,latest:o?.time,stale:!o||t-o.time>90*6e4,covered:l.length,longest:h*30}}function Yh(n,e=()=>{}){let t,i,s=!1,r=null,o=0,a,l=T=>n.querySelector("#"+T),c=l("changeResearch"),h=l("changeSize"),d=l("changeBuy");function u(){c.hidden=n.hidden||t!=="SOL"||!nc(i?.id);let T=l("watchGuide");if(T?.removeAttribute("href"),c.hidden&&l("positionWatch")&&(l("positionWatch").open=!1),d.removeAttribute("href"),c.hidden||!["10","50","100"].includes(h.value))return;T&&(T.href="https://github.com/ER28-BIT/stakelens-mcp/blob/main/examples/watch.md#"+h.value+"-sol",T.textContent="Set up "+h.value+" SOL monitoring \u2197",l("watchScope").textContent="Check "+h.value+" SOL on Raydium and Orca every 30 minutes. Review the optional 0.05 USDC report when modeled impact moves by 5 bps or more.");let M=new URLSearchParams({product:"change",sizeSol:h.value});!navigator.globalPrivacyControl&&navigator.doNotTrack!=="1"&&M.set("source",window.pwChannel?.()||"poolwave_pro"),d.href="https://stakelens-billing.onrender.com/checkout#"+M}h.onchange=u,d.onclick=()=>window.dispatchEvent(new CustomEvent("pw-pro",{detail:"pro_checkout"}));let f=l("historyPosition"),x=document.getElementById("positionRange");f&&(f.onclick=()=>{!x||!x.getClientRects().length||(x.focus({preventScroll:!0}),x.scrollIntoView({block:"center"}))});let _=T=>Number.isFinite(T)?T.toFixed(2):"\u2014",m=T=>new Date(T).toISOString().slice(0,16).replace("T"," ")+" UTC";function g(){let T=document.body.dataset.world==="cosmos";if(n.hidden=!T||s||!i,u(),e(null),n.hidden)return;let M=br[i.id],P=l("executionHistoryStatus");if(l("executionHistoryData").hidden=!0,!M){P.textContent="Historical execution data currently covers two SOL/USDC pools on Raydium and Orca.";return}if(!r){P.textContent=a?"Loading validated observations\u2026":"Historical observations unavailable. Try again shortly.";return}let E=Tm(r,i.id);P.textContent=E.latest?(E.stale?"Historical \xB7 stale \xB7 ":"Latest validated observation \xB7 ")+m(E.latest)+(r.collectorStatus==="unavailable"?" \xB7 collector unavailable":""):"No observations yet.",l("executionHistoryData").hidden=!1,f&&(f.hidden=!x||document.getElementById("positionLab").hidden),l("executionHistoryRing").innerHTML=$i(E.ring),l("executionHistoryCoverage").textContent=E.covered+" / 96 completed half-hour buckets \xB7 longest missing stretch "+E.longest+" min",l("executionHistoryRows").replaceChildren(...E.metrics.map(p=>{let y=document.createElement("tr");for(let C of[p.size+" SOL",_(p.latest),_(p.median),_(p.worst)]){let w=document.createElement("td");w.textContent=C,y.append(w)}return y})),l("executionHistoryNote").textContent="50 SOL size-impact ring \xB7 six completed half-hour comparisons; mint = improved, rose = worsened, gold = unchanged, dashes = missing. Median and worst use observed completed buckets in the last 48h. Size impact relative to 1 SOL; modeled pool output, excluding routing and network fees.",e(E.stale?null:E.ring)}async function b(){if(document.body.dataset.world!=="cosmos"||s||!br[i?.id]||document.hidden){g();return}!a&&Date.now()-o>6e4&&(o=Date.now(),a=(async()=>{try{let T=await fetch(wm,{credentials:"omit",signal:AbortSignal.timeout(9e3)});if(!T.ok)throw Error("Unavailable");let M=await T.json();qh(M),r=M}catch{r=null}finally{a=null,g()}})()),g()}return new MutationObserver(b).observe(document.body,{attributes:!0,attributeFilter:["data-world"]}),document.addEventListener("visibilitychange",b),setInterval(b,6e4),(T,{replay:M=!1,symbol:P}={})=>{t=P,i=T,s=M,b()}}function $h(n){let e={value:0};return n.onBeforeCompile=t=>{t.uniforms.flowTime=e,t.fragmentShader=`uniform float flowTime;
`+t.fragmentShader.replace("vec4 matcapColor = texture2D( matcap, uv );",`vec2 p=2.0*uv-1.0;
    float depth=sqrt(max(0.,1.-dot(p,p)));
    float t=flowTime;
    float a=depth*depth*(0.48*sin(t+3.*depth)+0.17*sin(6.*p.y+2.*t));
    vec2 v=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    float stream=sin(10.*v.x+4.*sin(5.*v.y+t)+depth*11.-2.*t);
    float ribbon=sin(13.*v.y+2.*stream+5.*v.x+t);
    vec2 flow=v+0.038*depth*vec2(stream,ribbon);
    vec4 matcapColor=mix(texture2D(matcap,uv),texture2D(matcap,0.5+0.5*flow),
       0.87*smoothstep(0.15,0.75,depth));
    matcapColor.rgb+=vec3(.13,.31,.36)*pow(0.5+0.5*ribbon,9.)*depth*depth;`)},e}function Jh(n,e,t,i,s){n.save(),n.translate(e,t),n.scale(i,i),n.globalCompositeOperation="screen";for(let r=0;r<7;r++){n.beginPath();for(let o=0;o<=36;o++){let a=o/36,l=s*(r%2?1:-.67)+r*2.4+a*4.7,c=.1+.74*a+.07*Math.sin(s*2+a*8+r);n.lineTo(c*Math.cos(l),c*Math.sin(l)*.84)}n.strokeStyle=r%2?"#b5ffff50":"#ffffff36",n.lineWidth=.009+.006*Math.cos(s+r),n.stroke()}n.restore()}function Zh(n,e,t,i,s,r){n.save(),n.translate(e,t),n.scale(i,i);let o=Math.PI*2,a=n.createRadialGradient(-.12,-.16,.05,0,0,1);for(let[_,m]of[[0,"#d7ffff04"],[.53,"#76e7ff0b"],[.78,r+"24"],[.89,"#1b648b48"],[.96,"#b7ffffb9"],[1,"#faffff"]])a.addColorStop(_,m);n.fillStyle=a,n.beginPath(),n.arc(0,0,1,0,o),n.fill(),n.save(),n.beginPath(),n.arc(0,0,.985,0,o),n.clip();let l=n.createLinearGradient(-.7,-.9,.65,.8);for(let[_,m]of[[0,"#f1ffff8c"],[.19,"#a0ffff24"],[.43,"#91ecff00"],[.68,"#81eaff00"],[.88,"#c4b7ff36"],[1,"#d8ffffb2"]])l.addColorStop(_,m);n.fillStyle=l,n.fillRect(-1,-1,2,2),n.globalCompositeOperation="screen",n.lineCap="round";let c=n.createLinearGradient(-.85,-.7,.32,-.95);c.addColorStop(0,"#b4f9ff00"),c.addColorStop(.27,"#e8ffffef"),c.addColorStop(.56,"white"),c.addColorStop(1,"#e6fffe00"),n.strokeStyle=c,n.lineWidth=.083,n.beginPath(),n.arc(0,0,.81,3.62,5.06),n.stroke(),n.strokeStyle="#ffffffb8",n.lineWidth=.027,n.beginPath(),n.arc(0,0,.9,3.77,4.55),n.stroke();let h=n.createLinearGradient(-.12,.92,.89,.18);h.addColorStop(0,"#d9ffff00"),h.addColorStop(.4,"#d9ffffd0"),h.addColorStop(.72,"#ffc4f1b0"),h.addColorStop(1,"#ffeeb800"),n.strokeStyle=h,n.lineWidth=.052,n.beginPath(),n.arc(0,0,.88,.19,1.67),n.stroke();let d=-.52+.025*Math.sin(s*.8),u=-.66,f=n.createRadialGradient(d,u,0,d,u,.24);f.addColorStop(0,"white"),f.addColorStop(.25,"#f1ffffbf"),f.addColorStop(1,"#c4ffff00"),n.fillStyle=f,n.fillRect(d-.25,u-.25,.5,.5),n.fillStyle="#ffffffed",n.beginPath(),n.ellipse(d,u,.115,.04,-.65,0,o),n.fill(),n.beginPath(),n.arc(-.77,-.32,.036,0,o),n.fill(),n.fillStyle="#ffffff9a",n.beginPath(),n.ellipse(.61,.57,.089,.029,-.65,0,o),n.fill(),n.restore(),n.globalCompositeOperation="screen",n.lineCap="round";let x=["#fbc6ff","#80f5ff","#ffffe2",r,"#c8cfff"];for(let _=0;_<x.length;_++){let m=_*o/x.length+s*.065;n.strokeStyle=x[_],n.globalAlpha=.82,n.lineWidth=.029,n.beginPath(),n.arc(0,0,.965,m,m+.86),n.stroke()}n.globalAlpha=.78,n.strokeStyle="#e9ffff",n.lineWidth=.012,n.beginPath(),n.arc(0,0,.993,0,o),n.stroke();for(let _=0;_<12;_++){let m=.4+_*.122+.025*Math.sin(s+_),g=.79+.055*Math.cos(_*7+s),b=g*Math.cos(m),T=g*Math.sin(m),M=.018+.024*(.5+.5*Math.sin(_*9));n.globalAlpha=.58,n.strokeStyle="#e0ffff",n.lineWidth=.009,n.beginPath(),n.arc(b,T,M,0,o),n.stroke(),n.globalAlpha=.88,n.fillStyle="#ffffff",n.beginPath(),n.arc(b-M*.34,T-M*.4,M*.25,0,o),n.fill()}n.restore()}var ic=2*Math.PI;function Kh(n){let e=n.firstChild,t=document.createElement("canvas");t.width=t.height=300;let i=t.getContext("2d");n.append(t);let s=-1,r=-10,o;return(a,l,c=!1)=>{if(c&&(r=a),!e.complete||!e.naturalWidth||o===l&&a-s<1/30)return;s=a,o=l,i.clearRect(0,0,300,300);let h=a-r,d=h<1.5?Math.sin(h*Math.PI/1.5)**2:0,[u,f]=l?[231,126]:[240,146],x=new Path2D;x.moveTo(u-3,f-7),x.lineTo(289,f-56),x.lineTo(300,f-56),x.lineTo(300,f+20),x.lineTo(u-3,f+20),x.closePath(),i.save();let _=new Path2D(x);_.rect(0,0,300,300),i.clip(_,"evenodd");let m=l?87:70;for(let T=0;T<m;T+=2){let M=(1-T/m)**2*(8+7*d)*Math.sin(a*3.5+T*.054);i.drawImage(e,T,0,2,300,T,M,2,300)}i.drawImage(e,m,0,300-m,300,m,0,300-m,300),i.restore(),i.save(),i.translate(u,f),i.rotate(.075*Math.sin(a*2.7)-d*(.29+.26*Math.sin(h*13))),i.translate(-u,-f),i.clip(x),i.drawImage(e,0,0),i.restore();let g=a%8.3,b=Math.max(0,...[1.7,5.9,6.23].map(T=>1-Math.abs(g-T)/.125));if(b>0)for(let[T,M,P,E]of l?[[181,84,11,11],[217,81,4,8]]:[[188,96,11,11],[229,94,5,9]]){i.save(),i.beginPath(),i.ellipse(T,M,P,E,0,0,ic),i.clip();let p=M-E+2*E*b;i.fillStyle="#e8e4dd",i.fillRect(T-P,M-E,2*P,2*E*b),i.beginPath(),i.moveTo(T-P,p-4),i.quadraticCurveTo(T,p+1,T+P,p-4),i.strokeStyle="#241e27",i.lineWidth=2.5,i.stroke(),i.restore()}}}function Em(n,e){let t=Math.sin(e*1.27);n.fillStyle="#023f5f",n.strokeStyle="#053754",n.beginPath(),n.moveTo(-16,1),n.quadraticCurveTo(-48,8,-81,5+6*Math.cos(e)),n.lineWidth=1.8,n.stroke();for(let i of[-1,1]){n.save(),n.scale(1,i);let s=23+t*16;n.beginPath(),n.moveTo(29,0),n.bezierCurveTo(21,8,5,s-5,-23,s),n.bezierCurveTo(-9,s*.6,-30,4,-31,0),n.fill(),n.restore()}n.beginPath(),n.ellipse(0,0,26,6,0,0,ic),n.fill()}function Am(n,e){let t=Math.cos(e*2.9),i=17+2*t;n.strokeStyle="#affaef",n.lineWidth=1.2;for(let r=-3;r<=3;r++){n.beginPath();for(let o=0;o<=32;o++){let a=o/32;n.lineTo(r*i*.22+Math.sin(a*9-e*3+r)*a*5+6*a*a,a*(37+11*Math.cos(r*2)))}n.stroke()}let s=n.createRadialGradient(0,-9,1,0,0,24);s.addColorStop(0,"#ffe2fe"),s.addColorStop(.58,"#aa98ff88"),s.addColorStop(1,"#56edff"),n.fillStyle=s,n.beginPath(),n.ellipse(0,0,i,17-2*t,0,Math.PI,ic),n.quadraticCurveTo(0,5,-i,0),n.fill(),n.stroke()}function jh(n,e,t,i){n.save();for(let s=0;s<5;s++){let r=e*(.28+s*.15)+30*Math.sin(i*.22+s),o=n.createLinearGradient(r,0,r,t*.75);o.addColorStop(0,"#ceffff19"),o.addColorStop(1,"#91eeff00"),n.fillStyle=o,n.beginPath(),n.moveTo(r,0),n.lineTo(r+e*.022,0),n.lineTo(r-e*.1,t*.75),n.lineTo(r-e*.27,t*.75),n.fill()}n.save(),n.translate((i*17+e*.46)%(e+200)-90,t*.229+18*Math.cos(.36*i)),n.scale(e<600?.65:1.12,.54),n.rotate(-.13),n.globalAlpha=.52,Em(n,i),n.restore();for(let s=0;s<3;s++){let r=t+65-(i*(7+s*2)+(t+140)*[.37,.54,.19][s])%(t+140);n.save(),n.translate(e*[.082,.62,.133][s]+14*Math.sin(i*.46+s),r+3*Math.sin(i*2.9+s));let o=[.93,.54,.65][s];n.scale(o,o),n.globalAlpha=.7-s*.1,Am(n,i+s),n.restore()}n.restore()}var Cm=document.getElementById("space"),Lo=document.createElement("div");Lo.id="voyage";Lo.innerHTML=`
 <button id="penguin" aria-label="Ask Salo about the selected sphere" aria-expanded="false" aria-controls="insight"><img alt=""></button>
 <button id="portal"></button>
 <div id="insight" role="status" hidden></div>`;Cm.append(Lo);var[Un,rc,Ti]=Lo.children,oc=Kh(Un),ac=0,Rm=matchMedia("(prefers-reduced-motion: reduce)"),Po=()=>Rm.matches||document.body.dataset.paused==="true",vt=!1,Ji,Qh,Mr=!1;function bs(){clearTimeout(Qh),Ti.hidden=!0,Un.setAttribute("aria-expanded","false")}function ed(n){bs();let e=Ji;if(!e)return;let t=e.dex==="TX DEX",i=document.createElement("b");i.textContent=t?e.name+" USTX":e.dex+" \xB7 "+e.name;let s=t?e.liq.toLocaleString("en-US",{maximumFractionDigits:6})+" TX displayed at this level.":e.swaps.toLocaleString("en-US")+" swaps over 5 minutes at observation.",r=t?"Larger orders may span several prices.":e.activity?"In Activity view, size tracks swaps. Switch to Liquidity to compare reserves.":"Size tracks pool reserves. Check exit cost for your position.";if(Ti.replaceChildren(i,document.createTextNode(s+(n?"":" "+r)+(vt&&e.ring?" Reserves \xB7 "+Yi(e.ring[5]):""))),!n&&nc(e.id)){let o=document.createElement("div");o.textContent=vt?"See Execution history in live mode to compare 10, 50 and 100 SOL.":"Try Pro for seven days to explore 48-hour exit history.",o.style.color="#8affea",Ti.append(o)}Ti.dataset.brief=String(n),n&&(Ti.textContent=t?s:e.dex+" \xB7 "+e.swaps.toLocaleString("en-US")+" swaps / 5m"),Ti.hidden=!1,Un.setAttribute("aria-expanded","true"),Qh=setTimeout(bs,n?3200:9500),Po()||oc(ac,vt,!0),Po()||Un.animate([{transform:"translateY(0)"},{transform:"translateY(-11px) rotate(6deg)",offset:.44},{transform:"translateY(0)"}],{duration:610})}function td(n){(n?.id!==Ji?.id||n?.activity!==Ji?.activity||n?.swaps!==Ji?.swaps||n?.liq!==Ji?.liq)&&bs(),Ji=n,Un.disabled=!n}function Do(){ed(!0)}function nd(){!Un.disabled&&!Po()&&oc(ac,vt,!0)}Un.addEventListener("pointerenter",n=>{n.pointerType==="mouse"&&nd()});Un.addEventListener("focus",nd);Un.onclick=()=>Ti.hidden||Ti.dataset.brief==="true"?ed(!1):bs();document.addEventListener("keydown",n=>{n.key==="Escape"&&bs()});function lc(n){return window.localAssets?.[n]??n}function Ms(n){vt=n,document.body.dataset.world=vt?"cosmos":"reef",rc.textContent=vt?"Back to Ocean":"Enter Pro Space",rc.title=vt?"Return to the ocean":"Explore the space theme",Un.firstChild.src=lc(vt?"surfer.webp":"king.webp")}Ms(!1);Sr.then(()=>{try{mt()&&localStorage.getItem("poolwave.world")==="cosmos"&&!vt&&!Mr&&(Ms(!0),gt("pro_enter"),gt("pro_return"),gt("tier_active"))}catch{}});window.addEventListener("pw-expired",()=>{vt&&Ms(!1)});for(let n of["reef","cosmos","king","surfer"])new Image().src=lc(n+".webp");var Pm=Gh(rc,Im,()=>Ji);async function Im(){if(Mr||!vt&&!mt())return;Mr=!0,bs();let n=!vt,e=document.createElement("div");try{if(!Po()){e.id="passage",e.setAttribute("aria-hidden","true"),e.innerHTML='<div class="tunnel"><div class="arch"><div class="leaf"></div></div><div class="ripple"></div></div>';let[t]=e.children,i=t.firstChild;i.style.backgroundImage='url("'+lc(n?"cosmos.webp":"reef.webp")+'")';for(let r=0;r<54;r++){let o=document.createElement("i"),a=r*2.4;o.style.cssText="left:"+(50+Math.cos(a)*(62+r%9*8))+"%;top:"+(53+Math.sin(a)*(42+r%7*8))+"%;animation-delay:-"+r%11/10+"s",t.append(o)}document.body.append(e),Vh(e,n),await t.animate([{transform:"scale(.38)",opacity:0},{transform:"scale(.94)",opacity:1,offset:.23},{transform:"scale(1.05)",opacity:1,offset:.62,easing:"cubic-bezier(.7,0,.94,.65)"},{transform:"scale("+Math.max(8,innerWidth/i.offsetWidth*1.6,innerHeight/i.offsetHeight*1.6)+")",opacity:1}],{duration:1640,fill:"forwards"}).finished}Ms(n),e.isConnected&&await e.animate([{opacity:1},{opacity:0}],{duration:360,fill:"forwards"}).finished}finally{e.remove(),Pm(vt),Mr=!1;try{localStorage.setItem("poolwave.world",document.body.dataset.world)}catch{}}}var Io=Math.PI*2;function Lm(n,e,t,i,s){n.save(),n.translate(e,t),n.rotate(.09*Math.cos(s*2)),n.scale(i,i);let r=Math.sin(s*12);n.fillStyle="#ff9d4b",n.beginPath(),n.moveTo(-5,0),n.lineTo(-13+3*r,-5),n.quadraticCurveTo(-10,0,-13+3*r,5),n.fill();let o=n.createLinearGradient(0,-4,0,4);o.addColorStop(0,"#0b587d"),o.addColorStop(.46,"#66fff9"),o.addColorStop(1,"#ffcd7f"),n.fillStyle=o,n.beginPath(),n.ellipse(0,0,8,3.6,0,0,Io),n.fill(),n.fillStyle="#07243b",n.beginPath(),n.arc(5,-.7,.95,0,Io),n.fill(),n.restore()}function Dm(n,e,t,i){jh(n,e,t,i);for(let s=0;s<2;s++){n.globalAlpha=s?.89:.51;for(let r=0;r<7;r++){let o=i+r*2.4+s,a=(i*(s?31:18)+e*(s?.72:.32)+r*19)%(e+180)-90,l=t*(s?.82:.28)+12*Math.sin(r*5)+9*Math.sin(o*.82)+15*Math.sin(i*.35);Lm(n,a,l,(s?.93:.58)*(1+.17*Math.sin(r)),o)}}for(let s=0;s<35;s++){let r=e*(s*.618%1)+7*Math.sin(i+s),o=t-(s*97+i*(9+s%8))%t,a=1+s%5;n.globalAlpha=.46,n.strokeStyle="#9deeff",n.lineWidth=.8,n.beginPath(),n.arc(r,o,a,0,Io),n.stroke(),n.strokeStyle="white",n.beginPath(),n.arc(r,o,a*.8,3.7,4.9),n.stroke()}for(let s=0;s<42;s++){let r=(s%2?e:0)+(s%2?-1:1)*(s*37%(e*.165)),o=(.048+.133*(.5+.5*Math.cos(s*24)))*t,a=12*Math.sin(i*1.35+r*.014)+16*Math.cos(s);n.globalAlpha=.85,n.fillStyle=["#007478","#10b596","#005875","#2c9393"][s%4],n.beginPath(),n.moveTo(r-5,t),n.bezierCurveTo(r-12,t-o*.52,r+a+4,t-o*.64,r+a,t-o),n.bezierCurveTo(r+a+15,t-o*.63,r-1,t-o*.53,r+6,t),n.fill()}}function Nm(n,e,t,i){for(let s=0;s<3;s++){let r=(i+s*5.3+.54)%16;if(r>1.6)continue;let o=e*(.92-.28*s-.36*r),a=t*(.04+s*.09+.23*r),l=e*.116,c=t*.074,h=n.createLinearGradient(o,a,o+l,a-c);h.addColorStop(0,"#fff"),h.addColorStop(.22,"#91daffbb"),h.addColorStop(1,"#947dff00"),n.globalAlpha=Math.sin(Math.PI*r/1.6),n.strokeStyle=h,n.lineWidth=1.6,n.beginPath(),n.moveTo(o,a),n.lineTo(o+l,a-c),n.stroke(),n.fillStyle="white",n.beginPath(),n.arc(o,a,1.7,0,Io),n.fill()}}function id(n,e,t,i,s){ac=i,oc(i,vt),n.save(),vt?(n.drawImage(s,0,0,e,t),Nm(n,e,t,i)):Dm(n,e,t,i),n.globalCompositeOperation="screen";for(let r=0;r<10;r++){n.globalAlpha=.11+.09*Math.sin(r+i),n.lineWidth=1.2,n.strokeStyle=vt&&r%2?"#c192ff":"#7defff",n.beginPath();for(let o=0;o<=e+6;o+=6){let a=o/e,l=vt?.95-.22*a*a:.04+.015*Math.sin(9*a-i);n.lineTo(o,t*l+Math.sin(a*10+i*.65+r*.23)*(vt?24:8)+r*3)}n.stroke()}n.restore()}var sc=!1;window.addEventListener("pw-focus-world",({detail:n})=>{n&&(n==="members"||mt())&&!vt&&!Mr&&(sc=!0,Ms(!0)),!n&&sc&&(sc=!1,Ms(!1))});function wr(n){let{buys:e,sells:t,liq:i,vol:s}=n,r=e+t;if(![e,t,r].every(a=>Number.isSafeInteger(a)&&a>=0))return null;let o=Number.isFinite(s)&&s>=0&&Number.isFinite(i)&&i>0?s/i:null;return{swaps:r,buyShare:r?e/r:null,turnover:o,brightness:o===null?0:Math.min(1,Math.log1p(o)/Math.log(11))}}function sd(n,e){return n.sort((t,i)=>(e?i.swaps-t.swaps:0)||i.vol-t.vol)}function rd(n,e,t){let i=[];for(let o of n){if(o.at>t)continue;let a=o.data.find(h=>h.attributes.address===e)?.attributes;if(!a||a.volume_usd?.h24==null)continue;let l=Number(a.reserve_in_usd),c=Number(a.volume_usd.h24);!(l>0)||!Number.isFinite(l)||!Number.isFinite(c)||c<0||i.push({at:o.at,reserve:l,ratio:c/l})}if(i.length<2||i.at(-1).at!==t)return null;let s=i[0],r=i.at(-1);return{points:i,change:r.ratio-s.ratio,low:Math.min(...i.map(o=>o.reserve))/s.reserve-1}}var Cd=0,Fc=1,Rd=2;var $r=1,Pd=2,Js=3,Bi=0,Jt=1,Vn=2,ns=0,Zs=1,Oc=2,Bc=3,kc=4,Id=5;var is=100,Ld=101,Dd=102,Nd=103,Ud=104,Fd=200,Od=201,Bd=202,kd=203,zc=204,Gc=205,zd=206,Gd=207,Vd=208,Hd=209,Wd=210,Xd=211,qd=212,Yd=213,$d=214,ia=0,sa=1,ra=2,ks=3,oa=4,aa=5,la=6,ca=7,Vc=0,Jd=1,Zd=2,Hn=0,Hc=1,Wc=2,Xc=3,qc=4,Yc=5,$c=6,Jc=7;var Zc=300,ss=301,Ks=302,Ua=303,Fa=304,ua=1e3,On=1001,ha=1002,Dt=1003,Kd=1004;var Jr=1005;var Yt=1006,Oa=1007;var hi=1008;var an=1009,Kc=1010,jc=1011,js=1012,Ba=1013,An=1014,Cn=1015,Rn=1016,ka=1017,za=1018,rs=1020,Qc=35902,eu=35899,tu=1021,nu=1022,Pn=1023,li=1026,di=1027,iu=1028,Ga=1029,ki=1030,Va=1031;var Ha=1033,Zr=33776,Kr=33777,jr=33778,Qr=33779,Wa=35840,Xa=35841,qa=35842,Ya=35843,$a=36196,Ja=37492,Za=37496,Ka=37488,ja=37489,eo=37490,Qa=37491,el=37808,tl=37809,nl=37810,il=37811,sl=37812,rl=37813,ol=37814,al=37815,ll=37816,cl=37817,ul=37818,hl=37819,dl=37820,fl=37821,pl=36492,ml=36494,gl=36495,xl=36283,_l=36284,to=36285,yl=36286;var Pr=2300,da=2301,ea=2302,Pc=2303,Ic=2400,Lc=2401,Dc=2402;var jd=3200;var vl=0,Qd=1,fi="",Xt="srgb",Ir="srgb-linear",Lr="linear",Ke="srgb";var ta=7680;var ef=519,tf=512,nf=513,sf=514,su=515,rf=516,of=517,ru=518,ou=519,af=35044;var au="300 es",gn=2e3,Dr=2001;function Um(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Fm(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function zs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function lf(){let n=zs("canvas");return n.style.display="block",n}var od={},Gs=null;function lu(...n){let e="THREE."+n.shift();Gs?Gs("log",e,...n):console.log(e,...n)}function cf(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Le(...n){n=cf(n);let e="THREE."+n.shift();if(Gs)Gs("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function De(...n){n=cf(n);let e="THREE."+n.shift();if(Gs)Gs("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function Rr(...n){let e=n.join(" ");e in od||(od[e]=!0,Le(...n))}function uf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var hf={[ia]:ia,[ra]:la,[oa]:oa,[ks]:aa,[sa]:sa,[la]:ra,[ca]:ca,[aa]:ks},kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var cc=Math.PI/180,fa=180/Math.PI;function no(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Gt[n&255]+Gt[n>>8&255]+Gt[n>>16&255]+Gt[n>>24&255]+"-"+Gt[e&255]+Gt[e>>8&255]+"-"+Gt[e>>16&15|64]+Gt[e>>24&255]+"-"+Gt[t&63|128]+Gt[t>>8&255]+"-"+Gt[t>>16&255]+Gt[t>>24&255]+Gt[i&255]+Gt[i>>8&255]+Gt[i>>16&255]+Gt[i>>24&255]).toLowerCase()}function Xe(n,e,t){return Math.max(e,Math.min(t,n))}function Om(n,e){return(n%e+e)%e}function uc(n,e,t){return(1-t)*n+t*e}function df(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function cu(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Bm(n,e){if(e.constructor===Float32Array)return n;let t=cu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function km(n,e){if(e.constructor===Float32Array)return n;let t=cu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var $e=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},zn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],u=r[o+0],f=r[o+1],x=r[o+2],_=r[o+3];if(d!==_||l!==u||c!==f||h!==x){let m=l*u+c*f+h*x+d*_;m<0&&(u=-u,f=-f,x=-x,_=-_,m=-m);let g=1-a;if(m<.9995){let b=Math.acos(m),T=Math.sin(b);g=Math.sin(g*b)/T,a=Math.sin(a*b)/T,l=l*g+u*a,c=c*g+f*a,h=h*g+x*a,d=d*g+_*a}else{l=l*g+u*a,c=c*g+f*a,h=h*g+x*a,d=d*g+_*a;let b=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=b,c*=b,h*=b,d*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],u=r[o+1],f=r[o+2],x=r[o+3];return e[t]=a*x+h*d+l*f-c*u,e[t+1]=l*x+h*u+c*d-a*f,e[t+2]=c*x+h*f+a*u-l*d,e[t+3]=h*x-a*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),u=l(i/2),f=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*f*x,this._y=c*f*d-u*h*x,this._z=c*h*x+u*f*d,this._w=c*h*d-u*f*x;break;case"YXZ":this._x=u*h*d+c*f*x,this._y=c*f*d-u*h*x,this._z=c*h*x-u*f*d,this._w=c*h*d+u*f*x;break;case"ZXY":this._x=u*h*d-c*f*x,this._y=c*f*d+u*h*x,this._z=c*h*x+u*f*d,this._w=c*h*d-u*f*x;break;case"ZYX":this._x=u*h*d-c*f*x,this._y=c*f*d+u*h*x,this._z=c*h*x-u*f*d,this._w=c*h*d+u*f*x;break;case"YZX":this._x=u*h*d+c*f*x,this._y=c*f*d+u*h*x,this._z=c*h*x-u*f*d,this._w=c*h*d-u*f*x;break;case"XZY":this._x=u*h*d-c*f*x,this._y=c*f*d-u*h*x,this._z=c*h*x+u*f*d,this._w=c*h*d+u*f*x;break;default:Le("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=i+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Xe(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ad.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ad.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return hc.copy(this).projectOnVector(e),this.sub(hc)}reflect(e){return this.sub(hc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},hc=new q,ad=new zn,Ne=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],f=i[5],x=i[8],_=s[0],m=s[3],g=s[6],b=s[1],T=s[4],M=s[7],P=s[2],E=s[5],p=s[8];return r[0]=o*_+a*b+l*P,r[3]=o*m+a*T+l*E,r[6]=o*g+a*M+l*p,r[1]=c*_+h*b+d*P,r[4]=c*m+h*T+d*E,r[7]=c*g+h*M+d*p,r[2]=u*_+f*b+x*P,r[5]=u*m+f*T+x*E,r[8]=u*g+f*M+x*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=h*o-a*c,u=a*l-h*r,f=c*r-o*l,x=t*d+i*u+s*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/x;return e[0]=d*_,e[1]=(s*c-h*i)*_,e[2]=(a*i-s*o)*_,e[3]=u*_,e[4]=(h*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(i*l-c*t)*_,e[8]=(o*t-i*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Rr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(dc.makeScale(e,t)),this}rotate(e){return Rr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(dc.makeRotation(-e)),this}translate(e,t){return Rr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(dc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},dc=new Ne,ld=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),cd=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function zm(){let n={enabled:!0,workingColorSpace:Ir,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ke&&(s.r=ai(s.r),s.g=ai(s.g),s.b=ai(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ke&&(s.r=Bs(s.r),s.g=Bs(s.g),s.b=Bs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===fi?Lr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ir]:{primaries:e,whitePoint:i,transfer:Lr,toXYZ:ld,fromXYZ:cd,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Xt},outputColorSpaceConfig:{drawingBufferColorSpace:Xt}},[Xt]:{primaries:e,whitePoint:i,transfer:Ke,toXYZ:ld,fromXYZ:cd,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Xt}}}),n}var We=zm();function ai(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Bs(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ws,pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ws===void 0&&(ws=zs("canvas")),ws.width=e.width,ws.height=e.height;let s=ws.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ws}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=zs("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ai(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(ai(t[i]/255)*255):t[i]=ai(t[i]);return{data:t,width:e.width,height:e.height}}else return Le("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Gm=0,Vs=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Gm++}),this.uuid=no(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(fc(s[o].image)):r.push(fc(s[o]))}else r=fc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function fc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?pa.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Le("Texture: Unable to serialize Texture."),{})}var Vm=0,pc=new q,$t=class n extends kn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=On,s=On,r=Yt,o=hi,a=Pn,l=an,c=n.DEFAULT_ANISOTROPY,h=fi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vm++}),this.uuid=no(),this.name="",this.source=new Vs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new $e(0,0),this.repeat=new $e(1,1),this.center=new $e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(pc).x}get height(){return this.source.getSize(pc).y}get depth(){return this.source.getSize(pc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Le(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Zc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ua:e.x=e.x-Math.floor(e.x);break;case On:e.x=e.x<0?0:1;break;case ha:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ua:e.y=e.y-Math.floor(e.y);break;case On:e.y=e.y<0?0:1;break;case ha:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};$t.DEFAULT_IMAGE=null;$t.DEFAULT_MAPPING=Zc;$t.DEFAULT_ANISOTROPY=1;var dt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],x=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(x-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(x+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let T=(c+1)/2,M=(f+1)/2,P=(g+1)/2,E=(h+u)/4,p=(d+_)/4,y=(x+m)/4;return T>M&&T>P?T<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(T),s=E/i,r=p/i):M>P?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=E/s,r=y/s):P<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),i=p/r,s=y/r),this.set(i,s,r,t),this}let b=Math.sqrt((m-x)*(m-x)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(b)<.001&&(b=1),this.x=(m-x)/b,this.y=(d-_)/b,this.z=(u-h)/b,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this.w=Xe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this.w=Xe(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ma=class extends kn{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Yt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new $t({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Yt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Vs(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},rn=class extends ma{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Nr=class extends $t{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ga=class extends $t{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Dt,this.minFilter=Dt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var xt=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,o,a,l,c,h,d,u,f,x,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,d,u,f,x,_,m)}set(e,t,i,s,r,o,a,l,c,h,d,u,f,x,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=x,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Ts.setFromMatrixColumn(e,0).length(),r=1/Ts.setFromMatrixColumn(e,1).length(),o=1/Ts.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let u=o*h,f=o*d,x=a*h,_=a*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+x*c,t[5]=u-_*c,t[9]=-a*l,t[2]=_-u*c,t[6]=x+f*c,t[10]=o*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,x=c*h,_=c*d;t[0]=u+_*a,t[4]=x*a-f,t[8]=o*c,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=f*a-x,t[6]=_+u*a,t[10]=o*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,x=c*h,_=c*d;t[0]=u-_*a,t[4]=-o*d,t[8]=x+f*a,t[1]=f+x*a,t[5]=o*h,t[9]=_-u*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let u=o*h,f=o*d,x=a*h,_=a*d;t[0]=l*h,t[4]=x*c-f,t[8]=u*c+_,t[1]=l*d,t[5]=_*c+u,t[9]=f*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let u=o*l,f=o*c,x=a*l,_=a*c;t[0]=l*h,t[4]=_-u*d,t[8]=x*d+f,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*d+x,t[10]=u-_*d}else if(e.order==="XZY"){let u=o*l,f=o*c,x=a*l,_=a*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+_,t[5]=o*h,t[9]=f*d-x,t[2]=x*d-f,t[6]=a*h,t[10]=_*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Hm,e,Wm)}lookAt(e,t,i){let s=this.elements;return tn.subVectors(e,t),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),Ei.crossVectors(i,tn),Ei.lengthSq()===0&&(Math.abs(i.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),Ei.crossVectors(i,tn)),Ei.normalize(),No.crossVectors(tn,Ei),s[0]=Ei.x,s[4]=No.x,s[8]=tn.x,s[1]=Ei.y,s[5]=No.y,s[9]=tn.y,s[2]=Ei.z,s[6]=No.z,s[10]=tn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],f=i[13],x=i[2],_=i[6],m=i[10],g=i[14],b=i[3],T=i[7],M=i[11],P=i[15],E=s[0],p=s[4],y=s[8],C=s[12],w=s[1],A=s[5],L=s[9],N=s[13],I=s[2],B=s[6],V=s[10],F=s[14],K=s[3],W=s[7],$=s[11],ne=s[15];return r[0]=o*E+a*w+l*I+c*K,r[4]=o*p+a*A+l*B+c*W,r[8]=o*y+a*L+l*V+c*$,r[12]=o*C+a*N+l*F+c*ne,r[1]=h*E+d*w+u*I+f*K,r[5]=h*p+d*A+u*B+f*W,r[9]=h*y+d*L+u*V+f*$,r[13]=h*C+d*N+u*F+f*ne,r[2]=x*E+_*w+m*I+g*K,r[6]=x*p+_*A+m*B+g*W,r[10]=x*y+_*L+m*V+g*$,r[14]=x*C+_*N+m*F+g*ne,r[3]=b*E+T*w+M*I+P*K,r[7]=b*p+T*A+M*B+P*W,r[11]=b*y+T*L+M*V+P*$,r[15]=b*C+T*N+M*F+P*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],x=e[3],_=e[7],m=e[11],g=e[15],b=l*f-c*u,T=a*f-c*d,M=a*u-l*d,P=o*f-c*h,E=o*u-l*h,p=o*d-a*h;return t*(_*b-m*T+g*M)-i*(x*b-m*P+g*E)+s*(x*T-_*P+g*p)-r*(x*M-_*E+m*p)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],x=e[12],_=e[13],m=e[14],g=e[15],b=t*a-i*o,T=t*l-s*o,M=t*c-r*o,P=i*l-s*a,E=i*c-r*a,p=s*c-r*l,y=h*_-d*x,C=h*m-u*x,w=h*g-f*x,A=d*m-u*_,L=d*g-f*_,N=u*g-f*m,I=b*N-T*L+M*A+P*w-E*C+p*y;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/I;return e[0]=(a*N-l*L+c*A)*B,e[1]=(s*L-i*N-r*A)*B,e[2]=(_*p-m*E+g*P)*B,e[3]=(u*E-d*p-f*P)*B,e[4]=(l*w-o*N-c*C)*B,e[5]=(t*N-s*w+r*C)*B,e[6]=(m*M-x*p-g*T)*B,e[7]=(h*p-u*M+f*T)*B,e[8]=(o*L-a*w+c*y)*B,e[9]=(i*w-t*L-r*y)*B,e[10]=(x*E-_*M+g*b)*B,e[11]=(d*M-h*E-f*b)*B,e[12]=(a*C-o*A-l*y)*B,e[13]=(t*A-i*C+s*y)*B,e[14]=(_*T-x*P-m*b)*B,e[15]=(h*P-d*T+u*b)*B,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,d=a+a,u=r*c,f=r*h,x=r*d,_=o*h,m=o*d,g=a*d,b=l*c,T=l*h,M=l*d,P=i.x,E=i.y,p=i.z;return s[0]=(1-(_+g))*P,s[1]=(f+M)*P,s[2]=(x-T)*P,s[3]=0,s[4]=(f-M)*E,s[5]=(1-(u+g))*E,s[6]=(m+b)*E,s[7]=0,s[8]=(x+T)*p,s[9]=(m-b)*p,s[10]=(1-(u+_))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=Ts.set(s[0],s[1],s[2]).length(),a=Ts.set(s[4],s[5],s[6]).length(),l=Ts.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Mn.copy(this);let c=1/o,h=1/a,d=1/l;return Mn.elements[0]*=c,Mn.elements[1]*=c,Mn.elements[2]*=c,Mn.elements[4]*=h,Mn.elements[5]*=h,Mn.elements[6]*=h,Mn.elements[8]*=d,Mn.elements[9]*=d,Mn.elements[10]*=d,t.setFromRotationMatrix(Mn),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=gn,l=!1){let c=this.elements,h=2*r/(t-e),d=2*r/(i-s),u=(t+e)/(t-e),f=(i+s)/(i-s),x,_;if(l)x=r/(o-r),_=o*r/(o-r);else if(a===gn)x=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Dr)x=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=gn,l=!1){let c=this.elements,h=2/(t-e),d=2/(i-s),u=-(t+e)/(t-e),f=-(i+s)/(i-s),x,_;if(l)x=1/(o-r),_=o/(o-r);else if(a===gn)x=-2/(o-r),_=-(o+r)/(o-r);else if(a===Dr)x=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=x,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Ts=new q,Mn=new xt,Hm=new q(0,0,0),Wm=new q(1,1,1),Ei=new q,No=new q,tn=new q,ud=new xt,hd=new zn,Li=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(Xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Xe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Xe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Xe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Le("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return ud.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ud,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return hd.setFromEuler(this),this.setFromQuaternion(hd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Li.DEFAULT_ORDER="XYZ";var Ur=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Xm=0,dd=new q,Es=new zn,ni=new xt,Uo=new q,Tr=new q,qm=new q,Ym=new zn,fd=new q(1,0,0),pd=new q(0,1,0),md=new q(0,0,1),gd={type:"added"},$m={type:"removed"},As={type:"childadded",child:null},mc={type:"childremoved",child:null},xn=class n extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xm++}),this.uuid=no(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new q,t=new Li,i=new zn,s=new q(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new xt},normalMatrix:{value:new Ne}}),this.matrix=new xt,this.matrixWorld=new xt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.multiply(Es),this}rotateOnWorldAxis(e,t){return Es.setFromAxisAngle(e,t),this.quaternion.premultiply(Es),this}rotateX(e){return this.rotateOnAxis(fd,e)}rotateY(e){return this.rotateOnAxis(pd,e)}rotateZ(e){return this.rotateOnAxis(md,e)}translateOnAxis(e,t){return dd.copy(e).applyQuaternion(this.quaternion),this.position.add(dd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(fd,e)}translateY(e){return this.translateOnAxis(pd,e)}translateZ(e){return this.translateOnAxis(md,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ni.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Uo.copy(e):Uo.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ni.lookAt(Tr,Uo,this.up):ni.lookAt(Uo,Tr,this.up),this.quaternion.setFromRotationMatrix(ni),s&&(ni.extractRotation(s.matrixWorld),Es.setFromRotationMatrix(ni),this.quaternion.premultiply(Es.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(De("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(gd),As.child=e,this.dispatchEvent(As),As.child=null):De("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent($m),mc.child=e,this.dispatchEvent(mc),mc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ni.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ni.multiply(e.parent.matrixWorld)),e.applyMatrix4(ni),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(gd),As.child=e,this.dispatchEvent(As),As.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,e,qm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,Ym,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),d=o(e.shapes),u=o(e.skeletons),f=o(e.animations),x=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),x.length>0&&(i.nodes=x)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};xn.DEFAULT_UP=new q(0,1,0);xn.DEFAULT_MATRIX_AUTO_UPDATE=!0;xn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var es=class extends xn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jm={type:"move"},Hs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new es,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new es,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new es,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,i),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,x=.005;c.inputState.pinching&&u>f+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Jm)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new es;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},ff={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ai={h:0,s:0,l:0},Fo={h:0,s:0,l:0};function gc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var qe=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,We.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=We.workingColorSpace){return this.r=e,this.g=t,this.b=i,We.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=We.workingColorSpace){if(e=Om(e,1),t=Xe(t,0,1),i=Xe(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=gc(o,r,e+1/3),this.g=gc(o,r,e),this.b=gc(o,r,e-1/3)}return We.colorSpaceToWorking(this,s),this}setStyle(e,t=Xt){function i(r){r!==void 0&&parseFloat(r)<1&&Le("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Le("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Le("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){let i=ff[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Le("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ai(e.r),this.g=ai(e.g),this.b=ai(e.b),this}copyLinearToSRGB(e){return this.r=Bs(e.r),this.g=Bs(e.g),this.b=Bs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return We.workingToColorSpace(Vt.copy(this),e),Math.round(Xe(Vt.r*255,0,255))*65536+Math.round(Xe(Vt.g*255,0,255))*256+Math.round(Xe(Vt.b*255,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=We.workingColorSpace){We.workingToColorSpace(Vt.copy(this),t);let i=Vt.r,s=Vt.g,r=Vt.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=We.workingColorSpace){return We.workingToColorSpace(Vt.copy(this),t),e.r=Vt.r,e.g=Vt.g,e.b=Vt.b,e}getStyle(e=Xt){We.workingToColorSpace(Vt.copy(this),e);let t=Vt.r,i=Vt.g,s=Vt.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ai),this.setHSL(Ai.h+e,Ai.s+t,Ai.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ai),e.getHSL(Fo);let i=uc(Ai.h,Fo.h,t),s=uc(Ai.s,Fo.s,t),r=uc(Ai.l,Fo.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Vt=new qe;qe.NAMES=ff;var Fr=class extends xn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Li,this.environmentIntensity=1,this.environmentRotation=new Li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},wn=new q,ii=new q,xc=new q,si=new q,Cs=new q,Rs=new q,xd=new q,_c=new q,yc=new q,vc=new q,Sc=new dt,bc=new dt,Mc=new dt,Ii=class n{constructor(e=new q,t=new q,i=new q){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),wn.subVectors(e,t),s.cross(wn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){wn.subVectors(s,t),ii.subVectors(i,t),xc.subVectors(e,t);let o=wn.dot(wn),a=wn.dot(ii),l=wn.dot(xc),c=ii.dot(ii),h=ii.dot(xc),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let u=1/d,f=(c*l-a*h)*u,x=(o*h-a*l)*u;return r.set(1-f-x,x,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,si)===null?!1:si.x>=0&&si.y>=0&&si.x+si.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,si)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,si.x),l.addScaledVector(o,si.y),l.addScaledVector(a,si.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Sc.setScalar(0),bc.setScalar(0),Mc.setScalar(0),Sc.fromBufferAttribute(e,t),bc.fromBufferAttribute(e,i),Mc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Sc,r.x),o.addScaledVector(bc,r.y),o.addScaledVector(Mc,r.z),o}static isFrontFacing(e,t,i,s){return wn.subVectors(i,t),ii.subVectors(e,t),wn.cross(ii).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wn.subVectors(this.c,this.b),ii.subVectors(this.a,this.b),wn.cross(ii).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;Cs.subVectors(s,i),Rs.subVectors(r,i),_c.subVectors(e,i);let l=Cs.dot(_c),c=Rs.dot(_c);if(l<=0&&c<=0)return t.copy(i);yc.subVectors(e,s);let h=Cs.dot(yc),d=Rs.dot(yc);if(h>=0&&d<=h)return t.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(Cs,o);vc.subVectors(e,r);let f=Cs.dot(vc),x=Rs.dot(vc);if(x>=0&&f<=x)return t.copy(r);let _=f*c-l*x;if(_<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(i).addScaledVector(Rs,a);let m=h*x-f*d;if(m<=0&&d-h>=0&&f-x>=0)return xd.subVectors(r,s),a=(d-h)/(d-h+(f-x)),t.copy(s).addScaledVector(xd,a);let g=1/(m+_+u);return o=_*g,a=u*g,t.copy(i).addScaledVector(Cs,o).addScaledVector(Rs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Di=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Tn):Tn.fromBufferAttribute(r,o),Tn.applyMatrix4(e.matrixWorld),this.expandByPoint(Tn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Oo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Oo.copy(i.boundingBox)),Oo.applyMatrix4(e.matrixWorld),this.union(Oo)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Tn),Tn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Er),Bo.subVectors(this.max,Er),Ps.subVectors(e.a,Er),Is.subVectors(e.b,Er),Ls.subVectors(e.c,Er),Ci.subVectors(Is,Ps),Ri.subVectors(Ls,Is),Zi.subVectors(Ps,Ls);let t=[0,-Ci.z,Ci.y,0,-Ri.z,Ri.y,0,-Zi.z,Zi.y,Ci.z,0,-Ci.x,Ri.z,0,-Ri.x,Zi.z,0,-Zi.x,-Ci.y,Ci.x,0,-Ri.y,Ri.x,0,-Zi.y,Zi.x,0];return!wc(t,Ps,Is,Ls,Bo)||(t=[1,0,0,0,1,0,0,0,1],!wc(t,Ps,Is,Ls,Bo))?!1:(ko.crossVectors(Ci,Ri),t=[ko.x,ko.y,ko.z],wc(t,Ps,Is,Ls,Bo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ri[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ri[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ri[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ri[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ri[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ri[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ri[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ri[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ri),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ri=[new q,new q,new q,new q,new q,new q,new q,new q],Tn=new q,Oo=new Di,Ps=new q,Is=new q,Ls=new q,Ci=new q,Ri=new q,Zi=new q,Er=new q,Bo=new q,ko=new q,Ki=new q;function wc(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ki.fromArray(n,r);let a=s.x*Math.abs(Ki.x)+s.y*Math.abs(Ki.y)+s.z*Math.abs(Ki.z),l=e.dot(Ki),c=t.dot(Ki),h=i.dot(Ki);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var St=new q,zo=new $e,Zm=0,Bn=class extends kn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Zm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=af,this.updateRanges=[],this.gpuType=Cn,this.version=0,this._normalizationScale=e!==void 0?cu(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix3(e),this.setXY(t,zo.x,zo.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Bm(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):km(e,this.array)}};var Or=class extends Bn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Br=class extends Bn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var qt=class extends Bn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Km=new Di,Ar=new q,Tc=new q,Ws=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Km.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ar.subVectors(e,this.center);let t=Ar.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ar,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Tc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ar.copy(e.center).add(Tc)),this.expandByPoint(Ar.copy(e.center).sub(Tc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},jm=0,mn=new xt,Ec=new xn,Ds=new q,nn=new Di,Cr=new Di,Lt=new q,ci=class n extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jm++}),this.uuid=no(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Um(e)?Br:Or)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ne().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return mn.makeRotationFromQuaternion(e),this.applyMatrix4(mn),this}rotateX(e){return mn.makeRotationX(e),this.applyMatrix4(mn),this}rotateY(e){return mn.makeRotationY(e),this.applyMatrix4(mn),this}rotateZ(e){return mn.makeRotationZ(e),this.applyMatrix4(mn),this}translate(e,t,i){return mn.makeTranslation(e,t,i),this.applyMatrix4(mn),this}scale(e,t,i){return mn.makeScale(e,t,i),this.applyMatrix4(mn),this}lookAt(e){return Ec.lookAt(e),Ec.updateMatrix(),this.applyMatrix4(Ec.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ds).negate(),this.translate(Ds.x,Ds.y,Ds.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new qt(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Le("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Di);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){De("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];nn.setFromBufferAttribute(r),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,nn.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,nn.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(nn.min),this.boundingBox.expandByPoint(nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&De('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ws);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){De("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new q,1/0);return}if(e){let i=this.boundingSphere.center;if(nn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Cr.setFromBufferAttribute(a),this.morphTargetsRelative?(Lt.addVectors(nn.min,Cr.min),nn.expandByPoint(Lt),Lt.addVectors(nn.max,Cr.max),nn.expandByPoint(Lt)):(nn.expandByPoint(Cr.min),nn.expandByPoint(Cr.max))}nn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Lt.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Lt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Lt.fromBufferAttribute(a,c),l&&(Ds.fromBufferAttribute(e,c),Lt.add(Ds)),s=Math.max(s,i.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&De('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){De("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Bn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)a[C]=new q,l[C]=new q;let h=new q,d=new q,u=new q,f=new $e,x=new $e,_=new $e,m=new q,g=new q;function b(C,w,A){c[C]=c[w]=c[A]=1,h.fromBufferAttribute(i,C),d.fromBufferAttribute(i,w),u.fromBufferAttribute(i,A),f.fromBufferAttribute(r,C),x.fromBufferAttribute(r,w),_.fromBufferAttribute(r,A),d.sub(h),u.sub(h),x.sub(f),_.sub(f);let L=1/(x.x*_.y-_.x*x.y);isFinite(L)&&(m.copy(d).multiplyScalar(_.y).addScaledVector(u,-x.y).multiplyScalar(L),g.copy(u).multiplyScalar(x.x).addScaledVector(d,-_.x).multiplyScalar(L),a[C].add(m),a[w].add(m),a[A].add(m),l[C].add(g),l[w].add(g),l[A].add(g))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let C=0,w=T.length;C<w;++C){let A=T[C],L=A.start,N=A.count;for(let I=L,B=L+N;I<B;I+=3)b(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let M=new q,P=new q,E=new q,p=new q;function y(C){E.fromBufferAttribute(s,C),p.copy(E);let w=a[C];M.copy(w),M.sub(E.multiplyScalar(E.dot(w))).normalize(),P.crossVectors(p,w);let L=P.dot(l[C])<0?-1:1;o.setXYZW(C,M.x,M.y,M.z,L)}for(let C=0,w=i.count;C<w;++C)c[C]&&y(C);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Bn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let s=new q,r=new q,o=new q,a=new q,l=new q,c=new q,h=new q,d=new q;if(e)for(let u=0,f=e.count;u<f;u+=3){let x=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,x),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),f=0,x=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*h;for(let g=0;g<h;g++)u[x++]=c[f++]}return new Bn(u,h,d)}if(this.index===null)return Le("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ac=new q,Qm=new q,eg=new Ne,En=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Ac.subVectors(i,t).cross(Qm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(Ac),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||eg.getNormalMatrix(e),s=this.coplanarPoint(Ac).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},tg=0,Ni=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=no(),this.name="",this.type="Material",this.blending=Zs,this.side=Bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=zc,this.blendDst=Gc,this.blendEquation=is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ef,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ta,this.stencilZFail=ta,this.stencilZPass=ta,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Le(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Le(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new En().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new $e().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new $e().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var oi=new q,Cc=new q,Go=new q,Vo=new q,xa=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(oi.copy(this.origin).addScaledVector(this.direction,t),oi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Cc.copy(e).add(t).multiplyScalar(.5),Go.copy(t).sub(e).normalize(),Vo.copy(this.origin).sub(Cc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Go),a=Vo.dot(this.direction),l=-Vo.dot(Go),c=Vo.lengthSq(),h=Math.abs(1-o*o),d,u,f,x;if(h>0)if(d=o*l-a,u=o*a-l,x=r*h,d>=0)if(u>=-x)if(u<=x){let _=1/h;d*=_,u*=_,f=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;else u<=-x?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c):u<=x?(d=0,u=Math.min(Math.max(-r,-l),r),f=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),f=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Cc).addScaledVector(Go,u),f}intersectSphere(e,t){if(e.radius<0)return null;oi.subVectors(e.center,this.origin);let i=oi.dot(this.direction),s=oi.dot(oi)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,o=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,o=(e.min.y-u.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(a=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,oi)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,d=e.x-o.x,u=e.y-o.y,f=e.z-o.z,x=t.x-o.x,_=t.y-o.y,m=t.z-o.z,g=i.x-o.x,b=i.y-o.y,T=i.z-o.z,M=Math.abs(l),P=Math.abs(c),E=Math.abs(h),p,y,C,w,A,L,N,I,B,V,F,K;if(M>=P&&M>=E?(C=l,L=d,B=x,K=g,l>=0?(p=c,y=h,w=u,A=f,N=_,I=m,V=b,F=T):(p=h,y=c,w=f,A=u,N=m,I=_,V=T,F=b)):P>=E?(C=c,L=u,B=_,K=b,c>=0?(p=h,y=l,w=f,A=d,N=m,I=x,V=T,F=g):(p=l,y=h,w=d,A=f,N=x,I=m,V=g,F=T)):(C=h,L=f,B=m,K=T,h>=0?(p=l,y=c,w=d,A=u,N=x,I=_,V=g,F=b):(p=c,y=l,w=u,A=d,N=_,I=x,V=b,F=g)),C===0)return null;let W=p/C,$=y/C,ne=1/C,ve=w-W*L,Ae=A-$*L,Z=N-W*B,ge=I-$*B,be=V-W*K,Re=F-$*K,xe=be*ge-Re*Z,Oe=ve*Re-Ae*be,_t=Z*Ae-ge*ve;if(s){if(xe<0||Oe<0||_t<0)return null}else if((xe<0||Oe<0||_t<0)&&(xe>0||Oe>0||_t>0))return null;let Ie=xe+Oe+_t;if(Ie===0)return null;let Qe=ne*(xe*L+Oe*B+_t*K);return(Ie>0?Qe<0:Qe>0)?null:this.at(Qe/Ie,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_a=class extends Ni{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Li,this.combine=Vc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},_d=new xt,ji=new xa,Ho=new Ws,yd=new q,Wo=new q,Xo=new q,qo=new q,Rc=new q,Yo=new q,vd=new q,$o=new q,_n=class extends xn{constructor(e=new ci,t=new _a){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Yo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(Rc.fromBufferAttribute(d,e),o?Yo.addScaledVector(Rc,h):Yo.addScaledVector(Rc.sub(t),h))}t.add(Yo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ho.copy(i.boundingSphere),Ho.applyMatrix4(r),ji.copy(e.ray).recast(e.near),!(Ho.containsPoint(ji.origin)===!1&&(ji.intersectSphere(Ho,yd)===null||ji.origin.distanceToSquared(yd)>(e.far-e.near)**2))&&(_d.copy(r).invert(),ji.copy(e.ray).applyMatrix4(_d),!(i.boundingBox!==null&&ji.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ji)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let m=u[x],g=o[m.materialIndex],b=Math.max(m.start,f.start),T=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=b,P=T;M<P;M+=3){let E=a.getX(M),p=a.getX(M+1),y=a.getX(M+2);s=Jo(this,g,e,i,c,h,d,E,p,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=x,g=_;m<g;m+=3){let b=a.getX(m),T=a.getX(m+1),M=a.getX(m+2);s=Jo(this,o,e,i,c,h,d,b,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,_=u.length;x<_;x++){let m=u[x],g=o[m.materialIndex],b=Math.max(m.start,f.start),T=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=b,P=T;M<P;M+=3){let E=M,p=M+1,y=M+2;s=Jo(this,g,e,i,c,h,d,E,p,y),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=x,g=_;m<g;m+=3){let b=m,T=m+1,M=m+2;s=Jo(this,o,e,i,c,h,d,b,T,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function ng(n,e,t,i,s,r,o,a){let l;if(e.side===Jt?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Bi,a),l===null)return null;$o.copy(a),$o.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo($o);return c<t.near||c>t.far?null:{distance:c,point:$o.clone(),object:n}}function Jo(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,Wo),n.getVertexPosition(l,Xo),n.getVertexPosition(c,qo);let h=ng(n,e,t,i,Wo,Xo,qo,vd);if(h){let d=new q;Ii.getBarycoord(vd,Wo,Xo,qo,d),s&&(h.uv=Ii.getInterpolatedAttribute(s,a,l,c,d,new $e)),r&&(h.uv1=Ii.getInterpolatedAttribute(r,a,l,c,d,new $e)),o&&(h.normal=Ii.getInterpolatedAttribute(o,a,l,c,d,new q),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new q,materialIndex:0};Ii.getNormal(Wo,Xo,qo,u.normal),h.face=u,h.barycoord=d}return h}var ya=class extends $t{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Dt,h=Dt,d,u){super(null,o,a,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qi=new Ws,ig=new $e(.5,.5),Zo=new q,ts=class{constructor(e=new En,t=new En,i=new En,s=new En,r=new En,o=new En){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=gn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],f=r[7],x=r[8],_=r[9],m=r[10],g=r[11],b=r[12],T=r[13],M=r[14],P=r[15];if(s[0].setComponents(c-o,f-h,g-x,P-b).normalize(),s[1].setComponents(c+o,f+h,g+x,P+b).normalize(),s[2].setComponents(c+a,f+d,g+_,P+T).normalize(),s[3].setComponents(c-a,f-d,g-_,P-T).normalize(),i)s[4].setComponents(l,u,m,M).normalize(),s[5].setComponents(c-l,f-u,g-m,P-M).normalize();else if(s[4].setComponents(c-l,f-u,g-m,P-M).normalize(),t===gn)s[5].setComponents(c+l,f+u,g+m,P+M).normalize();else if(t===Dr)s[5].setComponents(l,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Qi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Qi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Qi)}intersectsSprite(e){Qi.center.set(0,0,0);let t=ig.distanceTo(e.center);return Qi.radius=.7071067811865476+t,Qi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Qi)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Zo.x=s.normal.x>0?e.max.x:e.min.x,Zo.y=s.normal.y>0?e.max.y:e.min.y,Zo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Zo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Sd=new xt,va=class n{constructor(){this.coordinateSystem=gn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Sd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new ts),i[s].setFromProjectionMatrix(Sd,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ts),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var kr=class extends $t{constructor(e=[],t=ss,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var ui=class extends $t{constructor(e,t,i=An,s,r,o,a=Dt,l=Dt,c,h=li,d=1){if(h!==li&&h!==di)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Vs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},zr=class extends ui{constructor(e,t=An,i=ss,s,r,o=Dt,a=Dt,l,c=li){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Gr=class extends $t{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Xs=class n extends ci{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],u=0,f=0;x("z","y","x",-1,-1,i,t,e,o,r,0),x("z","y","x",1,-1,i,t,-e,o,r,1),x("x","z","y",1,1,e,i,t,s,o,2),x("x","z","y",1,-1,e,i,-t,s,o,3),x("x","y","z",1,-1,e,t,i,s,r,4),x("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(d,2));function x(_,m,g,b,T,M,P,E,p,y,C){let w=M/p,A=P/y,L=M/2,N=P/2,I=E/2,B=p+1,V=y+1,F=0,K=0,W=new q;for(let $=0;$<V;$++){let ne=$*A-N;for(let ve=0;ve<B;ve++){let Ae=ve*w-L;W[_]=Ae*b,W[m]=ne*T,W[g]=I,c.push(W.x,W.y,W.z),W[_]=0,W[m]=0,W[g]=E>0?1:-1,h.push(W.x,W.y,W.z),d.push(ve/p),d.push(1-$/y),F+=1}}for(let $=0;$<y;$++)for(let ne=0;ne<p;ne++){let ve=u+ne+B*$,Ae=u+ne+B*($+1),Z=u+(ne+1)+B*($+1),ge=u+(ne+1)+B*$;l.push(ve,Ae,ge),l.push(Ae,Z,ge),K+=6}a.addGroup(f,K,C),f+=K,u+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Vr=class n extends ci{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,d=e/a,u=t/l,f=[],x=[],_=[],m=[];for(let g=0;g<h;g++){let b=g*u-o;for(let T=0;T<c;T++){let M=T*d-r;x.push(M,-b,0),_.push(0,0,1),m.push(T/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let b=0;b<a;b++){let T=b+c*g,M=b+c*(g+1),P=b+1+c*(g+1),E=b+1+c*g;f.push(T,M,E),f.push(M,P,E)}this.setIndex(f),this.setAttribute("position",new qt(x,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Hr=class n extends ci{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],d=new q,u=new q,f=[],x=[],_=[],m=[];for(let g=0;g<=i;g++){let b=[],T=g/i,M=o+T*a,P=e*Math.cos(M),E=Math.sqrt(e*e-P*P),p=0;g===0&&o===0?p=.5/t:g===i&&l===Math.PI&&(p=-.5/t);for(let y=0;y<=t;y++){let C=y/t,w=s+C*r;d.x=-E*Math.cos(w),d.y=P,d.z=E*Math.sin(w),x.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),m.push(C+p,1-T),b.push(c++)}h.push(b)}for(let g=0;g<i;g++)for(let b=0;b<t;b++){let T=h[g][b+1],M=h[g][b],P=h[g+1][b],E=h[g+1][b+1];(g!==0||o>0)&&f.push(T,M,E),(g!==i-1||l<Math.PI)&&f.push(M,P,E)}this.setIndex(f),this.setAttribute("position",new qt(x,3)),this.setAttribute("normal",new qt(_,3)),this.setAttribute("uv",new qt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function os(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(bd(s))s.isRenderTargetTexture?(Le("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(bd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function Ht(n){let e={};for(let t=0;t<n.length;t++){let i=os(n[t]);for(let s in i)e[s]=i[s]}return e}function bd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function sg(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function uu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:We.workingColorSpace}var pf={clone:os,merge:Ht},rg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,og=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Gn=class extends Ni{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rg,this.fragmentShader=og,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=os(e.uniforms),this.uniformsGroups=sg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new qe().setHex(s.value);break;case"v2":this.uniforms[i].value=new $e().fromArray(s.value);break;case"v3":this.uniforms[i].value=new q().fromArray(s.value);break;case"v4":this.uniforms[i].value=new dt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ne().fromArray(s.value);break;case"m4":this.uniforms[i].value=new xt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Sa=class extends Gn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var ba=class extends Ni{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ma=class extends Ni{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},Wr=class extends Ni{constructor(e){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new qe(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vl,this.normalScale=new $e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={MATCAP:""},this.color.copy(e.color),this.matcap=e.matcap,this.map=e.map,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Ns(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Ko(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Ui=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wa=class extends Ui{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ic,endingEnd:Ic}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Lc:r=e,a=2*t-i;break;case Dc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Lc:o=e,l=2*i-t;break;case Dc:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,x=(i-t)/(s-t),_=x*x,m=_*x,g=-u*m+2*u*_-u*x,b=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*x+1,T=(-1-f)*m+(1.5+f)*_+.5*x,M=f*m-f*_;for(let P=0;P!==a;++P)r[P]=g*o[h+P]+b*o[c+P]+T*o[l+P]+M*o[d+P];return r}},Ta=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},Ea=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Aa=class extends Ui{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let x=(i-t)/(s-t),_=1-x;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*x;return r}let u=a*2,f=e-1;for(let x=0;x!==a;++x){let _=o[c+x],m=o[l+x],g=f*u+x*2,b=d[g],T=d[g+1],M=e*u+x*2,P=h[M],E=h[M+1],p=lg(i,t,b,P,s);r[x]=mf(p,_,T,E,m)}return r}};function mf(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function ag(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function lg(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=mf(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=ag(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var on=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ns(t,this.TimeBufferType),this.values=Ns(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Ns(e.times,Array),values:Ns(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),Ko(e.settings)&&(i.settings={inTangents:Ns(e.settings.inTangents,Array),outTangents:Ns(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new wa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Aa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Pr:t=this.InterpolantFactoryMethodDiscrete;break;case da:t=this.InterpolantFactoryMethodLinear;break;case ea:t=this.InterpolantFactoryMethodSmooth;break;case Pc:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Le("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pr;case this.InterpolantFactoryMethodLinear:return da;case this.InterpolantFactoryMethodSmooth:return ea;case this.InterpolantFactoryMethodBezier:return Pc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;Ko(this.settings)&&(Md(this.settings.inTangents,e),Md(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;Ko(this.settings)&&(wd(this.settings.inTangents,e),wd(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(De("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(De("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){De("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){De("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Fm(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){De("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===ea,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,u=d-i,f=d+i;for(let x=0;x!==i;++x){let _=t[d+x];if(_!==t[u+x]||_!==t[f+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,u=o*i;for(let f=0;f!==i;++f)t[u+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,Ko(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Md(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function wd(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}on.prototype.ValueTypeName="";on.prototype.TimeBufferType=Float32Array;on.prototype.ValueBufferType=Float32Array;on.prototype.DefaultInterpolation=da;var Fi=class extends on{constructor(e,t,i){super(e,t,i)}};Fi.prototype.ValueTypeName="bool";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Pr;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ca=class extends on{constructor(e,t,i,s){super(e,t,i,s)}};Ca.prototype.ValueTypeName="color";var Ra=class extends on{constructor(e,t,i,s){super(e,t,i,s)}};Ra.prototype.ValueTypeName="number";var Pa=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)zn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Xr=class extends on{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Pa(this.times,this.values,this.getValueSize(),e)}};Xr.prototype.ValueTypeName="quaternion";Xr.prototype.InterpolantFactoryMethodSmooth=void 0;var Oi=class extends on{constructor(e,t,i){super(e,t,i)}};Oi.prototype.ValueTypeName="string";Oi.prototype.ValueBufferType=Array;Oi.prototype.DefaultInterpolation=Pr;Oi.prototype.InterpolantFactoryMethodLinear=void 0;Oi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends on{constructor(e,t,i,s){super(e,t,i,s)}};Ia.prototype.ValueTypeName="vector";var na={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(Td(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!Td(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function Td(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var La=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],x=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},gf=new La,qs=class{constructor(e){this.manager=e!==void 0?e:gf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};qs.DEFAULT_MATERIAL_NAME="__DEFAULT";var Us=new WeakMap,Da=class extends qs{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=na.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let d=Us.get(o);d===void 0&&(d=[],Us.set(o,d)),d.push({onLoad:t,onError:s})}return o}let a=zs("img");function l(){h(),t&&t(this);let d=Us.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}Us.delete(this),r.manager.itemEnd(e)}function c(d){h(),s&&s(d),na.remove(`image:${e}`);let u=Us.get(this)||[];for(let f=0;f<u.length;f++){let x=u[f];x.onError&&x.onError(d)}Us.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),na.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var qr=class extends qs{constructor(e){super(e)}load(e,t,i,s){let r=new $t,o=new Da(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}};var jo=new q,Qo=new zn,Fn=new q,Yr=class extends xn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new xt,this.projectionMatrix=new xt,this.projectionMatrixInverse=new xt,this.coordinateSystem=gn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(jo,Qo,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,Qo,Fn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(jo,Qo,Fn),Fn.x===1&&Fn.y===1&&Fn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,Qo,Fn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Pi=new q,Ed=new $e,Ad=new $e,sn=class extends Yr{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=fa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(cc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return fa*2*Math.atan(Math.tan(cc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Pi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Pi.x,Pi.y).multiplyScalar(-e/Pi.z),Pi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Pi.x,Pi.y).multiplyScalar(-e/Pi.z)}getViewSize(e,t){return this.getViewBounds(e,Ed,Ad),t.subVectors(Ad,Ed)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(cc*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ys=class extends Yr{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Fs=-90,Os=1,$s=class extends xn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new sn(Fs,Os,e,t);s.layers=this.layers,this.add(s);let r=new sn(Fs,Os,e,t);r.layers=this.layers,this.add(r);let o=new sn(Fs,Os,e,t);o.layers=this.layers,this.add(o);let a=new sn(Fs,Os,e,t);a.layers=this.layers,this.add(a);let l=new sn(Fs,Os,e,t);l.layers=this.layers,this.add(l);let c=new sn(Fs,Os,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===gn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Dr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Na=class extends sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var hu="\\[\\]\\.:\\/",cg=new RegExp("["+hu+"]","g"),du="[^"+hu+"]",ug="[^"+hu.replace("\\.","")+"]",hg=/((?:WC+[\/:])*)/.source.replace("WC",du),dg=/(WCOD+)?/.source.replace("WCOD",ug),fg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",du),pg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",du),mg=new RegExp("^"+hg+dg+fg+pg+"$"),gg=["material","materials","bones","map"],Nc=class{constructor(e,t,i){let s=i||ot.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ot=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(cg,"")}static parseTrackName(e){let t=mg.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);gg.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Le("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){De("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){De("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){De("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){De("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){De("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){De("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){De("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;De("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){De("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){De("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ot.Composite=Nc;ot.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ot.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ot.prototype.GetterByBindingType=[ot.prototype._getValue_direct,ot.prototype._getValue_array,ot.prototype._getValue_arrayElement,ot.prototype._getValue_toArray];ot.prototype.SetterByBindingTypeAndVersioning=[[ot.prototype._setValue_direct,ot.prototype._setValue_direct_setNeedsUpdate,ot.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_array,ot.prototype._setValue_array_setNeedsUpdate,ot.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_arrayElement,ot.prototype._setValue_arrayElement_setNeedsUpdate,ot.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_fromArray,ot.prototype._setValue_fromArray_setNeedsUpdate,ot.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var cS=new Float32Array(1);var Uc=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};function fu(n,e,t,i){let s=xg(i);switch(t){case tu:return n*e;case iu:return n*e/s.components*s.byteLength;case Ga:return n*e/s.components*s.byteLength;case ki:return n*e*2/s.components*s.byteLength;case Va:return n*e*2/s.components*s.byteLength;case nu:return n*e*3/s.components*s.byteLength;case Pn:return n*e*4/s.components*s.byteLength;case Ha:return n*e*4/s.components*s.byteLength;case Zr:case Kr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case jr:case Qr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Xa:case Ya:return Math.max(n,16)*Math.max(e,8)/4;case Wa:case qa:return Math.max(n,8)*Math.max(e,8)/2;case $a:case Ja:case Ka:case ja:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Za:case eo:case Qa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case el:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case tl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case nl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case il:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case sl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case rl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case ol:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case al:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case ll:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case cl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ul:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case hl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case dl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case fl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case pl:case ml:case gl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case xl:case _l:return Math.ceil(n/4)*Math.ceil(e/4)*8;case to:case yl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function xg(n){switch(n){case an:case Kc:return{byteLength:1,components:1};case js:case jc:case Rn:return{byteLength:2,components:1};case ka:case za:return{byteLength:2,components:4};case An:case Ba:case Cn:return{byteLength:4,components:1};case Qc:case eu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Le("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Bf(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function yg(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,d=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let h=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,h);else{d.sort((f,x)=>f.start-x.start);let u=0;for(let f=1;f<d.length;f++){let x=d[u],_=d[f];_.start<=x.start+x.count+1?x.count=Math.max(x.count,_.start+_.count-x.start):(++u,d[u]=_)}d.length=u+1;for(let f=0,x=d.length;f<x;f++){let _=d[f];n.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var vg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,bg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Tg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Eg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ag=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Rg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ig=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Lg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Dg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ng=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Ug=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Fg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Og=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,zg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Gg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Vg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Hg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Wg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Xg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,$g=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Kg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,jg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Qg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,t0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,n0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,i0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,s0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,r0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,o0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,a0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,l0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,c0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,u0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,h0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,d0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,f0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,p0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,m0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,g0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,x0=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,_0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,y0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,v0=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S0=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,b0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,M0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,w0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,T0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,E0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,A0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,C0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,R0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,P0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,I0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,L0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,D0=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,N0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,U0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,F0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,O0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,B0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,k0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,z0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,V0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,H0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,W0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,X0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,q0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Y0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,$0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,J0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Z0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,K0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,j0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Q0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ex=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,tx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,nx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ix=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,sx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,rx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ox=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ax=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,lx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,cx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ux=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,hx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,fx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,px=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,mx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,gx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_x=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,vx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ex=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ax=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Cx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Rx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Px=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ix=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Lx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Nx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ux=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ox=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,zx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Wx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,$x=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,jx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:vg,alphahash_pars_fragment:Sg,alphamap_fragment:bg,alphamap_pars_fragment:Mg,alphatest_fragment:wg,alphatest_pars_fragment:Tg,aomap_fragment:Eg,aomap_pars_fragment:Ag,batching_pars_vertex:Cg,batching_vertex:Rg,begin_vertex:Pg,beginnormal_vertex:Ig,bsdfs:Lg,iridescence_fragment:Dg,bumpmap_pars_fragment:Ng,clipping_planes_fragment:Ug,clipping_planes_pars_fragment:Fg,clipping_planes_pars_vertex:Og,clipping_planes_vertex:Bg,color_fragment:kg,color_pars_fragment:zg,color_pars_vertex:Gg,color_vertex:Vg,common:Hg,defaultnormal_vertex:Wg,displacementmap_pars_vertex:Xg,displacementmap_vertex:qg,emissivemap_fragment:Yg,emissivemap_pars_fragment:$g,colorspace_fragment:Jg,colorspace_pars_fragment:Zg,envmap_fragment:Kg,envmap_common_pars_fragment:jg,envmap_pars_fragment:Qg,envmap_pars_vertex:e0,envmap_physical_pars_fragment:h0,envmap_vertex:t0,fog_vertex:n0,fog_pars_vertex:i0,fog_fragment:s0,fog_pars_fragment:r0,gradientmap_pars_fragment:o0,lightmap_pars_fragment:a0,lights_lambert_fragment:l0,lights_lambert_pars_fragment:c0,lights_pars_begin:u0,lights_toon_fragment:d0,lights_toon_pars_fragment:f0,lights_phong_fragment:p0,lights_phong_pars_fragment:m0,lights_physical_fragment:g0,lights_physical_pars_fragment:x0,lights_fragment_begin:_0,lights_fragment_maps:y0,lights_fragment_end:v0,lightprobes_pars_fragment:S0,logdepthbuf_fragment:b0,logdepthbuf_pars_fragment:M0,logdepthbuf_pars_vertex:w0,logdepthbuf_vertex:T0,map_fragment:E0,map_pars_fragment:A0,map_particle_fragment:C0,map_particle_pars_fragment:R0,metalnessmap_fragment:P0,metalnessmap_pars_fragment:I0,morphinstance_vertex:L0,morphcolor_vertex:D0,morphnormal_vertex:N0,morphtarget_pars_vertex:U0,morphtarget_vertex:F0,normal_fragment_begin:O0,normal_fragment_maps:B0,normal_pars_fragment:k0,normal_pars_vertex:z0,normal_vertex:G0,normalmap_pars_fragment:V0,clearcoat_normal_fragment_begin:H0,clearcoat_normal_fragment_maps:W0,clearcoat_pars_fragment:X0,iridescence_pars_fragment:q0,opaque_fragment:Y0,packing:$0,premultiplied_alpha_fragment:J0,project_vertex:Z0,dithering_fragment:K0,dithering_pars_fragment:j0,roughnessmap_fragment:Q0,roughnessmap_pars_fragment:ex,shadowmap_pars_fragment:tx,shadowmap_pars_vertex:nx,shadowmap_vertex:ix,shadowmask_pars_fragment:sx,skinbase_vertex:rx,skinning_pars_vertex:ox,skinning_vertex:ax,skinnormal_vertex:lx,specularmap_fragment:cx,specularmap_pars_fragment:ux,tonemapping_fragment:hx,tonemapping_pars_fragment:dx,transmission_fragment:fx,transmission_pars_fragment:px,uv_pars_fragment:mx,uv_pars_vertex:gx,uv_vertex:xx,worldpos_vertex:_x,background_vert:yx,background_frag:vx,backgroundCube_vert:Sx,backgroundCube_frag:bx,cube_vert:Mx,cube_frag:wx,depth_vert:Tx,depth_frag:Ex,distance_vert:Ax,distance_frag:Cx,equirect_vert:Rx,equirect_frag:Px,linedashed_vert:Ix,linedashed_frag:Lx,meshbasic_vert:Dx,meshbasic_frag:Nx,meshlambert_vert:Ux,meshlambert_frag:Fx,meshmatcap_vert:Ox,meshmatcap_frag:Bx,meshnormal_vert:kx,meshnormal_frag:zx,meshphong_vert:Gx,meshphong_frag:Vx,meshphysical_vert:Hx,meshphysical_frag:Wx,meshtoon_vert:Xx,meshtoon_frag:qx,points_vert:Yx,points_frag:$x,shadow_vert:Jx,shadow_frag:Zx,sprite_vert:Kx,sprite_frag:jx},me={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new $e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new $e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},Xn={basic:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Ht([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Ht([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Ht([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new qe(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Ht([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Ht([me.points,me.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Ht([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Ht([me.common,me.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Ht([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Ht([me.sprite,me.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distance:{uniforms:Ht([me.common,me.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distance_vert,fragmentShader:ze.distance_frag},shadow:{uniforms:Ht([me.lights,me.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Xn.physical={uniforms:Ht([Xn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new $e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ne},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new $e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new $e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var Sl={r:0,b:0,g:0},Qx=new xt,kf=new Ne;kf.set(-1,0,0,0,1,0,0,0,1);function e_(n,e,t,i,s,r){let o=new qe(0),a=s===!0?0:1,l,c,h=null,d=0,u=null;function f(b){let T=b.isScene===!0?b.background:null;if(T&&T.isTexture){let M=b.backgroundBlurriness>0;T=e.get(T,M)}return T}function x(b){let T=!1,M=f(b);M===null?m(o,a):M&&M.isColor&&(m(M,1),T=!0);let P=n.xr.getEnvironmentBlendMode();P==="additive"?t.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function _(b,T){let M=f(T);M&&M.isCubeTexture?(c===void 0&&(c=new _n(new Xs(1,1,1),new Gn({name:"BackgroundCubeMaterial",uniforms:os(Xn.backgroundCube.uniforms),vertexShader:Xn.backgroundCube.vertexShader,fragmentShader:Xn.backgroundCube.fragmentShader,side:Jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(P,E,p){this.matrixWorld.copyPosition(p.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Qx.makeRotationFromEuler(T.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(kf),c.material.toneMapped=We.getTransfer(M.colorSpace)!==Ke,(h!==M||d!==M.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,h=M,d=M.version,u=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new _n(new Vr(2,2),new Gn({name:"BackgroundMaterial",uniforms:os(Xn.background.uniforms),vertexShader:Xn.background.vertexShader,fragmentShader:Xn.background.fragmentShader,side:Bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=We.getTransfer(M.colorSpace)!==Ke,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||d!==M.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,h=M,d=M.version,u=n.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,T){b.getRGB(Sl,uu(n)),t.buffers.color.setClear(Sl.r,Sl.g,Sl.b,T,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,T=1){o.set(b),a=T,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(b){a=b,m(o,a)},render:x,addToRenderList:_,dispose:g}}function t_(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=u(null),r=s,o=!1;function a(A,L,N,I,B){let V=!1,F=d(A,I,N,L);r!==F&&(r=F,c(r.object)),V=f(A,I,N,B),V&&x(A,I,N,B),B!==null&&e.update(B,n.ELEMENT_ARRAY_BUFFER),(V||o)&&(o=!1,M(A,L,N,I),B!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function l(){return n.createVertexArray()}function c(A){return n.bindVertexArray(A)}function h(A){return n.deleteVertexArray(A)}function d(A,L,N,I){let B=I.wireframe===!0,V=i[L.id];V===void 0&&(V={},i[L.id]=V);let F=A.isInstancedMesh===!0?A.id:0,K=V[F];K===void 0&&(K={},V[F]=K);let W=K[N.id];W===void 0&&(W={},K[N.id]=W);let $=W[B];return $===void 0&&($=u(l()),W[B]=$),$}function u(A){let L=[],N=[],I=[];for(let B=0;B<t;B++)L[B]=0,N[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:N,attributeDivisors:I,object:A,attributes:{},index:null}}function f(A,L,N,I){let B=r.attributes,V=L.attributes,F=0,K=N.getAttributes();for(let W in K)if(K[W].location>=0){let ne=B[W],ve=V[W];if(ve===void 0&&(W==="instanceMatrix"&&A.instanceMatrix&&(ve=A.instanceMatrix),W==="instanceColor"&&A.instanceColor&&(ve=A.instanceColor)),ne===void 0||ne.attribute!==ve||ve&&ne.data!==ve.data)return!0;F++}return r.attributesNum!==F||r.index!==I}function x(A,L,N,I){let B={},V=L.attributes,F=0,K=N.getAttributes();for(let W in K)if(K[W].location>=0){let ne=V[W];ne===void 0&&(W==="instanceMatrix"&&A.instanceMatrix&&(ne=A.instanceMatrix),W==="instanceColor"&&A.instanceColor&&(ne=A.instanceColor));let ve={};ve.attribute=ne,ne&&ne.data&&(ve.data=ne.data),B[W]=ve,F++}r.attributes=B,r.attributesNum=F,r.index=I}function _(){let A=r.newAttributes;for(let L=0,N=A.length;L<N;L++)A[L]=0}function m(A){g(A,0)}function g(A,L){let N=r.newAttributes,I=r.enabledAttributes,B=r.attributeDivisors;N[A]=1,I[A]===0&&(n.enableVertexAttribArray(A),I[A]=1),B[A]!==L&&(n.vertexAttribDivisor(A,L),B[A]=L)}function b(){let A=r.newAttributes,L=r.enabledAttributes;for(let N=0,I=L.length;N<I;N++)L[N]!==A[N]&&(n.disableVertexAttribArray(N),L[N]=0)}function T(A,L,N,I,B,V,F){F===!0?n.vertexAttribIPointer(A,L,N,B,V):n.vertexAttribPointer(A,L,N,I,B,V)}function M(A,L,N,I){_();let B=I.attributes,V=N.getAttributes(),F=L.defaultAttributeValues;for(let K in V){let W=V[K];if(W.location>=0){let $=B[K];if($===void 0&&(K==="instanceMatrix"&&A.instanceMatrix&&($=A.instanceMatrix),K==="instanceColor"&&A.instanceColor&&($=A.instanceColor)),$!==void 0){let ne=$.normalized,ve=$.itemSize,Ae=e.get($);if(Ae===void 0)continue;let Z=Ae.buffer,ge=Ae.type,be=Ae.bytesPerElement,Re=ge===n.INT||ge===n.UNSIGNED_INT||$.gpuType===Ba;if($.isInterleavedBufferAttribute){let xe=$.data,Oe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,_t=$.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let Ie=0;Ie<W.locationSize;Ie++)g(W.location+Ie,xe.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let Ie=0;Ie<W.locationSize;Ie++)m(W.location+Ie);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let Ie=0;Ie<W.locationSize;Ie++)T(W.location+Ie,ve/W.locationSize,ge,ne,Oe*be,(_t+ve/W.locationSize*Ie)*be,Re)}else{if($.isInstancedBufferAttribute){for(let xe=0;xe<W.locationSize;xe++)g(W.location+xe,$.meshPerAttribute);A.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=$.meshPerAttribute*$.count)}else for(let xe=0;xe<W.locationSize;xe++)m(W.location+xe);n.bindBuffer(n.ARRAY_BUFFER,Z);for(let xe=0;xe<W.locationSize;xe++)T(W.location+xe,ve/W.locationSize,ge,ne,ve*be,ve/W.locationSize*xe*be,Re)}}else if(F!==void 0){let ne=F[K];if(ne!==void 0)switch(ne.length){case 2:n.vertexAttrib2fv(W.location,ne);break;case 3:n.vertexAttrib3fv(W.location,ne);break;case 4:n.vertexAttrib4fv(W.location,ne);break;default:n.vertexAttrib1fv(W.location,ne)}}}}b()}function P(){C();for(let A in i){let L=i[A];for(let N in L){let I=L[N];for(let B in I){let V=I[B];for(let F in V)h(V[F].object),delete V[F];delete I[B]}}delete i[A]}}function E(A){if(i[A.id]===void 0)return;let L=i[A.id];for(let N in L){let I=L[N];for(let B in I){let V=I[B];for(let F in V)h(V[F].object),delete V[F];delete I[B]}}delete i[A.id]}function p(A){for(let L in i){let N=i[L];for(let I in N){let B=N[I];if(B[A.id]===void 0)continue;let V=B[A.id];for(let F in V)h(V[F].object),delete V[F];delete B[A.id]}}}function y(A){for(let L in i){let N=i[L],I=A.isInstancedMesh===!0?A.id:0,B=N[I];if(B!==void 0){for(let V in B){let F=B[V];for(let K in F)h(F[K].object),delete F[K];delete B[V]}delete N[I],Object.keys(N).length===0&&delete i[L]}}}function C(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:w,dispose:P,releaseStatesOfGeometry:E,releaseStatesOfObject:y,releaseStatesOfProgram:p,initAttributes:_,enableAttribute:m,disableUnusedAttributes:b}}function n_(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function i_(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(p){return!(p!==Pn&&i.convert(p)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(p){let y=p===Rn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==an&&p!==Cn&&!y&&i.convert(p)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Le("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Le("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Le("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),b=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),T=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),P=n.getParameter(n.MAX_SAMPLES),E=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:b,maxVaryings:T,maxFragmentUniforms:M,maxSamples:P,samples:E}}function s_(n){let e=this,t=null,i=0,s=!1,r=!1,o=new En,a=new Ne,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||i!==0||s;return s=u,i=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let x=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,g=n.get(d);if(!s||x===null||x.length===0||r&&!m)r?h(null):c();else{let b=r?0:i,T=b*4,M=g.clippingState||null;l.value=M,M=h(x,u,T,f);for(let P=0;P!==T;++P)M[P]=t[P];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,u,f,x){let _=d!==null?d.length:0,m=null;if(_!==0){if(m=l.value,x!==!0||m===null){let g=f+_*4,b=u.matrixWorldInverse;a.getNormalMatrix(b),(m===null||m.length<g)&&(m=new Float32Array(g));for(let T=0,M=f;T!==_;++T,M+=4)o.copy(d[T]).applyMatrix4(b,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var ro=class extends rn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new kr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Xs(5,5,5),r=new Gn({name:"CubemapFromEquirect",uniforms:os(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Jt,blending:ns});r.uniforms.tEquirect.value=t;let o=new _n(s,r),a=t.minFilter;return t.minFilter===hi&&(t.minFilter=Yt),new $s(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},xf=256,r_=3,o_=20,zf=256,Gf=16,a_=3,l_=new q,c_=new qe,Ml=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new $s(1,10,null),this._boxMesh=new _n(new Xs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=l_}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,x=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(c_));let m=new $s(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=x,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(xf,df(e))}_fromTexture(e,t){e.mapping===ss||e.mapping===Ks?this._setSize(e.image.length===0?xf:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=_f(e,!1,!1),i=Math.log2(e)-r_;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=_f(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ss||e.mapping===Ks?(this._cubemapMaterial===null&&(this._cubemapMaterial=vf()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=yf()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=u_(),this._integrationMaterial=h_());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Gf);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-a_)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(zf*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=d_());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,i),s.envMap.value=e.texture,this._renderCube(r,0,i)}};function _f(n,e,t){return new ro(n,{minFilter:hi,generateMipmaps:e,type:Rn,colorSpace:Ir,depthBuffer:t})}function oo(n,e,t){return new Gn({name:n,uniforms:e,vertexShader:ze.cube_vert,fragmentShader:t,side:Jt,blending:ns,depthTest:!1,depthWrite:!1})}function u_(){return oo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${zf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function h_(){return oo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Gf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function d_(){return oo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${o_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function yf(){return oo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function vf(){return oo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function f_(n){let e=new WeakMap,t=new WeakMap,i=null;function s(u,f=!1){return u==null?null:f?o(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Ua||f===Fa)if(e.has(u)){let x=e.get(u).texture;return a(x,u.mapping)}else{let x=u.image;if(x&&x.height>0){let _=new ro(x.height);return _.fromEquirectangularTexture(n,u),e.set(u,_),u.addEventListener("dispose",c),a(_.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,x=f===Ua||f===Fa,_=f===ss||f===Ks;if(x||_){let m=t.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return i===null&&(i=new Ml(n)),m=x?i.fromEquirectangular(u,m):i.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{let b=u.image;return x&&b&&b.height>0||_&&b&&l(b)?(i===null&&(i=new Ml(n)),m=x?i.fromEquirectangular(u):i.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,f){return f===Ua?u.mapping=ss:f===Fa&&(u.mapping=Ks),u}function l(u){let f=0,x=6;for(let _=0;_<x;_++)u[_]!==void 0&&f++;return f===x}function c(u){let f=u.target;f.removeEventListener("dispose",c);let x=e.get(f);x!==void 0&&(e.delete(f),x.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let x=t.get(f);x!==void 0&&(t.delete(f),x.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function p_(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Rr("WebGLRenderer: "+i+" extension not supported."),s}}}function m_(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(x=>delete s[x]);function a(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let m in x.attributes)e.remove(x.attributes[m]);x.removeEventListener("dispose",a),delete s[x.id],o.unregister(x);let _=r.get(x);_&&(e.remove(_),r.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function h(x){let _=x.attributes;for(let m in _)e.update(_[m],n.ARRAY_BUFFER)}function d(x){let _=x.index,m=x.attributes.position,g=0;if(m===void 0)return;let b=_!==null?_.array.length:m.array.length/3-1,T=m.count>=65535?Br:Or,M=new T(Math.ceil(b/3)*6,1),P=M.array;if(_!==null){let p=_.array;g=_.version;for(let y=0,C=0;y<b;y+=3){let w=p[y+0],A=p[y+1],L=p[y+2];P[C++]=w,P[C++]=A,P[C++]=A,P[C++]=L,P[C++]=L,P[C++]=w}}else{g=m.version;for(let p=0,y=0;p<b;p+=3){let C=p+0,w=p+1,A=p+2;P[y++]=C,P[y++]=w,P[y++]=w,P[y++]=A,P[y++]=A,P[y++]=C}}M.version=g;let E=r.get(x);E&&e.remove(E),r.set(x,M)}function u(x){let _=r.get(x);if(_){let m=x.index;m!==null&&_.version<m.version&&d(x)}else d(x);return r.get(x)}function f(){for(let x in s){let _=s[x].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function g_(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,u){n.drawElements(i,u,r,d*o),t.update(u,i,1)}function c(d,u,f){f!==0&&(n.drawElementsInstanced(i,u,r,d*o,f),t.update(u,i,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,r,d,0,f);let _=0;for(let m=0;m<f;m++)_+=u[m];t.update(_,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function x_(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:De("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function __(n,e,t){let i=new WeakMap,s=new dt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(a);if(u===void 0||u.count!==d){let C=function(){p.dispose(),i.delete(a),a.removeEventListener("dispose",C)};u!==void 0&&u.texture.dispose();let f=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],T=0;f===!0&&(T=1),x===!0&&(T=2),_===!0&&(T=3);let M=a.attributes.position.count*T,P=1;M>e.maxTextureSize&&(P=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let E=new Float32Array(M*P*4*d),p=new Nr(E,M,P,d);p.type=Cn,p.needsUpdate=!0;let y=T*4;for(let w=0;w<d;w++){let A=m[w],L=g[w],N=b[w],I=M*P*4*w;for(let B=0;B<A.count;B++){let V=B*y;f===!0&&(s.fromBufferAttribute(A,B),E[I+V+0]=s.x,E[I+V+1]=s.y,E[I+V+2]=s.z,E[I+V+3]=0),x===!0&&(s.fromBufferAttribute(L,B),E[I+V+4]=s.x,E[I+V+5]=s.y,E[I+V+6]=s.z,E[I+V+7]=0),_===!0&&(s.fromBufferAttribute(N,B),E[I+V+8]=s.x,E[I+V+9]=s.y,E[I+V+10]=s.z,E[I+V+11]=N.itemSize===4?s.w:1)}}u={count:d,texture:p,size:new $e(M,P)},i.set(a,u),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let x=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function y_(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,d=c.geometry,u=e.get(c,d);if(r.get(u)!==h&&(e.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var v_={[Hc]:"LINEAR_TONE_MAPPING",[Wc]:"REINHARD_TONE_MAPPING",[Xc]:"CINEON_TONE_MAPPING",[qc]:"ACES_FILMIC_TONE_MAPPING",[$c]:"AGX_TONE_MAPPING",[Jc]:"NEUTRAL_TONE_MAPPING",[Yc]:"CUSTOM_TONE_MAPPING"};function S_(n,e,t,i,s,r){let o=new rn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new ci;h.setAttribute("position",new qt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new qt([0,2,0,0,2,0],2));let d=new Sa({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new _n(h,d),f=new Ys(-1,1,1,-1,0,1),x=null,_=null,m=!1,g,b=null,T=[],M=!1;this.setSize=function(P,E){o.setSize(P,E),a!==null&&a.setSize(P,E),l!==null&&l.setSize(P,E);for(let p=0;p<T.length;p++){let y=T[p];y.setSize&&y.setSize(P,E)}},this.setEffects=function(P){T=P,M=T.length>0&&T[0].isRenderPass===!0;let E=o.width,p=o.height;T.length>0&&a===null&&(a=new rn(E,p,{type:Rn,depthBuffer:!1,stencilBuffer:!1}),l=new rn(E,p,{type:Rn,depthBuffer:!1,stencilBuffer:!1}));let y=s===!0&&T.some(C=>C.needsDepthTexture===!0);y!==(o.depthTexture!==null)&&(y===!0&&c===null&&(c=new ui(E,p),r===!0&&(c.format=di,c.type=rs)),o.dispose(),o.depthTexture=y?c:null,o.resolveDepthBuffer=y,o.storeMultisampledDepthBuffer=y);for(let C=0;C<T.length;C++){let w=T[C];w.setSize&&w.setSize(E,p),y&&w.needsDepthTexture===!0&&w.setDepthTexture&&w.setDepthTexture(c)}},this.begin=function(P,E){if(m||P.toneMapping===Hn&&T.length===0)return!1;if(b=E,E!==null){let p=E.width,y=E.height;(o.width!==p||o.height!==y)&&this.setSize(p,y)}return M===!1&&P.setRenderTarget(o),g=P.toneMapping,P.toneMapping=Hn,!0},this.hasRenderPass=function(){return M},this.end=function(P,E){P.toneMapping=g,m=!0;let p=o,y=a;for(let C=0;C<T.length;C++){let w=T[C];w.enabled!==!1&&(w.render(P,y,p,E),w.needsSwap!==!1&&(p=y,y=y===a?l:a))}if(x!==P.outputColorSpace||_!==P.toneMapping){x=P.outputColorSpace,_=P.toneMapping,d.defines={},We.getTransfer(x)===Ke&&(d.defines.SRGB_TRANSFER="");let C=v_[_];C&&(d.defines[C]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=p.texture,P.setRenderTarget(b),P.render(u,f),b=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var Vf=new $t,Hf=new ui(1,1),Wf=new zr(1),Xf=new Nr,qf=new ga,Yf=new kr,Sf=[],bf=[],Mf=new Float32Array(16),wf=new Float32Array(9),Tf=new Float32Array(4);function er(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Sf[s];if(r===void 0&&(r=new Float32Array(s),Sf[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Tt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Et(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Tl(n,e){let t=bf[e];t===void 0&&(t=new Int32Array(e),bf[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function b_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function M_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2fv(this.addr,e),Et(t,e)}}function w_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Tt(t,e))return;n.uniform3fv(this.addr,e),Et(t,e)}}function T_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4fv(this.addr,e),Et(t,e)}}function E_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Et(t,e)}else{if(Tt(t,i))return;Tf.set(i),n.uniformMatrix2fv(this.addr,!1,Tf),Et(t,i)}}function A_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Et(t,e)}else{if(Tt(t,i))return;wf.set(i),n.uniformMatrix3fv(this.addr,!1,wf),Et(t,i)}}function C_(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Et(t,e)}else{if(Tt(t,i))return;Mf.set(i),n.uniformMatrix4fv(this.addr,!1,Mf),Et(t,i)}}function R_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function P_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2iv(this.addr,e),Et(t,e)}}function I_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;n.uniform3iv(this.addr,e),Et(t,e)}}function L_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4iv(this.addr,e),Et(t,e)}}function D_(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function N_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2uiv(this.addr,e),Et(t,e)}}function U_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;n.uniform3uiv(this.addr,e),Et(t,e)}}function F_(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4uiv(this.addr,e),Et(t,e)}}function El(n){return n.version===0&&(n.compareFunction=ou,n.needsUpdate=!0),n}function O_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=El(Hf):r=Vf,t.setTexture2D(e||r,s)}function B_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||qf,s)}function k_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=El(Wf):r=Yf,t.setTextureCube(e||r,s)}function z_(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Xf,s)}function G_(n){switch(n){case 5126:return b_;case 35664:return M_;case 35665:return w_;case 35666:return T_;case 35674:return E_;case 35675:return A_;case 35676:return C_;case 5124:case 35670:return R_;case 35667:case 35671:return P_;case 35668:case 35672:return I_;case 35669:case 35673:return L_;case 5125:return D_;case 36294:return N_;case 36295:return U_;case 36296:return F_;case 35678:case 36198:case 36298:case 36306:case 35682:return O_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return k_;case 36289:case 36303:case 36311:case 36292:return z_}}function V_(n,e){n.uniform1fv(this.addr,e)}function H_(n,e){let t=er(e,this.size,2);n.uniform2fv(this.addr,t)}function W_(n,e){let t=er(e,this.size,3);n.uniform3fv(this.addr,t)}function X_(n,e){let t=er(e,this.size,4);n.uniform4fv(this.addr,t)}function q_(n,e){let t=er(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Y_(n,e){let t=er(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function $_(n,e){let t=er(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function J_(n,e){n.uniform1iv(this.addr,e)}function Z_(n,e){n.uniform2iv(this.addr,e)}function K_(n,e){n.uniform3iv(this.addr,e)}function j_(n,e){n.uniform4iv(this.addr,e)}function Q_(n,e){n.uniform1uiv(this.addr,e)}function ey(n,e){n.uniform2uiv(this.addr,e)}function ty(n,e){n.uniform3uiv(this.addr,e)}function ny(n,e){n.uniform4uiv(this.addr,e)}function iy(n,e,t){let i=this.cache,s=e.length,r=Tl(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=El(Hf):o=Vf;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function sy(n,e,t){let i=this.cache,s=e.length,r=Tl(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||qf,r[o])}function ry(n,e,t){let i=this.cache,s=e.length,r=Tl(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=El(Wf):o=Yf;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function oy(n,e,t){let i=this.cache,s=e.length,r=Tl(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),Et(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Xf,r[o])}function ay(n){switch(n){case 5126:return V_;case 35664:return H_;case 35665:return W_;case 35666:return X_;case 35674:return q_;case 35675:return Y_;case 35676:return $_;case 5124:case 35670:return J_;case 35667:case 35671:return Z_;case 35668:case 35672:return K_;case 35669:case 35673:return j_;case 5125:return Q_;case 36294:return ey;case 36295:return ty;case 36296:return ny;case 35678:case 36198:case 36298:case 36306:case 35682:return iy;case 35679:case 36299:case 36307:return sy;case 35680:case 36300:case 36308:case 36293:return ry;case 36289:case 36303:case 36311:case 36292:return oy}}var gu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=G_(t.type)}},xu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ay(t.type)}},_u=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},pu=/(\w+)(\])?(\[|\.)?/g;function Ef(n,e){n.seq.push(e),n.map[e.id]=e}function ly(n,e,t){let i=n.name,s=i.length;for(pu.lastIndex=0;;){let r=pu.exec(i),o=pu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Ef(t,c===void 0?new gu(a,n,e):new xu(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new _u(a),Ef(t,d)),t=d}}}var Qs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);ly(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function Af(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var cy=37297,uy=0;function hy(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var Cf=new Ne;function dy(n){We._getMatrix(Cf,We.workingColorSpace,n);let e=`mat3( ${Cf.elements.map(t=>t.toFixed(4))} )`;switch(We.getTransfer(n)){case Lr:return[e,"LinearTransferOETF"];case Ke:return[e,"sRGBTransferOETF"];default:return Le("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Rf(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+hy(n.getShaderSource(e),a)}else return r}function fy(n,e){let t=dy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var py={[Hc]:"Linear",[Wc]:"Reinhard",[Xc]:"Cineon",[qc]:"ACESFilmic",[$c]:"AgX",[Jc]:"Neutral",[Yc]:"Custom"};function my(n,e){let t=py[e];return t===void 0?(Le("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var bl=new q;function gy(){We.getLuminanceCoefficients(bl);let n=bl.x.toFixed(4),e=bl.y.toFixed(4),t=bl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(so).join(`
`)}function _y(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function yy(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function so(n){return n!==""}function Pf(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function If(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var vy=/^[ \t]*#include +<([\w\d./]+)>/gm;function yu(n){return n.replace(vy,Sy)}function Sy(n,e){let t=ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return yu(t)}var by=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Lf(n){return n.replace(by,My)}function My(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Df(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var wy={[$r]:"SHADOWMAP_TYPE_PCF",[Js]:"SHADOWMAP_TYPE_VSM"};function Ty(n){return wy[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ey={[Ks]:"ENVMAP_MODE_REFRACTION"};function Ay(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Ey[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Cy={[Vc]:"ENVMAP_BLENDING_MULTIPLY",[Jd]:"ENVMAP_BLENDING_MIX",[Zd]:"ENVMAP_BLENDING_ADD"};function Ry(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Cy[n.combine]||"ENVMAP_BLENDING_NONE"}function Py(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Ty(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Ay(t),d=Ry(t),u=xy(t),f=_y(r),x=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(so).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(so).join(`
`),m.length>0&&(m+=`
`)):(_=[Df(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(so).join(`
`),m=[Df(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Hn?"#define TONE_MAPPING":"",t.toneMapping!==Hn?ze.tonemapping_pars_fragment:"",t.toneMapping!==Hn?my("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,fy("linearToOutputTexel",t.outputColorSpace),gy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(so).join(`
`)),o=yu(o),o=Pf(o,t),o=If(o,t),a=yu(a),a=Pf(a,t),a=If(a,t),o=Lf(o),a=Lf(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===au?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===au?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let b=g+_+o,T=g+m+a,M=Af(s,s.VERTEX_SHADER,b),P=Af(s,s.FRAGMENT_SHADER,T);s.attachShader(x,M),s.attachShader(x,P),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(w){if(n.debug.checkShaderErrors){let A=s.getProgramInfoLog(x)||"",L=s.getShaderInfoLog(M)||"",N=s.getShaderInfoLog(P)||"",I=A.trim(),B=L.trim(),V=N.trim(),F=!0,K=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(F=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,M,P);else{let W=Rf(s,M,"vertex"),$=Rf(s,P,"fragment");De("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+I+`
`+W+`
`+$)}else I!==""?Le("WebGLProgram: Program Info Log:",I):(B===""||V==="")&&(K=!1);K&&(w.diagnostics={runnable:F,programLog:I,vertexShader:{log:B,prefix:_},fragmentShader:{log:V,prefix:m}})}s.deleteShader(M),s.deleteShader(P),p=new Qs(s,x),y=yy(s,x)}let p;this.getUniforms=function(){return p===void 0&&E(this),p};let y;this.getAttributes=function(){return y===void 0&&E(this),y};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=s.getProgramParameter(x,cy)),C},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=uy++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=P,this}var Iy=0,vu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Su(e),t.set(e,i)),i}},Su=class{constructor(e){this.id=Iy++,this.code=e,this.usedTimes=0}};function Ly(n){return n===ki||n===eo||n===to}function Dy(n,e,t,i,s,r){let o=new Ur,a=new vu,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(p){return l.add(p),p===0?"uv":`uv${p}`}function x(p,y,C,w,A,L){let N=w.fog,I=A.geometry,B=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?w.environment:null,V=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,F=e.get(p.envMap||B,V),K=u[p.type],W=i.precision;p.precision!==null&&(W=i.getMaxPrecision(p.precision),W!==p.precision&&Le("WebGLProgram.getParameters:",p.precision,"not supported, using",W,"instead."));let $=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ne=$!==void 0?$.length:0,ve=0;I.morphAttributes.position!==void 0&&(ve=1),I.morphAttributes.normal!==void 0&&(ve=2),I.morphAttributes.color!==void 0&&(ve=3);let Ae,Z,ge,be;if(K){let pe=Xn[K];Ae=pe.vertexShader,Z=pe.fragmentShader}else{Ae=p.vertexShader,Z=p.fragmentShader;let pe=a.getVertexShaderStage(p),et=a.getFragmentShaderStage(p);a.update(p,pe,et),ge=pe.id,be=et.id}let Re=n.getRenderTarget(),xe=n.state.buffers.depth.getReversed(),Oe=A.isInstancedMesh===!0,_t=A.isBatchedMesh===!0,Ie=!!p.map,Qe=!!p.matcap,nt=!!F,Ge=nt&&F.isPMREMTexture===!0,Ut=!!p.aoMap,bt=!!p.lightMap,Qt=!!p.bumpMap&&p.wireframe===!1,ut=!!p.normalMap,Nn=!!p.displacementMap,Rt=!!p.emissiveMap,hn=!!p.metalnessMap,dn=!!p.roughnessMap,fn=p.anisotropy>0,O=p.clearcoat>0,pn=p.diffuseRoughness>0,lt=p.dispersion>0,ct=p.retroreflectivity>0,fe=p.iridescence>0,Mt=p.sheen>0,Pe=p.transmission>0,Ue=fn&&!!p.anisotropyMap,R=O&&!!p.clearcoatMap,v=O&&!!p.clearcoatNormalMap,z=O&&!!p.clearcoatRoughnessMap,ie=pn&&!!p.diffuseRoughnessMap,te=fe&&!!p.iridescenceMap,oe=fe&&!!p.iridescenceThicknessMap,he=Mt&&!!p.sheenColorMap,J=Mt&&!!p.sheenRoughnessMap,j=!!p.specularMap,le=!!p.specularColorMap,D=!!p.specularIntensityMap,ee=Pe&&!!p.transmissionMap,Y=Pe&&!!p.thicknessMap,ce=!!p.gradientMap,re=!!p.alphaMap,ae=p.alphaTest>0,Ee=!!p.alphaHash,ke=!!p.extensions,se=Hn;p.toneMapped&&(Re===null||Re.isXRRenderTarget===!0)&&(se=n.toneMapping);let Ce=Ge?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,Be={shaderID:K,shaderType:p.type,shaderName:p.name,vertexShader:Ae,fragmentShader:Z,defines:p.defines,customVertexShaderID:ge,customFragmentShaderID:be,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:W,batching:_t,batchingColor:_t&&A._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&A.instanceColor!==null,instancingMorph:Oe&&A.morphTexture!==null,outputColorSpace:Re===null?n.outputColorSpace:Re.isXRRenderTarget===!0?Re.texture.colorSpace:We.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Ie,matcap:Qe,envMap:nt,envMapMode:nt&&F.mapping,envMapPMREM:Ge,envMapMaxLod:Ge?Ce.length-1:null,envMapSize:Ge?Ce[0].width:null,aoMap:Ut,lightMap:bt,bumpMap:Qt,normalMap:ut,displacementMap:Nn,emissiveMap:Rt,normalMapObjectSpace:ut&&p.normalMapType===Qd,normalMapTangentSpace:ut&&p.normalMapType===vl,packedNormalMap:ut&&p.normalMapType===vl&&Ly(p.normalMap.format),metalnessMap:hn,roughnessMap:dn,anisotropy:fn,anisotropyMap:Ue,clearcoat:O,clearcoatMap:R,clearcoatNormalMap:v,clearcoatRoughnessMap:z,diffuseRoughness:pn,diffuseRoughnessMap:ie,dispersion:lt,retroreflection:ct,iridescence:fe,iridescenceMap:te,iridescenceThicknessMap:oe,sheen:Mt,sheenColorMap:he,sheenRoughnessMap:J,specularMap:j,specularColorMap:le,specularIntensityMap:D,transmission:Pe,transmissionMap:ee,thicknessMap:Y,gradientMap:ce,opaque:p.transparent===!1&&p.blending===Zs&&p.alphaToCoverage===!1,alphaMap:re,alphaTest:ae,alphaHash:Ee,combine:p.combine,mapUv:Ie&&f(p.map.channel),aoMapUv:Ut&&f(p.aoMap.channel),lightMapUv:bt&&f(p.lightMap.channel),bumpMapUv:Qt&&f(p.bumpMap.channel),normalMapUv:ut&&f(p.normalMap.channel),displacementMapUv:Nn&&f(p.displacementMap.channel),emissiveMapUv:Rt&&f(p.emissiveMap.channel),metalnessMapUv:hn&&f(p.metalnessMap.channel),roughnessMapUv:dn&&f(p.roughnessMap.channel),anisotropyMapUv:Ue&&f(p.anisotropyMap.channel),clearcoatMapUv:R&&f(p.clearcoatMap.channel),clearcoatNormalMapUv:v&&f(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&f(p.diffuseRoughnessMap.channel),iridescenceMapUv:te&&f(p.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&f(p.iridescenceThicknessMap.channel),sheenColorMapUv:he&&f(p.sheenColorMap.channel),sheenRoughnessMapUv:J&&f(p.sheenRoughnessMap.channel),specularMapUv:j&&f(p.specularMap.channel),specularColorMapUv:le&&f(p.specularColorMap.channel),specularIntensityMapUv:D&&f(p.specularIntensityMap.channel),transmissionMapUv:ee&&f(p.transmissionMap.channel),thicknessMapUv:Y&&f(p.thicknessMap.channel),alphaMapUv:re&&f(p.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(ut||fn),vertexNormals:!!I.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:A.isPoints===!0&&!!I.attributes.uv&&(Ie||re),fog:!!N,useFog:p.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||I.attributes.normal===void 0&&ut===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:xe,skinning:A.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:ve,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numLightProbeGrids:L.filter(pe=>pe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:se,decodeVideoTexture:Ie&&p.map.isVideoTexture===!0&&We.getTransfer(p.map.colorSpace)===Ke,decodeVideoTextureEmissive:Rt&&p.emissiveMap.isVideoTexture===!0&&We.getTransfer(p.emissiveMap.colorSpace)===Ke,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===Vn,flipSided:p.side===Jt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:ke&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&p.extensions.multiDraw===!0||_t)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Be.vertexUv1s=l.has(1),Be.vertexUv2s=l.has(2),Be.vertexUv3s=l.has(3),l.clear(),Be}function _(p){let y=[];if(p.shaderID?y.push(p.shaderID):(y.push(p.customVertexShaderID),y.push(p.customFragmentShaderID)),p.defines!==void 0)for(let C in p.defines)y.push(C),y.push(p.defines[C]);return p.isRawShaderMaterial===!1&&(m(y,p),g(y,p),y.push(n.outputColorSpace)),y.push(p.customProgramCacheKey),y.join()}function m(p,y){p.push(y.precision),p.push(y.outputColorSpace),p.push(y.envMapMode),p.push(y.envMapPMREM),p.push(y.envMapMaxLod),p.push(y.envMapSize),p.push(y.mapUv),p.push(y.alphaMapUv),p.push(y.lightMapUv),p.push(y.aoMapUv),p.push(y.bumpMapUv),p.push(y.normalMapUv),p.push(y.displacementMapUv),p.push(y.emissiveMapUv),p.push(y.metalnessMapUv),p.push(y.roughnessMapUv),p.push(y.anisotropyMapUv),p.push(y.clearcoatMapUv),p.push(y.clearcoatNormalMapUv),p.push(y.clearcoatRoughnessMapUv),p.push(y.diffuseRoughnessMapUv),p.push(y.iridescenceMapUv),p.push(y.iridescenceThicknessMapUv),p.push(y.sheenColorMapUv),p.push(y.sheenRoughnessMapUv),p.push(y.specularMapUv),p.push(y.specularColorMapUv),p.push(y.specularIntensityMapUv),p.push(y.transmissionMapUv),p.push(y.thicknessMapUv),p.push(y.combine),p.push(y.fogExp2),p.push(y.sizeAttenuation),p.push(y.morphTargetsCount),p.push(y.numSunLights),p.push(y.numDirLights),p.push(y.numPointLights),p.push(y.numSpotLights),p.push(y.numSpotLightMaps),p.push(y.numHemiLights),p.push(y.numRectAreaLights),p.push(y.numSunLightShadows),p.push(y.numDirLightShadows),p.push(y.numPointLightShadows),p.push(y.numSpotLightShadows),p.push(y.numSpotLightShadowsWithMaps),p.push(y.numLightProbes),p.push(y.numLightProbeGrids),p.push(y.shadowMapType),p.push(y.toneMapping),p.push(y.numClippingPlanes),p.push(y.numClipIntersection),p.push(y.depthPacking)}function g(p,y){o.disableAll(),y.instancing&&o.enable(0),y.instancingColor&&o.enable(1),y.instancingMorph&&o.enable(2),y.matcap&&o.enable(3),y.envMap&&o.enable(4),y.normalMapObjectSpace&&o.enable(5),y.normalMapTangentSpace&&o.enable(6),y.clearcoat&&o.enable(7),y.iridescence&&o.enable(8),y.alphaTest&&o.enable(9),y.vertexColors&&o.enable(10),y.vertexAlphas&&o.enable(11),y.vertexUv1s&&o.enable(12),y.vertexUv2s&&o.enable(13),y.vertexUv3s&&o.enable(14),y.vertexTangents&&o.enable(15),y.anisotropy&&o.enable(16),y.alphaHash&&o.enable(17),y.batching&&o.enable(18),y.dispersion&&o.enable(19),y.retroreflection&&o.enable(24),y.diffuseRoughness&&o.enable(25),y.batchingColor&&o.enable(20),y.gradientMap&&o.enable(21),y.packedNormalMap&&o.enable(22),y.vertexNormals&&o.enable(23),p.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reversedDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),y.numLightProbeGrids>0&&o.enable(22),y.hasPositionAttribute&&o.enable(23),p.push(o.mask)}function b(p){let y=u[p.type],C;if(y){let w=Xn[y];C=pf.clone(w.uniforms)}else C=p.uniforms;return C}function T(p,y){let C=h.get(y);return C!==void 0?++C.usedTimes:(C=new Py(n,y,p,s),c.push(C),h.set(y,C)),C}function M(p){if(--p.usedTimes===0){let y=c.indexOf(p);c[y]=c[c.length-1],c.pop(),h.delete(p.cacheKey),p.destroy()}}function P(p){a.remove(p)}function E(){a.dispose()}return{getParameters:x,getProgramCacheKey:_,getUniforms:b,acquireProgram:T,releaseProgram:M,releaseShaderCache:P,programs:c,dispose:E}}function Ny(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Uy(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Nf(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Uf(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function a(u,f,x,_,m,g){let b=n[e];return b===void 0?(b={id:u.id,object:u,geometry:f,material:x,materialVariant:o(u),groupOrder:_,renderOrder:u.renderOrder,z:m,group:g},n[e]=b):(b.id=u.id,b.object=u,b.geometry=f,b.material=x,b.materialVariant=o(u),b.groupOrder=_,b.renderOrder=u.renderOrder,b.z=m,b.group=g),e++,b}function l(u,f,x,_,m,g,b){b.reversedDepth===!0&&(m=-m);let T=a(u,f,x,_,m,g);x.transmission>0?i.push(T):x.transparent===!0?s.push(T):t.push(T)}function c(u,f,x,_,m,g){let b=a(u,f,x,_,m,g);x.transmission>0?i.unshift(b):x.transparent===!0?s.unshift(b):t.unshift(b)}function h(u,f){t.length>1&&t.sort(u||Uy),i.length>1&&i.sort(f||Nf),s.length>1&&s.sort(f||Nf)}function d(){for(let u=e,f=n.length;u<f;u++){let x=n[u];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function Fy(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new Uf,n.set(i,[o])):s>=r.length?(o=new Uf,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Oy(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new q,color:new qe};break;case"SpotLight":t={position:new q,direction:new q,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new q,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new q,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new q,halfWidth:new q,halfHeight:new q};break}return n[e.id]=t,t}}}function By(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var ky=0;function zy(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Gy(n){let e=new Oy,t=By(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new q);let s=new q,r=new xt,o=new xt;function a(c){let h=0,d=0,u=0;for(let L=0;L<9;L++)i.probe[L].set(0,0,0);let f=0,x=0,_=0,m=0,g=0,b=0,T=0,M=0,P=0,E=0,p=0,y=0,C=0,w=0;c.sort(zy);for(let L=0,N=c.length;L<N;L++){let I=c[L],B=I.color,V=I.intensity,F=I.distance,K=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===ki?K=I.shadow.map.texture:K=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=B.r*V,d+=B.g*V,u+=B.b*V;else if(I.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(I.sh.coefficients[W],V);w++}else if(I.isSunLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let $=I.shadow,ne=t.get(I);ne.shadowIntensity=$.intensity,ne.shadowBias=$.bias,ne.shadowNormalBias=$.normalBias,ne.shadowRadius=$.radius,ne.shadowMapSize.copy($.mapSize).multiply($.getFrameExtents()),i.sunShadow[x]=ne,i.sunShadowMap[x]=K;let ve=$.getViewportCount();for(let Ae=0;Ae<ve;Ae++)i.sunShadowMatrix[_+Ae]=$.getMatrix(Ae),i.sunShadowCascade[_+Ae]=$._cascadeData[Ae];_+=ve,x++}i.sun[f]=W,f++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let $=I.shadow,ne=t.get(I);ne.shadowIntensity=$.intensity,ne.shadowBias=$.bias,ne.shadowNormalBias=$.normalBias,ne.shadowRadius=$.radius,ne.shadowMapSize=$.mapSize,i.directionalShadow[m]=ne,i.directionalShadowMap[m]=K,i.directionalShadowMatrix[m]=I.shadow.matrix,P++}i.directional[m]=W,m++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(B).multiplyScalar(V),W.distance=F,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[b]=W;let $=I.shadow;if(I.map&&(i.spotLightMap[y]=I.map,y++,$.updateMatrices(I),I.castShadow&&C++),i.spotLightMatrix[b]=$.matrix,I.castShadow){let ne=t.get(I);ne.shadowIntensity=$.intensity,ne.shadowBias=$.bias,ne.shadowNormalBias=$.normalBias,ne.shadowRadius=$.radius,ne.shadowMapSize=$.mapSize,i.spotShadow[b]=ne,i.spotShadowMap[b]=K,p++}b++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(B).multiplyScalar(V),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[T]=W,T++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let $=I.shadow,ne=t.get(I);ne.shadowIntensity=$.intensity,ne.shadowBias=$.bias,ne.shadowNormalBias=$.normalBias,ne.shadowRadius=$.radius,ne.shadowMapSize=$.mapSize,ne.shadowCameraNear=$.camera.near,ne.shadowCameraFar=$.camera.far,i.pointShadow[g]=ne,i.pointShadowMap[g]=K,i.pointShadowMatrix[g]=I.shadow.matrix,E++}i.point[g]=W,g++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(V),W.groundColor.copy(I.groundColor).multiplyScalar(V),i.hemi[M]=W,M++}}T>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let A=i.hash;(A.sunLength!==f||A.directionalLength!==m||A.pointLength!==g||A.spotLength!==b||A.rectAreaLength!==T||A.hemiLength!==M||A.numSunShadows!==x||A.numDirectionalShadows!==P||A.numPointShadows!==E||A.numSpotShadows!==p||A.numSpotMaps!==y||A.numLightProbes!==w)&&(i.sun.length=f,i.directional.length=m,i.spot.length=b,i.rectArea.length=T,i.point.length=g,i.hemi.length=M,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=P,i.directionalShadowMap.length=P,i.directionalShadowMatrix.length=P,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=p,i.spotShadowMap.length=p,i.spotLightMatrix.length=p+y-C,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=w,A.sunLength=f,A.directionalLength=m,A.pointLength=g,A.spotLength=b,A.rectAreaLength=T,A.hemiLength=M,A.numSunShadows=x,A.numDirectionalShadows=P,A.numPointShadows=E,A.numSpotShadows=p,A.numSpotMaps=y,A.numLightProbes=w,i.version=ky++)}function l(c,h){let d=0,u=0,f=0,x=0,_=0,m=0,g=h.matrixWorldInverse;for(let b=0,T=c.length;b<T;b++){let M=c[b];if(M.isSunLight){let P=i.sun[d];P.direction.setFromMatrixPosition(M.matrixWorld),P.direction.transformDirection(g),d++}else if(M.isDirectionalLight){let P=i.directional[u];P.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(g),u++}else if(M.isSpotLight){let P=i.spot[x];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(g),P.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(g),x++}else if(M.isRectAreaLight){let P=i.rectArea[_];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),P.halfWidth.set(M.width*.5,0,0),P.halfHeight.set(0,M.height*.5,0),P.halfWidth.applyMatrix4(o),P.halfHeight.applyMatrix4(o),_++}else if(M.isPointLight){let P=i.point[f];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let P=i.hemi[m];P.direction.setFromMatrixPosition(M.matrixWorld),P.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function Ff(n){let e=new Gy(n),t=[],i=[],s=[];function r(d){h.camera=d,t.length=0,i.length=0,s.length=0}function o(d){d.isLightProbeGrid?s.push(d):t.push(d)}function a(d){i.push(d)}function l(){e.setup(t),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Vy(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Ff(n),e.set(s,[a])):r>=o.length?(a=new Ff(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var Hy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Xy=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],qy=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],Of=new xt,io=new q,mu=new q;function Yy(n,e,t){let i=new ts,s=new $e,r=new $e,o=new dt,a=new ba,l=new Ma,c={},h=t.maxTextureSize,d={[Bi]:Jt,[Jt]:Bi,[Vn]:Vn},u=new Gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new $e},radius:{value:4}},vertexShader:Hy,fragmentShader:Wy}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let x=new ci;x.setAttribute("position",new Bn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new _n(x,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$r;let g=this.type;this.render=function(E,p,y){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===Pd&&(Le("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=$r);let C=n.getRenderTarget(),w=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),L=n.state;L.setBlending(ns),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let N=g!==this.type;N&&p.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(B=>B.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,B=E.length;I<B;I++){let V=E[I],F=V.shadow;if(F===void 0){Le("WebGLShadowMap:",V,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let K=F.getFrameExtents();s.multiply(K),r.copy(F.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/K.x),s.x=r.x*K.x,F.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/K.y),s.y=r.y*K.y,F.mapSize.y=r.y));let W=n.state.buffers.depth.getReversed();if(F.camera._reversedDepth=W,F.map===null||N===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Js){if(V.isPointLight){Le("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new rn(s.x,s.y,{format:ki,type:Rn,minFilter:Yt,magFilter:Yt,generateMipmaps:!1}),F.map.texture.name=V.name+".shadowMap",F.map.depthTexture=new ui(s.x,s.y,Cn),F.map.depthTexture.name=V.name+".shadowMapDepth",F.map.depthTexture.format=li,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Dt,F.map.depthTexture.magFilter=Dt}else V.isPointLight?(F.map=new ro(s.x),F.map.depthTexture=new zr(s.x,An)):(F.map=new rn(s.x,s.y),F.map.depthTexture=new ui(s.x,s.y,An)),F.map.depthTexture.name=V.name+".shadowMap",F.map.depthTexture.format=li,this.type===$r?(F.map.depthTexture.compareFunction=W?ru:su,F.map.depthTexture.minFilter=Yt,F.map.depthTexture.magFilter=Yt):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Dt,F.map.depthTexture.magFilter=Dt);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);let $=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();V.isPointLight!==!0&&F.updateMatrices(V,y);let ne=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:y.layers;for(let ve=0;ve<$;ve++){let Ae=F.getCamera(ve);if(V.isPointLight){let Z=F.camera,ge=F.matrix,be=V.distance||Z.far;be!==Z.far&&(Z.far=be,Z.updateProjectionMatrix()),io.setFromMatrixPosition(V.matrixWorld),Z.position.copy(io),mu.copy(Z.position),mu.add(Xy[ve]),Z.up.copy(qy[ve]),Z.lookAt(mu),Z.updateMatrixWorld(),ge.makeTranslation(-io.x,-io.y,-io.z),Of.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Of,Z.coordinateSystem,Z.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)n.setRenderTarget(F.map,ve),n.clear();else{ve===0&&(n.setRenderTarget(F.map),n.clear());let Z=F.getViewport(ve);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),L.viewport(o)}i=F.getFrustum(ve),M(p,y,Ae,V,ne,this.type)}F.isPointLightShadow!==!0&&this.type===Js&&b(F,y),F.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(C,w,A)};function b(E,p){let y=e.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new rn(s.x,s.y,{format:ki,type:Rn}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),u.uniforms.shadow_pass.value=E.map.depthTexture,u.uniforms.resolution.value.set(E.map.width,E.map.height),u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(p,null,y,u,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(p,null,y,f,_,null)}function T(E,p,y,C){let w=null,A=y.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(A!==void 0)w=A;else if(w=y.isPointLight===!0?l:a,n.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let L=w.uuid,N=p.uuid,I=c[L];I===void 0&&(I={},c[L]=I);let B=I[N];B===void 0&&(B=w.clone(),I[N]=B,p.addEventListener("dispose",P)),w=B}if(w.visible=p.visible,w.wireframe=p.wireframe,C===Js?w.side=p.shadowSide!==null?p.shadowSide:p.side:w.side=p.shadowSide!==null?p.shadowSide:d[p.side],w.alphaMap=p.alphaMap,w.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,w.map=p.map,w.clipShadows=p.clipShadows,w.clippingPlanes=p.clippingPlanes,w.clipIntersection=p.clipIntersection,w.displacementMap=p.displacementMap,w.displacementScale=p.displacementScale,w.displacementBias=p.displacementBias,w.wireframeLinewidth=p.wireframeLinewidth,w.linewidth=p.linewidth,y.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let L=n.properties.get(w);L.light=y}return w}function M(E,p,y,C,w,A){if(E.visible===!1)return;if(E.layers.test(w)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&A===Js)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,E.matrixWorld);let I=e.update(E),B=E.material;if(Array.isArray(B)){let V=I.groups;for(let F=0,K=V.length;F<K;F++){let W=V[F],$=B[W.materialIndex];if($&&$.visible){let ne=T(E,$,C,A);E.onBeforeShadow(n,E,p,y,I,ne,W),n.renderBufferDirect(y,null,I,ne,E,W),E.onAfterShadow(n,E,p,y,I,ne,W)}}}else if(B.visible){let V=T(E,B,C,A);E.onBeforeShadow(n,E,p,y,I,V,null),n.renderBufferDirect(y,null,I,V,E,null),E.onAfterShadow(n,E,p,y,I,V,null)}}let N=E.children;for(let I=0,B=N.length;I<B;I++)M(N[I],p,y,C,w,A)}function P(E){E.target.removeEventListener("dispose",P);for(let y in c){let C=c[y],w=E.target.uuid;w in C&&(C[w].dispose(),delete C[w])}}}function $y(n,e){function t(){let D=!1,ee=new dt,Y=null,ce=new dt(0,0,0,0);return{setMask:function(re){Y!==re&&!D&&(n.colorMask(re,re,re,re),Y=re)},setLocked:function(re){D=re},setClear:function(re,ae,Ee,ke,se){se===!0&&(re*=ke,ae*=ke,Ee*=ke),ee.set(re,ae,Ee,ke),ce.equals(ee)===!1&&(n.clearColor(re,ae,Ee,ke),ce.copy(ee))},reset:function(){D=!1,Y=null,ce.set(-1,0,0,0)}}}function i(){let D=!1,ee=!1,Y=null,ce=null,re=null;return{setReversed:function(ae){if(ee!==ae){let Ee=e.get("EXT_clip_control");ae?Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.ZERO_TO_ONE_EXT):Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.NEGATIVE_ONE_TO_ONE_EXT),ee=ae;let ke=re;re=null,this.setClear(ke)}},getReversed:function(){return ee},setTest:function(ae){ae?xe(n.DEPTH_TEST):Oe(n.DEPTH_TEST)},setMask:function(ae){Y!==ae&&!D&&(n.depthMask(ae),Y=ae)},setFunc:function(ae){if(ee&&(ae=hf[ae]),ce!==ae){switch(ae){case ia:n.depthFunc(n.NEVER);break;case sa:n.depthFunc(n.ALWAYS);break;case ra:n.depthFunc(n.LESS);break;case ks:n.depthFunc(n.LEQUAL);break;case oa:n.depthFunc(n.EQUAL);break;case aa:n.depthFunc(n.GEQUAL);break;case la:n.depthFunc(n.GREATER);break;case ca:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ce=ae}},setLocked:function(ae){D=ae},setClear:function(ae){re!==ae&&(re=ae,ee&&(ae=1-ae),n.clearDepth(ae))},reset:function(){D=!1,Y=null,ce=null,re=null,ee=!1}}}function s(){let D=!1,ee=null,Y=null,ce=null,re=null,ae=null,Ee=null,ke=null,se=null;return{setTest:function(Ce){D||(Ce?xe(n.STENCIL_TEST):Oe(n.STENCIL_TEST))},setMask:function(Ce){ee!==Ce&&!D&&(n.stencilMask(Ce),ee=Ce)},setFunc:function(Ce,Be,pe){(Y!==Ce||ce!==Be||re!==pe)&&(n.stencilFunc(Ce,Be,pe),Y=Ce,ce=Be,re=pe)},setOp:function(Ce,Be,pe){(ae!==Ce||Ee!==Be||ke!==pe)&&(n.stencilOp(Ce,Be,pe),ae=Ce,Ee=Be,ke=pe)},setLocked:function(Ce){D=Ce},setClear:function(Ce){se!==Ce&&(n.clearStencil(Ce),se=Ce)},reset:function(){D=!1,ee=null,Y=null,ce=null,re=null,ae=null,Ee=null,ke=null,se=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,x=[],_=null,m=!1,g=null,b=null,T=null,M=null,P=null,E=null,p=null,y=new qe(0,0,0),C=0,w=!1,A=null,L=null,N=null,I=null,B=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,K=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(W)[1]),F=K>=1):W.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),F=K>=2);let $=null,ne={},ve=n.getParameter(n.SCISSOR_BOX),Ae=n.getParameter(n.VIEWPORT),Z=new dt().fromArray(ve),ge=new dt().fromArray(Ae);function be(D,ee,Y,ce){let re=new Uint8Array(4),ae=n.createTexture();n.bindTexture(D,ae),n.texParameteri(D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(D,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ee=0;Ee<Y;Ee++)D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY?n.texImage3D(ee,0,n.RGBA,1,1,ce,0,n.RGBA,n.UNSIGNED_BYTE,re):n.texImage2D(ee+Ee,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,re);return ae}let Re={};Re[n.TEXTURE_2D]=be(n.TEXTURE_2D,n.TEXTURE_2D,1),Re[n.TEXTURE_CUBE_MAP]=be(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Re[n.TEXTURE_2D_ARRAY]=be(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Re[n.TEXTURE_3D]=be(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xe(n.DEPTH_TEST),o.setFunc(ks),Qt(!1),ut(Fc),xe(n.CULL_FACE),Ut(ns);function xe(D){h[D]!==!0&&(n.enable(D),h[D]=!0)}function Oe(D){h[D]!==!1&&(n.disable(D),h[D]=!1)}function _t(D,ee){return u[D]!==ee?(n.bindFramebuffer(D,ee),u[D]=ee,D===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ee),D===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ie(D,ee){let Y=x,ce=!1;if(D){Y=f.get(ee),Y===void 0&&(Y=[],f.set(ee,Y));let re=D.textures;if(Y.length!==re.length||Y[0]!==n.COLOR_ATTACHMENT0){for(let ae=0,Ee=re.length;ae<Ee;ae++)Y[ae]=n.COLOR_ATTACHMENT0+ae;Y.length=re.length,ce=!0}}else Y[0]!==n.BACK&&(Y[0]=n.BACK,ce=!0);ce&&n.drawBuffers(Y)}function Qe(D){return _!==D?(n.useProgram(D),_=D,!0):!1}let nt={[is]:n.FUNC_ADD,[Ld]:n.FUNC_SUBTRACT,[Dd]:n.FUNC_REVERSE_SUBTRACT};nt[Nd]=n.MIN,nt[Ud]=n.MAX;let Ge={[Fd]:n.ZERO,[Od]:n.ONE,[Bd]:n.SRC_COLOR,[zc]:n.SRC_ALPHA,[Wd]:n.SRC_ALPHA_SATURATE,[Vd]:n.DST_COLOR,[zd]:n.DST_ALPHA,[kd]:n.ONE_MINUS_SRC_COLOR,[Gc]:n.ONE_MINUS_SRC_ALPHA,[Hd]:n.ONE_MINUS_DST_COLOR,[Gd]:n.ONE_MINUS_DST_ALPHA,[Xd]:n.CONSTANT_COLOR,[qd]:n.ONE_MINUS_CONSTANT_COLOR,[Yd]:n.CONSTANT_ALPHA,[$d]:n.ONE_MINUS_CONSTANT_ALPHA};function Ut(D,ee,Y,ce,re,ae,Ee,ke,se,Ce){if(D===ns){m===!0&&(Oe(n.BLEND),m=!1);return}if(m===!1&&(xe(n.BLEND),m=!0),D!==Id){if(D!==g||Ce!==w){if((b!==is||P!==is)&&(n.blendEquation(n.FUNC_ADD),b=is,P=is),Ce)switch(D){case Zs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Oc:n.blendFunc(n.ONE,n.ONE);break;case Bc:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case kc:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:De("WebGLState: Invalid blending: ",D);break}else switch(D){case Zs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Oc:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Bc:De("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case kc:De("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:De("WebGLState: Invalid blending: ",D);break}T=null,M=null,E=null,p=null,y.set(0,0,0),C=0,g=D,w=Ce}return}re=re||ee,ae=ae||Y,Ee=Ee||ce,(ee!==b||re!==P)&&(n.blendEquationSeparate(nt[ee],nt[re]),b=ee,P=re),(Y!==T||ce!==M||ae!==E||Ee!==p)&&(n.blendFuncSeparate(Ge[Y],Ge[ce],Ge[ae],Ge[Ee]),T=Y,M=ce,E=ae,p=Ee),(ke.equals(y)===!1||se!==C)&&(n.blendColor(ke.r,ke.g,ke.b,se),y.copy(ke),C=se),g=D,w=!1}function bt(D,ee){D.side===Vn?Oe(n.CULL_FACE):xe(n.CULL_FACE);let Y=D.side===Jt;ee&&(Y=!Y),Qt(Y),D.blending===Zs&&D.transparent===!1?Ut(ns):Ut(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let ce=D.stencilWrite;a.setTest(ce),ce&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Rt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?xe(n.SAMPLE_ALPHA_TO_COVERAGE):Oe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Qt(D){A!==D&&(D?n.frontFace(n.CW):n.frontFace(n.CCW),A=D)}function ut(D){D!==Cd?(xe(n.CULL_FACE),D!==L&&(D===Fc?n.cullFace(n.BACK):D===Rd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Oe(n.CULL_FACE),L=D}function Nn(D){D!==N&&(F&&n.lineWidth(D),N=D)}function Rt(D,ee,Y){D?(xe(n.POLYGON_OFFSET_FILL),(I!==ee||B!==Y)&&(I=ee,B=Y,o.getReversed()&&(ee=-ee,Y=-Y),n.polygonOffset(ee,Y))):Oe(n.POLYGON_OFFSET_FILL)}function hn(D){D?xe(n.SCISSOR_TEST):Oe(n.SCISSOR_TEST)}function dn(D){D===void 0&&(D=n.TEXTURE0+V-1),$!==D&&(n.activeTexture(D),$=D)}function fn(D,ee,Y){Y===void 0&&($===null?Y=n.TEXTURE0+V-1:Y=$);let ce=ne[Y];ce===void 0&&(ce={type:void 0,texture:void 0},ne[Y]=ce),(ce.type!==D||ce.texture!==ee)&&($!==Y&&(n.activeTexture(Y),$=Y),n.bindTexture(D,ee||Re[D]),ce.type=D,ce.texture=ee)}function O(){let D=ne[$];D!==void 0&&D.type!==void 0&&(n.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function pn(){try{n.compressedTexImage2D(...arguments)}catch(D){De("WebGLState:",D)}}function lt(){try{n.compressedTexImage3D(...arguments)}catch(D){De("WebGLState:",D)}}function ct(){try{n.texSubImage2D(...arguments)}catch(D){De("WebGLState:",D)}}function fe(){try{n.texSubImage3D(...arguments)}catch(D){De("WebGLState:",D)}}function Mt(){try{n.compressedTexSubImage2D(...arguments)}catch(D){De("WebGLState:",D)}}function Pe(){try{n.compressedTexSubImage3D(...arguments)}catch(D){De("WebGLState:",D)}}function Ue(){try{n.texStorage2D(...arguments)}catch(D){De("WebGLState:",D)}}function R(){try{n.texStorage3D(...arguments)}catch(D){De("WebGLState:",D)}}function v(){try{n.texImage2D(...arguments)}catch(D){De("WebGLState:",D)}}function z(){try{n.texImage3D(...arguments)}catch(D){De("WebGLState:",D)}}function ie(D){return d[D]!==void 0?d[D]:n.getParameter(D)}function te(D,ee){d[D]!==ee&&(n.pixelStorei(D,ee),d[D]=ee)}function oe(D){Z.equals(D)===!1&&(n.scissor(D.x,D.y,D.z,D.w),Z.copy(D))}function he(D){ge.equals(D)===!1&&(n.viewport(D.x,D.y,D.z,D.w),ge.copy(D))}function J(D,ee){let Y=c.get(ee);Y===void 0&&(Y=new WeakMap,c.set(ee,Y));let ce=Y.get(D);ce===void 0&&(ce=n.getUniformBlockIndex(ee,D.name),n.uniformBlockBinding(ee,ce,ce),Y.set(D,ce))}function j(D,ee,Y){let re=c.get(ee).get(D);l[re]!==Y&&(n.bindBufferBase(n.UNIFORM_BUFFER,re,Y),l[re]=Y)}function le(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},$=null,ne={},u={},l={},f=new WeakMap,x=[],_=null,m=!1,g=null,b=null,T=null,M=null,P=null,E=null,p=null,y=new qe(0,0,0),C=0,w=!1,A=null,L=null,N=null,I=null,B=null,Z.set(0,0,n.canvas.width,n.canvas.height),ge.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:xe,disable:Oe,bindFramebuffer:_t,drawBuffers:Ie,useProgram:Qe,setBlending:Ut,setMaterial:bt,setFlipSided:Qt,setCullFace:ut,setLineWidth:Nn,setPolygonOffset:Rt,setScissorTest:hn,activeTexture:dn,bindTexture:fn,unbindTexture:O,compressedTexImage2D:pn,compressedTexImage3D:lt,texImage2D:v,texImage3D:z,pixelStorei:te,getParameter:ie,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:Ue,texStorage3D:R,texSubImage2D:ct,texSubImage3D:fe,compressedTexSubImage2D:Mt,compressedTexSubImage3D:Pe,scissor:oe,viewport:he,reset:le}}function Jy(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new $e,h=new WeakMap,d=new Set,u,f=new WeakMap,x=new Set,_=new FinalizationRegistry(R=>x.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,v){return m?new OffscreenCanvas(R,v):zs("canvas")}function b(R,v,z){let ie=1,te=Ue(R);if((te.width>z||te.height>z)&&(ie=z/Math.max(te.width,te.height)),ie<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let oe=Math.floor(ie*te.width),he=Math.floor(ie*te.height);u===void 0&&(u=g(oe,he));let J=v?g(oe,he):u;return J.width=oe,J.height=he,J.getContext("2d").drawImage(R,0,0,oe,he),Le("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+oe+"x"+he+")."),J}else return"data"in R&&Le("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),R;return R}function T(R){return R.generateMipmaps}function M(R){n.generateMipmap(R)}function P(R){return R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?n.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function E(R,v,z,ie,te,oe=!1){if(R!==null){if(n[R]!==void 0)return n[R];Le("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let he;ie&&(he=e.get("EXT_texture_norm16"),he||Le("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=v;if(v===n.RED&&(z===n.FLOAT&&(J=n.R32F),z===n.HALF_FLOAT&&(J=n.R16F),z===n.UNSIGNED_BYTE&&(J=n.R8),z===n.UNSIGNED_SHORT&&he&&(J=he.R16_EXT),z===n.SHORT&&he&&(J=he.R16_SNORM_EXT)),v===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.R8UI),z===n.UNSIGNED_SHORT&&(J=n.R16UI),z===n.UNSIGNED_INT&&(J=n.R32UI),z===n.BYTE&&(J=n.R8I),z===n.SHORT&&(J=n.R16I),z===n.INT&&(J=n.R32I)),v===n.RG&&(z===n.FLOAT&&(J=n.RG32F),z===n.HALF_FLOAT&&(J=n.RG16F),z===n.UNSIGNED_BYTE&&(J=n.RG8),z===n.UNSIGNED_SHORT&&he&&(J=he.RG16_EXT),z===n.SHORT&&he&&(J=he.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RG8UI),z===n.UNSIGNED_SHORT&&(J=n.RG16UI),z===n.UNSIGNED_INT&&(J=n.RG32UI),z===n.BYTE&&(J=n.RG8I),z===n.SHORT&&(J=n.RG16I),z===n.INT&&(J=n.RG32I)),v===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RGB8UI),z===n.UNSIGNED_SHORT&&(J=n.RGB16UI),z===n.UNSIGNED_INT&&(J=n.RGB32UI),z===n.BYTE&&(J=n.RGB8I),z===n.SHORT&&(J=n.RGB16I),z===n.INT&&(J=n.RGB32I)),v===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),z===n.UNSIGNED_INT&&(J=n.RGBA32UI),z===n.BYTE&&(J=n.RGBA8I),z===n.SHORT&&(J=n.RGBA16I),z===n.INT&&(J=n.RGBA32I)),v===n.RGB&&(z===n.UNSIGNED_SHORT&&he&&(J=he.RGB16_EXT),z===n.SHORT&&he&&(J=he.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),v===n.RGBA){let j=oe?Lr:We.getTransfer(te);z===n.FLOAT&&(J=n.RGBA32F),z===n.HALF_FLOAT&&(J=n.RGBA16F),z===n.UNSIGNED_BYTE&&(J=j===Ke?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&he&&(J=he.RGBA16_EXT),z===n.SHORT&&he&&(J=he.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function p(R,v){let z;return R?v===null||v===An||v===rs?z=n.DEPTH24_STENCIL8:v===Cn?z=n.DEPTH32F_STENCIL8:v===js&&(z=n.DEPTH24_STENCIL8,Le("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===An||v===rs?z=n.DEPTH_COMPONENT24:v===Cn?z=n.DEPTH_COMPONENT32F:v===js&&(z=n.DEPTH_COMPONENT16),z}function y(R,v){return T(R)===!0||R.isFramebufferTexture&&R.minFilter!==Dt&&R.minFilter!==Yt?Math.log2(Math.max(v.width,v.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?v.mipmaps.length:1}function C(R){let v=new WeakRef(R);i.get(R).__ref=v,x.add(v),_.register(R,v,v)}function w(R){let v=i.get(R).__ref;v!==void 0&&(x.delete(v),_.unregister(v))}function A(R){N(R.target)}function L(R){I(R.target)}function N(R){R.removeEventListener("dispose",A),w(R),V(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&d.delete(R)}function I(R){R.removeEventListener("dispose",L),w(R),K(R)}function B(){for(let R of x){let v=R.deref();v!==void 0&&(v.isRenderTarget===!0?I(v):N(v))}x.clear(),d.clear()}function V(R){let v=i.get(R);if(v.__webglInit===void 0)return;let z=R.source,ie=f.get(z);if(ie){let te=ie[v.__cacheKey];te.usedTimes--,te.usedTimes===0&&F(R),Object.keys(ie).length===0&&f.delete(z)}i.remove(R)}function F(R){let v=i.get(R);n.deleteTexture(v.__webglTexture);let z=R.source,ie=f.get(z);delete ie[v.__cacheKey],o.memory.textures--}function K(R){let v=i.get(R);v.__depthDisposeCallback&&v.__depthDisposeCallback();let z=R.depthTexture;if(z&&z.renderTarget===R&&N(z),R.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(v.__webglFramebuffer[te]))for(let oe=0;oe<v.__webglFramebuffer[te].length;oe++)n.deleteFramebuffer(v.__webglFramebuffer[te][oe]);else n.deleteFramebuffer(v.__webglFramebuffer[te]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[te])}else{if(Array.isArray(v.__webglFramebuffer))for(let te=0;te<v.__webglFramebuffer.length;te++)n.deleteFramebuffer(v.__webglFramebuffer[te]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let te=0;te<v.__webglColorRenderbuffer.length;te++)v.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[te]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let ie=R.textures;for(let te=0,oe=ie.length;te<oe;te++){let he=i.get(ie[te]);he.__webglTexture&&(n.deleteTexture(he.__webglTexture),o.memory.textures--),i.remove(ie[te])}i.remove(R)}let W=0;function $(){W=0}function ne(){return W}function ve(R){W=R}function Ae(){let R=W;return R>=s.maxTextures&&Le("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,R}function Z(R){let v=[];return v.push(R.wrapS),v.push(R.wrapT),v.push(R.wrapR||0),v.push(R.magFilter),v.push(R.minFilter),v.push(R.anisotropy),v.push(R.internalFormat),v.push(R.format),v.push(R.type),v.push(R.generateMipmaps),v.push(R.mipmapsAutoUpdate),v.push(R.premultiplyAlpha),v.push(R.flipY),v.push(R.unpackAlignment),v.push(R.colorSpace),v.join()}function ge(R,v){let z=i.get(R);if(R.isVideoTexture&&Mt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&z.__version!==R.version){let ie=R.image;if(ie===null)Le("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)Le("WebGLRenderer: Texture marked for update but image is incomplete");else{bt(z,R,v);return}}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+v)}function be(R,v){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){bt(z,R,v);return}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+v)}function Re(R,v){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){bt(z,R,v);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+v)}function xe(R,v){let z=i.get(R);if(R.version>0&&z.__version!==R.version){Qt(z,R,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+v)}let Oe={[ua]:n.REPEAT,[On]:n.CLAMP_TO_EDGE,[ha]:n.MIRRORED_REPEAT},_t={[Dt]:n.NEAREST,[Kd]:n.NEAREST_MIPMAP_NEAREST,[Jr]:n.NEAREST_MIPMAP_LINEAR,[Yt]:n.LINEAR,[Oa]:n.LINEAR_MIPMAP_NEAREST,[hi]:n.LINEAR_MIPMAP_LINEAR},Ie={[tf]:n.NEVER,[ou]:n.ALWAYS,[nf]:n.LESS,[su]:n.LEQUAL,[sf]:n.EQUAL,[ru]:n.GEQUAL,[rf]:n.GREATER,[of]:n.NOTEQUAL};function Qe(R,v){if(v.type===Cn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Yt||v.magFilter===Oa||v.magFilter===Jr||v.magFilter===hi||v.minFilter===Yt||v.minFilter===Oa||v.minFilter===Jr||v.minFilter===hi)&&Le("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(R,n.TEXTURE_WRAP_S,Oe[v.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,Oe[v.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,Oe[v.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,_t[v.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,_t[v.minFilter]),v.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,Ie[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Dt||v.minFilter!==Jr&&v.minFilter!==hi||v.type===Cn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(R,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function nt(R,v){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,v.addEventListener("dispose",A),C(v));let ie=v.source,te=f.get(ie);te===void 0&&(te={},f.set(ie,te));let oe=Z(v);if(oe!==R.__cacheKey){te[oe]===void 0&&(te[oe]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,z=!0),te[oe].usedTimes++;let he=te[R.__cacheKey];he!==void 0&&(te[R.__cacheKey].usedTimes--,he.usedTimes===0&&F(v)),R.__cacheKey=oe,R.__webglTexture=te[oe].texture}return z}function Ge(R,v,z){return Math.floor(Math.floor(R/z)/v)}function Ut(R,v,z,ie){let oe=R.updateRanges;if(oe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,z,ie,v.data);else{oe.sort((D,ee)=>D.start-ee.start);let he=0;for(let D=1;D<oe.length;D++){let ee=oe[he],Y=oe[D],ce=ee.start+ee.count,re=Ge(Y.start,v.width,4),ae=Ge(ee.start,v.width,4);Y.start<=ce+1&&re===ae&&Ge(Y.start+Y.count-1,v.width,4)===re?ee.count=Math.max(ee.count,Y.start+Y.count-ee.start):(++he,oe[he]=Y)}oe.length=he+1;let J=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),le=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let D=0,ee=oe.length;D<ee;D++){let Y=oe[D],ce=Math.floor(Y.start/4),re=Math.ceil(Y.count/4),ae=ce%v.width,Ee=Math.floor(ce/v.width),ke=re,se=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ae),t.pixelStorei(n.UNPACK_SKIP_ROWS,Ee),t.texSubImage2D(n.TEXTURE_2D,0,ae,Ee,ke,se,z,ie,v.data)}R.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,le)}}function bt(R,v,z){let ie=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ie=n.TEXTURE_3D);let te=nt(R,v),oe=v.source;t.bindTexture(ie,R.__webglTexture,n.TEXTURE0+z);let he=i.get(oe);if(oe.version!==he.__version||te===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let se=We.getPrimaries(We.workingColorSpace),Ce=v.colorSpace===fi?null:We.getPrimaries(v.colorSpace),Be=v.colorSpace===fi||se===Ce?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Be)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let j=b(v.image,!1,s.maxTextureSize);j=Pe(v,j);let le=r.convert(v.format,v.colorSpace),D=r.convert(v.type),ee=E(v.internalFormat,le,D,v.normalized,v.colorSpace,v.isVideoTexture);Qe(ie,v);let Y,ce=v.mipmaps,re=v.isVideoTexture!==!0,ae=he.__version===void 0||te===!0,Ee=oe.dataReady,ke=y(v,j);if(v.isDepthTexture)ee=p(v.format===di,v.type),ae&&(re?t.texStorage2D(n.TEXTURE_2D,1,ee,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,ee,j.width,j.height,0,le,D,null));else if(v.isDataTexture)if(ce.length>0){re&&ae&&t.texStorage2D(n.TEXTURE_2D,ke,ee,ce[0].width,ce[0].height);for(let se=0,Ce=ce.length;se<Ce;se++)Y=ce[se],re?Ee&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Y.width,Y.height,le,D,Y.data):t.texImage2D(n.TEXTURE_2D,se,ee,Y.width,Y.height,0,le,D,Y.data);v.generateMipmaps=!1}else re?(ae&&t.texStorage2D(n.TEXTURE_2D,ke,ee,j.width,j.height),Ee&&Ut(v,j,le,D)):t.texImage2D(n.TEXTURE_2D,0,ee,j.width,j.height,0,le,D,j.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){re&&ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,ee,ce[0].width,ce[0].height,j.depth);for(let se=0,Ce=ce.length;se<Ce;se++)if(Y=ce[se],v.format!==Pn)if(le!==null)if(re){if(Ee)if(v.layerUpdates.size>0){let Be=fu(Y.width,Y.height,v.format,v.type);for(let pe of v.layerUpdates){let et=Y.data.subarray(pe*Be/Y.data.BYTES_PER_ELEMENT,(pe+1)*Be/Y.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,pe,Y.width,Y.height,1,le,et)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Y.width,Y.height,j.depth,le,Y.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,se,ee,Y.width,Y.height,j.depth,0,Y.data,0,0);else Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else re?Ee&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Y.width,Y.height,j.depth,le,D,Y.data):t.texImage3D(n.TEXTURE_2D_ARRAY,se,ee,Y.width,Y.height,j.depth,0,le,D,Y.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{re&&ae&&t.texStorage2D(n.TEXTURE_2D,ke,ee,ce[0].width,ce[0].height);for(let se=0,Ce=ce.length;se<Ce;se++)Y=ce[se],v.format!==Pn?le!==null?re?Ee&&t.compressedTexSubImage2D(n.TEXTURE_2D,se,0,0,Y.width,Y.height,le,Y.data):t.compressedTexImage2D(n.TEXTURE_2D,se,ee,Y.width,Y.height,0,Y.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):re?Ee&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Y.width,Y.height,le,D,Y.data):t.texImage2D(n.TEXTURE_2D,se,ee,Y.width,Y.height,0,le,D,Y.data)}else if(v.isDataArrayTexture)if(re){if(ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,ee,j.width,j.height,j.depth),Ee)if(v.layerUpdates.size>0){let se=fu(j.width,j.height,v.format,v.type);for(let Ce of v.layerUpdates){let Be=j.data.subarray(Ce*se/j.data.BYTES_PER_ELEMENT,(Ce+1)*se/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ce,j.width,j.height,1,le,D,Be)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,le,D,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ee,j.width,j.height,j.depth,0,le,D,j.data);else if(v.isData3DTexture)re?(ae&&t.texStorage3D(n.TEXTURE_3D,ke,ee,j.width,j.height,j.depth),Ee&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,le,D,j.data)):t.texImage3D(n.TEXTURE_3D,0,ee,j.width,j.height,j.depth,0,le,D,j.data);else if(v.isFramebufferTexture){if(ae)if(re)t.texStorage2D(n.TEXTURE_2D,ke,ee,j.width,j.height);else{let se=j.width,Ce=j.height;for(let Be=0;Be<ke;Be++)t.texImage2D(n.TEXTURE_2D,Be,ee,se,Ce,0,le,D,null),se>>=1,Ce>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let se=n.canvas;if(se.hasAttribute("layoutsubtree")||se.setAttribute("layoutsubtree","true"),j.parentNode!==se){se.appendChild(j),d.add(v),se.onpaint=Ce=>{let Be=Ce.changedElements;for(let pe of d)Be.includes(pe.image)&&(pe.needsUpdate=!0)},se.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,j);else{let Be=n.RGBA,pe=n.RGBA,et=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Be,pe,et,j)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ce.length>0){if(re&&ae){let se=Ue(ce[0]);t.texStorage2D(n.TEXTURE_2D,ke,ee,se.width,se.height)}for(let se=0,Ce=ce.length;se<Ce;se++)Y=ce[se],re?Ee&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,le,D,Y):t.texImage2D(n.TEXTURE_2D,se,ee,le,D,Y);v.generateMipmaps=!1}else if(re){if(ae){let se=Ue(j);t.texStorage2D(n.TEXTURE_2D,ke,ee,se.width,se.height)}Ee&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,le,D,j)}else t.texImage2D(n.TEXTURE_2D,0,ee,le,D,j);T(v)&&v.mipmapsAutoUpdate===!0&&M(ie),he.__version=oe.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function Qt(R,v,z){if(v.image.length!==6)return;let ie=nt(R,v),te=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+z);let oe=i.get(te);if(te.version!==oe.__version||ie===!0){t.activeTexture(n.TEXTURE0+z);let he=We.getPrimaries(We.workingColorSpace),J=v.colorSpace===fi?null:We.getPrimaries(v.colorSpace),j=v.colorSpace===fi||he===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let le=v.isCompressedTexture||v.image[0].isCompressedTexture,D=v.image[0]&&v.image[0].isDataTexture,ee=[];for(let pe=0;pe<6;pe++)!le&&!D?ee[pe]=b(v.image[pe],!0,s.maxCubemapSize):ee[pe]=D?v.image[pe].image:v.image[pe],ee[pe]=Pe(v,ee[pe]);let Y=ee[0],ce=r.convert(v.format,v.colorSpace),re=r.convert(v.type),ae=E(v.internalFormat,ce,re,v.normalized,v.colorSpace),Ee=v.isVideoTexture!==!0,ke=oe.__version===void 0||ie===!0,se=te.dataReady,Ce=y(v,Y);Qe(n.TEXTURE_CUBE_MAP,v);let Be;if(v.isDepthTexture){if(ae=p(v.format===di,v.type),ke)if(Ee)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ae,Y.width,Y.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,Y.width,Y.height,0,ce,re,null)}else if(le){Ee&&ke&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ce,ae,Y.width,Y.height);for(let pe=0;pe<6;pe++){Be=ee[pe].mipmaps;for(let et=0;et<Be.length;et++){let Pt=Be[et];v.format!==Pn?ce!==null?Ee?se&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,0,0,Pt.width,Pt.height,ce,Pt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,ae,Pt.width,Pt.height,0,Pt.data):Le("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ee?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,0,0,Pt.width,Pt.height,ce,re,Pt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,ae,Pt.width,Pt.height,0,ce,re,Pt.data)}}}else{if(Be=v.mipmaps,Ee&&ke){Be.length>0&&Ce++;let pe=Ue(ee[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ce,ae,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(D){Ee?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ee[pe].width,ee[pe].height,ce,re,ee[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,ee[pe].width,ee[pe].height,0,ce,re,ee[pe].data);for(let et=0;et<Be.length;et++){let yi=Be[et].image[pe].image;Ee?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,0,0,yi.width,yi.height,ce,re,yi.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,ae,yi.width,yi.height,0,ce,re,yi.data)}}else{Ee?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ce,re,ee[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,ce,re,ee[pe]);for(let et=0;et<Be.length;et++){let Pt=Be[et];Ee?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,0,0,ce,re,Pt.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,ae,ce,re,Pt.image[pe])}}}T(v)&&v.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),oe.__version=te.version,v.onUpdate&&v.onUpdate(v)}R.__version=v.version}function ut(R,v,z,ie,te,oe){let he=r.convert(z.format,z.colorSpace),J=r.convert(z.type),j=E(z.internalFormat,he,J,z.normalized,z.colorSpace),le=i.get(v),D=i.get(z);if(D.__renderTarget=v,!le.__hasExternalTextures){let ee=Math.max(1,v.width>>oe),Y=Math.max(1,v.height>>oe);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,oe,j,ee,Y,v.depth,0,he,J,null):t.texImage2D(te,oe,j,ee,Y,0,he,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),fe(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,te,D.__webglTexture,0,ct(v)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,te,D.__webglTexture,oe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Nn(R,v,z){if(n.bindRenderbuffer(n.RENDERBUFFER,R),v.depthBuffer){let ie=v.depthTexture,te=ie&&ie.isDepthTexture?ie.type:null,oe=p(v.stencilBuffer,te),he=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;fe(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ct(v),oe,v.width,v.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,ct(v),oe,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,oe,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,he,n.RENDERBUFFER,R)}else{let ie=v.textures;for(let te=0;te<ie.length;te++){let oe=ie[te],he=r.convert(oe.format,oe.colorSpace),J=r.convert(oe.type),j=E(oe.internalFormat,he,J,oe.normalized,oe.colorSpace);fe(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ct(v),j,v.width,v.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,ct(v),j,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,j,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Rt(R,v,z){let ie=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(v.depthTexture);te.__renderTarget=v;let oe=ie?v.depthTexture.image[0]:v.depthTexture.image;(!te.__webglTexture||oe.width!==v.width||oe.height!==v.height)&&(oe.width=v.width,oe.height=v.height,v.depthTexture.needsUpdate=!0),ie?xe(v.depthTexture,0):ge(v.depthTexture,0);let he=te.__webglTexture,J=ct(v),j=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,le=v.depthTexture.format===di?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===li)fe(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,j,he,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,le,j,he,0);else if(v.depthTexture.format===di)fe(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,j,he,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,le,j,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function hn(R){let v=i.get(R),z=R.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==R.depthTexture){let ie=R.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ie){let te=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ie.removeEventListener("dispose",te)};ie.addEventListener("dispose",te),v.__depthDisposeCallback=te}v.__boundDepthTexture=ie}if(R.depthTexture&&!v.__autoAllocateDepthBuffer)if(z)for(let ie=0;ie<6;ie++)Rt(v.__webglFramebuffer[ie],R,ie);else R.texture.mipmaps.length>0?Rt(v.__webglFramebuffer[0],R,0):Rt(v.__webglFramebuffer,R,0);else if(z){v.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[ie]),v.__webglDepthbuffer[ie]===void 0)v.__webglDepthbuffer[ie]=n.createRenderbuffer(),Nn(v.__webglDepthbuffer[ie],R,!1);else{let te=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,oe)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),Nn(v.__webglDepthbuffer,R,!1);else{let te=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,oe)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function dn(R,v,z){let ie=i.get(R);v!==void 0&&ut(ie.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&hn(R)}function fn(R){let v=R.texture,z=i.get(R),ie=i.get(v);R.addEventListener("dispose",L),C(R);let te=R.textures,oe=R.isWebGLCubeRenderTarget===!0,he=te.length>1;if(he||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=v.version,o.memory.textures++),oe){z.__webglFramebuffer=[];for(let J=0;J<6;J++)if(v.mipmaps.length>0){z.__webglFramebuffer[J]=[];for(let j=0;j<v.mipmaps.length;j++)z.__webglFramebuffer[J][j]=n.createFramebuffer()}else z.__webglFramebuffer[J]=n.createFramebuffer()}else{if(v.mipmaps.length>0){z.__webglFramebuffer=[];for(let J=0;J<v.mipmaps.length;J++)z.__webglFramebuffer[J]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(he)for(let J=0,j=te.length;J<j;J++){let le=i.get(te[J]);le.__webglTexture===void 0&&(le.__webglTexture=n.createTexture(),o.memory.textures++)}if(R.samples>0&&fe(R)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let J=0;J<te.length;J++){let j=te[J];z.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[J]);let le=r.convert(j.format,j.colorSpace),D=r.convert(j.type),ee=E(j.internalFormat,le,D,j.normalized,j.colorSpace,R.isXRRenderTarget===!0),Y=ct(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,Y,ee,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,z.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Nn(z.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(oe){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),Qe(n.TEXTURE_CUBE_MAP,v);for(let J=0;J<6;J++)if(v.mipmaps.length>0)for(let j=0;j<v.mipmaps.length;j++)ut(z.__webglFramebuffer[J][j],R,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else ut(z.__webglFramebuffer[J],R,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);T(v)?M(n.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(he){for(let J=0,j=te.length;J<j;J++){let le=te[J],D=i.get(le),ee=n.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ee=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,D.__webglTexture),Qe(ee,le),ut(z.__webglFramebuffer,R,le,n.COLOR_ATTACHMENT0+J,ee,0),T(le)&&M(ee)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(J=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,ie.__webglTexture),Qe(J,v),v.mipmaps.length>0)for(let j=0;j<v.mipmaps.length;j++)ut(z.__webglFramebuffer[j],R,v,n.COLOR_ATTACHMENT0,J,j);else ut(z.__webglFramebuffer,R,v,n.COLOR_ATTACHMENT0,J,0);T(v)?M(J):v.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&hn(R)}function O(R){let v=R.textures;for(let z=0,ie=v.length;z<ie;z++){let te=v[z];if(T(te)&&te.mipmapsAutoUpdate===!0){let oe=P(R),he=i.get(te).__webglTexture;t.bindTexture(oe,he),M(oe),t.unbindTexture()}}}let pn=[];function lt(R){if(R.samples>0){if(fe(R)===!1){let v=R.textures,z=R.width,ie=R.height,te=n.COLOR_BUFFER_BIT,oe=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=i.get(R),J=v.length>1;if(J)for(let le=0;le<v.length;le++)t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let le=0;le<v.length;le++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let D=i.get(v[le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,D,0)}n.blitFramebuffer(0,0,z,ie,0,0,z,ie,te,n.NEAREST),l===!0&&(pn.length=0,pn.push(n.COLOR_ATTACHMENT0+le),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&pn.push(oe),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,pn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let le=0;le<v.length;le++){t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let D=i.get(v[le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,D,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let v=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function ct(R){return Math.min(s.maxSamples,R.samples)}function fe(R){let v=i.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Mt(R){let v=o.render.frame;h.get(R)!==v&&(h.set(R,v),R.update())}function Pe(R,v){let z=R.colorSpace,ie=R.format,te=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==Ir&&z!==fi&&(We.getTransfer(z)===Ke?(ie!==Pn||te!==an)&&Le("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):De("WebGLTextures: Unsupported texture color space:",z)),v}function Ue(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Ae,this.resetTextureUnits=$,this.getTextureUnits=ne,this.setTextureUnits=ve,this.setTexture2D=ge,this.setTexture2DArray=be,this.setTexture3D=Re,this.setTextureCube=xe,this.rebindTextures=dn,this.setupRenderTarget=fn,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=lt,this.setupDepthRenderbuffer=hn,this.setupFrameBufferTexture=ut,this.useMultisampledRTT=fe,this.dispose=B}function Zy(n,e){function t(i,s=fi){let r,o=We.getTransfer(s);if(i===an)return n.UNSIGNED_BYTE;if(i===ka)return n.UNSIGNED_SHORT_4_4_4_4;if(i===za)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Qc)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===eu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Kc)return n.BYTE;if(i===jc)return n.SHORT;if(i===js)return n.UNSIGNED_SHORT;if(i===Ba)return n.INT;if(i===An)return n.UNSIGNED_INT;if(i===Cn)return n.FLOAT;if(i===Rn)return n.HALF_FLOAT;if(i===tu)return n.ALPHA;if(i===nu)return n.RGB;if(i===Pn)return n.RGBA;if(i===li)return n.DEPTH_COMPONENT;if(i===di)return n.DEPTH_STENCIL;if(i===iu)return n.RED;if(i===Ga)return n.RED_INTEGER;if(i===ki)return n.RG;if(i===Va)return n.RG_INTEGER;if(i===Ha)return n.RGBA_INTEGER;if(i===Zr||i===Kr||i===jr||i===Qr)if(o===Ke)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Zr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Zr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Kr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===jr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Qr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Wa||i===Xa||i===qa||i===Ya)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Wa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Xa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===qa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ya)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$a||i===Ja||i===Za||i===Ka||i===ja||i===eo||i===Qa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$a||i===Ja)return o===Ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Za)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Ka)return r.COMPRESSED_R11_EAC;if(i===ja)return r.COMPRESSED_SIGNED_R11_EAC;if(i===eo)return r.COMPRESSED_RG11_EAC;if(i===Qa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===el||i===tl||i===nl||i===il||i===sl||i===rl||i===ol||i===al||i===ll||i===cl||i===ul||i===hl||i===dl||i===fl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===el)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===tl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===nl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===il)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===sl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===rl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ol)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===al)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ll)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===cl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ul)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===hl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===dl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===fl)return o===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===pl||i===ml||i===gl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===pl)return o===Ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ml)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===gl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===xl||i===_l||i===to||i===yl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===xl)return r.COMPRESSED_RED_RGTC1_EXT;if(i===_l)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===to)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===yl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===rs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Ky=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,jy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,bu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Gr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Gn({vertexShader:Ky,fragmentShader:jy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _n(new Vr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mu=class extends kn{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,x=null,_=typeof XRWebGLBinding<"u",m=new bu,g={},b=t.getContextAttributes(),T=null,M=null,P=[],E=[],p=new $e,y=null,C=null,w=new sn;w.viewport=new dt;let A=new sn;A.viewport=new dt;let L=[w,A],N=new Na,I=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ge=P[Z];return ge===void 0&&(ge=new Hs,P[Z]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(Z){let ge=P[Z];return ge===void 0&&(ge=new Hs,P[Z]=ge),ge.getGripSpace()},this.getHand=function(Z){let ge=P[Z];return ge===void 0&&(ge=new Hs,P[Z]=ge),ge.getHandSpace()};function V(Z){let ge=E.indexOf(Z.inputSource);if(ge===-1)return;let be=P[ge];be!==void 0&&(be.update(Z.inputSource,Z.frame,c||o),be.dispatchEvent({type:Z.type,data:Z.inputSource}))}function F(){s.removeEventListener("select",V),s.removeEventListener("selectstart",V),s.removeEventListener("selectend",V),s.removeEventListener("squeeze",V),s.removeEventListener("squeezestart",V),s.removeEventListener("squeezeend",V),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",K);for(let Z=0;Z<P.length;Z++){let ge=E[Z];ge!==null&&(E[Z]=null,P[Z].disconnect(ge))}I=null,B=null,m.reset();for(let Z in g)delete g[Z];if(e.setRenderTarget(T),f=null,u=null,d=null,s=null,M=null,Ae.stop(),i.isPresenting=!1,e.setPixelRatio(y),e.setSize(p.width,p.height,!1),C!==null){let Z=C.camera;Z.fov=C.fov,Z.zoom=C.zoom,Z.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&Le("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,i.isPresenting===!0&&Le("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(T=e.getRenderTarget(),s.addEventListener("select",V),s.addEventListener("selectstart",V),s.addEventListener("selectend",V),s.addEventListener("squeeze",V),s.addEventListener("squeezestart",V),s.addEventListener("squeezeend",V),s.addEventListener("end",F),s.addEventListener("inputsourceschange",K),b.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(p),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let be=null,Re=null,xe=null;b.depth&&(xe=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,be=b.stencil?di:li,Re=b.stencil?rs:An);let Oe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(Oe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new rn(u.textureWidth,u.textureHeight,{format:Pn,type:an,depthTexture:new ui(u.textureWidth,u.textureHeight,Re,void 0,void 0,void 0,void 0,void 0,void 0,be),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let be={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,be),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new rn(f.framebufferWidth,f.framebufferHeight,{format:Pn,type:an,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ae.setContext(s),Ae.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(Z){for(let ge=0;ge<Z.removed.length;ge++){let be=Z.removed[ge],Re=E.indexOf(be);Re>=0&&(E[Re]=null,P[Re].disconnect(be))}for(let ge=0;ge<Z.added.length;ge++){let be=Z.added[ge],Re=E.indexOf(be);if(Re===-1){for(let Oe=0;Oe<P.length;Oe++)if(Oe>=E.length){E.push(be),Re=Oe;break}else if(E[Oe]===null){E[Oe]=be,Re=Oe;break}if(Re===-1)break}let xe=P[Re];xe&&xe.connect(be)}}function W(Z,ge){ge===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ge.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ge=Z.near,be=Z.far;m.texture!==null&&(m.depthNear>0&&(ge=m.depthNear),m.depthFar>0&&(be=m.depthFar)),N.near=A.near=w.near=ge,N.far=A.far=w.far=be,(I!==N.near||B!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),I=N.near,B=N.far),N.layers.mask=Z.layers.mask|6,w.layers.mask=N.layers.mask&-5,A.layers.mask=N.layers.mask&-3;let Re=Z.parent,xe=N.cameras;W(N,Re);for(let Oe=0;Oe<xe.length;Oe++)W(xe[Oe],Re);N.projectionMatrix.copy(w.projectionMatrix),N.projectionMatrixInverse.copy(w.projectionMatrixInverse),C===null&&Z.isPerspectiveCamera&&(C={camera:Z,fov:Z.fov,zoom:Z.zoom}),$(Z,N,Re)};function $(Z,ge,be){be===null?Z.matrix.copy(ge.matrixWorld):(Z.matrix.copy(be.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ge.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ge.projectionMatrix),Z.projectionMatrixInverse.copy(ge.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=fa*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(Z){l=Z,u!==null&&(u.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(Z){return g[Z]};let ne=null;function ve(Z,ge){if(h=ge.getViewerPose(c||o),x=ge,h!==null){let be=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let Re=!1;be.length!==N.cameras.length&&(N.cameras.length=0,Re=!0);for(let Ie=0;Ie<be.length;Ie++){let Qe=be[Ie],nt=null;if(f!==null)nt=f.getViewport(Qe);else{let Ut=d.getViewSubImage(u,Qe);nt=Ut.viewport,Ie===0&&(e.setRenderTargetTextures(M,Ut.colorTexture,Ut.depthStencilTexture),e.setRenderTarget(M))}let Ge=L[Ie];Ge===void 0&&(Ge=new sn,Ge.layers.enable(Ie),Ge.viewport=new dt,L[Ie]=Ge),Ge.matrix.fromArray(Qe.transform.matrix),Ge.matrix.decompose(Ge.position,Ge.quaternion,Ge.scale),Ge.projectionMatrix.fromArray(Qe.projectionMatrix),Ge.projectionMatrixInverse.copy(Ge.projectionMatrix).invert(),Ge.viewport.set(nt.x,nt.y,nt.width,nt.height),Ie===0&&(N.matrix.copy(Ge.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Re===!0&&N.cameras.push(Ge)}let xe=s.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=i.getBinding();let Ie=d.getDepthInformation(be[0]);Ie&&Ie.isValid&&Ie.texture&&m.init(Ie,s.renderState)}if(xe&&xe.includes("camera-access")&&_){e.state.unbindTexture(),d=i.getBinding();for(let Ie=0;Ie<be.length;Ie++){let Qe=be[Ie].camera;if(Qe){let nt=g[Qe];nt||(nt=new Gr,g[Qe]=nt);let Ge=d.getCameraImage(Qe);nt.sourceTexture=Ge}}}}for(let be=0;be<P.length;be++){let Re=E[be],xe=P[be];Re!==null&&xe!==void 0&&xe.update(Re,ge,c||o)}ne&&ne(Z,ge),ge.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ge}),x=null}let Ae=new Bf;Ae.setAnimationLoop(ve),this.setAnimationLoop=function(Z){ne=Z},this.dispose=function(){}}},Qy=new xt,$f=new Ne;$f.set(-1,0,0,0,1,0,0,0,1);function ev(n,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,uu(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,b,T,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),x(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,b,T):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Jt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Jt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let b=e.get(g),T=b.envMap,M=b.envMapRotation;T&&(m.envMap.value=T,m.envMapRotation.value.setFromMatrix4(Qy.makeRotationFromEuler(M)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply($f),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,b,T){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*b,m.scale.value=T*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,b){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Jt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function x(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let b=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function tv(n,e,t,i){let s={},r={};function o(b,T){let M=T.program;i.uniformBlockBinding(b,M,s[b.id])}function a(b,T){let M=s[b.id];M===void 0&&(x(b),M=l(b),s[b.id]=M,b.addEventListener("dispose",m));let P=T.program;i.updateUBOMapping(b,P);let E=e.render.frame;r[b.id]!==E&&(c(b),r[b.id]=E)}function l(b){let T=n.createBuffer(),M=b.__size,P=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,T),n.bufferData(n.UNIFORM_BUFFER,M,P),n.bindBuffer(n.UNIFORM_BUFFER,null),T}function c(b){let T=s[b.id],M=b.uniforms,P=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,T);for(let E=0,p=M.length;E<p;E++){let y=M[E];if(Array.isArray(y))for(let C=0,w=y.length;C<w;C++)h(y[C],E,C,P);else h(y,E,0,P)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(b,T,M,P){if(u(b,T,M,P)===!0){let E=b.__offset,p=b.value;if(Array.isArray(p)){let y=0;for(let C=0;C<p.length;C++){let w=p[C],A=_(w,!0);d(w,b.__data,y),y+=A.storage/Float32Array.BYTES_PER_ELEMENT}}else d(p,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,E,b.__data)}}function d(b,T,M){typeof b=="number"||typeof b=="boolean"?T[M]=b:b.isMatrix3?(T[M]=b.elements[0],T[M+1]=b.elements[1],T[M+2]=b.elements[2],T[M+3]=0,T[M+4]=b.elements[3],T[M+5]=b.elements[4],T[M+6]=b.elements[5],T[M+7]=0,T[M+8]=b.elements[6],T[M+9]=b.elements[7],T[M+10]=b.elements[8],T[M+11]=0):ArrayBuffer.isView(b)?T.set(b.subarray(0,T.length-M),M):b.toArray(T,M)}function u(b,T,M,P){let E=b.value,p=T+"_"+M;if(Array.isArray(E)){P[p]===void 0&&(P[p]=[]);let y=P[p],C=!1;for(let w=0;w<E.length;w++)f(E[w],y,w)===!0&&(C=!0);return C}return f(E,P,p)}function f(b,T,M){if(T[M]===void 0)return typeof b=="number"||typeof b=="boolean"?T[M]=b:ArrayBuffer.isView(b)?T[M]=b.slice():T[M]=b.clone(),!0;{let P=T[M];if(typeof b=="number"||typeof b=="boolean"){if(P!==b)return T[M]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(P.equals(b)===!1)return P.copy(b),!0}}return!1}function x(b){let T=b.uniforms,M=0,P=16;for(let p=0,y=T.length;p<y;p++){let C=Array.isArray(T[p])?T[p]:[T[p]];for(let w=0,A=C.length;w<A;w++){let L=C[w],N=Array.isArray(L.value)?L.value:[L.value],I=Array.isArray(T[p])||Array.isArray(L.value),B=M;for(let F=0,K=N.length;F<K;F++){let W=N[F],$=_(W,I),ne=M%P,ve=ne%$.boundary,Ae=ne+ve;M+=ve,Ae!==0&&P-Ae<$.storage&&(M+=P-Ae),F===0&&(B=M),M+=$.storage}let V=L.type==="int"?Int32Array:L.type==="uint"?Uint32Array:Float32Array;L.__data=new V((M-B)/Float32Array.BYTES_PER_ELEMENT),L.__offset=B}}let E=M%P;return E>0&&(M+=P-E),b.__size=M,b.__cache={},this}function _(b,T){let M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=16,M.storage=48):b.isMatrix4?(M.boundary=16,M.storage=64):b.isTexture?Le("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(M.boundary=16,M.storage=b.byteLength):Le("WebGLRenderer: Unsupported uniform value type.",b),T===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(b){let T=b.target;T.removeEventListener("dispose",m),n.deleteBuffer(s[T.id]),delete s[T.id],delete r[T.id]}function g(){for(let b in s)n.deleteBuffer(s[b]);s={},r={}}return{bind:o,update:a,dispose:g}}var nv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Wn=null;function iv(){return Wn===null&&(Wn=new ya(nv,16,16,ki,Rn),Wn.name="DFG_LUT",Wn.minFilter=Yt,Wn.magFilter=Yt,Wn.wrapS=On,Wn.wrapT=On,Wn.generateMipmaps=!1,Wn.needsUpdate=!0),Wn}var wl=class{constructor(e={}){let{canvas:t=lf(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=an}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=o;let _=f,m=new Set([Ha,Va,Ga]),g=new Set([an,An,js,rs,ka,za]),b=new Uint32Array(4),T=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},P=null,E=null,p=[],y=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Hn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,A=!1,L=null,N=null,I=null,B=null;this._outputColorSpace=Xt;let V=0,F=0,K=null,W=-1,$=null,ne=new dt,ve=new dt,Ae=null,Z=new qe(0),ge=0,be=t.width,Re=t.height,xe=1,Oe=null,_t=null,Ie=new dt(0,0,be,Re),Qe=new dt(0,0,be,Re),nt=!1,Ge=new ts,Ut=new va,bt=!1,Qt=!1,ut=new xt,Nn=new q,Rt=new dt,hn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},dn=!1;function fn(){return K===null?xe:1}let O=i;function pn(S,U){return t.getContext(S,U)}let lt,ct,fe,Mt,Pe,Ue,R,v,z,ie,te,oe,he,J,j,le,D,ee,Y,ce,re,ae,Ee;try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ce,!1),t.addEventListener("webglcontextrestored",Be,!1),t.addEventListener("webglcontextcreationerror",pe,!1),O===null){let U="webgl2";if(O=pn(U,S),O===null)throw pn(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(S){throw t.removeEventListener("webglcontextlost",Ce,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),De("WebGLRenderer: "+S.message),S}function ke(){lt=new p_(O),lt.init(),re=new Zy(O,lt),ct=new i_(O,lt,e,re),fe=new $y(O,lt),ct.reversedDepthBuffer&&u&&fe.buffers.depth.setReversed(!0),N=O.createFramebuffer(),I=O.createFramebuffer(),B=O.createFramebuffer(),Mt=new x_(O),Pe=new Ny,Ue=new Jy(O,lt,fe,Pe,ct,re,Mt),R=new f_(w),v=new yg(O),ae=new t_(O,v),z=new m_(O,v,Mt,ae),ie=new y_(O,z,v,ae,Mt),ee=new __(O,ct,Ue),j=new s_(Pe),te=new Dy(w,R,lt,ct,ae,j),oe=new ev(w,Pe),he=new Fy,J=new Vy(lt),D=new e_(w,R,fe,ie,x,l),le=new Yy(w,ie,ct),Ee=new tv(O,Mt,ct,fe),Y=new n_(O,lt,Mt),ce=new g_(O,lt,Mt),Mt.programs=te.programs,w.capabilities=ct,w.extensions=lt,w.properties=Pe,w.renderLists=he,w.shadowMap=le,w.state=fe,w.info=Mt}_!==an&&(C=new S_(_,t.width,t.height,a,s,r));let se=new Mu(w,O);this.xr=se,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let S=lt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=lt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(S){S!==void 0&&(xe=S,this.setSize(be,Re,!1))},this.getSize=function(S){return S.set(be,Re)},this.setSize=function(S,U,X=!0){if(se.isPresenting){Le("WebGLRenderer: Can't change size while VR device is presenting.");return}be=S,Re=U,t.width=Math.floor(S*xe),t.height=Math.floor(U*xe),X===!0&&(t.style.width=S+"px",t.style.height=U+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(be*xe,Re*xe).floor()},this.setDrawingBufferSize=function(S,U,X){be=S,Re=U,xe=X,t.width=Math.floor(S*X),t.height=Math.floor(U*X),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(_===an){De("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){Le("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ne)},this.getViewport=function(S){return S.copy(Ie)},this.setViewport=function(S,U,X,k){S.isVector4?Ie.set(S.x,S.y,S.z,S.w):Ie.set(S,U,X,k),fe.viewport(ne.copy(Ie).multiplyScalar(fn()).round())},this.getScissor=function(S){return S.copy(Qe)},this.setScissor=function(S,U,X,k){S.isVector4?Qe.set(S.x,S.y,S.z,S.w):Qe.set(S,U,X,k),fe.scissor(ve.copy(Qe).multiplyScalar(fn()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(S){fe.setScissorTest(nt=S)},this.setOpaqueSort=function(S){Oe=S},this.setTransparentSort=function(S){_t=S},this.getClearColor=function(S){return S.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,X=!0){let k=0;if(S){let G=!1;if(K!==null){let de=K.texture.format;G=m.has(de)}if(G){let de=K.texture.type,Se=g.has(de),ue=D.getClearColor(),_e=D.getClearAlpha(),Te=ue.r,Fe=ue.g,Ve=ue.b;Se?(b[0]=Te,b[1]=Fe,b[2]=Ve,b[3]=_e,O.clearBufferuiv(O.COLOR,0,b)):(T[0]=Te,T[1]=Fe,T[2]=Ve,T[3]=_e,O.clearBufferiv(O.COLOR,0,T))}else k|=O.COLOR_BUFFER_BIT}U&&(k|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(k|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&O.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),L=S},this.dispose=function(){t.removeEventListener("webglcontextlost",Ce,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),D.dispose(),he.dispose(),J.dispose(),Ue.dispose(),Pe.dispose(),R.dispose(),ie.dispose(),z.dispose(),ae.dispose(),Ee.dispose(),te.dispose(),se.dispose(),se.removeEventListener("sessionstart",Ju),se.removeEventListener("sessionend",Zu),Vi.stop()};function Ce(S){S.preventDefault(),lu("WebGLRenderer: Context Lost."),A=!0}function Be(){lu("WebGLRenderer: Context Restored."),A=!1;let S=Mt.autoReset,U=le.enabled,X=le.autoUpdate,k=le.needsUpdate,G=le.type;ke(),Mt.autoReset=S,le.enabled=U,le.autoUpdate=X,le.needsUpdate=k,le.type=G}function pe(S){De("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function et(S){let U=S.target;U.removeEventListener("dispose",et),Pt(U)}function Pt(S){yi(S),Pe.remove(S)}function yi(S){let U=Pe.get(S).programs;U!==void 0&&(U.forEach(function(X){te.releaseProgram(X)}),S.isShaderMaterial&&te.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,X,k,G,de){U===null&&(U=hn);let Se=G.isMesh&&G.matrixWorld.determinantAffine()<0,ue=Hp(S,U,X,k,G);fe.setMaterial(k,Se);let _e=X.index,Te=1;if(k.wireframe===!0){if(_e=z.getWireframeAttribute(X),_e===void 0)return;Te=2}let Fe=X.drawRange,Ve=X.attributes.position,Me=Fe.start*Te,He=(Fe.start+Fe.count)*Te;de!==null&&(Me=Math.max(Me,de.start*Te),He=Math.min(He,(de.start+de.count)*Te)),_e!==null?(Me=Math.max(Me,0),He=Math.min(He,_e.count)):Ve!=null&&(Me=Math.max(Me,0),He=Math.min(He,Ve.count));let yt=He-Me;if(yt<0||yt===1/0)return;ae.setup(G,k,ue,X,_e);let rt,it=Y;if(_e!==null&&(rt=v.get(_e),it=ce,it.setIndex(rt)),G.isMesh)k.wireframe===!0?(fe.setLineWidth(k.wireframeLinewidth*fn()),it.setMode(O.LINES)):it.setMode(O.TRIANGLES);else if(G.isLine){let Bt=k.linewidth;Bt===void 0&&(Bt=1),fe.setLineWidth(Bt*fn()),G.isLineSegments?it.setMode(O.LINES):G.isLineLoop?it.setMode(O.LINE_LOOP):it.setMode(O.LINE_STRIP)}else G.isPoints?it.setMode(O.POINTS):G.isSprite&&it.setMode(O.TRIANGLES);if(G.isBatchedMesh)if(lt.get("WEBGL_multi_draw"))it.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let Bt=G._multiDrawStarts,we=G._multiDrawCounts,Wt=G._multiDrawCount,Je=_e?v.get(_e).bytesPerElement:1,Hi=Pe.get(k).currentProgram.getUniforms();for(let kt=0;kt<Wt;kt++)Hi.setValue(O,"_gl_DrawID",kt),it.render(Bt[kt]/Je,we[kt])}else if(G.isInstancedMesh)it.renderInstances(Me,yt,G.count);else if(X.isInstancedBufferGeometry){let Bt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,we=Math.min(X.instanceCount,Bt);it.renderInstances(Me,yt,we)}else it.render(Me,yt)};function $u(S,U,X,k){L!==null&&S.isNodeMaterial&&L.setObject(k,S),bt===!0&&j.setState(S,X,!1),S.transparent===!0&&S.side===Vn&&S.forceSinglePass===!1?(S.side=Jt,S.needsUpdate=!0,hr(S,U,k),S.side=Bi,S.needsUpdate=!0,hr(S,U,k),S.side=Vn):hr(S,U,k)}this.compile=function(S,U,X=null){X===null&&(X=S),L!==null&&L.renderStart(S,U,X),E=J.get(X),E.init(U),y.push(E),X.traverseVisible(function(G){G.isLight&&G.layers.test(U.layers)&&(E.pushLight(G),G.castShadow&&E.pushShadow(G))}),S!==X&&S.traverseVisible(function(G){G.isLight&&G.layers.test(U.layers)&&(E.pushLight(G),G.castShadow&&E.pushShadow(G))}),E.setupLights(),L!==null&&L.updateLights(E.state.lightsArray),Qt=this.localClippingEnabled,bt=j.init(this.clippingPlanes,Qt),bt===!0&&j.setGlobalState(this.clippingPlanes,U),L!==null&&le.render(E.state.shadowsArray,X,U);let k=new Set;return S.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let de=G.material;if(de)if(Array.isArray(de))for(let Se=0;Se<de.length;Se++){let ue=de[Se];$u(ue,X,U,G),k.add(ue)}else $u(de,X,U,G),k.add(de)}),E=y.pop(),L!==null&&L.renderEnd(),k},this.compileAsync=function(S,U,X=null){let k=this.compile(S,U,X);return new Promise(G=>{function de(){if(k.forEach(function(Se){let _e=Pe.get(Se).currentProgram;(_e===void 0||_e.isReady())&&k.delete(Se)}),k.size===0){G(S);return}setTimeout(de,10)}lt.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let ql=null;function Gp(S){ql&&ql(S)}function Ju(){Vi.stop()}function Zu(){Vi.start()}let Vi=new Bf;Vi.setAnimationLoop(Gp),typeof self<"u"&&Vi.setContext(self),this.setAnimationLoop=function(S){ql=S,se.setAnimationLoop(S),S===null?Vi.stop():Vi.start()},se.addEventListener("sessionstart",Ju),se.addEventListener("sessionend",Zu),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){De("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;L!==null&&L.renderStart(S,U);let X=se.enabled===!0&&se.isPresenting===!0,k=C!==null&&(K===null||X)&&C.begin(w,K);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(se.cameraAutoUpdate===!0&&se.updateCamera(U),U=se.getCamera()),S.isScene===!0&&S.onBeforeRender(w,S,U,K),E=J.get(S,y.length),E.init(U),E.state.textureUnits=Ue.getTextureUnits(),y.push(E),ut.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Ut.setFromArrayCamera(U):Ge.setFromProjectionMatrix(ut,gn,U.reversedDepth),Qt=this.localClippingEnabled,bt=j.init(this.clippingPlanes,Qt),P=he.get(S,p.length),P.init(),p.push(P),this.info.render.frame++,se.enabled===!0&&se.isPresenting===!0){let Se=w.xr.getDepthSensingMesh();Se!==null&&Yl(Se,U,-1/0,w.sortObjects)}Yl(S,U,0,w.sortObjects),P.finish(),L!==null&&L.updateLights(E.state.lightsArray),w.sortObjects===!0&&P.sort(Oe,_t),dn=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,dn&&D.addToRenderList(P,S),this.info.autoReset===!0&&this.info.reset(),bt===!0&&j.beginShadows();let G=E.state.shadowsArray;if(le.render(G,S,U),bt===!0&&j.endShadows(),(k&&C.hasRenderPass())===!1){let Se=P.opaque,ue=P.transmissive;if(E.setupLights(),U.isArrayCamera){let _e=U.cameras;if(ue.length>0)for(let Te=0,Fe=_e.length;Te<Fe;Te++){let Ve=_e[Te];ju(Se,ue,S,Ve)}dn&&D.render(S);for(let Te=0,Fe=_e.length;Te<Fe;Te++){let Ve=_e[Te];Ku(P,S,Ve,Ve.viewport)}}else ue.length>0&&ju(Se,ue,S,U),dn&&D.render(S),Ku(P,S,U)}K!==null&&F===0&&(Ue.updateMultisampleRenderTarget(K),Ue.updateRenderTargetMipmap(K)),k&&C.end(w),S.isScene===!0&&S.onAfterRender(w,S,U),ae.resetDefaultState(),W=-1,$=null,y.pop(),y.length>0?(E=y[y.length-1],Ue.setTextureUnits(E.state.textureUnits),bt===!0&&j.setGlobalState(w.clippingPlanes,E.state.camera)):E=null,p.pop(),p.length>0?P=p[p.length-1]:P=null,L!==null&&L.renderEnd()};function Yl(S,U,X,k){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)E.pushLight(S),S.castShadow&&E.pushShadow(S);else if(S.isSprite){let Se=U.isArrayCamera?Ut:Ge;if(!S.frustumCulled||S.intersectsFrustum(Se)){k&&Rt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ut);let ue=ie.update(S),_e=S.material;_e.visible&&P.push(S,ue,_e,X,Rt.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){let Se=U.isArrayCamera?Ut:Ge;if(!S.frustumCulled||S.intersectsFrustum(Se)){let ue=ie.update(S),_e=S.material;if(k&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Rt.copy(S.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),Rt.copy(ue.boundingSphere.center)),Rt.applyMatrix4(S.matrixWorld).applyMatrix4(ut)),Array.isArray(_e)){let Te=ue.groups;for(let Fe=0,Ve=Te.length;Fe<Ve;Fe++){let Me=Te[Fe],He=_e[Me.materialIndex];He&&He.visible&&P.push(S,ue,He,X,Rt.z,Me,U)}}else _e.visible&&P.push(S,ue,_e,X,Rt.z,null,U)}}}let de=S.children;for(let Se=0,ue=de.length;Se<ue;Se++)Yl(de[Se],U,X,k)}function Ku(S,U,X,k){let{opaque:G,transmissive:de,transparent:Se}=S;E.setupLightsView(X),bt===!0&&j.setGlobalState(w.clippingPlanes,X),k&&fe.viewport(ne.copy(k)),G.length>0&&go(G,U,X),de.length>0&&go(de,U,X),Se.length>0&&go(Se,U,X),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function ju(S,U,X,k){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[k.id]===void 0){let Me=lt.has("EXT_color_buffer_half_float")||lt.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[k.id]=new rn(1,1,{generateMipmaps:!0,type:Me?Rn:an,minFilter:hi,samples:Math.max(4,ct.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:We.workingColorSpace})}let de=E.state.transmissionRenderTarget[k.id],Se=k.viewport||ne;de.setSize(Se.z*w.transmissionResolutionScale,Se.w*w.transmissionResolutionScale);let ue=w.getRenderTarget(),_e=w.getActiveCubeFace(),Te=w.getActiveMipmapLevel();w.setRenderTarget(de),w.getClearColor(Z),ge=w.getClearAlpha(),ge<1&&w.setClearColor(16777215,.5),w.clear(),dn&&D.render(X);let Fe=w.toneMapping;w.toneMapping=Hn;let Ve=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),E.setupLightsView(k),bt===!0&&j.setGlobalState(w.clippingPlanes,k),go(S,X,k),Ue.updateMultisampleRenderTarget(de),Ue.updateRenderTargetMipmap(de),lt.has("WEBGL_multisampled_render_to_texture")===!1){let Me=!1;for(let He=0,yt=U.length;He<yt;He++){let rt=U[He],{object:it,geometry:Bt,material:we,group:Wt}=rt;if(we.side===Vn&&it.layers.test(k.layers)){let Je=we.side;we.side=Jt,we.needsUpdate=!0,Qu(it,X,k,Bt,we,Wt),we.side=Je,we.needsUpdate=!0,Me=!0}}Me===!0&&(Ue.updateMultisampleRenderTarget(de),Ue.updateRenderTargetMipmap(de))}w.setRenderTarget(ue,_e,Te),w.setClearColor(Z,ge),Ve!==void 0&&(k.viewport=Ve),w.toneMapping=Fe}function go(S,U,X){let k=U.isScene===!0?U.overrideMaterial:null;for(let G=0,de=S.length;G<de;G++){let Se=S[G],{object:ue,geometry:_e,group:Te}=Se,Fe=Se.material;Fe.allowOverride===!0&&k!==null&&(Fe=k),ue.layers.test(X.layers)&&Qu(ue,U,X,_e,Fe,Te)}}function Qu(S,U,X,k,G,de){L!==null&&G.isNodeMaterial&&L.setObject(S,G),S.onBeforeRender(w,U,X,k,G,de),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),G.onBeforeRender(w,U,X,k,S,de),G.transparent===!0&&G.side===Vn&&G.forceSinglePass===!1?(G.side=Jt,G.needsUpdate=!0,w.renderBufferDirect(X,U,k,G,S,de),G.side=Bi,G.needsUpdate=!0,w.renderBufferDirect(X,U,k,G,S,de),G.side=Vn):w.renderBufferDirect(X,U,k,G,S,de),S.onAfterRender(w,U,X,k,G,de)}function eh(S){let U=0;for(let X of S)X.texture!==null&&U++;return U}function hr(S,U,X){U.isScene!==!0&&(U=hn);let k=Pe.get(S),G=E.state.lights,de=E.state.shadowsArray,Se=G.state.version,ue=te.getParameters(S,G.state,de,U,X,E.state.lightProbeGridArray),_e=te.getProgramCacheKey(ue),Te=k.programs;k.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,k.fog=U.fog;let Fe=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;k.envMap=R.get(S.envMap||k.environment,Fe),k.envMapRotation=k.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Te===void 0&&(S.addEventListener("dispose",et),Te=new Map,k.programs=Te,k.programVariants=new Map);let Ve=Te.get(_e);if(Ve!==void 0){if(k.currentProgram===Ve&&k.lightsStateVersion===Se)return nh(S,ue),Ve}else ue.uniforms=te.getUniforms(S),L!==null&&S.isNodeMaterial&&L.build(S,X,ue),S.onBeforeCompile(ue,w),Ve=te.acquireProgram(ue,_e),Te.set(_e,Ve),k.uniforms=ue.uniforms;let Me=k.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Me.clippingPlanes=j.uniform),nh(S,ue),k.needsLights=Xp(S),k.lightsStateVersion=Se,k.needsLights&&(Me.ambientLightColor.value=G.state.ambient,Me.lightProbe.value=G.state.probe,Me.sunLights.value=G.state.sun,Me.sunLightShadows.value=G.state.sunShadow,Me.directionalLights.value=G.state.directional,Me.directionalLightShadows.value=G.state.directionalShadow,Me.spotLights.value=G.state.spot,Me.spotLightShadows.value=G.state.spotShadow,Me.rectAreaLights.value=G.state.rectArea,Me.ltc_1.value=G.state.rectAreaLTC1,Me.ltc_2.value=G.state.rectAreaLTC2,Me.pointLights.value=G.state.point,Me.pointLightShadows.value=G.state.pointShadow,Me.hemisphereLights.value=G.state.hemi,Me.sunShadowMatrix.value=G.state.sunShadowMatrix,Me.sunShadowCascade.value=G.state.sunShadowCascade,Me.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Me.spotLightMatrix.value=G.state.spotLightMatrix,Me.spotLightMap.value=G.state.spotLightMap,Me.pointShadowMatrix.value=G.state.pointShadowMatrix),k.numLightProbeGrids=eh(E.state.lightProbeGridArray),k.currentProgram=Ve,k.uniformsList=null,Ve}function Vp(S,U,X,k,G){let de=Pe.get(S),Se=de.currentProgram.id+","+k+","+G,ue=de.programVariants.get(Se);return ue===void 0?(ue=hr(S,U,X),de.programVariants.set(Se,ue)):(de.currentProgram=ue,de.uniformsList=null,de.outputColorSpace=k,de.toneMapping=G),ue}function th(S){if(S.uniformsList===null){let U=S.currentProgram.getUniforms();S.uniformsList=Qs.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function nh(S,U){let X=Pe.get(S);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function Hp(S,U,X,k,G){U.isScene!==!0&&(U=hn),Ue.resetTextureUnits();let de=U.fog,Se=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?U.environment:null,ue=K===null?w.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:We.workingColorSpace,_e=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Te=R.get(k.envMap||Se,_e),Fe=k.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ve=!!X.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Me=!!X.morphAttributes.position,He=!!X.morphAttributes.normal,yt=!!X.morphAttributes.color,rt=Hn;k.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(rt=w.toneMapping);let it=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Bt=it!==void 0?it.length:0,we=Pe.get(k),Wt=E.state.lights;if(bt===!0&&(Qt===!0||S!==$)){let ht=S===$&&k.id===W;j.setState(k,S,ht)}let Je=!1,Hi=!1;k.version===we.__version?we.needsLights&&we.lightsStateVersion!==Wt.state.version||G.isBatchedMesh&&we.batching===!1||!G.isBatchedMesh&&we.batching===!0||G.isBatchedMesh&&we.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&we.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&we.instancing===!1||!G.isInstancedMesh&&we.instancing===!0||G.isSkinnedMesh&&we.skinning===!1||!G.isSkinnedMesh&&we.skinning===!0||G.isInstancedMesh&&we.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&we.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&we.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&we.instancingMorph===!1&&G.morphTexture!==null||we.envMap!==Te||k.fog===!0&&we.fog!==de||we.numClippingPlanes!==void 0&&(we.numClippingPlanes!==j.numPlanes||we.numIntersection!==j.numIntersection)||we.vertexAlphas!==Fe||we.vertexTangents!==Ve||we.morphTargets!==Me||we.morphNormals!==He||we.morphColors!==yt||we.morphTargetsCount!==Bt||we.numLightProbeGrids!==eh(E.state.lightProbeGridArray)?Je=!0:(we.outputColorSpace!==ue||we.toneMapping!==rt)&&(Hi=!0):(Je=!0,we.__version=k.version);let kt=we.currentProgram;(Je===!0||Hi===!0)&&(kt=Hi===!0?Vp(k,U,G,ue,rt):hr(k,U,G),L&&k.isNodeMaterial&&L.onUpdateProgram(k,kt,we));let xo=!1,vi=!1,Wi=!1,Ye=kt.getUniforms(),Ft=we.uniforms;if(fe.useProgram(kt.program)&&(xo=!0,vi=!0,Wi=!0),k.id!==W&&(W=k.id,vi=!0),xo||$!==S){fe.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),Ye.setValue(O,"projectionMatrix",S.projectionMatrix),Ye.setValue(O,"viewMatrix",S.matrixWorldInverse);let It=Ye.map.cameraPosition;It!==void 0&&It.setValue(O,Nn.setFromMatrixPosition(S.matrixWorld)),ct.logarithmicDepthBuffer&&Ye.setValue(O,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Ye.setValue(O,"isOrthographic",S.isOrthographicCamera===!0),$!==S&&($=S,vi=!0,Wi=!0)}if(we.needsLights&&(Wt.state.sunShadowMap.length>0&&Ye.setValue(O,"sunShadowMap",Wt.state.sunShadowMap,Ue),Wt.state.directionalShadowMap.length>0&&Ye.setValue(O,"directionalShadowMap",Wt.state.directionalShadowMap,Ue),Wt.state.spotShadowMap.length>0&&Ye.setValue(O,"spotShadowMap",Wt.state.spotShadowMap,Ue),Wt.state.pointShadowMap.length>0&&Ye.setValue(O,"pointShadowMap",Wt.state.pointShadowMap,Ue)),G.isSkinnedMesh){Ye.setOptional(O,G,"bindMatrix"),Ye.setOptional(O,G,"bindMatrixInverse");let ht=G.skeleton;ht&&(ht.boneTexture===null&&ht.computeBoneTexture(),Ye.setValue(O,"boneTexture",ht.boneTexture,Ue))}G.isBatchedMesh&&(Ye.setOptional(O,G,"batchingTexture"),Ye.setValue(O,"batchingTexture",G._matricesTexture,Ue),Ye.setOptional(O,G,"batchingIdTexture"),Ye.setValue(O,"batchingIdTexture",G._indirectTexture,Ue),Ye.setOptional(O,G,"batchingColorTexture"),G._colorsTexture!==null&&Ye.setValue(O,"batchingColorTexture",G._colorsTexture,Ue));let bn=X.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&ee.update(G,X,kt),(vi||we.receiveShadow!==G.receiveShadow)&&(we.receiveShadow=G.receiveShadow,Ye.setValue(O,"receiveShadow",G.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&U.environment!==null&&(Ft.envMapIntensity.value=U.environmentIntensity),Ft.dfgLUT!==void 0&&(Ft.dfgLUT.value=iv()),vi){if(Ye.setValue(O,"toneMappingExposure",w.toneMappingExposure),we.needsLights&&Wp(Ft,Wi),de&&k.fog===!0&&oe.refreshFogUniforms(Ft,de),oe.refreshMaterialUniforms(Ft,k,xe,Re,E.state.transmissionRenderTarget[S.id]),we.needsLights&&we.numLightProbeGrids>0){let ht=M,It=0;for(let Qn of E.state.lightProbeGridArray)Qn.texture!==null&&(ht.textures[It]=Qn.texture,ht.min[It]=Qn.boundingBox.min,ht.max[It]=Qn.boundingBox.max,ht.resolution[It]=Qn.resolution,It++);for(let Qn in ht)ht[Qn].length=It;Ft.probesSH.value=ht.textures,Ft.probesMin.value=ht.min,Ft.probesMax.value=ht.max,Ft.probesResolution.value=ht.resolution}Qs.upload(O,th(we),Ft,Ue)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Qs.upload(O,th(we),Ft,Ue),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Ye.setValue(O,"center",G.center),Ye.setValue(O,"modelViewMatrix",G.modelViewMatrix),Ye.setValue(O,"normalMatrix",G.normalMatrix),Ye.setValue(O,"modelMatrix",G.matrixWorld),k.uniformsGroups!==void 0){let ht=k.uniformsGroups;for(let It=0,Qn=ht.length;It<Qn;It++){let sh=ht[It];Ee.update(sh,kt),Ee.bind(sh,kt)}}return kt}function Wp(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function Xp(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(S,U,X){let k=Pe.get(S);k.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Pe.get(S.texture).__webglTexture=U,Pe.get(S.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:X,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){let X=Pe.get(S);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,X=0){K=S,V=U,F=X;let k=null,G=!1,de=!1;if(S){let ue=Pe.get(S);if(ue.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(O.FRAMEBUFFER,ue.__webglFramebuffer),ne.copy(S.viewport),ve.copy(S.scissor),Ae=S.scissorTest,fe.viewport(ne),fe.scissor(ve),fe.setScissorTest(Ae),W=-1;return}else if(ue.__webglFramebuffer===void 0)Ue.setupRenderTarget(S);else if(ue.__hasExternalTextures)Ue.rebindTextures(S,Pe.get(S.texture).__webglTexture,Pe.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Fe=S.depthTexture;if(ue.__boundDepthTexture!==Fe){if(Fe!==null&&Pe.has(Fe)&&(S.width!==Fe.image.width||S.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ue.setupDepthRenderbuffer(S)}}let _e=S.texture;(_e.isData3DTexture||_e.isDataArrayTexture||_e.isCompressedArrayTexture)&&(de=!0);let Te=Pe.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Te[U])?k=Te[U][X]:k=Te[U],G=!0):S.samples>0&&Ue.useMultisampledRTT(S)===!1?k=Pe.get(S).__webglMultisampledFramebuffer:Array.isArray(Te)?k=Te[X]:k=Te,ne.copy(S.viewport),ve.copy(S.scissor),Ae=S.scissorTest}else ne.copy(Ie).multiplyScalar(xe).floor(),ve.copy(Qe).multiplyScalar(xe).floor(),Ae=nt;if(X!==0&&(k=N),fe.bindFramebuffer(O.FRAMEBUFFER,k)&&fe.drawBuffers(S,k),fe.viewport(ne),fe.scissor(ve),fe.setScissorTest(Ae),G){let ue=Pe.get(S.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,ue.__webglTexture,X)}else if(de){let ue=U;for(let _e=0;_e<S.textures.length;_e++){let Te=Pe.get(S.textures[_e]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+_e,Te.__webglTexture,X,ue)}}else if(S!==null&&X!==0){let ue=Pe.get(S.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ue.__webglTexture,X)}W=-1};function ih(S){let U=Pe.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=ct.textureFormatReadable(S.format),U.__typeReadable=ct.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,X,k,G,de,Se,ue=0){if(!(S&&S.isWebGLRenderTarget)){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _e=Pe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Se!==void 0&&(_e=_e[Se],Array.isArray(_e)&&(_e=_e[0])),_e){fe.bindFramebuffer(O.FRAMEBUFFER,_e);try{let Te=S.textures[ue],Fe=Te.format,Ve=Te.type;S.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+ue);let Me=ih(Te);if(Me.__formatReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Me.__typeReadable===!1){De("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-k&&X>=0&&X<=S.height-G&&O.readPixels(U,X,k,G,re.convert(Fe),re.convert(Ve),de)}finally{let Te=K!==null?Pe.get(K).__webglFramebuffer:null;fe.bindFramebuffer(O.FRAMEBUFFER,Te)}}},this.readRenderTargetPixelsAsync=async function(S,U,X,k,G,de,Se,ue=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _e=Pe.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Se!==void 0&&(_e=_e[Se],Array.isArray(_e)&&(_e=_e[0])),_e)if(U>=0&&U<=S.width-k&&X>=0&&X<=S.height-G){fe.bindFramebuffer(O.FRAMEBUFFER,_e);let Te=S.textures[ue],Fe=Te.format,Ve=Te.type;S.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+ue);let Me=ih(Te);if(Me.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Me.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let He=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,He),O.bufferData(O.PIXEL_PACK_BUFFER,de.byteLength,O.STREAM_READ),O.readPixels(U,X,k,G,re.convert(Fe),re.convert(Ve),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let yt=K!==null?Pe.get(K).__webglFramebuffer:null;fe.bindFramebuffer(O.FRAMEBUFFER,yt);let rt=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await uf(O,rt,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,He),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,de),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(He),O.deleteSync(rt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,X=0){let k=Math.pow(2,-X),G=Math.floor(S.image.width*k),de=Math.floor(S.image.height*k),Se=U!==null?U.x:0,ue=U!==null?U.y:0;Ue.setTexture2D(S,0),O.copyTexSubImage2D(O.TEXTURE_2D,X,0,0,Se,ue,G,de),fe.unbindTexture()},this.copyTextureToTexture=function(S,U,X=null,k=null,G=0,de=0){let Se,ue,_e,Te,Fe,Ve,Me,He,yt,rt=S.isCompressedTexture?S.mipmaps[de]:S.image;if(X!==null)Se=X.max.x-X.min.x,ue=X.max.y-X.min.y,_e=X.isBox3?X.max.z-X.min.z:1,Te=X.min.x,Fe=X.min.y,Ve=X.isBox3?X.min.z:0;else{let Ye=Math.pow(2,-G);Se=Math.floor(rt.width*Ye),ue=Math.floor(rt.height*Ye),S.isDataArrayTexture?_e=rt.depth:S.isData3DTexture?_e=Math.floor(rt.depth*Ye):_e=1,Te=0,Fe=0,Ve=0}k!==null?(Me=k.x,He=k.y,yt=k.z):(Me=0,He=0,yt=0);let it=re.convert(U.format),Bt=re.convert(U.type),we;U.isData3DTexture?(Ue.setTexture3D(U,0),we=O.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Ue.setTexture2DArray(U,0),we=O.TEXTURE_2D_ARRAY):(Ue.setTexture2D(U,0),we=O.TEXTURE_2D),fe.activeTexture(O.TEXTURE0),fe.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,U.flipY),fe.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),fe.pixelStorei(O.UNPACK_ALIGNMENT,U.unpackAlignment);let Wt=fe.getParameter(O.UNPACK_ROW_LENGTH),Je=fe.getParameter(O.UNPACK_IMAGE_HEIGHT),Hi=fe.getParameter(O.UNPACK_SKIP_PIXELS),kt=fe.getParameter(O.UNPACK_SKIP_ROWS),xo=fe.getParameter(O.UNPACK_SKIP_IMAGES);fe.pixelStorei(O.UNPACK_ROW_LENGTH,rt.width),fe.pixelStorei(O.UNPACK_IMAGE_HEIGHT,rt.height),fe.pixelStorei(O.UNPACK_SKIP_PIXELS,Te),fe.pixelStorei(O.UNPACK_SKIP_ROWS,Fe),fe.pixelStorei(O.UNPACK_SKIP_IMAGES,Ve);let vi=S.isDataArrayTexture||S.isData3DTexture,Wi=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){let Ye=Pe.get(S),Ft=Pe.get(U),bn=Pe.get(Ye.__renderTarget),ht=Pe.get(Ft.__renderTarget);fe.bindFramebuffer(O.READ_FRAMEBUFFER,bn.__webglFramebuffer),fe.bindFramebuffer(O.DRAW_FRAMEBUFFER,ht.__webglFramebuffer);for(let It=0;It<_e;It++)vi&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Pe.get(S).__webglTexture,G,Ve+It),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Pe.get(U).__webglTexture,de,yt+It)),O.blitFramebuffer(Te,Fe,Te+Se,Fe+ue,Me,He,Me+Se,He+ue,O.DEPTH_BUFFER_BIT,O.NEAREST);fe.bindFramebuffer(O.READ_FRAMEBUFFER,null),fe.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(G!==0||S.isRenderTargetTexture||Pe.has(S)){let Ye=Pe.get(S),Ft=Pe.get(U);fe.bindFramebuffer(O.READ_FRAMEBUFFER,I),fe.bindFramebuffer(O.DRAW_FRAMEBUFFER,B);for(let bn=0;bn<_e;bn++)vi?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ye.__webglTexture,G,Ve+bn):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ye.__webglTexture,G),Wi?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ft.__webglTexture,de,yt+bn):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ft.__webglTexture,de),G!==0?O.blitFramebuffer(Te,Fe,Te+Se,Fe+ue,Me,He,Me+Se,He+ue,O.COLOR_BUFFER_BIT,O.NEAREST):Wi?O.copyTexSubImage3D(we,de,Me,He,yt+bn,Te,Fe,Se,ue):O.copyTexSubImage2D(we,de,Me,He,Te,Fe,Se,ue);fe.bindFramebuffer(O.READ_FRAMEBUFFER,null),fe.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Wi?S.isDataTexture||S.isData3DTexture?O.texSubImage3D(we,de,Me,He,yt,Se,ue,_e,it,Bt,rt.data):U.isCompressedArrayTexture?O.compressedTexSubImage3D(we,de,Me,He,yt,Se,ue,_e,it,rt.data):O.texSubImage3D(we,de,Me,He,yt,Se,ue,_e,it,Bt,rt):S.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,de,Me,He,Se,ue,it,Bt,rt.data):S.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,de,Me,He,rt.width,rt.height,it,rt.data):O.texSubImage2D(O.TEXTURE_2D,de,Me,He,Se,ue,it,Bt,rt);fe.pixelStorei(O.UNPACK_ROW_LENGTH,Wt),fe.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Je),fe.pixelStorei(O.UNPACK_SKIP_PIXELS,Hi),fe.pixelStorei(O.UNPACK_SKIP_ROWS,kt),fe.pixelStorei(O.UNPACK_SKIP_IMAGES,xo),de===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&O.generateMipmap(we),fe.unbindTexture()},this.initRenderTarget=function(S){Pe.get(S).__webglFramebuffer===void 0&&Ue.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ue.setTextureCube(S,0):S.isData3DTexture?Ue.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ue.setTexture2DArray(S,0):Ue.setTexture2D(S,0),fe.unbindTexture()},this.resetState=function(){V=0,F=0,K=null,fe.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=We._getDrawingBufferColorSpace(e),t.unpackColorSpace=We._getUnpackColorSpace()}};var ft=n=>document.getElementById(n),yn=["#5fffe0","#b68aff","#ffac5c","#62bcff","#ff7bb6"],as=ft("sky"),Jf=ft("world"),Q=as.getContext("2d"),Zt,Kt,us,Cl,Ru,qn=1,ls=0,In=0,Zf=0,vn=[],Ln=0,tr,Dn=matchMedia("(prefers-reduced-motion: reduce)").matches,Tu=new Fr,Rl=new Ys(-1,1,1,-1,1,3e3);Rl.position.z=1500;var cs,Eu=yn.map((n,e)=>{let t=new Image,i="gem"+[4,2,5,1,3][e]+".webp";return t.src=window.localAssets?.[i]??i,t});if(Jf.getContext("webgl2",{alpha:!0,antialias:!0,preserveDrawingBuffer:!0})){cs=new wl({canvas:Jf,alpha:!0,antialias:!0,preserveDrawingBuffer:!0});let n=new Hr(1,72,48);for(let e of Eu){let t=new qr().load(e.src);t.colorSpace=Xt;let i=new _n(n,new Wr({matcap:t}));i.userData.flow=$h(i.material),Tu.add(i)}}var ao;function Pu(){Zt=as.clientWidth,Kt=as.clientHeight;let n=Math.min(devicePixelRatio,2);as.width=Zt*n,as.height=Kt*n,Q.setTransform(n,0,0,n,0,0),cs?.setPixelRatio(n),cs?.setSize(Zt,Kt,!1),Object.assign(Rl,{left:0,right:Zt,top:Kt,bottom:0}),Rl.updateProjectionMatrix(),us=Zt<=760?Zt:Zt-(ft("txmap")||ft("details")).getBoundingClientRect().width-Zt*.045,Cl=us*.51,Ru=Kt*(Zt<=760?.52:.477),ao=document.createElement("canvas"),ao.width=as.width,ao.height=as.height;let e=ao.getContext("2d");e.scale(n,n);let t=17,i=()=>(t=t*16807%2147483647)/2147483647;for(let s=0;s<Zt*Kt/540;s++){let r=i()*Zt,o=i()*Kt;e.fillStyle="rgba(185,210,255,"+(i()**3*.68+.09)+")",e.beginPath(),e.arc(r,o,i()**4*1.05+.25,0,7),e.fill()}}var sv=[[0,0],[-.252,-.21],[.258,.21],[.219,-.287],[-.249,.241]],rv=[[0,-.035],[-.238,-.15],[.23,.075],[.18,-.265],[-.217,.177]];function Kf(){let n=Zt<=760,e=Math.min(us*(n?.13:.106),Kt*(n?.106:.146))*qn,t=Math.max(...vn.map(i=>i.pool.activity?i.pool.swaps:i.pool.liq),1);for(let[i,s]of vn.entries()){let[r,o]=(s.pool.dex==="TX DEX"?rv:sv)[i];n&&(r*=1.24,o*=.91);let a=i===0?0:i%2?-.11:.13,l=r*Math.cos(ls)+a*Math.sin(ls);s.z=a*Math.cos(ls)-r*Math.sin(ls),s.x=Cl+l*us*qn,s.y=Ru+o*Kt*qn+Math.sin(In*.47+i*2)*4,s.r=e*(.19+.81*Math.cbrt((s.pool.activity?s.pool.swaps:s.pool.liq)/t))*(1+s.z*.38),i===1&&!n&&(s.y=Math.max(s.y,ft("token").offsetTop+ft("token").offsetHeight+s.r+20)),i===3&&Zt<=1e3&&(s.y=Math.max(s.y,ft("token").offsetTop+ft("token").offsetHeight+s.r+10)),i===2&&(s.y-=n?27:32),mi&&i===Ln&&(s.x+=(Cl-s.x)*mi,s.y+=(Kt*.47-s.y)*mi,s.z+=(.25-s.z)*mi,s.r+=(Math.min(us*.225,Kt*.2)*qn-s.r)*mi),Object.assign(s.el.style,{width:s.r*2+"px",height:s.r*2+"px",left:s.x+"px",top:s.y+"px",zIndex:String(10+Math.round(s.z*10))})}}function Al(n,e,t,i,s){Q.save(),Q.translate(Cl,Ru),Q.rotate(e),Q.beginPath(),Q.ellipse(0,0,n,n*t,0,0,7),Q.strokeStyle="rgba(143,175,246,"+i+")",Q.lineWidth=.9,Q.stroke();for(let r=0;r<90;r++){let o=r*.069813+s+In*.014;Q.fillStyle=r%15?"#a1c3ff45":"#bddeffae",Q.beginPath(),Q.arc(n*Math.cos(o),n*t*Math.sin(o),r%15?.7:1.85,0,7),Q.fill()}Q.restore()}function ov(){let n=vn[Ln];if(n){Q.save();for(let e of vn){if(e===n||pi)continue;let t=e.pool.assets.filter(a=>n.pool.assets.includes(a)).length;if(!t)continue;let{x:i,y:s}=n,r=e.x-i,o=e.y-s;Q.beginPath(),Q.moveTo(i,s),Q.quadraticCurveTo(i+r*.5-o*.22,s+o*.5+r*.22,e.x,e.y),Q.strokeStyle=yn[Ln]+(t===2?"98":"48"),Q.lineWidth=t===2?2:1.2,Q.setLineDash([5,6]),Q.lineDashOffset=-In*7,Q.stroke()}Q.restore()}}function av(n){let e=n.pool.relative;if(!e)return;let t=Math.min(18,4+Math.round(Math.log1p(Math.abs(e)*1e3)*3));Q.save(),Q.lineWidth=2,Q.lineCap="round",Q.strokeStyle=e>0?"#5fffe0":"#ff82aa";for(let i=0;i<t;i++){let s=(In*.46+i*.38196)%1,r=i*2.39996,o=n.r+14+(e>0?1-s:s)*Math.min(55,n.r*.8);Q.globalAlpha=Math.sin(Math.PI*s)*.8,Q.beginPath(),Q.moveTo(n.x+o*Math.cos(r),n.y+o*Math.sin(r)),Q.lineTo(n.x+(o+10)*Math.cos(r),n.y+(o+10)*Math.sin(r)),Q.stroke()}Q.restore()}var pi=!1,mi=0;function Pl(n){pi=n,ft("isolate").textContent=n?"Show all":vn[Ln]?.pool.hint?"Focus level":"Focus pool",ft("isolate").setAttribute("aria-pressed",String(n));for(let[e,t]of vn.entries())t.el.hidden=n&&e!==Ln}ft("isolate").onclick=()=>Pl(!pi);window.addEventListener("keydown",n=>{n.key==="Escape"&&!ft("modal").open&&Pl(!1)});var Au=null,wu=0,Cu=null;function jf(n){Cu=n}function Iu(n){Au=n}function Qf(n){let e=document.body.dataset.world==="reef",t=Math.min(.05,(n-Zf)/1e3);Zf=n,Dn||(In+=t),mi+=(Number(pi)-mi)*(Dn?1:1-Math.exp(-12*t)),Math.abs(Number(pi)-mi)<.001&&(mi=Number(pi)),Q.clearRect(0,0,Zt,Kt),id(Q,Zt,Kt,In,ao),Kf();let i=Math.min(us,Kt*1.42)*qn;Al(i*.31,-.32,.49,.23,1),Al(i*.435,.28,.51,.2,2),Al(i*.55,-.38,.51,.14,3),Al(i*.61,.22,.66,.09,4),ov();for(let[s,r]of vn.entries()){if(pi&&s!==Ln)continue;av(r),document.body.dataset.world==="cosmos"&&r.pool.ring&&(Q.save(),Q.translate(r.x,r.y),Q.rotate(-16*Math.PI/180),Q.strokeStyle="#bfdcff99",Q.lineWidth=1.3,Q.beginPath(),Q.ellipse(0,0,1.7*r.r,.44*r.r,0,Math.PI,2*Math.PI),Q.stroke(),Q.restore()),!e&&s===Ln&&Cu&&(Q.save(),Q.translate(r.x,r.y),Q.rotate(.32),Q.lineWidth=2.5,Cu.forEach((u,f)=>{Q.strokeStyle=u?u.change>0?"#45ffcc":u.change<0?"#ff779d":"#ffdf86":"#b6c9e488",Q.setLineDash(u?[]:[3,5]),Q.beginPath(),Q.ellipse(0,0,1.95*r.r,.64*r.r,0,Math.PI+f*Math.PI/6+.03,Math.PI+(f+1)*Math.PI/6-.03),Q.stroke()}),Q.restore());let{x:o,y:a,r:l,pool:c}=r;if(r.flow=(r.flow??s*1.82)+(Dn?0:t)*(.36+.081*Math.log2(1+Math.max(0,c.swaps||0))),r.flash&&!Dn){let u=(In-r.flash.start)/1.35;u>=1?delete r.flash:(Q.save(),Q.strokeStyle=r.flash.buy?"#5fffe0":"#ff7bb6",Q.globalAlpha=1-u,Q.lineWidth=4,Q.beginPath(),Q.arc(o,a,l+4+42*(r.flash.buy?1-u:u),0,Math.PI*2),Q.stroke(),Q.restore())}if(c.activity){let u=-Math.PI/2,f=u+2*Math.PI;Q.save(),Q.lineWidth=3,Q.beginPath(),Q.arc(o,a,l+3,u,f),Q.strokeStyle=c.swaps?"#ff78b1":"#73809c",Q.stroke(),c.buys&&(Q.beginPath(),Q.arc(o,a,l+3,u,u+2*Math.PI*c.buys/c.swaps),Q.strokeStyle="#63ffdb",Q.stroke()),Q.restore()}let h=Q.createRadialGradient(o,a,l*.45,o,a,l*2.2);if(c.activity&&(Q.globalAlpha=.2+.8*c.intensity),h.addColorStop(0,yn[s]+"61"),h.addColorStop(.38,yn[s]+"22"),h.addColorStop(1,yn[s]+"00"),Q.fillStyle=h,Q.fillRect(o-l*2.2,a-l*2.2,l*4.4,l*4.4),Q.globalAlpha=1,c.swaps){let u=Math.ceil(10*Math.log2(c.swaps+1)),f=Math.round(u*c.buys/c.swaps);for(let x=0;x<u;x++){let _=x<f,m=(x*.618034+In*(.16+.032*Math.log2(1+c.swaps)))%1,g=_?1-m:m,b=x*2.39996+(_?1:-1)*(m*1.8+In*.15),T=l+5+g*(l*.7+16),M=o+Math.cos(b)*T,P=a+Math.sin(b)*T;Q.globalAlpha=Math.sin(Math.PI*m)*.85,Q.fillStyle=_?"#67ffce":"#ff89ab",Q.beginPath(),Q.arc(M,P,.8+x%4*.3,0,7),Q.fill()}Q.globalAlpha=1}let d=(In*(.15+Math.log10(1+c.swaps)*.29)+s*.28)%1;if(c.swaps&&(Q.globalAlpha=.38*(1-d),Q.strokeStyle=yn[s],Q.lineWidth=1.5,Q.beginPath(),Q.arc(o,a,l*(1.02+d*.43),0,7),Q.stroke(),Q.globalAlpha=1),s===Ln&&Au!==null){wu+=(Au-wu)*(Dn?1:1-Math.exp(-14*t));let u=l+19,f=-Math.PI/2,x=f+Math.PI*2*wu;Q.save(),Q.lineWidth=4,Q.lineCap="round",Q.strokeStyle="#abc1f63b",Q.beginPath(),Q.arc(o,a,u,0,Math.PI*2),Q.stroke();let _=Q.createLinearGradient(o-u,a,o+u,a);_.addColorStop(0,"#aa8bff"),_.addColorStop(1,"#65fff2"),Q.strokeStyle=_,Q.shadowColor="#7edaff",Q.shadowBlur=10,Q.beginPath(),Q.arc(o,a,u,f,x),Q.stroke(),Q.fillStyle="#fff",Q.beginPath(),Q.arc(o+u*Math.cos(x),a+u*Math.sin(x),4,0,Math.PI*2),Q.fill(),Q.restore()}s===Ln&&(Q.lineWidth=1,Q.strokeStyle=yn[s]+"a8",Q.beginPath(),Q.arc(o,a,l+7,0,7),Q.stroke(),Q.setLineDash([2,7]),Q.beginPath(),Q.arc(o,a,l+12,0,7),Q.stroke(),Q.setLineDash([])),e?Zh(Q,o,a,l,r.flow,yn[s]):!cs&&Eu[s].naturalWidth&&Q.drawImage(Eu[s],o-l,a-l,l*2,l*2),!cs&&!e&&Jh(Q,o,a,l,r.flow)}cs&&!e&&(Tu.children.forEach((s,r)=>{let o=vn[r];s.visible=!!o&&(!pi||r===Ln),o&&(s.userData.flow.value=o.flow??0,s.position.set(o.x,Kt-o.y,o.z*500),s.scale.setScalar(o.r))}),cs.render(Tu,Rl)),requestAnimationFrame(Qf)}function ep(n,e){let t=vn.find(i=>i.pool.id===n);t&&!Dn&&(t.flash={start:In,buy:e})}function lo(n,e,t,i){Ln=e,td(n[e]);let s=document.activeElement?.dataset.pool;ft("labels").replaceChildren(),vn=n.map((r,o)=>{r.activity&&(r.intensity=wr(r).brightness);let a=document.createElement("button");a.className="node",a.style.setProperty("--tone",yn[o]),a.setAttribute("aria-pressed",String(o===e));let l=document.createElement("span");l.className="tag",l.textContent=r.name;let c=document.createElement("small");if(c.textContent=r.dex+" \xB7 "+(r.activity?r.swaps.toLocaleString()+" swaps":i(r.liq)),l.append(c),a.append(l),ft("labels").append(a),a.dataset.pool=r.id,r.assets){let d=document.createElement("span");d.className="backingMark",d.setAttribute("role","img"),a.append(d)}if(r.ring){a.insertAdjacentHTML("afterbegin",$i(r.ring));let d=document.createElement("span");d.className="ringLabel",d.textContent="Reserve change \xB7 "+Yi(r.ring[5]),a.append(d)}let h=document.createElement("small");if(h.className="preview",h.textContent=r.hint||r.swaps+" swaps \xB7 5m \xB7 "+r.buys+" buys / "+r.sells+" sells",l.append(h),o===e){let d=document.createElement("small");d.className="deep",d.textContent=r.hint||h.textContent+" \xB7 "+i(r.vol)+" volume (24h)",l.append(d)}return a.onclick=d=>{if(d.detail&&Lu)return;d.isTrusted&&!document.body.classList.contains("replaying")&&window.dispatchEvent(new CustomEvent("poolwave-pick",{detail:r.id})),t(o),r.dex==="TX DEX"&&Do();let u=ft("labels").children[o];d.detail?(u.classList.add("peek"),setTimeout(()=>u.classList.remove("peek"),3500)):u.focus({preventScroll:!0})},a.onblur=()=>a.classList.remove("peek"),a.onpointerleave=d=>{d.pointerType==="mouse"&&a.classList.remove("peek")},{pool:r,el:a}}),Pl(pi&&!!vn.length),Pu(),Kf(),s&&vn.find(r=>r.pool.id===s)?.el.focus({preventScroll:!0})}var Lu=!1;ft("space").onpointerdown=n=>{Lu=!1,!n.target.closest("#token,.controls,#voyage,#isolate")&&(tr={x:n.clientX,angle:ls})};window.addEventListener("pointermove",n=>{if(!tr)return;let e=n.clientX-tr.x;Math.abs(e)>4&&(Lu=!0),ls=Math.max(-.54,Math.min(.54,tr.angle+e/us*2))});window.addEventListener("pointerup",()=>tr=null);window.addEventListener("pointercancel",()=>tr=null);ft("reset").onclick=()=>{ls=0,qn=1,Pl(!1)};ft("plus").onclick=()=>qn=Math.min(1.4,qn+.1);ft("minus").onclick=()=>qn=Math.max(.65,qn-.1);function tp(n){function e(){document.body.dataset.paused=String(Dn);let t=Dn?"Play motion":"Pause motion";ft("play").title=t,ft("play").setAttribute("aria-label",t),ft("play").innerHTML=n(Dn?"play":"pause")}ft("play").onclick=()=>{Dn=!Dn,e()},e()}window.addEventListener("resize",Pu);Pu();requestAnimationFrame(Qf);async function Il(n,e,t){let i=(r,o)=>Response.json(r,{status:o,headers:{"Cache-Control":"no-store"}});if(!["SOL","JitoSOL","JUP","BONK"].includes(n)||!["100","500","1000","2000"].includes(e))return i({},400);let s=t[n];try{let r=await fetch("https://stakelens.onrender.com/assessment?"+new URLSearchParams({mint:s,positionUsd:e,compare:"jupiter",entry:"poolwave"}),{credentials:"omit",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(45e3)});if(!r.ok)return i({},503);let{report:o}=await r.json(),a=o.comparison;return lv(o,s,Number(e))?i({ray:o.estimatedProceedsUsd,jup:a.proceedsUsdc,rayTime:o.quoteTimestamp,jupTime:a.timestamp,credits:o.disclosures.attribution,usage:o.disclosures.usage},200):i({},503)}catch{return i({},503)}}function lv(n,e,t,i=Date.now()){let s=n?.comparison;return!!(s&&n.market?.reference&&n.tokenMint===e&&n.positionUsd===t&&n.quote?.source?.startsWith("Raydium")&&n.quote.inputs.inputMint===e&&s.inputMint===e&&s.source?.startsWith("Jupiter")&&s.outputMint===n.quote.inputs.outputMint&&s.outputMint==="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"&&/^[1-9]\d*$/.test(s.inputAmountAtomic)&&s.inputAmountAtomic===n.quote.inputs.inputAmountAtomic&&[n.estimatedProceedsUsd,s.proceedsUsdc].every(r=>Number.isFinite(r)&&r>0)&&[s.timestamp,n.quoteTimestamp].every(r=>Math.abs(i-Date.parse(r))<6e4&&Date.parse(r)<=i+5e3))}var Nt={SOL:"So11111111111111111111111111111111111111112",JitoSOL:"J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn",JUP:"JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",BONK:"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",USDC:"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",XSGD:"71S9cppWipeUEQDFngYwxjoxB6Sz1MUqX72byLsVYJqy"};var gi=n=>document.getElementById(n),Du,hs=0,Ll;function Nu(n,e,t,i){let s=gi("positionLab"),r=(u,f)=>t?f:u;if(!i||!["SOL","BONK","JUP","JitoSOL"].includes(n)){s.hidden=!0,Du=null,hs++,clearTimeout(Ll),Iu(null);return}s.hidden=!1;let o=gi("positionRange"),a=gi("positionCheck"),l=gi("positionResult"),c=n+":"+e.id;function h(){hs++,clearTimeout(Ll),l.replaceChildren(),a.disabled=!1,a.textContent=r("Compare live quotes","\uC2E4\uC2DC\uAC04 \uACAC\uC801 \uBE44\uAD50")}function d(){let u=Xi[Number(o.value)],f=ph(u,e.liq),x="$"+u.toLocaleString("en-US");o.setAttribute("aria-valuetext",x),gi("positionValue").textContent=x,gi("positionShare").textContent=f?(f.pct<.001?"<0.001":f.pct.toLocaleString("en-US",{maximumFractionDigits:3}))+r("% of displayed reserves \xB7 log ring","% \xB7 \uD45C\uC2DC\uB41C \uC900\uBE44\uAE08 \uB300\uBE44 (\uB85C\uADF8 \uB208\uAE08)"):r("Reserve ratio unavailable","\uC900\uBE44\uAE08 \uBE44\uC728 \uC5C6\uC74C"),gi("orbitMini").style.setProperty("--arc",(f?.arc??0)*360+"deg"),Iu(f?.arc??null)}Du!==c&&h(),Du=c,gi("positionTitle").textContent=r("Test position","\uD3EC\uC9C0\uC158 \uC2DC\uBBAC\uB808\uC774\uC158")+" \xB7 "+n,gi("positionNote").textContent=r("Ring shows relative size, not price impact. Both routes can use other pools. No trade.","\uB9C1\uC740 \uAC00\uACA9 \uC601\uD5A5\uC774 \uC544\uB2CC \uC0C1\uB300\uC801 \uADDC\uBAA8\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uB450 \uACBD\uB85C \uBAA8\uB450 \uB2E4\uB978 \uD480\uC744 \uC774\uC6A9\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uAC70\uB798\uB294 \uC2E4\uD589\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."),o.oninput=()=>{h(),d()},d(),a.onclick=async()=>{let u=++hs,f=Xi[Number(o.value)];clearTimeout(Ll),a.disabled=!0,l.textContent=r("Checking both routes\u2026","\uB450 \uACBD\uB85C \uD655\uC778 \uC911\u2026");try{let x=await Il(n,String(f),Nt);if(!x.ok)throw Error();let _=await x.json(),m=mh(_,f);if(u!==hs)return;if(!m||!Array.isArray(_.credits)||!_.usage)throw Error();l.replaceChildren();for(let M of m.rows){let P=document.createElement("div"),E=document.createElement("strong");E.textContent=M.venue+" \xB7 "+M.value.toFixed(4)+" USDC",P.append(E,document.createElement("br"),(M.bps>0?"+":"")+M.bps.toFixed(1)+r(" bps vs reference"," bp \uAE30\uC900\uAC00 \uB300\uBE44")+" \xB7 "+M.time+" UTC"),l.append(P)}let g=document.createElement("b");g.textContent=r("Estimated gap \xB7 ","\uC608\uC0C1 \uCC28\uC774 \xB7 ")+m.gap.toFixed(4)+" USDC",l.append(g);let b=document.createElement("details"),T=document.createElement("summary");T.textContent=r("Fees, sources & usage","\uC218\uC218\uB8CC, \uCD9C\uCC98 \uBC0F \uC774\uC6A9 \uC870\uAC74"),b.append(T,_.usage,document.createElement("br"));for(let M of _.credits){let P=document.createElement("a");P.textContent=M.label,M.url?.startsWith("https://")&&(P.href=M.url),P.rel="noopener",P.target="_blank",b.append(P," ")}l.append(b),Ll=setTimeout(()=>{u===hs&&(l.textContent=r("Quotes expired. Refresh to compare.","\uACAC\uC801 \uB9CC\uB8CC \xB7 \uB2E4\uC2DC \uBE44\uAD50\uD558\uC138\uC694."))},Math.max(0,m.expires-Date.now()))}catch{u===hs&&(l.textContent=r("Two fresh quotes unavailable. Try again.","\uCD5C\uC2E0 \uACAC\uC801 \uB450 \uAC1C\uB97C \uAC00\uC838\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694."))}finally{u===hs&&(a.disabled=!1)}}}var Dl={global:["English","USD","en-US","UTC"],kr:["\uD55C\uAD6D\uC5B4","KRW","ko-KR","Asia/Seoul"],sg:["Singapore","SGD","en-SG","Asia/Singapore"],pk:["Pakistan","PKR","en-PK","Asia/Karachi"]};function ip(n,e=""){let t=new URLSearchParams(n).get("region");return Object.hasOwn(Dl,t)?t:/^ko(-|$)/i.test(e)?"kr":"global"}function np(n,e,t=Date.now()){let i=n?.time_last_update_unix*1e3,s=n?.rates?.[e];return n?.result!=="success"||n.base_code!=="USD"||!["KRW","SGD","PKR"].includes(e)||!Number.isFinite(s)||s<=0||!Number.isSafeInteger(i)||i>t+3e5||t-i>48*36e5?null:{rate:s,ts:i}}async function sp(n){let e="pw.fx.v1";try{let r=JSON.parse(localStorage.getItem(e)),o=np(r,n);if(o&&Date.now()-o.ts<864e5)return o}catch{}let t=await fetch("https://open.er-api.com/v6/latest/USD",{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9e3)});if(!t.ok)return null;let i=await t.json(),s=np(i,n);if(s)try{localStorage.setItem(e,JSON.stringify(i))}catch{}return s}function co(n,e,t,i=!1){let[,s,r]=Dl[e];if(!t||!Number.isFinite(n)||!Number.isFinite(n*t.rate))return"\u2014";let o=n*t.rate,a=new Intl.NumberFormat(r,{style:"currency",currency:s,...i?{notation:"compact",maximumSignificantDigits:4}:{maximumSignificantDigits:6}}).format(o);return e==="sg"?a.replace(/^\$/,"S$"):a}function rp(n,e,t){let i=n.trim();if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,6})?$/.test(i))return null;let s=Number(i.replaceAll(",","")),r=e*t;if(!Number.isFinite(s)||s<=0||!Number.isFinite(r)||r<=0)return null;let o=s-r;return{diff:o,percent:100*o/r}}var nr=new Map(Object.entries({"How to read":"\uC0AC\uC6A9\uBC95",Install:"\uC124\uCE58",Snapshot:"\uACF5\uC720",Liquidity:"\uC720\uB3D9\uC131",Activity:"\uAC70\uB798 \uD65C\uB3D9","Execution \u2197":"\uCCB4\uACB0 \uBE44\uAD50 \u2197","Pairs \u2197":"\uAC70\uB798\uC30D \u2197","Focus pool":"\uD480 \uD655\uB300","Show all":"\uC804\uCCB4 \uBCF4\uAE30","Pool details":"\uD480 \uC815\uBCF4","5m swaps":"\uCD5C\uADFC 5\uBD84 \uAC70\uB798","Assess exit cost":"\uB9E4\uB3C4 \uBE44\uC6A9 \uBD84\uC11D \u2197","Volume \xB7 24h":"24\uC2DC\uAC04 \uAC70\uB798\uB7C9","Swaps \xB7 5m":"5\uBD84 \uAC70\uB798 \uAC74\uC218",Play:"\uC7AC\uC0DD",Pause:"\uC815\uC9C0",Latest:"\uCD5C\uC2E0","Research Report":"\uB9AC\uC11C\uCE58 \uBCF4\uACE0\uC11C (\uC601\uBB38)","Compare exit routes \u2197":"\uB9E4\uB3C4 \uACBD\uB85C \uBE44\uAD50 \u2197","Compare pools":"\uD480 \uBE44\uAD50","Data by CoinGecko \xB7 GeckoTerminal":"\uCD9C\uCC98 \xB7 CoinGecko / GeckoTerminal","Select an asset":"\uC790\uC0B0 \uC120\uD0DD","Solana pairs":"\uC194\uB77C\uB098 \uAC70\uB798\uC30D","Compare pools by reserve size and recent activity. Prices are in USD for the first asset.":"\uD480\uC758 \uC720\uB3D9\uC131\uACFC \uCD5C\uADFC \uAC70\uB798\uB97C \uBE44\uAD50\uD558\uC138\uC694. \uAC00\uACA9\uC740 \uCCAB \uBC88\uC9F8 \uC790\uC0B0\uC758 \uBBF8\uAD6D \uB2EC\uB7EC \uAE30\uC900\uC785\uB2C8\uB2E4.","Fetching pools\u2026":"\uD480 \uBD88\uB7EC\uC624\uB294 \uC911\u2026","Waiting for a second observation":"\uB2E4\uC74C \uAD00\uCE21\uAC12\uC744 \uAE30\uB2E4\uB9AC\uB294 \uC911","Replay starts after two live readings":"\uC2E4\uC2DC\uAC04 \uB370\uC774\uD130\uAC00 \uB450 \uBC88 \uC218\uC9D1\uB418\uBA74 \uC7AC\uC0DD\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.","Size \xB7 5m swaps":"\uD06C\uAE30 \xB7 5\uBD84 \uAC70\uB798 \uC218","Glow \xB7 turnover":"\uBC1D\uAE30 \xB7 \uD68C\uC804\uC728","Turnover unavailable":"\uD68C\uC804\uC728 \uC815\uBCF4 \uC5C6\uC74C","No swaps in this window":"\uCD5C\uADFC 5\uBD84\uAC04 \uAC70\uB798 \uC5C6\uC74C","Session trend needs two live readings for this pool.":"\uCD94\uC138\uB97C \uBCF4\uB824\uBA74 \uC774 \uD480\uC758 \uC2E4\uC2DC\uAC04 \uAD00\uCE21\uAC12\uC774 2\uAC1C \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4.","Swap count \xB7 5m":"5\uBD84 \uAC70\uB798 \uAC74\uC218","Checking recent swaps\u2026":"\uCD5C\uADFC \uAC70\uB798 \uD655\uC778 \uC911\u2026","No recent trade in sample":"\uD45C\uBCF8\uC5D0 \uCD5C\uADFC \uAC70\uB798 \uC5C6\uC74C","Waiting for next trade sample":"\uB2E4\uC74C \uAC70\uB798 \uD45C\uBCF8 \uB300\uAE30 \uC911","Trade sample unavailable":"\uAC70\uB798 \uD45C\uBCF8\uC744 \uBD88\uB7EC\uC62C \uC218 \uC5C6\uC2B5\uB2C8\uB2E4","Saved activity":"\uC800\uC7A5\uB41C \uAC70\uB798 \uD65C\uB3D9","Shared pool unavailable. Showing another pool.":"\uACF5\uC720\uB41C \uD480\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC5B4 \uB2E4\uB978 \uD480\uC744 \uD45C\uC2DC\uD569\uB2C8\uB2E4.","Share snapshot":"\uC2A4\uB0C5\uC0F7 \uACF5\uC720","Save PNG":"PNG \uC800\uC7A5","Copy live link":"\uC2E4\uC2DC\uAC04 \uB9C1\uD06C \uBCF5\uC0AC","Link copied":"\uBCF5\uC0AC \uC644\uB8CC","The PNG captures these figures. The link opens the current market view.":"PNG\uC5D0\uB294 \uD604\uC7AC \uC218\uCE58\uAC00 \uC800\uC7A5\uB429\uB2C8\uB2E4. \uB9C1\uD06C\uB97C \uC5F4\uBA74 \uCD5C\uC2E0 \uC2DC\uC7A5 \uC815\uBCF4\uAC00 \uD45C\uC2DC\uB429\uB2C8\uB2E4.",Pair:"\uAC70\uB798\uC30D","Buys / sells \xB7 5m":"5\uBD84 \uB9E4\uC218 / \uB9E4\uB3C4","Unavailable \xB7 Retry":"\uC5F0\uACB0 \uC2E4\uD328 \xB7 \uC7AC\uC2DC\uB3C4","No first-page matches \xB7 Retry":"\uCCAB \uD398\uC774\uC9C0\uC5D0 \uC77C\uCE58\uD558\uB294 \uD480 \uC5C6\uC74C \xB7 \uC7AC\uC2DC\uB3C4","Rate limited \xB7 Retry in a minute":"\uC694\uCCAD \uD55C\uB3C4 \uCD08\uACFC \xB7 1\uBD84 \uD6C4 \uC7AC\uC2DC\uB3C4","Partial data \xB7 Retry":"\uC77C\uBD80 \uB370\uC774\uD130\uB9CC \uC218\uC2E0 \xB7 \uC7AC\uC2DC\uB3C4","Refresh incomplete \xB7 showing previous results.":"\uAC31\uC2E0 \uC2E4\uD328 \xB7 \uC774\uC804 \uACB0\uACFC \uD45C\uC2DC \uC911","Get estimates":"\uC608\uC0C1 \uAE08\uC561 \uC870\uD68C",Position:"\uD3EC\uC9C0\uC158","Save size on device":"\uAE08\uC561 \uC800\uC7A5","Forget saved size":"\uC800\uC7A5\uD55C \uAE08\uC561 \uC0AD\uC81C","Requesting two quotes\u2026":"\uB450 \uACBD\uB85C\uC758 \uC608\uC0C1 \uAE08\uC561 \uC870\uD68C \uC911\u2026","Estimates expired. Request fresh quotes.":"\uC720\uD6A8 \uC2DC\uAC04\uC774 \uC9C0\uB0AC\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC870\uD68C\uD558\uC138\uC694.","Two fresh verified quotes are unavailable. Try again or open StakeLens.":"\uCD5C\uC2E0 \uACAC\uC801 2\uAC1C\uB97C \uD655\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uAC70\uB098 StakeLens\uB97C \uC5EC\uC138\uC694.","Research Report \xB7 Mainnet":"\uB9AC\uC11C\uCE58 \uBCF4\uACE0\uC11C \xB7 \uBA54\uC778\uB137 (\uC601\uBB38)","Full assessment on StakeLens \u2197":"StakeLens\uC5D0\uC11C \uC0C1\uC138 \uBD84\uC11D \uBCF4\uAE30 \u2197","StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.":"\uC120\uD0DD\uD55C \uD480 \uC774\uC678\uC758 \uACBD\uB85C\uB3C4 \uD3EC\uD568\uD55C StakeLens\uC758 \uC790\uC0B0\uBCC4 \uC608\uC0C1 \uB9E4\uB3C4 \uAE08\uC561\uC785\uB2C8\uB2E4. \uC785\uB825 \uB2E8\uC704\uB294 USD\uC785\uB2C8\uB2E4.","Select asset":"\uC790\uC0B0 \uC120\uD0DD","Sphere size":"\uAD6C \uD06C\uAE30",Network:"\uB124\uD2B8\uC6CC\uD06C","Previous pool":"\uC774\uC804 \uD480","Next pool":"\uB2E4\uC74C \uD480",Close:"\uB2EB\uAE30","Previous spheres":"\uC774\uC804 \uD398\uC774\uC9C0","Next spheres":"\uB2E4\uC74C \uD398\uC774\uC9C0","Zoom in":"\uD655\uB300","Zoom out":"\uCD95\uC18C","Reset camera":"\uC2DC\uC810 \uCD08\uAE30\uD654","Pause motion":"\uC6C0\uC9C1\uC784 \uC815\uC9C0","Play motion":"\uC6C0\uC9C1\uC784 \uC7AC\uC0DD","Refresh market data":"\uB370\uC774\uD130 \uC0C8\uB85C\uACE0\uCE68","Recorded observation":"\uAE30\uB85D\uB41C \uAD00\uCE21\uAC12","First pool":"\uCCAB \uBC88\uC9F8 \uD480","Second pool":"\uB450 \uBC88\uC9F8 \uD480","Interactive Solana pool map":"\uC194\uB77C\uB098 \uC720\uB3D9\uC131 \uD480 \uC9C0\uB3C4","Turnover by observation":"\uAD00\uCE21 \uC2DC\uC810\uBCC4 \uD68C\uC804\uC728","Same proceeds at four decimals":"\uC18C\uC218\uC810 \uB137\uC9F8 \uC790\uB9AC\uAE4C\uC9C0 \uB3D9\uC77C\uD55C \uC218\uB839\uC561"}));function uv(n){return nr.has(n)?nr.get(n):n.replace(/^(Live|Saved|Replay|Observed) · /,(e,t)=>({Live:"\uC2E4\uC2DC\uAC04",Saved:"\uC800\uC7A5\uB428",Replay:"\uB2E4\uC2DC\uBCF4\uAE30",Observed:"\uAD00\uCE21"})[t]+" \xB7 ").replace(/^Execution · /,"\uCCB4\uACB0 \uBE44\uAD50 \xB7 ").replace(" price \xB7 "," \uAC00\uACA9 \xB7 ").replace(/ price$/," \uAC00\uACA9").replace(" \xB7 Snapshot"," \xB7 \uC2A4\uB0C5\uC0F7").replace(" swaps \xB7 5 min","\uAC74 \xB7 \uCD5C\uADFC 5\uBD84").replace(" swaps \xB7 5m","\uAC74 \xB7 5\uBD84").replace(/ swaps$/,"\uAC74").replace(/(\d+) buys/g,"\uB9E4\uC218 $1\uAC74").replace(/(\d+) sells/g,"\uB9E4\uB3C4 $1\uAC74").replace("% buys \xB7 ","% \uB9E4\uC218 \xB7 ").replace("\xD7 turnover \xB7 24h volume / reserves","\uBC30 \uD68C\uC804\uC728 \xB7 24\uC2DC\uAC04 \uAC70\uB798\uB7C9 / \uD604\uC7AC \uC720\uB3D9\uC131").replace(" volume (24h)"," \uAC70\uB798\uB7C9 (24\uC2DC\uAC04)").replace(" / 60 observations this session"," / 60\uD68C \uAD00\uCE21 (\uD604\uC7AC \uC138\uC158)").replace(" liquidity vs "," \uC720\uB3D9\uC131 \uBCC0\uD654 \xB7 \uAE30\uC900 ").replace(/^(\d+) pools? · /,"\uD480 $1\uAC1C \xB7 ").replace(/ reserves$/," \uC720\uB3D9\uC131").replace(/^(\d+–\d+) of (\d+)$/,"$1 / $2").replace("Recent tab data \xB7 refresh for live. ","\uD0ED\uC5D0 \uC800\uC7A5\uB41C \uB370\uC774\uD130\uC785\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694. ").replace("Partial \xB7 one feed unavailable. ","\uC77C\uBD80 \uB370\uC774\uD130\uB9CC \uD45C\uC2DC\uD569\uB2C8\uB2E4. ").replace("Ranked by 5m swaps. ","5\uBD84 \uAC70\uB798 \uAC74\uC218\uC21C. ").replace("Ranked by 24h volume. ","24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC21C. ").replace("First-page results and shared pool. Sizes relative to this page.","\uCCAB \uD398\uC774\uC9C0 \uACB0\uACFC\uC640 \uACF5\uC720\uB41C \uD480\uB9CC \uD3EC\uD568\uD569\uB2C8\uB2E4. \uAD6C\uC758 \uD06C\uAE30\uB294 \uD604\uC7AC \uD654\uBA74 \uAE30\uC900\uC785\uB2C8\uB2E4.").replace("Sample \xB7 Base buy","\uD45C\uBCF8 \xB7 \uAE30\uC900 \uC790\uC0B0 \uB9E4\uC218").replace("Sample \xB7 Base sell","\uD45C\uBCF8 \xB7 \uAE30\uC900 \uC790\uC0B0 \uB9E4\uB3C4").replace(" below reference \xB7 "," \uAE30\uC900\uAC00 \uBBF8\uB9CC \xB7 ").replace(" above reference \xB7 "," \uAE30\uC900\uAC00 \uCD08\uACFC \xB7 ").replace(" estimates "," \uC608\uC0C1 \uC218\uB839\uC561\uC774 ").replace(" USDC more \xB7 "," USDC \uB354 \uB9CE\uC74C \xB7 ").replace(" bps of position","bp \uCC28\uC774").replace(" readings since ","\uD68C \uAD00\uCE21 \xB7 \uC2DC\uC791 ").replace(" \xB7 turnover "," \xB7 \uD68C\uC804\uC728 \uBCC0\uD654 ").replace(" \xB7 lowest reserves "," \xB7 \uCD5C\uC800 \uC720\uB3D9\uC131 ").replace("% vs first","% (\uCD5C\uCD08 \uB300\uBE44)")}function op(){let n=e=>{if(e.nodeType===3){if(e.parentElement?.closest("script,style,code,option,#pair,#dex,#symbol,[lang=en]"))return;let t=e.data.trim(),i=uv(t);i!==t&&(e.data=e.data.replace(t,()=>i))}else if(e.nodeType===1){for(let t of["aria-label","title"]){let i=e.getAttribute(t);i&&nr.has(i)&&e.setAttribute(t,nr.get(i))}for(let t of e.childNodes)n(t)}};n(document.body),new MutationObserver(e=>{for(let t of e)if(t.type==="attributes"){let i=t.target.getAttribute(t.attributeName);nr.has(i)&&t.target.setAttribute(t.attributeName,nr.get(i))}else if(t.type==="characterData")n(t.target);else for(let i of t.addedNodes)n(i)}).observe(document.body,{subtree:!0,childList:!0,characterData:!0,attributeFilter:["aria-label","title"]})}var pt=n=>document.getElementById(n),ap=new URLSearchParams(location.search),cp=ap.get("token")==="TX"||ap.get("network")==="tx",Ot=cp?"global":ip(location.search,navigator.language),Ct=Ot==="kr",[,up,,hp]=Dl[Ot],Ul="&region="+Ot,hv=new Intl.DateTimeFormat("sv-SE",{timeZone:hp,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),sr=n=>hv.format(new Date(n))+" "+{kr:"KST",sg:"SGT",pk:"PKT",global:"UTC"}[Ot],At=null,ir,Nl=!1,lp=0;function uo(){if(!ir||Ot==="global")return;let{pool:n,live:e,asset:t,at:i}=ir,s=e&&Date.now()-Date.parse(i)<9e4;if(At&&Date.now()-At.ts>48*36e5&&(At=null),pt("localBox").hidden=!1,pt("localRates").hidden=!At||!s,pt("localTop").hidden=!At||!s,At&&s&&(pt("localTop").textContent="\u2248 "+co(n.price,Ot,At)),pt("fxLine").textContent=s?Nl?Ct?"\uD658\uC728 \uC870\uD68C \uC911\u2026":"Checking daily FX\u2026":At?(Ct?"\uC77C\uC77C \uD658\uC728 \uAE30\uC900 \xB7 ":"Daily FX \xB7 ")+sr(At.ts).slice(0,10):Ct?"\uCD5C\uC2E0 \uD658\uC728 \uC5C6\uC74C \xB7 USD \uAE30\uC900":"Recent FX unavailable \xB7 USD only":Ct?"\uC2E4\uC2DC\uAC04 \uB370\uC774\uD130\uC5D0\uC11C\uB9CC \uD658\uC0B0\uAC00\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4.":"Conversion available for live readings only.",pt("krCompare").hidden=!Ct||t!=="SOL"||!s||!At,!(!At||!s)){if(!pt("krCompare").hidden){let r=rp(pt("wonInput").value,n.price,At.rate);pt("wonResult").textContent=r?"\uC785\uB825\uAC00 \u2212 \uD658\uC0B0\uAC00  "+new Intl.NumberFormat("ko-KR",{style:"currency",currency:"KRW",signDisplay:"exceptZero"}).format(r.diff)+" ("+r.percent.toFixed(2)+"%)":pt("wonInput").value?"\uC720\uD6A8\uD55C \uC6D0\uD654 \uAC00\uACA9\uC744 \uC785\uB825\uD558\uC138\uC694.":""}pt("localPrice").textContent="\u2248 "+co(n.price,Ot,At),pt("localReserve").textContent=(Ct?"\uC720\uB3D9\uC131 ":"Reserves ")+co(n.liq,Ot,At,!0),pt("localVolume").textContent=(Ct?"24\uC2DC\uAC04 \uAC70\uB798\uB7C9 ":"24h vol ")+(n.missingVolume?"\u2014":co(n.vol,Ot,At,!0))}}function Fl(n,e,t,i){Ot!=="global"&&(ir?.asset!==t&&(pt("wonInput").value=""),ir={pool:n,live:e,asset:t,at:i},!Nl&&e&&(!At||Date.now()-At.ts>864e5)&&Date.now()-lp>36e5&&(lp=Date.now(),Nl=!0,sp(up).then(s=>{At=s}).catch(()=>{At=null}).finally(()=>{Nl=!1,uo()})),uo())}function dp(){if(cp)return;let n=pt("edition");n.hidden=!1,n.value=Ot,n.onchange=()=>{let e=new URL(location.href);e.searchParams.set("region",n.value),location.assign(e.href)},document.documentElement.dataset.region=Ot,Ct&&(document.documentElement.lang="ko",document.title="\uD480\uC6E8\uC774\uBE0C \xB7 \uC194\uB77C\uB098 \uC720\uB3D9\uC131 \uC9C0\uB3C4",n.setAttribute("aria-label","\uC5B8\uC5B4 \uBC0F \uD1B5\uD654 \uC120\uD0DD"),pt("localNote").textContent="USD \uAC00\uACA9\uC758 \uC6D0\uD654 \uD658\uC0B0\uAC12\uC785\uB2C8\uB2E4. \uAD6D\uB0B4 \uAC70\uB798\uC18C \uC2DC\uC138\uB098 \uCCB4\uACB0\uAC00\uAC00 \uC544\uB2D9\uB2C8\uB2E4.",op()),Ot!=="global"&&(pt("wonInput").oninput=uo,setInterval(()=>{!document.hidden&&ir?.live&&Date.now()-Date.parse(ir.at)>=9e4&&uo()},5e3),document.addEventListener("visibilitychange",()=>{document.hidden||uo()}),pt("localCurrency").textContent=up,pt("localNote").hidden=!1,pt("localTime").textContent=hp,pt("sgPairs").hidden=Ot!=="sg",pt("urdu").hidden=Ot!=="pk",pt("fxSource").href="https://www.exchangerate-api.com")}function Uu(n,e,t=!1){let i=new URLSearchParams(location.search).get("qa"),s=i==="1";try{i==="1"&&sessionStorage.setItem("poolwave.qa","1"),i==="0"&&sessionStorage.removeItem("poolwave.qa"),s=sessionStorage.getItem("poolwave.qa")==="1"||s}catch{}let r=s?"internal":navigator.webdriver?"automated":"public",o=crypto.randomUUID?.().replaceAll("-","");if(t&&o&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=="1"){let c="pw.solid."+r,h=Math.floor(Date.now()/864e5);try{let d=JSON.parse(sessionStorage.getItem(c));d?.day===h&&/^[0-9a-f]{32}$/.test(d.id)?o=d.id:sessionStorage.setItem(c,JSON.stringify({day:h,id:o}))}catch{}}let a=new Set;function l(c,h="panel",d=0){if(!o||location.protocol==="file:"||navigator.globalPrivacyControl||navigator.doNotTrack==="1")return;let u=c+":"+h;if(a.has(u))return;a.add(u);let f=JSON.stringify({id:o,stage:c,product:h,size:["depth","history"].includes(h)?0:d,asset:n,source:e,group:r});fetch("/api/interest",{method:"POST",headers:{"X-Poolwave-Event":"1","Content-Type":"application/json"},body:f,credentials:"omit",referrerPolicy:"strict-origin",redirect:"error",keepalive:!0}).catch(()=>{})}return t||l("open"),{track:l,internal:s}}function fp(n){if(!window.IntersectionObserver||!n)return;let e=n.querySelector("a"),t=null,i=-1;function s(o){if(document.hidden||n.hidden||!n.getClientRects().length)return;let a=Math.floor(Date.now()/864e5);a!==i&&(i=a,t=Uu("SOL","pool",!0)),t.track("visible","fortisx"),o==="outbound"&&t.track(o,"fortisx")}new IntersectionObserver(o=>{o.some(a=>a.intersectionRatio>=.5)&&s("visible")},{threshold:.5}).observe(e),e.addEventListener("click",o=>{o.isTrusted&&s("outbound")})}var Ol=["SOL-USDC","BONK-USDC","JitoSOL-SOL","JUP-SOL","JUP-USDC","BONK-SOL","JitoSOL-USDC","JUP-JitoSOL","XSGD-USDC","XSGD-SOL"];function Fu(n,e,t){if(!Ol.includes(e))throw Error("Unknown pair");let[i,s]=e.split("-").map(o=>"solana_"+t[o]),r=new Map;for(let o of n.flat()){let a=o?.relationships,l=a?.base_token?.data?.id,c=a?.quote_token?.data?.id,h=o?.attributes?.address;!h||r.has(h)||(i===l&&s===c||s===l&&i===c)&&r.set(h,o)}return[...r.values()]}function pp(n,e){return Math.max(0,Math.floor(n.findIndex(t=>t.id===e)/5))}var Bl=1000000n;function zi(n){let e=String(n%Bl).padStart(6,"0").replace(/0+$/,"");return(n/Bl).toLocaleString("en-US")+(e?"."+e:"")}function mp(n,e,t){let i=10n**BigInt(t),s=(n*i+e/2n)/e;if(n&&!s)return"<0."+"0".repeat(t-1)+"1";let r=String(s%i).padStart(t,"0").replace(/0+$/,"");return String(s/i)+(r?"."+r:"")}function rr(n,e,t){if(!/^\d{1,18}(\.\d{1,6})?$/.test(n)||!["sell","buy"].includes(e))return null;let[i,s=""]=n.split("."),r=BigInt(i)*Bl+BigInt(s.padEnd(6,"0"));if(!r)return null;let o=t.map(({price:f,quantity:x})=>{let _=/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(f);if(!_||!/^\d+$/.test(x)||Math.abs(Number(_[3]||0))>400)throw Error();let m=_[2]||"",g=BigInt(_[1]+m);if(!g||!BigInt(x))throw Error();return{digits:g,places:m.length-Number(_[3]||0),q:BigInt(x)}}),a=Math.max(0,...o.map(f=>f.places));for(let f of o)f.p=f.digits*10n**BigInt(a-f.places);o.sort((f,x)=>Math.sign(Number(e==="sell"?x.p-f.p:f.p-x.p)));let l=r,c=0n,h=0;for(let f of o){if(!l)break;let x=l<f.q?l:f.q;c+=x*f.p,l-=x,h++}let d=r-l,u=10n**BigInt(a);return{filled:d,remaining:l,count:h,average:d?mp(c,d*u,12):null,total:mp(c,Bl*u,6)}}Ou();var kl=36e5;function zl(n,e){let t=e?n.bids:n.asks;if(!Yn(n)||!n.direct||t.partial||!t.levels.length)return null;let i=t.levels.map(({price:a})=>{let[l,c]=a.toLowerCase().split("e"),[h,d=""]=l.split(".");return[BigInt(h+d),Number(c||0)-d.length]}),s=Math.min(...i.map(a=>a[1])),r=i.map(([a,l])=>a*10n**BigInt(l-s)),o=t.levels.reduce((a,l,c)=>a+((e?r[c]*100n>=r[0]*99n:r[c]*100n<=r[0]*101n)?BigInt(l.quantity):0n),0n);return{at:Date.parse(t.at),depth:String(o)}}function _p(n,e,t=Date.now()){let i=n.filter(s=>Number.isSafeInteger(s?.at)&&s.at>=t-744*kl&&s.at<=t&&/^\d{1,90}$/.test(s.depth));return e&&e.at<=t&&(!i.length||e.at-i.at(-1).at>=kl/4)&&i.push(e),i.slice(-2977)}function Bu(n,e,t){if(!e)return null;let i=e.at-t*kl,s=n.filter(r=>Math.abs(r.at-i)<=kl/4).sort((r,o)=>Math.abs(r.at-i)-Math.abs(o.at-i))[0];return s?{...s,delta:String(BigInt(e.depth)-BigInt(s.depth))}:null}function yp(n,e,t,i=[]){if(!Yn(n)||!n.direct)throw Error("Fresh TX data required");let s=e?n.bids:n.asks,r=e?"sell":"buy",o=rr(t,r,s.levels);if(!o)throw Error("Invalid size");let a=zl(n,e);return{version:"poolwave.tx.v1",market:"TX/USTX",action:r,requestedTX:t,source:"rest.mainnet-1.tx.org",fetchedAt:s.at,partial:!!s.partial,levels:o.count,filledMicroTX:String(o.filled),unfilledMicroTX:String(o.remaining),averageUSTXPerTX:o.average,totalUSTX:o.total,depthWithinOnePercentMicroTX:a?.depth??null,history:[24,168,720].map(l=>({hours:l,comparison:Bu(i,a,l)})),methodology:"Best displayed prices first. Depth within 1% of same-side best. Historical depth and delta in micro TX within 15 minutes of target. Fetch time, not block time.",limitations:"Unsigned local simulation. Excludes fees and trading restrictions. No execution or redistribution rights implied."}}async function vp(n,e=fetch){if(!/^core1[ac-hj-np-z02-9]{38}$/.test(n))throw Error("Invalid TX account");let t=await e("https://rest.mainnet-1.tx.org/cosmos/bank/v1beta1/spendable_balances/"+n+"/by_denom?denom=ucore",{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(12e3)});if(!t.ok)throw Error("Balance unavailable");let{balance:i}=await t.json();if(i?.denom!=="ucore"||!/^\d{1,24}$/.test(i.amount)||!BigInt(i.amount))throw Error("No spendable TX");let s=BigInt(i.amount);return s/1000000n+"."+String(s%1000000n).padStart(6,"0")}function Sp(n,e){return n.map(t=>{let i=BigInt(t.quantity),s=e<i?e:i;return e-=s,{used:s,state:s===0n?"unused":s===i?"full":"partial",pct:Number(s*10000n/i)/100}})}Ou();wp();var ku={bids:{partial:!1,orders:6,levels:[{price:"703e-6",quantity:"50000000"},{price:"66e-5",quantity:"25000000000"},{price:"65e-5",quantity:"50000000000"},{price:"63e-5",quantity:"100000000000"},{price:"6e-4",quantity:"100000000000"},{price:"57e-5",quantity:"100000000000"}],at:"2026-12-21T01:37:07.000Z",block:98445031},asks:{partial:!1,orders:6,levels:[{price:"87e-5",quantity:"25000000000"},{price:"9e-4",quantity:"50977780000"},{price:"93e-5",quantity:"100000000000"},{price:"97e-5",quantity:"100000000000"},{price:"992e-6",quantity:"100000000000"}],at:"2026-12-21T01:37:07.000Z",block:98445032}};var ye=n=>document.getElementById(n);function Tp(n){let e=new URLSearchParams(location.search),t=e.get("side")!=="ask",i=0,s=0,r=ku,o=!1,a="Loading live orders\u2026",l=()=>t?r.bids:r.asks,c=document.createElement("aside");c.id="txmap",c.innerHTML=`<small>TX DEX \xB7 ORDER BOOK</small><h1>TX / USTX</h1>
 <div class="switch"><button id="explore">Explore</button><button id="simulate">Simulate</button><a id="depth">Depth \u2197</a></div>
 <div class="switch"><button id="bids">Bids \xB7 Sell TX</button><button id="asks">Asks \xB7 Buy TX</button></div>
 <div id="stamp" role="status"></div>
 <section id="txTrade">
 <label for="txSize">Position size in TX</label><input id="txSize" inputmode="decimal" maxlength="25" value="1000">
 <div class="switch" id="presets"><button data-q="100">100</button><button data-q="1000">1K</button><button data-q="10000">10K</button><button data-q="100000">100K</button></div>
 <strong id="total"></strong><div id="fill" aria-live="polite"></div>
 <small>Teal ring \xB7 full level used. Violet dashes \xB7 partial. Dim \xB7 unused. Visible orders only, excluding fees and trading restrictions.</small>
 <div class="switch"><button id="save">Save comparison</button><button id="clear">Clear</button></div>
 <small id="past" role="status"></small></section>
 <details id="research"><summary>Depth history &amp; research</summary>
 <small>Visible TX within 1% of the best price on this side. Samples every 15 minutes while open. Stored locally for 31 days. Gaps stay blank.</small>
 <div id="trend"></div><button id="erase">Clear history</button>
 <button id="exportTX">Export JSON</button>
 <small>Includes the simulated size. Unsigned and for local evaluation.</small><a href="/tx-research.md" target="_blank" rel="noopener">Agent guide \u2197</a></details>
 <details id="wallet"><summary>Simulate my TX balance</summary>
 <small>Read only. Sends the public address to rest.mainnet-1.tx.org. No signatures. Private size stays out of links and saved comparisons. Spendable TX can exceed tradable TX.</small>
 <input id="accountTX" aria-label="Public TX address" placeholder="core1\u2026" autocomplete="off" spellcheck="false">
 <button id="lookup">Use address</button> <button id="keplr">Use Keplr</button>
 <button id="resetTX">Reset size</button><small id="feedback" role="status"></small></details>
 <div id="chosen"></div>
 <div class="switch"><button id="backPage">\u2039 Prev</button><span id="pages"></span><button id="morePage">More \u203A</button></div>
 <small id="explain">Each sphere is a price level. Tap one to see depth or simulate a position.</small>`;let h=e.get("view")==="simulate",d="pw.tx.v1",u=[];try{u=JSON.parse(localStorage.getItem(d)||"[]").filter(w=>w&&typeof w.at=="string"&&typeof w.size=="string"&&Number.isFinite(+w.total)).slice(0,20)}catch{}let f=e.get("size")??u[0]?.size;document.querySelector("main").append(c),rr(f||"","sell",[])&&(ye("txSize").value=f),!e.has("side")&&u.length&&(t=u[0].sell===!0);let x=!1,_="pw.tx.depth.v1",m=[[],[]];function g(w){try{let A=JSON.parse(localStorage.getItem(_)||"[[],[]]");m=[!0,!1].map((L,N)=>_p(Array.isArray(A?.[N])?A[N]:[],zl(w,L))),localStorage.setItem(_,JSON.stringify(m))}catch{ye("trend").textContent="History storage unavailable",m=null}}ye("erase").onclick=()=>{try{localStorage.removeItem(_),m=[[],[]],E()}catch{ye("trend").textContent="Storage unavailable"}};function b(w,A,L){let N=w?zl(r,t):null,I=m?.[t?0:1]||[];m&&(ye("trend").textContent=N?"Now  "+zi(BigInt(N.depth))+" TX \xB7 "+I.length+` samples
`+[24,168,720].map((B,V)=>{let F=Bu(I,N,B),K=BigInt(F?.delta||0);return["24h","7d","30d"][V]+"  "+(F?(K<0n?"\u2212":"+")+zi(K<0n?-K:K)+" TX":"\u2014")}).join(`
`):"Waiting for a fresh, nonempty, complete side."),ye("exportTX").disabled=!A||x||!h,ye("exportTX").onclick=()=>{if(!Yn(r)||x||!h)return E();let B=yp(r,t,L,I),V=document.createElement("a");V.download="poolwave-TX-"+Date.now()+".json",V.href=URL.createObjectURL(new Blob([JSON.stringify(B,null,2)],{type:"application/json"})),V.click(),setTimeout(()=>URL.revokeObjectURL(V.href),3e3)}}let T=0;async function M(w){let A=++T;ye("feedback").textContent="Reading spendable TX\u2026";try{let L=ye("accountTX").value.trim();if(w){if(!window.keplr){ye("feedback").textContent="Keplr unavailable. Paste a public TX address.";return}await window.keplr.enable("coreum-mainnet-1"),L=(await window.keplr.getKey("coreum-mainnet-1")).bech32Address}let N=await vp(L);if(A!==T)return;x=!0,h=!0,t=!0,i=0,ye("accountTX").value="",ye("txSize").value=N,ye("feedback").textContent="Balance snapshot loaded. Reset or choose a preset to share or export again.",p(),ye("txSize").scrollIntoView({block:"center"})}catch{A===T&&(ye("feedback").textContent="Unable to read spendable TX. Check address, funds and network.")}}ye("lookup").onclick=()=>M(!1),ye("keplr").onclick=()=>M(!0);function P(){T++,x=!1,ye("feedback").textContent="",ye("accountTX").value=""}ye("resetTX").onclick=()=>{P(),ye("txSize").value="1000",E()},ye("symbol").textContent="TX",ye("coin").textContent="T",ye("legend").textContent="Sphere size \xB7 TX at each price",ye("space").setAttribute("aria-label","TX order book sphere map"),ye("snap").textContent="Copy link",ye("snap").onclick=async()=>{try{await navigator.clipboard.writeText(location.href),ye("snap").textContent="Copied",setTimeout(()=>ye("snap").textContent="Copy link",1600)}catch{prompt("Copy TX market URL",location.href)}},ye("guide").onclick=()=>n("TX / USTX","<p>Choose bids to sell TX or asks to buy. Each sphere is one price level. Larger spheres hold more TX on the current page. Tap to see quantity and depth. Drag to rotate. Prices are in USTX per TX.</p>");function E(){let w=r!==ku&&Yn(r);ye("stamp").textContent=(w?"TX network":"Saved snapshot")+" \xB7 "+l().at.slice(0,19).replace("T"," ")+" UTC "+(l().partial?" \xB7 Partial depth ":"")+a,ye("fresh").classList.toggle("live",w),ye("fresh").textContent=o?"Refreshing\u2026":w?"Live \xB7 Refresh":"Saved \xB7 Retry";let A=ye("txSize").value.trim(),L=rr(A,"sell",[])?.remaining,N=w&&L?rr(A,t?"sell":"buy",l().levels):null,I=new URLSearchParams({side:t?"bid":"ask"});b(w,N,A),L&&!x&&I.set("size",A),ye("depth").href="/tx?view=table&market=TX-USTX&"+I;let B="/?token=TX&"+I+(h?"&view=simulate":"");location.search!==B.slice(1)&&history.replaceState(null,"",B),ye("txTrade").hidden=!h,ye("explain").hidden=h,ye("simulate").setAttribute("aria-pressed",String(h)),ye("explore").setAttribute("aria-pressed",String(!h));for(let $ of ye("presets").children)$.setAttribute("aria-pressed",String($.dataset.q===A));ye("total").textContent=N?.filled?(t?"Est. proceeds ":"Est. cost ")+N.total+" USTX":"";let V=Number(l().levels[0]?.price),F=N?.filled&&V?100*(t?1:-1)*(1-Number(N.average)/V):null;ye("fill").classList.toggle("warn",!!N?.remaining),ye("fill").textContent=w?N?"Filled "+zi(N.filled)+" TX \xB7 Unfilled "+zi(N.remaining)+` TX
Average `+(N.average?N.average+" USTX / TX":"\u2014")+(F===null?"":`
Impact vs best `+(t?"bid ":"ask ")+F.toFixed(2)+"%")+" \xB7 "+N.count+" levels":"Enter a positive amount, up to six decimals.":"Waiting for fresh orders. You can set a size now.";let K=N&&h?Sp(l().levels,N.filled):[];Array.from(ye("labels").children).forEach(($,ne)=>{let ve=K[i*5+ne];if(!ve){delete $.dataset.use,$.removeAttribute("title");return}$.dataset.use=ve.state,$.style.setProperty("--arc",ve.pct+"%"),$.style.setProperty("--delay",ne*90+"ms"),$.title=zi(ve.used)+" TX used"});let W=u.find($=>$.sell===t&&$.size===A);ye("clear").disabled=!u.length,ye("save").disabled=x||!N?.filled||!!N.remaining||W?.at===l().at,ye("past").textContent=W?"Saved "+W.at.slice(0,16).replace("T"," ")+" UTC \xB7 "+W.total+" USTX"+(N&&!N.remaining?" \xB7 Change "+(Number(N.total)-Number(W.total)).toFixed(6)+" USTX":""):"Save a fully filled estimate on this device to compare later.",ye("save").onclick=()=>{if(x||!Yn(r)||!N?.filled||N.remaining)return E();let $=[{sell:t,size:A,total:N.total,at:l().at},...u].slice(0,20);try{localStorage.setItem(d,JSON.stringify($)),u=$,E()}catch{ye("past").textContent="Storage unavailable"}}}ye("clear").onclick=()=>{try{localStorage.removeItem(d),u=[],E()}catch{ye("past").textContent="Storage unavailable"}},ye("simulate").onclick=()=>{h=!0,E()},ye("explore").onclick=()=>{h=!1,E()};for(let w of ye("presets").children)w.onclick=()=>{P(),ye("txSize").value=w.dataset.q,i=0,p()};function p(w=0){let A=l().levels,L=Math.max(1,Math.ceil(A.length/5));i=Math.min(i,L-1);let N=xp(l(),t,i);s=N[w]?w:0,ye("bids").setAttribute("aria-pressed",String(t)),ye("asks").setAttribute("aria-pressed",String(!t)),ye("pages").textContent=i+1+" / "+L,ye("backPage").disabled=!i,ye("morePage").disabled=i+1>=L,ye("isolate").hidden=!N.length;let I=i*5+s,B=A[I];ye("price").textContent=A.length?(t?"Bid ":"Ask ")+Number(A[0].price)+" USTX":"No orders",ye("chosen").textContent=B?N[s].name+` USTX / TX
`+zi(BigInt(B.quantity))+` TX at this level
`+zi(A.slice(0,I+1).reduce((V,F)=>V+BigInt(F.quantity),0n))+" TX cumulative":"No orders on this side.",lo(N,s,p,V=>V.toLocaleString("en-US",{maximumFractionDigits:6})+" TX"),E()}function y(w){t=w,i=0,p()}ye("bids").onclick=()=>y(!0),ye("asks").onclick=()=>y(!1),ye("backPage").onclick=()=>{i--,p()},ye("morePage").onclick=()=>{i++,p()},ye("txSize").oninput=E;async function C(){if(!(o||document.hidden)){o=!0,a="",E();try{let w=await Mp(gp);if(!Yn(w))throw Error();r=w,g(w)}catch{a=" \xB7 Refresh failed"}finally{o=!1,p(s)}}}ye("fresh").onclick=C,p(),C(),setInterval(()=>{!Yn(r)&&ye("fresh").classList.contains("live")&&E()},1e3),setInterval(C,45e3),document.addEventListener("visibilitychange",()=>{document.hidden||(E(),Yn(r)||C())})}var ds="https://stakelens-billing.onrender.com";function Ep(n,e,t=1e3){if(!e||![100,500,1e3,2e3].includes(t))return[];let i=[{id:"exit",title:"Exit check \xB7 0.02 USDC",note:"Any-mint exit depth at your position size, via x402 on Solana or Base.",url:ds+"/research/v1/public/exit?"+new URLSearchParams({mint:e,positionUsd:t})},{id:"sample",title:"Free exit sample",note:"Synthetic sample report. No payment, no wallet.",url:ds+"/research/v1/public/exit/sample"}];return n==="SOL"&&i.splice(1,0,{id:"sizing",title:"Signed SOL sizing \xB7 0.05 USDC",note:"USD 1,000 to indicative SOL with timestamp and signed receipt, via x402 on Solana or Base.",url:ds+"/research/v1/public/sizing?"+new URLSearchParams({mint:e})}),i}function Gl(n,e,t=1e3,i="pool"){let{track:s,internal:r}=Uu(n,i),o=[100,500,1e3,2e3].includes(t)?t:1e3,a=Ep(n,Nt[n],o),l=["SOL","JitoSOL","BONK","JUP"].includes(n),c=navigator.globalPrivacyControl||navigator.doNotTrack==="1"?"":window.pwChannel?.()||(document.body.dataset.world==="cosmos"?"poolwave_pro":"poolwave"),h=ds+"/checkout#"+new URLSearchParams({asset:n,positionUsd:o,...c&&{source:c}}),d=a.map(f=>`<label>${f.title}<input readonly aria-label="${f.id} API URL" value="${f.url.replaceAll("&","&amp;")}"></label>`).join("");e("Research Report \xB7 "+n,`
 <div id="reports"><p class="sandbox">StakeLens \xB7 Mainnet ${r?"\xB7 Internal test":""}</p>
 ${l?`<a class="previewCheckout" data-offer="exit" href="${h.replaceAll("&","&amp;")}">Preview $${o.toLocaleString("en-US")} of ${n} free \u2192</a>
 <p>See the liquidity verdict first. A signed exit report with estimated slippage costs 0.02 USDC. The pool may differ.</p>`:""}
 ${n==="SOL"?`<a class="previewCheckout" href="${ds}/reports/liquidity-change/sample${window.pwChannel?.()?"?utm_source="+window.pwChannel():""}">Free 24-hour Liquidity Change sample \u2192</a>
 <p>See how the lower-impact pool for 50 SOL changes from Raydium to Orca in a synthetic example.</p>`:""}
 <div id="mainnetOffers">
 ${n==="SOL"?`<a data-offer="sizing" href="${ds}/checkout#product=sizing&amp;source=${c}"><span>Signed SOL sizing \xB7 0.05 USDC<br><small>See how much SOL $1,000 represents at the reference price.</small></span><b>Review \u2192</b></a>`:""}
 </div>
 <p>Review terms free. Payment requires your approval in a supported desktop wallet on Solana or Base. No trade.</p>
 <details class="sampleReport"><summary>View a free sample exit report</summary>
 <p>Synthetic example \xB7 SOL / USDC \xB7 No live quote</p>
 <dl><dt>Position</dt><dd>$2,500</dd><dt>Pool liquidity</dt><dd>$1,000,000</dd><dt>Estimated slippage</dt><dd>0.4975%</dd><dt>24h volume</dt><dd>$500,000</dd></dl>
 <small>Illustrative reserve model. Actual execution may differ.</small></details>
 <details><summary>API links for agents</summary><p>Select a URL to copy it into an x402 client. Paid endpoints return payment terms before purchase.</p>${d}</details>
 <small>Panel opens and link clicks are counted for 30 days. Poolwave collects no wallet here.</small></div>`);let u=document.getElementById("reports");for(let f of u.querySelectorAll("input"))f.onclick=()=>f.select();u.querySelector(".sampleReport").ontoggle=f=>{f.target.open&&s("outbound","mainnet-sample",o)};for(let f of u.querySelectorAll("a[data-offer]"))f.onclick=()=>{c==="poolwave_pro"&&window.dispatchEvent(new CustomEvent("pw-pro",{detail:"pro_checkout"})),s("outbound","mainnet-"+f.dataset.offer,f.dataset.offer==="sizing"?1e3:o)}}function Ap(n,e){n.at(-1)?.at!==e.at&&n.push(e),n.length>60&&n.shift()}function Cp(n,e){let t=new Map(e.map(i=>[i.id,i.liq]));for(let i of n){let s=t.get(i.id);i.move=s>0?i.liq-s:null,i.relative=s>0?i.move/s:0}}var or=n=>document.getElementById(n);function Rp(n,e){e("Execution \xB7 "+n,`<p>StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.</p>
 <form id="sizes"><label>Position <select id="size"><option value="100">$100</option><option value="500">$500</option><option selected value="1000">$1,000</option><option value="2000">$2,000</option></select></label>
 <button class="action">Get estimates</button></form>
 <div id="estimates" role="status"></div><button id="fromQuote">Research Report \xB7 Mainnet</button><p><a id="full" target="_blank" rel="noopener">Full assessment on StakeLens \u2197</a></p>`),or("full").href=or("stakelens-assessment").href;let t=or("sizes"),i=or("estimates"),s=or("size"),r="pw.sol.size."+n,o=document.createElement("button");o.type="button";let a=()=>{try{return localStorage.getItem(r)}catch{return null}};[...s.options].some(c=>c.value===a())&&(s.value=a());function l(){o.textContent=a()===s.value?"Forget saved size":"Save size on device"}o.onclick=()=>{try{a()===s.value?localStorage.removeItem(r):localStorage.setItem(r,s.value),l()}catch{o.textContent="Storage unavailable"}},l(),t.after(o),or("fromQuote").onclick=()=>Gl(n,e,Number(s.value),"estimate"),s.onchange=()=>{l(),i.replaceChildren()},t.onsubmit=async c=>{c.preventDefault();let h=Number(s.value);s.disabled=t.querySelector("button").disabled=!0,i.textContent="Requesting two quotes\u2026";try{let d=await Il(n,String(h),Nt);if(!d.ok)throw Error();let u=await d.json();if(!i.isConnected)return;let f=Math.min(Date.parse(u.rayTime),Date.parse(u.jupTime));if(!Number.isFinite(f)||Date.now()-f>=6e4)throw Error();i.replaceChildren();let x=document.createElement("p");x.className="quoteGap";let _=u.jup-u.ray;x.textContent=Math.abs(_)<5e-5?"Same proceeds at four decimals":(_>0?"Jupiter":"Raydium")+" estimates "+Math.abs(_).toFixed(4)+" USDC more \xB7 "+(1e4*Math.abs(_)/h).toFixed(1)+" bps of position",i.append(x);for(let[b,T,M]of[["Raydium",u.ray,u.rayTime],["Jupiter",u.jup,u.jupTime]]){let P=document.createElement("p"),E=document.createElement("b"),p=document.createElement("span");p.className="quoteSphere "+(b==="Jupiter"?"jupiter":"raydium"),p.setAttribute("aria-hidden","true"),E.append(p),E.append(b+" \xB7 "+T.toFixed(4)+" USDC"),P.append(E,document.createElement("br"),"$"+Math.abs(h-T).toFixed(4)+(h>=T?" below":" above")+" reference \xB7 "+M.slice(11,19)+" UTC"),i.append(P)}let m=document.createElement("small");m.textContent=u.usage,i.append(m,document.createElement("br"));for(let b of u.credits){let T=document.createElement("a");T.textContent=b.label,b.url.startsWith("https://")&&(T.href=b.url),T.target="_blank",T.rel="noopener",i.append(T,"  ")}let g=i.firstChild;setTimeout(()=>{g===i.firstChild&&(i.textContent="Estimates expired. Request fresh quotes.")},Math.max(0,f+6e4-Date.now()))}catch{i.textContent="Two fresh verified quotes are unavailable. Try again or open StakeLens."}finally{s.disabled=t.querySelector("button").disabled=!1}}}function Pp(n,e,t,i,s,r,o){o("Compare pools",'<div id="duo"></div><p id="asof"></p>');let a=document.getElementById("duo");document.getElementById("asof").textContent=t+" \xB7 "+i+" \xB7 Snapshot";for(let h of[e,e===0?1:0]){let d=document.createElement("section"),u=document.createElement("select");u.setAttribute("aria-label",h===e?"First pool":"Second pool"),n.forEach((f,x)=>u.add(new Option(f.dex+" \xB7 "+f.id.slice(0,5),x))),u.selectedIndex=h,d.append(u),a.append(d)}let l=[...a.querySelectorAll("select")];function c(){l.forEach((h,d)=>{let u=n[h.selectedIndex],f=h.parentNode;for(let x of h.options)x.disabled=x.index===l[1-d].selectedIndex;f.replaceChildren(h);for(let[x,_]of[["Pair",u.name],[t+" price",r(u.price)],["Liquidity",s(u.liq)],["Volume \xB7 24h",s(u.vol)],["Swaps \xB7 5m",u.swaps.toLocaleString()],["Buys / sells \xB7 5m",u.buys+" / "+u.sells]]){let m=document.createElement("small"),g=document.createElement("b");m.textContent=x,g.textContent=_,f.append(m,g)}})}l.forEach(h=>h.onchange=c),c()}function Ip(n,e,t,i){let s=new Map,r,o=0,a=0;return(l,c)=>{clearTimeout(r);let h=++o;if(i.textContent=c?"Checking recent swaps\u2026":"Saved activity \xB7 5m totals",!c)return;async function d(){if(h===o)try{if(document.hidden)return;if(Date.now()<a){i.textContent="Waiting for next trade sample";return}a=Date.now()+2e4;let{data:u}=await n(e+"pools/"+l.id+"/trades");if(h!==o)return;let f=u.map(m=>m.attributes).filter(m=>m.tx_hash&&["buy","sell"].includes(m.kind)&&Date.parse(m.block_timestamp)<=Date.now()&&Date.parse(m.block_timestamp)>Date.now()-6e4).sort((m,g)=>Date.parse(g.block_timestamp)-Date.parse(m.block_timestamp))[0];if(!f){i.textContent="No recent trade in sample";return}let x=new Date(f.block_timestamp).toISOString().slice(11,19),_=f.kind==="buy";i.textContent="Sample \xB7 "+(_?"Base buy":"Base sell")+" \xB7 "+x+" UTC",s.get(l.id)!==f.tx_hash&&(s.set(l.id,f.tx_hash),t(l.id,_))}catch(u){u.message==="429"&&(a=Date.now()+6e4),h===o&&(i.textContent="Trade sample unavailable")}finally{h===o&&(r=setTimeout(d,Math.max(1e3,a-Date.now())))}}r=setTimeout(d,700)}}function Lp(n,e,t,i,s){let r=document.createElement("div");r.className="row",r.innerHTML='<button class="action">Create 8s MP4</button><a target="_blank" rel="noopener noreferrer">Post on X</a>';let[o,a]=r.children,l=document.createElement("p");l.textContent="Download the image or clip, then attach it to your draft on X.",document.getElementById("content").append(r,l);let c=new URL("https://twitter.com/intent/tweet");c.searchParams.set("text",e.name+" on "+e.dex+" \xB7 "+e.swaps+` swaps in 5 minutes.
Observed `+i+` via CoinGecko / GeckoTerminal.
Explore Poolwave by MeasureTwice:`),c.searchParams.set("url",t.href),a.href=c.href,o.onclick=async()=>{o.disabled=!0;let h;try{o.textContent="Preparing\u2026",window.HME||await new Promise((_,m)=>{let g=document.createElement("script");g.src="encoder.js",g.onload=_,g.onerror=m,document.head.append(g)}),h=await HME.createH264MP4Encoder(),h.width=960,h.height=540,h.frameRate=24,h.quantizationParameter=19,h.initialize();let d=document.createElement("canvas");d.width=960,d.height=540;let u=d.getContext("2d",{willReadFrequently:!0});u.scale(.8,.8);for(let _=0;_<192;_++){if(!r.isConnected||!r.closest("dialog").open)return;u.drawImage(n,0,0);let m=Math.ceil(Math.log2(1+e.swaps)*18);for(let g=0;g<m;g++){let b=g<Math.round(m*e.buys/e.swaps),T=(g*.618034+_/96)%1,M=194+88*(b?1-T:T),P=g*2.4+(b?1:-1)*T*2;u.globalAlpha=Math.sin(T*Math.PI),u.fillStyle=b?"#72ffd1":"#ff86b6",u.beginPath(),u.arc(910+Math.cos(P)*M,330+Math.sin(P)*M,2+g%3,0,7),u.fill()}u.globalAlpha=1,u.fillStyle="#70ffda",u.fillRect(0,669,1200*(_+1)/192,7),h.addFrameRgba(u.getImageData(0,0,960,540).data),_%4===0&&(o.textContent="Encoding "+Math.round(_/1.92)+"%",await new Promise(g=>setTimeout(g,5)))}h.finalize();let f=h.FS.readFile(h.outputFilename),x=document.createElement("a");x.className="action",x.download=s.replace(".png",".mp4"),x.href=URL.createObjectURL(new Blob([f],{type:"video/mp4"})),x.textContent="Save MP4",o.replaceWith(x),r.closest("dialog")?.addEventListener("close",()=>URL.revokeObjectURL(x.href),{once:!0})}catch{o.textContent="MP4 unavailable",l.textContent="Try a browser with WebAssembly support or attach the PNG to your X draft."}finally{h?.delete()}}}location.protocol!=="file:"&&("serviceWorker"in navigator&&navigator.serviceWorker.register("./sw.js").catch(()=>{}),window.addEventListener("beforeinstallprompt",n=>{n.preventDefault();let e=document.getElementById("install");e.hidden=!1,e.onclick=async()=>{await n.prompt(),e.hidden=!0}}));var H=n=>document.getElementById(n),Hu=_h(),xv=Yh(H("executionHistory"),jf),_v={camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6M12 7v.4",down:"M5 9l7 7 7-7",left:"M15 6l-6 6 6 6",right:"M9 6l6 6-6 6",close:"M5 5l14 14M19 5L5 19",plus:"M5 12h14M12 5v14",minus:"M5 12h14",pause:"M8 6v12M16 6v12",play:"M7 4l12 8-12 8z",target:"M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 1v5m0 12v5M1 12h5m12 0h5",pulse:"M1 12h6l3-8 4 16 3-8h6",size:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0",link:"M10 5H4v15h15v-6M14 4h6v6M20 4L10 14"},ho=n=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+_v[n]+'"/></svg>';document.querySelectorAll("[data-icon]").forEach(n=>n.insertAdjacentHTML("afterbegin",ho(n.dataset.icon)));tp(ho);var ar="https://api.geckoterminal.com/api/v2/networks/solana/",_i=new URLSearchParams(location.search);dp();var Kn=_i.get("token")==="TX"||_i.get("network")==="tx",fo=_i.get("mint")??_i.get("token"),Ze=dr(fo,Nt)??"SOL",Gi=n=>Nt[n]??n,fs=()=>!Object.hasOwn(Nt,Ze),cr=()=>fs()?fr(Ze):Ze;if(!Kn&&fo&&dr(fo,Nt)&&location.protocol!=="file:"){let n=new URL(location.href);n.searchParams.delete("mint"),n.searchParams.set("token",Ze),history.replaceState(null,"",n)}var tt=!Kn&&Ol.includes(_i.get("pair"))?_i.get("pair"):null,jt=!Kn&&_i.get("mode")==="activity",gs,yv=H("legend").innerHTML;function zu(n){jt=n,H("activityMode").setAttribute("aria-pressed",String(jt)),H("liquidityMode").setAttribute("aria-pressed",String(!jt)),H("legend").innerHTML=jt?"<span>Size \xB7 5m swaps</span><span>Glow \xB7 turnover</span>":yv;let e=new URL(location.href);jt?e.searchParams.set("mode","activity"):e.searchParams.delete("mode"),location.protocol!=="file:"&&location.href!==e.href&&history.replaceState(null,"",e),gs&&mo(gs,cn)}Kn||(H("modes").hidden=!1,H("liquidityMode").onclick=()=>zu(!1),H("activityMode").onclick=()=>zu(!0),zu(jt));var ln=[],Sn=0;if(tt){Ze=tt.split("-")[0];let n=new URL(location.href);n.searchParams.set("token",Ze),history.replaceState(null,"",n),document.title=tt.replace("-"," / ")+(Ct?" \xB7 \uD480\uC6E8\uC774\uBE0C":" \xB7 Poolwave"),document.body.classList.add("paired")}H("pairs").hidden=Kn;H("pairs").onclick=()=>{jn("Solana pairs",'<p>Compare pools by reserve size and recent activity. Prices are in USD for the first asset.</p><div class="choices">'+Ol.map(n=>'<a href="/?token='+n.split("-")[0]+"&pair="+n+Ul+(jt?"&mode=activity":"")+'">'+n.replace("-"," / ")+" \u2197</a>").join("")+"</div>")};Kn||fp(H("fortisx-preview"));var je=[],un=0,ps,cn=!1,xi=0,Gu=!1,Dp,Zn=_i.get("pool");/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(Zn||"")||(Zn=null);var Np=new Map,Wu=new Map,Jn=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD",notation:"compact",maximumFractionDigits:2}),Vl=n=>"$"+Number(n).toLocaleString("en-US",{maximumSignificantDigits:6,minimumFractionDigits:2}),Up={orca:"Orca",raydium:"Raydium","raydium-clmm":"Raydium CLMM",meteora:"Meteora","meteora-dlmm":"Meteora DLMM",pumpswap:"PumpSwap"};function Hl(n){return sd(n.map(({attributes:e,relationships:t,provider:i})=>{if(!e||!Si(e.address)||typeof e.name!="string"||typeof t?.dex?.data?.id!="string"||![t.base_token?.data?.id,t.quote_token?.data?.id].every(a=>typeof a=="string"&&a.startsWith("solana_")&&Si(a.slice(7))))return null;let s=t.dex.data.id,r=t.base_token.data.id==="solana_"+Gi(Ze);if(!r&&t.quote_token.data.id!=="solana_"+Gi(Ze))return null;let o=e.transactions?.m5;return!o||!wr(o)?null:{provider:i,assets:[t.base_token.data.id,t.quote_token.data.id],id:e.address,name:e.name.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"").slice(0,64),dex:Object.hasOwn(Up,s)?Up[s]:s.slice(0,28),base:r,activity:jt,price:Number((r?e.base_token_price_usd:e.quote_token_price_usd)??e.token_price_usd),liq:Number(e.reserve_in_usd),vol:Number(e.volume_usd?.h24),missingVolume:e.volume_usd?.h24==null,buys:o.buys,sells:o.sells,swaps:o.buys+o.sells,delta:r?e.price_change_percentage?.h24:null}}).filter(e=>e&&e.liq>0&&e.price>0&&Number.isFinite(e.price)&&Number.isFinite(e.liq)&&Number.isFinite(e.vol)&&e.vol>=0),jt)}async function ur(n){let e=await fetch(window.localAssets?.[n]??n,{signal:AbortSignal.timeout(11e3)});if(!e.ok)throw Error(e.status);return e.json()}function lr(){return sr(ps)}function Op(n,e){n.textContent=e==null?"":(e>0?"+":"")+Number(e).toFixed(2)+"%"+(n.id==="change"?" 24h":""),n.style.color=Number(e)>=0?"#61f2c7":"#ff8aa2"}function Fp(n,e){let t=H("chart"),i=t.width=600,s=t.height=180,r=t.getContext("2d"),o=n?.map(u=>Number(u[4])).reverse()||[];if(o.length<2){H("charttitle").textContent="Swap count \xB7 5m",H("delta").textContent="",r.font="26px Plex",r.fillStyle="#9caac6";for(let[u,f]of[e.buys,e.sells].entries())r.fillText(Ct?u?"\uB9E4\uB3C4":"\uB9E4\uC218":u?"Sells":"Buys",0,56+80*u),r.fillStyle=u?"#ff8aa2":"#60ecc5",r.fillRect(105,34+80*u,490*f/Math.max(1,e.buys,e.sells),20),r.fillStyle="#9caac6";return}H("charttitle").textContent=cr()+" price \xB7 "+o.length+"h",Op(H("delta"),e.delta);let a=Math.min(...o),l=Math.max(...o),c=o.at(-1)>=o[0]?"#54edc6":"#ff879e",h=o.map((u,f)=>[f*(i-16)/(o.length-1)+8,l===a?90:165-150*(u-a)/(l-a)]);r.beginPath(),h.forEach(u=>r.lineTo(...u)),r.strokeStyle=c,r.lineWidth=4,r.lineJoin="round",r.stroke(),r.lineTo(i-8,s),r.lineTo(8,s);let d=r.createLinearGradient(0,0,0,s);d.addColorStop(0,c+"55"),d.addColorStop(1,c+"00"),r.fillStyle=d,r.fill(),r.fillStyle=c,r.beginPath(),r.arc(...h.at(-1),6,0,7),r.fill()}var Xu=Ip(ur,ar,ep,H("trade"));H("compare").onclick=()=>Pp(tt?ln:je,tt?Sn*5+un:un,cr(),H("fresh").textContent,Jn,Vl,jn);var Vu=new Map,at=!1,Wl,Bp;function $n(){return Vu.has(Ze)||Vu.set(Ze,[]),Vu.get(Ze)}function po(){clearInterval(Wl),Wl=null,H("run").textContent="Play"}function qu(n){let e=$n()[n];e&&(at=!0,H("seek").value=n,mo(e,!1))}H("seek").oninput=()=>{po(),qu(Number(H("seek").value))};H("run").onclick=()=>{if(Wl)return po();(!at||Number(H("seek").value)===$n().length-1)&&qu(0),H("run").textContent="Pause",Wl=setInterval(()=>{let n=Number(H("seek").value)+1;qu(n),n>=$n().length-1&&po()},2400)};H("now").onclick=()=>{po(),at=!1,mo($n().at(-1),!1),ms()};H("report").onclick=()=>Gl(Ze,jn,H("positionLab").hidden?1e3:Number(H("positionValue").textContent.replace(/[$,]/g,"")));H("executionMode").onclick=H("routes").onclick=()=>Rp(Ze,jn);function Yu(n){Zn=null,H("warning").hidden=!0,Xl(n),Do()}function Xl(n){un=n;let e=je[n];if(!e)return;let t=e.ring??Array(6).fill(null),i=H("ringReadout");i.innerHTML=$i(t)+"<span>Reserve history \xB7 "+Yi(t[5])+"<small>"+t.filter(Boolean).length+" of 6 intervals \xB7 Ring guide \u2197</small></span>",i.onclick=()=>{gt("pro_ring_explore"),jn("Reserve history",Wh(t))},H("details").hidden=!1,H("isolate").hidden=!1,H("report").hidden=H("routes").hidden=at||fs()||["USDC","XSGD"].includes(Ze)||location.protocol==="file:",H("stakelens-assessment").parentNode.hidden=at,H("shift").textContent=e.move==null?"Waiting for a second observation":(e.move>0?"+":"")+Jn(e.move)+" liquidity vs "+Bp,H("shift").style.color=e.move==null||!e.move?"#bdc7de":e.move>0?"#67ffce":"#ff89ab",H("focus").style.setProperty("--tone",yn[n]),H("pair").textContent=e.name,H("dex").textContent=e.dex,H("dex").insertAdjacentHTML("beforeend",ho("link")),H("dex").href="https://www.geckoterminal.com/solana/pools/"+e.id,H("source").href=tt?ar+"pools/"+e.id:ar+"tokens/"+Gi(Ze)+"/pools?page=1",H("source").innerHTML="Data by CoinGecko \xB7 GeckoTerminal "+ho("link"),e.provider==="dexscreener"&&(H("dex").href="https://dexscreener.com/solana/"+e.id,H("source").href="https://api.dexscreener.com/token-pairs/v1/solana/"+Gi(Ze),H("source").innerHTML="Pool data by DEX Screener "+ho("link")),H("liq").textContent=Jn(e.liq),H("vol").textContent=Jn(e.vol);for(let o of["liq","vol"])H(o).title=Vl(e[o]);if(H("swaps").textContent=e.swaps.toLocaleString(),H("buy").textContent=e.buys+" buys",H("sell").textContent=e.sells+" sells",H("split").firstElementChild.style.width=(e.swaps?100*e.buys/e.swaps:0)+"%",H("split").hidden=!e.swaps,Fl(e,!at&&(cn||gs?.reused&&Date.now()-Date.parse(ps)<6e4),Ze,ps),H("price").textContent=Vl(e.price),Op(H("change"),e.delta),H("price").title="Selected token price in this pool",H("prev").disabled=H("next").disabled=je.length<2,H("compare").disabled=(tt?ln:je).length<2,H("executionMode").hidden=H("routes").hidden,H("pulseInfo").hidden=!jt,jt){let o=wr(e),a=rd($n(),e.id,ps);H("turnHistory").textContent=a?a.points.length+" readings since "+sr(a.points[0].at).slice(11)+" \xB7 turnover "+(a.change>0?"+":"")+a.change.toFixed(2)+"\xD7 \xB7 lowest reserves "+(a.low*100).toFixed(1)+"% vs first":"Session trend needs two live readings for this pool.";let l=H("turnGraph");if(l.hidden=!a,a){let c=l.getContext("2d"),h=a.points.map(f=>f.ratio),d=Math.max(...h),u=Math.min(...h);c.clearRect(0,0,300,44),c.beginPath(),h.forEach((f,x)=>c.lineTo(3+x*294/(h.length-1),d===u?22:40-(f-u)/(d-u)*36)),c.strokeStyle="#81efcf",c.lineWidth=2,c.stroke()}H("pulseCount").textContent=e.swaps.toLocaleString()+" swaps \xB7 5 min",H("pulseMix").textContent=o.buyShare===null?"No swaps in this window":Math.round(o.buyShare*100)+"% buys \xB7 "+e.name.split(" / ")[0],H("pulseRatio").textContent=e.missingVolume||o.turnover===null?"Turnover unavailable":o.turnover.toFixed(2)+"\xD7 turnover \xB7 24h volume / reserves"}if(tt){let o=new URL(location.href);o.searchParams.set("pool",e.id),history.replaceState(null,"",o),H("range").textContent=Sn*5+1+"\u2013"+(Sn*5+je.length)+" of "+ln.length,H("earlier").disabled=Sn===0,H("later").disabled=(Sn+1)*5>=ln.length}Nu(Ze,e,Ct,!at&&location.protocol!=="file:"),Xu(e,cn),lo(je,n,Yu,Jn),Hu(je,e,Gi(Ze),cr(),gs,cn,at),xv(e,{replay:at,symbol:Ze});let s=Ze+e.id,r=Wu.get(s);Fp(at?null:!cn||Date.now()-r?.at<3e5?r?.list:null,e),clearTimeout(Dp),!(!cn||Date.now()-r?.at<3e5)&&(Dp=setTimeout(async()=>{try{let{data:o}=await ur(ar+"pools/"+e.id+"/ohlcv/hour?aggregate=1&limit=24&currency=usd&token="+(e.base?"base":"quote")),a=o.attributes.ohlcv_list;Wu.set(s,{at:Date.now(),list:a}),e===je[un]&&Fp(a,e)}catch{}},450))}function kp(n){let e=Sn+n;e<0||e*5>=ln.length||(Sn=e,Zn=null,je=ln.slice(Sn*5,Sn*5+5),H("warning").hidden=!0,Xl(0))}H("earlier").onclick=()=>kp(-1);H("later").onclick=()=>kp(1);function mo(n,e){let t=Hl(n.data);if(!t.length)throw Error("No priced pools");gs=n;let i=Zn||je[un]?.id;tt&&(ln=t,Sn=pp(ln,i),H("marketNav").hidden=!1,H("marketStats").textContent=ln.length+(ln.length===1?" pool \xB7 ":" pools \xB7 ")+Jn(ln.reduce((l,c)=>l+c.liq,0))+" reserves",H("coverage").textContent=(n.reused?"Recent tab data \xB7 refresh for live. ":"")+(n.partial?"Partial \xB7 one feed unavailable. ":"")+(jt?"Ranked by 5m swaps. ":"Ranked by 24h volume. ")+"First-page results and shared pool. Sizes relative to this page."),je=t.slice(Sn*5,Sn*5+5);let s=t.find(l=>l.id===Zn);s&&!je.includes(s)&&(je[4]=s),H("warning").hidden=!Zn||!!s,e&&Ap($n(),n);let r=$n().length,o=at?Number(H("seek").value):r-1,a=$n()[o-1];Hh(tt?ln:je,$n(),o,n),Cp(tt?ln:je,a&&$n()[o]===n?Hl(a.data):[]),Bp=a?sr(a.at).slice(11):"",H("seek").max=Math.max(0,r-1),H("seek").value=Math.max(0,o),H("run").disabled=H("seek").disabled=r<2,H("now").hidden=!at,H("moment").textContent=at?"Replay \xB7 "+sr(n.at).slice(11):r<2?"Replay starts after two live readings":r+" / 60 observations this session",H("fresh").disabled=at,document.body.classList.toggle("replaying",at),ps=n.at,cn=e;for(let[l,c]of Object.entries(n.history||{}))Wu.set(Ze+l,{list:c,at:0});H("fresh").classList.toggle("live",cn),H("fresh").textContent=cn?"Live \xB7 "+lr().slice(11):(at?"Replay \xB7 ":"Saved \xB7 ")+lr(),H("fresh").title="Refresh \xB7 "+lr(),H("snap").disabled=!1,Xl(Math.max(0,je.findIndex(l=>l.id===i)))}async function vv(n,e){let t=Ze,i=ar+"tokens/"+Gi(n)+"/pools?page=1",s="pw.feed.v1."+Gi(n);if(tt&&e)try{let a=JSON.parse(sessionStorage.getItem(s)),l=Date.now()-a.time;if(l>=0&&l<45e3&&Array.isArray(a.data))return{...a,reused:!0}}catch{}let r;try{if(r=(await ur(i)).data,!Array.isArray(r)||!Object.hasOwn(Nt,n)&&!Hl(r).length)throw Error("No priced pools")}catch(a){if(Object.hasOwn(Nt,n)||t!==Ze)throw a;r=uh(await ur("https://api.dexscreener.com/token-pairs/v1/solana/"+n),n)}let o={data:r,time:Date.now()};try{sessionStorage.setItem(s,JSON.stringify(o))}catch{}return o}async function ms(n=!1){if(!n&&(Gu||at))return;let e=++xi,t=Ze;if(Gu=!0,n&&(H("executionMode").hidden=!0,Fl(null,!1),gs=null,po(),at=!1,H("fresh").disabled=!1,H("isolate").hidden=!0,document.body.classList.remove("replaying"),Hu([],null),Nu(null,null,Ct,!1),Xu(null,!1),je=[],H("details").hidden=!0,lo([],0,Xl,Jn),H("snap").disabled=!0,H("symbol").textContent=tt?tt.replace("-"," / "):cr(),H("symbol").classList.toggle("mintKey",fs()),H("choose").title=fs()?t:"Select a token or paste a mint",H("coin").innerHTML=zp(t),H("price").textContent=H("change").textContent="",H("fresh").textContent="Fetching pools\u2026",H("fresh").classList.remove("live"),!tt&&!fs()))try{let i=Np.get(t)||await ur("data/"+t+".json");e===xi&&mo(i,!1)}catch{}if(e===xi)try{let i=await Promise.allSettled((tt?tt.split("-"):[t]).map(d=>vv(d,n))),s=i.filter(d=>Array.isArray(d.value?.data)).map(d=>d.value.data);if(e!==xi)return;let r=i.some(d=>d.reason?.message==="429");if(!s.length){if(tt&&r&&!je.length&&!at){H("fresh").textContent="Rate limited \xB7 Try again in a minute";return}throw Error("No feeds")}let o=i.some(d=>d.value?.reused),a=Math.min(...i.filter(d=>d.value).map(d=>d.value.time)),l={data:tt?Fu(s,tt,Nt):s[0]};if(e!==xi)return;let c=Zn;if(c&&!l.data.some(d=>d.attributes.address===c))try{let d=await ur(ar+"pools/"+c);d.data?.attributes?.address===c&&c===Zn&&(!tt||Fu([[d.data]],tt,Nt).length)&&l.data.push(d.data)}catch{}if(e!==xi)return;if(fs()&&!Hl(l.data).length&&!je.length&&!at){H("fresh").textContent="No priced pools for this mint \xB7 Retry";return}if(tt&&!l.data.length&&!je.length&&!at){H("fresh").textContent=r?"Rate limited \xB7 Retry in a minute":s.length<i.length?"Partial data \xB7 Retry":"No first-page matches \xB7 Retry";return}let h={at:new Date(a).toISOString(),data:l.data,partial:s.length<i.length,reused:o};if(at)return;mo(h,!o),Np.set(t,h)}catch{e===xi&&!at&&(Xu(null,!1),cn=!1,je[un]&&(Fl(je[un],!1),Hu(je,je[un],Gi(Ze),cr(),gs,!1,!1)),H("fresh").classList.remove("live"),H("fresh").textContent=je.length?"Saved \xB7 "+lr():"Unavailable \xB7 Retry",tt&&je.length&&(H("coverage").textContent="Refresh incomplete \xB7 showing previous results."))}finally{e===xi&&(Gu=!1)}}function zp(n){return n==="SOL"?'<i class="sol"></i>':n==="USDC"?"$":n.slice(0,1)}H("fresh").onclick=()=>ms();H("prev").onclick=()=>Yu((un+je.length-1)%je.length);H("next").onclick=()=>Yu((un+1)%je.length);function jn(n,e){H("title").textContent=n,H("content").innerHTML=e,H("modal").open||H("modal").showModal(),H("modal").scrollTop=0}H("close").onclick=()=>H("modal").close();H("modal").onclick=n=>{n.target===H("modal")&&H("modal").close()};H("choose").onclick=()=>{jn("Select an asset",`<form id="mintSearch">
 <label for="mintInput">Solana token mint</label>
 <div><input id="mintInput" type="text" placeholder="Paste mint" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="mintHelp"><button class="action" type="submit">Explore</button></div>
 <small id="mintHelp">Use a public mint address only. Pool availability varies.</small></form>`+Object.entries({...Nt,TX:"TX DEX / USTX"}).map(([t,i])=>'<button class="pick" data-token="'+t+'"><span class="coin">'+zp(t)+"</span>"+t+"<small>"+(t==="TX"?i:i.slice(0,5)+"\u2026"+i.slice(-5))+"</small></button>").join(""));let n=H("mintInput");fs()&&!Kn&&(n.value=Ze),H("mintSearch").onsubmit=t=>{t.preventDefault();let i=n.value.trim();if(!Si(i)){H("mintHelp").setAttribute("role","alert"),H("mintHelp").textContent="Enter a Solana mint that decodes to 32 bytes in base58.",n.focus();return}e(dr(i,Nt))},document.querySelectorAll(".pick").forEach(t=>t.onclick=()=>e(t.dataset.token));function e(t){if(tt||Kn||t==="TX"){location.assign("/?token="+t+(t==="TX"?"":Ul)+(jt&&t!=="TX"?"&mode=activity":""));return}Ze=t,Zn=null,H("fresh").onclick=()=>ms(),H("warning").hidden=!0,_i.delete("pool"),H("modal").close(),location.protocol!=="file:"&&window.history.replaceState(null,"","?token="+Ze+Ul+(jt?"&mode=activity":"")),ms(!0)}};H("mintPick").hidden=Kn;H("mintPick").onclick=()=>{H("choose").click(),H("mintInput").focus(),H("mintInput").select()};H("guide").onclick=()=>Ct?jn("\uD480 \uC9C0\uB3C4 \uC0AC\uC6A9\uBC95","<p>\uC790\uC0B0\uC774\uB098 \uAC70\uB798\uC30D\uC744 \uC120\uD0DD\uD558\uACE0 \uAD6C\uB97C \uB20C\uB7EC \uD480\uC744 \uBE44\uAD50\uD558\uC138\uC694. \uC88C\uC6B0\uB85C \uB4DC\uB798\uADF8\uD558\uBA74 \uC9C0\uB3C4\uAC00 \uD68C\uC804\uD569\uB2C8\uB2E4.</p><p>\uC720\uB3D9\uC131 \uBAA8\uB4DC\uC5D0\uC11C\uB294 \uAD6C\uC758 \uD06C\uAE30\uAC00 \uD480\uC758 \uB2EC\uB7EC \uAE30\uC900 \uC720\uB3D9\uC131\uC744 \uB098\uD0C0\uB0C5\uB2C8\uB2E4. \uD654\uBA74\uB9C8\uB2E4 \uC0C1\uB300\uC801\uC778 \uD06C\uAE30\uB85C \uD45C\uC2DC\uB418\uBA70, 24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC21C\uC73C\uB85C \uC815\uB82C\uB429\uB2C8\uB2E4.</p><p>\uAC70\uB798 \uD65C\uB3D9 \uBAA8\uB4DC\uC5D0\uC11C\uB294 \uCD5C\uADFC 5\uBD84 \uAC70\uB798 \uC218\uAC00 \uB9CE\uC744\uC218\uB85D \uAD6C\uAC00 \uD07D\uB2C8\uB2E4. \uCCAD\uB85D\uC0C9\uC740 \uB9E4\uC218, \uBD84\uD64D\uC0C9\uC740 \uB9E4\uB3C4 \uBE44\uC728\uC785\uB2C8\uB2E4. \uAE30\uC900\uC740 \uD480 \uC774\uB984\uC758 \uCCAB \uBC88\uC9F8 \uD1A0\uD070\uC785\uB2C8\uB2E4. \uBC1D\uAE30\uB294 24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC744 \uD604\uC7AC \uC720\uB3D9\uC131\uC73C\uB85C \uB098\uB208 \uD68C\uC804\uC728\uC744 \uB098\uD0C0\uB0C5\uB2C8\uB2E4.</p><p>\uCCB4\uACB0 \uBE44\uAD50\uB294 \uD574\uB2F9 \uC790\uC0B0\uC758 \uC608\uC0C1 \uB9E4\uB3C4 \uAE08\uC561\uC744 \uB450 \uACBD\uB85C\uC5D0\uC11C \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC120\uD0DD\uD55C \uD480\uC5D0\uB9CC \uD55C\uC815\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC6D0\uD654 \uD658\uC0B0\uAC12\uC740 \uC77C\uC77C \uD658\uC728 \uAE30\uC900\uC774\uBA70 \uAD6D\uB0B4 \uAC70\uB798\uC18C\uC758 \uD638\uAC00\uAC00 \uC544\uB2D9\uB2C8\uB2E4.</p><p>\uCD5C\uADFC \uAD00\uCE21\uAC12\uC740 \uC774 \uD0ED\uC5D0\uC11C \uCD5C\uB300 60\uAC1C\uAE4C\uC9C0 \uC7AC\uC0DD\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. TX \uD654\uBA74\uACFC \uC678\uBD80 \uC11C\uBE44\uC2A4\uB294 \uC601\uC5B4\uB85C \uC81C\uACF5\uB429\uB2C8\uB2E4.</p>"):jn("Reading the pool map",`
<p>Choose a Solana token or paste its mint. Tap a sphere to inspect the pool. Drag to rotate.</p>
<p><b>\u2713 Verified backing</b> compares on-chain SOL, USDC and USDT vault balances with reported liquidity. <b>! Thin backing</b> falls below the coverage threshold. <b>\u2260</b> indicates a mismatch. <b>?</b> means unverified. Open Vaults &amp; calculation for the thresholds and source accounts. Token names can be imitated.</p>
<p><b>Pool depth</b> models a sale into the selected pool. Compare live quotes can use different pools. Unsupported fees or ranges are left unquoted.</p>
<p><b>Activity</b> ranks and sizes spheres by five-minute swaps. The ring shows buys in teal and sells in pink for the first token in the pool. Glow increases with 24-hour volume divided by current reserves, up to 10\xD7. Turnover measures trading intensity, not returns or wallet counts.</p><p><b>Liquidity mode size</b> reflects reported USD liquidity on a cube-root scale, with a minimum radius for visibility. The map shows up to five pools ranked by 24-hour volume from the first results page. Opening a shared link reserves a spot for that pool. Colors distinguish pools.</p>
<p>Curves connect the selected pool to pools with a shared asset. Brighter links share both assets. Teal trails move inward when reported USD liquidity rises, pink outward when it falls. Prices can move these totals without any transfers.</p><p>Replay keeps the last 60 successful readings per asset in this tab. Playback steps through observations, regardless of elapsed time. Latest resumes updates.</p><p>Drag to rotate. Hover, focus or tap a sphere to preview its activity. Compare two pools from one snapshot. A bright ring marks a newly sampled base-token trade from the last minute, inward for buys and outward for sells. Samples refresh every 20 seconds for the selected live pool.</p><p><b>Pulse speed</b> increases with swaps in the last five minutes. Green particles spiral inward for buys and pink particles spiral outward for sells. Their proportions reflect aggregate counts. Buys and sells refer to the first token in each pair. Price and hourly closes refer to your selected token. The 24h change appears for base tokens.</p>
<p>CoinGecko\u2019s public GeckoTerminal feed refreshes every minute. Saved views show the original retrieval time in UTC. Use Snapshot to save a still or share the live pool link.</p>`);function Sv(){let n=je[un],e=document.createElement("canvas"),t=lr();e.width=1200,e.height=675;let i=e.getContext("2d");i.fillStyle="#070c1c",i.fillRect(0,0,1200,675);function s(d,u,f,x,_="#f2f5ff",m=610){i.fillStyle=_,i.font="bold "+x+"px Manrope",i.fillText(d,u,f,m)}s(Ct?"\uD480\uC6E8\uC774\uBE0C   /   \uC194\uB77C\uB098":"Poolwave by MeasureTwice   /   Solana",55,70,27,"#66f6d1"),s(n.name,55,185,64),s(n.dex+"   \xB7   "+cr()+" "+Vl(n.price),55,245,28,"#c2cce2"),[[Ct?"\uC720\uB3D9\uC131":"Liquidity",Jn(n.liq)],[Ct?"24\uC2DC\uAC04 \uAC70\uB798\uB7C9":"24h volume",Jn(n.vol)],[Ct?"5\uBD84 \uAC70\uB798 \uAC74\uC218":"5m swaps",n.swaps]].forEach(([d,u],f)=>{s(d,55,340+f*64,26,"#a7b1ca"),s(u,315,340+f*64,30)});let r=n.proof;cn&&r?.ratio!=null&&Date.now()-r.at<9e4&&s("Vault coverage  "+Jn(r.usd)+" in "+r.anchors.join(" + ")+"  /  "+(r.ratio*100<.01?"<0.01":(r.ratio*100).toFixed(2))+"%",55,515,20,r.status==="backed"?"#66f6d1":"#ffd394"),s((Ct?at?"\uB2E4\uC2DC\uBCF4\uAE30":cn?"\uAD00\uCE21":"\uC800\uC7A5\uB428":at?"Replay":cn?"Observed":"Saved")+"   "+lr(),55,565,21),s(n.provider==="dexscreener"?"Data by DEX Screener":"Data by CoinGecko / GeckoTerminal",55,615,20,"#a7b1ca");let o=new Image,a="gem"+[4,2,5,1,3][un]+".webp",l=new URL(location.href);l.search="",l.searchParams.set("token",Ze),l.searchParams.set("pool",n.id),tt&&l.searchParams.set("pair",tt),jt&&l.searchParams.set("mode","activity"),l.searchParams.set("region",Ot);let c=yn[un],h="Poolwave-"+Ze+"-"+Date.parse(ps)+".png";o.onload=()=>{let d=i.createRadialGradient(910,330,130,910,330,300);d.addColorStop(0,c+"70"),d.addColorStop(1,c+"00"),i.fillStyle=d,i.fillRect(605,25,610,610),i.drawImage(o,720,140,380,380),s(n.id,675,615,17,"#a7b1ca",475);let u=e.toDataURL("image/png");if(jn("Share snapshot",'<img alt="Timestamped pool snapshot" src="'+u+'"><div class="row"><a class="action" download="'+h+'" href="'+u+'">Save PNG</a><button id="copy">Copy live link</button></div><p>The PNG captures these figures. The link opens the current market view.</p>'),location.protocol==="file:"){H("copy").textContent="Open pool",H("copy").onclick=()=>window.open("https://www.geckoterminal.com/solana/pools/"+n.id,"_blank","noopener"),H("content").lastElementChild.textContent="The PNG captures these figures. Open pool shows the current market on GeckoTerminal.";return}Lp(e,n,l,t,h),H("copy").onclick=async()=>{try{await navigator.clipboard.writeText(l.href),H("copy").textContent="Link copied"}catch{let f=document.createElement("input");f.value=l.href,H("copy").replaceWith(f),f.select()}}},o.src=window.localAssets?.[a]??a}H("snap").onclick=Sv;if(Kn){let n=document.querySelectorAll(".chains a");n[0].removeAttribute("aria-current"),n[1].setAttribute("aria-current","page"),document.title="TX / USTX \xB7 Poolwave",Tp(jn)}else fo&&!tt&&!dr(fo,Nt)?(H("symbol").textContent="Choose mint",H("snap").disabled=!0,H("fresh").textContent="Invalid mint \xB7 Choose another asset",H("fresh").onclick=()=>H("choose").click(),H("choose").click(),H("mintHelp").textContent="Invalid mint. Paste a public Solana token mint or choose an asset.",H("mintHelp").setAttribute("role","alert")):ms(!0),setInterval(()=>{!document.hidden&&xi&&ms()},6e4),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-Date.parse(ps)>6e4&&ms()});})();
/*! Bundled license information:

@scure/base/lib/esm/index.js:
  (*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
