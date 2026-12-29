/* ============================================================
   قالب «لؤلؤة» — عيد ميلاد وردي لؤلؤي (نسخةٌ عامّة من تصميم دعوة «حفلة زينة» الوردي، #997f43).
   كل النصوص من محرّر الزبون (window.__INVITE__.config): الاسم (celebrant)، العمر، الصورة
   (images.hero)، الترحيب (heroSub)، التحيّة (verse/greeting)، نصّ الدعوة، الموعد، المكان،
   الخريطة، البرنامج، التنويهات، الختام والوسم والمُضيف. التصميم لعيد ميلادها («Birthday Girl»).
   ============================================================ */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const body = document.body, gate = $("gate"), entry = $("openBtn"), invite = $("invite");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ملفّ القالب الخام (بلا منصّة) يُعرض بهذه البيانات */
  const SAMPLE = {
    celebrant: "سارة", age: 18, host: "عائلة الربيعي", heroSub: "ندعوكم لمشاركتنا ليلةً من الفرح والضحكات",
    verse: "سنة جديدة، أمنيات كثيرة،\nولمّة أحباب تُكمّل الفرحة.",
    invitationText: "بعض الأيام تستحق أن نحتفل بها بطريقةٍ استثنائية… 💌\nيسعدنا دعوتكم لمشاركتنا أمسيةً مميّزة نحتفل فيها بعيد ميلاد الغالية",
    date: "2026-12-26T19:00:00", dateText: "السبت، 28 حزيران ٢٠٢٧", timeText: "الساعة السابعة مساءً",
    venueName: "قاعة المجد", venueAddr: "بغداد — حي البنوك", mapUrl: "",
    program: [{ time: "٧:٠٠ مساءً", title: "وصول الضيوف" }, { time: "٨:٠٠ مساءً", title: "إتمام المراسم" }, { time: "٩:٠٠ مساءً", title: "الضيافة" }],
    notes: ["الالتزام بالموعد يضفي على الحفل بهاءً"], closingNote: "نرجو أن تبقى هذه الليلة ذكرى جميلة لدينا جميعاً", hashtag: "#عيد_ميلاد_سارة", images: {},
  };
  const config = (window.__INVITE__ && window.__INVITE__.config) || SAMPLE;
  const clean = (value) => (value == null ? "" : String(value)).trim();
  /* حقول المكان في بذرة المحرّر نصوصٌ إرشادية لا بيانات حفل — تُعامل كفراغ فيبقى «يُعلن قريبًا» */
  const SEED = new Set(["اسم القاعة", "المدينة — العنوان", "Venue name", "City — Address", "ناوی هۆڵەکە", "شار — ناونیشان", "—", "-", "..."]);
  const real = (value) => (SEED.has(clean(value)) ? "" : clean(value));
  /* البرنامج والتنويهات مهرّبة خادمياً (escHtml) — تُفكّ هنا ثم تُكتب نصّاً */
  const unesc = (value) => { const t = document.createElement("textarea"); t.innerHTML = String(value || ""); return t.value; };
  const setText = (id, text) => { if ($(id)) $(id).textContent = text; };
  const arabic = (value) => String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
  let entryTimer, gateHideTimer, opening = false, countdownTimer;

  /* ==================== الاسم والصورة والعمر ==================== */
  const celebrant = clean(config.celebrant) || clean(config.groom) || clean(config.title) || "صاحبة العيد";
  setText("heroTitle", celebrant); setText("coverName", celebrant);
  setText("heroOverline", `لأنّها ${celebrant}… للفرح حكاية ثانية`);
  const sub = clean(config.heroSub);
  if (sub) setText("heroSub", sub);
  const greeting = clean(config.verse || config.greeting);
  if (greeting) setText("greeting", greeting);

  /* بلا صورة يحمل الإطارُ العمرَ شموعَ أرقامٍ (لكل رقمٍ فتيلٌ ولهب)، وبلا عمر شمعةً واحدة؛
     وسطر العمر تحت الاسم يبقى لقارئ الشاشة ويظهر حين تحلّ الصورة في الإطار */
  const age = parseInt(config.age, 10);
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
  const photo = config.images && config.images.hero;
  if (photo) {
    const img = $("heroPhotoImg");
    img.onload = () => { img.hidden = false; $("heroMono").hidden = true; $("ageLine").classList.remove("vh"); };
    img.alt = celebrant; img.src = photo;
  }

  /* ==================== نصّ الدعوة ==================== */
  /* كل سطرٍ فقرة، ثم اسم صاحبة العيد بالرقعة — إلا إن خُتم النصّ باسمها أصلاً */
  const letter = $("invitationText");
  const lines = clean(config.invitationText).split(/\n+/).map((line) => line.trim()).filter(Boolean);
  lines.forEach((line) => { const p = document.createElement("p"); p.textContent = line; letter.append(p); });
  if (!lines.length || !lines[lines.length - 1].includes(celebrant)) {
    const strong = document.createElement("strong"); strong.textContent = celebrant; letter.append(strong);
  }

  /* ==================== الموعد ==================== */
  const mapButton = $("mapBtn");
  if (/^https?:\/\//i.test(clean(config.mapUrl))) { mapButton.href = clean(config.mapUrl); mapButton.hidden = false; }
  else { mapButton.hidden = true; mapButton.removeAttribute("href"); }

  // Zoned timestamps keep their instant; unzoned timestamps remain local wall time.
  function parseEvent(value) {
    if (typeof value !== "string") return null;
    const parts = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})?)?$/i);
    if (!parts) return null;
    const year = Number(parts[1]), month = Number(parts[2]), day = Number(parts[3]);
    if (year < 1900 || month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()
      || Number(parts[4] || 0) > 23 || Number(parts[5] || 0) > 59 || Number(parts[6] || 0) > 59) return null;
    const date = new Date(`${parts[1]}-${parts[2]}-${parts[3]}T${parts[4] || "00"}:${parts[5] || "00"}:${parts[6] || "00"}${parts[7] || ""}`);
    return Number.isFinite(date.getTime()) ? { date, allDay: !parts[4], zoned: Boolean(parts[7]) } : null;
  }
  const event = parseEvent(config.date), countdownSection = $("countdownSection");
  const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  const shownDate = clean(config.dateText) || (event ? arabic(`${DAYS[event.date.getDay()]} ${event.date.getDate()} ${MONTHS[event.date.getMonth()]} ${event.date.getFullYear()}`) : "");
  const clock = (date) => {
    const hour = date.getHours(), minute = date.getMinutes();
    return arabic(`الساعة ${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "صباحًا" : hour < 17 ? "ظهرًا" : "مساءً"}`);
  };
  const shownTime = clean(config.timeText) || (event && !event.allDay && !event.zoned ? clock(event.date) : "");
  const venue = real(config.venueName);
  setText("eventDate", shownDate || "يُعلن قريبًا"); setText("eventTime", shownTime || "يُعلن قريبًا");
  setText("venueName", venue || "يُعلن قريبًا"); setText("venueAddress", real(config.venueAddr));
  $("detailsNote").hidden = Boolean(shownDate && shownTime && venue);
  function updateCountdown() {
    const remaining = event ? event.date.getTime() - Date.now() : 0;
    countdownSection.hidden = remaining <= 0;
    if (remaining <= 0) { window.clearInterval(countdownTimer); return; }
    const seconds = Math.floor(remaining / 1000);
    [["days", Math.floor(seconds / 86400)], ["hours", Math.floor(seconds / 3600) % 24], ["minutes", Math.floor(seconds / 60) % 60], ["seconds", seconds % 60]]
      .forEach(([id, number]) => setText(id, arabic(String(number).padStart(2, "0"))));
  }
  function startCountdown() {
    window.clearInterval(countdownTimer); updateCountdown();
    if (event && event.date.getTime() > Date.now() && !document.hidden) countdownTimer = window.setInterval(updateCountdown, 1000);
  }
  startCountdown();

  /* ==================== البرنامج والتنويهات والختام ==================== */
  const program = Array.isArray(config.program) ? config.program.filter((p) => p && (clean(p.title) || clean(p.time))) : [];
  program.forEach((p) => {
    const li = document.createElement("li");
    const title = document.createElement("span"); title.className = "t-title"; title.textContent = unesc(clean(p.title));
    const time = document.createElement("span"); time.className = "t-time"; time.textContent = unesc(clean(p.time));
    li.append(title, time); $("timeline").append(li);
  });
  $("programSec").hidden = !program.length;

  const notes = Array.isArray(config.notes) ? config.notes.map((n) => unesc(clean(n))).filter(Boolean) : [];
  notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; $("notesList").append(li); });
  if (!notes.length) {
    /* «الملاحظة البارزة» المحقونة قبل القائمة تُنقل خارج القسم قبل إخفائه */
    const sec = $("notesSec"), note = sec.querySelector("#da3wa-note");
    if (note) sec.before(note);
    sec.hidden = true;
  }

  setText("closingNote", clean(config.closingNote) || "نرجو أن تبقى هذه الليلة ذكرى جميلة لدينا جميعاً");
  setText("closingHashtag", clean(config.hashtag));
  const host = clean(config.host);
  setText("closingHost", host ? `بدعوة من ${host}` : "");

  /* ==================== أقسام المنصّة ==================== */
  /* تُحقن قبل </main>، أي بعد الختام: تأكيد الحضور الحقيقي (يحفظ في /api/rsvp) ينتقل تحت
     مقدّمته، و«احفظ الموعد» يجاور تفاصيل الحفل — ولا يبقى بموعدٍ لم يُحدَّد — والختام يعود
     بعد التهاني والألبوم قبل توقيع المنصّة. على المنصّة بلا تأكيد حضور تختفي المقدّمة */
  const rsvpIntro = $("rsvpIntro"), platformRsvp = $("da3wa-rsvp");
  if (platformRsvp) { rsvpIntro.after(platformRsvp); $("rsvpPending").hidden = true; }
  else if (window.__INVITE__) rsvpIntro.hidden = true;
  const platformCalendar = $("da3wa-cal");
  if (platformCalendar) {
    if (event) $("detailActions").after(platformCalendar);
    else platformCalendar.remove();
  }
  const closing = $("closing"), credit = $("da3wa-credit");
  if (credit && credit.parentNode) credit.parentNode.insertBefore(closing, credit);
  else invite.insertBefore(closing, $("musicToggle"));

  /* ==================== «مرّر للأسفل» ==================== */
  /* تظهر بعد الفتح وتتنحّى ما دام الضيف نزل عن رأس الصفحة؛ وفي ديمو المعرض تطفو فوق شريط
     «أعجبك القالب؟» — يُحقن بعد هذا السكربت فيُقاس لحظة الفتح ويُتابَع إن أُغلق */
  const cue = $("scrollCue");
  const onScroll = () => body.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function liftCue() {
    const bar = $("da3wa-democta");
    cue.style.bottom = bar && bar.offsetHeight ? `calc(${bar.offsetHeight + 14}px + env(safe-area-inset-bottom, 0px))` : "";
  }
  let barWatch = null;
  function watchBar() {
    liftCue();
    const bar = $("da3wa-democta");
    if (bar && !barWatch && "ResizeObserver" in window) { barWatch = new ResizeObserver(liftCue); barWatch.observe(bar); }
  }
  window.addEventListener("resize", liftCue, { passive: true });
  cue.addEventListener("click", (click) => {
    click.preventDefault();
    $("invitation-letter").scrollIntoView({ behavior: motion.matches ? "auto" : "smooth", block: "start" });
  });

  /* ==================== الكونفيتي والألعاب النارية ==================== */
  const canvas = $("confettiCanvas"), ctx = canvas && canvas.getContext("2d");
  const colors = ["#cfefe2", "#f7c969", "#deefe8", "#96d5bb", "#fff0c2", "#c8e9db"];
  let particles = [], animationFrame = 0, lastFrame = 0, stopAt = 0, width = innerWidth, height = innerHeight;
  function resizeCanvas() {
    width = innerWidth; height = innerHeight; if (!canvas || !ctx) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function stopParticles() { cancelAnimationFrame(animationFrame); animationFrame = 0; particles = []; if (ctx) ctx.clearRect(0, 0, width, height); }
  function drawParticles(now) {
    animationFrame = 0;
    if (!ctx || motion.matches || document.hidden || now >= stopAt) { stopParticles(); return; }
    if (now - lastFrame < 25) { animationFrame = requestAnimationFrame(drawParticles); return; }
    const dt = Math.min((now - lastFrame) / 1000, 0.05); lastFrame = now; ctx.clearRect(0, 0, width, height);
    particles = particles.filter((p) => p.age < p.life && p.y < height + 70);
    particles.forEach((p) => {
      p.age += dt; if (p.age < 0) return;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.spark ? 100 : 350) * dt;
      p.vx *= Math.pow(p.spark ? 0.55 : 0.88, dt); p.angle += p.spin * dt;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.globalAlpha = Math.max(0, Math.min(1, (p.life - p.age) / 0.8)); ctx.fillStyle = p.color;
      if (p.spark) { ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.size / 2, -p.size / 3, p.size, Math.max(2, p.size * Math.abs(Math.cos(p.angle))));
      ctx.restore();
    });
    if (particles.length) animationFrame = requestAnimationFrame(drawParticles); else ctx.clearRect(0, 0, width, height);
  }
  function celebrate(count, fireworks = false) {
    if (!ctx || motion.matches || document.hidden) return;
    for (let index = 0; index < count; index += 1) {
      const side = index % 3, upper = side === 2;
      particles.push({ x: upper ? Math.random() * width : width * (side ? 0.94 : 0.06), y: upper ? -15 : height * 0.8,
        vx: upper ? (Math.random() - 0.5) * 130 : (side ? -1 : 1) * (140 + Math.random() * 370), vy: upper ? 80 + Math.random() * 70 : -300 - Math.random() * 430,
        size: 4 + Math.random() * 7, angle: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 12, age: -Math.random() * 0.2, life: 2.5 + Math.random() * 2, color: colors[index % colors.length], spark: false });
    }
    if (fireworks) {
      for (let cluster = 0; cluster < 3; cluster += 1) {
        const x = width * (0.22 + cluster * 0.28), y = height * (0.2 + Math.random() * 0.24);
        for (let index = 0; index < 26; index += 1) {
          const angle = index / 26 * Math.PI * 2, speed = 90 + Math.random() * 130;
          particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 1.4 + Math.random() * 1.4, angle: 0, spin: 0,
            age: -cluster * 0.14, life: 1.1 + Math.random() * 0.5, color: colors[(index + cluster) % colors.length], spark: true });
        }
      }
    }
    particles = particles.slice(-400);
    stopAt = performance.now() + 5200;
    if (!animationFrame) { lastFrame = performance.now(); animationFrame = requestAnimationFrame(drawParticles); }
  }
  resizeCanvas(); window.addEventListener("resize", resizeCanvas, { passive: true });

  /* ==================== الموسيقى ==================== */
  /* على المنصّة زرّ التصميم يقود مشغّلها (__da3waMusicGo/Pause) وزرّها العائم يتنحّى؛
     وبلا مشغّل (الملف الخام أو دعوة بلا موسيقى) فالسويّة الأصلية: ڤالس صندوق موسيقى مولَّد */
  const musicButton = $("musicToggle"), musicLabel = $("musicLabel"), AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let audio = null, musicTimer, musicOn = false, musicStarting = false, musicRequest = 0, platformMusic = false;
  function paintMusic(on, label) {
    musicOn = on; musicButton.setAttribute("aria-pressed", String(on));
    musicLabel.textContent = label || (on ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
    musicButton.setAttribute("aria-label", label || (on ? "إيقاف موسيقى عيد الميلاد" : "تشغيل موسيقى عيد الميلاد"));
  }
  function stopMusic() {
    musicRequest += 1; musicStarting = false; clearInterval(musicTimer);
    if (platformMusic) { try { if (typeof window.__da3waMusicPause === "function") window.__da3waMusicPause(); } catch { /* Reset state if a host player fails. */ } }
    platformMusic = false; const context = audio; audio = null;
    if (context && context.state !== "closed") context.close().catch(() => {}); paintMusic(false);
  }
  function playNote(context, midi, at, duration, volume, type) {
    const oscillator = context.createOscillator(), envelope = context.createGain();
    oscillator.type = type; oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    envelope.gain.setValueAtTime(0, at); envelope.gain.linearRampToValueAtTime(volume, at + 0.012); envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(envelope); envelope.connect(context.destination); oscillator.start(at); oscillator.stop(at + duration + 0.03);
    oscillator.addEventListener("ended", () => { oscillator.disconnect(); envelope.disconnect(); }, { once: true });
  }
  // Original eight-bar waltz: music-box melody, bass, and light chord pulses.
  function musicPhrase(context) {
    if (context.state !== "running" || document.hidden) return;
    const beat = 60 / 144, start = context.currentTime + 0.04;
    const melody = [[72,76,79,76,74,76],[77,81,79,77,76,74],[76,79,84,83,81,79],[74,77,79,77,76,74],[72,76,79,84,83,81],[81,79,77,76,74,77],[79,83,86,84,81,79],[76,74,72,76,79,72]];
    const harmony = [[48,60,64,67],[53,60,65,69],[48,60,64,67],[55,62,67,71],[48,60,64,67],[53,60,65,69],[55,62,67,71],[48,60,64,67]];
    melody.forEach((notes, bar) => {
      notes.forEach((note, index) => playNote(context, note, start + (bar * 3 + index / 2) * beat, beat * 0.7, 0.055, "sine"));
      playNote(context, harmony[bar][0], start + bar * 3 * beat, beat * 0.75, 0.038, "triangle");
      [1,2].forEach((pulse) => harmony[bar].slice(1).forEach((note) => playNote(context, note, start + (bar * 3 + pulse) * beat, beat * 0.5, 0.009, "triangle")));
    });
  }
  async function startMusic() {
    if (musicOn || musicStarting || document.hidden) return;
    if (typeof window.__da3waMusicGo === "function") {
      try { window.__da3waMusicGo(); platformMusic = true; paintMusic(true); } catch { paintMusic(false, "تعذّر تشغيل الموسيقى"); } return;
    }
    if (!AudioContextClass) { paintMusic(false, "الصوت غير متاح في هذا المتصفح"); return; }
    musicStarting = true; const request = ++musicRequest;
    try {
      const context = new AudioContextClass(); audio = context;
      context.addEventListener("statechange", () => { if (audio === context && musicOn && context.state !== "running") stopMusic(); });
      await context.resume();
      if (request !== musicRequest || document.hidden) { if (context.state !== "closed") await context.close(); return; }
      if (context.state !== "running") throw new Error("Audio unavailable");
      musicStarting = false; paintMusic(true); musicPhrase(context); musicTimer = setInterval(() => musicPhrase(context), 10000);
    } catch { if (request !== musicRequest) return; stopMusic(); paintMusic(false, "تعذّر تشغيل الموسيقى · حاولوا مجددًا"); }
  }
  paintMusic(false); musicButton.addEventListener("click", (click) => { click.stopPropagation(); if (musicOn || musicStarting) stopMusic(); else startMusic(); });

  /* ==================== البوابة ==================== */
  function finishEntry() {
    clearTimeout(entryTimer); clearTimeout(gateHideTimer); opening = false;
    body.classList.add("opened"); body.classList.remove("locked", "lighting");
    invite.inert = false; invite.setAttribute("aria-hidden", "false");
    $("heroTitle").focus({ preventScroll: true });
    gate.inert = true; gate.removeAttribute("aria-modal"); gate.setAttribute("aria-hidden", "true");
    if (motion.matches) gate.hidden = true;
    else gateHideTimer = setTimeout(() => { gate.hidden = true; }, 650);
    watchBar(); celebrate(180);
  }
  function openInvitation() {
    if (opening || body.classList.contains("opened")) return;
    startMusic(); opening = true; body.classList.add("lighting");
    if (motion.matches) finishEntry(); else entryTimer = setTimeout(finishEntry, 1800);
  }
  document.documentElement.classList.add("js"); body.classList.add("locked"); body.classList.remove("opened", "lighting");
  gate.hidden = false; gate.inert = false; gate.removeAttribute("aria-hidden"); gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true"); gate.setAttribute("aria-label", `لنبدأ الاحتفال بعيد ميلاد ${celebrant}`);
  invite.inert = true; invite.setAttribute("aria-hidden", "true");
  entry.focus({ preventScroll: true }); entry.addEventListener("click", openInvitation);
  gate.addEventListener("keydown", (keyboard) => {
    if (keyboard.key === "Tab") { keyboard.preventDefault(); entry.focus({ preventScroll: true }); }
    else if (keyboard.key === "Escape") { keyboard.preventDefault(); openInvitation(); }
  });
  /* معاينة المعرض وتصدير الفيديو يفتحان الدعوة مباشرة */
  if (/[?&]autoopen=1/.test(location.search)) finishEntry();

  /* ==================== الشموع والأمنية ==================== */
  const candles = Array.from(document.querySelectorAll("#wishCake .candle-hit"));
  const wishMessage = $("wishMessage"), relight = $("relight"), blowAll = $("blowAll");
  const initialWish = wishMessage.textContent;
  let wished = false;
  function candleState(button, lit) {
    button.classList.toggle("lit", lit); button.setAttribute("aria-pressed", String(!lit));
    button.setAttribute("aria-label", `${lit ? "أطفئوا" : "أُطفئت"} الشمعة ${arabic(Number(button.dataset.candle) + 1)}`);
  }
  function resetCandles() {
    candles.forEach((button) => candleState(button, true)); wished = false;
    relight.hidden = true; blowAll.disabled = false; wishMessage.textContent = initialWish;
  }
  function checkCandles() {
    if (wished || !candles.length || candles.some((button) => button.classList.contains("lit"))) return;
    wished = true; wishMessage.textContent = `كل عام وأنتِ الفرح يا ${celebrant} 💌`;
    relight.hidden = false; blowAll.disabled = true; celebrate(140, true);
  }
  /* الشموع متقاربة ومناطق لمسها تتداخل: لمسةٌ على شمعةٍ مطفأة تُطفئ أقرب مشتعلة، فكل لمسةٍ
     على الكيكة تُطفئ واحدة (درس دعوة زينة، #439982) */
  candles.forEach((button) => button.addEventListener("click", () => {
    let target = button;
    if (!button.classList.contains("lit")) {
      const x = button.getBoundingClientRect().left;
      target = candles.filter((o) => o.classList.contains("lit"))
        .sort((a, b) => Math.abs(a.getBoundingClientRect().left - x) - Math.abs(b.getBoundingClientRect().left - x))[0];
    }
    if (target) { candleState(target, false); checkCandles(); }
  }));
  blowAll.addEventListener("click", () => { candles.forEach((button) => candleState(button, false)); checkCandles(); });
  relight.addEventListener("click", () => { resetCandles(); candles[0].focus({ preventScroll: true }); }); resetCandles();
  $("replay").addEventListener("click", () => {
    stopMusic(); stopParticles(); resetCandles(); clearTimeout(entryTimer); clearTimeout(gateHideTimer); opening = false;
    body.classList.remove("opened", "lighting"); body.classList.add("locked"); gate.hidden = false;
    gate.inert = false; gate.removeAttribute("aria-hidden"); gate.setAttribute("aria-modal", "true");
    window.scrollTo({ top: 0, behavior: "instant" }); entry.focus({ preventScroll: true }); invite.inert = true; invite.setAttribute("aria-hidden", "true");
  });

  /* ==================== الظهور مع التمرير ==================== */
  const reveals = document.querySelectorAll("[data-reveal]");
  const reveal = (element) => element.classList.add("in-view", "is-visible");
  let revealObserver;
  if ("IntersectionObserver" in window && !motion.matches) {
    revealObserver = new IntersectionObserver((entries) => entries.forEach((item) => { if (item.isIntersecting) { reveal(item.target); revealObserver.unobserve(item.target); } }), { threshold: 0.08 });
    reveals.forEach((element) => revealObserver.observe(element));
  } else reveals.forEach(reveal);
  motion.addEventListener("change", (change) => {
    if (!change.matches) return; stopParticles(); reveals.forEach(reveal); if (revealObserver) revealObserver.disconnect();
    if (opening) finishEntry();
    else if (body.classList.contains("opened")) { clearTimeout(gateHideTimer); gate.hidden = true; }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stopMusic(); stopParticles(); clearInterval(countdownTimer); } else startCountdown(); });
  window.addEventListener("pagehide", () => {
    if (opening) finishEntry(); stopMusic(); stopParticles(); clearInterval(countdownTimer); clearTimeout(gateHideTimer);
    if (body.classList.contains("opened")) gate.hidden = true;
  });
  window.addEventListener("pageshow", startCountdown);
})();
