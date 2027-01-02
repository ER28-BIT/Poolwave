// Only short, optional campaign labels. Never infer an agent's identity from a tag.
export const sources=['x','agents']
export function requestChannel(headers){
 const tag=headers.get('x-poolwave-channel')
 return headers.get('DNT')!=='1'&&headers.get('Sec-GPC')!=='1'&&sources.includes(tag)?tag:''
}
export function initChannels(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS pro_channels(kind TEXT, key TEXT, source TEXT, PRIMARY KEY(kind,key)) WITHOUT ROWID')
}
export function credit(sql,kind,key,source){
 if(sources.includes(source))sql.exec('INSERT OR IGNORE INTO pro_channels VALUES(?,?,?)',kind,key,source)
}
export function channelTotals(sql,today){
 const from=(today-29)*86400000
 const rows=sql.exec(`WITH stats AS (
  SELECT source,1 demos,0 trials,0 month,0 year,0 converted FROM demo_v1 WHERE cohort='public' AND started>=?
  UNION ALL
  SELECT c.source,0,1,0,0,EXISTS(SELECT 1 FROM pro_payments p WHERE p.id=t.owner AND p.settled>=t.started)
   FROM pro_wallet_trials t LEFT JOIN pro_channels c ON c.kind='trial' AND c.key=t.owner WHERE t.started>=?
  UNION ALL
  SELECT c.source,0,0,p.amount=8,p.amount=60,0 FROM pro_payments p
   LEFT JOIN pro_channels c ON c.kind='order' AND c.key=p.ref WHERE p.settled>=?
 ) SELECT coalesce(source,'unattributed') channel,sum(demos) demoTabs,sum(trials) trialStarts,
   sum(month) month,sum(year) year,sum(converted) converted FROM stats GROUP BY 1`,from,from,from).toArray()
 return [...sources,'unattributed'].map(channel=>rows.find(r=>r.channel===channel)??
   {channel,demoTabs:0,trialStarts:0,month:0,year:0,converted:0})
}
