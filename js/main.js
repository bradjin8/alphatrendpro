/* ============================================================
   AlphaTrend — Site interactivity
   ============================================================ */
(function () {
  'use strict';

  /* ---- Sticky header shadow on scroll ---- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('header--scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Mobile nav toggle ---- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var links = document.querySelector('[data-nav-links]');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -80px 0px' }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Animated stat counters ---- */
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          animateCount(e.target);
          cio.unobserve(e.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { cio.observe(el); });
  }
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var dur = 1400, start = null;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = (target * eased).toFixed(decimals);
      el.textContent = prefix + Number(val).toLocaleString('en-US', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var ans = item.querySelector('.faq-a');
      var isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      ans.style.maxHeight = isOpen ? ans.scrollHeight + 'px' : '0px';
    });
  });

  /* ---- Signup checkbox chips ---- */
  document.querySelectorAll('.check').forEach(function (c) {
    var input = c.querySelector('input');
    if (!input) return;
    var sync = function () { c.classList.toggle('is-on', input.checked); };
    input.addEventListener('change', sync);
    sync();
  });

  /* ---- Mini SVG line/candle charts ---- */
  document.querySelectorAll('[data-chart]').forEach(function (el) {
    var type = el.getAttribute('data-chart');
    el.innerHTML = type === 'candles' ? candleSvg() : type === 'bars' ? barSvg() : lineSvg();
  });

  function lineSvg() {
    var pts = [];
    var y = 60;
    for (var i = 0; i <= 20; i++) {
      y += (Math.random() - 0.42) * 14;
      y = Math.max(14, Math.min(86, y));
      pts.push([i * 15, y]);
    }
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    var area = d + ' L300 100 L0 100 Z';
    return '<svg viewBox="0 0 300 100" preserveAspectRatio="none" style="width:100%;height:100%">' +
      '<defs><linearGradient id="lg' + rid() + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ff8a2b" stop-opacity="0.35"/><stop offset="1" stop-color="#ff8a2b" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#lg' + rid.last + ')"/>' +
      '<path d="' + d + '" fill="none" stroke="#ff8a2b" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      '</svg>';
  }
  function candleSvg() {
    var out = '';
    for (var i = 0; i < 18; i++) {
      var x = 8 + i * 16;
      var up = Math.random() > 0.45;
      var mid = 30 + Math.random() * 40;
      var h = 8 + Math.random() * 22;
      var wick = 6 + Math.random() * 8;
      var col = up ? '#22c493' : '#f0526b';
      out += '<line x1="' + x + '" y1="' + (mid - wick) + '" x2="' + x + '" y2="' + (mid + h + wick) + '" stroke="' + col + '" stroke-width="1"/>';
      out += '<rect x="' + (x - 4) + '" y="' + mid + '" width="8" height="' + h + '" fill="' + col + '" rx="1"/>';
    }
    return '<svg viewBox="0 0 300 100" preserveAspectRatio="none" style="width:100%;height:100%">' + out + '</svg>';
  }
  function barSvg() {
    var out = '';
    for (var i = 0; i < 12; i++) {
      var x = 10 + i * 24;
      var h = 20 + Math.random() * 65;
      var col = i % 3 === 0 ? '#ff8a2b' : '#2a3350';
      out += '<rect x="' + x + '" y="' + (100 - h) + '" width="14" height="' + h + '" fill="' + col + '" rx="2"/>';
    }
    return '<svg viewBox="0 0 300 100" preserveAspectRatio="none" style="width:100%;height:100%">' + out + '</svg>';
  }
  function rid() { rid.last = Math.random().toString(36).slice(2, 7); return rid.last; }

  /* ---- Footer year ---- */
  var yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
