#!/usr/bin/env python3
"""Erzeugt die HTML-Quellen der Probetests + Lösungen in _src/tests/ (danach build.py und PDF-Druck)."""
import pathlib
T = pathlib.Path(__file__).resolve().parent / 'tests'
T.mkdir(exist_ok=True)

CDN = '''<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>'''

STYLE = '''<style>
/*SHARED_CSS*/
:root, :root[data-theme] { --ink:#000; --muted:#333; --grid:#d6d6d6; --plotbg:#fff; --panel:#fff; --panel2:#f3f3f3; --line:#bbb;
  --c1:#1f5fd1; --c2:#d0342c; --c3:#14894f; --c4:#8a3fc7; --c5:#c07c00; --c6:#0a8a99; --c7:#c42d75; --accent:#1f5fd1; }
@page { size: A4; margin: 15mm 18mm 14mm 18mm; }
* { box-sizing: border-box; }
html, body { background:#fff; }
body { margin:0; color:#000; font-family: KaTeX_Main, "Latin Modern Roman", "Times New Roman", serif; font-size: 11.2pt; line-height: 1.36; }
.name { margin: 2mm 0 9mm; font-size: 11pt; }
.head { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom: 7mm; }
.head .l { font-variant: small-caps; letter-spacing:.02em; border-bottom: .7pt solid #000; width: 52%; padding-bottom: 1pt; }
.head .r { font-weight: bold; border-bottom: .7pt solid #000; width: 34%; text-align: right; padding-bottom: 1pt; }
ol.tasks { padding-left: 1.6em; margin: 0; }
ol.tasks > li { margin: 0 0 9pt; padding-left: .3em; }
ol.tasks p { margin: 0 0 3pt; text-align: justify; hyphens: auto; }
.pts { float: right; margin-left: 1em; }
ul.b { margin: 2pt 0 2pt 1.2em; padding-left: 1em; }
ul.b li { margin: 0; }
ul.dots { list-style: none; margin: 4pt 0 0; padding-left: 1.6em; }
ul.dots li { position: relative; margin: 1pt 0; }
ul.dots li::before { position: absolute; left: -1.6em; width: 1.4em; text-align: right; font-weight: bold; }
ul.dots li.d1::before { content: "•"; } ul.dots li.d2::before { content: "••"; }
.fig { width: 82%; margin: 4pt auto 4pt; }
.figs { width: 80%; margin: 4pt auto; }
.blkc { text-align:center; margin: 2pt 0; }
.grading { display:flex; justify-content:space-between; align-items:flex-end; margin-top: 10pt; }
.grading .sum { font-size: 12pt; margin-right: 6mm; }
.pb { break-before: page; }
/* Lösungen */
h1 { font-size: 17pt; margin: 0 0 2mm; } h2 { font-size: 13.5pt; margin: 6mm 0 2mm; border-bottom: .7pt solid #000; }
h3 { font-size: 11.5pt; margin: 3mm 0 1mm; }
.sol { margin: 0 0 3mm; } .sol p { margin: 0 0 2pt; }
.bew { font-size: 9.8pt; color:#333; border-left: 2pt solid #999; padding-left: 6pt; margin: 2pt 0 4pt; }
.rkw { width: 100%; margin: 2pt 0; }
svg.rk .rt { font-size: 14px; } svg.rk .rd { fill: var(--c1); font-size: 12.5px; }
.keep { break-inside: avoid; }
.katex { font-size: 1.04em; }
</style>'''

def page(title, body, script):
    return f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>{title}</title>
{CDN}
{STYLE}</head><body>
{body}
<script>/*SHARED_JS*/</script>
<script>
const $ = s => document.querySelector(s);
const P0 = {{ w: 640, h: 250, font: 14, padL: 40 }};
const mk = (id, o) => new Plot($('#' + id), Object.assign({{}}, P0, o));
{script}
texRender();
</script></body></html>'''

RK_BULLETS = '''<ul class="b"><li>korrekte Symbole,</li><li>dass <b>alle</b> Größen sowohl mit ihrem regelungstechnischen Namen</li>
<li>als auch ihrer normierten Abkürzung bezeichnet werden,</li><li>sowie, welcher Größe in diesem Anwendungskontext sie entsprechen.</li>
<li>Argumentiere <b>sorgfältig</b>, warum es sich um (k)eine Regelung handelt.</li></ul>'''
GRADING = '''<div class="grading"><span>Sehr gut ab 7,5 P, Gut ab 6,5 P, Befriedigend ab 5,5 P, Genügend ab 4,5 P</span><span class="sum">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/8 P</span></div>'''
def head(n, g): return f'<div class="name">Name: ..................................................</div><div class="head"><span class="l">AMEC-Probetest {n}</span><span class="r">5AHWII – {g}</span></div>'

# ---------------- gemeinsame Zeichenfunktionen (JS) ----------------
JS_COMMON = r'''
const S1A = [[1, 1], [6, 0.5], [11, 2]];
const S1B = [[1, 1], [5, 0], [7, -2], [9, -1], [11, 1]];
const S2A = [[1, 2], [4, -1], [7, 0], [9, 1]];
function fig1A(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 18.5, ymin: 0, ymax: 5, xstep: 1, ystep: 0.5, xlabelEvery: 2, ylabelEvery: 2, ylabel: 'x_e, x_a' });
  const xe = segFn(S1A, 0);
  P.step(S1A, { color: '#000', width: 1.6, dash: '1.5 3' });
  P.path(simElement('PT1', { K: 2, T: 1 }, xe, 0, 18.5, 3000), { color: '#000', width: 2.2 });
  if (sol) {
    P.path(simElement('PT1', { K: 2, T: 2 }, xe, 0, 18.5, 3000), { color: 'var(--c2)', width: 2.2 });
    P.line(1, 0, 2, 2, { color: 'var(--c5)', width: 1.3 }); P.text(2, 2, 'Tangente → T = 1 s', { dx: 4, dy: -6, color: 'var(--c5)', size: 12 });
  }
  return P;
}
function fig1B(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 14.5, ymin: -4, ymax: 4, xstep: 1, ystep: 1, ylabelEvery: 2, ylabel: 'x_a' });
  const xe = segFn(S1B, 0);
  P.path(simElement('I', { K: 0.5, x0: 0 }, xe, 0, 14.5, 3000), { color: '#000', width: 2.2 });
  if (sol) {
    P.step(S1B, { color: 'var(--c1)', width: 2.2 });
    P.path(simElement('I', { K: 1, x0: 0 }, xe, 0, 14.5, 3000), { color: 'var(--c2)', width: 2.2 });
    P.path(simElement('PT1', { K: 1, T: 0.5 }, xe, 0, 14.5, 3000), { color: 'var(--c3)', width: 2.2, dash: '6 3' });
  }
  return P;
}
function fig2A(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 18.5, ymin: -2, ymax: 5, xstep: 1, ystep: 1, xlabelEvery: 2, ylabel: 'x_e, x_a' });
  P.step(S2A, { color: '#000', width: 1.6, dash: '1.5 3' });
  P.step(S2A.map(([t, v]) => [t + 3, v]), { color: '#000', width: 2.2 });
  if (sol) {
    P.step(S2A.map(([t, v]) => [t, v * 0.5]), { color: 'var(--c2)', width: 2.2 });
    P.path(simElement('I', { K: 0.5, x0: 0 }, segFn(S2A, 0), 0, 18.5, 3000), { color: 'var(--c3)', width: 2.2 });
  }
  return P;
}
function fig2Bzp(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 60, ymin: 0, ymax: 262, h: 290, ylabel: 'T in °C', xlabel: 't', xticks: false, yticks: false, grid: false, padL: 64 });
  P.hline(240, { color: '#000', width: 1, dash: '1.5 3' }); P.hline(160, { color: '#000', width: 1.3 });
  P.hline(180, { color: '#000', width: 1, dash: '6 4' }); P.hline(140, { color: '#000', width: 1, dash: '6 4' });
  [[240, '240'], [180, 'w + Δ'], [160, 'w = 160'], [140, 'w − Δ']].forEach(([y, l]) => P.text(0, y, l, { anchor: 'end', dx: -6, dy: 4, size: 12.5 }));
  if (sol) {
    const r = simZweipunkt({ ks: 240, T: 15, w: 160, dl: 20, tmax: 60, N: 6000 });
    P.path(r.pts, { color: 'var(--c2)', width: 2.4 });
    P.path(r.ypts.map(([t, y]) => [t, 8 + y * 34]), { color: 'var(--c5)', width: 1.8 });
    P.text(59, 42, 'Heizleistung ein/aus', { anchor: 'end', dy: -4, color: 'var(--c5)', size: 12 });
    P.text(59, 240, 'Asymptote beim Aufheizen', { anchor: 'end', dy: -5, color: '#333', size: 11.5 });
  }
  return P;
}
const U2B = pt2unit(2, 1.5);
function fig2Bpt2(id, sol) {
  const P = mk(id, { xmin: -0.5, xmax: 20.5, ymin: 0, ymax: sol ? 4.5 : 4, xstep: 1, ystep: 0.5, xlabelEvery: 2, ylabelEvery: 2, ylabel: 'x_a' });
  P.fn(t => 3 * U2B.h(t), { color: '#000', width: 2.2, n: 1000 });
  if (sol) {
    const W = wendetangente(U2B);
    P.hline(3, { color: 'var(--c2)', width: 1, dash: '6 4' });
    P.line(W.Tu - 0.05 * W.Tg, -0.15, W.Tu + 1.1 * W.Tg, 3.3, { color: 'var(--c5)', width: 1.5 });
    P.dot(W.tw, 3 * W.hw, { color: 'var(--c5)', r: 3.5 });
    P.vline(W.Tu + W.Tg, { color: 'var(--c5)', width: 1, dash: '3 3', from: 0, to: 3 });
    P.arrow(0, 3.6, W.Tu, 3.6, { both: true, color: 'var(--c5)', head: 5 }); P.text(W.Tu / 2, 3.6, 'T_u', { anchor: 'middle', dy: -5, color: 'var(--c5)', size: 12 });
    P.arrow(W.Tu, 3.6, W.Tu + W.Tg, 3.6, { both: true, color: 'var(--c5)', head: 5 }); P.text(W.Tu + W.Tg / 2, 3.6, 'T_g', { anchor: 'middle', dy: -5, color: 'var(--c5)', size: 12 });
    P.fn(t => 3 * pt2unit(2, 0.3).h(t), { color: 'var(--c1)', width: 2, n: 1000, dash: '6 3' });
  }
  return P;
}
'''

# ---------------- Probetest 1 A ----------------
t1a = head(1, 'A') + f'''<ol class="tasks">
<li><p>Das Wasser eines Aquariums soll für tropische Fische eine Temperatur von 25 °C haben. Ein Temperaturfühler misst laufend die Wassertemperatur, ein Thermostat lässt daraufhin den Heizstab stärker oder schwächer heizen. Die Zimmertemperatur und das kalte Frischwasser beim wöchentlichen Wasserwechsel beeinflussen die Wassertemperatur. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation. Achte auf</p>{RK_BULLETS}</li>
<li><p>Steht bei einer Lautsprecheranlage das Mikrofon zu nahe am Lautsprecher, entsteht ein lautes Pfeifen. Erkläre an diesem Beispiel den Begriff <i>Rückkopplung</i>. Es muss klar werden, welche Größe wie rückgekoppelt ist.<br>Nenne ein Beispiel für eine andere Rückkopplungsart. <span class="pts">(2 P)</span></p></li>
<li><p>Zwei PT<sub>1</sub>-Glieder mit \\(K_{{\\mathrm P,1}} = 4\\), \\(T_1 = 2\\,\\mathrm s\\) und \\(T_2 = 0{{,}}5\\,\\mathrm s\\) sollen auf einen Eingangssprung gleicher Größe dieselbe Anfangssteigung besitzen. Wie groß muss \\(K_{{\\mathrm P,2}}\\) sein? <span class="pts">(1 P)</span></p></li>
<li><p>Von einem Grundglied wurde folgendes Ein- und Ausgangssignal aufgenommen (\\(x_\\mathrm e\\) punktiert, \\(x_\\mathrm a\\) durchgezogen): <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Zeichne das Blockschaltbild des Grundglieds inklusive Parameter.</li>
<li class="d1">Wir stellen uns vor, ein Grundglied desselben Typs läge vor, bei dem \\(K_\\mathrm P\\) gleich, \\(T\\) aber doppelt so groß ist. Zeichne das Ausgangssignal dieses Grundglieds zum selben Eingangssignal ein.</li>
<li class="d2">Zeichne die Sprungantwort des (ursprünglichen) Grundglieds.</li></ul></li>
</ol>{GRADING}'''

t1b = head(1, 'B') + f'''<ol class="tasks">
<li><p>Im Inneren eines Kühlschranks sollen 5 °C herrschen. Ein Temperatursensor misst die Innentemperatur, die Elektronik lässt daraufhin den Kompressor länger oder kürzer laufen. Häufiges Öffnen der Tür und das Einräumen warmer Lebensmittel beeinflussen die Innentemperatur. <span class="pts">(3 P)</span></p>
<p>Übersetze die Situation in einen grafischen Regelkreis. Achte auf</p>{RK_BULLETS}</li>
<li><p>Zwei PT<sub>1</sub>-Glieder mit \\(K_{{\\mathrm P,1}} = 3\\), \\(T_1 = 6\\,\\mathrm s\\) und \\(K_{{\\mathrm P,2}} = 0{{,}}5\\) sollen auf einen Eingangssprung gleicher Größe dieselbe Anfangssteigung besitzen. Wie groß muss \\(T_2\\) sein? <span class="pts">(1 P)</span></p></li>
<li><p>Erkläre anhand eines Beispiels <i>negative Rückkopplung</i>. Es muss klar werden, welche Größe wieso rückgekoppelt ist.<br>
Je stärker es regnet, desto höher steigt der Pegel eines Flusses. Je höher der Pegel, desto größer ist die Fließgeschwindigkeit und desto mehr Geröll wird mitgerissen. Argumentiere, ob in dieser Situation eine Rückkopplung vorliegt. <span class="pts">(2 P)</span></p></li>
<li><p>Vom Grundglied <span class="pts">(2 P)</span></p>
<div class="blkc" id="blk"></div>
<p>wurde das folgende Ausgangssignal aufgenommen:</p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Zeichne das zugehörige Eingangssignal ein.</li>
<li class="d2">Zeichne das Ausgangssignal ein, wenn der Parameter \\(K_\\mathrm I\\) doppelt so groß wäre.</li>
<li class="d2">Zeichne zum selben Eingangssignal das Ausgangssignal eines PT<sub>1</sub>-Glieds mit \\(K_\\mathrm P = 1\\) und \\(T = 0{{,}}5\\,\\mathrm s\\) ein.</li></ul></li>
</ol>{GRADING}'''

t2a = head(2, 'A') + f'''<ol class="tasks">
<li><p>Eine Zeitschaltuhr öffnet jeden Morgen um 6 Uhr für 20 Minuten das Magnetventil einer Rasenbewässerung. Wie feucht der Boden ist, hängt außerdem von Regen, Sonneneinstrahlung und Lufttemperatur ab. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation und beschreibe, wie man die Anlage zu einer Regelung erweitern könnte. Achte auf</p>{RK_BULLETS}</li>
<li><p>Erkläre am Beispiel des Schwimmerventils im WC-Spülkasten den Begriff <i>Rückkopplung</i>. Es muss klar werden, welche Größe wie rückgekoppelt ist.<br>Nenne ein Beispiel für eine andere Rückkopplungsart. <span class="pts">(2 P)</span></p></li>
<li><p>Ein Schlitten hat eine Masse von 2,5 kg, ein Schwungrad ein (Massen-)Trägheitsmoment von \\(0{{,}}8\\,\\mathrm{{kg\\,m^2}}\\). Zeichne einerseits das Blockschaltbild, das die Kraft auf den Schlitten und seine Geschwindigkeit in Beziehung setzt, und andererseits jenes, welches das Drehmoment auf das Schwungrad mit seiner Winkelbeschleunigung in Beziehung setzt (jeweils inklusive Parameter). <span class="pts">(1 P)</span></p></li>
<li><p>Von einem Grundglied wurde folgendes Ein- und Ausgangssignal aufgenommen (\\(x_\\mathrm e\\) punktiert, \\(x_\\mathrm a\\) durchgezogen): <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Zeichne das Blockschaltbild des Grundglieds inklusive Parameter.</li>
<li class="d1">Zeichne zum selben Eingangssignal das Ausgangssignal eines P-Glieds mit \\(K_\\mathrm P = 0{{,}}5\\) ein.</li>
<li class="d2">Zeichne zum selben Eingangssignal das Ausgangssignal eines I-Glieds mit \\(K_\\mathrm I = 0{{,}}5\\,\\frac1{{\\mathrm s}}\\) ein.</li></ul></li>
</ol>{GRADING}'''

t2b = head(2, 'B') + f'''<ol class="tasks">
<li><p>In einem Gewächshaus soll die Luftfeuchtigkeit 70 % betragen. Ein Hygrometer misst laufend die Luftfeuchtigkeit, eine Steuereinheit lässt daraufhin die Sprühnebelanlage mehr oder weniger sprühen. Sonneneinstrahlung, Lüften und das Gießen der Pflanzen beeinflussen die Luftfeuchtigkeit. Zusätzlich misst ein Lichtsensor die Sonneneinstrahlung und lässt die Anlage bei starker Sonne schon vorab stärker sprühen. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation. Achte auf</p>{RK_BULLETS}</li>
<li><p>In einem Wasserbehälter beträgt der Wasserstand vor dem Öffnen des Zuflusses 30 cm. 5 s nach dem Öffnen wurde bei einer Zuflussgeschwindigkeit (\\(x_\\mathrm e\\)) von \\(2\\,\\frac{{\\mathrm L}}{{\\mathrm s}}\\) ein Wasserstand (\\(x_\\mathrm a\\)) von 80 cm gemessen. Gib an, durch welches Grundglied sich der Behälter beschreiben lässt, und berechne Einheit und Größe des Parameters. <span class="pts">(1 P)</span></p></li>
<li><p>Ein Bügeleisen (PT<sub>1</sub>-Strecke) würde bei Dauerheizen 240 °C über Umgebungstemperatur erreichen. Es wird mit einem Bimetall-Zwei-Punkt-Regler auf \\(w = 160\\,{{}}^\\circ\\mathrm C\\) mit einer Hysterese von \\(\\Delta = 20\\,{{}}^\\circ\\mathrm C\\) geregelt. <span class="pts">(2 P)</span></p>
<div class="figs" id="fz"></div>
<ul class="dots"><li class="d1">Zeichne den Temperaturverlauf ab dem Einschalten (Start bei 0) und in einer anderen Farbe die Heizleistung ein.</li>
<li class="d1">Erkläre, wozu die Hysterese dient und was eine kleinere Hysterese bewirken würde.</li></ul></li>
<li class="pb"><p>Ein Grundglied antwortet auf einen Eingangssprung der Höhe 2 (bei \\(t = 0\\)) mit folgendem Ausgangssignal: <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Gib an, um welches Grundglied es sich handelt, und bestimme \\(K_\\mathrm P\\).</li>
<li class="d1">Bestimme mit dem Wendetangentenverfahren \\(T_u\\) und \\(T_g\\) und beurteile die Regelbarkeit.</li>
<li class="d2">Skizziere die Sprungantwort eines Glieds mit gleichem \\(K_\\mathrm P\\) und \\(T\\), aber \\(d = 0{{,}}3\\).</li></ul></li>
</ol>{GRADING}'''

(T / 'Probetest_1A.html').write_text(page('AMEC Probetest 1A', t1a, JS_COMMON + "fig1A('f', false);"))
(T / 'Probetest_1B.html').write_text(page('AMEC Probetest 1B', t1b, JS_COMMON + "fig1B('f', false); $('#blk').innerHTML = blockSVG('I', 'K_I = 0,5 1/s', {w: 250});"))
(T / 'Probetest_2A.html').write_text(page('AMEC Probetest 2A', t2a, JS_COMMON + "fig2A('f', false);"))
(T / 'Probetest_2B.html').write_text(page('AMEC Probetest 2B', t2b, JS_COMMON + "fig2Bzp('fz', false); fig2Bpt2('f', false);"))

# ---------------- Lösungen ----------------
BEW = '<div class="bew">Bewertungsvorschlag: 1 P korrekte Struktur &amp; Symbole (Summenpunkt mit „−“, Verzweigungspunkt, Pfeile) · 1 P alle Größen mit Name, Abkürzung und Bedeutung · 1 P sorgfältige Begründung.</div>'
sol = '''<h1>AMEC-Probetests 1 und 2 – Lösungen</h1>
<p>Lösungen zu Gruppe A und B. Farbige Kurven = einzuzeichnende Lösung. Bewertungsvorschläge sind nur eine Orientierung.</p>

<h2>Probetest 1 – Gruppe A</h2>
<div class="sol keep"><h3>1. Aquarium (3 P)</h3><div class="rkw" id="rk1a"></div>
<p><b>Regelung:</b> Die Regelgröße (Wassertemperatur \\(x\\)) wird vom Temperaturfühler fortlaufend gemessen, im Thermostat mit dem Sollwert 25 °C verglichen (\\(e = w - x\\)), und die Heizleistung wird so angepasst, dass die Abweichung kleiner wird. Die Wassertemperatur wirkt also über Fühler → Thermostat → Heizstab auf sich selbst zurück (geschlossener Wirkungsablauf, negative Rückkopplung). Deshalb werden auch Störungen wie kaltes Frischwasser ausgeglichen.</p>''' + BEW + '''</div>
<div class="sol"><h3>2. Mikrofon-Pfeifen (2 P)</h3>
<p>Der Lautsprecher gibt Schall ab → das Mikrofon nimmt ihn auf → der Verstärker verstärkt das Signal → der Lautsprecher wird noch lauter → das Mikrofon nimmt noch mehr auf … Die <b>Lautstärke (der Schallpegel)</b> wirkt also <b>verstärkend auf sich selbst</b> zurück: <b>positive Rückkopplung (Mitkopplung)</b>. Sie schaukelt sich auf, bis der Verstärker an seine Grenze kommt (Pfeifen).</p>
<p>Andere Art: <b>negative Rückkopplung</b>, z. B. Schwitzen (Körpertemperatur ↑ → Schwitzen → Verdunstungskälte → Körpertemperatur ↓) oder jede Regelung (Thermostat).</p></div>
<div class="sol"><h3>3. Gleiche Anfangssteigung (1 P)</h3>
<p>Anfangssteigung eines PT<sub>1</sub>-Glieds: \\(\\frac{K_\\mathrm P\\,\\hat x_\\mathrm e}{T}\\). Gleich setzen: \\(\\frac{K_{\\mathrm P,1}}{T_1} = \\frac{K_{\\mathrm P,2}}{T_2}\\Rightarrow K_{\\mathrm P,2} = K_{\\mathrm P,1}\\cdot\\frac{T_2}{T_1} = 4\\cdot\\frac{0{,}5}{2} = \\mathbf{1}\\).</p></div>
<div class="sol keep"><h3>4. Grundglied (2 P)</h3>
<p><b>PT<sub>1</sub>-Glied</b>: verzögert, Anfangssteigung ≠ 0, kein Überschwingen. \\(K_\\mathrm P = \\frac{x_\\mathrm a}{x_\\mathrm e} = \\frac{2}{1} = \\frac{1}{0{,}5} = \\frac{4}{2} = 2\\). \\(T = 1\\,\\mathrm s\\): Nach 1 s sind 63 % erreicht (z. B. von 0 auf ≈ 1,26) bzw. die Anfangstangente erreicht den Endwert nach 1 s.</p>
<div class="blkc" id="b1a"></div>
<div class="fig" id="s1a"></div>
<p>Rot: \\(K_\\mathrm P = 2\\), \\(T = 2\\,\\mathrm s\\) – gleiche Endwerte, aber langsamer (nach 2 s erst 63 %). Sprungantwort des ursprünglichen Glieds (blau, unten): \\(h(t) = 2\\,(1 - e^{-t/1\\,\\mathrm s})\\).</p>
<div class="figs" id="s1a2"></div></div>

<h2 class="pb">Probetest 1 – Gruppe B</h2>
<div class="sol keep"><h3>1. Kühlschrank (3 P)</h3><div class="rkw" id="rk1b"></div>
<p><b>Regelung:</b> Die Innentemperatur wird fortlaufend gemessen, mit 5 °C verglichen und die Kühlleistung (Laufzeit des Kompressors) angepasst → geschlossener Wirkungsablauf; die Innentemperatur beeinflusst über Sensor → Elektronik → Kompressor sich selbst. Öffnet man die Tür (Störung), steigt \\(x\\), und der Regler reagiert darauf, ohne die Ursache kennen zu müssen. (Meist ist es ein Zwei-Punkt-Regler: Kompressor ein/aus.)</p>''' + BEW + '''</div>
<div class="sol"><h3>2. Gleiche Anfangssteigung (1 P)</h3>
<p>\\(\\frac{K_{\\mathrm P,1}}{T_1} = \\frac{K_{\\mathrm P,2}}{T_2}\\Rightarrow T_2 = T_1\\cdot\\frac{K_{\\mathrm P,2}}{K_{\\mathrm P,1}} = 6\\,\\mathrm s\\cdot\\frac{0{,}5}{3} = \\mathbf{1\\,s}\\).</p></div>
<div class="sol"><h3>3. Rückkopplung (2 P)</h3>
<p><b>Beispiel negative Rückkopplung:</b> Wird dem Körper zu heiß, beginnt er zu schwitzen; die Verdunstung kühlt die Haut, die Körpertemperatur sinkt. Die <b>Körpertemperatur</b> bremst über das Schwitzen ihr eigenes Ansteigen – sie wirkt abschwächend auf sich selbst zurück.</p>
<p><b>Fluss:</b> Es liegt <b>keine Rückkopplung</b> vor. Es handelt sich um eine reine Wirkungskette Regen → Pegel → Fließgeschwindigkeit → Geröll. Keine dieser Größen wirkt (laut Beschreibung) auf sich selbst zurück – das mitgerissene Geröll beeinflusst weder den Regen noch den Pegel.</p></div>
<div class="sol keep"><h3>4. I-Glied (2 P)</h3>
<p>Eingang = Steigung ÷ \\(K_\\mathrm I\\): 1–5 s Steigung 0,5 → \\(x_\\mathrm e = 1\\); 5–7 s waagrecht → 0; 7–9 s Steigung −1 → −2; 9–11 s Steigung −0,5 → −1; ab 11 s Steigung 0,5 → 1.</p>
<div class="fig" id="s1b"></div>
<p>Blau: Eingangssignal. Rot: \\(K_\\mathrm I = 1\\,\\frac1{\\mathrm s}\\) – doppelt so steile Abschnitte. Grün strichliert: PT<sub>1</sub> mit \\(K_\\mathrm P = 1\\), \\(T = 0{,}5\\,\\mathrm s\\) – läuft jeweils dem Eingangswert hinterher.</p></div>

<h2 class="pb">Probetest 2 – Gruppe A</h2>
<div class="sol keep"><h3>1. Rasenbewässerung (3 P)</h3><div class="rkw" id="rk2a"></div>
<p><b>Keine Regelung, sondern eine Steuerung:</b> Die Bodenfeuchtigkeit (Ausgangsgröße) wird nicht gemessen und nicht zurückgeführt. Die Zeitschaltuhr öffnet das Ventil immer gleich lange – auch nach einem starken Regen. Es fehlt der geschlossene Wirkungsablauf; auf Störgrößen wird nicht reagiert.</p>
<p><b>Erweiterung zur Regelung:</b> Ein Feuchtesensor misst die Bodenfeuchtigkeit (Messglied), ein Regler vergleicht sie mit einer gewünschten Feuchtigkeit (Führungsgröße \\(w\\)) und öffnet das Ventil nur bei zu trockenem Boden.</p>
<div class="bew">Bewertungsvorschlag: 1 P Steuerkette mit korrekten Symbolen · 1 P alle Größen benannt · 1 P Begründung (keine Rückführung) + Erweiterung.</div></div>
<div class="sol"><h3>2. Schwimmerventil (2 P)</h3>
<p>Steigt der <b>Wasserstand</b>, hebt sich der Schwimmer und schließt über den Hebel das Zulaufventil immer weiter → der Zufluss wird kleiner → der Wasserstand steigt langsamer und bleibt schließlich stehen. Der Wasserstand wirkt also <b>abschwächend auf sich selbst</b> zurück: <b>negative Rückkopplung</b> (es ist sogar eine einfache mechanische Regelung).</p>
<p>Andere Art: <b>positive Rückkopplung</b>, z. B. Zinseszins, Lawine/Schneeball, Börsenpanik, Eis-Albedo-Effekt.</p></div>
<div class="sol keep"><h3>3. Schlitten und Schwungrad (1 P)</h3>
<p>\\(F = m\\,a \\Rightarrow v = \\frac1m\\int F\\,dt\\): <b>I-Glied</b>, \\(K_\\mathrm I = \\frac1m = \\frac{1}{2{,}5\\,\\mathrm{kg}} = 0{,}4\\,\\frac{1}{\\mathrm{kg}}\\). &nbsp; \\(M = J\\,\\alpha \\Rightarrow \\alpha = \\frac1J M\\): <b>P-Glied</b>, \\(K_\\mathrm P = \\frac1J = \\frac{1}{0{,}8} = 1{,}25\\,\\frac{1}{\\mathrm{kg\\,m^2}}\\).</p>
<div class="blkc" id="b2a"></div></div>
<div class="sol keep"><h3>4. Grundglied (2 P)</h3>
<p><b>Totzeitglied</b> mit \\(T_\\mathrm t = 3\\,\\mathrm s\\): Das Signal erscheint unverändert, nur 3 s später.</p>
<div class="blkc" id="b2a2"></div>
<div class="fig" id="s2a"></div>
<p>Rot: P-Glied \\(K_\\mathrm P = 0{,}5\\) (halbe Höhe, ohne Verzögerung). Grün: I-Glied \\(K_\\mathrm I = 0{,}5\\,\\frac1{\\mathrm s}\\): 1–4 s Steigung 1 (bis 3), 4–7 s Steigung −0,5 (bis 1,5), 7–9 s waagrecht, 9–14 s Steigung 0,5 (bis 4), danach waagrecht.</p></div>

<h2 class="pb">Probetest 2 – Gruppe B</h2>
<div class="sol keep"><h3>1. Gewächshaus (3 P)</h3><div class="rkw" id="rk2b"></div>
<p><b>Regelung:</b> Die Luftfeuchtigkeit wird vom Hygrometer laufend gemessen, mit 70 % verglichen und die Sprühmenge angepasst → geschlossener Wirkungsablauf (negative Rückkopplung). Der Lichtsensor ist eine zusätzliche <b>Störgrößenaufschaltung</b> (strichliert): Die Störung Sonneneinstrahlung wird direkt gemessen, damit der Regler reagiert, bevor die Luftfeuchtigkeit sinkt. Die Aufschaltung allein wäre keine Regelung – entscheidend ist die Rückführung der Luftfeuchtigkeit.</p>''' + BEW + '''</div>
<div class="sol"><h3>2. Wasserbehälter (1 P)</h3>
<p><b>I-Glied</b> (Zufluss bestimmt die Steigung der Füllhöhe). \\(x_\\mathrm e = 2\\,\\frac{\\mathrm L}{\\mathrm s} = 0{,}002\\,\\frac{\\mathrm m^3}{\\mathrm s}\\), \\(\\Delta x_\\mathrm a = 0{,}5\\,\\mathrm m\\):
\\(K_\\mathrm I = \\frac{\\Delta x_\\mathrm a}{x_\\mathrm e\\,\\Delta t} = \\frac{0{,}5\\,\\mathrm m}{0{,}002\\,\\frac{\\mathrm m^3}{\\mathrm s}\\cdot 5\\,\\mathrm s} = \\mathbf{50\\,\\frac{1}{m^2}}\\) (Grundfläche \\(0{,}02\\,\\mathrm m^2\\)).</p></div>
<div class="sol keep"><h3>3. Zwei-Punkt-Regler (2 P)</h3>
<div class="figs" id="s2bz"></div>
<p>Aufheizen als PT<sub>1</sub>-Bogen mit Asymptote 240 °C bis \\(w + \\Delta = 180\\,{}^\\circ\\mathrm C\\) → Heizung aus → Abkühlen (Bogen mit Asymptote 0) bis \\(w - \\Delta = 140\\,{}^\\circ\\mathrm C\\) → Heizung ein … Da 160 °C eher in der Mitte liegt, sind Heiz- und Abkühlphasen ähnlich lang (Heizen etwas länger, weil der Abstand zu 240 kleiner ist als zu 0).</p>
<p><b>Hysterese:</b> Ohne sie würde der Regler bei \\(w\\) unendlich schnell ein- und ausschalten – das belastet Bimetall/Kontakte und verkürzt die Lebensdauer. Kleinere Hysterese → kleinere Temperaturschwankung, aber häufigeres Schalten.</p></div>
<div class="sol keep"><h3>4. Wendetangente (2 P)</h3>
<div class="fig" id="s2b"></div>
<p><b>PT<sub>2</sub>-Glied im Kriechfall</b> (S-Form: Anfangssteigung 0, kein Überschwingen). Endwert 3 bei Sprung 2: \\(K_\\mathrm P = \\frac32 = 1{,}5\\).</p>
<p>Wendetangente: \\(T_u \\approx 0{,}45\\,\\mathrm s\\), \\(T_g \\approx 7{,}3\\,\\mathrm s\\) (Ablesegenauigkeit ±0,2 s bzw. ±0,5 s), \\(\\frac{T_u}{T_g} \\approx 0{,}06\\) → klein, also <b>gut regelbar</b>. Blau strichliert: \\(d = 0{,}3\\) → Schwingfall, überschwingt (bis ≈ 4,1) und schwingt auf 3 ein.</p></div>
'''
sol_js = JS_COMMON + r'''
$('#rk1a').innerHTML = regelkreisSVG({ w: 'Solltemperatur 25 °C', x: 'Wassertemperatur', y: 'Heizleistung', z: 'Zimmertemperatur, Frischwasser beim Wasserwechsel', regler: 'Thermostat', stellglied: 'Heizstab', strecke: 'Aquariumwasser', mess: 'Temperaturfühler' });
$('#rk1b').innerHTML = regelkreisSVG({ w: 'Solltemperatur 5 °C', x: 'Innentemperatur', y: 'Kühlleistung (Laufzeit)', z: 'Tür öffnen, warme Lebensmittel, Raumtemperatur', regler: 'Elektronik', stellglied: 'Kompressor (Kältekreis)', strecke: 'Kühlschrank-Innenraum', mess: 'Temperatursensor' });
$('#rk2a').innerHTML = regelkreisSVG({ y: 'Ventil offen / Durchfluss (nach Zeitplan)', x: 'Bodenfeuchtigkeit', z: 'Regen, Sonneneinstrahlung, Lufttemperatur', stellglied: 'Magnetventil + Sprenger', strecke: 'Rasen (Boden)' }, { steuerung: true });
$('#rk2b').innerHTML = regelkreisSVG({ w: '70 % Luftfeuchtigkeit', x: 'Luftfeuchtigkeit', y: 'Sprühmenge', z: 'Sonne, Lüften, Gießen', regler: 'Steuereinheit', stellglied: 'Sprühnebelanlage', strecke: 'Gewächshausluft', mess: 'Hygrometer' }, { aufschaltung: 'Störgrößenaufschaltung: Lichtsensor' });
$('#b1a').innerHTML = blockSVG('PT1', 'K_P = 2,  T = 1 s', { w: 260 });
$('#b2a').innerHTML = blockSVG('I', 'K_I = 0,4 1/kg', { inL: 'F', outL: 'v', w: 240 }) + '&nbsp;&nbsp;&nbsp;' + blockSVG('P', 'K_P = 1,25 1/(kg m²)', { inL: 'M', outL: 'α', w: 260 });
$('#b2a2').innerHTML = blockSVG('Tt', 'T_t = 3 s', { w: 240 });
fig1A('s1a', true);
(function () { const P = mk('s1a2', { xmin: -0.5, xmax: 6, ymin: 0, ymax: 2.5, xstep: 1, ystep: 0.5, ylabel: 'h', h: 220 });
  P.hline(2, { color: 'var(--c2)', width: 1, dash: '6 4' }); P.line(0, 0, 1, 2, { color: 'var(--c5)', width: 1.3 }); P.fn(t => t < 0 ? 0 : 2 * (1 - Math.exp(-t)), { color: 'var(--c1)', width: 2.4 }); })();
fig1B('s1b', true); fig2A('s2a', true); fig2Bzp('s2bz', true); fig2Bpt2('s2b', true);
'''

import re as _re
RK = r"<b>Vorgehen:</b> (1) Regelgröße \(x\) = was gemessen und konstant gehalten wird; (2) Sollwert \(w\); (3) Messglied in der Rückführung; (4) Regler = wer vergleicht, davor Summenpunkt ○ mit „−“ und \(e = w - x\); (5) Stellglied = womit eingegriffen wird, Signal dorthin = \(y\); (6) Regelstrecke = wo \(x\) „drin“ ist; (7) Störgrößen \(z\) von oben in die Strecke; (8) Begründung mit Messen – Vergleichen – Stellen und geschlossenem Wirkungsablauf. <i>Hintergrund:</i> Ohne Rückführung von \(x\) ist es eine Steuerung; eine gemessene Störung (Störgrößenaufschaltung) allein macht noch keine Regelung."
RS = r"<b>Vorgehen:</b> (1) Größe benennen; (2) Wirkungskette „wenn … steigt, dann …“ verfolgen; (3) prüfen, ob sie zur selben Größe zurückkommt – sonst keine Rückkopplung; (4) verstärkend = positiv, abschwächend = negativ; (5) Beispiel der anderen Art kurz begründen."
PT1S = r"<b>Vorgehen:</b> Sprungantwort \(K_P\hat x_e(1-e^{-t/T})\) ableiten → Anfangssteigung \(\frac{K_P\hat x_e}{T}\) (Tangente erreicht den Endwert nach \(T\)). Für beide Glieder gleichsetzen, \(\hat x_e\) kürzt sich, nach der Unbekannten umformen, Probe machen."
GG = r"<b>Vorgehen:</b> Typ mit Checkliste bestimmen (sofort → P, Rampe → I, verzögert mit Knick → PT1, S-Form/Überschwingen → PT2, verschoben → Totzeit). \(K_P\) = Endwert ÷ Eingangswert an jeder Stufe prüfen; \(T\) = Zeit bis 63 % des Sprungs bzw. bis die Tangente den Endwert erreicht. Bei geänderten Parametern: \(K_P\) skaliert die Endwerte, \(T\) die Geschwindigkeit."
IS = r"<b>Vorgehen:</b> Beim I-Glied ist die Steigung \(K_I\cdot x_e\). Ausgang in Abschnitte konstanter Steigung teilen, Steigung mit Steigungsdreieck ablesen, durch \(K_I\) dividieren → Eingang. Doppeltes \(K_I\) → doppelte Steigungen. PT1 zum selben Eingang: in jedem Abschnitt e-Bogen zum Zielwert \(K_P x_e\)."
H = {
 '1. Aquarium': RK, '1. Kühlschrank': RK, '1. Gewächshaus': RK,
 '1. Rasenbewässerung': RK + r" Hier wird die Bodenfeuchtigkeit nicht gemessen → Steuerkette: Stellgröße → Stellglied → Steuerstrecke → „Regel“größe, Störgröße von oben.",
 '2. Mikrofon': RS, '3. Rückkopplung': RS, '2. Schwimmerventil': RS,
 '3. Gleiche Anfangssteigung': PT1S, '2. Gleiche Anfangssteigung': PT1S,
 '4. Grundglied (2 P)</h3>\n<p><b>PT': GG, '4. I-Glied': IS,
 '3. Schlitten': r"<b>Vorgehen:</b> Grundgesetz (\(F = ma\), \(M = J\alpha\)) nach der Ausgangsgröße umformen. Ist der Ausgang direkt proportional → P-Glied mit Faktor \(\frac1m\) bzw. \(\frac1J\). Ist seine Änderungsrate proportional (\(\dot v = a\)) → I-Glied.",
 '4. Grundglied (2 P)</h3>\n<p><b>Totzeit': r"<b>Vorgehen:</b> Form von Ein- und Ausgang vergleichen: gleich, nur verschoben → Totzeitglied, \(T_t\) = Abstand der Sprünge. P-Glied: Werte mal \(K_P\). I-Glied: Steigung \(K_I\cdot x_e\) je Abschnitt, Geraden aneinanderhängen.",
 '2. Wasserbehälter': r"<b>Vorgehen:</b> Zufluss bestimmt die Steigung der Höhe → I-Glied. Einheiten in SI (1 L = 0,001 m³, cm → m), <i>Zuwachs</i> \(\Delta x_a\) bilden, \(K_I = \frac{\Delta x_a}{x_e\Delta t}\) berechnen, Einheit \(\frac1{\mathrm m^2}\).",
 '3. Zwei-Punkt-Regler': r"<b>Vorgehen:</b> Bei 0 starten, Heizung ein → PT1-Bogen Richtung 240 bis \(w+\Delta\); aus → Bogen Richtung 0 bis \(w-\Delta\); wiederholen (gleiche Bögen). Steigung ist umso größer, je weiter die Kurve von ihrer Asymptote entfernt ist. Heizleistung als Rechtecksignal in anderer Farbe.",
 '4. Wendetangente': r"<b>Vorgehen:</b> S-Form ohne Überschwingen → PT2-Kriechfall; \(K_P\) = Endwert ÷ Sprunghöhe. Wendepunkt (steilste Stelle) suchen, Tangente anlegen, Schnittpunkte mit \(t\)-Achse und Endwert-Asymptote: bis zum ersten Schnitt \(T_u\), zwischen den Schnitten \(T_g\); \(T_u/T_g\) klein = gut regelbar. Kleineres \(d\) (&lt; 1) → Überschwingen.",
}
for k, v in H.items():
    i = sol.find('<h3>' + k)
    assert i >= 0, k
    j = sol.index('</h3>', i) + 5
    sol = sol[:j] + '<div class="bew" style="border-color:#1f5fd1;color:#000;font-size:10.2pt">' + v + '</div>' + sol[j:]
(T / 'Probetests_Loesungen.html').write_text(page('AMEC Probetests Lösungen', sol, sol_js))
print('ok')
