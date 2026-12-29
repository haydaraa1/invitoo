/* ============================================================
   قالب «أمنية» — عيد ميلاد هادئ. كل النصوص من محرّر الزبون (window.__INVITE__.config):
   الاسم (celebrant)، العمر، الصورة (images.hero)، التحيّة (verse/greeting)، نصّ الدعوة،
   الموعد، المكان، الخريطة، البرنامج، التنويهات، التواصل، الختام والمُضيف.
   الصياغة الثابتة محايدة تصلح لصاحب العيد وصاحبته ولأي عمر.
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const body = document.body, gate = $("gate"), openBtn = $("openBtn"), invite = $("invite");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ملفّ القالب الخام (بلا منصّة) يُعرض بهذه البيانات */
  const SAMPLE = {
    celebrant: "رهف", age: 25, host: "عائلة الكاظمي", heroSub: "ندعوكم لمشاركتنا ليلةً من الفرح والضحكات",
    verse: "عامٌ جديد من الفرح — منتظرين نحتفل بيه سوية 🎂",
    invitationText: "بكل حبّ وفرح، يسعدنا دعوتكم لمشاركتنا أمسيةً دافئة نحتفل فيها بعيد ميلاد رهف. يسعدنا التقاط الصور معكم، شاركونا الذكريات.",
    date: "2026-12-18T19:00:00", dateText: "السبت، 27 تموز ٢٠٢٧", timeText: "الساعة السابعة مساءً",
    venueName: "قاعة النور للاحتفالات", venueAddr: "بغداد — الكرادة الشرقية", mapUrl: "",
    program: [{ time: "٧:٠٠ مساءً", title: "الترحيب بالضيوف" }, { time: "٨:٠٠ مساءً", title: "مراسم الزفاف" }, { time: "٩:٠٠ مساءً", title: "تقديم العشاء" }],
    notes: ["حضوركم أثمن من أي هدية", "يسعدنا التقاط الصور معكم، شاركونا الذكريات"],
    closingNote: "امتنانٌ لكم على مشاركتنا هذه الفرحة", hashtag: "#عيد_ميلاد_رهف",
    contactLabel: "للاستفسار", contactName: "", contactPhone: "", images: {},
  };
  const C = (window.__INVITE__ && window.__INVITE__.config) || SAMPLE;
  const clean = (value) => (value == null ? "" : String(value)).trim();
  /* البرنامج والتنويهات مهرّبة خادمياً (escHtml) — تُفكّ هنا ثم تُكتب نصّاً */
  const unesc = (value) => { const t = document.createElement("textarea"); t.innerHTML = String(value || ""); return t.value; };
  const setText = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const arabic = (value) => String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

  /* ==================== الاسم والصورة ==================== */
  const name = clean(C.celebrant) || clean(C.groom) || clean(C.title) || "صاحب العيد";
  setText("coverName", name); setText("heroTitle", name);
  /* بلا صورة تحمل الميدالية العمرَ شموعَ أرقامٍ ذهبية (لكل رقمٍ فتيلٌ ولهب)، وبلا عمر شمعةً
     واحدة؛ وسطر العمر تحت الاسم يبقى لقارئ الشاشة ويظهر حين تحلّ الصورة في الميدالية */
  const age = parseInt(C.age, 10);
  const hasAge = age > 0 && age < 130;
  if (hasAge) {
    setText("ageNum", String(age));
    /* تمييز العدد: ٣–١٠ أعوام، ١١–٩٩ عامًا، والمئة وما قلّ عن ثلاثة عام */
    const tail = age % 100;
    setText("ageWord", tail >= 3 && tail <= 10 ? "أعوام من الفرح" : tail >= 11 ? "عامًا من الفرح" : "عام من الفرح");
    $("ageLine").hidden = false; $("ageLine").classList.add("vh");
    const digits = Array.from(String(age));
    $("monoNum").classList.add(`n${digits.length}`);
    digits.forEach((d, i) => {
      const cell = document.createElement("span"); cell.className = "d";
      const glyph = document.createElement("span"); glyph.className = "g"; glyph.textContent = d;
      const flame = document.createElement("i"); flame.className = "flame"; flame.style.setProperty("--d", `${0.7 + i * 0.3}s`);
      cell.append(glyph, flame); $("monoNum").append(cell);
    });
  } else $("heroMono").classList.add("solo");
  const photo = C.images && C.images.hero;
  if (photo) {
    const img = $("heroPhotoImg");
    img.onload = () => { $("heroPhoto").hidden = false; $("ageLine").classList.remove("vh"); };
    img.alt = name; img.src = photo;
  }
  const sub = clean(C.heroSub);
  if (sub) setText("heroSub", sub); else $("heroSub").hidden = true;
  setText("greeting", clean(C.verse || C.greeting));
  setText("invitationText", clean(C.invitationText));

  /* ==================== الموعد ==================== */
  const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(clean(C.date));
  const when = m ? new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0) : null;
  const valid = when && !Number.isNaN(when.getTime());
  const dateText = clean(C.dateText) || (valid ? arabic(`${DAYS[when.getDay()]} ${when.getDate()} ${MONTHS[when.getMonth()]} ${when.getFullYear()}`) : "");
  const timeText = clean(C.timeText) || (valid && m[4] ? arabic(`الساعة ${when.getHours() % 12 || 12}:${String(when.getMinutes()).padStart(2, "0")} ${when.getHours() < 12 ? "صباحًا" : when.getHours() < 17 ? "ظهرًا" : "مساءً"}`) : "");
  setText("eventDate", dateText || "يُحدَّد قريبًا");
  if (timeText) setText("eventTime", timeText); else $("timeRow").hidden = true;
  const venue = clean(C.venueName), addr = clean(C.venueAddr);
  if (venue || addr) { setText("venueName", venue); setText("venueAddress", addr); } else $("venueRow").hidden = true;
  if (/^https?:\/\//i.test(clean(C.mapUrl))) { $("mapBtn").href = clean(C.mapUrl); $("mapBtn").hidden = false; }

  const countdown = $("countdownSection");
  let countdownTimer = 0;
  function tick() {
    const left = valid ? when.getTime() - Date.now() : -1;
    countdown.hidden = left <= 0;
    if (left <= 0) { clearInterval(countdownTimer); return; }
    const s = Math.floor(left / 1000);
    [["days", Math.floor(s / 86400)], ["hours", Math.floor(s / 3600) % 24], ["minutes", Math.floor(s / 60) % 60], ["seconds", s % 60]]
      .forEach(([id, n]) => setText(id, String(n).padStart(2, "0")));
  }
  tick(); if (valid && when > Date.now()) countdownTimer = setInterval(tick, 1000);

  /* ==================== البرنامج والتنويهات والتواصل والختام ==================== */
  const program = Array.isArray(C.program) ? C.program.filter((p) => p && (clean(p.title) || clean(p.time))) : [];
  if (program.length) {
    program.forEach((p) => {
      const li = document.createElement("li");
      const t = document.createElement("span"); t.className = "t-title"; t.textContent = unesc(clean(p.title));
      const tm = document.createElement("span"); tm.className = "t-time"; tm.textContent = unesc(clean(p.time));
      li.append(t, tm); $("timeline").append(li);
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

  setText("closingNote", clean(C.closingNote) || "امتنانٌ لكم على مشاركتنا هذه الفرحة");
  setText("closingHashtag", clean(C.hashtag));
  const host = clean(C.host);
  setText("closingHost", host ? `بدعوة من ${host}` : "");

  /* ==================== أقسام المنصّة ==================== */
  /* تُحقن قبل </main>: «احفظ الموعد» ينتقل إلى قسم الموعد، والختام إلى ما بعد التأكيد
     والتهاني — قبل توقيع المنصّة */
  const cal = $("da3wa-cal");
  if (cal) $("party-details").append(cal);
  const closing = $("closing"), credit = $("da3wa-credit");
  if (credit && credit.parentNode) credit.parentNode.insertBefore(closing, credit);
  else invite.append(closing);

  /* ==================== قصاصات الأمنية ==================== */
  const canvas = $("confettiCanvas"), ctx = canvas.getContext("2d");
  const colors = ["#e9c49f", "#d9be7f", "#f3dcc0", "#c9ac6a", "#f4fffa", "#d2e6de"];
  let bits = [], confettiFrame = 0, cw = 0, ch = 0;
  function sizeConfetti() {
    const dpr = Math.min(devicePixelRatio || 1, 2); cw = innerWidth; ch = innerHeight;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function celebrate() {
    if (motion.matches || document.hidden) return;
    for (let i = 0; i < 90; i++) {
      const side = i % 2;
      bits.push({ x: cw * (side ? 0.95 : 0.05), y: ch * 0.75, vx: (side ? -1 : 1) * (120 + Math.random() * 320), vy: -280 - Math.random() * 380,
        size: 4 + Math.random() * 6, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 10, age: -Math.random() * 0.2, life: 3 + Math.random() * 1.5, color: colors[i % colors.length] });
    }
    if (!confettiFrame) { let last = performance.now(); const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now; ctx.clearRect(0, 0, cw, ch);
      bits = bits.filter((b) => b.age < b.life && b.y < ch + 60);
      for (const b of bits) {
        b.age += dt; if (b.age < 0) continue;
        b.vy += 340 * dt; b.vx *= Math.pow(0.86, dt); b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.spin * dt;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.globalAlpha = Math.max(0, Math.min(1, (b.life - b.age) / 0.8));
        ctx.fillStyle = b.color; ctx.fillRect(-b.size / 2, -b.size / 3, b.size, Math.max(2, b.size * Math.abs(Math.cos(b.rot)))); ctx.restore();
      }
      confettiFrame = bits.length ? requestAnimationFrame(step) : 0; if (!bits.length) ctx.clearRect(0, 0, cw, ch);
    }; confettiFrame = requestAnimationFrame(step); }
  }
  sizeConfetti(); addEventListener("resize", sizeConfetti, { passive: true });

  /* ==================== بتلات الورد ==================== */
  /* تسعٌ على الجوال وأربع عشرة على العريض، تتمايل وتتقلّب (ضغطٌ عمودي يحاكي الدوران)، من
     ورقة رسوم 3×3 لبتلات وردية وكريمية؛ تتوقّف حين تُخفى الصفحة ولا تعمل مع «تقليل الحركة» */
  const petalCanvas = $("petalCanvas"), pctx = petalCanvas.getContext("2d");
  const sheet = new Image(); sheet.src = "./assets/petals.webp";
  let petals = [], pw = 0, ph = 0, petalFrame = 0, petalLast = 0;
  function spawnPetal(p, anywhere) {
    p.x = Math.random() * pw; p.y = anywhere ? Math.random() * ph : -30 - Math.random() * 120;
    p.size = 15 + Math.random() * 15; p.vy = 16 + Math.random() * 18; p.sway = 14 + Math.random() * 28;
    p.phase = Math.random() * 6.3; p.speed = 0.35 + Math.random() * 0.5; p.rot = Math.random() * 6.3;
    p.vr = (Math.random() - 0.5) * 0.9; p.flip = Math.random() * 6.3; p.vf = 0.7 + Math.random() * 1.1;
    p.cell = (Math.random() * 9) | 0; p.alpha = 0.78 + Math.random() * 0.2;
    return p;
  }
  function sizePetals() {
    const dpr = Math.min(devicePixelRatio || 1, 2); pw = innerWidth; ph = innerHeight;
    petalCanvas.width = Math.round(pw * dpr); petalCanvas.height = Math.round(ph * dpr); pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = pw < 600 ? 9 : 14;
    while (petals.length < n) petals.push(spawnPetal({}, true));
    petals.length = n;
  }
  function drawPetals(now) {
    petalFrame = 0;
    if (document.hidden || motion.matches) return;
    const dt = Math.min((now - petalLast) / 1000 || 0, 0.05); petalLast = now;
    pctx.clearRect(0, 0, pw, ph);
    if (sheet.complete && sheet.naturalWidth) {
      const cell = sheet.naturalWidth / 3;
      for (const p of petals) {
        p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (p.y > ph + 40) spawnPetal(p, false);
        const x = p.x + Math.sin(now / 1000 * p.speed + p.phase) * p.sway;
        pctx.save(); pctx.globalAlpha = p.alpha; pctx.translate(x, p.y); pctx.rotate(p.rot);
        pctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip)));
        pctx.drawImage(sheet, (p.cell % 3) * cell, Math.floor(p.cell / 3) * cell, cell, cell, -p.size / 2, -p.size / 2, p.size, p.size);
        pctx.restore();
      }
    }
    petalFrame = requestAnimationFrame(drawPetals);
  }
  function startPetals() { if (!petalFrame && !motion.matches && !document.hidden) { petalLast = performance.now(); petalFrame = requestAnimationFrame(drawPetals); } }
  sizePetals(); startPetals();
  addEventListener("resize", () => { if (Math.abs(innerWidth - pw) > 40 || Math.abs(innerHeight - ph) > 160) sizePetals(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) startPetals(); });
  motion.addEventListener("change", (e) => { if (e.matches) pctx.clearRect(0, 0, pw, ph); else startPetals(); });

  /* ==================== البوابة ==================== */
  let opening = false, entryTimer = 0;
  function finishEntry() {
    clearTimeout(entryTimer); opening = false;
    body.classList.add("opened"); body.classList.remove("locked", "lighting");
    invite.inert = false; invite.removeAttribute("aria-hidden");
    $("heroTitle").focus({ preventScroll: true });
    gate.inert = true; gate.setAttribute("aria-hidden", "true");
    setTimeout(() => { gate.hidden = true; }, motion.matches ? 0 : 950);
  }
  function openInvite() {
    if (opening || body.classList.contains("opened")) return;
    opening = true; body.classList.add("lighting");
    try { if (typeof window.__da3waMusicGo === "function") window.__da3waMusicGo(); } catch { /* الموسيقى تحسينٌ لا شرط */ }
    /* الشموع الخمس تُضاء واحدةً تلو الأخرى (~١٫٣ث) ثم تذوب البوابة */
    entryTimer = setTimeout(finishEntry, motion.matches ? 0 : 2400);
  }
  document.documentElement.classList.add("js");
  body.classList.add("locked");
  invite.inert = true; invite.setAttribute("aria-hidden", "true");
  gate.setAttribute("role", "dialog"); gate.setAttribute("aria-label", `دعوة عيد ميلاد ${name}`);
  openBtn.addEventListener("click", openInvite);
  gate.addEventListener("keydown", (e) => { if (e.key === "Escape") openInvite(); });
  if (/[?&]autoopen=1/.test(location.search)) setTimeout(openInvite, 900);

  /* ==================== الأمنية: الشموع ==================== */
  const candles = Array.from(document.querySelectorAll("#wishCake .candle-hit"));
  const wishMessage = $("wishMessage"), relight = $("relight"), blowAll = $("blowAll");
  const initialWish = wishMessage.textContent;
  let wished = false;
  function candleState(button, lit) {
    button.classList.toggle("lit", lit); button.setAttribute("aria-pressed", String(!lit));
    button.setAttribute("aria-label", `${lit ? "إطفاء" : "أُطفئت"} الشمعة ${arabic(Number(button.dataset.candle) + 1)}`);
  }
  function checkCandles() {
    if (wished || candles.some((b) => b.classList.contains("lit"))) return;
    wished = true; wishMessage.textContent = `كل عام و${name} بألف خير 💌`;
    relight.hidden = false; blowAll.disabled = true; celebrate();
  }
  /* الشموع متقاربة ومناطق لمسها متداخلة: كل لمسة تُطفئ شمعتها، أو أقرب شمعةٍ ما زالت مشتعلة */
  const candleX = (b) => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; };
  candles.forEach((button) => button.addEventListener("click", () => {
    let target = button;
    if (!button.classList.contains("lit")) {
      const x = candleX(button);
      target = candles.filter((o) => o.classList.contains("lit")).sort((a, b) => Math.abs(candleX(a) - x) - Math.abs(candleX(b) - x))[0];
    }
    if (target) { candleState(target, false); checkCandles(); }
  }));
  blowAll.addEventListener("click", () => { candles.forEach((b) => candleState(b, false)); checkCandles(); });
  relight.addEventListener("click", () => {
    candles.forEach((b) => candleState(b, true)); wished = false;
    relight.hidden = true; blowAll.disabled = false; wishMessage.textContent = initialWish;
  });

  /* ==================== الظهور مع التمرير ==================== */
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !motion.matches) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }), { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add("in-view"));
})();
