// Wienerli, der Dackel (Version 29). «Bitte nicht FÜTTERN!» steht auf dem Schild an seinem Hals, und jeder kann es.
// Jeder Bissen wandert als Beule durch den ganzen Hund, und erst hinten macht es PLOPP: Dann ist er länger. Sein Leib liegt immer dort, wo der Kopf schon war (spur.js). Je länger er ist, desto höher kommt er, wenn er sich aufrichtet: zuerst bis zum Brett, dann über die Durchreiche, dem Gast ins Gesicht.
// Er nimmt nie jemandem etwas weg, er schaut nur. Er frisst, was man ihm gibt oder zuwirft, was über den Brettrand segelt, was ein Gast heimlich fallen lässt und was am Boden liegt. Dort schnuppert er zuerst eine Weile: Wer schneller ist, hebt es ihm vor der Nase weg.
// Ab einer gewissen Länge knurrt nach jedem Bissen sein Bauch, und je länger er ist, desto eher hört es nicht mehr auf. Dann werden die Backen voll, er sucht sich jemanden, stellt sich vor ihn hin, es wird still, und BÜÄÄRPS: Alles, was er gefressen hat, kommt wieder heraus, unversehrt, und sein Hinterteil saust den ganzen Weg nach vorn.
// Ruft ihn jemand (T, «Wienerli!» oder «Essen ist fertig!»), kommt er gerannt. Wer sich hinten festhält (Q), fährt mit, um jede Ecke. Nach Feierabend holt ihn Frau Tüpfli wieder ab und zahlt nach Metern.
// Nichts davon kostet einen Stern, einen Gast oder einen Teller, und nichts davon muss man tun. Solange jemand feilscht oder das Essen fliegt, fängt er nichts Neues an.
//
// Die Kueche ruft: dackelAufraeumen, dackelAnmelden (die Schicht beginnt), dackelSchritt, dackelGast (Frau Tüpfli geht ihre eigenen Wege), dackelFlug (Zielhilfe beim Werfen), dackelFaengt (fliegen), dackelTun, dackelVomBrett (bWeg), dackelHalten (packen), dackelLos (zappeln), dackelRuf (bRuf), dackelLage (die Meldung, wo er ist), dackelSpur (für alle, die erst jetzt dazukommen), dackelBleibt (so lange dauert die Schicht noch), dackelSchluss, dackelZeile (Zeitung). In aktionen.js: dackelAktionen, dackelEnde.
// Zustand: z.dackel = { raum, x, z, w, g, auf, l, tut, ab, zu, satz, haelt } oder null. tut: mit (bei Frau Tüpfli), bummelt, hin, schnuppert, bettelt, schaut, knurrt, voll, zielt, ruelpst, staunt, rennt (hinten hängt jemand), heim. zu: wen oder was er anschaut ('s:' Koch, 'g:' Gast, 'b:' am Boden). auf: so hoch hebt er die Brust. e: wo sein Hinterteil ist. haelt: wer hinten dranhängt.
// Was er gefressen hat und was er als Nächstes vorhat, weiss nur die Küche (k.dackel). Ereignisse: dackelKommt, dackelGuetzli, dackelWinselt, dackelHapp, dackelPlopp, dackelKnurrt, dackelGut, dackelVoll, dackelStill, dackelRuelps, dackelRasiert, dackelDaheim, dackelFroh, dackelJault, dackelHaelt, dackelLos, dackelHoert, dackelMeter.
// Zahlen und Sprüche: DACKEL in daten.js, an und aus mit regeln.dackel ('immer': in jeder Schicht). Im Bild: src/spiel/dackelbild.js. Geprüft in test/dackel.test.mjs
import { PLAN, RAUM, STATIONEN, EINGANG, freihalten, heraus, vorTuer, tuerBlick, wegweiser } from './grundriss.js';
import { datenVon, regeln } from './orte/index.js';
import { koerper } from './form.js';
import { haeufeln } from './flink.js';
import { haeltAn, munition } from './schlacht.js';
import { Spur, hinten, hochBei } from './spur.js';

const TAU = Math.PI * 2, R3 = (x) => Math.round(x * 1000) / 1000, klemme = (x, a, b) => Math.max(a, Math.min(b, x)), winkel = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), spanne = (k, [a, b]) => a + k.r() * (b - a);
const zahlen = (z) => datenVon(z.ort).DACKEL, liegtDa = (s) => s.liegt > 0 || !!s.traeger || !!s.fliegt, DA = ['bestellen', 'wartet', 'schaut', 'isst', 'stamm', 'ansteht'], SATT = ['voll', 'zielt', 'ruelpst'];
/** Lässt sich das fressen? h: was jemand in der Hand hat */
export const fressbar = (h) => (h?.art === 'stuecke' ? h.teile.length > 0 : h?.art === 'teller' ? !h.dreckig && h.teile?.length > 0 : h?.art === 'sack');
/** So viele Meter misst er von der Nase bis zum Schwanz */
export const meter = (z, l) => Math.round((l + zahlen(z).dazu) * 10) / 10;
export const meterText = (m) => m.toFixed(1).replace('.', ',');

export function dackelAufraeumen(k) { k.z.dackel = null; k.dackel = null; }
/** Die Schicht beginnt: Kommt er heute? k.hund weiss der Browser dessen, der die Küche aufmacht: { mal: so oft war er schon da, seit: so viele Schichten ist das her } */
export function dackelAnmelden(k) {
  const z = k.z, P = zahlen(z), R = regeln(z.ort).dackel, H = k.hund; if (!R || (R !== 'immer' && (!H || z.stufe === 1))) return; const kommt = R === 'immer' || !H.mal || H.seit >= P.alle || (H.seit === P.alle - 1 && k.r() < 0.5); if (!kommt) { H.seit++; return; }
  k.dackel = { ab: P.kommt[R === 'immer' ? 0 : 1], spur: new Spur(), mal: H?.mal || 0, szene: null, wer: null, bauch: [], beulen: [], spaeter: [], mampft: 0, ziel: null, bis: 0, hoch: 0, faellig: false, knurrt: false, durch: null, ruhe: 0, gast: 0, saal: 0, satt: {}, gesagt: new Set(), schuld: null, spuckt: [], von: 0, dauer: 0, um: null, spaet: 0, jaultAb: 0, waehlt: 0, laengster: 0, wieder: 0, gut: 0, letzt: null, strecke: [], wild: 0, sah: null };
}
/** Was der Browser über seine früheren Besuche erzählt */
export const hundAus = (d) => (d && typeof d === 'object' ? { mal: klemme(Math.floor(d.mal) || 0, 0, 999), seit: klemme(Math.floor(d.seit) || 0, 0, 99) } : null);

// ---------- Kleinigkeiten ----------
const setze = (k, was, mehr = {}) => { Object.assign(k.z.dackel, { tut: was, ab: R3(k.z.t), zu: null, ...mehr }); k.neu('dackel'); };
const schaut = (k, zu) => { const d = k.z.dackel; if (d.zu !== zu) { d.zu = zu; k.neu('dackel'); } };
const spaeter = (k, in_, tu) => k.dackel.spaeter.push({ ab: k.z.t + in_, tu });
/** Vor seiner Schnauze */
const maul = (d) => ({ x: d.x + Math.sin(d.w) * 0.24, z: d.z + Math.cos(d.w) * 0.24 });
/** Es ist gerade etwas anderes los, das alle anschauen: Dann knurrt er nicht und rülpst nicht */
const laerm = (z) => !!z.schlacht?.an || z.haube?.wo === 'drauf' || Object.values(z.gaeste).some((g) => (g.feil && !g.feil.liegt) || ['zurKueche', 'inKueche', 'getragen'].includes(g.zustand));
/** So lang ist er in diesem Augenblick: Beim Rülpsen saust das Hinterteil heim, zuerst langsam, dann immer schneller */
const laenge = (k, d) => { const H = k.dackel; if (d.tut !== 'ruelpst') return d.l; const u = klemme((k.z.t - d.ab) / H.dauer, 0, 1); return H.von - (H.von - zahlen(k.z).kurz) * u ** 1.7; };
/** Wo sein Hinterteil gerade liegt */
const ende = (k, d) => k.dackel.spur.bei(hinten(laenge(k, d), d.auf));
/** Um so viel macht ihn das länger */
function bissen(z, ding) { const [m, v, a, b] = zahlen(z).bissen; return ding?.teile?.length ? klemme(m * Math.cbrt(ding.teile.reduce((s, t) => s + koerper(t).volumen, 0) / v), a, b) : ding ? b : m * 0.75; }

// ---------- Laufen ----------
/** Einen Schritt zum Ziel ({ raum, x, z }), um die Möbel herum, durch die Schwingtür. frei: geradeaus, ohne auf Möbel zu achten (draussen vor dem Eingang). Liefert, wie weit es noch ist */
function laeuft(k, d, ziel, tempo, dt, frei) {
  const H = k.dackel; if (d.auf > 0.05) { H.hoch = 0; return 9; }
  if (ziel.raum !== d.raum) { const v = vorTuer(d.raum, 0.6); if (weit(d, v) < 0.25) { durch(k, d); return 9; } schreitet(d, v, tempo, dt); return 9; }
  schreitet(d, ziel, tempo, dt, frei); return weit(d, ziel);
}
function schreitet(d, ziel, tempo, dt, frei) {
  const l = weit(d, ziel); if (l < 0.03) return; let a = ziel.x - d.x, b = ziel.z - d.z; if (!frei && l > 0.75) [a, b] = wegweiser(d.raum, d, { x: Math.round(ziel.x / 0.4) * 0.4, z: Math.round(ziel.z / 0.4) * 0.4 }, 0.2);
  const u = winkel(Math.atan2(a, b) - d.w), q = Math.abs(u); dreht(d, Math.atan2(a, b), dt * Math.max(1, tempo / 2.2)); const s = Math.min(tempo * (q > 1.2 ? 0.22 : q > 0.6 ? 0.6 : 1) * dt, l), p = { x: d.x + Math.sin(d.w) * s, z: d.z + Math.cos(d.w) * s }; if (!frei) freihalten(d.raum, p, 0.17); d.x = R3(p.x); d.z = R3(p.z); d.g = 1;
}
const dreht = (d, w, dt) => { const u = winkel(w - d.w); d.w = R3(winkel(d.w + klemme(u, -3.6 * dt, 3.6 * dt))); return Math.abs(u); };
/** Durch die Schwingtür, der Nase nach: Die Flügel schwingen auf, und sein Leib liegt danach dazwischen */
function durch(k, d) { const A = d.raum, B = A === 'k' ? 's' : 'k', rein = vorTuer(A, -0.1); k.dackel.durch = [{ ...rein }, { raum: B, ...vorTuer(B, -0.1), w: tuerBlick(B) }, { ...vorTuer(B, 0.6) }]; }
function geradeaus(k, d, dt) {
  const H = k.dackel, q = H.durch[0], T = zahlen(k.z).tempo, tempo = d.tut === 'rennt' ? T.rennt : T.tuer; if (d.auf > 0.05) { H.hoch = 0; return; }
  if (q.raum) { H.spur.kopf(d.raum, d.x, d.z); Object.assign(d, { raum: q.raum, x: q.x, z: q.z, w: R3(q.w) }); H.durch.shift(); k.neu('dackel'); k.ereignis('tuer', { raum: d.raum, hund: true }); return; }
  schreitet(d, q, tempo, dt, true); if (weit(d, q) < 0.09) { H.durch.shift(); if (!H.durch.length) H.durch = null; }
}

// ---------- Fressen ----------
/** HAPP. ding: was er schluckt (nichts: ein Guetzli). wer: der Koch, der es ihm gegeben hat. woher: 's:', 'g:' oder 'b:' mit Kennung, f: ein Flug */
function happ(k, d, ding, { wer = null, woher = null, f, still } = {}) {
  const z = k.z, P = zahlen(z), H = k.dackel, da = d.l + H.beulen.reduce((s, b) => s + b.m, 0), m = Math.max(0, Math.min(bissen(z, ding), P.hoechstens - da)), dauer = R3(P.kaut + klemme(d.l / P.schluckt[0], 0.4, P.schluckt[1])), p = maul(d);
  if (ding) H.bauch.push({ ding, von: wer }); H.beulen.push({ ab: z.t + dauer, m }); H.mampft = z.t + P.pause; if (wer) { H.schuld = wer; k.zaehle(wer, 'dackel'); } k.zahlen.dackel = (k.zahlen.dackel || 0) + 1;
  if (wer) nochEiner(k); k.ereignis('dackelHapp', { wer, woher, f, zutat: ding ? ding.teile?.[0]?.z || ding.zutat : undefined, m: R3(m), dauer, l: d.l, n: H.bauch.length, raum: d.raum, x: R3(p.x), y: R3(0.3 + d.auf), z: R3(p.z), sagt: wer && !still && k.r() < 0.45 ? k.wahl(P.kochGibt) : undefined });
}
/** Was unterwegs ist, kommt hinten an: PLOPP, er ist länger. Ab dann kann es sein, dass es ihm zu viel wird */
function beulen(k, d) {
  const z = k.z, P = zahlen(z), H = k.dackel, l = H.beulen.filter((b) => z.t >= b.ab); if (!l.length) return; H.beulen = H.beulen.filter((b) => z.t < b.ab);
  for (const b of l) { d.l = R3(d.l + b.m); k.ereignis('dackelPlopp', { l: d.l, m: R3(b.m) }); if (d.l >= P.knurrt.ab) { H.knurrt = true; if (z.t >= H.wieder && k.r() < P.knurrt.je * (d.l - P.knurrt.ab) + P.knurrt.mehr * H.gut) H.faellig = true; } } H.laengster = Math.max(H.laengster, d.l); k.neu('dackel');
}
/** Hier am Boden liegt etwas zu fressen: das Nächste */
const amBoden = (k, d) => Object.values(k.z.boden).filter((b) => b.raum === d.raum && fressbar(b.ding) && !(k.dackel.satt['b:' + b.id] > k.z.t)).sort((a, b) => weit(a, d) - weit(b, d))[0];
/** Jemand hat etwas Gutes in der Hand oder kocht gerade damit. satt: Von dem hat er für eine Weile genug */
function traeger(k, d) {
  const z = k.z, P = zahlen(z), H = k.dackel, duftet = (s) => (fressbar(s.hand) ? 0 : ['brett', 'pfanne'].includes(STATIONEN[s.mini]?.art) && z.gef[s.mini]?.teile.length ? 1.2 : 9);
  return k.koeche.filter((s) => s.raum === d.raum && !liegtDa(s) && !(H.satt[s.id] > z.t) && duftet(s) < 9 && weit(s, d) < P.riecht).sort((a, b) => weit(a, d) + duftet(a) - weit(b, d) - duftet(b))[0];
}

// ---------- Vor einem Gast ----------
/** Wo er sich hinstellt, um diesem Gast ins Gesicht zu schauen: { raum, x, z, w, hoch }. An der Durchreiche von der Küche aus, sonst neben ihm */
function vorGast(k, d, g) {
  const L = PLAN.DURCH, st = STATIONEN[g.platz]; let best = null; if (d.raum === 'k') {
    if (!L || !st || !PLAN.SCHIENE || g.sitzt || g.raum !== 's') return null; const gx = g.x + (L.a === 'x' ? L.d : 0), gz = g.z + (L.a === 'z' ? L.d : 0), neben = Math.min(0.42, ...Object.values(STATIONEN).filter((q) => q.art === 'pass' && q !== st).map((q) => Math.abs(q[L.b] - st[L.b]) / 2));      // neben seinem Teller, nicht davor: Dort steht der Koch
    for (const u of [neben, -neben]) { const p = { x: st.x, z: st.z }; p[L.a] -= L.vor * 0.47; p[L.b] += u; const q = freihalten('k', { ...p }, 0.16), n = (p[L.b] < L.offen[0] + 0.2 || p[L.b] > L.offen[1] - 0.2 ? 2 : 0) + (k.koeche.some((s) => s.raum === 'k' && weit(s, q) < 0.45) ? 1 : 0) + Math.hypot(q.x - p.x, q.z - p.z) * 3 + weit(d, q) * 0.1; if (!best || n < best.n) best = { n, p: q }; } return { raum: 'k', ...best.p, w: Math.atan2(gx - best.p.x, gz - best.p.z), hoch: 0.82 };
  }
  if (g.raum !== d.raum) return null; for (const u of [1.35, -1.35, 0.7, -0.7, 2.2, -2.2]) { const x = g.x + Math.sin(g.w + u) * 0.68, z = g.z + Math.cos(g.w + u) * 0.68, p = freihalten('s', { x, z }, 0.17), n = Math.hypot(p.x - x, p.z - z) + Math.abs(u) * 0.05 + weit(d, p) * 0.04; if (!best || n < best.n) best = { n, p }; }
  return { raum: 's', ...best.p, w: Math.atan2(g.x - best.p.x, g.z - best.p.z), hoch: PLAN.SCHIENE && !g.sitzt ? 0.8 : 0.5 };
}
const ruhigerGast = (z, g) => DA.includes(g.zustand) && g.raum === 's' && !g.tuepfli && !g.feil && !g.rache && !g.gruss && !g.gafft && !g.entsetzt && !(g.liegt > 0) && !g.traeger && !g.fliegt && !(g.nase > z.t) && !(g.blind > z.t);
/** Feilscht gleich neben diesem Gast jemand? Dann ist dort kein Platz für einen Dackel: Er stünde vor Gesicht und Preis */
const feilschtDaneben = (z, g) => Object.values(z.gaeste).some((x) => x !== g && x.feil && x.raum === g.raum && weit(x, g) < 1.4);
/** Der Gast, dem er als Nächstes ins Gesicht schaut: zuerst einer, den er noch nicht kennt */
function gastFuer(k, d) { const H = k.dackel, l = Object.values(k.z.gaeste).filter((g) => ruhigerGast(k.z, g) && !feilschtDaneben(k.z, g)).map((g) => [g, vorGast(k, d, g)]).filter(([, o]) => o); return l.sort((a, b) => (H.gesagt.has(a[0].id) ? 9 : 0) + weit(a[1], d) - (H.gesagt.has(b[0].id) ? 9 : 0) - weit(b[1], d))[0]?.[0]; }
/** Gäste geben ihm auch etwas. Heimlich, und jeder glaubt, er sei der Einzige */
function gibt(k, d, g) { const P = zahlen(k.z), ding = munition(k); k.sagt(g, k.wahl(P.gastGibt), 2.2); k.ereignis('dackelGuetzli', { g: g.id, zutat: ding.teile[0].z }); spaeter(k, 0.6, () => { if (k.z.dackel === d && !SATT.includes(d.tut)) happ(k, d, ding, { woher: 'g:' + g.id }); }); }

// ---------- Was er gerade tut ----------
const TUT = {
  bummelt(k, d, dt) {
    const z = k.z, P = zahlen(z), H = k.dackel; H.hoch = 0; if (z.t < H.ruhe) return; if (z.t >= H.waehlt) { H.waehlt = z.t + 0.3; if (waehlt(k, d)) return; }
    if (!(H.ziel?.bis > z.t)) { const R = RAUM[d.raum], p = freihalten(d.raum, { x: spanne(k, [R.x0 + 0.5, R.x1 - 0.5]), z: spanne(k, [R.z0 + 0.6, R.z1 - 0.5]) }, 0.3); H.ziel = { raum: d.raum, x: p.x, z: p.z, bis: z.t + 7 }; }
    if (laeuft(k, d, H.ziel, P.tempo.bummelt, dt) < 0.25) { H.ziel = null; H.ruhe = z.t + spanne(k, P.steht); }
  },
  hin(k, d, dt) { if (k.dackel.ziel?.ruf) return zumRufer(k, d, dt); const b = k.z.boden[k.dackel.ziel?.b]; if (!b || b.raum !== d.raum || !fressbar(b.ding)) return enttaeuscht(k, d); if (k.z.t > d.ab + 7) { k.dackel.satt['b:' + b.id] = k.z.t + 9; return setze(k, 'bummelt'); } schaut(k, 'b:' + b.id); if (laeuft(k, d, b, zahlen(k.z).tempo.hin, dt) < 0.3) setze(k, 'schnuppert', { zu: 'b:' + b.id }); },
  schnuppert(k, d, dt) { const z = k.z, b = z.boden[k.dackel.ziel?.b]; if (!b || !fressbar(b.ding)) return enttaeuscht(k, d); dreht(d, Math.atan2(b.x - d.x, b.z - d.z), dt); if (z.t < d.ab + zahlen(z).schnuppert) return; delete z.boden[b.id]; k.neu('boden/' + b.id); happ(k, d, b.ding, { woher: 'b:' + b.id }); k.dackel.ruhe = z.t + 1; setze(k, 'bummelt'); },
  bettelt(k, d, dt) {
    const z = k.z, P = zahlen(z), H = k.dackel, s = z.sp[d.zu?.slice(2)], kocht = s && !fressbar(s.hand) && ['brett', 'pfanne'].includes(STATIONEN[s.mini]?.art); if (kocht || fressbar(s?.hand)) H.roch = z.t; if (!s?.da || liegtDa(s) || z.t > H.roch + P.hofft || z.t > H.bis) { if (s) H.satt[s.id] = z.t + P.satt; H.ruhe = z.t + 0.6; return setze(k, 'bummelt'); }
    const o = s.raum === d.raum && kocht && amRand(k, d, s); if (o) { if (weit(d, o) > (d.auf > 0.05 ? 0.3 : 0.1)) { laeuft(k, d, o, P.tempo.hin, dt); return; } if (d.auf <= 0.05) H.bis = Math.max(H.bis, z.t + P.bettelt); dreht(d, o.w, dt); H.hoch = o.hoch; return; }
    const n = s.raum === d.raum ? weit(s, d) : 9; if (n > (d.auf > 0.05 ? P.nah[1] : P.nah[0])) { laeuft(k, d, s, klemme(P.tempo.folgt[0] + (n - 1) * 0.7, ...P.tempo.folgt) + (d.haelt.length ? 0.4 : 0), dt); H.steht = z.t; if (d.haelt.length) H.bis = Math.max(H.bis, z.t + 4); return; }
    dreht(d, Math.atan2(s.x - d.x, s.z - d.z), dt); if (z.t > (H.steht || 0) + 0.5) H.hoch = kocht ? 0.7 : 0.95;
  },
  schaut(k, d, dt) {
    const z = k.z, P = zahlen(z), H = k.dackel, g = z.gaeste[d.zu?.slice(2)], o = g && ruhigerGast(z, g) && !feilschtDaneben(z, g) && vorGast(k, d, g), fertig = () => { H.gast = z.t + spanne(k, P.gastPause); H.ruhe = z.t + 0.4; setze(k, 'bummelt'); }; if (!o || z.t > H.bis) return fertig();
    if (!H.dort) { if (laeuft(k, d, o, P.tempo.hin, dt) < 0.14) { H.dort = z.t; H.bis = z.t + spanne(k, P.schaut); H.gibt = k.r() < P.gibt[hochBei(d.l) < 0.4 ? 0 : 1]; } return; }
    dreht(d, o.w, dt); H.hoch = o.hoch; const u = z.t - H.dort; if (u > 1.5 && !H.redet) { H.redet = true; if (!H.gesagt.has(g.id) || k.r() < 0.5) { H.gesagt.add(g.id); k.sagt(g, k.wahl(hochBei(d.l) < 0.4 ? P.untenSagt : d.l < P.lang ? P.schautSagt : P.langSagt), 2.8); } } if (u > 3.4 && H.gibt && !H.beulen.length) { H.gibt = false; gibt(k, d, g); H.bis = Math.max(H.bis, z.t + 2.4); }
  },
  knurrt(k, d) { const z = k.z, H = k.dackel; if (z.t < d.ab + zahlen(z).knurrt.dauer) return; if (!H.faellig) { H.gut++; k.ereignis('dackelGut', {}); H.ruhe = z.t + 0.3; return setze(k, 'bummelt'); } H.faellig = H.war = false; H.um = H.drueben = null; H.bis = z.t + zahlen(z).sucht; setze(k, 'voll'); k.ereignis('dackelVoll', { l: d.l, n: H.bauch.length }); },
  // Die Backen sind voll. Er sucht sich den Nächsten, und wer davonläuft, hat ihn hinter sich, bis einer näher steht. Ist hier niemand, watschelt er durch die Schwingtür dorthin, wo jemand ist
  voll(k, d, dt) {
    const z = k.z, P = zahlen(z), H = k.dackel, D = H.drueben; if (D) { if ((d.raum !== D.raum || weit(d, D) > 0.4) && z.t < H.bis) { laeuft(k, d, D, P.tempo.voll, dt); return; } H.drueben = null; H.bis = z.t + P.sucht; }
    const o = opfer(k, d); if (!o && !H.war) { H.war = true; const B = d.raum === 'k' ? 's' : 'k'; if (k.koeche.some((s) => s.raum === B && !liegtDa(s)) || (B === 's' && Object.values(z.gaeste).some((g) => ruhigerGast(z, g)))) { const p = vorTuer(B, 1.3); freihalten(B, p, 0.3); H.drueben = { raum: B, x: p.x, z: p.z }; H.bis = z.t + 14; return; } }
    if (!o) { if (z.t > H.bis - P.sucht * 0.6) zielt(k, d, null); return; } H.um = o.id; schaut(k, o.id); if (laeuft(k, d, o, P.tempo.voll, dt) < o.nah || z.t > H.bis) zielt(k, d, o.id);
  },
  zielt(k, d, dt) { const z = k.z, H = k.dackel, o = opfer(k, d, H.um); if (o) { dreht(d, o.w, dt); H.hoch = o.hoch; } if (z.t >= d.ab + zahlen(z).still) ruelpst(k, d, o); },
  ruelpst(k, d) {
    const z = k.z, H = k.dackel, l = H.spuckt.filter((b) => z.t >= b.ab); if (l.length) { H.spuckt = H.spuckt.filter((b) => z.t < b.ab); for (const b of l) spuckt(k, d, b); } rasiert(k, d); if (z.t < d.ab + H.dauer || H.spuckt.length) return;
    d.l = zahlen(z).kurz; H.schuld = null; H.knurrt = H.faellig = false; for (const id of [...d.haelt]) davon(k, d, z.sp[id]); setze(k, 'staunt'); k.ereignis('dackelDaheim', {});
  },
  // Hinten hängt jemand: Er jault, und dann geht er durch, um die Möbel, durch die Schwingtür, an den Gästen vorbei. Dort, wo er stehen bleibt, bleibt nur er stehen
  rennt(k, d, dt) {
    const z = k.z, P = zahlen(z), H = k.dackel, R = P.rennt, q = H.strecke[0]; H.hoch = 0; if (z.t < d.ab + R.schreck) return; if (!d.haelt.length) { H.ruhe = z.t + 1.2; return setze(k, 'bummelt'); } if (!q || z.t > H.bis) return bremst(k, d);
    if (laeuft(k, d, q, P.tempo.rennt, dt) < 0.45) H.strecke.shift(); vorbei(k, d);
  },
  staunt(k, d) { const z = k.z, H = k.dackel; H.hoch = 0; if (z.t > d.ab + zahlen(z).staunt) setze(k, 'bummelt'); },
  heim() {}, mit() {},
};
/** Wer schneidet oder brät, hat ihn bei sich am Tisch: am liebsten gegenüber, das Kinn auf der Kante, sonst links oder rechts neben sich. Ist er noch kurz, sieht man nur zwei Augen. Liefert { raum, x, z, w, hoch } oder null (er reicht noch nicht hinauf, oder es hat keinen Platz) */
function amRand(k, d, s) {
  if (hochBei(d.l) < 0.2) return null; const st = STATIONEN[s.mini], v = Math.round(Math.atan2(s.x - st.x, s.z - st.z) / (Math.PI / 2)) * (Math.PI / 2), nx = Math.sin(v), nz = Math.cos(v);
  for (const [vorn, u] of [[-0.6, 0], [0.46, 0.43], [0.46, -0.43]]) { const p = { x: st.x + nx * vorn + nz * u, z: st.z + nz * vorn - nx * u }, q = freihalten(d.raum, { ...p }, 0.16); if (Math.hypot(q.x - p.x, q.z - p.z) < 0.2 && !k.koeche.some((o) => o !== s && o.raum === d.raum && weit(o, q) < 0.4)) return { raum: d.raum, x: q.x, z: q.z, w: Math.atan2(st.x - q.x, st.z - q.z), hoch: klemme(st.h - 0.44, 0.2, 0.6) }; } return null;
}
/** Gerufen wird er nur einmal: Er spitzt die Ohren, bellt und rennt los, quer durchs Lokal. Und dann schaut er, was es gibt */
export function dackelRuf(k, s) {
  const z = k.z, d = z.dackel, H = k.dackel; if (!d || !H || H.szene || !['bummelt', 'hin', 'schnuppert', 'bettelt', 'schaut'].includes(d.tut)) return; const P = zahlen(z); delete H.satt[s.id]; H.ziel = { ruf: s.id, ab: z.t + P.ruf[0], bis: z.t + P.ruf[1] }; setze(k, 'hin', { zu: 's:' + s.id }); k.ereignis('dackelHoert', { wer: s.id });
}
function zumRufer(k, d, dt) {
  const z = k.z, P = zahlen(z), H = k.dackel, R = H.ziel, s = z.sp[R.ruf]; if (!s?.da || liegtDa(s) || z.t > R.bis) { H.ziel = null; H.ruhe = z.t + 0.6; return setze(k, 'bummelt'); } if (z.t < R.ab) { if (d.raum === s.raum) dreht(d, Math.atan2(s.x - d.x, s.z - d.z), dt); return; }
  if (laeuft(k, d, s, P.tempo.ruf, dt) > P.nah[0] || d.raum !== s.raum) return; H.ziel = null; H.bis = z.t + P.bettelt; H.steht = z.t; H.roch = z.t + 2.4; setze(k, 'bettelt', { zu: 's:' + s.id });
}
/** Jemand hat es ihm vor der Nase weggeholt */
function enttaeuscht(k, d) { const z = k.z, s = k.koeche.filter((x) => x.raum === d.raum).sort((a, b) => weit(a, d) - weit(b, d))[0]; k.dackel.ruhe = z.t + 1.4; setze(k, 'bummelt', { zu: s && weit(s, d) < 2.5 ? 's:' + s.id : null }); k.ereignis('dackelWinselt', {}); }
/** Was jetzt? Zuerst der Boden, dann, wer etwas trägt, dann die Gäste. Steht keine Durchreiche offen, geht er zu ihnen hinaus und wieder zurück. true: Er weiss es */
function waehlt(k, d) {
  const z = k.z, P = zahlen(z), H = k.dackel, g = z.t >= H.gast && !laerm(z) && gastFuer(k, d); if (g) { Object.assign(H, { dort: 0, redet: false, gibt: false, bis: z.t + 7 }); setze(k, 'schaut', { zu: 'g:' + g.id }); return true; }
  const b = z.t > H.mampft && amBoden(k, d); if (b) { H.ziel = { b: b.id }; setze(k, 'hin', { zu: 'b:' + b.id }); return true; }
  const s = !(z.t >= H.saal && d.raum === 's') && traeger(k, d); if (s) { H.bis = z.t + P.bettelt; H.steht = H.roch = z.t; setze(k, 'bettelt', { zu: 's:' + s.id }); return true; }
  if (!PLAN.SCHIENE && z.t >= H.saal) { const hin = d.raum === 'k'; H.saal = z.t + spanne(k, hin ? P.saal : P.kueche); durchDieTuer(k, d); return true; } if (PLAN.SCHIENE && d.raum === 's' && z.t >= H.saal) { H.saal = z.t + 6; durchDieTuer(k, d); return true; }
  return false;
}
function durchDieTuer(k, d) { const B = d.raum === 'k' ? 's' : 'k', p = vorTuer(B, 1.4); freihalten(B, p, 0.3); k.dackel.ziel = { raum: B, x: p.x, z: p.z, bis: k.z.t + 12 }; }

// ---------- BÜÄÄRPS ----------
/** Wen trifft es? Wer am nächsten steht, und am liebsten einen Gast. nur: genau der. Liefert { id, raum, x, z, w, hoch, nah } */
function opfer(k, d, nur) {
  const z = k.z, H = k.dackel, l = []; for (const s of k.koeche) if (s.raum === d.raum && !liegtDa(s) && !(z.haube?.wo === 'drauf' && z.haube.s === s.id)) l.push({ id: 's:' + s.id, raum: s.raum, x: s.x, z: s.z, w: Math.atan2(s.x - d.x, s.z - d.z), hoch: 0.8, nah: 0.85, n: weit(s, d) }); for (const g of Object.values(z.gaeste)) if (ruhigerGast(z, g)) { const o = vorGast(k, d, g); if (o) l.push({ id: 'g:' + g.id, ...o, nah: 0.16, n: weit(o, d) - 1.6 }); }
  if (nur) return l.find((o) => o.id === nur) || null; for (const o of l) if (o.id === H.um) o.n -= 0.5; return l.sort((a, b) => a.n - b.n)[0] || null;
}
function zielt(k, d, wen) { k.dackel.um = wen; setze(k, 'zielt', { zu: wen }); k.ereignis('dackelStill', { zu: wen, l: d.l }); }
function ruelpst(k, d, o) {
  const z = k.z, P = zahlen(z), H = k.dackel, wen = o && (o.id[0] === 's' ? z.sp[o.id.slice(2)] : z.gaeste[o.id.slice(2)]), n = H.bauch.length; H.spuckt = H.bauch.slice(-P.heraus).map((b, i) => ({ ...b, ab: z.t + 0.05 + i * Math.min(0.12, 1.2 / n), i })); H.bauch = []; H.beulen = []; H.gut = 0; H.letzt = null; H.wieder = z.t + P.wieder; H.von = d.l; H.dauer = R3(P.saust[0] + P.saust[1] * d.l); H.um = o?.id || null; k.zahlen.ruelpse = (k.zahlen.ruelpse || 0) + 1;
  setze(k, 'ruelpst', { zu: o?.id || null, dauer: H.dauer }); k.ereignis('dackelRuelps', { zu: o?.id, wer: H.schuld, w: d.w, auf: R3(d.auf), l: d.l, n, dauer: H.dauer, raum: d.raum, x: d.x, z: d.z }); k.notiz('dackelRuelps', { l: d.l, n });
  if (wen && o.id[0] === 's' && weit(wen, d) < 2.1) { const t = H.spuckt[0]?.ding.teile?.[0]?.z; if (t) wen.fleck = { art: t, bis: R3(z.t + datenVon(z.ort).STREICH.fleck) }; k.zaehle(wen.id, 'geplagt'); k.hinfallen(wen, 'umgehauen', Math.sin(d.w) * 3.4, Math.cos(d.w) * 3.4); } else if (wen && o.id[0] === 'g' && !n) k.sagt(wen, k.wahl(P.gastSagt), 2.6);
}
/** Eines nach dem andern fliegt heraus, das erste genau dorthin, wo er hinschaut. Schuld ist, wer ihn gefüttert hat */
function spuckt(k, d, b) {
  const p = maul(d), y = 0.42 + d.auf, w = d.w + (b.i ? (k.r() - 0.5) * 1.5 : 0), v = b.i ? 2.6 + k.r() * 3 : 5.6, H = k.dackel; if (b.ding.teile) haeufeln(b.ding.teile); const f = { id: k.id(), ding: b.ding, raum: d.raum, x: R3(p.x), y: R3(y), z: R3(p.z), vx: Math.sin(w) * v, vy: b.i ? 1.6 + k.r() * 2 : 1.1, vz: Math.cos(w) * v, von: b.von || H.schuld, t: 0.6, hund: true, ...(b.i ? { panne: true } : {}) }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, hund: true });
}
/** Was dem Hinterteil im Weg steht, fällt um */
function rasiert(k, d) {
  const e = ende(k, d), H = k.dackel, v = H.letzt; H.letzt = { ...e }; if (!v || v.raum !== e.raum) return; const dx = e.x - v.x, dz = e.z - v.z, l = Math.hypot(dx, dz); if (l < 1e-3 || laenge(k, d) < 0.8) return;
  for (const s of k.koeche) { if (s.raum !== e.raum || liegtDa(s)) continue; const u = klemme(((s.x - v.x) * dx + (s.z - v.z) * dz) / (l * l), 0, 1); if (Math.hypot(v.x + dx * u - s.x, v.z + dz * u - s.z) < 0.36) { k.hinfallen(s, 'umgehauen', (dx / l) * 2.6, (dz / l) * 2.6); k.ereignis('dackelRasiert', { wer: s.id }); } }
}

// ---------- Hinten festhalten ----------
/** Wo man ihn hinten packen kann: { raum, x, z } oder null (auch im Browser: Dort steht es in der Meldung) */
export const dackelEnde = (z) => (z.dackel?.e && !['mit', 'heim'].includes(z.dackel.tut) ? { raum: z.dackel.e[0], x: z.dackel.e[1], z: z.dackel.e[2] } : null);
export function dackelHalten(k, s) {
  const z = k.z, d = z.dackel, e = dackelEnde(z); if (!e || !k.dackel || e.raum !== s.raum || weit(e, s) > zahlen(z).greift + 0.4 || d.haelt.length > 3) return; k.miniZu(s); Object.assign(s, { traeger: 'dackel', zappel: 0, zapp: k.uhr }); d.haelt = [...d.haelt, s.id]; k.neu('sp/' + s.id); k.neu('dackel'); k.zaehle(s.id, 'schlitten'); k.ereignis('dackelHaelt', { wer: s.id, n: d.haelt.length });
  if (z.t >= k.dackel.wild && !k.dackel.szene && !SATT.includes(d.tut) && !['rennt', 'knurrt'].includes(d.tut)) gehtDurch(k, d, s);
}
/** Wohin es geht: aus der Küche hinaus zu den Gästen und dort kreuz und quer, und von dort wieder hinein. Immer möglichst weit */
function gehtDurch(k, d, s) {
  const z = k.z, P = zahlen(z), H = k.dackel, A = d.raum, B = A === 'k' ? 's' : 'k'; let von = d; const fern = (raum) => { const Q = RAUM[raum]; let best = null; for (let i = 0; i < 7; i++) { const p = heraus(raum, freihalten(raum, { x: spanne(k, [Q.x0 + 0.6, Q.x1 - 0.6]), z: spanne(k, [Q.z0 + 0.7, Q.z1 - 0.6]) }, 0.3)), n = weit(p, von); if (!best || n > best.n) best = { n, raum, x: p.x, z: p.z }; } return (von = best); };
  H.strecke = A === 'k' ? [] : [fern(A)]; von = vorTuer(B, 1); H.strecke.push(fern(B)); if (A === 'k') H.strecke.push(fern(B)); H.bis = z.t + P.rennt.hoechstens; H.wild = z.t + P.rennt.hoechstens + P.rennt.pause; H.sah = { wer: new Set(), ab: 0 }; H.jaultAb = z.t + P.jault; H.faellig = H.faellig && H.knurrt; k.zahlen.ritt = s.name;
  setze(k, 'rennt'); k.ereignis('dackelJault', { wer: s.id }); k.ereignis('dackelRennt', { wer: s.id, l: d.l, sagt: k.wahl(P.kochRennt), in: P.rennt.schreck });
}
/** Er steht. Der Rest rutscht weiter */
function bremst(k, d) { const z = k.z, H = k.dackel, wer = [...d.haelt]; H.strecke = []; H.wild = z.t + zahlen(z).rennt.pause; k.ereignis('dackelBremst', { wer, raum: d.raum, x: d.x, z: d.z }); for (const id of wer) davon(k, d, z.sp[id], true); H.ruhe = z.t + 1.8; setze(k, 'bummelt', { zu: wer.length ? 's:' + wer[0] : null }); }
/** Wer nahe dabeisteht, wenn der Koch vorbeirutscht, hat eine Bemerkung dazu */
function vorbei(k, d) {
  const z = k.z, S = k.dackel.sah, P = zahlen(z), R = P.rennt; if (!S || z.t < S.ab || S.wer.size >= R.sagt) return; for (const id of d.haelt) { const s = z.sp[id], g = s?.raum === 's' && Object.values(z.gaeste).filter((x) => ruhigerGast(z, x) && !S.wer.has(x.id) && weit(x, s) < R.fern).sort((a, b) => weit(a, s) - weit(b, s))[0]; if (!g) continue; S.wer.add(g.id); S.ab = z.t + 0.7; k.sagt(g, k.wahl(P.renntSagt), 2.6); return; }
}
export function dackelLos(k, s) { const d = k.z.dackel, p = heraus(s.raum, freihalten(s.raum, { x: s.x, z: s.z }, 0.27)); if (d) { d.haelt = d.haelt.filter((id) => id !== s.id); k.neu('dackel'); } Object.assign(s, { traeger: null, x: R3(p.x), z: R3(p.z) }); k.neu('sp/' + s.id); k.ereignis('dackelLos', { wer: s.id }); if (d?.tut === 'rennt' && d.g) { const v = zahlen(k.z).rennt.rollt; k.hinfallen(s, 'umgehauen', Math.sin(s.w) * v, Math.cos(s.w) * v, 0.8); } }      // mitten in der Fahrt: Er rollt noch ein Stück
function ziehtMit(k, d) {
  const z = k.z, P = zahlen(z), H = k.dackel, hier = hinten(laenge(k, d), d.auf); d.haelt.forEach((id, i) => {
    const s = z.sp[id]; if (!s?.da || s.traeger !== 'dackel') { if (s?.traeger === 'dackel') s.traeger = null; d.haelt = d.haelt.filter((x) => x !== id); k.neu('dackel'); if (s) k.neu('sp/' + id); return; }
    const p = H.spur.bei(hier + P.haengt[0] + i * P.haengt[1]), q = { x: p.x, z: p.z }; freihalten(p.raum, q, 0.16); Object.assign(s, { x: R3(q.x), z: R3(q.z), w: R3(Math.atan2(p.tx, p.tz)) }); if (s.raum !== p.raum) { s.raum = p.raum; k.neu('sp/' + id); }
  });
}
/** Das Hinterteil ist vorne angekommen, und wer dranhing, fliegt weiter. hier: Er hat gebremst, und es geht von dort weiter, wo der Koch gerade ist */
function davon(k, d, s, hier) {
  if (!s) return; const P = zahlen(k.z), w = hier ? s.w : d.w + (k.r() - 0.5) * 0.5, V = hier ? P.rennt.wirft : P.fliegt, p = hier ? s : maul(d), raum = hier ? s.raum : d.raum, f = { id: k.id(), ding: { art: 'koch', id: s.id }, raum, x: R3(p.x), y: 0.7, z: R3(p.z), vx: Math.sin(w) * V[0], vy: V[1], vz: Math.cos(w) * V[0], von: null, t: 0.5 }; d.haelt = d.haelt.filter((id) => id !== s.id); Object.assign(s, { traeger: null, fliegt: f.id, raum, w: R3(w) }); k.neu('sp/' + s.id); k.neu('dackel'); k.fluege.push(f); k.zaehle(s.id, 'geflogen'); k.ereignis('wurf', { f: { ...f }, hund: true }); k.ereignis('dackelSchleudert', { wer: s.id });
}
/** Wer ihm hinten auf den Schwanz tritt, hört es erst, wenn es vorne angekommen ist */
function tritt(k, d) {
  const z = k.z, H = k.dackel; if (H.spaet) { if (z.t >= H.spaet) { H.spaet = 0; H.jaultAb = z.t + zahlen(z).jault; k.ereignis('dackelJault', { wer: H.trat }); if (d.tut === 'bummelt') { H.ruhe = Math.max(H.ruhe, z.t + 1.6); schaut(k, 's:' + H.trat); } } return; } if (z.t < H.jaultAb || SATT.includes(d.tut)) return;
  const e = ende(k, d); for (const s of k.koeche) if (s.g && !liegtDa(s) && !s.mini && s.raum === e.raum && weit(s, e) < 0.26) { H.spaet = z.t + 0.25 + d.l * zahlen(z).spaet; H.trat = s.id; return; }
}

// ---------- Frau Tüpfli ----------
/** Solange sie etwas zu sagen hat, geht sie hier und nicht in gaesteSchritt (kueche.js) */
export const dackelGast = (k, g) => !!g.tuepfli && !!k.dackel?.szene;
function frau(k) {
  const z = k.z, P = zahlen(z), [[x, y], [a, b]] = EINGANG, id = k.id(); z.gaeste[id] = { id, name: P.frau, figur: P.figur, zeichen: 'A', gericht: z.karte[0], tuepfli: true, vorbei: true, heim: true, zustand: 'geht', raum: 's', x, z: y, w: R3(Math.atan2(a - x, b - y)), geduld: 1, geduldMax: 1, weg: [], tempo: 1.7 }; k.dackel.wer = id; k.neu('gaeste/' + id); return z.gaeste[id];
}
/** Wo sie stehen bleibt: im Saal bei der Schwingtür, etwas daneben */
function platz() { const p = vorTuer('s', 1.5, 0.55), q = freihalten('s', { ...p }, 0.3); return [R3(q.x), R3(q.z)]; }
/** Sie geht einen Schritt weiter. true: Sie ist da */
function gehtSie(g, weg, dt) {
  const q = weg[0]; g.g = 0; if (!q) return true; const letzte = weg.length === 1, l = Math.hypot(q[0] - g.x, q[1] - g.z), s = 1.9 * dt; if (l <= s) { g.x = q[0]; g.z = q[1]; weg.shift(); return !weg.length; } const [dx, dz] = letzte && l > 0.75 ? wegweiser('s', g, { x: q[0], z: q[1] }, 0.2) : [q[0] - g.x, q[1] - g.z], n = Math.hypot(dx, dz) || 1; g.x = R3(g.x + (dx / n) * s); g.z = R3(g.z + (dz / n) * s); dreht(g, Math.atan2(dx, dz), dt * 2); g.g = 1; return false;
}
function bringt(k) {
  const z = k.z, P = zahlen(z), H = k.dackel, g = frau(k), w = g.w, x = R3(g.x - Math.sin(w) * 0.9), y = R3(g.z - Math.cos(w) * 0.9); H.spur.stellen('s', x, y, w, P.kurz); z.dackel = { raum: 's', x, z: y, w, g: 0, auf: 0, l: P.kurz, tut: 'mit', ab: R3(z.t), zu: 'g:' + g.id, satz: H.mal % P.schild.length, haelt: [], e: null }; H.laengster = P.kurz; if (k.hund) { k.hund.mal++; k.hund.seit = 0; }
  H.szene = { art: 'bringt', g: g.id, weg: [...EINGANG.slice(1).map((p) => [...p]), platz()], da: 0, n: 0, spaetestens: z.t + 24 }; k.neu('dackel'); k.ereignis('dackelKommt', { g: g.id, mal: H.mal });
}
/** Was wann geschieht: [Sekunden, seit sie dasteht, was]. Beim ersten Mal ausführlich, danach kennt man die beiden */
const BRINGT = {
  neu: [[0, (k, g, P) => k.sagt(g, P.bringt[0], 2.5)], [2.6, (k, g, P) => k.sagt(g, P.bringt[1], 3)], [5, (k) => k.ereignis('dackelWinselt', {})], [6.6, (k, g, P) => { k.sagt(g, P.einer[0], 2.2); k.ereignis('dackelGuetzli', { g: g.id }); }], [7.2, (k, g, P, d) => happ(k, d, null, { woher: 'g:' + g.id })], [9.4, (k, g, P) => k.sagt(g, P.geht[0], 2.4)]],
  alt: [[0, (k, g, P) => k.sagt(g, k.wahl(P.nochmals), 2.8)], [2.6, (k) => k.ereignis('dackelWinselt', {})], [3.8, (k, g, P) => { k.sagt(g, k.wahl(P.einer), 2.2); k.ereignis('dackelGuetzli', { g: g.id }); }], [4.4, (k, g, P, d) => happ(k, d, null, { woher: 'g:' + g.id })], [5.8, (k, g, P) => k.sagt(g, k.wahl(P.geht), 2.2)]],
};
function szene(k, d, dt) {
  const z = k.z, H = k.dackel, S = H.szene, g = z.gaeste[S.g], P = zahlen(z); if (!g || g.liegt > 0) { if (g && z.t < S.spaetestens) return; return S.art === 'bringt' ? entlassen(k, g) : weg(k); }      // Sie liegt (es fliegt ja allerhand): Das wartet man ab
  if (haeltAn(k, g) || g.rache) { S.da &&= S.da + dt; S.spaetestens += dt; return; }      // sie hat etwas im Gesicht und wirft es zurück (schlacht.js)
  if (S.art === 'holt') return holtHeim(k, d, g, S, dt); if (z.t > S.spaetestens) return entlassen(k, g);
  if (!S.da) { if (gehtSie(g, S.weg, dt)) { S.da = z.t; g.g = 0; k.neu('gaeste/' + g.id); } folgt(k, d, g, dt, 0.95); return; }
  dreht(g, Math.atan2(d.x - g.x, d.z - g.z), dt); folgt(k, d, g, dt, 0.95); schaut(k, 'g:' + g.id); const L = H.mal ? BRINGT.alt : BRINGT.neu, u = z.t - S.da; while (S.n < L.length && u >= L[S.n][0]) L[S.n++][1](k, g, P, d); if (S.n >= L.length) entlassen(k, g);
}
/** Sie geht, und er gehört ab jetzt der Küche */
function entlassen(k, g) { const H = k.dackel; if (g) { Object.assign(g, { weg: PLAN.hinaus(g.x, g.z).map((p) => [...p]), tempo: 1.9 }); k.neu('gaeste/' + g.id); } H.szene = null; H.saal = 0; H.gast = k.z.t + 6; H.ruhe = k.z.t + 0.6; setze(k, 'bummelt'); if (H.beulen.length) H.ruhe = k.z.t + 1.6; if (PLAN.SCHIENE) durchDieTuer(k, k.z.dackel); }
/** Er bleibt in ihrer Nähe, und schaut sie an */
function folgt(k, d, g, dt, nah) { const n = weit(d, g); if (n > nah) { const drin = PLAN.RAUM ? PLAN.RAUM.s : null, frei = !drin || d.x < drin.x0 + 0.2 || d.x > drin.x1 - 0.2 || d.z < drin.z0 + 0.2 || d.z > drin.z1 - 0.2; schreitet(d, g, klemme(1.2 + (n - nah) * 1.6, 1.2, 2.6), dt, frei || n < 1.4); } else dreht(d, Math.atan2(g.x - d.x, g.z - d.z), dt); }

/** Feierabend, und alle haben bezahlt: Sie holt ihn ab. true: So lange dauert die Schicht noch */
export function dackelBleibt(k) { const z = k.z, H = k.dackel, d = z.dackel; if (!d || !H) return false; return true; }
function holt(k) { const z = k.z, P = zahlen(z), H = k.dackel, g = frau(k); for (const id of [...z.dackel.haelt]) dackelLos(k, z.sp[id]); H.szene = { art: 'holt', g: g.id, weg: [...EINGANG.slice(1).map((p) => [...p]), platz()], da: 0, n: 0, dort: 0, mal: 0, m: 0, ruft: false, spaetestens: z.t + P.holt }; H.hoch = 0; H.faellig = H.knurrt = false; setze(k, 'heim', { zu: 'g:' + g.id }); k.ereignis('dackelHeim', { g: g.id }); }
/** Fressen kann er auch auf dem Heimweg noch, bis sie mit ihm zur Tür hinausgeht. true: Er hat gerade anderes zu tun */
const vergeben = (H) => !!H.szene && (H.szene.art !== 'holt' || !!H.szene.hinaus);
/** Jemand gibt ihm noch schnell etwas, während sie misst: Sie sieht es, wartet, bis es hinten ankommt, und misst nochmals */
function nochEiner(k) {
  const z = k.z, P = zahlen(z), H = k.dackel, S = H.szene, g = z.gaeste[S?.g]; if (S?.art !== 'holt' || !S.dort || S.hinaus || S.mal >= P.nochmal || !g) return; S.mal++; k.sagt(g, k.wahl(P.siehtsSagt), 2.2);
  const an = Math.max(...H.beulen.map((b) => b.ab)) + 0.7; S.n = 2; S.dort = an - 3.9; S.spaetestens += an - z.t + 2.3;
}
/** Er kommt heraus, und er kommt und kommt. Sie schaut ihm der Länge nach nach */
function holtHeim(k, d, g, S, dt) {
  const z = k.z, P = zahlen(z), H = k.dackel, tempo = P.tempo.heim + Math.max(0, d.l - 3) * 0.25; if (z.t > S.spaetestens) return weg(k); if (!S.ruft && S.weg.length < 2) { S.ruft = true; k.sagt(g, k.wahl(P.ruft), 2); }
  if (!S.da && gehtSie(g, S.weg, dt)) { S.da = z.t; g.g = 0; }
  if (H.durch) geradeaus(k, d, dt); else if (!S.dort) { const n = d.raum === 's' ? weit(d, g) : 9; if (n < 1 && S.da) { S.dort = z.t; } else if (n > 0.95) laeuft(k, d, { raum: 's', x: g.x, z: g.z }, tempo, dt); } else if (!S.hinaus) dreht(d, Math.atan2(g.x - d.x, g.z - d.z), dt);
  if (S.da && !S.hinaus) dreht(g, Math.atan2(d.x - g.x, d.z - g.z), dt); if (!S.dort) return; const u = z.t - S.dort, m = meter(z, d.l), kurz = d.l < P.brav && !S.mal, L = [[0.1, () => k.sagt(g, P.brav0, 1.5)], [1.7, () => { if (kurz) { k.sagt(g, k.wahl(P.bravSagt), 2.6); S.m = m; zahlt(k, g, P.zahltBrav, m); } else k.sagt(g, k.wahl(P.kuerzer), 2.2); }], [kurz ? 3.8 : 3.9, () => { if (kurz || m <= S.m) return; const schon = S.m; S.m = m; k.sagt(g, k.wahl(schon ? P.nochmalsSagt : P.zahltSagt).replace('{m}', meterText(m)), schon ? 2.6 : 3.4); zahlt(k, g, Math.max(schon ? 1 : P.zahltBrav, Math.round((m - schon) * P.zahlt)), m, !!schon); }], [kurz ? 4 : 6.2, () => { S.hinaus = PLAN.hinaus(g.x, g.z).map((p) => [...p]); S.raus = PLAN.hinaus(d.x, d.z).map((p) => [...p]); d.raus = true; k.neu('dackel'); }]];
  while (S.n < L.length && u >= L[S.n][0]) L[S.n++][1](); if (!S.hinaus) return;
  if (S.hinaus.length) gehtSie(g, S.hinaus, dt); const q = S.raus[0]; if (q) { schreitet(d, { x: q[0], z: q[1] }, tempo, dt, true); if (Math.hypot(q[0] - d.x, q[1] - d.z) < 0.25) { S.raus.shift(); if (!S.raus.length) S.fort = d.l; } } else if ((S.fort -= tempo * dt) > 0) { d.x = R3(d.x + Math.sin(d.w) * tempo * dt); d.z = R3(d.z + Math.cos(d.w) * tempo * dt); d.g = 1; } else weg(k);
}
function zahlt(k, g, n, m, nochmals) { const z = k.z; z.geld += n; k.neu('geld'); k.zahlen.dackelMeter = m; k.ereignis('zahlt', { g: g.id, n }); k.ereignis('dackelMeter', { g: g.id, m, n, nochmals: nochmals || undefined }); k.notiz('dackelMeter', { m, n }); }
/** Fort ist er */
function weg(k) { const z = k.z, d = z.dackel, H = k.dackel; if (d) for (const id of [...d.haelt]) if (z.sp[id]) dackelLos(k, z.sp[id]); if (H?.szene && z.gaeste[H.szene.g]) { delete z.gaeste[H.szene.g]; k.neu('gaeste/' + H.szene.g); } z.dackel = null; k.dackel = null; k.neu('dackel'); }
export function dackelSchluss(k) { if (k.z.dackel) weg(k); k.dackel = null; }

// ---------- Jeden Schritt ----------
export function dackelSchritt(k, dt) {
  const z = k.z, H = k.dackel; if (!H) return; let d = z.dackel; if (!d) { if (z.t >= H.ab && z.t < datenVon(z.ort).ABEND.dauer * 0.6 && !laerm(z) && !z.car) bringt(k); return; }
  d.g = 0; if (H.spaeter.length) { const l = H.spaeter.filter((q) => z.t >= q.ab); H.spaeter = H.spaeter.filter((q) => z.t < q.ab); for (const q of l) q.tu(); } beulen(k, d);
  if (H.knurrt && !H.beulen.length && !H.szene && !H.durch && ['bummelt', 'hin', 'schnuppert', 'bettelt', 'schaut'].includes(d.tut) && !laerm(z)) { H.knurrt = false; setze(k, 'knurrt', { zu: d.zu }); k.ereignis('dackelKnurrt', { l: d.l }); }
  if (k.aus !== null && !H.szene && !H.durch && !SATT.includes(d.tut)) holt(k);      // Feierabend, und alle haben bezahlt (ausklang in letzter.js)
  if (H.szene) szene(k, d, dt); else if (H.durch && !SATT.slice(1).includes(d.tut)) geradeaus(k, d, dt); else TUT[d.tut]?.(k, d, dt); d = z.dackel; if (!d) return;
  const soll = Math.min(H.hoch, hochBei(d.l)); d.auf = R3(d.auf + klemme(soll - d.auf, -2.4 * dt, 1.25 * dt)); H.spur.kopf(d.raum, d.x, d.z).kuerzen(d.l + 5); const e = ende(k, d); d.e = [e.raum, R3(e.x), R3(e.z)]; ziehtMit(k, d); if (!H.szene) tritt(k, d);
}
/** Die Meldung, wo er gerade ist (verschicken) */
export const dackelLage = (z) => { const d = z.dackel; return d ? [d.raum, d.x, d.z, d.w, d.g, d.auf, ...(d.e || [])] : null; };
/** Wer erst jetzt dazukommt, kennt seinen Weg nicht: jeden Viertelmeter ein Punkt, vom Schwanz zum Kopf */
export function dackelSpur(k) { const d = k.z.dackel, H = k.dackel; if (!d || !H) return null; const l = []; for (let s = d.l + 0.5; s > 0; s -= 0.25) { const p = H.spur.bei(s); l.push([p.raum, R3(p.x), R3(p.z)]); } return { ...d, weg: l }; }

// ---------- Was man mit ihm tun kann ----------
const A = (a, text) => ({ a, text });
export function dackelAktionen(z, sp) {
  const d = z.dackel, h = sp.hand; if (!d || d.raum !== sp.raum || ['ruelpst', 'rennt'].includes(d.tut)) return []; const T = zahlen(z).knopf; if (d.tut === 'heim') return fressbar(h) && !d.raus ? [A('fuettern', T.schnell)] : [];
  if (fressbar(h)) return SATT.includes(d.tut) || d.tut === 'mit' ? [] : [A('fuettern', T.fuettern.findLast(([ab]) => d.l >= ab)[1])]; return h ? [] : [A('streicheln', SATT.includes(d.tut) ? T.lieberNicht : T.streicheln)];
}
/** true: Das war für ihn */
export function dackelTun(k, s, id, was) {
  const z = k.z, d = z.dackel, H = k.dackel; if (id !== 'd' || !d || !H) return false;
  if (was === 'streicheln') { if (d.tut === 'zielt' || d.tut === 'voll') { const P = zahlen(z), war = d.tut === 'zielt'; if (war && (z.t - d.ab > P.still - 0.15 || d.zu === 's:' + s.id)) return true; zielt(k, d, 's:' + s.id); if (war) d.ab = R3(z.t - P.still + 1); return true; } if (z.t < (H.froh || 0)) return true; H.froh = z.t + 0.8; k.ereignis('dackelFroh', { wer: s.id }); return true; }      // mit vollen Backen: Dann bekommt es der, der ihn streichelt, auch wenn er schon vor jemand anderem steht
  if (was !== 'fuettern') return false; if (z.t < H.mampft) return true; const h = s.hand; let ding = h; if (h.art === 'teller') { ding = { art: 'stuecke', teile: h.teile }; h.teile = []; delete h.krebs; } else s.hand = null; k.neu('sp/' + s.id); if (ding.teile) haeufeln(ding.teile);
  happ(k, d, ding, { wer: s.id, woher: 's:' + s.id }); if (H.satt[s.id]) delete H.satt[s.id]; if (['bettelt', 'schnuppert', 'hin'].includes(d.tut)) { H.ruhe = z.t + 0.9; setze(k, 'bummelt', { zu: 's:' + s.id }); } return true;
}
/** Am Brett oder in der Pfanne von Hand zu ihm hingeschoben (das weiss der Browser dessen, der dort arbeitet). Hat er das Kinn auf der Kante, ist es weg. Reicht er nicht hinauf oder steht er daneben, segelt es über die Kante, und er schnappt es aus der Luft. true: Es gehört ihm */
export function dackelVomBrett(k, s, st, t) {
  const z = k.z, d = z.dackel, H = k.dackel; if (!d || !H || !['brett', 'pfanne'].includes(st.art) || d.raum !== st.raum || vergeben(H) || [...SATT, 'rennt'].includes(d.tut) || z.t < H.mampft) return false; const p = maul(d), x = st.x + t.p[0], y = st.z + t.p[2], n = Math.hypot(p.x - x, p.z - y); if (n > zahlen(z).riecht / 2) return false; haeufeln([t]); const ding = { art: 'stuecke', teile: [t] };
  if (n < 0.5 && d.auf > 0.1) happ(k, d, ding, { wer: s.id, woher: 's:' + s.id }); else { const u = 0.36 + 0.16 * n, h = st.h + 0.12, f = { id: k.id(), ding, raum: st.raum, x: R3(x), y: R3(h), z: R3(y), vx: (p.x - x) / u, vy: (0.35 + d.auf - h) / u + 4.9 * u, vz: (p.z - y) / u, von: s.id, t: 0, fuer: 'dackel' }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: s.id }); } if (d.tut === 'bettelt') { H.roch = z.t; H.bis = Math.max(H.bis, z.t + 5); } return true;
}
/** Zielhilfe: Wirft jemand Fressbares ungefähr nach ihm, fliegt es ihm vor die Schnauze. y: So hoch fängt es an, o: der Kollege oder Gast, den der Wurf sonst träfe. Sonst null */
export function dackelFlug(z, s, w, y, ding, o) {
  const d = z.dackel; if (!d || !fressbar(ding) || ding.art === 'teller' || d.raum !== s.raum || SATT.includes(d.tut) || d.raus) return null; const p = maul(d), dx = p.x - s.x, dz = p.z - s.z, vor = dx * Math.sin(w) + dz * Math.cos(w), l = Math.hypot(dx, dz); if (vor < 0.4 || vor > 6 || Math.abs(dx * Math.cos(w) - dz * Math.sin(w)) > Math.max(0.4, vor * 0.2)) return null; const daneben = (q) => Math.abs(winkel(Math.atan2(q.x - s.x, q.z - s.z) - w)); if (o && daneben(o) < daneben(p)) return null;
  const t = Math.max(0.3, l / 5), hoch = 0.35 + d.auf, v = d.g && d.tut === 'heim' ? zahlen(z).tempo.heim : 0; return { vx: dx / t + Math.sin(d.w) * v, vy: (hoch - y) / t + 4.9 * t, vz: dz / t + Math.cos(d.w) * v, fuer: 'dackel' };      // v: Auf dem Heimweg läuft er weiter, während es fliegt
}
/** Es fliegt an ihm vorbei: Schnapp! Nur was für ihn ist, was vom Brett kommt oder ihm genau vor die Schnauze fliegt. true: Er hat es */
export function dackelFaengt(k, f) {
  const z = k.z, d = z.dackel, H = k.dackel; if (!d || !H || f.hund || d.raum !== f.raum || SATT.includes(d.tut) || vergeben(H) || (z.t < H.mampft && f.fuer !== 'dackel') || !fressbar(f.ding) || f.ding.art === 'teller') return false; const p = maul(d), n = Math.hypot(f.x - p.x, f.z - p.z), hoch = 0.35 + d.auf; if (n > (f.fuer === 'dackel' ? 0.65 : f.luft ? 0.55 : 0.28) || f.y > hoch + 0.45) return false;
  happ(k, d, f.ding, { wer: f.von, f: f.id }); return true;
}

/** Was morgen in der Zeitung steht */
export function dackelZeile(k) { const P = zahlen(k.z), n = k.zahlen; return n.ritt && k.r() < 0.55 ? k.wahl(P.zeilen.rennt)(n.ritt) : n.ruelpse && k.r() < 0.8 ? k.wahl(P.zeilen.ruelps)(n.ruelpse) : n.dackelMeter >= P.lang ? k.wahl(P.zeilen.meter)(meterText(n.dackelMeter)) : null; }
