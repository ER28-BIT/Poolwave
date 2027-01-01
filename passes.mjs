// Pro is a time pass, separate from signed reports. Access codes never appear
// in URLs, analytics or the ledger. A payment reference is not an access code.
const day=86400000
const merchant='FxoHpMZWQcimAMqvepa8JXfEig3xaGcWcuWPuFWm77vt'
const mint='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
const cookie='__Host-pwpass'
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
async function hash(key){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))}
function reference(){
 const seed=random()
 let n=BigInt('0x'+seed),s=''
 while(n){s='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Number(n%58n)]+s;n/=58n}
 return '1'.repeat(seed.match(/^(00)*/)[0].length/2)+s
}
export function initPasses(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS pro_accounts (id TEXT PRIMARY KEY, trial INTEGER, paid INTEGER) WITHOUT ROWID')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_payments (ref TEXT PRIMARY KEY,id TEXT,amount INTEGER,created INTEGER,checked INTEGER,signature TEXT UNIQUE,settled INTEGER) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS pro_by_account ON pro_payments(id,amount)')
}
export function passCounts(sql,from){
 return sql.exec('SELECT count(CASE WHEN amount=8 THEN 1 END) AS month,count(CASE WHEN amount=60 THEN 1 END) AS year FROM pro_payments WHERE settled>=?',from*day).toArray()
}
// Each call runs synchronously in the same Durable Object transaction.
export function passAction(sql,id,op,amount,proof,now=Date.now()){
 const one=(q,...args)=>sql.exec(q,...args).toArray()[0]
 if(op==='trial'){
  sql.exec('INSERT OR IGNORE INTO pro_accounts VALUES(?,?,0)',id,now+7*day)
  sql.exec('UPDATE pro_accounts SET trial=? WHERE id=? AND trial=0 AND paid=0',now+7*day,id)
 }
 if(op==='create')sql.exec('INSERT OR IGNORE INTO pro_accounts VALUES(?,0,0)',id)
 const acct=one('SELECT trial,paid FROM pro_accounts WHERE id=?',id)
 if(!acct)return {known:false,until:0}
 const state=()=>({known:true,trial:acct.trial,paid:acct.paid,until:Math.max(acct.trial,acct.paid),
  pending:sql.exec('SELECT amount FROM pro_payments WHERE id=? AND signature IS NULL',id).toArray().map(r=>r.amount)})
 if(op==='status'||op==='trial'||op==='create')return state()
 if(![8,60].includes(amount))return null
 const find=()=>one('SELECT * FROM pro_payments WHERE id=? AND amount=? AND signature IS NULL',id,amount)
 let order=find()
 if(op==='order'&&!order&&acct.paid<=now){
  sql.exec('INSERT INTO pro_payments VALUES(?,?,?,?,0,NULL,NULL)',reference(),id,amount,now)
  order=find()
 }
 if(!order)return state()
 if(op==='settle'){
  if(proof?.ref!==order.ref||proof.amount!==order.amount||!Number.isSafeInteger(proof.at)||
     proof.at<order.created-120000||proof.at>now+120000||!/^[1-9A-HJ-NP-Za-km-z]{80,88}$/.test(proof.signature))return null
  const changed=one('UPDATE OR IGNORE pro_payments SET signature=?,settled=? WHERE ref=? AND signature IS NULL RETURNING ref',proof.signature,now,order.ref)
  if(!changed)return null
  // Credit the entire term after any remaining trial or prior pass.
  const start=Math.max(now,acct.trial,acct.paid)
  const end=new Date(start)
  if(amount===60)end.setUTCFullYear(end.getUTCFullYear()+1)
  else end.setUTCDate(end.getUTCDate()+30)
  acct.paid=end.getTime()
  sql.exec('UPDATE pro_accounts SET paid=? WHERE id=?',acct.paid,id)
  return state()
 }
 if(order.checked>now-7000)return {...state(),wait:true}
 sql.exec('UPDATE pro_payments SET checked=? WHERE ref=?',now,order.ref)
 return {...state(),ref:order.ref}
}
const secret=req=>req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-pwpass=([a-f0-9]{64})(?:;|$)/)?.[1]
const store=env=>env.DISCOVERY.getByName('public-pilot-v1')
export async function hasPass(req,env){
 const key=secret(req)
 return !!key&&(await store(env).pass(await hash(key),'status')).until>Date.now()
}
export async function passRequest(req,env,get=fetch){
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
 const reply=(data,status=200)=>Response.json(data,{headers,status})
 if(req.method!=='POST'||req.headers.get('origin')!=='https://poolwave.measuretwice.xyz'||
   req.headers.get('x-poolwave-pass')!=='1'||new URL(req.url).search)return reply({},403)
 const op=new URL(req.url).pathname.slice('/api/pro/'.length)
 if(!['status','trial','create','code','restore','order','check'].includes(op))return reply({},404)
 const amount=Number(req.headers.get('x-poolwave-plan'))
 let key=op==='restore'?req.headers.get('x-poolwave-code'):secret(req)
 if(!key&&['create','trial'].includes(op))key=random()
 if(!/^[0-9a-f]{64}$/.test(key||''))return reply({known:false,until:0},op==='status'?200:401)
 const id=await hash(key),obj=store(env)
 const access=(act,proof)=>obj.pass(id,act,amount,proof)
 const refresh=()=>{headers['Set-Cookie']=cookie+'='+key+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=34560000'}
 try{
  if(['order','check'].includes(op)){
   if(![8,60].includes(amount))return reply({},400)
   const ticket=await access(op)
   if(!ticket?.known)return reply({},401)
   if(!ticket.ref)return reply(ticket)
   const res=await get('https://stakelens.onrender.com/poolwave/v1/check',{
    method:'POST',headers:{'X-Poolwave-Reference':ticket.ref},redirect:'manual',signal:AbortSignal.timeout(22000)})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(data.mint!==mint||data.treasury!==merchant)throw Error()
   if(data.paid){
    const paid=await access('settle',{...data.paid,ref:ticket.ref})
    if(!paid?.paid)throw Error()
    refresh()
    return reply(paid)
   }
   if(data.paid!==null)throw Error()
   const {ref,...status}=ticket
   if(op==='order'&&ticket.paid<=Date.now())status.uri='solana:'+merchant+'?amount='+amount+'&spl-token='+mint+'&reference='+ref+'&label=Poolwave%20Pro'
   return reply(status)
  }
  const status=await access(['restore','code'].includes(op)?'status':op)
  if(!status?.known)return reply({known:false,until:0},op==='status'?200:401)
  if(op==='code')return reply({key})
  refresh()
  return reply(status)
 }catch{return reply({unavailable:true},503)}
}
