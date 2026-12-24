/* SEVORA — per-section themes, dedicated category pages and pinned colors. */
(function () {
  'use strict';

  var FALLBACK = {
    primary: '#8050C5',
    bg: '#F8EAF5',
    ink: '#45236F',
    lavender: '#B69AE8',
    pink: '#E9C9E9',
    light: '#F8EAF5',
    milk: '#FFF8FC'
  };
  var CUSTOM = 'تصميم مخصّص';
  var SLUGS = {
    'زفاف': 'wedding',
    'حناء': 'henna',
    'عقد قران': 'quran',
    'تخرج': 'graduation',
    'عيد ميلاد': 'birthday',
    'مواليد': 'newborn',
    'ختان': 'circumcision',
    [CUSTOM]: 'custom'
  };
  var state = null;

  // Missing catalog thumbnails never render as broken image icons.
  var PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop stop-color="#8050C5"/><stop offset="1" stop-color="#45236F"/></linearGradient></defs>' +
    '<rect width="400" height="560" rx="20" fill="url(#g)"/>' +
    '<text x="200" y="290" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="42" letter-spacing="6">SEVORA</text>' +
    '</svg>'
  );
  window.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.svFallback) return;
    if (!/thumbnail\.(webp|png|jpg)/i.test(img.getAttribute('src') || '')) return;
    img.dataset.svFallback = '1';
    img.src = PLACEHOLDER;
  }, true);

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var LEGACY = {
    '#b9955e': 1, '#cad3c7': 1, '#3a322a': 1,
    '#424c40': 1, '#f5f2ea': 1, '#e4d6bc': 1
  };

  function hex(value, fallback) {
    var v = String(value || '').trim();
    var h = null;
    if (/^#[0-9a-f]{3}$/i.test(v)) {
      h = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    } else if (/^#[0-9a-f]{6}$/i.test(v)) {
      h = v.toLowerCase();
    }
    // Ignore legacy INVITO palette coming from the live database.
    if (!h || LEGACY[h]) return fallback;
    return h;
  }

  function imageURL(value) {
    var v = String(value || '').trim();
    if (!v) return '';
    if (/^(https?:)?\/\//i.test(v) || v.charAt(0) === '/') return v;
    return '/' + v.replace(/^\.\//, '');
  }

  function safeHref(value) {
    var v = String(value || '').trim();
    return /^https?:\/\//i.test(v) ? v : '#';
  }

  function apply(category) {
    var site = (state && state.site) || {};
    var map = site.categoryThemes || {};
    var theme = category && map[category] ? map[category] : null;
    // Pinned colors are fixed for their section. Unpinned sections fall back
    // to the global palette so admins can choose between locked and shared.
    var useTheme = theme && theme.pinned !== false;
    var primary = hex(useTheme && theme.primary, site.primaryColor) || FALLBACK.primary;
    var ink = hex(useTheme && theme.ink, site.inkColor) || FALLBACK.ink;
    var bg = hex(useTheme && theme.bg, site.bgColor) || FALLBACK.bg;
    var style = document.documentElement.style;
    style.setProperty('--sv-purple', primary);
    style.setProperty('--sv-deep', ink);
    style.setProperty('--sv-light', bg);
    style.setProperty('--sv-lavender', FALLBACK.lavender);
    style.setProperty('--sv-pink', FALLBACK.pink);
    style.setProperty('--sv-milk', FALLBACK.milk);

    var backdrop = document.querySelector('.sv-backdrop');
    if (backdrop) {
      backdrop.style.background =
        'radial-gradient(ellipse 70% 60% at 12% 8%, ' + FALLBACK.lavender + '55, transparent 62%),' +
        'radial-gradient(ellipse 60% 55% at 92% 18%, ' + FALLBACK.pink + '88, transparent 60%),' +
        'radial-gradient(ellipse 80% 70% at 55% 100%, ' + bg + 'dd, transparent 72%),' +
        'linear-gradient(135deg,' + FALLBACK.milk + ' 0%,' + bg + ' 48%,' + FALLBACK.pink + ' 100%)';
    }
  }

  function slugFor(text) {
    var t = String(text || '').trim();
    if (t.indexOf('كل القوالب') === 0) return '';
    if (t.indexOf('التصميم المخص') >= 0 || t.indexOf('تصميم مخص') >= 0 || /custom/i.test(t)) return 'custom';
    for (var k in SLUGS) {
      if (Object.prototype.hasOwnProperty.call(SLUGS, k) && t.indexOf(k) >= 0) return SLUGS[k];
    }
    return null;
  }

  // Delegated so navigation still works if React re-renders the home shell.
  function wireNav() {
    if (window.__svNavWired) return;
    window.__svNavWired = true;
    document.addEventListener('click', function (e) {
      var chip = e.target.closest('.sv-nav button, .sv-nav .n-chip');
      if (!chip) return;
      var slug = chip.getAttribute('data-cat-slug') || slugFor(chip.textContent);
      if (slug === null) return;
      e.preventDefault();
      location.href = slug === 'custom'
        ? '/category.html?cat=custom'
        : slug ? '/category.html?cat=' + encodeURIComponent(slug) : '/gallery.html';
    });
  }

  function customHTML() {
    var site = (state && state.site) || {};
    var wa = String(site.whatsapp || '').replace(/\D/g, '');
    var href = '#';
    var label = 'أضف وسيلة تواصل من لوحة التحكم';
    if (wa) {
      href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent('مرحباً SEVORA، أرغب بطلب تصميم دعوة مخصّص.');
      label = 'اطلب تصميمك عبر واتساب';
    } else if (site.instagram) {
      href = safeHref(site.instagram);
      label = 'تواصل عبر إنستغرام';
    }
    return '<article class="card sv-custom-card">' +
      '<span class="sv-custom-mark" aria-hidden="true">S</span>' +
      '<h2>تصميم مخصّص من SEVORA</h2>' +
      '<p>قوالب جاهزة لا تكفي؟ اخترنا لك هوية مختلفة تماماً — فكرة، ألوان، وخطوط تصمّمها خصيصاً لمناسبتك.</p>' +
      '<a class="btn sv-custom-cta" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + '</a>' +
      '<a class="sv-custom-back" href="/gallery.html">تصفّح كل القوالب الجاهزة</a>' +
      '</article>';
  }

  function renderCategory() {
    var grid = document.getElementById('grid');
    if (!grid || !state) return;
    var params = new URLSearchParams(location.search);
    var wanted = (params.get('cat') || '').trim();
    var site = state.site || {};
    var cats = Array.isArray(state.categories) ? state.categories.slice() : [];
    var bySlug = {};
    cats.forEach(function (c) { bySlug[SLUGS[c] || c] = c; });

    var isCustom = wanted === 'custom' || wanted === CUSTOM || wanted === 'custom-design';
    var category = isCustom ? CUSTOM : (bySlug[wanted] || (cats.indexOf(wanted) >= 0 ? wanted : ''));
    apply(category);

    var bar = document.getElementById('catbar');
    if (bar) {
      var options = [''].concat(cats);
      if (options.indexOf(CUSTOM) < 0) options.push(CUSTOM);
      bar.innerHTML = options.map(function (c) {
        var slug = c ? (SLUGS[c] || c) : '';
        var active = c === category;
        return '<a class="' + (active ? 'on' : '') + '" href="' +
          (slug ? '/category.html?cat=' + encodeURIComponent(slug) : '/gallery.html') + '">' +
          esc(c || 'كل القوالب') + '</a>';
      }).join('');
    }

    var list = isCustom ? [] : (state.templates || []).filter(function (t) {
      return t && t.id && t.active !== false && (!category || t.category === category);
    }).sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0); });

    var title = document.getElementById('title');
    var sub = document.getElementById('sub');
    var count = document.getElementById('count');
    if (title) title.textContent = category || 'SEVORA';
    if (sub) sub.textContent = isCustom ? 'خدمة تصميم مخصّصة' : (category ? 'قوالب ' + category : 'كل القوالب');
    if (count) count.textContent = isCustom ? 'خدمة مخصّصة' : list.length + ' قالب';
    document.title = 'SEVORA — ' + (category || 'كل القوالب');

    if (isCustom) {
      grid.innerHTML = customHTML();
      return;
    }

    var money = function (n) {
      return Number(n || site.price || 0).toLocaleString('ar-IQ-u-nu-latn') + ' ' + (site.currency || 'د.ع');
    };
    grid.innerHTML = list.map(function (t) {
      var preview = imageURL(t.preview) || ('/templates/' + encodeURIComponent(t.id) + '/');
      var thumb = imageURL(t.thumbnail);
      return '<a class="card" href="' + esc(preview) + '">' +
        '<div class="im">' + (thumb ? '<img loading="lazy" src="' + esc(thumb) + '" alt="' + esc(t.title || t.id) + '">' : '') + '</div>' +
        '<div class="tx"><small>' + esc(t.category || '') + '</small><h2>' + esc(t.title || t.id) + '</h2>' +
        (t.description ? '<p>' + esc(t.description) + '</p>' : '') +
        '<div class="go"><span>معاينة</span><span class="f" data-order="' + esc(t.id) + '">' +
        esc(site.orderButton || 'اطلب الدعوة') + '</span></div>' +
        '</div></a>';
    }).join('') || '<p class="empty">لا توجد قوالب في هذا القسم.</p>';
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-order]');
    if (!el) return;
    e.preventDefault();
    window.open('/order.html?tpl=' + encodeURIComponent(el.getAttribute('data-order')), '_blank', 'noopener');
  });

  function boot(data) {
    state = data || {};
    wireNav();
    if (document.getElementById('grid')) renderCategory();
    else apply(new URLSearchParams(location.search).get('cat'));
  }

  fetch('/api/site-data?catalog=' + Date.now(), { cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(function () {
      return fetch('/site-data.json?catalog=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); });
    })
    .then(boot)
    .catch(function (e) { console.warn('SEVORA theme:', e); });
})();
