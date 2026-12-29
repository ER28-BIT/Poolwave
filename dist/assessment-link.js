const link = document.getElementById('stakelens-assessment');
const poolDetails = document.getElementById('details');
const poolLink = document.getElementById('dex');
const configuredOrigin = document.querySelector('meta[name="stakelens-origin"]').content.trim();

function assessmentOrigin() {
  if (!configuredOrigin) {
    return ['localhost', '127.0.0.1'].includes(location.hostname)
      ? 'http://127.0.0.1:3000' : null;
  }
  try {
    const url = new URL(configuredOrigin);
    return url.protocol === 'https:' && url.href === url.origin + '/' ? url.origin : null;
  } catch {
    return null;
  }
}

const origin = assessmentOrigin();
const fortisxPreview = document.getElementById('fortisx-preview');
const regionalCopy = {
  kr: [
    'FortisX에서 SOL 살펴보기',
    '선택한 풀과 별개의 SOL 상품입니다. 입금 전에 이용 가능 지역, 출금 기간, 수수료와 가용 유동성을 확인하세요.',
    '추천 링크 · 가입 후 조건을 충족하면 Measure Twice가 수수료를 받을 수 있습니다.',
    'FortisX 가입하기 ↗'
  ],
  pk: [
    'FortisX پر SOL دیکھیں',
    'یہ منتخب پول سے الگ ہے۔ رقم جمع کرنے سے پہلے اپنے علاقے میں دستیابی، رقم نکالنے کا وقت، فیس اور دستیاب لیکویڈیٹی دیکھیں۔',
    'ریفرل لنک · اگر آپ سائن اپ کر کے شرائط پوری کرتے ہیں تو Measure Twice کو کمیشن مل سکتا ہے۔',
    'FortisX پر سائن اپ کریں ↗'
  ]
};
const edition = document.documentElement.dataset.region;
if (Object.hasOwn(regionalCopy, edition)) {
  fortisxPreview.lang = edition === 'kr' ? 'ko' : 'ur';
  fortisxPreview.dir = edition === 'kr' ? 'ltr' : 'rtl';
  fortisxPreview.querySelectorAll('h2,p,a').forEach((node, index) => {
    node.textContent = regionalCopy[edition][index];
  });
}
function updateAssessmentLink() {
  link.hidden = true;
  link.removeAttribute('href');
  const params = new URLSearchParams(location.search);
  const asset = params.get('token') ?? 'SOL';
  fortisxPreview.hidden = poolDetails.hidden || asset === 'TX' || params.get('network') === 'tx' || document.body.classList.contains('replaying');
  if (!origin || poolDetails.hidden || !['JitoSOL', 'SOL', 'JUP', 'BONK'].includes(asset)) {
    return;
  }
  const pool = poolLink.href.split('/').at(-1);
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pool)) return;
  const target = new URL('/assess', origin);
  target.searchParams.set('pool', pool);
  target.searchParams.set('asset', asset);
  link.href = target.href;
  link.hidden = false;
}

const observer = new MutationObserver(updateAssessmentLink);
observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
observer.observe(poolDetails, { attributes: true, attributeFilter: ['hidden'] });
observer.observe(poolLink, { attributes: true, attributeFilter: ['href'] });
updateAssessmentLink();

// Only carry an allowlisted position. Wallet operations stay on the seller origin.
{
  const panel=document.getElementById('positionLab')
  const action=document.getElementById('paidResearch')
  if(panel && action){
    const title=document.getElementById('positionTitle')
    const size=document.getElementById('positionValue')
    function refreshResearch(){
      const asset=title.textContent.split(' · ').pop()
      const positionUsd=size.textContent.replace(/[$,]/g,'')
      const valid=!panel.hidden && ['SOL','JitoSOL','JUP','BONK'].includes(asset) &&
        ['100','500','1000','2000'].includes(positionUsd)
      action.hidden=!valid
      if(!valid){action.removeAttribute('href');return}
      action.href='https://stakelens-billing.onrender.com/checkout#'+new URLSearchParams({asset,positionUsd,source:document.body.dataset.world==='cosmos'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'?'poolwave_pro':'poolwave'})
      action.textContent=asset+' · '+size.textContent+(title.textContent.includes('시뮬레이션')?
        ' 무료 미리보기 · 서명된 보고서 0.02 USDC ↗':
        ' · Preview free ↗ · Signed report 0.02 USDC · Pool may differ')
    }
    const observer=new MutationObserver(refreshResearch)
    observer.observe(document.body,{attributes:true,attributeFilter:['data-world']})
    for(const node of [title,size])observer.observe(node,{childList:true,subtree:true,characterData:true})
    observer.observe(panel,{attributes:true,attributeFilter:['hidden']})
    refreshResearch()
  }
}
