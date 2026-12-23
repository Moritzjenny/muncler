// Der Flambierbrenner: Solange die Flamme auf einem Teller steht, wird er teurer, und dem Gast davor bleibt vor lauter Schauen die Hand stehen. Alle wissen, dass es gleich schiefgeht, nur nicht wann.
// Dann springt sie über, und zwar auf eine Mütze: auf die des nächsten Kollegen, sonst auf die eigene. Wer brennt, merkt es als Letzter. Danach rennt er und kann nicht mehr stehen bleiben, nur noch lenken:
// zur Spüle, durch eine Pfütze, vor den Löscher oder in einen Kollegen hinein, dann brennt der. Den Teller, den er trägt, flambiert er dabei mit, und die Gäste klatschen und werfen einen Batzen.
// Küche, Essen und Gäste fangen davon nie Feuer, und es kostet nie einen Stern.
//
// Die Kueche ruft: brennerAktionen (Knöpfe; brennendAktionen für einen, der brennt), brennerTun, brennerSchritt (jedes Bild), kochAnzuenden (Taste Q, oder der Brenner trifft jemanden im Flug), flammMal (was es ausmacht), brennerAufraeumen, brennerZeile.
// Zustand: z.geraete.brenner: Er hängt am goldenen Wagen. teller.flamme: So viele Sekunden Feuer hatte er schon. z.flamme = { wer, z, seit, heiss }, solange sie brennt; heiss: So viele Sekunden brannte sie seit dem letzten
// Überspringen schon. Bei einem Koch brennt, raucht: bis zu dieser Zeit (z.t). Beim Gast feil.gebannt: Seit dann steht seine Hand still. Wie lang die Lunte ist, weiss nur die Küche (k.lunte), im Zustand steht es nirgends.
import { STATIONEN, PLAN } from './grundriss.js';
import { regeln, datenVon } from './orte/index.js';
import { STREICHE } from './daten.js';
import { hatGeraet, abstand } from './aktionen.js';
import { feilGast, feilRechnen, istKind } from './feilschen.js';
import { tellerBei, hinunter, krebsFliegt } from './luxus.js';
import { gastVorne } from './nase.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text, voll) => (voll ? { a, text, voll } : { a, text }), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const zahlen = (z) => datenVon(z.ort).BRENNER, zwischen = ([a, b], u) => a + (b - a) * u;

// ---------- Was es ausmacht ----------
/** Ist er heute dabei? Ohne Feilschen (in den Versuchen) wüsste niemand, wofür */
export const hatBrenner = (z) => regeln(z.ort).feilschen && hatGeraet(z, 'brenner');
/** So viel teurer macht ihn das Feuer, das er schon hatte: am Anfang wenig, am Schluss immer schneller */
export function flammMal(z, t) { if (!(t?.flamme > 0)) return 1; const B = zahlen(z); return 1 + (B.mal - 1) * Math.min(1, t.flamme / B.dauer) ** B.steil; }
/** Wo es eben noch gebrannt hat, darf es auch schwarz sein: Verbranntes gilt jetzt als flambiert */
export const schwarzGilt = (t) => t?.flamme > 1;
/** Brennt seine Mütze? */
export const brennt = (s, t) => s?.brennt > t;
/** Sie brennt schon, aber er weiss es noch nicht. Alle andern schon */
export const ahnungslos = (s, t, B) => brennt(s, t) && t < s.brennt - B.brennt + B.merkt;
/** Darf er Feuer fangen? Wer eben erst gebrannt hat, hat eine Weile Ruhe */
const faengt = (z, s) => !(s.liegt > 0) && !s.traeger && !s.fliegt && !brennt(s, z.t) && !(s.schonung?.brand > z.t);
/** Der Teller, den man an dieser Station flambieren kann: der vor dem Gast oder ein fertig angerichteter am Pass. Sonst null. Schaum vom Feuerlöscher brennt nicht */
export function flammbar(z, id) { const t = tellerBei(z, id), st = STATIONEN[id]; return t?.art === 'teller' && !t.dreckig && !(t.schaum > 0.1) && t.teile?.length && (feilGast(z, id) || (t.fertig && !z.gef[st.pass || id].wer)) ? t : null; }

// ---------- Knöpfe ----------
/** Brennt neben einem ein Kollege, greift man nach dem Löscher und nicht nach dem Brenner (an der Chilbi hängen beide am selben Fleck) */
const kollegeBrennt = (z, sp) => Object.values(z.sp).some((o) => o.id !== sp.id && o.raum === sp.raum && brennt(o, z.t));
export function brennerAktionen(z, sp, id, l) {
  if (!hatBrenner(z) || sp.mini) return l; const h = sp.hand;
  if (STATIONEN[id]?.art === 'luxus') return h?.art === 'brenner' ? [A('zurueck', 'Zurückhängen')] : !h && z.geraete.brenner && !kollegeBrennt(z, sp) ? [...l, A('brenner', 'Brenner nehmen')] : l;
  if (h?.art !== 'brenner') return l; const t = flammbar(z, id), g = z.gaeste[z.gef[id]?.gast]; if (!t) return l;
  return [A('flammen', t.flamme >= zahlen(z).dauer ? 'Flambieren (teurer wird es nicht)' : 'Flambieren (gedrückt halten)', t.flamme >= zahlen(z).dauer), ...(g?.zustand === 'wartet' && t === z.gef[id].teller ? [A('reichen', `Teller für ${g.name} hinüberschieben`)] : []), ...l];      // Tablettschiene: schieben geht auch mit einer Hand
}
/** Wer brennt, greift nach nichts mehr. Aber den Teller bringt er noch hin, und «Teurer!» schreien geht auch. knopf: der vom Feilschen. Wer eben noch flambiert hat und nichts ahnt, drückt gleich noch einmal auf dieselbe Taste: Das soll ihm nicht den Preis verderben */
export const brennendAktionen = (sp, l, knopf, z) => z && sp.hand?.art === 'brenner' && ahnungslos(sp, z.t, zahlen(z)) ? [] : [...(sp.hand?.art === 'teller' ? l.filter((a) => a.a === 'servieren' || a.a === 'reichen') : []), ...(knopf ? [knopf] : [])];
/** Liefert true, wenn es einer dieser Knöpfe war */
export function brennerTun(k, s, id, was) {
  const z = k.z, dran = s.hand?.art === 'brenner';
  if (was === 'brenner') { if (s.hand || !z.geraete.brenner) return true; z.geraete.brenner = false; s.hand = { art: 'brenner' }; k.neu('geraete'); k.neu('sp/' + s.id); k.ereignis('nimmt', { z: id, wer: s.id }); return true; }
  if (was === 'zurueck' && dran) { s.hand = null; z.geraete.brenner = true; k.neu('geraete'); k.neu('sp/' + s.id); k.ereignis('legt', { z: id, wer: s.id }); return true; }
  if (was === 'reichen' && dran) { const p = z.gef[id], g = z.gaeste[p.gast], h = s.hand; s.hand = p.teller; p.teller = null; k.neu('gef/' + id); k.servieren(g, s); s.hand = h; k.neu('sp/' + s.id); return true; }
  if (was !== 'flammen') return false; if (!dran || !flammbar(z, id)) return true;
  const B = zahlen(z), F = k.flamme; if (F?.wer === s.id && F.id === id) { F.bis = k.uhr + B.halten; return true; }      // die Taste ist gedrückt: Der Browser schickt das immer wieder
  flammeAus(k); if (k.lunte === null) { k.lunte = zwischen(B.lunte, k.r()); husten(k, B); }
  k.flamme = { wer: s.id, id, bis: k.uhr + B.halten, lang: 0, krebs: 0, gemeldet: 0 }; z.flamme = { wer: s.id, z: id, seit: R3(z.t), heiss: R3(k.glut) }; k.neu('flamme'); const g = feilGast(z, id); k.ereignis('flamme', { wer: s.id, z: id, g: g?.id });
  if (g && !g.feil.frage && !(g.staunte > z.t)) { g.staunte = R3(z.t + 25); k.sagt(g, k.wahl(B.staunt), 2.6); } return true;
}

// ---------- Die Flamme ----------
/** Nur diese eine Zahl verschicken und nicht den ganzen Teller: Sie ändert sich ein paar Mal in der Sekunde. Geht das Ganze ohnehin mit, reicht das */
function nurDas(k, ganz, ...rest) { if (!k.offen.has(ganz)) for (const r of rest) k.neu(ganz + r); }
/** Wann er das nächste Mal hustet. Einmal hustet er sicher kurz bevor sie springt, aber das weiss man erst nachher */
function husten(k, B) { const w = zwischen(B.hustet, k.r()), kurz = zwischen(B.kurz, k.r()); k.hustet = k.lunte - w > kurz ? w : k.lunte > kurz ? k.lunte - kurz : 99; }
function flamme(k, dt, B) {
  const z = k.z, F = k.flamme, s = z.sp[F.wer], t = s?.da && s.hand?.art === 'brenner' && k.uhr <= F.bis && !s.mini && !(s.liegt > 0) && !s.traeger && !s.fliegt && !brennt(s, z.t) && abstand(z, s, F.id) <= 2.2 ? flammbar(z, F.id) : null; if (!t) return flammeAus(k);
  const g = feilGast(z, F.id), f = g?.feil, st = STATIONEN[F.id], ganz = g ? 'gaeste/' + g.id : 'gef/' + (st.pass || F.id), hier = g ? STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch] : st;
  t.flamme = R3((t.flamme || 0) + dt); F.lang += dt; k.glut += dt; if (f && f.gebannt === undefined && !f.frage && !f.liegt && !f.auf && !f.sieht && !(g.blind > z.t)) { f.gebannt = R3(z.t); k.neu(ganz); }
  if (t.krebs && (F.krebs += dt) > B.krebs) { if (g && hier.raum === 'k') krebsFliegt(k, g, hier); else { delete t.krebs; hinunter(k, { raum: hier.raum, x: hier.x, z: hier.z }); } k.neu(ganz); k.ereignis('krebsHeiss', { g: g?.id, wo: ganz }); if (g) feilRechnen(k, g); }
  if (z.t - F.gemeldet > 0.11) { F.gemeldet = z.t; if (g) { feilRechnen(k, g, true); nurDas(k, ganz, '/feil', '/teller/flamme'); } else nurDas(k, ganz, '/teller/flamme'); }
  k.lunte -= dt; if ((k.hustet -= dt) <= 0) { husten(k, B); k.ereignis('hustet', { wer: s.id }); } if (k.lunte > 0) return;
  const o = k.koeche.filter((x) => x !== s && x.raum === s.raum && faengt(z, x) && weit(x, s) < B.springt).sort((a, b) => weit(a, s) - weit(b, s))[0] || s; flammeAus(k); k.lunte = null; k.glut = 0; kochAnzuenden(k, o, s, 'springt');
}
/** Losgelassen, weggegangen oder übergesprungen: Der Gast kommt wieder zu sich und greift nach einem Augenblick weiter zu */
export function flammeAus(k) {
  const z = k.z, F = k.flamme; if (!F) return; k.flamme = null; z.flamme = null; k.neu('flamme'); k.ereignis('flammeAus', { wer: F.wer, lang: R3(F.lang) });
  for (const g of Object.values(z.gaeste)) if (g.feil?.gebannt !== undefined) { const f = g.feil; f.seit = R3(f.seit + z.t - f.gebannt + zahlen(z).nach); delete f.gebannt; feilRechnen(k, g); }
}

// ---------- Wer brennt ----------
/** Die Mütze dieses Kochs brennt. s: von wem er es hat (er selbst, wenn sonst niemand in der Nähe war). Liefert false, wenn er gerade nicht brennen kann */
export function kochAnzuenden(k, o, s, wie) {
  const z = k.z; if (!hatBrenner(z) || (wie !== 'springt' && !faengt(z, o))) return false; const B = zahlen(z); if (k.flamme?.wer === o.id) flammeAus(k);
  k.miniZu(o); Object.assign(o, { brennt: R3(z.t + B.brennt), raucht: 0, schonung: { ...o.schonung, brand: R3(z.t + STREICHE.brenner.schonung) } }); k.brand[o.id] = { ab: z.t, gemeldet: 0, teller: null, sah: new Set() }; k.neu('sp/' + o.id);
  k.zaehle(o.id, 'gebrannt'); if (s && s !== o) k.zaehle(s.id, 'angezuendet'); k.zahlen.gebrannt = (k.zahlen.gebrannt || 0) + 1; k.flambiert = o.name; k.ereignis('brand', { wen: o.id, wer: s?.id, wie, raum: o.raum }); k.notiz('brand', { wie, name: s?.name }); return true;
}
function loeschen(k, s, wie, mehr) {
  const z = k.z, B = zahlen(z); Object.assign(s, { brennt: 0, raucht: R3(z.t + B.raucht), fleck: { art: 'russ', bis: R3(z.t + B.russ) } }); if (wie === 'schaum') s.schaum = Math.min(s.schaum, R3(z.t + B.schaum)); if (wie === 'pfuetze') s.steht = k.uhr;
  delete k.brand[s.id]; k.neu('sp/' + s.id); k.ereignis('brandAus', { wen: s.id, wie, raum: s.raum, text: k.wahl(B.aus[wie]), ...mehr });      // text: damit beide denselben Satz lesen
}
/** Sieht dieser Gast diesen Koch? Im selben Raum, oder er steht an der offenen Durchreiche und der Koch dahinter */
export function sieht(g, s) {
  if (g.raum === s.raum) return weit(g, s) < 7; const L = PLAN.DURCH; if (!L || g.raum !== 's' || s.raum !== 'k') return false;
  const hinten = (L.k - s[L.a]) * L.vor, davor = (g[L.a] - L.s) * L.vor; return hinten < 4.2 && davor < 3 && s[L.b] > L.offen[0] - 0.6 && s[L.b] < L.offen[1] + 0.6 && Math.abs(g[L.b] - s[L.b]) < 3.4;
}
/** Er klatscht, hat wieder etwas Zeit, und beim ersten Mal wirft er einen Batzen. Liefert, wie viel */
function klatscht(k, g, B) {
  if (g.geduldMax > 1 && ['ansteht', 'wartet', 'bestellen'].includes(g.zustand)) g.geduld = Math.min(g.geduldMax, g.geduld + B.geduld);
  if (g.batzen || istKind(k.z, g)) return 0; const G = datenVon(k.z.ort).GERICHTE; g.batzen = Math.max(1, Math.round((G[g.gericht] || G[k.z.karte[0]] || { preis: 12 }).preis * B.batzen)); k.neu('gaeste/' + g.id); return g.batzen;
}
function brand(k, s, dt, B) {
  const z = k.z, P = (k.brand[s.id] ||= { ab: z.t, gemeldet: 0, teller: null, sah: new Set() }), seit = z.t - P.ab; if (z.t >= s.brennt) return loeschen(k, s, 'zeit'); if (s.schaum > z.t) return loeschen(k, s, 'schaum');
  // Was er trägt, wird mitflambiert. Und bringt er es noch hin, ist das die Schlagzeile von morgen
  const t = s.hand?.art === 'teller' && !s.hand.dreckig && s.hand.teile?.length ? s.hand : null, da = Object.values(z.gaeste).filter((g) => !g.liegt && !g.traeger && !g.fliegt && !(g.feil?.faellt) && sieht(g, s));
  if (t) { t.flamme = R3((t.flamme || 0) + dt); if (z.t - P.gemeldet > 0.16) { P.gemeldet = z.t; nurDas(k, 'sp/' + s.id, '/hand/flamme'); } }
  if (t?.krebs && seit > B.krebs) { delete t.krebs; hinunter(k, s); k.neu('sp/' + s.id); k.ereignis('krebsHeiss', { wen: s.id, wo: 'sp/' + s.id }); }      // Dem Hummer darauf wird es auch hier zu heiss
  if (P.teller && P.teller !== t) { const g = Object.values(z.gaeste).find((q) => q.teller === P.teller); if (g) { k.gebracht = { gericht: g.gericht, gast: g.name }; if (!g.feil?.frage) k.sagt(g, k.wahl(B.bringt), 3); P.sagt = true; k.ereignis('brandBringt', { wen: s.id, g: g.id }); } } P.teller = t;
  // Zuerst sieht es, wer davorsteht, dann klatschen alle, und einer findet Worte
  if (!P.was && seit > 0.12 && seit < B.merkt) { P.was = true; const g = da.filter((q) => !q.feil?.frage).sort((a, b) => weit(a, s) - weit(b, s))[0]; if (g) k.sagt(g, k.wahl(B.daWas), 2.2); }
  if (seit > B.merkt + 0.5) { const neu = da.filter((g) => !P.sah.has(g.id)); let n = 0; for (const g of neu) { P.sah.add(g.id); n += klatscht(k, g, B); } if (neu.length) { if (n) { z.geld += n; k.zahlen.trinkgeld += n; k.neu('geld'); } k.ereignis('applaus', { wen: s.id, g: neu.map((g) => g.id), raum: neu[0].raum, n }); } }
  if (!P.sagt && seit > B.merkt + 1.5) { const l = da.filter((g) => !g.feil?.frage); if (l.length) { P.sagt = true; k.sagt(k.wahl(l), k.wahl(B.klatscht), 3); } }
  if (seit < B.merkt || s.traeger || s.fliegt || s.liegt > 0) return;
  const p = Object.values(z.pfuetzen).find((q) => q.raum === s.raum && q.art !== 'kaese' && weit(q, s) < q.r + 0.1); if (p) { delete z.pfuetzen[p.id]; k.neu('pfuetzen/' + p.id); return loeschen(k, s, 'pfuetze', { x: p.x, z: p.z }); }      // danach ist er nass und der Boden trocken
  const nass = ['spuele', 'becken'].find((id) => STATIONEN[id] && abstand(z, s, id) < B.spuele[t ? 1 : 0]); if (nass) return loeschen(k, s, 'spuele', { z: nass });
  if (seit < B.weiterAb) return; const o = k.koeche.find((x) => x !== s && x.raum === s.raum && !x.mini && faengt(z, x) && weit(x, s) < B.weiter); if (o) { loeschen(k, s, 'weiter'); kochAnzuenden(k, o, s, 'weiter'); }      // Fangis: Wen er berührt, dem gehört das Feuer jetzt
}

// ---------- Und die Gäste ----------
/** Wem man damit vor dem Gesicht herumfuchteln kann. Anzünden lässt sich keiner, aber jeder hat etwas dazu zu sagen */
export const frisuren = (z) => Object.values(z.gaeste).filter((g) => g.raum === 's' && !(g.liegt > 0) && !g.traeger && !g.fliegt && !(g.feil && (g.feil.faellt || g.feil.liegt || g.feil.auf || g.feil.gebannt !== undefined)) && !(g.blind > z.t) && !(g.nase > z.t));
/** Der Koch hält einem Gast die Flamme vor die Frisur. true: Er hat es gemerkt */
export function anwaermen(k, s, g, weit) {
  const z = k.z, B = zahlen(z), H = (k.gewaermt ||= {}); if (z.phase !== 'abend' || !hatBrenner(z) || !gastVorne(s, frisuren(z), weit, g?.id) || H[g.id] > z.t) return false;
  H[g.id] = z.t + B.gastRuhe; k.sagt(g, k.wahl(B.gast), 2.8); k.ereignis('angewaermt', { g: g.id, wer: s.id }); return true;
}

// ---------- Jedes Bild ----------
export function brennerSchritt(k, dt) {
  const z = k.z; if (!hatBrenner(z)) return; const B = zahlen(z); if (k.flamme) flamme(k, dt, B); for (const s of k.koeche) if (s.brennt) brand(k, s, dt, B);
  // Aufpassen, dass er nie verloren geht: Wer nicht mehr da ist, hat ihn zurückgehängt, und wo er nirgends ist, hängt er am Wagen
  for (const s of Object.values(z.sp)) if (!s.da && s.hand?.art === 'brenner') { s.hand = null; k.neu('sp/' + s.id); }
  if (!z.geraete.brenner && !k.koeche.some((s) => s.hand?.art === 'brenner') && !k.fluege.some((f) => f.ding.art === 'brenner') && !Object.values(z.boden).some((b) => b.ding.art === 'brenner')) { z.geraete.brenner = true; k.neu('geraete'); }
}
/** Vor der Schicht: Er hängt am Wagen, niemand brennt, und niemand weiss, wie lang die Lunte ist. Am Ende der Schicht (ende) ist nur noch jeder Brand aus: Die Spielzeit steht dann still, von selbst ginge er nicht mehr aus */
export function brennerAufraeumen(k, ende) {
  const z = k.z; k.flamme = null; k.brand = {}; for (const s of Object.values(z.sp)) if (s.brennt || s.raucht) s.brennt = s.raucht = 0; if (z.flamme) { z.flamme = null; k.neu('flamme'); } if (ende) return;
  k.gewaermt = null; k.lunte = null; k.glut = 0; k.hustet = 99; k.gebracht = null; k.flambiert = null; if (hatBrenner(z)) { z.geraete.brenner = true; z.flamme = null; } else delete z.flamme;
}
/** Die Schlagzeile, wenn heute jemand gebrannt hat, oder null */
export function brennerZeile(k) {
  if (!k.flambiert || k.r() > 0.7) return null; const D = datenVon(k.z.ort), Z = D.BRENNER.zeile, G = k.gebracht; return k.wahl(G ? Z.bringt : Z.sonst)({ koch: k.flambiert, gast: G?.gast, was: G && D.GERICHTE[G.gericht].name });
}
/** Wohin mit ihm, wenn ihn schon jemand in der Hand hat: zum nächsten Teller, dem noch Feuer fehlt, sonst an den Wagen */
export function brennerAufgabe(z, dazu) {
  const zu = (id) => { const t = flammbar(z, id); return !!t && !feilGast(z, id)?.feil.niest && !(t.flamme >= zahlen(z).genug); }, g = Object.values(z.gaeste).find((x) => x.feil && zu(x.schiene && !x.sitzt ? x.platz : x.tisch)), p = PLAN.PASS.find(zu);
  if (g) dazu(g.schiene && !g.sitzt ? g.platz : g.tisch, 'flammen', `Den Teller von ${g.name} flambieren`, 'flamme'); else if (p) dazu(p, 'flammen', 'Den fertigen Teller flambieren', 'flamme'); else dazu('luxus', 'zurueck', 'Brenner zurückhängen', 'weg');
}
