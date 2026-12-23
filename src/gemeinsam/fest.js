// Die Hochzeit am See: ein Fest in vier Akten statt eines Abends mit Bestellungen. Läuft im Browser und auf dem Server.
// kueche.js, aktionen.js und hinweis.js rufen nur hierher (ein Haken je Stelle); Zahlen und Sprüche stehen in orte/hochzeit.js (FEST).
//
// 1. Akt, Apéro: Goldtablett mit Böden vom Blechwagen, am Belegplatz belegen (ein Druck, oder schöner von Hand im Minispiel), hinaus zu den Gästen. Wer hungrig ist und das
//    Tablett in Reichweite hat, nimmt sich eins. Was vom Tablett rutscht, meldet der Browser dessen, der trägt (er rechnet das Wackeln).
// 2. Akt, die Rede: drei Stöcke aus den Kühlkisten auf den Rolltisch setzen, acht Rosen aufstecken.
// 3. Akt, der Einzug: Rolltisch ins Festzelt, Tortenmesser holen, anschneiden, Stücke verteilen. Noldi nascht, wenn niemand bei der Torte ist.
// 4. Akt, die Rechnung: Alle stehen zur Polonaise an, und die Brautmutter will zahlen (rechnung.js).
//
// z.fest: { akt, happen, boden, spaet, … }; z.torte: { wo: 'k' | 'hand' | 'boden' | 'platz', stoecke, rosen, reserve, dreh, luecken, urteil, schnitte, rest, … }
// Die Gäste stehen von Anfang an im Zelt (z.gaeste, mit rolle: 'gast' | 'braut' | 'braeutigam' | 'mutter' | 'noldi' und will: null | 'happen' | 'torte').
import { STATIONEN, PLAN, freihalten } from './grundriss.js';
import { datenVon, gaesteVon, regeln } from './orte/index.js';
import { feilSchritt } from './feilschen.js';
import { rechnungAuf, rechnungSchritt } from './rechnung.js';
import { beschaeftigt } from './flink.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text }), TAU = Math.PI * 2;
const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), winkel = (w) => ((w % TAU) + TAU) % TAU, bogen = (a, b) => Math.abs(((a - b + Math.PI * 3) % TAU + TAU) % TAU - Math.PI);
const STOCK = ['grossen', 'mittleren', 'kleinen'];

/** Liegen auf dem Tablett Tortenstücke (statt Häppchen)? */
export const tortig = (h) => !!h?.teile?.some((p) => p.t);
/** Ist dieser Stock schon unterwegs (in einer Hand oder heil am Boden)? Dann gibt die Kühlkiste keinen zweiten her */
export const stockDa = (z, gr) => Object.values(z.sp).some((s) => s.hand?.art === 'stock' && s.hand.gr === gr && !s.hand.hin) || Object.values(z.boden).some((b) => b.ding.art === 'stock' && b.ding.gr === gr && !b.ding.hin);
export const messerDa = (z) => Object.values(z.sp).some((s) => s.hand?.art === 'tortenmesser') || Object.values(z.boden).some((b) => b.ding.art === 'tortenmesser');
/** Lücken, die die Braut von ihrem Platz aus sähe */
export function sichtbar(z) { const T = z.torte, P = PLAN.FEST, F = datenVon(z.ort).FEST, w = Math.atan2(P.braut[0] - P.platz[0], P.braut[1] - P.platz[1]); return T.luecken.filter((l) => !l.zu && bogen(l.w + T.dreh, w) < F.sicht); }
export const torteFertig = (z) => { const F = datenVon(z.ort).FEST; return z.torte.stoecke.length === 3 && z.torte.rosen.length >= F.rosen; };
/** Wer ein Tortenstück bekommt: Braut, Bräutigam, Brautmutter und so viele Gäste, bis die Stücke reichen */
/** «für die Braut», «für den Bräutigam»: Namen mit Artikel im Wenfall */
const wem = (name) => name.replace(/^Die /, 'die ').replace(/^Der /, 'den ');
const esser = (z) => Object.values(z.gaeste).filter((g) => g.torte);

// ---------- Aufstellen ----------
export function festAufraeumen(k) {
  const z = k.z, F = datenVon(z.ort).FEST, P = PLAN.FEST, n = k.leute;
  z.rechnung = k.rechnung = null; z.fest = { akt: 1, happen: 0, boden: 0, spaet: 0, rede: 0, gesagt: 0, naschAb: 0, frei: 0, aus: 0, ohne: 0, paare: [] };
  z.torte = { wo: 'k', stoecke: [], rosen: [], reserve: F.reserve, dreh: 0, luecken: [], urteil: null, schnitte: [], n: F.stuecke[n], geschnitten: false, rest: [], erstes: false, gefallen: 0, krumm: 0 };
  // teile bleibt überall leer: Das erwarten die Minispiele von jedem Gefäss. Was auf dem Tablett am Belegplatz liegt, steht in happen
  for (const id in STATIONEN) { const art = STATIONEN[id].art; if (art === 'beleg') z.gef[id] = { wer: null, da: id === 'beleg1', happen: id === 'beleg1' ? boeden(F, []) : [], klecks: 0, teile: [] }; else if (art === 'torte' || art === 'tortenplatz') z.gef[id] = { wer: null, teile: [] }; }
  const alle = gaesteVon(z.ort), fig = (f) => alle.find((g) => g.figur === f), pool = [...F.leute.map(([figur, name]) => ({ figur, name })), ...alle.slice(4)];
  const neu = (rolle, wer, x, zz, zustand, mehr = {}) => { const id = k.id(); z.gaeste[id] = { id, name: wer.name, figur: wer.figur, raum: 's', x: R3(x), z: R3(zz), w: 0, g: 0, geduld: 1, geduldMax: 1, zustand, rolle, will: null, ab: 1e9, tempo: 0.9, liegt: 0, ...mehr }; k.neu('gaeste/' + id); return id; };
  const paar = (a, b, i) => z.fest.paare.push({ a, b, ax: 0.75 + 0.2 * i, az: 0.55, wx: 0.21 + i * 0.05, wz: 0.29 - i * 0.04, px: i * 2.1, pz: i * 1.3 + 0.6, wr: i % 2 ? -1.5 : 1.7 });
  paar(neu('braut', fig('braut'), 0.3, -0.4, 'tanzt'), neu('braeutigam', fig('braeutigam'), -0.3, -0.4, 'tanzt'), 0);
  for (let i = 0; i < F.paare[n]; i++) paar(neu('gast', pool.pop(), 1, 0, 'tanzt'), neu('gast', pool.pop(), 1.4, 0, 'tanzt'), i + 1);
  neu('mutter', fig('brautmutter'), P.runde[0][0], P.runde[0][1], 'runde', { ab: 24, nr: 0, halt: 2, tempo: F.rosmarie.tempo });
  neu('noldi', fig('kind'), 1.0, -2.45, 'streunt', { ab: 12, tempo: 1.25, bis: 0 });
  for (let i = 0; i < F.gaeste[n] && pool.length; i++) { const p = P.stehen[i], id = neu('gast', pool.shift(), p[0], p[1], 'apero', { ab: F.erster + i * 3.2 + k.r() * 4, platz: p }); z.gaeste[id].w = R3(Math.atan2(-p[0], -0.4 - p[1])); }
  { const l = Object.values(z.gaeste), wer = [...l.filter((g) => ['braut', 'braeutigam', 'mutter'].includes(g.rolle)), ...l.filter((g) => g.zustand === 'apero'), ...l.filter((g) => g.rolle === 'gast' && g.zustand === 'tanzt')].slice(0, z.torte.n); for (const g of wer) g.torte = true; z.torte.n = wer.length; }
  k.neu('fest'); k.neu('torte'); for (const id in z.gef) k.neu('gef/' + id);
}
/** Ein Goldtablett mit Böden: Was schon drauf liegt, bleibt; die freien Plätze bekommen einen nackten Boden (s: null) */
function boeden(F, schon) { const l = schon.slice(); for (let i = 0; i < F.boeden; i++) if (!l.some((p) => p.i === i)) l.push({ i, s: null }); return l.sort((a, b) => a.i - b.i); }

// ---------- Was man tun kann ----------
/** Für aktionen.js: die Knöpfe an den Stationen des Fests. null: Hier gilt, was sonst gilt */
export function festAktionen(z, sp, id, hier) {
  const F = datenVon(z.ort).FEST; if (!F || !z.torte) return null; const h = sp.hand, T = z.torte;
  if (!hier) {
    const nr = id.slice(2);
    if (id[0] === 'b') { const b = z.boden[nr]; if (!b || b.raum !== sp.raum) return []; if (b.ding.art === 'happen') { const passt = h?.art === 'gold' && (b.ding.t ? (tortig(h) || !h.teile.length) && h.teile.length < F.aufsTablett : !tortig(h) && h.teile.length < F.boeden); return !h ? [A('aufheben', b.ding.t ? 'Aufheben (sieht ja keiner)' : 'Aufheben und einstecken')] : passt ? [A('aufheben', 'Zurück aufs Tablett (sieht ja keiner)')] : []; } if (b.ding.art === 'rolltisch') return !h ? [A('aufheben', 'Rolltisch weiterschieben')] : []; return null; }
    if (id[0] === 'g') { const g = z.gaeste[nr]; if (!g || g.raum !== sp.raum || h?.art !== 'gold' || !h.teile.length || !g.will) return []; return g.will === (tortig(h) ? 'torte' : 'happen') ? [A('anbieten', tortig(h) ? 'Tortenstück reichen' : 'Häppchen anbieten')] : []; }
    return null;
  }
  const g = z.gef[id], besetzt = g?.wer && g.wer !== sp.id;
  switch (hier.art) {
    case 'blech': if (!h) return [A('nehmen', 'Goldtablett mit Böden nehmen')]; if (h.art !== 'gold' || tortig(h)) return []; return [...(h.teile.length < F.boeden ? [A('fuellen', 'Böden nachlegen')] : []), A('zurueck', h.teile.length ? 'Tablett samt Häppchen zurückstellen' : 'Tablett zurückstellen')];
    case 'beleg': {
      if (besetzt) return []; if (sp.tut?.art === 'belegen') return [A('belegen', 'Schneller!')]; if (!g.da) return h?.art === 'gold' && !tortig(h) ? [...(h.teile.some((p) => p.s == null) ? [A('belegen', 'Häppchen belegen'), ...(regeln(z.ort).flink ? [] : [A('hand', 'Von Hand belegen')])] : []), A('abstellen', 'Tablett abstellen')] : [];
      const nackt = g.happen.some((p) => p.s == null), l = []; if (nackt) l.push(A('belegen', 'Häppchen belegen'), A('mini', 'Von Hand belegen')); if (!h) l.push(A('nehmen', nackt && g.happen.some((p) => p.s != null) ? 'Tablett halb belegt nehmen' : 'Tablett nehmen')); return l;
    }
    case 'kiste': return !h && T.stoecke.length === hier.gr && T.wo === 'k' && !stockDa(z, hier.gr) ? [A('nehmen', `Den ${STOCK[hier.gr]} Tortenstock nehmen`)] : [];
    case 'torte': {
      if (besetzt) return []; if (T.wo !== 'k') return h?.art === 'rolltisch' ? [A('abstellen', 'Rolltisch abstellen')] : [];
      if (h?.art === 'stock') return !h.hin && h.gr === T.stoecke.length ? [A('mini', 'Stock aufsetzen')] : []; if (h) return [];
      const l = [], fertig = torteFertig(z); if (T.stoecke.length === 3 && !fertig) l.push(A('mini', 'Rosen aufstecken')); if (T.stoecke.length && z.fest.akt > 1 && (fertig || z.fest.akt === 3)) l.push(A('schieben', fertig ? 'Mit der Torte los!' : 'Unfertig losschieben')); return l;
    }
    case 'messer': return !h ? (!T.geschnitten && !messerDa(z) ? [A('nehmen', 'Tortenmesser nehmen')] : []) : h.art === 'tortenmesser' ? [A('zurueck', 'Zurücklegen')] : [];
    case 'tortenplatz': {
      if (besetzt) return []; if (h?.art === 'rolltisch') return [A('abstellen', 'Torte hinstellen')]; if (T.wo !== 'platz') return [];
      if (T.geschnitten) return T.rest.length && (!h || (h.art === 'gold' && (tortig(h) || !h.teile.length) && h.teile.length < F.aufsTablett)) ? [A('nehmen', 'Tortenstücke aufs Tablett')] : [];
      if (h && h.art !== 'tortenmesser') return []; const offen = T.luecken.some((l) => !l.zu), zeigt = sichtbar(z).length > 0, l = [];
      if (offen) { l.push(A('drehen', 'Torte drehen')); if (T.reserve > 0) l.push(A('rose', 'Rose vor die Lücke stecken')); }
      if (h) l[zeigt ? 'push' : 'unshift'](A('mini', 'Anschneiden')); return l;
    }
    case 'muell': return h?.art === 'gold' && h.teile.length ? [A('leeren', 'Tablett leeren')] : h?.art === 'stock' ? [A('wegwerfen', 'Wegwerfen')] : null;
    case 'teller': case 'spuele': return [];
  }
  return null;
}

/** Für kueche.js (bTun): führt aus, was festAktionen anbietet. true: erledigt */
export function festTun(k, s, id, was, fertig) {
  const z = k.z, F = datenVon(z.ort).FEST, T = z.torte, h = s.hand, st = STATIONEN[id], g = z.gef[id];
  if (!st) {
    const nr = id.slice(2);
    // Vom Boden: Häppchen kommen dreckig zurück aufs Tablett (oder in die Tasche); ein Tortenstück liegt auf seinem Tellerchen, das isst noch jemand
    if (id[0] === 'b' && was === 'aufheben') { const b = z.boden[nr], d = b?.ding; if (d?.art === 'happen') { const i = [0, 1, 2, 3, 4, 5].find((x) => !h?.teile.some((p) => p.i === x)) ?? 0; if (h) h.teile.push(d.t ? { i, t: true, a: d.a ?? 1, d: 1 } : { i, s: d.s ?? null, gut: false, d: 1 }); else if (d.t) s.hand = { art: 'gold', teile: [{ i, t: true, a: d.a ?? 1, d: 1 }] }; delete z.boden[nr]; k.neu('boden/' + nr); fertig('nimmt'); return true; } if (d?.art === 'rolltisch') { s.hand = d; T.wo = 'hand'; delete z.boden[nr]; k.neu('boden/' + nr); k.neu('torte'); fertig('nimmt'); return true; } return false; }
    if (id[0] === 'g' && was === 'anbieten') { const gast = z.gaeste[nr]; if (gast && Math.hypot(gast.x - s.x, gast.z - s.z) < 1.5) geben(k, s, gast); return true; }
    return false;
  }
  switch (st.art + ':' + was) {
    case 'blech:nehmen': s.hand = { art: 'gold', teile: boeden(F, []) }; fertig('nimmt'); return true;
    case 'blech:fuellen': h.teile = boeden(F, h.teile); fertig('legt'); return true;
    case 'blech:zurueck': s.hand = null; fertig('legt'); return true;
    case 'beleg:abstellen': g.da = true; g.happen = h.teile; s.hand = null; fertig('legt'); return true;
    case 'beleg:hand': g.da = true; g.happen = h.teile; s.hand = null; fertig('legt'); k.bMini(s, { z: id, an: true }); return true;      // hinstellen und gleich belegen
    case 'beleg:belegen': if (s.tut?.je) { s.tut.bis = R3(z.t); return true; } if (h && !g.da) { g.da = true; g.happen = h.teile; s.hand = null; } g.wer = s.id; beschaeftigt(k, s, 'belegen', id, F.rasch.je, F.rasch.je); fertig('legt'); return true;
    case 'beleg:nehmen': s.hand = { art: 'gold', teile: g.happen }; g.da = false; g.happen = []; g.klecks = 0; fertig('nimmt'); return true;
    case 'kiste:nehmen': s.hand = { art: 'stock', gr: st.gr }; fertig('nimmt'); return true;
    case 'torte:schieben': s.hand = { art: 'rolltisch' }; T.wo = 'hand'; k.neu('torte'); fertig('nimmt'); if (!torteFertig(z)) k.melden('Die Torte ist nicht fertig. Das wird die Braut merken.', 'warnung'); return true;
    case 'torte:abstellen': s.hand = null; T.wo = 'k'; k.neu('torte'); fertig('legt'); return true;
    case 'messer:nehmen': s.hand = { art: 'tortenmesser' }; fertig('nimmt'); return true;
    case 'messer:zurueck': s.hand = null; fertig('legt'); return true;
    case 'tortenplatz:abstellen': s.hand = null; T.wo = 'platz'; k.neu('torte'); fertig('legt'); k.ereignis('torteDa', { wer: s.id }); return true;
    case 'tortenplatz:drehen': T.dreh = R3(winkel(T.dreh + Math.PI / 2)); k.neu('torte'); fertig('legt'); return true;
    case 'tortenplatz:rose': { const l = sichtbar(z)[0] || T.luecken.find((x) => !x.zu); if (!l || T.reserve < 1) return true; l.zu = true; T.reserve--; k.neu('torte'); fertig('rose'); return true; }
    case 'tortenplatz:nehmen': { const t = h || { art: 'gold', teile: [] }; while (T.rest.length && t.teile.length < F.aufsTablett) { const p = T.rest.shift(); t.teile.push({ i: [0, 1, 2, 3, 4, 5].find((i) => !t.teile.some((q) => q.i === i)), t: true, a: p.a }); } s.hand = t; k.neu('torte'); fertig('nimmt'); return true; }
    case 'muell:leeren': h.teile = []; fertig('muell'); return true;
    case 'muell:wegwerfen': s.hand = null; fertig('muell'); return true;
  }
  return false;
}

/** Für flink.js: Belegen mit einem Druck, ein Boden nach dem andern, ungefähr in die Mitte. true: Es geht weiter. Sind alle belegt, hat man das Tablett wieder in der Hand, ausser die Hände sind voll: Dann bleibt es stehen */
export function festBelegt(k, s, id) {
  const g = k.z.gef[id], F = datenVon(k.z.ort).FEST, p = g.happen.find((x) => x.s == null), w = k.r() * TAU, d = k.r() * F.rasch.weit; k.neu('gef/' + id);
  if (p) { Object.assign(p, { s: p.i % 3, dx: R3(Math.cos(w) * d), dz: R3(Math.sin(w) * d), gut: d <= F.genau }); k.zaehle(s.id, 'belegt'); k.ereignis('belegt', { z: id, wer: s.id, i: p.i, gut: p.gut }); if (g.happen.some((x) => x.s == null)) return true; }
  if (!s.hand) { s.hand = { art: 'gold', teile: g.happen }; Object.assign(g, { da: false, happen: [], klecks: 0 }); } return false;
}

/** Ein Gast nimmt das vorderste Stück vom Tablett: Häppchen oder Torte */
function geben(k, s, g) {
  const z = k.z, F = datenVon(z.ort).FEST, S = F.sagt, h = s.hand, T = z.torte; if (h?.art !== 'gold' || !h.teile.length || !g.will || (g.will === 'torte') !== tortig(h)) return false;
  // Die Brautmutter sucht sich das schönste aus; alle anderen nehmen das vorderste
  const mutter = g.rolle === 'mutter', note = (x) => (x.t ? 0 : x.s == null ? 3 : x.d ? 2 : x.gut ? 0 : 1), p = h.teile.splice(mutter ? h.teile.indexOf(h.teile.slice().sort((a, b) => note(a) - note(b))[0]) : 0, 1)[0]; let geld = 0, text; g.will = null; g.greift = 0; g.geduld = g.geduldMax; k.neu('sp/' + s.id); k.neu('gaeste/' + g.id); k.zahlen.bedient++; k.zaehle(s.id, 'serviert');
  if (p.t) {
    const klein = p.a < F.klein, gross = p.a > F.gross, schoen = Math.abs(p.a - 1) <= F.gleich; g.hat = true; geld = klein ? F.stueckKlein : F.stueck + (schoen ? F.stueckSchoen : 0); if (schoen) k.zahlen.trinkgeld += F.stueckSchoen;
    text = k.wahl(klein ? S.stueckKlein : gross ? S.stueckGross : g.rolle === 'braut' ? S.stueckBraut : mutter ? S.stueckMutter : S.stueck);
    if (p.d) { const streng = mutter || g.rolle === 'braut'; text = k.wahl(streng ? S.stueckPfui : S.stueckDreckig); if (streng) { k.zahlen.entdeckt++; k.stern(-1, `${g.name} sieht, dass das Tortenstück am Boden lag`); } else k.zahlen.vertuscht++; }
    if (!T.erstes) { T.erstes = true; k.neu('torte'); if (g.rolle === 'braut') k.stern(1, 'Das erste Stück für die Braut'); else { const m = Object.values(z.gaeste).find((x) => x.rolle === 'mutter'); if (m) k.sagt(m, k.wahl(S.erstes), 3.5); } }
  } else {
    z.fest.happen++; k.neu('fest'); g.ab = z.t + F.pause[0] + k.r() * (F.pause[1] - F.pause[0]);
    if (p.s == null) { text = k.wahl(mutter ? S.mutterPfui : S.nackt); if (mutter) k.stern(-1, 'Ein nackter Boden für die Brautmutter'); }
    else if (p.d) { if (mutter) { text = k.wahl(S.mutterPfui); k.zahlen.entdeckt++; k.stern(-1, 'Die Brautmutter weiss, wo das Häppchen lag'); } else { text = k.wahl(S.dreckig); geld = F.preis; k.zahlen.vertuscht++; } }
    else { geld = F.preis + (p.gut ? F.schoen : 0); if (p.gut) k.zahlen.trinkgeld += F.schoen; text = k.wahl(p.gut ? (mutter ? S.mutterGut : S.nimmt) : mutter ? S.mutterSchief : S.schief); }
  }
  if (z.phase !== 'abend') return true; k.sagt(g, text, 3.2); if (geld) { z.geld += geld; k.neu('geld'); k.ereignis('zahlt', { g: g.id, n: geld }); } k.ereignis('gereicht', { g: g.id, wer: s.id, torte: !!p.t }); return true;
}

/** Was vom Tablett fällt, liegt als einzelnes Häppchen (oder Tortenstück) am Boden */
function verlieren(k, s, n, wohin = null) {
  const z = k.z, h = s.hand; let da = 0; if (h?.art !== 'gold') return 0;
  for (; da < n && h.teile.length; da++) { const p = h.teile.pop(), w = wohin ?? k.r() * TAU, d = 0.35 + k.r() * 0.35, o = freihalten(s.raum, { x: s.x + Math.sin(w + da) * d, z: s.z + Math.cos(w + da) * d }, 0.1); k.aufBoden(s.raum, o.x, o.z, p.t ? { art: 'happen', s: null, t: 1, a: p.a } : { art: 'happen', s: p.s ?? null, t: 0 }); z.fest.boden++; }
  if (da) { k.neu('sp/' + s.id); k.neu('fest'); } return da;
}

/** Für kueche.js (fallen): Was aus der Hand zu Boden geht. true: erledigt */
export function festFallen(k, s, ding, x, z) {
  const T = k.z.torte, p = freihalten(s.raum, { x, z }, 0.2);
  if (ding.art === 'gold') { for (const t of ding.teile.splice(0)) { const w = k.r() * TAU, o = freihalten(s.raum, { x: p.x + Math.sin(w) * 0.4, z: p.z + Math.cos(w) * 0.4 }, 0.1); k.aufBoden(s.raum, o.x, o.z, t.t ? { art: 'happen', s: null, t: 1, a: t.a } : { art: 'happen', s: t.s ?? null, t: 0 }); k.z.fest.boden++; } k.neu('fest'); k.aufBoden(s.raum, p.x, p.z, ding); k.ereignis('klirr', { raum: s.raum }); return true; }
  if (ding.art === 'rolltisch') { const o = freihalten(s.raum, { x, z }, 0.45); k.aufBoden(s.raum, o.x, o.z, ding); T.wo = 'boden'; k.neu('torte'); return true; }
  if (ding.art === 'stock') ding.d = 1;      // er hat eine Delle, aufsetzen kann man ihn trotzdem (sieht ja keiner)
  return false;
}

/** Für kueche.js (befehl): Nachrichten des Fests ({ t: 'fest', a }). Den Rolltisch wirft man nicht: Er bleibt stehen, wo man ihn loslässt. true: erledigt */
export function festBefehl(k, s, m) {
  const z = k.z, F = datenVon(z.ort).FEST, T = z.torte, h = s.hand; if (!T) return false;
  if (m.t === 'wurf' && h?.art === 'rolltisch') { if (!s.mini && !(s.liegt > 0) && !s.traeger) { s.hand = null; k.neu('sp/' + s.id); festFallen(k, s, h, s.x + Math.sin(s.w) * 0.55, s.z + Math.cos(s.w) * 0.55); } return true; }
  if (m.t !== 'fest') return false; if (z.phase !== 'abend') return true;
  const art = STATIONEN[s.mini]?.art, g = z.gef[s.mini], zahl = (x) => Number.isFinite(x);
  switch (m.a) {
    case 'belegt': {      // Belegen: Der Belag fiel so weit neben die Mitte des Bodens (dx, dz)
      if (art !== 'beleg' || !zahl(m.dx) || !zahl(m.dz)) break; const p = g.happen.find((x) => x.i === m.i && x.s == null), d = Math.hypot(m.dx, m.dz); if (!p) break;
      if (d > F.daneben) { g.klecks = Math.min(9, (g.klecks || 0) + 1); k.ereignis('daneben', { wer: s.id, z: s.mini }); } else { p.s = klemm(Math.floor(+m.s) || 0, 0, 2); p.dx = R3(m.dx); p.dz = R3(m.dz); p.gut = d <= F.genau; k.zaehle(s.id, 'belegt'); }
      k.neu('gef/' + s.mini); break;
    }
    case 'gesetzt': {      // Torte: Der Stock wurde so weit neben der Mitte abgesetzt
      if (art !== 'torte' || h?.art !== 'stock' || h.hin || h.gr !== T.stoecke.length || T.wo !== 'k' || !zahl(m.dx) || !zahl(m.dz)) break;
      if (Math.hypot(m.dx, m.dz) > F.versatz) { k.ereignis('abgerutscht', { wer: s.id, z: s.mini }); break; }
      T.stoecke.push({ gr: h.gr, dx: R3(m.dx), dz: R3(m.dz), d: h.d ? 1 : 0 }); s.hand = null; k.neu('sp/' + s.id); k.neu('torte'); k.ereignis('gesetzt', { wer: s.id, z: s.mini }); break;
    }
    case 'rose': if (art !== 'torte' || T.stoecke.length < 3 || T.rosen.length >= F.rosen || !zahl(m.w)) break; T.rosen.push({ st: klemm(Math.floor(+m.st) || 0, 0, 2), w: R3(winkel(m.w)) }); k.neu('torte'); k.ereignis('rose', { wer: s.id, z: s.mini }); break;
    case 'schnitt': {      // Anschneiden: ein Schnitt von der Mitte zum Rand, im Winkel w
      if (art !== 'tortenplatz' || !T.urteil || T.geschnitten || !zahl(m.w)) break; const w = R3(winkel(m.w)); if (T.schnitte.some((x) => bogen(x, w) < F.schnittMin)) { k.ereignis('abgerutscht', { wer: s.id, z: s.mini }); break; }
      T.schnitte.push(w); k.ereignis('schnitt', { wer: s.id, z: s.mini }); if (T.schnitte.length >= T.n) anschneiden(k, s); k.neu('torte'); break;
    }
    case 'gerutscht': if (h?.art === 'gold' && h.teile.length && !s.mini && k.uhr - (s.rutschte ?? -9) > 0.25) { s.rutschte = k.uhr; if (verlieren(k, s, 1, zahl(m.w) ? m.w : null)) k.ereignis('gerutscht', { wer: s.id, raum: s.raum }); } break;
    case 'gekippt': {      // die Torte hat zu sehr gewackelt: Der oberste Stock liegt am Boden
      if (h?.art !== 'rolltisch' || T.stoecke.length < 2 || k.uhr - (s.kippte ?? -9) < 2) break; s.kippte = k.uhr; const st = T.stoecke.pop(), nr = T.stoecke.length, w = zahl(m.w) ? m.w : k.r() * TAU, o = freihalten(s.raum, { x: s.x + Math.sin(w) * 0.75, z: s.z + Math.cos(w) * 0.75 }, 0.2);
      T.rosen = T.rosen.filter((r) => r.st !== nr); T.gefallen++; k.aufBoden(s.raum, o.x, o.z, { art: 'stock', gr: st.gr, hin: true }); k.neu('torte'); k.ereignis('gekippt', { wer: s.id, raum: s.raum }); k.stern(-1, 'Ein Tortenstock liegt am Boden'); break;
    }
  }
  return true;
}
/** Alle Schnitte sind gesetzt: Daraus werden die Stücke (a: Grösse im Verhältnis zum gerechten Stück) */
function anschneiden(k, s) {
  const z = k.z, F = datenVon(z.ort).FEST, T = z.torte, l = T.schnitte.slice().sort((a, b) => a - b), mass = TAU / l.length;
  T.rest = l.map((w, i) => ({ a: R3(((i + 1 < l.length ? l[i + 1] : l[0] + TAU) - w) / mass) })); T.krumm = T.rest.filter((p) => Math.abs(p.a - 1) > F.gleich).length; T.geschnitten = true;
  if (s.hand?.art === 'tortenmesser') { s.hand = null; k.neu('sp/' + s.id); } for (const g of esser(z)) { g.will = 'torte'; g.geduld = g.geduldMax = F.geduldTorte; k.neu('gaeste/' + g.id); }
  k.ereignis('angeschnitten', { wer: s.id, krumm: T.krumm, n: l.length }); k.melden(T.krumm ? `Angeschnitten: ${l.length - T.krumm} von ${l.length} Stücken sind gleich gross. Das erste Stück gehört der Braut!` : 'Angeschnitten, und alle Stücke gleich gross! Das erste gehört der Braut.', T.krumm > l.length / 2 ? 'warnung' : 'gut');
}

// ---------- Der Ablauf ----------
/** Für kueche.js (schritt): Akte, Gäste, Tanzpaare, Brautmutter, Noldi */
export function festSchritt(k, dt) {
  const z = k.z, D = datenVon(z.ort), F = D.FEST, S = F.sagt, P = PLAN.FEST, f = z.fest, T = z.torte, t = z.t, n = k.leute; if (!f) return;
  const gaeste = Object.values(z.gaeste).filter((g) => g.rolle && g.zustand !== 'geht'), da = (g) => !g.traeger && !g.fliegt && !(g.liegt > 0), wer = (rolle) => gaeste.find((g) => g.rolle === rolle);
  const koeche = k.koeche.filter((s) => s.raum === 's' && !(s.liegt > 0) && !s.traeger && !s.fliegt), braeutigam = wer('braeutigam'), braut = wer('braut'), mutter = wer('mutter'), noldi = wer('noldi');
  const gehe = (g, x, zz, tempo = g.tempo) => { const dx = x - g.x, dz = zz - g.z, d = Math.hypot(dx, dz); if (d < 0.06) { g.g = 0; return true; } const v = Math.min(d, tempo * dt); g.x = R3(g.x + (dx / d) * v); g.z = R3(g.z + (dz / d) * v); g.g = 1; drehe(g, Math.atan2(dx, dz)); return false; };
  const drehe = (g, w) => { const u = ((w - g.w + Math.PI * 3) % TAU + TAU) % TAU - Math.PI; g.w = R3(g.w + u * Math.min(1, dt * 6)); }, schau = (g, x, zz) => drehe(g, Math.atan2(x - g.x, zz - g.z));

  // Ist der Koch mit dem Rolltisch verschwunden (Verbindung weg), steht die Torte wieder in der Küche
  if (T.wo === 'hand' && !Object.values(z.sp).some((s) => s.hand?.art === 'rolltisch')) { T.wo = 'k'; k.neu('torte'); }
  // Kommt jemand mitten im Fest dazu, legt die Küche ihm sonst einen Teller auf den Stapel: Hier gibt es keine
  if (z.stapel) { z.stapel = 0; k.neu('stapel'); }
  if (f.akt === 4) { rechnungSchritt(k, dt); const g = z.gaeste[z.rechnung.wer]; if (g.feil && !g.traeger && !g.fliegt) feilSchritt(k, g, dt); if (f.aus && t >= f.aus) festEnde(k); return; }

  // Akte
  if (f.akt === 1 && !f.gesagt && t > 1.5) { f.gesagt = 1; k.melden('Erster Akt, der Apéro: Häppchen belegen und mit dem Goldtablett hinaus zu den Gästen. Wer spurtet oder Haken schlägt, verliert den Lachs.', 'info'); }
  if (f.akt === 1 && t >= F.akt[0]) { f.akt = 2; f.redeAb = t + 2; k.neu('fest'); for (const g of gaeste) if (g.will) { g.will = null; g.geduld = g.geduldMax; k.neu('gaeste/' + g.id); } k.ereignis('akt', { n: 2 }); k.melden(`Zweiter Akt: Der Bräutigam hält seine Rede. In ${Math.round(F.akt[1] - F.akt[0])} Sekunden soll die Torte im Festzelt stehen: drei Stöcke aus den Kühlkisten, ${F.rosen} Rosen.`, 'warnung'); }
  if (f.akt === 2) {
    if (t >= (f.redeAb || 0) && braeutigam && f.rede < S.rede.length - 1) { k.sagt(braeutigam, S.rede[f.rede++], 5); f.redeAb = t + (F.akt[1] - F.akt[0] - 8) / (S.rede.length - 1); if (f.rede % 2 === 0) { const g = k.wahl(gaeste.filter((x) => x.zustand === 'apero')); if (g) k.sagt(g, k.wahl(S.hoert), 2.2); } }
    if (!f.warnte && t >= F.akt[1] - 30) { f.warnte = 1; if (T.wo !== 'platz') k.melden('Noch 30 Sekunden bis zum Einzug der Torte!', 'warnung'); }
    if (t >= F.akt[1] || T.wo === 'platz') { f.akt = 3; k.neu('fest'); k.ereignis('akt', { n: 3 }); if (braeutigam) k.sagt(braeutigam, T.wo === 'platz' ? k.wahl(S.redeAus) : S.rede.at(-1), 4); if (T.wo !== 'platz') k.melden('Dritter Akt, der Einzug: mit der Torte ins Festzelt. Sachte über Kabel und Parkettkanten, und Achtung vor den Tanzpaaren!', 'warnung'); }
  }
  if (f.akt === 3 && T.wo !== 'platz' && !f.stand && f.spaet < F.spaetMal && t >= F.akt[1] + F.spaet * (f.spaet + 1)) { f.spaet++; k.neu('fest'); if (braeutigam) k.sagt(braeutigam, S.hinhalten[(f.spaet - 1) % S.hinhalten.length], 5); k.stern(-1, 'Die Torte lässt auf sich warten'); if (z.phase !== 'abend') return; }
  if (T.wo === 'platz' && !f.stand) { f.stand = R3(t); f.naschAb = t + 3; k.neu('fest'); k.melden('Die Torte steht! Nur das Tortenmesser liegt noch in der Küche. Und Noldi schleicht schon um die Torte: Bleibt jemand bei ihr, traut er sich nicht.', 'warnung'); }

  // Die Braut schaut hin, sobald jemand das Messer ansetzt
  if (T.wo === 'platz' && !T.urteil && k.koeche.some((s) => s.mini === 'tortenplatz')) {
    const luecke = braut ? sichtbar(z).length : 0, kahl = T.rosen.length < F.rosen / 2, klein = T.stoecke.length < 3; T.urteil = luecke ? 'luecke' : 'gut'; k.neu('torte');
    if (luecke) { k.zahlen.entdeckt++; if (braut) { k.sagt(braut, k.wahl(S.brautLuecke), 4); k.ereignis('entsetzt', { g: braut.id }); } if (mutter) k.sagt(mutter, k.wahl(S.mutterLuecke), 4.5); k.stern(-2, 'Die Braut sieht die Lücke in der Torte'); }
    else { if (T.luecken.length) { k.zahlen.vertuscht += T.luecken.length; k.melden('Die Braut merkt nichts von der Lücke. Noldi schweigt.', 'gut'); } if (braut) k.sagt(braut, k.wahl(klein ? S.brautStock : kahl ? S.brautKahl : S.brautGut), 4); if (!klein && !kahl) k.stern(1, T.luecken.length ? 'Die Lücke bleibt geheim' : 'Die Torte ist makellos'); }
    if (z.phase !== 'abend') return;
  }

  // Hunger und Geduld
  const hungrig = gaeste.filter((g) => g.will === 'happen').length; let neue = 0;
  for (const g of gaeste) {
    if (!da(g)) continue;
    if (f.akt === 1 && !g.will && t >= g.ab && t < F.akt[0] - 12 && hungrig + neue < F.hungrig[n] && (g.zustand === 'apero' || g.rolle === 'mutter')) { neue++; g.will = 'happen'; g.geduld = g.geduldMax = F.geduld; k.neu('gaeste/' + g.id); if (g.rolle !== 'mutter') k.sagt(g, k.wahl(S.ruft), 2.6); }
    if (g.will) { g.geduld -= dt; if (g.geduld <= 0) { const torte = g.will === 'torte'; g.will = null; g.geduld = g.geduldMax; g.ab = t + F.pause[1]; k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(torte ? S.ohne : S.hungrig), 3.5); k.zahlen.gegangen++; if (torte) { g.torte = false; f.ohne++; } if (torte || (f.aperoMinus || 0) < F.aperoHoechstens) { if (!torte) f.aperoMinus = (f.aperoMinus || 0) + 1; k.stern(-1, torte ? `${g.name} bekommt keine Torte` : `${g.name} wartet vergeblich auf ein Häppchen`); } if (z.phase !== 'abend') return; } }
  }
  // Wer ein Tablett in Reichweite hat, greift zu. Im Spurt bedient man niemanden
  for (const s of koeche) {
    const h = s.hand; if (h?.art !== 'gold' || !h.teile.length || s.g === 2 || s.mini) continue; const was = tortig(h) ? 'torte' : 'happen'; let best = null, bd = F.nah;
    for (const g of gaeste) { if (!da(g)) continue; const d = Math.hypot(g.x - s.x, g.z - s.z); if (g.will === was && d < bd) { bd = d; best = g; } else if (g.greift && d > F.nah) g.greift = 0; }
    if (best && (best.greift = (best.greift || 0) + dt) >= F.zoegert) { geben(k, s, best); if (z.phase !== 'abend') return; }
    if (noldi && da(noldi) && was === 'happen' && f.akt === 1 && t >= noldi.ab && Math.hypot(noldi.x - s.x, noldi.z - s.z) < F.nah * 0.85) { noldi.ab = t + F.noldiPause; const m = Math.min(F.noldi, h.teile.length); h.teile.splice(0, m); k.neu('sp/' + s.id); k.sagt(noldi, k.wahl(S.noldi), 3); k.ereignis('stibitzt', { g: noldi.id, wer: s.id, n: m }); }
  }

  // Tanzpaare: Sie drehen sich über das Parkett und wirbeln herum, wer ihnen zu nahe kommt. Während der Rede stehen sie still
  const tanzen = f.akt !== 2, [x0, z0, x1, z1] = P.tanz, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, W = F.wirbel;
  f.paare.forEach((p, i) => {
    const a = z.gaeste[p.a], b = z.gaeste[p.b]; if (!a || !b || !a.rolle || !b.rolle || !da(a) || !da(b)) return; const brautpaar = i === 0, zurTorte = brautpaar && T.wo === 'platz';
    if (zurTorte) { a.zustand = b.zustand = 'apero'; if (gehe(a, P.braut[0], P.braut[1], 1.1)) schau(a, T.urteil ? P.platz[0] : b.x, T.urteil ? P.platz[1] : b.z); if (gehe(b, P.braeutigam[0], P.braeutigam[1], 1.1)) schau(b, T.urteil ? P.platz[0] : a.x, T.urteil ? P.platz[1] : a.z); return; }      // die Braut plaudert mit dem Bräutigam und schaut erst zur Torte, wenn angeschnitten wird
    if (f.akt === 2 && brautpaar) { a.zustand = b.zustand = 'apero'; if (gehe(b, P.bogen[0], P.bogen[1], 1.1)) schau(b, 0, 3); if (gehe(a, P.bogen[0] - 0.7, P.bogen[1] + 0.1, 1.1)) schau(a, 0, 3); return; }
    if (!tanzen) { a.zustand = b.zustand = 'apero'; a.g = b.g = 0; schau(a, P.bogen[0], P.bogen[1]); schau(b, P.bogen[0], P.bogen[1]); return; }
    const u = t + i * 7, cx = mx + Math.sin(u * p.wx + p.px) * (x1 - mx - 0.65) * p.ax, cz = mz + Math.sin(u * p.wz + p.pz) * (z1 - mz - 0.6) * (0.6 + p.az * 0.5), w = u * p.wr, ex = cx + Math.sin(w) * 0.27, ez = cz + Math.cos(w) * 0.27, gx = cx - Math.sin(w) * 0.27, gz = cz - Math.cos(w) * 0.27;
    if (a.zustand !== 'tanzt' || b.zustand !== 'tanzt') { const ea = gehe(a, ex, ez, 1.3), eb = gehe(b, gx, gz, 1.3); if (ea && eb) { a.zustand = b.zustand = 'tanzt'; k.neu('gaeste/' + a.id); k.neu('gaeste/' + b.id); } return; }      // zuerst zurück aufs Parkett
    a.x = R3(ex); a.z = R3(ez); b.x = R3(gx); b.z = R3(gz); a.w = R3(w + Math.PI); b.w = R3(w); a.g = b.g = 0;
    for (const s of koeche) if (Math.hypot(s.x - cx, s.z - cz) < W.r && k.uhr - (s.wirbelt ?? -9) > W.pause) { s.wirbelt = k.uhr; const weg = Math.atan2(s.x - cx, s.z - cz); k.zaehle(s.id, 'gewirbelt'); k.sagt(a, k.wahl(S.wirbel), 2.6); const los = verlieren(k, s, W.weg, weg); k.ereignis('wirbel', { wer: s.id, g: a.id, x: R3(cx), z: R3(cz), los, raum: 's' }); }
  });

  // Die stehenden Gäste: an ihrem Platz, dem zugewandt, was gerade los ist
  for (const g of gaeste) { if (g.zustand !== 'apero' || !g.platz || !da(g)) continue; const s = g.will && koeche.length ? koeche.reduce((a, b) => (Math.hypot(a.x - g.x, a.z - g.z) < Math.hypot(b.x - g.x, b.z - g.z) ? a : b)) : null; if (gehe(g, g.platz[0], g.platz[1])) { if (s) schau(g, s.x, s.z); else if (f.akt === 2) schau(g, P.bogen[0], P.bogen[1]); else if (f.stand) schau(g, P.platz[0], P.platz[1]); else schau(g, mx, mz); } }

  // Die Brautmutter macht ihre Runde und findet, was am Boden liegt. Wer draufsteht, deckt es zu
  if (mutter && da(mutter)) {
    const R = F.rosmarie;
    if (f.akt === 2) { if (gehe(mutter, P.bogen[0] + 1.15, P.bogen[1] + 0.5)) schau(mutter, P.bogen[0], P.bogen[1]); }
    else if (f.stand) { if (gehe(mutter, P.mutter[0], P.mutter[1])) schau(mutter, P.platz[0], P.platz[1]); }
    else if (mutter.halt > 0) { mutter.halt -= dt; mutter.g = 0; if (mutter.will && koeche[0]) schau(mutter, koeche[0].x, koeche[0].z); }
    else { const p = P.runde[mutter.nr % P.runde.length]; if (gehe(mutter, p[0], p[1])) { mutter.nr = (mutter.nr + 1) % P.runde.length; mutter.halt = R.halt; if (k.r() < 0.3 && !mutter.will) k.sagt(mutter, k.wahl(S.mutterRunde), 3); } }
    if (!f.stand || !T.geschnitten) for (const b of Object.values(z.boden)) {
      if (b.raum !== 's' || !['happen', 'stock'].includes(b.ding.art) || Math.hypot(b.x - mutter.x, b.z - mutter.z) > R.sieht) continue;
      if (koeche.some((s) => Math.hypot(s.x - b.x, s.z - b.z) < 0.6)) { if (t - (f.gedeckt ?? -99) > 12) { f.gedeckt = R3(t); k.melden('Gut gedeckt! Die Brautmutter sieht nur deine Schuhe.', 'gut'); } continue; }
      delete z.boden[b.id]; k.neu('boden/' + b.id); k.zahlen.entdeckt++; k.sagt(mutter, b.ding.art === 'stock' ? 'Da liegt ein TORTENSTOCK am Boden!' : k.wahl(S.mutterBoden), 4); mutter.halt = 1.5; k.stern(-1, b.ding.art === 'stock' ? 'Die Brautmutter findet den Tortenstock' : 'Die Brautmutter findet ein Häppchen am Boden'); if (z.phase !== 'abend') return; break;
    }
  }

  // Noldi: streunt herum, stibitzt vom Tablett, und nascht an der Torte, wenn niemand bei ihr ist
  if (noldi && da(noldi)) {
    const bewacht = k.koeche.some((s) => s.raum === 's' && Math.hypot(s.x - P.platz[0], s.z - P.platz[1]) < F.wache), [px, pz] = P.platz;
    if (f.stand && !T.geschnitten) {
      const w = Math.atan2(P.braut[0] - px, P.braut[1] - pz) + Math.sin(t * 0.23) * 0.9, r = bewacht ? 1.75 : 0.72, an = gehe(noldi, px + Math.sin(w) * r, pz + Math.cos(w) * r, bewacht ? 1.5 : 0.8); schau(noldi, px, pz);
      if (t > (noldi.sagtAb || 0) && T.luecken.length < F.bisse) { noldi.sagtAb = t + 7 + k.r() * 4; k.sagt(noldi, k.wahl(S.noldiTorte), 2.8); }
      if (bewacht || !an) f.frei = Math.max(0, f.frei - dt * 2); else if (t >= f.naschAb && T.luecken.length < F.bisse && !T.urteil) { f.frei += dt; if (f.frei >= F.nascht * (k.koeche.length > 1 ? 1 : F.alleinNascht)) { f.frei = 0; f.naschAb = t + F.naschPause; T.luecken.push({ w: R3(winkel(Math.atan2(noldi.x - px, noldi.z - pz) - T.dreh)), zu: false }); k.neu('torte'); k.sagt(noldi, k.wahl(S.noldiNascht), 3.5); k.ereignis('nascht', { g: noldi.id }); k.melden(T.luecken.length > 1 ? 'Noldi hat schon wieder genascht!' : 'Noldi hat genascht! Die Braut darf die Lücke nicht sehen: die Torte drehen oder eine Rose davorstecken.', 'warnung'); } }
    } else if (f.akt === 2) { if (gehe(noldi, P.bogen[0] - 1.6, P.bogen[1] + 0.9)) schau(noldi, P.bogen[0], P.bogen[1]); }
    else { if (!noldi.hin || t >= noldi.bis || gehe(noldi, noldi.hin[0], noldi.hin[1])) { if (!noldi.hin || t >= noldi.bis) { const p = k.wahl(P.stehen), o = freihalten('s', { x: p[0] + (k.r() - 0.5) * 1.4, z: p[1] + (k.r() - 0.5) * 1.4 }, 0.25); noldi.hin = [R3(o.x), R3(o.z)]; noldi.bis = t + 5 + k.r() * 5; } } }
  }

  // Das Ende: Alle haben ihre Torte (oder keine mehr zu erwarten), oder die Zeit ist um
  if (T.geschnitten && !f.aus) {
    const offen = esser(z).filter((g) => g.will === 'torte'), unterwegs = k.koeche.some((s) => tortig(s.hand)) || Object.values(z.boden).some((b) => b.ding.art === 'happen' && b.ding.t), aus = !T.rest.length && !unterwegs;
    if (aus && offen.length) { for (const g of offen) { g.will = null; g.torte = false; g.geduld = g.geduldMax; k.neu('gaeste/' + g.id); } f.ohne += offen.length; k.zahlen.gegangen += offen.length; k.sagt(offen[0], k.wahl(S.ohne), 4); k.stern(-Math.min(3, offen.length), `Die Torte reicht nicht: ${offen.length} ${offen.length > 1 ? 'Gäste gehen' : 'Gast geht'} leer aus`); if (z.phase !== 'abend') return; }
    if (!offen.length || aus) { for (const g of gaeste.filter((x) => x.zustand === 'apero').slice(0, 3)) k.sagt(g, k.wahl(S.prost), 3); k.ereignis('prost', {}); if (esser(z).filter((g) => g.hat).length > f.ohne && rechnungAuf(k, f.ohne ? F.rechnung.halb : 1)) return; f.aus = R3(t + F.ende); k.neu('fest'); }
  }
  if (!f.aus && t >= D.ABEND.dauer) { const ohne = esser(z).filter((g) => !g.hat).length; f.ohne += ohne; if (ohne) { k.stern(-Math.min(3, ohne), `${ohne} ${ohne > 1 ? 'Gäste gehen' : 'Gast geht'} ohne Torte heim`); if (z.phase !== 'abend') return; } if (esser(z).filter((g) => g.hat).length > ohne && rechnungAuf(k, F.rechnung.halb)) return; festEnde(k); return; }
  if (f.aus && t >= f.aus) festEnde(k);
}
function festEnde(k) {
  const z = k.z, F = datenVon(z.ort).FEST, f = z.fest, T = z.torte, alle = T.geschnitten && !f.ohne && esser(z).every((g) => g.hat);
  const B = z.rechnung; if (alle && !B) { z.geld += Math.round((F.pauschale * z.sterne) / datenVon(z.ort).STERNE); k.neu('geld'); }
  k.beenden(false); z.ende.zeile = festZeile(k); z.ende.fest = { happen: f.happen, torte: esser(z).filter((g) => g.hat).length, boden: f.boden, luecken: T.luecken.length, urteil: T.urteil, gefallen: T.gefallen, krumm: T.krumm, ohne: f.ohne, spaet: f.spaet, alle, rechnung: B && { preis: B.preis, summe: B.summe, posten: B.posten, um: B.um, von: B.von } }; k.neu('ende');
}
/** Die Schlagzeile im «Seeboten» */
export function festZeile(k) {
  const z = k.z, Z = datenVon(z.ort).FEST.zeilen, f = z.fest, T = z.torte;
  const B = z.rechnung; if (B?.um) return Z.polonaise(B.reihe.length); if (T.urteil === 'luecke') return Z.luecke; if (f.ohne > 1) return Z.ohne(f.ohne); if (T.gefallen) return Z.stock; if (T.urteil === 'gut' && T.luecken.length) return Z.vertuscht;
  if (f.boden >= 4) return Z.boden(f.boden); if (B?.posten.length > 4) return Z.rechnung(B.posten[1 + (B.posten.length % 3)]); if (f.spaet >= 2) return Z.spaet; if (T.geschnitten && T.krumm > T.n / 2) return Z.krumm; return T.urteil === 'gut' && z.sterne >= 8 ? Z.gut : Z.sonst;
}

// ---------- Hinweise ----------
/** Für hinweis.js: was als Nächstes sinnvoll ist. dazu(ziel, a, text, was) */
export function festAufgaben(z, sp, dazu, frei) {
  const F = datenVon(z.ort).FEST, T = z.torte, f = z.fest, h = sp.hand, akt = f.akt, gaeste = Object.values(z.gaeste), belege = Object.keys(STATIONEN).filter((id) => STATIONEN[id].art === 'beleg' && frei(id)), zeigt = T.wo === 'platz' && !T.geschnitten && sichtbar(z).length > 0;
  if (akt === 4) { const g = z.gaeste[z.rechnung.wer], q = g?.feil; if (q?.liegt) dazu('tortenplatz', 'wecken', 'Torte ins Gesicht: Dann wacht sie wieder auf', 'gast'); else if (q && !q.n) dazu('tortenplatz', 'klack', 'Zur Torte! Einen Posten dazuschreiben, bevor sie die Rechnung nimmt', 'gast'); return; }
  const boden = (art, wie) => Object.values(z.boden).find((b) => b.ding.art === art && (!wie || wie(b.ding))), luecke = () => dazu('tortenplatz', T.reserve > 0 ? 'rose' : 'drehen', T.reserve > 0 ? 'Eine Rose vor die Lücke stecken' : 'Die Torte drehen, bis die Braut die Lücke nicht sieht', 'torte');
  if (h?.art === 'rolltisch') { if (T.wo === 'hand' && !torteFertig(z) && akt < 3 && sp.raum === 'k') dazu('rolltisch', 'abstellen', 'Die Torte ist noch nicht fertig: zurück damit', 'torte'); dazu('tortenplatz', 'abstellen', 'Die Torte ins Festzelt: sachte über Kabel und Kanten', 'torte'); return; }
  if (h?.art === 'stock') { if (!h.hin && h.gr === T.stoecke.length && T.wo === 'k') dazu('rolltisch', 'mini', 'Den Stock auf die Torte setzen', 'torte'); else dazu('muell', 'wegwerfen', 'Dieser Stock ist hin: weg damit', 'weg'); return; }
  if (h?.art === 'tortenmesser') { if (T.geschnitten) dazu('messer', 'zurueck', 'Das Messer zurücklegen', 'weg'); else if (zeigt) luecke(); else dazu('tortenplatz', 'mini', 'Die Torte anschneiden', 'torte'); return; }
  if (h?.art === 'gold') {
    const will = (was) => gaeste.filter((g) => g.will === was && g.raum === 's').sort((a, b) => (was === 'torte' && !T.erstes ? (b.rolle === 'braut') - (a.rolle === 'braut') : 0) || a.geduld - b.geduld);
    { const b = Object.values(z.boden).find((x) => x.ding.art === 'happen' && x.ding.t && x.raum === sp.raum); if (b && (tortig(h) || !h.teile.length) && h.teile.length < F.aufsTablett) { dazu('b:' + b.id, 'aufheben', 'Das Tortenstück zurück aufs Tablett (sieht ja keiner)', 'weg'); if (!h.teile.length) return; } }
    if (tortig(h)) { for (const g of will('torte')) dazu('g:' + g.id, 'anbieten', `Ein Tortenstück für ${wem(g.name)}`, 'gast'); return; }
    if (!h.teile.length) { if (T.geschnitten && T.rest.length) dazu('tortenplatz', 'nehmen', 'Tortenstücke aufs Tablett', 'torte'); else if (akt === 1 && z.t < F.akt[0] - 25) dazu('blech', 'fuellen', 'Neue Böden vom Blechwagen', 'happen'); else dazu('blech', 'zurueck', 'Das Tablett zurück auf den Blechwagen', 'weg'); return; }
    if (akt > 1) { dazu('blech', 'zurueck', 'Der Apéro ist vorbei: Tablett zurück auf den Blechwagen', 'weg'); return; }
    if (h.teile.some((p) => p.s == null) && belege.some((id) => !z.gef[id].da)) { dazu(belege.find((id) => !z.gef[id].da), 'belegen', 'Die Häppchen belegen', 'happen'); return; }
    { const b = Object.values(z.boden).find((x) => x.ding.art === 'happen' && !x.ding.t && x.raum === sp.raum); if (b && h.teile.length < F.boeden) dazu('b:' + b.id, 'aufheben', sp.raum === 's' ? 'Aufheben, bevor es die Brautmutter sieht' : 'Das Häppchen aufheben', 'weg'); }
    for (const g of will('happen')) dazu('g:' + g.id, 'anbieten', `Häppchen für ${wem(g.name)}`, 'gast'); return;
  }
  if (h) return;
  { const b = boden('happen', (d) => d.t); if (b && b.raum === sp.raum) dazu('b:' + b.id, 'aufheben', 'Das Tortenstück aufheben (sieht ja keiner)', 'weg'); }
  { const b = boden('happen', (d) => !d.t); if (b && b.raum === sp.raum) dazu('b:' + b.id, 'aufheben', b.raum === 's' ? 'Aufheben, bevor es die Brautmutter sieht' : 'Das Häppchen aufheben', 'weg'); }
  const torte = () => {
    if (T.wo === 'boden') { const b = boden('rolltisch'); if (b) dazu('b:' + b.id, 'aufheben', 'Den Rolltisch weiterschieben', 'torte'); return; }
    if (T.wo === 'k') {
      const nr = T.stoecke.length; if (nr < 3) { const b = boden('stock', (d) => d.gr === nr && !d.hin); if (b) dazu('b:' + b.id, 'aufheben', 'Den Tortenstock aufheben (sieht ja keiner)', 'torte'); else dazu('kiste' + (nr + 1), 'nehmen', `Den ${STOCK[nr]} Tortenstock aus der Kühlkiste holen`, 'torte'); }
      else if (!torteFertig(z)) dazu('rolltisch', 'mini', `Rosen aufstecken (${T.rosen.length} von ${F.rosen})`, 'torte'); else if (akt >= 2) dazu('rolltisch', 'schieben', 'Mit der Torte ins Festzelt', 'torte');
      return;
    }
    if (T.wo !== 'platz') return;
    if (T.geschnitten) { if (T.rest.length) dazu('tortenplatz', 'nehmen', 'Tortenstücke aufs Tablett', 'torte'); return; }
    if (!messerDa(z)) dazu('messer', 'nehmen', 'Das Tortenmesser holen: Es liegt in der Küche', 'torte'); else { const b = boden('tortenmesser'); if (b) dazu('b:' + b.id, 'aufheben', 'Das Tortenmesser aufheben', 'torte'); }
    if (zeigt) luecke();
  };
  if (akt > 1) { torte(); return; }
  if (z.t < F.akt[0] - 14) { for (const id of belege) { const g = z.gef[id]; if (!g.da) continue; if (g.happen.some((p) => p.s == null)) dazu(id, 'belegen', 'Die Häppchen belegen', 'happen'); else dazu(id, 'nehmen', g.happen.length ? 'Mit dem Tablett hinaus zu den Gästen' : 'Das leere Tablett nehmen', 'happen'); } dazu('blech', 'nehmen', 'Ein Goldtablett mit Böden vom Blechwagen holen', 'happen'); }
  torte();      // wer im Apéro nichts zu tun hat, baut schon an der Torte
}
