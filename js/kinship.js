/* SIMAT kinship engine: which relatives, by role, are at risk after one person's result.
   One generic function for every condition. A condition is data (data/conditions/<id>.json);
   nothing in this file names a disease. Roles only, never names.

   Method: the variant found in the index person is traced upward through every possible line of
   descent (a "lineage"), each weighted by its probability, then transmitted downward to every
   relative using the transmission rule of the locus (autosomal, X, mitochondrial).
   Assumptions, stated so a reviewer can check them:
     - the variant was inherited, not new in the index person (see de_novo_note in each record);
     - people who marry into the family are not carriers (population risk is ignored), unless the
       family input says the parents or the partner are blood relatives, which raises a review flag;
     - prior risks are before any test; a recorded result of a parent or grandparent re-weights them.
   Works in the browser (window.SIMAT_KINSHIP) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SIMAT_KINSHIP = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- inheritance modes: the only place biology is encoded ---- */
  var MODES = {
    AR:  { locus: 'auto', recessive: true,  ar: 'جسمي متنحٍّ', en: 'Autosomal recessive' },
    AD:  { locus: 'auto', recessive: false, ar: 'جسمي سائد', en: 'Autosomal dominant' },
    XLR: { locus: 'x',    recessive: true,  ar: 'متنحٍّ مرتبط بالكروموسوم X', en: 'X-linked recessive' },
    XLD: { locus: 'x',    recessive: false, ar: 'سائد مرتبط بالكروموسوم X', en: 'X-linked dominant' },
    MT:  { locus: 'mt',   recessive: false, ar: 'ميتوكوندري (خط الأم)', en: 'Mitochondrial (maternal line)' }
  };
  /* chance that a given variant copy in the parent is passed to this child */
  function transmit(locus, parentSex, childSex) {
    if (locus === 'auto') return 0.5;
    if (locus === 'x') return parentSex === 'M' ? (childSex === 'F' ? 1 : 0) : 0.5;
    return parentSex === 'F' ? 1 : 0; /* mt */
  }
  /* which parent a variant copy in this person came from: [father, mother] weights */
  function origin(locus, sex) {
    if (locus === 'auto') return [0.5, 0.5];
    if (locus === 'x') return sex === 'M' ? [0, 1] : [0.5, 0.5];
    return [0, 1];
  }

  /* ---- the family template: every role the engine can name ----
     f / m = father / mother id inside the template (null = married in, treated as non-carrier).
     deg = degree of relationship to the index person. via = the closer relative on the path. */
  var ROLES = [
    { id: 'pgf', sex: 'M', deg: 2, side: 'paternal', via: 'father', ar: 'الجد لأب', en: 'paternal grandfather' },
    { id: 'pgm', sex: 'F', deg: 2, side: 'paternal', via: 'father', ar: 'الجدة لأب', en: 'paternal grandmother' },
    { id: 'mgf', sex: 'M', deg: 2, side: 'maternal', via: 'mother', ar: 'الجد لأم', en: 'maternal grandfather' },
    { id: 'mgm', sex: 'F', deg: 2, side: 'maternal', via: 'mother', ar: 'الجدة لأم', en: 'maternal grandmother' },
    { id: 'father', sex: 'M', f: 'pgf', m: 'pgm', deg: 1, side: 'paternal', ar: 'الأب', en: 'father' },
    { id: 'mother', sex: 'F', f: 'mgf', m: 'mgm', deg: 1, side: 'maternal', ar: 'الأم', en: 'mother' },
    { id: 'p_uncle', sex: 'M', f: 'pgf', m: 'pgm', deg: 2, side: 'paternal', via: 'father', ar: 'العم', en: 'paternal uncle', plural: true },
    { id: 'p_aunt', sex: 'F', f: 'pgf', m: 'pgm', deg: 2, side: 'paternal', via: 'father', ar: 'العمة', en: 'paternal aunt', plural: true },
    { id: 'm_uncle', sex: 'M', f: 'mgf', m: 'mgm', deg: 2, side: 'maternal', via: 'mother', ar: 'الخال', en: 'maternal uncle', plural: true },
    { id: 'm_aunt', sex: 'F', f: 'mgf', m: 'mgm', deg: 2, side: 'maternal', via: 'mother', ar: 'الخالة', en: 'maternal aunt', plural: true },
    { id: 'index', sex: null, f: 'father', m: 'mother', deg: 0, side: 'both' },
    { id: 'brother', sex: 'M', f: 'father', m: 'mother', deg: 1, side: 'both', ar: 'الأخ الشقيق', en: 'full brother', plural: true },
    { id: 'sister', sex: 'F', f: 'father', m: 'mother', deg: 1, side: 'both', ar: 'الأخت الشقيقة', en: 'full sister', plural: true },
    { id: 'p_half_brother', sex: 'M', f: 'father', m: null, deg: 2, side: 'paternal', via: 'father', ar: 'الأخ من الأب', en: 'half-brother (father’s side)', plural: true },
    { id: 'p_half_sister', sex: 'F', f: 'father', m: null, deg: 2, side: 'paternal', via: 'father', ar: 'الأخت من الأب', en: 'half-sister (father’s side)', plural: true },
    { id: 'm_half_brother', sex: 'M', f: null, m: 'mother', deg: 2, side: 'maternal', via: 'mother', ar: 'الأخ من الأم', en: 'half-brother (mother’s side)', plural: true },
    { id: 'm_half_sister', sex: 'F', f: null, m: 'mother', deg: 2, side: 'maternal', via: 'mother', ar: 'الأخت من الأم', en: 'half-sister (mother’s side)', plural: true },
    { id: 'son', sex: 'M', child: true, deg: 1, side: 'both', ar: 'الابن', en: 'son', plural: true },
    { id: 'daughter', sex: 'F', child: true, deg: 1, side: 'both', ar: 'الابنة', en: 'daughter', plural: true },
    { id: 'nephew_b', sex: 'M', f: 'brother', m: null, deg: 2, side: 'both', via: 'brother', ar: 'ابن الأخ', en: 'brother’s son', plural: true },
    { id: 'niece_b', sex: 'F', f: 'brother', m: null, deg: 2, side: 'both', via: 'brother', ar: 'بنت الأخ', en: 'brother’s daughter', plural: true },
    { id: 'nephew_s', sex: 'M', f: null, m: 'sister', deg: 2, side: 'both', via: 'sister', ar: 'ابن الأخت', en: 'sister’s son', plural: true },
    { id: 'niece_s', sex: 'F', f: null, m: 'sister', deg: 2, side: 'both', via: 'sister', ar: 'بنت الأخت', en: 'sister’s daughter', plural: true },
    { id: 'grandson_s', sex: 'M', f: 'son', m: null, deg: 2, side: 'both', via: 'son', ar: 'ابن الابن', en: 'son’s son', plural: true },
    { id: 'granddaughter_s', sex: 'F', f: 'son', m: null, deg: 2, side: 'both', via: 'son', ar: 'بنت الابن', en: 'son’s daughter', plural: true },
    { id: 'grandson_d', sex: 'M', f: null, m: 'daughter', deg: 2, side: 'both', via: 'daughter', ar: 'ابن الابنة', en: 'daughter’s son', plural: true },
    { id: 'granddaughter_d', sex: 'F', f: null, m: 'daughter', deg: 2, side: 'both', via: 'daughter', ar: 'بنت الابنة', en: 'daughter’s daughter', plural: true },
    { id: 'cousin_pu_m', sex: 'M', f: 'p_uncle', m: null, deg: 3, side: 'paternal', via: 'p_uncle', ar: 'ابن العم', en: 'paternal uncle’s son', plural: true },
    { id: 'cousin_pu_f', sex: 'F', f: 'p_uncle', m: null, deg: 3, side: 'paternal', via: 'p_uncle', ar: 'بنت العم', en: 'paternal uncle’s daughter', plural: true },
    { id: 'cousin_pa_m', sex: 'M', f: null, m: 'p_aunt', deg: 3, side: 'paternal', via: 'p_aunt', ar: 'ابن العمة', en: 'paternal aunt’s son', plural: true },
    { id: 'cousin_pa_f', sex: 'F', f: null, m: 'p_aunt', deg: 3, side: 'paternal', via: 'p_aunt', ar: 'بنت العمة', en: 'paternal aunt’s daughter', plural: true },
    { id: 'cousin_mu_m', sex: 'M', f: 'm_uncle', m: null, deg: 3, side: 'maternal', via: 'm_uncle', ar: 'ابن الخال', en: 'maternal uncle’s son', plural: true },
    { id: 'cousin_mu_f', sex: 'F', f: 'm_uncle', m: null, deg: 3, side: 'maternal', via: 'm_uncle', ar: 'بنت الخال', en: 'maternal uncle’s daughter', plural: true },
    { id: 'cousin_ma_m', sex: 'M', f: null, m: 'm_aunt', deg: 3, side: 'maternal', via: 'm_aunt', ar: 'ابن الخالة', en: 'maternal aunt’s son', plural: true },
    { id: 'cousin_ma_f', sex: 'F', f: null, m: 'm_aunt', deg: 3, side: 'maternal', via: 'm_aunt', ar: 'بنت الخالة', en: 'maternal aunt’s daughter', plural: true }
  ];
  var ANCESTORS = ['father', 'mother', 'pgf', 'pgm', 'mgf', 'mgm'];

  function buildFamily(indexSex) {
    var P = {};
    ROLES.forEach(function (r) {
      var o = { id: r.id, sex: r.sex, f: r.f || null, m: r.m || null, deg: r.deg, side: r.side, via: r.via || null, ar: r.ar, en: r.en, plural: !!r.plural };
      if (r.id === 'index') o.sex = indexSex;
      if (r.child) { if (indexSex === 'M') o.f = 'index'; else o.m = 'index'; }
      P[r.id] = o;
    });
    return P;
  }

  /* every line of descent the variant could have followed above `id`, with its probability */
  function lineages(P, locus, id, forced) {
    var p = P[id], w = origin(locus, p.sex), out = [];
    if (!p.f && !p.m) return [{ set: [id], w: 1 }];
    [['f', w[0]], ['m', w[1]]].forEach(function (x) {
      var par = p[x[0]], wt = forced ? (forced === x[0] ? 1 : 0) : x[1];
      if (!par || wt === 0) return;
      lineages(P, locus, par).forEach(function (l) { out.push({ set: [id].concat(l.set), w: wt * l.w }); });
    });
    return out.length ? out : [{ set: [id], w: 1 }];
  }

  function carry(P, locus, id, set, memo) {
    if (id == null) return 0;
    if (memo[id] != null) return memo[id];
    var v;
    if (set.indexOf(id) > -1) v = 1;
    else {
      var p = P[id];
      v = Math.min(1, (p.f ? transmit(locus, 'M', p.sex) * carry(P, locus, p.f, set, memo) : 0) + (p.m ? transmit(locus, 'F', p.sex) * carry(P, locus, p.m, set, memo) : 0));
    }
    memo[id] = v; return v;
  }

  function fraction(x) {
    if (x == null) return null;
    if (x <= 0) return '0';
    if (x >= 0.9995) return '1';
    for (var d = 2; d <= 64; d *= 2) { var n = x * d; if (Math.abs(n - Math.round(n)) < 1e-9) return Math.round(n) + '/' + d; }
    return (Math.round(x * 1000) / 10) + '%';
  }
  function percent(x) { return x == null ? null : (Math.round(x * 1000) / 10) + '%'; }

  /* how many variant copies the index person has, from the mode and the stated status */
  function copies(mode, sex, status) {
    if (!mode.recessive || status !== 'affected') return 1;
    if (mode.locus === 'x' && sex === 'M') return 1;
    return 2;
  }
  /* what "carrying the variant" means for a relative of this sex under this mode */
  function meaning(mode, sex) {
    if (mode.locus === 'x' && mode.recessive) return sex === 'M' ? 'affected_male' : 'carrier';
    if (mode.recessive) return 'carrier';
    return 'has_variant';
  }

  var TXT = {
    lineage: ['يحمل المتغيّر حتمًا كي تظهر هذه النتيجة لدى الشخص، ما لم يكن المتغيّر جديدًا لديه', 'Must carry the variant for the person to have this result, unless it arose new in the person'],
    fromIndex: ['يرث المتغيّر من الشخص في كل الأحوال', 'Inherits the variant from the person in every case'],
    oneParent: ['أحد الوالدين على الأقل يحمل المتغيّر؛ الاحتمال لكل منهما قبل الفحص', 'At least one parent carries the variant; this is the chance for each before testing'],
    path: ['احتمال قبل الفحص محسوب من مسار القرابة ونمط الوراثة', 'Prior chance from the kinship path and the inheritance mode'],
    none: ['لا يمكن أن ينتقل المتغيّر عبر هذا المسار في هذا النمط الوراثي', 'The variant cannot pass along this path under this inheritance mode'],
    cutoff: ['الاحتمال دون الحدّ المعتمد للدعوة في دليل هذه الحالة', 'The chance is below the invitation cut-off set in this condition’s record'],
    minor: ['دون سنّ الدعوة المباشرة المحدّدة للحالة؛ يُحال عبر وليّ الأمر والطبيب', 'Under the direct-invitation age set for the condition; referred through the guardian and clinician'],
    later: ['يُعرض الفحص فقط إذا ثبت حمل القريب الأقرب للمتغيّر', 'Offered only if the closer relative tests positive'],
    partnerScreen: ['يُفحص ضمن الفحص قبل الزواج؛ لا دعوة من سمات', 'Tested within premarital screening; no SIMAT invitation'],
    partner: ['خطر الأبناء يتوقف على نتيجة الشريك', 'The risk to children depends on the partner’s result'],
    partnerRel: ['الشريك من الأقارب: احتماله أعلى من عموم السكان ويُراجَع سريريًا', 'The partner is a blood relative: the chance is above the population’s and needs clinical review'],
    consang: ['الوالدان من الأقارب: قد يحمل هذا الطرف المتغيّر نفسه؛ الاحتمال غير محسوب ويُراجَع سريريًا', 'The parents are blood relatives: this side may carry the same variant; chance not computed, needs clinical review'],
    consangSib: ['الوالدان من الأقارب: قد يكون القريب مصابًا لا حاملًا فقط؛ يُراجَع سريريًا', 'The parents are blood relatives: this relative may be affected, not only a carrier; needs clinical review'],
    tested: ['سُجّلت له نتيجة', 'A result is already recorded']
  };
  function t2(k) { return { ar: TXT[k][0], en: TXT[k][1] }; }

  /* atRisk(condition, proband, family)
     condition: a record from data/conditions (inheritance, cascade_cutoff, min_age_to_invite, in_premarital_screening, …)
     proband:   { sex: 'M' | 'F', status: 'carrier' | 'affected' }
     family:    { exists: { roleId: bool } (omit = every role exists), minors: { roleId: true },
                  parents_related: bool, partner_related: bool, has_partner: bool,
                  known: { roleId: 'positive' | 'negative' } }
     returns:   { rows: [...], assumptions: [...], mode } ; each row:
                { role, label{ar,en}, sex, side, degree, certainty, prior_risk, prior_fraction, p_affected,
                  meaning, tier, action, via, reason{ar,en}, flags[], source_ref } */
  function atRisk(condition, proband, family) {
    family = family || {};
    var mode = MODES[condition.inheritance];
    if (!mode) throw new Error('Unknown inheritance mode: ' + condition.inheritance);
    if (proband.sex !== 'M' && proband.sex !== 'F') throw new Error('proband.sex must be M or F');
    var P = buildFamily(proband.sex), locus = mode.locus;
    var known = family.known || {}, exists = family.exists, minors = family.minors || {};
    var cutoff = condition.cascade_cutoff == null ? 0 : condition.cascade_cutoff;
    var n = copies(mode, proband.sex, proband.status);

    /* joint lineages of the one or two variant copies */
    var alleles = n === 2 ? [lineages(P, locus, 'index', 'f'), lineages(P, locus, 'index', 'm')] : [lineages(P, locus, 'index')];
    var joint = [{ sets: [], w: 1 }];
    alleles.forEach(function (ls) {
      var nx = [];
      joint.forEach(function (j) { ls.forEach(function (l) { nx.push({ sets: j.sets.concat([l.set]), w: j.w * l.w }); }); });
      joint = nx;
    });
    /* a severe X-linked condition is evident in males: an unaffected male ancestor is not on the lineage */
    function weightBy(test) {
      var kept = joint.map(function (j) { return { sets: j.sets, w: test(j) ? j.w : 0 }; });
      var tot = kept.reduce(function (a, b) { return a + b.w; }, 0);
      if (tot > 0) joint = kept.filter(function (j) { return j.w > 0; }).map(function (j) { return { sets: j.sets, w: j.w / tot }; });
      return tot > 0;
    }
    function inAny(j, id) { return j.sets.some(function (s) { return s.indexOf(id) > -1; }); }
    if (locus === 'x' && condition.assume_unaffected_male_ancestors) {
      weightBy(function (j) { return !ANCESTORS.some(function (a) { return P[a].sex === 'M' && known[a] !== 'positive' && inAny(j, a); }); });
    }
    /* recorded results of parents and grandparents re-weight the lineages */
    weightBy(function (j) { return !ANCESTORS.some(function (a) { return known[a] === 'negative' && inAny(j, a); }); });
    weightBy(function (j) { return !ANCESTORS.some(function (a) { return known[a] === 'positive' && !inAny(j, a); }); });

    var rows = [];
    Object.keys(P).forEach(function (id) {
      if (id === 'index') return;
      var p = P[id], any = 0, two = 0, onLineage = 0;
      joint.forEach(function (j) {
        if (inAny(j, id)) { any += j.w; onLineage += j.w; return; }
        var pat = 0, mat = 0;
        j.sets.forEach(function (set) {
          var memo = {};
          if (p.f) pat += transmit(locus, 'M', p.sex) * carry(P, locus, p.f, set, memo);
          if (p.m) mat += transmit(locus, 'F', p.sex) * carry(P, locus, p.m, set, memo);
        });
        pat = Math.min(1, pat); mat = Math.min(1, mat);
        any += j.w * (1 - (1 - pat) * (1 - mat)); two += j.w * pat * mat;
      });
      any = Math.round(any * 1e9) / 1e9; two = Math.round(two * 1e9) / 1e9;
      var mean = meaning(mode, p.sex), flags = [];
      var pAff = mean === 'affected_male' ? any : (mode.recessive ? two : null);
      var obligate = any >= 0.9995, isDesc = id === 'son' || id === 'daughter';
      var row = { role: id, label: { ar: p.ar, en: p.en }, plural: p.plural, sex: p.sex, side: p.side, degree: p.deg, via: p.via,
        certainty: obligate ? 'obligate' : (any > 0 ? 'at_risk' : 'none'), prior_risk: any, prior_fraction: fraction(any), prior_percent: percent(any),
        p_affected: pAff, p_affected_fraction: fraction(pAff), meaning: mean, tier: null, action: null, reason: null, flags: flags,
        source_ref: (condition.sources && condition.sources[0] && condition.sources[0].id) || null };

      if (exists && !exists[id]) return; /* the family has no such relative */
      if (known[id]) { row.action = 'already_tested'; row.reason = t2('tested'); row.result = known[id]; rows.push(row); return; }

      if (any <= 0) {
        if (family.parents_related && p.deg <= 2 && (p.side === 'paternal' || p.side === 'maternal') && ANCESTORS.concat(['p_uncle', 'p_aunt', 'm_uncle', 'm_aunt']).indexOf(id) > -1) {
          row.certainty = 'review'; row.prior_risk = null; row.prior_fraction = null; row.prior_percent = null; row.p_affected = null; row.p_affected_fraction = null;
          row.tier = p.deg; row.action = 'clinical_review'; row.reason = t2('consang'); flags.push('consanguinity');
        } else { row.action = 'not_at_risk'; row.reason = t2('none'); }
        rows.push(row); return;
      }
      if (any < cutoff && !obligate) { row.action = 'below_cutoff'; row.reason = t2('cutoff'); rows.push(row); return; }

      row.tier = obligate ? 1 : p.deg;
      row.reason = obligate ? (isDesc ? t2('fromIndex') : t2('lineage')) : ((id === 'father' || id === 'mother') ? t2('oneParent') : t2('path'));
      if (family.parents_related && (id === 'brother' || id === 'sister') && mode.recessive && n === 1) { flags.push('consanguinity'); row.note = t2('consangSib'); }
      var viaPositive = p.via && known[p.via] === 'positive';
      if (row.tier === 1 || viaPositive) row.action = 'request_contact';
      else { row.action = 'after_positive'; row.note = row.note || t2('later'); }
      if (viaPositive) row.tier = 1;
      if (minors[id] && condition.min_age_to_invite) { row.action = 'guardian_route'; row.note = t2('minor'); flags.push('minor'); }
      rows.push(row);
    });

    /* the partner is not a blood relative: handled by rule, not by kinship */
    if (mode.recessive && family.has_partner !== false) {
      var pr = { role: 'partner', label: proband.sex === 'M' ? { ar: 'الزوجة أو الخطيبة', en: 'wife or fiancée' } : { ar: 'الزوج أو الخطيب', en: 'husband or fiancé' }, sex: proband.sex === 'M' ? 'F' : 'M', side: 'none', degree: null, via: null,
        certainty: family.partner_related ? 'review' : 'population', prior_risk: null, prior_fraction: null, prior_percent: null, p_affected: null, p_affected_fraction: null,
        meaning: 'carrier', tier: 1, flags: [], source_ref: (condition.sources && condition.sources[0] && condition.sources[0].id) || null };
      if (condition.in_premarital_screening) { pr.action = 'premarital_screening'; pr.reason = t2('partnerScreen'); }
      else { pr.action = 'request_contact'; pr.reason = t2('partner'); }
      if (family.partner_related) { pr.flags.push('consanguinity'); pr.note = t2('partnerRel'); }
      rows.push(pr);
    }

    var order = { request_contact: 0, guardian_route: 1, premarital_screening: 2, clinical_review: 3, after_positive: 4, already_tested: 5, below_cutoff: 6, not_at_risk: 7 };
    var pos = {}; ROLES.forEach(function (r, i) { pos[r.id] = i; }); pos.partner = 999;
    var first = ['father', 'mother', 'brother', 'sister', 'son', 'daughter'];
    rows.sort(function (a, b) {
      return (order[a.action] - order[b.action]) || ((a.tier || 9) - (b.tier || 9)) || ((first.indexOf(b.role) > -1) - (first.indexOf(a.role) > -1)) || (pos[a.role] - pos[b.role]);
    });
    return { mode: condition.inheritance, mode_label: { ar: mode.ar, en: mode.en }, copies: n, cutoff: cutoff, rows: rows,
      assumptions: ['inherited_not_de_novo', 'married_in_relatives_not_carriers', 'priors_before_testing'] };
  }

  /* merge rows that read the same (same action, tier, chance) so a list stays short */
  function grouped(result, actions) {
    var out = [], idx = {};
    result.rows.forEach(function (r) {
      if (actions && actions.indexOf(r.action) < 0) return;
      var key = [r.action, r.tier, r.prior_fraction, r.p_affected_fraction, r.certainty, r.meaning, r.via, (r.flags || []).join('+'), r.side].join('|');
      if (idx[key] == null) { idx[key] = out.length; out.push({ key: key, rows: [r], action: r.action, tier: r.tier, certainty: r.certainty, prior_fraction: r.prior_fraction, prior_percent: r.prior_percent, p_affected_fraction: r.p_affected_fraction, meaning: r.meaning, via: r.via, reason: r.reason, note: r.note, flags: r.flags }); }
      else out[idx[key]].rows.push(r);
    });
    return out;
  }
  function roleLabel(id) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return { ar: ROLES[i].ar, en: ROLES[i].en }; return id === 'partner' ? { ar: 'الشريك', en: 'partner' } : null; }

  return { atRisk: atRisk, grouped: grouped, MODES: MODES, ROLES: ROLES.filter(function (r) { return r.id !== 'index'; }), roleLabel: roleLabel, fraction: fraction, version: '1.0.0' };
});
