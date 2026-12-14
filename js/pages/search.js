/* =========================================================
   19 검색 결과 · 28 검색 결과 없음
   메뉴(이름 · 설명 · 카테고리 · 검색 키워드)와 공지 · 이벤트(제목 · 본문)를 검색합니다.
   ?q=검색어&tab=all|menu|notice
   ========================================================= */
(function () {
  'use strict';
  const { $, esc, param, productCard } = window.NR;
  const { PRODUCTS, NOTICES, CATEGORIES } = window.NR_DATA;

  const TABS = [
    { key: 'all', label: '전체' },
    { key: 'menu', label: '메뉴' },
    { key: 'notice', label: '공지 · 이벤트' },
  ];
  const SUGGEST = ['구움과자', '휘낭시에', '선물세트', '케이크'];
  const POPULAR_MENU = ['croissant', 'salt-bread', 'milk-bread', 'basque-cheesecake'];

  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const catLabel = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || '';
  const bodyText = (n) => (n.body || []).filter((b) => typeof b === 'string').join(' ');
  // 띄어쓰기로 나눈 단어가 모두 들어 있으면 일치 (띄어쓰기는 무시하고 비교)
  const matches = (haystack, words) => { const h = norm(haystack); return words.every((w) => h.includes(w)); };

  // 검색어 강조 (띄어쓰기 없는 원문 기준)
  function mark(text, words) {
    let html = esc(text);
    words.forEach((w) => {
      if (!w) return;
      const pattern = w.split('').map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
      html = html.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>');
    });
    return html;
  }

  function search(q) {
    const words = q.trim().split(/\s+/).map(norm).filter(Boolean);
    const menu = PRODUCTS.filter((p) => matches([p.name, p.desc, p.keywords, ...p.cats.map(catLabel)].join(' '), words));
    const notices = NOTICES.filter((n) => matches([n.cat, n.title, n.summary, bodyText(n)].join(' '), words));
    return { words, menu, notices };
  }

  const noticeHref = (n) => n.link || `notice-view.html?id=${n.id}`;
  const noticeDesc = (n) => n.summary || bodyText(n).split('\n').find((l) => l.trim() && !/^안녕하세요/.test(l)) || '';

  function render() {
    const q = (param('q') || '').trim();
    const tab = TABS.some((t) => t.key === param('tab')) ? param('tab') : 'all';
    $('#q').value = q;
    document.title = q ? `‘${q}’ 검색 결과 | 노릇노릇 NOROOT` : '검색 | 노릇노릇 NOROOT';
    const out = $('#searchResult');

    if (!q) {
      out.innerHTML = `
        <section class="search-section">
          <h2 class="search-section__title">이번 주 인기 메뉴</h2>
          <div class="product-grid">${POPULAR_MENU.map((id) => productCard(PRODUCTS.find((p) => p.id === id))).join('')}</div>
        </section>`;
      return;
    }

    const { words, menu, notices } = search(q);
    const total = menu.length + notices.length;
    $('#popularKeywords').hidden = total === 0;

    if (!total) {
      out.innerHTML = `
        <div class="empty search-empty">
          <div class="empty__icon" aria-hidden="true">?</div>
          <h1 class="empty__title">‘${esc(q)}’에 대한 검색 결과가 없어요</h1>
          <p class="empty__desc">검색어의 철자가 맞는지 확인하거나<br>더 짧고 일반적인 단어로 다시 검색해 보세요.</p>
          <div class="keywords-row keywords-row--line">
            <b>이런 건 어때요?</b>
            ${SUGGEST.map((k) => `<a href="search.html?q=${encodeURIComponent(k)}"># ${k}</a>`).join('')}
          </div>
        </div>
        <section class="search-section search-section--popular">
          <h2 class="title-28">대신 이 메뉴는 어때요?</h2>
          <div class="product-grid">${POPULAR_MENU.map((id) => productCard(PRODUCTS.find((p) => p.id === id))).join('')}</div>
        </section>`;
      return;
    }

    const counts = { all: total, menu: menu.length, notice: notices.length };
    const tabLink = (t) => {
      const u = new URLSearchParams({ q });
      if (t.key !== 'all') u.set('tab', t.key);
      return `<a href="search.html?${u}" data-tab="${t.key}"${t.key === tab ? ' class="is-active" aria-current="page"' : ''}>${t.label} (${counts[t.key]})</a>`;
    };
    const menuHTML = `
      <section class="search-section">
        <h2 class="search-section__title">메뉴 <em>${menu.length}</em></h2>
        ${menu.length ? `<div class="product-grid">${menu.map(productCard).join('')}</div>` : '<p class="search-section__none">일치하는 메뉴가 없어요.</p>'}
      </section>`;
    const noticeHTML = `
      <section class="search-section search-section--notice">
        <h2 class="search-section__title">공지 · 이벤트 <em>${notices.length}</em></h2>
        ${notices.length ? `<ul class="search-notices">${notices.map((n) => `
          <li><a href="${noticeHref(n)}">
            <span class="pill${n.cat === '이벤트' ? '' : ' pill--soft'}">${esc(n.cat)}</span>
            <span class="search-notices__text">
              <strong>${mark(n.title, words)}</strong>
              ${noticeDesc(n) ? `<span>${mark(noticeDesc(n), words)}</span>` : ''}
            </span>
            <time>${n.date}</time>
          </a></li>`).join('')}</ul>` : '<p class="search-section__none">일치하는 공지 · 이벤트가 없어요.</p>'}
      </section>`;

    out.innerHTML = `
      <div class="search-title"><h1><b>‘${esc(q)}’</b> 검색 결과 ${total}건</h1></div>
      <nav class="sub-tabs sub-tabs--left" aria-label="검색 결과 분류">${TABS.map(tabLink).join('')}</nav>
      ${tab !== 'notice' ? menuHTML : ''}
      ${tab !== 'menu' ? noticeHTML : ''}`;
  }

  // 탭 전환은 새로고침 없이
  $('#searchResult').addEventListener('click', (e) => {
    const a = e.target.closest('[data-tab]');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    render();
  });
  $('#searchForm').addEventListener('submit', (e) => {
    const v = $('#q').value.trim();
    if (!v) { e.preventDefault(); $('#q').focus(); }
  });

  render();
})();
