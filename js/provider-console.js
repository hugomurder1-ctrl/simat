/* SIMAT Provider console: the contracted healthcare provider's own interface for running SIMAT for its own patients.
   Vanilla JS, hash routes, every figure illustrative (labelled), every outside connection simulated (labelled).
   Sibling of the authority console (console.html) but shares no globals, ids or storage keys with it:
   globals under window.SIMAT_PC, ids prefixed "pc-", storage keys prefixed "simat-pc-". */
(function () {
  'use strict';
  var S = window.SIMAT, L = window.L, ic = S.icon;
  Object.assign(window.SIMAT_ICONS, {
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5.5 5h13L21 13v6H3v-6z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    stop: '<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8"/>',
    printer: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'
  });
  var KEY_TYPE = 'simat-pc-type';
  function lang() { return S.lang(); }
  function T(ar, en) { return lang() === 'ar' ? ar : en; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function pct(n) { return Math.round(n * 100) + '%'; }
  function num(v) { return '<bdi dir="ltr">' + v + '</bdi>'; }
  var ILLUS = '<span class="illus">' + L('بيانات توضيحية', 'Illustrative data') + '</span>';
  var SIM = '<span class="simt">' + L('محاكاة', 'Simulated') + '</span>';
  function chip(cls, ar, en, icn) { return '<span class="chip ' + cls + '">' + (icn ? ic(icn) : '') + L(ar, en) + '</span>'; }
  function Y(a, e) { return '<span class="acc y">' + ic('check') + (a ? L(a, e) : '') + '</span>'; }
  function P(a, e) { return '<span class="acc p">' + ic('eye') + L(a, e) + '</span>'; }
  function N(a, e) { return '<span class="acc n">' + ic('x') + (a ? L(a, e) : '') + '</span>'; }

  /* ======================= PROVIDER TYPES (fictional names, illustrative) ======================= */
  var TYPES = {
    hospital: { ar: 'مستشفى', en: 'Hospital', nameAr: 'مستشفى المثال التخصصي', nameEn: 'Mithal Specialist Hospital', f: 1, clinic: 'inhouse',
      sysAr: 'نظام معلومات المستشفى والمختبر', sysEn: 'Hospital and laboratory information system (HIS/LIS)', site: ['المبنى الرئيسي', 'Main site'] },
    group: { ar: 'مجموعة مستشفيات', en: 'Hospital group', nameAr: 'مجموعة المثال الطبية', nameEn: 'Mithal Medical Group', f: 2.6, clinic: 'inhouse',
      sysAr: 'أنظمة معلومات المستشفيات والمختبرات', sysEn: 'Hospital and laboratory information systems (HIS/LIS)',
      branches: { b1: ['مستشفى المثال · الشمال', 'Mithal Hospital · North'], b2: ['مستشفى المثال · الوسط', 'Mithal Hospital · Central'], b3: ['مستشفى المثال · الجنوب', 'Mithal Hospital · South'] },
      unit: ['المستشفيات', 'Hospitals'] },
    lab: { ar: 'مختبر طبي', en: 'Medical laboratory', nameAr: 'مختبرات المثال الطبية', nameEn: 'Mithal Medical Laboratories', f: 0.8, clinic: 'contracted',
      sysAr: 'نظام معلومات المختبر', sysEn: 'Laboratory information system (LIS)', site: ['المختبر المركزي', 'Central laboratory'] },
    cluster: { ar: 'تجمع صحي', en: 'Health cluster', nameAr: 'تجمع المثال الصحي', nameEn: 'Mithal Health Cluster', f: 3.4, clinic: 'inhouse',
      sysAr: 'أنظمة معلومات المنشآت والمختبرات', sysEn: 'Facility and laboratory information systems (HIS/LIS)',
      branches: { b1: ['المستشفى العام', 'General hospital'], b2: ['مستشفى الولادة والأطفال', 'Maternity and children’s hospital'], b3: ['مراكز الرعاية الأولية', 'Primary care centres'] },
      unit: ['المنشآت', 'Facilities'] }
  };
  var CLINIC = ['عيادة المثال للوراثة (عيادة متعاقدة)', 'Mithal Genetics Clinic (contracted clinic)'];
  var BSHARE = { b1: .45, b2: .35, b3: .2 };
  function loadType() { try { var v = localStorage.getItem(KEY_TYPE); return TYPES[v] ? v : 'hospital'; } catch (e) { return 'hospital'; } }
  function TY() { return TYPES[state.type]; }
  function isLab() { return state.type === 'lab'; }
  function hasBr() { return !!TY().branches; }
  function bname(b) { var t = TY(); return t.branches ? L(t.branches[b][0], t.branches[b][1]) : L(t.site[0], t.site[1]); }
  function pname() { var t = TY(); return L(t.nameAr, t.nameEn) + ' <span class="pc-note">' + L('(اسم توضيحي)', '(illustrative name)') + '</span>'; }
  function scale() { return TY().f * (hasBr() && state.branch !== 'all' ? BSHARE[state.branch] : 1); }

  /* ======================= DATA (illustrative) ======================= */
  var COND = { bt: ['الثلاسيميا بيتا', 'β-thalassaemia'], scd: ['فقر الدم المنجلي', 'Sickle cell disease'], cf: ['التليف الكيسي', 'Cystic fibrosis'] };
  var TESTS = { premarital: ['فحص ما قبل الزواج لدى المنشأة', 'Premarital screening at the provider'], newborn: ['فحص حديثي الولادة', 'Newborn screening'], cardiag: ['فحص حمل صفة أو فحص تشخيصي', 'Carrier or diagnostic test'] };
  var FIND = { carrier: ['حامل للصفة', 'Carrier', 'teal'], affected: ['مصاب', 'Affected', 'warn'], couple: ['الخطيبان كلاهما حامل', 'Both partners carriers', 'warn'] };
  var RST = {
    received: ['مستلمة من نظام المختبر', 'Received from the lab system', 'neu'],
    explained: ['شُرحت في بوابة المستفيد', 'Explained in My SIMAT (patient portal)', 'teal'],
    offered: ['عُرضت الاستشارة', 'Counselling offered', 'warn'],
    done: ['اكتملت الاستشارة', 'Counselling done', 'ok']
  };
  function rst(k) { if (k === 'offered' && isLab()) return ['أُحيلت إلى العيادة المتعاقدة', 'Referred to the contracted clinic', 'warn']; return RST[k]; }
  var FLOW = ['received', 'explained', 'offered', 'done'];
  // index patients and their results, as received from the provider's own laboratory system (simulated)
  var BASE = [
    { fam: 'FAM-0427', res: 'RES-20427', test: 'premarital', cond: 'bt', find: 'carrier', who: ['ذكر · 20 سنة', 'Male · 20 y'], sex: 'm', d: 26, t: '09:12', st: 'done', gc: 'GC-02', mode: 'inperson', fn: { stage: 6, share: 'whatsapp', regs: 3, tested: 2 }, linked: ['sb', 'un'], sum: ['حامل لصفة الثلاسيميا بيتا · HbA2 5.2%', 'β-thalassaemia trait · HbA2 5.2%'] },
    { fam: 'FAM-0431', res: 'RES-20431', test: 'premarital', cond: 'scd', find: 'couple', who: ['أنثى · 24 سنة', 'Female · 24 y'], sex: 'f', d: 3, t: '11:40', st: 'offered', gc: 'GC-07', mode: 'tele', fn: { stage: 0 }, linked: [], sum: ['الخطيبان كلاهما يحمل صفة فقر الدم المنجلي (HbAS)', 'Both partners carry sickle cell trait (HbAS)'] },
    { fam: 'FAM-0436', res: 'RES-20436', test: 'premarital', cond: 'scd', find: 'carrier', who: ['ذكر · 27 سنة', 'Male · 27 y'], sex: 'm', d: 1, t: '14:05', st: 'explained', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['حامل لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0440', res: 'RES-20440', test: 'newborn', cond: 'bt', find: 'carrier', who: ['مولودة · 9 أيام', 'Newborn girl · 9 days'], sex: 'f', d: 18, t: '08:30', st: 'done', gc: 'GC-11', mode: 'inperson', fn: { stage: 4, share: 'printed', regs: 0, tested: 0 }, linked: [], sum: ['فحص حديثي الولادة: صفة الثلاسيميا بيتا', 'Newborn screening: β-thalassaemia trait'] },
    { fam: 'FAM-0442', res: 'RES-20442', test: 'cardiag', cond: 'scd', find: 'carrier', who: ['أنثى · 31 سنة', 'Female · 31 y'], sex: 'f', d: 40, t: '10:15', st: 'done', gc: 'GC-04', mode: 'tele', fn: { stage: 5, share: 'sms', regs: 2, tested: 0 }, linked: ['fa'], sum: ['حاملة لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0445', res: 'RES-20445', test: 'premarital', cond: 'bt', find: 'couple', who: ['ذكر · 25 سنة', 'Male · 25 y'], sex: 'm', d: 34, t: '12:20', st: 'done', gc: 'GC-02', mode: 'inperson', fn: { stage: 0, declined: true }, linked: [], sum: ['الخطيبان كلاهما يحمل صفة الثلاسيميا بيتا', 'Both partners carry β-thalassaemia trait'] },
    { fam: 'FAM-0449', res: 'RES-20449', test: 'newborn', cond: 'scd', find: 'carrier', who: ['مولود · 6 أيام', 'Newborn boy · 6 days'], sex: 'm', d: 2, t: '07:55', st: 'offered', gc: 'GC-09', mode: 'inperson', fn: { stage: 0 }, linked: [], sum: ['فحص حديثي الولادة: صفة فقر الدم المنجلي', 'Newborn screening: sickle cell trait'] },
    { fam: 'FAM-0452', res: 'RES-20452', test: 'cardiag', cond: 'bt', find: 'affected', who: ['أنثى · 15 سنة', 'Female · 15 y'], sex: 'f', d: 12, t: '13:10', st: 'done', gc: 'GC-04', mode: 'inperson', fn: { stage: 2 }, linked: [], sum: ['ثلاسيميا بيتا معتمدة على نقل الدم', 'Transfusion-dependent β-thalassaemia'] },
    { fam: 'FAM-0455', res: 'RES-20455', test: 'premarital', cond: 'bt', find: 'carrier', who: ['أنثى · 22 سنة', 'Female · 22 y'], sex: 'f', d: 61, t: '09:45', st: 'done', gc: 'GC-07', mode: 'tele', fn: { stage: 6, share: 'copy', regs: 2, tested: 2 }, linked: ['mo'], sum: ['حاملة لصفة الثلاسيميا بيتا · HbA2 5.6%', 'β-thalassaemia trait · HbA2 5.6%'] },
    { fam: 'FAM-0458', res: 'RES-20458', test: 'cardiag', cond: 'scd', find: 'affected', who: ['ذكر · 19 سنة', 'Male · 19 y'], sex: 'm', d: 22, t: '16:00', st: 'done', gc: 'GC-02', mode: 'tele', fn: { stage: 4, share: 'printed', regs: 0, tested: 0, withdrawn: true }, linked: [], sum: ['فقر الدم المنجلي · HbSS', 'Sickle cell disease · HbSS'] },
    { fam: 'FAM-0461', res: 'RES-20461', test: 'premarital', cond: 'scd', find: 'carrier', who: ['ذكر · 29 سنة', 'Male · 29 y'], sex: 'm', d: 0, t: '08:02', st: 'received', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['حامل لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0463', res: 'RES-20463', test: 'newborn', cond: 'bt', find: 'carrier', who: ['مولود · 4 أيام', 'Newborn boy · 4 days'], sex: 'm', d: 0, t: '08:47', st: 'received', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['فحص حديثي الولادة: صفة الثلاسيميا بيتا', 'Newborn screening: β-thalassaemia trait'] },
    { fam: 'FAM-0466', res: 'RES-20466', test: 'cardiag', cond: 'scd', find: 'carrier', who: ['أنثى · 34 سنة', 'Female · 34 y'], sex: 'f', d: 0, t: '09:26', st: 'received', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['حاملة لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0470', res: 'RES-20470', test: 'premarital', cond: 'bt', find: 'carrier', who: ['ذكر · 23 سنة', 'Male · 23 y'], sex: 'm', d: 1, t: '10:58', st: 'explained', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['حامل لصفة الثلاسيميا بيتا · HbA2 4.9%', 'β-thalassaemia trait · HbA2 4.9%'] },
    { fam: 'FAM-0472', res: 'RES-20472', test: 'cardiag', cond: 'bt', find: 'carrier', who: ['ذكر · 38 سنة', 'Male · 38 y'], sex: 'm', d: 9, t: '11:15', st: 'done', gc: 'GC-11', mode: 'inperson', fn: { stage: 1 }, linked: [], sum: ['حامل لصفة الثلاسيميا بيتا · HbA2 5.0%', 'β-thalassaemia trait · HbA2 5.0%'] },
    { fam: 'FAM-0475', res: 'RES-20475', test: 'premarital', cond: 'scd', find: 'carrier', who: ['أنثى · 21 سنة', 'Female · 21 y'], sex: 'f', d: 0, t: '10:31', st: 'received', gc: null, mode: null, fn: { stage: 0 }, linked: [], sum: ['حاملة لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0478', res: 'RES-20478', test: 'cardiag', cond: 'scd', find: 'carrier', who: ['ذكر · 42 سنة', 'Male · 42 y'], sex: 'm', d: 6, t: '15:20', st: 'done', gc: 'GC-09', mode: 'tele', fn: { stage: 0 }, linked: [], sum: ['حامل لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0481', res: 'RES-20481', test: 'premarital', cond: 'scd', find: 'carrier', who: ['أنثى · 26 سنة', 'Female · 26 y'], sex: 'f', d: 15, t: '12:05', st: 'done', gc: 'GC-07', mode: 'tele', fn: { stage: 3 }, linked: [], sum: ['حاملة لصفة فقر الدم المنجلي · HbAS', 'Sickle cell trait · HbAS'] },
    { fam: 'FAM-0484', res: 'RES-20484', test: 'cardiag', cond: 'bt', find: 'carrier', who: ['ذكر · 33 سنة', 'Male · 33 y'], sex: 'm', d: 4, t: '13:40', st: 'done', gc: 'GC-04', mode: 'inperson', fn: { stage: 0 }, linked: [], sum: ['حامل لصفة الثلاسيميا بيتا · HbA2 5.4%', 'β-thalassaemia trait · HbA2 5.4%'] }
  ];
  BASE.forEach(function (r, i) { r.b = ['b1', 'b2', 'b3'][i % 3]; });
  var COUNS = [
    { id: 'GC-02', b: 'b1', wk: 14, cap: 18, next: ['اليوم 13:30', 'Today 13:30'], modes: 'both' },
    { id: 'GC-04', b: 'b2', wk: 17, cap: 18, next: ['غدًا 09:00', 'Tomorrow 09:00'], modes: 'both' },
    { id: 'GC-07', b: 'b1', wk: 21, cap: 18, next: ['الأحد 10:30', 'Sunday 10:30'], modes: 'tele' },
    { id: 'GC-09', b: 'b3', wk: 9, cap: 18, next: ['اليوم 15:00', 'Today 15:00'], modes: 'both' },
    { id: 'GC-11', b: 'b2', wk: 12, cap: 18, next: ['اليوم 11:45', 'Today 11:45'], modes: 'inperson' }
  ];
  var LAB_COUNS = [
    { id: 'GC-21', b: 'b1', wk: 11, cap: 16, next: ['اليوم 14:00', 'Today 14:00'], modes: 'tele' },
    { id: 'GC-22', b: 'b1', wk: 8, cap: 16, next: ['غدًا 10:00', 'Tomorrow 10:00'], modes: 'tele' }
  ];
  function counsellors() {
    if (isLab()) return LAB_COUNS;
    var list = state.type === 'hospital' ? COUNS.slice(0, 3) : COUNS;
    return list.filter(function (c) { return !hasBr() || state.branch === 'all' || c.b === state.branch; });
  }

  var state = { type: loadType(), branch: 'all', rf: { test: 'all', cond: 'all', status: 'all', branch: 'all' }, pf: { q: '', cond: 'all', fn: 'all' },
    patient: 'FAM-0427', board: null, drawer: null, ret: { res: 'policy', link: '180', log: '5' }, letterCond: 'bt', cf: { type: 'all', status: 'all' },
    viewAs: 'desk', audit: [], cw: {}, rperiod: '6m', confirm: false, dsrType: 'access' };
  // working copies (in memory; the demo starts fresh on each load)
  var ROWS = BASE.map(function (r) { var c = JSON.parse(JSON.stringify(r)); return c; });
  state.dsr = [
    { id: 'DSR-031', type: 'access', ref: 'FAM-0442', recv: '2026-11-23', st: 'open' },
    { id: 'DSR-030', type: 'correction', ref: 'FAM-0455', recv: '2026-11-19', st: 'progress' },
    { id: 'DSR-029', type: 'deletion', ref: ['قريب سجّل بنفسه', 'Relative who registered himself'], recv: '2026-11-12', st: 'progress' },
    { id: 'DSR-028', type: 'withdrawal', ref: 'FAM-0458', recv: '2026-11-10', st: 'done' }
  ];
  function rows() {
    return ROWS.filter(function (r) { return !(isLab() && r.test === 'newborn') && (!hasBr() || state.branch === 'all' || r.b === state.branch); });
  }
  function row(fam) { return ROWS.filter(function (r) { return r.fam === fam; })[0]; }
  function ago(d, t) {
    if (d === 0) return L('اليوم ' + (t || ''), 'Today ' + (t || ''));
    if (d === 1) return L('أمس', 'Yesterday');
    if (d === 2) return L('منذ يومين', '2 days ago');
    return L('منذ ' + d + (d <= 10 ? ' أيام' : ' يومًا'), d + ' days ago');
  }
  function stamp() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function log(roleAr, roleEn, actAr, actEn, rec, scope) { state.audit.unshift([stamp(), roleAr, roleEn, actAr, actEn, rec, scope]); }

  /* family notification pathway (spec §4) */
  var STAGES = [
    ['الموافقة مسجّلة', 'Consent recorded', 'موافقة مكتوبة، اختيارية، قابلة للسحب', 'Written, optional, withdrawable'],
    ['الأدوار المعنية', 'Roles concerned', 'تُحسب تلقائيًا · أدوار فقط', 'Computed · roles only'],
    ['رسالة التوعية والرابط الخاص', 'Awareness message and private link', 'بلا اسم ولا نتيجة ولا عرض', 'No name, no result, no offer'],
    ['تسلّمها المريض أو شاركها', 'Given to or shared by the patient', 'المريض وحده يقرّر هل يرسلها', 'The patient alone decides whether to send it'],
    ['أقارب وافقوا بأنفسهم', 'Relatives who consented themselves', 'عدد فقط · دون هوية', 'A count only · no identities'],
    ['فُحصوا خلال 90 يومًا', 'Tested within 90 days', 'من أول نتيجة في الأسرة', 'Of the first result in the family']
  ];
  var SHARE = { whatsapp: ['أرسل رسالة بكلماته بنفسه', 'Sent a message in his own words himself'], sms: ['أرسلتها سمات برسالة نصية إلى رقم أدخله', 'Sent by SIMAT by SMS to a number he entered'], copy: ['أرسلتها سمات إلى رقم أدخله', 'Sent by SIMAT to a number he entered'], printed: ['تسلّم نسخة مطبوعة للاطلاع', 'Received a printed copy to read'] };
  // roles concerned in the first round (first- and second-degree relatives), as js/roletree.js labels them.
  // First cousins are third-degree (spec §8 cousins rule): not concerned in the first round; the awareness message is offered to them
  // only after their own parent (the patient's aunt or uncle) is found to carry the trait (stepwise cascade).
  var ROLE_EXT = { fa: ['الأب', 'Father'], mo: ['الأم', 'Mother'], sb: ['الإخوة والأخوات', 'Siblings'], un: ['الأعمام والعمات', 'Paternal aunts & uncles'], ma: ['الأخوال والخالات', 'Maternal aunts & uncles'] };
  var ROLE_NEXT = { c1: ['أبناء العمومة', 'Paternal cousins'], c2: ['أبناء الخؤولة', 'Maternal cousins'] };
  var COUSINS = ['أبناء العمومة والخؤولة (الدرجة الثالثة)', 'First cousins (third degree)'];
  var COUSIN_WHEN = ['فقط بعد أن يتبيّن أن والدهم أو والدتهم (عمّ المريض أو عمّته أو خاله أو خالته) يحمل الصفة', 'only after their own parent (the patient’s aunt or uncle) is found to carry the trait'];
  var ROLE_PAR = { sb: ['الأبناء الآخرون', 'Other children'], un: ['إخوة الأب وأخواته', 'Father’s siblings'], ma: ['إخوة الأم وأخواتها', 'Mother’s siblings'] };
  function roleMap(r) { return r.test === 'newborn' ? ROLE_PAR : ROLE_EXT; }
  function rolesList(r) { var m = roleMap(r); return Object.keys(m).map(function (k) { return L(m[k][0], m[k][1]); }).join(' · '); }
  // the separate "next step" line for first cousins (only where the tree shows them: not for the newborn parents' layout)
  function nextStep(r) { return r.test === 'newborn' ? '' : L('خطوة لاحقة: ' + COUSINS[0] + '، ' + COUSIN_WHEN[0], 'Next step: ' + COUSINS[1].replace('First', 'first') + ', ' + COUSIN_WHEN[1]); }
  function rolesBlock(r) { var n = nextStep(r); return rolesList(r) + (n ? '<br><span class="pc-next-line">' + n + '</span>' : ''); }

  /* ======================= NAV ======================= */
  var ROUTES = [
    ['g', 'العمل اليومي', 'Daily work'],
    ['overview', 'نظرة عامة', 'Overview', 'chart'],
    ['results', 'صندوق النتائج', 'Results inbox', 'inbox'],
    ['patients', 'المرضى والأسر', 'Patients and families', 'family'],
    ['notification', 'إبلاغ الأسرة', 'Family notification', 'message'],
    ['counselling', 'خدمة الاستشارة', 'Counselling service', 'chat'],
    ['g', 'الإعداد', 'Configure'],
    ['conditions', 'الحالات والفحوص', 'Conditions and tests', 'layers'],
    ['integrations', 'الربط بالأنظمة', 'Integrations', 'plug'],
    ['reports', 'التقارير', 'Reports', 'report'],
    ['g', 'الحوكمة', 'Govern'],
    ['consent', 'الموافقات والتدقيق', 'Consent and audit', 'privacy'],
    ['data', 'البيانات والامتثال', 'Data and compliance', 'shield'],
    ['settings', 'الإعدادات', 'Settings', 'sliders']
  ];
  function route() { var h = (location.hash || '').replace('#', ''); return ROUTES.some(function (r) { return r[0] === h; }) ? h : 'overview'; }
  function renderNav() {
    var cur = route();
    document.getElementById('pc-nav').innerHTML = ROUTES.map(function (r) {
      if (r[0] === 'g') return '<div class="grp">' + L(r[1], r[2]) + '</div>';
      return '<a href="#' + r[0] + '" id="pc-nav-' + r[0] + '"' + (r[0] === cur ? ' aria-current="page"' : '') + '>' + ic(r[3]) + L(r[1], r[2]) + '</a>';
    }).join('');
  }
  function renderTop() {
    var t = TY();
    document.getElementById('pc-who').innerHTML = '<span class="av" aria-hidden="true">GL</span><div><div class="nm">' + L('رئيسة خدمة الوراثة', 'Genetics service lead') + '</div><div class="rl">' + pname() + ' · ' + L('دخول عبر نفاذ (محاكاة)', 'signed in via Nafath (simulated)') + '</div></div>';
    document.getElementById('pc-type').innerHTML = Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === state.type ? ' selected' : '') + '>' + T(TYPES[k].ar, TYPES[k].en) + '</option>'; }).join('');
    var b = document.getElementById('pc-branch');
    if (hasBr()) {
      b.hidden = false;
      b.innerHTML = '<option value="all">' + T('كل ' + t.unit[0], 'All ' + t.unit[1].toLowerCase()) + '</option>' + Object.keys(t.branches).map(function (k) { return '<option value="' + k + '"' + (k === state.branch ? ' selected' : '') + '>' + T(t.branches[k][0], t.branches[k][1]) + '</option>'; }).join('');
    } else { b.hidden = true; b.innerHTML = ''; }
  }

  /* ======================= SHARED VIEW HELPERS ======================= */
  function head(ar, en, subAr, subEn, extra) {
    return '<div class="cx-head"><div><h1>' + L(ar, en) + '</h1>' + (subAr ? '<p>' + L(subAr, subEn) + '</p>' : '') + '</div>' + (extra || '') + '</div>';
  }
  function panel(titleAr, titleEn, body, opts) {
    opts = opts || {};
    return '<section class="panel ' + (opts.cls || '') + '"' + (opts.id ? ' id="' + opts.id + '"' : '') + '><div class="panel-h"><div><h2>' + L(titleAr, titleEn) + '</h2>' + (opts.subAr ? '<div class="sub">' + L(opts.subAr, opts.subEn) + '</div>' : '') + '</div><div class="row" style="gap:8px">' + (opts.right || '') + (opts.noIllus ? '' : ILLUS) + '</div></div>' + body + '</section>';
  }
  function sel(id, map, cur, allAr, allEn, labelAr, labelEn) {
    return '<label for="' + id + '">' + L(labelAr, labelEn) + '<select class="cx-select" id="' + id + '"><option value="all">' + T(allAr, allEn) + '</option>' + Object.keys(map).map(function (k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + T(map[k][0], map[k][1]) + '</option>'; }).join('') + '</select></label>';
  }
  function spark(vals, color) {
    var w = 160, h = 34, mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), rg = (mx - mn) || 1;
    var pts = vals.map(function (v, i) { return [i * (w - 8) / (vals.length - 1) + 4, h - 5 - (v - mn) / rg * (h - 12)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    var e = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + 'L' + e[0] + ' ' + h + 'L' + pts[0][0] + ' ' + h + 'Z" fill="' + color + '" opacity=".1"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="3.5" fill="' + color + '" stroke="#fff" stroke-width="2"/></svg>';
  }
  var WEEKS = (function () { var o = [], d = new Date(2026, 8, 7); for (var i = 0; i < 12; i++) { o.push(new Date(d.getTime() + i * 7 * 864e5)); } return o; })();
  var MAR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var MEN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function wlab(i) { var d = WEEKS[i]; return d.getDate() + ' ' + T(MAR[d.getMonth()], MEN[d.getMonth()]); }
  function trend() {
    var f = scale(), rec = [38, 41, 36, 44, 40, 47, 43, 49, 45, 52, 48, 50], done = [22, 25, 24, 28, 27, 31, 30, 34, 33, 37, 36, 39], rel = [3, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 11];
    return rec.map(function (v, i) { return { rec: v * f, done: done[i] * f, rel: rel[i] * f }; });
  }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))); var m = Math.ceil(v / p); m = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10; return m * p; }
  function lineChart(data) {
    var narrow = window.innerWidth < 700, W = narrow ? 420 : 760, H = narrow ? 240 : 270, pl = 40, pr = narrow ? 44 : 70, pt = 14, pb = 32;
    var mx = niceMax(Math.max.apply(null, data.map(function (d) { return d.rec; })) * 1.05);
    function X(i) { return pl + i * (W - pl - pr) / (data.length - 1); }
    function Yv(v) { return pt + (1 - v / mx) * (H - pt - pb); }
    var g = '';
    for (var k = 0; k <= 4; k++) { var v = mx * k / 4; g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Yv(v) + '" y2="' + Yv(v) + '" stroke="var(--grid)"/><text x="' + (pl - 8) + '" y="' + (Yv(v) + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; }
    data.forEach(function (d, i) { if (i % (narrow ? 4 : 2) === 0 || i === data.length - 1) g += '<text x="' + X(i) + '" y="' + (H - 9) + '" text-anchor="middle">' + wlab(i) + '</text>'; });
    function path(key) { return data.map(function (d, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Yv(d[key]).toFixed(1); }).join(''); }
    var last = data[data.length - 1], cols = { rec: 'var(--chart-1)', done: 'var(--chart-2)', rel: 'var(--chart-3)' };
    var lines = '<path d="' + path('rec') + 'L' + X(data.length - 1) + ' ' + Yv(0) + 'L' + X(0) + ' ' + Yv(0) + 'Z" fill="var(--chart-1)" opacity=".08"/>';
    ['rec', 'done', 'rel'].forEach(function (k) { lines += '<path d="' + path(k) + '" fill="none" stroke="' + cols[k] + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + X(11) + '" cy="' + Yv(last[k]) + '" r="4.5" fill="' + cols[k] + '" stroke="#fff" stroke-width="2"/><text class="lbl" x="' + (X(11) + 10) + '" y="' + (Yv(last[k]) + 4) + '">' + fmt(last[k]) + '</text>'; });
    var w = (W - pl - pr) / (data.length - 1);
    var hits = data.map(function (d, i) {
      var tip = '<b>' + T('أسبوع ', 'Week of ') + wlab(i) + '</b><br>' + T('نتائج مستلمة', 'Results received') + ': ' + fmt(d.rec) + '<br>' + T('استشارات مكتملة', 'Counselling completed') + ': ' + fmt(d.done) + '<br>' + T('أقارب فُحصوا', 'Relatives tested') + ': ' + fmt(d.rel);
      return '<rect x="' + (X(i) - w / 2) + '" y="' + pt + '" width="' + w + '" height="' + (H - pt - pb) + '" fill="transparent" data-tip="' + S.esc(tip) + '"/>';
    }).join('');
    return '<div class="chart-wrap"><svg class="chart" id="pc-trend" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + T('اتجاه أسبوعي لآخر 12 أسبوعًا', 'Weekly trend, last 12 weeks') + '">' + g + lines + hits + '</svg></div>';
  }

  /* ======================= 1. OVERVIEW ======================= */
  var V = {};
  function headline() {
    var f = scale(), reg = Math.max(1, Math.round(31 * f)), tested = Math.round(reg * .58);
    return '<div class="pc-headline" id="pc-headline" data-theme="dark"><div class="v">' + tested + ' <small>/ ' + reg + '</small></div><div><span class="tag">' + L('المؤشر الرئيس', 'Headline measure') + '</span><div class="k">' + L('أقارب وافقوا بأنفسهم وفُحصوا خلال 90 يومًا من أول نتيجة في الأسرة', 'Relatives who consented themselves and were tested within 90 days of the first result in the family') + '</div><div class="s">' + L('آخر 90 يومًا · ' + pct(tested / reg) + ' ممن سجّلوا · الفحص في أي مختبر مرخّص · بيانات توضيحية', 'Last 90 days · ' + pct(tested / reg) + ' of those who registered · tested at any licensed laboratory · illustrative data') + '</div></div></div>';
  }
  function queue() {
    var items = [];
    rows().forEach(function (r) {
      if (r.st === 'received' && !r.gc) items.push(['hi', 'user', 'إسناد مستشار للنتيجة ' + r.res, 'Assign a counsellor to ' + r.res, L(COND[r.cond][0], COND[r.cond][1]) + ' · ' + ago(r.d, r.t), 'res', r.res, 'إسناد', 'Assign']);
      else if (r.st === 'explained') items.push(['', 'calendar', (isLab() ? 'إحالة ' + r.fam + ' إلى العيادة المتعاقدة' : 'عرض موعد استشارة على ' + r.fam), (isLab() ? 'Refer ' + r.fam + ' to the contracted clinic' : 'Offer a counselling slot to ' + r.fam), L('شُرحت النتيجة في البوابة · ', 'Result explained in the portal · ') + ago(r.d, r.t), 'res', r.res, 'فتح', 'Open']);
      else if (r.st === 'done' && r.fn.stage === 0 && !r.fn.declined && !r.fn.withdrawn) items.push(['', 'family', 'سؤال المريض عن إبلاغ أسرته (اختياري) · ' + r.fam, 'Ask the patient about family notification (optional) · ' + r.fam, L('اكتملت الاستشارة · القرار للمريض', 'Counselling done · the patient decides'), 'fn', r.fam, 'فتح', 'Open']);
      else if (r.fn.stage === 1 && !r.fn.withdrawn) items.push(['', 'family', 'حساب الأدوار المعنية · ' + r.fam, 'Compute the roles concerned · ' + r.fam, L('الموافقة المكتوبة مسجّلة', 'Written consent recorded'), 'fn', r.fam, 'فتح', 'Open']);
      else if (r.fn.stage === 2 && !r.fn.withdrawn) items.push(['', 'report', 'تجهيز رسالة التوعية والرابط الخاص · ' + r.fam, 'Prepare the awareness message and private link · ' + r.fam, L('الموافقة مسجّلة · الأدوار محسوبة', 'Consent recorded · roles computed'), 'fn', r.fam, 'فتح', 'Open']);
      else if (r.fn.stage === 3 && !r.fn.withdrawn) items.push(['', 'printer', 'الرسالة جاهزة لتسليمها إن طلب المريض نسخة مطبوعة · ' + r.fam, 'Letter ready to hand over if the patient asks for a printed copy · ' + r.fam, L('وترسلها سمات إلى الأرقام التي يُدخلها المريض في بوابته', 'SIMAT sends it to the numbers the patient enters in his portal'), 'fn', r.fam, 'فتح', 'Open']);
    });
    if (!items.length) return '<p class="pc-empty">' + L('لا مهام مفتوحة في هذا النطاق.', 'No open tasks in this scope.') + '</p>';
    return '<ul class="pc-queue" id="pc-queue">' + items.slice(0, 7).map(function (q) {
      return '<li class="' + q[0] + '">' + ic(q[1]) + '<div><div class="t">' + L(q[2], q[3]) + '</div><div class="s">' + q[4] + '</div></div><button type="button" class="cbtn sm" data-act="' + (q[5] === 'res' ? 'open-res' : 'open-fn') + '" data-id="' + q[6] + '">' + L(q[7], q[8]) + '</button></li>';
    }).join('') + '</ul>';
  }
  V.overview = function () {
    var f = scale(), td = trend(), R = rows();
    var today = R.filter(function (r) { return r.d === 0; }).length;
    var await_ = R.filter(function (r) { return r.st === 'received'; }).length;
    function n(v) { return Math.max(0, Math.round(v * f)); }
    var kp = [
      ['نتائج جديدة من نظام المختبر', 'New results from the lab system', Math.max(today, n(6)), [4, 6, 5, 7, 5, 8, 6], 'var(--chart-1)', 'pc-k-new'],
      ['بانتظار الشرح في البوابة', 'Awaiting explanation in the portal', Math.max(await_, n(4)), [5, 4, 6, 3, 4, 5, 4], 'var(--chart-2)', 'pc-k-await'],
      [isLab() ? 'إحالات محجوزة لدى العيادة المتعاقدة' : 'جلسات استشارة محجوزة', isLab() ? 'Referrals booked at the contracted clinic' : 'Counselling sessions booked', n(7), [5, 6, 6, 7, 6, 8, 7], 'var(--chart-1)', 'pc-k-booked'],
      ['جلسات مكتملة', 'Sessions completed', n(5), [3, 4, 4, 5, 4, 6, 5], 'var(--chart-1)', 'pc-k-done'],
      ['موافقات إبلاغ الأسرة', 'Family-notification consents', n(2), [1, 2, 1, 2, 2, 3, 2], 'var(--chart-3)', 'pc-k-consent'],
      ['رسائل أسرة جُهّزت', 'Awareness messages prepared', n(2), [1, 1, 2, 2, 1, 3, 2], 'var(--chart-3)', 'pc-k-letters'],
      ['أقارب وافقوا بأنفسهم', 'Relatives who consented themselves', n(3), [1, 2, 2, 3, 2, 4, 3], 'var(--chart-3)', 'pc-k-reg'],
      ['فُحصوا خلال 90 يومًا', 'Tested within 90 days', n(2), [1, 1, 2, 2, 2, 3, 2], 'var(--chart-3)', 'pc-k-t90']
    ];
    var kpis = '<div class="kpis" id="pc-kpis">' + kp.map(function (k) {
      return '<div class="kpi" id="' + k[5] + '"><span class="k">' + L(k[0], k[1]) + '</span><span class="v">' + fmt(k[2]) + '</span><span class="d">' + L('اليوم', 'Today') + '</span>' + spark(k[3], k[4]) + '</div>';
    }).join('') + '</div>';
    var legend = '<div class="legend"><span><i style="background:var(--chart-1)"></i>' + L('نتائج مستلمة', 'Results received') + '</span><span><i style="background:var(--chart-2)"></i>' + L('استشارات مكتملة', 'Counselling completed') + '</span><span><i style="background:var(--chart-3)"></i>' + L('أقارب فُحصوا', 'Relatives tested') + '</span></div>';
    var tbl = '<details class="data-table"><summary>' + L('عرض البيانات كجدول', 'View as table') + '</summary><div class="tbl-wrap"><table class="ct"><thead><tr><th>' + L('الأسبوع', 'Week') + '</th><th class="n">' + L('نتائج مستلمة', 'Results received') + '</th><th class="n">' + L('استشارات مكتملة', 'Counselling completed') + '</th><th class="n">' + L('أقارب فُحصوا', 'Relatives tested') + '</th></tr></thead><tbody>' +
      td.map(function (d, i) { return '<tr><td>' + wlab(i) + '</td><td class="n">' + fmt(d.rec) + '</td><td class="n">' + fmt(d.done) + '</td><td class="n">' + fmt(d.rel) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    var scopeTxt = hasBr() && state.branch !== 'all' ? T(TY().branches[state.branch][0], TY().branches[state.branch][1]) : T(TY().nameAr, TY().nameEn);
    var illN = /المثال|Mithal/.test(scopeTxt) ? [' (اسم توضيحي)', ' (illustrative name)'] : ['', ''];
    return head('نظرة عامة', 'Overview', 'اليوم لدى ' + scopeTxt + illN[0] + ' · من النتيجة إلى الاستشارة وإبلاغ الأسرة باختيار المريض', 'Today at ' + scopeTxt + illN[1] + ' · from result to counselling and patient-chosen family notification', ILLUS) +
      headline() + kpis +
      '<div class="cx-grid">' +
      panel('الاتجاه الأسبوعي', 'Weekly trend', legend + lineChart(td) + tbl, { cls: 'span-7', id: 'pc-trend-panel', subAr: 'آخر 12 أسبوعًا', subEn: 'Last 12 weeks' }) +
      panel('قائمة العمل', 'Work queue', queue(), { cls: 'span-5', id: 'pc-queue-panel', subAr: 'ما ينتظر إجراءً من فريق المنشأة', subEn: 'What is waiting for the provider’s team' }) +
      '</div>';
  };

  /* ======================= 2. RESULTS INBOX ======================= */
  function resFiltered() {
    var f = state.rf;
    return rows().filter(function (r) { return (f.test === 'all' || r.test === f.test) && (f.cond === 'all' || r.cond === f.cond) && (f.status === 'all' || r.st === f.status) && (f.branch === 'all' || r.b === f.branch); })
      .sort(function (a, b) { return a.d - b.d || (b.t < a.t ? -1 : 1); });
  }
  V.results = function () {
    var testMap = {}; Object.keys(TESTS).forEach(function (k) { if (!(isLab() && k === 'newborn')) testMap[k] = TESTS[k]; });
    var stMap = {}; FLOW.forEach(function (k) { stMap[k] = rst(k); });
    var brMap = TY().branches || null;
    var filters = '<div class="frow" id="pc-res-filters">' + sel('pc-rf-test', testMap, state.rf.test, 'كل الفحوص', 'All tests', 'نوع الفحص', 'Test type') + sel('pc-rf-cond', COND, state.rf.cond, 'كل الحالات', 'All conditions', 'الحالة', 'Condition') + sel('pc-rf-status', stMap, state.rf.status, 'كل المراحل', 'All stages', 'المرحلة', 'Stage') + (brMap ? sel('pc-rf-branch', brMap, state.rf.branch, 'الكل', 'All', 'الفرع', 'Branch') : '') + '</div>';
    var list = resFiltered();
    var tbl = '<div class="tbl-wrap"><table class="ct" id="pc-res-table"><thead><tr><th>' + L('رقم النتيجة', 'Result') + '</th><th>' + L('رمز الأسرة', 'Family code') + '</th><th>' + L('الفحص', 'Test') + '</th><th>' + L('الحالة', 'Condition') + '</th><th>' + L('النتيجة', 'Finding') + '</th>' + (hasBr() ? '<th>' + L('الفرع', 'Branch') + '</th>' : '') + '<th>' + L('الاستلام', 'Received') + '</th><th>' + L('المرحلة', 'Stage') + '</th><th>' + L('المستشار', 'Counsellor') + '</th></tr></thead><tbody>' +
      (list.length ? list.map(function (r) {
        var s = rst(r.st), fd = FIND[r.find];
        return '<tr class="click" data-res="' + r.res + '" tabindex="0"><td class="id">' + r.res + '</td><td class="id">' + r.fam + '</td><td>' + L(TESTS[r.test][0], TESTS[r.test][1]) + '</td><td>' + L(COND[r.cond][0], COND[r.cond][1]) + '</td><td><span class="chip ' + fd[2] + '">' + L(fd[0], fd[1]) + '</span></td>' + (hasBr() ? '<td>' + bname(r.b) + '</td>' : '') + '<td>' + ago(r.d, r.t) + '</td><td><span class="chip ' + s[2] + '">' + L(s[0], s[1]) + '</span></td><td class="id">' + (r.gc || '—') + '</td></tr>';
      }).join('') : '<tr><td colspan="9">' + L('لا نتائج تطابق هذه المرشحات.', 'No results match these filters.') + '</td></tr>') + '</tbody></table></div>';
    var flow = '<div class="chain" aria-label="' + T('مسار النتيجة', 'Result flow') + '">' + FLOW.map(function (k, i) { var s = rst(k); return (i ? '<span class="sep">›</span>' : '') + '<span class="st">' + (i + 1) + ' · ' + L(s[0], s[1]) + '</span>'; }).join('') + '</div>';
    return head('صندوق النتائج', 'Results inbox', 'نتائج الفحوص الوراثية التي أُجريت لدى المنشأة، تصل من ' + TY().sysAr + ' (محاكاة)', 'Genetic test results performed at the provider, arriving from the ' + TY().sysEn + ' (simulated)', ILLUS) +
      '<div class="cx-grid">' + panel('النتائج الواردة', 'Incoming results', flow + filters + tbl, { cls: 'span-12', id: 'pc-results-panel', subAr: 'عدد النتائج المعروضة: ' + list.length + ' · اختر صفًا لفتح النتيجة', subEn: 'Number of results shown: ' + list.length + ' · select a row to open it', right: SIM }) + '</div>';
  };
  function resDrawer(id) {
    var r = ROWS.filter(function (x) { return x.res === id; })[0]; if (!r) return null;
    var idx = FLOW.indexOf(r.st);
    var chain = '<div class="chain" id="pc-res-flow">' + FLOW.map(function (k, i) { var s = rst(k), cls = i < idx ? 'done' : i === idx ? (k === 'done' ? 'done' : 'now') : ''; return (i ? '<span class="sep">›</span>' : '') + '<span class="st ' + cls + '">' + (cls === 'done' ? ic('check').replace('<svg', '<svg style="width:12px;height:12px"') : '') + L(s[0], s[1]) + '</span>'; }).join('') + '</div>';
    var kv = '<dl class="kv"><dt>' + L('رمز الأسرة', 'Family code') + '</dt><dd class="mono">' + r.fam + '</dd><dt>' + L('المريض', 'Patient') + '</dt><dd>' + L(r.who[0], r.who[1]) + ' · ' + L('رقم الملف لدى المنشأة', 'provider file no.') + ' <span class="mono">MRN-' + r.res.slice(4) + '</span></dd><dt>' + L('الفحص', 'Test') + '</dt><dd>' + L(TESTS[r.test][0], TESTS[r.test][1]) + '</dd><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + L(COND[r.cond][0], COND[r.cond][1]) + '</dd><dt>' + L('ملخص النتيجة', 'Result summary') + '</dt><dd>' + L(r.sum[0], r.sum[1]) + '</dd><dt>' + L('المصدر', 'Source') + '</dt><dd>' + L(TY().sysAr, TY().sysEn) + ' ' + SIM + '</dd><dt>' + L('الاستلام', 'Received') + '</dt><dd>' + ago(r.d, r.t) + '</dd>' + (hasBr() ? '<dt>' + L('الفرع', 'Branch') + '</dt><dd>' + bname(r.b) + '</dd>' : '') + '</dl>';
    var opts = counsellors().map(function (c) { return '<option value="' + c.id + '"' + (c.id === r.gc ? ' selected' : '') + '>' + c.id + ' · ' + T(c.next[0], c.next[1]) + '</option>'; }).join('');
    var assign = '<div class="pc-form"><label for="pc-assign">' + L(isLab() ? 'مستشار العيادة المتعاقدة' : 'المستشار الوراثي', isLab() ? 'Contracted clinic counsellor' : 'Genetic counsellor') + '<select class="cx-select" id="pc-assign">' + (r.gc ? '' : '<option value="">' + T('اختر مستشارًا', 'Choose a counsellor') + '</option>') + opts + '</select></label><button type="button" class="cbtn" data-act="assign" data-id="' + r.res + '" id="pc-assign-btn">' + ic('user') + L('إسناد', 'Assign') + '</button></div>';
    var acts = '<div class="pc-acts" id="pc-res-acts">' +
      '<a class="cbtn" href="clinical.html#tab-1" id="pc-open-clinical">' + ic('stethoscope') + L('فتح في مساحة العمل السريرية', 'Open in the clinical workspace') + '</a>' +
      (r.st === 'received' ? '<button type="button" class="cbtn" data-act="portal-notice" data-id="' + r.res + '">' + ic('message') + L('إشعار المريض بأن النتيجة في بوابته', 'Notify the patient that the result is in his portal') + '</button>' : '') +
      (r.st !== 'done' ? '<button type="button" class="cbtn primary" data-act="offer-slot" data-id="' + r.res + '" id="pc-offer-slot">' + ic('calendar') + L(isLab() ? 'إحالة إلى العيادة المتعاقدة عبر عيادة الاستشارة عن بُعد' : 'عرض موعد في عيادة الاستشارة عن بُعد', isLab() ? 'Refer to the contracted clinic via the tele-clinic' : 'Offer a tele-clinic slot') + '</button>' : '') +
      '<a class="cbtn" href="telehealth.html#today">' + ic('phone') + L('فتح عيادة الاستشارة عن بُعد', 'Open the tele-clinic') + '</a>' +
      (r.st === 'done' ? '<button type="button" class="cbtn" data-act="open-fn" data-id="' + r.fam + '">' + ic('family') + L('مسار إبلاغ الأسرة', 'Family-notification pathway') + '</button>' : '') +
      '<a class="cbtn" id="pc-open-rd" href="result-desk.html#from=' + r.res + '&cond=' + r.cond + '&find=' + (r.find === 'affected' ? 'affected' : 'carrier') + '">' + ic('users') + L('فتح في مكتب النتائج', 'Open in the result desk') + '</a></div>' +
      '<p class="pc-note">' + L('لا يُرسَل عرض الموعد إلا إلى المريض نفسه في بوابته. التكلفة أو التغطية التأمينية تظهر له قبل الحجز.', 'The slot offer goes only to the patient, in his portal. Cost or insurance cover is shown to him before booking.') + '</p>';
    return { title: L('النتيجة ', 'Result ') + '<span class="mono">' + r.res + '</span>', kicker: L(COND[r.cond][0], COND[r.cond][1]) + ' · ' + L(TESTS[r.test][0], TESTS[r.test][1]),
      body: chain + kv + '<h3>' + L('الإجراءات التالية', 'Next actions') + '</h3>' + assign + acts };
  }

  /* ======================= 3. PATIENTS AND FAMILIES ======================= */
  function treeSpec(r) {
    if (r.test === 'newborn') return { layout: 'parents', meSub: ['الوالدان', 'Parents'], child: ['المولود', 'Newborn'], childSub: [r.sum[0].replace('فحص حديثي الولادة: ', ''), r.sum[1].replace('Newborn screening: ', '')], meKey: ['الوالدان (المريضان)', 'The parents (patients)'] };
    var sub = [FIND[r.find][0], FIND[r.find][1]];
    if (r.test === 'premarital') return { layout: 'ext', meSub: sub, partner: r.sex === 'm' ? ['الخطيبة', 'Fiancée'] : ['الخطيب', 'Fiancé'], partnerSub: ['ضمن فحص ما قبل الزواج', 'in premarital screening'] };
    return { layout: 'ext', meSub: sub };
  }
  var MARK = '<svg viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="#FFFBEA" stroke="#E0BE3A" stroke-width="2"/><circle cx="20" cy="6" r="5.5" fill="#00717A"/><path d="M17.6 6l1.6 1.6 3-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
  function treeHtml(r) {
    var R = window.SIMAT_ROLETREE;
    if (!R) return '<p class="pc-note">' + L('تعذّر عرض الشجرة.', 'The tree could not be drawn.') + '</p>';
    var box = document.createElement('div'); box.innerHTML = R.render(treeSpec(r), lang());
    // keep the shared renderer's drawing, replace its legend with the provider wording (spec §4)
    Array.prototype.forEach.call(box.querySelectorAll('.rt-key, .rt-note'), function (el) { el.remove(); });
    var svg = box.querySelector('svg.rt'), map = roleMap(r), ar = lang() === 'ar';
    if (svg) r.linked.forEach(function (k) {
      var lab = map[k] && (ar ? map[k][0] : map[k][1]); if (!lab) return;
      var txt = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent === lab; })[0]; if (!txt) return;
      var rect = txt.previousElementSibling; while (rect && rect.tagName.toLowerCase() !== 'rect') rect = rect.previousElementSibling; if (!rect) return;
      var x = +rect.getAttribute('x'), y = +rect.getAttribute('y'), w = +rect.getAttribute('width'), cx = ar ? x + w - 2 : x + 2, cy = y + 2;
      var ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'pc-linked'); g.setAttribute('data-role', k);
      g.innerHTML = '<title>' + S.esc(T('سجّل بنفسه ووافق الطرفان على الربط', 'Registered himself; both consented to linking')) + '</title><circle cx="' + cx + '" cy="' + cy + '" r="13" fill="#00717A" stroke="#fff" stroke-width="2.5"/><path d="M' + (cx - 5.5) + ' ' + cy + 'l3.6 3.6 6.4-6.8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      svg.appendChild(g);
    });
    // first cousins: a distinct "next step" state. If js/roletree.js already marks them (its own class/attribute), keep its drawing;
    // otherwise restyle the boxes here (white fill, dashed gold border, no "concerned" dot). The legend swatch copies whatever is drawn.
    var nxt = null;
    if (svg && r.test !== 'newborn') Object.keys(ROLE_NEXT).forEach(function (k) {
      var lab = ar ? ROLE_NEXT[k][0] : ROLE_NEXT[k][1];
      var txt = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent === lab; })[0]; if (!txt) return;
      var rect = txt.previousElementSibling; while (rect && rect.tagName.toLowerCase() !== 'rect') rect = rect.previousElementSibling; if (!rect) return;
      var marked = /next/i.test((rect.getAttribute('class') || '') + ' ' + Array.prototype.map.call(rect.attributes, function (a) { return /^data-/.test(a.name) ? a.value : ''; }).join(' '));
      if (!marked) {
        var dot = rect.nextElementSibling; if (dot && dot.tagName.toLowerCase() === 'circle') dot.remove();
        rect.setAttribute('fill', '#FFFFFF'); rect.setAttribute('stroke', '#E0BE3A'); rect.setAttribute('stroke-dasharray', '3 4');
        rect.setAttribute('class', ((rect.getAttribute('class') || '') + ' pc-next').trim());
      }
      rect.setAttribute('data-pc-state', 'next');
      var mk = rect.nextElementSibling; mk = mk && mk.tagName.toLowerCase() === 'circle' ? mk : null;
      if (!nxt) nxt = { fill: rect.getAttribute('fill') || '#FFFFFF', stroke: rect.getAttribute('stroke') || '#E0BE3A', dash: !!rect.getAttribute('stroke-dasharray'), dot: mk ? [mk.getAttribute('fill') || '#FFFFFF', mk.getAttribute('stroke') || 'none'] : null };
    });
    var k = function (fill, stroke, dash, a, e) { return '<span><svg viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/></svg>' + L(a, e) + '</span>'; };
    var key = '<div class="pc-key">' + k('#103500', '#103500', 0, r.test === 'newborn' ? 'الوالدان (المريضان)' : 'المريض', r.test === 'newborn' ? 'The parents (patients)' : 'The patient') +
      '<span><svg viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="#FFFBEA" stroke="#E0BE3A" stroke-width="2"/><circle cx="' + (ar ? 6 : 20) + '" cy="6" r="3.5" fill="#EFBF04"/></svg>' + L('دور معنيّ · المريض يقرّر هل ترسل له سمات رسالة التوعية', 'Role concerned · the patient decides whether SIMAT sends it the awareness message') + '</span>' +
      (nxt ? '<span id="pc-key-next">' + '<svg viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="' + nxt.fill + '" stroke="' + nxt.stroke + '" stroke-width="2"' + (nxt.dash ? ' stroke-dasharray="3 3"' : '') + '/>' + (nxt.dot ? '<circle cx="' + (ar ? 6 : 20) + '" cy="6" r="3" fill="' + nxt.dot[0] + '" stroke="' + nxt.dot[1] + '" stroke-width="1.5"/>' : '') + '</svg>' + L('خطوة لاحقة · ' + COUSINS[0] + '، ' + COUSIN_WHEN[0], 'Next step · ' + COUSINS[1] + ', ' + COUSIN_WHEN[1]) + '</span>' : '') +
      '<span>' + MARK + L('سجّل بنفسه ووافق الطرفان على الربط', 'Registered himself and both consented to linking') + '</span>' +
      (r.test === 'newborn' ? k('#E3F4F2', '#00717A', 0, 'موضوع النتيجة', 'Subject of the result') : '') + k('#FFFFFF', '#C9D6C4', 1, 'للتوضيح فقط', 'For context only') + '</div>';
    return '<div class="pc-tree" id="pc-tree">' + box.innerHTML + key + '</div>';
  }
  var FNST = function (r) {
    if (r.fn.withdrawn) return ['سُحبت الموافقة · المسار متوقف', 'Consent withdrawn · pathway stopped', 'crit'];
    if (r.fn.declined) return ['اختار المريض عدم الإبلاغ', 'Patient chose not to notify', 'neu'];
    if (r.st !== 'done') return ['بعد الاستشارة', 'After counselling', 'neu'];
    if (!r.fn.stage) return ['بانتظار قرار المريض', 'Awaiting the patient’s decision', 'warn'];
    var s = STAGES[r.fn.stage - 1]; return [s[0], s[1], r.fn.stage >= 5 ? 'ok' : 'teal'];
  };
  V.patients = function () {
    var f = state.pf, q = f.q.trim().toUpperCase();
    var list = rows().filter(function (r) { return (!q || r.fam.indexOf(q) > -1 || r.res.indexOf(q) > -1) && (f.cond === 'all' || r.cond === f.cond); });
    var fnMap = { active: ['مسار قائم', 'Pathway active'], stopped: ['متوقف أو لم يُختر', 'Stopped or not chosen'], linked: ['فيه قريب مسجَّل ومربوط', 'Has a registered, linked relative'] };
    list = list.filter(function (r) { return f.fn === 'all' || (f.fn === 'active' ? r.fn.stage > 0 && !r.fn.withdrawn : f.fn === 'stopped' ? (r.fn.withdrawn || r.fn.declined) : r.linked.length > 0); });
    var filters = '<div class="frow" id="pc-pat-filters"><label for="pc-psearch">' + L('بحث برمز الأسرة', 'Search by family code') + '<input class="cinput sm" id="pc-psearch" dir="ltr" value="' + S.esc(f.q) + '" placeholder="FAM-0427" autocomplete="off"></label>' + sel('pc-pf-cond', COND, f.cond, 'كل الحالات', 'All conditions', 'الحالة', 'Condition') + sel('pc-pf-fn', fnMap, f.fn, 'الكل', 'All', 'إبلاغ الأسرة', 'Family notification') + '</div>';
    var tbl = '<div class="tbl-wrap"><table class="ct" id="pc-pat-table"><thead><tr><th>' + L('رمز الأسرة', 'Family code') + '</th><th>' + L('المريض', 'Patient') + '</th><th>' + L('الحالة', 'Condition') + '</th><th>' + L('الفحص', 'Test') + '</th>' + (hasBr() ? '<th>' + L('الفرع', 'Branch') + '</th>' : '') + '<th>' + L('الاستشارة', 'Counselling') + '</th><th>' + L('إبلاغ الأسرة', 'Family notification') + '</th><th class="n">' + L('أدوار مربوطة', 'Linked roles') + '</th></tr></thead><tbody>' +
      (list.length ? list.map(function (r) {
        var s = rst(r.st), fs = FNST(r);
        return '<tr class="click' + (r.fam === state.patient ? ' sel' : '') + '" data-pat="' + r.fam + '" tabindex="0"><td class="id">' + r.fam + '</td><td>' + L(r.who[0], r.who[1]) + '</td><td>' + L(COND[r.cond][0], COND[r.cond][1]) + '</td><td>' + L(TESTS[r.test][0], TESTS[r.test][1]) + '</td>' + (hasBr() ? '<td>' + bname(r.b) + '</td>' : '') + '<td><span class="chip ' + s[2] + '">' + L(s[0], s[1]) + '</span></td><td><span class="chip ' + fs[2] + '">' + L(fs[0], fs[1]) + '</span></td><td class="n">' + r.linked.length + '</td></tr>';
      }).join('') : '<tr><td colspan="8">' + L('لا مرضى يطابقون البحث.', 'No patients match the search.') + '</td></tr>') + '</tbody></table></div>';
    var r = row(state.patient); if (!r || rows().indexOf(r) < 0) { r = list[0] || rows()[0]; state.patient = r.fam; }
    var fs = FNST(r);
    var kv = '<dl class="kv"><dt>' + L('رمز الأسرة', 'Family code') + '</dt><dd class="mono">' + r.fam + '</dd><dt>' + L('المريض', 'Patient') + '</dt><dd>' + L(r.who[0], r.who[1]) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + L(r.sum[0], r.sum[1]) + '</dd><dt>' + L('الاستشارة', 'Counselling') + '</dt><dd>' + L(rst(r.st)[0], rst(r.st)[1]) + (r.gc ? ' · <span class="mono">' + r.gc + '</span>' : '') + '</dd><dt>' + L('إبلاغ الأسرة', 'Family notification') + '</dt><dd><span class="chip ' + fs[2] + '">' + L(fs[0], fs[1]) + '</span></dd><dt>' + L('أقارب وافقوا بأنفسهم', 'Relatives who consented themselves') + '</dt><dd>' + (r.fn.regs || 0) + ' ' + L('(عدد فقط)', '(a count only)') + '</dd><dt>' + L('الأدوار المعنية في الجولة الأولى', 'Roles concerned in the first round') + '</dt><dd id="pc-pat-roles">' + rolesList(r) + '</dd>' + (nextStep(r) ? '<dt>' + L('خطوة لاحقة', 'Next step') + '</dt><dd id="pc-pat-next">' + L(COUSINS[0] + '، ' + COUSIN_WHEN[0], COUSINS[1] + ', ' + COUSIN_WHEN[1]) + '</dd>' : '') + '<dt>' + L('أدوار فيها قريب مسجَّل ومربوط', 'Roles with a registered, linked relative') + '</dt><dd>' + (r.linked.length ? r.linked.map(function (k) { var m = roleMap(r)[k]; return L(m[0], m[1]); }).join(' · ') : '—') + '</dd></dl>';
    var note = '<div class="note-box" id="pc-no-tree-note">' + ic('privacy') + '<div><b>' + L('لا تُحفظ شجرة أسرة معرَّفة.', 'No identified family tree is kept.') + '</b> ' + L('تظهر الأسرة بالأدوار فقط: لا أسماء ولا أعمار ولا أرقام ولا نتائج للأقارب. لا يوجد سجل لأي قريب إلا إذا سجّل بنفسه، وعندها يكون السجل سجلّه هو، ولا يُربط بملف المريض إلا بموافقة الطرفين عبر رمز الأسرة، ولا يرى أحدهما نتيجة الآخر.', 'The family appears as roles only: no relatives’ names, ages, numbers or results. No record exists for a relative unless he registers himself; that record is his own, it is linked to the patient’s file only if both consent through the family code, and neither sees the other’s result.') + '</div></div>';
    var acts = '<div class="pc-acts"><a class="cbtn" href="clinical.html#tab-1">' + ic('stethoscope') + L('فتح في مساحة العمل السريرية', 'Open in the clinical workspace') + '</a>' + (r.st === 'done' ? '<button type="button" class="cbtn" data-act="open-fn" data-id="' + r.fam + '">' + ic('family') + L('مسار إبلاغ الأسرة', 'Family-notification pathway') + '</button>' : '') + '<button type="button" class="cbtn" data-act="open-res" data-id="' + r.res + '">' + ic('inbox') + L('فتح النتيجة', 'Open the result') + '</button></div>';
    return head('المرضى والأسر', 'Patients and families', 'المرضى الذين وصلت نتائجهم إلى المنشأة، وأسرهم بالأدوار فقط', 'Patients whose results reached the provider, and their families as roles only', ILLUS) +
      note + '<div class="cx-grid">' + panel('المرضى', 'Patients', filters + tbl, { cls: 'span-12', id: 'pc-pat-panel', subAr: 'عدد المرضى المعروضين: ' + list.length + ' · اختر صفًا لعرض الأسرة', subEn: 'Number of patients shown: ' + list.length + ' · select a row to see the family' }) +
      panel('الأسرة بالأدوار · ' + r.fam, 'Family by role · ' + r.fam, treeHtml(r), { cls: 'span-8', id: 'pc-patient-detail', subAr: 'كما يراها المريض والطبيب', subEn: 'As the patient and the clinician see it' }) +
      panel('ملخص المريض', 'Patient summary', kv + acts, { cls: 'span-4', id: 'pc-patient-summary' }) + '</div>';
  };

  /* ======================= 4. FAMILY NOTIFICATION ======================= */
  function fnLane(r) { if (r.fn.withdrawn || r.fn.declined) return 'stop'; return r.fn.stage; }
  V.notification = function () {
    var R = rows().filter(function (r) { return r.st === 'done'; });
    var lanes = STAGES.map(function (s, i) {
      var cards = R.filter(function (r) { return fnLane(r) === i + 1; });
      return '<div class="pc-lane" id="pc-lane-' + (i + 1) + '"><h3><span class="no">' + (i + 1) + '</span><span class="ttl">' + L(s[0], s[1]) + '</span><span class="cnt">' + cards.length + '</span></h3><div class="hint">' + L(s[2], s[3]) + '</div>' +
        (cards.length ? cards.map(card).join('') : '<div class="pc-empty">' + L('لا أحد في هذه المرحلة', 'No one at this stage') + '</div>') + '</div>';
    }).join('');
    var waiting = R.filter(function (r) { return fnLane(r) === 0; }), stopped = R.filter(function (r) { return fnLane(r) === 'stop'; });
    function card(r) {
      var meta = r.fn.stage >= 5 ? L('سجّلوا: ' + r.fn.regs + ' · فُحصوا: ' + r.fn.tested, 'Registered: ' + r.fn.regs + ' · tested: ' + r.fn.tested) : r.fn.stage === 4 ? L(SHARE[r.fn.share][0], SHARE[r.fn.share][1]) : L(TESTS[r.test][0], TESTS[r.test][1]);
      var fs = FNST(r);
      return '<button type="button" class="pc-card' + (state.board === r.fam ? ' sel' : '') + '" data-act="open-fn" data-id="' + r.fam + '"><span class="fc">' + r.fam + '</span><span class="m">' + L(COND[r.cond][0], COND[r.cond][1]) + (hasBr() ? ' · ' + bname(r.b) : '') + '</span><span class="m">' + meta + '</span>' + (fnLane(r) === 'stop' || fnLane(r) === 0 ? '<span class="chip ' + fs[2] + '">' + L(fs[0], fs[1]) + '</span>' : '') + '</button>';
    }
    var pre = '<div class="pc-lane" id="pc-lane-0"><h3><span class="no">0</span><span class="ttl">' + L('اكتملت الاستشارة · القرار للمريض', 'Counselling done · the patient decides') + '</span><span class="cnt">' + waiting.length + '</span></h3><div class="hint">' + L('لا يحدث شيء دون موافقة مكتوبة من المريض.', 'Nothing happens without the patient’s written consent.') + '</div><div class="pc-stopped">' + (waiting.length ? waiting.map(card).join('') : '<div class="pc-empty">' + L('لا أحد', 'No one') + '</div>') + '</div></div>';
    var stop = '<div class="pc-lane stop" id="pc-lane-stop"><h3><span class="no">' + ic('stop').replace('<svg', '<svg style="width:12px;height:12px"') + '</span><span class="ttl">' + L('متوقف أو لم يُختر', 'Stopped or not chosen') + '</span><span class="cnt">' + stopped.length + '</span></h3><div class="hint">' + L('الموافقة مسحوبة أو لم يختر المريض الإبلاغ: لا رسالة ولا رابط فعّال.', 'Consent withdrawn or not chosen: no letter and no active link.') + '</div><div class="pc-stopped">' + (stopped.length ? stopped.map(card).join('') : '<div class="pc-empty">' + L('لا أحد', 'No one') + '</div>') + '</div></div>';
    var rules = '<div class="note-box" id="pc-fn-rules">' + ic('privacy') + '<div>' + L('لا يوجد في هذه اللوحة أي إجراء يرسل شيئًا إلى قريب، ولا تجمع المنشأة بيانات تواصل الأقارب من المريض. رسالة التوعية لا تحمل اسمًا ولا نتيجة، والمريض هو من يقرّر إرسالها. القريب الذي يفتح الرابط يرى معلومات عامة فقط، ويسجّل بنفسه إن اختار ذلك، ويُجري الفحص في أي مختبر مرخّص.', 'Nothing on this board sends anything to a relative, and the provider does not collect relatives’ contact details from the patient. The awareness message carries no name and no result; the patient decides whether to send it. A relative who opens the link sees general information only, registers himself if he chooses to, and can be tested at any licensed laboratory.') + '</div></div>';
    var seg = '<div class="pc-seg" role="group" aria-label="' + T('الحالة في المعاينة', 'Condition in the preview') + '">' + Object.keys(COND).map(function (k) { return '<button type="button" class="cbtn sm' + (state.letterCond === k ? ' primary' : '') + '" aria-pressed="' + (state.letterCond === k) + '" data-act="letter-cond" data-v="' + k + '">' + L(COND[k][0], COND[k][1]) + '</button>'; }).join('') + '</div>';
    return head('إبلاغ الأسرة', 'Family notification', 'المسار القائم على موافقة المريض: من الموافقة المكتوبة إلى أقارب وافقوا بأنفسهم وفُحصوا خلال 90 يومًا', 'The consent-based pathway: from written consent to relatives who consented themselves and were tested within 90 days', ILLUS) +
      rules + '<section class="panel" id="pc-board-panel"><div class="panel-h"><div><h2>' + L('لوحة المسار', 'Pathway board') + '</h2><div class="sub">' + L('اختر بطاقة لفتح مسار المريض', 'Select a card to open the patient’s pathway') + '</div></div><div class="row" style="gap:8px"><a class="cbtn sm" id="pc-board-rd" href="result-desk.html">' + ic('users') + L('مكتب النتائج', 'Result desk') + '</a>' + ILLUS + '</div></div>' + pre + '<div class="pc-board" id="pc-board">' + lanes + '</div>' + stop + '</section>' +
      '<div class="cx-grid">' + panel('معاينة رسالة التوعية', 'Awareness message preview', seg + letter(state.letterCond) + '<p class="pc-note">' + L('الرسالة لا تحمل اسمًا ولا نتيجة، والمريض هو من يقرّر إرسالها.', 'The letter contains no name and no result; the patient decides whether to send it.') + '</p>', { cls: 'span-12', id: 'pc-letter', subAr: 'بالعربية والإنجليزية · على ترويسة خدمة الاستشارة الوراثية لدى المنشأة', subEn: 'Arabic and English · on the letterhead of the provider’s genetic counselling service' }) + '</div>';
  };
  var LETTER = {
    bt: { ar: 'الثلاسيميا بيتا اضطراب وراثي شائع في الدم. كثير من الناس يحملون صفتها دون أن تظهر عليهم أي أعراض.', en: 'β-thalassaemia is a common inherited blood condition. Many people carry its trait without any symptoms.' },
    scd: { ar: 'فقر الدم المنجلي اضطراب وراثي شائع في الدم. كثير من الناس يحملون صفته دون أن تظهر عليهم أي أعراض.', en: 'Sickle cell disease is a common inherited blood condition. Many people carry its trait without any symptoms.' }
  };
  function letter(cond, code) {
    var t = TY(), c = LETTER[cond], link = code || 'FL-7F3K-29';
    return '<div class="letters"><div class="letter" dir="rtl" lang="ar"><div class="lh"><span class="org">' + t.nameAr + ' · خدمة الاستشارة الوراثية</span><span>رقم الرابط: <span class="pc-link">' + link + '</span></span></div>' +
      '<p><b>السلام عليكم ورحمة الله،</b></p>' +
      '<p>وصلتك هذه الرسالة من أحد أفراد أسرتك بعد استشارة وراثية، لأن بعض الحالات الوراثية تهمّ الأقارب أيضًا. الرسالة لا تذكر اسم أي شخص ولا نتيجة أي فحص.</p>' +
      '<p>' + c.ar + ' ومعرفة ما إذا كنت تحمل الصفة تساعدك على اتخاذ قرارات مستنيرة بشأن صحتك وأسرتك.</p>' +
      '<p>الفحص تحليل دم (رحلان كهربائي للهيموغلوبين) متاح في أي مختبر طبي مرخّص تختاره، والقرار في إجرائه لك وحدك.</p>' +
      '<p>إن رغبت، افتح الرابط الخاص للاطلاع على معلومات عامة عن الحالة، ولك أن تسجّل بنفسك إن أردت. هذه الرسالة لا تعني أنك مصاب بأي مرض.</p>' +
      '<p class="ft">الرابط الخاص: <span class="pc-link">[' + link + ']</span> · للاستفسار: خط رعاية المرضى لدى المنشأة [الرقم]</p></div>' +
      '<div class="letter" dir="ltr" lang="en"><div class="lh"><span class="org">' + t.nameEn + ' · Genetic counselling service</span><span>Link no. <span class="pc-link">' + link + '</span></span></div>' +
      '<p><b>Dear reader,</b></p>' +
      '<p>A member of your family has passed this letter to you after a genetic counselling session, because some inherited conditions matter to relatives too. The letter names no one and states no test result.</p>' +
      '<p>' + c.en + ' Knowing whether you carry the trait helps you make informed decisions about your health and your family.</p>' +
      '<p>The test is a blood test (haemoglobin electrophoresis) available at any licensed medical laboratory you choose. Whether to have it is your decision alone.</p>' +
      '<p>If you wish, open the private link for general information about the condition; you may register yourself if you want to. This letter does not mean you have any condition.</p>' +
      '<p class="ft">Private link: <span class="pc-link">[' + link + ']</span> · Questions: the provider’s patient-care line [number]</p></div></div>';
  }
  function fnDrawer(fam) {
    var r = row(fam); if (!r) return null;
    var stage = r.fn.stage, wd = r.fn.withdrawn, dec = r.fn.declined;
    var items = STAGES.map(function (s, i) {
      var n = i + 1, cls = wd ? (n <= stage ? 'done' : 'off') : n <= stage ? 'done' : n === stage + 1 && r.st === 'done' && !dec ? 'now' : '';
      var sub = L(s[2], s[3]);
      if (n === 2 && stage >= 2) sub = rolesBlock(r);
      if (n === 3 && stage >= 3) sub = L('رسالة التوعية والرابط الخاص جاهزان في بوابة المستفيد', 'Awareness message and private link ready in My SIMAT (patient portal)') + ' · <span class="pc-link">FL-' + r.fam.slice(4) + '</span>';
      if (n === 4 && stage >= 4) sub = L(SHARE[r.fn.share][0], SHARE[r.fn.share][1]);
      if (n === 5 && stage >= 5) sub = L('عدد الأقارب الذين وافقوا بأنفسهم: ' + r.fn.regs + ' (عدد فقط، دون معرفة من هم)', 'Number of relatives who consented themselves: ' + r.fn.regs + ' (a count only, not who)');
      if (n === 6 && stage >= 6) sub = L('عدد من فُحصوا خلال 90 يومًا: ' + r.fn.tested + ' · في مختبرات من اختيارهم', 'Number tested within 90 days: ' + r.fn.tested + ' · at laboratories of their choice');
      return '<li class="' + cls + '"><span class="b">' + n + '</span><div><div class="t">' + L(s[0], s[1]) + '</div><div class="s">' + sub + '</div></div></li>';
    });
    if (wd) items.push('<li class="stop"><span class="b">' + ic('x').replace('<svg', '<svg style="width:12px;height:12px"') + '</span><div><div class="t">' + L('سُحبت الموافقة · توقف المسار', 'Consent withdrawn · pathway stopped') + '</div><div class="s">' + L('عُطّل الرابط الخاص وأُلغيت الرسالة. الأقارب الذين سجّلوا قبل ذلك يحتفظون بسجلاتهم، فهي سجلاتهم هم.', 'The private link is deactivated and the letter is void. Relatives who registered before keep their records; those records are their own.') + '</div></div></li>');
    var flow = '<ol class="pc-flow" id="pc-fn-flow">' + items.join('') + '</ol>';
    var acts = '';
    if (wd) acts = '<div class="note-box">' + ic('stop') + '<div>' + L('المسار متوقف لهذا المريض. يمكن أن يبدأ من جديد فقط بموافقة مكتوبة جديدة منه.', 'The pathway is stopped for this patient. It can only restart with new written consent from him.') + '</div></div><div class="pc-acts"><button type="button" class="cbtn" data-act="fn-consent" data-id="' + fam + '">' + ic('edit') + L('تسجيل موافقة مكتوبة جديدة', 'Record new written consent') + '</button></div>';
    else if (r.st !== 'done') acts = '<p class="pc-note">' + L('يُعرض الإبلاغ على المريض بعد اكتمال الاستشارة.', 'Family notification is offered to the patient after counselling is done.') + '</p>';
    else if (dec) acts = '<p class="pc-note">' + L('اختار المريض عدم إبلاغ أسرته. يُحترم قراره ولا يُذكَّر به.', 'The patient chose not to notify his family. His decision is respected and he is not reminded.') + '</p><div class="pc-acts"><button type="button" class="cbtn" data-act="fn-consent" data-id="' + fam + '">' + ic('edit') + L('غيّر رأيه: تسجيل موافقة مكتوبة', 'He changed his mind: record written consent') + '</button></div>';
    else {
      var a = '';
      if (stage === 0) a = '<button type="button" class="cbtn primary" data-act="fn-consent" data-id="' + fam + '" id="pc-fn-consent">' + ic('edit') + L('تسجيل الموافقة المكتوبة (نموذج موقّع)', 'Record written consent (signed form)') + '</button><button type="button" class="cbtn" data-act="fn-decline" data-id="' + fam + '">' + ic('x') + L('اختار المريض عدم الإبلاغ', 'Patient chose not to notify') + '</button>';
      if (stage === 1) a = '<button type="button" class="cbtn primary" data-act="fn-roles" data-id="' + fam + '" id="pc-fn-roles">' + ic('family') + L('حساب الأدوار المعنية (أدوار فقط)', 'Compute the roles concerned (roles only)') + '</button>';
      if (stage === 2) a = '<button type="button" class="cbtn primary" data-act="fn-prepare" data-id="' + fam + '" id="pc-fn-prepare">' + ic('report') + L('تجهيز رسالة التوعية والرابط الخاص', 'Prepare the awareness message and private link') + '</button>';
      if (stage === 3) a = '<button type="button" class="cbtn primary" data-act="fn-handover" data-id="' + fam + '" id="pc-fn-handover">' + ic('printer') + L('تسليم نسخة مطبوعة للمريض للاطلاع', 'Hand the patient a printed copy to read') + '</button><span class="pc-note">' + L('وترسل سمات رسالة التوعية إلى الأرقام التي يُدخلها المريض في بوابته، ولا يجمع الموظف أي رقم.', 'SIMAT sends the awareness message to the numbers the patient enters in his portal; staff collect no number.') + '</span>';
      if (stage >= 4) a = '<span class="pc-note">' + L('ما بعد ذلك يتم بقرار الأقارب أنفسهم: يسجّل القريب بنفسه إن شاء، ويُجري الفحص حيث يختار.', 'What follows is up to the relatives themselves: a relative registers himself if he wishes, and is tested where he chooses.') + '</span>';
      if (stage >= 3) a += '<button type="button" class="cbtn" data-act="fn-preview" data-id="' + fam + '">' + ic('eye') + L('معاينة الرسالة', 'Preview the letter') + '</button>';
      acts = '<div class="pc-acts" id="pc-fn-acts">' + a + '</div>';
      if (stage >= 1) acts += state.confirm ? '<div class="pc-confirm" id="pc-fn-confirm" role="group" aria-labelledby="pc-fn-confirm-t"><b id="pc-fn-confirm-t">' + L('تأكيد سحب الموافقة', 'Confirm the withdrawal') + '</b><span>' + L('سيتوقف المسار فورًا لهذا المريض، ويُعطَّل الرابط الخاص، ولن تُجهَّز أي رسالة جديدة. يُسجَّل السحب في دفتر الموافقات.', 'The pathway stops at once for this patient, the private link is deactivated, and no new letter is prepared. The withdrawal is written to the consent ledger.') + '</span><div class="pc-acts"><button type="button" class="cbtn danger solid" data-act="fn-withdraw-yes" data-id="' + fam + '" id="pc-fn-withdraw-yes">' + ic('stop') + L('تأكيد السحب', 'Confirm withdrawal') + '</button><button type="button" class="cbtn" data-act="fn-withdraw-no">' + L('إلغاء', 'Cancel') + '</button></div></div>'
        : '<div class="pc-acts"><button type="button" class="cbtn danger" data-act="fn-withdraw" data-id="' + fam + '" id="pc-fn-withdraw">' + ic('stop') + L('سحب الموافقة بطلب المريض', 'Withdraw consent at the patient’s request') + '</button></div>';
    }
    var kv = '<dl class="kv"><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + L(COND[r.cond][0], COND[r.cond][1]) + '</dd><dt>' + L('الموافقة', 'Consent') + '</dt><dd>' + (stage >= 1 ? L('مكتوبة، قابلة للسحب', 'Written, withdrawable') + (wd ? ' · ' + chip('crit', 'مسحوبة', 'Withdrawn') : ' · ' + chip('ok', 'سارية', 'Active')) : '—') + '</dd><dt>' + L('بيانات الأقارب لدى المنشأة', 'Relatives’ data held by the provider') + '</dt><dd>' + L('لا شيء: لا أسماء ولا أرقام تواصل', 'None: no names and no contact numbers') + '</dd></dl>';
    return { title: L('مسار إبلاغ الأسرة · ', 'Family notification · ') + '<span class="mono">' + fam + '</span>', kicker: L(r.who[0], r.who[1]) + ' · ' + L(COND[r.cond][0], COND[r.cond][1]), body: kv + flow + acts };
  }

  /* ======================= 5. COUNSELLING SERVICE ======================= */
  var SESS = [
    ['09:00', 'FAM-0431', 'tele', 'GC-07'], ['10:30', 'FAM-0449', 'inperson', 'GC-09'], ['11:45', 'FAM-0436', 'inperson', 'GC-11'], ['13:30', 'FAM-0470', 'tele', 'GC-02'], ['15:00', 'FAM-0461', 'tele', 'GC-09']
  ];
  V.counselling = function () {
    var lab = isLab(), CS = counsellors(), f = scale();
    var wait = { hospital: 4, group: 5, lab: 3, cluster: 6 }[state.type];
    var stats = '<div class="stat-row" id="pc-cs-stats"><div><span class="v txt">' + num(wait) + ' ' + T('أيام', 'days') + '</span><span class="k">' + L('وسيط الانتظار حتى أول جلسة', 'Median wait to first session') + '</span></div><div><span class="v">' + fmt(26 * f) + '</span><span class="k">' + L('جلسات هذا الأسبوع', 'Sessions this week') + '</span></div><div><span class="v">' + (lab ? '100%' : '38%') + '</span><span class="k">' + L('عبر عيادة الاستشارة عن بُعد', 'Through the tele-clinic') + '</span></div><div><span class="v">' + pct(CS.reduce(function (a, c) { return a + c.wk; }, 0) / CS.reduce(function (a, c) { return a + c.cap; }, 0)) + '</span><span class="k">' + L('من السعة مستخدمة', 'Of capacity in use') + '</span></div></div>';
    var mode = function (m) { return m === 'tele' ? L('عن بُعد', 'Tele-clinic') : m === 'inperson' ? L('حضوري', 'In person') : L('حضوري وعن بُعد', 'In person and tele-clinic'); };
    var tbl = '<div class="tbl-wrap"><table class="ct" id="pc-cs-table"><thead><tr><th>' + L('المستشار', 'Counsellor') + '</th>' + (hasBr() ? '<th>' + L('الفرع', 'Branch') + '</th>' : '') + '<th>' + L('نوع الجلسات', 'Session type') + '</th><th>' + L('الحالات المفتوحة / السعة', 'Open cases / capacity') + '</th><th>' + L('أقرب موعد متاح', 'Next free slot') + '</th></tr></thead><tbody>' +
      CS.map(function (c) { var over = c.wk > c.cap; return '<tr class="click" data-coun="' + c.id + '" tabindex="0"><td class="id">' + c.id + '</td>' + (hasBr() ? '<td>' + bname(c.b) + '</td>' : '') + '<td>' + mode(lab ? 'tele' : c.modes) + '</td><td><div class="row" style="gap:10px;flex-wrap:nowrap"><div class="bar-mini' + (over ? ' over' : '') + '" style="flex:1"><span style="width:' + Math.min(100, c.wk / c.cap * 100) + '%"></span></div><span class="mono">' + c.wk + '/' + c.cap + '</span></div></td><td>' + L(c.next[0], c.next[1]) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="pc-note">' + L('السعة = الحالات المفتوحة المسموح بها لكل مستشار. اختر صفًا لعرض جدوله.', 'Capacity = open cases allowed per counsellor. Select a row to see the schedule.') + '</p>';
    var sess = '<div class="tbl-wrap"><table class="ct compact" id="pc-sess-table"><thead><tr><th>' + L('الوقت', 'Time') + '</th><th>' + L('رمز الأسرة', 'Family code') + '</th><th>' + L('النوع', 'Type') + '</th><th>' + L('فتح', 'Open') + '</th></tr></thead><tbody>' +
      SESS.map(function (s) { var tele = lab || s[2] === 'tele'; return '<tr><td class="id">' + s[0] + '</td><td class="id">' + s[1] + '</td><td>' + (tele ? chip('teal', 'عن بُعد', 'Tele-clinic', 'phone') : chip('neu', 'حضوري', 'In person', 'user')) + '</td><td>' + (tele ? '<a class="cbtn sm" href="telehealth.html#today">' + ic('phone') + L('فتح', 'Open') + '</a>' : '<a class="cbtn sm" href="clinical.html#tab-1">' + ic('stethoscope') + L('فتح', 'Open') + '</a>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    var arr = lab ? panel('ترتيب العيادة المتعاقدة', 'Contracted genetics clinic arrangement', '<div class="note-box" id="pc-contract-note">' + ic('building') + '<div>' + L('لا توجد عيادة وراثة داخل المختبر. تُقدَّم الاستشارة الوراثية لمرضى المختبر عبر ' + CLINIC[0] + ' (اسم توضيحي) من خلال عيادة الاستشارة عن بُعد في سمات، ويُعرض الموعد على المريض في بوابته.', 'The laboratory has no in-house genetics clinic. Genetic counselling for the laboratory’s patients is provided by ' + CLINIC[1] + ' (illustrative name) through the SIMAT tele-clinic, and the slot is offered to the patient in his portal.') + '</div></div>' +
      '<dl class="kv"><dt>' + L('العيادة', 'Clinic') + '</dt><dd>' + L(CLINIC[0], CLINIC[1]) + ' · ' + L('اسم توضيحي', 'illustrative name') + '</dd><dt>' + L('ما يصل إلى العيادة', 'What reaches the clinic') + '</dt><dd>' + L('ملخص النتيجة وسبب الإحالة فقط', 'The result summary and referral reason only') + '</dd><dt>' + L('ما يعود إلى المختبر', 'What comes back to the laboratory') + '</dt><dd>' + L('حالة الجلسة (اكتملت / لم تكتمل)', 'Session status (done / not done)') + '</dd><dt>' + L('مهلة أول موعد', 'First-slot target') + '</dt><dd>' + L('خلال 5 أيام عمل', 'Within 5 working days') + '</dd></dl>', { cls: 'span-12', id: 'pc-contract' }) : '';
    return head('خدمة الاستشارة', 'Counselling service', lab ? 'الاستشارة لدى عيادة وراثة متعاقدة عبر عيادة الاستشارة عن بُعد في سمات' : 'المستشارون الوراثيون والسعة ووقت الانتظار، حضوريًا وعبر عيادة الاستشارة عن بُعد', lab ? 'Counselling at a contracted genetics clinic through the SIMAT tele-clinic' : 'Genetic counsellors, capacity and waiting time, in person and through the tele-clinic', ILLUS) +
      stats + '<div class="cx-grid">' + arr +
      panel(lab ? 'مستشارو العيادة المتعاقدة' : 'المستشارون الوراثيون', lab ? 'Contracted clinic counsellors' : 'Genetic counsellors', tbl, { cls: 'span-6', id: 'pc-cs-panel' }) +
      panel('جلسات اليوم', 'Today’s sessions', sess + '<div class="pc-acts">' + (lab ? '' : '<a class="cbtn" href="clinical.html#tab-1">' + ic('stethoscope') + L('مساحة العمل السريرية', 'Clinical workspace') + '</a>') + '<a class="cbtn" href="telehealth.html#today">' + ic('phone') + L('عيادة الاستشارة عن بُعد', 'Tele-clinic') + '</a></div>', { cls: 'span-6', id: 'pc-sess-panel' }) + '</div>';
  };
  function counsDrawer(id) {
    var c = counsellors().filter(function (x) { return x.id === id; })[0]; if (!c) return null;
    var mine = SESS.filter(function (s) { return s[3] === id; });
    var cases = rows().filter(function (r) { return r.gc === id; });
    var body = '<dl class="kv"><dt>' + L('المستشار', 'Counsellor') + '</dt><dd class="mono">' + c.id + '</dd>' + (isLab() ? '<dt>' + L('الجهة', 'Organisation') + '</dt><dd>' + L(CLINIC[0], CLINIC[1]) + '</dd>' : hasBr() ? '<dt>' + L('الفرع', 'Branch') + '</dt><dd>' + bname(c.b) + '</dd>' : '') + '<dt>' + L('الحالات المفتوحة / السعة', 'Open cases / capacity') + '</dt><dd>' + c.wk + ' / ' + c.cap + (c.wk > c.cap ? ' · ' + chip('crit', 'فوق السعة', 'Over capacity') : '') + '</dd><dt>' + L('أقرب موعد متاح', 'Next free slot') + '</dt><dd>' + L(c.next[0], c.next[1]) + '</dd></dl>' +
      '<h3>' + L('جلسات اليوم', 'Today’s sessions') + '</h3>' + (mine.length ? '<ul class="pc-queue">' + mine.map(function (s) { return '<li>' + ic(s[2] === 'tele' || isLab() ? 'phone' : 'user') + '<div><div class="t"><span class="mono">' + s[0] + ' · ' + s[1] + '</span></div><div class="s">' + (s[2] === 'tele' || isLab() ? L('عن بُعد', 'Tele-clinic') : L('حضوري', 'In person')) + '</div></div></li>'; }).join('') + '</ul>' : '<p class="pc-empty">' + L('لا جلسات اليوم.', 'No sessions today.') + '</p>') +
      '<h3>' + L('حالات مسندة في هذا النطاق', 'Assigned cases in this scope') + '</h3>' + (cases.length ? '<div class="pc-acts">' + cases.map(function (r) { return '<button type="button" class="cbtn sm" data-act="open-res" data-id="' + r.res + '"><span class="mono">' + r.res + '</span></button>'; }).join('') + '</div>' : '<p class="pc-empty">—</p>') +
      '<div class="pc-acts"><a class="cbtn" href="telehealth.html#today">' + ic('phone') + L('فتح عيادة الاستشارة عن بُعد', 'Open the tele-clinic') + '</a>' + (isLab() ? '' : '<a class="cbtn" href="clinical.html#tab-1">' + ic('stethoscope') + L('مساحة العمل السريرية', 'Clinical workspace') + '</a>') + '</div>';
    return { title: L('المستشار ', 'Counsellor ') + '<span class="mono">' + id + '</span>', kicker: isLab() ? L('عيادة متعاقدة', 'Contracted clinic') : L('خدمة الاستشارة الوراثية', 'Genetic counselling service'), body: body };
  }

  /* ======================= 6. CONDITIONS AND TESTS ======================= */
  // medical content copied from the condition rulebooks in js/console.js (RB-BT, RB-SCD, riskRows for autosomal recessive)
  var CONDS = [
    { id: 'COND-BT', c: 'bt', test: ['رحلان كهربائي للهيموغلوبين / HPLC', 'Haemoglobin electrophoresis / HPLC'], crit: ['حامل: HbA2 ≥ 3.5% مع صغر حجم الكريات · مصاب: معتمد على نقل الدم', 'Carrier: HbA2 ≥ 3.5% with microcytosis · Affected: transfusion-dependent'], care: ['إرشادات TIF 2021', 'TIF 2021 guidelines'] },
    { id: 'COND-SCD', c: 'scd', test: ['رحلان كهربائي للهيموغلوبين / HPLC', 'Haemoglobin electrophoresis / HPLC'], crit: ['حامل: HbAS · مصاب: HbSS أو HbS/β-thal', 'Carrier: HbAS · Affected: HbSS or HbS/β-thal'], care: ['ASH 2020 · NHLBI 2014', 'ASH 2020 · NHLBI 2014'] },
    { id: 'COND-CF', c: 'cf', pm: false, test: ['فحص العرق واختبار متغيّرات CFTR · للأقارب: اختبار موجّه لمتغيّر العائلة · لشريك الحامل: تحليل كامل للجين', 'Sweat test and CFTR variant testing · relatives: targeted test for the family variant · a carrier’s partner: full CFTR sequencing'], crit: ['حامل: متغيّر واحد مسبّب في CFTR · مصاب: متغيّران مع فحص عرق إيجابي', 'Carrier: one disease-causing CFTR variant · Affected: two variants with a positive sweat test'], care: ['مركز التليف الكيسي المتخصص · المصادر السعودية: Banjar 2020، Kelabi 2026', 'Specialised CF centre · Saudi sources: Banjar 2020, Kelabi 2026'] }
  ];
  function rolesFor(kind) {
    if (kind === 'carrier') return [['الوالدان', 'Parents', '1/2 لكل منهما (أحدهما على الأقل حامل)', '1/2 each (at least one is a carrier)'], ['الإخوة والأخوات', 'Siblings', '1/2', '1/2'], ['الأبناء', 'Children', '1/2', '1/2'], ['الأعمام والأخوال والعمات والخالات', 'Aunts and uncles', '1/4', '1/4'], ['أبناء الإخوة', 'Nieces and nephews', '1/4', '1/4'], ['الأجداد والجدات', 'Grandparents', '1/4', '1/4'], ['الإخوة غير الأشقاء', 'Half-siblings', '1/4', '1/4'], ['الأحفاد', 'Grandchildren', '1/4', '1/4']];
    return [['الوالدان', 'Parents', 'كلاهما حامل حتمًا', 'both obligate carriers'], ['الإخوة والأخوات غير المصابين', 'Unaffected siblings', 'احتمال 2 من 3', '2 in 3 chance'], ['الأعمام والأخوال والعمات والخالات', 'Aunts and uncles', '1 من 2 في جهة الوالد الحامل', '1 in 2 on a carrier parent’s side']];
  }
  function rolesTable(kind) {
    return '<table class="risk"><thead><tr><th>' + L('الدور', 'Role') + '</th><th style="text-align:end">' + L('الاحتمال', 'Chance') + '</th></tr></thead><tbody>' + rolesFor(kind).map(function (r) { return '<tr><td>' + L(r[0], r[1]) + '</td><td class="n">' + L(r[2], r[3]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function condCard(k) {
    var c = k.c;
    return '<article class="rb" id="pc-cond-' + c + '"><div class="rb-top"><div class="row1"><span class="code">' + k.id + '</span><span class="row" style="gap:6px">' + chip('ok', 'مفعّلة', 'Live', 'check') + '<span class="chip draft">' + ic('edit') + L('بانتظار المراجعة السريرية', 'Pending clinical review') + '</span></span></div><h3>' + L(COND[c][0], COND[c][1]) + '</h3></div>' +
      '<div class="rb-body"><dl class="kv"><dt>' + L('نمط الوراثة', 'Inheritance') + '</dt><dd>' + L('جسمي متنحٍّ', 'Autosomal recessive') + '</dd><dt>' + L('الفحص التأكيدي', 'Confirmatory test') + '</dt><dd>' + L(k.test[0], k.test[1]) + '</dd><dt>' + L('معايير الحامل / المصاب', 'Carrier / affected criteria') + '</dt><dd>' + L(k.crit[0], k.crit[1]) + '</dd>' +
      '<dt>' + L('الأدوار المعنية · مريض حامل', 'Roles concerned · carrier patient') + '</dt><dd>' + L('الوالدان، الإخوة والأخوات، الأبناء، الأعمام والأخوال والعمات والخالات، أبناء الإخوة، الأجداد والجدات، الإخوة غير الأشقاء، الأحفاد', 'Parents, siblings, children, aunts and uncles, nieces and nephews, grandparents, half-siblings, grandchildren') + '</dd>' +
      '<dt>' + L('الأدوار المعنية · مريض مصاب', 'Roles concerned · affected patient') + '</dt><dd>' + L('الوالدان (حاملان حتمًا)، الإخوة والأخوات، الأعمام والأخوال والعمات والخالات', 'Parents (obligate carriers), siblings, aunts and uncles') + '</dd>' +
      '<dt>' + L('نطاق الأقارب', 'Relative scope') + '</dt><dd>' + L('الدرجتان الأولى والثانية', '1st and 2nd degree') + '</dd>' +
      '<dt>' + L('خطوة لاحقة', 'Next step') + '</dt><dd>' + L(COUSINS[0] + ': غير معنيّين في الجولة الأولى؛ تُقدَّم لهم رسالة التوعية ' + COUSIN_WHEN[0], COUSINS[1] + ': not concerned in the first round; the awareness message is offered to them ' + COUSIN_WHEN[1]) + '</dd>' +
      '<dt>' + L('أدنى عمر ليسجّل القريب بنفسه', 'Minimum age for a relative to register himself') + '</dt><dd>' + L('18 سنة · من هو أصغر يسجّل عنه وليّ أمره بعد التحقق من الولاية من الوثائق الرسمية', '18 years · for anyone younger, a guardian registers on his behalf after guardianship is verified from official documents') + '</dd>' +
      '<dt>' + L('مشمولة بفحص ما قبل الزواج', 'Covered by premarital screening') + '</dt><dd>' + (k.pm === false ? L('لا: لا يشملها الفحص قبل الزواج، فالأقارب لا يعرفون إلا عبر رسالة التوعية، وشريك الحامل يحتاج تحليلًا كاملًا للجين', 'No: not part of premarital screening, so relatives learn only through the awareness message, and a carrier’s partner needs full gene sequencing') : L('نعم (برنامج الزواج الصحي): يُفحص الخطيب أو الخطيبة في الطلب نفسه، فلا تُجهَّز له رسالة توعية', 'Yes (Healthy Marriage Program): the fiancé(e) is tested in the same request, so no awareness message is prepared for him or her')) + '</dd>' +
      '<dt>' + L('معيار الرعاية', 'Care standard') + '</dt><dd>' + L(k.care[0], k.care[1]) + '</dd>' +
      '<dt>' + L('المراجعة السريرية', 'Clinical review') + '</dt><dd>' + L('بانتظار المراجعة السريرية: لم يوقّع طبيب على السجل بعد', 'Pending clinical review: the record has not been signed by a clinician') + '</dd></dl></div>' +
      '<div class="rb-foot"><button type="button" class="cbtn sm" data-act="cond-open" data-id="' + c + '" id="pc-cond-open-' + c + '">' + ic('eye') + L('الأدوار والاحتمالات', 'Roles and chances') + '</button></div></article>';
  }
  V.conditions = function () {
    return head('الحالات والفحوص', 'Conditions and tests', 'الحالات التي تدعمها سمات لدى هذه المنشأة، وقواعد الأدوار المعنية لكل منها', 'The conditions SIMAT supports at this provider, and the role rules for each', '<button type="button" class="cbtn" data-act="cond-request" id="pc-cond-request">' + ic('plus') + L('طلب إضافة حالة', 'Request a condition') + '</button>') +
      '<div class="note-box" id="pc-cond-note">' + ic('layers') + '<div>' + L('الحالات المفعّلة حاليًا ثلاث: الثلاسيميا بيتا وفقر الدم المنجلي والتليف الكيسي. الفهرس قابل للتوسعة: تُضاف حالات أخرى بسجل قواعد جديد يمرّ بالمراجعة السريرية قبل تفعيله.', 'Three conditions are live: β-thalassaemia, sickle cell disease and cystic fibrosis. The catalogue is extendable: further conditions are added as a new rule record that passes clinical review before it goes live.') + '</div></div>' +
      '<div class="rb-grid" id="pc-cond-grid">' + CONDS.map(condCard).join('') + '</div>' +
      '<p class="pc-note" id="pc-cond-engine">' + L('يحسب <a href="result-desk.html">مكتب النتائج</a> أدوار كل أسرة من سجلات هذه الحالات نفسها بمحرّك الأقارب. الجولة الأولى هي أقارب الدرجتين الأولى والثانية؛ وأبناء العمومة والخؤولة خطوة لاحقة.', 'The <a href="result-desk.html">result desk</a> computes each family’s roles from these same condition records with the kinship engine. The first round is first- and second-degree relatives; first cousins are a next step.') + '</p>' +
      '<p class="pc-note">' + L('القواعد مأخوذة من الأدلة السريرية القائمة في سمات. تظهر كل السجلات «بانتظار المراجعة السريرية» حتى يوقّعها طبيب مختص لدى المنشأة.', 'The rules come from SIMAT’s existing clinical rulebooks. Every record shows “pending clinical review” until a qualified clinician at the provider signs it.') + '</p>';
  };
  function condDrawer(c) {
    var k = CONDS.filter(function (x) { return x.c === c; })[0]; if (!k) return null;
    return { title: L(COND[c][0], COND[c][1]), kicker: L('الأدوار المعنية والاحتمالات القبلية', 'Roles concerned and prior chances'),
      body: '<h3>' + L('إذا كان المريض حاملًا للصفة', 'If the patient is a carrier') + '</h3>' + rolesTable('carrier') + '<h3>' + L('إذا كان المريض مصابًا', 'If the patient is affected') + '</h3>' + rolesTable('affected') +
        '<p class="pc-note">' + L('احتمالات قبلية قبل أي فحص، لوراثة جسمية متنحية. ' + COUSINS[0] + ' (احتمال 1/8 عندما يكون المريض حاملًا) خارج النطاق الافتراضي: غير معنيّين في الجولة الأولى؛ تُقدَّم لهم رسالة التوعية ' + COUSIN_WHEN[0] + '.', 'Prior chances before any testing, for autosomal recessive inheritance. ' + COUSINS[1] + ' (1/8 chance when the patient is a carrier) are outside the default scope: not concerned in the first round; the awareness message is offered to them ' + COUSIN_WHEN[1] + '.') + '</p>' +
        '<div class="note-box">' + ic('family') + '<div>' + L('تُستخدم هذه الأدوار لتحديد من تُعرض له رسالة التوعية. لا يطلب الموظف أي اسم أو رقم لأي قريب؛ المريض وحده يُدخل الأرقام في بوابته إن شاء.', 'These roles decide who the awareness message is offered for. Staff never ask for any relative’s name or number; only the patient enters numbers, in his own portal, if he chooses.') + '</div></div>' +
        '<div class="pc-acts"><span class="chip draft">' + ic('edit') + L('بانتظار المراجعة السريرية', 'Pending clinical review') + '</span></div>' };
  }

  /* ======================= 7. CONSENT AND AUDIT ======================= */
  var CTYPES = { test: ['الفحص', 'Test'], counselling: ['الاستشارة', 'Counselling'], tele: ['الرعاية عن بُعد', 'Telehealth'], family: ['إبلاغ الأسرة', 'Family notification'], link: ['الربط بين أفراد الأسرة', 'Linking between family members'] };
  var METHOD = { written: ['نموذج موقّع', 'Signed form'], nafath: ['نفاذ (محاكاة)', 'Nafath (simulated)'], otp: ['رقم الملف + رمز لمرة واحدة', 'File number + one-time code'] };
  function consents() {
    var out = [];
    rows().forEach(function (r, i) {
      var m = ['nafath', 'otp', 'written'][i % 3];
      out.push({ id: 'CON-' + r.fam.slice(4) + '-T', fam: r.fam, type: 'test', m: 'written', d: r.d + 1 });
      if (r.st === 'offered' || r.st === 'done') out.push({ id: 'CON-' + r.fam.slice(4) + '-C', fam: r.fam, type: 'counselling', m: m, d: Math.max(0, r.d - 1) });
      if ((r.st === 'offered' || r.st === 'done') && (r.mode === 'tele' || isLab())) out.push({ id: 'CON-' + r.fam.slice(4) + '-V', fam: r.fam, type: 'tele', m: m === 'written' ? 'nafath' : m, d: Math.max(0, r.d - 1) });
      if (r.fn.stage >= 1 || r.fn.withdrawn) out.push({ id: 'CON-' + r.fam.slice(4) + '-F', fam: r.fam, type: 'family', m: 'written', d: Math.max(0, r.d - 3), wd: !!r.fn.withdrawn });
      r.linked.forEach(function (k) { var rm = roleMap(r)[k]; out.push({ id: 'CON-' + r.fam.slice(4) + '-L' + k.toUpperCase(), fam: r.fam, type: 'link', m: 'nafath', d: Math.max(0, r.d - 8), role: rm, roleKey: k }); });
      (r.unlinked || []).forEach(function (u) { out.push({ id: 'CON-' + r.fam.slice(4) + '-L' + u.k.toUpperCase(), fam: r.fam, type: 'link', m: 'nafath', d: Math.max(0, r.d - 8), role: u.role, wd: true }); });
    });
    out.forEach(function (c) { if (state.cw[c.id]) c.wd = true; });
    return out;
  }
  var ROLES = [
    ['desk', 'الاستقبال', 'Front desk', N(), P('الأدوار فقط', 'roles only'), N(), N(), N()],
    ['results', 'موظفو النتائج والمختبر', 'Results and laboratory staff', Y(), N(), N(), N(), N()],
    ['gc', 'المستشار الوراثي', 'Genetic counsellor', Y(), Y(), Y(), N(), N()],
    ['doc', 'الطبيب المعالج', 'Treating clinician', Y(), Y(), P('الحالة فقط', 'status only'), N(), N()],
    ['lead', 'رئيس خدمة الوراثة', 'Genetics service lead', Y(), Y(), Y(), P('قراءة', 'read'), Y()],
    ['dpo', 'مسؤول حماية البيانات', 'Privacy officer', N(), N(), P('الموافقات فقط', 'consents only'), Y(), N()],
    ['admin', 'مسؤول النظام', 'Administrator', N(), N(), N(), P('سجل الوصول', 'access log'), Y()]
  ];
  function matrix() {
    return '<div class="tbl-wrap"><table class="ct mx" id="pc-access-matrix"><thead><tr><th>' + L('الدور', 'Role') + '</th><th class="c">' + L('النتيجة والحالة', 'Result and condition') + '</th><th class="c">' + L('أدوار الأسرة', 'Family roles') + '</th><th class="c">' + L('مسار إبلاغ الأسرة', 'Family-notification pathway') + '</th><th class="c">' + L('الموافقات وسجل الوصول', 'Consents and access log') + '</th><th class="c">' + L('الإعدادات', 'Settings') + '</th></tr></thead><tbody>' +
      ROLES.map(function (r) { return '<tr><td>' + L(r[1], r[2]) + '</td>' + r.slice(3).map(function (c) { return '<td class="c">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  var SCOPE = { roles: ['الأدوار فقط · دون الحالة', 'Roles only · no condition', 'neu'], result: ['النتيجة', 'Result', 'teal'], none: ['دون محتوى سريري', 'No clinical content', 'neu'] };
  function viewAs() {
    var r = row('FAM-0431'), v = state.viewAs, lock = function () { return '<span class="lockd">' + ic('lock') + L('مخفي لهذا الدور', 'Hidden for this role') + '</span>'; };
    var opts = { desk: ['الاستقبال', 'Front desk'], gc: ['المستشار الوراثي', 'Genetic counsellor'], dpo: ['مسؤول حماية البيانات', 'Privacy officer'] };
    var pick = '<div class="pc-form"><label for="pc-viewas">' + L('اعرض السجل كما يراه', 'Show the record as seen by') + '<select class="cx-select" id="pc-viewas">' + Object.keys(opts).map(function (k) { return '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + T(opts[k][0], opts[k][1]) + '</option>'; }).join('') + '</select></label></div>';
    var clin = v === 'gc';
    var card = '<div class="pc-viewas" id="pc-viewas-card"><dl class="kv"><dt>' + L('رمز الأسرة', 'Family code') + '</dt><dd class="mono">' + r.fam + '</dd><dt>' + L('الموعد', 'Appointment') + '</dt><dd>' + (v === 'dpo' ? lock() : L('جلسة استشارة · عيادة الاستشارة عن بُعد · الأحد 10:30', 'Counselling session · tele-clinic · Sunday 10:30')) + '</dd><dt>' + L('الحالة', 'Condition') + '</dt><dd>' + (clin ? L(COND[r.cond][0], COND[r.cond][1]) : lock()) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + (clin ? L(r.sum[0], r.sum[1]) : lock()) + '</dd><dt>' + L('أدوار الأسرة', 'Family roles') + '</dt><dd>' + (v === 'dpo' ? lock() : rolesBlock(r)) + '</dd><dt>' + L('الموافقات', 'Consents') + '</dt><dd>' + (v === 'desk' ? lock() : L('الفحص، الاستشارة، الرعاية عن بُعد', 'Test, counselling, telehealth')) + '</dd></dl></div>';
    return pick + card + '<p class="pc-note">' + L('أقل قدر لازم من الوصول: الاستقبال يرى الأدوار لا الحالة، وفريق النتائج والاستشارة يرى النتيجة.', 'Minimum-necessary access: the front desk sees roles, not the condition; results and counselling staff see the result.') + '</p>';
  }
  V.consent = function () {
    var all = consents(), f = state.cf;
    var list = all.filter(function (c) { return (f.type === 'all' || c.type === f.type) && (f.status === 'all' || (f.status === 'active' ? !c.wd : c.wd)); });
    var stMap = { active: ['سارية', 'Active'], withdrawn: ['مسحوبة', 'Withdrawn'] };
    var filters = '<div class="frow" id="pc-con-filters">' + sel('pc-cf-type', CTYPES, f.type, 'كل الأنواع', 'All types', 'نوع الموافقة', 'Consent type') + sel('pc-cf-status', stMap, f.status, 'الكل', 'All', 'الحالة', 'Status') + '</div>';
    var tbl = '<div class="tbl-wrap"><table class="ct" id="pc-con-table"><thead><tr><th>' + L('رقم الموافقة', 'Consent') + '</th><th>' + L('رمز الأسرة', 'Family code') + '</th><th>' + L('النوع', 'Type') + '</th><th>' + L('طريقة التسجيل', 'Recorded by') + '</th><th>' + L('التاريخ', 'Date') + '</th><th>' + L('الحالة', 'Status') + '</th></tr></thead><tbody>' +
      (list.length ? list.map(function (c) { return '<tr class="click" data-con="' + c.id + '" tabindex="0"><td class="id">' + c.id + '</td><td class="id">' + c.fam + '</td><td class="wrap">' + L(CTYPES[c.type][0], CTYPES[c.type][1]) + (c.role ? ' · ' + L(c.role[0], c.role[1]) : '') + '</td><td>' + L(METHOD[c.m][0], METHOD[c.m][1]) + '</td><td>' + ago(c.d) + '</td><td>' + (c.wd ? chip('crit', 'مسحوبة', 'Withdrawn') : chip('ok', 'سارية', 'Active')) + '</td></tr>'; }).join('') : '<tr><td colspan="6">' + L('لا موافقات تطابق هذه المرشحات.', 'No consents match these filters.') + '</td></tr>') + '</tbody></table></div>';
    var base = [
      ['10:42', 'مستشار وراثي GC-02', 'Genetic counsellor GC-02', 'فتح النتيجة', 'Opened the result', 'RES-20427', 'result'],
      ['10:31', 'الاستقبال', 'Front desk', 'حجز جلسة استشارة', 'Booked a counselling session', 'FAM-0431', 'roles'],
      ['10:12', 'مشرف المختبر', 'Laboratory supervisor', 'مراجعة رسائل نظام المختبر', 'Reviewed lab-system messages', 'LIS', 'result'],
      ['09:58', 'مسؤول حماية البيانات', 'Privacy officer', 'معالجة طلب وصول', 'Processed an access request', 'DSR-031', 'none'],
      ['09:40', 'مستشار وراثي GC-11', 'Genetic counsellor GC-11', 'طباعة نسخة اطلاع من رسالة التوعية للمريض', 'Printed a copy of the awareness message for the patient to read', 'FAM-0440', 'result'],
      ['09:21', 'الاستقبال', 'Front desk', 'تأكيد حضور', 'Confirmed attendance', 'FAM-0449', 'roles']
    ];
    var lg = state.audit.concat(base);
    var log = '<div class="tbl-wrap"><table class="ct" id="pc-access-log"><thead><tr><th>' + L('الوقت', 'Time') + '</th><th>' + L('الدور', 'Staff role') + '</th><th>' + L('الإجراء', 'Action') + '</th><th>' + L('السجل', 'Record') + '</th><th>' + L('ما ظهر له', 'What was visible') + '</th></tr></thead><tbody>' +
      lg.map(function (l) { var s = SCOPE[l[6]]; return '<tr><td class="id">' + l[0] + '</td><td>' + L(l[1], l[2]) + '</td><td class="wrap">' + L(l[3], l[4]) + '</td><td class="id">' + l[5] + '</td><td><span class="chip ' + s[2] + '">' + L(s[0], s[1]) + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
    return head('الموافقات والتدقيق', 'Consent and audit', 'كل موافقة مسجّلة وقابلة للسحب، وكل وصول مسجّل حسب الدور', 'Every consent recorded and withdrawable; every access logged by role', ILLUS) +
      '<div class="cx-grid">' + panel('دفتر الموافقات', 'Consent ledger', filters + tbl, { cls: 'span-12', id: 'pc-con-panel', subAr: 'عدد الموافقات المعروضة: ' + list.length + ' · اختر صفًا لعرضها أو سحبها', subEn: 'Number of consents shown: ' + list.length + ' · select a row to view or withdraw' }) +
      panel('سجل الوصول', 'Access log', log, { cls: 'span-7', id: 'pc-log-panel', subAr: 'اليوم', subEn: 'Today' }) +
      panel('من يرى ماذا', 'Who sees what', viewAs(), { cls: 'span-5', id: 'pc-viewas-panel', noIllus: true }) +
      panel('مصفوفة الوصول حسب الدور', 'Access by role', matrix(), { cls: 'span-12', id: 'pc-matrix-panel', noIllus: true }) + '</div>';
  };
  function conDrawer(id) {
    var c = consents().filter(function (x) { return x.id === id; })[0]; if (!c) return null;
    var what = { test: ['إجراء الفحص الوراثي وحفظ نتيجته في ملف المريض لدى المنشأة', 'Performing the genetic test and keeping its result in the patient’s file at the provider'], counselling: ['جلسة الاستشارة الوراثية ومشاركة ملخصها مع الطبيب المعالج', 'The genetic counselling session and sharing its summary with the treating clinician'], tele: ['جلسة الاستشارة عبر عيادة الاستشارة عن بُعد (دون تسجيل)', 'The counselling session through the tele-clinic (not recorded)'], family: ['تجهيز رسالة التوعية والرابط الخاص لترسلهما سمات إلى أرقام يُدخلها المريض', 'Preparing the awareness message and private link for SIMAT to send to numbers the patient enters'], link: ['ربط ملف المريض بملف قريب سجّل بنفسه، بموافقة الطرفين؛ لا يرى أحدهما نتيجة الآخر', 'Linking the patient’s file with the file of a relative who registered himself, with both consenting; neither sees the other’s result'] }[c.type];
    var body = '<dl class="kv"><dt>' + L('رمز الأسرة', 'Family code') + '</dt><dd class="mono">' + c.fam + '</dd><dt>' + L('النوع', 'Type') + '</dt><dd>' + L(CTYPES[c.type][0], CTYPES[c.type][1]) + (c.role ? ' · ' + L(c.role[0], c.role[1]) : '') + '</dd><dt>' + L('نطاقها', 'What it covers') + '</dt><dd>' + L(what[0], what[1]) + '</dd><dt>' + L('طريقة التسجيل', 'Recorded by') + '</dt><dd>' + L(METHOD[c.m][0], METHOD[c.m][1]) + '</dd><dt>' + L('التاريخ', 'Date') + '</dt><dd>' + ago(c.d) + '</dd><dt>' + L('الحالة', 'Status') + '</dt><dd>' + (c.wd ? chip('crit', 'مسحوبة', 'Withdrawn') : chip('ok', 'سارية · قابلة للسحب في أي وقت', 'Active · can be withdrawn at any time')) + '</dd></dl>';
    var acts = c.wd ? '<p class="pc-note">' + L('سُحبت هذه الموافقة. توقفت المعالجة المرتبطة بها من تاريخ السحب.', 'This consent was withdrawn. Processing under it stopped from the date of withdrawal.') + '</p>' :
      '<div class="pc-acts"><button type="button" class="cbtn danger" data-act="con-withdraw" data-id="' + c.id + '" id="pc-con-withdraw">' + ic('stop') + L('تسجيل السحب بطلب صاحب الموافقة', 'Record withdrawal at the consenting person’s request') + '</button>' + (c.type === 'family' ? '<button type="button" class="cbtn" data-act="open-fn" data-id="' + c.fam + '">' + ic('family') + L('فتح المسار', 'Open the pathway') + '</button>' : '') + '</div>';
    return { title: L('الموافقة ', 'Consent ') + '<span class="mono">' + c.id + '</span>', kicker: L(CTYPES[c.type][0], CTYPES[c.type][1]), body: body + acts };
  }

  /* ======================= 8. DATA AND COMPLIANCE ======================= */
  var DSRT = { access: ['الوصول', 'Access'], correction: ['التصحيح', 'Correction'], deletion: ['الحذف', 'Deletion'], withdrawal: ['سحب الموافقة', 'Withdrawal of consent'] };
  var DSRS = { open: ['جديد', 'New', 'warn'], progress: ['قيد المعالجة', 'In progress', 'teal'], done: ['مكتمل', 'Completed', 'ok'] };
  V.data = function () {
    var roles = '<div class="stat-row" id="pc-data-roles"><div><span class="k">' + L('جهة التحكم بالبيانات', 'Data controller') + '</span><span class="v" style="font-size:16px">' + L('المنشأة', 'The provider') + '</span><span class="k">' + pname() + '</span></div><div><span class="k">' + L('جهة المعالجة', 'Data processor') + '</span><span class="v" style="font-size:16px">' + L('سمات', 'SIMAT') + '</span><span class="k">' + L('تشغّلها Diploidy بموجب اتفاقية معالجة بيانات', 'Operated by Diploidy under a data-processing agreement') + '</span></div><div><span class="k">' + L('مكان الاستضافة', 'Hosting') + '</span><span class="v" style="font-size:16px">' + L('داخل المملكة', 'Inside Saudi Arabia') + '</span><span class="k">[' + L('مزود الاستضافة', 'hosting provider') + ']</span></div><div><span class="k">' + L('ما يُحفظ', 'What is stored') + '</span><span class="v" style="font-size:16px">' + L('النتائج فقط', 'Results only') + '</span><span class="k">' + L('لا بيانات جينومية خام', 'No raw genomic data') + '</span></div></div>' +
      '<div class="note-box">' + ic('privacy') + '<div>' + L('البيانات الوراثية والصحية بيانات حساسة، فلا تُعالَج إلا بموافقة صريحة مسجّلة قابلة للسحب، وبأقل قدر لازم من الوصول. لا تُباع البيانات ولا تُستخدم لعمولات إحالة، ولا تحمل رسالة التوعية أي عرض.', 'Genetic and health data are sensitive data: they are processed only with explicit, recorded, withdrawable consent and minimum-necessary access. Data are never sold or used for referral commissions, and the awareness message carries no offer.') + '</div></div>';
    var rsel = function (id, key, opts, la, le) { return '<label for="' + id + '">' + L(la, le) + '<select class="cx-select" id="' + id + '" data-ret="' + key + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (state.ret[key] === o[0] ? ' selected' : '') + '>' + T(o[1], o[2]) + '</option>'; }).join('') + '</select></label>'; };
    var ret = '<div class="pc-form" id="pc-retention">' + rsel('pc-ret-res', 'res', [['policy', 'حسب سياسة السجلات الطبية لدى المنشأة', 'Per the provider’s medical-records policy'], ['10', '10 سنوات', '10 years'], ['15', '15 سنة', '15 years']], 'النتائج وملخصات الاستشارة', 'Results and counselling summaries') +
      rsel('pc-ret-link', 'link', [['90', 'يُعطَّل بعد 90 يومًا', 'Deactivated after 90 days'], ['180', 'يُعطَّل بعد 180 يومًا', 'Deactivated after 180 days'], ['365', 'يُعطَّل بعد سنة', 'Deactivated after one year']], 'الرابط الخاص', 'Private link') +
      rsel('pc-ret-log', 'log', [['2', 'سنتان', '2 years'], ['5', '5 سنوات', '5 years'], ['10', '10 سنوات', '10 years']], 'سجل الوصول', 'Access log') +
      '<button type="button" class="cbtn primary" data-act="ret-save" id="pc-ret-save">' + ic('check') + L('حفظ الإعدادات', 'Save settings') + '</button></div><p class="pc-note">' + L('الرابط الخاص يُعطَّل فورًا عند سحب الموافقة مهما كانت المدة. القيم توضيحية وتحددها المنشأة بصفتها جهة التحكم.', 'The private link is deactivated at once when consent is withdrawn, whatever the period. Values are illustrative and set by the provider as data controller.') + '</p>';
    var dsr = '<div class="tbl-wrap"><table class="ct" id="pc-dsr-table"><thead><tr><th>' + L('الطلب', 'Request') + '</th><th>' + L('النوع', 'Type') + '</th><th>' + L('صاحب البيانات', 'Data subject') + '</th><th>' + L('الاستلام', 'Received') + '</th><th>' + L('الحالة', 'Status') + '</th><th>' + L('إجراء', 'Action') + '</th></tr></thead><tbody>' +
      state.dsr.map(function (d) { var s = DSRS[d.st]; var act = d.st === 'open' ? '<button type="button" class="cbtn sm" data-act="dsr-next" data-id="' + d.id + '">' + L('بدء المعالجة', 'Start processing') + '</button>' : d.st === 'progress' ? '<button type="button" class="cbtn sm" data-act="dsr-next" data-id="' + d.id + '">' + ic('check') + L('إكمال', 'Complete') + '</button>' : '—'; return '<tr><td class="id">' + d.id + '</td><td>' + L(DSRT[d.type][0], DSRT[d.type][1]) + '</td><td>' + (typeof d.ref === 'string' ? '<span class="mono">' + S.esc(d.ref) + '</span>' : L(d.ref[0], d.ref[1])) + '</td><td class="id">' + d.recv + '</td><td><span class="chip ' + s[2] + '">' + L(s[0], s[1]) + '</span></td><td>' + act + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="pc-form" id="pc-dsr-form"><label for="pc-dsr-type">' + L('نوع الطلب', 'Request type') + '<select class="cx-select" id="pc-dsr-type">' + Object.keys(DSRT).map(function (k) { return '<option value="' + k + '"' + (k === state.dsrType ? ' selected' : '') + '>' + T(DSRT[k][0], DSRT[k][1]) + '</option>'; }).join('') + '</select></label><label for="pc-dsr-ref">' + L('رمز الأسرة أو رقم الملف', 'Family code or file number') + '<input class="cinput" id="pc-dsr-ref" dir="ltr" placeholder="FAM-0000" autocomplete="off"></label><button type="button" class="cbtn" data-act="dsr-add" id="pc-dsr-add">' + ic('plus') + L('تسجيل طلب', 'Log a request') + '</button></div>';
    var CH = [
      ['نظام حماية البيانات الشخصية · الهيئة السعودية للبيانات والذكاء الاصطناعي (سدايا)', 'Personal Data Protection Law (PDPL) · SDAIA', 'مصمَّم للتوافق · لم يُقيَّم بعد', 'Designed to align · not yet assessed'],
      ['نظام مزاولة المهن الصحية، المادة 21 (السرية المهنية)', 'Law of Practicing Healthcare Professions, Art. 21 (professional confidentiality)', 'مصمَّم للتوافق · لم يُقيَّم بعد', 'Designed to align · not yet assessed'],
      ['ترخيص وزارة الصحة للمنشأة ولخدمة الرعاية عن بُعد', 'MoH licensing of the provider and its telehealth service', 'مسؤولية المنشأة · لم يُقيَّم بعد', 'The provider’s responsibility · not yet assessed'],
      ['تصنيف البرمجية لدى الهيئة العامة للغذاء والدواء إن عُدّت جهازًا طبيًا', 'SFDA classification of the software, where it qualifies as a medical device', 'التصنيف لم يُحدَّد بعد', 'Classification not yet determined'],
      ['الضوابط الأساسية للأمن السيبراني · الهيئة الوطنية للأمن السيبراني', 'Essential Cybersecurity Controls · NCA', 'مصمَّم للتوافق · لم يُقيَّم بعد', 'Designed to align · not yet assessed']
    ];
    var check = '<div class="tbl-wrap"><table class="ct" id="pc-compliance"><thead><tr><th>' + L('البند', 'Item') + '</th><th>' + L('الحالة', 'Status') + '</th></tr></thead><tbody>' + CH.map(function (c) { return '<tr><td class="wrap">' + L(c[0], c[1]) + '</td><td><span class="chip warn">' + ic('clock') + L(c[2], c[3]) + '</span></td></tr>'; }).join('') + '</tbody></table></div><p class="pc-note">' + L('هذه البنود صُمّمت سمات لتتوافق معها، ولا يمثّل أيٌّ منها اعتمادًا أو شهادة.', 'SIMAT is designed to align with these items; none of them is an approval or a certificate.') + '</p>';
    var dpo = '<dl class="kv" id="pc-dpo"><dt>' + L('مسؤول حماية البيانات', 'Privacy officer') + '</dt><dd>[' + L('الاسم', 'name') + '] · ' + pname() + '</dd><dt>' + L('البريد', 'Email') + '</dt><dd class="mono">privacy@mithal.example</dd><dt>' + L('خط رعاية المرضى', 'Patient-care line') + '</dt><dd>[' + L('الرقم', 'number') + ']</dd><dt>' + L('اتفاقية معالجة البيانات', 'Data-processing agreement') + '</dt><dd>' + L('موقّعة بين المنشأة وDiploidy (توضيحي)', 'Signed between the provider and Diploidy (illustrative)') + '</dd></dl>';
    return head('البيانات والامتثال', 'Data and compliance', 'من يتحكم بالبيانات ومن يعالجها، وأين تُحفظ وإلى متى، وطلبات أصحاب البيانات', 'Who controls and who processes the data, where it is kept and for how long, and data-subject requests', ILLUS) +
      '<div class="cx-grid">' + panel('أدوار البيانات والاستضافة', 'Data roles and hosting', roles, { cls: 'span-12', id: 'pc-data-panel', noIllus: true }) +
      panel('طلبات أصحاب البيانات', 'Data-subject requests', dsr, { cls: 'span-7', id: 'pc-dsr-panel', subAr: 'الوصول، التصحيح، الحذف، سحب الموافقة', subEn: 'Access, correction, deletion, withdrawal of consent' }) +
      panel('التواصل بشأن الخصوصية', 'Privacy contact', dpo, { cls: 'span-5', id: 'pc-dpo-panel' }) +
      panel('مدد الاحتفاظ', 'Retention', ret, { cls: 'span-12', id: 'pc-ret-panel' }) +
      panel('قائمة التوافق', 'Alignment checklist', check, { cls: 'span-12', id: 'pc-check-panel', noIllus: true }) + '</div>';
  };

  /* ======================= 9. INTEGRATIONS ======================= */
  function ints() {
    var lab = isLab();
    var list = [
      ['lis', 'sample', TY().sysAr, TY().sysEn, 'HL7 v2 ORU · FHIR R4 DiagnosticReport', 'connected', ['نتائج الفحوص الوراثية التي أُجريت لدى المنشأة', 'Genetic test results performed at the provider'], [['ملخص النتيجة ونوع الفحص وتاريخه', 'Result summary, test type and date'], ['رقم ملف المريض لدى المنشأة', 'The patient’s file number at the provider'], ['العيادة الطالبة للفحص', 'The ordering clinic']], [['إشعار استلام فقط', 'An acknowledgement only']], '10:08'],
      ['appt', 'calendar', 'نظام المواعيد لدى المنشأة', 'The provider’s appointment system', 'FHIR R4 · Appointment, Slot', 'connected', ['حجز جلسات الاستشارة والتذكير بها', 'Booking counselling sessions and reminders'], [['المواعيد المتاحة', 'Available slots']], [['حجز بنوع الجلسة دون ذكر الحالة', 'A booking with the session type, not the condition']], '10:31'],
      ['rx', 'report', 'نظام الوصفات الإلكترونية لدى المنشأة', 'The provider’s e-prescription system', 'FHIR R4 · MedicationRequest', 'connected', ['وصفات يكتبها الطبيب المعالج بعد الجلسة عند الحاجة', 'Prescriptions written by the treating clinician after a session, where needed'], [['مرجع الوصفة', 'The prescription reference']], [['لا تُصدر سمات وصفة بنفسها', 'SIMAT never issues a prescription itself']], '09:15'],
      ['sms', 'message', 'بوابة الرسائل النصية', 'SMS gateway', 'REST', 'connected', ['إشعارات إلى المريض نفسه فقط: نتيجة جاهزة في البوابة، وتذكير بالموعد', 'Notices to the patient only: result ready in the portal, appointment reminders'], [['حالة التسليم', 'Delivery status']], [['نص لا يذكر الحالة ولا النتيجة، ولا يُرسل أبدًا إلى قريب', 'Text that names no condition or result, never sent to a relative']], '10:40'],
      ['nafath', 'key', 'نفاذ', 'Nafath', 'OIDC', 'connected', ['تسجيل دخول المرضى والموظفين والتحقق من الهوية، والبديل: رقم الملف ورمز لمرة واحدة', 'Sign-in and identity checks for patients and staff; alternative: file number plus one-time code'], [['تأكيد الهوية', 'Identity confirmation']], [['طلب تحقق', 'A verification request']], '10:44'],
      ['tele', 'phone', lab ? 'العيادة المتعاقدة عبر عيادة الاستشارة عن بُعد' : 'عيادة الاستشارة عن بُعد لدى المنشأة', lab ? 'Contracted clinic through the tele-clinic' : 'The provider’s tele-clinic', 'FHIR R4 · ServiceRequest, Encounter', 'connected', [lab ? 'إحالة مرضى المختبر إلى العيادة المتعاقدة' : 'جلسات الاستشارة عن بُعد', lab ? 'Referring the laboratory’s patients to the contracted clinic' : 'Remote counselling sessions'], [['حالة الجلسة', 'Session status']], [['ملخص النتيجة وسبب الإحالة', 'Result summary and referral reason']], '09:52']
    ];
    return list;
  }
  V.integrations = function () {
    return head('الربط بالأنظمة', 'Integrations', 'كل الروابط في هذا النموذج محاكاة. هذا ما سيعبر كل رابط عند التشغيل الفعلي.', 'Every connection in this demo is simulated. This is what would cross each one in production.', '') +
      '<div class="int-grid" id="pc-int-grid">' + ints().map(function (i) {
        return '<article class="int" id="pc-int-' + i[0] + '"><div class="ih"><span class="ic">' + ic(i[1]) + '</span><div><h3>' + L(i[2], i[3]) + '</h3><div class="std">' + i[4] + '</div></div></div><p class="muted" style="font-size:14px">' + L(i[6][0], i[6][1]) + '</p><div class="row" style="gap:8px">' + chip('ok', 'متصل', 'Connected', 'check') + SIM + '<span class="t-cap">' + L('آخر رسالة: اليوم ' + i[9], 'Last message: today ' + i[9]) + '</span></div><div class="pc-acts"><button type="button" class="cbtn sm" data-act="int-open" data-id="' + i[0] + '">' + ic('eye') + L('ما يعبر هذا الربط', 'What crosses it') + '</button><button type="button" class="cbtn sm" data-act="int-test" data-id="' + i[0] + '">' + ic('activity') + L('اختبار الاتصال', 'Test connection') + '</button></div></article>';
      }).join('') + '</div>' +
      '<div class="note-box">' + ic('privacy') + '<div>' + L('تقليل البيانات: لا يصل إلى أي نظام إلا ما تحتاجه خطوته، ولا تُرسل نتيجة أي شخص إلى أقاربه، ولا يُرسل شيء إلى قريب.', 'Data minimisation: each system receives only what its step needs; no one’s result is sent to relatives, and nothing is sent to a relative.') + '</div></div>';
  };
  function intDrawer(id) {
    var i = ints().filter(function (x) { return x[0] === id; })[0]; if (!i) return null;
    var li = function (a) { return '<ul class="rec-hx">' + a.map(function (x) { return '<li>' + L(x[0], x[1]) + '</li>'; }).join('') + '</ul>'; };
    return { title: L(i[2], i[3]), kicker: i[4] + ' · ' + T('محاكاة', 'Simulated'),
      body: '<dl class="kv"><dt>' + L('الغرض', 'Purpose') + '</dt><dd>' + L(i[6][0], i[6][1]) + '</dd><dt>' + L('الحالة', 'Status') + '</dt><dd>' + chip('ok', 'متصل', 'Connected', 'check') + ' ' + SIM + '</dd><dt>' + L('آخر رسالة', 'Last message') + '</dt><dd>' + L('اليوم ', 'Today ') + i[9] + '</dd></dl>' +
        '<h3>' + L('يصل إلى سمات', 'Into SIMAT') + '</h3>' + li(i[7]) + '<h3>' + L('يخرج من سمات', 'Out of SIMAT') + '</h3>' + li(i[8]) +
        '<div class="pc-acts"><button type="button" class="cbtn" data-act="int-test" data-id="' + i[0] + '">' + ic('activity') + L('اختبار الاتصال', 'Test connection') + '</button></div>' };
  }

  /* ======================= 10. REPORTS ======================= */
  V.reports = function () {
    var f = scale(), reg = Math.max(1, Math.round(31 * f)), t90 = Math.round(reg * .58);
    var tiles = [
      ['الوقت من النتيجة إلى الشرح (الوسيط)', 'Time from result to explanation (median)', '19 ' + T('ساعة', 'h')],
      ['الإقبال على الاستشارة', 'Counselling uptake', '78%'],
      ['مقياس القرار المستنير (تقييم ذاتي)', 'Informed-decision measure (self-reported)', '91%'],
      ['موافقات إبلاغ الأسرة بين من أكملوا الاستشارة', 'Family-notification consent among those counselled', '46%'],
      ['أقارب وافقوا بأنفسهم', 'Relatives who consented themselves', fmt(reg)],
      ['فُحصوا خلال 90 يومًا من أول نتيجة', 'Tested within 90 days of the first result', fmt(t90) + ' (' + pct(t90 / reg) + ')']
    ];
    var kp = '<div class="kpis" id="pc-rep-kpis">' + tiles.map(function (k) { return '<div class="kpi"><span class="k">' + L(k[0], k[1]) + '</span><span class="v">' + num(k[2]) + '</span></div>'; }).join('') + '</div>';
    var M = [['يونيو', 'Jun', 160, 71, 74, 9, 5], ['يوليو', 'Jul', 172, 73, 75, 10, 6], ['أغسطس', 'Aug', 168, 76, 77, 11, 6], ['سبتمبر', 'Sep', 181, 78, 77, 12, 7], ['أكتوبر', 'Oct', 190, 80, 79, 12, 7], ['نوفمبر', 'Nov', 176, 82, 78, 11, 7]];
    var mt = '<div class="tbl-wrap"><table class="ct" id="pc-rep-month"><thead><tr><th>' + L('الشهر', 'Month') + '</th><th class="n">' + L('نتائج مستلمة', 'Results received') + '</th><th class="n">' + L('شُرحت خلال 48 ساعة', 'Explained within 48 h') + '</th><th class="n">' + L('الإقبال على الاستشارة', 'Counselling uptake') + '</th><th class="n">' + L('أقارب سجّلوا', 'Relatives registered') + '</th><th class="n">' + L('فُحصوا خلال 90 يومًا', 'Tested within 90 days') + '</th></tr></thead><tbody>' +
      M.map(function (m) { return '<tr><td>' + L(m[0], m[1]) + '</td><td class="n">' + fmt(m[2] * f) + '</td><td class="n">' + m[3] + '%</td><td class="n">' + m[4] + '%</td><td class="n">' + fmt(m[5] * f) + '</td><td class="n">' + fmt(m[6] * f) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    var bt = '';
    if (hasBr()) {
      var B = { b1: [81, 77, 60], b2: [79, 80, 57], b3: [72, 74, 52] };
      bt = panel('حسب ' + TY().unit[0], 'By ' + TY().unit[1].toLowerCase(), '<div class="tbl-wrap"><table class="ct" id="pc-rep-branch"><thead><tr><th>' + L('الفرع', 'Branch') + '</th><th class="n">' + L('شُرحت خلال 48 ساعة', 'Explained within 48 h') + '</th><th class="n">' + L('الإقبال على الاستشارة', 'Counselling uptake') + '</th><th class="n">' + L('فُحصوا خلال 90 يومًا من المسجّلين', 'Tested within 90 days, of registered') + '</th></tr></thead><tbody>' +
        Object.keys(B).map(function (k) { return '<tr><td>' + bname(k) + '</td><td class="n">' + B[k][0] + '%</td><td class="n">' + B[k][1] + '%</td><td class="n">' + B[k][2] + '%</td></tr>'; }).join('') + '</tbody></table></div>', { cls: 'span-12', id: 'pc-rep-branch-panel' });
    }
    var per = '<label class="sr-only" for="pc-rperiod">' + L('الفترة', 'Period') + '</label><select class="cx-select" id="pc-rperiod">' + [['6m', 'آخر 6 أشهر', 'Last 6 months'], ['q', 'آخر ربع سنة', 'Last quarter'], ['12m', 'آخر 12 شهرًا', 'Last 12 months']].map(function (p) { return '<option value="' + p[0] + '"' + (state.rperiod === p[0] ? ' selected' : '') + '>' + T(p[1], p[2]) + '</option>'; }).join('') + '</select>';
    var exp = '<div class="pc-acts" id="pc-rep-export">' + per + '<button type="button" class="cbtn" data-act="export" data-v="csv" id="pc-exp-csv">' + ic('download') + L('تصدير CSV', 'Export CSV') + '</button><button type="button" class="cbtn" data-act="export" data-v="pdf" id="pc-exp-pdf">' + ic('report') + L('تصدير PDF', 'Export PDF') + '</button></div>';
    return head('التقارير', 'Reports', 'مؤشرات الجودة الخاصة بالمنشأة، مُجمَّعة وغير معرِّفة', 'The provider’s own quality indicators, aggregated and de-identified', exp) +
      kp + '<div class="cx-grid">' + panel('حسب الشهر', 'By month', mt + '<p class="pc-note">' + L('بيانات مُجمَّعة غير معرِّفة: لا أسماء ولا أرقام ملفات ولا رموز أسر. لا تعدّ سمات «إلغاء الزواج» مؤشرًا للنجاح؛ المؤشر أن يكون القرار مستنيرًا، أيًّا كان.', 'Aggregated, de-identified data: no names, file numbers or family codes. SIMAT never counts cancelled marriages as success; the indicator is an informed decision, whatever that decision is.') + '</p>', { cls: 'span-12', id: 'pc-rep-month-panel' }) + bt + '</div>';
  };

  /* ======================= 11. SETTINGS ======================= */
  V.settings = function () {
    var t = TY();
    var prof = '<div class="pc-form" id="pc-profile"><label for="pc-name">' + L('اسم المنشأة', 'Provider name') + '<input class="cinput" id="pc-name" value="' + S.esc(T(t.nameAr, t.nameEn)) + '"></label><label for="pc-licence">' + L('رقم الترخيص', 'Licence number') + '<input class="cinput" id="pc-licence" dir="ltr" value="[LIC-0000]"></label></div>' +
      '<fieldset class="fld" style="border:0;padding:0;margin:0"><legend class="lab" style="font-weight:600;font-size:14px;margin-bottom:6px">' + L('نوع المنشأة', 'Provider type') + '</legend><div class="opts" id="pc-type-opts">' + Object.keys(TYPES).map(function (k) { return '<label class="opt"><input type="radio" name="pc-type-r" value="' + k + '"' + (k === state.type ? ' checked' : '') + '><span><span class="ot">' + L(TYPES[k].ar, TYPES[k].en) + '</span><span class="os">' + L(TYPES[k].nameAr, TYPES[k].nameEn) + '</span></span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="pc-acts"><button type="button" class="cbtn primary" data-act="profile-save">' + ic('check') + L('حفظ', 'Save') + '</button></div>';
    var br = hasBr() ? '<div class="tbl-wrap"><table class="ct compact" id="pc-branches"><thead><tr><th>' + L('الفرع', 'Branch') + '</th><th>' + L('عيادة استشارة', 'Counselling clinic') + '</th><th>' + L('عيادة الاستشارة عن بُعد', 'Tele-clinic') + '</th></tr></thead><tbody>' + Object.keys(t.branches).map(function (k, i) { return '<tr><td>' + bname(k) + '</td><td>' + (i < 2 ? Y('نعم', 'Yes') : N('تُحال داخل الشبكة', 'Referred inside the network')) + '</td><td>' + Y('نعم', 'Yes') + '</td></tr>'; }).join('') + '</tbody></table></div>' :
      '<p class="pc-note" id="pc-branches">' + L('موقع واحد: ', 'Single site: ') + bname('b1') + (isLab() ? L(' · الاستشارة لدى عيادة متعاقدة', ' · counselling at a contracted clinic') : '') + '</p>';
    var users = { desk: 14, results: 6, gc: isLab() ? 2 : 5, doc: 38, lead: 1, dpo: 1, admin: 2 };
    var staff = '<div class="tbl-wrap"><table class="ct" id="pc-staff"><thead><tr><th>' + L('الدور', 'Role') + '</th><th>' + L('الصلاحيات', 'Permissions') + '</th><th class="n">' + L('المستخدمون', 'Users') + '</th><th>' + L('الدخول', 'Sign-in') + '</th></tr></thead><tbody>' +
      [['desk', 'المواعيد وأدوار الأسرة، دون الحالة أو النتيجة', 'Appointments and family roles, not the condition or result'], ['results', 'صندوق النتائج وحالة الربط بنظام المختبر', 'Results inbox and lab-system link status'], ['gc', 'المرضى المسندون: النتيجة والاستشارة ومسار إبلاغ الأسرة', 'Assigned patients: result, counselling and family-notification pathway'], ['doc', 'نتائج مرضاه وملخصات الاستشارة', 'His patients’ results and counselling summaries'], ['lead', 'لوحة المنشأة كاملة والتقارير', 'The whole provider console and reports'], ['dpo', 'دفتر الموافقات وسجل الوصول وطلبات أصحاب البيانات', 'Consent ledger, access log and data-subject requests'], ['admin', 'الإعدادات والمستخدمون والربط بالأنظمة، دون محتوى سريري', 'Settings, users and integrations, with no clinical content']].map(function (r) {
        var ro = ROLES.filter(function (x) { return x[0] === r[0]; })[0]; return '<tr><td><b>' + L(ro[1], ro[2]) + '</b></td><td class="wrap">' + L(r[1], r[2]) + '</td><td class="n">' + users[r[0]] + '</td><td>' + L('نفاذ', 'Nafath') + ' ' + SIM + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var langs = '<dl class="kv" id="pc-langs"><dt>' + L('اللغة الأساسية', 'Primary language') + '</dt><dd>' + L('العربية', 'Arabic') + '</dd><dt>' + L('اللغة الثانية', 'Second language') + '</dt><dd>' + L('الإنجليزية', 'English') + '</dd><dt>' + L('رسالة التوعية', 'Awareness message') + '</dt><dd>' + L('العربية والإنجليزية', 'Arabic and English') + '</dd><dt>' + L('مترجم', 'Interpreter') + '</dt><dd>' + L('عند الطلب في جلسة الاستشارة', 'On request in the counselling session') + '</dd></dl>';
    var gov = '<div class="pc-gov" id="pc-gov-note">' + ic('building') + '<div><b>' + L('قناة نشر بديلة', 'An alternative deployment channel') + '</b><br>' + L('تتوفر سمات أيضًا للتشغيل لدى جهة حكومية عبر القناة الحكومية (لوحة الجهة المشرفة). هذه القناة منفصلة عن لوحة المنشأة ولا تشاركها أي بيانات.', 'SIMAT can also be run by a government body through the government channel (authority console). That channel is separate from the provider console and shares no data with it.') + ' <a href="console.html">' + L('فتح لوحة الجهة المشرفة', 'Open the authority console') + '</a></div></div>';
    return head('الإعدادات', 'Settings', 'ملف المنشأة ونوعها، والفروع، والأدوار والصلاحيات، واللغات', 'Provider profile and type, branches, roles and permissions, languages', ILLUS) +
      '<div class="cx-grid">' + panel('ملف المنشأة', 'Provider profile', prof, { cls: 'span-7', id: 'pc-profile-panel' }) + panel(hasBr() ? TY().unit[0] : 'الموقع', hasBr() ? TY().unit[1] : 'Site', br, { cls: 'span-5', id: 'pc-branches-panel' }) +
      panel('أدوار الموظفين وصلاحياتهم', 'Staff roles and permissions', staff, { cls: 'span-12', id: 'pc-staff-panel' }) + panel('اللغات', 'Languages', langs, { cls: 'span-5', id: 'pc-langs-panel', noIllus: true }) +
      panel('بيانات العرض', 'Demo data', '<p class="pc-note">' + L('كل التغييرات في هذه اللوحة تُحفظ في ذاكرة الصفحة فقط، عدا نوع المنشأة.', 'Every change in this console is kept in page memory only, except the provider type.') + '</p><div class="pc-acts"><button type="button" class="cbtn" data-act="reset" id="pc-reset">' + ic('activity') + L('إعادة ضبط بيانات العرض', 'Reset demo data') + '</button></div>', { cls: 'span-7', id: 'pc-demo-panel', noIllus: true }) +
      '</div>' + gov;
  };

  /* ======================= DRAWER ======================= */
  var lastFocus = null;
  function drawerContent() {
    var d = state.drawer; if (!d) return null;
    return d.k === 'res' ? resDrawer(d.id) : d.k === 'fn' ? fnDrawer(d.id) : d.k === 'coun' ? counsDrawer(d.id) : d.k === 'cond' ? condDrawer(d.id) : d.k === 'con' ? conDrawer(d.id) : d.k === 'int' ? intDrawer(d.id) : d.k === 'letter' ? letterDrawer(d.id) : null;
  }
  function letterDrawer(fam) { var r = row(fam); return r ? { title: L('رسالة التوعية · ', 'Awareness message · ') + '<span class="mono">' + fam + '</span>', kicker: L('معاينة · لا تحمل اسمًا ولا نتيجة', 'Preview · no name and no result'), body: letter(r.cond, 'FL-' + fam.slice(4)) + '<div class="pc-acts"><button type="button" class="cbtn" data-act="open-fn" data-id="' + fam + '">' + ic('arrow') + L('العودة إلى المسار', 'Back to the pathway') + '</button></div>' } : null; }
  function renderDrawer(focus) {
    var el = document.getElementById('pc-drawer'), sc = document.getElementById('pc-drawer-scrim'), c = drawerContent();
    if (!c) { el.hidden = true; sc.hidden = true; el.innerHTML = ''; state.drawer = null; return; }
    var keep = el.querySelector('.db'), top = keep ? keep.scrollTop : 0;
    el.innerHTML = '<div class="dh"><div><div class="k">' + c.kicker + '</div><h2 id="pc-drawer-title">' + c.title + '</h2></div><button type="button" class="x" data-act="close" data-aria-ar="إغلاق" data-aria-en="Close" aria-label="' + T('إغلاق', 'Close') + '">' + ic('x') + '</button></div><div class="db" id="pc-drawer-body">' + c.body + '</div>';
    el.hidden = false; sc.hidden = false;
    if (!focus) { var nb = el.querySelector('.db'); if (nb) nb.scrollTop = top; }
    if (focus) { el.querySelector('.x').focus(); }
  }
  function openDrawer(k, id, from) {
    if (!state.drawer) lastFocus = from || document.activeElement;
    state.drawer = { k: k, id: id }; state.confirm = false;
    if (k === 'fn') state.board = id;
    renderDrawer(true); if (k === 'fn' && route() === 'notification') render(true);
  }
  function closeDrawer() {
    state.drawer = null; state.confirm = false; renderDrawer();
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus(); else document.getElementById('pc-view').focus({ preventScroll: true });
    lastFocus = null;
  }

  /* ======================= ACTIONS ======================= */
  var GC = ['مستشار وراثي', 'Genetic counsellor'];
  function fnConsent(fam) {
    var r = row(fam); r.fn = { stage: 1, regs: 0, tested: 0 }; delete state.cw['CON-' + fam.slice(4) + '-F'];
    log(GC[0], GC[1], 'سجّل موافقة مكتوبة على إبلاغ الأسرة', 'Recorded written consent to family notification', fam, 'result');
    S.toast(L('سُجّلت الموافقة المكتوبة على إبلاغ الأسرة', 'Written consent to family notification recorded'), 'check');
  }
  function fnWithdraw(fam) {
    var r = row(fam); r.fn.withdrawn = true; state.confirm = false;
    log(GC[0], GC[1], 'سجّل سحب موافقة إبلاغ الأسرة', 'Recorded withdrawal of family-notification consent', fam, 'result');
    S.toast(L('سُحبت الموافقة: توقف المسار وعُطّل الرابط الخاص', 'Consent withdrawn: the pathway stopped and the private link is deactivated'), 'stop');
  }
  function act(a, e) {
    var k = a.getAttribute('data-act'), id = a.getAttribute('data-id');
    if (k === 'close') { closeDrawer(); return; }
    if (k === 'open-res') { openDrawer('res', id, a); return; }
    if (k === 'open-fn') { openDrawer('fn', id, a); return; }
    if (k === 'cond-open') { openDrawer('cond', id, a); return; }
    if (k === 'int-open') { openDrawer('int', id, a); return; }
    if (k === 'fn-preview') { openDrawer('letter', id, a); return; }
    if (k === 'assign') {
      var v = (document.getElementById('pc-assign') || {}).value; if (!v) { S.toast(L('اختر مستشارًا أولًا', 'Choose a counsellor first'), 'alert'); return; }
      var r = ROWS.filter(function (x) { return x.res === id; })[0]; r.gc = v;
      log('رئيسة خدمة الوراثة', 'Genetics service lead', 'أسندت مستشارًا ' + v, 'Assigned counsellor ' + v, id, 'result');
      S.toast(L('أُسند ' + v + ' إلى ' + id, v + ' assigned to ' + id), 'user');
    } else if (k === 'offer-slot') {
      var r2 = ROWS.filter(function (x) { return x.res === id; })[0]; if (FLOW.indexOf(r2.st) < 2) r2.st = 'offered'; if (!r2.gc) r2.gc = counsellors()[0].id; r2.mode = 'tele';
      S.toast(isLab() ? L('أُحيل المريض إلى العيادة المتعاقدة وعُرض الموعد في بوابته (محاكاة)', 'Referred to the contracted clinic; the slot is offered in his portal (simulated)') : L('عُرض موعد في عيادة الاستشارة عن بُعد على المريض في بوابته (محاكاة)', 'A tele-clinic slot was offered to the patient in his portal (simulated)'), 'calendar');
    } else if (k === 'portal-notice') {
      S.toast(L('أُرسل إشعار إلى المريض: نتيجتك جاهزة في البوابة (محاكاة)', 'Notice sent to the patient: your result is ready in the portal (simulated)'), 'message');
    } else if (k === 'fn-consent') { fnConsent(id); }
    else if (k === 'fn-decline') { row(id).fn.declined = true; S.toast(L('سُجّل اختيار المريض عدم إبلاغ أسرته', 'The patient’s choice not to notify his family was recorded'), 'check'); }
    else if (k === 'fn-roles') { row(id).fn.stage = 2; S.toast(L('حُسبت الأدوار المعنية في الجولة الأولى: ', 'Roles concerned in the first round computed: ') + rolesBlock(row(id)), 'family'); }
    else if (k === 'fn-prepare') { row(id).fn.stage = 3; log(GC[0], GC[1], 'جهّز رسالة التوعية والرابط الخاص', 'Prepared the awareness message and private link', id, 'result'); S.toast(L('جُهّزت رسالة التوعية والرابط الخاص في بوابة المستفيد', 'Awareness message and private link ready in My SIMAT (patient portal)'), 'report'); }
    else if (k === 'fn-handover') { var r3 = row(id); r3.fn.stage = 4; r3.fn.share = 'printed'; r3.fn.regs = 0; r3.fn.tested = 0; log(GC[0], GC[1], 'سلّم للمريض نسخة مطبوعة للاطلاع من رسالة التوعية', 'Handed the patient a printed copy of the awareness message to read', id, 'result'); S.toast(L('سُجّل تسليم نسخة الاطلاع المطبوعة للمريض', 'Printed copy to read handed to the patient'), 'printer'); }
    else if (k === 'fn-withdraw') { state.confirm = true; renderDrawer(); var y = document.getElementById('pc-fn-withdraw-yes'); if (y) y.focus(); return; }
    else if (k === 'fn-withdraw-no') { state.confirm = false; renderDrawer(); var w = document.getElementById('pc-fn-withdraw'); if (w) w.focus(); return; }
    else if (k === 'fn-withdraw-yes') { fnWithdraw(id); }
    else if (k === 'letter-cond') { state.letterCond = a.getAttribute('data-v'); }
    else if (k === 'cond-request') { S.toast(L('سُجّل طلب إضافة حالة · يمرّ بالمراجعة السريرية قبل تفعيله', 'Condition request logged · it passes clinical review before going live'), 'layers'); return; }
    else if (k === 'con-withdraw') {
      var c = consents().filter(function (x) { return x.id === id; })[0];
      if (c.type === 'family') fnWithdraw(c.fam);
      else if (c.type === 'link') { var rr = row(c.fam); rr.linked = rr.linked.filter(function (x) { return x !== c.roleKey; }); (rr.unlinked = rr.unlinked || []).push({ k: c.roleKey, role: c.role }); S.toast(L('انتهى الربط بين الملفين، ويحتفظ كل طرف بسجله', 'The link between the two files ended; each keeps his own record'), 'link'); }
      else { state.cw[id] = true; S.toast(L('سُجّل السحب وتوقفت المعالجة المرتبطة به', 'Withdrawal recorded; processing under it has stopped'), 'stop'); }
      log('مسؤول حماية البيانات', 'Privacy officer', 'سجّل سحب موافقة', 'Recorded a consent withdrawal', id, 'none');
    }
    else if (k === 'dsr-next') { var d = state.dsr.filter(function (x) { return x.id === id; })[0]; d.st = d.st === 'open' ? 'progress' : 'done'; log('مسؤول حماية البيانات', 'Privacy officer', d.st === 'done' ? 'أكمل طلب صاحب بيانات' : 'بدأ معالجة طلب صاحب بيانات', d.st === 'done' ? 'Completed a data-subject request' : 'Started a data-subject request', id, 'none'); S.toast(L('حُدّثت حالة الطلب ' + id, 'Request ' + id + ' updated'), 'check'); }
    else if (k === 'dsr-add') {
      var ref = ((document.getElementById('pc-dsr-ref') || {}).value || '').trim().toUpperCase(), ty = (document.getElementById('pc-dsr-type') || {}).value || 'access';
      if (!/^[A-Z]{2,4}-?[0-9]{3,6}$/.test(ref)) { S.toast(L('أدخل رمز أسرة أو رقم ملف صحيحًا، مثل FAM-0427', 'Enter a valid family code or file number, such as FAM-0427'), 'alert'); var inp = document.getElementById('pc-dsr-ref'); if (inp) inp.focus(); return; }
      var n = 32 + state.dsr.length - 4; state.dsr.unshift({ id: 'DSR-0' + n, type: ty, ref: ref, recv: '2026-11-25', st: 'open' }); state.dsrType = ty;
      S.toast(L('سُجّل الطلب DSR-0' + n, 'Request DSR-0' + n + ' logged'), 'plus');
    }
    else if (k === 'ret-save') { log('مسؤول حماية البيانات', 'Privacy officer', 'حدّث مدد الاحتفاظ', 'Updated retention settings', '—', 'none'); S.toast(L('حُفظت مدد الاحتفاظ', 'Retention settings saved'), 'check'); return; }
    else if (k === 'int-test') { S.toast(L('تبادل رسالة اختبار بنجاح (محاكاة)', 'Test message exchanged successfully (simulated)'), 'activity'); return; }
    else if (k === 'export') { S.toast(L('جُهّز التصدير بصيغة ' + a.getAttribute('data-v').toUpperCase() + ' · نموذج عرض، لا يُنشأ ملف', a.getAttribute('data-v').toUpperCase() + ' export prepared · demo, no file is created'), 'download'); return; }
    else if (k === 'profile-save') { var pick = document.querySelector('input[name="pc-type-r"]:checked'); if (pick && pick.value !== state.type) { setType(pick.value); } S.toast(L('حُفظ ملف المنشأة', 'Provider profile saved'), 'check'); }
    else if (k === 'reset') { ROWS = BASE.map(function (r) { return JSON.parse(JSON.stringify(r)); }); state.audit = []; state.cw = {}; S.toast(L('أُعيد ضبط بيانات العرض', 'Demo data reset'), 'check'); }
    render(true); if (state.drawer) renderDrawer();
    if (state.drawer && !document.getElementById('pc-drawer').contains(document.activeElement)) { var nx = document.querySelector('#pc-drawer .pc-acts .cbtn.primary') || document.querySelector('#pc-drawer .x'); if (nx) nx.focus(); }
  }
  function setType(t) {
    state.type = t; state.branch = 'all'; state.rf.branch = 'all';
    try { localStorage.setItem(KEY_TYPE, t); } catch (e) {}
    if (state.drawer && !drawerContent()) state.drawer = null;
  }

  /* ======================= RENDER + EVENTS ======================= */
  function render(keepScroll) {
    renderNav(); renderTop();
    var v = document.getElementById('pc-view'), r = route();
    v.innerHTML = V[r]();
    v.setAttribute('data-route', r); document.body.setAttribute('data-pc-type', state.type);
    var tw = v.querySelector('.rt-wrap'); if (tw && window.SIMAT_ROLETREE) window.SIMAT_ROLETREE.center(v);
    var t = document.querySelector('meta[name="simat-title-' + lang() + '"]'); if (t) document.title = t.getAttribute('content');
  }
  function closeNav() { document.getElementById('pc-shell').setAttribute('data-nav', 'closed'); document.getElementById('pc-menu').setAttribute('aria-expanded', 'false'); }

  function boot() {
    render();
    var lastNarrow = window.innerWidth < 700;
    window.addEventListener('resize', function () { var n = window.innerWidth < 700; if (n !== lastNarrow) { lastNarrow = n; render(true); } });
    window.addEventListener('hashchange', function () { closeNav(); if (state.drawer) { state.drawer = null; renderDrawer(); } render(); document.getElementById('pc-view').focus({ preventScroll: true }); window.scrollTo(0, 0); });
    document.addEventListener('simat:lang', function () { render(true); if (state.drawer) renderDrawer(); });
    document.getElementById('pc-type').addEventListener('change', function (e) { setType(e.target.value); render(true); if (state.drawer) renderDrawer(); S.toast(L('نوع المنشأة: ' + TYPES[state.type].ar, 'Provider type: ' + TYPES[state.type].en), 'building'); });
    document.getElementById('pc-branch').addEventListener('change', function (e) { state.branch = e.target.value; state.rf.branch = 'all'; render(true); });
    document.getElementById('pc-menu').addEventListener('click', function () { var sh = document.getElementById('pc-shell'), open = sh.getAttribute('data-nav') !== 'open'; sh.setAttribute('data-nav', open ? 'open' : 'closed'); this.setAttribute('aria-expanded', open); if (open) { var a = document.querySelector('#pc-nav a'); if (a) a.focus(); } });
    document.getElementById('pc-scrim').addEventListener('click', closeNav);
    document.getElementById('pc-drawer-scrim').addEventListener('click', closeDrawer);
    document.addEventListener('change', function (e) {
      var id = e.target.id || '';
      if (id.indexOf('pc-rf-') === 0) { state.rf[id.slice(6)] = e.target.value; render(true); }
      else if (id.indexOf('pc-pf-') === 0) { state.pf[id.slice(6)] = e.target.value; render(true); }
      else if (id.indexOf('pc-cf-') === 0) { state.cf[id.slice(6)] = e.target.value; render(true); }
      else if (id === 'pc-viewas') { state.viewAs = e.target.value; render(true); var s = document.getElementById('pc-viewas'); if (s) s.focus(); }
      else if (id === 'pc-rperiod') { state.rperiod = e.target.value; S.toast(L('حُدّثت الفترة', 'Period updated'), 'calendar'); }
      else if (e.target.hasAttribute && e.target.hasAttribute('data-ret')) { state.ret[e.target.getAttribute('data-ret')] = e.target.value; }
      else if (id === 'pc-dsr-type') { state.dsrType = e.target.value; }
    });
    document.addEventListener('input', function (e) {
      if (e.target.id === 'pc-psearch') { state.pf.q = e.target.value; var pos = e.target.selectionStart; render(true); var s = document.getElementById('pc-psearch'); if (s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (x) {} } }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-act]');
      if (a && (a.closest('#pc-view') || a.closest('#pc-drawer'))) { e.preventDefault(); act(a, e); return; }
      var tr = e.target.closest('tr[data-res]'); if (tr) { openDrawer('res', tr.getAttribute('data-res'), tr); return; }
      var tc = e.target.closest('tr[data-con]'); if (tc) { openDrawer('con', tc.getAttribute('data-con'), tc); return; }
      var tg = e.target.closest('tr[data-coun]'); if (tg) { openDrawer('coun', tg.getAttribute('data-coun'), tg); return; }
      var tp = e.target.closest('tr[data-pat]');
      if (tp) { state.patient = tp.getAttribute('data-pat'); render(true); var d = document.getElementById('pc-patient-detail'); if (d && window.innerWidth < 1200) d.scrollIntoView({ block: 'start' }); var nr = document.querySelector('tr[data-pat="' + state.patient + '"]'); if (nr && window.innerWidth >= 1200) nr.focus({ preventScroll: true }); return; }
    });
    document.addEventListener('keydown', function (e) {
      var dr = document.getElementById('pc-drawer');
      if (e.key === 'Escape') { if (!dr.hidden) { closeDrawer(); } else closeNav(); return; }
      if (e.key === 'Tab' && !dr.hidden) {
        var f = Array.prototype.filter.call(dr.querySelectorAll('a[href], button:not([disabled]), select, input, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return x.offsetParent !== null; });
        if (!f.length) return; var first = f[0], last = f[f.length - 1];
        if (!dr.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr[data-res], tr[data-con], tr[data-coun], tr[data-pat]')) { e.preventDefault(); e.target.click(); }
    });
    var tip = document.getElementById('pc-tip');
    document.addEventListener('mousemove', function (e) {
      var t = e.target.closest && e.target.closest('[data-tip]');
      if (!t) { tip.hidden = true; return; }
      tip.innerHTML = t.getAttribute('data-tip'); tip.hidden = false;
      var x = e.clientX + 14, y = e.clientY + 14, w = tip.offsetWidth, h = tip.offsetHeight;
      if (x + w > window.innerWidth - 8) x = e.clientX - w - 14; if (y + h > window.innerHeight - 8) y = e.clientY - h - 14;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    });
    document.addEventListener('scroll', function () { tip.hidden = true; }, true);
  }
  window.SIMAT_PC = { state: state, render: render, routes: ROUTES.filter(function (r) { return r[0] !== 'g'; }).map(function (r) { return r[0]; }), setType: function (t) { if (TYPES[t]) { setType(t); render(true); } }, open: openDrawer, close: closeDrawer };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
