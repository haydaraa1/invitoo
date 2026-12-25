/* SEVORA — Floating Buddy / Screen Pet / Virtual Companion
   - 5 cute animated SVG pets matching the lavender/winter SEVORA theme
   - Autonomous roaming smoothly across the entire screen
   - Tap: cute greeting bubble
   - Drag: move anywhere on screen (pauses roaming briefly)
   - Long-press (hold ~650ms): glowing progress ring -> switches to the next pet (persisted in localStorage) */
(function () {
  'use strict';
  if (window.__svBuddyMounted) return;
  if (window.self !== window.top && /preview=/.test(location.search)) return;
  window.__svBuddyMounted = true;

  var PETS = [
    {
      id: 'lilo',
      name: 'ليلو',
      msgs: ['أهلاً بيك في SEVORA 💜', 'اضغط باستمرار حتى أتغيّر لرفيق ثاني!', 'أجمل الدعوات تبدأ من هنا ✨', 'جو الشتاء يجنن اليوم ❄️'],
      svg:
        '<svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">' +
        '<defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#DDD6FE"/><stop offset="100%" stop-color="#8B5CF6"/></linearGradient></defs>' +
        '<path d="M40 12c-16 0-26 12-26 28v16c0 5 5 8 9 5l4-3c2-2 5-2 7 0l3 3c2 2 4 2 6 0l3-3c2-2 5-2 7 0l4 3c4 3 9 0 9-5V40c0-16-10-28-26-28z" fill="url(#bg1)" stroke="#fff" stroke-width="2.5"/>' +
        '<circle class="svb-eye" cx="31" cy="37" r="4" fill="#2E1065"/><circle cx="32.3" cy="35.6" r="1.4" fill="#fff"/>' +
        '<circle class="svb-eye" cx="49" cy="37" r="4" fill="#2E1065"/><circle cx="50.3" cy="35.6" r="1.4" fill="#fff"/>' +
        '<ellipse cx="24" cy="44" rx="4.5" ry="2.6" fill="#F472B6" opacity=".55"/>' +
        '<ellipse cx="56" cy="44" rx="4.5" ry="2.6" fill="#F472B6" opacity=".55"/>' +
        '<path d="M35 45q5 5 10 0" stroke="#2E1065" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M40 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FDE68A"/>' +
        '</svg>'
    },
    {
      id: 'nova',
      name: 'نوفا',
      msgs: ['مياو! جاهز نرتب دعوتك؟ 🐾', 'كل قالب أحلى من الثاني ✨', 'اضغط مطوّلاً للتبديل إلى رفيق آخر!'],
      svg:
        '<svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">' +
        '<defs><linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F5D0FE"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs>' +
        '<path d="M20 34L17 12l16 12h14l16-12-3 22c5 6 7 13 6 20-2 11-12 16-26 16s-24-5-26-16c-1-7 1-14 6-20z" fill="url(#bg2)" stroke="#fff" stroke-width="2.5"/>' +
        '<path d="M23 29l-2-10 9 7zM57 29l2-10-9 7z" fill="#FBCFE8"/>' +
        '<circle class="svb-eye" cx="31" cy="42" r="4" fill="#2E1065"/><circle cx="32.2" cy="40.6" r="1.3" fill="#fff"/>' +
        '<circle class="svb-eye" cx="49" cy="42" r="4" fill="#2E1065"/><circle cx="50.2" cy="40.6" r="1.3" fill="#fff"/>' +
        '<path d="M38 47l2 2.4 2-2.4z" fill="#EC4899"/>' +
        '<path d="M34 51q3 3 6 0 3 3 6 0" stroke="#2E1065" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="22" cy="48" rx="4" ry="2.2" fill="#F472B6" opacity=".55"/>' +
        '<ellipse cx="58" cy="48" rx="4" ry="2.2" fill="#F472B6" opacity=".55"/>' +
        '</svg>'
    },
    {
      id: 'snowy',
      name: 'سنوي',
      msgs: ['ثلج وهدوء وجمال ❄️', 'أنا رفيق الشتاء مالك ☃️', 'اضغط علي باستمرار حتى تتغيّر الشخصية!'],
      svg:
        '<svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">' +
        '<defs><linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#BAE6FD"/></linearGradient></defs>' +
        '<circle cx="40" cy="44" r="24" fill="url(#bg3)" stroke="#fff" stroke-width="2.5"/>' +
        '<path d="M22 30c4-11 11-16 18-16s14 5 18 16" fill="#A78BFA" stroke="#fff" stroke-width="2"/>' +
        '<circle cx="40" cy="11" r="5" fill="#F5F3FF" stroke="#C4B5FD" stroke-width="1.5"/>' +
        '<path d="M20 56q20 8 40 0l-3 8q-17 6-34 0z" fill="#8B5CF6"/>' +
        '<circle class="svb-eye" cx="31" cy="41" r="3.8" fill="#1E1B4B"/><circle cx="32.2" cy="39.8" r="1.2" fill="#fff"/>' +
        '<circle class="svb-eye" cx="49" cy="41" r="3.8" fill="#1E1B4B"/><circle cx="50.2" cy="39.8" r="1.2" fill="#fff"/>' +
        '<ellipse cx="23" cy="47" rx="4.2" ry="2.4" fill="#93C5FD" opacity=".6"/>' +
        '<ellipse cx="57" cy="47" rx="4.2" ry="2.4" fill="#93C5FD" opacity=".6"/>' +
        '<path d="M36 47q4 4 8 0" stroke="#1E1B4B" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'sky',
      name: 'سكاي',
      msgs: ['مبروك مقدماً على المناسبة الحلوة 💌', 'الحب يبدأ من SEVORA ✨', 'ضغطة مطوّلة = رفيق جديد!'],
      svg:
        '<svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">' +
        '<defs><linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FBCFE8"/><stop offset="100%" stop-color="#A855F7"/></linearGradient></defs>' +
        '<ellipse cx="16" cy="40" rx="11" ry="6" transform="rotate(-22 16 40)" fill="#EDE9FE" stroke="#fff" stroke-width="1.8"/>' +
        '<ellipse cx="64" cy="40" rx="11" ry="6" transform="rotate(22 64 40)" fill="#EDE9FE" stroke="#fff" stroke-width="1.8"/>' +
        '<path d="M40 64C22 52 15 41 15 30c0-8 6-14 14-14 5 0 9 3 11 7 2-4 6-7 11-7 8 0 14 6 14 14 0 11-7 22-25 34z" fill="url(#bg4)" stroke="#fff" stroke-width="2.5"/>' +
        '<circle class="svb-eye" cx="32" cy="37" r="3.6" fill="#3B0764"/><circle cx="33.2" cy="35.8" r="1.2" fill="#fff"/>' +
        '<circle class="svb-eye" cx="48" cy="37" r="3.6" fill="#3B0764"/><circle cx="49.2" cy="35.8" r="1.2" fill="#fff"/>' +
        '<path d="M36 44q4 4 8 0" stroke="#3B0764" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 'mini',
      name: 'ميني',
      msgs: ['شايل لك ظرف الدعوة السحري ✉️', 'أسحبني لأي مكان يعجبك بالشاشة!', 'اضغط مطوّلاً حتى أبدّل شكلي 💜'],
      svg:
        '<svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">' +
        '<defs><linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#C4B5FD"/><stop offset="100%" stop-color="#4C1D95"/></linearGradient></defs>' +
        '<ellipse cx="40" cy="43" rx="22" ry="25" fill="url(#bg5)" stroke="#fff" stroke-width="2.5"/>' +
        '<ellipse cx="40" cy="50" rx="14" ry="15" fill="#F5F3FF" opacity=".92"/>' +
        '<circle class="svb-eye" cx="31" cy="36" r="4.2" fill="#1E1B4B"/><circle cx="32.4" cy="34.6" r="1.4" fill="#fff"/>' +
        '<circle class="svb-eye" cx="49" cy="36" r="4.2" fill="#1E1B4B"/><circle cx="50.4" cy="34.6" r="1.4" fill="#fff"/>' +
        '<path d="M36 42l4 5 4-5z" fill="#F59E0B"/>' +
        '<rect x="29" y="51" width="22" height="14" rx="3" fill="#fff" stroke="#8B5CF6" stroke-width="1.8"/>' +
        '<path d="M30 52l10 7 10-7" stroke="#7C3AED" stroke-width="1.8" fill="none"/>' +
        '</svg>'
    }
  ];

  var STORE_KEY = 'sv_buddy_idx';
  var HOLD_MS = 650;
  var idx = 0;
  try {
    var saved = parseInt(localStorage.getItem(STORE_KEY), 10);
    if (!isNaN(saved) && saved >= 0 && saved < PETS.length) idx = saved;
  } catch (e) {}

  var root = null;
  var wanderTimer = null;
  var dragging = false;
  var holding = false;
  var curX = 24;
  var curY = Math.max(80, (window.innerHeight || 700) - 120);

  function ensureStyle() {
    if (document.getElementById('svBuddyStyle')) return;
    var css = document.createElement('style');
    css.id = 'svBuddyStyle';
    css.textContent = [
      '#svBuddyRoot{position:fixed!important;left:24px;top:calc(100vh - 120px);z-index:2147483000!important;user-select:none;-webkit-user-select:none;touch-action:none;display:flex!important;flex-direction:column;align-items:center;gap:5px;opacity:1!important;visibility:visible!important;pointer-events:auto!important}',
      '#svBuddyRoot.roam{transition:left 3.8s cubic-bezier(.37,.08,.24,.96),top 3.8s cubic-bezier(.37,.08,.24,.96)}',
      '#svBuddyBtn{position:relative;width:72px;height:72px;border-radius:50%;border:0;background:rgba(255,255,255,.84);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 12px 28px rgba(76,38,128,.26),inset 0 0 0 2px rgba(255,255,255,.92);cursor:grab;display:grid;place-items:center;padding:0;transition:transform .2s cubic-bezier(.34,1.56,.64,1);animation:svbFloat 3.4s ease-in-out infinite}',
      '#svBuddyBtn:active{cursor:grabbing;transform:scale(.93)}',
      '#svBuddyBtn.pop{animation:svbPop .42s cubic-bezier(.34,1.56,.64,1)}',
      '#svBuddyArt{display:grid;place-items:center;transition:transform .35s ease}',
      '#svBuddyRoot.face-left #svBuddyArt{transform:scaleX(-1)}',
      '#svBuddyRing{position:absolute;inset:-4px;border-radius:50%;pointer-events:none;background:conic-gradient(#7C4DFF 0deg,transparent 0deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));opacity:0;transition:opacity .12s}',
      '#svBuddyBtn.holding #svBuddyRing{opacity:1}',
      '#svBuddyBubble{position:absolute;bottom:84px;left:50%;transform:translateX(-50%) translateY(8px) scale(.94);min-width:155px;max-width:220px;background:rgba(31,18,53,.93);color:#fff;font-family:Tajawal,sans-serif;font-size:12.5px;font-weight:700;line-height:1.5;padding:8px 12px;border-radius:14px;box-shadow:0 10px 24px rgba(31,18,53,.28);pointer-events:none;opacity:0;transition:opacity .22s,transform .22s;direction:rtl;text-align:center;white-space:normal}',
      '#svBuddyBubble.show{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}',
      '#svBuddyBubble.below{bottom:auto;top:92px}',
      '#svBuddyName{font-family:Tajawal,sans-serif;font-size:10.5px;font-weight:800;color:#4C2680;background:rgba(255,255,255,.90);padding:1px 9px;border-radius:999px;box-shadow:0 4px 12px rgba(76,38,128,.14);pointer-events:none}',
      '.svb-eye{transform-origin:center;animation:svbBlink 4.8s infinite}',
      '@keyframes svbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}',
      '@keyframes svbPop{0%{transform:scale(.6) rotate(-14deg)}60%{transform:scale(1.16) rotate(8deg)}100%{transform:scale(1) rotate(0)}}',
      '@keyframes svbBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.12)}}',
      '@media(max-width:600px){#svBuddyBtn{width:62px;height:62px}#svBuddyBtn svg{width:54px;height:54px}}',
      '@media(prefers-reduced-motion:reduce){#svBuddyBtn,.svb-eye{animation:none}#svBuddyRoot.roam{transition:none}}'
    ].join('');
    (document.head || document.documentElement).appendChild(css);
  }

  function place(x, y, smooth) {
    if (!root) return;
    var vw = window.innerWidth || 1024;
    var vh = window.innerHeight || 768;
    var nx = Math.max(12, Math.min(vw - 88, x));
    var ny = Math.max(64, Math.min(vh - 108, y));
    if (nx < curX - 15) root.classList.add('face-left');
    else if (nx > curX + 15) root.classList.remove('face-left');
    curX = nx;
    curY = ny;
    root.classList.toggle('roam', !!smooth);
    root.style.left = nx + 'px';
    root.style.top = ny + 'px';
    root.style.bottom = 'auto';
    root.style.right = 'auto';
    var bubble = document.getElementById('svBuddyBubble');
    if (bubble) bubble.classList.toggle('below', ny < 130);
  }

  function scheduleWander(delay) {
    clearTimeout(wanderTimer);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wanderTimer = setTimeout(function () {
      if (root && !dragging && !holding) {
        var vw = window.innerWidth || 1024;
        var vh = window.innerHeight || 768;
        var tx = 18 + Math.random() * Math.max(80, vw - 110);
        var ty = 78 + Math.random() * Math.max(100, vh - 190);
        place(tx, ty, true);
      }
      scheduleWander(4200 + Math.random() * 2400);
    }, delay);
  }

  function mount() {
    if (!document.body) return;
    ensureStyle();
    if (document.getElementById('svBuddyRoot')) return;

    root = document.createElement('div');
    root.id = 'svBuddyRoot';
    root.innerHTML =
      '<div id="svBuddyBubble" role="status" aria-live="polite"></div>' +
      '<button id="svBuddyBtn" type="button" aria-label="رفيق SEVORA — اضغط مطوّلاً للتبديل" title="اضغط للتحية • اسحب للتحريك • اضغط باستمرار للتبديل">' +
      '<span id="svBuddyRing" aria-hidden="true"></span>' +
      '<span id="svBuddyArt"></span>' +
      '</button>' +
      '<span id="svBuddyName"></span>';
    document.body.appendChild(root);

    var btn = document.getElementById('svBuddyBtn');
    var art = document.getElementById('svBuddyArt');
    var nameEl = document.getElementById('svBuddyName');
    var bubble = document.getElementById('svBuddyBubble');
    var ring = document.getElementById('svBuddyRing');
    var bubbleTimer = null;

    function say(msg) {
      bubble.textContent = msg;
      bubble.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.classList.remove('show'); }, 2800);
    }

    function render(announce) {
      var p = PETS[idx];
      art.innerHTML = p.svg;
      nameEl.textContent = p.name;
      if (announce) {
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
        say('مرحباً! أنا ' + p.name + ' ✨');
      }
    }
    render(false);
    place(curX, curY, false);

    function nextPet() {
      idx = (idx + 1) % PETS.length;
      try { localStorage.setItem(STORE_KEY, String(idx)); } catch (e) {}
      render(true);
    }

    var holdRaf = null, holdStart = 0, switched = false, moved = false;
    var downX = 0, downY = 0, startLeft = 0, startTop = 0;

    function stopHold() {
      holding = false;
      if (holdRaf) { cancelAnimationFrame(holdRaf); holdRaf = null; }
      btn.classList.remove('holding');
      ring.style.background = 'conic-gradient(#7C4DFF 0deg,transparent 0deg)';
    }

    function holdTick() {
      var elapsed = Date.now() - holdStart;
      var pct = Math.min(1, elapsed / HOLD_MS);
      var deg = Math.round(pct * 360);
      ring.style.background = 'conic-gradient(#7C4DFF 0deg, #E879F9 ' + deg + 'deg, transparent ' + deg + 'deg)';
      if (pct >= 1) {
        switched = true;
        stopHold();
        nextPet();
        return;
      }
      holdRaf = requestAnimationFrame(holdTick);
    }

    btn.addEventListener('pointerdown', function (e) {
      switched = false;
      moved = false;
      dragging = true;
      holding = true;
      downX = e.clientX;
      downY = e.clientY;
      var rect = root.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;
      // freeze at current position when grabbed during roaming
      place(rect.left, rect.top, false);
      btn.setPointerCapture && btn.setPointerCapture(e.pointerId);

      holdStart = Date.now();
      btn.classList.add('holding');
      holdRaf = requestAnimationFrame(holdTick);
    });

    btn.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - downX;
      var dy = e.clientY - downY;
      if (Math.hypot(dx, dy) > 8) {
        moved = true;
        stopHold();
        place(startLeft + dx, startTop + dy, false);
      }
    });

    function onUp() {
      if (!dragging) return;
      dragging = false;
      var wasHeld = switched;
      stopHold();
      if (!moved && !wasHeld) {
        var p = PETS[idx];
        var m = p.msgs[Math.floor(Math.random() * p.msgs.length)];
        say(m);
      }
      scheduleWander(4500);
    }
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);

    setTimeout(function () { say(PETS[idx].msgs[0]); }, 1500);
    scheduleWander(1800);
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });

  // Safety guard: keep mounted even after Next.js hydration
  setInterval(function () {
    if (document.body && !document.getElementById('svBuddyRoot')) mount();
  }, 1500);
})();
