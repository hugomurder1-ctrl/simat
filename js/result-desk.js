/* SIMAT Result desk: the contracted provider's staff take one genetic result from the laboratory system to a
   awareness message the patient passes on himself (B2B spec §4). Roles only: the provider never requests, stores or
   uses a relative's name or contact details, and never messages a relative. Which roles are concerned comes from
   the generic engine (js/kinship.js) and the condition records (js/conditions-data.js).
   Ids prefixed "rd-", storage keys prefixed "simat-rd-", global window.SIMAT_RD (used by the guided tour).
   Every case is fictional and every outside connection is simulated. */
(function () {
  'use strict';
  var S = window.SIMAT, L = S.L, K = window.SIMAT_KINSHIP, CONDS = window.SIMAT_CONDITIONS || [];
  Object.assign(window.SIMAT_ICONS, {
    printer: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    stop: '<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8"/>'
  });
  var ic = S.icon;
  var KEY_TYPE = 'simat-rd-type', KEY_STAFF = 'simat-rd-staff', KEY_PENDING = 'simat-rd-pending';
  function lang() { return S.lang(); }
  function T(ar, en) { return lang() === 'ar' ? ar : en; }
  function LL(o) { return L(o.ar, o.en); }
  function rec(id) { return CONDS.filter(function (c) { return c.id === id; })[0]; }
  var ILLUS = '<span class="illus">' + L('بيانات توضيحية', 'Illustrative data') + '</span>';
  var SIM = '<span class="simt">' + L('محاكاة', 'Simulated') + '</span>';

  /* provider types: same fictional names as the provider console */
  var TYPES = {
    hospital: { ar: 'مستشفى', en: 'Hospital', nameAr: 'مستشفى المثال التخصصي', nameEn: 'Mithal Specialist Hospital', sysAr: 'نظام معلومات المستشفى والمختبر', sysEn: 'hospital and laboratory information system (HIS/LIS)' },
    group: { ar: 'مجموعة مستشفيات', en: 'Hospital group', nameAr: 'مجموعة المثال الطبية', nameEn: 'Mithal Medical Group', sysAr: 'أنظمة معلومات المستشفيات والمختبرات', sysEn: 'hospital and laboratory information systems (HIS/LIS)' },
    lab: { ar: 'مختبر طبي', en: 'Medical laboratory', nameAr: 'مختبرات المثال الطبية', nameEn: 'Mithal Medical Laboratories', sysAr: 'نظام معلومات المختبر', sysEn: 'laboratory information system (LIS)' },
    cluster: { ar: 'تجمع صحي', en: 'Health cluster', nameAr: 'تجمع المثال الصحي', nameEn: 'Mithal Health Cluster', sysAr: 'أنظمة معلومات المنشآت والمختبرات', sysEn: 'facility and laboratory information systems (HIS/LIS)' }
  };
  var STAFF = { results: ['كادر النتائج والاستشارة', 'Results and counselling staff'], front: ['موظف الاستقبال', 'Front desk'] };

  /* simulated results from the provider's laboratory system: the three condition records × carrier / affected */
  var RESULTS = [
    { id: 'LAB-0611', cond: 'beta-thalassaemia', status: 'carrier', sex: 'M', test: 'premarital' },
    { id: 'LAB-0614', cond: 'beta-thalassaemia', status: 'affected', sex: 'F', test: 'diag' },
    { id: 'LAB-0620', cond: 'sickle-cell-disease', status: 'carrier', sex: 'F', test: 'premarital' },
    { id: 'LAB-0623', cond: 'sickle-cell-disease', status: 'affected', sex: 'M', test: 'diag' },
    { id: 'LAB-0631', cond: 'cystic-fibrosis', status: 'carrier', sex: 'F', test: 'diag' },
    { id: 'LAB-0635', cond: 'cystic-fibrosis', status: 'affected', sex: 'M', test: 'newborn' }
  ];
  var TESTS = { premarital: ['فحص ما قبل الزواج لدى المنشأة', 'Premarital screening at the provider'], diag: ['فحص حمل صفة أو فحص تشخيصي', 'Carrier or diagnostic test'], newborn: ['تشخيص مؤكَّد بعد فحص المولود (فحص العرق واختبار CFTR)', 'Diagnosis confirmed after newborn screening (sweat test and CFTR testing)'] };
  var SEX = { M: ['ذكر', 'Male'], F: ['أنثى', 'Female'] };
  var STATUS = { carrier: ['حامل للصفة', 'Carrier'], affected: ['مصاب', 'Affected'] };
  var STEPS = [['النتيجة', 'Result', 'report'], ['موافقة المريض', 'Patient consent', 'shield'], ['الأسرة بالأدوار', 'Family, by role', 'family'], ['الأدوار المعنية', 'Roles concerned', 'users'], ['رسالة التوعية', 'Awareness message', 'message'], ['التأكيد', 'Confirmation', 'check']];
  /* the cousins rule (spec §8), worded as in the provider console */
  var COUSINS = ['أبناء العمومة والخؤولة (الدرجة الثالثة)', 'First cousins (third degree)'];
  var COUSIN_WHEN = ['فقط بعد أن يتبيّن أن والدهم أو والدتهم (عمّ المريض أو عمّته أو خاله أو خالته) يحمل الصفة', 'only after their own parent (the patient’s aunt or uncle) is found to carry the trait'];
  /* engine action → what the desk does for that role */
  var ACT = {
    request_contact: ['رسالة توعية لهذا الدور', 'Awareness message for this role', 'y', 'message'],
    guardian_route: ['عبر وليّ الأمر والطبيب', 'Through the guardian and doctor', 'y', 'message'],
    premarital_screening: ['يُفحص في طلب الفحص قبل الزواج نفسه · لا رسالة', 'Tested in the same premarital screening request · no message', 'p', 'ring'],
    clinical_review: ['مراجعة سريرية أولًا · لا رسالة قبلها', 'Clinical review first · no message before it', 'p', 'stethoscope'],
    after_positive: ['خطوة لاحقة', 'Next step', 'n', 'clock'],
    below_cutoff: ['خطوة لاحقة', 'Next step', 'n', 'clock']
  };
  var LETTER_ACTIONS = ['request_contact', 'guardian_route'];
  /* descendants of a role exist only if that role exists */
  var LINE = ['brother', 'sister', 'son', 'daughter', 'p_uncle', 'p_aunt', 'm_uncle', 'm_aunt'];
  var ASK_MINOR = ['brother', 'sister', 'son', 'daughter', 'p_half_brother', 'p_half_sister', 'm_half_brother', 'm_half_sister', 'nephew_b', 'niece_b', 'nephew_s', 'niece_s', 'grandson_s', 'granddaughter_s', 'grandson_d', 'granddaughter_d'];

  function load(k, ok, d) { try { var v = localStorage.getItem(k); return ok(v) ? v : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pending() { try { return JSON.parse(localStorage.getItem(KEY_PENDING) || '[]'); } catch (e) { return []; } }
  function setPending(id, on) { var p = pending().filter(function (x) { return x !== id; }); if (on) p.push(id); save(KEY_PENDING, JSON.stringify(p)); }

  var state = { step: 0, type: load(KEY_TYPE, function (v) { return !!TYPES[v]; }, 'hospital'), staff: load(KEY_STAFF, function (v) { return !!STAFF[v]; }, 'results'),
    res: 'LAB-0611', consent: null, ended: null, exists: {}, minors: {}, parents_related: false, partner_related: false, known: {}, letterRole: null, given: { print: false, portal: false }, from: null };

  function R() { return RESULTS.filter(function (r) { return r.id === state.res; })[0]; }
  function C() { return rec(R().cond); }
  function front() { return state.staff === 'front'; }
  function TY() { return TYPES[state.type]; }
  function condName(c) { return front() ? L('حالة بالرمز ' + c.code, 'Condition code ' + c.code) : LL(c.names); }

  /* roles asked about in the family intake: what the engine concerns in the first round when every relative exists */
  function candidates() {
    var r = R(), g = split(K.atRisk(C(), { sex: r.sex, status: r.status }, {}));
    return g.letter.concat(g.prem, g.review);
  }
  function resetFamily() {
    state.exists = {}; candidates().forEach(function (r) { state.exists[r.role] = true; });
    state.minors = {}; state.parents_related = false; state.partner_related = false; state.known = {}; state.letterRole = null; state.given = { print: false, portal: false };
  }
  var DEF = {}; K.ROLES.forEach(function (r) { DEF[r.id] = r; });
  function roleExists(id) {
    if (state.exists[id] === false) return false;
    var d = DEF[id]; if (!d) return true;
    return [d.f, d.m].every(function (p) { return !p || LINE.indexOf(p) < 0 || roleExists(p); });
  }
  function result() {
    var r = R(), ex = {};
    K.ROLES.forEach(function (x) { ex[x.id] = roleExists(x.id); });
    return K.atRisk(C(), { sex: r.sex, status: r.status }, { exists: ex, minors: state.minors, parents_related: state.parents_related,
      partner_related: state.partner_related, has_partner: state.exists.partner !== false, known: state.known });
  }
  /* site rule (spec §8): the first round is every first- and second-degree relative whose prior chance is at or above the
     record's cut-off; third-degree and beyond (first cousins) and roles below the cut-off are the next step.
     Generic over every inheritance mode: it reads only the engine's degree, prior_risk, certainty and action fields.
     The engine's tier stays an ordering hint inside the first round. */
  function inFirst(r, cutoff) {
    if (r.degree == null) return LETTER_ACTIONS.indexOf(r.action) > -1; /* the partner: as the engine says */
    if (r.degree > 2) return false;
    if (LETTER_ACTIONS.indexOf(r.action) < 0 && r.action !== 'after_positive') return false;
    return r.certainty === 'obligate' || (r.prior_risk != null && r.prior_risk >= cutoff - 1e-9);
  }
  function split(res) {
    var o = { letter: [], prem: [], review: [], next: [], out: [] };
    res.rows.forEach(function (r) {
      if (inFirst(r, res.cutoff)) o.letter.push(r);
      else if (r.action === 'premarital_screening') o.prem.push(r);
      else if (r.action === 'clinical_review') o.review.push(r);
      else if (r.action === 'after_positive' || r.action === 'below_cutoff' || LETTER_ACTIONS.indexOf(r.action) > -1) o.next.push(r);
      else o.out.push(r);
    });
    o.close = o.letter.filter(function (r) { return r.tier === 1; });
    o.second = o.letter.filter(function (r) { return r.tier !== 1; });
    o.letter = o.close.concat(o.second);
    return o;
  }
  function linkCode(role) {
    var s = state.res + ':' + role, h = 7;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '';
    for (var k = 0; k < 4; k++) { c += a[h % a.length]; h = Math.floor(h / a.length); }
    return 'FL-' + c + '-' + ('0' + (h % 90 + 10)).slice(-2);
  }

  /* ---------- the awareness message: the provider console's #pc-letter wording, one letter for the whole site ---------- */
  var LETTER = {
    'beta-thalassaemia': { ar: 'الثلاسيميا بيتا اضطراب وراثي شائع في الدم. كثير من الناس يحملون صفتها دون أن تظهر عليهم أي أعراض.', en: 'β-thalassaemia is a common inherited blood condition. Many people carry its trait without any symptoms.' },
    'sickle-cell-disease': { ar: 'فقر الدم المنجلي اضطراب وراثي شائع في الدم. كثير من الناس يحملون صفته دون أن تظهر عليهم أي أعراض.', en: 'Sickle cell disease is a common inherited blood condition. Many people carry its trait without any symptoms.' },
    /* wording pending clinical review; Saudi sources in data/conditions/cystic-fibrosis.json */
    'cystic-fibrosis': { ar: 'التليف الكيسي حالة وراثية متنحية في جين CFTR تصيب الرئتين والجهاز الهضمي. كثير من الناس يحملون صفتها دون أي أعراض، ولا يشملها الفحص قبل الزواج.', en: 'Cystic fibrosis is a recessive inherited condition of the CFTR gene that affects the lungs and digestive system. Many people carry its trait without any symptoms, and it is not part of premarital screening.' }
  };
  var TESTLINE = {
    hb: { ar: '<p>الفحص تحليل دم (رحلان كهربائي للهيموغلوبين) متاح في أي مختبر طبي مرخّص تختاره، والقرار في إجرائه لك وحدك.</p>', en: '<p>The test is a blood test (haemoglobin electrophoresis) available at any licensed medical laboratory you choose. Whether to have it is your decision alone.</p>' },
    cftr: { ar: '<p>الفحص المقترح اختبار موجّه لمتغيّر جين CFTR المعروف في العائلة، يطلبه الطبيب في أي مختبر مرخّص يجري اختبارات CFTR، والقرار في إجرائه لك وحدك. وإن تبيّن أنك حامل للصفة فشريكك يحتاج تحليلًا كاملًا للجين.</p>', en: '<p>The suggested test is a targeted test for the CFTR variant known in the family, ordered by a doctor at any licensed laboratory that performs CFTR testing. Whether to have it is your decision alone. If you turn out to be a carrier, your partner needs full CFTR sequencing.</p>' }
  };
  function letter(c, link, guardian) {
    var t = TY(), x = LETTER[c.id] || LETTER['beta-thalassaemia'], tl = c.id === 'cystic-fibrosis' ? TESTLINE.cftr : TESTLINE.hb;
    var sms = '<div class="letter" dir="rtl" lang="ar"><div class="lh"><span class="org">الخطوة 1 · رسالة نصية من سمات</span></div><p>سمات: رسالة توعية صحية. فحص بسيط يبيّن إن كنت تحمل صفة وراثية شائعة في المملكة. هذه الرسالة لا تذكر اسم أحد ولا أي حالة أو نتيجة. إن رغبت افتح رابطك الخاص ووافق بنفسك: <span class="pc-link">[' + link + ']</span>. وإن لم ترغب فتجاهلها، ولن يُسجَّل عنك شيء.</p></div>' +
      '<div class="letter" dir="ltr" lang="en"><div class="lh"><span class="org">Step 1 · text message from SIMAT</span></div><p>SIMAT: a health awareness message. A simple test can show whether you carry a common inherited trait. This message names no one and states no condition or result. If you wish, open your private link and give your own consent: <span class="pc-link">[' + link + ']</span>. If not, ignore it and nothing about you is recorded.</p></div>';
    return '<div class="letters" id="rd-letter-preview">' + sms + '<div class="letter" dir="rtl" lang="ar"><div class="lh"><span class="org">الخطوة 2 · صفحة الرابط الخاص، تُفتح بعد موافقة القريب · ' + t.nameAr + '</span><span>رقم الرابط: <span class="pc-link">' + link + '</span></span></div>' +
      (guardian ? '<p class="rd-guard">لعناية وليّ الأمر</p>' : '') +
      '<p><b>السلام عليكم ورحمة الله،</b></p>' +
      '<p>فتحت هذه الصفحة بعد أن قبلت رسالة التوعية ووافقت بنفسك. وصلتك الرسالة لأن أحد أفراد أسرتك وافق على إرسالها بعد استشارة وراثية. لا تذكر هذه الصفحة اسم أي شخص ولا نتيجة أي فحص.</p>' +
      '<p>' + x.ar + ' ومعرفة ما إذا كنت تحمل الصفة تساعدك على اتخاذ قرارات مستنيرة بشأن صحتك وأسرتك.</p>' + tl.ar +
      '<p>هذه المعلومات لا تعني أنك مصاب بأي مرض.</p>' +
      '<p class="ft">الرابط الخاص: <span class="pc-link">[' + link + ']</span> · للاستفسار: خط رعاية المرضى لدى المنشأة [الرقم]</p></div>' +
      '<div class="letter" dir="ltr" lang="en"><div class="lh"><span class="org">Step 2 · private link page, opens after the relative consents · ' + t.nameEn + '</span><span>Link no. <span class="pc-link">' + link + '</span></span></div>' +
      (guardian ? '<p class="rd-guard">For the attention of the guardian</p>' : '') +
      '<p><b>Dear reader,</b></p>' +
      '<p>You opened this page after accepting the awareness message and giving your own consent. The message reached you because a member of your family agreed to it being sent after a genetic counselling session. This page names no one and states no test result.</p>' +
      '<p>' + x.en + ' Knowing whether you carry the trait helps you make informed decisions about your health and your family.</p>' + tl.en +
      '<p>This information does not mean you have any condition.</p>' +
      '<p class="ft">Private link: <span class="pc-link">[' + link + ']</span> · Questions: the provider’s patient-care line [number]</p></div></div>';
  }

  /* ---------- pieces ---------- */
  function head(ar, en, subAr, subEn, extra) { return '<div class="cx-head"><div><h1>' + L(ar, en) + '</h1><p>' + L(subAr, subEn) + '</p></div>' + (extra || '') + '</div>'; }
  function panel(ar, en, body, o) {
    o = o || {};
    return '<section class="panel ' + (o.cls || 'span-12') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="panel-h"><div><h2>' + L(ar, en) + '</h2>' + (o.subAr ? '<div class="sub">' + L(o.subAr, o.subEn) + '</div>' : '') + '</div><div class="row" style="gap:8px">' + (o.right || '') + ILLUS + '</div></div>' + body + '</section>';
  }
  function note(icon, ar, en, cls, id) { return '<div class="note-box ' + (cls || '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + ic(icon) + '<div>' + L(ar, en) + '</div></div>'; }
  function radio(name, val, cur, title, sub) { return '<label class="opt"><input type="radio" name="' + name + '" value="' + val + '"' + (String(val) === String(cur) ? ' checked' : '') + '><span><span class="ot">' + title + '</span>' + (sub ? '<span class="os">' + sub + '</span>' : '') + '</span></label>'; }
  function check(name, val, on, title, sub) { return '<label class="opt"><input type="checkbox" name="' + name + '" value="' + val + '"' + (on ? ' checked' : '') + '><span><span class="ot">' + title + '</span>' + (sub ? '<span class="os">' + sub + '</span>' : '') + '</span></label>'; }
  function reviewChip(c) {
    if (c.status === 'demo') return demoChip();
    return c.reviewed_by ? '<span class="chip ok">' + ic('check') + L('مراجَع سريريًا', 'Clinically reviewed') + '</span>' : '<span class="chip draft">' + ic('clock') + L('بانتظار المراجعة السريرية', 'Pending clinical review') + '</span>';
  }
  function demoChip() { return '<span class="chip crit rd-demo">' + ic('alert') + L('سجلّ للعرض · ليس للاستخدام السريري', 'Demo record · not for clinical use') + '</span>'; }
  function nothingSent() {
    return note('privacy', 'لم يطلب موظف المنشأة ولم يسجّل اسم أي قريب ولا رقمه. المريض هو من يقرّر في بوابته لمن تُرسل رسالة التوعية، ويُدخل الأرقام بنفسه، وترسلها سمات.', 'Provider staff neither asked for nor recorded any relative’s name or number. The patient decides in his own portal who receives the awareness message and enters the numbers himself, and SIMAT sends it.', 'rd-sent', 'rd-nothing-sent');
  }
  function stepper() {
    return '<div class="steps rd-steps" id="rd-steps">' + STEPS.map(function (s, i) {
      var cls = state.ended && i > 1 ? ' off' : i === state.step && !state.ended ? ' cur' : (i < state.step || (state.ended && i <= 1)) ? ' done' : '';
      return '<span class="s' + cls + '"><b>' + (i + 1) + '</b>' + L(s[0], s[1]) + '</span>';
    }).join('') + '</div>';
  }
  function nav() {
    var back = '<button type="button" class="cbtn" data-act="back" id="rd-prev"' + (state.step === 0 || state.ended ? ' disabled' : '') + '>' + L('السابق', 'Back') + '</button>';
    var fwd;
    if (state.ended || state.step === STEPS.length - 1) fwd = '<button type="button" class="cbtn" data-act="restart" id="rd-restart">' + ic('plus') + L('نتيجة أخرى', 'Another result') + '</button>';
    else if (state.step === 1 && (state.consent === 'no' || state.consent === 'later')) fwd = '<button type="button" class="cbtn primary" data-act="end" id="rd-end">' + ic('check') + L('تسجيل القرار', 'Record the decision') + '</button>';
    else fwd = '<button type="button" class="cbtn primary" data-act="next" id="rd-next-btn"' + (nextBlocked() ? ' disabled' : '') + '>' + L('التالي', 'Next') + '</button>';
    return '<div class="rd-nav">' + back + fwd + '</div>';
  }
  function nextBlocked() { return state.step === 1 && state.consent !== 'yes'; }
  function chance(r) {
    if (front()) return '';
    var m = r.meaning === 'affected_male' ? L('إصابة', 'affected') : r.meaning === 'carrier' ? L('حمل الصفة', 'carrier') : L('وجود المتغيّر', 'has the variant');
    if (r.certainty === 'obligate') return '<span class="chip ok">' + ic('check') + L('حتمي', 'Certain') + '</span> <span class="rd-ch">' + m + '</span>';
    if (r.certainty === 'review') return '<span class="chip warn">' + ic('alert') + L('مراجعة سريرية', 'Clinical review') + '</span>';
    if (r.certainty === 'population') return '<span class="chip neu">' + L('احتمال عموم السكان', 'Population chance') + '</span>';
    if (r.prior_fraction == null) return '';
    return '<span class="rd-ch"><bdi dir="ltr">' + r.prior_fraction + '</bdi> ' + m + (r.p_affected_fraction && r.p_affected_fraction !== '0' && r.meaning !== 'affected_male' ? ' · <bdi dir="ltr">' + r.p_affected_fraction + '</bdi> ' + L('إصابة', 'affected') : '') + '</span>';
  }
  function roleRow(r, first) {
    var a = first && r.action === 'after_positive' ? ACT.request_contact : ACT[r.action];
    var nt = first && r.action === 'after_positive' ? null : r.note;
    return '<li class="rd-row" data-role="' + r.role + '" data-action="' + r.action + '" data-degree="' + (r.degree == null ? '' : r.degree) + '"><div class="rd-who"><b>' + LL(r.label) + '</b>' + (r.plural ? '<span class="t-cap">' + L('لكل واحد منهم', 'each of them') + '</span>' : '') + '</div>' +
      (front() ? '' : '<div class="rd-why">' + chance(r) + '<span class="t-cap rd-reason">' + LL(r.reason) + (nt ? ' · ' + LL(nt) : '') + '</span></div>') +
      '<div class="rd-do">' + (a ? '<span class="acc ' + a[2] + '">' + ic(a[3]) + L(a[0], a[1]) + '</span>' : '') + '</div></li>';
  }
  /* next-step roles that read the same (same chance and reason) share one line */
  function groupRow(g) {
    var r0 = g.rows[0];
    return '<li class="rd-row" data-role="' + r0.role + '" data-roles="' + g.rows.map(function (r) { return r.role; }).join(' ') + '" data-action="' + g.action + '" data-degree="' + (r0.degree == null ? '' : r0.degree) + '"><div class="rd-who"><b>' +
      L(g.rows.map(function (r) { return r.label.ar; }).join(' · '), g.rows.map(function (r) { return r.label.en; }).join(' · ')) + '</b></div>' +
      (front() ? '' : '<div class="rd-why">' + chance(r0) + '<span class="t-cap rd-reason">' + LL(r0.reason) + (r0.note ? ' · ' + LL(r0.note) : '') + '</span></div>') + '</li>';
  }
  function list(rows, id, first) { return '<ul class="rd-list"' + (id ? ' id="' + id + '"' : '') + '>' + rows.map(function (r) { return roleRow(r, first); }).join('') + '</ul>'; }
  function banner(c) {
    if (c.reviewed_by) return '';
    return '<div class="rec-banner span-12 rd-review">' + ic('alert') + '<div>' + L('سجلّ هذه الحالة لم يوقّعه مراجع سريري بعد: بانتظار المراجعة السريرية. الأدوار محسوبة من نمط الوراثة والمصادر المذكورة في السجل.', 'This condition’s record has not been signed by a clinical reviewer yet: pending clinical review. The roles are computed from the inheritance mode and the sources cited in the record.') + '</div></div>';
  }

  /* ---------- views ---------- */
  var V = [];
  V[0] = function () {
    var pend = pending();
    var opts = '<div class="opts rd-results" id="rd-result-list">' + RESULTS.map(function (r) {
      var c = rec(r.cond), sub = L(TESTS[r.test][0], TESTS[r.test][1]) + ' · ' + L(SEX[r.sex][0], SEX[r.sex][1]) + (front() ? '' : ' · ' + L(STATUS[r.status][0], STATUS[r.status][1]));
      return radio('rd-res', r.id, state.res, '<span class="mono">' + r.id + '</span> · ' + condName(c), sub + (pend.indexOf(r.id) > -1 ? ' <span class="chip warn">' + ic('clock') + L('قرار معلّق', 'Decision pending') + '</span>' : '') + (front() ? (c.status === 'demo' ? ' ' + demoChip() : '') : ' ' + reviewChip(c)));
    }).join('') + '</div>';
    var from = state.from ? note('report', 'فُتح من صندوق النتائج في لوحة المنشأة: ' + S.esc(state.from) + '. اختيرت النتيجة التوضيحية المطابقة للحالة والنتيجة.', 'Opened from the results inbox in the provider console: ' + S.esc(state.from) + '. The matching illustrative result for the condition and finding is selected.', '', 'rd-from') : '';
    var views = note(front() ? 'lock' : 'eye', front() ? 'عرض الاستقبال: تظهر الأدوار والخطوات فقط، دون اسم الحالة ودون الاحتمالات. يمكن طباعة رسالة التوعية للمريض دون عرض نصّها.' : 'عرض كادر النتائج والاستشارة: يظهر اسم الحالة والاحتمالات وسبب كل دور. غيّر «العرض» في الأعلى لترى ما يراه موظف الاستقبال.',
      front() ? 'Front-desk view: roles and steps only, without the condition name or the chances. The awareness message can be printed for the patient without showing its text.' : 'Results and counselling staff view: the condition name, the chances and the reason for each role are shown. Change “View” at the top to see what the front desk sees.', front() ? 'warn' : '', 'rd-view-note');
    return panel('نتائج واردة من نظام المختبر', 'Results from the laboratory system', from + opts + views,
      { cls: 'span-12', id: 'rd-pick', subAr: 'من ' + TY().sysAr + ' لدى ' + TY().nameAr + ' · ست نتائج توضيحية', subEn: 'From the ' + TY().sysEn + ' at ' + TY().nameEn + ' · six illustrative results', right: SIM });
  };
  V[1] = function () {
    var c = C();
    var body = '<div class="fld" id="rd-consent"><span class="lab">' + L('هل يوافق المريض كتابيًا على إبلاغ أسرته؟', 'Does the patient give written consent to family notification?') + '</span><div class="opts">' +
      radio('rd-consent', 'yes', state.consent, L('نعم', 'Yes'), L('وقّع المريض الموافقة المكتوبة (محاكاة). يمكنه سحبها في أي وقت.', 'The patient signed the written consent (simulated). He can withdraw it at any time.')) +
      radio('rd-consent', 'no', state.consent, L('لا', 'No'), L('ينتهي المسار هنا، ولا يُجهَّز شيء.', 'The pathway ends here; nothing is prepared.')) +
      radio('rd-consent', 'later', state.consent, L('لاحقًا', 'Later'), L('يُحفظ القرار معلّقًا ليعود إليه المريض.', 'Saved as pending for the patient to come back to.')) + '</div></div>' +
      note('lock', 'الموافقة اختيارية وقابلة للسحب. دونها لا يحدث شيء: لا أسئلة عن الأسرة ولا رسالة ولا رابط.', 'Consent is optional and can be withdrawn. Without it nothing happens: no family questions, no letter and no link.') +
      (c.counselling_required ? note('chat', 'سجلّ هذه الحالة يشترط أن تسبق الاستشارةُ هذه الخطوة: يُسأل المريض بعد أن يفهم نتيجته.', 'This condition’s record requires counselling before this step: the patient is asked after understanding the result.') : '');
    return panel('قرار المريض أولًا', 'The patient decides first', body, { subAr: 'لا يُبلَّغ أحد دون موافقته المكتوبة', subEn: 'No one is told without his written consent' });
  };
  V[2] = function () {
    var c = C(), cand = candidates();
    var ex = '<div class="fld" id="rd-intake"><span class="lab">' + L('أيّ هذه الأدوار موجود في أسرة المريض؟', 'Which of these roles exist in the patient’s family?') + '</span><span class="hint">' + L('أدوار فقط، بلا أسماء. القائمة تتغيّر بحسب الحالة وجنس المريض ونتيجته.', 'Roles only, no names. The list changes with the condition, the patient’s sex and the result.') + '</span><div class="opts">' +
      cand.map(function (r) { return check('rd-exists', r.role, state.exists[r.role] !== false, LL(r.label)); }).join('') + '</div></div>';
    var minorRoles = cand.filter(function (r) { return ASK_MINOR.indexOf(r.role) > -1 && state.exists[r.role] !== false; });
    var age = c.min_age_to_invite;
    var mn = minorRoles.length && age ? '<div class="fld" id="rd-minors"><span class="lab">' + L('هل بينهم من هو دون ' + age + ' سنة؟', 'Is any of them under ' + age + '?') + '</span><span class="hint">' + L('تُوجَّه رسالته إلى عناية وليّ الأمر.', 'His or her letter is addressed to the guardian’s attention.') + '</span><div class="opts">' +
      minorRoles.map(function (r) { return check('rd-minor', r.role, !!state.minors[r.role], LL(r.label)); }).join('') + '</div></div>' : '';
    var hasPartner = cand.some(function (r) { return r.role === 'partner'; }) && state.exists.partner !== false;
    var rel = '<div class="fld" id="rd-related"><span class="lab">' + L('صلة القرابة', 'Blood relationship') + '</span><div class="opts">' +
      check('rd-flag', 'parents_related', state.parents_related, L('والدا المريض من الأقارب', 'The patient’s parents are blood relatives')) +
      (hasPartner ? check('rd-flag', 'partner_related', state.partner_related, L('شريك المريض من أقاربه', 'The patient’s partner is a blood relative')) : '') + '</div></div>';
    return panel('الأسرة بالأدوار', 'The family, by role', ex + mn + rel + note('privacy', 'لا يُسأل المريض عن اسم أي قريب ولا عن وسيلة للتواصل معه.', 'The patient is not asked for any relative’s name or for any way to reach them.'), { subAr: 'أسئلة قصيرة بالأدوار فقط', subEn: 'Short questions, by role only' });
  };
  V[3] = function () {
    var c = C(), res = result(), g = split(res);
    var first = g.letter.length ? '<div id="rd-roles">' +
      (g.close.length ? '<h3 class="rd-h">' + L('الأقارب الأقرب', 'Closest relatives') + '</h3>' + list(g.close, 'rd-roles-close', true) : '') +
      (g.second.length ? '<h3 class="rd-h">' + L('أقارب الدرجة الثانية', 'Second-degree relatives') + '</h3>' + list(g.second, 'rd-roles-second', true) +
        '<p class="t-cap" id="rd-side-hint">' + L('فحص أحد الوالدين أولًا يبيّن أيّ جانب من الأسرة معنيّ، ويمكن بعدها الاستغناء عن رسائل الجانب الآخر.', 'Testing a parent first shows which side of the family is concerned; the letters for the other side can then be dropped.') + '</p>' : '') + '</div>'
      : '<p class="pc-empty" id="rd-roles">' + L('لا يوجد دور معنيّ برسالة في هذه الجولة.', 'No role is concerned by a letter in this round.') + '</p>';
    if (g.prem.length) first += '<h3 class="rd-h">' + L('ضمن الفحص قبل الزواج', 'Within premarital screening') + '</h3>' + list(g.prem, 'rd-prem') + '<p class="t-cap">' + L('الحالة مشمولة بفحص ما قبل الزواج: يُفحص الخطيب أو الخطيبة في الطلب نفسه، فلا تُجهَّز له رسالة توعية.', 'The condition is covered by premarital screening: the fiancé(e) is tested in the same request, so no awareness message is prepared for him or her.') + '</p>';
    if (g.review.length) first += '<h3 class="rd-h">' + L('يحتاج مراجعة سريرية', 'Needs clinical review') + '</h3>' + list(g.review, 'rd-review');

    var byVia = {}, order = [];
    g.next.forEach(function (r) { var v = r.via || '_'; if (!byVia[v]) { byVia[v] = []; order.push(v); } byVia[v].push(r); });
    var cousins = g.next.some(function (r) { return r.degree != null && r.degree >= 3; });
    var next = order.length ? '<div class="rd-later" id="rd-next">' + order.map(function (v) {
      var vl = v === '_' ? null : K.roleLabel(v);
      var cond = vl ? L('إذا جاءت نتيجة ' + vl.ar + ' إيجابية', 'If the ' + vl.en + ' tests positive') : L('بعد مراجعة المستشار', 'After the counsellor’s review');
      return '<div class="rd-lgrp"><span class="rd-if">' + cond + '</span><ul class="rd-list rd-compact">' + K.grouped({ rows: byVia[v] }).map(groupRow).join('') + '</ul></div>';
    }).join('') + '</div>' : '<p class="pc-empty" id="rd-next">' + L('لا توجد خطوة لاحقة لهذه النتيجة.', 'No next step for this result.') + '</p>';
    if (cousins) next += note('flow', COUSINS[0] + ': غير معنيّين في الجولة الأولى؛ تُقدَّم لهم رسالة التوعية ' + COUSIN_WHEN[0] + '.', COUSINS[1] + ': not concerned in the first round; the awareness message is offered to them ' + COUSIN_WHEN[1] + '.', '', 'rd-cousins');
    next += note('flow', 'الفحص يتدرّج: الأقرب أولًا، ثم يتّسع فقط من كل قريب تثبت لديه النتيجة.', 'Testing moves in steps: the closest relatives first, then outward only from each relative who tests positive.');

    var sim = '';
    if (!front()) {
      var parents = ['father', 'mother'].filter(function (p) { return roleExists(p) && res.rows.some(function (r) { return r.role === p && (r.action !== 'not_at_risk' || state.known[p]); }); });
      if (parents.length) sim = '<div class="fld rd-sim" id="rd-sim-known"><span class="lab">' + L('محاكاة الخطوة التالية: أحد الوالدين سجّل بنفسه وفُحص ووافق على الربط عبر رمز الأسرة', 'Simulate the next step: a parent registered himself, was tested and agreed to linking through the family code') + '</span><div class="rd-simrow">' + parents.map(function (p) {
        var lb = K.roleLabel(p);
        return '<label><span>' + LL(lb) + '</span><select class="cx-select" data-known="' + p + '">' + [['', 'لم يُفحص بعد', 'Not tested yet'], ['positive', 'إيجابي', 'Positive'], ['negative', 'سلبي', 'Negative']].map(function (o) { return '<option value="' + o[0] + '"' + ((state.known[p] || '') === o[0] ? ' selected' : '') + '>' + T(o[1], o[2]) + '</option>'; }).join('') + '</select></label>';
      }).join('') + '</div><span class="hint">' + L('تُعاد القائمة فورًا: ينفتح جانب الأسرة الذي يحمل الصفة وينغلق الآخر.', 'The list is recomputed at once: the side of the family that carries the trait opens and the other closes.') + '</span></div>';
    }
    var notAsked = '';
    if (!front() && g.out.length) {
      notAsked = panel('أدوار غير معنية، ولماذا', 'Roles not concerned, and why', '<div class="tbl-wrap"><table class="risk" id="rd-notasked"><thead><tr><th>' + L('الدور', 'Role') + '</th><th style="text-align:end">' + L('الاحتمال', 'Chance') + '</th><th>' + L('السبب', 'Reason') + '</th></tr></thead><tbody>' +
        g.out.map(function (r) { return '<tr><td>' + LL(r.label) + '</td><td class="n">' + (r.action === 'already_tested' ? '—' : (r.prior_fraction || '0')) + '</td><td>' + LL(r.reason) + '</td></tr>'; }).join('') + '</tbody></table></div>', { cls: 'span-12' });
    }
    var src = front() ? '' : '<details class="rd-src" id="rd-sources"><summary>' + L('السجلّ والمصادر', 'Record and sources') + '</summary><dl class="kv">' +
      '<dt>' + L('السجل', 'Record') + '</dt><dd><span class="mono">' + c.code + ' · ' + c.id + ' v' + c.version + '</span> ' + reviewChip(c) + '</dd>' +
      '<dt>' + L('نمط الوراثة', 'Inheritance') + '</dt><dd>' + LL(res.mode_label) + '</dd>' +
      '<dt>' + L('حدّ الدعوة', 'Cut-off') + '</dt><dd><bdi dir="ltr">' + K.fraction(res.cutoff) + '</bdi> · ' + LL(c.cutoff_note) + '</dd>' +
      '<dt>' + L('أدنى عمر', 'Minimum age') + '</dt><dd><bdi dir="ltr">' + c.min_age_to_invite + '</bdi> · ' + LL(c.min_age_note) + '</dd>' +
      '<dt>' + L('افتراض', 'Assumption') + '</dt><dd>' + LL(c.de_novo_note) + '</dd>' +
      (c.demo_note ? '<dt>' + L('ملاحظة', 'Note') + '</dt><dd>' + LL(c.demo_note) + '</dd>' : '') + '</dl>' +
      '<ol class="rd-refs">' + c.sources.map(function (s) { return '<li><span class="mono">' + S.esc(s.id) + '</span> · ' + S.esc(s.title) + ' · <a href="' + S.esc(s.url) + '" target="_blank" rel="noopener">' + L('المصدر', 'Source') + '</a></li>'; }).join('') + '</ol></details>';
    return banner(c) + panel('الجولة الأولى: الأدوار المعنية الآن', 'First round: roles concerned now', first + src, { cls: 'span-7', id: 'rd-first', subAr: 'أقارب الدرجتين الأولى والثانية ضمن حدّ الدعوة · من محرّك الأقارب · أدوار فقط', subEn: 'First- and second-degree relatives within the cut-off · from the kinship engine · roles only' }) +
      panel('الخطوة التالية', 'Next step', next + sim, { cls: 'span-5', id: 'rd-later', subAr: 'الدرجة الثالثة وما بعدها، والأدوار دون حدّ الدعوة: تُعرض فقط بعد أن تأتي نتيجة قريب أقرب إيجابية', subEn: 'Third degree and beyond, and roles below the cut-off: offered only after a closer relative tests positive' }) + notAsked;
  };
  V[4] = function () {
    var c = C(), g = split(result()), rows = g.letter;
    if (!rows.length) return panel('رسالة التوعية', 'Awareness message', '<p class="pc-empty" id="rd-letters">' + L('لا رسالة في هذه الجولة: لا يوجد دور معنيّ برسالة.', 'No message in this round: no role is concerned by a message.') + '</p>', { id: 'rd-letter-panel' });
    if (!state.letterRole || !rows.some(function (r) { return r.role === state.letterRole; })) state.letterRole = rows[0].role;
    var cur = rows.filter(function (r) { return r.role === state.letterRole; })[0];
    var copies = '<ul class="rd-copies" id="rd-letters">' + rows.map(function (r) {
      var on = r.role === state.letterRole;
      return '<li><button type="button" class="rd-copy' + (on ? ' sel' : '') + '" aria-pressed="' + on + '" data-act="letter-role" data-v="' + r.role + '"><b>' + LL(r.label) + '</b><span class="pc-link">' + linkCode(r.role) + '</span>' +
        (r.action === 'guardian_route' ? '<span class="t-cap">' + L('لعناية وليّ الأمر', 'To the guardian’s attention') + '</span>' : '') + '</button></li>';
    }).join('') + '</ul>';
    var demo = c.status === 'demo' ? '<div class="pc-acts" id="rd-letter-demo">' + demoChip() + '</div>' : '';
    var preview = demo + (front()
      ? '<div class="pc-viewas" id="rd-letter-preview"><span class="lockd">' + ic('lock') + L('النصّ مخفي في عرض الاستقبال', 'Text hidden in the front-desk view') + '</span><p>' + L('الرسالة تشرح الحالة بعبارات عامة، لذلك يراها كادر النتائج والاستشارة فقط. يمكنك طباعتها للمريض أو إرسالها إلى بوابته.', 'The letter explains the condition in general terms, so only results and counselling staff see it. You can print it for the patient or send it to his portal.') + '</p><p class="pc-link">' + linkCode(cur.role) + '</p></div>'
      : letter(c, linkCode(cur.role), cur.action === 'guardian_route'));
    var acts = '<div class="pc-acts" id="rd-acts"><button type="button" class="cbtn' + (state.given.print ? '' : ' primary') + '" data-act="print" id="rd-print">' + ic('printer') + L('طباعة نسخة للمريض للاطلاع', 'Print a copy for the patient to read') + '</button>' +
      '<button type="button" class="cbtn' + (state.given.portal ? '' : ' primary') + '" data-act="portal" id="rd-portal">' + ic('send') + L('إتاحتها في بوابة المريض ليختار من يُبلَّغ', 'Make it available in the patient’s portal so he chooses who is told') + '</button>' + SIM +
      (state.given.print ? '<span class="chip ok">' + ic('check') + L('طُبعت', 'Printed') + '</span>' : '') + (state.given.portal ? '<span class="chip ok">' + ic('check') + L('في بوابة المريض', 'In the patient’s portal') + '</span>' : '') + '</div>';
    return panel('نسخ لكل دور في الجولة الأولى', 'One copy per first-round role', copies + '<p class="t-cap">' + L('لكل دور رابط خاص. ترسله سمات في رسالة التوعية إلى الرقم الذي يُدخله المريض، ولا يفتح المعلومات إلا بعد موافقة القريب.', 'Each role has its own private link. SIMAT sends it in the awareness message to the number the patient enters, and it opens the information only after the relative consents.') + '</p>' + acts, { cls: 'span-5', id: 'rd-letter-list' }) +
      panel('معاينة رسالة التوعية والرابط', 'Awareness message and link preview', preview + '<p class="pc-note">' + L('الرسالة النصية لا تذكر اسمًا ولا حالة ولا نتيجة ولا عرضًا تجاريًا. وصفحة الرابط لا تُفتح إلا بعد موافقة القريب، والفحص متاح في أي مختبر مرخّص. المريض هو من يقرّر الإرسال، والإرسال محاكاة في النموذج.', 'The text message names no one, no condition, no result and no commercial offer. The link page opens only after the relative consents, and the test is available at any licensed laboratory. The patient decides whether it is sent; sending is simulated in the demo.') + '</p>',
        { cls: 'span-7', id: 'rd-letter-panel', subAr: 'بالعربية والإنجليزية · الخطوة 1 رسالة نصية، والخطوة 2 صفحة الرابط', subEn: 'Arabic and English · step 1 the text message, step 2 the link page' });
  };
  V[5] = function () {
    var r = R(), c = C(), g = split(result()), n = g.letter.length;
    var given = [];
    if (state.given.print) given.push(L('نسخ مطبوعة سُلّمت للمريض للاطلاع', 'Printed copies given to the patient to read'));
    if (state.given.portal) given.push(L('نسخ في بوابة المستفيد الخاصة بالمريض', 'Copies in the patient’s own My SIMAT'));
    var kv = '<dl class="kv" id="rd-summary"><dt>' + L('النتيجة', 'Result') + '</dt><dd><span class="mono">' + r.id + '</span> · ' + condName(c) + '</dd>' +
      '<dt>' + L('المنشأة', 'Provider') + '</dt><dd>' + L(TY().nameAr, TY().nameEn) + ' <span class="pc-note">' + L('(اسم توضيحي)', '(illustrative name)') + '</span> · ' + L(TY().ar, TY().en) + '</dd>' +
      '<dt>' + L('الموافقة', 'Consent') + '</dt><dd>' + L('مكتوبة، قابلة للسحب في أي وقت', 'Written, can be withdrawn at any time') + '</dd>' +
      '<dt>' + L('رسائل التوعية المجهّزة', 'Awareness messages prepared') + '</dt><dd><bdi dir="ltr">' + n + '</bdi>' + (n ? ' · ' + g.letter.map(function (x) { return LL(x.label); }).join(' · ') : '') + '</dd>' +
      '<dt>' + L('ما أُعطي للمريض', 'Given to the patient') + '</dt><dd>' + (given.length ? given.join(' · ') : L('لا شيء بعد', 'Nothing yet')) + '</dd>' +
      '<dt>' + L('الخطوة التالية', 'Next step') + '</dt><dd>' + L('أبناء العمومة والخؤولة والأدوار دون حدّ الدعوة تُعرض فقط بعد أن تأتي نتيجة قريب أقرب إيجابية', 'First cousins and roles below the cut-off are offered only after a closer relative tests positive') + '</dd></dl>';
    return panel('ما سُلّم للمريض', 'What was given to the patient', kv + '<div id="rd-confirm"></div>' + nothingSent() +
      note('family', 'القريب الذي يقبل رسالة التوعية يفتح رابطه الخاص ويوافق بنفسه، ثم يرى الفحص المقترح ويُجريه في أي مختبر مرخّص. يرى المريض في بوابته عدد من وافقوا فقط، لا هوياتهم.', 'A relative who accepts the awareness message opens his private link and gives his own consent, then sees the suggested test and can have it at any licensed laboratory. The patient sees in his portal only how many consented, not who.'), { cls: 'span-12', id: 'rd-done' }) + banner(c);
  };
  function ended() {
    var no = state.ended === 'no';
    return panel(no ? 'سُجّل قرار المريض: لا' : 'حُفظ القرار معلّقًا', no ? 'The patient’s decision is recorded: no' : 'Saved as pending',
      '<div id="rd-ended" data-ended="' + state.ended + '">' + (no
        ? note('stop', 'لن تُجهَّز رسالة توعية ولا رابط، ولم يُطرح أي سؤال عن الأسرة. يمكن للمريض تغيير قراره لاحقًا مع المستشار أو من بوابة المستفيد.', 'No awareness message or link will be prepared, and no question about the family was asked. The patient can change his decision later with the counsellor or from My SIMAT.')
        : note('clock', 'لم يُطرح أي سؤال عن الأسرة ولم يُجهَّز شيء. تظهر هذه النتيجة بعلامة «قرار معلّق» في الخطوة الأولى، ليُستأنف المسار حين يقرّر المريض.', 'No question about the family was asked and nothing was prepared. This result shows as “Decision pending” in the first step, so the pathway can resume when the patient decides.')) + '</div>' + nothingSent(), { id: 'rd-done' });
  }

  /* ---------- render ---------- */
  function renderTop() {
    document.getElementById('rd-who').innerHTML = '<span class="av" aria-hidden="true">' + (front() ? 'FD' : 'GC') + '</span><div><div class="nm">' + L(STAFF[state.staff][0], STAFF[state.staff][1]) + '</div><div class="rl">' + L(TY().nameAr, TY().nameEn) + ' <span class="pc-note">' + L('(اسم توضيحي)', '(illustrative name)') + '</span> · ' + L('دخول عبر نفاذ (محاكاة)', 'signed in via Nafath (simulated)') + '</div></div>';
    document.getElementById('rd-type').innerHTML = Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === state.type ? ' selected' : '') + '>' + T(TYPES[k].ar, TYPES[k].en) + '</option>'; }).join('');
    document.getElementById('rd-staff').innerHTML = Object.keys(STAFF).map(function (k) { return '<option value="' + k + '"' + (k === state.staff ? ' selected' : '') + '>' + T(STAFF[k][0], STAFF[k][1]) + '</option>'; }).join('');
  }
  function render() {
    var r = R(), c = C(), v = document.getElementById('rd-view');
    renderTop();
    document.getElementById('rd-nav').innerHTML = '<div class="grp">' + L('خطوات المكتب', 'Desk steps') + '</div>' + STEPS.map(function (s, i) {
      var off = i > state.step || (state.ended && i > 1);
      return '<a href="#" data-goto="' + i + '"' + (i === state.step && !state.ended ? ' aria-current="page"' : '') + (off ? ' aria-disabled="true"' : '') + '>' + ic(s[2]) + L(s[0], s[1]) + '</a>';
    }).join('');
    var chips = '<div class="pc-acts"><span class="chip neu"><span class="mono">' + r.id + '</span></span>' + reviewChip(c) + '</div>';
    v.setAttribute('data-step', state.ended ? 'ended' : state.step);
    v.setAttribute('data-staff', state.staff);
    v.innerHTML = head('مكتب النتائج', 'Result desk', 'من نتيجة في نظام المختبر إلى رسالة توعية ترسلها سمات بموافقة المريض: أدوار فقط، ولا يجمع الموظف أسماء الأقارب ولا أرقامهم.', 'From a result in the laboratory system to an awareness message SIMAT sends with the patient’s consent: roles only, and staff collect no relative’s name or number.', chips) +
      stepper() + '<div class="cx-grid">' + (state.ended ? ended() : V[state.step]()) + '</div>' + nav();
    S.hydrateIcons(v);
  }
  function go(n) { state.step = Math.max(0, Math.min(STEPS.length - 1, n)); render(); var v = document.getElementById('rd-view'); if (v.focus) v.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  function closeNav() { document.getElementById('rd-shell').setAttribute('data-nav', 'closed'); document.getElementById('rd-menu').setAttribute('aria-expanded', 'false'); }
  function restart() { state.consent = null; state.ended = null; resetFamily(); go(0); }
  function pickFromHash() {
    var h = (location.hash || '').replace('#', ''); if (!h) return;
    var q = {}; h.split('&').forEach(function (kv) { var p = kv.split('='); if (p[1] != null) q[p[0]] = decodeURIComponent(p[1]); });
    var cmap = { bt: 'beta-thalassaemia', scd: 'sickle-cell-disease', cf: 'cystic-fibrosis' };
    var cond = cmap[q.cond] || q.cond, st = q.find === 'affected' ? 'affected' : 'carrier';
    var m = RESULTS.filter(function (r) { return r.cond === cond && r.status === st; })[0];
    if (m) { state.res = m.id; if (q.from && /^[A-Z]{2,5}-[0-9A-Z-]{2,12}$/.test(q.from)) state.from = q.from; }
  }

  /* used by the guided tour (js/tour-steps.js) */
  window.SIMAT_RD = { state: state, render: render, go: go,
    demo: function (step) { state.res = 'LAB-0611'; state.staff = 'results'; state.consent = 'yes'; state.ended = null; resetFamily(); if (step >= 5) state.given = { print: true, portal: true }; state.step = step; render(); } };

  function boot() {
    if (!K || !CONDS.length) { document.getElementById('rd-view').textContent = 'SIMAT: engine or condition records failed to load.'; return; }
    pickFromHash(); resetFamily(); render();
    document.addEventListener('simat:lang', render);
    document.getElementById('rd-menu').addEventListener('click', function () { var sh = document.getElementById('rd-shell'), open = sh.getAttribute('data-nav') !== 'open'; sh.setAttribute('data-nav', open ? 'open' : 'closed'); this.setAttribute('aria-expanded', open); });
    document.getElementById('rd-scrim').addEventListener('click', closeNav);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    document.getElementById('rd-type').addEventListener('change', function (e) { state.type = e.target.value; save(KEY_TYPE, state.type); render(); });
    document.getElementById('rd-staff').addEventListener('change', function (e) { state.staff = e.target.value; save(KEY_STAFF, state.staff); render(); });
    document.addEventListener('change', function (e) {
      var t = e.target, nm = t.name;
      if (nm === 'rd-res') { state.res = t.value; state.consent = null; state.ended = null; state.from = null; resetFamily(); render(); }
      else if (nm === 'rd-consent') { state.consent = t.value; render(); }
      else if (nm === 'rd-exists') { state.exists[t.value] = t.checked; if (!t.checked) { delete state.minors[t.value]; delete state.known[t.value]; if (t.value === 'partner') state.partner_related = false; } render(); }
      else if (nm === 'rd-minor') { if (t.checked) state.minors[t.value] = true; else delete state.minors[t.value]; }
      else if (nm === 'rd-flag') { state[t.value] = t.checked; }
      else if (t.hasAttribute && t.hasAttribute('data-known')) { var k = t.getAttribute('data-known'); if (t.value) state.known[k] = t.value; else delete state.known[k]; render(); }
    });
    document.addEventListener('click', function (e) {
      var g = e.target.closest('[data-goto]');
      if (g) { e.preventDefault(); var n = +g.getAttribute('data-goto'); if (n <= state.step && !(state.ended && n > 1)) { closeNav(); if (state.ended) state.ended = null; go(n); } return; }
      var a = e.target.closest('[data-act]'); if (!a || !document.getElementById('rd-view').contains(a)) return;
      var act = a.getAttribute('data-act');
      if (act === 'next' && !nextBlocked()) { if (state.step === 1) setPending(state.res, false); go(state.step + 1); }
      else if (act === 'back') go(state.step - 1);
      else if (act === 'restart') restart();
      else if (act === 'end') { state.ended = state.consent; setPending(state.res, state.consent === 'later'); render(); window.scrollTo(0, 0); S.toast(state.consent === 'later' ? L('حُفظ القرار معلّقًا', 'Saved as pending') : L('سُجّل القرار', 'Decision recorded'), 'check'); }
      else if (act === 'letter-role') { state.letterRole = a.getAttribute('data-v'); render(); }
      else if (act === 'print') { state.given.print = true; render(); S.toast(L('أُرسلت الرسائل إلى الطابعة لتُسلَّم للمريض (محاكاة)', 'Letters sent to the printer to hand to the patient (simulated)'), 'printer'); }
      else if (act === 'portal') { state.given.portal = true; render(); S.toast(L('أُرسلت الرسائل إلى بوابة المستفيد الخاصة بالمريض (محاكاة)', 'Letters sent to the patient’s own My SIMAT (simulated)'), 'send'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
