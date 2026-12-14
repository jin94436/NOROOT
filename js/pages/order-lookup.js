/* =========================================================
   11 주문조회 · 31 예약 취소 모달
   - 비회원: 주문자명 + 예약 번호 + 휴대폰 번호가 모두 맞아야 조회됩니다.
   - 회원: 로그인한 회원의 연락처로 저장된 예약을 보여줍니다.
   - 디자인 예시(김○○ / NR-20261224-0153 / 010-0000-0000)로도 조회해 볼 수 있어요.
   ========================================================= */
(function () {
  'use strict';
  const { $, esc, won, pad, param, auth, rsv, toast, confirm, setFieldState } = window.NR;
  const { getProduct } = window.NR_DATA;

  const digits = (s) => String(s || '').replace(/\D/g, '');
  const STEPS = ['예약 접수', '예약 확정', '상품 준비중', '픽업 완료'];
  const stamp = (t) => { const d = new Date(t); return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };

  // 모든 예약 (+ 저장된 예약이 없을 때 쓸 디자인 예시)
  const sampleStore = () => {
    const s = rsv.sample();
    const saved = rsv.all().find((r) => r.no === s.no);
    return saved || { ...s, createdAt: new Date(2026, 11, 14, 19, 30).getTime() };
  };
  const all = () => {
    const list = rsv.all();
    return list.some((r) => r.no === rsv.sample().no) ? list : [...list, sampleStore()];
  };

  // 진행 단계: 픽업일이 지났으면 완료, 당일이면 준비중
  function stage(r) {
    if (r.status === 'canceled') return -1;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = rsv.toDate(r);
    if (day < today) return 3;
    if (day.getTime() === today.getTime()) return 2;
    return 1;
  }
  // 취소 가능: 픽업 1일 전 18:00까지
  function cancelable(r) {
    const limit = rsv.toDate(r);
    limit.setDate(limit.getDate() - 1);
    limit.setHours(18, 0, 0, 0);
    return r.status !== 'canceled' && Date.now() <= limit.getTime();
  }

  function resultHTML(r) {
    const st = stage(r);
    const first = getProduct(r.items[0].id);
    const more = r.items.length > 1 ? ` 외 ${r.items.length - 1}개 상품` : '';
    const d = rsv.toDate(r);
    const times = [
      r.createdAt ? stamp(r.createdAt) : '',
      r.createdAt ? stamp(r.createdAt + 12 * 60 * 1000) : '',
      `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${st >= 2 ? '' : '예정'}`.trim(),
      '',
    ];
    const progress = st < 0
      ? '<p class="result__canceled">취소된 예약이에요. 같은 시간대로 다시 받으시려면 새로 예약해 주세요.</p>'
      : `<ol class="progress">${STEPS.map((label, i) => `
          <li class="${i <= st ? 'is-done' : ''}">
            <span class="progress__dot">${i <= st ? '✓' : i + 1}</span>
            <b>${label}</b>${times[i] ? `<small>${times[i]}</small>` : ''}
          </li>`).join('')}</ol>`;
    const statusLabel = st < 0 ? '예약 취소' : ['', '예약 확정', '상품 준비중', '픽업 완료'][st];

    return `
      <article class="result" data-no="${esc(r.no)}">
        <header class="result__head">
          <div><p class="result__eyebrow">조회 결과</p><h2>${esc(r.no)}</h2></div>
          <span class="pill pill--lg${st < 0 ? ' pill--muted' : ''}">${statusLabel}</span>
        </header>
        ${progress}
        <div class="result__info">
          <div class="result__thumbs">${r.items.slice(0, 4).map((i) => { const p = getProduct(i.id); return `<span>${p.img ? `<img class="cover" src="${p.img}" alt="">` : ''}</span>`; }).join('')}</div>
          <div class="result__text">
            <strong>${esc(first.name)}${more}</strong>
            <p>${esc(rsv.storeName(r.store))} · ${rsv.fmtFull(r)} 픽업</p>
          </div>
          <b class="result__total">${won(r.total)}</b>
        </div>
        ${st === 1 ? `
        <div class="btn-group">
          <a href="reservation.html?store=${r.store}" class="btn btn--outline" data-change>예약 변경</a>
          <button type="button" class="btn btn--outline-danger" data-cancel>예약 취소</button>
        </div>` : ''}
      </article>`;
  }

  function show(list) {
    $('#lookupResult').innerHTML = list.map(resultHTML).join('');
    if (list.length) $('#lookupResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 탭 ---------- */
  function setTab(member) {
    $('#tabMember').classList.toggle('is-active', member);
    $('#tabGuest').classList.toggle('is-active', !member);
    $('#tabMember').setAttribute('aria-selected', String(member));
    $('#tabGuest').setAttribute('aria-selected', String(!member));
    $('#panelMember').hidden = !member;
    $('#panelGuest').hidden = member;
    $('#lookupResult').innerHTML = '';
    if (member) renderMember();
  }
  $('#tabMember').addEventListener('click', () => setTab(true));
  $('#tabGuest').addEventListener('click', () => setTab(false));

  function renderMember() {
    const user = auth.user();
    if (!user) {
      $('#panelMember').innerHTML = `
        <p class="lookup__login">로그인하면 회원님의 예약 내역을 한 번에 볼 수 있어요.</p>
        <a href="login.html?next=order-lookup.html" class="btn btn--primary btn--block">로그인하기</a>
        <p class="lookup__hint">아직 회원이 아니신가요? <a href="signup.html">회원가입</a></p>`;
      return;
    }
    const mine = rsv.all().filter((r) => digits(r.phone) === digits(user.phone));
    $('#panelMember').innerHTML = `<p class="lookup__login"><b>${esc(user.name)}</b>님의 예약 ${mine.length}건</p>`;
    if (mine.length) show(mine);
    else $('#lookupResult').innerHTML = '<div class="empty empty--sm"><p class="empty__title">아직 예약 내역이 없어요</p><div class="btn-group"><a href="reservation.html" class="btn btn--primary">예약 주문하기</a></div></div>';
  }

  /* ---------- 비회원 조회 ---------- */
  const fields = { name: $('#lName'), no: $('#lNo'), phone: $('#lPhone') };
  fields.phone.addEventListener('input', (e) => {
    const v = digits(e.target.value).slice(0, 11);
    e.target.value = v.length > 7 ? `${v.slice(0, 3)}-${v.slice(3, v.length - 4)}-${v.slice(-4)}` : (v.length > 3 ? `${v.slice(0, 3)}-${v.slice(3)}` : v);
  });
  fields.no.addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase(); });

  $('#panelGuest').addEventListener('submit', (e) => {
    e.preventDefault();
    const empty = Object.entries({ name: '주문자명을 입력해 주세요', no: '예약 번호를 입력해 주세요', phone: '휴대폰 번호를 입력해 주세요' })
      .filter(([k, msg]) => { const bad = !fields[k].value.trim(); setFieldState(fields[k], bad ? msg : ''); return bad; });
    if (empty.length) { fields[empty[0][0]].focus(); return; }

    const hit = all().find((r) => r.no === fields.no.value.trim().toUpperCase()
      && r.name === fields.name.value.trim()
      && digits(r.phone) === digits(fields.phone.value));
    if (!hit) {
      $('#lookupResult').innerHTML = '';
      toast('일치하는 예약을 찾지 못했어요. 입력 내용을 확인해 주세요', { type: 'error' });
      return;
    }
    show([hit]);
  });

  /* ---------- 예약 취소 ---------- */
  $('#lookupResult').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cancel]');
    if (!btn) return;
    const no = btn.closest('[data-no]').dataset.no;
    const r = all().find((x) => x.no === no);
    if (!cancelable(r)) {
      toast('픽업 1일 전 18:00가 지나 온라인 취소가 어려워요. 매장으로 연락해 주세요', { type: 'error' });
      return;
    }
    const ok = await confirm({
      title: '예약을 취소할까요?',
      body: '취소한 예약은 되돌릴 수 없어요.\n같은 시간대로 다시 예약하려면 새로 신청해 주세요.',
      ok: '예약 취소',
      cancel: '닫기',
      danger: true,
    });
    if (!ok) return;
    const list = rsv.all();
    const saved = list.find((x) => x.no === no);
    if (saved) saved.status = 'canceled';
    else list.push({ ...r, status: 'canceled' });
    rsv.save(list);
    const updated = rsv.all().find((x) => x.no === no);
    btn.closest('.result').outerHTML = resultHTML(updated);
    toast('예약이 취소되었어요');
  });

  /* ---------- 시작 ---------- */
  // 예약 완료 화면에서 넘어온 경우 바로 조회합니다.
  const fromNo = param('no') && all().find((r) => r.no === param('no').trim().toUpperCase());
  if (fromNo) {
    fields.name.value = fromNo.name;
    fields.no.value = fromNo.no;
    fields.phone.value = fromNo.phone;
    show([fromNo]);
  } else if (param('no')) {
    fields.no.value = param('no');
  }
  if (auth.user() && !param('no')) setTab(true);
})();
