const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync('dist/assessment-link.js', 'utf8');
const pool = 'GtKKKs3yaPdHbQd2aZS4SfWhy8zQ988BJGnKNndLxYsN';
function page(search, origin='https://stakelens.onrender.com') {
  const link = {removeAttribute(){ delete this.href; }};
  const preview = {}, location = {search}, dex = {href:'https://www.geckoterminal.com/solana/pools/'+pool};
  const details = {hidden:false};
  const elements = {details, dex, 'stakelens-assessment':link, 'fortisx-preview':preview};
  let refresh;
  const document = {getElementById:k=>elements[k], querySelector:()=>({content:origin})};
  class MutationObserver { constructor(cb){refresh=cb;} observe(){} }
  runInNewContext(source, {document, location, URLSearchParams, URL, MutationObserver});
  return {location, link, preview, dex, details, refresh};
}
test('explicit asset and selected pool only, including default SOL', () => {
  for (const asset of [null,'SOL','JitoSOL','BONK','JUP']) {
    const {link,preview} = page('?pilot=fortisx&pool=ignored'+(asset?'&token='+asset:''));
    assert.equal(link.hidden,false);
    assert.equal(link.href,'https://stakelens.onrender.com/assess?pool='+pool+'&asset='+(asset??'SOL'));
    assert.equal(preview.hidden,(asset??'SOL')!=='SOL');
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
