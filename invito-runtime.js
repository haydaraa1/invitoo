/* INVITO runtime — يطبّق بيانات قاعدة البيانات على أي قالب أو صفحة.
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

  if (slug || preview) {
    var noCta = document.createElement('style');
    noCta.id = 'invito-nocta';
    noCta.textContent = '#da3wa-democta,.invito-order-bar{display:none!important}';
    (document.head || document.documentElement).appendChild(noCta);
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

  var textMap = {}, assetMap = {}, pairs = [];
  function build() {
    layers.forEach(function (L) {
      Object.keys(L.texts || {}).forEach(function (k) { textMap[norm(k)] = L.texts[k]; });
      Object.keys(L.assets || {}).forEach(function (k) { if (L.assets[k]) assetMap[k] = L.assets[k]; else delete assetMap[k]; });
      (L.replace || []).forEach(function (p) { if (p && p.from) pairs.push({ re: fuzzy(p.from), to: p.to || '' }); });
    });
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

  function start() {
    build();
    var any = Object.keys(textMap).length || Object.keys(assetMap).length || pairs.length;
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
    function run() { queued = false; busy = true; walk(document.documentElement); busy = false; }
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
    }
    waitReady(begin);
  }
})();
