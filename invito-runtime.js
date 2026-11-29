/* INVITO runtime — يطبّق بيانات قاعدة البيانات على أي قالب أو صفحة.
   - القالب العادي:      /templates/<id>/frame/            (يقرأ تعديلات القالب من site-data.json)
   - دعوة زبون:          /templates/<id>/frame/?c=<slug>   (يضيف فوقها تعديلات الزبون من i-data/<slug>.json)
   - صفحات الموقع:       /  و  /templates/                 (يقرأ site-data.json > pages)
   شكل التعديلات:  { texts:{الأصل:الجديد}, assets:{المسار الأصلي:الجديد}, replace:[{from,to}] }  */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  var slug = (qs.get('c') || '').replace(/[^a-zA-Z0-9_-]/g, '');
  var path = location.pathname.replace(/\/index\.html$/, '/');
  var m = path.match(/\/templates\/([^\/]+)\/(?:frame\/?)?$/);
  var pageKey = m ? null : (path === '/' || path === '' ? 'index.html' : path === '/templates/' || path === '/templates' ? 'templates/index.html' : null);
  var tplId = m ? m[1] : null;
  if (!tplId && !pageKey) return;

  var hide = document.createElement('style');
  hide.id = 'invito-hide';
  hide.textContent = 'html{visibility:hidden!important}';
  (document.head || document.documentElement).appendChild(hide);
  var shown = false;
  function reveal() { if (shown) return; shown = true; if (hide.parentNode) hide.parentNode.removeChild(hide); }
  setTimeout(reveal, 4500);

  var layers = [];            // كل طبقة: {texts, assets, replace}
  var written = new WeakMap(); // عقدة نصية -> آخر قيمة كتبناها (يمنع التكرار)
  var origAttr = new WeakMap();

  function getJSON(u) {
    return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }

  var jobs = [getJSON('/api/site-data').catch(function () { return getJSON('/site-data.json'); }).catch(function () { return null; })];
  if (slug) jobs.push(getJSON('/api/invitation?c=' + slug).catch(function () { return getJSON('/i-data/' + slug + '.json'); }).catch(function () { return null; }));
  Promise.all(jobs).then(function (res) {
    var db = res[0], inv = res[1];
    if (db) {
      if (tplId) { var t = (db.templates || []).filter(function (x) { return x.id === tplId; })[0]; if (t) layers.push(t); }
      else if (db.pages && db.pages[pageKey]) layers.push(db.pages[pageKey]);
    }
    if (inv && inv.active !== false) layers.push(inv);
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
    var tag = root.tagName;
    if (tag === 'SCRIPT' || tag === 'NOSCRIPT') return;
    if (tag === 'STYLE') { fixStyleTag(root); return; }
    fixEl(root);
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  function start() {
    build();
    var any = Object.keys(textMap).length || Object.keys(assetMap).length || pairs.length;
    if (!any) { reveal(); return; }
    var queued = false, busy = false;
    function run() { queued = false; busy = true; walk(document.documentElement); busy = false; }
    function schedule() { if (queued || busy) return; queued = true; requestAnimationFrame(run); }
    // ننتظر انتهاء تهيئة React حتى لا يحدث تعارض مع HTML الأصلي
    function hydrated() {
      return [document, document.documentElement, document.body].some(function (n) {
        return n && Object.keys(n).some(function (k) { return k.indexOf('__reactContainer') === 0 || k.indexOf('__reactFiber') === 0; });
      });
    }
    var t0 = Date.now(), began = false;
    function begin() {
      if (began) return; began = true;
      run(); reveal();
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['style']) });
      setTimeout(run, 800);
    }
    (function poll() {
      if ((document.readyState === 'complete' && hydrated()) || Date.now() - t0 > 3500) { setTimeout(begin, 60); return; }
      setTimeout(poll, 50);
    })();
  }
})();
