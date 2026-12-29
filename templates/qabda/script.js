/* ============================================================
   قالب qabda «قِبضة» — بشارة مولود جديد
   عدّل بيانات المولود من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window !== "undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  celebrant: "جنى",                 // اسم المولود
  groom: "جنى",                     // نسخة احتياطية للاسم
  parents: "عائلة العبيدي",
  host: "عائلة العبيدي",
  bride: "عائلة العبيدي",
  gender: "boy",                     // 'boy' | 'girl' | فارغ

  // ===== بطاقة البشارة =====
  birthDate: "١٧ آب ٢٠٢٦",           // تاريخ الولادة — اختياري
  birthTime: "٣:٤٠ فجراً",            // ساعة الولادة — اختياري
  weight: "٣.٢ كغم",                 // الوزن — اختياري
  length: "٥٠ سم",                   // الطول — اختياري (يضبط حجم بصمة القدم)

  // موعد الاستقبال/العقيقة — اتركه فارغاً إن لم يكن هناك حفل
  date: "2026-10-17T17:00:00",
  dateText: "يوم السبت، ١٧ تشرين الأول ٢٠٢٦",
  timeText: "الساعة الخامسة عصراً",

  heroSub: "بقلبٍ يمتلئ حمداً وفرحاً، نشارككم بشارة قدوم صغيرنا",
  verse: "أهلاً بأحلى مولود",

  invitationText: "بقلوبٍ مفعمةٍ بالحمد والسرور، نبشّركم بقدوم مولودٍ جديد أضاء حياتنا. ندعوكم لمشاركتنا فرحة هذه البشارة.",

  venueName: "قاعة الندى للمناسبات",
  venueAddr: "بغداد — حي الجادرية",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  program: [
    { time: "٥:٠٠ عصراً", title: "استقبال الأحبة" },
    { time: "٥:٤٥ عصراً", title: "التهنئة والتصوير" },
    { time: "٦:٣٠ مساءً", title: "وليمة الرقص والسهرة" },
    { time: "٧:٣٠ مساءً", title: "الرقص والسهرة" },
  ],

  notes: [
    "حضوركم وأطفالكم أحلى هديّة لنا",
    "هناك ركن للتصوير وتوزيعات للضيوف",
    "شاركونا الدعاء للمولود بالصحّة والبركة",
  ],

  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#أهلاً_جنى",
  contactLabel: "للتواصل والتهنئة",
  contactName: "أبو جنى",
  contactPhone: "+9647700000000",
  closingHost: "بدعوة من عائلة العبيدي",

  /* صورة الزبون — يرفعها من صفحة التعديل، وهذه صورة المعاينة فقط */
  images: { hero: "./assets/demo-photo.jpg" },
};

/* ============================================================
   أدوات
   ============================================================ */
const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function toAr(s) { return String(s).replace(/[0-9]/g, (d) => AR_DIGITS[+d]); }
function toEnNum(s) { return String(s).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[٫،]/g, "."); }
function has(v) { return v != null && String(v).trim() !== ""; }
function setText(id, value) { const el = document.getElementById(id); if (el && value != null) el.textContent = value; }
function show(id, on) { const el = document.getElementById(id); if (el) el.hidden = !on; }
function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

/** يفصل «٣.٢ كغم» إلى رقم ووحدة.
    ملاحظة: لا نستعمل \d لأنها لا تشمل الأرقام العربية-الهندية، والقيم تصل عربية. */
function splitValueUnit(raw) {
  const s = String(raw).trim();
  const m = s.match(/^([0-9٠-٩][0-9٠-٩.,٫\s]*?)\s*([^\d0-9٠-٩.,٫].*)?$/);
  if (!m) return { num: s, unit: "" };
  return { num: m[1].trim(), unit: (m[2] || "").trim() };
}

/** عدد المنازل العشرية في رقم — من الأرقام وحدها لا من الوحدة الملتصقة */
function decimalsOf(numEn) {
  const frac = String(numEn).split(".")[1] || "";
  return frac.replace(/[^0-9]/g, "").length;
}

/** رقم بالعربية مع الفاصلة العشرية العربية «٫».
    النقطة اللاتينية تُرسم نقطةً صغيرة تطابق شكل الصفر «٠» فتُقرأ ٣.٢ كأنها ٣٠٢. */
function toArNum(s) { return toAr(String(s)).replace(/\./g, "٫"); }

/* ============================================================
   تعبئة المحتوى
   ============================================================ */
function fillContent() {
  const c = WEDDING_CONFIG;
  const babyName = c.celebrant || c.babyName || "";
  const parents = c.parents || c.host || c.bride;

  setText("celebrantName", babyName || null);
  setText("coverKicker", c.heroSub || "بقلبٍ يمتلئ حمداً وفرحاً، نشارككم بشارة قدوم صغيرنا");
  setText("heroKicker", c.heroSub || "بقلبٍ يمتلئ حمداً وفرحاً، نشارككم بشارة قدوم صغيرنا");
  setText("heroGreet", babyName ? `أهلاً بـ ${babyName}` : "");
  setText("heroVerse", c.verse);
  setText("invitationText", c.invitationText);
  setText("closingNote", c.closingNote);
  setText("closingHashtag", c.hashtag);
  setText("closingHost", c.closingHost || (parents ? `بدعوة من ${parents}` : ""));

  buildCertificate(c);
  buildPhoto(c);
  buildEvent(c);
  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);

  if (babyName) document.title = `بشارة مولود — ${babyName}`;
}

/* ---------------- بطاقة البشارة ---------------- */
function buildCertificate(c) {
  const grid = document.getElementById("certGrid");
  if (!grid) return;
  const rows = [
    { label: "تاريخ الولادة", value: c.birthDate, count: false },
    { label: "ساعة الولادة",  value: c.birthTime, count: false },
    { label: "الوزن",         value: c.weight,    count: true  },
    { label: "الطول",         value: c.length,    count: true  },
  ].filter((r) => has(r.value));

  if (!rows.length) { show("certSection", false); return; }

  grid.innerHTML = "";
  rows.forEach((r) => {
    const wrap = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = r.label;
    const dd = document.createElement("dd");

    const { num, unit } = splitValueUnit(r.value);
    const n = r.count ? parseFloat(toEnNum(num)) : NaN;

    if (r.count && isFinite(n)) {
      const dec = decimalsOf(toEnNum(num));
      const nEl = document.createElement("span");
      nEl.className = "n"; nEl.dataset.to = String(n); nEl.dataset.dec = String(dec);
      nEl.textContent = toArNum(n.toFixed(dec));
      dd.appendChild(nEl);
      if (unit) { const u = document.createElement("span"); u.className = "u"; u.textContent = unit; dd.appendChild(u); }
    } else {
      dd.textContent = toAr(r.value);
    }

    wrap.append(dt, dd);
    grid.appendChild(wrap);
  });
}

/** عدّ تصاعدي لأرقام البطاقة عند ظهورها */
function runCountUps(root) {
  if (reduced()) return;
  root.querySelectorAll(".n[data-to]").forEach((el) => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const to = parseFloat(el.dataset.to);
    const dec = parseInt(el.dataset.dec || "0", 10);
    const dur = 1000, t0 = performance.now();
    const land = () => { el.textContent = toArNum(to.toFixed(dec)); };
    /* ضمان: مؤقّت الرسم لا يعمل في تبويب خلفي أو جهاز بوضع اقتصاد الطاقة،
       ولولا هذا لبقي الوزن معروضاً «٠٫٠» إلى الأبد. */
    setTimeout(land, dur + 250);
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = toArNum((to * (1 - Math.pow(1 - p, 3))).toFixed(dec));
      if (p < 1) requestAnimationFrame(step);
      else land();
    })(t0);
  });
}

/* ---------------- صورة الزبون خلف مرآة مضبّبة ---------------- */
function buildPhoto(c) {
  const src = (c.images || {}).hero;
  const img = document.getElementById("heroPhotoImg");
  if (!img || !src) { show("photoSection", false); return; }
  img.onload = () => { show("photoSection", true); setupFog(); };
  img.onerror = () => show("photoSection", false);
  img.src = src;
}

/* الضباب طبقة كانفاس فوق الصورة تُمحى بالإصبع.
   يُستدعى بعد إظهار القسم كي يكون للحاوية قياس فعليّ. */
function setupFog() {
  const wrap = document.getElementById("fogWrap");
  const cv   = document.getElementById("fogCanvas");
  const cap  = document.getElementById("photoCap");
  if (!wrap || !cv || cv.dataset.ready) return;

  /* من يطلب تقليل الحركة يرى الصورة مباشرة */
  if (reduced()) { cv.remove(); if (cap) cap.textContent = "أول صورة"; return; }
  cv.dataset.ready = "1";

  const ctx = cv.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let started = false, gone = false, drawing = false, moves = 0, last = null;

  /* مسبار صغير لقياس نسبة المسح — أرخص بكثير من قراءة الكانفاس كاملاً */
  const probe = document.createElement("canvas");
  probe.width = 40; probe.height = 50;
  const pctx = probe.getContext("2d", { willReadFrequently: true });

  function paintFog() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = r.width, h = r.height;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0,   "rgba(253, 251, 247,.975)");
    g.addColorStop(0.5, "rgba(247, 244, 238,.955)");
    g.addColorStop(1,   "rgba(241, 237, 230,.975)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    /* تكاثف: بقع ضوء ناعمة تعطي إحساس البخار لا اللون المسطّح */
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = Math.random() * h, rr = 3 + Math.random() * 11;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rr);
      rg.addColorStop(0, "rgba(255, 255, 255,.5)");
      rg.addColorStop(1, "rgba(255, 255, 255,0)");
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
    }
  }

  function dab(x, y) {
    const r = Math.max(24, wrap.clientWidth * 0.115);
    ctx.globalCompositeOperation = "destination-out";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0,   "rgba(22, 54, 45,1)");
    g.addColorStop(0.55, "rgba(22, 54, 45,.9)");
    g.addColorStop(1,   "rgba(22, 54, 45,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }

  /* نملأ ما بين النقطتين كي لا تنقطع المسحة السريعة */
  function stroke(x, y) {
    if (last) {
      const dx = x - last.x, dy = y - last.y;
      const steps = Math.ceil(Math.hypot(dx, dy) / 10);
      for (let i = 1; i < steps; i++) dab(last.x + (dx * i) / steps, last.y + (dy * i) / steps);
    }
    dab(x, y);
    last = { x, y };
  }

  function clearedPct() {
    pctx.clearRect(0, 0, 40, 50);
    pctx.drawImage(cv, 0, 0, 40, 50);
    const d = pctx.getImageData(0, 0, 40, 50).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 40) n++;
    return n / 2000;
  }

  function finish() {
    if (gone) return;
    gone = true;
    cv.classList.add("is-gone");
    if (cap) { cap.textContent = "أول صورة"; cap.classList.remove("is-dim"); }
    setTimeout(() => cv.remove(), 900);
  }

  function pos(e) {
    const r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  cv.addEventListener("pointerdown", (e) => {
    if (gone) return;
    drawing = true; started = true; last = null;
    if (cap) cap.classList.add("is-dim");
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    const p = pos(e); stroke(p.x, p.y);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drawing || gone) return;
    const p = pos(e); stroke(p.x, p.y);
    if (++moves % 8 === 0 && clearedPct() > 0.55) finish();
  });
  const stop = () => { drawing = false; last = null; if (!gone && clearedPct() > 0.55) finish(); };
  cv.addEventListener("pointerup", stop);
  cv.addEventListener("pointercancel", stop);
  cv.addEventListener("pointerleave", stop);

  /* شبكة أمان: من لم يمسح خلال ١٤ ثانية من ظهور القسم تنكشف له الصورة وحدها */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => {
      en.forEach((x) => {
        if (!x.isIntersecting) return;
        io.disconnect();
        setTimeout(() => { if (!started) finish(); }, 14000);
      });
    }, { threshold: 0.5 });
    io.observe(wrap);
  }

  /* دوران الشاشة يغيّر القياس — نعيد الرسم ما دام الضيف لم يبدأ بعد */
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => { if (!started && !gone) paintFog(); }).observe(wrap);
  }

  paintFog();
}

/* ---------------- أقسام الحفل — تظهر فقط إن كان هناك حفل ---------------- */
function buildEvent(c) {
  const hasVenue = has(c.venueName) || has(c.venueAddr) || has(c.mapUrl);
  const when = new Date(c.date).getTime();
  const hasFutureDate = isFinite(when) && when > Date.now();

  show("venueSection", hasVenue);
  if (hasVenue) {
    setText("venueDate", c.dateText);
    setText("venueTime", c.timeText);
    setText("venueName", c.venueName);
    setText("venueAddr", c.venueAddr);
    const mapBtn = document.getElementById("mapBtn");
    if (mapBtn) {
      if (has(c.mapUrl)) mapBtn.href = c.mapUrl;
      else mapBtn.style.display = "none";
    }

    /* صورة القاعة التي يرفعها الزبون — لا تُكشف إلا بعد نجاح تحميلها فعلاً،
       فرابطٌ معطوب يترك بطاقة المكان كما هي تماماً بلا فجوة ولا إطار فارغ. */
    const im = c.images || {};
    if (im.venue) {
      const vEl = document.getElementById("venuePhoto");
      if (vEl) {
        const vProbe = new Image();
        vProbe.onload = () => {
          vEl.style.backgroundImage = `url("${im.venue}")`;
          vEl.classList.add("has-img");
        };
        vProbe.src = im.venue;
      }
    }
  }
  show("whenSection", hasFutureDate);
  if (hasFutureDate) setupCountdown(when);
}

function buildTimeline(items) {
  const ul = document.getElementById("timeline");
  if (!ul || !Array.isArray(items) || !items.length) { show("programSection", false); return; }
  ul.innerHTML = "";
  items.forEach((it) => {
    const li = document.createElement("li");
    li.className = "timeline__item";
    const dot = document.createElement("span"); dot.className = "timeline__dot"; dot.setAttribute("aria-hidden", "true");
    const tm = document.createElement("span"); tm.className = "timeline__time"; tm.textContent = it.time;
    const ttl = document.createElement("span"); ttl.className = "timeline__title"; ttl.textContent = it.title;
    li.append(dot, tm, ttl);
    ul.appendChild(li);
  });
  show("programSection", true);
}

function buildNotes(items) {
  const ul = document.getElementById("notesList");
  if (!ul || !Array.isArray(items) || !items.length) {
    /* «الملاحظة البارزة» المحقونة قبل القائمة تُنقل خارج القسم قبل إخفائه */
    const sec = document.getElementById("notesSection"), note = sec && sec.querySelector("#da3wa-note");
    if (note) sec.before(note);
    show("notesSection", false); return;
  }
  ul.innerHTML = "";
  items.forEach((txt) => {
    const li = document.createElement("li");
    li.className = "notes__item";
    const mark = document.createElement("span"); mark.className = "notes__mark"; mark.setAttribute("aria-hidden", "true"); mark.textContent = "❁";
    const body = document.createElement("span"); body.textContent = txt;
    li.append(mark, body);
    ul.appendChild(li);
  });
  show("notesSection", true);
}

function buildContact(c) {
  const link = document.getElementById("contactLink");
  const label = document.querySelector(".contact__label");
  if (label && c.contactLabel) label.textContent = c.contactLabel;
  if (!link) return;
  if (has(c.contactPhone)) {
    link.href = "https://wa.me/" + String(c.contactPhone).replace(/[^0-9]/g, "");
    link.target = "_blank"; link.rel = "noopener";
    link.textContent = c.contactName || c.contactPhone;
  } else {
    const box = document.getElementById("contactBox");
    if (box) box.style.display = "none";
  }
}

/* ============================================================
   القبضة — الضيف يثبّت إصبعه فيتقدّم الفيديو ويُطبق الكفّ
   ============================================================ */
const IDLE_END   = 2.40;   // نهاية مقطع السكون (الكفّ مفتوح)
const GRIP_START = 2.40;   // بداية الانطباق
const GRIP_END   = 4.75;   // اكتمال القبضة
const GRIP_RATE  = 1.35;   // تسريع بسيط: ٢٫٣٥ث من الفيديو ≈ ١٫٧ث تثبيت
const REST_AT    = 1.60;   // إليها يرجع الكفّ عند رفع الإصبع — داخل مقطع السكون

function setupGrip() {
  const cover = document.getElementById("cover");
  const hit   = document.getElementById("grip");
  const vid   = document.getElementById("entrance");
  const invite = document.getElementById("invite");
  const fill  = document.getElementById("progFill");
  const btn   = document.getElementById("openBtn");
  const hint  = document.getElementById("coverHint");
  if (!cover || !hit || !invite) return;

  let held = false, done = false, touched = false;
  let poll = 0, rewind = 0, sayTimer = 0;

  /* رسائل الإرشاد — أهمّها رسالة «استمرّ»: تظهر لحظة الضغط لا بعد انتظار،
     لأن الضيف لا يعرف من تلقاء نفسه أن عليه تثبيت إصبعه. */
  const SAY_IDLE  = "ثبّت إصبعك ولا ترفعه";
  const SAY_HOLD  = "استمرّ بالضغط… لا ترفع إصبعك";
  const SAY_EARLY = "ارفعت إصبعك مبكراً — ثبّته حتى تكتمل القبضة";

  function say(msg, pulse) {
    if (!hint) return;
    clearTimeout(sayTimer);
    hint.textContent = msg;
    hint.hidden = false;
    hint.classList.toggle("is-urgent", !!pulse);
  }
  function hush() { if (hint) { clearTimeout(sayTimer); hint.hidden = true; hint.classList.remove("is-urgent"); } }

  const hintTimer = setTimeout(() => { if (!touched) say(SAY_IDLE, false); }, 6000);
  const btnTimer  = setTimeout(() => { if (!done && btn) btn.hidden = false; }, 12000);

  /* لو تعذّر الفيديو أصلاً (شبكة/ترميز) نكشف الزر فوراً بدل ترك الضيف عالقاً */
  if (vid) vid.addEventListener("error", () => { if (btn) btn.hidden = false; });

  const setProg = (p) => { if (fill) fill.style.width = (Math.max(0, Math.min(1, p)) * 100) + "%"; };

  /* ---- السكون: لفّة هادئة على مقطع الكفّ المفتوح ---- */
  function idleLoop() {
    if (!vid || held || done) return;
    if (vid.currentTime >= IDLE_END) { try { vid.currentTime = 0; } catch (_) {} }
  }
  function startIdle() {
    if (!vid || done) return;
    vid.playbackRate = 1;
    const p = vid.play();
    if (p && p.catch) p.catch(() => { /* التشغيل التلقائي محظور — الملصق يكفي */ });
  }

  /* ---- التثبيت ---- */
  function start(e) {
    if (done || held) return;
    if (e && e.cancelable) e.preventDefault();
    touched = true;
    clearTimeout(hintTimer);
    say(SAY_HOLD, true);                 /* التنبيه يظهر لحظة الضغط */
    if (rewind) { clearInterval(rewind); rewind = 0; }
    held = true;
    cover.classList.add("is-held");
    if (fill) fill.classList.remove("is-resetting");

    if (!vid || reduced()) { setProg(1); complete(); return; }

    try { vid.currentTime = GRIP_START; } catch (_) {}
    vid.playbackRate = GRIP_RATE;

    /* لو رفض المتصفح التشغيل (سياسة تشغيل، تبويب خلفي، جهاز مقتصد) لا نقفز
       للبشارة — نحرّك مؤشّر الفيديو بأنفسنا فتنطبق القبضة على أي حال. */
    let scrub = false, scrubFrom = 0;
    let seenT = GRIP_START, seenAt = performance.now();
    const goScrub = () => { if (!scrub) { scrub = true; scrubFrom = performance.now(); } };

    const p = vid.play();
    if (p && p.catch) p.catch(goScrub);

    clearInterval(poll);
    poll = setInterval(() => {
      if (!held || done) return;
      const now = performance.now();
      let t;

      if (scrub) {
        t = Math.min(GRIP_END, seenT + ((now - scrubFrom) / 1000) * GRIP_RATE);
        try { vid.currentTime = t; } catch (_) {}
      } else {
        t = vid.currentTime;
        if (t > seenT + 0.01) { seenT = t; seenAt = now; }
        else if (now - seenAt > 320) { goScrub(); t = seenT; }   /* الفيديو واقف */
      }

      setProg((t - GRIP_START) / (GRIP_END - GRIP_START));
      if (t >= GRIP_END - 0.03) complete();
    }, 40);
  }

  /* ---- رفع الإصبع قبل الاكتمال: الكفّ ينفتح راجعاً ---- */
  function release() {
    if (done || !held) return;
    held = false;
    cover.classList.remove("is-held");
    say(SAY_EARLY, true);                /* شرح سبب عودة الكفّ مفتوحاً */
    sayTimer = setTimeout(() => say(SAY_IDLE, false), 2600);
    clearInterval(poll); poll = 0;
    if (fill) fill.classList.add("is-resetting");
    setProg(0);
    if (!vid) return;

    /* نرجع إلى داخل مقطع السكون لا إلى الصفر: مسافة أقصر، والكفّ يعود
       مفتوحاً تماماً، ثم تكمل اللفّة الهادئة من حيث اعتادها الضيف. */
    vid.pause();
    const from = vid.currentTime;
    const steps = 8;
    let i = 0;
    clearInterval(rewind);
    rewind = setInterval(() => {
      i++;
      const t = from + (REST_AT - from) * (i / steps);
      try { vid.currentTime = Math.max(0, t); } catch (_) {}
      if (i >= steps) {
        clearInterval(rewind); rewind = 0;
        if (fill) fill.classList.remove("is-resetting");
        startIdle();
      }
    }, 40);
  }

  /* ---- اكتملت القبضة ---- */
  function complete() {
    if (done) return;
    done = true; held = false;
    clearInterval(poll); clearInterval(rewind);
    clearTimeout(hintTimer); clearTimeout(btnTimer);
    hush();
    setProg(1);
    /* نترك الفيديو يكمل مقطع الاستقرار خلف الوميض — القبضة تهدأ لا تنقطع */
    if (vid) vid.playbackRate = 1;
    open();
  }

  function open() {
    const dur = reduced() ? 0 : 620;
    if (!reduced()) cover.classList.add("is-flash");
    setTimeout(() => {
      cover.classList.add("is-open");
      invite.setAttribute("aria-hidden", "false");
      document.querySelectorAll(".hero.reveal").forEach((el) => el.classList.add("is-visible"));
      /* is-in تُشغّل ظهور البشرى والاسم والترحيب متدرّجاً */
      const cap = document.querySelector(".heroShot__cap");
      if (cap) {
        cap.classList.add("is-in");
        /* لو مرّت مدّة الظهور والبشرى ما زالت شفّافة فحركات CSS لا تعمل على
           هذا الجهاز — نثبّت الحالة النهائية يدوياً بدل ترك الهيرو فارغاً. */
        setTimeout(() => {
          const k = cap.querySelector(".hero__kicker");
          if (k && parseFloat(getComputedStyle(k).opacity || "1") < 0.9) cap.classList.add("is-settled");
        }, 3200);
      }
      const nameEl = document.getElementById("celebrantName");
      if (nameEl) nameEl.classList.add("is-written");
      buildPetals(14);
    }, dur);
    setTimeout(() => {
      cover.style.display = "none";
      if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); }  // تحرير الذاكرة
    }, dur + 1400);
  }

  hit.addEventListener("pointerdown", start);
  hit.addEventListener("pointerup", release);
  hit.addEventListener("pointercancel", release);
  hit.addEventListener("pointerleave", release);
  hit.addEventListener("contextmenu", (e) => e.preventDefault());
  hit.addEventListener("keydown", (e) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); }
  });
  hit.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") release(); });
  hit.addEventListener("blur", release);

  if (btn) btn.addEventListener("click", complete);

  if (vid) {
    vid.addEventListener("timeupdate", idleLoop);
    if (vid.readyState >= 1) startIdle();
    else vid.addEventListener("loadedmetadata", startIdle, { once: true });
  }
}

/* ============================================================
   العدّاد، الظهور، البتلات
   ============================================================ */
function setupCountdown(target) {
  const els = {
    days: document.getElementById("cdDays"), hours: document.getElementById("cdHours"),
    mins: document.getElementById("cdMins"), secs: document.getElementById("cdSecs"),
  };
  const cd = document.getElementById("countdown");
  const arrived = document.getElementById("cdArrived");
  const pad = (n) => toAr(String(n).padStart(2, "0"));
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) { if (cd) cd.hidden = true; if (arrived) arrived.hidden = false; clearInterval(timer); return; }
    if (els.days)  els.days.textContent  = pad(Math.floor(diff / 86400000));
    if (els.hours) els.hours.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    if (els.mins)  els.mins.textContent  = pad(Math.floor((diff % 3600000) / 60000));
    if (els.secs)  els.secs.textContent  = pad(Math.floor((diff % 60000) / 1000));
  }
  const timer = setInterval(tick, 1000);
  tick();
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    runCountUps(document);
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      runCountUps(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  items.forEach((el) => obs.observe(el));
}

/** بتلات تتساقط — بألوان بتلات الفيديو نفسها */
function buildPetals(count) {
  if (reduced()) return;
  const layer = document.getElementById("petals");
  if (!layer || layer.children.length) return;
  const tints = ["#e0f4ec", "#f7dfa4", "#ffffff", "#eef6f2"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "petal";
    s.style.left = Math.random() * 100 + "%";
    s.style.background = tints[i % tints.length];
    s.style.transform = "scale(" + (0.6 + Math.random() * 0.9) + ")";
    s.style.animationDuration = (13 + Math.random() * 12) + "s";
    s.style.animationDelay = (Math.random() * 12) + "s";
    layer.appendChild(s);
  }
}

/* ============================================================
   أشرطة المنصّة المثبّتة بأسفل الشاشة
   ============================================================ */
/** تحقن المنصّة شريط الديمو و«جرّب» وزرّ الموسيقى بموضع fixed أسفل الشاشة
    وبطبقة أعلى من الغلاف، فتغطّي سطر «مدّ إصبعك» وتقصّه. نقيس أطولها
    ونمرّره كمتغيّر --bars ترفع به الطبقتان السفليتان نفسيهما. */
function fitBars() {
  let h = 0;
  ["da3wa-democta", "da3wa-trybar", "da3wa-music"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
    const r = el.getBoundingClientRect();
    /* الأشرطة الملتصقة بالحافّة السفلى وحدها تهمّنا */
    if (r.height > 0 && r.bottom > window.innerHeight - 8) h = Math.max(h, r.height);
  });
  document.documentElement.style.setProperty("--bars", Math.round(h) + "px");
}

function watchBars() {
  fitBars();
  addEventListener("resize", fitBars);
  addEventListener("orientationchange", fitBars);
  /* الأشرطة تُحقن بعد تشغيل سكربت القالب، فنراقب إضافتها وتغيّر حجمها */
  if ("MutationObserver" in window) {
    new MutationObserver(fitBars).observe(document.body, { childList: true, subtree: false });
  }
  [300, 1000, 2500].forEach((t) => setTimeout(fitBars, t));
}

/* ============================================================
   الإقلاع
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  setupGrip();
  setupReveal();
  watchBars();
});
