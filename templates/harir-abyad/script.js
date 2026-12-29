(function () {
  "use strict";
  /* قالب «حرير» يقرأ محرّر الزبون كاملاً: الأسماء، الأهل، الدعاء، نصّ الدعوة، الموعد، القاعة، البرنامج،
     التنويهات والتواصل — ما يُكتب يظهر كما كُتب، وكل خانة فارغة تختفي بسطرها. الموسيقى وتأكيد الحضور
     والتقويم والملاحظة البارزة أقسام المنصّة نفسها. */
  const $ = (id) => document.getElementById(id);
  const body = document.body, gate = $("gate"), film = $("film");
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
  /* ترتيب «الأهل يتشرّفون بدعوتكم لحضور حفل زفاف العروسين» بطلب زبونة، يُضبط يدوياً (coupleParentsOnly):
     يحلّ محلّ قسم العروسين المعتاد — الأهل ثم العريس فالعروس، كلّ اسمين ذهبيّين حول «و» كبيرة */
  const pA = parentLine(first), pB = parentLine(second);
  if (config.coupleParentsOnly === true && (pA || pB)) {
    $("coupleFirst").parentElement.hidden = true; showIf("coupleAmp", false); showIf("coupleSecondWrap", false);
    set("parentsLineA", pA); set("parentsLineB", pB);
    showIf("parentsLineB", Boolean(pB)); showIf("parentsAnd", Boolean(pA && pB));
    /* بترتيب العرض نفسه (first/second) لا حقلَي groom/bride — المنصّة تقلبهما عند brideFirst */
    set("hostsGroom", first); set("hostsBride", second);
    showIf("hostsGroom", Boolean(first)); showIf("hostsBride", Boolean(second)); showIf("hostsAnd", Boolean(first && second));
    showIf("hosts", true);
  }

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
    /* على البطاقة بأرقامٍ ونقاط كما تُطبع: ٢٥ . ١٢ . ٢٠٢٦ */
    set("whenFull", `يوم ${DAYS[d.getDay()]}، ${arabic(d.getDate())} ${month} ${arabic(d.getFullYear())}`);
    showIf("whenText", false);
  } else {
    showIf("whenFull", false);
    set("whenText", dateText); showIf("whenText", Boolean(dateText));
  }
  const time = text(config.timeText);
  set("whenTime", time); showIf("whenTime", Boolean(time));
  showIf("when", Boolean(event || dateText || time));
  set("whenTitle", line(config.dateKicker) || "موعد الحفل");
  showIf("whenTitle", config.showDateKicker !== false);

  /* ───── الصورتان من المحرّر ─────
     صورة العروسين تسكن البيضوي اللؤلؤي ظاهرةً بلا مسح، ولا صورة افتراضية: بلا صورةٍ مرفوعة يختفي القسم كلّه (كرار
     2026-11-08: «الصورة الافتراضية في حال لم يتم اضافة صورة فيجب ان تختفي») — الديمو يحمل صورته في محتواه */
  const images = config.images || {};
  if (images.hero) { $("ovalPhoto").src = images.hero; showIf("couplePhoto", true); }
  if (images.venue) { $("venueImg").src = images.venue; showIf("venueImg", true); }
  /* رسم القصر يُخفى لدعوةٍ بعينها بطلب الزبون (showVenueArt: false يُضبط يدوياً بالمحتوى) */
  if (config.showVenueArt === false) showIf("venueArt", false);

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

  /* ───── الدعاء ونصّ الدعوة ───── */
  /* الآية تحت البسملة بين قوسين مزخرفين — ما لم يكتبهما الزبون، وما دامت مشكولةً كنصّ القرآن (دعاءٌ عادي
     لا يُقوَّس). بلا آية يختفي المحراب كلّه: البسملة على البطاقة أعلاه */
  const verse = text(config.verse), verseEl = $("verse");
  if (verse && /[\u064B-\u0652]/.test(verse) && !/[\uFD3E\uFD3F]/.test(verse)) {
    const br = (c) => { const b = document.createElement("span"); b.className = "hr-br"; b.textContent = c; return b; };
    verseEl.append(br("\uFD3F"), document.createTextNode(` ${verse} `), br("\uFD3E"));
  } else verseEl.textContent = verse;
  showIf("ayah", Boolean(verse));
  const poem = $("invitationText"), invitation = text(config.invitationText);
  invitation.split(/\n\s*\n/).filter(Boolean).forEach((st) => {
    const p = document.createElement("p");
    st.split("\n").forEach((l, i) => { if (i) p.appendChild(document.createElement("br")); p.appendChild(document.createTextNode(l)); });
    poem.appendChild(p);
  });
  showIf("invitationText", Boolean(invitation));
  const sub = text(config.heroSub);
  set("heroSub", sub); showIf("heroSub", Boolean(sub));

  /* ───── البرنامج والتنويهات ───── */
  const program = (Array.isArray(config.program) ? config.program : [])
    .map((p) => ({ time: decode(p && p.time), title: decode(p && p.title) })).filter((p) => p.time || p.title);
  const list = $("programList");
  program.forEach((p, i) => {
    const li = document.createElement("li"), t = document.createElement("b"), s = document.createElement("span");
    s.textContent = p.time; t.textContent = p.title; li.append(s, t);
    li.style.setProperty("--i", i); list.appendChild(li);
  });
  showIf("program", program.length > 0);
  const notes = (Array.isArray(config.notes) ? config.notes : []).map(decode).filter(Boolean);
  const notesList = $("notesList");
  notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; notesList.appendChild(li); });
  /* الملاحظة البارزة تُحقن فوق #notesList (highlight.ts)، وتبقى ولو خلت التنويهات */
  const highlight = $("da3wa-note");
  showIf("notesList", notes.length > 0);
  showIf("notes", notes.length > 0 || Boolean(highlight));
  if (config.notesGold === true) $("notes").classList.add("hr-notes-gold");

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

  /* ───── أقسام المنصّة في أماكنها ─────
     تُحقن عند نهاية الصفحة بعد التفاصيل وتوقيع المنصّة آخرها؛ التأكيد والتقويم ينتقلان إلى مكانيهما */
  const rsvp = $("da3wa-rsvp"); if (rsvp) $("rsvpSlot").appendChild(rsvp);
  const cal = $("da3wa-cal");
  if (cal) {
    if (event) {
      $("saveDate").appendChild(cal); showIf("saveDate", true);
      const cap = cal.querySelector(".cal-cap");
      if (cap) cap.textContent = cap.textContent.replace(/^[^؀-ۿ]+/, "");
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

  /* ───── ملاءمة الكتابة داخل القوس ─────
     كل اسمٍ سطرٌ في عرض الإطار يصغر حتى ٦٠٪ إن طال، ثم تصغر الكتابة كلها معاً حتى ٧٠٪ إن طالت عن القوس
     (جملة طويلة أو قاعة بعنوانها) — ولا يخرج سطرٌ على نقش الإطار */
  const namesEl = $("names"), content = namesEl && namesEl.parentElement;
  function fit() {
    if (!namesEl) return;
    namesEl.style.removeProperty("--hr-fs"); content.style.removeProperty("--hr-k");
    let k = 1;
    for (let i = 0; i < 10 && content.scrollHeight > content.clientHeight + 1 && k > 0.7; i++) { k *= 0.96; content.style.setProperty("--hr-k", k.toFixed(3)); }
    const box = content.clientWidth, base = parseFloat(getComputedStyle(namesEl).fontSize) || 40;
    const widest = () => Math.max(...Array.from(namesEl.querySelectorAll(".hr-name")).filter((n) => !n.hidden).map((n) => n.scrollWidth), 0);
    let size = base;
    for (let i = 0; i < 30 && widest() > box + 1 && size > base * 0.6; i++) { size *= 0.95; namesEl.style.setProperty("--hr-fs", size.toFixed(2) + "px"); }
    /* البسملة سطرٌ واحد: تصغر وحدها إن ضاق عنها القوس */
    const kicker = $("heroKicker");
    if (kicker) {
      kicker.style.removeProperty("font-size");
      const kb = parseFloat(getComputedStyle(kicker).fontSize) || 20;
      for (let i = 0, fs = kb; i < 20 && kicker.scrollWidth > box + 1 && fs > kb * 0.7; i++) { fs *= 0.95; kicker.style.fontSize = fs.toFixed(2) + "px"; }
    }
  }
  fit();
  if (document.fonts) { document.fonts.ready.then(fit); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fit); }
  let rz = 0; window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(fit); }, { passive: true });

  /* ───── الظهور مع التمرير ───── */
  const reveal = Array.from(document.querySelectorAll("[data-reveal]"));
  function startReveal() {
    if ("IntersectionObserver" in window && !motion.matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
      reveal.forEach((el) => io.observe(el));
    } else reveal.forEach((el) => el.classList.add("in"));
  }

  /* ───── أشياء تنزل: بتلات ورد ولآلئ صغيرة (طلب كرار «اشياء تنزل جميلة») ─────
     تبدأ لحظة ينشقّ الحرير بنثرةٍ من فوق ثم تستمرّ هادئة: لكل قطعةٍ عمق، فالبعيدة صغيرة بطيئة باهتة والقريبة أكبر
     وأسرع. البتلة تدور وتنقلب على محورها وتتمايل، واللؤلؤة تهبط مستقيمةً تقريباً وتلمع. الحركة بالثانية لا بالإطار،
     وتتوقّف حين تُخفى الصفحة، ولا شيء مع «تقليل الحركة» */
  const fall = $("fall"), fx = fall && fall.getContext ? fall.getContext("2d") : null;
  const petalSheet = new Image(), PCELL = 128;
  const FALL = { petal: { rate: 1.15, max: 18 }, pearl: { rate: 0.45, max: 7 }, glint: { rate: 0.6, max: 9 } };
  const fdue = { petal: 0, pearl: 0, glint: 0 };
  let parts = [], fallRaf = 0, fallLast = 0, fw = 0, fh = 0, fdpr = 1, petalCells = null, pearl = null, glint = null, falling = false;
  const frand = (a, b) => a + Math.random() * (b - a);
  function sizeFall() {
    if (!fx) return;
    const r = fall.getBoundingClientRect();
    fdpr = Math.min(window.devicePixelRatio || 1, 2); fw = r.width; fh = r.height;
    fall.width = Math.round(fw * fdpr); fall.height = Math.round(fh * fdpr);
  }
  /* كل بتلةٍ لوحةٌ مستقلّة بثلاثة مقاسات مصغّرة مسبقاً: الرسم من اللوح كلّه يسحب لون الخانة المجاورة حين يصغر */
  function cutPetals() {
    if (petalCells || !petalSheet.complete || !petalSheet.naturalWidth) return petalCells;
    const n = Math.max(1, Math.round(petalSheet.naturalWidth / PCELL));
    petalCells = [];
    for (let i = 0; i < n; i++) {
      const sizes = [];
      for (let px = PCELL; px >= 32; px /= 2) {
        const c = document.createElement("canvas"); c.width = c.height = px;
        const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
        g.drawImage(sizes.length ? sizes[sizes.length - 1] : petalSheet, ...(sizes.length ? [0, 0, px * 2, px * 2] : [i * PCELL, 0, PCELL, PCELL]), 0, 0, px, px);
        sizes.push(c);
      }
      petalCells.push(sizes);
    }
    return petalCells;
  }
  /* لؤلؤةٌ مرسومة: جسمٌ عاجيّ بحافّةٍ دافئة تُرى على الورق الأبيض، ولمعةٌ بيضاء في أعلاها */
  function makePearl() {
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const g = c.getContext("2d"), body = g.createRadialGradient(12, 11, 1, 16, 16, 15);
    body.addColorStop(0, "#ffffff"); body.addColorStop(0.35, "#f7f1e6"); body.addColorStop(0.78, "#d6c08d"); body.addColorStop(1, "rgba(184, 164, 120,0)");
    g.fillStyle = body; g.beginPath(); g.arc(16, 16, 15, 0, Math.PI * 2); g.fill();
    return c;
  }
  /* بريقٌ ذهبي: نجمةٌ رباعية رفيعة بهالةٍ شمبانيا، تومض وهي تهبط */
  function makeGlint() {
    const c = document.createElement("canvas"); c.width = c.height = 48;
    const g = c.getContext("2d"), halo = g.createRadialGradient(24, 24, 0, 24, 24, 22);
    halo.addColorStop(0, "rgba(255, 240, 200,.9)"); halo.addColorStop(0.25, "rgba(232, 205, 140,.45)"); halo.addColorStop(1, "rgba(232, 205, 140,0)");
    g.fillStyle = halo; g.fillRect(0, 0, 48, 48);
    g.fillStyle = "#f2fff9";
    for (const [w, h] of [[2.2, 22], [22, 2.2]]) { g.beginPath(); g.moveTo(24, 24 - h); g.lineTo(24 + w, 24); g.lineTo(24, 24 + h); g.lineTo(24 - w, 24); g.closePath(); g.fill(); }
    return c;
  }
  function spawn(kind, y) {
    const d = Math.random();
    if (kind === "pearl") return { kind, d, x: frand(0, fw), y: y == null ? -12 : y, s: 4 + d * 5, v: 22 + d * 22, sw: frand(3, 8), ph: frand(0, 6.28), w: frand(0.5, 1.1), o: 0.6 + d * 0.4, tw: frand(0, 6.28), t: 0 };
    if (kind === "glint") return { kind, d, x: frand(0, fw), y: y == null ? -10 : y, s: 5 + d * 7, v: 12 + d * 16, sw: frand(6, 14), ph: frand(0, 6.28), w: frand(0.3, 0.7), o: 0.7 + d * 0.3, tw: frand(0, 6.28), tf: frand(2, 4), t: 0 };
    return {
      kind, d, x: frand(-10, fw + 10), y: y == null ? -40 : y, s: 16 + d * 22, v: 26 + d * 40,
      sw: frand(12, 30), ph: frand(0, 6.28), w: frand(0.5, 1.2), a: frand(0, 6.28), spin: frand(-1.4, 1.4),
      f: frand(0, 6.28), fs: frand(1.4, 3), o: 0.6 + d * 0.4, cell: Math.floor(Math.random() * 64), t: 0,
    };
  }
  const count = (k) => parts.reduce((n, p) => n + (p.kind === k), 0);
  function fallFrame(ts) {
    fallRaf = 0;
    if (!fx || document.hidden || motion.matches || !falling) { fallLast = 0; return; }
    const dt = fallLast ? Math.min((ts - fallLast) / 1000, 0.05) : 1 / 60;
    fallLast = ts;
    /* على البطاقة نثرٌ كامل، وتحتها أخفّ بالنصف كي لا تزاحم القراءة */
    const calm = window.scrollY > window.innerHeight * 0.8 ? 0.45 : 1;
    for (const k of ["petal", "pearl", "glint"]) {
      fdue[k] += dt * FALL[k].rate * calm;
      for (; fdue[k] >= 1; fdue[k]--) if (count(k) < FALL[k].max) parts.push(spawn(k));
    }
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalAlpha = 1;
    fx.clearRect(0, 0, fall.width, fall.height);
    const cells = cutPetals();
    parts = parts.filter((p) => {
      p.t += dt; p.y += p.v * dt;
      const x = p.x + Math.sin(p.ph + p.t * p.w) * p.sw;
      if (p.y > fh + 40) return false;
      const fade = Math.min(p.t / 0.8, 1);
      if (p.kind === "glint") {
        /* يومض: يكبر ويصغر ويخفت، ويدور قليلاً */
        const tw = Math.max(0, Math.sin(p.tw + p.t * p.tf)), k2 = p.s * (0.55 + 0.45 * tw);
        fx.globalAlpha = p.o * fade * (0.25 + 0.75 * tw);
        const r = p.t * 0.6, cr = Math.cos(r) * k2 / 24 * fdpr, sr = Math.sin(r) * k2 / 24 * fdpr;
        fx.setTransform(cr, sr, -sr, cr, x * fdpr, p.y * fdpr);
        fx.drawImage(glint, -24, -24);
        return true;
      }
      if (p.kind === "pearl") {
        const tw = 0.85 + 0.15 * Math.sin(p.tw + p.t * 3);
        fx.globalAlpha = p.o * fade * tw;
        fx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
        fx.drawImage(pearl, x - p.s, p.y - p.s, p.s * 2, p.s * 2);
        return true;
      }
      if (!cells) return true;
      p.a += p.spin * dt; p.f += p.fs * dt;
      const sizes = cells[p.cell % cells.length], px = p.s * fdpr;
      const src = sizes[px > 48 ? 0 : px > 24 ? 1 : 2], n = src.width, k = px / n;
      const ca = Math.cos(p.a), sa = Math.sin(p.a), cf = Math.cos(p.f);
      fx.globalAlpha = p.o * fade;
      fx.setTransform(ca * k, sa * k, -sa * k * cf, ca * k * cf, x * fdpr, p.y * fdpr);
      fx.drawImage(src, -n / 2, -n / 2);
      return true;
    });
    fallRaf = requestAnimationFrame(fallFrame);
  }
  function runFall() { if (!fallRaf && falling) fallRaf = requestAnimationFrame(fallFrame); }
  function startFall() {
    if (!fx || motion.matches || falling) return;
    petalSheet.src = "./assets/petals.webp";
    pearl = makePearl(); glint = makeGlint();
    sizeFall();
    /* نثرةٌ أولى لحظة ينشقّ الحرير: بتلاتٌ في الهواء من أعلى الشاشة إلى منتصفها */
    for (let i = 0; i < 14; i++) parts.push(spawn("petal", frand(-0.35, 0.45) * fh));
    for (let i = 0; i < 5; i++) parts.push(spawn("pearl", frand(-0.2, 0.5) * fh));
    for (let i = 0; i < 7; i++) parts.push(spawn("glint", frand(0, 0.8) * fh));
    falling = true; runFall();
    document.addEventListener("visibilitychange", runFall);
    window.addEventListener("resize", sizeFall, { passive: true });
  }

  /* ───── الستارة: مغلقةٌ حتى يصل الضيف إلى البرنامج، ثم تنفتح ويظهر البرنامج فقرةً فقرة (طلب كرار) ─────
     فيلمٌ قصير صامت يبدأ ملصقه بالستارتين مغلقتين وينتهي على صورة الخلفية المفتوحة نفسها. إن رفض المتصفّح
     تشغيله (وضع توفير الطاقة) أو تعثّر، ذاب الملصق عن الستارة المفتوحة وظهر البرنامج كما هو */
  const stage = $("program"), curtain = $("curtain");
  /* الفيلم وملصقه يُجلبان حين يقترب الضيف من القسم، لا مع الظرف */
  function armCurtain() {
    if (!curtain || curtain.getAttribute("src")) return;
    curtain.poster = curtain.dataset.poster; curtain.src = curtain.dataset.src; curtain.preload = "auto";
  }
  function openCurtain() {
    if (!stage || stage.classList.contains("is-open")) return;
    armCurtain();
    stage.classList.add("is-open");
    if (!curtain || motion.matches) { stage.classList.add("no-film"); return; }
    const fail = () => stage.classList.add("no-film");
    curtain.addEventListener("error", fail, { once: true });
    let p;
    try { p = curtain.play(); } catch { fail(); return; }
    if (p && p.catch) p.catch(fail);
  }
  function startCurtain() {
    if (!stage || stage.hidden) return;
    if (motion.matches || !("IntersectionObserver" in window)) { openCurtain(); return; }
    /* ثلث القسم ظاهرٌ على الأقلّ: تنفتح أمام الضيف لا قبل وصوله */
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); openCurtain(); } }, { threshold: 0.35 });
    io.observe(stage);
  }

  /* ───── الخفّة (كرار «ثقيل») ─────
     الظرف وحده أولاً: الفيلم يُعلن بياناته فقط حتى يكتمل تحميل الصفحة (الظرف والبطاقة)، ثم يُجلب كلّه قبل لمسة الختم.
     وصورتا الصدف والمسرح وفيلم الستارة تُجلب حين يقترب الضيف منها بشاشة */
  window.addEventListener("load", () => { if (film && !opened) film.preload = "auto"; }, { once: true });
  const near = Array.from(document.querySelectorAll(".hr-nacre, .hr-theater"));
  const arrive = (el) => { el.classList.add("is-near"); if (el === stage) armCurtain(); };
  if ("IntersectionObserver" in window) {
    const nio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { nio.unobserve(e.target); arrive(e.target); } }), { rootMargin: "100% 0px" });
    near.forEach((el) => nio.observe(el));
  } else near.forEach(arrive);

  /* شريطا «اطلبيه هسة» و«جرّب» يُحقنان أسفل الشاشة على الديمو والتجربة، فيغطّيان التلميح: يرتفع فوقهما */
  const barHeight = () => {
    const bar = $("da3wa-democta") || $("da3wa-trybar");
    return bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
  };
  const liftBar = () => document.documentElement.style.setProperty("--bar", `${barHeight()}px`);
  document.addEventListener("DOMContentLoaded", liftBar);
  window.addEventListener("load", liftBar);
  window.addEventListener("resize", liftBar, { passive: true });
  document.addEventListener("click", () => setTimeout(liftBar, 60), true);

  const hint = $("scrollHint");
  function startHint() {
    if (!hint) return;
    hint.addEventListener("click", () => window.scrollTo({ top: window.innerHeight * 0.86, behavior: "smooth" }));
  }

  /* ───── الظرف: لمسة الختم تفتحه ─────
     اللمسة نفسها تشغّل الفيلم (الظرف يُفتح ← حريرٌ بفيونكة ← ينسحب الحرير عن البطاقة) والأغنية معاً، ثم تذوب
     البوابة عن البطاقة نفسها — آخر إطارٍ من الفيلم هو صورة الواجهة. إن تعثّر الفيديو لا يبقى الضيف أمام ظرفٍ مغلق. */
  let opened = false, landed = false;
  function land() {
    if (landed) return; landed = true;
    gate.classList.add("is-opening");
    requestAnimationFrame(() => body.classList.add("is-landed"));
    startReveal(); startHint(); startCurtain(); startFall();
    setTimeout(() => {
      gate.hidden = true;
      body.classList.remove("hr-locked");
      fit();
    }, 650);
  }
  function open() {
    if (opened) return; opened = true;
    window.scrollTo(0, 0);
    gate.classList.add("is-opening", "is-tapped");
    gate.removeAttribute("role"); gate.setAttribute("aria-hidden", "true");
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch { /* غير مدعوم */ } }
    if (motion.matches || !film) { land(); return; }
    /* الحارسان: فيديو لم يبدأ خلال ٧ ثوانٍ (شبكة بطيئة: يبقى الظرف ظاهراً حتى يجهز)، أو بدأ ولم يكتمل */
    const stall = setTimeout(land, 7000);
    const started = () => { clearTimeout(stall); setTimeout(land, 14000); };
    if (!film.paused && film.currentTime > 0) started();
    else film.addEventListener("playing", started, { once: true });
    film.addEventListener("ended", land, { once: true });
    film.addEventListener("error", land, { once: true });
    /* قبل آخر إطار بلحظة كي لا يقف الذوبان على صورة ساكنة */
    film.addEventListener("timeupdate", () => { if (film.duration && film.currentTime >= film.duration - 0.2) land(); });
    let playing;
    try { playing = film.play(); } catch { land(); return; }
    if (playing && playing.catch) playing.catch(land);
  }
  if (gate) {
    /* صورة الواجهة تُفكّ خلف الظرف مسبقاً: سفاري يفكّها أول ما تظهر، فيتجمّد الذوبان لحظة الهبوط */
    const heroImg = $("heroImg");
    if (heroImg.decode) heroImg.decode().catch(() => {});
    gate.addEventListener("click", open);
    gate.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    /* لقطات المعرض ومعاينة المحرّر تتخطّى الظرف */
    if (/[?&]autoopen=1/.test(location.search)) { opened = true; setTimeout(land, 300); }
  } else { body.classList.add("is-landed"); body.classList.remove("hr-locked"); startReveal(); startHint(); startCurtain(); startFall(); }
  window.harir = { open, land, openCurtain };
})();
