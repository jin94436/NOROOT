/* =========================================================
   03 메뉴 — 카테고리 탭 · 정렬 · 페이지네이션 · 로딩 스켈레톤
   주소 예) menu.html?cat=pastry&sort=low&page=2
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, productCard } = window.NR;
  const { CATEGORIES, PRODUCTS } = window.NR_DATA;

  const PER_PAGE = 8;
  const SORTS = ['recommend', 'new', 'low', 'high'];
  const qs = new URLSearchParams(location.search);
  const state = {
    cat: CATEGORIES.some((c) => c.id === qs.get('cat')) ? qs.get('cat') : 'all',
    sort: SORTS.includes(qs.get('sort')) ? qs.get('sort') : 'recommend',
    page: Math.max(1, parseInt(qs.get('page'), 10) || 1),
  };

  const tabs = $('#catTabs');
  const grid = $('#grid');
  const loading = $('#loading');
  const pager = $('#pagination');
  const total = $('#totalCount');

  /* ---------- 탭 ---------- */
  tabs.innerHTML = CATEGORIES.map((c) => `<button type="button" data-cat="${c.id}">${esc(c.label)}</button>`).join('');

  function syncControls() {
    $$('[data-cat]', tabs).forEach((b) => {
      const on = b.dataset.cat === state.cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
    $$('[data-sort]').forEach((b) => b.classList.toggle('is-active', b.dataset.sort === state.sort));
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.sort !== 'recommend') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', state.page);
    const q = p.toString();
    history.replaceState(null, '', q ? `?${q}` : location.pathname);
  }

  /* ---------- 목록 ---------- */
  function list() {
    const items = PRODUCTS.filter((p) => state.cat === 'all' || p.cats.includes(state.cat));
    const sorted = items.slice();
    if (state.sort === 'new') sorted.sort((a, b) => b.newRank - a.newRank);
    if (state.sort === 'low') sorted.sort((a, b) => a.price - b.price);
    if (state.sort === 'high') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }

  const skeleton = () => Array.from({ length: 4 }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="sk sk--img"></div><div class="sk sk--title"></div><div class="sk sk--line"></div><div class="sk sk--price"></div>
    </div>`).join('');

  const loadingLabel = `
    <p class="loading-label">
      <img src="../images/icons/loading-dot1.svg" width="8" height="8" alt=""><img src="../images/icons/loading-dot2.svg" width="8" height="8" alt=""><img src="../images/icons/loading-dot3.svg" width="8" height="8" alt="">
      메뉴를 불러오고 있어요
    </p>`;

  let timer;
  function render(withLoading) {
    syncControls();
    syncUrl();
    const items = list();
    const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    total.textContent = items.length;

    // 실제 서버 연동 시 이 자리에서 데이터를 불러옵니다. 지금은 짧게 로딩 상태만 보여줍니다.
    clearTimeout(timer);
    if (withLoading) {
      grid.innerHTML = skeleton();
      loading.innerHTML = loadingLabel;
      pager.innerHTML = '';
      grid.setAttribute('aria-busy', 'true');
    }
    timer = setTimeout(() => {
      grid.removeAttribute('aria-busy');
      loading.innerHTML = '';
      const slice = items.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
      grid.innerHTML = slice.length
        ? slice.map(productCard).join('')
        : '<div class="empty" style="grid-column:1/-1"><p class="empty__title">준비 중인 메뉴예요</p><p class="empty__desc">곧 새로운 빵으로 찾아올게요.</p></div>';
      renderPager(pages);
    }, withLoading ? 450 : 0);
  }

  function renderPager(pages) {
    if (pages <= 1) { pager.innerHTML = ''; return; }
    let html = `<button type="button" data-page="${state.page - 1}" aria-label="이전 페이지"${state.page === 1 ? ' disabled' : ''}>‹</button>`;
    for (let i = 1; i <= pages; i += 1) {
      html += `<button type="button" data-page="${i}"${i === state.page ? ' class="is-active" aria-current="page"' : ''}>${i}</button>`;
    }
    html += `<button type="button" data-page="${state.page + 1}" aria-label="다음 페이지"${state.page === pages ? ' disabled' : ''}>›</button>`;
    pager.innerHTML = html;
  }

  /* ---------- 이벤트 ---------- */
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b || b.dataset.cat === state.cat) return;
    state.cat = b.dataset.cat;
    state.page = 1;
    render(true);
  });
  $('#sort').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort]');
    if (!b || b.dataset.sort === state.sort) return;
    state.sort = b.dataset.sort;
    state.page = 1;
    render(true);
  });
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    state.page = Number(b.dataset.page);
    render(true);
    $('#productList').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  render(true);
})();
