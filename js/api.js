const SessionState = {
  token: null,
  user: null,
  meta: null,
  clientIp: ''
};

function setLoading(show, text = '系統處理中，請稍候...') {
  const el = document.getElementById('loadingOverlay');
  const txt = document.getElementById('loadingText');
  if (!el) return;
  if (txt) txt.textContent = text;
  el.classList.toggle('active', Boolean(show));
}

function openCommonModal(title, htmlContent) {
  document.getElementById('commonModalTitle').textContent = title;
  document.getElementById('commonModalBody').innerHTML = htmlContent;
  document.getElementById('commonModal').classList.add('active');
}

function closeCommonModal() {
  document.getElementById('commonModal').classList.remove('active');
}

function openLoginModal() {
  document.getElementById('loginModal').classList.add('active');
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

async function resolveClientIp() {
  if (SessionState.clientIp) return SessionState.clientIp;
  try {
    const r = await fetch('https://api.ipify.org?format=json');
    const j = await r.json();
    SessionState.clientIp = j.ip || '';
  } catch (e) {
    SessionState.clientIp = '';
  }
  return SessionState.clientIp;
}

async function callApi(action, payload = {}, loadingText = '資料處理中...') {
  setLoading(true, loadingText);
  try {
    const res = await fetch('/api/gas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json;charset=utf-8' },
      body: JSON.stringify({
        gasUrl: APP_CONFIG.GAS_WEB_APP_URL,
        action,
        token: SessionState.token || '',
        payload: Object.assign({}, payload, { ip: SessionState.clientIp || '' })
      })
    });
    const text = await res.text();
    return JSON.parse(text);
  } catch (err) {
    return { ok: false, message: '網路連線異常：' + err.message };
  } finally {
    setLoading(false);
  }
}

function getTaipeiYear() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric'
  }).formatToParts(new Date());
  const yPart = parts.find(p => p.type === 'year');
  return yPart ? yPart.value : String(new Date().getFullYear());
}

function isRepGroupUser(user) {
  return Boolean(user && user.category_fin === '系代群' && user.category_evt === '系代群');
}
