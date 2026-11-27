// Pedigree overlap check. Runs in the browser against a rendered <svg class="pedigree">.
// Returns a list of problems: a line/arrow crossing a label, labels overlapping each other or a symbol,
// or anything drawn outside the viewBox. Empty list = clean.
(function (root) {
  function pedigreeProblems(svg) {
    const out = [];
    const ctm = svg.getScreenCTM();
    const toScreen = (el, x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(el.getScreenCTM()); };
    const scale = ctm ? ctm.a : 1;
    const pad = 3 * scale;
    const texts = [...svg.querySelectorAll('text')].map(t => {
      const r = t.getBoundingClientRect();
      return { el: t, s: t.textContent, l: r.left - pad, r: r.right + pad, t: r.top - pad, b: r.bottom + pad };
    }).filter(r => r.r > r.l);
    const syms = [...svg.querySelectorAll('.ped-sym')].map(s => { const r = s.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    const inside = (p, r, w) => p.x > r.l - w && p.x < r.r + w && p.y > r.t - w && p.y < r.b + w;
    const hit = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    // 1) strokes crossing text
    for (const g of svg.querySelectorAll('.ped-line, .ped-arrow, line, path')) {
      if (g.closest('text') || !g.getTotalLength) continue;
      const len = g.getTotalLength();
      const w = (parseFloat(getComputedStyle(g).strokeWidth) || 2) * scale / 2;
      for (let d = 0; d <= len; d += 2) {
        const pt = g.getPointAtLength(d); const sp = toScreen(g, pt.x, pt.y);
        const t = texts.find(r => inside(sp, r, w));
        if (t) { out.push('line crosses label "' + t.s + '"'); break; }
      }
    }
    // 2) label vs label, label vs symbol
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) if (hit(texts[i], texts[j]) && texts[i].el.parentNode !== texts[j].el.parentNode) out.push('labels overlap: "' + texts[i].s + '" / "' + texts[j].s + '"');
      for (const s of syms) if (hit({ l: texts[i].l + pad, r: texts[i].r - pad, t: texts[i].t + pad, b: texts[i].b - pad }, s)) { out.push('label overlaps a symbol: "' + texts[i].s + '"'); break; }
    }
    // 2b) text that starts inside a box (role-tree cards) must fit inside that box
    const boxes = [...svg.querySelectorAll('rect')].filter(r => !r.closest('.ped-node') || r.classList.contains('ped-sym')).map(r => { const b = r.getBoundingClientRect(); const f = getComputedStyle(r).fill; return { l: b.left, r: b.right, t: b.top, b: b.bottom, fill: f }; })
      .filter(b => b.fill !== 'none' && !/rgba\(.*,\s*0\)$/.test(b.fill) && b.fill !== 'transparent' && b.r - b.l > 40);
    for (const t of texts) {
      const cx = (t.l + t.r) / 2, cy = (t.t + t.b) / 2;
      const box = boxes.filter(b => cx > b.l && cx < b.r && cy > b.t && cy < b.b).sort((a, b) => (a.r - a.l) - (b.r - b.l))[0];
      if (box && (t.l + pad < box.l || t.r - pad > box.r)) out.push('text overflows its box: "' + t.s + '"');
    }
    // 2c) text sitting on a small marker dot
    const dots = [...svg.querySelectorAll('circle')].filter(c => +c.getAttribute('r') <= 8).map(c => { const b = c.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; });
    for (const t of texts) if (dots.some(d => hit({ l: t.l + pad, r: t.r - pad, t: t.t + pad, b: t.b - pad }, d))) out.push('text overlaps a marker dot: "' + t.s + '"');
    // 3) clipped by the viewBox
    const box = svg.getBoundingClientRect();
    for (const t of texts) if (t.l + pad < box.left - 1 || t.r - pad > box.right + 1 || t.t + pad < box.top - 1 || t.b - pad > box.bottom + 1) out.push('label clipped: "' + t.s + '"');
    return [...new Set(out)];
  }
  root.pedigreeProblems = pedigreeProblems;
})(window);
