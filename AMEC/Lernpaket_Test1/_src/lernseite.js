/* ===== lernseite.js ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, attrs = {}, html = '') { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; }
function mkSlider(box, cfg, cb) {
  const w = h('label', { class: 'sl' });
  w.innerHTML = `<span class="sl-top"><span>${cfg.label}</span><output></output></span><input type="range" min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${cfg.value}">`;
  box.appendChild(w);
  const inp = w.querySelector('input'), out = w.querySelector('output');
  const upd = () => out.textContent = fmt(+inp.value, cfg.dec ?? 2) + (cfg.unit ? ' ' + cfg.unit : '');
  inp.addEventListener('input', () => { upd(); cb && cb(); }); upd();
  return { get v() { return +inp.value; }, set v(x) { inp.value = x; upd(); }, wrap: w };
}
function mkToggle(box, label, checked, cb) {
  const w = h('label', { class: 'tg' }, `<input type="checkbox" ${checked ? 'checked' : ''}><span>${label}</span>`);
  box.appendChild(w); const i = w.querySelector('input'); i.addEventListener('change', () => cb && cb());
  return { get v() { return i.checked; }, set v(x) { i.checked = x; }, wrap: w };
}
function mkButtons(box, list) {
  const w = h('div', { class: 'btns' }); list.forEach(b => { const e = h('button', {}, b.label); e.onclick = b.fn; if (b.primary) e.className = 'primary'; w.appendChild(e); });
  box.appendChild(w); return w;
}
function mkSelect(box, label, options, cb) {
  const w = h('label', { class: 'tg' }, `<span>${label}</span>`); const s = h('select');
  options.forEach(([v, t]) => s.appendChild(h('option', { value: v }, t))); w.appendChild(s); box.appendChild(w);
  s.addEventListener('change', () => cb && cb()); return { get v() { return s.value; }, set v(x) { s.value = x; }, el: s, wrap: w };
}
function infoRows(el, rows) { el.innerHTML = rows.map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`).join(''); }
/* Vergleichskurven */
function ghostCtl(box, getCurve, redraw) {
  const st = { list: [] };
  mkButtons(box, [{ label: 'Kurve merken', fn: () => { st.list.push(getCurve()); redraw(); } }, { label: 'Vergleich löschen', fn: () => { st.list = []; redraw(); } }]);
  st.draw = P => st.list.forEach((c, i) => { P.path(c.pts, { color: 'var(--ghost)', dash: '6 5', width: 2 }); const [x, y] = c.pts[Math.floor(c.pts.length * 0.82)]; P.text(x, y, c.label, { color: 'var(--muted)', size: 11.5, dy: -6, anchor: 'middle' }); });
  return st;
}
const sampleFn = (f, a, b, n = 500) => { const p = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; p.push([x, f(x)]); } return p; };
const rangeY = (vals, pad = 0.5) => { let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals); return { ymin: Math.floor((lo - pad) * 2) / 2, ymax: Math.ceil((hi + pad) * 2) / 2 }; };

/* ---------- Navigation & Theme ---------- */
(function nav() {
  const nav = $('#nav'), jump = $('#jump'); let grp = '';
  $$('main section').forEach(s => {
    const g = s.dataset.grp; if (g !== grp) { nav.appendChild(h('div', { class: 'grp' }, g)); grp = g; jump.appendChild(h('option', { disabled: '' }, '— ' + g + ' —')); }
    const t = s.querySelector('h2').textContent;
    nav.appendChild(h('a', { href: '#' + s.id }, t)); jump.appendChild(h('option', { value: s.id }, t));
  });
  jump.onchange = () => location.hash = jump.value;
  const links = $$('nav.side a');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); jump.value = e.target.id; } }), { rootMargin: '-30% 0px -65% 0px' });
  $$('main section').forEach(s => io.observe(s));
  $('#theme').onclick = () => {
    const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('amecTheme', r.dataset.theme); } catch (e) { }
  };
  try { const t = localStorage.getItem('amecTheme'); if (t) document.documentElement.dataset.theme = t; } catch (e) { }
})();

/* ================= 1 Regelkreis ================= */
(function () {
  const d = $('#rkDiag');
  const show = s => { d.innerHTML = s ? regelkreisSVG({ x: 'Zimmertemperatur', y: 'Ventilstellung', z: 'Außentemp., Sonne, Fenster offen', stellglied: 'Heizventil', strecke: 'Zimmer' }, { steuerung: true })
    : regelkreisSVG({ w: 'Solltemperatur 21 °C', x: 'Zimmertemperatur', y: 'Ventilstellung', z: 'Außentemp., Sonne, Fenster offen', regler: 'Thermostat', stellglied: 'Heizventil + Heizkörper', strecke: 'Zimmer(luft)', mess: 'Temperaturfühler im Thermostat' });
    $('#rkModeR').className = s ? '' : 'primary'; $('#rkModeS').className = s ? 'primary' : ''; };
  $('#rkModeR').onclick = () => show(false); $('#rkModeS').onclick = () => show(true); show(false);

  const R = ['Führungsgröße w', 'Regelgröße x', 'Stellgröße y', 'Störgröße z', 'Regler', 'Stellglied', 'Regelstrecke', 'Messglied (Sensor)'];
  const RS = ['Stellgröße y', 'Steuergröße („Regel“größe)', 'Störgröße z', 'Stellglied', 'Steuerstrecke', 'kommt nicht vor'];
  const SC = [
    { t: 'Pinguinbecken (Test 2025 B)', reg: true, text: 'Das Pinguinbecken eines Zoos muss gekühlt sein. Besonders die Sonneneinstrahlung beeinflusst die Wassertemperatur. Damit sich die Pinguine wohl fühlen, messen Temperatursensoren die Wassertemperatur und lassen Kühlgeräte stärker oder schwächer kühlen.',
      items: [['gewünschte Wassertemperatur (z. B. 6 °C)', 0], ['tatsächliche Wassertemperatur', 1], ['Kühlleistung', 2], ['Sonneneinstrahlung', 3], ['Lufttemperatur, Körperwärme der Pinguine', 3], ['Steuerelektronik, die Soll- und Istwert vergleicht', 4], ['Kühlgeräte', 5], ['Wasser im Pinguinbecken', 6], ['Temperatursensoren', 7]],
      diag: { w: 'gewünschte Wassertemp. (z. B. 6 °C)', x: 'Wassertemperatur', y: 'Kühlleistung', z: 'Sonneneinstrahlung, Lufttemperatur, Pinguine', regler: 'Steuerelektronik', stellglied: 'Kühlgeräte', strecke: 'Becken(wasser)', mess: 'Temperatursensoren im Wasser' },
      arg: 'Es handelt sich um eine <b>Regelung</b>: Die Regelgröße (Wassertemperatur) wird fortlaufend gemessen, mit dem Sollwert verglichen, und die Kühlleistung wird so angepasst, dass die Abweichung kleiner wird. Die Wassertemperatur wirkt also über Sensor → Regler → Kühlgerät auf sich selbst zurück (geschlossener Wirkungsablauf, negative Rückkopplung). Dadurch werden auch unvorhergesehene Störungen wie stärkere Sonneneinstrahlung ausgeglichen.' },
    { t: 'Körpertemperatur am Weihnachtsmarkt (Test 2025 A)', reg: true, auf: 'Störgrößenaufschaltung: Thermorezeptoren der Haut spüren Wind/Kälte direkt', text: 'Der Mensch muss als gleichwarmes Tier seine Körpertemperatur konstant im Bereich um 36,6 °C halten. Die Bluttemperatur wird von Nervenzellen im Zwischenhirn gemessen. Befindet man sich im Winter am Weihnachtsmarkt, spielt (unter anderem) die Windgeschwindigkeit eine Rolle, wie stark die Anwesenden zittern.',
      items: [['36,6 °C', 0], ['Bluttemperatur im Zwischenhirn', 1], ['Nervenimpulse an die Muskeln (Anreiz zum Zittern)', 2], ['Windgeschwindigkeit', 3], ['Außentemperatur', 3], ['Zwischenhirn (Hypothalamus) als Vergleichsstelle', 4], ['Muskeln (Zittern)', 5], ['Körper / Blut', 6], ['temperaturempfindliche Nervenzellen im Zwischenhirn', 7]],
      diag: { w: '36,6 °C', x: 'Bluttemperatur im Zwischenhirn', y: 'Nervenimpulse (Anreiz zum Zittern)', z: 'Windgeschwindigkeit, Außentemperatur, Bewegung', regler: 'Zwischenhirn', stellglied: 'Muskeln (Zittern)', strecke: 'Körper (Blut)', mess: 'temperaturempfindliche Nervenzellen im Zwischenhirn' },
      arg: '<b>Regelung</b>: Die Bluttemperatur wird ständig gemessen und mit 36,6 °C verglichen; bei Abweichung wird über Nervenimpulse das Zittern (Wärmebildung) verstärkt oder verringert → geschlossener Wirkungsablauf. Zusätzlich gibt es eine <b>Störgrößenaufschaltung</b>: Die Thermorezeptoren der Haut spüren Wind und Kälte direkt, sodass der Körper schon zittert, bevor die Bluttemperatur sinkt (gestrichelte Linie). Darum zittert man bei Wind stärker.' },
    { t: 'Zimmerheizung (Skript S. 2)', reg: true, text: 'Ein Thermostat misst die Zimmertemperatur und verstellt das Heizventil, damit die eingestellten 21 °C gehalten werden. Sonneneinstrahlung, offene Fenster und die Außentemperatur beeinflussen die Zimmertemperatur.',
      items: [['eingestellte 21 °C', 0], ['Zimmertemperatur', 1], ['Ventilstellung', 2], ['offenes Fenster', 3], ['Außentemperatur', 3], ['Thermostat-Elektronik', 4], ['Heizventil mit Heizkörper', 5], ['Zimmer (Luft)', 6], ['Temperaturfühler', 7]],
      diag: { w: '21 °C', x: 'Zimmertemperatur', y: 'Ventilstellung', z: 'Außentemp., Sonne, offenes Fenster', regler: 'Thermostat', stellglied: 'Heizventil + Heizkörper', strecke: 'Zimmer', mess: 'Temperaturfühler' },
      arg: '<b>Regelung</b>, weil die Zimmertemperatur gemessen und zurückgeführt wird; der Thermostat reagiert auf jede Abweichung vom Sollwert, egal welche Störung sie verursacht hat.' },
    { t: 'Tempomat eines LKW (Aufgabe 7)', reg: true, text: 'Der Tempomat eines LKW soll 80 km/h halten. Ein Raddrehzahlsensor liefert die aktuelle Geschwindigkeit, das Steuergerät verändert daraufhin die Einspritzmenge. Steigungen, Gegenwind und Beladung beeinflussen die Geschwindigkeit.',
      items: [['eingestellte 80 km/h', 0], ['aktuelle Geschwindigkeit', 1], ['Einspritzmenge (Liter pro Sekunde)', 2], ['Steigung', 3], ['Gegenwind, Beladung', 3], ['Tempomat-Steuergerät', 4], ['Einspritzanlage / Motor', 5], ['LKW (Fahrzeug)', 6], ['Raddrehzahlsensor (Tacho)', 7]],
      diag: { w: '80 km/h', x: 'Geschwindigkeit', y: 'Einspritzmenge', z: 'Steigung, Gegenwind, Beladung, Reibung', regler: 'Tempomat-Steuergerät', stellglied: 'Einspritzanlage, Motor', strecke: 'LKW', mess: 'Raddrehzahlsensor' },
      arg: '<b>Regelung</b>: Die Geschwindigkeit wird ständig gemessen und mit dem Sollwert verglichen; bei Steigung (v sinkt) wird mehr eingespritzt. Nicht-technische Rückkopplung: z. B. der Fahrer, der bei Nebel den Sollwert verstellt.' },
    { t: 'Dusche – Mensch als Regler (Beispiel 1)', reg: true, text: 'Du stehst unter einer Dusche mit Einhebelmischbatterie und möchtest angenehm warmes Wasser. Du spürst die Temperatur am Kopf und verstellst den Hebel. Dreht jemand im Haus den Wasserhahn auf, ändert sich die Temperatur.',
      items: [['angenehme Wunschtemperatur', 0], ['Wassertemperatur am Kopf', 1], ['Stellung des Mischbatteriehebels', 2], ['jemand dreht anderswo Wasser auf', 3], ['du selbst (Gehirn)', 4], ['Mischbatterie', 5], ['Dusche (Leitung bis zur Brause)', 6], ['Temperatursinn der Haut', 7]],
      diag: { w: 'Wunschtemperatur', x: 'Wassertemp. am Kopf', y: 'Hebelstellung', z: 'Druck-/Temperaturschwankung im Netz', regler: 'du (Gehirn)', stellglied: 'Mischbatterie', strecke: 'Dusche (mit Totzeit!)', mess: 'Temperatursinn der Haut' },
      arg: '<b>Regelung</b> mit dem Menschen als Regler. Wegen des Transportwegs des Wassers enthält die Strecke eine <b>Totzeit</b> – man muss warten, bis eine Hebelverstellung spürbar wird.' },
    { t: 'Autofahrer hält die Spur', reg: true, text: 'Eine Autofahrerin möchte in der Mitte ihres Fahrstreifens bleiben. Sie beobachtet die Position des Autos und lenkt nach. Seitenwind und Spurrillen drücken das Auto zur Seite.',
      items: [['Fahrstreifenmitte', 0], ['tatsächliche seitliche Position', 1], ['Lenkradwinkel', 2], ['Seitenwind', 3], ['Spurrillen', 3], ['Fahrerin (Gehirn)', 4], ['Lenkung (Lenkrad, Lenkgetriebe, Räder)', 5], ['Auto', 6], ['Augen', 7]],
      diag: { w: 'Fahrstreifenmitte', x: 'seitliche Position', y: 'Lenkradwinkel', z: 'Seitenwind, Spurrillen, Kurven', regler: 'Fahrerin (Gehirn)', stellglied: 'Lenkung', strecke: 'Auto', mess: 'Augen' },
      arg: '<b>Regelung</b>: Die Position wird fortlaufend mit den Augen erfasst, mit der Wunschposition verglichen und durch Lenken korrigiert.' },
    { t: 'Toaster mit Drehknopf (Steuerung)', reg: false, roles: RS, text: 'Bei einem einfachen Toaster stellt man mit dem Drehknopf ein, wie lange die Heizdrähte glühen. Wie braun der Toast wird, hängt aber auch davon ab, ob das Brot tiefgekühlt, frisch oder schon trocken ist.',
      items: [['Heizdauer (eingestellt am Drehknopf)', 0], ['Bräunungsgrad des Toasts', 1], ['tiefgekühltes Brot', 2], ['Feuchtigkeit / Brotsorte', 2], ['Heizdrähte', 3], ['Brotscheibe', 4], ['Sensor, der die Bräune misst', 5]],
      diag: { y: 'Heizdauer', x: 'Bräunungsgrad', z: 'Brotsorte, Feuchtigkeit, Anfangstemperatur', stellglied: 'Heizdrähte', strecke: 'Brotscheibe' },
      arg: '<b>Keine Regelung, sondern eine Steuerung</b>: Der Bräunungsgrad wird nicht gemessen und nicht zurückgeführt; der Toaster heizt immer gleich lang – auch wenn das Brot tiefgekühlt ist. Es fehlt der geschlossene Wirkungsablauf. Erst ein Bräunungssensor mit Vergleich zum gewünschten Bräunungsgrad würde daraus eine Regelung machen.' },
  ];
  const sel = $('#scSel'); SC.forEach((s, i) => sel.appendChild(h('option', { value: i }, s.t)));
  let cur, order;
  function load(i) {
    cur = SC[i]; sel.value = i; const roles = cur.roles || R;
    $('#scText').innerHTML = cur.text; $('#scFb').innerHTML = ''; $('#scSol').innerHTML = '';
    order = cur.items.map((_, k) => k).sort(() => Math.random() - .5);
    $('#scTable').innerHTML = '<tr><th>Begriff aus dem Text</th><th>Rolle im Blockschaltbild</th><th></th></tr>' + order.map(k => `<tr data-k="${k}"><td>${cur.items[k][0]}</td><td><select><option value="">– wählen –</option>${roles.map((r, j) => `<option value="${j}">${r}</option>`).join('')}</select></td><td class="mk"></td></tr>`).join('');
    $('#scRegWrap').innerHTML = `<label class="tg">Handelt es sich um eine Regelung? <select id="scReg"><option value="">– wählen –</option><option value="1">Ja, Regelung</option><option value="0">Nein, Steuerung</option></select></label>`;
  }
  sel.onchange = () => load(+sel.value);
  $('#scRand').onclick = () => load(Math.floor(Math.random() * SC.length));
  $('#scCheck').onclick = () => {
    let ok = 0; $$('#scTable tr[data-k]').forEach(tr => { const k = +tr.dataset.k, v = tr.querySelector('select').value, good = v !== '' && +v === cur.items[k][1]; if (good) ok++; tr.querySelector('.mk').innerHTML = v === '' ? '' : good ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'; });
    const r = $('#scReg').value, rg = r !== '' && (r === '1') === cur.reg;
    $('#scFb').innerHTML = `${ok} von ${cur.items.length} Zuordnungen richtig. Regelung/Steuerung: ${r === '' ? '–' : rg ? '<span class="ok">richtig</span>' : '<span class="bad">falsch</span>'}.`;
  };
  $('#scSolve').onclick = () => {
    $$('#scTable tr[data-k]').forEach(tr => { tr.querySelector('select').value = cur.items[+tr.dataset.k][1]; tr.querySelector('.mk').innerHTML = ''; });
    $('#scReg').value = cur.reg ? '1' : '0';
    $('#scSol').innerHTML = `<div style="margin:12px 0">${regelkreisSVG(cur.diag, { steuerung: !cur.reg, aufschaltung: cur.auf })}</div><div class="merk">${cur.arg}${cur.reg ? ' Die Regeldifferenz ist immer \\(e = w - x\\).' : ''}</div>`;
    texRender($('#scSol'));
  };
  load(0);
})();

/* ================= 2 Rückkopplung ================= */
(function () {
  const c = $('#rkSimC');
  const K = mkSlider(c, { label: 'Rückkopplungsstärke k', min: -1, max: 0.5, step: 0.05, value: -0.4, unit: '1/s' }, draw);
  const X0 = mkSlider(c, { label: 'Startwert x(0)', min: 0.5, max: 3, step: 0.5, value: 2 }, draw);
  const P = new Plot($('#rkSimP'), { xmin: 0, xmax: 10, ymin: 0, ymax: 8, ylabel: 'x', h: 260 });
  function draw() {
    P.clear(); const k = K.v, x0 = X0.v;
    P.fn(t => x0 * Math.exp(k * t), { color: k > 0 ? 'var(--c2)' : k < 0 ? 'var(--c3)' : 'var(--c1)', width: 2.6 });
    const kind = k > 0 ? '<span style="color:var(--c2)">positive Rückkopplung – x wächst immer schneller</span>' : k < 0 ? '<span style="color:var(--c3)">negative Rückkopplung – x baut sich ab, stabilisiert sich</span>' : 'keine Rückkopplung – x bleibt konstant';
    infoRows($('#rkSimI'), [['Änderungsrate', `ẋ = ${fmt(k)} · x`], ['Art', kind]]);
  }
  draw();
  const Q = [
    ['Lagerfeuer: Je heißer das Feuer, desto besser trocknet und entzündet sich das Holz, desto heißer wird das Feuer.', 'pos', 'Die Temperatur des Feuers verstärkt sich über das bessere Brennen des Holzes selbst.'],
    ['Lagerfeuer: Je stärker das Feuer brennt, desto schneller ist das Holz verbraucht, desto schwächer wird das Feuer.', 'neg', 'Die Brennstärke reduziert über den Brennstoffverbrauch sich selbst.'],
    ['Auto: Je größer v, desto größer der Luftwiderstand. Bei größerem Luftwiderstand ist der Treibstoffverbrauch für die Strecke größer.', 'keine', 'Nur eine Wirkungskette v → Luftwiderstand → Verbrauch. Der Verbrauch wirkt nicht auf v zurück.'],
    ['Kontoguthaben: Je mehr Geld am Konto, desto mehr Zinsen, desto mehr Geld am Konto.', 'pos', 'Zinseszins: das Guthaben verstärkt sich selbst.'],
    ['Schwitzen: Wird dem Körper zu heiß, schwitzt er; die Verdunstung kühlt den Körper.', 'neg', 'Die Körpertemperatur bremst über das Schwitzen ihr eigenes Ansteigen.'],
    ['Eis-Albedo: Es wird wärmer, Eis schmilzt, dunklere Flächen absorbieren mehr Sonnenlicht, es wird noch wärmer.', 'pos', 'Die Temperatur verstärkt sich über die geringere Rückstrahlung selbst.'],
    ['Stefan-Boltzmann: Je höher die Temperatur eines Körpers, desto mehr Wärmestrahlung sendet er aus.', 'neg', 'Mehr Abstrahlung kühlt – die Temperatur bremst ihr eigenes Anwachsen.'],
    ['Pflanzen: Höhere CO₂-Konzentration lässt Pflanzen besser wachsen, die der Atmosphäre CO₂ entziehen.', 'neg', 'Die CO₂-Konzentration reduziert über das Pflanzenwachstum sich selbst.'],
    ['Börse: Fallende Kurse verunsichern Anleger, die verkaufen, wodurch die Kurse weiter fallen.', 'pos', 'Der Kursverfall verstärkt sich selbst (Panik).'],
    ['Markt: Sinkt die Nachfrage, fallen die Preise, wodurch die Nachfrage wieder steigt.', 'neg', 'Der Preis pendelt sich auf einen neuen Wert ein.'],
    ['Mikrowelle (reines Wasser): Wärmeres Wasser absorbiert die Mikrowellen schlechter.', 'neg', 'Die Temperatur bremst über die geringere Absorption ihr eigenes Ansteigen.'],
    ['Mikrowelle mit Salz/Eis: Wärmere Stellen absorbieren mehr Strahlung.', 'pos', 'Heiße Stellen werden immer heißer (Hot Spots).'],
    ['Füchse und Hasen: Mehr Füchse fressen mehr Hasen, dadurch gibt es weniger Futter und weniger überlebende Füchslein.', 'neg', 'Die Fuchszahl begrenzt über das Nahrungsangebot sich selbst.'],
    ['Lernen: Je mehr ich lerne, desto bessere Noten bekomme ich, desto mehr Taschengeld bekomme ich.', 'keine', 'Wirkungskette – das Taschengeld wirkt (laut Text) nicht auf das Lernen zurück.'],
    ['Blutdruck: Hoher bzw. steigender Blutdruck senkt die Herzfrequenz und erweitert die Gefäße.', 'neg', 'Barorezeptoren: der Blutdruck reduziert sich selbst.'],
    ['Wasserdampf: Steigt die Temperatur, enthält die Atmosphäre mehr Wasserdampf (ein Treibhausgas).', 'pos', 'Mehr Treibhausgas → noch wärmer.'],
    ['Regen: Je stärker es regnet, desto höher steigt der Fluss, desto mehr Häuser werden überflutet.', 'keine', 'Kette Regen → Pegel → Überflutung; nichts wirkt zurück auf den Regen.'],
  ];
  let idx = 0, score = 0, n = 0, order = Q.map((_, i) => i).sort(() => Math.random() - .5);
  const card = $('#rqCard');
  function show() {
    const [q] = Q[order[idx % Q.length]];
    card.innerHTML = `<div class="q">${q}</div><div class="btns"><button data-a="pos">positive Rückkopplung</button><button data-a="neg">negative Rückkopplung</button><button data-a="keine">keine Rückkopplung</button></div><div class="fb"></div>`;
    $$('button', card).forEach(b => b.onclick = () => answer(b.dataset.a));
  }
  function answer(a) {
    const [, sol, why] = Q[order[idx % Q.length]], ok = a === sol; n++; if (ok) score++;
    const name = { pos: 'positive Rückkopplung', neg: 'negative Rückkopplung', keine: 'keine Rückkopplung' }[sol];
    $('.fb', card).innerHTML = `${ok ? '<span class="ok">Richtig!</span>' : '<span class="bad">Leider falsch.</span>'} Lösung: <b>${name}</b>. ${why} <button id="rqNext" class="primary" style="margin-left:8px">Weiter</button>`;
    $$('button[data-a]', card).forEach(b => b.disabled = true);
    $('#rqNext').onclick = () => { idx++; show(); };
    $('#rqScore').textContent = `Punkte: ${score} / ${n}`;
  }
  show();
})();

/* ================= 3 Regelgüte ================= */
(function () {
  const c = $('#gC');
  const D = mkSlider(c, { label: 'Dämpfung d', min: 0.05, max: 3, step: 0.05, value: 0.15 }, draw);
  const T = mkSlider(c, { label: 'Zeitkonstante T', min: 0.2, max: 2, step: 0.1, value: 0.5, unit: 's' }, draw);
  const band = mkToggle(c, 'Toleranzband ±5 %', true, draw);
  const abb = mkToggle(c, 'Abb. 1 aus dem Skript einblenden', false, draw);
  mkButtons(c, [{ label: 'schwingend', fn: () => { D.v = 0.15; draw(); } }, { label: 'gut', fn: () => { D.v = 0.8; draw(); } }, { label: 'träge', fn: () => { D.v = 2.5; draw(); } }]);
  const P = new Plot($('#gP'), { xmin: -0.5, xmax: 10, ymin: 0, ymax: 2, ylabel: 'x', h: 300 });
  function draw() {
    P.clear(); const u = pt2unit(T.v, D.v);
    if (band.v) P.band(0.95, 1.05);
    P.step([[0, 1]], { color: 'var(--ink)', width: 2 }); P.text(-0.45, 1, 'w', { dy: -6, italic: true });
    if (abb.v) { [[0.15, 'var(--c1)'], [1, 'var(--c5)'], [3.2, 'var(--c2)']].forEach(([d, col]) => P.fn(pt2unit(0.5, d).h, { color: col, width: 1.6, dash: '4 4', from: 0 })); }
    P.fn(u.h, { color: 'var(--c4)', width: 2.8, from: 0 });
    let peak = 0, tp = 0, ts = 0; const pts = sampleFn(u.h, 0, 60, 6000);
    pts.forEach(([t, y]) => { if (y > peak) { peak = y; tp = t; } if (Math.abs(y - 1) > 0.05) ts = t; });
    infoRows($('#gI'), [['Fall', u.kind === 'schwing' ? 'Schwingfall (d < 1)' : u.kind === 'grenz' ? 'aperiodischer Grenzfall (d = 1)' : 'Kriechfall (d > 1)'],
      ['Überschwingweite', peak > 1.0005 ? fmt((peak - 1) * 100, 1) + ' % (bei t ≈ ' + fmt(tp, 2) + ' s)' : 'keine'],
      ['Ausregelzeit (dauerhaft im ±5 %-Band)', '≈ ' + fmt(ts, 2) + ' s']]);
  }
  draw();
})();

/* ================= 4 P ================= */
(function () {
  const c = $('#pC');
  const K = mkSlider(c, { label: 'K<sub>P</sub>', min: -2, max: 3, step: 0.1, value: 1.5 }, draw);
  const XE = mkSlider(c, { label: 'Sprunghöhe x̂<sub>e</sub>', min: -2, max: 2, step: 0.5, value: 1 }, draw);
  const P = new Plot($('#pP'), { xmin: -2, xmax: 8, ymin: -1, ymax: 4, h: 280, ylabel: 'x_e, x_a' });
  const G = ghostCtl(c, () => ({ pts: [[-2, 0], [0, 0], [0, K.v * XE.v], [8, K.v * XE.v]], label: 'K_P=' + fmt(K.v) }), draw);
  function draw() {
    P.setRange(rangeY([K.v * XE.v, XE.v, 2, ...G.list.flatMap(c => c.pts.map(p => p[1]))])).clear(); G.draw(P);
    P.step([[0, XE.v]], { color: 'var(--muted)', dash: '5 4', width: 1.8 });
    P.step([[0, K.v * XE.v]], { color: 'var(--c1)', width: 2.8 });
    P.legend([{ label: 'x_e', color: 'var(--muted)', dash: '5 4' }, { label: 'x_a', color: 'var(--c1)' }]);
    infoRows($('#pI'), [['x<sub>a</sub> = K<sub>P</sub> · x<sub>e</sub>', `${fmt(K.v)} · ${fmt(XE.v)} = ${fmt(K.v * XE.v)}`], ['Verzögerung', 'keine – springt sofort']]);
  }
  draw();
})();

/* ================= 5 I ================= */
(function () {
  const c = $('#iC');
  const K = mkSlider(c, { label: 'K<sub>I</sub>', min: 0.1, max: 2, step: 0.05, value: 0.5, unit: '1/s' }, draw);
  const XE = mkSlider(c, { label: 'Sprunghöhe x̂<sub>e</sub>', min: -2, max: 2, step: 0.5, value: 1 }, draw);
  const X0 = mkSlider(c, { label: 'Vorzustand x<sub>a</sub>(0)', min: -2, max: 3, step: 0.5, value: 0 }, draw);
  const tri = mkToggle(c, 'Steigungsdreieck / T<sub>I</sub>', true, draw);
  const f = () => t => t < 0 ? X0.v : X0.v + K.v * XE.v * t;
  const G = ghostCtl(c, () => ({ pts: sampleFn(f(), -1, 10, 50), label: 'K_I=' + fmt(K.v) }), draw);
  const P = new Plot($('#iP'), { xmin: -1, xmax: 10, ymin: -2, ymax: 6, h: 300, ylabel: 'x_e, x_a' });
  function draw() {
    P.clear(); G.draw(P); const k = K.v, xe = XE.v, x0 = X0.v, TI = 1 / k;
    P.step([[0, xe]], { color: 'var(--muted)', dash: '5 4', width: 1.8 });
    P.fn(f(), { color: 'var(--c1)', width: 2.8 });
    if (tri.v && xe !== 0) {
      P.line(0, x0, TI, x0, { color: 'var(--c2)', width: 1.6, dash: '4 3' }); P.line(TI, x0, TI, x0 + k * xe * TI, { color: 'var(--c2)', width: 1.6, dash: '4 3' });
      P.text(TI / 2, x0, 'T_I = 1/K_I = ' + fmt(TI) + ' s', { anchor: 'middle', dy: xe > 0 ? 16 : -8, color: 'var(--c2)', size: 12 });
      P.text(TI, x0 + xe / 2, 'Δx_a = ' + fmt(xe), { dx: 6, color: 'var(--c2)', size: 12 });
    }
    P.legend([{ label: 'x_e', color: 'var(--muted)', dash: '5 4' }, { label: 'x_a', color: 'var(--c1)' }]);
    infoRows($('#iI'), [['Steigung = K<sub>I</sub> · x̂<sub>e</sub>', fmt(k * xe, 3) + ' 1/s'], ['x<sub>a</sub>(t)', `${fmt(x0)} + ${fmt(k * xe, 3)} · t`], ['T<sub>I</sub> = 1/K<sub>I</sub>', fmt(TI) + ' s'], ['x<sub>a</sub>(5 s)', fmt(x0 + k * xe * 5)]]);
  }
  draw();
})();

/* ================= 6 I mit Verlust ================= */
(function () {
  $('#verlustBlk').innerHTML = `<svg class="rk" viewBox="0 0 640 150">
   <line x1="10" y1="50" x2="140" y2="50" class="rl"/><polygon class="rh" points="140,50 131,46 131,54"/>
   <text x="60" y="40" class="rt" text-anchor="middle">Zufluss <tspan font-style="italic">x</tspan><tspan baseline-shift="sub" font-size="72%">e</tspan></text>
   <circle cx="150" cy="50" r="10" class="rc"/><text x="140" y="80" class="rt">−</text>
   <line x1="160" y1="50" x2="270" y2="50" class="rl"/><polygon class="rh" points="270,50 261,46 261,54"/><text x="215" y="40" class="rt" text-anchor="middle">Netto-Zufluss</text>
   <rect x="270" y="28" width="90" height="44" class="rb"/><path d="M280,64 L352,36" class="rl"/><text x="315" y="92" class="rt" text-anchor="middle">K<tspan baseline-shift="sub" font-size="72%">I</tspan> = 1/A</text>
   <line x1="360" y1="50" x2="620" y2="50" class="rl"/><polygon class="rh" points="620,50 611,46 611,54"/><text x="560" y="40" class="rt" text-anchor="middle">Füllhöhe <tspan font-style="italic">x</tspan><tspan baseline-shift="sub" font-size="72%">a</tspan></text>
   <circle cx="470" cy="50" r="3.5" class="rdot"/><polyline points="470,50 470,120 380,120" class="rl"/><polygon class="rh" points="370,120 379,116 379,124"/>
   <rect x="280" y="100" width="90" height="40" class="rb"/><text x="325" y="125" class="rt" text-anchor="middle">K<tspan baseline-shift="sub" font-size="72%">L</tspan> (Loch)</text>
   <polyline points="280,120 150,120 150,62" class="rl"/><polygon class="rh" points="150,60 146,69 154,69"/><text x="215" y="114" class="rt" text-anchor="middle">Abfluss</text></svg>`;
  const c = $('#vC');
  const A = mkSlider(c, { label: 'Grundfläche A', min: 0.5, max: 4, step: 0.1, value: 2, unit: 'm²' }, draw);
  const KL = mkSlider(c, { label: 'Loch-Faktor K<sub>L</sub>', min: 0.1, max: 2, step: 0.05, value: 0.5, unit: 'm²/s' }, draw);
  const XE = mkSlider(c, { label: 'Zufluss x<sub>e</sub>', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'm³/s' }, draw);
  const ideal = mkToggle(c, 'ohne Loch (reines I-Glied) zeigen', true, draw);
  const P = new Plot($('#vP'), { xmin: -1, xmax: 20, ymin: 0, ymax: 8, h: 300, ylabel: 'x_a in m' });
  function draw() {
    const T = A.v / KL.v, K = 1 / KL.v, end = K * XE.v; P.setRange({ ymax: Math.max(4, Math.ceil(end + 1)) }).clear();
    if (ideal.v) P.fn(t => t < 0 ? 0 : XE.v / A.v * t, { color: 'var(--ghost)', width: 2, dash: '6 5' });
    P.hline(end, { color: 'var(--c2)', width: 1.4, dash: '5 4' }); P.text(19.5, end, 'Endhöhe K_P·x_e', { anchor: 'end', dy: -6, color: 'var(--c2)', size: 12 });
    P.line(0, 0, T, end, { color: 'var(--c5)', width: 1.4 }); P.vline(T, { color: 'var(--c5)', width: 1, dash: '3 3', to: end });
    P.fn(t => t < 0 ? 0 : end * (1 - Math.exp(-t / T)), { color: 'var(--c1)', width: 2.8 });
    infoRows($('#vI'), [['T = A / K<sub>L</sub>', fmt(T) + ' s'], ['K<sub>P</sub> = 1 / K<sub>L</sub>', fmt(K) + ' s/m²'], ['Endhöhe (Zufluss = Abfluss)', fmt(end) + ' m'], ['Anfangssteigung = x<sub>e</sub>/A (wie ohne Loch)', fmt(XE.v / A.v, 3) + ' m/s']]);
  }
  draw();
})();

/* ================= 7 PT1 ================= */
(function () {
  const c = $('#t1C');
  const K = mkSlider(c, { label: 'K<sub>P</sub>', min: 0.1, max: 3, step: 0.05, value: 1.5 }, draw);
  const T = mkSlider(c, { label: 'Zeitkonstante T', min: 0.1, max: 5, step: 0.1, value: 1, unit: 's' }, draw);
  const XE = mkSlider(c, { label: 'Sprunghöhe x̂<sub>e</sub>', min: -2, max: 2, step: 0.5, value: 1 }, draw);
  const X0 = mkSlider(c, { label: 'Anfangswert x<sub>a</sub>(0)', min: -2, max: 4, step: 0.5, value: 0 }, draw);
  const TM = mkSlider(c, { label: 'Zeitachse bis', min: 5, max: 30, step: 1, value: 8, unit: 's' }, draw);
  const tg = mkToggle(c, 'Tangente in t = 0', true, draw), as = mkToggle(c, 'Asymptote (Endwert)', true, draw);
  const m63 = mkToggle(c, '63 %-Marke bei t = T', true, draw), m5 = mkToggle(c, '5T-Marke (≈ 99 %)', false, draw), xin = mkToggle(c, 'Eingangssignal zeigen', true, draw);
  const f = () => { const e = K.v * XE.v, x0 = X0.v, Tv = T.v; return t => t < 0 ? x0 : e + (x0 - e) * Math.exp(-t / Tv); };
  const G = ghostCtl(c, () => ({ pts: sampleFn(f(), -1, 30, 600), label: `K_P=${fmt(K.v)}, T=${fmt(T.v)}` }), draw);
  const P = new Plot($('#t1P'), { xmin: -1, xmax: 8, ymin: -1, ymax: 3, h: 330, ylabel: 'x_e, x_a' });
  function draw() {
    const e = K.v * XE.v, x0 = X0.v, Tv = T.v;
    P.setRange(Object.assign({ xmax: TM.v, xmin: -TM.v / 10 }, rangeY([e, x0, XE.v, 1.5, ...G.list.flatMap(c => c.pts.map(p => p[1]))]))).clear(); G.draw(P);
    if (xin.v) P.step([[0, XE.v]], { color: 'var(--muted)', dash: '5 4', width: 1.8 });
    if (as.v) { P.hline(e, { color: 'var(--c2)', width: 1.4, dash: '6 4' }); P.text(TM.v * 0.98, e, 'Asymptote K_P·x̂_e = ' + fmt(e), { anchor: 'end', dy: e >= x0 ? -7 : 16, color: 'var(--c2)', size: 12 }); }
    if (tg.v) { P.line(0, x0, Tv, e, { color: 'var(--c5)', width: 1.6 }); P.line(Tv, e, Tv, P.o.ymin, { color: 'var(--c5)', width: 1, dash: '3 3' }); P.text(Tv, P.o.ymin, 'T', { dy: -4, dx: 4, color: 'var(--c5)', italic: true }); P.dot(Tv, e, { color: 'var(--c5)', r: 3.5 }); }
    if (m63.v) { const y = f()(Tv); P.line(-1, y, Tv, y, { color: 'var(--c3)', width: 1, dash: '3 3' }); P.dot(Tv, y, { color: 'var(--c3)' }); P.text(Tv, y, '63 %', { dx: 6, dy: e >= x0 ? 14 : -6, color: 'var(--c3)', size: 12 }); }
    if (m5.v) { const y = f()(5 * Tv); P.vline(5 * Tv, { color: 'var(--c4)', width: 1, dash: '3 3' }); P.dot(5 * Tv, y, { color: 'var(--c4)' }); P.text(5 * Tv, y, '5T: 99 %', { dx: 5, dy: 16, color: 'var(--c4)', size: 12 }); }
    P.fn(f(), { color: 'var(--c1)', width: 2.8 });
    infoRows($('#t1I'), [['Endwert K<sub>P</sub>·x̂<sub>e</sub>', fmt(e)], ['Anfangssteigung (K<sub>P</sub>x̂<sub>e</sub> − x<sub>a</sub>(0))/T', fmt((e - x0) / Tv, 3) + ' 1/s'],
      ['x<sub>a</sub>(T) = x<sub>a</sub>(0) + 0,632·(Endwert − x<sub>a</sub>(0))', fmt(f()(Tv), 3)], ['x<sub>a</sub>(t)', `${fmt(e)} ${x0 - e >= 0 ? '+' : '−'} ${fmt(Math.abs(x0 - e))} · e<sup>−t/${fmt(Tv)}</sup>`]]);
  }
  draw();
})();

/* ================= 8 PT2 ================= */
(function () {
  const c = $('#t2C');
  const K = mkSlider(c, { label: 'K<sub>P</sub>', min: 0.2, max: 3, step: 0.1, value: 1 }, draw);
  const T = mkSlider(c, { label: 'Zeitkonstante T', min: 0.1, max: 3, step: 0.05, value: 1, unit: 's' }, draw);
  const D = mkSlider(c, { label: 'Dämpfung d', min: 0.05, max: 3, step: 0.05, value: 0.3 }, draw);
  const XE = mkSlider(c, { label: 'Sprunghöhe x̂<sub>e</sub>', min: -2, max: 2, step: 0.5, value: 1 }, draw);
  const TM = mkSlider(c, { label: 'Zeitachse bis', min: 5, max: 60, step: 1, value: 15, unit: 's' }, draw);
  const as = mkToggle(c, 'Asymptote', true, draw), hk = mkToggle(c, 'Hüllkurven (Schwingfall)', true, draw), wt = mkToggle(c, 'Wendetangente T<sub>u</sub>, T<sub>g</sub> (d ≥ 1)', true, draw);
  const ch = mkToggle(c, 'Ersatz: 2 PT1 in Reihe (Kriechfall)', false, draw), cmp = mkToggle(c, 'PT1 mit gleichem K<sub>P</sub>, T zum Vergleich', false, draw);
  const f = () => { const u = pt2unit(T.v, D.v), A = K.v * XE.v; return t => A * u.h(t); };
  const G = ghostCtl(c, () => ({ pts: sampleFn(f(), -1, 60, 1200), label: `d=${fmt(D.v)}, T=${fmt(T.v)}` }), draw);
  const P = new Plot($('#t2P'), { xmin: -1, xmax: 15, ymin: -1, ymax: 3, h: 340, ylabel: 'x_a' });
  function draw() {
    const u = pt2unit(T.v, D.v), A = K.v * XE.v, d = D.v, Tv = T.v;
    const peak = u.kind === 'schwing' ? A * (1 + Math.exp(-d * Math.PI / u.s)) : A;
    P.setRange(Object.assign({ xmax: TM.v, xmin: -TM.v / 15 }, rangeY([A, peak, XE.v, ...G.list.flatMap(c => c.pts.map(p => p[1]))], 0.3))).clear(); G.draw(P);
    P.step([[0, XE.v]], { color: 'var(--muted)', dash: '5 4', width: 1.6 });
    if (as.v) P.hline(A, { color: 'var(--c2)', width: 1.4, dash: '6 4' });
    if (cmp.v) P.fn(t => t < 0 ? 0 : A * (1 - Math.exp(-t / Tv)), { color: 'var(--c6)', width: 2, dash: '2 4' });
    const rows = [];
    if (u.kind === 'schwing') {
      if (hk.v) { P.fn(t => A * (1 + Math.exp(-d * t / Tv) / u.s), { color: 'var(--c4)', width: 1.2, dash: '4 4', from: 0 }); P.fn(t => A * (1 - Math.exp(-d * t / Tv) / u.s), { color: 'var(--c4)', width: 1.2, dash: '4 4', from: 0 }); }
      const tp = Math.PI / u.wd; P.dot(tp, peak, { color: 'var(--c2)' }); P.text(tp, peak, 'Überschwingen ' + fmt(Math.exp(-d * Math.PI / u.s) * 100, 1) + ' %', { dx: 8, dy: A >= 0 ? -4 : 14, color: 'var(--c2)', size: 12 });
      rows.push(['Fall', '<span class="badge">Schwingfall (d < 1)</span>'], ['Überschwingweite e<sup>−dπ/√(1−d²)</sup>', fmt(Math.exp(-d * Math.PI / u.s) * 100, 1) + ' %'], ['Zeitpunkt des Maximums π/ω<sub>d</sub>', fmt(tp, 2) + ' s'], ['Schwingungsdauer 2π/ω<sub>d</sub>', fmt(2 * Math.PI / u.wd, 2) + ' s']);
    } else {
      const W = wendetangente(u);
      if (wt.v && W) {
        const tw = W.tw, hw = A * W.hw, sw = A * W.sw;
        P.line(W.Tu - 0.15 * W.Tg, -0.15 * A, W.Tu + 1.12 * W.Tg, 1.12 * A, { color: 'var(--c5)', width: 1.6 });
        P.dot(tw, hw, { color: 'var(--c5)' });
        P.vline(W.Tu + W.Tg, { color: 'var(--c5)', width: 1, dash: '3 3', from: 0, to: A });
        const yA = A >= 0 ? P.o.ymin + (0 - P.o.ymin) * 0.45 : P.o.ymax * 0.45;
        P.arrow(0, yA, W.Tu, yA, { both: true, color: 'var(--c5)', head: 6, top: true });
        P.arrow(W.Tu, yA, W.Tu + W.Tg, yA, { both: true, color: 'var(--c5)', head: 6, top: true });
        P.text(W.Tu / 2, yA, 'T_u', { anchor: 'middle', dy: -5, color: 'var(--c5)', size: 12 }); P.text(W.Tu + W.Tg / 2, yA, 'T_g', { anchor: 'middle', dy: -5, color: 'var(--c5)', size: 12 });
        rows.push(['Wendepunkt', `t = ${fmt(tw, 2)} s`], ['Verzugszeit T<sub>u</sub>', fmt(W.Tu, 2) + ' s'], ['Ausgleichszeit T<sub>g</sub>', fmt(W.Tg, 2) + ' s'], ['T<sub>u</sub>/T<sub>g</sub> (klein = gut regelbar)', fmt(W.Tu / W.Tg, 3)]);
      }
      if (u.kind === 'kriech') {
        rows.unshift(['Fall', '<span class="badge">Kriechfall (d > 1)</span>'], ['Ersatz-PT1: T<sub>1</sub>, T<sub>2</sub> = T(d ± √(d²−1))', `${fmt(u.T1, 2)} s und ${fmt(u.T2, 2)} s`]);
        if (ch.v) { P.fn(t => t < 0 ? 0 : A * (1 - Math.exp(-t / u.T1)), { color: 'var(--c3)', width: 1.6, dash: '5 4' }); P.text(TM.v * 0.6, A * (1 - Math.exp(-TM.v * 0.6 / u.T1)), 'PT1 mit T_1', { color: 'var(--c3)', size: 12, dy: 16 }); }
      } else rows.unshift(['Fall', '<span class="badge">aperiodischer Grenzfall (d = 1)</span>']);
    }
    P.fn(f(), { color: 'var(--c1)', width: 2.8, n: 1200 });
    rows.push(['Endwert K<sub>P</sub>·x̂<sub>e</sub>', fmt(A)], ['Anfangssteigung', '0']);
    infoRows($('#t2I'), rows);
  }
  draw();
})();

/* ================= 9 Tt ================= */
(function () {
  const c = $('#ttC');
  const TT = mkSlider(c, { label: 'Totzeit T<sub>t</sub>', min: 0, max: 5, step: 0.1, value: 2, unit: 's' }, draw);
  const XE = mkSlider(c, { label: 'Höhe x̂<sub>e</sub>', min: -2, max: 2, step: 0.5, value: 1.5 }, draw);
  const F = mkSelect(c, 'Eingangsform', [['step', 'Sprung'], ['pulse', 'Rechteckpuls (2 s)'], ['ramp', 'Rampe'], ['sin', 'Sinus']], draw);
  const P = new Plot($('#ttP'), { xmin: -1, xmax: 12, ymin: -2, ymax: 3, h: 300, ylabel: 'x_e, x_a' });
  const inp = () => { const a = XE.v; return { step: t => t < 0 ? 0 : a, pulse: t => t >= 0 && t < 2 ? a : 0, ramp: t => t < 0 ? 0 : a * t / 4, sin: t => t < 0 ? 0 : a * Math.sin(t * 1.2) }[F.v]; };
  function draw() {
    P.setRange(rangeY([XE.v, F.v === 'sin' ? -XE.v : 0, F.v === 'ramp' ? XE.v * 3 : 0])).clear(); const x = inp(), tt = TT.v;
    P.fn(x, { color: 'var(--muted)', dash: '5 4', width: 2, n: 1500 });
    P.fn(t => x(t - tt), { color: 'var(--c1)', width: 2.8, n: 1500 });
    const yA = (P.o.ymax) * 0.85; if (tt > 0) { P.arrow(0, yA, tt, yA, { both: true, color: 'var(--c2)', head: 6 }); P.text(tt / 2, yA, 'T_t = ' + fmt(tt) + ' s', { anchor: 'middle', dy: -6, color: 'var(--c2)', size: 12 }); }
    P.legend([{ label: 'x_e', color: 'var(--muted)', dash: '5 4' }, { label: 'x_a', color: 'var(--c1)' }], { y: P.o.padT + 30 });
    infoRows($('#ttI'), [['x<sub>a</sub>(t)', `x<sub>e</sub>(t − ${fmt(tt)} s)`], ['Form', 'bleibt exakt gleich – nur verschoben']]);
  }
  draw();
})();

/* ================= 10 D / DT1 ================= */
(function () {
  const c = $('#dC');
  const KD = mkSlider(c, { label: 'K<sub>D</sub>', min: 0.2, max: 3, step: 0.1, value: 1, unit: 's' }, draw);
  const T = mkSlider(c, { label: 'T (DT1)', min: 0.05, max: 3, step: 0.05, value: 0.5, unit: 's' }, draw);
  const F = mkSelect(c, 'Eingang', [['step', 'Einheitssprung'], ['ramp', 'Rampe (Steigung 0,5/s)'], ['pulse', 'Rechteckpuls (0 … 3 s)']], draw);
  const ideal = mkToggle(c, 'ideales D-Glied zeigen', true, draw), ar = mkToggle(c, 'Fläche unter DT1 schattieren', true, draw);
  const P = new Plot($('#dP'), { xmin: -1, xmax: 8, ymin: -3, ymax: 5, h: 300, ylabel: 'x_e, x_a' });
  function draw() {
    P.clear(); const kd = KD.v, Tv = T.v;
    const xe = { step: t => t < 0 ? 0 : 1, ramp: t => t < 0 ? 0 : 0.5 * t, pulse: t => t >= 0 && t < 3 ? 1 : 0 }[F.v];
    P.fn(xe, { color: 'var(--muted)', dash: '5 4', width: 1.8, n: 1200 });
    let dt1;
    if (F.v === 'ramp') dt1 = t => t < 0 ? 0 : kd * 0.5 * (1 - Math.exp(-t / Tv));
    else { const r = t => t < 0 ? 0 : kd / Tv * Math.exp(-t / Tv); dt1 = F.v === 'step' ? r : t => r(t) - r(t - 3); }
    if (ar.v && F.v !== 'ramp') P.area(dt1, 0, F.v === 'pulse' ? 2.999 : 8, { fill: 'var(--c1)', opacity: 0.15 });
    if (ideal.v) {
      if (F.v === 'ramp') P.step([[0, 0.5 * kd]], { color: 'var(--c2)', width: 2, dash: '7 4' });
      else { P.arrow(0, 0, 0, 4.6, { color: 'var(--c2)', width: 2.2 }); P.text(0, 4.6, 'ideal: δ-Impuls (∞)', { dx: 8, dy: 4, color: 'var(--c2)', size: 12 }); if (F.v === 'pulse') P.arrow(3, 0, 3, -2.8, { color: 'var(--c2)', width: 2.2 }); }
    }
    P.fn(dt1, { color: 'var(--c1)', width: 2.8, n: 1500 });
    infoRows($('#dI'), F.v === 'ramp' ? [['D-Glied: x<sub>a</sub> = K<sub>D</sub>·Steigung', fmt(0.5 * kd)], ['DT1 nähert sich diesem Wert mit T', fmt(Tv) + ' s']]
      : [['DT1-Startwert K<sub>D</sub>/T', fmt(kd / Tv)], ['Fläche ∫h dt = K<sub>D</sub>', fmt(kd)], ['Abklingzeit T', fmt(Tv) + ' s']]);
  }
  draw();
})();

/* ================= Hilfen: konfigurierbares Element ================= */
const TYPES = { P: 'P', I: 'I', PT1: 'PT1', PT2: 'PT2', Tt: 'Tt', DT1: 'DT1' };
function elementCtl(box, title, def, cb) {
  const w = h('div', { style: 'border:1px solid var(--line);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px' });
  w.appendChild(h('b', {}, title)); box.appendChild(w);
  const ty = mkSelect(w, 'Typ', Object.keys(TYPES).map(k => [k, k + '-Glied']), () => { vis(); cb(); }); ty.v = def.type;
  const K = mkSlider(w, { label: 'K', min: -2, max: 3, step: 0.1, value: def.K ?? 1 }, cb);
  const T = mkSlider(w, { label: 'T', min: 0.1, max: 4, step: 0.1, value: def.T ?? 1, unit: 's' }, cb);
  const D = mkSlider(w, { label: 'd', min: 0.05, max: 3, step: 0.05, value: def.d ?? 0.3 }, cb);
  const TT = mkSlider(w, { label: 'T<sub>t</sub>', min: 0, max: 5, step: 0.1, value: def.Tt ?? 1, unit: 's' }, cb);
  function vis() { const t = ty.v; T.wrap.classList.toggle('hidden', !['PT1', 'PT2', 'DT1'].includes(t)); D.wrap.classList.toggle('hidden', t !== 'PT2'); TT.wrap.classList.toggle('hidden', t !== 'Tt'); K.wrap.classList.toggle('hidden', t === 'Tt'); }
  vis();
  return { get: () => ({ type: ty.v, K: K.v, T: T.v, d: D.v, Tt: TT.v }), set: o => { ty.v = o.type; K.v = o.K ?? 1; T.v = o.T ?? 1; D.v = o.d ?? 0.3; TT.v = o.Tt ?? 1; vis(); } };
}
function stepResp(p) { // analytische Sprungantwort (Einheitssprung)
  switch (p.type) {
    case 'P': return t => t < 0 ? 0 : p.K;
    case 'I': return t => t < 0 ? 0 : p.K * t;
    case 'PT1': return t => t < 0 ? 0 : p.K * (1 - Math.exp(-t / p.T));
    case 'PT2': { const u = pt2unit(p.T, p.d); return t => p.K * u.h(t); }
    case 'Tt': return t => t < p.Tt ? 0 : 1;
    case 'DT1': return t => t < 0 ? 0 : p.K / p.T * Math.exp(-t / p.T);
  }
}
const pdesc = p => ({ P: `K_P=${fmt(p.K)}`, I: `K_I=${fmt(p.K)}`, PT1: `K_P=${fmt(p.K)}, T=${fmt(p.T)}`, PT2: `K_P=${fmt(p.K)}, T=${fmt(p.T)}, d=${fmt(p.d)}`, Tt: `T_t=${fmt(p.Tt)}`, DT1: `K_D=${fmt(p.K)}, T=${fmt(p.T)}` }[p.type]);

/* ================= 11 Parallel ================= */
(function () {
  const c = $('#parC');
  const presets = { a: [{ type: 'PT1', K: 1, T: 1 }, { type: 'P', K: 0.5 }], b: [{ type: 'PT2', K: 1, T: 0.5, d: 0.2 }, { type: 'I', K: 0.2 }], c: [{ type: 'P', K: 2 }, { type: 'PT1', K: -1, T: 1.5 }], d: [{ type: 'P', K: 1 }, { type: 'DT1', K: 1, T: 0.5 }] };
  const pr = mkSelect(c, 'Vorlage', [['a', 'Skript: PT1 ∥ P'], ['b', 'Skript: PT2 ∥ I'], ['c', 'P ∥ (−PT1)'], ['d', 'P ∥ DT1 (= PD-artig)']], () => { const s = presets[pr.v]; A.set(s[0]); B.set(s[1]); draw(); });
  const A = elementCtl(c, 'Glied 1 (x_a,1)', presets.a[0], draw), B = elementCtl(c, 'Glied 2 (x_a,2)', presets.a[1], draw);
  const P = new Plot($('#parP'), { xmin: -1, xmax: 10, ymin: -1, ymax: 3, h: 330, ylabel: 'h' });
  function draw() {
    const a = A.get(), b = B.get(), fa = stepResp(a), fb = stepResp(b), s = t => fa(t) + fb(t);
    const ys = sampleFn(s, -1, 10, 300).map(p => p[1]).concat(sampleFn(fa, -1, 10, 100).map(p => p[1]), sampleFn(fb, -1, 10, 100).map(p => p[1]));
    P.setRange(rangeY([Math.min(...ys), Math.max(...ys)], 0.3)).clear();
    P.fn(fa, { color: 'var(--c1)', width: 2, dash: '6 4', n: 1000 }); P.fn(fb, { color: 'var(--c2)', width: 2, dash: '6 4', n: 1000 });
    P.fn(s, { color: 'var(--c4)', width: 3, n: 1000 });
    P.legend([{ label: 'x_a,1: ' + a.type, color: 'var(--c1)', dash: '6 4' }, { label: 'x_a,2: ' + b.type, color: 'var(--c2)', dash: '6 4' }, { label: 'x_a = Summe', color: 'var(--c4)' }]);
    infoRows($('#parI'), [['Glied 1', a.type + ': ' + pdesc(a).replace(/_(\w)/g, '<sub>$1</sub>')], ['Glied 2', b.type + ': ' + pdesc(b).replace(/_(\w)/g, '<sub>$1</sub>')], ['Endwert / Verhalten für t → ∞', ['I'].includes(a.type) || ['I'].includes(b.type) ? 'wächst unbegrenzt (I-Anteil)' : fmt(s(200))]]);
  }
  draw();
})();

/* ================= 12 Reihe ================= */
(function () {
  const c = $('#reC');
  const N = mkSlider(c, { label: 'Anzahl PT1-Glieder n', min: 1, max: 5, step: 1, value: 2, dec: 0 }, draw);
  const eq = mkToggle(c, 'alle Zeitkonstanten gleich', true, () => { vis(); draw(); });
  const T0 = mkSlider(c, { label: 'T (alle)', min: 0.2, max: 4, step: 0.1, value: 1, unit: 's' }, draw);
  const Ts = [1, 2, 3, 4, 5].map(i => mkSlider(c, { label: `T<sub>${i}</sub>`, min: 0.2, max: 4, step: 0.1, value: [1, 2, 0.5, 1.5, 1][i - 1], unit: 's' }, draw));
  const OFF = mkSlider(c, { label: 'Strom aus bei t = (0 = nie)', min: 0, max: 15, step: 0.5, value: 0, unit: 's' }, draw);
  const all = mkToggle(c, 'Zwischenausgänge x<sub>a,1</sub>, x<sub>a,2</sub>, … zeigen', true, draw);
  const wt = mkToggle(c, 'Wendetangente am Ausgang', true, draw);
  function vis() { T0.wrap.classList.toggle('hidden', !eq.v); Ts.forEach((s, i) => s.wrap.classList.toggle('hidden', eq.v || i >= N.v)); }
  const P = new Plot($('#reP'), { xmin: -1, xmax: 20, ymin: 0, ymax: 1.2, h: 340, ylabel: 'x_a,1 … x_a,n', ystep: 0.2 });
  const cols = ['var(--c3)', 'var(--c5)', 'var(--c4)', 'var(--c6)', 'var(--c1)'];
  function draw() {
    vis(); const n = N.v, T = [...Array(n)].map((_, i) => eq.v ? T0.v : Ts[i].v);
    const off = OFF.v, segs = off > 0 ? [[0, 1], [off, 0]] : [[0, 1]];
    const tmax = Math.max(10, Math.ceil(T.reduce((a, b) => a + b, 0) * 3.2));
    P.setRange({ xmax: tmax, xmin: -tmax / 20 }).clear();
    P.step(segs, { color: 'var(--muted)', dash: '5 4', width: 1.6 });
    P.hline(1, { color: 'var(--c2)', width: 1, dash: '6 4' });
    const curves = simPT1Chain(T, 1, segFn(segs), 0, tmax, 4000);
    curves.forEach((cv, k) => { if (k < n - 1 && !all.v) return; P.path([[-1, 0], ...cv], { color: k === n - 1 ? 'var(--c1)' : cols[k % 5], width: k === n - 1 ? 3 : 1.8, dash: k === n - 1 ? null : '' }); P.text(cv[Math.floor(cv.length * (0.18 + 0.1 * k))][0], cv[Math.floor(cv.length * (0.18 + 0.1 * k))][1], 'x_a,' + (k + 1), { dx: 4, dy: -6, size: 12, color: k === n - 1 ? 'var(--c1)' : cols[k % 5] }); });
    const rows = [['Zeitkonstanten', T.map(t => fmt(t)).join(' s, ') + ' s']];
    if (wt.v && n >= 2 && off === 0) {
      const W = tangentFromCurve(curves[n - 1], 1);
      P.line(W.Tu - 0.1 * W.Tg, -0.1, W.Tu + 1.1 * W.Tg, 1.1, { color: 'var(--c5)', width: 1.6 }); P.dot(W.tw, W.hw, { color: 'var(--c5)' });
      P.arrow(0, 1.12, W.Tu, 1.12, { both: true, color: 'var(--c5)', head: 6 }); P.arrow(W.Tu, 1.12, W.Tu + W.Tg, 1.12, { both: true, color: 'var(--c5)', head: 6 });
      P.text(W.Tu / 2, 1.12, 'T_u', { anchor: 'middle', dy: -4, color: 'var(--c5)', size: 12 }); P.text(W.Tu + W.Tg / 2, 1.12, 'T_g', { anchor: 'middle', dy: -4, color: 'var(--c5)', size: 12 });
      const q = W.Tu / W.Tg;
      rows.push(['Verzugszeit T<sub>u</sub>', fmt(W.Tu, 2) + ' s'], ['Ausgleichszeit T<sub>g</sub>', fmt(W.Tg, 2) + ' s'], ['T<sub>u</sub>/T<sub>g</sub>', fmt(q, 3) + (q < 0.1 ? ' → gut regelbar' : q < 0.3 ? ' → noch regelbar' : ' → schwer regelbar')]);
    } else if (n === 1) rows.push(['n = 1', 'reines PT1: Anfangssteigung ≠ 0, keine Wendetangente']);
    if (off > 0) { const cv = curves[n - 1]; let mx = 0, tm = 0; cv.forEach(([t, y]) => { if (y > mx) { mx = y; tm = t; } }); rows.push(['Ausgang steigt nach dem Abschalten noch bis', `t ≈ ${fmt(tm, 1)} s (Maximum ${fmt(mx, 2)})`]); P.dot(tm, mx, { color: 'var(--c2)' }); }
    infoRows($('#reI'), rows);
  }
  draw();
})();

/* ================= 12b Reihe beliebig ================= */
(function () {
  const c = $('#rbC');
  const presets = {
    ttpt1: [{ type: 'Tt', Tt: 2 }, { type: 'PT1', K: 1, T: 1 }], pt1pt1: [{ type: 'PT1', K: 1, T: 1 }, { type: 'PT1', K: 1, T: 2 }],
    ipt1: [{ type: 'I', K: 0.5 }, { type: 'PT1', K: 1, T: 2 }], dt1i: [{ type: 'DT1', K: 1, T: 1 }, { type: 'I', K: 1 }],
    ppt2: [{ type: 'P', K: 2 }, { type: 'PT2', K: 1, T: 0.5, d: 0.3 }], ttpt2: [{ type: 'Tt', Tt: 1.5 }, { type: 'PT2', K: 1, T: 0.6, d: 0.4 }],
    pt1dt1: [{ type: 'PT1', K: 1, T: 1 }, { type: 'DT1', K: 1, T: 0.5 }], ii: [{ type: 'I', K: 0.5 }, { type: 'I', K: 0.5 }],
    tttt: [{ type: 'Tt', Tt: 1 }, { type: 'Tt', Tt: 2 }]
  };
  const pr = mkSelect(c, 'Vorlage', [['ttpt1', 'Tt → PT1 (verschoben)'], ['pt1pt1', 'PT1 → PT1 (= PT2 Kriechfall)'], ['ipt1', 'I → PT1 (verzögerte Rampe)'], ['dt1i', 'DT1 → I (= PT1!)'], ['ppt2', 'P → PT2 (gestreckt)'], ['ttpt2', 'Tt → PT2'], ['pt1dt1', 'PT1 → DT1'], ['ii', 'I → I (Parabel)'], ['tttt', 'Tt → Tt (Totzeiten addieren)']], () => { const s = presets[pr.v]; A.set(s[0]); B.set(s[1]); draw(); });
  const A = elementCtl(c, 'Glied 1 (zuerst)', presets.ttpt1[0], draw), B = elementCtl(c, 'Glied 2 (danach)', presets.ttpt1[1], draw);
  const sw = mkToggle(c, 'Reihenfolge tauschen (Glied 2 zuerst)', false, draw);
  const mid = mkToggle(c, 'Zwischensignal x<sub>a,1</sub> zeigen', true, draw);
  const single = mkToggle(c, 'Einzel-Sprungantworten zum Vergleich', false, draw);
  const TM = mkSlider(c, { label: 'Zeitachse bis', min: 5, max: 30, step: 1, value: 10, unit: 's' }, draw);
  const P = new Plot($('#rbP'), { xmin: -1, xmax: 10, ymin: -0.5, ymax: 2, h: 340, ylabel: 'x_e, x_a' });
  const interp = pts => { const t0 = pts[0][0], dt = pts[1][0] - t0, n = pts.length; return t => { if (t <= t0) return t < 0 ? 0 : pts[0][1]; const u = (t - t0) / dt, i = Math.floor(u); if (i >= n - 1) return pts[n - 1][1]; return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (u - i); }; };
  const gain = p => ({ P: p.K, PT1: p.K, PT2: p.K, Tt: 1, DT1: 0, I: Infinity })[p.type];
  const lbl = p => p.type + ' (' + pdesc(p).replace(/_(\w)/g, '<sub>$1</sub>') + ')';
  function describe(a, b) {
    const ty = [a.type, b.type].sort().join('+'), has = t => a.type === t || b.type === t, other = t => a.type === t ? b : a;
    if (ty === 'Tt+Tt') return `Totzeitglied mit T<sub>t</sub> = ${fmt(a.Tt + b.Tt)} s (Totzeiten addieren sich)`;
    if (has('Tt')) return `Sprungantwort des ${other('Tt').type}-Glieds, um T<sub>t</sub> = ${fmt((a.type === 'Tt' ? a : b).Tt)} s nach rechts verschoben`;
    if (ty === 'P+P') return `P-Glied mit K<sub>P</sub> = ${fmt(a.K * b.K)}`;
    if (has('P')) { const o = other('P'), k = (a.type === 'P' ? a : b).K; return `Sprungantwort des ${o.type}-Glieds, mit K<sub>P</sub> = ${fmt(k)} gestreckt` + (k < 0 ? ' (und gespiegelt)' : ''); }
    if (ty === 'PT1+PT1') { const T = Math.sqrt(a.T * b.T), d = (a.T + b.T) / (2 * T); return `PT2 im ${Math.abs(d - 1) < 1e-9 ? 'Grenzfall' : 'Kriechfall'}: K<sub>P</sub> = ${fmt(a.K * b.K)}, T = √(T<sub>1</sub>T<sub>2</sub>) = ${fmt(T)} s, d = ${fmt(d)}`; }
    if (ty === 'I+PT1') { const i = a.type === 'I' ? a : b, q = other('I'); return `verzögerte Rampe: Steigung zuletzt K<sub>I</sub>·K<sub>P</sub> = ${fmt(i.K * q.K)}, die Asymptote ist um T = ${fmt(q.T)} s nach rechts verschoben, Start mit Steigung 0`; }
    if (ty === 'DT1+I') { const i = a.type === 'I' ? a : b, q = other('I'); return `PT1-Glied! K<sub>P</sub> = K<sub>D</sub>·K<sub>I</sub> = ${fmt(i.K * q.K)}, T = ${fmt(q.T)} s (Ableiten und Integrieren heben sich auf)`; }
    if (ty === 'I+I') return `Parabel: x<sub>a</sub> = ½·K<sub>I,1</sub>K<sub>I,2</sub>·t² (zweimal integriert)`;
    if (ty === 'I+PT2') return 'verzögerte Rampe (bei d &lt; 1 mit Wellen in der Steigung)';
    if (ty === 'DT1+DT1') return 'zweimal abgeleitet: Ausschlag nach oben, dann nach unten, Endwert 0';
    if (has('DT1')) return `Impuls mit Endwert 0 – der D-Anteil reagiert nur auf Änderungen von x<sub>a,1</sub>; Start mit Steigung ${has('PT2') ? '0' : '≠ 0'}`;
    if (ty === 'PT1+PT2' || ty === 'PT2+PT2') return `Verzögerung höherer Ordnung (PT${ty === 'PT1+PT2' ? 3 : 4}-artig), noch flacherer Start; Endwert ${fmt(a.K * b.K)}`;
    return '';
  }
  function draw() {
    let a = A.get(), b = B.get(); if (sw.v) [a, b] = [b, a];
    const t1 = TM.v, N = 4000, xe = t => t < 0 ? 0 : 1;
    const y1 = simElement(a.type, Object.assign({}, a, { x0: 0 }), xe, -0.5, t1, N);
    const y2 = simElement(b.type, Object.assign({}, b, { x0: 0 }), interp(y1), -0.5, t1, N);
    const curves = [y2.map(p => p[1])]; if (mid.v) curves.push(y1.map(p => p[1]));
    const fA = stepResp(a), fB = stepResp(b);
    if (single.v) [fA, fB].forEach(f => curves.push(sampleFn(f, 0, t1, 200).map(p => p[1])));
    let ys = curves.flat().filter(Number.isFinite); ys.push(0, 1);
    const lo = Math.max(Math.min(...ys), -8), hi = Math.min(Math.max(...ys), 10);
    P.setRange(Object.assign({ xmin: -t1 / 20, xmax: t1 }, rangeY([lo, hi], 0.3))).clear();
    P.step([[0, 1]], { color: 'var(--muted)', dash: '5 4', width: 1.6 });
    if (single.v) { P.fn(fA, { color: 'var(--c3)', width: 1.4, dash: '2 3', n: 800 }); P.fn(fB, { color: 'var(--c5)', width: 1.4, dash: '2 3', n: 800 }); }
    if (mid.v) P.path(y1, { color: 'var(--c2)', width: 2, dash: '6 4' });
    P.path(y2, { color: 'var(--c1)', width: 3 });
    const g = gain(a) * gain(b), hasI = [a.type, b.type].includes('I'), hasD = [a.type, b.type].includes('DT1');
    let end; if (hasI && hasD) { const i = a.type === 'I' ? a : b, d = a.type === 'DT1' ? a : b; end = i.K * d.K; } else if (hasI) end = Infinity; else end = g;
    if (Number.isFinite(end) && end !== 0) P.hline(end, { color: 'var(--c1)', width: 1, dash: '3 4' });
    const leg = [{ label: 'x_e (Einheitssprung)', color: 'var(--muted)', dash: '5 4' }];
    if (mid.v) leg.push({ label: 'x_a,1 nach ' + a.type, color: 'var(--c2)', dash: '6 4' });
    leg.push({ label: 'x_a nach ' + a.type + ' → ' + b.type, color: 'var(--c1)' });
    if (single.v) leg.push({ label: 'h allein: ' + a.type, color: 'var(--c3)', dash: '2 3' }, { label: 'h allein: ' + b.type, color: 'var(--c5)', dash: '2 3' });
    P.legend(leg);
    $('#rbBlk').innerHTML = blockSVG(a.type, pdesc(a), { w: 220, inL: 'x_e', outL: 'x_{a,1}' }) + blockSVG(b.type, pdesc(b), { w: 220, inL: 'x_{e,2}', outL: 'x_a' });
    const st = (a.type === 'Tt' ? a.Tt : 0) + (b.type === 'Tt' ? b.Tt : 0), at = dt => (y2.find(p => p[0] >= st + dt) || [0, 0])[1];
    const r = Math.abs(at(0.1)) < 1e-9 ? 0 : (at(0.02) / 0.02) / (at(0.1) / 0.1);
    const startTxt = (st > 0 ? `nichts bis t = ${fmt(st, 1)} s (Totzeit), dann ` : '') + (Math.abs(at(0.005)) > 0.05 ? 'springt sofort' : r < 0.5 ? 'Start waagrecht (Steigung 0)' : 'Start schräg (Steigung ≠ 0)');
    infoRows($('#rbI'), [['Glied 1 → Glied 2', lbl(a) + ' → ' + lbl(b)], ['Ergebnis', describe(a, b) || '–'],
      ['Endwert (t → ∞)', hasI && !hasD ? 'wächst unbegrenzt (I-Anteil)' : fmt(end, 3)],
      ['Reaktion auf den Sprung', startTxt]]);
  }
  draw();
})();

/* ================= 13 Signal-Labor ================= */
(function () {
  const PRE = {
    a30: { name: 'Skript Aufgabe 30', before: 0, segs: [[5, 2], [10, 0], [15, -1], [20, 0], [30, 1], [35, 0]], t0: -2, t1: 48, on: { Tt: { Tt: 10 } } },
    a31: { name: 'Skript Aufgabe 31 (Unterricht)', before: 0, segs: [[1, 2], [4, -1], [6, 0], [7, 1], [9, -0.5], [10, 0]], t0: -0.5, t1: 12, on: { P: { K: 0.5 }, I: { K: 1 / 3 }, Tt: { Tt: 0.5 }, PT1: { K: 0.5, T: 0.5 }, PT2a: { K: 1, T: 0.5, d: 2 }, PT2b: { K: 1, T: 0.5, d: 0.3 } } },
    tA: { name: 'Test A 2025, Aufgabe 4 (PT1)', before: 0, segs: [[2, 2], [7, 1], [13, 4]], t0: -0.5, t1: 21, on: { PT1: { K: 1.5, T: 0.5 } } },
    tB: { name: 'Test B 2025, Aufgabe 4 (I-Glied)', before: 0, segs: [[2, 2], [6, 0], [8, -4]], t0: 0, t1: 11.5, on: { I: { K: 0.25 }, Tt: { Tt: 3 } } },
    a29: { name: 'Skript Aufgabe 29 (PT1 mit Vorzustand)', before: 1.5, segs: [[0, 2]], t0: -2.5, t1: 7, on: { PT1: { K: 2, T: 1 } } },
  };
  const ps = $('#labPreset'); Object.entries(PRE).forEach(([k, v]) => ps.appendChild(h('option', { value: k }, v.name)));
  const EL = [
    { id: 'P', type: 'P', name: 'P', col: 'var(--c2)', K: 0.5 }, { id: 'I', type: 'I', name: 'I', col: 'var(--c3)', K: 0.5, x0: 0 }, { id: 'PT1', type: 'PT1', name: 'PT1', col: 'var(--c1)', K: 1, T: 1 },
    { id: 'PT2a', type: 'PT2', name: 'PT2', col: 'var(--c4)', K: 1, T: 0.5, d: 2 }, { id: 'PT2b', type: 'PT2', name: 'PT2', col: 'var(--c7)', K: 1, T: 0.5, d: 0.3 }, { id: 'Tt', type: 'Tt', name: 'Tt', col: 'var(--c5)', Tt: 1 }, { id: 'DT1', type: 'DT1', name: 'DT1', col: 'var(--c6)', K: 1, T: 0.5 }];
  const pnames = { P: [['K', 'K<sub>P</sub>']], I: [['K', 'K<sub>I</sub>'], ['x0', 'x<sub>a</sub>(0)']], PT1: [['K', 'K<sub>P</sub>'], ['T', 'T']], PT2: [['K', 'K<sub>P</sub>'], ['T', 'T'], ['d', 'd']], Tt: [['Tt', 'T<sub>t</sub>']], DT1: [['K', 'K<sub>D</sub>'], ['T', 'T']] };
  const elBox = $('#labEls');
  EL.forEach(e => {
    const r = h('div', { class: 'elrow' });
    r.innerHTML = `<input type="checkbox" data-id="${e.id}"><span><span class="swatch" style="background:${e.col}"></span>${e.name}</span><span class="ps">${pnames[e.type].map(([k, l]) => `<label>${l}<input type="number" step="0.05" data-id="${e.id}" data-k="${k}" value="${e[k]}"></label>`).join('')}</span>`;
    elBox.appendChild(r);
  });
  elBox.addEventListener('input', draw);
  let segs = [];
  function renderSegs() {
    const b = $('#labSegs'); b.innerHTML = '';
    segs.forEach((s, i) => { const r = h('div', { class: 'segrow' }, `ab t = <input type="number" step="0.5" value="${s[0]}" data-i="${i}" data-j="0"> s → x<sub>e</sub> = <input type="number" step="0.5" value="${s[1]}" data-i="${i}" data-j="1"> <button data-del="${i}" title="entfernen">×</button>`); b.appendChild(r); });
  }
  $('#labSegs').addEventListener('input', e => { const i = e.target.dataset.i; if (i == null) return; segs[+i][+e.target.dataset.j] = +e.target.value; draw(); });
  $('#labSegs').addEventListener('click', e => { if (e.target.dataset.del != null) { segs.splice(+e.target.dataset.del, 1); renderSegs(); draw(); } });
  $('#labAdd').onclick = () => { const last = segs.length ? segs[segs.length - 1][0] : 0; segs.push([last + 2, 1]); renderSegs(); draw(); };
  $('#labRnd').onclick = () => { let t = 1; segs = []; const vals = [-1, -0.5, 0, 0.5, 1, 1.5, 2]; for (let i = 0; i < 4; i++) { segs.push([t, vals[Math.floor(Math.random() * vals.length)]]); t += 2 + Math.floor(Math.random() * 3); } $('#labT1').value = t + 2; renderSegs(); draw(); };
  ['labBefore', 'labT0', 'labT1'].forEach(id => $('#' + id).addEventListener('input', draw));
  function loadPreset(k) {
    const p = PRE[k]; segs = p.segs.map(s => s.slice()); $('#labBefore').value = p.before; $('#labT0').value = p.t0; $('#labT1').value = p.t1;
    $$('#labEls input[type=checkbox]').forEach(cb => cb.checked = !!p.on[cb.dataset.id]);
    Object.entries(p.on).forEach(([id, par]) => Object.entries(par).forEach(([k2, v]) => { const inp = $(`#labEls input[data-id="${id}"][data-k="${k2}"]`); if (inp) inp.value = +v.toFixed(4); }));
    ps.value = k; renderSegs(); draw();
  }
  ps.onchange = () => loadPreset(ps.value);
  const P = new Plot($('#labP'), { xmin: -1, xmax: 12, ymin: -2, ymax: 3, h: 380, ylabel: 'x_e, x_a' });
  function draw() {
    const before = +$('#labBefore').value, t0 = +$('#labT0').value, t1 = +$('#labT1').value; if (!(t1 > t0)) return;
    const sorted = segs.slice().sort((a, b) => a[0] - b[0]), xe = segFn(sorted, before);
    const outs = [];
    EL.forEach(e => {
      if (!$(`#labEls input[type=checkbox][data-id="${e.id}"]`).checked) return;
      const p = {}; pnames[e.type].forEach(([k]) => p[k] = +$(`#labEls input[data-id="${e.id}"][data-k="${k}"]`).value);
      if ((p.T !== undefined && !(p.T > 0))) return;
      outs.push({ e, p, pts: simElement(e.type, p, xe, t0, t1, 4000) });
    });
    const ys = [before, ...sorted.map(s => s[1]), ...outs.flatMap(o => o.pts.map(q => q[1]))].filter(isFinite);
    const r = rangeY([Math.max(-30, Math.min(...ys)), Math.min(30, Math.max(...ys))], 0.4);
    P.setRange(Object.assign({ xmin: t0, xmax: t1, xstep: niceStep(t1 - t0, 12) }, r)).clear();
    P.step(sorted, { before, color: 'var(--ink)', width: 3.2 });
    outs.forEach(o => P.path(o.pts, { color: o.e.col, width: 2.4 }));
    const lg = [['x<sub>e</sub>', 'var(--ink)'], ...outs.map(o => [o.e.name + ': ' + pdesc(Object.assign({ type: o.e.type }, o.p)).replace(/_(\w)/g, '<sub>$1</sub>'), o.e.col])];
    $('#labL').innerHTML = lg.map(([l, c]) => `<span style="white-space:nowrap;margin-right:14px"><span class="swatch" style="background:${c}"></span>${l}</span>`).join(' ');
    infoRows($('#labI'), [['Annahme', 'Vor Beginn war alles eingeschwungen (x<sub>e</sub> = Wert vor Beginn).'], ['P / Tt', 'Form bleibt (skaliert bzw. verschoben)'], ['I', 'Eingang = Steigung; x<sub>e</sub> = 0 → waagrecht'], ['PT1 / PT2', 'laufen jedem neuen Wert K<sub>P</sub>·x<sub>e</sub> hinterher']]);
  }
  loadPreset('a31');
})();

/* ================= 14 Detektiv ================= */
(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let task = null;
  const P = new Plot($('#detP'), { xmin: 0, xmax: 16, ymin: -2, ymax: 4, h: 360, ylabel: 'x_e, x_a', xstep: 1 });
  function gen() {
    const type = pick(['P', 'I', 'PT1', 'PT1', 'PT2', 'Tt']);
    const p = { type };
    if (type === 'P') p.K = pick([0.5, 1.5, 2, 3]);
    if (type === 'I') p.K = pick([0.25, 0.5, 1]);
    if (type === 'PT1') { p.K = pick([0.5, 1, 1.5, 2]); p.T = pick([0.5, 1, 2]); }
    if (type === 'PT2') { p.K = pick([0.5, 1, 1.5, 2]); p.T = pick([0.3, 0.5]); p.d = pick([0.2, 0.3, 2, 2.5]); }
    if (type === 'Tt') p.Tt = pick([1, 1.5, 2, 3]);
    const vals = type === 'I' ? [-2, -1, 0, 1, 2] : [-1, 0.5, 1, 1.5, 2];
    let t = pick([1, 2]); const segs = [];
    const dur = type === 'PT1' ? Math.max(4, Math.ceil(5 * p.T)) : 3;
    while (t < 14) { let v = pick(vals); if (segs.length && v === segs[segs.length - 1][1]) v = segs.length % 2 ? 0 : 1; segs.push([t, v]); t += dur + pick([0, 1]); }
    const xe = segFn(segs, 0);
    const out = type === 'PT2' ? simElement('PT2', p, xe, 0, 16, 4000) : simElement(type, Object.assign({ x0: 0 }, p), xe, 0, 16, 4000);
    return { p, segs, out };
  }
  function draw(showIn, showSol) {
    const { p, segs, out } = task, ys = [...segs.map(s => s[1]), ...out.map(q => q[1])];
    P.setRange(Object.assign(rangeY([Math.min(...ys), Math.max(...ys)], 0.5), { ystep: 0.5 })).clear();
    if (showIn) P.step(segs, { color: 'var(--ink)', width: 2, dash: showSol && $('#detMode').value === 'input' ? null : '6 4' });
    P.path(out, { color: 'var(--c1)', width: 2.8 });
    if (showSol && p.type === 'PT1') { /* Tangente am ersten Sprung */ const [t1, v1] = segs[0]; P.line(t1, 0, t1 + p.T, p.K * v1, { color: 'var(--c5)', width: 1.4 }); }
    P.legend(showIn ? [{ label: 'x_e', color: 'var(--ink)', dash: '6 4' }, { label: 'x_a', color: 'var(--c1)' }] : [{ label: 'x_a', color: 'var(--c1)' }]);
  }
  const names = { P: 'P-Glied', I: 'I-Glied', PT1: 'PT1-Glied', PT2: 'PT2-Glied', Tt: 'Totzeitglied' };
  function newTask() {
    task = gen(); const mode = $('#detMode').value; $('#detFb').innerHTML = '';
    if (mode === 'find') {
      $('#detTask').innerHTML = 'Von einem Grundglied wurde folgendes Ein- und Ausgangssignal aufgenommen. Bestimme den Typ und die Parameter (vor dem ersten Sprung war alles 0).';
      draw(true, false);
      $('#detForm').innerHTML = `<div class="btns" style="align-items:center"><label class="tg">Typ <select id="dTy"><option value="">–</option>${Object.entries(names).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
       <label class="tg">K<sub>P</sub> bzw. K<sub>I</sub> <input type="number" step="0.05" id="dK"></label><label class="tg">T bzw. T<sub>t</sub> <input type="number" step="0.05" id="dT"></label>
       <label class="tg">PT2: <select id="dD"><option value="">–</option><option value="s">Schwingfall</option><option value="k">Kriechfall</option></select></label>
       <button class="primary" id="dChk">Prüfen</button><button id="dSol">Lösung</button></div>`;
      $('#dChk').onclick = check; $('#dSol').onclick = () => { draw(true, true); $('#detFb').innerHTML = solText(); };
    } else {
      const p = task.p;
      $('#detTask').innerHTML = `Gegeben ist ein <b>${names[p.type]}</b> mit ${pdesc(p).replace(/_(\w)/g, '<sub>$1</sub>')} und sein Ausgangssignal. Skizziere (auf Papier) das zugehörige Eingangssignal und kontrolliere dann.`;
      $('#detForm').innerHTML = `<div style="max-width:260px">${blockSVG(p.type === 'PT2' ? (p.d < 1 ? 'PT2' : 'PT2k') : p.type, pdesc(p).replace('K_P', 'K_P').replace(/=/g, ' = '))}</div><button class="primary" id="dShow">Eingangssignal zeigen</button>`;
      draw(false, false); $('#dShow').onclick = () => { draw(true, true); $('#detFb').innerHTML = solText(); };
    }
  }
  function solText() {
    const p = task.p; let s = `Lösung: <b>${names[p.type]}</b>, ${pdesc(p).replace(/_(\w)/g, '<sub>$1</sub>')}. `;
    if (p.type === 'PT1') s += 'Ablesen: K<sub>P</sub> = Endwert ÷ Eingangswert; T = Zeit bis 63 % bzw. bis die Anfangstangente den Endwert erreicht.';
    if (p.type === 'I') s += 'Ablesen: K<sub>I</sub> = Steigung ÷ Eingangswert (z. B. Anstieg pro Sekunde bei x<sub>e</sub> = 1).';
    if (p.type === 'P') s += 'Ablesen: Ausgang ÷ Eingang, ohne Verzögerung.';
    if (p.type === 'Tt') s += 'Ablesen: Verschiebung zwischen den Sprüngen.';
    if (p.type === 'PT2') s += p.d < 1 ? 'Schwingfall: überschwingt; K<sub>P</sub> aus dem Endwert.' : 'Kriechfall: Anfangssteigung 0 (S-Form); K<sub>P</sub> aus dem Endwert.';
    if (task.p.type === 'I' || $('#detMode').value === 'input') s += ' Eingang: ' + task.segs.map(([t, v]) => `ab ${fmt(t)} s: ${fmt(v)}`).join(', ') + '.';
    return s;
  }
  function check() {
    const p = task.p, ty = $('#dTy').value, K = parseFloat(String($('#dK').value).replace(',', '.')), T = parseFloat(String($('#dT').value).replace(',', '.')), dd = $('#dD').value;
    const close = (a, b) => isFinite(a) && Math.abs(a - b) <= 0.12 * Math.abs(b) + 0.02;
    const msg = [];
    if (ty !== p.type) msg.push(`<span class="bad">Typ falsch</span>`); else msg.push(`<span class="ok">Typ richtig</span>`);
    if (ty === p.type) {
      if (p.type !== 'Tt') msg.push(close(K, p.K) ? '<span class="ok">K richtig</span>' : '<span class="bad">K stimmt nicht</span>');
      if (p.type === 'PT1') msg.push(close(T, p.T) ? '<span class="ok">T richtig</span>' : '<span class="bad">T stimmt nicht</span>');
      if (p.type === 'Tt') msg.push(close(T, p.Tt) ? '<span class="ok">T<sub>t</sub> richtig</span>' : '<span class="bad">T<sub>t</sub> stimmt nicht</span>');
      if (p.type === 'PT2') msg.push((dd === 's') === (p.d < 1) && dd ? '<span class="ok">Fall richtig</span>' : '<span class="bad">Fall falsch</span>');
    }
    $('#detFb').innerHTML = msg.join(' · ');
  }
  $('#detNew').onclick = newTask; $('#detMode').onchange = newTask;
  newTask();
})();

/* ================= 15 Physik ================= */
(function () {
  function draw() {
    const m = +$('#phM').value, J = +$('#phJ').value, D = +$('#phD').value, U = +$('#phU').value, n = +$('#phN').value;
    const A = Math.PI * D * D / 4;
    const cards = [
      ['Kraft → Beschleunigung', blockSVG('P', `K_P = 1/m = ${fmt(1 / m, 3)} 1/kg`, { inL: 'F in N', outL: 'a in m/s²' }), 'a = F/m, sofort → P-Glied'],
      ['Kraft → Geschwindigkeit', blockSVG('I', `K_I = 1/m = ${fmt(1 / m, 3)} 1/kg`, { inL: 'F in N', outL: 'v in m/s' }), 'v = (1/m)∫F dt → I-Glied'],
      ['Drehmoment → Winkelbeschleunigung', blockSVG('P', `K_P = 1/J = ${fmt(1 / J, 2)} 1/(kg m²)`, { inL: 'M in Nm', outL: 'α in 1/s²' }), 'α = M/J → P-Glied'],
      ['Drehmoment → Winkelgeschwindigkeit', blockSVG('I', `K_I = 1/J = ${fmt(1 / J, 2)} 1/(kg m²)`, { inL: 'M in Nm', outL: 'ω in 1/s' }), 'ω = (1/J)∫M dt → I-Glied'],
      ['Drehmoment → Drehzahl', blockSVG('I', `K_I = 1/(2πJ) = ${fmt(1 / (2 * Math.PI * J), 2)} 1/(kg m²)`, { inL: 'M in Nm', outL: 'n in 1/s' }), 'n = ω/(2π) → I-Glied mit 1/(2πJ)'],
      ['Zufluss → Füllhöhe (Zylinder)', blockSVG('I', `K_I = 4/(πD²) = ${fmt(1 / A, 3)} 1/m²`, { inL: 'x_e in m³/s', outL: 'x_a in m' }), `Grundfläche A = πD²/4 = ${fmt(A, 4)} m²`],
      ['Generator: Drehzahl → Spannung', blockSVG('P', `K_P = ${fmt(U / n, 4)} V·s`, { inL: 'n in 1/s', outL: 'U in V' }), `K_P = ${fmt(U)} V / ${fmt(n)} 1/s`],
      ['Förderband: Totzeit', blockSVG('Tt', 'T_t = L/v', { inL: 'kg/s', outL: 'kg/s' }), 'z. B. 2 m / 10 m/s = 0,2 s'],
    ];
    $('#phOut').innerHTML = cards.map(([t, s, n2]) => `<div class="blkcard"><div class="h">${t}</div>${s}<div class="small">${n2}</div></div>`).join('');
  }
  ['phM', 'phJ', 'phD', 'phU', 'phN'].forEach(id => $('#' + id).addEventListener('input', draw)); draw();
})();

/* ================= 16 Zwei-Punkt-Regler ================= */
(function () {
  const c = $('#zpC');
  const ST = mkSelect(c, 'Strecke', [['PT1', 'PT1 (Bügeleisen)'], ['PT2', 'PT2 (Aufgabe 45)']], () => { D.wrap.classList.toggle('hidden', ST.v !== 'PT2'); draw(); });
  const KS = mkSlider(c, { label: 'K<sub>S</sub> (Temp. bei Dauerheizen)', min: 100, max: 300, step: 10, value: 250, unit: '°C', dec: 0 }, draw);
  const TS = mkSlider(c, { label: 'T<sub>S</sub>', min: 1, max: 40, step: 0.5, value: 15, unit: 's' }, draw);
  const D = mkSlider(c, { label: 'd (PT2)', min: 0.5, max: 2.5, step: 0.1, value: 1 }, draw); D.wrap.classList.add('hidden');
  const W = mkSlider(c, { label: 'Sollwert w', min: 40, max: 280, step: 5, value: 150, unit: '°C', dec: 0 }, draw);
  const DL = mkSlider(c, { label: 'Hysterese Δ', min: 0, max: 30, step: 1, value: 15, unit: '°C', dec: 0 }, draw);
  const TM = mkSlider(c, { label: 'Zeitachse bis', min: 20, max: 200, step: 5, value: 90, unit: 's', dec: 0 }, draw);
  const P = new Plot($('#zpP'), { xmin: 0, xmax: 60, ymin: 0, ymax: 280, h: 300, ylabel: 'T in °C (über Umgebung)', xlabel: 't in s' });
  const PY = new Plot($('#zpY'), { xmin: 0, xmax: 60, ymin: 0, ymax: 1.3, h: 110, ylabel: 'y', ystep: 1, grid: false, xlabel: 't in s' });
  const PK = new Plot($('#zpK'), { xmin: -3, xmax: 3, ymin: -0.3, ymax: 1.5, h: 200, ylabel: 'y (Heizleistung)', xlabel: 'e = w − x', grid: false, xstep: 1, ystep: 1 });
  function draw() {
    const ks = KS.v, ts = TS.v, w = W.v, dl = DL.v, tm = TM.v, pt2 = ST.v === 'PT2', d = D.v;
    const N = 12000, dt = tm / N; let x = 0, v = 0, on = true, pts = [[0, 0]], ypts = [[0, 1]], sw = [];
    for (let i = 0; i < N; i++) {
      if (on && x > w + dl) { on = false; sw.push([i * dt, 0]); } else if (!on && x < w - dl) { on = true; sw.push([i * dt, 1]); }
      const u = on ? ks : 0;
      if (!pt2) x = u + (x - u) * Math.exp(-dt / ts);
      else { const a = (u - x - 2 * d * ts * v) / (ts * ts); v += a * dt; x += v * dt; }
      pts.push([(i + 1) * dt, x]); ypts.push([(i + 1) * dt, on ? 1 : 0]);
    }
    P.setRange({ xmax: tm, ymax: Math.max(ks, w + dl) * 1.12 }).clear();
    P.hline(ks, { color: 'var(--muted)', width: 1.2, dash: '2 3' }); P.text(tm * 0.99, ks, 'K_S: Temperatur bei Dauerheizen', { anchor: 'end', dy: -5, size: 12, color: 'var(--muted)' });
    P.hline(w, { color: 'var(--ink)', width: 1.6 }); P.hline(w + dl, { color: 'var(--ink)', width: 1, dash: '6 4' }); P.hline(w - dl, { color: 'var(--ink)', width: 1, dash: '6 4' });
    P.text(tm * 0.01, w, 'w', { dy: -4, italic: true, dx: 4 }); if (dl > 0) { P.text(tm * 0.01, w + dl, 'w + Δ', { dy: -4, size: 11.5, dx: 4 }); P.text(tm * 0.01, w - dl, 'w − Δ', { dy: 13, size: 11.5, dx: 4 }); }
    P.path(pts, { color: 'var(--c2)', width: 2.6 });
    PY.setRange({ xmax: tm }).clear(); PY.path(ypts, { color: 'var(--c5)', width: 2.4 }); PY.text(tm * 0.99, 1, 'Ein (100 %)', { anchor: 'end', dy: -5, size: 11.5, color: 'var(--c5)' });
    // Statistik aus den letzten vollständigen Zyklen
    const offs = sw.filter(s => s[1] === 0).map(s => s[0]), ons = sw.filter(s => s[1] === 1).map(s => s[0]);
    let rows = [['Schaltvorgänge im Zeitfenster', String(sw.length)]];
    if (offs.length >= 3 && ons.length >= 2) {
      const per = offs[offs.length - 1] - offs[offs.length - 2];
      const lastOn = ons.filter(t => t < offs[offs.length - 1]).pop(); const tOn = offs[offs.length - 1] - lastOn, tOff = per - tOn;
      rows.push(['Periodendauer', fmt(per, 2) + ' s'], ['Heizphase / Abkühlphase', `${fmt(tOn, 2)} s / ${fmt(tOff, 2)} s`], ['Einschaltanteil', fmt(tOn / per * 100, 0) + ' %']);
    }
    let mx = 0, mn = 1e9; pts.forEach(([t, y]) => { if (t > tm * 0.5) { mx = Math.max(mx, y); mn = Math.min(mn, y); } });
    rows.push(['Schwankung (2. Hälfte)', `${fmt(mn, 1)} … ${fmt(mx, 1)} °C`]);
    if (w + dl >= ks) rows.push(['Achtung', '<span class="bad">w + Δ ≥ K<sub>S</sub>: der Regler schaltet nie ab!</span>']);
    infoRows($('#zpI'), rows);
    // Kennlinie
    PK.clear(); const Dk = Math.max(dl, 0.001) / Math.max(dl, 1) * (dl > 0 ? 1 : 0.02), s = 1;
    const dd = dl > 0 ? 1 : 0.03;
    PK.path([[-3, 0], [dd, 0], [dd, 1], [3, 1]], { color: 'var(--c5)', width: 2.4 }); PK.path([[-dd, 1], [-dd, 0]], { color: 'var(--c5)', width: 2.4, dash: '1 0' }); PK.line(-dd, 1, dd, 1, { color: 'var(--c5)', width: 2.4 });
    if (dl > 0) { PK.arrow(dd, 0.35, dd, 0.7, { color: 'var(--c5)', head: 7 }); PK.arrow(-dd, 0.7, -dd, 0.35, { color: 'var(--c5)', head: 7 }); PK.arrow(-dd, 1.25, dd, 1.25, { both: true, color: 'var(--c2)', head: 6 }); PK.text(0, 1.25, '2Δ', { anchor: 'middle', dy: -5, color: 'var(--c2)', size: 12 }); PK.text(dd, 0, 'Δ', { anchor: 'middle', dy: 14, size: 12 }); PK.text(-dd, 0, '−Δ', { anchor: 'middle', dy: 14, size: 12 }); }
    PK.text(2.2, 1, 'zu kalt → heizen', { anchor: 'middle', dy: -6, size: 11.5 }); PK.text(-2.2, 0, 'zu warm → aus', { anchor: 'middle', dy: -6, size: 11.5 });
  }
  draw();
})();

/* ================= 17 Spickzettel ================= */
(function () {
  const rows = [
    ['P', 'P', '\\(x_a = K_P x_e\\)', '\\(K_P\\)', '\\([K_P]=\\frac{[x_a]}{[x_e]}\\)', 'springt sofort'],
    ['I', 'I', '\\(\\dot x_a = K_I x_e\\)', '\\(K_I\\,t\\)', '\\([K_I]=\\frac{[x_a]}{[x_e]\\,\\mathrm s}\\), \\(T_I = \\frac1{K_I}\\)', 'Steigung \\(K_I\\hat x_e\\), wächst unbegrenzt'],
    ['PT1', 'PT1', '\\(T\\dot x_a + x_a = K_P x_e\\)', '\\(K_P(1-e^{-t/T})\\)', '\\([T]=\\mathrm s\\)', 'Anfangssteigung \\(K_P/T\\); 63 % bei \\(T\\)'],
    ['PT2', 'PT2', '\\(T^2\\ddot x_a + 2dT\\dot x_a + x_a = K_P x_e\\)', 'Schwing- / Grenz- / Kriechfall', '\\([T]=\\mathrm s\\), \\(d\\) ohne Einheit', 'Anfangssteigung 0; \\(T^2=T_1T_2\\), \\(2dT=T_1+T_2\\)'],
    ['Tt', 'Tt', '\\(x_a(t) = x_e(t-T_t)\\)', '\\(\\sigma(t-T_t)\\)', '\\([T_t]=\\mathrm s\\)', 'nur verschoben, \\(T_t = L/v\\)'],
    ['D', 'D', '\\(x_a = K_D\\dot x_e\\)', 'δ-Impuls bei 0', '\\([K_D]=\\frac{[x_a]\\,\\mathrm s}{[x_e]}\\)', 'nur in Reglern'],
    ['DT1', 'DT1', 'D + PT1 in Reihe', '\\(\\frac{K_D}{T}e^{-t/T}\\)', '\\(\\int h\\,dt = K_D\\)', 'verschmierter Impuls'],
  ];
  $('#spickT').innerHTML = '<tr><th>Symbol</th><th>Glied</th><th>(Differential-)Gleichung</th><th>Sprungantwort h(t)</th><th>Einheiten</th><th>Merkmal</th></tr>' +
    rows.map(r => `<tr><td style="width:150px">${blockSVG(r[0], '', { w: 150, h: 64, inL: '', outL: '' })}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${r[5]}</td></tr>`).join('') +
    `<tr><td colspan="6"><b>Parallelschaltung:</b> Sprungantworten addieren. <b>Reihenschaltung:</b> nicht einfach zusammensetzbar; n PT1 in Reihe ≈ PTn (ähnlich PT2), Anfangssteigung 0. <b>Wendetangente:</b> \\(T_u/T_g\\) klein = gut regelbar. <b>Zwei-Punkt-Regler:</b> pendelt zwischen \\(w\\pm\\Delta\\), Kennlinie mit Hysterese \\(2\\Delta\\).</td></tr>`;
})();

window.addEventListener('load', () => texRender());
