/* SEVORA: keep the homepage and template gallery synchronized with the live catalog. */
(function () {
  'use strict';

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function imageURL(value) {
    if (!value) return '';
    value = String(value).trim();
    if (/^(https?:)?\/\//i.test(value) || value.charAt(0) === '/') return value;
    return '/' + value.replace(/^\.\//, '');
  }

  function ensureStyle() {
    if (document.getElementById('invito-catalog-order-style')) return;
    var st = document.createElement('style');
    st.id = 'invito-catalog-order-style';
    st.textContent = '.n-order-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:132px;padding:8px 16px;border-radius:999px;background:linear-gradient(135deg,#8050C5,#45236F);color:#fff!important;text-decoration:none!important;font-size:12.5px;font-weight:700;border:1px solid rgba(255,255,255,.55);box-shadow:0 8px 22px rgba(69,35,111,.26);transition:transform .15s,background .15s}.n-order-btn:hover{background:linear-gradient(135deg,#B69AE8,#8050C5);color:#fff!important}.n-order-btn:active{transform:scale(.97)}.n-card-actions{padding:0 14px 14px;text-align:center}';
    (document.head || document.documentElement).appendChild(st);
  }

  function card(template) {
    var id = String(template.id || '');
    var href = '/templates/' + encodeURIComponent(id) + '/';
    var orderHref = '/order.html?tpl=' + encodeURIComponent(id);
    var thumb = imageURL(template.thumbnail);
    var title = template.title || id;
    return '<div class="n-card group">' +
      '<a href="' + escapeHTML(href) + '" style="display:block;color:inherit;text-decoration:none">' +
      '<div class="n-card-media">' +
      (thumb ? '<img loading="lazy" decoding="async" src="' + escapeHTML(thumb) + '" alt="' + escapeHTML(title) + '" class="relative h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]">' : '') +
      '<span class="n-card-frame" aria-hidden="true"></span><span class="n-card-cta">معاينة القالب</span></div>' +
      '<div class="px-4 pb-2 pt-3.5 text-center"><span class="n-eyebrow">' + escapeHTML(template.category || '') + '</span>' +
      '<h2 class="mt-1 text-sm font-medium text-[var(--n-ink)]">' + escapeHTML(title) + '</h2>' +
      (template.description ? '<p class="mt-1 text-xs leading-6 text-[var(--n-muted)]">' + escapeHTML(template.description) + '</p>' : '') +
      '</div></a>' +
      '<div class="n-card-actions"><a class="n-order-btn" href="' + escapeHTML(orderHref) + '">اطلب الدعوة</a></div>' +
      '</div>';
  }

  function render(data) {
    var grid = document.querySelector('main > div.grid');
    if (!grid || !data || !Array.isArray(data.templates)) return;
    var templates = data.templates.filter(function (item) {
      return item && item.id && item.active !== false;
    }).sort(function (a, b) {
      return (Number(a.order) || 0) - (Number(b.order) || 0);
    });
    if (!templates.length) return; // Keep the pre-rendered cards if the API returns an empty catalog.
    ensureStyle();
    grid.innerHTML = templates.map(card).join('');
    grid.setAttribute('data-catalog-loaded', 'true');
  }

  function load() {
    var url = '/api/site-data?catalog=' + Date.now();
    fetch(url, { cache: 'no-store', headers: { 'Accept': 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('site-data API ' + response.status);
        return response.json();
      })
      .catch(function () {
        return fetch('/site-data.json?catalog=' + Date.now(), { cache: 'no-store', headers: { 'Accept': 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error('site-data.json ' + r.status); return r.json(); });
      })
      .then(render)
      .catch(function (error) {
        console.warn('SEVORA: live catalog unavailable; keeping the pre-rendered catalog.', error);
      });
  }

  function enhanceStatic() {
    var grid = document.querySelector('main > div.grid');
    if (!grid || grid.getAttribute('data-catalog-loaded') === 'true') return;
    var cards = grid.querySelectorAll('a.n-card[href*="/templates/"]');
    if (!cards.length) return;
    ensureStyle();
    for (var i = 0; i < cards.length; i++) {
      var a = cards[i];
      if (a.getAttribute('data-order-ready')) continue;
      var m = (a.getAttribute('href') || '').match(/\/templates\/([^\/?#]+)/);
      if (!m) continue;
      var id = decodeURIComponent(m[1]);
      a.setAttribute('data-order-ready', '1');
      var wrap = document.createElement('div');
      wrap.className = a.className;
      a.className = '';
      a.style.display = 'block';
      a.style.color = 'inherit';
      a.style.textDecoration = 'none';
      var actions = document.createElement('div');
      actions.className = 'n-card-actions';
      actions.innerHTML = '<a class="n-order-btn" href="/order.html?tpl=' + encodeURIComponent(id) + '">اطلب الدعوة</a>';
      if (a.parentNode) a.parentNode.insertBefore(wrap, a);
      wrap.appendChild(a);
      wrap.appendChild(actions);
    }
  }

  function boot() {
    enhanceStatic();
    load();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
