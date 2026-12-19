/* SEVORA — restyle the existing Next-rendered home shell after hydration, without touching catalog data. */
(function () {
  'use strict';

  function build() {
    if (window.__sevoraHomeReady) return;
    var header = document.querySelector('header');
    var nav = document.querySelector('nav');
    if (!header || !nav || !header.parentNode) return;
    window.__sevoraHomeReady = true;

    document.body.classList.add('sv-site');

    var backdrop = document.createElement('div');
    backdrop.className = 'sv-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = '<div class="sv-silk"></div><div class="sv-orb o1"></div><div class="sv-orb o2"></div><div class="sv-orb o3"></div><div class="sv-orb o4"></div>';
    document.body.insertBefore(backdrop, document.body.firstChild);

    header.className = 'sv-header';
    header.innerHTML = '<a class="sv-brandmark" href="/" aria-label="SEVORA">' +
      '<img src="/brand/sevora-wordmark.png" alt="SEVORA" width="240" height="62">' +
      '<span class="sv-name">SEVORA</span></a>';

    nav.className = 'sv-nav';
    nav.setAttribute('dir', 'rtl');
    // Remove "المجموعة الخاصة" chip from the nav.
    Array.prototype.forEach.call(nav.querySelectorAll('button, a'), function (el) {
      if ((el.textContent || '').indexOf('المجموعة الخاصة') >= 0) el.remove();
    });

    var hero = document.createElement('section');
    hero.className = 'sv-carousel-wrap';
    hero.innerHTML = '<div class="sv-carousel-head"><div class="sv-carousel-nav">' +
      '<button class="sv-arrow sv-prev" type="button" aria-label="السابق">‹</button>' +
      '<button class="sv-arrow sv-next" type="button" aria-label="التالي">›</button></div></div>' +
      '<div class="sv-carousel" id="sv-carousel" aria-label="معرض قوالب SEVORA"></div><div class="sv-dots"></div>';
    header.parentNode.insertBefore(hero, nav);

    var footer = document.querySelector('footer');
    if (footer) {
      footer.className = 'sv-footer';
      footer.setAttribute('dir', 'rtl');
      footer.innerHTML = '© 2026 SEVORA';
    }

    function cleanup() {
      // Remove special-collection nav chip.
      Array.prototype.forEach.call(document.querySelectorAll('nav button, nav a, .sv-nav button, .sv-nav a'), function (el) {
        var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.indexOf('المجموعة الخاصة') >= 0) el.remove();
      });
      // Hide marketing copy / price blocks the user asked to remove.
      var hideExact = { 'المجموع':1, 'المجموع:':1, 'اطلبي الآن':1, 'اطلب الآن':1, 'تأكيد حضور':1, 'تأكيد الحضور':1, 'الزي المقترح':1, 'قسم الصور':1, 'صور':1, 'RSVP':1, 'Dress code':1 };
      Array.prototype.forEach.call(document.querySelectorAll('button, a, span, p, div, h3, h4, li, label, strong, b, small'), function (el) {
        if (el.closest('.sv-carousel-wrap') || el.closest('.sv-header') || el.closest('.sv-nav') || el.closest('#sv-carousel')) return;
        var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt) return;
        if (hideExact[txt]) {
          // hide the closest small row/card for price-total rows
          var row = el.closest('[class*="total"], [class*="price"], [class*="Price"]') || el.parentElement || el;
          row.style.display = 'none';
          el.style.display = 'none';
          // also hide a nearby card/row that contains this exact label
          if (el.parentElement) el.parentElement.style.display = 'none';
          return;
        }
        if (txt.indexOf('دعوة برابط واحد ترسلونه لضيوفكم') >= 0 && txt.length < 420) { el.style.display = 'none'; return; }
        // Hide inline price/add-on text anywhere on the homepage.
        if (/\d[\d,]*\s*د\.ع/.test(txt) && txt.length < 260) { el.style.display = 'none'; return; }
        // catch short labels that contain المجموع (e.g. "المجموع 25,000 د.ع")
        if (txt.indexOf('المجموع') >= 0 && txt.length < 60) {
          var container = el.closest('section, article, .card, div');
          // hide the row/line itself; if it's a tiny container hide it
          if (el.children.length <= 2) el.style.display = 'none';
          if (container && (container.textContent||'').replace(/\s+/g,' ').trim().length < 120) container.style.display = 'none';
        }
        if ((txt.indexOf('اطلبي الآن') >= 0 || txt.indexOf('اطلب الآن') >= 0) && txt.length < 40) { el.style.display = 'none'; }
      });
      // Hide homepage price numbers/badges (keep template cards/carousel clean).
      Array.prototype.forEach.call(document.querySelectorAll('[class*="price"], [class*="Price"], [class*="total"], [class*="Total"], .n-pr-base, .n-pr-addon-price, .n-pr-foot, .n-hiw, .n-pricing, .n-pr-card'), function (el) {
        if (el.closest('.sv-carousel-wrap') || el.closest('#sv-carousel')) return;
        el.style.display = 'none';
      });
      // Hide sections whose visible text is mostly the marketing/price pitch.
      Array.prototype.forEach.call(document.querySelectorAll('section, div'), function (el) {
        if (el.closest('.sv-carousel-wrap') || el.closest('.sv-header') || el.closest('.sv-nav') || el.closest('footer')) return;
        var txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt.indexOf('دعوة برابط واحد ترسلونه لضيوفكم') >= 0 && txt.length < 500) el.style.display = 'none';
      });
    }
    cleanup();
    setTimeout(cleanup, 800);
    setTimeout(cleanup, 2500);
    setTimeout(cleanup, 5000);
    var mo = new MutationObserver(function () { cleanup(); });
    mo.observe(document.body, { childList: true, subtree: true });

    // Rebrand the title if React writes the old name again.
    var observer = new MutationObserver(function () {
      var t = document.title;
      if (/invito/i.test(t)) document.title = t.replace(/invito/gi, 'SEVORA');
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  }

  if (document.readyState === 'complete') setTimeout(build, 0);
  else window.addEventListener('load', function () { setTimeout(build, 0); });
})();
