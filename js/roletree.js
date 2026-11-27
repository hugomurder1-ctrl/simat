/* SIMAT role tree: the family drawn with roles only (no names, ages, results or records of relatives).
   One renderer for every clinician-facing view, matching what the patient sees. Self-contained: inline styles only,
   so it works inside the clinical workspace (own stylesheet) and the tele-clinic (site stylesheet).
   B2B: nobody holds an identified family tree of relatives who did not register themselves; a relative who registers
   himself has his own record, linked to another family member's only if both consent through a family code. */
(function () {
  var W = 150, H = 62;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // kind: me (the patient / the session's subject), inv (relatives concerned: reached only by an awareness message the patient shares himself),
  // base (shown only to place the family), partner (tested inside the same premarital request), sub (the child the session is about),
  // next (first cousins, third-degree: not concerned in the first round; offered the awareness message only after their own parent,
  // the patient's aunt or uncle, is found to carry the trait). Drawn with class "rt-next" and data-rt-state="next".
  function layout(spec) {
    var me = spec.me || ['المريض', 'Patient'], n;
    if (spec.layout === 'parents') {
      n = [['gp', 835, 50, ['الأجداد · جهة الأب', 'Grandparents · father’s side'], null, 'base'], ['gm', 265, 50, ['الأجداد · جهة الأم', 'Grandparents · mother’s side'], null, 'base'],
        ['un', 990, 190, ['إخوة الأب وأخواته', 'Father’s siblings'], null, 'inv'], ['fa', 680, 190, ['الأب', 'Father'], spec.meSub || null, 'me'], ['mo', 420, 190, ['الأم', 'Mother'], spec.meSub || null, 'me'],
        ['ma', 110, 190, ['إخوة الأم وأخواتها', 'Mother’s siblings'], null, 'inv'], ['ch', 640, 335, spec.child || ['الطفل', 'Child'], spec.childSub || null, 'sub']];
      if (spec.others !== false) n.push(['sb', 460, 335, ['الأبناء الآخرون', 'Other children'], null, 'inv']);
      return { n: n, fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', spec.others !== false ? ['ch', 'sb'] : ['ch'], 265]], mar: [['fa', 'mo']] };
    }
    n = [['gp', 835, 50, ['الأجداد · جهة الأب', 'Grandparents · father’s side'], null, 'base'], ['gm', 265, 50, ['الأجداد · جهة الأم', 'Grandparents · mother’s side'], null, 'base'],
      ['un', 990, 190, ['الأعمام والعمات', 'Paternal aunts & uncles'], null, 'inv'], ['fa', 680, 190, ['الأب', 'Father'], null, 'inv'], ['mo', 420, 190, ['الأم', 'Mother'], null, 'inv'],
      ['ma', 110, 190, ['الأخوال والخالات', 'Maternal aunts & uncles'], null, 'inv'], ['c1', 990, 335, ['أبناء العمومة', 'Paternal cousins'], null, 'next'],
      ['me', 640, 335, me, spec.meSub || null, 'me'], ['sb', 460, 335, ['الإخوة والأخوات', 'Siblings'], null, 'inv'], ['c2', 110, 335, ['أبناء الخؤولة', 'Maternal cousins'], null, 'next']];
    var mar = [['fa', 'mo']];
    if (spec.partner) { n.push(['pt', 820, 335, spec.partner, spec.partnerSub || null, 'partner']); mar.push(['me', 'pt']); }
    return { n: n, fam: [['gp', ['un', 'fa'], 120], ['gm', ['mo', 'ma'], 120], ['fa|mo', ['me', 'sb'], 265], ['un', ['c1'], 265], ['ma', ['c2'], 265]], mar: mar };
  }
  var ctx = null;
  function textW(str, size, weight) {
    if (!ctx) { try { ctx = document.createElement('canvas').getContext('2d'); } catch (e) {} }
    if (!ctx) return String(str).length * size * 0.56;
    var fam = (document.body && getComputedStyle(document.body).fontFamily) || 'sans-serif';
    ctx.font = (weight || 400) + ' ' + size + 'px ' + fam;
    return ctx.measureText(String(str)).width * 1.05 + 2;   // margin for a webfont that has not loaded yet
  }
  function fitSize(str, max, min, weight, width) {
    var s = max; while (s > min && textW(str, s, weight) > width) s -= 0.5; return s;
  }
  // One line if it fits at the normal size; otherwise two lines split at " · ", ": " or a space (most balanced split),
  // shrinking only as far as needed.
  function fitLines(str, max, min, width, weight) {
    str = String(str);
    if (textW(str, max, weight) <= width) return { lines: [str], size: max };
    var best = null, cuts = [];
    [' · ', ': ', ' '].forEach(function (sep) {
      var i = -1; while ((i = str.indexOf(sep, i + 1)) > 0) cuts.push([str.slice(0, i + (sep === ': ' ? 1 : 0)).trim(), str.slice(i + sep.length).trim(), sep === ' ' ? 1 : 0]);
    });
    cuts.forEach(function (c) {
      var w = Math.max(textW(c[0], max, weight), textW(c[1], max, weight)) * (1 + c[2] * 0.15);   // prefer meaningful separators
      if (!best || w < best.w) best = { w: w, lines: [c[0], c[1]] };
    });
    var lines = best ? best.lines : [str], s = max;
    while (s > min && Math.max.apply(null, lines.map(function (l) { return textW(l, s, weight); })) > width) s -= 0.5;
    return { lines: lines, size: s };
  }
  function render(spec, lang) {
    var ar = lang === 'ar', d = layout(spec || {}), N = {}, g = '', nodes = '', first = true;
    var hasNext = d.n.some(function (n) { return n[5] === 'next'; });
    function P(p) { return p ? (ar ? p[0] : p[1]) : ''; }
    d.n.forEach(function (n) { N[n[0]] = { x: n[1], y: n[2] }; });
    function ln(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
    d.mar.forEach(function (m) { var a = N[m[0]], b = N[m[1]], l = Math.min(a.x, b.x) + W / 2, r = Math.max(a.x, b.x) - W / 2; g += ln(l, a.y, r, a.y); });
    d.fam.forEach(function (f) {
      var src = f[0].split('|'), sx = src.length > 1 ? (N[src[0]].x + N[src[1]].x) / 2 : N[src[0]].x, sy = N[src[0]].y + (src.length > 1 ? 0 : H / 2), by = f[2];
      var xs = f[1].map(function (id) { return N[id].x; });
      g += ln(sx, sy, sx, by) + ln(Math.min.apply(null, xs.concat(sx)), by, Math.max.apply(null, xs.concat(sx)), by);
      f[1].forEach(function (id) { g += ln(N[id].x, by, N[id].x, N[id].y - H / 2); });
    });
    d.n.forEach(function (n) {
      var x = n[1] - W / 2, y = n[2] - H / 2, kind = n[5], t = P(n[3]), sub = P(n[4]);
      var fill = kind === 'me' ? '#103500' : kind === 'inv' ? '#FFFBEA' : kind === 'sub' ? '#E3F4F2' : '#FFFFFF';
      var next = kind === 'next';
      var stroke = kind === 'me' ? '#103500' : kind === 'inv' || next ? '#E0BE3A' : kind === 'sub' ? '#00717A' : '#C9D6C4';
      var tc = kind === 'me' ? '#FFFFFF' : '#103500', sc = kind === 'me' ? '#CFE3C7' : '#58714F';
      var glow = kind === 'me' ? '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="' + (W + 14) + '" height="' + (H + 14) + '" rx="18" fill="#10350022"/>' : '';
      var dot = kind === 'inv' ? '<circle cx="' + (x + (ar ? 14 : W - 14)) + '" cy="' + (y + 14) + '" r="6" fill="#EFBF04" stroke="#fff" stroke-width="2"/>' :
        next ? '<circle cx="' + (x + (ar ? 14 : W - 14)) + '" cy="' + (y + 14) + '" r="5" fill="#FFFFFF" stroke="#E0BE3A" stroke-width="2"/>' : '';
      var dash = kind === 'partner' || kind === 'base' ? ' stroke-dasharray="6 5"' : next ? ' stroke-dasharray="3 4"' : '';
      // Text is measured in the page's real font and fitted to the card: the title shrinks to fit one line; a long
      // sub-line (e.g. a full result) wraps onto two lines before it shrinks, and never leaves the card.
      var subLines = sub ? fitLines(sub, 13, 10, W - 16) : null;
      var tw = kind === 'inv' || next ? W - 44 : W - 20;            // keep clear of the corner dot
      var tl = sub ? { lines: [String(t)], size: fitSize(t, 17, 9, 700, tw) } : fitLines(t, 17, 11, tw, 700);
      var dir = ar ? ' direction="rtl"' : '';
      nodes += glow + '<rect' + (kind === 'me' && first ? (first = false, ' class="rt-me"') : next ? ' class="rt-next" data-rt-state="next"' : '') + ' x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="12" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"' + dash + '/>' + dot +
        tl.lines.map(function (line, i) {
          var y = sub ? n[2] + (subLines.lines.length > 1 ? -9 : -4) : tl.lines.length > 1 ? n[2] - 3 + i * (tl.size + 3) : n[2] + 6;
          return '<text x="' + n[1] + '" y="' + y + '" text-anchor="middle"' + dir + ' font-size="' + tl.size + '" font-weight="700" fill="' + tc + '">' + esc(line) + '</text>';
        }).join('') +
        (sub ? subLines.lines.map(function (line, i) {
          var y = subLines.lines.length > 1 ? n[2] + 8 + i * (subLines.size + 2) : n[2] + 18;
          return '<text x="' + n[1] + '" y="' + y + '" text-anchor="middle"' + dir + ' font-size="' + subLines.size + '" fill="' + sc + '">' + esc(line) + '</text>';
        }).join('') : '');
    });
    var k = function (fill, stroke, dash, dotOn, a, e) {
      return '<span style="display:inline-flex;align-items:center;gap:8px"><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>' + (dotOn ? '<circle cx="' + (ar ? 6 : 20) + '" cy="6" r="3.5" fill="#EFBF04"/>' : '') + '</svg>' + esc(ar ? a : e) + '</span>';
    };
    var legend = '<div class="rt-key" style="display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:#58714F;margin-top:10px">' +
      k('#103500', '#103500', 0, 0, spec.meKey ? spec.meKey[0] : 'المريض', spec.meKey ? spec.meKey[1] : 'The patient') +
      k('#FFFBEA', '#E0BE3A', 0, 1, 'معنيّ بالفحص · لا تصله إلا رسالة توعية ترسلها سمات إن شاء المريض', 'Concerned · reached only by an awareness message the patient chooses to share') +
      (hasNext ? '<span class="rt-key-next" data-rt-state="next" style="display:inline-flex;align-items:center;gap:8px"><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><rect x="1" y="1" width="24" height="16" rx="5" fill="#FFFFFF" stroke="#E0BE3A" stroke-width="2" stroke-dasharray="3 3"/><circle cx="' + (ar ? 6 : 20) + '" cy="6" r="3" fill="#FFFFFF" stroke="#E0BE3A" stroke-width="1.5"/></svg>' +
        esc(ar ? 'خطوة لاحقة · أبناء العمومة والخؤولة: غير معنيّين في الجولة الأولى؛ تُقدَّم لهم رسالة التوعية فقط بعد أن يتبيّن أن والدهم أو والدتهم (عمّ المريض أو عمّته أو خاله أو خالته) يحمل الصفة' : 'Next step · cousins: not concerned in the first round; offered the awareness message only after their own parent (the patient’s aunt or uncle) is found to carry the trait') + '</span>' : '') +
      (spec.layout === 'parents' ? k('#E3F4F2', '#00717A', 0, 0, 'موضوع الجلسة', 'Subject of the session') : '') +
      k('#FFFFFF', '#C9D6C4', 1, 0, 'للتوضيح فقط', 'For context only') + '</div>' +
      '<p class="rt-note" style="margin:8px 0 0;font-size:13px;color:#58714F">' + esc(ar ? 'بالأدوار فقط، كما يراها المريض: لا أسماء ولا أعمار ولا نتائج ولا سجلات للأقارب. لا تحتفظ المنشأة بشجرة معرَّفة للأسرة؛ ولا يكون للقريب سجل إلا إذا سجّل بنفسه، فيكون سجله الخاص، ولا يظهر على الشجرة مسجَّلًا إلا إذا وافق أيضًا على ربط ملفه.' : 'Roles only, as the patient sees it: no relatives’ names, ages, results or records. The provider holds no identified family tree; a relative has a record only if he registers himself, and it is his own; he appears on the tree as registered only if he also consented to linking.') + '</p>';
    return '<div class="rt-wrap" style="overflow-x:auto;-webkit-overflow-scrolling:touch"><svg class="rt" viewBox="0 0 1100 400" role="img" aria-label="' + esc(ar ? 'شجرة الأسرة بالأدوار فقط' : 'Family tree, roles only') + '" style="display:block;width:100%;min-width:720px;height:auto;font-family:inherit"><g stroke="#8FA588" stroke-width="2.5" stroke-linecap="round">' + g + '</g>' + nodes + '</svg></div>' + legend;
  }
  function center(root) {
    var w = root && root.querySelector('.rt-wrap'), m = w && w.querySelector('.rt-me');
    if (m && w.scrollWidth > w.clientWidth + 4) { var a = m.getBoundingClientRect(), b = w.getBoundingClientRect(); w.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2); }
  }
  window.SIMAT_ROLETREE = { render: render, center: center };
})();
