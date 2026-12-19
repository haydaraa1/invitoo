/* SEVORA — 3D glass invitation carousel. Uses the live catalog, never demo data. */
(function () {
  'use strict';

  var host = document.getElementById('sv-carousel');
  if (!host) {
    // The home shell is rebuilt after React hydration; wait for it before booting.
    var waitHome = setInterval(function () {
      host = document.getElementById('sv-carousel');
      if (host) { clearInterval(waitHome); bootCarousel(); }
    }, 120);
    setTimeout(function () { clearInterval(waitHome); }, 15000);
    return;
  }
  bootCarousel();

  function bootCarousel() {

  var templates = [];
  var index = 0;
  var timer = null;
  var dragging = false;
  var dragX = 0;
  var moved = 0;
  var painted = false;

  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };

  function imageURL(v) {
    v = String(v || '').trim();
    if (!v) return '';
    if (/^(https?:)?\/\//i.test(v) || v.charAt(0) === '/') return v;
    return '/' + v.replace(/^\.\//, '');
  }

  function previewURL(t) {
    var p = String(t.preview || '').trim();
    if (p) return imageURL(p);
    return '/templates/' + encodeURIComponent(t.id) + '/';
  }

  function renderDots() {
    var dots = document.querySelector('.sv-dots');
    if (!dots) return;
    dots.innerHTML = templates.map(function (_, i) {
      return '<button class="sv-dot' + (i === index ? ' on' : '') + '" type="button" aria-label="قالب ' + (i + 1) + '" data-i="' + i + '"></button>';
    }).join('');
  }

  function paint() {
    var n = templates.length;
    window.__svPaint = { n: n, index: index };
    if (!n) return;
    var w = host.clientWidth || 900;
    var centerW = Math.min(320, Math.max(190, w * 0.28));
    var gap = Math.min(210, Math.max(95, w * 0.19));
    host.innerHTML = templates.map(function (t, i) {
      var d = i - index;
      var wrapped = d > n / 2 ? d - n : d < -n / 2 ? d + n : d;
      var abs = Math.abs(wrapped);
      if (abs > 3) return '';
      var scale = abs === 0 ? 1 : abs === 1 ? 0.78 : abs === 2 ? 0.58 : 0.42;
      var x = wrapped * gap;
      var z = 20 - abs * 8;
      var opacity = abs === 0 ? 1 : abs === 1 ? 0.78 : abs === 2 ? 0.42 : 0.2;
      var cls = abs === 0 ? ' is-center' : abs === 1 ? ' is-near' : '';
      return '<a class="sv-slide' + cls + '" href="' + esc(previewURL(t)) + '" style="width:' + centerW + 'px;transform:translate3d(' + x + 'px,0,' + (-abs * 90) + 'px) scale(' + scale + ');opacity:' + opacity + ';z-index:' + z + '" aria-label="' + esc(t.title || t.id) + '">' +
        '<span class="sv-slide-media">' + (imageURL(t.thumbnail) ? '<img loading="lazy" draggable="false" src="' + esc(imageURL(t.thumbnail)) + '" alt="' + esc(t.title || t.id) + '">' : '') + '</span>' +
        '<span class="sv-slide-name">' + esc(t.title || t.id) + '</span>' +
        '</a>';
    }).join('');
    var dots = host.parentNode.querySelector('.sv-dots');
    if (dots) {
      var all = dots.querySelectorAll('.sv-dot');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', i === index);
    }
  }

  function go(step) {
    if (!templates.length) return;
    index = (index + step + templates.length) % templates.length;
    paint();
  }

  function start() {
    stop();
    timer = setInterval(function () { go(1); }, 2600);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  function bind() {
    if (host.__svBound) return;
    host.__svBound = true;
    host.addEventListener('mouseenter', stop);
    host.addEventListener('mouseleave', start);
    var prev = document.querySelector('.sv-prev');
    var next = document.querySelector('.sv-next');
    if (prev) prev.onclick = function () { go(-1); };
    if (next) next.onclick = function () { go(1); };
    host.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; dragX = e.clientX;
      host.classList.add('dragging');
      try { host.setPointerCapture(e.pointerId); } catch (_) {}
      stop();
    });
    host.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      moved = e.clientX - dragX;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      host.classList.remove('dragging');
      if (Math.abs(moved) > 45) go(moved < 0 ? 1 : -1);
      start();
    }
    host.addEventListener('pointerup', endDrag);
    host.addEventListener('pointercancel', endDrag);
    host.addEventListener('click', function (e) {
      if (Math.abs(moved) > 45) { e.preventDefault(); moved = 0; }
    }, true);
    window.addEventListener('resize', paint);
  }

  function heal() {
    if (!templates.length) return;
    var current = document.getElementById('sv-carousel');
    if (!current) return;
    host = current;
    var dotsWrap = host.parentNode && host.parentNode.querySelector('.sv-dots');
    if (dotsWrap && !dotsWrap.querySelector('.sv-dot')) renderDots();
    if (!host.querySelector('.sv-slide')) {
      renderDots();
      paint();
      bind();
      // rebind nav/dot clicks in case React replaced them
      var prev = document.querySelector('.sv-prev');
      var next = document.querySelector('.sv-next');
      if (prev) prev.onclick = function () { go(-1); };
      if (next) next.onclick = function () { go(1); };
      var dots = host.parentNode && host.parentNode.querySelector('.sv-dots');
      if (dots) dots.onclick = function (e) {
        var b = e.target.closest('.sv-dot');
        if (!b) return;
        index = Number(b.dataset.i) || 0;
        paint();
      };
    }
  }

  function boot(data) {
    var list = data && Array.isArray(data.templates) ? data.templates : [];
    templates = list.filter(function (t) { return t && t.id && t.active !== false && imageURL(t.thumbnail); })
      .sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
    window.__svCarouselDebug = { raw: list.length, usable: templates.length };
    if (!templates.length) return;
    renderDots();
    paint();
    bind();
    start();
    var prev = document.querySelector('.sv-prev');
    var next = document.querySelector('.sv-next');
    if (prev) prev.onclick = function () { go(-1); };
    if (next) next.onclick = function () { go(1); };
    var dots = host.parentNode && host.parentNode.querySelector('.sv-dots');
    if (dots) dots.onclick = function (e) {
      var b = e.target.closest('.sv-dot');
      if (!b) return;
      index = Number(b.dataset.i) || 0;
      paint();
    };
    // Self-heal: React/hydration can wipe injected nodes after our first paint.
    setTimeout(heal, 400);
    setTimeout(heal, 1200);
    setTimeout(heal, 3000);
    setTimeout(heal, 6000);
    new MutationObserver(function () { heal(); }).observe(document.body, { childList: true, subtree: true });
  }

  function load() {
    fetch('/api/site-data?catalog=' + Date.now(), { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function () { return fetch('/site-data.json?catalog=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }); })
      .then(boot)
      .catch(function (e) { console.warn('SEVORA carousel:', e); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load, { once: true });
  else load();
  }
})();
