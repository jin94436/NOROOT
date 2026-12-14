/* =========================================================
   13 회원가입 — 약관 동의 · 이메일 중복 확인 · 휴대폰 인증(시연) · 검증
   가입 정보는 브라우저(localStorage: noroot_users)에만 저장됩니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, $$, pad, auth, rules, setFieldState, formatPhone, codeVerifier, toast } = window.NR;

  if (auth.user()) { location.replace('mypage.html'); return; }

  const MSG = {
    name: '이름을 입력해 주세요',
    email: '이메일 형식을 확인해 주세요 (예: hello@noroot.kr)',
    emailTaken: '이미 가입된 이메일이에요. 로그인하거나 비밀번호 찾기를 이용해 주세요.',
    emailOk: '사용 가능한 이메일이에요.',
    emailCheck: '이메일 중복 확인을 해 주세요',
    pw: '영문, 숫자, 특수문자를 포함해 8~20자로 입력해 주세요',
    pwOk: '✓ 사용 가능한 비밀번호예요.',
    pw2: '비밀번호가 일치하지 않아요.',
    pw2Ok: '✓ 비밀번호가 일치해요.',
    phone: '휴대폰 번호를 정확히 입력해 주세요 (예: 010-1234-5678)',
    phoneVerify: '휴대폰 인증을 완료해 주세요',
    birth: '생년월일을 YYYY.MM.DD 형식으로 정확히 입력해 주세요',
  };

  /* ---------- 약관 동의 ---------- */
  const allEl = $('#agreeAll');
  const terms = $$('[data-term]');
  const required = terms.filter((t) => t.required);
  const steps = $$('#joinSteps li');

  function syncTerms() {
    const n = terms.filter((t) => t.checked).length;
    allEl.checked = n === terms.length;
    allEl.indeterminate = n > 0 && n < terms.length;
    const agreed = required.every((t) => t.checked);
    if (agreed) { $('#termsBox').classList.remove('is-error'); $('#termsError').textContent = ''; }
    steps[0].className = agreed ? 'is-done' : 'is-current';
    steps[1].className = agreed ? 'is-current' : '';
  }
  allEl.addEventListener('change', () => { terms.forEach((t) => { t.checked = allEl.checked; }); syncTerms(); });
  terms.forEach((t) => t.addEventListener('change', syncTerms));

  /* ---------- 이름 ---------- */
  const nameEl = $('#jName');
  const checkName = () => { const ok = rules.required(nameEl.value); setFieldState(nameEl, ok ? '' : MSG.name); return ok; };
  nameEl.addEventListener('blur', () => { if (nameEl.value) checkName(); });

  /* ---------- 이메일 + 중복 확인 ---------- */
  const emailEl = $('#jEmail');
  let checkedEmail = '';
  function checkEmailDup() {
    const v = emailEl.value.trim();
    if (!rules.email(v)) { setFieldState(emailEl, v ? MSG.email : '이메일을 입력해 주세요'); return false; }
    if (auth.findByEmail(v)) { setFieldState(emailEl, MSG.emailTaken); checkedEmail = ''; return false; }
    checkedEmail = v.toLowerCase();
    setFieldState(emailEl, MSG.emailOk, true);
    return true;
  }
  $('#checkEmail').addEventListener('click', checkEmailDup);
  emailEl.addEventListener('input', () => {
    if (checkedEmail && emailEl.value.trim().toLowerCase() !== checkedEmail) { checkedEmail = ''; setFieldState(emailEl, ''); }
    else if (emailEl.closest('.field').classList.contains('is-error')) setFieldState(emailEl, '');
  });
  emailEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkEmailDup(); } });

  /* ---------- 비밀번호 ---------- */
  const pwEl = $('#jPw');
  const pw2El = $('#jPw2');
  const checkPw = () => { const ok = rules.password(pwEl.value); setFieldState(pwEl, ok ? MSG.pwOk : MSG.pw, ok); return ok; };
  const checkPw2 = () => {
    const ok = Boolean(pw2El.value) && pw2El.value === pwEl.value;
    setFieldState(pw2El, ok ? MSG.pw2Ok : (pw2El.value ? MSG.pw2 : '비밀번호를 한 번 더 입력해 주세요'), ok);
    return ok;
  };
  pwEl.addEventListener('input', () => { if (pwEl.value.length >= 8 || pwEl.closest('.field').classList.contains('is-error')) checkPw(); if (pw2El.value) checkPw2(); });
  pwEl.addEventListener('blur', () => { if (pwEl.value) checkPw(); });
  pw2El.addEventListener('input', () => { if (pw2El.value.length >= pwEl.value.length || pw2El.closest('.field').classList.contains('is-error')) checkPw2(); });
  pw2El.addEventListener('blur', () => { if (pw2El.value) checkPw2(); });

  /* ---------- 휴대폰 인증 (시연: 번호를 토스트로 알려줌) ---------- */
  const phoneEl = $('#jPhone');
  const codeEl = $('#jCode');
  const sendBtn = $('#sendCode');
  const verifyBtn = $('#verifyCode');
  const verifier = codeVerifier($('#codeTimer'));
  let verifiedPhone = '';
  formatPhone(phoneEl);

  function resetVerify() {
    verifiedPhone = '';
    verifier.stop();
    $('#codeField').hidden = true;
    codeEl.value = '';
    codeEl.disabled = false;
    verifyBtn.disabled = false;
    sendBtn.disabled = false;
    sendBtn.textContent = '인증번호 받기';
    sendBtn.classList.remove('btn--muted');
    setFieldState(codeEl, '');
  }

  sendBtn.addEventListener('click', () => {
    if (!rules.phone(phoneEl.value)) { setFieldState(phoneEl, MSG.phone); phoneEl.focus(); return; }
    const code = verifier.send();
    $('#codeField').hidden = false;
    codeEl.value = '';
    setFieldState(phoneEl, '');
    setFieldState(codeEl, '인증번호를 문자로 보냈어요. 3분 안에 입력해 주세요.', true);
    sendBtn.textContent = '재전송';
    sendBtn.classList.add('btn--muted');
    codeEl.focus();
    toast(`[시연용] 인증번호는 ${code} 이에요`);
  });

  function verify() {
    if (verifier.expired()) { setFieldState(codeEl, '인증 시간이 지났어요. 재전송을 눌러 주세요.'); return; }
    if (!verifier.check(codeEl.value)) { setFieldState(codeEl, codeEl.value ? '인증번호가 일치하지 않아요. 다시 확인해 주세요.' : '인증번호 4자리를 입력해 주세요'); return; }
    verifiedPhone = phoneEl.value;
    verifier.stop();
    codeEl.disabled = true;
    verifyBtn.disabled = true;
    sendBtn.disabled = true;
    setFieldState(codeEl, '✓ 휴대폰 인증이 완료됐어요.', true);
  }
  verifyBtn.addEventListener('click', verify);
  codeEl.addEventListener('input', () => { codeEl.value = codeEl.value.replace(/\D/g, '').slice(0, 4); });
  codeEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } });
  phoneEl.addEventListener('input', () => {
    if (verifiedPhone || verifier.sent()) { if (phoneEl.value !== verifiedPhone) resetVerify(); }
    if (phoneEl.closest('.field').classList.contains('is-error')) setFieldState(phoneEl, '');
  });

  /* ---------- 생년월일 (선택) ---------- */
  const birthEl = $('#jBirth');
  birthEl.addEventListener('input', () => {
    const v = birthEl.value.replace(/\D/g, '').slice(0, 8);
    birthEl.value = [v.slice(0, 4), v.slice(4, 6), v.slice(6, 8)].filter(Boolean).join('.');
  });
  function checkBirth() {
    const v = birthEl.value.trim();
    if (!v) { setFieldState(birthEl, ''); return true; }
    const m = v.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
    let ok = false;
    if (m) {
      const d = new Date(+m[1], +m[2] - 1, +m[3]);
      ok = d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] && +m[1] >= 1900 && d <= new Date();
    }
    setFieldState(birthEl, ok ? '' : MSG.birth);
    return ok;
  }
  birthEl.addEventListener('blur', checkBirth);

  /* ---------- 가입하기 ---------- */
  $('#joinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const agreed = required.every((t) => t.checked);
    $('#termsBox').classList.toggle('is-error', !agreed);
    $('#termsError').textContent = agreed ? '' : '필수 약관에 동의해 주세요';

    const okName = checkName();
    const okEmail = Boolean(checkedEmail) && emailEl.value.trim().toLowerCase() === checkedEmail;
    if (!okEmail) {
      if (!rules.email(emailEl.value)) setFieldState(emailEl, emailEl.value ? MSG.email : '이메일을 입력해 주세요');
      else if (auth.findByEmail(emailEl.value)) setFieldState(emailEl, MSG.emailTaken);
      else setFieldState(emailEl, MSG.emailCheck);
    }
    const okPw = checkPw();
    const okPw2 = checkPw2();
    const okPhone = Boolean(verifiedPhone) && verifiedPhone === phoneEl.value;
    if (!okPhone) {
      if (!rules.phone(phoneEl.value)) setFieldState(phoneEl, phoneEl.value ? MSG.phone : '휴대폰 번호를 입력해 주세요');
      else setFieldState(phoneEl, MSG.phoneVerify);
    }
    const okBirth = checkBirth();

    if (!(agreed && okName && okEmail && okPw && okPw2 && okPhone && okBirth)) {
      const first = !agreed ? $('#agreeAll') : $('.join .field.is-error .input');
      if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      toast('입력하지 않았거나 잘못된 항목을 확인해 주세요', { type: 'error' });
      return;
    }

    const now = new Date();
    const user = {
      email: emailEl.value.trim(),
      password: pwEl.value,
      name: nameEl.value.trim(),
      phone: phoneEl.value,
      birth: birthEl.value.trim(),
      marketing: $('#agreeMarketing').checked,
      joined: `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`,
      point: 0,
      coupons: 1,
    };
    auth.saveUsers([...auth.users(), user]);
    auth.login(user);
    location.href = 'signup-complete.html';
  });

  syncTerms();
})();
