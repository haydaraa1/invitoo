/* ============================================================
   قالب balloons — الإعدادات والتفاعل (عيد ميلاد)
   عدّل بيانات الحفل من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "يوسف",            // اسم المحتفى به (الاسم الكبير)
  bride: "عائلة الجبوري",   // المضيف / العائلة
  celebrant: "يوسف",
  age: 7,
  host: "عائلة الجبوري",

  // تاريخ ووقت الحفل: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-09-12T17:00:00",
  dateText: "يوم السبت، ١٢ أيلول ٢٠٢٦",
  timeText: "الساعة السابعة مساءً",

  heroSub: "نحتفل بعيد ميلاد",

  // ===== التهنئة =====
  verse: "يومٌ مليان فرح — تعالوا نحتفل سوية 🎈",

  // ===== نص الدعوة =====
  invitationText: "بفرحٍ كبير، يسعدنا دعوتكم لمشاركتنا الاحتفال بعيد ميلاد صغيرنا الغالي. حضوركم يرسم البسمة ويزيّن يومنا بالبهجة والفرح.",

  // ===== القاعة =====
  venueName: "حديقة الزوراء",
  venueAddr: "بغداد — اليرموك",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الحفل =====
  program: [
    { time: "٥:٠٠ عصراً", title: "وصول الضيوف والأطفال" },
    { time: "٦:٠٠ مساءً", title: "الضيافة الترفيهية" },
    { time: "٧:٠٠ مساءً", title: "إتمام المراسم وإطفاء الشموع" },
    { time: "٨:٠٠ مساءً", title: "السهرة الختامية والحلويات" },
  ],

  // ===== ملاحظات =====
  notes: [
    "الدعوة موجّهة للعائلة والأطفال",
    "يُرجى الحضور في الموعد لمشاركتنا إتمام المراسم",
    "التصوير مسموح، شاركونا أجمل اللحظات",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#عيد_ميلاد_يوسف",
  contactLabel: "",
  contactName: "أبو يوسف",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)

  images: { hero: "assets/hero.jpg", venue: "assets/venue.jpg" },
};

/* ---------------- أدوات الأرقام العربية ---------------- */
const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function toArabic(s) { return String(s).replace(/[0-9]/g, (d) => AR_DIGITS[+d]); }

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  const celebrant = c.celebrant || "";   // عيد ميلاد: الاسم من celebrant فقط — لا نتراجع لـ groom الزفافي
  const host = c.host || c.bride;

  setText("celebrantName", celebrant || null);
  setText("heroGreeting", celebrant ? `عيد ميلاد ${celebrant}` : null);
  setText("heroDate", [c.dateText, c.timeText].filter(Boolean).join(" • "));
  setText("invitationText", c.invitationText);
  setText("venueDate", c.dateText);
  setText("venueTime", c.timeText);
  setText("venueName", c.venueName);
  setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote);
  setText("closingHashtag", c.hashtag);
  setText("closingHost", host);

  // العمر داخل البالون المميز + سطر تحت الاسم
  const age = c.age;
  if (age != null && age !== "") {
    const badge = document.getElementById("ageBadge");
    if (badge) { badge.textContent = toArabic(age); badge.hidden = false; }
    const line = document.getElementById("ageLine");
    if (line) { line.textContent = `يُتمّ ${toArabic(age)} سنوات`; line.hidden = false; }
  }

  // صورة الطفل في الترويسة — تظهر فقط عند تحميل صورة بنجاح
  const _imgs = (c.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById('heroPhoto');
  const _im = document.getElementById('heroPhotoImg');
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add('is-shown'); };
    _im.onerror = function () { _box.classList.remove('is-shown'); };
    _im.src = _src;
  }

  // صورة القاعة من الزبون — تفتح المكان وتحلّ محلّ الرسمة عند نجاح التحميل فقط
  const _venueSrc = _imgs.venue;
  const _venueBox = document.getElementById('venuePhoto');
  if (_venueBox && _venueSrc) {
    const _vp = new Image();
    _vp.onload = function () {
      _venueBox.style.backgroundImage = 'url("' + _venueSrc + '")';
      _venueBox.classList.add('has-img');
      const _venueArt = document.querySelector('.venue .venue__art');
      if (_venueArt) _venueArt.style.display = 'none';
    };
    _vp.src = _venueSrc;
  }

  // خلفية مخصّصة بحواف متلاشية — تظهر فقط عند تحميل الصورة بنجاح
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

  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl;
  else if (mapBtn) mapBtn.style.display = "none";

  const mono = document.getElementById("coverMono");
  if (mono && celebrant) mono.textContent = celebrant;

  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);

  if (celebrant) document.title = `دعوة عيد ميلاد ${celebrant}`;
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
  items.forEach((txt) => {
    const li = document.createElement("li");
    li.className = "notes__item";
    li.innerHTML = `<span class="notes__mark" aria-hidden="true">&#388066;</span><span>${txt}</span>`;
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

/* ---------------- البريق المتلألئ في الخلفية ---------------- */
function buildSparkles(count) {
  if (reduced()) return;
  const layer = document.getElementById("sparkles");
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "sparkle";
    const size = 3 + Math.random() * 6;
    s.style.width = size + "px";
    s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.animationDuration = (2.5 + Math.random() * 3.5) + "s";
    s.style.animationDelay = (Math.random() * 4) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- بالونات صاعدة ---------------- */
const BALLOON_COLORS = ["#d3e6de", "#e9fff5", "#e2f0ea", "#e6fff4", "#ecfff7", "#daeae3"];
function balloonSVG(color) {
  return `<svg width="100%" height="100%" viewBox="0 0 60 86" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 70 Q26 78 30 86" fill="none" stroke="rgba(108, 150, 136,0.4)" stroke-width="1.2"/>
    <ellipse cx="30" cy="34" rx="24" ry="30" fill="${color}"/>
    <path d="M30 64 l-5 7 h10 z" fill="${color}"/>
    <ellipse cx="22" cy="24" rx="6" ry="9" fill="rgba(255, 255, 255,0.5)"/>
  </svg>`;
}
function launchBalloons(count, opts) {
  if (reduced()) return;
  const layer = document.getElementById("balloonsLayer");
  if (!layer) return;
  const burst = opts && opts.burst;
  for (let i = 0; i < count; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    const size = 34 + Math.random() * 40;
    b.style.width = size + "px";
    b.style.height = size * 1.42 + "px";
    b.style.left = Math.random() * 92 + "%";
    b.style.setProperty("--sway", (Math.random() * 80 - 40) + "px");
    const dur = burst ? (4.5 + Math.random() * 3) : (9 + Math.random() * 7);
    b.style.animationDuration = dur + "s";
    b.style.animationDelay = (burst ? Math.random() * 0.9 : Math.random() * 9) + "s";
    b.innerHTML = balloonSVG(BALLOON_COLORS[i % BALLOON_COLORS.length]);
    layer.appendChild(b);
    if (burst) setTimeout(() => b.remove(), (dur + 1) * 1000);
  }
}

/* ---------------- فتح الغلاف ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    cover.classList.add("is-open");
    invite.setAttribute("aria-hidden", "false");
    revealFirst();
    launchBalloons(18, { burst: true });   // دفعة بالونات تتصاعد عند الفتح
    launchBalloons(7);                      // بالونات هادئة مستمرة في الخلفية
    buildSparkles(36);
    setTimeout(() => { cover.style.display = "none"; }, 1100);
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

/* ---------------- العدّاد التنازلي (أرقام عربية) ---------------- */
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
function pad(n) { return toArabic(String(n).padStart(2, "0")); }
function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  setupCover();
  setupReveal();
  setupCountdown();
});
