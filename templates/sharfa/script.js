/* الأغنية تُسلَّم بالدقّة الثالثة نفسها لا بأول لمسة — يقرؤه مشغّل المنصّة، فيُضبط قبل أن يُحقن */
window.__da3waMusicManualStart = true;

(function () {
  "use strict";
  /* «شرفة الياسمين» يقرأ محرّر الزبون كاملاً: الأسماء، الأهل، الدعاء، نصّ الدعوة، الموعد، القاعة،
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
  /* ما سوى ذلك (مِلكة، مشية) يبدّله المنصّة في الصفحة نفسها بتبديلات نوع الحفل، فلا يُكتب فوقه */
  const KIND = { wedding: "حفل زفاف", engagement: "حفل خطوبة", henna: "ليلة الحنّة", nikah: "عقد قِران" };
  const kind = config.eventKind ? KIND[config.eventKind === "henna" || config.eventKind === "nikah" ? config.eventKind : ""] : KIND[config.occasion === "engagement" ? "engagement" : "wedding"];
  if (kind) set("kicker", kind);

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
  /* لوحة التاريخ عربية الأرقام والأشهر؛ الدعوة بلغة أخرى تعرض نصّ الموعد كما كتبه الزبون */
  const arabicPage = !/^(en|ku)/i.test(document.documentElement.lang);
  if (!arabicPage) {
    showIf("whenDate", false); showIf("whenText", Boolean(dateText)); set("whenText", dateText); set("heroDate", dateText); showIf("heroDate", Boolean(dateText));
  } else if (event) {
    const d = event.date, month = monthWords || MONTHS[d.getMonth()];
    set("heroDate", `${arabic(d.getDate())} ${month} ${arabic(d.getFullYear())}`);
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
     رفعُ صورة يحلّ محلّ صورة القالب، ووهج الفانوس يخصّ صورتيه هو */
  const images = config.images || {};
  const heroImg = $("heroImg");
  /* الصورة الأولى افتراضية، والثانية من خيار «صورة الواجهة» في المحرّر (بِشت بدل بدلة). وما يرفعه الزبون
     يغلبهما؛ ولو فشل رابطه تعود صورة القالب فلا تفرغ الواجهة */
  const ownHero = `./assets/${config.heroVariant === "2" ? "hero-2" : "hero"}.webp`;
  const uploaded = images.background || images.hero;
  if (uploaded) {
    heroImg.removeAttribute("width"); heroImg.removeAttribute("height");
    heroImg.parentNode.classList.add("is-uploaded");
    heroImg.addEventListener("error", () => { heroImg.parentNode.classList.remove("is-uploaded"); heroImg.src = ownHero; }, { once: true });
  }
  heroImg.src = uploaded || ownHero;
  if (images.venue) { $("venueImg").src = images.venue; showIf("venueImg", true); }

  /* ───── المكان ───── */
  const venue = text(config.venueName), addr = text(config.venueAddr);
  /* الخريطة وزرّها: رابط الزبونة أولاً. رابط البذرة بحثٌ عامّ عن بغداد لا يدلّ الضيف على شيء، فما دام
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
  showIf("whereLotus", !$("where").hidden && !$("when").hidden);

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
  const closing = text(config.closingNote);
  set("closingNote", closing); showIf("closingNote", Boolean(closing));
  /* بذرة المحرّر «عائلة ...  &  عائلة ...» لا تظهر للضيف قبل أن تُملأ */
  const fam = /\.{3}/.test(String(config.closingFamilies)) ? "" : text(config.closingFamilies);
  set("closingFamilies", fam); showIf("closingFamilies", Boolean(fam));
  const tag = line(config.hashtag).replace(/^#*/, "");
  set("hashtag", tag ? `#${tag}` : ""); showIf("hashtag", Boolean(tag));

  /* ───── أقسام المنصّة في أماكنها ─────
     تُحقن كلها عند نهاية الصفحة، فتنزل تحت قسم الختام: تُرفع فوقه، ويبقى توقيع المنصّة آخر شيء */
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
  const end = $("closing");
  Array.from(end.parentNode.children).slice(Array.from(end.parentNode.children).indexOf(end) + 1).forEach((el) => {
    if (el.id !== "da3wa-credit") end.before(el);
  });

  /* ───── العدّاد ───── */
  let cdTimer = 0;
  function tick() {
    const left = event ? event.date.getTime() - Date.now() : 0;
    showIf("countdown", left > 0);
    if (left <= 0) { clearInterval(cdTimer); cdTimer = 0; return; }
    const s = Math.floor(left / 1000);
    const digits = arabicPage ? arabic : String;
    set("cdDays", digits(pad(Math.floor(s / 86400)))); set("cdHours", digits(pad(Math.floor(s / 3600) % 24)));
    set("cdMinutes", digits(pad(Math.floor(s / 60) % 60))); set("cdSeconds", digits(pad(s % 60)));
  }
  function startCountdown() { clearInterval(cdTimer); tick(); if (event && event.date.getTime() > Date.now() && !document.hidden) cdTimer = setInterval(tick, 1000); }
  startCountdown();
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearInterval(cdTimer); cdTimer = 0; } else startCountdown(); });

  /* ───── ملاءمة الأسماء على الكنار: سطرٌ واحد يصغر حتى ٧٢٪، وما لا يسعه يصير سطرين ─────
     يُعاد القياس حين يصل الخطّ — القياس بالخطّ البديل يخدع (النستعليق أعرض من بديله) */
  const namesEl = $("names");
  function fit() {
    if (!namesEl) return;
    namesEl.classList.remove("is-wrap"); namesEl.style.removeProperty("--jt-fs");
    const box = namesEl.clientWidth, base = parseFloat(getComputedStyle(namesEl).fontSize) || 40;
    let size = base;
    for (let i = 0; i < 30 && namesEl.scrollWidth > box + 1 && size > base * 0.72; i++) { size *= 0.96; namesEl.style.setProperty("--jt-fs", size.toFixed(2) + "px"); }
    if (namesEl.scrollWidth > box + 1) { namesEl.classList.add("is-wrap"); namesEl.style.setProperty("--jt-fs", (base * 0.8).toFixed(2) + "px"); }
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

  /* ───── بتلات ياسمين تسقط على الصورة ─────
     تتوقّف حين تخرج الصورة من الشاشة أو تُخفى الصفحة */
  const canvas = $("petals"), ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  let falling = false, petalsRaf = 0, cw = 0, ch = 0, petals = [];
  function sizeCanvas() {
    if (!ctx) return;
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = r.width; ch = r.height;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const petal = (y) => ({ x: Math.random() * cw, y: y == null ? -14 : y, r: 3 + Math.random() * 3, a: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.024, v: 0.26 + Math.random() * 0.36, sway: 0.5 + Math.random() * 0.9, t: Math.random() * 6.28, o: 0.6 + Math.random() * 0.36 });
  function drawPetal(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.o;
    ctx.beginPath(); ctx.moveTo(0, -p.r);
    ctx.bezierCurveTo(p.r * 0.72, -p.r * 0.55, p.r * 0.62, p.r * 0.5, 0, p.r);
    ctx.bezierCurveTo(-p.r * 0.62, p.r * 0.5, -p.r * 0.72, -p.r * 0.55, 0, -p.r);
    ctx.fillStyle = "#fff9ec"; ctx.shadowColor = "rgba(74, 60, 30,.34)"; ctx.shadowBlur = 3; ctx.fill(); ctx.restore();
  }
  function frame() {
    petalsRaf = 0;
    if (!ctx || document.hidden || motion.matches || !falling) return;
    ctx.clearRect(0, 0, cw, ch);
    petals.forEach((p) => {
      p.t += 0.012; p.y += p.v; p.x += Math.sin(p.t) * p.sway * 0.4; p.a += p.spin;
      if (p.y > ch + 14) Object.assign(p, petal());
      drawPetal(p);
    });
    petalsRaf = requestAnimationFrame(frame);
  }
  function run() { if (!petalsRaf && falling) petalsRaf = requestAnimationFrame(frame); }
  function startPetals() {
    if (!ctx || motion.matches) return;
    sizeCanvas();
    petals = Array.from({ length: 15 }, () => petal(Math.random() * ch));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((e) => { falling = e[0].isIntersecting; run(); }).observe(canvas);
    } else { falling = true; run(); }
    document.addEventListener("visibilitychange", run);
    window.addEventListener("resize", sizeCanvas, { passive: true });
  }

  /* ───── تلميح النزول: يظهر بعد استقرار الواجهة، ويختفي مع أول تمرير ───── */
  const hint = $("scrollHint");
  function startHint() {
    if (!hint) return;
    const hide = () => { if (window.scrollY > 30) { hint.classList.add("is-gone"); window.removeEventListener("scroll", hide); } };
    /* شريطا «اطلبيه هسة» و«جرّب» يُحقنان أسفل الشاشة ويغطّيان التلميح: يرتفع فوقهما */
    const lift = () => {
      const bar = $("da3wa-democta") || $("da3wa-trybar");
      hint.style.setProperty("--bar", `${bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0}px`);
    };
    window.addEventListener("resize", lift, { passive: true });
    setTimeout(() => { if (window.scrollY <= 30) { lift(); hint.hidden = false; } }, 2600);
    window.addEventListener("scroll", hide, { passive: true });
    hint.addEventListener("click", () => { hint.classList.add("is-gone"); window.scrollTo({ top: window.innerHeight * 0.82, behavior: "smooth" }); });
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
     كل دقّة صوتٌ وأثرٌ ونقطة، والثالثة تشغّل الفيديو والأغنية بلمستها نفسها (سفاري يرفض فكّ كتم يوتيوب
     بلا لمسة حيّة)، والعدسة تعبر فتحة الباب إلى النور ثم تذوب عن الواجهة. إن تعثّر الفيديو لا يبقى الضيف
     أمام باب مغلق: النور يكمل وحده. */
  let opened = false, landed = false, knocks = 0;
  const dots = Array.from(document.querySelectorAll(".jt-dots i"));
  function land() {
    if (landed) return; landed = true;
    gate.classList.add("is-playing");
    requestAnimationFrame(() => body.classList.add("is-landed"));
    startReveal(); startPetals(); startHint();
    setTimeout(() => {
      gate.hidden = true;
      body.classList.remove("jt-locked");
      sizeCanvas(); fit();
    }, 1550);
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
      setTimeout(land, 8000);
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
    ring.className = "jt-ring";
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
    gate.addEventListener("click", knock);
    gate.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); knock(e); } });
    /* لقطات المعرض ومعاينة المحرّر تتخطّى الباب */
    if (/[?&]autoopen=1/.test(location.search)) { opened = true; setTimeout(land, 300); }
  } else { body.classList.add("is-landed"); body.classList.remove("jt-locked"); startReveal(); startPetals(); startHint(); }
  window.sharfa = { knock, open, land };
})();
