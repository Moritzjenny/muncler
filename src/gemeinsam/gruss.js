// «Gruss aus der Küche» (Version 27): Wer die Pfanne viel zu fest schwenkt, dem verschluckt der Dunstabzug ein Stück. Es poltert durchs Rohr und über die Decke, im Saal gehen alle Köpfe mit, nur einer merkt nichts. Dann wird es still. Und dann fällt es ihm auf den Kopf.
// Ist es gar, freut er sich: Das kennt er aus feinen Häusern. Ist es roh oder schwarz, wirft er es dem zurück, der geschwenkt hat. Und manchmal sagt er gar nichts und behält es einfach auf.
// Es kommt nicht jedes Mal dort heraus: Manches fällt beim Abzug wieder herunter, und manches klemmt. Klemmt genug, oder fällt drüben jemand um, hustet der Abzug, und dann kommt alles auf einmal.
// Es ist nie Pflicht, zählt nirgends und kostet keinen Stern. Wo kein Abzug hängt (Chilbi, Berghütte), steht über dem Herd die Dachluke offen, und es rollt übers Dach und springt vom Rand (PLAN.KANTE).
//
// Die Kueche ruft: verschluckt (bWeg), grussSchritt (jedes Bild), erschuettert (jemand fällt um, «BUH!»), grussAufraeumen und grussZeile (Zeitung).
// Ereignisse, der Reihe nach: grussWeg (der Abzug hat es), grussPoltert (der Weg übers Rohr), dann grussFaellt und gruss (auf dem Kopf) oder grussDaneben, grussSchmeckt oder grussRetour (er holt aus); grussKlemmt, grussHustet und grussLeer (alles kommt heraus).
// Zustand: g.gruss = { teile, n, seit, art, von, tut, ab, auf } und z.abzug (so viel klemmt). Alles andere steht nur in der Kueche (k.gruss): Wo es herauskommt, weiss vorher niemand.
// Zahlen und Sprüche: GRUSS in daten.js, an und aus mit regeln.gruss. Im Bild: src/spiel/grussbild.js, in der Pfanne: src/spiel/pfannenwurf.js
import { PLAN, RAUM, STATIONEN, freihalten } from './grundriss.js';
import { datenVon, regeln } from './orte/index.js';
import { haeufeln } from './flink.js';
import { istKind } from './feilschen.js';
import { bahn, nachJemandem } from './schuld.js';
import { reizen } from './schlacht.js';

const R3 = (x) => Math.round(x * 1000) / 1000, klemme = (x, a, b) => Math.max(a, Math.min(b, x)), zahlen = (z) => datenVon(z.ort).GRUSS, spanne = (k, [a, b]) => a + k.r() * (b - a);
const SITZT = ['bestellen', 'wartet', 'schaut', 'isst', 'stamm'], RUHIG = ['ansteht', 'bestellen', 'wartet', 'isst'], ARG = ['gut', 'roh', 'schwarz'];
/** Muss man es braten, bevor man es essen kann? Alles andere schmeckt auch, wie es ist */
const BRATEN = ['kartoffel', 'schnitzel', 'wurst', 'steak', 'roesti', 'ei', 'spiegelei'];

export function grussAufraeumen(k) { k.gruss = { mund: null, unterwegs: [], faellt: [], luft: [], steckt: [], hustet: null, grenze: 0, spaet: Infinity, getroffen: 0, mode: null }; k.z.abzug = 0; }

/** So würde er ein Stück nennen, das ihm auf den Kopf fällt */
const urteil = (z, t) => { const { GAR } = datenVon(z.ort); return Math.max(...t.b) > GAR.verbrannt ? 'schwarz' : BRATEN.includes(t.z) && t.k < GAR.roh ? 'roh' : 'gut'; };
/** Kann ihm gerade etwas auf den Kopf fallen? Wer feilscht, liegt, Schaum im Gesicht hat oder Dienst tut, hat andere Sorgen */
const bereit = (z, g) => g && g.raum === 's' && RUHIG.includes(g.zustand) && !g.gruss && !g.feil && !g.entsetzt && !(g.liegt > 0) && !g.traeger && !g.fliegt && !(g.nase > z.t) && !(g.blind > z.t) && !g.gafft && !g.dienst && !g.fest && !g.wirt;
/** Wen trifft es? Am liebsten den, der schon lange wartet, und nicht zweimal denselben */
function opfer(k) {
  const z = k.z, P = k.gruss, l = Object.values(z.gaeste).filter((g) => bereit(z, g) && ![...P.unterwegs, ...P.faellt, ...P.luft].some((r) => r.wen === g.id));
  return l.map((g) => [g, (P.war?.has(g.id) ? 0.2 : 1) * (1.6 - klemme(g.geduld / (g.geduldMax || 1), 0, 1)) * (0.6 + k.r() * 0.8)]).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}
/** Wo es über dem Herd verschwindet und wieder herauskommt */
const schlund = (gid) => { const A = PLAN.ABZUG, st = STATIONEN[gid] || STATIONEN[PLAN.PFANNEN[0]]; return { x: R3(klemme(st.x, A.x[0] + 0.15, A.x[1] - 0.15)), z: R3((A.z[0] + A.z[1]) / 2) }; };

/** Das Stück t ist aus der Pfanne gid in den Abzug geflogen. Was kurz nacheinander verschwindet, reist zusammen. false: Hier gibt es keinen, oder er ist satt */
export function verschluckt(k, s, gid, t) {
  const z = k.z, P = k.gruss; if (!regeln(z.ort).gruss || !PLAN.ABZUG || STATIONEN[gid]?.art !== 'pfanne' || z.phase !== 'abend') return false; if (P.mund && P.mund.wer !== s.id) abfahrt(k);
  const M = (P.mund ||= { wer: s.id, gid, teile: [], ab: z.t + 0.45 }); if (M.teile.length >= zahlen(z).hoechstens) return false;
  k.ereignis('grussWeg', { z: gid, wer: s.id, teil: { ...t } }); haeufeln([t]); delete t.salz; M.teile.push(t); k.zahlen.geschluckt = (k.zahlen.geschluckt || 0) + 1; return true;
}

/** Los geht die Reise. Der Weg führt über Decke und Wand bis über den Gast, wen es trifft. Bis zum ersten Treffer einer Schicht klemmt nichts und kommt nichts zurück, sofern ein Gast da ist: Zuerst soll man sehen, wohin das führt */
function abfahrt(k) {
  const z = k.z, G = zahlen(z), P = k.gruss, M = P.mund; P.mund = null; const g = opfer(k), u = k.r(), wie = g && !P.war ? 'gast' : u < G.klemmt ? 'klemmt' : !g || u < G.klemmt + G.zurueck ? 'zurueck' : 'gast', S = RAUM.s;
  const ziel = g || { raum: 's', x: (S.x0 + S.x1) / 2, z: (S.z0 + S.z1) / 2 }, wege = bahn(ziel, 'k', schlund(M.gid)).wege.reverse().map((w) => ({ raum: w.raum, von: w.nach, nach: w.von, l: R3(w.l) }));
  const bis = wie === 'gast' ? 1 : wie === 'klemmt' ? 0.3 + k.r() * 0.45 : 0.35 + k.r() * 0.3, lang = wege.reduce((a, w) => a + w.l, 0) * bis * (wie === 'zurueck' ? 2 : 1), dauer = R3(klemme(lang / G.tempo, ...G.reise) * (0.9 + k.r() * 0.25)), still = R3(spanne(k, G.still));
  const klopft = []; for (let t = 0.1 + k.r() * 0.12; t < dauer - 0.05; t += k.r() < 0.35 ? 0.11 + k.r() * 0.05 : 0.2 + k.r() * 0.26) klopft.push(R3(t / dauer));      // einmal hier, zweimal dort: So klingt etwas, das irgendwo hinunterrollt
  P.unterwegs.push({ ...M, wie, wen: wie === 'gast' ? g.id : null, bis: z.t + dauer + (wie === 'klemmt' ? 0.5 : still) }); k.ereignis('grussPoltert', { z: M.gid, wer: M.wer, wege, bis: R3(bis), zurueck: wie === 'zurueck' || undefined, dauer, still, klopft, wen: wie === 'gast' ? g.id : undefined, n: M.teile.length });
}
function ankunft(k, r) {
  const z = k.z, G = zahlen(z), P = k.gruss;
  if (r.wie === 'klemmt') { if (!P.steckt.length) { P.spaet = z.t + spanne(k, G.spaet); P.grenze = Math.round(spanne(k, G.voll)); } P.steckt.push(...r.teile.map((t) => ({ t, von: r.wer, gid: r.gid }))); z.abzug = P.steckt.length; k.neu('abzug'); k.ereignis('grussKlemmt', { n: P.steckt.length }); if (P.steckt.length >= P.grenze) husten(k, 1.4); return; }
  if (r.wie === 'zurueck') { r.teile.forEach((t, i) => P.faellt.push({ ab: z.t + i * 0.22, t, von: r.wer, herd: r.gid })); return; }
  const da = z.gaeste[r.wen], g = da && (bereit(z, da) || (da.feil && !da.feil.faellt && !(da.liegt > 0))) ? da : opfer(k); if (!g) { r.teile.forEach((t, i) => P.faellt.push({ ab: z.t + i * 0.22, t, von: r.wer, herd: r.gid })); return; }      // Ist er unterdessen gegangen, trifft es den Nächsten. Feilscht er eben, behält er es dabei auf
  r.teile.forEach((t, i) => P.faellt.push({ ab: z.t + G.folgt[Math.min(i, G.folgt.length - 1)], t, von: r.wer, wen: g.id, x: g.x, z: g.z }));
}
/** Er rattert, alle schauen hinauf, und dann kommt alles auf einmal: Jeder Gast bekommt eines, der Rest fällt in der Küche herunter, und wer am Herd steht, ist schwarz */
function husten(k, warten = 0) { const z = k.z, G = zahlen(z), P = k.gruss; if (P.hustet || !P.steckt.length) return; P.hustet = { ab: z.t + warten, bis: z.t + warten + G.hustet, laut: false }; }
function ausgehustet(k) {
  const z = k.z, G = zahlen(z), P = k.gruss, l = P.steckt; P.steckt = []; P.hustet = null; P.spaet = Infinity; z.abzug = 0; k.neu('abzug'); const O = schlund(l[0]?.gid), koch = k.koeche.filter((o) => o.raum === 'k' && !o.traeger && !o.fliegt && Math.hypot(o.x - O.x, o.z - O.z) < G.russ), gaeste = [];
  for (let g; gaeste.length < l.length - (koch.length && l.length > 1 ? 1 : 0) && (g = opfer(k)); ) { gaeste.push(g); const { t, von } = l[gaeste.length - 1]; P.faellt.push({ ab: z.t + 0.12 + gaeste.length * 0.16 + k.r() * 0.12, t, von, wen: g.id, x: g.x, z: g.z }); }
  l.slice(gaeste.length).forEach(({ t, von, gid }, i) => P.faellt.push({ ab: z.t + i * 0.14, t, von, herd: gid })); for (const o of koch) { o.fleck = { art: 'russ', bis: R3(z.t + datenVon(z.ort).STREICH.fleck) }; k.neu('sp/' + o.id); }
  k.ereignis('grussLeer', { n: l.length, z: l[0]?.gid, russ: koch.map((o) => o.id) }); k.zahlen.gehustet = (k.zahlen.gehustet || 0) + 1;
}
/** Es hat gerumst (jemand ist umgefallen, jemand hat «BUH!» gerufen): Was klemmt, kann sich lösen */
export function erschuettert(k) { if (k.gruss?.steckt.length && !k.gruss.hustet && k.r() < zahlen(k.z).loest) husten(k, 0.7); }

export function grussSchritt(k) {
  const z = k.z, P = k.gruss; if (!P || !regeln(z.ort).gruss) return;
  if (P.mund && z.t >= P.mund.ab) abfahrt(k); if (P.unterwegs.length) { const da = P.unterwegs.filter((r) => z.t >= r.bis); if (da.length) { P.unterwegs = P.unterwegs.filter((r) => !da.includes(r)); for (const r of da) ankunft(k, r); } }
  if (P.steckt.length && z.t >= P.spaet) husten(k); if (P.hustet && z.t >= P.hustet.ab && !P.hustet.laut) { P.hustet.laut = true; k.ereignis('grussHustet', { dauer: R3(P.hustet.bis - z.t), n: P.steckt.length, z: P.steckt[0].gid }); } if (P.hustet && z.t >= P.hustet.bis) ausgehustet(k);
  if (P.faellt.length) { const jetzt = P.faellt.filter((q) => z.t >= q.ab); if (jetzt.length) { P.faellt = P.faellt.filter((q) => !jetzt.includes(q)); for (const q of jetzt) fallen(k, q); } }
  if (P.luft.length) { const da = P.luft.filter((q) => z.t >= q.am); if (da.length) { P.luft = P.luft.filter((q) => !da.includes(q)); for (const q of da) landen(k, q); } }
  for (const g of Object.values(z.gaeste)) if (g.gruss) aufDemKopf(k, g);
}

/** So hoch ist der Kopf, auf den es fällt (m), ungefähr. Wie gross der Gast wirklich ist, weiss nur das Bild */
const scheitel = (g) => (g.sitzt || (!PLAN.SCHIENE && SITZT.includes(g.zustand)) ? 1.32 : 1.52);
/** Ein Stück kommt heraus: beim Abzug in hohem Bogen auf den, der davorsteht, bei den Gästen senkrecht von der Decke. Draussen springt es vom Rand des Dachs, bis zu ihm */
function fallen(k, q) {
  const z = k.z;
  if (q.herd) {
    const A = PLAN.ABZUG, O = schlund(q.herd), x = O.x + (k.r() - 0.5) * 0.4, zz = A.ende - 0.2, o = k.koeche.filter((s) => s.raum === 'k' && !(s.liegt > 0) && !s.traeger && !s.fliegt && Math.hypot(s.x - x, s.z - zz) < 1.7).sort((a, b) => Math.hypot(a.x - x, a.z - zz) - Math.hypot(b.x - x, b.z - zz))[0], y = Math.min(A.y, 2.3) - 0.05, t = 0.42;
    const f = { id: k.id(), ding: { art: 'stuecke', teile: [q.t] }, von: null, t: 0, raum: 'k', x: R3(x), y, z: R3(zz), vx: o ? (o.x - x) / t : (k.r() - 0.5) * 0.6, vy: o ? (1.35 - y) / t + 4.9 * t : 0.4, vz: o ? (o.z - zz) / t : 0.3 + k.r() * 0.5, panne: true }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, abzug: true }); return;      // panne: Was in der Küche herunterfällt, geht die Gäste nichts an
  }
  const g = z.gaeste[q.wen], da = g?.raum === 's' ? g : q, K = PLAN.KANTE, von = [R3(K?.x ?? da.x), K?.y ?? PLAN.DECKE, R3(K?.z ?? da.z)], dauer = R3(Math.sqrt(Math.max(0.2, von[1] - scheitel(da)) / 4.9) + Math.hypot(da.x - von[0], da.z - von[2]) * 0.11), id = k.id();
  k.gruss.luft.push({ id, am: z.t + dauer, t: q.t, von: q.von, wen: q.wen, x: da.x, z: da.z }); k.ereignis('grussFaellt', { id, g: q.wen, teil: q.t, von, nach: [R3(da.x), R3(da.z)], dauer });
}
/** Es ist unten. Geht der Gast unterdessen ein paar Schritte weiter, trifft es ihn trotzdem (im Bild fliegt es ihm nach); ist er weg, fällt es auf den Boden */
function landen(k, q) {
  const g = k.z.gaeste[q.wen]; if (g && g.raum === 's' && !g.traeger && !g.fliegt && !(g.liegt > 0) && Math.hypot(g.x - q.x, g.z - q.z) < 3) { aufDenKopf(k, g, q); return; }
  const p = freihalten('s', { x: q.x, z: q.z }, 0.2); k.fallen({ raum: 's', id: q.von }, { art: 'stuecke', teile: [q.t] }, p.x, p.z); k.ereignis('grussDaneben', { id: q.id, x: R3(p.x), z: R3(p.z) });
}

/** BONK. Fallen mehrere auf denselben Kopf, liegen sie übereinander, und er erstarrt jedes Mal von Neuem */
function aufDenKopf(k, g, l) {
  const z = k.z, G = zahlen(z), P = k.gruss, neu = !g.gruss, t = l.t, q = (g.gruss ||= { teile: [], n: 0, art: 'gut', von: l.von, tut: null }), wie = urteil(z, t);
  q.teile.push(t); q.n++; q.seit = R3(z.t); if (ARG.indexOf(wie) > ARG.indexOf(q.art)) q.art = wie; if (q.tut !== 'isst') q.tut = null; if (neu) { (P.war ||= new Set()).add(g.id); P.getroffen++; q.auf = !!g.feil || g.zustand === 'geht' || (!g.kritiker && k.r() < G.behaelt) || undefined; } k.neu('gaeste/' + g.id);
  k.ereignis('gruss', { g: g.id, wer: l.von, id: l.id, n: q.n, art: q.art, zutat: t.z, auf: q.auf }); k.zahlen.gruss = (k.zahlen.gruss || 0) + 1;
}
/** Der Nächste am selben Ort, der gerade nichts anderes zu tun hat: Er hat es gesehen */
const daneben = (k, g) => Object.values(k.z.gaeste).filter((o) => o !== g && bereit(k.z, o) && Math.hypot(o.x - g.x, o.z - g.z) < 3.4).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0];

/** Was er damit macht: starren, etwas sagen, und dann essen oder zurückwerfen. Oder nichts */
function aufDemKopf(k, g) {
  const z = k.z, G = zahlen(z), P = k.gruss, q = g.gruss, u = z.t - q.seit; if (g.liegt > 0 || g.traeger || g.fliegt) return herunter(k, g); if (g.feil && q.tut !== 'isst' && q.tut !== 'wirft') q.auf = true;      // Wer eben um den Preis feilscht, hat keine Zeit dafür: Es bleibt oben, und niemand spricht es an
  if (q.auf) {
    if (!q.wort && u > G.starrt + 0.7) { q.wort = true; if (!g.feil && g.zustand !== 'geht') { const o = daneben(k, g); if (o) { k.sagt(o, k.wahl(G.nachbar), 2.4); q.antwort = z.t + 2.2; } } } else if (q.antwort && z.t >= q.antwort) { q.antwort = 0; if (!g.feil && g.zustand !== 'geht') k.sagt(g, k.wahl(G.antwort), 2.8); }
    if (g.zustand === 'geht' && !q.fort) { q.fort = true; P.mode = { name: g.name, was: wemfall(z, q.teile[0]) }; } return;
  }
  if (!q.tut) { if (u < G.starrt) return; Object.assign(q, { tut: 'sagt', ab: R3(z.t) }); k.sagt(g, k.wahl(q.art !== 'gut' ? G[q.art] : q.sprach ? G.noch : istKind(z, g) ? G.kind : g.kritiker ? G.kritiker : G.gut), 2.6); q.sprach = true; k.neu('gaeste/' + g.id); return; }
  if (q.tut === 'sagt' && z.t >= q.ab + G.spricht && !P.luft.some((p) => p.wen === g.id) && !P.faellt.some((p) => p.wen === g.id && p.ab < z.t + 0.9)) { Object.assign(q, { tut: q.art === 'gut' ? 'isst' : 'wirft', ab: R3(z.t) }); k.neu('gaeste/' + g.id); if (q.tut === 'wirft') k.ereignis('grussRetour', { g: g.id, wen: q.von }); return; }
  if (q.tut === 'isst' && z.t >= q.ab + G.isst) { delete g.gruss; if (['ansteht', 'bestellen', 'wartet'].includes(g.zustand) && g.geduldMax > 1) g.geduld = Math.min(g.geduldMax, g.geduld + g.geduldMax * G.geduld); k.neu('gaeste/' + g.id); k.ereignis('grussSchmeckt', { g: g.id }); const o = k.r() < 0.7 && daneben(k, g); if (o) k.sagt(o, k.wahl(G.neid), 2.4); }
  else if (q.tut === 'wirft' && z.t >= q.ab + G.holt) zurueckwerfen(k, g);
}
const wemfall = (z, t) => datenVon(z.ort).ZUTATEN[t.z].ein.replace(/^eine /, 'einer ').replace(/^ein /, 'einem ');
/** Annahme verweigert: Er wirft es dem zurück, der es losgeschickt hat, wo immer der gerade steht */
function zurueckwerfen(k, g) {
  const z = k.z, G = zahlen(z), q = g.gruss, o = z.sp[q.von]; delete g.gruss; k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(G.retour), 1.6); haeufeln(q.teile); const ding = { art: 'stuecke', teile: q.teile };
  if (o?.da && !o.traeger && !o.fliegt) { reizen(k, g, 'k:' + o.id); nachJemandem(k, g, o, ding, null, [], { retour: true }); } else { const p = freihalten('s', { x: g.x + 0.5, z: g.z + 0.3 }, 0.2); k.fallen({ raum: 's' }, ding, p.x, p.z); }
}
/** Er liegt oder wird davongetragen: Es fällt ihm vom Kopf */
function herunter(k, g) { const q = g.gruss, p = freihalten(g.raum, { x: g.x + Math.sin(g.w || 0) * 0.5, z: g.z + Math.cos(g.w || 0) * 0.5 }, 0.2); delete g.gruss; haeufeln(q.teile); k.fallen({ raum: g.raum }, { art: 'stuecke', teile: q.teile }, p.x, p.z); k.neu('gaeste/' + g.id); }

/** Die Zeitung schreibt darüber, wenn einer damit nach Hause ging oder es heute ein paar getroffen hat */
export function grussZeile(k) { const P = k.gruss, Z = zahlen(k.z).zeilen; if (!(P?.mode || P?.getroffen >= 3) || k.r() > 0.7) return null; return P.mode ? k.wahl(Z.behaelt)(P.mode) : P.getroffen >= 3 ? k.wahl(Z.regen)({ n: P.getroffen }) : null; }
