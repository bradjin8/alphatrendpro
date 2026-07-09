/* ============================================================
   AlphaTrend — Contact / Signup form handling
   Submissions are emailed to contact@alphatrendpro.com via
   api/send.php (native POST — required for Bluehost mod_security).
   ============================================================ */
(function () {
  'use strict';

  var TARGET_EMAIL = 'contact@alphatrendpro.com';
  var ENDPOINT = './api/send.php';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Bluehost mod_security blocks POST until this cookie is present.
  // fetch() cannot run the 409 challenge script, so we set it on load.
  primeHostCookie();

  if (location.search.indexOf('sent=1') !== -1) {
    document.querySelectorAll('[data-lead-form]').forEach(function (form) {
      var status = form.querySelector('[data-form-status]');
      setStatus(status, '✓ Connection initialized. A specialist will reach out shortly.', 'ok');
    });
    if (history.replaceState) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
  } else if (location.search.indexOf('error=') !== -1) {
    document.querySelectorAll('[data-lead-form]').forEach(function (form) {
      var status = form.querySelector('[data-form-status]');
      setStatus(status, 'Transmission failed. Please try again or email ' + TARGET_EMAIL + ' directly.', 'error');
    });
    if (history.replaceState) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
  }

  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    if (!form.getAttribute('action')) form.setAttribute('action', ENDPOINT);
    if (!form.getAttribute('method')) form.setAttribute('method', 'POST');

    var status = form.querySelector('[data-form-status]');
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      clearErrors(form);
      if (!validate(form)) {
        e.preventDefault();
        setStatus(status, 'Please correct the highlighted fields.', 'error');
        return;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Transmitting…';
      }
      setStatus(status, 'Establishing secure connection…', 'pending');
      // Native POST — browser can complete Bluehost's humans_21909 challenge.
    });
  });

  function primeHostCookie() {
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'humans_21909=1; path=/; max-age=86400; SameSite=Lax' + secure;
  }

  function validate(form) {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      var val = (el.value || '').trim();
      var field = el.closest('.field') || el.closest('.field-check');
      if (el.type === 'checkbox') {
        if (!el.checked) { markError(field); ok = false; }
        return;
      }
      if (!val) { markError(field); ok = false; return; }
      if (el.type === 'email' && !EMAIL_RE.test(val)) { markError(field); ok = false; }
    });
    return ok;
  }

  function markError(field) { if (field) field.classList.add('has-error'); }
  function clearErrors(form) {
    form.querySelectorAll('.has-error').forEach(function (f) { f.classList.remove('has-error'); });
  }
  function setStatus(el, msg, kind) {
    if (!el) return;
    el.textContent = msg;
    el.style.color =
      kind === 'error' ? '#ff6b6b' : kind === 'ok' ? '#22c493' : '#9aa3ba';
  }
})();
