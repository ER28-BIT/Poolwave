const {test} = require('node:test');
const assert = require('node:assert/strict');
const {generateKeyPairSync,sign} = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {Miniflare, convertV4MiniflareOptions} = require('miniflare');

test('discovery remains private and idempotent across process and storage restarts',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pool-test-'));
  const {privateKey,publicKey}=generateKeyPairSync('ed25519');
  const code=fs.readFileSync('traffic-worker.mjs','utf8').replace(/x:'[\w-]{43}'/,"x:'"+publicKey.export({format:'jwk'}).x+"'");
  // Mirror Wrangler bundling, including imported modules and the JSON catalog.
  const bundled=require('esbuild').buildSync({
    stdin:{contents:code,resolveDir:process.cwd(),loader:'js'},bundle:true,
    write:false,format:'esm',platform:'browser',conditions:['workerd'],external:['cloudflare:workers']
  }).outputFiles[0].text;
  function start(){
    return new Miniflare(convertV4MiniflareOptions({modules:true,script:bundled,compatibilityDate:'2026-12-14',
      durableObjects:{DISCOVERY:{className:'DiscoveryTotals',useSQLite:true}},
      resourcePersistencePath:dir}));
  }
  let mf=start();
  t.after(async()=>{await mf.dispose();fs.rmSync(dir,{recursive:true,force:true})});
  const url='https://example.org/_internal/stakelens/discovery-v1';
  const day=Math.floor(Date.now()/86400000);
  async function send(message,wrong=false){
    const body=JSON.stringify({v:'stakelens-discovery-v1',at:Date.now(),...message});
    const signature=sign(null,Buffer.from(wrong?'bogus':body),privateKey).toString('base64');
    return mf.dispatchFetch(url,{method:'POST',body,headers:{'x-stakelens-signature':signature}});
  }
  const row={op:'count',day,run:'a'.repeat(32),event:'openapi',total:3};
  assert.equal((await mf.dispatchFetch(url)).status,404);
  assert.equal((await send({op:'read'},true)).status,404);
  for(const override of [{event:'url'}, {day:day-2},{at:0},{total:-1},{run:'x'},{total:1.5}])
    assert.equal((await send({...row,...override})).status,404);
  for(const patch of [{},{},{total:1},{run:'b'.repeat(32),total:2}])
    assert.equal((await send({...row,...patch})).status,200);
  await mf.dispose();mf=start();
  const report=await send({op:'read'});
  const {today,rows,growth}=await report.json();
  assert.deepEqual({today,rows},{today:day,rows:[{day,event:'openapi',total:5}]});
  assert.equal(growth.passes[0].month,0);
  assert.equal(growth.passes[0].year,0);
});
