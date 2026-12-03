/* ============================================================
   «تذكار» (tidhkar) — قالب عام، نسخة مستقلّة من الـVIP «الذكرى الفضية»
   (public/custom/silver-keepsake لدعوة knary-aamr — لا يُلمس من هنا).
   الغلاف: إطار روكوكو فضي يطبع من فتحته شريط صور الزبون الأربع. الداخل على
   طريقة بطاقات «احفظوا الموعد»: «نلتقي في» والقاعة، بطاقة الدعوة بالأسماء،
   بولارويد، الشريط، بطاقة بريدية بالموعد وخطّ اليد، أسطوانة، عدّاد، وفيلم العروسين.

   يقرأ محرّر الزبون (window.__INVITE__.config): الأسماء، الموعد، القاعة والعنوان
   ورابط الخريطة، صور الشريط (config.gallery) والفيلم (config.film) — يحقنهما
   الخادم لهذا القالب وحده (src/lib/template-media.ts). نصوص البذرة تُعامل كفراغ.
   يترجم نفسه: الخادم يضع lang على <html> (ar / ckb / en) ولا يمرّ القالب على
   خرائط englify/kurdify. الموسيقى مشغّل المنصّة، والأسطوانة واجهته.
   ============================================================ */
(() => {
  'use strict';
  const INV = window.__INVITE__ || null;
  const CFG = (INV && INV.config) || {};
  /* دعوة حقيقية (إعدادات محقونة) أم ملفّ التصميم الخام؟ الخام يُبقي نصوص العرض */
  const LIVE = !!(INV && INV.config);
  const htmlLang = (document.documentElement.lang || 'ar').toLowerCase();
  const LANG = htmlLang.startsWith('en') ? 'en' : htmlLang === 'ckb' || htmlLang.startsWith('ku') ? 'ku' : 'ar';
  const ENGAGED = CFG.occasion === 'engagement';

  /* ==================== القاموس ==================== */
  const I18N = {
    ar: {
      eyebrow: 'ندعوكم لفرحتنا', openLabel: 'افتحوا الدعوة', stripAria: 'صور من حكايتنا', saveDate: 'احفظوا الموعد',
      meetKicker: 'نلتقي في', joinUs: 'احتفلوا معنا', ourWedding: ENGAGED ? 'خطوبتنا' : 'زفافنا',
      stdInvite: ENGAGED ? 'بكلّ الحبّ ندعوكم<br>لحفل خطوبتنا' : 'بكلّ الحبّ ندعوكم<br>لحفل زفافنا',
      stdTitle: '<span>احفظوا</span> <span>الموعد</span>',
      polaroidAria: 'شاهدوا صورنا بحجمها الكامل', stripCardAria: 'شاهدوا صورنا بحجمها الكامل',
      postHeld: 'يُقام الحفل يوم', postmarkTop: 'بكلّ', postmarkBottom: 'حبّ', noteAria: 'كلمة منّا',
      hand1: 'يسعدنا حضوركم', hand2: 'لمشاركتنا فرحتنا', handSign: 'مع الحبّ،', postFormal: 'بانتظاركم',
      playMusic: 'تشغيل الموسيقى', pauseMusic: 'إيقاف الموسيقى', viewLocation: 'عرض الموقع', rsvp: 'تأكيد الحضور',
      countdownAria: 'العدّ التنازلي لفرحتنا', timerAria: 'الوقت المتبقي على فرحتنا', countdownHeading: 'باقٍ على فرحتنا',
      begun: 'بدأت حكايتنا', days: 'يوم', hours: 'ساعة', minutes: 'دقيقة', seconds: 'ثانية',
      filmTitle: 'لحظة من حكايتنا', filmAria: 'فيلم العروسين', footer: 'بانتظاركم لنحتفل معاً', back: 'العودة إلى البداية',
      photoTitle: 'من حكايتنا', closePhotos: 'إغلاق الصور', photoNav: 'تصفّح صورنا', previous: 'السابقة', next: 'التالية',
      counter: '{i} من {n}', openAria: ENGAGED ? 'افتحوا دعوة خطوبة {names}' : 'افتحوا دعوة زفاف {names}',
      names: 'العريس & العروس', at: 'الساعة {t}', scrollDown: 'مرّروا للأسفل',
      programTitle: 'برنامج الحفل', notesTitle: 'تنويهات', contactLabel: 'للتواصل',
      groomFamily: ENGAGED ? 'والدا الخطيب' : 'والدا العريس', brideFamily: ENGAGED ? 'والدا الخطيبة' : 'والدا العروس',
    },
    ku: {
      eyebrow: 'بانگهێشتتان دەکەین بۆ خۆشیمان', openLabel: 'بانگهێشتنامەکە بکەنەوە', stripAria: 'وێنەکانی چیرۆکمان', saveDate: 'ڕێکەوتەکە بپارێزن',
      meetKicker: 'یەکتر دەبینین لە', joinUs: 'لەگەڵمان ئاهەنگ بگێڕن', ourWedding: ENGAGED ? 'دەستگیرانیمان' : 'هاوسەرگیریمان',
      stdInvite: ENGAGED ? 'بە هەموو خۆشەویستییەوە<br>بانگهێشتتان دەکەین بۆ<br>ئاهەنگی دەستگیرانیمان' : 'بە هەموو خۆشەویستییەوە<br>بانگهێشتتان دەکەین بۆ<br>ئاهەنگی هاوسەرگیریمان',
      stdTitle: '<span>ڕێکەوتەکە</span> <span>بپارێزن</span>',
      polaroidAria: 'وێنەکانمان بە قەبارەی تەواو ببینن', stripCardAria: 'وێنەکانمان بە قەبارەی تەواو ببینن',
      postHeld: 'ئاهەنگەکە ساز دەکرێت لە', postmarkTop: 'بە', postmarkBottom: 'خۆشەویستی', noteAria: 'وشەیەک لە ئێمەوە',
      hand1: 'بە ئامادەبوونتان دڵخۆش دەبین', hand2: 'بۆ بەشداریکردن لە خۆشیماندا', handSign: 'بە خۆشەویستی،', postFormal: 'چاوەڕوانتانین',
      playMusic: 'لێدانی مۆسیقا', pauseMusic: 'ڕاگرتنی مۆسیقا', viewLocation: 'بینینی شوێن', rsvp: 'دڵنیاکردنەوەی ئامادەبوون',
      countdownAria: 'ژماردنی پێچەوانە بۆ خۆشیمان', timerAria: 'کاتی ماوە بۆ خۆشیمان', countdownHeading: 'ماوە بۆ خۆشیمان',
      begun: 'چیرۆکمان دەستی پێکرد', days: 'ڕۆژ', hours: 'کاتژمێر', minutes: 'خولەک', seconds: 'چرکە',
      filmTitle: 'ساتێک لە چیرۆکمان', filmAria: 'فیلمی بووک و زاوا', footer: 'چاوەڕوانتانین بۆ ئەوەی پێکەوە ئاهەنگ بگێڕین', back: 'گەڕانەوە بۆ سەرەتا',
      photoTitle: 'لە چیرۆکمانەوە', closePhotos: 'داخستنی وێنەکان', photoNav: 'وێنەکانمان ببینن', previous: 'پێشوو', next: 'دواتر',
      counter: '{i} لە {n}', openAria: 'بانگهێشتنامەی {names} بکەنەوە',
      names: 'زاوا & بووک', at: 'کاتژمێر {t}', scrollDown: 'بۆ خوارەوە بجوڵێنە',
      programTitle: 'بەرنامەی ئاهەنگ', notesTitle: 'تێبینییەکان', contactLabel: 'پەیوەندی',
      groomFamily: 'دایک و باوکی زاوا', brideFamily: 'دایک و باوکی بووک',
    },
    en: {
      eyebrow: ENGAGED ? 'We are engaged!' : 'We are getting married!', openLabel: 'Open invitation', stripAria: 'Photos of us', saveDate: 'Save the date',
      meetKicker: 'Meet us at', joinUs: 'Join us to celebrate', ourWedding: ENGAGED ? 'Our engagement' : 'Our wedding',
      stdInvite: ENGAGED ? 'We kindly invite you to<br>our engagement<br>with love' : 'We kindly invite you to<br>our wedding<br>with love',
      stdTitle: '<span>Save</span> <span>the</span> <span>Date</span>',
      polaroidAria: 'See our photos full size', stripCardAria: 'See our photos full size',
      postHeld: 'The celebration is to be held on', postmarkTop: 'WITH', postmarkBottom: 'LOVE', noteAria: 'A note from us',
      hand1: 'We’d love for you to join us', hand2: ENGAGED ? 'at our engagement!' : 'at the wedding!', handSign: 'xx', postFormal: 'Formal invitation to follow',
      playMusic: 'Play music', pauseMusic: 'Pause music', viewLocation: 'View location', rsvp: 'RSVP',
      countdownAria: 'Countdown to our celebration', timerAria: 'Time left until our celebration', countdownHeading: 'The countdown is on!',
      begun: 'Our forever has begun', days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
      filmTitle: 'A moment of our story', filmAria: 'A film of the couple', footer: 'We can’t wait to celebrate with you', back: 'Back to start',
      photoTitle: 'Our story', closePhotos: 'Close photos', photoNav: 'Browse our photos', previous: 'Previous', next: 'Next',
      counter: '{i} of {n}', openAria: ENGAGED ? 'Open the engagement invitation of {names}' : 'Open the wedding invitation of {names}',
      names: 'Bride & Groom', at: 'at {t}', scrollDown: 'Scroll down',
      programTitle: 'The Program', notesTitle: 'Good to know', contactLabel: 'Contact us',
      groomFamily: "Groom's parents", brideFamily: "Bride's parents",
    },
  };
  const T = I18N[LANG];
  /* قبل أي شيء: النصوص الثابتة بلغة الدعوة (العربية مكتوبة في HTML نفسه) */
  document.querySelectorAll('[data-t]').forEach((el) => { if (T[el.dataset.t] != null) el.textContent = T[el.dataset.t]; });
  document.querySelectorAll('[data-t-html]').forEach((el) => { if (T[el.dataset.tHtml] != null) el.innerHTML = T[el.dataset.tHtml]; });
  document.querySelectorAll('[data-t-aria]').forEach((el) => { if (T[el.dataset.tAria] != null) el.setAttribute('aria-label', T[el.dataset.tAria]); });

  const $ = (selector) => document.querySelector(selector);
  const txt = (v) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim();
  const PLACEHOLDERS = new Set([
    'اسم العريس', 'اسم العروس', 'اسم الخطيب', 'اسم الخطيبة', 'الاسم', 'Groom name', 'Bride name', "Groom's name", "Bride's name",
    'ناوی زاوا', 'ناوی بووک', 'اسم القاعة', 'ناوی هۆڵەکە', 'Venue name',
    'المدينة — العنوان', 'شار — ناونیشان', 'City — Address', '—', '-', '...',
  ]);
  const real = (v) => (PLACEHOLDERS.has(txt(v)) ? '' : txt(v));
  const setAll = (selector, value) => document.querySelectorAll(selector).forEach((el) => { el.textContent = value; });
  const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => (values[key] != null ? values[key] : ''));
  /* الأرقام بالهندية للعربية والكردية — اللاتينية تبقى للتاريخ المنقّط على الشريط */
  const digits = (value) => (LANG === 'en' ? String(value) : String(value).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]));

  const cover = $('#cover');
  const details = $('#details');
  const open = $('#open-invitation');
  const musicButton = $('#music-toggle');
  const film = $('#couple-film');
  const photoDialog = $('#photo-dialog');
  let photoIndex = 0;
  let transitionTimer;

  /* ==================== النصوص من المحرّر ==================== */
  const groom = real(CFG.groom);
  const bride = real(CFG.bride);
  const pair = (CFG.brideFirst === true ? [bride, groom] : [groom, bride]).filter(Boolean);
  const names = (LIVE && (txt(CFG.coupleLine) || pair.join(' & '))) || T.names;
  const initials = pair.length === 2 ? pair.map((n) => Array.from(n)[0].toUpperCase()).join('&') : '♡';

  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(txt(s));
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 19, m[5] ? +m[5] : 0);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const eventDate = LIVE ? parseDate(CFG.date) : null;
  const hasClock = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(txt(CFG.date));
  const pad = (n) => String(n).padStart(2, '0');
  const LOCALE = LANG === 'en' ? 'en-US' : 'ar-IQ';
  /* الإنكليزية تُصاغ من date نفسه كما في دعوة الـVIP؛ العربية والكردية تعرضان ما كتبه
     الزبون بلغته (dateText/timeText — المحرّر يولّدهما من المنتقي)، والصياغة احتياط */
  const formattedDate = eventDate ? eventDate.toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : '';
  const formattedTime = eventDate && hasClock ? eventDate.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' }) : '';
  const dateLong = (LANG === 'en' ? formattedDate : (LIVE && real(CFG.dateText)) || formattedDate) || T.saveDate;
  const timeText = LANG === 'en'
    ? (formattedTime ? fill(T.at, { t: formattedTime }) : '')
    : (LIVE && real(CFG.timeText)) || (formattedTime ? fill(T.at, { t: formattedTime }) : '');
  const dateDots = eventDate ? `${pad(eventDate.getDate())}.${pad(eventDate.getMonth() + 1)}.${eventDate.getFullYear()}` : T.saveDate;
  const venue = LIVE ? real(CFG.venueName) : '';
  const venueAddr = LIVE ? real(CFG.venueAddr) : '';

  setAll('[data-names]', names);
  setAll('[data-date-long]', dateLong);
  setAll('[data-date-dots]', dateDots);
  setAll('[data-initials]', initials);
  setAll('[data-time]', timeText);
  /* «نلتقي في» + القاعة بالخطّ؛ بلا قاعة مكتوبة يصير الرأس «احتفلوا معنا» + الأسماء */
  if (venue) setAll('[data-venue-script]', venue);
  else {
    $('#meet-heading').textContent = T.joinUs;
    setAll('[data-venue-script]', names);
  }
  setAll('[data-venue-caps]', [venue, venueAddr].filter(Boolean).join(' · '));
  if (eventDate) {
    $('[data-postmark-day]').textContent = LANG === 'en'
      ? eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
      : digits(`${pad(eventDate.getDate())}.${pad(eventDate.getMonth() + 1)}`);
    $('[data-postmark-year]').textContent = digits(eventDate.getFullYear());
  }
  open.setAttribute('aria-label', fill(T.openAria, { names }));

  /* رابط الخريطة إن وُجد (النسخة المجانية تمسحه خادمياً). رابط البذرة يبحث عن
     «Baghdad» — زرّ يفتح بحثاً عامّاً أسوأ من غيابه */
  const mapUrl = txt(CFG.mapUrl);
  if (LIVE && /^https?:\/\//i.test(mapUrl) && !/[?&]query=Baghdad$/i.test(mapUrl)) {
    $('#map-link').href = mapUrl;
    $('#map-link').hidden = false;
  }

  /* ==================== مزايا المحرّر ====================
     كل قسم يظهر بما كتبه الزبون ويختفي إن تُرك فارغاً. برنامج الحفل والتنويهات يصلان
     مهرَّبين من الخادم (toTemplateConfig) فيُكتبان innerHTML — بـtextContent يرى الضيف &amp;. */
  const fillText = (id, value) => {
    const el = document.getElementById(id);
    const text = real(value);
    if (text) el.textContent = text;
    el.hidden = !text;
    return text;
  };
  const letterParts = [fillText('heroSub', CFG.heroSub), fillText('verseText', CFG.verse), fillText('invitationText', CFG.invitationText)];
  if (!letterParts.some(Boolean)) $('#letterCard').hidden = true;
  fillText('groomParents', CFG.groomParents);
  fillText('brideParents', CFG.brideParents);

  const program = (Array.isArray(CFG.program) ? CFG.program : []).filter((item) => item && (item.time || item.title));
  const timeline = $('#timeline');
  program.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'tl-row';
    const time = document.createElement('span');
    time.className = 'tl-time';
    time.innerHTML = item.time || '';
    const title = document.createElement('span');
    title.className = 'tl-title';
    title.innerHTML = item.title || '';
    row.append(time, title);
    timeline.append(row);
  });
  if (!program.length) $('#programSec').hidden = true;

  /* «الملاحظة البارزة» تُحقن قبل القائمة أي داخل هذا القسم: تخرج منه دائماً كي تبقى ولو خلت التنويهات */
  const notesSec = $('#notesSec');
  const highlight = document.getElementById('da3wa-note');
  if (highlight) notesSec.before(highlight);
  const notes = (Array.isArray(CFG.notes) ? CFG.notes : []).filter(Boolean);
  notes.forEach((note) => {
    const item = document.createElement('li');
    item.innerHTML = note;
    $('#notesList').append(item);
  });
  if (!notes.length) notesSec.hidden = true;

  const closing = real(CFG.closingNote);
  if (closing) $('#closingNote').textContent = closing;
  fillText('closingFamilies', CFG.closingFamilies);
  fillText('closingHashtag', CFG.hashtag);
  const contacts = [[CFG.contactName, CFG.contactPhone], [CFG.contactName2, CFG.contactPhone2]]
    .map(([name, phone]) => [txt(name), txt(phone).replace(/[^0-9]/g, '')])
    .filter(([, phone]) => phone);
  contacts.forEach(([name, phone]) => {
    const link = document.createElement('a');
    link.className = 'address-button';
    link.href = `https://wa.me/${phone}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = name || `+${phone}`;
    $('#contactLinks').append(link);
  });
  if (contacts.length) {
    $('#contactBox').hidden = false;
    if (real(CFG.contactLabel)) $('#contactLabel').textContent = real(CFG.contactLabel);
  }

  /* ==================== الصور: خانات المحرّر ====================
     أربع خانات عرضية للشريط (config.gallery) وخانة طولية للبولارويد (config.polaroid)،
     كلٌّ مقصوصة في المحرّر بنسبة إطارها — فلا قصّ آخر هنا غير الملء. */
  const clean = (u) => (typeof u === 'string' && u ? u : '');
  const STRIP_PHOTOS = (Array.isArray(CFG.gallery) ? CFG.gallery : []).map(clean).filter(Boolean);
  const POLAROID_PHOTO = clean(CFG.polaroid);
  /* معرض الصور: كل صورة حقيقية مرّة واحدة */
  const PHOTOS = [...STRIP_PHOTOS, POLAROID_PHOTO].filter((u, i, all) => u && all.indexOf(u) === i);
  /* الشريط من خاناته، وبلا صور شريط يأخذ صورة البولارويد؛ البولارويد من خانته وإلا آخر صور الشريط */
  const STRIP = STRIP_PHOTOS.length ? STRIP_PHOTOS : (POLAROID_PHOTO ? [POLAROID_PHOTO] : []);
  const POLAROID = POLAROID_PHOTO || STRIP_PHOTOS[STRIP_PHOTOS.length - 1] || '';
  function photoImage(src) {
    const image = document.createElement('img');
    image.src = src;
    image.alt = fill(T.counter, { i: digits(PHOTOS.indexOf(src) + 1), n: digits(PHOTOS.length) });
    image.decoding = 'async';
    return image;
  }
  /* بلا صور: ورقٌ فضي بالحروف والقلب والتاريخ — الشريط يُطبع كما هو */
  function blankMark(text, isDate) {
    const mark = document.createElement('span');
    mark.className = isDate ? 'blank-mark is-date' : 'blank-mark';
    mark.textContent = text;
    return mark;
  }
  const BLANKS = [[initials, false], ['♡', false], [eventDate ? dateDots : '♡', !!eventDate], ['♡', false]];
  document.querySelectorAll('[data-photo-strip]').forEach((strip) => {
    for (let i = 0; i < 4; i += 1) {
      const cell = document.createElement('span');
      cell.className = 'photo-cell';
      /* أقل من أربع صور تتكرّر بالترتيب (٢ ← ١ ٢ ١ ٢) */
      if (STRIP.length) cell.append(photoImage(STRIP[i % STRIP.length]));
      else {
        cell.classList.add('is-blank');
        cell.append(blankMark(BLANKS[i][0], BLANKS[i][1]));
      }
      strip.append(cell);
    }
  });
  const polaroidSlot = $('[data-photo-slot]');
  const polaroidIndex = POLAROID ? PHOTOS.indexOf(POLAROID) : -1;
  if (POLAROID) polaroidSlot.append(photoImage(POLAROID));
  else {
    polaroidSlot.classList.add('is-blank');
    polaroidSlot.append(blankMark(initials, false));
    /* لا صور لتكبيرها — الزرّان بلا نافذة */
    ['#open-photos', '#open-polaroid'].forEach((id) => {
      $(id).disabled = true;
      $(id).removeAttribute('aria-haspopup');
    });
  }

  /* ==================== أقسام المنصّة ====================
     التقويم وتأكيد الحضور وغيرها تُحقن قبل </main>، أي بعد زرّ الرجوع.
     ننقلها إلى مكانها الطبيعي: بعد الفيلم وقبل الختام. فوتر المنصّة يبقى آخر
     الصفحة. وما دام الغلاف ظاهراً تخفيها كلها قاعدة في styles.css. */
  const slot = $('#platform-slot');
  Array.from(document.querySelectorAll('main.invitation > *')).forEach((node) => {
    if (node === cover || node === details || node.id === 'da3wa-credit') return;
    slot.append(node);
  });
  if (document.getElementById('da3wa-rsvp')) $('#rsvp-link').hidden = false;

  /* ==================== الغلاف: الإطار فارغ حتى الضغط ====================
     الصور لا تظهر إلا بعد زرّ «افتحوا الدعوة»: تُطبع مرة واحدة من الفتحة، ثم وقفة قصيرة
     ليراها الضيف كاملة، ثم الانتقال إلى الرئيسية. لا طباعة عند التحميل ولا عند الرجوع.
     شريط ثابت أسفل الشاشة (ديمو المعرض) يأخذ من مساحة الغلاف كي يبقى الزرّ ظاهراً. */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PRINT_MS = reducedMotion.matches ? 0 : 4200; // = مدّة print-photos في styles.css
  const HOLD_MS = reducedMotion.matches ? 1200 : 800;
  const READY_CAP_MS = 2500; // شبكة بطيئة: لا ننتظر الصور إلى الأبد بعد الضغط
  // The strip stays inside the slot until its images and lettering are ready.
  const coverReady = Promise.all([
    document.fonts.ready,
    ...Array.from(cover.querySelectorAll('img'), (image) => image.decode().catch(() => {})),
  ]);
  function bottomBarHeight(except) {
    let height = 0;
    document.querySelectorAll('body > *').forEach((el) => {
      if (el === except || getComputedStyle(el).position !== 'fixed') return;
      const box = el.getBoundingClientRect();
      if (box.height > 0 && box.height < window.innerHeight * 0.4 && box.bottom >= window.innerHeight - 2) height = Math.max(height, box.height);
    });
    return Math.round(height);
  }
  /* الإطار يتصاغر بقدر الشريط السفلي و«شعار الأحرف» (في رأس الغلاف) فلا ينزل الزرّ تحت الشاشة */
  function fitCover() {
    const logo = document.getElementById('da3wa-initials-logo');
    cover.style.setProperty('--cover-bar', `${bottomBarHeight()}px`);
    cover.style.setProperty('--cover-logo', `${logo ? Math.round(logo.getBoundingClientRect().height) : 0}px`);
  }
  fitCover();
  window.addEventListener('load', fitCover);
  window.addEventListener('resize', fitCover);

  /* ==================== الموسيقى: مشغّل المنصّة ====================
     المشغّل يبدأ الأغنية بأول لمسة على الصفحة — وهي ضغطة «افتحوا الدعوة».
     الأسطوانة واجهته: تدور ما دام يعزف، ولمستها تضغط زرّه. زرّه العائم مخفي. */
  const platformMusic = document.getElementById('da3wa-music');
  const musicPlaying = () => !!platformMusic && platformMusic.textContent.indexOf('🔊') > -1;
  function paintRecord() {
    const playing = musicPlaying();
    musicButton.setAttribute('aria-pressed', String(playing));
    musicButton.setAttribute('aria-label', playing ? T.pauseMusic : T.playMusic);
    $('.record-caption').textContent = playing ? T.pauseMusic : T.playMusic;
  }
  if (platformMusic) {
    musicButton.hidden = false;
    paintRecord();
    new MutationObserver(paintRecord).observe(platformMusic, { childList: true, characterData: true, subtree: true });
    /* لمسة الأسطوانة لا تصل إلى مستمع «أول لمسة» في المستند — وإلا شغّلها هو ثم أوقفها الزرّ */
    musicButton.addEventListener('touchstart', (event) => event.stopPropagation(), { passive: true });
    musicButton.addEventListener('click', (event) => {
      event.stopPropagation();
      platformMusic.click();
    });
  }

  /* ==================== الفيلم: يعمل وحده صامتاً ====================
     من حقل «فيلم العروسين» (صامت أصلاً — المحرّر يحذف صوته عند التحويل).
     بلا فيلم يبقى القسم مخفياً ولا يُربط شيء. */
  const FILM = CFG.film && typeof CFG.film.src === 'string' && CFG.film.src ? CFG.film : null;
  let filmVisible = false;
  function playFilm() {
    if (!FILM) return;
    const p = film.play();
    if (p && p.catch) p.catch(() => { /* رُفض بلا لمسة — تعيده لمسة الفتح أو أول لمسة تالية */ });
  }
  /* آيفون يرفض تشغيل الفيديو بلا لمسة في وضع توفير الطاقة وبعض المتصفحات المدمجة،
     ولو كان صامتاً. ضغطة «افتحوا الدعوة» لمسة حقيقية: نشغّل الفيلم داخلها فيُسمح
     له بعدها بالتشغيل التلقائي، ويبدأ تنزيله قبل أن يصله الضيف، ثم نوقفه حتى يظهر. */
  function unlockFilm() {
    if (!FILM) return;
    film.preload = 'auto';
    const p = film.play();
    if (p && p.then) p.then(() => { if (!filmVisible || details.hidden) film.pause(); }).catch(() => {});
  }
  if (FILM) {
    film.muted = true;
    if (typeof FILM.poster === 'string' && FILM.poster) film.poster = FILM.poster;
    film.src = FILM.src;
    $('#film-section').hidden = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        filmVisible = entries.some((entry) => entry.isIntersecting);
        if (filmVisible && !details.hidden && !document.hidden) playFilm();
        else if (!film.paused) film.pause();
      }, { threshold: 0.25 }).observe(film);
    } else filmVisible = true;
    film.addEventListener('ended', playFilm);
    /* شبكة أمان: إن بقي الفيلم واقفاً وهو ظاهر، فأول لمسة في الصفحة تشغّله */
    const retryFilm = () => { if (filmVisible && !details.hidden && film.paused) playFilm(); };
    document.addEventListener('touchend', retryFilm, { passive: true });
    document.addEventListener('click', retryFilm);
  }

  /* ==================== «مرّروا للأسفل» ====================
     تظهر لحظة فتح الدعوة أسفل الشاشة (الضيف يرى «نلتقي في» والبطاقات ولا يعرف أن
     تحتها الفيلم والتأكيد)، وتختفي مع أول تمرير، وتعود إن رجع إلى الغلاف وفتح من جديد. */
  const scrollCue = $('#scroll-cue');
  function hideCue() {
    scrollCue.classList.add('is-hidden');
    window.removeEventListener('scroll', onCueScroll);
  }
  function onCueScroll() { if (window.scrollY > 40) hideCue(); }
  /* شريط ثابت أسفل الشاشة يغطّيها — ترتفع فوقه بقدر ارتفاعه */
  function liftCue() {
    const bar = bottomBarHeight(scrollCue);
    scrollCue.style.bottom = bar ? `calc(${bar + 12}px + env(safe-area-inset-bottom, 0px))` : '';
  }
  function showCue() {
    scrollCue.hidden = false;
    liftCue();
    requestAnimationFrame(() => scrollCue.classList.remove('is-hidden'));
    window.addEventListener('scroll', onCueScroll, { passive: true });
  }

  /* ==================== فتح الدعوة والرجوع ==================== */
  function leaveCover() {
    cover.classList.add('is-leaving');
    transitionTimer = window.setTimeout(() => {
      cover.hidden = true;
      details.hidden = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
      const heading = $('#meet-heading');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (filmVisible) playFilm();
      showCue();
    }, reducedMotion.matches ? 0 : 550);
  }
  open.addEventListener('click', () => {
    if (open.disabled) return;
    open.disabled = true;
    open.setAttribute('aria-expanded', 'true');
    unlockFilm();
    cover.classList.add('is-opening');
    const cap = new Promise((resolve) => { window.setTimeout(resolve, READY_CAP_MS); });
    Promise.race([coverReady, cap]).then(() => {
      if (!open.disabled) return;
      cover.classList.add('is-printing');
      transitionTimer = window.setTimeout(leaveCover, PRINT_MS + HOLD_MS);
    });
  });
  $('#go-back').addEventListener('click', () => {
    window.clearTimeout(transitionTimer);
    if (FILM) film.pause();
    hideCue();
    details.hidden = true;
    cover.hidden = false;
    cover.classList.remove('is-leaving', 'is-printing', 'is-opening');
    open.disabled = false;
    open.setAttribute('aria-expanded', 'false');
    fitCover();
    window.scrollTo({ top: 0, behavior: 'instant' });
    open.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (FILM) film.pause();
    } else if (filmVisible && !details.hidden) playFilm();
  });

  /* ==================== العدّ التنازلي ==================== */
  if (eventDate) {
    const target = eventDate.getTime();
    const update = () => {
      const remaining = Math.max(0, target - Date.now());
      const seconds = Math.floor(remaining / 1000);
      const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
      Object.entries(values).forEach(([key, value]) => {
        $(`#${key}`).textContent = digits(String(value).padStart(key === 'days' ? 3 : 2, '0'));
      });
      if (!remaining) $('#countdown-heading').textContent = T.begun;
    };
    $('#countdown-section').hidden = false;
    update();
    window.setInterval(update, 1000);
  }

  /* ==================== معرض الصور: الصور الحقيقية وحدها، بلا تكرار ==================== */
  function showPhoto(index) {
    photoIndex = (index + PHOTOS.length) % PHOTOS.length;
    $('#full-photo').src = PHOTOS[photoIndex];
    $('#full-photo').alt = fill(T.counter, { i: digits(photoIndex + 1), n: digits(PHOTOS.length) });
    $('#photo-counter').textContent = fill(T.counter, { i: digits(photoIndex + 1), n: digits(PHOTOS.length) });
  }
  const openGallery = (index) => {
    if (!PHOTOS.length) return;
    showPhoto(index);
    photoDialog.showModal();
  };
  $('#open-photos').addEventListener('click', () => openGallery(0));
  $('#open-polaroid').addEventListener('click', () => openGallery(polaroidIndex));
  $('#close-photos').addEventListener('click', () => photoDialog.close());
  /* «السابقة/التالية» باتجاه القراءة: بالعربية السهم الأيمن يرجع */
  $('#previous-photo').addEventListener('click', () => showPhoto(photoIndex - 1));
  $('#next-photo').addEventListener('click', () => showPhoto(photoIndex + 1));
  photoDialog.addEventListener('keydown', (event) => {
    const forward = LANG === 'en' ? 'ArrowRight' : 'ArrowLeft';
    const backward = LANG === 'en' ? 'ArrowLeft' : 'ArrowRight';
    if (event.key === forward) { event.preventDefault(); showPhoto(photoIndex + 1); }
    if (event.key === backward) { event.preventDefault(); showPhoto(photoIndex - 1); }
  });
  photoDialog.addEventListener('click', (event) => {
    if (event.target !== photoDialog) return;
    const bounds = photoDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) photoDialog.close();
  });
})();
