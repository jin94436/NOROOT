/* =========================================================
   05 예약 주문
   매장 → 상품 → 날짜 → 시간 → 주문자 정보 → 예약하기
   - 상품은 장바구니(선택된 항목) 또는 주소의 ?item=&qty= 로 채워집니다.
   - 매장별 휴무일: 본점 월요일 · 2호점 연중무휴 · 3호점 화요일
   - 예약은 브라우저(localStorage: noroot_reservations)에만 저장되는 데모입니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, won, pad, param, store, cart, rules, setFieldState, toast } = window.NR;
  const { PRODUCTS, getProduct } = window.NR_DATA;

  /* ---------- 설정 ---------- */
  const STORES = [
    { id: 'main', label: '본점', name: '노릇노릇 본점', addr: '○○구 ○○로 00', closed: [1], closedLabel: '월요일 휴무' },
    { id: 'second', label: '2호점', name: '노릇노릇 2호점', addr: '○○구 ○○길 00', closed: [], closedLabel: '연중무휴' },
    { id: 'third', label: '3호점', name: '노릇노릇 3호점', addr: '○○구 ○○대로 00', closed: [2], closedLabel: '화요일 휴무' },
  ];
  const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
  const HOLIDAYS = { '12-25': '성탄절', '1-1': '신정' };
  const DAY = ['일', '월', '화', '수', '목', '금', '토'];
  const BULK = 20; // 이 수량 이상이면 3일 전 예약

  /* ---------- 상태 ---------- */
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const fromCart = !param('item');
  const state = {
    store: STORES.some((s) => s.id === param('store')) ? param('store') : 'main',
    items: [],
    date: null,
    time: null,
    view: new Date(today.getFullYear(), today.getMonth(), 1),
  };

  if (param('item') && getProduct(param('item'))) {
    state.items.push({ id: param('item'), qty: Math.min(99, Math.max(1, parseInt(param('qty'), 10) || 1)) });
  } else {
    state.items = cart.items().filter((i) => i.checked && getProduct(i.id)).map((i) => ({ id: i.id, qty: i.qty }));
  }

  const curStore = () => STORES.find((s) => s.id === state.store);
  const needsEarly = () => state.items.some((i) => getProduct(i.id).cats.includes('cake') || i.qty >= BULK);
  const minDate = () => {
    const d = new Date(today);
    d.setDate(d.getDate() + (needsEarly() ? 3 : 1));
    return d;
  };
  const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
  const isClosed = (d) => curStore().closed.includes(d.getDay());
  const isSelectable = (d) => d >= minDate() && !isClosed(d);

  // 날짜·매장별로 항상 같은 결과가 나오는 '마감' 시간 (데모용)
  function isFull(date, time) {
    const key = `${state.store}${date.getMonth()}${date.getDate()}${time}`;
    let h = 0;
    for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) % 997;
    return h % 4 === 0;
  }

  /* ---------- 매장 ---------- */
  function renderStores() {
    $('#storeOptions').innerHTML = STORES.map((s) => `
      <label class="store-option">
        <input type="radio" name="store" value="${s.id}"${s.id === state.store ? ' checked' : ''}>
        <strong>${s.label}</strong>
        <span>${s.addr}</span>
      </label>`).join('');
  }
  $('#storeOptions').addEventListener('change', (e) => {
    state.store = e.target.value;
    if (state.date && !isSelectable(state.date)) { state.date = null; state.time = null; }
    update();
  });

  /* ---------- 상품 ---------- */
  function renderItems() {
    const list = $('#rsvItems');
    list.innerHTML = state.items.length
      ? state.items.map((i) => {
        const p = getProduct(i.id);
        return `
        <li class="rsv-item" data-id="${p.id}">
          <div class="rsv-item__img">${p.img ? `<img class="cover" src="${p.img}" alt="">` : ''}</div>
          <div class="rsv-item__text"><strong>${esc(p.name)}</strong><span>${won(p.price)}</span></div>
          <div class="stepper">
            <button type="button" data-step="-1" aria-label="${esc(p.name)} 수량 빼기">−</button>
            <output>${i.qty}</output>
            <button type="button" data-step="1" aria-label="${esc(p.name)} 수량 더하기"${i.qty >= 99 ? ' disabled' : ''}>+</button>
          </div>
        </li>`;
      }).join('')
      : '<li class="rsv-items__empty">예약할 상품을 담아 주세요.</li>';

    const rest = PRODUCTS.filter((p) => !state.items.some((i) => i.id === p.id));
    $('#addMoreList').innerHTML = rest.map((p) => `
      <li><button type="button" data-add="${p.id}"><span>${esc(p.name)}</span><b>${won(p.price)}</b></button></li>`).join('');
    $('#addMoreBtn').hidden = rest.length === 0;
  }

  $('#rsvItems').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const id = b.closest('[data-id]').dataset.id;
    const item = state.items.find((i) => i.id === id);
    item.qty += Number(b.dataset.step);
    if (item.qty < 1) state.items = state.items.filter((i) => i.id !== id);
    item.qty = Math.min(99, item.qty);
    if (state.date && !isSelectable(state.date)) {
      state.date = null;
      state.time = null;
      toast('케이크·대량 주문은 3일 전부터 예약할 수 있어 날짜를 다시 골라 주세요', { type: 'error' });
    }
    update();
  });

  const toggleAddMore = (open) => {
    $('#addMoreList').hidden = !open;
    $('#addMoreBtn').setAttribute('aria-expanded', String(open));
  };
  $('#addMoreBtn').addEventListener('click', () => toggleAddMore($('#addMoreList').hidden));
  $('#addMoreList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    state.items.push({ id: b.dataset.add, qty: 1 });
    toggleAddMore(false);
    if (state.date && !isSelectable(state.date)) { state.date = null; state.time = null; }
    update();
  });

  /* ---------- 달력 ---------- */
  function renderCalendar() {
    const y = state.view.getFullYear();
    const m = state.view.getMonth();
    $('#calTitle').textContent = `${y}년 ${m + 1}월`;
    $('#calPrev').disabled = y === today.getFullYear() && m === today.getMonth();
    const maxView = new Date(today.getFullYear(), today.getMonth() + 2, 1);
    $('#calNext').disabled = state.view >= maxView;
    $('#dateHint').textContent = `${curStore().closedLabel} · ${needsEarly() ? '케이크·대량 주문은 3일 전까지' : '당일 예약 불가'}`;

    const first = new Date(y, m, 1).getDay();
    const last = new Date(y, m + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < first; i += 1) html += '<span class="day day--blank"></span>';
    for (let d = 1; d <= last; d += 1) {
      const date = new Date(y, m, d);
      const holiday = HOLIDAYS[`${m + 1}-${d}`];
      const closed = isClosed(date) && date >= today;
      const ok = isSelectable(date);
      const cls = ['day'];
      if (date.getDay() === 0) cls.push('is-sun');
      if (sameDay(date, state.date)) cls.push('is-selected');
      const note = closed ? '<small>휴무</small>' : (holiday ? `<small class="is-holiday">${holiday}</small>` : '');
      const label = `${m + 1}월 ${d}일 ${DAY[date.getDay()]}요일${closed ? ' 휴무' : ''}${ok ? '' : ' 예약 불가'}`;
      html += `<button type="button" class="${cls.join(' ')}" data-date="${y}-${m}-${d}"${ok ? '' : ' disabled'} aria-label="${label}" aria-pressed="${sameDay(date, state.date)}">${d}${note}</button>`;
    }
    $('#calDays').innerHTML = html;
  }
  $('#calDays').addEventListener('click', (e) => {
    const b = e.target.closest('[data-date]');
    if (!b || b.disabled) return;
    const [y, m, d] = b.dataset.date.split('-').map(Number);
    state.date = new Date(y, m, d);
    if (state.time && isFull(state.date, state.time)) state.time = null;
    update();
  });
  $('#calPrev').addEventListener('click', () => { state.view.setMonth(state.view.getMonth() - 1); renderCalendar(); });
  $('#calNext').addEventListener('click', () => { state.view.setMonth(state.view.getMonth() + 1); renderCalendar(); });

  /* ---------- 시간 ---------- */
  function renderSlots() {
    $('#slots').innerHTML = SLOTS.map((t) => {
      const full = !state.date || isFull(state.date, t);
      const on = t === state.time;
      return `<button type="button" class="slot${on ? ' is-selected' : ''}" data-time="${t}"${full ? ' disabled' : ''} aria-pressed="${on}">${t}${state.date && full ? '<small>마감</small>' : ''}</button>`;
    }).join('');
  }
  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-time]');
    if (!b || b.disabled) return;
    state.time = b.dataset.time;
    update();
  });

  /* ---------- 단계 · 요약 ---------- */
  const fmtDate = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY[d.getDay()]})`;
  const total = () => state.items.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
  const infoOk = () => rules.required($('#rName').value) && rules.phone($('#rPhone').value);

  function renderSummary() {
    $('#sumItems').innerHTML = state.items.length
      ? state.items.map((i) => {
        const p = getProduct(i.id);
        return `<div class="summary__line"><span>${esc(p.name)} × ${i.qty}</span><b>${won(p.price * i.qty)}</b></div>`;
      }).join('')
      : '<p class="summary__empty">선택한 상품이 없어요.</p>';
    $('#sumStore').textContent = curStore().name;
    $('#sumDate').textContent = state.date ? `${fmtDate(state.date)}${state.time ? ` ${state.time}` : ''}` : '-';
    $('#sumTotal').textContent = won(total());

    const done = [state.items.length > 0, Boolean(state.date && state.time), infoOk()];
    const current = done.indexOf(false) === -1 ? 3 : done.indexOf(false);
    $$('#steps li').forEach((li, i) => {
      li.classList.toggle('is-done', i < 3 && done[i]);
      li.classList.toggle('is-current', i === current);
      $('.steps__num', li).textContent = i < 3 && done[i] ? '✓' : i + 1;
    });
  }

  function update() {
    renderItems();
    renderCalendar();
    renderSlots();
    renderSummary();
  }

  /* ---------- 입력 검증 ---------- */
  const nameEl = $('#rName');
  const phoneEl = $('#rPhone');
  phoneEl.addEventListener('input', () => {
    const v = phoneEl.value.replace(/\D/g, '').slice(0, 11);
    phoneEl.value = v.length > 7 ? `${v.slice(0, 3)}-${v.slice(3, v.length - 4)}-${v.slice(-4)}` : (v.length > 3 ? `${v.slice(0, 3)}-${v.slice(3)}` : v);
  });
  nameEl.addEventListener('blur', () => setFieldState(nameEl, rules.required(nameEl.value) ? '' : '이름을 입력해 주세요'));
  phoneEl.addEventListener('blur', () => setFieldState(phoneEl, rules.phone(phoneEl.value) ? '' : '연락처를 정확히 입력해 주세요 (예: 010-1234-5678)'));
  [nameEl, phoneEl].forEach((el) => el.addEventListener('input', () => {
    if (el.closest('.field').classList.contains('is-error')) el.dispatchEvent(new Event('blur'));
    renderSummary();
  }));

  const showMsg = (id, msg) => {
    const el = $(id);
    el.textContent = msg;
    el.classList.toggle('is-error', Boolean(msg));
  };

  /* ---------- 예약하기 ---------- */
  $('#rsvForm').addEventListener('submit', (e) => {
    e.preventDefault();
    showMsg('#itemsMsg', state.items.length ? '' : '예약할 상품을 1개 이상 담아 주세요.');
    showMsg('#dateMsg', state.date ? '' : '픽업 날짜를 선택해 주세요.');
    showMsg('#timeMsg', state.time ? '' : '픽업 시간을 선택해 주세요.');
    nameEl.dispatchEvent(new Event('blur'));
    phoneEl.dispatchEvent(new Event('blur'));

    const firstError = $('.rsv-msg.is-error, .field.is-error');
    if (firstError) {
      firstError.closest('fieldset').scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('입력하지 않은 항목이 있어요', { type: 'error' });
      return;
    }
    if (!$('#agree').checked) {
      toast('취소·환불 규정에 동의해 주세요', { type: 'error' });
      $('#agree').focus();
      return;
    }

    const d = state.date;
    const list = store.get('noroot_reservations', []);
    const no = `NR-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    list.unshift({
      no,
      store: state.store,
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      time: state.time,
      name: nameEl.value.trim(),
      phone: phoneEl.value.trim(),
      memo: $('#rMemo').value.trim(),
      items: state.items,
      total: total(),
      status: 'reserved',
      createdAt: Date.now(),
    });
    store.set('noroot_reservations', list);

    // 장바구니에서 넘어온 상품은 장바구니에서 비웁니다.
    if (fromCart) cart.save(cart.items().filter((i) => !state.items.some((x) => x.id === i.id)));
    location.href = `reservation-complete.html?no=${encodeURIComponent(no)}`;
  });

  /* ---------- 시작 ---------- */
  // 로그인한 회원이면 이름·연락처를 미리 채웁니다.
  const user = window.NR.auth.user();
  if (user) {
    nameEl.value = user.name || '';
    phoneEl.value = user.phone || '';
  }
  // 가장 빠른 예약 가능 달을 먼저 보여줍니다.
  const first = minDate();
  state.view = new Date(first.getFullYear(), first.getMonth(), 1);
  renderStores();
  update();
})();
