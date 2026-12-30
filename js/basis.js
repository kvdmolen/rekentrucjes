'use strict';
// Gedeelde hulpjes: toeval, tekst, kleuren en tekenen op canvas.

// ---------- toeval en getallen ----------
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sum = a => a.reduce((x, y) => x + y, 0);
const seq = n => Array.from({ length: n }, (_, i) => i);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const until = (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('geen geschikte vraag gevonden'); };

// ---------- tekst ----------
const BOX = '<b class="box"></b>';
const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const kl = (k, v) => `<b class="k${k}">${v}</b>`; // getal in de kleur a, b, c of d
const eur = c => TAAL === 'nl' ? '€ ' + geld(c) : geld(c) + ' €';
const geld = c => c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100);
const komma = (v, n) => String(v / n).replace('.', ','); // 1250 ml, n = 1000 -> 1,25
const two = n => String(n).padStart(2, '0');
const tijd = T => { T = ((T % 720) + 720) % 720; return (Math.floor(T / 60) || 12) + ':' + two(T % 60); };
const tijd24 = T => Math.floor(T / 60) % 24 + ':' + two(T % 60);
const tijdWoord = T => { // zo zeg je het, ook op de minuut
  T = ((T % 720) + 720) % 720; const h = Math.floor(T / 60) || 12; return KLOKTAAL[TAAL](h, h % 12 + 1, T % 60);
};
const dagdeel = T => TAAL !== 'nl' && T % 1440 >= 1080 && T % 1440 < 1200 ? 'middag' : ['nacht', 'ochtend', 'middag', 'avond'][Math.floor(T / 360) % 4]; // in Spanje duurt de middag tot 8 uur
// Een kloktijd staat altijd in een klokje, een tijdsduur (0:15) nooit: zo haal je ze niet door elkaar.
const dg = T => `<span class="digi">${tijd24(T)}</span>`;
const duur = d => Math.floor(d / 60) + ':' + two(d % 60);
const duurWoord = d => [d >= 60 && `${Math.floor(d / 60)} ${UUR[TAAL][d < 120 ? 0 : 1]}`, d % 60 && `${d % 60} min`].filter(Boolean).join(` ${UUR[TAAL][2]} `);
const EBOX = () => TAAL === 'nl' ? `€ ${BOX}` : `${BOX} €`;   // invulvakje voor een bedrag
const TBOX = '<b class="box tijd"></b>'; // invulvakje voor een tijdsduur
// goede antwoord + foute antwoorden -> 4 knoppen door elkaar
const keuze = (goed, fout, n = 4) => shuf([goed, ...[...new Set(fout)].filter(x => x !== goed).slice(0, n - 1)]).map(v => ({ v, h: String(v) }));

// ---------- kleuren ----------
let P = { bg: '#ffffff', ink: '#141a2e', dim: '#7b8094', line: '#e3e2ea', a: '#2f6bff', b: '#ff9d1c', c: '#8f35dc', d: '#17a9c9', ok: '#1fa85a', fout: '#e0261c' };
const INK = '#141a2e';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const on = c => { const [r, g, b] = rgb(c); return r * .3 + g * .59 + b * .11 > 150 ? INK : '#ffffff'; };
const shade = (c, f) => '#' + rgb(c).map(v => Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)).toString(16).padStart(2, '0')).join('');
const soft = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
// kleur van een gewicht, zoals bij temperatuur: licht is blauw, dan groen, geel, oranje, zwaar is rood; t = 0..1
const WARM = ['#2f6bff', '#22a9d6', '#63c274', '#ffd02e', '#ff9526', '#e5352b'];
const warm = t => { t = clamp(t, 0, 1) * (WARM.length - 1); const i = Math.min(Math.floor(t), WARM.length - 2), [p, q] = [rgb(WARM[i]), rgb(WARM[i + 1])]; return '#' + p.map((v, k) => Math.round(v + (q[k] - v) * (t - i)).toString(16).padStart(2, '0')).join(''); };
const PAL = i => [P.a, P.b, P.c, P.d][i % 4];

// ---------- tekenen ----------
const TAU = Math.PI * 2, UP = -Math.PI / 2;
const FONT = 'Lexend, "Trebuchet MS", system-ui, sans-serif';
function T(g, s, x, y, z = 20, c = P.ink, al = 'center', wt = 600) {
  g.font = `${wt} ${z}px ${FONT}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y + z * .05);
}
function RR(g, x, y, w, h, r, fill, stroke, lw = 3) {
  g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2)));
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function C(g, x, y, r, fill, stroke, lw = 3) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function L(g, x0, y0, x1, y1, c = P.ink, lw = 3, dash) {
  g.beginPath(); g.setLineDash(dash || []); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); g.setLineDash([]);
}
// taartstuk, a en b als deel van de cirkel (0..1), vanaf boven met de klok mee
function wedge(g, x, y, r, a, b, fill, r0 = 0) {
  if (b - a < .0005) return;
  g.beginPath();
  if (r0) { g.arc(x, y, r, UP + a * TAU, UP + b * TAU); g.arc(x, y, r0, UP + b * TAU, UP + a * TAU, true); }
  else { g.moveTo(x, y); g.arc(x, y, r, UP + a * TAU, UP + b * TAU); }
  g.closePath(); g.fillStyle = fill; g.fill();
}
// losse taartpunt met ronde hoeken; gat = witruimte tot de buur, rond = afronding.
// uit = zoveel groter rondom, met dezelfde middelpunten in de hoeken: zo valt een achtergrond netjes om de punten heen
function punt(g, x, y, r, a, b, gat, rond, c, uit = 0) {
  const h = (b - a) * Math.PI, e = gat / 2 + rond, R = r - rond, top = e / Math.sin(h), m = UP + (a + b) * Math.PI; if (top >= R) return; const q = Math.asin(e / R);
  g.beginPath(); g.moveTo(x + Math.cos(m) * top, y + Math.sin(m) * top); g.arc(x, y, R, m - h + q, m + h - q); g.closePath(); g.fillStyle = g.strokeStyle = c; g.lineWidth = 2 * (rond + uit); g.lineJoin = 'round'; g.fill(); g.stroke();
}
function pill(g, s, x, y, c = P.a, z = 20) {
  g.font = `600 ${z}px ${FONT}`; const w = Math.max(z * 1.7, g.measureText(s).width + z * .9);
  RR(g, x - w / 2, y - z * .8, w, z * 1.6, z * .8, c); T(g, s, x, y, z, on(c)); return w;
}
function frac(g, n, d, x, y, z = 26, c = P.ink) {
  g.font = `600 ${z}px ${FONT}`; const w = Math.max(g.measureText(n).width, g.measureText(d).width) + 6;
  T(g, n, x, y - z * .62, z, c); T(g, d, x, y + z * .66, z, c); L(g, x - w / 2, y, x + w / 2, y, c, Math.max(2, z * .1)); return w;
}
function poly(g, pts, fill, stroke, lw = 1.5) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
// kleur gemengd met wit, dekkend: vlakken die overlappen worden niet donkerder
const tint = (c, t) => `rgb(${rgb(c).map(v => Math.round(255 - (255 - v) * t))})`;
// de sleepgreep: overal dezelfde paarse knop met pijltjes
function greep(g, x, y, r = 19, hoek = 0) {
  C(g, x, y, r, P.c, P.bg, 4); const a = r * .58, b = r * .26; g.save(); g.translate(x, y); g.rotate(hoek); L(g, -a, 0, a, 0, '#fff', 3);
  [-1, 1].forEach(d => { L(g, d * (a - b), -b, d * a, 0, '#fff', 3); L(g, d * a, 0, d * (a - b), b, '#fff', 3); }); g.restore();
}
const inPoly = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};

// ---------- basis voor elke visualisatie ----------
// Een beeld kan twee vaste onderdelen vullen, het scherm geeft ze overal dezelfde stijl:
//   balk() -> [{ h: tekst, op: gekozen?, doe: functie }]  keuzeknoppen boven in het witte vlak
//   som()  -> html                                        de som eronder, met kl('a', 4) voor kleur
let moving = false, calm = false;
class Viz {
  constructor(o) { this.a = {}; this.r = 0; this.done = false; this.hits = []; Object.assign(this, o); this.init(); }
  init() { }
  // zachte beweging naar een doel; key onthoudt de stand
  A(k, to, from = 0) {
    let v = this.a[k] ?? from; const d = to - v;
    if (calm || Math.abs(d) < .002 * (1 + Math.abs(to))) v = to; else { v += d * .15; moving = true; }
    return this.a[k] = v;
  }
  open(i) { return this.r > i || this.done; }        // is hint i al zichtbaar?
  hit(x, y, w, h, fn) { this.hits.push({ x, y, w, h, fn }); }
  btn(g, s, x, y, w, fn, on_ = false) {
    RR(g, x - w / 2, y - 22, w, 44, 22, on_ ? P.ink : P.line); T(g, s, x, y, 20, on_ ? P.bg : P.ink); this.hit(x - w / 2, y - 22, w, 44, fn);
  }
  down(x, y) {
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(x, y); this.touched = true; return true; } }
  }
  move() { } up() { } tried() { } draw() { }
}
