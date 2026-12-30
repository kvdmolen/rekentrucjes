'use strict';
// 3D (blokjes, dobbelstenen, uitslagen) en de puzzelbeelden.

const key3 = v => v[0] + ',' + v[1] + ',' + v[2];
const NORM = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const LIGHT = [.86, .86, .7, .7, 1.12, .55];

class Cubes extends Viz {
  // vox:[[x,y,z,kleur?]] | grid:[a,b,c] schaakbord onderaan met stippellijn eromheen, open_: zonder stippellijn | layers explode paint pip lockTop
  init() { this.yaw ??= .62; this.pitch ??= .52; if (this.grid) this.laagst = Math.max(this.laagst ?? 0, this.lockTop ? .2 : 0); }
  setup(w, h, vox) {
    const F = this.grid, lo = [0, 1, 2].map(i => F ? 0 : Math.min(...vox.map(v => v[i]))), hi = [0, 1, 2].map(i => F ? F[i] : Math.max(...vox.map(v => v[i])) + 1);
    this.mid = lo.map((v, i) => (v + hi[i]) / 2); const ex = this.ex || 0, ez = this.ez || 0, d = hi.map((v, i) => (v - lo[i]) * (1 + ex + (i === 2 ? ez : 0)));
    this.S = Math.min(w * .92, h * .9) / Math.hypot(...d) * (this.zoom || 1); this.S = Math.min(this.S, Math.min(w, h) * .3) * (1 - ez * .12); this.c = [w / 2 - ez * 26, h / 2];
    [this.cy, this.sy, this.cp, this.sp] = [Math.cos(this.yaw), Math.sin(this.yaw), Math.cos(this.pitch), Math.sin(this.pitch)];
    if (this.vol) { // vaste stand: het plaatje zo groot mogelijk en precies in het midden
      this.S = 1; this.c = [0, 0]; const p = vox.flatMap(v => seq(8).map(k => this.P3(v[0] + (k & 1), v[1] + (k >> 1 & 1), v[2] + (k >> 2)))), [x0, x1, y0, y1] = [0, 1].flatMap(i => [Math.min(...p.map(q => q[i])), Math.max(...p.map(q => q[i]))]);
      this.S = Math.min((w - 14) / (x1 - x0), (h - 14) / (y1 - y0), Math.min(w, h) * .34); this.c = [w / 2 - (x0 + x1) / 2 * this.S, h / 2 - (y0 + y1) / 2 * this.S];
    }
  }
  P3(x, y, z) { // naar scherm; derde getal = dichtbij
    const [a, b, c] = [x - this.mid[0], y - this.mid[1], z - this.mid[2]], X = a * this.cy - b * this.sy, Y = a * this.sy + b * this.cy;
    return [this.c[0] + X * this.S, this.c[1] - (c * this.cp + Y * this.sp) * this.S, -Y * this.cp + c * this.sp];
  }
  see(n) { return -(n[0] * this.sy + n[1] * this.cy) * this.cp + n[2] * this.sp; }
  quad(x, y, z, f, s = 1) { // hoekpunten van vlak f van blokje x,y,z (met uit elkaar schuiven)
    const n = NORM[f], ax = f >> 1, [u, v] = [[1, 2], [0, 2], [0, 1]][ax], c = [x, y, z].map((q, i) => { const e = 1 + (this.ex || 0) + (i === 2 ? this.ez || 0 : 0); return (q + .5 - this.mid[i]) * e + this.mid[i]; });
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const o = [...c]; o[ax] += n[ax] * .5 * s; o[u] += p * .5 * s; o[v] += q * .5 * s; return this.P3(...o); });
  }
  draw(g, w, h) {
    const vox = this.vox; this.ex = this.explode ? this.A('ex', this.open(0) ? .6 : .2, .2) : 0; this.ez = this.layers ? this.A('ez', this.open(0) ? .9 : 0) : 0; this.setup(w, h, vox); this.faces = [];
    const has = new Set(vox.map(key3)), apart = this.ex > .01;
    if (this.grid) { this.vloer(g); this.ribben(g, false); }
    vox.map(v => ({ v, d: this.quadDepth(v) })).sort((a, b) => a.d - b.d).forEach(({ v }) => {
      const [x, y, z] = v; let base = v === this.rood ? P.fout : v[3] ?? P.a; if (this.layers && this.open(0)) base = PAL(z);
      const hot = this.mark && this.open(1) && this.mark(v);
      NORM.forEach((n, f) => {
        if (this.see(n) <= .001) return; if (!apart && has.has(key3([x + n[0], y + n[1], z + n[2]])) && !(f > 3 && this.ez > .01)) return;
        const q = this.quad(x, y, z, f); let c = base;
        if (this.paint) { const N = this.paint, o = [x, y, z][f >> 1], outer = f % 2 ? o === 0 : o === N - 1; c = outer ? (hot ? P.c : P.b) : (hot ? shade(P.c, 1.6) : P.line); }
        poly(g, q, shade(c, LIGHT[f]), soft(INK, .5), 1.5); this.faces.push({ q, vox: v, add: [x + n[0], y + n[1], z + n[2]] }); if (this.pip) this.pips(g, q, this.pip(v, f));
      });
    });
    if (this.layers && this.ez > .7) { const hi = Math.max(...vox.map(v => v[2])); for (let z = 0; z <= hi; z++) { const n = vox.filter(v => v[2] === z).length, y = h / 2 - ((z + .5 - this.mid[2]) * (1 + this.ez)) * this.cp * this.S; pill(g, String(n), w - 34, y, PAL(z), 20); } }
    if (this.grid) this.ribben(g, true);
    if (!this.still) this.spin(g, w, h);
  }
  rek(p) { return p.map((c, i) => (c - this.mid[i]) * (1 + (this.ex || 0) + (i === 2 ? this.ez || 0 : 0)) + this.mid[i]); } // schuift mee als de blokjes uit elkaar gaan
  vloer(g) { // schaakbord: zo zie je wat de onderkant is
    for (let x = 0; x < this.grid[0]; x++) for (let y = 0; y < this.grid[1]; y++) { const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(p => this.P3(...this.rek([...p, 0]))); poly(g, q, tint(P.line, (x + y) % 2 ? 1 : .5)); this.faces.push({ q, add: [x, y, 0] }); }
  }
  // stippellijn om het hele raster: de achterste ribben vóór de blokjes tekenen, de voorste erna
  ribben(g, voor) {
    if (this.open_) return;
    for (let ax = 0; ax < 3; ax++) for (const p of [0, 1]) for (const q of [0, 1]) {
      const [u, v] = [0, 1, 2].filter(i => i !== ax), zicht = [[u, p], [v, q]].some(([i, e]) => this.see(NORM[i * 2 + 1 - e]) > .001); if (zicht !== voor) continue;
      const a = [0, 0, 0]; a[u] = p * this.grid[u]; a[v] = q * this.grid[v]; const b = [...a]; b[ax] = this.grid[ax]; const [A, B] = [this.P3(...this.rek(a)), this.P3(...this.rek(b))]; L(g, A[0], A[1], B[0], B[1], soft(INK, voor ? .6 : .3), 2, [5, 6]);
    }
  }
  quadDepth(v) { const e = i => 1 + (this.ex || 0) + (i === 2 ? this.ez || 0 : 0), c = [0, 1, 2].map(i => (v[i] + .5 - this.mid[i]) * e(i) + this.mid[i]); return this.P3(...c)[2]; }
  spin(g, w, h) { const x = 30, y = h - 28; g.beginPath(); g.ellipse(x, y, 17, 8, 0, .5, TAU - .4); g.strokeStyle = P.dim; g.lineWidth = 3; g.stroke(); poly(g, [[x + 10, y - 11], [x + 21, y - 5], [x + 11, y + 2]], P.dim); }
  pips(g, q, n) {
    const M = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [], [a, b, , d] = q;
    M.forEach(([u, v]) => { const p = .5 + u * .26, r = .5 + v * .26; g.save(); g.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]); g.beginPath(); g.arc(p, r, .085, 0, TAU); g.restore(); g.fillStyle = '#ffffff'; g.fill(); });
  }
  down(x, y) { this.on = [x, y]; this.far = 0; return true; }
  move(x, y) { if (!this.on) return; const dx = x - this.on[0], dy = y - this.on[1]; this.far += Math.abs(dx) + Math.abs(dy); this.yaw += dx * .011; this.pitch = clamp(this.pitch + dy * .009, this.laagst ?? (this.lockTop ? .2 : -1.2), 1.5); this.on = [x, y]; }
  up() { this.on = null; }
}

class Blok extends Vriendjes { // Ontdek vriendjes: hetzelfde blok in drie richtingen in gelijke lagen snijden
  static maat = { 3: [3, 1, 1], 4: [2, 1, 2], 5: [5, 1, 1], 8: [2, 2, 2], 10: [5, 1, 2], 12: [3, 2, 2], 16: [4, 2, 2], 60: [5, 3, 4], 100: [5, 5, 4] };
  init() { super.init(); this.past(); }
  zetV(v, tot = this.tot) { const nieuw = tot !== this.tot; super.zetV(v, tot); if (nieuw) this.past(); }
  get groep() { return this.laag(this.ax); } // de groepjes zijn hier de lagen die je ziet
  // eigen opmaak van totaal, som en breuk; later ook naar Vriendjes.getal
  breed(g, i) { g.font = `600 19px ${FONT}`; return Math.max(56, g.measureText(this.keer(i)).width); }
  kant(g, i, d, x, y, xf = x + d * (this.breed(g, i) / 2 + 34)) {
    const { v, tot, groep: n } = this, q = i ? tot - v : v, som = this.keer(i), c = i ? P.b : P.a; if (!q) return;
    T(g, String(q), x, som ? y - 14 : y, 42, c, 'center', 700); if (som) T(g, som, x, y + 24, 19); if (v > 0 && v < tot) frac(g, q / n, tot / n, xf, y, 24, c);
  }
  onder(g, w, h, links = 0) { [links, 1 - links].forEach((i, k) => { const d = k ? 1 : -1; this.kant(g, i, d, w / 2 + d * (14 + this.breed(g, i) / 2), h - 56); }); }
  laag(ax) { return this.tot / this.D[ax]; }
  past() { // zoek een snede bij het gekozen paar, anders één laag
    this.D = Blok.maat[this.tot]; const kan = [2, 0, 1].filter(i => this.D[i] > 1); this.ax = kan.find(i => this.v % this.laag(i) === 0) ?? kan[0]; this.snij(this.ax, Math.round(this.v / this.laag(this.ax)) || 1);
  }
  snij(ax, k) { this.ax = ax; this.k = k; super.zetV(k * this.laag(ax)); }
  P3(p) { const [x, y, z] = p, { S, o } = this; return [o[0] + (x * .77 - y * .64) * S, o[1] - (z * .87 + (x * .64 + y * .77) * .5) * S]; }
  // plek van de snede op diepte k langs as ax; de schuif loopt langs een rand van het blok
  rand(ax, k, s) { const N = this.D[ax], b = N - k, u = b + (b - N / 2) * s, q = [[u, 0, 0], [0, u, 0], [this.D[0], 0, u]][ax], [x, y] = this.P3(q); return [x + [10, -10, 38][ax], y + [34, 34, 8][ax]]; }
  draw(g, w, h) {
    const { D, ax, k } = this, N = D[ax], breed = w > h * 1.25, bh = breed ? h : h - 104, LOS = .16, GAT = .75;
    // maat: het blok moet in elke richting open kunnen
    this.S = 1; this.o = [0, 0]; const pt = []; [0, 1, 2].forEach(i => { const e = D[i] > 1 ? D[i] * LOS / 2 + GAT / 2 : 0; for (const m of seq(8)) { const c = D.map((d, j) => m >> j & 1 ? d : 0); c[i] += m >> i & 1 ? e : -e; pt.push(this.P3(c)); } });
    const [x0, x1, y0, y1] = [0, 1].flatMap(j => { const q = pt.map(p => p[j]); return [Math.min(...q), Math.max(...q)]; }), S = Math.min((breed ? w - 410 : w - 90) / (x1 - x0), (bh - 84) / (y1 - y0), 104);
    const mx = breed ? w / 2 - 22 : w / 2, hw = (x1 - x0) / 2 * S; this.o = [mx - (x0 + x1) / 2 * S, bh / 2 - 12 - (y0 + y1) / 2 * S]; this.S = S;
    const los = [0, 1, 2].map(i => this.A('los' + i, i === ax ? LOS : 0)), echt = k > 0 && k < N, off = seq(N).map(i => (i - (N - 1) / 2) * los[ax] + this.A(`u${ax}${i}`, echt ? (i >= N - k ? GAT : -GAT) / 2 : 0));
    const kleur = i => shade(i >= N - k ? P.a : P.b, i % 2 ? 1.22 : 1), vox = []; for (let x = D[0]; x--;) for (let y = D[1]; y--;) for (let z = 0; z < D[2]; z++) vox.push([x, y, z]);
    vox.sort((p, q) => q[0] + q[1] - p[0] - p[1] || p[2] - q[2]); if (ax === 2) vox.sort((p, q) => p[2] - q[2]); // van achter naar voren
    vox.forEach(p => {
      const c = kleur(p[ax]), [x, y, z] = p.map((q, i) => q + (i === ax ? off[q] : 0)), V = (...q) => q.map(([a, b, d]) => this.P3([x + a, y + b, z + d]));
      poly(g, V([0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]), shade(c, .86), soft(INK, .5)); poly(g, V([0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]), shade(c, .7), soft(INK, .5)); poly(g, V([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]), shade(c, 1.12), soft(INK, .5));
    });
    if (this.laag(ax) > 1) seq(N).forEach(i => { const u = i + .5 + off[i], [x, y] = this.P3([[u, 0, D[2] / 2], [0, u, D[2] / 2], [D[0] / 2, 0, u]][ax]); pill(g, String(this.laag(ax)), x, y, i >= N - k ? P.a : P.b, clamp(S * .36, 14, 24)); });
    [0, 1, 2].forEach(i => { if (D[i] < 2) return; const A = this.rand(i, D[i], los[i]), B = this.rand(i, 0, los[i]); L(g, ...A, ...B, P.line, 8); greep(g, ...this.rand(i, i === ax ? k : 0, los[i]), 19, Math.atan2(B[1] - A[1], B[0] - A[0])); });
    if (breed) { this.kant(g, 0, -1, mx - hw - 12 - this.breed(g, 0) / 2, h / 2, 36); this.kant(g, 1, 1, mx + hw + 58 + this.breed(g, 1) / 2, h / 2, w - 36); } else this.onder(g, w, h);
  }
  dichtst(x, y, assen) { let b = [1e9]; for (const i of assen) if (this.D[i] > 1) for (let k = 0; k <= this.D[i]; k++) { const [a, c] = this.rand(i, k, i === this.ax ? .16 : 0), d = Math.hypot(a - x, c - y) - (k === (i === this.ax ? this.k : 0) ? 14 : 0); if (d < b[0]) b = [d, i, k]; } return b; }
  down(x, y) { const [d, ax, k] = this.dichtst(x, y, [0, 1, 2]); if (d > 60) return; this.pak = ax; if (ax === this.ax || k) this.snij(ax, k); return true; }
  move(x, y) { if (this.pak == null) return; const [, ax, k] = this.dichtst(x, y, [this.pak]); if (ax === this.ax || k) this.snij(ax, k); }
  up() { this.pak = null; }
}

class Builder extends Cubes { // Ontdek: tik op een vlak om te bouwen
  init() { this.grid = [5, 5, 5]; super.init(); this.vox = [[1, 2, 0], [2, 2, 0], [2, 2, 1], [3, 2, 0], [2, 1, 0]]; this.add = true; this.zoom = 1.1; }
  // aanzichten: naam, blokje -> vakje, kijkrichting
  static zicht = [['boven', v => [v[0], 4 - v[1]], [0, Math.PI / 2]], ['voor', v => [v[0], 4 - v[2]], [0, 0]], ['opzij', v => [v[1], 4 - v[2]], [-Math.PI / 2, 0]]];
  static schuin = [.62, .52];
  draw(g, w, h) {
    if (this.doel) { // rustig naar het gekozen aanzicht draaien, de kortste kant op
      const [y, p] = this.doel, dy = Math.atan2(Math.sin(y - this.yaw), Math.cos(y - this.yaw)), dp = p - this.pitch;
      if (calm || Math.abs(dy) + Math.abs(dp) < .004) { [this.yaw, this.pitch] = this.doel; this.doel = null; } else { this.yaw += dy * .15; this.pitch += dp * .15; moving = true; }
    }
    const s = Math.min(18, (w - 70) / 15), H = h - s * 5 - 40; this.rood = !this.add && this.raak ? this.raak.vox : null; super.draw(g, w, H);
    // waar wijst de muis naar? daar komt of verdwijnt een blokje
    const was = this.raak; this.raak = this.h && this.h[1] < H ? [...this.faces].reverse().find(f => inPoly(f.q, ...this.h)) : null; if (!this.add && was?.vox !== this.raak?.vox) moving = true;
    if (this.add && this.raak && this.past(this.raak.add)) {
      const [x, y, z] = this.raak.add; NORM.forEach((n, f) => { if (this.see(n) <= .001) return; const q = this.quad(x, y, z, f); poly(g, q, soft(P.c, .16)); q.forEach((p, i) => { const e = q[(i + 1) % 4]; L(g, p[0], p[1], e[0], e[1], P.c, 3, [6, 6]); }); });
    }
    Builder.zicht.forEach(([naam, f, kijk], k) => {
      const b = s * 5, x = w / 2 + (k - 1) * (b + 24) - b / 2, y = h - b - 30, nu = Math.abs(this.pitch - kijk[1]) < .02 && Math.cos(this.yaw - kijk[0]) > .999; RR(g, x, y, b, b, 6, P.line, nu ? P.ink : null, 4);
      this.vox.forEach(v => { const [a, c] = f(v); RR(g, x + a * s + 1, y + c * s + 1, s - 2, s - 2, 3, PAL(k)); }); T(g, zeg(naam), x + b / 2, y + b + 16, 16, P.ink, 'center', 600);
      this.hit(x - 8, y - 6, b + 16, b + 34, () => { this.doel = nu ? Builder.schuin : kijk; }); // nog een keer tikken: weer schuin
    });
  }
  past(p) { return p.every(c => c >= 0 && c < 5) && !this.vox.some(v => key3(v) === key3(p)); }
  balk() { return [[true, 'Erbij'], [false, 'Weg']].map(([a, h]) => ({ h, op: this.add === a, doe: () => { this.add = a; } })); }
  som() { const n = this.vox.length; return `${kl('a', n)} <small>${zeg(n === 1 ? 'blokje' : 'blokjes')}</small>`; }
  hover(x, y) { this.h = x === undefined ? null : [x, y]; }
  down(x, y) { if (Viz.prototype.down.call(this, x, y)) return true; this.h = this.s = [x, y]; return super.down(x, y); }
  move(x, y) { super.move(x, y); if (this.on && this.far >= 8) this.h = this.doel = null; }
  up() {
    if (this.on && this.far < 8) {
      const f = [...this.faces].reverse().find(f => inPoly(f.q, ...this.s));
      if (f && !this.add && f.vox) this.vox = this.vox.filter(v => v !== f.vox); else if (f && this.add && this.past(f.add)) this.vox.push(f.add);
    } super.up();
  }
}

// ---------- vormen draaien en vergelijken ----------
const ROT = (() => { // de 24 draaiingen van een kubus
  const out = []; for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (let m = 0; m < 8; m++) {
    const s = [m & 1 ? -1 : 1, m & 2 ? -1 : 1, m & 4 ? -1 : 1], par = (p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2]); if ((par % 2 ? -1 : 1) * s[0] * s[1] * s[2] === 1) out.push(v => [0, 1, 2].map(i => v[p[i]] * s[i]));
  } return out;
})();
const norm3 = V => { const lo = [0, 1, 2].map(i => Math.min(...V.map(v => v[i]))); return V.map(v => v.map((c, i) => c - lo[i])).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); };
const canon = V => ROT.map(r => norm3(V.map(r)).map(key3).join('|')).sort()[0];
// alle standen waarin elk blokje te zien is; aaneengesloten?; één blokje ergens anders (lastig foute vorm)
const standen = V => { const m = new Map(ROT.map(r => { const q = norm3(V.map(r)); return [q.map(key3).join('|'), q]; })); return [...m.values()].filter(v => allSeen(v)); };
const heel = V => { const k = V.map(v => v.join()), z = new Set([0]); for (const i of z) V.forEach((v, j) => { if (!z.has(j) && sum(v.map((c, a) => Math.abs(c - V[i][a]))) === 1) z.add(j); }); return z.size === k.length; };
const verzet = V => until(() => { const o = shuf(V).slice(1), p = pick(o), a = R(0, p.length - 1), q = p.map((c, i) => i === a ? c + pick([-1, 1]) : c); return [...o, q]; }, o => new Set(o.map(String)).size === o.length && heel(o));
const mirror = V => norm3(V.map(v => [-v[0], v[1], v[2]]));
// zijn alle blokjes te zien vanuit de vaste kijkhoek?
function allSeen(V, yaw = .62, pitch = .52) {
  const has = new Set(V.map(key3)), d = [-Math.sin(yaw) * Math.cos(pitch), -Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)];
  return V.every(v => [1, 3, 4].some(f => { const n = NORM[f], p = v.map((c, i) => c + .5 + n[i] * .501); for (let t = 0; t < 9; t += .08) if (has.has(key3(p.map((c, i) => Math.floor(c + d[i] * t))))) return false; return true; }));
}
function cubePic(V, col) { return (g, w, h) => { const q = new Cubes({ vox: V.map(v => [...v, col || P.b]), still: true, done: true, vol: true }); q.draw(g, w, h); }; }
function gridPic(cells, n) { // bovenaanzicht als plaatje, op hetzelfde schaakbord
  return (g, w, h) => { const s = Math.min(w - 12, h - 12) / n, X = (w - n * s) / 2, Y = (h - n * s) / 2; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const vol = cells.some(c => c[0] === x && c[1] === y); g.fillStyle = vol ? P.a : tint(P.line, (x + y) % 2 ? 1 : .5); g.fillRect(X + x * s, Y + (n - 1 - y) * s, s, s); if (vol) { g.strokeStyle = P.bg; g.lineWidth = 1.5; g.strokeRect(X + x * s, Y + (n - 1 - y) * s, s, s); } } };
}
const midden = (V, n) => { const d = [0, 1].map(i => Math.floor((n - 1 - Math.max(...V.map(v => v[i]))) / 2)); return V.map(v => [v[0] + d[0], v[1] + d[1], ...v.slice(2)]); }; // zet een vorm midden op het raster
const canon2 = C2 => seq(8).map(m => { let V = C2.map(([x, y]) => { if (m & 1) x = -x; if (m & 2) y = -y; return m & 4 ? [y, x] : [x, y]; }); const a = Math.min(...V.map(v => v[0])), b = Math.min(...V.map(v => v[1])); return V.map(v => (v[0] - a) + ',' + (v[1] - b)).sort().join('|'); }).sort()[0];

// ---------- uitslag van een kubus ----------
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, p, b, q) => a.map((v, i) => v * p + b[i] * q);
function vouw(cells, th) { // cellen aan elkaar scharnieren, hoek th
  const has = new Map(cells.map((c, i) => [c.join(), i])), out = [], c = Math.cos(th), s = Math.sin(th);
  const go = (i, o, u, v) => {
    if (out[i]) return; const n = cross(u, v); out[i] = { o, u, v, n }; const [x, y] = cells[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = has.get([x + dx, y + dy].join()); if (j == null || out[j]) continue;
      if (dx) { const e = mix(u, dx * c, n, s), u2 = e.map(q => q * dx); go(j, dx > 0 ? mix(o, 1, u, 1) : mix(o, 1, e, 1), u2, v); }
      else { const e = mix(v, dy * c, n, s), v2 = e.map(q => q * dy); go(j, dy > 0 ? mix(o, 1, v, 1) : mix(o, 1, e, 1), u, v2); }
    }
  };
  const mx = sum(cells.map(q => q[0])) / 6, my = sum(cells.map(q => q[1])) / 6, st = seq(cells.length).sort((a, b) => Math.hypot(cells[a][0] - mx, cells[a][1] - my) - Math.hypot(cells[b][0] - mx, cells[b][1] - my))[0];
  go(st, [0, 0, 0], [1, 0, 0], [0, 1, 0]); return out;
}
// Uitslag van een achtvlak: cellen [i, j, k] in een driehoekjesrooster, k = 0 punt omhoog, 1 punt omlaag.
const DRIE = ([i, j, k]) => k ? [[i + 1, j], [i + 1, j + 1], [i, j + 1]] : [[i, j], [i + 1, j], [i, j + 1]]; // hoekpunten, linksom
const BUUR = ([i, j, k]) => k ? [[i, j, 0], [i + 1, j, 0], [i, j + 1, 0]] : [[i, j, 1], [i - 1, j, 1], [i, j - 1, 1]];
const norm1 = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
function vouwDrie(cells, th) { // elke driehoek scharniert om de rand die hij met zijn buur deelt
  const has = new Map(cells.map((c, i) => [c.join(), i])), out = [], plat = ([x, y]) => [x + y / 2, y * Math.sqrt(3) / 2, 0];
  const go = (i, pos) => {
    const hoek = DRIE(cells[i]), p = hoek.map(q => pos[q.join()]), n = norm1(cross(mix(p[1], 1, p[0], -1), mix(p[2], 1, p[0], -1))); out[i] = { p, n };
    for (const b of BUUR(cells[i])) { const j = has.get(b.join()); if (j == null || out[j]) continue; const nieuw = DRIE(b).map(q => q.join()), los = nieuw.find(q => !(q in pos)), r = hoek.find(q => !nieuw.includes(q.join())), [e, f] = hoek.filter(q => q !== r).map(q => pos[q.join()]), m = mix(e, .5, f, .5), d = mix(m, 1, pos[r.join()], -1); go(j, { [hoek.filter(q => q !== r)[0].join()]: e, [hoek.filter(q => q !== r)[1].join()]: f, [los]: mix(mix(m, 1, d, Math.cos(th)), 1, n, Math.sin(th) * Math.hypot(...d)) }); }
  };
  const mid = [0, 1].map(k => sum(cells.map(c => plat(DRIE(c)[0])[k])) / cells.length), st = seq(cells.length).sort((a, b) => Math.hypot(...mix(plat(DRIE(cells[a])[0]), 1, [...mid, 0], -1)) - Math.hypot(...mix(plat(DRIE(cells[b])[0]), 1, [...mid, 0], -1)))[0];
  go(st, Object.fromEntries(DRIE(cells[st]).map(q => [q.join(), plat(q)]))); return out;
}
// vlakken van een uitslag, f = 0 plat en 1 dicht: [{ p: hoekpunten, n: buitenkant }]
const driehoekig = cells => cells[0].length === 3;
const platen = (cells, f) => driehoekig(cells) ? vouwDrie(cells, f * Math.acos(1 / 3)) : vouw(cells, f * Math.PI / 2).map(({ o, u, v, n }) => ({ p: [o, mix(o, 1, u, 1), mix(mix(o, 1, u, 1), 1, v, 1), mix(o, 1, v, 1)], n }));
const isNet = cells => new Set(platen(cells, 1).map(f => f.n.map(v => Math.round(v * 10) + 0).join())).size === cells.length;
const zeshoek = cells => { const n = {}; cells.forEach(c => DRIE(c).forEach(q => { n[q.join()] = (n[q.join()] || 0) + 1; })); return Object.values(n).some(v => v === 6); }; // zes om één punt: dan kun je niet vouwen
function driehoekjes(n) { const c = [[0, 0, 0]]; while (c.length < n) { const q = pick(BUUR(pick(c))); if (!c.some(p => p.join() === q.join())) c.push(q); } return c; }
// Hoe ver kun je vouwen voordat twee vlakken door elkaar gaan? Past het nergens, dan komen er pas aan het eind twee op dezelfde plek: stop dan net ervoor.
function botsing(cells) {
  const dot = (a, b) => sum(a.map((v, i) => v * b[i])), krimp = V => { const m = [0, 1, 2].map(i => sum(V.map(v => v[i])) / V.length); return V.map(v => mix(v, .94, m, .06)); };
  const door = (A, B, n) => A.some((p, k) => { // gaat een rand van A dwars door B?
    const q = A[(k + 1) % A.length], a = dot(n, mix(p, 1, B[0], -1)), b = dot(n, mix(q, 1, B[0], -1)); if (a * b >= 0) return false; const x = mix(p, b / (b - a), q, -a / (b - a));
    const z = B.map((v, i) => dot(n, cross(mix(B[(i + 1) % B.length], 1, v, -1), mix(x, 1, v, -1)))); return z.every(v => v > 0) || z.every(v => v < 0);
  });
  for (let f = .02; f < .92; f += .01) { const F = platen(cells, f), K = F.map(q => krimp(q.p)); for (let i = 0; i < F.length; i++) for (let j = 0; j < F.length; j++) if (i !== j && door(K[i], K[j], F[j].n)) return { f: f - .02, paar: [i, j] }; }
  const n = platen(cells, 1).map(q => q.n.map(v => Math.round(v * 10) + 0).join()), j = n.findIndex((v, i) => n.indexOf(v) < i); return { f: .9, paar: [n.indexOf(n[j]), j] };
}
class Net extends Cubes {
  // cells good
  init() { this.yaw ??= .4; this.pitch ??= .95; this.vox = [[0, 0, 0]]; this.f = 0; const b = this.good ? { f: 1, paar: [] } : botsing(this.cells); this.stop = b.f; this.paar = b.paar; }
  rust() { return calm ? 0 : Math.abs(this.stop - this.f) * 2800; } // zo lang duurt het vouwen nog
  vouwt(doel) { // in een rustig, gelijk tempo, zodat je elk vlak kunt volgen
    const nu = performance.now(), dt = this.loopt ? Math.min(250, nu - this.nu) : 16; this.nu = nu; this.loopt = this.f !== doel; if (calm) this.f = doel; else if (this.f !== doel) { const d = dt / 2800; this.f += clamp(doel - this.f, -d, d); moving = true; } return this.f;
  }
  draw(g, w, h) {
    const f = this.vouwt(this.done ? this.stop : this.r > 0 ? Math.min(.5, this.stop * .7) : 0), F = platen(this.cells, f), plat = platen(this.cells, 0), punt = q => [0, 1, 2].map(i => sum(q.p.map(c => c[i])) / q.p.length), mid = V => [0, 1, 2].map(i => sum(V.map(q => punt(q)[i])) / V.length), m0 = mid(plat), drie = driehoekig(this.cells); this.setup(w, h, this.vox);
    const rad = Math.max(...plat.flatMap(q => q.p.map(c => Math.hypot(...mix(c, 1, m0, -1))))) + .1, dicht = drie ? .95 : 1.25; this.mid = mid(F); this.S = Math.min(w, h) * .47 / (rad + (dicht - rad) * f * .7);
    const teken = (V, kl) => V.map((q, i) => ({ q, i, d: this.P3(...punt(q))[2] })).sort((a, b) => a.d - b.d).forEach(({ q, i }) => poly(g, q.p.map(v => this.P3(...v)), shade(kl(i), Math.min(1.1, Math.abs(q.n[2]) * .3 + Math.abs(q.n[0]) * .12 + .72)), this.done && this.paar.includes(i) && f === this.stop ? P.ink : P.bg, this.done && this.paar.includes(i) && f === this.stop ? 5 : 3)); // de twee vlakken die botsen krijgen een donkere rand
    teken(F, PAL); this.spin(g, w, h);
    if (drie) { // voorbeeld van het achtvlak rechtop in de hoek, draait mee opzij
      const { yaw, pitch } = this, V = seq(8).map(k => { const q = [k & 1, k & 2, k & 4].map(b => b ? 1 : -1); return { p: q.map((d, i) => [0, 1, 2].map(j => i === j ? d * .72 : 0)), n: norm1(q) }; }); this.yaw -= .12; this.pitch = .35; this.setup(w, h, this.vox); this.mid = [0, 0, 0]; this.S = Math.min(w, h) * .14; this.c = [w - this.S * .75 - 20, this.S * .75 + 20];
      V.filter(q => this.see(q.n) > .001).forEach(q => poly(g, q.p.map(v => this.P3(...v)), shade(P.d, .9 + q.n[2] * .4 + q.n[0] * .2), P.bg, 2)); Object.assign(this, { yaw, pitch });
    }
  }
}

// ================= PUZZELS =================
class Wall extends Viz { // twee stenen samen = de steen erboven
  // base hide:[rij,kol] free
  rows() { const o = [this.base]; while (o[o.length - 1].length > 1) { const p = o[o.length - 1]; o.push(p.slice(1).map((v, i) => v + p[i])); } return o; }
  draw(g, w, h) {
    const rows = this.rows(), n = rows.length, bh = Math.min(72, (h - 20) / n), bw = Math.min(128, (w - 20) / n), y0 = h / 2 + bh * n / 2;
    rows.forEach((row, r) => row.forEach((v, i) => {
      const x = w / 2 + (i - (row.length - 1) / 2) * bw, y = y0 - (r + .5) * bh, hid = this.hide && this.hide[0] === r && this.hide[1] === i;
      const [R0, I0] = this.hide || [-9], tri = this.open(0) && this.hide && (R0 > 0 ? (r === R0 - 1 && (i === I0 || i === I0 + 1)) : this.help?.some(q => q[0] === r && q[1] === i));
      const c = hid ? (this.done ? P.ok : P.c) : tri ? P.b : r % 2 ? shade(P.a, 1.18) : P.a; RR(g, x - bw / 2 + 3, y - bh / 2 + 3, bw - 6, bh - 6, 9, c); T(g, hid && !this.done ? '?' : String(v), x, y, Math.min(30, bh * .5), on(c));
      if (this.free && !r) { this.hit(x - bw / 2, y - bh / 2, bw / 2, bh, () => { this.base[i] = Math.max(0, v - 1); }); this.hit(x, y - bh / 2, bw / 2, bh, () => { this.base[i] = Math.min(50, v + 1); }); T(g, '−', x - bw * .36, y, 22, '#fff'); T(g, '+', x + bw * .36, y, 22, '#fff'); }
    }));
  }
}
class Row extends Viz { // rijtje getallen met sprongen
  // nums labs
  draw(g, w, h) {
    const n = this.nums.length, cw = Math.min((w - 12) / n, 130), s = Math.min(cw - 8, 84), y = h * .6;
    this.nums.forEach((v, i) => { const x = w / 2 + (i - (n - 1) / 2) * cw, last = i === n - 1, c = last ? (this.done ? P.ok : P.c) : P.a; RR(g, x - s / 2, y - s / 2, s, s, s * .24, c); T(g, last && !this.done ? '?' : String(v), x, y, s * (String(v).length > 2 ? .34 : .44), on(c)); });
    this.labs.forEach((l, i) => { const t = this.A('l' + i, this.open(0) && (i < n - 2 || this.open(1)) ? 1 : 0); if (t < .02) return; const a = w / 2 + (i - (n - 1) / 2) * cw + 5, b = a + cw - 10, yy = y - s / 2 - 5; g.beginPath(); g.moveTo(a, yy); g.quadraticCurveTo((a + b) / 2, yy - 52, b, yy); g.strokeStyle = soft(P.b, t); g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); T(g, l, (a + b) / 2, yy - 44, Math.min(21, cw * .26), P.b); });
  }
}
class Magic extends Viz { // tovervierkant
  // sq hide line
  draw(g, w, h) {
    const s = Math.min((w - 90) / 3, (h - 70) / 3, 92), x0 = (w - s * 3) / 2, y0 = (h - s * 3) / 2 - 12;
    this.sq.forEach((v, i) => { const x = x0 + (i % 3 + .5) * s, y = y0 + (Math.floor(i / 3) + .5) * s, hid = i === this.hide, hot = this.open(1) && this.line.includes(i), c = hid ? (this.done ? P.ok : P.c) : hot ? P.b : P.a; RR(g, x - s / 2 + 3, y - s / 2 + 3, s - 6, s - 6, s * .16, c); T(g, hid && !this.done ? '?' : String(v), x, y, s * .4, on(c)); });
    if (this.open(0)) { const S = this.sq[0] + this.sq[1] + this.sq[2]; for (let i = 0; i < 3; i++) { T(g, String(S), x0 + s * 3 + 24, y0 + (i + .5) * s, 22, P.dim); T(g, String(S), x0 + (i + .5) * s, y0 + s * 3 + 22, 22, P.dim); } }
  }
}
class Machine extends Viz {
  // pairs:[[in,uit]] ops:['× 2','+ 1']
  draw(g, w, h) {
    const n = this.pairs.length, rh = Math.min(74, (h - 20) / n), y0 = h / 2 - rh * n / 2, mw = Math.min(200, w * .4), s = rh * .78;
    RR(g, w / 2 - mw / 2, y0 - 6, mw, rh * n + 12, 20, P.ink === '#ffffff' ? '#39415f' : INK);
    this.ops.forEach((o, i) => { if (this.open(i)) pill(g, o, w / 2, h / 2 + (i - (this.ops.length - 1) / 2) * 50, PAL(i + 1), 24); else T(g, '?', w / 2, h / 2 + (i - (this.ops.length - 1) / 2) * 50, 32, '#8b93b5'); });
    this.pairs.forEach(([a, b], i) => { const y = y0 + (i + .5) * rh, l = i === n - 1, xa = w / 2 - mw / 2 - s * .95, xb = w / 2 + mw / 2 + s * .95; L(g, xa + s / 2, y, w / 2 - mw / 2, y, P.dim, 4); L(g, w / 2 + mw / 2, y, xb - s / 2, y, P.dim, 4); RR(g, xa - s / 2, y - s / 2, s, s, 12, P.a); T(g, String(a), xa, y, s * .42, on(P.a)); const c = l ? (this.done ? P.ok : P.c) : P.b; RR(g, xb - s / 2, y - s / 2, s, s, 12, c); T(g, l && !this.done ? '?' : String(b), xb, y, s * (b > 99 ? .34 : .42), on(c)); });
  }
}
class Stairs extends Viz { // 1+2+3+...: twee trappen = rechthoek
  // n
  draw(g, w, h) {
    const n = this.n, s = Math.min((w - 84) / (n + 1), (h - 64) / n, 46), x0 = (w - (n + 1) * s) / 2, y0 = (h - n * s) / 2, t = this.A('t', this.open(0) ? 1 : 0);
    for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) { const own = c <= r; if (own) C(g, x0 + (c + .5) * s, y0 + (r + .5) * s, s * .38, P.a); else if (t > .01) C(g, x0 + (c + .5) * s + (1 - t) * 70, y0 + (r + .5) * s - (1 - t) * 40, s * .38, soft(P.b, t)); }
    if (this.open(1)) { pill(g, String(n), Math.max(18, x0 - 20), h / 2, P.c, 18); pill(g, String(n + 1), w / 2, Math.max(16, y0 - 16), P.c, 18); }
  }
}
class Hooks extends Viz { // 1+3+5+7: haken om een vierkant
  // n
  draw(g, w, h) {
    const n = this.n, s = Math.min((w - 96) / n, (h - 64) / n, 56), x0 = (w - n * s) / 2, y0 = (h - n * s) / 2 + 8, t = this.A('t', this.open(0) ? 0 : 1, 1);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = Math.max(r, c); C(g, x0 + (c + .5) * s, y0 + (r + .5) * s, s * .4, PAL(k)); if (r === n - 1 - 0 && c === k && r === c) T(g, '', 0, 0); if (r === c && t > .2) T(g, String(2 * k + 1), x0 + (c + .5) * s, y0 + (r + .5) * s, s * .38, on(PAL(k))); }
    if (this.open(0)) { pill(g, String(n), x0 - 22, h / 2, P.ink === '#ffffff' ? P.d : INK, 20); pill(g, String(n), w / 2, y0 - 20, P.ink === '#ffffff' ? P.d : INK, 20); }
  }
}
class Bars extends Viz { // samen en verschil
  // hi lo
  draw(g, w, h) {
    const { hi: a, lo: b } = this, x0 = 70, W = w - x0 - 30, H = Math.min(66, h * .2), u = W / a, y1 = h / 2 - H - 12, y2 = h / 2 + 12, t = this.A('t', this.open(0) ? 1 : 0);
    shapeAt(g, 'cir', 34, y1 + H / 2, 34, P.a); shapeAt(g, 'tri', 34, y2 + H / 2, 34, P.b); RR(g, x0, y1, W, H, 12, P.a); RR(g, x0, y2, b * u, H, 12, P.b);
    if (t > .01) { RR(g, x0 + b * u + 2, y1, (a - b) * u - 2, H, 12, soft(P.c, t)); L(g, x0 + b * u, y1 - 10, x0 + b * u, y2 + H + 10, P.dim, 3, [6, 6]); T(g, String(a - b), x0 + (a + b) / 2 * u, y1 + H / 2, 24, '#fff'); }
    if (this.done) { T(g, String(a), x0 + b * u / 2, y1 + H / 2, 24, '#fff'); T(g, String(b), x0 + b * u / 2, y2 + H / 2, 24, INK); } else if (this.open(1)) { T(g, '?', x0 + b * u / 2, y1 + H / 2, 24, '#fff'); T(g, '?', x0 + b * u / 2, y2 + H / 2, 24, INK); }
  }
}
