(function () {
  "use strict";
  /* قالب «بجعة العنّاب» العامّ (نسخة من تصميم VIP بالاسم نفسه) يقرأ محرّر الزبون كاملاً: الأسماء، الدعاء، نصّ الدعوة، الموعد، القاعة،
     البرنامج، التنويهات، التواصل والختام — ما يُكتب يظهر كما كُتب، وكل خانة فارغة تختفي بسطرها. والبذرة (نصوص المحرّر
     الجاهزة) لا تظهر: مكانها صياغة التصميم لنوع الحفل (زفاف، خطوبة، حنّة، عقد قِران). الموسيقى وتأكيد الحضور والتقويم
     والملاحظة البارزة أقسام المنصّة نفسها. */
  /* الأغنية تبدأ لحظة اللمس (تأخّرت ثوانيَ على الآيفون حين سلّمتها المنصّة وحدها): التصميم يسلّمها بنفسه، ويفتح قناة
     صوت (AudioContext) بالتحميل فتفكّ المنصّة ترميز الملف أثناء الدخولية (music.ts loadBuffer) وتعزفه عليها فوراً
     بلا انتظار الشبكة. قبل أن يكتمل الفكّ يعزف عنصر الصوت العادي ضمن اللمسة نفسها. */
  window.__da3waMusicManualStart = true;
  const $ = (id) => document.getElementById(id);
  const body = document.body, env = $("env");
  let audioCtx = null;
  (function makeCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { audioCtx = new AC(); } catch { return; }
    window.__da3waAudioCtx = audioCtx;
    /* جلسة «playback»: تُسمع الأغنية والآيفون على الصامت */
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* غير مدعوم */ }
  })();
  const wake = () => { if (audioCtx && audioCtx.state === "suspended") { try { audioCtx.resume(); } catch { /* الصوت زينة */ } } };
  let musicAsked = false;
  /* التسليم بعد أن تستيقظ القناة: تسليمٌ وهي نائمة يجعل المنصّة تشغّل عنصر الصوت ثم تقطعه حين تلتقط القناة الأغنية،
     فيرفض العنصرُ تشغيله المقطوع وتُسجَّل الأغنية «متوقفة» وهي تعزف — فتعرض الأسطوانة «شغّلوا» ولمستها تضاعف الصوت */
  function startMusic() {
    if (musicAsked) return; musicAsked = true;
    let done = false;
    const go = () => { if (done) return; done = true; try { if (typeof window.__da3waMusicGo === "function") window.__da3waMusicGo(); } catch { /* الموسيقى زينة */ } };
    if (!audioCtx || audioCtx.state === "running") { go(); return; }
    try { const p = audioCtx.resume(); if (p && p.then) p.then(go, go); else go(); } catch { go(); }
    /* قناةٌ لا تستيقظ (متصفّح متعثّر): المسار العادي بعد لحظة */
    setTimeout(go, 400);
  }
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const config = (window.__INVITE__ && window.__INVITE__.config) || {};

  const text = (v) => (v == null ? "" : String(v)).replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
  const line = (v) => text(v).replace(/\s+/g, " ");
  /* البرنامج والتنويهات تصل مُهرَّبة (escHtml في adapter.ts) — عكسُه الدقيق هنا ثم textContent */
  const ENT = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  const decode = (v) => text(String(v == null ? "" : v).replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => ENT[e]));
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; return el; };
  const showIf = (id, on) => { const el = $(id); if (el) el.hidden = !on; };
  const arabic = (v) => String(v).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  const SVG = "http://www.w3.org/2000/svg";
  const make = (tag, cls, txt) => { const el = document.createElement(tag); if (cls) el.className = cls; if (txt != null) el.textContent = txt; return el; };
  function useIcon(id, cls, box) {
    const svg = document.createElementNS(SVG, "svg"), use = document.createElementNS(SVG, "use");
    svg.setAttribute("class", cls); svg.setAttribute("viewBox", box); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    use.setAttribute("href", `#${id}`); use.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", `#${id}`);
    svg.appendChild(use);
    return svg;
  }

  /* ───── نوع الحفل: سطر الدعوة فوق الاسمين، وعنوان الصفحة، وخاتمة الحكاية ───── */
  const KIND = {
    wedding: { invite: "إلى حفل زفافنا", title: "دعوة زفاف", night: "ليلة زفافنا" },
    engagement: { invite: "إلى حفل خطوبتنا", title: "دعوة خطوبة", night: "حفل خطوبتنا" },
    henna: { invite: "إلى ليلة الحنّة", title: "ليلة حنّة", night: "ليلة الحنّة" },
    nikah: { invite: "إلى عقد قِراننا", title: "دعوة عقد قِران", night: "عقد قِراننا" },
  };
  const kind = KIND[config.eventKind === "henna" || config.eventKind === "nikah" ? config.eventKind : config.occasion === "engagement" ? "engagement" : "wedding"];

  /* نصوص البذرة الجاهزة (الخطوبة والزفاف) تُعامل كخاناتٍ فارغة — للتصميم صياغته */
  const SEEDS = new Set([
    "يتشرّفان بدعوتكم لمشاركتهما فرحة الخطوبة", "يتشرّفان بدعوتكم لمشاركتهما فرحة العمر",
    "بقلوبٍ مفعمةٍ بالفرح، نتشرّف بدعوتكم لحضور حفل خطوبتنا.", "بقلوبٍ مفعمةٍ بالفرح، نتشرّف بدعوتكم لحضور حفل زفافنا.",
    "على بركة الله، وبأطيب الأمنيات، تمّت الخطوبة", "حضوركم يزيّن فرحتنا",
  ]);
  const own = (v) => { const t = text(v); return SEEDS.has(t) ? "" : t; };

  /* ───── الأسماء (العروس أولاً إن طلبها الزبون) ───── */
  const groom = line(config.groom), bride = line(config.bride);
  const pair = config.brideFirst === true ? [bride, groom] : [groom, bride];
  const names = pair.filter(Boolean);
  if (!names.length) names.push("اسم العروس");
  const [first, second = ""] = names;
  set("firstName", first); set("secondName", second);
  showIf("secondName", Boolean(second)); showIf("namesAmp", Boolean(second));
  /* على الظرف الاسمان بالواو، وفي البطاقة «&» الذهبية كالمرجع */
  set("envNames", second ? `${first} و ${second}` : first);
  const joined = second ? `${first} & ${second}` : first;
  set("storySign", joined); set("bannerNames", joined);
  document.title = `${kind.title} ${joined}`;

  /* ───── أحرف ختم الشمع: «monogram» إن ضُبط للدعوة، وإلا أول حرفٍ لاتيني من كل اسم ─────
     يُسقط اللقب و«ال» التعريف، ثم يقابل الحرف العربي بنظيره اللاتيني الشائع (كما في «ختم العقيق») */
  const LAT = { "ا": "A", "أ": "A", "إ": "E", "آ": "A", "ب": "B", "ت": "T", "ث": "T", "ج": "J", "ح": "H", "خ": "K", "د": "D", "ذ": "Z", "ر": "R", "ز": "Z", "س": "S", "ش": "S", "ص": "S", "ض": "D", "ط": "T", "ظ": "D", "ع": "A", "غ": "G", "ف": "F", "ق": "Q", "ك": "K", "ل": "L", "م": "M", "ن": "N", "ه": "H", "و": "W", "ي": "Y", "ى": "Y", "ئ": "Y", "ؤ": "W", "گ": "G", "چ": "C", "پ": "P", "ڤ": "V", "ک": "K", "ی": "Y" };
  const TITLES = /^(?:(?:ال)?(?:سيد|سيدة|دكتور|دكتورة|مهندس|مهندسة|حاج|حاجة|شيخ|استاذ|أستاذ|استاذة|أستاذة|طبيب|طبيبة|محامي|محامية|ملازم|نقيب|رائد|عقيد)|د|م|أ)\.?\s+/;
  /* اسمٌ ما زال على بذرة المحرّر لا يُعطي حرفاً */
  const PLACEHOLDER = /^اسم (?:العريس|العروس|الخطيب|الخطيبة)$/;
  function initial(name) {
    let n = line(name).replace(/[ً-ْـ]/g, "");
    if (PLACEHOLDER.test(n)) return "";
    for (let i = 0; i < 3 && TITLES.test(n); i++) n = n.replace(TITLES, "");
    const latinFirst = n.match(/[A-Za-z]/);
    if (latinFirst && n.search(/[A-Za-z]/) === n.search(/\S/)) return latinFirst[0].toUpperCase();
    n = n.replace(/^ال(?=[ء-ي]{2,})/, "");
    const ch = n.match(/[ء-يپچڤکگی]/);
    return ch ? LAT[ch[0]] || "" : "";
  }
  let mono = line(config.monogram);
  if (!mono) { const a = initial(first), b = second ? initial(second) : ""; mono = a && b ? `${a}&${b}` : a; }
  else if (/^[A-Za-z]{2}$/.test(mono)) mono = `${mono[0]}&${mono[1]}`.toUpperCase();
  const monoParts = mono.match(/^(.+?)\s*&\s*(.+)$/);
  document.querySelectorAll("[data-mono]").forEach((el) => {
    el.textContent = "";
    if (!monoParts) { el.textContent = mono; return; }
    el.append(make("b", "", monoParts[1]), make("i", "", "&"), make("b", "", monoParts[2]));
  });

  /* ───── سطر الدعوة فوق الاسمين: ما كتبه الزبون في «النصّ تحت الأسماء»، وإلا «أنتم مدعوّون» لنوع الحفل ───── */
  const sub = own(config.heroSub);
  if (sub) set("kicker", sub);
  else { const k = $("kicker"); k.textContent = "أنتم مدعوّون"; k.append(document.createElement("br"), kind.invite); }

  /* ───── الموعد ───── */
  function parseEvent(value) {
    if (typeof value !== "string") return null;
    const m = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})?)?$/i);
    if (!m) return null;
    const date = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4] || "00"}:${m[5] || "00"}:${m[6] || "00"}${m[7] || ""}`);
    return Number.isFinite(date.getTime()) ? { date, allDay: !m[4] } : null;
  }
  const event = parseEvent(config.date);
  const pad = (n) => String(n).padStart(2, "0");
  const DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
  const dateText = text(config.dateText);
  /* اسم الشهر كما كتبه الزبون (ديسمبر مثلاً) أولى من التقويم العراقي: الكلمتان قبل السنة */
  const monthWords = (dateText.match(/([ء-ي]+(?: (?:الأول|الثاني))?) [٠-٩\d]{4}/) || [])[1];
  let longDate = dateText;
  if (event) {
    const d = event.date;
    longDate = `${DAYS[d.getDay()]} ${arabic(d.getDate())} ${monthWords || MONTHS[d.getMonth()]} ${arabic(d.getFullYear())}`;
    try {
      const h = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", { day: "numeric", month: "long", year: "numeric" }).format(d);
      set("whenHijri", h.replace(/\s*هـ\s*$/, " هجرية"));
    } catch { /* المتصفّح بلا تقويم هجري: السطر يختفي */ }
  }
  const time = text(config.timeText);
  set("cardDate", longDate); showIf("cardDate", Boolean(longDate));
  set("cardTime", time); showIf("cardTime", Boolean(time));
  set("whenDate", longDate); showIf("whenDate", Boolean(longDate));
  set("whenTime", time); showIf("whenTime", Boolean(time));
  showIf("whenHijri", Boolean($("whenHijri").textContent));
  showIf("when", Boolean(longDate || time));
  set("whenTitle", line(config.dateKicker) || "موعد الحفل");
  showIf("whenTitle", config.showDateKicker !== false);

  /* ───── الصور من المحرّر، كلٌّ في إطاره المسمّى (template-media.ts bajaa) ─────
     «صورة العرسان» للبيضاوي العنّابي، وخانات «صور الدعوة» بمواضعها: بطانة الظرف (نصفاها في اللسان والظهر)، ثم العاجي،
     ثم صورة العدّاد، ثم إطار التأكيد.
     الخانة الفارغة "" تُبقي صورة القالب في مكانها */
  const images = config.images || {};
  const upload = (id, src) => { if (!src) return; const p = $(id); p.src = src; p.classList.add("is-upload"); };
  upload("ovalPhoto", images.hero);
  const frames = Array.isArray(config.photos) ? config.photos : [];
  upload("liningFlap", frames[0]); upload("liningBack", frames[0]);
  ["creamPhoto", "bannerImg", "rsvpPhoto"].forEach((id, i) => upload(id, frames[i + 1]));
  if (images.venue) { $("venueImg").src = images.venue; showIf("venueImg", true); }

  /* ───── المكان ───── */
  const venue = text(config.venueName), addr = text(config.venueAddr);
  set("cardVenue", venue); showIf("cardVenue", Boolean(venue));
  set("cardAddr", addr); showIf("cardAddr", Boolean(addr));
  /* الخريطة وزرّها: رابط الزبون أولاً. رابط البذرة بحثٌ عامّ عن بغداد لا يدلّ الضيف على شيء، فما دام
     في المحرّر يُبحث عن اسم القاعة وعنوانها؛ وقبل أن يُكتبا يبقى هو كي لا يختفي القسم من المسودّة. */
  const place = `${venue} ${addr}`.replace(/اسم القاعة|المدينة — العنوان/g, " ").replace(/\s+/g, " ").trim();
  let link = "";
  try { const u = new URL(String(config.mapUrl || "")); if (u.protocol === "https:") link = u.href; } catch { /* لا رابط صالح */ }
  const seedLink = /[?&]query=(Baghdad|Erbil)$/i.test(link);
  /* رابطٌ ليس خرائط جوجل (share.google رابط بحثٍ لا يُفكّ إلى موقع): زرّه يفتح الرابط
     كما هو، والخريطة تحته تُرسم بالبحث عن اسم القاعة وعنوانها */
  const mapsLink = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/|maps\.app\.goo\.gl\/|goo\.gl\/)/i.test(link);
  const useSearch = Boolean(place) && (!link || seedLink || !mapsLink);
  const map = !link || seedLink ? (place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : "") : link;
  function showMap(src) {
    const frame = $("venueFrame"), f = document.createElement("iframe");
    f.src = src; f.loading = "lazy"; f.title = "موقع الحفل على الخريطة";
    f.setAttribute("referrerpolicy", "no-referrer-when-downgrade"); f.setAttribute("allowfullscreen", "");
    frame.appendChild(f); frame.hidden = false;
  }
  if (useSearch) showMap(`https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=15&hl=ar&output=embed`);
  else if (config.mapEmbed) showMap(config.mapEmbed);
  /* الرابط المختصر لا يكشف وجهته إلا بطلب لجوجل: تفكّه المنصّة بعد التحميل */
  else if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(link)) {
    fetch(`/api/map-embed?hl=ar&u=${encodeURIComponent(link)}`).then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && typeof d.src === "string" && d.src.indexOf("https://maps.google.com/maps?") === 0) showMap(d.src); })
      .catch(() => {});
  }
  set("venueName", venue); showIf("venueName", Boolean(venue));
  set("venueAddr", addr); showIf("venueAddr", Boolean(addr));
  const mapEl = $("venueMap");
  if (map) mapEl.href = map; else mapEl.hidden = true;
  showIf("where", Boolean(venue || addr || map || images.venue));

  /* ───── ورقة الحكاية: الدعاء ونصّ الدعوة من المحرّر، وإلا حكايةٌ تنتهي بنوع الحفل ───── */
  const verse = own(config.verse);
  set("verse", verse); showIf("verse", Boolean(verse));
  const STORY = `كلُّ حكايةٍ جميلة تبدأ بلقاء.\n\nبدأت حكايتنا بنظرةٍ وابتسامة، ثم حديثٍ لم نُرِد له أن ينتهي.\n\nومع الأيام صار اللقاءُ يقيناً، وبنينا حكايتنا بالمودّة والرحمة والكثير من الحبّ.\n\nواليوم نخطو معاً إلى فصلها الأجمل.\n\nويسعدنا أن تشاركونا ${kind.night}، ليلةً لا تكتمل فرحتها إلا بكم.`;
  const story = own(config.invitationText) || STORY;
  const storyBox = $("storyText");
  story.split(/\n\s*\n/).filter(Boolean).forEach((st) => {
    const p = document.createElement("p");
    st.split("\n").forEach((l, i) => { if (i) p.appendChild(document.createElement("br")); p.appendChild(document.createTextNode(l)); });
    storyBox.appendChild(p);
  });

  /* ───── البرنامج: شارةٌ لكل فقرة، ورسمُها من كلماتها ───── */
  const program = (Array.isArray(config.program) ? config.program : [])
    .map((p) => ({ time: decode(p && p.time), title: decode(p && p.title) })).filter((p) => p.time || p.title);
  const ICONS = [[/حن(?:ّ|ة|اء|ه)/, "ic-henna"], [/عشاء|غداء|بوفيه|طعام|ضياف/, "ic-dinner"], [/رقص|سهر|دي ?جي|dj|أغان|اغان|موسيق/i, "ic-dance"],
    [/كيك|كعك|تورت|حلو/, "ic-cake"], [/زف|دبك|طبل|دف|عراض/, "ic-drum"], [/خاتم|خواتم|شبك|ملك|عقد/, "ic-rings"], [/استقبال|وصول|حضور|ترحيب|بدء|بداية/, "ic-arch"]];
  const iconFor = (t, i) => (ICONS.find(([re]) => re.test(t)) || [0, ["ic-arch", "ic-henna", "ic-dinner", "ic-dance"][i % 4]])[1];
  const LINK = "M8,4C40,40 96,20 112,54C124,80 96,96 88,76C80,56 120,52 150,78C178,102 210,112 242,136";
  const list = $("programList");
  program.forEach((p, i) => {
    const li = make("li", "bj-badge"); li.setAttribute("data-reveal", "");
    const img = make("img"); img.src = "./assets/badge.webp"; img.alt = ""; img.width = 460; img.height = 493; img.loading = "lazy"; img.decoding = "async";
    const inn = make("div", "bj-badge-in");
    if (p.time) inn.append(make("b", "bj-badge-time", p.time));
    inn.append(useIcon("ic-sprig", "bj-badge-sprig", "0 0 60 30"), useIcon(iconFor(p.title, i), "bj-badge-icon", "0 0 120 80"));
    if (p.title) inn.append(make("p", "bj-badge-title", p.title));
    const foot = make("p", "bj-badge-foot");
    foot.append(useIcon("ic-heart", "bj-heart-ic", "0 0 20 18"), document.createTextNode("برنامج الليلة"));
    inn.append(foot);
    li.append(img, inn);
    if (i < program.length - 1) {
      const svg = document.createElementNS(SVG, "svg"), path = document.createElementNS(SVG, "path");
      svg.setAttribute("class", "bj-link"); svg.setAttribute("viewBox", "0 0 250 140"); svg.setAttribute("aria-hidden", "true");
      path.setAttribute("d", LINK); path.setAttribute("pathLength", "1");
      svg.appendChild(path); li.appendChild(svg);
    }
    list.appendChild(li);
  });
  showIf("program", program.length > 0);
  /* بلا برنامج: القلب يقود إلى الموعد والمكان */
  if (!program.length) $("heartLink").href = "#extras";

  /* ───── التنويهات والتواصل والختام ───── */
  const notes = (Array.isArray(config.notes) ? config.notes : []).map(decode).filter(Boolean);
  const notesList = $("notesList");
  notes.forEach((n) => { const li = document.createElement("li"); li.textContent = n; notesList.appendChild(li); });
  /* الملاحظة البارزة تُحقن فوق #notesList (highlight.ts)، وتبقى ولو خلت التنويهات */
  const highlight = $("da3wa-note");
  showIf("notesList", notes.length > 0);
  showIf("notes", notes.length > 0 || Boolean(highlight));
  set("contactLabel", line(config.contactLabel) || "");
  let anyContact = false;
  [["contactName", "contactPhone", "contact1"], ["contactName2", "contactPhone2", "contact2"]].forEach(([n, p, row]) => {
    const phone = line(config[p]);
    set(n, line(config[n]));
    const a = set(p, phone);
    if (a && phone) a.href = `tel:${phone.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d+]/g, "")}`;
    showIf(row, Boolean(phone)); anyContact = anyContact || Boolean(phone);
  });
  showIf("contact", anyContact);
  const closing = own(config.closingNote) || "امتنانٌ لكم على مشاركتنا هذه الفرحة";
  set("closingNote", closing);
  /* بذرة المحرّر «عائلة ...  &  عائلة ...» لا تظهر للضيف قبل أن تُملأ */
  const fam = /\.{3}/.test(String(config.closingFamilies)) ? "" : text(config.closingFamilies);
  set("closingFamilies", fam); showIf("closingFamilies", Boolean(fam));
  const tag = line(config.hashtag).replace(/^#*/, "");
  set("hashtag", tag ? `#${tag}` : ""); showIf("hashtag", Boolean(tag));

  /* ───── أقسام المنصّة في أماكنها ─────
     تُحقن عند نهاية الصفحة: التأكيد تحت بيضاويّه، و«احفظ الموعد» تحت الموعد، والباقي في الورقة الأخيرة، والتوقيع آخر شيء */
  const rsvp = $("da3wa-rsvp"); if (rsvp) $("rsvpSlot").appendChild(rsvp);
  const cal = $("da3wa-cal");
  if (cal) { if (event) { $("saveDate").appendChild(cal); showIf("saveDate", true); } else cal.remove(); }
  const end = $("closing"), slot = $("platformSlot");
  Array.from(end.parentNode.children).slice(Array.from(end.parentNode.children).indexOf(end) + 1).forEach((el) => {
    if (el.id !== "da3wa-credit" && el.tagName !== "SCRIPT") slot.appendChild(el);
  });
  /* بلا قسم تأكيد (أُغلق أو انتهى موعده): بطاقة التأكيد في الكولاج تقود إلى الموعد بدل قسمٍ فارغ */
  if (!rsvp) { document.querySelector(".bj-rsvpcard").href = "#extras"; showIf("rsvpSlot", false); }

  /* ───── العدّاد على شريط النهر ───── */
  let cdTimer = 0;
  function tick() {
    const left = event ? event.date.getTime() - Date.now() : 0;
    showIf("countdown", left > 0);
    if (left <= 0) { clearInterval(cdTimer); cdTimer = 0; return; }
    const s = Math.floor(left / 1000);
    set("cdDays", arabic(Math.floor(s / 86400))); set("cdHours", arabic(pad(Math.floor(s / 3600) % 24)));
    set("cdMinutes", arabic(pad(Math.floor(s / 60) % 60))); set("cdSeconds", arabic(pad(s % 60)));
  }
  function startCountdown() { clearInterval(cdTimer); tick(); if (event && event.date.getTime() > Date.now() && !document.hidden) cdTimer = setInterval(tick, 1000); }
  startCountdown();
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearInterval(cdTimer); cdTimer = 0; } else startCountdown(); });

  /* ───── الملاءمة: الاسمان في البطاقة يصغران حتى يسعهما سطرهما، ونصّ الحكاية حتى يسع ورقتها ─────
     يُعاد القياس حين يصل الخطّ — القياس بالخطّ البديل يخدع */
  function fit() {
    const namesEl = $("names"), card = namesEl.parentNode;
    namesEl.style.removeProperty("--bj-fs");
    const spans = [$("firstName"), $("secondName")];
    for (let fs = 92; fs >= 40; fs -= 2) {
      namesEl.style.setProperty("--bj-fs", fs);
      if (spans.every((s) => s.hidden || s.scrollWidth <= card.clientWidth + 1) && card.scrollHeight <= card.clientHeight + 1) break;
    }
    /* الاسمان سطراً واحداً على لسان الظرف */
    const envNames = $("envNames");
    envNames.style.removeProperty("--bj-efs");
    for (let fs = 50; fs >= 26 && envNames.scrollWidth > envNames.clientWidth + 1; fs -= 2) envNames.style.setProperty("--bj-efs", fs);
    const box = $("storyIn");
    for (let fs = 15.5; fs >= 10.5; fs -= 0.5) { storyBox.style.setProperty("--bj-st", fs); if (box.scrollHeight <= box.clientHeight + 1) break; }
  }

  /* ───── الظهور مع التمرير ───── */
  function startReveal() {
    const reveal = Array.from(document.querySelectorAll("[data-reveal]"));
    if ("IntersectionObserver" in window && !motion.matches) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
      reveal.forEach((el) => io.observe(el));
    } else reveal.forEach((el) => el.classList.add("in"));
  }

  /* ═════ نصٌّ على قوس، كلمةً كلمة ═════
     textPath في سفاري (iOS) يرصف الحروف العربية منفصلةً ومعكوسة («قوع لى ا…»)، فلا SVG للنصّ المقوّس:
     كل كلمة span مستقلّة تبقى حروفها موصولة، وتدور حول مركز القوس. «frown» قوسٌ مركزه تحته (أعلى الأسطوانة)،
     و«smile» قوسٌ مركزه فوقه (تحت الظرف). الكلمة الأولى يميناً — اتجاه القراءة. المقاسات بالبكسل المحلي
     (offsetWidth لا يتأثّر بتحجيم الظرف في الدخولية). */
  function arcText(host, words) {
    if (!host) return;
    /* النصّ يُحفظ من أول رسم: بعده صار كلماتٍ في spans بلا مسافات بينها، فقراءة textContent في إعادة الرسم (وصول
       خطٍّ آخر — خطوط شريط الديمو مثلاً) كانت تلصق الجملة كلمةً واحدة */
    if (typeof words === "string") host.dataset.text = words;
    else if (!host.dataset.text) host.dataset.text = host.textContent.trim();
    const list = host.dataset.text.trim().split(/\s+/);
    host.textContent = "";
    const spans = list.map((w) => host.appendChild(make("span", "", w)));
    const W = host.offsetWidth, H = host.offsetHeight, frown = host.dataset.arc === "frown";
    if (!W) return;
    /* الأسطوانة: دائرة نصف قطرها ٣٥٪ من عرضها حول مركزها؛ التلميح: قوسٌ عمقه ٧٪ من عرضه */
    const r = frown ? W * 0.35 : W * 1.3, cx = W / 2, cy = frown ? H / 2 : H * 0.42 - r;
    const gap = parseFloat(getComputedStyle(host).fontSize) * 0.32;
    const widths = spans.map((s) => s.offsetWidth), total = widths.reduce((a, b) => a + b, 0) + gap * (spans.length - 1);
    let run = 0;
    spans.forEach((s, i) => {
      const mid = run + widths[i] / 2; run += widths[i] + gap;
      /* زاوية الكلمة من منتصف القوس: الأولى يميناً */
      const a = ((total / 2 - mid) / r) * (frown ? 1 : -1);
      s.style.left = `${(cx - widths[i] / 2).toFixed(1)}px`;
      s.style.top = `${(cy - s.offsetHeight / 2).toFixed(1)}px`;
      s.style.transform = `rotate(${a.toFixed(4)}rad) translateY(${(frown ? -r : r).toFixed(1)}px)`;
    });
  }
  const arcs = () => document.querySelectorAll(".bj-arc").forEach((el) => arcText(el));

  /* ═════ الأسطوانة: واجهة مشغّل المنصّة ═════
     المشغّل يبدأ الأغنية بأول لمسة على الصفحة — وهي لمسة الظرف. الأسطوانة تدور ما دام يعزف، ولمستها تضغط زرّه.
     لمستها لا تصل إلى مستمع «أول لمسة» في المستند — وإلا شغّلها هو ثم أوقفها الزرّ */
  /* مشغّل المنصّة يُحقن بعد هذا السكربت (آخر الصفحة)، فيُربط حين يكتمل المستند */
  const vinyl = $("vinyl");
  function hookMusic() {
    const platformMusic = $("da3wa-music");
    if (!platformMusic || vinyl.dataset.hooked) return;
    vinyl.dataset.hooked = "1";
    const paintRecord = () => {
      const playing = platformMusic.textContent.indexOf("🔊") > -1;
      vinyl.classList.toggle("is-playing", playing);
      vinyl.setAttribute("aria-pressed", String(playing));
      vinyl.setAttribute("aria-label", playing ? "إيقاف الموسيقى" : "تشغيل الموسيقى");
      arcText($("vinylText"), playing ? "أوقفوا الموسيقى" : "شغّلوا الموسيقى");
    };
    vinyl.hidden = false;
    paintRecord();
    new MutationObserver(paintRecord).observe(platformMusic, { childList: true, characterData: true, subtree: true });
    vinyl.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
    vinyl.addEventListener("click", (e) => { e.stopPropagation(); platformMusic.click(); });
  }
  hookMusic();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookMusic);

  /* ═════ الدخولية: الظرف مغلقاً في وسط الشاشة، ولمسةٌ تقلب لسانه ثم يصعد إلى مكانه في الكولاج ═════ */
  let opened = false, placedOnce = false;
  /* موضع الظرف المغلق: جسمه (لا لسانه المفتوح فوقه) في وسط الشاشة بعرض ٨٤٪ منها */
  function center() {
    if (opened) return;
    env.style.transition = "none"; env.style.transform = "none";
    const r = env.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    const k = Math.min(vw * 0.84, 470) / r.width;
    const tx = vw / 2 - (r.left + r.width * 0.5 * k), ty = vh * 0.5 - (r.top + r.height * 0.7 * k);
    env.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
    void env.offsetWidth; env.style.removeProperty("transition");
  }
  function finish() {
    if (placedOnce) return; placedOnce = true;
    body.classList.add("is-placed");
    env.classList.remove("is-closed", "is-opening"); env.classList.add("is-open");
    env.removeAttribute("role"); env.removeAttribute("tabindex"); env.setAttribute("aria-label", "الظرف مفتوحاً");
    env.style.transform = "none";
    body.classList.remove("bj-locked");
    fit(); startReveal();
  }
  function open() {
    if (opened) return; opened = true;
    startMusic();
    window.scrollTo(0, 0);
    if (motion.matches) { finish(); return; }
    env.classList.add("is-opening");
    setTimeout(() => env.classList.add("is-open"), 520);
    setTimeout(() => { env.classList.add("is-flying"); env.style.transform = "none"; body.classList.add("is-placed"); }, 1350);
    setTimeout(() => { env.classList.remove("is-flying"); finish(); }, 2700);
  }

  fit();
  const refit = () => { fit(); arcs(); center(); };
  if (document.fonts) { document.fonts.ready.then(refit); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", refit); }
  let rz = 0;
  window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(refit); }, { passive: true });

  env.classList.add("is-closed");
  center();
  /* اللمسة في أيّ مكانٍ تفتح: لا شيء غير الظرف ظاهرٌ قبل الفتح */
  document.addEventListener("click", function firstTap() { if (!opened) open(); document.removeEventListener("click", firstTap); });
  /* أوّل لمسة توقظ قناة الصوت قبل أن يكتمل النقر، فتجدها الأغنية تعزف لحظة الفتح */
  document.addEventListener("touchstart", wake, { passive: true, once: true });
  document.addEventListener("pointerdown", wake, { passive: true, once: true });
  env.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  window.bajaa = { open, finish };
})();
