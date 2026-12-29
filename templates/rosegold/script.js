/* ============================================================
   قالب rosegold — الإعدادات والتفاعل
   عدّل بيانات العرس من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "رائد",
  bride: "لمى",

  // تاريخ ووقت العرس: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2027-06-19T20:00:00",
  dateText: "السبت، ١٩ حزيران ٢٠٢٧",
  timeText: "الساعة الثامنة مساءً",

  heroSub: "يسعدهما دعوتكم ليكونوا جزءاً من أجمل يوم في حياتهما",

  // ===== دعاء افتتاحي =====
  verse: "اللّهُمَّ اجمعْ بينهما في خيرٍ وبركة، واملأْ أيامَهما سكينةً ومحبةً",

  // ===== نص الدعوة الرسمي =====
  invitationText: "بقلوبٍ تفيض بالسعادة، ندعوكم لحضور ليلة زفافنا ومشاركتنا فرحةَ بدايةِ حياةٍ جديدة. وجودكم بيننا يضفي على هذه الليلة بهاءً لا يُنسى.",

  // ===== عائلتا العروسين =====
  groomParents: "نجل السيّد فارس منصور والسيّدة هالة",
  brideParents: "كريمة السيّد كريم جبار والسيّدة نادية",

  // ===== القاعة =====
  venueName: "قاعة النخيل الملكية",
  venueAddr: "بغداد — شارع فلسطين",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== سهرتنا معاً =====
  program: [
    { time: "٨:٠٠ مساءً", title: "استقبال الأحبة" },
    { time: "٩:٠٠ مساءً", title: "عقد القران" },
    { time: "١٠:٠٠ مساءً", title: "وليمة العشاء" },
    { time: "١١:٣٠ مساءً", title: "الرقص والسهرة" },
  ],

  // ===== ملاحظات مهمة =====
  notes: [
    "نرجو الحضور قبل الموعد بربع ساعة",
    "أبهى الحلل تليق بهذه المناسبة",
    "يسعدنا التقاط الصور معكم، شاركونا الذكريات",
    "الدعوة تشمل العائلة الكريمة",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#رائد_ولمى",
  contactLabel: "",
  contactName: "أبو رائد",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingFamilies: "عائلة منصور  &  عائلة جبار",

  // ===== الصور (اختياري) =====
  // ضع صورك في مجلد assets/ بهذه الأسماء وتظهر تلقائياً بدون تعديل الكود.
  // اتركها كما هي — إن لم توجد الصورة يبقى المشهد المرسوم.
  images: {
    hero: "assets/hero.jpg",      // خلفية الواجهة (ثريا/ستائر/قصر)
    venue: "assets/venue.jpg",    // صورة القاعة
    background: "",                // خلفية كامل الصفحة (اختياري) مثل: "assets/bg.jpg"
  },
};

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  setText("groomName", c.groom);
  setText("brideName", c.bride);
  setText("heroSub", c.heroSub);
  setText("heroDate", [c.dateText, c.timeText].filter(Boolean).join(" • "));
  setText("verseText", c.verse);
  setText("invitationText", c.invitationText);
  setText("groomParents", c.groomParents);
  setText("brideParents", c.brideParents);
  setText("weddingDate", c.dateText);
  setText("weddingTime", c.timeText);
  setText("venueName", c.venueName);
  setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote);
  setText("closingHashtag", c.hashtag);
  setText("closingFamilies", c.closingFamilies);

  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl;
  else if (mapBtn) mapBtn.style.display = "none";

  const mono = document.getElementById("sealMono");
  if (mono) mono.textContent = [firstLetter(c.bride), firstLetter(c.groom)].filter(Boolean).join(" ");
  const coverNames = document.getElementById("coverNames");
  if (coverNames) coverNames.textContent = [c.groom, c.bride].filter(Boolean).join(" & ");

  // ===== صورة العرسين المؤطّرة في الواجهة (تظهر فقط إن وُجدت الصورة) =====
  const _imgs = (WEDDING_CONFIG.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById("heroPhoto");
  const _im = document.getElementById("heroPhotoImg");
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add("is-shown"); };
    _im.onerror = function () { _box.classList.remove("is-shown"); };
    _im.src = _src;
  }

  // ===== خلفية مخصّصة بحواف متلاشية (تظهر فقط إن حُمّلت الصورة بنجاح) =====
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

  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);

  document.title = `دعوة زفاف ${[c.groom, c.bride].filter(Boolean).join(" & ")}`;
}

function setText(id, value) { const el = document.getElementById(id); if (el && value != null) el.textContent = value; }
function firstLetter(name) { return (name || "").trim().charAt(0) || ""; }

/* ---------------- تحميل الصور تلقائياً (إن وُجدت) ---------------- */
function loadImages() {
  const imgs = WEDDING_CONFIG.images || {};
  applyImageIfExists(imgs.venue, (src) => {
    const vp = document.getElementById("venuePhoto");
    const venue = document.querySelector(".venue");
    if (vp) vp.style.backgroundImage = `url("${src}")`;
    if (venue) venue.classList.add("has-photo");
  });
  applyImageIfExists(imgs.background, (src) => {
    document.body.style.backgroundImage = `url("${src}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.backgroundPosition = "center";
  });
}
function applyImageIfExists(src, onload) {
  if (!src) return;
  const img = new Image();
  img.onload = () => onload(src);
  img.src = src;
}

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
  items.forEach((txt) => {
    const li = document.createElement("li");
    li.className = "notes__item";
    li.innerHTML = `<span class="notes__mark" aria-hidden="true">&#10047;</span><span>${txt}</span>`;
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
    link.textContent = c.contactName ? `${c.contactName}` : c.contactPhone;
  } else {
    document.getElementById("contactBox").style.display = "none";
  }
}

/* ---------------- فتح المظروف ---------------- */
function setupEnvelope() {
  const env = document.getElementById("envelope");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  if (!env || !btn || !invite) return;
  btn.addEventListener("click", () => {
    env.classList.add("is-open");
    invite.setAttribute("aria-hidden", "false");
    revealFirst();
    startPetals(26);
    setTimeout(() => { env.style.display = "none"; }, 1700);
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
function pad(n) { return String(n).padStart(2, "0"); }

/* ---------------- بتلات وردية متساقطة ---------------- */
function startPetals(count) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.getElementById("petals");
  if (!layer) return;
  const glyphs = ["❀", "✿", "❁", "·"];
  const colors = ["#d99a8c", "#c2a25c", "#e7b7ab", "#cf8f7f"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "petal";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.color = colors[i % colors.length];
    s.style.fontSize = (9 + Math.random() * 16) + "px";
    s.style.animationDuration = (6 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 5) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  loadImages();
  setupEnvelope();
  setupReveal();
  setupCountdown();
});
