'use strict';
{
  const $ = s => document.querySelector(s), root = document.documentElement;
  const cv = $('#cv'), g = cv.getContext('2d');
  // stand: niveau en gekozen soort worden per onderwerp onthouden (tot je ververst)
  const S = { n: 0, topic: null, mix: false, vrij: true, niveau: {}, soort: {}, truc: {}, cur: null, viz: null, txt: '', done: false, beurt: null, plan: [], k: 0, mis: 0, hulp: 0 };
  const NIVEAU = ['Makkelijk', 'Normaal', 'Moeilijk'];
  const thuis = () => S.mix ? 'mix' : S.topic.id, niveau = () => S.beurt ? S.beurt.niveau : S.niveau[thuis()] || 1, soort = () => S.beurt ? S.plan[S.k][1] : S.soort[S.topic.id] || 0; // tijdens een toets bepaalt de toets alles

  // ---------- herbruikbare onderdelen ----------
  // opties: [{ h: tekst, op: gekozen?, doe: functie }]
  function knoppen(el, opties, attr) {
    opties = opties.map(o => ({ ...o, h: zeg(o.h) })); const k = opties.map(o => o.h).join('|'); if (el.k !== k) { el.k = k; el.innerHTML = opties.map(o => `<button>${o.h}</button>`).join(''); }
    [...el.children].forEach((b, i) => { b.setAttribute(attr, !!opties[i].op); b.onclick = () => { opties[i].doe(); kick(); }; });
  }
  const wissel = (el, opties) => knoppen(el, opties, 'aria-pressed');
  function lijst(el, opties, vast) { // vast: alleen kijken, niet kiezen
    knoppen(el, opties, 'aria-current'); [...el.children].forEach(b => { b.disabled = !!vast; }); const b = el.querySelector('[aria-current=true]'); if (b && el.scrollWidth > el.clientWidth) el.scrollTo({ left: b.offsetLeft - el.offsetLeft - (el.clientWidth - b.offsetWidth) / 2 });
  }

  // ---------- tekenlus: tekent alleen als er iets beweegt ----------
  let raf = 0, W = 0, H = 0;
  function frame() {
    raf = 0; if (!S.viz || !W) return;
    moving = false; g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H); S.viz.hits = []; S.viz.draw(g, W, H); paneel(); if (moving) kick();
  }
  function paneel() { // keuzes en som boven in het witte vlak
    if (!S.vrij) return; const v = S.viz, b = v.balk?.() || [], t = v.som?.() || ''; $('#balk').hidden = !b.length; $('#som').hidden = !t; wissel($('#balk'), b); if (S.som !== t) { S.som = t; $('#som').innerHTML = t; }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function maat() { const d = Math.min(3, devicePixelRatio || 1), b = cv.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; kick(); }
  // plaatje op een los canvas (menu en keuzeknoppen)
  function plaat(c, teken) { const d = Math.min(3, devicePixelRatio || 1), b = c.getBoundingClientRect(); if (!b.width) return; c.width = b.width * d; c.height = b.height * d; const q = c.getContext('2d'); q.scale(d, d); const k = calm; calm = true; teken(q, b.width, b.height); calm = k; }

  function kleuren() {
    const s = getComputedStyle(root), o = {}; for (const k of Object.keys(P)) o[k] = s.getPropertyValue('--' + k).trim(); P = o; if (S.viz) kick();
  }

  // ---------- slepen ----------
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener('pointerdown', e => { if (!S.done) rood(false); if (S.viz?.down(...at(e))) { try { cv.setPointerCapture(e.pointerId); } catch { /* geen capture: slepen werkt binnen het doek */ } S.drag = true; } kick(); });
  cv.addEventListener('pointermove', e => { if (S.drag) { S.viz.move(...at(e)); kick(); } else if (S.viz?.hover && e.pointerType !== 'touch') { S.viz.hover(...at(e)); kick(); } });
  cv.addEventListener('pointerleave', () => { if (S.viz?.hover) { S.viz.hover(); kick(); } });
  const los = e => { if (S.drag) { S.drag = false; S.viz.up(); if (e.pointerType === 'touch') S.viz.hover?.(); kick(); } };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);

  // ---------- menu ----------
  const wit = '#ffffff';
  const PLAAT = {
    vrienden: (g, w, h) => { const s = w / 5.3; for (let i = 0; i < 10; i++) C(g, (i % 5 + .65) * s, h * .2 + Math.floor(i / 5) * s * 1.02, s * .44, i < 4 ? INK : wit); },
    plus: (g, w, h) => { const y = h * .56; L(g, 0, y, w, y, INK, 7); g.lineWidth = 9; g.lineCap = 'round'; [[.1, .62, .62, wit], [.62, .82, .3, INK]].forEach(([a, b, k, c]) => { g.beginPath(); g.moveTo(w * a, y); g.quadraticCurveTo(w * (a + b) / 2, y - h * k * 1.5, w * b, y); g.strokeStyle = c; g.lineWidth = 9; g.stroke(); }); [.1, .62, .82].forEach(a => C(g, w * a, y, 11, INK)); },
    weeg: (g, w, h) => { g.save(); g.translate(w / 2, h * .3); L(g, 0, 0, 0, h * .4, INK, 12); g.rotate(-.13); const a = w * .33; L(g, -a, 0, a, 0, INK, 9); g.restore(); const d = Math.sin(.13) * w * .33, bak = (x, y, c, s) => { RR(g, x - s / 2, y - s, s, s, s * .16, c); RR(g, x - w * .17, y, w * .34, 9, 4, INK); L(g, x - w * .15, y, x, y - h * .33 + 6, INK, 2); L(g, x + w * .15, y, x, y - h * .33 + 6, INK, 2); }; bak(w * .17, h * .3 + d + h * .33, wit, h * .23); bak(w * .83, h * .3 - d + h * .33, '#8f35dc', h * .15); },
    keer: (g, w, h) => { const s = Math.min(w / 6.2, h / 4.2); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) C(g, (c + .75) * s, (r + .75) * s, s * .37, c < 5 ? wit : INK); },
    deel: (g, w, h) => { const r = Math.min(w * .15, h * .24); [.18, .5, .82].forEach(x => { C(g, w * x, h * .36, r, wit); [0, 1, 2].forEach(i => C(g, w * x + Math.cos(i * 2.094 - 1.57) * r * .46, h * .36 + Math.sin(i * 2.094 - 1.57) * r * .46, r * .22, INK)); }); },
    breuk: (g, w, h) => { const r = Math.min(h * .33, w * .3), x = w * .6, y = h * .4; wedge(g, x, y, r, .25, 1, wit); wedge(g, x + r * .13, y - r * .13, r, 0, .25, '#8f35dc'); [.5, .75].forEach(a => L(g, x, y, x + Math.cos(a * TAU + UP) * r, y + Math.sin(a * TAU + UP) * r, '#ffab3d', 5)); },
    klok: (g, w, h) => { const r = Math.min(h * .52, w * .42), x = w * .66, y = h * .42; C(g, x, y, r, wit, INK, 8); wedge(g, x, y, r * .95, 0, .25, '#ff9d1c'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; L(g, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * .89, y + Math.sin(a) * r * .89, INK, 4); } L(g, x, y, x, y - r * .7, INK, 6); L(g, x, y, x + r * .5, y, INK, 9); },
    geld: (g, w, h) => { const r = Math.min(h * .24, w * .17); coin(g, w * .74, h * .34, r * 1.1, 200); coin(g, w * .48, h * .48, r, 50); coin(g, w * .25, h * .32, r, 100); },
    inhoud: (g, w, h) => { const b = Math.min(w * .42, h * .5), H = b * 1.18, x = w * .5 - b / 2, y = h * .08; g.beginPath(); g.roundRect(x + b - 6, y + H * .2, b * .26, H * .5, b * .14); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); RR(g, x, y, b, H, b * .1, wit); g.save(); g.beginPath(); g.roundRect(x, y, b, H, b * .1); g.clip(); g.fillStyle = '#2f6bff'; g.fillRect(x, y + H * .4, b, H); g.restore(); [.2, .4, .6, .8].forEach((t, i) => L(g, x + 4, y + H * t, x + b * (i % 2 ? .4 : .24), y + H * t, INK, 5)); },
    lengte: (g, w, h) => { const W = w * .9, x = w * .05, y = h * .36, H = h * .24; RR(g, x, y - h * .2, W * .7, h * .13, 8, '#2f6bff'); RR(g, x, y, W, H, 8, wit); for (let i = 1; i < 20; i++) L(g, x + W * i / 20, y + 3, x + W * i / 20, y + H * (i % 5 ? .34 : .62), INK, i % 5 ? 3 : 5); },
    gewicht: (g, w, h) => { const r = Math.min(h * .27, w * .26), x = w / 2, y = h * .42; RR(g, x - r * .95, y - r * 1.38, r * 1.9, r * .16, 5, INK); RR(g, x - r * .16, y - r * 1.3, r * .32, r * .4, 0, INK); RR(g, x - r * .7, y + r * .9, r * 1.4, r * .24, 5, INK); C(g, x, y, r, wit, INK, 8); wedge(g, x, y, r * .68, 0, .25, '#ff9d1c'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L(g, x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78, x + Math.cos(a) * r * .87, y + Math.sin(a) * r * .87, INK, 4); } L(g, x, y, x + r * .66, y, INK, 7); },
    kubus: (g, w, h) => { const q = new Cubes({ vox: [[0, 1, 0, '#2f6bff'], [1, 1, 0, '#2f6bff'], [2, 1, 0, '#2f6bff'], [0, 1, 1, '#ffd02e'], [1, 1, 1, '#ffd02e'], [0, 1, 2, '#8f35dc'], [0, 0, 0, '#ffffff'], [1, 0, 0, '#ffffff']], still: true, zoom: 1.05 }); g.save(); g.translate(w * .24, -h * .04); q.draw(g, w * .8, h * .9); g.restore(); },
    puzzel: (g, w, h) => { const bw = Math.min(w * .29, 104), bh = h * .2; [[3, 1, 4], [4, 5], [9]].forEach((r, k) => r.forEach((v, i) => { const x = w / 2 + (i - (r.length - 1) / 2) * bw, y = h * .57 - k * bh; RR(g, x - bw / 2 + 3, y - bh / 2 + 3, bw - 6, bh - 6, 8, k === 2 ? INK : wit); T(g, k === 2 ? '?' : String(v), x, y, bh * .5, k === 2 ? wit : INK); })); },
    toets: (g, w, h) => { const a = Math.min(w * .5, h * .62), b = a * 1.02, x = w * .5 - a / 2, y = h * .07; RR(g, x, y, a, b, a * .08, wit); [0, 1, 2].forEach(i => { const q = y + b * (.22 + i * .28), r = a * .09; C(g, x + a * .2, q, r, i < 2 ? '#1fa85a' : '#e3e2ea'); if (i < 2) { L(g, x + a * .16, q, x + a * .19, q + r * .4, wit, 4); L(g, x + a * .19, q + r * .4, x + a * .245, q - r * .4, wit, 4); } RR(g, x + a * .38, q - a * .035, a * (i === 1 ? .38 : .48), a * .07, 5, INK); }); },
    mix: (g, w, h) => { const K = TOPICS.slice(0, 10).map(t => t.kleur), s = Math.min(w / 5.2, h * .29); K.forEach((c, i) => { const x = (i % 5 + .6) * s, y = h * .2 + Math.floor(i / 5) * s; if (i % 3 === 0) C(g, x, y, s * .4, c); else if (i % 3 === 1) RR(g, x - s * .38, y - s * .38, s * .76, s * .76, 7, c); else shapeAt(g, 'tri', x, y, s * .8, c); }); },
  };
  const tegels = [...TOPICS, { id: 'mix', naam: 'Mix', kleur: '#ffffff' }, { id: 'toets', naam: 'Toets', kleur: '#c3cede' }];
  tegels.forEach(t => { const b = document.createElement('button'); b.className = 'tegel'; b.dataset.id = t.id; b.style.setProperty('--t', t.kleur); b.innerHTML = `<canvas aria-hidden="true"></canvas><b></b>`; b.onclick = () => t.id === 'toets' ? wie() : begin(t); $('#menu').append(b); });
  // taal: het adres bepaalt welke er zijn (taal.js), je keuze wordt onthouden
  const TALEN = talenVoor(location.hostname); try { TAAL = localStorage.getItem('rekentrucjes-taal'); } catch { /* geen opslag */ } if (!TALEN.includes(TAAL)) TAAL = TALEN[0];
  function vertaal() { // alles wat vast op de pagina staat
    root.lang = TAAL; document.title = zeg('Rekentrucjes'); $('#titel').textContent = zeg('Reken\u00adtrucjes'); document.querySelectorAll('.tegel[data-id] b').forEach((b, i) => { b.textContent = zeg(tegels[i].naam); });
    document.querySelectorAll('[data-z]').forEach(e => { e.dataset.z ||= e.textContent; e.textContent = zeg(e.dataset.z); }); document.querySelectorAll('body [aria-label]:not([data-naam])').forEach(e => { e.dataset.l ||= e.getAttribute('aria-label'); e.setAttribute('aria-label', zeg(e.dataset.l)); });
    $('#taal').hidden = TALEN.length < 2; wissel($('#taal'), TALEN.map(t => ({ h: t.toUpperCase(), op: t === TAAL, doe: () => { TAAL = t; try { localStorage.setItem('rekentrucjes-taal', t); } catch { /* dan alleen voor nu */ } vertaal(); menu(); } }))); [...$('#taal').children].forEach((b, i) => { b.setAttribute('aria-label', TAALNAAM[TALEN[i]]); b.dataset.naam = b.lang = TALEN[i]; });
  }
  function menu() {
    stop(); S.viz = null; S.beurt = null; $('#spel').hidden = $('#toets').hidden = true; $('#menu').hidden = false; $('#score').textContent = S.n ? zeg`${S.n} goed` : '';
    document.querySelectorAll('.tegel[data-id]').forEach(b => plaat(b.firstChild, PLAAT[b.dataset.id]));
  }

  // ---------- vanzelf door: na een goed antwoord loopt de knop in 2 seconden vol en drukt zichzelf ----------
  // Tik op het beeld en hij stopt, dan kun je rustig kijken. Beelden die nog bewegen (vouwen) maken eerst hun beweging af: viz.rust().
  const WACHT = 2000; let klok = 0;
  function stop() { clearTimeout(klok); klok = 0; $('#klaar').classList.remove('loopt'); }
  function loop() { stop(); const k = $('#klaar'), na = S.viz.rust?.() || 0; k.style.setProperty('--na', na + 'ms'); k.style.setProperty('--wacht', WACHT + 'ms'); void k.offsetWidth; k.classList.add('loopt'); klok = setTimeout(klaar, na + WACHT); }
  $('#doek').addEventListener('pointerdown', () => { if (S.done) stop(); });

  // ---------- waar ben je ----------
  const tik = q => q?.o || q?.viz.opties; // antwoord kiezen in plaats van typen
  function begin(t) { S.mix = t.id === 'mix'; $('#menu').hidden = true; $('#spel').hidden = false; if (S.mix) random(); else { S.topic = t; ontdek(); } }
  function ontdek(i = S.truc[S.topic.id] || 0) { // vrij spelen met een trucje
    S.vrij = true; S.done = false; S.cur = null; S.truc[S.topic.id] = i; const [, uitleg, maak] = S.topic.ontdek[i]; S.viz = maak(); $('#uitleg').innerHTML = zeg(uitleg); $('#opgave').innerHTML = ''; schil();
  }
  function stel() { // nieuwe vraag van dezelfde soort, op het gekozen niveau
    const [, uitleg, maak] = S.topic.q[soort()], q = S.cur = S.beurt ? Toets.vers(S.beurt, S.topic.id + soort(), () => maak(niveau())) : maak(niveau()); if (S.beurt?.antw.length) Toets.bewaar(S.beurt); S.vrij = false; S.viz = q.viz; S.txt = ''; S.done = false; S.leeg = true; [S.mis, S.hulp] = S.beurt?.half || [0, 0]; // sluiten en verdergaan wist je fouten niet
    $('#uitleg').innerHTML = zeg(q.u || uitleg); $('#opgave').innerHTML = q.p; $('#hints').innerHTML = ''; schil(); invoer(q);
  }
  function random() { // andere soort (in de mix: uit alle onderwerpen)
    const o = S.mix ? TOPICS.flatMap(t => t.q.map((_, i) => [t, i])) : S.topic.q.map((_, i) => [S.topic, i]); const [t, i] = pick(o.filter(([t, i]) => t !== S.topic || i !== soort())); S.topic = t; S.soort[t.id] = i; stel();
  }
  function schil() { // alles rond het beeld bijwerken
    if (!S.done) stop(); const t = S.topic, k = $('#klaar'); $('#spel').style.setProperty('--t', t.kleur); $('#spel').classList.toggle('vrij', S.vrij); $('#naam').textContent = zeg(S.mix ? 'Mix' : t.naam);
    toetskop(); $('#stand').style.visibility = S.mix ? 'hidden' : ''; wissel($('#stand'), [{ h: 'Ontdek', op: S.vrij, doe: () => ontdek() }, { h: 'Vragen', op: !S.vrij, doe: stel }]);
    $('#niveau').style.visibility = S.vrij ? 'hidden' : ''; wissel($('#niveau'), NIVEAU.map((h, i) => ({ h, op: niveau() === i + 1, doe: () => { S.niveau[thuis()] = i + 1; stel(); } })));
    lijst($('#lijst'), S.beurt ? toetslijst() : S.mix ? TOPICS.map(o => ({ h: o.naam, op: o === t, doe: () => { S.topic = o; S.soort[o.id] = R(0, o.q.length - 1); stel(); } })) : S.vrij ? t.ontdek.map((o, i) => ({ h: o[0], op: i === (S.truc[t.id] || 0), doe: () => ontdek(i) })) : t.q.map((o, i) => ({ h: o[0], op: i === soort(), doe: () => { S.soort[t.id] = i; stel(); } })), !!S.beurt);
    k.textContent = zeg(S.done ? 'Volgende' : 'Check'); k.classList.toggle('goed', S.done); k.style.visibility = !S.done && tik(S.cur) ? 'hidden' : ''; $('#random').hidden = S.mix || !!S.beurt; $('#nieuw').hidden = !!S.beurt; $('#over').hidden = !S.beurt; $('#over').disabled = S.done; $('#hint').disabled = S.done || !S.cur || S.viz.r >= S.cur.t.length;
    $('#doek').classList.toggle('goed', S.done); rood(false); maat();
  }
  function rood(aan) { $('#doek').classList.toggle('fout', aan); boxen().forEach(b => b.classList.toggle('fout', aan)); }

  // ---------- antwoorden ----------
  const DEL = '<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7ZM12 9.500l5 5m0-5-5 5"/></svg>';
  function invoer(q) {
    const el = $('#invoer'); el.innerHTML = '';
    if (q.viz.opties) { q.viz.kies = v => { const h = String(v).replace('<', '&lt;'); if (v === q.a) goed(h); else { boxen().forEach(b => { b.innerHTML = h; }); fout(); } }; return; }
    if (q.o) {
      const d = document.createElement('div'); d.className = 'keus' + (q.o.length === 3 ? ' drie' : '') + (q.o[0].pic ? ' pl' : ''); el.append(d);
      q.o.forEach(o => { const b = document.createElement('button'); b.className = 'knop'; b.o = o; if (o.pic) { b.className = 'knop plaat'; b.innerHTML = '<canvas></canvas>'; b.setAttribute('aria-label', zeg`Vorm ${q.o.indexOf(o) + 1}`); } else b.innerHTML = zeg(o.h); b.onclick = () => { if (S.done) return; if (o.v === q.a) { b.classList.add('goed'); goed(zeg(o.h)); } else { b.disabled = true; b.classList.add('mis'); fout(); } }; d.append(b); });
      d.querySelectorAll('canvas').forEach((c, i) => plaat(c, q.o[i].pic));
    } else if (q.a !== undefined) {
      const d = document.createElement('div'); d.className = 'toets'; el.append(d);
      for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del']) { const b = document.createElement('button'); b.className = 'knop'; b.innerHTML = k === 'del' ? DEL : k; if (k === 'del') b.setAttribute('aria-label', zeg('Wis')); if (k === ',' && schaal(q) === 1) b.className += ' uit'; b.onclick = () => toets(k); d.append(b); }
    }
  }
  const schaal = q => q.geld ? 100 : q.komma || 1; // het antwoord staat in centen, ml, g of cm; je typt het met een komma
  const boxen = () => document.querySelectorAll('#opgave .box');
  function toets(k) {
    const q = S.cur; if (S.done || S.vrij || tik(q) || q.a === undefined) return; if (S.leeg) { S.txt = ''; S.leeg = false; }
    if (q.duur) S.viz.why = null; if (q.duur) S.txt = k === 'del' ? S.txt.slice(0, -1) : (S.txt + k).replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 4); // schuift van rechts binnen, zoals bij een magnetron
    else if (k === 'del') S.txt = S.txt.slice(0, -1); else if (k === ',') { if (schaal(q) > 1 && !S.txt.includes(',')) S.txt = (S.txt || '0') + ','; } else if (S.txt.length < 6 && !(S.txt.split(',')[1]?.length >= String(schaal(q)).length - 1)) S.txt = S.txt === '0' ? k : S.txt + k;
    rood(false); boxen().forEach(b => { b.textContent = q.duur && S.txt ? S.txt.padStart(3, '0').replace(/(..)$/, ':$1') : S.txt; });
  }
  function klaar() {
    if (S.done) return S.beurt ? volgende() : S.mix ? random() : stel(); const q = S.cur; if (S.vrij || tik(q)) return;
    if (q.a === undefined) { if (S.viz.touched) S.viz.ok() ? goed() : fout(); return; }
    if (!S.txt || S.leeg) return; if (q.duur) S.viz.why = Number(S.txt.slice(-2)) > 59 ? '0:60 = 1:00' : null; const v = q.duur ? (S.viz.why ? NaN : Math.floor(S.txt / 100) * 60 + S.txt % 100) : Math.round(parseFloat(S.txt.replace(',', '.')) * schaal(q));
    if (v === q.a) goed(); else { S.viz.tried(v); fout(); }
  }
  function goed(h) {
    S.done = true; if (S.beurt) noteer(Toets.punten(S.cur, S.mis, S.hulp)); else S.n++; S.viz.done = true; S.cur.klaar?.(S.viz); schil(); hints();
    boxen().forEach(b => { b.classList.add('goed'); if (h) b.innerHTML = h; }); document.querySelectorAll('.keus button').forEach(b => { if (!b.classList.contains('goed')) b.disabled = true; }); loop();
  }
  function fout() { S.leeg = true; if (!(S.cur.duur && S.viz.why)) { S.mis++; half(); } // 0:60 in plaats van 1:00 is anders opgeschreven, niet fout gerekend
    if (!S.viz.why && S.viz.r < S.cur.t.length) S.viz.r++; schil(); hints(); void $('#doek').offsetWidth; rood(true); }
  function hint() { if (S.done || S.vrij || S.viz.r >= S.cur.t.length) return; if (S.cur.duur) S.viz.why = null; S.viz.r++; S.hulp++; half(); schil(); hints(); }
  function hints() {
    const q = S.cur, uit = q.geld ? geld(q.a) : q.komma ? komma(q.a, q.komma) : q.duur ? duur(q.a) : q.a; let r = q.t.slice(0, S.done ? 9 : S.viz.r).filter(Boolean); if (S.done && typeof q.a === 'number' && !q.o) r = r.map(t => t.replace(/= \?$/, '= ' + uit)); if (S.viz.why && !S.done) r = [S.viz.why];
    $('#hints').innerHTML = r.map(t => `<span class="h">${zeg(t)}</span>`).join('');
  }

  // ---------- toets: dezelfde vraagschermen achter elkaar, op één niveau ----------
  let TOETSEN = null; const laden = fetch('toetsen.json').then(r => r.json()).then(t => { TOETSEN = t; }).catch(() => { TOETSEN = []; });
  function speel(beurt) { S.beurt = beurt; S.plan = Toets.plan(beurt.toets); S.mix = false; $('#toets').hidden = true; $('#spel').hidden = false; volgende(); }
  function volgende() {
    const b = S.beurt; S.k = b.antw.length; if (S.k < S.plan.length) { S.topic = S.plan[S.k][0]; return stel(); }
    stop(); if (!b.eind) { b.eind = Date.now(); Toets.bewaar(b); } S.beurt = null; S.viz = null; $('#spel').hidden = true; uitslag(b, true);
  }
  function noteer(punten) { const [t, i] = S.plan[S.k]; S.beurt.antw.push([t.id, t.q[i][0], punten]); S.beurt.half = null; if (S.beurt.antw.length >= S.plan.length) S.beurt.eind = Date.now(); Toets.bewaar(S.beurt); } // meteen bewaren: sluit je de app, dan ga je later hier verder
  function half() { if (S.beurt) { S.beurt.half = [S.mis, S.hulp]; Toets.bewaar(S.beurt); } } // fout of trucje bij een vraag die nog niet af is
  function sluit() { const n = S.beurt.naam; S.beurt = null; kies(n); }
  function toetskop() { // tussenstand op de plek van Ontdek / Vragen
    const b = S.beurt; $('#spel').classList.toggle('toetst', !!b); $('#terug').disabled = !!b; $('#stand').hidden = $('#niveau').hidden = !!b; $('#tussen').hidden = $('#rechts').hidden = !b; if (!b) return;
    const p = Toets.tel(b).punten; $('#tussen').innerHTML = `<span>${zeg`${S.k + 1} van ${S.plan.length}`}</span><b>${p} ${zeg(p === 1 ? 'punt' : 'punten')}</b>`; $('#tussen').style.setProperty('--deel', b.antw.length / S.plan.length * 100 + '%'); $('#wie').textContent = `${b.naam} · ${nivo(b)}`;
  }
  function toetslijst() { // de soorten van dit onderwerp, alleen om te zien waar je bent
    let a = S.k, e = S.k; while (a && S.plan[a - 1][0] === S.topic) a--; while (S.plan[e + 1]?.[0] === S.topic) e++;
    return S.plan.slice(a, e + 1).map(q => q[1]).filter((q, i, r) => q !== r[i - 1]).map(i => ({ h: S.topic.q[i][0], op: i === soort(), doe() { } }));
  }

  // ---------- toetsschermen: naam, toets kiezen, uitslag, overzicht ----------
  const veilig = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), dag = t => new Date(t).toLocaleDateString(LOCALE[TAAL], { day: 'numeric', month: TAAL === 'nl' ? 'short' : 'numeric', year: 'numeric' });
  const nivo = b => zeg(NIVEAU[b.niveau - 1]), overzichtKnop = '<button id="alles" class="knop">';
  function zeker(knop, tekst, ja, doe) { // eerst vragen, dan pas weggooien
    const r = knop.closest('.rij'); r.hidden = true; r.insertAdjacentHTML('afterend', `<div class="zeker" role="alertdialog"><p>${tekst}</p><div class="rij"><button class="knop vol">${zeg('Nee, bewaren')}</button><button class="knop">${zeg(ja)}</button></div></div>`);
    const d = r.nextElementSibling, [nee, wel] = d.querySelectorAll('button'); nee.onclick = () => { d.remove(); r.hidden = false; }; wel.onclick = doe; d.scrollIntoView({ block: 'nearest' }); nee.focus();
  }
  const balkje = z => `<span class="staaf" aria-hidden="true"><i class="goed" style="flex:${z.goed}"></i><i class="hulp" style="flex:${z.hulp}"></i><i style="flex:${z.niet}"></i></span>`;
  function blad(html, terug) { stop(); S.viz = null; $('#menu').hidden = $('#spel').hidden = true; $('#toets').hidden = false; $('#blad').innerHTML = html; $('#toets').scrollTop = 0; scrollTo(0, 0); $('#toetsterug').onclick = terug; }
  function wie() {
    const d = Toets.lees(); blad(`<h2>${zeg('Wie ben je?')}</h2>${d.namen.length ? `<div class="namen">${d.namen.map(n => `<button class="knop">${veilig(n)}</button>`).join('')}</div>` : ''}
      <form id="nieuwenaam"><input id="naamveld" aria-label="${zeg('Je naam')}" placeholder="${zeg(d.namen.length ? 'Nieuwe naam' : 'Je naam')}" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false"><button class="knop vol">${zeg('Verder')}</button></form>
      ${d.beurten.length ? `<div class="rij los">${overzichtKnop}${zeg('Overzicht')}</button></div>` : ''}`, menu);
    const door = n => { const k = Toets.naam(n); if (k) kies(k); else $('#naamveld').focus(); };
    document.querySelectorAll('.namen button').forEach((b, i) => { b.onclick = () => door(d.namen[i]); }); $('#nieuwenaam').onsubmit = e => { e.preventDefault(); door($('#naamveld').value); }; if ($('#alles')) $('#alles').onclick = () => overzicht(wie);
  }
  async function kies(naam) { // per niveau één knop: Start, of Verder als hij nog openstaat
    await laden; const rijen = [];
    blad(`<h2>${zeg`Dag ${veilig(naam)}!`}</h2>${TOETSEN.map(t => `<article><h3>${veilig(zeg(t.naam))}</h3><p>${zeg`${Toets.plan(t).length} vragen`}</p><div class="vakken">${[...new Set(t.onderdelen.map(o => o.onderwerp))].map(id => TOPICS.find(q => q.id === id)).filter(Boolean).map(q => `<span style="--t:${q.kleur}">${zeg(q.naam)}</span>`).join('')}</div>
        ${NIVEAU.map((h, i) => { const o = Toets.open(naam, t, i + 1), k = Toets.beurten(naam, t, i + 1).find(b => b.eind), r = k && Toets.tel(k); rijen.push([t, i + 1]); return `<div class="niv"><b>${zeg(h)}</b><span>${o ? zeg`${o.antw.length} van ${Toets.plan(o.toets).length} gedaan` : r ? zeg`${r.punten} / ${r.top} punten` : ''}</span><button class="knop${o ? ' vol' : ''}">${zeg(o ? 'Verder' : k ? 'Nog een keer' : 'Start')}</button></div>`; }).join('')}</article>`).join('') || `<p>${zeg('De toetsen konden niet geladen worden.')}</p>`}
      <p>${zeg('In één keer goed: 2 punten. Met een trucje of bij de tweede keer: 1 punt.')}</p><div class="rij los">${Toets.lees().beurten.length ? `${overzichtKnop}${zeg('Overzicht')}</button>` : ''}<button id="wisnaam" class="knop">${zeg('Naam verwijderen')}</button></div>`, wie);
    document.querySelectorAll('.niv button').forEach((b, i) => { const [t, n] = rijen[i]; b.onclick = () => speel(Toets.open(naam, t, n) || Toets.nieuw(naam, t, n)); }); if ($('#alles')) $('#alles').onclick = () => overzicht(() => kies(naam));
    $('#wisnaam').onclick = e => { const n = Toets.lees().beurten.filter(b => b.naam === naam).length, v = veilig(naam); zeker(e.currentTarget, !n ? zeg`${v} verwijderen?` : n === 1 ? zeg`${v} verwijderen? Er gaat ook 1 toets weg.` : zeg`${v} verwijderen? Er gaan ook ${n} toetsen weg.`, 'Ja, verwijderen', () => { Toets.wisNaam(naam); wie(); }); };
  }
  function uitslag(b, net, terug = wie) {
    const r = Toets.tel(b), n = Toets.plan(b.toets).length; blad(`<h2>${net ? zeg`Klaar, ${veilig(b.naam)}!` : veilig(b.naam)}</h2><p>${veilig(zeg(b.toets.naam))} · ${nivo(b)} · ${dag(b.start)}${b.eind ? '' : ` · ${zeg`${b.antw.length} van ${n} vragen`}`}</p>
      <p class="punten"><b>${r.punten}</b> ${zeg`van ${r.top} punten`}</p>${balkje(r)}<p class="sleutel"><span class="goed">${zeg`${r.goed} in één keer goed`}</span><span class="hulp">${zeg`${r.hulp} met hulp`}</span><span>${zeg`${r.niet} nog niet`}</span></p>
      ${r.per.map(o => { const t = TOPICS.find(t => t.id === o.id); return `<details><summary><b>${t ? zeg(t.naam) : veilig(o.id)}</b>${balkje(o)}<span>${o.punten} / ${o.top}</span></summary>${o.soorten.map(s => `<div class="soort"><span>${veilig(zeg(s.naam))}</span>${balkje(s)}<span>${s.punten} / ${s.top}</span></div>`).join('')}</details>`; }).join('')}
      <div class="rij">${net ? `<button id="alles" class="knop vol">${zeg('Overzicht')}</button>` : `${b.eind ? '' : `<button id="door" class="knop vol">${zeg('Verder')}</button>`}<button id="wis" class="knop">${zeg('Verwijder')}</button>`}</div>`, net ? menu : terug);
    if ($('#door')) $('#door').onclick = () => speel(b);
    if (net) $('#alles').onclick = () => overzicht(menu); else $('#wis').onclick = e => zeker(e.currentTarget, zeg('Deze toets verwijderen?'), 'Ja, verwijderen', () => { Toets.wis(b.id); terug(); });
  }
  function overzicht(terug) { // iedereen op dit apparaat: eerst wat nog openstaat, dan wat af is, nieuwste bovenaan
    const alle = Toets.lees().beurten.sort((a, b) => b.start - a.start), B = [...alle.filter(b => !b.eind), ...alle.filter(b => b.eind)], hier = () => overzicht(terug);
    const regel = b => { const r = Toets.tel(b), n = Toets.plan(b.toets).length; return `<div class="regel"><button class="kijk"><b>${veilig(b.naam)}</b><span>${nivo(b)}</span><span>${veilig(zeg(b.toets.naam))}</span><span>${dag(b.start)}</span>${balkje({ ...r, niet: r.niet + (b.eind ? 0 : n - b.antw.length) })}<span class="p"><b>${r.punten}</b> / ${r.top}</span></button>${b.eind ? '' : `<span class="stand">${zeg`${b.antw.length} van ${n} gedaan`}</span><button class="knop vol">${zeg('Verder')}</button>`}</div>`; };
    const groep = (h, af) => { const g = B.filter(b => !!b.eind === af); return g.length ? `<h3>${zeg(h)}</h3><div class="tabel">${g.map(regel).join('')}</div>` : ''; };
    blad(`<h2>${zeg('Overzicht')}</h2>${groep('Nog bezig', false)}${groep('Klaar', true)}${B.length ? '' : `<p>${zeg('Nog geen toetsen gemaakt.')}</p>`}`, terug);
    document.querySelectorAll('.regel').forEach((k, i) => { k.querySelector('.kijk').onclick = () => uitslag(B[i], false, hier); const v = k.querySelector('.knop'); if (v) v.onclick = () => speel(B[i]); });
  }

  // ---------- knoppen ----------
  $('#terug').onclick = menu; $('#klaar').onclick = klaar; $('#hint').onclick = hint; $('#nieuw').onclick = stel; $('#random').onclick = random; $('#sluit').onclick = sluit; $('#over').onclick = () => { if (S.done) return; noteer(0); volgende(); };
  document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); }); // zodat Enter daarna gewoon Check is
  addEventListener('keydown', e => {
    if ($('#spel').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) toets(e.key); else if (e.key === ',' || e.key === '.') toets(','); else if (e.key === 'Backspace') toets('del'); else if (e.key === 'Escape') { if (!S.beurt) menu(); }
    else if (e.key === 'Enter' && (e.target.id === 'klaar' || !e.target.closest?.('button') || e.target.closest('.toets,.keus'))) { if (e.target.closest?.('.keus') && !S.done) return; e.preventDefault(); klaar(); }
  });

  // ---------- start ----------
  const stil = matchMedia('(prefers-reduced-motion: reduce)'); calm = stil.matches; stil.onchange = () => { calm = stil.matches; };
  const kijk = new ResizeObserver(() => { if (!$('#menu').hidden) menu(); else if (!$('#spel').hidden) { maat(); document.querySelectorAll('.keus canvas').forEach((c, i) => S.cur?.o?.[i]?.pic && plaat(c, S.cur.o[i].pic)); } }); kijk.observe($('#menu')); kijk.observe($('#vlak'));
  kleuren(); vertaal(); menu(); document.fonts?.ready.then(() => { if (!$('#menu').hidden) menu(); else kick(); });
}
