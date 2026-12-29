window.__da3waMusicManualStart = true;
/* ↑ أول سطر عمداً: المنصّة لا تربط الأغنية بأول لمسة — القالب يسلّمها بنفسه حين
   يُكتب الكرت بعد الفتح. يجب أن يسبق حقن مشغّل المنصّة.

   ============================================================
   waqar — «وقار»: قالب دعوة رسمي عام (عربي)، نسخة عامّة من الـVIP «المجلس».
   المحتوى من المحرّر (window.__INVITE__.config) بترتيب الكرت:
     دَعْوَة ← الدعاء (verse) ← نصّ الدعوة ← الشعار ← الأسماء ← الأهل
     ← «وذلك بمشيئة الله تعالى يوم …» ← هجري الموافق ميلادي ← الوقت ← القاعة ← الخاتمة.
   الأسماء تتكيّف: عريسٌ وعروس بينهما «&»، أو — إن تُركت العروس فارغة — كرت رجالٍ
   بصيغة المتكلّم «يسرني ويشرفني دعوتكم لحضور زواج ابني» والعريس وحده.
   ============================================================ */

(function () {
  "use strict";

  var INV = window.__INVITE__ || null;
  var CFG = (INV && INV.config) || {};
  /* دعوة حقيقية (إعدادات محقونة) أم ملفّ القالب الخام؟ الخام يُبقي نصوص العرض */
  var LIVE = !!(INV && INV.config);
  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function $(id) { return document.getElementById(id); }
  function txt(v) { return (v == null ? "" : String(v)).trim(); }
  /* البرنامج والتنويهات قد تصل مهرّبة من الخادم — نفكّ الترميز قبل textContent */
  function unesc(s) {
    var t = document.createElement("textarea");
    t.innerHTML = String(s == null ? "" : s);
    return t.value;
  }
  function setText(id, v) { var el = $(id); if (el) el.textContent = v; }
  function show(id, on) { var el = $(id); if (el) el.hidden = !on; }
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function latin(s) { return String(s).replace(/[٠-٩]/g, function (c) { return String(AR.indexOf(c)); }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  /* المقارنة بلا تشكيل ولا تطويل ولا ترقيم */
  function bare(s) { return txt(s).replace(/[ً-ٰٟـ]/g, "").replace(/[،,.؛:!؟?]/g, "").replace(/\s+/g, " ").trim(); }
  var DUA = bare("اللهم بارك لهما وبارك عليهما واجمع بينهما في خير");
  /* نصوص البذرة («بقلوبٍ مفعمةٍ بالفرح…» — starter.ts) لا تُعرض: يبقى نصّ القالب الرسمي */
  var SEED_LEAD = bare("بقلوبٍ مفعمةٍ بالفرح");

  /* ==================== الأسماء والنصّ ==================== */
  var groom = txt(CFG.groom), bride = txt(CFG.bride);
  /* كرت رجال: العروس متروكة فارغة عمداً (نصّ البذرة «اسم العروس» ليس فراغاً — يُعرض ليملأه الزبون) */
  var MEN = LIVE && !!groom && !bride;
  /* نوع الحفل: خطوبة بحقل المناسبة، وعقد القِران والحنّاء بنوعه ضمن الزفاف */
  var EVENT_WORD = CFG.occasion === "engagement" ? "خطوبة"
    : CFG.eventKind === "nikah" ? "عقد قِران"
    : CFG.eventKind === "henna" ? "ليلة الحنّاء" : "زفاف";

  (function fillCard() {
    if (!LIVE) return;
    var verse = txt(CFG.verse);
    var art = $("wqDuaArt");
    var duaBox = art && art.closest ? art.closest(".inv__dua") : null;
    if (!verse) { if (duaBox) duaBox.hidden = true; }
    else if (bare(verse) !== DUA) { if (art) art.parentNode.hidden = true; setText("wqVerse", verse); show("wqVerse", true); }

    var body = txt(CFG.invitationText);
    if (!body || bare(body).indexOf(SEED_LEAD) === 0) {
      body = MEN
        ? "بكُـل التقدير والحُب يسرني ويشرفنـي\nدعوتـكم لحضور " + (EVENT_WORD === "زفاف" ? "زواج" : EVENT_WORD) + " ابنـي"
        : "بكُـل التقدير والحُب نتشرّف بدعوتـكم\nلحضور حفل " + EVENT_WORD;
    }
    setText("wqBody", body);

    setText("wqGroom", groom);
    show("wqGroom", !!groom);
    setText("wqBride", bride);
    show("wqBride", !MEN && !!bride);
    show("wqAmp", !MEN && !!groom && !!bride);
    /* اسمان طويلان لا يتّسعان سطراً واحداً: كلٌّ في سطره و«&» بينهما */
    var names = $("wqNames");
    if (names && !MEN && (groom.length + bride.length > 16)) names.classList.add("is-stacked");
    setText("wqGateNames", MEN || !bride ? groom : groom + " & " + bride);
    show("wqGateNames", !!groom);

    var gf = txt(CFG.groomParents), bf = txt(CFG.brideParents);
    setText("wqGroomFamily", gf);
    show("wqGroomFamily", !!gf);
    setText("wqBrideFamily", bf);
    show("wqBrideFamily", !!bf && !MEN);
    show("wqFamilies", !!gf || (!!bf && !MEN));
  })();

  /* ==================== الموعد: يوم، هجري الموافق ميلادي، وقت ==================== */
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(txt(s));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 19, m[5] ? +m[5] : 0);
    return isNaN(d.getTime()) ? null : d;
  }
  /* تقويم أم القرى بالأرقام كما يُكتب في الكروت: ١٤٤٨/٠٧/٠٨. متصفّحٌ لا يعرفه
     يرجع للميلادي بصمت، فنتحقّق من التقويم المستعمل فعلاً قبل أن نكتبه. */
  function hijriNum(d) {
    try {
      var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", month: "2-digit", day: "2-digit" });
      if (!/islamic/.test(f.resolvedOptions().calendar || "")) return "";
      var p = {};
      f.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      var y = String(p.year || "").replace(/\D/g, "");
      return y && p.month && p.day ? y + "/" + p.month + "/" + p.day : "";
    } catch (e) { return ""; }
  }
  var DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  function clock(d) {
    var h = d.getHours(), m = d.getMinutes();
    return "الساعة " + (h % 12 || 12) + ":" + pad(m) + " " + (h < 12 ? "صباحاً" : "مساءً");
  }

  var EVENT = parseDate(CFG.date);
  (function fillWhen() {
    if (!LIVE) return;
    var d = EVENT;
    var time = txt(CFG.timeText) || (d ? clock(d) : "");
    setText("wqTime", time);
    show("wqTime", !!time);
    if (d) {
      setText("wqDay", DAYS[d.getDay()]);
      var h = hijriNum(d), g = d.getFullYear() + "/" + pad(d.getMonth() + 1) + "/" + pad(d.getDate());
      if (h) { setText("wqHijri", h); setText("wqGreg", g); }
      else { var line = $("wqDateLine"); if (line) line.textContent = g; }
    } else {
      /* بلا موعدٍ صالح: نصّ التاريخ كما كتبه الزبون مكان السطرين */
      var will = $("wqDay");
      if (will && will.parentNode) will.parentNode.hidden = true;
      var dl = $("wqDateLine");
      if (dl) { dl.textContent = txt(CFG.dateText); dl.hidden = !txt(CFG.dateText); }
    }
  })();

  /* ==================== المكان ==================== */
  var MAP_URL = (function () {
    var url = txt(CFG.mapUrl);
    /* رابط البذرة يبحث عن «Baghdad» — زرّ يفتح بغداد لا يعرف قاعة الزبون */
    return LIVE && /^https?:\/\//i.test(url) && !/[?&]query=Baghdad$/i.test(url) ? url : "";
  })();
  (function fillVenue() {
    if (!LIVE) return;
    var name = txt(CFG.venueName), addr = txt(CFG.venueAddr);
    var line = [name, addr].filter(Boolean).join(" — ");
    setText("wqVenueLine", line);
    show("wqVenueLine", !!line);
    setText("wqVenueName", name);
    show("wqVenueName", !!name);
    setText("wqVenueAddr", addr);
    show("wqVenueAddr", !!addr);
    show("wqVenue", !!(name || addr));
  })();
  (function mapLinks() {
    var a = $("wqMap"), ico = $("wqIcoMap");
    if (!MAP_URL) return;
    if (a) { a.href = MAP_URL; a.hidden = false; }
    /* أيقونة الخريطة في الكرت تفتح الموقع مباشرة متى وُجد رابطه */
    if (ico) { ico.href = MAP_URL; ico.target = "_blank"; ico.rel = "noopener"; }
  })();
  /* أيقونة التقويم: إلى بطاقة «احفظ الموعد» إن حقنتها المنصّة، وإلا إلى العدّاد */
  (function calIcon() {
    var ico = $("wqIcoCal");
    if (ico && !$("da3wa-cal")) ico.href = "#wqCount";
  })();

  /* ==================== التنويهات ==================== */
  (function fillNotes() {
    if (!LIVE) return;
    var ul = $("notesList");
    if (!ul) return;
    var notes = Array.isArray(CFG.notes) ? CFG.notes : [];
    ul.innerHTML = "";
    for (var i = 0; i < notes.length; i++) {
      var t = txt(unesc(notes[i]));
      if (!t) continue;
      var li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    }
    ul.hidden = !ul.children.length;
    /* قسم التنويهات لا يحمل غيرها (والملاحظة البارزة تُحقن داخله) — بلا شيء يختفي كلّه */
    show("wqExtras", !ul.hidden || !!$("da3wa-note"));
  })();

  /* ==================== البرنامج ==================== */
  (function fillProgram() {
    var list = $("wqProgram");
    if (!list) return;
    var items = LIVE ? (Array.isArray(CFG.program) ? CFG.program : [])
      : [{ time: "8:00 مساءً", title: "استقبال المدعوين" }, { time: "9:30 مساءً", title: "وليمة العشاء" }, { time: "11:00 مساءً", title: "الزفّة" }];
    list.innerHTML = "";
    for (var i = 0; i < items.length; i++) {
      var it = items[i] || {};
      var title = txt(unesc(it.title)), time = txt(unesc(it.time));
      if (!title && !time) continue;
      var li = document.createElement("li");
      var a = document.createElement("span"); a.className = "prog__title"; a.textContent = title;
      var dots = document.createElement("span"); dots.className = "prog__dots";
      var b = document.createElement("span"); b.className = "prog__time"; b.textContent = latin(time);
      li.appendChild(a); li.appendChild(dots); li.appendChild(b);
      list.appendChild(li);
    }
    show("wqProgBox", list.children.length > 0);
  })();

  /* ==================== الختام والتواصل ==================== */
  (function fillClosing() {
    if (!LIVE) return;
    var note = txt(CFG.closingNote);
    /* نصّ البذرة يكرّر خاتمة الكرت بكلماتٍ أخرى — يظهر ما كتبه الزبون فقط */
    if (note && note !== "حضوركم يزيّن فرحتنا") { setText("wqClosingNote", note); show("wqClosingNote", true); }
    /* توقيع العائلتين — بذرته «عائلة ... & عائلة ...» لا تُعرض */
    var fam = txt(CFG.closingFamilies);
    if (fam && !/\.\.\.|…/.test(fam)) { setText("wqClosingFamilies", fam); show("wqClosingFamilies", true); }
    var digits = latin(txt(CFG.contactPhone)).replace(/[^0-9]/g, "");
    if (!digits) return;
    $("wqContactLink").href = "https://wa.me/" + digits;
    setText("wqContactText", txt(CFG.contactName) || "+" + digits);
    if (txt(CFG.contactLabel)) setText("wqContactLabel", txt(CFG.contactLabel));
    show("wqContact", true);
  })();

  /* الختام بعد أقسام المنصّة (احفظ الموعد، التأكيد) وقبل فوترها — تُحقن كلّها قبل
     </main> على الخادم، أي بعده هو في الترتيب، والسكربت مؤجَّل فهي موجودة الآن */
  (function placeClosing() {
    var main = $("wqCard"), closing = $("wqClosing"), credit = $("da3wa-credit");
    if (!main || !closing) return;
    if (credit && credit.parentNode === main) main.insertBefore(closing, credit);
    else main.appendChild(closing);
  })();

  /* ==================== العدّ التنازلي ==================== */
  (function countdown() {
    var box = $("wqCount");
    if (!box || !EVENT || EVENT.getTime() <= Date.now()) return;
    box.hidden = false;
    var els = [$("wqCD"), $("wqCH"), $("wqCM"), $("wqCS")];
    function tick() {
      var ms = EVENT.getTime() - Date.now();
      if (ms <= 0) { box.hidden = true; clearInterval(iv); return; }
      var s = Math.floor(ms / 1000);
      var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      for (var i = 0; i < 4; i++) if (els[i]) els[i].textContent = String(v[i]);
    }
    var iv = setInterval(tick, 1000);
    tick();
  })();

  /* ==================== ظهور الأقسام مع التمرير ==================== */
  var revealStarted = false;
  function startReveal() {
    if (revealStarted) return;
    revealStarted = true;
    var els = document.querySelectorAll(".rv");
    if (REDUCED || !("IntersectionObserver" in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add("is-in");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) { entries[j].target.classList.add("is-in"); io.unobserve(entries[j].target); }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    for (var k = 0; k < els.length; k++) io.observe(els[k]);
  }

  /* ==================== «مرّر للأسفل» ====================
     يظهر بعد أن يُكتب الكرت (is-read)، ويتنحّى ما دام الضيف نزل عن رأس الصفحة.
     اللمسة تنزل إلى أوّل قسمٍ ظاهر بعد الكرت — التنويهات قد تكون مخفية فلا
     يكفي رابط #wqExtras وحده. */
  (function scrollCue() {
    var cue = $("wqMore");
    if (!cue) return;
    function onScroll() { document.body.classList.toggle("is-scrolled", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cue.addEventListener("click", function (e) {
      var inv = $("wqInv"), next = inv ? inv.nextElementSibling : null;
      while (next && (next.hidden || !next.offsetHeight)) next = next.nextElementSibling;
      if (!next) return;
      e.preventDefault();
      next.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    });
  })();
  function markRead() { document.body.classList.add("is-read"); }

  /* ==================== رنّة الفتح ====================
     مركّبة بـWeb Audio لا ملفّ: رنّة معدنٍ هادئة تخبو حين يلمع الشعار. القناة تُفتح
     داخل لمسة الضيف، وتُعرض للمنصّة كي تعزف عليها أغنيته على آيفون. */
  var actx = null;
  function makeCtx() {
    if (actx) return actx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (e) { return null; }
    window.__da3waAudioCtx = actx;
    /* زرّ الصامت في آيفون يكتم Web Audio — جلسة «playback» تمرّر الصوت */
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* غير مدعوم */ }
    return actx;
  }
  function chime(c, T) {
    try {
      var out = c.createGain();
      out.gain.value = 0.34;
      out.connect(c.destination);
      [[1568, 0.18, 2.6], [2349, 0.12, 2.1], [3136, 0.07, 1.6], [3951, 0.05, 1.3], [4699, 0.035, 1]].forEach(function (p) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(p[1], T + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, T + p[2]);
        o.connect(g); g.connect(out); o.start(T); o.stop(T + p[2] + 0.05);
      });
    } catch (e) { /* الصوت زينة — لا يوقف الدخولية */ }
  }

  function music(fn) {
    try { if (typeof window[fn] === "function") window[fn](); } catch (e) { /* لا أغنية */ }
  }

  /* ==================== البوابة ==================== */
  (function gateFlow() {
    var gate = $("wqGate");
    var lines = document.querySelectorAll("#wqInv .ln");
    for (var i = 0; i < lines.length; i++) lines[i].style.setProperty("--d", (i * 0.2).toFixed(2) + "s");
    if (!gate) { document.body.classList.remove("is-locked", "is-gated"); startReveal(); markRead(); return; }

    var opened = false;
    function at(ms, fn) { setTimeout(fn, ms); }

    /* ينتقل العنصر من البوابة إلى نظيره في الكرت (FLIP) فيتّصل المشهدان */
    function flyTo(src, dst) {
      if (!src || !dst) return;
      var a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
      if (!a.width || !b.width) return;
      var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      src.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + (b.width / a.width) + ")";
    }

    function finish() {
      document.body.classList.remove("is-locked", "is-gated", "is-landing");
      gate.classList.add("is-gone");
      startReveal();
      /* لحظةٌ بعد آخر سطر — كي لا يتزاحم ظهوره مع الكتابة */
      at(REDUCED ? 0 : 700, markRead);
    }

    function open() {
      if (opened) return;
      opened = true;
      gate.setAttribute("aria-label", "الدعوة تُفتح");
      window.scrollTo(0, 0);

      /* داخل اللمسة نفسها: قناة الصوت، وتهيئة الأغنية بصمت — آيفون يشترط اللمسة */
      var c = makeCtx();
      music("__da3waMusicPrime");
      music("__da3waMusicArm");

      if (REDUCED) {
        music("__da3waMusicGo");
        finish();
        return;
      }

      if (c) {
        var go = function () { chime(c, c.currentTime + 0.05); };
        var p = c.resume ? c.resume() : null;
        if (p && p.then) p.then(go, function () {}); else go();
      }
      gate.classList.add("is-shine");
      at(900, function () {
        gate.classList.add("is-flying");
        flyTo($("wqGateEmblem"), $("wqEmblem"));
        flyTo($("wqGateTitle"), $("wqTitle"));
        music("__da3waMusicGo");
      });
      /* وصلا: يُكشف نظيراهما في الكرت تحتهما تماماً، ثم تُكتب بقية الأسطر */
      at(2100, function () {
        document.body.classList.add("is-landing");
        gate.classList.add("is-gone");
        document.body.classList.remove("is-gated");
      });
      at(2100 + lines.length * 200 + 900, finish);
    }

    gate.addEventListener("click", open);
    gate.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  })();
})();
