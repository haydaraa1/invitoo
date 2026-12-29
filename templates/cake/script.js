/* ============================================================
   قالب cake — الإعدادات والتفاعل
   عدّل بيانات عيد الميلاد من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "لين",                 // اسم صاحب/صاحبة عيد الميلاد (الاسم الكبير)
  bride: "عائلة الجبوري",       // العائلة المضيفة
  celebrant: "لين",
  age: 7,                        // العمر (رقم) — اختياري
  host: "عائلة الجبوري",

  // تاريخ ووقت الحفل: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-09-12T17:00:00",
  dateText: "يوم السبت، ١٢ أيلول ٢٠٢٦",
  timeText: "الساعة السابعة مساءً",

  heroSub: "يا هلا بيكم بحفلة عيد الميلاد 🎂",
  verse: "الحلاوة تكتمل بلمّتكم — منتظرينكم نطفي الشموع سوية 🎂",

  // ===== نص الدعوة =====
  invitationText: "بفرحٍ كبير ندعوكم لمشاركتنا الاحتفال بعيد ميلاد غاليتنا لين. تعالوا نُطفئ الشموع، ونمراسم الزفاف، ونصنع معاً ذكرياتٍ حلوة لا تُنسى. حضوركم هو أجمل هديّة.",

  // ===== القاعة =====
  venueName: "قاعة بهجة للمناسبات",
  venueAddr: "بغداد — حي الجامعة",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الحفل =====
  program: [
    { time: "٥:٠٠ عصراً", title: "الترحيب بالضيوف والأطفال" },
    { time: "٥:٤٥ عصراً", title: "تقديم الأفراح والسمر" },
    { time: "٦:٣٠ مساءً", title: "إطفاء الشموع ومراسم الزفاف" },
    { time: "٧:٠٠ مساءً", title: "الأفراح والسمر والحلويات" },
  ],

  // ===== ملاحظات =====
  notes: [
    "يُرجى الحضور في الموعد ليبدأ المرح مع الجميع",
    "هناك ركن ألعاب وهدايا للأطفال",
    "شاركونا التصوير ولحظات الفرح",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#عيد_ميلاد_لين",
  contactLabel: "",
  contactName: "أم لين",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingHost: "بدعوة من عائلة الجبوري",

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
  const greet = c.verse || c.heroSub;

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

  // صورة خلفية اختيارية بحواف متلاشية خلف الغلاف والترويسة — تظهر فقط عند نجاح التحميل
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

  // صورة القاعة التي يرفعها الزبون — تُكشف فقط بعد نجاح تحميلها، وتحلّ محلّ رسمة القاعة
  const _venueSrc = _imgs.venue;
  if (_venueSrc) {
    const vEl = document.getElementById('venuePhoto');
    if (vEl) {
      const vProbe = new Image();
      vProbe.onload = function () {
        vEl.style.backgroundImage = 'url("' + _venueSrc + '")';
        vEl.classList.add('has-img');
        const art = document.querySelector('.venue .venue__art');
        if (art) art.style.display = 'none';
      };
      vProbe.src = _venueSrc;
    }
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
  const marks = ["🎈", "🎁", "🎉", "🧁", ""];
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

/* ---------------- تنقيط متساقط على الغلاف ---------------- */
function buildCoverSprinkles(count) {
  if (reduced()) return;
  const layer = document.getElementById("coverSprinkles");
  if (!layer) return;
  const colors = ["#dbfff0", "#5ed6ac", "#ffb22e", "#dbfff0", "#dbfff0"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.style.left = Math.random() * 100 + "%";
    s.style.background = colors[i % colors.length];
    s.style.height = (10 + Math.random() * 10) + "px";
    s.style.animationDuration = (5 + Math.random() * 5) + "s";
    s.style.animationDelay = (Math.random() * 5) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- إشعال الشموع ثم الفتح ---------------- */
function lightCandlesThenOpen() {
  const cake = document.querySelector(".cakeSvg");
  const candles = document.querySelectorAll(".candle");
  if (cake && candles.length) {
    cake.classList.add("lit");
    if (reduced()) {
      candles.forEach((c) => c.classList.add("is-lit"));
    } else {
      candles.forEach((c, i) => setTimeout(() => c.classList.add("is-lit"), 250 + i * 280));
    }
  }
}

/* ---------------- نفخ الشموع (دخان + بريق) ---------------- */
function blowCandles() {
  const cake = document.querySelector(".cakeSvg");
  if (!cake) return;
  // توليد جسيمات الدخان/البريق داخل كل مجموعة puff
  document.querySelectorAll(".puff").forEach((g) => {
    g.innerHTML = "";
    if (reduced()) return;
    const cols = ["#ffffff", "#ffd24d", "#dbfff0", "#edfbf5"];
    for (let i = 0; i < 5; i++) {
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", (1.2 + Math.random() * 1.8).toFixed(1));
      c.setAttribute("cx", (Math.random() * 10 - 5).toFixed(1));
      c.setAttribute("cy", (-6 - Math.random() * 6).toFixed(1));
      c.setAttribute("fill", cols[i % cols.length]);
      c.style.animationDelay = (Math.random() * 0.25).toFixed(2) + "s";
      g.appendChild(c);
    }
  });
  cake.classList.add("blown");
}

/* ---------------- فتح الغلاف ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    lightCandlesThenOpen();
    const lightDur = reduced() ? 0 : 1150;
    // بعد إشعال الشموع: نفخة لطيفة ثم كشف الدعوة
    setTimeout(() => { blowCandles(); }, lightDur);
    setTimeout(() => {
      cover.classList.add("is-open");
      invite.setAttribute("aria-hidden", "false");
      revealFirst();
      startConfetti(34);
    }, lightDur + (reduced() ? 0 : 500));
    setTimeout(() => { cover.style.display = "none"; }, lightDur + 1700);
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

/* ---------------- كونفيتي عند الفتح ---------------- */
function startConfetti(count) {
  if (reduced()) return;
  const layer = document.getElementById("confetti");
  if (!layer) return;
  const colors = ["#dbfff0", "#5ed6ac", "#ffb22e", "#dbfff0", "#dbfff0", "#7ee3c5"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "conf";
    s.style.left = Math.random() * 100 + "%";
    s.style.background = colors[i % colors.length];
    s.style.width = (6 + Math.random() * 6) + "px";
    s.style.height = (10 + Math.random() * 8) + "px";
    s.style.animationDuration = (5 + Math.random() * 5) + "s";
    s.style.animationDelay = (Math.random() * 4) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  buildCoverSprinkles(26);
  setupCover();
  setupReveal();
  setupCountdown();
});
