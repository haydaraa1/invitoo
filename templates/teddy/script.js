/* ============================================================
   قالب teddy — الإعدادات والتفاعل (أجواء الدباديب اللطيفة)
   عدّل بيانات عيد الميلاد من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "ميرا",                 // اسم صاحب/صاحبة عيد الميلاد (الاسم الكبير — لا يوجد ثنائي)
  bride: "عائلة الزبيدي",        // العائلة المضيفة
  celebrant: "ميرا",
  age: 3,                         // العمر (رقم) — اختياري
  host: "عائلة الزبيدي",

  // تاريخ ووقت الحفل: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-10-17T16:30:00",
  dateText: "يوم السبت، ١٧ تشرين الأول ٢٠٢٦",
  timeText: "الساعة الرابعة والنصف عصراً",

  heroSub: "تعالوا نحتفل بأحلى دبدوب 🧸",
  verse: "فرحتنا تكبر بلمّتكم — منتظرينكم بحفلة الدبدوب 🧸",

  // ===== نص الدعوة =====
  invitationText: "بقلوبٍ مليئة بالحب والفرح، ندعوكم لمشاركتنا الاحتفال بعيد ميلاد صغيرتنا الغالية ميرا. تعالوا نلعب، ونقصّ الكيكة، ونملأ اليوم بالضحك والدباديب والبالونات. حضوركم وأطفالكم أحلى هديّة.",

  // ===== القاعة =====
  venueName: "قاعة دبدوب لاند للأطفال",
  venueAddr: "بغداد — حي المنصور",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الحفل =====
  program: [
    { time: "٤:٣٠ عصراً", title: "استقبال الضيوف والأطفال" },
    { time: "٥:١٥ عصراً", title: "قصّ الكيكة وإطفاء الشموع" },
    { time: "٦:٠٠ مساءً", title: "ألعاب وفقرات ودباديب" },
    { time: "٧:٠٠ مساءً", title: "العشاء والحلويات" },
  ],

  // ===== ملاحظات =====
  notes: [
    "يُرجى الحضور في الموعد ليبدأ المرح مع الجميع",
    "هناك ركن ألعاب ودباديب وهدايا للأطفال",
    "شاركونا التصوير ولحظات الفرح الصغيرة",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#عيد_ميلاد_ميرا",
  contactLabel: "للاستفسار والتأكيد",
  contactName: "أم ميرا",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingHost: "بدعوة من عائلة الزبيدي",

  images: { hero: "assets/hero.jpg", venue: "assets/venue.jpg" },
};

/* ---------------- أرقام عربية-هندية ---------------- */
const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
function toAr(s) { return String(s).replace(/[0-9]/g, (d) => AR_DIGITS[+d]); }

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  const celebrant = c.celebrant || "";   // عيد ميلاد: الاسم من celebrant فقط — لا نتراجع لـ groom الزفافي
  const host = c.host || c.bride;

  setText("celebrantName", celebrant || null);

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

  // خلفية اختيارية بحوافّ ناعمة خلف الغلاف والترويسة — تظهر فقط عند تحميل الصورة بنجاح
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

  // صورة القاعة من الزبون — تنكشف فقط بعد نجاح تحميلها، وتحلّ محلّ الرسم اليدوي
  const _venueSrc = _imgs.venue;
  const _venueBox = document.getElementById('venuePhoto');
  if (_venueBox && _venueSrc) {
    const _vp = new Image();
    _vp.onload = function () {
      _venueBox.style.backgroundImage = 'url("' + _venueSrc + '")';
      _venueBox.classList.add('has-img');
      const card = _venueBox.closest('.venue');
      if (card) card.classList.add('has-photo');
    };
    _vp.src = _venueSrc;
  }

  setText("heroGreet", `عيد ميلاد ${celebrant}`);
  setText("heroDate", [c.dateText, c.timeText].filter(Boolean).join(" • "));
  setText("invitationText", c.invitationText);
  setText("venueDate", c.dateText);
  setText("venueTime", c.timeText);
  setText("venueName", c.venueName);
  setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote);
  setText("closingHashtag", c.hashtag);
  setText("closingHost", c.closingHost || (host ? `بدعوة من ${host}` : ""));

  // العمر — يظهر فقط إن وُجد رقم
  const ageWrap = document.getElementById("ageWrap");
  if (ageWrap) {
    if (c.age != null && !isNaN(parseInt(c.age, 10))) {
      setText("ageNum", toAr(parseInt(c.age, 10)));
      ageWrap.hidden = false;
    } else {
      ageWrap.hidden = true;
    }
  }

  const mapBtn = document.getElementById("mapBtn");
  if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl;
  else if (mapBtn) mapBtn.style.display = "none";

  const mono = document.getElementById("coverMono");
  if (mono && celebrant) mono.textContent = `عيد ميلاد ${celebrant}`;

  buildTimeline(c.program);
  buildNotes(c.notes);
  buildContact(c);
  applyTeddyColor(c.teddyColor);

  if (celebrant) document.title = `دعوة عيد ميلاد ${celebrant}`;
}

/* ---------------- لون الدبدوب (طبيعي/وردي) ---------------- */
function applyTeddyColor(color) {
  if (color !== "pink") return;            // الافتراضي = اللون الطبيعي العسلي
  const stops = {
    furBody: ["#ffd9e8", "#f6a6c6", "#e87fa8"],
    furHead: ["#ffe0ee", "#f8accb", "#ee85ae"],
  };
  Object.keys(stops).forEach((id) => {
    document.querySelectorAll(`#${id} stop`).forEach((s, i) => { if (stops[id][i]) s.setAttribute("stop-color", stops[id][i]); });
  });
  // الآذان واللمسات العسلية الثابتة → وردي (الدبدوب الكبير + الدباديب الصغيرة)
  const swaps = { "#caa06a": "#ec8fb3", "#e8b985": "#ffc6db", "#d2a067": "#ef93b5", "#e0b079": "#f4a8c4" };
  Object.keys(swaps).forEach((from) => {
    document.querySelectorAll(`[fill="${from}"]`).forEach((el) => el.setAttribute("fill", swaps[from]));
  });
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
  const marks = ["🧸", "🎈", "🎁", "🍯", "✨"];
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

/* ---------------- قلوب متصاعدة لطيفة على الغلاف ---------------- */
function buildCoverHearts(count) {
  if (reduced()) return;
  const layer = document.getElementById("coverHearts");
  if (!layer) return;
  const glyphs = ["🧸", "🎈", "💛", "🤎", "🩷", "⭐"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = (12 + Math.random() * 14) + "px";
    s.style.animationDuration = (6 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 6) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- فتح الغلاف: الدبدوب يقفز ثم تنكشف الدعوة ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  const teddy = document.querySelector(".teddySvg");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    if (teddy) teddy.classList.add("is-pop");
    const popDur = reduced() ? 0 : 900;
    setTimeout(() => {
      cover.classList.add("is-open");
      invite.setAttribute("aria-hidden", "false");
      revealFirst();
      startFloaties(30);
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

/* ---------------- دباديب وبالونات تطفو عند الفتح ---------------- */
function startFloaties(count) {
  if (reduced()) return;
  const layer = document.getElementById("floaties");
  if (!layer) return;
  const glyphs = ["🧸", "🎈", "💛", "🤎", "🩷", "⭐", "🎁"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "floaty";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.fontSize = (14 + Math.random() * 16) + "px";
    s.style.animationDuration = (6 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 4) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  buildCoverHearts(22);
  setupCover();
  setupReveal();
  setupCountdown();
});
