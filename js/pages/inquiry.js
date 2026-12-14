/* =========================================================
   16 1:1 문의 — 입력 검증 · 파일 첨부 목록 · 내 문의 내역
   문의는 브라우저(localStorage: noroot_inquiries)에만 저장되는 데모입니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, esc, pad, store, auth, rules, setFieldState, toast } = window.NR;

  const KEY = 'noroot_inquiries';
  const MAX_FILES = 3;
  const MAX_SIZE = 10 * 1024 * 1024;
  const SAMPLE = [
    { date: '2026.12.13', title: '단체 주문 견적 문의', status: 'wait' },
    { date: '2026.12.12', title: '크리스마스 케이크 레터링 가능한가요?', status: 'done' },
  ];
  let files = [];

  /* ---------- 내 문의 내역 ---------- */
  function renderMine() {
    const list = [...store.get(KEY, []), ...SAMPLE].slice(0, 4);
    $('#myInquiries').innerHTML = list.map((q) => `
      <li>
        <div class="my-inquiries__top"><time>${q.date}</time><span class="pill pill--sm${q.status === 'done' ? '' : ' pill--muted'}">${q.status === 'done' ? '답변 완료' : '답변 대기'}</span></div>
        <p>${esc(q.title)}</p>
      </li>`).join('');
  }

  /* ---------- 회원 정보 미리 채우기 ---------- */
  const user = auth.user();
  if (user) {
    $('#qName').value = user.name || '';
    $('#qPhone').value = user.phone || '';
    $('#qEmail').value = user.email || '';
  }

  /* ---------- 검증 ---------- */
  const inputs = $$('[data-rule]');
  const check = (el) => {
    const ok = rules[el.dataset.rule](el.value);
    setFieldState(el, ok ? '' : el.dataset.msg);
    return ok;
  };
  inputs.forEach((el) => {
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-error')) check(el); });
  });
  $('#qPhone').addEventListener('input', (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = v.length > 7 ? `${v.slice(0, 3)}-${v.slice(3, v.length - 4)}-${v.slice(-4)}` : (v.length > 3 ? `${v.slice(0, 3)}-${v.slice(3)}` : v);
  });

  /* ---------- 파일 첨부 ---------- */
  const sizeText = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.ceil(n / 1024)}KB`);
  function renderFiles() {
    $('#fileList').innerHTML = files.map((f, i) => `
      <li><span>${esc(f.name)}</span><small>${sizeText(f.size)}</small><button type="button" data-remove="${i}" aria-label="${esc(f.name)} 삭제">✕</button></li>`).join('');
  }
  function addFiles(list) {
    Array.from(list).forEach((f) => {
      if (files.length >= MAX_FILES) { toast(`파일은 최대 ${MAX_FILES}개까지 첨부할 수 있어요`, { type: 'error' }); return; }
      if (f.size > MAX_SIZE) { toast(`${f.name} 파일이 10MB를 넘어요`, { type: 'error' }); return; }
      if (!/^image\//.test(f.type) && f.type !== 'application/pdf') { toast('이미지 또는 PDF 파일만 첨부할 수 있어요', { type: 'error' }); return; }
      files.push(f);
    });
    renderFiles();
  }
  $('#qFiles').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  const zone = $('#dropzone');
  ['dragenter', 'dragover'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => zone.addEventListener(t, () => zone.classList.remove('is-over')));
  zone.addEventListener('drop', (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });
  $('#fileList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    files.splice(Number(b.dataset.remove), 1);
    renderFiles();
  });

  /* ---------- 등록 ---------- */
  $('#inquiryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = inputs.filter((el) => !check(el));
    if (bad.length) {
      bad[0].focus();
      toast('입력 내용을 다시 확인해 주세요', { type: 'error' });
      return;
    }
    if (!$('#qAgree').checked) {
      toast('개인정보 수집 및 이용에 동의해 주세요', { type: 'error' });
      return;
    }
    const d = new Date();
    const list = store.get(KEY, []);
    list.unshift({ date: `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, title: $('#qTitle').value.trim(), type: $('#qType').value, status: 'wait' });
    store.set(KEY, list);
    e.target.reset();
    files = [];
    renderFiles();
    if (user) { $('#qName').value = user.name || ''; $('#qPhone').value = user.phone || ''; $('#qEmail').value = user.email || ''; }
    renderMine();
    toast('문의가 등록되었어요. 24시간 이내에 답변드릴게요');
  });

  renderMine();
})();
