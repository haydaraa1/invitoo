/* ============================================================
   ليلة ذهبية — Golden Night Glam (candidate B)
   script.js — fills content, countdown, sequin-curtain cover,
   scroll reveals, guarded images
   ============================================================ */
(function () {
  "use strict";

  /* ---------- config with rich Arabic demo fallback ---------- */
  var WEDDING_CONFIG =
    (typeof window !== "undefined" && window.__INVITE__ && window.__INVITE__.config) || {
      celebrant: "نور",
      age: 25,
      host: "",
      date: "2026-12-11T20:00:00",
      dateText: "الجمعة ١١ كانون الأول ٢٠٢٦",
      timeText: "الثامنة مساءً",
      heroSub: "ندعوكم لمشاركتنا ليلةً من الفرح والضحكات",
      verse: "الأعمار تحلو بالفرح، والفرح يكتمل بلمّة الأحباب",
      invitationText:
        "يسعدنا دعوتكم إلى ليلةٍ مليئة بالأفراح والضحكات لنحتفل معاً بهذه المناسبة الغالية.",
      venueName: "قاعة لورين",
      venueAddr: "بغداد — شارع فلسطين",
      mapUrl: "https://maps.google.com",
      program: [
        { time: "٨:٠٠ مساءً", title: "الترحيب بالضيوف" },
        { time: "٩:٣٠ مساءً", title: "التورتة وإطفاء الشموع" },
        { time: "١٠:٠٠ مساءً", title: "العشاء" },
        { time: "١١:٠٠ مساءً", title: "سهرة وتصوير" }
      ],
      notes: [
        "نرجو الحضور قبل الموعد بربع ساعة",
        "نرجو الحضور قبل الموعد بربع ساعة",
        "يُفضّل الوصول مبكراً لاستقبال الضيوف"
      ],
      closingNote: "امتنانٌ لكم على مشاركتنا هذه الفرحة",
      hashtag: "#احتفال_يوسف",
      contactLabel: "للتواصل والتأكيد",
      contactName: "للتواصل والتأكيد",
      contactPhone: "+9647700000000",
      closingFamilies: "",
      images: { hero: "", venue: "", background: "" }
    };

  var C = WEDDING_CONFIG;

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  /* الخانة المفرَّغة عمداً تُفرِّغ العنصر — النص المكتوب بالقالب مجرد احتياط لخانة لم تُضبط أصلاً */
  function setText(id, val) { var el = $(id); if (el && val != null) el.textContent = val; }
  function hide(el) { if (el) el.hidden = true; }

  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function toArabicDigits(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---------- fill text content ---------- */
  var celebrant = C.celebrant || C.groom || "";
  var host = C.host || "";
  setText("celebrantName", celebrant);
  setText("coverNames", celebrant ? "عيد ميلاد " + celebrant : "");
  setText("heroSub", C.heroSub);
  setText("heroDate", C.dateText);
  setText("verseText", C.verse != null ? C.verse : C.greeting);
  setText("invitationText", C.invitationText);
  setText("weddingDate", C.dateText);
  setText("weddingTime", C.timeText);
  setText("venueName", C.venueName);
  setText("venueAddr", C.venueAddr);
  setText("closingNote", C.closingNote);
  setText("closingHashtag", C.hashtag);
  var contactNameVal = C.contactName != null ? C.contactName : C.contactLabel;
  var contactNameEl = $("contactName");
  if (contactNameEl) {
    if (contactNameVal != null && String(contactNameVal) !== "") contactNameEl.textContent = contactNameVal;
    else contactNameEl.style.display = "none";
  }

  /* ---------- sparkling age (hide row if no age) ---------- */
  var ageEl = $("heroAge"), ageNum = $("ageNum");
  var ageVal = (C.age != null && C.age !== "") ? parseInt(C.age, 10) : NaN;
  if (ageNum && !isNaN(ageVal)) { ageNum.textContent = toArabicDigits(ageVal); }
  else if (ageEl) { ageEl.style.display = "none"; }

  /* ---------- host line + closing (بدعوة من ...) — يُخفى تماماً إن لم يُحدَّد مضيف ---------- */
  var hostText = host ? "بدعوة من " + host : (C.closingFamilies || "");
  var hostLineEl = $("hostLine"), closingFamEl = $("closingFamilies");
  if (hostText) {
    if (hostLineEl) { hostLineEl.hidden = false; hostLineEl.textContent = hostText; }
    if (closingFamEl) { closingFamEl.hidden = false; closingFamEl.textContent = hostText; }
  } else {
    if (hostLineEl) hostLineEl.hidden = true;
    if (closingFamEl) closingFamEl.hidden = true;
  }

  /* ---------- map button ---------- */
  var mapBtn = $("mapBtn");
  if (mapBtn) {
    if (C.mapUrl) { mapBtn.href = C.mapUrl; }
    else { mapBtn.style.display = "none"; }
  }

  /* ---------- contact / whatsapp ---------- */
  var contactBox = $("contactBox");
  var contactLink = $("contactLink");
  var digits = C.contactPhone ? String(C.contactPhone).replace(/[^\d]/g, "") : "";
  if (digits && contactLink) {
    contactLink.href = "https://wa.me/" + digits;
  } else {
    hide(contactBox);
    if (contactBox) contactBox.style.display = "none";
  }

  /* بطاقة مزخرفة بلا نصّ = صندوق ذهبي فارغ. خانة يفرّغها الزبون عمداً يجب ألا
     تترك أثراً — لا نصّ العرض ولا شرطة ولا إطاراً فارغاً. */
  var TEXT_CARDS = [".verse-card", ".invite-card"];
  for (var ci = 0; ci < TEXT_CARDS.length; ci++) {
    var tc = document.querySelector(TEXT_CARDS[ci]);
    if (tc && !tc.textContent.replace(/[\s\u2014\u2013-]/g, "")) tc.style.display = "none";
  }

  /* ---------- program / timeline (تُخفى البطاقة إن كان البرنامج فارغاً) ---------- */
  var timeline = $("timeline");
  if (timeline && (!Array.isArray(C.program) || !C.program.filter(Boolean).length)) {
    var tlCard = timeline.closest ? timeline.closest(".timeline-card") : null;
    if (tlCard) tlCard.style.display = "none";
  }
  if (timeline && Array.isArray(C.program)) {
    var tlHtml = "";
    C.program.forEach(function (p) {
      if (!p) return;
      tlHtml += '<li><span class="tl-time"></span><span class="tl-title"></span></li>';
    });
    timeline.innerHTML = tlHtml;
    var items = timeline.querySelectorAll("li");
    C.program.forEach(function (p, i) {
      if (!p || !items[i]) return;
      items[i].querySelector(".tl-time").textContent = p.time || "";
      items[i].querySelector(".tl-title").textContent = p.title || "";
    });
  }

  /* ---------- notes ---------- */
  var notesList = $("notesList");
  if (notesList && Array.isArray(C.notes)) {
    notesList.innerHTML = "";
    C.notes.forEach(function (n) {
      if (!n) return;
      var li = document.createElement("li");
      li.textContent = n;
      notesList.appendChild(li);
    });
    if (!C.notes.length) {
      var nc = notesList.closest ? notesList.closest(".notes-card") : null;
      if (nc) {
        /* «الملاحظة البارزة» المحقونة داخل القسم تُنقل خارجه قبل إخفائه فلا تختفي معه */
        var note = nc.querySelector("#da3wa-note");
        if (note && nc.parentNode) nc.parentNode.insertBefore(note, nc);
        nc.style.display = "none";
      }
    }
  }

  /* ---------- images: hero + venue (guarded) ---------- */
  var imgs = C.images || {};
  if (imgs.hero) {
    var heroWrap = $("heroPhoto");
    var heroImg = $("heroPhotoImg");
    var probe = new Image();
    probe.onload = function () {
      if (heroImg) { heroImg.src = imgs.hero; }
      if (heroWrap) { heroWrap.hidden = false; }
    };
    probe.onerror = function () { if (heroWrap) heroWrap.hidden = true; };
    probe.src = imgs.hero;
  }
  if (imgs.venue) {
    var venueEl = $("venuePhoto");
    var vProbe = new Image();
    vProbe.onload = function () {
      if (venueEl) {
        venueEl.style.backgroundImage = 'url("' + imgs.venue + '")';
        venueEl.classList.add("has-img");
      }
    };
    vProbe.onerror = function () {};
    vProbe.src = imgs.venue;
  }

  /* ---------- countdown (Arabic-Indic digits) ---------- */
  var target = null;
  if (C.date) {
    var t = new Date(C.date);
    if (!isNaN(t.getTime())) target = t;
  }
  var cdDays = $("cdDays"), cdHours = $("cdHours"),
      cdMins = $("cdMins"), cdSecs = $("cdSecs"),
      cdArrived = $("cdArrived"), countdownEl = $("countdown");

  function renderCountdown() {
    if (!target) return;
    var diff = target.getTime() - Date.now();
    if (diff <= 0) {
      if (countdownEl) countdownEl.style.display = "none";
      if (cdArrived) cdArrived.hidden = false;
      return true;
    }
    var s = Math.floor(diff / 1000);
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    if (cdDays) cdDays.textContent = toArabicDigits(pad2(d));
    if (cdHours) cdHours.textContent = toArabicDigits(pad2(h));
    if (cdMins) cdMins.textContent = toArabicDigits(pad2(m));
    if (cdSecs) cdSecs.textContent = toArabicDigits(pad2(s));
    return false;
  }
  if (target) {
    var done = renderCountdown();
    if (!done) {
      var timer = setInterval(function () {
        if (renderCountdown()) clearInterval(timer);
      }, 1000);
    }
  }

  /* ---------- sequin-curtain open ---------- */
  var cover = $("cover");
  var invite = $("invite");
  var openBtn = $("openBtn");
  var opened = false;

  function openInvite() {
    if (opened) return;
    opened = true;
    // the curtain parts (CSS transforms), the sparkle wave fires,
    // then the whole cover fades out over the revealed hero
    if (cover) cover.classList.add("is-open");
    document.body.classList.remove("locked");
    if (invite) invite.setAttribute("aria-hidden", "false");
    setTimeout(function () {
      if (cover && cover.parentNode) cover.style.display = "none";
      // reveal the hero immediately so nothing feels empty
      var firstReveals = document.querySelectorAll(".reveal");
      if (firstReveals[0]) firstReveals[0].classList.add("is-visible");
      window.scrollTo(0, 0);
    }, 1800);
  }

  function bindOpen(el) {
    if (!el) return;
    el.addEventListener("pointerdown", function (e) { e.preventDefault(); openInvite(); });
    el.addEventListener("click", openInvite);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openInvite(); }
    });
  }
  bindOpen(cover);
  bindOpen(openBtn);
  // مفتاح اختبار: ?autoopen=1 يفتح الستارة تلقائياً (للفحص/لقطات المعرض)
  if (/[?&]autoopen=1/.test(location.search)) setTimeout(openInvite, 600);

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
