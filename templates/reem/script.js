/* الأغنية تُسلَّم بالدقّة الثالثة نفسها لا بأول لمسة — يقرؤه مشغّل المنصّة، فيُضبط قبل أن يُحقن */
window.__da3waMusicManualStart = true;

(function () {
  "use strict";
  /* قالب «ريم» يقرأ محرّر الزبون كاملاً: الأسماء، الأهل، الدعاء، نصّ الدعوة، الموعد، القاعة،
     البرنامج، التنويهات، التواصل والختام — ما يُكتب يظهر كما كُتب، وكل خانة فارغة تختفي بسطرها.
     الموسيقى وتأكيد الحضور والتقويم والملاحظة البارزة أقسام المنصّة نفسها. */
  const $ = (id) => document.getElementById(id);
  const body = document.body, gate = $("gate"), door = $("door");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const config = (window.__INVITE__ && window.__INVITE__.config) || {};

  const text = (v) => (v == null ? "" : String(v)).replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
  const line = (v) => text(v).replace(/\s+/g, " ");
  /* البرنامج والتنويهات تصل مُهرَّبة (escHtml في adapter.ts) — عكسُه الدقيق هنا ثم textContent */
  const ENT = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  const decode = (v) => text(String(v == null ? "" : v).replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => ENT[e]));
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; return el; };
  const showIf = (id, on) => { const el = $(id); if (el) el.hidden = !on; };
  const arabic = (v) => String(v).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

  /* ───── نوع الحفل ───── */
  const KIND = { wedding: "حفل زفاف", engagement: "حفل خطوبة", henna: "ليلة الحنّة", nikah: "عقد قِران" };
  const kind = KIND[config.eventKind === "henna" || config.eventKind === "nikah" ? config.eventKind : config.occasion === "engagement" ? "engagement" : "wedding"];
  document.title = kind;

  /* ───── الأسماء (العروس أولاً إن طلبها الزبون) ───── */
  const groom = line(config.groom), bride = line(config.bride);
  const gp = text(config.groomParents), bp = text(config.brideParents);
  const pair = config.brideFirst === true ? [bride, groom] : [groom, bride];
  const names = pair.filter(Boolean);
  if (!names.length) names.push("اسم العروس");
  const [first, second = ""] = names;
  set("firstName", first); set("secondName", second);
  showIf("secondName", Boolean(second)); showIf("namesAmp", Boolean(second));
  set("coupleFirst", first); set("coupleSecond", second);
  showIf("coupleAmp", Boolean(second)); showIf("coupleSecondWrap", Boolean(second));
  const families = config.showFamilies !== false;
  const parentsOf = (n) => (n === groom ? gp : n === bride ? bp : "");
  /* لقب الأهل («نجل» / «كريمة») خانة اختيارية في المحرّر، يسبق الاسم إن كُتب */
  const labelOf = (n) => line(n === groom ? config.groomParentsLabel : n === bride ? config.brideParentsLabel : "");
  const parentLine = (n) => { const p = parentsOf(n); return families && p ? [labelOf(n), p].filter(Boolean).join(" ") : ""; };
  set("firstParents", parentLine(first)); set("secondParents", parentLine(second));
  showIf("firstParents", Boolean($("firstParents").textContent)); showIf("secondParents", Boolean($("secondParents").textContent));

  /* ───── الموعد ───── */
  function parseEvent(value) {
    if (typeof value !== "string") return null;
    const m = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})?)?$/i);
    if (!m) return null;
    const date = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4] || "00"}:${m[5] || "00"}:${m[6] || "00"}${m[7] || ""}`);
    return Number.isFinite(date.getTime()) ? { date, allDay: !m[4] } : null;
  }
  const event = parseEvent(config.date);
  const pad = (n) => String(n).padStart(2, "0");
  const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  const dateText = text(config.dateText);
  /* اسم الشهر كما كتبه الزبون (ديسمبر مثلاً) أولى من التقويم العراقي: الكلمتان قبل السنة */
  const monthWords = (dateText.match(/([ء-ي]+(?: (?:الأول|الثاني))?) [٠-٩\d]{4}/) || [])[1];
  if (event) {
    const d = event.date, month = monthWords || MONTHS[d.getMonth()];
    set("heroDate", `يوم ${DAYS[d.getDay()]}، ${arabic(d.getDate())} ${month} ${arabic(d.getFullYear())}`);
    set("whenWeekday", DAYS[d.getDay()]);
    set("whenDay", arabic(d.getDate()));
    set("whenMonth", `${month} ${arabic(d.getFullYear())}`);
    showIf("whenText", false);
    try {
      const h = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { day: "numeric", month: "long", year: "numeric" }).format(d);
      set("whenHijri", h.replace(/\s*هـ\s*$/, " هجرية"));
    } catch { /* المتصفّح بلا تقويم هجري: السطر يختفي */ }
  } else {
    showIf("whenDate", false); showIf("heroDate", false);
    set("whenText", dateText); showIf("whenText", Boolean(dateText));
  }
  showIf("whenHijri", Boolean($("whenHijri").textContent));
  const time = text(config.timeText);
  set("whenTime", time); showIf("whenTime", Boolean(time));
  showIf("when", Boolean(event || dateText || time));

  /* العنوان الصغير فوق الموعد خانة في المحرّر */
  set("whenTitle", line(config.dateKicker) || "موعد الحفل");
  showIf("whenTitle", config.showDateKicker !== false);

  /* ───── الصورتان من المحرّر ─────
     رفعُ صورة رئيسية يحلّ محلّ صورة التصميم، فلا يبقى زرّ الرفع بلا أثر */
  const images = config.images || {};
  if (images.hero) {
    const img = $("heroImg");
    img.removeAttribute("width"); img.removeAttribute("height"); img.src = images.hero;
    $("hero").classList.add("is-uploaded");
  }
  if (images.venue) { $("venueImg").src = images.venue; showIf("venueImg", true); }

  /* ───── المكان ───── */
  const venue = text(config.venueName), addr = text(config.venueAddr);
  /* الخريطة وزرّها: رابط الزبون أولاً. رابط البذرة بحثٌ عامّ عن بغداد لا يدلّ الضيف على شيء، فما دام
     في المحرّر يُبحث عن اسم القاعة وعنوانها؛ وقبل أن يُكتبا يبقى هو كي لا يختفي القسم من المسودّة. */
  const place = `${venue} ${addr}`.replace(/اسم القاعة|المدينة — العنوان/g, " ").replace(/\s+/g, " ").trim();
  let link = "";
  try { const u = new URL(String(config.mapUrl || "")); if (u.protocol === "https:") link = u.href; } catch { /* لا رابط صالح */ }
  const seedLink = /[?&]query=(Baghdad|Erbil)$/i.test(link);
  const useSearch = Boolean(place) && (!link || seedLink);
  const map = useSearch ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : link;
  function showMap(src) {
    const frame = $("venueFrame"), f = document.createElement("iframe");
    f.src = src; f.loading = "lazy"; f.title = "موقع الحفل على الخريطة";
    f.setAttribute("referrerpolicy", "no-referrer-when-downgrade"); f.setAttribute("allowfullscreen", "");
    frame.appendChild(f); frame.hidden = false;
  }
  if (useSearch) showMap(`https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=15&hl=ar&output=embed`);
  else if (config.mapEmbed) showMap(config.mapEmbed);
  /* الرابط المختصر لا يكشف وجهته إلا بطلب لجوجل: تفكّه المنصّة بعد التحميل */
  else if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(link)) {
    fetch(`/api/map-embed?hl=ar&u=${encodeURIComponent(link)}`).then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.src === "string" && d.src.indexOf("https://maps.google.com/maps?") === 0) showMap(d.src); })
      .catch(() => {});
  }
  set("venueName", venue); showIf("venueName", Boolean(venue));
  set("venueAddr", addr); showIf("venueAddr", Boolean(addr));
  const mapEl = $("venueMap");
  if (map) mapEl.href = map; else mapEl.hidden = true;
  showIf("where", Boolean(venue || addr || map || images.venue));
  showIf("whereSprig", !$("where").hidden && !$("when").hidden);

  /* ───── الدعاء ونصّ الدعوة ───── */
  const verse = text(config.verse);
  set("verse", verse); showIf("verse", Boolean(verse));
  const poem = $("invitationText"), invitation = text(config.invitationText);
  invitation.split(/\n\s*\n/).filter(Boolean).forEach((st) => {
    const p = document.createElement("p");
    st.split("\n").forEach((l, i) => { if (i) p.appendChild(document.createElement("br")); p.appendChild(document.createTextNode(l)); });
    poem.appendChild(p);
  });
  showIf("invitationText", Boolean(invitation));
  const sub = text(config.heroSub);
  set("heroSub", sub); showIf("heroSub", Boolean(sub));

  /* ───── ترتيب الواجهة التقليدي (heroVerseFirst، كما في كلاسيك ودهليز) ─────
     الواجهة تصير: الآية ← عبارة التشرّف ← العائلتان متقابلتان بينهما «و» ← الدعوة ← الأسماء ← التاريخ.
     مطفأ افتراضياً فلا تتأثر أي دعوة قائمة. الآية تصعد من لوحة الدعوة فلا تتكرر، وسطر heroSub
     يختفي حين تُكتب العائلتان (يحمل الكلام نفسه). سطر جديد بخانة العائلة يكسرها كما كُتبت. */
  if (config.heroVerseFirst === true && verse) {
    const famA = text(config.heroFamilyGroom), famB = text(config.heroFamilyBride);
    const lead = text(config.heroFamilyLead), note = text(config.heroFamilyNote);
    set("heroVerse", verse);
    set("heroLead", lead); showIf("heroLead", Boolean(lead));
    set("heroFamA", famA); showIf("heroFamA", Boolean(famA));
    set("heroFamB", famB); showIf("heroFamB", Boolean(famB));
    showIf("heroFamAnd", Boolean(famA && famB));
    $("heroFamilies").classList.toggle("is-single", !(famA && famB));
    showIf("heroFamilies", Boolean(famA || famB));
    set("heroNote", note); showIf("heroNote", Boolean(note));
    showIf("heroIntro", true);
    /* خط الآية القرآني يُحمَّل لهذا الترتيب وحده — بقية دعوات ريم لا تطلبه */
    const quran = document.createElement("link");
    quran.rel = "stylesheet"; quran.href = "https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap";
    document.head.appendChild(quran);
    showIf("verse", false);
    if (famA || famB) showIf("heroSub", false);
    $("hero").classList.add("is-verse-first");
  }

  /* ───── البرنامج والتنويهات ───── */
  const program = (Array.isArray(config.program) ? config.program : [])
    .map((p) => ({ time: decode(p && p.time), title: decode(p && p.title) })).filter((p) => p.time || p.title);
  const list = $("programList");
  program.forEach((p) => {
    const li = document.createElement("li"), t = document.createElement("b"), s = document.createElement("span");
    t.textContent = p.title; s.textContent = p.time; li.append(t, s); list.appendChild(li);
  });
  showIf("program", program.length > 0);
  const notes = (Array.isArray(config.notes) ? config.notes : []).map(decode).filter(Boolean);
  const notesList = $("notesList");
  notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; notesList.appendChild(li); });
  /* الملاحظة البارزة تُحقن فوق #notesList (highlight.ts)، وتبقى ولو خلت التنويهات */
  const highlight = $("da3wa-note");
  showIf("notesList", notes.length > 0);
  showIf("notes", notes.length > 0 || Boolean(highlight));

  /* ───── التواصل ───── */
  set("contactLabel", line(config.contactLabel) || "");
  let anyContact = false;
  [["contactName", "contactPhone", "contact1"], ["contactName2", "contactPhone2", "contact2"]].forEach(([n, p, row]) => {
    const phone = line(config[p]);
    set(n, line(config[n]));
    const a = set(p, phone);
    if (a && phone) a.href = `tel:${phone.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d+]/g, "")}`;
    showIf(row, Boolean(phone)); anyContact = anyContact || Boolean(phone);
  });
  showIf("contact", anyContact);

  /* ───── الختام ───── */
  const closing = decode(config.closingNote);
  set("closingNote", closing); showIf("closingNote", Boolean(closing));
  const fam = /\.{3}/.test(String(config.closingFamilies || "")) ? "" : decode(config.closingFamilies);
  set("closingFamilies", fam); showIf("closingFamilies", Boolean(fam));
  showIf("closing", Boolean(closing || fam));

  /* ───── أقسام المنصّة في أماكنها ─────
     تُحقن عند نهاية الصفحة بعد التفاصيل وتوقيع المنصّة آخرها؛ التأكيد والتقويم ينتقلان إلى مكانيهما */
  const rsvp = $("da3wa-rsvp"); if (rsvp) $("rsvpSlot").appendChild(rsvp);
  const cal = $("da3wa-cal");
  /* «احفظ الموعد» قسمٌ بعنوانه تحت الموعد: رقم اليوم في بطاقة التقويم يكرّر ما فوقه، فيبقى منها سطرها وزرّاها */
  if (cal) {
    if (event) {
      $("saveDate").appendChild(cal); showIf("saveDate", true);
      const cap = cal.querySelector(".cal-cap");
      if (cap) cap.textContent = cap.textContent.replace(/^[^\u0600-\u06FF]+/, "");
    } else cal.remove();
  }

  /* ───── العدّاد ───── */
  let cdTimer = 0;
  function tick() {
    const left = event ? event.date.getTime() - Date.now() : 0;
    showIf("countdown", left > 0);
    if (left <= 0) { clearInterval(cdTimer); cdTimer = 0; return; }
    const s = Math.floor(left / 1000);
    set("cdDays", arabic(pad(Math.floor(s / 86400)))); set("cdHours", arabic(pad(Math.floor(s / 3600) % 24)));
    set("cdMinutes", arabic(pad(Math.floor(s / 60) % 60))); set("cdSeconds", arabic(pad(s % 60)));
  }
  function startCountdown() { clearInterval(cdTimer); tick(); if (event && event.date.getTime() > Date.now() && !document.hidden) cdTimer = setInterval(tick, 1000); }
  startCountdown();
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearInterval(cdTimer); cdTimer = 0; } else startCountdown(); });

  /* ───── ملاءمة الأسماء: سطرٌ واحد يصغر حتى ٧٢٪، وما لا يسعه يصير سطرين ─────
     يُعاد القياس حين يصل الخطّ — القياس بالخطّ البديل يخدع */
  const namesEl = $("names");
  function fit() {
    if (!namesEl) return;
    namesEl.classList.remove("is-wrap"); namesEl.style.removeProperty("--rm-fs");
    const box = namesEl.clientWidth, base = parseFloat(getComputedStyle(namesEl).fontSize) || 40;
    let size = base;
    for (let i = 0; i < 30 && namesEl.scrollWidth > box + 1 && size > base * 0.72; i++) { size *= 0.96; namesEl.style.setProperty("--rm-fs", size.toFixed(2) + "px"); }
    if (namesEl.scrollWidth <= box + 1) return;
    namesEl.classList.add("is-wrap"); size = base * 0.8; namesEl.style.setProperty("--rm-fs", size.toFixed(2) + "px");
    for (let i = 0; i < 16 && namesEl.scrollWidth > box + 1 && size > base * 0.56; i++) { size *= 0.96; namesEl.style.setProperty("--rm-fs", size.toFixed(2) + "px"); }
  }
  fit();
  if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", fit); }
  let rz = 0; window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(fit); }, { passive: true });

  /* ───── الظهور مع التمرير ───── */
  const reveal = Array.from(document.querySelectorAll("[data-reveal]"));
  function startReveal() {
    if ("IntersectionObserver" in window && !motion.matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
      reveal.forEach((el) => io.observe(el));
    } else reveal.forEach((el) => el.classList.add("in"));
  }

  /* ───── ورد أبيض وبتلاته يتساقط في ضوء البيت ويستقرّ على أرضيته ─────
     لكل قطعةٍ عمقٌ d: البعيدة صغيرة بطيئة تحطّ قرب المنصّة، والقريبة كبيرة أسرع تحطّ أسفل الشاشة، فتمتلئ
     الأرضية الخالية ورداً يرقد حيناً ثم يذوب. يقترب ظلّها منها وهي تهبط، وريحٌ هادئة تميل بها معاً.
     الحركة بالثانية لا بالإطار فلا تتضاعف على شاشات 120Hz، وتتوقّف حين تخرج الصورة من الشاشة أو تُخفى
     الصفحة. وبصورةٍ مرفوعة لا أرضية نعرفها، فيعبر الورد إلى الأسفل */
  const canvas = $("petals"), ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  const sheet = new Image(), CELL = 128;
  if (ctx) sheet.src = "./assets/blooms.webp";
  /* أرضية الصورة تبدأ تحت حافّة المنصّة وأفقها عند نقطة التلاشي، والغزال رابضٌ يميناً فلا يحطّ عليه شيء.
     الحجم يكبر كلما قربت القطعة من الأفق نزولاً كما تكبر ألواح الأرضية، وأكثرها يحطّ في القريب الخالي */
  const HORIZON = 0.417, FLOOR = 0.455, FLOOR_END = 0.97, FAWN = { x0: 0.66, x1: 0.96, y1: 0.51 };
  /* ما يحطّ تحت شريطي المتصفّح والديمو لا يراه أحد: الهبوط ينتهي عند آخر ما يظهر من الشاشة الأولى */
  let floorEnd = FLOOR_END;
  const MAX = { petal: 36, rose: 10, rest: 80 }, RATE = { petal: 2.8, rose: 0.9 }, SETTLE = 0.45, FADE = 2.4;
  let falling = false, petalsRaf = 0, last = 0, clock = 0, cw = 0, ch = 0, dpr = 1, floor = true;
  let drops = [], resting = [], shade = null, cells = null;
  const due = { petal: 0, rose: 0 };
  const rand = (a, b) => a + Math.random() * (b - a);
  function sizeCanvas() {
    if (!ctx) return;
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = r.width; ch = r.height;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    if (ch) floorEnd = Math.max(FLOOR + 0.2, Math.min(FLOOR_END, (window.innerHeight - barHeight() - 8) / ch));
  }
  function bloom(kind, yf) {
    const rose = kind === "rose", xf = rand(-0.04, 1.04);
    let land = FLOOR + (floorEnd - FLOOR) * Math.random() ** 0.7;
    if (xf > FAWN.x0 && xf < FAWN.x1 && land < FAWN.y1) land = FAWN.y1 + Math.random() * 0.04;
    const d = (land - FLOOR) / (floorEnd - FLOOR), near = (land - HORIZON) / (FLOOR_END - HORIZON);
    return {
      rose, d, xf, land, dx: 0, y: (yf == null ? -0.05 : yf) * ch, t: 0, st: 0,
      cell: Math.floor(Math.random() * 6),
      s: rose ? 12 + near * 46 : 5 + near * 21,
      v: rose ? 50 + d * 56 : 34 + d * 44,
      sway: rose ? rand(4, 10) : rand(10, 26), ph: rand(0, 6.28), w: rand(0.6, 1.3),
      a: rand(0, 6.28), spin: rand(-1, 1) * (rose ? 0.5 : 1.6), f: rand(0, 6.28), fs: rand(1.6, 3.4) * (rose ? 0.4 : 1),
      flat: rose ? 0.62 + near * 0.2 : 0.3 + near * 0.35, o: rose ? 1 : rand(0.86, 1), life: rand(14, 26), vx: 0,
    };
  }
  const count = (rose) => drops.reduce((n, it) => n + (it.rose === rose), 0);
  function rest(it) {
    it.y = it.land * ch; it.st = 0; it.vx *= 0.6;
    resting.push(it); resting.sort((p, q) => p.land - q.land);
    if (resting.length > MAX.rest) {
      const old = resting.reduce((p, q) => (q.st - q.life > p.st - p.life ? q : p));
      old.life = Math.min(old.life, old.st);
    }
  }
  /* كل خانةٍ لوحةٌ مستقلّة بثلاثة مقاسات مصغّرة مسبقاً: الرسم من اللوح كلّه يسحب لون الخانة المجاورة
     حين يصغّر المتصفّح الصورة، فيظهر مربّعٌ باهت حول الوردة */
  function slice() {
    if (cells || !sheet.complete || !sheet.naturalWidth) return cells;
    cells = [];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
      const sizes = [];
      for (let px = CELL; px >= 32; px /= 2) {
        const c = document.createElement("canvas"); c.width = c.height = px;
        const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
        g.drawImage(sizes.length ? sizes[sizes.length - 1] : sheet, ...(sizes.length ? [0, 0, px * 2, px * 2] : [i * CELL, row * CELL, CELL, CELL]), 0, 0, px, px);
        sizes.push(c);
      }
      cells.push(sizes);
    }
    return cells;
  }
  /* تهبط من وضع سقوطها (تدور ثم تنقلب على محورها) إلى رقدتها على الأرض (تنضغط بزاوية النظر) */
  function draw(it, k, alpha) {
    if (alpha <= 0.01) return;
    const ca = Math.cos(it.a), sa = Math.sin(it.a), cf = it.rose ? 0.84 + 0.16 * Math.cos(it.f) : Math.cos(it.f);
    const sizes = cells[it.cell + (it.rose ? 0 : 6)], px = it.s * dpr;
    const src = sizes[px > 48 ? 0 : px > 24 ? 1 : 2], n = src.width, s = px / n;
    const fall = [ca, sa, -sa * cf, ca * cf], lie = [ca, it.flat * sa, -sa, it.flat * ca];
    const m = (i) => (fall[i] + (lie[i] - fall[i]) * k) * s;
    ctx.globalAlpha = alpha;
    ctx.setTransform(m(0), m(1), m(2), m(3), (it.xf * cw + it.dx) * dpr, (k ? it.land * ch : it.y) * dpr);
    ctx.drawImage(src, -n / 2, -n / 2);
  }
  function shadow(it, alpha) {
    if (!floor || alpha <= 0.01) return;
    const w = it.s * (it.rose ? 1.15 : 1.05), h = w * it.flat * 0.62;
    ctx.globalAlpha = alpha;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(shade, it.xf * cw + it.dx - w / 2, it.land * ch + it.s * 0.16 - h / 2, w, h);
  }
  function frame(ts) {
    petalsRaf = 0;
    if (!ctx || document.hidden || motion.matches || !falling) { last = 0; return; }
    const dt = last ? Math.min((ts - last) / 1000, 0.05) : 1 / 60;
    last = ts; clock += dt;
    const wind = Math.sin(clock * 0.21) * 7 + Math.sin(clock * 0.53 + 1.3) * 4;
    due.petal += dt * RATE.petal; due.rose += dt * RATE.rose;
    for (; due.petal >= 1; due.petal--) if (count(false) < MAX.petal) drops.push(bloom("petal"));
    for (; due.rose >= 1; due.rose--) if (count(true) < MAX.rose) drops.push(bloom("rose"));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (slice()) {
      resting = resting.filter((it) => it.st < it.life + FADE);
      for (const it of resting) {
        it.st += dt;
        const k = Math.min(it.st / SETTLE, 1), e = 1 - (1 - k) ** 3;
        if (k < 1) { it.dx += it.vx * dt * (1 - e); it.a += it.spin * dt * (1 - e); }
        const fade = it.st > it.life ? 1 - (it.st - it.life) / FADE : 1;
        shadow(it, 0.3 * fade);
        draw(it, Math.max(e, 0.001), it.o * fade);
      }
      for (const it of drops) {
        const gap = it.land * ch - it.y;
        if (gap < 120 && gap > 0) shadow(it, 0.3 * (1 - gap / 120));
      }
      drops = drops.filter((it) => {
        it.t += dt; it.y += it.v * dt;
        it.vx = Math.cos(it.ph + it.t * it.w) * it.sway * it.w + wind * (0.4 + 0.8 * it.d);
        it.dx += it.vx * dt; it.a += it.spin * dt; it.f += it.fs * dt;
        if (floor && it.y >= it.land * ch) { rest(it); return false; }
        if (it.y > ch + 60) return false;
        draw(it, 0, it.o * Math.min(it.t / 0.6, 1));
        return true;
      });
    }
    petalsRaf = requestAnimationFrame(frame);
  }
  function run() { if (!petalsRaf && falling) petalsRaf = requestAnimationFrame(frame); }
  function startPetals() {
    if (!ctx) return;
    sizeCanvas();
    floor = !$("hero").classList.contains("is-uploaded");
    shade = document.createElement("canvas"); shade.width = 64; shade.height = 32;
    /* ظلّ بيضوي 2:1: التدرّج يُرسم في فضاء التحويل نفسه، فمركزه (16,16) يصير وسط اللوحة */
    const g = shade.getContext("2d"), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(74, 60, 30,.6)"); grad.addColorStop(1, "rgba(74, 60, 30,0)");
    g.setTransform(2, 0, 0, 1, 0, 0); g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
    /* الأرضية لا تبدأ خالية: ورد راقدٌ من قبل، وآخر في الهواء، ونثرةٌ من فوق ساعة يُفتح الباب */
    if (floor) for (let i = 0; i < 36; i++) { const it = bloom(i % 3 ? "petal" : "rose"); it.st = rand(SETTLE, it.life * 0.8); it.y = it.land * ch; resting.push(it); }
    resting.sort((p, q) => p.land - q.land);
    /* بلا حركة: الورد الراقد وحده، ساكناً */
    if (motion.matches) {
      const still = () => { if (slice()) resting.forEach((it) => { shadow(it, 0.3); draw(it, 1, it.o); }); };
      sheet.addEventListener("load", still, { once: true }); still();
      window.addEventListener("resize", () => { sizeCanvas(); still(); }, { passive: true });
      return;
    }
    for (let i = 0; i < 22; i++) { const it = bloom(i % 4 ? "petal" : "rose"); it.y = rand(0, it.land) * ch; it.t = 1; drops.push(it); }
    for (let i = 0; i < 16; i++) drops.push(bloom(i % 2 ? "petal" : "rose", rand(-0.12, 0.3)));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { falling = e[0].isIntersecting; run(); }).observe(canvas);
    } else { falling = true; run(); }
    document.addEventListener("visibilitychange", run);
    window.addEventListener("resize", sizeCanvas, { passive: true });
  }

  /* شريطا «اطلبيه هسة» و«جرّب» يُحقنان أسفل الشاشة على الديمو والتجربة، فيغطّيان التلميح ونقاط الدقّات: يرتفعان فوقهما */
  const barHeight = () => {
    const bar = $("da3wa-democta") || $("da3wa-trybar");
    return bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
  };

  /* الشريط يُحقن بعد هذا السكربت ويُغلق بزرّه: يُقاس بعد اكتمال الصفحة وعند تغيّر حجمها وبعد كل لمسة */
  const liftBar = () => document.documentElement.style.setProperty("--bar", `${barHeight()}px`);
  document.addEventListener("DOMContentLoaded", liftBar);
  window.addEventListener("load", liftBar);
  window.addEventListener("resize", liftBar, { passive: true });
  document.addEventListener("click", () => setTimeout(liftBar, 60), true);

  /* ───── «مرّر للأسفل» في أسفل الشاشة الأولى من الواجهة (طلب كرار) ─────
     جزءٌ من الواجهة لا زرٌّ عائم: يصعد معها حين ينزل الضيف ويعود معها حين يعود إليها */
  const hint = $("scrollHint");
  function startHint() {
    if (!hint) return;
    hint.addEventListener("click", () => window.scrollTo({ top: window.innerHeight * 0.82, behavior: "smooth" }));
  }

  /* ───── أصوات الباب ─────
     تسجيلان قصيران يُفكّ ترميزهما بالتحميل فتكون أول دقّة فورية. القناة تُعرض للمنصّة: الدقّات تفتحها
     بلمسة حقيقية، فتعزف عليها أغنية الملف على آيفون. وجلسة «playback» تُسمع الصوت مع زرّ الصامت. */
  let audioCtx = null;
  const SFX = { knock: null, door: null };
  function makeCtx() {
    if (audioCtx) return audioCtx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch { return null; }
    window.__da3waAudioCtx = audioCtx;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* غير مدعوم */ }
    return audioCtx;
  }
  function loadSfx() {
    const c = makeCtx();
    if (!c || !window.fetch) return;
    const grab = (key, url) => fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((b) => new Promise((res, rej) => { const p = c.decodeAudioData(b, res, rej); if (p && p.then) p.then(res, rej); }))
      .then((buf) => { SFX[key] = buf; }).catch(() => {});
    grab("knock", "./assets/knock.wav");
    grab("door", "./assets/door-open.m4a");
  }
  /* resume غير فوري: العيّنة تنطلق بعد أن تستيقظ القناة، وإلا ضاعت الدقّة الأولى */
  function playSfx(key, gain, rate) {
    const c = makeCtx(), buf = SFX[key];
    if (!c || !buf) return;
    const fire = () => {
      try {
        const src = c.createBufferSource(); src.buffer = buf;
        if (rate) src.playbackRate.value = rate;
        const g = c.createGain(); g.gain.value = gain;
        src.connect(g).connect(c.destination); src.start();
      } catch { /* الصوت زينة */ }
    };
    if (c.state === "running") { fire(); return; }
    try { const p = c.resume(); if (p && p.then) p.then(fire, () => {}); else fire(); } catch { /* الصوت زينة */ }
  }
  const music = (fn) => { try { if (typeof window[fn] === "function") window[fn](); } catch { /* الموسيقى زينة */ } };

  /* ───── الباب: ثلاث دقّات تفتحه ─────
     كل دقّة صوتٌ وأثرٌ ونقطة، والثالثة تشغّل فيديو الباب والأغنية بلمستها نفسها (سفاري يرفض فكّ كتم يوتيوب
     بلا لمسة حيّة)، ثم يذوب النور عن الواجهة. إن تعثّر الفيديو لا يبقى الضيف أمام باب مغلق: النور يكمل وحده. */
  let opened = false, landed = false, knocks = 0;
  const dots = Array.from(document.querySelectorAll(".rm-dots i"));
  function land() {
    if (landed) return; landed = true;
    gate.classList.add("is-playing");
    requestAnimationFrame(() => body.classList.add("is-landed"));
    startReveal(); startPetals(); startHint();
    setTimeout(() => {
      gate.hidden = true;
      body.classList.remove("rm-locked");
      sizeCanvas(); fit();
    }, 600);
  }
  /* آيفون لا يحمّل الفيديو قبل لمسة مهما قال preload: الدقّة الأولى تحمّله بلا تشغيل، فتكسب الدقّتان التاليتان
     وقته. لا play ثم pause: دقّة ثانية أثناء بدء التشغيل تجعل سفاري يكمل الفيديو وpaused=true، فينفتح الباب بدقّتين */
  function primeDoor() {
    if (!door || motion.matches) return;
    try { door.load(); } catch { /* الدقّة الثالثة تشغّله على أي حال */ }
  }
  function open() {
    if (opened) return; opened = true;
    window.scrollTo(0, 0);
    gate.classList.add("is-opening");
    gate.removeAttribute("role"); gate.setAttribute("aria-hidden", "true");
    music("__da3waMusicGo");
    playSfx("door", 0.45);
    if (motion.matches || !door) { land(); return; }
    /* الحارسان: فيديو لم يبدأ خلال ٧ ثوانٍ (شبكة بطيئة: يبقى الباب ظاهراً حتى يجهز)، أو بدأ ولم يكتمل */
    const stall = setTimeout(land, 7000);
    const started = () => {
      clearTimeout(stall);
      gate.classList.add("is-playing");
      setTimeout(land, 9000);
    };
    if (!door.paused && door.currentTime > 0) started();
    else door.addEventListener("playing", started, { once: true });
    door.addEventListener("ended", land, { once: true });
    door.addEventListener("error", land, { once: true });
    /* قبل آخر إطار بلحظة كي لا يقف الذوبان على صورة ساكنة */
    door.addEventListener("timeupdate", () => { if (door.duration && door.currentTime >= door.duration - 0.14) land(); });
    let playing;
    try { playing = door.play(); } catch { land(); return; }
    if (playing && playing.catch) playing.catch(land);
  }
  function knock(e) {
    if (opened) return;
    knocks++;
    if (knocks === 1) primeDoor();
    music("__da3waMusicArm");
    const ring = document.createElement("span");
    ring.className = "rm-ring";
    ring.style.left = `${e.clientX || window.innerWidth / 2}px`; ring.style.top = `${e.clientY || window.innerHeight / 2}px`;
    gate.appendChild(ring); setTimeout(() => ring.remove(), 720);
    gate.classList.add("is-knocked"); setTimeout(() => gate.classList.remove("is-knocked"), 170);
    /* انحراف نغمة طفيف كي لا تُقرأ الدقّات عيّنةً مكرّرة */
    playSfx("knock", 0.92, 1 + (knocks - 1) * 0.03);
    if (navigator.vibrate) { try { navigator.vibrate(24); } catch { /* غير مدعوم */ } }
    if (dots[knocks - 1]) dots[knocks - 1].classList.add("is-hit");
    if (knocks >= 3) open();
  }
  if (gate) {
    loadSfx();
    /* صورة الواجهة تُفكّ خلف الباب مسبقاً: سفاري يفكّها أول ما تظهر، فيتجمّد الذوبان القصير لحظة الهبوط */
    const heroImg = $("heroImg");
    if (heroImg.decode) heroImg.decode().catch(() => {});
    gate.addEventListener("click", knock);
    gate.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); knock(e); } });
    /* لقطات المعرض ومعاينة المحرّر تتخطّى الباب */
    if (/[?&]autoopen=1/.test(location.search)) { opened = true; setTimeout(land, 300); }
  } else { body.classList.add("is-landed"); body.classList.remove("rm-locked"); startReveal(); startPetals(); startHint(); }
  window.reem = { knock, open, land };
})();
