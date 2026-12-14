/* =========================================================
   10 장바구니 · 27 빈 장바구니
   선택 · 수량 · 삭제 · 금액 계산 → 선택 상품 예약하기
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, won, cart, toast, confirm, productCard } = window.NR;
  const { getProduct } = window.NR_DATA;

  // 데이터에서 사라진 상품은 정리합니다.
  const items = () => cart.items().filter((i) => getProduct(i.id));
  const save = (list) => cart.save(list);

  function itemHTML(i) {
    const p = getProduct(i.id);
    const badge = p.cats.includes('season') ? '<span class="tag">시즌 한정</span>' : '';
    const price = p.orig ? `${won(p.price)} <del>${won(p.orig)}</del>` : won(p.price);
    return `
      <li class="cart-item" data-id="${p.id}">
        <label class="check">
          <input type="checkbox" data-check${i.checked ? ' checked' : ''}>
          <span class="check__box" aria-hidden="true"></span>
          <span class="sr-only">${esc(p.name)} 선택</span>
        </label>
        <a href="product.html?id=${p.id}" class="cart-item__img">${p.img ? `<img class="cover" src="${p.img}" alt="">` : ''}</a>
        <div class="cart-item__info">
          <a href="product.html?id=${p.id}" class="cart-item__name">${esc(p.name)}${badge}</a>
          <p class="cart-item__price">${price}</p>
        </div>
        <div class="stepper stepper--sm">
          <button type="button" data-step="-1" aria-label="수량 빼기"${i.qty <= 1 ? ' disabled' : ''}>−</button>
          <output>${i.qty}</output>
          <button type="button" data-step="1" aria-label="수량 더하기"${i.qty >= 99 ? ' disabled' : ''}>+</button>
        </div>
        <strong class="cart-item__sum">${won(p.price * i.qty)}</strong>
        <button type="button" class="cart-item__remove" data-remove aria-label="${esc(p.name)} 삭제">✕</button>
      </li>`;
  }

  function render() {
    const list = items();
    $('#cartFull').hidden = list.length === 0;
    $('#cartEmpty').hidden = list.length > 0;
    if (!list.length) {
      const best = ['croissant', 'salt-bread', 'milk-bread', 'basque-cheesecake'].map(getProduct);
      $('#popular').innerHTML = best.map(productCard).join('');
      return;
    }
    $('#cartItems').innerHTML = list.map(itemHTML).join('');

    const checked = list.filter((i) => i.checked);
    $('#checkAll').checked = checked.length === list.length;
    $('#checkAll').indeterminate = checked.length > 0 && checked.length < list.length;
    $('#checkAllLabel').textContent = `전체 선택 (${checked.length}/${list.length})`;

    const orig = checked.reduce((s, i) => { const p = getProduct(i.id); return s + (p.orig || p.price) * i.qty; }, 0);
    const pay = checked.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
    $('#sumOrig').textContent = won(orig);
    $('#sumDiscount').textContent = orig - pay ? `− ${won(orig - pay)}` : '0원';
    $('#sumPay').textContent = won(pay);
    $('#reserveChecked').disabled = checked.length === 0;
    $('#deleteChecked').disabled = checked.length === 0;
  }

  const update = (id, fn) => {
    const list = items();
    const hit = list.find((i) => i.id === id);
    if (hit) fn(hit, list);
    save(list);
    render();
  };

  $('#cartItems').addEventListener('change', (e) => {
    if (!e.target.matches('[data-check]')) return;
    const id = e.target.closest('[data-id]').dataset.id;
    update(id, (hit) => { hit.checked = e.target.checked; });
  });
  $('#cartItems').addEventListener('click', (e) => {
    const row = e.target.closest('[data-id]');
    if (!row) return;
    const step = e.target.closest('[data-step]');
    if (step) update(row.dataset.id, (hit) => { hit.qty = Math.min(99, Math.max(1, hit.qty + Number(step.dataset.step))); });
    if (e.target.closest('[data-remove]')) {
      const name = getProduct(row.dataset.id).name;
      save(items().filter((i) => i.id !== row.dataset.id));
      render();
      toast(`${name}을(를) 장바구니에서 뺐어요`);
    }
  });
  $('#checkAll').addEventListener('change', (e) => {
    save(items().map((i) => ({ ...i, checked: e.target.checked })));
    render();
  });
  $('#deleteChecked').addEventListener('click', async () => {
    const n = items().filter((i) => i.checked).length;
    if (!n) return;
    const ok = await confirm({ title: `선택한 상품 ${n}개를 삭제할까요?`, ok: '삭제', cancel: '닫기', danger: true });
    if (!ok) return;
    save(items().filter((i) => !i.checked));
    render();
  });
  $('#reserveChecked').addEventListener('click', () => {
    if (!items().some((i) => i.checked)) {
      toast('예약할 상품을 선택해 주세요', { type: 'error' });
      return;
    }
    location.href = 'reservation.html';
  });

  render();
})();
