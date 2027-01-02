const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync('dist/assessment-link.js', 'utf8');
const pool = 'GtKKKs3yaPdHbQd2aZS4SfWhy8zQ988BJGnKNndLxYsN';
function page(search, origin='https://stakelens.onrender.com', world='ocean', privacy=false) {
  const link = {removeAttribute(){ delete this.href; }};
  const preview = {}, location = {search}, dex = {href:'https://www.geckoterminal.com/solana/pools/'+pool};
  const details = {hidden:false};
  const panel={hidden:false}, action={removeAttribute(){delete this.href;}}, offer={}, headline={}, meta={}, help={}, agent={};
  const title={textContent:'Test position · SOL'}, size={textContent:'$1,000'};
  const elements = {details, dex, 'stakelens-assessment':link, 'fortisx-preview':preview,
    positionLab:panel, paidResearch:action, paidResearchOffer:offer, paidResearchTitle:headline,
    paidResearchMeta:meta, paidResearchHelp:help, paidResearchAgent:agent, positionTitle:title, positionValue:size};
  const callbacks=[];
  const body={dataset:{world},classList:{contains:()=>false}};
  const document = {getElementById:k=>elements[k], querySelector:()=>({content:origin}),documentElement:{dataset:{}},body};
  class MutationObserver { constructor(cb){callbacks.push(cb);} observe(){} }
  runInNewContext(source, {window:{},document, location, URLSearchParams, URL, MutationObserver,navigator:{globalPrivacyControl:privacy}});
  return {location, link, preview, dex, details, panel, action, offer, headline, meta, help, agent, title, size, body,
    refresh:()=>callbacks.forEach(cb=>cb())};
}
test('explicit asset and selected pool only, including default SOL', () => {
  for (const asset of [null,'SOL','JitoSOL','BONK','JUP']) {
    const {link,preview} = page('?pilot=fortisx&pool=ignored'+(asset?'&token='+asset:''));
    assert.equal(link.hidden,false);
    assert.equal(link.href,'https://stakelens.onrender.com/assess?pool='+pool+'&asset='+(asset??'SOL'));
    assert.equal(preview.hidden,false);
  }
});
test('selection changes clear stale links and reject invalid pools, origins and unsupported assets', () => {
  const p=page('?token=JUP');
  for (const token of ['USDC','XYZ','']) {
    p.location.search='?token='+token; p.refresh();
    assert.equal(p.link.href,undefined);assert.ok(p.link.hidden);
  }
  p.location.search='?token=BONK';p.refresh();assert.match(p.link.href,/asset=BONK$/);
  p.details.hidden=true;p.refresh();assert.equal(p.link.href,undefined);
  p.details.hidden=false;p.dex.href='invalid';p.refresh();assert.equal(p.link.href,undefined);
  assert.equal(page('?token=BONK','http://example.org').link.href,undefined);
});

test('paid exit CTA preserves allowlisted asset, selected size, seller and privacy-aware source',()=>{
  for(const [world,privacy,source] of [['ocean',false,'poolwave'],['cosmos',false,'poolwave_pro'],['cosmos',true,undefined]]){
    const p=page('',undefined,world,privacy);
    for(const asset of ['SOL','JitoSOL','JUP','BONK']){
      for(const amount of ['100','500','1,000','2,000']){
        p.title.textContent='Test position · '+asset;p.size.textContent='$'+amount;p.refresh();
        assert.equal(p.action.hidden,false);assert.equal(p.offer.hidden,false);
        const u=new URL(p.action.href),params=new URLSearchParams(u.hash.slice(1));
        assert.equal(u.origin,'https://stakelens-billing.onrender.com');assert.equal(u.pathname,'/checkout');
        assert.deepEqual(Object.fromEntries(params),{asset,positionUsd:amount.replace(',',''),...(source?{source}:{})});
        assert.match(p.headline.textContent,/0\.02 USDC/);assert.match(p.meta.textContent,/Preview free/);
        assert.match(p.help.textContent,/Desktop Phantom.*Reference pool may differ/);
        assert.match(p.agent.textContent,/x402 buyer guide/);
      }
    }
    for(const [asset,amount,hidden] of [['USDC','100',false],['SOL','123',false],['SOL','100',true]]){
      p.title.textContent='Test position · '+asset;p.size.textContent='$'+amount;p.panel.hidden=hidden;p.refresh();
      assert.equal(p.action.href,undefined);assert.equal(p.action.hidden,true);assert.equal(p.offer.hidden,true);
    }
  }
});
test('Korean CTA keeps price, free preview and payment limitations',()=>{
  const p=page('');p.title.textContent='포지션 시뮬레이션 · SOL';p.refresh();
  assert.match(p.headline.textContent,/서명된 매도 보고서 · 0\.02 USDC/);
  assert.match(p.meta.textContent,/무료 미리보기/);assert.match(p.help.textContent,/Phantom/);
  assert.match(p.agent.textContent,/x402/);
});
