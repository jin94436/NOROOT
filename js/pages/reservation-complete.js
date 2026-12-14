/* =========================================================
   08 예약 완료 — reservation-complete.html?no=NR-...
   저장된 예약을 찾아 보여줍니다. 없으면 디자인의 예시 내역을 보여줍니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, esc, won, param, rsv } = window.NR;
  const { getProduct } = window.NR_DATA;

  const r = rsv.find(param('no')) || rsv.sample();
  $('#cNo').textContent = r.no;
  $('#cStore').textContent = rsv.storeName(r.store);
  $('#cDate').textContent = rsv.fmtFull(r);
  $('#cName').textContent = `${r.name} · ${rsv.maskPhone(r.phone)}`;
  $('#cItems').innerHTML = r.items.map((i) => {
    const p = getProduct(i.id);
    return `
      <li>
        <div class="rsv-item__img rsv-item__img--sm">${p.img ? `<img class="cover" src="${p.img}" alt="">` : ''}</div>
        <div class="rsv-item__text"><strong>${esc(p.name)}</strong><span>${i.qty}개</span></div>
        <b>${won(p.price * i.qty)}</b>
      </li>`;
  }).join('');
  $('#cTotal').textContent = won(r.total);
  $('#cLookup').href = `order-lookup.html?no=${encodeURIComponent(r.no)}`;
})();
