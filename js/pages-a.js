/* Batch A: /myaccount, /contact, /events, /EVT-xxx, /enter-EVT-xxx, /regrecord */

function renderMyAccountPage(container) {
  if (!SessionState.user) {
    container.innerHTML = `<div class="card"><p>請先登入系統以查看個人帳號與繳費資訊。</p><button class="btn btn-primary" onclick="openLoginModal()">立即登入</button></div>`;
    return;
  }
  const u = SessionState.user;
  const boolText = (v) => (String(v) === 'true' ? '是（已繳）' : '否（未繳）');

  container.innerHTML = `
    <div class="card">
      <div class="section-title">
        <span>我的帳號</span>
        <button class="btn btn-outline btn-sm" onclick="navigateTo('/contact')">遇到問題</button>
      </div>
      <div class="form-grid">
        <div><strong>姓名：</strong>${u.name}</div>
        <div><strong>學號：</strong>${u.student_id}</div>
        <div><strong>系所：</strong>${u.department}</div>
        <div><strong>年級：</strong>${u.grade}</div>
        <div><strong>電子郵件：</strong>${u.email}</div>
      </div>
    </div>

    <div class="card">
      <div class="section-title"><span>繳費狀態與資訊</span></div>
      <div class="form-grid">
        <div><strong>是否繳系費：</strong>${boolText(u.paid_club_fee)}</div>
        <div><strong>系費繳費方案：</strong>${u.fee_plan || '-'}</div>
        <div><strong>分期第一期：</strong>${boolText(u.installment_1)}</div>
        <div><strong>分期第二期：</strong>${boolText(u.installment_2)}</div>
        <div><strong>分期第三期：</strong>${boolText(u.installment_3)}</div>
        <div><strong>分期第四期：</strong>${boolText(u.installment_4)}</div>
        <div><strong>是否分期逾期：</strong>${String(u.installment_overdue) === 'true' ? '<span class="badge badge-burgundy">是（逾期）</span>' : '否'}</div>
        <div><strong>是否繳必要支出：</strong>${boolText(u.paid_required_fee)}</div>
      </div>
      <div class="form-group" style="margin-top:14px;">
        <strong>待繳款項明細：</strong>
        <div style="margin-top:6px; padding:10px 12px; background:#faf8f3; border:1px solid var(--border-hairline); border-radius:4px;">
          ${u.pending_fee_detail ? u.pending_fee_detail : '目前無待繳款項明細'}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="section-title"><span>變更密碼</span></div>
      <form onsubmit="submitChangePassword(event)" style="max-width:420px;">
        <div class="form-group">
          <label>原密碼</label>
          <input id="oldPwd" type="password" class="form-control" required />
        </div>
        <div class="form-group">
          <label>新密碼（至少 6 字元）</label>
          <input id="newPwd" type="password" class="form-control" minlength="6" required />
        </div>
        <button type="submit" class="btn btn-primary">更新密碼</button>
      </form>
    </div>
  `;
}

async function submitChangePassword(e) {
  e.preventDefault();
  const res = await callApi('changePassword', {
    old_password: document.getElementById('oldPwd').value,
    new_password: document.getElementById('newPwd').value
  }, '更新密碼中...');
  openCommonModal('密碼變更結果', `<p>${res.message}</p>`);
  if (res.ok) {
    document.getElementById('oldPwd').value = '';
    document.getElementById('newPwd').value = '';
  }
}

function renderContactPage(container) {
  container.innerHTML = `
    <div class="card">
      <div class="section-title"><span>遇到問題</span></div>
      <p>若您在操作<strong>活動報名</strong>、<strong>支出憑證</strong>、<strong>帳號權限</strong>或<strong>繳費狀態</strong>時遇到任何異常，請聯繫中央財金系學會相關幹部協助處理。</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>處理項目</th><th>聯繫對象</th><th>建議提供資訊</th></tr></thead>
          <tbody>
            <tr><td>活動報名、座位或表單異常</td><td>活動報名模組幹部 / 活動負責人</td><td>活動編號（EVT-...）、學號、畫面截圖</td></tr>
            <tr><td>支出憑證、審核進度或帳目查詢</td><td>財務長 / 支出憑證模組幹部</td><td>憑證編號（EXP-...）、學年度、申請人學號</td></tr>
            <tr><td>帳號權限、系費繳費狀態或系統維護</td><td>系代群（系統管理）</td><td>學號、姓名、發生時間與操作步驟</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderEventsListPage(container) {
  const res = await callApi('listPublishedEvents', {}, '載入已發布活動...');
  const list = res.ok ? res.data : [];

  container.innerHTML = `
    <div class="card">
      <div class="section-title"><span>活動列表</span></div>
      ${list.length ? `
        <div class="form-grid">
          ${list.map(ev => `
            <div class="card" style="margin-bottom:0; cursor:pointer;" onclick="navigateTo('/${ev.event_id}')">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <h3 style="margin:0; font-size:16px; color:var(--navy);">${ev.title}</h3>
                <span class="badge">${String(ev.allow_external) === 'true' ? '開放外系' : '限系內'}</span>
              </div>
              <p style="margin:10px 0 4px; font-size:13px; color:var(--text-muted);"><strong>時間：</strong>${ev.start_time} ～ ${ev.end_time}</p>
              <p style="margin:0; font-size:13px; color:var(--text-muted);"><strong>地點：</strong>${ev.location || '未填寫'}</p>
            </div>
          `).join('')}
        </div>
      ` : '<p style="color:var(--text-muted);">目前尚無已發布的活動。</p>'}
    </div>
  `;
}

function checkUserEventEligibility(ev) {
  if (!SessionState.user) {
    return { eligible: false, reason: '請先登入後再進行報名' };
  }
  const u = SessionState.user;
  if (String(ev.allow_external) !== 'true' && u.department !== '財務金融學系') {
    return { eligible: false, reason: '此活動僅限財務金融學系報名' };
  }
  const nowMs = (SessionState.meta && SessionState.meta.serverMs) || Date.now();
  const startMs = ev.reg_start ? new Date(ev.reg_start).getTime() : 0;
  const endMs = ev.reg_end ? new Date(ev.reg_end).getTime() : Infinity;
  if (nowMs < startMs) return { eligible: false, reason: '尚未開放報名' };
  if (nowMs > endMs) return { eligible: false, reason: '報名時間已截止' };
  return { eligible: true, reason: '符合報名資格' };
}

async function renderEventDetailPage(container, eventId) {
  const res = await callApi('getEventDetail', { event_id: eventId }, '載入活動詳情...');
  if (!res.ok) {
    container.innerHTML = `<div class="card"><div class="section-title"><span>活動資訊</span></div><p style="color:var(--burgundy);">${res.message}</p></div>`;
    return;
  }
  const ev = res.event;
  const elig = checkUserEventEligibility(ev);

  container.innerHTML = `
    <div class="card">
      <div class="section-title">
        <span>${ev.title}</span>
        <span class="badge">${ev.reg_type}</span>
      </div>
      <p><strong>活動時間：</strong>${ev.start_time} ～ ${ev.end_time}</p>
      <p><strong>報名時間：</strong>${ev.reg_start} ～ ${ev.reg_end}</p>
      <p><strong>活動地點：</strong>${ev.location || '-'}</p>
      <p><strong>外系報名：</strong>${String(ev.allow_external) === 'true' ? '開放外系' : '不開放外系'}</p>
      <hr style="border:none; border-top:1px solid var(--border-hairline); margin:16px 0;" />
      <div>${ev.description_html || '<p>無詳細說明</p>'}</div>
      <div style="margin-top:20px; display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
        <button class="btn btn-accent" ${elig.eligible ? '' : 'disabled'} onclick="navigateTo('/enter-${ev.event_id}')">前往報名</button>
        <span style="font-size:13px; color:${elig.eligible ? 'var(--navy)' : 'var(--burgundy)'};">${elig.reason}</span>
      </div>
    </div>
  `;
}

async function renderEnterEventPage(container, eventId) {
  if (!SessionState.user) {
    container.innerHTML = `<div class="card"><p>請先登入才能填寫活動報名表單。</p><button class="btn btn-primary" onclick="openLoginModal()">立即登入</button></div>`;
    return;
  }
  const res = await callApi('getEventDetail', { event_id: eventId }, '載入報名表單...');
  if (!res.ok) {
    container.innerHTML = `<div class="card"><p>${res.message}</p></div>`;
    return;
  }
  const ev = res.event;
  const elig = checkUserEventEligibility(ev);
  if (!elig.eligible) {
    container.innerHTML = `<div class="card"><p style="color:var(--burgundy);">目前無法報名：${elig.reason}</p></div>`;
    return;
  }

  let customForm = [];
  try { customForm = JSON.parse(ev.custom_form_json || '[]'); } catch (e) {}
  let seatMap = {};
  try { seatMap = JSON.parse(ev.seat_map_json || '{}'); } catch (e) {}
  const hasSeatMap = Boolean(seatMap && seatMap.enabled && Array.isArray(seatMap.seats) && seatMap.seats.length > 0);
  const isGroup = ev.reg_type === '團體報名';
  const u = SessionState.user;

  container.innerHTML = `
    <div class="card" id="regStep1">
      <div class="section-title"><span>活動報名 — ${ev.title}</span></div>
      <form id="regForm">
        <div class="form-grid">
          <div class="form-group"><label>姓名</label><input class="form-control" value="${u.name}" disabled /></div>
          <div class="form-group"><label>學號</label><input class="form-control" value="${u.student_id}" disabled /></div>
          <div class="form-group"><label>系所</label><input class="form-control" value="${u.department}" disabled /></div>
          <div class="form-group"><label>年級</label><input class="form-control" value="${u.grade}" disabled /></div>
          <div class="form-group"><label>電子郵件</label><input class="form-control" value="${u.email}" disabled /></div>
        </div>

        ${isGroup ? `
          <div class="card" style="background:#faf8f3;">
            <div class="section-title"><span>團體成員學號（每格一位，含自己）</span></div>
            <div id="groupMemberInputs">
              <div class="form-group"><input type="text" class="form-control group-sid" value="${u.student_id}" required /></div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="addGroupMemberInput()">+ 新增成員學號</button>
          </div>
        ` : ''}

        ${customForm.length ? `
          <div class="card" style="background:#faf8f3;">
            <div class="section-title"><span>自訂報名問題</span></div>
            ${customForm.map((q, idx) => `
              <div class="form-group">
                <label>${idx + 1}. ${q.label} ${q.required ? '*' : ''}</label>
                ${q.type === 'select' && Array.isArray(q.options) ? `
                  <select class="form-control custom-ans" data-qid="${q.id || idx}" ${q.required ? 'required' : ''}>
                    ${q.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
                  </select>
                ` : `
                  <input type="text" class="form-control custom-ans" data-qid="${q.id || idx}" ${q.required ? 'required' : ''} />
                `}
              </div>
            `).join('')}
          </div>
        ` : ''}

        <button type="submit" class="btn btn-primary">${hasSeatMap ? '下一步：選擇座位' : '送出報名'}</button>
      </form>
    </div>

    <div class="card" id="regStep2Seat" style="display:none;">
      <div class="section-title"><span>選擇座位（每名報名者需選 1 席）</span></div>
      <div id="seatHint" style="margin-bottom:12px; font-size:13.5px;"></div>
      <div id="seatGrid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(84px, 1fr)); gap:8px; margin-bottom:18px;"></div>
      <div style="display:flex; gap:10px;">
        <button type="button" class="btn btn-outline" onclick="backToRegStep1()">返回修改表單</button>
        <button type="button" class="btn btn-accent" onclick="confirmSeatAndSubmit('${ev.event_id}')">確認座位並送出報名</button>
      </div>
    </div>
  `;

  window._pendingRegPayload = null;
  window._seatMapConfig = seatMap;
  window._takenSeats = new Set(res.takenSeats || []);
  window._selectedSeats = [];

  document.getElementById('regForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const memberIds = isGroup
      ? Array.from(document.querySelectorAll('.group-sid')).map(el => el.value.trim()).filter(Boolean)
      : [u.student_id];

    const answers = Array.from(document.querySelectorAll('.custom-ans')).map(el => ({
      qid: el.getAttribute('data-qid'),
      value: el.value
    }));

    window._pendingRegPayload = {
      event_id: ev.event_id,
      member_ids: memberIds,
      form_answers: answers
    };

    if (hasSeatMap) {
      openSeatSelectionStep(memberIds.length);
    } else {
      finalizeRegistrationSubmit(window._pendingRegPayload, []);
    }
  });
}

function addGroupMemberInput() {
  const wrap = document.getElementById('groupMemberInputs');
  const div = document.createElement('div');
  div.className = 'form-group';
  div.innerHTML = `<input type="text" class="form-control group-sid" placeholder="輸入成員學號" required />`;
  wrap.appendChild(div);
}

function backToRegStep1() {
  document.getElementById('regStep2Seat').style.display = 'none';
  document.getElementById('regStep1').style.display = 'block';
}

function openSeatSelectionStep(neededCount) {
  window._selectedSeats = [];
  document.getElementById('regStep1').style.display = 'none';
  document.getElementById('regStep2Seat').style.display = 'block';
  document.getElementById('seatHint').textContent = `請選取 ${neededCount} 個座位（已選 0 / ${neededCount}）`;

  const reserved = new Set((window._seatMapConfig && window._seatMapConfig.reserved) || []);
  const seats = (window._seatMapConfig && window._seatMapConfig.seats) || [];
  const grid = document.getElementById('seatGrid');

  grid.innerHTML = seats.map(code => {
    const isTaken = window._takenSeats.has(code);
    const isReserved = reserved.has(code);
    const disabled = isTaken || isReserved;
    return `<button type="button" class="btn btn-outline btn-sm seat-btn" data-seat="${code}" ${disabled ? 'disabled' : ''} onclick="toggleSeatPick('${code}', ${neededCount})">${code}${isTaken ? ' (已佔)' : isReserved ? ' (保留)' : ''}</button>`;
  }).join('');
}

function toggleSeatPick(code, neededCount) {
  const idx = window._selectedSeats.indexOf(code);
  if (idx >= 0) {
    window._selectedSeats.splice(idx, 1);
  } else {
    if (window._selectedSeats.length >= neededCount) {
      openCommonModal('座位數量上限', `<p>本次報名最多只能選取 ${neededCount} 個座位。</p>`);
      return;
    }
    window._selectedSeats.push(code);
  }
  document.querySelectorAll('.seat-btn').forEach(btn => {
    const s = btn.getAttribute('data-seat');
    const picked = window._selectedSeats.includes(s);
    btn.classList.toggle('btn-primary', picked);
    btn.classList.toggle('btn-outline', !picked);
  });
  document.getElementById('seatHint').textContent = `請選取 ${neededCount} 個座位（已選 ${window._selectedSeats.length} / ${neededCount}）`;
}

async function confirmSeatAndSubmit(eventId) {
  const needed = (window._pendingRegPayload && window._pendingRegPayload.member_ids.length) || 1;
  if (window._selectedSeats.length !== needed) {
    openCommonModal('座位尚未選滿', `<p>請選滿 ${needed} 個座位再送出。</p>`);
    return;
  }
  // 送出前再次向後端確認最新已佔座位（防搶位）
  const latest = await callApi('getEventDetail', { event_id: eventId }, '確認座位狀態中...');
  if (latest.ok) {
    const conflict = window._selectedSeats.find(s => (latest.takenSeats || []).includes(s));
    if (conflict) {
      window._takenSeats = new Set(latest.takenSeats || []);
      openSeatSelectionStep(needed);
      openCommonModal('座位已被搶先選走', `<p>座位 ${conflict} 剛被其他人選走，請重新選取。</p>`);
      return;
    }
  }
  await finalizeRegistrationSubmit(window._pendingRegPayload, window._selectedSeats);
}

async function finalizeRegistrationSubmit(payload, seats) {
  const res = await callApi('submitRegistration', Object.assign({}, payload, { seats }), '送出報名並驗證中...');
  if (res.ok) {
    document.getElementById('mainContent').innerHTML = `
      <div class="card">
        <div class="section-title"><span>報名成功</span></div>
        <p><strong>報名編號：</strong>${res.reg_id}</p>
        <p><strong>試算應繳總金額：</strong>$${Number(res.total_amount || 0).toLocaleString()}</p>
        <p>${res.message}</p>
        <button class="btn btn-primary" onclick="navigateTo('/regrecord')">查看我的報名紀錄</button>
      </div>
    `;
  } else {
    openCommonModal('報名失敗請重試', `<p>${res.message}</p>`);
  }
}

async function renderRegRecordPage(container) {
  if (!SessionState.user) {
    container.innerHTML = `<div class="card"><p>請先登入以查看個人報名紀錄。</p><button class="btn btn-primary" onclick="openLoginModal()">立即登入</button></div>`;
    return;
  }
  const res = await callApi('listMyRegistrations', {}, '載入報名紀錄...');
  const items = res.ok ? res.data : [];
  const sid = String(SessionState.user.student_id);

  container.innerHTML = `
    <div class="card">
      <div class="section-title"><span>個人報名紀錄</span></div>
      ${items.length ? items.map(item => {
        const ev = item.event;
        const reg = item.reg;
        const qrPayload = `${reg.reg_id}-${sid}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(qrPayload)}`;
        const myMember = (item.members || []).find(m => String(m.student_id) === sid) || {};
        const gCalUrl = buildGoogleCalendarUrl(ev);

        return `
          <div class="card" style="background:#faf8f3;">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px;">
              <div>
                <h3 style="margin:0; color:var(--navy);">${ev.title}</h3>
                <div style="font-size:13px; color:var(--text-muted); margin-top:4px;">
                  <strong>報名序號：</strong>${reg.reg_id}｜<strong>活動時間：</strong>${ev.start_time} ～ ${ev.end_time}
                </div>
                <div style="font-size:13px; margin-top:6px;">
                  <strong>您的適用報名費：</strong>$${Number(myMember.fee || 0).toLocaleString()}
                  ${myMember.seat ? `｜<strong>座位：</strong>${myMember.seat}` : ''}
                </div>
                <div style="font-size:13px; margin-top:4px;">
                  <strong>成員名單：</strong>${(item.members || []).map(m => `${m.name}（${m.student_id}，${m.seat || '無劃位'}，${m.attended ? '已簽到' : '未簽到'}）`).join('、')}
                </div>
                <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
                  <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="${gCalUrl}">加入 Google 行事曆</a>
                  ${item.canCancel ? `<button class="btn btn-outline btn-sm" onclick="cancelMyReg('${reg.reg_id}')">${ev.reg_type === '團體報名' ? '取消整團報名' : '取消報名'}</button>` : ''}
                </div>
              </div>
              <div style="text-align:center;">
                <img src="${qrUrl}" alt="QR Code" style="border:1px solid var(--border-hairline); background:#fff; padding:4px;" />
                <div style="font-size:11.5px; color:${item.isExpired ? 'var(--burgundy)' : 'var(--text-muted)'}; font-weight:${item.isExpired ? '700' : '400'};">
                  ${qrPayload}${item.isExpired ? '（Expired）' : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('') : '<p style="color:var(--text-muted);">目前尚無報名紀錄。</p>'}
    </div>
  `;
}

function buildGoogleCalendarUrl(ev) {
  const fmt = (s) => String(s || '').replace(/[-:\s]/g, '').slice(0, 15);
  const start = fmt(ev.start_time) || '20261215T090000';
  const end = fmt(ev.end_time) || '20261215T110000';
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title || '')}&dates=${start}/${end}&location=${encodeURIComponent(ev.location || '')}`;
}

async function cancelMyReg(regId) {
  const res = await callApi('cancelRegistration', { reg_id: regId }, '取消報名中...');
  openCommonModal('取消報名結果', `<p>${res.message}</p>`);
  renderCurrentRoute();
}
