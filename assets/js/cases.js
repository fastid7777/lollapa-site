/* LOLLAPA — 시공사례 분류 필터 (cases.html 전용)
   한 문서에 필터 그룹이 여러 개 있어도(미리보기의 언어별 세트) 각각 따로 동작한다.
   주소의 해시가 분류(#facade)이면 그 분류로 시작하고,
   사례 카드 id(#case-buam)이면 그 카드가 보이는 분류로 맞춘 뒤 카드 위치로 부드럽게 스크롤한다. */
(function () {
  'use strict';

  var bars = document.querySelectorAll('[data-filters]');
  if (!bars.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Array.prototype.forEach.call(bars, function (bar) {
    var scope = bar.parentNode;
    var list = scope ? scope.querySelector('[data-case-list]') : null;
    if (!list) return;

    var buttons = Array.prototype.slice.call(bar.querySelectorAll('.filter-btn'));
    var items = Array.prototype.slice.call(list.querySelectorAll('.case-item'));
    var empty = scope.querySelector('[data-empty]');

    /* 각 항목의 분류를 읽어 버튼 라벨 옆 건수를 채운다 */
    var counts = { all: items.length };
    items.forEach(function (item) {
      var cats = (item.getAttribute('data-cat') || '').split(/\s+/).filter(Boolean);
      cats.forEach(function (c) { counts[c] = (counts[c] || 0) + 1; });
    });
    buttons.forEach(function (btn) {
      var key = btn.getAttribute('data-filter');
      var slot = btn.querySelector('.count');
      if (slot && typeof counts[key] === 'number') slot.textContent = counts[key];
    });

    function apply(key) {
      var shown = 0;
      items.forEach(function (item) {
        var cats = (item.getAttribute('data-cat') || '').split(/\s+/);
        var match = key === 'all' || cats.indexOf(key) !== -1;
        item.hidden = !match;
        if (match) shown++;
      });
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === key ? 'true' : 'false');
      });
      if (empty) empty.hidden = shown !== 0;
      list.setAttribute('data-active', key);
    }

    function findItem(id) {
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) return items[i];
      }
      return null;
    }

    /* 카드 하나로 들어왔을 때: 그 카드의 분류를 켜고 카드 위치로 스크롤 */
    function showItem(item) {
      var cats = (item.getAttribute('data-cat') || '').split(/\s+/).filter(Boolean);
      apply(cats[0] || 'all');
      window.requestAnimationFrame(function () {
        item.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }

    function readHash() {
      var raw = (location.hash || '').replace(/^#/, '');
      if (!raw) return '';
      try { return decodeURIComponent(raw); } catch (e) { return raw; }
    }

    function syncFromHash() {
      var hash = readHash();
      if (!hash) { apply('all'); return; }
      var isFilter = buttons.some(function (b) { return b.getAttribute('data-filter') === hash; });
      if (isFilter) { apply(hash); return; }
      var item = findItem(hash);
      if (item) { showItem(item); return; }
      apply('all');
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      apply(btn.getAttribute('data-filter'));
      /* 필터 버튼을 누르면 이전 카드 해시는 주소에서 지운다 */
      if (location.hash && window.history && history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });

    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
  });
})();
