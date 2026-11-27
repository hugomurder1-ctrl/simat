/* My SIMAT — patient portal (demo), operated by a contracted healthcare provider (fictional). One store, one render, delegated events. Nothing leaves the page. */
(function () {
  'use strict';
  var S = window.SIMAT, L = S.L, icon = S.icon, esc = S.esc;
  Object.assign(window.SIMAT_ICONS, {
    play: '<path d="M8 5v14l11-7z"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    letter: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    fastfwd: '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>'
  });

  /* ---------------- reference data ---------------- */
  var COND = {
    bthal: { name: ['الثلاسيميا بيتا', 'β-thalassaemia'], gene: 'HBB', rulebook: 'β-thal · v1.2', premarital: true,
      trait: ['صفة الثلاسيميا بيتا', 'β-thalassaemia trait'], disease: ['الثلاسيميا بيتا (المرض)', 'β-thalassaemia (the disease)'] },
    scd: { name: ['فقر الدم المنجلي', 'Sickle cell disease'], gene: 'HBB (HbS)', rulebook: 'SCD · v1.1', premarital: true,
      trait: ['صفة الخلايا المنجلية', 'Sickle cell trait'], disease: ['فقر الدم المنجلي (المرض)', 'Sickle cell disease (the disease)'] },
    cf: { name: ['التليف الكيسي', 'Cystic fibrosis'], gene: 'CFTR', rulebook: 'CF · v1.0', premarital: false,
      trait: ['صفة التليف الكيسي', 'Cystic fibrosis trait'], disease: ['التليف الكيسي (المرض)', 'Cystic fibrosis (the disease)'] }
  };
  /* suggested test shown to a relative only after he accepts and consents (spec F15) */
  var RELTEST = { bthal: ['تعداد الدم مع تحليل الهيموغلوبين (HbA2)', 'a blood count with haemoglobin analysis (HbA2)'], scd: ['تحليل الهيموغلوبين (HPLC أو الرحلان الكهربائي)', 'haemoglobin analysis (HPLC or electrophoresis)'], cf: ['اختبار موجّه لمتغيّر جين CFTR المعروف في العائلة', 'a targeted test for the CFTR variant known in the family'] };
  var P = {
    single: { code: 'FAM-0427', cond: 'bthal', entry: 'premarital', init: ['ي', 'Y'], me: ['يوسف', 'Yousef'], age: 20,
      pick: ['يوسف · حامل للصفة، والخطيبة لم تُفحص', 'Yousef · carrier, fiancée not yet tested'],
      role: ['حامل للصفة · نتيجة ريم لم تصل بعد', 'Carrier · Reem’s result not in yet'], partner: 'unknown', ped: 'fam0427' },
    couple: { code: 'FAM-0427', cond: 'bthal', entry: 'premarital', init: ['ي ر', 'Y R'], me: ['يوسف وريم', 'Yousef & Reem'], age: 20,
      pick: ['يوسف وريم · كلاهما حامل للصفة', 'Yousef & Reem · both carriers'],
      role: ['كلاكما يحمل الصفة', 'You both carry the trait'], partner: 'carrier', ped: 'fam0427' },
    newborn: { code: 'FAM-0533', cond: 'scd', entry: 'newborn', init: ['هـ ف', 'H F'], me: ['هند وفيصل', 'Hind & Faisal'],
      pick: ['هند وفيصل · نتيجة مولودتهما سارة', 'Hind & Faisal · baby Sara’s result'],
      role: ['والدا المولودة سارة (9 أيام)', 'Parents of baby Sara (9 days)'], partner: 'unknown', ped: 'fam0533' },
    relative: { code: 'CASE-1182', cond: 'bthal', entry: 'invite', init: ['ع', 'A'], me: ['عبدالله', 'Abdullah'], age: 24,
      pick: ['عبدالله · قريب فتح الرابط الخاص', 'Abdullah · relative who opened a private link'],
      role: ['وصل عبر الرابط الخاص', 'Arrived through a private link'], partner: 'unknown', ped: 'relfam' },
    /* judge-walkthrough personas (Mo, 27 Nov): one per judge card. Not in the persona picker; the card tours open them. */
    scdsingle: { base: 'single', code: 'FAM-0458', cond: 'scd', entry: 'premarital', init: ['ي', 'Y'], me: ['يوسف', 'Yousef'], age: 20,
      pick: ['يوسف · حامل لصفة الخلايا المنجلية', 'Yousef · sickle cell trait'],
      role: ['حامل للصفة · نتيجة ريم لم تصل بعد', 'Carrier · Reem’s result not in yet'], partner: 'unknown', ped: 'fam0427' },
    cfbaby: { base: 'cfbaby', code: 'FAM-0611', cond: 'cf', entry: 'newborn', init: ['م م', 'M M'], me: ['منى وماجد', 'Mona & Majed'],
      pick: ['منى وماجد · مولودهما خالد مصاب بالتليف الكيسي', 'Mona & Majed · baby Khaled has cystic fibrosis'],
      role: ['والدا المولود خالد (3 أسابيع)', 'Parents of baby Khaled (3 weeks)'], partner: 'carrier', ped: 'famcf' },
    relscd: { base: 'relative', code: 'CASE-1206', cond: 'scd', entry: 'invite', init: ['ع', 'A'], me: ['عبدالله', 'Abdullah'], age: 24,
      pick: ['عبدالله · قريب فتح الرابط الخاص', 'Abdullah · relative who opened a private link'],
      role: ['وصل عبر الرابط الخاص', 'Arrived through a private link'], partner: 'unknown', ped: 'relfam' },
    relcf: { base: 'relative', code: 'CASE-1231', cond: 'cf', entry: 'invite', init: ['ع', 'A'], me: ['عبدالله', 'Abdullah'], age: 31,
      pick: ['عبدالله · قريب فتح الرابط الخاص', 'Abdullah · relative who opened a private link'],
      role: ['وصل عبر الرابط الخاص', 'Arrived through a private link'], partner: 'unknown', ped: 'relfam' }
  };
  var ORDER = ['single', 'couple', 'newborn', 'relative'];
  /* the contracted healthcare provider that operates this portal for its own patients (fictional) */
  var PROV = ['مستشفى المثال التخصصي (اسم توضيحي)', 'Mithal Specialist Hospital (illustrative name)'];
  var PROV_S = ['مستشفى المثال', 'Mithal Hospital'];
  var FAC = [['مختبر مستشفى المثال التخصصي (اسم توضيحي)', 'Mithal Specialist Hospital laboratory (illustrative name)'], ['عيادة الاستشارة الوراثية · مستشفى المثال التخصصي (اسم توضيحي)', 'Genetic counselling clinic · Mithal Specialist Hospital (illustrative name)'], ['عن بُعد · عيادة الاستشارة عن بُعد في مستشفى المثال (محاكاة)', 'Remote · Mithal Hospital tele-clinic (simulated)'], ['أي مختبر مرخّص تختاره', 'Any licensed laboratory you choose']];
  /* which places each booking type offers: the relative's own test can be done at any licensed laboratory */
  function facFor(t) { return t === 'confirm' ? [0, 3] : [0, 1, 2]; }
  var SLOTS = [['الثلاثاء 21 أكتوبر', 'Tue 21 Oct', '09:30'], ['الأربعاء 22 أكتوبر', 'Wed 22 Oct', '11:00'], ['الخميس 23 أكتوبر', 'Thu 23 Oct', '08:15'], ['الأحد 26 أكتوبر', 'Sun 26 Oct', '10:00'], ['الاثنين 27 أكتوبر', 'Mon 27 Oct', '13:30']];
  var ATYPES = {
    partner: { ic: 'sample', t: ['فحص ريم (تعداد دم + فصل الهيموغلوبين)', 'Reem’s test (CBC + haemoglobin HPLC)'], d: ['يحسم نتيجة الشريكة', 'Settles your partner’s status'] },
    counsel: { ic: 'chat', t: ['جلسة استشارة وراثية', 'Genetic counselling session'], d: ['حضوريًا أو عن بُعد، مع مستشار وراثي', 'In person or remote, with a genetic counsellor'] },
    couple: { ic: 'users', t: ['جلسة استشارة مشتركة لكما', 'Joint counselling for you both'], d: ['لمناقشة الخيارات معًا', 'To go through the options together'] },
    lama: { ic: 'sample', t: ['فحص لما (عبر والديك)', 'Lama’s test (through your parents)'], d: ['يحجزه وليّ أمرها', 'Booked by her guardian'] },
    parents: { ic: 'sample', t: ['فحص الوالدين (هند وفيصل)', 'Parents’ test (Hind & Faisal)'], d: ['لمعرفة أيّكما يحمل الصفة', 'To learn which of you carries the trait'] },
    omar: { ic: 'sample', t: ['فحص عمر (4 سنوات)', 'Omar’s test (4 years)'], d: ['اختياري، يُناقش مع طبيب الأطفال', 'Optional, discussed with the paediatrician'] },
    confirm: { ic: 'sample', t: ['فحصك لمعرفة حمل الصفة (تعداد دم + فصل الهيموغلوبين)', 'Your carrier test (CBC + haemoglobin HPLC)'], d: ['في أي مختبر مرخّص تختاره، والنتيجة لك وحدك', 'At any licensed laboratory you choose; the result is yours alone'] }
  };
  /* premarital conditions: the partner is already tested in the same premarital request, so no separate booking or invitation */
  var APPT_FOR = { single: ['counsel'], couple: ['couple', 'counsel'], newborn: ['parents', 'counsel', 'omar'], relative: ['confirm', 'counsel'], scdsingle: ['counsel'], cfbaby: ['counsel'], relscd: ['confirm', 'counsel'], relcf: ['confirm', 'counsel'] };

  /* patient-facing family view: roles only. Relatives' names, ages and results are never shown here;
     clinicians see the family as a roles-only tree too (spec §4.8). */
  var FAMV = {
    fam0427: { me: ['أنت', 'You'],
      top: [['الأب', 'Father', 1], ['الأم', 'Mother', 1]],
      mid: [['الإخوة والأخوات', 'Brothers and sisters', 1]],
      partner: ['خطيبتك', 'Your fiancée'],
      low: [['الأعمام والعمات', 'Paternal aunts and uncles', 1], ['الأخوال والخالات', 'Maternal aunts and uncles', 1]],
      groups: [
        ['family', 'والداك', 'Your parents', 'ورثتَ الصفة من أحدهما على الأقل.', 'You inherited the trait from at least one of them.', null, 'par'],
        ['users', 'إخوتك وأخواتك', 'Your brothers and sisters', 'قد يحمل بعضهم الصفة. ومن كان منهم دون 18 عامًا فالقرار في فحصه لوالديه.', 'Some of them may carry the trait. For anyone under 18, testing is their parents’ decision.', null, 'sib'],
        ['layers', 'العائلة الممتدة', 'Your wider family', 'الأعمام والعمات والأخوال والخالات: قد يحمل بعضهم الصفة أيضًا. أما أبناؤهم، أبناء عمومتك وخؤولتك، فخطوة لاحقة: لا تُقدَّم لهم الدعوة إلا بعد أن يتبيّن أن والدهم أو والدتهم (عمّك أو عمّتك أو خالك أو خالتك) يحمل الصفة.', 'Aunts and uncles on both sides may also carry the trait. Their children, your cousins, are a later step: they are offered the invitation only after their own parent (your aunt or uncle) is found to carry the trait.', null, 'wide']] },
    fam0533: { me: ['أنتما', 'You (both parents)'],
      top: [],
      mid: [['سارة', 'Sara', 0, 'car'], ['أبناؤكما الآخرون', 'Your other children', 1]],
      partner: null,
      low: [['إخوة الأب وأخواته', 'Father’s brothers and sisters', 1], ['إخوة الأم وأخواتها', 'Mother’s brothers and sisters', 1]],
      groups: [
        ['family', 'أنتما', 'The two of you', 'أحدكما على الأقل يحمل الصفة. فحصكما هو الخطوة الأولى.', 'At least one of you carries the trait. Testing both of you is the first step.', 'book'],
        ['users', 'أبناؤكما الآخرون', 'Your other children', 'قد يحملون الصفة. فحصهم قرار يعود إليكما.', 'They may carry the trait. Testing them is your decision.', 'none'],
        ['layers', 'إخوتكما وأخواتكما', 'Your brothers and sisters', 'من جهة الأب ومن جهة الأم: قد يحمل بعضهم الصفة.', 'On both sides of the family, some may carry the trait.', null, 'wide']] },
    famcf: { me: ['أنتما', 'You (both parents)'],
      top: [],
      mid: [['خالد', 'Khaled', 0, 'aff'], ['أبناؤكما الآخرون', 'Your other children', 1]],
      partner: null,
      low: [['إخوة الأب وأخواته', 'Father’s brothers and sisters', 1], ['إخوة الأم وأخواتها', 'Mother’s brothers and sisters', 1]],
      groups: [
        ['family', 'أنتما', 'The two of you', 'كلاكما حامل مؤكَّد للصفة، وأنتما سليمان. الاستشارة الوراثية تشرح الاحتمال في كل حمل قادم وكل الخيارات.', 'You are both confirmed carriers, and both healthy. Genetic counselling explains the chance in each future pregnancy and every option.', 'none'],
        ['users', 'إخوة خالد وأخواته', 'Khaled’s brothers and sisters', 'قد يكون أحدهم مصابًا (1 من 4) أو حاملًا (2 من 4). يرتّب طبيب الأطفال فحصهم معكما مباشرة، دون دعوة.', 'One may have the condition (1 in 4) or carry it (2 in 4). The paediatrician arranges their testing with you directly, without an invitation.', 'none'],
        ['layers', 'إخوتكما وأخواتكما', 'Your brothers and sisters', 'من جهة الأب ومن جهة الأم: احتمال أن يحمل كل منهم الصفة 1 من 2. التليف الكيسي ليس ضمن فحص ما قبل الزواج، فلا يعرفون إلا بهذه الدعوة.', 'On both sides: each has a 1 in 2 chance of carrying the trait. Cystic fibrosis is not in the premarital screening, so this invitation is how they can find out.', null, 'wide']] },
    relfam: { me: ['أنت', 'You'],
      top: [['الأب', 'Father', 1], ['الأم', 'Mother', 1]],
      mid: [['الإخوة والأخوات', 'Brothers and sisters', 1]],
      partner: null,
      low: [['العائلة الممتدة', 'Wider family', 1]],
      groups: [
        ['family', 'والداك', 'Your parents', 'ورثتَ الصفة من أحدهما. فحصهما يوضّح من أي جهة جاءت.', 'You inherited the trait from one of them. Testing them shows which side it came from.', null, 'par'],
        ['users', 'إخوتك وأخواتك', 'Your brothers and sisters', 'قد يحمل بعضهم الصفة.', 'Some of them may carry the trait.', null, 'sib'],
        ['layers', 'العائلة الممتدة', 'Your wider family', 'من جهة الصفة: قد يحمل بعضهم الصفة أيضًا. أما أبناء عمومتك وخؤولتك فخطوة لاحقة: لا تُقدَّم لهم الدعوة إلا بعد أن يتبيّن أن والدهم أو والدتهم (عمّك أو عمّتك أو خالك أو خالتك) يحمل الصفة.', 'On the side the trait came from, some may carry it too. Your cousins are a later step: they are offered the invitation only after their own parent (your aunt or uncle) is found to carry the trait.', null, 'wide']] }
  };

  /* ---------------- state ---------------- */
  function freshPersona(p) {
    return { resultSeen: false, sess: { step: 0, partner: P[p].partner, done: false, informed: null, q: null },
      choices: {}, drafts: {}, sel: null, appts: p === 'couple' ? [{ t: 'couple', f: 0, s: 2, rem: true }] : [],
      book: { t: null, f: 0, s: null }, cons: { share: true, stats: true, remind: true, contact: true, family: false }, confirm: null, reqs: {},
      chat: null, chatDraft: '', stage: 0, shared: {}, regShown: false, selfReg: false };
  }
  var st;
  /* Nafath sign-in on the sign-in page (Mo, 27 Nov: hidden for now, may come back).
     false = the page shows only the file number + one-time code sign-in; true = Nafath first, file number as the fallback.
     All Nafath sign-in code below is kept; flipping this one value brings it back (the guided tour follows it). */
  var NAFATH_SIGNIN = false;
  function reset() { st = { signed: false, nafath: 0, persona: 'single', view: 'home', sheet: null, sheetTab: 'chat', ps: {} }; }
  reset();
  function ps() { if (!st.ps[st.persona]) st.ps[st.persona] = freshPersona(st.persona); return st.ps[st.persona]; }
  function per() { return P[st.persona]; }
  function bp() { return P[st.persona].base || st.persona; }
  function cfb() { return bp() === 'cfbaby'; }
  function plural() { var b = bp(); return b === 'newborn' || b === 'cfbaby' || b === 'couple'; }
  function cond() { return COND[per().cond]; }
  function T(a) { return L(a[0], a[1]); }
  function AL(a, e) { return S.lang() === 'ar' ? a : e; } /* attribute text (aria-label) in the current language */
  function isRel() { return bp() === 'relative'; }
  function hasResult() { return !isRel() || ps().stage >= 2; }

  /* ---------------- shell ---------------- */
  var NAV = [
    ['home', 'home', 'الرئيسية', 'Home'], ['result', 'report', 'نتيجتي', 'My result'], ['session', 'chat', 'جلسة الاستشارة', 'Counselling'],
    ['family', 'family', 'أسرتي', 'My family'], ['appts', 'calendar', 'المواعيد', 'Appointments'], ['docs', 'book', 'المستندات', 'Documents'], ['privacy', 'privacy', 'الخصوصية والموافقات', 'Privacy & consent']
  ];
  function topbar() {
    return '<header class="p-top" data-theme="dark"><div class="in">' +
      '<a class="p-brand" href="index.html"><img src="assets/logo/simat-symbol-small-primary.svg" alt="SIMAT · سمات" width="16" height="36">' +
      '<span class="t"><b>' + L('بوابة المستفيد', 'My SIMAT') + '</b><small>' + L('سمات · منصة الاستشارة الوراثية', 'SIMAT · genetic counselling platform') + '</small></span></a>' +
      '<span class="sp"></span>' +
      '<a class="lnk" href="index.html">' + icon('home') + '<span class="lt">' + L('الموقع', 'Website') + '</span></a>' +
      '<button type="button" class="lang-btn" data-lang-toggle>' + icon('globe') + L('English', 'العربية') + '</button>' +
      (st.signed ? '<button type="button" class="btn btn-sm btn-primary ask-top hide-p" data-a="ask">' + icon('phone') + L('تحدّث مع مستشار', 'Talk to a counsellor') + '</button>' : '') +
      '</div></header>';
  }
  function demoStrip() {
    var opts = (ORDER.indexOf(st.persona) < 0 ? ORDER.concat([st.persona]) : ORDER).map(function (k) {
      return '<option value="' + k + '"' + (k === st.persona ? ' selected' : '') + '>' + esc(P[k].pick[S.lang() === 'en' ? 1 : 0]) + '</option>';
    }).join('');
    return '<div class="p-demo"><div class="in"><span class="honest">' + icon('alert') + L('<b>نموذج عرض</b> · أسرة افتراضية · لا يُرسل شيء', '<b>Demo</b> · fictional family · nothing is sent') + '</span>' +
      '<span class="ctl"><label class="sr-only" for="persona">' + L('الشخصية', 'Persona') + '</label><select id="persona" data-a="persona">' + opts + '</select>' +
      '<button type="button" data-a="reset">' + icon('refresh') + L('إعادة ضبط', 'Reset') + '</button><button type="button" data-tour-start="here">' + icon('play') + L('جولة إرشادية', 'Guided tour') + '</button></span></div></div>';
  }
  function sideNav() {
    var p = per();
    return '<aside class="p-side"><div class="p-who"><span class="hex">' + T(p.init) + '</span><div><div class="nm">' + T(p.me) + '</div><div class="rl">' + T(isRel() && ps().selfReg ? ['سجّلت بنفسك · ملفك خاص بك', 'Registered yourself · your own file'] : p.role) + '</div></div></div>' +
      '<p class="p-prov" id="p-prov">' + icon('lock') + '<span>' + (isRel() ? L('ملفك في سمات خاص بك، ولا يرتبط بملف أحد إلا بموافقتكما معًا.', 'Your SIMAT file is your own, linked to no one else’s unless you both agree.') : L('حسابك لدى ', 'Your account at ') + '<b>' + T(PROV) + '</b>') + '</span></p>' +
      '<nav class="p-nav" aria-label="' + AL('أقسام البوابة', 'Portal') + '">' + NAV.map(function (n) {
        return '<button type="button" data-a="go" data-v="' + n[0] + '"' + (st.view === n[0] ? ' aria-current="page"' : '') + '>' + icon(n[1]) + L(n[2], n[3]) + (dotFor(n[0]) ? '<span class="dot" aria-hidden="true"></span>' : '') + '</button>';
      }).join('') + '</nav>' +
      '<div class="p-side-help"><p>' + L('لديك سؤال؟ مستشار وراثي بشري متاح في كل خطوة.', 'A question? A human genetic counsellor is available at every step.') + '</p>' +
      '<button type="button" class="btn btn-sm btn-primary" data-a="ask">' + icon('phone') + L('تحدّث مع مستشار', 'Talk to a counsellor') + '</button>' +
      '<button type="button" class="btn btn-sm" data-a="signout">' + icon('logout') + L('تسجيل الخروج', 'Sign out') + '</button></div></aside>';
  }
  function dotFor(v) {
    var s = ps();
    if (v === 'result') return hasResult() && !s.resultSeen;
    if (v === 'session') return hasResult() && !s.sess.done;
    if (v === 'appts') return isRel() && s.stage === 0;
    return false;
  }
  function tabbar() {
    var items = [['home', 'home', 'الرئيسية', 'Home'], ['result', 'report', 'نتيجتي', 'Result'], ['session', 'chat', 'الاستشارة', 'Session'], ['family', 'family', 'أسرتي', 'Family'], ['more', 'dots', 'المزيد', 'More']];
    var moreViews = { appts: 1, docs: 1, privacy: 1, more: 1 };
    return '<nav class="tabbar" aria-label="' + AL('أقسام البوابة', 'Portal') + '">' + items.map(function (n) {
      var cur = n[0] === 'more' ? moreViews[st.view] : st.view === n[0];
      return '<button type="button" data-a="go" data-v="' + n[0] + '"' + (cur ? ' aria-current="page"' : '') + '>' + icon(n[1]) + L(n[2], n[3]) + '</button>';
    }).join('') + '</nav>' +
      '<button type="button" class="fab" data-a="ask">' + icon('phone') + L('تحدّث مع مستشار', 'Talk to a counsellor') + '</button>';
  }
  function head(ar, en, subAr, subEn) {
    return '<div class="p-h"><span class="cond">' + L('الحالة:', 'Condition:') + ' <b>' + T(cond().name) + '</b> · <span class="mono">' + per().code + '</span></span>' +
      '<h1>' + L(ar, en) + '</h1>' + (subAr ? '<p>' + L(subAr, subEn) + '</p>' : '') + '</div>';
  }

  /* ---------------- sign-in ---------------- */
  function signin() {
    var pers = ORDER.map(function (k) {
      return '<button type="button" data-a="pickp" data-v="' + k + '" aria-pressed="' + (st.persona === k) + '"><b>' + T(P[k].me) + '</b><small>' + T(P[k].role) + '</small></button>';
    }).join('');
    var form, step = NAFATH_SIGNIN ? st.nafath : 2;
    if (step === 0) {
      form = '<div class="field"><label for="nid">' + L('رقم الهوية الوطنية / الإقامة', 'National ID / Iqama number') + '</label>' +
        '<input class="input ltr" id="nid" inputmode="numeric" autocomplete="off" data-ph-ar="1xxxxxxxxx (للعرض فقط)" data-ph-en="1xxxxxxxxx (demo only)"></div>' +
        '<button type="button" class="btn btn-primary" data-a="nafath">' + icon('lock') + L('الدخول عبر نفاذ (محاكاة)', 'Sign in with Nafath (simulated)') + '</button>' +
        '<button type="button" class="btn btn-link" id="otp-alt" data-a="otpalt">' + L('أو ادخل برقم ملفك الطبي ورمز لمرة واحدة (محاكاة)', 'Or use your patient file number and a one-time code (simulated)') + '</button>';
    } else if (step === 2) {
      form = '<div class="field"><label for="mrn">' + L('رقم الملف الطبي', 'Patient file number') + '</label>' +
        '<input class="input ltr" id="mrn" inputmode="numeric" autocomplete="off" data-ph-ar="رقم الملف (للعرض فقط)" data-ph-en="File number (demo only)"></div>' +
        '<div class="field"><label for="otp">' + L('الرمز المرسل إلى جوالك المسجّل لدى المنشأة', 'Code sent to the mobile registered with the provider') + '</label>' +
        '<input class="input ltr" id="otp" inputmode="numeric" autocomplete="one-time-code" data-ph-ar="6 أرقام (محاكاة)" data-ph-en="6 digits (simulated)"></div>' +
        '<button type="button" class="btn btn-primary" data-a="approve">' + icon('check') + L('دخول (محاكاة)', 'Sign in (simulated)') + '</button>' +
        (NAFATH_SIGNIN ? '<button type="button" class="btn btn-link" data-a="nafathback">' + L('رجوع', 'Back') + '</button>' : '');
    } else {
      form = '<div class="nafath"><span class="hex">47</span><div><b>' + L('افتح تطبيق نفاذ واختر الرقم 47', 'Open the Nafath app and choose 47') + '</b><p class="t-small muted">' + L('هذه خطوة محاكاة، لا اتصال بنفاذ.', 'This step is simulated; there is no connection to Nafath.') + '</p></div></div>' +
        '<button type="button" class="btn btn-primary" data-a="approve">' + icon('check') + L('تمت الموافقة (محاكاة)', 'Approved (simulated)') + '</button>' +
        '<button type="button" class="btn btn-link" data-a="nafathback">' + L('رجوع', 'Back') + '</button>';
    }
    return '<main id="main" class="signin"><div class="card2">' +
      '<div class="art"><img src="assets/img/hero-cluster-light.webp" alt="" class="float slow"><p class="cap">' + L('نتيجتك، بلغتك، وقرارك لك.', 'Your result, in your language. Your decision stays yours.') + '</p></div>' +
      '<div class="form"><img class="logo" src="assets/logo/simat-ar-light.svg" alt="سمات" width="140" height="79" data-l lang="ar"><img class="logo" src="assets/logo/simat-lockup-horizontal-light.svg" alt="SIMAT" width="220" height="63" data-l lang="en" style="width:220px">' +
      '<div class="stack-sm"><h1 class="t-h2">' + L('الدخول إلى بوابة المستفيد', 'Sign in to My SIMAT') + '</h1><p class="t-small" id="signin-prov">' + L('حسابك لدى منشأتك الصحية: ', 'Your account at your healthcare provider: ') + '<b>' + T(PROV) + '</b></p><p class="muted">' + L('اختر الشخصية التي تريد استعراض المنصة بها، ثم ادخل.', 'Choose whose experience to explore, then sign in.') + '</p></div>' +
      '<div class="personas" role="group" aria-label="' + AL('الشخصية', 'Persona') + '">' + pers + '</div>' + form + '</div></div></main>';
  }

  /* ---------------- views ---------------- */
  function resultCard() {
    var p = bp(), c = cond();
    if (isRel() && ps().stage < 2) {
      var reg = ps().selfReg;
      return '<div class="res-card" data-theme="dark"><span class="lbl">' + icon('letter').replace('<svg', '<svg style="width:16px;height:16px"') + L('رابطك الخاص', 'Your private link') + ' · <span class="mono">' + linkRef('relin') + '</span></span>' +
        '<div class="verdict">' + (reg ? L('وافقت بنفسك، فوصلك <em>إشعار خاص بك</em>', 'You consented yourself, so <em>a notification for you</em> arrived') : L('ما هي <em>سمات</em>؟', 'What is <em>SIMAT</em>?')) + '</div>' +
        '<p>' + (reg ? L('ندعوك لفحص بسيط: تبيّن أن صفة وراثية موجودة في عائلتك الممتدة. الفحص المقترح لك: ' + RELTEST[per().cond][0] + '. يمكنك إجراؤه في أي مختبر مرخّص تختاره، ونتيجتك لك وحدك. ولا يُذكر من أُجري له الفحص ولا نتيجته.', 'We invite you to a simple test: a genetic trait has been found in your wider family. The test suggested for you: ' + RELTEST[per().cond][1] + '. You can have it at any licensed laboratory you choose, and your result is yours alone. Who was tested, and their result, are not mentioned.')
          : L('فتحت هذه الصفحة من رابط الدعوة. سمات منصة للاستشارات الوراثية، يعتمد مختصون محتواها، وتشرح الفحوص الوراثية بلغة بسيطة. هدفها لك: أن تعرف مبكرًا إن كنت تحمل صفة وراثية دون أن تعلم. استلام الدعوة لا يعني أنك مصاب أو أنك تحمل صفة، ولا إلزام بإجراء فحص. إن وافقت تصلك إشعارات صحية تخصك وحدك، وإن لم توافق لا يُسجَّل عنك شيء.', 'You opened this page from the invitation link. SIMAT is a genetic counselling platform whose content is reviewed by specialists and explains genetic tests in plain language. Its aim for you: to know early whether you carry a genetic trait without knowing it. Receiving the invitation does not mean you are ill or carry a trait, and there is no obligation to be tested. If you agree, you receive health notifications meant for you alone; if you do not, nothing about you is recorded.')) + '</p>' +
        (reg ? '' : '<p class="t-small" id="selfreg-terms">' + L('بالتسجيل توافق على فتح ملفك الخاص في سمات لحفظ فحصك ونتيجتك. لا يرتبط ملفك بملف أي قريب إلا إذا وافقتما كلاكما عبر رمز الأسرة، ولا يرى أحدكما نتيجة الآخر. يمكنك سحب موافقتك في أي وقت.', 'By registering you agree to open your own SIMAT file to hold your test and result. Your file is linked to a relative’s only if you both agree through a family code, and neither of you sees the other’s result. You can withdraw your consent at any time.') + '</p>') +
        '<div class="row">' + (!reg ? '<button type="button" class="btn btn-primary" id="selfreg-btn" data-a="selfreg">' + icon('check') + L('نعم، أوافق بنفسي (محاكاة)', 'Yes, I consent myself (simulated)') + '</button>' : ps().stage === 0 ? '<button type="button" class="btn btn-primary" data-a="go" data-v="appts">' + icon('calendar') + L('احجز فحصك', 'Book your test') + '</button>' :
          '<span class="tag">' + icon('clock').replace('<svg', '<svg style="width:14px;height:14px"') + L('الفحص محجوز', 'Test booked') + '</span><button type="button" class="btn" data-a="advance">' + icon('fastfwd') + L('تقديم الوقت 18 يومًا (للعرض)', 'Advance 18 days (demo)') + '</button>') +
        '<button type="button" class="btn" data-a="go" data-v="docs">' + L('اقرأ الدعوة', 'Read the invitation') + '</button></div></div>';
    }
    if (cfb()) return '<div class="res-card" data-theme="dark"><span class="lbl">' + L('تشخيص في ' + PROV_S[0] + ': فحص العرق والفحص الجيني · 2 نوفمبر 2026', 'Diagnosis at ' + PROV_S[1] + ': sweat test and genetic test · 2 Nov 2026') + ' · <span class="tag">' + L('المتابعة المبكرة تُحدث فرقًا', 'Early care makes a difference') + '</span></span>' +
      '<div class="verdict">' + L('خالد <em>مصاب</em> بالتليف الكيسي', 'Khaled <em>has</em> cystic fibrosis') + '</div>' +
      '<p>' + L('تأكّد التشخيص بفحص العرق، ووُجد التغيّر في جين CFTR من كليكما: أنتما سليمان وحاملان للصفة. المتابعة المبكرة في مركز متخصص تحسّن نموّه وتنفّسه كثيرًا. ولأن التليف الكيسي ليس ضمن فحص ما قبل الزواج، فهذا يهمّ إخوتكما وأخواتكما أيضًا.', 'The diagnosis was confirmed by a sweat test, and the CFTR change was found from both of you: you are both healthy carriers. Early care at a specialist centre greatly improves his growth and breathing. Because cystic fibrosis is not part of the premarital screening, this matters for your brothers and sisters too.') + '</p>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="result">' + L('افهم النتيجة', 'Understand the result') + '</button><button type="button" class="btn" data-a="go" data-v="session">' + L('ابدأ جلسة الاستشارة', 'Start the counselling session') + '</button></div></div>';
    var verdict = p === 'couple' ? L('كلاكما <em>حامل</em> ل' + c.trait[0], 'You both <em>carry</em> the ' + c.trait[1].replace(' trait', '') + ' trait')
      : p === 'newborn' ? L('سارة <em>حاملة</em> ل' + c.trait[0], 'Sara <em>carries</em> the ' + c.trait[1].toLowerCase())
      : L('أنت <em>حامل</em> ل' + c.trait[0], 'You <em>carry</em> the ' + c.trait[1]);
    var src = p === 'newborn' ? L('فحص حديثي الولادة في ' + PROV_S[0] + ' · 10 أكتوبر 2026', 'Newborn screening at ' + PROV_S[1] + ' · 10 Oct 2026') : isRel() ? L('فحص حمل الصفة · 8 نوفمبر 2026', 'Carrier test · 8 Nov 2026') : L('الفحص قبل الزواج في ' + PROV_S[0] + ' · 12 أكتوبر 2026', 'Premarital screening at ' + PROV_S[1] + ' · 12 Oct 2026');
    return '<div class="res-card" data-theme="dark"><span class="lbl">' + src + ' · <span class="tag">' + L('ليست مرضًا', 'Not a disease') + '</span></span>' +
      '<div class="verdict">' + verdict + '</div>' +
      '<p>' + (p === 'newborn' ? L('سارة سليمة. ورثت نسخة واحدة متغيّرة من أحدكما على الأقل، وهذا يفتح سؤالًا مهمًا لكما ولعائلتيكما.', 'Sara is healthy. She inherited one changed copy from at least one of you, which raises an important question for you and your families.')
        : p === 'couple' ? L('كلاكما سليم. لكن لأن كليكما يحمل الصفة، فهناك احتمال في كل حمل أن يرث الطفل نسختين. جلسة الاستشارة تشرح ذلك وتعرض كل الخيارات.', 'You are both healthy. Because you both carry it, each pregnancy has a chance of the child inheriting two copies. The counselling session explains this and lays out every option.')
          : L('أنت سليم، والصفة لا تتحول إلى مرض. معرفتها مهمة لأبنائك في المستقبل ولأقاربك.', 'You are healthy, and the trait does not turn into disease. Knowing it matters for your future children and for your relatives.')) + '</p>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="result">' + L('افهم نتيجتك', 'Understand your result') + '</button><button type="button" class="btn" data-a="go" data-v="session">' + L('ابدأ جلسة الاستشارة', 'Start the counselling session') + '</button></div></div>';
  }
  function checklist() {
    var s = ps(), p = st.persona, anyChoice = !!s.famSeen;
    var booked = function (t) { return s.appts.some(function (a) { return a.t === t; }); };
    var items;
    if (p === 'relative') items = [
      [true, 'فتحت الرابط الخاص', 'Opened the private link'], [s.selfReg, 'سجّل بنفسك بموافقتك', 'Register yourself, with your consent'], [s.stage >= 1, 'احجز فحصك في مختبر مرخّص', 'Book your test at a licensed laboratory'], [s.stage >= 2, 'استلم نتيجتك الخاصة', 'Receive your private result'],
      [s.sess.done, 'جلسة الاستشارة', 'Counselling session'], [anyChoice, 'الدعوة لأقاربك (اختياري)', 'An invitation for your relatives (optional)']];
    else if (p === 'cfbaby') items = [
      [true, 'وصل تشخيص خالد', 'Khaled’s diagnosis received'], [s.resultSeen, 'افهم النتيجة', 'Understand the result'], [s.sess.done, 'جلسة الاستشارة', 'Counselling session'],
      [s.appts.length > 0, 'موعد متابعة', 'A follow-up appointment'], [anyChoice, 'الدعوة لإخوتكما وأخواتكما (اختياري)', 'An invitation for your brothers and sisters (optional)']];
    else if (p === 'newborn') items = [
      [true, 'وصلت نتيجة سارة', 'Sara’s result received'], [s.resultSeen, 'افهم النتيجة', 'Understand the result'], [s.sess.done, 'جلسة الاستشارة', 'Counselling session'],
      [booked('parents'), 'فحص الوالدين', 'Test both parents'], [anyChoice, 'الدعوة للعائلتين (اختياري)', 'An invitation for both families (optional)']];
    else items = [
      [true, 'وصلت النتيجة', 'Result received'], [s.resultSeen, 'افهم نتيجتك', 'Understand your result'], [s.sess.done, 'جلسة الاستشارة', 'Counselling session'],
      [p === 'couple' || s.sess.partner !== 'unknown', p === 'couple' ? 'نتيجتا الطرفين معروفتان' : 'نتيجة ريم (ضمن فحص ما قبل الزواج)', p === 'couple' ? 'Both results known' : 'Reem’s result (from the premarital screening)'],
      [anyChoice, 'الدعوة لأقاربك (اختياري)', 'An invitation for your relatives (optional)'], [s.appts.length > 0, 'موعد متابعة', 'A follow-up appointment']];
    var done = items.filter(function (i) { return i[0]; }).length;
    return '<section class="panel"><h2>' + icon('flow') + L('خطواتك التالية', 'Your next steps') + '<span class="chip ok" style="margin-inline-start:auto">' + done + ' / ' + items.length + '</span></h2><ol class="steps">' +
      items.map(function (i, k) { return '<li class="' + (i[0] ? 'done' : '') + '"><span class="mk">' + (i[0] ? icon('check') : (k + 1)) + '</span><span class="tx"><b>' + L(i[1], i[2]) + '</b></span>' + (i[0] ? '<span class="chip ok">' + L('تم', 'Done') + '</span>' : '') + '</li>'; }).join('') + '</ol></section>';
  }
  function famSummary() {
    var s = ps();
    if (isRel() && s.stage < 2) return '<section class="panel"><h2>' + icon('family') + L('أسرتي', 'My family') + '</h2><p class="empty">' + L('تظهر هنا بعد نتيجتك.', 'This appears after your result.') + '</p></section>';
    return '<section class="panel"><h2>' + icon('family') + L('أسرتي', 'My family') + '</h2><p class="sub">' + L('بموافقتك المكتوبة تُعدّ سمات الدعوة والرابط الخاص لكل دور من أقاربك المعنيّين. الرسالة لا تحمل اسمًا ولا نتيجة، وأنت من يقرّر إرسالها.', 'With your written consent, SIMAT prepares an invitation and a private link for each concerned role in your family. The letter contains no name and no result; you decide whether to send it.') + '</p>' +
      famStatus(true) +
      '<div class="row"><button type="button" class="btn btn-sm" data-a="go" data-v="family">' + L('الدعوة', 'Invitation') + icon('arrow', 'flip-rtl') + '</button></div></section>';
  }
  function apptList(compact) {
    var s = ps();
    if (!s.appts.length) return '<p class="empty">' + L('لا مواعيد بعد.', 'No appointments yet.') + '</p>';
    return s.appts.map(function (a, i) {
      var t = ATYPES[a.t], sl = SLOTS[a.s];
      return '<div class="lrow"><span class="ic2">' + icon(t.ic) + '</span><span class="tx"><b>' + T(t.t) + '</b><small>' + L(sl[0], sl[1]) + ' · <span class="ltr">' + sl[2] + '</span> · ' + T(FAC[a.f]) + '</small></span>' +
        (compact ? '<span class="chip ok">' + L('محجوز', 'Booked') + '</span>' : '<span class="row" style="gap:8px"><span class="t-cap">' + L('تذكير', 'Reminder') + '</span><button type="button" class="toggle" role="switch" aria-checked="' + a.rem + '" data-a="rem" data-v="' + i + '" data-aria-ar="تذكير" data-aria-en="Reminder" aria-label="' + AL('تذكير', 'Reminder') + '"></button><button type="button" class="btn btn-sm btn-link" data-a="cancel" data-v="' + i + '">' + L('إلغاء', 'Cancel') + '</button></span>') + '</div>';
    }).join('');
  }
  function notes() {
    var p = bp(), n;
    if (p === 'relative') n = [['letter', 'فتحت الرابط الخاص', 'You opened a private link', 'قبل 3 أيام', '3 days ago']].concat(ps().selfReg ? [['user', 'فُتح ملفك الخاص بموافقتك', 'Your own file was opened with your consent', 'اليوم', 'today']] : []);
    else if (p === 'cfbaby') n = [['report', 'تأكّد تشخيص خالد من مختبر ' + PROV_S[0], 'Khaled’s diagnosis is confirmed by the ' + PROV_S[1] + ' laboratory', 'قبل 3 أيام', '3 days ago'], ['chat', 'جلسة الاستشارة متاحة لكما بالعربية', 'Your counselling session is available in Arabic', 'قبل 3 أيام', '3 days ago']];
    else if (p === 'newborn') n = [['report', 'نتيجة فحص حديثي الولادة لسارة جاهزة', 'Sara’s newborn screening result is ready', 'قبل يومين', '2 days ago'], ['chat', 'جلسة الاستشارة متاحة لكما بالعربية', 'Your counselling session is available in Arabic', 'قبل يومين', '2 days ago']];
    else n = [['report', 'نتيجة الفحص قبل الزواج جاهزة من مختبر ' + PROV_S[0], 'Your premarital screening result is ready from the ' + PROV_S[1] + ' laboratory', 'قبل 7 أيام', '7 days ago'],
      p === 'couple' ? ['users', 'نتيجة ريم جاهزة وشاركتها معك', 'Reem’s result is ready and she shared it with you', 'قبل 5 أيام', '5 days ago'] : ['clock', 'نتيجة ريم قيد المعالجة', 'Reem’s result is in progress', 'اليوم', 'today']];
    return n.map(function (x) { return '<div class="lrow"><span class="ic2">' + icon(x[0]) + '</span><span class="tx"><b>' + L(x[1], x[2]) + '</b><small>' + L(x[3], x[4]) + '</small></span></div>'; }).join('');
  }
  function vHome() {
    var greet = L('أهلًا ' + per().me[0], 'Welcome, ' + per().me[1]);
    return '<div class="p-h"><span class="cond">' + L('الحالة:', 'Condition:') + ' <b>' + T(cond().name) + '</b> · <span class="mono">' + per().code + '</span></span><h1>' + greet + '</h1>' + (isRel() ? '' : '<p class="t-small" id="home-prov">' + L('بوابتك لدى ', 'Your portal at ') + '<b>' + T(PROV) + '</b>' + L('، ونتائجك تصل من مختبرها للفحوص التي أُجريت فيه.', '. Results come from its laboratory, for tests done there.') + '</p>') + '</div>' +
      resultCard() + '<div class="p-grid">' + checklist() + '<div class="stack" style="gap:20px">' + famSummary() +
      '<section class="panel"><h2>' + icon('calendar') + L('مواعيدي', 'My appointments') + '</h2>' + apptList(true) + '<div class="row"><button type="button" class="btn btn-sm" data-a="go" data-v="appts">' + L('احجز موعدًا', 'Book an appointment') + '</button></div></section></div>' +
      '<section class="panel span-2"><h2>' + icon('bell') + L('الإشعارات', 'Notifications') + '</h2>' + notes() + '</section></div>';
  }

  function labRows() {
    var p = bp();
    if (p === 'newborn') return [['Newborn Hb pattern (HPLC)', 'FAS', 'FA', 'H']];
    if (p === 'cfbaby') return [['Khaled · sweat chloride', '78 mmol/L', '< 30', 'H'], ['Khaled · CFTR', '2 disease-causing variants', '—', 'H'], ['Mona · CFTR', '1 variant (carrier)', '—', ''], ['Majed · CFTR', '1 variant (carrier)', '—', '']];
    if (per().cond === 'scd') return [['Hb', '14.6 g/dL', '13.5–17.5', ''], ['MCV', '86 fL', '80–100', ''], ['HbA', '58.2 %', '—', ''], ['HbS', '38.4 %', '0', 'H'], ['HbA2', '3.1 %', '2.0–3.5', ''], ['HbF', '0.5 %', '< 2.0', '']];
    if (per().cond === 'cf') return [['CFTR · targeted test for the family variant', '1 variant (carrier)', '—', 'H']];
    if (p === 'couple') return [['Yousef · HbA2', '5.2 %', '2.0–3.5', 'H'], ['Yousef · MCV', '64.2 fL', '80–100', 'L'], ['Yousef · HbS', '0 %', '0', ''], ['Reem · HbA2', '4.9 %', '2.0–3.5', 'H'], ['Reem · MCV', '67 fL', '80–100', 'L'], ['Reem · HbS', '0 %', '0', '']];
    if (p === 'relative') return [['HbA2', '5.0 %', '2.0–3.5', 'H'], ['HbF', '0.6 %', '< 2.0', ''], ['MCV', '66 fL', '80–100', 'L'], ['MCH', '21.0 pg', '27–32', 'L'], ['HbS', 'not detected', '—', '']];
    return [['Hb', '11.8 g/dL', '13.5–17.5', 'L'], ['RBC', '6.00 ×10¹²/L', '4.5–5.9', 'H'], ['MCV', '64.2 fL', '80–100', 'L'], ['MCH', '19.8 pg', '27–32', 'L'], ['Ferritin', '88 ng/mL', '30–400', ''], ['HbA2', '5.2 %', '2.0–3.5', 'H'], ['HbF', '1.4 %', '< 2.0', ''], ['HbS', '0 %', '0', '']];
  }
  function vResult() {
    if (!hasResult()) return head('نتيجتي', 'My result', 'لا توجد نتيجة بعد. سجّل بنفسك واحجز فحصك في مختبر مرخّص، وستظهر نتيجتك هنا لك وحدك.', 'No result yet. Register yourself and book your test at a licensed laboratory; your result will appear here, for you alone.') +
      '<section class="panel"><div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="appts">' + icon('calendar') + L('احجز فحصك', 'Book your test') + '</button>' + (ps().stage === 1 ? '<button type="button" class="btn" data-a="advance">' + icon('fastfwd') + L('تقديم الوقت 18 يومًا (للعرض)', 'Advance 18 days (demo)') + '</button>' : '') + '</div></section>';
    var c = cond(), nb = bp() === 'newborn';
    if (cfb()) return vResultCF(c);
    /* plain language first: one-line summary, then short, single-idea lines; gene names stay in the lab details */
    var sum = nb ? ['سارة سليمة. هي تحمل الصفة فقط، وهذا يعني أن أحدكما على الأقل يحملها.', 'Sara is healthy. She only carries the trait, which means at least one of you carries it too.']
      : ['أنت سليم. تحمل صفة وراثية لا تؤثر في صحتك، لكنها قد تنتقل إلى أبنائك.', 'You are healthy. You carry a genetic trait that does not affect your health, but it can pass to your children.'];
    var means = nb ? [['سارة سليمة، ولا تحتاج إلى أي علاج بسبب الصفة.', 'Sara is healthy and needs no treatment for the trait.'], ['ورثت الصفة من أحدكما على الأقل.', 'She inherited the trait from at least one of you.'], ['فحصكما يوضّح الاحتمالات في أي حمل قادم.', 'Testing both of you shows the chances for any future pregnancy.']]
      : [['ورثت نسخة متغيّرة من جين واحد من أحد والديك، ونسخة سليمة من الآخر.', 'You inherited one changed copy of a gene from one parent and a typical copy from the other.'], ['صحتك طبيعية، ولا تحتاج إلى أي علاج.', 'Your health is normal and you need no treatment.'], ['يمكن أن تنقل النسخة المتغيّرة إلى أبنائك.', 'You can pass the changed copy to your children.']]
        .concat(per().cond === 'scd' ? [] : [['قد تظهر كريات دمك أصغر من المعتاد في التحاليل. هذا طبيعي مع الصفة، وقد يُظن خطأً أنه نقص حديد.', 'Your red blood cells may look smaller than usual on tests. This is normal with the trait, and can be mistaken for iron deficiency.']]);
    var not = nb ? [['ليست فقر الدم المنجلي (المرض).', 'It is not sickle cell disease.'], ['لن تتحول إلى مرض مع العمر.', 'It will not turn into a disease as she grows.'], ['مضاعفاتها نادرة جدًا، ويمكن مناقشتها مع طبيب الأطفال.', 'Complications are very rare and can be discussed with her paediatrician.']]
      : [['ليست مرضًا، ولن تصبح مرضًا مع الوقت.', 'It is not a disease and will not become one.'], ['لا تنتقل بالعدوى.', 'It is not contagious.'], ['لا تعني أن أبناءك سيمرضون. يحدث ذلك فقط إذا كان الطرف الآخر حاملًا أيضًا، وحتى حينها يكون الاحتمال 1 من 4 في كل حمل.', 'It does not mean your children will be ill. That can only happen if the other parent also carries a trait, and even then the chance is 1 in 4 in each pregnancy.']]
        .concat(per().cond === 'scd' ? [] : [['لا تحتاج إلى حبوب الحديد إلا إذا أثبت التحليل نقصه.', 'You do not need iron tablets unless a test shows you are low.']]);
    var rows = labRows().map(function (r) { return '<tr><td>' + r[0] + '</td><td class="mono' + (r[3] ? ' flag' : '') + '">' + r[1] + (r[3] ? ' (' + r[3] + ')' : '') + '</td><td class="mono">' + r[2] + '</td></tr>'; }).join('');
    return head('نتيجتي', 'My result', nb ? 'نتيجة فحص حديثي الولادة لسارة، مشروحة بلغة بسيطة.' : 'نتيجتك مشروحة بلغة بسيطة، والتفاصيل المخبرية متاحة إن أردتها.', nb ? 'Sara’s newborn screening result, explained in plain language.' : 'Your result in plain language, with the lab details if you want them.') +
      '<section class="panel"><dl class="kv"><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + T(c.name) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + L('حامل ل' + c.trait[0], c.trait[1] + ' (carrier)') + '</dd>' +
      '<dt>' + L('المصدر', 'Source') + '</dt><dd>' + (nb ? L('فحص حديثي الولادة لسارة، المولودة في ' + PROV_S[0], 'Newborn screening of Sara, born at ' + PROV_S[1]) : isRel() ? L('فحص حمل الصفة الذي طلبته بنفسك', 'The carrier test you requested yourself') : L('الفحص قبل الزواج (برنامج الزواج الصحي) المُجرى في ' + PROV_S[0], 'Premarital screening (Healthy Marriage Program) done at ' + PROV_S[1])) + '</dd>' +
      (isRel() ? '' : '<dt>' + L('المختبر', 'Laboratory') + '</dt><dd>' + T(FAC[0]) + '</dd>') +
      '<dt>' + L('الدليل السريري', 'Clinical rulebook') + '</dt><dd class="mono">' + c.rulebook + '</dd></dl>' +
      '<p class="mean-sum">' + L(sum[0], sum[1]) + '</p>' +
      '<div class="mean"><div><h3>' + icon('check') + L('ما يعنيه هذا', 'What this means') + '</h3><ul class="bp">' + means.map(function (m) { return '<li>' + L(m[0], m[1]) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3>' + icon('x') + L('ما لا يعنيه', 'What it does not mean') + '</h3><ul class="bp">' + not.map(function (m) { return '<li>' + L(m[0], m[1]) + '</li>'; }).join('') + '</ul></div></div>' +
      '<details class="more"><summary>' + L('التفاصيل المخبرية', 'Lab details') + icon('chev') + '</summary><div class="body"><div class="table-wrap" style="border-radius:0"><table class="labtbl"><thead><tr><th>' + L('الفحص', 'Test') + '</th><th>' + L('النتيجة', 'Result') + '</th><th>' + L('المدى المرجعي', 'Reference') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="t-cap">' + L('قيم توضيحية لأسرة افتراضية. المرجع المخبري الفعلي يحدده المختبر الذي أجرى الفحص.', 'Illustrative values for a fictional family. The real reference ranges come from the laboratory that ran the test.') + '</p></div></details>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="session">' + L('ابدأ جلسة الاستشارة', 'Start the counselling session') + icon('arrow', 'flip-rtl') + '</button></div></section>';
  }

  function vResultCF(c) {
    var li = function (a) { return '<ul class="bp">' + a.map(function (m) { return '<li>' + L(m[0], m[1]) + '</li>'; }).join('') + '</ul>'; };
    var means = [['التليف الكيسي يصيب الرئتين والجهاز الهضمي، ويحتاج إلى متابعة منتظمة في مركز متخصص.', 'Cystic fibrosis affects the lungs and the digestive system and needs regular follow-up at a specialist centre.'], ['المتابعة المبكرة تحسّن نموّه وتنفّسه كثيرًا، ويختار الطبيب العلاج المناسب له.', 'Early care greatly improves his growth and breathing; his doctor chooses the right treatment for him.'], ['ورث خالد نسخة متغيّرة من كل واحد منكما.', 'Khaled inherited one changed copy from each of you.']];
    var not = [['ليس خطأ أحدكما، ولا ينتقل بالعدوى.', 'It is no one’s fault, and it is not contagious.'], ['لا يعني أن كل حمل قادم سيكون مصابًا: الاحتمال 1 من 4 في كل حمل.', 'It does not mean every future pregnancy will be affected: the chance is 1 in 4 in each pregnancy.']];
    var rows = labRows().map(function (r) { return '<tr><td>' + r[0] + '</td><td class="mono' + (r[3] ? ' flag' : '') + '">' + r[1] + (r[3] ? ' (' + r[3] + ')' : '') + '</td><td class="mono">' + r[2] + '</td></tr>'; }).join('');
    return head('النتيجة', 'The result', 'تشخيص خالد مشروحًا بلغة بسيطة، مع ما يعنيه لكما.', 'Khaled’s diagnosis in plain language, and what it means for you.') +
      '<section class="panel"><dl class="kv"><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + T(c.name) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + L('خالد مصاب (نسختان متغيّرتان) · أنتما حاملان', 'Khaled affected (two changed copies) · you are both carriers') + '</dd>' +
      '<dt>' + L('المصدر', 'Source') + '</dt><dd>' + L('فحص العرق والفحص الجيني لخالد في ' + PROV_S[0], 'Khaled’s sweat test and genetic test at ' + PROV_S[1]) + '</dd>' +
      '<dt>' + L('المختبر', 'Laboratory') + '</dt><dd>' + T(FAC[0]) + '</dd><dt>' + L('الدليل السريري', 'Clinical rulebook') + '</dt><dd class="mono">' + c.rulebook + '</dd></dl>' +
      '<p class="mean-sum">' + L('خالد مصاب بالتليف الكيسي، وأنتما سليمان وحاملان للصفة.', 'Khaled has cystic fibrosis; you are both healthy carriers.') + '</p>' +
      '<div class="mean"><div><h3>' + icon('check') + L('ما يعنيه هذا', 'What this means') + '</h3>' + li(means) + '</div><div><h3>' + icon('x') + L('ما لا يعنيه', 'What it does not mean') + '</h3>' + li(not) + '</div></div>' +
      '<details class="more"><summary>' + L('التفاصيل المخبرية', 'Lab details') + icon('chev') + '</summary><div class="body"><div class="table-wrap" style="border-radius:0"><table class="labtbl"><thead><tr><th>' + L('الفحص', 'Test') + '</th><th>' + L('النتيجة', 'Result') + '</th><th>' + L('المدى المرجعي', 'Reference') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="t-cap">' + L('قيم توضيحية لأسرة افتراضية.', 'Illustrative values for a fictional family.') + '</p></div></details>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="session">' + L('ابدأ جلسة الاستشارة', 'Start the counselling session') + icon('arrow', 'flip-rtl') + '</button></div></section>';
  }

  /* ---------- counselling session ---------- */
  var STEPS = [['ما تعنيه النتيجة', 'What it means'], ['كيف تُورَّث', 'How it is inherited'], ['خياراتك', 'Your options'], ['أسئلتك', 'Your questions'], ['الملخص', 'Summary']];
  function names() {
    var p = bp();
    if (p === 'cfbaby') return { a: ['منى', 'Mona'], b: ['ماجد', 'Majed'], opts: [['لم يُعرف بعد', 'Not known yet'], ['حامل أيضًا', 'Also a carrier'], ['غير حامل', 'Not a carrier']] };
    if (p === 'newborn') return { a: ['الوالد الحامل', 'Carrier parent'], b: ['الوالد الآخر', 'Other parent'], opts: [['لم يُفحص بعد', 'Not tested yet'], ['حامل أيضًا', 'Also a carrier'], ['غير حامل', 'Not a carrier']] };
    if (p === 'relative') return { a: ['أنت', 'You'], b: ['شريكة المستقبل', 'Future partner'], opts: [['غير معروفة', 'Unknown'], ['حاملة للصفة', 'A carrier'], ['غير حاملة', 'Not a carrier']] };
    return { a: ['يوسف', 'Yousef'], b: ['ريم', 'Reem'], opts: [['لم تُعرف بعد', 'Not known yet'], ['حاملة للصفة', 'A carrier'], ['غير حاملة', 'Not a carrier']] };
  }
  function allele(k) { return k === 'c' ? '<i class="c"></i>' : k === 'q' ? '<i class="q"></i>' : '<i></i>'; }
  function punnettGrid() {
    var s = ps(), pt = s.sess.partner, nm = names(), A = ['t', 'c'], B = pt === 'carrier' ? ['t', 'c'] : pt === 'non' ? ['t', 't'] : ['q', 'q'];
    var hdr = function (k) { return '<div class="hd"><span class="alle">' + allele(k) + '</span>' + (k === 'c' ? L('متغيّرة', 'changed') : k === 'q' ? L('؟', '?') : L('سليمة', 'typical')) + '</div>'; };
    var cells = '';
    A.forEach(function (a) {
      cells += hdr(a);
      B.forEach(function (b) {
        var cls, lab;
        if (b === 'q') { cls = 'unk'; lab = L('غير معروف', 'unknown'); }
        else { var n = (a === 'c') + (b === 'c'); cls = n === 2 ? 'aff' : n === 1 ? 'car' : ''; lab = n === 2 ? L('مصاب', 'affected') : n === 1 ? L('حامل سليم', 'healthy carrier') : L('غير حامل', 'not a carrier'); }
        cells += '<div class="cell ' + cls + '"><span class="alle">' + allele(a) + allele(b) + '</span><span class="lab">' + lab + '</span></div>';
      });
    });
    var grid = '<div class="punnett" role="img" aria-label="' + AL('مربع بانيت', 'Punnett square') + '"><div class="corner">' + T(nm.a) + ' ↓<br>' + T(nm.b) + ' →</div>' + hdr(B[0]) + hdr(B[1]) + cells + '</div>';
    return '<div class="punnett-detail">' + grid + '<div class="legend"><span><span class="alle"><i></i></span>' + L('نسخة سليمة', 'typical copy') + '</span><span><span class="alle"><i class="c"></i></span>' + L('نسخة متغيّرة', 'changed copy') + '</span><span><span class="alle"><i class="q"></i></span>' + L('غير معروفة', 'unknown') + '</span></div></div>';
  }
  /* plain-language view: four equally likely children, then one sentence that answers "will my child be ill?" */
  function kid(kind) {
    var col = kind === 'aff' ? '#B4532A' : kind === 'unk' ? '#A9B8A3' : '#2E6B1F';
    var dot = kind === 'car' ? '<circle cx="36" cy="18" r="7" fill="#EFBF04" stroke="#fff" stroke-width="2"/>' : '';
    var q = kind === 'unk' ? '<text x="24" y="54" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="IBM Plex Sans, sans-serif">?</text>' : '';
    var lab = { non: L('سليم ولا يحمل الصفة', 'Healthy, does not carry it'), car: L('سليم ويحمل الصفة', 'Healthy, carries the trait'), aff: L('مصاب بالمرض', 'Has the disease'), unk: L('غير معروف بعد', 'Not known yet') }[kind];
    return '<div class="kid ' + kind + '"><svg viewBox="0 0 48 60" width="58" height="72" aria-hidden="true"><circle cx="24" cy="15" r="10" fill="' + col + '"/><path d="M8 58c0-14 7-24 16-24s16 10 16 24z" fill="' + col + '"/>' + q + dot + '</svg><span>' + lab + '</span></div>';
  }
  function punnett() {
    var s = ps(), pt = s.sess.partner, nm = names(), other = nm.b[0], otherEn = nm.b[1];
    var kids = pt === 'carrier' ? ['non', 'car', 'car', 'aff'] : pt === 'non' ? ['non', 'non', 'car', 'car'] : ['unk', 'unk', 'unk', 'unk'];
    var answer, sub;
    if (pt === 'carrier') { answer = L('في كل حمل: احتمال واحد من كل 4 أن يُصاب الطفل بالمرض.', 'In each pregnancy: a 1 in 4 chance that the child has the disease.'); sub = L('واحتمالان من 4 أن يكون سليمًا ويحمل الصفة، واحتمال واحد من 4 أن يكون سليمًا ولا يحملها.', 'A 2 in 4 chance the child is healthy but carries the trait, and a 1 in 4 chance the child is healthy and does not carry it.'); }
    else if (pt === 'non') { answer = L('لن يُصاب أي طفل بالمرض.', 'No child will have the disease.'); sub = L('قد يحمل بعض الأطفال الصفة مثل الوالد الحامل، وهم أصحاء تمامًا.', 'Some children may carry the trait like the carrier parent, and they are completely healthy.'); }
    else { answer = L('لا يمكن أن نعرف بعد. الجواب يعتمد على نتيجة ' + other + '.', 'We cannot know yet. The answer depends on ' + otherEn + '’s result.'); sub = ''; }
    var unknownBox = pt === 'unknown' ? '<div class="ifs"><div class="if"><b>' + L('إذا كانت النتيجة: يحمل الصفة', 'If the result is: carries the trait') + '</b><span>' + L('احتمال واحد من 4 في كل حمل أن يُصاب الطفل.', 'A 1 in 4 chance in each pregnancy that the child has the disease.') + '</span></div><div class="if"><b>' + L('إذا كانت النتيجة: لا يحمل الصفة', 'If the result is: does not carry it') + '</b><span>' + L('لن يُصاب أي طفل بالمرض.', 'No child will have the disease.') + '</span></div></div>' +
      (bp() === 'single' && cond().premarital ? '<p class="t-small" style="margin:0">' + icon('check') + ' ' + L('نتيجة ' + other + ' تصل ضمن طلب الفحص قبل الزواج نفسه في ' + PROV_S[0] + '، فلا حاجة إلى حجز أو دعوة منفصلة.', otherEn + '’s result comes from the same premarital screening request at ' + PROV_S[1] + ', so no separate booking or invitation is needed.') + '</p>'
        : '<button type="button" class="btn btn-sm" data-a="bookt" data-v="' + (bp() === 'newborn' ? 'parents' : 'counsel') + '">' + icon('calendar') + (bp() === 'relative' ? L('ناقشه مع مستشار', 'Discuss with a counsellor') : L('احجز فحص الوالدين', 'Book the parents’ tests')) + '</button>') : '';
    return '<div class="stack-sm"><p class="muted">' + L('كل إنسان يحمل نسختين من الجين، ويعطي طفله نسخة واحدة منهما بالصدفة. لذلك تعتمد النتيجة على الوالدين معًا.', 'Everyone has two copies of the gene and passes one of them to each child, by chance. So the outcome depends on both parents.') + '</p>' +
      '<div class="row"><span class="t-small" style="font-weight:600">' + L('نتيجة ' + other + ':', otherEn + '’s result:') + '</span><div class="seg" role="group" aria-label="' + AL('نتيجة الطرف الآخر', 'Partner status') + '">' + ['unknown', 'carrier', 'non'].map(function (k, i) { return '<button type="button" data-a="partner" data-v="' + k + '" aria-pressed="' + (pt === k) + '">' + T(nm.opts[i]) + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="punnett-wrap kidsview"><div class="answer ' + pt + '"><p class="big">' + answer + '</p>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + unknownBox + '</div>' +
      '<div class="kids-box"><p class="t-small" style="font-weight:600">' + (pt === 'unknown' ? L('في كل حمل:', 'In each pregnancy:') : L('في كل حمل، 4 احتمالات متساوية:', 'In each pregnancy, 4 equally likely outcomes:')) + '</p><div class="kids">' + kids.map(kid).join('') + '</div>' +
      '<p class="t-cap">' + L('الاحتمال نفسه في كل حمل، ولا يتأثر بالأطفال السابقين.', 'The chance is the same in every pregnancy and does not depend on earlier children.') + '</p></div></div>' +
      '<details class="more"><summary>' + L('لمن يريد التفاصيل: كيف تنتقل نسخ الجين', 'For the curious: how the gene copies are passed on') + icon('chev') + '</summary><div class="body">' + punnettGrid() + '</div></details>';
  }
  function options() {
    var pt = ps().sess.partner, pre = bp() === 'single' || bp() === 'couple' || bp() === 'relative', o;
    if (pt === 'carrier') {
      o = [['heart', 'المتابعة الطبية للحمل', 'Medical follow-up in pregnancy', 'متابعة الحمل مع الطبيب، وفحص المولود بعد الولادة ضمن برنامج حديثي الولادة.', 'Pregnancy care with your doctor, and testing the baby after birth through newborn screening.'],
        ['sample', 'الفحص الوراثي للأجنة مع أطفال الأنابيب', 'Embryo testing with IVF (PGT)', 'فحص الأجنة قبل إرجاعها إلى الرحم. يُناقش مع طبيب الإخصاب: الإجراءات والتكلفة والنتائج المتوقعة.', 'Testing embryos before transfer. Discuss the process, cost and expected results with a fertility physician.'],
        ['search', 'التشخيص أثناء الحمل', 'Diagnosis during pregnancy', 'فحص يُجرى في مرحلة مبكرة من الحمل لمعرفة حالة الجنين. ما يترتب عليه يُناقش مع الطبيب وفق الأنظمة المعمول بها في المملكة.', 'A test early in pregnancy to learn the baby’s status. What follows is discussed with your physician within Saudi regulations.'],
        ['book', 'التعرّف على العلاج والرعاية', 'Learning about treatment and care', 'نقل الدم المنتظم، وإزالة الحديد، وزراعة الخلايا الجذعية في حالات مختارة، والعلاج الجيني لمن هم 12 عامًا فأكثر.', 'Regular transfusion, iron chelation, stem-cell transplant in selected cases, and gene therapy from age 12.']];
      if (pre) o.push(['scale', 'إعادة النظر في إتمام الزواج', 'Reconsidering the marriage', 'بعض الأزواج يختارون ذلك وبعضهم لا. هو خيار من بين الخيارات، وليس توصية.', 'Some couples choose this and others do not. It is one option among several, not a recommendation.']);
      o.push(['clock', 'أخذ وقت قبل أي قرار', 'Taking time before deciding', 'لا يلزمك قرار الآن. يمكنك العودة إلى الجلسة أو التحدث مع مستشار متى أردت.', 'You do not need to decide now. Come back to the session or talk to a counsellor whenever you like.']);
    } else if (pt === 'non') {
      o = [['check', 'لا خطوات إضافية لصحة أطفالكما', 'No extra steps needed for your children’s health', 'لن يُصاب أي طفل بهذه الحالة من هذين الوالدين، وقد يحمل نصفهم الصفة تقريبًا.', 'No child of these parents will have this condition; about half may carry the trait.'],
        ['family', 'إبلاغ أقارب قد يحملون الصفة', 'Telling relatives who may carry it', 'أنت تقرّر من يُبلَّغ وكيف، أو لا أحد.', 'You decide who is told and how, or no one.'],
        ['chat', 'التحدث مع مستشار', 'Talking to a counsellor', 'لأي سؤال لم تجد له إجابة هنا.', 'For any question not answered here.']];
    } else {
      o = [['sample', bp() === 'newborn' ? 'فحص الوالدين' : 'انتظار نتيجة الطرف الآخر أو حجز فحصه', bp() === 'newborn' ? 'Testing both parents' : 'Waiting for, or booking, the other test', 'نتيجة الطرف الآخر تحسم الاحتمالات.', 'The other result settles the chances.'],
        ['users', 'مشاركة نتيجتك مع الطرف الآخر', 'Sharing your result with the other person', 'قرارك. يمكن لسمات أن تعدّ ملخصًا يمكنك مشاركته.', 'Your call. SIMAT can prepare a summary you can share.'],
        ['family', 'إبلاغ أقارب قد يحملون الصفة', 'Telling relatives who may carry it', 'أنت تقرّر من يُبلَّغ وكيف، أو لا أحد.', 'You decide who is told and how, or no one.'],
        ['chat', 'التحدث مع مستشار', 'Talking to a counsellor', 'قبل أي خطوة، إن أردت.', 'Before any step, if you wish.']];
    }
    return '<p class="muted">' + L('الخيارات مرتبة دون أفضلية. لا نوصي بأي منها، والقرار لك.', 'Options are listed in no order of preference. We recommend none of them; the decision is yours.') + '</p>' +
      '<div class="opts">' + o.map(function (x) { return '<div class="opt"><h3>' + icon(x[0]) + L(x[1], x[2]) + '</h3><p>' + L(x[3], x[4]) + '</p></div>'; }).join('') + '</div>' +
      '<div class="note">' + icon('mosque') + '<p>' + L('ناقش الجوانب الطبية مع طبيبك. أما أسئلة الأحكام الشرعية فتُعرض على العلماء وجهات الفتوى المعتمدة.', 'Discuss the medical side with your physician. Questions about religious rulings go to qualified scholars and recognised fatwa bodies.') + '</p></div>';
  }
  var QS = {
    bthal: [
      ['ill', 'هل سأمرض؟', 'Will I become ill?', 'لا. صفة الحمل لا تتحول إلى مرض، ولا تحتاج إلى علاج. يعيش حاملو الصفة حياة طبيعية.', 'No. Carrying the trait does not turn into disease and needs no treatment. Carriers live normal lives.'],
      ['odds', 'ماذا يعني «1 من 4»؟', 'What does “1 in 4” mean?', 'إذا كان الوالدان حاملين، ففي كل حمل احتمال 1 من 4 أن يُصاب الطفل. لا يعني ذلك أن طفلًا من كل أربعة سيُصاب بالضرورة.', 'If both parents are carriers, each pregnancy has a 1 in 4 chance of an affected child. It does not mean exactly one child in four will be affected.'],
      ['tell', 'هل يجب أن أخبر أحدًا؟', 'Do I have to tell anyone?', 'لا يلزمك ذلك. أسرتك قد تستفيد من المعرفة. إن وافقت كتابيًا تُعدّ لك سمات رسالة للأسرة لا تحمل اسمًا ولا نتيجة، وأنت من يقرّر إرسالها.', 'You do not have to. Your family may benefit from knowing. If you agree in writing, SIMAT prepares an invitation that contains no name and no result, and you decide whether to send it.'],
      ['iron', 'هل أحتاج إلى حبوب الحديد؟', 'Do I need iron tablets?', 'ليس بسبب الصفة. صِغر كريات الدم عند الحامل لا يعني نقص الحديد، فلا تتناوله إلا إذا أكّد الطبيب نقصه.', 'Not because of the trait. Small red cells in a carrier do not mean low iron, so take it only if a doctor confirms you are low.'],
      ['treat', 'هل يمكن علاج الثلاسيميا؟', 'Can thalassaemia be treated?', 'تُعالج بنقل الدم المنتظم وأدوية إزالة الحديد، وبزراعة الخلايا الجذعية في حالات مختارة، وبالعلاج الجيني لمن هم 12 عامًا فأكثر وفق شروط. يشرح ذلك طبيب أمراض الدم.', 'It is treated with regular transfusion and iron chelation, stem-cell transplant in selected cases, and gene therapy from age 12 under set criteria. A haematologist explains the details.'],
      ['rel', 'ما الحكم الشرعي في …؟', 'What is the religious ruling on…?', '', '']],
    scd: [
      ['ill', 'هل ابنتنا مريضة؟', 'Is our daughter ill?', 'لا. سارة تحمل الصفة فقط، وهي سليمة ولا تحتاج إلى علاج بسببها.', 'No. Sara only carries the trait; she is healthy and needs no treatment for it.'],
      ['follow', 'هل تحتاج إلى متابعة؟', 'Does she need follow-up?', 'لا تحتاج الصفة إلى متابعة خاصة. أخبروا طبيب الأطفال، واحتفظوا بالنتيجة في سجلها، فستفيدها مستقبلًا.', 'The trait needs no special follow-up. Tell her paediatrician and keep the result in her record; it will matter to her later in life.'],
      ['next', 'ماذا عن حمل قادم؟', 'What about a future pregnancy?', 'يعتمد على نتيجتي فحصكما. إن كنتما حاملين فاحتمال إصابة كل حمل 1 من 4.', 'It depends on both your results. If you both carry it, each pregnancy has a 1 in 4 chance of an affected child.'],
      ['who', 'أيّنا يحمل الصفة؟', 'Which of us carries it?', 'لا يمكن معرفة ذلك إلا بفحص دم بسيط لكل منكما.', 'Only a simple blood test for each of you can tell.'],
      ['rel', 'ما الحكم الشرعي في …؟', 'What is the religious ruling on…?', '', '']]
  };
  function questions() {
    var s = ps(), qs = QS[per().cond], cur = qs.filter(function (q) { return q[0] === s.sess.q; })[0], ans = '';
    if (cur && cur[0] === 'rel') ans = '<div class="answer scholar"><span class="who">' + icon('mosque') + L('إحالة إلى أهل العلم', 'Referral to scholars') + '</span><p>' + L('هذا سؤال شرعي، ولا تجيب عنه سمات. نقترح عرضه على عالم موثوق أو جهة فتوى معتمدة. يمكن للمستشار الوراثي أن يشرح لك الجوانب الطبية التي يحتاجها العالِم لفهم سؤالك.', 'This is a religious question, and SIMAT does not answer it. We suggest asking a trusted scholar or a recognised fatwa body. A genetic counsellor can explain the medical facts the scholar may need.') + '</p></div>';
    else if (cur) ans = '<div class="answer"><span class="who">' + icon('book') + L('محتوى الجلسة', 'Session content') + '</span><p>' + L(cur[3], cur[4]) + '</p></div>';
    return '<p class="muted">' + L('اختر سؤالًا، أو تحدّث مع مستشار بشري.', 'Pick a question, or talk to a human counsellor.') + '</p>' +
      '<div class="qchips" role="group" aria-label="' + AL('الأسئلة', 'Questions') + '">' + qs.map(function (q) { return '<button type="button" data-a="q" data-v="' + q[0] + '" aria-pressed="' + (s.sess.q === q[0]) + '">' + L(q[1], q[2]) + '</button>'; }).join('') + '</div>' + ans +
      '<div class="row"><button type="button" class="btn btn-sm" data-a="ask">' + icon('phone') + L('سؤالي ليس هنا · تحدّث مع مستشار', 'My question is not here · talk to a counsellor') + '</button></div>';
  }
  function summary() {
    var s = ps(), pt = s.sess.partner, nm = names(), c = cond();
    var pts = [
      bp() === 'newborn' ? ['سارة تحمل ' + c.trait[0] + '، وهي سليمة.', 'Sara carries the ' + c.trait[1].toLowerCase() + ' and is healthy.'] : ['أنت تحمل ' + c.trait[0] + '، وأنت سليم.', 'You carry the ' + c.trait[1] + ' and you are healthy.'],
      pt === 'carrier' ? ['الطرفان حاملان: في كل حمل احتمال 1 من 4 للإصابة.', 'Both are carriers: each pregnancy has a 1 in 4 chance of an affected child.'] : pt === 'non' ? ['الطرف الآخر غير حامل: لن يُصاب أي طفل بهذه الحالة.', 'The other parent is not a carrier: no child will have this condition.'] : ['حالة ' + nm.b[0] + ' غير معروفة بعد، والفحص يحسمها.', nm.b[1] + '’s status is not known yet; a test will settle it.'],
      ['اطّلعت على الخيارات المتاحة، والقرار لك.', 'You have seen the available options, and the decision is yours.'],
      ['يمكنك التحدث مع مستشار وراثي بشري في أي وقت.', 'You can talk to a human genetic counsellor at any time.']];
    var inf = [['ready', 'فهمت، وأشعر أني مستعد للتفكير في قراري', 'I understand and feel ready to think about my decision'], ['some', 'فهمت بعض الأمور، وأود الحديث مع مستشار', 'I understand some of it and would like to talk to a counsellor'], ['time', 'أحتاج إلى وقت أكثر', 'I need more time']];
    return '<ul class="bp">' + pts.map(function (p) { return '<li>' + L(p[0], p[1]) + '</li>'; }).join('') + '</ul>' +
      '<div class="stack-sm"><h3 class="t-h3" style="font-size:18px">' + L('إلى أي مدى تشعر أنك فهمت؟', 'How informed do you feel?') + '</h3><p class="t-small muted">' + L('نسجّل مستوى فهمك فقط، ولا نسجّل قرارك أبدًا إلا إن اخترت مشاركته.', 'We record only how informed you feel, never your decision unless you choose to share it.') + '</p>' +
      '<div class="radio-cards" role="radiogroup">' + inf.map(function (x) { return '<button type="button" role="radio" data-a="informed" data-v="' + x[0] + '" aria-checked="' + (s.sess.informed === x[0]) + '"><span class="r"></span>' + L(x[1], x[2]) + '</button>'; }).join('') + '</div></div>';
  }
  function vSession() {
    if (!hasResult()) return head('جلسة الاستشارة', 'Counselling session', 'تبدأ الجلسة بعد صدور نتيجتك.', 'The session opens once your result is in.') + '<section class="panel"><button type="button" class="btn btn-primary" data-a="go" data-v="appts">' + L('احجز فحصك', 'Book your test') + '</button></section>';
    var s = ps(), k = s.sess.step;
    var stepper = '<div class="stepper" role="tablist">' + STEPS.map(function (x, i) {
      var cls = i === k ? 'cur' : (i < k || s.sess.done) ? 'done' : '';
      return '<button type="button" role="tab" aria-selected="' + (i === k) + '" class="' + cls + '" data-a="step" data-v="' + i + '"><span class="hx">' + (cls === 'done' ? icon('check') : (i + 1)) + '</span><span class="lbl">' + T(x) + '</span></button>';
    }).join('') + '</div>';
    var body = [vMeans, punnett, options, questions, summary][k]();
    var prev = k > 0 ? '<button type="button" class="btn" data-a="step" data-v="' + (k - 1) + '">' + icon('arrow', 'flip-rtl').replace('<svg', '<svg style="transform:scaleX(-1)"') + L('السابق', 'Back') + '</button>' : '<span></span>';
    var next = k < 4 ? '<button type="button" class="btn btn-primary" data-a="step" data-v="' + (k + 1) + '">' + L('التالي', 'Next') + icon('arrow', 'flip-rtl') + '</button>'
      : '<button type="button" class="btn btn-primary" data-a="finish"' + (s.sess.informed ? '' : ' disabled') + '>' + icon('check') + L('إنهاء الجلسة', 'Finish the session') + '</button>';
    return head('جلسة الاستشارة الوراثية', 'Genetic counselling session', 'جلسة بلغتك في خمس خطوات. يمكنك التوقف والعودة متى شئت، ومستشار بشري متاح في كل خطوة.', 'A five-step session in your language. Stop and come back whenever you like; a human counsellor is available at every step.') +
      '<section class="panel">' + stepper + '<h2 style="margin-top:6px">' + T(STEPS[k]) + '</h2>' + body + '<div class="sess-foot">' + prev + next + '</div>' +
      '<p class="review-note">' + icon('alert') + L('محتوى توضيحي للعرض، بانتظار مراجعة مستشار وراثي معتمد.', 'Demonstration content, pending review by a certified genetic counsellor.') + '</p></section>';
  }
  function vMeans() {
    var c = cond(), p = st.persona;
    var lead = p === 'newborn' ? L('لدى سارة نسخة واحدة متغيّرة من جين الهيموغلوبين ونسخة سليمة. هذا ما يُسمّى «' + c.trait[0] + '».', 'Sara has one changed copy of the haemoglobin gene and one typical copy. This is called the “' + c.trait[1].toLowerCase() + '”.')
      : p === 'cfbaby' ? L('لدى كل منكما نسخة واحدة متغيّرة من جين CFTR ونسخة سليمة، وورث خالد النسختين المتغيّرتين، واحدة من كل منكما.', 'Each of you has one changed copy of the CFTR gene and one typical copy; Khaled inherited both changed copies, one from each of you.')
      : p === 'couple' ? L('لدى كل منكما نسخة واحدة متغيّرة من جين ' + c.gene + ' ونسخة سليمة. كلاكما سليم، لكن كلًّا منكما قد يمرّر النسخة المتغيّرة.', 'Each of you has one changed copy of the ' + c.gene + ' gene and one typical copy. You are both healthy, but each of you can pass the changed copy on.')
        : L('لديك نسخة واحدة متغيّرة من جين ' + c.gene + ' ونسخة سليمة. هذا ما يُسمّى «' + c.trait[0] + '» أو «حامل للصفة».', 'You have one changed copy of the ' + c.gene + ' gene and one typical copy. This is called the “' + c.trait[1] + '” or being a carrier.');
    return '<p>' + lead + '</p><div class="mean"><div><h3>' + icon('check') + L('الحامل للصفة', 'A carrier') + '</h3><ul class="bp"><li>' + L('سليم ولا يحتاج إلى علاج', 'Is healthy and needs no treatment') + '</li><li>' + L('لديه نسخة متغيّرة واحدة', 'Has one changed copy') + '</li><li>' + L('قد يمرّر النسخة لأبنائه', 'May pass the copy to children') + '</li></ul></div>' +
      '<div><h3>' + icon('alert') + L('المصاب بالمرض', 'Someone with the disease') + '</h3><ul class="bp"><li>' + L('لديه نسختان متغيّرتان، واحدة من كل والد', 'Has two changed copies, one from each parent') + '</li><li>' + L('يحتاج إلى رعاية طبية منتظمة', 'Needs regular medical care') + '</li><li>' + L('يحدث فقط إذا كان الوالدان حاملين', 'Happens only when both parents are carriers') + '</li></ul></div></div>';
  }

  /* ---------- family ---------- */
  function ln(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
  /* ---------- invitation (spec §4) ----------
     With the patient's optional written consent, SIMAT prepares per concerned ROLE an invitation and a private link.
     Neither carries a name, a result or an offer. The patient shares them himself; the provider never contacts a relative first
     and never asks for relatives' names or numbers. The patient sees: prepared / shared by you / a count of relatives who registered. */
  function linkRef(k) {
    var h = 7, x = st.persona + ':' + k;
    for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) % 1679616;
    var c = h.toString(36).toUpperCase(); while (c.length < 4) c = '0' + c;
    return 'FL-' + c;
  }
  function linkUrl(k) { return 'https://simat.example/f/' + linkRef(k).slice(3).toLowerCase(); }
  function letterRoles() { return FAMV[per().ped].groups.filter(function (g) { return g[6]; }); }
  function choiceOf(id) { return ps().choices[id] || 'general'; }
  function letter(id) {
    var c = cond(), tr = [c.trait[0], c.trait[1].toLowerCase()];
    return '<div class="letter" dir="auto"><div class="lh"><b>' + L('الدعوة (نص الرسالة النصية)', 'The invitation (text message)') + '</b><small>' + L('سمات · منصة للاستشارة الوراثية', 'SIMAT · genetic counselling platform') + ' · <span class="mono">' + linkRef(id) + '</span></small></div>' +
      '<p>' + L('مرحباً،', 'Hello,') + '</p>' +
      '<p>' + L('نود دعوتك للاطلاع على معلومات توعوية موثوقة حول الصحة الوراثية، وأهمية الوعي بالفحوصات والخدمات الصحية والاستشارات المتاحة.', 'We would like to invite you to read reliable awareness information about genetic health, and about the tests, health services and counselling available.') + '</p>' +
      '<p>' + L('استلام هذه الدعوة لا يعني أنك مصاب بأي مرض أو أنك تحمل صفة وراثية. كما أن الاطلاع على المعلومات أو طلب الاستشارة هو قرارك الشخصي، ولا يوجد أي إلزام بإجراء فحص.', 'Receiving this invitation does not mean you have any disease or carry a genetic trait. Reading the information or asking for counselling is your personal decision, and there is no obligation to have a test.') + '</p>' +
      '<p>' + L('من خلال منصة SIMAT، يمكنك التعرف على المعلومات الصحية بسرية، وفهم الخيارات المتاحة، والوصول إلى المختصين عند الحاجة.', 'Through the SIMAT platform you can learn about health information confidentially, understand the options available, and reach specialists when needed.') + '</p>' +
      '<p class="flink"><span class="t-cap">' + L('للاطلاع على المزيد:', 'To learn more:') + '</span><span class="ltr mono">' + linkUrl(id) + '</span></p>' +
      '<p class="ft">' + L('ترسلها سمات بموافقة أحد أفراد العائلة. لا تذكر اسمًا ولا حالة ولا نتيجة، ولا تحمل أي عرض تجاري.', 'Sent by SIMAT with a family member’s consent. It names no one, no condition and no result, and carries no commercial offer.') + '</p></div>';
  }
  /* "my own words": personal templates. They mention the patient's own result, so they are never the default. */
  function defaultDraft(id) {
    var c = cond(), t = c.trait[0], e = c.trait[1], el = e.toLowerCase(), ped = per().ped;
    var lab = ['الفحص بسيط، ويمكن إجراؤه في أي مختبر مرخّص.', 'The test is simple and can be done at any licensed laboratory.'];
    var D = {
      fam0427: {
        par: ['أبي وأمي، أجريت فحص ما قبل الزواج، وتبيّن أنني أحمل ' + t + '. هي صفة لا تسبب مرضًا، وغالبًا ورثتها من أحدكما. ' + lab[0] + ' أحببت أن أشارككما ما عرفت، والقرار لكما.', 'Dad, Mum, I had my premarital test and found I carry the ' + e + '. It causes no illness, and I most likely inherited it from one of you. ' + lab[1] + ' I wanted to share what I learned; the decision is yours.'],
        sib: ['إخوتي وأخواتي، تبيّن من فحص ما قبل الزواج أنني أحمل ' + t + '. قد يحملها بعضكم أيضًا، وهي لا تسبب مرضًا لمن يحملها، لكن معرفتها مهمة قبل الزواج. ' + lab[0], 'Brothers and sisters, my premarital test shows I carry the ' + e + '. Some of you may carry it too. It causes no illness in carriers, but knowing matters before marriage. ' + lab[1]],
        wide: ['السلام عليكم، أرجو أن تكونوا بخير. أجريت مؤخرًا فحص ما قبل الزواج، وتبيّن أنني أحمل ' + t + '. هي صفة وراثية لا تسبب مرضًا لمن يحملها، لكنها قد تكون موجودة لدى آخرين في العائلة. ' + lab[0] + ' أحببت أن أخبركم لأن صحتكم وصحة أبنائكم تهمني.', 'Peace be upon you, I hope you are well. I recently had my premarital test and found I carry the ' + e + '. It is inherited and causes no illness in carriers, but others in the family may have it too. ' + lab[1] + ' I wanted you to know because your health and your children’s matter to me.'],
        re: ['ريم، أرجو أن تكوني بخير. ظهرت نتيجة فحصي، وتبيّن أنني أحمل ' + t + '. هي صفة لا تسبب مرضًا لي، لكن من المهم أن نعرف نتيجتك أيضًا لنفهم الاحتمالات معًا. يمكننا أن نتحدث مع مستشار وراثي معًا إن أردتِ.', 'Reem, I hope you are well. My result shows I carry the ' + e + '. It does not make me ill, but it matters that we know your result too so we understand the chances together. We can talk to a genetic counsellor together if you like.'] },
      fam0533: {
        wide: ['السلام عليكم، رُزقنا بسارة والحمد لله، وأظهر فحص المواليد أنها تحمل ' + t + '. هذا يعني أن أحدنا يحملها، وقد تكون موجودة لدى آخرين في العائلة. ' + lab[0], 'Peace be upon you. We were blessed with Sara, and her newborn screening shows she carries the ' + el + '. One of us carries it, and others in the family may too. ' + lab[1]] },
      famcf: {
        wide: ['السلام عليكم، رُزقنا بخالد والحمد لله، وتبيّن أنه مصاب بالتليف الكيسي، وأننا كلينا نحمل صفته. التليف الكيسي ليس ضمن فحص ما قبل الزواج، وقد تحمله أنت أيضًا دون أن تعلم. ' + lab[0], 'Peace be upon you. We were blessed with Khaled, and he has been found to have cystic fibrosis; we both carry its trait. Cystic fibrosis is not part of the premarital screening, and you may carry it too without knowing. ' + lab[1]] },
      relfam: {
        par: ['أبي وأمي، تبيّن من فحصي أنني أحمل ' + t + '، وغالبًا ورثتها من أحدكما. ' + lab[0] + ' إن أحببتما أن تعرفا، فالقرار لكما.', 'Dad, Mum, my test shows I carry the ' + e + ', most likely from one of you. ' + lab[1] + ' If you would like to know, the decision is yours.'],
        sib: ['ظهرت نتيجة فحصي، وتبيّن أنني أحمل ' + t + '. قد تحملونها أنتم أيضًا. ' + lab[0] + ' أخبرتكم لأن ذلك يهمكم قبل الزواج.', 'My test shows I carry the ' + e + '. You may carry it too. ' + lab[1] + ' I am telling you because it matters before marriage.'],
        wide: ['السلام عليكم، أجريت فحصًا وتبيّن أنني أحمل ' + t + '، وهي صفة وراثية قد تكون في العائلة ولا تسبب مرضًا لمن يحملها. ' + lab[0] + ' أحببت أن تعرفوا.', 'Peace be upon you. I had a test and found I carry the ' + e + ', an inherited trait that may run in the family and causes no illness in carriers. ' + lab[1] + ' I wanted you to know.'] }
    };
    return (D[ped] && D[ped][id]) || D.fam0427.wide;
  }
  function famStatus(compact) {
    var s = ps();
    if (!s.cons.family) return compact ? '<p class="t-small muted" id="fam-status">' + L('لم تُعدّ رسالة للأسرة بعد، فذلك يحتاج إلى موافقتك المكتوبة.', 'No invitation yet: it needs your written consent.') + '</p>' : '';
    var roles = letterRoles(), prep = roles.filter(function (g) { return choiceOf(g[6]) !== 'none'; }).length;
    var shared = roles.filter(function (g) { return s.shared[g[6]]; }).length;
    var reg = shared ? 1 : 0;
    var tile = function (n, a, e) { return '<div class="fs"><b>' + n + '</b><span>' + L(a, e) + '</span></div>'; };
    return '<div class="fam-status" id="fam-status">' + tile(prep, 'رسائل مُعدّة', 'Letters prepared') + tile(shared, 'أرسلتها سمات', 'Sent by SIMAT') +
      (s.regShown ? tile(reg, 'أقارب وافقوا بأنفسهم (قيمة للعرض)', 'Relatives who consented themselves (demo value)')
        : '<div class="fs"><button type="button" class="btn btn-sm" id="regcount-btn" data-a="regcount">' + L('اعرض عدد من سجّل', 'Show how many registered') + '</button><span>' + L('عدد فقط', 'A count only') + '</span></div>') +
      '</div>' + (compact ? '' : '<p class="t-cap">' + L('تعرض سمات العدد فقط، ولا تعرض أبدًا من وافق من أقاربك.', 'SIMAT shows the count only, never which relatives consented.') + '</p>');
  }
  function relCard(g) {
    var id = g[6], s = ps(), ch = choiceOf(id), sh = s.shared[id];
    var chip = ch === 'none' ? '<span class="chip">' + L('ليس الآن', 'Not now') + '</span>' : sh ? '<span class="chip ok">' + icon('check') + L('أرسلتها سمات', 'Sent by SIMAT') + '</span>' : '<span class="chip ok">' + icon('check') + L('مُعدّة', 'Prepared') + '</span>';
    var m = function (k, ic, a, e, sa, se) { return '<button type="button" data-a="method" data-v="' + id + ':' + k + '" aria-pressed="' + (ch === k) + '">' + icon(ic) + '<span>' + L(a, e) + '</span><small>' + L(sa, se) + '</small></button>'; };
    var share = function (cp) {
      return '<div class="row share-row">' + cp +
        '<button type="button" class="btn btn-sm" data-a="wa" data-v="' + id + '">' + icon('send') + L('واتساب (محاكاة)', 'WhatsApp (simulated)') + '</button>' +
        '<button type="button" class="btn btn-sm" data-a="sms" data-v="' + id + '">' + icon('message') + L('رسالة نصية (محاكاة)', 'SMS (simulated)') + '</button>' +
        '<button type="button" class="btn btn-sm" data-a="print" data-v="' + id + '">' + icon('download') + L('تنزيل الرسالة للطباعة (محاكاة)', 'Download letter to print (simulated)') + '</button></div>';
    };
    var extra = '';
    if (ch === 'general') extra = letter(id) + '<div class="row share-row"><label class="t-small" style="font-weight:600" for="ph-' + id + '">' + L('رقم جوال هذا القريب', 'This relative’s mobile number') + '</label><input type="tel" dir="ltr" inputmode="tel" id="ph-' + id + '" placeholder="05•• ••• •••" autocomplete="off" style="max-width:180px">' +
        '<button type="button" class="btn btn-sm btn-primary" data-a="simatsend" data-v="' + id + '">' + icon('send') + L('ترسلها سمات (محاكاة)', 'SIMAT sends it (simulated)') + '</button></div>';
    if (ch === 'own') {
      var dr = s.drafts[id] || defaultDraft(id);
      extra = '<div class="draft"><label class="t-small" style="font-weight:600" for="dr-' + id + '-' + S.lang() + '">' + L('رسالتك بكلماتك (عدّلها كما تشاء)', 'Your message in your own words (edit freely)') + '</label>' +
        '<p class="t-small note-own">' + icon('alert') + L('هذه الرسالة تذكر نتيجتك. أرسلها فقط إن أردت أن يعرفها هذا القريب.', 'This message mentions your result. Send it only if you want this relative to know it.') + '</p>' +
        '<div data-l lang="ar"><textarea dir="rtl" id="dr-' + id + '-ar" data-a="draft" data-v="' + id + ':0">' + esc(dr[0]) + '</textarea></div><div data-l lang="en"><textarea dir="ltr" id="dr-' + id + '-en" data-a="draft" data-v="' + id + ':1">' + esc(dr[1]) + '</textarea></div>' +
        '<p class="t-cap">' + L('يُضاف الرابط الخاص في آخر رسالتك: ', 'The private link is added at the end of your message: ') + '<span class="ltr mono">' + linkUrl(id) + '</span></p></div>' +
        share('<button type="button" class="btn btn-sm" data-a="copy" data-v="' + id + '">' + icon('copy') + L('نسخ الرسالة', 'Copy message') + '</button>');
    }
    return '<article class="rel' + (s.sel === id ? ' selected' : '') + '" id="rel-' + id + '"><div class="rel-head"><div class="who"><b>' + L(g[1], g[2]) + '</b><small>' + L(g[3], g[4]) + '</small></div>' + chip + '</div>' +
      '<div class="methods" role="group" aria-label="' + AL('نوع الرسالة', 'Letter type') + '">' + m('general', 'letter', 'دعوة من سمات', 'Invitation from SIMAT', 'بلا اسمك ولا الحالة · الخيار الافتراضي', 'Names neither you nor the condition · the default') +
      m('own', 'message', 'بكلماتي', 'My own words', 'رسالة شخصية تذكر نتيجتك وترسلها أنت', 'A personal message that mentions your result, sent by you') + m('none', 'clock', 'ليس الآن', 'Not now', 'يمكنك العودة لاحقًا', 'You can come back later') + '</div>' + extra +
      '<p class="t-cap">' + L('الدعوة ترسلها سمات إلى الرقم الذي تُدخله أنت، ويُستخدم الرقم للإرسال فقط. لا يجمع موظفو المنشأة أي رقم ولا يتواصلون مع أقاربك. أما الرسالة بكلماتك فترسلها أنت بنفسك.', 'SIMAT sends the invitation to the number you enter, and the number is used for sending only. Provider staff collect no number and never contact your relatives. A message in your own words you send yourself.') + '</p></article>';
  }
  /* patient-facing family tree: three generations, roles only (no names, ages or results of relatives).
     kinds: me = the person, inv = concerned (covered by the invitation), base = shown for structure, partner = fiancée,
     next = first cousins: not concerned in the first round; offered the invitation only after their own parent is found to carry the trait */
  var FTREE = {
    fam0427: { w: 1100, h: 400,
      n: [
        ['gp', 835, 50, 'أجدادك لأبيك', 'Father’s parents', '', '', 'base'],
        ['gm', 265, 50, 'أجدادك لأمك', 'Mother’s parents', '', '', 'base'],
        ['un', 990, 190, 'الأعمام والعمات', 'Aunts & uncles', 'إخوة أبيك', 'father’s side', 'inv'],
        ['fa', 680, 190, 'الأب', 'Father', '', '', 'inv'],
        ['mo', 420, 190, 'الأم', 'Mother', '', '', 'inv'],
        ['ma', 110, 190, 'الأخوال والخالات', 'Aunts & uncles', 'إخوة أمك', 'mother’s side', 'inv'],
        ['c1', 990, 335, 'أبناؤهم', 'Their children', 'أبناء عمومتك', 'your cousins', 'next'],
        ['me', 640, 335, 'أنت', 'You', 'حامل للصفة', 'carrier', 'me'],
        ['sb', 460, 335, 'إخوتك وأخواتك', 'Your siblings', '', '', 'inv'],
        ['pt', 820, 335, 'خطيبتك', 'Your fiancée', 'ضمن فحص الزواج', 'premarital screening', 'partner'],
        ['c2', 110, 335, 'أبناؤهم', 'Their children', 'أبناء خؤولتك', 'your cousins', 'next']],
      fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', ['me', 'sb'], 265], ['un', ['c1'], 265], ['ma', ['c2'], 265]],
      mar: [['fa', 'mo'], ['me', 'pt']] },
    fam0533: { w: 1100, h: 400,
      n: [
        ['gp', 835, 50, 'أجداد سارة لأبيها', 'Father’s parents', '', '', 'base'],
        ['gm', 265, 50, 'أجداد سارة لأمها', 'Mother’s parents', '', '', 'base'],
        ['un', 990, 190, 'إخوة الأب وأخواته', 'Father’s siblings', '', '', 'inv'],
        ['fa', 680, 190, 'الأب', 'Father', 'أنتما', 'you', 'me'],
        ['mo', 420, 190, 'الأم', 'Mother', 'أنتما', 'you', 'me'],
        ['ma', 110, 190, 'إخوة الأم وأخواتها', 'Mother’s siblings', '', '', 'inv'],
        ['sa', 640, 335, 'سارة', 'Sara', 'تحمل الصفة', 'carries the trait', 'car'],
        ['sb', 460, 335, 'أبناؤكما الآخرون', 'Your other children', 'القرار لكما', 'your decision', 'inv']],
      fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', ['sa', 'sb'], 265]],
      mar: [['fa', 'mo']] },
    famcf: { w: 1100, h: 400,
      n: [
        ['gp', 835, 50, 'أجداد خالد لأبيه', 'Father’s parents', '', '', 'base'],
        ['gm', 265, 50, 'أجداد خالد لأمه', 'Mother’s parents', '', '', 'base'],
        ['un', 990, 190, 'إخوة الأب وأخواته', 'Father’s siblings', '1 من 2', '1 in 2', 'inv'],
        ['fa', 680, 190, 'الأب', 'Father', 'حامل مؤكَّد', 'confirmed carrier', 'me'],
        ['mo', 420, 190, 'الأم', 'Mother', 'حاملة مؤكَّدة', 'confirmed carrier', 'me'],
        ['ma', 110, 190, 'إخوة الأم وأخواتها', 'Mother’s siblings', '1 من 2', '1 in 2', 'inv'],
        ['sa', 640, 335, 'خالد', 'Khaled', 'مصاب', 'has CF', 'aff'],
        ['sb', 460, 335, 'أبناؤكما الآخرون', 'Your other children', 'مع طبيب الأطفال', 'with the paediatrician', 'car']],
      fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', ['sa', 'sb'], 265]],
      mar: [['fa', 'mo']] },
    relfam: { w: 1100, h: 400,
      n: [
        ['gp', 835, 50, 'أجدادك لأبيك', 'Father’s parents', '', '', 'base'],
        ['gm', 265, 50, 'أجدادك لأمك', 'Mother’s parents', '', '', 'base'],
        ['un', 990, 190, 'الأعمام والعمات', 'Aunts & uncles', 'إخوة أبيك', 'father’s side', 'inv'],
        ['fa', 680, 190, 'الأب', 'Father', '', '', 'inv'],
        ['mo', 420, 190, 'الأم', 'Mother', '', '', 'inv'],
        ['ma', 110, 190, 'الأخوال والخالات', 'Aunts & uncles', 'إخوة أمك', 'mother’s side', 'inv'],
        ['c1', 990, 335, 'أبناؤهم', 'Their children', 'أبناء عمومتك', 'your cousins', 'next'],
        ['me', 640, 335, 'أنت', 'You', 'حامل للصفة', 'carrier', 'me'],
        ['sb', 460, 335, 'إخوتك وأخواتك', 'Your siblings', '', '', 'inv'],
        ['c2', 110, 335, 'أبناؤهم', 'Their children', 'أبناء خؤولتك', 'your cousins', 'next']],
      fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', ['me', 'sb'], 265], ['un', ['c1'], 265], ['ma', ['c2'], 265]],
      mar: [['fa', 'mo']] }
  };
  function famTree() {
    var d = FTREE[per().ped], ar = S.lang() === 'ar', W = 150, H = 62, N = {}, g = '', nodes = '';
    d.n.forEach(function (n) { N[n[0]] = { x: n[1], y: n[2] }; });
    var ln = function (x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; };
    d.mar.forEach(function (m) { var a = N[m[0]], b = N[m[1]], l = Math.min(a.x, b.x) + W / 2, r = Math.max(a.x, b.x) - W / 2; g += ln(l, a.y, r, a.y); });
    d.fam.forEach(function (f) {
      var src = f[0].split('|'), sx = src.length > 1 ? (N[src[0]].x + N[src[1]].x) / 2 : N[src[0]].x, sy = N[src[0]].y + (src.length > 1 ? 0 : H / 2), by = f[2];
      var xs = f[1].map(function (id) { return N[id].x; });
      g += ln(sx, sy, sx, by) + ln(Math.min.apply(null, xs.concat(sx)), by, Math.max.apply(null, xs.concat(sx)), by);
      f[1].forEach(function (id) { g += ln(N[id].x, by, N[id].x, N[id].y - H / 2); });
    });
    d.n.forEach(function (n) {
      var x = n[1] - W / 2, y = n[2] - H / 2, kind = n[7], t = ar ? n[3] : n[4], sub = ar ? n[5] : n[6];
      var fill = kind === 'me' ? '#103500' : kind === 'inv' ? '#FFFBEA' : kind === 'car' ? '#E3F4F2' : kind === 'aff' ? '#FDF1EA' : '#FFFFFF';
      var stroke = kind === 'me' ? '#103500' : kind === 'inv' || kind === 'next' ? '#E0BE3A' : kind === 'car' ? '#00717A' : kind === 'aff' ? '#B4532A' : '#C9D6C4';
      var tc = kind === 'me' ? '#FFFFFF' : '#103500', sc = kind === 'me' ? '#CFE3C7' : '#58714F';
      var glow = kind === 'me' ? '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="' + (W + 14) + '" height="' + (H + 14) + '" rx="18" fill="#10350022"/>' : '';
      var dot = kind === 'inv' ? '<circle cx="' + (x + (ar ? 14 : W - 14)) + '" cy="' + (y + 14) + '" r="6" fill="#EFBF04" stroke="#fff" stroke-width="2"/>' :
        kind === 'next' ? '<circle cx="' + (x + (ar ? 14 : W - 14)) + '" cy="' + (y + 14) + '" r="5" fill="#FFFFFF" stroke="#E0BE3A" stroke-width="2"/>' : '';
      var dash = kind === 'partner' || kind === 'base' ? ' stroke-dasharray="6 5"' : kind === 'next' ? ' stroke-dasharray="3 4"' : '';
      nodes += glow + '<rect' + (kind === 'me' && !N._me ? (N._me = 1, ' class="fme"') : kind === 'next' ? ' class="fnext" data-rt-state="next"' : '') + ' x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="12" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"' + dash + '/>' + dot +
        '<text x="' + n[1] + '" y="' + (n[2] + (sub ? -4 : 6)) + '" text-anchor="middle" font-size="' + Math.min(17, Math.floor((W - 18) / (String(t).length * (ar ? 0.5 : 0.56)))) + '" font-weight="700" fill="' + tc + '">' + esc(t) + '</text>' +
        (sub ? '<text x="' + n[1] + '" y="' + (n[2] + 18) + '" text-anchor="middle" font-size="13" fill="' + sc + '">' + esc(sub) + '</text>' : '');
    });
    var gen = function (y, a, e) { return '<text x="' + (ar ? d.w - 8 : 8) + '" y="' + y + '" text-anchor="' + (ar ? 'end' : 'start') + '" font-size="12" fill="#7A8F72">' + esc(ar ? a : e) + '</text>'; };
    return '<div class="ftree-wrap"><svg class="ftree" viewBox="0 0 ' + d.w + ' ' + d.h + '" role="img" aria-label="' + esc(ar ? 'شجرة الأسرة بالأدوار فقط' : 'Family tree, roles only') + '" style="font-family:inherit"><g stroke="#8FA588" stroke-width="2.5" stroke-linecap="round">' + g + '</g>' + nodes + '</svg></div><p class="ftree-hint">' + L('اسحب أفقيًا لرؤية بقية الشجرة', 'Swipe sideways to see the rest of the tree') + '</p>';
  }
  function famConsent() {
    var s = ps(), nb = bp() === 'newborn' || cfb();
    if (s.cons.family) return '<section class="panel" id="fam-consent"><h2>' + icon('check') + L('موافقتك على إبلاغ الأسرة مسجّلة', 'Your consent to family notification is recorded') + '</h2>' +
      '<p class="sub">' + L('وقّعتها عبر نفاذ (محاكاة). يمكنك سحبها في أي وقت من «الخصوصية والموافقات»، فتتوقف روابط الأسرة الخاصة عن العمل.', 'Signed with Nafath (simulated). You can withdraw it at any time from Privacy & consent, and the private links stop working.') + '</p>' +
      '<div class="row"><button type="button" class="btn btn-sm" data-a="go" data-v="privacy">' + icon('sliders') + L('إدارة الموافقات', 'Manage consents') + '</button></div></section>';
    return '<section class="panel" id="fam-consent"><h2>' + icon('letter') + L('إبلاغ الأسرة: موافقة مكتوبة اختيارية', 'Telling your family: optional written consent') + '</h2>' +
      '<p class="sub">' + (nb ? L('بدون موافقتكما لا يحدث شيء.', 'Without your consent nothing happens.') : L('بدون موافقتك لا يحدث شيء.', 'Without your consent nothing happens.')) + '</p><ul class="bp">' +
      '<li>' + L('تختار من تريد إبلاغه من أقاربك المعنيّين، وتُدخل رقمه، فترسل له سمات دعوة ورابطًا خاصًا.', 'You choose which concerned relatives to notify and enter their numbers, and SIMAT sends each an invitation and a private link.') + '</li>' +
      '<li>' + L('الرسالة لا تذكر اسمك ولا الحالة ولا أي عرض تجاري، والرابط لا يفتح المعلومات إلا بعد موافقة القريب.', 'The message names neither you nor the condition and carries no commercial offer; the link opens the information only after the relative consents.') + '</li>' +
      '<li>' + L('أنت من يقرّر هل تُرسل، ولمن، ومتى. لا يتواصل موظفو المنشأة مع أقاربك ولا يجمعون أرقامهم، وتُستخدم الأرقام التي تُدخلها للإرسال فقط.', 'You decide whether it is sent, to whom and when. Provider staff never contact your relatives or collect their numbers, and the numbers you enter are used for sending only.') + '</li>' +
      '<li>' + L('يمكنك سحب موافقتك في أي وقت من «الخصوصية والموافقات».', 'You can withdraw your consent at any time from Privacy & consent.') + '</li></ul>' +
      (s.sess.done ? '' : '<p class="t-cap">' + L('يُفضّل أن تقرّر بعد جلسة الاستشارة.', 'It is best decided after your counselling session.') + '</p>') +
      '<div class="row"><button type="button" class="btn btn-primary" id="famconsent-btn" data-a="famconsent">' + icon('check') + L('أوافق وأوقّع عبر نفاذ (محاكاة)', 'I agree · sign with Nafath (simulated)') + '</button></div></section>';
  }
  function vFamily() {
    if (!hasResult()) return head('أسرتي', 'My family', 'تظهر هنا بعد نتيجتك.', 'This appears after your result.') + '<section class="panel"><p class="empty">' + L('لا شيء هنا بعد. نتيجتك أولًا.', 'Nothing here yet. Your result comes first.') + '</p></section>';
    var f = FAMV[per().ped], s = ps(), on = s.cons.family; s.famSeen = true;
    var tiers = famTree() +
      '<div class="fam-key"><span><i class="k me"></i>' + (plural() ? L('أنتما', 'You (both)') : L('أنت', 'You')) + '</span>' + (cfb() ? '<span><i class="k aff"></i>' + L('مصاب بالتليف الكيسي', 'Has cystic fibrosis') + '</span>' : '') + '<span><i class="k inv"></i>' + L('معنيّ بالفحص، ويمكن أن ترسل له سمات دعوة', 'Concerned; SIMAT can send this role an invitation') + '</span>' +
      (FTREE[per().ped].n.some(function (n) { return n[7] === 'next'; }) ? '<span class="fk-next" data-rt-state="next"><i class="k next"></i>' + L('خطوة لاحقة · أبناء العمومة والخؤولة: غير معنيّين في الجولة الأولى؛ تُقدَّم لهم الدعوة فقط بعد أن يتبيّن أن والدهم أو والدتهم (عمّك أو عمّتك أو خالك أو خالتك) يحمل الصفة', 'Next step · cousins: not concerned in the first round; offered the invitation only after their own parent (your aunt or uncle) is found to carry the trait') + '</span>' : '') + '<span><i class="k base"></i>' + L('للتوضيح فقط', 'For context only') + '</span></div>';
    var groups = '<div class="fam-groups">' + f.groups.map(function (g) {
      var tag;
      if (g[5] === 'book') tag = '<button type="button" class="btn btn-sm" data-a="bookt" data-v="parents">' + icon('calendar') + L('احجزا فحصكما', 'Book your tests') + '</button>';
      else if (g[5] === 'none') tag = '';
      else if (!on) tag = '<span class="chip">' + icon('letter') + L('الدعوة متاحة بموافقتك', 'Invitation available with your consent') + '</span>';
      else if (choiceOf(g[6]) === 'none') tag = '<span class="chip">' + L('ليس الآن', 'Not now') + '</span>';
      else tag = '<button type="button" class="chip ok" data-a="sel" data-v="' + g[6] + '">' + icon('letter') + (s.shared[g[6]] ? L('أرسلتها سمات', 'Sent by SIMAT') : L('الدعوة مُعدّة', 'Invitation prepared')) + '</button>';
      return '<article class="fgroup"><span class="ic2">' + icon(g[0]) + '</span><div><b>' + L(g[1], g[2]) + '</b><p>' + L(g[3], g[4]) + '</p>' + tag + '</div></article>';
    }).join('') + '</div>';
    var letters = on ? '<section class="panel" id="fam-letters"><h2>' + icon('letter') + L('الدعوات للأقارب', 'Invitations to relatives') + '</h2>' + famStatus(false) +
      '<div class="rel-list">' + letterRoles().map(relCard).join('') + '</div></section>' : '';
    var partner = f.partner && bp() === 'single' ? '<section class="panel"><h2>' + icon('heart') + L('خطيبتك', 'Your fiancée') + '</h2><p class="sub">' + (cond().premarital
        ? L('الفحص قبل الزواج في ' + PROV_S[0] + ' يشملكما معًا، ونتيجتها لهذه الحالة تصل ضمن الطلب نفسه. لا حاجة إلى رسالة أو دعوة.', 'The premarital screening at ' + PROV_S[1] + ' covers you both, and her result for this condition comes from the same request. No letter or invitation is needed.')
        : L('هذه الحالة لا يشملها الفحص قبل الزواج. يمكنك، إن أردت، أن تطلب من سمات إرسال الدعوة إليها، ونتيجتها تكون لها وحدها.', 'This condition is not part of the premarital screening. If you wish, you can ask SIMAT to send her the invitation; her result would be hers alone.')) + '</p>' +
      (cond().premarital ? '<p class="t-cap">' + L('إن ظهرت لديك يومًا صفة لحالة لا يشملها الفحص قبل الزواج، يمكنك أن تطلب من سمات إرسال الدعوة إليها من هنا.', 'If you ever carry a trait for a condition the premarital screening does not cover, you can ask SIMAT to send her the invitation from here.') + '</p>'
        : '<div class="row"><button type="button" class="btn btn-sm" data-a="toast" data-v="invite">' + icon('letter') + L('أرسل لها الدعوة عبر سمات', 'Send her the invitation through SIMAT') + '</button></div>') + '</section>' : '';
    return head('أسرتي', 'My family', 'الصفة الوراثية تنتقل في العائلة. هنا ترى من يهمّه الأمر من أقاربك، دون أسمائهم أو نتائجهم.', 'A genetic trait runs in families. Here you see which relatives it concerns, without their names or results.') +
      '<section class="panel">' + tiers + '</section>' +
      '<section class="panel"><h2>' + icon('family') + L('من يعنيه الأمر من أسرتك', 'Who in your family it concerns') + '</h2>' + groups +
      '<div class="note-priv">' + icon('lock') + '<p>' + (plural() ? L('لا يتواصل موظفو المنشأة مع أقاربكما. بموافقتكما ترسل سمات دعوة تعريفية إلى الأرقام التي تُدخلانها فقط، لا تذكر اسمكما ولا الحالة. ولن تريا أسماء أقاربكما أو نتائجهم، كما لن يروا نتائجكما.', 'Provider staff never contact your relatives. With your consent SIMAT sends an introductory invitation only to the numbers you enter; it names neither of you nor the condition. You will not see your relatives’ names or results, and they will not see yours.') : L('لا يتواصل موظفو المنشأة مع أقاربك. بموافقتك ترسل سمات دعوة تعريفية إلى الأرقام التي تُدخلها فقط، لا تذكر اسمك ولا الحالة. ولن ترى أسماء أقاربك أو نتائجهم، كما لن يروا نتيجتك.', 'Provider staff never contact your relatives. With your consent SIMAT sends an introductory invitation only to the numbers you enter; it names neither you nor the condition. You will not see your relatives’ names or results, and they will not see yours.')) + '</p></div>' +
      '<div class="row"><button type="button" class="btn btn-sm" data-a="ask">' + icon('phone') + L('أسئلة عن إبلاغ أسرتك؟ تحدّث مع مستشار', 'Questions about telling your family? Talk to a counsellor') + '</button></div></section>' + famConsent() + letters + partner;
  }

  /* ---------- appointments ---------- */
  function vAppts() {
    var s = ps(), b = s.book, types = APPT_FOR[st.persona];
    if (isRel() && s.stage < 2) types = ['confirm'];
    if (isRel() && !s.selfReg) return head('المواعيد', 'Appointments', 'سجّل بنفسك أولًا، ثم احجز فحصك في أي مختبر مرخّص تختاره.', 'Register yourself first, then book your test at any licensed laboratory you choose.') +
      '<section class="panel"><p>' + L('لا يُسجَّل عنك شيء ما لم تسجّل بنفسك وبموافقتك.', 'Nothing about you is recorded until you register yourself, with your own consent.') + '</p><div class="row"><button type="button" class="btn btn-primary" data-a="go" data-v="home">' + icon('user') + L('سجّل بنفسك', 'Register yourself') + '</button></div></section>';
    var form = '<div class="types" role="group" aria-label="' + AL('نوع الموعد', 'Appointment type') + '">' + types.map(function (t) { var a = ATYPES[t]; return '<button type="button" data-a="btype" data-v="' + t + '" aria-pressed="' + (b.t === t) + '">' + icon(a.ic) + '<b>' + T(a.t) + '</b><small>' + T(a.d) + '</small></button>'; }).join('') + '</div>';
    if (b.t) {
      form += '<div class="stack-sm"><span class="t-small" style="font-weight:600">' + L('المكان', 'Where') + '</span><div class="seg" role="group">' + facFor(b.t).map(function (i) { return '<button type="button" data-a="bfac" data-v="' + i + '" aria-pressed="' + (b.f === i) + '">' + T(FAC[i]) + '</button>'; }).join('') + '</div></div>' +
        '<div class="stack-sm"><span class="t-small" style="font-weight:600">' + L('الموعد', 'When') + '</span><div class="slots" role="group">' + SLOTS.map(function (sl, i) { return '<button type="button" data-a="bslot" data-v="' + i + '" aria-pressed="' + (b.s === i) + '">' + L(sl[0], sl[1]) + '<small class="ltr">' + sl[2] + '</small></button>'; }).join('') + '</div></div>' +
        '<p class="t-small cost-note" id="cost-note">' + icon('alert') + (b.f === 3 ? L('يعرض المختبر الذي تختاره التكلفة وتغطية التأمين قبل الحجز.', 'The laboratory you choose shows the cost and insurance coverage before booking.') : L('تظهر التكلفة وتغطية التأمين قبل تأكيد الحجز.', 'Cost and insurance coverage are shown before you confirm.')) + '</p>' +
        '<div class="row"><button type="button" class="btn btn-primary" data-a="bconfirm"' + (b.s == null ? ' disabled' : '') + '>' + icon('check') + (b.f === 3 ? L('تأكيد الحجز (محاكاة)', 'Confirm booking (simulated)') : L('تأكيد الحجز في نظام مواعيد ' + PROV_S[0] + ' (محاكاة)', 'Confirm in the ' + PROV_S[1] + ' appointment system (simulated)')) + '</button></div>';
    }
    return head('المواعيد', 'Appointments', 'احجز الفحوص والاستشارات. يمر الحجز في التشغيل الفعلي عبر نظام مواعيد المنشأة، وهنا هو محاكاة.', 'Book tests and counselling. In production booking goes into the provider’s own appointment system; here it is simulated.') +
      '<section class="panel"><h2>' + icon('calendar') + L('مواعيدي القادمة', 'My upcoming appointments') + '</h2>' + apptList(false) + '</section>' +
      '<section class="panel"><h2>' + icon('plus') + L('حجز موعد جديد', 'Book a new appointment') + '</h2>' + form + '</section>';
  }

  /* ---------- documents ---------- */
  function docHead(titleAr, titleEn) {
    return '<div class="dh"><img src="assets/logo/simat-lockup-horizontal-light.svg" alt="SIMAT · سمات" width="160" height="46" style="height:40px;width:auto"><span class="mono">' + per().code + ' · 2026-10</span></div><h3>' + L(titleAr, titleEn) + '</h3>';
  }
  function vDocs() {
    var s = ps(), c = cond(), out = '';
    if (isRel()) out += '<section class="stack-sm" id="doc-famletter"><h2 class="t-h3">' + L('الدعوة التي وصلتك', 'The invitation you received') + '</h2>' + letter('relin') + '</section>';
    if (hasResult()) {
      out += '<section class="stack-sm"><h2 class="t-h3">' + L('ملخص النتيجة', 'Result summary') + '</h2><div class="doc">' + docHead('ملخص نتيجة الفحص', 'Screening result summary') +
        '<dl class="kv"><dt>' + L('الاسم', 'Name') + '</dt><dd>' + T(per().me) + '</dd><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + T(c.name) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + T(c.trait) + ' · ' + L('حامل', 'carrier') + '</dd><dt>' + L('الدليل السريري', 'Rulebook') + '</dt><dd class="mono">' + c.rulebook + '</dd>' + (isRel() ? '' : '<dt>' + L('المختبر', 'Laboratory') + '</dt><dd>' + T(FAC[0]) + '</dd>') + '</dl>' +
        '<p class="t-small muted">' + L('هذا الملخص لا يحتوي على بيانات جينومية، فقط صفة الحمل.', 'This summary holds no genomic data, only carrier status.') + '</p></div></section>';
      out += '<section class="stack-sm"><h2 class="t-h3">' + L('ملخص جلسة الاستشارة', 'Counselling summary') + '</h2>' + (s.sess.done ? '<div class="doc">' + docHead('ملخص جلسة الاستشارة الوراثية', 'Genetic counselling summary') + summaryStatic() + '</div>' : '<div class="panel"><p class="empty">' + L('يتوفر بعد إنهاء جلسة الاستشارة.', 'Available after you finish the counselling session.') + '</p><div class="row"><button type="button" class="btn btn-sm" data-a="go" data-v="session">' + L('اذهب إلى الجلسة', 'Go to the session') + '</button></div></div>') + '</section>';
    }
    return head('المستندات', 'Documents', 'للاطلاع فقط. لا تُصدَّر الملفات في النموذج التجريبي.', 'View only. Files are not exported in this demo.') + out;
  }
  function summaryStatic() {
    var s = ps(), inf = { ready: ['فهمت، ومستعد للتفكير في قراري', 'Understands and feels ready to think about the decision'], some: ['فهم جزئي، ويرغب في الحديث مع مستشار', 'Partly understands; wants a counsellor'], time: ['يحتاج إلى وقت أكثر', 'Needs more time'] }[s.sess.informed];
    var pt = { carrier: ['حامل', 'carrier'], non: ['غير حامل', 'not a carrier'], unknown: ['غير معروف', 'unknown'] }[s.sess.partner];
    return '<dl class="kv"><dt>' + L('حالة الطرف الآخر', 'Other parent’s status') + '</dt><dd>' + T(pt) + '</dd><dt>' + L('مستوى الفهم (تقييم ذاتي)', 'Understanding (self-reported)') + '</dt><dd>' + T(inf) + '</dd><dt>' + L('القرار', 'Decision') + '</dt><dd>' + L('غير مسجّل · خاص بك', 'Not recorded · yours') + '</dd></dl>';
  }

  /* ---------- privacy ---------- */
  function vPrivacy() {
    var s = ps(), c = s.cons;
    var row = function (k, a, e, sa, se) { return '<div class="c"><span class="tx"><b>' + L(a, e) + '</b><small>' + L(sa, se) + '</small></span><button type="button" class="toggle" role="switch" aria-checked="' + c[k] + '" data-a="cons" data-v="' + k + '" aria-label="' + esc(AL(a, e)) + '"></button></div>'; };
    var vis = [['أنت', 'You', 'نتيجتك، والجلسة، وخياراتك، ومواعيدك', 'Your result, session, choices and appointments'],
      ['مستشارك الوراثي', 'Your genetic counsellor', 'نتيجتك وتقييمك الذاتي للفهم، إن وافقت', 'Your result and self-reported understanding, if you consent'],
      ['طبيبك', 'Your physician', 'صفة الحمل فقط، إن وافقت', 'Carrier status only, if you consent'],
      ['موظفو الاستقبال في المنشأة', 'Provider front-desk staff', 'مواعيدك وأدوار الأسرة فقط، دون الحالة', 'Your appointments and family roles only, not the condition'],
      ['إدارة الجودة في المنشأة', 'The provider’s quality team', 'مؤشرات جودة مُجمَّعة غير معرِّفة فقط', 'Aggregated, de-identified quality indicators only'],
      ['أقاربك', 'Your relatives', 'لا شيء. الدعوة لا تحمل اسمًا ولا نتيجة، ولا تُعدّ إلا بموافقتك المكتوبة، وأنت من يقرّر إرسالها', 'Nothing. An invitation contains no name and no result, is prepared only with your written consent, and you decide whether to send it']];
    var req = function (k, a, e) { return s.reqs[k] ? '<span class="chip ok">' + icon('check') + L('سُجّل الطلب (محاكاة)', 'Request recorded (simulated)') + '</span>' : '<button type="button" class="btn btn-sm btn-danger" data-a="confirm" data-v="' + k + '">' + L(a, e) + '</button>'; };
    var conf = s.confirm ? '<div class="confirm"><b>' + (s.confirm === 'delete' ? L('هل تريد حذف بياناتك؟', 'Delete your data?') : L('هل تريد سحب كل الموافقات؟', 'Withdraw all consents?')) + '</b><p class="t-small">' + L('في التشغيل الفعلي تعالج المنشأة الطلب، بصفتها جهة التحكم بالبيانات، وفق نظام حماية البيانات الشخصية خلال [مدة تُحدد]. هنا لا يحدث شيء.', 'In production the provider, as data controller, handles the request under the PDPL within [period to be set]. Nothing happens here.') + '</p>' +
      '<div class="row"><button type="button" class="btn btn-sm btn-danger" data-a="doconfirm">' + L('نعم، تابع', 'Yes, continue') + '</button><button type="button" class="btn btn-sm" data-a="noconfirm">' + L('تراجع', 'Cancel') + '</button></div></div>' : '';
    return head('الخصوصية والموافقات', 'Privacy & consent', 'أنت تتحكم في من يرى ماذا. نحفظ صفة الحمل فقط، والمنصة مصمّمة لاستضافة البيانات داخل المملكة.', 'You control who sees what. We store carrier status only, and the platform is designed to host data inside Saudi Arabia.') +
      '<section class="panel" id="priv-roles"><h2>' + icon('shield') + L('من المسؤول عن بياناتك', 'Who is responsible for your data') + '</h2><ul class="bp">' +
      '<li>' + L('<b>' + T(PROV) + '</b> هي جهة التحكم بالبيانات: تُجري فحوصك وتملك ملفك.', '<b>' + T(PROV) + '</b> is the data controller: it runs your tests and holds your file.') + '</li>' +
      '<li>' + L('ستكون سمات (تشغّلها Diploidy) جهة معالجة تعمل لحساب المنشأة بموجب اتفاقية معالجة بيانات، ومصمّمة لاستضافة البيانات داخل المملكة.', 'SIMAT (operated by Diploidy) will be a data processor working for the provider under a data-processing agreement, designed to host data inside Saudi Arabia.') + '</li>' +
      '<li>' + L('البيانات الصحية والوراثية بيانات حساسة وفق نظام حماية البيانات الشخصية، فلا تُعالج إلا بموافقة صريحة مسجّلة يمكنك سحبها.', 'Health and genetic data are sensitive data under the Personal Data Protection Law, so they are processed only with explicit, recorded consent that you can withdraw.') + '</li>' +
      '<li>' + L('لا يُفصح عن شيء يخصك لأسرتك إلا بموافقتك المكتوبة.', 'Nothing about you is disclosed to your family without your written consent.') + '</li>' +
      '<li>' + L('لا تُباع بياناتك، ولا تُستخدم في التسويق، والدعوة لا تحمل أي عرض تجاري.', 'Your data is never sold or used for marketing, and the invitation carries no commercial offer.') + '</li></ul></section>' +
      '<section class="panel"><h2>' + icon('sliders') + L('موافقاتك', 'Your consents') + '</h2><div class="cons">' +
      row('share', 'مشاركة صفة الحمل مع طبيبي', 'Share my carrier status with my physician', 'تساعد طبيبك عند أي حمل قادم', 'Helps your doctor in any future pregnancy') +
      row('stats', 'إدراجي في مؤشرات الجودة غير المعرِّفة لدى المنشأة', 'Include me in the provider’s de-identified quality indicators', 'أرقام مُجمَّعة، لا يظهر فيها اسمك أو أي معرّف', 'Aggregated numbers; your name and identifiers never appear') +
      row('family', 'إبلاغ الأسرة (موافقة مكتوبة)', 'Family notification (written consent)', c.family ? 'الدعوات وروابط الأسرة الخاصة مفعّلة. إيقافها يسحب الموافقة ويوقف الروابط.' : 'غير مفعّلة. لا تُعدّ أي رسالة للأسرة دون موافقتك.', c.family ? 'Invitations and private links are active. Switching off withdraws consent and stops the links.' : 'Off. No invitation is prepared without your consent.') +
      row('remind', 'تذكيرات المواعيد', 'Appointment reminders', 'عبر الإشعارات والرسائل النصية (محاكاة)', 'Via notifications and SMS (simulated)') +
      row('contact', 'السماح للمستشار بالتواصل معي', 'Let a counsellor contact me', 'للمتابعة بعد الجلسة', 'For follow-up after the session') + '</div></section>' +
      '<section class="panel"><h2>' + icon('eye') + L('من يرى ماذا', 'Who sees what') + '</h2><div class="table-wrap"><table class="vis"><thead><tr><th>' + L('الطرف', 'Who') + '</th><th>' + L('ما يراه', 'What they see') + '</th></tr></thead><tbody>' +
      vis.map(function (v) { return '<tr><td><b>' + L(v[0], v[1]) + '</b></td><td>' + L(v[2], v[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<ul class="bp"><li>' + L('نحفظ النتائج فقط («حامل / غير حامل / غير معروف»)، ولا نحفظ بيانات جينومية خام.', 'We store results only (“carrier / not a carrier / unknown”), never raw genomic data.') + '</li><li>' + L('صُمّمت المنصة لاستضافة البيانات داخل المملكة وفق نظام حماية البيانات الشخصية.', 'The platform is designed to host data inside Saudi Arabia under the Personal Data Protection Law.') + '</li></ul></section>' +
      '<section class="panel danger"><h2>' + icon('trash') + L('بياناتك', 'Your data') + '</h2><div class="row">' + req('withdraw', 'سحب كل الموافقات', 'Withdraw all consents') + req('delete', 'حذف بياناتي', 'Delete my data') + '</div>' + conf + '</section>';
  }
  function vMore() {
    return head('المزيد', 'More', '', '') + '<section class="panel more-menu">' + [['appts', 'calendar', 'المواعيد', 'Appointments'], ['docs', 'book', 'المستندات', 'Documents'], ['privacy', 'privacy', 'الخصوصية والموافقات', 'Privacy & consent']].map(function (n) {
      return '<button type="button" class="btn" style="justify-content:flex-start" data-a="go" data-v="' + n[0] + '">' + icon(n[1]) + L(n[2], n[3]) + '</button>'; }).join('') +
      '<a class="btn" style="justify-content:flex-start" href="index.html">' + icon('home') + L('العودة إلى الموقع', 'Back to the website') + '</a><button type="button" class="btn" style="justify-content:flex-start" data-a="signout">' + icon('logout') + L('تسجيل الخروج', 'Sign out') + '</button></section>';
  }

  /* ---------- counsellor sheet ---------- */
  function sheet() {
    if (!st.sheet) return '';
    var s = ps(), tab = st.sheetTab, body;
    if (!s.chat) s.chat = [['them', 'مرحبًا، أنا سلمى، مستشارة وراثية. كيف أساعدك اليوم؟', 'Hello, I am Salma, a genetic counsellor. How can I help today?']];
    if (tab === 'chat') body = '<div class="chat">' + s.chat.map(function (m) { return '<div class="msg ' + m[0] + '">' + (m[0] === 'me' ? esc(m[1]) : L(m[1], m[2])) + '</div>'; }).join('') + '</div>' +
      '<form class="chat-in" data-a="chatform"><label class="sr-only" for="chatin">' + L('الرسالة', 'Message') + '</label><input id="chatin" autocomplete="off" value="' + esc(s.chatDraft) + '" data-ph-ar="اكتب سؤالك…" data-ph-en="Type your question…"><button type="submit" class="btn btn-sm btn-primary">' + icon('send') + '</button></form>' +
      '<p class="t-cap">' + L('محادثة محاكاة. الردود مكتوبة مسبقًا للعرض.', 'Simulated chat. Replies are scripted for the demo.') + '</p>';
    else if (tab === 'call') body = '<div class="stack-sm"><p>' + L('اتصل بخط رعاية المرضى في ' + PROV_S[0] + ':', 'Call the ' + PROV_S[1] + ' patient-care line:') + '</p><p class="t-h3 ltr">[' + L('رقم الخط', 'line number') + ']</p><p class="t-cap">' + L('الرقم يُحدد عند التشغيل الفعلي. أوقات العمل: [تُحدد].', 'The number is set at launch. Hours: [to be set].') + '</p></div>';
    else body = '<div class="stack-sm"><p>' + L('موعد مرئي مع مستشار عبر عيادة الاستشارة عن بُعد في ' + PROV_S[0] + '.', 'A video appointment with a counsellor through the ' + PROV_S[1] + ' tele-clinic.') + '</p><div class="row"><button type="button" class="btn btn-primary" data-a="video">' + icon('video') + L('اطلب موعدًا مرئيًا (محاكاة)', 'Request a video slot (simulated)') + '</button></div></div>';
    var tb = function (k, ic, a, e) { return '<button type="button" role="tab" aria-selected="' + (tab === k) + '" data-a="stab" data-v="' + k + '">' + icon(ic) + L(a, e) + '</button>'; };
    return '<div class="scrim" data-a="closebg"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="sh"><h2 id="sh-t">' + L('تحدّث مع مستشار وراثي', 'Talk to a genetic counsellor') + '</h2><button type="button" data-a="close" data-aria-ar="إغلاق" data-aria-en="Close" aria-label="' + AL('إغلاق', 'Close') + '">' + icon('x') + '</button></div>' +
      '<div class="tabs" role="tablist">' + tb('chat', 'chat', 'محادثة', 'Chat') + tb('call', 'phone', 'اتصال', 'Call') + tb('video', 'video', 'مرئي', 'Video') + '</div><div class="sb">' + body + '</div></div></div>';
  }

  /* ---------------- render ---------------- */
  var VIEWS = { home: vHome, result: vResult, session: vSession, family: vFamily, appts: vAppts, docs: vDocs, privacy: vPrivacy, more: vMore };
  var app = document.getElementById('app'), focusSel = null;
  function render() {
    var html = topbar() + demoStrip();
    if (!st.signed) html += signin();
    else html += '<div class="p-shell">' + sideNav() + '<main id="main" class="p-main" tabindex="-1">' + (VIEWS[st.view] || vHome)() + '</main></div>' + tabbar() + sheet();
    app.innerHTML = html;
    var lang = S.lang();
    app.querySelectorAll('[data-ph-ar]').forEach(function (el) { el.setAttribute('placeholder', el.getAttribute('data-ph-' + lang)); });
    app.querySelectorAll('[data-aria-ar]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-aria-' + lang)); });
    var fw = app.querySelector('.ftree-wrap'), fm = fw && fw.querySelector('.fme');
    if (fm && fw.scrollWidth > fw.clientWidth + 4) { var a = fm.getBoundingClientRect(), b = fw.getBoundingClientRect(); fw.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2); }
    if (focusSel) { var f = app.querySelector(focusSel); if (f) f.focus({ preventScroll: true }); focusSel = null; }
  }
  function go(v) {
    st.view = v;
    if (v === 'result' && hasResult()) ps().resultSeen = true;
    try { history.replaceState(null, '', '#' + v); } catch (e) {}
    render(); window.scrollTo({ top: 0, behavior: 'instant' }); focusSel = null;
  }

  /* ---------------- events ---------------- */
  function bookType(t) { var s = ps(); s.book = { t: t, f: t === 'counsel' || t === 'couple' ? 2 : 0, s: null }; go('appts'); }
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el || !app.contains(el)) return;
    var a = el.getAttribute('data-a'), v = el.getAttribute('data-v'), s = st.signed ? ps() : null;
    if (a === 'closebg') { if (e.target === el) { st.sheet = null; render(); } return; }
    if (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' || el.tagName === 'FORM' || el.tagName === 'INPUT') return;
    switch (a) {
      case 'go': go(v); break;
      case 'pickp': st.persona = v; render(); break;
      case 'nafath': st.nafath = 1; render(); break;
      case 'nafathback': st.nafath = 0; render(); break;
      case 'otpalt': st.nafath = 2; render(); break;
      case 'approve': st.signed = true; st.nafath = 0; st.view = 'home'; S.toast(L('تم الدخول (محاكاة)', 'Signed in (simulated)')); render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
      case 'signout': st.signed = false; st.sheet = null; render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
      case 'reset': reset(); S.toast(L('أُعيد ضبط النموذج', 'Demo reset'), 'refresh'); render(); window.scrollTo({ top: 0, behavior: 'instant' }); break;
      case 'ask': st.sheet = true; st.sheetTab = 'chat'; render(); focusSel = null; var c = app.querySelector('.sheet .sh button'); if (c) c.focus(); break;
      case 'close': st.sheet = null; render(); break;
      case 'stab': st.sheetTab = v; render(); break;
      case 'video': try { localStorage.setItem('simat-tele-req', JSON.stringify({ at: Date.now(), ar: 'مستفيد من البوابة (' + ({ single: 'يوسف', couple: 'يوسف وريم', newborn: 'هند وفيصل', relative: 'عبدالله' }[st.persona] || '') + ')', en: 'Portal user (' + ({ single: 'Yousef', couple: 'Yousef and Reem', newborn: 'Hind and Faisal', relative: 'Abdullah' }[st.persona] || '') + ')' })); } catch (e) {} S.toast(L('سُجّل طلب الموعد المرئي، ويظهر في طابور عيادة الاستشارة عن بُعد (محاكاة)', 'Video slot requested; it appears in the tele-clinic queue (simulated)')); break;
      case 'step': s.sess.step = +v; render(); var p = app.querySelector('.stepper .cur'); if (p) p.focus({ preventScroll: true }); app.querySelector('.panel').scrollIntoView({ block: 'start' }); break;
      case 'partner': s.sess.partner = v; render(); break;
      case 'q': s.sess.q = s.sess.q === v ? null : v; render(); break;
      case 'informed': s.sess.informed = v; render(); break;
      case 'finish': s.sess.done = true; S.toast(L('سُجّل مستوى فهمك. قرارك لا يُسجَّل.', 'Your understanding was recorded. Your decision is not.')); go('home'); break;
      case 'bookt': bookType(v); break;
      case 'sel': s.sel = v; render(); var rc = document.getElementById('rel-' + v); if (rc) rc.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'method': var parts = v.split(':'); s.choices[parts[0]] = parts[1]; s.sel = parts[0]; render();
        if (parts[1] !== 'none') S.toast(parts[1] === 'general' ? L('الدعوة جاهزة · بلا اسمك ولا الحالة', 'Invitation ready · names neither you nor the condition') : L('أُعدّت مسودة رسالتك', 'Your draft is ready'), 'check'); break;
      case 'copy': var t = app.querySelector('#dr-' + v + '-' + S.lang()); if (t) { var txt = t.value + '\n' + linkUrl(v); var done = function () { s.shared[v] = true; render(); S.toast(L('نُسخت الرسالة', 'Message copied'), 'copy'); };
        try { navigator.clipboard.writeText(txt).then(done, done); } catch (er) { done(); } } break;
      case 'copylink': var lk = linkUrl(v), dl = function () { s.shared[v] = true; render(); S.toast(L('نُسخ الرابط الخاص', 'Private link copied'), 'copy'); };
        try { navigator.clipboard.writeText(lk).then(dl, dl); } catch (er) { dl(); } break;
      case 'wa': if (v) { s.shared[v] = true; render(); } S.toast(L('محاكاة: في التشغيل الفعلي يفتح واتساب بالرسالة والرابط، وأنت من يضغط إرسال', 'Simulated: in production WhatsApp opens with the letter and link, and you press send'), 'send'); break;
      case 'sms': s.shared[v] = true; render(); S.toast(L('محاكاة: يفتح تطبيق الرسائل بالرسالة والرابط، وأنت من يضغط إرسال', 'Simulated: your messages app opens with the letter and link, and you press send'), 'message'); break;
      case 'print': s.shared[v] = true; render(); S.toast(L('محاكاة: تُنزَّل الرسالة ملف PDF لتطبعها أو تسلّمها بيدك', 'Simulated: the letter downloads as a PDF to print or hand over'), 'download'); break;
      case 'simatsend': var pin = app.querySelector('#ph-' + v); if (pin && !/^\s*0?5\d[\d\s]{6,}$/.test(pin.value)) { S.toast(L('أدخل رقم جوال سعوديًا يبدأ بـ 05', 'Enter a Saudi mobile number starting 05'), 'alert'); if (pin) pin.focus(); break; }
        s.shared[v] = true; render(); S.toast(L('محاكاة: ترسل سمات الدعوة إلى هذا الرقم، ويُستخدم الرقم للإرسال فقط. لا يُرسل شيء في هذا النموذج.', 'Simulated: SIMAT sends the invitation to this number, which is used for sending only. Nothing is sent in this demo.'), 'send'); break;
      case 'regcount': s.regShown = true; render(); break;
      case 'famconsent': s.cons.family = true; S.toast(L('سُجّلت موافقتك المكتوبة (محاكاة) · أُعدّت الدعوات', 'Written consent recorded (simulated) · invitations prepared'), 'check'); render(); break;
      case 'selfreg': s.selfReg = true; S.toast(L('وافقت بنفسك (محاكاة) · ملفك خاص بك', 'You consented yourself (simulated) · your file is your own'), 'check'); render(); break;
      case 'toast': S.toast(L('محاكاة: تُدخل رقمها فترسل لها سمات الدعوة. لا يُرسل شيء في هذا النموذج.', 'Simulated: you enter her number and SIMAT sends her the invitation. Nothing is sent in this demo.'), 'letter'); break;
      case 'btype': s.book.t = v; s.book.s = null; s.book.f = v === 'counsel' || v === 'couple' ? 2 : 0; render(); break;
      case 'bfac': s.book.f = +v; render(); break;
      case 'bslot': s.book.s = +v; render(); break;
      case 'bconfirm': if (s.book.s == null) return; s.appts.push({ t: s.book.t, f: s.book.f, s: s.book.s, rem: true });
        if (s.book.t === 'confirm' && s.stage === 0) s.stage = 1;
        var bf = s.book.f; s.book = { t: null, f: 0, s: null }; S.toast(bf === 3 ? L('تم الحجز (محاكاة)', 'Booked (simulated)') : L('تم الحجز في نظام مواعيد ' + PROV_S[0] + ' (محاكاة)', 'Booked in the ' + PROV_S[1] + ' appointment system (simulated)'), 'calendar'); render(); break;
      case 'rem': s.appts[+v].rem = !s.appts[+v].rem; render(); break;
      case 'cancel': s.appts.splice(+v, 1); S.toast(L('أُلغي الموعد', 'Appointment cancelled'), 'x'); render(); break;
      case 'advance': if (s.stage === 1) { s.stage = 2; S.toast(L('بعد 18 يومًا: نتيجتك جاهزة، وهي لك وحدك', '18 days later: your result is ready, and it is yours alone'), 'report'); go('result'); } break;
      case 'cons': if (v === 'family' && !s.cons.family) { go('family'); break; }
        s.cons[v] = !s.cons[v]; if (v === 'family') S.toast(L('سُحبت موافقتك على إبلاغ الأسرة · توقفت روابط الأسرة الخاصة (محاكاة)', 'Family-notification consent withdrawn · private links stopped (simulated)'), 'check'); render(); break;
      case 'confirm': s.confirm = v; render(); break;
      case 'noconfirm': s.confirm = null; render(); break;
      case 'doconfirm': s.reqs[s.confirm] = true; if (s.confirm === 'withdraw') Object.keys(s.cons).forEach(function (k) { s.cons[k] = false; }); s.confirm = null; S.toast(L('سُجّل الطلب (محاكاة)', 'Request recorded (simulated)')); render(); break;
    }
  });
  app.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g.node')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sheet) { st.sheet = null; render(); } });
  app.addEventListener('change', function (e) {
    if (e.target.matches('select[data-a="persona"]')) { st.persona = e.target.value; if (st.signed) { st.view = 'home'; } render(); S.toast(L('تغيّرت الشخصية', 'Persona changed'), 'users'); }
  });
  app.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('textarea[data-a="draft"]')) { var p = t.getAttribute('data-v').split(':'), s = ps(); var d = (s.drafts[p[0]] || defaultDraft(p[0])).slice(); d[+p[1]] = t.value; s.drafts[p[0]] = d; }
    if (t.id === 'chatin') ps().chatDraft = t.value;
  });
  var REPLIES = [['شكرًا لسؤالك. سأراجع نتيجتك وأعود إليك خلال دقائق.', 'Thank you for your question. I will look at your result and get back to you in a few minutes.'], ['سؤال مهم. يمكننا مناقشته بالتفصيل في موعد مرئي إن أحببت.', 'Good question. We can go through it in detail in a video appointment if you like.']];
  app.addEventListener('submit', function (e) {
    if (!e.target.matches('form[data-a="chatform"]')) return;
    e.preventDefault(); var s = ps(), v = (s.chatDraft || '').trim(); if (!v) return;
    s.chat.push(['me', v]); s.chatDraft = ''; var r = REPLIES[(s.chat.length / 2 | 0) % 2]; s.chat.push(['them', r[0], r[1]]);
    render(); var i = app.querySelector('#chatin'); if (i) i.focus(); var sb = app.querySelector('.sheet .sb'); if (sb) sb.scrollTop = sb.scrollHeight;
  });
  document.addEventListener('simat:lang', function () { if (app.childNodes.length) render(); });

  var h = (location.hash || '').replace('#', '');
  if (VIEWS[h]) st.view = h;
  window.__portal = { st: function () { return st; }, render: render, nafathSignin: NAFATH_SIGNIN };
  render();
})();
