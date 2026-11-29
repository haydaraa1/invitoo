(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([
  "object" == typeof document ? document.currentScript : void 0,
  13578,
  (e) => {
    "use strict";
    var t = e.i(71645),
      i = e.i(74302);
    e.s([
      "default",
      0,
      function () {
        return (
          (0, t.useEffect)(() => {
            let e,
              t = () => {},
              n = !1,
              a = document.body,
              r = () => {
                if (
                  n ||
                  "template" === document.documentElement.dataset.autoscroll ||
                  document.querySelector('[data-autoscroll="off"]')
                )
                  return;
                let e = document.querySelector("[data-autoscroll]");
                t = (0, i.d)(e ?? window);
              },
              d = setTimeout(() => {
                "hidden" === a.style.overflow
                  ? (e = new MutationObserver(() => {
                      "hidden" !== a.style.overflow && (e?.disconnect(), r());
                    })).observe(a, {
                      attributes: !0,
                      attributeFilter: ["style"],
                    })
                  : setTimeout(r, 1200);
              }, 50);
            return () => {
              ((n = !0), clearTimeout(d), e?.disconnect(), t());
            };
          }, []),
          null
        );
      },
    ]);
  },
  62354,
  (e) => {
    "use strict";
    var t = e.i(43476),
      i = e.i(17258),
      n = e.i(23210),
      a = e.i(15156),
      r = e.i(13578);
    e.s([
      "default",
      0,
      function ({ slug: e }) {
        let d = (0, i.c)(e);
        if (!d) return null;
        let o = d.Component;
        return (0, t.jsxs)(t.Fragment, {
          children: [
            (0, t.jsx)(o, { data: (0, n.S)(e) }),
            (0, t.jsx)(a.default, {}),
            (0, t.jsx)(r.default, {}),
          ],
        });
      },
    ]);
  },
  23210,
  (e) => {
    "use strict";
    var t = e.i(17258),
      i = e.i(34085);
    let n = {
      wedding: {
        primaryName: "أحمد",
        secondaryName: "سارة",
        primaryNameEn: "Ahmed",
        secondaryNameEn: "Sara",
        eventTitle: "حفل زفاف أحمد وسارة",
        invitationText:
          "بسم الله الرحمن الرحيم، يسرّنا أن نشارككم فرحتنا الكبرى ويسعدنا دعوتكم لحضور حفل زفافنا، فحضوركم يزيدنا فرحًا وبهجة ويسعد قلوبنا.",
        venueName: "قصر الأميرات",
        venueAddress: "ساحة الاحتفالات، كركوك",
        verse:
          "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا",
        heroSubtitle: "يتشرفان بدعوتكم لحضور حفل زفافهما",
        timeline: [
          { id: "demo-t1", time: "6:00 م", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "6:45 م", title: "دخول العروسين" },
          { id: "demo-t3", time: "7:30 م", title: "حفل العشاء" },
          { id: "demo-t4", time: "9:00 م", title: "قص كعكة الزفاف" },
          { id: "demo-t5", time: "9:30 م", title: "الحفل الراقص" },
        ],
      },
      henna: {
        primaryName: "استبرق",
        secondaryName: "عبدالله",
        primaryNameEn: "Istabraq",
        secondaryNameEn: "Abdullah",
        eventTitle: "ليلة حناء استبرق",
        invitationText:
          "بكل الحب والفرح ندعوكم لمشاركتنا ليلة الحناء، ليلة الزينة والنقوش والأهازيج، فوجودكم هو أجمل ما في الليلة.",
        venueName: "قاعة الياسمين",
        venueAddress: "حي الواسطي، كركوك",
        timeline: [
          { id: "demo-t1", time: "18:30", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "19:30", title: "دخلة العروس" },
          { id: "demo-t3", time: "20:30", title: "مراسيم الحنة" },
          { id: "demo-t4", time: "21:30", title: "العشاء" },
          { id: "demo-t5", time: "22:30", title: "قطع الكيك" },
        ],
      },
      quran_contract: {
        primaryName: "علي",
        secondaryName: "ريم",
        primaryNameEn: "Ali",
        secondaryNameEn: "Reem",
        eventTitle: "عقد قران علي وريم",
        invitationText:
          "ليُكتب اليوم عهدٌ جديد، وتبدأ حكايةٌ عنوانها المودّة، وميثاقها الوفاء.\nنسأل الله أن يكلّل هذا العهد بالبركة والسعادة، ويسرّنا أن نتشرّف بدعوتكم لمشاركتنا فرحة عقد قِران",
        verse:
          "﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا﴾",
        venueName: "قاعة هابي لاند",
        venueAddress: "شارع الكورنيش، كركوك",
        timeline: [
          { id: "demo-t1", time: "17:00", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "17:30", title: "دخول العروسين" },
          { id: "demo-t3", time: "18:00", title: "عقد القِران" },
          { id: "demo-t4", time: "18:45", title: "قطع الحلوى" },
          { id: "demo-t5", time: "19:15", title: "الضيافة والعشاء" },
        ],
      },
      graduation: {
        primaryName: "عذراء اسعد",
        secondaryName: "صناعة الاسنان - جامعة العين",
        primaryNameEn: "Athraa Assad",
        secondaryNameEn: "Class of 2027",
        eventTitle: "عذراء حفل تخرج",
        invitationText:
          "بعد رحلة من الجدّ والاجتهاد، يسعدنا دعوتكم لمشاركتنا فرحة التخرج، فحضوركم تتويج لهذه المناسبة.",
        venueName: "قاعة الاحتفالات الكبرى",
        venueAddress: "جامعة العين، الناصرية",
        timeline: [
          { id: "demo-t1", time: "11:00", title: "استقبال الحضور" },
          { id: "demo-t2", time: "11:30", title: "كلمة التخرّج" },
          { id: "demo-t3", time: "12:00", title: "تسليم الشهادات" },
          { id: "demo-t4", time: "13:00", title: "التصوير والضيافة" },
        ],
        
      },
      birthday: {
        primaryName: "لينا",
        secondaryName: "٧ سنوات",
        primaryNameEn: "Lina",
        secondaryNameEn: "Happy Birthday",
        eventTitle: "عيد ميلاد لينا السابع",
        invitationText:
          "كل عام ولينا بخير! ندعوكم لمشاركتنا الاحتفال بعيد ميلادها، يوم مليء باللعب والكيك والفرح.",
        venueName: "حديقة الفرح",
        venueAddress: "حي الأطباء، كركوك",
        timeline: [
          { id: "demo-t1", time: "16:00", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "17:00", title: "الألعاب والفقرات" },
          { id: "demo-t3", time: "18:00", title: "تقطيع الكيكة" },
          { id: "demo-t4", time: "18:30", title: "توزيع الهدايا" },
        ],
      },
      newborn: {
        primaryName: "علي",
        secondaryName: "ياسر",
        primaryNameEn: "Ali",
        secondaryNameEn: "Welcome",
        eventTitle: "بشارة مولودنا علي",
        invitationText:
          "الحمد لله الذي وهبنا، بقلوب مليئة بالامتنان نزفّ إليكم خبر قدوم صغيرنا، ونسعد بمشاركتكم فرحتنا.",
        venueName: "منزل العائلة",
        venueAddress: "حي الواسطي، كركوك",
        timeline: [
          { id: "demo-t1", time: "17:00", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "18:00", title: "تقديم الضيافة" },
          { id: "demo-t3", time: "19:00", title: "التصوير التذكاري" },
        ],
      },
      circumcision: {
        primaryName: "حسن",
        secondaryName: "",
        primaryNameEn: "Hasan",
        secondaryNameEn: "",
        eventTitle: "حفل ختان حسن",
        invitationText:
          "بقلوبٍ يملؤها الفرح والامتنان، ندعوكم لمشاركتنا فرحة ختان أميرنا الصغير، فحضوركم يزيد فرحتنا بهجة.",
        venueName: "قصر الأميرات",
        venueAddress: "ساحة الاحتفالات",
        timeline: [
          { id: "demo-t1", time: "17:00", title: "استقبال الضيوف" },
          { id: "demo-t2", time: "18:00", title: "زفّة الأمير" },
          { id: "demo-t3", time: "18:30", title: "تقطيع الكيكة" },
          { id: "demo-t4", time: "19:00", title: "العشاء" },
        ],
      },
    };
    function a(e = 3) {
      return Array.from({ length: e }, (e, t) => ({
        id: `placeholder-${t}`,
        url: `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#F1E7D2'/><text x='200' y='212' text-anchor='middle' font-family='serif' font-size='40' fill='#A9813A'>صورتكم هنا</text></svg>")}`,
        sort_order: t,
      }));
    }
    e.s([
      "S",
      0,
      function (e) {
        let r = (0, t.c)(e),
          d = r?.eventType ?? "wedding",
          o = n[d] ?? n.wedding,
          m =
            "queen-1" === e
              ? {
                  ...o,
                  primaryName: "سما",
                  secondaryName: "",
                  primaryNameEn: "Sama",
                  secondaryNameEn: "",
                  eventTitle: "عيد ميلاد سما",
                  invitationText:
                    "كلّ عام وسما بخير! ندعوكم لمشاركتنا الاحتفال بعيد ميلادها في ليلةٍ لا تُنسى.",
                }
              : o,
          l = "wedding-5" === e,
          s = "graduation-1" === e || "graduation-2" === e,
          u =
            "graduation-2" === e ||
            "graduation-5" === e ||
            "graduation-7" === e ||
            "graduation-9" === e,
          c = "graduation-8" === e || "graduation-9" === e,
          v = "henna-8" === e,
          y = "henna-9" === e || "henna-10" === e,
          p = "wedding-6" === e,
          g = "wedding-8" === e,
          N = "queen-1" === e,
          h = "graduation-10" === e,
          b = "birthday-1" === e,
          f = "newborn-1" === e || "newborn-4" === e,
          T = "newborn-4" === e,
          w = "newborn-3" === e,
          _ = "birthday-5" === e,
          A = "birthday-2" === e || _,
          E = "birthday-4" === e,
          x = { ...(r?.defaultTheme ?? {}) };
        return {
          id: "demo-template",
          slug: "demo-template",
          status: "published",
          tier: "vip",
          templateSlug: e,
          eventType: d,
          groomName: l
            ? "عبدالله"
            : v
              ? "مدينة"
              : y
                ? "سارة"
                : p
                  ? "نديم"
                  : b
                    ? ""
                    : f
                      ? T
                        ? "جنى"
                        : "سنا"
                      : w
                        ? "أحمد"
                        : A
                          ? _
                            ? "أحمد"
                            : "سيف"
                          : E
                            ? "نوي ڤيل"
                            : m.primaryName,
          brideName: l
            ? "استبرق"
            : v || y
              ? "أحمد"
              : p
                ? "مريم"
                : b
                  ? ""
                  : f
                    ? T
                      ? "سامر"
                      : "جليل"
                    : w
                      ? "طارق"
                      : A
                        ? "٥ سنوات"
                        : E
                          ? "عيد ميلاد"
                          : m.secondaryName,
          groomNameEn: l
            ? "Abdullah"
            : v
              ? "Madina"
              : y
                ? "Sara"
                : p
                  ? "Nadim"
                  : b
                    ? ""
                    : f
                      ? T
                        ? "Jana"
                        : "Sana"
                      : w
                        ? "Ahmed"
                        : A
                          ? _
                            ? "Ahmed"
                            : "Saif"
                          : E
                            ? "invito"
                            : m.primaryNameEn,
          brideNameEn: l
            ? "Istabraq"
            : v || y
              ? "Ahmed"
              : p
                ? "Maryam"
                : b
                  ? ""
                  : m.secondaryNameEn,
          primaryName: l
            ? "عبدالله"
            : v
              ? "مدينة"
              : y
                ? "سارة"
                : p
                  ? "نديم"
                  : b
                    ? ""
                    : f
                      ? T
                        ? "جنى"
                        : "سنا"
                      : w
                        ? "أحمد"
                        : A
                          ? _
                            ? "أحمد"
                            : "سيف"
                          : E
                            ? "نوي ڤيل"
                            : m.primaryName,
          secondaryName: l
            ? "استبرق"
            : v || y
              ? "أحمد"
              : p
                ? "مريم"
                : b
                  ? ""
                  : f
                    ? T
                      ? "سامر"
                      : "جليل"
                    : w
                      ? "طارق"
                      : A
                        ? "٥ سنوات"
                        : E
                          ? "عيد ميلاد"
                          : m.secondaryName,
          eventTitle: p
            ? "زفاف نديم ومريم"
            : b
              ? "عيد ميلاد آدم الأوّل"
              : f
                ? T
                  ? "بشارة مولودتنا جنى"
                  : "بشارة مولودتنا سنا"
                : w
                  ? "بشارة مولودنا أحمد"
                  : A
                    ? _
                      ? "عيد ميلاد أحمد الخامس"
                      : "عيد ميلاد سيف الخامس"
                    : E
                      ? "ليلة نوي ڤيل"
                      : m.eventTitle,
          invitationText: u
            ? "بعد سنواتٍ من السهر والتعب، تخرّجت لَيَان بحمد الله وتوفيقه. شاركونا الفرح، ولا تنسونا من دعائكم."
            : p || b
              ? ""
              : f
                ? "الحمد لله الذي وهبنا، بقلوب مليئة بالامتنان نزفّ إليكم خبر قدوم صغيرتنا، ونسعد بمشاركتكم فرحتنا."
                : A
                  ? _
                    ? "كلّ عامٍ وأحمدُ بخير! ندعوكم لمشاركتنا الاحتفال بعيد ميلاده، يومٌ مليءٌ باللعب والكيك والفرح."
                    : "كلّ عامٍ وسيفٌ بخير! ندعوكم لمشاركتنا الاحتفال بعيد ميلاده، يومٌ مليءٌ باللعب والكيك والفرح."
                  : E
                    ? "قرأت البومةُ أسماء الضيوف تحت ضوء القمر، فوقع الاختيار عليكِ. تعالَي بعصاكِ وابتسامتكِ لنحتفل معًا بليلةٍ من الشموع والسحر، ولا تتأخّري: الشموعُ لا تنتظر."
                    : "henna-10" === e
                      ? "على ضوء الشموع ونقش الحنّاء، نجتمع لنحتفي بعروسنا في ليلةٍ تسبق فرحها الكبير. يسعدنا أن تشاركونا بهجتها، فحضوركم يُكمل جمال الليلة."
                      : m.invitationText,
          eventDate: l
            ? "2026-10-15"
            : s
              ? "2026-10-20"
              : E
                ? "2026-11-14"
                : p || b
                  ? void 0
                  : "2027-04-16",
          eventTime: l ? "20:00" : s ? "11:00" : p || b ? "" : "19:00",
          venueName: v ? "قاعة ألف ليلة وليلة" : p || b || E ? "" : m.venueName,
          venueAddress: v || b || E || p ? "" : m.venueAddress,
          googleMapsUrl: p || b || E ? void 0 : "https://maps.google.com",
          countdownTarget: l
            ? "2026-10-15T20:00:00.000Z"
            : s
              ? "2026-10-20T11:00:00.000Z"
              : b
                ? void 0
                : E
                  ? "2026-11-14T19:00:00.000Z"
                  : "2027-04-16T19:00:00.000Z",
          coverImageUrl: void 0,
          portraitImageUrl: void 0,
          gallery:
            "wedding-5" === e
              ? [1, 2, 3].map((e) => ({
                  id: `demo-photo-${e}`,
                  url: `/templates/wedding-5/ph-${e}.webp`,
                  sort_order: e - 1,
                }))
              : "birthday-7" === e
                ? [1, 2, 3, 4, 5, 6].map((e) => ({
                    id: `demo-photo-${e}`,
                    url: `/templates/birthday-7/ph-${e}.webp`,
                    sort_order: e - 1,
                  }))
                : "circumcision-1" === e
                  ? a(4)
                  : h
                    ? [1, 2, 3, 4, 5].map((e) => ({
                        id: `demo-photo-${e}`,
                        url: `/templates/graduation-10/demo/p${e}.webp`,
                        sort_order: e - 1,
                      }))
                    : [],
          musicUrl:
            "newborn" === d ? void 0 : ((0, i.J)(e) ?? "/audio/demo-music.mp3"),
          musicAutoplay: !0,
          timeline: b || E ? [] : m.timeline,
          theme: x,
          customTexts: {
            invite_verse: m.verse,
            hero_subtitle: m.heroSubtitle,
            crest_letter: f
              ? T
                ? "J"
                : "S"
              : "newborn-2" === e || w
                ? "A"
                : void 0,
            dress_code_women: "فستان سهرة طويل بألوان فاتحة",
            dress_code_men: "بدلة رسمية داكنة",
            dress_code_note: "نرجو تجنّب اللون الأبيض",
            rsvp_note: "يسعدنا أن نعرف إن كنتم ستشاركوننا فرحتنا.",
            guest_note: "جنة الأطفال منازلهم",
            closing_note: v
              ? "جنّة الأطفال منازلهم"
              : p || "birthday" === d || "circumcision" === d
                ? void 0
                : "جنّة الأطفال منازلهم\nونستأذنكم أن تبقى اللحظة بلا تصوير",
            dress_title: g || N ? "Dress Code" : "الزيّ المقترح",
            dress_colors: N
              ? "أبيض · أحمر"
              : g
                ? "مريميّ · عاجيّ · وردي · ذهبيّ"
                : "كحليّ · عاجيّ",
            dress_swatches: N
              ? "#FFFFFF, #A81E33"
              : g
                ? "#8E9B7A, #F3EBDD, #D9A5A0, #B58F4F"
                : "#1F2A44, #F3EAD9",
            dress_note:
              g || N
                ? "فستان سهرة للسيّدات\nوبدلة رسميّة للسادة"
                : "للسيّدات فستان سهرة · وللسادة بدلة داكنة",
            honorific: c ? "التقنية" : "المُهندِسة",
            specialty: c ? "طب عام" : void 0,
            ...(h
              ? {
                  class_name: "دفعة الأمل",
                  class_year: "2027",
                  class_message:
                    "أربع سنواتٍ من السهر والمحاضرات والقهوة، صنعنا فيها ذكرياتٍ لا تُنسى. اليوم نقطف تعبنا معًا، وغدًا يمضي كلٌّ منّا ليبني حلمه.",
                  class_line: "قسم الهندسة المدنية — كلّية الهندسة",
                  graduates:
                    "المهندسة سما سالم | الأولى على الدفعة | 1\nالمهندس علي حسين | 2\nالمهندسة زينب أحمد\nالمهندس مصطفى كريم | 3\nالمهندسة مريم عادل\nالمهندس حسن طارق | 4\nالمهندسة رقيّة سامي | 5\nالمهندسة سارة محمود",
                }
              : {}),
            grad_year:
              "graduation-6" === e || "graduation-7" === e || c
                ? "2027"
                : "2026",
            major: c ? "صناعة الاسنان - جامعة العين" : "هندسة الحاسبات",
            college: "كلّية الهندسة",
            university: "جامعة كركوك",
            major_en: "Computer Engineering",
            college_en: "The College of Engineering",
            university_en: "University of Kirkuk",
          },
          visibleSections: {
            countdown: !0,
            gallery: !0,
            music: !0,
            timeline: !0,
            location: !0,
            invitation_text: !0,
            dress_code: !0,
          },
        };
      },
      "H",
      0,
      a,
    ]);
  },
  95187,
  (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", { value: !0 });
    var n = {
      callServer: function () {
        return r.callServer;
      },
      createServerReference: function () {
        return o.createServerReference;
      },
      findSourceMapURL: function () {
        return d.findSourceMapURL;
      },
    };
    for (var a in n) Object.defineProperty(i, a, { enumerable: !0, get: n[a] });
    let r = e.r(32120),
      d = e.r(92245),
      o = e.r(35326);
  },
]);
