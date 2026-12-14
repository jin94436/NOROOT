/* =========================================================
   06 공지사항 — 목록 · 검색 · 페이지 · FAQ 미리보기
   주소 예) notice.html?q=케이크&field=title&page=2
   ========================================================= */
(function () {
  'use strict';
  const { $, esc, param, accordion, faqItem, pagerHTML } = window.NR;
  const { NOTICES, FAQS } = window.NR_DATA;

  const PER_PAGE = 10;
  const state = {
    q: param('q') || '',
    field: param('field') === 'all' ? 'all' : 'title',
    page: Math.max(1, parseInt(param('page'), 10) || 1),
  };
  $('#searchWord').value = state.q;
  $('#searchField').value = state.field;

  const bodyText = (n) => (n.body || []).map((b) => (typeof b === 'string' ? b : b.title)).join(' ');
  const match = (n) => {
    if (!state.q) return true;
    const word = state.q.toLowerCase();
    const text = state.field === 'all' ? `${n.title} ${bodyText(n)}` : n.title;
    return text.toLowerCase().includes(word);
  };
  const fmt = (n) => Number(n).toLocaleString('ko-KR');

  function row(n) {
    const num = n.pinned ? '<span class="pill">공지</span>' : n.id;
    return `
      <tr class="${n.pinned ? 'is-pinned' : ''}">
        <td>${num}</td>
        <td class="board__cat">${esc(n.cat)}</td>
        <td class="is-left"><a href="notice-view.html?id=${n.id}" class="board__title">${esc(n.title)}</a>${n.isNew ? '<span class="pill pill--new" aria-label="새 글">N</span>' : ''}</td>
        <td class="board__date">${n.date}</td>
        <td class="board__views">${fmt(n.views)}</td>
      </tr>`;
  }

  function render() {
    const list = NOTICES.filter(match);
    const pinned = list.filter((n) => n.pinned);
    const normal = list.filter((n) => !n.pinned);
    const pages = Math.max(1, Math.ceil(normal.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    $('#noticeCount').textContent = list.length;

    const rows = [...pinned, ...normal.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE)];
    $('#noticeRows').innerHTML = rows.length
      ? rows.map(row).join('')
      : `<tr><td colspan="5" class="board__empty">‘${esc(state.q)}’에 대한 검색 결과가 없어요.</td></tr>`;
    $('#noticePager').innerHTML = pagerHTML(state.page, pages);

    const p = new URLSearchParams();
    if (state.q) { p.set('q', state.q); p.set('field', state.field); }
    if (state.page > 1) p.set('page', state.page);
    history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
  }

  $('#noticeSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = $('#searchWord').value.trim();
    state.field = $('#searchField').value;
    state.page = 1;
    render();
  });
  $('#noticePager').addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    state.page = Number(b.dataset.page);
    render();
    $('#board').scrollIntoView({ behavior: 'smooth' });
  });

  /* FAQ 미리보기 */
  const pick = ['deadline', 'keep', 'group', 'parking', 'allergy'];
  $('#faqPreview').innerHTML = pick.map((id, i) => faqItem(FAQS.find((f) => f.id === id), { open: i === 0 })).join('');
  accordion($('#faqPreview'));

  render();
})();
