/* =========================================================
   09 공지 상세 — notice-view.html?id=24
   ========================================================= */
(function () {
  'use strict';
  const { $, esc, param } = window.NR;
  const { NOTICES, getNotice } = window.NR_DATA;

  const n = getNotice(param('id')) || NOTICES[0];
  document.title = `${n.title} | 공지사항 | 노릇노릇 NOROOT`;

  $('#aCat').textContent = n.cat;
  $('#aTitle').textContent = n.title;
  $('#aDate').textContent = n.date;
  $('#aDate').setAttribute('datetime', n.date.replace(/\./g, '-'));
  $('#aViews').textContent = `조회 ${Number(n.views).toLocaleString('ko-KR')}`;

  // 본문: 문자열은 문단, 객체는 표
  const para = (text) => `<p>${esc(text).replace(/\n/g, '<br>')}</p>`;
  const table = (t) => `
    <h3 class="article__sub">${esc(t.title)}</h3>
    <table class="hours">
      <thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${t.rows.map(([a, b, c, tone]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td${tone ? ` class="is-${tone}"` : ''}>${esc(c)}</td></tr>`).join('')}</tbody>
    </table>`;

  const body = n.body || [
    `안녕하세요, 노릇노릇입니다.\n${n.title} 소식을 전해 드립니다.`,
    '자세한 내용은 매장 또는 고객센터(000-0000-0000)로 문의해 주세요.\n늘 노릇노릇을 찾아주셔서 감사합니다.',
  ];
  let html = '';
  body.forEach((b, i) => {
    html += typeof b === 'string' ? para(b) : table(b);
    if (i === 0 && n.img) html += `<div class="article__img"><img class="cover" src="${n.img}" alt=""></div>`;
  });
  if (n.link) html += `<p><a href="${n.link}" class="btn btn--primary">자세히 보기</a></p>`;
  $('#aBody').innerHTML = html;

  // 이전 글(더 오래된 글) · 다음 글(더 최근 글)
  const idx = NOTICES.indexOf(n);
  const navRow = (item, dir) => (item ? `
    <a href="notice-view.html?id=${item.id}" class="prev-next__row">
      <span class="prev-next__label"><i aria-hidden="true">${dir === 'prev' ? '▲' : '▼'}</i>${dir === 'prev' ? '이전 글' : '다음 글'}</span>
      <span class="prev-next__title">${esc(item.title)}</span>
      <time>${item.date}</time>
    </a>` : '');
  $('#aNav').innerHTML = navRow(NOTICES[idx + 1], 'prev') + navRow(NOTICES[idx - 1], 'next');
})();
