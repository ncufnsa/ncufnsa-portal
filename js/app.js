const ROUTE_TITLES = {
  '/home': '系統首頁',
  '/signup': '註冊帳號',
  '/myaccount': '我的帳號',
  '/events': '活動列表',
  '/regrecord': '報名紀錄',
  '/eventadmin': '管理活動',
  '/newevent': '新增活動',
  '/apply': '新增憑證',
  '/finrecord': '憑證紀錄',
  '/review': '審核單據',
  '/view': '帳目檢視',
  '/accountadmin': '管理帳號',
  '/fee': '繳費管理',
  '/log': '系統紀錄',
  '/maintain': '系統維護',
  '/mail': '發送郵件',
  '/contact': '遇到問題'
};

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/home';
  return pathname.replace(/\/+$/, '') || '/home';
}

function navigateTo(path) {
  const target = normalizePath(path);
  if (window.location.pathname !== target) {
    window.history.pushState({}, '', target);
  }
  document.getElementById('sidebar').classList.remove('open');
  renderCurrentRoute();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function updateFooter() {
  const year = getTaipeiYear();
  document.getElementById('siteFooter').textContent = `© ${APP_CONFIG.ORG_CODE} ${year} All Rights Reserved`;
}

function renderSidebarAndHeader(currentPath) {
  const u = SessionState.user;
  const isRep = isRepGroupUser(u);
  const canEvtAdmin = Boolean(u && u.category_evt !== '一般帳號');
  const canFinAdmin = Boolean(u && u.category_fin !== '一般帳號');
  const canReview = Boolean(u && (u.identity_fin === '系代' || u.identity_fin === '財務長'));
  const canViewAllFin = Boolean(u && (u.identity_fin === '系代' || u.identity_fin === '財務長' || u.category_fin === '外部授權'));

  const groups = [
    {
      title: '活動報名',
      items: [
        { label: '活動列表', path: '/events', show: true },
        { label: '報名紀錄', path: '/regrecord', show: Boolean(u) },
        { label: '管理活動', path: '/eventadmin', show: canEvtAdmin }
      ]
    },
    {
      title: '支出憑證',
      items: [
        { label: '新增憑證', path: '/apply', show: canFinAdmin },
        { label: '憑證紀錄', path: '/finrecord', show: canFinAdmin },
        { label: '審核單據', path: '/review', show: canReview },
        { label: '帳目檢視', path: '/view', show: canViewAllFin }
      ]
    },
    {
      title: '綜合管理',
      items: [
        { label: '管理帳號', path: '/accountadmin', show: isRep },
        { label: '繳費管理', path: '/fee', show: isRep },
        { label: '系統紀錄', path: '/log', show: isRep },
        { label: '系統維護', path: '/maintain', show: isRep },
        { label: '發送郵件', path: '/mail', show: isRep }
      ]
    }
  ];

  let navHtml = `<button type="button" class="nav-link ${currentPath === '/home' ? 'active' : ''}" onclick="navigateTo('/home')">系統首頁</button>`;
  groups.forEach(g => {
    const visible = g.items.filter(it => it.show);
    if (!visible.length) return;
    navHtml += `<div class="nav-group-title">${g.title}</div>`;
    visible.forEach(it => {
      const active = currentPath === it.path ? 'active' : '';
      navHtml += `<button type="button" class="nav-link ${active}" onclick="navigateTo('${it.path}')">${it.label}</button>`;
    });
  });
  document.getElementById('sidebarNav').innerHTML = navHtml;

  const cardEl = document.getElementById('sidebarAccountCard');
  const authArea = document.getElementById('topbarAuthArea');
  if (u) {
    cardEl.innerHTML = `
      <div style="font-weight:700; color:#fff;">${u.name}</div>
      <div class="account-card-meta">${u.student_id}｜${u.department} ${u.grade}</div>
    `;
    authArea.innerHTML = `
      <span>${u.name}（${u.student_id}）</span>
      <button type="button" class="btn btn-outline btn-sm" onclick="logoutUser()">登出</button>
    `;
  } else {
    cardEl.innerHTML = `
      <div style="color:#d8d2c5;">尚未登入系統</div>
      <div class="account-card-meta">每次造訪需重新登入</div>
    `;
    authArea.innerHTML = `
      <button type="button" class="btn btn-outline btn-sm" onclick="navigateTo('/signup')">註冊</button>
      <button type="button" class="btn btn-primary btn-sm" onclick="openLoginModal()">登入</button>
    `;
  }

  document.getElementById('topbarTitle').textContent = ROUTE_TITLES[currentPath] || '中央財金系學會';
}

function logoutUser() {
  SessionState.token = null;
  SessionState.user = null;
  navigateTo('/home');
}

function openForgotPasswordModal() {
  closeLoginModal();
  openCommonModal('忘記密碼 — 寄送重設密碼', `
    <form onsubmit="submitForgotPassword(event)">
      <div class="form-group">
        <label>請輸入註冊學號</label>
        <input id="fpStudentId" type="text" class="form-control" required placeholder="例如：112000001" />
      </div>
      <button type="submit" class="btn btn-primary">寄送重設密碼至註冊信箱</button>
    </form>
  `);
}

async function submitForgotPassword(e) {
  e.preventDefault();
  const sid = document.getElementById('fpStudentId').value.trim();
  const res = await callApi('forgotPassword', { student_id: sid }, '寄送重設信件中...');
  openCommonModal('重設密碼結果', `<p>${res.message}</p>`);
}

async function renderHomePage(container) {
  const [annRes, evRes] = await Promise.all([
    callApi('listAnnouncements', {}, '載入首頁資訊...'),
    callApi('listPublishedEvents', {}, '載入首頁資訊...')
  ]);

  let expHtml = '<p style="color:var(--text-muted);">尚未登入或目前無近期支出憑證紀錄。</p>';
  if (SessionState.user) {
    const expRes = await callApi('listMyExpenses', {}, '載入近期憑證...');
    if (expRes.ok && expRes.data.length > 0) {
      expHtml = `<div class="table-wrap"><table><thead><tr><th>編號</th><th>計畫名稱</th><th>金額</th><th>審核狀態</th></tr></thead><tbody>` +
        expRes.data.slice(0, 5).map(x => `<tr><td>${x.exp_id}</td><td>${x.project_name}</td><td>${Number(x.amount).toLocaleString()}</td><td><span class="badge">${x.status}</span></td></tr>`).join('') +
        `</tbody></table></div>`;
    } else {
      expHtml = '<p style="color:var(--text-muted);">目前沒有支出憑證紀錄。</p>';
    }
  }

  const canAnn = Boolean(SessionState.user && (SessionState.user.category_fin !== '一般帳號' || SessionState.user.category_evt !== '一般帳號'));
  const anns = (annRes.ok ? annRes.data : []);
  const events = (evRes.ok ? evRes.data : []).slice(0, 4);

  container.innerHTML = `
    <div class="card">
      <div class="section-title">
        <span>系統公告</span>
        ${canAnn ? `<button type="button" class="btn btn-primary btn-sm" onclick="openAnnouncementEditor()">發布公告</button>` : ''}
      </div>
      ${anns.length ? anns.map(a => `
        <div style="padding:12px 0; border-bottom:1px solid var(--border-hairline);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong style="color:var(--navy); font-size:15.5px;">${a.title}</strong>
            <span style="font-size:12px; color:var(--text-muted);">${a.updated_at || a.created_at}</span>
          </div>
          <p style="margin:6px 0;">${a.content}</p>
          ${canAnn ? `
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-outline btn-sm" onclick='openAnnouncementEditor(${JSON.stringify(a)})'>編輯</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="deleteAnn('${a.ann_id}')">刪除</button>
            </div>` : ''}
        </div>
      `).join('') : '<p style="color:var(--text-muted);">目前尚無公告。</p>'}
    </div>

    <div class="form-grid">
      <div class="card">
        <div class="section-title">
          <span>支出憑證專區</span>
          <button type="button" class="btn btn-accent btn-sm" onclick="navigateTo('/apply')">新增支出憑證</button>
        </div>
        <div style="font-size:13px; color:var(--text-muted); margin-bottom:10px;">近期憑證紀錄</div>
        ${expHtml}
      </div>

      <div class="card">
        <div class="section-title">
          <span>近期活動</span>
          <button type="button" class="btn btn-outline btn-sm" onclick="navigateTo('/events')">更多活動</button>
        </div>
        ${events.length ? events.map(ev => `
          <div style="padding:10px 0; border-bottom:1px solid var(--border-hairline); cursor:pointer;" onclick="navigateTo('/${ev.event_id}')">
            <div style="font-weight:700; color:var(--navy);">${ev.title}</div>
            <div style="font-size:12.5px; color:var(--text-muted);">${ev.start_time}｜${ev.location || ''}</div>
          </div>
        `).join('') : '<p style="color:var(--text-muted);">目前無已發布活動。</p>'}
      </div>
    </div>
  `;
}

function openAnnouncementEditor(ann = null) {
  openCommonModal(ann ? '編輯公告' : '發布新公告', `
    <form onsubmit="submitAnnouncement(event, '${ann ? ann.ann_id : ''}')">
      <div class="form-group">
        <label>公告標題</label>
        <input id="annTitle" type="text" class="form-control" required value="${ann ? ann.title : ''}" />
      </div>
      <div class="form-group">
        <label>公告內容</label>
        <textarea id="annContent" rows="4" class="form-control" required>${ann ? ann.content : ''}</textarea>
      </div>
      <button type="submit" class="btn btn-primary">儲存公告</button>
    </form>
  `);
}

async function submitAnnouncement(e, annId) {
  e.preventDefault();
  const res = await callApi('saveAnnouncement', {
    ann_id: annId || '',
    title: document.getElementById('annTitle').value,
    content: document.getElementById('annContent').value
  });
  closeCommonModal();
  openCommonModal('公告通知', `<p>${res.message}</p>`);
  renderCurrentRoute();
}

async function deleteAnn(annId) {
  const res = await callApi('deleteAnnouncement', { ann_id: annId });
  openCommonModal('公告通知', `<p>${res.message}</p>`);
  renderCurrentRoute();
}

function renderSignupPage(container) {
  container.innerHTML = `
    <div class="card">
      <div class="section-title"><span>註冊帳號</span></div>
      <form id="signupForm">
        <div class="form-grid">
          <div class="form-group">
            <label>學號（帳號 ID）*</label>
            <input id="suStudentId" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label>姓名 *</label>
            <input id="suName" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label>系所 *</label>
            <select id="suDept" class="form-control" onchange="toggleFinVerify()">
              ${APP_CONFIG.DEPARTMENTS.map(d => `<option value="${d}">${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>年級 *</label>
            <select id="suGrade" class="form-control">
              ${APP_CONFIG.GRADES.map(g => `<option value="${g}">${g}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="finVerifyBox" class="form-group" style="display:none;">
          <label>財金系驗證：財金系在管二有一間橘色座椅的大教室，教室編號是 I1-_ _ _（請填後三碼）*</label>
          <input id="suFinVerify" type="text" class="form-control" maxlength="3" placeholder="輸入三位數字" />
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>電子郵件 *</label>
            <input id="suEmail" type="email" class="form-control" required />
          </div>
          <div class="form-group">
            <label>設定密碼 *</label>
            <input id="suPassword" type="password" class="form-control" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary">送出註冊</button>
      </form>
    </div>
  `;
  toggleFinVerify();
  document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await callApi('signup', {
      student_id: document.getElementById('suStudentId').value.trim(),
      name: document.getElementById('suName').value.trim(),
      department: document.getElementById('suDept').value,
      grade: document.getElementById('suGrade').value,
      fin_verify: document.getElementById('suFinVerify') ? document.getElementById('suFinVerify').value.trim() : '',
      email: document.getElementById('suEmail').value.trim(),
      password: document.getElementById('suPassword').value
    }, '建立帳號中...');
    if (res.ok) {
      openCommonModal('註冊成功', `<p>${res.message}</p><button class="btn btn-primary" onclick="closeCommonModal(); navigateTo('/home'); openLoginModal();">前往登入</button>`);
    } else {
      openCommonModal('註冊失敗', `<p>${res.message}</p>`);
    }
  });
}

function toggleFinVerify() {
  const dept = document.getElementById('suDept');
  const box = document.getElementById('finVerifyBox');
  if (!dept || !box) return;
  box.style.display = dept.value === '財務金融學系' ? 'block' : 'none';
}

async function renderCurrentRoute() {
  updateFooter();
  const path = normalizePath(window.location.pathname);

  const metaRes = await callApi('getSystemMeta', {}, '同步系統狀態...');
  if (metaRes.ok) {
    SessionState.meta = metaRes;
    const m = metaRes.maintenance;
    const isBlocked = m && m.activeForUser && path !== '/maintain' &&
      (m.mode === 'all' || (Array.isArray(m.blockedRoutes) && m.blockedRoutes.includes(path)));
    if (isBlocked) {
      renderSidebarAndHeader(path);
      document.getElementById('mainContent').innerHTML = `
        <div class="card" style="text-align:center; padding:42px 24px;">
          <h2 style="color:var(--burgundy); margin-top:0;">系統維護中</h2>
          <p>本頁面目前進行維護或資料備份（時段：${m.startTime || '-'} ～ ${m.endTime || '-'}），請稍後再試。</p>
        </div>
      `;
      return;
    }
  }

  renderSidebarAndHeader(path);
  const container = document.getElementById('mainContent');

  if (path === '/home') return renderHomePage(container);
  if (path === '/signup') return renderSignupPage(container);
  if (path === '/myaccount') return renderMyAccountPage(container);
  if (path === '/contact') return renderContactPage(container);
  if (path === '/events') return renderEventsListPage(container);
  if (path === '/regrecord') return renderRegRecordPage(container);
  if (path.startsWith('/enter-EVT-')) return renderEnterEventPage(container, path.replace('/enter-', ''));
  if (/^\/EVT-\d+$/.test(path)) return renderEventDetailPage(container, path.slice(1));

  container.innerHTML = `
    <div class="card">
      <div class="section-title"><span>頁面模組建置中（${path}）</span></div>
      <p>核心架構與權限控管已就緒，此分頁將於下一步完整接入。</p>
    </div>
  `;
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await callApi('login', {
    student_id: document.getElementById('loginStudentId').value.trim(),
    password: document.getElementById('loginPassword').value
  }, '驗證登入中...');
  if (res.ok) {
    SessionState.token = res.token;
    SessionState.user = res.user;
    closeLoginModal();
    renderCurrentRoute();
  } else {
    openCommonModal('登入失敗', `<p>${res.message}</p>`);
  }
});

window.addEventListener('popstate', renderCurrentRoute);
window.addEventListener('DOMContentLoaded', renderCurrentRoute);
