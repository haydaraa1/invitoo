/* SEVORA runtime — يطبّق بيانات قاعدة البيانات على أي قالب أو صفحة.
   - القالب العادي:      /templates/<id>/frame/  أو  /templates/<id>/  (يقرأ تعديلات القالب من site-data.json)
   - دعوة زبون:          ?c=<slug>   (يضيف فوقها تعديلات الزبون من /api/invitation أو i-data/<slug>.json)
   - صفحات الموقع:       /  و  /templates/                 (يقرأ site-data.json > pages)
   شكل التعديلات:  { texts:{الأصل:الجديد}, assets:{المسار الأصلي:الجديد}, replace:[{from,to}] }  */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  var slug = (qs.get('c') || '').replace(/[^a-zA-Z0-9_-]/g, '');
  var preview = qs.get('preview') || '';
  var path = location.pathname.replace(/\/index\.html$/, '/');
  var pageKey = (path === '/' || path === '') ? 'index.html' : (path === '/templates/' || path === '/templates') ? 'templates/index.html' : null;
  var m = pageKey ? null : path.match(/\/templates\/([^\/]+)(?:\/(?:frame\/?)?)?$/);
  var tplId = m ? m[1] : null;
  if (!tplId && !pageKey) return;

  // تحميل شات الذكاء الاصطناعي داخل كل قالب (ما عدا روابط الضيوف النهائية ?c=)
  if (tplId && !slug && !document.getElementById('svAiChatScript')) {
    var aiSc = document.createElement('script');
    aiSc.id = 'svAiChatScript';
    aiSc.src = '/sv-ai-chat.js';
    aiSc.defer = true;
    (document.head || document.documentElement).appendChild(aiSc);
  }

  if (slug || preview) {
    var noCta = document.createElement('style');
    noCta.id = 'invito-nocta';
    noCta.textContent = '#da3wa-democta,.invito-order-bar{display:none!important}';
    (document.head || document.documentElement).appendChild(noCta);
  }

  // العلامة المائية تظهر فقط في "معاينة القالب بمعلوماتك" (preview=order/admin)، لا في المعاينة العامة.
  if (!slug && tplId && (preview === 'order' || preview === 'admin')) {
    (function addSevoraWatermark() {
      if (document.getElementById('invito-watermark')) return;
      var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='340' height='220'>" +
        "<g transform='rotate(-28 170 110)'>" +
        "<text x='20' y='95' font-size='34' font-family='Georgia,Times,serif' fill='rgba(69,35,111,0.13)' font-weight='700' letter-spacing='6'>SEVORA</text>" +
        "<text x='70' y='150' font-size='18' font-family='Tajawal,Arial,sans-serif' fill='rgba(128,80,197,0.10)' font-weight='600' letter-spacing='2'>SEVORA · معاينة</text>" +
        "</g></svg>";
      var url = "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")";
      var wm = document.createElement('div');
      wm.id = 'invito-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;background-image:' + url + ';background-repeat:repeat;background-size:340px 220px;';
      var badge = document.createElement('div');
      badge.id = 'invito-watermark-badge';
      badge.style.cssText = 'position:fixed;top:14px;left:14px;z-index:61;pointer-events:none;font-family:Tajawal,Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:.12em;color:rgba(69,35,111,.30);background:rgba(255,248,252,.58);padding:5px 10px;border-radius:999px;border:1px solid rgba(182,154,232,.45);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);';
      badge.textContent = 'SEVORA PREVIEW';
      function mount() {
        if (!document.body) return;
        if (!document.getElementById('invito-watermark')) document.body.appendChild(wm);
        if (!document.getElementById('invito-watermark-badge')) document.body.appendChild(badge);
      }
      if (document.body) mount();
      else document.addEventListener('DOMContentLoaded', mount, { once: true });
    })();
  }

  var hide = document.createElement('style');
  hide.id = 'invito-hide';
  hide.textContent = 'html{visibility:hidden!important}';
  (document.head || document.documentElement).appendChild(hide);

  var domReady = document.readyState !== 'loading';
  if (!domReady) {
    document.addEventListener('DOMContentLoaded', function () { domReady = true; }, { once: true });
  }

  var shown = false;
  function reveal() {
    if (shown) return;
    shown = true;
    if (hide.parentNode) hide.parentNode.removeChild(hide);
    window.__invitoReady = true;
  }
  setTimeout(reveal, 4500);

  var layers = [];            // كل طبقة: {texts, assets, replace}
  var written = new WeakMap(); // عقدة -> آخر قيمة كتبناها (يمنع التكرار)
  var origAttr = new WeakMap();

  function getJSON(u) {
    return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function getStoredJSON(storage, key) {
    try {
      var raw = storage && storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  var jobs = [getJSON('/api/site-data').catch(function () { return getJSON('/site-data.json'); }).catch(function () { return null; })];
  if (slug) {
    var localAdminInv = preview === 'admin' ? getStoredJSON(window.localStorage, 'invito_admin_prev_' + slug) : null;
    if (localAdminInv) {
      jobs.push(Promise.resolve(localAdminInv));
    } else {
      jobs.push(getJSON('/api/invitation?c=' + slug).catch(function () { return getJSON('/i-data/' + slug + '.json'); }).catch(function () { return null; }));
    }
  }
  Promise.all(jobs).then(function (res) {
    var db = res[0], inv = res[1];
    if (preview !== 'extract_raw') {
      if (db) {
        if (tplId) { var t = (db.templates || []).filter(function (x) { return x.id === tplId; })[0]; if (t) layers.push(t); }
        else if (db.pages && db.pages[pageKey]) layers.push(db.pages[pageKey]);
      }
      if (inv && inv.active !== false) layers.push(inv);
      if (preview === 'order' && tplId) {
        var draft = getStoredJSON(window.sessionStorage, 'invito_order_preview_' + tplId);
        if (draft) layers.push(draft);
      }
    }
    start();
  }).catch(function () { reveal(); });

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // يتجاهل التطويل (ـ) داخل الأسماء مثل «أحـــمــد»
  function fuzzy(from) {
    var chars = Array.from(from.replace(/\u0640/g, ''));
    return new RegExp(chars.map(esc).join('\u0640*'), 'g');
  }

  var textMap = {}, assetMap = {}, pairs = [], structuredData = null, aiEditsData = null;
  var LOCKED_PHRASES_RE = /^(المس|اضغط|انقر)\s*(الصورة|الباب|الظرف)?\s*لفتح\s*الدعوة$/;
  function isLockedPhrase(s) {
    return LOCKED_PHRASES_RE.test(norm(String(s || '').replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, '')));
  }
  function build() {
    layers.forEach(function (L) {
      Object.keys(L.texts || {}).forEach(function (k) {
        var nk = norm(k);
        if (isLockedPhrase(nk)) return; // لا تتغير أبداً: "المس الصورة لفتح الدعوة"
        textMap[nk] = L.texts[k];
      });
      Object.keys(L.assets || {}).forEach(function (k) { if (L.assets[k]) assetMap[k] = L.assets[k]; else delete assetMap[k]; });
      (L.replace || []).forEach(function (p) { if (p && p.from) pairs.push({ re: fuzzy(p.from), to: p.to || '' }); });
      if (L.structured && typeof L.structured === 'object') {
        structuredData = Object.assign({}, structuredData || {}, L.structured);
      }
      if (L.aiEdits && typeof L.aiEdits === 'object') {
        aiEditsData = L.aiEdits;
      }
    });
  }

  function applyAiEdits() {
    if (!aiEditsData) return;
    var ae = aiEditsData;
    if (ae.theme && ae.theme.main) {
      var main = ae.theme.main, deep = ae.theme.deep || main, soft = ae.theme.soft || '#FAF8FF';
      var st = document.getElementById('svAiThemeStyle');
      if (!st) {
        st = document.createElement('style');
        st.id = 'svAiThemeStyle';
        document.head.appendChild(st);
      }
      st.textContent =
        ':root{--sv-ai-main:' + main + ';--sv-ai-deep:' + deep + ';--sv-ai-soft:' + soft + '}' +
        'h1,h2,h3,[class*="eyebrow"],[class*="venue-name"],[class*="tl-time"],[class*="closing-names"],[class*="invite-names"]{color:' + deep + ' !important}' +
        '[class*="map-btn"],[class*="rsvp-send"],[class*="music-fab"]{background:' + main + ' !important;color:#fff !important;border-color:' + main + ' !important}' +
        '[class*="tl-ball"],[class*="tl-progress"]{background:' + main + ' !important}' +
        '[class*="invite-card"],[class*="addon-card"]{border-color:' + main + '55 !important;box-shadow:0 10px 30px ' + main + '22 !important}' +
        'body{background-color:' + soft + ' !important}';
    }
    if (Array.isArray(ae.images) && ae.images.length) {
      var imgs = [].slice.call(document.querySelectorAll('img')).filter(function (img) {
        if (img.closest && img.closest('#svAiChatRoot, #svBuddyRoot, #invito-order-bar')) return false;
        var r = img.getBoundingClientRect();
        return (r.width >= 40 && r.height >= 40) || /hero|portrait|cover|gate|bg/i.test(img.src || '');
      });
      ae.images.forEach(function (im) {
        if (imgs[im.index] && im.dataUrl) imgs[im.index].src = im.dataUrl;
      });
    }
  }

  function applyStructuredData() {
    if (!structuredData) return;
    var s = structuredData;
    var hasAr = function (v) { return /[\u0600-\u06FF]/.test(String(v || '')); };
    var hasEn = function (v) { return /[A-Za-z]/.test(String(v || '')) && !hasAr(v); };

    // تحديث عنوان الصفحة <title> والأسماء المدمجة
    if (s.firstName || s.secondName) {
      var pairAr = [s.firstName, s.secondName].filter(Boolean).join(' & ');
      if (pairAr) {
        try {
          if (document.title) {
            document.title = pairs.reduce(function (acc, p) { return acc.replace(p.re, p.to); }, document.title);
          }
        } catch (e) {}
        ['#budNames', '.couple-names', '.pair-names', '.nv-bi-ar', '[class*="invite-names"]'].forEach(function (sel) {
          document.querySelectorAll(sel).forEach(function (el) { el.textContent = pairAr; });
        });
      }
    }

    // تحديث حاويات الأسماء العالمية (مثل w1-splash-names, w1-portrait-names, w1-hero-couple-names)
    document.querySelectorAll('[class*="names"]').forEach(function (box) {
      var spans = box.querySelectorAll(':scope > .name, :scope > span.name');
      if (spans.length >= 2) {
        var cur0 = (spans[0].textContent || '').trim();
        if (hasAr(cur0)) {
          if (s.firstName && spans[0].textContent !== s.firstName) spans[0].textContent = s.firstName;
          if (s.secondName && spans[1].textContent !== s.secondName) spans[1].textContent = s.secondName;
        } else if (hasEn(cur0)) {
          if (s.englishFirst && spans[0].textContent !== s.englishFirst) spans[0].textContent = s.englishFirst;
          if (s.englishSecond && spans[1].textContent !== s.englishSecond) spans[1].textContent = s.englishSecond;
        }
      }
    });

    // الأسماء العربية (الأول / الثاني)
    if (s.firstName) {
      ['#gateGroom', '#heroGroom', '#groomName', '[data-field="firstName"]', '.groom-name'].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) { el.textContent = s.firstName; });
      });
    }
    if (s.secondName) {
      ['#gateBride', '#heroBride', '#brideName', '[data-field="secondName"]', '.bride-name'].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) { el.textContent = s.secondName; });
      });
    }

    // الاسم بالإنجليزي
    var engCombined = [s.englishFirst, s.englishSecond].filter(Boolean).join(' & ');
    if (engCombined) {
      ['#heroRoman', '.hero__roman', '[data-field="englishNames"]', '.couple-en'].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) {
          el.textContent = engCombined;
          el.hidden = false;
          el.style.display = '';
        });
      });
    }

    // المكان والعنوان
    if (s.venueName) {
      ['[class*="venue-name"]', '[id*="venueName"]', '[id*="hallName"]', '.venue__name', '.hall-name'].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) { el.textContent = s.venueName; });
      });
    }
    if (s.venueAddress) {
      ['[class*="venue-address"]', '[id*="venueAddress"]', '.venue__address'].forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) { el.textContent = s.venueAddress; });
      });
    }

    // تحديث نص التاريخ إن وُجد
    if (s.eventDateTime) {
      var targetMs = new Date(s.eventDateTime).getTime();
      if (!isNaN(targetMs)) {
        try {
          var dt = new Date(targetMs);
          var arDate = dt.toLocaleDateString('ar-IQ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
          var arTime = dt.toLocaleTimeString('ar-IQ', { hour: 'numeric', minute: '2-digit' });
          ['#gateDate', '#heroDate', '.event-date'].forEach(function (sel) {
            document.querySelectorAll(sel).forEach(function (el) { el.textContent = arDate; });
          });
          document.querySelectorAll('[class*="venue-time"]').forEach(function (el) { el.textContent = arDate + ' — الساعة ' + arTime; });
          document.querySelectorAll('[class*="closing-foot"]').forEach(function (el) { el.textContent = dt.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' }); });
        } catch (e) {}
        startAutoCountdown(targetMs);
      }
    }

    // تحديث برنامج الحفل (وقت + كلام)
    if (Array.isArray(s.schedule) && s.schedule.length) {
      var rows = document.querySelectorAll('[class*="tl-item"], .timeline__item, .schedule__item, .program-item, .prog-item, #programList > li, .timeline > li');
      if (rows.length) {
        rows.forEach(function (row, idx) {
          var item = s.schedule[idx];
          if (!item) { row.style.display = 'none'; return; }
          row.style.display = '';
          var tEl = row.querySelector('[class*="tl-time"], .timeline__time, .schedule__time, .program-time, .prog-time, time, .time, [data-time]');
          var lEl = row.querySelector('[class*="tl-event"], .timeline__title, .timeline__label, .schedule__title, .program-label, .prog-title, .title, h3, h4, p, [data-label]');
          if (tEl && item.time) tEl.textContent = item.time;
          if (lEl && item.label) lEl.textContent = item.label;
        });
      }
    }
  }

  var autoCdTimer = null;
  function startAutoCountdown(targetMs) {
    if (autoCdTimer) clearInterval(autoCdTimer);
    function pad(n) { return String(Math.max(0, Math.floor(n))).padStart(2, '0'); }
    function tick() {
      var diff = Math.max(0, targetMs - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var sec = Math.floor((diff % 60000) / 1000);

      var dayEls = document.querySelectorAll('#cD, #cdD, #cdDays, #days, [data-cd="days"], [data-countdown="days"]');
      var hrEls = document.querySelectorAll('#cH, #cdH, #cdHours, #hours, [data-cd="hours"], [data-countdown="hours"]');
      var minEls = document.querySelectorAll('#cM, #cdM, #cdMins, #cdMinutes, #minutes, [data-cd="minutes"], [data-countdown="minutes"]');
      var secEls = document.querySelectorAll('#cS, #cdS, #cdSecs, #cdSeconds, #seconds, [data-cd="seconds"], [data-countdown="seconds"]');

      dayEls.forEach(function (el) { el.textContent = pad(d); });
      hrEls.forEach(function (el) { el.textContent = pad(h); });
      minEls.forEach(function (el) { el.textContent = pad(m); });
      secEls.forEach(function (el) { el.textContent = pad(sec); });
    }
    tick();
    autoCdTimer = setInterval(tick, 1000);
  }

  function fixText(node) {
    var v = node.nodeValue;
    if (written.get(node) === v) return;
    var lead = (v.match(/^\s*/) || [''])[0], trail = (v.match(/\s*$/) || [''])[0];
    var core = norm(v);
    if (!core) return;
    var out = core;
    if (Object.prototype.hasOwnProperty.call(textMap, core)) out = textMap[core];
    pairs.forEach(function (p) { out = out.replace(p.re, p.to); });
    if (out !== core) {
      var nv = lead + out + trail;
      written.set(node, nv);
      node.nodeValue = nv;
    }
  }

  function isWordSplitEl(el) {
    if (!el || !el.children || el.children.length < 2) return false;
    for (var i = 0; i < el.children.length; i++) {
      var c = el.children[i];
      if (c.tagName !== 'SPAN' || !c.classList || !c.classList.contains('w')) return false;
    }
    return true;
  }

  function fixWordSplit(el) {
    var cur = norm(el.textContent || '');
    if (!cur || written.get(el) === cur) return;
    var out = cur;
    if (Object.prototype.hasOwnProperty.call(textMap, cur)) out = textMap[cur];
    pairs.forEach(function (p) { out = out.replace(p.re, p.to); });
    if (out === cur) return;
    written.set(el, norm(out));
    var parts = String(out).split(/(\s+)/);
    el.textContent = '';
    var idx = 0;
    parts.forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); return; }
      var sp = document.createElement('span');
      sp.className = 'w';
      sp.style.setProperty('--i', String(idx++));
      sp.textContent = part;
      el.appendChild(sp);
    });
  }

  var ATTRS = ['src', 'poster', 'href', 'data-src'];
  function reload(el) {
    var tag = el.tagName;
    if (tag === 'SOURCE' && el.parentNode && el.parentNode.load) { try { el.parentNode.load(); } catch (e) {} }
    else if ((tag === 'VIDEO' || tag === 'AUDIO') && el.load) { try { el.load(); } catch (e) {} }
  }
  function fixEl(el) {
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (v == null) return;
      var base = origAttr.get(el) || {};
      var orig = base[a] != null ? base[a] : v;
      if (Object.prototype.hasOwnProperty.call(assetMap, orig)) {
        if (base[a] == null) { base[a] = orig; origAttr.set(el, base); }
        if (v !== assetMap[orig]) { el.setAttribute(a, assetMap[orig]); if (a === 'src') reload(el); }
      }
    });
    var st = el.getAttribute && el.getAttribute('style');
    if (st && st.indexOf('url(') > -1) {
      var ns = st;
      Object.keys(assetMap).forEach(function (k) { if (ns.indexOf(k) > -1) ns = ns.split(k).join(assetMap[k]); });
      if (ns !== st) el.setAttribute('style', ns);
    }
  }
  function fixStyleTag(el) {
    var css = el.textContent, ns = css;
    Object.keys(assetMap).forEach(function (k) { if (ns.indexOf(k) > -1) ns = ns.split(k).join(assetMap[k]); });
    if (ns !== css) el.textContent = ns;
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.id === 'da3wa-democta' || (root.classList && root.classList.contains('invito-order-bar'))) return;
    var tag = root.tagName;
    if (tag === 'SCRIPT' || tag === 'NOSCRIPT') return;
    if (tag === 'STYLE') { fixStyleTag(root); return; }
    fixEl(root);
    if (isWordSplitEl(root)) { fixWordSplit(root); return; }
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  function isNextApp() {
    return !!(window.__next_f || document.querySelector('script[src*="/_next/"]'));
  }

  // التقاط أسماء الحضور من نموذج RSVP داخل الدعوة (للدعوات الحقيقية فقط ?c=)
  function setupGuestCapture() {
    if (!slug) return;
    var sent = {};
    function norm(s){ return String(s||'').replace(/\s+/g,' ').trim(); }
    function valOf(el){ return el ? norm(el.value || el.textContent || '') : ''; }
    function pickBy(root, selectors){
      for (var i=0;i<selectors.length;i++){
        try {
          var el = root.querySelector(selectors[i]);
          var v = valOf(el);
          if (v) return v;
        } catch(e) {}
      }
      return '';
    }
    function pickName(root){
      var name = pickBy(root, [
        'input[name="name"]','input[name="fullName"]','input[name="guestName"]','input[name="guest_name"]',
        'input[placeholder*="الاسم"]','input[placeholder*="اسم"]','input[aria-label*="اسم"]',
        '[data-field="name"] input','[data-name="name"] input'
      ]);
      if (name) return name;
      var sels = ['input[type="text"]','input:not([type])','textarea'];
      for (var i=0;i<sels.length;i++){
        var els = root.querySelectorAll(sels[i]);
        for (var j=0;j<els.length;j++){
          var el = els[j];
          var tp = (el.getAttribute('type')||'text').toLowerCase();
          if (tp === 'hidden' || tp === 'submit' || tp === 'button' || tp === 'checkbox' || tp === 'radio') continue;
          var v = valOf(el);
          var ph = norm(el.getAttribute('placeholder')||'');
          if (/هاتف|phone|جوال|email|بريد|عدد|count|note|message|تهنئ|رسالة/i.test(ph)) continue;
          if (v && v.length >= 2) return v;
        }
      }
      return '';
    }
    function pickCount(root){
      function num(v){
        var n = parseInt(String(v||'').replace(/[^\d]/g,''), 10);
        return (n > 0 && n < 100) ? n : 0;
      }
      var count = pickBy(root, [
        'input[name="count"]','input[name="guests"]','input[name="attendanceCount"]','input[name="guestCount"]','input[name="persons"]','input[name="number"]',
        'select[name="count"]','select[name="guests"]','select[name="attendanceCount"]','select[name="persons"]','select[name="number"]',
        'input[placeholder*="عدد"]','input[aria-label*="عدد"]','select[aria-label*="عدد"]',
        '#da3wa-count','[id*="count"] input','[class*="count"] input','[data-count]'
      ]);
      var n = num(count);
      if (n) return Math.min(50, n);

      // select elements: pick selected option value/number
      var selects = root.querySelectorAll('select');
      for (var i=0;i<selects.length;i++){
        var sv = selects[i].value || (selects[i].options && selects[i].selectedIndex >= 0 ? selects[i].options[selects[i].selectedIndex].text : '');
        var sn = num(sv);
        if (sn && /عدد|count|guest|person|حضور|أفراد|اشخاص/i.test((selects[i].name||'') + ' ' + (selects[i].id||'') + ' ' + (selects[i].getAttribute('aria-label')||''))) return Math.min(50,sn);
      }

      // common counter UI: minus [number] plus
      var counterCandidates = root.querySelectorAll('[id*="count"],[class*="count"],[id*="qty"],[class*="qty"],[id*="guest"],[class*="guest"],.counter,.stepper');
      for (var j=0;j<counterCandidates.length;j++){
        var el = counterCandidates[j];
        if (el.tagName === 'SELECT' || el.tagName === 'INPUT') continue;
        var txt = norm(el.textContent||'');
        if (/^\d{1,2}$/.test(txt)) { var cn = num(txt); if (cn) return Math.min(50, cn); }
      }

      // look around "عدد" label
      var labels = root.querySelectorAll('label,div,span,p,button');
      for (var k=0;k<labels.length;k++){
        var tx = norm(labels[k].textContent||'');
        if (tx.length < 2 || tx.length > 60) continue;
        if (/عدد|كم شخص|المرافقين|الحضور|عدد الأشخاص|عدد الحضور/.test(tx)) {
          // check nearby input/select/value
          var parent = labels[k].parentElement || root;
          var inp = parent.querySelector('input[type="number"],input[type="text"],input:not([type]),select');
          if (inp) { var n2 = num(inp.value); if (n2) return Math.min(50,n2); }
          // check sibling number display
          var nodes = parent.querySelectorAll('span,div,b,strong');
          for (var m=0;m<nodes.length;m++){
            var t2 = norm(nodes[m].textContent||'');
            if (/^\d{1,2}$/.test(t2)) { var n3 = num(t2); if (n3) return Math.min(50,n3); }
          }
        }
      }

      // last resort: numeric input/select with small value
      var nums = root.querySelectorAll('input[type="number"]');
      for (var q=0;q<nums.length;q++){ var nn=num(nums[q].value); if (nn) return Math.min(50,nn); }
      for (var r=0;r<selects.length;r++){ var nn2=num(selects[r].value); if (nn2 && nn2 <= 20) return Math.min(50,nn2); }

      return 1;
    }
    function pickStatus(root){
      var active = root.querySelector('[aria-pressed="true"],.active,.selected,.is-active,input[type="radio"]:checked');
      if (active) {
        var txt = norm(active.textContent || active.value || (active.getAttribute && (active.getAttribute('aria-label')||'')) || '');
        if (/اعتذار|لا|decline|no|رفض/i.test(txt)) return 'no';
        if (/ربما|maybe/i.test(txt)) return 'maybe';
        if (/حضور|نعم|yes|confirm|موافق/i.test(txt)) return 'confirmed';
      }
      return 'confirmed';
    }
    function pickNote(root){
      var note = pickBy(root, [
        'textarea[name="message"]','textarea[name="note"]','textarea[name="greeting"]','textarea[name="congrats"]','textarea[name="comment"]',
        'input[name="message"]','input[name="note"]','input[name="greeting"]',
        'textarea[placeholder*="تهن"]','textarea[placeholder*="رسالة"]','textarea[placeholder*="ملاحظة"]','textarea[placeholder*="كلمة"]',
        'input[placeholder*="تهن"]','input[placeholder*="رسالة"]','input[placeholder*="ملاحظة"]','input[placeholder*="كلمة"]',
        '[data-field="message"] textarea','[data-field="message"] input'
      ]);
      if (note) return note;
      var textareas = root.querySelectorAll('textarea');
      for (var i=0;i<textareas.length;i++){
        var v = valOf(textareas[i]);
        if (v) return v;
      }
      return '';
    }
    function sendGuest(name, root){
      name = norm(name);
      if (!name || name.length < 2) return;
      var status = pickStatus(root||document);
      var count = pickCount(root||document);
      var note = pickNote(root||document);
      var key = (name + '|' + status + '|' + count + '|' + note).toLowerCase();
      var now = Date.now();
      if (sent[key] && (now - sent[key]) < 8000) return;
      sent[key] = now;
      var payload = { c: slug, name: name, count: count, status: status, note: note };
      try {
        fetch('/api/guests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(function(){});
      } catch(e) {}
    }
    function findRoot(el){
      if (!el || !el.closest) return document;
      return el.closest('#da3wa-rsvp, [data-rsvp], .rsvp, [class*="rsvp"], form, section') || document;
    }
    function handleTrigger(target){
      var root = findRoot(target);
      var name = pickName(root);
      if (!name) name = pickName(document);
      if (name) sendGuest(name, root);
    }
    document.addEventListener('click', function(e){
      var btn = e.target && e.target.closest ? e.target.closest('button, [role="button"], input[type="submit"], a') : null;
      if (!btn) return;
      var txt = norm(btn.textContent || btn.value || '');
      var inRsvp = !!(btn.closest && btn.closest('#da3wa-rsvp, [data-rsvp], .rsvp, [class*="rsvp"]'));
      var looksSubmit = /تأكيد|ارسال|إرسال|send|submit|rsvp|حضور|سجل|confirm|أرسل/i.test(txt) || /submit|confirm|send/i.test(btn.className||'') || /submit|confirm|send/i.test(btn.id||'');
      if (inRsvp || looksSubmit) {
        setTimeout(function(){ handleTrigger(btn); }, 80);
        setTimeout(function(){ handleTrigger(btn); }, 1000);
      }
    }, true);
    document.addEventListener('submit', function(e){
      var form = e.target;
      var root = form && form.closest ? (form.closest('#da3wa-rsvp, [data-rsvp], .rsvp, [class*="rsvp"]') || form) : document;
      setTimeout(function(){
        var name = pickName(root);
        if (!name) name = pickName(document);
        if (name) sendGuest(name, root);
      }, 80);
    }, true);
  }

  function start() {
    build();
    setupGuestCapture();
    var any = Object.keys(textMap).length || Object.keys(assetMap).length || pairs.length || !!structuredData || !!aiEditsData;
    var t0 = Date.now(), began = false;
    function waitReady(cb) {
      if (isNextApp()) {
        if ((document.readyState === 'complete' && hydrated()) || Date.now() - t0 > 3500) { setTimeout(cb, 60); return; }
      } else {
        if (domReady || Date.now() - t0 > 2500) { setTimeout(cb, 30); return; }
      }
      setTimeout(function () { waitReady(cb); }, 40);
    }
    if (!any) {
      waitReady(reveal);
      return;
    }
    var queued = false, busy = false;
    function run() { queued = false; busy = true; walk(document.documentElement); applyStructuredData(); applyAiEdits(); busy = false; }
    function schedule() { if (queued || busy) return; queued = true; requestAnimationFrame(run); }
    // ننتظر انتهاء تهيئة React حتى لا يحدث تعارض مع HTML الأصلي
    function hydrated() {
      return [document, document.documentElement, document.body].some(function (n) {
        return n && Object.keys(n).some(function (k) { return k.indexOf('__reactContainer') === 0 || k.indexOf('__reactFiber') === 0; });
      });
    }
    function begin() {
      if (began) return; began = true;
      run(); reveal();
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['style']) });
      setTimeout(run, 800);
      setTimeout(function () { applyStructuredData(); applyAiEdits(); }, 1500);
    }
    waitReady(begin);
  }
})();
