/* INVITO — زر «اطلب الدعوة» أسفل كل قالب لمعاينة الزبون وتخصيص معلوماته */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  if (qs.get('c') || qs.get('preview')) return;
  if (window.self !== window.top) return;

  var path = location.pathname.replace(/\/index\.html$/, '/');
  var m = path.match(/\/templates\/([^\/]+)(?:\/(?:frame\/?)?)?$/);
  if (!m) return;
  var tplId = decodeURIComponent(m[1]);
  if (!tplId || tplId === 'templates') return;

  // إن كان القالب يحتوي على شريط #da3wa-democta جاهزاً، نحدّث رابطه ونصّه فقط
  var existingCta = document.getElementById('da3wa-democta');
  if (existingCta) {
    var orderBtn = existingCta.querySelector('.dc-order');
    if (orderBtn) {
      orderBtn.href = '/order.html?tpl=' + encodeURIComponent(tplId);
      orderBtn.textContent = 'اطلب الدعوة';
    }
    return;
  }

  if (document.getElementById('invito-order-bar')) return;

  var style = document.createElement('style');
  style.textContent = [
    '#invito-order-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:70;width:min(calc(100% - 24px),500px);display:flex;align-items:center;gap:10px;background:rgba(245,242,234,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid #E4D6BC;border-radius:999px;padding:7px 10px 7px 14px;box-shadow:0 12px 32px rgba(42,33,22,.18);font-family:Tajawal,"Segoe UI",Tahoma,sans-serif;direction:rtl}',
    '#invito-order-bar .iob-txt{flex:1;min-width:0;font-size:13px;font-weight:700;color:#3A322A;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#invito-order-bar .iob-txt small{display:block;font-size:11px;font-weight:400;color:#6b5f50}',
    '#invito-order-bar .iob-btn{flex-shrink:0;background:#424c40;color:#fff;text-decoration:none;font-weight:700;font-size:13.5px;padding:9px 18px;border-radius:999px;border:1px solid #B9955E;box-shadow:0 6px 16px rgba(66,76,64,.28);white-space:nowrap;transition:transform .15s,background .15s}',
    '#invito-order-bar .iob-btn:hover{background:#B9955E;color:#fff}',
    '#invito-order-bar .iob-btn:active{transform:scale(.97)}',
    '#invito-order-bar .iob-x{flex-shrink:0;width:28px;height:28px;border:none;background:transparent;color:#7a6f61;font-size:18px;cursor:pointer;border-radius:50%;line-height:1;display:grid;place-items:center}',
    '@media(max-width:420px){#invito-order-bar .iob-txt small{display:none}#invito-order-bar{padding:6px 8px 6px 12px}}'
  ].join('');
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.id = 'invito-order-bar';
  bar.className = 'invito-order-bar';
  bar.setAttribute('dir', 'rtl');
  bar.innerHTML =
    '<div class="iob-txt">أعجبك القالب؟<small>أضف معلوماتك واطلب دعوتك الخاصة</small></div>' +
    '<a class="iob-btn" href="/order.html?tpl=' + encodeURIComponent(tplId) + '">اطلب الدعوة</a>' +
    '<button class="iob-x" type="button" aria-label="إغلاق">×</button>';
  bar.querySelector('.iob-x').onclick = function () { bar.remove(); };
  document.body.appendChild(bar);
})();
