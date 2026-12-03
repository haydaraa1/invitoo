/* ============================================================
   قالب «ثريّا» (thurayya)
   دخولية: لمسة واحدة → العروس تدفع الباب → ينفتح على قاعة الثريّات
   الصوت: صرير الباب لحظة انفتاحه فعلاً، والأغنية بعده بثانية ونصف
   ============================================================ */

/* لا تربط المنصّة الأغنية بأول لمسة — القالب يسلّمها بنفسه بعد صوت الباب.
   يجب أن يسبق حقن مشغّل المنصّة، ولذلك هو أول سطر بالملف. */
window.__da3waMusicManualStart = true;

const WEDDING_CONFIG = (typeof window !== "undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  groom: "محمد", bride: "زينب",
  date: "2026-11-20T19:00:00",
  dateText: "يوم الجمعة، ٢٠ تشرين الثاني ٢٠٢٦",
  timeText: "الساعة السابعة مساءً",
  heroSub: "أُضيئت الثريّات… وبقي مكانُكم",
  verse: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
  invitationText: "بقلوبٍ يغمرها الفرح، ندعوكم لمشاركتنا ليلةَ عمرنا. حضوركم هو الضوءُ الذي تكتمل به فرحتنا.",
  groomParents: "نجل السيّد كريم عبد الله و السيّدة هدى",
  brideParents: "كريمة السيّد سامي حسن و السيّدة رنا",
  venueName: "قاعة بابل الكبرى", venueAddr: "بغداد — المنصور",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Babylon+Hotel+Baghdad",
  program: [
    { time: "٧:٠٠ مساءً", title: "استقبال الضيوف" },
    { time: "٧:٣٠ مساءً", title: "دخول العروسين" },
    { time: "٩:٠٠ مساءً", title: "العشاء" },
    { time: "١٠:٠٠ مساءً", title: "السهرة" },
  ],
  notes: ["يُرجى الحضور قبل الموعد بنصف ساعة", "الدعوة تشمل حاملها والعائلة الكريمة"],
  closingNote: "حضوركم يُتمّ فرحتنا",
  hashtag: "#محمد_وزينب",
  contactLabel: "للتواصل والتأكيد", contactName: "أبو محمد", contactPhone: "+9647700000000",
  heroVariant: "1",
  closingFamilies: "عائلة عبد الله  &  عائلة حسن",
  images: {},
};

function setText(id, v) { const el = document.getElementById(id); if (el && v != null) el.textContent = toLatinDigits(v); }
/* أرقام لاتينية بهذا القالب — طلب كرار.
   المنصّة تكتب نصّ التاريخ والوقت بأرقام عربية-هندية دائماً (genArabicDateTime
   بـardate.ts)، وهي مشتركة بين كل القوالب. فالتحويل يقع **عند العرض هنا**
   لا بالمنصّة: يخصّ ثريّا وحده ولا يمسّ دعوةً قائمة بقالبٍ آخر. */
function toLatinDigits(s) {
  return String(s).replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (d) => {
    const c = d.charCodeAt(0);
    return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
  });
}
function pad(n) { return String(n).padStart(2, "0"); }

function fillContent() {
  const c = WEDDING_CONFIG;
  const names = c.groom && c.bride ? `${c.groom} & ${c.bride}` : "";
  setText("coverNames", names);
  setText("heroGroom", c.groom); setText("heroBride", c.bride);
  setText("heroInvite", c.heroSub); setText("heroDate", c.dateText);
  setText("verseText", c.verse); setText("invitationText", c.invitationText);
  setText("groomParents", c.groomParents); setText("brideParents", c.brideParents);
  setText("venueName", c.venueName); setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote); setText("closingFamilies", c.closingFamilies); setText("closingHashtag", c.hashtag);
  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl; else if (mapBtn) mapBtn.style.display = "none";
  buildTimeline(c.program); buildNotes(c.notes); buildContact(c);
  if (c.groom && c.bride) document.title = `دعوة زفاف ${c.groom} & ${c.bride}`;
}

function buildTimeline(items) {
  const box = document.getElementById("timeline"); if (!box) return;
  const sec = box.closest(".program");
  if (!Array.isArray(items) || !items.length) { if (sec) sec.style.display = "none"; return; }
  box.innerHTML = "";
  const line = document.createElement("span"); line.className = "sched__line"; box.appendChild(line);
  items.forEach((it) => {
    const row = document.createElement("div"); row.className = "sched__row";
    const t = document.createElement("span"); t.className = "sched__time"; t.textContent = toLatinDigits(it.time || "");
    const d = document.createElement("span"); d.className = "sched__dot";
    const e = document.createElement("span"); e.className = "sched__event"; e.textContent = toLatinDigits(it.title || "");
    row.append(t, d, e); box.appendChild(row);
  });
}

function buildNotes(items) {
  const ul = document.getElementById("notesList"); if (!ul || !Array.isArray(items)) return; ul.innerHTML = "";
  items.forEach((txt) => {
    const li = document.createElement("li"); li.className = "notes__item";
    li.innerHTML = `<span class="notes__mark" aria-hidden="true"></span><span></span>`;
    li.querySelector("span:last-child").textContent = toLatinDigits(txt); ul.appendChild(li);
  });
  /* قسم بلا تنويهات لا يُترك بعنوانه — والملاحظة البارزة المحقونة تُنقل خارجه قبل إخفائه */
  if (!items.length) {
    const sec = ul.closest(".sec");
    if (sec) {
      const note = sec.querySelector("#da3wa-note");
      if (note && sec.parentNode) sec.parentNode.insertBefore(note, sec);
      sec.style.display = "none";
    }
  }
}

function buildContact(c) {
  const link = document.getElementById("contactLink"); const label = document.querySelector(".contact__label");
  if (label && c.contactLabel) label.textContent = c.contactLabel; if (!link) return;
  /* التحويل قبل التجريد: رقمٌ مكتوب بأرقام عربية-هندية كان يُجرَّد كلّه فيصير الرابط فارغاً */
  const wa = toLatinDigits(c.contactPhone || "").replace(/[^0-9]/g, "");
  if (wa) {
    link.href = `https://wa.me/${wa}`; link.target = "_blank"; link.rel = "noopener";
    link.innerHTML = `<span aria-hidden="true">&#9742;</span> `;
    link.appendChild(document.createTextNode(c.contactName ? c.contactName : toLatinDigits(c.contactPhone)));
  } else { const box = document.getElementById("contactBox"); if (box) box.style.display = "none"; }
}

/* صورتان للقاعة يختار الزبون بينهما من المحرر: "1" العريس بالبِشت،
   "2" العريس بالبدلة. الافتراضية مكتوبة بـCSS فلا نلمس شيئاً عندها —
   وإلا ومض الحجرُ الأول ثم بُدّل. */
const HERO_VARIANTS = { "1": "hero.jpg", "2": "hero-2.jpg" };
function applyHeroVariant() {
  const v = String(WEDDING_CONFIG.heroVariant || "1");
  if (v === "1") return;
  const file = HERO_VARIANTS[v];
  if (!file) return;
  const el = document.querySelector(".stage__photo");
  if (el) el.style.backgroundImage = 'url("./assets/' + file + '")';
  const pre = document.querySelector('link[rel="preload"][as="image"][href*="hero"]');
  if (pre) pre.href = "./assets/" + file;
}

/* اليافطة المعلّقة — طلبٌ يخصّ دعوةً بعينها، فهي مطفأة ما لم يُرفع العلم
   بمحتوى الدعوة. لا خانة لها بالمحرر عمداً. */
function applyPlaque() {
  if (!WEDDING_CONFIG.coverPlaque) return;
  const el = document.getElementById("coverPlaque");
  if (el) el.hidden = false;
}

function loadImages() {
  const imgs = WEDDING_CONFIG.images || {};
  /* صورة الواجهة التي يرفعها الزبون — خانة «صورة الخلفية» بالمحرر، وقصّها ٩:١٦
     هو شكل الواجهة نفسه. تحلّ محل صورة القالب (وتغلب خيار البِشت/البدلة لأنها
     تُطبَّق بعده). تُركَّب بعد تحميلها بنجاح فقط، فلا تُفرَّغ الواجهة إن فشل الرابط. */
  if (imgs.background) {
    const p = new Image();
    p.onload = () => {
      const el = document.querySelector(".stage__photo");
      if (!el) return;
      el.style.backgroundImage = `url("${imgs.background}")`;
      el.classList.add("is-custom");
    };
    p.src = imgs.background;
  }
  if (imgs.venue) {
    const img = new Image();
    img.onload = () => {
      const vp = document.getElementById("venuePhoto"); const venue = document.querySelector(".venue");
      if (vp) vp.style.backgroundImage = `url("${imgs.venue}")`;
      if (venue) venue.classList.add("has-photo");
    };
    img.src = imgs.venue;
  }
}

/* عدّاد */
function setupCountdown() {
  const target = new Date(WEDDING_CONFIG.date).getTime(); if (isNaN(target)) return;
  const cd = document.getElementById("countdown"), arrived = document.getElementById("cdArrived");
  const els = { d: document.getElementById("cdDays"), h: document.getElementById("cdHours"), m: document.getElementById("cdMins"), s: document.getElementById("cdSecs") };
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) { if (cd) cd.style.display = "none"; if (arrived) arrived.hidden = false; clearInterval(t); return; }
    els.d.textContent = pad(Math.floor(diff / 86400000)); els.h.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    els.m.textContent = pad(Math.floor((diff % 3600000) / 60000)); els.s.textContent = pad(Math.floor((diff % 60000) / 1000));
  }
  const t = setInterval(tick, 1000); tick();
}

/* ظهور */
function setupReveal() {
  const items = document.querySelectorAll(".creveal");
  if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-visible")); return; }
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach((el) => obs.observe(el));
}

/* خيوط الأنوار المتساقطة + ذرّات الضوء الطافية */
function startFx() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const st = document.getElementById("strands");
  if (st && !st.dataset.on) {
    st.dataset.on = "1";
    /* الخيوط تتكثّف عند الحافّتين وتخفّ نحو الوسط — كما بالصورة */
    const cols = [3, 7, 11, 15, 85, 89, 93, 97];
    cols.forEach((left, i) => {
      const s = document.createElement("span"); s.className = "strand";
      s.style.left = left + "%";
      /* بالبكسل لا بالنسبة: النسبة تُحسب من ارتفاع القاعة كلّها فتمتدّ الخيوط
         عبر الصفحة كأسلاك. هنا تتدلّى من السقف بضع مئات ثم تتلاشى. */
      s.style.height = (210 + ((i * 83) % 260)) + "px";
      /* ⚠️ متغيّران لا animation-duration: الاختصار يحمل حركتين، فكتابةُ
         مدّةٍ واحدة كانت تسحق تأرجح ٧٫٥ث إلى مدّة التوهّج. */
      s.style.setProperty("--glowDur", (3.4 + (i % 4) * 0.6).toFixed(1) + "s");
      s.style.setProperty("--glowDelay", (i * 0.47).toFixed(2) + "s");
      s.style.setProperty("--swayDur", (6.8 + (i % 3) * 0.9).toFixed(1) + "s");
      s.style.setProperty("--swayDelay", (i * 0.31).toFixed(2) + "s");
      st.appendChild(s);
    });
  }
  addSparkles(document.getElementById("dust"), 22, true);
}

/* أسماء الغلاف كبيرة عمداً، وأسماء الزبائن تطول («عبد الرحمن & فاطمة الزهراء»)
   فتفيض على الشاشة. نُصغّرها تدريجياً حتى تتّسع بدل أن تُقصّ أو تلتفّ. */
function fitCoverNames() {
  const el = document.getElementById("coverNames");
  if (!el || !el.textContent.trim()) return;
  const room = () => el.parentElement.clientWidth - 24;
  el.style.fontSize = ""; el.style.whiteSpace = "";
  let size = parseFloat(getComputedStyle(el).fontSize);
  let guard = 0;
  while (el.scrollWidth > room() && size > 21 && guard++ < 40) {
    size -= 1.5;
    el.style.fontSize = size + "px";
  }
  /* اسمٌ أطول من أن يتّسع حتى بالحدّ الأدنى — نسمح له بالالتفاف بدل القصّ */
  if (el.scrollWidth > room()) el.style.whiteSpace = "normal";
}

/* ✦ نقاط لمعان: تتكثّف عند الحافّتين وتخفّ نحو الوسط كي لا تزاحم النص.
   `hero` يعني داخل الدعوة — نقاط أكثر وموزّعة على كامل الارتفاع. */
function addSparkles(box, count, hero) {
  if (!box || box.dataset.on) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.dataset.on = "1";
  const cols = hero ? [5, 18, 31, 63, 77, 90, 97] : [8, 22, 79, 94];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("i");
    const col = cols[i % cols.length];
    s.style.left = Math.max(1, Math.min(99, col + (Math.random() * 8 - 4))) + "%";
    s.style.top = (4 + Math.random() * (hero ? 88 : 66)) + "%";
    s.style.setProperty("--spark-size", (1.4 + Math.random() * 2.4).toFixed(1) + "px");
    s.style.setProperty("--spark-duration", (2.4 + Math.random() * 3.4).toFixed(1) + "s");
    s.style.setProperty("--spark-delay", (Math.random() * 4).toFixed(1) + "s");
    box.appendChild(s);
  }
}

/* المنصّة تحقن التقويم وتأكيد الحضور وذيل «دعوة» بعد `</article>` وقبل
   `</main>`، فأرضية القاعة المكتوبة داخل القالب تقع فوقها كلّها.
   ننقلها لآخر `main` **ونُدخل الذيل داخلها** — فتصير بطاقة «صُنع من خلال
   دعوة» واقفةً على الرخام لا على لونٍ مسطّح بعده. */
function floorLast() {
  const floor = document.querySelector(".hall__floor");
  const main = document.getElementById("invite");
  if (!floor || !main) return;
  if (main.lastElementChild !== floor) main.appendChild(floor);
  const credit = main.querySelector("#da3wa-credit");
  if (credit && credit.parentNode !== floor) floor.appendChild(credit);
}

/* ==================== صوت المدخل ====================
   تسجيل واحد قصير: الباب ينفتح. يُفكّ ترميزه بالتحميل فيصل بلا تأخير،
   وتوليف الخشب يبقى شبكة أمان لأي متصفح يرفض فكّ الترميز. */
let audioCtx = null;
const SFX = { door: null };

function makeCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (_) { return null; }
    /* نعرض القناة للمنصّة: لمسة الدخول تفتحها، فتعزف عليها أغنيةُ الملف
       بتوقيتنا الحرّ (+١٫٥ث) على آيفون بلا حاجة للمسة جديدة. */
    window.__da3waAudioCtx = audioCtx;
    /* آيفون يكتم Web Audio بزرّ الصامت الجانبي؛ إعلان الجلسة «playback»
       يخبره أن هذا تشغيل وسائط لا تنبيهاً. iOS 16.4+، محروس بفحص. */
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) { /* غير مدعوم */ }
  }
  return audioCtx;
}

/* التوليف يطلب فتح القناة ثم يجدول الصوت باللحظة نفسها — و`resume` غير فوري،
   فالصوت يُجدوَل على قناة مقفلة ويضيع. ننتظر الفتح ثم نصدر. */
function whenLive(fn) {
  const c = makeCtx(); if (!c) return;
  if (c.state === "running") { fn(); return; }
  try { const p = c.resume(); if (p && p.then) p.then(fn, () => {}); else fn(); }
  catch (_) { fn(); }
}

function liveCtx() {
  const c = makeCtx();
  if (c && c.state === "suspended") { try { c.resume(); } catch (_) {} }
  return c;
}

function loadSfx() {
  const c = makeCtx();
  if (!c || !window.fetch) return;
  fetch("./assets/door-open.m4a")
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
    .then((b) => new Promise((res, rej) => {
      /* سفاري ما زال يحتاج صيغة الاستدعاء بدوال، والمحرّكات الأحدث ترجع وعداً */
      const p = c.decodeAudioData(b, res, rej);
      if (p && p.then) p.then(res, rej);
    }))
    .then((buf) => { SFX.door = buf; })
    .catch(() => {});
}

/* ⚠️ `resume()` غير متزامن على آيفون. السياق يُنشأ قبل اللمسة (ليُفكّ الترميز)
   فيبقى معلّقاً، وإطلاقُ العيّنة فوراً بعده كان يضيع أحياناً. */
function playSfx(key, gain) {
  const c = makeCtx(); const buf = SFX[key];
  if (!c || !buf) return false;
  const fire = () => {
    try {
      const src = c.createBufferSource(); src.buffer = buf;
      const g = c.createGain(); g.gain.value = gain == null ? 1 : gain;
      src.connect(g).connect(c.destination); src.start();
    } catch (_) { /* العيّنة زينة */ }
  };
  if (c.state === "running") { fire(); return true; }
  try { const p = c.resume(); if (p && p.then) p.then(fire, () => {}); else fire(); }
  catch (_) { return false; }
  return true;
}

/* الباب ينفتح — التسجيل أولاً والتوليف شبكة أمان.
   ٠٫٧ لا ١: ذروة التسجيل المفكوك ١٫٣٧٦، فبكسبٍ ١ يتجاوز الحدّ ويتشوّه. */
function doorOpeningSound() {
  if (playSfx("door", 0.7)) return;
  whenLive(synthDoorOpening);
}

/* صرير خشب ومزلاج — يحلّ محلّ التسجيل حيثما تعذّر فكّ ترميزه */
function synthDoorOpening() {
  try {
    const c = liveCtx(); if (!c) return;
    const t = c.currentTime;

    /* انفلات المزلاج */
    const latch = c.createOscillator(); const latchGain = c.createGain();
    latch.type = "triangle";
    latch.frequency.setValueAtTime(112, t); latch.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    latchGain.gain.setValueAtTime(0.34, t); latchGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    latch.connect(latchGain).connect(c.destination); latch.start(t); latch.stop(t + 0.26);

    /* أنين الخشب البطيء */
    const creak = c.createOscillator(); const wobble = c.createOscillator();
    const wobbleDepth = c.createGain(); const creakFilter = c.createBiquadFilter(); const creakGain = c.createGain();
    creak.type = "sawtooth";
    creak.frequency.setValueAtTime(83, t + 0.08); creak.frequency.exponentialRampToValueAtTime(43, t + 3.3);
    wobble.type = "sine"; wobble.frequency.value = 3.7; wobbleDepth.gain.value = 13;
    wobble.connect(wobbleDepth).connect(creak.frequency);
    creakFilter.type = "lowpass";
    creakFilter.frequency.setValueAtTime(520, t); creakFilter.frequency.exponentialRampToValueAtTime(190, t + 3.3);
    creakFilter.Q.value = 2.2;
    creakGain.gain.setValueAtTime(0.001, t); creakGain.gain.linearRampToValueAtTime(0.13, t + 0.28);
    creakGain.gain.setValueAtTime(0.13, t + 2.35); creakGain.gain.exponentialRampToValueAtTime(0.001, t + 3.45);
    creak.connect(creakFilter).connect(creakGain).connect(c.destination);
    wobble.start(t + 0.08); creak.start(t + 0.08); wobble.stop(t + 3.5); creak.stop(t + 3.5);
  } catch (_) { /* الصوت زينة */ }
}

/* ==================== الموسيقى ====================
   `__da3waMusicManualStart` بأعلى الملف يعطّل ربط المنصّة الافتراضي بأول لمسة،
   والقالب يسلّمها بعد صوت الباب بثانية ونصف تماماً. */
let musicSent = false;
function startMusic() {
  if (musicSent) return; musicSent = true;
  try { if (typeof window.__da3waMusicGo === "function") window.__da3waMusicGo(); } catch (_) {}
}

/* ⚠️ التهيئة الصامتة — بلا هذا لا تعمل الأغنية على آيفون إطلاقاً.
   المشغّل يفكّ الكتم بلا لمسة جديدة **فقط** إن كان قد شُغّل مكتوماً داخل
   مكدّس لمسةٍ حقيقية. ونحن نفكّه بعد صوت الباب بـ١٫٥ث — أي خارج اللمسة —
   فلولا التهيئة لرفضه iOS. `__da3waMusicPrime` موضوعة بالمنصّة لهذه الحالة
   بالضبط: «قوالب لها مقدمة بصوتها». تعمل بمساري الأغنية (يوتيوب وملف).
   تُنادى متزامنةً من onEnter — أي setTimeout يُخرجها من اللمسة فتبطل. */
function primeMusic() {
  try { if (typeof window.__da3waMusicPrime === "function") window.__da3waMusicPrime(); } catch (_) {}
}

/* ==================== الدخولية ==================== */

/* ساعة الفيديو: دفّتا الباب ساكنتان حتى ٤٫٤٥ث ثم يبدأ الضوء يتسرّب من الشقّ
   (مقيسة على سطوع الشقّ إطاراً إطاراً) — فالصرير يُوقَّت عليها لا على play()،
   وإلا صرَّ الباب وهو ما زال مغلقاً. */
const DOOR_SFX_AT = 4.45;
/* والأغنية بعد الصرير بثانية ونصف — طلب كرار */
const MUSIC_AFTER_SFX = 1.5;

/* لحظة الفيضان: `entrance.mp4` مدّته ١٠٫٠٠٠ث بالضبط، و٨٫٨٥ + ١٫١٥ = ١٠٫٠
   أي أن الضوء يكتمل باللحظة التي يُطلق فيها `ended` حدثَ reveal(). ومع
   الحركة المخفّضة ٨٫١ + ١٫٩ = ١٠٫٠ — تُحرَّك اللحظة لا المدّة وحدها، وإلا
   وقع الفيضان وسط تلاشي الغلاف فعاد الازدواج فوق ضبابٍ نصف أبيض. */
const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const FLOOD_AT = REDUCED ? 8.1 : 8.85;

let opened = false;

function openInvite() {
  if (opened) return; opened = true;
  const cover = document.getElementById("cover"); const vid = document.getElementById("doorVid");
  cover.classList.add("is-playing"); cover.style.cursor = "default";

  let flooded = false;
  const flood = () => { if (flooded) return; flooded = true; cover.classList.add("is-flood"); };

  let swung = false;
  const swing = () => {
    if (swung) return; swung = true;
    doorOpeningSound();
    /* الأغنية تنطلق بعد الصرير بثانية ونصف. التوقيت الحرّ ممكن لأن أغنية
       الملف تُعزف على قناة القالب المفتوحة بلمسة الدخول. */
    setTimeout(startMusic, MUSIC_AFTER_SFX * 1000);
  };

  let done = false; const finish = () => { if (done) return; done = true; reveal(); };

  if (vid) {
    vid.addEventListener("timeupdate", () => {
      if (vid.currentTime >= DOOR_SFX_AT) swing();
      if (vid.currentTime >= FLOOD_AT) flood();
    });
    vid.addEventListener("ended", finish, { once: true });
    const p = vid.play();
    /* الفيديو يبقى شفّافاً حتى يُعرض أول إطار منه فعلاً (is-live): بين play() وأول إطار
       يرسم آيفون طبقة الفيديو سوداء لجزء من الثانية فوق الملصق — وخلفيةٌ خلفه لا تنفع. */
    (function revealOnFirstFrame(v) {
      var live = false;
      function go() { if (live) return; live = true; v.classList.add("is-live"); }
      if (typeof v.requestVideoFrameCallback === "function") v.requestVideoFrameCallback(go);
      else v.addEventListener("timeupdate", function onTime() { if (v.currentTime > 0.03) { v.removeEventListener("timeupdate", onTime); go(); } });
      v.addEventListener("playing", function () { setTimeout(go, 700); }, { once: true });   /* احتياط إن لم يُبلَّغ عن الإطار */
    })(vid);
    /* إذا رفض الفيديو التشغيل أصلاً فالصوت هو الإشارة الوحيدة — أطلقه الآن */
    if (p && p.catch) p.catch(() => { swing(); flood(); setTimeout(finish, 400); });
    const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 10;
    setTimeout(swing, (DOOR_SFX_AT + 0.9) * 1000);   /* احتياطي: timeupdate قد يتعثّر */
    setTimeout(flood, (FLOOD_AT + 0.35) * 1000);
    setTimeout(finish, dur * 1000 + 500);
  } else { swing(); flood(); finish(); }
}

function reveal() {
  const cover = document.getElementById("cover"); const invite = document.getElementById("invite");
  document.body.classList.remove("locked");
  invite.classList.add("visible"); invite.setAttribute("aria-hidden", "false");
  cover.classList.add("is-open");
  startMusic();                        /* شبكة أمان: لا أثر لها إن سبق أن انطلقت */
  /* ٥٢٠ لا ١٥٠: الأسماء تنزل مع **انقشاع** الضوء لا خلفه */
  document.querySelectorAll(".stage .sreveal").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), 520 + i * 90));
  setupReveal(); startFx();
  setTimeout(() => { cover.style.display = "none"; }, REDUCED ? 2200 : 1500);
}

function onEnter(e) {
  if (opened) return;
  const layer = document.getElementById("tapLayer");
  const x = (typeof e.clientX === "number" && e.clientX) || window.innerWidth / 2;
  const y = (typeof e.clientY === "number" && e.clientY) || window.innerHeight / 2;
  if (layer) {
    const r = document.createElement("span"); r.className = "tapring";
    r.style.left = x + "px"; r.style.top = y + "px";
    layer.appendChild(r); setTimeout(() => r.remove(), 760);
  }
  if (navigator.vibrate) { try { navigator.vibrate(18); } catch (_) {} }
  primeMusic();          /* متزامنة داخل اللمسة — انظر شرح primeMusic */
  openInvite();
}

/* ============================================================
   أشرطة المنصّة المثبّتة بأسفل الشاشة
   ============================================================ */
/** تحقن المنصّة شريط الديمو و«جرّب» وزرّ الموسيقى بموضع fixed أسفل الشاشة،
    فتقصّ سطر التلميح وذيل الصفحة. نقيس أطولها ونمرّره كمتغيّر --bars. */
function fitBars() {
  let h = 0;
  ["da3wa-democta", "da3wa-trybar", "da3wa-music"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > window.innerHeight - 8) h = Math.max(h, r.height);
  });
  document.documentElement.style.setProperty("--bars", Math.round(h) + "px");
  /* ارتفاع الواجهة الفعلي: تدرّج القاعة يبدأ بعده بالبكسل، وإلا وقع خطٌّ
     أفقي عند حافّة الصورة يتحرّك مع طول اسم الزبون. */
  const stg = document.getElementById("stage");
  if (stg) document.documentElement.style.setProperty("--stage-h", Math.round(stg.getBoundingClientRect().height) + "px");
}

function watchBars() {
  fitBars();
  addEventListener("resize", fitBars);
  addEventListener("orientationchange", fitBars);
  /* الأشرطة تُحقن بعد تشغيل سكربت القالب، فنراقب إضافتها */
  if ("MutationObserver" in window) {
    new MutationObserver(fitBars).observe(document.body, { childList: true, subtree: true });
  }
}

/* تشغيل */
fillContent(); applyHeroVariant(); applyPlaque(); loadImages(); setupCountdown(); loadSfx(); watchBars(); floorLast();
addSparkles(document.getElementById("coverGlints"), 14, false);
fitCoverNames(); addEventListener("resize", fitCoverNames);
/* القياس الأول يجري والرقعة (أو الخط الذي اختاره الزبون مكانها) لم تصل بعد، فيُقاس
   الاسم بخطّ بديل. ثم يصل الخط الحقيقي ولا شيء يعيد القياس: بخطّ أعرض كتجوّل يفيض
   الاسم الطويل ٨٠–١٠٠ بكسل خارج صندوقه على ٣٧٥ و٣٩٠ و٤٣٠، وبالرقعة نفسها يبقى أصغر
   بنحو ١٥٪ مما يتّسع له. نعيد القياس عند وصول الخطوط — ready وحده لا يكفي: إن سُئل
   قبل أن يبدأ تحميل الخط يُحلّ فوراً، أما loadingdone فيصل بعد التحميل الفعلي. */
if (document.fonts) {
  if (document.fonts.ready) document.fonts.ready.then(fitCoverNames).catch(() => {});
  if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitCoverNames);
}
(function bind() {
  const cover = document.getElementById("cover");
  if (cover) cover.addEventListener("pointerdown", onEnter);
  if (/[?&]autoopen=1/.test(location.search)) setTimeout(openInvite, 600);
})();
