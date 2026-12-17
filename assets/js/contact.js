/* LOLLAPA — 문의 폼 (정적 호스팅 · GitHub Pages용, contact.html 전용)
   - 서버(PHP)가 없으므로 제출 시 입력 내용을 정리해 메일 앱(mailto:)을 열고,
     '메일로 보내기' 링크 · '내용 복사' 버튼 · (한국어 페이지) 네이버 견적폼 안내를 보여 준다.
   - 미리보기(미니앱)에서는 data-mode="preview" 로 네트워크 없이 prompt: 링크로 연결
   화면 문구는 폼의 data-msg-* 속성에서 읽으므로 언어별로 그대로 동작한다. */
(function () {
  'use strict';

  var forms = document.querySelectorAll('[data-inquiry-form]');
  if (!forms.length) return;

  var FIELD_NAMES = ['name', 'contact', 'topic', 'message'];

  Array.prototype.forEach.call(forms, function (form) {
    var status = form.querySelector('[data-form-status]');
    var fallback = form.querySelector('[data-form-fallback]');
    var fallbackMsg = form.querySelector('[data-fallback-msg]');
    var mailLink = form.querySelector('[data-fallback-mail]');
    var copyBtn = form.querySelector('[data-fallback-copy]');
    var submitBtn = form.querySelector('[data-submit]');
    var mode = form.getAttribute('data-mode') || 'static';

    function attr(key) {
      var v = form.getAttribute('data-' + key);
      return v === null ? '' : v;
    }

    function valueOf(name) {
      var el = form.elements[name];
      if (!el) return '';
      return String(el.value || '').replace(/\s+$/, '');
    }

    function labelOf(name) {
      var el = form.elements[name];
      var label = el && el.getAttribute('data-label');
      return label || name;
    }

    function compose() {
      var out = [];
      for (var i = 0; i < FIELD_NAMES.length; i++) {
        out.push(labelOf(FIELD_NAMES[i]) + ': ' + valueOf(FIELD_NAMES[i]));
      }
      return out.join('\n');
    }

    function mailtoUrl() {
      var subject = attr('mail-subject') || 'LOLLAPA inquiry';
      var to = attr('mailto') || '';
      return 'mailto:' + to +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(compose());
    }

    function setStatus(text, kind) {
      if (!status) return;
      status.textContent = text || '';
      status.className = 'form-status' + (kind === 'ok' ? ' is-ok' : kind === 'error' ? ' is-error' : '');
    }

    function showFallback() {
      if (!fallback) return;
      if (fallbackMsg) fallbackMsg.textContent = attr('msg-fallback');
      if (mailLink) {
        mailLink.href = mailtoUrl();
        mailLink.textContent = attr('msg-mail-action') || mailLink.textContent;
      }
      fallback.hidden = false;
    }

    /* 정적 호스팅: 메일 앱을 바로 열고, 열리지 않을 경우를 대비해 링크·복사 버튼을 남긴다 */
    function openMailto(url) {
      try {
        var a = document.createElement('a');
        a.href = url;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (e) {
        try { window.location.href = url; } catch (e2) {}
      }
    }

    /* 미리보기(미니앱): 실제 전송 대신 요약 + prompt: 링크 */
    function submitPreview() {
      var text = compose();
      var prefix = attr('preview-prompt');
      if (!fallback) {
        setStatus(attr('msg-preview'), 'ok');
        return;
      }
      if (fallbackMsg) fallbackMsg.textContent = attr('msg-preview');
      if (mailLink) {
        mailLink.textContent = attr('preview-action') || mailLink.textContent;
        var promptText = (prefix ? prefix + ' ' : '') + text.replace(/\s*\n\s*/g, ' / ');
        /* 해시·물음표·앰퍼샌드·퍼센트는 prompt: 주소 해석을 깨뜨릴 수 있어 공백으로 바꾼다 */
        mailLink.setAttribute('href', 'prompt:' + promptText.replace(/[#?&%]/g, ' '));
      }
      fallback.hidden = false;
      setStatus(attr('msg-preview-status') || '', 'ok');
    }

    function legacyCopy(text) {
      var ok = false;
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {
        ok = false;
      }
      return ok;
    }

    function copyInquiry() {
      var text = compose();
      var settle = function (ok) {
        setStatus(ok ? attr('msg-copied') : attr('msg-copyfail'), ok ? 'ok' : 'error');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { settle(true); }, function () { settle(legacyCopy(text)); });
      } else {
        settle(legacyCopy(text));
      }
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function (e) {
        e.preventDefault();
        copyInquiry();
      });
    }

    function submitStatic() {
      var url = mailtoUrl();
      showFallback();
      setStatus(attr('msg-mail-opening') || '', '');
      openMailto(url);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        if (typeof form.reportValidity === 'function') form.reportValidity();
        setStatus(attr('msg-invalid'), 'error');
        return;
      }

      /* 허니팟(website)이 채워졌으면 조용히 넘어간다 */
      if (valueOf('website')) {
        setStatus(attr('msg-success'), 'ok');
        return;
      }

      if (mode === 'preview') {
        submitPreview();
        return;
      }

      submitStatic();
    });
  });
})();
