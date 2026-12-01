/* ===== loesungen.js – Diagramme der Musterlösungen ===== */
const $ = s => document.querySelector(s);
const mk = (id, o) => new Plot($('#' + id), o);
const C = { b: 'var(--c1)', r: 'var(--c2)', g: 'var(--c3)', v: 'var(--c4)', o: 'var(--c5)', t: 'var(--c6)', p: 'var(--c7)', m: 'var(--muted)', k: 'var(--ink)' };

/* Inhaltsverzeichnis */
(function () {
  const toc = $('#toc'); let bonus = false;
  document.querySelectorAll('article').forEach(a => {
    const isB = a.querySelector('.tag') && a.querySelector('.tag').textContent.startsWith('Bonus');
    if (isB && !bonus) { toc.insertAdjacentHTML('beforeend', '<div class="sep">Bonus: weitere leere Aufgaben</div>'); bonus = true; }
    if (a.id.startsWith('t') && !window._tsep) { toc.insertAdjacentHTML('beforeend', '<div class="sep">Tests vom 12.12.2025</div>'); window._tsep = true; }
    const t = a.querySelector('h2').childNodes[0].textContent.trim();
    toc.insertAdjacentHTML('beforeend', `<a href="#${a.id}">${t}</a>`);
  });
})();

/* 26 a */
(function () {
  const P = mk('p26a', { xmin: -2, xmax: 40, ymin: -10, ymax: 22, h: 300, xlabel: 'Zeit in min', ylabel: 'T in °C', xstep: 5, ystep: 5 });
  P.hline(20, { color: C.r, width: 1.4, dash: '6 4' }); P.text(39, 20, 'b = 20 (Asymptote)', { anchor: 'end', dy: -6, color: C.r, size: 12 });
  P.line(0, 15, 10, 20, { color: C.o, width: 1.6 }); P.vline(10, { color: C.o, width: 1, dash: '3 3', from: 0, to: 20 });
  P.dot(10, 20 - 5 * Math.exp(-1), { color: C.g }); P.text(10, 20 - 5 * Math.exp(-1), '63 %', { dx: 6, dy: 14, color: C.g, size: 12 });
  P.fn(t => t < 0 ? NaN : 20 - 5 * Math.exp(-t / 10), { color: C.b, width: 2.8 });
  P.dot(0, 15, { color: C.b }); P.text(0, 15, 'T(0) = 15', { dx: 6, dy: 16, color: C.b, size: 12 });
})();
/* 26 b */
(function () {
  const P = mk('p26b', { xmin: 0, xmax: 10.6, ymin: -4.5, ymax: 10, h: 380, xlabel: 'x', ylabel: 'K(x), E(x), G(x)', xstep: 1, ystep: 1 });
  P.fn(x => 0.5 * x + 4, { color: C.k, width: 2.2, to: 10 }); P.text(10, 9, 'K', { dx: 6, dy: 4, italic: true });
  P.fn(x => 3 * x - 0.25 * x * x, { color: C.k, width: 2.2, to: 10 }); P.text(9.6, 5.8, 'E', { dx: 6, italic: true });
  P.fn(x => -0.25 * x * x + 2.5 * x - 4, { color: C.r, width: 3, to: 10 }); P.text(5, 2.25, 'G = E − K', { anchor: 'middle', dy: -8, color: C.r, bold: true });
  [2, 8].forEach(x => P.dot(x, 0, { color: C.r })); P.dot(5, 2.25, { color: C.r });
  P.vline(10, { color: C.m, width: 1, dash: '3 3' }); P.text(10, 0, 'x_1', { dx: 4, dy: 14, size: 12 });
})();
/* 27 */
$('#b27').innerHTML = `<figure>${blockSVG('P', 'K_P = 0,1 V·s', { inL: 'n in 1/s', outL: 'U in V', w: 280 })}</figure>`;
/* 28 */
(function () {
  const P = mk('p28', { xmin: -0.5, xmax: 5, ymin: 0, ymax: 1.2, h: 290, ylabel: 'x_a', ystep: 0.2, xstep: 0.5 });
  P.line(0, 0, 1, 1, { color: C.o, width: 1.6, dash: '5 4' }); P.text(0.62, 0.62, 'gemeinsame Anfangstangente', { dx: -10, dy: -6, anchor: 'end', color: C.o, size: 12 });
  P.hline(1, { color: C.b, width: 1, dash: '6 4' }); P.hline(0.4, { color: C.r, width: 1, dash: '6 4' });
  P.fn(t => t < 0 ? 0 : 1 - Math.exp(-t), { color: C.b, width: 2.8 }); P.fn(t => t < 0 ? 0 : 0.4 * (1 - Math.exp(-t / 0.4)), { color: C.r, width: 2.8 });
  P.legend([{ label: 'K_{P,1} = 1, T_1 = 1 s', color: C.b }, { label: 'K_{P,2} = 0,4, T_2 = 0,4 s', color: C.r }], { y: 120 });
})();
/* 29 */
(function () {
  const P = mk('p29', { xmin: -2.5, xmax: 7, ymin: 0, ymax: 5, h: 300, ylabel: 'x_a', xstep: 1, ystep: 1 });
  P.step([[0, 2]], { before: 1.5, color: C.m, width: 1.8, dash: '6 4' }); P.text(6.8, 2, 'x_e', { anchor: 'end', dy: -6, color: C.m });
  P.hline(4, { color: C.r, width: 1.4, dash: '6 4', from: 0 }); P.text(6.8, 4, 'K_P · 2 = 4', { anchor: 'end', dy: -6, color: C.r, size: 12 });
  P.line(0, 3, 1, 4, { color: C.o, width: 1.6 }); P.vline(1, { color: C.o, width: 1, dash: '3 3', from: 0, to: 4 }); P.text(1, 0, 'T = 1 s', { dx: 4, dy: -6, color: C.o, size: 12 });
  const y1 = 4 - Math.exp(-1); P.dot(1, y1, { color: C.g }); P.text(1, y1, '≈ 3,63 (63 %)', { dx: 8, dy: 14, color: C.g, size: 12 });
  P.fn(t => t < 0 ? 3 : 4 - Math.exp(-t), { color: C.b, width: 2.8 }); P.text(-2.3, 3, 'K_P · 1,5 = 3', { dy: -6, color: C.b, size: 12 });
})();
/* 30 */
(function () {
  const segs = [[5, 2], [10, 0], [15, -1], [20, 0], [30, 1], [35, 0]];
  const A = mk('p30a', { xmin: -2, xmax: 47, ymin: -1.5, ymax: 2.5, h: 170, ylabel: 'x_e', xstep: 5, ystep: 1 }); A.step(segs, { color: C.k, width: 2.6 });
  const B = mk('p30b', { xmin: -2, xmax: 47, ymin: -1.5, ymax: 2.5, h: 170, ylabel: 'x_a', xstep: 5, ystep: 1 });
  B.step(segs, { color: C.m, width: 1.2, dash: '4 4' }); B.step(segs.map(([t, v]) => [t + 10, v]), { color: C.b, width: 2.8 });
  B.arrow(5, 2.25, 15, 2.25, { color: C.r, head: 6 }); B.text(10, 2.25, '+10 s', { anchor: 'middle', dy: -5, color: C.r, size: 12 });
})();
/* 31 */
(function () {
  const segs = [[1, 2], [4, -1], [6, 0], [7, 1], [9, -0.5], [10, 0]], xe = segFn(segs, 0);
  const P = mk('p31', { xmin: -0.5, xmax: 12, ymin: -1.5, ymax: 3, h: 380, ylabel: 'x_e, x_a', xstep: 1, ystep: 0.5 });
  const L = [['P', { K: 0.5 }, C.r, 'P: K<sub>P</sub> = 0,5'], ['I', { K: 1 / 3, x0: 0 }, C.g, 'I: K<sub>I</sub> = 1/3 1/s'], ['Tt', { Tt: 0.5 }, C.o, 'Tt: T<sub>t</sub> = 0,5 s'], ['PT1', { K: 0.5, T: 0.5 }, C.b, 'PT1: K<sub>P</sub> = 0,5, T = 0,5 s'], ['PT2', { K: 1, T: 0.5, d: 2 }, C.v, 'PT2: K<sub>P</sub> = 1, T = 0,5 s, d = 2'], ['PT2', { K: 1, T: 0.5, d: 0.3 }, C.p, 'PT2: K<sub>P</sub> = 1, T = 0,5 s, d = 0,3']];
  P.step(segs, { color: C.k, width: 3.2 });
  L.forEach(([ty, p, col]) => P.path(simElement(ty, p, xe, -0.5, 12, 4000), { color: col, width: 2.2 }));
  $('#l31').innerHTML = '<span style="margin-right:14px"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--ink);vertical-align:-1px"></span> x<sub>e</sub></span>' + L.map(l => `<span style="margin-right:14px;white-space:nowrap"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${l[2]};vertical-align:-1px"></span> ${l[3]}</span>`).join('');
})();
/* 33 */
(function () {
  const P = mk('p33', { xmin: -1, xmax: 4.5, ymin: -1.2, ymax: 4, h: 280, ylabel: 'x_a', xstep: 1, ystep: 1 });
  P.step([[0, -1]], { color: C.m, width: 1.6, dash: '6 4' }); P.text(4.3, -1, 'x_e = −1', { anchor: 'end', dy: -6, color: C.m, size: 12 });
  P.fn(t => t < 0 ? 2 : 2 - 0.5 * t, { color: C.b, width: 2.8 });
  P.line(1, 1.5, 2, 1.5, { color: C.r, width: 1.4, dash: '3 3' }); P.line(2, 1.5, 2, 1, { color: C.r, width: 1.4, dash: '3 3' }); P.text(2, 1.25, 'Steigung −0,5', { dx: 6, color: C.r, size: 12 });
  P.dot(0, 2, { color: C.b }); P.text(0, 2, 'x_a(0) = 2', { dx: 6, dy: -8, color: C.b, size: 12 });
})();
/* 36 */
$('#b36').innerHTML = `<figure>${blockSVG('P', 'K_P = 1/J', { inL: 'M', outL: 'α', w: 230 })}<figcaption>Drehmoment → Winkelbeschleunigung</figcaption></figure>
  <figure>${blockSVG('I', 'K_I = 1/(2πJ)', { inL: 'M', outL: 'n', w: 230 })}<figcaption>Drehmoment → Drehzahl</figcaption></figure>`;
$('#b36b').innerHTML = `<figure>${blockSVG('P', 'K_P ≈ 2,33 1/kg', { inL: 'F', outL: 'a', w: 230 })}<figcaption>Fußball: Kraft → Beschleunigung</figcaption></figure>
  <figure>${blockSVG('I', 'K_I ≈ 45,5 1/(kg m²)', { inL: 'M', outL: 'n', w: 260 })}<figcaption>Fußball: Drehmoment → Drehzahl</figcaption></figure>`;
/* 37 */
(function () {
  const A = mk('p37a', { xmin: -0.5, xmax: 6, ymin: 0, ymax: 2, h: 250, ylabel: 'h', xstep: 1, ystep: 0.5 });
  A.fn(t => t < 0 ? 0 : 1 - Math.exp(-t), { color: C.b, dash: '6 4', width: 2 }); A.step([[0, 0.5]], { color: C.r, dash: '6 4', width: 2 });
  A.fn(t => t < 0 ? 0 : 1.5 - Math.exp(-t), { color: C.v, width: 3 });
  A.legend([{ label: 'PT1 (K_P = 1, T = 1 s)', color: C.b, dash: '6 4' }, { label: 'P (K_P = 0,5)', color: C.r, dash: '6 4' }, { label: 'Summe', color: C.v }], { y: 150 });
  const u = pt2unit(0.4, 0.15);
  const B = mk('p37b', { xmin: -0.5, xmax: 6, ymin: 0, ymax: 3, h: 250, ylabel: 'h', xstep: 1, ystep: 0.5 });
  B.fn(u.h, { color: C.b, dash: '6 4', width: 2, n: 900 }); B.fn(t => t < 0 ? 0 : 0.3 * t, { color: C.r, dash: '6 4', width: 2 });
  B.fn(t => u.h(t) + (t < 0 ? 0 : 0.3 * t), { color: C.v, width: 3, n: 900 });
  B.legend([{ label: 'PT2 (d = 0,15)', color: C.b, dash: '6 4' }, { label: 'I (K_I = 0,3 1/s)', color: C.r, dash: '6 4' }, { label: 'Summe', color: C.v }], { y: 24 });
})();
/* 39 */
$('#b39').innerHTML = `<figure>${blockSVG('PT1', 'K_P = 1, T_1 = m_1/z', { inL: 'T_0', outL: 'T_1', w: 230 })}</figure><figure>${blockSVG('PT1', 'K_P = 1, T_2 = m_2/z', { inL: 'T_1', outL: 'T_2', w: 230 })}</figure>`;
(function () {
  const P = mk('p39', { xmin: -0.5, xmax: 12, ymin: 0, ymax: 1.2, h: 290, ylabel: 'x_a,1, x_a,2', xstep: 1, ystep: 0.2 });
  P.hline(1, { color: C.m, width: 1, dash: '6 4' });
  const cv = simPT1Chain([1.5, 1.5, 1.5], 1, t => t < 0 ? 0 : 1, 0, 12, 3000);
  [[C.b, 'T_1 (Becken 1)'], [C.r, 'T_2 (Becken 2)'], [C.g, 'T_3 (drittes Becken)']].forEach(([col, l], i) => P.path([[-0.5, 0], [0, 0], ...cv[i]], { color: col, width: i === 2 ? 2 : 2.8, dash: i === 2 ? '6 4' : null }));
  P.legend([{ label: 'Becken 1: PT1', color: C.b }, { label: 'Becken 2: Start mit Steigung 0', color: C.r }, { label: 'Becken 3 (Vermutung)', color: C.g, dash: '6 4' }], { y: 150 });
})();
/* 40/41 */
(function () {
  const P = mk('p40', { xmin: -0.5, xmax: 5, ymin: 0, ymax: 3.2, h: 260, ylabel: 'h', xstep: 1, ystep: 0.5 });
  P.area(t => 2 * Math.exp(-t / 0.5), 0, 5, { fill: C.b, opacity: 0.15 });
  P.arrow(0, 0, 0, 3.1, { color: C.r, width: 2.4 }); P.text(0, 3.0, 'D-Glied: δ-Impuls', { dx: 8, color: C.r, size: 12 });
  P.fn(t => t < 0 ? 0 : 2 * Math.exp(-t / 0.5), { color: C.b, width: 2.8 });
  P.text(0.9, 0.5, 'DT1: K_D/T · e^{−t/T}', { color: C.b, size: 12 }); P.text(2.4, 1.6, 'Fläche = K_D (hier K_D = 1, T = 0,5 s)', { color: C.b, size: 12 });
})();
/* 42 – 45: Zwei-Punkt-Regler */
function zpPlot(id, o, labels) {
  const { pts, ypts } = simZweipunkt(o);
  const P = mk(id, { xmin: 0, xmax: o.tmax, ymin: 0, ymax: o.ks * 1.1, h: 300, ylabel: 'T', xlabel: 't', yticks: false, xticks: false, grid: false });
  P.hline(o.ks, { color: C.m, width: 1.2, dash: '1.5 3' }); P.text(o.tmax, o.ks, 'K_S (Temperatur bei Dauerheizen)', { anchor: 'end', dy: -5, color: C.m, size: 12 });
  (labels || [o.w]).forEach(w => {
    P.hline(w, { color: C.k, width: 1.4 }); P.hline(w + o.dl, { color: C.k, width: 1, dash: '6 4' }); P.hline(w - o.dl, { color: C.k, width: 1, dash: '6 4' });
  });
  const yScale = o.ks * 0.12;
  P.path(ypts.map(([t, y]) => [t, y * yScale + o.ks * 0.02]), { color: C.o, width: 1.8 });
  P.text(o.tmax * 0.995, yScale + o.ks * 0.02, 'Heizleistung (ein/aus)', { anchor: 'end', dy: -5, color: C.o, size: 11.5 });
  P.path(pts, { color: C.r, width: 2.6 });
  return P;
}
(function () {
  const o = { ks: 10, T: 4, w: 6, dl: 1, tmax: 26 }; const P = zpPlot('p42', o);
  P.text(0, 6, 'w', { dx: -14, dy: 4, italic: true }); P.text(0, 7, 'w + Δ', { dx: -40, dy: 4, size: 12 }); P.text(0, 5, 'w − Δ', { dx: -40, dy: 4, size: 12 });
})();
(function () {
  const o = { ks: 10, T: 4, w: 2.4, dl: 0.6, tmax: 30 }; const { pts } = simZweipunkt(o); const o2 = Object.assign({}, o, { w: 8 }); const r2 = simZweipunkt(o2);
  const P = mk('p43', { xmin: 0, xmax: 30, ymin: 0, ymax: 11, h: 320, ylabel: 'T', xlabel: 't', yticks: false, xticks: false, grid: false });
  P.hline(10, { color: C.m, width: 1.2, dash: '1.5 3' }); P.text(30, 10, 'K_S', { anchor: 'end', dy: -5, color: C.m, size: 12 });
  [[2.4, 'w_1'], [8, 'w_2']].forEach(([w, l]) => { P.hline(w, { color: C.k, width: 1.4 }); P.hline(w + 0.6, { color: C.k, width: 1, dash: '6 4' }); P.hline(w - 0.6, { color: C.k, width: 1, dash: '6 4' }); P.text(0, w, l, { dx: -22, dy: 4, size: 13 }); });
  P.path(pts, { color: C.b, width: 2.4 }); P.path(r2.pts, { color: C.r, width: 2.4 });
  P.text(16, 3.6, 'kurz heizen, lange abkühlen', { color: C.b, size: 12 }); P.text(16, 6.4, 'lange heizen, kurz abkühlen', { color: C.r, size: 12 });
})();
(function () {
  const P = mk('p44', { xmin: -3, xmax: 3, ymin: -0.4, ymax: 1.6, h: 240, ylabel: 'y', xlabel: 'e = w − x', grid: false, yticks: false, xticks: false });
  P.path([[-3, 0], [1, 0], [1, 1], [3, 1]], { color: C.o, width: 2.6 }); P.path([[-1, 1], [-1, 0]], { color: C.o, width: 2.6 }); P.line(-1, 1, 1, 1, { color: C.o, width: 2.6 });
  P.arrow(1, 0.3, 1, 0.72, { color: C.o, head: 7 }); P.arrow(-1, 0.72, -1, 0.3, { color: C.o, head: 7 });
  P.arrow(-1, 1.3, 1, 1.3, { both: true, color: C.r, head: 6 }); P.text(0, 1.3, '2Δ (Hysterese)', { anchor: 'middle', dy: -6, color: C.r, size: 12 });
  P.text(1, 0, 'Δ', { anchor: 'middle', dy: 15, size: 12 }); P.text(-1, 0, '−Δ', { anchor: 'middle', dy: 15, size: 12 });
  P.text(2.1, 1, 'zu kalt', { anchor: 'middle', dy: -6, size: 12 }); P.text(-2.1, 0, 'zu warm', { anchor: 'middle', dy: -6, size: 12 });
})();
(function () { zpPlot('p45', { ks: 10, T: 1.2, w: 6, dl: 0.5, tmax: 24, pt2: true, d: 0.9 }); })();
/* 23 / 25 */
(function () {
  const A = mk('p23', { xmin: -0.5, xmax: 8, ymin: 0, ymax: 1.6, h: 240, ylabel: 'h', xstep: 1, ystep: 0.5 });
  A.hline(1, { color: C.m, width: 1, dash: '6 4' }); A.text(7.8, 1, 'K_P', { anchor: 'end', dy: -5, size: 12 });
  [[0.25, C.b, 'd < 1'], [1, C.g, 'd = 1'], [2.5, C.r, 'd > 1']].forEach(([d, col]) => A.fn(pt2unit(0.6, d).h, { color: col, width: 2.4, n: 900 }));
  A.legend([{ label: 'Schwingfall d < 1', color: C.b }, { label: 'Grenzfall d = 1', color: C.g }, { label: 'Kriechfall d > 1', color: C.r }], { y: 150 });
  const B = mk('p25', { xmin: -0.5, xmax: 8, ymin: 0, ymax: 1.6, h: 240, ylabel: 'h', xstep: 1, ystep: 0.5 });
  B.step([[2, 1]], { color: C.b, width: 2.8 }); B.arrow(0, 1.25, 2, 1.25, { both: true, color: C.r, head: 6 }); B.text(1, 1.25, 'T_t', { anchor: 'middle', dy: -5, color: C.r });
})();
/* ===== Tests 2025 ===== */
$('#rkA1').innerHTML = regelkreisSVG({ w: 'Solltemperatur 36,6 °C', x: 'Bluttemperatur im Zwischenhirn', y: 'Nervenimpulse (Anreiz zum Zittern)', z: 'Windgeschwindigkeit, Außentemperatur, Bewegung', regler: 'Zwischenhirn (Hypothalamus)', stellglied: 'Muskeln (Zittern)', strecke: 'Körper (Blut)', mess: 'temperaturempfindliche Nervenzellen im Zwischenhirn' }, { aufschaltung: 'Störgrößenaufschaltung: Thermorezeptoren der Haut' });
$('#rkB1').innerHTML = regelkreisSVG({ w: 'gewünschte Wassertemperatur', x: 'Wassertemperatur', y: 'Kühlleistung', z: 'Sonneneinstrahlung, Lufttemperatur, Pinguine', regler: 'Steuerelektronik', stellglied: 'Kühlgeräte', strecke: 'Becken(wasser)', mess: 'Temperatursensoren' });
$('#bA3').innerHTML = `<figure>${blockSVG('P', 'K_P ≈ 2,33 1/kg', { inL: 'F in N', outL: 'a in m/s²', w: 250 })}<figcaption>Kraft → Beschleunigung</figcaption></figure><figure>${blockSVG('I', 'K_I ≈ 45,5 1/(kg m²)', { inL: 'M in Nm', outL: 'n in 1/s', w: 260 })}<figcaption>Drehmoment → Drehzahl</figcaption></figure>`;
$('#bA4').innerHTML = `<figure>${blockSVG('PT1', 'K_P = 1,5,  T = 0,5 s', { w: 260 })}<figcaption>ursprüngliches Grundglied</figcaption></figure>`;
(function () {
  const segs = [[2, 2], [7, 1], [13, 4]], xe = segFn(segs, 0);
  const P = mk('pA4', { xmin: -0.5, xmax: 21, ymin: 0, ymax: 6.5, h: 320, ylabel: 'x_e, x_a', xstep: 1, ystep: 1 });
  P.step(segs, { color: C.k, width: 1.6, dash: '1.5 3' });
  P.path(simElement('PT1', { K: 1.5, T: 0.5 }, xe, -0.5, 21, 4000), { color: C.k, width: 2.6 });
  P.path(simElement('PT1', { K: 0.75, T: 0.25 }, xe, -0.5, 21, 4000), { color: C.g, width: 2.4 });
  P.line(2, 0, 2.5, 3, { color: C.o, width: 1.4 }); P.vline(2.5, { color: C.o, width: 1, dash: '3 3', from: 0, to: 3 }); P.text(2.5, 3, 'T = 0,5 s', { dx: 4, dy: -6, color: C.o, size: 12 });
  P.legend([{ label: 'x_e (gegeben)', color: C.k, dash: '1.5 3' }, { label: 'x_a: K_P = 1,5, T = 0,5 s', color: C.k }, { label: 'halbe Parameter: K_P = 0,75, T = 0,25 s', color: C.g }], { x: 330, y: 32 });
  const Q = mk('pA4b', { xmin: -0.5, xmax: 3, ymin: 0, ymax: 2, h: 230, ylabel: 'h', xstep: 0.5, ystep: 0.5 });
  Q.hline(1.5, { color: C.r, width: 1, dash: '6 4' }); Q.line(0, 0, 0.5, 1.5, { color: C.o, width: 1.4 }); Q.dot(0.5, 1.5 * (1 - Math.exp(-1)), { color: C.g });
  Q.fn(t => t < 0 ? 0 : 1.5 * (1 - Math.exp(-t / 0.5)), { color: C.b, width: 2.6 }); Q.text(0.5, 0.95, '63 % bei T = 0,5 s', { dx: 6, dy: 14, color: C.g, size: 12 });
})();
(function () {
  const P = mk('pB2', { xmin: -0.2, xmax: 2, ymin: 0, ymax: 8, h: 270, ylabel: 'x_a (Sprung 1)', xstep: 0.2, ystep: 1, xlabelEvery: 2 });
  P.line(0, 0, 0.2, 0.35, { color: C.o, width: 1.4 });
  P.fn(t => t < 0 ? 0 : 7 * (1 - Math.exp(-t / 4)), { color: C.b, width: 2.6 }); P.fn(t => t < 0 ? 0 : 0.35 * (1 - Math.exp(-t / 0.2)), { color: C.r, width: 2.6 });
  P.fn(t => 1.75 * t, { color: C.o, width: 1.2, dash: '5 4', from: 0 });
  P.legend([{ label: 'K_P = 7, T = 4 s (Endwert 7)', color: C.b }, { label: 'K_P = 0,35, T = 0,2 s', color: C.r }, { label: 'gemeinsame Tangente, Steigung 1,75', color: C.o, dash: '5 4' }], { y: 30 });
  P.text(1.95, 0.35, 'Endwert 0,35', { anchor: 'end', dy: -5, color: C.r, size: 12 });
})();
(function () {
  const segs = [[2, 2], [6, 0], [8, -4]], xe = segFn(segs, 0);
  const P = mk('pB4', { xmin: 0, xmax: 11.5, ymin: -4.5, ymax: 4, h: 340, ylabel: 'x_e, x_a', xstep: 1, ystep: 1 });
  P.step(segs, { color: C.b, width: 2.4 });
  P.path(simElement('I', { K: 0.25, x0: 0 }, xe, 0, 11.5, 3000), { color: C.k, width: 2.8 });
  P.path(simElement('I', { K: 0.125, x0: 0 }, xe, 0, 11.5, 3000), { color: C.r, width: 2.2 });
  P.step(segs.map(([t, v]) => [t + 3, v]), { color: C.g, width: 2.2, dash: '7 4' });
  P.legend([{ label: 'x_a gegeben (K_I = 0,25 1/s)', color: C.k }, { label: 'x_e (Lösung)', color: C.b }, { label: 'K_I kleiner (0,125 1/s)', color: C.r }, { label: 'Totzeitglied T_t = 3 s', color: C.g, dash: '7 4' }], { x: 330, y: 250 });
})();
window.addEventListener('load', () => texRender());
