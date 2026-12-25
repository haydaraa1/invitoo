/* SEVORA — شريط «اطلب الدعوة» + علامة مائية للمعاينة */
(function () {
  'use strict';

  // Visible tab title: swap the legacy brand without touching internal IDs or URLs.
  // Runs before the early returns so previews and iframe views are covered too.
  function brandTitle() {
    try {
      if (/invito/i.test(document.title)) {
        document.title = document.title.replace(/invito/gi, 'SEVORA');
      }
    } catch (e) {}
  }
  brandTitle();
  try {
    new MutationObserver(brandTitle).observe(document.head, { subtree: true, childList: true, characterData: true });
  } catch (e) {}

  var qs = new URLSearchParams(location.search);
  var preview = qs.get('preview') || '';
  var isCustomer = !!qs.get('c');

  var path = location.pathname.replace(/\/index\.html$/, '/');
  var m = path.match(/\/templates\/([^\/]+)(?:\/(?:frame\/?)?)?$/);
  if (!m) return;
  var tplId = decodeURIComponent(m[1]);
  if (!tplId || tplId === 'templates') return;

  function addWatermark() {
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
    var mount = function () {
      if (!document.body) return;
      if (!document.getElementById('invito-watermark')) document.body.appendChild(wm);
      if (!document.getElementById('invito-watermark-badge')) document.body.appendChild(badge);
    };
    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  // Customer-invitation links: no watermark, no order bar.
  if (isCustomer) return;

  // تحميل شات الذكاء الاصطناعي داخل كل قالب (لتغيير الألوان والكتابة والصور فوراً)
  if (!document.getElementById('svAiChatScript')) {
    var aiScript = document.createElement('script');
    aiScript.id = 'svAiChatScript';
    aiScript.src = '/sv-ai-chat.js';
    aiScript.defer = true;
    (document.head || document.documentElement).appendChild(aiScript);
  }

  // "معاينة القالب بمعلوماتك" (order/admin preview): show watermark only, no order bar.
  if (preview === 'order' || preview === 'admin') {
    addWatermark();
    return;
  }

  // Any other preview mode: leave as-is.
  if (preview) return;

  // Normal public template preview: show order bar, no watermark.
  if (window.self !== window.top) return;

  // إن كان القالب يحتوي على شريط #da3wa-democta جاهزاً، نحدّث رابطه ونصّه فقط
  var existingCta = document.getElementById('da3wa-democta');
  if (existingCta) {
    var orderBtn = existingCta.querySelector('.dc-order');
    if (orderBtn) {
      orderBtn.href = '/order.html?tpl=' + encodeURIComponent(tplId);
      orderBtn.textContent = 'اطلب الدعوة';
    }
    var backBtn = existingCta.querySelector('.dc-back, a[href*="templates"], a[href*="category"]');
    if (backBtn) backBtn.href = '/';
    return;
  }

  if (document.getElementById('invito-order-bar')) return;

  var style = document.createElement('style');
  style.textContent = [
    '#invito-order-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:70;width:min(calc(100% - 24px),500px);display:flex;align-items:center;gap:10px;background:rgba(255,248,252,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.6);border-radius:999px;padding:7px 10px 7px 14px;box-shadow:0 12px 32px rgba(69,35,111,.28);font-family:Tajawal,"Segoe UI",Tahoma,sans-serif;direction:rtl}',
    '#invito-order-bar .iob-txt{flex:1;min-width:0;font-size:13px;font-weight:700;color:#45236F;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#invito-order-bar .iob-txt small{display:block;font-size:11px;font-weight:400;color:#8050C5}',
    '#invito-order-bar .iob-btn{flex-shrink:0;background:linear-gradient(135deg,#8050C5,#45236F);color:#fff;text-decoration:none;font-weight:700;font-size:13.5px;padding:9px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.55);box-shadow:0 6px 16px rgba(69,35,111,.3);white-space:nowrap;transition:transform .15s,background .15s}',
    '#invito-order-bar .iob-btn:hover{background:linear-gradient(135deg,#B69AE8,#8050C5);color:#fff}',
    '#invito-order-bar .iob-btn:active{transform:scale(.97)}',
    '#invito-order-bar .iob-x{flex-shrink:0;width:28px;height:28px;border:none;background:transparent;color:#8050C5;font-size:18px;cursor:pointer;border-radius:50%;line-height:1;display:grid;place-items:center}',
    '@media(max-width:420px){#invito-order-bar .iob-txt small{display:none}#invito-order-bar{padding:6px 8px 6px 12px}}'
  ].join('');
  (document.head || document.documentElement).appendChild(style);

  var bar = document.createElement('div');
  bar.id = 'invito-order-bar';
  bar.className = 'invito-order-bar';
  bar.setAttribute('dir', 'rtl');
  bar.innerHTML =
    '<div class="iob-txt">أعجبك القالب؟<small>أضف معلوماتك واطلب دعوتك الخاصة</small></div>' +
    '<a class="iob-btn" href="/order.html?tpl=' + encodeURIComponent(tplId) + '">اطلب الدعوة</a>' +
    '<button class="iob-x" type="button" aria-label="العودة للرئيسية" title="العودة للرئيسية">×</button>';
  bar.querySelector('.iob-x').onclick = function () { location.href = '/'; };
  var mountBar = function () {
    if (!document.body) return;
    document.body.appendChild(bar);
  };
  if (document.body) mountBar();
  else document.addEventListener('DOMContentLoaded', mountBar, { once: true });
})();
