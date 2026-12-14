/* =========================================================
   07 상품 상세 — product.html?id=croissant
   썸네일 전환 · 수량 · 장바구니 토스트 · 상세 탭 · 함께 보면 좋은 메뉴
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, won, param, cart, toast, productCard } = window.NR;
  const { CATEGORIES, getProduct } = window.NR_DATA;

  const p = getProduct(param('id')) || getProduct('croissant');
  const catId = p.cats[0];
  const cat = CATEGORIES.find((c) => c.id === catId);
  document.title = `${p.name} | 노릇노릇 NOROOT`;

  /* ---------- 경로 ---------- */
  $('#crumbs').innerHTML = `
    <a href="../index.html">HOME</a><span>/</span>
    <a href="menu.html">메뉴</a><span>/</span>
    <a href="menu.html?cat=${catId}">${esc(cat ? cat.label : '')}</a><span>/</span>
    <strong aria-current="page">${esc(p.name)}</strong>`;

  /* ---------- 이미지 ---------- */
  const images = [p.img, p.img2].filter(Boolean);
  const imgTag = (src) => `<img class="cover" src="${src}" alt="${esc(p.name)}">`;
  $('#pdMainImg').innerHTML = images.length ? imgTag(images[0]) : '<div class="ph">IMAGE</div>';
  if (images.length > 1) {
    $('#pdThumbs').innerHTML = images.map((src, i) => `
      <button type="button" data-src="${src}"${i === 0 ? ' class="is-active"' : ''} aria-label="${i + 1}번째 이미지 보기">${imgTag(src)}</button>`).join('');
    $('#pdThumbs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-src]');
      if (!b) return;
      $$('button', $('#pdThumbs')).forEach((x) => x.classList.toggle('is-active', x === b));
      $('#pdMainImg').innerHTML = imgTag(b.dataset.src);
    });
  }

  /* ---------- 기본 정보 ---------- */
  $('#pdBadges').innerHTML = [p.badge, p.release].filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join('');
  $('#pdName').textContent = p.name;
  $('#pdDesc').textContent = p.longDesc || p.desc;
  $('#pdPrice').innerHTML = p.orig
    ? `<span class="rate">${p.rate}%</span>${won(p.price)}<del>${won(p.orig)}</del>`
    : won(p.price);
  const specRows = (rows) => rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#pdSpec').innerHTML = specRows([['중량', p.weight], ['보관', p.storage], ['원재료', p.ingredients], ['알레르기', p.allergy]]);
  $('#pdAllergy').innerHTML = specRows([['원재료', p.ingredients], ['알레르기', p.allergy], ['중량', p.weight]]);
  $('#pdStorage').textContent = `· 이 상품은 ${p.storage} 보관을 권장해요.`;

  /* ---------- 수량 ---------- */
  let qty = 1;
  const MAX = 99;
  function setQty(n) {
    qty = Math.min(MAX, Math.max(1, n));
    $('#qty').textContent = qty;
    $('#qtyTotal').textContent = won(p.price * qty);
    $('[data-step="-1"]').disabled = qty <= 1;
    $('[data-step="1"]').disabled = qty >= MAX;
  }
  $('#stepper').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (b) setQty(qty + Number(b.dataset.step));
  });
  setQty(1);

  /* ---------- 장바구니 · 예약 ---------- */
  $('#addCart').addEventListener('click', () => {
    cart.add(p.id, qty);
    toast('장바구니에 담았어요', { link: { href: 'cart.html', label: '바로 보기' } });
  });
  $('#reserveNow').href = `reservation.html?item=${p.id}&qty=${qty}`;
  $('#reserveNow').addEventListener('click', (e) => {
    e.currentTarget.href = `reservation.html?item=${p.id}&qty=${qty}`;
  });

  /* ---------- 상세 정보 ---------- */
  const d = p.detail || {
    title: p.name,
    text: `${p.desc}.\n노릇노릇은 매일 새벽 그날 판매할 만큼만 정성껏 굽습니다.`,
    points: [
      ['국산 밀 · 좋은 재료', '계약 농가의 국산 밀과 믿을 수 있는 재료만 사용해요.'],
      ['천연 발효종', '48시간 천천히 숙성해 속이 편안해요.'],
      [p.release, '가장 맛있는 상태로 만날 수 있는 시간이에요.'],
    ],
  };
  const detailImg = p.img2 || p.img;
  $('#pdDetail').innerHTML = `
    <div class="section-title section-title--center">
      <p class="eyebrow">DETAIL</p>
      <h2 class="title-40">${esc(d.title)}</h2>
      <p class="section-desc">${esc(d.text)}</p>
    </div>
    <div class="detail-content__img">${detailImg ? imgTag(detailImg) : '<div class="ph">DETAIL IMAGE</div>'}</div>
    <div class="points">
      ${d.points.map(([t, desc], i) => `
        <div class="point"><span>POINT 0${i + 1}</span><strong>${esc(t)}</strong><p>${esc(desc)}</p></div>`).join('')}
    </div>`;

  /* ---------- 리뷰 (샘플) ---------- */
  const REVIEWS = [
    ['★★★★★', '바삭하고 고소해요. 아침마다 사러 와요.', '2026.12.08'],
    ['★★★★★', '예약해 두고 받아가니 따끈따끈했어요.', '2026.12.03'],
    ['★★★★☆', '조금 일찍 품절돼서 아쉬웠지만 맛은 최고예요.', '2026.11.27'],
  ];
  $('#pdReviews').innerHTML = REVIEWS.map(([star, text, date]) => `
    <li class="review"><p class="review__star" aria-label="별점">${star}</p><p>${esc(text)}</p><span>${date}</span></li>`).join('');

  /* ---------- 탭 ---------- */
  const tabs = $$('.detail-tabs [data-tab]');
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => {
      const on = x === t;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-selected', String(on));
    });
    $$('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== t.dataset.tab; });
  }));

  /* ---------- 함께 보면 좋은 메뉴 ---------- */
  const preferred = ['pain-au-chocolat', 'salt-bread', 'anbutter', 'milk-bread', 'croissant', 'baguette'];
  const related = preferred.filter((id) => id !== p.id).slice(0, 4).map(getProduct);
  $('#related').innerHTML = related.map(productCard).join('');

  // 데이터에 없는 상품 주소로 들어온 경우 안내
  if (param('id') && !getProduct(param('id'))) {
    toast('상품을 찾을 수 없어 대표 상품을 보여드려요', { type: 'error' });
  }
})();
