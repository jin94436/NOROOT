/* =========================================================
   14 이벤트 — 진행 상태 필터 · 페이지
   진행중/종료는 오늘 날짜와 이벤트 종료일을 비교해 자동으로 정해집니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, pagerHTML } = window.NR;
  const { EVENTS } = window.NR_DATA;

  const PER_PAGE = 6;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isOn = (ev) => toDate(ev.end) >= today && toDate(ev.start) <= today;
  const period = (ev) => `${ev.start.replace(/-/g, '.')} – ${ev.end.slice(5).replace('-', '.')}`;
  const state = { filter: 'all', page: 1 };

  function card(ev) {
    const on = isOn(ev);
    const inner = `
      <div class="event-card__img"><img class="cover" src="${ev.img}" alt="" loading="lazy"></div>
      <span class="pill${on ? '' : ' pill--muted'}">${on ? '진행중' : '종료'}</span>
      <h3 class="event-card__title">${esc(ev.title)}</h3>
      <p class="event-card__date">${period(ev)}</p>`;
    return on && ev.link
      ? `<a href="${ev.link}" class="event-card">${inner}</a>`
      : `<article class="event-card${on ? '' : ' is-ended'}">${inner}</article>`;
  }

  function render() {
    const list = EVENTS
      .filter((ev) => state.filter === 'all' || (state.filter === 'on') === isOn(ev))
      .sort((a, b) => Number(isOn(b)) - Number(isOn(a)));
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    $('#eventCount').textContent = list.length;
    $('#eventGrid').innerHTML = list.length
      ? list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE).map(card).join('')
      : '<p class="board__empty">해당하는 이벤트가 없어요.</p>';
    $('#eventPager').innerHTML = pagerHTML(state.page, pages);
    $$('[data-filter]').forEach((b) => {
      const active = b.dataset.filter === state.filter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }

  $('#eventFilter').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    state.filter = b.dataset.filter;
    state.page = 1;
    render();
  });
  $('#eventPager').addEventListener('click', (e) => {
    const b = e.target.closest('[data-page]');
    if (!b || b.disabled) return;
    state.page = Number(b.dataset.page);
    render();
    $('#events').scrollIntoView({ behavior: 'smooth' });
  });

  render();
})();
