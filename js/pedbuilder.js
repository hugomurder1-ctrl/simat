/* SIMAT pedigree builder (clinician workspace, Family loop). Roles only.
   - Relatives are added by kinship role (العم / الخال, العمة / الخالة … kept distinct), never by name, date or free text.
     The builder has no text, date or name input anywhere: only buttons, a select and checkboxes.
   - Every relative's status is as reported by the patient; nothing here creates a record about a relative.
     State lives in this browser only (localStorage), with illustrative data.
   - Symbols follow standard pedigree nomenclature (Bennett et al. 1995/2008; 2022 focused revision): square = male,
     circle = female, filled = affected, centre dot = carrier (see the checklist note on the 2022 carrier change),
     diagonal slash = deceased, arrow + "P" = proband, double line = consanguineous partners, Roman numerals = generations.
     Symbols are never mirrored in Arabic; only the words change.
   - Who is concerned comes only from SIMAT's per-condition rulebook engine (js/kinship.js, window.SIMAT_KINSHIP) and the
     condition records (js/conditions-data.js). Rule-based, no generative AI. The tool suggests; the clinician confirms.
   - Original SIMAT code. Patterns credited: double-line consanguinity and PED export are common to pedigree tools
     (e.g. pedigreejs, Open Pedigree, QuickPed); no code from them is used.
   Public API: window.SIMAT_PEDBUILDER = { mount(el, lang), load(spec, conditionRecord), state(), engineInput(), suggestions(), exportPED(), exportJSON(), CASES } */
(function () {
  'use strict';
  var KEY = 'simat.pedbuilder.v1';
  var S = 108, R = 18, ROW = 205, TOP = 70, LEFT = 70, LABW = 98, BY = 0.68;

  /* ---------- words ---------- */
  var TX = {
    h: ['منشئ شجرة النسب (بالأدوار فقط)', 'Pedigree builder (roles only)'],
    intro: ['ارسم أسرة المريض بالأدوار كما يرويها المريض. لا أسماء ولا تواريخ ولا نصوص حرّة؛ ولا يُنشأ سجلّ لأيّ قريب. يُحفَظ في هذا المتصفّح فقط.',
      'Draw the patient’s family by role, as the patient reports it. No names, dates or free text; no record about any relative is created. Saved in this browser only.'],
    cond: ['الحالة', 'Condition'], mode: ['نمط الوراثة', 'Inheritance'],
    testRec: ['سجلّ اختبار فقط، غير محمَّل في سمات', 'Test record only, not a loaded SIMAT condition'],
    proband: ['المريض (صاحب النتيجة)', 'Patient (the person with the result)'],
    male: ['ذكر', 'Male'], female: ['أنثى', 'Female'],
    st_affected: ['مصاب', 'Affected'], st_carrier: ['حامل للصفة', 'Carrier'], st_unknown: ['غير معروف', 'Not known'], st_negative: ['فحص سلبي', 'Tested negative'],
    pside: ['جهة الأب', 'Father’s side'], mside: ['جهة الأم', 'Mother’s side'], sibs: ['الإخوة وأبناؤهم', 'Siblings and their children'],
    own: ['الشريك والأبناء', 'Partner and children'],
    partner: ['الزوج/الزوجة أو الخطيب/الخطيبة', 'Spouse or fiancé(e)'],
    consang: ['الوالدان أقارب بالدم', 'Parents are blood relatives'],
    c_none: ['لا', 'No'],
    c_fc_pp: ['أبناء عمّ: أبواهما أخوان', 'First cousins: their fathers are brothers'],
    c_fc_pm: ['هو ابن خالها وهي بنت عمّته', 'First cousins: his father and her mother are siblings'],
    c_fc_mp: ['هو ابن عمّتها وهي بنت خاله', 'First cousins: his mother and her father are siblings'],
    c_fc_mm: ['أبناء خالة: أمّاهما أختان', 'First cousins: their mothers are sisters'],
    c_other: ['أقارب بالدم، والدرجة غير محدّدة', 'Blood relatives, degree not stated'],
    loop: ['ارسم الأجداد المشتركين (حلقة القرابة)', 'Draw the shared great-grandparents (consanguinity loop)'],
    prel: ['الشريك من الأقارب بالدم', 'The partner is a blood relative'],
    example: ['ابدأ من مثال', 'Start from an example'], ex_none: ['—', '—'],
    undo: ['تراجع', 'Undo'], reset: ['إعادة المثال', 'Reset to the example'],
    ped: ['تصدير PED', 'Export PED'], json: ['تصدير JSON', 'Export JSON'],
    pedNote: ['ملف PED لا يحمل صفة الحامل ولا الوفاة ولا القرابة؛ هذه في ملف JSON.', 'A PED file cannot hold carrier, deceased or consanguinity; those are in the JSON file.'],
    sel: ['القريب المحدَّد', 'Selected relative'], selNone: ['اختر رمزًا في الشجرة لتعديل حالته.', 'Select a symbol in the tree to edit its status.'],
    deceased: ['متوفّى', 'Deceased'], minor: ['دون 18 سنة', 'Under 18'], reported: ['كما رواه المريض', 'As reported by the patient'],
    probandFixed: ['حالة المريض تُضبط من خانة المريض أعلاه؛ النتيجة موثّقة لدى المنشأة (*).', 'The patient’s status is set in the patient box above; the result is on file with the provider (*).'],
    spouseNote: ['شريك من خارج الأسرة: يُرسم لإظهار النسب فقط.', 'Partner from outside the family: drawn only to show descent.'],
    ggf: ['الجدّ الأكبر المشترك', 'Shared great-grandfather'], ggm: ['الجدّة الكبرى المشتركة', 'Shared great-grandmother'],
    pLabel: ['المريض', 'Patient'],
    deg_fc_pp: ['أبناء عمّ', '1st cousins'], deg_fc_mm: ['أبناء خالة', '1st cousins'], deg_fc_pm: ['أبناء عمومة', '1st cousins'], deg_fc_mp: ['أبناء عمومة', '1st cousins'], deg_other: ['أقارب', 'related'],
    hdr: ['راوي التاريخ العائلي: المريض · سبب رسم الشجرة: ', 'Historian: the patient · Reason for the pedigree: '], drawn: ['تاريخ الرسم: ', 'Drawn: '],
    k_star2: ['* بجانب قريب: نتيجته موثّقة بتقرير مختبر', '* beside a relative: result documented by a lab report'],
    spouse: ['شريك', 'Partner'],
    sug: ['من المعنيّ بالفحص؟ (من دليل الحالة)', 'Who is concerned? (from the condition’s rulebook)'],
    g_now: ['يُقترح عرض الفحص الآن', 'Suggested: offer testing now'],
    g_guard: ['عبر وليّ الأمر والطبيب (دون 18)', 'Through the guardian and clinician (under 18)'],
    g_pm: ['يُفحص ضمن الفحص قبل الزواج', 'Tested within premarital screening'],
    g_rev: ['يحتاج مراجعة سريرية', 'Needs clinical review'],
    g_later: ['خطوة لاحقة: فقط إن ثبت حمل القريب الأقرب', 'Later step: only if the closer relative tests positive'],
    g_dec: ['متوفّى: لا يُتواصل معه', 'Deceased: not contacted'],
    g_not: ['غير معنيّ بهذا النمط الوراثي', 'Not concerned under this inheritance mode'],
    g_below: ['دون حدّ الدعوة في الدليل', 'Below the rulebook’s invitation cut-off'],
    noneRows: ['لا أحد', 'None'],
    confirm: ['تأكيد الأدوار المقترحة', 'Confirm the suggested roles'],
    confirmed: ['أُكِّدت الأدوار وأُرسلت إلى «بوابة المستفيد» أدوارًا فقط (محاكاة). يُدخل المريض أرقام أقاربه بنفسه بعد موافقته؛ لا يجمعها موظفو المنشأة.',
      'Roles confirmed and passed to My SIMAT as roles only (simulated). The patient enters his relatives’ numbers himself after consenting; provider staff never collect them.'],
    changed: ['تغيّرت الأسرة بعد التأكيد؛ أكِّد من جديد.', 'The family changed after confirming; confirm again.'],
    engineNote: ['محسوب من دليل الحالة (محرّك سمات للقرابة، قواعد ثابتة، بلا ذكاء اصطناعي). اقتراح للطبيب، لا قرار.', 'Computed from the condition’s rulebook (SIMAT kinship engine, fixed rules, no AI). A suggestion for the clinician, not a decision.'],
    legend: ['المفتاح', 'Key'],
    k_m: ['ذكر', 'Male'], k_f: ['أنثى', 'Female'], k_aff: ['مصاب', 'Affected'], k_car: ['حامل للصفة', 'Carrier'], k_dec: ['متوفّى', 'Deceased'],
    k_p: ['المريض (P)', 'Patient (P)'], k_star: ['* نتيجة موثّقة لدى المنشأة', '* Result on file with the provider'],
    k_cons: ['خط مزدوج: شريكان أقارب بالدم', 'Double line: partners are blood relatives'],
    k_now: ['حلقة متّصلة: معنيّ الآن', 'Solid ring: concerned now'], k_later: ['حلقة متقطّعة: خطوة لاحقة', 'Dashed ring: later step'],
    k_rev: ['علامة !: مراجعة سريرية', '! mark: clinical review'],
    k_rep: ['كل ما سوى المريض كما رواه المريض.', 'Everything except the patient is as the patient reported it.'],
    partnerOutside: ['خارج العائلة', 'married in'],
    gen: ['الجيل', 'Generation'],
    count: ['العدد', 'Number'], plus: ['زيادة', 'Add'], minus: ['إنقاص', 'Remove'],
    tree: ['شجرة النسب بالأدوار فقط', 'Pedigree, roles only'],
    case1: ['مثال 1: ثلاسيميا بيتا، والدان أبناء عمّ', 'Example 1: β-thalassaemia, first-cousin parents'],
    case2: ['مثال 2: فقر الدم المنجلي، والدان حاملان وأخت متوفّاة', 'Example 2: sickle cell, carrier parents, a deceased sister']
  };
  var lang = 'ar';
  function T(k) { var v = TX[k]; return v ? (lang === 'ar' ? v[0] : v[1]) : k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- roles the builder draws (all come from the engine's role list) ---------- */
  var COUNTED = {
    p_uncle: 'pside', p_aunt: 'pside', cousin_pu_m: 'pside', cousin_pu_f: 'pside', cousin_pa_m: 'pside', cousin_pa_f: 'pside',
    m_uncle: 'mside', m_aunt: 'mside', cousin_mu_m: 'mside', cousin_mu_f: 'mside', cousin_ma_m: 'mside', cousin_ma_f: 'mside',
    brother: 'sibs', sister: 'sibs', nephew_b: 'sibs', niece_b: 'sibs', nephew_s: 'sibs', niece_s: 'sibs',
    partner: 'own', son: 'own', daughter: 'own'
  };
  var FIXED = ['pgf', 'pgm', 'mgf', 'mgm', 'father', 'mother'];
  var KIDS_OF = { p_uncle: ['cousin_pu_m', 'cousin_pu_f'], p_aunt: ['cousin_pa_m', 'cousin_pa_f'], m_uncle: ['cousin_mu_m', 'cousin_mu_f'], m_aunt: ['cousin_ma_m', 'cousin_ma_f'], brother: ['nephew_b', 'niece_b'], sister: ['nephew_s', 'niece_s'] };
  var MAX = 6;
  function K() { return window.SIMAT_KINSHIP; }
  function roleDef(id) { var r = (K() && K().ROLES) || []; for (var i = 0; i < r.length; i++) if (r[i].id === id) return r[i]; return null; }
  function roleLabel(id, sex) {
    if (id === 'index') return T('pLabel');
    if (id === 'partner') return T('partner');
    if (id === 'spouse') return T('spouse');
    if (id === 'ggf' || id === 'ggm') return T(id);
    var d = roleDef(id); if (!d) return id;
    var s = lang === 'ar' ? d.ar : d.en;
    return lang === 'ar' ? s : s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- cases ---------- */
  var CASES = {
    case1: { cond: 'beta-thalassaemia', probandSex: 'F', probandStatus: 'affected', parentsRel: 'fc_pp', loop: true, partnerRel: false,
      counts: { p_uncle: 1, m_aunt: 1, brother: 1, sister: 1 }, inst: {} },
    case1b: { cond: 'beta-thalassaemia', probandSex: 'F', probandStatus: 'affected', parentsRel: 'fc_pp', loop: false, partnerRel: false,
      counts: { p_uncle: 1, m_aunt: 1, brother: 1, sister: 1 }, inst: {} },
    case2: { cond: 'sickle-cell-disease', probandSex: 'M', probandStatus: 'affected', parentsRel: 'none', loop: false, partnerRel: false,
      counts: { brother: 1, sister: 1 }, inst: { father: { st: 'carrier', known: true }, mother: { st: 'carrier', known: true }, 'sister#1': { dec: true } } },
    case3: { cond: 'g6pd-deficiency', probandSex: 'M', probandStatus: 'affected', parentsRel: 'none', loop: false, partnerRel: false,
      counts: { sister: 1, m_uncle: 1, m_aunt: 1 }, inst: {} }
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var st = null, hist = [], extraCond = null, selected = null, confirmedSig = null, root = null;
  function conditions() {
    var list = (window.SIMAT_CONDITIONS || []).filter(function (c) { return c.status === 'live'; });
    if (extraCond && !list.some(function (c) { return c.id === extraCond.id; })) list = list.concat([extraCond]);
    return list;
  }
  function cond() { var l = conditions(); for (var i = 0; i < l.length; i++) if (l[i].id === st.cond) return l[i]; return l[0]; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ st: st, confirmedSig: confirmedSig })); } catch (e) {} }
  function restore() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.st && o.st.counts) { st = o.st; confirmedSig = o.confirmedSig || null; } } catch (e) {}
    if (!st || !conditions().some(function (c) { return c.id === st.cond; })) st = clone(CASES.case1);
  }
  function push() { hist.push(JSON.stringify(st)); if (hist.length > 60) hist.shift(); }
  function change(fn) { push(); fn(); save(); draw(); }

  /* ---------- the family model, built from the counts ---------- */
  function cnt(r) { return Math.max(0, Math.min(MAX, (st.counts && st.counts[r]) || 0)); }
  function sexOf(role) { if (role === 'index') return st.probandSex; if (role === 'partner') return st.probandSex === 'M' ? 'F' : 'M'; var d = roleDef(role); return d ? d.sex : null; }
  function inst(id) { return (st.inst && st.inst[id]) || {}; }
  function person(id, role, sex, extra) {
    var o = { id: id, role: role, sex: sex, kids: [], spouse: null };
    for (var k in extra) o[k] = extra[k];
    return o;
  }
  function model() {
    var P = {}, list = [];
    function add(p) { P[p.id] = p; list.push(p); return p; }
    FIXED.forEach(function (r) { add(person(r, r, sexOf(r))); });
    function many(role) { var out = []; for (var i = 1; i <= cnt(role); i++) out.push(add(person(role + '#' + i, role, sexOf(role)))); return out; }
    var idx = add(person('index', 'index', st.probandSex));
    var pU = many('p_uncle'), pA = many('p_aunt'), mU = many('m_uncle'), mA = many('m_aunt');
    var br = many('brother'), si = many('sister');
    var pt = cnt('partner') ? add(person('partner#1', 'partner', sexOf('partner'))) : null;
    var so = many('son'), da = many('daughter');
    /* children of a counted role attach to its first instance, with a married-in partner */
    function kidsFor(arr, role, spouseSide) {
      var ks = []; (KIDS_OF[role] || []).forEach(function (kr) { ks = ks.concat(many(kr)); });
      if (!ks.length) return;
      if (!arr.length) { ks.forEach(function (k) { delete P[k.id]; list.splice(list.indexOf(k), 1); }); return; }
      var par = arr[0], sp = add(person(par.id + '~sp', 'spouse', par.sex === 'M' ? 'F' : 'M', { marriedIn: true }));
      par.spouse = sp; par.spouseSide = spouseSide; par.kids = ks;
      ks.forEach(function (k) { k.f = par.sex === 'M' ? par.id : sp.id; k.m = par.sex === 'F' ? par.id : sp.id; });
    }
    kidsFor(pU, 'p_uncle', 'L'); kidsFor(pA, 'p_aunt', 'L'); kidsFor(mU, 'm_uncle', 'R'); kidsFor(mA, 'm_aunt', 'R');
    kidsFor(br, 'brother', 'L'); kidsFor(si, 'sister', 'R');
    /* the patient's own children */
    var ownKids = so.concat(da);
    if (ownKids.length || pt) {
      var sp = pt || add(person('index~sp', 'spouse', st.probandSex === 'M' ? 'F' : 'M', { marriedIn: true }));
      idx.spouse = sp; idx.spouseSide = 'R'; idx.kids = ownKids;
      ownKids.forEach(function (k) { k.f = st.probandSex === 'M' ? 'index' : sp.id; k.m = st.probandSex === 'F' ? 'index' : sp.id; });
    }
    /* parents and grandparents */
    var F = P.father, M = P.mother;
    F.spouse = M; F.spouseSide = 'R'; F.kids = br.concat([idx], si);
    F.kids.forEach(function (k) { k.f = 'father'; k.m = 'mother'; });
    pU.concat(pA, [F]).forEach(function (k) { k.f = 'pgf'; k.m = 'pgm'; });
    [M].concat(mU, mA).forEach(function (k) { k.f = 'mgf'; k.m = 'mgm'; });
    var loop = st.loop && /^fc_/.test(st.parentsRel || '');
    if (loop) {
      add(person('ggf', 'ggf', 'M')); add(person('ggm', 'ggm', 'F'));
      var pair = { fc_pp: ['pgf', 'mgf'], fc_pm: ['pgf', 'mgm'], fc_mp: ['pgm', 'mgf'], fc_mm: ['pgm', 'mgm'] }[st.parentsRel];
      pair.forEach(function (g) { P[g].f = 'ggf'; P[g].m = 'ggm'; });
    }
    return { P: P, list: list, idx: idx, loop: loop, pU: pU, pA: pA, mU: mU, mA: mA };
  }

  /* ---------- layout: slots left to right, generations top to bottom ---------- */
  function layout(m) {
    var g0 = m.loop ? 1 : 0;   /* generation index of the grandparents */
    function width(p) { var self = p.spouse ? 2 : 1, kw = 0; p.kids.forEach(function (k) { kw += width(k); }); return Math.max(self, kw); }
    function place(p, x0, gen) {
      var w = width(p), cx = x0 + w / 2, kw = 0;
      p.gen = gen;
      if (p.spouse) {
        var left = p.spouseSide === 'L';
        p.x = left ? cx + 0.5 : cx - 0.5; p.spouse.x = left ? cx - 0.5 : cx + 0.5; p.spouse.gen = gen;
      } else p.x = cx;
      p.kids.forEach(function (k) { kw += width(k); });
      var kx = cx - kw / 2;
      p.kids.forEach(function (k) { place(k, kx, gen + 1); kx += width(k); });
      return w;
    }
    var x = 0, genP = g0 + 1;
    m.pU.concat(m.pA).forEach(function (p) { x += place(p, x, genP); });
    x += place(m.P.father, x, genP);   /* father + mother + the patient's sibship */
    m.mU.concat(m.mA).forEach(function (p) { x += place(p, x, genP); });
    /* grandparents over their children; inner partners are the related ones when a loop is drawn (Resta et al. 2023:
       sex no longer fixes left or right) */
    var ord = { fc_pp: [['pgm', 'pgf'], ['mgf', 'mgm']], fc_pm: [['pgm', 'pgf'], ['mgm', 'mgf']], fc_mp: [['pgf', 'pgm'], ['mgf', 'mgm']], fc_mm: [['pgf', 'pgm'], ['mgm', 'mgf']] };
    var o = (m.loop && ord[st.parentsRel]) || [['pgf', 'pgm'], ['mgf', 'mgm']];
    function span(ids) { var xs = ids.map(function (id) { return m.P[id].x; }); return [Math.min.apply(null, xs), Math.max.apply(null, xs)]; }
    var ps = span(m.pU.concat(m.pA).map(function (p) { return p.id; }).concat(['father']));
    var ms = span(['mother'].concat(m.mU.concat(m.mA).map(function (p) { return p.id; })));
    var pc = (ps[0] + ps[1]) / 2, mc = (ms[0] + ms[1]) / 2;
    if (mc - pc < 2) { var d = (2 - (mc - pc)) / 2; pc -= d; mc += d; }
    m.P[o[0][0]].x = pc - 0.5; m.P[o[0][1]].x = pc + 0.5; m.P[o[1][0]].x = mc - 0.5; m.P[o[1][1]].x = mc + 0.5;
    ['pgf', 'pgm', 'mgf', 'mgm'].forEach(function (id) { m.P[id].gen = g0; });
    if (m.loop) {
      var pair = { fc_pp: ['pgf', 'mgf'], fc_pm: ['pgf', 'mgm'], fc_mp: ['pgm', 'mgf'], fc_mm: ['pgm', 'mgm'] }[st.parentsRel];
      var c = (m.P[pair[0]].x + m.P[pair[1]].x) / 2;
      m.P.ggf.x = c - 0.5; m.P.ggm.x = c + 0.5; m.P.ggf.gen = 0; m.P.ggm.gen = 0;
    }
    /* shift so the leftmost slot is 0 */
    var minX = Math.min.apply(null, m.list.map(function (p) { return p.x; }));
    m.list.forEach(function (p) { p.x -= minX; });
    m.maxX = Math.max.apply(null, m.list.map(function (p) { return p.x; }));
    m.gens = Math.max.apply(null, m.list.map(function (p) { return p.gen; })) + 1;
    /* individual numbers per generation, left to right (I-1, II-3 …) */
    var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    for (var g = 0; g < m.gens; g++) {
      m.list.filter(function (p) { return p.gen === g; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (p, i) { p.num = ROM[g] + '-' + (i + 1); });
    }
    m.ROM = ROM;
    return m;
  }

  /* ---------- engine ---------- */
  function statusOf(p) {
    if (p.role === 'index') return st.probandStatus;
    return inst(p.id).st || 'unknown';
  }
  /* The exact input given to the rulebook engine. Plural roles never pass a reported result (the engine has one row per
     role); singular ancestors pass a result only when it is marked "result on file". Deceased-only roles are not offered. */
  function engineInput(m) {
    m = m || model();
    var exists = {}, minors = {}, known = {};
    ((K() && K().ROLES) || []).forEach(function (r) { exists[r.id] = false; });
    m.list.forEach(function (p) {
      if (p.role === 'index' || p.role === 'spouse' || p.role === 'ggf' || p.role === 'ggm' || p.role === 'partner') return;
      if (!inst(p.id).dec) exists[p.role] = true;
      if (inst(p.id).minor) minors[p.role] = true;
    });
    FIXED.forEach(function (r) {
      var i = inst(r);
      if (i.known && (i.st === 'carrier' || i.st === 'affected')) known[r] = 'positive';
      else if (i.known && i.st === 'negative') known[r] = 'negative';
    });
    return { condition: cond().id, proband: { sex: st.probandSex, status: st.probandStatus },
      family: { exists: exists, minors: minors, known: known, parents_related: (st.parentsRel || 'none') !== 'none', partner_related: !!(st.partnerRel && cnt('partner')), has_partner: !!cnt('partner') } };
  }
  function suggestions(m) {
    var inp = engineInput(m), c = cond();
    var res;
    try { res = K().atRisk(c, inp.proband, inp.family); } catch (e) { return { error: String(e.message || e), rows: [] }; }
    var g = { now: [], guard: [], pm: [], rev: [], later: [], dec: [], not: [], below: [] };
    var map = { request_contact: 'now', guardian_route: 'guard', premarital_screening: 'pm', clinical_review: 'rev', after_positive: 'later', not_at_risk: 'not', below_cutoff: 'below', already_tested: 'not' };
    res.rows.forEach(function (r) {
      if (r.role === 'partner' && !cnt('partner')) return;
      var k = map[r.action] || 'not'; g[k].push(r);
    });
    /* roles drawn but all deceased: shown apart (excluded from the engine's rows by `exists`) */
    m.list.forEach(function (p) {
      if (inst(p.id).dec && p.role !== 'index' && p.role !== 'spouse' && !inp.family.exists[p.role] && !g.dec.some(function (r) { return r.role === p.role; }))
        g.dec.push({ role: p.role, label: { ar: roleLabel(p.role), en: roleLabel(p.role) } });
    });
    return { groups: g, mode: res.mode_label, input: inp };
  }
  function sig() { return JSON.stringify(engineInput()); }

  /* ---------- text fitting ---------- */
  var ctx = null;
  function tw(s, size, weight) {
    if (!ctx) { try { ctx = document.createElement('canvas').getContext('2d'); } catch (e) {} }
    if (!ctx) return String(s).length * size * 0.56;
    var fam = (root && getComputedStyle(root).fontFamily) || 'sans-serif';
    ctx.font = (weight || 400) + ' ' + size + 'px ' + fam;
    return ctx.measureText(String(s)).width * 1.06 + 2;
  }
  function wrap(s, size, width, maxLines) {
    var words = String(s).split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (tw(t, size) <= width || !cur) cur = t; else { lines.push(cur); cur = w; } });
    if (cur) lines.push(cur);
    if (lines.length > maxLines || lines.some(function (l) { return tw(l, size) > width; })) return null;
    return lines;
  }
  function fit(s, width, maxLines) {
    for (var size = 12; size >= 9; size -= 0.5) { var l = wrap(s, size, width, maxLines); if (l) return { lines: l, size: size }; }
    return { lines: [s], size: 9 };
  }

  /* ---------- SVG ---------- */
  function px(p) { return LEFT + p.x * S + S / 2; }
  function py(p) { return TOP + p.gen * ROW; }
  function draw() {
    if (!root) return;
    var m = layout(model()), sg = suggestions(m), out = '', lines = '', W = LEFT + (m.maxX + 1) * S + 30, H = TOP + (m.gens - 1) * ROW + 110;
    var ring = {}; /* role -> 'now' | 'later' | 'rev' */
    if (sg.groups) {
      ['now', 'guard'].forEach(function (k) { sg.groups[k].forEach(function (r) { ring[r.role] = 'now'; }); });
      sg.groups.later.forEach(function (r) { ring[r.role] = ring[r.role] || 'later'; });
      sg.groups.rev.forEach(function (r) { ring[r.role] = ring[r.role] || 'rev'; });
      sg.groups.pm.forEach(function (r) { ring[r.role] = ring[r.role] || 'later'; });
    }
    function L(x1, y1, x2, y2, cls) { lines += '<line class="' + (cls || 'pb-l') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
    /* partner lines (double when consanguineous) and descent */
    m.list.forEach(function (p) {
      if (!p.spouse) return;
      var a = p, b = p.spouse, y = py(a), x1 = Math.min(px(a), px(b)) + R, x2 = Math.max(px(a), px(b)) - R;
      var cons = (p.id === 'father' && st.parentsRel && st.parentsRel !== 'none') || (p.id === 'index' && b.role === 'partner' && st.partnerRel);
      if (cons) { L(x1, y - 3, x2, y - 3, 'pb-l pb-cons'); L(x1, y + 3, x2, y + 3, 'pb-l pb-cons'); } else L(x1, y, x2, y);
      /* degree of relationship above the line when the pedigree does not show it (Bennett et al. 2008) */
      if (cons && !(p.id === 'father' && m.loop)) { var dg = T(p.id === 'father' ? (/^fc_/.test(st.parentsRel) ? 'deg_' + st.parentsRel : 'deg_other') : 'deg_other'), fd = fit(dg, x2 - x1 - 6, 1);
        out += '<text class="pb-deg" x="' + ((x1 + x2) / 2) + '" y="' + (y - 9) + '" text-anchor="middle"' + (lang === 'ar' ? ' direction="rtl"' : '') + ' font-size="' + Math.min(fd.size, 10.5) + '">' + esc(dg) + '</text>'; }
      if (p.kids.length) {
        var mx = (px(a) + px(b)) / 2, by = y + ROW * BY, xs = p.kids.map(px);
        L(mx, y + (cons ? 3 : 0), mx, by);
        L(Math.min.apply(null, xs.concat(mx)), by, Math.max.apply(null, xs.concat(mx)), by);
        p.kids.forEach(function (k) { L(px(k), by, px(k), py(k) - R); });
      }
    });
    /* grandparent couples */
    function gpair(a, b, kids) {
      var A = m.P[a], B = m.P[b], y = py(A), x1 = Math.min(px(A), px(B)) + R, x2 = Math.max(px(A), px(B)) - R;
      L(x1, y, x2, y);
      var mx = (px(A) + px(B)) / 2, by = y + ROW * BY, xs = kids.map(function (id) { return px(m.P[id]); });
      L(mx, y, mx, by); L(Math.min.apply(null, xs.concat(mx)), by, Math.max.apply(null, xs.concat(mx)), by);
      kids.forEach(function (id) { L(px(m.P[id]), by, px(m.P[id]), py(m.P[id]) - R); });
    }
    gpair('pgf', 'pgm', m.pU.concat(m.pA).map(function (p) { return p.id; }).concat(['father']));
    gpair('mgf', 'mgm', ['mother'].concat(m.mU.concat(m.mA).map(function (p) { return p.id; })));
    if (m.loop) {
      var pair = { fc_pp: ['pgf', 'mgf'], fc_pm: ['pgf', 'mgm'], fc_mp: ['pgm', 'mgf'], fc_mm: ['pgm', 'mgm'] }[st.parentsRel];
      gpair('ggf', 'ggm', pair);
    }
    /* generation numerals */
    for (var g = 0; g < m.gens; g++) out += '<text class="pb-gen" x="' + 24 + '" y="' + (TOP + g * ROW + 5) + '" text-anchor="middle">' + m.ROM[g] + '</text>';
    /* symbols */
    m.list.forEach(function (p) {
      var x = px(p), y = py(p), s = statusOf(p), i = inst(p.id), sym = '';
      var r = ring[p.role] && p.role !== 'index' && !i.dec ? ring[p.role] : null;
      if (r === 'now') sym += '<circle class="pb-ring" cx="' + x + '" cy="' + y + '" r="' + (R + 8) + '"/>';
      if (r === 'later') sym += '<circle class="pb-ring pb-ring-later" cx="' + x + '" cy="' + y + '" r="' + (R + 8) + '"/>';
      var fill = s === 'affected' ? '#103500' : '#FFFFFF';
      if (p.sex === 'M') sym += '<rect class="pb-sym" x="' + (x - R) + '" y="' + (y - R) + '" width="' + 2 * R + '" height="' + 2 * R + '" fill="' + fill + '"/>';
      else if (p.sex === 'F') sym += '<circle class="pb-sym" cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + fill + '"/>';
      else sym += '<rect class="pb-sym" x="' + (x - R * 0.9) + '" y="' + (y - R * 0.9) + '" width="' + 1.8 * R + '" height="' + 1.8 * R + '" fill="' + fill + '" transform="rotate(45 ' + x + ' ' + y + ')"/>';
      if (s === 'carrier') sym += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#103500"/>';
      if (i.dec) sym += '<line class="pb-dec" x1="' + (x - R - 6) + '" y1="' + (y + R + 6) + '" x2="' + (x + R + 6) + '" y2="' + (y - R - 6) + '"/>';
      if (r === 'rev') sym += '<g class="pb-rev"><circle cx="' + (x + R + 4) + '" cy="' + (y - R - 4) + '" r="8"/><text x="' + (x + R + 4) + '" y="' + (y - R) + '" text-anchor="middle">!</text></g>';
      if (p.role === 'index') {
        sym += '<line class="pb-arrow" x1="' + (x - R - 22) + '" y1="' + (y + R + 16) + '" x2="' + (x - R - 3) + '" y2="' + (y + R - 3) + '"/>' +
          '<path class="pb-arrowhead" d="M ' + (x - R - 1) + ' ' + (y + R - 1) + ' l -9 2 l 7 7 z"/>' +
          '<text class="pb-p" x="' + (x - R - 30) + '" y="' + (y + R + 22) + '" text-anchor="middle">P</text>' +
          '<text class="pb-star" x="' + (x + R + 7) + '" y="' + (y - R + 4) + '">*</text>';
      } else if (i.known && s !== 'unknown') sym += '<text class="pb-star" x="' + (x - R - 14) + '" y="' + (y - R + 4) + '">*</text>';
      /* labels: number, role, status */
      var dir = lang === 'ar' ? ' direction="rtl"' : '';
      var ly = y + R + (p.role === 'index' ? 34 : 18), lab = '';
      lab += '<text class="pb-num" x="' + x + '" y="' + ly + '" text-anchor="middle">' + esc(p.num) + '</text>';
      var LH = lang === 'ar' ? 1.75 : 1.4;
      ly += Math.round(10 * LH) + 2;
      var rl = p.marriedIn ? T('spouse') + (p.role === 'partner' ? '' : '') : roleLabel(p.role, p.sex);
      var f = fit(rl, LABW, 2);
      f.lines.forEach(function (ln) { lab += '<text class="pb-role" x="' + x + '" y="' + ly + '" text-anchor="middle"' + dir + ' font-size="' + f.size + '">' + esc(ln) + '</text>'; ly += Math.round(f.size * LH) + 1; });
      var sub = p.marriedIn ? T('partnerOutside') : (s !== 'unknown' ? T('st_' + s) : '');
      if (sub) { var f2 = fit(sub, LABW, 1); lab += '<text class="pb-sub" x="' + x + '" y="' + (ly + 2) + '" text-anchor="middle"' + dir + ' font-size="' + Math.min(f2.size, 11) + '">' + esc(sub) + '</text>'; }
      var aria = rl + (sub ? ', ' + sub : '') + (i.dec ? ', ' + T('deceased') : '');
      var editable = !p.marriedIn && p.role !== 'ggf' && p.role !== 'ggm';
      out += '<g class="pb-node' + (selected === p.id ? ' pb-on' : '') + '" data-id="' + esc(p.id) + '" data-role="' + esc(p.role) + '" data-ring="' + (r || '') + '"' +
        (editable ? ' tabindex="0" role="button"' : '') + ' aria-label="' + esc(aria) + '">' + sym + lab + '</g>';
    });
    var svg = '<svg class="pb-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(T('tree')) + '"><g>' + lines + '</g>' + out + '</svg>';
    root.querySelector('.pb-canvas').innerHTML = svg;
    var hd = root.querySelector('.pb-hdr'); if (hd) { var c0 = cond(); hd.textContent = T('hdr') + (lang === 'ar' ? c0.names.ar : c0.names.en) + ' · ' + T('drawn') + new Date().toISOString().slice(0, 10); }
    renderSide(m, sg);
    renderControls();
  }

  /* ---------- side panels ---------- */
  function rowsHtml(rows) {
    if (!rows.length) return '<span class="pb-muted">' + esc(T('noneRows')) + '</span>';
    return rows.map(function (r) {
      var lb = r.label ? (lang === 'ar' ? r.label.ar : r.label.en) : roleLabel(r.role);
      if (r.role !== 'partner' && lang !== 'ar') lb = roleLabel(r.role);
      var ch = r.prior_fraction && r.prior_fraction !== '1' ? ' <span class="pb-muted">(' + esc(r.prior_fraction) + ')</span>' : '';
      return '<li data-role="' + esc(r.role) + '">' + esc(lb) + ch + '</li>';
    }).join('');
  }
  function renderSide(m, sg) {
    var box = root.querySelector('.pb-sug');
    if (sg.error) { box.innerHTML = '<p class="pb-muted">' + esc(sg.error) + '</p>'; return; }
    var G = sg.groups, h = '<h4>' + esc(T('sug')) + '</h4><p class="pb-muted pb-small">' + esc(T('mode')) + ': ' + esc(lang === 'ar' ? sg.mode.ar : sg.mode.en) + '</p>';
    [['now', 'g_now'], ['guard', 'g_guard'], ['pm', 'g_pm'], ['rev', 'g_rev'], ['later', 'g_later'], ['dec', 'g_dec']].forEach(function (k) {
      if (k[0] !== 'now' && !G[k[0]].length) return;
      h += '<div class="pb-grp" data-grp="' + k[0] + '"><b>' + esc(T(k[1])) + '</b><ul>' + rowsHtml(G[k[0]]) + '</ul></div>';
    });
    var notN = G.not.length + G.below.length;
    if (notN) h += '<details class="pb-grp" data-grp="not"><summary>' + esc(T('g_not')) + ' · ' + notN + '</summary><ul>' + rowsHtml(G.not.concat(G.below)) + '</ul></details>';
    var s = sig(), ok = confirmedSig === s;
    h += '<p class="pb-muted pb-small">' + esc(T('engineNote')) + '</p>';
    h += '<button type="button" class="sm-btn sm-btn-primary sm-btn-sm pb-confirm"' + (G.now.length || G.guard.length ? '' : ' disabled') + '>' + esc(T('confirm')) + '</button>';
    if (ok) h += '<p class="pb-ok pb-small" role="status">' + esc(T('confirmed')) + '</p>';
    else if (confirmedSig) h += '<p class="pb-warn pb-small" role="status">' + esc(T('changed')) + '</p>';
    box.innerHTML = h;
    box.querySelector('.pb-confirm').addEventListener('click', function () { confirmedSig = sig(); save(); draw(); });
    /* selected relative */
    var sel = root.querySelector('.pb-selbox'), p = selected && m.P[selected];
    if (!p) { sel.innerHTML = '<h4>' + esc(T('sel')) + '</h4><p class="pb-muted pb-small">' + esc(T('selNone')) + '</p>'; return; }
    var i = inst(p.id), hh = '<h4>' + esc(T('sel')) + ': ' + esc(p.num) + ' · ' + esc(roleLabel(p.role)) + '</h4>';
    if (p.role === 'index') hh += '<p class="pb-muted pb-small">' + esc(T('probandFixed')) + '</p>';
    else {
      hh += '<div class="sm-seg pb-stseg" role="group" aria-label="' + esc(T('sel')) + '">' + ['unknown', 'affected', 'carrier', 'negative'].map(function (k) {
        return '<button type="button" data-st="' + k + '" aria-pressed="' + ((i.st || 'unknown') === k) + '">' + esc(T('st_' + k)) + '</button>'; }).join('') + '</div>';
      hh += '<label class="pb-chk"><input type="checkbox" class="pb-dec-in"' + (i.dec ? ' checked' : '') + '> ' + esc(T('deceased')) + '</label>';
      hh += '<label class="pb-chk"><input type="checkbox" class="pb-minor-in"' + (i.minor ? ' checked' : '') + '> ' + esc(T('minor')) + '</label>';
      if (FIXED.indexOf(p.role) > -1) hh += '<label class="pb-chk"><input type="checkbox" class="pb-known-in"' + (i.known ? ' checked' : '') + '> ' + esc(lang === 'ar' ? 'النتيجة موثّقة بتقرير مختبر' : 'Result documented by a lab report') + '</label>';
      hh += '<p class="pb-muted pb-small">' + esc(T('reported')) + '</p>';
    }
    sel.innerHTML = hh;
    function setI(patch) { change(function () { st.inst = st.inst || {}; var o = st.inst[p.id] || {}; for (var k in patch) o[k] = patch[k]; st.inst[p.id] = o; }); }
    Array.prototype.forEach.call(sel.querySelectorAll('[data-st]'), function (b) { b.addEventListener('click', function () { setI({ st: b.dataset.st }); }); });
    var d = sel.querySelector('.pb-dec-in'); if (d) d.addEventListener('change', function () { setI({ dec: d.checked }); });
    var mi = sel.querySelector('.pb-minor-in'); if (mi) mi.addEventListener('change', function () { setI({ minor: mi.checked }); });
    var kn = sel.querySelector('.pb-known-in'); if (kn) kn.addEventListener('change', function () { setI({ known: kn.checked }); });
  }

  /* ---------- controls ---------- */
  function stepper(role) {
    return '<div class="pb-step" data-role="' + role + '"><span class="pb-step-l">' + esc(roleLabel(role)) + '</span>' +
      '<span class="pb-step-c"><button type="button" class="pb-sbtn" data-d="-1" aria-label="' + esc(T('minus') + ': ' + roleLabel(role)) + '"' + (cnt(role) ? '' : ' disabled') + '>−</button>' +
      '<output aria-label="' + esc(T('count')) + '">' + cnt(role) + '</output>' +
      '<button type="button" class="pb-sbtn" data-d="1" aria-label="' + esc(T('plus') + ': ' + roleLabel(role)) + '"' + (cnt(role) >= (role === 'partner' ? 1 : MAX) ? ' disabled' : '') + '>+</button></span></div>';
  }
  function renderControls() {
    var c = cond(), box = root.querySelector('.pb-ctl');
    var h = '<div class="pb-row"><label class="pb-lab">' + esc(T('cond')) + ' <select class="pb-cond">' + conditions().map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(lang === 'ar' ? x.names.ar : x.names.en) + '</option>'; }).join('') + '</select></label>';
    if (c.status !== 'live') h += ' <span class="pb-warn pb-small">' + esc(T('testRec')) + '</span>';
    h += '<label class="pb-lab">' + esc(T('example')) + ' <select class="pb-ex"><option value="">' + esc(T('ex_none')) + '</option><option value="case1">' + esc(T('case1')) + '</option><option value="case2">' + esc(T('case2')) + '</option></select></label></div>';
    h += '<div class="pb-row"><b class="pb-lab">' + esc(T('proband')) + '</b><div class="sm-seg pb-psex" role="group">' + ['M', 'F'].map(function (k) {
      return '<button type="button" data-sex="' + k + '" aria-pressed="' + (st.probandSex === k) + '">' + esc(T(k === 'M' ? 'male' : 'female')) + '</button>'; }).join('') + '</div>' +
      '<div class="sm-seg pb-pst" role="group">' + (c.proband_statuses || ['carrier', 'affected']).map(function (k) {
        return '<button type="button" data-pst="' + k + '" aria-pressed="' + (st.probandStatus === k) + '">' + esc(T('st_' + k)) + '</button>'; }).join('') + '</div></div>';
    var groups = { pside: [], mside: [], sibs: [], own: [] };
    Object.keys(COUNTED).forEach(function (r) { groups[COUNTED[r]].push(r); });
    h += '<div class="pb-groups">' + ['pside', 'mside', 'sibs', 'own'].map(function (g) {
      return '<fieldset class="pb-fs"><legend>' + esc(T(g)) + '</legend>' + groups[g].map(stepper).join('') + '</fieldset>'; }).join('') + '</div>';
    h += '<div class="pb-row"><label class="pb-lab">' + esc(T('consang')) + ' <select class="pb-cons-sel">' + ['none', 'fc_pp', 'fc_pm', 'fc_mp', 'fc_mm', 'other'].map(function (k) {
      return '<option value="' + k + '"' + ((st.parentsRel || 'none') === k ? ' selected' : '') + '>' + esc(T('c_' + k)) + '</option>'; }).join('') + '</select></label>';
    if (/^fc_/.test(st.parentsRel || '')) h += '<label class="pb-chk"><input type="checkbox" class="pb-loop"' + (st.loop ? ' checked' : '') + '> ' + esc(T('loop')) + '</label>';
    if (cnt('partner')) h += '<label class="pb-chk"><input type="checkbox" class="pb-prel"' + (st.partnerRel ? ' checked' : '') + '> ' + esc(T('prel')) + '</label>';
    h += '</div><div class="pb-row pb-acts"><button type="button" class="sm-btn sm-btn-sm pb-undo"' + (hist.length ? '' : ' disabled') + '>' + esc(T('undo')) + '</button>' +
      '<button type="button" class="sm-btn sm-btn-sm pb-reset">' + esc(T('reset')) + '</button>' +
      '<button type="button" class="sm-btn sm-btn-sm pb-exp-ped">' + esc(T('ped')) + '</button>' +
      '<button type="button" class="sm-btn sm-btn-sm pb-exp-json">' + esc(T('json')) + '</button><span class="pb-muted pb-small">' + esc(T('pedNote')) + '</span></div>';
    box.innerHTML = h;
    var q = function (s) { return box.querySelector(s); }, qa = function (s) { return box.querySelectorAll(s); };
    q('.pb-cond').addEventListener('change', function (e) { var v = e.target.value; change(function () { st.cond = v; var cc = cond(); if ((cc.proband_statuses || []).indexOf(st.probandStatus) < 0) st.probandStatus = cc.proband_statuses[0]; }); });
    q('.pb-ex').addEventListener('change', function (e) { var v = e.target.value; if (v) change(function () { st = clone(CASES[v]); selected = null; }); });
    Array.prototype.forEach.call(qa('[data-sex]'), function (b) { b.addEventListener('click', function () { change(function () { st.probandSex = b.dataset.sex; }); }); });
    Array.prototype.forEach.call(qa('[data-pst]'), function (b) { b.addEventListener('click', function () { change(function () { st.probandStatus = b.dataset.pst; }); }); });
    Array.prototype.forEach.call(qa('.pb-step'), function (row) {
      var role = row.dataset.role;
      Array.prototype.forEach.call(row.querySelectorAll('.pb-sbtn'), function (b) {
        b.addEventListener('click', function () { var d = +b.dataset.d; change(function () { st.counts[role] = Math.max(0, Math.min(role === 'partner' ? 1 : MAX, cnt(role) + d)); if (!cnt('partner')) st.partnerRel = false; }); });
      });
    });
    q('.pb-cons-sel').addEventListener('change', function (e) { var v = e.target.value; change(function () { st.parentsRel = v; if (/^fc_/.test(v) && st.loop == null) st.loop = true; }); });
    var lp = q('.pb-loop'); if (lp) lp.addEventListener('change', function () { change(function () { st.loop = lp.checked; }); });
    var pr = q('.pb-prel'); if (pr) pr.addEventListener('change', function () { change(function () { st.partnerRel = pr.checked; }); });
    q('.pb-undo').addEventListener('click', function () { if (!hist.length) return; st = JSON.parse(hist.pop()); save(); draw(); });
    q('.pb-reset').addEventListener('click', function () { change(function () { st = clone(CASES.case1); selected = null; }); });
    q('.pb-exp-ped').addEventListener('click', function () { download('simat-pedigree.ped', exportPED(), 'text/plain'); });
    q('.pb-exp-json').addEventListener('click', function () { download('simat-pedigree.json', exportJSON(), 'application/json'); });
  }
  function download(name, text, type) {
    try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (e) {}
  }

  /* ---------- exports (IDs are generation numbers; no names) ---------- */
  function exportPED() {
    var m = layout(model()), rows = ['#family_id\tindividual_id\tpaternal_id\tmaternal_id\tsex\tphenotype'];
    var num = function (id) { return id && m.P[id] ? m.P[id].num : '0'; };
    m.list.slice().sort(function (a, b) { return a.gen - b.gen || a.x - b.x; }).forEach(function (p) {
      var s = statusOf(p);
      rows.push(['SIMAT-DEMO', p.num, num(p.f), num(p.m), p.sex === 'M' ? 1 : p.sex === 'F' ? 2 : 0, s === 'affected' ? 2 : (s === 'unknown' ? 0 : 1)].join('\t'));
    });
    return rows.join('\n') + '\n';
  }
  function exportJSON() {
    var m = layout(model()), sg = suggestions(m), c = cond();
    var num = function (id) { return id && m.P[id] ? m.P[id].num : null; };
    var rel = [];
    m.list.forEach(function (p) {
      if (p.spouse) rel.push({ type: 'partners', a: p.num, b: p.spouse.num, consanguineous: !!((p.id === 'father' && st.parentsRel !== 'none') || (p.id === 'index' && p.spouse.role === 'partner' && st.partnerRel)) });
      if (p.f || p.m) rel.push({ type: 'parents', child: p.num, father: num(p.f), mother: num(p.m) });
    });
    var pick = function (k) { return (sg.groups ? sg.groups[k] : []).map(function (r) { return r.role; }); };
    return JSON.stringify({ schema: 'simat-pedbuilder/1', privacy: 'Roles only. No names, dates of birth or free text. Relatives’ statuses are as reported by the patient; no record about any relative.',
      condition: { id: c.id, version: c.version, status: c.status }, engine_version: K() && K().version,
      proband: { id: num('index'), sex: st.probandSex, status: st.probandStatus, result_on_file: true },
      parents_related: st.parentsRel || 'none', partner_related: !!st.partnerRel,
      individuals: m.list.map(function (p) { var i = inst(p.id); return { id: p.num, role: p.role, sex: p.sex, status: statusOf(p), deceased: !!i.dec, under_18: !!i.minor, married_in: !!p.marriedIn, reported_by_patient: p.role !== 'index', result_documented: !!i.known }; }),
      relationships: rel,
      suggestions: { offer_now: pick('now'), guardian_route: pick('guard'), premarital_screening: pick('pm'), clinical_review: pick('rev'), later_step: pick('later'), deceased: pick('dec') },
      confirmed_by_clinician: confirmedSig === sig() }, null, 2);
  }

  /* ---------- styles ---------- */
  var CSS = '.pb{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;min-width:0}.pb-ctl{min-width:0}.pb-intro{margin:0;color:var(--ink-2,#58714F);font-size:.875rem}' +
    '.pb-row{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}.pb-lab{display:inline-flex;gap:8px;align-items:center;font-size:.875rem;font-weight:600}' +
    '.pb select{min-height:40px;border:1px solid var(--line,#DFE8DC);border-radius:8px;padding:6px 10px;background:var(--surface,#fff);color:inherit;font:inherit;max-width:100%}' +
    '.pb-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:10px}.pb-lab{flex-wrap:wrap;max-width:100%;min-width:0}.pb select{min-width:0;max-width:100%;flex:1 1 auto;text-overflow:ellipsis}.pb-fs{align-self:start;border:1px solid var(--line,#DFE8DC);border-radius:8px;padding:8px 10px;margin:0;min-width:0}' +
    '.pb-fs legend{font-weight:700;font-size:.8125rem;padding:0 4px}.pb-step{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.8125rem;padding:2px 0}' +
    '.pb-step-c{display:inline-flex;align-items:center;gap:4px}.pb-step output{min-width:18px;text-align:center;font-weight:700}' +
    '.pb-sbtn{width:32px;height:32px;border-radius:50%;border:1px solid var(--line,#C9D6C4);background:var(--surface,#fff);color:inherit;font-size:1rem;cursor:pointer}.pb-sbtn:disabled{opacity:.35;cursor:default}' +
    '.pb-chk{display:inline-flex;gap:6px;align-items:center;font-size:.875rem}.pb-chk input{width:18px;height:18px}' +
    '.pb-main{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px}.pb-main>div{min-width:0}@media (max-width:900px){.pb-main{grid-template-columns:minmax(0,1fr)}}' +
    '.pb-canvas{overflow-x:auto;-webkit-overflow-scrolling:touch;background:#fff;border:1px solid var(--line,#DFE8DC);border-radius:8px}' +
    '.pb-svg{display:block;font-family:inherit}.pb-svg text{font-family:inherit}.pb-l{stroke:#103500;stroke-width:2;stroke-linecap:round}.pb-sym{stroke:#103500;stroke-width:2.2}' +
    '.pb-dec{stroke:#103500;stroke-width:2.2}.pb-arrow{stroke:#103500;stroke-width:2.2}.pb-arrowhead{fill:#103500}.pb-p{font-weight:700;font-size:14px;fill:#103500}.pb-star{font-weight:700;font-size:16px;fill:#103500}.pb-deg{fill:#103500;font-weight:600}.pb-hdr{font-size:.8125rem;color:var(--ink-2,#58714F);margin:6px 0 0}' +
    '.pb-gen{font-weight:700;font-size:14px;fill:#58714F}.pb-num{font-size:10px;fill:#58714F}.pb-role{font-weight:600;fill:#103500}.pb-sub{fill:#58714F}' +
    '.pb-ring{fill:none;stroke:#C99A00;stroke-width:3}.pb-ring-later{stroke-dasharray:5 4;stroke-width:2.2}.pb-rev circle{fill:#B3261E}.pb-rev text{fill:#fff;font-weight:700;font-size:12px}' +
    '.pb-node[tabindex]{cursor:pointer;outline:none}.pb-node[tabindex]:focus-visible .pb-sym,.pb-on .pb-sym{stroke:#00717A;stroke-width:3.5}' +
    '.pb-side{display:grid;gap:12px;align-content:start}.pb-card{border:1px solid var(--line,#DFE8DC);border-radius:8px;padding:10px 12px;background:var(--surface,#fff)}' +
    '.pb-card h4{margin:0 0 6px;font-size:.9375rem}.pb-grp{margin:6px 0;font-size:.875rem}.pb-grp ul{margin:4px 0 0;padding-inline-start:18px}' +
    '.pb-muted{color:var(--ink-2,#58714F)}.pb-small{font-size:.8125rem;margin:6px 0}.pb-ok{color:#00717A;font-weight:600}.pb-warn{color:#8A6D00;font-weight:600}' +
    '.pb-key{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8125rem;color:var(--ink-2,#58714F)}.pb-key span{display:inline-flex;gap:6px;align-items:center}' +
    '.pb-acts{gap:8px}';
  function keyHtml() {
    function sw(svg, k) { return '<span><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">' + svg + '</svg>' + esc(T(k)) + '</span>'; }
    return '<div class="pb-key" aria-label="' + esc(T('legend')) + '">' +
      sw('<rect x="3" y="3" width="16" height="16" fill="#fff" stroke="#103500" stroke-width="2"/>', 'k_m') +
      sw('<circle cx="11" cy="11" r="8" fill="#fff" stroke="#103500" stroke-width="2"/>', 'k_f') +
      sw('<rect x="3" y="3" width="16" height="16" fill="#103500" stroke="#103500" stroke-width="2"/>', 'k_aff') +
      sw('<circle cx="11" cy="11" r="8" fill="#fff" stroke="#103500" stroke-width="2"/><circle cx="11" cy="11" r="3" fill="#103500"/>', 'k_car') +
      sw('<rect x="5" y="5" width="12" height="12" fill="#fff" stroke="#103500" stroke-width="2"/><line x1="2" y1="20" x2="20" y2="2" stroke="#103500" stroke-width="2"/>', 'k_dec') +
      sw('<line x1="2" y1="20" x2="12" y2="10" stroke="#103500" stroke-width="2"/><text x="3" y="12" font-size="9" font-weight="700" fill="#103500">P</text>', 'k_p') +
      '<span>' + esc(T('k_star')) + '</span><span>' + esc(T('k_star2')) + '</span>' +
      sw('<line x1="1" y1="9" x2="21" y2="9" stroke="#103500" stroke-width="2"/><line x1="1" y1="14" x2="21" y2="14" stroke="#103500" stroke-width="2"/>', 'k_cons') +
      sw('<circle cx="11" cy="11" r="9" fill="none" stroke="#C99A00" stroke-width="2.5"/>', 'k_now') +
      sw('<circle cx="11" cy="11" r="9" fill="none" stroke="#C99A00" stroke-width="2" stroke-dasharray="4 3"/>', 'k_later') +
      sw('<circle cx="11" cy="11" r="8" fill="#B3261E"/><text x="11" y="15" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">!</text>', 'k_rev') +
      '<span>' + esc(T('k_rep')) + '</span></div>';
  }

  /* ---------- mount ---------- */
  function mount(el, lg) {
    if (!el) return;
    lang = lg === 'en' ? 'en' : 'ar';
    if (!st) restore();
    if (!document.getElementById('pb-style')) { var s = document.createElement('style'); s.id = 'pb-style'; s.textContent = CSS; document.head.appendChild(s); }
    root = el;
    el.innerHTML = '<div class="pb" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><p class="pb-intro">' + esc(T('intro')) + '</p><div class="pb-ctl"></div>' +
      '<div class="pb-main"><div><div class="pb-canvas" dir="ltr"></div><p class="pb-hdr"></p>' + keyHtml() + '</div><div class="pb-side"><div class="pb-card pb-selbox"></div><div class="pb-card pb-sug"></div></div></div></div>';
    var cv = el.querySelector('.pb-canvas');
    cv.addEventListener('click', function (e) { var n = e.target.closest('.pb-node[tabindex]'); if (n) { selected = n.dataset.id; draw(); var f = root.querySelector('.pb-node[data-id="' + n.dataset.id + '"]'); if (f) f.focus(); } });
    cv.addEventListener('keydown', function (e) { var n = e.target.closest('.pb-node[tabindex]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selected = n.dataset.id; draw(); var f = root.querySelector('.pb-node[data-id="' + n.dataset.id + '"]'); if (f) f.focus(); } });
    draw();
  }
  function load(spec, conditionRecord) {
    if (conditionRecord) extraCond = conditionRecord;
    st = clone(typeof spec === 'string' ? CASES[spec] : spec); selected = null; hist = []; confirmedSig = null;
    if (!root) return;
    save(); draw();
  }
  window.SIMAT_PEDBUILDER = { mount: mount, load: load, CASES: CASES, state: function () { return clone(st); },
    engineInput: function () { return engineInput(); }, suggestions: function () { var s = suggestions(layout(model())); return s.groups ? Object.keys(s.groups).reduce(function (o, k) { o[k] = s.groups[k].map(function (r) { return r.role; }); return o; }, {}) : s; },
    exportPED: exportPED, exportJSON: exportJSON };
})();
