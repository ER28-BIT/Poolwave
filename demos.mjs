// No account or wallet data. Tabs are shared only with the existing sign-in
// diagnostics. Browser-level matching is limited to people who opted in.
import {sources} from './channels.mjs'
const groups=['public','internal','automated']
const valid=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value)
export function validDemo(m){
 return !!m&&Object.keys(m).length===(Object.hasOwn(m,'channel')?6:5)&&
  (m.channel===undefined||sources.includes(m.channel))&&m.kind==='proDemo'&&groups.includes(m.group)&&
  valid(m.tab)&&(m.browser===''||valid(m.browser))&&['start','complete'].includes(m.stage)
}
export function initDemos(sql){
 sql.exec(`CREATE TABLE IF NOT EXISTS demo_v1(
  cohort TEXT,tab TEXT,browser TEXT,started INTEGER,complete INTEGER,
  PRIMARY KEY(cohort,tab)) WITHOUT ROWID`)
 if(!sql.exec('PRAGMA table_info(demo_v1)').toArray().some(c=>c.name==='source'))
  sql.exec('ALTER TABLE demo_v1 ADD COLUMN source TEXT')
 sql.exec('CREATE INDEX IF NOT EXISTS demo_started ON demo_v1(started)')
 sql.exec('CREATE INDEX IF NOT EXISTS signin_tab ON signin_v1(cohort,tab,opened)')
 sql.exec('CREATE INDEX IF NOT EXISTS signin_browser ON signin_v1(cohort,browser,opened)')
}
export function recordDemo(sql,m,now){
 if(!validDemo(m))return
 // Preserve first exposure and its consent state on retries. A completion
 // implies a start even if the initial keepalive request was dropped.
 sql.exec(`INSERT INTO demo_v1(cohort,tab,browser,started,complete,source) VALUES(?,?,?,?,?,?)
  ON CONFLICT(cohort,tab) DO UPDATE SET complete=max(complete,excluded.complete)`,
  m.group,m.tab,m.browser,now,Number(m.stage==='complete'),m.channel??null)
}
export function demoTotals(sql,today,now){
 const from=(today-29)*86400000
 // Compare server timestamps of opening, not when a late verification
 // arrived. Only the server-side trial handler can set result to 'new'.
 const totals=groups.map(cohort=>({cohort}))
 for(const key of ['tab','browser']){
  const unit=key==='tab'?'Tabs':'Browsers'
  const rows=sql.exec(`WITH visitors AS (
   SELECT cohort,${key} AS token,min(started) AS first,max(complete) AS done
   FROM demo_v1 WHERE started BETWEEN ? AND ? AND ${key}<>'' GROUP BY cohort,${key}
  )
  SELECT v.cohort,count(*) AS n,sum(done) AS completed,
   sum(EXISTS(SELECT 1 FROM signin_v1 s WHERE s.cohort=v.cohort AND s.${key}=v.token
     AND s.opened BETWEEN v.first AND ?)) AS attempted,
   sum(EXISTS(SELECT 1 FROM signin_v1 s WHERE s.cohort=v.cohort AND s.${key}=v.token
     AND s.opened BETWEEN v.first AND ? AND s.result='new')) AS trials
  FROM visitors v GROUP BY v.cohort`,from,now,now,now).toArray()
  for(const r of totals){
   const row=rows.find(x=>x.cohort===r.cohort)
   r[key+'s']=row?.n??0
   r['completed'+unit]=row?.completed??0
   r['signIn'+unit]=row?.attempted??0
   r['trial'+unit]=row?.trials??0
  }
 }
 return totals
}
