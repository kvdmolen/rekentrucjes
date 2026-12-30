'use strict';
// Inhoud, gewicht en lengte. Eén beeld (Maat) dat drie vormen kan aannemen: maatbeker, keukenweegschaal of liniaal.
// Liter staat voluit: een losse l lijkt te veel op een 1.
// g = grote maat, k = kleine maat, n = zoveel kleine in één grote. Alles rekent in de kleine maat.
const MAAT = {
  l: { vorm: 'beker', get g() { return zeg('liter'); }, k: 'ml', n: 1000, heel: 'liter' },
  kg: { vorm: 'schaal', g: 'kg', k: 'g', n: 1000, heel: 'kilo' },
  cm: { vorm: 'lat', g: 'cm', k: 'mm', n: 10, heel: 'centimeter', kaal: true },
  m: { vorm: 'lat', g: 'm', k: 'cm', n: 100, heel: 'meter' },
  km: { vorm: 'lat', g: 'km', k: 'm', n: 1000, heel: 'kilometer' },
};
const klein = (v, M) => `${v} <small>${M.k}</small>`;            // 350 ml
const groot = (v, M) => `${komma(v, M.n)} <small>${M.g}</small>`; // 0,35 l

class Maat extends Viz {
  // M maat | n vaten naast elkaar, vat = inhoud van één vat | streep = klein streepje, cijfer = streep met getal, fijn = getallen na de eerste hint
  // seg:[{ a, b, c, at, l }] gevuld van a tot b; l: true = getal erbij, 'tekst' = die tekst, vraag: true = ? tot het goed is
  // drag: slepen, v, stap, goal | deel: 'een' (samen 1 hele) of 'heel' (helen en de rest) | rijen: latten onder elkaar | soorten: keuzes voor de balk
  init() {
    if (this.soorten) Object.assign(this, this.soorten[this.keus ??= 0][1]);
    this.n ??= 1; this.vat ??= this.M.n; this.streep ??= this.vat / 10; this.cijfer ??= this.vat / 2; this.stap ??= this.streep; this.seg ??= []; this.max = this.n * this.vat; if (this.drag) this.v ??= 0;
  }
  balk() { return (this.soorten || []).map(([h], i) => ({ h, op: this.keus === i, doe: () => { this.keus = i; this.a = {}; this.init(); } })); }
  stukken() { // wat er nu te zien is: [{ a, b, c, l, vol }]
    const { v, max, M } = this, H = Math.floor(v / M.n) * M.n;
    if (this.drag) return this.deel === 'een' ? [{ a: 0, b: v, c: P.a, l: v ? `${v} ${M.k}` : '' }, { a: v, b: max, c: tint(P.b, .42), k: P.b, l: v < max ? `${max - v} ${M.k}` : '', leeg: true }] : this.deel === 'heel' ? [{ a: 0, b: H, c: P.a }, { a: H, b: v, c: P.b }] : [{ a: 0, b: v, c: P.a }];
    return this.seg.map((s, i) => { const t = s.at === -1 ? 1 : this.A('s' + i, this.open(s.at ?? i) ? 1 : 0), c = PAL(s.c ?? i), q = s.vraag && !this.done; return { a: s.a, b: s.a + (s.b - s.a) * t, c, k: q ? P.c : c, l: t > .95 && s.l ? (q ? '?' : s.l === true ? `${s.b - s.a} ${M.k}` : s.l) : '', vol: s.b, t }; }).filter(s => s.t > .004);
  }
  getal(v) { const { M } = this; return M.kaal ? String(v / M.n) : v && v % M.n === 0 ? `${v / M.n} ${M.g}` : String(v); }
  cijfers() { return this.fijn && this.open(0) ? this.fijn : this.cijfer; }
  draw(g, w, h) { this.beeld(g, w, h); }
  beeld(g, w, h) {
    this.S = this.stukken(); this[this.M.vorm](g, w, h, this.S);
    if (this.deel === 'een') { const d = gcd(this.v, this.max), t = this.max / d; if (this.v && t <= 10) { const z = w > 600 ? 38 : 27, x = w > 600 ? z * 1.7 : z, y = z * 1.9; if (t === 1) T(g, '1', x, y, z * 1.3, P.a); else frac(g, this.v / d, t, x, y, z, P.a); T(g, this.M.g, x + z * .6, y, z * .7, P.a, 'left'); } }
  }

  // ---------- maatbeker ----------
  beker(g, w, h, S) {
    const { n, vat, max } = this, een = n === 1, smal = w < 460, pz = smal ? 16 : 20, sw = (w - 16) / n; let H = Math.min(h - (een ? 36 : 70), 560), bw = H * .74; const ruim = een ? Math.min(w - (smal ? 196 : 250), w * .6) : sw * .76; if (bw > ruim) { bw = ruim; H = Math.min(H, bw * 1.5); }
    const y0 = (h - H) / 2 - (een ? 0 : 14), hh = H * .9, bodem = y0 + H, X = i => 8 + sw * (i + .5) - bw / 2 - (een ? w * (smal ? .05 : .015) : bw * .06), Y = v => bodem - v / vat * hh; this.geo = { X, Y, bw, hh, bodem };
    for (let i = 0; i < n; i++) {
      const x = X(i), lo = i * vat, oor = bw * .17, r = bw * .13;
      g.beginPath(); g.roundRect(x + bw - 8, y0 + H * .2, oor + 8, H * .5, oor * .8); g.strokeStyle = INK; g.lineWidth = Math.max(6, bw * .045); g.stroke();
      g.save(); g.beginPath(); g.roundRect(x, y0, bw, H, [0, 0, r, r]); g.fillStyle = P.bg; g.fill(); g.clip();
      S.forEach(s => { const a = clamp(s.a - lo, 0, vat), b = clamp(s.b - lo, 0, vat); if (b <= a) return; const top = Y(b), ho = Y(a) - top; g.fillStyle = s.c; g.fillRect(x, top, bw, ho); if (a > 0 && !s.leeg) L(g, x, Y(a), x + bw, Y(a), P.bg, 3); });
      for (let v = this.streep, k = 1; v <= vat + .01; v += this.streep, k++) { const dik = v % this.cijfers() === 0 || v === vat; if (!een && bw < 120 && !dik && this.streep * 5 < vat && k % 2) continue; L(g, x + 3, Y(v), x + bw * (dik ? .24 : .13), Y(v), INK, dik ? 4 : 2.5); }
      g.restore();
      g.beginPath(); g.moveTo(x - bw * .05, y0 - 4); g.lineTo(x, y0 + 6); g.lineTo(x, bodem - r); g.arcTo(x, bodem, x + r, bodem, r); g.lineTo(x + bw - r, bodem); g.arcTo(x + bw, bodem, x + bw, bodem - r, r); g.lineTo(x + bw, y0); g.strokeStyle = INK; g.lineWidth = Math.max(5, bw * .025); g.lineJoin = g.lineCap = 'round'; g.stroke();
      if (een) { const z = w > 600 ? 21 : 16; for (let v = this.cijfers(); v <= vat; v += this.cijfers()) if (this.cijfers() / vat * hh > z || v % this.cijfer === 0) T(g, this.getal(v), x - 12, Y(v), z, P.dim, 'right'); }
      else T(g, vat === this.M.n ? '1 ' + this.M.g : `${vat / this.M.n} ${this.M.g}`, x + bw / 2, bodem + 24, 20, S.some(s => !s.leeg && s.a < lo + vat && s.b >= lo + vat) ? P.ink : P.dim);
      const lab = S.filter(s => s.l).map(s => { const a = clamp(s.a - lo, 0, vat), b = clamp(s.b - lo, 0, vat); return b > a && { s, y: (Y(a) + Y(b)) / 2, h: Y(a) - Y(b), d: b - a }; }).filter(Boolean);
      if (een) { let op = 1e9; lab.sort((p, q) => q.y - p.y).forEach(q => { q.y = Math.min(q.y, op - 36); op = q.y; g.font = `600 ${pz}px ${FONT}`; const b = g.measureText(q.s.l).width + pz * .9; pill(g, q.s.l, Math.min(x + bw + oor + 12 + b / 2, w - b / 2 - 4), q.y, q.s.k || q.s.c, pz); }); }
      else lab.forEach(q => { if (q.h > 24) T(g, q.s.l === '?' ? '?' : q.d + (bw > 110 ? ' ' + this.M.k : ''), x + bw * .6, q.y, bw > 110 ? 20 : 16, on(q.s.c)); });
    }
    if (this.drag) { const i = this.hier(), x = X(i), y = Y(this.v - i * vat); L(g, x, y, x + bw, y, this.done ? P.ok : P.c, 5); if (!this.done) greep(g, x + bw * .62, y, 21, Math.PI / 2); this.knop = [x + bw * .62, y]; }
  }
  hier() { return this.v ? Math.min(this.n - 1, Math.ceil(this.v / this.vat) - 1) : 0; } // in welk vat staat de rand?

  // ---------- keukenweegschaal: 1 kilo is één keer rond ----------
  schaal(g, w, h, S) {
    const { n, vat } = this, een = n === 1; let r = 0, kol = 1; for (let k = 1; k <= n; k++) { const q = Math.min((w - 12) / k, (h - 8) / Math.ceil(n / k) * .84, 470) / 2; if (q > r + 1) { r = q; kol = k; } } const rijen = Math.ceil(n / kol), c = Math.min((w - 12) / kol, r * 2.5), rh = r * 2.38; r *= .93; this.geo = { r, m: [] };
    for (let i = 0; i < n; i++) {
      const rij = Math.floor(i / kol), m = Math.min(kol, n - rij * kol), x = w / 2 + (i % kol - (m - 1) / 2) * c, y = h / 2 + (rij - (rijen - 1) / 2) * rh + r * .045, lo = i * vat, f = v => clamp(v - lo, 0, vat) / vat, W = r * .6; this.geo.m.push([x, y]);
      RR(g, x - r * .8, y - r * 1.17, r * 1.6, r * .09, r * .045, INK); RR(g, x - r * .16, y - r * 1.12, r * .32, r * .2, 0, INK); RR(g, x - r * .62, y + r * .93, r * 1.24, r * .16, r * .06, INK); C(g, x, y, r, P.bg, INK, r * .05); C(g, x, y, W, tint(P.line, .55));
      S.forEach(s => { wedge(g, x, y, W, f(s.a), f(s.b), s.c); }); S.forEach(s => { const a = f(s.a); if (a > 0 && f(s.b) > a && !s.leeg) L(g, x, y, x + Math.cos(UP + a * TAU) * W, y + Math.sin(UP + a * TAU) * W, P.bg, 3); });
      const st = r < 80 ? Math.max(this.streep, vat / 10) : this.streep; for (let v = 0; v < vat - .01; v += st) { const a = UP + v / vat * TAU, dik = v % this.cijfers() === 0; L(g, x + Math.cos(a) * r * (dik ? .87 : .9), y + Math.sin(a) * r * (dik ? .87 : .9), x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, INK, dik ? 4 : 2); }
      if (r > 88) { const z = r * (this.cijfers() * 10 < vat * 2 ? .085 : .105); for (let v = 0; v < vat; v += this.cijfers()) { const a = UP + v / vat * TAU; T(g, v ? this.getal(v) : een && !this.drag || this.goal != null ? '0' : `0 · ${this.getal(vat)}`, x + Math.cos(a) * r * .73, y + Math.sin(a) * r * .74, z, P.ink); } }
      else T(g, this.getal(vat), x, y - r * .74, r * .17, P.dim);
      const a = UP + Math.max(0, ...S.filter(s => !s.leeg && s.a < lo + vat).map(s => f(s.b))) * TAU, q = this.drag && this.hier() === i, hc = q ? (this.done ? P.ok : P.c) : INK, W_ = [Math.cos(a) * r, Math.sin(a) * r]; L(g, x, y, x + W_[0] * .6, y + W_[1] * .6, hc, r * .04); L(g, x + W_[0] * .85, y + W_[1] * .85, x + W_[0] * .97, y + W_[1] * .97, hc, r * .045); /* open stuk in de wijzer: zo blijft het getal leesbaar */ C(g, x, y, r * .06, INK);
      S.filter(s => s.l).forEach(s => { const p = f(s.a), e = f(s.b), d = e - p, m_ = UP + (p + e) / 2 * TAU; if (d <= 0) return; const z = een ? clamp(r * .11, 14, 24) : clamp(r * .15, 13, 24), tekst = een || s.l === '?' ? s.l : String(Math.round(d * vat)); if (d > (this.drag ? .17 : .11)) { const R_ = d > .6 ? .3 : .36; T(g, tekst, x + Math.cos(m_) * r * R_, y + Math.sin(m_) * r * R_, z, s.leeg ? '#a35a00' : on(s.c)); } else if (een) pill(g, tekst, clamp(x + Math.cos(m_) * (r + 44), 44, w - 44), clamp(y + Math.sin(m_) * (r + 26), 18, h - 18), s.k || s.c, 18); });
      if (q) { this.knop = [x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5]; if (!this.done) greep(g, ...this.knop, clamp(r * .12, 17, 22), a + Math.PI / 2); }
    }
  }

  // ---------- liniaal ----------
  lat(g, w, h, S) {
    const { n, vat, max, M } = this, R_ = this.rijen ? n : 1, per = this.rijen ? vat : max, p = 26, W = w - 2 * p, rh = h / R_, bh = clamp(rh * .17, 24, 60), lh = clamp(rh * .17, 44, 64), X = (v, i = 0) => p + (v - i * vat * (this.rijen ? 1 : 0)) / per * W; this.geo = { X, W, per, p }; let px = W / per * this.streep, st = this.streep; while (px < 2.6) { px *= 5; st *= 5; }
    for (let i = 0; i < R_; i++) {
      const lo = this.rijen ? i * vat : 0, y = rh * (i + .5) + (R_ > 1 ? 2 : h * .05); // bovenkant van de liniaal
      RR(g, p - 16, y, W + 32, lh, 10, '#ffe7a8'); const z = w > 600 ? 19 : 15, c = this.cijfers(); g.font = `600 ${z}px ${FONT}`; let k = 1; while (W / per * c * k < g.measureText(this.getal(M.kaal ? per : c)).width + 10 && k < 50) k++;
      for (let v = 0, j = 0; v <= per + .01; v += st, j++) { const dik = v % c === 0, half = !dik && v * 2 % c === 0; L(g, X(lo + v, i), y + 2, X(lo + v, i), y + (dik ? lh * .42 : half ? lh * .33 : lh * .2), INK, dik ? 3 : 1.6); }
      for (let v = 0, j = 0; v <= per; v += c, j++) if (j % k === 0) T(g, this.getal(v), X(lo + v, i), y + lh * .68, z, INK); if (M.kaal) T(g, 'cm', p + W + 12, y - 14, 15, P.dim, 'right');
      const rijtjes = []; S.forEach(s => {
        const a = clamp(s.a, lo, lo + per), b = clamp(s.b, lo, lo + per); if (b <= a || (this.rijen && Math.floor(s.a / vat) !== i)) return; const x = X(a, i), q = X(b, i) - x, y1 = y - bh - 6; RR(g, x + 1, y1, Math.max(2, q - 2), bh, q < 14 ? 2 : 7, s.c);
        if (s.l) { g.font = `600 20px ${FONT}`; const b_ = g.measureText(s.l).width + 20, m = clamp(x + q / 2, b_ / 2 + 4, w - b_ / 2 - 4); let ly = y1 - 24; while (rijtjes.some(o => Math.abs(o[0] - m) < (o[1] + b_) / 2 + 4 && Math.abs(o[2] - ly) < 34)) ly -= 36; rijtjes.push([m, b_, ly]); pill(g, s.l, m, ly, s.k || s.c, 20); }
      });
      if (this.lijnen && this.open(0)) S.slice(0, 1).forEach(s => [s.a, s.vol ?? s.b].forEach(v => { L(g, X(v), y - bh - 34, X(v), y + lh * .4, P.c, 4); pill(g, String(v), X(v), y - bh - 48, P.c, 20); }));
      if (this.drag) { const x = X(this.v), y1 = y - bh / 2 - 6; L(g, x, y1, x, y + lh * .42, this.done ? P.ok : P.c, 4); if (!this.done) greep(g, x, y1 - bh / 2 - 12, 22); this.knop = [x, y1 - bh / 2 - 12]; }
    }
  }

  // ---------- slepen: je pakt de knop zonder sprong, of tikt meteen op een andere plek ----------
  waar(x, y) {
    const { geo: G, vat } = this; if (this.M.vorm === 'lat') return (x - G.p) / G.W * G.per;
    if (this.M.vorm === 'beker') { const i = clamp(Math.floor((x - G.X(0) + G.bw * .16) / ((G.X(1) - G.X(0)) || 1e9)), 0, this.n - 1); return i * vat + clamp((G.bodem - y) / G.hh, 0, 1) * vat; }
    const i = this.om ??= seq(this.n).sort((a, b) => Math.hypot(x - G.m[a][0], y - G.m[a][1]) - Math.hypot(x - G.m[b][0], y - G.m[b][1]))[0], [cx, cy] = G.m[i], c = ((Math.atan2(y - cy, x - cx) - UP) / TAU % 1 + 1) % 1 * vat;
    if (this.vers) return i * vat + c; let d = (c - this.rv) % vat; if (d > vat / 2) d -= vat; if (d < -vat / 2) d += vat; return this.rv + d; // rond blijven draaien telt door
  }
  down(x, y) {
    if (!this.drag || this.done || !this.knop) return; this.om = null; const raak = Math.hypot(x - this.knop[0], y - this.knop[1]) < 34; this.mis = raak && this.M.vorm !== 'schaal' ? [this.knop[0] - x, this.knop[1] - y] : [0, 0]; this.rv = this.v; if (this.M.vorm === 'schaal' && raak) this.om = this.hier(); this.vers = !raak; this.move(x, y); this.vers = false; this.sleept = true; return true;
  }
  move(x, y) { if (!this.drag || this.done) return; this.rv = clamp(this.waar(x + this.mis[0], y + this.mis[1]), 0, this.max); this.v = clamp(Math.round(this.rv / this.stap) * this.stap, 0, this.max); this.touched = true; }
  ok() { return this.v === this.goal; }
  solve() { this.v = this.goal; }
  som() {
    if (!this.drag || !this.deel) return ''; const { v, max, M } = this, H = Math.floor(v / M.n);
    if (this.deel === 'een') return `${kl('a', klein(v, M))} + ${kl('b', klein(max - v, M))} = 1 <small>${M.g}</small>`;
    return `${H ? kl('a', `${H} <small>${M.g}</small>`) : ''}${H && v % M.n ? ' + ' : ''}${v % M.n || !H ? kl('b', klein(v % M.n, M)) : ''}${H ? ' = ' + klein(v, M) : ''}`;
  }
}

// ================= LEGGEN: glazen, gewichten of latjes slepen =================
class Leggen extends Maat {
  // bak: wat er klaarligt | stuks: wat er al in zit | goal sol
  init() { super.init(); this.stuks ??= []; }
  kleur(v) { return warm(this.bak.indexOf(v) / (this.bak.length - 1)); }
  stukken() { let t = 0; return this.stuks.map(v => ({ a: t, b: t += v, c: this.kleur(v), l: '' })); }
  ding(g, v, x, y, s) { // y = onderkant
    const m = Math.max(...this.bak), c = this.kleur(v), f = .5 + .5 * Math.sqrt(v / m);
    if (this.M.vorm === 'beker') { const a = s * f, b = a * .74; poly(g, [[x - b / 2 + 2, y - a * .8], [x + b / 2 - 2, y - a * .8], [x + b * .38, y - 3], [x - b * .38, y - 3]], c); g.beginPath(); g.moveTo(x - b / 2, y - a); g.lineTo(x - b * .4, y); g.lineTo(x + b * .4, y); g.lineTo(x + b / 2, y - a); g.strokeStyle = INK; g.lineWidth = 3.5; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
    else if (this.M.vorm === 'schaal') { const a = s * f * .82; RR(g, x - a * .2, y - a * 1.2, a * .4, a * .3, a * .1, c); RR(g, x - a / 2, y - a, a, a, a * .16, c); }
    else { const a = Math.max(12, s * 1.25 * v / m); RR(g, x - a / 2, y - s * .5, a, s * .3, 5, c); }
  }
  draw(g, w, h) {
    const O = this.bak, sw = Math.min((w - 20) / O.length, 118), s = Math.min(sw - 12, h * .19, 84), H = s + 44, y = this.rand = h - H - 4, B = sw * O.length + 12; RR(g, w / 2 - B / 2, y, B, H, 18, tint(P.line, .6));
    O.forEach((v, i) => { const x = w / 2 + (i - (O.length - 1) / 2) * sw; this.ding(g, v, x, y + s + 8, s); T(g, sw > 84 ? `${v} ${this.M.k}` : String(v), x, y + s + 25, sw > 60 ? 18 : 15, P.ink); if (!this.done) this.hit(x - sw / 2, y, sw, H, (a, b) => this.pak(v, a, b)); });
    const kop = this.goal != null ? 40 : 0; g.save(); g.translate(0, kop); this.beeld(g, w, y - kop - 6); g.restore();
    if (kop && (this.done || this.r > 0)) T(g, `${sum(this.stuks)} ${this.M.k}`, w / 2, 26, 28, this.done ? P.ok : P.ink, 'center', 700);
    if (this.dr) this.ding(g, this.dr.v, this.dr.x, this.dr.y + s / 2, s * 1.15);
  }
  pak(v, x, y, terug) { this.dr = { v, x, y, x0: x, y0: y, ver: 0, terug }; }
  down(x, y) { if (this.done) return; if (Viz.prototype.down.call(this, x, y)) return true; if (y < this.rand && this.stuks.length) { const v = this.stuks.pop(); this.pak(v, x, y, () => this.stuks.push(v)); this.touched = true; return true; } }
  move(x, y) { const d = this.dr; if (d) { d.x = x; d.y = y; d.ver = Math.max(d.ver, Math.hypot(x - d.x0, y - d.y0)); } }
  up() { const d = this.dr; this.dr = null; if (!d) return; if (d.ver < 10) d.terug?.(); else if (d.y < this.rand) { if (sum(this.stuks) + d.v <= this.max) this.stuks.push(d.v); else d.terug?.(); } }
  ok() { return sum(this.stuks) === this.goal; }
  solve() { this.stuks = [...this.sol]; }
  som() { if (this.goal != null) return ''; const { stuks: q, M } = this, t = sum(q), H = Math.floor(t / M.n), r = t % M.n; return `${q.length > 1 ? q.join(' + ') + ' = ' : ''}${kl('a', klein(t, M))}${H ? ` = ${H} <small>${M.g}</small>${r ? ` + ${klein(r, M)}` : ''}` : ''}`; }
}

// ================= DE KOMMA: zelfde cijfers, andere maat =================
const KOMMA = { l: [[1, 'liter'], [4, 'ml']], kg: [[1, 'kg'], [4, 'g']], m: [[1, 'm'], [3, 'cm'], [4, 'mm']], km: [[1, 'km'], [4, 'm']] };
class Komma extends Viz {
  // maat: 'l' | soorten: [['m', 'meter'], ...] voor de balk; plek = na hoeveel cijfers de komma staat
  init() { this.maat ??= this.soorten[0][0]; this.d = [1, 2, 5, 0]; this.plek = 1; }
  balk() { return (this.soorten || []).map(([k, h]) => ({ h, op: this.maat === k, doe: () => { this.maat = k; if (!KOMMA[k].some(s => s[0] === this.plek)) this.plek = 1; } })); }
  zeg(p) { return komma(Number(this.d.join('')), 10 ** (4 - p)); }
  draw(g, w, h) {
    const M = KOMMA[this.maat], s = Math.min((w - 40) / 4.7, h * .32, 130), gat = s * .16, B = 4 * s + 3 * gat, x0 = (w - B) / 2, y0 = Math.max(34, h * .43 - s * .95), X = p => x0 + p * (s + gat) - gat / 2, px = this.A('x', X(this.plek), X(this.plek)), ty = y0 + s + 92; Object.assign(this, { X, s });
    const V = Number(this.d.join('')), dim = i => (i < this.plek - 1 && this.d.slice(0, i + 1).every(v => !v)) || (i >= this.plek && this.d.slice(i).every(v => !v));
    this.d.forEach((v, i) => {
      const x = x0 + i * (s + gat), c = i < this.plek ? P.a : P.b; RR(g, x, y0, s, s, s * .16, dim(i) ? tint(P.line, .5) : tint(c, .16)); T(g, String(v), x + s / 2, y0 + s / 2, s * .66, dim(i) ? P.dim : c === P.b ? '#df7a00' : c, 'center', 700);
      [[y0 - 16, -1, 1], [y0 + s + 16, 1, 9]].forEach(([y, r, e]) => { poly(g, [[x + s / 2 - 13, y - r * 7], [x + s / 2 + 13, y - r * 7], [x + s / 2, y + r * 8]], P.dim); this.hit(x, r < 0 ? y0 - 34 : y0 + s / 2, s, s / 2 + 34, () => { this.d[i] = (this.d[i] + e) % 10; }); });
    });
    L(g, X(M[0][0]), ty, X(M[M.length - 1][0]), ty, P.line, 10); M.forEach(([p, u]) => { C(g, X(p), ty, 9, P.dim); T(g, zeg(u), Math.min(X(p), w - 28), ty + 44, clamp(s * .3, 22, 36), p === this.plek ? P.c : P.dim, 'center', 700); });
    L(g, px, y0 + s * .72, px, ty, P.c, 3, [2, 8]); if (this.plek < 4) { C(g, px, y0 + s * .88, s * .085, P.c); L(g, px + s * .03, y0 + s * .93, px - s * .06, y0 + s * 1.08, P.c, s * .08); } greep(g, px, ty, 23);
    const by = ty + 88, bw = Math.min(B, 460) / 10; if (h - by > 26) for (let i = 0; i < 10; i++) { const x = w / 2 + (i - 5) * bw, q = Math.min(bw - 6, h - by - 8, 40), f = clamp(V / 1000 - i, 0, 1); RR(g, x + (bw - q) / 2, by, q, q, 6, P.line); if (f) RR(g, x + (bw - q) / 2, by, q * f, q, f < 1 ? 3 : 6, P.d); } // dit verandert niet als je de komma verschuift
  }
  down(x, y) { if (super.down(x, y)) return true; if (y > this.hits[0].y + this.s) { this.sleep = true; this.move(x); return true; } }
  move(x) { if (this.sleep) this.plek = KOMMA[this.maat].map(s => s[0]).sort((a, b) => Math.abs(this.X(a) - x) - Math.abs(this.X(b) - x))[0]; }
  up() { this.sleep = false; }
  som() { return KOMMA[this.maat].map(([p, u]) => { const t = `${this.zeg(p)} <small>${zeg(u)}</small>`; return `<span style="white-space:nowrap">${p === this.plek ? kl('c', t) : t}</span>`; }).join(' = '); }
}

// ================= VAN MILLIMETER TOT KILOMETER =================
class Zoomen extends Viz {
  // z = 0 (2 cm in beeld) tot 1 (2 km in beeld); alles staat op ware schaal naast elkaar
  init() { this.z ??= .5; this.dingen = [['🐜', 5], ['🪙', 23], ['✏️', 180], ['🧍', 1750], ['🚌', 12000], ['🗼', 300000], ['⛰️', 1.5e6]]; this.staaf = [[1, 'mm', P.c, 0], [10, 'cm', P.a, 10], [1000, 'm', P.b, 100], [1e6, 'km', P.d, 1000]]; }
  zicht() { return 20 * 10 ** (this.z * 5); } // zoveel mm breed
  tekst(v) { return v >= 1e6 ? `${komma(v, 1e6)} km` : v >= 1000 ? `${komma(v, 1000)} m` : v >= 10 ? `${komma(v, 10)} cm` : `${v} mm`; }
  draw(g, w, h) {
    const x0 = 30, W = w - 60, u = W / this.zicht(), sy = h - 50, ry = sy - 90, sh = clamp(h * .05, 16, 26), top = ry - 4 * (sh + 5) - 6; this.g_ = { x0, W };
    let bij = x0; for (const [e, m] of this.dingen) { const s = m * u; if (s > 9 && s < Math.min(w * .92, top * 1.02) && bij + s < w + 8) { g.font = `${s * .84}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(e, bij + s / 2, top - s * .1); } bij += s; }
    L(g, 0, top, w, top, P.line, 4);
    this.staaf.forEach(([m, k, c, d], i) => { // 1 mm, 1 cm, 1 m en 1 km onder elkaar
      const b = m * u, y = top + 6 + i * (sh + 5), zien = Math.min(b, w - x0); RR(g, x0, y, Math.max(3, zien), sh, b > 12 ? 5 : 1, c);
      for (const q of [d, d >= 100 ? 10 : 0]) if (q && b / q > 5) for (let j = 1; j < q && b * j / q < w; j++) L(g, x0 + b * j / q, y + (q === 10 || j % 10 === 0 ? 0 : sh * .55), x0 + b * j / q, y + sh, P.bg, q === 10 ? 2.5 : 1.5);
      const t = '1 ' + k; if (b > 4 && b < W * 6) { g.font = `600 17px ${FONT}`; const tw = g.measureText(t).width; if (zien + tw + 16 < w - x0) T(g, t, x0 + zien + 8, y + sh / 2, 17, P.ink, 'left'); else pill(g, t, x0 + 34, y + sh / 2, P.bg, 15); }
    });
    RR(g, x0 - 16, ry, W + 32 + 40, 40, 10, '#ffe7a8'); let st = 1; for (const k of seq(8)) for (const q of [1, 2, 5]) if (st * u < 78) st = q * 10 ** k; const kl_ = st / (String(st)[0] === '2' ? 4 : 5);
    for (let v = 0; v * u < W + 30; v += kl_) L(g, x0 + v * u, ry + 2, x0 + v * u, ry + (Math.abs(v / st - Math.round(v / st)) < .01 ? 15 : 8), INK, 1.8);
    for (let v = 0; v * u < W - 14; v += st) T(g, v ? this.tekst(v) : '0', x0 + v * u, ry + 27, 14, INK);
    const gx = x0 + this.z * W; L(g, x0, sy, x0 + W, sy, P.line, 10); ['mm', 'cm', 'm', 'km'].forEach((k, i) => T(g, k, x0 + W * [.02, .17, .57, .98][i], sy + 33, 19, P.dim)); greep(g, gx, sy, 22); this.gx = gx;
  }
  down(x, y) { this.mis = Math.abs(x - this.gx) < 30 ? this.gx - x : 0; this.move(x); return true; }
  move(x) { this.z = clamp((x + this.mis - this.g_.x0) / this.g_.W, 0, 1); }
  som() { const v = this.zicht(); return v < 900 ? `1 <small>cm</small> = ${kl('c', '10 <small>mm</small>')}` : v < 6e5 ? `1 <small>m</small> = ${kl('a', '100 <small>cm</small>')}` : `1 <small>km</small> = ${kl('b', '1000 <small>m</small>')}`; }
}

// ================= SCHATTEN: een ding uit het echt =================
class Ding extends Viz {
  // e emoji | tekst (na het antwoord) | pijl: 'op' of 'opzij'
  draw(g, w, h) {
    const s = Math.min(h * .6, w * .5), x = w / 2, y = h * .46; g.font = `${s * .86}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(this.e, x, y);
    const c = this.done ? P.ok : P.c, pijl = (a, b, p, q) => { L(g, a, b, p, q, c, 6); const l = Math.hypot(p - a, q - b), ux = (p - a) / l, uy = (q - b) / l; [[a, b, 1], [p, q, -1]].forEach(([i, j, d]) => [-1, 1].forEach(k => L(g, i, j, i + d * ux * 15 + k * uy * 11, j + d * uy * 15 + k * ux * 11, c, 6))); };
    if (this.pijl === 'op') { const X = x - s * .66; pijl(X, y - s * .46, X, y + s * .46); pill(g, this.done ? this.tekst : '?', Math.max(60, X - 56), y, c, 25); } else { const Y = y + s * .62; if (this.pijl) pijl(x - s * .5, Y, x + s * .5, Y); if (this.pijl || this.done) pill(g, this.done ? this.tekst : '?', x, Y, c, 25); }
  }
}
