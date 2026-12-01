/* ===== shared.js – Plot-, Simulations- und Diagramm-Bibliothek (AMEC Lernpaket) ===== */
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function fmt(v, dec = 2) {
  if (!isFinite(v)) return '–';
  let r = Math.round(v * 10 ** dec) / 10 ** dec;
  if (Object.is(r, -0)) r = 0;
  return String(r).replace('.', ',');
}
function niceStep(range, target) {
  const raw = range / target, mag = 10 ** Math.floor(Math.log10(raw)), n = raw / mag;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * mag;
}
/* Text mit Index: "x_a", "K_{P,1}" */
function rich(t, s) {
  const re = /_\{([^}]*)\}|_([A-Za-z0-9])/g; let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) svgEl('tspan', {}, t).textContent = s.slice(last, m.index);
    const sub = svgEl('tspan', { 'baseline-shift': 'sub', 'font-size': '72%' }, t);
    sub.textContent = m[1] ?? m[2];
    last = re.lastIndex;
  }
  if (last < s.length) svgEl('tspan', {}, t).textContent = s.slice(last);
}

class Plot {
  constructor(parent, o = {}) {
    this.o = Object.assign({ w: 640, h: 320, padL: 44, padR: 22, padT: 18, padB: 30, xmin: -1, xmax: 10, ymin: -1, ymax: 3,
      xlabel: 't in s', ylabel: 'x_a', grid: true, xstep: null, ystep: null, ylabelEvery: 1, xlabelEvery: 1, font: 13 }, o);
    this.svg = svgEl('svg', { viewBox: `0 0 ${this.o.w} ${this.o.h}`, class: 'plot', role: 'img' }, parent);
    this.id = 'c' + Math.random().toString(36).slice(2, 9);
    this.clear();
  }
  X(x) { const o = this.o; return o.padL + (x - o.xmin) / (o.xmax - o.xmin) * (o.w - o.padL - o.padR); }
  Y(y) { const o = this.o; return o.h - o.padB - (y - o.ymin) / (o.ymax - o.ymin) * (o.h - o.padT - o.padB); }
  setRange(r) { Object.assign(this.o, r); return this; }
  clear() {
    this.svg.innerHTML = '';
    const o = this.o;
    const defs = svgEl('defs', {}, this.svg);
    const cp = svgEl('clipPath', { id: this.id }, defs);
    svgEl('rect', { x: o.padL - 1, y: o.padT - 3, width: o.w - o.padL - o.padR + 2, height: o.h - o.padT - o.padB + 6 }, cp);
    this.gGrid = svgEl('g', { class: 'pgrid' }, this.svg);
    this.gAx = svgEl('g', { class: 'paxes' }, this.svg);
    this.gC = svgEl('g', { 'clip-path': `url(#${this.id})` }, this.svg);
    this.gT = svgEl('g', { class: 'plabels' }, this.svg);
    this.drawAxes();
    return this;
  }
  drawAxes() {
    const o = this.o;
    const xs = o.xstep || niceStep(o.xmax - o.xmin, 10), ys = o.ystep || niceStep(o.ymax - o.ymin, 6);
    const y0 = (o.ymin <= 0 && o.ymax >= 0) ? 0 : o.ymin;
    const x0 = (o.xmin <= 0 && o.xmax >= 0) ? 0 : o.xmin;
    if (o.grid) {
      for (let x = Math.ceil(o.xmin / xs - 1e-9) * xs; x <= o.xmax + 1e-9; x += xs)
        svgEl('line', { x1: this.X(x), x2: this.X(x), y1: this.Y(o.ymin), y2: this.Y(o.ymax), class: 'gl' }, this.gGrid);
      for (let y = Math.ceil(o.ymin / ys - 1e-9) * ys; y <= o.ymax + 1e-9; y += ys)
        svgEl('line', { x1: this.X(o.xmin), x2: this.X(o.xmax), y1: this.Y(y), y2: this.Y(y), class: 'gl' }, this.gGrid);
    }
    // Achsen
    this._axArrow(this.X(o.xmin), this.Y(y0), this.X(o.xmax) + 12, this.Y(y0));
    this._axArrow(this.X(x0), this.Y(o.ymin), this.X(x0), this.Y(o.ymax) - 12);
    let i = 0;
    for (let x = Math.ceil(o.xmin / xs - 1e-9) * xs; x <= o.xmax + 1e-9 && o.xticks !== false; x += xs, i++) {
      if (Math.abs(x - x0) < 1e-9) continue;
      const k = Math.round(x / xs);
      if (k % o.xlabelEvery) continue;
      svgEl('line', { x1: this.X(x), x2: this.X(x), y1: this.Y(y0) - 3, y2: this.Y(y0) + 3, class: 'tick' }, this.gAx);
      const t = svgEl('text', { x: this.X(x), y: this.Y(y0) + o.font + 4, 'text-anchor': 'middle', class: 'tl', 'font-size': o.font - 1 }, this.gAx);
      t.textContent = fmt(x, 3);
    }
    for (let y = Math.ceil(o.ymin / ys - 1e-9) * ys; y <= o.ymax + 1e-9 && o.yticks !== false; y += ys) {
      if (Math.abs(y - y0) < 1e-9) continue;
      const k = Math.round(y / ys);
      if (k % o.ylabelEvery) continue;
      svgEl('line', { x1: this.X(x0) - 3, x2: this.X(x0) + 3, y1: this.Y(y), y2: this.Y(y), class: 'tick' }, this.gAx);
      const t = svgEl('text', { x: this.X(x0) - 6, y: this.Y(y) + 4, 'text-anchor': 'end', class: 'tl', 'font-size': o.font - 1 }, this.gAx);
      t.textContent = fmt(y, 3);
    }
    if (o.xlabel) { const t = svgEl('text', { x: this.X(o.xmax) + 4, y: this.Y(y0) - 7, 'text-anchor': 'end', class: 'al', 'font-size': o.font }, this.gAx); rich(t, o.xlabel); }
    if (o.ylabel) { const t = svgEl('text', { x: this.X(x0) + 8, y: this.Y(o.ymax) - 2, 'text-anchor': 'start', class: 'al', 'font-size': o.font }, this.gAx); rich(t, o.ylabel); }
  }
  _axArrow(x1, y1, x2, y2) {
    svgEl('line', { x1, y1, x2, y2, class: 'ax' }, this.gAx);
    const a = Math.atan2(y2 - y1, x2 - x1), L = 7, W = 3.2;
    const p = [[x2, y2], [x2 - L * Math.cos(a) + W * Math.sin(a), y2 - L * Math.sin(a) - W * Math.cos(a)], [x2 - L * Math.cos(a) - W * Math.sin(a), y2 - L * Math.sin(a) + W * Math.cos(a)]];
    svgEl('polygon', { points: p.map(q => q.join(',')).join(' '), class: 'axh' }, this.gAx);
  }
  _st(e, s = {}) {
    e.setAttribute('style', `stroke:${s.color || 'var(--ink)'};stroke-width:${s.width ?? 2.2};fill:${s.fill || 'none'};stroke-linejoin:round;stroke-linecap:round;` +
      (s.dash ? `stroke-dasharray:${s.dash};` : '') + (s.opacity != null ? `opacity:${s.opacity};` : ''));
    return e;
  }
  path(pts, s = {}) {
    let d = '', pen = false;
    for (const [x, y] of pts) {
      if (!isFinite(x) || !isFinite(y)) { pen = false; continue; }
      const py = Math.max(-5000, Math.min(5000, this.Y(y)));
      d += (pen ? 'L' : 'M') + this.X(x).toFixed(2) + ',' + py.toFixed(2); pen = true;
    }
    return this._st(svgEl('path', { d }, s.top ? this.gT : this.gC), s);
  }
  fn(f, s = {}) {
    const a = Math.max(this.o.xmin, s.from ?? -Infinity), b = Math.min(this.o.xmax, s.to ?? Infinity), n = s.n || 600, pts = [];
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, f(x)]); }
    return this.path(pts, s);
  }
  line(x1, y1, x2, y2, s = {}) { return this.path([[x1, y1], [x2, y2]], s); }
  hline(y, s = {}) { return this.line(s.from ?? this.o.xmin, y, s.to ?? this.o.xmax, y, s); }
  vline(x, s = {}) { return this.line(x, s.from ?? this.o.ymin, x, s.to ?? this.o.ymax, s); }
  /* stückweise konstant: segs = [[t0,v0],[t1,v1],...], before = Wert vor t0 */
  step(segs, s = {}) {
    const before = s.before ?? 0, pts = [[this.o.xmin, before]]; let cur = before;
    for (const [t, v] of segs) { if (t > this.o.xmax) break; pts.push([t, cur], [t, v]); cur = v; }
    pts.push([this.o.xmax, cur]);
    return this.path(pts, s);
  }
  dot(x, y, s = {}) {
    const e = svgEl('circle', { cx: this.X(x), cy: this.Y(y), r: s.r || 4 }, this.gC);
    e.setAttribute('style', `fill:${s.fill || s.color || 'var(--ink)'};stroke:${s.stroke || 'none'};stroke-width:1.5`);
    return e;
  }
  text(x, y, str, s = {}) {
    const t = svgEl('text', { x: this.X(x) + (s.dx || 0), y: this.Y(y) + (s.dy || 0), 'text-anchor': s.anchor || 'start', 'font-size': s.size || this.o.font }, this.gT);
    t.setAttribute('style', `fill:${s.color || 'var(--ink)'};${s.bold ? 'font-weight:650;' : ''}${s.italic ? 'font-style:italic;' : ''}paint-order:stroke;stroke:var(--plotbg);stroke-width:3px;stroke-linejoin:round`);
    rich(t, str); return t;
  }
  /* Pfeil in Datenkoordinaten, Spitze bei (x2,y2); both = Doppelpfeil */
  arrow(x1, y1, x2, y2, s = {}) {
    const g = svgEl('g', {}, s.top ? this.gT : this.gC);
    const X1 = this.X(x1), Y1 = this.Y(y1), X2 = this.X(x2), Y2 = this.Y(y2);
    this._st(svgEl('line', { x1: X1, y1: Y1, x2: X2, y2: Y2 }, g), Object.assign({ width: 1.6 }, s));
    const head = (xa, ya, xb, yb) => {
      const a = Math.atan2(yb - ya, xb - xa), L = s.head || 8, W = (s.head || 8) * 0.42;
      const p = [[xb, yb], [xb - L * Math.cos(a) + W * Math.sin(a), yb - L * Math.sin(a) - W * Math.cos(a)], [xb - L * Math.cos(a) - W * Math.sin(a), yb - L * Math.sin(a) + W * Math.cos(a)]];
      const e = svgEl('polygon', { points: p.map(q => q.join(',')).join(' ') }, g);
      e.setAttribute('style', `fill:${s.color || 'var(--ink)'}`);
    };
    head(X1, Y1, X2, Y2); if (s.both) head(X2, Y2, X1, Y1);
    return g;
  }
  area(f, a, b, s = {}) {
    const n = 300, base = s.base ?? 0, pts = [[a, base]];
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, f(x)]); }
    pts.push([b, base]);
    const d = 'M' + pts.map(([x, y]) => this.X(x).toFixed(2) + ',' + Math.max(-5000, Math.min(5000, this.Y(y))).toFixed(2)).join('L') + 'Z';
    const e = svgEl('path', { d }, this.gC);
    e.setAttribute('style', `fill:${s.fill || 'var(--c1)'};opacity:${s.opacity ?? 0.15};stroke:none`);
    return e;
  }
  band(y1, y2, s = {}) {
    const e = svgEl('rect', { x: this.X(this.o.xmin), width: this.X(this.o.xmax) - this.X(this.o.xmin), y: this.Y(Math.max(y1, y2)), height: Math.abs(this.Y(y1) - this.Y(y2)) }, this.gC);
    e.setAttribute('style', `fill:${s.fill || 'var(--c3)'};opacity:${s.opacity ?? 0.12}`);
    return e;
  }
  legend(items, s = {}) { // items: [{label,color,dash}]
    const x = s.x ?? this.o.w - this.o.padR - 6, y0 = s.y ?? this.o.padT + 6;
    items.forEach((it, i) => {
      const y = y0 + i * 17;
      const l = svgEl('line', { x1: x - 150, x2: x - 128, y1: y, y2: y }, this.gT);
      this._st(l, { color: it.color, dash: it.dash, width: it.width ?? 2.5 });
      const t = svgEl('text', { x: x - 122, y: y + 4, 'font-size': 12 }, this.gT);
      t.setAttribute('style', `fill:var(--ink);paint-order:stroke;stroke:var(--plotbg);stroke-width:3px`);
      rich(t, it.label);
    });
  }
}

/* ---------- Analytische Sprungantworten ---------- */
function pt2unit(T, d) {
  if (d < 1 - 1e-9) {
    const w0 = 1 / T, s = Math.sqrt(1 - d * d), wd = w0 * s;
    return { kind: 'schwing', wd, s,
      h: t => t <= 0 ? 0 : 1 - Math.exp(-d * w0 * t) * (Math.cos(wd * t) + d / s * Math.sin(wd * t)),
      dh: t => t <= 0 ? 0 : w0 / s * Math.exp(-d * w0 * t) * Math.sin(wd * t), tw: null };
  }
  if (Math.abs(d - 1) < 1e-9)
    return { kind: 'grenz', h: t => t <= 0 ? 0 : 1 - (1 + t / T) * Math.exp(-t / T), dh: t => t <= 0 ? 0 : t / (T * T) * Math.exp(-t / T), tw: T, T1: T, T2: T };
  const r = Math.sqrt(d * d - 1), T1 = T * (d + r), T2 = T * (d - r);
  return { kind: 'kriech', T1, T2,
    h: t => t <= 0 ? 0 : 1 - (T1 * Math.exp(-t / T1) - T2 * Math.exp(-t / T2)) / (T1 - T2),
    dh: t => t <= 0 ? 0 : (Math.exp(-t / T1) - Math.exp(-t / T2)) / (T1 - T2),
    tw: T1 * T2 * Math.log(T1 / T2) / (T1 - T2) };
}
/* Wendetangente aus Kurve h (Einheitssprung, Endwert 1) */
function wendetangente(u) {
  if (u.tw == null) return null;
  const hw = u.h(u.tw), sw = u.dh(u.tw);
  return { tw: u.tw, hw, sw, Tu: u.tw - hw / sw, Tg: 1 / sw };
}

/* ---------- Numerische Simulation für beliebige (stückweise konstante) Eingänge ---------- */
function segFn(segs, before = 0) {
  return t => { let v = before; for (const [ts, val] of segs) { if (t >= ts - 1e-12) v = val; else break; } return v; };
}
/* type: P, I, PT1, PT2, Tt, DT1 ; p: {K,T,d,Tt,x0}; Anfangszustand = eingeschwungen mit xe(t0) */
function simElement(type, p, xe, t0, t1, N = 4000) {
  const dt = (t1 - t0) / N, out = [], xe0 = xe(t0 - 1e-9);
  if (type === 'P') { for (let i = 0; i <= N; i++) { const t = t0 + i * dt; out.push([t, p.K * xe(t)]); } return out; }
  if (type === 'Tt') { for (let i = 0; i <= N; i++) { const t = t0 + i * dt; out.push([t, xe(t - p.Tt)]); } return out; }
  if (type === 'I') {
    let y = p.x0 ?? 0; out.push([t0, y]);
    for (let i = 0; i < N; i++) { const t = t0 + i * dt; y += p.K * xe(t + dt / 2) * dt; out.push([t + dt, y]); }
    return out;
  }
  if (type === 'PT1') {
    let y = p.x0 ?? p.K * xe0; out.push([t0, y]); const f = Math.exp(-dt / p.T);
    for (let i = 0; i < N; i++) { const t = t0 + i * dt, u = p.K * xe(t + dt / 2); y = u + (y - u) * f; out.push([t + dt, y]); }
    return out;
  }
  if (type === 'DT1') {
    let s = xe0; out.push([t0, 0]); const f = Math.exp(-dt / p.T);
    for (let i = 0; i < N; i++) { const t = t0 + i * dt, u = xe(t + dt / 2); s = u + (s - u) * f; out.push([t + dt, p.K * (u - s) / p.T]); }
    return out;
  }
  if (type === 'PT2') {
    let y = p.x0 ?? p.K * xe0, v = 0; out.push([t0, y]);
    const sub = Math.max(1, Math.ceil(dt / (p.T / 40))), h = dt / sub, T2 = p.T * p.T, c = 2 * p.d * p.T;
    for (let i = 0; i < N; i++) {
      const t = t0 + i * dt, u = p.K * xe(t + dt / 2);
      for (let j = 0; j < sub; j++) {
        const a = (yy, vv) => (u - yy - c * vv) / T2;
        const k1y = v, k1v = a(y, v);
        const k2y = v + h / 2 * k1v, k2v = a(y + h / 2 * k1y, v + h / 2 * k1v);
        const k3y = v + h / 2 * k2v, k3v = a(y + h / 2 * k2y, v + h / 2 * k2v);
        const k4y = v + h * k3v, k4v = a(y + h * k3y, v + h * k3v);
        y += h / 6 * (k1y + 2 * k2y + 2 * k3y + k4y); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
      }
      out.push([t + dt, y]);
    }
    return out;
  }
  return out;
}
/* Kette von PT1-Gliedern; liefert Array von Kurven [xa1, xa2, ...] */
function simPT1Chain(Ts, K, xe, t0, t1, N = 4000) {
  const dt = (t1 - t0) / N, ys = Ts.map(() => 0), out = Ts.map(() => [[t0, 0]]);
  for (let i = 0; i < N; i++) {
    const t = t0 + i * dt; let u = xe(t + dt / 2);
    Ts.forEach((T, k) => { const uk = (k === 0 ? K : 1) * u; ys[k] = uk + (ys[k] - uk) * Math.exp(-dt / T); u = ys[k]; out[k].push([t + dt, ys[k]]); });
  }
  return out;
}
function tangentFromCurve(pts, yEnd) { // Wendetangente numerisch
  let best = 0, bi = 1;
  for (let i = 1; i < pts.length - 1; i++) { const s = (pts[i + 1][1] - pts[i - 1][1]) / (pts[i + 1][0] - pts[i - 1][0]); if (s > best) { best = s; bi = i; } }
  const [tw, hw] = pts[bi]; const t0 = tw - hw / best;
  return { tw, hw, sw: best, Tu: t0, Tg: yEnd / best };
}

/* ---------- Blocksymbole der Grundglieder ---------- */
function iconPath(type, x, y, w, h) { // Kurve im Kästchen (Pixel)
  const P = (u, v) => `${(x + u * w).toFixed(1)},${(y + h - v * h).toFixed(1)}`; let pts = [];
  const N = 40;
  switch (type) {
    case 'P': return `M${P(0, 0.12)}L${P(0.08, 0.12)}L${P(0.08, 0.72)}L${P(1, 0.72)}`;
    case 'I': return `M${P(0.06, 0.12)}L${P(1, 0.85)}`;
    case 'PT1': for (let i = 0; i <= N; i++) { const u = i / N; pts.push(P(0.05 + u * 0.95, 0.1 + 0.72 * (1 - Math.exp(-u * 5)))); } return 'M' + pts.join('L');
    case 'PT2': { const f = pt2unit(1, 0.18).h; for (let i = 0; i <= N * 2; i++) { const u = i / (N * 2); pts.push(P(0.05 + u * 0.95, 0.1 + 0.55 * f(u * 16))); } return 'M' + pts.join('L'); }
    case 'PT2k': { const f = pt2unit(1, 1.6).h; for (let i = 0; i <= N; i++) { const u = i / N; pts.push(P(0.05 + u * 0.95, 0.1 + 0.72 * f(u * 9))); } return 'M' + pts.join('L'); }
    case 'Tt': return `M${P(0, 0.12)}L${P(0.45, 0.12)}L${P(0.45, 0.72)}L${P(1, 0.72)}`;
    case 'D': return `M${P(0, 0.12)}L${P(0.1, 0.12)}L${P(0.1, 0.95)}L${P(0.12, 0.12)}L${P(1, 0.12)}`;
    case 'DT1': for (let i = 0; i <= N; i++) { const u = i / N; pts.push(P(0.1 + u * 0.9, 0.12 + 0.8 * Math.exp(-u * 5))); } return `M${P(0, 0.12)}L${P(0.1, 0.12)}L` + pts.join('L');
  }
  return '';
}
/* Blockschaltbild eines Grundglieds als SVG-String */
function blockSVG(type, param = '', o = {}) {
  const inL = o.inL ?? 'x_e', outL = o.outL ?? 'x_a', W = o.w ?? 250, H = o.h ?? 92;
  const bx = W / 2 - 34, by = 14, bw = 68, bh = 44;
  const sub = s => s.replace(/_\{([^}]*)\}|_([A-Za-z0-9])/g, (m, a, b) => `<tspan baseline-shift="sub" font-size="72%">${a ?? b}</tspan>`);
  return `<svg class="blk" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <line x1="6" y1="${by + bh / 2}" x2="${bx - 2}" y2="${by + bh / 2}" class="bl"/><polygon points="${bx},${by + bh / 2} ${bx - 8},${by + bh / 2 - 4} ${bx - 8},${by + bh / 2 + 4}" class="bh"/>
  <line x1="${bx + bw}" y1="${by + bh / 2}" x2="${W - 8}" y2="${by + bh / 2}" class="bl"/><polygon points="${W - 4},${by + bh / 2} ${W - 12},${by + bh / 2 - 4} ${W - 12},${by + bh / 2 + 4}" class="bh"/>
  <text x="${(bx) / 2}" y="${by + bh / 2 - 7}" text-anchor="middle" class="bt" font-style="italic">${sub(inL)}</text>
  <text x="${bx + bw + (W - bx - bw) / 2}" y="${by + bh / 2 - 7}" text-anchor="middle" class="bt" font-style="italic">${sub(outL)}</text>
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" class="bb"/>
  <path d="M${bx + 9},${by + bh - 6}L${bx + bw - 6},${by + bh - 6}M${bx + 9},${by + bh - 6}L${bx + 9},${by + 5}" class="bax"/>
  <path d="${iconPath(type, bx + 10, by + 6, bw - 18, bh - 13)}" class="bcurve"/>
  <text x="${W / 2}" y="${by + bh + 20}" text-anchor="middle" class="bt">${sub(param)}</text>
</svg>`;
}

/* ---------- Regelkreis-/Steuerketten-Diagramm (Layout wie im Skript S. 2) ---------- */
function wrapLines(s, n) {
  if (!s) return [];
  const out = []; for (const part of String(s).split('\n')) {
    let cur = ''; for (const w of part.split(' ')) { if ((cur + ' ' + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) out.push(cur);
  } return out;
}
function regelkreisSVG(L = {}, opt = {}) {
  const W = 860, H = opt.steuerung ? 210 : 300, ym = opt.steuerung ? 140 : 150;
  const g = [];
  const sub = s => String(s).replace(/_\{([^}]*)\}|_([A-Za-z0-9])/g, (m, a, b) => `<tspan baseline-shift="sub" font-size="72%">${a ?? b}</tspan>`);
  const txt = (x, y, s, cls = 'rt', anchor = 'middle') => g.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${sub(s)}</text>`);
  const arrow = (x1, y1, x2, y2, cls = 'rl') => {
    g.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`);
    const a = Math.atan2(y2 - y1, x2 - x1), Lh = 9, Wh = 4;
    g.push(`<polygon class="rh" points="${x2},${y2} ${x2 - Lh * Math.cos(a) + Wh * Math.sin(a)},${y2 - Lh * Math.sin(a) - Wh * Math.cos(a)} ${x2 - Lh * Math.cos(a) - Wh * Math.sin(a)},${y2 - Lh * Math.sin(a) + Wh * Math.cos(a)}"/>`);
  };
  const box = (x, w, name, desc) => {
    g.push(`<rect x="${x}" y="${ym - 22}" width="${w}" height="44" class="rb"/>`); txt(x + w / 2, ym + 5, name, 'rt rbname');
    wrapLines(desc, Math.round(w / 6.6)).forEach((l, i) => txt(x + w / 2, ym + 40 + i * 15, l, 'rd'));
  };
  const label = (x, y, role, sym, desc, nRole = 14) => { // Beschriftung über einem Pfeil (von unten nach oben gestapelt)
    const lines = [];
    wrapLines(role, nRole).forEach(l => lines.push([l, 'rt']));
    if (sym) lines.push([sym, 'rt rsym']);
    let yy = y - (lines.length - 1) * 15;
    const dl = wrapLines(desc, 19);
    let yd = yy - 17 - dl.length * 14;
    dl.forEach((l, i) => txt(x, yd + 12 + i * 14, l, 'rd'));
    lines.forEach(([l, c], i) => txt(x, yy + i * 15, l, c));
  };
  if (opt.steuerung) {
    arrow(20, ym, 200, ym); label(105, ym - 10, L.yRole || 'Stellgröße', L.ySym || 'y', L.y);
    box(200, 140, L.stellgliedName || 'Stellglied', L.stellglied);
    arrow(340, ym, 470, ym);
    box(470, 160, L.streckeName || 'Steuerstrecke', L.strecke);
    arrow(500, 22, 500, ym - 22); txt(510, 32, 'Störgröße z', 'rt', 'start'); wrapLines(L.z, 26).forEach((l, i) => txt(510, 48 + i * 14, l, 'rd', 'start'));
    arrow(630, ym, 830, ym); label(735, ym - 10, L.xRole || '„Regel“größe (Steuergröße)', L.xSym || 'x', L.x, 18);
    return `<svg class="rk" viewBox="0 0 ${W} ${H}">${g.join('')}</svg>`;
  }
  const zlab = (x0, y0, n = 17) => { txt(x0, y0, 'Störgröße z', 'rt', 'start'); wrapLines(L.z, n).forEach((l, i) => txt(x0, y0 + 16 + i * 14, l, 'rd', 'start')); };
  const cx = 150;
  arrow(14, ym, cx - 10, ym); label(78, ym - 10, 'Führungsgröße', 'w', L.w);
  g.push(`<circle cx="${cx}" cy="${ym}" r="10" class="rc"/>`); txt(cx - 18, ym + 26, '−', 'rt');
  arrow(cx + 10, ym, 240, ym); label(196, ym - 10, 'Regeldifferenz', 'e = w − x', L.e);
  box(240, 120, 'Regler', L.regler);
  arrow(360, ym, 440, ym); label(400, ym - 10, 'Stellgröße', 'y', L.y);
  box(440, 120, 'Stellglied', L.stellglied);
  arrow(560, ym, 610, ym);
  box(610, 130, 'Regelstrecke', L.strecke);
  arrow(632, 26, 632, ym - 22); zlab(642, 36);
  arrow(740, ym, 850, ym); label(800, ym - 10, 'Regelgröße', 'x', L.x);
  g.push(`<circle cx="795" cy="${ym}" r="3.5" class="rdot"/>`);
  g.push(`<polyline points="795,${ym} 795,${H - 46} ${cx},${H - 46}" class="rl" fill="none"/>`); arrow(cx, H - 46, cx, ym + 10);
  txt(470, H - 52, 'Messglied (Messfühler, Sensor)', 'rt');
  wrapLines(L.mess, 60).forEach((l, i) => txt(470, H - 28 + i * 14, l, 'rd'));
  if (opt.aufschaltung) {
    g.push(`<polyline points="632,40 300,40 300,${ym - 24}" class="rl rdash" fill="none"/>`); arrow(300, ym - 40, 300, ym - 23, 'rl rdash');
    txt(420, 32, opt.aufschaltung, 'rd');
  }
  return `<svg class="rk" viewBox="0 0 ${W} ${H}">${g.join('')}</svg>`;
}
/* Zwei-Punkt-Regler an PT1-/PT2-Strecke; Start bei 0, Heizung an */
function simZweipunkt(o) {
  const { ks, T, w, dl, tmax, pt2 = false, d = 1, N = 8000 } = o, dt = tmax / N;
  let x = 0, v = 0, on = true; const pts = [[0, 0]], ypts = [[0, 1]];
  for (let i = 0; i < N; i++) {
    if (on && x > w + dl) on = false; else if (!on && x < w - dl) on = true;
    const u = on ? ks : 0;
    if (!pt2) x = u + (x - u) * Math.exp(-dt / T);
    else { const a = (u - x - 2 * d * T * v) / (T * T); v += a * dt; x += v * dt; }
    pts.push([(i + 1) * dt, x]); ypts.push([(i + 1) * dt, on ? 1 : 0]);
  }
  return { pts, ypts };
}
/* KaTeX-Hilfen */
function texRender(root = document.body) {
  if (window.renderMathInElement) renderMathInElement(root, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
}
