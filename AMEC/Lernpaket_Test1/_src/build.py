#!/usr/bin/env python3
"""Baut die eigenständigen HTML-Dateien des Lernpakets (CSS/JS werden eingebettet)."""
import pathlib, sys
SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
css = (SRC / 'shared.css').read_text()
js = (SRC / 'shared.js').read_text()
V = SRC / 'vendor'
KATEX = ('<style>' + (V / 'katex-inline.css').read_text() + '</style>\n<script>' + (V / 'katex.min.js').read_text() + '</script>\n<script>' + (V / 'auto-render.min.js').read_text() + '</script>')
CDN = '''<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>'''

def inline(s):
    s = s.replace('/*SHARED_CSS*/', css).replace('/*SHARED_JS*/', js)
    assert CDN in s, 'KaTeX-CDN-Block fehlt'
    return s.replace(CDN, KATEX)

_lh = (SRC / 'lernseite.html').read_text()
PAGE_CSS = _lh.split('/*SHARED_CSS*/', 1)[1].split('</style>', 1)[0]
UI_JS = (SRC / 'lernseite.js').read_text().split('/* ================= 1 Regelkreis', 1)[0]

def build(src_html, page_js, out_name, out_dir=OUT):
    s = (SRC / src_html).read_text()
    s = s.replace('/*PAGE_CSS*/', PAGE_CSS).replace('/*UI_JS*/', UI_JS)
    s = inline(s)
    if page_js:
        s = s.replace('/*PAGE_JS*/', (SRC / page_js).read_text())
    (out_dir / out_name).write_text(s)
    print('->', out_dir / out_name)

if __name__ == '__main__':
    build('lernseite.html', 'lernseite.js', 'AMEC_Lernseite.html')
    if (SRC / 'loesungen.html').exists():
        build('loesungen.html', 'loesungen.js', 'AMEC_Musterloesungen_Skript.html')
    if (SRC / 'physik.html').exists():
        build('physik.html', 'physik.js', 'AMEC_Physik_Grundlagen.html')
    tdir = SRC / 'tests'
    if tdir.exists():
        for f in sorted(tdir.glob('*.html')):
            s = inline(f.read_text())
            (tdir / 'build').mkdir(exist_ok=True)
            (tdir / 'build' / f.name).write_text(s)
            print('->', tdir / 'build' / f.name)
