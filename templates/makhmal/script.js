/* ============================================================
   قالب «مخمل» (makhmal) — نسخة «ثريّا» بدخولية وواجهة أخرى
   دخولية: لمسة واحدة → العروس تفتح الباب المقوّس → ينفتح على نورٍ ثم قاعة المخمل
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
  heroSub: "بين الورد والمخمل… بقي مكانُكم",
  verse: "اللّهُمَّ اجمعْ بينهما في خيرٍ وبركة، واملأْ أيامَهما سكينةً ومحبةً",
  invitationText: "بقلوبٍ يغمرها الفرح، ندعوكم لمشاركتنا ليلةَ عمرنا. حضوركم هو الضوءُ الذي تكتمل به فرحتنا.",
  groomParents: "نجل السيّد كريم عبد الله و السيّدة هدى",
  brideParents: "كريمة السيّد سامي حسن و السيّدة رنا",
  venueName: "قاعة بابل الكبرى", venueAddr: "بغداد — شارع الكرادة",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Babylon+Hotel+Baghdad",
  program: [
    { time: "٧:٠٠ مساءً", title: "الترحيب بالضيوف" },
    { time: "٧:٣٠ مساءً", title: "دخول العروسين" },
    { time: "٩:٠٠ مساءً", title: "تقديم العشاء" },
    { time: "١٠:٠٠ مساءً", title: "السهرة" },
  ],
  notes: ["أبهى الحلل تليق بهذه المناسبة", "الدعوة تشمل حاملها والعائلة الكريمة"],
  closingNote: "حضوركم يُتمّ فرحتنا",
  hashtag: "#محمد_وزينب",
  contactLabel: "للتواصل والتأكيد", contactName: "أبو محمد", contactPhone: "+9647700000000",
  closingFamilies: "عائلة عبد الله  &  عائلة حسن",
  images: {},
};

function setText(id, v) { const el = document.getElementById(id); if (el && v != null) el.textContent = toLatinDigits(v); }
/* أرقام لاتينية بهذا القالب — طلب كرار.
   المنصّة تكتب نصّ التاريخ والوقت بأرقام عربية-هندية دائماً (genArabicDateTime
   بـardate.ts)، وهي مشتركة بين كل القوالب. فالتحويل يقع **عند العرض هنا**
   لا بالمنصّة: يخصّ هذا القالب ولا يمسّ دعوةً قائمة بقالبٍ آخر. */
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

/* لا خيارات صورة للواجهة هنا (ثريّا وحده بِشت/بدلة): heroVariant الآتي من ثريّا عند
   تبديل القالب يُهمَل، وإلا طلب hero-2.jpg غير الموجود فبقيت الواجهة فارغة. */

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
  /* أخفض من ثريّا: الأغنية تعزف منذ اللمسة، والصرير يمرّ فوقها */
  if (playSfx("door", 0.45)) return;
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
   `__da3waMusicManualStart` بأعلى الملف يعطّل ربط المنصّة الافتراضي بأول لمسة، والقالب يسلّمها
   بنقرة الباب نفسها (bind) — لا بعد الصرير كثريّا: فكّ كتم يوتيوب بعد ٦ث بلا لمسة يرفضه سفاري. */
let musicSent = false;
function startMusic() {
  if (musicSent) return; musicSent = true;
  try { if (typeof window.__da3waMusicGo === "function") window.__da3waMusicGo(); } catch (_) {}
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
    /* شبكة أمان لا أكثر: الأغنية انطلقت بنقرة الباب نفسها (انظر bind) */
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
  /* بتلات وردٍ تتساقط على القاعة مع انقشاع النور */
  setTimeout(() => petals.shower(26, 4200), 700);
  setTimeout(() => petals.ambient(), 6000);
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

/* ============================================================
   ميزات «مخمل»
   ============================================================ */
const rnd = (a, b) => a + Math.random() * (b - a);

/* ── الاسمان بسطرٍ واحد حين يتّسعان: ثلاثة أسطر بالرقعة كانت تنزل بالكتابة على وجهَي
   العروسين. نجرّب السطر بالحجم الأصلي ثم نصغّره حتى ٨٠٪، وإلا عاد التكديس كما في ثريّا ── */
function fitCouple() {
  const h = document.querySelector(".couple");
  if (!h || !WEDDING_CONFIG.groom || !WEDDING_CONFIG.bride) return;
  h.style.fontSize = ""; h.classList.add("is-line");
  const base = parseFloat(getComputedStyle(h).fontSize);
  const room = () => h.parentElement.clientWidth - 40;
  let size = base;
  while (h.scrollWidth > room() && size > base * 0.8) { size -= 2; h.style.fontSize = size + "px"; }
  if (h.scrollWidth > room()) { h.classList.remove("is-line"); h.style.fontSize = ""; }
}

/* ── بتلات ورد أحمر على طبقة واحدة: زخّة بعد انفتاح الباب، وعند كشف الموعد، وبزرّ
   «انثروا الورد». الحلقة لا تعمل إلا وفي الطبقة بتلات، والحركة المخفّضة تطفئها ── */
const petals = (function () {
  const none = { shower() {}, burst() {}, dust() {}, ambient() {} };
  if (REDUCED) return none;
  const cv = document.createElement("canvas");
  cv.className = "petals"; cv.setAttribute("aria-hidden", "true");
  const ctx = cv.getContext && cv.getContext("2d");
  if (!ctx) return none;
  document.body.appendChild(cv);
  let W = 0, H = 0, raf = 0, prev = 0;
  const parts = [];
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener("resize", size);
  /* درجاتٌ من ورد الصورة نفسها: من القرمزي العميق إلى الأحمر الفاتح */
  const TONES = [["#295e48", "#4fb58b"], ["#367d60", "#5bd0a0"], ["#2e6a51", "#55c295"], ["#3e8e6d", "#63e2ad"]];
  function petal(x, y, vx, vy, sc = 1, al = 1) {
    return { k: 0, x, y, vx, vy, rot: rnd(0, 6.28), vr: rnd(-2.4, 2.4), fl: rnd(0, 6.28), vf: rnd(2.2, 5), s: rnd(6.5, 12) * sc, al,
      c: TONES[(Math.random() * TONES.length) | 0], t: 0, max: rnd(6, 9), sw: rnd(.8, 1.7), ph: rnd(0, 6.28), dx: rnd(-14, 14) };
  }
  function draw(p, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    let sx = Math.cos(p.fl); if (Math.abs(sx) < .14) sx = sx < 0 ? -.14 : .14;
    ctx.scale(sx, 1);
    const s = p.s, g = ctx.createLinearGradient(0, -s, 0, s);
    g.addColorStop(0, p.c[1]); g.addColorStop(1, p.c[0]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * .95, -s * .85, s * .9, s * .5, 0, s);
    ctx.bezierCurveTo(-s * .9, s * .5, -s * .95, -s * .85, 0, -s);
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 255, 251,.16)"; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(0, -s * .7); ctx.quadraticCurveTo(s * .18, 0, 0, s * .8); ctx.stroke();
    ctx.restore();
  }
  function frame(now) {
    const dt = Math.min(.05, (now - (prev || now)) / 1000); prev = now;
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.k === 0) {
        p.vy = Math.min(p.vy + 26 * dt, 74);
        p.vx += (p.dx + Math.sin(p.t * p.sw + p.ph) * 34 - p.vx) * Math.min(1, dt * 1.6);
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.fl += p.vf * dt;
        const a = Math.min(1, p.t * 3, (p.max - p.t) * 1.2) * p.al;
        if (p.y > H + 24 || p.t > p.max || a <= 0) { parts.splice(i, 1); continue; }
        draw(p, a);
      } else {
        p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const a = 1 - p.t / p.max;
        if (a <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    raf = parts.length ? requestAnimationFrame(frame) : 0;
    if (!raf) { prev = 0; ctx.clearRect(0, 0, W, H); }
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const add = (p) => { if (parts.length < 160) parts.push(p); run(); };
  let drift = 0;
  return {
    /* بتلاتٌ قليلة تهبط على مهل طوال القراءة — أصغر وأشفّ من الزخّات، ولا تتجاوز ستّاً معاً */
    ambient() {
      if (drift) return;
      drift = setInterval(() => {
        if (document.hidden || parts.filter((p) => p.k === 0).length >= 6) return;
        add(petal(rnd(0, W), -16, rnd(-8, 8), rnd(22, 38), .7, .78));
      }, 3200);
    },
    /* زخّة من أعلى الشاشة موزّعة على مدّة */
    shower(n, ms) {
      for (let i = 0; i < n; i++) setTimeout(() => add(petal(rnd(-10, W + 10), rnd(-40, -12), rnd(-12, 12), rnd(30, 70))), (i / n) * (ms || 3000) + rnd(0, 260));
    },
    /* انفجارٌ صغير من نقطة نحو الأعلى ثم تسقط */
    burst(x, y, n) {
      for (let i = 0; i < (n || 16); i++) {
        const a = rnd(-Math.PI * .92, -Math.PI * .08), v = rnd(110, 260);
        add(petal(x + rnd(-8, 8), y + rnd(-8, 8), Math.cos(a) * v, Math.sin(a) * v));
      }
    },
    /* غبار ذهبيّ وألياف مخمل تحت الإصبع أثناء المسح */
    dust(x, y) {
      for (let i = 0; i < 2; i++) {
        add({ k: 1, x, y, vx: rnd(-50, 50), vy: rnd(-70, -10), r: rnd(.8, 1.9), t: 0, max: rnd(.5, .9),
          c: Math.random() < .7 ? "rgba(243, 223, 166,.95)" : "rgba(86, 196, 151,.85)" });
      }
    },
  };
})();

/* ── تفاصيل الموعد تحت المخمل: أسماء اليوم والشهر من بطاقة «احفظ الموعد» التي بنتها المنصّة
   (تعرف صيغة الأشهر التي اختارها الزبون، العراقية أو الإنكليزية للخليج)، وإلا حسبناها ── */
function setupDate() {
  const c = WEDDING_CONFIG;
  const m = String(c.date || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  const cal = document.getElementById("da3wa-cal");
  const fromCal = (sel) => { const el = cal && cal.querySelector(sel); return el ? el.textContent.trim() : ""; };
  const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  if (m) {
    const y = +m[1], mo = +m[2], d = +m[3];
    setText("sdWeekday", fromCal(".cal-wd") || `يوم ${DAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]}`);
    setText("sdDay", String(d));
    setText("sdMonth", fromCal(".cal-top") || `${MONTHS[mo - 1]} ${y}`);
    setText("sdTime", c.timeText || fromCal(".cal-time"));
  } else {
    /* بلا موعد مضبوط: نصّا التاريخ والوقت كما كتبهما الزبون */
    const day = document.getElementById("sdDay"); if (day) day.hidden = true;
    setText("sdMonth", c.dateText || "");
    setText("sdTime", c.timeText || "");
  }
  /* «احفظ الموعد» تُحقن آخر <main> وتحمل التاريخ نفسه — تنتقل تحت القوس وتنتظر المسح */
  const when = document.getElementById("when");
  if (cal && when) { when.after(cal); cal.classList.add("mk-wait"); }
}

/* ── المسح: مخملٌ أحمر بطيّات وتطريزٍ ذهبي يُرسم على كانفاس فوق الموعد، ويُمحى بالإصبع ── */
function setupScratch() {
  const box = document.getElementById("scratchBox"), cv = document.getElementById("scratchCv"), hint = document.getElementById("scratchHint");
  if (!box || !cv) return;
  const cal = document.getElementById("da3wa-cal");
  let revealed = false;
  /* الكشف: المخمل يرتفع إلى داخل القوس كستارة مسرح — لمن مسح، ولمن لمس فقط، ولمن لم يفعل شيئاً */
  function reveal(silent) {
    if (revealed) return;
    revealed = true;
    clearTimeout(autoT);
    box.classList.add("is-revealed");
    if (hint) hint.classList.add("is-done");
    if (cal) { cal.classList.remove("mk-wait"); cal.classList.add("mk-show"); }
    if (silent) return;
    setTimeout(() => {
      const r = box.getBoundingClientRect();
      petals.burst(r.left + r.width / 2, r.top + r.height * .45, 18);
      petals.shower(14, 2200);
    }, 650);
    try { if (navigator.vibrate) navigator.vibrate([16, 40, 22]); } catch (_) {}
  }
  /* ⚠️ المسح وحده يُخفي التاريخ عمّن لا يعرف أن يمسح (ملاحظة كرار): لمسةٌ واحدة تكفي، والمخمل
     يرتفع وحده إن وقف الضيف أمامه بلا لمس، أو بدأ ثم توقّف، أو مرّ من فوقه بلا كشف */
  let autoT = 0;
  const later = (ms) => { clearTimeout(autoT); autoT = setTimeout(() => reveal(), ms); };
  const ctx = cv.getContext && cv.getContext("2d");
  if (!ctx || REDUCED || !("IntersectionObserver" in window)) { reveal(true); return; }
  let W = 0, H = 0, dpr = 1, started = false, down = false, last = null, strokes = 0, moved = 0, from = null;
  new IntersectionObserver((es) => es.forEach((e) => {
    if (revealed) return;
    if (e.intersectionRatio >= .6) later(started ? 2600 : 4000);
    else {
      clearTimeout(autoT);
      /* تجاوزه صعوداً بلا كشف: يُكشف بهدوء، فيجده مكشوفاً إن عاد، و«احفظ الموعد» تظهر تحته */
      if (!e.isIntersecting && e.boundingClientRect.top < 0) reveal(true);
    }
  }), { threshold: [0, .6] }).observe(box);

  /* قوس الباب: نصف دائرة بعرض البطاقة فوق مستطيل — للرسم ولحساب نسبة الممسوح */
  const inArch = (x, y) => y >= W / 2 || Math.hypot(x - W / 2, y - W / 2) <= W / 2;
  function archPath(inset) {
    const r = W / 2 - inset;
    ctx.beginPath();
    ctx.moveTo(inset, H - inset);
    ctx.lineTo(inset, W / 2);
    ctx.arc(W / 2, W / 2, r, Math.PI, 0);
    ctx.lineTo(W - inset, H - inset);
    ctx.closePath();
  }
  function paint() {
    const r = box.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    /* طيّات عمودية: مجموع موجاتٍ بأطوارٍ عشوائية، يُلوَّن كل عمودٍ بين القرمزي العميق والأحمر المضاء */
    const k = [rnd(.035, .05), rnd(.09, .13), rnd(.2, .28)], ph = [rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3)];
    const lo = [52, 6, 16], hi = [196, 36, 56];
    for (let x = 0; x < W; x += 1) {
      const f = .5 + .3 * Math.sin(x * k[0] + ph[0]) + .14 * Math.sin(x * k[1] + ph[1]) + .06 * Math.sin(x * k[2] + ph[2]);
      const t = Math.pow(Math.max(0, Math.min(1, f)), 1.5);
      ctx.fillStyle = `rgb(${lo.map((v, i) => Math.round(v + (hi[i] - v) * t)).join(",")})`;
      ctx.fillRect(x, 0, 1.2, H);
    }
    /* ضوءٌ من الأعلى ككشّاف القاعة، وظلٌّ عند القاع */
    let g = ctx.createRadialGradient(W / 2, H * .12, 4, W / 2, H * .12, H * .75);
    g.addColorStop(0, "rgba(229, 255, 244,.30)"); g.addColorStop(1, "rgba(229, 255, 244,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createLinearGradient(0, H * .55, 0, H);
    g.addColorStop(0, "rgba(22, 54, 45,0)"); g.addColorStop(1, "rgba(22, 54, 45,.42)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* وبر المخمل */
    for (let i = 0; i < W * H / 26; i++) {
      ctx.fillStyle = Math.random() < .5 ? "rgba(241, 255, 249,.05)" : "rgba(22, 54, 45,.08)";
      ctx.fillRect(rnd(0, W), rnd(0, H), 1, rnd(1, 2.4));
    }
    /* التطريز الذهبي: إطارٌ مزدوج يتبع القوس وغرزٌ متقطّعة داخله */
    const gold = ctx.createLinearGradient(0, 0, W, H);
    gold.addColorStop(0, "#9a8043"); gold.addColorStop(.35, "#f3dfa6"); gold.addColorStop(.6, "#c2a155"); gold.addColorStop(1, "#f0d898");
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(22, 54, 45,.5)"; ctx.lineWidth = 2.6; archPath(10.6); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.8; archPath(10); ctx.stroke();
    ctx.setLineDash([3.2, 3.6]); ctx.lineWidth = 1.1; archPath(17); ctx.stroke(); ctx.setLineDash([]);
    /* وردةٌ جورية مطرّزة بخطٍّ واحد بوسط القوس: برعمٌ ملتفّ في كأسٍ من بتلاتٍ متراكبة، وساقٌ
       منحنية بورقتين معرّقتين — بالإحداثيات النسبية (R) فتتبع حجم القوس */
    const cx = W / 2, cy = H * .37, R = Math.min(W, H) * .21;
    const rose = (dx, dy, color, lw) => {
      ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.scale(R, R);
      /* التدرّج يُحسب بإحداثيات الرسم الحالية (المكبّرة) — فذهب الوردة تدرّجٌ خاصّ بمقاسها */
      if (color === "gold") {
        const gr = ctx.createLinearGradient(-.8, -.7, .8, 2);
        gr.addColorStop(0, "#f6e3ae"); gr.addColorStop(.4, "#d4b162"); gr.addColorStop(.7, "#f3dfa6"); gr.addColorStop(1, "#b89950");
        color = gr;
      }
      ctx.strokeStyle = color; ctx.lineWidth = lw / R;
      const P = (...pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) ctx.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); ctx.stroke(); };
      /* القلب الملتفّ */
      P(-.06, -.2, .12, -.32, .16, -.14, .18, .02, .0, .04, -.16, .05, -.18, -.12, -.2, -.3, .02, -.38);
      /* بتلتا الكأس الداخليّتان */
      P(-.04, -.44, -.42, -.44, -.4, -.08, -.36, .22, -.02, .26);
      P(.04, -.44, .44, -.46, .42, -.1, .4, .2, .06, .26);
      /* الحافّتان الملفوفتان بأعلى الكأس */
      P(-.44, -.36, -.1, -.66, .3, -.5);
      P(-.24, -.5, .14, -.7, .46, -.4);
      /* الكأس الخارجية */
      P(-.58, -.3, -.78, .3, -.32, .5, -.04, .62, .2, .52);
      P(.58, -.3, .8, .26, .44, .44, .28, .5, .2, .52);
      /* الساق والورقتان */
      P(.02, .6, -.08, 1.05, .04, 1.4, .14, 1.72, .06, 2.0);
      P(.0, 1.12, -.38, .92, -.72, 1.06, -.42, 1.3, .0, 1.12);
      P(.0, 1.12, -.36, 1.08, -.6, 1.08);
      P(.08, 1.44, .44, 1.22, .76, 1.34, .48, 1.6, .08, 1.44);
      P(.08, 1.44, .42, 1.4, .64, 1.36);
      /* شوكة صغيرة */
      P(.11, 1.66, .2, 1.62, .24, 1.56);
      ctx.restore();
    };
    rose(.8, 1.1, "rgba(22, 54, 45,.5)", 2.2);
    rose(0, 0, "gold", 1.5);
    /* لمعات ذهبية متناثرة */
    for (let i = 0; i < 46; i++) {
      const x = rnd(0, W), y = rnd(0, H);
      if (!inArch(x, y)) continue;
      ctx.fillStyle = `rgba(255, 236, 190,${rnd(.15, .6).toFixed(2)})`;
      const s = rnd(.6, 1.5); ctx.fillRect(x, y, s, s);
    }
    ctx.globalCompositeOperation = "destination-out";
  }
  paint();
  addEventListener("resize", () => { if (!started && !revealed) paint(); });

  function check() {
    try {
      const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, total = 0;
      const step = Math.max(4, Math.round(6 * dpr));
      for (let y = 0; y < cv.height; y += step) {
        for (let x = 0; x < cv.width; x += step) {
          if (!inArch(x / dpr, y / dpr)) continue;
          total++;
          if (data[(y * cv.width + x) * 4 + 3] < 40) clear++;
        }
      }
      if (total && clear / total > .46) reveal();
    } catch (_) { reveal(); }
  }
  function at(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY }; }
  function stroke(p) {
    ctx.lineWidth = Math.max(36, W * .16); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x + .01, p.y); ctx.stroke();
    last = p;
    if (!started) { started = true; box.classList.add("is-started"); if (hint) hint.classList.add("is-done"); }
    petals.dust(p.cx, p.cy);
    if (++strokes % 6 === 0) check();
  }
  cv.addEventListener("pointerdown", (e) => {
    if (revealed) return;
    down = true; last = null; moved = 0; from = { x: e.clientX, y: e.clientY };
    clearTimeout(autoT);
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    stroke(at(e));
  });
  cv.addEventListener("pointermove", (e) => {
    if (!down || revealed) return;
    moved = Math.max(moved, Math.hypot(e.clientX - from.x, e.clientY - from.y));
    stroke(at(e));
  });
  /* آيفون لا يحترم touch-action على كانفاس داخل حاوية مقصوصة دائماً فيمرّر الصفحة تحت الإصبع
     (درس «عهد») — نمنعه صراحةً ما دام المخمل قائماً */
  const hold = (e) => { if (!revealed && e.cancelable) e.preventDefault(); };
  cv.addEventListener("touchstart", hold, { passive: false });
  cv.addEventListener("touchmove", hold, { passive: false });
  /* لمسةٌ بلا سحب = «افتح» — ومسحٌ لم يكتمل يُكمَل وحده بعد لحظات */
  const up = () => {
    if (!down) return;
    down = false; last = null;
    if (revealed) return;
    if (moved < 12) { reveal(); return; }
    check();
    if (!revealed) later(2600);
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
}

/* ── أنيميشن على طول الدعوة (طلب كرار: «أنيميشن على طول الدعوة وتجعلها فخمة أكثر»). الحركة نفسها
   في styles.css تحت .creveal.is-visible؛ هنا ما لا يعرفه CSS: لفّ الكلمات وترتيب الصفوف والزوايا ── */
function wordsIn(id, base) {
  const el = document.getElementById(id);
  if (!el || REDUCED) return;
  const text = el.textContent;
  if (!text.trim()) return;
  el.textContent = "";
  let i = 0;
  /* المسافات وفواصل الأسطر تبقى نصّاً (white-space:pre-line)، والكلمة كاملةً في عنصرها فلا ينفكّ وصلها */
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); return; }
    const w = document.createElement("span");
    w.className = "mk-w"; w.textContent = part;
    w.style.setProperty("--d", Math.min(base + i++ * 60, base + 2600) + "ms");
    el.appendChild(w);
  });
}
function setupMotion() {
  wordsIn("verseText", 350);
  /* نصّ البطاقة يبدأ والستارة تنفرج عنه */
  wordsIn("invitationText", 1100);
  document.querySelectorAll(".sched__row").forEach((r, i) => r.style.setProperty("--r", i));
  document.querySelectorAll(".notes__item").forEach((r, i) => r.style.setProperty("--r", i));
  /* زوايا ذهبية تُرسم حول الآية والختام */
  const CORNER = '<svg viewBox="0 0 46 46" aria-hidden="true"><path d="M1 1H32C40 1 45 6 45 14V45"/><path d="M12 7H29C35 7 39 11 39 17V34"/><path d="M45 1C38 4 34 8 32 14"/><circle cx="32" cy="14" r="1.6"/></svg>';
  document.querySelectorAll(".verse, .closing").forEach((sec) => {
    const box = document.createElement("div");
    box.className = "mk-corners"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = CORNER.repeat(4);
    sec.prepend(box);
  });
  /* الثواني تنبض مع كل تبدّل */
  const secs = document.getElementById("cdSecs");
  if (secs && !REDUCED) setInterval(() => {
    const u = secs.parentElement;
    u.classList.remove("mk-tick"); void u.offsetWidth; u.classList.add("mk-tick");
  }, 1000);
}

/* ── «انثروا الورد» ── */
function setupRoses() {
  const btn = document.getElementById("roseBtn");
  if (!btn) return;
  if (REDUCED) { btn.hidden = true; return; }
  btn.addEventListener("click", () => {
    const r = btn.getBoundingClientRect();
    petals.burst(r.left + r.width / 2, r.top, 14);
    petals.shower(34, 2000);
    try { if (navigator.vibrate) navigator.vibrate(14); } catch (_) {}
  });
}

/* تشغيل */
fillContent(); applyPlaque(); loadImages(); setupDate(); setupCountdown(); loadSfx(); watchBars(); floorLast();
setupScratch(); setupRoses(); setupMotion(); fitCouple(); addEventListener("resize", fitCouple);
addSparkles(document.getElementById("coverGlints"), 14, false);
fitCoverNames(); addEventListener("resize", fitCoverNames);
/* القياس الأول يجري والرقعة (أو الخط الذي اختاره الزبون مكانها) لم تصل بعد، فيُقاس
   الاسم بخطّ بديل. ثم يصل الخط الحقيقي ولا شيء يعيد القياس: بخطّ أعرض كتجوّل يفيض
   الاسم الطويل ٨٠–١٠٠ بكسل خارج صندوقه على ٣٧٥ و٣٩٠ و٤٣٠، وبالرقعة نفسها يبقى أصغر
   بنحو ١٥٪ مما يتّسع له. نعيد القياس عند وصول الخطوط — ready وحده لا يكفي: إن سُئل
   قبل أن يبدأ تحميل الخط يُحلّ فوراً، أما loadingdone فيصل بعد التحميل الفعلي. */
if (document.fonts) {
  if (document.fonts.ready) document.fonts.ready.then(() => { fitCoverNames(); fitCouple(); }).catch(() => {});
  if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => { fitCoverNames(); fitCouple(); });
}
(function bind() {
  const cover = document.getElementById("cover");
  if (cover) cover.addEventListener("pointerdown", onEnter);
  /* ⚠️ الأغنية تبدأ بنقرة الباب نفسها لا بعد الصرير (ملاحظة كرار: «لا تعمل إلا بعد الضغط عليها»):
     أغنية يوتيوب تُشغَّل مكتومةً ثم يُفكّ كتمها بعد ٦ث بلا لمسة — وسفاري (آيفون وماك) يرفض فكّ
     الكتم خارج اللمسة فتبقى صامتةً حتى يضغط الضيف زرّها. و«click» لا pointerdown: لمسة الإصبع
     لا تُحسب إذناً للصوت إلا عند رفعه (touchend/click) */
  if (cover) cover.addEventListener("click", startMusic);
  if (/[?&]autoopen=1/.test(location.search)) setTimeout(openInvite, 600);
})();
