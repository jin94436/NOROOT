/* =========================================================
   15 자주 묻는 질문 — 분류 필터 · 검색 · 아코디언 · 페이지
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, accordion, faqItem, pagerHTML } = window.NR;
  const { FAQ_CATS, FAQS } = window.NR_DATA;

  const PER_PAGE = 8;
  const state = { cat: 'all', q: '', page: 1 };
  const catLabel = (id) => FAQ_CATS.find((c) => c.id === id).label;

  $('#faqFilter').innerHTML = FAQ_CATS.map((c) => `<button type="button" class="filter-chip" data-cat="${c.id}">${esc(c.label)}</button>`).join('');

  function render() {
    const word = state.q.toLowerCase();
    const list = FAQS.filter((f) => (state.cat === 'all' || f.cat === state.cat)
      && (!word || `${f.q} ${f.a}`.toLowerCase().includes(word)));
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    const slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    $('#faqItems').innerHTML = slice.length
      ? slice.map((f, i) => faqItem(f, { cat: catLabel(f.cat), open: i === 0 && state.page === 1 })).join('')
      : `<p class="board__empty">${state.q ? `‘${esc(state.q)}’에 대한 질문을 찾지 못했어요.` : '등록된 질문이 없어요.'}</p>`;
    $('#faqPager').innerHTML = pagerHTML(state.page, pages);
    $$('[data-cat]', $('#faqFilter')).forEach((b) => {
      const on = b.dataset.cat === state.cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  $('#faqFilter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.dataset.cat;
    state.page = 1;
    render();
  });
  $('#faqSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = $('#faqWord').value.trim();
    state.cat = 'all';
    state.page = 1;
    render();
  });
  $('#faqPager').addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    state.page = Number(b.dataset.page);
    render();
    $('#faqList').scrollIntoView({ behavior: 'smooth' });
  });

  accordion($('#faqItems'));
  render();
})();
