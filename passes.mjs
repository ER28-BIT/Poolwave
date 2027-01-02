import {base58} from '@scure/base'
import {credit,initChannels,requestChannel} from './channels.mjs'
import {trialMessage,lifetime} from './trial-message.mjs'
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
 initChannels(sql)
 sql.exec('CREATE TABLE IF NOT EXISTS pro_wallet_trials(wallet TEXT PRIMARY KEY,owner TEXT UNIQUE,started INTEGER) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS pro_trial_start ON pro_wallet_trials(started)')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_sessions(session TEXT PRIMARY KEY,owner TEXT) WITHOUT ROWID')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_recheck(ref TEXT PRIMARY KEY,due INTEGER,attempt INTEGER) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS pro_due ON pro_recheck(due)')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_login(session TEXT PRIMARY KEY,nonce TEXT,wallet TEXT,issued INTEGER) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS pro_login_time ON pro_login(issued)')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_accounts (id TEXT PRIMARY KEY, trial INTEGER, paid INTEGER) WITHOUT ROWID')
 sql.exec('CREATE TABLE IF NOT EXISTS pro_payments (ref TEXT PRIMARY KEY,id TEXT,amount INTEGER,created INTEGER,checked INTEGER,signature TEXT UNIQUE,settled INTEGER) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS pro_by_account ON pro_payments(id,amount)')
}
export function passCounts(sql,from){
 // Only the wallet-bound cohort has a trustworthy first-start timestamp.
 // Count a pass once per trial, even if there are multiple renewals.
 return sql.exec(`WITH first AS (
  SELECT p.settled,p.amount,a.trial FROM pro_payments p JOIN pro_accounts a ON p.id=a.id
  WHERE p.settled IS NOT NULL ORDER BY p.settled,p.ref LIMIT 1
 ), trials AS (
  SELECT count(*) trialStarts,count(CASE WHEN EXISTS(
    SELECT 1 FROM pro_payments p WHERE p.id=t.owner AND p.settled>=t.started
  ) THEN 1 END) converted FROM pro_wallet_trials t WHERE t.started>=?
 ), purchases AS (
  SELECT count(CASE WHEN amount=8 THEN 1 END) month,count(CASE WHEN amount=60 THEN 1 END) year
  FROM pro_payments WHERE settled>=?
 )
 SELECT purchases.*,trials.*,coalesce(first.settled,0) firstPaidAt,coalesce(first.amount,0) firstAmount,
 CASE WHEN first.trial>0 AND first.trial-604800000<=first.settled THEN 1 ELSE 0 END firstFromTrial
 FROM purchases CROSS JOIN trials LEFT JOIN first ON 1`,from*day,from*day).toArray()
}
// Each call runs synchronously in the same Durable Object transaction.
export function passAction(sql,id,op,amount,proof,now=Date.now()){
 const one=(q,...args)=>sql.exec(q,...args).toArray()[0]
 const session=id
 id=one('SELECT owner FROM pro_sessions WHERE session=?',session)?.owner??session
 const account=()=>one('SELECT trial,paid FROM pro_accounts WHERE id=?',id)
 if(op==='challenge'){
  if(account()?.trial||account()?.paid)return null
  sql.exec('DELETE FROM pro_login WHERE issued<=?',now-lifetime)
  const nonce=random()
  sql.exec('INSERT OR REPLACE INTO pro_login VALUES(?,?,?,?)',session,nonce,proof.wallet,now)
  return {nonce,issued:now}
 }
 let started=false
 if(op==='trial'){
  // Consume exactly the challenge verified by the Worker. Concurrent attempts
  // and stale responses cannot extend or reissue a wallet's trial.
  if(!proof||!one('DELETE FROM pro_login WHERE session=? AND nonce=? AND wallet=? AND issued=? AND issued>? RETURNING nonce',
     session,proof.nonce,proof.wallet,proof.issued,now-lifetime))return null
  const existing=one('SELECT owner FROM pro_wallet_trials WHERE wallet=?',proof.wallet)
  const current=account()
  if(existing){
   if(existing.owner!==id){
    if(current)return {conflict:true}
    sql.exec('INSERT INTO pro_sessions VALUES(?,?)',session,existing.owner)
    id=existing.owner
   }
  }else{
   if(current?.trial||current?.paid)return null
   sql.exec('INSERT OR IGNORE INTO pro_accounts VALUES(?,0,0)',id)
   sql.exec('UPDATE pro_accounts SET trial=? WHERE id=?',now+7*day,id)
   sql.exec('INSERT INTO pro_wallet_trials VALUES(?,?,?)',proof.wallet,id,now)
   credit(sql,'trial',id,proof.channel)
   started=true
  }
 }
 if(op==='create')sql.exec('INSERT OR IGNORE INTO pro_accounts VALUES(?,0,0)',id)
 const acct=one('SELECT trial,paid FROM pro_accounts WHERE id=?',id)
 if(!acct)return {known:false,until:0}
 const state=()=>({known:true,trial:acct.trial,paid:acct.paid,until:Math.max(acct.trial,acct.paid),
  pending:sql.exec('SELECT amount FROM pro_payments WHERE id=? AND signature IS NULL',id).toArray().map(r=>r.amount)})
 if(op==='trial')return {...state(),started}
 if(op==='status'||op==='create')return state()
 if(![8,60].includes(amount))return null
 const find=()=>one('SELECT * FROM pro_payments WHERE id=? AND amount=? AND signature IS NULL',id,amount)
 let order=find()
 if(op==='order'&&!order&&acct.paid<=now){
  sql.exec('INSERT INTO pro_payments VALUES(?,?,?,?,0,NULL,NULL)',reference(),id,amount,now)
  order=find()
  // Freeze credit on the initial order. Recovery and repeat checks never change it.
  const trial=one("SELECT source FROM pro_channels WHERE kind='trial' AND key=?",id)
  if(!proof?.private)credit(sql,'order',order.ref,trial?.source||proof?.channel)
 }
 if(!order)return state()
 if(op==='order')sql.exec('INSERT OR IGNORE INTO pro_recheck VALUES(?,?,0)',order.ref,now+180000)
 if(op==='settle'){
  if(proof?.ref!==order.ref||proof.amount!==order.amount||!Number.isSafeInteger(proof.at)||
     proof.at<order.created-120000||proof.at>now+120000||!/^[1-9A-HJ-NP-Za-km-z]{80,88}$/.test(proof.signature))return null
  const changed=one('UPDATE OR IGNORE pro_payments SET signature=?,settled=? WHERE ref=? AND signature IS NULL RETURNING ref',proof.signature,now,order.ref)
  if(!changed)return null
  sql.exec('DELETE FROM pro_recheck WHERE ref=?',order.ref)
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
 if(!['status','challenge','trial','create','code','restore','order','check'].includes(op))return reply({},404)
 const amount=Number(req.headers.get('x-poolwave-plan'))
 let key=op==='restore'?req.headers.get('x-poolwave-code'):secret(req)
 if(!key&&['create','challenge'].includes(op))key=random()
 if(!/^[0-9a-f]{64}$/.test(key||''))return reply({known:false,until:0},op==='status'?200:401)
 const id=await hash(key),obj=store(env)
 const access=(act,proof)=>obj.pass(id,act,amount,proof)
 const refresh=()=>{headers['Set-Cookie']=cookie+'='+key+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=34560000'}
 try{
  if(op==='challenge'||op==='trial'){
   const address=req.headers.get('x-poolwave-wallet')||''
   if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))return reply({},400)
   const bytes=base58.decode(address)
   if(bytes.length!==32)return reply({},400)
   const wallet=await hash('poolwave.solana.trial.v1/'+address)
   if(op==='challenge'){
    const challenge=await access(op,{wallet})
    if(!challenge)return reply({},409)
    refresh()
    return reply(challenge)
   }
   const nonce=req.headers.get('x-poolwave-nonce')||''
   const issued=Number(req.headers.get('x-poolwave-issued'))
   const sig=req.headers.get('x-poolwave-signature')||''
   if(!/^[a-f0-9]{64}$/.test(nonce)||!Number.isSafeInteger(issued)||Math.abs(Date.now()-issued)>=lifetime||
      !/^[A-Za-z0-9+/]{86}==$/.test(sig))return reply({},401)
   let valid=false
   try{
    const pub=await crypto.subtle.importKey('raw',bytes,'Ed25519',false,['verify'])
    valid=await crypto.subtle.verify('Ed25519',pub,Uint8Array.from(atob(sig),c=>c.charCodeAt(0)),trialMessage(address,nonce,issued))
   }catch{return reply({},401)}
   if(!valid)return reply({},401)
   const result=await access('trial',{wallet,nonce,issued,channel:requestChannel(req.headers)})
   if(result?.conflict)return reply({},409)
   if(!result?.known)return reply({},401)
   refresh()
   return reply(result)
  }
  if(['order','check'].includes(op)){
   if(![8,60].includes(amount))return reply({},400)
   const ticket=await access(op,op==='order'?{channel:requestChannel(req.headers),
    private:req.headers.get('DNT')==='1'||req.headers.get('Sec-GPC')==='1'}:undefined)
   if(!ticket?.known)return reply({},401)
   if(!ticket.ref)return reply(ticket)
   const proof=await verify(ticket.ref,get)
   if(proof){
    const paid=await access('settle',proof)
    if(!paid?.paid)throw Error()
    refresh()
    return reply(paid)
   }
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

async function verify(ref,get){
 const res=await get('https://stakelens.onrender.com/poolwave/v1/check',{
  method:'POST',headers:{'X-Poolwave-Reference':ref},redirect:'manual',signal:AbortSignal.timeout(18000)})
 if(!res.ok)throw Error('Unavailable')
 const data=await res.json()
 if(data.mint!==mint||data.treasury!==merchant||(!data.paid&&data.paid!==null))throw Error('Invalid verification')
 return data.paid?{...data.paid,ref}:null
}

// A mobile buyer may leave checkout before finality. Recheck only issued
// payment references. No wallet connection or payment submission is involved.
const delays=[12,45,300,1080]
export async function reconcile(sql,transaction,get=fetch,now=Date.now()){
 const due=sql.exec(`SELECT q.ref,q.attempt,p.id,p.amount FROM pro_recheck q
  JOIN pro_payments p USING(ref) WHERE q.due<=? AND p.signature IS NULL
  ORDER BY q.due LIMIT 4`,now).toArray()
 await Promise.all(due.map(async row=>{
  let proof
  try{proof=await verify(row.ref,get)}catch{/* leave for a later check */}
  transaction(()=>{
   if(proof)passAction(sql,row.id,'settle',row.amount,proof,Date.now())
   const minutes=delays[row.attempt]
   if(minutes)sql.exec('UPDATE pro_recheck SET attempt=attempt+1,due=? WHERE ref=? AND attempt=?',now+minutes*60000,row.ref,row.attempt)
   else sql.exec('DELETE FROM pro_recheck WHERE ref=?',row.ref)
  })
 }))
}
