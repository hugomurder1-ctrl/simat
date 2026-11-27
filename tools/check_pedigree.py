"""Family-tree layout check for every tree on the SIMAT site.

Fails (exit 1) if, in any tree, a line or arrow crosses a label, two labels overlap, a label sits on a symbol or a
marker dot, text spills out of its card, or text is clipped. Covers:
  1. the role-tree renderer (js/roletree.js) with every spec in tools/roletree-cases.json, Arabic and English
     -> add a case there whenever a page starts passing new text into the tree;
  2. every page/route that draws a tree (clinical workspace, provider console, tele-clinic, authority console with
     every case), Arabic and English, desktop and phone widths.

    pip install playwright && python -m playwright install chromium
    python3 tools/check_pedigree.py            # serves the repo itself on a free local port
    python3 tools/check_pedigree.py --shots    # also saves a PNG of every tree checked to tools/shots/
"""
import sys, re, json, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHECK_JS = (ROOT / 'tools' / 'pedigree-check.js').read_text()
SHOTS = ROOT / 'tools' / 'shots' if '--shots' in sys.argv else None
TREES = 'svg.rt, svg.ped, svg.fped, svg.pedigree'
fails = 0
shot_n = 0

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_address[1]}'

def report(tag, probs, el=None):
    global fails, shot_n
    print(('FAIL ' if probs else 'ok   ') + tag + ''.join('\n   - ' + p for p in probs))
    fails += bool(probs)
    if SHOTS and el is not None:
        shot_n += 1; el.screenshot(path=str(SHOTS / f'{shot_n:03d}.png'))

def check_page(pg, tag):
    pg.add_script_tag(content=CHECK_JS)
    seen = False
    for sv in pg.query_selector_all(TREES):
        if not sv.is_visible(): continue
        seen = True
        report(tag, pg.evaluate('s => pedigreeProblems(s)', sv), sv)
    return seen

def routes(js):
    p = ROOT / js
    if not p.exists(): return []
    m = re.search(r"var ROUTES = \[(.*?)\];", p.read_text(), re.S)
    return [r for r in re.findall(r"\['([a-z\-]+)'", m.group(1)) if r != 'g'] if m else []

def main():
    base = serve()
    if SHOTS: SHOTS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        chrome = pathlib.Path('/usr/bin/google-chrome')
        b = p.chromium.launch(executable_path=str(chrome)) if chrome.exists() else p.chromium.launch()

        # 1) role-tree renderer, every known spec
        cases_file = ROOT / 'tools' / 'roletree-cases.json'
        if (ROOT / 'js' / 'roletree.js').exists() and cases_file.exists():
            pg = b.new_page(viewport={'width': 1200, 'height': 900})
            pg.goto(base + '/index.html'); pg.wait_for_timeout(300)
            pg.evaluate("document.body.innerHTML = '<div id=rtw></div>'")
            pg.add_script_tag(path=str(ROOT / 'js' / 'roletree.js')); pg.add_script_tag(content=CHECK_JS)
            pg.evaluate('document.fonts.ready')
            for i, c in enumerate(json.loads(cases_file.read_text())):
                for lang in ['ar', 'en']:
                    pr = pg.evaluate('([c, l]) => { const w = document.getElementById("rtw"); w.innerHTML = SIMAT_ROLETREE.render(c, l); return pedigreeProblems(w.querySelector("svg.rt")); }', [c, lang])
                    report(f'roletree case {i} {lang}', pr, pg.query_selector('#rtw svg.rt'))
            pg.close()

        # 2) every page that draws a tree
        for w, h in [(1440, 900), (390, 844)]:
            for lang in ['ar', 'en']:
                pg = b.new_page(viewport={'width': w, 'height': h})
                pg.goto(base + '/index.html'); pg.evaluate(f"window.SIMAT && SIMAT.setLang('{lang}')")
                # clinical workspace: Family loop, both rulebooks
                pg.goto(base + '/clinical.html#tab-2'); pg.wait_for_timeout(800)
                if not pg.evaluate("document.documentElement.lang || 'en'").startswith(lang):
                    pg.click('#lang-toggle'); pg.wait_for_timeout(600)
                for rb in ['thal', 'scd']:
                    if pg.query_selector(f'[data-rb="{rb}"]'):
                        pg.click(f'[data-rb="{rb}"]'); pg.wait_for_timeout(1400)
                    check_page(pg, f'clinical Family loop {rb} {w}px {lang}')
                # consoles: every route; authority console also every case
                for page, js in [('console.html', 'js/console.js'), ('provider-console.html', 'js/provider-console.js'), ('telehealth.html', 'js/telehealth.js')]:
                    for r in routes(js):
                        pg.goto(f'{base}/{page}#{r}'); pg.wait_for_timeout(600)
                        btn = pg.query_selector('[data-case]')
                        if btn and page == 'console.html':
                            btn.click(); pg.wait_for_timeout(500)
                        cases = pg.eval_on_selector_all('[data-act="rec-case"]', 'els => [...new Set(els.map(e => e.dataset.v))]')
                        for c in cases or [None]:
                            if c: pg.click(f'[data-act="rec-case"][data-v="{c}"]'); pg.wait_for_timeout(500)
                            check_page(pg, f'{page}#{r} {c or ""} {w}px {lang}')
                pg.close()
        b.close()
    print(f'\n{fails} failing view(s)' if fails else '\nall family trees clean')
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
