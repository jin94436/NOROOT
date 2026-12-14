/* =========================================================
   23 마이페이지 — 회원 요약 · 예약 현황 · 최근 예약 · 문의 · 쿠폰/적립금 · 정보 수정
   로그인이 필요합니다. (시연 계정에는 디자인의 예시 내역이 함께 보입니다)
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, won, pad, store, auth, rsv, rules, setFieldState, formatPhone, toast, confirm } = window.NR;
  const { getProduct } = window.NR_DATA;

  if (!auth.user()) {
    location.replace('login.html?next=mypage.html');
    return;
  }

  const DAY = ['일', '월', '화', '수', '목', '금', '토'];
  const digits = (s) => String(s || '').replace(/\D/g, '');
  const me = () => ({ ...auth.user(), ...(auth.findByEmail(auth.user().email) || {}) });

  // 시연 계정에만 붙는 지난 예약 (디자인 예시)
  const DEMO_HISTORY = [
    { no: 'NR-20261206-0088', store: 'second', date: '2026-12-06', time: '10:00', status: 'reserved', total: 11400, items: [{ id: 'croissant', qty: 2 }, { id: 'salt-bread', qty: 1 }], readonly: true },
    { no: 'NR-20261122-0041', store: 'main', date: '2026-11-22', time: '14:00', status: 'reserved', total: 7800, items: [{ id: 'basque-cheesecake', qty: 1 }], readonly: true },
  ];
  const DEMO_QNA = [
    { date: '2026.12.12', title: '크리스마스 케이크 레터링 가능한가요?', status: 'done' },
    { date: '2026.12.13', title: '단체 주문 견적 문의', status: 'wait' },
  ];

  function reservations(user) {
    const mine = rsv.all().filter((r) => digits(r.phone) === digits(user.phone));
    if (user.demo) {
      const sample = rsv.all().find((r) => r.no === rsv.sample().no) || rsv.sample();
      [sample, ...DEMO_HISTORY].forEach((r) => { if (!mine.some((m) => m.no === r.no)) mine.push(r); });
    }
    return mine.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }

  // 진행 단계: 픽업일 전 = 예약 확정, 당일 = 상품 준비중, 지난 날 = 픽업 완료
  function stage(r) {
    if (r.status === 'canceled') return -1;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = rsv.toDate(r);
    if (day < today) return 3;
    if (day.getTime() === today.getTime()) return 2;
    return 1;
  }
  const STAGE = {
    '-1': { label: '예약 취소', cls: 'pill--muted' },
    1: { label: '예약 확정', cls: '' },
    2: { label: '상품 준비중', cls: '' },
    3: { label: '픽업 완료', cls: 'pill--soft' },
  };

  function grade(count) {
    if (count < 3) return `새싹 등급 · 다음 등급까지 예약 ${3 - count}회`;
    if (count < 6) return `단골 등급 · 다음 등급까지 예약 ${6 - count}회`;
    return '노릇 VIP 등급 · 언제나 고마워요';
  }

  function coupons(user) {
    const list = [{ title: '첫 예약 3,000원 할인', desc: '발급일로부터 30일 · 15,000원 이상 예약 시', eyebrow: 'WELCOME COUPON' }];
    if ((user.coupons || 0) >= 2) list.push({ title: '딸기 생크림 케이크 2,000원 할인', desc: '2026.12.31까지 · 시즌 한정 케이크 예약 시', eyebrow: 'SEASON COUPON' });
    return list;
  }

  /* ---------- 렌더 ---------- */
  function render() {
    const user = me();
    const list = reservations(user);
    const active = list.filter((r) => r.status !== 'canceled');
    const cps = coupons(user);

    $('#avatar').textContent = (user.name || '회').slice(0, 1);
    $('#greet').textContent = `${user.name}님, 오늘도 노릇노릇해요`;
    $('#grade').textContent = grade(active.length);
    $('#statPoint').textContent = won(user.point || 0);
    $('#pointBig').textContent = won(user.point || 0);
    $('#statCoupon').textContent = `${cps.length}장`;

    // 진행 현황
    const count = (s) => list.filter((r) => stage(r) === s).length;
    const items = [['예약 접수', 0], ['예약 확정', count(1)], ['상품 준비중', count(2)], ['픽업 완료', count(3)]];
    $('#status').innerHTML = items.map(([label, n], i) => `
      <li class="${i > 0 && i < 3 && n > 0 ? 'is-active' : ''}"><b>${n}</b><span>${label}</span></li>`).join('');

    // 최근 예약
    const lookupable = (r) => !r.readonly;
    $('#rsvList').innerHTML = list.length ? list.slice(0, 5).map((r) => {
      const first = getProduct(r.items[0].id);
      const more = r.items.length - 1;
      const d = rsv.toDate(r);
      const st = STAGE[stage(r)];
      const total = r.total || r.items.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
      const inner = `
        <span class="my-list__img"><img src="${first.img}" alt="" loading="lazy"></span>
        <span class="my-list__text">
          <small>${esc(r.no)}</small>
          <strong>${esc(first.name)}${more > 0 ? ` 외 ${more}개` : ''}</strong>
          <p>${pad(d.getMonth() + 1)}.${pad(d.getDate())} (${DAY[d.getDay()]}) ${esc(r.time)} · ${esc(rsv.storeName(r.store).replace('노릇노릇 ', ''))}</p>
        </span>
        <span class="my-list__price">${won(total)}</span>
        <span class="pill pill--md ${st.cls}">${st.label}</span>`;
      return `<li>${lookupable(r) ? `<a href="order-lookup.html?no=${encodeURIComponent(r.no)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
    }).join('') : `
      <li class="empty empty--sm">
        <p class="empty__title">아직 예약 내역이 없어요</p>
        <p class="empty__desc">갓 구운 빵을 미리 예약하고 기다림 없이 픽업하세요.</p>
        <a class="btn btn--primary" href="reservation.html">예약 주문하기</a>
      </li>`;

    // 문의 내역
    const qna = [...store.get('noroot_inquiries', []), ...(user.demo ? DEMO_QNA : [])].slice(0, 4);
    $('#qnaList').innerHTML = qna.length ? qna.map((q) => `
      <li><a href="inquiry.html">
        <span class="my-list__title">${esc(q.title)}</span>
        <time>${esc(q.date)}</time>
        <span class="pill pill--md ${q.status === 'done' ? '' : 'pill--soft'}">${q.status === 'done' ? '답변 완료' : '답변 대기'}</span>
      </a></li>`).join('') : `
      <li class="empty empty--sm">
        <p class="empty__title">문의 내역이 없어요</p>
        <p class="empty__desc">궁금한 점은 1:1 문의로 남겨 주세요.</p>
      </li>`;

    // 쿠폰
    $('#couponList').innerHTML = cps.map((c) => `
      <div class="coupon">
        <div class="coupon__text">
          <p class="eyebrow">${c.eyebrow}</p>
          <strong>${c.title}</strong>
          <small>${c.desc}</small>
        </div>
        <p class="coupon__state">사용 가능</p>
      </div>`).join('');

    // 정보 수정 폼
    $('#pEmail').value = user.email;
    $('#pName').value = user.name || '';
    $('#pPhone').value = user.phone || '';
    $('#pMarketing').checked = Boolean(user.marketing);
  }

  /* ---------- 메뉴 전환 (#benefits, #profile) ---------- */
  const PANELS = { home: '#panelHome', benefits: '#panelBenefits', profile: '#panelProfile' };
  function route() {
    const hash = location.hash || '#reservations';
    const link = $(`.my-nav a[href="${hash}"]`) || $('.my-nav a[href="#reservations"]');
    const panel = link.dataset.panel || 'home';
    Object.entries(PANELS).forEach(([key, sel]) => { $(sel).hidden = key !== panel; });
    $$('.my-nav a').forEach((a) => a.classList.toggle('is-active', a === link));
    $$('.my-nav a').forEach((a) => { if (a === link) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (hash === '#inquiries') $('#inquiries').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.addEventListener('hashchange', route);

  /* ---------- 회원 정보 수정 ---------- */
  formatPhone($('#pPhone'));
  $('#profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = $('#pName');
    const phoneEl = $('#pPhone');
    const okName = rules.required(nameEl.value);
    const okPhone = rules.phone(phoneEl.value);
    setFieldState(nameEl, okName ? '' : '이름을 입력해 주세요');
    setFieldState(phoneEl, okPhone ? '' : '휴대폰 번호를 정확히 입력해 주세요 (예: 010-1234-5678)');
    if (!okName || !okPhone) return;
    auth.update(me().email, { name: nameEl.value.trim(), phone: phoneEl.value, marketing: $('#pMarketing').checked });
    render();
    toast('회원 정보를 저장했어요');
  });

  /* ---------- 로그아웃 ---------- */
  $('#logout').addEventListener('click', async () => {
    const ok = await confirm({ title: '로그아웃할까요?', body: '장바구니에 담은 상품은 그대로 남아 있어요.', ok: '로그아웃', cancel: '취소' });
    if (!ok) return;
    auth.logout();
    location.href = '../index.html';
  });

  render();
  route();
})();
