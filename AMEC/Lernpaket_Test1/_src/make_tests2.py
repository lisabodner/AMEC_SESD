#!/usr/bin/env python3
"""Probetests 3A/3B/4A/4B + Lösungen (nutzt Layout und Helfer aus make_tests.py)."""
from make_tests import page, head, RK_BULLETS, GRADING, BEW, RK, RS, T

def fill(s):
    return s.replace('{RKB}', RK_BULLETS).replace('{GR}', GRADING)

JS2 = r'''
// ---------- 3A: DT1 ----------
const xe3A = t => t < 1 ? 0 : t < 5 ? 1 : t < 9 ? 1 + 0.5 * (t - 5) : t < 12 ? 3 : 2;
function fig3A(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 18.5, ymin: -3, ymax: 4, xstep: 1, ystep: 1, xlabelEvery: 2, ylabel: 'x_e, x_a' });
  const pts = []; for (let i = 0; i <= 1850; i++) { const t = i / 100; pts.push([t, xe3A(t)]); }
  // Sprünge senkrecht zeichnen
  P.path([[0,0],[1,0],[1,1],[5,1],[9,3],[12,3],[12,2],[18.5,2]], { color: '#000', width: 1.6, dash: '1.5 3' });
  P.path(simElement('DT1', { K: 2, T: 1 }, xe3A, 0, 18.5, 4000), { color: '#000', width: 2.2 });
  if (sol) {
    const c = 'var(--c2)';
    P.arrow(1, 0, 1, 3.8, { color: c, head: 6 }); P.arrow(12, 0, 12, -2.8, { color: c, head: 6 });
    P.path([[0,0],[5,0],[5,1],[9,1],[9,0],[18.5,0]], { color: c, width: 2.2 });
    P.text(1, 3.8, 'D: Nadel', { dx: 5, dy: 4, color: c, size: 12 });
    P.text(7, 1, 'K_D · 0,5 = 1', { anchor: 'middle', dy: -7, color: c, size: 12 });
  }
  return P;
}
// ---------- 3B: Eingang für PT1/PT2-Skizze ----------
const S3B = [[2, 2], [9, -1], [13, 1], [17, 0]];
function fig3B(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 20.5, ymin: -2, ymax: sol ? 4.5 : 4, xstep: 1, ystep: 1, xlabelEvery: 2, ylabel: 'x_e, x_a' });
  P.step(S3B, { color: '#000', width: 2 });
  if (sol) {
    const xe = segFn(S3B, 0);
    P.path(simElement('PT1', { K: 1, T: 1 }, xe, 0, 20.5, 4000), { color: 'var(--c1)', width: 2.2 });
    P.path(simElement('PT1', { K: 2, T: 2 }, xe, 0, 20.5, 4000), { color: 'var(--c2)', width: 2.2 });
    P.path(simElement('PT2', { K: 1, T: 0.5, d: 0.3 }, xe, 0, 20.5, 4000), { color: 'var(--c3)', width: 2, dash: '6 3' });
    P.line(2, 0, 3, 2, { color: 'var(--c5)', width: 1.3 }); P.line(2, 0, 4, 4, { color: 'var(--c5)', width: 1.3, dash: '3 3' });
    P.text(3.2, 2, 'gleiche Anfangssteigung 2/s', { dx: 18, dy: -18, color: 'var(--c5)', size: 12 });
  }
  return P;
}
// ---------- 4A: Zwei-Punkt-Regelung Büro (Kühlen) ----------
function fig4A(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 120, ymin: 10, ymax: 32, h: 300, ylabel: 'ϑ in °C', xlabel: 't in min', xticks: sol, yticks: sol, grid: sol, xstep: 10, ystep: 2, xlabelEvery: 2, padL: sol ? 46 : 30 });
  if (!sol) return P;
  const Ta = 30, Tk = 14, w = 22, dl = 1, Tz = 25, N = 6000, dt = 120 / N;
  let x = 28, on = true; const pts = [[0, x]], ypts = [[0, 1]];
  for (let i = 0; i < N; i++) {
    if (on && x < w - dl) on = false; else if (!on && x > w + dl) on = true;
    const u = on ? Tk : Ta; x = u + (x - u) * Math.exp(-dt / Tz);
    pts.push([(i + 1) * dt, x]); ypts.push([(i + 1) * dt, on ? 1 : 0]);
  }
  P.hline(Ta, { color: '#000', width: 1, dash: '1.5 3' }); P.hline(Tk, { color: '#000', width: 1, dash: '1.5 3' });
  P.hline(w, { color: '#000', width: 1.2 }); P.hline(w + dl, { color: '#000', width: 1, dash: '6 4' }); P.hline(w - dl, { color: '#000', width: 1, dash: '6 4' });
  P.text(119, Ta, 'Asymptote Klima aus (Außenwärme) 30 °C', { anchor: 'end', dy: -5, size: 11.5 });
  P.text(119, Tk, 'Asymptote Dauerkühlen 14 °C', { anchor: 'end', dy: -5, size: 11.5 });
  P.text(119, w + dl, 'w + Δ = 23', { anchor: 'end', dy: -4, size: 11.5 }); P.text(119, w - dl, 'w − Δ = 21', { anchor: 'end', dy: 13, size: 11.5 });
  P.path(pts, { color: 'var(--c2)', width: 2.4 });
  P.path(ypts.map(([t, y]) => [t, 10.6 + y * 2]), { color: 'var(--c1)', width: 1.8 });
  P.text(2, 12.6, 'Kühlleistung y: ein / aus', { dy: -5, color: 'var(--c1)', size: 12 });
  return P;
}
// ---------- 4A Lösung: I-Glied Sprungantwort ----------
function fig4AI(id) {
  const P = mk(id, { xmin: -1, xmax: 5, ymin: 0, ymax: 2.6, xstep: 1, ystep: 0.5, ylabel: 'x_a', h: 230 });
  P.path([[-1, 0], [0, 0], [0, 1], [5, 1]], { color: '#000', width: 1.6, dash: '1.5 3' });
  P.path([[-1, 0], [0, 0], [5, 2.5]], { color: 'var(--c2)', width: 2.4 });
  P.path([[2, 1], [3, 1], [3, 1.5]], { color: 'var(--c5)', width: 1.6 });
  P.text(2.5, 1, '1 s', { anchor: 'middle', dy: 14, color: 'var(--c5)', size: 12 });
  P.text(3, 1.25, 'K_I · x̂_e', { dx: 6, dy: 4, color: 'var(--c5)', size: 12 });
  P.text(-0.9, 1, 'x̂_e = 1', { dy: -5, size: 12 });
  return P;
}
// ---------- 4B: PT2 Schwingfall ----------
const S4B = [[1, 2], [9, 0], [14, 1]];
function fig4B(id, sol) {
  const P = mk(id, { xmin: 0, xmax: 20.5, ymin: -2, ymax: 4.5, xstep: 1, ystep: 0.5, xlabelEvery: 2, ylabelEvery: 2, ylabel: 'x_e, x_a' });
  const xe = segFn(S4B, 0);
  P.step(S4B, { color: '#000', width: 1.6, dash: '1.5 3' });
  P.path(simElement('PT2', { K: 1.5, T: 0.6, d: 0.25 }, xe, 0, 20.5, 4000), { color: '#000', width: 2.2 });
  if (sol) P.path(simElement('PT2', { K: 1.5, T: 0.6, d: 1 }, xe, 0, 20.5, 4000), { color: 'var(--c2)', width: 2.2 });
  return P;
}
'''

# ---------------- Probetest 3 A ----------------
t3a = head(3, 'A') + fill(r'''<ol class="tasks">
<li><p>Eine Drohne (Quadrocopter) soll für Filmaufnahmen eine Flughöhe von 10 m halten. Ein Ultraschallsensor an der Unterseite misst laufend den Abstand zum Boden, die Flugsteuerung erhöht oder verringert daraufhin die Drehzahl der vier Rotoren. Windböen und die Masse der angehängten Kamera beeinflussen die Flughöhe. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation. Achte auf</p>{RKB}</li>
<li><p>Wird es hell, verengt sich die Pupille des Auges; wird es dunkel, weitet sie sich. Erkläre an diesem Beispiel den Begriff <i>Rückkopplung</i>. Es muss klar werden, welche Größe wie rückgekoppelt ist.<br>Nenne ein Beispiel für eine andere Rückkopplungsart. <span class="pts">(2 P)</span></p></li>
<li><p>Ein Wasserbehälter mit einer Grundfläche von \(0{,}05\,\mathrm{m^2}\) hat am Boden einen Abfluss. Bei einem konstanten Zufluss (\(x_\mathrm e\)) von \(2\,\frac{\mathrm L}{\mathrm s}\) stellt sich nach langer Zeit ein Wasserstand (\(x_\mathrm a\)) von 80 cm ein. Gib an, durch welches Grundglied sich der Behälter beschreiben lässt, und berechne alle Parameter samt Einheit. <span class="pts">(1 P)</span></p></li>
<li><p>Von einem Grundglied wurde folgendes Ein- und Ausgangssignal aufgenommen (\(x_\mathrm e\) punktiert, \(x_\mathrm a\) durchgezogen): <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Zeichne das Blockschaltbild des Grundglieds inklusive Parameter.</li>
<li class="d1">Zeichne zum selben Eingangssignal das Ausgangssignal eines idealen D-Glieds mit demselben \(K_\mathrm D\) ein.</li>
<li class="d2">Zeichne die Sprungantwort des (ursprünglichen) Grundglieds und erkläre, wofür die Fläche unter dieser Kurve steht.</li></ul></li>
</ol>{GR}''')

# ---------------- Probetest 3 B ----------------
t3b = head(3, 'B') + fill(r'''<ol class="tasks">
<li><p>Eine Straßenbeleuchtung wird von einem Dämmerungsschalter ein- und ausgeschaltet: Ein Lichtsensor auf dem Mast misst die Helligkeit des Tageslichts und schaltet die Lampen ein, sobald diese unter einen eingestellten Wert sinkt. Der Sensor ist so abgeschirmt, dass das Licht der Lampe ihn nicht erreicht. Wie hell die Straße ist, hängt außerdem von Nebel und Bewölkung ab. <span class="pts">(3 P)</span></p>
<p>Übersetze die Situation in ein grafisches Blockschaltbild. Achte auf</p>{RKB}</li>
<li><p>Ein PT<sub>1</sub>-Glied mit \(K_\mathrm P = 2{,}5\) und \(T = 4\,\mathrm s\) erhält bei \(t = 0\) einen Eingangssprung von 0 auf 3. Berechne die Anfangssteigung, den Wert von \(x_\mathrm a\) nach 4 s und nach welcher Zeit 95 % des Endwerts erreicht sind. <span class="pts">(1 P)</span></p></li>
<li><p>Erkläre anhand eines Beispiels <i>negative Rückkopplung</i>. Es muss klar werden, welche Größe wieso rückgekoppelt ist.<br>
Im Frühling schmilzt in den Bergen der Schnee. Je mehr Schnee schmilzt, desto mehr dunkler Fels wird sichtbar. Dunkler Fels nimmt das Sonnenlicht stärker auf als Schnee und erwärmt sich und seine Umgebung. Argumentiere, ob in dieser Situation eine Rückkopplung vorliegt. <span class="pts">(2 P)</span></p></li>
<li><p>Gegeben ist der Verlauf des Eingangssignals \(x_\mathrm e\). Achte darauf, dass erkennbar ist, welche Lösung zu welcher Teilaufgabe gehört. <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Skizziere den möglichen zeitlichen Verlauf des Ausgangssignals \(x_\mathrm a\) eines PT<sub>1</sub>-Glieds. Gib die von dir gewählten Zahlenwerte für die Parameter an.</li>
<li class="d1">Skizziere den Verlauf von \(x_\mathrm a\) eines PT<sub>1</sub>-Glieds, dessen Parameter \(T\) und \(K_\mathrm P\) doppelt so groß sind wie bei deinem ersten (achte auf die „Anfangssteigung“).</li>
<li class="d2">Skizziere den Verlauf von \(x_\mathrm a\) eines PT<sub>2</sub>-Glieds. Achte darauf, dass die charakteristischen Unterschiede zum ersten Punkt deutlich werden.</li></ul></li>
</ol>{GR}''')

# ---------------- Probetest 4 A ----------------
t4a = head(4, 'A') + fill(r'''<ol class="tasks">
<li><p>Eine Radfahrerin möchte eine Passstraße mit konstant 15 km/h hinauffahren. Sie blickt regelmäßig auf den Fahrradcomputer und tritt kräftiger oder schwächer in die Pedale. Wechselnde Steigung, Gegenwind und der Straßenbelag beeinflussen ihre Geschwindigkeit. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation. Achte auf</p>{RKB}</li>
<li><p>Eine Schleifscheibe hat ein (Massen-)Trägheitsmoment von \(0{,}02\,\mathrm{kg\,m^2}\). Zeichne das Blockschaltbild, welches das Antriebsmoment mit der Winkelgeschwindigkeit der Scheibe in Beziehung setzt (inklusive Parameter). Welches Grundglied entsteht, wenn zusätzlich ein Reibmoment \(M_\mathrm R = b\cdot\omega\) mit \(b = 0{,}01\,\mathrm{N\,m\,s}\) bremst? Gib dessen Parameter an. <span class="pts">(1 P)</span></p></li>
<li><p>Ein I-Glied wird durch die Differentialgleichung \(\dfrac{\mathrm dx_\mathrm a}{\mathrm dt} = K_\mathrm I\cdot x_\mathrm e\) beschrieben. <span class="pts">(2 P)</span></p>
<ul class="dots"><li class="d1">Skizziere die Sprungantwort des I-Glieds und zeichne den Parameter \(K_\mathrm I\) ein. Weise rechnerisch nach, dass \(K_\mathrm I\) so eingezeichnet werden muss.</li>
<li class="d1">Das I-Glied (\(K_\mathrm I = 2\,\frac1{\mathrm s}\)) wird über ein P-Glied mit \(K_\mathrm L = 0{,}5\) negativ auf seinen eigenen Eingang rückgeführt („Verlust“). Welches Grundglied entsteht insgesamt? Berechne seine Parameter.</li></ul></li>
<li><p>Skizziere den Temperaturverlauf eines klimatisierten Büros im Sommer mit Zwei-Punkt-Regelung. Wähle alle Zahlenwerte beliebig, aber realistisch. Gib an, welches Grundglied du als passend für die Modellierung der Regelstrecke annimmst. Skizziere auch den zeitlichen Verlauf der Stellgröße. <span class="pts">(2 P)</span></p>
<div class="figs" id="f"></div></li>
</ol>{GR}''')

# ---------------- Probetest 4 B ----------------
t4b = head(4, 'B') + fill(r'''<ol class="tasks">
<li><p>Ein Wasserturm versorgt ein Dorf mit Trinkwasser. Ein Drucksensor am Boden des Turms misst den Wasserstand. Sinkt dieser unter 6 m, schaltet die Pumpensteuerung die Pumpe im Tal ein; steigt er über 8 m, schaltet sie die Pumpe wieder aus. Der Wasserverbrauch der Haushalte schwankt stark über den Tag. <span class="pts">(3 P)</span></p>
<p>Erstelle ein <b>vollständiges</b> Blockschaltbild der Situation. Achte auf</p>{RKB}</li>
<li><p>In eine Petrischale mit begrenzter Nährlösung werden einige Bakterien gesetzt. Jedes Bakterium teilt sich, solange genügend Nährstoffe vorhanden sind. Erkläre an diesem Beispiel den Begriff <i>Rückkopplung</i>. Welche Rückkopplungsarten treten auf, und wann überwiegt welche? Es muss klar werden, welche Größe wie rückgekoppelt ist. <span class="pts">(2 P)</span></p></li>
<li><p>Zwei Wasserbehälter sind übereinander angeordnet; der obere läuft in den unteren ab. Der obere Behälter lässt sich als PT<sub>1</sub>-Glied mit \(K_{\mathrm P,1} = 2\), \(T_1 = 1\,\mathrm s\), der untere als PT<sub>1</sub>-Glied mit \(K_{\mathrm P,2} = 0{,}5\), \(T_2 = 4\,\mathrm s\) beschreiben. Welches Grundglied beschreibt die Reihenschaltung? Berechne \(K_\mathrm P\), \(T\) und \(d\). <span class="pts">(1 P)</span></p></li>
<li><p>Von einem Grundglied wurde folgendes Ein- und Ausgangssignal aufgenommen (\(x_\mathrm e\) punktiert, \(x_\mathrm a\) durchgezogen): <span class="pts">(2 P)</span></p>
<div class="fig" id="f"></div>
<ul class="dots"><li class="d1">Gib an, um welches Grundglied es sich handelt, und bestimme \(K_\mathrm P\).</li>
<li class="d1">Zeichne zum selben Eingangssignal das Ausgangssignal eines Grundglieds desselben Typs mit gleichem \(K_\mathrm P\) und \(T\), aber \(d = 1\) ein.</li>
<li class="d2">Nenne ein physikalisches System mit diesem Verhalten und gib an, welche physikalische Größe man vergrößern müsste, damit es nicht mehr überschwingt.</li></ul></li>
</ol>{GR}''')

(T / 'Probetest_3A.html').write_text(page('AMEC Probetest 3A', t3a, JS2 + "fig3A('f', false);"))
(T / 'Probetest_3B.html').write_text(page('AMEC Probetest 3B', t3b, JS2 + "fig3B('f', false);"))
(T / 'Probetest_4A.html').write_text(page('AMEC Probetest 4A', t4a, JS2 + "fig4A('f', false);"))
(T / 'Probetest_4B.html').write_text(page('AMEC Probetest 4B', t4b, JS2 + "fig4B('f', false);"))

# ---------------- Lösungen ----------------
def V(s): return '<div class="bew" style="border-color:#1f5fd1;color:#000;font-size:10.2pt">' + s + '</div>'
sol = r'''<h1>AMEC-Probetests 3 und 4 – Lösungen</h1>
<p>Farbige Kurven = einzuzeichnende Lösung. Blau umrandete Kästen = Vorgehen; Bewertungsvorschläge sind nur eine Orientierung.</p>

<h2>Probetest 3 – Gruppe A</h2>
<div class="sol keep"><h3>1. Drohne (3 P)</h3>''' + V(RK) + r'''<div class="rkw" id="rk3a"></div>
<p><b>Regelung:</b> Die Flughöhe (Regelgröße \(x\)) wird vom Ultraschallsensor laufend gemessen, in der Flugsteuerung mit dem Sollwert 10 m verglichen (\(e = w - x\)), und die Rotordrehzahl wird so verändert, dass die Abweichung kleiner wird. Die Flughöhe wirkt über Sensor → Flugsteuerung → Rotoren auf sich selbst zurück (geschlossener Wirkungsablauf, negative Rückkopplung). Deshalb werden auch Windböen und eine schwerere Kamera ausgeglichen, ohne dass die Steuerung sie kennen muss.</p>''' + BEW + r'''</div>
<div class="sol"><h3>2. Pupillenreflex (2 P)</h3>''' + V(RS) + r'''
<p>Fällt mehr Licht ins Auge, misst die Netzhaut eine größere <b>Lichtmenge</b> → das Gehirn lässt die Pupille enger werden → es fällt weniger Licht auf die Netzhaut. Die Lichtmenge auf der Netzhaut wirkt also <b>abschwächend auf sich selbst</b> zurück: <b>negative Rückkopplung</b> (sogar eine Regelung: Regelgröße = Lichtmenge auf der Netzhaut, Stellglied = Irismuskel, Störgröße = Umgebungshelligkeit).</p>
<p>Andere Art: <b>positive Rückkopplung</b>, z. B. Mikrofon-Pfeifen, Zinseszins, Lawine, Börsenpanik.</p></div>
<div class="sol"><h3>3. Behälter mit Abfluss (1 P)</h3>''' + V(r"<b>Vorgehen:</b> Speicher + Abfluss (Verlust ∝ Füllstand) → PT1. Einheiten in SI. \(K_P\) = Endwert ÷ Eingang, Einheit = Ausgang ÷ Eingang. \(T\) = Speichergröße × Widerstand = \(A\cdot K_P\) (der Abflusswiderstand ist hier genau \(K_P\)). Probe: Einheit von \(T\) muss s sein.") + r'''
<p><b>PT<sub>1</sub>-Glied</b> (Speicher mit Verlust). \(x_\mathrm e = 0{,}002\,\frac{\mathrm m^3}{\mathrm s}\), \(x_{\mathrm a,\infty} = 0{,}8\,\mathrm m\):
\(K_\mathrm P = \frac{0{,}8\,\mathrm m}{0{,}002\,\mathrm{m^3/s}} = \mathbf{400\,\frac{s}{m^2}}\) (= Abflusswiderstand \(R\)); \(T = A\cdot R = 0{,}05\,\mathrm{m^2}\cdot 400\,\frac{\mathrm s}{\mathrm m^2} = \mathbf{20\,s}\).</p></div>
<div class="sol keep"><h3>4. DT1-Glied (2 P)</h3>''' + V(r"<b>Vorgehen:</b> Ausgang reagiert nur auf <i>Änderungen</i> des Eingangs (bei konstantem \(x_e\) klingt er auf 0 ab) → D-Anteil; Ausschläge sind „verschmiert“ → DT1. \(T\): Abklingzeit (Tangente am Startwert erreicht 0 nach \(T\)). \(K_D\): Ausschlag nach Sprung \(\Delta x_e\) ist \(\frac{K_D}{T}\Delta x_e\); bei einer Rampe nähert sich \(x_a\) dem Wert \(K_D\cdot\) Steigung.") + r'''
<p><b>DT<sub>1</sub>-Glied</b>: Sprung +1 bei 1 s → Ausschlag 2 = \(\frac{K_\mathrm D}{T}\cdot 1\); Abklingen mit \(T = 1\,\mathrm s\) → \(K_\mathrm D = 2\,\mathrm s\). Kontrolle mit der Rampe (Steigung 0,5): \(x_\mathrm a \to K_\mathrm D\cdot 0{,}5 = 1\) ✓, Sprung −1 bei 12 s → Ausschlag −2 ✓.</p>
<div class="blkc" id="b3a"></div>
<div class="fig" id="s3a"></div>
<p>Rot: ideales D-Glied mit \(K_\mathrm D = 2\,\mathrm s\): bei Sprüngen unendlich hohe, unendlich schmale Nadeln (Pfeile), während der Rampe genau \(K_\mathrm D\cdot 0{,}5 = 1\), sonst 0.</p>
<p><b>Sprungantwort</b> (Einheitssprung): \(h(t) = \frac{K_\mathrm D}{T}e^{-t/T} = 2\,e^{-t/1\,\mathrm s}\): springt auf 2 und klingt ab (nach 1 s auf ≈ 0,74). Die <b>Fläche</b> unter der Kurve ist \(K_\mathrm D = 2\,\mathrm s\) – genau so groß wie die „Fläche“ der Nadel des idealen D-Glieds.</p>
<div class="figs" id="s3a2"></div></div>

<h2 class="pb">Probetest 3 – Gruppe B</h2>
<div class="sol keep"><h3>1. Dämmerungsschalter (3 P)</h3>''' + V(RK + r" Hier wird nur eine <i>Störgröße</i> (Tageslicht) gemessen, nicht die Ausgangsgröße → Steuerung.") + r'''<div class="rkw" id="rk3b"></div>
<p><b>Keine Regelung, sondern eine Steuerung:</b> Gemessen wird die Helligkeit des <i>Tageslichts</i> – eine Störgröße –, nicht die Helligkeit auf der Straße (Ausgangsgröße). Weil der Sensor abgeschirmt ist, hat das Lampenlicht keinen Einfluss auf ihn: Es gibt keinen geschlossenen Wirkungsablauf. Ist eine Lampe kaputt oder dichter Nebel, wird die Straße zu dunkel, ohne dass der Dämmerungsschalter darauf reagiert. (Man spricht von einer störgrößenabhängigen Steuerung.)</p>
<div class="bew">Bewertungsvorschlag: 1 P Steuerkette mit korrekten Symbolen · 1 P alle Größen benannt · 1 P Begründung (Sensor misst Störgröße, keine Rückführung).</div></div>
<div class="sol"><h3>2. PT<sub>1</sub>-Rechnung (1 P)</h3>''' + V(r"<b>Vorgehen:</b> Sprungantwort \(x_a = K_P\hat x_e(1-e^{-t/T})\). Endwert \(K_P\hat x_e\); Anfangssteigung \(\frac{K_P\hat x_e}{T}\); nach \(T\): 63 %; 95 % nach \(3T\) (genau: \(-T\ln 0{,}05 \approx 3{,}0\,T\)).") + r'''
<p>Endwert \(2{,}5\cdot 3 = 7{,}5\). Anfangssteigung \(\frac{7{,}5}{4\,\mathrm s} = \mathbf{1{,}875\,\frac1{s}}\). \(x_\mathrm a(4\,\mathrm s) = 7{,}5\,(1 - e^{-1}) \approx \mathbf{4{,}74}\) (63 %). 95 %: \(t = -4\,\mathrm s\cdot\ln 0{,}05 \approx \mathbf{12\,s}\) (≈ \(3T\)).</p></div>
<div class="sol"><h3>3. Rückkopplung (2 P)</h3>''' + V(RS) + r'''
<p><b>Beispiel negative Rückkopplung:</b> Steigt in einer Badewanne mit Überlauf der Wasserstand, fließt über den Überlauf immer mehr ab – der Wasserstand bremst sein eigenes Ansteigen. Oder: Thermostat, Schwitzen, Schwimmerventil.</p>
<p><b>Schneeschmelze: Ja, positive Rückkopplung.</b> Mehr Schmelzen → mehr dunkler Fels → mehr absorbiertes Sonnenlicht → wärmer → noch mehr Schmelzen. Die <b>geschmolzene Schneemenge</b> (bzw. die freie Felsfläche) wirkt <b>verstärkend auf sich selbst</b> zurück (Eis-Albedo-Effekt). Begrenzt wird das, wenn kein Schnee mehr da ist.</p></div>
<div class="sol keep"><h3>4. PT<sub>1</sub>/PT<sub>2</sub> skizzieren (2 P)</h3>''' + V(r"<b>Vorgehen:</b> In jedem Abschnitt läuft ein PT1 als e-Bogen auf den Zielwert \(K_P\cdot x_e\) zu, Startsteigung \(\frac{K_P\,\Delta x_e}{T}\) (Tangente erreicht den neuen Zielwert nach \(T\)). Doppeltes \(K_P\) <i>und</i> \(T\): Endwerte doppelt, Anfangssteigung \(\frac{2K_P}{2T}\) gleich! PT2: startet waagrecht (Steigung 0), S-Form, bei \(d&lt;1\) Überschwingen.") + r'''
<div class="fig" id="s3b"></div>
<p>Blau: PT<sub>1</sub> mit z. B. \(K_\mathrm P = 1\), \(T = 1\,\mathrm s\). Rot: \(K_\mathrm P = 2\), \(T = 2\,\mathrm s\) – doppelte Endwerte, aber <b>dieselbe Anfangssteigung</b> (orange Tangenten), weil \(\frac{K_\mathrm P}{T}\) gleich bleibt. Grün strichliert: PT<sub>2</sub> (\(K_\mathrm P = 1\), \(T = 0{,}5\,\mathrm s\), \(d = 0{,}3\)): startet nach jedem Sprung <b>waagrecht</b> (kein Knick), überschwingt und schwingt ein. (Ein PT<sub>2</sub> im Kriechfall wäre auch richtig: S-Form ohne Knick.)</p></div>

<h2 class="pb">Probetest 4 – Gruppe A</h2>
<div class="sol keep"><h3>1. Radfahrerin (3 P)</h3>''' + V(RK + r" Auch ein Mensch kann Regler sein: Augen = Messglied, Gehirn = Regler, Muskeln = Stellglied.") + r'''<div class="rkw" id="rk4a"></div>
<p><b>Regelung</b> (mit dem Menschen als Regler): Die Geschwindigkeit wird über Fahrradcomputer und Augen fortlaufend gemessen, im Gehirn mit den gewünschten 15 km/h verglichen und die Tretkraft angepasst. Die Geschwindigkeit wirkt also auf sich selbst zurück (geschlossener Wirkungsablauf, negative Rückkopplung); eine steilere Stelle (Störung) senkt \(x\), die Radfahrerin tritt fester.</p>''' + BEW + r'''</div>
<div class="sol keep"><h3>2. Schleifscheibe (1 P)</h3>''' + V(r"<b>Vorgehen:</b> \(M = J\dot\omega\) → \(\omega = \frac1J\int M\,dt\) → I-Glied, \(K_I = \frac1J\). Mit Reibung: \(J\dot\omega = M - b\omega\) → auf Normalform \(\frac Jb\dot\omega + \omega = \frac1b M\) bringen → PT1 mit \(T = \frac Jb\) (Speicher × Widerstand) und \(K_P = \frac1b\).") + r'''
<p>\(\omega = \frac1J\int M\,\mathrm dt\): <b>I-Glied</b>, \(K_\mathrm I = \frac1J = \frac{1}{0{,}02\,\mathrm{kg\,m^2}} = \mathbf{50\,\frac{1}{kg\,m^2}}\) (= \(\frac{1/\mathrm s}{\mathrm{N\,m}\cdot\mathrm s}\)).</p>
<p>Mit Reibung: \(J\dot\omega + b\,\omega = M \Rightarrow \frac Jb\dot\omega + \omega = \frac1b M\): <b>PT<sub>1</sub>-Glied</b> mit \(T = \frac{J}{b} = \frac{0{,}02}{0{,}01} = \mathbf{2\,s}\), \(K_\mathrm P = \frac1b = \mathbf{100\,\frac{1}{N\,m\,s}}\).</p>
<div class="blkc" id="b4a"></div></div>
<div class="sol keep"><h3>3. I-Glied (2 P)</h3>''' + V(r"<b>Vorgehen:</b> DGL integrieren: bei konstantem \(x_e = \hat x_e\) ist die Steigung konstant → Gerade \(x_a = K_I\hat x_e t\). Steigungsdreieck mit 1 s Breite: Höhe \(K_I\hat x_e\). Rückführung: Eingang des I-Glieds ist \(x_e - K_L x_a\), Gleichung auf Normalform bringen.") + r'''
<p>Bei einem Sprung der Höhe \(\hat x_\mathrm e\) gilt \(\frac{\mathrm dx_\mathrm a}{\mathrm dt} = K_\mathrm I\hat x_\mathrm e = \text{konst.}\), also \(x_\mathrm a(t) = K_\mathrm I\hat x_\mathrm e\cdot t\) (Rampe). Nach \(\Delta t = 1\,\mathrm s\) ist \(x_\mathrm a\) um \(K_\mathrm I\hat x_\mathrm e\) gestiegen: Die <b>Steigung</b> (Steigungsdreieck mit 1 s Breite) ist \(K_\mathrm I\hat x_\mathrm e\); beim Einheitssprung direkt \(K_\mathrm I\). Gleichwertig: Nach \(T_\mathrm I = \frac1{K_\mathrm I}\) erreicht \(x_\mathrm a\) die Höhe \(\hat x_\mathrm e\).</p>
<div class="figs" id="s4ai"></div>
<p><b>Mit Rückführung:</b> \(\dot x_\mathrm a = K_\mathrm I\,(x_\mathrm e - K_\mathrm L x_\mathrm a)\Rightarrow \frac{1}{K_\mathrm I K_\mathrm L}\dot x_\mathrm a + x_\mathrm a = \frac{1}{K_\mathrm L}x_\mathrm e\): <b>PT<sub>1</sub>-Glied</b> mit \(T = \frac{1}{K_\mathrm I K_\mathrm L} = \frac{1}{2\cdot 0{,}5}\,\mathrm s = \mathbf{1\,s}\), \(K_\mathrm P = \frac1{K_\mathrm L} = \mathbf 2\).</p></div>
<div class="sol keep"><h3>4. Büro mit Zwei-Punkt-Regelung (2 P)</h3>''' + V(r"<b>Vorgehen:</b> Strecke = Raum: Wärmespeicher mit Wärmeaustausch → PT1. Zwei Asymptoten festlegen: Klima aus → Raum strebt zur Temperatur, die Außenwärme/Sonne erzeugen würden; Klima dauerhaft ein → tiefe Temperatur. \(w\) und \(\Delta\) wählen. Start z. B. bei warmem Büro, Klima ein → Bogen nach unten bis \(w-\Delta\), aus → Bogen nach oben bis \(w+\Delta\) usw. Stellgröße in anderer Farbe als Rechteck (Kühlleistung ein/aus).") + r'''
<div class="figs" id="s4a"></div>
<p><b>Strecke: PT<sub>1</sub>-Glied</b> (Raumluft und Wände speichern Wärme, Wärmeaustausch mit außen ∝ Temperaturdifferenz), z. B. \(T \approx 25\,\mathrm{min}\). Gewählt: \(w = 22\,{}^\circ\mathrm C\), \(\Delta = 1\,{}^\circ\mathrm C\), Start 28 °C. Klima ein → Abkühlbogen Richtung 14 °C bis 21 °C, Klima aus → Erwärmungsbogen Richtung 30 °C bis 23 °C. Die <b>Stellgröße</b> (Kühlleistung) springt zwischen „ein“ (100 %) und „aus“ (0). Achtung: Anders als beim Heizen wird hier <i>unter</i> \(w - \Delta\) ausgeschaltet und <i>über</i> \(w + \Delta\) eingeschaltet.</p></div>

<h2 class="pb">Probetest 4 – Gruppe B</h2>
<div class="sol keep"><h3>1. Wasserturm (3 P)</h3>''' + V(RK) + r'''<div class="rkw" id="rk4b"></div>
<p><b>Regelung</b> (Zwei-Punkt-Regelung mit Hysterese 6 m … 8 m): Der Wasserstand wird vom Drucksensor fortlaufend gemessen, die Pumpensteuerung vergleicht ihn mit den Schaltschwellen und schaltet die Pumpe. Der Wasserstand wirkt über Sensor → Steuerung → Pumpe auf sich selbst zurück (geschlossener Wirkungsablauf); egal wie viel die Haushalte verbrauchen (Störgröße), der Pegel bleibt zwischen 6 und 8 m. (Der Name „Pumpen<i>steuerung</i>“ ändert daran nichts – entscheidend ist die Rückführung.)</p>''' + BEW + r'''</div>
<div class="sol"><h3>2. Bakterienkultur (2 P)</h3>''' + V(RS + r" Hier treten beide Arten an derselben Größe auf – entscheidend ist, welche gerade stärker wirkt.") + r'''
<p><b>Positive Rückkopplung</b> zu Beginn: Mehr Bakterien → mehr Teilungen → noch mehr Bakterien. Die <b>Bakterienzahl</b> verstärkt ihr eigenes Wachstum (exponentielles Wachstum).</p>
<p><b>Negative Rückkopplung</b> später: Mehr Bakterien → mehr Nährstoffverbrauch → weniger Nährstoffe → weniger Teilungen. Die Bakterienzahl bremst ihr eigenes Wachstum.</p>
<p>Anfangs (viele Nährstoffe) überwiegt die positive, bei knapper Nährlösung die negative Rückkopplung → S-förmiges (logistisches) Wachstum, die Zahl nähert sich einem Grenzwert.</p></div>
<div class="sol"><h3>3. Zwei Behälter in Reihe (1 P)</h3>''' + V(r"<b>Vorgehen:</b> Reihenschaltung zweier PT1 → PT2 im Kriechfall (bzw. Grenzfall bei \(T_1 = T_2\)). \(K_P = K_{P,1}K_{P,2}\), \(T^2 = T_1T_2\), \(2dT = T_1 + T_2\). Probe: \(d\ge 1\).") + r'''
<p><b>PT<sub>2</sub>-Glied</b> (Kriechfall): \(K_\mathrm P = 2\cdot 0{,}5 = \mathbf 1\), \(T = \sqrt{1\cdot 4}\,\mathrm s = \mathbf{2\,s}\), \(d = \frac{T_1 + T_2}{2T} = \frac{5}{4} = \mathbf{1{,}25}\) (\(d &gt; 1\) ✓ – zwei PT<sub>1</sub>-Glieder können nie schwingen).</p></div>
<div class="sol keep"><h3>4. PT<sub>2</sub> im Schwingfall (2 P)</h3>''' + V(r"<b>Vorgehen:</b> Waagrechter Start, Überschwingen, gedämpftes Schwingen um den neuen Wert → PT2 mit \(d&lt;1\). \(K_P\) = Endwert ÷ Eingangswert (an jeder Stufe prüfen). \(d = 1\): gleicher Endwert, kein Überschwingen, ähnlich schnell am Ziel. Physik: Schwingen braucht zwei verschiedene Speicher (Masse + Feder); Dämpfung \(d = \frac{b}{2\sqrt{mc}}\).") + r'''
<div class="fig" id="s4b"></div>
<p><b>PT<sub>2</sub>-Glied im Schwingfall</b> (\(0 &lt; d &lt; 1\)): Endwert 3 bei \(x_\mathrm e = 2\), 1,5 bei \(x_\mathrm e = 1\) → \(K_\mathrm P = \mathbf{1{,}5}\). (Tatsächlich: \(T = 0{,}6\,\mathrm s\), \(d = 0{,}25\).) Rot: \(d = 1\) (aperiodischer Grenzfall) – gleiche Endwerte, waagrechter Start, aber kein Überschwingen.</p>
<p><b>Physikalisches System:</b> z. B. Feder-Masse-Dämpfer (Autofederung, Waage), RLC-Schwingkreis. Damit es nicht mehr überschwingt, muss die <b>Dämpfung</b> größer werden – z. B. den Dämpferbeiwert \(b\) (Stoßdämpfer härter) bzw. beim RLC-Glied den Widerstand \(R\) vergrößern, sodass \(d = \frac{b}{2\sqrt{mc}} \ge 1\).</p></div>
'''
sol_js = JS2 + r'''
$('#rk3a').innerHTML = regelkreisSVG({ w: 'Sollhöhe 10 m', x: 'Flughöhe', y: 'Drehzahlvorgabe (Motorspannung)', z: 'Windböen, Masse der Kamera', regler: 'Flugsteuerung', stellglied: 'Motoren + Rotoren', strecke: 'Drohne (Flughöhe)', mess: 'Ultraschallsensor (Abstand zum Boden)' });
$('#rk3b').innerHTML = regelkreisSVG({ y: 'Schaltsignal ein/aus (aus Tageslicht vom Lichtsensor)', x: 'Helligkeit auf der Straße', z: 'Tageslicht, Nebel, Bewölkung', stellglied: 'Relais + Lampen', strecke: 'Straße' }, { steuerung: true });
$('#rk4a').innerHTML = regelkreisSVG({ w: '15 km/h (Wunsch)', x: 'Geschwindigkeit', y: 'Nervensignale an Muskeln', z: 'Steigung, Gegenwind, Straßenbelag', regler: 'Gehirn', stellglied: 'Beinmuskeln, Pedale, Kette', strecke: 'Fahrrad mit Fahrerin', mess: 'Fahrradcomputer + Augen' });
$('#rk4b').innerHTML = regelkreisSVG({ w: 'Schaltschwellen 6 m / 8 m', x: 'Wasserstand im Turm', y: 'Pumpe ein / aus', z: 'Wasserverbrauch der Haushalte', regler: 'Pumpensteuerung', stellglied: 'Pumpe', strecke: 'Wasserturm-Behälter', mess: 'Drucksensor am Boden' });
$('#b3a').innerHTML = blockSVG('DT1', 'K_D = 2 s,  T = 1 s', { w: 260 });
$('#b4a').innerHTML = blockSVG('I', 'K_I = 50 1/(kg m²)', { inL: 'M', outL: 'ω', w: 250 }) + '&nbsp;&nbsp;&nbsp;' + blockSVG('PT1', 'K_P = 100 1/(N m s),  T = 2 s', { inL: 'M', outL: 'ω', w: 300 });
fig3A('s3a', true);
(function () { const P = mk('s3a2', { xmin: -0.5, xmax: 6, ymin: 0, ymax: 2.5, xstep: 1, ystep: 0.5, ylabel: 'h', h: 220 });
  P.area(t => t < 0 ? 0 : 2 * Math.exp(-t), 0, 6, { color: 'var(--c1)', opacity: 0.15 });
  P.line(0, 2, 1, 0, { color: 'var(--c5)', width: 1.3 }); P.fn(t => t < 0 ? 0 : 2 * Math.exp(-t), { color: 'var(--c1)', width: 2.4 });
  P.text(1.6, 0.5, 'Fläche = K_D = 2 s', { dx: 4, color: 'var(--c1)', size: 12 }); })();
fig3B('s3b', true); fig4AI('s4ai'); fig4A('s4a', true); fig4B('s4b', true);
'''
(T / 'Probetests_3_4_Loesungen.html').write_text(page('AMEC Probetests 3+4 Lösungen', sol, sol_js))
print('ok2')
