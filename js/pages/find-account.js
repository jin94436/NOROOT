/* =========================================================
   25 아이디 찾기 · 26 비밀번호 찾기 (body[data-find="id" | "password"])
   인증번호는 시연용으로 토스트에 표시됩니다. 회원 정보는 localStorage 기준.
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, param, auth, rules, setFieldState, formatPhone, codeVerifier, toast } = window.NR;

  const isId = document.body.dataset.find === 'id';
  const form = $('#findForm');
  const nameEl = $('#fName');
  const emailEl = $('#fEmail'); // 비밀번호 찾기에만 있음
  const phoneEl = $('#fPhone');
  const mailEl = $('#fMail');
  const codeEl = $('#fCode');
  const errEl = $('#findError');
  const verifier = codeVerifier($('#codeTimer'));
  formatPhone(phoneEl);

  const method = () => $('input[name="method"]:checked').value;
  const contactEl = () => (method() === 'phone' ? phoneEl : mailEl);
  const digits = (s) => String(s || '').replace(/\D/g, '');

  /* ---------- 인증 방법 전환 ---------- */
  function resetCode() {
    verifier.stop();
    $('#codeField').hidden = true;
    codeEl.value = '';
    setFieldState(codeEl, '');
    $$('[data-send]').forEach((b) => { b.textContent = '인증번호 받기'; b.classList.remove('btn--muted'); });
  }
  $$('input[name="method"]').forEach((r) => r.addEventListener('change', () => {
    $$('[data-method]').forEach((f) => { f.hidden = f.dataset.method !== method(); });
    errEl.textContent = '';
    resetCode();
  }));

  // 비밀번호 찾기: 이메일 인증은 아이디(이메일)로 보냅니다
  if (emailEl) emailEl.addEventListener('input', () => { mailEl.value = emailEl.value.trim(); });

  /* ---------- 인증번호 받기 ---------- */
  function validContact() {
    const el = contactEl();
    const ok = method() === 'phone' ? rules.phone(el.value) : rules.email(el.value);
    const label = method() === 'phone' ? '휴대폰 번호를 정확히 입력해 주세요' : '이메일을 정확히 입력해 주세요';
    setFieldState(el, ok ? '' : label);
    return ok;
  }
  $$('[data-send]').forEach((btn) => btn.addEventListener('click', () => {
    if (!validContact()) { contactEl().focus(); return; }
    const code = verifier.send();
    $('#codeField').hidden = false;
    codeEl.value = '';
    const via = method() === 'phone' ? '문자로' : '메일로';
    setFieldState(codeEl, `인증번호를 ${via} 보냈어요. 3분 안에 입력해 주세요.`, true);
    btn.textContent = '재전송';
    btn.classList.add('btn--muted');
    codeEl.focus();
    toast(`[시연용] 인증번호는 ${code} 이에요`);
  }));
  codeEl.addEventListener('input', () => { codeEl.value = codeEl.value.replace(/\D/g, '').slice(0, 4); });
  [nameEl, emailEl, phoneEl, mailEl].filter(Boolean).forEach((el) => el.addEventListener('input', () => {
    errEl.textContent = '';
    if (el.closest('.field').classList.contains('is-error')) setFieldState(el, '');
  }));

  /* ---------- 회원 찾기 ---------- */
  function findUser() {
    const name = nameEl.value.trim();
    return auth.users().find((u) => {
      if (u.name !== name) return false;
      if (emailEl && u.email.toLowerCase() !== emailEl.value.trim().toLowerCase()) return false;
      return method() === 'phone'
        ? digits(u.phone) === digits(phoneEl.value)
        : u.email.toLowerCase() === mailEl.value.trim().toLowerCase();
    });
  }
  const maskEmail = (email) => {
    const [local, domain] = email.split('@');
    const keep = local.length > 3 ? 3 : 1;
    return `${local.slice(0, keep)}***@${domain}`;
  };

  let found = null;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.textContent = '';
    let ok = true;
    if (emailEl && !rules.email(emailEl.value)) { setFieldState(emailEl, emailEl.value ? '이메일 형식을 확인해 주세요' : '아이디(이메일)를 입력해 주세요'); ok = false; }
    if (!rules.required(nameEl.value)) { setFieldState(nameEl, '이름을 입력해 주세요'); ok = false; }
    if (!validContact()) ok = false;
    if (ok && !verifier.sent()) { errEl.textContent = '인증번호 받기를 눌러 인증을 진행해 주세요'; ok = false; }
    else if (ok && verifier.expired()) { setFieldState(codeEl, '인증 시간이 지났어요. 재전송을 눌러 주세요.'); ok = false; }
    else if (ok && !verifier.check(codeEl.value)) { setFieldState(codeEl, codeEl.value ? '인증번호가 일치하지 않아요. 다시 확인해 주세요.' : '인증번호 4자리를 입력해 주세요'); ok = false; }
    if (!ok) { const el = $('.field.is-error .input', form); if (el) el.focus(); return; }

    found = findUser();
    if (!found) {
      errEl.textContent = '입력하신 정보와 일치하는 회원이 없어요. 가입할 때 입력한 정보를 확인해 주세요.';
      return;
    }
    verifier.stop();
    setFieldState(codeEl, '✓ 인증이 완료됐어요.', true);

    if (isId) {
      $('#resultId').textContent = maskEmail(found.email);
      $('#resultMeta').textContent = `가입일 ${found.joined || '-'} · ${method() === 'phone' ? '휴대폰' : '이메일'} 인증으로 확인됨`;
      $('#toLogin').href = `login.html?email=${encodeURIComponent(found.email)}`;
      $('#findResult').hidden = false;
      $('#findResult').scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else {
      $('#resetForm').hidden = false;
      $('#newPw').focus();
      $('#resetForm').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  /* ---------- 새 비밀번호 설정 ---------- */
  const resetForm = $('#resetForm');
  if (resetForm) {
    const pw = $('#newPw');
    const pw2 = $('#newPw2');
    const checkPw = () => { const v = rules.password(pw.value); setFieldState(pw, v ? '✓ 사용 가능한 비밀번호예요.' : '영문, 숫자, 특수문자를 포함해 8~20자로 입력해 주세요', v); return v; };
    const checkPw2 = () => {
      const v = Boolean(pw2.value) && pw2.value === pw.value;
      setFieldState(pw2, v ? '✓ 비밀번호가 일치해요.' : (pw2.value ? '비밀번호가 일치하지 않아요.' : '비밀번호를 한 번 더 입력해 주세요'), v);
      return v;
    };
    pw.addEventListener('input', () => { if (pw.value.length >= 8) checkPw(); if (pw2.value) checkPw2(); });
    pw.addEventListener('blur', () => { if (pw.value) checkPw(); });
    pw2.addEventListener('input', () => { if (pw2.value.length >= pw.value.length) checkPw2(); });
    pw2.addEventListener('blur', () => { if (pw2.value) checkPw2(); });

    resetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const a = checkPw();
      const b = checkPw2();
      if (!(a && b) || !found) { (a ? pw2 : pw).focus(); return; }
      if (found.password === pw.value) { setFieldState(pw, '이전과 다른 비밀번호를 입력해 주세요'); pw.focus(); return; }
      auth.update(found.email, { password: pw.value });
      toast('비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요');
      setTimeout(() => { location.href = `login.html?email=${encodeURIComponent(found.email)}`; }, 900);
    });
  }

  // 아이디 찾기 → 비밀번호 찾기로 넘어갈 때 찾은 이메일을 이어서 채움
  const toPw = $('#toPassword');
  if (toPw) toPw.addEventListener('click', () => { toPw.href = `find-password.html?email=${encodeURIComponent(found ? found.email : '')}`; });
  if (emailEl && param('email')) { emailEl.value = param('email'); mailEl.value = emailEl.value; }
})();
