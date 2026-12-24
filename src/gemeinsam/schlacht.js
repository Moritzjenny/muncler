// Essensschlacht (Version 28). Eine Regel trägt alles: Wer einen Gast trifft, bekommt es zurück. Und wer danebenwirft, hat den Nächsten am Hals.
// Zuerst geschieht nichts. Es klebt, es rutscht, er schaut. Dann sagt er ein Wort, nimmt es aus dem Gesicht, holt aus, und genau dieses Stück kommt zurück, mit jedem Mal schneller. Wer im richtigen Augenblick zugreift, fängt es und hat wieder etwas zum Werfen.
// Wer eben getroffen wurde, ist auf der Hut und duckt sich. Dann hat es der hinter ihm im Gesicht, und der weiss genau, wer schuld ist: der, der sich geduckt hat. So werden es immer mehr, die Musik wird immer schneller, und sind es genug, hört sie auf.
// Stille. Und der Würdigste im Saal sagt, was jetzt kommt. Eine Viertelminute lang wirft jeder nach jedem, dann ist es vorbei, alle rücken sich die Kleider zurecht, und niemand spricht je wieder davon.
// Nichts davon kostet einen Stern, Geld oder einen Gast. Es kostet Zeit, und was man gerade in der Hand hatte. Wer nie wirft, merkt fast nichts davon: Nur wer zu lange hungert, wirft manchmal selbst (ausHunger).
//
// Die Kueche ruft: getroffen (etwas trifft einen Gast), duckt (kurz davor), miterlebt (es landet neben ihm), haeltAn (solange läuft bei ihm nichts anderes), gastziel (Zielhilfe), bFangen, ausHunger (geduldig), inDieTuba (Chilbi), schlachtSchritt (jedes Bild), schlachtAufraeumen, schlachtZeile (Zeitung).
// Was ein Gast in der Hand oder im Gesicht hat, bleibt ein Flug in k.fluege (f.haelt: seine Kennung, oder 'tuba'). So geht nie etwas verloren, von dem es nur eines gibt. Geworfen fliegt es dieselbe feste Bahn wie bei «Das war Ada!» (schuld.js), hier mit f.schlacht; f.opfer: Es gilt einem andern Gast, f.kampf: Es gehört zur Schlacht und zerplatzt.
// Zustand: g.rache = { f, wem, tut, ab, dauer, n } mit tut: spaeter (er feilscht noch), starrt, holt; und z.schlacht = { stufe, an, ab, bis, ruft } mit an: still, los, aus. Wer wen im Auge hat, weiss nur die Kueche (k.schlacht).
// Ereignisse: gasttreffer, gefangen und wurf wie überall, dazu schlachtKlebt, schlachtHolt, schlachtDuckt, schlachtLeer (ins Leere gegriffen), schlachtStille, schlachtLos, schlachtPlatzt, schlachtErgibt, schlachtAus, schlachtVorbei, schlachtTuba, schlachtTubaVoll.
// Zahlen und Sprüche: SCHLACHT und SAALWURF in daten.js, an und aus mit regeln.schlacht. Im Bild: src/spiel/schlachtbild.js. Geprüft in test/schlacht.test.mjs
import { PLAN, STATIONEN, freihalten } from './grundriss.js';
import { datenVon, regeln } from './orte/index.js';
import { neuesStueck, SORTEN } from './form.js';
import { haeufeln } from './flink.js';
import { istKind, panik } from './feilschen.js';
import { nachJemandem } from './schuld.js';
import { haubeTrifft } from './haube.js';
import { brennt } from './brenner.js';
import { wurfziel } from './wurf.js';

const R3 = (x) => Math.round(x * 1000) / 1000, zahlen = (z) => datenVon(z.ort).SCHLACHT, spanne = (k, [a, b]) => a + k.r() * (b - a), eines = (k, l) => l[Math.floor(k.r() * l.length)];
const DA = ['ansteht', 'bestellen', 'wartet', 'schaut', 'isst', 'stamm', 'zurKasse', 'zumPlatz', 'zurueckgeben'];
const gilt = (z) => !!regeln(z.ort).schlacht;
/** Er hat gerade anderes im Kopf (er feilscht, hat etwas gefragt, hat einen Hummer an der Nase oder etwas auf dem Kopf): Dann kommt es später zurück, und in der Schlacht macht er nicht mit */
const beschaeftigt = (z, g) => !!(g.feil || g.entsetzt || g.gruss || g.nase > z.t || g.zustand === 'schaut');
const liegtDa = (p) => p.liegt > 0 || !!p.traeger || !!p.fliegt;
/** Macht er mit, wenn geworfen wird? (auch fürs Bild) */
export const kaempft = (z, g) => g.raum === 's' && DA.includes(g.zustand) && !beschaeftigt(z, g) && !liegtDa(g) && !g.dienst && !g.gafft;
const kaempfer = (k) => Object.values(k.z.gaeste).filter((g) => kaempft(k.z, g));
const haendeFrei = (s) => !s.hand && !s.mini && !liegtDa(s);
const weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const wemfall = (z, d) => (d.teile?.[0] ? datenVon(z.ort).ZUTATEN[d.teile[0].z].ein.replace(/^eine /, 'einer ').replace(/^ein(en)? /, 'einem ') : ({ teller: 'einem Teller', wein: 'einer Weinflasche', hummer: 'einem Hummer', loescher: 'einem Feuerlöscher', mopp: 'einem Mopp' }[d.art] || 'etwas Hartem'));

export function schlachtAufraeumen(k) { k.schlacht = { wach: new Map(), hin: new Map(), naechster: new Map(), koch: new Map(), treffer: new Map(), spur: new Map(), frei: 0, hungert: 0, anfang: null, mal: 0, vorrat: null, tuba: null, weiss: null }; k.z.schlacht = { stufe: 0 }; }
/** Solange er starrt, ausholt oder mitten in der Schlacht steht, läuft sonst nichts: weder seine Geduld noch sein Weg noch sein Essen */
export const haeltAn = (k, g) => (!!g.rache && g.rache.tut !== 'spaeter') || (!!k.z.schlacht?.an && kaempft(k.z, g));

// ---------- Es trifft ihn ----------
/** Geworfenes trifft einen Gast. Gilt die Regel hier nicht, prallt es an ihm ab, und er sagt etwas dazu. Sonst behält er es */
export function getroffen(k, f, g) {
  const z = k.z, P = zahlen(z), S = k.schlacht, d = f.ding, st = d.teile?.[0], voll = d.art === 'wein' && d.rest > 0, wer = f.schuld ? 'g:' + f.schuld : f.gast ? 'g:' + f.gast : f.von ? 'k:' + f.von : null, K = z.schlacht.an;
  if (st || voll) g.fleck = { art: voll ? 'wein' : st.z, bis: R3(z.t + datenVon(z.ort).STREICH.fleck) }; if (d.art === 'hummer') k.flughummer = g.name; if (!f.gast && f.von) k.zaehle(f.von, 'gasttreffer'); k.neu('gaeste/' + g.id);
  k.ereignis('gasttreffer', { g: g.id, wer: f.gast ? undefined : f.von, von: f.gast, geduckt: f.schuld, ding: d.art, wein: voll, zutat: st?.z, f: f.id, hund: f.hund, x: R3(f.x), y: R3(f.y), z: R3(f.z) });
  if (!gilt(z)) { abprallen(k, f, g); miterlebt(k, g, 'treffer', st ? 'stuecke' : voll ? 'wein' : d.art === 'hummer' ? 'hummer' : 'hart', d); return; }
  if (!S.wach.size && !K) S.anfang = { name: f.gast ? null : z.sp[f.von]?.name, was: wemfall(z, d), gast: g.name };
  if (K === 'los' || K === 'aus') mittendrin(k, f, g); else if (g.rache) abprallen(k, f, g); else nimmt(k, f, g, wer); reizen(k, g, wer);
}
/** Es prallt an ihm ab und fliegt weiter, zurück, woher es kam, mit weniger Schwung und einem Hüpfer */
function abprallen(k, f, g) {
  let nx = f.x - g.x, nz = f.z - g.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const hin = f.vx * nx + f.vz * nz; if (hin < 0) { f.vx -= 2 * hin * nx; f.vz -= 2 * hin * nz; }
  f.vx = f.vx * 0.38 + (k.r() - 0.5) * 0.8; f.vz = f.vz * 0.38 + (k.r() - 0.5) * 0.8; f.vy = 1.5 + k.r() * 0.6; f.traf = g.id; delete f.bahn; delete f.opfer;
}
/** Er hat es im Gesicht. Wie oft es schon hin und her ging, sagt n: So viel schneller ist er diesmal */
function nimmt(k, f, g, wer) {
  const z = k.z, P = zahlen(z), S = k.schlacht, h = S.hin.get(g.id), n = h?.bis > z.t ? h.n + 1 : 1, spaeter = beschaeftigt(z, g); S.hin.set(g.id, { n, bis: z.t + P.wach });
  delete f.bahn; delete f.opfer; delete f.noch; Object.assign(f, { haelt: g.id, traf: g.id, vx: 0, vy: 0, vz: 0 }); g.rache = { f: f.id, wem: wer, tut: spaeter ? 'spaeter' : 'starrt', ab: R3(z.t), dauer: schwung(k, g, P.starrt, n) + (f.hund ? P.verdaut : 0), n, schuld: !!f.schuld || undefined }; delete f.schuld; k.neu('gaeste/' + g.id);
  k.ereignis('schlachtKlebt', { g: g.id, f: f.id, wem: wer, n, dauer: g.rache.dauer, spaeter: spaeter || undefined });
}
const schwung = (k, g, s, n) => R3(Math.max(zahlen(k.z).kurz, s * zahlen(k.z).schneller ** (n - 1) * (istKind(k.z, g) ? zahlen(k.z).kindMal : 1)));
/** Etwas ist neben ihm gelandet oder hat ihn vollgespritzt: Er sagt etwas dazu, mehr nicht. Deswegen geht hier niemand mehr */
export function miterlebt(k, g, wie, art, d, stumm) {
  const z = k.z, S = datenVon(z.ort).SAALWURF, nah = wie === 'nah', was = d?.teile?.[0] ? datenVon(z.ort).ZUTATEN[d.teile[0].z].ein : 'etwas'; if (nah && (g.sahWurf > k.uhr - 1.5 || g.rache || z.schlacht?.an)) return; g.sahWurf = k.uhr;
  const m = k.gemuet(g), froh = m === 'froh' && art !== 'hart'; k.ereignis('saalschreck', { g: g.id, wie, lacht: froh || undefined }); if (stumm || (nah && g.zustand === 'geht')) return;
  k.sagt(g, k.wahl(!nah ? (froh ? S.lacht : S.getroffen[art]) : froh ? S.sagtFroh : m === 'streng' ? S.sagtStreng : S.sieht[art]).replace('{was}', was), 3);
}

// ---------- Er ist auf der Hut ----------
/** Jemand hat es ihm angetan (auch gruss.js und schuld.js): Eine Weile duckt er sich und weiss, wer es war. wer: 'k:<Koch>' oder 'g:<Gast>' */
export function reizen(k, g, wer) { const S = k.schlacht; if (!S || !gilt(k.z)) return; S.wach.set(g.id, { bis: k.z.t + zahlen(k.z).wach, wer }); stufe(k, g); }
/** Wie viele sind es gerade? Danach richtet sich die Musik, und sind es genug, geht es los */
function stufe(k, g) {
  const z = k.z, S = k.schlacht, P = zahlen(z), K = z.schlacht; for (const [id, w] of S.wach) if (w.bis < z.t || !z.gaeste[id]) S.wach.delete(id); if (K.an) return;
  const n = S.wach.size, vorher = K.stufe; if (vorher !== n) { K.stufe = n; k.neu('schlacht'); } if (!g || z.t < S.frei) return; const da = kaempfer(k);
  if (n >= Math.max(2, Math.min(P.ab, da.length)) && da.length > 1) return stille(k, da, g); const o = n > 1 && n > vorher && da.filter((x) => !S.wach.has(x.id)).sort((a, b) => weit(a, g) - weit(b, g))[0]; if (o) k.sagt(o, k.wahl(datenVon(z.ort).SAALWURF.zuviel), 2.6);
}
/** Es kommt auf ihn zu, er ist auf der Hut, und hinter ihm steht jemand: Dann duckt er sich vielleicht. true: Es fliegt weiter, geradewegs zum Nächsten */
export function duckt(k, f, g) {
  const z = k.z, S = k.schlacht, P = zahlen(z); if (!gilt(z) || z.schlacht.an || !S.wach.has(g.id) || g.rache || f.schuld || beschaeftigt(z, g) || g.blind > z.t || !DA.includes(g.zustand)) return false;
  const v = Math.hypot(f.vx, f.vz) || 1, ux = f.vx / v, uz = f.vz / v; let o = null, bd = P.hinten; const schau = (p) => { const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz); if (d > 0.55 && d < bd && dx * ux + dz * uz > d * Math.cos(P.winkel)) { bd = d; o = p; } };
  for (const p of k.treffbar()) if (p !== g && !p.rache && !liegtDa(p)) schau(p); for (const p of k.koeche) if (p.raum === g.raum && p.id !== f.von && !liegtDa(p)) schau(p); if (!o || k.r() >= P.duckt) return false;
  f.weg = true; nachJemandem(k, { id: f.gast, raum: f.raum, x: f.x, z: f.z }, o, f.ding, f.von, [], { id: f.id, schlacht: true, schuld: g.id, hoch: f.y, traf: g.id, ...ziel(!!z.gaeste[o.id], o) }, P, 'schlachtDuckt', { g: g.id }); k.sagt(g, k.wahl(P.ducktSagt), 1.8); return true;
}
const ziel = (gast, o) => (gast ? { opfer: o.id, bock: undefined } : {});

// ---------- Was er damit macht ----------
export function schlachtSchritt(k) {
  const z = k.z, S = k.schlacht; if (!S || !gilt(z)) return; let ruhig = !z.schlacht.an && !S.tuba; for (const g of Object.values(z.gaeste)) if (g.rache) { ruhig = false; raecht(k, g); }
  if (!ruhig) for (const s of k.koeche) { const l = S.spur.get(s.id) || []; l.push({ x: s.x, z: s.z, raum: s.raum, t: z.t }); while (l[0].t < z.t - 0.25) l.shift(); S.spur.set(s.id, l); } else if (S.spur.size) S.spur.clear();      // wer geradeaus läuft, dem hält man vor
  if (S.tuba && z.t >= S.tuba.ab) ausDerTuba(k); if (z.schlacht.an) kampf(k); else if (S.wach.size || z.schlacht.stufe) stufe(k);
}
const inDerHand = (k, g) => k.fluege.find((f) => f.id === g.rache?.f && f.haelt === g.id);
const setze = (k, g, tut, dauer) => { Object.assign(g.rache, { tut, ab: R3(k.z.t), dauer: R3(dauer) }); k.neu('gaeste/' + g.id); };
/** Starren, ein Wort, ausholen, werfen */
function raecht(k, g) {
  const z = k.z, P = zahlen(z), q = g.rache, f = inDerHand(k, g), u = z.t - q.ab; if (!f) { delete g.rache; k.neu('gaeste/' + g.id); return; } if (liegtDa(g) || g.raum !== 's') return faelltHin(k, g, f);
  if (q.tut === 'spaeter') { if (!beschaeftigt(z, g)) { q.nachher = true; setze(k, g, 'starrt', P.nachher); k.ereignis('schlachtKlebt', { g: g.id, f: f.id, wem: q.wem, n: q.n, dauer: P.nachher, nachher: true }); } return; } if (z.schlacht.an) return;      // gleich fliegt ohnehin alles
  if (q.tut === 'starrt') { if (!q.wort && u >= q.dauer * 0.45) { q.wort = true; if (q.n < 3 || q.schuld) k.sagt(g, wort(k, g, q, f.ding), 1.9); } if (u < q.dauer) return; const o = gegner(k, g, q.wem); if (!o || (z.gaeste[o.id] && q.n > P.gibtAuf)) { k.sagt(g, k.wahl(P.gibtAufSagt), 2.4); return faelltHin(k, g, f); } q.gegen = o.id; setze(k, g, 'holt', schwung(k, g, P.holt, q.n)); k.ereignis('schlachtHolt', { g: g.id, f: f.id, wem: o.id, dauer: q.dauer, n: q.n, froh: k.gemuet(g) === 'froh' || istKind(z, g) || undefined }); return; }
  if (u < q.dauer) return; const da = z.sp[q.gegen] || z.gaeste[q.gegen], o = da && (z.gaeste[q.gegen] ? !liegtDa(da) && da.raum === g.raum : da.da && !da.traeger && !da.fliegt) ? da : gegner(k, g, q.wem); if (!o) return faelltHin(k, g, f); if (!q.hunger && q.n < 4) k.sagt(g, k.wahl(istKind(z, g) ? P.kindGibt : P.gibt), 1.6); wirft(k, g, o, f);
}
/** Was er sagt, während es ihm noch im Gesicht klebt. Jeder auf seine Art */
function wort(k, g, q, d) {
  const z = k.z, P = zahlen(z), O = datenVon(z.ort), W = O.SAALWURF, m = k.gemuet(g), was = d.teile?.[0] ? O.ZUTATEN[d.teile[0].z].ein : 'etwas';
  return k.wahl(q.nachher ? P.nachherSagt : g.blind > z.t ? P.blind : q.schuld ? P.geduckt : istKind(z, g) ? P.kind : g.kritiker ? W.kritiker : g.fest && O.STAMM ? O.STAMM.sagt.getroffen : !d.teile && d.art !== 'hummer' ? W.getroffen.hart : d.art === 'hummer' ? W.getroffen.hummer || P.aha : m === 'froh' ? W.lacht : m === 'streng' ? W.sagtStreng : P.aha).replace('{was}', was);
}
/** Wem gilt es? Meist weiss er es genau. Wer Schaum in den Augen hat, wirft irgendwohin, und ist der Richtige nicht mehr da, trifft es den nächsten Koch */
function gegner(k, g, wem) {
  const z = k.z, l = k.koeche.filter((s) => !s.traeger && !s.fliegt); if (g.blind > z.t) { const alle = [...l, ...kaempfer(k).filter((o) => o !== g)]; return alle.length ? eines(k, alle) : null; }
  if (wem?.[0] === 'g') { const o = z.gaeste[wem.slice(2)]; if (o && o !== g && o.raum === g.raum && !liegtDa(o)) return o; } const s = wem?.[0] === 'k' && l.find((x) => x.id === wem.slice(2)); return s || l.sort((a, b) => (a.raum === g.raum ? 0 : 9) + weit(a, g) - (b.raum === g.raum ? 0 : 9) - weit(b, g))[0] || null;
}
function wirft(k, g, o, f, mehr = {}) {
  const z = k.z; delete g.rache; k.neu('gaeste/' + g.id); k.fluege.splice(k.fluege.indexOf(f), 1); nachJemandem(k, g, o, f.ding, null, k.schlacht.spur.get(o.id) || [], { id: f.id, schlacht: true, ...mehr, ...ziel(!!z.gaeste[o.id], o) }, zahlen(z));
}
/** Er liegt, wird getragen oder mag nicht mehr: Es fällt ihm vor die Füsse */
function faelltHin(k, g, f) { const p = freihalten(g.raum, { x: g.x + Math.sin(g.w || 0) * 0.45, z: g.z + Math.cos(g.w || 0) * 0.45 }, 0.2); delete g.rache; k.neu('gaeste/' + g.id); k.fluege.splice(k.fluege.indexOf(f), 1); k.fallen({ raum: g.raum, id: null }, f.ding, p.x, p.z); k.ereignis('aufschlag', { f: f.id, raum: g.raum, x: R3(p.x), z: R3(p.z) }); }
/** Solange er es hält, ist es dort, wo er ist (kueche.js: fliegen). Ist er weg, fällt es */
export function haelt(k, f) { if (f.haelt === 'tuba') return; const g = k.z.gaeste[f.haelt]; if (!g) { delete f.haelt; Object.assign(f, { vx: 0, vy: 0, vz: 0, t: 1 }); return; } Object.assign(f, { raum: g.raum, x: R3(g.x + Math.sin(g.w || 0) * 0.16), y: 1.2, z: R3(g.z + Math.cos(g.w || 0) * 0.16) }); }

/** Wer zu lange wartet, wirft manchmal selbst (kueche.js: geduldig): Gäste, die nie jemand bewirft, sollen auch einmal anfangen dürfen. Nur nach jemandem, der es fangen kann */
export function ausHunger(k, g) {
  const z = k.z, S = k.schlacht, P = zahlen(z); if (!gilt(z) || z.schlacht.an || g.rache || g.fest || beschaeftigt(z, g) || z.t < S.hungert || !k.zahlen.bedient) return false; const o = k.koeche.filter((s) => haendeFrei(s) && !brennt(s, z.t) && (s.raum === g.raum || PLAN.DURCH)).sort((a, b) => weit(a, g) - weit(b, g))[0]; if (!o || k.r() >= P.hunger) return false;
  S.hungert = z.t + P.hungerPause; const f = { id: k.id(), ding: munition(k), raum: g.raum, x: g.x, y: 1.2, z: g.z, vx: 0, vy: 0, vz: 0, von: null, t: 0, haelt: g.id, traf: g.id }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, haelt: true }); g.geduld = Math.min(g.geduldMax, g.geduld + g.geduldMax * P.hungerGibt); S.anfang = { name: g.name, was: wemfall(z, f.ding), gast: null };
  g.rache = { f: f.id, wem: 'k:' + o.id, gegen: o.id, tut: 'holt', ab: R3(z.t), dauer: P.holt + 0.3, n: 1, hunger: true }; k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(P.hungerSagt), 2.2); k.ereignis('schlachtHolt', { g: g.id, f: f.id, wem: o.id, dauer: g.rache.dauer, n: 1, hunger: true }); return true;
}

// ---------- Es kommt an ----------
/** Er hat die Hände frei: Einen Wimpernschlag lang kann er noch zugreifen (schuld.js: schuldFlug). Beim Server kommt sein Tastendruck etwas später an, als er ihn gedrückt hat. true: noch warten */
export function nochZuFangen(k, f, o, dt) { const z = k.z; if (!gilt(z) || o.id !== f.bock || f.zuFrueh || !haendeFrei(o)) return false; if (f.faengt === o.id) { hatEs(k, f, o); return true; } f.noch = (f.noch ?? zahlen(z).gnade) - dt; return f.noch > 0; }
function hatEs(k, f, o) {
  const z = k.z, g = z.gaeste[f.gast]; f.weg = true; o.hand = f.ding; if (f.ding.art === 'hummer') { z.hummer.getragen = true; k.neu('hummer'); } k.neu('sp/' + o.id); k.zaehle(o.id, 'gefangen'); k.ereignis('gefangen', { wer: o.id, f: f.id, wurf: true, gast: f.gast, von: 'gast' }); if (g && !liegtDa(g) && !z.schlacht.an) k.sagt(g, k.wahl(zahlen(z).gefangen), 1.8);
}
/** «Fangen!» Kommt es gleich an, hat er es. Greift er zu früh, greift er ins Leere, und dieses eine bekommt er ab */
export function bFangen(k, s) {
  const z = k.z, P = zahlen(z); if (!gilt(z) || !haendeFrei(s) || brennt(s, z.t)) return; const f = k.fluege.filter((x) => x.bahn && x.bock === s.id && !x.faengt && !x.zuFrueh).sort((a, b) => a.dauer - a.t - b.dauer + b.t)[0]; if (!f) return;
  if (f.dauer - f.t > P.fang) { f.zuFrueh = true; k.ereignis('schlachtLeer', { wer: s.id, f: f.id }); return; } f.faengt = s.id; k.ereignis('schlachtFast', { wer: s.id, f: f.id });
}
/** Was ein Gast geworfen hat, ist da. o: der Koch, der es im Gesicht hat (vielleicht gar nicht der, dem es galt), sonst niemand */
export function schlachtDa(k, f, o) {
  const z = k.z, P = zahlen(z), g = z.gaeste[f.gast], q = !o && f.opfer ? z.gaeste[f.opfer] : null, sag = (l) => { if (g && !g.rache && !liegtDa(g) && !z.schlacht.an) k.sagt(g, k.wahl(l), 2); };
  if (o) { f.weg = true; kochGetroffen(k, f, o); k.ereignis('schlachtSitzt', { g: f.gast, wen: o.id, bock: f.bock }); return sag(o.id === f.bock ? P.treffer : datenVon(z.ort).SCHULD.falsch); }
  if (q && q.raum === f.raum && !liegtDa(q) && weit(q, f) < 0.9) return getroffen(k, f, q); if (f.bock) { k.zaehle(f.bock, 'geduckt'); sag(P.daneben); } fliegtWeiter(f);
}
/** Daneben: Es fliegt weiter, bis es irgendwo landet. Vielleicht beim Nächsten im Gesicht */
export function fliegtWeiter(f) { delete f.bahn; delete f.opfer; delete f.noch; f.weg = false; f.traf = f.gast ?? f.traf; f.vy = -0.5; f.t = Math.max(1, f.t); }
/** Ein einzelner Wurf haut ihn um, wie bei «Das war Ada!». In der Schlacht erst der dritte: Dort fliegt zu viel, als dass man jedes Mal liegen möchte. Auch in der Stille davor bleibt er stehen, sonst verpasst er, wer da aufsteht */
function kochGetroffen(k, f, o) {
  const z = k.z, P = zahlen(z), S = k.schlacht, d = f.ding; if (!f.kampf && !z.schlacht.an) { const spielt = !!o.mini; k.treffen(f, o); if (!spielt && d.art === 'stuecke') k.hinfallen(o, 'umgehauen', f.vx * 0.3, f.vz * 0.3); return; } if (haubeTrifft(k, f, o)) return;
  if (d.teile?.[0]) { o.fleck = { art: d.teile[0].z, bis: R3(z.t + datenVon(z.ort).STREICH.fleck) }; k.neu('sp/' + o.id); } k.streich('klatsch', null, o, { ding: d.art, zutat: d.teile?.[0]?.z, f: f.id, x: R3(f.x), y: R3(f.y), z: R3(f.z), kampf: true }); platzt(k, f); if (zuviel(k, o) && !o.mini) k.hinfallen(o, 'umgehauen', f.vx * 0.3, f.vz * 0.3);
}
/** Der wievielte Treffer war das in kurzer Zeit? true: Jetzt reicht es */
function zuviel(k, p) { const z = k.z, P = zahlen(z), T = k.schlacht.treffer, l = (T.get(p.id) || []).filter((t) => t > z.t - P.fenster); l.push(z.t); if (l.length < P.reicht) { T.set(p.id, l); return false; } T.delete(p.id); return true; }

// ---------- Die Schlacht ----------
/** Die Musik bricht ab, alle halten inne. da: wer mitmacht, g: wen es eben erwischt hat. Rufen soll es der Würdigste */
function stille(k, da, g) {
  const z = k.z, P = zahlen(z), rang = (x) => (istKind(z, x) ? 0 : x.kritiker ? 4 : k.gemuet(x) === 'streng' ? 3 : 1) + (x === g ? 0.5 : 0), ruft = da.map((x) => [x, rang(x)]).sort((a, b) => b[1] - a[1])[0][0];
  Object.assign(z.schlacht, { an: 'still', ab: R3(z.t), bis: R3(z.t + P.still), ruft: ruft.id }); k.neu('schlacht'); k.ereignis('schlachtStille', { g: ruft.id, dauer: P.still, n: da.length });
}
function kampf(k) {
  const z = k.z, P = zahlen(z), S = k.schlacht, K = z.schlacht, da = kaempfer(k);
  if (K.an === 'still') {
    if (z.t < K.bis) return; Object.assign(K, { an: 'los', ab: R3(z.t), bis: R3(z.t + spanne(k, P.dauer)) }); k.neu('schlacht'); S.mal++; k.zahlen.schlacht = S.mal; S.wer ??= S.anfang; const g = z.gaeste[K.ruft]; if (g) k.sagt(g, P.ruft, 2.6); k.ereignis('schlachtLos', { g: K.ruft, dauer: R3(K.bis - z.t), n: da.length });
    S.koch.clear(); S.treffer.clear(); S.naechster.clear(); S.weiss = null; da.forEach((o, i) => S.naechster.set(o.id, z.t + 0.5 + (o === g ? 0 : 0.25 + i * 0.14 + k.r() * 0.2))); panik(k); return;      // wer gerade feilscht, kauft vor Schreck
  }
  if (K.an === 'los') {
    if (z.t >= K.bis || da.length < 2) return aus(k, da); if (S.weiss?.g && z.t >= S.weiss.bis) S.weiss = null;
    for (const g of da) {
      const ab = S.naechster.get(g.id) ?? (S.naechster.set(g.id, z.t + 0.6), Infinity); if (z.t < ab) continue; S.naechster.set(g.id, z.t + spanne(k, P.alle) * Math.max(P.wenige, da.length / P.zugleich)); const W = S.weiss, drauf = W?.g !== g.id && z.t >= W?.drauf && !W.dran && da.find((x) => x.id === W.g), o = drauf || nach(k, g, da); if (!o) continue; if (drauf) W.dran = true;
      const vorbei = !drauf && k.r() < P.vorbei ? 1.5 : 0, z2 = { id: o.id, raum: o.raum, x: o.x + (k.r() - 0.5) * vorbei, z: o.z + (k.r() - 0.5) * vorbei }, f = inDerHand(k, g); if (f) wirft(k, g, z2, f); else nachJemandem(k, g, z2, munition(k), null, [], { schlacht: true, kampf: true, ...ziel(!!z.gaeste[o.id], o) }, P);
    } return;
  }
  if (z.t < K.bis) return; const g = z.gaeste[K.ruft] || da[0]; z.schlacht = { stufe: 0 }; S.wach.clear(); S.hin.clear(); k.neu('schlacht'); k.ereignis('schlachtVorbei', { g: g?.id }); if (g) k.sagt(g, k.wahl(k.r() < 0.4 ? datenVon(z.ort).SAALWURF.danach : P.vorbeiSagt), 3.4);
}
/** Nach wem wirft er? Am liebsten nach dem, der ihn eben getroffen hat, sonst nach einem Nachbarn oder nach einem Koch, der gerade etwas davon hat */
function nach(k, g, da) {
  const z = k.z, P = zahlen(z), S = k.schlacht, wer = S.wach.get(g.id)?.wer, andere = da.filter((o) => o !== g && o.id !== S.weiss?.g).sort((a, b) => weit(a, g) - weit(b, g)), u = k.r();
  const koeche = k.koeche.filter((s) => !liegtDa(s) && k.uhr - (s.steht ?? -9) > 1.2 && !(S.koch.get(s.id) > z.t)), koch = (s) => { S.koch.set(s.id, z.t + (s.mini ? P.amWerk : s.raum === g.raum || PLAN.DURCH ? P.kochPause : P.fern)); return s; };      // hinter der Schwingtür und an der Arbeit trifft es einen seltener
  if (u < P.rache && wer) { const o = andere.find((x) => 'g:' + x.id === wer), s = koeche.find((x) => 'k:' + x.id === wer); if (o) return o; if (s) return koch(s); } if (koeche.length && (u > 1 - P.koch || !andere.length)) return koch(eines(k, koeche)); return andere.length ? eines(k, andere.slice(0, 3)) : null;
}
/** Womit man hier wirft: mit dem, was in den Kisten liegt. Kleines fliegt gleich als Handvoll */
export function munition(k) {
  const z = k.z, S = k.schlacht, Z = datenVon(z.ort).ZUTATEN, l = (S.vorrat ||= [...new Set(Object.values(STATIONEN).filter((s) => s.art === 'vorrat' && Z[s.zutat]).map((s) => s.zutat))]), x = l.length ? eines(k, l) : 'kartoffel', n = Math.min(6, Z[x].kelle || Z[x].portion || 1), teile = Array.from({ length: n }, () => neuesStueck(k.nr++, x, k.sorte(x, SORTEN[x]))); if (n > 1) haeufeln(teile); return { art: 'stuecke', teile };
}
/** In der Schlacht trifft es dauernd jemanden: Es zerplatzt, er wirft weiter, und beim dritten Mal in kurzer Zeit schwenkt er die weisse Serviette (immer nur einer aufs Mal). Einen Augenblick lang lässt man ihn, dann bekommt er erst recht eine ab, und mit dem Frieden ist es vorbei */
function mittendrin(k, f, g) {
  const z = k.z, P = zahlen(z), S = k.schlacht, W = S.weiss; platzt(k, f); if (z.schlacht.an !== 'los') return; if (W?.g === g.id) { S.weiss = { bis: z.t + P.ergibt }; S.naechster.set(g.id, z.t + 0.5); k.sagt(g, k.wahl(P.dochNicht), 2.2); k.ereignis('schlachtErgibt', { g: g.id, dauer: 0 }); return; }
  if (!zuviel(k, g) || W?.bis > z.t) return; S.weiss = { g: g.id, drauf: z.t + P.serviette, bis: z.t + P.ergibt }; S.naechster.set(g.id, z.t + P.ergibt); k.sagt(g, k.wahl(P.ergibtSagt), 2.4); k.ereignis('schlachtErgibt', { g: g.id, dauer: P.ergibt });
}
/** Es zerplatzt, oder es bleibt als Nachschub liegen. Was ein Koch geworfen hat, fällt ganz gewöhnlich hin: Es gehört ja jemandem */
export function platzt(k, f) {
  const z = k.z, p = freihalten(f.raum, { x: f.x - (f.vx || 0) * 0.05, z: f.z - (f.vz || 0) * 0.05 }, 0.2); f.weg = true; if (!f.kampf) return k.fallen({ raum: f.raum, id: f.von }, f.ding, p.x, p.z);
  if (z.schlacht.an === 'los' && Object.values(z.boden).filter((b) => b.kampf).length < zahlen(z).boden && k.r() < 0.5) { const id = k.aufBoden(f.raum, p.x, p.z, f.ding); if (z.boden[id]) z.boden[id].kampf = true; } else k.ereignis('schlachtPlatzt', { f: f.id, raum: f.raum, x: R3(f.x), y: R3(f.y), z: R3(f.z), zutat: f.ding.teile[0].z });
}
/** Von einem Augenblick auf den andern ist Schluss. Was von der Schlacht noch am Boden liegt, räumen die Gäste selbst weg, und niemand hat mehr Hunger als vorher */
function aus(k, da) {
  const z = k.z, P = zahlen(z), S = k.schlacht, K = z.schlacht; Object.assign(K, { an: 'aus', ab: R3(z.t), bis: R3(z.t + P.schluss) }); S.frei = z.t + P.schluss + P.pause; k.neu('schlacht'); k.ereignis('schlachtAus', { dauer: P.schluss, n: da.length }); if (z.stamm) k.stammLaune(P.laune);
  for (const b of Object.values(z.boden)) if (b.kampf) { delete z.boden[b.id]; k.neu('boden/' + b.id); } for (const g of Object.values(z.gaeste)) { const f = g.rache && g.rache.tut !== 'spaeter' && inDerHand(k, g); if (f) faelltHin(k, g, f); if (g.geduldMax > 1 && ['ansteht', 'bestellen', 'wartet'].includes(g.zustand)) { g.geduld = Math.min(g.geduldMax, g.geduld + g.geduldMax * P.geduld); k.neu('gaeste/' + g.id); } }
}
/** Der Abend ist aus (kueche.js: beenden): Niemand hält mehr etwas in der Hand */
export function schlachtSchluss(k) { const z = k.z; for (const g of Object.values(z.gaeste)) if (g.rache) { delete g.rache; k.neu('gaeste/' + g.id); } k.fluege = k.fluege.filter((f) => !f.haelt); if (z.schlacht?.an || z.schlacht?.stufe) { z.schlacht = { stufe: 0 }; k.neu('schlacht'); } }

// ---------- Werfen und Zielen ----------
/** Auf welchen Gast zielt er? Auch durch die offene Durchreiche. Seit es keinen Stern mehr kostet, darf man auch treffen (wurf.js) */
export function gastziel(k, s, w, art) {
  const z = k.z, D = PLAN.DURCH; if (!gilt(z) || z.phase !== 'abend' || (s.raum !== 's' && !D)) return null; const l = [];
  for (const g of k.treffbar()) { const o = { id: g.id, da: true, raum: s.raum, x: g.x, z: g.z }; if (s.raum === 'k') { o[D.a] += D.d; const u = (D.k - s[D.a]) / (o[D.a] - s[D.a] || 1e-6), bei = s[D.b] + (o[D.b] - s[D.b]) * u; if (u < 0 || u > 1 || bei < D.offen[0] + 0.15 || bei > D.offen[1] - 0.15) continue; } l.push(o); } return wurfziel(l, s, w, art);
}

// ---------- Die Blasmusik ----------
/** Chilbi: Was gegen die Bühne fliegt, verschwindet in der Tuba, und dort bleibt es nicht. true: Sie hat es */
export function inDieTuba(k, f) {
  const z = k.z, S = k.schlacht, B = PLAN.BUEHNE, T = PLAN.TUBA; if (!T || !gilt(z) || z.phase !== 'abend' || f.raum !== 's' || f.z > PLAN.RAUM.s.z0 + 0.12 || Math.abs(f.x - B.x) > T.breit) return false; const dauer = 0.4;
  if (S.tuba) { k.ereignis('schlachtTubaVoll', { f: f.id, x: R3(f.x) }); return false; } S.tuba = { f: f.id, ab: R3(z.t + dauer + spanne(k, T.steckt)) }; k.ereignis('schlachtTuba', { f: f.id, wer: f.von, von: [R3(f.x), R3(f.y), R3(f.z)], dauer, bis: R3(S.tuba.ab - z.t), zutat: f.ding.teile?.[0]?.z }); delete f.gast; Object.assign(f, { haelt: 'tuba', traf: undefined, x: T.x, y: T.y, z: T.z, vx: 0, vy: 0, vz: 0 }); return true;
}
function ausDerTuba(k) {
  const z = k.z, S = k.schlacht, T = PLAN.TUBA, f = k.fluege.find((x) => x.id === S.tuba.f), von = f?.von, l = k.treffbar().filter((g) => !liegtDa(g) && !g.rache), s = k.koeche.find((x) => x.id === von && !liegtDa(x)), o = l.length && (!s || k.r() < T.gast) ? eines(k, l) : s; S.tuba = null; if (!f) return; k.fluege.splice(k.fluege.indexOf(f), 1); const q = { id: undefined, raum: 's', x: T.x, z: T.z }; if (!o) { k.fallen({ raum: 's', id: von }, f.ding, T.x, PLAN.RAUM.s.z0 + 0.6); return; }
  nachJemandem(k, q, o, f.ding, von, S.spur.get(o.id) || [], { id: f.id, schlacht: true, hoch: T.y, ...ziel(!!z.gaeste[o.id], o) }, zahlen(z), 'wurf', { tuba: true });
}

/** Die Zeitung schreibt darüber, wenn es heute eine Schlacht gab */
export function schlachtZeile(k) { const A = k.schlacht?.wer; if (!A?.name) return null; return k.wahl(A.gast ? zahlen(k.z).zeilen.koch : zahlen(k.z).zeilen.gast)(A); }
