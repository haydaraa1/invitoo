/* «عهد» — بابٌ أبيض يُفتح على قاعة النور.
 *
 * الدخولية فيلم واحد صامت (assets/gate.mp4، ١٠ث) بلا أي كتابة فوقه: حلقة نورٍ على المقبضين وكلمةٌ
 * تحتهما. لمسة الضيف تبدأ الفيلم والموسيقى معاً (__da3waMusicGo داخل اللمسة نفسها — آيفون لا يسمح
 * بالصوت بعدها)، وحين يغمر النور الإطار يذوب أبيضَ وينكشف عن العروسين في القاعة كأنّ العين تعتاد الضوء.
 *
 * بعدها رحلةٌ داخل اللوحة: الواجهة ثابتة (sticky) والتمرير يُصغّرها إلى نافذةٍ قوسية بإطار ذهبي، فيظهر
 * الورق والورد حولها، والآية فوقها والاسمان تحتها. نصّ الدعوة يُكتب كلمةً كلمة، والموعد زجاجٌ معشّق
 * تحت ذهبٍ يُمسح بالإصبع فيضيء ويسقط ضوءه الملوّن، والعدّ أربعة فوانيس زجاجية بشموعها، والختام حلقةٌ حيّة
 * من آخر الفيلم (الأبواب مفتوحة والبتلات تتساقط).
 *
 * كل نصوص الصفحة من المحرّر وتُكتب بـtextContent (لا HTML).
 */
(() => {
  "use strict";

  /* المشغّل لا يبدأ بأول لمسة عابرة — لمسة الباب تسلّمه الموسيقى */
  window.__da3waMusicManualStart = true;

  /* النور يغمر الفيلم من ~٧٫٤ث فيبدأ الذوبان، والصفحة تنكشف قبيل نهايته (١٠٫٠٨ث) */
  const TIMING = { bloom: 7.5, open: 9.55, film: 10.08 };

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const cfg = (window.__INVITE__ && window.__INVITE__.config) || {};
  const LIVE = !!window.__INVITE__;
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const setText = (el, v) => { if (el && v) el.textContent = v; };
  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* المحوّل يهرّب بعض الحقول لـinnerHTML (&amp;…) — نفكّها في textarea (لا يُنفَّذ) ثم نكتبها نصّاً */
  const plain = (s) => { const t = document.createElement("textarea"); t.innerHTML = text(s); return t.value; };

  /* ═══ الأسماء ═══ */
  const groom = text(cfg.groom), bride = text(cfg.bride);
  const couple = text(cfg.coupleLine);
  const pair = couple || (groom && bride ? `${groom} & ${bride}` : groom || bride);
  if (couple) {
    /* سطر العروسين المكتوب يدوياً يحلّ محلّ الاسمين — بخانةٍ خاصة لا يلمسها حارس المنصّة
       (يُخفي #heroGroom حين يُترك اسم العريس فارغاً) */
    $("heroCouple").textContent = couple;
    $("heroNames").classList.add("is-couple");
  } else {
    /* اسمٌ ناقص: الحارس (namesGuard) يُخفي خانته والفاصل «&» */
    setText($("heroGroom"), groom);
    setText($("heroBride"), bride);
  }
  if (pair) {
    $("closingNamesTop").textContent = pair;
    $("closingNames").textContent = pair;
  }

  /* ═══ النصوص ═══ */
  setText($("heroSub"), text(cfg.heroSub));
  /* فوق النافذة: الآية (أو الدعاء) — وبلاها لا شيء */
  const verse = text(cfg.verse);
  if (verse) $("heroAbove").textContent = verse;
  else if (LIVE) $("heroAbove").textContent = "";
  setText($("invitationText"), text(cfg.invitationText));
  setText($("groomParents"), text(cfg.groomParents));
  setText($("brideParents"), text(cfg.brideParents));

  /* نصّ الدعوة يُكتب كلمةً كلمة: كل كلمة بخانتها (حروفها معاً فلا ينكسر وصل العربية)، والمسافات
     والأسطر نصٌّ كما هي (white-space: pre-line) */
  (function splitWords(el) {
    const parts = el.textContent.split(/(\s+)/);
    el.textContent = "";
    let i = 0;
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.append(part); return; }
      const w = document.createElement("span");
      w.className = "w";
      w.style.setProperty("--i", String(i++));
      w.textContent = part;
      el.append(w);
    });
  })($("invitationText"));

  /* ═══ الموعد ═══ */
  const parse = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || "");
    return m ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] } : null;
  };
  const when = parse(cfg.date);
  const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  /* بطاقة «احفظ الموعد» من المنصّة تعرف أسماء الأشهر التي اختارها الزبون (العراقية أو
     الإنكليزية للخليج…) — نأخذ منها الشهر واليوم والوقت كما بنتها */
  const cal = $("da3wa-cal");
  const fromCal = (sel) => { const el = cal && cal.querySelector(sel); return el ? el.textContent.trim() : ""; };
  const kicker = document.querySelector(".scratch__kicker");
  if (cfg.showDateKicker === false) kicker.hidden = true;
  else setText(kicker, text(cfg.dateKicker));
  if (when) {
    $("sdWeekday").textContent = fromCal(".cal-wd") || `يوم ${DAYS[new Date(Date.UTC(when.y, when.mo - 1, when.d)).getUTCDay()]}`;
    $("sdDay").textContent = String(when.d);
    $("sdMonth").textContent = fromCal(".cal-top") || `${MONTHS[when.mo - 1]} ${when.y}`;
    $("sdTime").textContent = text(cfg.timeText) || fromCal(".cal-time")
      || `${when.h % 12 || 12}:${String(when.mi).padStart(2, "0")} ${when.h >= 12 ? "مساءً" : "صباحاً"}`;
  } else {
    /* بلا موعد مضبوط: نصّا التاريخ والوقت كما كتبهما الزبون */
    $("sdWeekday").textContent = "";
    $("sdDay").hidden = true;
    setText($("sdMonth"), text(cfg.dateText));
    setText($("sdTime"), text(cfg.timeText));
  }

  /* ═══ المكان ═══ */
  setText($("venueName"), text(cfg.venueName));
  if (LIVE) $("venueAddr").textContent = text(cfg.venueAddr);
  const map = text(cfg.mapUrl);
  if (/^https?:\/\//i.test(map)) { $("mapBtn").href = map; $("mapBtn").hidden = false; }

  /* ═══ برنامج الحفل ═══ */
  const program = (Array.isArray(cfg.program) ? cfg.program : []).filter((p) => p && (text(p.time) || text(p.title))).slice(0, 8);
  if (program.length) {
    program.forEach((p) => {
      const li = document.createElement("li");
      li.className = "program__item";
      li.setAttribute("data-reveal", "");
      li.innerHTML = '<span class="program__dot" aria-hidden="true"></span><span><span class="program__time"></span><span class="program__title"></span></span>';
      li.querySelector(".program__time").textContent = plain(p.time);
      li.querySelector(".program__title").textContent = plain(p.title);
      $("programList").append(li);
    });
    $("programSec").hidden = false;
  }

  /* ═══ التنويهات: أرقامٌ لاتينية ذهبية (CSS counter) ═══ */
  const notes = (Array.isArray(cfg.notes) ? cfg.notes : []).map(plain).filter(Boolean).slice(0, 6);
  notes.forEach((note) => {
    const li = document.createElement("li");
    li.className = "note";
    li.setAttribute("data-reveal", "");
    const p = document.createElement("p");
    p.textContent = note;
    li.append(p);
    $("notesList").append(li);
  });
  /* بلا تنويهات يُخفى القسم — إلا إن حقنت المنصّة فيه «التنويه المهم» فيبقى لأجله */
  if (!notes.length && !$("da3wa-note")) $("notesSec").hidden = true;

  /* ═══ التواصل (واتساب) — يظهر حين يضبط الزبون رقماً ═══ */
  const digits = text(cfg.contactPhone).replace(/[^0-9]/g, "");
  if (digits) {
    setText(document.querySelector(".contact__label"), text(cfg.contactLabel));
    const link = $("contactLink");
    link.href = `https://wa.me/${digits}`;
    link.textContent = text(cfg.contactName) || text(cfg.contactPhone);
    $("contactBox").hidden = false;
  }

  /* ═══ الختام ═══ */
  if (LIVE) {
    $("closingNote").textContent = text(cfg.closingNote);
    $("closingFamilies").textContent = text(cfg.closingFamilies);
    $("hashtag").textContent = text(cfg.hashtag);
  }

  /* ═══ أقسام المنصّة: تُحقن بآخر <main>، فتُنقل إلى مكانها — «احفظ الموعد» تحت نافذة
     الموعد (مخفيّة حتى تُمسح)، وتأكيد الحضور قبل الختام، والختام آخر الدعوة كما بدأت ═══ */
  const page = $("page");
  if (cal) { $("when").after(cal); cal.classList.add("ahd-wait"); }
  const rsvp = $("da3wa-rsvp");
  if (rsvp) ($("contactBox").hidden ? $("notesSec") : $("contactBox")).after(rsvp);
  /* الختام بعد كل أقسام المنصّة (المعرض، الألبوم، التهاني…) وقبل توقيعها إن كان داخل <main> */
  const credit = $("da3wa-credit");
  if (credit && credit.parentNode === page) credit.before($("closing"));
  else page.append($("closing"));

  /* ═══ الأسماء: سطرٌ واحد إن اتّسعا معاً، وإلا كلٌّ بسطره و«&» بينهما؛ والاسم الأطول من السطر
     يصغر حتى يسعه — بعد تحميل الخط (عرض الخط البديل يخدع) ═══ */
  function fitNames() {
    const host = $("heroNames");
    host.style.fontSize = "";
    host.classList.remove("is-stacked");
    const max = host.clientWidth;
    if (!max) return;
    const kids = Array.from(host.children).filter((el) => el.offsetParent);
    const gap = parseFloat(getComputedStyle(host).columnGap) || 0;
    const total = kids.reduce((s, el) => s + el.getBoundingClientRect().width, 0) + gap * Math.max(0, kids.length - 1);
    if (kids.length > 1 && total > max) host.classList.add("is-stacked");
    let w = 0;
    host.querySelectorAll(".hero__name:not(.hero__couple)").forEach((el) => { if (el.offsetParent) w = Math.max(w, el.scrollWidth); });
    if (w > max) host.style.fontSize = `${Math.max(1.5, (parseFloat(getComputedStyle(host).fontSize) * max / w) / 16 * .97).toFixed(3)}rem`;
    /* الاسمان تحت النافذة بسطرٍ واحد — يصغران حتى يسعا */
    const plaque = $("closingNamesTop");
    plaque.style.fontSize = "";
    const room = plaque.parentElement.clientWidth - 48;
    if (room > 0 && plaque.scrollWidth > room) plaque.style.fontSize = `${(parseFloat(getComputedStyle(plaque).fontSize) * room / plaque.scrollWidth).toFixed(1)}px`;
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames); else fitNames();
  addEventListener("resize", fitNames);

  /* ═══ العدّ التنازلي — إلى الموعد بتوقيت جهاز الضيف ═══ */
  const target = when ? new Date(when.y, when.mo - 1, when.d, when.h, when.mi).getTime() : NaN;
  const pad = (n) => String(n).padStart(2, "0");
  let cdTimer = 0;
  function countdown() {
    const left = target - Date.now();
    if (!Number.isFinite(left) || left <= 0) { $("countdown").hidden = true; clearInterval(cdTimer); return; }
    const s = Math.floor(left / 1000);
    $("cdD").textContent = pad(Math.floor(s / 86400));
    $("cdH").textContent = pad(Math.floor((s % 86400) / 3600));
    $("cdM").textContent = pad(Math.floor((s % 3600) / 60));
    $("cdS").textContent = pad(s % 60);
  }
  countdown();
  cdTimer = setInterval(countdown, 1000);

  /* ═══════════════ المؤثّرات: بتلات بيضاء تتهادى، غبار ذهبي يطفو في النور، شرر ═══════════════ */
  const fx = (() => {
    const cv = $("fx");
    const ctx = cv && cv.getContext && cv.getContext("2d");
    if (!ctx || REDUCED) return { petals() {}, motes() {}, dust() {}, burst() {}, shower() {} };
    let W = 0, H = 0, dpr = 1, raf = 0, petalTarget = 0, moteTarget = 0;
    const parts = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    addEventListener("resize", size);

    const petal = (top) => ({
      k: "p", x: rnd(0, W), y: top ? rnd(-H * .2, -10) : rnd(0, H), vx: rnd(-.25, .25), vy: rnd(.35, .8),
      r: rnd(0, 6.3), vr: rnd(-.02, .02), f: rnd(0, 6.3), vf: rnd(.02, .05), s: rnd(5, 9.5), sw: rnd(0, 6.3), a: rnd(.75, 1),
    });
    const mote = () => ({
      k: "m", x: W * rnd(.18, .82), y: H * rnd(.12, .9), vx: rnd(-.12, .12), vy: rnd(-.32, -.08),
      r: rnd(.6, 1.9), t: 0, life: rnd(220, 520), tw: rnd(0, 6.3),
    });
    function count(k) { let n = 0; for (const p of parts) if (p.k === k) n++; return n; }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(Math.max(.18, Math.abs(Math.cos(p.f))), 1);
      ctx.globalAlpha = p.a;
      const g = ctx.createRadialGradient(-p.s * .3, -p.s * .3, 0, 0, 0, p.s * 1.2);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(.7, "#fbf3e2");
      g.addColorStop(1, "#ead9b8");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * .9, -p.s * .7, p.s * .8, p.s * .6, 0, p.s);
      ctx.bezierCurveTo(-p.s * .8, p.s * .6, -p.s * .9, -p.s * .7, 0, -p.s);
      ctx.fill();
      ctx.restore();
    }
    function drawDot(x, y, r, color, alpha, glow) {
      ctx.globalAlpha = alpha;
      if (glow) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(255, 220, 150,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
    function drawStar(x, y, r, alpha) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#f0fff9";
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    }

    function frame() {
      raf = 0;
      ctx.clearRect(0, 0, W, H);
      if (petalTarget > count("p") && Math.random() < .04) parts.push(petal(true));
      if (moteTarget > count("m") && Math.random() < .25) parts.push(mote());
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.k === "p") {
          p.sw += .012;
          p.x += p.vx + Math.sin(p.sw) * .45; p.y += p.vy; p.r += p.vr; p.f += p.vf;
          if (p.y > H + 20) { parts.splice(i, 1); continue; }
          drawPetal(p);
        } else if (p.k === "m") {
          p.t++; p.x += p.vx; p.y += p.vy; p.tw += .05;
          const life = p.t / p.life;
          if (life >= 1) { parts.splice(i, 1); continue; }
          const a = Math.sin(life * Math.PI) * (.55 + .45 * Math.sin(p.tw));
          drawDot(p.x, p.y, p.r, "rgba(255, 236, 190,.95)", a * .9, true);
        } else if (p.k === "d") {
          p.t++; p.vy += .09; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          if (p.t > p.life) { parts.splice(i, 1); continue; }
          ctx.save();
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = 1 - p.t / p.life;
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          ctx.restore();
        } else if (p.k === "s") {
          p.t++; p.vx *= .955; p.vy = p.vy * .955 + .03; p.x += p.vx; p.y += p.vy;
          if (p.t > p.life) { parts.splice(i, 1); continue; }
          const a = 1 - p.t / p.life;
          drawStar(p.x, p.y, p.r * (0.6 + a * .6), a);
          drawDot(p.x, p.y, p.r * .25, "rgba(255, 230, 170,1)", a * .8, true);
        }
      }
      ctx.globalAlpha = 1;
      if (parts.length || petalTarget || moteTarget) raf = requestAnimationFrame(frame);
    }
    const run = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else run();
    });

    return {
      petals(n) { petalTarget = n; for (let i = 0; i < Math.min(n, 4); i++) if (count("p") < n) parts.push(petal(false)); run(); },
      motes(n) { moteTarget = n; run(); },
      /* رقائق ذهب تتطاير من تحت الإصبع */
      dust(x, y) {
        const golds = ["#e9cf92", "#c9a95f", "#f6e7bd", "#b89b5a"];
        for (let i = 0; i < 3; i++) {
          parts.push({ k: "d", x: x + rnd(-8, 8), y: y + rnd(-6, 6), vx: rnd(-1.8, 1.8), vy: rnd(-2.6, -.4),
            s: rnd(2.5, 5.5), rot: rnd(0, 6.3), vr: rnd(-.25, .25), t: 0, life: rnd(38, 64), c: golds[(Math.random() * golds.length) | 0] });
        }
        run();
      },
      /* شرر ينفجر من موضع */
      burst(x, y, n = 46, power = 1) {
        for (let i = 0; i < n; i++) {
          const a = rnd(0, 6.283), v = rnd(2.2, 7.5) * power;
          parts.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, r: rnd(3, 7), t: 0, life: rnd(46, 90) });
        }
        run();
      },
      /* زخّة بتلات قصيرة */
      shower(n) { for (let i = 0; i < n; i++) parts.push(petal(true)); run(); },
    };
  })();

  /* ═══════════════ نافذة الموعد: زجاجٌ معشّق تحت ذهبٍ يُمسح ═══════════════ */
  (function scratchDate() {
    const box = $("scratchBox"), cv = $("scratchCv"), hint = $("scratchHint");
    let revealed = false;
    function reveal(silent) {
      if (revealed) return;
      revealed = true;
      box.classList.add("is-revealed");
      hint.classList.add("is-done");
      if (cal) {
        cal.classList.remove("ahd-wait");
        cal.classList.add("ahd-show");
      }
      if (silent) return;
      const r = box.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, r.top + r.height * .48);
      fx.shower(10);
      try { if (navigator.vibrate) navigator.vibrate(18); } catch { /* لا شيء */ }
    }
    const ctx = cv.getContext && cv.getContext("2d");
    if (!ctx || REDUCED) { reveal(true); return; }
    let dpr = 1, W = 0, H = 0, started = false, down = false, last = null, strokes = 0;

    /* طلاء الذهب: تدرّج مصقول، ونقش نافذة قوطية بارز (أعمدة ووردة)، وبريق ناعم */
    function paint() {
      const r = box.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#b4954f"); g.addColorStop(.22, "#ecd6a2"); g.addColorStop(.42, "#c3a35a");
      g.addColorStop(.6, "#f5e6bb"); g.addColorStop(.8, "#b89952"); g.addColorStop(1, "#dcc184");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      /* خطوط صقل أفقية خفيفة */
      for (let y = 0; y < H; y += 2) {
        ctx.fillStyle = `rgba(255, 255, 255,${(Math.random() * .07).toFixed(3)})`;
        ctx.fillRect(0, y, W, 1);
      }
      const u = W / 100, v = H / 140;
      const tracery = (dx, dy, color, lw) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round";
        /* القوس الداخلي */
        ctx.beginPath();
        ctx.moveTo(8 * u, 134 * v); ctx.lineTo(8 * u, 54 * v);
        ctx.bezierCurveTo(8 * u, 31 * v, 27 * u, 14 * v, 50 * u, 8 * v);
        ctx.bezierCurveTo(73 * u, 14 * v, 92 * u, 31 * v, 92 * u, 54 * v);
        ctx.lineTo(92 * u, 134 * v); ctx.closePath();
        ctx.stroke();
        /* عمودان ونافذتان مدبّبتان */
        [30, 70].forEach((cx) => {
          ctx.beginPath();
          ctx.moveTo((cx - 12) * u, 128 * v); ctx.lineTo((cx - 12) * u, 82 * v);
          ctx.quadraticCurveTo((cx - 12) * u, 70 * v, cx * u, 64 * v);
          ctx.quadraticCurveTo((cx + 12) * u, 70 * v, (cx + 12) * u, 82 * v);
          ctx.lineTo((cx + 12) * u, 128 * v);
          ctx.stroke();
        });
        /* الوردة */
        const rx = 50 * u, ry = 36 * v, rr = Math.min(17 * u, 13 * v);
        ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 6.283); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath(); ctx.arc(rx + Math.cos(a) * rr * .55, ry + Math.sin(a) * rr * .55, rr * .38, 0, 6.283); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(rx, ry, rr * .2, 0, 6.283); ctx.stroke();
        ctx.restore();
      };
      tracery(1, 1.2, "rgba(110, 91, 48,.38)", 1.3);
      tracery(0, 0, "rgba(245, 255, 250,.75)", 1.1);
      /* بريق */
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = `rgba(255, 255, 255,${rnd(.15, .7).toFixed(2)})`;
        const s = rnd(.6, 1.6);
        ctx.fillRect(rnd(0, W), rnd(0, H), s, s);
      }
      ctx.globalCompositeOperation = "destination-out";
    }
    paint();
    addEventListener("resize", () => { if (!started && !revealed) paint(); });

    function check() {
      try {
        const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let clear = 0, total = 0;
        /* داخل القوس فقط — الزاويتان العلويتان خارج القناع ولا يمسحهما أحد */
        for (let y = Math.round(cv.height * .3); y < cv.height; y += 6) {
          for (let x = 0; x < cv.width; x += 6) {
            total++;
            if (data[(y * cv.width + x) * 4 + 3] < 40) clear++;
          }
        }
        if (total && clear / total > .48) reveal();
      } catch { reveal(); }
    }
    function at(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY }; }
    function stroke(p) {
      const lw = Math.max(34, W * .15);
      ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo((last || p).x, (last || p).y);
      ctx.lineTo(p.x + .01, p.y);
      ctx.stroke();
      last = p;
      if (!started) { started = true; hint.classList.add("is-done"); }
      if (Math.random() < .7) fx.dust(p.cx, p.cy);
      if (++strokes % 6 === 0) check();
    }
    cv.addEventListener("pointerdown", (e) => {
      if (revealed) return;
      down = true; last = null;
      try { cv.setPointerCapture(e.pointerId); } catch { /* لا شيء */ }
      stroke(at(e));
    });
    cv.addEventListener("pointermove", (e) => { if (down && !revealed) stroke(at(e)); });
    /* آيفون لا يحترم touch-action على كانفاس مقنَّع دائماً فيمرّر الصفحة تحت الإصبع — نمنعه صراحةً */
    const hold = (e) => { if (!revealed && e.cancelable) e.preventDefault(); };
    cv.addEventListener("touchstart", hold, { passive: false });
    cv.addEventListener("touchmove", hold, { passive: false });
    const up = () => { if (!down) return; down = false; last = null; if (!revealed) check(); };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
  })();

  /* ═══════════════ الرحلة داخل اللوحة ═══════════════ */
  const journey = $("journey"), heroEl = $("hero");
  let geo = null, morphTick = false;
  /* النافذة: قوسٌ عموديّ بنسبة لوحةٍ معلّقة، تترك فوقها مكان الآية وتحتها مكان الاسمين */
  function measure() {
    const W = heroEl.clientWidth, H = heroEl.clientHeight;
    /* شريط الديمو أسفل الشاشة يأكل من مساحة الاسمين تحت النافذة */
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar")) || 0;
    const t = Math.round(H * .2), b = Math.round(H * .2 + bar);
    const fw = Math.min(W - 64, (H - t - b) * .7);
    const s = Math.max(32, Math.round((W - fw) / 2));
    geo = { t, b, s, r: (W - 2 * s) / 2 };
  }
  function morph() {
    morphTick = false;
    if (!geo) measure();
    const rect = journey.getBoundingClientRect();
    const span = rect.height - heroEl.clientHeight;
    const raw = span > 0 ? clamp01(-rect.top / span) : 0;
    const p = smooth(0, 1, raw);
    const st = heroEl.style;
    st.setProperty("--t", `${(geo.t * p).toFixed(1)}px`);
    st.setProperty("--b", `${(geo.b * p).toFixed(1)}px`);
    st.setProperty("--s", `${(geo.s * p).toFixed(1)}px`);
    st.setProperty("--r", `${(geo.r * p).toFixed(1)}px`);
    st.setProperty("--rb", `${(18 * p).toFixed(1)}px`);
    st.setProperty("--k", (1 - .08 * p).toFixed(4));
    st.setProperty("--ring", smooth(.3, .85, raw).toFixed(3));
    st.setProperty("--cap", smooth(.62, .95, raw).toFixed(3));
    st.setProperty("--txt", (1 - smooth(0, .28, raw)).toFixed(3));
  }
  const onMorph = () => { if (!morphTick) { morphTick = true; requestAnimationFrame(morph); } };
  if (!REDUCED) {
    addEventListener("scroll", onMorph, { passive: true });
    addEventListener("resize", () => { geo = null; onMorph(); });
    morph();
  }

  /* ═══════════════ الباب ═══════════════ */
  const gate = $("gate");
  const film = $("gateFilm");
  let started = false, opened = false, playing = false, bloomed = false, stall = 0, safety = 0;

  /* الفيلم يُحمَّل كاملاً من فتح الصفحة: آيفون لا يحمّل الفيديو قبل اللمسة، فعلى إنترنت بطيء
     كان الباب يتأخّر — نسخة في الذاكرة (blob) تبدأ فوراً عند اللمسة (كمحلاها) */
  if (window.fetch && window.URL && URL.createObjectURL) {
    fetch(film.currentSrc || film.src)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (!b || started) return;
        film.src = URL.createObjectURL(b);
        film.load();
      })
      .catch(() => { /* الرابط العادي يبقى */ });
  }

  function bloom() {
    if (bloomed) return;
    bloomed = true;
    gate.classList.add("is-blooming");
  }

  function open() {
    if (opened) return;
    opened = true;
    clearTimeout(stall);
    clearTimeout(safety);
    body.classList.remove("is-gate");
    body.classList.add("is-open");
    try { if (window.__da3waMusicGo) window.__da3waMusicGo(); } catch { /* لا شيء */ }
    setTimeout(() => { try { film.pause(); } catch { /* لا شيء */ } gate.hidden = true; }, 1700);
    afterOpen();
  }

  function start() {
    if (started) return;
    started = true;
    gate.classList.add("is-playing");
    if (film.readyState < 3) gate.classList.add("is-loading");
    /* داخل اللمسة نفسها: الموسيقى بصوتها تبدأ مع الباب، والفيلم صامت فلا تمنعه سياسة التشغيل */
    try { if (window.__da3waMusicGo) window.__da3waMusicGo(); } catch { /* لا شيء */ }
    if (REDUCED) { open(); return; }
    film.muted = true;
    const p = film.play();
    if (p && p.catch) p.catch(open);
    /* شبكة أمان لاتصال بطيء: إن لم يبدأ الفيلم خلال ١٢ ثانية تُفتح الدعوة بلا انتظار */
    stall = setTimeout(() => { if (!playing) open(); }, 12000);
  }

  film.addEventListener("playing", () => {
    playing = true;
    gate.classList.remove("is-loading");
    clearTimeout(stall);
    clearTimeout(safety);
    /* احتياطٌ إن لم يصل حدث ended (تبويب في الخلفية يوقف تحديث الوقت) */
    safety = setTimeout(open, (TIMING.film - (film.currentTime || 0) + 3) * 1000);
  });
  film.addEventListener("timeupdate", () => {
    const t = film.currentTime || 0;
    if (t >= TIMING.bloom) bloom();
    if (t >= TIMING.open) open();
  });
  film.addEventListener("ended", () => { bloom(); open(); });
  film.addEventListener("error", () => { if (started) open(); });
  gate.addEventListener("click", () => { if (!opened) start(); });

  /* ═══════════════ بعد الفتح ═══════════════ */
  /* شريط «اطلبيه هسة» في الديمو يُحقن أسفل الشاشة بعد هذا السكربت — كلمة الباب و«مرّر للأسفل»
     ترتفعان فوقه (‎--bar‎) */
  let barWatch = null;
  function liftCue() {
    const bar = $("da3wa-democta");
    const h = bar && bar.offsetHeight && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
    if (document.documentElement.style.getPropertyValue("--bar") !== `${h}px`) { geo = null; onMorph(); }
    document.documentElement.style.setProperty("--bar", `${h}px`);
    if (bar && !barWatch && "ResizeObserver" in window) { barWatch = new ResizeObserver(liftCue); barWatch.observe(bar); }
  }
  addEventListener("resize", liftCue, { passive: true });
  document.addEventListener("DOMContentLoaded", liftCue);
  addEventListener("load", liftCue);
  addEventListener("scroll", () => { body.classList.toggle("scrolled", scrollY > 40); }, { passive: true });

  /* «مرّر للأسفل» يأخذ الضيف إلى آخر الرحلة: اللوحة نافذةً والآية فوقها */
  $("scrollCue").addEventListener("click", (e) => {
    e.preventDefault();
    const end = journey.offsetTop + journey.offsetHeight - innerHeight;
    scrollTo({ top: REDUCED ? $("vow").offsetTop : end, behavior: REDUCED ? "auto" : "smooth" });
  });

  function afterOpen() {
    liftCue();
    fitNames();

    /* بتلات تتهادى على طول الدعوة، وغبارٌ ذهبيّ يطفو في نور الواجهة ما دامت ظاهرة */
    setTimeout(() => fx.petals(innerWidth > 700 ? 12 : 8), 1600);
    const hero = $("hero");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => fx.motes(e.isIntersecting ? 26 : 0), { threshold: .25 }).observe(hero);
    } else fx.motes(26);

    /* لمسةٌ على اللوحة تنثر شرراً وبتلات من موضعها */
    hero.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      fx.burst(e.clientX, e.clientY, 16, .6);
      fx.shower(2);
    });
    /* لمسةٌ على فانوس يتوهّج لهب شمعته */
    document.querySelectorAll(".lantern").forEach((lantern) => lantern.addEventListener("click", () => {
      const f = lantern.querySelector(".flame");
      f.classList.remove("flare");
      void f.offsetWidth;
      f.classList.add("flare");
      const r = f.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, r.top + r.height / 3, 10, .45);
    }));

    /* الختام: حلقة الأبواب الحيّة تُحمَّل حين يقترب الضيف منها، وتتوقّف بعيداً عنها */
    const closingFilm = $("closingFilm");
    const playClosing = () => {
      if (!closingFilm.src && closingFilm.dataset.src) closingFilm.src = closingFilm.dataset.src;
      const p = closingFilm.play();
      if (p && p.catch) p.catch(() => { /* الصورة الثابتة تبقى */ });
    };
    if ("IntersectionObserver" in window && !REDUCED) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) playClosing(); else closingFilm.pause(); },
        { rootMargin: "300px 0px" }).observe($("closing"));
    }

    const items = document.querySelectorAll("[data-reveal], [data-draw], .lead, .count, .closing");
    if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .12 });
    items.forEach((el) => io.observe(el));
  }
})();
