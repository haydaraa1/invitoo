/* INVITO: keep the homepage and template gallery synchronized with the live catalog. */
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

  function card(template) {
    var id = String(template.id || '');
    var href = '/templates/' + encodeURIComponent(id) + '/';
    var thumb = imageURL(template.thumbnail);
    var title = template.title || id;
    return '<a class="n-card group" href="' + escapeHTML(href) + '">' +
      '<div class="n-card-media">' +
      (thumb ? '<img loading="lazy" decoding="async" src="' + escapeHTML(thumb) + '" alt="' + escapeHTML(title) + '" class="relative h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]">' : '') +
      '<span class="n-card-frame" aria-hidden="true"></span><span class="n-card-cta">معاينة القالب</span></div>' +
      '<div class="px-4 pb-4 pt-3.5 text-center"><span class="n-eyebrow">' + escapeHTML(template.category || '') + '</span>' +
      '<h2 class="mt-1 text-sm font-medium text-[var(--n-ink)]">' + escapeHTML(title) + '</h2>' +
      (template.description ? '<p class="mt-1 text-xs leading-6 text-[var(--n-muted)]">' + escapeHTML(template.description) + '</p>' : '') +
      '</div></a>';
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
      .then(render)
      .catch(function (error) {
        console.warn('INVITO: live catalog unavailable; keeping the pre-rendered catalog.', error);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load, { once: true });
  } else {
    load();
  }
})();
