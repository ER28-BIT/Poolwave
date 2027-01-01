// One random ID per opening. Store only the most recent diagnostic state,
// never wallet data, access codes, raw exceptions, or page URLs.
const groups=['public','internal','automated']
const id=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value)
const reasons=['none','no_wallet','rejected','error','dismissed']
const minute=60000
export function validProgress(m){
 return !!m&&Object.keys(m).length===8&&m.kind==='signin'&&groups.includes(m.group)&&
  id(m.id)&&id(m.tab)&&(m.browser===''||id(m.browser))&&
  Number.isSafeInteger(m.seq)&&m.seq>0&&m.seq<100000&&
  Number.isSafeInteger(m.step)&&m.step>=0&&m.step<=4&&reasons.includes(m.reason)
}
export function initSignIns(sql){
 sql.exec(`CREATE TABLE IF NOT EXISTS signin_v1(
  cohort TEXT,flow TEXT,tab TEXT,browser TEXT,opened INTEGER,updated INTEGER,
  seq INTEGER,step INTEGER,reason TEXT,result TEXT,PRIMARY KEY(cohort,flow)
 ) WITHOUT ROWID`)
 sql.exec('CREATE INDEX IF NOT EXISTS signin_opened ON signin_v1(opened)')
}
export function progress(sql,m,now){
 if(!validProgress(m))return
 // Late events may fill the tab on a completed row, but never undo verification.
 sql.exec(`INSERT INTO signin_v1 VALUES(?,?,?,?,?,?,?,?,?,'')
  ON CONFLICT(cohort,flow) DO UPDATE SET
    tab=CASE WHEN seq=0 THEN excluded.tab ELSE tab END,
    browser=excluded.browser, updated=excluded.updated, seq=excluded.seq,
    step=max(step,excluded.step), reason=excluded.reason
  WHERE excluded.seq>seq AND (result='' OR seq=0)`,
  m.group,m.id,m.tab,m.browser,now,now,m.seq,m.step,m.reason)
}
export function verified(sql,cohort,flow,result,now){
 if(!groups.includes(cohort)||!id(flow)||!['new','resumed','expired'].includes(result))return
 sql.exec(`INSERT INTO signin_v1 VALUES(?,?,?,'',?,?,0,4,'none',?)
  ON CONFLICT(cohort,flow) DO UPDATE SET result=excluded.result,step=4,updated=excluded.updated
  WHERE result=''`,cohort,flow,flow,now,now,result)
}
// Only the server can record completion. The optional flow reference never
// enters the account or payment tables and cannot affect authorization.
export async function recordVerified(request,response,env){
 const h=request.headers
 if(!response.ok||h.get('DNT')==='1'||h.get('Sec-GPC')==='1')return
 const match=/^(public|automated|internal)\.([0-9a-f]{32})$/.exec(h.get('X-Poolwave-Flow')||'')
 if(!match)return
 const data=await response.clone().json()
 if(data.known!==true||typeof data.started!=='boolean'||!Number.isSafeInteger(data.until))return
 await env.DISCOVERY.getByName('public-pilot-v1').verifiedSignIn(match[1],match[2],
  data.started?'new':data.until>Date.now()?'resumed':'expired')
}
export function signInTotals(sql,today,now){
 const rows=sql.exec(`WITH states AS (
  SELECT *,result='' AND updated<=? AS lost FROM signin_v1 WHERE opened>=? AND opened<=?
 ), grouped AS (
  SELECT *,min(lost) OVER (PARTITION BY cohort,tab) tabLost,
   min(lost) OVER (PARTITION BY cohort,browser) browserLost FROM states
 )
 SELECT cohort,count(*) attempts,count(DISTINCT tab) tabs,count(DISTINCT nullif(browser,'')) browsers,
  sum(step>=1) selected,sum(step>=2) connected,sum(step>=3) prompted,sum(step>=4) submitted,
  sum(result='new') newTrials,sum(result='resumed') resumed,sum(result='expired') expired,
  sum(result='' AND NOT lost) waiting,sum(lost) abandoned,
  count(DISTINCT CASE WHEN tabLost THEN tab END) lostTabs,
  count(DISTINCT CASE WHEN browserLost THEN nullif(browser,'') END) lostBrowsers,
  sum(lost AND reason='no_wallet') noWallet,sum(lost AND reason='rejected') rejected,
  sum(lost AND reason='error') errors,sum(lost AND reason='dismissed') dismissed,
  sum(lost AND reason='none') inactive
 FROM grouped GROUP BY cohort`,now-15*minute,(today-29)*86400000,now).toArray()
 return groups.map(cohort=>rows.find(r=>r.cohort===cohort)||{
  cohort,attempts:0,tabs:0,browsers:0,selected:0,connected:0,prompted:0,submitted:0,
  newTrials:0,resumed:0,expired:0,waiting:0,abandoned:0,lostTabs:0,lostBrowsers:0,
  noWallet:0,rejected:0,errors:0,dismissed:0,inactive:0
 })
}
