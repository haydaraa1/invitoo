/* ============================================================
   قالب starlit — الإعدادات والتفاعل
   عدّل بيانات العرس من WEDDING_CONFIG في الأسفل فقط.
   ============================================================ */

const WEDDING_CONFIG = (typeof window!=="undefined" && window.__INVITE__ && window.__INVITE__.config) || {
  groom: "عدنان",
  bride: "ريم",

  // تاريخ ووقت العرس: YYYY-MM-DDTHH:MM:SS (نظام 24 ساعة) — لازم مستقبلي
  date: "2026-12-18T19:00:00",
  dateText: "السبت، 20 تموز ٢٠٢٧",
  timeText: "الساعة السابعة مساءً",

  verse: "اللّهُمَّ اجعلْ بينهما أُلفةً لا تزول، وارزقْهما ذرّيةً صالحةً",
  invitationText: "تحت سماءٍ مرصّعةٍ بالنجوم، نتشرّف بدعوتكم لمشاركتنا أجمل لحظات حياتنا في حفل زفافنا. حضوركم شرفٌ لنا وبهجةٌ تكتمل بها فرحتنا.",

  groomParents: "نجل السيّد عبد الله والسيّدة أمل",
  brideParents: "كريمة السيّد علي والسيّدة فاطمة",

  venueName: "قاعة اللؤلؤ للاحتفالات",
  venueAddr: "بغداد — حي البنوك",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",

  program: [
    { time: "٧:٠٠ مساءً", title: "استقبال الأحبة" },
    { time: "٨:٠٠ مساءً", title: "عقد القران" },
    { time: "٩:٠٠ مساءً", title: "وليمة العشاء" },
    { time: "١٠:٣٠ مساءً", title: "الرقص والسهرة" },
  ],

  notes: [
    "الالتزام بالموعد يضفي على الحفل بهاءً",
    "الدعوة تشمل العائلة الكريمة",
    "الالتزام بالموعد يضفي على الحفل بهاءً",
    "الدعوة تشمل العائلة الكريمة",
  ],

  closingNote: "نعتزّ بوجودكم بيننا في هذا اليوم",
  hashtag: "#عدنان_وريم",
  contactLabel: "",
  contactName: "أبو عدنان",
  contactPhone: "+9647700000000",
  closingFamilies: "عائلة سعيد  &  عائلة جبار",

  images: { hero: "assets/hero.jpg", venue: "assets/venue.jpg" },
};

/* ---------------- تعبئة المحتوى ---------------- */
function fillContent() {
  const c = WEDDING_CONFIG;
  setText("groomName", c.groom); setText("brideName", c.bride);
  setText("heroDate", [c.dateText, c.timeText].filter(Boolean).join(" • "));
  setText("verseText", c.verse); setText("invitationText", c.invitationText);
  setText("groomParents", c.groomParents); setText("brideParents", c.brideParents);
  setText("weddingDate", c.dateText); setText("weddingTime", c.timeText);
  setText("venueName", c.venueName); setText("venueAddr", c.venueAddr);
  setText("closingNote", c.closingNote); setText("closingHashtag", c.hashtag);
  setText("closingFamilies", c.closingFamilies);
  const mapBtn = document.getElementById("mapBtn"); if (mapBtn && c.mapUrl) mapBtn.href = c.mapUrl;
  else if (mapBtn) mapBtn.style.display = "none";
  const mono = document.getElementById("coverMono"); if (mono) mono.textContent = [c.groom, c.bride].filter(Boolean).join(" & ");
  buildTimeline(c.program); buildNotes(c.notes); buildContact(c);
  document.title = `دعوة زفاف ${[c.groom, c.bride].filter(Boolean).join(" & ")}`;

  const _imgs = (WEDDING_CONFIG.images) || {};
  const _src = _imgs.hero;
  const _box = document.getElementById("heroPhoto");
  const _im = document.getElementById("heroPhotoImg");
  if (_box && _im && _src) {
    _im.onload = function () { _box.classList.add("is-shown"); };
    _im.onerror = function () { _box.classList.remove("is-shown"); };
    _im.src = _src;
  }

  const _bg = _imgs.background;
  const _cbg = document.getElementById("coverBg");
  if (_cbg && _bg) {
    const _p = new Image();
    _p.onload = function () { _cbg.style.backgroundImage = `url("${_bg}")`; _cbg.classList.add("is-shown"); };
    _p.onerror = function () { _cbg.classList.remove("is-shown"); };
    _p.src = _bg;
  }
}
function setText(id, v) { const el = document.getElementById(id); if (el && v != null) el.textContent = v; }
function firstLetter(n) { return (n || "").trim().charAt(0) || ""; }
function buildTimeline(items) { const ul = document.getElementById("timeline"); if (!ul || !Array.isArray(items)) return; ul.innerHTML = ""; items.forEach((it) => { const li = document.createElement("li"); li.className = "timeline__item"; li.innerHTML = `<span class="timeline__dot"></span><span class="timeline__time">${it.time}</span><span class="timeline__title">${it.title}</span>`; ul.appendChild(li); }); }
function buildNotes(items) { const ul = document.getElementById("notesList"); if (!ul || !Array.isArray(items)) return; ul.innerHTML = ""; items.forEach((t) => { const li = document.createElement("li"); li.className = "notes__item"; li.innerHTML = `<span class="notes__mark">&#10047;</span><span>${t}</span>`; ul.appendChild(li); });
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
function buildContact(c) { const link = document.getElementById("contactLink"); const label = document.querySelector(".contact__label"); if (label && c.contactLabel) label.textContent = c.contactLabel; if (!link) return; if (c.contactPhone) { link.href = `https://wa.me/${c.contactPhone.replace(/[^0-9]/g, "")}`; link.target = "_blank"; link.rel = "noopener"; link.textContent = c.contactName || c.contactPhone; } else { document.getElementById("contactBox").style.display = "none"; } }

/* ---------------- الصور ---------------- */
function loadImages() {
  const im = WEDDING_CONFIG.images || {};
  applyImg(im.venue, (s) => { const el = document.getElementById("venuePhoto"); const v = document.querySelector(".venue"); if (el) el.style.backgroundImage = `url("${s}")`; if (v) v.classList.add("has-photo"); });
}
function applyImg(src, cb) { if (!src) return; const i = new Image(); i.onload = () => cb(src); i.src = src; }

/* ---------------- النجوم ---------------- */
function buildStars(n) {
  const layer = document.getElementById("stars"); if (!layer) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.className = "star";
    const sz = 1 + Math.random() * 2.4;
    s.style.width = s.style.height = sz + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.setProperty("--tw", (2 + Math.random() * 4) + "s");
    s.style.animationDelay = (Math.random() * 5) + "s";
    layer.appendChild(s);
  }
}

/* ---------------- كوكبة القلب ---------------- */
function buildConstellation() {
  const path = document.getElementById("cline");
  const g = document.getElementById("cstars");
  if (!path || !g) return;
  const N = 12, pts = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([100 + x * 5.2, 88 - y * 5.0]);
  }
  path.setAttribute("d", "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + " Z");
  pts.forEach((p, i) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", p[0].toFixed(1)); c.setAttribute("cy", p[1].toFixed(1)); c.setAttribute("r", "2.6");
    c.setAttribute("class", "cstar");
    c.style.transformBox = "fill-box"; c.style.transformOrigin = "center";
    c.style.animationDelay = (0.5 + i * 0.18) + "s";
    g.appendChild(c);
  });
}

/* ---------------- الشهب ---------------- */
function shootStar(topPct, leftPct, delay) {
  const layer = document.getElementById("shooting"); if (!layer || reduced()) return;
  const s = document.createElement("div"); s.className = "shoot shoot--go";
  s.style.top = topPct + "%"; s.style.left = leftPct + "%"; s.style.animationDelay = delay + "s";
  layer.appendChild(s);
  setTimeout(() => s.remove(), 1400 + delay * 1000);
}

/* ---------------- الفتح ---------------- */
function setupCover() {
  const cover = document.getElementById("cover");
  const invite = document.getElementById("invite");
  const btn = document.getElementById("openBtn");
  const hero = document.querySelector(".hero");
  if (!cover || !btn || !invite) return;
  btn.addEventListener("click", () => {
    shootStar(18, 70, 0); shootStar(30, 90, 0.35); shootStar(12, 55, 0.7);
    setTimeout(() => {
      cover.classList.add("is-open");
      invite.setAttribute("aria-hidden", "false");
      if (hero) hero.classList.add("play");
      ambientShooting();
    }, 480);
    setTimeout(() => { cover.style.display = "none"; }, 1700);
  }, { once: true });
}
function ambientShooting() {
  if (reduced()) return;
  setInterval(() => {
    if (document.hidden) return;
    shootStar(5 + Math.random() * 30, 60 + Math.random() * 35, 0);
  }, 6000);
}

/* ---------------- ظهور ---------------- */
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("is-visible")); return; }
  const obs = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); } }); }, { threshold: 0.12 });
  items.forEach((el) => obs.observe(el));
}

/* ---------------- العدّاد ---------------- */
function setupCountdown() {
  const target = new Date(WEDDING_CONFIG.date).getTime(); if (isNaN(target)) return;
  const els = { days: el("cdDays"), hours: el("cdHours"), mins: el("cdMins"), secs: el("cdSecs") };
  const cd = document.getElementById("countdown"); const arrived = document.getElementById("cdArrived"); const prev = {};
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) { if (cd) cd.hidden = true; if (arrived) arrived.hidden = false; clearInterval(t); return; }
    set(els.days, pad(Math.floor(diff / 86400000)), "d"); set(els.hours, pad(Math.floor((diff % 86400000) / 3600000)), "h");
    set(els.mins, pad(Math.floor((diff % 3600000) / 60000)), "m"); set(els.secs, pad(Math.floor((diff % 60000) / 1000)), "s");
  }
  function set(node, val, k) { if (!node || prev[k] === val) return; prev[k] = val; node.textContent = val; if (reduced()) return; node.classList.remove("flip"); void node.offsetWidth; node.classList.add("flip"); }
  const t = setInterval(tick, 1000); tick();
}
function el(id) { return document.getElementById(id); }
function pad(n) { return String(n).padStart(2, "0"); }
function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

document.addEventListener("DOMContentLoaded", () => {
  fillContent(); loadImages(); buildStars(72); buildConstellation();
  setupCover(); setupReveal(); setupCountdown();
});
