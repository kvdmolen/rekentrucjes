'use strict';
// Toetsen: wat erin zit, hoeveel punten een vraag geeft en hoe alles op dit apparaat bewaard wordt. De schermen staan in app.js.
// Een toets staat in toetsen.json: { id, naam, onderdelen: [{ onderwerp: 'klok', soorten: 'alle' of ['Hoe laat', 'Later'], aantal: 3 }] }
//   aantal = zoveel vragen van elke soort. De volgorde in de json is de volgorde in de toets; een onderwerp mag vaker voorkomen.
// Een beurt is één keer een toets maken: { id, naam, toets, niveau: 1..3, start, eind (leeg = nog bezig), antw: [[onderwerp, soort, punten], ...], half: [fouten, trucjes] bij de vraag waar je was, geweest: [vingerafdruk van elke gestelde vraag] }
//   toets = een kopie van de definitie, dus een oude beurt blijft kloppen als de json verandert. Verder gaan = doorgaan bij antw.length.
const Toets = {
  SLEUTEL: 'rekentrucjes-toets', TOP: 2, geheugen: null,

  // alle vragen op volgorde: [[onderwerp, nummer van de soort], ...]
  plan(def) {
    return def.onderdelen.flatMap(o => {
      const t = TOPICS.find(t => t.id === o.onderwerp); if (!t) return [];
      return t.q.map((_, i) => i).filter(i => !Array.isArray(o.soorten) || o.soorten.includes(t.q[i][0])).sort((a, b) => Array.isArray(o.soorten) ? o.soorten.indexOf(t.q[a][0]) - o.soorten.indexOf(t.q[b][0]) : a - b).flatMap(i => Array(o.aantal || 1).fill([t, i]));
    });
  },
  // 2 = in één keer goed, 1 = met een trucje of bij de tweede keer, 0 = later of overgeslagen. Bij twee keuzes is de tweede keer geen kunst: 0.
  punten(q, mis, hulp) { return !mis && !hulp ? 2 : mis > 1 || (mis && q.o?.length === 2) ? 0 : 1; },
  // vingerafdruk van een vraag, in elke taal hetzelfde: de getallen van de som met het antwoord. Staat er geen som, dan tellen de soort, de uitleg en het beeld mee.
  afdruk(q, soort) {
    const kaal = s => String(s ?? '').replace(/<svg.*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, ' ').replace(/[^\d+−×:,.]+/g, ' ').trim(), p = kaal(q.p), V = q.viz;
    const s = (p.match(/\d+/g) || []).length > 1 ? p + '|' + kaal(q.a) : [soort, p, kaal(q.u), V.T ?? kaal(q.a), V.goal, JSON.stringify(V.cells ? canon2(V.cells) : V.sq || V.base || V.pairs || (V.vox && !V.pip ? V.vox.map(v => v.slice(0, 3)) : 0))].join('|');
    let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36);
  },
  // nieuwe vraag die in deze beurt nog niet geweest is; pas als er echt geen andere meer is komt er een terug
  vers(beurt, soort, maak) {
    const oud = beurt.geweest ||= []; let q, k; for (let i = 0; i < 400; i++) { q = maak(); k = this.afdruk(q, soort); if (!oud.includes(k)) break; } oud.push(k); return q;
  },
  // telling, in totaal en per onderwerp: { punten, top, vragen, goed, hulp, niet, per: [{ id, ..., soorten: [{ naam, punten, top }] }] }
  tel(beurt) {
    const nul = () => ({ punten: 0, top: 0, vragen: 0, goed: 0, hulp: 0, niet: 0 }), bij = (z, p) => { z.punten += p; z.top += this.TOP; z.vragen++; z[['niet', 'hulp', 'goed'][p]]++; }, r = { ...nul(), per: [] };
    for (const [id, naam, p] of beurt.antw) {
      let o = r.per.find(o => o.id === id); if (!o) r.per.push(o = { id, ...nul(), soorten: [] }); let s = o.soorten.find(s => s.naam === naam); if (!s) o.soorten.push(s = { naam, ...nul() }); [r, o, s].forEach(z => bij(z, p));
    }
    return r;
  },

  // ---------- bewaren op dit apparaat (localStorage). Lukt dat niet, dan onthoudt de app het tot je hem sluit. ----------
  lees() {
    let d = this.geheugen; try { d = JSON.parse(localStorage.getItem(this.SLEUTEL)) || d; } catch { /* geen of kapotte opslag */ }
    return { v: 1, namen: Array.isArray(d?.namen) ? d.namen : [], beurten: Array.isArray(d?.beurten) ? d.beurten.filter(b => b && b.toets && Array.isArray(b.antw)) : [] };
  },
  schrijf(d) { this.geheugen = d; try { localStorage.setItem(this.SLEUTEL, JSON.stringify(d)); return true; } catch { return false; } },
  naam(tekst) { // geeft de bekende schrijfwijze terug, of voegt de naam toe; de laatste speler staat vooraan
    const d = this.lees(), n = tekst.trim().replace(/\s+/g, ' ').slice(0, 20); if (!n) return null; const k = d.namen.find(a => a.toLowerCase() === n.toLowerCase()) || n; d.namen = [k, ...d.namen.filter(a => a !== k)]; this.schrijf(d); return k;
  },
  bewaar(beurt) { const d = this.lees(), i = d.beurten.findIndex(b => b.id === beurt.id); if (i < 0) d.beurten.push(beurt); else d.beurten[i] = beurt; return this.schrijf(d); },
  wis(id) { const d = this.lees(); d.beurten = d.beurten.filter(b => b.id !== id); this.schrijf(d); },
  wisNaam(naam) { const d = this.lees(); d.namen = d.namen.filter(n => n !== naam); d.beurten = d.beurten.filter(b => b.naam !== naam); this.schrijf(d); }, // met alle toetsen van die naam
  nieuw(naam, def, niveau) { return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), naam, toets: def, niveau, start: Date.now(), eind: null, antw: [] }; },
  // per deelnemer en niveau kan een toets één keer openstaan: eerst afmaken, dan pas opnieuw
  beurten(naam, def, niveau) { return this.lees().beurten.filter(b => b.naam === naam && b.toets.id === def.id && b.niveau === niveau).sort((a, b) => b.start - a.start); },
  open(naam, def, niveau) { return this.beurten(naam, def, niveau).find(b => !b.eind); },
};
