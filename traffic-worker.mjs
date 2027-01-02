import {poolEvidence} from './pool-evidence.mjs'
import {channelTotals} from './channels.mjs'
import {initDemos,recordDemo,demoTotals} from './demos.mjs'
import {initSignIns,progress,verified,signInTotals,recordVerified} from './signins.mjs'
import {passAction,initPasses,passCounts,passRequest,hasPass,reconcile} from './passes.mjs'
import { intelligence } from './intelligence.mjs'
import offers from './dist/agents.json'
import {init,record,growth} from './growth.mjs'
import {validSample,summary} from './reliability.mjs'
import {collect} from './commercial.mjs'
import { DurableObject } from 'cloudflare:workers';

const route = '/_internal/stakelens/discovery-v1';
const events = ['guide','openapi','catalog','head','assessment','challenge'];
const dayMs = 86_400_000;
const deny = () => new Response(null, {status:404,headers:{'Cache-Control':'no-store'}});
const verifyKey = crypto.subtle.importKey('jwk', {
  kty:'OKP', crv:'Ed25519', x:'zaU2dE8i8_C8KXi_H_UMZyQiCiOhqHLp_qWzOv_ugis'
}, 'Ed25519', false, ['verify']);

function validUpdate(m, today) {
  return m.op === 'count' && Number.isSafeInteger(m.day) && m.day >= today-1 && m.day <= today &&
    typeof m.run === 'string' && /^[a-f0-9]{32}$/.test(m.run) &&
    events.includes(m.event) && Number.isSafeInteger(m.total) && m.total > 0 && m.total <= 1e9;
}

// Workers serves matching static assets first. No browser or third party can
// read or increment these counters without a signed StakeLens request.
export default {
  async fetch(request, env, ctx) {
    const path=new URL(request.url).pathname
    if(path==='/api/pool-evidence')return poolEvidence(request,ctx)
    if(path.startsWith('/api/pro/')){
      const res=await passRequest(request,env)
      if(path==='/api/pro/trial'&&res.ok)ctx.waitUntil(recordVerified(request,res,env).catch(()=>{}))
      return res
    }
    if(path.startsWith('/api/intelligence/')){
      if(!await hasPass(request,env))return new Response(null,{status:403,headers:{'Cache-Control':'no-store'}})
      return intelligence(request)
    }
    if(['/.well-known/x402','/.well-known/x402.json','/.well-known/api-catalog'].includes(path)){
      if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
      const catalog=path.endsWith('api-catalog')
      const link=[{rel:'service-doc',href:'/llms.txt',type:'text/plain'},{rel:'service-desc',href:offers.mainnet[0].openapi,type:'application/json'}]
      const data=catalog?{linkset:[{anchor:'https://poolwave.measuretwice.xyz/',...Object.fromEntries(link.map(({rel,href,type})=>[rel,[{href:new URL(href,request.url).href,type}]]))}]}:{version:1,resources:offers.mainnet.map(o=>o.url)}
      return new Response(request.method==='HEAD'?null:JSON.stringify(data),{headers:{
        'Content-Type':catalog?'application/linkset+json':'application/json',
        'Cache-Control':'public, max-age=300',
        Link:link.map(l=>'<'+l.href+'>; rel="'+l.rel+'"; type="'+l.type+'"').join(', ')
      }})
    }
    if(new URL(request.url).pathname==='/api/usage')return collect(request,env,true)
    if(new URL(request.url).pathname==='/api/interest')return collect(request,env)
    if (new URL(request.url).pathname !== route || request.method !== 'POST') return deny();
    const length = Number(request.headers.get('content-length'));
    const sig = request.headers.get('x-stakelens-signature') || '';
    if (!Number.isInteger(length) || length < 1 || length > 512 ||
        request.headers.has('content-encoding') || !/^[A-Za-z0-9+/]{86}==$/.test(sig)) return deny();
    let data;
    const today = Math.floor(Date.now()/dayMs);
    try {
      const body = await request.arrayBuffer();
      if (body.byteLength !== length || !await crypto.subtle.verify('Ed25519', await verifyKey,
          Uint8Array.from(atob(sig), c=>c.charCodeAt(0)), body)) return deny();
      data = JSON.parse(new TextDecoder().decode(body));
      if (data.v !== 'stakelens-discovery-v1' || !Number.isSafeInteger(data.at) ||
          Math.abs(Date.now()-data.at)>60000 ||
          (data.op !== 'read' && !validUpdate(data, today) && !validSample(data,today))) return deny();
    } catch { return deny(); }
    const object = env.DISCOVERY.getByName('public-pilot-v1');
    const result = data.op === 'reference' ? await object.observe(data.day,data.id,data.sample) :
      data.op === 'read' ? await object.report() :
      await object.count(data.day, data.run, data.event, data.total);
    return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});
  }
};

export class DiscoveryTotals extends DurableObject {
  constructor(ctx,env) {
    super(ctx,env);
    this.sql = ctx.storage.sql; init(this.sql); initPasses(this.sql); initSignIns(this.sql); initDemos(this.sql);
    this.sql.exec('CREATE TABLE IF NOT EXISTS observations(day INTEGER,id TEXT,sample TEXT,PRIMARY KEY(day,id)) WITHOUT ROWID');
    this.sql.exec(`CREATE TABLE IF NOT EXISTS interest(
      day INTEGER, panel TEXT, cohort TEXT, source TEXT, asset TEXT,
      product TEXT, stage TEXT, size INTEGER,
      PRIMARY KEY(day,panel,product,stage)) WITHOUT ROWID`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS counts(
      day INTEGER,run TEXT,event TEXT,total INTEGER,
      PRIMARY KEY(day,run,event))`);
  }

  async earlierAlarm(at){
    const existing=await this.ctx.storage.getAlarm()
    if(existing===null||existing>at)await this.ctx.storage.setAlarm(at)
  }

  async pass(id,op,amount,proof){
    const result=this.ctx.storage.transactionSync(()=>passAction(this.sql,id,op,amount,proof))
    if(op==='order'&&result?.ref)await this.earlierAlarm(Date.now()+180000)
    if(op==='challenge'&&result?.nonce)await this.earlierAlarm(Date.now()+300000)
    return result
  }

  async demo(m){
    const now=Date.now()
    await this.earlierAlarm((Math.floor(now/dayMs)+1)*dayMs+60000)
    recordDemo(this.sql,m,now)
  }

  async signIn(m){
    const now=Date.now()
    await this.earlierAlarm((Math.floor(now/dayMs)+1)*dayMs+60000)
    progress(this.sql,m,now)
  }

  async verifiedSignIn(group,id,result){
    const now=Date.now()
    await this.earlierAlarm((Math.floor(now/dayMs)+1)*dayMs+60000)
    verified(this.sql,group,id,result,now)
  }

  async usage(m,country){
    const day=Math.floor(Date.now()/dayMs)
    if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm((day+1)*dayMs+60000)
    record(this.sql,day,m,country)
  }
  async observe(day,id,sample){
    const today=Math.floor(Date.now()/dayMs)
    if(!validSample({op:'reference',day,id,sample},today))throw Error('Invalid sample')
    if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm((today+1)*dayMs+60000)
    this.sql.exec('INSERT OR IGNORE INTO observations VALUES (?,?,?)',day,id,JSON.stringify(sample))
    return {ok:true}
  }

  async interest(m){
    const day=Math.floor(Date.now()/dayMs)
    if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm((day+1)*dayMs+60000)
    // One selection and one export per product per dialog and UTC day.
    this.sql.exec('INSERT OR IGNORE INTO interest VALUES(?,?,?,?,?,?,?,?)',
      day,m.id,m.group,m.source,m.asset,m.product,m.stage,m.size)
  }

  async count(day,run,event,total) {
    const today = Math.floor(Date.now()/dayMs);
    if (day<today-1 || day>today) throw Error('Clock mismatch');
    if (await this.ctx.storage.getAlarm() === null) {
      await this.earlierAlarm((today+1)*dayMs+60000);
    }
    // The sender is a process, never a visitor. Retries and reordering
    // cannot count one process's cumulative increments twice.
    this.sql.exec(`INSERT INTO counts VALUES(?,?,?,?)
      ON CONFLICT(day,run,event) DO UPDATE SET total=max(counts.total,excluded.total)`,
      day,run,event,total);
    return {ok:true};
  }

  report() {
    const today = Math.floor(Date.now()/dayMs);
    const interest=this.sql.exec(`SELECT cohort,source,asset,product,stage,size,count(*) AS total
      FROM interest WHERE day BETWEEN ? AND ? GROUP BY cohort,source,asset,product,stage,size`,today-29,today).toArray()
    const reliability=summary(this.sql.exec('SELECT sample FROM observations WHERE day BETWEEN ? AND ?',today-29,today))
    return {today, growth:{...growth(this.sql,today),channels:channelTotals(this.sql,today),passes:passCounts(this.sql,today-29),signIns:signInTotals(this.sql,today,Date.now()),demos:demoTotals(this.sql,today,Date.now())}, interest, reliability, rows:this.sql.exec(`SELECT day,event,sum(total) AS total FROM counts
      WHERE day BETWEEN ? AND ? GROUP BY day,event ORDER BY day,event`,today-29,today).toArray()};
  }

  async alarm() {
    await reconcile(this.sql,fn=>this.ctx.storage.transactionSync(fn))
    this.sql.exec('DELETE FROM pro_login WHERE issued<=?',Date.now()-300000)
    const {due}=this.sql.exec('SELECT min(due) due FROM pro_recheck').toArray()[0]
    if(due)await this.earlierAlarm(Math.max(Date.now()+60000,due))
    const {issued}=this.sql.exec('SELECT min(issued) issued FROM pro_login').toArray()[0]
    if(issued)await this.earlierAlarm(issued+300000)
    const today = Math.floor(Date.now()/dayMs);
    this.sql.exec('DELETE FROM demo_v1 WHERE started < ?',(today-29)*dayMs);
    this.sql.exec('DELETE FROM signin_v1 WHERE opened < ?',(today-29)*dayMs);
    this.sql.exec('DELETE FROM usage_v1 WHERE day < ?',today-29);
    this.sql.exec('DELETE FROM observations WHERE day < ?',today-29);
    this.sql.exec('DELETE FROM interest WHERE day < ?',today-29);
    this.sql.exec('DELETE FROM counts WHERE day < ?',today-29);
    if (this.sql.exec('SELECT 1 FROM demo_v1 UNION ALL SELECT 1 FROM signin_v1 UNION ALL SELECT 1 FROM usage_v1 UNION ALL SELECT 1 FROM counts UNION ALL SELECT 1 FROM interest UNION ALL SELECT 1 FROM observations LIMIT 1').toArray().length) {
      await this.earlierAlarm((today+1)*dayMs+60000);
    }
  }
}
