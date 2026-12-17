/* LOLLAPA — 시공사례 분류 필터 (cases.html 전용)
   한 문서에 필터 그룹이 여러 개 있어도(미리보기의 언어별 세트) 각각 따로 동작한다. */
(function () {
  'use strict';

  var bars = document.querySelectorAll('[data-filters]');
  if (!bars.length) return;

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

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-btn');
      if (!btn) return;
      apply(btn.getAttribute('data-filter'));
    });

    /* 주소에 #facade 같은 해시가 있으면 해당 분류로 시작 */
    var hash = (location.hash || '').replace('#', '');
    var initial = buttons.some(function (b) { return b.getAttribute('data-filter') === hash; }) ? hash : 'all';
    apply(initial);
  });
})();
