/* ===== physik.js – Physik-Grundlagen (nutzt mkSlider usw. aus der Lernseite) ===== */
/* Animation: spielt t = 0 … tmax in ca. 6 s ab und ruft onFrame(t) auf */
function animCtl(box, tmaxFn, onFrame) {
  let raf = null; const b = h('button', { class: 'primary' }, '▶ Abspielen'); box.appendChild(b);
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = null; b.textContent = '▶ Abspielen'; };
  b.onclick = () => {
    if (raf) { stop(); return; }
    const T = tmaxFn(), start = performance.now(); b.textContent = '■ Stopp';
    const step = now => { const t = Math.min(T, (now - start) / 6000 * T); onFrame(t); if (t < T) raf = requestAnimationFrame(step); else stop(); };
    raf = requestAnimationFrame(step);
  };
  return { stop };
}
/* Zeitcursor im Diagramm */
function cursor(P, t, y, col = 'var(--c2)') {
  if (!P._cur || !P._cur.isConnected) {
    P._cur = svgEl('g', {}, P.gT);
    P._curL = svgEl('line', { style: `stroke:${col};stroke-width:1.2;stroke-dasharray:3 3` }, P._cur);
    P._curD = svgEl('circle', { r: 5, style: `fill:${col}` }, P._cur);
  }
  P._curL.setAttribute('x1', P.X(t)); P._curL.setAttribute('x2', P.X(t)); P._curL.setAttribute('y1', P.Y(P.o.ymin)); P._curL.setAttribute('y2', P.Y(P.o.ymax));
  P._curD.setAttribute('cx', P.X(t)); P._curD.setAttribute('cy', Math.max(-50, Math.min(2000, P.Y(y))));
}
const sci = v => Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0) ? v.toExponential(2).replace('.', ',').replace('e', '·10^') : fmt(v, 3);
const fmtT = t => t >= 120 ? `${fmt(t, 0)} s (= ${fmt(t / 60, 1)} min)` : `${fmt(t, 3)} s`;

/* ================= 1 Speicher & Fluss ================= */
(function () {
  const D = {
    wasser: { n: 'Wasserbehälter', zu: 'Zufluss q', sp: 'Grundfläche A', fs: 'Füllhöhe h', ver: 'Abfluss K_L·h', spU: 'm²', lwU: 'm²/s', inU: 'm³/s', outU: 'm' },
    waerme: { n: 'Körper heizen', zu: 'Heizleistung P', sp: 'Wärmekapazität m·c', fs: 'Temperatur ϑ über Umgebung', ver: 'Verlust kA·ϑ', spU: 'J/K', lwU: 'W/K', inU: 'W', outU: 'K' },
    elektro: { n: 'Kondensator laden', zu: 'Strom i', sp: 'Kapazität C', fs: 'Spannung u', ver: 'Entladestrom u/R', spU: 'F', lwU: '1/Ω', inU: 'A', outU: 'V' },
    trans: { n: 'Masse beschleunigen', zu: 'Kraft F', sp: 'Masse m', fs: 'Geschwindigkeit v', ver: 'Reibkraft b·v', spU: 'kg', lwU: 'N·s/m', inU: 'N', outU: 'm/s' },
  };
  const c = $('#idC');
  const G = mkSelect(c, 'Gebiet', Object.entries(D).map(([k, v]) => [k, v.n]), draw);
  const S = mkSlider(c, { label: 'Speichergröße', min: 0.5, max: 5, step: 0.1, value: 2 }, draw);
  const L = mkSlider(c, { label: 'Leitwert des Verlusts', min: 0, max: 2, step: 0.05, value: 0.5 }, draw);
  const U = mkSlider(c, { label: 'Eingang (Zufluss)', min: 0.5, max: 3, step: 0.1, value: 1 }, draw);
  const P = new Plot($('#idP'), { xmin: -1, xmax: 20, ymin: 0, ymax: 6, h: 300 });
  function draw() {
    const d = D[G.v], s = S.v, l = L.v, u = U.v;
    $('#ideeBlk').innerHTML = `<svg class="rk" viewBox="0 0 680 150">
     <line x1="10" y1="50" x2="140" y2="50" class="rl"/><polygon class="rh" points="140,50 131,46 131,54"/><text x="70" y="40" class="rt" text-anchor="middle">${d.zu}</text>
     <circle cx="150" cy="50" r="10" class="rc"/><text x="138" y="80" class="rt">−</text>
     <line x1="160" y1="50" x2="270" y2="50" class="rl"/><polygon class="rh" points="270,50 261,46 261,54"/><text x="215" y="40" class="rt" text-anchor="middle">Netto</text>
     <rect x="270" y="28" width="100" height="44" class="rb"/><path d="M282,64 L360,36" class="rl"/><text x="320" y="92" class="rt" text-anchor="middle">I: 1/(${d.sp})</text>
     <line x1="370" y1="50" x2="660" y2="50" class="rl"/><polygon class="rh" points="660,50 651,46 651,54"/><text x="560" y="40" class="rt" text-anchor="middle">${d.fs}</text>
     <circle cx="470" cy="50" r="3.5" class="rdot"/><polyline points="470,50 470,120 390,120" class="rl"/><polygon class="rh" points="380,120 389,116 389,124"/>
     <rect x="270" y="100" width="110" height="40" class="rb"/><text x="325" y="125" class="rt" text-anchor="middle">P: Leitwert</text>
     <polyline points="270,120 150,120 150,62" class="rl"/><polygon class="rh" points="150,60 146,69 154,69"/><text x="210" y="114" class="rt" text-anchor="middle">${d.ver}</text></svg>`;
    const end = l > 0 ? u / l : Infinity, T = l > 0 ? s / l : Infinity;
    const f = t => t < 0 ? 0 : (l > 0 ? end * (1 - Math.exp(-t / T)) : u / s * t);
    P.setRange({ ylabel: d.fs.split(' ')[0], ymax: Math.max(3, Math.min(30, Math.ceil((isFinite(end) ? end : u / s * 20) * 1.15))) }).clear();
    P.fn(t => t < 0 ? 0 : u / s * t, { color: 'var(--ghost)', dash: '6 5', width: 1.8 });
    if (l > 0) { P.hline(end, { color: 'var(--c2)', width: 1.3, dash: '6 4' }); P.line(0, 0, T, end, { color: 'var(--c5)', width: 1.4 }); }
    P.fn(f, { color: 'var(--c1)', width: 2.8 });
    infoRows($('#idI'), l > 0 ? [['Grundglied', 'PT1 (I-Glied mit P-Rückführung)'], ['T = Speicher / Leitwert', fmt(T, 2) + ' s'], ['K<sub>P</sub> = 1 / Leitwert', fmt(1 / l, 2)], ['Endwert, wenn Verlust = Eingang', fmt(end, 2) + ' ' + d.outU], ['Grau strichliert', 'ohne Verlust (reines I-Glied)']]
      : [['Grundglied', 'I-Glied (kein Verlust)'], ['K<sub>I</sub> = 1 / Speicher', fmt(1 / s, 3)], ['Steigung', fmt(u / s, 3) + ' ' + d.outU + '/s'], ['Endwert', 'keiner – wächst unbegrenzt']]);
  }
  draw();
})();

/* ================= 2 a, v, s ================= */
(function () {
  const c = $('#maC');
  const A1 = mkSlider(c, { label: 'Beschleunigung a<sub>1</sub>', min: 0, max: 3, step: 0.1, value: 2, unit: 'm/s²' }, draw);
  const T1 = mkSlider(c, { label: 'Dauer Beschleunigen', min: 0.5, max: 4, step: 0.5, value: 3, unit: 's' }, draw);
  const T2 = mkSlider(c, { label: 'Dauer konstante Fahrt', min: 0, max: 4, step: 0.5, value: 2, unit: 's' }, draw);
  const A3 = mkSlider(c, { label: 'Bremsen a<sub>3</sub>', min: -4, max: 0, step: 0.1, value: -1.5, unit: 'm/s²' }, draw);
  const o = { h: 150, xmin: -0.5, xmax: 12, xstep: 1, font: 12 };
  const Pa = new Plot($('#maPa'), Object.assign({ ylabel: 'a in m/s²' }, o)), Pv = new Plot($('#maPv'), Object.assign({ ylabel: 'v in m/s' }, o)), Ps = new Plot($('#maPs'), Object.assign({ ylabel: 's in m' }, o));
  function draw() {
    const t1 = T1.v, t2 = t1 + T2.v, a1 = A1.v, a3 = A3.v, v1 = a1 * t1, tstop = a3 < 0 ? t2 + v1 / -a3 : 12;
    const segs = [[0, a1], [t1, 0], [t2, a3], [Math.min(tstop, 12), 0]];
    const ap = t => segFn(segs, 0)(t);
    const pts = simElement('I', { K: 1, x0: 0 }, ap, -0.5, 12, 2400), sp = [];
    let s = 0; pts.forEach(([t, v], i) => { if (i) s += (v + pts[i - 1][1]) / 2 * (t - pts[i - 1][0]); sp.push([t, s]); });
    Pa.setRange({ ymin: Math.floor(Math.min(a3, 0)) - 0.5, ymax: Math.ceil(a1) + 0.5, ystep: 1 }).clear(); Pa.step(segs, { color: 'var(--c2)', width: 2.6 });
    Pa.area(ap, 0, Math.min(t1, 12), { fill: 'var(--c2)', opacity: 0.12 });
    Pv.setRange({ ymin: 0, ymax: Math.ceil(v1 + 0.5) + 1 }).clear(); Pv.path(pts, { color: 'var(--c1)', width: 2.6 });
    Pv.text(t1, v1, 'v = a_1·t_1 = ' + fmt(v1, 2), { dx: 4, dy: -6, size: 12, color: 'var(--c1)' });
    Ps.setRange({ ymin: 0, ymax: Math.ceil(s * 1.1 + 1) }).clear(); Ps.path(sp, { color: 'var(--c3)', width: 2.6 });
    Ps.text(11.8, s, 'Weg ≈ ' + fmt(s, 1) + ' m', { anchor: 'end', dy: -6, size: 12, color: 'var(--c3)' });
  }
  draw();
})();

/* ================= 3 e-Funktion ================= */
(function () {
  const c = $('#efC');
  const T = mkSlider(c, { label: 'Zeitkonstante T', min: 0.5, max: 5, step: 0.1, value: 2, unit: 's' }, draw);
  const TT = mkSlider(c, { label: 'Zeitpunkt t', min: 0, max: 20, step: 0.1, value: 2, unit: 's' }, draw);
  const PR = mkSlider(c, { label: 'Wann sind … % erreicht?', min: 1, max: 99, step: 1, value: 90, unit: '%', dec: 0 }, draw);
  const P = new Plot($('#efP'), { xmin: -0.5, xmax: 20, ymin: 0, ymax: 1.1, h: 280, ylabel: 'Anteil', ystep: 0.1, ylabelEvery: 2 });
  function draw() {
    const Tv = T.v, t = TT.v, p = PR.v / 100, tp = -Tv * Math.log(1 - p);
    P.clear(); P.hline(1, { color: 'var(--c2)', width: 1, dash: '6 4' });
    for (let k = 1; k <= 5; k++) if (k * Tv <= 20) { P.vline(k * Tv, { color: 'var(--grid)', width: 1.4, to: 1 }); P.text(k * Tv, 1.02, k + 'T', { anchor: 'middle', dy: -2, size: 11, color: 'var(--muted)' }); }
    P.fn(x => x < 0 ? 0 : 1 - Math.exp(-x / Tv), { color: 'var(--c1)', width: 2.6 }); P.fn(x => x < 0 ? 1 : Math.exp(-x / Tv), { color: 'var(--c4)', width: 2.2, dash: '6 3' });
    const y = 1 - Math.exp(-t / Tv); P.dot(t, y, { color: 'var(--c1)' }); P.line(t, y, t + Tv, 1, { color: 'var(--c5)', width: 1.4 });
    P.text(t + Tv, 1, 'Tangente trifft nach T', { dx: 4, dy: 14, size: 11.5, color: 'var(--c5)' });
    if (tp <= 20) { P.dot(tp, p, { color: 'var(--c3)' }); P.text(tp, p, fmt(p * 100, 0) + ' %', { dx: 6, dy: 14, size: 12, color: 'var(--c3)' }); }
    P.legend([{ label: '1 − e^{−t/T} (Aufladen)', color: 'var(--c1)' }, { label: 'e^{−t/T} (Entladen)', color: 'var(--c4)', dash: '6 3' }], { y: 130 });
    infoRows($('#efI'), [['t / T', fmt(t / Tv, 2)], ['erreicht: 1 − e<sup>−t/T</sup>', fmt(y * 100, 1) + ' %'], ['übrig: e<sup>−t/T</sup>', fmt((1 - y) * 100, 1) + ' %'],
      [`${PR.v} % erreicht nach t = −T·ln(1 − ${fmt(p, 2)})`, fmt(tp, 2) + ' s = ' + fmt(tp / Tv, 2) + ' T'], ['Halbwertszeit T·ln 2', fmt(Tv * Math.LN2, 2) + ' s']]);
  }
  draw();
})();

/* ================= 4 Translation ================= */
(function () {
  const c = $('#trC');
  const M = mkSlider(c, { label: 'Masse m', min: 1, max: 50, step: 1, value: 10, unit: 'kg', dec: 0 }, draw);
  const B = mkSlider(c, { label: 'Reibung b', min: 0, max: 20, step: 0.5, value: 5, unit: 'N·s/m' }, draw);
  const F = mkSlider(c, { label: 'Antriebskraft F', min: 5, max: 100, step: 5, value: 40, unit: 'N', dec: 0 }, draw);
  const an = animCtl(c, () => P.o.xmax, frame);
  const P = new Plot($('#trP'), { xmin: -0.5, xmax: 15, ymin: 0, ymax: 10, h: 280, ylabel: 'v in m/s' });
  const V = $('#trV');
  let vf, xf;
  function frame(t) {
    const v = vf(t), x = xf(t), W = 700, pos = 40 + ((x * 25) % (W - 120));
    V.innerHTML = `<svg viewBox="0 0 ${W} 110"><rect x="0" y="80" width="${W}" height="6" class="wall"/>
      ${[...Array(15)].map((_, i) => `<line x1="${(i * 50 - (x * 25) % 50 + 700) % 700}" y1="86" x2="${(i * 50 - (x * 25) % 50 + 700) % 700 - 10}" y2="96" class="ln" style="stroke-width:1"/>`).join('')}
      <rect x="${pos}" y="44" width="80" height="34" rx="6" class="mass"/><circle cx="${pos + 18}" cy="80" r="7" class="wall"/><circle cx="${pos + 62}" cy="80" r="7" class="wall"/>
      <line x1="${pos - 50}" y1="61" x2="${pos - 2}" y2="61" class="ln"/><polygon points="${pos},61 ${pos - 9},57 ${pos - 9},65" style="fill:var(--ink)"/><text x="${pos - 48}" y="54" class="tx">F</text>
      ${B.v > 0 ? `<line x1="${pos + 130}" y1="61" x2="${pos + 82 + Math.max(10, 48 - B.v * v / F.v * 48)}" y2="61" class="ln" style="stroke:var(--c2)"/><text x="${pos + 92}" y="54" class="tx" style="fill:var(--c2)">b·v</text>` : ''}
      <text x="10" y="20" class="tx">t = ${fmt(t, 1)} s · v = ${fmt(v, 2)} m/s · Reibkraft = ${fmt(B.v * v, 1)} N</text></svg>`;
    cursor(P, t, v);
  }
  function draw() {
    an.stop(); const m = M.v, b = B.v, Fv = F.v, T = b > 0 ? m / b : Infinity, vinf = b > 0 ? Fv / b : Infinity;
    vf = t => t < 0 ? 0 : b > 0 ? vinf * (1 - Math.exp(-t / T)) : Fv / m * t;
    xf = t => t < 0 ? 0 : b > 0 ? vinf * (t - T * (1 - Math.exp(-t / T))) : Fv / m * t * t / 2;
    const tm = b > 0 ? Math.min(60, Math.max(5, Math.ceil(5 * T))) : 15;
    P.setRange({ xmax: tm, xmin: -tm / 30, ymax: Math.max(2, Math.ceil(Math.min(vinf, Fv / m * tm) * 1.15)) }).clear();
    P.fn(t => t < 0 ? 0 : Fv / m * t, { color: 'var(--ghost)', dash: '6 5', width: 1.8 });
    if (b > 0) { P.hline(vinf, { color: 'var(--c2)', width: 1.3, dash: '6 4' }); P.text(tm * 0.98, vinf, 'v_∞ = F/b', { anchor: 'end', dy: -6, size: 12, color: 'var(--c2)' }); P.vline(T, { color: 'var(--c5)', width: 1, dash: '3 3', to: vinf }); }
    P.fn(vf, { color: 'var(--c1)', width: 2.8 });
    infoRows($('#trI'), b > 0 ? [['Grundglied F → v', 'PT1'], ['T = m/b', fmtT(T)], ['K<sub>P</sub> = 1/b', fmt(1 / b, 3) + ' m/(N·s)'], ['Endgeschwindigkeit F/b', fmt(vinf, 2) + ' m/s'], ['Anfangsbeschleunigung F/m (grau: ohne Reibung)', fmt(Fv / m, 2) + ' m/s²']]
      : [['Grundglied F → v', 'I-Glied (keine Reibung)'], ['K<sub>I</sub> = 1/m', fmt(1 / m, 3) + ' 1/kg'], ['Beschleunigung a = F/m (P-Glied)', fmt(Fv / m, 2) + ' m/s²']]);
    frame(0);
  }
  draw();
})();

/* ================= 5 Rotation ================= */
(function () {
  const c = $('#roC');
  const SH = mkSelect(c, 'Körper', [['0.5', 'Vollzylinder / Scheibe'], ['1', 'Hohlzylinder / Ring'], ['0.4', 'Vollkugel'], ['0.6667', 'Hohlkugel (Fußball)']], draw); SH.v = '0.6667';
  const M = mkSlider(c, { label: 'Masse m', min: 0.1, max: 20, step: 0.01, value: 0.43, unit: 'kg' }, draw);
  const R = mkSlider(c, { label: 'Radius r', min: 0.05, max: 0.5, step: 0.01, value: 0.11, unit: 'm' }, draw);
  const MD = mkSlider(c, { label: 'Drehmoment M', min: 0.001, max: 0.05, step: 0.001, value: 0.01, unit: 'Nm', dec: 3 }, draw);
  const K = mkSlider(c, { label: 'Lagerreibung k', min: 0, max: 0.005, step: 0.0001, value: 0, unit: 'Nm·s', dec: 4 }, draw);
  const an = animCtl(c, () => P.o.xmax, frame);
  const P = new Plot($('#roP'), { xmin: -0.2, xmax: 10, ymin: 0, ymax: 10, h: 270, ylabel: 'n in 1/s' });
  let nf, phif;
  function frame(t) {
    const phi = phif(t), r = 46, sp = [0, 1, 2].map(i => { const a = phi + i * 2 * Math.PI / 3; return `<line x1="120" y1="60" x2="${120 + r * Math.cos(a)}" y2="${60 + r * Math.sin(a)}" class="ln" style="stroke-width:3"/>`; }).join('');
    $('#roV').innerHTML = `<svg viewBox="0 0 700 120"><circle cx="120" cy="60" r="50" class="mass" style="opacity:.35"/>${sp}<circle cx="120" cy="60" r="5" style="fill:var(--ink)"/>
      <path d="M190,20 A80,80 0 0 1 190,100" class="ln" style="stroke:var(--c2)"/><polygon points="190,100 184,90 196,92" style="fill:var(--c2)"/><text x="200" y="64" class="tx" style="fill:var(--c2)">M</text>
      <text x="260" y="45" class="tx">t = ${fmt(t, 2)} s</text><text x="260" y="68" class="tx">n = ${fmt(nf(t), 2)} 1/s = ${fmt(nf(t) * 60, 0)} U/min</text><text x="260" y="91" class="txs">Animation zeitlich gerafft, Drehwinkel echt berechnet</text></svg>`;
    cursor(P, t, nf(t));
  }
  function draw() {
    an.stop(); const J = +SH.v * M.v * R.v * R.v, Md = MD.v, k = K.v, T = k > 0 ? J / k : Infinity;
    const w = t => t < 0 ? 0 : k > 0 ? Md / k * (1 - Math.exp(-t / T)) : Md / J * t;
    nf = t => w(t) / (2 * Math.PI);
    phif = t => t < 0 ? 0 : (k > 0 ? Md / k * (t - T * (1 - Math.exp(-t / T))) : Md / J * t * t / 2) * 0.15;
    const tm = k > 0 ? Math.min(60, Math.max(2, 5 * T)) : 5;
    P.setRange({ xmax: tm, xmin: -tm / 30, ymax: Math.max(1, Math.ceil(nf(tm) * 1.15)) }).clear();
    P.fn(t => t < 0 ? 0 : Md / J * t / (2 * Math.PI), { color: 'var(--ghost)', dash: '6 5', width: 1.8 });
    P.fn(nf, { color: 'var(--c1)', width: 2.8 });
    const rows = [['Trägheitsmoment J', sci(J) + ' kg m²'], ['Winkelbeschleunigung α = M/J (P-Glied)', fmt(Md / J, 2) + ' 1/s²']];
    if (k > 0) rows.push(['Grundglied M → n', 'PT1 (mit Lagerreibung)'], ['T = J/k', fmtT(T)], ['End-Drehzahl M/(2πk)', fmt(Md / k / 2 / Math.PI, 2) + ' 1/s']);
    else rows.push(['Grundglied M → n', 'I-Glied'], ['K<sub>I</sub> = 1/(2πJ)', fmt(1 / (2 * Math.PI * J), 2) + ' 1/(kg m²)'], ['K<sub>I</sub> für ω: 1/J', fmt(1 / J, 2) + ' 1/(kg m²)']);
    infoRows($('#roI'), rows); frame(0);
  }
  draw();
})();

/* ================= 6 Feder-Masse-Dämpfer ================= */
(function () {
  const c = $('#feC');
  const M = mkSlider(c, { label: 'Masse m', min: 0.5, max: 10, step: 0.1, value: 2, unit: 'kg' }, draw);
  const C = mkSlider(c, { label: 'Federkonstante c', min: 10, max: 400, step: 5, value: 100, unit: 'N/m', dec: 0 }, draw);
  const B = mkSlider(c, { label: 'Dämpfung b', min: 0.5, max: 80, step: 0.5, value: 4, unit: 'N·s/m' }, draw);
  const F = mkSlider(c, { label: 'Kraftsprung F', min: 5, max: 50, step: 1, value: 20, unit: 'N', dec: 0 }, draw);
  mkButtons(c, [{ label: 'kaputter Dämpfer', fn: () => { B.v = 2; draw(); } }, { label: 'Grenzfall', fn: () => { B.v = Math.round(2 * Math.sqrt(M.v * C.v) * 2) / 2; draw(); } }, { label: 'zu hart', fn: () => { B.v = 70; draw(); } }]);
  const an = animCtl(c, () => P.o.xmax, frame);
  const P = new Plot($('#feP'), { xmin: -0.1, xmax: 5, ymin: 0, ymax: 0.4, h: 290, ylabel: 'x in m' });
  let xf, xend;
  function frame(t) {
    const x = xf(t), y0 = 20, ym = 120 + Math.max(-60, Math.min(120, x / Math.max(xend, 1e-6) * 60)), coils = 10;
    let pth = `M60,${y0}`; for (let i = 1; i <= coils; i++) pth += `L${i % 2 ? 40 : 80},${y0 + (ym - y0) * i / (coils + 1)}`; pth += `L60,${ym}`;
    $('#feV').innerHTML = `<svg viewBox="0 0 200 280"><rect x="10" y="8" width="180" height="10" class="wall"/><path d="${pth}" class="ln"/>
      <rect x="120" y="18" width="18" height="${(ym - 18) * 0.55}" class="wall"/><line x1="129" y1="${18 + (ym - 18) * 0.5}" x2="129" y2="${ym}" class="ln"/><rect x="118" y="${18 + (ym - 18) * 0.5}" width="22" height="6" style="fill:var(--ink)"/>
      <rect x="30" y="${ym}" width="120" height="40" rx="4" class="mass"/><text x="90" y="${ym + 25}" class="tx" text-anchor="middle" style="fill:#fff">m</text>
      <line x1="90" y1="${ym + 40}" x2="90" y2="${ym + 70}" class="ln" style="stroke:var(--c2)"/><polygon points="90,${ym + 76} 85,${ym + 66} 95,${ym + 66}" style="fill:var(--c2)"/><text x="98" y="${ym + 66}" class="tx" style="fill:var(--c2)">F</text>
      <line x1="10" y1="${120 + 60}" x2="190" y2="${120 + 60}" style="stroke:var(--c2);stroke-dasharray:4 4"/><text x="12" y="${120 + 56}" class="txs">Endlage</text>
      <text x="100" y="272" class="tx" text-anchor="middle">x = ${fmt(x * 100, 1)} cm</text></svg>`;
    cursor(P, t, x);
  }
  function draw() {
    an.stop(); const m = M.v, cc = C.v, b = B.v, T = Math.sqrt(m / cc), d = b / (2 * Math.sqrt(m * cc)), u = pt2unit(T, d);
    xend = F.v / cc; xf = t => xend * u.h(t);
    const tm = Math.min(30, Math.max(1, (d < 1 ? 8 * T / Math.max(d, 0.08) : 8 * T * d)));
    P.setRange({ xmax: tm, xmin: -tm / 40, ymax: xend * (d < 1 ? 1 + Math.exp(-d * Math.PI / Math.sqrt(1 - d * d)) : 1) * 1.12 }).clear();
    P.hline(xend, { color: 'var(--c2)', width: 1.3, dash: '6 4' });
    P.fn(xf, { color: 'var(--c1)', width: 2.8, n: 1000 });
    const kind = u.kind === 'schwing' ? 'Schwingfall (d < 1)' : u.kind === 'grenz' ? 'Grenzfall (d = 1)' : 'Kriechfall (d > 1)';
    infoRows($('#feI'), [['Grundglied F → x', 'PT2 – <span class="badge">' + kind + '</span>'], ['T = √(m/c)', fmt(T, 3) + ' s'], ['d = b / (2√(mc))', fmt(d, 3)], ['K<sub>P</sub> = 1/c', fmt(1 / cc * 1000, 2) + ' mm/N'], ['Endauslenkung F/c', fmt(xend * 100, 2) + ' cm'],
      ...(d < 1 ? [['Überschwingen', fmt(Math.exp(-d * Math.PI / Math.sqrt(1 - d * d)) * 100, 1) + ' %'], ['Schwingungsdauer 2πT/√(1−d²)', fmt(2 * Math.PI * T / Math.sqrt(1 - d * d), 3) + ' s']] : [])]);
    frame(0);
  }
  draw();
})();

/* ================= 7 Behälter ================= */
(function () {
  const c = $('#waC');
  const A1 = mkSlider(c, { label: 'Grundfläche A<sub>1</sub>', min: 0.2, max: 3, step: 0.1, value: 1, unit: 'm²' }, draw);
  const Q = mkSlider(c, { label: 'Zufluss q', min: 0.05, max: 0.5, step: 0.01, value: 0.2, unit: 'm³/s' }, draw);
  const AB = mkToggle(c, 'Abfluss unten (proportional zu h)', true, draw);
  const KL = mkSlider(c, { label: 'Abfluss-Faktor K<sub>L</sub>', min: 0.05, max: 0.5, step: 0.01, value: 0.1, unit: 'm²/s' }, draw);
  const KA = mkToggle(c, 'zweiter Behälter darunter (Kaskade)', false, draw);
  const A2 = mkSlider(c, { label: 'Grundfläche A<sub>2</sub>', min: 0.2, max: 3, step: 0.1, value: 1, unit: 'm²' }, draw);
  const an = animCtl(c, () => P.o.xmax, frame);
  const P = new Plot($('#waP'), { xmin: -1, xmax: 60, ymin: 0, ymax: 3, h: 280, ylabel: 'h in m' });
  let h1, h2, hmax;
  const at = (arr, t) => { if (!arr) return 0; const i = Math.min(arr.length - 1, Math.max(0, Math.round((t - arr[0][0]) / (arr[1][0] - arr[0][0])))); return arr[i][1]; };
  function tank(x, w, h, frac, lbl) { const H = 90, y = 20; return `<rect x="${x}" y="${y}" width="${w}" height="${H}" class="ln" style="fill:none"/><rect x="${x + 1}" y="${y + H - H * frac}" width="${w - 2}" height="${H * frac}" class="water"/><text x="${x + w / 2}" y="${y + H + 16}" class="txs" text-anchor="middle">${lbl}</text>`; }
  function frame(t) {
    const a = at(h1, t), b = at(h2, t), w1 = 40 + A1.v * 40, w2 = 40 + A2.v * 40;
    $('#waV').innerHTML = `<svg viewBox="0 0 700 150"><line x1="30" y1="10" x2="30" y2="30" class="ln" style="stroke:var(--c1);stroke-width:5"/><text x="40" y="18" class="txs">q</text>
      ${tank(20, w1, 0, Math.min(1, a / hmax), 'Behälter 1: h = ' + fmt(a, 2) + ' m')}
      ${AB.v ? `<line x1="${20 + w1}" y1="105" x2="${20 + w1 + 40}" y2="105" class="ln" style="stroke:var(--c1);stroke-width:${1 + 4 * a / hmax}"/>` : ''}
      ${KA.v && AB.v ? tank(300, w2, 0, Math.min(1, b / hmax), 'Behälter 2: h = ' + fmt(b, 2) + ' m') + `<line x1="${20 + w1 + 40}" y1="105" x2="${310}" y2="20" class="ln" style="stroke:var(--c1);stroke-dasharray:4 3"/>` : ''}
      <text x="560" y="40" class="tx">t = ${fmt(t, 1)} s</text></svg>`;
    cursor(P, t, KA.v && AB.v ? b : a);
  }
  function draw() {
    an.stop(); KL.wrap.classList.toggle('hidden', !AB.v); A2.wrap.classList.toggle('hidden', !(KA.v && AB.v));
    const a1 = A1.v, q = Q.v, kl = KL.v, a2 = A2.v, tm = AB.v ? Math.min(200, Math.max(20, Math.ceil(5 * a1 / kl + (KA.v ? 5 * a2 / kl : 0)))) : 30;
    const N = 3000, dt = tm / N; let x1 = 0, x2 = 0; h1 = [[0, 0]]; h2 = [[0, 0]];
    for (let i = 0; i < N; i++) { const out1 = AB.v ? kl * x1 : 0; x1 += (q - out1) / a1 * dt; x2 += (out1 - kl * x2) / a2 * dt; h1.push([(i + 1) * dt, x1]); h2.push([(i + 1) * dt, x2]); }
    hmax = Math.max(0.5, AB.v ? q / kl * 1.1 : x1 * 1.05);
    P.setRange({ xmax: tm, xmin: -tm / 30, ymax: Math.ceil(hmax * 2) / 2 + 0.5 }).clear();
    if (AB.v) { P.hline(q / kl, { color: 'var(--c2)', width: 1.3, dash: '6 4' }); P.text(tm * 0.98, q / kl, 'Endhöhe q/K_L', { anchor: 'end', dy: -6, size: 12, color: 'var(--c2)' }); }
    P.path(h1, { color: 'var(--c1)', width: 2.8 }); if (KA.v && AB.v) P.path(h2, { color: 'var(--c3)', width: 2.8 });
    const rows = [];
    if (!AB.v) rows.push(['Grundglied q → h', 'I-Glied'], ['K<sub>I</sub> = 1/A', fmt(1 / a1, 3) + ' 1/m²'], ['Steigung q/A', fmt(q / a1, 3) + ' m/s']);
    else rows.push(['Behälter 1: q → h<sub>1</sub>', 'PT1'], ['T<sub>1</sub> = A<sub>1</sub>/K<sub>L</sub>', fmt(a1 / kl, 2) + ' s'], ['K<sub>P</sub> = 1/K<sub>L</sub>', fmt(1 / kl, 2) + ' s/m²'], ['Endhöhe (Zufluss = Abfluss)', fmt(q / kl, 2) + ' m']);
    if (KA.v && AB.v) rows.push(['Behälter 2 (grün): q → h<sub>2</sub>', 'zwei PT1 in Reihe → PT2-artig, Start mit Steigung 0'], ['T<sub>2</sub> = A<sub>2</sub>/K<sub>L</sub>', fmt(a2 / kl, 2) + ' s']);
    infoRows($('#waI'), rows); frame(0);
  }
  draw();
})();

/* ================= 8 Wärme ================= */
(function () {
  const c = $('#wmC');
  const MAT = mkSelect(c, 'Material', [['4190', 'Wasser (c = 4190 J/(kg K))'], ['900', 'Aluminium (900)'], ['450', 'Eisen/Stahl (450)'], ['1005', 'Luft (1005)']], draw);
  const M = mkSlider(c, { label: 'Masse m', min: 0.1, max: 5, step: 0.1, value: 1, unit: 'kg' }, draw);
  const KA = mkSlider(c, { label: 'Wärmeverlust kA (0 = perfekt isoliert)', min: 0, max: 20, step: 0.5, value: 5, unit: 'W/K' }, draw);
  const PW = mkSlider(c, { label: 'Heizleistung P', min: 50, max: 2000, step: 50, value: 500, unit: 'W', dec: 0 }, draw);
  const OFF = mkSlider(c, { label: 'Heizung aus nach (0 = nie)', min: 0, max: 60, step: 1, value: 0, unit: 'min', dec: 0 }, draw);
  const an = animCtl(c, () => P.o.xmax * 60, frame);
  const P = new Plot($('#wmP'), { xmin: 0, xmax: 60, ymin: 0, ymax: 100, h: 280, ylabel: 'ϑ in K (über Umgebung)', xlabel: 't in min' });
  let f;
  function frame(ts) {
    const tmin = ts / 60, th = f(tmin), frac = Math.min(1, th / P.o.ymax), on = !OFF.v || tmin < OFF.v;
    $('#wmV').innerHTML = `<svg viewBox="0 0 700 120"><rect x="40" y="25" width="140" height="80" rx="8" class="mass" style="opacity:${0.25 + 0.6 * frac};fill:var(--c2)"/>
      <text x="110" y="70" class="tx" text-anchor="middle">${fmt(th, 1)} K</text>
      ${on ? `<path d="M60,112 q10,-8 20,0 t20,0 t20,0 t20,0 t20,0 t20,0" class="ln" style="stroke:var(--c5);stroke-width:3"/><text x="190" y="118" class="txs">Heizung ein</text>` : `<text x="190" y="118" class="txs">Heizung aus</text>`}
      ${[0, 1, 2].map(i => `<path d="M${200 + i * 18},70 l${10 + KA.v},${-8 - i * 4}" class="ln" style="stroke:var(--c1);opacity:${Math.min(1, th / 50)}"/>`).join('')}
      <text x="270" y="50" class="tx">Wärmeverlust kA·ϑ = ${fmt(KA.v * th, 0)} W</text><text x="270" y="74" class="tx">t = ${fmt(tmin, 1)} min</text>
      <rect x="600" y="15" width="16" height="90" rx="8" class="ln"/><rect x="603" y="${18 + 84 * (1 - frac)}" width="10" height="${84 * frac}" class="hot"/></svg>`;
    cursor(P, tmin, th);
  }
  function draw() {
    an.stop(); const C = +MAT.v * M.v, ka = KA.v, Pw = PW.v, T = ka > 0 ? C / ka / 60 : Infinity, K = ka > 0 ? 1 / ka : Infinity, off = OFF.v;
    const heat = t => ka > 0 ? Pw * K * (1 - Math.exp(-t / T)) : Pw / C * t * 60;
    f = t => t <= 0 ? 0 : (!off || t < off) ? heat(t) : (ka > 0 ? heat(off) * Math.exp(-(t - off) / T) : heat(off));
    const tm = Math.min(600, Math.max(10, ka > 0 ? Math.ceil(Math.max(5 * T, off * 1.6)) : 60));
    let ymax = 0; for (let i = 0; i <= 200; i++) ymax = Math.max(ymax, f(tm * i / 200));
    P.setRange({ xmax: tm, ymax: Math.max(10, Math.ceil(ymax * 1.15 / 10) * 10) }).clear();
    if (ka > 0) { P.hline(Pw * K, { color: 'var(--c2)', width: 1.3, dash: '6 4' }); P.text(tm * 0.98, Pw * K, 'Endtemperatur P/(kA)', { anchor: 'end', dy: -6, size: 12, color: 'var(--c2)' }); P.line(0, 0, T, Pw * K, { color: 'var(--c5)', width: 1.3 }); }
    P.fn(f, { color: 'var(--c2)', width: 2.8 });
    infoRows($('#wmI'), ka > 0 ? [['Grundglied P → ϑ', 'PT1'], ['Wärmekapazität mc', fmt(C, 0) + ' J/K'], ['T = mc/(kA)', fmtT(T * 60)], ['K<sub>P</sub> = 1/(kA)', fmt(K, 3) + ' K/W'], ['Endtemperatur über Umgebung', fmt(Pw * K, 1) + ' K']]
      : [['Grundglied P → ϑ', 'I-Glied (perfekt isoliert)'], ['K<sub>I</sub> = 1/(mc)', sci(1 / C) + ' K/J'], ['Erwärmung pro Minute', fmt(Pw / C * 60, 2) + ' K/min']]);
    frame(0);
  }
  draw();
})();

/* ================= 9 Mischbecken ================= */
(function () {
  const c = $('#miC');
  const M = mkSlider(c, { label: 'Beckenmasse m', min: 100, max: 5000, step: 100, value: 1000, unit: 'kg', dec: 0 }, draw);
  const Z = mkSlider(c, { label: 'Zufluss z', min: 1, max: 50, step: 1, value: 10, unit: 'kg/s', dec: 0 }, draw);
  const T0 = mkSlider(c, { label: 'Zulauftemperatur T<sub>0</sub>', min: 10, max: 80, step: 1, value: 60, unit: '°C', dec: 0 }, draw);
  const TS = mkSlider(c, { label: 'Anfangstemperatur T<sub>1</sub>(0)', min: 0, max: 80, step: 1, value: 15, unit: '°C', dec: 0 }, draw);
  const N = mkSlider(c, { label: 'Anzahl Becken hintereinander', min: 1, max: 3, step: 1, value: 1, dec: 0 }, draw);
  const P = new Plot($('#miP'), { xmin: 0, xmax: 600, ymin: 0, ymax: 90, h: 280, ylabel: 'T in °C' });
  function draw() {
    const m = M.v, z = Z.v, t0 = T0.v, ts = TS.v, n = N.v, T = m / z, tm = Math.ceil(5 * T * Math.max(1, n * 0.8));
    P.setRange({ xmax: tm }).clear(); P.hline(t0, { color: 'var(--c2)', width: 1.3, dash: '6 4' });
    const cv = simPT1Chain(Array(n).fill(T), 1, () => t0 - ts, 0, tm, 3000);
    const cols = ['var(--c1)', 'var(--c3)', 'var(--c4)'];
    cv.forEach((arr, k) => P.path(arr.map(([t, y]) => [t, y + ts]), { color: cols[k], width: 2.6 }));
    P.line(0, ts, T, t0, { color: 'var(--c5)', width: 1.3 });
    infoRows($('#miI'), [['Grundglied T<sub>0</sub> → T<sub>1</sub>', n === 1 ? 'PT1' : n + ' PT1 in Reihe (PT' + n + ')'], ['T = m/z', fmtT(T)], ['K<sub>P</sub>', '1 (Becken nimmt am Ende T<sub>0</sub> an)'], ['Anfangssteigung (z/m)(T<sub>0</sub> − T<sub>1</sub>)', fmt((t0 - ts) / T, 3) + ' K/s']]);
  }
  draw();
})();

/* ================= 10 Elektrik ================= */
(function () {
  const c = $('#elC');
  const MO = mkSelect(c, 'Schaltung', [['RC', 'RC-Glied'], ['RLC', 'RLC-Glied (schwingfähig)']], () => { R.v = MO.v === 'RLC' ? 100 : 1000; vis(); draw(); });
  const R = mkSlider(c, { label: 'Widerstand R', min: 10, max: 2000, step: 10, value: 1000, unit: 'Ω', dec: 0 }, draw);
  const C = mkSlider(c, { label: 'Kapazität C', min: 10, max: 2000, step: 10, value: 1000, unit: 'µF', dec: 0 }, draw);
  const L = mkSlider(c, { label: 'Induktivität L', min: 0.1, max: 50, step: 0.1, value: 10, unit: 'H' }, draw);
  const UE = mkSlider(c, { label: 'Eingangssprung u<sub>e</sub>', min: 1, max: 24, step: 1, value: 12, unit: 'V', dec: 0 }, draw);
  const SI = mkToggle(c, 'Ladestrom i anzeigen (DT1-Form)', true, draw);
  function vis() { L.wrap.classList.toggle('hidden', MO.v !== 'RLC'); }
  vis();
  const P = new Plot($('#elP'), { xmin: 0, xmax: 5, ymin: 0, ymax: 15, h: 290, ylabel: 'u_C in V' });
  function draw() {
    const r = R.v, cc = C.v * 1e-6, l = L.v, ue = UE.v;
    $('#elV').innerHTML = `<svg viewBox="0 0 700 110"><circle cx="40" cy="55" r="16" class="ln"/><text x="40" y="60" class="tx" text-anchor="middle">u<tspan baseline-shift="sub" font-size="70%">e</tspan></text>
      <polyline points="40,39 40,20 120,20" class="ln"/><rect x="120" y="12" width="60" height="16" class="ln"/><text x="150" y="8" class="txs" text-anchor="middle">R</text>
      ${MO.v === 'RLC' ? `<polyline points="180,20 220,20" class="ln"/><path d="M220,20 q8,-14 16,0 q8,-14 16,0 q8,-14 16,0 q8,-14 16,0" class="ln"/><text x="252" y="6" class="txs" text-anchor="middle">L</text><polyline points="284,20 340,20 340,45" class="ln"/>` : `<polyline points="180,20 340,20 340,45" class="ln"/>`}
      <line x1="320" y1="45" x2="360" y2="45" class="ln" style="stroke-width:3"/><line x1="320" y1="55" x2="360" y2="55" class="ln" style="stroke-width:3"/><text x="372" y="54" class="txs">C · u<tspan baseline-shift="sub" font-size="70%">C</tspan> = Ausgang</text>
      <polyline points="340,55 340,90 40,90 40,71" class="ln"/></svg>`;
    let uc, ic, rows;
    if (MO.v === 'RC') {
      const T = r * cc; uc = t => t < 0 ? 0 : ue * (1 - Math.exp(-t / T)); ic = t => t < 0 ? 0 : ue / r * Math.exp(-t / T);
      rows = [['Grundglied u<sub>e</sub> → u<sub>C</sub>', 'PT1'], ['T = R·C', fmtT(T)], ['K<sub>P</sub>', '1'], ['Strom bei t = 0: u<sub>e</sub>/R', fmt(ue / r * 1000, 2) + ' mA'], ['Grundglied u<sub>e</sub> → i', 'DT1 (springt hoch, klingt ab)']];
      P.setRange({ xmax: Math.max(0.01, 5 * T) });
    } else {
      const T = Math.sqrt(l * cc), d = r / 2 * Math.sqrt(cc / l), u = pt2unit(T, d);
      uc = t => ue * u.h(t); ic = t => cc * ue * u.dh(t);
      rows = [['Grundglied u<sub>e</sub> → u<sub>C</sub>', 'PT2'], ['T = √(LC)', fmt(T, 3) + ' s'], ['d = (R/2)·√(C/L)', fmt(d, 3) + (d < 1 ? ' → Schwingfall' : d === 1 ? ' → Grenzfall' : ' → Kriechfall')], ['K<sub>P</sub>', '1']];
      P.setRange({ xmax: Math.min(60, d < 1 ? 8 * T / Math.max(d, 0.08) : 8 * T * d) });
    }
    let ym = 0; for (let i = 0; i <= 400; i++) ym = Math.max(ym, uc(P.o.xmax * i / 400));
    P.setRange({ ymax: Math.ceil(ym * 1.15), xmin: -P.o.xmax / 40 }).clear();
    P.hline(ue, { color: 'var(--c2)', width: 1.3, dash: '6 4' });
    if (SI.v) { let im = 1e-12; for (let i = 0; i <= 400; i++) im = Math.max(im, Math.abs(ic(P.o.xmax * i / 400))); const sc = ue * 0.9 / im; P.fn(t => ic(t) * sc, { color: 'var(--c3)', width: 2, dash: '6 3', n: 1000 }); P.text(P.o.xmax * 0.03, ue * 0.9, 'i (skaliert)', { dx: 8, dy: 2, size: 12, color: 'var(--c3)' }); }
    P.fn(uc, { color: 'var(--c1)', width: 2.8, n: 1000 });
    infoRows($('#elI'), rows);
  }
  draw();
})();

/* ================= 11 Transport ================= */
(function () {
  const c = $('#toC');
  const MO = mkSelect(c, 'Beispiel', [['band', 'Förderband'], ['rohr', 'Rohrleitung / Dusche']], () => { vis(); draw(); });
  const L = mkSlider(c, { label: 'Länge L', min: 0.5, max: 20, step: 0.5, value: 2, unit: 'm' }, draw);
  const V = mkSlider(c, { label: 'Bandgeschwindigkeit v', min: 0.5, max: 20, step: 0.5, value: 10, unit: 'm/s' }, draw);
  const D = mkSlider(c, { label: 'Rohrdurchmesser d', min: 6, max: 30, step: 1, value: 13, unit: 'mm', dec: 0 }, draw);
  const Q = mkSlider(c, { label: 'Volumenstrom', min: 2, max: 20, step: 0.5, value: 9, unit: 'L/min' }, draw);
  function vis() { const b = MO.v === 'band'; V.wrap.classList.toggle('hidden', !b); D.wrap.classList.toggle('hidden', b); Q.wrap.classList.toggle('hidden', b); }
  vis();
  const P = new Plot($('#toP'), { xmin: -1, xmax: 10, ymin: 0, ymax: 1.5, h: 240, ylabel: 'x_e, x_a', ystep: 0.5 });
  function draw() {
    let Tt, rows;
    if (MO.v === 'band') { Tt = L.v / V.v; rows = [['T<sub>t</sub> = L/v', fmt(Tt, 3) + ' s']]; }
    else { const A = Math.PI * (D.v / 1000) ** 2 / 4, q = Q.v / 1000 / 60, v = q / A; Tt = L.v / v; rows = [['Querschnitt A = πd²/4', fmt(A * 1e4, 3) + ' cm²'], ['Fließgeschwindigkeit v = V̇/A', fmt(v, 2) + ' m/s'], ['T<sub>t</sub> = L/v', fmt(Tt, 2) + ' s'], ['Rohrvolumen', fmt(A * L.v * 1000, 2) + ' L']]; }
    const tm = Math.max(2, Math.ceil(Tt * 3)); P.setRange({ xmax: tm, xmin: -tm / 10 }).clear();
    P.step([[0, 1]], { color: 'var(--muted)', dash: '5 4', width: 1.8 }); P.step([[Tt, 1]], { color: 'var(--c1)', width: 2.8 });
    P.arrow(0, 1.25, Tt, 1.25, { both: true, color: 'var(--c2)', head: 6 }); P.text(Tt / 2, 1.25, 'T_t = ' + fmt(Tt, 2) + ' s', { anchor: 'middle', dy: -6, size: 12, color: 'var(--c2)' });
    infoRows($('#toI'), rows.concat([['Grundglied', 'Totzeitglied']]));
  }
  draw();
})();

/* ================= 12 Quiz ================= */
(function () {
  const Q = [
    ['Ein Wasserbehälter ohne Abfluss wird über einen Hahn befüllt. Eingang: Zufluss, Ausgang: Füllhöhe.', ['P', 'I', 'PT1', 'Tt'], 1, 'Der Zufluss bestimmt die Steigung der Füllhöhe: I-Glied mit K<sub>I</sub> = 1/A.'],
    ['Eine Herdplatte mit konstanter Heizleistung erwärmt einen Topf, der Wärme an die Küche abgibt. Eingang: Heizleistung, Ausgang: Topftemperatur.', ['P', 'I', 'PT1', 'Tt'], 2, 'Wärmespeicher mit temperaturabhängigem Verlust: PT1 mit T = mc/(kA).'],
    ['Ein Auto auf einer Rüttelstrecke: Eingang ist die Straßenhöhe, Ausgang die Höhe der Karosserie.', ['PT1', 'PT2', 'I', 'P'], 1, 'Masse + Feder + Dämpfer: PT2-Glied.'],
    ['Ein Förderband transportiert Kies 5 m weit mit 0,5 m/s.', ['P', 'Tt mit 2,5 s', 'Tt mit 10 s', 'PT1 mit T = 10 s'], 2, 'T<sub>t</sub> = L/v = 5/0,5 = 10 s.'],
    ['Ein Kondensator (C = 2 mF) wird mit konstantem Strom geladen. Eingang: Strom, Ausgang: Spannung.', ['P mit K = 2 mF', 'I mit K<sub>I</sub> = 500 1/F', 'PT1 mit T = 2 ms', 'D-Glied'], 1, 'u̇ = i/C → I-Glied, K<sub>I</sub> = 1/C = 500 1/F (= V/(A·s)).'],
    ['Ein RC-Glied mit R = 10 kΩ und C = 100 µF. Wie groß ist T?', ['0,1 s', '1 s', '10 s', '1000 s'], 1, 'T = RC = 10 000 Ω · 0,0001 F = 1 s.'],
    ['Ein Schwungrad (J = 0,5 kg m²) ohne Reibung: Drehmoment → Drehzahl n. K<sub>I</sub> = ?', ['2 1/(kg m²)', '0,318 1/(kg m²)', '3,14 1/(kg m²)', '0,5 1/(kg m²)'], 1, 'K<sub>I</sub> = 1/(2πJ) = 1/(2π·0,5) ≈ 0,318.'],
    ['Eine Masse m = 4 kg mit Reibung b = 2 N·s/m wird mit einer Kraft angeschoben. T = ?', ['0,5 s', '2 s', '8 s', '4 s'], 1, 'T = m/b = 4/2 = 2 s; K<sub>P</sub> = 1/b = 0,5 m/(N·s).'],
    ['Ein Tachogenerator liefert 20 V bei 1000 1/s. Welches Grundglied, welcher Parameter?', ['P, K<sub>P</sub> = 0,02 V·s', 'I, K<sub>I</sub> = 20', 'P, K<sub>P</sub> = 50 1/(V·s)', 'PT1, T = 20 s'], 0, 'Spannung proportional zur Drehzahl: K<sub>P</sub> = 20 V / 1000 1/s = 0,02 V·s.'],
    ['Feder c = 200 N/m, Masse m = 2 kg, Dämpfer b = 40 N·s/m. Welcher Fall?', ['Schwingfall', 'aperiodischer Grenzfall', 'Kriechfall', 'kein PT2'], 1, 'd = b/(2√(mc)) = 40/(2·√400) = 40/40 = 1 → Grenzfall.'],
    ['Ein Raum wird besser isoliert (kA halbiert). Was passiert mit dem PT1-Verhalten der Raumtemperatur?', ['nur T verdoppelt', 'nur K<sub>P</sub> verdoppelt', 'T und K<sub>P</sub> verdoppeln sich', 'nichts'], 2, 'T = mc/(kA) und K<sub>P</sub> = 1/(kA) hängen beide von kA ab.'],
    ['Ein PT1 hat T = 4 min. Nach wie vielen Minuten sind ca. 95 % erreicht?', ['4 min', '8 min', '12 min', '20 min'], 2, '95 % nach 3T = 12 min.'],
    ['Der Wasserstand eines Beckens steigt nach dem Öffnen des Hahns in 10 s um 0,5 m bei 5 L/s Zufluss. K<sub>I</sub> = ?', ['10 1/m²', '0,1 1/m²', '100 1/m²', '1 1/m²'], 0, 'K<sub>I</sub> = Δh/(q·Δt) = 0,5/(0,005·10) = 10 1/m².'],
  ];
  let order = Q.map((_, i) => i).sort(() => Math.random() - .5), idx = 0, sc = 0, n = 0;
  const card = $('#pqCard');
  function show() {
    const [q, opts] = Q[order[idx % Q.length]];
    card.innerHTML = `<div class="q">${q}</div><div class="btns">${opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><div class="fb"></div>`;
    $$('button[data-i]', card).forEach(b => b.onclick = () => {
      const [, , sol, why] = Q[order[idx % Q.length]], ok = +b.dataset.i === sol; n++; if (ok) sc++;
      $$('button[data-i]', card).forEach(x => { x.disabled = true; if (+x.dataset.i === sol) x.className = 'primary'; });
      $('.fb', card).innerHTML = `${ok ? '<span class="ok">Richtig!</span>' : '<span class="bad">Leider falsch.</span>'} ${why} <button id="pqNext" style="margin-left:8px">Weiter</button>`;
      $('#pqNext').onclick = () => { idx++; show(); };
      $('#pqScore').textContent = `Punkte: ${sc} / ${n}`;
    });
  }
  show();
})();

window.addEventListener('load', () => texRender());
