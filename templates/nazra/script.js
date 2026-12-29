/* «نظرة» — نظرةٌ من خلف الستارة، ثم ليلةٌ تضيئها المصابيح والفوانيس.
 *
 * الدخولية فيلمٌ واحد صامت (assets/gate.mp4، ٨٫٧ث، يبنيه scripts/gen-nazra.mjs من مادّتَي كرار وحدهما):
 * ستارةٌ مغلقة يزيحها كفّ العروس فتطلّ على عقد قرانها، ثم تنسدل الستارة من الجانبين وتنفتح على العروسين
 * في ليلة الشرفة — وآخر إطارٍ هو اللوحة نفسها، فتذوب البوابة بلا أثر وتُضاء المصابيح والشموع تباعاً.
 * لمسة الضيف تبدأ الفيلم والموسيقى معاً (__da3waMusicGo داخل اللمسة نفسها — آيفون لا يسمح بالصوت بعدها).
 *
 * بعدها اللوحة حيّة: كل مصباحٍ وشمعة يومض على موضعه منها، وغبارٌ ذهبيّ يطفو، وأسفلها يذوب في ورقٍ عاجيّ
 * يحمل الاسمين. الموعد خلف ستارةٍ صغيرة يزيحها الضيف بإصبعه كما أزاحتها العروس فيطلّ على الشرفة نفسها،
 * والعدّ أربعة فوانيس نحاسية كفوانيس اللوحة. (النزول عاديّ بلا تحويلٍ للصورة، وبلا قسم ختام — طلب كرار.)
 *
 * كل نصوص الصفحة من المحرّر وتُكتب بـtextContent (لا HTML).
 */
(() => {
  "use strict";

  /* المشغّل لا يبدأ بأول لمسة عابرة — لمسة الستارة تسلّمه الموسيقى */
  window.__da3waMusicManualStart = true;

  /* الفيلم ٨٫٦٧ث: آخره اللوحة نفسها — البوابة تذوب قبيل نهايته */
  const TIMING = { open: 8.5, film: 8.67 };

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const cfg = (window.__INVITE__ && window.__INVITE__.config) || {};
  const LIVE = !!window.__INVITE__;
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const setText = (el, v) => { if (el && v) el.textContent = v; };
  const REDUCED = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* المحوّل يهرّب بعض الحقول لـinnerHTML (&amp;…) — نفكّها في textarea (لا يُنفَّذ) ثم نكتبها نصّاً */
  const plain = (s) => { const t = document.createElement("textarea"); t.innerHTML = text(s); return t.value; };

  /* ═══ الأسماء ═══ */
  const groom = text(cfg.groom), bride = text(cfg.bride);
  const couple = text(cfg.coupleLine);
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

  /* ═══ النصوص ═══ */
  /* فوق الاسمين: الآية (طلب كرار: «بدال النص آية قرآنية: ومن آياته أن خلق لكم…») — وبلاها لا شيء.
     و«النصّ تحت الأسماء» (heroSub) يفتتح بطاقة الدعوة كي لا يضيع ما كتبه الزبون */
  const verse = text(cfg.verse);
  if (verse) $("heroVerse").textContent = verse;
  else if (LIVE) $("heroVerse").textContent = "";
  const sub = text(cfg.heroSub);
  if (sub) $("heroSub").textContent = sub;
  else if (LIVE) $("heroSub").textContent = "";
  setText($("invitationText"), text(cfg.invitationText));
  setText($("groomParents"), text(cfg.groomParents));
  setText($("brideParents"), text(cfg.brideParents));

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
  const kicker = document.querySelector(".date__kicker");
  if (cfg.showDateKicker === false) kicker.hidden = true;
  else setText(kicker, text(cfg.dateKicker));
  if (when) {
    const wd = fromCal(".cal-wd") || DAYS[new Date(Date.UTC(when.y, when.mo - 1, when.d)).getUTCDay()];
    $("sdWeekday").textContent = /^يوم/.test(wd) ? wd : `يوم ${wd}`;
    $("sdMonth").textContent = fromCal(".cal-top") || `${MONTHS[when.mo - 1]} ${when.y}`;
    $("sdTime").textContent = text(cfg.timeText) || fromCal(".cal-time")
      || `${when.h % 12 || 12}:${String(when.mi).padStart(2, "0")} ${when.h >= 12 ? "مساءً" : "صباحاً"}`;
    /* شهر الحفل كاملاً — الأسبوع يبدأ بالسبت كتقاويم المنطقة، والجمعة عطلة بلونٍ آخر، ويوم الحفل مطوَّق */
    const grid = $("calGrid");
    ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"].forEach((n) => {
      const h = document.createElement("span");
      h.className = "cal__wd";
      h.textContent = n;
      grid.append(h);
    });
    const lead = (new Date(when.y, when.mo - 1, 1).getDay() + 1) % 7; // إزاحة أول الشهر عن السبت
    const days = new Date(when.y, when.mo, 0).getDate();
    for (let i = 0; i < lead; i++) {
      const e = document.createElement("span");
      e.className = "cal__day cal__day--pad";
      grid.append(e);
    }
    for (let dd = 1; dd <= days; dd++) {
      const c = document.createElement("span");
      c.className = "cal__day" + ((lead + dd - 1) % 7 === 6 ? " cal__day--fri" : "") + (dd === when.d ? " cal__day--event" : "");
      c.textContent = String(dd);
      if (dd === when.d) c.setAttribute("aria-label", `يوم الحفل ${dd}`);
      grid.append(c);
    }
  } else {
    /* بلا موعد مضبوط: لا شبكة — نصّا التاريخ والوقت كما كتبهما الزبون */
    $("calGrid").hidden = true;
    $("sdMonth").textContent = text(cfg.dateText);
    $("sdWeekday").textContent = "";
    $("sdTime").textContent = text(cfg.timeText);
  }
  if (!$("sdWeekday").textContent || !$("sdTime").textContent) document.querySelector(".calendar__dot").hidden = true;
  /* بطاقة «احفظ الموعد» من المنصّة تُخفى (CSS) وصفحة التقويم تحلّ محلّها — نأخذ منها زرَّي تقويم الهاتف */
  const calLinks = cal ? cal.querySelectorAll(".cal-btns a") : [];
  calLinks.forEach((a) => { const b = a.cloneNode(true); b.className = "calendar__btn"; $("calBtns").append(b); });
  if (calLinks.length) $("calBtns").hidden = false;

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
      li.innerHTML = '<span class="program__dot" aria-hidden="true"></span><span><span class="program__time"></span><span class="program__title"></span></span>';
      li.querySelector(".program__time").textContent = plain(p.time);
      li.querySelector(".program__title").textContent = plain(p.title);
      $("programList").append(li);
    });
    $("programSec").hidden = false;
  }

  /* ═══ التنويهات: مصباحٌ صغير لكل تنويه ═══ */
  const notes = (Array.isArray(cfg.notes) ? cfg.notes : []).map(plain).filter(Boolean).slice(0, 6);
  notes.forEach((note) => {
    const li = document.createElement("li");
    li.className = "note";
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

  /* ═══ أقسام المنصّة: تُحقن بآخر <main> — تأكيد الحضور بعد التنويهات والتواصل ═══ */
  const rsvp = $("da3wa-rsvp");
  if (rsvp) ($("contactBox").hidden ? $("notesSec") : $("contactBox")).after(rsvp);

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

  /* ═══════════════ المؤثّرات: يراعاتٌ تطفو وتومض، وشررٌ ذهبي ═══════════════ */
  const fx = (() => {
    const cv = $("fx");
    const ctx = cv && cv.getContext && cv.getContext("2d");
    if (!ctx || REDUCED) return { flies() {}, burst() {} };
    let W = 0, H = 0, dpr = 1, raf = 0, flyTarget = 0;
    const parts = [];
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    addEventListener("resize", size);

    /* يراعة: تهيم ببطء، وتومض نبضاتٍ ناعمة */
    const fly = () => ({
      k: "f", x: W * rnd(.06, .94), y: H * rnd(.2, .95), a: rnd(0, 6.3), v: rnd(.12, .34),
      r: rnd(1.1, 2.2), t: 0, life: rnd(420, 900), ph: rnd(0, 6.3), sp: rnd(.025, .06),
    });
    function count(k) { let n = 0; for (const p of parts) if (p.k === k) n++; return n; }
    function dot(x, y, r, alpha) {
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      g.addColorStop(0, "rgba(255, 236, 170,.95)");
      g.addColorStop(.35, "rgba(255, 214, 120,.35)");
      g.addColorStop(1, "rgba(255, 200, 110,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * 5, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#fffbe8";
      ctx.beginPath(); ctx.arc(x, y, r * .7, 0, 6.283); ctx.fill();
    }
    function star(x, y, r, alpha) {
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
      if (flyTarget > count("f") && Math.random() < .08) parts.push(fly());
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.k === "f") {
          p.t++; p.a += rnd(-.08, .08); p.x += Math.cos(p.a) * p.v; p.y += Math.sin(p.a) * p.v - .05; p.ph += p.sp;
          const life = p.t / p.life;
          if (life >= 1 || p.y < -20) { parts.splice(i, 1); continue; }
          const blink = Math.pow(Math.max(0, Math.sin(p.ph)), 3);
          dot(p.x, p.y, p.r, Math.sin(life * Math.PI) * (.25 + .75 * blink));
        } else if (p.k === "s") {
          p.t++; p.vx *= .955; p.vy = p.vy * .955 + .03; p.x += p.vx; p.y += p.vy;
          if (p.t > p.life) { parts.splice(i, 1); continue; }
          const a = 1 - p.t / p.life;
          star(p.x, p.y, p.r * (.6 + a * .6), a);
          dot(p.x, p.y, p.r * .22, a * .8);
        }
      }
      ctx.globalAlpha = 1;
      if (parts.length || flyTarget) raf = requestAnimationFrame(frame);
    }
    const run = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else run();
    });
    return {
      flies(n) { flyTarget = n; run(); },
      /* شررٌ ذهبي ينفجر من موضع */
      burst(x, y, n = 40, power = 1) {
        for (let i = 0; i < n; i++) {
          const a = rnd(0, 6.283), v = rnd(2, 7) * power;
          parts.push({ k: "s", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, r: rnd(3, 7), t: 0, life: rnd(46, 90) });
        }
        run();
      },
    };
  })();

  /* ═══════════════ الستارة (الدخولية) ═══════════════ */
  const gate = $("gate");
  const film = $("gateFilm");
  let started = false, opened = false, playing = false, stall = 0, safety = 0;

  /* الفيلم يُحمَّل كاملاً من فتح الصفحة: آيفون لا يحمّل الفيديو قبل اللمسة، فعلى إنترنت بطيء
     كانت الستارة تتأخّر — نسخة في الذاكرة (blob) تبدأ فوراً عند اللمسة (كعهد ومحلاها) */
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

  function open() {
    if (opened) return;
    opened = true;
    clearTimeout(stall);
    clearTimeout(safety);
    body.classList.remove("is-gate");
    body.classList.add("is-open");
    try { if (window.__da3waMusicGo) window.__da3waMusicGo(); } catch { /* لا شيء */ }
    /* آخر إطار هو اللوحة نفسها: تذوب البوابة، ثم تُضاء المصابيح والشموع واحداً واحداً */
    setTimeout(() => body.classList.add("is-lit"), 350);
    setTimeout(() => { try { film.pause(); } catch { /* لا شيء */ } gate.hidden = true; }, 1100);
    afterOpen();
  }

  function start() {
    if (started) return;
    started = true;
    gate.classList.add("is-playing");
    if (film.readyState < 3) gate.classList.add("is-loading");
    /* داخل اللمسة نفسها: الموسيقى بصوتها تبدأ مع الستارة، والفيلم صامت فلا تمنعه سياسة التشغيل */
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
  film.addEventListener("timeupdate", () => { if ((film.currentTime || 0) >= TIMING.open) open(); });
  film.addEventListener("ended", open);
  film.addEventListener("error", () => { if (started) open(); });
  gate.addEventListener("click", () => { if (!opened) start(); });

  /* ═══════════════ بعد الفتح ═══════════════ */
  /* شريط «اطلبيه هسة» في الديمو يُحقن أسفل الشاشة بعد هذا السكربت — الاسمان و«مرّر للأسفل» يرتفعان فوقه */
  let barWatch = null;
  function liftCue() {
    const bar = $("da3wa-democta");
    const h = bar && bar.offsetHeight && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
    document.documentElement.style.setProperty("--bar", `${h}px`);
    if (bar && !barWatch && "ResizeObserver" in window) { barWatch = new ResizeObserver(liftCue); barWatch.observe(bar); }
  }
  addEventListener("resize", liftCue, { passive: true });
  document.addEventListener("DOMContentLoaded", liftCue);
  addEventListener("load", liftCue);
  addEventListener("scroll", () => { body.classList.toggle("scrolled", scrollY > 40); }, { passive: true });

  /* «مرّر للأسفل» يأخذ الضيف إلى بطاقة الدعوة */
  $("scrollCue").addEventListener("click", (e) => {
    e.preventDefault();
    scrollTo({ top: $("vow").offsetTop, behavior: REDUCED ? "auto" : "smooth" });
  });

  function afterOpen() {
    liftCue();
    fitNames();

    /* غبارٌ ذهبيّ يطفو في نور الشرفة ما دامت اللوحة ظاهرة، وأقلّ على طول الدعوة */
    const hero = $("hero");
    setTimeout(() => {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([e]) => fx.flies(e.isIntersecting ? (innerWidth > 700 ? 26 : 16) : 7), { threshold: .25 }).observe(hero);
      } else fx.flies(14);
    }, 2200);

    /* لمسةٌ على اللوحة تنثر شرراً من موضعها */
    hero.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      fx.burst(e.clientX, e.clientY, 16, .55);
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

    /* الأقسام حاضرة كلّها بلا ظهورٍ تباعاً مع التمرير (كرار: «تظهر تباعاً بشكل مزعج كأنها تتحمّل»)؛
       شموع الفوانيس تُضاء مع فتح الستارة */
    $("countdown").classList.add("in");
  }
})();
