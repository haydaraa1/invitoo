/* SEVORA — continuous-flow 3D glass invitation carousel. Uses the live catalog, never demo data. */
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
  var slideEls = [];
  var position = 0;      // fractional slide index at center — flows continuously
  var speed = 0.5;       // slides per second (~2s per card)
  var lastTs = 0;
  var paused = false;
  var dragging = false;
  var dragX = 0;
  var dragStartPos = 0;
  var moved = 0;
  var activeDot = -1;
  var rafId = null;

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

  // Some catalog rows point to images that were never uploaded; never show a broken slide.
  var PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop stop-color="#8050C5"/><stop offset="1" stop-color="#45236F"/></linearGradient></defs>' +
    '<rect width="400" height="560" rx="20" fill="url(#g)"/>' +
    '<text x="200" y="290" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="42" letter-spacing="6">SEVORA</text>' +
    '</svg>'
  );

  function dotsWrap() {
    return host.parentNode && host.parentNode.querySelector('.sv-dots');
  }

  function renderDots() {
    var dots = dotsWrap();
    if (!dots) return;
    dots.innerHTML = templates.map(function (_, i) {
      return '<button class="sv-dot' + (i === Math.round(position) % templates.length ? ' on' : '') + '" type="button" aria-label="قالب ' + (i + 1) + '" data-i="' + i + '"></button>';
    }).join('');
    activeDot = -1;
  }

  function syncDots() {
    var dots = dotsWrap();
    if (!dots) return;
    var all = dots.querySelectorAll('.sv-dot');
    if (all.length !== templates.length) { renderDots(); all = dots.querySelectorAll('.sv-dot'); }
    var cur = ((Math.round(position) % templates.length) + templates.length) % templates.length;
    if (cur === activeDot) return;
    activeDot = cur;
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', i === cur);
  }

  function mountSlides() {
    if (!host || !templates.length) return;
    host.innerHTML = templates.map(function (t, i) {
      var img = imageURL(t.thumbnail);
      return '<a class="sv-slide" href="' + esc(previewURL(t)) + '" data-i="' + i + '" aria-label="' + esc(t.title || t.id) + '">' +
        '<span class="sv-slide-media">' + (img ? '<img loading="lazy" draggable="false" src="' + esc(img) + '" alt="' + esc(t.title || t.id) + '" onerror="this.onerror=null;this.src=\'' + PLACEHOLDER + '\'">' : '') + '</span>' +
        '<span class="sv-slide-name">' + esc(t.title || t.id) + '</span>' +
        '</a>';
    }).join('');
    slideEls = Array.prototype.slice.call(host.querySelectorAll('.sv-slide'));
    bind();
  }

  function wrapDelta(i) {
    var n = templates.length;
    var d = i - position;
    return ((d + n / 2) % n + n) % n - n / 2;
  }

  function layout() {
    if (!host || !slideEls.length) return;
    var n = templates.length;
    var w = host.clientWidth || 900;
    var baseW = Math.min(320, Math.max(190, w * 0.28));
    var scale0 = baseW / 300;
    var gap = Math.min(230, Math.max(105, w * 0.20));
    for (var i = 0; i < slideEls.length; i++) {
      var el = slideEls[i];
      var d = wrapDelta(i);
      var abs = Math.abs(d);
      if (abs > 3.4) {
        if (el.style.visibility !== 'hidden') {
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
        }
        continue;
      }
      var s = scale0 / (1 + 0.34 * abs);
      var x = d * gap * (1 - 0.035 * Math.min(abs, 3));
      var z = -abs * 90;
      var ry = Math.max(-26, Math.min(26, -d * 11));
      var op = Math.max(0.06, 1 - 0.24 * abs - 0.035 * abs * abs);
      el.style.visibility = 'visible';
      el.style.pointerEvents = 'auto';
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,' + z.toFixed(0) + 'px) rotateY(' + ry.toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
      el.style.opacity = op.toFixed(3);
      el.style.zIndex = String(100 - Math.round(abs * 10));
      var isCenter = abs < 0.5;
      if (isCenter !== el.classList.contains('is-center')) el.classList.toggle('is-center', isCenter);
    }
    syncDots();
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused && !dragging && templates.length) {
      position = (position + speed * dt) % templates.length;
      layout();
    }
    rafId = requestAnimationFrame(tick);
  }

  function bind() {
    if (host.__svBound) return;
    host.__svBound = true;
    host.addEventListener('mouseenter', function () { paused = true; });
    host.addEventListener('mouseleave', function () { paused = false; });
    var prev = document.querySelector('.sv-prev');
    var next = document.querySelector('.sv-next');
    if (prev) prev.onclick = function () { position -= 1; layout(); };
    if (next) next.onclick = function () { position += 1; layout(); };
    host.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; dragX = e.clientX; dragStartPos = position;
      host.classList.add('dragging');
      try { host.setPointerCapture(e.pointerId); } catch (_) {}
    });
    host.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      moved = e.clientX - dragX;
      var w = host.clientWidth || 900;
      var gap = Math.min(230, Math.max(105, w * 0.20));
      position = ((dragStartPos - moved / gap) % templates.length + templates.length) % templates.length;
      layout();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      host.classList.remove('dragging');
      lastTs = 0;
    }
    host.addEventListener('pointerup', endDrag);
    host.addEventListener('pointercancel', endDrag);
    host.addEventListener('click', function (e) {
      if (Math.abs(moved) > 8) { e.preventDefault(); e.stopPropagation(); moved = 0; }
    }, true);
    window.addEventListener('resize', layout);
    var dots = dotsWrap();
    if (dots) dots.onclick = function (e) {
      var b = e.target.closest('.sv-dot');
      if (!b) return;
      position = Number(b.dataset.i) || 0;
      layout();
    };
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function heal() {
    if (!templates.length) return;
    var current = document.getElementById('sv-carousel');
    if (!current) return;
    if (current !== host || !current.querySelector('.sv-slide')) {
      host = current;
      host.__svBound = false;
      renderDots();
      mountSlides();
      layout();
    }
    var prev = document.querySelector('.sv-prev');
    var next = document.querySelector('.sv-next');
    if (prev) prev.onclick = function () { position -= 1; layout(); };
    if (next) next.onclick = function () { position += 1; layout(); };
    var dots = dotsWrap();
    if (dots && !dots.querySelector('.sv-dot')) renderDots();
    if (dots) dots.onclick = function (e) {
      var b = e.target.closest('.sv-dot');
      if (!b) return;
      position = Number(b.dataset.i) || 0;
      layout();
    };
  }

  function boot(data) {
    var list = data && Array.isArray(data.templates) ? data.templates : [];
    templates = list.filter(function (t) { return t && t.id && t.active !== false && imageURL(t.thumbnail); })
      .sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });
    window.__svCarouselDebug = { raw: list.length, usable: templates.length };
    if (!templates.length) return;

    // Drop catalog rows whose thumbnail file is missing so the flow never lands on a blank slide.
    (function () {
      var original = templates.slice();
      var ok = original.map(function () { return false; });
      var done = 0;
      original.forEach(function (t, i) {
        var im = new Image();
        im.onload = im.onerror = function () {
          ok[i] = im.naturalWidth > 0;
          if (++done === original.length) {
            var valid = original.filter(function (_, j) { return ok[j]; });
            if (valid.length && valid.length !== templates.length) {
              templates = valid;
              position = position % templates.length;
              renderDots();
              mountSlides();
              layout();
            }
          }
        };
        im.src = imageURL(t.thumbnail);
      });
    })();

    renderDots();
    mountSlides();
    layout();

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
