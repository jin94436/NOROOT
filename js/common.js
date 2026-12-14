/* =========================================================
   노릇노릇 NOROOT — Common Script
   모든 페이지 공통: 띠배너 · 헤더 · 푸터 · 장바구니 · 토스트 · 모달
   ---------------------------------------------------------
   사용법) 각 페이지 <body>에
     data-nav="brand | menu | stores | reserve | notice | search | login | lookup | cart"
   를 지정하면 헤더에서 현재 메뉴가 강조됩니다.
   헤더/푸터는 <div id="siteHeader"></div>, <div id="siteFooter"></div> 자리에 들어갑니다.
   ========================================================= */
window.NR = (function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- 저장소 ---------- */
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 환경 무시 */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* noop */ }
    },
  };

  /* ---------- 유틸 ---------- */
  const won = (n) => `${Number(n).toLocaleString('ko-KR')}원`;
  const param = (name) => new URLSearchParams(location.search).get(name);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- 회원 (데모용: 브라우저에만 저장) ---------- */
  // 비밀번호까지 평문으로 브라우저에 저장하는 화면 시연용 구조입니다. 실제 서비스에서는 서버 인증으로 교체하세요.
  const SESSION_KEY = 'noroot_user';
  const sessionUser = () => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  };
  // 처음 열어도 로그인해 볼 수 있는 시연 계정
  const DEMO_USER = {
    email: 'hello@noroot.kr', password: 'noroot1234!', name: '김진수', phone: '010-1234-5678',
    joined: '2026.12.14', point: 3200, coupons: 2, demo: true,
  };
  const auth = {
    DEMO: DEMO_USER,
    user: () => store.get(SESSION_KEY, null) || sessionUser(),
    // keep=false 이면 브라우저를 닫을 때 로그아웃됩니다
    login(user, keep = true) {
      const { password, ...pub } = user;
      void password;
      if (keep) store.set(SESSION_KEY, pub);
      else {
        store.remove(SESSION_KEY);
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(pub)); } catch (e) { /* noop */ }
      }
    },
    logout() {
      store.remove(SESSION_KEY);
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* noop */ }
    },
    users: () => {
      const list = store.get('noroot_users', []);
      return list.some((u) => u.email === DEMO_USER.email) ? list : [DEMO_USER, ...list];
    },
    saveUsers(list) { store.set('noroot_users', list); },
    findByEmail: (email) => auth.users().find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase()),
    update(email, patch) {
      const list = auth.users().map((u) => (u.email === email ? { ...u, ...patch } : u));
      auth.saveUsers(list);
      const cur = auth.user();
      if (cur && cur.email === email) {
        auth.login({ ...cur, ...patch }, Boolean(store.get(SESSION_KEY, null)));
      }
    },
  };

  /* ---------- 장바구니 ---------- */
  const cart = {
    items: () => store.get('noroot_cart', []),
    save(items) { store.set('noroot_cart', items); updateCartCount(); },
    add(id, qty = 1) {
      const items = cart.items();
      const hit = items.find((i) => i.id === id);
      if (hit) hit.qty = Math.min(99, hit.qty + qty);
      else items.push({ id, qty, checked: true });
      cart.save(items);
    },
    count: () => cart.items().length,
  };


  /* ---------- 예약 (데모용: 브라우저에만 저장) ---------- */
  const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  const rsv = {
    all: () => store.get('noroot_reservations', []),
    save(list) { store.set('noroot_reservations', list); },
    find: (no) => (no ? rsv.all().find((r) => r.no === String(no).trim().toUpperCase()) : null),
    // 저장된 예약이 없을 때 보여줄 디자인 예시
    sample: () => ({
      no: 'NR-20261224-0153', store: 'main', date: '2026-12-24', time: '15:00',
      name: '김○○', phone: '010-0000-0000', status: 'reserved', total: 64900, sample: true,
      items: [{ id: 'milk-bread', qty: 1 }, { id: 'croissant', qty: 2 }, { id: 'salt-bread', qty: 4 }, { id: 'strawberry-cake', qty: 1 }],
    }),
    storeName: (id) => {
      const s = window.NR_DATA && window.NR_DATA.getStore(id);
      return s ? s.name : '';
    },
    toDate: (r) => {
      const [y, m, d] = r.date.split('-').map(Number);
      return new Date(y, m - 1, d);
    },
    fmtFull: (r) => {
      const d = rsv.toDate(r);
      return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY_KO[d.getDay()]}) ${r.time}`;
    },
    maskPhone: (p) => String(p).replace(/^(\d{3})-?(\d{3,4})-?(\d{4})$/, (m, a, b, c) => `${a}-${'*'.repeat(b.length)}-${c}`),
    STATUS: { reserved: '예약 완료', ready: '픽업 대기', done: '픽업 완료', canceled: '예약 취소' },
  };

  function updateCartCount() {
    $$('[data-cart-count]').forEach((el) => { el.textContent = cart.count(); });
  }

  /* ---------- 경로 ----------
     index.html은 루트에, 나머지 페이지는 html/ 폴더에 있습니다.
     ROOT : 루트 기준 경로(이미지 등) 앞에 붙일 값
     PAGES: 서브 페이지(html/*.html) 링크 앞에 붙일 값 */
  const IN_SUB = /\/html\/[^/]*$/.test(location.pathname);
  const ROOT = IN_SUB ? '../' : '';
  const PAGES = IN_SUB ? '' : 'html/';

  /* ---------- 공통 레이아웃 ---------- */
  const NAV = [
    { key: 'brand',   href: PAGES + 'brand.html',       label: '브랜드 소개' },
    { key: 'menu',    href: PAGES + 'menu.html',        label: '메뉴' },
    { key: 'stores',  href: PAGES + 'stores.html',      label: '매장 안내' },
    { key: 'reserve', href: PAGES + 'reservation.html', label: '예약 주문' },
    { key: 'notice',  href: PAGES + 'notice.html',      label: '공지사항' },
  ];

  function headerHTML(current) {
    const user = auth.user();
    const nav = NAV.map((n) => `<a href="${n.href}"${n.key === current ? ' class="is-current" aria-current="page"' : ''}>${n.label}</a>`).join('');
    const cur = (k) => (k === current ? ' class="is-current"' : '');
    const account = user
      ? `<a href="${PAGES}mypage.html"${cur('mypage')}>마이페이지</a>`
      : `<a href="${PAGES}login.html"${cur('login')}>로그인</a>`;
    return `
      <div class="promo-bar" id="promoBar">
        <a href="${PAGES}event.html" class="promo-bar__msg">[EVENT]&nbsp; 겨울 시즌 한정 메뉴 출시 · 12월 예약 주문 시 10% 할인&nbsp; →</a>
        <button type="button" class="promo-bar__close" id="promoClose" aria-label="배너 닫기">✕</button>
      </div>
      <header class="header" id="header">
        <div class="header__inner">
          <a href="${ROOT}index.html" class="logo" aria-label="노릇노릇 홈">
            <span class="logo__ko">노릇노릇</span>
            <span class="logo__en">NOROOT</span>
          </a>
          <nav class="gnb" id="gnb" aria-label="주 메뉴">${nav}</nav>
          <div class="util">
            <a href="${PAGES}search.html"${cur('search')}>검색</a>
            ${account}
            <a href="${PAGES}order-lookup.html"${cur('lookup')}>주문조회</a>
            <a href="${PAGES}cart.html" class="util__cart${current === 'cart' ? ' is-current' : ''}">장바구니 <span class="util__count" data-cart-count>0</span></a>
          </div>
          <button type="button" class="menu-toggle" id="menuToggle" aria-label="메뉴 열기" aria-expanded="false" aria-controls="gnb">
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>`;
  }

  function footerHTML() {
    return `
      <footer class="footer">
        <div class="footer__top">
          <div class="footer__brand">
            <p class="footer__logo">노릇노릇</p>
            <p class="footer__slogan">매일 아침, 갓 구운 빵의 온기를 전합니다.</p>
            <div class="sns">
              <a href="#" aria-label="인스타그램"><img src="${ROOT}images/icons/instagram.svg" width="20" height="20" alt=""></a>
              <a href="#" aria-label="블로그"><img src="${ROOT}images/icons/blog.svg" width="20" height="20" alt=""></a>
              <a href="#" aria-label="카카오톡 채널"><img src="${ROOT}images/icons/kakao.svg" width="20" height="20" alt=""></a>
            </div>
          </div>
          <div class="footer__cols">
            <div class="footer__col">
              <h4>Company</h4>
              <p>상호&nbsp; 노릇노릇</p>
              <p>대표&nbsp; ○○○</p>
              <p>사업자등록번호&nbsp; 000-00-00000</p>
              <p>통신판매업 신고&nbsp; 0000-○○-0000</p>
              <p>주소&nbsp; ○○시 ○○구 ○○로 00</p>
            </div>
            <div class="footer__col">
              <h4>Shop</h4>
              ${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join('')}
            </div>
            <div class="footer__col footer__cs">
              <h4>고객센터</h4>
              <p class="footer__tel">000-0000-0000</p>
              <p>화–일 09:00 – 18:00 (월요일 휴무)<br>hello@noroot.kr</p>
            </div>
          </div>
        </div>
        <div class="footer__bottom">
          <div class="footer__policy">
            <a href="${PAGES}privacy.html" class="is-strong">개인정보처리방침</a>
            <a href="${PAGES}terms.html">이용약관</a>
          </div>
          <p>© 2026 NOROOT. All rights reserved.</p>
        </div>
      </footer>`;
  }

  function renderLayout() {
    const current = document.body.dataset.nav || '';
    const h = $('#siteHeader');
    const f = $('#siteFooter');
    if (h) h.outerHTML = headerHTML(current);
    if (f) f.outerHTML = footerHTML();
  }

  /* ---------- 띠배너 ---------- */
  function initPromoBar() {
    const bar = $('#promoBar');
    const close = $('#promoClose');
    if (!bar || !close) return;
    try {
      if (sessionStorage.getItem('noroot_promo_closed') === '1') bar.classList.add('is-hidden');
    } catch (e) { /* noop */ }
    close.addEventListener('click', () => {
      bar.classList.add('is-hidden');
      try { sessionStorage.setItem('noroot_promo_closed', '1'); } catch (e) { /* noop */ }
    });
  }

  /* ---------- 모바일 메뉴 ---------- */
  function initMobileMenu() {
    const toggle = $('#menuToggle');
    const gnb = $('#gnb');
    if (!toggle || !gnb) return;
    const setOpen = (open) => {
      gnb.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    };
    toggle.addEventListener('click', () => setOpen(!gnb.classList.contains('is-open')));
    $$('a', gnb).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    window.addEventListener('resize', () => { if (window.innerWidth > 1080) setOpen(false); });
  }

  /* ---------- 토스트 ---------- */
  function toast(message, opts = {}) {
    let wrap = $('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const isError = opts.type === 'error';
    const el = document.createElement('div');
    el.className = `toast${isError ? ' toast--error' : ''}`;
    el.innerHTML = `
      <span class="toast__icon" aria-hidden="true">${isError ? '!' : '✓'}</span>
      <span>${esc(message)}</span>
      ${opts.link ? `<a class="toast__link" href="${opts.link.href}">${esc(opts.link.label)}</a>` : ''}`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-out');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, opts.duration || 2600);
  }

  /* ---------- 확인 모달 ----------
     NR.confirm({ title, body, ok: '예약 취소', cancel: '닫기', danger: true }).then(ok => ...)
  */
  function confirmModal(opts = {}) {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'modal';
      wrap.innerHTML = `
        <div class="modal__dim" data-act="cancel"></div>
        <div class="modal__box" role="alertdialog" aria-modal="true" aria-labelledby="modalTitle">
          <p class="modal__title" id="modalTitle">${esc(opts.title || '확인')}</p>
          ${opts.body ? `<p class="modal__body">${esc(opts.body)}</p>` : ''}
          <div class="modal__actions">
            <button type="button" class="btn btn--outline" data-act="cancel">${esc(opts.cancel || '닫기')}</button>
            <button type="button" class="btn ${opts.danger ? 'btn--danger' : 'btn--primary'}" data-act="ok">${esc(opts.ok || '확인')}</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      document.body.classList.add('is-locked');
      const okBtn = $('[data-act="ok"]', wrap);
      okBtn.focus();

      const close = (result) => {
        wrap.remove();
        document.body.classList.remove('is-locked');
        document.removeEventListener('keydown', onKey);
        resolve(result);
      };
      const onKey = (e) => { if (e.key === 'Escape') close(false); };
      document.addEventListener('keydown', onKey);
      wrap.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]');
        if (act) close(act.dataset.act === 'ok');
      });
    });
  }

  /* ---------- 상품 카드 HTML ---------- */
  function productCard(p) {
    const img = p.img
      ? `<div class="product__img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div>`
      : '<div class="product__img product__img--empty"><span>IMAGE</span></div>';
    const price = p.orig
      ? `<p class="product__price"><b class="rate">${p.rate}%</b><b>${won(p.price)}</b><del>${won(p.orig)}</del></p>`
      : `<p class="product__price"><b>${won(p.price)}</b></p>`;
    return `
      <a href="${PAGES}product.html?id=${p.id}" class="product">
        ${img}
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
        <div class="product__info">
          <h3 class="product__name">${esc(p.name)}</h3>
          <p class="product__desc">${esc(p.desc)}</p>
          ${price}
        </div>
      </a>`;
  }


  /* ---------- 아코디언 (FAQ) ----------
     <div data-accordion> 안의 .faq 항목: 질문 버튼 .faq__q, 답변 .faq__a
  */
  function accordion(root) {
    if (!root || root.dataset.ready) return;
    root.dataset.ready = '1';
    root.addEventListener('click', (e) => {
      const q = e.target.closest('.faq__q');
      if (!q || !root.contains(q)) return;
      const item = q.closest('.faq');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', String(open));
      item.querySelector('.faq__a').hidden = !open;
    });
  }


  // FAQ 항목 HTML — opts.cat: 분류 라벨 표시, opts.open: 처음부터 펼침
  function faqItem(f, opts = {}) {
    const id = `faq-${f.id}`;
    return `
      <div class="faq${opts.open ? ' is-open' : ''}">
        <button type="button" class="faq__q" aria-expanded="${Boolean(opts.open)}" aria-controls="${id}">
          <b class="faq__mark">Q</b>${opts.cat ? `<span class="faq__cat">${esc(opts.cat)}</span>` : ''}
          <span class="faq__text">${esc(f.q)}</span>
          <i class="faq__icon" aria-hidden="true"></i>
        </button>
        <div class="faq__a" id="${id}"${opts.open ? '' : ' hidden'}>
          <b class="faq__mark">A</b>${opts.cat ? '<span class="faq__cat" aria-hidden="true"></span>' : ''}
          <p>${esc(f.a)}</p>
        </div>
      </div>`;
  }

  /* ---------- 페이지 번호 ---------- */
  function pagerHTML(page, pages) {
    if (pages <= 1) return '';
    let html = `<button type="button" data-page="${page - 1}" aria-label="이전 페이지"${page === 1 ? ' disabled' : ''}>‹</button>`;
    for (let i = 1; i <= pages; i += 1) {
      html += `<button type="button" data-page="${i}"${i === page ? ' class="is-active" aria-current="page"' : ''}>${i}</button>`;
    }
    html += `<button type="button" data-page="${page + 1}" aria-label="다음 페이지"${page === pages ? ' disabled' : ''}>›</button>`;
    return html;
  }

  /* ---------- 폼 검증 도우미 ---------- */
  const rules = {
    required: (v) => v.trim() !== '',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    phone: (v) => /^01[016789]-?\d{3,4}-?\d{4}$/.test(v.trim()),
    userId: (v) => /^[a-z0-9]{4,16}$/.test(v.trim()),
    password: (v) => /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,20}$/.test(v),
  };

  function setFieldState(input, message, ok) {
    const field = input.closest('.field');
    if (!field) return;
    const msg = $('.field__msg', field);
    field.classList.toggle('is-error', Boolean(message) && !ok);
    if (msg) msg.textContent = message || '';
  }

  // 휴대폰 번호 입력 시 자동 하이픈 (010-1234-5678)
  function formatPhone(el) {
    el.addEventListener('input', () => {
      const v = el.value.replace(/\D/g, '').slice(0, 11);
      el.value = v.length > 7 ? `${v.slice(0, 3)}-${v.slice(3, v.length - 4)}-${v.slice(-4)}` : (v.length > 3 ? `${v.slice(0, 3)}-${v.slice(3)}` : v);
    });
  }

  /* ---------- 인증번호 (데모: 실제 문자 대신 토스트로 번호를 알려줍니다) ---------- */
  function codeVerifier(timerEl, { seconds = 180 } = {}) {
    let code = null;
    let deadline = 0;
    let tid = null;
    const left = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const tick = () => {
      const s = left();
      timerEl.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
      if (s === 0) { clearInterval(tid); code = null; }
    };
    return {
      send() {
        code = String(Math.floor(1000 + Math.random() * 9000));
        deadline = Date.now() + seconds * 1000;
        clearInterval(tid);
        tick();
        tid = setInterval(tick, 1000);
        return code;
      },
      sent: () => deadline > 0,
      expired: () => deadline > 0 && left() === 0,
      check: (v) => Boolean(code) && left() > 0 && String(v).replace(/\D/g, '') === code,
      stop() { clearInterval(tid); timerEl.textContent = ''; },
    };
  }

  /* ---------- 시작 ---------- */
  function init() {
    renderLayout();
    initPromoBar();
    initMobileMenu();
    updateCartCount();
  }

  // 헤더/푸터는 스크립트가 로드되는 즉시 그립니다 (깜빡임 방지).
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { $, $$, store, won, param, esc, pad, auth, cart, rsv, toast, confirm: confirmModal, productCard, accordion, faqItem, pagerHTML, rules, setFieldState, formatPhone, codeVerifier, updateCartCount };
})();
