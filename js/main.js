/* =========================================================
   노릇노릇 NOROOT — Home (index.html)
   히어로 슬라이드 · 인기 메뉴 탭 · 메인 팝업
   ========================================================= */
(function () {
  'use strict';

  const { $, $$, pad } = window.NR;

  /* ---------- Hero Slider ---------- */
  function initHero() {
    const hero = $('#hero');
    if (!hero) return;
    const slides = $$('.hero__slide', hero);
    const dotsWrap = $('#heroDots');
    const current = $('#heroCurrent');
    const total = $('#heroTotal');
    const DELAY = 5000;
    let index = 0;
    let timer = null;

    total.textContent = pad(slides.length);

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero__dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `${i + 1}번 슬라이드`);
      dot.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle('is-active', n === index));
      dots.forEach((d, n) => {
        d.classList.toggle('is-active', n === index);
        d.setAttribute('aria-selected', String(n === index));
      });
      current.textContent = pad(index + 1);
    }

    function restart() {
      clearInterval(timer);
      if (slides.length > 1) timer = setInterval(() => go(index + 1), DELAY);
    }

    go(0);
    restart();
  }

  /* ---------- 인기 메뉴 탭 (최대 4개 노출) ---------- */
  const MAX_ITEMS = 4;

  function filterProducts(filter) {
    $$('.tabs .tab').forEach((t) => {
      const on = t.dataset.filter === filter;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });

    let shown = 0;
    $$('#productGrid .product').forEach((p) => {
      const match = filter === 'all' ? p.hasAttribute('data-featured') : p.dataset.category === filter;
      const visible = match && shown < MAX_ITEMS;
      if (visible) shown++;
      p.hidden = !visible;
      if (visible) {
        p.style.animation = 'none';
        void p.offsetWidth;
        p.style.animation = '';
      }
    });
  }

  function initTabs() {
    $$('.tabs .tab').forEach((tab) => {
      tab.addEventListener('click', () => filterProducts(tab.dataset.filter));
    });
    filterProducts('all');
  }

  /* ---------- Main Popup ---------- */
  function initPopup() {
    const popup = $('#popup');
    if (!popup) return;

    const KEY = 'noroot_popup_hide_until';
    let hideUntil = 0;
    try { hideUntil = Number(localStorage.getItem(KEY) || 0); } catch (e) { /* noop */ }
    if (Date.now() < hideUntil) return;

    const track = $('#popupTrack');
    const slides = $$('.popup__slide', track);
    const dotsWrap = $('#popupDots');
    let index = 0;

    popup.classList.toggle('is-single', slides.length < 2);

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `${i + 1}번 이벤트`);
      b.addEventListener('click', () => go(i));
      dotsWrap.appendChild(b);
      return b;
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, n) => d.classList.toggle('is-active', n === index));
    }
    function open() {
      popup.hidden = false;
      document.body.classList.add('is-locked');
    }
    function close() {
      popup.hidden = true;
      document.body.classList.remove('is-locked');
    }

    $('#popupPrev').addEventListener('click', () => go(index - 1));
    $('#popupNext').addEventListener('click', () => go(index + 1));
    $$('[data-popup-close]', popup).forEach((el) => el.addEventListener('click', close));

    $('#popupToday').addEventListener('click', () => {
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      try { localStorage.setItem(KEY, String(midnight.getTime())); } catch (e) { /* noop */ }
      close();
    });

    document.addEventListener('keydown', (e) => {
      if (popup.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    go(0);
    open();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHero();
    initTabs();
    initPopup();
  });
})();
