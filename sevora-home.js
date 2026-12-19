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
      '<span class="sv-name">SEVORA</span>' +
      '<span class="sv-tagline" dir="ltr">Where Love Begins. · The Art of Digital Invitations.</span></a>';

    nav.className = 'sv-nav';
    nav.setAttribute('dir', 'rtl');

    var hero = document.createElement('section');
    hero.className = 'sv-carousel-wrap';
    hero.innerHTML = '<div class="sv-carousel-head"><div><h2>دعواتٍ تُروى قبل أن تُقرأ</h2>' +
      '<p>Where Love Begins. · The Art of Digital Invitations.</p></div>' +
      '<div class="sv-carousel-nav"><button class="sv-arrow sv-prev" type="button" aria-label="السابق">‹</button>' +
      '<button class="sv-arrow sv-next" type="button" aria-label="التالي">›</button></div></div>' +
      '<div class="sv-carousel" id="sv-carousel" aria-label="معرض قوالب SEVORA"></div><div class="sv-dots"></div>';
    header.parentNode.insertBefore(hero, nav);

    var footer = document.querySelector('footer');
    if (footer) {
      footer.className = 'sv-footer';
      footer.setAttribute('dir', 'rtl');
      footer.innerHTML = '© 2026 SEVORA — Where Love Begins. — The Art of Digital Invitations.';
    }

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
