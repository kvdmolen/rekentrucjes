'use strict';
// Rekent elke vraagsoort honderden keren na. Draaien met: node test/controle.js
// Alleen een deel: node test/controle.js kubus weeg (onderwerpen) of los (de losse controles); delen kunnen tegelijk lopen.
// In een andere taal: node test/controle.js es klok (of ca). Dan wordt ook gekeken of er nergens Nederlands is blijven staan.
const taal = ['es', 'ca'].find(t => process.argv.includes(t)) || 'nl', deel = process.argv.slice(2).filter(a => a !== taal), doe = d => !deel.length || deel.includes(d);
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['taal', 'basis', 'beelden', 'ruimte', 'maten', 'onderwerpen', 'toets'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const X = vm.runInThisContext(`(()=>{${src}\nreturn {TOPICS,Toets,zeg,WOORDEN,talenVoor,taalOp(t){TAAL=t},MAAT,Maat,Leggen,Komma,Cubes,Clock,Net,isNet,botsing,eur,tijd,tijd24,tijdWoord,sprongen,tienSprongen,duur,calmOn(){calm=true}}})()`); X.calmOn(); X.taalOp(taal);
// Nederlandse woorden die in de vertaling niet voorkomen: die mogen nergens op het scherm staan
const woorden = z => z.replace(/<svg.*?<\/svg>/g, '').replace(/<[^>]*>|&\w+;|\{\d\}/g, ' ').toLowerCase().match(/[\p{L}]{2,}/gu) || [], goedeTaal = new Set(Object.values(X.WOORDEN).flatMap(v => woorden(v[taal === 'ca' ? 1 : 0]))), nederlands = new Set(Object.keys(X.WOORDEN).flatMap(woorden).filter(w => !goedeTaal.has(w)));
const taalFout = z => taal === 'nl' ? [] : woorden(X.zeg(String(z ?? ''))).filter(w => w !== 'min' && (nederlands.has(w) || !goedeTaal.has(w)) && !['cuarto', 'media', 'menos', 'las', 'les', 'quart', 'quarts', 'dos', 'tres', 'un', 'punt', 'punto', 'en', 'hora', 'horas', 'hores', 'mm', 'cm', 'km', 'ml', 'kg'].includes(w)); let bekeken = 0;
const taalMis = (w, ...z) => { for (const x of z) { bekeken++; const f = taalFout(x); if (f.length) mis(w, `geen ${taal}: ${f} in "${x}"`); } };

const g = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'fillText' ? (z, x, y) => { taalMis('beeld', z); for (const v of [x, y]) if (!Number.isFinite(v)) throw new Error('NaN naar canvas: tekst'); } : k === 'measureText' ? s => ({ width: String(s).length * 10 }) : (...a) => { for (const v of a) if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('NaN naar canvas: ' + String(k)); }, set: (t, k, v) => { if (typeof v === 'string' && /undefined|NaN/.test(v)) throw new Error('kleur ' + v); t[k] = v; return true; } });
const plat = (s, box) => s.replace(/<b class="box[^"]*"><\/b>/g, box).replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g, ' FR($1/$2) ').replace(/&nbsp;/g, ' ');
const reken = s => { // '3 × 4 + 1' -> 13, of null als het geen kale som is
  s = s.replace(/(\d+):(\d\d)\b/g, (_, u, m) => String(u * 60 + +m)).replace(/€/g, '').replace(/(\d) +FR\((.*?)\)/g, '($1+$2)').replace(/FR/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/\b(van|de)\b/g, '*').replace(/%/g, '/100').trim();
  return /^[\d.+\-*/() ]+$/.test(s) && /\d/.test(s) ? Function('return ' + s)() : null;
};
let n = 0, nagerekend = 0, hintsOk = 0; const soorten = new Set(), kaal = new Set();
const mis = (w, m, q) => { console.error('FOUT', w, m, q && { p: q.p, a: q.a, t: q.t }); process.exitCode = 1; };
for (const t of X.TOPICS) {
  if (!doe(t.id)) continue; for (const l of [t.ontdek, t.q]) for (const [naam, uitleg] of l) taalMis(t.id, t.naam, naam, uitleg);
  t.q.forEach(([naam, uitleg, maak]) => {
    const antw = [1, 2, 3].map(() => new Set());
    for (const L of [1, 2, 3]) for (let i = 0; i < 300; i++) {
      const w = `${t.id}/${naam}/n${L}`; let q; try { q = maak(L); } catch (e) { mis(w, e.stack); break; } n++; soorten.add(t.id + naam); antw[L - 1].add(q.p + '|' + q.a + '|' + (q.viz.goal ?? '') + (q.viz.cells || q.viz.vox || q.viz.nums || ''));
      taalMis(w, q.u || uitleg, q.p, ...q.t, ...(q.o || []).map(o => o.h));
      if (!(q.u || uitleg) || /undefined|NaN/.test(q.u ?? '')) mis(w, 'geen uitleg', q);
      if (/undefined|NaN/.test(q.p + q.t.join('') + (q.a ?? ''))) mis(w, 'undefined in tekst', q);
      if (typeof q.a === 'number' && !q.o) {
        if (!Number.isInteger(q.a) || q.a < 0) mis(w, 'antwoord niet heel of negatief', q);
        const s = plat(q.p, String(q.a / (q.geld ? 100 : q.komma || 1)));
        if (!/small|svg|…/.test(s) && s.split('=').length === 2) { const [l, r] = s.split('=').map(reken); if (l != null && r != null) { nagerekend++; kaal.add(t.id + naam); if (Math.abs(l - r) > 1e-6) mis(w, `${l} != ${r}`, q); } }
      }
      // hints: elke volledige som moet kloppen, en '= ?' moet het antwoord zijn
      for (const h of q.t) for (const d of plat(h, '').split(/ {3}/)) { const p = d.split('='); if (p.length !== 2) continue; const l = reken(p[0]), r = /^\s*\?\s*$/.test(p[1]) ? (typeof q.a === 'number' && !q.o ? (q.a / (q.geld ? 100 : q.komma || 1)) : null) : reken(p[1]); if (l != null && r != null) { hintsOk++; if (Math.abs(l - r) > 1e-6) mis(w, 'hint klopt niet: ' + h, q); } }
      if (q.o) { if (q.o.filter(o => o.v === q.a).length !== 1) mis(w, 'niet precies één goede keuze', q); if (q.o.length < 2 || new Set(q.o.map(o => o.h ?? o.v)).size !== q.o.length) mis(w, 'dubbele keuzes', q); if (i < 5) q.o.forEach(o => o.pic?.(g, 120, 90)); }
      if (q.viz.opties) { // gewichten kiezen: precies één goed, en alleen dat maakt gelijk
        const O = q.viz.opties; if (O.filter(v => v === q.a).length !== 1 || new Set(O).size !== O.length) mis(w, 'opties ' + O, q);
        if (!q.viz.teken) for (const v of O) { q.viz.guess = v; const gelijk = q.viz.sets.every(z => { const tel = k => k.reduce((s, i) => s + q.viz.val(i), 0); return tel(z.l) === tel(z.r); }); if (gelijk !== (v === q.a)) mis(w, 'weegt niet goed bij ' + v, q); } q.viz.guess = null;
        if (i < 5) for (const tik of [true, false]) { let kreeg; const Z = maak(L).viz; Z.kies = v => { kreeg = v; }; Z.hits = []; Z.draw(g, 900, 560); const h = Z.hits[0], b = Z.bakken.find(b => b.items.some(i => i.x)); Z.down(h.x + 9, h.y + 9); if (!tik) Z.move(b ? (b.x0 + b.x1) / 2 : 450, b ? (b.y0 + b.y1) / 2 : 200); Z.up(); if (kreeg !== Z.opties[0]) mis(w, (tik ? 'tikken' : 'slepen') + ' kiest niet', q); }
      }
      if (q.a === undefined) { if (q.viz.ok()) mis(w, 'al goed bij de start', q); q.viz.solve(); if (!q.viz.ok()) mis(w, 'oplossing wordt niet goed gerekend', q); }
      if (i < 12) try { for (const [W, H] of [[343, 260], [900, 560]]) for (let r = 0; r <= q.t.length; r++) { q.viz.r = r; q.viz.done = r === q.t.length; q.viz.hits = []; q.viz.draw(g, W, H); } } catch (e) { mis(w, 'tekenen: ' + e.stack, q); break; }
    }
    for (const [a, b] of [[0, 1], [1, 2]]) { const deel = [...antw[b]].filter(k => antw[a].has(k)).length / antw[b].size; if (deel > .6) console.log(`let op: ${t.id}/${naam} niveau ${a + 1} en ${b + 1} overlappen ${Math.round(deel * 100)}%`); }
  });
  for (const [naam, uitleg, maak] of t.ontdek) { const v = maak(); if (!uitleg) mis(naam, 'geen uitleg'); const praat = () => { const s = v.som?.() ?? ''; taalMis(t.id + '/' + naam, s, ...(v.balk?.() || []).map(o => o.h)); if (/undefined|NaN/.test(s)) mis(t.id + '/' + naam, 'som: ' + s); if (v.tot && 'v' in v) { if (!(Number.isInteger(v.v) && v.v >= 0 && v.v <= v.tot)) mis(naam, 'paar', v.v, v.tot); if (v.D && (v.D[0] * v.D[1] * v.D[2] !== v.tot || v.k * v.laag(v.ax) !== v.v)) mis(naam, 'blok klopt niet', v.v, v.tot); } return v.balk?.() || []; };
  for (let b = 0; b <= praat().length; b++) { praat()[b]?.doe(); for (let k = 0; k < 40; k++) { v.hits = []; v.draw(g, 900, 500); v.down(Math.random() * 900, Math.random() * 500); v.move(Math.random() * 900, Math.random() * 500); v.up(); praat(); } }
  for (const [W, H] of [[343, 500], [1000, 600]]) { v.hits = []; v.draw(g, W, H); v.down(W / 2, H / 2); v.move(W / 2 + 40, H / 2 + 10); v.hits = []; v.draw(g, W, H); v.up(); v.hits = []; v.draw(g, W, H); } }
}
// de twee manieren van springen, ook onder nul
if (doe('plus')) {
  for (let a = -60; a <= 100; a++) for (let b = -60; b <= 100; b++) for (const f of [X.sprongen, X.tienSprongen]) {
    const J = f(a, b); let p = a; for (const j of J) { if (j.a !== p || j.b === j.a || j.l !== (j.b > j.a ? '+' : '−') + Math.abs(j.b - j.a)) mis('spring', `${a} ${b}`, j); p = j.b; } if (p !== b) mis('spring', `komt niet uit: ${a} ${b}`);
    if (f === X.tienSprongen && J.length) { const l = J[J.length - 1]; if (J.length > 2 || (J.length === 2 && (J[0].b - J[0].a) % 10) || (Math.abs(l.b - l.a) > 5 && Math.abs(l.b - l.a) % 10)) mis('tientallen', `${a} ${b}`); }
  }
  const zeg = (a, b) => X.tienSprongen(a, b).map(j => j.l).join(' '); if (zeg(34, 56) !== '+20 +2' || zeg(34, 83) !== '+50 −1' || zeg(20, -31) !== '−50 −1') mis('tientallen', zeg(34, 56) + ' | ' + zeg(34, 83) + ' | ' + zeg(20, -31));
}
// klok: los van de app narekenen vanaf de tekst op het scherm
if (doe('klok')) {
  const Q = X.TOPICS.find(t => t.id === 'klok').q, min = s => { const [u, m] = s.split(':').map(Number); return u * 60 + m; }, tijden = s => [...s.matchAll(/\d+:\d\d/g)].map(m => min(m[0])), laat = {}, los = {}, uren = {};
  for (const [naam, , maak] of Q) for (const L of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const w = `klok/${naam}/n${L}`, q = maak(L), t = tijden(q.p), k = w; [laat, los, uren].forEach(o => { o[k] ??= 0; });
    if (naam === 'Hoe lang' || naam === 'Tot het uur') { if (t.length !== 2 || t[1] - t[0] !== q.a || t[1] >= 1440 || q.viz.t.join() !== t.join()) mis(w, 'verschil', q); if (naam === 'Tot het uur' && (t[1] % 60 || q.a >= 60)) mis(w, 'niet het hele uur', q); if (t[1] >= 780) laat[k]++; if (t[0] % 5) los[k]++; if (q.a > 60) uren[k]++; }
    if (naam === 'Later' || naam === 'Eerder') { const x = naam === 'Later' ? t[0] + t[1] : t[0] - t[1]; if (min(q.a) !== x || x < 0 || x >= 1440) mis(w, 'uitkomst', q); if (Math.max(t[0], x) >= 780) laat[k]++; if (x % 5) los[k]++; if (t[1] > 60) uren[k]++; }
    if (naam === 'Hoe laat' && q.a.includes(':')) { if (min(q.a) !== q.viz.T || q.viz.dig !== '?') mis(w, 'tijd', q); if (q.viz.T >= 780) laat[k]++; if (q.viz.T % 5) los[k]++; }
    if (naam === 'Zet de klok') { if (q.viz.dig !== 'na') mis(w, 'verklapt de tijd', q); if (t.length && t[0] % 720 !== q.viz.goal) mis(w, 'doel', q); if (t[0] >= 780) laat[k]++; if (t[0] % 5) los[k]++; }
    if (naam === 'Na de middag' && Math.abs(min(q.a) - t[0]) !== 720) mis(w, 'geen 12 uur', q);
    if (q.viz.st) { let p = q.viz.van; for (const s of q.viz.st) { if (s.van !== p || Math.abs(s.naar - s.van) !== s.n || (s.n > 60 && s.n % 60)) mis(w, 'stap', q); if (s.n < 60 && Math.floor(Math.min(s.van, s.naar) / 60) !== Math.floor((Math.max(s.van, s.naar) - 1) / 60)) mis(w, 'stap gaat over het hele uur', q); p = s.naar; } if (Math.abs(p - q.viz.van) !== q.viz.d) mis(w, 'stappen samen', q); }
  }
  console.log('na 13:00 / per minuut / langer dan een uur, van de 400:', Object.keys(laat).filter(k => laat[k] + los[k] + uren[k]).map(k => `${k.slice(5)} ${laat[k]}/${los[k]}/${uren[k]}`).join(', '));
  const V = X.TOPICS.find(t => t.id === 'klok').ontdek[1][2](); // twee klokken: wild slepen, daarna moet alles nog kloppen
  for (const [w, h] of [[343, 420], [790, 520]]) for (let i = 0; i < 1500; i++) { if (i % 10 === 0) V.draw(g, w, h); V.down(Math.random() * w, Math.random() * h); for (let k = 0; k < 6; k++) V.move(Math.random() * w, Math.random() * h); V.up(); const [a, b] = V.t, z = V.som().replace(/<[^>]+>/g, ''), delen = tijden(z); if (![a, b].every(Number.isInteger) || a < 0 || b > 1439 || a > b || delen[delen.length - 1] !== b - a || (delen.length > 1 && delen.slice(0, -1).reduce((p, q) => p + q) !== b - a)) { mis('klok/ontdek', `${a} ${b} ${z}`); break; } }
  const W = Array.from({ length: 720 }, (_, T) => X.tijdWoord(T)); if (new Set(W).size !== 720) mis('tijdWoord', 'dubbel'); for (const [T, z] of taal === 'es' ? [[195, 'las 3 y cuarto'], [210, 'las 3 y media'], [215, 'las 4 menos 25'], [225, 'las 4 menos cuarto'], [200, 'las 3 y 20'], [60, 'la 1 en punto'], [765, 'la 1 menos cuarto'], [0, 'las 12 en punto']] : taal === 'ca' ? [[195, 'un quart de 4'], [210, 'dos quarts de 4'], [225, 'tres quarts de 4'], [185, 'les 3 i 5'], [200, 'un quart i 5 de 4'], [60, 'la 1 en punt'], [735, "un quart d'1"], [630, "dos quarts d'11"], [710, 'tres quarts i 5 de 12']] : [[195, 'kwart over 3'], [210, 'half 4'], [215, '5 over half 4'], [225, 'kwart voor 4'], [200, '10 voor half 4'], [183, '3 over 3'], [238, '2 voor 4'], [759, '9 over half 1'], [0, '12 uur']]) if (X.tijdWoord(T) !== z) mis('tijdWoord', T + ' ' + X.tijdWoord(T));
}
// maten: los van de app narekenen, alles eerst omgezet naar de kleinste maat
if (doe('maten')) {
  const IN = { ml: 1, L: 1000, liter: 1000, g: 1, kg: 1000, mm: 1, cm: 10, m: 1000, km: 1e6 }, kaalTekst = s => s.replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g, (_, a, b) => `F${a}/${b}`).replace(/<\/?(small|em)>/g, '').replace(/&nbsp;/g, ' ');
  const waarde = s => { let fout = false; s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/').replace(/(?:(\d+(?:,\d+)?) ?)?(?:F(\d+)\/(\d+))? *(ml|kg|km|cm|mm|liter|L|g|m)\b/g, (t, h, a, b, u) => { if (!h && !a) { fout = true; return t; } return `(${(h ? parseFloat(h.replace(',', '.')) : 0) + (a ? a / b : 0)}*${IN[u]})`; }).trim(); return !fout && /^[\d.+\-*/() e]+$/.test(s) ? Function('return ' + s)() : null; };
  let geteld = 0, hints = 0; const per = {};
  for (const id of ['inhoud', 'lengte', 'gewicht']) for (const [naam, , maak] of X.TOPICS.find(t => t.id === id).q) for (const L of [1, 2, 3]) for (let i = 0; i < 400; i++) {
    const w = `${id}/${naam}/n${L}`, q = maak(L), V = q.viz; per[w] ??= new Set(); per[w].add(q.u + q.p + q.a);
    const s = kaalTekst(q.p.replace(/<b class="box"><\/b>/, String(q.a / (q.komma || 1)).replace('.', ',')));
    if (s.includes('=') && !/box sg/.test(s)) { const [l, r] = s.split('=').map(waarde); if (l == null || r == null || Math.abs(l - r) > 1e-6 * Math.abs(l)) mis(w, `som ${s}: ${l} en ${r}`, q); geteld++; }
    if (/box sg/.test(q.p)) { const [l, r] = kaalTekst(q.p).split(/<b class="box sg"><\/b>/).map(z => waarde(z.trim())), t = l > r ? '>' : l < r ? '<' : '='; if (l == null || r == null || t !== q.a) mis(w, `vergelijken ${l} ${r}`, q); geteld++; }
    for (const h of q.t) if (h.split('=').length === 2 && !h.includes('?') && !h.includes('…')) { const [l, r] = kaalTekst(h).replace(/1 (streepje|rayita|ratlleta)/, '').split('=').map(waarde); if (l != null && r != null) { hints++; if (Math.abs(l - r) > 1e-6 * Math.abs(l)) mis(w, 'hint ' + h, q); } }
    if (V.goal != null) { const d = waarde(kaalTekst(q.p)), k = IN[V.M.k]; if (d == null || Math.abs(d - V.goal * k) > 1e-6 * d) mis(w, `doel ${V.goal} is niet ${d}`, q); if (V instanceof X.Leggen ? V.goal > V.max : V.goal % V.stap || V.goal > V.max || V.goal <= 0) mis(w, 'doel niet te halen', q); geteld++; }
    if (V.seg) for (const z of V.seg) if (z.b <= z.a || z.b > V.max + 1e-9 || z.a < 0) mis(w, 'stuk past niet', q);
    if (naam === 'Aflezen') { if (V.seg[0].b !== q.a || q.a % V.streep) mis(w, 'staat niet op een streepje', q); }
    if (naam === 'Meten') { const z = V.seg, lang = Math.max(...z.map(k => k.b)) - Math.min(...z.map(k => k.a)); if (lang !== q.a * (L < 2 ? 10 : 1)) mis(w, 'lengte', q); }
  }
  // wild slepen: de som moet blijven kloppen
  for (const id of ['inhoud', 'lengte', 'gewicht']) for (const [naam, , maak] of X.TOPICS.find(t => t.id === id).ontdek) for (const [W, H] of [[343, 420], [790, 520]]) { const v = maak(), K = v.balk?.().length || 1;
    for (let b = 0; b < K; b++) { if (K > 1) v.balk()[b].doe(); for (let i = 0; i < 500; i++) { v.hits = []; v.draw(g, W, H); v.down(Math.random() * W, Math.random() * H); for (let k = 0; k < 4; k++) v.move(Math.random() * W, Math.random() * H); v.up(); if (naam === 'Van mm tot km') continue; const d = kaalTekst(v.som().replace(/<\/?(b|span)[^>]*>/g, '')).split('='); let laatste; const u = d.map(z => z.trim()).map(z => /[a-z]/i.test(z) ? waarde(z) : (waarde(z) ?? NaN) * IN[v.M.k]); if (u.some(z => z == null || Math.abs(z - u[0]) > 1e-6 * (1 + u[0]))) { mis(`${id}/${naam}`, v.som() + ' ' + u); break; } } } }
  // elke waarde is te slepen, ook op een telefoon: pak de knop en schuif per beeldpunt
  for (const [W, H] of [[343, 300], [500, 560]]) for (const [m, n, stap] of [['l', 1, 50], ['l', 2, 50], ['l', 3, 100], ['kg', 1, 50], ['kg', 2, 50], ['kg', 3, 100], ['cm', 10, 1], ['m', 3, 5], ['km', 3, 100]]) {
    const M = X.MAAT[m], v = new X.Maat({ M, n, stap, drag: true, v: 0 }), gezien = new Set(); v.draw(g, W, H); v.down(...v.knop); let [x, y] = v.knop; const G = v.geo;
    if (M.vorm === 'lat') for (let i = -5; i < W; i++) { v.move(x + i, y); gezien.add(v.v); } else if (M.vorm === 'schaal') { for (let i = 0; i < 720 * n; i++) { const a = (i / 720 - .25) * 2 * Math.PI; v.move(G.m[0][0] + Math.cos(a) * 60, G.m[0][1] + Math.sin(a) * 60); gezien.add(v.v); } v.move(G.m[0][0] - 1, G.m[0][1] - 60); v.move(G.m[0][0], G.m[0][1] - 60); gezien.add(v.v); } else for (let i = 0; i < n; i++) for (let k = 5; k > -H; k--) { v.move(G.X(i) + G.bw / 2, y + k); gezien.add(v.v); }
    const mist = []; for (let q = 0; q <= v.max; q += stap) if (!gezien.has(q)) mist.push(q); if (mist.length) mis('slepen', `${m} x${n} op ${W}: ${mist.slice(0, 8)}`);
  }
  const mager = Object.entries(per).filter(([, s]) => s.size < 4).map(([k, s]) => `${k} ${s.size}`); console.log(`maten: ${geteld} vragen en ${hints} hints met eenheden nagerekend${mager.length ? '; weinig verschillende: ' + mager.join(', ') : ''}`);
}
// toetsen: bestaat alles in de json, klopt de volgorde, de punten en het bewaren
if (doe('toets')) {
  const defs = JSON.parse(fs.readFileSync(path.join(__dirname, '../toetsen.json'), 'utf8')), T = X.Toets; if (new Set(defs.map(d => d.id)).size !== defs.length) mis('toets', 'dubbele id');
  for (const d of defs) {
    for (const o of d.onderdelen) { const t = X.TOPICS.find(t => t.id === o.onderwerp); if (!t) { mis('toets', `${d.id}: onderwerp ${o.onderwerp} bestaat niet`); continue; } if (!(Number.isInteger(o.aantal) && o.aantal > 0)) mis('toets', `${d.id}: aantal ${o.aantal}`); if (o.soorten !== 'alle') for (const n of o.soorten) if (!t.q.some(q => q[0] === n)) mis('toets', `${d.id}: ${o.onderwerp} heeft geen soort "${n}"`); }
    const p = T.plan(d), moet = d.onderdelen.reduce((n, o) => n + (o.soorten === 'alle' ? X.TOPICS.find(t => t.id === o.onderwerp).q.length : o.soorten.length) * o.aantal, 0); if (p.length !== moet) mis('toets', `${p.length} vragen, verwacht ${moet}`);
    console.log(`toets "${d.naam}": ${p.length} vragen, ${d.onderdelen.map(o => `${o.onderwerp} ${p.filter(q => q[0].id === o.onderwerp).length}`).join(', ')}`);
  }
  const g = T.plan(defs.find(d => d.id === 'grote-toets')).map(q => q[0].id).filter((v, i, a) => v !== a[i - 1]).join(); if (g !== 'plus,weeg,keer,deel,klok,geld,kubus,puzzel') mis('toets', 'volgorde ' + g);
  if (T.plan({ onderdelen: [{ onderwerp: 'klok', soorten: ['Later', 'Hoe laat'], aantal: 2 }] }).map(q => q[0].q[q[1]][0]).join() !== 'Later,Later,Hoe laat,Hoe laat') mis('toets', 'eigen volgorde van soorten');
  for (const [m, h, o, moet] of [[0, 0, 0, 2], [0, 1, 0, 1], [0, 3, 0, 1], [1, 0, 0, 1], [1, 1, 3, 1], [2, 0, 0, 0], [1, 0, 2, 0], [0, 1, 2, 1], [0, 0, 2, 2]]) if (T.punten({ o: o ? Array(o) : undefined }, m, h) !== moet) mis('toets', `punten ${m} ${h} ${o}`);
  const kast = {}; globalThis.localStorage = undefined;
  for (const soort of ['zonder', 'met']) { // eerst zonder opslag (alleen geheugen), dan met
    if (soort === 'met') { T.geheugen = null; globalThis.localStorage = { getItem: k => kast[k] ?? null, setItem: (k, v) => { kast[k] = v; } }; }
    if (T.naam('  ') !== null || T.naam(' Sam  de  Vries ') !== 'Sam de Vries' || T.naam('SAM DE VRIES') !== 'Sam de Vries' || T.naam('Bo') !== 'Bo' || T.lees().namen.join() !== 'Bo,Sam de Vries') mis('toets', 'namen ' + soort);
    const b = T.nieuw('Bo', defs[0], 2); if (T.open('Bo', defs[0], 2)) mis('toets', 'open'); b.antw.push(['plus', 'Plus 9', 2], ['plus', 'Plus 9', 1], ['weeg', 'Vormen', 0]); T.bewaar(b); b.antw.push(['weeg', 'Vormen', 2]); T.bewaar(b);
    if (soort === 'met') T.geheugen = null; const o = T.open('Bo', defs[0], 2), r = T.tel(o); if (T.lees().beurten.length !== 1 || o.antw.length !== 4 || r.punten !== 5 || r.top !== 8 || r.goed !== 2 || r.hulp !== 1 || r.niet !== 1 || r.per.map(p => p.id + p.punten).join() !== 'plus3,weeg2') mis('toets', 'tellen ' + soort);
    if (T.open('Bo', defs[0], 1) || T.open('Sam de Vries', defs[0], 2)) mis('toets', 'open bij ander niveau of andere naam'); const s2 = T.nieuw('Sam de Vries', defs[0], 2); T.bewaar(s2); if (T.open('Bo', defs[0], 2).id !== b.id || T.open('Sam de Vries', defs[0], 2).id !== s2.id) mis('toets', 'twee deelnemers door elkaar'); T.wis(s2.id); T.naam('Sam de Vries'); b.eind = 1; T.bewaar(b); if (T.open('Bo', defs[0], 2)) mis('toets', 'af is niet open'); T.wis(b.id); if (T.lees().beurten.length || T.lees().namen.join() !== 'Sam de Vries,Bo') mis('toets', 'wissen');
    T.bewaar(b); T.bewaar(T.nieuw('Bo', defs[0], 1)); T.bewaar(T.nieuw('Sam de Vries', defs[0], 1)); T.wisNaam('Bo'); if (T.lees().namen.join() !== 'Sam de Vries' || T.lees().beurten.map(b => b.naam).join() !== 'Sam de Vries') mis('toets', 'naam verwijderen'); T.wisNaam('Sam de Vries'); if (T.lees().namen.length || T.lees().beurten.length) mis('toets', 'laatste naam');
  }
  // dezelfde vraag krijgt in elke taal dezelfde vingerafdruk, anders komt hij na het wisselen van taal toch terug
  const echt = Math.random; for (const t of X.TOPICS) t.q.forEach(([naam, , maak], k) => { for (const L of [1, 2, 3]) for (let z = 1; z < 9; z++) { const f = ['nl', 'es', 'ca'].map(l => { let s = z * 7919 + k * 101 + L; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; X.taalOp(l); return T.afdruk(maak(L), t.id + k); }); if (new Set(f).size > 1) mis('toets', `vingerafdruk hangt af van de taal: ${t.id}/${naam}`); } }); Math.random = echt; X.taalOp(taal);
  // een hele toets: geen enkele vraag twee keer, ook niet na sluiten, en per soort zijn er genoeg verschillende
  let gemaakt = 0; for (const d of defs) for (const L of [1, 2, 3]) for (let i = 0; i < 40; i++) { let b = T.nieuw('x', d, L); const zelf = new Set(), dubbel = []; T.plan(d).forEach(([t, k], j) => { if (j % 50 === 49) b = JSON.parse(JSON.stringify(b)); const q = T.vers(b, t.id + k, () => t.q[k][2](L)); gemaakt++;
    const s = [k, t.id, (q.u || t.q[k][1]) + q.p, q.a, q.viz.T ?? '', JSON.stringify(q.viz.cells || q.viz.vox || q.viz.sq || q.viz.base || q.viz.pairs || q.viz.nums || 0)].join('|'); if (zelf.has(s)) dubbel.push(t.id + '/' + t.q[k][0]); zelf.add(s); }); if (new Set(b.geweest).size !== b.geweest.length || dubbel.length) mis('toets', `niveau ${L}: herhaalde vraag ${dubbel} ${b.geweest.filter((v, i, a) => a.indexOf(v) !== i).map(v => { const p = T.plan(d)[b.geweest.lastIndexOf(v)]; return p[0].id + '/' + p[0].q[p[1]][0]; })}`); }
  console.log(`${gemaakt} toetsvragen gemaakt zonder herhaling binnen een toets`);
  kast[T.SLEUTEL] = '{kapot'; T.geheugen = null; if (T.lees().namen.length) mis('toets', 'kapotte opslag');
}
// talen: elke tekst uit de code en de pagina staat in de tabel, en het adres kiest de goede taal
if (doe('taal')) {
  const lees = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), sleutels = new Set(), W = X.WOORDEN;
  for (const f of ['basis', 'beelden', 'ruimte', 'maten', 'onderwerpen', 'app']) { const c = lees(`js/${f}.js`); for (const m of c.matchAll(/\bzeg\('([^']+)'\)/g)) sleutels.add(m[1].replace('\\u00ad', '\u00ad')); for (const m of c.matchAll(/\bzeg\([^'`()]+\? '([^']+)' : (?:\w+ \? '([^']+)' : )?'([^']+)'\)/g)) m.slice(1).filter(Boolean).forEach(k => sleutels.add(k));
    for (const m of c.matchAll(/\bzeg`/g)) { let i = m.index + 4, z = '', n = 0; while (c[i] !== '`') { if (c[i] === '$' && c[i + 1] === '{') { let d = 1; i += 2; while (d) { if (c[i] === '{') d++; if (c[i] === '}') d--; i++; } z += `{${n++}}`; } else z += c[i++]; } if (!z.includes('...')) sleutels.add(z); } }
  const h = lees('index.html'); for (const m of h.matchAll(/data-z>([^<]+)</g)) sleutels.add(m[1]); for (const m of h.matchAll(/aria-label="([^"]+)"/g)) sleutels.add(m[1]); for (const d of JSON.parse(lees('toetsen.json'))) sleutels.add(d.naam); ['Ontdek', 'Vragen', 'Makkelijk', 'Normaal', 'Moeilijk', 'Volgende', 'Check', 'Mix', 'Toets', 'Nog bezig', 'Klaar', 'Ja, verwijderen'].forEach(k => sleutels.add(k));
  for (const t of X.TOPICS) { sleutels.add(t.naam); for (const [n, u] of [...t.ontdek, ...t.q]) { sleutels.add(n); if (u) sleutels.add(u); } }
  for (const k of sleutels) if (!W[k]) mis('taal', `niet vertaald: "${k}"`);
  for (const [k, v] of Object.entries(W)) { const p = z => (z.match(/\{\d\}/g) || []).sort().join(); if (v.length !== 2 || v.some(z => !z || p(z) !== p(k)) || v.some(z => /[?¿]/.test(z) && /\?/.test(z) !== /\?/.test(k) && k.includes('?'))) mis('taal', 'regel klopt niet: ' + k); if ((v[0].match(/\?/g) || []).length !== (v[0].match(/¿/g) || []).length || (v[0].match(/!/g) || []).length !== (v[0].match(/¡/g) || []).length || /[¿¡]/.test(v[1])) mis('taal', 'leestekens: ' + v); }
  for (const [host, t] of [['rekentrucjes.nl', 'nl'], ['www.rekentrucjes.nl', 'nl'], ['trucos.es', 'es,ca'], ['www.trucos.es', 'es,ca'], ['trucs.cat', 'ca,es'], ['localhost', 'nl,es,ca'], ['nl.voorbeeld.com', 'nl,es,ca']]) if (X.talenVoor(host).join() !== t) mis('taal', 'adres ' + host);
  console.log(`taal: ${sleutels.size} vaste teksten staan in de tabel van ${Object.keys(W).length}`);
}
// losse controles in de ruimte: aantallen via het beeld zelf
const zoek = (t, naam) => X.TOPICS.find(x => x.id === t).q.find(x => x[0] === naam)[2];
if (doe('los')) for (let i = 0; i < 500; i++) for (const L of [1, 2, 3]) {
  let q = zoek('kubus', 'Geverfde kubus')(L); if (q.viz.vox.filter(q.viz.mark).length !== q.a) mis('verf', 'telt niet', q);
  q = zoek('kubus', 'Vol blok')(L); if (q.viz.vox.length !== q.a) mis('doos', 'telt niet', q);
  q = zoek('kubus', 'Blokjes tellen')(L); if (new Set(q.viz.vox.map(String)).size !== q.a) mis('tel', 'telt niet', q);
  q = zoek('kubus', 'Vouwen')(L); if (X.isNet(q.viz.cells) !== (q.a === 'ja')) mis('vouw', 'klopt niet', q);
  q = zoek('puzzel', 'Tovervierkant')(L); const s = q.viz.sq, som = (...k) => k.reduce((a, b) => a + s[b], 0), T = som(0, 1, 2); if (![[3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].every(k => som(...k) === T)) mis('tover', 'geen tovervierkant', q);
  q = zoek('weeg', 'Wat is zwaarder')(L); const lr = [q.viz.left, q.viz.right].map(z => z.reduce((a, b) => a + b.v, 0)), teken = lr[0] > lr[1] ? '>' : lr[0] < lr[1] ? '<' : '='; if (teken !== q.a) mis('weeg', 'teken', q);
}
// een kubus heeft precies 11 uitslagen
const vormen = new Set(); const norm = c => { const f = m => { let v = c.map(([x, y]) => { if (m & 1) x = -x; if (m & 2) y = -y; return m & 4 ? [y, x] : [x, y]; }); const a = Math.min(...v.map(p => p[0])), b = Math.min(...v.map(p => p[1])); return v.map(p => [p[0] - a, p[1] - b].join()).sort().join('|'); }; return [0, 1, 2, 3, 4, 5, 6, 7].map(f).sort()[0]; };
if (doe('los')) for (let i = 0; i < 6000; i++) { const q = zoek('kubus', 'Vouwen')(1 + i % 2); if (q.a === 'ja') vormen.add(norm(q.viz.cells)); }
if (doe('los') && vormen.size !== 11) mis('vouw', `verwacht 11 uitslagen, kreeg ${vormen.size}`);
// een achtvlak ook; hier los van de app nageteld: draai en spiegel de middens van de driehoeken
const acht = new Set(), norm8 = c => { const P = c.map(([i, j, k]) => { const x = i + (k ? 2 / 3 : 1 / 3), y = j + (k ? 2 / 3 : 1 / 3); return [x + y / 2, y * Math.sqrt(3) / 2]; }); return Array.from({ length: 12 }, (_, m) => { const a = (m % 6) * Math.PI / 3, v = P.map(([x, y]) => { if (m > 5) x = -x; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }), lx = Math.min(...v.map(p => p[0])), ly = Math.min(...v.map(p => p[1])); return v.map(p => [Math.round((p[0] - lx) * 20), Math.round((p[1] - ly) * 20)].join()).sort().join('|'); }).sort()[0]; };
if (doe('los')) for (let i = 0; i < 4000; i++) { const q = zoek('kubus', 'Vouwen')(3); if (q.a === 'ja') acht.add(norm8(q.viz.cells)); }
if (doe('los') && acht.size !== 11) mis('vouw', `verwacht 11 uitslagen van het achtvlak, kreeg ${acht.size}`);
console.log(`${soorten.size} vraagsoorten, ${n} vragen gemaakt, ${nagerekend} sommen (${kaal.size} soorten) en ${hintsOk} hints nagerekend, ${vormen.size} kubusuitslagen, ${acht.size} achtvlakuitslagen`);
if (taal !== 'nl') console.log(`${bekeken} teksten bekeken in het ${taal === 'es' ? 'Spaans' : 'Catalaans'}`);
