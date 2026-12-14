/* =========================================================
   12 로그인 — 시연용 로그인 (localStorage 회원 목록과 비교)
   ?next=page.html 로 들어오면 로그인 후 그 페이지로 돌아갑니다.
   ========================================================= */
(function () {
  'use strict';
  const { $, param, auth, rules, setFieldState, toast } = window.NR;

  // 사이트 안의 페이지로만 이동 (외부 주소로 튕겨 나가지 않도록)
  const safeNext = (v) => (v && /^[a-z0-9-]+\.html([?#][^\s]*)?$/i.test(v) ? v : '');
  const next = safeNext(param('next'));
  const go = () => { location.href = next || '../index.html'; };

  // 이미 로그인한 상태
  if (auth.user()) {
    location.replace(next || 'mypage.html');
    return;
  }

  const emailEl = $('#email');
  const pwEl = $('#password');
  const errEl = $('#loginError');
  if (param('email')) emailEl.value = param('email');

  emailEl.addEventListener('blur', () => {
    if (emailEl.value) setFieldState(emailEl, rules.email(emailEl.value) ? '' : '이메일 형식을 확인해 주세요');
  });
  [emailEl, pwEl].forEach((el) => el.addEventListener('input', () => {
    errEl.textContent = '';
    if (el.closest('.field').classList.contains('is-error')) setFieldState(el, '');
  }));

  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.textContent = '';
    let ok = true;
    if (!rules.email(emailEl.value)) { setFieldState(emailEl, emailEl.value ? '이메일 형식을 확인해 주세요' : '이메일을 입력해 주세요'); ok = false; }
    if (!pwEl.value) { setFieldState(pwEl, '비밀번호를 입력해 주세요'); ok = false; }
    if (!ok) { $('.field.is-error .input').focus(); return; }

    const user = auth.findByEmail(emailEl.value);
    if (!user || user.password !== pwEl.value) {
      errEl.textContent = '이메일 또는 비밀번호가 일치하지 않아요. 다시 확인해 주세요.';
      pwEl.value = '';
      pwEl.focus();
      return;
    }
    auth.login(user, $('#keep').checked);
    toast(`${user.name}님, 반가워요!`);
    setTimeout(go, 500);
  });

  document.querySelectorAll('[data-social]').forEach((btn) => {
    btn.addEventListener('click', () => toast(`${btn.dataset.social} 간편 로그인은 준비 중이에요`));
  });
})();
