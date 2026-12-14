/* =========================================================
   20 이용약관 · 21 개인정보처리방침 — 이전 버전 선택
   이전 버전 전문이 아직 없어 안내 문구만 보여줍니다. (전문이 생기면 이 부분을 교체하세요)
   ========================================================= */
(function () {
  'use strict';
  const { $ } = window.NR;
  const select = $('#version');
  const notice = $('#versionNotice');

  select.addEventListener('change', () => {
    const prev = select.value === 'prev';
    notice.hidden = !prev;
    notice.innerHTML = prev
      ? '2025년 3월 1일 시행 버전의 전문은 준비 중이에요. 아래는 현재 적용 중인 내용이에요. <button type="button" id="toCurrent">현재 버전으로</button>'
      : '';
  });
  notice.addEventListener('click', (e) => {
    if (e.target.id !== 'toCurrent') return;
    select.value = 'current';
    select.dispatchEvent(new Event('change'));
  });
})();
