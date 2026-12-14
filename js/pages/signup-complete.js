/* =========================================================
   24 가입 완료 — 가입한 회원 이름 표시
   ========================================================= */
(function () {
  'use strict';
  const { $, auth } = window.NR;
  const user = auth.user();
  if (user && user.name) $('#doneName').textContent = user.name;
})();
