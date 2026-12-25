/* SEVORA — AI Design Assistant Chat (inside every template)
   Allows customers to customize COLORS, TEXTS, and IMAGES in real time
   via natural Arabic/English chat commands or quick action chips. */
(function () {
  'use strict';
  if (window.__svAiChatMounted) return;
  var qs = new URLSearchParams(location.search);
  // Show on template pages (public & order/admin preview); hide on final guest link (?c=)
  if (qs.get('c')) return;
  var path = location.pathname.replace(/\/index\.html$/, '/');
  var isOrderPage = /\/order\.html$/i.test(path);
  var m = path.match(/\/templates\/([^\/]+)(?:\/(?:frame\/?)?)?$/);
  if (!isOrderPage && !m) return;
  var tplId = isOrderPage ? (qs.get('tpl') || qs.get('t') || 'order') : decodeURIComponent(m[1]);
  if (!tplId || tplId === 'templates') return;
  window.__svAiChatMounted = true;

  var COLORS = [
    { re: /بنفسج|لافندر|موف|purple|violet|lavender/i, name: 'بنفسجي ملكي', main: '#7C4DFF', deep: '#4C2680', soft: '#F3EEFC' },
    { re: /ذهب|ذهبي|gold/i, name: 'ذهبي فاخر', main: '#C49A45', deep: '#7A5B1A', soft: '#FBF5E6' },
    { re: /ورد|زهري|بينك|pink|rose/i, name: 'وردي ناعم', main: '#DB2777', deep: '#831843', soft: '#FDF2F8' },
    { re: /ازرق|أزرق|كحلي|سماوي|blue|navy/i, name: 'أزرق ملكي', main: '#2563EB', deep: '#1E3A8A', soft: '#EFF6FF' },
    { re: /اخضر|أخضر|زمرد|زيتون|green|emerald/i, name: 'زمردي أنيق', main: '#059669', deep: '#064E3B', soft: '#ECFDF5' },
    { re: /احمر|أحمر|عنابي|خمري|red|burgundy|maroon/i, name: 'عنابي دافئ', main: '#B91C1C', deep: '#7F1D1D', soft: '#FEF2F2' },
    { re: /اسود|أسود|داكن|ليلي|black|dark/i, name: 'أسود فاخر', main: '#1F2937', deep: '#030712', soft: '#F3F4F6' },
    { re: /فضي|رمادي|سلفر|silver|gray|grey/i, name: 'فضي هادئ', main: '#64748B', deep: '#334155', soft: '#F1F5F9' },
    { re: /تيفاني|تركواز|فيروز|teal|turquoise/i, name: 'تركواز راقي', main: '#0D9488', deep: '#115E59', soft: '#F0FDFA' },
    { re: /برتقالي|خوخي|مشمش|orange|peach/i, name: 'خوخي دافئ', main: '#EA580C', deep: '#9A3412', soft: '#FFF7ED' }
  ];

  var STORAGE_KEY = 'sv_ai_edits_' + tplId;
  var backup = { styles: [], texts: [], imgs: [] };

  function loadSavedEdits() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            theme: parsed.theme || null,
            texts: Array.isArray(parsed.texts) ? parsed.texts : [],
            images: Array.isArray(parsed.images) ? parsed.images : []
          };
        }
      }
    } catch (e) {}
    return { theme: null, texts: [], images: [] };
  }

  function saveEdits(ed) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ed));
      window.dispatchEvent(new CustomEvent('sv-ai-edits-changed', { detail: { tplId: tplId, edits: ed } }));
    } catch (e) {}
  }

  function clearSavedEdits() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('sv-ai-edits-changed', { detail: { tplId: tplId, edits: { theme: null, texts: [], images: [] } } }));
    } catch (e) {}
  }

  window.__svGetAiEdits = function () { return loadSavedEdits(); };
  window.__svClearAiEdits = function () { resetAll(); };

  function applyColorTheme(main, deep, soft, name, skipSave) {
    var root = document.documentElement;
    ['--gold', '--primary', '--accent', '--w1-gold', '--w1-accent', '--brand', '--theme-color'].forEach(function (v) {
      root.style.setProperty(v, main);
    });
    ['--gold-d', '--gold-deep', '--w1-gold-deep', '--primary-dark', '--ink'].forEach(function (v) {
      root.style.setProperty(v, deep);
    });
    ['--bg', '--w1-bg'].forEach(function (v) {
      root.style.setProperty(v, soft);
    });

    var id = 'svAiThemeStyle';
    var st = document.getElementById(id);
    if (!st) {
      st = document.createElement('style');
      st.id = id;
      document.head.appendChild(st);
    }
    st.textContent =
      ':root{--sv-ai-main:' + main + ';--sv-ai-deep:' + deep + ';--sv-ai-soft:' + soft + '}' +
      'h1,h2,h3,[class*="eyebrow"],[class*="venue-name"],[class*="tl-time"],[class*="closing-names"],[class*="invite-names"]{color:' + deep + ' !important}' +
      '[class*="map-btn"],[class*="rsvp-send"],[class*="music-fab"]{background:' + main + ' !important;color:#fff !important;border-color:' + main + ' !important}' +
      '[class*="tl-ball"],[class*="tl-progress"]{background:' + main + ' !important}' +
      '[class*="invite-card"],[class*="addon-card"]{border-color:' + main + '55 !important;box-shadow:0 10px 30px ' + main + '22 !important}' +
      'body{background-color:' + soft + ' !important}';

    if (!skipSave) {
      var ed = loadSavedEdits();
      ed.theme = { name: name || main, main: main, deep: deep, soft: soft };
      saveEdits(ed);
    }
  }

  function replaceAnyText(from, to, skipSave) {
    from = String(from || '').trim();
    to = String(to || '').trim();
    if (!from || !to) return 0;
    var count = 0;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    var skipRe = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT)$/;
    while ((n = w.nextNode())) {
      var p = n.parentElement;
      if (!p || skipRe.test(p.tagName)) continue;
      if (p.closest && p.closest('#svAiChatRoot, #invito-order-bar, #svBuddyRoot')) continue;
      if (n.nodeValue && n.nodeValue.indexOf(from) !== -1) {
        backup.texts.push({ node: n, orig: n.nodeValue });
        n.nodeValue = n.nodeValue.split(from).join(to);
        count++;
      }
    }
    if (!skipSave && count > 0) {
      var ed = loadSavedEdits();
      var existing = ed.texts.filter(function (x) { return x.from !== from; });
      existing.push({ from: from, to: to });
      ed.texts = existing;
      saveEdits(ed);
    }
    return count;
  }

  function listTemplateImages() {
    var imgs = [].slice.call(document.querySelectorAll('img')).filter(function (img) {
      if (img.closest && img.closest('#svAiChatRoot, #svBuddyRoot, #invito-order-bar')) return false;
      var r = img.getBoundingClientRect();
      return (r.width >= 40 && r.height >= 40) || /hero|portrait|cover|gate|bg/i.test(img.src || '');
    });
    return imgs;
  }

  function resetAll() {
    var st = document.getElementById('svAiThemeStyle');
    if (st) st.remove();
    backup.texts.forEach(function (t) { try { t.node.nodeValue = t.orig; } catch (e) {} });
    backup.texts = [];
    backup.imgs.forEach(function (im) { try { im.el.src = im.orig; } catch (e) {} });
    backup.imgs = [];
    clearSavedEdits();
  }

  function applySavedEditsOnLoad() {
    var ed = loadSavedEdits();
    if (ed.theme && ed.theme.main) {
      applyColorTheme(ed.theme.main, ed.theme.deep || ed.theme.main, ed.theme.soft || '#FAF8FF', ed.theme.name, true);
    }
    if (!isOrderPage) {
      (ed.texts || []).forEach(function (t) { if (t && t.from && t.to) replaceAnyText(t.from, t.to, true); });
      if (Array.isArray(ed.images) && ed.images.length) {
        var list = listTemplateImages();
        ed.images.forEach(function (im) {
          var target = list[im.index];
          if (target && im.dataUrl) {
            backup.imgs.push({ el: target, orig: target.src });
            target.src = im.dataUrl;
          }
        });
      }
    }
  }

  function parseCommand(raw) {
    var txt = String(raw || '').trim();
    if (!txt) return { reply: 'اكتب لي ما تريد تغييره: اللون، النص، أو الصورة ✨' };

    // 1) استعادة الأصلي / تراجع
    if (/تراجع|اصلي|أصلي|استعادة|اعادة|إعادة|reset|undo/i.test(txt)) {
      resetAll();
      return { reply: 'تمت استعادة التصميم الأصلي للقالب بالكامل ↩️' };
    }

    // 2) تغيير الصورة
    if (/صوره|صورة|خلفية|خلفية|بورتريه|غلاف|image|photo|pic|background/i.test(txt)) {
      return { reply: 'اختر صورة من جهازك وسأضعها مباشرة داخل القالب:', showImagePicker: true };
    }

    // 3) تغيير اللون (كود Hex أو اسم لون)
    var hex = txt.match(/#[0-9a-fA-F]{6}/);
    if (hex) {
      applyColorTheme(hex[0], hex[0], '#FAF8FF', hex[0]);
      return { reply: 'تم تغيير لون القالب إلى ' + hex[0] + ' 🎨✨ (محفوظ بطلبك)' };
    }
    for (var i = 0; i < COLORS.length; i++) {
      if (COLORS[i].re.test(txt) && (/لون|ثيم|theme|color|خل|غير|غيّر|بدل|سوي|اريد|أريد/i.test(txt) || txt.length <= 16)) {
        applyColorTheme(COLORS[i].main, COLORS[i].deep, COLORS[i].soft, COLORS[i].name);
        return { reply: 'تم تغيير ألوان القالب إلى ' + COLORS[i].name + ' 🎨✨ (محفوظ بطلبك)' };
      }
    }

    // 4) استبدال نص بصيغة "غير X إلى Y" أو "بدل X بـ Y" أو "X -> Y"
    var rp = txt.match(/(?:غير|غيّر|بدل|بدّل|استبدل|change|replace)\s+(.+?)\s+(?:الى|إلى|بـ|ب|to|with)\s+(.+)/i);
    if (!rp) rp = txt.match(/(.+?)\s*(?:->|←|=>)\s*(.+)/);
    if (rp) {
      var from = rp[1].replace(/^(الاسم|كلمة|نص|النص)\s+/, '').trim();
      var to = rp[2].trim();
      var n = replaceAnyText(from, to);
      if (n > 0) return { reply: 'تم تغيير «' + from + '» إلى «' + to + '» في ' + n + ' مكان داخل القالب ✅' };
      return { reply: 'لم أجد النص «' + from + '» حرفياً داخل القالب. تأكد من كتابته كما يظهر أمامك.' };
    }

    return {
      reply: 'أقدر أساعدك فوراً! جرب تكتب:\n• «غير اللون إلى ذهبي»\n• «غير أحمد إلى علي»\n• «غير الصورة»\n• «تراجع» للعودة للأصلي ✨'
    };
  }

  function mount() {
    if (!document.body || document.getElementById('svAiChatRoot')) return;

    var style = document.createElement('style');
    style.id = 'svAiChatStyle';
    style.textContent = [
      '#svAiChatRoot{position:fixed;bottom:82px;right:16px;z-index:2147482000;font-family:Tajawal,"Segoe UI",sans-serif;direction:rtl}',
      '#svAiFab{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:11px 16px;background:linear-gradient(135deg,#8B5CF6,#6D28D9);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 12px 28px rgba(109,40,217,.38);border:1.5px solid rgba(255,255,255,.55);transition:transform .18s}',
      '#svAiFab:hover{transform:translateY(-2px) scale(1.03)}',
      '#svAiPanel{position:fixed;bottom:136px;right:16px;width:min(340px,calc(100vw - 32px));max-height:min(480px,68vh);background:rgba(255,255,255,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(124,77,255,.22);border-radius:24px;box-shadow:0 22px 58px rgba(31,18,53,.28);display:none;flex-direction:column;overflow:hidden}',
      '#svAiPanel.open{display:flex}',
      '.svai-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:linear-gradient(135deg,#4C2680,#7C4DFF);color:#fff}',
      '.svai-hd b{font-size:14px}.svai-hd small{display:block;font-size:11px;opacity:.85}',
      '.svai-x{border:0;background:rgba(255,255,255,.18);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px}',
      '.svai-chips{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid rgba(124,77,255,.12);background:#FAF8FF}',
      '.svai-chip{border:1px solid rgba(124,77,255,.25);background:#fff;color:#4C2680;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer}',
      '.svai-chip:hover{background:#EDE9FE}',
      '.svai-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}',
      '.svai-m{max-width:86%;padding:9px 12px;border-radius:16px;font-size:13px;line-height:1.55;white-space:pre-line}',
      '.svai-m.bot{align-self:flex-start;background:#F3EEFC;color:#2B1B47;border-bottom-right-radius:4px}',
      '.svai-m.usr{align-self:flex-end;background:linear-gradient(135deg,#8B5CF6,#6D28D9);color:#fff;border-bottom-left-radius:4px}',
      '.svai-up{margin-top:8px;display:inline-flex;align-items:center;gap:6px;background:#7C4DFF;color:#fff;border:0;border-radius:10px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer}',
      '.svai-swatches{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
      '.svai-sw{width:24px;height:24px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.2);cursor:pointer}',
      '.svai-form{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(124,77,255,.14);background:#fff}',
      '.svai-form input{flex:1;border:1.5px solid rgba(124,77,255,.22);border-radius:999px;padding:8px 13px;font-size:13px;outline:none}',
      '.svai-form input:focus{border-color:#7C4DFF}',
      '.svai-send{border:0;border-radius:999px;padding:0 15px;background:linear-gradient(135deg,#8B5CF6,#6D28D9);color:#fff;font-weight:800;font-size:13px;cursor:pointer}'
    ].join('');
    document.head.appendChild(style);

    var root = document.createElement('div');
    root.id = 'svAiChatRoot';
    root.innerHTML =
      '<div id="svAiPanel" role="dialog" aria-label="مساعد الذكاء الاصطناعي">' +
        '<div class="svai-hd"><div><b>✨ مصمم SEVORA الذكي</b><small>عدّل الألوان والكتابة والصور فوراً</small></div><button class="svai-x" id="svAiClose" type="button">×</button></div>' +
        '<div class="svai-chips">' +
          '<button type="button" class="svai-chip" data-c="color">🎨 تغيير اللون</button>' +
          '<button type="button" class="svai-chip" data-c="text">✍️ تغيير النص</button>' +
          '<button type="button" class="svai-chip" data-c="img">🖼️ تغيير الصورة</button>' +
          '<button type="button" class="svai-chip" data-c="reset">↩️ الأصلي</button>' +
        '</div>' +
        '<div class="svai-msgs" id="svAiMsgs"></div>' +
        '<form class="svai-form" id="svAiForm">' +
          '<input id="svAiIn" type="text" placeholder="اكتب مثلاً: غير اللون إلى ذهبي..." autocomplete="off">' +
          '<button class="svai-send" type="submit">إرسال</button>' +
        '</form>' +
        '<input id="svAiFile" type="file" accept="image/*" style="display:none">' +
      '</div>' +
      '<button id="svAiFab" type="button">✨ عدّل بالذكاء الاصطناعي</button>';
    document.body.appendChild(root);

    var panel = document.getElementById('svAiPanel');
    var msgs = document.getElementById('svAiMsgs');
    var input = document.getElementById('svAiIn');
    var fileIn = document.getElementById('svAiFile');
    var pendingImgIndex = 0;

    function addMsg(text, who, extraEl) {
      var d = document.createElement('div');
      d.className = 'svai-m ' + who;
      d.textContent = text;
      if (extraEl) d.appendChild(extraEl);
      msgs.appendChild(d);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function showColorPalette() {
      var wrap = document.createElement('div');
      wrap.className = 'svai-swatches';
      COLORS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'svai-sw';
        b.style.background = c.main;
        b.title = c.name;
        b.onclick = function () {
          applyColorTheme(c.main, c.deep, c.soft, c.name);
          addMsg('تم تطبيق اللون: ' + c.name + ' 🎨✨ (محفوظ بطلبك)', 'bot');
        };
        wrap.appendChild(b);
      });
      addMsg('اختر اللون الذي تحبه أو اكتب اسمه:', 'bot', wrap);
    }

    function showImagePicker() {
      var list = listTemplateImages();
      var wrap = document.createElement('div');
      if (!list.length) {
        wrap.textContent = 'لم أجد صوراً قابلة للتبديل في هذه الصفحة.';
        addMsg('تنبيه:', 'bot', wrap);
        return;
      }
      list.slice(0, 4).forEach(function (img, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'svai-up';
        b.style.marginInlineEnd = '6px';
        b.textContent = '📤 استبدال صورة #' + (i + 1);
        b.onclick = function () { pendingImgIndex = i; fileIn.click(); };
        wrap.appendChild(b);
      });
      addMsg('اختر الصورة التي تريد تبديلها من جهازك:', 'bot', wrap);
    }

    fileIn.onchange = function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = reader.result;
        var list = listTemplateImages();
        var target = list[pendingImgIndex];
        if (target) {
          backup.imgs.push({ el: target, orig: target.src });
          target.src = dataUrl;
        }
        var ed = loadSavedEdits();
        ed.images = (ed.images || []).filter(function (x) { return x.index !== pendingImgIndex; });
        ed.images.push({ index: pendingImgIndex, dataUrl: dataUrl });
        saveEdits(ed);
        addMsg('تم حفظ الصورة #' + (pendingImgIndex + 1) + ' داخل طلبك 🖼️✨', 'bot');
      };
      reader.readAsDataURL(f);
      fileIn.value = '';
    };

    document.getElementById('svAiFab').onclick = function () {
      panel.classList.toggle('open');
      if (panel.classList.contains('open') && !msgs.children.length) {
        addMsg('أهلاً بيك في مصمم SEVORA الذكي ✨\nأقدر أغيّر لك اللون أو الكتابة أو الصورة فوراً! شنو تحب نعدّل؟', 'bot');
      }
    };
    document.getElementById('svAiClose').onclick = function () { panel.classList.remove('open'); };

    root.querySelectorAll('.svai-chip').forEach(function (btn) {
      btn.onclick = function () {
        var c = btn.dataset.c;
        if (c === 'color') showColorPalette();
        else if (c === 'img') showImagePicker();
        else if (c === 'reset') { resetAll(); addMsg('تمت استعادة التصميم الأصلي ↩️', 'bot'); }
        else if (c === 'text') addMsg('اكتب مثلاً:\nغير أحمد إلى علي\nأو: غير قصر الأميرات إلى قاعة السفير ✍️', 'bot');
      };
    });

    document.getElementById('svAiForm').onsubmit = function (e) {
      e.preventDefault();
      var txt = input.value.trim();
      if (!txt) return;
      addMsg(txt, 'usr');
      input.value = '';
      var res = parseCommand(txt);
      addMsg(res.reply, 'bot');
      if (res.showImagePicker) showImagePicker();
    };

    // إعادة تطبيق التعديلات المحفوظة تلقائياً
    setTimeout(applySavedEditsOnLoad, 450);
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
