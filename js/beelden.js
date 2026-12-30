'use strict';
// De visualisaties. Elke klasse tekent zichzelf; `r` = hoeveel hints open zijn, `done` = goed beantwoord.

// ================= GETALLENLIJN =================
class Line extends Viz {
  // min max big sm fmt | jumps:[{a,b,l,at}] ends ask | v goal tol (sleepbaar punt) mute
  init() { this.big ??= 10; this.sm ??= 1; this.fmt ??= String; this.jumps ??= []; }
  X(v) { return this.x0 + (v - this.min) / (this.max - this.min) * this.W; }
  axis(g, w, h) {
    this.lb = [];
    const p = Math.max(30, Math.min(56, w * .08)); this.x0 = p; this.W = w - 2 * p; const y = this.y = Math.min(h * .66, h - (this.v != null || this.p ? 116 : 144)), u = this.W / (this.max - this.min);
    RR(g, p - 16, y - 4, this.W + 32, 8, 4, P.line);
    if (!this.mute && u * this.sm >= 4.5) for (let v = this.min; v <= this.max; v += this.sm) L(g, this.X(v), y - 6, this.X(v), y + 6, P.dim, 1.5);
    const big = this.mute ? [this.max - this.min, (this.max - this.min) / 2, this.big][Math.min(this.done ? 2 : this.r, 2)] : this.big;
    const fz = w > 600 ? 21 : 16; g.font = `500 ${fz}px ${FONT}`;
    const need = Math.max(g.measureText(this.fmt(this.max)).width, g.measureText(this.fmt(this.min)).width) + 10;
    let k = 1; while (big * k * u < need && k < 100) k++;
    for (let v = this.min, i = 0; v <= this.max + 1e-6; v += big, i++) { L(g, this.X(v), y - 13, this.X(v), y + 13, P.ink, 3); if (i % k === 0) T(g, this.fmt(v), this.X(v), y + 30, fz, P.dim, 'center', 500); }
  }
  arc(g, j, t, c, h) {
    const a = this.X(j.a), b = this.X(j.b), H = Math.min(h * .44, this.y - 48, 22 + Math.abs(b - a) * (this.x0 > 50 ? .55 : .42)), y = this.y - 8; let x = a, yy = y;
    g.beginPath(); g.moveTo(a, y);
    for (let i = 1; i <= 30; i++) { const s = i / 30 * t; x = a + (b - a) * s; yy = y - 4 * H * s * (1 - s); g.lineTo(x, yy); }
    g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); C(g, x, yy, 7, c);
    if (t > .6 && j.l) { g.font = `600 21px ${FONT}`; const m = (a + b) / 2, q = g.measureText(j.l).width / 2 + 4; let ly = y - H - 16; while (this.lb.some(o => Math.abs(o[0] - m) < o[1] + q && Math.abs(o[2] - ly) < 24)) ly -= 8; this.lb.push([m, q, ly]); g.globalAlpha = (t - .6) / .4; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = P.bg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(j.l, m, Math.max(14, ly) + 1); T(g, j.l, m, Math.max(14, ly), 21, c); g.globalAlpha = 1; }
  }
  pills(g, ps) {
    ps.sort((p, q) => p.v - q.v); let end = [-99, -99, -99];
    for (const p of ps) {
      g.font = `600 18px ${FONT}`; const x = this.X(p.v), w = Math.max(31, g.measureText(p.s).width + 16); let row = 0;
      while (row < 2 && x - w / 2 < end[row] + 3) row++;
      end[row] = x + w / 2; C(g, x, this.y, 9, p.c, P.bg, 3); pill(g, p.s, x, this.y + 60 + row * 32, p.c, 18);
    }
  }
  draw(g, w, h) {
    this.axis(g, w, h); const J = this.jumps, ps = [];
    if (J.length) {
      ps.push({ v: J[0].a, s: this.fmt(J[0].a), c: P.a });
      const last = J[J.length - 1].b;
      J.forEach((j, i) => {
        const open = this.open(j.at ?? i), t = this.A('j' + i, open ? 1 : 0);
        if (t > .01) this.arc(g, j, t, PAL(i + 1), h);
        if ((t > .9 || (this.ends && j.b === last)) && !ps.some(p => p.v === j.b)) ps.push({ v: j.b, s: j.b === this.ask && !this.done ? '?' : this.fmt(j.b), c: this.done && j.b === last ? P.ok : PAL(i + 1) });
      });
      this.pills(g, ps);
    }
    if (this.v != null) {
      const x = this.X(this.v), y = this.y, c = this.done ? P.ok : P.c;
      L(g, x, y, x, y - 58, c, 5); C(g, x, y, 8, c, P.bg);
      if (this.done && this.lab) { C(g, x, y - 74, 25, c); this.lab(g, x, y - 74); } else greep(g, x, y - 74, 25);
    }
  }
  set(x) { this.v = clamp(Math.round((x - this.x0) / this.W * (this.max - this.min) + this.min), this.min, this.max); this.touched = true; }
  down(x) { if (this.v != null && !this.done) { this.set(x); return true; } }
  move(x) { if (this.v != null && !this.done) this.set(x); }
  ok() { return Math.abs(this.v - this.goal) <= (this.tol || 0); }
  solve() { this.v = this.goal; }
}
// slimme sprongen: eerst naar het tiental, dan tientallen, dan de rest
function sprongen(a, b) {
  const s = b >= a ? 1 : -1, out = []; let p = a;
  const go = q => { if (q !== p) { out.push({ a: p, b: q, l: (s > 0 ? '+' : '−') + Math.abs(q - p) }); p = q; } };
  const ten = s > 0 ? Math.ceil(a / 10) * 10 : Math.floor(a / 10) * 10;
  if ((b - ten) * s >= 0) go(ten);
  const t2 = s > 0 ? Math.floor(b / 10) * 10 : Math.ceil(b / 10) * 10; if ((t2 - p) * s > 0) go(t2);
  go(b); return out;
}
// andere manier: eerst tientallen, en wel zoveel dat je er het dichtst bij uitkomt; dan een klein stukje vooruit of terug
function tienSprongen(a, b) {
  const s = b >= a ? 1 : -1, d = Math.abs(b - a), t = (d % 10 > 5 ? Math.ceil(d / 10) : Math.floor(d / 10)) * 10, m = a + s * t;
  return [[a, m], [m, b]].filter(([p, q]) => p !== q).map(([p, q]) => ({ a: p, b: q, l: (q > p ? '+' : '−') + Math.abs(q - p) }));
}
const min_ = v => v < 0 ? '−' + -v : String(v || 0); // getal met een echt minteken
class Jumper extends Line { // Ontdek: twee punten slepen; manier = sprongen of tienSprongen. De punten blijven staan als je van trucje wisselt.
  static nu = { p: [34, 56], neg: false };
  init() { this.fmt = min_; this.zet(Jumper.nu.neg); super.init(); }
  zet(neg) { const [lo, hi] = neg ? [-60, 60] : [0, 100]; Object.assign(this, { min: lo, max: hi, p: Jumper.nu.p.map(v => clamp(v, lo, hi)) }); Jumper.nu = { p: this.p, neg }; }
  balk() { return [[false, '0 tot 100'], [true, '−60 tot 60']].map(([n, h]) => ({ h, op: Jumper.nu.neg === n, doe: () => this.zet(n) })); }
  draw(g, w, h) {
    this.axis(g, w, h); const [a, b] = this.p, J = this.manier(a, b), y = this.y;
    if (this.min < 0) { const x = this.X(0); L(g, x, Math.max(12, y - h * .56), x, y + 15, P.fout, 5); RR(g, x - 14, y + 18, 28, 24, 6, P.bg); T(g, '0', x, y + 30, w > 600 ? 23 : 18, P.fout, 'center', 700); }
    J.forEach((j, i) => { const c = PAL(i + 1), s = Math.sign(j.b - j.a); this.arc(g, j, 1, c, h); for (let v = j.a + s * 10; (j.b - v) * s > 0 && Math.abs(j.b - j.a) % 10 === 0; v += s * 10) C(g, this.X(v), y, 6, c, P.bg, 2); });
    [[a, P.a], [b, P.c]].forEach(([v, c]) => { C(g, this.X(v), y, 14, c, P.bg, 4); });
    const near = Math.abs(this.X(a) - this.X(b)) < 62; pill(g, min_(a), this.X(a), y + 62, P.a); pill(g, min_(b), this.X(b), y + (near ? 98 : 62), P.c);
  }
  som() { const [a, b] = this.p; return `${kl('a', min_(a))} ${b >= a ? '+' : '−'} ${Math.abs(b - a)} = ${kl('c', min_(b))}`; }
  val(x) { return clamp(Math.round((x - this.x0) / this.W * (this.max - this.min)) + this.min, this.min, this.max); }
  down(x) { this.k = Math.abs(x - this.X(this.p[0])) < Math.abs(x - this.X(this.p[1])) ? 0 : 1; this.move(x); return true; }
  move(x) { this.p[this.k] = this.val(x); }
}

// ================= HOKJES: 10, 20, 100 =================
class Cells extends Viz {
  // total n fills:[tot,...] | d num (deel van 100)
  part(i) { // in welk stuk zit hokje i als je 100 in d stukken knipt?
    const x = i % 10, y = Math.floor(i / 10), d = this.d;
    if (d === 4) return (x > 4 ? 1 : 0) + (y > 4 ? 2 : 0);
    if (d === 20) return y * 2 + (x > 4 ? 1 : 0);
    return Math.floor(y / (10 / d));
  }
  draw(g, w, h) {
    const rows = this.total / 10, bead = rows < 5, s = Math.min((w - 24) / 10.4, (h - 24) / (bead ? rows * 1.35 : 10.4), 74), gap = s * .4, x0 = (w - s * 10 - gap) / 2, y0 = (h - (bead ? rows * s * 1.35 : s * 10 + gap)) / 2; this.geo = { x0, y0, s, gap };
    for (let r = 0; r < rows && bead; r++) L(g, x0 - 6, y0 + s * (.67 + r * 1.35), x0 + s * 10 + gap + 6, y0 + s * (.67 + r * 1.35), P.dim, 4);
    for (let i = 0; i < this.total; i++) {
      const c = i % 10, r = Math.floor(i / 10), x = x0 + c * s + (c > 4 ? gap : 0) + s / 2, y = bead ? y0 + s * (.67 + r * 1.35) : y0 + r * s + (r > 4 ? gap : 0) + s / 2;
      let col = null, k = -1;
      if (this.d) { k = this.part(i); if (k < this.num) col = this.num > 1 ? PAL(k) : P.a; else if (this.open(0)) col = null; }
      else if (i < this.n) col = P.a; else k = this.fills.findIndex(f => i < f);
      const t = this.d ? (col ? 1 : 0) : i < this.n ? 1 : this.A('c' + i, this.open(k) ? 1 : 0);
      const fc = this.d ? col : i < this.n ? P.a : PAL(k + 1);
      if (bead) { C(g, x, y, s * .44, P.bg, P.line, 4); if (t) C(g, x, y, s * .46 * t, fc); if (t > .9) C(g, x - s * .13, y - s * .14, s * .09, soft('#ffffff', .6)); }
      else { RR(g, x - s * .45, y - s * .45, s * .9, s * .9, s * .2, P.line); if (t) RR(g, x - s * .45 * t, y - s * .45 * t, s * .9 * t, s * .9 * t, s * .2, fc); }
    }
    if (this.d && this.open(0)) for (let k = 0; k < this.d; k++) {
      const is = seq(100).filter(i => this.part(i) === k), xs = is.map(i => i % 10), ys = is.map(i => Math.floor(i / 10)), px = v => v * s + (v > 4 ? gap : 0);
      const cx = x0 + (px(Math.min(...xs)) + px(Math.max(...xs)) + s) / 2, cy = y0 + (px(Math.min(...ys)) + px(Math.max(...ys)) + s) / 2;
      const z = Math.min(s * (this.d > 10 ? .6 : this.d > 5 ? .62 : 1), 30); if (k < this.num) pill(g, String(this.unit), cx, cy, P.bg, z), T(g, String(this.unit), cx, cy, z, P.ink); else if (this.done) T(g, String(this.unit), cx, cy, z, P.dim);
    }
  }
}
// ================= VRIENDJES =================
// Ontdek: één totaal in twee stukken. Lijn, Cirkel en Blok (ruimte.js) tonen hetzelfde paar en onthouden het samen.
class Vriendjes extends Viz {
  static nu = { tot: 10, v: 2 };
  init() { Object.assign(this, Vriendjes.nu); }
  zetV(v, tot = this.tot) { Object.assign(this, { v, tot }); Vriendjes.nu = { v, tot }; }
  balk() { return [3, 4, 5, 8, 10, 12, 16, 60, 100].map(t => ({ h: String(t), op: t === this.tot, doe: () => { this.a = {}; this.zetV(clamp(Math.round(this.v / this.tot * t), 1, t - 1), t); } })); }
  som() { return `${kl('a', this.v)} + ${kl('b', this.tot - this.v)} = ${this.tot}`; }
  // grootste groep die aan beide kanten past; heel veel kleine groepjes zeggen niets meer, dan losse
  get groep() { const n = gcd(this.v, this.tot); return this.tot / n > 20 ? 1 : n; }
  keer(i) { const { v, tot, groep: n } = this, q = i ? tot - v : v; return n > 1 && v > 0 && v < tot ? `${q / n} × ${n} = ${q}` : ''; }
  // Twee losse onderdelen per kant (0 = blauw, 1 = oranje); x is het midden, beide geven hun breedte terug en meten alleen als x ontbreekt.
  // getal: groot het getal met de som van de groepjes eronder; y is de bovenkant, hoogte = Vriendjes.hoog
  static hoog = 92;
  getal(g, i, x, y) {
    const q = i ? this.tot - this.v : this.v, som = this.keer(i); if (!q) return 0; g.font = `700 64px ${FONT}`; let b = g.measureText(String(q)).width; g.font = `600 21px ${FONT}`; if (som) b = Math.max(b, g.measureText(som).width);
    if (x !== undefined) { T(g, String(q), x, y + 28, 64, i ? P.b : P.a, 'center', 700); if (som) T(g, som, x, y + 80, 21); } return b;
  }
  // breuk: de breuk en, als het kan, de vereenvoudigde breuk; y is het midden
  breuk(g, i, x, y) {
    const { v, tot } = this, q = i ? tot - v : v, d = gcd(q, tot), c = i ? P.b : P.a, z = 24, m = t => { g.font = `600 ${z}px ${FONT}`; return g.measureText(String(t)).width + 6; }; if (!q) return 0;
    const kort = d > 1, heel = q === tot, f1 = m(tot), f2 = kort ? m(heel ? 1 : tot / d) : 0, is = kort ? 34 : 0, b = f1 + is + f2, l = x - b / 2; if (x === undefined) return b;
    frac(g, q, tot, l + f1 / 2, y, z, c); if (kort) { T(g, '=', l + f1 + is / 2, y, z); if (heel) T(g, '1', l + b - f2 / 2, y, z, c); else frac(g, q / d, tot / d, l + b - f2 / 2, y, z, c); } return b;
  }
}
// Lijn en Cirkel tonen groepjes op dezelfde manier: losse stukken, een zachte ronde achtergrond per groep, en wit tussen de groepen.
class Lijn extends Vriendjes { // schuif tussen de bollen
  draw(g, w, h) {
    const { tot, v } = this, cols = tot === 60 ? 12 : tot > 16 ? 10 : tot > 10 && w < (tot === 16 ? 720 : 520) ? tot / 2 : tot, rows = tot / cols, een = rows === 1, kop = Vriendjes.hoog + 14, voet = 86, echt = v > 0 && v < tot && this.groep > 1, n = echt ? this.groep : 1;
    // s = plek van één bol, extra = sprong tussen twee groepen; ruimte voor de meeste sprongen, zodat de bollen bij het slepen even groot blijven
    const meest = cols / Math.max(2, Math.ceil(tot / 20)) - 1, s = Math.min((w - 40) / (cols + .3 * meest + .8), (h - kop - voet - 12) / (een ? 1.44 : rows * 1.3), 88), extra = s * .3, py = s * 1.3, gat = een ? Math.max(s * .75, 34) : 0;
    const hoogte = een ? Math.max(s * 1.44, 64) : rows * py, top = Math.max(6, (h - kop - voet - hoogte) / 2), y0 = top + kop, Y = r => y0 + (een ? hoogte / 2 : (r + .5) * py);
    // een groep van meer dan een rij: spring in elke rij op dezelfde plek, dan blijven de kolommen recht
    const maat = n > cols ? gcd(n, cols) : n, sprong = i => { let k = 0; if (echt) for (let c = 1; c <= i % cols; c++) { const q = i - i % cols + c; if ((n > cols ? c : q) % maat === 0 && !(een && q === v)) k++; } return k; }, breed = cols * s + gat + extra * Math.max(...seq(rows).map(r => sprong(r * cols + cols - 1))), x0 = (w - breed) / 2;
    const X = i => x0 + (i % cols + .5) * s + sprong(i) * extra + (een && i >= v ? gat : 0), px = seq(tot).map(i => this.A('x' + i, X(i), X(i))); Object.assign(this, { w, cols, rows, y0, py, stap: s + extra * meest / 2.6 / cols });
    if (this.vorige !== n) { this.vorige = n; this.a.groep = 0; } const t = this.A('groep', 1);
    if (echt) for (let k = 0; k < tot / n; k++) this.vlak(g, k * n, (k + 1) * n - 1, px, Y, s * .48, tint(k * n < v ? P.a : P.b, .28 * t));
    for (let i = 0; i < tot; i++) { const x = px[i], y = Y(Math.floor(i / cols)); C(g, x, y, s * .36, i < v ? P.a : P.b); if (s > 26) C(g, x - s * .11, y - s * .12, s * .065, soft('#ffffff', .55)); }
    // schuif
    let hx, hy; if (een) { hx = this.A('hx', (v ? X(v - 1) + s / 2 : x0) + gat / 2, (v ? X(v - 1) + s / 2 : x0) + gat / 2); hy = Y(0); RR(g, hx - 5, y0, 10, hoogte, 5, P.ink); }
    else { // trapje om de blauwe bollen heen; precies op een rijgrens is het één rechte lijn
      const r = Math.floor(v / cols), c = v % cols, yb = y0 + r * py, xl = x0 - 6, xr = x0 + breed + 6; if (c) { hx = (X(v - 1) + X(v)) / 2; hy = Y(r); [[xr, yb, hx, yb], [hx, yb, hx, yb + py], [hx, yb + py, xl, yb + py]].forEach(q => L(g, ...q, P.ink, 5)); } else { hx = xl - 8; hy = yb; L(g, xl, yb, xr, yb, P.ink, 5); }
    }
    this.knop = [hx, hy]; greep(g, hx, hy, clamp(s * .3, 15, 22));
    // boven het midden van elke kant het getal, eronder de breuk, zonder over elkaar te vallen
    const [ba, bb] = [0, 1].map(i => Math.max(this.getal(g, i), this.breuk(g, i)) / 2), kwart = Math.max(cols * s * .25, 12 + ba, 12 + bb);
    let xa = Math.max(een && v ? (X(0) + X(v - 1)) / 2 : w / 2 - kwart, 14 + ba), xb = Math.min(een && v < tot ? (X(v) + X(tot - 1)) / 2 : w / 2 + kwart, w - 14 - bb); if (v === tot) xa = w / 2; if (!v) xb = w / 2;
    if (v && v < tot) { const te = xa + ba + bb + 24 - xb; if (te > 0) { const m = Math.min(te, w - 14 - bb - xb); xb += m; xa -= te - m; } }
    const yf = y0 + hoogte + 46; if (v) xa = this.A('xa', xa, xa); if (v < tot) xb = this.A('xb', xb, xb); [xa, xb].forEach((x, i) => { this.getal(g, i, x, top); this.breuk(g, i, x, yf); });
  }
  vlak(g, a, b, px, Y, R, c) { // achtergrond van bol a t/m b: halve cirkel aan begin en eind; loopt de groep door op een volgende rij, dan is dat eind recht
    const { cols } = this, rij = i => Math.floor(i / cols), over = r => { const van = Math.max(a, r * cols), tm = Math.min(b, (r + 1) * cols + cols - 1) - cols; return r >= rij(a) && r < rij(b) && tm >= van ? [van, tm] : null; }; g.fillStyle = c;
    for (let r = rij(a); r <= rij(b); r++) {
      const i = Math.max(a, r * cols), j = Math.min(b, r * cols + cols - 1), y = Y(r); RR(g, px[i] - R, y - R, px[j] - px[i] + 2 * R, 2 * R, R, c);
      if (i > a && !over(r - 1)) g.fillRect(px[i] - R * 1.25, y - R, R * 1.25, 2 * R); if (j < b && !over(r)) g.fillRect(px[j], y - R, R * 1.25, 2 * R);
      const o = over(r); if (o) poly(g, [[px[o[0]] - R, y], [px[o[1]] + R, y], [px[o[1] + cols] + R, Y(r + 1)], [px[o[0] + cols] - R, Y(r + 1)]], c); // rijen van één groep aan elkaar
    }
  }
  zet(x, y) {
    const { cols, rows, y0, py, tot, stap, w } = this, c = clamp(Math.round((x - w / 2) / stap + cols / 2), 0, cols);
    this.zetV(rows === 1 ? c : clamp(Math.floor((y - y0) / py), 0, rows - 1) * cols + c);
  }
  down(x, y) { // pak je de knop zelf, dan blijft het getal staan tot je echt sleept
    const { cols, rows, y0, py, stap, w, v, knop: [kx, ky] } = this, r = Math.min(Math.floor(v / cols), rows - 1); this.mis = [0, 0]; this.van = [x, y];
    if (Math.hypot(x - kx, y - ky) < 32) this.mis = [w / 2 + (v - r * cols - cols / 2) * stap - x, rows === 1 ? 0 : y0 + (r + .5) * py - y]; else this.zet(x, y); return true;
  }
  move(x, y) { const k = Math.max(0, 1 - Math.hypot(x - this.van[0], y - this.van[1]) / this.stap / 3); this.zet(x + this.mis[0] * k, y + this.mis[1] * k); } // daarna gewoon onder de vinger
}
class Cirkel extends Vriendjes { // zelfde stukken, maar rond: vanaf boven met de klok mee
  draw(g, w, h) {
    const { tot, v } = this, breed = w > h * 1.15, H = Vriendjes.hoog, bh = breed ? h : h - H - 82, R = Math.min(breed ? w / 2 - 172 : w / 2 - 28, bh / 2 - 26, 290), cx = w / 2, cy = bh / 2, echt = v > 0 && v < tot && this.groep > 1, n = echt ? this.groep : 1; Object.assign(this, { cx, cy });
    // boog = breedte van één punt aan de rand; daaruit volgen witruimte, afronding en de rand van de achtergrond
    const boog = R * TAU / tot, gat = clamp(boog * .16, 3, 12), rond = clamp(boog * .15, 1.5, 11), rand = clamp(boog * .1, 4, 10), wit = clamp(boog * .15, 8, 15);
    // de groepen springen vanuit het midden naar buiten, precies genoeg voor achtergrond en witruimte
    const uit = echt ? (2 * rand + wit - gat) / 2 / Math.sin(Math.PI * n / tot) : 0, r0 = R - uit - (echt ? rand : 0), r = this.A('r', r0, r0), hoek = this.A('v', v / tot, v / tot), P0 = (d, s) => [cx + Math.cos(UP + d * TAU) * s, cy + Math.sin(UP + d * TAU) * s];
    if (this.vorige !== n) { this.vorige = n; this.a.groep = 0; } const t = this.A('groep', 1), mid = k => P0((k + .5) * n / tot, uit);
    if (echt) for (let k = 0; k < tot / n; k++) punt(g, ...mid(k), r, k * n / tot, (k + 1) * n / tot, gat, rond, tint(k * n < v ? P.a : P.b, .28 * t), rand);
    for (let i = 0; i < tot; i++) { const [x, y] = mid(Math.floor(i / n)); punt(g, this.A('x' + i, x - cx) + cx, this.A('y' + i, y - cy) + cy, r, i / tot, (i + 1) / tot, gat, rond, i < v ? P.a : P.b); }
    L(g, ...P0(0, 0), ...P0(0, R + 8), P.ink, 5); L(g, ...P0(0, 0), ...P0(hoek, R), P.ink, 5); C(g, cx, cy, 7, P.ink); greep(g, ...P0(hoek, R + 2), clamp(R * .1, 17, 22), hoek * TAU);
    // blauw begint rechtsboven, dus blauw rechts; de breuk helemaal aan de buitenkant, zo nodig lager waar de cirkel smaller is
    const ruim = w / 2 - R - 28 - 130 > 150;
    [0, 1].forEach(i => {
      const d = i ? -1 : 1, x = breed ? cx + d * (R + 28 + Math.max(this.getal(g, i) / 2, 60)) : cx + d * Math.min(w * .25, 140), y = breed ? cy - H / 2 : h - H - 78, f = this.breuk(g, i);
      this.getal(g, i, x, y); this.breuk(g, i, breed ? cx + d * (w / 2 - 18 - f / 2) : x, breed ? (ruim ? cy : cy + R * .8) : h - 42);
    });
  }
  // stuk onder de vinger, 0 t/m tot - 1; vijftallen trekken een beetje
  stuk(x, y) { const d = (Math.atan2(y - this.cy, x - this.cx) - UP) / TAU, q = (d - Math.floor(d)) * this.tot, vijf = Math.round(q / 5) * 5; return (this.tot > 16 && Math.abs(q - vijf) < .9 ? vijf : Math.round(q)) % this.tot; }
  draai(x, y, sleep) { // bovenaan is het rondje vol of leeg; daarna begint het gewoon opnieuw
    const { v, tot } = this, q = this.stuk(x, y), nu = q || (v > tot / 2 ? tot : 0); if (nu === v) return;
    if (sleep && Math.abs(nu - v) > tot / 2) this.a.v += nu < v ? -1 : 1; this.zetV(nu);
  }
  down(x, y) { this.draai(x, y); return true; }
  move(x, y) { this.draai(x, y, true); }
}

// ================= TIENEN EN LOSSE =================
class Rods extends Viz {
  // nums:[a,b]
  draw(g, w, h) {
    const N = this.nums, tens = N.map(n => Math.floor(n / 10)), ones = N.map(n => n % 10), rows = sum(tens) + (Math.max(...ones) > 0 ? 1 : 0);
    const s = Math.min((w - 90) / 22.6, (h - 70) / (Math.max(...tens, 1) + 3.2), 26), mid = w / 2, y0 = (h - s * (Math.max(...tens) + 2.6)) / 2 + 6, j = this.A('join', this.open(0) ? 1 : 0), k = this.A('j2', this.open(1) ? 1 : 0);
    N.forEach((n, p) => {
      const c = p ? P.b : P.a, dx = p ? mid + 30 + (1 - j) * s * 1.2 : mid - 30 - s * 10 - (1 - j) * s * 1.2;
      T(g, String(n), dx + s * 5, y0 - 22, Math.max(20, s), p ? P.b : P.a, 'center', 700);
      for (let t = 0; t < tens[p]; t++) { RR(g, dx, y0 + t * s * 1.12, s * 10, s, s * .25, c); for (let i = 1; i < 10; i++) L(g, dx + i * s, y0 + t * s * 1.12 + 3, dx + i * s, y0 + t * s * 1.12 + s - 3, soft(P.bg, .5), 1.5); }
      const oy = y0 + Math.max(...tens) * s * 1.12 + s * .7;
      for (let i = 0; i < ones[p]; i++) { const xi = p ? dx + i * s * 1.03 : dx + s * 10 - (i + 1) * s * 1.03; RR(g, xi, oy, s * .94, s * .94, s * .25, shade(c, 1 + .28 * (1 - k))); }
    });
    if (j > .9) pill(g, String(sum(tens) * 10), mid, y0 + Math.max(...tens) * s * .56, P.ink === '#ffffff' ? P.d : INK, 20);
    if (k > .9 && sum(ones)) pill(g, String(sum(ones)), mid, y0 + Math.max(...tens) * s * 1.12 + s * 2.3, P.c, 20);
  }
}

// ================= GETALBOLLEN =================
class Bubbles extends Viz {
  // nums | goal count (kiezen) | links:[[i,j,label]]
  init() { this.sel = new Set(); this.ph = this.nums.map(() => Math.random()); }
  draw(g, w, h) {
    const n = this.nums.length, cols = this.links ? n : w > h * 1.35 ? Math.min(n, 5) : 3, rows = Math.ceil(n / cols), cw = w / cols, ch = Math.min(h / rows, 170), r = Math.min(cw * .4, ch * .4, 58), y0 = (h - ch * rows) / 2 + (this.links ? h * .12 : 0); this.r_ = r; this.pos = [];
    (this.links || []).forEach(([i, j, l], q) => {
      const t = this.A('l' + q, this.open(q) ? 1 : 0); if (t < .01) return;
      const a = cw * (i + .5), b = cw * (j + .5), y = y0 + ch / 2 - r, H = Math.min(y - 30, 44 + Math.abs(b - a) * .22), c = PAL(q + 1);
      g.beginPath(); g.moveTo(a, y); g.bezierCurveTo(a, y - H * 1.3, b, y - H * 1.3, b, y); g.strokeStyle = soft(c, t); g.lineWidth = 6; g.stroke(); if (t > .8) pill(g, l, (a + b) / 2, y - H * .98, c, 22);
    });
    this.nums.forEach((v, i) => {
      const inRow = i >= (rows - 1) * cols ? n - (rows - 1) * cols : cols, x = (w - inRow * cw) / 2 + (i % cols + .5) * cw, y = y0 + (Math.floor(i / cols) + .5) * ch + (this.links ? 0 : (this.ph[i] - .5) * ch * .12);
      const on_ = this.sel.has(i), linked = (this.links || []).findIndex((l, q) => this.open(q) && (l[0] === i || l[1] === i)), t = this.A('s' + i, on_ ? 1 : 0);
      const c = this.done && on_ ? P.ok : linked >= 0 ? PAL(linked + 1) : on_ ? P.c : P.a; this.pos.push([x, y]);
      C(g, x, y, r * (1 + t * .1), c); T(g, String(v), x, y, r * (String(v).length > 2 ? .62 : .8), on(c));
      if (this.goal && !this.done && this.r > 0 && this.hint?.includes(i)) C(g, x, y, r + 8, null, P.b, 5);
    });
  }
  down(x, y) {
    if (!this.goal || this.done) return; const i = this.pos.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < this.r_ + 8); if (i < 0) return;
    this.touched = true; if (this.sel.has(i)) this.sel.delete(i); else { if (this.count && this.sel.size >= this.count) this.sel.delete([...this.sel][0]); this.sel.add(i); } return true;
  }
  ok() { return (!this.count || this.sel.size === this.count) && sum([...this.sel].map(i => this.nums[i])) === this.goal; }
  solve() { this.sel = new Set(this.sol); }
}

// ================= WEEGSCHAAL =================
function shapeAt(g, kind, x, y, s, c) {
  if (kind === 'tri') poly(g, [[x, y - s * .5], [x + s * .56, y + s * .48], [x - s * .56, y + s * .48]], c);
  else if (kind === 'cir') C(g, x, y, s * .5, c); else RR(g, x - s / 2, y - s / 2, s, s, s * .16, c);
}
class Scale extends Viz {
  // l r:[{v,k,x,c}] x = onbekend, k = vorm | sets:[{l,r}] voor twee weegschalen | lock: staat stil tot het antwoord
  // opties:[...] gewichten in het bakje onderin; kies(v) wordt geroepen als er één gekozen is | teken: kies < = of >
  init() { this.sets ??= [{ l: this.left, r: this.right }]; this.guess = null; this.weg = new Set(); this.top_ = this.free ? 10 : Math.max(...this.sets.flatMap(q => [...q.l, ...q.r]).filter(i => !i.x && !i.k).map(i => i.v), ...(this.opties || []).filter(v => typeof v === 'number')); }
  val(it) { return it.x && this.guess != null && !this.done ? this.guess : it.v; }
  kleur(v) { return typeof v === 'number' ? warm((v - 1) / (this.top_ - 1)) : P.c; }
  blok(g, v, x, y, s, k, c = this.kleur(v), t = String(v)) { shapeAt(g, k, x, y, s, c); T(g, t, x, y + (k === 'tri' ? s * .14 : 0), s * (t.length > 2 ? .38 : k ? .4 : .5), on(c)); }
  draw(g, w, h) {
    const n = this.sets.length, stack = n > 1 && w < 560, H = this.opties ? h - this.bakje(g, w, h) : h; this.sets.forEach((q, i) => stack ? this.one(g, q, 0, H / n * i, w, H / n, i) : this.one(g, q, w / n * i, 0, w / n, H, i));
    if (this.dr) this.blok(g, this.dr.v, this.dr.x, this.dr.y, this.s * 1.12);
  }
  bakje(g, w, h) { // de gewichten waaruit je kiest; geeft de hoogte terug
    const O = this.opties, past = k => Math.min(56, (w - 36) / k - 8), rijen = past(O.length) < 40 ? 2 : 1, per = Math.ceil(O.length / rijen), s = this.s = past(per), H = rijen * (s + 8) + 12, y0 = this.rand = h - H - 8;
    RR(g, w / 2 - per * (s + 8) / 2 - 6, y0, per * (s + 8) + 12, H, 18, tint(P.line, .6));
    O.forEach((v, i) => { const x = w / 2 + (i % per - (per - 1) / 2) * (s + 8), y = y0 + 10 + s / 2 + Math.floor(i / per) * (s + 8); if (this.weg.has(v) || this.dr && !this.free && this.dr.v === v) { RR(g, x - s / 2, y - s / 2, s, s, s * .16, P.line); return; } this.blok(g, v, x, y, s); if (!this.done) this.hit(x - s / 2 - 4, y - s / 2 - 4, s + 8, s + 8, (a, b) => this.pak(v, a, b)); });
    return H + 14;
  }
  pak(v, x, y, terug) { this.dr = { v, x, y, x0: x, y0: y, ver: 0, terug }; }
  move(x, y) { const d = this.dr; if (d) { d.x = x; d.y = y; d.ver = Math.max(d.ver, Math.hypot(x - d.x0, y - d.y0)); } }
  up() { // tikken of op het paarse blokje slepen is allebei goed
    const d = this.dr; this.dr = null; if (d && (d.ver < 10 || (this.teken ? d.y < this.rand : this.boven(d)?.some(i => i.x)))) { this.guess = d.v; this.weg.add(d.v); this.kies?.(d.v); }
  }
  boven(d) { return d.y < this.rand ? this.bakken.find(b => d.x > b.x0 && d.x < b.x1 && d.y > b.y0 && d.y < b.y1)?.items : null; } // boven welke schaal hangt het gewicht?
  one(g, S, x0, y0, w, h, id) {
    if (!id) this.bakken = [];
    const cx = x0 + w / 2, arm = Math.min(w * .262, h * .62), top = y0 + h * .2, base = y0 + h - 16, dl = sum(S.l.map(i => this.val(i))), dr = sum(S.r.map(i => this.val(i)));
    const show = !this.lock || this.done, want = show && dl !== dr ? Math.sign(dr - dl) * (.07 + Math.min(.13, Math.abs(dr - dl) * .02)) : 0, a = this.A('tilt' + id, want);
    poly(g, [[cx - 9, top], [cx + 9, top], [cx + 20, base], [cx - 20, base]], P.dim); RR(g, cx - 62, base - 6, 124, 14, 7, P.dim);
    const ex = Math.cos(a) * arm, ey = Math.sin(a) * arm; L(g, cx - ex, top - ey, cx + ex, top + ey, P.ink, 9); C(g, cx, top, 12, P.ink);
    [[-1, S.l], [1, S.r]].forEach(([d, items]) => {
      const px = cx + d * ex, py = top + d * ey, pw = Math.min(w * .205, arm * .84), drop = h * .5, yy = py + drop;
      L(g, px, py, px - pw, yy, P.dim, 2.5); L(g, px, py, px + pw, yy, P.dim, 2.5);
      g.beginPath(); g.moveTo(px - pw - 6, yy); g.quadraticCurveTo(px, yy + h * .13, px + pw + 6, yy); g.closePath(); g.fillStyle = Math.abs(a) < .003 && show && this.done ? P.ok : P.ink; g.fill();
      this.bakken.push({ items, x0: px - pw - 20, x1: px + pw + 20, y0: y0, y1: y0 + h });
      const raak = this.dr && this.boven(this.dr) === items, rij = this.free && raak && items.length < 8 ? [...items, { v: this.dr.v, leeg: true }] : items, n = rij.length, per = n > 4 ? Math.ceil(n / 2) : n, bs = Math.min(pw * 2 / Math.max(per, 2) - 5, drop * .46, 62);
      rij.forEach((it, i) => {
        const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), x = px + (i % per - (inRow - 1) / 2) * (bs + 5), y = yy - bs / 2 - row * (bs + 4) - 1;
        if (it.leeg) { RR(g, x - bs / 2 + 2, y - bs / 2 + 2, bs - 4, bs - 4, bs * .16, soft(this.kleur(it.v), .18)); g.setLineDash([6, 6]); RR(g, x - bs / 2 + 2, y - bs / 2 + 2, bs - 4, bs - 4, bs * .16, null, this.kleur(it.v), 3); g.setLineDash([]); return; } // hier komt het te liggen
        const gok = it.x && !this.done && this.guess != null; if (it.x && (gok || raak)) shapeAt(g, it.k, x, y, bs + 8, raak ? P.ink : P.c);
        this.blok(g, this.val(it), x, y, bs, it.k, it.x ? (this.done ? P.ok : gok ? this.kleur(this.guess) : P.c) : it.c || this.kleur(it.v), it.x && !gok && !this.done ? '?' : it.k && !it.x && !this.done ? '' : String(this.val(it)));
        if (this.free && !this.dr) this.hit(x - bs / 2, y - bs / 2, bs, bs, (p, q) => { items.splice(i, 1); this.pak(it.v, p, q, () => items.splice(i, 0, it)); });
      });
      if (this.done || this.free) T(g, String(d < 0 ? dl : dr), px, yy + h * .15 + 8, 24, P.ink, 'center', 700);
    });
    if (this.teken) { const s = Math.min(60, h * .2), t = this.done ? (dl < dr ? '<' : dl > dr ? '>' : '=') : this.guess ?? '?', q = this.dr && this.dr.y < this.rand; if (q) RR(g, cx - s / 2 - 4, top - s / 2 - 4, s + 8, s + 8, s * .2, P.ink); this.blok(g, t, cx, top, s, null, this.done ? P.ok : P.c); }
  }
}
class FreeScale extends Scale { // Ontdek: alles gaat met slepen, erop en er weer af
  init() { this.left = [{ v: 7 }, { v: 3 }]; this.right = [{ v: 5 }, { v: 2 }]; this.free = true; this.opties = seq(10).map(i => i + 1); super.init(); }
  som() { const [l, r] = [this.left, this.right].map(q => sum(q.map(i => i.v))), rij = q => q.map(i => i.v).join(' + ') || 0; return `${rij(this.left)} ${l > r ? '&gt;' : l < r ? '&lt;' : '='} ${rij(this.right)}`; }
  up() { const d = this.dr; this.dr = null; if (!d) return; const b = this.boven(d); if (d.ver < 10) d.terug?.(); else if (b && b.length < 8) b.push({ v: d.v }); else if (b) d.terug?.(); }
}

// ================= PUNTJES IN EEN RECHTHOEK =================
class Dots extends Viz {
  // rows cols | split:{ax,at} labs | minus | flip | goal/drag | hideC hideR
  draw(g, w, h) {
    const dr = this.drag, MR = dr ? 10 : this.rows, MC = dr ? 10 : this.cols + (this.minus ? 1 : 0), side = this.split && this.labs ? (this.split.ax === 'r' ? [this.labs[0].length > 4 ? 122 : 64, 0] : [0, 44]) : [0, 0], s = Math.min((w - 90 - side[0]) / (MC + .5), (h - (dr ? 104 : 84) - side[1]) / (MR + .5), 52), f = this.A('flip', this.flip && this.open(0) ? 1 : 0);
    const sp = this.split, gap = sp ? this.A('gap', this.open(0) ? s * .5 : 0) : 0, W = MC * s + (sp?.ax === 'c' ? gap : 0), H = MR * s + (sp?.ax === 'r' ? gap : 0), x0 = (w - W - side[0]) / 2 + 14, y0 = (h - H - side[1]) / 2 + (dr ? 32 : 14);
    Object.assign(this, { s, x0, y0 });
    g.save(); if (f) { g.translate(x0 + W / 2, y0 + H / 2); g.rotate(f * Math.PI / 2); const k = 1 - f * (1 - Math.min(1, (h - 60) / W, (w - 60) / H)); g.scale(k, k); g.translate(-x0 - W / 2, -y0 - H / 2); }
    const m = this.minus ? this.A('m', this.open(0) ? 1 : 0) : 0, m2 = this.minus ? this.A('m2', this.open(1) ? 1 : 0) : 0;
    if (dr) RR(g, x0 - 3, y0 - 3, this.cols * s + 6, this.rows * s + 6, s * .4, soft(this.done ? P.ok : P.a, .13));
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols + (this.minus ? 1 : 0); c++) {
      const second = sp && (sp.ax === 'r' ? r >= sp.at : c >= sp.at), ghost = this.minus && c === this.cols;
      const x = x0 + (c + .5) * s + (second && sp.ax === 'c' ? gap : 0), y = y0 + (r + .5) * s + (second && sp.ax === 'r' ? gap : 0);
      if (ghost) { if (m > .01) { g.globalAlpha = 1 - m2 * .75; C(g, x, y, s * .37 * m, P.c); g.globalAlpha = 1; if (m2 > .1) L(g, x - s * .22 * m2, y - s * .22 * m2, x + s * .22 * m2, y + s * .22 * m2, P.c, 3); } }
      else C(g, x, y, s * .37, this.done && dr ? P.ok : second && gap > 1 ? P.b : P.a);
    }
    g.restore();
    const z = Math.min(26, Math.max(18, s * .6)), cc = this.minus && this.open(0) && !this.open(1) ? this.cols + 1 : this.cols;
    if (!f || f < .05) {
      pill(g, this.hideR && !this.done ? '?' : String(this.rows), x0 - 26, y0 + (dr ? this.rows * s : H) / 2, this.hideR ? P.c : P.ink === '#ffffff' ? P.d : INK, z);
      pill(g, this.hideC && !this.done ? '?' : String(cc), x0 + (dr ? this.cols * s : W) / 2, y0 - 26, this.hideC ? P.c : P.ink === '#ffffff' ? P.d : INK, z);
    }
    if (sp && gap > s * .4 && this.labs) {
      const A = sp.at, b1 = P.a, b2 = P.b; // deelsommen naast (of onder) de stukken
      if (sp.ax === 'r') { const x = x0 + W + side[0] / 2 + 4, ya = y0 + A * s / 2, yb = y0 + gap + (A + this.rows) * s / 2, d = Math.max(0, 36 - (yb - ya)) / 2; pill(g, this.labs[0], x, ya - d, b1, 19); pill(g, this.labs[1], x, yb + d, b2, 19); }
      else { const y = y0 + H + 26; pill(g, this.labs[0], x0 + A * s / 2 - 6, y, b1, 19); pill(g, this.labs[1], Math.max(x0 + gap + (A + this.cols) * s / 2, x0 + A * s / 2 + 98), y, b2, 19); }
    }
    if (dr) {
      const hx = x0 + this.cols * s + 4, hy = y0 + this.rows * s + 4; if (!this.done) { C(g, hx, hy, 19, P.c, P.bg, 4); L(g, hx - 6, hy - 6, hx + 6, hy + 6, '#fff', 3); L(g, hx + 6, hy + 6, hx + 6, hy, '#fff', 3); L(g, hx + 6, hy + 6, hx, hy + 6, '#fff', 3); }
      if (this.goal && this.done) T(g, `${this.rows} × ${this.cols} = ${this.rows * this.cols}`, w / 2, 22, 30, this.done ? P.ok : P.ink, 'center', 700);
      else if (this.goal && this.r > 0) T(g, String(this.rows * this.cols), w / 2, 22, 30, P.dim);
    }
  }
  som() { return this.drag && !this.goal ? `${this.rows} × ${this.cols} = ${kl('a', this.rows * this.cols)}` : ''; }
  set(x, y) { this.cols = clamp(Math.round((x - this.x0) / this.s), 1, 10); this.rows = clamp(Math.round((y - this.y0) / this.s), 1, 10); this.touched = true; }
  down(x, y) { if (this.drag && !this.done) { this.set(x, y); return true; } }
  move(x, y) { if (this.drag && !this.done) this.set(x, y); }
  ok() { return this.rows * this.cols === this.goal && this.rows > 1 && this.cols > 1; }
  solve() { for (let i = 2; i <= 10; i++) if (this.goal % i === 0 && this.goal / i <= 10 && this.goal / i > 1) { this.rows = i; this.cols = this.goal / i; return; } }
}

// ================= DELEN: RIJEN MAKEN =================
class Flow extends Viz {
  // n k (goede breedte) kk (nu)
  init() { this.kk ??= 10; }
  draw(g, w, h) {
    const k = this.k && this.open(0) ? this.k : this.kk, rows = Math.ceil(this.n / k), full = Math.floor(this.n / k), s = Math.min((w - 100) / 12, (h - 80) / Math.max(rows, 4), 44), x0 = (w - s * 12) / 2 + 20, y0 = (h - rows * s) / 2 + 10; Object.assign(this, { s, x0 });
    for (let i = 0; i < this.n; i++) {
      const x = this.A('x' + i, x0 + (i % k + .5) * s, x0 + (i % 10 + .5) * s), y = this.A('y' + i, y0 + (Math.floor(i / k) + .5) * s, y0 + (Math.floor(i / 10) + .5) * s), rest = Math.floor(i / k) >= full;
      C(g, x, y, s * .37, rest ? P.b : Math.floor(i / k) % 2 ? shade(P.a, 1.25) : P.a);
    }
    const hx = x0 + k * s + 14; L(g, hx, y0 - 8, hx, y0 + rows * s + 8, P.c, 5); greep(g, hx, y0 + rows * s / 2);
    pill(g, String(k), x0 + k * s / 2, y0 - 26, P.c, 20);
    if (this.free || this.done || this.r > 1) { pill(g, String(full), x0 - 30, y0 + full * s / 2, P.a, 20); if (this.n % k) T(g, zeg('rest') + ' ' + this.n % k, x0 + (this.n % k) * s + 12, y0 + (rows - .5) * s, 18, P.b, 'left'); }
    if (this.free) { this.btn(g, '−', 34, h - 30, 48, () => { this.n = Math.max(4, this.n - 1); }); this.btn(g, '+', 88, h - 30, 48, () => { this.n = Math.min(60, this.n + 1); }); }
  }
  som() { const { n, kk: k } = this; return this.free ? `${n} : ${kl('c', k)} = ${kl('a', Math.floor(n / k))}${n % k ? ` <small>${zeg('rest')}</small> ${kl('b', n % k)}` : ''}` : ''; }
  set(x) { this.kk = clamp(Math.round((x - 14 - this.x0) / this.s), 1, 12); }
  down(x, y) { if (super.down(x, y)) return true; if (this.done || this.r > 0) return; this.on = true; this.set(x); return true; }
  move(x) { if (this.on) this.set(x); }
  up() { this.on = false; }
}
class Share extends Viz { // eerlijk verdelen: tik om te delen
  // n k
  init() { this.dealt = 0; }
  draw(g, w, h) {
    const k = this.k, n = this.n, D = this.done || this.r > 1 ? n : this.r > 0 ? Math.max(this.dealt, k) : this.dealt, pr = Math.min(w / k * .44, h * .25), py = h * .32, ds = Math.min(pr * .5, 26), pw = w / k;
    for (let p = 0; p < k; p++) { C(g, pw * (p + .5), py, pr, P.bg, P.line, 6); }
    const per = Math.ceil(n / k), cols = Math.min(n, Math.floor((w - 40) / (ds * 1.15)), 12);
    for (let i = 0; i < n; i++) {
      let x, y; const on_ = i < D;
      if (on_) { const p = i % k, q = Math.floor(i / k), cl = Math.ceil(Math.sqrt(per)), rw = Math.ceil(per / cl), st = Math.min(ds * 1.05, pr * 1.36 / cl); x = pw * (p + .5) + (q % cl - (cl - 1) / 2) * st; y = py + (Math.floor(q / cl) - (rw - 1) / 2) * st; }
      else { const c = i % cols; x = w / 2 + (c - (cols - 1) / 2) * ds * 1.15; y = h * .74 + (Math.floor(i / cols) - .5) * ds * 1.15; }
      C(g, this.A('x' + i, x, x), this.A('y' + i, y, y), ds * .42, on_ ? P.a : P.b);
    }
    if (this.done) for (let p = 0; p < k; p++) pill(g, String(n / k), pw * (p + .5), py + pr + 4, P.ok, 20);
  }
  down() { if (!this.done && this.dealt < this.n) { this.dealt++; return true; } }
}

// ================= KLOK =================
// Overal dezelfde klok: een digitale klok met de wijzerplaat eronder. Uren zijn donker en minuten paars, op allebei.
// uur = tijd in minuten (null: geen wijzers), sec = gekleurde stukken [{ a, b, c, t: 0..1, l, terug }], min = minuten op de plaat in plaats van uren, buiten = minuten er ook omheen
function wijzerplaat(g, x, y, r, { uur = null, sec = [], min, buiten, sleep } = {}) {
  const lw = clamp(r * .06, 2.5, 7), lab = []; C(g, x, y, r + lw, P.ink); C(g, x, y, r, P.bg);
  sec.forEach(s => {
    if (s.t < .01) return; const n = (s.b - s.a) * s.t, [a, b] = s.terug ? [s.b - n, s.b] : [s.a, s.a + n]; wedge(g, x, y, r, a / 60, b / 60, soft(PAL(s.c), .85));
    if (s.t > .9 && s.l) { const m = ((s.a + s.b) / 120 - .25) * TAU, d = s.b - s.a >= 60 ? 0 : .5; lab.push([s.l, x + Math.cos(m) * r * d, y + Math.sin(m) * r * d]); }
  });
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU + UP, q = i % 5 === 0; if (q || r > 60) L(g, x + Math.cos(a) * r * (q ? .9 : .95), y + Math.sin(a) * r * (q ? .9 : .95), x + Math.cos(a) * r * .98, y + Math.sin(a) * r * .98, q ? P.ink : P.dim, q ? clamp(r * .03, 1.5, 4) : 1.5); }
  for (let i = 1; i <= 12; i++) {
    const a = i / 12 * TAU + UP, z = r * (min ? .13 : .16); if (min ? r > 90 || (r > 32 && i % 3 === 0) : r > 38) T(g, String(min ? i * 5 : i), x + Math.cos(a) * r * .76, y + Math.sin(a) * r * .76, min && r <= 90 ? r * .19 : z, P.ink);
    if (buiten) T(g, String(i * 5 % 60 || (uur == null ? 60 : 0)), x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22), 13, P.dim, 'center', 500);
  }
  if (uur != null) {
    const ah = uur / 720 * TAU + UP, am = uur % 60 / 60 * TAU + UP, H = [x + Math.cos(ah) * r * .46, y + Math.sin(ah) * r * .46], M = [x + Math.cos(am) * r * .74, y + Math.sin(am) * r * .74];
    L(g, x, y, ...H, P.ink, r * .08); L(g, x, y, ...M, P.c, r * .05); C(g, x, y, r * .065, P.ink); if (sleep) { C(g, ...M, clamp(r * .14, 10, 15), P.c, P.bg, 3); C(g, ...H, clamp(r * .11, 8, 11), P.ink, P.bg, 3); }
  }
  lab.forEach(([s, a, b]) => pill(g, s, a, b, P.bg, clamp(r * .17, 13, 22)));
}
// digitale klok, h = hoogte en 2,5 keer zo breed; t = null: nog onbekend
function digitaal(g, x, y, h, t) {
  const z = h * .68, w = h * 2.5, onb = t == null; RR(g, x - w / 2, y - h / 2, w, h, h * .26, P.bg, onb ? P.c : P.ink, clamp(h * .065, 2.5, 7)); if (onb) return T(g, '?', x, y, z, P.c, 'center', 700);
  const u = String(Math.floor(t / 60) % 24), m = two(t % 60); g.font = `700 ${z}px ${FONT}`; const c = g.measureText('0').width, d = z * .34; let X = x - (u.length * c + d + 2 * c) / 2;
  const zet = (s, b, k, dy = 0) => { T(g, s, X + b / 2, y + dy, z, k, 'center', 700); X += b; }; [...u].forEach(s => zet(s, c, P.ink)); zet(':', d, P.ink, -z * .05); [...m].forEach(s => zet(s, c, P.c));
}
// Slepen aan een klok: de grote wijzer per minuut, de kleine per heel uur (de minuten blijven dan staan). Je mag doordraaien.
class Draai {
  constructor(cx, cy, r, T, x, y) {
    Object.assign(this, { cx, cy, raw: T, m: ((T % 60) + 60) % 60 }); this.last = this.hoek(x, y); const da = Math.abs(((this.last - (T / 720 * TAU + UP)) % TAU + TAU * 1.5) % TAU - Math.PI);
    this.klein = Math.hypot(x - cx, y - cy) < r * .6 && da < .5;
  }
  hoek(x, y) { return Math.atan2(y - this.cy, x - this.cx); }
  naar(x, y, lo = -Infinity, hi = Infinity) { // nieuwe tijd, binnen lo..hi
    const a = this.hoek(x, y), d = ((a - this.last + Math.PI) % TAU + TAU) % TAU - Math.PI, { m, klein } = this; this.last = a; this.raw = clamp(this.raw + d / TAU * (klein ? 720 : 60), lo, hi);
    return klein ? clamp(Math.round((this.raw - m) / 60) * 60 + m, lo + m, hi - 59 + m) : Math.round(this.raw);
  }
}
class Clock extends Viz { // één klok
  // T drag goal | sec:[{a,b,c,at,l}] mins hands ('hint': pas na een hint)
  // dig: true, '?' pas als het klopt een tijd, 'na' pas te zien als het klopt, 'beide' ook de tijd na de middag (weg: 0 of 1 is de onbekende)
  init() { this.T ??= 0; this.hands ??= true; this.raw = this.T; }
  draw(g, w, H) {
    const lucht = this.dig ? clamp(H * .035, 0, 20) : 0, h = H - 2 * lucht; g.save(); g.translate(0, lucht); this.klok(g, w, h); g.restore(); this.cy += lucht;
  }
  klok(g, w, h) {
    const { dig, done } = this, twee = dig === 'beide', toon = dig ? this.A('dig', dig === 'na' && !done ? 0 : 1, dig === 'na' ? 0 : 1) : 0, plat = dig && !twee && h < 250 && w > h * 1.4;
    const hd = plat ? Math.min(h * .4, w * .17) : Math.min(h * (twee ? .19 : .24), twee ? w * .17 : 126, w * .3), top = plat ? 0 : toon * (hd + (twee ? 34 : 0) + clamp(h * .04, 8, 22)), vol = plat ? w * .54 : w;
    let m = this.mins ? 32 : 10; if (Math.min(vol, h - top) / 2 - m < 70) m = 10; const r = Math.max(30, Math.min(vol, h - top, dig === 'na' ? 430 : 470) / 2 - m), y0 = (h - top - 2 * (r + m)) / 2, x = plat ? w - vol / 2 - 6 : w / 2, y = y0 + top + r + m; Object.assign(this, { cx: x, cy: y, R_: r });
    const uur = this.hands === true || (this.hands && this.open(0)) ? this.T : null;
    wijzerplaat(g, x, y, r, { uur, buiten: this.mins && m > 10, sleep: this.drag && !done, sec: (this.sec || []).map((s, i) => ({ ...s, c: s.c ?? i, t: this.A('s' + i, s.at === -1 || this.open(s.at ?? i) ? 1 : 0) })) });
    if (!dig) return; const T_ = dig === 'na' ? this.dag : this.T;
    if (twee) [0, 1].forEach(k => { const X = w / 2 + (k - .5) * hd * 2.9, t = this.T + k * 720; digitaal(g, X, y0 + hd / 2 + 4, hd, this.weg === k && !done ? null : t); T(g, zeg(dagdeel(t)), X, y0 + hd + 24, 19, P.dim, 'center', 500); });
    else if (toon > .5) digitaal(g, plat ? w * .23 : x, plat ? h / 2 : y0 + hd / 2 + 4, hd, dig === '?' && !done ? null : T_);
  }
  som() { return this.dig === 'beide' ? tijdWoord(this.T) : ''; }
  down(x, y) { if (!this.drag || this.done) return; this.on = new Draai(this.cx, this.cy, this.R_, this.T, x, y); return true; }
  move(x, y) { if (!this.on || this.done) return; this.touched = true; this.T = (this.on.naar(x, y) % 720 + 720) % 720; }
  up() { this.on = false; }
  ok() { return (this.T - this.goal) % 720 === 0; }
  solve() { this.T = this.goal % 720; }
}
// Van de ene tijd naar de andere: eerst hele uren, dan de minuten, als het moet in twee stukken langs het hele uur. kant = -1: terug.
function tijdStappen(van, d, kant = 1) {
  const uit = []; let p = van; const ga = n => { if (n) { uit.push({ van: p, naar: p + kant * n, n }); p += kant * n; } };
  ga(d - d % 60); const rest = d % 60, tot = kant > 0 ? (60 - p % 60) % 60 : p % 60; if (tot && tot < rest) { ga(tot); ga(rest - tot); } else ga(rest); return uit;
}
class Tijden extends Viz { // twee klokken met het verschil: hele uren als volle klokjes eronder, de minuten gekleurd op de klok waar je uitkomt
  // van d kant | weg: 0 of 1 = onbekende klok | stil: geen getal bij de enige stap, want dat is het antwoord
  init() { this.kant ??= 1; this.st = tijdStappen(this.van, this.d, this.kant); const t = [this.van, this.van + this.kant * this.d]; this.t = this.kant > 0 ? t : t.reverse(); }
  draw(g, w, h) {
    const { st, done, kant } = this, uren = Math.floor(this.d / 60), U = Math.min(w / 2 - 14, 290), hd = Math.min(U * .36, h * .21, 100), rij = uren || this.drag ? clamp(h * .17, 38, 84) : 0, gat = clamp(h * .04, 8, 20); this.klok = [];
    const r = Math.max(26, Math.min(U / 2 - 12, (h - hd - gat - rij) / 2 - 12)), y0 = Math.max(4, (h - hd - gat - rij - 2 * r - 16) / 2), y = y0 + hd + gat + r + 8, dx = Math.min(w / 4, Math.max(hd * 1.25 + 26, r + 16)), aan = kant > 0 ? 1 : 0;
    this.t.forEach((t, k) => {
      const x = w / 2 + (k ? dx : -dx), weg = this.weg === k && !done; digitaal(g, x, y0 + hd / 2, hd, weg ? null : t);
      const sec = k !== aan ? [] : st.map((s, i) => ({ s, i })).filter(({ s }) => s.n < 60).map(({ s, i }, j) => { const a = Math.min(s.van, s.naar) % 60; return { a, b: a + s.n, c: j ? 3 : 1, terug: kant < 0, t: this.A('s' + i, this.open(i) ? 1 : 0), l: (this.stil && st.length === 1 && !done) || (this.drag && s.n < 10) ? '' : duur(s.n) }; });
      wijzerplaat(g, x, y, r, { uur: weg ? null : t, sec, sleep: this.drag }); this.klok[k] = { x, y, r };
    });
    const p = dx - hd * 1.25 - 9, y1 = y0 + hd / 2, q = kant * p; if (p > 5) { L(g, w / 2 - q, y1, w / 2 + q, y1, P.ink, 4); [-1, 1].forEach(e => L(g, w / 2 + q, y1, w / 2 + q - kant * 8, y1 + e * 8, P.ink, 4)); }
    const n = this.A('u', this.open(0) ? uren : 0); if (!uren || n < .01) return; // hele uren, hoogstens 12 naast elkaar
    const kol = Math.min(uren, 12), rijen = Math.ceil(uren / 12), z = clamp(rij * .36, 15, 30), bij = rijen > 1 ? 0 : z * 3.2, k = Math.min(rij / rijen * .36, (w - 16 - bij) / kol / 2.6), stap = k * 2.6, x0 = w / 2 - (kol * stap + bij) / 2 + stap / 2, yk = i => y + r + 12 + rij / rijen * (i + .5);
    seq(uren).forEach(i => wijzerplaat(g, x0 + i % 12 * stap, yk(Math.floor(i / 12)), k, { sec: [{ a: 0, b: 60, c: 0, t: clamp(n - i, 0, 1) }] })); if (bij && n > uren - .1 && !(this.stil && st.length === 1 && !done)) T(g, duur(uren * 60), x0 + kol * stap - stap / 2 + z * 1.7, y + r + 12 + rij / 2, z, P.a, 'center', 700);
  }
}
class Tussen extends Tijden { // Ontdek: sleep allebei de klokken, het verschil loopt mee. De eerste klok duwt de tweede vooruit, de tweede duwt de eerste terug.
  init() { this.drag = true; this.reken(); }
  reken() { const [a, b] = this.t; Object.assign(this, { van: a, d: b - a, kant: 1, st: tijdStappen(a, b - a) }); }
  open() { return true; }
  som() { const k = this.st.map((s, i) => kl(s.n >= 60 ? 'a' : this.st.slice(0, i).some(q => q.n < 60) ? 'd' : 'b', duur(s.n))); return k.length > 1 ? `<small>${k.join(' + ')} =</small> ${duur(this.d)}` : k[0] || duur(0); }
  down(x, y) { const k = this.k = Math.abs(x - this.klok[0].x) < Math.abs(x - this.klok[1].x) ? 0 : 1, c = this.klok[k]; this.on = new Draai(c.x, c.y, c.r, this.t[k], x, y); return true; }
  move(x, y) { if (!this.on) return; const v = this.on.naar(x, y, 0, 1439), t = this.t; t[this.k] = v; if (t[0] > t[1]) t[1 - this.k] = v; this.reken(); }
  up() { this.on = null; }
}
class Duur extends Viz { // tijdsduur als een rij klokken die vol lopen: 2:30 is twee volle klokken en een halve
  // n = aantal klokken, seg:[{ a, b, c, at, l: 'min' of 'duur', la }] in minuten over de hele rij, tot dig buiten
  draw(g, w, H) {
    const lucht = clamp(H * .035, 0, 20); g.save(); g.translate(0, lucht); this.rij(g, w, H - 2 * lucht); g.restore();
  }
  rij(g, w, h) {
    const { n, done } = this, plat = n < 3 && h < 230, hd = this.dig ? (plat ? Math.min(h * .34, w * .13) : Math.min(h * .22, 110, w * .3)) : 0, gat = hd ? clamp(h * .05, 10, 26) : 0, bv = plat && hd ? w - hd * 2.5 - 24 : w, bh = plat ? h : h - hd - gat;
    let r = 0, kol = 1; for (let k = 1; k <= n; k++) { const q = Math.min(bv / k, bh / Math.ceil(n / k), 400) / 2; if (q > r + 1) { r = q; kol = k; } } const buiten = n === 1 && r > 105, c = r * 2, rijen = Math.ceil(n / kol), y0 = plat ? (h - rijen * c) / 2 : (h - hd - gat - rijen * c) / 2; r = Math.max(20, r - (buiten ? 34 : clamp(r * .12, 8, 16)));
    if (hd) digitaal(g, plat ? hd * 1.25 + 8 : w / 2, plat ? h / 2 : y0 + hd / 2 + 4, hd, this.dig === '?' && !done ? null : this.tot);
    const T_ = this.seg.map((s, i) => s.at === -1 ? 1 : this.A('s' + i, this.open(s.at ?? i) ? 1 : 0));
    for (let k = 0; k < n; k++) {
      const rij = Math.floor(k / kol), m = Math.min(kol, n - rij * kol), x = (plat ? w - bv / 2 : w / 2) + (k % kol - (m - 1) / 2) * c, y = y0 + (plat ? 0 : hd + gat) + (rij + .5) * c;
      const sec = this.seg.map((s, i) => { const e = s.a + (s.b - s.a) * T_[i], a = clamp(s.a - k * 60, 0, 60), b = clamp(e - k * 60, 0, 60), vol = clamp(s.b - k * 60, 0, 60) === b; return { a, b, c: s.c ?? i, t: b > a ? 1 : 0, l: vol && s.l && (s.la == null || this.open(s.la)) ? (s.l === 'min' ? String(b - a) : duur(b - a)) : '' }; });
      wijzerplaat(g, x, y, r, { sec, min: true, buiten: false });
    }
  }
}

// ================= BREUKEN: TAARTEN =================
class Pies extends Viz {
  // pies:[{d,segs:[{n,d,c,at}],cut:{d,at},m,lab:[n,d]}] ops:['+','=']  | tap goal
  init() { this.sel = new Set(); this.ops ??= []; }
  draw(g, w, h) {
    const ps = this.pies, N = sum(ps.map(p => p.m || 1)), lab = ps.some(p => p.lab) ? 66 : 0, wrap = N > 2 && w < h * 1.1 && ps.length === 3, perRow = wrap ? [ps.slice(0, 2), ps.slice(2)] : [ps];
    const rh = h / perRow.length, r = Math.max(24, Math.min((rh - lab) / 2 - 12, ...perRow.map(q => (w - 16) / (sum(q.map(p => p.m || 1)) * 2.12 + q.length * .55)), 150)); let id = 0; this.geo = [];
    perRow.forEach((row, ri) => {
      const tot = sum(row.map(p => (p.m || 1) * r * 2.12)) + (row.length - 1) * r * .5 + (wrap && ri ? r * .5 : 0); let x = (w - tot) / 2 + (wrap && ri ? r * .5 : 0); const y = rh * ri + (rh - lab) / 2;
      if (wrap && ri) T(g, this.ops[1], x - r * .3, y, r * .5, P.dim);
      row.forEach((p, pi) => {
        if (pi) { T(g, this.ops[id - 1], x + r * .22, y, r * .5, P.dim); x += r * .5; }
        for (let k = 0; k < (p.m || 1); k++) {
          const cx = x + r * 1.06; C(g, cx, y, r, P.line); let at = 0;
          (p.segs || []).forEach((s, si) => {
            const t = this.A(`p${id}k${k}s${si}`, s.at == null || this.open(s.at) ? 1 : 0), a = at, b = at + s.n / s.d * t; at += s.n / s.d; const lo = clamp(a - k, 0, 1), hi = clamp(b - k, 0, 1); wedge(g, cx, y, r, lo, hi, PAL(s.c ?? id));
          });
          if (this.tap) for (const i of this.sel) wedge(g, cx, y, r, i / p.d, (i + 1) / p.d, this.done ? P.ok : P.a);
          for (let i = 0; i < p.d && p.d > 1; i++) { const a = i / p.d * TAU + UP; L(g, cx, y, cx + Math.cos(a) * r, y + Math.sin(a) * r, P.bg, 4); }
          if (p.cut) { const t = this.A(`cut${id}${k}`, this.open(p.cut.at) ? 1 : 0); if (t > .02) for (let i = 0; i < p.cut.d; i++) { const a = i / p.cut.d * TAU + UP; L(g, cx, y, cx + Math.cos(a) * r * t, y + Math.sin(a) * r * t, P.bg, 3, p.cut.d % p.d === 0 && i % (p.cut.d / p.d) === 0 ? [] : [7, 6]); } }
          this.geo.push({ x: cx, y, r, p }); x += r * 2.12;
        }
        if (p.lab) frac(g, p.lab[0] === '?' && this.done ? p.ans : p.lab[0], p.lab[1], x - r * 1.06 * (p.m || 1), y + r + 38, 24, this.done && p.lab[0] === '?' ? P.ok : P.ink); id++;
      });
    });
  }
  down(x, y) {
    if (!this.tap || this.done) return; const q = this.geo[0]; if (Math.hypot(x - q.x, y - q.y) > q.r) return;
    const i = Math.floor((((Math.atan2(y - q.y, x - q.x) - UP) / TAU) % 1 + 1) % 1 * q.p.d); this.sel.has(i) ? this.sel.delete(i) : this.sel.add(i); this.touched = true; return true;
  }
  ok() { return this.sel.size === this.goal; }
  solve() { this.sel = new Set(seq(this.goal)); }
}
class Strips extends Viz { // repen onder elkaar, sleep de lijn
  // rows:[{n,d,at}]
  draw(g, w, h) {
    const n = this.rows.length, H = Math.min(74, h / (n + 1)), x0 = 70, W = w - x0 - 24, y0 = (h - n * H * 1.35) / 2; Object.assign(this, { x0, W });
    this.rows.forEach((r, i) => {
      const y = y0 + i * H * 1.35, t = this.A('t' + i, r.at == null || this.open(r.at) ? 1 : 0); frac(g, r.n, r.d, 34, y + H / 2, 22, PAL(i));
      for (let k = 0; k < r.d; k++) RR(g, x0 + W * k / r.d + 2, y, W / r.d - 4, H, 8, k < r.n && t > (k + .5) / (r.n + 1) ? PAL(i) : P.line);
    });
    if (this.gx != null) { const x = x0 + W * this.gx; L(g, x, y0 - 14, x, y0 + n * H * 1.35, P.c, 4); C(g, x, y0 - 18, 12, P.c); }
  }
  init() { this.gx = null; }
  down(x) { this.gx = clamp((x - this.x0) / this.W, 0, 1); return true; }
  move(x) { this.gx = clamp((x - this.x0) / this.W, 0, 1); }
}
class PartBar extends Viz { // een geheel in d gelijke stukken
  // total d n fmt
  draw(g, w, h) {
    const f = this.fmt || String, d = this.d, x0 = 20, W = w - 40, H = Math.min(130, h * .4), y = h * .52 - H / 2, per = this.total / d, o1 = this.open(0), o2 = this.open(1), dots = per <= 12 && !this.fmt && Number.isInteger(per);
    L(g, x0, y - 18, x0 + W, y - 18, P.dim, 3); L(g, x0, y - 26, x0, y - 10, P.dim, 3); L(g, x0 + W, y - 26, x0 + W, y - 10, P.dim, 3); pill(g, f(this.total), w / 2, y - 20, P.ink === '#ffffff' ? P.d : INK, 22);
    for (let k = 0; k < d; k++) {
      const x = x0 + W * k / d + 3, bw = W / d - 6, hot = k < this.n, c = hot ? (this.n === d || this.n === 1 ? P.a : P.a) : P.line; RR(g, x, y, bw, H, 12, c);
      if (dots && !o1) { const cl = Math.max(1, Math.min(per, Math.round(Math.sqrt(per * bw / H)))), rw = Math.ceil(per / cl), s = Math.min(bw / (cl + .4), H / (rw + .4), 28); for (let i = 0; i < per; i++) C(g, x + bw / 2 + (i % cl - (cl - 1) / 2) * s, y + H / 2 + (Math.floor(i / cl) - (rw - 1) / 2) * s, s * .34, hot ? '#ffffff' : P.dim); }
      if ((o1 && this.n > 1) || this.done || (o2 && this.n === 1)) T(g, f(per), x + bw / 2, y + H / 2, Math.min(28, bw * .34), hot ? on(c) : P.dim);
    }
    if (this.done && this.n > 1) { const e = x0 + W * this.n / d; L(g, x0 + 4, y + H + 16, e - 4, y + H + 16, P.ok, 4); pill(g, f(per * this.n), (x0 + e) / 2, y + H + 18, P.ok, 22); }
  }
}
class FracLab extends Viz { // Ontdek: twee cirkels, sleep de rand, schuif ze over elkaar
  init() { this.p = [{ n: 1, d: 2 }, { n: 1, d: 4 }]; this.snap = false; this.mode = '+'; this.pos = [null, null]; }
  home(i) { return [this.w * (i ? .73 : .27), this.h * .44]; }
  draw(g, w, h) {
    this.w = w; this.h = h; const r = this.r_ = Math.min(w * .21, h * .29), A = this.p[0], B = this.p[1], vis = [];
    const mid = [w / 2, h * .46], R2 = this.snap ? Math.min(w * .32, h * .3) : r;
    const pt = [0, 1].map(i => { const t = this.snap ? mid : this.pos[i] || this.home(i); return this.dg?.i === i && this.dg.body ? t : [this.A('x' + i, t[0], t[0]), this.A('y' + i, t[1], t[1])]; }); this.pt = pt; const rr = this.A('rr', R2, r); this.rr = rr;
    const plus = this.snap && this.mode === '+', a = A.n / A.d, b = B.n / B.d, start = this.A('st', plus ? a : 0);
    this.hd = [];
    [0, 1].forEach(i => {
      const [x, y] = pt[i], p = this.p[i], c = PAL(i), s = i ? start : 0, v = p.n / p.d, inner = this.snap && !plus && i ? .74 : 1, rd = rr * inner;
      if (!(this.snap && i)) C(g, x, y, rd, soft(P.line, this.dg?.i === i ? .5 : 1)); else if (!plus) C(g, x, y, rd, P.line);
      const e = s + v; wedge(g, x, y, rd, s, Math.min(e, 1), soft(c, this.dg?.body && this.dg.i === i ? .6 : 1)); if (e > 1.0005) wedge(g, x, y, rd + 20, Math.max(1, s), e, c, rd + 6);
      for (let k = 0; k < p.d; k++) { const q = s + k / p.d; if (plus && k > p.n) continue; const an = q * TAU + UP; if (p.d > 1) L(g, x, y, x + Math.cos(an) * rd, y + Math.sin(an) * rd, P.bg, 3); }
      const an = e * TAU + UP, hr = e > 1.0005 ? rd + 13 : rd; this.hd.push([x + Math.cos(an) * hr, y + Math.sin(an) * hr, s]); C(g, x + Math.cos(an) * hr, y + Math.sin(an) * hr, 14, shade(c, .8), P.bg, 3);
      const [hx] = this.home(i); vis.push(hx);
      if (!this.snap) { frac(g, p.n, p.d, x, y - rd - 40, 26, i ? P.b : P.a); }
      const by = h - 34; this.btn(g, '−', hx - 48, by, 42, () => this.den(p, -1)); T(g, String(p.d), hx, by, 24, i ? P.b : P.a, 'center', 700); this.btn(g, '+', hx + 48, by, 42, () => this.den(p, 1));
    });
    if (!this.snap) { T(g, '→ ←', w / 2, h * .44, 24, P.dim); }
  }
  balk() { return [['', 'Los'], ['+', 'Optellen'], ['<', 'Vergelijken']].map(([m, h]) => ({ h, op: m ? this.snap && this.mode === m : !this.snap, doe: () => { this.snap = !!m; if (m) this.mode = m; this.pos = [null, null]; } })); }
  som() {
    const [A, B] = this.p, f = (p, k) => fr(kl(k, p.n), p.d), a = A.n * B.d, b = B.n * A.d, d = A.d * B.d, q = gcd(a + b, d) || 1; if (!this.snap) return '';
    return this.mode === '+' ? `${f(A, 'a')} + ${f(B, 'b')} = ${d / q === 1 ? (a + b) / q : fr((a + b) / q, d / q)}` : `${f(A, 'a')} ${a > b ? '&gt;' : a < b ? '&lt;' : '='} ${f(B, 'b')}`;
  }
  den(p, s) { const L_ = [1, 2, 3, 4, 5, 6, 8, 10, 12], i = clamp(L_.indexOf(p.d) + s, 0, L_.length - 1), v = p.n / p.d; p.d = L_[i]; p.n = clamp(Math.round(v * p.d), 0, p.d); }
  down(x, y) {
    if (super.down(x, y)) return true;
    const i = [1, 0].find(k => Math.hypot(x - this.hd[k][0], y - this.hd[k][1]) < 26); if (i != null) { this.dg = { i }; return true; }
    const j = [1, 0].find(k => Math.hypot(x - this.pt[k][0], y - this.pt[k][1]) < this.rr); if (j == null) return;
    this.dg = { i: j, body: true, dx: x - this.pt[j][0], dy: y - this.pt[j][1], sx: x, sy: y }; return true;
  }
  move(x, y) {
    const d = this.dg; if (!d) return;
    if (d.body) { if (this.snap && Math.hypot(x - d.sx, y - d.sy) > 24) { this.snap = false; this.pos = [null, null]; } if (!this.snap) { this.pos[d.i] = [x - d.dx, y - d.dy]; this.a['x' + d.i] = x - d.dx; this.a['y' + d.i] = y - d.dy; } return; }
    const p = this.p[d.i], c = this.pt[d.i]; let v = (((Math.atan2(y - c[1], x - c[0]) - UP) / TAU - this.hd[d.i][2]) % 1 + 1) % 1, n = Math.round(v * p.d) % p.d; if (n === 0 && p.n > p.d / 2) n = p.d; p.n = n;
  }
  up() {
    const d = this.dg; this.dg = null; if (!d?.body || this.snap) return; const o = this.pos[1 - d.i] || this.home(1 - d.i), m = this.pos[d.i]; if (!m) return;
    if (Math.hypot(m[0] - o[0], m[1] - o[1]) < this.r_ * 1.1) this.snap = true; this.pos = [null, null];
  }
}

// ================= GELD =================
const COIN = { 1: 16, 2: 19, 5: 21, 10: 20, 20: 22, 50: 24, 100: 23, 200: 26 };
function coin(g, x, y, r, v) {
  if (v >= 500) {
    const c = { 500: '#b7bfae', 1000: '#ea8a80', 2000: '#7fa9e6', 5000: '#f2ab5c' }[v], w = r * 3, h = r * 1.65; RR(g, x - w / 2, y - h / 2, w, h, 5, c, shade(c, .75), 2); C(g, x + w * .26, y, h * .3, shade(c, 1.45)); T(g, '€' + v / 100, x - w * .18, y, h * .44, INK, 'center', 700); return;
  }
  const k = r * COIN[v] / 24, cu = '#cf7a46', go = '#eec04a', si = '#cdd2da', out = v < 10 ? cu : v < 100 ? go : v === 100 ? go : si, inn = v < 10 ? shade(cu, 1.2) : v < 100 ? shade(go, 1.25) : v === 100 ? si : go;
  C(g, x, y + k * .09, k, shade(out, .68)); C(g, x, y, k, out); C(g, x, y, k * .74, inn); T(g, v >= 100 ? '€' + v / 100 : String(v), x, y, k * (v >= 100 ? .72 : .78), INK, 'center', 700);
}
class Money extends Viz {
  // items sub(bedrag per groepje)
  draw(g, w, h) {
    const n = this.items.length, cols = Math.min(n, w < 420 ? 4 : 6), rows = Math.ceil(n / cols), cw = Math.min((w - 16) / cols, 130), ch = Math.min(h / rows, 130), r = Math.min(cw * .32, ch * .32), order = this.open(0) && !this.keep ? seq(n).sort((a, b) => this.items[b] - this.items[a] || a - b) : seq(n); let run = 0;
    order.forEach((id, k) => {
      const row = Math.floor(k / cols), inRow = Math.min(cols, n - row * cols), x = w / 2 + (k % cols - (inRow - 1) / 2) * cw, y = h / 2 + (row - (rows - 1) / 2) * ch - 8, X = this.A('x' + id, x, x), Y = this.A('y' + id, y, y); coin(g, X, Y, r, this.items[id]); run += this.items[id];
      if ((this.open(1) || this.done) && (k < n - 1 || this.done) && (k + 1) % (this.per || 1) === 0) T(g, geld(run), X, Y + r * 1.15 + 15, 16, k === n - 1 ? P.ok : P.dim);
    });
  }
}
class Pay extends Viz {
  // goal tray min | free
  init() { this.got = []; }
  draw(g, w, h) {
    const tr = this.tray, cols = Math.min(tr.length, w < 460 ? 4 : 8), rows = Math.ceil(tr.length / cols), cw = Math.min((w - 12) / cols, 104), r = Math.min(cw * .32, 34), rh = r * 2.35, ty = h - rows * rh - 6;
    RR(g, 0, ty - 6, w, h - ty + 6, 0, soft(P.dim, .16));
    tr.forEach((v, i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, tr.length - row * cols), x = w / 2 + (i % cols - (inRow - 1) / 2) * cw, y = ty + rh * (row + .5); coin(g, x, y, r, v); this.hit(x - cw / 2, y - rh / 2, cw, rh, () => { if (!this.done && this.got.length < 18) this.got.push(v); }); });
    const G = this.got, tot = sum(G), gc = Math.max(4, Math.min(8, Math.floor(w / 78))), gr = Math.max(1, Math.ceil(G.length / gc)), top = 48, gh = Math.min((ty - top - 6) / gr, 84), gw = Math.min(w / gc, 110), q = Math.min(gw * .32, gh * .42);
    if (this.done || this.r > 0) T(g, eur(tot), w / 2, 26, 32, this.done ? P.ok : P.ink, 'center', 700);
    if (!G.length) { L(g, w / 2, ty - 26, w / 2, top + 20, P.line, 6); L(g, w / 2, top + 20, w / 2 - 18, top + 40, P.line, 6); L(g, w / 2, top + 20, w / 2 + 18, top + 40, P.line, 6); }
    G.forEach((v, i) => { const row = Math.floor(i / gc), inRow = Math.min(gc, G.length - row * gc), x = w / 2 + (i % gc - (inRow - 1) / 2) * gw, y = top + gh * (row + .5) + (ty - top - 6 - gh * gr) / 2; coin(g, x, y, q, v); this.hit(x - gw / 2, y - gh / 2, gw, gh, () => { if (!this.done) G.splice(i, 1); }); });
  }
  som() { return this.free ? eur(sum(this.got)) : ''; }
  least() { let t = this.goal, n = []; for (const v of [...this.tray].sort((a, b) => b - a)) while (t >= v) { t -= v; n.push(v); } return n; }
  ok() { const good = sum(this.got) === this.goal; this.why = good && this.min && this.got.length > this.least().length ? 'Kan met minder munten' : ''; return good && !this.why; }
  solve() { this.got = this.least(); }
}
