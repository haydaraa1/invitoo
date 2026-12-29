/* ============================================================
   قالب «تتويج» — دعوة حفل تخرّج. كل النصوص من محرّر الزبون (window.__INVITE__.config):
   اسم المناسبة (title، مثل «حفل تخرّج سارة أحمد»)، السطر الثاني (subtitle/verse: الشهادة والجامعة)،
   المُضيف (host)، الصورة (images.hero)، نصّ الدعوة، الموعد، المكان، الخريطة، البرنامج، التنويهات،
   التواصل والختام. الصياغة الثابتة محايدة تصلح للخرّيج والخرّيجة وللدفعة كلها.
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement, body = document.body;
  const gate = $("gate"), film = $("film"), openBtn = $("openBtn"), invite = $("invite");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ملفّ القالب الخام (بلا منصّة) يُعرض بهذه البيانات */
  const SAMPLE = {
    title: "حفل تخرّج سارة أحمد", host: "عائلة الكاظمي", heroSub: "ندعوكم لمشاركتنا ليلةً من الفرح والضحكات",
    verse: "بكالوريوس طب الأسنان — جامعة بغداد",
    invitationText: "بقلوبٍ يملؤها الفخر والامتنان، نتشرّف بدعوتكم لحضور حفل تخرّج ابنتنا سارة.\nحضوركم يزيد فرحتنا فرحة.",
    date: "2026-12-18T18:00:00", dateText: "يوم الجمعة، ١٨ كانون الأول ٢٠٢٦", timeText: "الساعة السابعة مساءً",
    venueName: "قاعة الزوراء", venueAddr: "بغداد — الجادرية", mapUrl: "",
    program: [{ time: "٦:٠٠ مساءً", title: "استقبال الأحبة" }, { time: "٧:٠٠ مساءً", title: "عقد القران" }, { time: "٨:٠٠ مساءً", title: "وليمة العشاء" }],
    notes: ["يسعدنا التقاط الصور معكم، شاركونا الذكريات", "حضوركم أثمن من أي هدية"],
    closingNote: "بوجودكم تكتمل فرحتنا", hashtag: "#تخرّج_سارة",
    contactLabel: "للاستفسار", contactName: "", contactPhone: "", images: {},
  };
  const C = (window.__INVITE__ && window.__INVITE__.config) || SAMPLE;
  const clean = (value) => (value == null ? "" : String(value)).trim();
  /* البرنامج والتنويهات مهرّبة خادمياً (escHtml) — تُفكّ هنا ثم تُكتب نصّاً */
  const unesc = (value) => { const t = document.createElement("textarea"); t.innerHTML = String(value || ""); return t.value; };
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };

  /* ==================== الاسم ==================== */
  /* المنصّة تسمّي الحقل «اسم المناسبة» وتبني منه رسالة واتساب («يسعدنا دعوتكم لحضور …»)، فالمتوقَّع
     «حفل تخرّج سارة أحمد»: تُفصل البادئة سطراً صغيراً فوق الاسم. وإن كُتب الاسم وحده بقيت البادئة،
     وإن كان عنوان حفلٍ آخر («حفل تكريم …») عُرض كما هو بلا بادئة. */
  const MARKS = "[\\u064B-\\u0652\\u0640]*";
  const PREFIX = new RegExp("^(?:دعو[ةه]\\s+)?(?:حفل[ةه]?\\s+)?(?:ال)?ت" + MARKS + "خ" + MARKS + "ر" + MARKS + "ج" + MARKS + "\\s+(.+)$");
  const title = clean(C.title) || clean(C.groom) || "";
  const split = PREFIX.exec(title);
  const name = (split ? split[1] : title) || "اسم الخرّيج";
  const ownTitle = !split && /^(?:دعو[ةه]|حفل)/.test(title);
  setText("gateName", name); setText("heroName", name);
  if (ownTitle) { $("heroKicker").hidden = true; setText("gateKicker", "دعوة خاصة"); }

  const sub = clean(C.heroSub);
  if (sub) setText("heroSub", sub); else $("heroSub").hidden = true;

  /* الاسم الطويل يصغر حتى يستقرّ في سطرين على الأكثر — بعد وصول خطّ الرقعة لأن عرضه غير عرض البديل */
  function fit(el, max, min) {
    let size = max; el.style.fontSize = size + "px";
    while (size > min && (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().height > size * 1.5 * 2.2)) { size -= 2; el.style.fontSize = size + "px"; }
  }
  function fitNames() {
    const small = innerHeight < 640;
    fit($("heroName"), Math.min(68, innerWidth * 0.17), 34);
    fit($("gateName"), small ? 38 : 46, 28);
  }
  fitNames();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNames);
  addEventListener("resize", fitNames, { passive: true });

  /* ==================== الموعد ==================== */
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(clean(C.date));
  const when = m ? new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0) : null;
  const valid = !!when && !Number.isNaN(when.getTime());
  const pad = (n) => String(n).padStart(2, "0");
  if (valid) {
    setText("plateDay", pad(when.getDate())); setText("plateMonth", pad(when.getMonth() + 1)); setText("plateYear", String(when.getFullYear()));
    $("datePlate").hidden = false;
  }
  const dateText = clean(C.dateText), timeText = clean(C.timeText);
  if (dateText) setText("eventDate", dateText); else if (valid) $("eventDate").hidden = true; else setText("eventDate", "يُحدَّد قريبًا");
  if (timeText) setText("eventTime", timeText); else $("eventTime").hidden = true;
  const venue = clean(C.venueName), addr = clean(C.venueAddr), map = clean(C.mapUrl);
  setText("venueName", venue); setText("venueAddress", addr);
  if (/^https?:\/\//i.test(map)) { $("mapBtn").href = map; $("mapBtn").hidden = false; }
  if (!venue && !addr && $("mapBtn").hidden) $("venueRow").hidden = true;

  const countdown = $("countdownSection");
  let countdownTimer = 0;
  function tick() {
    const left = valid ? when.getTime() - Date.now() : -1;
    countdown.hidden = left <= 0;
    if (left <= 0) { clearInterval(countdownTimer); return; }
    const s = Math.floor(left / 1000);
    [["days", Math.floor(s / 86400)], ["hours", Math.floor(s / 3600) % 24], ["minutes", Math.floor(s / 60) % 60], ["seconds", s % 60]]
      .forEach(([id, n]) => setText(id, pad(n)));
  }
  tick(); if (valid && when > Date.now()) countdownTimer = setInterval(tick, 1000);

  /* ==================== الدفعة: السنة في الإكليل، أو صورة الزبون ==================== */
  const degree = clean(C.subtitle) || clean(C.verse);
  if (degree && degree !== sub) setText("degree", degree); else $("degree").hidden = true;
  const wreath = document.querySelector(".tw-wreath");
  if (valid) setText("yearNum", String(when.getFullYear())); else $("classYear").hidden = true;
  const photo = C.images && C.images.hero;
  if (photo) {
    const img = $("heroPhotoImg");
    img.onload = () => { $("heroPhoto").hidden = false; wreath.classList.add("has-photo"); wreath.hidden = false; };
    img.alt = name; img.src = photo;
  }
  if (!valid) wreath.hidden = true;
  if (wreath.hidden && $("degree").hidden && !photo) $("classOf").hidden = true;

  /* ==================== الشهادة والبرنامج والتنويهات والتواصل والختام ==================== */
  setText("invitationText", clean(C.invitationText));
  const host = clean(C.host) || clean(C.bride) || clean(C.closingFamilies);
  if (host) { setText("hostName", host); $("paperHost").hidden = false; }
  if (!clean(C.invitationText) && !host) $("invitation-letter").hidden = true;

  const program = Array.isArray(C.program) ? C.program.filter((p) => p && (clean(p.title) || clean(p.time))) : [];
  if (program.length) {
    program.forEach((p) => {
      const li = document.createElement("li");
      const tm = document.createElement("span"); tm.className = "t-time"; tm.textContent = unesc(clean(p.time));
      const t = document.createElement("span"); t.className = "t-title"; t.textContent = unesc(clean(p.title));
      li.append(tm, t); $("timeline").append(li);
    });
  } else $("programSec").hidden = true;

  const notes = Array.isArray(C.notes) ? C.notes.map((n) => unesc(clean(n))).filter(Boolean) : [];
  notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; $("notesList").append(li); });
  if (!notes.length) {
    /* «الملاحظة البارزة» المحقونة قبل القائمة تُنقل خارج القسم قبل إخفائه */
    const sec = $("notesSec"), note = sec.querySelector("#da3wa-note");
    if (note) sec.before(note);
    sec.hidden = true;
  }

  const phone = clean(C.contactPhone).replace(/[^\d]/g, "");
  if (phone.length >= 7) {
    setText("contactLabel", clean(C.contactLabel) || "للاستفسار");
    const link = $("contactLink");
    link.href = `https://wa.me/${phone}`;
    link.textContent = clean(C.contactName) || clean(C.contactPhone);
  } else $("contactBox").hidden = true;

  setText("closingNote", clean(C.closingNote) || "بوجودكم تكتمل فرحتنا");
  setText("closingHashtag", clean(C.hashtag));
  setText("closingHost", host);

  /* ==================== أقسام المنصّة ==================== */
  /* تُحقن قبل </main>: «احفظ الموعد» ينتقل إلى قسم الموعد، والختام إلى ما بعد التأكيد والتهاني — قبل توقيع المنصّة */
  const cal = $("da3wa-cal");
  if (cal) $("event-details").append(cal);
  const closing = $("closing"), credit = $("da3wa-credit");
  if (credit && credit.parentNode) credit.parentNode.insertBefore(closing, credit);
  else invite.append(closing);

  /* شريط الديمو و«جرّب» يُحقنان أسفل الشاشة بعد هذا السكربت ويغطّيان تلميح البوابة و«مرّر للأسفل» —
     يُقاس ارتفاعهما فيرتفع التلميحان فوقه (درس «ريم» و«شرفة الياسمين») */
  function measureBar() {
    let h = 0;
    ["da3wa-democta", "da3wa-trybar"].forEach((id) => {
      const el = $(id); if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.height && r.bottom >= innerHeight - 2) h = Math.max(h, innerHeight - r.top);
    });
    root.style.setProperty("--bar", h + "px");
  }
  /* الشريط يدخل بعد ثوانٍ من التحميل ويُغلق بلمسة — فيُعاد القياس على مهلٍ متباعدة ومع كل لمسة وتغيّر مقاس */
  [0, 600, 1500, 3000, 5000, 8000, 12000].forEach((d) => setTimeout(measureBar, d));
  addEventListener("load", measureBar);
  addEventListener("resize", measureBar, { passive: true });
  addEventListener("pointerup", () => setTimeout(measureBar, 350), { passive: true });

  /* ==================== السماء: قصاصات ذهب تتساقط، وقبعاتٌ تُرمى ==================== */
  /* كانفس واحد فوق الصفحة: بضع قصاصاتٍ ذهبية تتمايل بهدوء (١٢ على الجوال)، والقبعات تُرمى من موضع اللمسة
     بقوسٍ وجاذبية وتدور حول مركزها. تتوقّف حين تُخفى الصفحة ولا تعمل مع «تقليل الحركة». */
  const sky = $("skyCanvas"), ctx = sky.getContext("2d");
  const sheet = new Image(); sheet.src = "./assets/caps.webp";
  const GOLDS = ["#f6e3b4", "#d7b66a", "#f0d9a8", "#b5964f", "#fbf3e4"];
  let W = 0, H = 0, flecks = [], caps = [], sparks = [], frame = 0, last = 0, ambient = false;
  function spawnFleck(p, anywhere) {
    p.x = Math.random() * W; p.y = anywhere ? Math.random() * H : -20 - Math.random() * 90;
    p.w = 3 + Math.random() * 4; p.h = 2 + Math.random() * 3; p.vy = 14 + Math.random() * 22; p.sway = 10 + Math.random() * 24;
    p.phase = Math.random() * 6.3; p.speed = 0.4 + Math.random() * 0.6; p.rot = Math.random() * 6.3; p.vr = (Math.random() - 0.5) * 1.6;
    p.flip = Math.random() * 6.3; p.vf = 1 + Math.random() * 1.6; p.color = GOLDS[(Math.random() * GOLDS.length) | 0]; p.alpha = 0.55 + Math.random() * 0.4;
    return p;
  }
  function sizeSky() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 600 ? 12 : 20;
    while (flecks.length < n) flecks.push(spawnFleck({}, true));
    flecks.length = n;
  }
  function draw(now) {
    frame = 0;
    if (document.hidden) return;
    const dt = Math.min((now - last) / 1000 || 0, 0.05); last = now;
    ctx.clearRect(0, 0, W, H);
    if (ambient && !motion.matches) {
      for (const p of flecks) {
        p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (p.y > H + 20) spawnFleck(p, false);
        ctx.save(); ctx.globalAlpha = p.alpha; ctx.translate(p.x + Math.sin(now / 1000 * p.speed + p.phase) * p.sway, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, Math.max(1, p.h * Math.abs(Math.cos(p.flip)))); ctx.restore();
      }
    }
    sparks = sparks.filter((s) => s.age < s.life);
    for (const s of sparks) {
      s.age += dt; s.vy += 520 * dt; s.vx *= Math.pow(0.5, dt); s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (s.life - s.age) / 0.6)); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
      ctx.fillStyle = s.color; ctx.fillRect(-s.w / 2, -s.h / 2, s.w, Math.max(1, s.h * Math.abs(Math.cos(s.rot * 2)))); ctx.restore();
    }
    caps = caps.filter((c) => c.y < H + c.size);
    if (sheet.complete && sheet.naturalWidth) {
      const cell = sheet.naturalWidth / 2;
      for (const c of caps) {
        c.vy += 980 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.drawImage(sheet, (c.cell % 2) * cell, Math.floor(c.cell / 2) * cell, cell, cell, -c.size / 2, -c.size / 2, c.size, c.size);
        ctx.restore();
      }
    }
    if ((ambient && !motion.matches) || caps.length || sparks.length) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, W, H);
  }
  function run() { if (!frame && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); } }
  /* قبعةٌ تُرمى من (x,y) حتى ارتفاعٍ يتراوح بين نصف الشاشة وأعلاها، ومعها رشّة ذهب */
  function toss(x, y) {
    if (motion.matches) return;
    const rise = Math.min(y + 40, H * (0.5 + Math.random() * 0.42));
    caps.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.sqrt(2 * 980 * rise), size: 78 + Math.random() * 44,
      rot: Math.random() * 6.3, vr: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 4), cell: (Math.random() * 4) | 0 });
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, v = 160 + Math.random() * 320;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 3 + Math.random() * 4, h: 2 + Math.random() * 3,
        rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 12, age: 0, life: 1.3 + Math.random() * 0.9, color: GOLDS[i % GOLDS.length] });
    }
    run();
  }
  sizeSky();
  addEventListener("resize", () => { if (Math.abs(innerWidth - W) > 40 || Math.abs(innerHeight - H) > 160) sizeSky(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) run(); });

  /* ==================== رمي القبعات ==================== */
  const tossBtn = $("tossBtn");
  let thrown = 0, capBack = 0;
  /* تمييز العدد: واحدة، اثنتان، ٣–١٠ قبعات، ١١ فأكثر قبعة */
  function countLine(n) {
    const out = $("tossCount"); out.textContent = "";
    if (n === 1) { out.textContent = "قبعةٌ واحدة في السماء"; return; }
    if (n === 2) { out.textContent = "قبعتان في السماء"; return; }
    const b = document.createElement("b"); b.textContent = String(n);
    const tail = n % 100;
    out.append(b, ` ${tail >= 3 && tail <= 10 ? "قبعات" : "قبعة"} في السماء${n >= 10 ? " — ألف مبروك 🎓" : ""}`);
  }
  tossBtn.addEventListener("click", () => {
    const r = tossBtn.getBoundingClientRect();
    toss(r.left + r.width / 2, r.top + r.height * 0.4);
    thrown += 1; countLine(thrown);
    tossBtn.classList.add("is-thrown");
    clearTimeout(capBack); capBack = setTimeout(() => tossBtn.classList.remove("is-thrown"), 360);
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch { /* غير مدعوم */ } }
  });

  /* ==================== الظهور مع التمرير ==================== */
  function startReveal() {
    const reveals = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window && !motion.matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }), { threshold: 0.12 });
      reveals.forEach((el) => io.observe(el));
    } else reveals.forEach((el) => el.classList.add("in-view"));
  }
  $("scrollHint").addEventListener("click", () => window.scrollTo({ top: $("top").offsetHeight - 10, behavior: "smooth" }));

  /* ==================== البوابة ==================== */
  /* اللمسة نفسها تشغّل الفيلم (القبعة تُرمى ← الكاميرا تصعد عبر القوس ← سماء القبعات) والأغنية معاً، ثم تذوب
     البوابة عن الواجهة — آخر إطارٍ من الفيلم هو صورة الواجهة. إن تعثّر الفيديو لا يبقى الضيف أمام بوابةٍ مغلقة. */
  let opened = false, landed = false;
  function land() {
    if (landed) return; landed = true;
    body.classList.add("opened"); body.classList.remove("locked");
    invite.inert = false; invite.removeAttribute("aria-hidden");
    gate.inert = true; gate.setAttribute("aria-hidden", "true");
    $("heroName").focus({ preventScroll: true });
    ambient = true; run(); startReveal(); fitNames();
    /* قبعتان تكملان الرمية فوق الواجهة الساكنة */
    if (!motion.matches) [500, 1100].forEach((d, i) => setTimeout(() => toss(W * (i ? 0.72 : 0.26), H + 30), d));
    setTimeout(() => { gate.hidden = true; }, motion.matches ? 0 : 800);
  }
  function open() {
    if (opened) return; opened = true;
    window.scrollTo(0, 0);
    gate.classList.add("is-playing");
    try { if (typeof window.__da3waMusicGo === "function") window.__da3waMusicGo(); } catch { /* الموسيقى تحسينٌ لا شرط */ }
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch { /* غير مدعوم */ } }
    if (motion.matches || !film) { land(); return; }
    /* الحارسان: فيديو لم يبدأ خلال ٧ ثوانٍ (شبكة بطيئة: تبقى البوابة ظاهرة حتى يجهز)، أو بدأ ولم يكتمل */
    const stall = setTimeout(land, 7000);
    const started = () => { clearTimeout(stall); setTimeout(land, 9000); };
    if (!film.paused && film.currentTime > 0) started();
    else film.addEventListener("playing", started, { once: true });
    film.addEventListener("ended", land, { once: true });
    film.addEventListener("error", land, { once: true });
    /* قبل آخر إطار بلحظة كي لا يقف الذوبان على صورة ساكنة */
    film.addEventListener("timeupdate", () => { if (film.duration && film.currentTime >= film.duration - 0.25) land(); });
    let playing;
    try { playing = film.play(); } catch { land(); return; }
    if (playing && playing.catch) playing.catch(land);
  }
  root.classList.add("js");
  body.classList.add("locked");
  invite.inert = true; invite.setAttribute("aria-hidden", "true");
  gate.setAttribute("role", "dialog"); gate.setAttribute("aria-label", `دعوة حفل تخرّج ${name}`);
  /* صورة الواجهة تُفكّ خلف البوابة مسبقاً: سفاري يفكّها أول ما تظهر، فيتجمّد الذوبان لحظة الهبوط */
  const heroImg = $("heroImg");
  if (heroImg.decode) heroImg.decode().catch(() => {});
  /* آيفون يتجاهل preload حتى اللمس؛ بعد اكتمال الصفحة يُجلب الفيلم كله فلا ينتظر الضيف بعد لمسته */
  addEventListener("load", () => { if (film && !opened) film.preload = "auto"; }, { once: true });
  gate.addEventListener("click", open);
  gate.addEventListener("keydown", (e) => { if (e.key === "Escape") open(); });
  /* لقطات المعرض ومعاينة المحرّر تتخطّى الفيلم */
  if (/[?&]autoopen=1/.test(location.search)) { opened = true; setTimeout(land, 300); }
  window.tatweej = { open, land, toss };
})();
