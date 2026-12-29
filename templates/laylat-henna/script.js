(function () {
  "use strict";

  var FALLBACK = {
    groom: "علي", bride: "نور", date: "2026-12-18T19:00:00",
    dateText: "السبت، 26 حزيران ٢٠٢٧", timeText: "الساعة السابعة مساءً",
    heroSub: "يتشرّفان بدعوتكم لحضور احتفالهما ببداية حكايتهما",
    verse: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
    invitationText: "يسرّنا أن ندعوكم إلى حفل زفافنا، لنشارككم أجمل لحظات العمر. حضوركم الكريم شرفٌ لنا وزينةٌ لفرحتنا.",
    groomParents: "السيد أحمد عبد الكريم\nالسيدة سعاد محمود",
    brideParents: "السيد محمد جاسم\nالسيدة زهراء علي",
    venueName: "قاعة الوردة البيضاء", venueAddr: "بغداد — الكرادة",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Baghdad",
    program: [
      { time: "٧:٠٠ مساءً", title: "استقبال الأحبة" },
      { time: "٨:٠٠ مساءً", title: "عقد القران" },
      { time: "٩:٠٠ مساءً", title: "وليمة العشاء" }
    ],
    notes: ["نرجو إبلاغنا في حال تعذّر الحضور", "أبهى الحلل تليق بهذه المناسبة"],
    closingNote: "نعتزّ بوجودكم بيننا في هذا اليوم", closingFamilies: "عائلة فارس  &  عائلة رشيد",
    hashtag: "#ليلة_الحنّة", contactLabel: "", contactName: "للتواصل", contactPhone: "+9647700000000"
  };

  var CFG = (window.__INVITE__ && window.__INVITE__.config) || FALLBACK;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var opened = false;

  function byId(id) { return document.getElementById(id); }
  function value(v, fallback) {
    var s = String(v == null ? "" : v).trim();
    return s && s !== "—" ? s : (fallback || "");
  }
  function text(id, v) { var el = byId(id); if (el && v != null) el.textContent = v; }
  function arDigits(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[Number(d)]; }); }
  function pad(n) { return arDigits(String(Math.max(0, n)).padStart(2, "0")); }

  var groom = value(CFG.groom);
  var bride = value(CFG.bride);
  /* الفاصل بين الاسمين «و» افتراضاً؛ دعوةٌ بعينها تطلب «&» فيضعه الخادم في namesJoin */
  var JOIN = " " + (value(CFG.namesJoin) || "و") + " ";
  var names = groom && bride ? groom + JOIN + bride : value(CFG.title) || value(CFG.celebrant) || "ليلة الحنّة";

  function fillContent() {
    ["gateNames", "gateRevealNames", "heroNames"].forEach(function (id) { text(id, names); });
    text("gateRevealDate", value(CFG.dateText));
    text("heroSub", value(CFG.heroSub) || value(CFG.subtitle) || FALLBACK.heroSub);
    text("heroDate", value(CFG.dateText)); text("heroTime", value(CFG.timeText));
    text("verseText", value(CFG.verse) || FALLBACK.verse);
    text("invitationText", value(CFG.invitationText) || FALLBACK.invitationText);
    text("groomParents", value(CFG.groomParents)); text("brideParents", value(CFG.brideParents));
    text("detailDate", value(CFG.dateText) || "—"); text("detailTime", value(CFG.timeText));
    text("venueName", value(CFG.venueName) || "سيُعلن عن المكان قريباً"); text("venueAddr", value(CFG.venueAddr));
    text("closingNote", value(CFG.closingNote) || FALLBACK.closingNote);
    text("closingFamilies", value(CFG.closingFamilies)); text("closingHashtag", value(CFG.hashtag));
    text("contactLabel", value(CFG.contactLabel) || FALLBACK.contactLabel);

    /* صورة القاعة التي يرفعها الزبون: لا تُكشف إلا بعد تحميلها فعلاً،
       فرابطٌ معطوب يترك بطاقة الموعد والمكان كما هي — لا إطار فارغ ولا فراغ. */
    var im = CFG.images || {};
    if (im.venue) {
      var vEl = byId("venuePhoto");
      if (vEl) {
        var vProbe = new Image();
        vProbe.onload = function () {
          vEl.style.backgroundImage = 'url("' + im.venue + '")';
          vEl.classList.add("has-img");
        };
        vProbe.src = im.venue;
      }
    }

    var map = byId("mapButton");
    if (map) { if (value(CFG.mapUrl)) map.href = CFG.mapUrl; else map.style.display = "none"; }
    var phone = value(CFG.contactPhone).replace(/[^0-9]/g, "");
    var contact = byId("contactLink");
    if (contact && phone) {
      contact.href = "https://wa.me/" + phone;
      contact.target = "_blank";
      contact.rel = "noopener";
      contact.textContent = value(CFG.contactName) || value(CFG.contactPhone);
    } else if (byId("contactBox")) byId("contactBox").style.display = "none";

    buildProgram(Array.isArray(CFG.program) ? CFG.program : []);
    buildNotes(Array.isArray(CFG.notes) ? CFG.notes : []);
    /* الخادم يضع عنواناً بلغة الدعوة، وهذا السطر يدهسه — فيلزمه تفريع على اللغة
       وإلا رجع التبويب عربياً على دعوة كردية بمجرّد أن يمتلئ الاسمان. */
    if (groom && bride) {
      var ku = document.documentElement.lang === "ckb";
      document.title = (ku ? "بانگهێشتی شەوی حەنا " : "دعوة ليلة حنّة ") + groom + JOIN + bride;
    }
  }

  function buildProgram(items) {
    var list = byId("programList"), section = byId("programSection");
    if (!list) return;
    if (!items.length) { if (section) section.style.display = "none"; return; }
    list.innerHTML = "";
    items.forEach(function (item) {
      var row = document.createElement("div"); row.className = "timeline__row";
      var time = document.createElement("span"); time.className = "timeline__time"; time.textContent = value(item.time);
      var dot = document.createElement("span"); dot.className = "timeline__dot"; dot.setAttribute("aria-hidden", "true");
      var title = document.createElement("span"); title.className = "timeline__title"; title.textContent = value(item.title);
      row.append(time, dot, title); list.appendChild(row);
    });
  }

  function buildNotes(items) {
    var list = byId("notesList"), section = byId("notesSection");
    if (!list) return;
    /* «الملاحظة البارزة» تحقنها المنصّة داخل هذا القسم قبل القائمة — ننقلها خارجه
       قبل إخفائه، وإلا اختفت معه حين لا تكون هناك ملاحظات عادية */
    if (!items.length) {
      if (section) {
        var injected = section.querySelector("#da3wa-note");
        if (injected && section.parentNode) section.parentNode.insertBefore(injected, section);
        section.style.display = "none";
      }
      return;
    }
    list.innerHTML = "";
    items.forEach(function (note) { var li = document.createElement("li"); li.textContent = value(note); list.appendChild(li); });
  }

  function setupCountdown() {
    var at = new Date(value(CFG.date)).getTime();
    if (!Number.isFinite(at)) return;
    var timer;
    function tick() {
      var diff = at - Date.now();
      if (diff <= 0) {
        if (byId("countdown")) byId("countdown").hidden = true;
        if (byId("countdownArrived")) byId("countdownArrived").hidden = false;
        if (timer) clearInterval(timer);
        return;
      }
      text("cdDays", pad(Math.floor(diff / 86400000)));
      text("cdHours", pad(Math.floor((diff % 86400000) / 3600000)));
      text("cdMinutes", pad(Math.floor((diff % 3600000) / 60000)));
      text("cdSeconds", pad(Math.floor((diff % 60000) / 1000)));
    }
    tick(); timer = setInterval(tick, 1000);
  }

  function setupReveal() {
    var items = document.querySelectorAll(".creveal");
    if (!("IntersectionObserver" in window) || REDUCED) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    items.forEach(function (el) { observer.observe(el); });
  }

  function startPetals() {
    if (REDUCED) return;
    var host = byId("petals");
    if (!host || host.dataset.ready) return;
    host.dataset.ready = "1";
    var glyphs = ["❧", "•", "❦", "•", "❧"];
    for (var i = 0; i < 15; i++) {
      var p = document.createElement("span"); p.className = "petal"; p.textContent = glyphs[i % glyphs.length];
      p.style.left = (3 + Math.random() * 94) + "%";
      p.style.fontSize = (9 + Math.random() * 12) + "px";
      p.style.animationDuration = (9 + Math.random() * 7) + "s";
      p.style.animationDelay = (-Math.random() * 13) + "s";
      p.style.setProperty("--drift", (-40 + Math.random() * 80) + "px");
      host.appendChild(p);
    }
  }

  function revealInvite() {
    var gate = byId("gate"), invite = byId("invite");
    document.body.classList.remove("locked");
    if (invite) { invite.classList.add("is-visible"); invite.setAttribute("aria-hidden", "false"); }
    if (gate) gate.classList.add("is-done");
    setupReveal(); startPetals();
    /* شبكة أمان لا أكثر: الأغنية انطلقت مع الضغطة أعلاه؛ هذا النداء يعمل فقط
       إن كانت لم تنطلق (دخل الضيف بمهلة «يُجهَّز اللحن…» والمشغّل ما جهز) */
    if (window.__da3waMusicGo) { try { window.__da3waMusicGo(); } catch (_) {} }
    setTimeout(function () { if (gate) gate.style.display = "none"; }, 1150);
  }

  function openInvite(event) {
    if (event) event.stopPropagation();
    if (opened) return;
    opened = true;
    var gate = byId("gate"), video = byId("introVideo"), button = byId("openButton");
    if (gate) gate.classList.add("is-playing");
    if (button) button.disabled = true;
    /* بطلب كرار: الأغنية مسموعة من لحظة الضغطة نفسها فترافق انفتاح الستارة —
       لا تهيئة صامتة ثم رفع صوت عند الكشف. النداء داخل معالج الضغطة يجعله
       لمسةً حقيقية فيقبله آيفون، و«يُجهَّز اللحن…» ضمن جاهزية المشغّل قبلها. */
    if (window.__da3waMusicGo) { try { window.__da3waMusicGo(); } catch (_) {} }
    if (!video || REDUCED) { setTimeout(revealInvite, REDUCED ? 80 : 420); return; }

    var done = false;
    function finish() { if (done) return; done = true; revealInvite(); }

    /* التوقيتات نسبةً إلى طول المقطع لا بأرقام ثابتة: أي إعادة قصّ للفيديو
       كانت تُسقط لوحة الأسماء بصمت (رقم ٥٫٦ الثابت لا يتحقّق بمقطع أقصر). */
    function dur() { return Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 4.4; }
    video.addEventListener("timeupdate", function () {
      if (gate && video.currentTime >= dur() - 0.9) gate.classList.add("is-revealing");
    });
    video.addEventListener("ended", function () { setTimeout(finish, 700); }, { once: true });
    video.addEventListener("error", finish, { once: true });

    /* «لحظة…» تظهر فقط إن تأخّر التشغيل بعد الضغطة — لا قبلها */
    var waiting = setTimeout(function () { text("openLabel", "لحظة…"); }, 600);
    video.addEventListener("playing", function () { clearTimeout(waiting); }, { once: true });

    var play = video.play();
    if (play && play.catch) play.catch(finish);
    /* الفيديو يبقى شفّافاً حتى يُعرض أول إطار منه فعلاً (is-live): بين play() وأول إطار
       يرسم آيفون طبقة الفيديو سوداء لجزء من الثانية فوق الملصق — وخلفيةٌ خلفه لا تنفع. */
    (function revealOnFirstFrame(v) {
      var live = false;
      function go() { if (live) return; live = true; v.classList.add("is-live"); }
      if (typeof v.requestVideoFrameCallback === "function") v.requestVideoFrameCallback(go);
      else v.addEventListener("timeupdate", function onTime() { if (v.currentTime > 0.03) { v.removeEventListener("timeupdate", onTime); go(); } });
      v.addEventListener("playing", function () { setTimeout(go, 700); }, { once: true });   /* احتياط إن لم يُبلَّغ عن الإطار */
    })(video);
    setTimeout(finish, Math.ceil(dur() * 1000) + 3200);
  }

  /* أشرطة المنصّة (شريط الديمو، جرّب، زرّ الموسيقى) تُحقن أسفل الشاشة بعد
     القالب فتغطّي زرّ الفتح ومؤشّر التمرير — نقيس الموجود فعلاً ونرفع بقدره. */
  function measureBottomBars() {
    var h = 0;
    ["da3wa-democta", "da3wa-trybar", "da3wa-music"].forEach(function (id) {
      var el = byId(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.height > 4 && r.bottom > window.innerHeight - 8) h = Math.max(h, r.height);
    });
    document.documentElement.style.setProperty("--lh-bars", h ? h + 8 + "px" : "0px");
  }

  /* «يُجهَّز اللحن…»: مشغّل يوتيوب يجهز بعد ٤ ثوانٍ فأكثر بينما الضيف يضغط خلال
     ثانية-ثلاث. حتى يجهز نكتب تحت الزرّ تلميحاً بالانتظار — من يصبر تنطلق أغنيته
     مع ضغطته نفسها (لمسة حيّة يقبلها آيفون) — بسقف ٨ ثوانٍ. دعوة بلا موسيقى —
     لا زرّ مشغّل محقوناً — لا تلميح إطلاقاً، ومعها لقطات المعرض من الخادم الساكن.
     ⚠️ الزرّ لا يُعطَّل أبداً ولا يتغيّر نصّه: كان يُعطَّل طوال الانتظار فتُبتلع
     ضغطة الضيف المتعجّل بصمت، وتصل لمسته مستمعَ الموسيقى على المستند فتنطلق
     الأغنية بلا أن تُفتح الدعوة — فيظنّ الزرّ معطوباً ويضغط ثانيةً بعد حين
     (شكوى ٢٠٢٦-٠٩-٢٢). الآن كل ضغطة تفتح فوراً؛ وإن لم يجهز المشغّل بعدُ تلحق
     الأغنية بأول لمسة تالية (شبكة أمان المشغّل rearmOnGesture). */
  function holdForMusic(button) {
    if (!button || !byId("da3wa-music") || window.__da3waMusicReady) return;
    var hint = document.querySelector(".gate__hint");
    var original = hint ? hint.textContent : "";
    if (hint) hint.textContent = "يُجهَّز اللحن… وبإمكانكم الفتح الآن";
    var startedAt = Date.now();
    var timer = setInterval(function () {
      if (!window.__da3waMusicReady && Date.now() - startedAt < 8000 && !opened) return;
      clearInterval(timer);
      if (opened) return;
      if (hint) hint.textContent = original;
    }, 150);
  }

  function prepareGate() {
    var video = byId("introVideo"), button = byId("openButton");
    /* الزرّ فعّال فوراً: iOS يتجاهل preload قبل لمسة المستخدم، فانتظار
       canplay كان يحبس الضيف خلف زرٍّ معطّل حتى مهلة الخمس ثوانٍ.
       (انتظار الموسيقى أعلاه أمرٌ آخر: مقيّد بسقف ولا علاقة له بالفيديو.) */
    if (video) video.load();
    if (button) {
      button.addEventListener("pointerdown", function (event) { event.stopPropagation(); });
      button.addEventListener("touchstart", function (event) { event.stopPropagation(); }, { passive: true });
      button.addEventListener("click", openInvite);
      holdForMusic(button);
    }
    measureBottomBars();
    [400, 1200, 2500].forEach(function (ms) { setTimeout(measureBottomBars, ms); });
    window.addEventListener("resize", measureBottomBars);
    if (/[?&]autoopen=1/.test(location.search)) {
      var auto = setInterval(function () { if (button && !button.disabled) { clearInterval(auto); button.click(); } }, 200);
    }
  }

  fillContent();
  setupCountdown();
  prepareGate();
})();
