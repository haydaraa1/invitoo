/* «محلاها» — ستارة مخملية تُفتح بلمسة على ليلة الحنّة، ثم صفحة الدعوة.
 *
 * الدخولية فيلم واحد (ستارة ← مشهد الحنّة بأغنيته، assets/gate.mp4)، وتُكتب على جدار
 * المشهد «نصوص بداية الدعوة» من المحرّر (content.sceneLines — سطر لكل سطر، حتى أربعة).
 * آخر إطار من الفيلم هو أوّل إطار في المشهد الحيّ (assets/hero.mp4) فلا قطع بينهما.
 *
 * الموسيقى: مشغّل المنصّة يبدأ داخل لمسة الستارة نفسها (__da3waMusicGo) والفيلم صامت —
 * والافتراضية أغنية الدعوة التي خرج منها القالب (assets/song.m4a: هلاهل ثم «عروستنا محلاها»؛
 * طلب كرار ٢٠٢٦-١٠-١٩)، فتُكتب الأسطر على جدار المشهد مع كلماتها. أغنية يختارها الزبون تبدأ باللمسة كذلك.
 *
 * كل نصوص الصفحة من المحرّر وتُكتب بـtextContent (لا HTML): heroSub بيت الافتتاح، verse
 * سطر الترحيب، invitationText نصّ الدعوة (بأسطره)، العروس (أو العروسان، أو coupleLine)،
 * الموعد والمكان والخريطة، notes التنويهات، closingNote الختام.
 */
(() => {
  "use strict";

  /* المشغّل لا يبدأ بأول لمسة — الستارة تسلّمه الأغنية بعد الفيلم */
  window.__da3waMusicManualStart = true;

  /* أسطر المشهد الافتراضية — حين يترك الزبون الحقل فارغاً */
  const SCENE_LINES = ["عروستنا محلاها", "وعلى أمها مغلاها", "ويسلم اللي رباها"];
  /* الجدار الأبيض ينكشف عند ٣٫٩٦ث من الفيلم، فالسطر الأول بعده بقليل؛ والبقية مع كلمات
     الأغنية الافتراضية («على أمها مغلاها» ٦٫٢٥ث، «يسلم اللي رباها» ٩٫٦ث، والرابع ١٣ث — من
     تفريغ الأغنية بالكلمات). الفيلم والأغنية يبدآن باللمسة نفسها */
  const TIMING = { gate: 10.1, lines: [4.36, 6.25, 9.6, 13.0] };

  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const cfg = (window.__INVITE__ && window.__INVITE__.config) || {};
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  const setText = (el, v) => { if (el && v) el.textContent = v; };

  /* ═══ نصوص الصفحة ═══ */
  const sceneLines = text(cfg.sceneLines).split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 4);
  const lineHost = $("heroLines");
  lineHost.replaceChildren(...(sceneLines.length ? sceneLines : SCENE_LINES).map((t) => {
    const span = document.createElement("span");
    span.className = "line";
    span.textContent = t;
    return span;
  }));

  setText($("poem"), text(cfg.heroSub));
  setText($("welcome"), text(cfg.verse));
  setText($("invText"), text(cfg.invitationText));

  const bride = text(cfg.bride), groom = text(cfg.groom);
  const names = text(cfg.coupleLine) || (bride && groom ? `${bride} & ${groom}` : bride || groom);
  if (names) {
    $("names").textContent = names;
    $("names").classList.toggle("is-long", names.length > 9);
  }

  /* ═══ الموعد والمكان ═══ */
  const parse = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso || "");
    return m ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] } : null;
  };
  const when = parse(cfg.date);
  const DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  if (when) {
    $("dayName").textContent = `يوم ${DAYS[new Date(Date.UTC(when.y, when.mo - 1, when.d)).getUTCDay()]}`;
    $("dateNum").textContent = `${when.d}/${when.mo}/${when.y}`;
    $("timeText").textContent = `${when.h % 12 || 12}:${String(when.mi).padStart(2, "0")} ${when.h >= 12 ? "مساءً" : "صباحاً"}`;
  } else {
    /* بلا موعد مضبوط: نصّا التاريخ والوقت كما كتبهما الزبون */
    setText($("dayName"), text(cfg.dateText));
    $("dateNum").textContent = "";
    setText($("timeText"), text(cfg.timeText));
  }
  setText($("venueName"), text(cfg.venueName));
  $("venueAddr").textContent = text(cfg.venueAddr);
  const map = text(cfg.mapUrl);
  if (/^https?:\/\//i.test(map)) { $("mapBtn").href = map; $("mapBtn").hidden = false; }

  /* ═══ العدّ التنازلي — إلى الموعد بتوقيت جهاز الضيف (موعد حضوري بمكانه) ═══ */
  const target = when ? new Date(when.y, when.mo - 1, when.d, when.h, when.mi).getTime() : NaN;
  const pad = (n) => String(n).padStart(2, "0");
  let cdTimer = 0;
  function countdown() {
    const left = target - Date.now();
    if (!Number.isFinite(left) || left <= 0) { $("countdown").hidden = true; clearInterval(cdTimer); return; }
    const s = Math.floor(left / 1000);
    $("cdD").textContent = pad(Math.floor(s / 86400));
    $("cdH").textContent = pad(Math.floor((s % 86400) / 3600));
    $("cdM").textContent = pad(Math.floor((s % 3600) / 60));
    $("cdS").textContent = pad(s % 60);
  }
  countdown();
  cdTimer = setInterval(countdown, 1000);

  /* ═══ التنويهات والختام ═══ */
  const NO_KIDS = '<circle cx="12" cy="12" r="9.5" /><path d="M5.3 5.3l13.4 13.4" /><circle cx="12" cy="8.2" r="1.9" /><path d="M9 17.5v-3.2c0-1.5 1.3-2.6 3-2.6s3 1.1 3 2.6v3.2" />';
  const ROSE = '<path d="M12 20v-7" /><path d="M12 13c-3.2 0-5-2.2-5-5 2.6 0 3.6 1 5 2.6 1.4-1.6 2.4-2.6 5-2.6 0 2.8-1.8 5-5 5z" /><path d="M12 16c-1.6-1.3-3.2-1.6-4.6-1.2M12 17.4c1.4-1 2.8-1.3 4.2-.9" />';
  (Array.isArray(cfg.notes) ? cfg.notes : []).map(text).filter(Boolean).slice(0, 6).forEach((note) => {
    const li = document.createElement("li");
    li.className = "note";
    li.setAttribute("data-reveal", "");
    /* الأيقونة ثابتة من التصميم؛ نصّ التنويه نفسه يُكتب نصّاً */
    li.innerHTML = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${/أطفال|الاطفال|children/i.test(note) ? NO_KIDS : ROSE}</svg><p></p>`;
    li.querySelector("p").textContent = note;
    $("notesList").append(li);
  });
  const closing = text(cfg.closingNote);
  if (closing) { $("closing").textContent = closing; $("closing").hidden = false; }

  /* ═══ أقسام المنصّة: تُحقن بآخر الصفحة، فتُنقل إلى مكانها من البطاقة —
     «احفظ الموعد» تحت الموعد والمكان، وتأكيد الحضور بعد التنويهات والختام ═══ */
  const cal = $("da3wa-cal");
  if (cal) $("details").after(cal);
  const rsvp = $("da3wa-rsvp");
  if (rsvp) $("closing").after(rsvp);

  /* ═══ الستارة ═══ */
  const hero = $("hero");
  const video = $("gateVideo");
  const loop = $("heroLoop");
  const lines = Array.from(lineHost.querySelectorAll(".line"));
  let started = false, finished = false, playing = false, raf = 0, safety = 0, stall = 0;

  /* الفيلم يُحمَّل كاملاً من فتح الصفحة (طلب كرار ٢٠٢٦-١٠-١٩): آيفون لا يحمّل الفيديو قبل
     اللمسة، فعلى إنترنت بطيء كانت الستارة لا تتحرّك ثم تنفتح الصفحة بعد ١٥ث بلا أنيميشن.
     نسخةٌ في الذاكرة (blob) تبدأ فوراً عند اللمسة؛ ومن يلمس قبل اكتمالها يعمل الرابط كما كان */
  if (window.fetch && window.URL && URL.createObjectURL) {
    fetch(video.currentSrc || video.src)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (!b || started) return;
        video.src = URL.createObjectURL(b);
        video.load();
      })
      .catch(() => { /* الرابط العادي يبقى */ });
  }

  /* سطرٌ أطول من الجدار يصغر حتى يسعه (أسطر الزبون بطول ما يكتب) */
  function fitLines() {
    const max = lineHost.clientWidth;
    lines.forEach((el) => {
      el.style.fontSize = "";
      const w = el.scrollWidth;
      if (max && w > max) el.style.fontSize = `${Math.max(0.55, max / w).toFixed(3)}em`;
    });
  }
  fitLines();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLines);
  addEventListener("resize", fitLines);

  function tick() {
    raf = 0;
    if (finished) return;
    const t = video.currentTime || 0;
    lines.forEach((el, i) => { if (t >= TIMING.lines[i]) el.classList.add("on"); });
    raf = requestAnimationFrame(tick);
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(safety);
    clearTimeout(stall);
    if (raf) cancelAnimationFrame(raf);
    body.classList.remove("is-gate");
    body.classList.add("is-open");
    hero.classList.remove("is-starting", "is-loading");
    try { video.pause(); } catch { /* لا شيء */ }
    try { if (window.__da3waMusicGo) window.__da3waMusicGo(); } catch { /* لا شيء */ }
    liveScene();
    watchBar();
    reveal();
  }

  /* شريط «اطلبيه هسة» في الديمو يُحقن أسفل الشاشة فوق «مرّر للأسفل» — يُرفع الزرّ فوقه (كلؤلؤة) */
  const cue = $("scrollCue");
  function liftCue() {
    const bar = $("da3wa-democta");
    cue.style.bottom = bar && bar.offsetHeight ? `calc(${bar.offsetHeight + 14}px + env(safe-area-inset-bottom, 0px))` : "";
  }
  let barWatch = null;
  function watchBar() {
    liftCue();
    const bar = $("da3wa-democta");
    if (bar && !barWatch && "ResizeObserver" in window) { barWatch = new ResizeObserver(liftCue); barWatch.observe(bar); }
  }
  addEventListener("resize", liftCue, { passive: true });

  /* الواجهة حيّة: المشهد المعاد (صامت، فيعمل بلا لمسة) يحلّ محلّ آخر إطار من الدخولية —
     وهو أوّل إطار فيه — ويتوقّف حين تغيب الواجهة عن الشاشة توفيراً للبطارية */
  function liveScene() {
    if (!loop) return;
    const play = () => { const p = loop.play(); if (p && p.catch) p.catch(() => { /* الصورة الثابتة تبقى */ }); };
    play();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else loop.pause(); }, { threshold: 0.05 }).observe(hero);
    }
  }

  function start() {
    if (started) return;
    started = true;
    hero.classList.add("is-starting");
    if (video.readyState < 3) hero.classList.add("is-loading");
    /* داخل اللمسة نفسها: الأغنية بصوتها تبدأ مع الستارة (آيفون لا يسمح بها بعد اللمسة)،
       والفيلم صامت فلا تمنعه سياسة التشغيل التلقائي */
    try { if (window.__da3waMusicGo) window.__da3waMusicGo(); } catch { /* لا شيء */ }
    video.muted = true;
    const p = video.play();
    if (p && p.catch) p.catch(finish);
    /* شبكة أمان لاتصال بطيء: إن لم يبدأ الفيلم خلال ١٥ ثانية تُفتح الدعوة بلا انتظار */
    stall = setTimeout(() => { if (!playing) finish(); }, 15000);
    tick();
  }

  video.addEventListener("playing", () => {
    playing = true;
    hero.classList.remove("is-loading");
    clearTimeout(stall);
    clearTimeout(safety);
    /* نهاية الفيلم تفتح الصفحة؛ والمهلة احتياطٌ إن لم يصل حدث ended (تبويب في الخلفية) */
    safety = setTimeout(finish, (TIMING.gate + 4) * 1000);
  });
  video.addEventListener("ended", finish);
  video.addEventListener("error", () => { if (started) finish(); });
  hero.addEventListener("click", () => { if (!finished) start(); });

  /* ═══ بعد الفتح ═══ */
  function reveal() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }
  addEventListener("scroll", () => { body.classList.toggle("scrolled", scrollY > 40); }, { passive: true });
})();
