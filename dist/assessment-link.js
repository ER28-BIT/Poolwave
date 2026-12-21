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
function updateAssessmentLink() {
  link.hidden = true;
  link.removeAttribute('href');
  const params = new URLSearchParams(location.search);
  const asset = params.get('token') ?? 'SOL';
  fortisxPreview.hidden = poolDetails.hidden || document.documentElement.dataset.region !== 'global' || asset !== 'SOL' || document.body.classList.contains('replaying');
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
