/* ============================================================
   قالب garden — الإعدادات والتفاعل
   عدّل بيانات العرس من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  // ===== الأساسيات =====
  groom: "بدر",
  bride: "نور",

  // تاريخ ووقت العرس: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-10-09T18:30:00",
  dateText: "يوم الجمعة، ٩ تشرين الأول ٢٠٢٦",
  timeText: "الساعة السادسة والنصف مساءً",

  heroSub: "يتشرّفان بدعوتكم لحضور احتفالهما ببداية حكايتهما",

  // ===== دعاء افتتاحي =====
  verse: "اللّهُمَّ اجمعْ بينهما في خيرٍ وبركة، واملأْ أيامَهما سكينةً ومحبةً",

  // ===== نص الدعوة الرسمي =====
  invitationText: "في يومٍ يجمعُ المحبةَ والفرحة، ندعوكم لتكونوا معنا في بداية فصلٍ جديد من حياتنا.",

  // ===== عائلتا العروسين =====
  groomParents: "نجل السيّد كريم حسن و السيّدة سناء",
  brideParents: "كريمة السيّد جاسم محمد و السيّدة هدى",

  // ===== القاعة =====
  venueName: "حدائق الريحان",
  venueAddr: "بغداد — المنصور",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  // ===== برنامج الحفل =====
  program: [
    { time: "٦:٣٠ مساءً", title: "استقبال الأحبة" },
    { time: "٧:٣٠ مساءً", title: "عقد القران" },
    { time: "٨:٣٠ مساءً", title: "وليمة العشاء" },
    { time: "١٠:٠٠ مساءً", title: "الرقص والسهرة" },
  ],

  // ===== ملاحظات مهمة =====
  notes: [
    "الالتزام بالموعد يضفي على الحفل بهاءً",
    "الدعوة تشمل العائلة الكريمة",
    "الالتزام بالموعد يضفي على الحفل بهاءً",
    "الدعوة تشمل العائلة الكريمة",
  ],

  // ===== الخاتمة =====
  closingNote: "بوجودكم تكتمل فرحتنا",
  hashtag: "#بدر_ونور",
  contactLabel: "",
  contactName: "أبو بدر",
  contactPhone: "+9647700000000",   // رقم التواصل (واتساب)
  closingFamilies: "عائلة حسن  &  عائلة جاسم",
};

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  setText("groomName", c.groom);
  setText("brideName", c.bride);

  const _imgs = (c.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById('heroPhoto');
  const _im = document.getElementById('heroPhotoImg');
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add('is-shown'); };
    _im.onerror = function () { _box.classList.remove('is-shown'); };
    _im.src = _src;
  }

  // صورة خلفية اختيارية بحواف متلاشية — تظهر فقط عند نجاح التحميل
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

  // صورة القاعة التي يرفعها الزبون — تظهر بعد نجاح التحميل وتحلّ محلّ الرسمة
  const _venue = _imgs.venue;
  const _venueEl = document.getElementById("venuePhoto");
  if (_venueEl && _venue) {
    const vp = new Image();
    vp.onload = function () {
      _venueEl.style.backgroundImage = 'url("' + _venue + '")';
      _venueEl.classList.add("has-img");
      const art = document.querySelector(".venue__art");
      if (art) art.style.display = "none";
    };
    vp.src = _venue;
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

  const mono = document.getElementById("coverMono");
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

/* ---------------- إكليل من الأوراق على الغلاف ---------------- */
function buildWreath() {
  const g = document.querySelector(".wreath__leaves");
  if (!g) return;
  const cx = 110, cy = 110, r = 82;
  const ranges = [[140, 220], [320, 40]];
  ranges.forEach(([from, to]) => {
    for (let a = from; a <= (to < from ? to + 360 : to); a += 12) {
      const ang = (a % 360) * Math.PI / 180;
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang);
      const leaf = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
      leaf.setAttribute("cx", x.toFixed(1));
      leaf.setAttribute("cy", y.toFixed(1));
      leaf.setAttribute("rx", "6");
      leaf.setAttribute("ry", "2.6");
      leaf.setAttribute("transform", `rotate(${(a + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`);
      leaf.setAttribute("opacity", "0.85");
      g.appendChild(leaf);
    }
  });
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
    startLeaves(24);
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

/* ---------------- أوراق متساقطة ---------------- */
function startLeaves(count) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.getElementById("leaves");
  if (!layer) return;
  const glyphs = ["❧", "✿", "❀", "·"];
  const colors = ["#77a696", "#b89e62", "#597d72", "#7a998c"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "leaf";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = Math.random() * 100 + "%";
    s.style.color = colors[i % colors.length];
    s.style.fontSize = (10 + Math.random() * 14) + "px";
    s.style.animationDuration = (6 + Math.random() * 6) + "s";
    s.style.animationDelay = (Math.random() * 5) + "s";
    layer.appendChild(s);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fillContent();
  buildWreath();
  setupCover();
  setupReveal();
  setupCountdown();
});
