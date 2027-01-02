const tierKinds=['tier_active', 'tier_enter', 'tier_members', 'tier_pro_members', 'tier_preview', 'tier_pro_preview', 'tier_unlock', 'tier_trial', 'tier_month', 'tier_year']
const pollKinds=['tier_m19_seen', 'tier_m19_yes', 'tier_m19_maybe', 'tier_m19_no']
const proKinds=['pro_portal_view','pro_portal_open','pro_comparison_view','pro_enter','pro_return','pro_ring_explore','pro_history_view','pro_offer_view','pro_checkout']
const id=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x)
export function validUsage(m){
 if(!m||Object.keys(m).length!==7||!id(m.id)||!['public','internal','automated'].includes(m.group)||
 !['global','kr','sg','pk'].includes(m.edition)||!['SOL','JitoSOL','JUP','BONK','USDC','XSGD','TX','custom'].includes(m.asset))return false
 if(tierKinds.includes(m.kind))return m.pool===''&&(m.visitor===''||id(m.visitor))
 if(pollKinds.includes(m.kind))return m.pool===''&&m.visitor===''
 if(proKinds.includes(m.kind))return m.pool===''&&m.visitor===''
 if(m.kind==='sphere')return m.visitor===''&&typeof m.pool==='string'&&(m.asset==='TX'?/^(ask|bid)\d{1,22}(\.\d{1,22})?$/:/^[1-9A-HJ-NP-Za-km-z]{32,44}$/).test(m.pool)
 return m.pool===''&&(m.kind==='view'&&(m.visitor===''||id(m.visitor))||m.kind==='consent'&&id(m.visitor))
}
export function init(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS usage_v1(day INTEGER,event TEXT PRIMARY KEY,cohort TEXT,country TEXT,edition TEXT,asset TEXT,kind TEXT,pool TEXT,visitor TEXT) WITHOUT ROWID')
 sql.exec('CREATE INDEX IF NOT EXISTS usage_day ON usage_v1(day)')
}
export function record(sql,day,m,cc){
 const country=typeof cc==='string'&&/^[A-Z]{2}$/.test(cc)?cc:'XX'
 sql.exec('INSERT OR IGNORE INTO usage_v1 VALUES(?,?,?,?,?,?,?,?,?)',day,m.id,m.group,country,m.edition,m.asset,m.kind,m.pool,m.visitor)
}
export function growth(sql,today){
 const from=today-29
 const aggregate=by=>sql.exec(`WITH browsers AS (
 SELECT cohort,${by} AS label,visitor,count(DISTINCT day) AS days FROM usage_v1
 WHERE day BETWEEN ? AND ? AND kind IN ('view','consent') AND visitor<>'' GROUP BY cohort,label,visitor),
 visits AS (SELECT cohort,label,count(*) AS browsers,sum(days>1) AS returningCount FROM browsers GROUP BY cohort,label),
 events AS (SELECT cohort,${by} AS label,sum(kind='view') AS views,sum(kind='sphere') AS picks FROM usage_v1
 WHERE day BETWEEN ? AND ? GROUP BY cohort,label)
 SELECT events.*,coalesce(browsers,0) AS uniques,coalesce(returningCount,0) AS repeats
 FROM events LEFT JOIN visits USING(cohort,label) ORDER BY views DESC`,from,today,from,today).toArray()
 return {countries:aggregate('country'),editions:aggregate('edition'),overall:aggregate("'All'"),
 tiers:sql.exec(`SELECT cohort,kind,count(*) AS hits,count(DISTINCT nullif(visitor,'')) AS browsers FROM usage_v1
 WHERE day BETWEEN ? AND ? AND substr(kind,1,5)='tier_' GROUP BY cohort,kind`,from,today).toArray()
 .filter(r=>tierKinds.includes(r.kind)||pollKinds.includes(r.kind)),
 pro:sql.exec("SELECT cohort,kind,count(*) AS hits FROM usage_v1 WHERE day BETWEEN ? AND ? AND substr(kind,1,4)='pro_' GROUP BY cohort,kind",from,today).toArray().filter(r=>proKinds.includes(r.kind)),
 spheres:sql.exec(`SELECT cohort,asset,pool,count(*) AS picks FROM usage_v1 WHERE day BETWEEN ? AND ? AND kind='sphere'
 GROUP BY cohort,asset,pool ORDER BY picks DESC,asset,pool LIMIT 300`,from,today).toArray()}
}
