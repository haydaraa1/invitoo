/* ============================================================
   قالب moon — الإعدادات والتفاعل (بشارة مولود جديد، ليلٌ حالم)
   عدّل بيانات المولود من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  celebrant: "يوسف",              // اسم المولود (الاسم الكبير — لا يوجد ثنائي)
  groom: "يوسف",
  parents: "عائلة العبيدي",        // العائلة المُبشِّرة
  host: "عائلة العبيدي",
  gender: "boy",                   // "boy" | "girl" | اتركه فارغاً
  weight: "٣.٢ كغم",              // وزن المولود — اختياري

  // تاريخ ووقت الاستقبال/العقيقة: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-09-12T18:00:00",
  dateText: "يوم السبت، ١٢ أيلول ٢٠٢٦",
  timeText: "الساعة السابعة مساءً",

  heroSub: "بقلبٍ يمتلئ حمداً وفرحاً، نشارككم بشارة قدوم صغيرنا",
  verse: "أهلاً بأحلى مولود 🍼",  // عبارة ترحيب

  // ===== نص الدعوة =====
  invitationText: "بقلوبٍ يملؤها الحبّ والامتنان، نزفّ إليكم أحلى البشائر بقدوم قمرنا الصغير «يوسف». نوّر بيتنا وملأ أيامنا فرحاً لا يُوصف. يسعدنا أن نشارككم هذه الفرحة، فحضوركم بهجةٌ تكتمل بها سعادتنا.",

  // ===== القاعة =====
  venueName: "قاعة الأمسيات للمناسبات",
  venueAddr: "بغداد — حي الجادرية",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الاستقبال =====
  program: [
    { time: "٦:٠٠ مساءً", title: "استقبال الأحبة" },
    { time: "٦:٤٥ مساءً", title: "التهنئة والتصوير" },
    { time: "٧:٣٠ مساءً", title: "وليمة الرقص والسهرة" },
    { time: "٨:٣٠ مساءً", title: "الرقص والسهرة" },
  ],

  // ===== ملاحظات =====
  notes: [
    "نرجو الحضور في الموعد لمشاركتنا الفرحة من بدايتها",
    "هناك ركن لطيف لتصوير المولود مع الضيوف",
    "دعاؤكم والالتزام بالموعد يضفي على الحفل بهاءً لقمرنا الصغير",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#أهلاً_يوسف",
  contactLabel: "",
  contactName: "أبو يوسف",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingHost: "بدعوة من عائلة العبيدي",

  images: { hero: "assets/hero.jpg", venue: "assets/venue.jpg" },
};

/* ---------------- أرقام عربية-هندية ---------------- */
const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function toAr(s) { return String(s).replace(/[0-9]/g, (d) => AR_DIGITS[+d]); }

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  const babyName = c.celebrant || c.babyName || "";   // مولود: الاسم من celebrant/babyName فقط — لا groom الزفافي
  const parents = c.closingFamilies || c.parents || c.host || c.bride;

  setText("celebrantName", babyName || null);

  // صورة المولود في الترويسة — تظهر فقط عند تحميل صورة بنجاح
  const _imgs = (c.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById('heroPhoto');
  const _im = document.getElementById('heroPhotoImg');
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add('is-shown'); };
    _im.onerror = function () { _box.classList.remove('is-shown'); };
    _im.src = _src;
  }

  // خلفية صورة اختيارية بحوافّ متلاشية — تظهر فقط عند تحميلها بنجاح
  const _bg = (c.images && c.images.background);
  ['coverBg', 'heroBg'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el && _bg) {
      const p = new Image();
      p.onload = function () { el.style.backgroundImage = 'url("' + _bg + '")'; el.classList.add('is-shown'); };
      p.onerror = function () { el.classList.remove('is-shown'); };
      p.src = _bg;
    }
  });

  // صورة القاعة التي رفعها الزبون — تظهر فقط عند تحميلها بنجاح، وتحلّ محلّ الرسم اليدوي
  const _venue = _imgs.venue;
  const _venueEl = document.getElementById("venuePhoto");
  if (_venueEl && _venue) {
    const _vProbe = new Image();
    _vProbe.onload = function () {
      _venueEl.style.backgroundImage = 'url("' + _venue + '")';
      _venueEl.classList.add("has-img");
      const _art = document.querySelector(".venue__art");
      if (_art) _art.style.display = "none";
    };
    _vProbe.src = _venue;
  }

  // سطر ترحيب مبنيٌّ على الاسم
  setText("heroGreet", `أهلاً بـ ${babyName}`);
  setText("heroKicker", c.heroSub || "بقلبٍ يمتلئ حمداً وفرحاً، نشارككم بشارة قدوم صغيرنا");
  setText("heroDate", [c.dateText, c.timeText].filter(Boolean).join(" • "));
  setText("invitationText", c.invitationText);
  setText("venueDate", c.dateText);
  setText("venueTime", c.timeText);
  setText("venueName", c.venueName);
  setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote);
  setText("closingHashtag", c.hashtag);
  setText("closingHost", c.closingHost || (parents ? `بدعوة من ${parents}` : ""));

  // الوزن — يظهر فقط إن وُجد
  const weightWrap = document.getElementById("weightWrap");
  if (weightWrap) {
    if (c.weight) {
      setText("weightVal", toAr(c.weight));
      weightWrap.hidden = false;
    } else {
      weightWrap.hidden = true;
    }
  }

  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl;
  else if (mapBtn) mapBtn.style.display = "none";

  const mono = document.getElementById("coverMono");
  if (mono) mono.textContent = c.heroSub || "بُشرى سارّة";

  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);
  applyGender(c.gender);

  if (babyName) document.title = `بشارة مولود — ${babyName}`;
}

/* ---------------- لمسة الجنس (وردي/أزرق/محايد) ---------------- */
function applyGender(gender) {
  const root = document.body;
  if (!root) return;
  root.classList.remove("tint-girl", "tint-boy");
  if (gender === "girl") root.classList.add("tint-girl");
  else if (gender === "boy") root.classList.add("tint-boy");
  // غير ذلك → الباليتة الحالمة المحايدة (لافندر) بلا أي إضافة
}

function setText(id, value) { const el = document.getElementById(id); if (el && value != null) el.textContent = value; }

function buildTimeline(items) {
  const ul = document.getElementById("timeline");
  if (!ul || !Array.isArray(items)) return;
  ul.innerHTML = "";
  items.forEach((it) => {
    const li = document.createElement("li");
    li.className = "timeline__item";
    li.innerHTML = `<span class="timeline__dot" aria-hidden="true"></span>
      <span class="timeline__time">${it.time}</span>
      <span class="timeline__title">${it.title}</span>`;
    ul.appendChild(li);
  });
}

function buildNotes(items) {
  const ul = document.getElementById("notesList");
  if (!ul || !Array.isArray(items)) return;
  ul.innerHTML = "";
  const marks = ["🌙", "⭐", "🍼", "", "💫"];
  items.forEach((txt, i) => {
    const li = document.createElement("li");
    li.className = "notes__item";
    li.innerHTML = `<span class="notes__mark" aria-hidden="true">${marks[i % marks.length]}</span><span>${txt}</span>`;
    ul.appendChild(li);
  });
  /* قسم بلا تنويهات لا يُترك بعنوانه — والملاحظة البارزة المحقونة تُنقل خارجه قبل إخفائه */
  if (!ul.children.length) {
    const sec = ul.closest(".notes");
    if (sec) {
      const note = sec.querySelector("#da3wa-note");
      if (note && sec.parentNode) sec.parentNode.insertBefore(note, sec);
      sec.style.display = "none";
    }
  }
}

function buildContact(c) {
  const link = document.getElementById("contactLink");
  const label = document.querySelector(".contact__label");
  if (label && c.contactLabel) label.textContent = c.contactLabel;
  if (!link) return;
  if (c.contactPhone) {
    const wa = c.contactPhone.replace(/[^0-9]/g, "");
    link.href = `https://wa.me/${wa}`;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = c.contactName || c.contactPhone;
  } else {
    const box = document.getElementById("contactBox");
    if (box) box.style.display = "none";
  }
}

/* ---------------- نجوم تومض على الغلاف ---------------- */
function buildCoverStars(count) {
  if (reduced()) return;
  const layer = document.getElementById("coverStars");
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const size = 1.5 + Math.random() * 2.6;
    s.style.width = s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.animationDuration = (2 + Math.random() * 3) + "s";
    s.style.animationDelay = (Math.random() * 3) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- نجوم خافتة في خلفية المحتوى ---------------- */
function buildSkyStars(count) {
  if (reduced()) return;
  const layer = document.getElementById("skyStars");
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const size = 1.4 + Math.random() * 2.2;
    s.style.width = s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.animationDuration = (2.4 + Math.random() * 3.4) + "s";
    s.style.animationDelay = (Math.random() * 4) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- فتح الغلاف: المهد يتأرجح ثم تنكشف البشارة ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  const moon = document.querySelector(".moonSvg");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    if (moon) moon.classList.add("is-pop");
    const popDur = reduced() ? 0 : 1000;
    setTimeout(() => {
      cover.classList.add("is-open");
      invite.setAttribute("aria-hidden", "false");
      revealFirst();
      startFloaties(26);
    }, popDur);
    setTimeout(() => { cover.style.display = "none"; }, popDur + 1100);
  }, { once: true });
}

/* ---------------- ظهور الأقسام ---------------- */
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-visible")); return; }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  items.forEach((el) => obs.observe(el));
}
function revealFirst() { document.querySelectorAll(".hero.reveal").forEach((el) => el.classList.add("is-visible")); }

/* ---------------- العدّاد التنازلي ---------------- */
function setupCountdown() {
  const target = new Date(WEDDING_CONFIG.date).getTime();
  if (isNaN(target)) return;
  const els = {
    days: document.getElementById("cdDays"), hours: document.getElementById("cdHours"),
    mins: document.getElementById("cdMins"), secs: document.getElementById("cdSecs"),
  };
  const cd = document.getElementById("countdown");
  const arrived = document.getElementById("cdArrived");
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) { if (cd) cd.hidden = true; if (arrived) arrived.hidden = false; clearInterval(timer); return; }
    if (els.days) els.days.textContent = pad(Math.floor(diff / 86400000));
    if (els.hours) els.hours.textContent = pad(Math.floor((diff % 86400000) / 3600000));
    if (els.mins) els.mins.textContent = pad(Math.floor((diff % 3600000) / 60000));
    if (els.secs) els.secs.textContent = pad(Math.floor((diff % 60000) / 1000));
  }
  const timer = setInterval(tick, 1000);
  tick();
}
function pad(n) { return toAr(String(n).padStart(2, "0")); }
function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

/* ---------------- نجوم وأقمار تطفو عند الفتح ---------------- */
function startFloaties(count) {
  if (reduced()) return;
  const layer = document.getElementById("floaties");
  if (!layer) return;
  const glyphs = ["🌙", "⭐", "", "💫", "🍼", "🌟"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "floaty";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = (13 + Math.random() * 15) + "px";
    s.style.animationDuration = (6 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 4) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  buildCoverStars(40);
  buildSkyStars(36);
  setupCover();
  setupReveal();
  setupCountdown();
});
