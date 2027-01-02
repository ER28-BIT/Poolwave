(()=>{var Bh=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};function Qn(n){return[n.bids,n.asks].every(e=>{let t=Date.now()-Date.parse(e.at);return t>=-15e3&&t<6e4})}function Jm(n,e,t){return n.levels.slice(t*5,t*5+5).map(({price:i,quantity:r},s)=>({id:(e?"bid":"ask")+i,name:(e?"Bid ":"Ask ")+Number(i),dex:"TX DEX",liq:Number(r)/1e6,assets:["TX","USTX"],swaps:0,hint:"USTX per TX \xB7 Level "+(t*5+s+1)}))}var Ym,_h=Bh(()=>{Ym={base:"ucore",quote:"uustx-core1rfxrg75fzuq5hgnnymjgsxj70d9w9cs8xuza7x",id:"85b0c003e548742f6384"}});function l1(n,e,t){if(!Array.isArray(n?.orders)||!n.pagination||n.orders.length>100)throw Error("Invalid order page");let i=new Map;for(let r of n.orders){let s=r.price,a=r.remaining_base_quantity;if(r.base_denom!==e.base||r.quote_denom!==e.quote||r.side!=="SIDE_"+t||typeof s!="string"||s.length>80||!/^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(s)||!Number.isFinite(Number(s))||Number(s)<=0||typeof a!="string"||!/^\d{1,80}$/.test(a))throw Error("Unexpected order");BigInt(a)>0n&&i.set(s,(i.get(s)??0n)+BigInt(a))}return{partial:!!n.pagination.next_key,orders:n.orders.length,levels:[...i.entries()].sort(([r],[s])=>(Number(r)-Number(s))*(t==="BUY"?-1:1)).map(([r,s])=>({price:r,quantity:s.toString()}))}}async function c1(n,e){let t=new TextEncoder().encode(n+" "+e),i=await crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(i,0,10),r=>r.toString(16).padStart(2,"0")).join("")}async function u1(n){let e=new AbortController,t=setTimeout(()=>e.abort(),15e3);try{let i=await fetch(o1+n,{signal:e.signal,credentials:"omit",redirect:"error",cache:"no-store"});if(!i.ok)throw Error("TX HTTP "+i.status);return{data:await i.json(),at:new Date().toISOString()}}finally{clearTimeout(t)}}async function t_(n){let{base:e,quote:t}=n;if(!e_(e)||!e_(t)||e.includes("/")||t.includes("/")||await c1(e,t)!==n.id)throw Error("Invalid book");async function i(a){let{data:o,at:l}=await u1("/"+e+"/"+t+"/orders?side=SIDE_"+a+"&pagination.limit=100");return{...l1(o,n,a),at:l,block:null}}let[r,s]=await Promise.all([i("BUY"),i("SELL")]);return{pair:n,bids:r,asks:s,direct:!0,executable:!1,spreadBps:null}}var o1,e_,n_=Bh(()=>{o1="https://rest.mainnet-1.tx.org/coreum/dex/v1/order-books",e_=n=>typeof n=="string"&&/^[A-Za-z][A-Za-z0-9:/._-]{2,127}$/.test(n)});function hc(n){return n instanceof Uint8Array||ArrayBuffer.isView(n)&&n.constructor.name==="Uint8Array"}function b_(n,...e){if(!hc(n))throw new Error("Uint8Array expected");if(e.length>0&&!e.includes(n.length))throw new Error("Uint8Array expected of length "+e+", got length="+n.length)}function Gh(n,e){return Array.isArray(e)?e.length===0?!0:n?e.every(t=>typeof t=="string"):e.every(t=>Number.isSafeInteger(t)):!1}function R_(n){if(typeof n!="function")throw new Error("function expected");return!0}function Ta(n,e){if(typeof e!="string")throw new Error(`${n}: string expected`);return!0}function Na(n){if(!Number.isSafeInteger(n))throw new Error(`invalid integer: ${n}`)}function wa(n){if(!Array.isArray(n))throw new Error("array expected")}function Vh(n,e){if(!Gh(!0,e))throw new Error(`${n}: array of strings expected`)}function Hh(n,e){if(!Gh(!1,e))throw new Error(`${n}: array of numbers expected`)}function Wh(...n){let e=s=>s,t=(s,a)=>o=>s(a(o)),i=n.map(s=>s.encode).reduceRight(t,e),r=n.map(s=>s.decode).reduce(t,e);return{encode:i,decode:r}}function Xh(n){let e=typeof n=="string"?n.split(""):n,t=e.length;Vh("alphabet",e);let i=new Map(e.map((r,s)=>[r,s]));return{encode:r=>(wa(r),r.map(s=>{if(!Number.isSafeInteger(s)||s<0||s>=t)throw new Error(`alphabet.encode: digit index outside alphabet "${s}". Allowed: ${n}`);return e[s]})),decode:r=>(wa(r),r.map(s=>{Ta("alphabet.decode",s);let a=i.get(s);if(a===void 0)throw new Error(`Unknown letter: "${s}". Allowed: ${n}`);return a}))}}function qh(n=""){return Ta("join",n),{encode:e=>(Vh("join.decode",e),e.join(n)),decode:e=>(Ta("join.decode",e),e.split(n))}}function M_(n){return R_(n),{encode:e=>e,decode:e=>n(e)}}function kh(n,e,t){if(e<2)throw new Error(`convertRadix: invalid from=${e}, base cannot be less than 2`);if(t<2)throw new Error(`convertRadix: invalid to=${t}, base cannot be less than 2`);if(wa(n),!n.length)return[];let i=0,r=[],s=Array.from(n,o=>{if(Na(o),o<0||o>=e)throw new Error(`invalid integer: ${o}`);return o}),a=s.length;for(;;){let o=0,l=!0;for(let c=i;c<a;c++){let h=s[c],d=e*o,u=d+h;if(!Number.isSafeInteger(u)||d/e!==o||u-h!==d)throw new Error("convertRadix: carry overflow");let f=u/t;o=u%t;let _=Math.floor(f);if(s[c]=_,!Number.isSafeInteger(_)||_*t+o!==u)throw new Error("convertRadix: carry overflow");if(l)_?l=!1:i=c;else continue}if(r.push(o),l)break}for(let o=0;o<n.length-1&&n[o]===0;o++)r.push(0);return r.reverse()}var $h=(n,e)=>e===0?n:$h(e,n%e),Ca=(n,e)=>n+(e-$h(n,e)),uc=(()=>{let n=[];for(let e=0;e<40;e++)n.push(2**e);return n})();function zh(n,e,t,i){if(wa(n),e<=0||e>32)throw new Error(`convertRadix2: wrong from=${e}`);if(t<=0||t>32)throw new Error(`convertRadix2: wrong to=${t}`);if(Ca(e,t)>32)throw new Error(`convertRadix2: carry overflow from=${e} to=${t} carryBits=${Ca(e,t)}`);let r=0,s=0,a=uc[e],o=uc[t]-1,l=[];for(let c of n){if(Na(c),c>=a)throw new Error(`convertRadix2: invalid data word=${c} from=${e}`);if(r=r<<e|c,s+e>32)throw new Error(`convertRadix2: carry overflow pos=${s} from=${e}`);for(s+=e;s>=t;s-=t)l.push((r>>s-t&o)>>>0);let h=uc[s];if(h===void 0)throw new Error("invalid carry");r&=h-1}if(r=r<<t-s&o,!i&&s>=e)throw new Error("Excess padding");if(!i&&r>0)throw new Error(`Non-zero padding: ${r}`);return i&&s>0&&l.push(r>>>0),l}function T_(n){Na(n);let e=2**8;return{encode:t=>{if(!hc(t))throw new Error("radix.encode input should be Uint8Array");return kh(Array.from(t),e,n)},decode:t=>(Hh("radix.decode",t),Uint8Array.from(kh(t,n,e)))}}function w_(n,e=!1){if(Na(n),n<=0||n>32)throw new Error("radix2: bits should be in (0..32]");if(Ca(8,n)>32||Ca(n,8)>32)throw new Error("radix2: carry overflow");return{encode:t=>{if(!hc(t))throw new Error("radix2.encode input should be Uint8Array");return zh(Array.from(t),8,n,!e)},decode:t=>(Hh("radix2.decode",t),Uint8Array.from(zh(t,n,8,e)))}}var C_=n=>Wh(T_(58),Xh(n),qh("")),Zi=C_("123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz");var N_=typeof Uint8Array.from([]).toHex=="function"&&typeof Uint8Array.fromHex=="function",I_={encode(n){return b_(n),n.toHex()},decode(n){return Ta("hex",n),Uint8Array.fromHex(n)}},Yh=N_?I_:Wh(w_(4),Xh("0123456789abcdef"),qh(""),M_(n=>{if(typeof n!="string"||n.length%2!==0)throw new TypeError(`hex.decode: expected string, got ${typeof n} with length ${n.length}`);return n.toLowerCase()}));function kn(n){if(typeof n!="string"||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(n))return!1;try{return Zi.decode(n).length===32}catch{return!1}}function ys(n,e){let t=n?.trim();return Object.hasOwn(e,t)?t:kn(t)?Object.keys(e).find(i=>e[i]===t)??t:null}var Es=n=>n.slice(0,4)+"\u2026"+n.slice(-4);function Jh(n,e){if(!Array.isArray(n))return[];let t=new Set,i=s=>String(s.symbol||Es(s.address)).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"").slice(0,18),r=s=>({data:{id:s}});return n.flatMap(s=>{let a=s?.baseToken,o=s?.quoteToken,l=s?.pairAddress;if(s?.chainId!=="solana"||!kn(l)||!kn(a?.address)||!kn(o?.address)||![a.address,o.address].includes(e)||a.address===o.address||t.has(l))return[];let c=Number(s.priceUsd),h=Number(s.priceNative);if(!Number.isFinite(c)||c<=0||!(s.liquidity?.usd>0)||!s.txns?.m5)return[];let d=h>0?c/h:null;return o.address===e&&!Number.isFinite(d)?[]:(t.add(l),[{provider:"dexscreener",attributes:{address:l,name:i(a)+" / "+i(o),base_token_price_usd:c,quote_token_price_usd:d,reserve_in_usd:s.liquidity.usd,volume_usd:s.volume,transactions:s.txns,price_change_percentage:s.priceChange},relationships:{dex:r(s.dexId),base_token:r("solana_"+a.address),quote_token:r("solana_"+o.address)}}])})}var dc="So11111111111111111111111111111111111111112",O_="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",L_="Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",Kh=new Map([[dc,"SOL"],[O_,"USDC"],[L_,"USDT"]]),As=n=>Kh.get(n)??Es(n),Rr=9e4,br=n=>Number.isFinite(n)&&n>0;function Zh(n,e,t=Date.now()){let i={status:"unknown"},r=e?.pools?.find(u=>u.id===n.id);if(!r||!br(n.liq)||!Number.isSafeInteger(e.slot)||e.slot<=0||!Number.isSafeInteger(e.at)||e.at>t+5e3||t-e.at>=Rr||!Array.isArray(r.sides)||r.sides.length!==2||r.sides[0].mint===r.sides[1].mint||!r.sides.every(u=>n.assets.includes("solana_"+u.mint)&&/^\d{1,20}$/.test(u.units)&&Number.isInteger(u.decimals)&&u.decimals>=0&&u.decimals<=18))return i;let s={...i,p:r,at:r.at??e.at,slot:r.slot??e.slot},a=r.sides.filter(u=>Kh.has(u.mint));if(!a.length)return s;let o=e.sol,l=0;for(let u of a){let f=u.mint===dc;if(u.decimals!==(f?9:6))return i;if(f&&(!br(o?.price)||!Number.isSafeInteger(o.time)||o.time>t+5e3||t-o.time>=Rr))return s;l+=Number(u.units)/10**u.decimals*(f?o.price:1)}let c=l/n.liq;if(!Number.isFinite(c))return s;let h=a.length===2?.8:.4,d=r.note==="inactive"?"inactive":c<h?"thin":c>1.2?"mismatch":"backed";return{...s,status:d,usd:l,ratio:c,threshold:h,anchors:a.map(u=>As(u.mint)),sol:a.some(u=>u.mint===dc)?o:null}}var ai=1n<<64n,Ia=(n,e)=>(n+e-1n)/e,oi=1000000n;function P_(n,e,t,i,r){let s=BigInt(n.root),a=BigInt(n.liquidity),o=e,l=0n,c=n.changes.filter(([d])=>t?d<=n.tick:d>n.tick);t&&c.reverse(),c.push([t?n.low:n.high,"0"]);let h=Number(s)/Number(ai);for(let[d,u]of c){if(a<=0n||!o)break;let f=BigInt(Math.round(1.0001**(d/2)*Number(ai)));if(f<=0n)return null;if(t?f>s:f<s){if(Math.abs(Number(f)/Number(s)-1)>1e-9)return null;f=s}let _=t?Ia(a*ai*(s-f),s*f):Ia(a*(f-s),ai),S=r?o:o*(oi-i)/oi,p=S>=_,g=p?f:t?Ia(a*ai*s,a*ai+S*s):s+S*ai/a,E=t?a*(s-g)/ai:a*ai*(g-s)/(s*g);if(l+=r?E*(oi-i)/oi:E,!p){o=0n;break}o-=r?_:Ia(_*oi,oi-i),s=g,a+=BigInt(u)*(t?-1n:1n)}return{out:l,left:o,mid:t?h**2:1/h**2}}function jh(n,e,t,i){let r=n?.p;if(!r||r.note||r.variable||!br(t)||!br(i)||i>1e9||!Number.isFinite(r.fee)||r.fee<0||r.fee>=1)return null;let s=r.sides.findIndex(g=>g.mint===e);if(s<0)return null;let a=r.sides[s],o=r.sides[1-s],l=10**a.decimals,c=Math.floor(i/t*l);if(!br(c)||c>=2**64)return{reason:"size"};let h=BigInt(c),d=BigInt(a.units),u=BigInt(o.units);if(!d||!u)return null;let f=BigInt(Math.round(r.fee*1e6));if(f>=oi)return null;let _,S;if(r.curve){let g=P_(r.curve,h,s===0,f,r.feeOn===2-s);if(!g)return null;if(g.left)return{reason:"range",coveredUsd:Number(h-g.left)/l*t};({out:_,mid:S}=g)}else{if(!["Raydium AMM v4","Raydium CPMM"].includes(r.venue))return null;let g=h*(oi-f)/oi;_=u*g/(d+g),S=Number(u)/Number(d)}if(_>u)return{reason:"vault"};if(_<=0n||!br(S))return{reason:"size"};let p=100*(1-Number(_)/Number(h)/S);return!Number.isFinite(p)||p<-1e-6?null:{impact:Math.max(0,p),amount:Number(h)/l,output:Number(_)/10**o.decimals,receive:As(o.mint)}}var D_=1,U_=2,F_=3,B_=4,k_=5,z_=6,G_=7,V_=8,H_=9,W_=10,X_=11,q_=12,$_=13,Y_=14,J_=-32700,K_=-32603,Z_=-32602,j_=-32601,Q_=-32600,eg=-32021,tg=-32020,ng=-32019,ig=-32018,rg=-32017,sg=-32016,ag=-32015,og=-32014,lg=-32013,cg=-32012,ug=-32011,hg=-32010,dg=-32009,fg=-32008,pg=-32007,mg=-32006,_g=-32005,gg=-32004,Sg=-32003,xg=-32002,vg=-32001,fc=28e5,pc=2800001,yg=2800002,Qh=2800003,ed=2800004,td=2800005,mc=2800006,_c=2800007,Oa=2800008,gc=2800009,nd=2800010,id=2800011,Eg=323e4,Ag=32300001,bg=3230002,Rg=3230003,Mg=3230004,Sc=361e4,xc=3610001,rd=3610002,sd=3610003,ad=3610004,od=3610005,ld=3610006,Tg=3610007,cd=3611e3,wg=3704e3,Cg=3704001,Ng=3704002,Ig=3704003,Og=3704004,Lg=3704005,Pg=3704006,Dg=3704007,Ug=3712e3,Fg=4128e3,Bg=4128001,kg=4128002,zg=4615e3,Gg=4615001,Vg=4615002,Hg=4615003,Wg=4615004,Xg=4615005,qg=4615006,$g=4615007,Yg=4615008,Jg=4615009,Kg=4615010,Zg=4615011,jg=4615012,Qg=4615013,e0=4615014,t0=4615015,n0=4615016,i0=4615017,r0=4615018,s0=4615019,a0=4615020,o0=4615021,l0=4615022,c0=4615023,u0=4615024,h0=4615025,d0=4615026,f0=4615027,p0=4615028,m0=4615029,_0=4615030,g0=4615031,S0=4615032,x0=4615033,v0=4615034,y0=4615035,E0=4615036,A0=4615037,b0=4615038,R0=4615039,M0=4615040,T0=4615041,w0=4615042,C0=4615043,N0=4615044,I0=4615045,O0=4615046,L0=4615047,P0=4615048,D0=4615049,U0=4615050,F0=4615051,B0=4615052,k0=4615053,z0=4615054,G0=5508e3,V0=5508001,H0=5508002,W0=5508003,X0=5508004,q0=5508005,$0=5508006,Y0=5508007,J0=5508008,K0=5508009,Z0=5508010,j0=5508011,Q0=5508012,eS=5607e3,tS=5607001,nS=5607002,iS=5607003,rS=5607004,sS=5607005,aS=5607006,oS=5607007,lS=5607008,cS=5607009,uS=5607010,hS=5607011,dS=5607012,fS=5607013,pS=5607014,mS=5607015,_S=5607016,gS=5607017,SS=5607018,xS=5607019,vS=5663e3,yS=5663001,ES=5663002,AS=5663003,bS=5663004,RS=5663005,MS=5663006,TS=5663007,wS=5663008,CS=5663009,NS=5663010,IS=5663011,OS=5663012,LS=5663013,PS=5663014,DS=5663015,US=5663016,FS=5663017,BS=5663018,kS=5663019,zS=5663020,GS=5663021,VS=5663022,HS=5663023,WS=5663024,XS=5663025,qS=5663026,$S=5663027,YS=5663028,JS=5663029,KS=5663030,ZS=5663031,jS=5663032,QS=5663033,ex=5663034,tx=5663035,nx=5663036,ix=5663037,rx=5663038,sx=5663039,ax=5663040,ox=5664e3,lx=5664001,cx=705e4,ux=7050001,hx=7050002,dx=7050003,fx=7050004,px=7050005,mx=7050006,_x=7050007,gx=7050008,Sx=7050009,xx=7050010,vx=7050011,yx=7050012,Ex=7050013,Ax=7050014,bx=7050015,Rx=7050016,Mx=7050017,Tx=7050018,wx=7050019,Cx=7050020,Nx=7050021,Ix=7050022,Ox=7050023,Lx=7050024,Px=7050025,Dx=7050026,Ux=7050027,Fx=7050028,Bx=7050029,kx=7050030,zx=7050031,Gx=7050032,Vx=7050033,Hx=7050034,Wx=7050035,Xx=7050036,qx=7618e3,$x=7618001,Yx=7618002,Jx=7618003,Kx=7618004,Zx=7618005,jx=7618006,Qx=7618007,ev=7618008,tv=7618009,nv=7618010,iv=7618011,rv=7618012,ud=8078e3,vc=8078001,hd=8078002,dd=8078003,yc=8078004,Ec=8078005,Ac=8078006,sv=8078007,av=8078008,ov=8078009,lv=8078010,cv=8078011,bc=8078012,fd=8078013,pd=8078014,uv=8078015,hv=8078016,dv=8078017,fv=8078018,pv=8078019,md=8078020,_d=8078021,mv=8078022,gd=8078023,_v=8078024,gv=8078025,Sd=8078026,xd=8078027,Sv=8078028,xv=8078029,vv=8078030,yv=809e4,Ev=8090001,Av=8090002,bv=8090003,Rv=8090004,Mv=8090005,Tv=8090006,wv=8090007,Cv=8090008,Nv=8090009,Iv=8090010,Ov=8090011,Lv=8090012,Pv=81e5,Dv=8100001,Uv=8100002,Fv=8100003,Bv=819e4,kv=8190001,zv=8190002,Gv=8190003,Vv=8190004,Hv=8195e3,Wv=8195001,Xv=85e5,qv=8500001,$v=8500002,Yv=8500003,Jv=8500004,Kv=8500005,Zv=8500006,jv=8500007,Qv=89e5,ey=8900001,ty=8900002,ny=8900003,iy=8900004,ry=8900005,sy=8900006,ay=8900007,oy=9e6,ly=9000001,cy=9000002,uy=99e5,hy=9900001,dy=9900002,fy=9900003,py=9900004,my=9900005,_y=9900006;function vd(n){return Array.isArray(n)?"%5B"+n.map(vd).join("%2C%20")+"%5D":typeof n=="bigint"?`${n}n`:encodeURIComponent(String(n!=null&&Object.getPrototypeOf(n)===null?{...n}:n))}function gy([n,e]){return`${n}=${vd(e)}`}function Sy(n){let e=Object.entries(n).map(gy).join("&");return btoa(e)}var A1={[Eg]:"Account not found at address: $address",[Mg]:"Not all accounts were decoded. Encoded accounts found at addresses: $addresses.",[Rg]:"Expected decoded account at address: $address",[bg]:"Failed to decode account data at address: $address",[Ag]:"Accounts not found at addresses: $addresses",[gc]:"Unable to find a viable program address bump seed.",[yg]:"$putativeAddress is not a base58-encoded address.",[fc]:"Expected base58 encoded address to decode to a byte array of length 32. Actual length: $actualLength.",[Qh]:"The `CryptoKey` must be an `Ed25519` public key.",[id]:"$putativeOffCurveAddress is not a base58-encoded off-curve address.",[Oa]:"Invalid seeds; point must fall off the Ed25519 curve.",[ed]:"Expected given program derived address to have the following format: [Address, ProgramDerivedAddressBump].",[mc]:"A maximum of $maxSeeds seeds, including the bump seed, may be supplied when creating an address. Received: $actual.",[_c]:"The seed at index $index with length $actual exceeds the maximum length of $maxSeedLength bytes.",[td]:"Expected program derived address bump to be in the range [0, 255], got: $bump.",[nd]:"Program address cannot end with PDA marker.",[pc]:"Expected base58-encoded address string of length in the range [32, 44]. Actual length: $actualLength.",[B_]:"Expected base58-encoded blockhash string of length in the range [32, 44]. Actual length: $actualLength.",[D_]:"The network has progressed past the last block for which this transaction could have been committed.",[ud]:"Codec [$codecDescription] cannot decode empty byte arrays.",[mv]:"Enum codec cannot use lexical values [$stringValues] as discriminators. Either remove all lexical values or set `useValuesAsDiscriminators` to `false`.",[md]:"Sentinel [$hexSentinel] must not be present in encoded bytes [$hexEncodedBytes].",[Ec]:"Encoder and decoder must have the same fixed size, got [$encoderFixedSize] and [$decoderFixedSize].",[Ac]:"Encoder and decoder must have the same max size, got [$encoderMaxSize] and [$decoderMaxSize].",[yc]:"Encoder and decoder must either both be fixed-size or variable-size.",[av]:"Enum discriminator out of range. Expected a number in [$formattedValidDiscriminators], got $discriminator.",[hd]:"Expected a fixed-size codec, got a variable-size one.",[fd]:"Codec [$codecDescription] expected a positive byte length, got $bytesLength.",[dd]:"Expected a variable-size codec, got a fixed-size one.",[pv]:"Codec [$codecDescription] expected zero-value [$hexZeroValue] to have the same size as the provided fixed-size item [$expectedSize bytes].",[vc]:"Codec [$codecDescription] expected $expected bytes, got $bytesLength.",[fv]:"Expected byte array constant [$hexConstant] to be present in data [$hexData] at offset [$offset].",[ov]:"Invalid discriminated union variant. Expected one of [$variants], got $value.",[lv]:"Invalid enum variant. Expected one of [$stringValues] or a number in [$formattedNumericalValues], got $variant.",[uv]:"Invalid literal union variant. Expected one of [$variants], got $value.",[sv]:"Expected [$codecDescription] to have $expected items, got $actual.",[bc]:"Invalid value $value for base $base with alphabet $alphabet.",[Sd]:"Invalid UTF-8 byte sequence at offset $offset.",[xd]:"Invalid UTF-8 string. Found a lone surrogate at index $index.",[hv]:"Literal union discriminator out of range. Expected a number between $minRange and $maxRange, got $discriminator.",[cv]:"Codec [$codecDescription] expected number to be in the range [$min, $max], got $value.",[pd]:"Codec [$codecDescription] expected offset to be in the range [0, $bytesLength], got $offset.",[Sv]:"Codec [$codecDescription] expected sentinel [$hexSentinel] to terminate the collection, but reached the end of the byte array without it.",[_d]:"Expected sentinel [$hexSentinel] to be present in decoded bytes [$hexDecodedBytes].",[xv]:"The sentinel must not be empty.",[vv]:"Codec [$codecDescription] cannot use the [$sizeStrategy] size strategy: the item codec has a fixed size of zero and consumes no bytes.",[dv]:"Union variant out of range. Expected an index between $minRange and $maxRange, got $variant.",[gd]:"This decoder expected a byte array of exactly $expectedLength bytes, but $numExcessBytes unexpected excess bytes remained after decoding. Are you sure that you have chosen the correct decoder for this data?",[_v]:"Invalid pattern match value. The provided value does not match any of the specified patterns.",[gv]:"Invalid pattern match bytes. The provided byte array does not match any of the specified patterns.",[cd]:"No random values implementation could be found.",[X_]:"Failed to send transaction$causeMessage",[q_]:"Failed to send transactions$causeMessages",[$_]:"Failed to sign transaction$causeMessage",[Y_]:"Failed to sign transactions$causeMessages",[wv]:"Fixed-point operation `$operation` of kind `$kind` overflowed. Expected a raw bigint in [$min, $max], got $result.",[Nv]:"Fixed-point division by zero for value of kind `$kind` ($signedness, $totalBits bits).",[bv]:"`fractionalBits` ($fractionalBits) must not exceed `totalBits` ($totalBits).",[Av]:"Invalid `decimals`. Expected a non-negative integer, got $decimals.",[Ev]:"Invalid `fractionalBits`. Expected a non-negative integer, got $fractionalBits.",[Mv]:"Invalid string `$input` for fixed-point value of kind `$kind`.",[yv]:"Invalid `totalBits`. Expected a positive integer, got $totalBits.",[Tv]:"Invalid ratio $numerator/$denominator for fixed-point value of kind `$kind`. Denominator must be non-zero.",[Ov]:"Fixed-point value of kind `$kind` has a malformed `raw` field. Expected a bigint, got `$raw`.",[Cv]:"Fixed-point `$operation` operation expected $expectedKind ($expectedSignedness, $expectedTotalBits bits, $expectedScale $expectedScaleLabel); got $actualKind ($actualSignedness, $actualTotalBits bits, $actualScale $actualScaleLabel).",[Iv]:"Fixed-point operation `$operation` of kind `$kind` cannot be performed exactly; pass a rounding mode other than `strict` to allow a rounded result.",[Lv]:"Fixed-point codec of kind `$kind` requires `totalBits` to be a multiple of 8; got $totalBits.",[Rv]:"Fixed-point value of kind `$kind` is out of range for $signedness $totalBits-bit storage. Expected a raw bigint in [$min, $max], got $raw.",[Ug]:"Filesystem operation `$operation` is not supported in this environment.",[Jg]:"Instruction requires an uninitialized account",[c0]:"Instruction tries to borrow reference for an account which is already borrowed",[u0]:"Instruction left account with an outstanding borrowed reference",[o0]:"Program other than the account's owner changed the size of the account data",[Xg]:"Account data too small for instruction",[l0]:"Instruction expected an executable account",[O0]:"An account does not have enough lamports to be rent-exempt",[P0]:"Program arithmetic overflowed",[I0]:"Failed to serialize or deserialize account data",[z0]:"Builtin programs must consume compute units",[S0]:"Cross-program invocation call depth too deep",[b0]:"Computational budget exceeded",[d0]:"Custom program error: #$code",[i0]:"Instruction contains duplicate accounts",[h0]:"Instruction modifications of multiply-passed account differ",[_0]:"Executable accounts must be rent exempt",[p0]:"Instruction changed executable accounts data",[m0]:"Instruction changed the balance of an executable account",[r0]:"Instruction changed executable bit of an account",[e0]:"Instruction modified data of an account it does not own",[Qg]:"Instruction spent from the balance of an account it does not own",[Gg]:"Generic instruction error",[U0]:"Provided owner is not allowed",[C0]:"Account is immutable",[N0]:"Incorrect authority provided",[$g]:"Incorrect program id for instruction",[qg]:"Insufficient funds for instruction",[Wg]:"Invalid account data for instruction",[L0]:"Invalid account owner",[Vg]:"Invalid program argument",[f0]:"Program returned invalid error code",[Hg]:"Invalid instruction data",[A0]:"Failed to reallocate account data",[E0]:"Provided seeds do not result in a valid address",[F0]:"Accounts data allocations exceeded the maximum allowed per transaction",[B0]:"Max accounts exceeded",[k0]:"Max instruction trace length exceeded",[y0]:"Length of the seed is too long for address generation",[x0]:"An account required by the instruction is missing",[Yg]:"Missing required signature for instruction",[jg]:"Instruction illegally modified the program id of an account",[a0]:"Insufficient account keys for instruction",[R0]:"Cross-program invocation with unauthorized signer or writable account",[M0]:"Failed to create program execution environment",[w0]:"Program failed to compile",[T0]:"Program failed to complete",[n0]:"Instruction modified data of a read-only account",[t0]:"Instruction changed the balance of a read-only account",[v0]:"Cross-program invocation reentrancy not allowed for this instruction",[s0]:"Instruction modified rent epoch of an account",[Zg]:"Sum of account balances before and after instruction do not match",[Kg]:"Instruction requires an initialized account",[zg]:"The instruction failed with the error: $errorName",[g0]:"Unsupported program id",[D0]:"Unsupported sysvar",[my]:"Invalid instruction plan kind: $kind.",[Yx]:"The provided instruction plan is empty.",[Zx]:"No failed transaction plan result was found in the provided transaction plan result.",[Kx]:"This transaction plan executor does not support non-divisible sequential plans. To support them, you may create your own executor such that multi-transaction atomicity is preserved \u2014 e.g. by targetting RPCs that support transaction bundles.",[Jx]:"The provided transaction plan failed to execute. See the `transactionPlanResult` attribute for more details. Note that the `cause` property is deprecated, and a future version will not set it.",[iv]:"The configured maximum of $maxInstructions instructions per transaction is invalid. It must be a positive integer no greater than the transaction format limit of $transactionInstructionLimit instructions per transaction. Provide a `maxInstructionsPerTransaction` (on the transaction planner) or `maxInstructions` (on the message packer) value between 1 and $transactionInstructionLimit.",[nv]:"Planning this transaction message would require $numInstructions instructions, which exceeds the configured maximum of $maxInstructions instructions per transaction. This limit is configurable, and intended to leave headroom for inner instructions which are included in the maximum instruction limit for transactions. Increase `maxInstructionsPerTransaction` on the transaction planner (or `maxInstructions` on the message packer) to allow more instructions per transaction.",[qx]:"The provided message has insufficient capacity to accommodate the next instruction(s) in this plan. Expected at least $numBytesRequired free byte(s), got $numFreeBytes byte(s).",[_y]:"Invalid transaction plan kind: $kind.",[$x]:"No more instructions to pack; the message packer has completed the instruction plan.",[rv]:"The message packer rejected the provided transaction message: $reason.",[jx]:"Unexpected instruction plan. Expected $expectedKind plan, got $actualKind plan.",[Qx]:"Unexpected transaction plan. Expected $expectedKind plan, got $actualKind plan.",[ev]:"Unexpected transaction plan result. Expected $expectedKind plan, got $actualKind plan.",[tv]:"Expected a successful transaction plan result. I.e. there is at least one failed or cancelled transaction in the plan.",[Fg]:"The instruction does not have any accounts.",[Bg]:"The instruction does not have any data.",[kg]:"Expected instruction to have progress address $expectedProgramAddress, got $actualProgramAddress.",[k_]:"Expected base58 encoded blockhash to decode to a byte array of length 32. Actual length: $actualLength.",[U_]:"The nonce `$expectedNonceValue` is no longer valid. It has advanced to `$actualNonceValue`",[dy]:"Invariant violation: Found no abortable iterable cache entry for key `$cacheKey`. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",[py]:"Invariant violation: This data publisher does not publish to the channel named `$channelName`. Supported channels include $supportedChannelNames.",[hy]:"Invariant violation: WebSocket message iterator state is corrupt; iterated without first resolving existing message promise. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",[uy]:"Invariant violation: WebSocket message iterator is missing state storage. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",[fy]:"Invariant violation: Switch statement non-exhaustive. Received unexpected value `$unexpectedValue`. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",[K_]:"JSON-RPC error: Internal JSON-RPC error ($__serverMessage)",[Z_]:"JSON-RPC error: Invalid method parameter(s) ($__serverMessage)",[Q_]:"JSON-RPC error: The JSON sent is not a valid `Request` object ($__serverMessage)",[j_]:"JSON-RPC error: The method does not exist / is not available ($__serverMessage)",[J_]:"JSON-RPC error: An error occurred on the server while parsing the JSON text ($__serverMessage)",[cg]:"$__serverMessage",[vg]:"$__serverMessage",[gg]:"$__serverMessage",[og]:"$__serverMessage",[rg]:"Epoch rewards period still active at slot $slot",[tg]:"$__serverMessage",[hg]:"$__serverMessage",[dg]:"$__serverMessage",[ng]:"Failed to query long-term storage; please try again",[sg]:"Minimum context slot has not been reached",[_g]:"Node is unhealthy; behind by $numSlotsBehind slots",[eg]:"No slot history",[fg]:"No snapshot",[xg]:"Transaction simulation failed",[ig]:"Rewards cannot be found because slot $slot is not the epoch boundary. This may be due to gap in the queried node's local ledger or long-term storage",[pg]:"$__serverMessage",[ug]:"Transaction history is not available from this node",[mg]:"$__serverMessage",[lg]:"Transaction signature length mismatch",[Sg]:"Transaction signature verification failure",[ag]:"$__serverMessage",[Lg]:"The grind regex `/$source/` contains the character `$character`, which is not in the base58 alphabet and can never match a Solana address.",[wg]:"Key pair bytes must be of length 64, got $byteLength.",[Cg]:"Expected private key bytes with length 32. Actual length: $actualLength.",[Ng]:"Expected base58-encoded signature to decode to a byte array of length 64. Actual length: $actualLength.",[Og]:"The provided private key does not match the provided public key.",[Ig]:"Expected base58-encoded signature string of length in the range [64, 88]. Actual length: $actualLength.",[Dg]:"Signatures can only be verified using an extractable public key. The bytes of the public key must be readable. If you imported the public key yourself, set `extractable` to `true`.",[Pg]:"Writing a key pair to disk is not supported in this environment.",[z_]:"Lamports value must be in the range [0, 2e64-1]",[G_]:"`$value` cannot be parsed as a `BigInt`",[W_]:"$message",[V_]:"`$value` cannot be parsed as a `Number`",[F_]:"No nonce account could be found at address `$nonceAccountAddress`",[iS]:"Expected base58 encoded application domain to decode to a byte array of length 32. Actual length: $actualLength.",[fS]:"Attempted to sign an offchain message with an address that is not a signer for it",[nS]:"Expected base58-encoded application domain string of length in the range [32, 44]. Actual length: $actualLength.",[SS]:"The content of the offchain message does not match the content that was expected. Expected content with a byte-length of $expectedBytes; got content with a byte-length of $actualBytes. The signer may have signed different data than was requested; do not trust its signature.",[dS]:"The signer addresses in this offchain message envelope do not match the list of required signers in the message preamble. These unexpected signers were present in the envelope: `[$unexpectedSigners]`. These required signers were missing from the envelope `[$missingSigners]`.",[eS]:"The message body provided has a byte-length of $actualBytes. The maximum allowable byte-length is $maxBytes",[oS]:"Expected message format $expectedMessageFormat, got $actualMessageFormat",[lS]:"The message length specified in the message preamble is $specifiedLength bytes. The actual length of the message is $actualLength bytes.",[cS]:"Offchain message content must be non-empty",[sS]:"Offchain message must specify the address of at least one required signer",[uS]:"Offchain message envelope must reserve space for at least one signature",[rS]:"The offchain message preamble specifies $numRequiredSignatures required signature(s), got $signaturesLength.",[xS]:"The offchain message lists different required signatories than was expected. Expected [$expectedAddresses]. Got [$actualAddresses]. The signer may have signed different data than was requested; do not trust its signature.",[mS]:"The signatories of this offchain message must be listed in lexicographical order",[_S]:"An address must be listed no more than once among the signatories of an offchain message",[hS]:"Offchain message is missing signatures for addresses: $addresses.",[gS]:"Offchain message signature verification failed. Signature mismatch for required signatories [$signatoriesWithInvalidSignatures]. Missing signatures for signatories [$signatoriesWithMissingSignatures]",[tS]:"The message body provided contains characters whose codes fall outside the allowed range. In order to ensure clear-signing compatiblity with hardware wallets, the message may only contain line feeds and characters in the range [\\x20-\\x7e].",[pS]:"Expected offchain message version $expectedVersion. Got $actualVersion.",[aS]:"This version of Kit does not support decoding offchain messages with version $unsupportedVersion. The current max supported version is 0.",[Zv]:"The provided account could not be identified as an account from the $programName program.",[$v]:"The provided instruction could not be identified as an instruction from the $programName program.",[Xv]:"The provided instruction is missing some accounts. Expected at least $expectedAccountMetas account(s), got $actualAccountMetas.",[Jv]:"Expected resolved instruction input '$inputName' to be non-null.",[jv]:"Expected resolved instruction input '$inputName' to be a `TransactionSigner` because the instruction requires this account to sign the transaction. If its signature is provided by other means, use `createNoopSigner()` from `@solana/signers` to satisfy this requirement.",[Yv]:"Expected resolved instruction input '$inputName' to be of type `$expectedType`.",[Kv]:"Unrecognized account type '$accountType' for the $programName program.",[qv]:"Unrecognized instruction type '$instructionType' for the $programName program.",[Bv]:"The notification name must end in 'Notifications' and the API must supply a subscription plan creator function for the notification '$notificationName'.",[zv]:"WebSocket was closed before payload could be added to the send buffer",[Gv]:"WebSocket connection closed",[Vv]:"WebSocket failed to connect",[kv]:"Failed to obtain a subscription id from the server",[Fv]:"Could not find an API plan for RPC method: `$method`",[Pv]:"The $argumentLabel argument to the `$methodName` RPC method$optionalPathLabel was `$value`. This number is unsafe for use with the Solana JSON-RPC because it exceeds `Number.MAX_SAFE_INTEGER`.",[Uv]:"HTTP error ($statusCode): $message",[Dv]:"HTTP header(s) forbidden: $headers. Learn more at https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_header_name.",[G0]:"Multiple distinct signers were identified for address `$address`. Please ensure that you are using the same signer instance for each address.",[V0]:"The provided value does not implement the `KeyPairSigner` interface",[W0]:"The provided value does not implement the `MessageModifyingSigner` interface",[X0]:"The provided value does not implement the `MessagePartialSigner` interface",[H0]:"The provided value does not implement any of the `MessageSigner` interfaces",[$0]:"The provided value does not implement the `TransactionModifyingSigner` interface",[Y0]:"The provided value does not implement the `TransactionPartialSigner` interface",[J0]:"The provided value does not implement the `TransactionSendingSigner` interface",[q0]:"The provided value does not implement any of the `TransactionSigner` interfaces",[K0]:"More than one `TransactionSendingSigner` was identified.",[Z0]:"No `TransactionSendingSigner` was identified. Please provide a valid `TransactionWithSingleSendingSigner` transaction.",[Q0]:"The wallet account $address cannot be used to create a transaction signer because it does not implement either the `solana:signTransaction` or `solana:signAndSendTransaction` feature. At least one of these features is required. The account supports the following features: $supportedFeatures.",[j0]:"Wallet account signers do not support signing multiple messages/transactions in a single operation",[Hv]:"This `ReactiveStreamStore` does not support retry. Use `createReactiveStoreFromDataPublisherFactory` to construct a retryable store.",[Wv]:"The stream store closed in an error state but did not report an error.",[Tg]:"Cannot export a non-extractable key.",[xc]:"No digest implementation could be found.",[Sc]:"Cryptographic operations are only allowed in secure browser contexts. Read more here: https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts.",[rd]:`This runtime does not support the generation of Ed25519 key pairs.

Install @solana/webcrypto-ed25519-polyfill and call its \`install\` function before generating keys in environments that do not support Ed25519.

For a list of runtimes that currently support Ed25519 operations, visit https://github.com/WICG/webcrypto-secure-curves/issues/20.`,[sd]:"No key export implementation could be found.",[ad]:"No key generation implementation could be found.",[od]:"No signing implementation could be found.",[ld]:"No signature verification implementation could be found.",[H_]:"Timestamp value must be in the range [-(2n ** 63n), (2n ** 63n) - 1]. `$value` given",[Rx]:"Transaction processing left an account with an outstanding borrowed reference",[ux]:"Account in use",[hx]:"Account loaded twice",[dx]:"Attempt to debit an account but found no record of a prior credit.",[Ox]:"Transaction loads an address table account that doesn't exist",[_x]:"This transaction has already been processed",[gx]:"Blockhash not found",[Sx]:"Loader call chain is too deep",[bx]:"Transactions are currently disabled due to cluster maintenance",[kx]:"Transaction contains a duplicate instruction ($index) that is not allowed",[px]:"Insufficient funds for fee",[zx]:"Transaction results in an account ($accountIndex) with insufficient funds for rent",[mx]:"This account may not be used to pay transaction fees",[vx]:"Transaction contains an invalid account reference",[Px]:"Transaction loads an address table account with invalid data",[Dx]:"Transaction address table lookup uses an invalid index",[Lx]:"Transaction loads an address table account with an invalid owner",[Vx]:"LoadedAccountsDataSizeLimit set for transaction must be greater than 0.",[Ex]:"This program may not be used for executing instructions",[Ux]:"Transaction leaves an account with a lower balance than rent-exempt minimum",[wx]:"Transaction loads a writable account that cannot be written",[Gx]:"Transaction exceeded max loaded accounts data size cap",[xx]:"Transaction requires a fee but has no signature present",[fx]:"Attempt to load a program that does not exist",[Wx]:"Execution of the program referenced by account at index $accountIndex is temporarily restricted.",[Hx]:"ResanitizationNeeded",[Ax]:"Transaction failed to sanitize accounts offsets correctly",[yx]:"Transaction did not pass signature verification",[Ix]:"Transaction locked too many accounts",[Xx]:"Sum of account balances before and after transaction do not match",[cx]:"The transaction failed with the error `$errorName`",[Tx]:"Transaction version is unsupported",[Nx]:"Transaction would exceed account data limit within the block",[Bx]:"Transaction would exceed total account data limit",[Cx]:"Transaction would exceed max account limit within the block",[Mx]:"Transaction would exceed max Block Cost Limit",[Fx]:"Transaction would exceed max Vote Cost Limit",[DS]:"Attempted to sign a transaction with an address that is not a signer for it",[NS]:"Transaction is missing an address at index: $index.",[US]:"Transaction has no expected signers therefore it cannot be encoded",[sx]:"Transaction compute unit limit must be an integer in the range [0, $maxComputeUnitLimit]. `$computeUnitLimit` given",[zS]:"Transaction size $transactionSize exceeds limit of $transactionSizeLimit bytes",[ES]:"Transaction does not have a blockhash lifetime",[AS]:"Transaction is not a durable nonce transaction",[RS]:"Contents of these address lookup tables unknown: $lookupTableAddresses",[MS]:"Lookup of address at index $highestRequestedIndex failed for lookup table `$lookupTableAddress`. Highest known index is $highestKnownIndex. The lookup table may have been extended since its contents were retrieved",[wS]:"No fee payer set in CompiledTransaction",[TS]:"Could not find program address at index $index",[BS]:"Failed to estimate the compute unit consumption for this transaction message. This is likely because simulating the transaction failed. Inspect the `cause` property of this error to learn more",[nx]:"Failed to estimate the loaded accounts data size for this transaction message. The RPC did not return a `loadedAccountsDataSize` value from simulation. This value is required for version 1 transactions",[kS]:"Transaction failed when it was simulated in order to estimate the compute unit consumption. The compute unit estimate provided is for a transaction that failed when simulated and may not be representative of the compute units this transaction would consume if successful. Inspect the `cause` property of this error to learn more",[ix]:"Transaction failed when it was simulated in order to estimate its resource limits. The resource limit estimates provided are for a transaction that failed when simulated and may not be representative of the resources this transaction would consume if successful. Inspect the `cause` property of this error to learn more",[IS]:"Transaction is missing a fee payer.",[OS]:"Could not determine this transaction's signature. Make sure that the transaction has been signed by its fee payer.",[PS]:"Transaction first instruction is not advance nonce account instruction.",[LS]:"Transaction with no instructions cannot be durable nonce transaction.",[vS]:"This transaction includes an address (`$programAddress`) which is both invoked and set as the fee payer. Program addresses may not pay fees",[yS]:"This transaction includes an address (`$programAddress`) which is both invoked and marked writable. Program addresses may not be writable",[FS]:"The transaction message expected the transaction to have $numRequiredSignatures signatures, got $signaturesLength.",[CS]:"Transaction is missing signatures for addresses: $addresses.",[bS]:"Transaction version must be in the range [0, 127]. `$actualVersion` given",[GS]:"This version of Kit does not support decoding transactions with version $unsupportedVersion. The current max supported version is 1.",[VS]:"The transaction has a durable nonce lifetime (with nonce `$nonce`), but the nonce account address is in a lookup table. The lifetime constraint cannot be constructed without fetching the lookup tables for the transaction.",[YS]:"Invalid transaction config mask: $mask. Bits 0 and 1 must match (both set or both unset)",[HS]:"Transaction message bytes are malformed: $messageBytes",[WS]:"Transaction message bytes are empty, so the transaction cannot be encoded",[XS]:"Transaction bytes are empty, so no transaction can be decoded",[qS]:"Transaction version 0 must be encoded with signatures first. This transaction was encoded with first byte $firstByte, which is expected to be a signature count for v0 transactions.",[$S]:"The provided transaction bytes expect that there should be $numExpectedSignatures signatures, but the bytes are not long enough to contain a transaction message with this many signatures. The provided bytes are $transactionBytesLength bytes long.",[ax]:"Transaction heap size must be an integer multiple of $multipleOf bytes in the range [$minHeapSize, $maxHeapSize]. `$heapSize` given",[JS]:"The transaction has a durable nonce lifetime, but the nonce account index is invalid. Expected a nonce account index less than $numberOfStaticAccounts, got $nonceAccountIndex.",[KS]:"The transaction config value for $configName has the incorrect kind. Expected $expectedKind, got $actualKind.",[ZS]:"The transaction does not have the same number of instruction headers and instruction payloads. Got $numInstructionHeaders instruction headers, and $numInstructionPayloads instruction payloads.",[jS]:"Transaction has $actualCount unique signer addresses but the maximum allowed is $maxAllowed",[QS]:"Transaction has $actualCount unique account addresses but the maximum allowed is $maxAllowed",[ex]:"Transaction has $actualCount instructions but the maximum allowed is $maxAllowed",[tx]:"The instruction at index $instructionIndex has $actualCount account references but the maximum allowed is $maxAllowed",[rx]:"Could not find an account address at index $index while decompiling an instruction",[ox]:"`getTransaction` responses fetched with `encoding: 'jsonParsed'` cannot be decoded. Re-fetch the transaction with `encoding: 'base64'`, `'base58'`, or `'json'`",[lx]:"Could not recognize the shape of this `getTransaction` response. Expected a response fetched with `encoding: 'base64'`, `'base58'`, or `'json'`",[ly]:"`$hookName` requires the following capabilities to be installed on the client: [$capabilities]. $providerHint",[oy]:"`$hookName` was called outside of a `ClientProvider`. Mount a `<ClientProvider client={client}>` in the ancestor tree.",[cy]:"The subscription closed in an error state but did not report an error.",[Qv]:"Cannot $operation: no wallet connected",[ey]:"No signing wallet connected (status: $status)",[ty]:"Connected wallet does not support signing",[ny]:'Account $address is not available in wallet "$walletName"',[ay]:'Wallet "$walletName" supports version $actualVersion of `$featureName`, but version $requiredVersion or newer is required',[iy]:'Wallet "$walletName" did not return a valid signature of the requested message for account $address',[sy]:'Wallet "$walletName" returned $actual outputs from `$featureName`, but $expected were requested',[ry]:'Wallet "$walletName" returned an invalid sign-in output for account $address'};function xy(n,e={}){{let t=`Solana error #${n}; Decode this error by running \`npx @solana/errors decode -- ${n}`;return Object.keys(e).length&&(t+=` '${Sy(e)}'`),`${t}\``}}function yd(n,e){return n instanceof Error&&n.name==="SolanaError"?e!==void 0?n.context.__code===e:!0:!1}var Bt=class extends Error{cause=this.cause;context;constructor(...[n,e]){let t,i;e&&Object.entries(Object.getOwnPropertyDescriptors(e)).forEach(([s,a])=>{s==="cause"?i={cause:a.value}:(t===void 0&&(t={__code:n}),Object.defineProperty(t,s,a))});let r=xy(n,t);super(r,i),this.context=Object.freeze(t===void 0?{__code:n}:t),this.name="SolanaError"}};function vy(n,e){if(n.length>=e)return n;let t=new Uint8Array(e).fill(0);return t.set(n),t}var yy=(n,e)=>vy(n.length<=e?n:n.slice(0,e),e);function Ey(n,e){return"fixedSize"in e?e.fixedSize:e.getSizeFromValue(n)}function La(n){return Object.freeze({...n,encode:e=>{let t=new Uint8Array(Ey(e,n));return n.write(e,t,0),t}})}function Rc(n){return Object.freeze({...n,decode:(e,t=0)=>n.read(e,t)[0]})}function Ti(n){return"fixedSize"in n&&typeof n.fixedSize=="number"}function Ay(n){return!Ti(n)}function Mc(n,e){if(Ti(n)!==Ti(e))throw new Bt(yc);if(Ti(n)&&Ti(e)&&n.fixedSize!==e.fixedSize)throw new Bt(Ec,{decoderFixedSize:e.fixedSize,encoderFixedSize:n.fixedSize});if(!Ti(n)&&!Ti(e)&&n.maxSize!==e.maxSize)throw new Bt(Ac,{decoderMaxSize:e.maxSize,encoderMaxSize:n.maxSize});return{...e,...n,decode:e.decode,encode:n.encode,read:e.read,write:n.write}}function by(n,e,t,i=0){let r=t.length-i;if(r<e)throw new Bt(vc,{bytesLength:r,codecDescription:n,expected:e})}function Ed(n,e){return La({fixedSize:e,write:(t,i,r)=>{let s=n.encode(t),a=s.length>e?s.slice(0,e):s;return i.set(a,r),r+e}})}function Ad(n,e){return Rc({fixedSize:e,read:(t,i)=>{by("fixCodecSize",e,t,i),(i>0||t.length>e)&&(t=t.slice(i,i+e)),Ti(n)&&(t=yy(t,n.fixedSize));let[r]=n.read(t,0);return[r,i+e]}})}function bd(n,e){return La({...Ay(n)?{...n,getSizeFromValue:t=>n.getSizeFromValue(e(t))}:n,write:(t,i,r)=>n.write(e(t),i,r)})}function Ry(n,e,t=e){if(!e.match(new RegExp(`^[${n}]*$`)))throw new Bt(bc,{alphabet:n,base:n.length,value:t})}var My=n=>La({getSizeFromValue:e=>{let[t,i]=Rd(e,n[0]);if(!i)return e.length;let r=Md(i,n);return t.length+Math.ceil(r.toString(16).length/2)},write(e,t,i){if(Ry(n,e),e==="")return i;let[r,s]=Rd(e,n[0]);if(!s)return t.set(new Uint8Array(r.length).fill(0),i),i+r.length;let a=Md(s,n),o=[];for(;a>0n;)o.unshift(Number(a%256n)),a/=256n;let l=[...Array(r.length).fill(0),...o];return t.set(l,i),i+l.length}}),Ty=n=>Rc({read(e,t){let i=t===0||t<=-e.byteLength?e:e.slice(t);if(i.length===0)return["",e.length];let r=i.findIndex(l=>l!==0);r=r===-1?i.length:r;let s=n[0].repeat(r);if(r===i.length)return[s,e.length];let a=i.slice(r).reduce((l,c)=>l*256n+BigInt(c),0n),o=wy(a,n);return[s+o,e.length]}});function Rd(n,e){let[t,i]=n.split(new RegExp(`((?!${e}).*)`));return[t,i]}function Md(n,e){let t=BigInt(e.length),i=0n;for(let r of n)i*=t,i+=BigInt(e.indexOf(r));return i}function wy(n,e){let t=BigInt(e.length),i=[];for(;n>0n;)i.unshift(e[Number(n%t)]),n/=t;return i.join("")}var Td="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",wd=()=>My(Td),Cd=()=>Ty(Td);var N1=globalThis.TextDecoder,I1=globalThis.TextEncoder;function Cy(){if(!globalThis.isSecureContext)throw new Bt(Sc)}function Nd(){if(Cy(),typeof globalThis.crypto>"u"||typeof globalThis.crypto.subtle?.digest!="function")throw new Bt(xc)}var Tc,wc;function Pd(){return Tc||(Tc=wd()),Tc}function Ny(){return wc||(wc=Cd()),wc}function Iy(n){if(n.length<32||n.length>44)throw new Bt(pc,{actualLength:n.length});let i=Pd().encode(n).byteLength;if(i!==32)throw new Bt(fc,{actualLength:i})}function Oy(n){return Iy(n),n}function Ly(){return bd(Ed(Pd(),32),n=>Oy(typeof n=="string"?n:n.address))}function Py(){return Ad(Ny(),32)}function Dy(){return Mc(Ly(),Py())}var Uy=37095705934669439343138083508754565189542113879843219016388785533085940283555n,$t=57896044618658097711785492504343953926634992332820282019728792003956564819949n,Id=19681161376707505956807079304988542015446066515923890162744021073123829784752n;function Sn(n){let e=n%$t;return e>=0n?e:$t+e}function zn(n,e){let t=n;for(;e-- >0n;)t*=t,t%=$t;return t}function Fy(n){let t=n*n%$t*n%$t,i=zn(t,2n)*t%$t,r=zn(i,1n)*n%$t,s=zn(r,5n)*r%$t,a=zn(s,10n)*s%$t,o=zn(a,20n)*a%$t,l=zn(o,40n)*o%$t,c=zn(l,80n)*l%$t,h=zn(c,80n)*l%$t,d=zn(h,10n)*s%$t;return zn(d,2n)*n%$t}function By(n,e){let t=Sn(e*e*e),i=Sn(t*t*e),r=Fy(n*i),s=Sn(n*t*r),a=Sn(e*s*s),o=s,l=Sn(s*Id),c=a===n,h=a===Sn(-n),d=a===Sn(-n*Id);return c&&(s=o),(h||d)&&(s=l),(Sn(s)&1n)===1n&&(s=Sn(-s)),!c&&!h?null:s}function ky(n,e){let t=Sn(n*n),i=Sn(t-1n),r=Sn(Uy*t+1n),s=By(i,r);if(s===null)return!1;let a=(e&128)!==0;return!(s===0n&&a)}function zy(n){let e=n.toString(16);return e.length===1?`0${e}`:e}function Gy(n){let t=`0x${n.reduce((i,r,s)=>`${zy(s===31?r&-129:r)}${i}`,"")}`;return BigInt(t)}function Vy(n){if(n.byteLength!==32)return!1;let e=Gy(n);return ky(e,n[31])}var Od=32,Ld=16,Hy=[80,114,111,103,114,97,109,68,101,114,105,118,101,100,65,100,100,114,101,115,115];async function Wy({programAddress:n,seeds:e}){if(Nd(),e.length>Ld)throw new Bt(mc,{actual:e.length,maxSeeds:Ld});let t,i=e.reduce((l,c,h)=>{let d=typeof c=="string"?(t||=new TextEncoder).encode(c):c;if(d.byteLength>Od)throw new Bt(_c,{actual:d.byteLength,index:h,maxSeedLength:Od});return l.push(...d),l},[]),r=Dy(),s=r.encode(n),a=await crypto.subtle.digest("SHA-256",new Uint8Array([...i,...s,...Hy])),o=new Uint8Array(a);if(Vy(o))throw new Bt(Oa);return r.decode(o)}async function Dd({programAddress:n,seeds:e}){let t=255;for(;t>0;)try{return[await Wy({programAddress:n,seeds:[...e,new Uint8Array([t])]}),t]}catch(i){if(yd(i,Oa))t--;else throw i}throw new Bt(gc)}var Pa="whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc",Mr="CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK",Ud="CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C",Fd="675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",kd="pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA",Bd="TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",Xy="TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",rt=n=>{if(!n)throw Error("Unsupported account")};function bs(n,e,t=11e3){rt(n?.owner===e&&n.executable===!1&&n.data?.[1]==="base64"&&n.space<=t);let i=Uint8Array.from(atob(n.data[0]),o=>o.charCodeAt(0));rt(i.length===n.space);let r=new DataView(i.buffer),s=o=>r.getBigUint64(o,!0),a=o=>s(o)+(s(o+8)<<64n);return{bytes:i,len:i.length,kind:Yh.encode(i.subarray(0,8)),u8:o=>r.getUint8(o),u16:o=>r.getUint16(o,!0),u32:o=>r.getUint32(o,!0),i32:o=>r.getInt32(o,!0),u64:s,u128:a,i128:o=>BigInt.asIntN(128,a(o)),key:o=>(rt(o+32<=i.length),Zi.encode(i.subarray(o,o+32)))}}function Cc(n,e){let t=e?.owner;rt([Pa,Mr,Ud,Fd,kd].includes(t));let i=bs(e,t,1544),r,s,a={};t===Mr?(rt(i.len===1544&&i.kind==="f7ede3f5d7c3de46"),r=[73,105],s=[137,169],a={venue:"Raydium CLMM",config:i.key(9),spacing:i.u16(235),count:60,liquidity:i.u128(237),root:i.u128(253),tick:i.i32(269),paused:!!(i.u8(389)&16),opens:i.u64(1080),dynamic:i.bytes.slice(1096,1130).some(Boolean),feeOn:i.u8(390),customFee:i.u8(390)>2,owed:[i.u64(309)+i.u64(1064),i.u64(317)+i.u64(1072)]}):t===Pa?(rt(i.len===653&&i.kind==="3f95d10ce1806309"),r=[101,181],s=[133,213],a={venue:"Orca Whirlpool",spacing:i.u16(41),count:88,fee:i.u16(45)/1e6,dynamic:i.u16(43)!==i.u16(41),liquidity:i.u128(49),root:i.u128(65),tick:i.i32(81),owed:[i.u64(85),i.u64(93)]}):t===Fd?(rt(i.len===752&&[1n,6n].includes(i.u64(0))),r=[400,432],s=[336,368],a={venue:"Raydium AMM v4",fee:Number(i.u64(176))/Number(i.u64(184)),owed:[i.u64(192),i.u64(200)],customFee:i.u64(0)!==6n}):t===Ud?(rt(i.len===637&&i.kind==="f7ede3f5d7c3de46"),r=[168,200],s=[72,104],a={venue:"Raydium CPMM",config:i.key(8),paused:!!(i.u8(329)&4),opens:i.u64(373),feeOn:i.u8(390),customFee:i.u8(390)>2,owed:[i.u64(341)+i.u64(357)+i.u64(397),i.u64(349)+i.u64(365)+i.u64(405)]}):(rt(i.len>=211&&i.len<=1024&&i.kind==="f19a6d0411b16dbc"),r=[43,75],s=[139,171],a={venue:"PumpSwap",dynamic:!0});let o=r.map(i.key),l=s.map(i.key);return rt(new Set([n,...o,...l]).size===5),a.count&&rt(a.spacing>0&&Math.abs(a.tick)<=443636&&a.root>0n),{id:n,program:t,mints:o,vaults:l,...a}}async function zd(n){if(!n.count)return null;let e=n.count*n.spacing,t=Math.floor(n.tick/e)*e,i=new Uint8Array(4);new DataView(i.buffer).setInt32(0,t,!1);let r=["tick_array",Zi.decode(n.id),n.program===Pa?String(t):i],[s]=await Dd({programAddress:n.program,seeds:r});return{address:s,start:t}}function qy(n,e,t){let{spacing:i,tick:r,count:s,program:a,id:o}=n,l=bs(t,a),c=a===Mr,h=l.kind==="11d8f68ee1c7da38",d=l.i32(c?40:8);rt(d===e.start&&d<=r&&r<d+s*i),rt(c?l.kind==="c09b55cd31f9812a"&&l.len===10240&&l.key(8)===o:h?l.key(12)===o:l.kind==="4561bdbe6e0742bb"&&l.len===9988&&l.key(9956)===o);let u=[],f=c?44:h?60:12;for(let _=0;_<s;_++){let S=d+_*i;if(c)rt(l.u64(f+124)===0n&&l.u64(f+132)===0n),l.u128(f+20)>0n&&(rt(l.i32(f)===S),u.push([S,l.i128(f+4).toString()])),f+=168;else{let p=l.u8(f);rt(p<=1),p&&u.push([S,l.i128(f+1).toString()]),f+=p||!h?113:1}}return rt(f<=l.len),{low:Math.max(-443636,d),high:Math.min(443636,d+s*i),changes:u}}function $y(n,e){if(!n.config)return n.fee;let t=bs(e.get(n.config),n.program,512);return rt(t.kind==="daf42168cbcb2b6f"),n.program===Mr&&rt(t.u16(51)===n.spacing),(n.program===Mr?t.u32(47):Number(t.u64(12)))/1e6}function Gd(n,e,t,i){let r=!1,s=n.mints.map((h,d)=>{let u=e.get(h),f=e.get(n.vaults[d]);rt([Bd,Xy].includes(u?.owner)&&u.owner===f?.owner);let _=bs(u,u.owner),S=bs(f,u.owner);rt(_.u8(45)===1&&_.u8(44)<=18&&S.u8(108)===1&&S.key(0)===h),u.owner===Bd?rt(_.len===82&&S.len===165):(rt((_.len===82||_.u8(165)===1)&&(S.len===165||S.u8(165)===2)),r=!0),[Pa,Mr,kd].includes(n.program)&&rt(S.key(32)===n.id);let p=S.u64(64)-(n.owed?.[d]??0n);return rt(p>=0n),{mint:h,vault:n.vaults[d],decimals:_.u8(44),units:p.toString()}}),a=null;try{let h=$y(n,e);Number.isFinite(h)&&h>=0&&h<1&&(a=h)}catch{}let l=!!(n.paused||n.opens>BigInt(i)||n.liquidity===0n||s.some(h=>h.units==="0"))?"inactive":n.dynamic?"variable":r?"extensions":n.customFee?"special":a===null?"fee":null,c={id:n.id,venue:n.venue,sides:s,fee:a,feeOn:n.feeOn??0,variable:!!(n.dynamic||n.customFee),note:l};if(n.count&&!l)try{let h=qy(n,t,e.get(t.address));c.curve={...h,tick:n.tick,root:n.root.toString(),liquidity:n.liquidity.toString()}}catch{c.note="ticks"}return c}var Vd="SysvarC1ock11111111111111111111111111111111",Tr=["https://api.mainnet-beta.solana.com","https://solana-rpc.publicnode.com"];async function Wd(n,e,t,i){let r=[];for(let s of i)try{let a=[n,{encoding:"base64",commitment:"confirmed",minContextSlot:e,dataSlice:{offset:0,length:e?11e3:1544}}],o=await t(s,{method:"POST",redirect:"manual",signal:AbortSignal.timeout(s===Tr[1]?9500:3e3),headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"getMultipleAccounts",params:a})});if(!o.ok){r.push(o.status);continue}let{result:l,error:c}=await o.json(),h=l?.context?.slot;if(c||!Number.isSafeInteger(h)||h<(e??1)||!Array.isArray(l.value)||l.value.length!==n.length){r.push("data");continue}return{slot:h,endpoint:s,accounts:new Map(n.map((d,u)=>[d,l.value[u]]))}}catch(a){r.push(a.name==="TimeoutError"?"timeout":"network")}throw Object.assign(Error("No current snapshot"),{reason:r.join("-")})}async function Yy(n){try{let e=await n("https://api.exchange.coinbase.com/products/SOL-USD/ticker",{redirect:"manual",signal:AbortSignal.timeout(3500)});if(e.ok){let t=await e.json(),i=Number(t.price),r=Date.parse(t.time);if(Number.isFinite(i)&&i>0&&Math.abs(r-Date.now())<9e4)return{price:i,time:r}}}catch{}return null}async function Hd(n,e,t,i){let r=[...new Set([Vd,...n.flatMap(({p:d,ref:u})=>[d.id,...d.vaults,...d.mints,d.config,u?.address].filter(Boolean))])],{accounts:s,slot:a}=await Wd(r,e.slot,t,i),o=Uint8Array.from(atob(s.get(Vd).data[0]),d=>d.charCodeAt(0)),l=new DataView(o.buffer),c=Number(l.getBigInt64(32,!0))*1e3;if(o.length!==40||Number(l.getBigUint64(0,!0))!==a||Math.abs(Date.now()-c)>6e4)throw Object.assign(Error("Stale slot"),{reason:"stale"});let h=[];for(let{p:d,ref:u}of n)try{let f=Cc(d.id,s.get(d.id));if(f.program!==d.program||f.config!==d.config||f.spacing!==d.spacing||f.mints.some((_,S)=>_!==d.mints[S]||f.vaults[S]!==d.vaults[S]))continue;h.push({...Gd(f,s,u,c/1e3),slot:a,at:c})}catch{}return{at:c,slot:a,pools:h}}async function Jy(n,e,t){if(e.endpoint===Tr[0])try{return await Hd(n,e,t,[Tr[0]])}catch{}let i=await Promise.allSettled(n.map(s=>Hd([s],e,t,[Tr[1]]))),r=i.filter(s=>s.status==="fulfilled").map(s=>s.value);if(!r.length)throw i[0].reason;return{at:Math.min(...r.map(s=>s.at)),slot:Math.min(...r.map(s=>s.slot)),pools:r.flatMap(s=>s.pools)}}async function Ky(n,e=fetch,t=!1){if(n.length<1||n.length>5||!n.every(kn))throw Error("Invalid pools");let i=await Wd(n,void 0,e,t?[Tr[1]]:Tr),r=n.flatMap(l=>{try{return[Cc(l,i.accounts.get(l))]}catch{return[]}});if(!r.length)return{at:Date.now(),pools:[]};let s=await Promise.all(r.map(async l=>({p:l,ref:await zd(l).catch(()=>null)}))),[a,o]=await Promise.all([Jy(s,i,e),Yy(e)]);return{...a,sol:o}}var Xd=n=>Ky(n,(e,t)=>fetch(e,{...t,credentials:"omit",referrerPolicy:"no-referrer"}),!0);var ji=[100,500,1e3,2e3];function qd(n,e){if(!ji.includes(n)||!Number.isFinite(e)||e<=0)return null;let t=100*n/e;return Number.isFinite(t)?{pct:t,arc:Math.min(1,Math.log1p(t*100)/Math.log1p(1e4))}:null}function $d(n,e,t=Date.now()){let i=[n?.rayTime,n?.jupTime].map(r=>Date.parse(r));return!ji.includes(e)||!i.every(r=>r<=t+5e3&&t-r<6e4)||![n?.ray,n?.jup].every(r=>Number.isFinite(r)&&r>0)?null:{gap:Math.abs(n.jup-n.ray),expires:Math.min(...i)+6e4,rows:[["Raydium",n.ray,i[0]],["Jupiter",n.jup,i[1]]].map(([r,s,a])=>({venue:r,value:s,time:new Date(a).toISOString().slice(11,19),bps:(s-e)*1e4/e}))}}var rn=n=>document.getElementById(n),Jd={checking:["\u2026","Checking vaults"],backed:["\u2713","Verified backing"],thin:["!","Thin backing"],mismatch:["\u2260","Value mismatch"],inactive:["\u2161","Inactive"],unknown:["?","Unverified"]},Zy={inactive:"Pool inactive or out of liquidity.",variable:"Variable fee. A current fee quote is required.",extensions:"Token-2022 transfer rules require a separate quote.",special:"Additional fees or order-book liquidity.",fee:"Fee configuration unavailable.",ticks:"Tick coverage unavailable."},Da=n=>n.toLocaleString("en-US",{maximumSignificantDigits:5}),Nc=n=>n>0&&n<.001?"<0.001%":Number(n.toFixed(3))+"%",Ua=n=>n>0&&n<.01?"<$0.01":"$"+n.toLocaleString("en-US",{notation:"compact",maximumFractionDigits:2}),Yd=n=>new Date(n).toISOString().slice(11,19)+" UTC";function jy(n,e){let[t,i]=Jd[e];n.dataset.backing=e;let r=n.querySelector(".backingMark");r.textContent=t,r.title=i,r.setAttribute("aria-label",i)}function Kd(){let n=rn("poolCheck"),e=rn("depthSize"),t,i,r;function s(){if(!r)return;let{proof:o,mint:l,pool:c,label:h}=r,d=Number(e.value),u=rn("depthResult"),f=rn("depthCost");if(u.textContent="",f.textContent="",!e.validity.valid||d<=0){u.textContent="Enter $0.01 to $1 billion.";return}let _=jh(o,l,c.price,d);if(_)_.reason==="range"?(u.textContent="Beyond checked depth",f.textContent=Ua(_.coveredUsd)+" modeled before the next unchecked range or liquidity gap."):_.reason?u.textContent=_.reason==="vault"?"Exceeds available output":"Outside token precision or limits":(u.textContent=Da(_.amount)+" "+h+" \u2192 "+Da(_.output)+" "+_.receive,f.textContent=Nc(_.impact)+" below spot incl. fee \xB7 Estimate only");else{u.textContent=Zy[o.p?.note]??(o.status==="checking"?"Reading pool balances\u2026":"Pool depth unavailable");let S=o.p?.sides.find(p=>p.mint!==l);S&&(f.textContent="Output vault \xB7 "+Da(Number(S.units)/10**S.decimals)+" "+As(S.mint)+" \xB7 No quote")}}e.addEventListener("input",s),rn("positionRange").addEventListener("input",o=>{e.value=ji[Number(o.target.value)],s()});function a(o){r.proof=o;let{pool:l}=r,{status:c,p:h}=o,[d,u]=Jd[c];n.dataset.backing=c,rn("backingState").textContent=d+" "+u,rn("tierFee").textContent=h?.fee!=null?(h.variable?"Base ":"")+Nc(h.fee*100):h?.variable?"Variable":"Unknown",rn("backingBar").hidden=o.ratio==null,rn("backingFill").style.width=Math.min(100,(o.ratio??0)*100)+"%",rn("backingAmount").textContent=o.ratio!=null?Ua(o.usd)+" in "+o.anchors.join(" + ")+" \xB7 "+Nc(100*o.ratio)+" of "+Ua(l.liq):o.message??(h?"No priced reference asset":"No verified vault data");let f=rn("vaultList");if(f.replaceChildren(),h){let _=document.createElement("span");_.textContent=h.venue+" \xB7 Slot "+o.slot+" \xB7 "+Yd(o.at),f.append(_);for(let S of h.sides){let p=document.createElement("a");p.href="https://explorer.solana.com/address/"+S.vault,p.rel="noopener noreferrer",p.target="_blank",p.textContent=Da(Number(S.units)/10**S.decimals)+" "+As(S.mint)+" \xB7 Vault \u2197",p.title="Mint "+S.mint,f.append(p)}o.sol&&f.append("Coinbase SOL "+Ua(o.sol.price)+" \xB7 "+Yd(o.sol.time))}s()}return function(l,c,h,d,u,f,_){if(clearTimeout(i),r={pool:c,mint:h,label:d},!c){r=null,n.hidden=!0;return}n.hidden=!1,rn("depthLabel").textContent="Sell "+d+" \xB7 USD";let S=Date.parse(u.at),p=l.map(R=>R.id).sort().join(","),g=r;function E(R,A,N="unknown"){if(g!==r)return;let M=Date.now();for(let m of l){m.proof=R?Zh(m,R,M):{status:N,message:A};let x=rn("labels").querySelector('[data-pool="'+m.id+'"]');x&&jy(x,m.proof.status)}if(a(c.proof),R){let m=Math.min(S,R.at,R.sol?.time??1/0)+Rr;Number.isFinite(m)&&(i=setTimeout(()=>E(null,"Expired \xB7 Refresh for a new check"),Math.max(0,m-M)))}}if(!f||_||!Number.isFinite(S)||Date.now()-S>=Rr){E(null,_?"Replay \xB7 Live check off":"Saved view \xB7 Refresh for a live check");return}if(E(null,"Matching both token mints\u2026","checking"),t?.ids!==p||Date.now()-t.started>=24e3){let R=fetch("/api/pool-evidence?ids="+p,{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9500)}).then(A=>{if(!A.ok)throw Error();return A.json()}).catch(()=>{if(t?.ids!==p||document.hidden)throw Error();return Xd(p.split(","))});t={ids:p,started:Date.now(),pending:R}}t.pending.then(R=>{if(!Array.isArray(R?.pools)||Date.now()-S>=Rr)throw Error();E(R)}).catch(()=>E(null,"Check unavailable \xB7 Refresh to retry"))}}var Fa=[{name:"Staking",title:"How big is your position?",instruction:"Change the dollar amount to compare your share of two staking pools.",sizes:["$500","$1,000","$2,000"]},{name:"TX Treasury",title:"Would your whole sale fill?",instruction:"Choose a TX amount to see how far the displayed bids would take you.",sizes:["5,000 TX","10,000 TX","20,000 TX"]},{name:"Exit history",title:"What changed in 48 hours?",instruction:"Change the sale size to see how SOL price impact moved over time.",sizes:["10 SOL","50 SOL","100 SOL"]}];function Zd(n){let e=[500,1e3,2e3][n];return[125e4,25e4].map(t=>1e4*e/t)}function jd(n){let e=[5e3,1e4,2e4][n],t=e,i=0;for(let r of[50,49,48]){let s=Math.min(t,5e3);t-=s,i+=s*r}return{proceeds:i/1e3,filled:e-t,left:t}}function Qd(n){return[12,11,13,14,15,12,11,9,10,12,11,14,17,16,19,22,24,22,21,18,15,16,11,10,8].map(t=>Math.round(t*[.2,1,2][n]))}var Ic='<span aria-hidden="true">\u2192</span>',Qy='<svg width="17" height="17" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 1 6 2 L16 8 Q17 9 16 10 L6 16 Q4 17 4 15Z"/></svg>',Oc=Qy+"Try the wallet-free demo",Rs="Start 7-day free trial",za="Sign a free Solana message. No transaction, gas fees or automatic renewal.";function ka(n,e,t,i){return`<div class="guideOrb ${n}" style="--planet:url(/gem${i}.webp)">
  <span>${e}</span><strong>${t}</strong></div>`}function tf(n){let[e,t]=Zd(n);return'<div class="guideGalaxy">'+ka("major","SOL",e+" bps",1)+ka("minor","JitoSOL",t+" bps",5)+"</div>"}function nf(){return`<button class="dismiss" aria-label="Close preview">\xD7</button>
  <div class="guideVisual">
   <div class="guideStamp">Sample data \xB7 Staking</div>
   ${tf(1)}
   <div class="guideCaption"><strong>Same $1,000 position</strong>Five times the pool share in JitoSOL</div>
  </div>
  <div class="guideText">
   <div class="guideBrand">Poolwave\u3000/\u3000Pro Space</div>
   <h2 id="worldTitle" tabindex="-1">Check your exit <em>before you sell.</em></h2>
   <p>Compare staking pools, simulate a TX sale and review up to 48 hours of SOL exit history.</p>
   <button class="spaceChoice">${Rs} ${Ic}</button>
   <small class="foot" role="status">${za} One trial per wallet.</small>
   <button class="tryDemo">${Oc}</button>
   <button class="pwPlans">Pro pricing &amp; restore access ${Ic}</button>
  </div>`}var Ba=n=>n.toLocaleString("en-US");function eE(n){let e=Math.max(...n)+2,t=n.map((r,s)=>[s*15+10,151-r/e*135].join(",")).join(" "),[,i]=t.split(" ").at(-1).split(",");return`<svg class="guideChart" viewBox="0 0 380 180" role="img" aria-label="Sample size impact from ${n[0]} to ${n.at(-1)} basis points, peaking at ${Math.max(...n)}">
  <defs><linearGradient id="impactShade" x2="0" y2="100%"><stop stop-color="#64ffe7" stop-opacity=".45"/><stop offset="1" stop-color="#64ffe7" stop-opacity="0"/></linearGradient></defs>
  <path d="M10 40H370M10 95H370M10 152H370M190 12V152" stroke="#affcff55" stroke-dasharray="3 5"/>
  <polygon points="10,152 ${t} 370,152" fill="url(#impactShade)"/>
  <polyline points="${t}" fill="none" stroke="#84ffea" stroke-linejoin="round" stroke-width="3"/>
  <circle cx="370" cy="${i}" r="5" fill="#e6fff7" stroke="#38fddd" stroke-width="3"/>
  <g fill="#d7e7ff" font-size="14"><text x="10" y="174">48h ago</text><text x="190" y="174" text-anchor="middle">24h ago</text><text x="370" y="174" text-anchor="end">Now</text></g>
 </svg>`}function tE(n,e){if(n===0)return[tf(e),"SOL pool $1.25M\u3000\xB7\u3000JitoSOL pool $250k","The same position takes five times the share of the smaller pool. One basis point (bp) is 0.01% of the pool. This measures concentration. Slippage can vary."];if(n===1){let i=jd(e);return['<div class="guideGalaxy">'+ka("major","USTX proceeds",Ba(i.proceeds),4)+ka("minor","TX unfilled",Ba(i.left),2)+"</div>",Ba(i.filled)+" TX filled \xB7 "+Ba(i.left)+" TX unfilled","Three bids each take 5,000 TX at 0.050, 0.049 and 0.048 USTX per TX. "+(i.left?"The remaining 5,000 TX has no bid.":"Try 20,000 TX to see where bids run out.")+" Fees excluded. Proceeds are in USTX tokens."]}let t=Qd(e);return['<div class="guidePlot"><strong>'+t.at(-1)+" bps <small>latest impact</small></strong>"+eE(t)+"</div>","48h ago "+t[0]+" bps\u3000\xB7\u3000Peak "+Math.max(...t)+" bps","Impact fell from "+t[0]+" to "+t.at(-1)+" basis points versus a 1 SOL sale. Lower impact means less price lost to order size. Network fees are excluded."]}function ef(n){try{window.pwDemoMetrics?.(n)}catch{}}function Ga(n){if(document.querySelector("#pwGuide[open]"))return;let e=document.createElement("dialog");e.id="pwGuide",e.setAttribute("aria-labelledby","exampleTitle"),e.innerHTML=`<button class="dismiss" aria-label="Close demo">\xD7</button>
  <div class="guideVisual"><div class="guideStamp">Pro demo \xB7 Sample data</div>
   <div class="guideArt"></div><div class="guideCaption"></div></div>
  <div class="guideText">
   <div class="guideBrand"></div>
   <h2 tabindex="-1" id="exampleTitle"></h2><p class="guideHelp"></p>
   <div class="guideOptions" role="group" aria-label="Position size"></div>
   <p class="guideInsight" aria-live="polite" aria-atomic="true"></p>
   <div class="guideNav"><button class="guideBack">\u2190 Back</button><button class="guideNext"></button></div>
   <button class="spaceChoice">${Rs} ${Ic}</button>
   <small>${za}</small>
  </div>`,document.body.append(e);let t=l=>e.querySelector(l),i=[1,1,1],r=0,s=!1,a=()=>e.close();t(".dismiss").onclick=a,t(".spaceChoice").onclick=()=>{a(),n()},e.onclose=()=>e.remove();function o(){let l=Fa[r];t(".guideBrand").textContent="0"+(r+1)+" / 03\u3000\xB7\u3000"+l.name,t("h2").textContent=l.title,t(".guideHelp").textContent=l.instruction;let c=t(".guideOptions");function h(u){i[r]=u;let[f,_,S]=tE(r,u);t(".guideArt").innerHTML=f,t(".guideCaption").textContent=_,t(".guideInsight").textContent=S,Array.from(c.children).forEach((p,g)=>p.setAttribute("aria-pressed",String(u===g)))}c.replaceChildren(...l.sizes.map((u,f)=>{let _=document.createElement("button");return _.textContent=u,_.onclick=()=>h(f),_})),h(i[r]);let d=r===Fa.length-1;t(".guideBack").textContent=r?"\u2190 Back":"Close demo",t(".guideBack").onclick=()=>{if(r===0)return a();r--,o()},t(".guideNext").textContent=d?"Replay demo \u21BB":Fa[r+1].name+" \u2192",t(".guideNext").onclick=()=>{r=d?0:r+1,o()},e.open||e.showModal(),t("h2").focus({preventScroll:!0}),e.scrollTop=0,d&&!s&&(s=!0,ef("complete"))}o(),ef("start")}var nE=function(n,e,t,i){if(t==="a"&&!i)throw new TypeError("Private accessor was defined without a getter");if(typeof e=="function"?n!==e||!i:!e.has(n))throw new TypeError("Cannot read private member from an object whose class did not declare it");return t==="m"?i:t==="a"?i.call(n):i?i.value:e.get(n)},iE=function(n,e,t,i,r){if(i==="m")throw new TypeError("Private method is not writable");if(i==="a"&&!r)throw new TypeError("Private accessor was defined without a setter");if(typeof e=="function"?n!==e||!r:!e.has(n))throw new TypeError("Cannot write private member to an object whose class did not declare it");return i==="a"?r.call(n,t):r?r.value=t:e.set(n,t),t},Va,Ms,Ha=new Set;function rE(n){Ts=void 0,Ha.add(n)}function sE(n){Ts=void 0,Ha.delete(n)}var wr={};function af(){if(Ms||(Ms=Object.freeze({register:rf,get:aE,on:oE}),typeof window>"u"))return Ms;let n=Object.freeze({register:rf});try{window.addEventListener("wallet-standard:register-wallet",({detail:e})=>e(n))}catch(e){console.error(`wallet-standard:register-wallet event listener could not be added
`,e)}try{window.dispatchEvent(new Lc(n))}catch(e){console.error(`wallet-standard:app-ready event could not be dispatched
`,e)}return Ms}function rf(...n){return n=n.filter(e=>!Ha.has(e)),n.length?(n.forEach(e=>rE(e)),wr.register?.forEach(e=>sf(()=>e(...n))),function(){n.forEach(t=>sE(t)),wr.unregister?.forEach(t=>sf(()=>t(...n)))}):()=>{}}var Ts;function aE(){return Ts||(Ts=[...Ha]),Ts}function oE(n,e){return wr[n]?.push(e)||(wr[n]=[e]),function(){wr[n]=wr[n]?.filter(i=>e!==i)}}function sf(n){try{n()}catch(e){console.error(e)}}var Lc=class extends Event{get detail(){return nE(this,Va,"f")}get type(){return"wallet-standard:app-ready"}constructor(e){super("wallet-standard:app-ready",{bubbles:!1,cancelable:!1,composed:!1}),Va.set(this,void 0),iE(this,Va,e,"f")}preventDefault(){throw new Error("preventDefault cannot be called")}stopImmediatePropagation(){throw new Error("stopImmediatePropagation cannot be called")}stopPropagation(){throw new Error("stopPropagation cannot be called")}};Va=new WeakMap;function of(n,e,t){if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(n)||!/^[0-9a-f]{64}$/.test(e)||!Number.isSafeInteger(t)||t<=0)throw Error("Invalid sign-in fields");return new TextEncoder().encode(["poolwave.measuretwice.xyz wants you to sign in with your Solana account:",n,"","Start or resume your one 7-day Poolwave Pro trial. No transaction, fees or spending permission.","","URI: https://poolwave.measuretwice.xyz/","Version: 1","Chain ID: mainnet","Nonce: "+e,"Issued At: "+new Date(t).toISOString(),"Expiration Time: "+new Date(t+3e5).toISOString()].join(`
`))}var lf=af();function lE(){let n=new Map;for(let e of lf.get()){let t=e.features["standard:connect"],i=e.features["solana:signMessage"];!t||!i||n.set(e.name,async()=>{let{accounts:r}=await t.connect(),s=r.find(a=>a.chains.some(o=>o.startsWith("solana:"))&&a.features.includes("solana:signMessage"));if(!s)throw Error("account");return{address:s.address,async sign(a){let[o]=await i.signMessage({account:s,message:a});return o.signature}}})}for(let[e,t]of[["Phantom",window.phantom?.solana||window.solana?.isPhantom&&window.solana],["Solflare",window.solflare]])t?.connect&&t?.signMessage&&!n.has(e)&&n.set(e,async()=>({address:((await t.connect())?.publicKey||t.publicKey)?.toString(),async sign(s){let a=await t.signMessage(s,"utf8");return a.signature||a}}));return n}function cf(n,e=!1){return new Promise(t=>{let i=document.createElement("dialog");i.id="walletTrial",i.setAttribute("aria-labelledby","trialTitle"),i.innerHTML=`<button class="passClose" aria-label="Close sign-in">\xD7</button>
   <small>PRO SPACE\u3000/\u30007 DAYS FREE</small>
   <h2 id="trialTitle">Sign in with Solana</h2>
   <p>Choose your wallet and sign a free message for <strong>poolwave.measuretwice.xyz</strong>. No transaction, fees or spending approval.</p>
   <div class="walletChoices"></div><p role="status"></p>
   <button class="demoInstead" hidden>Try the wallet-free demo instead</button>
   <small>One trial per wallet. Signing in again restores the original expiry. We store a hash of your public address separately from site analytics.</small>`,document.body.append(i);let r=i.querySelector(".demoInstead");r.onclick=()=>i.close("demo");let s=i.querySelector(".walletChoices"),a=i.querySelector("[role=status]"),o;try{o=window.pwSignInMetrics?.()}catch{}function l(f,_){try{o?.mark(f,_)}catch{}}let c=!1,h;function d(){if(c)return;let f=lE();r.hidden=!e||f.size>0,l(0,f.size?"none":"no_wallet"),s.replaceChildren(),a.textContent=f.size?"":"No wallet detected. Open Poolwave in the Phantom or Solflare app browser, or use a wallet extension.";for(let[_,S]of f){let p=document.createElement("button");p.type="button",p.className="bright",p.textContent="Continue with "+_,s.append(p),p.onclick=async()=>{if(!c){c=!0,l(1);for(let g of s.children)g.disabled=!0;try{a.textContent="Choose your Solana account in "+_+".";let{address:g,sign:E}=await S();if(!i.open)return;if(typeof g!="string"||Zi.decode(g).length!==32)throw Error("account");l(2);let R={"X-Poolwave-Wallet":g},{nonce:A,issued:N}=await n("challenge",R);if(!i.open)return;a.textContent="Review the free sign-in message in your wallet.",l(3);let M=await E(of(g,A,N));if(!i.open)return;if(!(M instanceof Uint8Array)||M.length!==64)throw Error("signature");a.textContent="Checking your existing access\u2026",l(4),o&&(R["X-Poolwave-Flow"]=o.header),h=await n("trial",{...R,"X-Poolwave-Nonce":A,"X-Poolwave-Issued":String(N),"X-Poolwave-Signature":btoa(String.fromCharCode(...M))}),i.close()}catch(g){if(!i.open)return;let E=String(g?.code)==="4001"||g?.name==="UserRejectedRequestError";l(0,E?"rejected":"error"),a.textContent=g?.message==="409"?"This browser already has a pass or pending order. Keep your saved code and check your current access before switching wallets.":g?.message==="401"?"Sign-in expired or could not be verified. Allow first-party cookies and try again.":"Sign-in was cancelled or unavailable. Reconnect to try again."}finally{c=!1;for(let g of s.children)g.disabled=!1}}}}}let u=lf.on("register",d);i.onclose=()=>{if(!h)try{o?.closed()}catch{}u(),i.remove(),t(i.returnValue==="demo"?"demo":h)},i.querySelector(".passClose").onclick=()=>i.close(),d(),i.showModal()})}var Cr=function(n,e){let r=n,s=ws[e],a=null,o=0,l=null,c=[],h={},d=function(m,x){o=r*4+17,a=(function(w){let b=new Array(w);for(let T=0;T<w;T+=1){b[T]=new Array(w);for(let O=0;O<w;O+=1)b[T][O]=null}return b})(o),u(0,0),u(o-7,0),u(0,o-7),S(),_(),g(m,x),r>=7&&p(m),l==null&&(l=A(r,s,c)),E(l,x)},u=function(m,x){for(let w=-1;w<=7;w+=1)if(!(m+w<=-1||o<=m+w))for(let b=-1;b<=7;b+=1)x+b<=-1||o<=x+b||(0<=w&&w<=6&&(b==0||b==6)||0<=b&&b<=6&&(w==0||w==6)||2<=w&&w<=4&&2<=b&&b<=4?a[m+w][x+b]=!0:a[m+w][x+b]=!1)},f=function(){let m=0,x=0;for(let w=0;w<8;w+=1){d(!0,w);let b=Ci.getLostPoint(h);(w==0||m>b)&&(m=b,x=w)}return x},_=function(){for(let m=8;m<o-8;m+=1)a[m][6]==null&&(a[m][6]=m%2==0);for(let m=8;m<o-8;m+=1)a[6][m]==null&&(a[6][m]=m%2==0)},S=function(){let m=Ci.getPatternPosition(r);for(let x=0;x<m.length;x+=1)for(let w=0;w<m.length;w+=1){let b=m[x],T=m[w];if(a[b][T]==null)for(let O=-2;O<=2;O+=1)for(let P=-2;P<=2;P+=1)O==-2||O==2||P==-2||P==2||O==0&&P==0?a[b+O][T+P]=!0:a[b+O][T+P]=!1}},p=function(m){let x=Ci.getBCHTypeNumber(r);for(let w=0;w<18;w+=1){let b=!m&&(x>>w&1)==1;a[Math.floor(w/3)][w%3+o-8-3]=b}for(let w=0;w<18;w+=1){let b=!m&&(x>>w&1)==1;a[w%3+o-8-3][Math.floor(w/3)]=b}},g=function(m,x){let w=s<<3|x,b=Ci.getBCHTypeInfo(w);for(let T=0;T<15;T+=1){let O=!m&&(b>>T&1)==1;T<6?a[T][8]=O:T<8?a[T+1][8]=O:a[o-15+T][8]=O}for(let T=0;T<15;T+=1){let O=!m&&(b>>T&1)==1;T<8?a[8][o-T-1]=O:T<9?a[8][15-T-1+1]=O:a[8][15-T-1]=O}a[o-8][8]=!m},E=function(m,x){let w=-1,b=o-1,T=7,O=0,P=Ci.getMaskFunction(x);for(let I=o-1;I>0;I-=2)for(I==6&&(I-=1);;){for(let B=0;B<2;B+=1)if(a[b][I-B]==null){let V=!1;O<m.length&&(V=(m[O]>>>T&1)==1),P(b,I-B)&&(V=!V),a[b][I-B]=V,T-=1,T==-1&&(O+=1,T=7)}if(b+=w,b<0||o<=b){b-=w,w=-w;break}}},R=function(m,x){let w=0,b=0,T=0,O=new Array(x.length),P=new Array(x.length);for(let U=0;U<x.length;U+=1){let Z=x[U].dataCount,W=x[U].totalCount-Z;b=Math.max(b,Z),T=Math.max(T,W),O[U]=new Array(Z);for(let Te=0;Te<O[U].length;Te+=1)O[U][Te]=255&m.getBuffer()[Te+w];w+=Z;let Y=Ci.getErrorCorrectPolynomial(W),ve=Cs(O[U],Y.getLength()-1).mod(Y);P[U]=new Array(Y.getLength()-1);for(let Te=0;Te<P[U].length;Te+=1){let K=Te+ve.getLength()-P[U].length;P[U][Te]=K>=0?ve.getAt(K):0}}let I=0;for(let U=0;U<x.length;U+=1)I+=x[U].totalCount;let B=new Array(I),V=0;for(let U=0;U<b;U+=1)for(let Z=0;Z<x.length;Z+=1)U<O[Z].length&&(B[V]=O[Z][U],V+=1);for(let U=0;U<T;U+=1)for(let Z=0;Z<x.length;Z+=1)U<P[Z].length&&(B[V]=P[Z][U],V+=1);return B},A=function(m,x,w){let b=uf.getRSBlocks(m,x),T=hf();for(let P=0;P<w.length;P+=1){let I=w[P];T.put(I.getMode(),4),T.put(I.getLength(),Ci.getLengthInBits(I.getMode(),m)),I.write(T)}let O=0;for(let P=0;P<b.length;P+=1)O+=b[P].dataCount;if(T.getLengthInBits()>O*8)throw"code length overflow. ("+T.getLengthInBits()+">"+O*8+")";for(T.getLengthInBits()+4<=O*8&&T.put(0,4);T.getLengthInBits()%8!=0;)T.putBit(!1);for(;!(T.getLengthInBits()>=O*8||(T.put(236,8),T.getLengthInBits()>=O*8));)T.put(17,8);return R(T,b)};h.addData=function(m,x){x=x||"Byte";let w=null;switch(x){case"Numeric":w=cE(m);break;case"Alphanumeric":w=uE(m);break;case"Byte":w=hE(m);break;case"Kanji":w=dE(m);break;default:throw"mode:"+x}c.push(w),l=null},h.isDark=function(m,x){if(m<0||o<=m||x<0||o<=x)throw m+","+x;return a[m][x]},h.getModuleCount=function(){return o},h.make=function(){if(r<1){let m=1;for(;m<40;m++){let x=uf.getRSBlocks(m,s),w=hf();for(let T=0;T<c.length;T++){let O=c[T];w.put(O.getMode(),4),w.put(O.getLength(),Ci.getLengthInBits(O.getMode(),m)),O.write(w)}let b=0;for(let T=0;T<x.length;T++)b+=x[T].dataCount;if(w.getLengthInBits()<=b*8)break}r=m}d(!1,f())},h.createTableTag=function(m,x){m=m||2,x=typeof x>"u"?m*4:x;let w="";w+='<table style="',w+=" border-width: 0px; border-style: none;",w+=" border-collapse: collapse;",w+=" padding: 0px; margin: "+x+"px;",w+='">',w+="<tbody>";for(let b=0;b<h.getModuleCount();b+=1){w+="<tr>";for(let T=0;T<h.getModuleCount();T+=1)w+='<td style="',w+=" border-width: 0px; border-style: none;",w+=" border-collapse: collapse;",w+=" padding: 0px; margin: 0px;",w+=" width: "+m+"px;",w+=" height: "+m+"px;",w+=" background-color: ",w+=h.isDark(b,T)?"#000000":"#ffffff",w+=";",w+='"/>';w+="</tr>"}return w+="</tbody>",w+="</table>",w},h.createSvgTag=function(m,x,w,b){let T={};typeof arguments[0]=="object"&&(T=arguments[0],m=T.cellSize,x=T.margin,w=T.alt,b=T.title),m=m||2,x=typeof x>"u"?m*4:x,w=typeof w=="string"?{text:w}:w||{},w.text=w.text||null,w.id=w.text?w.id||"qrcode-description":null,b=typeof b=="string"?{text:b}:b||{},b.text=b.text||null,b.id=b.text?b.id||"qrcode-title":null;let O=h.getModuleCount()*m+x*2,P,I,B,V,U="",Z;for(Z="l"+m+",0 0,"+m+" -"+m+",0 0,-"+m+"z ",U+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',U+=T.scalable?"":' width="'+O+'px" height="'+O+'px"',U+=' viewBox="0 0 '+O+" "+O+'" ',U+=' preserveAspectRatio="xMinYMin meet"',U+=b.text||w.text?' role="img" aria-labelledby="'+N([b.id,w.id].join(" ").trim())+'"':"",U+=">",U+=b.text?'<title id="'+N(b.id)+'">'+N(b.text)+"</title>":"",U+=w.text?'<description id="'+N(w.id)+'">'+N(w.text)+"</description>":"",U+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',U+='<path d="',B=0;B<h.getModuleCount();B+=1)for(V=B*m+x,P=0;P<h.getModuleCount();P+=1)h.isDark(B,P)&&(I=P*m+x,U+="M"+I+","+V+Z);return U+='" stroke="transparent" fill="black"/>',U+="</svg>",U},h.createDataURL=function(m,x){m=m||2,x=typeof x>"u"?m*4:x;let w=h.getModuleCount()*m+x*2,b=x,T=w-x;return _E(w,w,function(O,P){if(b<=O&&O<T&&b<=P&&P<T){let I=Math.floor((O-b)/m),B=Math.floor((P-b)/m);return h.isDark(B,I)?0:1}else return 1})},h.createImgTag=function(m,x,w){m=m||2,x=typeof x>"u"?m*4:x;let b=h.getModuleCount()*m+x*2,T="";return T+="<img",T+=' src="',T+=h.createDataURL(m,x),T+='"',T+=' width="',T+=b,T+='"',T+=' height="',T+=b,T+='"',w&&(T+=' alt="',T+=N(w),T+='"'),T+="/>",T};let N=function(m){let x="";for(let w=0;w<m.length;w+=1){let b=m.charAt(w);switch(b){case"<":x+="&lt;";break;case">":x+="&gt;";break;case"&":x+="&amp;";break;case'"':x+="&quot;";break;default:x+=b;break}}return x},M=function(m){m=typeof m>"u"?2:m;let w=h.getModuleCount()*1+m*2,b=m,T=w-m,O,P,I,B,V,U={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},Z={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},W="";for(O=0;O<w;O+=2){for(I=Math.floor((O-b)/1),B=Math.floor((O+1-b)/1),P=0;P<w;P+=1)V="\u2588",b<=P&&P<T&&b<=O&&O<T&&h.isDark(I,Math.floor((P-b)/1))&&(V=" "),b<=P&&P<T&&b<=O+1&&O+1<T&&h.isDark(B,Math.floor((P-b)/1))?V+=" ":V+="\u2588",W+=m<1&&O+1>=T?Z[V]:U[V];W+=`
`}return w%2&&m>0?W.substring(0,W.length-w-1)+Array(w+1).join("\u2580"):W.substring(0,W.length-1)};return h.createASCII=function(m,x){if(m=m||1,m<2)return M(x);m-=1,x=typeof x>"u"?m*2:x;let w=h.getModuleCount()*m+x*2,b=x,T=w-x,O,P,I,B,V=Array(m+1).join("\u2588\u2588"),U=Array(m+1).join("  "),Z="",W="";for(O=0;O<w;O+=1){for(I=Math.floor((O-b)/m),W="",P=0;P<w;P+=1)B=1,b<=P&&P<T&&b<=O&&O<T&&h.isDark(I,Math.floor((P-b)/m))&&(B=0),W+=B?V:U;for(I=0;I<m;I+=1)Z+=W+`
`}return Z.substring(0,Z.length-1)},h.renderTo2dContext=function(m,x){x=x||2;let w=h.getModuleCount();for(let b=0;b<w;b++)for(let T=0;T<w;T++)m.fillStyle=h.isDark(b,T)?"black":"white",m.fillRect(T*x,b*x,x,x)},h};Cr.stringToBytes=function(n){let e=[];for(let t=0;t<n.length;t+=1){let i=n.charCodeAt(t);e.push(i&255)}return e};Cr.createStringToBytes=function(n,e){let t=(function(){let r=pE(n),s=function(){let l=r.read();if(l==-1)throw"eof";return l},a=0,o={};for(;;){let l=r.read();if(l==-1)break;let c=s(),h=s(),d=s(),u=String.fromCharCode(l<<8|c),f=h<<8|d;o[u]=f,a+=1}if(a!=e)throw a+" != "+e;return o})(),i=63;return function(r){let s=[];for(let a=0;a<r.length;a+=1){let o=r.charCodeAt(a);if(o<128)s.push(o);else{let l=t[r.charAt(a)];typeof l=="number"?(l&255)==l?s.push(l):(s.push(l>>>8),s.push(l&255)):s.push(i)}}return s}};var Vt={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},ws={L:1,M:0,Q:3,H:2},wi={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},Ci=(function(){let n=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,t=7973,i=21522,r={},s=function(a){let o=0;for(;a!=0;)o+=1,a>>>=1;return o};return r.getBCHTypeInfo=function(a){let o=a<<10;for(;s(o)-s(e)>=0;)o^=e<<s(o)-s(e);return(a<<10|o)^i},r.getBCHTypeNumber=function(a){let o=a<<12;for(;s(o)-s(t)>=0;)o^=t<<s(o)-s(t);return a<<12|o},r.getPatternPosition=function(a){return n[a-1]},r.getMaskFunction=function(a){switch(a){case wi.PATTERN000:return function(o,l){return(o+l)%2==0};case wi.PATTERN001:return function(o,l){return o%2==0};case wi.PATTERN010:return function(o,l){return l%3==0};case wi.PATTERN011:return function(o,l){return(o+l)%3==0};case wi.PATTERN100:return function(o,l){return(Math.floor(o/2)+Math.floor(l/3))%2==0};case wi.PATTERN101:return function(o,l){return o*l%2+o*l%3==0};case wi.PATTERN110:return function(o,l){return(o*l%2+o*l%3)%2==0};case wi.PATTERN111:return function(o,l){return(o*l%3+(o+l)%2)%2==0};default:throw"bad maskPattern:"+a}},r.getErrorCorrectPolynomial=function(a){let o=Cs([1],0);for(let l=0;l<a;l+=1)o=o.multiply(Cs([1,Ni.gexp(l)],0));return o},r.getLengthInBits=function(a,o){if(1<=o&&o<10)switch(a){case Vt.MODE_NUMBER:return 10;case Vt.MODE_ALPHA_NUM:return 9;case Vt.MODE_8BIT_BYTE:return 8;case Vt.MODE_KANJI:return 8;default:throw"mode:"+a}else if(o<27)switch(a){case Vt.MODE_NUMBER:return 12;case Vt.MODE_ALPHA_NUM:return 11;case Vt.MODE_8BIT_BYTE:return 16;case Vt.MODE_KANJI:return 10;default:throw"mode:"+a}else if(o<41)switch(a){case Vt.MODE_NUMBER:return 14;case Vt.MODE_ALPHA_NUM:return 13;case Vt.MODE_8BIT_BYTE:return 16;case Vt.MODE_KANJI:return 12;default:throw"mode:"+a}else throw"type:"+o},r.getLostPoint=function(a){let o=a.getModuleCount(),l=0;for(let d=0;d<o;d+=1)for(let u=0;u<o;u+=1){let f=0,_=a.isDark(d,u);for(let S=-1;S<=1;S+=1)if(!(d+S<0||o<=d+S))for(let p=-1;p<=1;p+=1)u+p<0||o<=u+p||S==0&&p==0||_==a.isDark(d+S,u+p)&&(f+=1);f>5&&(l+=3+f-5)}for(let d=0;d<o-1;d+=1)for(let u=0;u<o-1;u+=1){let f=0;a.isDark(d,u)&&(f+=1),a.isDark(d+1,u)&&(f+=1),a.isDark(d,u+1)&&(f+=1),a.isDark(d+1,u+1)&&(f+=1),(f==0||f==4)&&(l+=3)}for(let d=0;d<o;d+=1)for(let u=0;u<o-6;u+=1)a.isDark(d,u)&&!a.isDark(d,u+1)&&a.isDark(d,u+2)&&a.isDark(d,u+3)&&a.isDark(d,u+4)&&!a.isDark(d,u+5)&&a.isDark(d,u+6)&&(l+=40);for(let d=0;d<o;d+=1)for(let u=0;u<o-6;u+=1)a.isDark(u,d)&&!a.isDark(u+1,d)&&a.isDark(u+2,d)&&a.isDark(u+3,d)&&a.isDark(u+4,d)&&!a.isDark(u+5,d)&&a.isDark(u+6,d)&&(l+=40);let c=0;for(let d=0;d<o;d+=1)for(let u=0;u<o;u+=1)a.isDark(u,d)&&(c+=1);let h=Math.abs(100*c/o/o-50)/5;return l+=h*10,l},r})(),Ni=(function(){let n=new Array(256),e=new Array(256);for(let i=0;i<8;i+=1)n[i]=1<<i;for(let i=8;i<256;i+=1)n[i]=n[i-4]^n[i-5]^n[i-6]^n[i-8];for(let i=0;i<255;i+=1)e[n[i]]=i;let t={};return t.glog=function(i){if(i<1)throw"glog("+i+")";return e[i]},t.gexp=function(i){for(;i<0;)i+=255;for(;i>=256;)i-=255;return n[i]},t})(),Cs=function(n,e){if(typeof n.length>"u")throw n.length+"/"+e;let t=(function(){let r=0;for(;r<n.length&&n[r]==0;)r+=1;let s=new Array(n.length-r+e);for(let a=0;a<n.length-r;a+=1)s[a]=n[a+r];return s})(),i={};return i.getAt=function(r){return t[r]},i.getLength=function(){return t.length},i.multiply=function(r){let s=new Array(i.getLength()+r.getLength()-1);for(let a=0;a<i.getLength();a+=1)for(let o=0;o<r.getLength();o+=1)s[a+o]^=Ni.gexp(Ni.glog(i.getAt(a))+Ni.glog(r.getAt(o)));return Cs(s,0)},i.mod=function(r){if(i.getLength()-r.getLength()<0)return i;let s=Ni.glog(i.getAt(0))-Ni.glog(r.getAt(0)),a=new Array(i.getLength());for(let o=0;o<i.getLength();o+=1)a[o]=i.getAt(o);for(let o=0;o<r.getLength();o+=1)a[o]^=Ni.gexp(Ni.glog(r.getAt(o))+s);return Cs(a,0).mod(r)},i},uf=(function(){let n=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e=function(r,s){let a={};return a.totalCount=r,a.dataCount=s,a},t={},i=function(r,s){switch(s){case ws.L:return n[(r-1)*4+0];case ws.M:return n[(r-1)*4+1];case ws.Q:return n[(r-1)*4+2];case ws.H:return n[(r-1)*4+3];default:return}};return t.getRSBlocks=function(r,s){let a=i(r,s);if(typeof a>"u")throw"bad rs block @ typeNumber:"+r+"/errorCorrectionLevel:"+s;let o=a.length/3,l=[];for(let c=0;c<o;c+=1){let h=a[c*3+0],d=a[c*3+1],u=a[c*3+2];for(let f=0;f<h;f+=1)l.push(e(d,u))}return l},t})(),hf=function(){let n=[],e=0,t={};return t.getBuffer=function(){return n},t.getAt=function(i){let r=Math.floor(i/8);return(n[r]>>>7-i%8&1)==1},t.put=function(i,r){for(let s=0;s<r;s+=1)t.putBit((i>>>r-s-1&1)==1)},t.getLengthInBits=function(){return e},t.putBit=function(i){let r=Math.floor(e/8);n.length<=r&&n.push(0),i&&(n[r]|=128>>>e%8),e+=1},t},cE=function(n){let e=Vt.MODE_NUMBER,t=n,i={};i.getMode=function(){return e},i.getLength=function(a){return t.length},i.write=function(a){let o=t,l=0;for(;l+2<o.length;)a.put(r(o.substring(l,l+3)),10),l+=3;l<o.length&&(o.length-l==1?a.put(r(o.substring(l,l+1)),4):o.length-l==2&&a.put(r(o.substring(l,l+2)),7))};let r=function(a){let o=0;for(let l=0;l<a.length;l+=1)o=o*10+s(a.charAt(l));return o},s=function(a){if("0"<=a&&a<="9")return a.charCodeAt(0)-48;throw"illegal char :"+a};return i},uE=function(n){let e=Vt.MODE_ALPHA_NUM,t=n,i={};i.getMode=function(){return e},i.getLength=function(s){return t.length},i.write=function(s){let a=t,o=0;for(;o+1<a.length;)s.put(r(a.charAt(o))*45+r(a.charAt(o+1)),11),o+=2;o<a.length&&s.put(r(a.charAt(o)),6)};let r=function(s){if("0"<=s&&s<="9")return s.charCodeAt(0)-48;if("A"<=s&&s<="Z")return s.charCodeAt(0)-65+10;switch(s){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+s}};return i},hE=function(n){let e=Vt.MODE_8BIT_BYTE,t=n,i=Cr.stringToBytes(n),r={};return r.getMode=function(){return e},r.getLength=function(s){return i.length},r.write=function(s){for(let a=0;a<i.length;a+=1)s.put(i[a],8)},r},dE=function(n){let e=Vt.MODE_KANJI,t=n,i=Cr.stringToBytes;(function(a,o){let l=i(a);if(l.length!=2||(l[0]<<8|l[1])!=o)throw"sjis not supported."})("\u53CB",38726);let r=i(n),s={};return s.getMode=function(){return e},s.getLength=function(a){return~~(r.length/2)},s.write=function(a){let o=r,l=0;for(;l+1<o.length;){let c=(255&o[l])<<8|255&o[l+1];if(33088<=c&&c<=40956)c-=33088;else if(57408<=c&&c<=60351)c-=49472;else throw"illegal char at "+(l+1)+"/"+c;c=(c>>>8&255)*192+(c&255),a.put(c,13),l+=2}if(l<o.length)throw"illegal char at "+(l+1)},s},df=function(){let n=[],e={};return e.writeByte=function(t){n.push(t&255)},e.writeShort=function(t){e.writeByte(t),e.writeByte(t>>>8)},e.writeBytes=function(t,i,r){i=i||0,r=r||t.length;for(let s=0;s<r;s+=1)e.writeByte(t[s+i])},e.writeString=function(t){for(let i=0;i<t.length;i+=1)e.writeByte(t.charCodeAt(i))},e.toByteArray=function(){return n},e.toString=function(){let t="";t+="[";for(let i=0;i<n.length;i+=1)i>0&&(t+=","),t+=n[i];return t+="]",t},e},fE=function(){let n=0,e=0,t=0,i="",r={},s=function(o){i+=String.fromCharCode(a(o&63))},a=function(o){if(o<0)throw"n:"+o;if(o<26)return 65+o;if(o<52)return 97+(o-26);if(o<62)return 48+(o-52);if(o==62)return 43;if(o==63)return 47;throw"n:"+o};return r.writeByte=function(o){for(n=n<<8|o&255,e+=8,t+=1;e>=6;)s(n>>>e-6),e-=6},r.flush=function(){if(e>0&&(s(n<<6-e),n=0,e=0),t%3!=0){let o=3-t%3;for(let l=0;l<o;l+=1)i+="="}},r.toString=function(){return i},r},pE=function(n){let e=n,t=0,i=0,r=0,s={};s.read=function(){for(;r<8;){if(t>=e.length){if(r==0)return-1;throw"unexpected end of file./"+r}let l=e.charAt(t);if(t+=1,l=="=")return r=0,-1;if(l.match(/^\s$/))continue;i=i<<6|a(l.charCodeAt(0)),r+=6}let o=i>>>r-8&255;return r-=8,o};let a=function(o){if(65<=o&&o<=90)return o-65;if(97<=o&&o<=122)return o-97+26;if(48<=o&&o<=57)return o-48+52;if(o==43)return 62;if(o==47)return 63;throw"c:"+o};return s},mE=function(n,e){let t=n,i=e,r=new Array(n*e),s={};s.setPixel=function(c,h,d){r[h*t+c]=d},s.write=function(c){c.writeString("GIF87a"),c.writeShort(t),c.writeShort(i),c.writeByte(128),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(0),c.writeByte(255),c.writeByte(255),c.writeByte(255),c.writeString(","),c.writeShort(0),c.writeShort(0),c.writeShort(t),c.writeShort(i),c.writeByte(0);let h=2,d=o(h);c.writeByte(h);let u=0;for(;d.length-u>255;)c.writeByte(255),c.writeBytes(d,u,255),u+=255;c.writeByte(d.length-u),c.writeBytes(d,u,d.length-u),c.writeByte(0),c.writeString(";")};let a=function(c){let h=c,d=0,u=0,f={};return f.write=function(_,S){if(_>>>S)throw"length over";for(;d+S>=8;)h.writeByte(255&(_<<d|u)),S-=8-d,_>>>=8-d,u=0,d=0;u=_<<d|u,d=d+S},f.flush=function(){d>0&&h.writeByte(u)},f},o=function(c){let h=1<<c,d=(1<<c)+1,u=c+1,f=l();for(let E=0;E<h;E+=1)f.add(String.fromCharCode(E));f.add(String.fromCharCode(h)),f.add(String.fromCharCode(d));let _=df(),S=a(_);S.write(h,u);let p=0,g=String.fromCharCode(r[p]);for(p+=1;p<r.length;){let E=String.fromCharCode(r[p]);p+=1,f.contains(g+E)?g=g+E:(S.write(f.indexOf(g),u),f.size()<4095&&(f.size()==1<<u&&(u+=1),f.add(g+E)),g=E)}return S.write(f.indexOf(g),u),S.write(d,u),S.flush(),_.toByteArray()},l=function(){let c={},h=0,d={};return d.add=function(u){if(d.contains(u))throw"dup key:"+u;c[u]=h,h+=1},d.size=function(){return h},d.indexOf=function(u){return c[u]},d.contains=function(u){return typeof c[u]<"u"},d};return s},_E=function(n,e,t){let i=mE(n,e);for(let o=0;o<e;o+=1)for(let l=0;l<n;l+=1)i.setPixel(l,o,t(l,o));let r=df();i.write(r);let s=fE(),a=r.toByteArray();for(let o=0;o<a.length;o+=1)s.writeByte(a[o]);return s.flush(),"data:image/gif;base64,"+s},ff=Cr,lw=Cr.stringToBytes;var Nr=async(n,e={})=>{let t=["trial","order"].includes(n)&&window.pwChannel?.(),i=await fetch("/api/pro/"+n,{method:"POST",credentials:"same-origin",redirect:"error",headers:{"X-Poolwave-Pass":"1",...t?{"X-Poolwave-Channel":t}:{},...e},signal:AbortSignal.timeout(26e3)});if(!i.ok)throw Error(String(i.status));return i.json()},Rt={},pf,_t=()=>Rt.until>Date.now();function Ns(n){Rt=n,clearTimeout(pf);let e=()=>{if(!_t())return window.dispatchEvent(new Event("pw-expired"));pf=setTimeout(e,Math.min(Rt.until-Date.now()+30,36e5))};_t()&&e();let t=document.getElementById("proPlan");document.getElementById("spaceEntry").textContent=_t()?"Enter Pro Space":Rt.trial||Rt.paid?"Explore Pro":"Pro \xB7 7 days free",t.textContent=_t()&&!Rt.paid?"Pro \xB7 "+Math.ceil((Rt.until-Date.now())/864e5)+"d":"Pro plan"}var Is=location.protocol==="file:"?Promise.resolve():Nr("status").then(Ns).catch(()=>{});window.pwAccess={ready:Is,active:_t};var Qi=()=>!_t()&&!!(Rt.trial||Rt.paid),_f=()=>_t()?"Enter Pro Space":Qi()?"Choose a Pro pass":Rs;async function Pc(n,e){let t=await cf(Nr,!!e);return t==="demo"?(e(),!1):t?(Ns(t),t.started&&n("tier_trial"),!0):!1}var mf=n=>new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric",year:"numeric"});function gf(n,e){let t=document.createElement("dialog");t.id="proPass",t.setAttribute("aria-labelledby","passTitle"),document.body.append(t);let i,r=!1;t.onclose=()=>{clearTimeout(i),t.remove()};function s(f){clearTimeout(i),t.innerHTML='<button class="passClose" aria-label="Close">\xD7</button><small>POOLWAVE\u3000/\u3000PRO SPACE</small><h2 id="passTitle"></h2>',t.querySelector("h2").textContent=f,t.querySelector("button").onclick=()=>t.close(),t.scrollTop=0}function a(f,_,S=t){let p=document.createElement(f);return p.textContent=_,S.append(p),p}function o(f,_,S=""){let p=a("button",f);return p.className=S,p.onclick=async()=>{if(!r){r=!0,p.disabled=!0;try{await _()}catch{let g=t.querySelector("[role=status]")||a("p","");g.textContent="Unable to check access. If you paid, keep your code and retry verification. Do not pay again."}finally{r=!1,p.disabled=!1}}},p}function l(){t.close(),e()}function c(){s("Restore your pass"),a("p","Enter the private access code from your Poolwave Pro file. Never enter a wallet key or recovery phrase.");let f=a("input","");f.type="password",f.autocomplete="off",f.placeholder="64-character Poolwave code",f.setAttribute("aria-label","Poolwave access code"),o("Restore access",async()=>{if(!/^[0-9a-f]{64}$/.test(f.value.trim())){_.textContent="Enter the 64-character code from your pass file.";return}try{Ns(await Nr("restore",{"X-Poolwave-Code":f.value.trim()})),f.value="",u()}catch{_.textContent="Could not restore this code. Check it and try again."}},"bright");let _=a("p","");_.setAttribute("role","status"),o("Back to plans",u)}async function h(){let{key:f}=await Nr("code"),_=document.createElement("a");_.href=URL.createObjectURL(new Blob([`Poolwave Pro access code. Keep private.
`+f+`

Restore at https://poolwave.measuretwice.xyz/#pro
Select Restore access, then paste the 64-character code.
`],{type:"text/plain"})),_.download="Poolwave-Pro-access.txt",_.click(),setTimeout(()=>URL.revokeObjectURL(_.href),3e4)}function d(f,_=!1){let S={"X-Poolwave-Plan":String(f)};s(f===60?"One year \xB7 60 USDC":"30 days \xB7 8 USDC"),a("p","One payment on Solana mainnet. Network fees may apply. No auto-renewal. Any trial time remaining is added to the pass.");let p=a("p","");p.setAttribute("role","status");let g=a("div",""),E=0,R=!1;async function A(N=!1){if(!(!t.open||!g.isConnected||R)){R=!0,clearTimeout(i),p.textContent=N?"Checking Solana Pay availability\u2026":"Checking for a finalized transfer\u2026";try{let M=await Nr(N?"order":"check",S);if(!t.open||!g.isConnected)return;if(Ns(M),M.paid>Date.now()&&!M.pending.includes(f)){s("Your Pro pass is active"),a("p","Access through "+mf(M.paid)+". Keep your private code for other devices."),o("Enter Pro Space",l,"bright"),o("Save access code",h);return}if(M.uri&&N){Rt.pending=[...new Set([...Rt.pending||[],f])];let m=ff(0,"M");m.addData(M.uri),m.make();let x=a("img","",g);x.alt="Solana Pay QR for "+f+" USDC",x.src=m.createDataURL(5,20);let w=a("a","Open Solana Pay \xB7 "+f+" USDC",g);w.href=M.uri,a("small","Confirm the amount, USDC and recipient in your wallet. Use this code only once. Do not send a manual transfer.",g),a("code",M.uri.slice(7).split("?")[0],g)}if(N&&M.wait){p.textContent="A recent check is still pending. Wait a few seconds and reopen the plan.";return}p.textContent="Awaiting finality. If you paid, do not pay again.",++E<15&&(i=setTimeout(()=>A(),12e3))}catch{g.replaceChildren(),p.textContent="Verification unavailable. If you paid, keep your code and recheck later. Do not pay again."}finally{R=!1}}}if(_)o("Check payment",()=>A(),"bright"),A();else{a("p","Save your private access code before paying. Anyone with this code can use the pass. You\u2019ll need it to recover access if you clear cookies or switch devices.");let N=o("1 \xB7 Save access code",async()=>{Ns(await Nr("create")),await h(),M.disabled=!1}),M=o("2 \xB7 I saved my code. Show payment",async()=>{M.hidden=!0,N.hidden=!0,await A(!0),g.isConnected&&(g.children.length||(M.hidden=!1),o("Check payment",()=>A()))},"bright");M.disabled=!0}o("Back to plans",u)}function u(){let f=!_t()&&!Qi();if(s(f?"Try Pro Space free":"Choose a Pro pass"),a("p",_t()?(Rt.paid?"Paid access":"Trial")+" through "+mf(Rt.until)+".":Rt.trial||Rt.paid?"Your access has ended. Ocean remains free.":za+" One trial per wallet. Sign in again to resume."),f){let _=()=>Ga(()=>S.click()),S=o(Rs,async()=>{await Pc(n,_)&&(_t()?l():u())},"bright");o("Try the wallet-free demo",_)}Rt.paid>Date.now()||(Rt.pending?.length&&a("p","Already sent USDC? Check the previous payment below before opening another request."),a("p","Both passes include staking comparisons, TX sale modeling and SOL exit history. Signed reports and Membership are separate."),o("$5/month billed annually \xB7 60 USDC upfront",()=>{n("tier_year"),d(60)},f?"":"bright"),o("30 days \xB7 8 USDC",()=>{n("tier_month"),d(8)}),a("small","Solana Pay \xB7 One-time approval \xB7 No auto-renewal"));for(let _ of Rt.pending||[])o("Check previous "+_+" USDC payment",()=>d(_,!0));_t()&&o("Enter Pro Space",l),Rt.known&&o("Save access code",h),o("Restore access",c)}u(),t.showModal()}var st=document.createElement("dialog");st.id="threshold";st.setAttribute("aria-labelledby","worldTitle");document.body.append(st);var Sf="poolwave.pro.tour.v1",Wa=!1;try{Wa=localStorage.getItem(Sf)==="seen"}catch{}function gE(){Wa=!0;try{localStorage.setItem(Sf,"seen")}catch{}}var xf=[];function gt(n){location.protocol!=="file:"&&(window.poolwaveUsageReady?window.dispatchEvent(new CustomEvent("pw-pro",{detail:n})):xf.push(n))}window.addEventListener("pw-ready",()=>xf.splice(0).forEach(gt),{once:!0});var SE=()=>document.body.dataset.paused==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches;function vf(n,e){let t=!1;new IntersectionObserver(o=>{!t&&o[0].isIntersecting&&document.body.dataset.world==="reef"&&(t=!0,gt("pro_portal_view"))}).observe(n);let r=()=>document.body.dataset.world==="cosmos",s=()=>gf(gt,async()=>{r()||await e(),["#staking","#tx","#change"].includes(location.hash)&&window.dispatchEvent(new Event("pw-deep"))});window.addEventListener("pw-plans",s),document.getElementById("proPlan").onclick=s;async function a(o=!1){if(await Is,st.open||document.querySelector("#proPass[open]"))return;let l=r(),c=!o&&!_t()&&!Qi();st.className=c?"proIntro":"tierPicker",st.innerHTML=c?nf():`
   <button class="dismiss" aria-label="Close">\xD7</button>
   <div class="kicker">POOLWAVE\u3000/\u3000${o?"MEMBERSHIP":"DISCOVERY"}</div>
   <h2 id="worldTitle" tabindex="-1">${o?"What does Membership add?":"Choose how you explore"}</h2>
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
     <h3>Pro Space</h3><small>${_t()?"Active":Qi()?"Trial ended":"7 days free"} \xB7 No auto-renewal</small>
     <b>Research a position</b>
     <p>Compare staking liquidity, model a TX sale and see up to 48 hours of SOL exit history.</p>
     <div class="pwPrice"><strong>$5/month billed annually</strong><br>60 USDC upfront or 8 USDC for 30 days</div>
     ${!_t()&&!Qi()?'<button class="tryDemo">'+Oc+"</button>":""}
     <button class="spaceChoice">${l?"Stay in Pro Space":_f()}</button>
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
   <small class="foot" role="status">One free trial per Solana wallet. Sign a message only. Membership is a sample preview. Signed reports are separate at 0.02\u20130.05 USDC each.</small>`,st.dataset.focus=o?"members":"pro",st.querySelector(".dismiss").onclick=()=>st.close(),st.onclose=()=>{location.hash==="#members"&&!document.querySelector("#observatory[open]")&&history.replaceState(history.state,"",location.pathname+location.search)},st.querySelector(".pwPlans").onclick=()=>{st.close(),s()};let h=()=>Ga(()=>st.querySelector(".spaceChoice").click()),d=st.querySelector(".tryDemo");d&&(d.onclick=h);let u=async f=>{if(f&&!_t()){if(Qi()){st.close(),s();return}let _=st.querySelector(".spaceChoice");_.disabled=!0;try{if(!await Pc(gt,h))return;if(!_t()){st.close(),s();return}}catch{st.querySelector(".foot").textContent="Sign-in unavailable. Retry with a Solana wallet.";return}finally{_.disabled=!1}if(!st.open)return}st.close(),location.hash==="#members"&&history.replaceState(history.state,"",location.pathname+location.search),l!==f&&await e(),["#staking","#tx","#change"].includes(location.hash)&&(f?window.dispatchEvent(new Event("pw-deep")):history.replaceState(history.state,"",location.pathname+location.search))};c||(st.querySelector(".seaChoice").onclick=()=>u(!1)),st.querySelector(".spaceChoice").onclick=()=>u(!0),c||(st.querySelector(".watchChoice").onclick=()=>{st.close(),gt("tier_preview"),l&&gt("tier_pro_preview"),history.replaceState(history.state,"","#members"),window.dispatchEvent(new Event("pw-watchlist"))}),st.showModal(),st.querySelector("h2").focus({preventScroll:!0}),st.scrollTop=0,c||gt("pro_comparison_view"),o&&(gt("tier_members"),l&&gt("tier_pro_members"))}return window.addEventListener("pw-pro-gate",()=>a()),window.addEventListener("pw-tiers",()=>a(!0)),document.getElementById("spaceEntry").onclick=()=>{gt("pro_portal_open"),a()},n.onclick=()=>{if(r())return e();gt("pro_portal_open"),Wa&&_t()?e():a()},o=>{o?(gt("pro_enter"),gt("tier_active"),gt("tier_enter"),Wa?gt("pro_return"):gE(),window.dispatchEvent(new Event("pw-arrival"))):t||(t=!0,gt("pro_portal_view"))}}function yf(n,e){if(!SE())for(let t of[...document.querySelectorAll(".node")].slice(0,5)){let i=t.getBoundingClientRect(),r=document.createElement("i");r.className="traveler";let s=Math.min(86,i.width*.65);Object.assign(r.style,{width:s+"px",height:s+"px",left:i.left+(i.width-s)/2+"px",top:i.top+(i.height-s)/2+"px"}),n.append(r);let a=innerWidth/2-i.left-i.width/2,o=innerHeight/2-i.top-i.height/2,l="radial-gradient(circle at 30% 20%,white,transparent 15%,#4afaff40 60%,#9dfff8)",c="radial-gradient(circle at 25% 20%,#9afaff,#544fe8 35%,#17053b 80%)";r.style.background=e?l:c,e||r.classList.add("withRing"),r.animate([{opacity:0},{opacity:1,offset:.2},{transform:"translate("+a*.46+"px,"+o*.46+"px) scale(.7)",offset:.62},{transform:"translate("+a+"px,"+o+"px) scale(.08)",opacity:0}],{duration:1250,fill:"both"}),setTimeout(()=>{r.style.background=e?c:l,r.classList.toggle("withRing",e)},560)}}function Ef(n,e,t,i){let s=(e[t]===i?e.slice(Math.max(0,t-6),t+1):[]).map(a=>({time:Date.parse(a.at),pools:new Map(a.data.map(({attributes:o})=>[o.address,Number(o.reserve_in_usd)]))}));for(let a of n)a.ring=Array(6).fill(null),s.slice(1).forEach((o,l)=>{let c=s[l],h=c.pools.get(a.id),d=o.pools.get(a.id);o.time>c.time&&o.time-c.time<=9e4&&h>0&&d>0&&Number.isFinite(h+d+d/h)&&(a.ring[7-s.length+l]={from:c.time,to:o.time,change:(d-h)/h})})}function er(n){if(!n)return"No comparison";let e=n.change*100;return e===0?"Unchanged":(e>0?"Up ":"Down ")+(Math.abs(e)<.01?"<0.01":Math.abs(e).toFixed(2))+"%"}function tr(n){return'<svg aria-hidden="true" class="historyRing" viewBox="-90 -90 180 180" fill="none" stroke-width="2.6"><g transform="rotate(-16)"><path d="M-85 0 A85 22 0 1 0 85 0" stroke="#1c1835" stroke-width="4" opacity=".5"/>'+n.map((t,i)=>{let r=t?t.change>0?"#45ffcc":t.change<0?"#ff779d":"#ffdf86":"#b6c9e4",s=-85+i*170/6+1,a=s+170/6-2,o=l=>22*Math.sqrt(1-(l/85)**2);return'<path d="M'+s+" "+o(s)+" A85 22 0 0 0 "+a+" "+o(a)+'" stroke="'+r+'" '+(t?"":'stroke-dasharray="3 4" opacity=".65"')+"/>"}).join("")+"</g></svg>"}function Af(n){let e=[3,-2,0,null,-1,4].map(r=>r===null?null:{change:r/100}),t=r=>new Date(r).toISOString().slice(11,19),i=n.map(r=>"<li>"+(r?t(r.from)+" \u2192 "+t(r.to)+" \xB7 "+er(r):"No comparison")+"</li>").join("");return'<p>Read the front of the ring from left to right. Each segment compares two consecutive readings of the same pool in this tab. The newest is on the right.</p><div class="ringSample">'+tr(e)+"</div><strong>Color example \xB7 illustrative only</strong><p>Mint \u2191 rising \xB7 Rose \u2193 falling \xB7 Gold = unchanged \xB7 Dashes indicate missing data or more than 90 seconds between readings.</p><strong>Selected pool \xB7 UTC</strong><ol>"+i+"</ol><p>USD reserves can change with token prices. This is not a measure of executable exit depth. Refreshes may reuse provider data.</p>"}var xE="https://stakelens-billing.onrender.com/research/v1/public/liquidity-history",Os={"58oQChx4yWmvKdwLLZzBi4ChoCc2fqCUWBkwMihLYQo2":"raydium",Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE:"orca"},Dc=n=>Object.hasOwn(Os,n),bf=18e5;function Rf(n,e=Date.now()){if(n?.version!=="stakelens-public-liquidity-history-v1"||n.market!=="SOL/USDC"||n.observedOnly!==!0||JSON.stringify(n.sizesSol)!=="[10,50,100]"||!Array.isArray(n.points)||n.points.length>673||!["recent","stale","unavailable"].includes(n.freshness)||!["available","unavailable"].includes(n.collectorStatus))throw Error("Invalid history");let t=new Map;for(let i of n.points){let r=Date.parse(i.at),s=Math.floor(r/bf);if(!Number.isFinite(r)||r>e+3e4||t.has(s))throw Error("Invalid observation");for(let a of Object.values(Os)){let o=i.impactBps?.[a];if(!Array.isArray(o)||o.length!==3||o.some(l=>!Number.isFinite(l)||l<-1e4||l>=1e4))throw Error("Invalid impact")}t.set(s,{time:r,impact:i.impactBps})}return t}function vE(n,e,t=Date.now()){let i=Os[e];if(!i)return null;let r=Rf(n,t),s=Math.floor(t/bf),a=[...r.values()].sort((u,f)=>f.time-u.time)[0],o=Array.from({length:6},(u,f)=>{let _=s-6+f,S=r.get(_-1),p=r.get(_);return S&&p?{from:S.time,to:p.time,change:(S.impact[i][1]-p.impact[i][1])/1e4}:null}),l=[...r].filter(([u])=>u>=s-96&&u<s),c=0,h=0;for(let u=s-96;u<s;u++)c=r.has(u)?0:c+1,h=Math.max(c,h);let d=[10,50,100].map((u,f)=>{let _=l.map(([,p])=>p.impact[i][f]).sort((p,g)=>p-g),S=Math.floor(_.length/2);return{size:u,latest:a?.impact[i][f],median:_.length?(_[S]+_[Math.floor((_.length-1)/2)])/2:null,worst:_.at(-1)}});return{ring:o,metrics:d,latest:a?.time,stale:!a||t-a.time>90*6e4,covered:l.length,longest:h*30}}function Mf(n,e=()=>{}){let t,i,r=!1,s=null,a=0,o,l=R=>n.querySelector("#"+R),c=l("changeResearch"),h=l("changeSize"),d=l("changeBuy");function u(){c.hidden=n.hidden||t!=="SOL"||!Dc(i?.id);let R=l("watchGuide");if(R?.removeAttribute("href"),c.hidden&&l("positionWatch")&&(l("positionWatch").open=!1),d.removeAttribute("href"),c.hidden||!["10","50","100"].includes(h.value))return;R&&(R.href="https://github.com/ER28-BIT/stakelens-mcp/blob/main/examples/watch.md#"+h.value+"-sol",R.textContent="Set up "+h.value+" SOL monitoring \u2197",l("watchScope").textContent="Check "+h.value+" SOL on Raydium and Orca every 30 minutes. Review the optional 0.05 USDC report when modeled impact moves by 5 bps or more.");let A=new URLSearchParams({product:"change",sizeSol:h.value});!navigator.globalPrivacyControl&&navigator.doNotTrack!=="1"&&A.set("source",window.pwChannel?.()||"poolwave_pro"),d.href="https://stakelens-billing.onrender.com/checkout#"+A}h.onchange=u,d.onclick=()=>window.dispatchEvent(new CustomEvent("pw-pro",{detail:"pro_checkout"}));let f=l("historyPosition"),_=document.getElementById("positionRange");f&&(f.onclick=()=>{!_||!_.getClientRects().length||(_.focus({preventScroll:!0}),_.scrollIntoView({block:"center"}))});let S=R=>Number.isFinite(R)?R.toFixed(2):"\u2014",p=R=>new Date(R).toISOString().slice(0,16).replace("T"," ")+" UTC";function g(){let R=document.body.dataset.world==="cosmos";if(n.hidden=!R||r||!i,u(),e(null),n.hidden)return;let A=Os[i.id],N=l("executionHistoryStatus");if(l("executionHistoryData").hidden=!0,!A){N.textContent="Historical execution data currently covers two SOL/USDC pools on Raydium and Orca.";return}if(!s){N.textContent=o?"Loading validated observations\u2026":"Historical observations unavailable. Try again shortly.";return}let M=vE(s,i.id);N.textContent=M.latest?(M.stale?"Historical \xB7 stale \xB7 ":"Latest validated observation \xB7 ")+p(M.latest)+(s.collectorStatus==="unavailable"?" \xB7 collector unavailable":""):"No observations yet.",l("executionHistoryData").hidden=!1,f&&(f.hidden=!_||document.getElementById("positionLab").hidden),l("executionHistoryRing").innerHTML=tr(M.ring),l("executionHistoryCoverage").textContent=M.covered+" / 96 completed half-hour buckets \xB7 longest missing stretch "+M.longest+" min",l("executionHistoryRows").replaceChildren(...M.metrics.map(m=>{let x=document.createElement("tr");for(let w of[m.size+" SOL",S(m.latest),S(m.median),S(m.worst)]){let b=document.createElement("td");b.textContent=w,x.append(b)}return x})),l("executionHistoryNote").textContent="50 SOL size-impact ring \xB7 six completed half-hour comparisons; mint = improved, rose = worsened, gold = unchanged, dashes = missing. Median and worst use observed completed buckets in the last 48h. Size impact relative to 1 SOL; modeled pool output, excluding routing and network fees.",e(M.stale?null:M.ring)}async function E(){if(document.body.dataset.world!=="cosmos"||r||!Os[i?.id]||document.hidden){g();return}!o&&Date.now()-a>6e4&&(a=Date.now(),o=(async()=>{try{let R=await fetch(xE,{credentials:"omit",signal:AbortSignal.timeout(9e3)});if(!R.ok)throw Error("Unavailable");let A=await R.json();Rf(A),s=A}catch{s=null}finally{o=null,g()}})()),g()}return new MutationObserver(E).observe(document.body,{attributes:!0,attributeFilter:["data-world"]}),document.addEventListener("visibilitychange",E),setInterval(E,6e4),(R,{replay:A=!1,symbol:N}={})=>{t=N,i=R,r=A,E()}}function Tf(n){let e={value:0};return n.onBeforeCompile=t=>{t.uniforms.flowTime=e,t.fragmentShader=`uniform float flowTime;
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
    matcapColor.rgb+=vec3(.13,.31,.36)*pow(0.5+0.5*ribbon,9.)*depth*depth;`)},e}function wf(n,e,t,i,r){n.save(),n.translate(e,t),n.scale(i,i),n.globalCompositeOperation="screen";for(let s=0;s<7;s++){n.beginPath();for(let a=0;a<=36;a++){let o=a/36,l=r*(s%2?1:-.67)+s*2.4+o*4.7,c=.1+.74*o+.07*Math.sin(r*2+o*8+s);n.lineTo(c*Math.cos(l),c*Math.sin(l)*.84)}n.strokeStyle=s%2?"#b5ffff50":"#ffffff36",n.lineWidth=.009+.006*Math.cos(r+s),n.stroke()}n.restore()}function Cf(n,e,t,i,r,s){n.save(),n.translate(e,t),n.scale(i,i);let a=Math.PI*2,o=n.createRadialGradient(-.12,-.16,.05,0,0,1);for(let[S,p]of[[0,"#d7ffff04"],[.53,"#76e7ff0b"],[.78,s+"24"],[.89,"#1b648b48"],[.96,"#b7ffffb9"],[1,"#faffff"]])o.addColorStop(S,p);n.fillStyle=o,n.beginPath(),n.arc(0,0,1,0,a),n.fill(),n.save(),n.beginPath(),n.arc(0,0,.985,0,a),n.clip();let l=n.createLinearGradient(-.7,-.9,.65,.8);for(let[S,p]of[[0,"#f1ffff8c"],[.19,"#a0ffff24"],[.43,"#91ecff00"],[.68,"#81eaff00"],[.88,"#c4b7ff36"],[1,"#d8ffffb2"]])l.addColorStop(S,p);n.fillStyle=l,n.fillRect(-1,-1,2,2),n.globalCompositeOperation="screen",n.lineCap="round";let c=n.createLinearGradient(-.85,-.7,.32,-.95);c.addColorStop(0,"#b4f9ff00"),c.addColorStop(.27,"#e8ffffef"),c.addColorStop(.56,"white"),c.addColorStop(1,"#e6fffe00"),n.strokeStyle=c,n.lineWidth=.083,n.beginPath(),n.arc(0,0,.81,3.62,5.06),n.stroke(),n.strokeStyle="#ffffffb8",n.lineWidth=.027,n.beginPath(),n.arc(0,0,.9,3.77,4.55),n.stroke();let h=n.createLinearGradient(-.12,.92,.89,.18);h.addColorStop(0,"#d9ffff00"),h.addColorStop(.4,"#d9ffffd0"),h.addColorStop(.72,"#ffc4f1b0"),h.addColorStop(1,"#ffeeb800"),n.strokeStyle=h,n.lineWidth=.052,n.beginPath(),n.arc(0,0,.88,.19,1.67),n.stroke();let d=-.52+.025*Math.sin(r*.8),u=-.66,f=n.createRadialGradient(d,u,0,d,u,.24);f.addColorStop(0,"white"),f.addColorStop(.25,"#f1ffffbf"),f.addColorStop(1,"#c4ffff00"),n.fillStyle=f,n.fillRect(d-.25,u-.25,.5,.5),n.fillStyle="#ffffffed",n.beginPath(),n.ellipse(d,u,.115,.04,-.65,0,a),n.fill(),n.beginPath(),n.arc(-.77,-.32,.036,0,a),n.fill(),n.fillStyle="#ffffff9a",n.beginPath(),n.ellipse(.61,.57,.089,.029,-.65,0,a),n.fill(),n.restore(),n.globalCompositeOperation="screen",n.lineCap="round";let _=["#fbc6ff","#80f5ff","#ffffe2",s,"#c8cfff"];for(let S=0;S<_.length;S++){let p=S*a/_.length+r*.065;n.strokeStyle=_[S],n.globalAlpha=.82,n.lineWidth=.029,n.beginPath(),n.arc(0,0,.965,p,p+.86),n.stroke()}n.globalAlpha=.78,n.strokeStyle="#e9ffff",n.lineWidth=.012,n.beginPath(),n.arc(0,0,.993,0,a),n.stroke();for(let S=0;S<12;S++){let p=.4+S*.122+.025*Math.sin(r+S),g=.79+.055*Math.cos(S*7+r),E=g*Math.cos(p),R=g*Math.sin(p),A=.018+.024*(.5+.5*Math.sin(S*9));n.globalAlpha=.58,n.strokeStyle="#e0ffff",n.lineWidth=.009,n.beginPath(),n.arc(E,R,A,0,a),n.stroke(),n.globalAlpha=.88,n.fillStyle="#ffffff",n.beginPath(),n.arc(E-A*.34,R-A*.4,A*.25,0,a),n.fill()}n.restore()}var Uc=2*Math.PI;function Nf(n){let e=n.firstChild,t=document.createElement("canvas");t.width=t.height=300;let i=t.getContext("2d");n.append(t);let r=-1,s=-10,a;return(o,l,c=!1)=>{if(c&&(s=o),!e.complete||!e.naturalWidth||a===l&&o-r<1/30)return;r=o,a=l,i.clearRect(0,0,300,300);let h=o-s,d=h<1.5?Math.sin(h*Math.PI/1.5)**2:0,[u,f]=l?[231,126]:[240,146],_=new Path2D;_.moveTo(u-3,f-7),_.lineTo(289,f-56),_.lineTo(300,f-56),_.lineTo(300,f+20),_.lineTo(u-3,f+20),_.closePath(),i.save();let S=new Path2D(_);S.rect(0,0,300,300),i.clip(S,"evenodd");let p=l?87:70;for(let R=0;R<p;R+=2){let A=(1-R/p)**2*(8+7*d)*Math.sin(o*3.5+R*.054);i.drawImage(e,R,0,2,300,R,A,2,300)}i.drawImage(e,p,0,300-p,300,p,0,300-p,300),i.restore(),i.save(),i.translate(u,f),i.rotate(.075*Math.sin(o*2.7)-d*(.29+.26*Math.sin(h*13))),i.translate(-u,-f),i.clip(_),i.drawImage(e,0,0),i.restore();let g=o%8.3,E=Math.max(0,...[1.7,5.9,6.23].map(R=>1-Math.abs(g-R)/.125));if(E>0)for(let[R,A,N,M]of l?[[181,84,11,11],[217,81,4,8]]:[[188,96,11,11],[229,94,5,9]]){i.save(),i.beginPath(),i.ellipse(R,A,N,M,0,0,Uc),i.clip();let m=A-M+2*M*E;i.fillStyle="#e8e4dd",i.fillRect(R-N,A-M,2*N,2*M*E),i.beginPath(),i.moveTo(R-N,m-4),i.quadraticCurveTo(R,m+1,R+N,m-4),i.strokeStyle="#241e27",i.lineWidth=2.5,i.stroke(),i.restore()}}}function yE(n,e){let t=Math.sin(e*1.27);n.fillStyle="#023f5f",n.strokeStyle="#053754",n.beginPath(),n.moveTo(-16,1),n.quadraticCurveTo(-48,8,-81,5+6*Math.cos(e)),n.lineWidth=1.8,n.stroke();for(let i of[-1,1]){n.save(),n.scale(1,i);let r=23+t*16;n.beginPath(),n.moveTo(29,0),n.bezierCurveTo(21,8,5,r-5,-23,r),n.bezierCurveTo(-9,r*.6,-30,4,-31,0),n.fill(),n.restore()}n.beginPath(),n.ellipse(0,0,26,6,0,0,Uc),n.fill()}function EE(n,e){let t=Math.cos(e*2.9),i=17+2*t;n.strokeStyle="#affaef",n.lineWidth=1.2;for(let s=-3;s<=3;s++){n.beginPath();for(let a=0;a<=32;a++){let o=a/32;n.lineTo(s*i*.22+Math.sin(o*9-e*3+s)*o*5+6*o*o,o*(37+11*Math.cos(s*2)))}n.stroke()}let r=n.createRadialGradient(0,-9,1,0,0,24);r.addColorStop(0,"#ffe2fe"),r.addColorStop(.58,"#aa98ff88"),r.addColorStop(1,"#56edff"),n.fillStyle=r,n.beginPath(),n.ellipse(0,0,i,17-2*t,0,Math.PI,Uc),n.quadraticCurveTo(0,5,-i,0),n.fill(),n.stroke()}function If(n,e,t,i){n.save();for(let r=0;r<5;r++){let s=e*(.28+r*.15)+30*Math.sin(i*.22+r),a=n.createLinearGradient(s,0,s,t*.75);a.addColorStop(0,"#ceffff19"),a.addColorStop(1,"#91eeff00"),n.fillStyle=a,n.beginPath(),n.moveTo(s,0),n.lineTo(s+e*.022,0),n.lineTo(s-e*.1,t*.75),n.lineTo(s-e*.27,t*.75),n.fill()}n.save(),n.translate((i*17+e*.46)%(e+200)-90,t*.229+18*Math.cos(.36*i)),n.scale(e<600?.65:1.12,.54),n.rotate(-.13),n.globalAlpha=.52,yE(n,i),n.restore();for(let r=0;r<3;r++){let s=t+65-(i*(7+r*2)+(t+140)*[.37,.54,.19][r])%(t+140);n.save(),n.translate(e*[.082,.62,.133][r]+14*Math.sin(i*.46+r),s+3*Math.sin(i*2.9+r));let a=[.93,.54,.65][r];n.scale(a,a),n.globalAlpha=.7-r*.1,EE(n,i+r),n.restore()}n.restore()}var AE=document.getElementById("space"),$a=document.createElement("div");$a.id="voyage";$a.innerHTML=`
 <button id="penguin" aria-label="Ask Salo about the selected sphere" aria-expanded="false" aria-controls="insight"><img alt=""></button>
 <button id="portal"></button>
 <div id="insight" role="status" hidden></div>`;AE.append($a);var[Gn,Bc,Ii]=$a.children,kc=Nf(Gn),zc=0,bE=matchMedia("(prefers-reduced-motion: reduce)"),Xa=()=>bE.matches||document.body.dataset.paused==="true",yt=!1,nr,Of,Ls=!1;function Ir(){clearTimeout(Of),Ii.hidden=!0,Gn.setAttribute("aria-expanded","false")}function Lf(n){Ir();let e=nr;if(!e)return;let t=e.dex==="TX DEX",i=document.createElement("b");i.textContent=t?e.name+" USTX":e.dex+" \xB7 "+e.name;let r=t?e.liq.toLocaleString("en-US",{maximumFractionDigits:6})+" TX displayed at this level.":e.swaps.toLocaleString("en-US")+" swaps over 5 minutes at observation.",s=t?"Larger orders may span several prices.":e.activity?"In Activity view, size tracks swaps. Switch to Liquidity to compare reserves.":"Size tracks pool reserves. Check exit cost for your position.";if(Ii.replaceChildren(i,document.createTextNode(r+(n?"":" "+s)+(yt&&e.ring?" Reserves \xB7 "+er(e.ring[5]):""))),!n&&Dc(e.id)){let a=document.createElement("div");a.textContent=yt?"See Execution history in live mode to compare 10, 50 and 100 SOL.":"Try Pro for seven days to explore 48-hour exit history.",a.style.color="#8affea",Ii.append(a)}Ii.dataset.brief=String(n),n&&(Ii.textContent=t?r:e.dex+" \xB7 "+e.swaps.toLocaleString("en-US")+" swaps / 5m"),Ii.hidden=!1,Gn.setAttribute("aria-expanded","true"),Of=setTimeout(Ir,n?3200:9500),Xa()||kc(zc,yt,!0),Xa()||Gn.animate([{transform:"translateY(0)"},{transform:"translateY(-11px) rotate(6deg)",offset:.44},{transform:"translateY(0)"}],{duration:610})}function Pf(n){(n?.id!==nr?.id||n?.activity!==nr?.activity||n?.swaps!==nr?.swaps||n?.liq!==nr?.liq)&&Ir(),nr=n,Gn.disabled=!n}function Ya(){Lf(!0)}function Df(){!Gn.disabled&&!Xa()&&kc(zc,yt,!0)}Gn.addEventListener("pointerenter",n=>{n.pointerType==="mouse"&&Df()});Gn.addEventListener("focus",Df);Gn.onclick=()=>Ii.hidden||Ii.dataset.brief==="true"?Lf(!1):Ir();document.addEventListener("keydown",n=>{n.key==="Escape"&&Ir()});function Gc(n){return window.localAssets?.[n]??n}function Or(n){yt=n,document.body.dataset.world=yt?"cosmos":"reef",Bc.textContent=yt?"Back to Ocean":"Enter Pro Space",Bc.title=yt?"Return to the ocean":"Explore the space theme",Gn.firstChild.src=Gc(yt?"surfer.webp":"king.webp")}Or(!1);Is.then(()=>{try{_t()&&localStorage.getItem("poolwave.world")==="cosmos"&&!yt&&!Ls&&(Or(!0),gt("pro_enter"),gt("pro_return"),gt("tier_active"))}catch{}});window.addEventListener("pw-expired",()=>{yt&&Or(!1)});for(let n of["reef","cosmos","king","surfer"])new Image().src=Gc(n+".webp");var RE=vf(Bc,ME,()=>nr);async function ME(){if(Ls||!yt&&!_t())return;Ls=!0,Ir();let n=!yt,e=document.createElement("div");try{if(!Xa()){e.id="passage",e.setAttribute("aria-hidden","true"),e.innerHTML='<div class="tunnel"><div class="arch"><div class="leaf"></div></div><div class="ripple"></div></div>';let[t]=e.children,i=t.firstChild;i.style.backgroundImage='url("'+Gc(n?"cosmos.webp":"reef.webp")+'")';for(let s=0;s<54;s++){let a=document.createElement("i"),o=s*2.4;a.style.cssText="left:"+(50+Math.cos(o)*(62+s%9*8))+"%;top:"+(53+Math.sin(o)*(42+s%7*8))+"%;animation-delay:-"+s%11/10+"s",t.append(a)}document.body.append(e),yf(e,n),await t.animate([{transform:"scale(.38)",opacity:0},{transform:"scale(.94)",opacity:1,offset:.23},{transform:"scale(1.05)",opacity:1,offset:.62,easing:"cubic-bezier(.7,0,.94,.65)"},{transform:"scale("+Math.max(8,innerWidth/i.offsetWidth*1.6,innerHeight/i.offsetHeight*1.6)+")",opacity:1}],{duration:1640,fill:"forwards"}).finished}Or(n),e.isConnected&&await e.animate([{opacity:1},{opacity:0}],{duration:360,fill:"forwards"}).finished}finally{e.remove(),RE(yt),Ls=!1;try{localStorage.setItem("poolwave.world",document.body.dataset.world)}catch{}}}var qa=Math.PI*2;function TE(n,e,t,i,r){n.save(),n.translate(e,t),n.rotate(.09*Math.cos(r*2)),n.scale(i,i);let s=Math.sin(r*12);n.fillStyle="#ff9d4b",n.beginPath(),n.moveTo(-5,0),n.lineTo(-13+3*s,-5),n.quadraticCurveTo(-10,0,-13+3*s,5),n.fill();let a=n.createLinearGradient(0,-4,0,4);a.addColorStop(0,"#0b587d"),a.addColorStop(.46,"#66fff9"),a.addColorStop(1,"#ffcd7f"),n.fillStyle=a,n.beginPath(),n.ellipse(0,0,8,3.6,0,0,qa),n.fill(),n.fillStyle="#07243b",n.beginPath(),n.arc(5,-.7,.95,0,qa),n.fill(),n.restore()}function wE(n,e,t,i){If(n,e,t,i);for(let r=0;r<2;r++){n.globalAlpha=r?.89:.51;for(let s=0;s<7;s++){let a=i+s*2.4+r,o=(i*(r?31:18)+e*(r?.72:.32)+s*19)%(e+180)-90,l=t*(r?.82:.28)+12*Math.sin(s*5)+9*Math.sin(a*.82)+15*Math.sin(i*.35);TE(n,o,l,(r?.93:.58)*(1+.17*Math.sin(s)),a)}}for(let r=0;r<35;r++){let s=e*(r*.618%1)+7*Math.sin(i+r),a=t-(r*97+i*(9+r%8))%t,o=1+r%5;n.globalAlpha=.46,n.strokeStyle="#9deeff",n.lineWidth=.8,n.beginPath(),n.arc(s,a,o,0,qa),n.stroke(),n.strokeStyle="white",n.beginPath(),n.arc(s,a,o*.8,3.7,4.9),n.stroke()}for(let r=0;r<42;r++){let s=(r%2?e:0)+(r%2?-1:1)*(r*37%(e*.165)),a=(.048+.133*(.5+.5*Math.cos(r*24)))*t,o=12*Math.sin(i*1.35+s*.014)+16*Math.cos(r);n.globalAlpha=.85,n.fillStyle=["#007478","#10b596","#005875","#2c9393"][r%4],n.beginPath(),n.moveTo(s-5,t),n.bezierCurveTo(s-12,t-a*.52,s+o+4,t-a*.64,s+o,t-a),n.bezierCurveTo(s+o+15,t-a*.63,s-1,t-a*.53,s+6,t),n.fill()}}function CE(n,e,t,i){for(let r=0;r<3;r++){let s=(i+r*5.3+.54)%16;if(s>1.6)continue;let a=e*(.92-.28*r-.36*s),o=t*(.04+r*.09+.23*s),l=e*.116,c=t*.074,h=n.createLinearGradient(a,o,a+l,o-c);h.addColorStop(0,"#fff"),h.addColorStop(.22,"#91daffbb"),h.addColorStop(1,"#947dff00"),n.globalAlpha=Math.sin(Math.PI*s/1.6),n.strokeStyle=h,n.lineWidth=1.6,n.beginPath(),n.moveTo(a,o),n.lineTo(a+l,o-c),n.stroke(),n.fillStyle="white",n.beginPath(),n.arc(a,o,1.7,0,qa),n.fill()}}function Uf(n,e,t,i,r){zc=i,kc(i,yt),n.save(),yt?(n.drawImage(r,0,0,e,t),CE(n,e,t,i)):wE(n,e,t,i),n.globalCompositeOperation="screen";for(let s=0;s<10;s++){n.globalAlpha=.11+.09*Math.sin(s+i),n.lineWidth=1.2,n.strokeStyle=yt&&s%2?"#c192ff":"#7defff",n.beginPath();for(let a=0;a<=e+6;a+=6){let o=a/e,l=yt?.95-.22*o*o:.04+.015*Math.sin(9*o-i);n.lineTo(a,t*l+Math.sin(o*10+i*.65+s*.23)*(yt?24:8)+s*3)}n.stroke()}n.restore()}var Fc=!1;window.addEventListener("pw-focus-world",({detail:n})=>{n&&(n==="members"||_t())&&!yt&&!Ls&&(Fc=!0,Or(!0)),!n&&Fc&&(Fc=!1,Or(!1))});function Ps(n){let{buys:e,sells:t,liq:i,vol:r}=n,s=e+t;if(![e,t,s].every(o=>Number.isSafeInteger(o)&&o>=0))return null;let a=Number.isFinite(r)&&r>=0&&Number.isFinite(i)&&i>0?r/i:null;return{swaps:s,buyShare:s?e/s:null,turnover:a,brightness:a===null?0:Math.min(1,Math.log1p(a)/Math.log(11))}}function Ff(n,e){return n.sort((t,i)=>(e?i.swaps-t.swaps:0)||i.vol-t.vol)}function Bf(n,e,t){let i=[];for(let a of n){if(a.at>t)continue;let o=a.data.find(h=>h.attributes.address===e)?.attributes;if(!o||o.volume_usd?.h24==null)continue;let l=Number(o.reserve_in_usd),c=Number(o.volume_usd.h24);!(l>0)||!Number.isFinite(l)||!Number.isFinite(c)||c<0||i.push({at:a.at,reserve:l,ratio:c/l})}if(i.length<2||i.at(-1).at!==t)return null;let r=i[0],s=i.at(-1);return{points:i,change:s.ratio-r.ratio,low:Math.min(...i.map(a=>a.reserve))/r.reserve-1}}var op=0,mu=1,lp=2;var ra=1,cp=2,rs=3,Wi=0,jt=1,Yn=2,cr=0,ss=1,_u=2,gu=3,Su=4,up=5;var ur=100,hp=101,dp=102,fp=103,pp=104,mp=200,_p=201,gp=202,Sp=203,xu=204,vu=205,xp=206,vp=207,yp=208,Ep=209,Ap=210,bp=211,Rp=212,Mp=213,Tp=214,xo=0,vo=1,yo=2,Yr=3,Eo=4,Ao=5,bo=6,Ro=7,yu=0,wp=1,Cp=2,Jn=0,Eu=1,Au=2,bu=3,Ru=4,Mu=5,Tu=6,wu=7;var Cu=300,hr=301,as=302,Zo=303,jo=304,Mo=1e3,Hn=1001,To=1002,Pt=1003,Np=1004;var sa=1005;var Kt=1006,Qo=1007;var gi=1008;var un=1009,Nu=1010,Iu=1011,os=1012,el=1013,In=1014,On=1015,Ln=1016,tl=1017,nl=1018,dr=1020,Ou=35902,Lu=35899,Pu=1021,Du=1022,Pn=1023,pi=1026,Si=1027,Uu=1028,il=1029,Xi=1030,rl=1031;var sl=1033,aa=33776,oa=33777,la=33778,ca=33779,al=35840,ol=35841,ll=35842,cl=35843,ul=36196,hl=37492,dl=37496,fl=37488,pl=37489,ua=37490,ml=37491,_l=37808,gl=37809,Sl=37810,xl=37811,vl=37812,yl=37813,El=37814,Al=37815,bl=37816,Rl=37817,Ml=37818,Tl=37819,wl=37820,Cl=37821,Nl=36492,Il=36494,Ol=36495,Ll=36283,Pl=36284,ha=36285,Dl=36286;var zs=2300,wo=2301,_o=2302,cu=2303,uu=2400,hu=2401,du=2402;var Ip=3200;var Ul=0,Op=1,xi="",Yt="srgb",Gs="srgb-linear",Vs="linear",Ze="srgb";var go=7680;var Lp=519,Pp=512,Dp=513,Up=514,Fu=515,Fp=516,Bp=517,Bu=518,ku=519,kp=35044;var zu="300 es",vn=2e3,Hs=2001;function NE(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function IE(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Jr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function zp(){let n=Jr("canvas");return n.style.display="block",n}var kf={},Kr=null;function Gu(...n){let e="THREE."+n.shift();Kr?Kr("log",e,...n):console.log(e,...n)}function Gp(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Oe(...n){n=Gp(n);let e="THREE."+n.shift();if(Kr)Kr("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Le(...n){n=Gp(n);let e="THREE."+n.shift();if(Kr)Kr("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function ks(...n){let e=n.join(" ");e in kf||(kf[e]=!0,Oe(...n))}function Vp(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}var Hp={[xo]:xo,[yo]:bo,[Eo]:Eo,[Yr]:Ao,[vo]:vo,[bo]:yo,[Ro]:Ro,[Ao]:Yr},Xn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let r=i[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,e);e.target=null}}},Ht=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Vc=Math.PI/180,Co=180/Math.PI;function da(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ht[n&255]+Ht[n>>8&255]+Ht[n>>16&255]+Ht[n>>24&255]+"-"+Ht[e&255]+Ht[e>>8&255]+"-"+Ht[e>>16&15|64]+Ht[e>>24&255]+"-"+Ht[t&63|128]+Ht[t>>8&255]+"-"+Ht[t>>16&255]+Ht[t>>24&255]+Ht[i&255]+Ht[i>>8&255]+Ht[i>>16&255]+Ht[i>>24&255]).toLowerCase()}function Xe(n,e,t){return Math.max(e,Math.min(t,n))}function OE(n,e){return(n%e+e)%e}function Hc(n,e,t){return(1-t)*n+t*e}function Wp(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Vu(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function LE(n,e){if(e.constructor===Float32Array)return n;let t=Vu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function PE(n,e){if(e.constructor===Float32Array)return n;let t=Vu(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Ye=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*r+e.x,this.y=s*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qn=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,a,o){let l=i[r+0],c=i[r+1],h=i[r+2],d=i[r+3],u=s[a+0],f=s[a+1],_=s[a+2],S=s[a+3];if(d!==S||l!==u||c!==f||h!==_){let p=l*u+c*f+h*_+d*S;p<0&&(u=-u,f=-f,_=-_,S=-S,p=-p);let g=1-o;if(p<.9995){let E=Math.acos(p),R=Math.sin(E);g=Math.sin(g*E)/R,o=Math.sin(o*E)/R,l=l*g+u*o,c=c*g+f*o,h=h*g+_*o,d=d*g+S*o}else{l=l*g+u*o,c=c*g+f*o,h=h*g+_*o,d=d*g+S*o;let E=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=E,c*=E,h*=E,d*=E}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,r,s,a){let o=i[r],l=i[r+1],c=i[r+2],h=i[r+3],d=s[a],u=s[a+1],f=s[a+2],_=s[a+3];return e[t]=o*_+h*d+l*f-c*u,e[t+1]=l*_+h*u+c*d-o*f,e[t+2]=c*_+h*f+o*u-l*d,e[t+3]=h*_-o*d-l*u-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(r/2),d=o(s/2),u=l(i/2),f=l(r/2),_=l(s/2);switch(a){case"XYZ":this._x=u*h*d+c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d-u*f*_;break;case"YXZ":this._x=u*h*d+c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d+u*f*_;break;case"ZXY":this._x=u*h*d-c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d-u*f*_;break;case"ZYX":this._x=u*h*d-c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d+u*f*_;break;case"YZX":this._x=u*h*d+c*f*_,this._y=c*f*d+u*h*_,this._z=c*h*_-u*f*d,this._w=c*h*d-u*f*_;break;case"XZY":this._x=u*h*d-c*f*_,this._y=c*f*d-u*h*_,this._z=c*h*_+u*f*d,this._w=c*h*d+u*f*_;break;default:Oe("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],d=t[10],u=i+o+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(s-c)*f,this._z=(a-r)*f}else if(i>o&&i>d){let f=2*Math.sqrt(1+i-o-d);this._w=(h-l)/f,this._x=.25*f,this._y=(r+a)/f,this._z=(s+c)/f}else if(o>d){let f=2*Math.sqrt(1+o-i-d);this._w=(s-c)/f,this._x=(r+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-o);this._w=(a-r)/f,this._x=(s+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Xe(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+r*c-s*l,this._y=r*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-r*o,this._w=a*h-i*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,s=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,r=-r,s=-s,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},q=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(zf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(zf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*i),h=2*(o*t-s*r),d=2*(s*i-a*t);return this.x=t+l*c+a*d-o*h,this.y=i+l*h+o*c-s*d,this.z=r+l*d+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-i*l,this.z=i*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Wc.copy(this).projectOnVector(e),this.sub(Wc)}reflect(e){return this.sub(Wc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Wc=new q,zf=new qn,Pe=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,r,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c)}set(e,t,i,r,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=r,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],f=i[5],_=i[8],S=r[0],p=r[3],g=r[6],E=r[1],R=r[4],A=r[7],N=r[2],M=r[5],m=r[8];return s[0]=a*S+o*E+l*N,s[3]=a*p+o*R+l*M,s[6]=a*g+o*A+l*m,s[1]=c*S+h*E+d*N,s[4]=c*p+h*R+d*M,s[7]=c*g+h*A+d*m,s[2]=u*S+f*E+_*N,s[5]=u*p+f*R+_*M,s[8]=u*g+f*A+_*m,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*s*h+i*o*l+r*s*c-r*a*l}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=h*a-o*c,u=o*l-h*s,f=c*s-a*l,_=t*d+i*u+r*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let S=1/_;return e[0]=d*S,e[1]=(r*c-h*i)*S,e[2]=(o*i-r*a)*S,e[3]=u*S,e[4]=(h*t-r*l)*S,e[5]=(r*s-o*t)*S,e[6]=f*S,e[7]=(i*l-c*t)*S,e[8]=(a*t-i*s)*S,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return ks("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Xc.makeScale(e,t)),this}rotate(e){return ks("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Xc.makeRotation(-e)),this}translate(e,t){return ks("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Xc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Xc=new Pe,Gf=new Pe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Vf=new Pe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function DE(){let n={enabled:!0,workingColorSpace:Gs,spaces:{},convert:function(r,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===Ze&&(r.r=fi(r.r),r.g=fi(r.g),r.b=fi(r.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ze&&(r.r=$r(r.r),r.g=$r(r.g),r.b=$r(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===xi?Vs:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,a){return r.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Gs]:{primaries:e,whitePoint:i,transfer:Vs,toXYZ:Gf,fromXYZ:Vf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Yt},outputColorSpaceConfig:{drawingBufferColorSpace:Yt}},[Yt]:{primaries:e,whitePoint:i,transfer:Ze,toXYZ:Gf,fromXYZ:Vf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Yt}}}),n}var We=DE();function fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function $r(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Lr,No=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Lr===void 0&&(Lr=Jr("canvas")),Lr.width=e.width,Lr.height=e.height;let r=Lr.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=Lr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Jr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=fi(s[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(fi(t[i]/255)*255):t[i]=fi(t[i]);return{data:t,width:e.width,height:e.height}}else return Oe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},UE=0,Zr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:UE++}),this.uuid=da(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(qc(r[a].image)):s.push(qc(r[a]))}else s=qc(r);i.url=s}return t||(e.images[this.uuid]=i),i}};function qc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?No.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Oe("Texture: Unable to serialize Texture."),{})}var FE=0,$c=new q,Zt=class n extends Xn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Hn,r=Hn,s=Kt,a=gi,o=Pn,l=un,c=n.DEFAULT_ANISOTROPY,h=xi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:FE++}),this.uuid=da(),this.name="",this.source=new Zr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Pe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize($c).x}get height(){return this.source.getSize($c).y}get depth(){return this.source.getSize($c).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Oe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){Oe(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Cu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Mo:e.x=e.x-Math.floor(e.x);break;case Hn:e.x=e.x<0?0:1;break;case To:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Mo:e.y=e.y-Math.floor(e.y);break;case Hn:e.y=e.y<0?0:1;break;case To:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Zt.DEFAULT_IMAGE=null;Zt.DEFAULT_MAPPING=Cu;Zt.DEFAULT_ANISOTROPY=1;var ft=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s,l=e.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],_=l[9],S=l[2],p=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-S)<.01&&Math.abs(_-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+S)<.1&&Math.abs(_+p)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let R=(c+1)/2,A=(f+1)/2,N=(g+1)/2,M=(h+u)/4,m=(d+S)/4,x=(_+p)/4;return R>A&&R>N?R<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(R),r=M/i,s=m/i):A>N?A<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(A),i=M/r,s=x/r):N<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(N),i=m/s,r=x/s),this.set(i,r,s,t),this}let E=Math.sqrt((p-_)*(p-_)+(d-S)*(d-S)+(u-h)*(u-h));return Math.abs(E)<.001&&(E=1),this.x=(p-_)/E,this.y=(d-S)/E,this.z=(u-h)/E,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Xe(this.x,e.x,t.x),this.y=Xe(this.y,e.y,t.y),this.z=Xe(this.z,e.z,t.z),this.w=Xe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Xe(this.x,e,t),this.y=Xe(this.y,e,t),this.z=Xe(this.z,e,t),this.w=Xe(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Io=class extends Xn{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new ft(0,0,e,t),this.scissorTest=!1,this.viewport=new ft(0,0,e,t),this.textures=[];let r=i.count;for(let s=0;s<r;s++)this.textures[s]=new Zt({width:e,height:t,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new Zr(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ln=class extends Io{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ws=class extends Zt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Pt,this.minFilter=Pt,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Oo=class extends Zt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=Pt,this.minFilter=Pt,this.wrapR=Hn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var St=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,r,s,a,o,l,c,h,d,u,f,_,S,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,a,o,l,c,h,d,u,f,_,S,p)}set(e,t,i,r,s,a,o,l,c,h,d,u,f,_,S,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=r,g[1]=s,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=f,g[7]=_,g[11]=S,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,r=1/Pr.setFromMatrixColumn(e,0).length(),s=1/Pr.setFromMatrixColumn(e,1).length(),a=1/Pr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),d=Math.sin(s);if(e.order==="XYZ"){let u=a*h,f=a*d,_=o*h,S=o*d;t[0]=l*h,t[4]=-l*d,t[8]=c,t[1]=f+_*c,t[5]=u-S*c,t[9]=-o*l,t[2]=S-u*c,t[6]=_+f*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,f=l*d,_=c*h,S=c*d;t[0]=u+S*o,t[4]=_*o-f,t[8]=a*c,t[1]=a*d,t[5]=a*h,t[9]=-o,t[2]=f*o-_,t[6]=S+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,f=l*d,_=c*h,S=c*d;t[0]=u-S*o,t[4]=-a*d,t[8]=_+f*o,t[1]=f+_*o,t[5]=a*h,t[9]=S-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,f=a*d,_=o*h,S=o*d;t[0]=l*h,t[4]=_*c-f,t[8]=u*c+S,t[1]=l*d,t[5]=S*c+u,t[9]=f*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,f=a*c,_=o*l,S=o*c;t[0]=l*h,t[4]=S-u*d,t[8]=_*d+f,t[1]=d,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*d+_,t[10]=u-S*d}else if(e.order==="XZY"){let u=a*l,f=a*c,_=o*l,S=o*c;t[0]=l*h,t[4]=-d,t[8]=c*h,t[1]=u*d+S,t[5]=a*h,t[9]=f*d-_,t[2]=_*d-f,t[6]=o*h,t[10]=S*d+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(BE,e,kE)}lookAt(e,t,i){let r=this.elements;return sn.subVectors(e,t),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),Oi.crossVectors(i,sn),Oi.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),Oi.crossVectors(i,sn)),Oi.normalize(),Ja.crossVectors(sn,Oi),r[0]=Oi.x,r[4]=Ja.x,r[8]=sn.x,r[1]=Oi.y,r[5]=Ja.y,r[9]=sn.y,r[2]=Oi.z,r[6]=Ja.z,r[10]=sn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],f=i[13],_=i[2],S=i[6],p=i[10],g=i[14],E=i[3],R=i[7],A=i[11],N=i[15],M=r[0],m=r[4],x=r[8],w=r[12],b=r[1],T=r[5],O=r[9],P=r[13],I=r[2],B=r[6],V=r[10],U=r[14],Z=r[3],W=r[7],Y=r[11],ne=r[15];return s[0]=a*M+o*b+l*I+c*Z,s[4]=a*m+o*T+l*B+c*W,s[8]=a*x+o*O+l*V+c*Y,s[12]=a*w+o*P+l*U+c*ne,s[1]=h*M+d*b+u*I+f*Z,s[5]=h*m+d*T+u*B+f*W,s[9]=h*x+d*O+u*V+f*Y,s[13]=h*w+d*P+u*U+f*ne,s[2]=_*M+S*b+p*I+g*Z,s[6]=_*m+S*T+p*B+g*W,s[10]=_*x+S*O+p*V+g*Y,s[14]=_*w+S*P+p*U+g*ne,s[3]=E*M+R*b+A*I+N*Z,s[7]=E*m+R*T+A*B+N*W,s[11]=E*x+R*O+A*V+N*Y,s[15]=E*w+R*P+A*U+N*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],d=e[6],u=e[10],f=e[14],_=e[3],S=e[7],p=e[11],g=e[15],E=l*f-c*u,R=o*f-c*d,A=o*u-l*d,N=a*f-c*h,M=a*u-l*h,m=a*d-o*h;return t*(S*E-p*R+g*A)-i*(_*E-p*N+g*M)+r*(_*R-S*N+g*m)-s*(_*A-S*M+p*m)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(s*h-o*l)+r*(s*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],d=e[9],u=e[10],f=e[11],_=e[12],S=e[13],p=e[14],g=e[15],E=t*o-i*a,R=t*l-r*a,A=t*c-s*a,N=i*l-r*o,M=i*c-s*o,m=r*c-s*l,x=h*S-d*_,w=h*p-u*_,b=h*g-f*_,T=d*p-u*S,O=d*g-f*S,P=u*g-f*p,I=E*P-R*O+A*T+N*b-M*w+m*x;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/I;return e[0]=(o*P-l*O+c*T)*B,e[1]=(r*O-i*P-s*T)*B,e[2]=(S*m-p*M+g*N)*B,e[3]=(u*M-d*m-f*N)*B,e[4]=(l*b-a*P-c*w)*B,e[5]=(t*P-r*b+s*w)*B,e[6]=(p*A-_*m-g*R)*B,e[7]=(h*m-u*A+f*R)*B,e[8]=(a*O-o*b+c*x)*B,e[9]=(i*b-t*O-s*x)*B,e[10]=(_*M-S*A+g*E)*B,e[11]=(d*A-h*M-f*E)*B,e[12]=(o*w-a*T-l*x)*B,e[13]=(t*T-i*w+r*x)*B,e[14]=(S*R-_*N-p*E)*B,e[15]=(h*N-d*R+u*E)*B,this}scale(e){let t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+i,h*l-r*a,0,c*l-r*o,h*l+r*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,a){return this.set(1,i,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,d=o+o,u=s*c,f=s*h,_=s*d,S=a*h,p=a*d,g=o*d,E=l*c,R=l*h,A=l*d,N=i.x,M=i.y,m=i.z;return r[0]=(1-(S+g))*N,r[1]=(f+A)*N,r[2]=(_-R)*N,r[3]=0,r[4]=(f-A)*M,r[5]=(1-(u+g))*M,r[6]=(p+E)*M,r[7]=0,r[8]=(_+R)*m,r[9]=(p-E)*m,r[10]=(1-(u+S))*m,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let a=Pr.set(r[0],r[1],r[2]).length(),o=Pr.set(r[4],r[5],r[6]).length(),l=Pr.set(r[8],r[9],r[10]).length();s<0&&(a=-a),Tn.copy(this);let c=1/a,h=1/o,d=1/l;return Tn.elements[0]*=c,Tn.elements[1]*=c,Tn.elements[2]*=c,Tn.elements[4]*=h,Tn.elements[5]*=h,Tn.elements[6]*=h,Tn.elements[8]*=d,Tn.elements[9]*=d,Tn.elements[10]*=d,t.setFromRotationMatrix(Tn),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,r,s,a,o=vn,l=!1){let c=this.elements,h=2*s/(t-e),d=2*s/(i-r),u=(t+e)/(t-e),f=(i+r)/(i-r),_,S;if(l)_=s/(a-s),S=a*s/(a-s);else if(o===vn)_=-(a+s)/(a-s),S=-2*a*s/(a-s);else if(o===Hs)_=-a/(a-s),S=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=S,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,a,o=vn,l=!1){let c=this.elements,h=2/(t-e),d=2/(i-r),u=-(t+e)/(t-e),f=-(i+r)/(i-r),_,S;if(l)_=1/(a-s),S=a/(a-s);else if(o===vn)_=-2/(a-s),S=-(a+s)/(a-s);else if(o===Hs)_=-1/(a-s),S=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=_,c[14]=S,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Pr=new q,Tn=new St,BE=new q(0,0,0),kE=new q(1,1,1),Oi=new q,Ja=new q,sn=new q,Hf=new St,Wf=new qn,Bi=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],h=r[9],d=r[2],u=r[6],f=r[10];switch(t){case"XYZ":this._y=Math.asin(Xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Xe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Xe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Xe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Xe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Oe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Hf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Hf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Wf.setFromEuler(this),this.setFromQuaternion(Wf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Bi.DEFAULT_ORDER="XYZ";var Xs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},zE=0,Xf=new q,Dr=new qn,li=new St,Ka=new q,Ds=new q,GE=new q,VE=new qn,qf=new q(1,0,0),$f=new q(0,1,0),Yf=new q(0,0,1),Jf={type:"added"},HE={type:"removed"},Ur={type:"childadded",child:null},Yc={type:"childremoved",child:null},yn=class n extends Xn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zE++}),this.uuid=da(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new q,t=new Bi,i=new qn,r=new q(1,1,1);function s(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new St},normalMatrix:{value:new Pe}}),this.matrix=new St,this.matrixWorld=new St,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Xs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Dr.setFromAxisAngle(e,t),this.quaternion.multiply(Dr),this}rotateOnWorldAxis(e,t){return Dr.setFromAxisAngle(e,t),this.quaternion.premultiply(Dr),this}rotateX(e){return this.rotateOnAxis(qf,e)}rotateY(e){return this.rotateOnAxis($f,e)}rotateZ(e){return this.rotateOnAxis(Yf,e)}translateOnAxis(e,t){return Xf.copy(e).applyQuaternion(this.quaternion),this.position.add(Xf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qf,e)}translateY(e){return this.translateOnAxis($f,e)}translateZ(e){return this.translateOnAxis(Yf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Ka.copy(e):Ka.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),Ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(Ds,Ka,this.up):li.lookAt(Ka,Ds,this.up),this.quaternion.setFromRotationMatrix(li),r&&(li.extractRotation(r.matrixWorld),Dr.setFromRotationMatrix(li),this.quaternion.premultiply(Dr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Le("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Jf),Ur.child=e,this.dispatchEvent(Ur),Ur.child=null):Le("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(HE),Yc.child=e,this.dispatchEvent(Yc),Yc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),li.multiply(e.parent.matrixWorld)),e.applyMatrix4(li),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Jf),Ur.child=e,this.dispatchEvent(Ur),Ur.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,e,GE),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,VE,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*r,s[13]+=i-s[1]*t-s[5]*i-s[9]*r,s[14]+=r-s[2]*t-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(o=>({...o})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];s(e.shapes,d)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),d=a(e.shapes),u=a(e.skeletons),f=a(e.animations),_=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),_.length>0&&(i.nodes=_)}return i.object=r,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};yn.DEFAULT_UP=new q(0,1,0);yn.DEFAULT_MATRIX_AUTO_UPDATE=!0;yn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var or=class extends yn{constructor(){super(),this.isGroup=!0,this.type="Group"}},WE={type:"move"},jr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new or,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new or,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new or,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new q,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let S of e.hand.values()){let p=t.getJointPose(S,i),g=this._getHandJoint(c,S);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,_=.005;c.inputState.pinching&&u>f+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=f-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(WE)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new or;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Xp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},Za={h:0,s:0,l:0};function Jc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var qe=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Yt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,We.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=We.workingColorSpace){return this.r=e,this.g=t,this.b=i,We.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=We.workingColorSpace){if(e=OE(e,1),t=Xe(t,0,1),i=Xe(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=Jc(a,s,e+1/3),this.g=Jc(a,s,e),this.b=Jc(a,s,e-1/3)}return We.colorSpaceToWorking(this,r),this}setStyle(e,t=Yt){function i(s){s!==void 0&&parseFloat(s)<1&&Oe("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Oe("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);Oe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Yt){let i=Xp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Oe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=$r(e.r),this.g=$r(e.g),this.b=$r(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Yt){return We.workingToColorSpace(Wt.copy(this),e),Math.round(Xe(Wt.r*255,0,255))*65536+Math.round(Xe(Wt.g*255,0,255))*256+Math.round(Xe(Wt.b*255,0,255))}getHexString(e=Yt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=We.workingColorSpace){We.workingToColorSpace(Wt.copy(this),t);let i=Wt.r,r=Wt.g,s=Wt.b,a=Math.max(i,r,s),o=Math.min(i,r,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case i:l=(r-s)/d+(r<s?6:0);break;case r:l=(s-i)/d+2;break;case s:l=(i-r)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=We.workingColorSpace){return We.workingToColorSpace(Wt.copy(this),t),e.r=Wt.r,e.g=Wt.g,e.b=Wt.b,e}getStyle(e=Yt){We.workingToColorSpace(Wt.copy(this),e);let t=Wt.r,i=Wt.g,r=Wt.b;return e!==Yt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Li),this.setHSL(Li.h+e,Li.s+t,Li.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Li),e.getHSL(Za);let i=Hc(Li.h,Za.h,t),r=Hc(Li.s,Za.s,t),s=Hc(Li.l,Za.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Wt=new qe;qe.NAMES=Xp;var qs=class extends yn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bi,this.environmentIntensity=1,this.environmentRotation=new Bi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},wn=new q,ci=new q,Kc=new q,ui=new q,Fr=new q,Br=new q,Kf=new q,Zc=new q,jc=new q,Qc=new q,eu=new ft,tu=new ft,nu=new ft,Fi=class n{constructor(e=new q,t=new q,i=new q){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),wn.subVectors(e,t),r.cross(wn);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){wn.subVectors(r,t),ci.subVectors(i,t),Kc.subVectors(e,t);let a=wn.dot(wn),o=wn.dot(ci),l=wn.dot(Kc),c=ci.dot(ci),h=ci.dot(Kc),d=a*c-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,f=(c*l-o*h)*u,_=(a*h-o*l)*u;return s.set(1-f-_,_,f)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,ui)===null?!1:ui.x>=0&&ui.y>=0&&ui.x+ui.y<=1}static getInterpolation(e,t,i,r,s,a,o,l){return this.getBarycoord(e,t,i,r,ui)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,ui.x),l.addScaledVector(a,ui.y),l.addScaledVector(o,ui.z),l)}static getInterpolatedAttribute(e,t,i,r,s,a){return eu.setScalar(0),tu.setScalar(0),nu.setScalar(0),eu.fromBufferAttribute(e,t),tu.fromBufferAttribute(e,i),nu.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(eu,s.x),a.addScaledVector(tu,s.y),a.addScaledVector(nu,s.z),a}static isFrontFacing(e,t,i,r){return wn.subVectors(i,t),ci.subVectors(e,t),wn.cross(ci).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return wn.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),wn.cross(ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,s=this.c,a,o;Fr.subVectors(r,i),Br.subVectors(s,i),Zc.subVectors(e,i);let l=Fr.dot(Zc),c=Br.dot(Zc);if(l<=0&&c<=0)return t.copy(i);jc.subVectors(e,r);let h=Fr.dot(jc),d=Br.dot(jc);if(h>=0&&d<=h)return t.copy(r);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(Fr,a);Qc.subVectors(e,s);let f=Fr.dot(Qc),_=Br.dot(Qc);if(_>=0&&f<=_)return t.copy(s);let S=f*c-l*_;if(S<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(i).addScaledVector(Br,o);let p=h*_-f*d;if(p<=0&&d-h>=0&&f-_>=0)return Kf.subVectors(s,r),o=(d-h)/(d-h+(f-_)),t.copy(r).addScaledVector(Kf,o);let g=1/(p+S+u);return a=S*g,o=u*g,t.copy(i).addScaledVector(Fr,a).addScaledVector(Br,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ki=class{constructor(e=new q(1/0,1/0,1/0),t=new q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Cn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Cn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Cn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Cn):Cn.fromBufferAttribute(s,a),Cn.applyMatrix4(e.matrixWorld),this.expandByPoint(Cn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ja.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ja.copy(i.boundingBox)),ja.applyMatrix4(e.matrixWorld),this.union(ja)}let r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Cn),Cn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Us),Qa.subVectors(this.max,Us),kr.subVectors(e.a,Us),zr.subVectors(e.b,Us),Gr.subVectors(e.c,Us),Pi.subVectors(zr,kr),Di.subVectors(Gr,zr),ir.subVectors(kr,Gr);let t=[0,-Pi.z,Pi.y,0,-Di.z,Di.y,0,-ir.z,ir.y,Pi.z,0,-Pi.x,Di.z,0,-Di.x,ir.z,0,-ir.x,-Pi.y,Pi.x,0,-Di.y,Di.x,0,-ir.y,ir.x,0];return!iu(t,kr,zr,Gr,Qa)||(t=[1,0,0,0,1,0,0,0,1],!iu(t,kr,zr,Gr,Qa))?!1:(eo.crossVectors(Pi,Di),t=[eo.x,eo.y,eo.z],iu(t,kr,zr,Gr,Qa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Cn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Cn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},hi=[new q,new q,new q,new q,new q,new q,new q,new q],Cn=new q,ja=new ki,kr=new q,zr=new q,Gr=new q,Pi=new q,Di=new q,ir=new q,Us=new q,Qa=new q,eo=new q,rr=new q;function iu(n,e,t,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){rr.fromArray(n,s);let o=r.x*Math.abs(rr.x)+r.y*Math.abs(rr.y)+r.z*Math.abs(rr.z),l=e.dot(rr),c=t.dot(rr),h=i.dot(rr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Et=new q,to=new Ye,XE=0,Wn=class extends Xn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:XE++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=kp,this.updateRanges=[],this.gpuType=On,this.version=0,this._normalizationScale=e!==void 0?Vu(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)to.fromBufferAttribute(this,t),to.applyMatrix3(e),this.setXY(t,to.x,to.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):LE(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):PE(e,this.array)}};var $s=class extends Wn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ys=class extends Wn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Jt=class extends Wn{constructor(e,t,i){super(new Float32Array(e),t,i)}},qE=new ki,Fs=new q,ru=new q,Qr=class{constructor(e=new q,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):qE.setFromPoints(e).getCenter(i);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fs.subVectors(e,this.center);let t=Fs.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(Fs,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ru.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fs.copy(e.center).add(ru)),this.expandByPoint(Fs.copy(e.center).sub(ru))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},$E=0,xn=new St,su=new yn,Vr=new q,an=new ki,Bs=new ki,Lt=new q,mi=class n extends Xn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$E++}),this.uuid=da(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(NE(e)?Ys:$s)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Pe().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return xn.makeRotationFromQuaternion(e),this.applyMatrix4(xn),this}rotateX(e){return xn.makeRotationX(e),this.applyMatrix4(xn),this}rotateY(e){return xn.makeRotationY(e),this.applyMatrix4(xn),this}rotateZ(e){return xn.makeRotationZ(e),this.applyMatrix4(xn),this}translate(e,t,i){return xn.makeTranslation(e,t,i),this.applyMatrix4(xn),this}scale(e,t,i){return xn.makeScale(e,t,i),this.applyMatrix4(xn),this}lookAt(e){return su.lookAt(e),su.updateMatrix(),this.applyMatrix4(su.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Vr).negate(),this.translate(Vr.x,Vr.y,Vr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let r=0,s=e.length;r<s;r++){let a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(i,3))}else{let i=Math.min(e.length,t.count);for(let r=0;r<i;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&Oe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ki);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new q(-1/0,-1/0,-1/0),new q(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let s=t[i];an.setFromBufferAttribute(s),this.morphTargetsRelative?(Lt.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Lt),Lt.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Lt)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Le('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Le("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new q,1/0);return}if(e){let i=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];Bs.setFromBufferAttribute(o),this.morphTargetsRelative?(Lt.addVectors(an.min,Bs.min),an.expandByPoint(Lt),Lt.addVectors(an.max,Bs.max),an.expandByPoint(Lt)):(an.expandByPoint(Bs.min),an.expandByPoint(Bs.max))}an.getCenter(i);let r=0;for(let s=0,a=e.count;s<a;s++)Lt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(Lt));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Lt.fromBufferAttribute(o,c),l&&(Vr.fromBufferAttribute(e,c),Lt.add(Vr)),r=Math.max(r,i.distanceToSquared(Lt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Le('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Le("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,s=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Wn(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let w=0;w<i.count;w++)o[w]=new q,l[w]=new q;let h=new q,d=new q,u=new q,f=new Ye,_=new Ye,S=new Ye,p=new q,g=new q;function E(w,b,T){c[w]=c[b]=c[T]=1,h.fromBufferAttribute(i,w),d.fromBufferAttribute(i,b),u.fromBufferAttribute(i,T),f.fromBufferAttribute(s,w),_.fromBufferAttribute(s,b),S.fromBufferAttribute(s,T),d.sub(h),u.sub(h),_.sub(f),S.sub(f);let O=1/(_.x*S.y-S.x*_.y);isFinite(O)&&(p.copy(d).multiplyScalar(S.y).addScaledVector(u,-_.y).multiplyScalar(O),g.copy(u).multiplyScalar(_.x).addScaledVector(d,-S.x).multiplyScalar(O),o[w].add(p),o[b].add(p),o[T].add(p),l[w].add(g),l[b].add(g),l[T].add(g))}let R=this.groups;R.length===0&&(R=[{start:0,count:e.count}]);for(let w=0,b=R.length;w<b;++w){let T=R[w],O=T.start,P=T.count;for(let I=O,B=O+P;I<B;I+=3)E(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let A=new q,N=new q,M=new q,m=new q;function x(w){M.fromBufferAttribute(r,w),m.copy(M);let b=o[w];A.copy(b),A.sub(M.multiplyScalar(M.dot(b))).normalize(),N.crossVectors(m,b);let O=N.dot(l[w])<0?-1:1;a.setXYZW(w,A.x,A.y,A.z,O)}for(let w=0,b=i.count;w<b;++w)c[w]&&x(w);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Wn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let r=new q,s=new q,a=new q,o=new q,l=new q,c=new q,h=new q,d=new q;if(e)for(let u=0,f=e.count;u<f;u+=3){let _=e.getX(u+0),S=e.getX(u+1),p=e.getX(u+2);r.fromBufferAttribute(t,_),s.fromBufferAttribute(t,S),a.fromBufferAttribute(t,p),h.subVectors(a,s),d.subVectors(r,s),h.cross(d),o.fromBufferAttribute(i,_),l.fromBufferAttribute(i,S),c.fromBufferAttribute(i,p),o.add(h),l.add(h),c.add(h),i.setXYZ(_,o.x,o.y,o.z),i.setXYZ(S,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,f=t.count;u<f;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,s),d.subVectors(r,s),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Lt.fromBufferAttribute(e,t),Lt.normalize(),e.setXYZ(t,Lt.x,Lt.y,Lt.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),f=0,_=0;for(let S=0,p=l.length;S<p;S++){o.isInterleavedBufferAttribute?f=l[S]*o.data.stride+o.offset:f=l[S]*h;for(let g=0;g<h;g++)u[_++]=c[f++]}return new Wn(u,h,d)}if(this.index===null)return Oe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let o in r){let l=r[o],c=e(l,i);t.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=e(u,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(e.data))}h.length>0&&(r[l]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let r=e.attributes;for(let c in r){let h=r[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],d=s[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var au=new q,YE=new q,JE=new Pe,Nn=class{constructor(e=new q(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=au.subVectors(i,t).cross(YE.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let r=e.delta(au),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||JE.getNormalMatrix(e),r=this.coplanarPoint(au).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},KE=0,zi=class extends Xn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:KE++}),this.uuid=da(),this.name="",this.type="Material",this.blending=ss,this.side=Wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=xu,this.blendDst=vu,this.blendEquation=ur,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=Yr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=go,this.stencilZFail=go,this.stencilZPass=go,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Oe(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){Oe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(t){let s=r(e.textures),a=r(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Nn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Ye().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var di=new q,ou=new q,no=new q,io=new q,Lo=class{constructor(e=new q,t=new q(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,di)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=di.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(di.copy(this.origin).addScaledVector(this.direction,t),di.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){ou.copy(e).add(t).multiplyScalar(.5),no.copy(t).sub(e).normalize(),io.copy(this.origin).sub(ou);let s=e.distanceTo(t)*.5,a=-this.direction.dot(no),o=io.dot(this.direction),l=-io.dot(no),c=io.lengthSq(),h=Math.abs(1-a*a),d,u,f,_;if(h>0)if(d=a*l-o,u=a*o-l,_=s*h,d>=0)if(u>=-_)if(u<=_){let S=1/h;d*=S,u*=S,f=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u=-s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;else u<=-_?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-l),s),f=-d*d+u*(u+2*l)+c):u<=_?(d=0,u=Math.min(Math.max(-s,-l),s),f=u*(u+2*l)+c):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-l),s),f=-d*d+u*(u+2*l)+c);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),r&&r.copy(ou).addScaledVector(no,u),f}intersectSphere(e,t){if(e.radius<0)return null;di.subVectors(e.center,this.origin);let i=di.dot(this.direction),r=di.dot(di)-i*i,s=e.radius*e.radius;if(r>s)return null;let a=Math.sqrt(s-r),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(e.min.x-u.x)*c,r=(e.max.x-u.x)*c):(i=(e.max.x-u.x)*c,r=(e.min.x-u.x)*c),h>=0?(s=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),d>=0?(o=(e.min.z-u.z)*d,l=(e.max.z-u.z)*d):(o=(e.max.z-u.z)*d,l=(e.min.z-u.z)*d),i>l||o>r)||((o>i||i!==i)&&(i=o),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,di)!==null}intersectTriangle(e,t,i,r,s){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=e.x-a.x,u=e.y-a.y,f=e.z-a.z,_=t.x-a.x,S=t.y-a.y,p=t.z-a.z,g=i.x-a.x,E=i.y-a.y,R=i.z-a.z,A=Math.abs(l),N=Math.abs(c),M=Math.abs(h),m,x,w,b,T,O,P,I,B,V,U,Z;if(A>=N&&A>=M?(w=l,O=d,B=_,Z=g,l>=0?(m=c,x=h,b=u,T=f,P=S,I=p,V=E,U=R):(m=h,x=c,b=f,T=u,P=p,I=S,V=R,U=E)):N>=M?(w=c,O=u,B=S,Z=E,c>=0?(m=h,x=l,b=f,T=d,P=p,I=_,V=R,U=g):(m=l,x=h,b=d,T=f,P=_,I=p,V=g,U=R)):(w=h,O=f,B=p,Z=R,h>=0?(m=l,x=c,b=d,T=u,P=_,I=S,V=g,U=E):(m=c,x=l,b=u,T=d,P=S,I=_,V=E,U=g)),w===0)return null;let W=m/w,Y=x/w,ne=1/w,ve=b-W*O,Te=T-Y*O,K=P-W*B,_e=I-Y*B,Ee=V-W*Z,Ce=U-Y*Z,ge=Ee*_e-Ce*K,Fe=ve*Ce-Te*Ee,xt=K*Te-_e*ve;if(r){if(ge<0||Fe<0||xt<0)return null}else if((ge<0||Fe<0||xt<0)&&(ge>0||Fe>0||xt>0))return null;let Ie=ge+Fe+xt;if(Ie===0)return null;let Qe=ne*(ge*O+Fe*B+xt*Z);return(Ie>0?Qe<0:Qe>0)?null:this.at(Qe/Ie,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Po=class extends zi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bi,this.combine=yu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Zf=new St,sr=new Lo,ro=new Qr,jf=new q,so=new q,ao=new q,oo=new q,lu=new q,lo=new q,Qf=new q,co=new q,En=class extends yn{constructor(e=new mi,t=new Po){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){let o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(s&&o){lo.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],d=s[l];h!==0&&(lu.fromBufferAttribute(d,e),a?lo.addScaledVector(lu,h):lo.addScaledVector(lu.sub(t),h))}t.add(lo)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ro.copy(i.boundingSphere),ro.applyMatrix4(s),sr.copy(e.ray).recast(e.near),!(ro.containsPoint(sr.origin)===!1&&(sr.intersectSphere(ro,jf)===null||sr.origin.distanceToSquared(jf)>(e.far-e.near)**2))&&(Zf.copy(s).invert(),sr.copy(e.ray).applyMatrix4(Zf),!(i.boundingBox!==null&&sr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,sr)))}_computeIntersections(e,t,i){let r,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,S=u.length;_<S;_++){let p=u[_],g=a[p.materialIndex],E=Math.max(p.start,f.start),R=Math.min(o.count,Math.min(p.start+p.count,f.start+f.count));for(let A=E,N=R;A<N;A+=3){let M=o.getX(A),m=o.getX(A+1),x=o.getX(A+2);r=uo(this,g,e,i,c,h,d,M,m,x),r&&(r.faceIndex=Math.floor(A/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let _=Math.max(0,f.start),S=Math.min(o.count,f.start+f.count);for(let p=_,g=S;p<g;p+=3){let E=o.getX(p),R=o.getX(p+1),A=o.getX(p+2);r=uo(this,a,e,i,c,h,d,E,R,A),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,S=u.length;_<S;_++){let p=u[_],g=a[p.materialIndex],E=Math.max(p.start,f.start),R=Math.min(l.count,Math.min(p.start+p.count,f.start+f.count));for(let A=E,N=R;A<N;A+=3){let M=A,m=A+1,x=A+2;r=uo(this,g,e,i,c,h,d,M,m,x),r&&(r.faceIndex=Math.floor(A/3),r.face.materialIndex=p.materialIndex,t.push(r))}}else{let _=Math.max(0,f.start),S=Math.min(l.count,f.start+f.count);for(let p=_,g=S;p<g;p+=3){let E=p,R=p+1,A=p+2;r=uo(this,a,e,i,c,h,d,E,R,A),r&&(r.faceIndex=Math.floor(p/3),t.push(r))}}}};function ZE(n,e,t,i,r,s,a,o){let l;if(e.side===jt?l=i.intersectTriangle(a,s,r,!0,o):l=i.intersectTriangle(r,s,a,e.side===Wi,o),l===null)return null;co.copy(o),co.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(co);return c<t.near||c>t.far?null:{distance:c,point:co.clone(),object:n}}function uo(n,e,t,i,r,s,a,o,l,c){n.getVertexPosition(o,so),n.getVertexPosition(l,ao),n.getVertexPosition(c,oo);let h=ZE(n,e,t,i,so,ao,oo,Qf);if(h){let d=new q;Fi.getBarycoord(Qf,so,ao,oo,d),r&&(h.uv=Fi.getInterpolatedAttribute(r,o,l,c,d,new Ye)),s&&(h.uv1=Fi.getInterpolatedAttribute(s,o,l,c,d,new Ye)),a&&(h.normal=Fi.getInterpolatedAttribute(a,o,l,c,d,new q),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new q,materialIndex:0};Fi.getNormal(so,ao,oo,u.normal),h.face=u,h.barycoord=d}return h}var Do=class extends Zt{constructor(e=null,t=1,i=1,r,s,a,o,l,c=Pt,h=Pt,d,u){super(null,a,o,l,c,h,r,s,d,u),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ar=new Qr,jE=new Ye(.5,.5),ho=new q,lr=class{constructor(e=new Nn,t=new Nn,i=new Nn,r=new Nn,s=new Nn,a=new Nn){this.planes=[e,t,i,r,s,a]}set(e,t,i,r,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=vn,i=!1){let r=this.planes,s=e.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],d=s[5],u=s[6],f=s[7],_=s[8],S=s[9],p=s[10],g=s[11],E=s[12],R=s[13],A=s[14],N=s[15];if(r[0].setComponents(c-a,f-h,g-_,N-E).normalize(),r[1].setComponents(c+a,f+h,g+_,N+E).normalize(),r[2].setComponents(c+o,f+d,g+S,N+R).normalize(),r[3].setComponents(c-o,f-d,g-S,N-R).normalize(),i)r[4].setComponents(l,u,p,A).normalize(),r[5].setComponents(c-l,f-u,g-p,N-A).normalize();else if(r[4].setComponents(c-l,f-u,g-p,N-A).normalize(),t===vn)r[5].setComponents(c+l,f+u,g+p,N+A).normalize();else if(t===Hs)r[5].setComponents(l,u,p,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ar.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ar.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ar)}intersectsSprite(e){ar.center.set(0,0,0);let t=jE.distanceTo(e.center);return ar.radius=.7071067811865476+t,ar.applyMatrix4(e.matrixWorld),this.intersectsSphere(ar)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(ho.x=r.normal.x>0?e.max.x:e.min.x,ho.y=r.normal.y>0?e.max.y:e.min.y,ho.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ho)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ep=new St,Uo=class n{constructor(){this.coordinateSystem=vn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){let s=t[r];ep.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[r]===void 0&&(i[r]=new lr),i[r].setFromProjectionMatrix(ep,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new lr),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Js=class extends Zt{constructor(e=[],t=hr,i,r,s,a,o,l,c,h){super(e,t,i,r,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var _i=class extends Zt{constructor(e,t,i=In,r,s,a,o=Pt,l=Pt,c,h=pi,d=1){if(h!==pi&&h!==Si)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:d};super(u,r,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Zr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ks=class extends _i{constructor(e,t=In,i=hr,r,s,a=Pt,o=Pt,l,c=pi){let h={width:e,height:e,depth:1},d=[h,h,h,h,h,h];super(e,e,t,i,r,s,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Zs=class extends Zt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},es=class n extends mi{constructor(e=1,t=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};let o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,f=0;_("z","y","x",-1,-1,i,t,e,a,s,0),_("z","y","x",1,-1,i,t,-e,a,s,1),_("x","z","y",1,1,e,i,t,r,a,2),_("x","z","y",1,-1,e,i,-t,r,a,3),_("x","y","z",1,-1,e,t,i,r,s,4),_("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(d,2));function _(S,p,g,E,R,A,N,M,m,x,w){let b=A/m,T=N/x,O=A/2,P=N/2,I=M/2,B=m+1,V=x+1,U=0,Z=0,W=new q;for(let Y=0;Y<V;Y++){let ne=Y*T-P;for(let ve=0;ve<B;ve++){let Te=ve*b-O;W[S]=Te*E,W[p]=ne*R,W[g]=I,c.push(W.x,W.y,W.z),W[S]=0,W[p]=0,W[g]=M>0?1:-1,h.push(W.x,W.y,W.z),d.push(ve/m),d.push(1-Y/x),U+=1}}for(let Y=0;Y<x;Y++)for(let ne=0;ne<m;ne++){let ve=u+ne+B*Y,Te=u+ne+B*(Y+1),K=u+(ne+1)+B*(Y+1),_e=u+(ne+1)+B*Y;l.push(ve,Te,_e),l.push(Te,K,_e),Z+=6}o.addGroup(f,Z,w),f+=Z,u+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var js=class n extends mi{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};let s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(r),c=o+1,h=l+1,d=e/o,u=t/l,f=[],_=[],S=[],p=[];for(let g=0;g<h;g++){let E=g*u-a;for(let R=0;R<c;R++){let A=R*d-s;_.push(A,-E,0),S.push(0,0,1),p.push(R/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let E=0;E<o;E++){let R=E+c*g,A=E+c*(g+1),N=E+1+c*(g+1),M=E+1+c*g;f.push(R,A,M),f.push(A,N,M)}this.setIndex(f),this.setAttribute("position",new Jt(_,3)),this.setAttribute("normal",new Jt(S,3)),this.setAttribute("uv",new Jt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Qs=class n extends mi{constructor(e=1,t=32,i=16,r=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new q,u=new q,f=[],_=[],S=[],p=[];for(let g=0;g<=i;g++){let E=[],R=g/i,A=a+R*o,N=e*Math.cos(A),M=Math.sqrt(e*e-N*N),m=0;g===0&&a===0?m=.5/t:g===i&&l===Math.PI&&(m=-.5/t);for(let x=0;x<=t;x++){let w=x/t,b=r+w*s;d.x=-M*Math.cos(b),d.y=N,d.z=M*Math.sin(b),_.push(d.x,d.y,d.z),u.copy(d).normalize(),S.push(u.x,u.y,u.z),p.push(w+m,1-R),E.push(c++)}h.push(E)}for(let g=0;g<i;g++)for(let E=0;E<t;E++){let R=h[g][E+1],A=h[g][E],N=h[g+1][E],M=h[g+1][E+1];(g!==0||a>0)&&f.push(R,A,M),(g!==i-1||l<Math.PI)&&f.push(A,N,M)}this.setIndex(f),this.setAttribute("position",new Jt(_,3)),this.setAttribute("normal",new Jt(S,3)),this.setAttribute("uv",new Jt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function fr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];if(tp(r))r.isRenderTargetTexture?(Oe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(tp(r[0])){let s=[];for(let a=0,o=r.length;a<o;a++)s[a]=r[a].clone();e[t][i]=s}else e[t][i]=r.slice();else e[t][i]=r}}return e}function Xt(n){let e={};for(let t=0;t<n.length;t++){let i=fr(n[t]);for(let r in i)e[r]=i[r]}return e}function tp(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function QE(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Hu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:We.workingColorSpace}var qp={clone:fr,merge:Xt},eA=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tA=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$n=class extends zi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=eA,this.fragmentShader=tA,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fr(e.uniforms),this.uniformsGroups=QE(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let a=this.uniforms[r].value;a&&a.isTexture?t.uniforms[r]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[r]={type:"m4",value:a.toArray()}:t.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let r=e.uniforms[i];switch(this.uniforms[i]={},r.type){case"t":this.uniforms[i].value=t[r.value]||null;break;case"c":this.uniforms[i].value=new qe().setHex(r.value);break;case"v2":this.uniforms[i].value=new Ye().fromArray(r.value);break;case"v3":this.uniforms[i].value=new q().fromArray(r.value);break;case"v4":this.uniforms[i].value=new ft().fromArray(r.value);break;case"m3":this.uniforms[i].value=new Pe().fromArray(r.value);break;case"m4":this.uniforms[i].value=new St().fromArray(r.value);break;default:this.uniforms[i].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Fo=class extends $n{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Bo=class extends zi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ip,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ko=class extends zi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},ea=class extends zi{constructor(e){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new qe(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ul,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={MATCAP:""},this.color.copy(e.color),this.matcap=e.matcap,this.map=e.map,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Hr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function fo(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Gi=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],s=t[i-1];n:{e:{let a;t:{i:if(!(e<r)){for(let o=i+2;;){if(r===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=r,r=t[++i],e<r)break e}a=t.length;break t}if(!(e>=s)){let o=t[1];e<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(r=s,s=t[--i-1],e>=s)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(r=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=e*r;for(let a=0;a!==r;++a)t[a]=i[s+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},zo=class extends Gi{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uu,endingEnd:uu}}intervalChanged_(e,t,i){let r=this.parameterPositions,s=e-2,a=e+1,o=r[s],l=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case hu:s=e,o=2*t-i;break;case du:s=r.length-2,o=t+r[s]-r[s+1];break;default:s=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case hu:a=e,l=2*i-t;break;case du:a=1,l=i+r[1]-r[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,i,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,_=(i-t)/(r-t),S=_*_,p=S*_,g=-u*p+2*u*S-u*_,E=(1+u)*p+(-1.5-2*u)*S+(-.5+u)*_+1,R=(-1-f)*p+(1.5+f)*S+.5*_,A=f*p-f*S;for(let N=0;N!==o;++N)s[N]=g*a[h+N]+E*a[c+N]+R*a[l+N]+A*a[d+N];return s}},Go=class extends Gi{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(r-t),d=1-h;for(let u=0;u!==o;++u)s[u]=a[c+u]*d+a[l+u]*h;return s}},Vo=class extends Gi{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Ho=class extends Gi{interpolate_(e,t,i,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let _=(i-t)/(r-t),S=1-_;for(let p=0;p!==o;++p)s[p]=a[c+p]*S+a[l+p]*_;return s}let u=o*2,f=e-1;for(let _=0;_!==o;++_){let S=a[c+_],p=a[l+_],g=f*u+_*2,E=d[g],R=d[g+1],A=e*u+_*2,N=h[A],M=h[A+1],m=iA(i,t,E,N,r);s[_]=$p(m,S,R,M,p)}return s}};function $p(n,e,t,i,r){let s=1-n;return s*s*s*e+3*s*s*n*t+3*s*n*n*i+n*n*n*r}function nA(n,e,t,i,r){let s=1-n;return 3*s*s*(t-e)+6*s*n*(i-t)+3*n*n*(r-i)}function iA(n,e,t,i,r){let s=(n-e)/(r-e);for(let a=0;a<8;a++){let o=$p(s,e,t,i,r)-n;if(Math.abs(o)<1e-10)break;let l=nA(s,e,t,i,r);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var cn=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Hr(t,this.TimeBufferType),this.values=Hr(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Hr(e.times,Array),values:Hr(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r),fo(e.settings)&&(i.settings={inTangents:Hr(e.settings.inTangents,Array),outTangents:Hr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Vo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Go(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new zo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ho(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case zs:t=this.InterpolantFactoryMethodDiscrete;break;case wo:t=this.InterpolantFactoryMethodLinear;break;case _o:t=this.InterpolantFactoryMethodSmooth;break;case cu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Oe("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return wo;case this.InterpolantFactoryMethodSmooth:return _o;case this.InterpolantFactoryMethodBezier:return cu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e;fo(this.settings)&&(np(this.settings.inTangents,e),np(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e;fo(this.settings)&&(ip(this.settings.inTangents,e),ip(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,r=i.length,s=0,a=r-1;for(;s!==r&&i[s]<e;)++s;for(;a!==-1&&i[a]>t;)--a;if(++a,s!==0||a!==r){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=i.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Le("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,s=i.length;s===0&&(Le("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Le("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Le("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(r!==void 0&&IE(r))for(let o=0,l=r.length;o!==l;++o){let c=r[o];if(isNaN(c)){Le("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===_o,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(r)l=!0;else{let d=o*i,u=d-i,f=d+i;for(let _=0;_!==i;++_){let S=t[d+_];if(S!==t[u+_]||S!==t[f+_]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*i,u=a*i;for(let f=0;f!==i;++f)t[u+f]=t[d+f]}++a}}if(s>0){e[a]=e[s];for(let o=s*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,fo(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function np(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function ip(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}cn.prototype.ValueTypeName="";cn.prototype.TimeBufferType=Float32Array;cn.prototype.ValueBufferType=Float32Array;cn.prototype.DefaultInterpolation=wo;var Vi=class extends cn{constructor(e,t,i){super(e,t,i)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=zs;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Wo=class extends cn{constructor(e,t,i,r){super(e,t,i,r)}};Wo.prototype.ValueTypeName="color";var Xo=class extends cn{constructor(e,t,i,r){super(e,t,i,r)}};Xo.prototype.ValueTypeName="number";var qo=class extends Gi{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(r-t),c=e*o;for(let h=c+o;c!==h;c+=4)qn.slerpFlat(s,0,a,c-o,a,c,l);return s}},ta=class extends cn{constructor(e,t,i,r){super(e,t,i,r)}InterpolantFactoryMethodLinear(e){return new qo(this.times,this.values,this.getValueSize(),e)}};ta.prototype.ValueTypeName="quaternion";ta.prototype.InterpolantFactoryMethodSmooth=void 0;var Hi=class extends cn{constructor(e,t,i){super(e,t,i)}};Hi.prototype.ValueTypeName="string";Hi.prototype.ValueBufferType=Array;Hi.prototype.DefaultInterpolation=zs;Hi.prototype.InterpolantFactoryMethodLinear=void 0;Hi.prototype.InterpolantFactoryMethodSmooth=void 0;var $o=class extends cn{constructor(e,t,i,r){super(e,t,i,r)}};$o.prototype.ValueTypeName="vector";var So={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(rp(n)||(this.files[n]=e))},get:function(n){if(this.enabled!==!1&&!rp(n))return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}};function rp(n){try{let e=n.slice(n.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Yo=class{constructor(e,t,i){let r=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,s===!1&&r.onStart!==void 0&&r.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,r.onProgress!==void 0&&r.onProgress(h,a,o),a===o&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],_=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Yp=new Yo,ts=class{constructor(e){this.manager=e!==void 0?e:Yp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,s){i.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ts.DEFAULT_MATERIAL_NAME="__DEFAULT";var Wr=new WeakMap,Jo=class extends ts{constructor(e){super(e)}load(e,t,i,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=So.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0);else{let d=Wr.get(a);d===void 0&&(d=[],Wr.set(a,d)),d.push({onLoad:t,onError:r})}return a}let o=Jr("img");function l(){h(),t&&t(this);let d=Wr.get(this)||[];for(let u=0;u<d.length;u++){let f=d[u];f.onLoad&&f.onLoad(this)}Wr.delete(this),s.manager.itemEnd(e)}function c(d){h(),r&&r(d),So.remove(`image:${e}`);let u=Wr.get(this)||[];for(let f=0;f<u.length;f++){let _=u[f];_.onError&&_.onError(d)}Wr.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),So.add(`image:${e}`,o),s.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var na=class extends ts{constructor(e){super(e)}load(e,t,i,r){let s=new Zt,a=new Jo(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},i,r),s}};var po=new q,mo=new qn,Vn=new q,ia=class extends yn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new St,this.projectionMatrix=new St,this.projectionMatrixInverse=new St,this.coordinateSystem=vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(po,mo,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,Vn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(po,mo,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(po,mo,Vn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Ui=new q,sp=new Ye,ap=new Ye,on=class extends ia{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Co*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Vc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Co*2*Math.atan(Math.tan(Vc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ui.x,Ui.y).multiplyScalar(-e/Ui.z),Ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ui.x,Ui.y).multiplyScalar(-e/Ui.z)}getViewSize(e,t){return this.getViewBounds(e,sp,ap),t.subVectors(ap,sp)}setViewOffset(e,t,i,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Vc*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*i/c,r*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var ns=class extends ia{constructor(e=-1,t=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-e,a=i+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Xr=-90,qr=1,is=class extends yn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new on(Xr,qr,e,t);r.layers=this.layers,this.add(r);let s=new on(Xr,qr,e,t);s.layers=this.layers,this.add(s);let a=new on(Xr,qr,e,t);a.layers=this.layers,this.add(a);let o=new on(Xr,qr,e,t);o.layers=this.layers,this.add(o);let l=new on(Xr,qr,e,t);l.layers=this.layers,this.add(l);let c=new on(Xr,qr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,r,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===vn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Hs)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,d=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let S=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(i,0,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=S,e.setRenderTarget(i,5,r),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(d,u,f),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}},Ko=class extends on{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Wu="\\[\\]\\.:\\/",rA=new RegExp("["+Wu+"]","g"),Xu="[^"+Wu+"]",sA="[^"+Wu.replace("\\.","")+"]",aA=/((?:WC+[\/:])*)/.source.replace("WC",Xu),oA=/(WCOD+)?/.source.replace("WCOD",sA),lA=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xu),cA=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xu),uA=new RegExp("^"+aA+oA+lA+cA+"$"),hA=["material","materials","bones","map"],fu=class{constructor(e,t,i){let r=i||ot.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ot=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(rA,"")}static parseTrackName(e){let t=uA.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);hA.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Oe("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Le("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Le("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Le("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Le("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Le("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Le("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[r];if(a===void 0){let c=t.nodeName;Le("PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Le("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ot.Composite=fu;ot.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ot.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ot.prototype.GetterByBindingType=[ot.prototype._getValue_direct,ot.prototype._getValue_array,ot.prototype._getValue_arrayElement,ot.prototype._getValue_toArray];ot.prototype.SetterByBindingTypeAndVersioning=[[ot.prototype._setValue_direct,ot.prototype._setValue_direct_setNeedsUpdate,ot.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_array,ot.prototype._setValue_array_setNeedsUpdate,ot.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_arrayElement,ot.prototype._setValue_arrayElement_setNeedsUpdate,ot.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ot.prototype._setValue_fromArray,ot.prototype._setValue_fromArray_setNeedsUpdate,ot.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Nw=new Float32Array(1);var pu=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,r){let s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=r,this}};function qu(n,e,t,i){let r=dA(i);switch(t){case Pu:return n*e;case Uu:return n*e/r.components*r.byteLength;case il:return n*e/r.components*r.byteLength;case Xi:return n*e*2/r.components*r.byteLength;case rl:return n*e*2/r.components*r.byteLength;case Du:return n*e*3/r.components*r.byteLength;case Pn:return n*e*4/r.components*r.byteLength;case sl:return n*e*4/r.components*r.byteLength;case aa:case oa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case la:case ca:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ol:case cl:return Math.max(n,16)*Math.max(e,8)/4;case al:case ll:return Math.max(n,8)*Math.max(e,8)/2;case ul:case hl:case fl:case pl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case dl:case ua:case ml:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case _l:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case gl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Sl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case xl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case vl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case yl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case El:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Al:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case bl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Rl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Ml:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Tl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case wl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Cl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Nl:case Il:case Ol:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ll:case Pl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case ha:case Dl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function dA(n){switch(n){case un:case Nu:return{byteLength:1,components:1};case os:case Iu:case Ln:return{byteLength:2,components:1};case tl:case nl:return{byteLength:2,components:4};case In:case el:case On:return{byteLength:4,components:1};case Ou:case Lu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Oe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function _m(){let n=null,e=!1,t=null,i=null;function r(s,a){i=n.requestAnimationFrame(r),t(s,a)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function pA(n){let e=new WeakMap;function t(o,l){let c=o.array,h=o.usage,d=c.byteLength,u=n.createBuffer();n.bindBuffer(l,u),n.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let h=l.array,d=l.updateRanges;if(n.bindBuffer(c,o),d.length===0)n.bufferSubData(c,0,h);else{d.sort((f,_)=>f.start-_.start);let u=0;for(let f=1;f<d.length;f++){let _=d[u],S=d[f];S.start<=_.start+_.count+1?_.count=Math.max(_.count,S.start+S.count-_.start):(++u,d[u]=S)}d.length=u+1;for(let f=0,_=d.length;f<_;f++){let S=d[f];n.bufferSubData(c,S.start*h.BYTES_PER_ELEMENT,h,S.start,S.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:r,remove:s,update:a}}var mA=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,_A=`#ifdef USE_ALPHAHASH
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
#endif`,gA=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,SA=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,xA=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vA=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yA=`#ifdef USE_AOMAP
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
#endif`,EA=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,AA=`#ifdef USE_BATCHING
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
#endif`,bA=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,RA=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,MA=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,TA=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,wA=`#ifdef USE_IRIDESCENCE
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
#endif`,CA=`#ifdef USE_BUMPMAP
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
#endif`,NA=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,IA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,OA=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,LA=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,PA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,DA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,UA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,FA=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,BA=`#define PI 3.141592653589793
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
} // validated`,kA=`vec3 transformedNormal = objectNormal;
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
#endif`,zA=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,GA=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,VA=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,HA=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,WA="gl_FragColor = linearToOutputTexel( gl_FragColor );",XA=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,qA=`#ifdef USE_ENVMAP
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
#endif`,$A=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,YA=`#ifdef USE_ENVMAP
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
#endif`,JA=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,KA=`#ifdef USE_ENVMAP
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
#endif`,ZA=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jA=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,QA=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,eb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,tb=`#ifdef USE_GRADIENTMAP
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
}`,nb=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ib=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,rb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,sb=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,ab=`#ifdef USE_ENVMAP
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
#endif`,ob=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,cb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ub=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,hb=`PhysicalMaterial material;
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
#endif`,db=`uniform sampler2D dfgLUT;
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
}`,fb=`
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
#endif`,pb=`#if defined( RE_IndirectDiffuse )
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
#endif`,mb=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_b=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,gb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,yb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Eb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ab=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,bb=`#if defined( USE_POINTS_UV )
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
#endif`,Rb=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mb=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tb=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wb=`#if defined( USE_MORPHCOLORS )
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
#endif`,Cb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Nb=`#ifdef USE_MORPHTARGETS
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
#endif`,Ib=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ob=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Lb=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Pb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Db=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ub=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Fb=`#ifdef USE_NORMALMAP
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
#endif`,Bb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Vb=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Hb=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Wb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Xb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,qb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$b=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Yb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Kb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,jb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Qb=`float getShadowMask() {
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
}`,eR=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,tR=`#ifdef USE_SKINNING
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
#endif`,nR=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,iR=`#ifdef USE_SKINNING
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
#endif`,rR=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sR=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,aR=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,oR=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,lR=`#ifdef USE_TRANSMISSION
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
#endif`,cR=`#ifdef USE_TRANSMISSION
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
#endif`,uR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,dR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fR=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,pR=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,mR=`uniform sampler2D t2D;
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
}`,_R=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gR=`uniform float backgroundBlurriness;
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
}`,SR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,xR=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vR=`#include <common>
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
}`,yR=`#if DEPTH_PACKING == 3200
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
}`,ER=`#define DISTANCE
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
}`,AR=`#define DISTANCE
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
}`,bR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,RR=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,MR=`uniform float scale;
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
}`,TR=`uniform vec3 diffuse;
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
}`,wR=`#include <common>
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
}`,CR=`uniform vec3 diffuse;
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
}`,NR=`#define LAMBERT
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
}`,IR=`#define LAMBERT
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
}`,OR=`#define MATCAP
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
}`,LR=`#define MATCAP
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
}`,PR=`#define NORMAL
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
}`,DR=`#define NORMAL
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
}`,UR=`#define PHONG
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
}`,FR=`#define PHONG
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
}`,BR=`#define STANDARD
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
}`,kR=`#define STANDARD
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
}`,zR=`#define TOON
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
}`,GR=`#define TOON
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
}`,VR=`uniform float size;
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
}`,HR=`uniform vec3 diffuse;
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
}`,WR=`#include <common>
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
}`,XR=`uniform vec3 color;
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
}`,qR=`uniform float rotation;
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
}`,$R=`uniform vec3 diffuse;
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
}`,ze={alphahash_fragment:mA,alphahash_pars_fragment:_A,alphamap_fragment:gA,alphamap_pars_fragment:SA,alphatest_fragment:xA,alphatest_pars_fragment:vA,aomap_fragment:yA,aomap_pars_fragment:EA,batching_pars_vertex:AA,batching_vertex:bA,begin_vertex:RA,beginnormal_vertex:MA,bsdfs:TA,iridescence_fragment:wA,bumpmap_pars_fragment:CA,clipping_planes_fragment:NA,clipping_planes_pars_fragment:IA,clipping_planes_pars_vertex:OA,clipping_planes_vertex:LA,color_fragment:PA,color_pars_fragment:DA,color_pars_vertex:UA,color_vertex:FA,common:BA,defaultnormal_vertex:kA,displacementmap_pars_vertex:zA,displacementmap_vertex:GA,emissivemap_fragment:VA,emissivemap_pars_fragment:HA,colorspace_fragment:WA,colorspace_pars_fragment:XA,envmap_fragment:qA,envmap_common_pars_fragment:$A,envmap_pars_fragment:YA,envmap_pars_vertex:JA,envmap_physical_pars_fragment:ab,envmap_vertex:KA,fog_vertex:ZA,fog_pars_vertex:jA,fog_fragment:QA,fog_pars_fragment:eb,gradientmap_pars_fragment:tb,lightmap_pars_fragment:nb,lights_lambert_fragment:ib,lights_lambert_pars_fragment:rb,lights_pars_begin:sb,lights_toon_fragment:ob,lights_toon_pars_fragment:lb,lights_phong_fragment:cb,lights_phong_pars_fragment:ub,lights_physical_fragment:hb,lights_physical_pars_fragment:db,lights_fragment_begin:fb,lights_fragment_maps:pb,lights_fragment_end:mb,lightprobes_pars_fragment:_b,logdepthbuf_fragment:gb,logdepthbuf_pars_fragment:Sb,logdepthbuf_pars_vertex:xb,logdepthbuf_vertex:vb,map_fragment:yb,map_pars_fragment:Eb,map_particle_fragment:Ab,map_particle_pars_fragment:bb,metalnessmap_fragment:Rb,metalnessmap_pars_fragment:Mb,morphinstance_vertex:Tb,morphcolor_vertex:wb,morphnormal_vertex:Cb,morphtarget_pars_vertex:Nb,morphtarget_vertex:Ib,normal_fragment_begin:Ob,normal_fragment_maps:Lb,normal_pars_fragment:Pb,normal_pars_vertex:Db,normal_vertex:Ub,normalmap_pars_fragment:Fb,clearcoat_normal_fragment_begin:Bb,clearcoat_normal_fragment_maps:kb,clearcoat_pars_fragment:zb,iridescence_pars_fragment:Gb,opaque_fragment:Vb,packing:Hb,premultiplied_alpha_fragment:Wb,project_vertex:Xb,dithering_fragment:qb,dithering_pars_fragment:$b,roughnessmap_fragment:Yb,roughnessmap_pars_fragment:Jb,shadowmap_pars_fragment:Kb,shadowmap_pars_vertex:Zb,shadowmap_vertex:jb,shadowmask_pars_fragment:Qb,skinbase_vertex:eR,skinning_pars_vertex:tR,skinning_vertex:nR,skinnormal_vertex:iR,specularmap_fragment:rR,specularmap_pars_fragment:sR,tonemapping_fragment:aR,tonemapping_pars_fragment:oR,transmission_fragment:lR,transmission_pars_fragment:cR,uv_pars_fragment:uR,uv_pars_vertex:hR,uv_vertex:dR,worldpos_vertex:fR,background_vert:pR,background_frag:mR,backgroundCube_vert:_R,backgroundCube_frag:gR,cube_vert:SR,cube_frag:xR,depth_vert:vR,depth_frag:yR,distance_vert:ER,distance_frag:AR,equirect_vert:bR,equirect_frag:RR,linedashed_vert:MR,linedashed_frag:TR,meshbasic_vert:wR,meshbasic_frag:CR,meshlambert_vert:NR,meshlambert_frag:IR,meshmatcap_vert:OR,meshmatcap_frag:LR,meshnormal_vert:PR,meshnormal_frag:DR,meshphong_vert:UR,meshphong_frag:FR,meshphysical_vert:BR,meshphysical_frag:kR,meshtoon_vert:zR,meshtoon_frag:GR,points_vert:VR,points_frag:HR,shadow_vert:WR,shadow_frag:XR,sprite_vert:qR,sprite_frag:$R},me={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Pe},alphaMap:{value:null},alphaMapTransform:{value:new Pe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Pe}},envmap:{envMap:{value:null},envMapRotation:{value:new Pe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Pe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Pe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Pe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Pe},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Pe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Pe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Pe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Pe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Pe},alphaTest:{value:0},uvTransform:{value:new Pe}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Pe},alphaMap:{value:null},alphaMapTransform:{value:new Pe},alphaTest:{value:0}}},Zn={basic:{uniforms:Xt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Xt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Xt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Xt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Xt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new qe(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Xt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Xt([me.points,me.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Xt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Xt([me.common,me.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Xt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Xt([me.sprite,me.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Pe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Pe}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distance:{uniforms:Xt([me.common,me.displacementmap,{referencePosition:{value:new q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distance_vert,fragmentShader:ze.distance_frag},shadow:{uniforms:Xt([me.lights,me.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Zn.physical={uniforms:Xt([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Pe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Pe},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Pe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Pe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Pe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Pe},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Pe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Pe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Pe},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Pe},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Pe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Pe},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Pe}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var Fl={r:0,b:0,g:0},YR=new St,gm=new Pe;gm.set(-1,0,0,0,1,0,0,0,1);function JR(n,e,t,i,r,s){let a=new qe(0),o=r===!0?0:1,l,c,h=null,d=0,u=null;function f(E){let R=E.isScene===!0?E.background:null;if(R&&R.isTexture){let A=E.backgroundBlurriness>0;R=e.get(R,A)}return R}function _(E){let R=!1,A=f(E);A===null?p(a,o):A&&A.isColor&&(p(A,1),R=!0);let N=n.xr.getEnvironmentBlendMode();N==="additive"?t.buffers.color.setClear(0,0,0,1,s):N==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||R)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function S(E,R){let A=f(R);A&&A.isCubeTexture?(c===void 0&&(c=new En(new es(1,1,1),new $n({name:"BackgroundCubeMaterial",uniforms:fr(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(N,M,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=A,c.material.uniforms.backgroundBlurriness.value=R.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(YR.makeRotationFromEuler(R.backgroundRotation)).transpose(),A.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(gm),c.material.toneMapped=We.getTransfer(A.colorSpace)!==Ze,(h!==A||d!==A.version||u!==n.toneMapping)&&(c.material.needsUpdate=!0,h=A,d=A.version,u=n.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):A&&A.isTexture&&(l===void 0&&(l=new En(new js(2,2),new $n({name:"BackgroundMaterial",uniforms:fr(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:Wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=A,l.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,l.material.toneMapped=We.getTransfer(A.colorSpace)!==Ze,A.matrixAutoUpdate===!0&&A.updateMatrix(),l.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||d!==A.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,h=A,d=A.version,u=n.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function p(E,R){E.getRGB(Fl,Hu(n)),t.buffers.color.setClear(Fl.r,Fl.g,Fl.b,R,s)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(E,R=1){a.set(E),o=R,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,p(a,o)},render:_,addToRenderList:S,dispose:g}}function KR(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=u(null),s=r,a=!1;function o(T,O,P,I,B){let V=!1,U=d(T,I,P,O);s!==U&&(s=U,c(s.object)),V=f(T,I,P,B),V&&_(T,I,P,B),B!==null&&e.update(B,n.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,A(T,O,P,I),B!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(B).buffer))}function l(){return n.createVertexArray()}function c(T){return n.bindVertexArray(T)}function h(T){return n.deleteVertexArray(T)}function d(T,O,P,I){let B=I.wireframe===!0,V=i[O.id];V===void 0&&(V={},i[O.id]=V);let U=T.isInstancedMesh===!0?T.id:0,Z=V[U];Z===void 0&&(Z={},V[U]=Z);let W=Z[P.id];W===void 0&&(W={},Z[P.id]=W);let Y=W[B];return Y===void 0&&(Y=u(l()),W[B]=Y),Y}function u(T){let O=[],P=[],I=[];for(let B=0;B<t;B++)O[B]=0,P[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:P,attributeDivisors:I,object:T,attributes:{},index:null}}function f(T,O,P,I){let B=s.attributes,V=O.attributes,U=0,Z=P.getAttributes();for(let W in Z)if(Z[W].location>=0){let ne=B[W],ve=V[W];if(ve===void 0&&(W==="instanceMatrix"&&T.instanceMatrix&&(ve=T.instanceMatrix),W==="instanceColor"&&T.instanceColor&&(ve=T.instanceColor)),ne===void 0||ne.attribute!==ve||ve&&ne.data!==ve.data)return!0;U++}return s.attributesNum!==U||s.index!==I}function _(T,O,P,I){let B={},V=O.attributes,U=0,Z=P.getAttributes();for(let W in Z)if(Z[W].location>=0){let ne=V[W];ne===void 0&&(W==="instanceMatrix"&&T.instanceMatrix&&(ne=T.instanceMatrix),W==="instanceColor"&&T.instanceColor&&(ne=T.instanceColor));let ve={};ve.attribute=ne,ne&&ne.data&&(ve.data=ne.data),B[W]=ve,U++}s.attributes=B,s.attributesNum=U,s.index=I}function S(){let T=s.newAttributes;for(let O=0,P=T.length;O<P;O++)T[O]=0}function p(T){g(T,0)}function g(T,O){let P=s.newAttributes,I=s.enabledAttributes,B=s.attributeDivisors;P[T]=1,I[T]===0&&(n.enableVertexAttribArray(T),I[T]=1),B[T]!==O&&(n.vertexAttribDivisor(T,O),B[T]=O)}function E(){let T=s.newAttributes,O=s.enabledAttributes;for(let P=0,I=O.length;P<I;P++)O[P]!==T[P]&&(n.disableVertexAttribArray(P),O[P]=0)}function R(T,O,P,I,B,V,U){U===!0?n.vertexAttribIPointer(T,O,P,B,V):n.vertexAttribPointer(T,O,P,I,B,V)}function A(T,O,P,I){S();let B=I.attributes,V=P.getAttributes(),U=O.defaultAttributeValues;for(let Z in V){let W=V[Z];if(W.location>=0){let Y=B[Z];if(Y===void 0&&(Z==="instanceMatrix"&&T.instanceMatrix&&(Y=T.instanceMatrix),Z==="instanceColor"&&T.instanceColor&&(Y=T.instanceColor)),Y!==void 0){let ne=Y.normalized,ve=Y.itemSize,Te=e.get(Y);if(Te===void 0)continue;let K=Te.buffer,_e=Te.type,Ee=Te.bytesPerElement,Ce=_e===n.INT||_e===n.UNSIGNED_INT||Y.gpuType===el;if(Y.isInterleavedBufferAttribute){let ge=Y.data,Fe=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,xt=Y.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let Ie=0;Ie<W.locationSize;Ie++)g(W.location+Ie,ge.meshPerAttribute);T.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Ie=0;Ie<W.locationSize;Ie++)p(W.location+Ie);n.bindBuffer(n.ARRAY_BUFFER,K);for(let Ie=0;Ie<W.locationSize;Ie++)R(W.location+Ie,ve/W.locationSize,_e,ne,Fe*Ee,(xt+ve/W.locationSize*Ie)*Ee,Ce)}else{if(Y.isInstancedBufferAttribute){for(let ge=0;ge<W.locationSize;ge++)g(W.location+ge,Y.meshPerAttribute);T.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let ge=0;ge<W.locationSize;ge++)p(W.location+ge);n.bindBuffer(n.ARRAY_BUFFER,K);for(let ge=0;ge<W.locationSize;ge++)R(W.location+ge,ve/W.locationSize,_e,ne,ve*Ee,ve/W.locationSize*ge*Ee,Ce)}}else if(U!==void 0){let ne=U[Z];if(ne!==void 0)switch(ne.length){case 2:n.vertexAttrib2fv(W.location,ne);break;case 3:n.vertexAttrib3fv(W.location,ne);break;case 4:n.vertexAttrib4fv(W.location,ne);break;default:n.vertexAttrib1fv(W.location,ne)}}}}E()}function N(){w();for(let T in i){let O=i[T];for(let P in O){let I=O[P];for(let B in I){let V=I[B];for(let U in V)h(V[U].object),delete V[U];delete I[B]}}delete i[T]}}function M(T){if(i[T.id]===void 0)return;let O=i[T.id];for(let P in O){let I=O[P];for(let B in I){let V=I[B];for(let U in V)h(V[U].object),delete V[U];delete I[B]}}delete i[T.id]}function m(T){for(let O in i){let P=i[O];for(let I in P){let B=P[I];if(B[T.id]===void 0)continue;let V=B[T.id];for(let U in V)h(V[U].object),delete V[U];delete B[T.id]}}}function x(T){for(let O in i){let P=i[O],I=T.isInstancedMesh===!0?T.id:0,B=P[I];if(B!==void 0){for(let V in B){let U=B[V];for(let Z in U)h(U[Z].object),delete U[Z];delete B[V]}delete P[I],Object.keys(P).length===0&&delete i[O]}}}function w(){b(),a=!0,s!==r&&(s=r,c(s.object))}function b(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:w,resetDefaultState:b,dispose:N,releaseStatesOfGeometry:M,releaseStatesOfObject:x,releaseStatesOfProgram:m,initAttributes:S,enableAttribute:p,disableUnusedAttributes:E}}function ZR(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let u=0;for(let f=0;f<h;f++)u+=c[f];t.update(u,i,1)}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function jR(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let m=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(m){return!(m!==Pn&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let x=m===Ln&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==un&&m!==On&&!x&&i.convert(m)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(m){if(m==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Oe("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&d===!1;t.reversedDepthBuffer===!0&&d===!1&&Oe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&d===!0&&Oe("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),E=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),R=n.getParameter(n.MAX_VARYING_VECTORS),A=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),N=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:_,maxTextureSize:S,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:E,maxVaryings:R,maxFragmentUniforms:A,maxSamples:N,samples:M}}function QR(n){let e=this,t=null,i=0,r=!1,s=!1,a=new Nn,o=new Pe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let f=d.length!==0||u||i!==0||r;return r=u,i=d.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,u){t=h(d,u,0)},this.setState=function(d,u,f){let _=d.clippingPlanes,S=d.clipIntersection,p=d.clipShadows,g=n.get(d);if(!r||_===null||_.length===0||s&&!p)s?h(null):c();else{let E=s?0:i,R=E*4,A=g.clippingState||null;l.value=A,A=h(_,u,R,f);for(let N=0;N!==R;++N)A[N]=t[N];g.clippingState=A,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=E}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(d,u,f,_){let S=d!==null?d.length:0,p=null;if(S!==0){if(p=l.value,_!==!0||p===null){let g=f+S*4,E=u.matrixWorldInverse;o.getNormalMatrix(E),(p===null||p.length<g)&&(p=new Float32Array(g));for(let R=0,A=f;R!==S;++R,A+=4)a.copy(d[R]).applyMatrix4(E,o),a.normal.toArray(p,A),p[A+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=S,e.numIntersection=0,p}}var ma=class extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new Js(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new es(5,5,5),s=new $n({name:"CubemapFromEquirect",uniforms:fr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:jt,blending:cr});s.uniforms.tEquirect.value=t;let a=new En(r,s),o=t.minFilter;return t.minFilter===gi&&(t.minFilter=Kt),new is(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,r);e.setRenderTarget(s)}},Jp=256,eM=3,tM=20,Sm=256,xm=16,nM=3,iM=new q,rM=new qe,kl=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new is(1,10,null),this._boxMesh=new En(new es(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){let{size:a=256,position:o=iM}=s,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,f=l.autoClearDepth,_=l.autoClearStencil,S=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,S===null&&(e.background=l.getClearColor(rM));let p=new is(i,r,h);return p.position.copy(o),p.update(l,e),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=f,l.autoClearStencil=_,e.background=S,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Zp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Jp,Wp(e))}_fromTexture(e,t){e.mapping===hr||e.mapping===as?this._setSize(e.image.length===0?Jp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=Kp(e,!1,!1),i=Math.log2(e)-eM;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Kp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let r=this._boxMesh,s=this._cubeCamera;r.material=i,s.renderTarget=e,s.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===hr||e.mapping===as?(this._cubemapMaterial===null&&(this._cubemapMaterial=jp()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Zp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=sM(),this._integrationMaterial=aM());let t=this._cubeSize,i=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/xm);for(let a=0;a<=i;a++){let o=n.lodToRoughness(a,i);if(a>i-nM)s.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(Sm*Math.pow(o,4)))+.5:0;r.roughness.value=o,r.lodBias.value=l,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=oM());let i=this._blurMaterial,r=i.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,i),r.envMap.value=e.texture,this._renderCube(s,0,i)}};function Kp(n,e,t){return new ma(n,{minFilter:gi,generateMipmaps:e,type:Ln,colorSpace:Gs,depthBuffer:t})}function _a(n,e,t){return new $n({name:n,uniforms:e,vertexShader:ze.cube_vert,fragmentShader:t,side:jt,blending:cr,depthTest:!1,depthWrite:!1})}function sM(){return _a("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Sm}u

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
	`)}function aM(){return _a("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:xm}},`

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
	`)}function oM(){return _a("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${tM}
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
	`)}function Zp(){return _a("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function jp(){return _a("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function lM(n){let e=new WeakMap,t=new WeakMap,i=null;function r(u,f=!1){return u==null?null:f?a(u):s(u)}function s(u){if(u&&u.isTexture){let f=u.mapping;if(f===Zo||f===jo)if(e.has(u)){let _=e.get(u).texture;return o(_,u.mapping)}else{let _=u.image;if(_&&_.height>0){let S=new ma(_.height);return S.fromEquirectangularTexture(n,u),e.set(u,S),u.addEventListener("dispose",c),o(S.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,_=f===Zo||f===jo,S=f===hr||f===as;if(_||S){let p=t.get(u),g=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return i===null&&(i=new kl(n)),p=_?i.fromEquirectangular(u,p):i.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),p.texture;if(p!==void 0)return p.texture;{let E=u.image;return _&&E&&E.height>0||S&&E&&l(E)?(i===null&&(i=new kl(n)),p=_?i.fromEquirectangular(u):i.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),u.addEventListener("dispose",h),p.texture):null}}}return u}function o(u,f){return f===Zo?u.mapping=hr:f===jo&&(u.mapping=as),u}function l(u){let f=0,_=6;for(let S=0;S<_;S++)u[S]!==void 0&&f++;return f===_}function c(u){let f=u.target;f.removeEventListener("dispose",c);let _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function h(u){let f=u.target;f.removeEventListener("dispose",h);let _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:d}}function cM(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let r=t(i);return r===null&&ks("WebGLRenderer: "+i+" extension not supported."),r}}}function uM(n,e,t,i){let r={},s=new WeakMap,a=new FinalizationRegistry(_=>delete r[_]);function o(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(let p in _.attributes)e.remove(_.attributes[p]);_.removeEventListener("dispose",o),delete r[_.id],a.unregister(_);let S=s.get(_);S&&(e.remove(S),s.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,S){return r[S.id]!==void 0||(S.addEventListener("dispose",o),r[S.id]=new WeakRef(S),a.register(S,S.id,S),t.memory.geometries++),S}function h(_){let S=_.attributes;for(let p in S)e.update(S[p],n.ARRAY_BUFFER)}function d(_){let S=_.index,p=_.attributes.position,g=0;if(p===void 0)return;let E=S!==null?S.array.length:p.array.length/3-1,R=p.count>=65535?Ys:$s,A=new R(Math.ceil(E/3)*6,1),N=A.array;if(S!==null){let m=S.array;g=S.version;for(let x=0,w=0;x<E;x+=3){let b=m[x+0],T=m[x+1],O=m[x+2];N[w++]=b,N[w++]=T,N[w++]=T,N[w++]=O,N[w++]=O,N[w++]=b}}else{g=p.version;for(let m=0,x=0;m<E;m+=3){let w=m+0,b=m+1,T=m+2;N[x++]=w,N[x++]=b,N[x++]=b,N[x++]=T,N[x++]=T,N[x++]=w}}A.version=g;let M=s.get(_);M&&e.remove(M),s.set(_,A)}function u(_){let S=s.get(_);if(S){let p=_.index;p!==null&&S.version<p.version&&d(_)}else d(_);return s.get(_)}function f(){for(let _ in r){let S=r[_].deref();S!==void 0&&l(S)}}return{get:c,update:h,getWireframeAttribute:u,dispose:f}}function hM(n,e,t){let i;function r(d){i=d}let s,a;function o(d){s=d.type,a=d.bytesPerElement}function l(d,u){n.drawElements(i,u,s,d*a),t.update(u,i,1)}function c(d,u,f){f!==0&&(n.drawElementsInstanced(i,u,s,d*a,f),t.update(u,i,f))}function h(d,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,u,0,s,d,0,f);let S=0;for(let p=0;p<f;p++)S+=u[p];t.update(S,i,1)}this.setMode=r,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function dM(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(s/3);break;case n.LINES:t.lines+=o*(s/2);break;case n.LINE_STRIP:t.lines+=o*(s-1);break;case n.LINE_LOOP:t.lines+=o*s;break;case n.POINTS:t.points+=o*s;break;default:Le("WebGLInfo: Unknown draw mode:",a);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function fM(n,e,t){let i=new WeakMap,r=new ft;function s(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=i.get(o);if(u===void 0||u.count!==d){let w=function(){m.dispose(),i.delete(o),o.removeEventListener("dispose",w)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],E=o.morphAttributes.color||[],R=0;f===!0&&(R=1),_===!0&&(R=2),S===!0&&(R=3);let A=o.attributes.position.count*R,N=1;A>e.maxTextureSize&&(N=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);let M=new Float32Array(A*N*4*d),m=new Ws(M,A,N,d);m.type=On,m.needsUpdate=!0;let x=R*4;for(let b=0;b<d;b++){let T=p[b],O=g[b],P=E[b],I=A*N*4*b;for(let B=0;B<T.count;B++){let V=B*x;f===!0&&(r.fromBufferAttribute(T,B),M[I+V+0]=r.x,M[I+V+1]=r.y,M[I+V+2]=r.z,M[I+V+3]=0),_===!0&&(r.fromBufferAttribute(O,B),M[I+V+4]=r.x,M[I+V+5]=r.y,M[I+V+6]=r.z,M[I+V+7]=0),S===!0&&(r.fromBufferAttribute(P,B),M[I+V+8]=r.x,M[I+V+9]=r.y,M[I+V+10]=r.z,M[I+V+11]=P.itemSize===4?r.w:1)}}u={count:d,texture:m,size:new Ye(A,N)},i.set(o,u),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let f=0;for(let S=0;S<c.length;S++)f+=c[S];let _=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",_),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:s}}function pM(n,e,t,i,r){let s=new WeakMap;function a(c){let h=r.render.frame,d=c.geometry,u=e.get(c,d);if(s.get(u)!==h&&(e.update(u),s.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==h&&(f.update(),s.set(f,h))}return u}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var mM={[Eu]:"LINEAR_TONE_MAPPING",[Au]:"REINHARD_TONE_MAPPING",[bu]:"CINEON_TONE_MAPPING",[Ru]:"ACES_FILMIC_TONE_MAPPING",[Tu]:"AGX_TONE_MAPPING",[wu]:"NEUTRAL_TONE_MAPPING",[Mu]:"CUSTOM_TONE_MAPPING"};function _M(n,e,t,i,r,s){let a=new ln(e,t,{type:n,depthBuffer:r,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new mi;h.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let d=new Fo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new En(h,d),f=new ns(-1,1,1,-1,0,1),_=null,S=null,p=!1,g,E=null,R=[],A=!1;this.setSize=function(N,M){a.setSize(N,M),o!==null&&o.setSize(N,M),l!==null&&l.setSize(N,M);for(let m=0;m<R.length;m++){let x=R[m];x.setSize&&x.setSize(N,M)}},this.setEffects=function(N){R=N,A=R.length>0&&R[0].isRenderPass===!0;let M=a.width,m=a.height;R.length>0&&o===null&&(o=new ln(M,m,{type:Ln,depthBuffer:!1,stencilBuffer:!1}),l=new ln(M,m,{type:Ln,depthBuffer:!1,stencilBuffer:!1}));let x=r===!0&&R.some(w=>w.needsDepthTexture===!0);x!==(a.depthTexture!==null)&&(x===!0&&c===null&&(c=new _i(M,m),s===!0&&(c.format=Si,c.type=dr)),a.dispose(),a.depthTexture=x?c:null,a.resolveDepthBuffer=x,a.storeMultisampledDepthBuffer=x);for(let w=0;w<R.length;w++){let b=R[w];b.setSize&&b.setSize(M,m),x&&b.needsDepthTexture===!0&&b.setDepthTexture&&b.setDepthTexture(c)}},this.begin=function(N,M){if(p||N.toneMapping===Jn&&R.length===0)return!1;if(E=M,M!==null){let m=M.width,x=M.height;(a.width!==m||a.height!==x)&&this.setSize(m,x)}return A===!1&&N.setRenderTarget(a),g=N.toneMapping,N.toneMapping=Jn,!0},this.hasRenderPass=function(){return A},this.end=function(N,M){N.toneMapping=g,p=!0;let m=a,x=o;for(let w=0;w<R.length;w++){let b=R[w];b.enabled!==!1&&(b.render(N,x,m,M),b.needsSwap!==!1&&(m=x,x=x===o?l:o))}if(_!==N.outputColorSpace||S!==N.toneMapping){_=N.outputColorSpace,S=N.toneMapping,d.defines={},We.getTransfer(_)===Ze&&(d.defines.SRGB_TRANSFER="");let w=mM[S];w&&(d.defines[w]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=m.texture,N.setRenderTarget(E),N.render(u,f),E=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),h.dispose(),d.dispose()}}var vm=new Zt,ym=new _i(1,1),Em=new Ks(1),Am=new Ws,bm=new Oo,Rm=new Js,Qp=[],em=[],tm=new Float32Array(16),nm=new Float32Array(9),im=new Float32Array(4);function cs(n,e,t){let i=n[0];if(i<=0||i>0)return n;let r=e*t,s=Qp[r];if(s===void 0&&(s=new Float32Array(r),Qp[r]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(s,o)}return s}function Mt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Tt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Gl(n,e){let t=em[e];t===void 0&&(t=new Int32Array(e),em[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function gM(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function SM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2fv(this.addr,e),Tt(t,e)}}function xM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;n.uniform3fv(this.addr,e),Tt(t,e)}}function vM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4fv(this.addr,e),Tt(t,e)}}function yM(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(Mt(t,i))return;im.set(i),n.uniformMatrix2fv(this.addr,!1,im),Tt(t,i)}}function EM(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(Mt(t,i))return;nm.set(i),n.uniformMatrix3fv(this.addr,!1,nm),Tt(t,i)}}function AM(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(Mt(t,i))return;tm.set(i),n.uniformMatrix4fv(this.addr,!1,tm),Tt(t,i)}}function bM(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function RM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2iv(this.addr,e),Tt(t,e)}}function MM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3iv(this.addr,e),Tt(t,e)}}function TM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4iv(this.addr,e),Tt(t,e)}}function wM(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function CM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2uiv(this.addr,e),Tt(t,e)}}function NM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3uiv(this.addr,e),Tt(t,e)}}function IM(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4uiv(this.addr,e),Tt(t,e)}}function Vl(n){return n.version===0&&(n.compareFunction=ku,n.needsUpdate=!0),n}function OM(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?s=Vl(ym):s=vm,t.setTexture2D(e||s,r)}function LM(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||bm,r)}function PM(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_CUBE_SHADOW?s=Vl(Em):s=Rm,t.setTextureCube(e||s,r)}function DM(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Am,r)}function UM(n){switch(n){case 5126:return gM;case 35664:return SM;case 35665:return xM;case 35666:return vM;case 35674:return yM;case 35675:return EM;case 35676:return AM;case 5124:case 35670:return bM;case 35667:case 35671:return RM;case 35668:case 35672:return MM;case 35669:case 35673:return TM;case 5125:return wM;case 36294:return CM;case 36295:return NM;case 36296:return IM;case 35678:case 36198:case 36298:case 36306:case 35682:return OM;case 35679:case 36299:case 36307:return LM;case 35680:case 36300:case 36308:case 36293:return PM;case 36289:case 36303:case 36311:case 36292:return DM}}function FM(n,e){n.uniform1fv(this.addr,e)}function BM(n,e){let t=cs(e,this.size,2);n.uniform2fv(this.addr,t)}function kM(n,e){let t=cs(e,this.size,3);n.uniform3fv(this.addr,t)}function zM(n,e){let t=cs(e,this.size,4);n.uniform4fv(this.addr,t)}function GM(n,e){let t=cs(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function VM(n,e){let t=cs(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function HM(n,e){let t=cs(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function WM(n,e){n.uniform1iv(this.addr,e)}function XM(n,e){n.uniform2iv(this.addr,e)}function qM(n,e){n.uniform3iv(this.addr,e)}function $M(n,e){n.uniform4iv(this.addr,e)}function YM(n,e){n.uniform1uiv(this.addr,e)}function JM(n,e){n.uniform2uiv(this.addr,e)}function KM(n,e){n.uniform3uiv(this.addr,e)}function ZM(n,e){n.uniform4uiv(this.addr,e)}function jM(n,e,t){let i=this.cache,r=e.length,s=Gl(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Tt(i,s));let a;this.type===n.SAMPLER_2D_SHADOW?a=Vl(ym):a=vm;for(let o=0;o!==r;++o)t.setTexture2D(e[o]||a,s[o])}function QM(n,e,t){let i=this.cache,r=e.length,s=Gl(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Tt(i,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||bm,s[a])}function eT(n,e,t){let i=this.cache,r=e.length,s=Gl(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Tt(i,s));let a;this.type===n.SAMPLER_CUBE_SHADOW?a=Vl(Em):a=Rm;for(let o=0;o!==r;++o)t.setTextureCube(e[o]||a,s[o])}function tT(n,e,t){let i=this.cache,r=e.length,s=Gl(t,r);Mt(i,s)||(n.uniform1iv(this.addr,s),Tt(i,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Am,s[a])}function nT(n){switch(n){case 5126:return FM;case 35664:return BM;case 35665:return kM;case 35666:return zM;case 35674:return GM;case 35675:return VM;case 35676:return HM;case 5124:case 35670:return WM;case 35667:case 35671:return XM;case 35668:case 35672:return qM;case 35669:case 35673:return $M;case 5125:return YM;case 36294:return JM;case 36295:return KM;case 36296:return ZM;case 35678:case 36198:case 36298:case 36306:case 35682:return jM;case 35679:case 36299:case 36307:return QM;case 35680:case 36300:case 36308:case 36293:return eT;case 36289:case 36303:case 36311:case 36292:return tT}}var Ju=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=UM(t.type)}},Ku=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=nT(t.type)}},Zu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let r=this.seq;for(let s=0,a=r.length;s!==a;++s){let o=r[s];o.setValue(e,t[o.id],i)}}},$u=/(\w+)(\])?(\[|\.)?/g;function rm(n,e){n.seq.push(e),n.map[e.id]=e}function iT(n,e,t){let i=n.name,r=i.length;for($u.lastIndex=0;;){let s=$u.exec(i),a=$u.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===r){rm(t,c===void 0?new Ju(o,n,e):new Ku(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new Zu(o),rm(t,d)),t=d}}}var ls=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);iT(o,l,this)}let r=[],s=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(a):s.push(a);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,i,r){let s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){let r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){let i=[];for(let r=0,s=e.length;r!==s;++r){let a=e[r];a.id in t&&i.push(a)}return i}};function sm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var rT=37297,sT=0;function aT(n,e){let t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=r;a<s;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var am=new Pe;function oT(n){We._getMatrix(am,We.workingColorSpace,n);let e=`mat3( ${am.elements.map(t=>t.toFixed(4))} )`;switch(We.getTransfer(n)){case Vs:return[e,"LinearTransferOETF"];case Ze:return[e,"sRGBTransferOETF"];default:return Oe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function om(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+s+`

`+aT(n.getShaderSource(e),o)}else return s}function lT(n,e){let t=oT(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var cT={[Eu]:"Linear",[Au]:"Reinhard",[bu]:"Cineon",[Ru]:"ACESFilmic",[Tu]:"AgX",[wu]:"Neutral",[Mu]:"Custom"};function uT(n,e){let t=cT[e];return t===void 0?(Oe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Bl=new q;function hT(){We.getLuminanceCoefficients(Bl);let n=Bl.x.toFixed(4),e=Bl.y.toFixed(4),t=Bl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function dT(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(pa).join(`
`)}function fT(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function pT(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(e,r),a=s.name,o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function pa(n){return n!==""}function lm(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function cm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var mT=/^[ \t]*#include +<([\w\d./]+)>/gm;function ju(n){return n.replace(mT,_T)}function _T(n,e){let t=ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return ju(t)}var gT=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function um(n){return n.replace(gT,ST)}function ST(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function hm(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var xT={[ra]:"SHADOWMAP_TYPE_PCF",[rs]:"SHADOWMAP_TYPE_VSM"};function vT(n){return xT[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var yT={[as]:"ENVMAP_MODE_REFRACTION"};function ET(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":yT[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var AT={[yu]:"ENVMAP_BLENDING_MULTIPLY",[wp]:"ENVMAP_BLENDING_MIX",[Cp]:"ENVMAP_BLENDING_ADD"};function bT(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":AT[n.combine]||"ENVMAP_BLENDING_NONE"}function RT(n,e,t,i){let r=n.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=vT(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=ET(t),d=bT(t),u=dT(t),f=fT(s),_=r.createProgram(),S,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(S=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(pa).join(`
`),S.length>0&&(S+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(pa).join(`
`),p.length>0&&(p+=`
`)):(S=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(pa).join(`
`),p=[hm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Jn?"#define TONE_MAPPING":"",t.toneMapping!==Jn?ze.tonemapping_pars_fragment:"",t.toneMapping!==Jn?uT("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,lT("linearToOutputTexel",t.outputColorSpace),hT(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(pa).join(`
`)),a=ju(a),a=lm(a,t),a=cm(a,t),o=ju(o),o=lm(o,t),o=cm(o,t),a=um(a),o=um(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,S=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,p=["#define varying in",t.glslVersion===zu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===zu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let E=g+S+a,R=g+p+o,A=sm(r,r.VERTEX_SHADER,E),N=sm(r,r.FRAGMENT_SHADER,R);r.attachShader(_,A),r.attachShader(_,N),t.index0AttributeName!==void 0?r.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function M(b){if(n.debug.checkShaderErrors){let T=r.getProgramInfoLog(_)||"",O=r.getShaderInfoLog(A)||"",P=r.getShaderInfoLog(N)||"",I=T.trim(),B=O.trim(),V=P.trim(),U=!0,Z=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,A,N);else{let W=om(r,A,"vertex"),Y=om(r,N,"fragment");Le("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+I+`
`+W+`
`+Y)}else I!==""?Oe("WebGLProgram: Program Info Log:",I):(B===""||V==="")&&(Z=!1);Z&&(b.diagnostics={runnable:U,programLog:I,vertexShader:{log:B,prefix:S},fragmentShader:{log:V,prefix:p}})}r.deleteShader(A),r.deleteShader(N),m=new ls(r,_),x=pT(r,_)}let m;this.getUniforms=function(){return m===void 0&&M(this),m};let x;this.getAttributes=function(){return x===void 0&&M(this),x};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=r.getProgramParameter(_,rT)),w},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=sT++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=A,this.fragmentShader=N,this}var MT=0,Qu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new eh(e),t.set(e,i)),i}},eh=class{constructor(e){this.id=MT++,this.code=e,this.usedTimes=0}};function TT(n){return n===Xi||n===ua||n===ha}function wT(n,e,t,i,r,s){let a=new Xs,o=new Qu,l=new Set,c=[],h=new Map,d=i.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){return l.add(m),m===0?"uv":`uv${m}`}function _(m,x,w,b,T,O){let P=b.fog,I=T.geometry,B=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?b.environment:null,V=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,U=e.get(m.envMap||B,V),Z=u[m.type],W=i.precision;m.precision!==null&&(W=i.getMaxPrecision(m.precision),W!==m.precision&&Oe("WebGLProgram.getParameters:",m.precision,"not supported, using",W,"instead."));let Y=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ne=Y!==void 0?Y.length:0,ve=0;I.morphAttributes.position!==void 0&&(ve=1),I.morphAttributes.normal!==void 0&&(ve=2),I.morphAttributes.color!==void 0&&(ve=3);let Te,K,_e,Ee;if(Z){let pe=Zn[Z];Te=pe.vertexShader,K=pe.fragmentShader}else{Te=m.vertexShader,K=m.fragmentShader;let pe=o.getVertexShaderStage(m),et=o.getFragmentShaderStage(m);o.update(m,pe,et),_e=pe.id,Ee=et.id}let Ce=n.getRenderTarget(),ge=n.state.buffers.depth.getReversed(),Fe=T.isInstancedMesh===!0,xt=T.isBatchedMesh===!0,Ie=!!m.map,Qe=!!m.matcap,nt=!!U,Ge=nt&&U.isPMREMTexture===!0,Ut=!!m.aoMap,At=!!m.lightMap,nn=!!m.bumpMap&&m.wireframe===!1,ht=!!m.normalMap,Bn=!!m.displacementMap,Nt=!!m.emissiveMap,pn=!!m.metalnessMap,mn=!!m.roughnessMap,_n=m.anisotropy>0,F=m.clearcoat>0,gn=m.diffuseRoughness>0,ct=m.dispersion>0,ut=m.retroreflectivity>0,fe=m.iridescence>0,bt=m.sheen>0,Ne=m.transmission>0,De=_n&&!!m.anisotropyMap,C=F&&!!m.clearcoatMap,v=F&&!!m.clearcoatNormalMap,z=F&&!!m.clearcoatRoughnessMap,ie=gn&&!!m.diffuseRoughnessMap,te=fe&&!!m.iridescenceMap,ae=fe&&!!m.iridescenceThicknessMap,he=bt&&!!m.sheenColorMap,J=bt&&!!m.sheenRoughnessMap,j=!!m.specularMap,le=!!m.specularColorMap,L=!!m.specularIntensityMap,ee=Ne&&!!m.transmissionMap,$=Ne&&!!m.thicknessMap,ce=!!m.gradientMap,se=!!m.alphaMap,oe=m.alphaTest>0,Me=!!m.alphaHash,ke=!!m.extensions,re=Jn;m.toneMapped&&(Ce===null||Ce.isXRRenderTarget===!0)&&(re=n.toneMapping);let we=Ge?U.isCompressedCubeTexture?U.image[0].mipmaps:U.mipmaps:null,Be={shaderID:Z,shaderType:m.type,shaderName:m.name,vertexShader:Te,fragmentShader:K,defines:m.defines,customVertexShaderID:_e,customFragmentShaderID:Ee,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:W,batching:xt,batchingColor:xt&&T._colorsTexture!==null,instancing:Fe,instancingColor:Fe&&T.instanceColor!==null,instancingMorph:Fe&&T.morphTexture!==null,outputColorSpace:Ce===null?n.outputColorSpace:Ce.isXRRenderTarget===!0?Ce.texture.colorSpace:We.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Ie,matcap:Qe,envMap:nt,envMapMode:nt&&U.mapping,envMapPMREM:Ge,envMapMaxLod:Ge?we.length-1:null,envMapSize:Ge?we[0].width:null,aoMap:Ut,lightMap:At,bumpMap:nn,normalMap:ht,displacementMap:Bn,emissiveMap:Nt,normalMapObjectSpace:ht&&m.normalMapType===Op,normalMapTangentSpace:ht&&m.normalMapType===Ul,packedNormalMap:ht&&m.normalMapType===Ul&&TT(m.normalMap.format),metalnessMap:pn,roughnessMap:mn,anisotropy:_n,anisotropyMap:De,clearcoat:F,clearcoatMap:C,clearcoatNormalMap:v,clearcoatRoughnessMap:z,diffuseRoughness:gn,diffuseRoughnessMap:ie,dispersion:ct,retroreflection:ut,iridescence:fe,iridescenceMap:te,iridescenceThicknessMap:ae,sheen:bt,sheenColorMap:he,sheenRoughnessMap:J,specularMap:j,specularColorMap:le,specularIntensityMap:L,transmission:Ne,transmissionMap:ee,thicknessMap:$,gradientMap:ce,opaque:m.transparent===!1&&m.blending===ss&&m.alphaToCoverage===!1,alphaMap:se,alphaTest:oe,alphaHash:Me,combine:m.combine,mapUv:Ie&&f(m.map.channel),aoMapUv:Ut&&f(m.aoMap.channel),lightMapUv:At&&f(m.lightMap.channel),bumpMapUv:nn&&f(m.bumpMap.channel),normalMapUv:ht&&f(m.normalMap.channel),displacementMapUv:Bn&&f(m.displacementMap.channel),emissiveMapUv:Nt&&f(m.emissiveMap.channel),metalnessMapUv:pn&&f(m.metalnessMap.channel),roughnessMapUv:mn&&f(m.roughnessMap.channel),anisotropyMapUv:De&&f(m.anisotropyMap.channel),clearcoatMapUv:C&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:v&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:te&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:he&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:J&&f(m.sheenRoughnessMap.channel),specularMapUv:j&&f(m.specularMap.channel),specularColorMapUv:le&&f(m.specularColorMap.channel),specularIntensityMapUv:L&&f(m.specularIntensityMap.channel),transmissionMapUv:ee&&f(m.transmissionMap.channel),thicknessMapUv:$&&f(m.thicknessMap.channel),alphaMapUv:se&&f(m.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(ht||_n),vertexNormals:!!I.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:T.isPoints===!0&&!!I.attributes.uv&&(Ie||se),fog:!!P,useFog:m.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||I.attributes.normal===void 0&&ht===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ge,skinning:T.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ne,morphTextureStride:ve,numSunLights:x.sun.length,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numSunLightShadows:x.sunShadowMap.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numLightProbeGrids:O.filter(pe=>pe.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:m.dithering,shadowMapEnabled:n.shadowMap.enabled&&w.length>0,shadowMapType:n.shadowMap.type,toneMapping:re,decodeVideoTexture:Ie&&m.map.isVideoTexture===!0&&We.getTransfer(m.map.colorSpace)===Ze,decodeVideoTextureEmissive:Nt&&m.emissiveMap.isVideoTexture===!0&&We.getTransfer(m.emissiveMap.colorSpace)===Ze,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Yn,flipSided:m.side===jt,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:ke&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&m.extensions.multiDraw===!0||xt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Be.vertexUv1s=l.has(1),Be.vertexUv2s=l.has(2),Be.vertexUv3s=l.has(3),l.clear(),Be}function S(m){let x=[];if(m.shaderID?x.push(m.shaderID):(x.push(m.customVertexShaderID),x.push(m.customFragmentShaderID)),m.defines!==void 0)for(let w in m.defines)x.push(w),x.push(m.defines[w]);return m.isRawShaderMaterial===!1&&(p(x,m),g(x,m),x.push(n.outputColorSpace)),x.push(m.customProgramCacheKey),x.join()}function p(m,x){m.push(x.precision),m.push(x.outputColorSpace),m.push(x.envMapMode),m.push(x.envMapPMREM),m.push(x.envMapMaxLod),m.push(x.envMapSize),m.push(x.mapUv),m.push(x.alphaMapUv),m.push(x.lightMapUv),m.push(x.aoMapUv),m.push(x.bumpMapUv),m.push(x.normalMapUv),m.push(x.displacementMapUv),m.push(x.emissiveMapUv),m.push(x.metalnessMapUv),m.push(x.roughnessMapUv),m.push(x.anisotropyMapUv),m.push(x.clearcoatMapUv),m.push(x.clearcoatNormalMapUv),m.push(x.clearcoatRoughnessMapUv),m.push(x.diffuseRoughnessMapUv),m.push(x.iridescenceMapUv),m.push(x.iridescenceThicknessMapUv),m.push(x.sheenColorMapUv),m.push(x.sheenRoughnessMapUv),m.push(x.specularMapUv),m.push(x.specularColorMapUv),m.push(x.specularIntensityMapUv),m.push(x.transmissionMapUv),m.push(x.thicknessMapUv),m.push(x.combine),m.push(x.fogExp2),m.push(x.sizeAttenuation),m.push(x.morphTargetsCount),m.push(x.numSunLights),m.push(x.numDirLights),m.push(x.numPointLights),m.push(x.numSpotLights),m.push(x.numSpotLightMaps),m.push(x.numHemiLights),m.push(x.numRectAreaLights),m.push(x.numSunLightShadows),m.push(x.numDirLightShadows),m.push(x.numPointLightShadows),m.push(x.numSpotLightShadows),m.push(x.numSpotLightShadowsWithMaps),m.push(x.numLightProbes),m.push(x.numLightProbeGrids),m.push(x.shadowMapType),m.push(x.toneMapping),m.push(x.numClippingPlanes),m.push(x.numClipIntersection),m.push(x.depthPacking)}function g(m,x){a.disableAll(),x.instancing&&a.enable(0),x.instancingColor&&a.enable(1),x.instancingMorph&&a.enable(2),x.matcap&&a.enable(3),x.envMap&&a.enable(4),x.normalMapObjectSpace&&a.enable(5),x.normalMapTangentSpace&&a.enable(6),x.clearcoat&&a.enable(7),x.iridescence&&a.enable(8),x.alphaTest&&a.enable(9),x.vertexColors&&a.enable(10),x.vertexAlphas&&a.enable(11),x.vertexUv1s&&a.enable(12),x.vertexUv2s&&a.enable(13),x.vertexUv3s&&a.enable(14),x.vertexTangents&&a.enable(15),x.anisotropy&&a.enable(16),x.alphaHash&&a.enable(17),x.batching&&a.enable(18),x.dispersion&&a.enable(19),x.retroreflection&&a.enable(24),x.diffuseRoughness&&a.enable(25),x.batchingColor&&a.enable(20),x.gradientMap&&a.enable(21),x.packedNormalMap&&a.enable(22),x.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),x.fog&&a.enable(0),x.useFog&&a.enable(1),x.flatShading&&a.enable(2),x.logarithmicDepthBuffer&&a.enable(3),x.reversedDepthBuffer&&a.enable(4),x.skinning&&a.enable(5),x.morphTargets&&a.enable(6),x.morphNormals&&a.enable(7),x.morphColors&&a.enable(8),x.premultipliedAlpha&&a.enable(9),x.shadowMapEnabled&&a.enable(10),x.doubleSided&&a.enable(11),x.flipSided&&a.enable(12),x.useDepthPacking&&a.enable(13),x.dithering&&a.enable(14),x.transmission&&a.enable(15),x.sheen&&a.enable(16),x.opaque&&a.enable(17),x.pointsUvs&&a.enable(18),x.decodeVideoTexture&&a.enable(19),x.decodeVideoTextureEmissive&&a.enable(20),x.alphaToCoverage&&a.enable(21),x.numLightProbeGrids>0&&a.enable(22),x.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function E(m){let x=u[m.type],w;if(x){let b=Zn[x];w=qp.clone(b.uniforms)}else w=m.uniforms;return w}function R(m,x){let w=h.get(x);return w!==void 0?++w.usedTimes:(w=new RT(n,x,m,r),c.push(w),h.set(x,w)),w}function A(m){if(--m.usedTimes===0){let x=c.indexOf(m);c[x]=c[c.length-1],c.pop(),h.delete(m.cacheKey),m.destroy()}}function N(m){o.remove(m)}function M(){o.dispose()}return{getParameters:_,getProgramCacheKey:S,getUniforms:E,acquireProgram:R,releaseProgram:A,releaseShaderCache:N,programs:c,dispose:M}}function CT(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,l){n.get(a)[o]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function NT(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function dm(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function fm(){let n=[],e=0,t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,_,S,p,g){let E=n[e];return E===void 0?(E={id:u.id,object:u,geometry:f,material:_,materialVariant:a(u),groupOrder:S,renderOrder:u.renderOrder,z:p,group:g},n[e]=E):(E.id=u.id,E.object=u,E.geometry=f,E.material=_,E.materialVariant=a(u),E.groupOrder=S,E.renderOrder=u.renderOrder,E.z=p,E.group=g),e++,E}function l(u,f,_,S,p,g,E){E.reversedDepth===!0&&(p=-p);let R=o(u,f,_,S,p,g);_.transmission>0?i.push(R):_.transparent===!0?r.push(R):t.push(R)}function c(u,f,_,S,p,g){let E=o(u,f,_,S,p,g);_.transmission>0?i.unshift(E):_.transparent===!0?r.unshift(E):t.unshift(E)}function h(u,f){t.length>1&&t.sort(u||NT),i.length>1&&i.sort(f||dm),r.length>1&&r.sort(f||dm)}function d(){for(let u=e,f=n.length;u<f;u++){let _=n[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:l,unshift:c,finish:d,sort:h}}function IT(){let n=new WeakMap;function e(i,r){let s=n.get(i),a;return s===void 0?(a=new fm,n.set(i,[a])):r>=s.length?(a=new fm,s.push(a)):a=s[r],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function OT(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new q,color:new qe};break;case"SpotLight":t={position:new q,direction:new q,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new q,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new q,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new q,halfWidth:new q,halfHeight:new q};break}return n[e.id]=t,t}}}function LT(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var PT=0;function DT(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function UT(n){let e=new OT,t=LT(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new q);let r=new q,s=new St,a=new St;function o(c){let h=0,d=0,u=0;for(let O=0;O<9;O++)i.probe[O].set(0,0,0);let f=0,_=0,S=0,p=0,g=0,E=0,R=0,A=0,N=0,M=0,m=0,x=0,w=0,b=0;c.sort(DT);for(let O=0,P=c.length;O<P;O++){let I=c[O],B=I.color,V=I.intensity,U=I.distance,Z=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Xi?Z=I.shadow.map.texture:Z=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=B.r*V,d+=B.g*V,u+=B.b*V;else if(I.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(I.sh.coefficients[W],V);b++}else if(I.isSunLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,ne=t.get(I);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),i.sunShadow[_]=ne,i.sunShadowMap[_]=Z;let ve=Y.getViewportCount();for(let Te=0;Te<ve;Te++)i.sunShadowMatrix[S+Te]=Y.getMatrix(Te),i.sunShadowCascade[S+Te]=Y._cascadeData[Te];S+=ve,_++}i.sun[f]=W,f++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Y=I.shadow,ne=t.get(I);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,i.directionalShadow[p]=ne,i.directionalShadowMap[p]=Z,i.directionalShadowMatrix[p]=I.shadow.matrix,N++}i.directional[p]=W,p++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(B).multiplyScalar(V),W.distance=U,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[E]=W;let Y=I.shadow;if(I.map&&(i.spotLightMap[x]=I.map,x++,Y.updateMatrices(I),I.castShadow&&w++),i.spotLightMatrix[E]=Y.matrix,I.castShadow){let ne=t.get(I);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,i.spotShadow[E]=ne,i.spotShadowMap[E]=Z,m++}E++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(B).multiplyScalar(V),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[R]=W,R++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let Y=I.shadow,ne=t.get(I);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,ne.shadowCameraNear=Y.camera.near,ne.shadowCameraFar=Y.camera.far,i.pointShadow[g]=ne,i.pointShadowMap[g]=Z,i.pointShadowMatrix[g]=I.shadow.matrix,M++}i.point[g]=W,g++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(V),W.groundColor.copy(I.groundColor).multiplyScalar(V),i.hemi[A]=W,A++}}R>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=u;let T=i.hash;(T.sunLength!==f||T.directionalLength!==p||T.pointLength!==g||T.spotLength!==E||T.rectAreaLength!==R||T.hemiLength!==A||T.numSunShadows!==_||T.numDirectionalShadows!==N||T.numPointShadows!==M||T.numSpotShadows!==m||T.numSpotMaps!==x||T.numLightProbes!==b)&&(i.sun.length=f,i.directional.length=p,i.spot.length=E,i.rectArea.length=R,i.point.length=g,i.hemi.length=A,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=S,i.sunShadowCascade.length=S,i.directionalShadow.length=N,i.directionalShadowMap.length=N,i.directionalShadowMatrix.length=N,i.pointShadow.length=M,i.pointShadowMap.length=M,i.pointShadowMatrix.length=M,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+x-w,i.spotLightMap.length=x,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=b,T.sunLength=f,T.directionalLength=p,T.pointLength=g,T.spotLength=E,T.rectAreaLength=R,T.hemiLength=A,T.numSunShadows=_,T.numDirectionalShadows=N,T.numPointShadows=M,T.numSpotShadows=m,T.numSpotMaps=x,T.numLightProbes=b,i.version=PT++)}function l(c,h){let d=0,u=0,f=0,_=0,S=0,p=0,g=h.matrixWorldInverse;for(let E=0,R=c.length;E<R;E++){let A=c[E];if(A.isSunLight){let N=i.sun[d];N.direction.setFromMatrixPosition(A.matrixWorld),N.direction.transformDirection(g),d++}else if(A.isDirectionalLight){let N=i.directional[u];N.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),N.direction.sub(r),N.direction.transformDirection(g),u++}else if(A.isSpotLight){let N=i.spot[_];N.position.setFromMatrixPosition(A.matrixWorld),N.position.applyMatrix4(g),N.direction.setFromMatrixPosition(A.matrixWorld),r.setFromMatrixPosition(A.target.matrixWorld),N.direction.sub(r),N.direction.transformDirection(g),_++}else if(A.isRectAreaLight){let N=i.rectArea[S];N.position.setFromMatrixPosition(A.matrixWorld),N.position.applyMatrix4(g),a.identity(),s.copy(A.matrixWorld),s.premultiply(g),a.extractRotation(s),N.halfWidth.set(A.width*.5,0,0),N.halfHeight.set(0,A.height*.5,0),N.halfWidth.applyMatrix4(a),N.halfHeight.applyMatrix4(a),S++}else if(A.isPointLight){let N=i.point[f];N.position.setFromMatrixPosition(A.matrixWorld),N.position.applyMatrix4(g),f++}else if(A.isHemisphereLight){let N=i.hemi[p];N.direction.setFromMatrixPosition(A.matrixWorld),N.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:i}}function pm(n){let e=new UT(n),t=[],i=[],r=[];function s(d){h.camera=d,t.length=0,i.length=0,r.length=0}function a(d){d.isLightProbeGrid?r.push(d):t.push(d)}function o(d){i.push(d)}function l(){e.setup(t),r.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){e.setupView(t,d)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function FT(n){let e=new WeakMap;function t(r,s=0){let a=e.get(r),o;return a===void 0?(o=new pm(n),e.set(r,[o])):s>=a.length?(o=new pm(n),a.push(o)):o=a[s],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var BT=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,kT=`uniform sampler2D shadow_pass;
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
}`,zT=[new q(1,0,0),new q(-1,0,0),new q(0,1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1)],GT=[new q(0,-1,0),new q(0,-1,0),new q(0,0,1),new q(0,0,-1),new q(0,-1,0),new q(0,-1,0)],mm=new St,fa=new q,Yu=new q;function VT(n,e,t){let i=new lr,r=new Ye,s=new Ye,a=new ft,o=new Bo,l=new ko,c={},h=t.maxTextureSize,d={[Wi]:jt,[jt]:Wi,[Yn]:Yn},u=new $n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:BT,fragmentShader:kT}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let _=new mi;_.setAttribute("position",new Wn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new En(_,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ra;let g=this.type;this.render=function(M,m,x){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||M.length===0)return;this.type===cp&&(Oe("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ra);let w=n.getRenderTarget(),b=n.getActiveCubeFace(),T=n.getActiveMipmapLevel(),O=n.state;O.setBlending(cr),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let P=g!==this.type;P&&m.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(B=>B.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,B=M.length;I<B;I++){let V=M[I],U=V.shadow;if(U===void 0){Oe("WebGLShadowMap:",V,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;r.copy(U.mapSize);let Z=U.getFrameExtents();r.multiply(Z),s.copy(U.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/Z.x),r.x=s.x*Z.x,U.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/Z.y),r.y=s.y*Z.y,U.mapSize.y=s.y));let W=n.state.buffers.depth.getReversed();if(U.camera._reversedDepth=W,U.map===null||P===!0){if(U.map!==null&&(U.map.depthTexture!==null&&(U.map.depthTexture.dispose(),U.map.depthTexture=null),U.map.dispose()),this.type===rs){if(V.isPointLight){Oe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}U.map=new ln(r.x,r.y,{format:Xi,type:Ln,minFilter:Kt,magFilter:Kt,generateMipmaps:!1}),U.map.texture.name=V.name+".shadowMap",U.map.depthTexture=new _i(r.x,r.y,On),U.map.depthTexture.name=V.name+".shadowMapDepth",U.map.depthTexture.format=pi,U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Pt,U.map.depthTexture.magFilter=Pt}else V.isPointLight?(U.map=new ma(r.x),U.map.depthTexture=new Ks(r.x,In)):(U.map=new ln(r.x,r.y),U.map.depthTexture=new _i(r.x,r.y,In)),U.map.depthTexture.name=V.name+".shadowMap",U.map.depthTexture.format=pi,this.type===ra?(U.map.depthTexture.compareFunction=W?Bu:Fu,U.map.depthTexture.minFilter=Kt,U.map.depthTexture.magFilter=Kt):(U.map.depthTexture.compareFunction=null,U.map.depthTexture.minFilter=Pt,U.map.depthTexture.magFilter=Pt);U.camera.updateProjectionMatrix()}U.map.isWebGLCubeRenderTarget!==!0&&(U.map.width!==r.x||U.map.height!==r.y)&&U.map.setSize(r.x,r.y);let Y=U.map.isWebGLCubeRenderTarget?6:U.getViewportCount();V.isPointLight!==!0&&U.updateMatrices(V,x);let ne=(U.camera.layers.mask&4294967294)!==0?U.camera.layers:x.layers;for(let ve=0;ve<Y;ve++){let Te=U.getCamera(ve);if(V.isPointLight){let K=U.camera,_e=U.matrix,Ee=V.distance||K.far;Ee!==K.far&&(K.far=Ee,K.updateProjectionMatrix()),fa.setFromMatrixPosition(V.matrixWorld),K.position.copy(fa),Yu.copy(K.position),Yu.add(zT[ve]),K.up.copy(GT[ve]),K.lookAt(Yu),K.updateMatrixWorld(),_e.makeTranslation(-fa.x,-fa.y,-fa.z),mm.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),U._frustum.setFromProjectionMatrix(mm,K.coordinateSystem,K.reversedDepth)}if(U.map.isWebGLCubeRenderTarget)n.setRenderTarget(U.map,ve),n.clear();else{ve===0&&(n.setRenderTarget(U.map),n.clear());let K=U.getViewport(ve);a.set(s.x*K.x,s.y*K.y,s.x*K.z,s.y*K.w),O.viewport(a)}i=U.getFrustum(ve),A(m,x,Te,V,ne,this.type)}U.isPointLightShadow!==!0&&this.type===rs&&E(U,x),U.needsUpdate=!1}g=this.type,p.needsUpdate=!1,n.setRenderTarget(w,b,T)};function E(M,m){let x=e.update(S);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new ln(r.x,r.y,{format:Xi,type:Ln}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),u.uniforms.shadow_pass.value=M.map.depthTexture,u.uniforms.resolution.value.set(M.map.width,M.map.height),u.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(m,null,x,u,S,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(m,null,x,f,S,null)}function R(M,m,x,w){let b=null,T=x.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(T!==void 0)b=T;else if(b=x.isPointLight===!0?l:o,n.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let O=b.uuid,P=m.uuid,I=c[O];I===void 0&&(I={},c[O]=I);let B=I[P];B===void 0&&(B=b.clone(),I[P]=B,m.addEventListener("dispose",N)),b=B}if(b.visible=m.visible,b.wireframe=m.wireframe,w===rs?b.side=m.shadowSide!==null?m.shadowSide:m.side:b.side=m.shadowSide!==null?m.shadowSide:d[m.side],b.alphaMap=m.alphaMap,b.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,b.map=m.map,b.clipShadows=m.clipShadows,b.clippingPlanes=m.clippingPlanes,b.clipIntersection=m.clipIntersection,b.displacementMap=m.displacementMap,b.displacementScale=m.displacementScale,b.displacementBias=m.displacementBias,b.wireframeLinewidth=m.wireframeLinewidth,b.linewidth=m.linewidth,x.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let O=n.properties.get(b);O.light=x}return b}function A(M,m,x,w,b,T){if(M.visible===!1)return;if(M.layers.test(b)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&T===rs)&&(!M.frustumCulled||M.intersectsFrustum(i))){M.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,M.matrixWorld);let I=e.update(M),B=M.material;if(Array.isArray(B)){let V=I.groups;for(let U=0,Z=V.length;U<Z;U++){let W=V[U],Y=B[W.materialIndex];if(Y&&Y.visible){let ne=R(M,Y,w,T);M.onBeforeShadow(n,M,m,x,I,ne,W),n.renderBufferDirect(x,null,I,ne,M,W),M.onAfterShadow(n,M,m,x,I,ne,W)}}}else if(B.visible){let V=R(M,B,w,T);M.onBeforeShadow(n,M,m,x,I,V,null),n.renderBufferDirect(x,null,I,V,M,null),M.onAfterShadow(n,M,m,x,I,V,null)}}let P=M.children;for(let I=0,B=P.length;I<B;I++)A(P[I],m,x,w,b,T)}function N(M){M.target.removeEventListener("dispose",N);for(let x in c){let w=c[x],b=M.target.uuid;b in w&&(w[b].dispose(),delete w[b])}}}function HT(n,e){function t(){let L=!1,ee=new ft,$=null,ce=new ft(0,0,0,0);return{setMask:function(se){$!==se&&!L&&(n.colorMask(se,se,se,se),$=se)},setLocked:function(se){L=se},setClear:function(se,oe,Me,ke,re){re===!0&&(se*=ke,oe*=ke,Me*=ke),ee.set(se,oe,Me,ke),ce.equals(ee)===!1&&(n.clearColor(se,oe,Me,ke),ce.copy(ee))},reset:function(){L=!1,$=null,ce.set(-1,0,0,0)}}}function i(){let L=!1,ee=!1,$=null,ce=null,se=null;return{setReversed:function(oe){if(ee!==oe){let Me=e.get("EXT_clip_control");oe?Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.ZERO_TO_ONE_EXT):Me.clipControlEXT(Me.LOWER_LEFT_EXT,Me.NEGATIVE_ONE_TO_ONE_EXT),ee=oe;let ke=se;se=null,this.setClear(ke)}},getReversed:function(){return ee},setTest:function(oe){oe?ge(n.DEPTH_TEST):Fe(n.DEPTH_TEST)},setMask:function(oe){$!==oe&&!L&&(n.depthMask(oe),$=oe)},setFunc:function(oe){if(ee&&(oe=Hp[oe]),ce!==oe){switch(oe){case xo:n.depthFunc(n.NEVER);break;case vo:n.depthFunc(n.ALWAYS);break;case yo:n.depthFunc(n.LESS);break;case Yr:n.depthFunc(n.LEQUAL);break;case Eo:n.depthFunc(n.EQUAL);break;case Ao:n.depthFunc(n.GEQUAL);break;case bo:n.depthFunc(n.GREATER);break;case Ro:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ce=oe}},setLocked:function(oe){L=oe},setClear:function(oe){se!==oe&&(se=oe,ee&&(oe=1-oe),n.clearDepth(oe))},reset:function(){L=!1,$=null,ce=null,se=null,ee=!1}}}function r(){let L=!1,ee=null,$=null,ce=null,se=null,oe=null,Me=null,ke=null,re=null;return{setTest:function(we){L||(we?ge(n.STENCIL_TEST):Fe(n.STENCIL_TEST))},setMask:function(we){ee!==we&&!L&&(n.stencilMask(we),ee=we)},setFunc:function(we,Be,pe){($!==we||ce!==Be||se!==pe)&&(n.stencilFunc(we,Be,pe),$=we,ce=Be,se=pe)},setOp:function(we,Be,pe){(oe!==we||Me!==Be||ke!==pe)&&(n.stencilOp(we,Be,pe),oe=we,Me=Be,ke=pe)},setLocked:function(we){L=we},setClear:function(we){re!==we&&(n.clearStencil(we),re=we)},reset:function(){L=!1,ee=null,$=null,ce=null,se=null,oe=null,Me=null,ke=null,re=null}}}let s=new t,a=new i,o=new r,l={},c=new WeakMap,h={},d={},u={},f=new WeakMap,_=[],S=null,p=!1,g=null,E=null,R=null,A=null,N=null,M=null,m=null,x=new qe(0,0,0),w=0,b=!1,T=null,O=null,P=null,I=null,B=null,V=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,Z=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(W)[1]),U=Z>=1):W.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),U=Z>=2);let Y=null,ne={},ve=n.getParameter(n.SCISSOR_BOX),Te=n.getParameter(n.VIEWPORT),K=new ft().fromArray(ve),_e=new ft().fromArray(Te);function Ee(L,ee,$,ce){let se=new Uint8Array(4),oe=n.createTexture();n.bindTexture(L,oe),n.texParameteri(L,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(L,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Me=0;Me<$;Me++)L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY?n.texImage3D(ee,0,n.RGBA,1,1,ce,0,n.RGBA,n.UNSIGNED_BYTE,se):n.texImage2D(ee+Me,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,se);return oe}let Ce={};Ce[n.TEXTURE_2D]=Ee(n.TEXTURE_2D,n.TEXTURE_2D,1),Ce[n.TEXTURE_CUBE_MAP]=Ee(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ce[n.TEXTURE_2D_ARRAY]=Ee(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ce[n.TEXTURE_3D]=Ee(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(n.DEPTH_TEST),a.setFunc(Yr),nn(!1),ht(mu),ge(n.CULL_FACE),Ut(cr);function ge(L){h[L]!==!0&&(n.enable(L),h[L]=!0)}function Fe(L){h[L]!==!1&&(n.disable(L),h[L]=!1)}function xt(L,ee){return u[L]!==ee?(n.bindFramebuffer(L,ee),u[L]=ee,L===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ee),L===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ee),!0):!1}function Ie(L,ee){let $=_,ce=!1;if(L){$=f.get(ee),$===void 0&&($=[],f.set(ee,$));let se=L.textures;if($.length!==se.length||$[0]!==n.COLOR_ATTACHMENT0){for(let oe=0,Me=se.length;oe<Me;oe++)$[oe]=n.COLOR_ATTACHMENT0+oe;$.length=se.length,ce=!0}}else $[0]!==n.BACK&&($[0]=n.BACK,ce=!0);ce&&n.drawBuffers($)}function Qe(L){return S!==L?(n.useProgram(L),S=L,!0):!1}let nt={[ur]:n.FUNC_ADD,[hp]:n.FUNC_SUBTRACT,[dp]:n.FUNC_REVERSE_SUBTRACT};nt[fp]=n.MIN,nt[pp]=n.MAX;let Ge={[mp]:n.ZERO,[_p]:n.ONE,[gp]:n.SRC_COLOR,[xu]:n.SRC_ALPHA,[Ap]:n.SRC_ALPHA_SATURATE,[yp]:n.DST_COLOR,[xp]:n.DST_ALPHA,[Sp]:n.ONE_MINUS_SRC_COLOR,[vu]:n.ONE_MINUS_SRC_ALPHA,[Ep]:n.ONE_MINUS_DST_COLOR,[vp]:n.ONE_MINUS_DST_ALPHA,[bp]:n.CONSTANT_COLOR,[Rp]:n.ONE_MINUS_CONSTANT_COLOR,[Mp]:n.CONSTANT_ALPHA,[Tp]:n.ONE_MINUS_CONSTANT_ALPHA};function Ut(L,ee,$,ce,se,oe,Me,ke,re,we){if(L===cr){p===!0&&(Fe(n.BLEND),p=!1);return}if(p===!1&&(ge(n.BLEND),p=!0),L!==up){if(L!==g||we!==b){if((E!==ur||N!==ur)&&(n.blendEquation(n.FUNC_ADD),E=ur,N=ur),we)switch(L){case ss:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case _u:n.blendFunc(n.ONE,n.ONE);break;case gu:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Su:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Le("WebGLState: Invalid blending: ",L);break}else switch(L){case ss:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case _u:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case gu:Le("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Su:Le("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Le("WebGLState: Invalid blending: ",L);break}R=null,A=null,M=null,m=null,x.set(0,0,0),w=0,g=L,b=we}return}se=se||ee,oe=oe||$,Me=Me||ce,(ee!==E||se!==N)&&(n.blendEquationSeparate(nt[ee],nt[se]),E=ee,N=se),($!==R||ce!==A||oe!==M||Me!==m)&&(n.blendFuncSeparate(Ge[$],Ge[ce],Ge[oe],Ge[Me]),R=$,A=ce,M=oe,m=Me),(ke.equals(x)===!1||re!==w)&&(n.blendColor(ke.r,ke.g,ke.b,re),x.copy(ke),w=re),g=L,b=!1}function At(L,ee){L.side===Yn?Fe(n.CULL_FACE):ge(n.CULL_FACE);let $=L.side===jt;ee&&($=!$),nn($),L.blending===ss&&L.transparent===!1?Ut(cr):Ut(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),s.setMask(L.colorWrite);let ce=L.stencilWrite;o.setTest(ce),ce&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Nt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?ge(n.SAMPLE_ALPHA_TO_COVERAGE):Fe(n.SAMPLE_ALPHA_TO_COVERAGE)}function nn(L){T!==L&&(L?n.frontFace(n.CW):n.frontFace(n.CCW),T=L)}function ht(L){L!==op?(ge(n.CULL_FACE),L!==O&&(L===mu?n.cullFace(n.BACK):L===lp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Fe(n.CULL_FACE),O=L}function Bn(L){L!==P&&(U&&n.lineWidth(L),P=L)}function Nt(L,ee,$){L?(ge(n.POLYGON_OFFSET_FILL),(I!==ee||B!==$)&&(I=ee,B=$,a.getReversed()&&(ee=-ee,$=-$),n.polygonOffset(ee,$))):Fe(n.POLYGON_OFFSET_FILL)}function pn(L){L?ge(n.SCISSOR_TEST):Fe(n.SCISSOR_TEST)}function mn(L){L===void 0&&(L=n.TEXTURE0+V-1),Y!==L&&(n.activeTexture(L),Y=L)}function _n(L,ee,$){$===void 0&&(Y===null?$=n.TEXTURE0+V-1:$=Y);let ce=ne[$];ce===void 0&&(ce={type:void 0,texture:void 0},ne[$]=ce),(ce.type!==L||ce.texture!==ee)&&(Y!==$&&(n.activeTexture($),Y=$),n.bindTexture(L,ee||Ce[L]),ce.type=L,ce.texture=ee)}function F(){let L=ne[Y];L!==void 0&&L.type!==void 0&&(n.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function gn(){try{n.compressedTexImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function ct(){try{n.compressedTexImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function ut(){try{n.texSubImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function fe(){try{n.texSubImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function bt(){try{n.compressedTexSubImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function De(){try{n.texStorage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function C(){try{n.texStorage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function v(){try{n.texImage2D(...arguments)}catch(L){Le("WebGLState:",L)}}function z(){try{n.texImage3D(...arguments)}catch(L){Le("WebGLState:",L)}}function ie(L){return d[L]!==void 0?d[L]:n.getParameter(L)}function te(L,ee){d[L]!==ee&&(n.pixelStorei(L,ee),d[L]=ee)}function ae(L){K.equals(L)===!1&&(n.scissor(L.x,L.y,L.z,L.w),K.copy(L))}function he(L){_e.equals(L)===!1&&(n.viewport(L.x,L.y,L.z,L.w),_e.copy(L))}function J(L,ee){let $=c.get(ee);$===void 0&&($=new WeakMap,c.set(ee,$));let ce=$.get(L);ce===void 0&&(ce=n.getUniformBlockIndex(ee,L.name),n.uniformBlockBinding(ee,ce,ce),$.set(L,ce))}function j(L,ee,$){let se=c.get(ee).get(L);l[se]!==$&&(n.bindBufferBase(n.UNIFORM_BUFFER,se,$),l[se]=$)}function le(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},d={},Y=null,ne={},u={},l={},f=new WeakMap,_=[],S=null,p=!1,g=null,E=null,R=null,A=null,N=null,M=null,m=null,x=new qe(0,0,0),w=0,b=!1,T=null,O=null,P=null,I=null,B=null,K.set(0,0,n.canvas.width,n.canvas.height),_e.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ge,disable:Fe,bindFramebuffer:xt,drawBuffers:Ie,useProgram:Qe,setBlending:Ut,setMaterial:At,setFlipSided:nn,setCullFace:ht,setLineWidth:Bn,setPolygonOffset:Nt,setScissorTest:pn,activeTexture:mn,bindTexture:_n,unbindTexture:F,compressedTexImage2D:gn,compressedTexImage3D:ct,texImage2D:v,texImage3D:z,pixelStorei:te,getParameter:ie,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:De,texStorage3D:C,texSubImage2D:ut,texSubImage3D:fe,compressedTexSubImage2D:bt,compressedTexSubImage3D:Ne,scissor:ae,viewport:he,reset:le}}function WT(n,e,t,i,r,s,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ye,h=new WeakMap,d=new Set,u,f=new WeakMap,_=new Set,S=new FinalizationRegistry(C=>_.delete(C)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,v){return p?new OffscreenCanvas(C,v):Jr("canvas")}function E(C,v,z){let ie=1,te=De(C);if((te.width>z||te.height>z)&&(ie=z/Math.max(te.width,te.height)),ie<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ae=Math.floor(ie*te.width),he=Math.floor(ie*te.height);u===void 0&&(u=g(ae,he));let J=v?g(ae,he):u;return J.width=ae,J.height=he,J.getContext("2d").drawImage(C,0,0,ae,he),Oe("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+ae+"x"+he+")."),J}else return"data"in C&&Oe("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),C;return C}function R(C){return C.generateMipmaps}function A(C){n.generateMipmap(C)}function N(C){return C.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?n.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function M(C,v,z,ie,te,ae=!1){if(C!==null){if(n[C]!==void 0)return n[C];Oe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let he;ie&&(he=e.get("EXT_texture_norm16"),he||Oe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=v;if(v===n.RED&&(z===n.FLOAT&&(J=n.R32F),z===n.HALF_FLOAT&&(J=n.R16F),z===n.UNSIGNED_BYTE&&(J=n.R8),z===n.UNSIGNED_SHORT&&he&&(J=he.R16_EXT),z===n.SHORT&&he&&(J=he.R16_SNORM_EXT)),v===n.RED_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.R8UI),z===n.UNSIGNED_SHORT&&(J=n.R16UI),z===n.UNSIGNED_INT&&(J=n.R32UI),z===n.BYTE&&(J=n.R8I),z===n.SHORT&&(J=n.R16I),z===n.INT&&(J=n.R32I)),v===n.RG&&(z===n.FLOAT&&(J=n.RG32F),z===n.HALF_FLOAT&&(J=n.RG16F),z===n.UNSIGNED_BYTE&&(J=n.RG8),z===n.UNSIGNED_SHORT&&he&&(J=he.RG16_EXT),z===n.SHORT&&he&&(J=he.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RG8UI),z===n.UNSIGNED_SHORT&&(J=n.RG16UI),z===n.UNSIGNED_INT&&(J=n.RG32UI),z===n.BYTE&&(J=n.RG8I),z===n.SHORT&&(J=n.RG16I),z===n.INT&&(J=n.RG32I)),v===n.RGB_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RGB8UI),z===n.UNSIGNED_SHORT&&(J=n.RGB16UI),z===n.UNSIGNED_INT&&(J=n.RGB32UI),z===n.BYTE&&(J=n.RGB8I),z===n.SHORT&&(J=n.RGB16I),z===n.INT&&(J=n.RGB32I)),v===n.RGBA_INTEGER&&(z===n.UNSIGNED_BYTE&&(J=n.RGBA8UI),z===n.UNSIGNED_SHORT&&(J=n.RGBA16UI),z===n.UNSIGNED_INT&&(J=n.RGBA32UI),z===n.BYTE&&(J=n.RGBA8I),z===n.SHORT&&(J=n.RGBA16I),z===n.INT&&(J=n.RGBA32I)),v===n.RGB&&(z===n.UNSIGNED_SHORT&&he&&(J=he.RGB16_EXT),z===n.SHORT&&he&&(J=he.RGB16_SNORM_EXT),z===n.UNSIGNED_INT_5_9_9_9_REV&&(J=n.RGB9_E5),z===n.UNSIGNED_INT_10F_11F_11F_REV&&(J=n.R11F_G11F_B10F)),v===n.RGBA){let j=ae?Vs:We.getTransfer(te);z===n.FLOAT&&(J=n.RGBA32F),z===n.HALF_FLOAT&&(J=n.RGBA16F),z===n.UNSIGNED_BYTE&&(J=j===Ze?n.SRGB8_ALPHA8:n.RGBA8),z===n.UNSIGNED_SHORT&&he&&(J=he.RGBA16_EXT),z===n.SHORT&&he&&(J=he.RGBA16_SNORM_EXT),z===n.UNSIGNED_SHORT_4_4_4_4&&(J=n.RGBA4),z===n.UNSIGNED_SHORT_5_5_5_1&&(J=n.RGB5_A1)}return(J===n.R16F||J===n.R32F||J===n.RG16F||J===n.RG32F||J===n.RGBA16F||J===n.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function m(C,v){let z;return C?v===null||v===In||v===dr?z=n.DEPTH24_STENCIL8:v===On?z=n.DEPTH32F_STENCIL8:v===os&&(z=n.DEPTH24_STENCIL8,Oe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===In||v===dr?z=n.DEPTH_COMPONENT24:v===On?z=n.DEPTH_COMPONENT32F:v===os&&(z=n.DEPTH_COMPONENT16),z}function x(C,v){return R(C)===!0||C.isFramebufferTexture&&C.minFilter!==Pt&&C.minFilter!==Kt?Math.log2(Math.max(v.width,v.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?v.mipmaps.length:1}function w(C){let v=new WeakRef(C);i.get(C).__ref=v,_.add(v),S.register(C,v,v)}function b(C){let v=i.get(C).__ref;v!==void 0&&(_.delete(v),S.unregister(v))}function T(C){P(C.target)}function O(C){I(C.target)}function P(C){C.removeEventListener("dispose",T),b(C),V(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&d.delete(C)}function I(C){C.removeEventListener("dispose",O),b(C),Z(C)}function B(){for(let C of _){let v=C.deref();v!==void 0&&(v.isRenderTarget===!0?I(v):P(v))}_.clear(),d.clear()}function V(C){let v=i.get(C);if(v.__webglInit===void 0)return;let z=C.source,ie=f.get(z);if(ie){let te=ie[v.__cacheKey];te.usedTimes--,te.usedTimes===0&&U(C),Object.keys(ie).length===0&&f.delete(z)}i.remove(C)}function U(C){let v=i.get(C);n.deleteTexture(v.__webglTexture);let z=C.source,ie=f.get(z);delete ie[v.__cacheKey],a.memory.textures--}function Z(C){let v=i.get(C);v.__depthDisposeCallback&&v.__depthDisposeCallback();let z=C.depthTexture;if(z&&z.renderTarget===C&&P(z),C.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(v.__webglFramebuffer[te]))for(let ae=0;ae<v.__webglFramebuffer[te].length;ae++)n.deleteFramebuffer(v.__webglFramebuffer[te][ae]);else n.deleteFramebuffer(v.__webglFramebuffer[te]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[te])}else{if(Array.isArray(v.__webglFramebuffer))for(let te=0;te<v.__webglFramebuffer.length;te++)n.deleteFramebuffer(v.__webglFramebuffer[te]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let te=0;te<v.__webglColorRenderbuffer.length;te++)v.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[te]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let ie=C.textures;for(let te=0,ae=ie.length;te<ae;te++){let he=i.get(ie[te]);he.__webglTexture&&(n.deleteTexture(he.__webglTexture),a.memory.textures--),i.remove(ie[te])}i.remove(C)}let W=0;function Y(){W=0}function ne(){return W}function ve(C){W=C}function Te(){let C=W;return C>=r.maxTextures&&Oe("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+r.maxTextures),W+=1,C}function K(C){let v=[];return v.push(C.wrapS),v.push(C.wrapT),v.push(C.wrapR||0),v.push(C.magFilter),v.push(C.minFilter),v.push(C.anisotropy),v.push(C.internalFormat),v.push(C.format),v.push(C.type),v.push(C.generateMipmaps),v.push(C.mipmapsAutoUpdate),v.push(C.premultiplyAlpha),v.push(C.flipY),v.push(C.unpackAlignment),v.push(C.colorSpace),v.join()}function _e(C,v){let z=i.get(C);if(C.isVideoTexture&&bt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&z.__version!==C.version){let ie=C.image;if(ie===null)Oe("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)Oe("WebGLRenderer: Texture marked for update but image is incomplete");else{At(z,C,v);return}}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,z.__webglTexture,n.TEXTURE0+v)}function Ee(C,v){let z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){At(z,C,v);return}else C.isExternalTexture&&(z.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,z.__webglTexture,n.TEXTURE0+v)}function Ce(C,v){let z=i.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&z.__version!==C.version){At(z,C,v);return}t.bindTexture(n.TEXTURE_3D,z.__webglTexture,n.TEXTURE0+v)}function ge(C,v){let z=i.get(C);if(C.version>0&&z.__version!==C.version){nn(z,C,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,z.__webglTexture,n.TEXTURE0+v)}let Fe={[Mo]:n.REPEAT,[Hn]:n.CLAMP_TO_EDGE,[To]:n.MIRRORED_REPEAT},xt={[Pt]:n.NEAREST,[Np]:n.NEAREST_MIPMAP_NEAREST,[sa]:n.NEAREST_MIPMAP_LINEAR,[Kt]:n.LINEAR,[Qo]:n.LINEAR_MIPMAP_NEAREST,[gi]:n.LINEAR_MIPMAP_LINEAR},Ie={[Pp]:n.NEVER,[ku]:n.ALWAYS,[Dp]:n.LESS,[Fu]:n.LEQUAL,[Up]:n.EQUAL,[Bu]:n.GEQUAL,[Fp]:n.GREATER,[Bp]:n.NOTEQUAL};function Qe(C,v){if(v.type===On&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===Kt||v.magFilter===Qo||v.magFilter===sa||v.magFilter===gi||v.minFilter===Kt||v.minFilter===Qo||v.minFilter===sa||v.minFilter===gi)&&Oe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(C,n.TEXTURE_WRAP_S,Fe[v.wrapS]),n.texParameteri(C,n.TEXTURE_WRAP_T,Fe[v.wrapT]),(C===n.TEXTURE_3D||C===n.TEXTURE_2D_ARRAY)&&n.texParameteri(C,n.TEXTURE_WRAP_R,Fe[v.wrapR]),n.texParameteri(C,n.TEXTURE_MAG_FILTER,xt[v.magFilter]),n.texParameteri(C,n.TEXTURE_MIN_FILTER,xt[v.minFilter]),v.compareFunction&&(n.texParameteri(C,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(C,n.TEXTURE_COMPARE_FUNC,Ie[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Pt||v.minFilter!==sa&&v.minFilter!==gi||v.type===On&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let z=e.get("EXT_texture_filter_anisotropic");n.texParameterf(C,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,r.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function nt(C,v){let z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,v.addEventListener("dispose",T),w(v));let ie=v.source,te=f.get(ie);te===void 0&&(te={},f.set(ie,te));let ae=K(v);if(ae!==C.__cacheKey){te[ae]===void 0&&(te[ae]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,z=!0),te[ae].usedTimes++;let he=te[C.__cacheKey];he!==void 0&&(te[C.__cacheKey].usedTimes--,he.usedTimes===0&&U(v)),C.__cacheKey=ae,C.__webglTexture=te[ae].texture}return z}function Ge(C,v,z){return Math.floor(Math.floor(C/z)/v)}function Ut(C,v,z,ie){let ae=C.updateRanges;if(ae.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,z,ie,v.data);else{ae.sort((L,ee)=>L.start-ee.start);let he=0;for(let L=1;L<ae.length;L++){let ee=ae[he],$=ae[L],ce=ee.start+ee.count,se=Ge($.start,v.width,4),oe=Ge(ee.start,v.width,4);$.start<=ce+1&&se===oe&&Ge($.start+$.count-1,v.width,4)===se?ee.count=Math.max(ee.count,$.start+$.count-ee.start):(++he,ae[he]=$)}ae.length=he+1;let J=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),le=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let L=0,ee=ae.length;L<ee;L++){let $=ae[L],ce=Math.floor($.start/4),se=Math.ceil($.count/4),oe=ce%v.width,Me=Math.floor(ce/v.width),ke=se,re=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,oe),t.pixelStorei(n.UNPACK_SKIP_ROWS,Me),t.texSubImage2D(n.TEXTURE_2D,0,oe,Me,ke,re,z,ie,v.data)}C.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,J),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,le)}}function At(C,v,z){let ie=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(ie=n.TEXTURE_3D);let te=nt(C,v),ae=v.source;t.bindTexture(ie,C.__webglTexture,n.TEXTURE0+z);let he=i.get(ae);if(ae.version!==he.__version||te===!0){if(t.activeTexture(n.TEXTURE0+z),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let re=We.getPrimaries(We.workingColorSpace),we=v.colorSpace===xi?null:We.getPrimaries(v.colorSpace),Be=v.colorSpace===xi||re===we?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Be)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let j=E(v.image,!1,r.maxTextureSize);j=Ne(v,j);let le=s.convert(v.format,v.colorSpace),L=s.convert(v.type),ee=M(v.internalFormat,le,L,v.normalized,v.colorSpace,v.isVideoTexture);Qe(ie,v);let $,ce=v.mipmaps,se=v.isVideoTexture!==!0,oe=he.__version===void 0||te===!0,Me=ae.dataReady,ke=x(v,j);if(v.isDepthTexture)ee=m(v.format===Si,v.type),oe&&(se?t.texStorage2D(n.TEXTURE_2D,1,ee,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,ee,j.width,j.height,0,le,L,null));else if(v.isDataTexture)if(ce.length>0){se&&oe&&t.texStorage2D(n.TEXTURE_2D,ke,ee,ce[0].width,ce[0].height);for(let re=0,we=ce.length;re<we;re++)$=ce[re],se?Me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,$.width,$.height,le,L,$.data):t.texImage2D(n.TEXTURE_2D,re,ee,$.width,$.height,0,le,L,$.data);v.generateMipmaps=!1}else se?(oe&&t.texStorage2D(n.TEXTURE_2D,ke,ee,j.width,j.height),Me&&Ut(v,j,le,L)):t.texImage2D(n.TEXTURE_2D,0,ee,j.width,j.height,0,le,L,j.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){se&&oe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,ee,ce[0].width,ce[0].height,j.depth);for(let re=0,we=ce.length;re<we;re++)if($=ce[re],v.format!==Pn)if(le!==null)if(se){if(Me)if(v.layerUpdates.size>0){let Be=qu($.width,$.height,v.format,v.type);for(let pe of v.layerUpdates){let et=$.data.subarray(pe*Be/$.data.BYTES_PER_ELEMENT,(pe+1)*Be/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,pe,$.width,$.height,1,le,et)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,$.width,$.height,j.depth,le,$.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,re,ee,$.width,$.height,j.depth,0,$.data,0,0);else Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?Me&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,$.width,$.height,j.depth,le,L,$.data):t.texImage3D(n.TEXTURE_2D_ARRAY,re,ee,$.width,$.height,j.depth,0,le,L,$.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{se&&oe&&t.texStorage2D(n.TEXTURE_2D,ke,ee,ce[0].width,ce[0].height);for(let re=0,we=ce.length;re<we;re++)$=ce[re],v.format!==Pn?le!==null?se?Me&&t.compressedTexSubImage2D(n.TEXTURE_2D,re,0,0,$.width,$.height,le,$.data):t.compressedTexImage2D(n.TEXTURE_2D,re,ee,$.width,$.height,0,$.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?Me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,$.width,$.height,le,L,$.data):t.texImage2D(n.TEXTURE_2D,re,ee,$.width,$.height,0,le,L,$.data)}else if(v.isDataArrayTexture)if(se){if(oe&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,ee,j.width,j.height,j.depth),Me)if(v.layerUpdates.size>0){let re=qu(j.width,j.height,v.format,v.type);for(let we of v.layerUpdates){let Be=j.data.subarray(we*re/j.data.BYTES_PER_ELEMENT,(we+1)*re/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,we,j.width,j.height,1,le,L,Be)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,le,L,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,ee,j.width,j.height,j.depth,0,le,L,j.data);else if(v.isData3DTexture)se?(oe&&t.texStorage3D(n.TEXTURE_3D,ke,ee,j.width,j.height,j.depth),Me&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,le,L,j.data)):t.texImage3D(n.TEXTURE_3D,0,ee,j.width,j.height,j.depth,0,le,L,j.data);else if(v.isFramebufferTexture){if(oe)if(se)t.texStorage2D(n.TEXTURE_2D,ke,ee,j.width,j.height);else{let re=j.width,we=j.height;for(let Be=0;Be<ke;Be++)t.texImage2D(n.TEXTURE_2D,Be,ee,re,we,0,le,L,null),re>>=1,we>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let re=n.canvas;if(re.hasAttribute("layoutsubtree")||re.setAttribute("layoutsubtree","true"),j.parentNode!==re){re.appendChild(j),d.add(v),re.onpaint=we=>{let Be=we.changedElements;for(let pe of d)Be.includes(pe.image)&&(pe.needsUpdate=!0)},re.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,j);else{let Be=n.RGBA,pe=n.RGBA,et=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Be,pe,et,j)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ce.length>0){if(se&&oe){let re=De(ce[0]);t.texStorage2D(n.TEXTURE_2D,ke,ee,re.width,re.height)}for(let re=0,we=ce.length;re<we;re++)$=ce[re],se?Me&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,le,L,$):t.texImage2D(n.TEXTURE_2D,re,ee,le,L,$);v.generateMipmaps=!1}else if(se){if(oe){let re=De(j);t.texStorage2D(n.TEXTURE_2D,ke,ee,re.width,re.height)}Me&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,le,L,j)}else t.texImage2D(n.TEXTURE_2D,0,ee,le,L,j);R(v)&&v.mipmapsAutoUpdate===!0&&A(ie),he.__version=ae.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function nn(C,v,z){if(v.image.length!==6)return;let ie=nt(C,v),te=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,C.__webglTexture,n.TEXTURE0+z);let ae=i.get(te);if(te.version!==ae.__version||ie===!0){t.activeTexture(n.TEXTURE0+z);let he=We.getPrimaries(We.workingColorSpace),J=v.colorSpace===xi?null:We.getPrimaries(v.colorSpace),j=v.colorSpace===xi||he===J?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let le=v.isCompressedTexture||v.image[0].isCompressedTexture,L=v.image[0]&&v.image[0].isDataTexture,ee=[];for(let pe=0;pe<6;pe++)!le&&!L?ee[pe]=E(v.image[pe],!0,r.maxCubemapSize):ee[pe]=L?v.image[pe].image:v.image[pe],ee[pe]=Ne(v,ee[pe]);let $=ee[0],ce=s.convert(v.format,v.colorSpace),se=s.convert(v.type),oe=M(v.internalFormat,ce,se,v.normalized,v.colorSpace),Me=v.isVideoTexture!==!0,ke=ae.__version===void 0||ie===!0,re=te.dataReady,we=x(v,$);Qe(n.TEXTURE_CUBE_MAP,v);let Be;if(v.isDepthTexture){if(oe=m(v.format===Si,v.type),ke)if(Me)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,oe,$.width,$.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,$.width,$.height,0,ce,se,null)}else if(le){Me&&ke&&t.texStorage2D(n.TEXTURE_CUBE_MAP,we,oe,$.width,$.height);for(let pe=0;pe<6;pe++){Be=ee[pe].mipmaps;for(let et=0;et<Be.length;et++){let It=Be[et];v.format!==Pn?ce!==null?Me?re&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,0,0,It.width,It.height,ce,It.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,oe,It.width,It.height,0,It.data):Oe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,0,0,It.width,It.height,ce,se,It.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et,oe,It.width,It.height,0,ce,se,It.data)}}}else{if(Be=v.mipmaps,Me&&ke){Be.length>0&&we++;let pe=De(ee[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,we,oe,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(L){Me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ee[pe].width,ee[pe].height,ce,se,ee[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,ee[pe].width,ee[pe].height,0,ce,se,ee[pe].data);for(let et=0;et<Be.length;et++){let Ri=Be[et].image[pe].image;Me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,0,0,Ri.width,Ri.height,ce,se,Ri.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,oe,Ri.width,Ri.height,0,ce,se,Ri.data)}}else{Me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ce,se,ee[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,oe,ce,se,ee[pe]);for(let et=0;et<Be.length;et++){let It=Be[et];Me?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,0,0,ce,se,It.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,et+1,oe,ce,se,It.image[pe])}}}R(v)&&v.mipmapsAutoUpdate===!0&&A(n.TEXTURE_CUBE_MAP),ae.__version=te.version,v.onUpdate&&v.onUpdate(v)}C.__version=v.version}function ht(C,v,z,ie,te,ae){let he=s.convert(z.format,z.colorSpace),J=s.convert(z.type),j=M(z.internalFormat,he,J,z.normalized,z.colorSpace),le=i.get(v),L=i.get(z);if(L.__renderTarget=v,!le.__hasExternalTextures){let ee=Math.max(1,v.width>>ae),$=Math.max(1,v.height>>ae);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,ae,j,ee,$,v.depth,0,he,J,null):t.texImage2D(te,ae,j,ee,$,0,he,J,null)}t.bindFramebuffer(n.FRAMEBUFFER,C),fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,te,L.__webglTexture,0,ut(v)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,te,L.__webglTexture,ae),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Bn(C,v,z){if(n.bindRenderbuffer(n.RENDERBUFFER,C),v.depthBuffer){let ie=v.depthTexture,te=ie&&ie.isDepthTexture?ie.type:null,ae=m(v.stencilBuffer,te),he=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;fe(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ut(v),ae,v.width,v.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,ut(v),ae,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,ae,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,he,n.RENDERBUFFER,C)}else{let ie=v.textures;for(let te=0;te<ie.length;te++){let ae=ie[te],he=s.convert(ae.format,ae.colorSpace),J=s.convert(ae.type),j=M(ae.internalFormat,he,J,ae.normalized,ae.colorSpace);fe(v)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ut(v),j,v.width,v.height):z?n.renderbufferStorageMultisample(n.RENDERBUFFER,ut(v),j,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,j,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Nt(C,v,z){let ie=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,C),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(v.depthTexture);te.__renderTarget=v;let ae=ie?v.depthTexture.image[0]:v.depthTexture.image;(!te.__webglTexture||ae.width!==v.width||ae.height!==v.height)&&(ae.width=v.width,ae.height=v.height,v.depthTexture.needsUpdate=!0),ie?ge(v.depthTexture,0):_e(v.depthTexture,0);let he=te.__webglTexture,J=ut(v),j=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+z:n.TEXTURE_2D,le=v.depthTexture.format===Si?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===pi)fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,j,he,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,le,j,he,0);else if(v.depthTexture.format===Si)fe(v)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,j,he,0,J):n.framebufferTexture2D(n.FRAMEBUFFER,le,j,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function pn(C){let v=i.get(C),z=C.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==C.depthTexture){let ie=C.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),ie){let te=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,ie.removeEventListener("dispose",te)};ie.addEventListener("dispose",te),v.__depthDisposeCallback=te}v.__boundDepthTexture=ie}if(C.depthTexture&&!v.__autoAllocateDepthBuffer)if(z)for(let ie=0;ie<6;ie++)Nt(v.__webglFramebuffer[ie],C,ie);else C.texture.mipmaps.length>0?Nt(v.__webglFramebuffer[0],C,0):Nt(v.__webglFramebuffer,C,0);else if(z){v.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[ie]),v.__webglDepthbuffer[ie]===void 0)v.__webglDepthbuffer[ie]=n.createRenderbuffer(),Bn(v.__webglDepthbuffer[ie],C,!1);else{let te=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=v.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,ae)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),Bn(v.__webglDepthbuffer,C,!1);else{let te=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ae=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ae),n.framebufferRenderbuffer(n.FRAMEBUFFER,te,n.RENDERBUFFER,ae)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function mn(C,v,z){let ie=i.get(C);v!==void 0&&ht(ie.__webglFramebuffer,C,C.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),z!==void 0&&pn(C)}function _n(C){let v=C.texture,z=i.get(C),ie=i.get(v);C.addEventListener("dispose",O),w(C);let te=C.textures,ae=C.isWebGLCubeRenderTarget===!0,he=te.length>1;if(he||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=v.version,a.memory.textures++),ae){z.__webglFramebuffer=[];for(let J=0;J<6;J++)if(v.mipmaps.length>0){z.__webglFramebuffer[J]=[];for(let j=0;j<v.mipmaps.length;j++)z.__webglFramebuffer[J][j]=n.createFramebuffer()}else z.__webglFramebuffer[J]=n.createFramebuffer()}else{if(v.mipmaps.length>0){z.__webglFramebuffer=[];for(let J=0;J<v.mipmaps.length;J++)z.__webglFramebuffer[J]=n.createFramebuffer()}else z.__webglFramebuffer=n.createFramebuffer();if(he)for(let J=0,j=te.length;J<j;J++){let le=i.get(te[J]);le.__webglTexture===void 0&&(le.__webglTexture=n.createTexture(),a.memory.textures++)}if(C.samples>0&&fe(C)===!1){z.__webglMultisampledFramebuffer=n.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let J=0;J<te.length;J++){let j=te[J];z.__webglColorRenderbuffer[J]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,z.__webglColorRenderbuffer[J]);let le=s.convert(j.format,j.colorSpace),L=s.convert(j.type),ee=M(j.internalFormat,le,L,j.normalized,j.colorSpace,C.isXRRenderTarget===!0),$=ut(C);n.renderbufferStorageMultisample(n.RENDERBUFFER,$,ee,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+J,n.RENDERBUFFER,z.__webglColorRenderbuffer[J])}n.bindRenderbuffer(n.RENDERBUFFER,null),C.depthBuffer&&(z.__webglDepthRenderbuffer=n.createRenderbuffer(),Bn(z.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ae){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),Qe(n.TEXTURE_CUBE_MAP,v);for(let J=0;J<6;J++)if(v.mipmaps.length>0)for(let j=0;j<v.mipmaps.length;j++)ht(z.__webglFramebuffer[J][j],C,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else ht(z.__webglFramebuffer[J],C,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);R(v)?A(n.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(he){for(let J=0,j=te.length;J<j;J++){let le=te[J],L=i.get(le),ee=n.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ee=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ee,L.__webglTexture),Qe(ee,le),ht(z.__webglFramebuffer,C,le,n.COLOR_ATTACHMENT0+J,ee,0),R(le)&&A(ee)}t.unbindTexture()}else{let J=n.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(J,ie.__webglTexture),Qe(J,v),v.mipmaps.length>0)for(let j=0;j<v.mipmaps.length;j++)ht(z.__webglFramebuffer[j],C,v,n.COLOR_ATTACHMENT0,J,j);else ht(z.__webglFramebuffer,C,v,n.COLOR_ATTACHMENT0,J,0);R(v)?A(J):v.mipmaps.length>0&&n.texParameteri(J,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&pn(C)}function F(C){let v=C.textures;for(let z=0,ie=v.length;z<ie;z++){let te=v[z];if(R(te)&&te.mipmapsAutoUpdate===!0){let ae=N(C),he=i.get(te).__webglTexture;t.bindTexture(ae,he),A(ae),t.unbindTexture()}}}let gn=[];function ct(C){if(C.samples>0){if(fe(C)===!1){let v=C.textures,z=C.width,ie=C.height,te=n.COLOR_BUFFER_BIT,ae=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=i.get(C),J=v.length>1;if(J)for(let le=0;le<v.length;le++)t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let le=0;le<v.length;le++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),J){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let L=i.get(v[le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,L,0)}n.blitFramebuffer(0,0,z,ie,0,0,z,ie,te,n.NEAREST),l===!0&&(gn.length=0,gn.push(n.COLOR_ATTACHMENT0+le),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&gn.push(ae),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,gn))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),J)for(let le=0;le<v.length;le++){t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let L=i.get(v[le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,L,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let v=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function ut(C){return Math.min(r.maxSamples,C.samples)}function fe(C){let v=i.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function bt(C){let v=a.render.frame;h.get(C)!==v&&(h.set(C,v),C.update())}function Ne(C,v){let z=C.colorSpace,ie=C.format,te=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||z!==Gs&&z!==xi&&(We.getTransfer(z)===Ze?(ie!==Pn||te!==un)&&Oe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Le("WebGLTextures: Unsupported texture color space:",z)),v}function De(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=Te,this.resetTextureUnits=Y,this.getTextureUnits=ne,this.setTextureUnits=ve,this.setTexture2D=_e,this.setTexture2DArray=Ee,this.setTexture3D=Ce,this.setTextureCube=ge,this.rebindTextures=mn,this.setupRenderTarget=_n,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=ct,this.setupDepthRenderbuffer=pn,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=fe,this.dispose=B}function XT(n,e){function t(i,r=xi){let s,a=We.getTransfer(r);if(i===un)return n.UNSIGNED_BYTE;if(i===tl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===nl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ou)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Lu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Nu)return n.BYTE;if(i===Iu)return n.SHORT;if(i===os)return n.UNSIGNED_SHORT;if(i===el)return n.INT;if(i===In)return n.UNSIGNED_INT;if(i===On)return n.FLOAT;if(i===Ln)return n.HALF_FLOAT;if(i===Pu)return n.ALPHA;if(i===Du)return n.RGB;if(i===Pn)return n.RGBA;if(i===pi)return n.DEPTH_COMPONENT;if(i===Si)return n.DEPTH_STENCIL;if(i===Uu)return n.RED;if(i===il)return n.RED_INTEGER;if(i===Xi)return n.RG;if(i===rl)return n.RG_INTEGER;if(i===sl)return n.RGBA_INTEGER;if(i===aa||i===oa||i===la||i===ca)if(a===Ze)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===aa)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===la)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ca)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===aa)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===oa)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===la)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ca)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===al||i===ol||i===ll||i===cl)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===al)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ol)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ll)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===cl)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ul||i===hl||i===dl||i===fl||i===pl||i===ua||i===ml)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ul||i===hl)return a===Ze?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===dl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===fl)return s.COMPRESSED_R11_EAC;if(i===pl)return s.COMPRESSED_SIGNED_R11_EAC;if(i===ua)return s.COMPRESSED_RG11_EAC;if(i===ml)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===_l||i===gl||i===Sl||i===xl||i===vl||i===yl||i===El||i===Al||i===bl||i===Rl||i===Ml||i===Tl||i===wl||i===Cl)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===_l)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===gl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Sl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===xl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===vl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===yl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===El)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Al)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===bl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Rl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ml)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Tl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===wl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Cl)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Nl||i===Il||i===Ol)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===Nl)return a===Ze?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Il)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ol)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ll||i===Pl||i===ha||i===Dl)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ll)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Pl)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ha)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Dl)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===dr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var qT=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$T=`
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

}`,th=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Zs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new $n({vertexShader:qT,fragmentShader:$T,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new En(new js(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},nh=class extends Xn{constructor(e,t){super();let i=this,r=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,f=null,_=null,S=typeof XRWebGLBinding<"u",p=new th,g={},E=t.getContextAttributes(),R=null,A=null,N=[],M=[],m=new Ye,x=null,w=null,b=new on;b.viewport=new ft;let T=new on;T.viewport=new ft;let O=[b,T],P=new Ko,I=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let _e=N[K];return _e===void 0&&(_e=new jr,N[K]=_e),_e.getTargetRaySpace()},this.getControllerGrip=function(K){let _e=N[K];return _e===void 0&&(_e=new jr,N[K]=_e),_e.getGripSpace()},this.getHand=function(K){let _e=N[K];return _e===void 0&&(_e=new jr,N[K]=_e),_e.getHandSpace()};function V(K){let _e=M.indexOf(K.inputSource);if(_e===-1)return;let Ee=N[_e];Ee!==void 0&&(Ee.update(K.inputSource,K.frame,c||a),Ee.dispatchEvent({type:K.type,data:K.inputSource}))}function U(){r.removeEventListener("select",V),r.removeEventListener("selectstart",V),r.removeEventListener("selectend",V),r.removeEventListener("squeeze",V),r.removeEventListener("squeezestart",V),r.removeEventListener("squeezeend",V),r.removeEventListener("end",U),r.removeEventListener("inputsourceschange",Z);for(let K=0;K<N.length;K++){let _e=M[K];_e!==null&&(M[K]=null,N[K].disconnect(_e))}I=null,B=null,p.reset();for(let K in g)delete g[K];if(e.setRenderTarget(R),f=null,u=null,d=null,r=null,A=null,Te.stop(),i.isPresenting=!1,e.setPixelRatio(x),e.setSize(m.width,m.height,!1),w!==null){let K=w.camera;K.fov=w.fov,K.zoom=w.zoom,K.updateProjectionMatrix(),w=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&Oe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&Oe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d===null&&S&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return _},this.getSession=function(){return r},this.setSession=async function(K){if(r=K,r!==null){if(R=e.getRenderTarget(),r.addEventListener("select",V),r.addEventListener("selectstart",V),r.addEventListener("selectend",V),r.addEventListener("squeeze",V),r.addEventListener("squeezestart",V),r.addEventListener("squeezeend",V),r.addEventListener("end",U),r.addEventListener("inputsourceschange",Z),E.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(m),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ce=null,ge=null;E.depth&&(ge=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=E.stencil?Si:pi,Ce=E.stencil?dr:In);let Fe={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:s};d=this.getBinding(),u=d.createProjectionLayer(Fe),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),A=new ln(u.textureWidth,u.textureHeight,{format:Pn,type:un,depthTexture:new _i(u.textureWidth,u.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let Ee={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,t,Ee),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),A=new ln(f.framebufferWidth,f.framebufferHeight,{format:Pn,type:un,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),Te.setContext(r),Te.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function Z(K){for(let _e=0;_e<K.removed.length;_e++){let Ee=K.removed[_e],Ce=M.indexOf(Ee);Ce>=0&&(M[Ce]=null,N[Ce].disconnect(Ee))}for(let _e=0;_e<K.added.length;_e++){let Ee=K.added[_e],Ce=M.indexOf(Ee);if(Ce===-1){for(let Fe=0;Fe<N.length;Fe++)if(Fe>=M.length){M.push(Ee),Ce=Fe;break}else if(M[Fe]===null){M[Fe]=Ee,Ce=Fe;break}if(Ce===-1)break}let ge=N[Ce];ge&&ge.connect(Ee)}}function W(K,_e){_e===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(_e.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(r===null)return;let _e=K.near,Ee=K.far;p.texture!==null&&(p.depthNear>0&&(_e=p.depthNear),p.depthFar>0&&(Ee=p.depthFar)),P.near=T.near=b.near=_e,P.far=T.far=b.far=Ee,(I!==P.near||B!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),I=P.near,B=P.far),P.layers.mask=K.layers.mask|6,b.layers.mask=P.layers.mask&-5,T.layers.mask=P.layers.mask&-3;let Ce=K.parent,ge=P.cameras;W(P,Ce);for(let Fe=0;Fe<ge.length;Fe++)W(ge[Fe],Ce);P.projectionMatrix.copy(b.projectionMatrix),P.projectionMatrixInverse.copy(b.projectionMatrixInverse),w===null&&K.isPerspectiveCamera&&(w={camera:K,fov:K.fov,zoom:K.zoom}),Y(K,P,Ce)};function Y(K,_e,Ee){Ee===null?K.matrix.copy(_e.matrixWorld):(K.matrix.copy(Ee.matrixWorld),K.matrix.invert(),K.matrix.multiply(_e.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(_e.projectionMatrix),K.projectionMatrixInverse.copy(_e.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Co*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(!(u===null&&f===null))return l},this.setFoveation=function(K){l=K,u!==null&&(u.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(P)},this.getCameraTexture=function(K){return g[K]};let ne=null;function ve(K,_e){if(h=_e.getViewerPose(c||a),_=_e,h!==null){let Ee=h.views;f!==null&&(e.setRenderTargetFramebuffer(A,f.framebuffer),e.setRenderTarget(A));let Ce=!1;Ee.length!==P.cameras.length&&(P.cameras.length=0,Ce=!0);for(let Ie=0;Ie<Ee.length;Ie++){let Qe=Ee[Ie],nt=null;if(f!==null)nt=f.getViewport(Qe);else{let Ut=d.getViewSubImage(u,Qe);nt=Ut.viewport,Ie===0&&(e.setRenderTargetTextures(A,Ut.colorTexture,Ut.depthStencilTexture),e.setRenderTarget(A))}let Ge=O[Ie];Ge===void 0&&(Ge=new on,Ge.layers.enable(Ie),Ge.viewport=new ft,O[Ie]=Ge),Ge.matrix.fromArray(Qe.transform.matrix),Ge.matrix.decompose(Ge.position,Ge.quaternion,Ge.scale),Ge.projectionMatrix.fromArray(Qe.projectionMatrix),Ge.projectionMatrixInverse.copy(Ge.projectionMatrix).invert(),Ge.viewport.set(nt.x,nt.y,nt.width,nt.height),Ie===0&&(P.matrix.copy(Ge.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),Ce===!0&&P.cameras.push(Ge)}let ge=r.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&S){d=i.getBinding();let Ie=d.getDepthInformation(Ee[0]);Ie&&Ie.isValid&&Ie.texture&&p.init(Ie,r.renderState)}if(ge&&ge.includes("camera-access")&&S){e.state.unbindTexture(),d=i.getBinding();for(let Ie=0;Ie<Ee.length;Ie++){let Qe=Ee[Ie].camera;if(Qe){let nt=g[Qe];nt||(nt=new Zs,g[Qe]=nt);let Ge=d.getCameraImage(Qe);nt.sourceTexture=Ge}}}}for(let Ee=0;Ee<N.length;Ee++){let Ce=M[Ee],ge=N[Ee];Ce!==null&&ge!==void 0&&ge.update(Ce,_e,c||a)}ne&&ne(K,_e),_e.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:_e}),_=null}let Te=new _m;Te.setAnimationLoop(ve),this.setAnimationLoop=function(K){ne=K},this.dispose=function(){}}},YT=new St,Mm=new Pe;Mm.set(-1,0,0,0,1,0,0,0,1);function JT(n,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function i(p,g){g.color.getRGB(p.fogColor.value,Hu(n)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function r(p,g,E,R,A){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?s(p,g):g.isMeshLambertMaterial?(s(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(s(p,g),d(p,g)):g.isMeshPhongMaterial?(s(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(s(p,g),u(p,g),g.isMeshPhysicalMaterial&&f(p,g,A)):g.isMeshMatcapMaterial?(s(p,g),_(p,g)):g.isMeshDepthMaterial?s(p,g):g.isMeshDistanceMaterial?(s(p,g),S(p,g)):g.isMeshNormalMaterial?s(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,E,R):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function s(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===jt&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===jt&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let E=e.get(g),R=E.envMap,A=E.envMapRotation;R&&(p.envMap.value=R,p.envMapRotation.value.setFromMatrix4(YT.makeRotationFromEuler(A)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Mm),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,E,R){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*E,p.scale.value=R*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function d(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function u(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,E){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===jt&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=E.texture,p.transmissionSamplerSize.value.set(E.width,E.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,g){g.matcap&&(p.matcap.value=g.matcap)}function S(p,g){let E=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(E.matrixWorld),p.nearDistance.value=E.shadow.camera.near,p.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function KT(n,e,t,i){let r={},s={};function a(E,R){let A=R.program;i.uniformBlockBinding(E,A,r[E.id])}function o(E,R){let A=r[E.id];A===void 0&&(_(E),A=l(E),r[E.id]=A,E.addEventListener("dispose",p));let N=R.program;i.updateUBOMapping(E,N);let M=e.render.frame;s[E.id]!==M&&(c(E),s[E.id]=M)}function l(E){let R=n.createBuffer(),A=E.__size,N=E.usage;return n.bindBuffer(n.UNIFORM_BUFFER,R),n.bufferData(n.UNIFORM_BUFFER,A,N),n.bindBuffer(n.UNIFORM_BUFFER,null),R}function c(E){let R=r[E.id],A=E.uniforms,N=E.__cache;n.bindBuffer(n.UNIFORM_BUFFER,R);for(let M=0,m=A.length;M<m;M++){let x=A[M];if(Array.isArray(x))for(let w=0,b=x.length;w<b;w++)h(x[w],M,w,N);else h(x,M,0,N)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(E,R,A,N){if(u(E,R,A,N)===!0){let M=E.__offset,m=E.value;if(Array.isArray(m)){let x=0;for(let w=0;w<m.length;w++){let b=m[w],T=S(b,!0);d(b,E.__data,x),x+=T.storage/Float32Array.BYTES_PER_ELEMENT}}else d(m,E.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,M,E.__data)}}function d(E,R,A){typeof E=="number"||typeof E=="boolean"?R[A]=E:E.isMatrix3?(R[A]=E.elements[0],R[A+1]=E.elements[1],R[A+2]=E.elements[2],R[A+3]=0,R[A+4]=E.elements[3],R[A+5]=E.elements[4],R[A+6]=E.elements[5],R[A+7]=0,R[A+8]=E.elements[6],R[A+9]=E.elements[7],R[A+10]=E.elements[8],R[A+11]=0):ArrayBuffer.isView(E)?R.set(E.subarray(0,R.length-A),A):E.toArray(R,A)}function u(E,R,A,N){let M=E.value,m=R+"_"+A;if(Array.isArray(M)){N[m]===void 0&&(N[m]=[]);let x=N[m],w=!1;for(let b=0;b<M.length;b++)f(M[b],x,b)===!0&&(w=!0);return w}return f(M,N,m)}function f(E,R,A){if(R[A]===void 0)return typeof E=="number"||typeof E=="boolean"?R[A]=E:ArrayBuffer.isView(E)?R[A]=E.slice():R[A]=E.clone(),!0;{let N=R[A];if(typeof E=="number"||typeof E=="boolean"){if(N!==E)return R[A]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(N.equals(E)===!1)return N.copy(E),!0}}return!1}function _(E){let R=E.uniforms,A=0,N=16;for(let m=0,x=R.length;m<x;m++){let w=Array.isArray(R[m])?R[m]:[R[m]];for(let b=0,T=w.length;b<T;b++){let O=w[b],P=Array.isArray(O.value)?O.value:[O.value],I=Array.isArray(R[m])||Array.isArray(O.value),B=A;for(let U=0,Z=P.length;U<Z;U++){let W=P[U],Y=S(W,I),ne=A%N,ve=ne%Y.boundary,Te=ne+ve;A+=ve,Te!==0&&N-Te<Y.storage&&(A+=N-Te),U===0&&(B=A),A+=Y.storage}let V=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new V((A-B)/Float32Array.BYTES_PER_ELEMENT),O.__offset=B}}let M=A%N;return M>0&&(A+=N-M),E.__size=A,E.__cache={},this}function S(E,R){let A={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(A.boundary=4,A.storage=4):E.isVector2?(A.boundary=8,A.storage=8):E.isVector3||E.isColor?(A.boundary=16,A.storage=12):E.isVector4?(A.boundary=16,A.storage=16):E.isMatrix3?(A.boundary=16,A.storage=48):E.isMatrix4?(A.boundary=16,A.storage=64):E.isTexture?Oe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(A.boundary=16,A.storage=E.byteLength):Oe("WebGLRenderer: Unsupported uniform value type.",E),R===!0&&(A.boundary=16,A.storage=Math.ceil(A.storage/16)*16),A}function p(E){let R=E.target;R.removeEventListener("dispose",p),n.deleteBuffer(r[R.id]),delete r[R.id],delete s[R.id]}function g(){for(let E in r)n.deleteBuffer(r[E]);r={},s={}}return{bind:a,update:o,dispose:g}}var ZT=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Kn=null;function jT(){return Kn===null&&(Kn=new Do(ZT,16,16,Xi,Ln),Kn.name="DFG_LUT",Kn.minFilter=Kt,Kn.magFilter=Kt,Kn.wrapS=Hn,Kn.wrapT=Hn,Kn.generateMipmaps=!1,Kn.needsUpdate=!0),Kn}var zl=class{constructor(e={}){let{canvas:t=zp(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:f=un}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=a;let S=f,p=new Set([sl,rl,il]),g=new Set([un,In,os,dr,tl,nl]),E=new Uint32Array(4),R=new Int32Array(4),A={textures:[],min:[],max:[],resolution:[]},N=null,M=null,m=[],x=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Jn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,T=!1,O=null,P=null,I=null,B=null;this._outputColorSpace=Yt;let V=0,U=0,Z=null,W=-1,Y=null,ne=new ft,ve=new ft,Te=null,K=new qe(0),_e=0,Ee=t.width,Ce=t.height,ge=1,Fe=null,xt=null,Ie=new ft(0,0,Ee,Ce),Qe=new ft(0,0,Ee,Ce),nt=!1,Ge=new lr,Ut=new Uo,At=!1,nn=!1,ht=new St,Bn=new q,Nt=new ft,pn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},mn=!1;function _n(){return Z===null?ge:1}let F=i;function gn(y,D){return t.getContext(y,D)}let ct,ut,fe,bt,Ne,De,C,v,z,ie,te,ae,he,J,j,le,L,ee,$,ce,se,oe,Me;try{let y={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",we,!1),t.addEventListener("webglcontextrestored",Be,!1),t.addEventListener("webglcontextcreationerror",pe,!1),F===null){let D="webgl2";if(F=gn(D,y),F===null)throw gn(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(y){throw t.removeEventListener("webglcontextlost",we,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),Le("WebGLRenderer: "+y.message),y}function ke(){ct=new cM(F),ct.init(),se=new XT(F,ct),ut=new jR(F,ct,e,se),fe=new HT(F,ct),ut.reversedDepthBuffer&&u&&fe.buffers.depth.setReversed(!0),P=F.createFramebuffer(),I=F.createFramebuffer(),B=F.createFramebuffer(),bt=new dM(F),Ne=new CT,De=new WT(F,ct,fe,Ne,ut,se,bt),C=new lM(b),v=new pA(F),oe=new KR(F,v),z=new uM(F,v,bt,oe),ie=new pM(F,z,v,oe,bt),ee=new fM(F,ut,De),j=new QR(Ne),te=new wT(b,C,ct,ut,oe,j),ae=new JT(b,Ne),he=new IT,J=new FT(ct),L=new JR(b,C,fe,ie,_,l),le=new VT(b,ie,ut),Me=new KT(F,bt,ut,fe),$=new ZR(F,ct,bt),ce=new hM(F,ct,bt),bt.programs=te.programs,b.capabilities=ut,b.extensions=ct,b.properties=Ne,b.renderLists=he,b.shadowMap=le,b.state=fe,b.info=bt}S!==un&&(w=new _M(S,t.width,t.height,o,r,s));let re=new nh(b,F);this.xr=re,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let y=ct.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=ct.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(y){y!==void 0&&(ge=y,this.setSize(Ee,Ce,!1))},this.getSize=function(y){return y.set(Ee,Ce)},this.setSize=function(y,D,X=!0){if(re.isPresenting){Oe("WebGLRenderer: Can't change size while VR device is presenting.");return}Ee=y,Ce=D,t.width=Math.floor(y*ge),t.height=Math.floor(D*ge),X===!0&&(t.style.width=y+"px",t.style.height=D+"px"),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,y,D)},this.getDrawingBufferSize=function(y){return y.set(Ee*ge,Ce*ge).floor()},this.setDrawingBufferSize=function(y,D,X){Ee=y,Ce=D,ge=X,t.width=Math.floor(y*X),t.height=Math.floor(D*X),this.setViewport(0,0,y,D)},this.setEffects=function(y){if(S===un){Le("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let D=0;D<y.length;D++)if(y[D].isOutputPass===!0){Oe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(ne)},this.getViewport=function(y){return y.copy(Ie)},this.setViewport=function(y,D,X,k){y.isVector4?Ie.set(y.x,y.y,y.z,y.w):Ie.set(y,D,X,k),fe.viewport(ne.copy(Ie).multiplyScalar(_n()).round())},this.getScissor=function(y){return y.copy(Qe)},this.setScissor=function(y,D,X,k){y.isVector4?Qe.set(y.x,y.y,y.z,y.w):Qe.set(y,D,X,k),fe.scissor(ve.copy(Qe).multiplyScalar(_n()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(y){fe.setScissorTest(nt=y)},this.setOpaqueSort=function(y){Fe=y},this.setTransparentSort=function(y){xt=y},this.getClearColor=function(y){return y.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(y=!0,D=!0,X=!0){let k=0;if(y){let G=!1;if(Z!==null){let de=Z.texture.format;G=p.has(de)}if(G){let de=Z.texture.type,ye=g.has(de),ue=L.getClearColor(),Se=L.getClearAlpha(),Re=ue.r,Ue=ue.g,Ve=ue.b;ye?(E[0]=Re,E[1]=Ue,E[2]=Ve,E[3]=Se,F.clearBufferuiv(F.COLOR,0,E)):(R[0]=Re,R[1]=Ue,R[2]=Ve,R[3]=Se,F.clearBufferiv(F.COLOR,0,R))}else k|=F.COLOR_BUFFER_BIT}D&&(k|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(k|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&F.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),O=y},this.dispose=function(){t.removeEventListener("webglcontextlost",we,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),L.dispose(),he.dispose(),J.dispose(),De.dispose(),Ne.dispose(),C.dispose(),ie.dispose(),z.dispose(),oe.dispose(),Me.dispose(),te.dispose(),re.dispose(),re.removeEventListener("sessionstart",wh),re.removeEventListener("sessionend",Ch),Yi.stop()};function we(y){y.preventDefault(),Gu("WebGLRenderer: Context Lost."),T=!0}function Be(){Gu("WebGLRenderer: Context Restored."),T=!1;let y=bt.autoReset,D=le.enabled,X=le.autoUpdate,k=le.needsUpdate,G=le.type;ke(),bt.autoReset=y,le.enabled=D,le.autoUpdate=X,le.needsUpdate=k,le.type=G}function pe(y){Le("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function et(y){let D=y.target;D.removeEventListener("dispose",et),It(D)}function It(y){Ri(y),Ne.remove(y)}function Ri(y){let D=Ne.get(y).programs;D!==void 0&&(D.forEach(function(X){te.releaseProgram(X)}),y.isShaderMaterial&&te.releaseShaderCache(y))}this.renderBufferDirect=function(y,D,X,k,G,de){D===null&&(D=pn);let ye=G.isMesh&&G.matrixWorld.determinantAffine()<0,ue=y_(y,D,X,k,G);fe.setMaterial(k,ye);let Se=X.index,Re=1;if(k.wireframe===!0){if(Se=z.getWireframeAttribute(X),Se===void 0)return;Re=2}let Ue=X.drawRange,Ve=X.attributes.position,Ae=Ue.start*Re,He=(Ue.start+Ue.count)*Re;de!==null&&(Ae=Math.max(Ae,de.start*Re),He=Math.min(He,(de.start+de.count)*Re)),Se!==null?(Ae=Math.max(Ae,0),He=Math.min(He,Se.count)):Ve!=null&&(Ae=Math.max(Ae,0),He=Math.min(He,Ve.count));let vt=He-Ae;if(vt<0||vt===1/0)return;oe.setup(G,k,ue,X,Se);let at,it=$;if(Se!==null&&(at=v.get(Se),it=ce,it.setIndex(at)),G.isMesh)k.wireframe===!0?(fe.setLineWidth(k.wireframeLinewidth*_n()),it.setMode(F.LINES)):it.setMode(F.TRIANGLES);else if(G.isLine){let zt=k.linewidth;zt===void 0&&(zt=1),fe.setLineWidth(zt*_n()),G.isLineSegments?it.setMode(F.LINES):G.isLineLoop?it.setMode(F.LINE_LOOP):it.setMode(F.LINE_STRIP)}else G.isPoints?it.setMode(F.POINTS):G.isSprite&&it.setMode(F.TRIANGLES);if(G.isBatchedMesh)if(ct.get("WEBGL_multi_draw"))it.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{let zt=G._multiDrawStarts,be=G._multiDrawCounts,qt=G._multiDrawCount,Je=Se?v.get(Se).bytesPerElement:1,Ji=Ne.get(k).currentProgram.getUniforms();for(let Gt=0;Gt<qt;Gt++)Ji.setValue(F,"_gl_DrawID",Gt),it.render(zt[Gt]/Je,be[Gt])}else if(G.isInstancedMesh)it.renderInstances(Ae,vt,G.count);else if(X.isInstancedBufferGeometry){let zt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,be=Math.min(X.instanceCount,zt);it.renderInstances(Ae,vt,be)}else it.render(Ae,vt)};function Th(y,D,X,k){O!==null&&y.isNodeMaterial&&O.setObject(k,y),At===!0&&j.setState(y,X,!1),y.transparent===!0&&y.side===Yn&&y.forceSinglePass===!1?(y.side=jt,y.needsUpdate=!0,vs(y,D,k),y.side=Wi,y.needsUpdate=!0,vs(y,D,k),y.side=Yn):vs(y,D,k)}this.compile=function(y,D,X=null){X===null&&(X=y),O!==null&&O.renderStart(y,D,X),M=J.get(X),M.init(D),x.push(M),X.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(M.pushLight(G),G.castShadow&&M.pushShadow(G))}),y!==X&&y.traverseVisible(function(G){G.isLight&&G.layers.test(D.layers)&&(M.pushLight(G),G.castShadow&&M.pushShadow(G))}),M.setupLights(),O!==null&&O.updateLights(M.state.lightsArray),nn=this.localClippingEnabled,At=j.init(this.clippingPlanes,nn),At===!0&&j.setGlobalState(this.clippingPlanes,D),O!==null&&le.render(M.state.shadowsArray,X,D);let k=new Set;return y.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;let de=G.material;if(de)if(Array.isArray(de))for(let ye=0;ye<de.length;ye++){let ue=de[ye];Th(ue,X,D,G),k.add(ue)}else Th(de,X,D,G),k.add(de)}),M=x.pop(),O!==null&&O.renderEnd(),k},this.compileAsync=function(y,D,X=null){let k=this.compile(y,D,X);return new Promise(G=>{function de(){if(k.forEach(function(ye){let Se=Ne.get(ye).currentProgram;(Se===void 0||Se.isReady())&&k.delete(ye)}),k.size===0){G(y);return}setTimeout(de,10)}ct.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let lc=null;function x_(y){lc&&lc(y)}function wh(){Yi.stop()}function Ch(){Yi.start()}let Yi=new _m;Yi.setAnimationLoop(x_),typeof self<"u"&&Yi.setContext(self),this.setAnimationLoop=function(y){lc=y,re.setAnimationLoop(y),y===null?Yi.stop():Yi.start()},re.addEventListener("sessionstart",wh),re.addEventListener("sessionend",Ch),this.render=function(y,D){if(D!==void 0&&D.isCamera!==!0){Le("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;O!==null&&O.renderStart(y,D);let X=re.enabled===!0&&re.isPresenting===!0,k=w!==null&&(Z===null||X)&&w.begin(b,Z);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(D),D=re.getCamera()),y.isScene===!0&&y.onBeforeRender(b,y,D,Z),M=J.get(y,x.length),M.init(D),M.state.textureUnits=De.getTextureUnits(),x.push(M),ht.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?Ut.setFromArrayCamera(D):Ge.setFromProjectionMatrix(ht,vn,D.reversedDepth),nn=this.localClippingEnabled,At=j.init(this.clippingPlanes,nn),N=he.get(y,m.length),N.init(),m.push(N),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let ye=b.xr.getDepthSensingMesh();ye!==null&&cc(ye,D,-1/0,b.sortObjects)}cc(y,D,0,b.sortObjects),N.finish(),O!==null&&O.updateLights(M.state.lightsArray),b.sortObjects===!0&&N.sort(Fe,xt),mn=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,mn&&L.addToRenderList(N,y),this.info.autoReset===!0&&this.info.reset(),At===!0&&j.beginShadows();let G=M.state.shadowsArray;if(le.render(G,y,D),At===!0&&j.endShadows(),(k&&w.hasRenderPass())===!1){let ye=N.opaque,ue=N.transmissive;if(M.setupLights(),D.isArrayCamera){let Se=D.cameras;if(ue.length>0)for(let Re=0,Ue=Se.length;Re<Ue;Re++){let Ve=Se[Re];Ih(ye,ue,y,Ve)}mn&&L.render(y);for(let Re=0,Ue=Se.length;Re<Ue;Re++){let Ve=Se[Re];Nh(N,y,Ve,Ve.viewport)}}else ue.length>0&&Ih(ye,ue,y,D),mn&&L.render(y),Nh(N,y,D)}Z!==null&&U===0&&(De.updateMultisampleRenderTarget(Z),De.updateRenderTargetMipmap(Z)),k&&w.end(b),y.isScene===!0&&y.onAfterRender(b,y,D),oe.resetDefaultState(),W=-1,Y=null,x.pop(),x.length>0?(M=x[x.length-1],De.setTextureUnits(M.state.textureUnits),At===!0&&j.setGlobalState(b.clippingPlanes,M.state.camera)):M=null,m.pop(),m.length>0?N=m[m.length-1]:N=null,O!==null&&O.renderEnd()};function cc(y,D,X,k){if(y.visible===!1)return;if(y.layers.test(D.layers)){if(y.isGroup)X=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(D);else if(y.isLight)M.pushLight(y),y.castShadow&&M.pushShadow(y);else if(y.isSprite){let ye=D.isArrayCamera?Ut:Ge;if(!y.frustumCulled||y.intersectsFrustum(ye)){k&&Nt.setFromMatrixPosition(y.matrixWorld).applyMatrix4(ht);let ue=ie.update(y),Se=y.material;Se.visible&&N.push(y,ue,Se,X,Nt.z,null,D)}}else if(y.isMesh||y.isLine||y.isPoints){let ye=D.isArrayCamera?Ut:Ge;if(!y.frustumCulled||y.intersectsFrustum(ye)){let ue=ie.update(y),Se=y.material;if(k&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Nt.copy(y.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),Nt.copy(ue.boundingSphere.center)),Nt.applyMatrix4(y.matrixWorld).applyMatrix4(ht)),Array.isArray(Se)){let Re=ue.groups;for(let Ue=0,Ve=Re.length;Ue<Ve;Ue++){let Ae=Re[Ue],He=Se[Ae.materialIndex];He&&He.visible&&N.push(y,ue,He,X,Nt.z,Ae,D)}}else Se.visible&&N.push(y,ue,Se,X,Nt.z,null,D)}}}let de=y.children;for(let ye=0,ue=de.length;ye<ue;ye++)cc(de[ye],D,X,k)}function Nh(y,D,X,k){let{opaque:G,transmissive:de,transparent:ye}=y;M.setupLightsView(X),At===!0&&j.setGlobalState(b.clippingPlanes,X),k&&fe.viewport(ne.copy(k)),G.length>0&&Ra(G,D,X),de.length>0&&Ra(de,D,X),ye.length>0&&Ra(ye,D,X),fe.buffers.depth.setTest(!0),fe.buffers.depth.setMask(!0),fe.buffers.color.setMask(!0),fe.setPolygonOffset(!1)}function Ih(y,D,X,k){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[k.id]===void 0){let Ae=ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[k.id]=new ln(1,1,{generateMipmaps:!0,type:Ae?Ln:un,minFilter:gi,samples:Math.max(4,ut.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:We.workingColorSpace})}let de=M.state.transmissionRenderTarget[k.id],ye=k.viewport||ne;de.setSize(ye.z*b.transmissionResolutionScale,ye.w*b.transmissionResolutionScale);let ue=b.getRenderTarget(),Se=b.getActiveCubeFace(),Re=b.getActiveMipmapLevel();b.setRenderTarget(de),b.getClearColor(K),_e=b.getClearAlpha(),_e<1&&b.setClearColor(16777215,.5),b.clear(),mn&&L.render(X);let Ue=b.toneMapping;b.toneMapping=Jn;let Ve=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),M.setupLightsView(k),At===!0&&j.setGlobalState(b.clippingPlanes,k),Ra(y,X,k),De.updateMultisampleRenderTarget(de),De.updateRenderTargetMipmap(de),ct.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let He=0,vt=D.length;He<vt;He++){let at=D[He],{object:it,geometry:zt,material:be,group:qt}=at;if(be.side===Yn&&it.layers.test(k.layers)){let Je=be.side;be.side=jt,be.needsUpdate=!0,Oh(it,X,k,zt,be,qt),be.side=Je,be.needsUpdate=!0,Ae=!0}}Ae===!0&&(De.updateMultisampleRenderTarget(de),De.updateRenderTargetMipmap(de))}b.setRenderTarget(ue,Se,Re),b.setClearColor(K,_e),Ve!==void 0&&(k.viewport=Ve),b.toneMapping=Ue}function Ra(y,D,X){let k=D.isScene===!0?D.overrideMaterial:null;for(let G=0,de=y.length;G<de;G++){let ye=y[G],{object:ue,geometry:Se,group:Re}=ye,Ue=ye.material;Ue.allowOverride===!0&&k!==null&&(Ue=k),ue.layers.test(X.layers)&&Oh(ue,D,X,Se,Ue,Re)}}function Oh(y,D,X,k,G,de){O!==null&&G.isNodeMaterial&&O.setObject(y,G),y.onBeforeRender(b,D,X,k,G,de),y.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),G.onBeforeRender(b,D,X,k,y,de),G.transparent===!0&&G.side===Yn&&G.forceSinglePass===!1?(G.side=jt,G.needsUpdate=!0,b.renderBufferDirect(X,D,k,G,y,de),G.side=Wi,G.needsUpdate=!0,b.renderBufferDirect(X,D,k,G,y,de),G.side=Yn):b.renderBufferDirect(X,D,k,G,y,de),y.onAfterRender(b,D,X,k,G,de)}function Lh(y){let D=0;for(let X of y)X.texture!==null&&D++;return D}function vs(y,D,X){D.isScene!==!0&&(D=pn);let k=Ne.get(y),G=M.state.lights,de=M.state.shadowsArray,ye=G.state.version,ue=te.getParameters(y,G.state,de,D,X,M.state.lightProbeGridArray),Se=te.getProgramCacheKey(ue),Re=k.programs;k.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?D.environment:null,k.fog=D.fog;let Ue=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;k.envMap=C.get(y.envMap||k.environment,Ue),k.envMapRotation=k.environment!==null&&y.envMap===null?D.environmentRotation:y.envMapRotation,Re===void 0&&(y.addEventListener("dispose",et),Re=new Map,k.programs=Re,k.programVariants=new Map);let Ve=Re.get(Se);if(Ve!==void 0){if(k.currentProgram===Ve&&k.lightsStateVersion===ye)return Dh(y,ue),Ve}else ue.uniforms=te.getUniforms(y),O!==null&&y.isNodeMaterial&&O.build(y,X,ue),y.onBeforeCompile(ue,b),Ve=te.acquireProgram(ue,Se),Re.set(Se,Ve),k.uniforms=ue.uniforms;let Ae=k.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ae.clippingPlanes=j.uniform),Dh(y,ue),k.needsLights=A_(y),k.lightsStateVersion=ye,k.needsLights&&(Ae.ambientLightColor.value=G.state.ambient,Ae.lightProbe.value=G.state.probe,Ae.sunLights.value=G.state.sun,Ae.sunLightShadows.value=G.state.sunShadow,Ae.directionalLights.value=G.state.directional,Ae.directionalLightShadows.value=G.state.directionalShadow,Ae.spotLights.value=G.state.spot,Ae.spotLightShadows.value=G.state.spotShadow,Ae.rectAreaLights.value=G.state.rectArea,Ae.ltc_1.value=G.state.rectAreaLTC1,Ae.ltc_2.value=G.state.rectAreaLTC2,Ae.pointLights.value=G.state.point,Ae.pointLightShadows.value=G.state.pointShadow,Ae.hemisphereLights.value=G.state.hemi,Ae.sunShadowMatrix.value=G.state.sunShadowMatrix,Ae.sunShadowCascade.value=G.state.sunShadowCascade,Ae.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ae.spotLightMatrix.value=G.state.spotLightMatrix,Ae.spotLightMap.value=G.state.spotLightMap,Ae.pointShadowMatrix.value=G.state.pointShadowMatrix),k.numLightProbeGrids=Lh(M.state.lightProbeGridArray),k.currentProgram=Ve,k.uniformsList=null,Ve}function v_(y,D,X,k,G){let de=Ne.get(y),ye=de.currentProgram.id+","+k+","+G,ue=de.programVariants.get(ye);return ue===void 0?(ue=vs(y,D,X),de.programVariants.set(ye,ue)):(de.currentProgram=ue,de.uniformsList=null,de.outputColorSpace=k,de.toneMapping=G),ue}function Ph(y){if(y.uniformsList===null){let D=y.currentProgram.getUniforms();y.uniformsList=ls.seqWithValue(D.seq,y.uniforms)}return y.uniformsList}function Dh(y,D){let X=Ne.get(y);X.outputColorSpace=D.outputColorSpace,X.batching=D.batching,X.batchingColor=D.batchingColor,X.instancing=D.instancing,X.instancingColor=D.instancingColor,X.instancingMorph=D.instancingMorph,X.skinning=D.skinning,X.morphTargets=D.morphTargets,X.morphNormals=D.morphNormals,X.morphColors=D.morphColors,X.morphTargetsCount=D.morphTargetsCount,X.numClippingPlanes=D.numClippingPlanes,X.numIntersection=D.numClipIntersection,X.vertexAlphas=D.vertexAlphas,X.vertexTangents=D.vertexTangents,X.toneMapping=D.toneMapping}function y_(y,D,X,k,G){D.isScene!==!0&&(D=pn),De.resetTextureUnits();let de=D.fog,ye=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?D.environment:null,ue=Z===null?b.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:We.workingColorSpace,Se=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Re=C.get(k.envMap||ye,Se),Ue=k.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ve=!!X.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ae=!!X.morphAttributes.position,He=!!X.morphAttributes.normal,vt=!!X.morphAttributes.color,at=Jn;k.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(at=b.toneMapping);let it=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,zt=it!==void 0?it.length:0,be=Ne.get(k),qt=M.state.lights;if(At===!0&&(nn===!0||y!==Y)){let dt=y===Y&&k.id===W;j.setState(k,y,dt)}let Je=!1,Ji=!1;k.version===be.__version?be.needsLights&&be.lightsStateVersion!==qt.state.version||G.isBatchedMesh&&be.batching===!1||!G.isBatchedMesh&&be.batching===!0||G.isBatchedMesh&&be.batchingColor===!0&&G._colorsTexture===null||G.isBatchedMesh&&be.batchingColor===!1&&G._colorsTexture!==null||G.isInstancedMesh&&be.instancing===!1||!G.isInstancedMesh&&be.instancing===!0||G.isSkinnedMesh&&be.skinning===!1||!G.isSkinnedMesh&&be.skinning===!0||G.isInstancedMesh&&be.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&be.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&be.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&be.instancingMorph===!1&&G.morphTexture!==null||be.envMap!==Re||k.fog===!0&&be.fog!==de||be.numClippingPlanes!==void 0&&(be.numClippingPlanes!==j.numPlanes||be.numIntersection!==j.numIntersection)||be.vertexAlphas!==Ue||be.vertexTangents!==Ve||be.morphTargets!==Ae||be.morphNormals!==He||be.morphColors!==vt||be.morphTargetsCount!==zt||be.numLightProbeGrids!==Lh(M.state.lightProbeGridArray)?Je=!0:(be.outputColorSpace!==ue||be.toneMapping!==at)&&(Ji=!0):(Je=!0,be.__version=k.version);let Gt=be.currentProgram;(Je===!0||Ji===!0)&&(Gt=Ji===!0?v_(k,D,G,ue,at):vs(k,D,G),O&&k.isNodeMaterial&&O.onUpdateProgram(k,Gt,be));let Ma=!1,Mi=!1,Ki=!1,$e=Gt.getUniforms(),Ft=be.uniforms;if(fe.useProgram(Gt.program)&&(Ma=!0,Mi=!0,Ki=!0),k.id!==W&&(W=k.id,Mi=!0),Ma||Y!==y){fe.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),$e.setValue(F,"projectionMatrix",y.projectionMatrix),$e.setValue(F,"viewMatrix",y.matrixWorldInverse);let Ot=$e.map.cameraPosition;Ot!==void 0&&Ot.setValue(F,Bn.setFromMatrixPosition(y.matrixWorld)),ut.logarithmicDepthBuffer&&$e.setValue(F,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&$e.setValue(F,"isOrthographic",y.isOrthographicCamera===!0),Y!==y&&(Y=y,Mi=!0,Ki=!0)}if(be.needsLights&&(qt.state.sunShadowMap.length>0&&$e.setValue(F,"sunShadowMap",qt.state.sunShadowMap,De),qt.state.directionalShadowMap.length>0&&$e.setValue(F,"directionalShadowMap",qt.state.directionalShadowMap,De),qt.state.spotShadowMap.length>0&&$e.setValue(F,"spotShadowMap",qt.state.spotShadowMap,De),qt.state.pointShadowMap.length>0&&$e.setValue(F,"pointShadowMap",qt.state.pointShadowMap,De)),G.isSkinnedMesh){$e.setOptional(F,G,"bindMatrix"),$e.setOptional(F,G,"bindMatrixInverse");let dt=G.skeleton;dt&&(dt.boneTexture===null&&dt.computeBoneTexture(),$e.setValue(F,"boneTexture",dt.boneTexture,De))}G.isBatchedMesh&&($e.setOptional(F,G,"batchingTexture"),$e.setValue(F,"batchingTexture",G._matricesTexture,De),$e.setOptional(F,G,"batchingIdTexture"),$e.setValue(F,"batchingIdTexture",G._indirectTexture,De),$e.setOptional(F,G,"batchingColorTexture"),G._colorsTexture!==null&&$e.setValue(F,"batchingColorTexture",G._colorsTexture,De));let Mn=X.morphAttributes;if((Mn.position!==void 0||Mn.normal!==void 0||Mn.color!==void 0)&&ee.update(G,X,Gt),(Mi||be.receiveShadow!==G.receiveShadow)&&(be.receiveShadow=G.receiveShadow,$e.setValue(F,"receiveShadow",G.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&D.environment!==null&&(Ft.envMapIntensity.value=D.environmentIntensity),Ft.dfgLUT!==void 0&&(Ft.dfgLUT.value=jT()),Mi){if($e.setValue(F,"toneMappingExposure",b.toneMappingExposure),be.needsLights&&E_(Ft,Ki),de&&k.fog===!0&&ae.refreshFogUniforms(Ft,de),ae.refreshMaterialUniforms(Ft,k,ge,Ce,M.state.transmissionRenderTarget[y.id]),be.needsLights&&be.numLightProbeGrids>0){let dt=A,Ot=0;for(let si of M.state.lightProbeGridArray)si.texture!==null&&(dt.textures[Ot]=si.texture,dt.min[Ot]=si.boundingBox.min,dt.max[Ot]=si.boundingBox.max,dt.resolution[Ot]=si.resolution,Ot++);for(let si in dt)dt[si].length=Ot;Ft.probesSH.value=dt.textures,Ft.probesMin.value=dt.min,Ft.probesMax.value=dt.max,Ft.probesResolution.value=dt.resolution}ls.upload(F,Ph(be),Ft,De)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(ls.upload(F,Ph(be),Ft,De),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&$e.setValue(F,"center",G.center),$e.setValue(F,"modelViewMatrix",G.modelViewMatrix),$e.setValue(F,"normalMatrix",G.normalMatrix),$e.setValue(F,"modelMatrix",G.matrixWorld),k.uniformsGroups!==void 0){let dt=k.uniformsGroups;for(let Ot=0,si=dt.length;Ot<si;Ot++){let Fh=dt[Ot];Me.update(Fh,Gt),Me.bind(Fh,Gt)}}return Gt}function E_(y,D){y.ambientLightColor.needsUpdate=D,y.lightProbe.needsUpdate=D,y.sunLights.needsUpdate=D,y.sunLightShadows.needsUpdate=D,y.directionalLights.needsUpdate=D,y.directionalLightShadows.needsUpdate=D,y.pointLights.needsUpdate=D,y.pointLightShadows.needsUpdate=D,y.spotLights.needsUpdate=D,y.spotLightShadows.needsUpdate=D,y.rectAreaLights.needsUpdate=D,y.hemisphereLights.needsUpdate=D}function A_(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return V},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return Z},this.setRenderTargetTextures=function(y,D,X){let k=Ne.get(y);k.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Ne.get(y.texture).__webglTexture=D,Ne.get(y.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:X,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,D){let X=Ne.get(y);X.__webglFramebuffer=D,X.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(y,D=0,X=0){Z=y,V=D,U=X;let k=null,G=!1,de=!1;if(y){let ue=Ne.get(y);if(ue.__useDefaultFramebuffer!==void 0){fe.bindFramebuffer(F.FRAMEBUFFER,ue.__webglFramebuffer),ne.copy(y.viewport),ve.copy(y.scissor),Te=y.scissorTest,fe.viewport(ne),fe.scissor(ve),fe.setScissorTest(Te),W=-1;return}else if(ue.__webglFramebuffer===void 0)De.setupRenderTarget(y);else if(ue.__hasExternalTextures)De.rebindTextures(y,Ne.get(y.texture).__webglTexture,Ne.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let Ue=y.depthTexture;if(ue.__boundDepthTexture!==Ue){if(Ue!==null&&Ne.has(Ue)&&(y.width!==Ue.image.width||y.height!==Ue.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(y)}}let Se=y.texture;(Se.isData3DTexture||Se.isDataArrayTexture||Se.isCompressedArrayTexture)&&(de=!0);let Re=Ne.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Re[D])?k=Re[D][X]:k=Re[D],G=!0):y.samples>0&&De.useMultisampledRTT(y)===!1?k=Ne.get(y).__webglMultisampledFramebuffer:Array.isArray(Re)?k=Re[X]:k=Re,ne.copy(y.viewport),ve.copy(y.scissor),Te=y.scissorTest}else ne.copy(Ie).multiplyScalar(ge).floor(),ve.copy(Qe).multiplyScalar(ge).floor(),Te=nt;if(X!==0&&(k=P),fe.bindFramebuffer(F.FRAMEBUFFER,k)&&fe.drawBuffers(y,k),fe.viewport(ne),fe.scissor(ve),fe.setScissorTest(Te),G){let ue=Ne.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,ue.__webglTexture,X)}else if(de){let ue=D;for(let Se=0;Se<y.textures.length;Se++){let Re=Ne.get(y.textures[Se]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Se,Re.__webglTexture,X,ue)}}else if(y!==null&&X!==0){let ue=Ne.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ue.__webglTexture,X)}W=-1};function Uh(y){let D=Ne.get(y);return(D.__readFormat!==y.format||D.__readType!==y.type)&&(D.__readFormat=y.format,D.__readType=y.type,D.__formatReadable=ut.textureFormatReadable(y.format),D.__typeReadable=ut.textureTypeReadable(y.type)),D}this.readRenderTargetPixels=function(y,D,X,k,G,de,ye,ue=0){if(!(y&&y.isWebGLRenderTarget)){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=Ne.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ye!==void 0&&(Se=Se[ye],Array.isArray(Se)&&(Se=Se[0])),Se){fe.bindFramebuffer(F.FRAMEBUFFER,Se);try{let Re=y.textures[ue],Ue=Re.format,Ve=Re.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue);let Ae=Uh(Re);if(Ae.__formatReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ae.__typeReadable===!1){Le("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=y.width-k&&X>=0&&X<=y.height-G&&F.readPixels(D,X,k,G,se.convert(Ue),se.convert(Ve),de)}finally{let Re=Z!==null?Ne.get(Z).__webglFramebuffer:null;fe.bindFramebuffer(F.FRAMEBUFFER,Re)}}},this.readRenderTargetPixelsAsync=async function(y,D,X,k,G,de,ye,ue=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=Ne.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ye!==void 0&&(Se=Se[ye],Array.isArray(Se)&&(Se=Se[0])),Se)if(D>=0&&D<=y.width-k&&X>=0&&X<=y.height-G){fe.bindFramebuffer(F.FRAMEBUFFER,Se);let Re=y.textures[ue],Ue=Re.format,Ve=Re.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ue);let Ae=Uh(Re);if(Ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let He=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,He),F.bufferData(F.PIXEL_PACK_BUFFER,de.byteLength,F.STREAM_READ),F.readPixels(D,X,k,G,se.convert(Ue),se.convert(Ve),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let vt=Z!==null?Ne.get(Z).__webglFramebuffer:null;fe.bindFramebuffer(F.FRAMEBUFFER,vt);let at=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Vp(F,at,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,He),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,de),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(He),F.deleteSync(at),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,D=null,X=0){let k=Math.pow(2,-X),G=Math.floor(y.image.width*k),de=Math.floor(y.image.height*k),ye=D!==null?D.x:0,ue=D!==null?D.y:0;De.setTexture2D(y,0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,ye,ue,G,de),fe.unbindTexture()},this.copyTextureToTexture=function(y,D,X=null,k=null,G=0,de=0){let ye,ue,Se,Re,Ue,Ve,Ae,He,vt,at=y.isCompressedTexture?y.mipmaps[de]:y.image;if(X!==null)ye=X.max.x-X.min.x,ue=X.max.y-X.min.y,Se=X.isBox3?X.max.z-X.min.z:1,Re=X.min.x,Ue=X.min.y,Ve=X.isBox3?X.min.z:0;else{let $e=Math.pow(2,-G);ye=Math.floor(at.width*$e),ue=Math.floor(at.height*$e),y.isDataArrayTexture?Se=at.depth:y.isData3DTexture?Se=Math.floor(at.depth*$e):Se=1,Re=0,Ue=0,Ve=0}k!==null?(Ae=k.x,He=k.y,vt=k.z):(Ae=0,He=0,vt=0);let it=se.convert(D.format),zt=se.convert(D.type),be;D.isData3DTexture?(De.setTexture3D(D,0),be=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(De.setTexture2DArray(D,0),be=F.TEXTURE_2D_ARRAY):(De.setTexture2D(D,0),be=F.TEXTURE_2D),fe.activeTexture(F.TEXTURE0),fe.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),fe.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),fe.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let qt=fe.getParameter(F.UNPACK_ROW_LENGTH),Je=fe.getParameter(F.UNPACK_IMAGE_HEIGHT),Ji=fe.getParameter(F.UNPACK_SKIP_PIXELS),Gt=fe.getParameter(F.UNPACK_SKIP_ROWS),Ma=fe.getParameter(F.UNPACK_SKIP_IMAGES);fe.pixelStorei(F.UNPACK_ROW_LENGTH,at.width),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,at.height),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,Re),fe.pixelStorei(F.UNPACK_SKIP_ROWS,Ue),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,Ve);let Mi=y.isDataArrayTexture||y.isData3DTexture,Ki=D.isDataArrayTexture||D.isData3DTexture;if(y.isDepthTexture){let $e=Ne.get(y),Ft=Ne.get(D),Mn=Ne.get($e.__renderTarget),dt=Ne.get(Ft.__renderTarget);fe.bindFramebuffer(F.READ_FRAMEBUFFER,Mn.__webglFramebuffer),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let Ot=0;Ot<Se;Ot++)Mi&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ne.get(y).__webglTexture,G,Ve+Ot),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ne.get(D).__webglTexture,de,vt+Ot)),F.blitFramebuffer(Re,Ue,Re+ye,Ue+ue,Ae,He,Ae+ye,He+ue,F.DEPTH_BUFFER_BIT,F.NEAREST);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(G!==0||y.isRenderTargetTexture||Ne.has(y)){let $e=Ne.get(y),Ft=Ne.get(D);fe.bindFramebuffer(F.READ_FRAMEBUFFER,I),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let Mn=0;Mn<Se;Mn++)Mi?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,$e.__webglTexture,G,Ve+Mn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,$e.__webglTexture,G),Ki?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ft.__webglTexture,de,vt+Mn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Ft.__webglTexture,de),G!==0?F.blitFramebuffer(Re,Ue,Re+ye,Ue+ue,Ae,He,Ae+ye,He+ue,F.COLOR_BUFFER_BIT,F.NEAREST):Ki?F.copyTexSubImage3D(be,de,Ae,He,vt+Mn,Re,Ue,ye,ue):F.copyTexSubImage2D(be,de,Ae,He,Re,Ue,ye,ue);fe.bindFramebuffer(F.READ_FRAMEBUFFER,null),fe.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Ki?y.isDataTexture||y.isData3DTexture?F.texSubImage3D(be,de,Ae,He,vt,ye,ue,Se,it,zt,at.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(be,de,Ae,He,vt,ye,ue,Se,it,at.data):F.texSubImage3D(be,de,Ae,He,vt,ye,ue,Se,it,zt,at):y.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,de,Ae,He,ye,ue,it,zt,at.data):y.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,de,Ae,He,at.width,at.height,it,at.data):F.texSubImage2D(F.TEXTURE_2D,de,Ae,He,ye,ue,it,zt,at);fe.pixelStorei(F.UNPACK_ROW_LENGTH,qt),fe.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Je),fe.pixelStorei(F.UNPACK_SKIP_PIXELS,Ji),fe.pixelStorei(F.UNPACK_SKIP_ROWS,Gt),fe.pixelStorei(F.UNPACK_SKIP_IMAGES,Ma),de===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(be),fe.unbindTexture()},this.initRenderTarget=function(y){Ne.get(y).__webglFramebuffer===void 0&&De.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?De.setTextureCube(y,0):y.isData3DTexture?De.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?De.setTexture2DArray(y,0):De.setTexture2D(y,0),fe.unbindTexture()},this.resetState=function(){V=0,U=0,Z=null,fe.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=We._getDrawingBufferColorSpace(e),t.unpackColorSpace=We._getUnpackColorSpace()}};var pt=n=>document.getElementById(n),An=["#5fffe0","#b68aff","#ffac5c","#62bcff","#ff7bb6"],pr=pt("sky"),Tm=pt("world"),Q=pr.getContext("2d"),Qt,en,gr,Wl,lh,jn=1,mr=0,Dn=0,wm=0,bn=[],Un=0,us,Fn=matchMedia("(prefers-reduced-motion: reduce)").matches,rh=new qs,Xl=new ns(-1,1,1,-1,1,3e3);Xl.position.z=1500;var _r,sh=An.map((n,e)=>{let t=new Image,i="gem"+[4,2,5,1,3][e]+".webp";return t.src=window.localAssets?.[i]??i,t});if(Tm.getContext("webgl2",{alpha:!0,antialias:!0,preserveDrawingBuffer:!0})){_r=new zl({canvas:Tm,alpha:!0,antialias:!0,preserveDrawingBuffer:!0});let n=new Qs(1,72,48);for(let e of sh){let t=new na().load(e.src);t.colorSpace=Yt;let i=new En(n,new ea({matcap:t}));i.userData.flow=Tf(i.material),rh.add(i)}}var ga;function ch(){Qt=pr.clientWidth,en=pr.clientHeight;let n=Math.min(devicePixelRatio,2);pr.width=Qt*n,pr.height=en*n,Q.setTransform(n,0,0,n,0,0),_r?.setPixelRatio(n),_r?.setSize(Qt,en,!1),Object.assign(Xl,{left:0,right:Qt,top:en,bottom:0}),Xl.updateProjectionMatrix(),gr=Qt<=760?Qt:Qt-(pt("txmap")||pt("details")).getBoundingClientRect().width-Qt*.045,Wl=gr*.51,lh=en*(Qt<=760?.52:.477),ga=document.createElement("canvas"),ga.width=pr.width,ga.height=pr.height;let e=ga.getContext("2d");e.scale(n,n);let t=17,i=()=>(t=t*16807%2147483647)/2147483647;for(let r=0;r<Qt*en/540;r++){let s=i()*Qt,a=i()*en;e.fillStyle="rgba(185,210,255,"+(i()**3*.68+.09)+")",e.beginPath(),e.arc(s,a,i()**4*1.05+.25,0,7),e.fill()}}var QT=[[0,0],[-.252,-.21],[.258,.21],[.219,-.287],[-.249,.241]],e1=[[0,-.035],[-.238,-.15],[.23,.075],[.18,-.265],[-.217,.177]];function Cm(){let n=Qt<=760,e=Math.min(gr*(n?.13:.106),en*(n?.106:.146))*jn,t=Math.max(...bn.map(i=>i.pool.activity?i.pool.swaps:i.pool.liq),1);for(let[i,r]of bn.entries()){let[s,a]=(r.pool.dex==="TX DEX"?e1:QT)[i];n&&(s*=1.24,a*=.91);let o=i===0?0:i%2?-.11:.13,l=s*Math.cos(mr)+o*Math.sin(mr);r.z=o*Math.cos(mr)-s*Math.sin(mr),r.x=Wl+l*gr*jn,r.y=lh+a*en*jn+Math.sin(Dn*.47+i*2)*4,r.r=e*(.19+.81*Math.cbrt((r.pool.activity?r.pool.swaps:r.pool.liq)/t))*(1+r.z*.38),i===1&&!n&&(r.y=Math.max(r.y,pt("token").offsetTop+pt("token").offsetHeight+r.r+20)),i===3&&Qt<=1e3&&(r.y=Math.max(r.y,pt("token").offsetTop+pt("token").offsetHeight+r.r+10)),i===2&&(r.y-=n?27:32),yi&&i===Un&&(r.x+=(Wl-r.x)*yi,r.y+=(en*.47-r.y)*yi,r.z+=(.25-r.z)*yi,r.r+=(Math.min(gr*.225,en*.2)*jn-r.r)*yi),Object.assign(r.el.style,{width:r.r*2+"px",height:r.r*2+"px",left:r.x+"px",top:r.y+"px",zIndex:String(10+Math.round(r.z*10))})}}function Hl(n,e,t,i,r){Q.save(),Q.translate(Wl,lh),Q.rotate(e),Q.beginPath(),Q.ellipse(0,0,n,n*t,0,0,7),Q.strokeStyle="rgba(143,175,246,"+i+")",Q.lineWidth=.9,Q.stroke();for(let s=0;s<90;s++){let a=s*.069813+r+Dn*.014;Q.fillStyle=s%15?"#a1c3ff45":"#bddeffae",Q.beginPath(),Q.arc(n*Math.cos(a),n*t*Math.sin(a),s%15?.7:1.85,0,7),Q.fill()}Q.restore()}function t1(){let n=bn[Un];if(n){Q.save();for(let e of bn){if(e===n||vi)continue;let t=e.pool.assets.filter(o=>n.pool.assets.includes(o)).length;if(!t)continue;let{x:i,y:r}=n,s=e.x-i,a=e.y-r;Q.beginPath(),Q.moveTo(i,r),Q.quadraticCurveTo(i+s*.5-a*.22,r+a*.5+s*.22,e.x,e.y),Q.strokeStyle=An[Un]+(t===2?"98":"48"),Q.lineWidth=t===2?2:1.2,Q.setLineDash([5,6]),Q.lineDashOffset=-Dn*7,Q.stroke()}Q.restore()}}function n1(n){let e=n.pool.relative;if(!e)return;let t=Math.min(18,4+Math.round(Math.log1p(Math.abs(e)*1e3)*3));Q.save(),Q.lineWidth=2,Q.lineCap="round",Q.strokeStyle=e>0?"#5fffe0":"#ff82aa";for(let i=0;i<t;i++){let r=(Dn*.46+i*.38196)%1,s=i*2.39996,a=n.r+14+(e>0?1-r:r)*Math.min(55,n.r*.8);Q.globalAlpha=Math.sin(Math.PI*r)*.8,Q.beginPath(),Q.moveTo(n.x+a*Math.cos(s),n.y+a*Math.sin(s)),Q.lineTo(n.x+(a+10)*Math.cos(s),n.y+(a+10)*Math.sin(s)),Q.stroke()}Q.restore()}var vi=!1,yi=0;function ql(n){vi=n,pt("isolate").textContent=n?"Show all":bn[Un]?.pool.hint?"Focus level":"Focus pool",pt("isolate").setAttribute("aria-pressed",String(n));for(let[e,t]of bn.entries())t.el.hidden=n&&e!==Un}pt("isolate").onclick=()=>ql(!vi);window.addEventListener("keydown",n=>{n.key==="Escape"&&!pt("modal").open&&ql(!1)});var ah=null,ih=0,oh=null;function Nm(n){oh=n}function uh(n){ah=n}function Im(n){let e=document.body.dataset.world==="reef",t=Math.min(.05,(n-wm)/1e3);wm=n,Fn||(Dn+=t),yi+=(Number(vi)-yi)*(Fn?1:1-Math.exp(-12*t)),Math.abs(Number(vi)-yi)<.001&&(yi=Number(vi)),Q.clearRect(0,0,Qt,en),Uf(Q,Qt,en,Dn,ga),Cm();let i=Math.min(gr,en*1.42)*jn;Hl(i*.31,-.32,.49,.23,1),Hl(i*.435,.28,.51,.2,2),Hl(i*.55,-.38,.51,.14,3),Hl(i*.61,.22,.66,.09,4),t1();for(let[r,s]of bn.entries()){if(vi&&r!==Un)continue;n1(s),document.body.dataset.world==="cosmos"&&s.pool.ring&&(Q.save(),Q.translate(s.x,s.y),Q.rotate(-16*Math.PI/180),Q.strokeStyle="#bfdcff99",Q.lineWidth=1.3,Q.beginPath(),Q.ellipse(0,0,1.7*s.r,.44*s.r,0,Math.PI,2*Math.PI),Q.stroke(),Q.restore()),!e&&r===Un&&oh&&(Q.save(),Q.translate(s.x,s.y),Q.rotate(.32),Q.lineWidth=2.5,oh.forEach((u,f)=>{Q.strokeStyle=u?u.change>0?"#45ffcc":u.change<0?"#ff779d":"#ffdf86":"#b6c9e488",Q.setLineDash(u?[]:[3,5]),Q.beginPath(),Q.ellipse(0,0,1.95*s.r,.64*s.r,0,Math.PI+f*Math.PI/6+.03,Math.PI+(f+1)*Math.PI/6-.03),Q.stroke()}),Q.restore());let{x:a,y:o,r:l,pool:c}=s;if(s.flow=(s.flow??r*1.82)+(Fn?0:t)*(.36+.081*Math.log2(1+Math.max(0,c.swaps||0))),s.flash&&!Fn){let u=(Dn-s.flash.start)/1.35;u>=1?delete s.flash:(Q.save(),Q.strokeStyle=s.flash.buy?"#5fffe0":"#ff7bb6",Q.globalAlpha=1-u,Q.lineWidth=4,Q.beginPath(),Q.arc(a,o,l+4+42*(s.flash.buy?1-u:u),0,Math.PI*2),Q.stroke(),Q.restore())}if(c.activity){let u=-Math.PI/2,f=u+2*Math.PI;Q.save(),Q.lineWidth=3,Q.beginPath(),Q.arc(a,o,l+3,u,f),Q.strokeStyle=c.swaps?"#ff78b1":"#73809c",Q.stroke(),c.buys&&(Q.beginPath(),Q.arc(a,o,l+3,u,u+2*Math.PI*c.buys/c.swaps),Q.strokeStyle="#63ffdb",Q.stroke()),Q.restore()}let h=Q.createRadialGradient(a,o,l*.45,a,o,l*2.2);if(c.activity&&(Q.globalAlpha=.2+.8*c.intensity),h.addColorStop(0,An[r]+"61"),h.addColorStop(.38,An[r]+"22"),h.addColorStop(1,An[r]+"00"),Q.fillStyle=h,Q.fillRect(a-l*2.2,o-l*2.2,l*4.4,l*4.4),Q.globalAlpha=1,c.swaps){let u=Math.ceil(10*Math.log2(c.swaps+1)),f=Math.round(u*c.buys/c.swaps);for(let _=0;_<u;_++){let S=_<f,p=(_*.618034+Dn*(.16+.032*Math.log2(1+c.swaps)))%1,g=S?1-p:p,E=_*2.39996+(S?1:-1)*(p*1.8+Dn*.15),R=l+5+g*(l*.7+16),A=a+Math.cos(E)*R,N=o+Math.sin(E)*R;Q.globalAlpha=Math.sin(Math.PI*p)*.85,Q.fillStyle=S?"#67ffce":"#ff89ab",Q.beginPath(),Q.arc(A,N,.8+_%4*.3,0,7),Q.fill()}Q.globalAlpha=1}let d=(Dn*(.15+Math.log10(1+c.swaps)*.29)+r*.28)%1;if(c.swaps&&(Q.globalAlpha=.38*(1-d),Q.strokeStyle=An[r],Q.lineWidth=1.5,Q.beginPath(),Q.arc(a,o,l*(1.02+d*.43),0,7),Q.stroke(),Q.globalAlpha=1),r===Un&&ah!==null){ih+=(ah-ih)*(Fn?1:1-Math.exp(-14*t));let u=l+19,f=-Math.PI/2,_=f+Math.PI*2*ih;Q.save(),Q.lineWidth=4,Q.lineCap="round",Q.strokeStyle="#abc1f63b",Q.beginPath(),Q.arc(a,o,u,0,Math.PI*2),Q.stroke();let S=Q.createLinearGradient(a-u,o,a+u,o);S.addColorStop(0,"#aa8bff"),S.addColorStop(1,"#65fff2"),Q.strokeStyle=S,Q.shadowColor="#7edaff",Q.shadowBlur=10,Q.beginPath(),Q.arc(a,o,u,f,_),Q.stroke(),Q.fillStyle="#fff",Q.beginPath(),Q.arc(a+u*Math.cos(_),o+u*Math.sin(_),4,0,Math.PI*2),Q.fill(),Q.restore()}r===Un&&(Q.lineWidth=1,Q.strokeStyle=An[r]+"a8",Q.beginPath(),Q.arc(a,o,l+7,0,7),Q.stroke(),Q.setLineDash([2,7]),Q.beginPath(),Q.arc(a,o,l+12,0,7),Q.stroke(),Q.setLineDash([])),e?Cf(Q,a,o,l,s.flow,An[r]):!_r&&sh[r].naturalWidth&&Q.drawImage(sh[r],a-l,o-l,l*2,l*2),!_r&&!e&&wf(Q,a,o,l,s.flow)}_r&&!e&&(rh.children.forEach((r,s)=>{let a=bn[s];r.visible=!!a&&(!vi||s===Un),a&&(r.userData.flow.value=a.flow??0,r.position.set(a.x,en-a.y,a.z*500),r.scale.setScalar(a.r))}),_r.render(rh,Xl)),requestAnimationFrame(Im)}function Om(n,e){let t=bn.find(i=>i.pool.id===n);t&&!Fn&&(t.flash={start:Dn,buy:e})}function Sa(n,e,t,i){Un=e,Pf(n[e]);let r=document.activeElement?.dataset.pool;pt("labels").replaceChildren(),bn=n.map((s,a)=>{s.activity&&(s.intensity=Ps(s).brightness);let o=document.createElement("button");o.className="node",o.style.setProperty("--tone",An[a]),o.setAttribute("aria-pressed",String(a===e));let l=document.createElement("span");l.className="tag",l.textContent=s.name;let c=document.createElement("small");if(c.textContent=s.dex+" \xB7 "+(s.activity?s.swaps.toLocaleString()+" swaps":i(s.liq)),l.append(c),o.append(l),pt("labels").append(o),o.dataset.pool=s.id,s.assets){let d=document.createElement("span");d.className="backingMark",d.setAttribute("role","img"),o.append(d)}if(s.ring){o.insertAdjacentHTML("afterbegin",tr(s.ring));let d=document.createElement("span");d.className="ringLabel",d.textContent="Reserve change \xB7 "+er(s.ring[5]),o.append(d)}let h=document.createElement("small");if(h.className="preview",h.textContent=s.hint||s.swaps+" swaps \xB7 5m \xB7 "+s.buys+" buys / "+s.sells+" sells",l.append(h),a===e){let d=document.createElement("small");d.className="deep",d.textContent=s.hint||h.textContent+" \xB7 "+i(s.vol)+" volume (24h)",l.append(d)}return o.onclick=d=>{if(d.detail&&hh)return;d.isTrusted&&!document.body.classList.contains("replaying")&&window.dispatchEvent(new CustomEvent("poolwave-pick",{detail:s.id})),t(a),s.dex==="TX DEX"&&Ya();let u=pt("labels").children[a];d.detail?(u.classList.add("peek"),setTimeout(()=>u.classList.remove("peek"),3500)):u.focus({preventScroll:!0})},o.onblur=()=>o.classList.remove("peek"),o.onpointerleave=d=>{d.pointerType==="mouse"&&o.classList.remove("peek")},{pool:s,el:o}}),ql(vi&&!!bn.length),ch(),Cm(),r&&bn.find(s=>s.pool.id===r)?.el.focus({preventScroll:!0})}var hh=!1;pt("space").onpointerdown=n=>{hh=!1,!n.target.closest("#token,.controls,#voyage,#isolate")&&(us={x:n.clientX,angle:mr})};window.addEventListener("pointermove",n=>{if(!us)return;let e=n.clientX-us.x;Math.abs(e)>4&&(hh=!0),mr=Math.max(-.54,Math.min(.54,us.angle+e/gr*2))});window.addEventListener("pointerup",()=>us=null);window.addEventListener("pointercancel",()=>us=null);pt("reset").onclick=()=>{mr=0,jn=1,ql(!1)};pt("plus").onclick=()=>jn=Math.min(1.4,jn+.1);pt("minus").onclick=()=>jn=Math.max(.65,jn-.1);function Lm(n){function e(){document.body.dataset.paused=String(Fn);let t=Fn?"Play motion":"Pause motion";pt("play").title=t,pt("play").setAttribute("aria-label",t),pt("play").innerHTML=n(Fn?"play":"pause")}pt("play").onclick=()=>{Fn=!Fn,e()},e()}window.addEventListener("resize",ch);ch();requestAnimationFrame(Im);async function $l(n,e,t){let i=(s,a)=>Response.json(s,{status:a,headers:{"Cache-Control":"no-store"}});if(!["SOL","JitoSOL","JUP","BONK"].includes(n)||!["100","500","1000","2000"].includes(e))return i({},400);let r=t[n];try{let s=await fetch("https://stakelens.onrender.com/assessment?"+new URLSearchParams({mint:r,positionUsd:e,compare:"jupiter",entry:"poolwave"}),{credentials:"omit",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(45e3)});if(!s.ok)return i({},503);let{report:a}=await s.json(),o=a.comparison;return i1(a,r,Number(e))?i({ray:a.estimatedProceedsUsd,jup:o.proceedsUsdc,rayTime:a.quoteTimestamp,jupTime:o.timestamp,credits:a.disclosures.attribution,usage:a.disclosures.usage},200):i({},503)}catch{return i({},503)}}function i1(n,e,t,i=Date.now()){let r=n?.comparison;return!!(r&&n.market?.reference&&n.tokenMint===e&&n.positionUsd===t&&n.quote?.source?.startsWith("Raydium")&&n.quote.inputs.inputMint===e&&r.inputMint===e&&r.source?.startsWith("Jupiter")&&r.outputMint===n.quote.inputs.outputMint&&r.outputMint==="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"&&/^[1-9]\d*$/.test(r.inputAmountAtomic)&&r.inputAmountAtomic===n.quote.inputs.inputAmountAtomic&&[n.estimatedProceedsUsd,r.proceedsUsdc].every(s=>Number.isFinite(s)&&s>0)&&[r.timestamp,n.quoteTimestamp].every(s=>Math.abs(i-Date.parse(s))<6e4&&Date.parse(s)<=i+5e3))}var Dt={SOL:"So11111111111111111111111111111111111111112",JitoSOL:"J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn",JUP:"JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",BONK:"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",USDC:"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",XSGD:"71S9cppWipeUEQDFngYwxjoxB6Sz1MUqX72byLsVYJqy"};var Ei=n=>document.getElementById(n),dh,Sr=0,Yl;function fh(n,e,t,i){let r=Ei("positionLab"),s=(u,f)=>t?f:u;if(!i||!["SOL","BONK","JUP","JitoSOL"].includes(n)){r.hidden=!0,dh=null,Sr++,clearTimeout(Yl),uh(null);return}r.hidden=!1;let a=Ei("positionRange"),o=Ei("positionCheck"),l=Ei("positionResult"),c=n+":"+e.id;function h(){Sr++,clearTimeout(Yl),l.replaceChildren(),o.disabled=!1,o.textContent=s("Compare live quotes","\uC2E4\uC2DC\uAC04 \uACAC\uC801 \uBE44\uAD50")}function d(){let u=ji[Number(a.value)],f=qd(u,e.liq),_="$"+u.toLocaleString("en-US");a.setAttribute("aria-valuetext",_),Ei("positionValue").textContent=_,Ei("positionShare").textContent=f?(f.pct<.001?"<0.001":f.pct.toLocaleString("en-US",{maximumFractionDigits:3}))+s("% of displayed reserves \xB7 log ring","% \xB7 \uD45C\uC2DC\uB41C \uC900\uBE44\uAE08 \uB300\uBE44 (\uB85C\uADF8 \uB208\uAE08)"):s("Reserve ratio unavailable","\uC900\uBE44\uAE08 \uBE44\uC728 \uC5C6\uC74C"),Ei("orbitMini").style.setProperty("--arc",(f?.arc??0)*360+"deg"),uh(f?.arc??null)}dh!==c&&h(),dh=c,Ei("positionTitle").textContent=s("Test position","\uD3EC\uC9C0\uC158 \uC2DC\uBBAC\uB808\uC774\uC158")+" \xB7 "+n,Ei("positionNote").textContent=s("Ring shows relative size, not price impact. Both routes can use other pools. No trade.","\uB9C1\uC740 \uAC00\uACA9 \uC601\uD5A5\uC774 \uC544\uB2CC \uC0C1\uB300\uC801 \uADDC\uBAA8\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uB450 \uACBD\uB85C \uBAA8\uB450 \uB2E4\uB978 \uD480\uC744 \uC774\uC6A9\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uAC70\uB798\uB294 \uC2E4\uD589\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."),a.oninput=()=>{h(),d()},d(),o.onclick=async()=>{let u=++Sr,f=ji[Number(a.value)];clearTimeout(Yl),o.disabled=!0,l.textContent=s("Checking both routes\u2026","\uB450 \uACBD\uB85C \uD655\uC778 \uC911\u2026");try{let _=await $l(n,String(f),Dt);if(!_.ok)throw Error();let S=await _.json(),p=$d(S,f);if(u!==Sr)return;if(!p||!Array.isArray(S.credits)||!S.usage)throw Error();l.replaceChildren();for(let A of p.rows){let N=document.createElement("div"),M=document.createElement("strong");M.textContent=A.venue+" \xB7 "+A.value.toFixed(4)+" USDC",N.append(M,document.createElement("br"),(A.bps>0?"+":"")+A.bps.toFixed(1)+s(" bps vs reference"," bp \uAE30\uC900\uAC00 \uB300\uBE44")+" \xB7 "+A.time+" UTC"),l.append(N)}let g=document.createElement("b");g.textContent=s("Estimated gap \xB7 ","\uC608\uC0C1 \uCC28\uC774 \xB7 ")+p.gap.toFixed(4)+" USDC",l.append(g);let E=document.createElement("details"),R=document.createElement("summary");R.textContent=s("Fees, sources & usage","\uC218\uC218\uB8CC, \uCD9C\uCC98 \uBC0F \uC774\uC6A9 \uC870\uAC74"),E.append(R,S.usage,document.createElement("br"));for(let A of S.credits){let N=document.createElement("a");N.textContent=A.label,A.url?.startsWith("https://")&&(N.href=A.url),N.rel="noopener",N.target="_blank",E.append(N," ")}l.append(E),Yl=setTimeout(()=>{u===Sr&&(l.textContent=s("Quotes expired. Refresh to compare.","\uACAC\uC801 \uB9CC\uB8CC \xB7 \uB2E4\uC2DC \uBE44\uAD50\uD558\uC138\uC694."))},Math.max(0,p.expires-Date.now()))}catch{u===Sr&&(l.textContent=s("Two fresh quotes unavailable. Try again.","\uCD5C\uC2E0 \uACAC\uC801 \uB450 \uAC1C\uB97C \uAC00\uC838\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694."))}finally{u===Sr&&(o.disabled=!1)}}}var Jl={global:["English","USD","en-US","UTC"],kr:["\uD55C\uAD6D\uC5B4","KRW","ko-KR","Asia/Seoul"],sg:["Singapore","SGD","en-SG","Asia/Singapore"],pk:["Pakistan","PKR","en-PK","Asia/Karachi"]};function Dm(n,e=""){let t=new URLSearchParams(n).get("region");return Object.hasOwn(Jl,t)?t:/^ko(-|$)/i.test(e)?"kr":"global"}function Pm(n,e,t=Date.now()){let i=n?.time_last_update_unix*1e3,r=n?.rates?.[e];return n?.result!=="success"||n.base_code!=="USD"||!["KRW","SGD","PKR"].includes(e)||!Number.isFinite(r)||r<=0||!Number.isSafeInteger(i)||i>t+3e5||t-i>48*36e5?null:{rate:r,ts:i}}async function Um(n){let e="pw.fx.v1";try{let s=JSON.parse(localStorage.getItem(e)),a=Pm(s,n);if(a&&Date.now()-a.ts<864e5)return a}catch{}let t=await fetch("https://open.er-api.com/v6/latest/USD",{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(9e3)});if(!t.ok)return null;let i=await t.json(),r=Pm(i,n);if(r)try{localStorage.setItem(e,JSON.stringify(i))}catch{}return r}function xa(n,e,t,i=!1){let[,r,s]=Jl[e];if(!t||!Number.isFinite(n)||!Number.isFinite(n*t.rate))return"\u2014";let a=n*t.rate,o=new Intl.NumberFormat(s,{style:"currency",currency:r,...i?{notation:"compact",maximumSignificantDigits:4}:{maximumSignificantDigits:6}}).format(a);return e==="sg"?o.replace(/^\$/,"S$"):o}function Fm(n,e,t){let i=n.trim();if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,6})?$/.test(i))return null;let r=Number(i.replaceAll(",","")),s=e*t;if(!Number.isFinite(r)||r<=0||!Number.isFinite(s)||s<=0)return null;let a=r-s;return{diff:a,percent:100*a/s}}var hs=new Map(Object.entries({"How to read":"\uC0AC\uC6A9\uBC95",Install:"\uC124\uCE58",Snapshot:"\uACF5\uC720",Liquidity:"\uC720\uB3D9\uC131",Activity:"\uAC70\uB798 \uD65C\uB3D9","Execution \u2197":"\uCCB4\uACB0 \uBE44\uAD50 \u2197","Pairs \u2197":"\uAC70\uB798\uC30D \u2197","Focus pool":"\uD480 \uD655\uB300","Show all":"\uC804\uCCB4 \uBCF4\uAE30","Pool details":"\uD480 \uC815\uBCF4","5m swaps":"\uCD5C\uADFC 5\uBD84 \uAC70\uB798","Assess exit cost":"\uB9E4\uB3C4 \uBE44\uC6A9 \uBD84\uC11D \u2197","Volume \xB7 24h":"24\uC2DC\uAC04 \uAC70\uB798\uB7C9","Swaps \xB7 5m":"5\uBD84 \uAC70\uB798 \uAC74\uC218",Play:"\uC7AC\uC0DD",Pause:"\uC815\uC9C0",Latest:"\uCD5C\uC2E0","Research Report":"\uB9AC\uC11C\uCE58 \uBCF4\uACE0\uC11C (\uC601\uBB38)","Compare exit routes \u2197":"\uB9E4\uB3C4 \uACBD\uB85C \uBE44\uAD50 \u2197","Compare pools":"\uD480 \uBE44\uAD50","Data by CoinGecko \xB7 GeckoTerminal":"\uCD9C\uCC98 \xB7 CoinGecko / GeckoTerminal","Select an asset":"\uC790\uC0B0 \uC120\uD0DD","Solana pairs":"\uC194\uB77C\uB098 \uAC70\uB798\uC30D","Compare pools by reserve size and recent activity. Prices are in USD for the first asset.":"\uD480\uC758 \uC720\uB3D9\uC131\uACFC \uCD5C\uADFC \uAC70\uB798\uB97C \uBE44\uAD50\uD558\uC138\uC694. \uAC00\uACA9\uC740 \uCCAB \uBC88\uC9F8 \uC790\uC0B0\uC758 \uBBF8\uAD6D \uB2EC\uB7EC \uAE30\uC900\uC785\uB2C8\uB2E4.","Fetching pools\u2026":"\uD480 \uBD88\uB7EC\uC624\uB294 \uC911\u2026","Waiting for a second observation":"\uB2E4\uC74C \uAD00\uCE21\uAC12\uC744 \uAE30\uB2E4\uB9AC\uB294 \uC911","Replay starts after two live readings":"\uC2E4\uC2DC\uAC04 \uB370\uC774\uD130\uAC00 \uB450 \uBC88 \uC218\uC9D1\uB418\uBA74 \uC7AC\uC0DD\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.","Size \xB7 5m swaps":"\uD06C\uAE30 \xB7 5\uBD84 \uAC70\uB798 \uC218","Glow \xB7 turnover":"\uBC1D\uAE30 \xB7 \uD68C\uC804\uC728","Turnover unavailable":"\uD68C\uC804\uC728 \uC815\uBCF4 \uC5C6\uC74C","No swaps in this window":"\uCD5C\uADFC 5\uBD84\uAC04 \uAC70\uB798 \uC5C6\uC74C","Session trend needs two live readings for this pool.":"\uCD94\uC138\uB97C \uBCF4\uB824\uBA74 \uC774 \uD480\uC758 \uC2E4\uC2DC\uAC04 \uAD00\uCE21\uAC12\uC774 2\uAC1C \uC774\uC0C1 \uD544\uC694\uD569\uB2C8\uB2E4.","Swap count \xB7 5m":"5\uBD84 \uAC70\uB798 \uAC74\uC218","Checking recent swaps\u2026":"\uCD5C\uADFC \uAC70\uB798 \uD655\uC778 \uC911\u2026","No recent trade in sample":"\uD45C\uBCF8\uC5D0 \uCD5C\uADFC \uAC70\uB798 \uC5C6\uC74C","Waiting for next trade sample":"\uB2E4\uC74C \uAC70\uB798 \uD45C\uBCF8 \uB300\uAE30 \uC911","Trade sample unavailable":"\uAC70\uB798 \uD45C\uBCF8\uC744 \uBD88\uB7EC\uC62C \uC218 \uC5C6\uC2B5\uB2C8\uB2E4","Saved activity":"\uC800\uC7A5\uB41C \uAC70\uB798 \uD65C\uB3D9","Shared pool unavailable. Showing another pool.":"\uACF5\uC720\uB41C \uD480\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC5B4 \uB2E4\uB978 \uD480\uC744 \uD45C\uC2DC\uD569\uB2C8\uB2E4.","Share snapshot":"\uC2A4\uB0C5\uC0F7 \uACF5\uC720","Save PNG":"PNG \uC800\uC7A5","Copy live link":"\uC2E4\uC2DC\uAC04 \uB9C1\uD06C \uBCF5\uC0AC","Link copied":"\uBCF5\uC0AC \uC644\uB8CC","The PNG captures these figures. The link opens the current market view.":"PNG\uC5D0\uB294 \uD604\uC7AC \uC218\uCE58\uAC00 \uC800\uC7A5\uB429\uB2C8\uB2E4. \uB9C1\uD06C\uB97C \uC5F4\uBA74 \uCD5C\uC2E0 \uC2DC\uC7A5 \uC815\uBCF4\uAC00 \uD45C\uC2DC\uB429\uB2C8\uB2E4.",Pair:"\uAC70\uB798\uC30D","Buys / sells \xB7 5m":"5\uBD84 \uB9E4\uC218 / \uB9E4\uB3C4","Unavailable \xB7 Retry":"\uC5F0\uACB0 \uC2E4\uD328 \xB7 \uC7AC\uC2DC\uB3C4","No first-page matches \xB7 Retry":"\uCCAB \uD398\uC774\uC9C0\uC5D0 \uC77C\uCE58\uD558\uB294 \uD480 \uC5C6\uC74C \xB7 \uC7AC\uC2DC\uB3C4","Rate limited \xB7 Retry in a minute":"\uC694\uCCAD \uD55C\uB3C4 \uCD08\uACFC \xB7 1\uBD84 \uD6C4 \uC7AC\uC2DC\uB3C4","Partial data \xB7 Retry":"\uC77C\uBD80 \uB370\uC774\uD130\uB9CC \uC218\uC2E0 \xB7 \uC7AC\uC2DC\uB3C4","Refresh incomplete \xB7 showing previous results.":"\uAC31\uC2E0 \uC2E4\uD328 \xB7 \uC774\uC804 \uACB0\uACFC \uD45C\uC2DC \uC911","Get estimates":"\uC608\uC0C1 \uAE08\uC561 \uC870\uD68C",Position:"\uD3EC\uC9C0\uC158","Save size on device":"\uAE08\uC561 \uC800\uC7A5","Forget saved size":"\uC800\uC7A5\uD55C \uAE08\uC561 \uC0AD\uC81C","Requesting two quotes\u2026":"\uB450 \uACBD\uB85C\uC758 \uC608\uC0C1 \uAE08\uC561 \uC870\uD68C \uC911\u2026","Estimates expired. Request fresh quotes.":"\uC720\uD6A8 \uC2DC\uAC04\uC774 \uC9C0\uB0AC\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC870\uD68C\uD558\uC138\uC694.","Two fresh verified quotes are unavailable. Try again or open StakeLens.":"\uCD5C\uC2E0 \uACAC\uC801 2\uAC1C\uB97C \uD655\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uAC70\uB098 StakeLens\uB97C \uC5EC\uC138\uC694.","Research Report \xB7 Mainnet":"\uB9AC\uC11C\uCE58 \uBCF4\uACE0\uC11C \xB7 \uBA54\uC778\uB137 (\uC601\uBB38)","Full assessment on StakeLens \u2197":"StakeLens\uC5D0\uC11C \uC0C1\uC138 \uBD84\uC11D \uBCF4\uAE30 \u2197","StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.":"\uC120\uD0DD\uD55C \uD480 \uC774\uC678\uC758 \uACBD\uB85C\uB3C4 \uD3EC\uD568\uD55C StakeLens\uC758 \uC790\uC0B0\uBCC4 \uC608\uC0C1 \uB9E4\uB3C4 \uAE08\uC561\uC785\uB2C8\uB2E4. \uC785\uB825 \uB2E8\uC704\uB294 USD\uC785\uB2C8\uB2E4.","Select asset":"\uC790\uC0B0 \uC120\uD0DD","Sphere size":"\uAD6C \uD06C\uAE30",Network:"\uB124\uD2B8\uC6CC\uD06C","Previous pool":"\uC774\uC804 \uD480","Next pool":"\uB2E4\uC74C \uD480",Close:"\uB2EB\uAE30","Previous spheres":"\uC774\uC804 \uD398\uC774\uC9C0","Next spheres":"\uB2E4\uC74C \uD398\uC774\uC9C0","Zoom in":"\uD655\uB300","Zoom out":"\uCD95\uC18C","Reset camera":"\uC2DC\uC810 \uCD08\uAE30\uD654","Pause motion":"\uC6C0\uC9C1\uC784 \uC815\uC9C0","Play motion":"\uC6C0\uC9C1\uC784 \uC7AC\uC0DD","Refresh market data":"\uB370\uC774\uD130 \uC0C8\uB85C\uACE0\uCE68","Recorded observation":"\uAE30\uB85D\uB41C \uAD00\uCE21\uAC12","First pool":"\uCCAB \uBC88\uC9F8 \uD480","Second pool":"\uB450 \uBC88\uC9F8 \uD480","Interactive Solana pool map":"\uC194\uB77C\uB098 \uC720\uB3D9\uC131 \uD480 \uC9C0\uB3C4","Turnover by observation":"\uAD00\uCE21 \uC2DC\uC810\uBCC4 \uD68C\uC804\uC728","Same proceeds at four decimals":"\uC18C\uC218\uC810 \uB137\uC9F8 \uC790\uB9AC\uAE4C\uC9C0 \uB3D9\uC77C\uD55C \uC218\uB839\uC561"}));function s1(n){return hs.has(n)?hs.get(n):n.replace(/^(Live|Saved|Replay|Observed) · /,(e,t)=>({Live:"\uC2E4\uC2DC\uAC04",Saved:"\uC800\uC7A5\uB428",Replay:"\uB2E4\uC2DC\uBCF4\uAE30",Observed:"\uAD00\uCE21"})[t]+" \xB7 ").replace(/^Execution · /,"\uCCB4\uACB0 \uBE44\uAD50 \xB7 ").replace(" price \xB7 "," \uAC00\uACA9 \xB7 ").replace(/ price$/," \uAC00\uACA9").replace(" \xB7 Snapshot"," \xB7 \uC2A4\uB0C5\uC0F7").replace(" swaps \xB7 5 min","\uAC74 \xB7 \uCD5C\uADFC 5\uBD84").replace(" swaps \xB7 5m","\uAC74 \xB7 5\uBD84").replace(/ swaps$/,"\uAC74").replace(/(\d+) buys/g,"\uB9E4\uC218 $1\uAC74").replace(/(\d+) sells/g,"\uB9E4\uB3C4 $1\uAC74").replace("% buys \xB7 ","% \uB9E4\uC218 \xB7 ").replace("\xD7 turnover \xB7 24h volume / reserves","\uBC30 \uD68C\uC804\uC728 \xB7 24\uC2DC\uAC04 \uAC70\uB798\uB7C9 / \uD604\uC7AC \uC720\uB3D9\uC131").replace(" volume (24h)"," \uAC70\uB798\uB7C9 (24\uC2DC\uAC04)").replace(" / 60 observations this session"," / 60\uD68C \uAD00\uCE21 (\uD604\uC7AC \uC138\uC158)").replace(" liquidity vs "," \uC720\uB3D9\uC131 \uBCC0\uD654 \xB7 \uAE30\uC900 ").replace(/^(\d+) pools? · /,"\uD480 $1\uAC1C \xB7 ").replace(/ reserves$/," \uC720\uB3D9\uC131").replace(/^(\d+–\d+) of (\d+)$/,"$1 / $2").replace("Recent tab data \xB7 refresh for live. ","\uD0ED\uC5D0 \uC800\uC7A5\uB41C \uB370\uC774\uD130\uC785\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694. ").replace("Partial \xB7 one feed unavailable. ","\uC77C\uBD80 \uB370\uC774\uD130\uB9CC \uD45C\uC2DC\uD569\uB2C8\uB2E4. ").replace("Ranked by 5m swaps. ","5\uBD84 \uAC70\uB798 \uAC74\uC218\uC21C. ").replace("Ranked by 24h volume. ","24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC21C. ").replace("First-page results and shared pool. Sizes relative to this page.","\uCCAB \uD398\uC774\uC9C0 \uACB0\uACFC\uC640 \uACF5\uC720\uB41C \uD480\uB9CC \uD3EC\uD568\uD569\uB2C8\uB2E4. \uAD6C\uC758 \uD06C\uAE30\uB294 \uD604\uC7AC \uD654\uBA74 \uAE30\uC900\uC785\uB2C8\uB2E4.").replace("Sample \xB7 Base buy","\uD45C\uBCF8 \xB7 \uAE30\uC900 \uC790\uC0B0 \uB9E4\uC218").replace("Sample \xB7 Base sell","\uD45C\uBCF8 \xB7 \uAE30\uC900 \uC790\uC0B0 \uB9E4\uB3C4").replace(" below reference \xB7 "," \uAE30\uC900\uAC00 \uBBF8\uB9CC \xB7 ").replace(" above reference \xB7 "," \uAE30\uC900\uAC00 \uCD08\uACFC \xB7 ").replace(" estimates "," \uC608\uC0C1 \uC218\uB839\uC561\uC774 ").replace(" USDC more \xB7 "," USDC \uB354 \uB9CE\uC74C \xB7 ").replace(" bps of position","bp \uCC28\uC774").replace(" readings since ","\uD68C \uAD00\uCE21 \xB7 \uC2DC\uC791 ").replace(" \xB7 turnover "," \xB7 \uD68C\uC804\uC728 \uBCC0\uD654 ").replace(" \xB7 lowest reserves "," \xB7 \uCD5C\uC800 \uC720\uB3D9\uC131 ").replace("% vs first","% (\uCD5C\uCD08 \uB300\uBE44)")}function Bm(){let n=e=>{if(e.nodeType===3){if(e.parentElement?.closest("script,style,code,option,#pair,#dex,#symbol,[lang=en]"))return;let t=e.data.trim(),i=s1(t);i!==t&&(e.data=e.data.replace(t,()=>i))}else if(e.nodeType===1){for(let t of["aria-label","title"]){let i=e.getAttribute(t);i&&hs.has(i)&&e.setAttribute(t,hs.get(i))}for(let t of e.childNodes)n(t)}};n(document.body),new MutationObserver(e=>{for(let t of e)if(t.type==="attributes"){let i=t.target.getAttribute(t.attributeName);hs.has(i)&&t.target.setAttribute(t.attributeName,hs.get(i))}else if(t.type==="characterData")n(t.target);else for(let i of t.addedNodes)n(i)}).observe(document.body,{subtree:!0,childList:!0,characterData:!0,attributeFilter:["aria-label","title"]})}var mt=n=>document.getElementById(n),km=new URLSearchParams(location.search),Gm=km.get("token")==="TX"||km.get("network")==="tx",kt=Gm?"global":Dm(location.search,navigator.language),Ct=kt==="kr",[,Vm,,Hm]=Jl[kt],Zl="&region="+kt,a1=new Intl.DateTimeFormat("sv-SE",{timeZone:Hm,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),fs=n=>a1.format(new Date(n))+" "+{kr:"KST",sg:"SGT",pk:"PKT",global:"UTC"}[kt],wt=null,ds,Kl=!1,zm=0;function va(){if(!ds||kt==="global")return;let{pool:n,live:e,asset:t,at:i}=ds,r=e&&Date.now()-Date.parse(i)<9e4;if(wt&&Date.now()-wt.ts>48*36e5&&(wt=null),mt("localBox").hidden=!1,mt("localRates").hidden=!wt||!r,mt("localTop").hidden=!wt||!r,wt&&r&&(mt("localTop").textContent="\u2248 "+xa(n.price,kt,wt)),mt("fxLine").textContent=r?Kl?Ct?"\uD658\uC728 \uC870\uD68C \uC911\u2026":"Checking daily FX\u2026":wt?(Ct?"\uC77C\uC77C \uD658\uC728 \uAE30\uC900 \xB7 ":"Daily FX \xB7 ")+fs(wt.ts).slice(0,10):Ct?"\uCD5C\uC2E0 \uD658\uC728 \uC5C6\uC74C \xB7 USD \uAE30\uC900":"Recent FX unavailable \xB7 USD only":Ct?"\uC2E4\uC2DC\uAC04 \uB370\uC774\uD130\uC5D0\uC11C\uB9CC \uD658\uC0B0\uAC00\uB97C \uD45C\uC2DC\uD569\uB2C8\uB2E4.":"Conversion available for live readings only.",mt("krCompare").hidden=!Ct||t!=="SOL"||!r||!wt,!(!wt||!r)){if(!mt("krCompare").hidden){let s=Fm(mt("wonInput").value,n.price,wt.rate);mt("wonResult").textContent=s?"\uC785\uB825\uAC00 \u2212 \uD658\uC0B0\uAC00  "+new Intl.NumberFormat("ko-KR",{style:"currency",currency:"KRW",signDisplay:"exceptZero"}).format(s.diff)+" ("+s.percent.toFixed(2)+"%)":mt("wonInput").value?"\uC720\uD6A8\uD55C \uC6D0\uD654 \uAC00\uACA9\uC744 \uC785\uB825\uD558\uC138\uC694.":""}mt("localPrice").textContent="\u2248 "+xa(n.price,kt,wt),mt("localReserve").textContent=(Ct?"\uC720\uB3D9\uC131 ":"Reserves ")+xa(n.liq,kt,wt,!0),mt("localVolume").textContent=(Ct?"24\uC2DC\uAC04 \uAC70\uB798\uB7C9 ":"24h vol ")+(n.missingVolume?"\u2014":xa(n.vol,kt,wt,!0))}}function jl(n,e,t,i){kt!=="global"&&(ds?.asset!==t&&(mt("wonInput").value=""),ds={pool:n,live:e,asset:t,at:i},!Kl&&e&&(!wt||Date.now()-wt.ts>864e5)&&Date.now()-zm>36e5&&(zm=Date.now(),Kl=!0,Um(Vm).then(r=>{wt=r}).catch(()=>{wt=null}).finally(()=>{Kl=!1,va()})),va())}function Wm(){if(Gm)return;let n=mt("edition");n.hidden=!1,n.value=kt,n.onchange=()=>{let e=new URL(location.href);e.searchParams.set("region",n.value),location.assign(e.href)},document.documentElement.dataset.region=kt,Ct&&(document.documentElement.lang="ko",document.title="\uD480\uC6E8\uC774\uBE0C \xB7 \uC194\uB77C\uB098 \uC720\uB3D9\uC131 \uC9C0\uB3C4",n.setAttribute("aria-label","\uC5B8\uC5B4 \uBC0F \uD1B5\uD654 \uC120\uD0DD"),mt("localNote").textContent="USD \uAC00\uACA9\uC758 \uC6D0\uD654 \uD658\uC0B0\uAC12\uC785\uB2C8\uB2E4. \uAD6D\uB0B4 \uAC70\uB798\uC18C \uC2DC\uC138\uB098 \uCCB4\uACB0\uAC00\uAC00 \uC544\uB2D9\uB2C8\uB2E4.",Bm()),kt!=="global"&&(mt("wonInput").oninput=va,setInterval(()=>{!document.hidden&&ds?.live&&Date.now()-Date.parse(ds.at)>=9e4&&va()},5e3),document.addEventListener("visibilitychange",()=>{document.hidden||va()}),mt("localCurrency").textContent=Vm,mt("localNote").hidden=!1,mt("localTime").textContent=Hm,mt("sgPairs").hidden=kt!=="sg",mt("urdu").hidden=kt!=="pk",mt("fxSource").href="https://www.exchangerate-api.com")}function ph(n,e,t=!1){let i=new URLSearchParams(location.search).get("qa"),r=i==="1";try{i==="1"&&sessionStorage.setItem("poolwave.qa","1"),i==="0"&&sessionStorage.removeItem("poolwave.qa"),r=sessionStorage.getItem("poolwave.qa")==="1"||r}catch{}let s=r?"internal":navigator.webdriver?"automated":"public",a=crypto.randomUUID?.().replaceAll("-","");if(t&&a&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=="1"){let c="pw.solid."+s,h=Math.floor(Date.now()/864e5);try{let d=JSON.parse(sessionStorage.getItem(c));d?.day===h&&/^[0-9a-f]{32}$/.test(d.id)?a=d.id:sessionStorage.setItem(c,JSON.stringify({day:h,id:a}))}catch{}}let o=new Set;function l(c,h="panel",d=0){if(!a||location.protocol==="file:"||navigator.globalPrivacyControl||navigator.doNotTrack==="1")return;let u=c+":"+h;if(o.has(u))return;o.add(u);let f=JSON.stringify({id:a,stage:c,product:h,size:["depth","history"].includes(h)?0:d,asset:n,source:e,group:s});fetch("/api/interest",{method:"POST",headers:{"X-Poolwave-Event":"1","Content-Type":"application/json"},body:f,credentials:"omit",referrerPolicy:"strict-origin",redirect:"error",keepalive:!0}).catch(()=>{})}return t||l("open"),{track:l,internal:r}}function Xm(n){if(!window.IntersectionObserver||!n)return;let e=n.querySelector("a"),t=null,i=-1;function r(a){if(document.hidden||n.hidden||!n.getClientRects().length)return;let o=Math.floor(Date.now()/864e5);o!==i&&(i=o,t=ph("SOL","pool",!0)),t.track("visible","fortisx"),a==="outbound"&&t.track(a,"fortisx")}new IntersectionObserver(a=>{a.some(o=>o.intersectionRatio>=.5)&&r("visible")},{threshold:.5}).observe(e),e.addEventListener("click",a=>{a.isTrusted&&r("outbound")})}var Ql=["SOL-USDC","BONK-USDC","JitoSOL-SOL","JUP-SOL","JUP-USDC","BONK-SOL","JitoSOL-USDC","JUP-JitoSOL","XSGD-USDC","XSGD-SOL"];function mh(n,e,t){if(!Ql.includes(e))throw Error("Unknown pair");let[i,r]=e.split("-").map(a=>"solana_"+t[a]),s=new Map;for(let a of n.flat()){let o=a?.relationships,l=o?.base_token?.data?.id,c=o?.quote_token?.data?.id,h=a?.attributes?.address;!h||s.has(h)||(i===l&&r===c||r===l&&i===c)&&s.set(h,a)}return[...s.values()]}function qm(n,e){return Math.max(0,Math.floor(n.findIndex(t=>t.id===e)/5))}var ec=1000000n;function qi(n){let e=String(n%ec).padStart(6,"0").replace(/0+$/,"");return(n/ec).toLocaleString("en-US")+(e?"."+e:"")}function $m(n,e,t){let i=10n**BigInt(t),r=(n*i+e/2n)/e;if(n&&!r)return"<0."+"0".repeat(t-1)+"1";let s=String(r%i).padStart(t,"0").replace(/0+$/,"");return String(r/i)+(s?"."+s:"")}function ps(n,e,t){if(!/^\d{1,18}(\.\d{1,6})?$/.test(n)||!["sell","buy"].includes(e))return null;let[i,r=""]=n.split("."),s=BigInt(i)*ec+BigInt(r.padEnd(6,"0"));if(!s)return null;let a=t.map(({price:f,quantity:_})=>{let S=/^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(f);if(!S||!/^\d+$/.test(_)||Math.abs(Number(S[3]||0))>400)throw Error();let p=S[2]||"",g=BigInt(S[1]+p);if(!g||!BigInt(_))throw Error();return{digits:g,places:p.length-Number(S[3]||0),q:BigInt(_)}}),o=Math.max(0,...a.map(f=>f.places));for(let f of a)f.p=f.digits*10n**BigInt(o-f.places);a.sort((f,_)=>Math.sign(Number(e==="sell"?_.p-f.p:f.p-_.p)));let l=s,c=0n,h=0;for(let f of a){if(!l)break;let _=l<f.q?l:f.q;c+=_*f.p,l-=_,h++}let d=s-l,u=10n**BigInt(o);return{filled:d,remaining:l,count:h,average:d?$m(c,d*u,12):null,total:$m(c,ec*u,6)}}_h();var tc=36e5;function nc(n,e){let t=e?n.bids:n.asks;if(!Qn(n)||!n.direct||t.partial||!t.levels.length)return null;let i=t.levels.map(({price:o})=>{let[l,c]=o.toLowerCase().split("e"),[h,d=""]=l.split(".");return[BigInt(h+d),Number(c||0)-d.length]}),r=Math.min(...i.map(o=>o[1])),s=i.map(([o,l])=>o*10n**BigInt(l-r)),a=t.levels.reduce((o,l,c)=>o+((e?s[c]*100n>=s[0]*99n:s[c]*100n<=s[0]*101n)?BigInt(l.quantity):0n),0n);return{at:Date.parse(t.at),depth:String(a)}}function Km(n,e,t=Date.now()){let i=n.filter(r=>Number.isSafeInteger(r?.at)&&r.at>=t-744*tc&&r.at<=t&&/^\d{1,90}$/.test(r.depth));return e&&e.at<=t&&(!i.length||e.at-i.at(-1).at>=tc/4)&&i.push(e),i.slice(-2977)}function gh(n,e,t){if(!e)return null;let i=e.at-t*tc,r=n.filter(s=>Math.abs(s.at-i)<=tc/4).sort((s,a)=>Math.abs(s.at-i)-Math.abs(a.at-i))[0];return r?{...r,delta:String(BigInt(e.depth)-BigInt(r.depth))}:null}function Zm(n,e,t,i=[]){if(!Qn(n)||!n.direct)throw Error("Fresh TX data required");let r=e?n.bids:n.asks,s=e?"sell":"buy",a=ps(t,s,r.levels);if(!a)throw Error("Invalid size");let o=nc(n,e);return{version:"poolwave.tx.v1",market:"TX/USTX",action:s,requestedTX:t,source:"rest.mainnet-1.tx.org",fetchedAt:r.at,partial:!!r.partial,levels:a.count,filledMicroTX:String(a.filled),unfilledMicroTX:String(a.remaining),averageUSTXPerTX:a.average,totalUSTX:a.total,depthWithinOnePercentMicroTX:o?.depth??null,history:[24,168,720].map(l=>({hours:l,comparison:gh(i,o,l)})),methodology:"Best displayed prices first. Depth within 1% of same-side best. Historical depth and delta in micro TX within 15 minutes of target. Fetch time, not block time.",limitations:"Unsigned local simulation. Excludes fees and trading restrictions. No execution or redistribution rights implied."}}async function jm(n,e=fetch){if(!/^core1[ac-hj-np-z02-9]{38}$/.test(n))throw Error("Invalid TX account");let t=await e("https://rest.mainnet-1.tx.org/cosmos/bank/v1beta1/spendable_balances/"+n+"/by_denom?denom=ucore",{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(12e3)});if(!t.ok)throw Error("Balance unavailable");let{balance:i}=await t.json();if(i?.denom!=="ucore"||!/^\d{1,24}$/.test(i.amount)||!BigInt(i.amount))throw Error("No spendable TX");let r=BigInt(i.amount);return r/1000000n+"."+String(r%1000000n).padStart(6,"0")}function Qm(n,e){return n.map(t=>{let i=BigInt(t.quantity),r=e<i?e:i;return e-=r,{used:r,state:r===0n?"unused":r===i?"full":"partial",pct:Number(r*10000n/i)/100}})}_h();n_();var Sh={bids:{partial:!1,orders:6,levels:[{price:"703e-6",quantity:"50000000"},{price:"66e-5",quantity:"25000000000"},{price:"65e-5",quantity:"50000000000"},{price:"63e-5",quantity:"100000000000"},{price:"6e-4",quantity:"100000000000"},{price:"57e-5",quantity:"100000000000"}],at:"2026-12-21T01:37:07.000Z",block:98445031},asks:{partial:!1,orders:6,levels:[{price:"87e-5",quantity:"25000000000"},{price:"9e-4",quantity:"50977780000"},{price:"93e-5",quantity:"100000000000"},{price:"97e-5",quantity:"100000000000"},{price:"992e-6",quantity:"100000000000"}],at:"2026-12-21T01:37:07.000Z",block:98445032}};var xe=n=>document.getElementById(n);function i_(n){let e=new URLSearchParams(location.search),t=e.get("side")!=="ask",i=0,r=0,s=Sh,a=!1,o="Loading live orders\u2026",l=()=>t?s.bids:s.asks,c=document.createElement("aside");c.id="txmap",c.innerHTML=`<small>TX DEX \xB7 ORDER BOOK</small><h1>TX / USTX</h1>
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
 <small id="explain">Each sphere is a price level. Tap one to see depth or simulate a position.</small>`;let h=e.get("view")==="simulate",d="pw.tx.v1",u=[];try{u=JSON.parse(localStorage.getItem(d)||"[]").filter(b=>b&&typeof b.at=="string"&&typeof b.size=="string"&&Number.isFinite(+b.total)).slice(0,20)}catch{}let f=e.get("size")??u[0]?.size;document.querySelector("main").append(c),ps(f||"","sell",[])&&(xe("txSize").value=f),!e.has("side")&&u.length&&(t=u[0].sell===!0);let _=!1,S="pw.tx.depth.v1",p=[[],[]];function g(b){try{let T=JSON.parse(localStorage.getItem(S)||"[[],[]]");p=[!0,!1].map((O,P)=>Km(Array.isArray(T?.[P])?T[P]:[],nc(b,O))),localStorage.setItem(S,JSON.stringify(p))}catch{xe("trend").textContent="History storage unavailable",p=null}}xe("erase").onclick=()=>{try{localStorage.removeItem(S),p=[[],[]],M()}catch{xe("trend").textContent="Storage unavailable"}};function E(b,T,O){let P=b?nc(s,t):null,I=p?.[t?0:1]||[];p&&(xe("trend").textContent=P?"Now  "+qi(BigInt(P.depth))+" TX \xB7 "+I.length+` samples
`+[24,168,720].map((B,V)=>{let U=gh(I,P,B),Z=BigInt(U?.delta||0);return["24h","7d","30d"][V]+"  "+(U?(Z<0n?"\u2212":"+")+qi(Z<0n?-Z:Z)+" TX":"\u2014")}).join(`
`):"Waiting for a fresh, nonempty, complete side."),xe("exportTX").disabled=!T||_||!h,xe("exportTX").onclick=()=>{if(!Qn(s)||_||!h)return M();let B=Zm(s,t,O,I),V=document.createElement("a");V.download="poolwave-TX-"+Date.now()+".json",V.href=URL.createObjectURL(new Blob([JSON.stringify(B,null,2)],{type:"application/json"})),V.click(),setTimeout(()=>URL.revokeObjectURL(V.href),3e3)}}let R=0;async function A(b){let T=++R;xe("feedback").textContent="Reading spendable TX\u2026";try{let O=xe("accountTX").value.trim();if(b){if(!window.keplr){xe("feedback").textContent="Keplr unavailable. Paste a public TX address.";return}await window.keplr.enable("coreum-mainnet-1"),O=(await window.keplr.getKey("coreum-mainnet-1")).bech32Address}let P=await jm(O);if(T!==R)return;_=!0,h=!0,t=!0,i=0,xe("accountTX").value="",xe("txSize").value=P,xe("feedback").textContent="Balance snapshot loaded. Reset or choose a preset to share or export again.",m(),xe("txSize").scrollIntoView({block:"center"})}catch{T===R&&(xe("feedback").textContent="Unable to read spendable TX. Check address, funds and network.")}}xe("lookup").onclick=()=>A(!1),xe("keplr").onclick=()=>A(!0);function N(){R++,_=!1,xe("feedback").textContent="",xe("accountTX").value=""}xe("resetTX").onclick=()=>{N(),xe("txSize").value="1000",M()},xe("symbol").textContent="TX",xe("coin").textContent="T",xe("legend").textContent="Sphere size \xB7 TX at each price",xe("space").setAttribute("aria-label","TX order book sphere map"),xe("snap").textContent="Copy link",xe("snap").onclick=async()=>{try{await navigator.clipboard.writeText(location.href),xe("snap").textContent="Copied",setTimeout(()=>xe("snap").textContent="Copy link",1600)}catch{prompt("Copy TX market URL",location.href)}},xe("guide").onclick=()=>n("TX / USTX","<p>Choose bids to sell TX or asks to buy. Each sphere is one price level. Larger spheres hold more TX on the current page. Tap to see quantity and depth. Drag to rotate. Prices are in USTX per TX.</p>");function M(){let b=s!==Sh&&Qn(s);xe("stamp").textContent=(b?"TX network":"Saved snapshot")+" \xB7 "+l().at.slice(0,19).replace("T"," ")+" UTC "+(l().partial?" \xB7 Partial depth ":"")+o,xe("fresh").classList.toggle("live",b),xe("fresh").textContent=a?"Refreshing\u2026":b?"Live \xB7 Refresh":"Saved \xB7 Retry";let T=xe("txSize").value.trim(),O=ps(T,"sell",[])?.remaining,P=b&&O?ps(T,t?"sell":"buy",l().levels):null,I=new URLSearchParams({side:t?"bid":"ask"});E(b,P,T),O&&!_&&I.set("size",T),xe("depth").href="/tx?view=table&market=TX-USTX&"+I;let B="/?token=TX&"+I+(h?"&view=simulate":"");location.search!==B.slice(1)&&history.replaceState(null,"",B),xe("txTrade").hidden=!h,xe("explain").hidden=h,xe("simulate").setAttribute("aria-pressed",String(h)),xe("explore").setAttribute("aria-pressed",String(!h));for(let Y of xe("presets").children)Y.setAttribute("aria-pressed",String(Y.dataset.q===T));xe("total").textContent=P?.filled?(t?"Est. proceeds ":"Est. cost ")+P.total+" USTX":"";let V=Number(l().levels[0]?.price),U=P?.filled&&V?100*(t?1:-1)*(1-Number(P.average)/V):null;xe("fill").classList.toggle("warn",!!P?.remaining),xe("fill").textContent=b?P?"Filled "+qi(P.filled)+" TX \xB7 Unfilled "+qi(P.remaining)+` TX
Average `+(P.average?P.average+" USTX / TX":"\u2014")+(U===null?"":`
Impact vs best `+(t?"bid ":"ask ")+U.toFixed(2)+"%")+" \xB7 "+P.count+" levels":"Enter a positive amount, up to six decimals.":"Waiting for fresh orders. You can set a size now.";let Z=P&&h?Qm(l().levels,P.filled):[];Array.from(xe("labels").children).forEach((Y,ne)=>{let ve=Z[i*5+ne];if(!ve){delete Y.dataset.use,Y.removeAttribute("title");return}Y.dataset.use=ve.state,Y.style.setProperty("--arc",ve.pct+"%"),Y.style.setProperty("--delay",ne*90+"ms"),Y.title=qi(ve.used)+" TX used"});let W=u.find(Y=>Y.sell===t&&Y.size===T);xe("clear").disabled=!u.length,xe("save").disabled=_||!P?.filled||!!P.remaining||W?.at===l().at,xe("past").textContent=W?"Saved "+W.at.slice(0,16).replace("T"," ")+" UTC \xB7 "+W.total+" USTX"+(P&&!P.remaining?" \xB7 Change "+(Number(P.total)-Number(W.total)).toFixed(6)+" USTX":""):"Save a fully filled estimate on this device to compare later.",xe("save").onclick=()=>{if(_||!Qn(s)||!P?.filled||P.remaining)return M();let Y=[{sell:t,size:T,total:P.total,at:l().at},...u].slice(0,20);try{localStorage.setItem(d,JSON.stringify(Y)),u=Y,M()}catch{xe("past").textContent="Storage unavailable"}}}xe("clear").onclick=()=>{try{localStorage.removeItem(d),u=[],M()}catch{xe("past").textContent="Storage unavailable"}},xe("simulate").onclick=()=>{h=!0,M()},xe("explore").onclick=()=>{h=!1,M()};for(let b of xe("presets").children)b.onclick=()=>{N(),xe("txSize").value=b.dataset.q,i=0,m()};function m(b=0){let T=l().levels,O=Math.max(1,Math.ceil(T.length/5));i=Math.min(i,O-1);let P=Jm(l(),t,i);r=P[b]?b:0,xe("bids").setAttribute("aria-pressed",String(t)),xe("asks").setAttribute("aria-pressed",String(!t)),xe("pages").textContent=i+1+" / "+O,xe("backPage").disabled=!i,xe("morePage").disabled=i+1>=O,xe("isolate").hidden=!P.length;let I=i*5+r,B=T[I];xe("price").textContent=T.length?(t?"Bid ":"Ask ")+Number(T[0].price)+" USTX":"No orders",xe("chosen").textContent=B?P[r].name+` USTX / TX
`+qi(BigInt(B.quantity))+` TX at this level
`+qi(T.slice(0,I+1).reduce((V,U)=>V+BigInt(U.quantity),0n))+" TX cumulative":"No orders on this side.",Sa(P,r,m,V=>V.toLocaleString("en-US",{maximumFractionDigits:6})+" TX"),M()}function x(b){t=b,i=0,m()}xe("bids").onclick=()=>x(!0),xe("asks").onclick=()=>x(!1),xe("backPage").onclick=()=>{i--,m()},xe("morePage").onclick=()=>{i++,m()},xe("txSize").oninput=M;async function w(){if(!(a||document.hidden)){a=!0,o="",M();try{let b=await t_(Ym);if(!Qn(b))throw Error();s=b,g(b)}catch{o=" \xB7 Refresh failed"}finally{a=!1,m(r)}}}xe("fresh").onclick=w,m(),w(),setInterval(()=>{!Qn(s)&&xe("fresh").classList.contains("live")&&M()},1e3),setInterval(w,45e3),document.addEventListener("visibilitychange",()=>{document.hidden||(M(),Qn(s)||w())})}var xr="https://stakelens-billing.onrender.com";function r_(n,e,t=1e3){if(!e||![100,500,1e3,2e3].includes(t))return[];let i=[{id:"exit",title:"Exit check \xB7 0.02 USDC",note:"Any-mint exit depth at your position size, via x402 on Solana or Base.",url:xr+"/research/v1/public/exit?"+new URLSearchParams({mint:e,positionUsd:t})},{id:"sample",title:"Free exit sample",note:"Synthetic sample report. No payment, no wallet.",url:xr+"/research/v1/public/exit/sample"}];return n==="SOL"&&i.splice(1,0,{id:"sizing",title:"Signed SOL sizing \xB7 0.05 USDC",note:"USD 1,000 to indicative SOL with timestamp and signed receipt, via x402 on Solana or Base.",url:xr+"/research/v1/public/sizing?"+new URLSearchParams({mint:e})}),i}function ic(n,e,t=1e3,i="pool"){let{track:r,internal:s}=ph(n,i),a=[100,500,1e3,2e3].includes(t)?t:1e3,o=r_(n,Dt[n],a),l=["SOL","JitoSOL","BONK","JUP"].includes(n),c=navigator.globalPrivacyControl||navigator.doNotTrack==="1"?"":window.pwChannel?.()||(document.body.dataset.world==="cosmos"?"poolwave_pro":"poolwave"),h=xr+"/checkout#"+new URLSearchParams({asset:n,positionUsd:a,...c&&{source:c}}),d=o.map(f=>`<label>${f.title}<input readonly aria-label="${f.id} API URL" value="${f.url.replaceAll("&","&amp;")}"></label>`).join("");e("Research Report \xB7 "+n,`
 <div id="reports"><p class="sandbox">StakeLens \xB7 Mainnet ${s?"\xB7 Internal test":""}</p>
 ${l?`<a class="previewCheckout" data-offer="exit" href="${h.replaceAll("&","&amp;")}">Preview $${a.toLocaleString("en-US")} of ${n} free \u2192</a>
 <p>See the liquidity verdict first. A signed exit report with estimated slippage costs 0.02 USDC. The pool may differ.</p>`:""}
 ${n==="SOL"?`<a class="previewCheckout" href="${xr}/reports/liquidity-change/sample${window.pwChannel?.()?"?utm_source="+window.pwChannel():""}">Free 24-hour Liquidity Change sample \u2192</a>
 <p>See how the lower-impact pool for 50 SOL changes from Raydium to Orca in a synthetic example.</p>`:""}
 <div id="mainnetOffers">
 ${n==="SOL"?`<a data-offer="sizing" href="${xr}/checkout#product=sizing&amp;source=${c}"><span>Signed SOL sizing \xB7 0.05 USDC<br><small>See how much SOL $1,000 represents at the reference price.</small></span><b>Review \u2192</b></a>`:""}
 </div>
 <p>Review terms free. Payment requires your approval in a supported desktop wallet on Solana or Base. No trade.</p>
 <details class="sampleReport"><summary>View a free sample exit report</summary>
 <p>Synthetic example \xB7 SOL / USDC \xB7 No live quote</p>
 <dl><dt>Position</dt><dd>$2,500</dd><dt>Pool liquidity</dt><dd>$1,000,000</dd><dt>Estimated slippage</dt><dd>0.4975%</dd><dt>24h volume</dt><dd>$500,000</dd></dl>
 <small>Illustrative reserve model. Actual execution may differ.</small></details>
 <details><summary>API links for agents</summary><p>Select a URL to copy it into an x402 client. Paid endpoints return payment terms before purchase.</p>${d}</details>
 <small>Panel opens and link clicks are counted for 30 days. Poolwave collects no wallet here.</small></div>`);let u=document.getElementById("reports");for(let f of u.querySelectorAll("input"))f.onclick=()=>f.select();u.querySelector(".sampleReport").ontoggle=f=>{f.target.open&&r("outbound","mainnet-sample",a)};for(let f of u.querySelectorAll("a[data-offer]"))f.onclick=()=>{c==="poolwave_pro"&&window.dispatchEvent(new CustomEvent("pw-pro",{detail:"pro_checkout"})),r("outbound","mainnet-"+f.dataset.offer,f.dataset.offer==="sizing"?1e3:a)}}function s_(n,e){n.at(-1)?.at!==e.at&&n.push(e),n.length>60&&n.shift()}function a_(n,e){let t=new Map(e.map(i=>[i.id,i.liq]));for(let i of n){let r=t.get(i.id);i.move=r>0?i.liq-r:null,i.relative=r>0?i.move/r:0}}var ms=n=>document.getElementById(n);function o_(n,e){e("Execution \xB7 "+n,`<p>StakeLens estimates for this asset across routes. Neither route is restricted to the selected pool.</p>
 <form id="sizes"><label>Position <select id="size"><option value="100">$100</option><option value="500">$500</option><option selected value="1000">$1,000</option><option value="2000">$2,000</option></select></label>
 <button class="action">Get estimates</button></form>
 <div id="estimates" role="status"></div><button id="fromQuote">Research Report \xB7 Mainnet</button><p><a id="full" target="_blank" rel="noopener">Full assessment on StakeLens \u2197</a></p>`),ms("full").href=ms("stakelens-assessment").href;let t=ms("sizes"),i=ms("estimates"),r=ms("size"),s="pw.sol.size."+n,a=document.createElement("button");a.type="button";let o=()=>{try{return localStorage.getItem(s)}catch{return null}};[...r.options].some(c=>c.value===o())&&(r.value=o());function l(){a.textContent=o()===r.value?"Forget saved size":"Save size on device"}a.onclick=()=>{try{o()===r.value?localStorage.removeItem(s):localStorage.setItem(s,r.value),l()}catch{a.textContent="Storage unavailable"}},l(),t.after(a),ms("fromQuote").onclick=()=>ic(n,e,Number(r.value),"estimate"),r.onchange=()=>{l(),i.replaceChildren()},t.onsubmit=async c=>{c.preventDefault();let h=Number(r.value);r.disabled=t.querySelector("button").disabled=!0,i.textContent="Requesting two quotes\u2026";try{let d=await $l(n,String(h),Dt);if(!d.ok)throw Error();let u=await d.json();if(!i.isConnected)return;let f=Math.min(Date.parse(u.rayTime),Date.parse(u.jupTime));if(!Number.isFinite(f)||Date.now()-f>=6e4)throw Error();i.replaceChildren();let _=document.createElement("p");_.className="quoteGap";let S=u.jup-u.ray;_.textContent=Math.abs(S)<5e-5?"Same proceeds at four decimals":(S>0?"Jupiter":"Raydium")+" estimates "+Math.abs(S).toFixed(4)+" USDC more \xB7 "+(1e4*Math.abs(S)/h).toFixed(1)+" bps of position",i.append(_);for(let[E,R,A]of[["Raydium",u.ray,u.rayTime],["Jupiter",u.jup,u.jupTime]]){let N=document.createElement("p"),M=document.createElement("b"),m=document.createElement("span");m.className="quoteSphere "+(E==="Jupiter"?"jupiter":"raydium"),m.setAttribute("aria-hidden","true"),M.append(m),M.append(E+" \xB7 "+R.toFixed(4)+" USDC"),N.append(M,document.createElement("br"),"$"+Math.abs(h-R).toFixed(4)+(h>=R?" below":" above")+" reference \xB7 "+A.slice(11,19)+" UTC"),i.append(N)}let p=document.createElement("small");p.textContent=u.usage,i.append(p,document.createElement("br"));for(let E of u.credits){let R=document.createElement("a");R.textContent=E.label,E.url.startsWith("https://")&&(R.href=E.url),R.target="_blank",R.rel="noopener",i.append(R,"  ")}let g=i.firstChild;setTimeout(()=>{g===i.firstChild&&(i.textContent="Estimates expired. Request fresh quotes.")},Math.max(0,f+6e4-Date.now()))}catch{i.textContent="Two fresh verified quotes are unavailable. Try again or open StakeLens."}finally{r.disabled=t.querySelector("button").disabled=!1}}}function l_(n,e,t,i,r,s,a){a("Compare pools",'<div id="duo"></div><p id="asof"></p>');let o=document.getElementById("duo");document.getElementById("asof").textContent=t+" \xB7 "+i+" \xB7 Snapshot";for(let h of[e,e===0?1:0]){let d=document.createElement("section"),u=document.createElement("select");u.setAttribute("aria-label",h===e?"First pool":"Second pool"),n.forEach((f,_)=>u.add(new Option(f.dex+" \xB7 "+f.id.slice(0,5),_))),u.selectedIndex=h,d.append(u),o.append(d)}let l=[...o.querySelectorAll("select")];function c(){l.forEach((h,d)=>{let u=n[h.selectedIndex],f=h.parentNode;for(let _ of h.options)_.disabled=_.index===l[1-d].selectedIndex;f.replaceChildren(h);for(let[_,S]of[["Pair",u.name],[t+" price",s(u.price)],["Liquidity",r(u.liq)],["Volume \xB7 24h",r(u.vol)],["Swaps \xB7 5m",u.swaps.toLocaleString()],["Buys / sells \xB7 5m",u.buys+" / "+u.sells]]){let p=document.createElement("small"),g=document.createElement("b");p.textContent=_,g.textContent=S,f.append(p,g)}})}l.forEach(h=>h.onchange=c),c()}function c_(n,e,t,i){let r=new Map,s,a=0,o=0;return(l,c)=>{clearTimeout(s);let h=++a;if(i.textContent=c?"Checking recent swaps\u2026":"Saved activity \xB7 5m totals",!c)return;async function d(){if(h===a)try{if(document.hidden)return;if(Date.now()<o){i.textContent="Waiting for next trade sample";return}o=Date.now()+2e4;let{data:u}=await n(e+"pools/"+l.id+"/trades");if(h!==a)return;let f=u.map(p=>p.attributes).filter(p=>p.tx_hash&&["buy","sell"].includes(p.kind)&&Date.parse(p.block_timestamp)<=Date.now()&&Date.parse(p.block_timestamp)>Date.now()-6e4).sort((p,g)=>Date.parse(g.block_timestamp)-Date.parse(p.block_timestamp))[0];if(!f){i.textContent="No recent trade in sample";return}let _=new Date(f.block_timestamp).toISOString().slice(11,19),S=f.kind==="buy";i.textContent="Sample \xB7 "+(S?"Base buy":"Base sell")+" \xB7 "+_+" UTC",r.get(l.id)!==f.tx_hash&&(r.set(l.id,f.tx_hash),t(l.id,S))}catch(u){u.message==="429"&&(o=Date.now()+6e4),h===a&&(i.textContent="Trade sample unavailable")}finally{h===a&&(s=setTimeout(d,Math.max(1e3,o-Date.now())))}}s=setTimeout(d,700)}}function u_(n,e,t,i,r){let s=document.createElement("div");s.className="row",s.innerHTML='<button class="action">Create 8s MP4</button><a target="_blank" rel="noopener noreferrer">Post on X</a>';let[a,o]=s.children,l=document.createElement("p");l.textContent="Download the image or clip, then attach it to your draft on X.",document.getElementById("content").append(s,l);let c=new URL("https://twitter.com/intent/tweet");c.searchParams.set("text",e.name+" on "+e.dex+" \xB7 "+e.swaps+` swaps in 5 minutes.
Observed `+i+` via CoinGecko / GeckoTerminal.
Explore Poolwave by MeasureTwice:`),c.searchParams.set("url",t.href),o.href=c.href,a.onclick=async()=>{a.disabled=!0;let h;try{a.textContent="Preparing\u2026",window.HME||await new Promise((S,p)=>{let g=document.createElement("script");g.src="encoder.js",g.onload=S,g.onerror=p,document.head.append(g)}),h=await HME.createH264MP4Encoder(),h.width=960,h.height=540,h.frameRate=24,h.quantizationParameter=19,h.initialize();let d=document.createElement("canvas");d.width=960,d.height=540;let u=d.getContext("2d",{willReadFrequently:!0});u.scale(.8,.8);for(let S=0;S<192;S++){if(!s.isConnected||!s.closest("dialog").open)return;u.drawImage(n,0,0);let p=Math.ceil(Math.log2(1+e.swaps)*18);for(let g=0;g<p;g++){let E=g<Math.round(p*e.buys/e.swaps),R=(g*.618034+S/96)%1,A=194+88*(E?1-R:R),N=g*2.4+(E?1:-1)*R*2;u.globalAlpha=Math.sin(R*Math.PI),u.fillStyle=E?"#72ffd1":"#ff86b6",u.beginPath(),u.arc(910+Math.cos(N)*A,330+Math.sin(N)*A,2+g%3,0,7),u.fill()}u.globalAlpha=1,u.fillStyle="#70ffda",u.fillRect(0,669,1200*(S+1)/192,7),h.addFrameRgba(u.getImageData(0,0,960,540).data),S%4===0&&(a.textContent="Encoding "+Math.round(S/1.92)+"%",await new Promise(g=>setTimeout(g,5)))}h.finalize();let f=h.FS.readFile(h.outputFilename),_=document.createElement("a");_.className="action",_.download=r.replace(".png",".mp4"),_.href=URL.createObjectURL(new Blob([f],{type:"video/mp4"})),_.textContent="Save MP4",a.replaceWith(_),s.closest("dialog")?.addEventListener("close",()=>URL.revokeObjectURL(_.href),{once:!0})}catch{a.textContent="MP4 unavailable",l.textContent="Try a browser with WebAssembly support or attach the PNG to your X draft."}finally{h?.delete()}}}location.protocol!=="file:"&&("serviceWorker"in navigator&&navigator.serviceWorker.register("./sw.js").catch(()=>{}),window.addEventListener("beforeinstallprompt",n=>{n.preventDefault();let e=document.getElementById("install");e.hidden=!1,e.onclick=async()=>{await n.prompt(),e.hidden=!0}}));var H=n=>document.getElementById(n),Eh=Kd(),d1=Mf(H("executionHistory"),Nm),f1={camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6M12 7v.4",down:"M5 9l7 7 7-7",left:"M15 6l-6 6 6 6",right:"M9 6l6 6-6 6",close:"M5 5l14 14M19 5L5 19",plus:"M5 12h14M12 5v14",minus:"M5 12h14",pause:"M8 6v12M16 6v12",play:"M7 4l12 8-12 8z",target:"M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 1v5m0 12v5M1 12h5m12 0h5",pulse:"M1 12h6l3-8 4 16 3-8h6",size:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0",link:"M10 5H4v15h15v-6M14 4h6v6M20 4L10 14"},ya=n=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+f1[n]+'"/></svg>';document.querySelectorAll("[data-icon]").forEach(n=>n.insertAdjacentHTML("afterbegin",ya(n.dataset.icon)));Lm(ya);var _s="https://api.geckoterminal.com/api/v2/networks/solana/",bi=new URLSearchParams(location.search);Wm();var ii=bi.get("token")==="TX"||bi.get("network")==="tx",Ea=bi.get("mint")??bi.get("token"),Ke=ys(Ea,Dt)??"SOL",$i=n=>Dt[n]??n,vr=()=>!Object.hasOwn(Dt,Ke),Ss=()=>vr()?Es(Ke):Ke;if(!ii&&Ea&&ys(Ea,Dt)&&location.protocol!=="file:"){let n=new URL(location.href);n.searchParams.delete("mint"),n.searchParams.set("token",Ke),history.replaceState(null,"",n)}var tt=!ii&&Ql.includes(bi.get("pair"))?bi.get("pair"):null,tn=!ii&&bi.get("mode")==="activity",Ar,p1=H("legend").innerHTML;function xh(n){tn=n,H("activityMode").setAttribute("aria-pressed",String(tn)),H("liquidityMode").setAttribute("aria-pressed",String(!tn)),H("legend").innerHTML=tn?"<span>Size \xB7 5m swaps</span><span>Glow \xB7 turnover</span>":p1;let e=new URL(location.href);tn?e.searchParams.set("mode","activity"):e.searchParams.delete("mode"),location.protocol!=="file:"&&location.href!==e.href&&history.replaceState(null,"",e),Ar&&ba(Ar,dn)}ii||(H("modes").hidden=!1,H("liquidityMode").onclick=()=>xh(!1),H("activityMode").onclick=()=>xh(!0),xh(tn));var hn=[],Rn=0;if(tt){Ke=tt.split("-")[0];let n=new URL(location.href);n.searchParams.set("token",Ke),history.replaceState(null,"",n),document.title=tt.replace("-"," / ")+(Ct?" \xB7 \uD480\uC6E8\uC774\uBE0C":" \xB7 Poolwave"),document.body.classList.add("paired")}H("pairs").hidden=ii;H("pairs").onclick=()=>{ri("Solana pairs",'<p>Compare pools by reserve size and recent activity. Prices are in USD for the first asset.</p><div class="choices">'+Ql.map(n=>'<a href="/?token='+n.split("-")[0]+"&pair="+n+Zl+(tn?"&mode=activity":"")+'">'+n.replace("-"," / ")+" \u2197</a>").join("")+"</div>")};ii||Xm(H("fortisx-preview"));var je=[],fn=0,yr,dn=!1,Ai=0,vh=!1,h_,ni=bi.get("pool");/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(ni||"")||(ni=null);var d_=new Map,Ah=new Map,ti=n=>n.toLocaleString("en-US",{style:"currency",currency:"USD",notation:"compact",maximumFractionDigits:2}),rc=n=>"$"+Number(n).toLocaleString("en-US",{maximumSignificantDigits:6,minimumFractionDigits:2}),f_={orca:"Orca",raydium:"Raydium","raydium-clmm":"Raydium CLMM",meteora:"Meteora","meteora-dlmm":"Meteora DLMM",pumpswap:"PumpSwap"};function sc(n){return Ff(n.map(({attributes:e,relationships:t,provider:i})=>{if(!e||!kn(e.address)||typeof e.name!="string"||typeof t?.dex?.data?.id!="string"||![t.base_token?.data?.id,t.quote_token?.data?.id].every(o=>typeof o=="string"&&o.startsWith("solana_")&&kn(o.slice(7))))return null;let r=t.dex.data.id,s=t.base_token.data.id==="solana_"+$i(Ke);if(!s&&t.quote_token.data.id!=="solana_"+$i(Ke))return null;let a=e.transactions?.m5;return!a||!Ps(a)?null:{provider:i,assets:[t.base_token.data.id,t.quote_token.data.id],id:e.address,name:e.name.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"").slice(0,64),dex:Object.hasOwn(f_,r)?f_[r]:r.slice(0,28),base:s,activity:tn,price:Number((s?e.base_token_price_usd:e.quote_token_price_usd)??e.token_price_usd),liq:Number(e.reserve_in_usd),vol:Number(e.volume_usd?.h24),missingVolume:e.volume_usd?.h24==null,buys:a.buys,sells:a.sells,swaps:a.buys+a.sells,delta:s?e.price_change_percentage?.h24:null}}).filter(e=>e&&e.liq>0&&e.price>0&&Number.isFinite(e.price)&&Number.isFinite(e.liq)&&Number.isFinite(e.vol)&&e.vol>=0),tn)}async function xs(n){let e=await fetch(window.localAssets?.[n]??n,{signal:AbortSignal.timeout(11e3)});if(!e.ok)throw Error(e.status);return e.json()}function gs(){return fs(yr)}function m_(n,e){n.textContent=e==null?"":(e>0?"+":"")+Number(e).toFixed(2)+"%"+(n.id==="change"?" 24h":""),n.style.color=Number(e)>=0?"#61f2c7":"#ff8aa2"}function p_(n,e){let t=H("chart"),i=t.width=600,r=t.height=180,s=t.getContext("2d"),a=n?.map(u=>Number(u[4])).reverse()||[];if(a.length<2){H("charttitle").textContent="Swap count \xB7 5m",H("delta").textContent="",s.font="26px Plex",s.fillStyle="#9caac6";for(let[u,f]of[e.buys,e.sells].entries())s.fillText(Ct?u?"\uB9E4\uB3C4":"\uB9E4\uC218":u?"Sells":"Buys",0,56+80*u),s.fillStyle=u?"#ff8aa2":"#60ecc5",s.fillRect(105,34+80*u,490*f/Math.max(1,e.buys,e.sells),20),s.fillStyle="#9caac6";return}H("charttitle").textContent=Ss()+" price \xB7 "+a.length+"h",m_(H("delta"),e.delta);let o=Math.min(...a),l=Math.max(...a),c=a.at(-1)>=a[0]?"#54edc6":"#ff879e",h=a.map((u,f)=>[f*(i-16)/(a.length-1)+8,l===o?90:165-150*(u-o)/(l-o)]);s.beginPath(),h.forEach(u=>s.lineTo(...u)),s.strokeStyle=c,s.lineWidth=4,s.lineJoin="round",s.stroke(),s.lineTo(i-8,r),s.lineTo(8,r);let d=s.createLinearGradient(0,0,0,r);d.addColorStop(0,c+"55"),d.addColorStop(1,c+"00"),s.fillStyle=d,s.fill(),s.fillStyle=c,s.beginPath(),s.arc(...h.at(-1),6,0,7),s.fill()}var bh=c_(xs,_s,Om,H("trade"));H("compare").onclick=()=>l_(tt?hn:je,tt?Rn*5+fn:fn,Ss(),H("fresh").textContent,ti,rc,ri);var yh=new Map,lt=!1,ac,__;function ei(){return yh.has(Ke)||yh.set(Ke,[]),yh.get(Ke)}function Aa(){clearInterval(ac),ac=null,H("run").textContent="Play"}function Rh(n){let e=ei()[n];e&&(lt=!0,H("seek").value=n,ba(e,!1))}H("seek").oninput=()=>{Aa(),Rh(Number(H("seek").value))};H("run").onclick=()=>{if(ac)return Aa();(!lt||Number(H("seek").value)===ei().length-1)&&Rh(0),H("run").textContent="Pause",ac=setInterval(()=>{let n=Number(H("seek").value)+1;Rh(n),n>=ei().length-1&&Aa()},2400)};H("now").onclick=()=>{Aa(),lt=!1,ba(ei().at(-1),!1),Er()};H("report").onclick=()=>ic(Ke,ri,H("positionLab").hidden?1e3:Number(H("positionValue").textContent.replace(/[$,]/g,"")));H("executionMode").onclick=H("routes").onclick=()=>o_(Ke,ri);function Mh(n){ni=null,H("warning").hidden=!0,oc(n),Ya()}function oc(n){fn=n;let e=je[n];if(!e)return;let t=e.ring??Array(6).fill(null),i=H("ringReadout");i.innerHTML=tr(t)+"<span>Reserve history \xB7 "+er(t[5])+"<small>"+t.filter(Boolean).length+" of 6 intervals \xB7 Ring guide \u2197</small></span>",i.onclick=()=>{gt("pro_ring_explore"),ri("Reserve history",Af(t))},H("details").hidden=!1,H("isolate").hidden=!1,H("report").hidden=H("routes").hidden=lt||vr()||["USDC","XSGD"].includes(Ke)||location.protocol==="file:",H("stakelens-assessment").parentNode.hidden=lt,H("shift").textContent=e.move==null?"Waiting for a second observation":(e.move>0?"+":"")+ti(e.move)+" liquidity vs "+__,H("shift").style.color=e.move==null||!e.move?"#bdc7de":e.move>0?"#67ffce":"#ff89ab",H("focus").style.setProperty("--tone",An[n]),H("pair").textContent=e.name,H("dex").textContent=e.dex,H("dex").insertAdjacentHTML("beforeend",ya("link")),H("dex").href="https://www.geckoterminal.com/solana/pools/"+e.id,H("source").href=tt?_s+"pools/"+e.id:_s+"tokens/"+$i(Ke)+"/pools?page=1",H("source").innerHTML="Data by CoinGecko \xB7 GeckoTerminal "+ya("link"),e.provider==="dexscreener"&&(H("dex").href="https://dexscreener.com/solana/"+e.id,H("source").href="https://api.dexscreener.com/token-pairs/v1/solana/"+$i(Ke),H("source").innerHTML="Pool data by DEX Screener "+ya("link")),H("liq").textContent=ti(e.liq),H("vol").textContent=ti(e.vol);for(let a of["liq","vol"])H(a).title=rc(e[a]);if(H("swaps").textContent=e.swaps.toLocaleString(),H("buy").textContent=e.buys+" buys",H("sell").textContent=e.sells+" sells",H("split").firstElementChild.style.width=(e.swaps?100*e.buys/e.swaps:0)+"%",H("split").hidden=!e.swaps,jl(e,!lt&&(dn||Ar?.reused&&Date.now()-Date.parse(yr)<6e4),Ke,yr),H("price").textContent=rc(e.price),m_(H("change"),e.delta),H("price").title="Selected token price in this pool",H("prev").disabled=H("next").disabled=je.length<2,H("compare").disabled=(tt?hn:je).length<2,H("executionMode").hidden=H("routes").hidden,H("pulseInfo").hidden=!tn,tn){let a=Ps(e),o=Bf(ei(),e.id,yr);H("turnHistory").textContent=o?o.points.length+" readings since "+fs(o.points[0].at).slice(11)+" \xB7 turnover "+(o.change>0?"+":"")+o.change.toFixed(2)+"\xD7 \xB7 lowest reserves "+(o.low*100).toFixed(1)+"% vs first":"Session trend needs two live readings for this pool.";let l=H("turnGraph");if(l.hidden=!o,o){let c=l.getContext("2d"),h=o.points.map(f=>f.ratio),d=Math.max(...h),u=Math.min(...h);c.clearRect(0,0,300,44),c.beginPath(),h.forEach((f,_)=>c.lineTo(3+_*294/(h.length-1),d===u?22:40-(f-u)/(d-u)*36)),c.strokeStyle="#81efcf",c.lineWidth=2,c.stroke()}H("pulseCount").textContent=e.swaps.toLocaleString()+" swaps \xB7 5 min",H("pulseMix").textContent=a.buyShare===null?"No swaps in this window":Math.round(a.buyShare*100)+"% buys \xB7 "+e.name.split(" / ")[0],H("pulseRatio").textContent=e.missingVolume||a.turnover===null?"Turnover unavailable":a.turnover.toFixed(2)+"\xD7 turnover \xB7 24h volume / reserves"}if(tt){let a=new URL(location.href);a.searchParams.set("pool",e.id),history.replaceState(null,"",a),H("range").textContent=Rn*5+1+"\u2013"+(Rn*5+je.length)+" of "+hn.length,H("earlier").disabled=Rn===0,H("later").disabled=(Rn+1)*5>=hn.length}fh(Ke,e,Ct,!lt&&location.protocol!=="file:"),bh(e,dn),Sa(je,n,Mh,ti),Eh(je,e,$i(Ke),Ss(),Ar,dn,lt),d1(e,{replay:lt,symbol:Ke});let r=Ke+e.id,s=Ah.get(r);p_(lt?null:!dn||Date.now()-s?.at<3e5?s?.list:null,e),clearTimeout(h_),!(!dn||Date.now()-s?.at<3e5)&&(h_=setTimeout(async()=>{try{let{data:a}=await xs(_s+"pools/"+e.id+"/ohlcv/hour?aggregate=1&limit=24&currency=usd&token="+(e.base?"base":"quote")),o=a.attributes.ohlcv_list;Ah.set(r,{at:Date.now(),list:o}),e===je[fn]&&p_(o,e)}catch{}},450))}function g_(n){let e=Rn+n;e<0||e*5>=hn.length||(Rn=e,ni=null,je=hn.slice(Rn*5,Rn*5+5),H("warning").hidden=!0,oc(0))}H("earlier").onclick=()=>g_(-1);H("later").onclick=()=>g_(1);function ba(n,e){let t=sc(n.data);if(!t.length)throw Error("No priced pools");Ar=n;let i=ni||je[fn]?.id;tt&&(hn=t,Rn=qm(hn,i),H("marketNav").hidden=!1,H("marketStats").textContent=hn.length+(hn.length===1?" pool \xB7 ":" pools \xB7 ")+ti(hn.reduce((l,c)=>l+c.liq,0))+" reserves",H("coverage").textContent=(n.reused?"Recent tab data \xB7 refresh for live. ":"")+(n.partial?"Partial \xB7 one feed unavailable. ":"")+(tn?"Ranked by 5m swaps. ":"Ranked by 24h volume. ")+"First-page results and shared pool. Sizes relative to this page."),je=t.slice(Rn*5,Rn*5+5);let r=t.find(l=>l.id===ni);r&&!je.includes(r)&&(je[4]=r),H("warning").hidden=!ni||!!r,e&&s_(ei(),n);let s=ei().length,a=lt?Number(H("seek").value):s-1,o=ei()[a-1];Ef(tt?hn:je,ei(),a,n),a_(tt?hn:je,o&&ei()[a]===n?sc(o.data):[]),__=o?fs(o.at).slice(11):"",H("seek").max=Math.max(0,s-1),H("seek").value=Math.max(0,a),H("run").disabled=H("seek").disabled=s<2,H("now").hidden=!lt,H("moment").textContent=lt?"Replay \xB7 "+fs(n.at).slice(11):s<2?"Replay starts after two live readings":s+" / 60 observations this session",H("fresh").disabled=lt,document.body.classList.toggle("replaying",lt),yr=n.at,dn=e;for(let[l,c]of Object.entries(n.history||{}))Ah.set(Ke+l,{list:c,at:0});H("fresh").classList.toggle("live",dn),H("fresh").textContent=dn?"Live \xB7 "+gs().slice(11):(lt?"Replay \xB7 ":"Saved \xB7 ")+gs(),H("fresh").title="Refresh \xB7 "+gs(),H("snap").disabled=!1,oc(Math.max(0,je.findIndex(l=>l.id===i)))}async function m1(n,e){let t=Ke,i=_s+"tokens/"+$i(n)+"/pools?page=1",r="pw.feed.v1."+$i(n);if(tt&&e)try{let o=JSON.parse(sessionStorage.getItem(r)),l=Date.now()-o.time;if(l>=0&&l<45e3&&Array.isArray(o.data))return{...o,reused:!0}}catch{}let s;try{if(s=(await xs(i)).data,!Array.isArray(s)||!Object.hasOwn(Dt,n)&&!sc(s).length)throw Error("No priced pools")}catch(o){if(Object.hasOwn(Dt,n)||t!==Ke)throw o;s=Jh(await xs("https://api.dexscreener.com/token-pairs/v1/solana/"+n),n)}let a={data:s,time:Date.now()};try{sessionStorage.setItem(r,JSON.stringify(a))}catch{}return a}async function Er(n=!1){if(!n&&(vh||lt))return;let e=++Ai,t=Ke;if(vh=!0,n&&(H("executionMode").hidden=!0,jl(null,!1),Ar=null,Aa(),lt=!1,H("fresh").disabled=!1,H("isolate").hidden=!0,document.body.classList.remove("replaying"),Eh([],null),fh(null,null,Ct,!1),bh(null,!1),je=[],H("details").hidden=!0,Sa([],0,oc,ti),H("snap").disabled=!0,H("symbol").textContent=tt?tt.replace("-"," / "):Ss(),H("symbol").classList.toggle("mintKey",vr()),H("choose").title=vr()?t:"Select a token or paste a mint",H("coin").innerHTML=S_(t),H("price").textContent=H("change").textContent="",H("fresh").textContent="Fetching pools\u2026",H("fresh").classList.remove("live"),!tt&&!vr()))try{let i=d_.get(t)||await xs("data/"+t+".json");e===Ai&&ba(i,!1)}catch{}if(e===Ai)try{let i=await Promise.allSettled((tt?tt.split("-"):[t]).map(d=>m1(d,n))),r=i.filter(d=>Array.isArray(d.value?.data)).map(d=>d.value.data);if(e!==Ai)return;let s=i.some(d=>d.reason?.message==="429");if(!r.length){if(tt&&s&&!je.length&&!lt){H("fresh").textContent="Rate limited \xB7 Try again in a minute";return}throw Error("No feeds")}let a=i.some(d=>d.value?.reused),o=Math.min(...i.filter(d=>d.value).map(d=>d.value.time)),l={data:tt?mh(r,tt,Dt):r[0]};if(e!==Ai)return;let c=ni;if(c&&!l.data.some(d=>d.attributes.address===c))try{let d=await xs(_s+"pools/"+c);d.data?.attributes?.address===c&&c===ni&&(!tt||mh([[d.data]],tt,Dt).length)&&l.data.push(d.data)}catch{}if(e!==Ai)return;if(vr()&&!sc(l.data).length&&!je.length&&!lt){H("fresh").textContent="No priced pools for this mint \xB7 Retry";return}if(tt&&!l.data.length&&!je.length&&!lt){H("fresh").textContent=s?"Rate limited \xB7 Retry in a minute":r.length<i.length?"Partial data \xB7 Retry":"No first-page matches \xB7 Retry";return}let h={at:new Date(o).toISOString(),data:l.data,partial:r.length<i.length,reused:a};if(lt)return;ba(h,!a),d_.set(t,h)}catch{e===Ai&&!lt&&(bh(null,!1),dn=!1,je[fn]&&(jl(je[fn],!1),Eh(je,je[fn],$i(Ke),Ss(),Ar,!1,!1)),H("fresh").classList.remove("live"),H("fresh").textContent=je.length?"Saved \xB7 "+gs():"Unavailable \xB7 Retry",tt&&je.length&&(H("coverage").textContent="Refresh incomplete \xB7 showing previous results."))}finally{e===Ai&&(vh=!1)}}function S_(n){return n==="SOL"?'<i class="sol"></i>':n==="USDC"?"$":n.slice(0,1)}H("fresh").onclick=()=>Er();H("prev").onclick=()=>Mh((fn+je.length-1)%je.length);H("next").onclick=()=>Mh((fn+1)%je.length);function ri(n,e){H("title").textContent=n,H("content").innerHTML=e,H("modal").open||H("modal").showModal(),H("modal").scrollTop=0}H("close").onclick=()=>H("modal").close();H("modal").onclick=n=>{n.target===H("modal")&&H("modal").close()};H("choose").onclick=()=>{ri("Select an asset",`<form id="mintSearch">
 <label for="mintInput">Solana token mint</label>
 <div><input id="mintInput" type="text" placeholder="Paste mint" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="mintHelp"><button class="action" type="submit">Explore</button></div>
 <small id="mintHelp">Use a public mint address only. Pool availability varies.</small></form>`+Object.entries({...Dt,TX:"TX DEX / USTX"}).map(([t,i])=>'<button class="pick" data-token="'+t+'"><span class="coin">'+S_(t)+"</span>"+t+"<small>"+(t==="TX"?i:i.slice(0,5)+"\u2026"+i.slice(-5))+"</small></button>").join(""));let n=H("mintInput");vr()&&!ii&&(n.value=Ke),H("mintSearch").onsubmit=t=>{t.preventDefault();let i=n.value.trim();if(!kn(i)){H("mintHelp").setAttribute("role","alert"),H("mintHelp").textContent="Enter a Solana mint that decodes to 32 bytes in base58.",n.focus();return}e(ys(i,Dt))},document.querySelectorAll(".pick").forEach(t=>t.onclick=()=>e(t.dataset.token));function e(t){if(tt||ii||t==="TX"){location.assign("/?token="+t+(t==="TX"?"":Zl)+(tn&&t!=="TX"?"&mode=activity":""));return}Ke=t,ni=null,H("fresh").onclick=()=>Er(),H("warning").hidden=!0,bi.delete("pool"),H("modal").close(),location.protocol!=="file:"&&window.history.replaceState(null,"","?token="+Ke+Zl+(tn?"&mode=activity":"")),Er(!0)}};H("mintPick").hidden=ii;H("mintPick").onclick=()=>{H("choose").click(),H("mintInput").focus(),H("mintInput").select()};H("guide").onclick=()=>Ct?ri("\uD480 \uC9C0\uB3C4 \uC0AC\uC6A9\uBC95","<p>\uC790\uC0B0\uC774\uB098 \uAC70\uB798\uC30D\uC744 \uC120\uD0DD\uD558\uACE0 \uAD6C\uB97C \uB20C\uB7EC \uD480\uC744 \uBE44\uAD50\uD558\uC138\uC694. \uC88C\uC6B0\uB85C \uB4DC\uB798\uADF8\uD558\uBA74 \uC9C0\uB3C4\uAC00 \uD68C\uC804\uD569\uB2C8\uB2E4.</p><p>\uC720\uB3D9\uC131 \uBAA8\uB4DC\uC5D0\uC11C\uB294 \uAD6C\uC758 \uD06C\uAE30\uAC00 \uD480\uC758 \uB2EC\uB7EC \uAE30\uC900 \uC720\uB3D9\uC131\uC744 \uB098\uD0C0\uB0C5\uB2C8\uB2E4. \uD654\uBA74\uB9C8\uB2E4 \uC0C1\uB300\uC801\uC778 \uD06C\uAE30\uB85C \uD45C\uC2DC\uB418\uBA70, 24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC21C\uC73C\uB85C \uC815\uB82C\uB429\uB2C8\uB2E4.</p><p>\uAC70\uB798 \uD65C\uB3D9 \uBAA8\uB4DC\uC5D0\uC11C\uB294 \uCD5C\uADFC 5\uBD84 \uAC70\uB798 \uC218\uAC00 \uB9CE\uC744\uC218\uB85D \uAD6C\uAC00 \uD07D\uB2C8\uB2E4. \uCCAD\uB85D\uC0C9\uC740 \uB9E4\uC218, \uBD84\uD64D\uC0C9\uC740 \uB9E4\uB3C4 \uBE44\uC728\uC785\uB2C8\uB2E4. \uAE30\uC900\uC740 \uD480 \uC774\uB984\uC758 \uCCAB \uBC88\uC9F8 \uD1A0\uD070\uC785\uB2C8\uB2E4. \uBC1D\uAE30\uB294 24\uC2DC\uAC04 \uAC70\uB798\uB7C9\uC744 \uD604\uC7AC \uC720\uB3D9\uC131\uC73C\uB85C \uB098\uB208 \uD68C\uC804\uC728\uC744 \uB098\uD0C0\uB0C5\uB2C8\uB2E4.</p><p>\uCCB4\uACB0 \uBE44\uAD50\uB294 \uD574\uB2F9 \uC790\uC0B0\uC758 \uC608\uC0C1 \uB9E4\uB3C4 \uAE08\uC561\uC744 \uB450 \uACBD\uB85C\uC5D0\uC11C \uBE44\uAD50\uD569\uB2C8\uB2E4. \uC120\uD0DD\uD55C \uD480\uC5D0\uB9CC \uD55C\uC815\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC6D0\uD654 \uD658\uC0B0\uAC12\uC740 \uC77C\uC77C \uD658\uC728 \uAE30\uC900\uC774\uBA70 \uAD6D\uB0B4 \uAC70\uB798\uC18C\uC758 \uD638\uAC00\uAC00 \uC544\uB2D9\uB2C8\uB2E4.</p><p>\uCD5C\uADFC \uAD00\uCE21\uAC12\uC740 \uC774 \uD0ED\uC5D0\uC11C \uCD5C\uB300 60\uAC1C\uAE4C\uC9C0 \uC7AC\uC0DD\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. TX \uD654\uBA74\uACFC \uC678\uBD80 \uC11C\uBE44\uC2A4\uB294 \uC601\uC5B4\uB85C \uC81C\uACF5\uB429\uB2C8\uB2E4.</p>"):ri("Reading the pool map",`
<p>Choose a Solana token or paste its mint. Tap a sphere to inspect the pool. Drag to rotate.</p>
<p><b>\u2713 Verified backing</b> compares on-chain SOL, USDC and USDT vault balances with reported liquidity. <b>! Thin backing</b> falls below the coverage threshold. <b>\u2260</b> indicates a mismatch. <b>?</b> means unverified. Open Vaults &amp; calculation for the thresholds and source accounts. Token names can be imitated.</p>
<p><b>Pool depth</b> models a sale into the selected pool. Compare live quotes can use different pools. Unsupported fees or ranges are left unquoted.</p>
<p><b>Activity</b> ranks and sizes spheres by five-minute swaps. The ring shows buys in teal and sells in pink for the first token in the pool. Glow increases with 24-hour volume divided by current reserves, up to 10\xD7. Turnover measures trading intensity, not returns or wallet counts.</p><p><b>Liquidity mode size</b> reflects reported USD liquidity on a cube-root scale, with a minimum radius for visibility. The map shows up to five pools ranked by 24-hour volume from the first results page. Opening a shared link reserves a spot for that pool. Colors distinguish pools.</p>
<p>Curves connect the selected pool to pools with a shared asset. Brighter links share both assets. Teal trails move inward when reported USD liquidity rises, pink outward when it falls. Prices can move these totals without any transfers.</p><p>Replay keeps the last 60 successful readings per asset in this tab. Playback steps through observations, regardless of elapsed time. Latest resumes updates.</p><p>Drag to rotate. Hover, focus or tap a sphere to preview its activity. Compare two pools from one snapshot. A bright ring marks a newly sampled base-token trade from the last minute, inward for buys and outward for sells. Samples refresh every 20 seconds for the selected live pool.</p><p><b>Pulse speed</b> increases with swaps in the last five minutes. Green particles spiral inward for buys and pink particles spiral outward for sells. Their proportions reflect aggregate counts. Buys and sells refer to the first token in each pair. Price and hourly closes refer to your selected token. The 24h change appears for base tokens.</p>
<p>CoinGecko\u2019s public GeckoTerminal feed refreshes every minute. Saved views show the original retrieval time in UTC. Use Snapshot to save a still or share the live pool link.</p>`);function _1(){let n=je[fn],e=document.createElement("canvas"),t=gs();e.width=1200,e.height=675;let i=e.getContext("2d");i.fillStyle="#070c1c",i.fillRect(0,0,1200,675);function r(d,u,f,_,S="#f2f5ff",p=610){i.fillStyle=S,i.font="bold "+_+"px Manrope",i.fillText(d,u,f,p)}r(Ct?"\uD480\uC6E8\uC774\uBE0C   /   \uC194\uB77C\uB098":"Poolwave by MeasureTwice   /   Solana",55,70,27,"#66f6d1"),r(n.name,55,185,64),r(n.dex+"   \xB7   "+Ss()+" "+rc(n.price),55,245,28,"#c2cce2"),[[Ct?"\uC720\uB3D9\uC131":"Liquidity",ti(n.liq)],[Ct?"24\uC2DC\uAC04 \uAC70\uB798\uB7C9":"24h volume",ti(n.vol)],[Ct?"5\uBD84 \uAC70\uB798 \uAC74\uC218":"5m swaps",n.swaps]].forEach(([d,u],f)=>{r(d,55,340+f*64,26,"#a7b1ca"),r(u,315,340+f*64,30)});let s=n.proof;dn&&s?.ratio!=null&&Date.now()-s.at<9e4&&r("Vault coverage  "+ti(s.usd)+" in "+s.anchors.join(" + ")+"  /  "+(s.ratio*100<.01?"<0.01":(s.ratio*100).toFixed(2))+"%",55,515,20,s.status==="backed"?"#66f6d1":"#ffd394"),r((Ct?lt?"\uB2E4\uC2DC\uBCF4\uAE30":dn?"\uAD00\uCE21":"\uC800\uC7A5\uB428":lt?"Replay":dn?"Observed":"Saved")+"   "+gs(),55,565,21),r(n.provider==="dexscreener"?"Data by DEX Screener":"Data by CoinGecko / GeckoTerminal",55,615,20,"#a7b1ca");let a=new Image,o="gem"+[4,2,5,1,3][fn]+".webp",l=new URL(location.href);l.search="",l.searchParams.set("token",Ke),l.searchParams.set("pool",n.id),tt&&l.searchParams.set("pair",tt),tn&&l.searchParams.set("mode","activity"),l.searchParams.set("region",kt);let c=An[fn],h="Poolwave-"+Ke+"-"+Date.parse(yr)+".png";a.onload=()=>{let d=i.createRadialGradient(910,330,130,910,330,300);d.addColorStop(0,c+"70"),d.addColorStop(1,c+"00"),i.fillStyle=d,i.fillRect(605,25,610,610),i.drawImage(a,720,140,380,380),r(n.id,675,615,17,"#a7b1ca",475);let u=e.toDataURL("image/png");if(ri("Share snapshot",'<img alt="Timestamped pool snapshot" src="'+u+'"><div class="row"><a class="action" download="'+h+'" href="'+u+'">Save PNG</a><button id="copy">Copy live link</button></div><p>The PNG captures these figures. The link opens the current market view.</p>'),location.protocol==="file:"){H("copy").textContent="Open pool",H("copy").onclick=()=>window.open("https://www.geckoterminal.com/solana/pools/"+n.id,"_blank","noopener"),H("content").lastElementChild.textContent="The PNG captures these figures. Open pool shows the current market on GeckoTerminal.";return}u_(e,n,l,t,h),H("copy").onclick=async()=>{try{await navigator.clipboard.writeText(l.href),H("copy").textContent="Link copied"}catch{let f=document.createElement("input");f.value=l.href,H("copy").replaceWith(f),f.select()}}},a.src=window.localAssets?.[o]??o}H("snap").onclick=_1;if(ii){let n=document.querySelectorAll(".chains a");n[0].removeAttribute("aria-current"),n[1].setAttribute("aria-current","page"),document.title="TX / USTX \xB7 Poolwave",i_(ri)}else Ea&&!tt&&!ys(Ea,Dt)?(H("symbol").textContent="Choose mint",H("snap").disabled=!0,H("fresh").textContent="Invalid mint \xB7 Choose another asset",H("fresh").onclick=()=>H("choose").click(),H("choose").click(),H("mintHelp").textContent="Invalid mint. Paste a public Solana token mint or choose an asset.",H("mintHelp").setAttribute("role","alert")):Er(!0),setInterval(()=>{!document.hidden&&Ai&&Er()},6e4),document.addEventListener("visibilitychange",()=>{!document.hidden&&Date.now()-Date.parse(yr)>6e4&&Er()});})();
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
