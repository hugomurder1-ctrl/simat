/* SIMAT guided tour: the steps. Each step: page, sel (CSS, "a || b" fallbacks), chapter/title/body/try as [ar, en],
   optional hash (console routes), delay (ms before the spotlight looks for its target) and prep() that puts the demo in the right state before the spotlight lands. */
(function () {
  function P() { return window.__portal; }
  function portal(persona, view, mut) {
    return function () {
      var p = P(); if (!p) return;
      var st = p.st(); st.signed = true; st.nafath = 0; st.persona = persona; st.sheet = null; st.view = view;
      p.render();
      if (mut) { mut(st.ps[persona], st); p.render(); }
      try { history.replaceState(null, '', location.pathname + location.search + '#' + view); } catch (e) {}
    };
  }
  function signedOut(nafath) {
    return function () { var p = P(); if (!p) return; var st = p.st(); st.signed = false; st.nafath = nafath || 0; st.persona = 'single'; st.sheet = null; p.render(); };
  }
  function click(sel) { return function () { var el = document.querySelector(sel); if (el) el.click(); }; }
  function clinTab(n, preset) {
    return function () {
      var t = document.getElementById('tab-btn-' + n); if (t) t.click();
      if (preset) { var p = document.querySelector('[data-preset="' + preset + '"]'); if (p && p.getAttribute('aria-pressed') !== 'true') p.click(); }
    };
  }
  function closeBuilder() { var b = document.querySelector('[data-act="b-close"]'); if (b) b.click(); }

  function pc(route, fn) {
    /* provider console: the engine sets the hash; close any open drawer and let a step adjust state */
    return function () { var c = window.SIMAT_PC; if (!c) return; if (c.state.drawer) c.close(); if (fn) { fn(c); c.render(true); } };
  }

  function rd(step) {
    /* result desk: a fixed demo result taken to the given step */
    return function () { var d = window.SIMAT_RD; if (d) d.demo(step); };
  }

  var C = {
    site: ['الموقع العام', 'Public website'],
    portal: ['بوابة المستفيد', 'My SIMAT (patient portal)'],
    clinic: ['مساحة العمل السريرية', 'Clinical workspace'],
    pc: ['لوحة المنشأة', 'Provider console'],
    end: ['الختام', 'Wrap-up'],
    console: ['عرض المرحلة اللاحقة (الجهات الحكومية)', 'Later-phase view (government)']
  };

  window.SIMAT_TOUR = [
    /* ---------- public site ---------- */
    { page: 'index.html', chapter: C.site, sel: '.hero h1 || .hero',
      title: ['أهلًا بك في سمات', 'Welcome to SIMAT'],
      body: ['سمات منصة للاستشارة الوراثية ومتابعة الأسرة لدى المنشآت الصحية، تحوّل نتيجة أي فحص وراثي يُجرى لدى المنشأة إلى قرار مستنير للأسرة كاملة. هذه الجولة تمرّ على كل ميزة في النموذج خلال دقائق.', 'SIMAT is a genetic counselling and family follow-up platform for healthcare providers. It turns any genetic test result produced at the provider into an informed decision for the whole family. This tour walks through every feature of the demo in a few minutes.'],
      try: ['استخدم الأسهم في لوحة المفاتيح أو زرّي التالي والسابق. يمكنك القفز إلى أي قسم من القائمة.', 'Use the arrow keys or Next / Back. Jump to any section from the menu.'] },
    { page: 'index.html', chapter: C.site, sel: '.ribbon',
      title: ['الصدق أولًا', 'Honest by design'],
      body: ['شريط ثابت في كل صفحة يوضح أن هذا نموذج عرض، وأن البيانات توضيحية، وأن كل ربط بالأنظمة الخارجية، مثل نظام مختبر المنشأة ونفاذ، محاكاة.', 'A ribbon on every page states that this is a demo, the data are illustrative, and every connection to outside systems, such as the provider’s laboratory system and Nafath, is simulated.'] },
    { page: 'index.html', chapter: C.site, sel: '[data-lang-toggle]',
      title: ['عربي أولًا، وإنجليزي بنقرة', 'Arabic first, English in one click'],
      body: ['الموقع والبوابة ولوحات التشغيل كلها ثنائية اللغة، مع اتجاه صحيح من اليمين لليسار، والتبديل فوري دون إعادة تحميل.', 'The site, the portal and the consoles are fully bilingual with true right-to-left layout, and switching is instant with no reload.'],
      try: ['جرّب التبديل الآن، والجولة تتبعك باللغة الجديدة.', 'Try switching now; the tour follows you in the new language.'] },
    { page: 'index.html', chapter: C.site, sel: '.stats',
      title: ['المشكلة بالأرقام', 'The problem, in numbers'],
      body: ['أرقام منشورة ومصدرها مذكور: ملايين يُفحصون، ونسبة كبيرة تحمل الصفة، لكن ما بعد النتيجة غير منظّم.', 'Published, sourced figures: millions are screened and many carry a trait, yet what follows the result is not organised.'] },
    { page: 'index.html', chapter: C.site, sel: '.strand',
      title: ['المسار في أربع خطوات', 'The pathway in four steps'],
      body: ['تصل النتيجة من مختبر المنشأة، ثم الفهم والاستشارة، ثم رسالة للأسرة بقرارك، ثم الحجز والمتابعة حتى تكتمل الحلقة.', 'The result arrives from the provider’s laboratory, you understand and ask, a letter for your family on your decision, then booking and follow-up until the loop is closed.'] },
    { page: 'index.html', chapter: C.site, sel: '.principles',
      title: ['الثقة مصمّمة من البداية', 'Trust designed in'],
      body: ['ستة مبادئ تحكم كل شاشة: عدم التوجيه، ونتيجتك لك وحدك، وحفظ حالة الحمل فقط، والتصميم للاستضافة داخل المملكة، ومستشار بشري بنقرة، وإحالة الأسئلة الدينية إلى العلماء.', 'Six principles govern every screen: non-directive, your result is yours alone, carrier status only, designed for in-Kingdom hosting, a human one tap away, and religious questions referred to scholars.'] },
    { page: 'how-it-works.html', chapter: C.site, sel: '.entry',
      title: ['أربعة مداخل للمسار', 'Four ways in'],
      body: ['نتيجة حامل قبل الزواج، أو كلا الطرفين حامل، أو نتيجة مولود، أو قريب وصلته الدعوة. لكل مدخل مسار مختلف.', 'A premarital carrier, both partners carriers, a newborn result, or a relative who received the invitation. Each starts a different path.'] },
    { page: 'how-it-works.html', chapter: C.site, sel: '.choices',
      title: ['دعوة ترسلها سمات بموافقة المريض', 'An invitation SIMAT sends with the patient’s consent'],
      body: ['بعد الاستشارة، وبموافقة المريض المكتوبة، يُدخل المريض أرقام أقاربه المعنيّين حسب صلة القرابة، فترسل لهم سمات دعوة بالفحص لا تذكر اسمه ولا الحالة. ومن يقبل من الأقارب يفتح رابطه الخاص ويوافق بنفسه، ونتيجته له وحده.', 'After counselling, and with the patient’s written consent, the patient enters the numbers of the relatives concerned, by family role, and SIMAT sends each a screening-invitation that names neither him nor the condition. A relative who accepts opens his private link and gives his own consent, and his result is his alone.'] },
    { page: 'conditions.html', chapter: C.site, sel: '#rulebooks || .rb',
      title: ['أدلة سريرية قابلة للإعداد', 'Configurable clinical rulebooks'],
      body: ['لكل حالة دليل سريري بإصدارات من خمسة أجزاء: نمط الوراثة، والفحص التأكيدي، ونطاق الدعوة، ومحتوى الاستشارة، ومعيار الرعاية. النطاق الافتراضي الأقارب من الدرجتين الأولى والثانية، أما أبناء العمومة والخؤولة فمن الدرجة الثالثة، ولا تُرسل لهم الدعوة إلا بعد أن يتبيّن أن والدهم أو والدتهم يحمل الصفة. يراجع الدليلَ مختصون، ويعتمده الفريق السريري المسؤول في المنشأة قبل التفعيل؛ والأدلة الحالية بانتظار هذه المراجعة.', 'Each condition has a versioned rulebook in five parts: inheritance pattern, confirmatory test, awareness-message scope, counselling content and care standard. The default scope is first- and second-degree relatives; first cousins are third-degree and are sent the invitation only after their own parent is found to carry the trait. Specialists review the rulebook, and the provider’s responsible clinical team approves it before go-live; the current rulebooks are awaiting that review.'] },
    { page: 'professionals.html', chapter: C.site, sel: '.mock',
      title: ['للممارسين الصحيين', 'For clinicians'],
      body: ['قراءة النتائج مقابل المؤشرات المنشورة، وقائمة فرز للحالات المعقدة، ورعاية مطابقة للإرشادات.', 'Results read against published indices, a triage queue for complex cases, and care checked against guidelines.'] },
    { page: 'providers.html', chapter: C.site, sel: '.ind-list',
      title: ['أربعة أنواع من المنشآت، ومسار واحد', 'Four kinds of provider, one pathway'],
      body: ['تعمل سمات لدى المستشفى الخاص، ومجموعة المستشفيات، والمختبر الطبي، والتجمعات الصحية في مرحلة لاحقة، وتشغّلها كل منشأة لمرضاها. والمختبر الذي لا يملك عيادة وراثية يحيل مرضاه إلى عيادة وراثية متعاقدة عبر عيادة الاستشارة عن بُعد في سمات.', 'SIMAT works for a private hospital, a hospital group and a medical laboratory, with health clusters in a later phase, each running it for its own patients. A laboratory with no genetics clinic refers its patients to a contracted genetics clinic through the SIMAT tele-clinic.'] },
    { page: 'privacy.html', chapter: C.site, sel: '.page-hero',
      title: ['الخصوصية والأخلاقيات', 'Privacy and ethics'],
      body: ['ما نحفظه وما لا نحفظه، ومن يرى ماذا، والموافقة لكل إجراء، وحق السحب والحذف. المنشأة جهة التحكم بالبيانات، وسمات جهة المعالجة.', 'What is stored and what is not, who sees what, consent for each action, and the right to withdraw and delete. The provider is the data controller; SIMAT is the data processor.'] },
    { page: 'faq.html', chapter: C.site, sel: '.grp',
      title: ['الأسئلة الشائعة', 'Frequently asked questions'],
      body: ['إجابات واضحة عن النتائج والأسرة والخصوصية والممارسين، مقسّمة حسب الموضوع.', 'Plain answers about results, family, privacy and clinicians, grouped by topic.'] },
    { page: 'sources.html', chapter: C.site, sel: '.refs',
      title: ['كل رقم له مصدر', 'Every number has a source'],
      body: ['قائمة بكل مرجع استُخدم في الموقع، حتى يستطيع أي محكّم التحقق بنفسه.', 'Every reference used on the site, so any judge can check for themselves.'] },

    /* ---------- patient portal (My SIMAT) ---------- */
    { page: 'portal.html', chapter: C.portal, sel: '.personas', prep: signedOut(0),
      title: ['بوابة المستفيد: أربع قصص توضيحية', 'My SIMAT: four illustrative stories'],
      body: ['اختر من تريد أن تعيش التجربة معه: حامل قبل الزواج، أو خطيبان كلاهما حامل، أو والدان بعد نتيجة مولودتهما، أو قريب فتح الرابط الخاص. والبوابة يشغّلها مستشفى المثال التخصصي (اسم توضيحي) لمرضاه.', 'Choose whose experience to live: a premarital carrier, an engaged couple who both carry, parents after their newborn’s result, or a relative who opened a private link. The portal is run by Mithal Specialist Hospital (illustrative name) for its own patients.'] },
    // Follows NAFATH_SIGNIN in js/portal.js: the Nafath wording shows only when Nafath sign-in is switched on.
    { page: 'portal.html', chapter: C.portal, sel: '.nafath || .signin .form', prep: signedOut(1),
      get title() { var p = P(); return p && p.nafathSignin ? ['الدخول عبر نفاذ (محاكاة)', 'Sign-in with Nafath (simulated)'] : ['الدخول برقم الملف (محاكاة)', 'Sign-in with the file number (simulated)']; },
      get body() { var p = P(); return p && p.nafathSignin ? ['الدخول بالهوية الرقمية عبر نفاذ، أو برقم الملف لدى المنشأة ورمز لمرة واحدة. وهنا محاكاة واضحة دون أي اتصال.', 'Sign-in with the national digital identity through Nafath, or with the provider file number and a one-time code. Here it is clearly simulated, with no connection.'] : ['الدخول برقم الملف لدى المنشأة ورمز لمرة واحدة يصل إلى الجوال المسجّل لديها. وهنا محاكاة واضحة دون أي اتصال.', 'Sign-in with the provider file number and a one-time code sent to the mobile registered with the provider. Here it is clearly simulated, with no connection.']; } },
    { page: 'portal.html', chapter: C.portal, sel: '.res-card', prep: portal('single', 'home'),
      title: ['النتيجة بلغة يفهمها الناس', 'The result, in words people understand'],
      body: ['يوسف يحمل صفة الثلاسيميا بيتا. أول ما يراه: أنه سليم، وأن الصفة ليست مرضًا، ولماذا تهمّ أسرته.', 'Yousef carries the β-thalassaemia trait. The first thing he sees: he is healthy, the trait is not a disease, and why it matters to his family.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.steps', prep: portal('single', 'home'),
      title: ['خطواتك التالية', 'Your next steps'],
      body: ['قائمة تتقدم معك: فهم النتيجة، والاستشارة، ونتيجة الخطيبة، والدعوة إن شئت، والمتابعة. كل خطوة تُشطب عند إتمامها.', 'A checklist that moves with you: understand, counselling, the fiancée’s result, an invitation if you wish, follow-up. Each ticks off when done.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.labtbl', prep: function () { portal('single', 'result')(); var t = document.querySelector('.labtbl'), d = t && t.closest('details'); if (d) d.open = true; },
      title: ['التقرير المخبري كاملًا', 'The full lab report'],
      body: ['القيم الفعلية مع المعدلات المرجعية وما يعنيه كل منها، لمن يريد التفاصيل.', 'The actual values with reference ranges and what each means, for anyone who wants the detail.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.stepper', prep: portal('single', 'session', function (s) { s.sess.step = 0; }),
      title: ['جلسة استشارة وراثية في خمس خطوات', 'A five-step genetic counselling session'],
      body: ['جلسة منظمة بالعربية: نتيجتك، وطريقة الوراثة، وخياراتك، وأسئلتك، ثم ملخص. تتوقف وتعود متى شئت.', 'A structured Arabic session: your result, inheritance, your options, your questions, then a summary. Pause and resume any time.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.seg', with: '.punnett-wrap', block: 'start', prep: portal('single', 'session', function (s) { s.sess.step = 1; }),
      title: ['احتمالات الأبناء', 'The chances for children'],
      body: ['جواب واضح عن السؤال الأهم: هل يمكن أن يُصاب الطفل؟ أربعة أطفال افتراضيين يوضّحون الاحتمالات حسب نتيجة الشريك، دون مصطلحات طبية.', 'A clear answer to the question that matters: could a child be ill? Four example children show the chances for each partner result, with no medical jargon.'],
      try: ['غيّر حالة الشريك وشاهد الاحتمالات تتغيّر.', 'Change the partner’s status and watch the odds change.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.opts', prep: portal('single', 'session', function (s) { s.sess.step = 2; }),
      title: ['كل الخيارات بوزن متساوٍ', 'Every option, equal weight'],
      body: ['لا توصية بالزواج أو عدمه. الخيارات معروضة بالتساوي، والقرار لك.', 'No recommendation to marry or not. Options are shown equally, and the decision is yours.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.qchips', prep: portal('single', 'session', function (s) { s.sess.step = 3; }),
      title: ['أسئلتك، ومن يجيب عنها', 'Your questions, and who answers them'],
      body: ['أسئلة شائعة بإجابات واضحة، والأسئلة الدينية تُحال إلى العلماء المختصين بدل أن يجيب عنها النظام.', 'Common questions with clear answers; religious questions are referred to qualified scholars instead of being answered by the system.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.radio-cards', prep: portal('single', 'session', function (s) { s.sess.step = 4; }),
      title: ['نسجّل الفهم، لا القرار', 'We record understanding, not the decision'],
      body: ['الجلسة تنتهي بسؤال واحد: هل لديك ما تحتاجه لتقرر؟ وهذه الإجابة وحدها تُحسب في مؤشرات الجودة غير المعرِّفة لدى المنشأة.', 'The session ends with one question: do you have what you need to decide? Only that answer counts in the provider’s de-identified quality indicators.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.ftree-wrap', prep: portal('single', 'family'),
      title: ['أسرتك، دون أسماء', 'Your family, without names'],
      body: ['يرى المستفيد أدوار أقاربه المعنيّين فقط: الوالدان والإخوة، ثم الأعمام والعمّات والأخوال والخالات. أما أبناء العمومة والخؤولة فمن الدرجة الثالثة، ولا تُرسل لهم الدعوة إلا بعد أن يتبيّن أن والدهم أو والدتهم يحمل الصفة. لا أسماء ولا أعمار ولا نتائج، حفاظًا على خصوصية كل فرد.', 'The person sees only the roles of the relatives concerned: parents and siblings, then aunts and uncles on both sides. First cousins are third-degree and are sent the invitation only after their own parent is found to carry the trait. No names, ages or results, to protect everyone’s privacy.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.fam-groups', with: '.note-priv', prep: portal('single', 'family'),
      title: ['دعوة لا تذكر أحدًا', 'An invitation that names no one'],
      body: ['لا يتواصل موظفو المنشأة مع أي قريب. بموافقتك المكتوبة تُدخل رقمًا لكل دور معنيّ تختاره، فترسل سمات دعوة لا تذكر اسمك ولا الحالة، ورابطًا خاصًا لا يفتح المعلومات إلا بعد موافقة القريب. ولا يرى أحد نتيجة غيره.', 'Provider staff never contact any relative. With your written consent you enter a number for each role concerned that you choose, and SIMAT sends a screening-invitation that names neither you nor the condition, with a private link that opens the information only after the relative consents. Nobody sees anyone else’s result.'] },
    { page: 'portal.html', chapter: C.portal, sel: '#fam-letters', block: 'start', prep: portal('single', 'family', function (s) { s.cons.family = true; }),
      title: ['أنت من يشارك الرسالة', 'SIMAT sends the message'],
      body: ['بعد موافقتك يظهر لكل دور خيار: دعوة ترسلها سمات إلى الرقم الذي تُدخله، أو رسالة بكلماتك ترسلها أنت، أو «ليس الآن». وترى عدد من وافق من أقاربك بأنفسهم فقط، لا من هم.', 'Once you consent, each role gets a choice: an invitation SIMAT sends to the number you enter, a message in your own words that you send yourself, or “Not now”. You see only a count of relatives who consented themselves, never who.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.slots || .types', prep: portal('single', 'appts', function (s) { s.book = { t: 'counsel', f: 2, s: null }; }),
      title: ['الحجز في نظام مواعيد المنشأة (محاكاة)', 'Booking in the provider’s appointment system (simulated)'],
      body: ['حجز جلسة استشارة أو فحص: النوع، ثم المكان، ثم الموعد. التكلفة أو التغطية التأمينية تظهر قبل التأكيد، والتذكيرات يمكن إيقافها.', 'Book a counselling session or a test: type, place, then slot. Cost or insurance cover is shown before you confirm, and reminders can be switched off.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.sheet', prep: portal('single', 'home', function (s, st) { st.sheet = true; st.sheetTab = 'chat'; }),
      title: ['مستشار بشري بنقرة واحدة', 'A human counsellor, one tap away'],
      body: ['في كل شاشة زر للتحدث مع مستشار وراثي: محادثة، أو اتصال بخط رعاية المرضى لدى المنشأة، أو موعد مرئي في عيادة الاستشارة عن بُعد لديها.', 'Every screen has a button to reach a genetic counsellor: chat, a call to the provider’s patient-care line, or a video appointment in its tele-clinic.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.punnett-wrap || .punnett || .stepper', prep: portal('couple', 'session', function (s) { s.sess.step = 1; }),
      title: ['عندما يحمل الطرفان الصفة', 'When both partners carry'],
      body: ['يوسف وريم: احتمال 1 من 4 في كل حمل، وجلسة مشتركة لهما، وكل الخيارات بوزن متساوٍ.', 'Yousef and Reem: a 1-in-4 chance in each pregnancy, a joint session for the couple, and every option with equal weight.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.res-card', prep: portal('newborn', 'home'),
      title: ['من نتيجة المولود إلى الأسرة', 'From a newborn result to the family'],
      body: ['هند وفيصل: مولودتهما سارة تحمل الصفة، إذن أحدهما على الأقل حامل. المسار يبدأ بفحص الوالدين، ثم دعوة للعائلتين إن اختارا ذلك.', 'Hind and Faisal: baby Sara carries the trait, so at least one parent does. The path starts by testing both parents, then an invitation for both families if they choose.'] },
    { page: 'portal.html', chapter: C.portal, sel: '.res-card', prep: portal('relative', 'home'),
      title: ['القريب الذي فتح رابط الأسرة', 'The relative who opened a family link'],
      body: ['عبدالله وصلته من سمات دعوة لا تذكر اسم أحد ولا الحالة. إن قبل، يفتح رابطه الخاص ويوافق بنفسه، فيرى الفحص المقترح له ويحجزه في أي مختبر مرخّص، ونتيجته له وحده.', 'Abdullah received an invitation from SIMAT that names no one and no condition. If he accepts, he opens his private link and gives his own consent, then sees the test suggested for him and books it at any licensed laboratory; his result is his alone.'],
      try: ['سجّل بنفسك، واحجز الفحص، ثم «تقديم الوقت 18 يومًا» لترى النتيجة تصل.', 'Register yourself, book the test, then “Advance 18 days” to see the result arrive.'] },
    { page: 'portal.html', chapter: C.portal, sel: 'table.vis || .cons', prep: portal('single', 'privacy'),
      title: ['الخصوصية بيد المستفيد', 'Privacy in the person’s hands'],
      body: ['جدول واضح لمن يرى ماذا، وموافقات منفصلة لكل إجراء، وطلب سحب الموافقات أو حذف البيانات.', 'A clear table of who sees what, separate consents for each action, and requests to withdraw consent or delete data.'] },

    /* ---------- clinical workspace + tele-clinic ---------- */
    { page: 'clinical.html', chapter: C.clinic, sel: '#tab-1 || main', prep: clinTab(1, 'bthal'),
      title: ['مساحة العمل السريرية', 'The clinical workspace'],
      body: ['ما يراه الطبيب والمستشار في أربع مراحل: قراءة النتيجة، ثم الحلقة العائلية، ثم فحوص الرعاية، ثم الاستشارة عن بُعد.', 'What the clinician and counsellor see, in four stages: reading the result, the family loop, care checks, then the tele-consult.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#tab-1 table || #tab-1', prep: clinTab(1, 'bthal'),
      title: ['قراءة النتيجة مقابل المؤشرات المنشورة', 'Reading the result against published indices'],
      body: ['قيم تعداد الدم تُقرأ تلقائيًا مقابل أربعة مؤشرات تمييز منشورة (منتزر، وشاين ولال، وإنجلاند وفريزر، وسريفاستافا)، مع الحد الفاصل والنتيجة لكل منها.', 'Blood-count values are read automatically against four published discrimination indices (Mentzer, Shine & Lal, England & Fraser, Srivastava), with the cut-off and finding for each.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#presets', prep: clinTab(1, 'bthal'),
      title: ['حالات واقعية للتجربة', 'Realistic cases to try'],
      body: ['بدّل بين الحالات، منها نقص حديد يشبه الصفة، وصفة الخلايا المنجلية، وفقر الدم المنجلي، وشاهد التفسير يتغيّر.', 'Switch between cases, including an iron-deficiency look-alike, sickle cell trait and sickle cell disease, and watch the interpretation change.'],
      try: ['اختر «نقص حديد مشابه» وقارن.', 'Pick “Iron deficiency mimic” and compare.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#assay-seg || #edit-values', prep: clinTab(1, 'bthal'),
      title: ['فحص تأكيدي عند الحاجة، وقيم قابلة للتعديل', 'Reflex confirmation and editable values'],
      body: ['إن لم يتوفر إلا تعداد الدم، تُصنّف النتيجة «مشتبهة» ويُطلب الفحص التأكيدي بنقرة. ويمكن تعديل أي قيمة لترى التصنيف يتغيّر فورًا.', 'With a blood count only, the result is classed as suspected and confirmatory testing is ordered in one click. Any value can be edited to watch the classification change live.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#pedigree || #tab-2', prep: clinTab(2, 'bthal'),
      title: ['الحلقة العائلية', 'The family loop'],
      body: ['شجرة الأسرة بالأدوار فقط، كما يراها المريض: لا أسماء ولا أعمار ولا نتائج للأقارب. النقطة الذهبية تعني أن الدور معنيّ، ولا تصله إلا دعوة ترسلها سمات إن شاء المريض. لا تحتفظ المنشأة بشجرة معرَّفة، ولا يظهر القريب مسجَّلًا إلا إذا سجّل بنفسه ووافق على الربط.', 'The family tree with roles only, as the patient sees it: no relatives’ names, ages or results. A gold dot marks a role concerned, reached only by an invitation SIMAT sends if the patient chooses. The provider keeps no identified tree; a relative shows as registered only if he registered himself and consented to linking.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#t2-consent-row || #tab-2', prep: clinTab(2, 'bthal'),
      title: ['موافقة المريض أولًا', 'The patient’s consent comes first'],
      body: ['لا يُجهَّز شيء للأسرة دون موافقة المريض المكتوبة على إشعار الأسرة. الموافقة اختيارية، وله أن يسحبها متى شاء فيتوقف المسار. لذلك يبقى زر تجهيز الدعوة معطّلًا حتى تُسجَّل الموافقة الموقّعة هنا، أو عند توقيعها في ختام جلسة الاستشارة عن بُعد.', 'Nothing is prepared for the family without the patient’s written consent to family notification. The consent is optional, and he may withdraw it at any time, which stops the pathway. So the button that prepares the invitation stays disabled until the signed consent is recorded here, or when it is signed at the close of the tele-consult.'],
      try: ['ضع علامة على «تسجيل موافقة المريض المكتوبة الموقّعة على إشعار الأسرة»، وشاهد زر تجهيز الرسالة يُفعَّل.', 'Tick “Record the patient’s signed written consent to family notification” and watch the button that prepares the letter unlock.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#letter-details || #letter || #tab-2', prep: function () { clinTab(2, 'bthal')(); var d = document.getElementById('letter-details'); if (d) d.open = true; },
      title: ['الدعوة', 'The invitation'],
      body: ['دعوة جاهزة بالعربية أو الإنجليزية، بنبرة رسمية أو مطمئنة، ترسلها سمات. لا تذكر اسم المريض ولا الحالة ولا تحمل عرضًا، ولا تُرسل إلا بقرار المريض. ومعلومات الفحص تظهر للقريب في رابطه الخاص بعد موافقته.', 'A ready invitation in Arabic or English, formal or reassuring, sent by SIMAT. It names neither the patient nor the condition and carries no offer, and it is sent only if the patient decides. Test information appears to the relative in his private link after he consents.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#advance-btn', prep: clinTab(2, 'bthal'),
      title: ['تقديم الوقت', 'Fast-forward time'],
      body: ['زر للعرض يقدّم الوقت 30 يومًا: بعض الأقارب الذين وصلتهم الرسالة يختارون التسجيل بأنفسهم والفحص، وقد تظهر نتيجة تغيّر خطة العلاج، مثل أخت متوافقة لزراعة الخلايا الجذعية.', 'A demo button that moves time forward 30 days: some relatives who received the letter choose to register themselves and get tested, and a finding can change the treatment plan, such as a sister who is a stem-cell transplant match.'],
      try: ['سجّل موافقة المريض أولًا، ثم اضغط «تجهيز الدعوة للأدوار المعنيّة»، ثم «+30 يوماً»، ثم افتح فحوص الرعاية.', 'Record the patient’s consent first, then press “Prepare the invitation for the roles concerned”, then “+30 days”, then open Care checks.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#care-summary || #tab-3', prep: clinTab(3),
      title: ['فحوص الرعاية', 'Care checks'],
      body: ['رعاية المصاب مقابل الإرشادات: منحنى الفيريتين، والتصوير، والالتزام بالعلاج، وتوافق الأشقاء، مع ملخص لما تحقق وما يحتاج متابعة.', 'Care for the affected patient checked against guidelines: ferritin trend, imaging, adherence and sibling matching, with a summary of what is on target and what needs attention.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#fac-seg || #tab-3', prep: clinTab(3),
      title: ['ما يتوفر محليًا، وما يحتاج إحالة', 'What is available locally, and what needs a referral'],
      body: ['بدّل بين مستشفى مرجعي ومنشأة طرفية: إن لم يتوفر التصوير المطلوب تظهر الإحالة بنقرة، داخل شبكة المنشأة أو بخطاب إحالة إلى مركز خارجي. واعتماد طبيب الدم يُلغى تلقائيًا إن عُدّل شيء بعده.', 'Switch between a tertiary hospital and a peripheral facility: if the needed imaging is missing, a one-click referral appears, inside the provider’s network or by referral letter to an external centre. The haematologist’s sign-off is cancelled automatically if anything is changed afterwards.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '.tele-list || #tab-4', with: '#tele-main', prep: clinTab(4),
      title: ['الاستشارة عن بُعد', 'Tele-consult'],
      body: ['جلسات اليوم تُبنى من الشاشات السابقة: إبلاغ النتيجة، والجلسة المشتركة للخطيبين، وموافقة وليّ الأمر لفحص الطفلة، ومراجعة رعاية مع طبيب الدم، ونتيجة قريب سجّل بنفسه. ولا تبدأ جلسة قبل اكتمال شروطها الأساسية.', 'Today’s sessions are built from the earlier screens: the result disclosure, the couple session, a guardian’s consent for the child’s test, a care review with the haematologist, and the result of a relative who registered himself. No session starts before its required checks are complete.'],
      try: ['افتح «موافقة وليّ الأمر» واطلب التوقيع عبر نفاذ.', 'Open “Guardian consent” and request the Nafath signature.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '.tele-room-panel || #tele-main', delay: 300, prep: function () { clinTab(4)(); var x = document.querySelector('[data-sess^="idx-"]'); if (x) x.click(); setTimeout(function () { var b = document.getElementById('tele-start'); if (b && !b.disabled) b.click(); }, 60); },
      title: ['غرفة الجلسة', 'The session room'],
      body: ['محاور الجلسة، وما يُعرض على شاشة المريض بالأدوار فقط، وترجمة نصية، وإيقاف للخصوصية، وإضافة مترجم بموافقة المريض. إن ضعف الاتصال يتحول الفيديو إلى صوت ثم إلى الجوال الموثّق دون فقدان شيء.', 'The agenda, what is shown on the patient’s screen with roles only, live captions, a privacy pause, and an interpreter added with the patient’s agreement. If the connection weakens, video falls back to audio, then to the verified mobile, with nothing lost.'],
      try: ['اختر «انقطع» من شريط الاتصال.', 'Choose “Dropped” on the connection bar.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#tele-main', delay: 400, prep: function () { clinTab(4)(); var x = document.querySelector('[data-sess^="idx-"]'); if (x) x.click(); setTimeout(function () { var b = document.getElementById('tele-start'); if (b && !b.disabled) b.click(); setTimeout(function () { var e = document.getElementById('tele-end'); if (e) e.click(); }, 60); }, 60); },
      title: ['الإغلاق والاعتماد', 'Closing and signing'],
      body: ['ملخص للمريض يمر بفحص حياد، وتسجيل الفهم والجاهزية للقرار، وإجراءات توقَّع عبر نفاذ. عند الاعتماد تُطبّق آثارها على الشاشات الأخرى ويُحفظ سجل تدقيق.', 'A patient summary that passes a neutrality check, understanding and readiness to decide recorded, and actions signed through Nafath. On signing, their effects apply to the other screens and an audit trail is kept.'],
      try: ['اضغط «أدخل عبارة توجيهية للتجربة».', 'Press “Insert a directive phrase to test”.'] },
    { page: 'telehealth.html', hash: 'today', chapter: C.clinic, sel: '#tx-next', with: '#tx-wait',
      title: ['عيادة الاستشارة عن بُعد', 'The tele-clinic'],
      body: ['لوحة مستقلة لمستشار المنشأة: الجلسة التالية مع عدّ تنازلي، وغرفة انتظار افتراضية يظهر فيها من سجّل وصوله ونتيجة اختبار جهازه، وجدول اليوم، وتنبيهات مثل رسالة قد تكون عاجلة أو خطر عدم الحضور.', 'A separate dashboard for the provider’s counsellor: the next session with a countdown, a virtual waiting room showing who has checked in and their device test, today’s schedule, and alerts such as a possibly urgent message or a no-show risk.'] },
    { page: 'telehealth.html', hash: 'case-mona', chapter: C.clinic, sel: '#tx-file', with: '#tx-gate',
      title: ['ملف الحالة لكل موعد', 'A case file for every appointment'],
      body: ['يفتح كل موعد ملفه: السبب، والنتائج، والأسرة، والجلسات السابقة، والموافقات، والمرفقات. وبجانبه شروط ما قبل الاتصال: لا تبدأ الجلسة قبل توقيع الموافقة والتحقق من الولاية.', 'Each appointment opens its file: reason, results, family, past sessions, consents and attachments. Beside it, the pre-call checks: the session cannot start before consent is signed and guardianship verified.'],
      try: ['اضغط «طلب توقيع عبر نفاذ» وشاهد زر البدء يُفعَّل.', 'Press “Request Nafath signature” and watch the start button unlock.'] },
    { page: 'telehealth.html', hash: 'inbox', chapter: C.clinic, sel: '#cx-view .cx-grid',
      title: ['الرسائل الآمنة والطلبات', 'Secure messages and requests'],
      body: ['أسئلة المرضى بين الجلسات داخل البوابة، مع فرز آلي للرسائل العاجلة يوجّه إلى الطوارئ، وإحالة الأسئلة الشرعية إلى العلماء. وطلبات الحجز من البوابة وعيادات المنشأة ومختبرها ورابط الأسرة في طابور واحد.', 'Patients’ questions between sessions, inside the portal, with automatic triage that directs urgent messages to emergency care and refers religious questions to scholars. Booking requests from the portal, the provider’s clinics, its laboratory and the family link share one queue.'] },
    { page: 'clinical.html', chapter: C.clinic, sel: '#rb-seg', prep: clinTab(1),
      title: ['دليل سريري ثانٍ بنقرة', 'A second rulebook in one click'],
      body: ['التبديل إلى فقر الدم المنجلي يعيد بناء كل شيء: الحالات، والإرشادات، والفحوص المطلوبة.', 'Switching to sickle cell disease rebuilds everything: the cases, the guidelines and the checks required.'] },

    /* ---------- provider console ---------- */
    { page: 'provider-console.html', hash: 'overview', chapter: C.pc, sel: '#pc-type || #pc-filters', prep: pc('overview'),
      title: ['لوحة المنشأة', 'The provider console'],
      body: ['واجهة المنشأة الصحية المتعاقدة لتشغيل سمات لمرضاها. اختر نوع المنشأة: مستشفى، أو مجموعة مستشفيات، أو مختبر طبي، أو تجمع صحي (مرحلة لاحقة)، فتتغيّر الأرقام والفروع ومسار الاستشارة تبعًا له.', 'The contracted provider’s own interface for running SIMAT for its patients. Choose the provider type: hospital, hospital group, medical laboratory or health cluster (later phase), and the figures, branches and counselling route change with it.'],
      try: ['اختر «مختبر طبي» لترى العيادة الوراثية المتعاقدة في خدمة الاستشارة.', 'Pick “Medical laboratory” to see the contracted genetics clinic under Counselling service.'] },
    { page: 'provider-console.html', hash: 'overview', chapter: C.pc, sel: '#pc-headline', prep: pc('overview'),
      title: ['المؤشر الرئيس', 'The headline measure'],
      body: ['أقارب وافقوا بأنفسهم وفُحصوا خلال 90 يومًا من أول نتيجة في الأسرة، في أي مختبر مرخّص. نقيس جودة القرار ووصول الأسرة إلى الفحص، لا اتجاه القرار، ولا يُحتسب إلغاء زواج نجاحًا أبدًا.', 'Relatives who consented themselves and were tested within 90 days of the first result in the family, at any licensed laboratory. We measure the quality of decisions and the family’s access to testing, not their direction; a cancelled marriage is never counted as success.'] },
    { page: 'provider-console.html', hash: 'results', chapter: C.pc, sel: '#pc-res-table', prep: pc('results'),
      title: ['صندوق النتائج', 'The results inbox'],
      body: ['كل نتيجة فحص وراثي من مختبر المنشأة تصل هنا من نظام المختبر (محاكاة): فحص ما قبل الزواج، وفحص حديثي الولادة، والفحوص التشخيصية وفحوص حمل الصفة. وتُتابَع كل نتيجة من الاستلام إلى الشرح في البوابة ثم الاستشارة.', 'Every genetic test result from the provider’s laboratory arrives here from the lab system (simulated): premarital, newborn, diagnostic and carrier tests. Each is followed from receipt to explanation in the portal, then counselling.'],
      try: ['اختر صفًا لفتح النتيجة وإسناد مستشار.', 'Select a row to open the result and assign a counsellor.'] },
    { page: 'provider-console.html', hash: 'patients', chapter: C.pc, sel: '#pc-no-tree-note', prep: pc('patients'),
      title: ['الأسرة بالأدوار فقط', 'The family, by role only'],
      body: ['لا تحتفظ المنشأة بشجرة أسرة معرَّفة. تظهر الأسرة بالأدوار فقط، ولا يوجد سجل لأي قريب إلا إذا وافق بنفسه، فيكون السجل سجلّه هو، ولا يُربط بملف المريض إلا بموافقة الطرفين عبر رمز الأسرة.', 'The provider keeps no identified family tree. The family appears by role only; no record exists for a relative unless he consents himself, that record is his own, and it is linked to the patient’s file only if both consent through the family code.'] },
    { page: 'provider-console.html', hash: 'notification', chapter: C.pc, sel: '#pc-board-panel', block: 'start', prep: pc('notification'),
      title: ['مسار إبلاغ الأسرة', 'The family-notification pathway'],
      body: ['لوحة بمراحل المسار: موافقة المريض المكتوبة، ثم الأدوار المعنية، ثم تجهيز الدعوة، ثم إدخال المريض بنفسه أرقام أقاربه في بوابته لترسلها سمات. لا يوجد هنا أي إجراء يجمع فيه الموظف رقم قريب أو يرسل إليه شيئًا، وإن سحب المريض موافقته يتوقف المسار فورًا.', 'A board of the pathway’s stages: the patient’s written consent, the roles concerned, the invitation prepared, then the patient enters his relatives’ numbers himself in his portal for SIMAT to send. Nothing here lets staff collect a relative’s number or send him anything, and if the patient withdraws consent the pathway stops at once.'],
      try: ['اختر بطاقة لفتح مسار المريض.', 'Select a card to open the patient’s pathway.'] },
    { page: 'provider-console.html', hash: 'notification', chapter: C.pc, sel: '#pc-letter', block: 'start', prep: pc('notification'),
      title: ['معاينة الدعوة والرابط', 'Invitation and link preview'],
      body: ['الخطوة الأولى دعوة نصية من سمات لا تذكر اسمًا ولا حالة. والخطوة الثانية صفحة الرابط الخاص، ولا تُفتح إلا بعد قبول القريب وموافقته، وتشرح الحالة عمومًا والفحص المقترح. لا عرض تجاري، والمريض هو من يقرّر الإرسال.', 'Step one is a screening-awareness text from SIMAT that names no one and no condition. Step two is the private link page, which opens only after the relative accepts and consents, and explains the condition in general terms and the suggested test. No commercial offer; the patient decides whether it is sent.'] },
    { page: 'result-desk.html', chapter: C.pc, sel: '#rd-roles', block: 'start', prep: rd(3),
      title: ['مكتب النتائج: الأدوار المعنية', 'The result desk: roles concerned'],
      body: ['من نتيجة واحدة في نظام المختبر، وبعد موافقة المريض المكتوبة، يحسب محرّك الأقارب الأدوار المعنية في الجولة الأولى ولكل دور سببه. أبناء العمومة والخؤولة والأدوار الأبعد خطوة لاحقة، لا تُعرض إلا بعد أن تأتي نتيجة قريب أقرب إيجابية. أدوار فقط، بلا أسماء.', 'From one result in the laboratory system, and after the patient’s written consent, the kinship engine works out the roles concerned in the first round, each with its reason. First cousins and more distant roles are a next step, offered only after a closer relative tests positive. Roles only, no names.'],
      try: ['غيّر «العرض» في الأعلى إلى موظف الاستقبال: تبقى الأدوار والخطوات، ويختفي اسم الحالة والاحتمالات.', 'Change “View” at the top to Front desk: the roles and steps stay, the condition name and the chances disappear.'] },
    { page: 'result-desk.html', chapter: C.pc, sel: '#rd-nothing-sent', with: '#rd-summary', prep: rd(5),
      title: ['ما سُلّم للمريض، ولا شيء غيره', 'What the patient was given, and nothing else'],
      body: ['يُختم المسار بملخّص ما أُعطي للمريض: دعوات في بوابته، لكل دور رابط خاص ترسله سمات إلى رقم يُدخله المريض. لم يُرسَل شيء إلى أي قريب، ولم يُطلب أو يُسجَّل اسم أي قريب ولا بيانات تواصله؛ المريض هو من يقرّر هل يسلّم كل رسالة.', 'The pathway ends with a summary of what the patient was given: invitations, printed or in his portal, each role with its private link. Nothing was sent to any relative, and no relative’s name or contact details were requested or recorded; the patient decides whether to pass on each letter.'] },
    { page: 'provider-console.html', hash: 'consent', chapter: C.pc, sel: '#pc-con-table', with: '#pc-viewas', prep: pc('consent'),
      title: ['الموافقات ومن يرى ماذا', 'Consents and who sees what'],
      body: ['دفتر بكل موافقة: الفحص، والاستشارة، وإبلاغ الأسرة، والربط بين أفراد الأسرة، ولكل صاحب موافقة سحبها متى شاء. وبجانبه السجل كما يراه كل دور: موظف الاستقبال يرى المواعيد والأدوار دون الحالة.', 'A ledger of every consent: test, counselling, family notification and linking between family members, each withdrawable by its owner. Beside it, the record as each role sees it: front-desk staff see appointments and roles, not the condition.'],
      try: ['غيّر «اعرض السجل كما يراه» إلى موظف الاستقبال.', 'Switch “Show the record as seen by” to Front desk.'] },
    { page: 'provider-console.html', hash: 'data', chapter: C.pc, sel: '#pc-data-roles', prep: pc('data'),
      title: ['أدوار البيانات', 'Data roles'],
      body: ['المنشأة جهة التحكم بالبيانات، وستكون سمات جهة المعالجة بموجب اتفاقية معالجة بيانات. التصميم للاستضافة داخل المملكة، وتُحفظ النتائج فقط دون بيانات جينومية خام، والتصميم يهدف إلى التوافق مع نظام حماية البيانات الشخصية.', 'The provider is the data controller and SIMAT will be the data processor, under a data-processing agreement. Data are designed to be hosted inside Saudi Arabia, only results are stored with no raw genomic data, and the design aims to align with the Personal Data Protection Law.'] },
    { page: 'provider-console.html', hash: 'settings', chapter: C.pc, sel: '#pc-gov-note', prep: pc('settings'),
      title: ['مرحلة لاحقة: الجهات الحكومية', 'Later phase: government bodies'],
      body: ['التجمعات الصحية والقطاع الحكومي مرحلة لاحقة في خطة سمات، وليسا العميل الحالي. لوحة الجهة المشرفة عرض توضيحي لتلك المرحلة، منفصلة عن لوحة المنشأة ولا تشاركها أي بيانات، ويعرضها الفصل الأخير الاختياري من الجولة.', 'Health clusters and the government sector are a later phase of SIMAT’s plan, not the current customer. The authority console is an illustrative view of that phase, separate from the provider console and sharing no data with it; the optional last chapter of the tour shows it.'] },

    /* ---------- wrap-up ---------- */
    { page: 'index.html', chapter: C.end, sel: null,
      title: ['هذه سمات', 'That is SIMAT'],
      body: ['من نتيجة فحص واحدة إلى قرار مستنير لأسرة كاملة، تشغّلها المنشأة الصحية لمرضاها، من شاشة المريض إلى لوحة المنشأة. يمكنك إنهاء الجولة هنا، أو المتابعة إلى فصل أخير اختياري عن المرحلة اللاحقة.', 'From one screening result to an informed decision for a whole family, run by the healthcare provider for its own patients, from the patient’s screen to the provider console. End the tour here, or press Next for an optional last chapter on the later phase.'] },

    /* ---------- government channel (alternative, optional; console.html steps kept as they were) ---------- */
    { page: 'console.html', hash: 'overview', chapter: C.console, sel: '#cx-view .panel || #cx-view', prep: closeBuilder,
      title: ['لوحة الجهة المشرفة', 'The authority console'],
      body: ['فصل اختياري عن المرحلة اللاحقة: عرض توضيحي لما يمكن أن تراه جهة صحية حكومية بعد المرحلة الخاصة، منفصل عن لوحة المنشأة. ليست عميلًا حاليًا ولا جهة مشغّلة، والبيانات توضيحية.', 'Optional chapter on the later phase: an illustrative view of what a public health body could see after the private-sector phase, separate from the provider console. Not a current customer or operator; the data are illustrative.'] },
    { page: 'console.html', hash: 'overview', chapter: C.console, sel: '#cx-view .funnel',
      title: ['قمع الحلقة العائلية', 'The family cascade funnel'],
      body: ['من النتائج المستلمة إلى الاستشارة، ثم من الأقارب المحددين إلى المدعوين والمحجوزين والمفحوصين. وسمات لا تعدّ إلغاء الزواج نجاحًا أبدًا.', 'From results received to counselling, then from relatives identified to invited, booked and tested. SIMAT never counts a cancelled marriage as success.'] },
    { page: 'console.html', hash: 'overview', chapter: C.console, sel: '#f-period',
      title: ['الفترة والمنطقة', 'Period and region'],
      body: ['كل الأرقام تتغيّر حسب الفترة والمنطقة المختارة، وتجمع المناطق دائمًا إلى الرقم الوطني.', 'Every figure follows the chosen period and region, and regions always add up to the national total.'] },
    { page: 'console.html', hash: 'regions', chapter: C.console, sel: '#cx-view svg.samap || #cx-view .panel', block: 'center',
      title: ['خريطة المملكة الحقيقية', 'A real map of the Kingdom'],
      body: ['المناطق الثلاث عشرة بحدودها الفعلية، ملوّنة حسب المؤشر المختار، مع النسبة على كل منطقة.', 'The thirteen regions with their real boundaries, shaded by the chosen indicator, with the value on each region.'],
      try: ['اضغط على أي منطقة لترى تفاصيلها.', 'Click any region to see its detail.'] },
    { page: 'console.html', hash: 'families', chapter: C.console, sel: '#cx-view .panel',
      title: ['الأسر، دون هوية', 'Families, de-identified'],
      body: ['متابعة كل أسرة برمز فقط: المرحلة، والأقارب المدعوون، ومن حجز ومن فُحص، مع مسار زمني للحالة.', 'Each family followed by code only: stage, relatives invited, who booked and who was tested, with a case timeline.'] },
    { page: 'console.html', hash: 'record', chapter: C.console, sel: '#cx-view .panel.span-8', with: '.rec-side',
      title: ['ملف الأسرة الكامل', 'The full family record'],
      body: ['لفريق الحالات المخوَّل في الجهة الصحية فقط: الشجرة بالأسماء والأعمار والنتائج، والسجل الطبي ذو الصلة لكل فرد، وقرار الجهة في إرسال الدعوات والرسائل أو تأجيلها. ويُسجَّل كل إجراء في سجل التدقيق.', 'For the authority’s authorised case team only: the pedigree with names, ages and results, each member’s relevant medical history, and the authority’s decision to send or hold invitations and messages. Every action is written to the audit log.'] },
    { page: 'console.html', hash: 'counselling', chapter: C.console, sel: '#cx-view .panel',
      title: ['الاستشارة والكوادر', 'Counselling and workforce'],
      body: ['طابور فرز بالأولوية ووقت الاستجابة المستهدف، وتحويل الحالة إلى مستشفى صحة الافتراضي أو إحالتها إلى العلماء، وعبء العمل لكل مستشار.', 'A triage queue with priority and target response times, hand-off to Seha Virtual Hospital or referral to scholars, and workload per counsellor.'] },
    { page: 'console.html', hash: 'rulebooks', chapter: C.console, sel: '#rb-grid || #cx-view .stat-row', prep: closeBuilder,
      title: ['الحالات والأدلة السريرية', 'Conditions and rulebooks'],
      body: ['دليل لكل حالة بإصدارات ومراجعة واعتماد قبل التشغيل. البداية: الثلاسيميا بيتا وفقر الدم المنجلي والتليف الكيسي.', 'A versioned rulebook per condition, reviewed and approved before go-live. To start: β-thalassaemia, sickle cell disease and cystic fibrosis.'] },
    { page: 'console.html', hash: 'rulebooks', chapter: C.console, sel: '#rb-new || [data-act="rb-new"]', prep: closeBuilder,
      title: ['إضافة حالة جديدة', 'Adding a new condition'],
      body: ['منشئ من ست خطوات لحالة جديدة: الاسم، ونمط الوراثة، ومعايير الفحص، ونطاق دعوة الأقارب مع جدول احتمالات يتحدّث فورًا، ثم المراجعة والاعتماد على ثلاث مراحل.', 'A six-step builder for a new condition: name, inheritance pattern, test criteria, which relatives to invite with a live risk table, then review and three-stage approval.'],
      try: ['اضغط الزر وجرّب المنشئ بنفسك.', 'Press the button and try the builder yourself.'] },
    { page: 'console.html', hash: 'content', chapter: C.console, sel: '#cx-view .panel',
      title: ['مكتبة المحتوى', 'Content library'],
      body: ['نصوص الاستشارة والرسائل بإصدارات واعتماد، ومعاينة خطاب الدعوة الرسمي بنبرة رسمية أو مطمئنة.', 'Versioned, approved counselling texts and messages, with a preview of the official invitation in a formal or reassuring tone.'] },
    { page: 'console.html', hash: 'reports', chapter: C.console, sel: '#cx-view .panel',
      title: ['التقارير', 'Reports'],
      body: ['تقارير مجمّعة وغير معرّفة للجهات الوطنية، تُخفي الأعداد الصغيرة حمايةً للخصوصية، دون أسماء ودون بيانات جينومية.', 'Aggregated, de-identified reports for public health bodies that suppress small counts to protect privacy, with no names and no genomic data.'],
      try: ['اضغط «إنشاء معاينة» على أي تقرير.', 'Press “Generate preview” on any report.'] },
    { page: 'console.html', hash: 'privacy', chapter: C.console, sel: '#cx-view .panel',
      title: ['الخصوصية والتدقيق', 'Privacy and audit'],
      body: ['سجل الوصول، والموافقات، وطلبات الحذف، وموقع استضافة البيانات.', 'Access log, consents, deletion requests and data residency.'] },
    { page: 'console.html', hash: 'integrations', chapter: C.console, sel: '#cx-view .int-grid || #cx-view .panel',
      title: ['الربط بالأنظمة الوطنية', 'National integrations'],
      body: ['صحتي، ونفاذ، ونفيس، وأنظمة المختبرات، ومستشفى صحة الافتراضي. كلها محاكاة في النموذج وتتطلب موافقة مالك كل نظام.', 'Sehhaty, Nafath, NPHIES, lab systems and Seha Virtual Hospital. All simulated in the demo; each needs its owner’s approval.'] },
    { page: 'console.html', hash: 'users', chapter: C.console, sel: '#cx-view .panel',
      title: ['المستخدمون والصلاحيات', 'Users and roles'],
      body: ['صلاحيات حسب الدور بأقل وصول لازم، والدخول عبر نفاذ.', 'Role-based permissions with least-privilege access, and sign-in through Nafath.'] },
  ];
})();

/* ---------- judge-card walkthroughs (Mo, 27 Nov): one short patient-side tour per card case ----------
   Opened by the QR on each judge card: index.html?ts=j1|j2|j3&tour=0 (via q/1–6). Same engine and look as the full tour;
   it ends on the home page and leaves the visitor free to explore. Personas scdsingle / cfbaby / relscd / relcf live in portal.js. */
(function () {
  function P() { return window.__portal; }
  function portal(persona, view, mut) {
    return function () {
      var p = P(); if (!p) return;
      var st = p.st(); st.signed = true; st.nafath = 0; st.persona = persona; st.sheet = null; st.view = view;
      p.render();
      if (mut) { mut(st.ps[persona], st); p.render(); }
      try { history.replaceState(null, '', location.pathname + location.search + '#' + view); } catch (e) {}
    };
  }
  var CH = { start: ['جولة بطاقتك', 'Your card’s walkthrough'], pat: ['ما يراه المستفيد', 'What the patient sees'], rel: ['ما يراه القريب', 'What the relative sees'], end: ['الختام', 'Wrap-up'] };

  var CASES = {
    j1: {
      persona: 'scdsingle', rel: 'relscd',
      intro: ['بطاقتك لشخص علم أنه يحمل صفة فقر الدم المنجلي. في دقيقة سترى ما يراه في سمات: نتيجته بلغة بسيطة، وأسرته بالأدوار فقط، والدعوة التي ترسلها سمات لأقاربه بموافقته، وما يراه القريب. ثم الموقع كله لك.', 'Your card is for someone who has learned they carry the sickle cell trait. In a minute you will see what they see in SIMAT: the result in plain words, the family by role only, the invitation SIMAT sends to relatives with their consent, and what a relative sees. Then the whole site is yours.'],
      result: ['يوسف يحمل صفة الخلايا المنجلية. أول ما يقرؤه: أنه سليم، وأن الصفة ليست مرضًا ولن تصبح مرضًا، ولماذا تهمّ أبناءه في المستقبل وأقاربه.', 'Yousef carries the sickle cell trait. The first thing he reads: he is healthy, the trait is not a disease and will not become one, and why it matters for his future children and his relatives.'],
      family: ['تحسب سمات من قاعدة توارث الحالة من يعنيه الأمر، وتعرضهم أدوارًا فقط: الوالدان والإخوة، ثم الأعمام والعمّات والأخوال والخالات. أبناء العمومة خطوة لاحقة. والخطيبة تُفحص ضمن فحص ما قبل الزواج، فلا تُرسل لها دعوة.', 'From the condition’s inheritance rule, SIMAT works out who is concerned and shows them as roles only: parents and siblings, then aunts and uncles. Cousins are a later step. The fiancée is tested within the premarital screening, so she gets no invitation.']
    },
    j2: {
      persona: 'single', rel: 'relative',
      intro: ['بطاقتك لشخص علم أنه يحمل صفة الثلاسيميا بيتا. في دقيقة سترى ما يراه في سمات: نتيجته بلغة بسيطة، وأسرته بالأدوار فقط، والدعوة التي ترسلها سمات لأقاربه بموافقته، وما يراه القريب. ثم الموقع كله لك.', 'Your card is for someone who has learned they carry the β-thalassaemia trait. In a minute you will see what they see in SIMAT: the result in plain words, the family by role only, the invitation SIMAT sends to relatives with their consent, and what a relative sees. Then the whole site is yours.'],
      result: ['يوسف يحمل صفة الثلاسيميا بيتا. أول ما يقرؤه: أنه سليم، وأن الصفة ليست مرضًا. وفي شرح النتيجة: كريات دمه الصغيرة ليست نقص حديد، فلا يأخذ الحديد إلا إذا أثبت التحليل نقصه.', 'Yousef carries the β-thalassaemia trait. The first thing he reads: he is healthy and the trait is not a disease. The explanation adds that his small red cells are not iron deficiency, so no iron unless a test shows he is low.'],
      family: ['تحسب سمات من قاعدة توارث الحالة من يعنيه الأمر، وتعرضهم أدوارًا فقط: الوالدان والإخوة، ثم الأعمام والعمّات والأخوال والخالات. أبناء العمومة خطوة لاحقة. والخطيبة تُفحص ضمن فحص ما قبل الزواج، فلا تُرسل لها دعوة.', 'From the condition’s inheritance rule, SIMAT works out who is concerned and shows them as roles only: parents and siblings, then aunts and uncles. Cousins are a later step. The fiancée is tested within the premarital screening, so she gets no invitation.']
    },
    j3: {
      persona: 'cfbaby', rel: 'relcf',
      intro: ['بطاقتك لوالدين تأكّد أن مولودهما مصاب بالتليف الكيسي. في دقيقة سترى ما يريانه في سمات: النتيجة بلغة بسيطة، والأسرة بالأدوار فقط، والدعوة التي ترسلها سمات لأقاربهما بموافقتهما، وما يراه القريب. ثم الموقع كله لك.', 'Your card is for parents whose newborn has been confirmed with cystic fibrosis. In a minute you will see what they see in SIMAT: the result in plain words, the family by role only, the invitation SIMAT sends to their relatives with their consent, and what a relative sees. Then the whole site is yours.'],
      result: ['منى وماجد: تأكّد تشخيص خالد بفحص العرق والفحص الجيني، وكلاهما حامل للصفة. يقرآن أولًا أن المتابعة المبكرة تُحدث فرقًا كبيرًا، وأن الاحتمال في كل حمل قادم 1 من 4.', 'Mona and Majed: Khaled’s diagnosis was confirmed by a sweat test and a genetic test, and both parents carry the trait. They first read that early care makes a big difference, and that the chance in each future pregnancy is 1 in 4.'],
      family: ['هنا يظهر الفرق: التليف الكيسي ليس ضمن فحص ما قبل الزواج، فإخوة الوالدين وأخواتهم لا يعرفون أنهم قد يحملونه، واحتمال ذلك لكل منهم 1 من 2. أما إخوة خالد فيرتّب طبيب الأطفال فحصهم مباشرة، دون دعوة.', 'This is where SIMAT matters most: cystic fibrosis is not in the premarital screening, so the parents’ brothers and sisters have no way of knowing they may carry it, a 1 in 2 chance for each. Khaled’s own siblings are tested through the paediatrician directly, without an invitation.']
    }
  };

  function tour(k) {
    var c = CASES[k];
    return [
      { page: 'index.html', chapter: CH.start, sel: '.hero h1 || .hero',
        title: ['أهلًا بك في سمات', 'Welcome to SIMAT'], body: c.intro,
        try: ['اضغط «التالي» أو استخدم الأسهم.', 'Press Next or use the arrow keys.'] },
      { page: 'portal.html', chapter: CH.pat, sel: '.res-card', prep: portal(c.persona, 'home'),
        title: ['النتيجة بلغة يفهمها الناس', 'The result, in words people understand'], body: c.result },
      { page: 'portal.html', chapter: CH.pat, sel: '.ftree-wrap', prep: portal(c.persona, 'family'),
        title: ['الأسرة، بالأدوار فقط', 'The family, by role only'], body: c.family },
      { page: 'portal.html', chapter: CH.pat, sel: '#fam-letters .letter || #fam-letters', prep: portal(c.persona, 'family', function (s) { s.cons.family = true; }),
        title: ['بالموافقة، ترسل سمات الدعوة', 'With consent, SIMAT sends the invitation'],
        body: ['بموافقة مكتوبة يُدخل المستفيد رقمًا لكل دور يختاره، فترسل سمات هذه الدعوة: تعريف بسمات فقط، لا اسم ولا حالة ولا نتيجة ولا عائلة. موظفو المنشأة لا يجمعون الأرقام ولا يتواصلون مع أحد، والأرقام تُستخدم للإرسال فقط.', 'With written consent the patient enters a number for each role they choose, and SIMAT sends this invitation: an introduction to SIMAT only, with no name, condition, result or family mentioned. Provider staff never collect numbers or contact anyone, and the numbers are used for sending only.'] },
      { page: 'portal.html', chapter: CH.rel, sel: '.res-card', prep: portal(c.rel, 'home'),
        title: ['ما يراه القريب أولًا', 'What the relative sees first'],
        body: ['إن فتح القريب رابط الدعوة، يرى ما هي سمات وما هدفها له، ثم يقرّر بنفسه. إن لم يوافق، لا يُسجَّل عنه شيء.', 'If the relative opens the invitation link, he sees what SIMAT is and what it offers him, then decides for himself. If he does not agree, nothing about him is recorded.'] },
      { page: 'portal.html', chapter: CH.rel, sel: '.res-card', prep: portal(c.rel, 'home', function (s) { s.selfReg = true; }),
        title: ['بعد موافقته فقط', 'Only after he consents'],
        body: ['يصله إشعار يخصه وحده: صفة وراثية موجودة في العائلة الممتدة، والفحص المقترح له، في أي مختبر مرخّص يختاره. لا يُذكر من أُجري له الفحص ولا نتيجته، ونتيجته له وحده.', 'He receives a notification for him alone: a genetic trait has been found in the wider family, with the test suggested for him, at any licensed laboratory he chooses. Who was tested, and their result, are not mentioned, and his result is his alone.'] },
      { page: 'index.html', chapter: CH.end, sel: '.site-header .nav || .site-header',
        title: ['الآن، استكشف سمات بنفسك', 'Now explore SIMAT yourself'],
        body: ['انتهت الجولة. الموقع كله متاح لك: بوابة المستفيد، ومساحة العمل السريرية، ولوحة المنشأة، ومساعد سمات. وزر «جولة إرشادية» يعرض كل الميزات متى شئت.', 'That is the walkthrough. The whole site is open to you: My SIMAT, the clinical workspace, the provider console and the SIMAT assistant. The “Guided tour” button shows every feature whenever you like.'] }
    ];
  }
  window.SIMAT_TOURS = { j1: tour('j1'), j2: tour('j2'), j3: tour('j3') };
})();
