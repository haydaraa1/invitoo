/* ============================================================
   قالب midnight — الإعدادات والتفاعل
   عدّل بيانات العرس من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "حسن",
  bride: "آية",

  // تاريخ ووقت العرس: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-11-20T19:00:00",
  dateText: "يوم الجمعة، ٢٠ تشرين الثاني ٢٠٢٦",
  timeText: "الساعة السابعة مساءً",

  heroSub: "بقلوبٍ تفيض محبةً، يدعوانكم إلى ليلةٍ لا تُنسى",

  // ===== دعاء افتتاحي =====
  verse: "اللّهُمَّ بارِكْ لهما في عهدِهما، واجعلْ بينهما مودةً ورحمةً",

  // ===== نص الدعوة الرسمي =====
  invitationText: "نتشرّف بدعوتكم لمشاركتنا هذه المناسبة السعيدة، حيث تبدأ حكايةٌ جديدة بوجود أحبّائنا من حولنا.",

  // ===== عائلتا العروسين =====
  groomParents: "نجل السيّد محمود علي و السيّدة فاطمة",
  brideParents: "كريمة السيّد حسين كاظم و السيّدة زهراء",

  // ===== القاعة =====
  venueName: "قاعة بابل الكبرى",
  venueAddr: "بغداد — شارع فلسطين",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الحفل =====
  program: [
    { time: "٧:٠٠ مساءً", title: "وصول الضيوف" },
    { time: "٨:٠٠ مساءً", title: "إتمام المراسم" },
    { time: "٩:٠٠ مساءً", title: "الضيافة" },
    { time: "١٠:٣٠ مساءً", title: "السهرة الختامية" },
  ],

  // ===== ملاحظات مهمة =====
  notes: [
    "يسعدنا التقاط الصور معكم، شاركونا الذكريات",
    "حضوركم أثمن من أي هدية",
    "يسعدنا التقاط الصور معكم، شاركونا الذكريات",
    "حضوركم أثمن من أي هدية",
  ],

  // ===== الخاتمة =====
  closingNote: "أجمل الذكريات تبدأ بحضوركم",
  hashtag: "#حسن_وآية",
  contactLabel: "",
  contactName: "أبو حسن",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingFamilies: "عائلة علي  &  عائلة كاظم",
};

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  setText("groomName", c.groom);
  setText("brideName", c.bride);

  // صورة العروسين في الترويسة — تظهر فقط عند تحميلها بنجاح
  const _imgs = (c.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById('heroPhoto');
  const _im = document.getElementById('heroPhotoImg');
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add('is-shown'); };
    _im.onerror = function () { _box.classList.remove('is-shown'); };
    _im.src = _src;
  }

  // خلفية اختيارية بحواف متلاشية — تظهر فقط عند تحميلها بنجاح
  const _bg = (c.images && c.images.background);
  ['coverBg','heroBg'].forEach(function(id){
    const el = document.getElementById(id);
    if (el && _bg) { const p = new Image(); p.onload = function(){ el.style.backgroundImage = 'url("' + _bg + '")'; el.classList.add('is-shown'); }; p.onerror = function(){ el.classList.remove('is-shown'); }; p.src = _bg; }
  });

  // صورة القاعة التي رفعها الزبون — تظهر فقط عند تحميلها بنجاح
  const _venue = _imgs.venue;
  const _venueEl = document.getElementById("venuePhoto");
  if (_venueEl && _venue) {
    const p = new Image();
    p.onload = function () {
      _venueEl.style.backgroundImage = 'url("' + _venue + '")';
      _venueEl.classList.add("has-img");
    };
    p.src = _venue;
  }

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

  const mono = document.getElementById("coverMonogram");
  if (mono) mono.textContent = [c.groom, c.bride].filter(Boolean).join(" & ");

  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);

  document.title = `دعوة زفاف ${[c.groom, c.bride].filter(Boolean).join(" & ")}`;
}

function setText(id, value) { const el = document.getElementById(id); if (el && value != null) el.textContent = value; }
function firstLetter(name) { return (name || "").trim().charAt(0) || ""; }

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

/* ---------------- شاشة الغلاف + الدخول ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    cover.classList.add("is-open");
    invite.setAttribute("aria-hidden", "false");
    revealFirst();
    startSparkles(28);
    setTimeout(() => { cover.style.display = "none"; }, 1100);
  }, { once: true });
}

/* ---------------- ظهور الأقسام عند التمرير ---------------- */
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

/* ---------------- بريق متساقط ---------------- */
function startSparkles(count) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.getElementById("sparkles");
  if (!layer) return;
  const glyphs = ["✦", "✧", "✢", "·"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = (8 + Math.random() * 16) + "px";
    s.style.animationDuration = (5 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 5) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  setupCover();
  setupReveal();
  setupCountdown();
});
