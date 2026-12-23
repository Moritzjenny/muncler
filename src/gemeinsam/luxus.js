// Luxus: was einen Teller sehr viel teurer macht, solange es gut geht. Es gilt immer dieselbe Regel: Es steigt, bis es knallt, und niemand weiss genau, wann.
// Der Hummer sitzt auf dem Teller und frisst ihn leer. Je weniger noch daliegt, desto teurer ist es, das kennt man aus feinen Lokalen. Ist der Teller leer, zahlt keiner mehr
// (oder das Doppelte, weil es Kunst ist), und der Hummer steigt auf den nächsten um. Wer mit ihm zusammen zugreift, wird gezwickt, und der Hummer fliegt zurück in die Küche.
// Wo er sitzt, fragt niemand nach der fehlenden Sauce. Es gibt genau einen.
// Der Trüffelhobel hängt über dem Herd: Was schwarz ist, heisst Trüffel. Je schwärzer, desto teurer, bis es brennt.
//
// Die Kueche ruft: luxusAktionen (Knöpfe), luxusTun, luxusSchritt (jedes Bild), luxusMakel und luxusMal (was es ausmacht), luxusVerkauft (er greift zu), luxusAufraeumen.
// Zustand: teller.krebs = { n, rest, ab } (Happen bisher, so viel ist noch da, wann er wieder zubeisst). z.hummer wie immer (kueche.js), dazu kiste: Dann geht die falsch gelieferte Kiste auf. Heute nur geliehen: z.leih (leihgabe.js)
import { STATIONEN, PLAN, RAUM, freihalten, vorTuer, wegweiser } from './grundriss.js';
import { regeln, datenVon, gerichteVon } from './orte/index.js';
import { koerper, zerteilen, punkt } from './form.js';
import { GAR } from './daten.js';
import { hatGeraet } from './aktionen.js';
import { feilGast, feilRechnen, verkauft, istKind } from './feilschen.js';
import { haengt, naseSchritt } from './nase.js';
import { flammMal, hatBrenner, schwarzGilt } from './brenner.js';
import { pfefferMal } from './muehle.js';
import { haubeLockt } from './haube.js';
import { geliehen } from './leihgabe.js';
import { schaumMal, schaumName } from './loescher.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text }), ZU = 1e6;      // ZU: So lange bleibt die Kiste zu, denn sie ist noch gar nicht da
const zahlen = (z) => datenVon(z.ort).LUXUS, zwischen = ([a, b], u) => a + (b - a) * u;

// ---------- Was es ausmacht ----------
/** Ist heute ein Hummer im Haus? In der Muncler Cuisine immer (er wohnt im Becken), sonst gekauft oder geliehen */
export const hatHummer = (z) => regeln(z.ort).feilschen && (regeln(z.ort).hummer || hatGeraet(z, 'kiste'));      // ohne Feilschen (in den Versuchen) wüsste niemand, was er mit ihm soll
/** Wo er wohnt: in seiner Kiste oder, in der Muncler Cuisine, im Becken */
export const hummerHeim = () => (STATIONEN.becken ? 'becken' : 'luxus');
/** Steht der goldene Wagen heute da? Für den Hummer (wo er nicht im Becken wohnt) und für alles, was sonst daran hängt oder darauf steht (Flambierbrenner, Silberhaube) */
export const wagenSteht = (z) => (hatHummer(z) && hummerHeim() === 'luxus') || hatBrenner(z) || hatGeraet(z, 'haube');
/** Sitzt er gerade daheim? */
export const hummerDaheim = (z) => !z.hummer.los && !z.hummer.getragen && !z.hummer.an && !(z.hummer.kiste > 0);
const menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0);
/** Auf welcher Seite des Tellers er sitzt, vom Teller aus: gegenüber dem Koch und links vom Bauch des Gasts. So schaut er einen an, und rechts ist Platz für den Preiszettel */
export const krebsSitz = (tablett) => (PLAN.DURCH?.a === 'x' && !tablett ? [0.72, -0.69] : [-0.69, -0.72]);
/** So viel teurer macht ihn der Hummer, der gerade daran frisst */
export const krebsMal = (t, L) => (t?.krebs ? L.hummer.mal[Math.max(0, Math.min(L.hummer.mal.length - 1, Math.floor((1 - t.krebs.rest) * L.hummer.happen + 0.02)))] : 1);
/** So viel teurer macht es der Trüffel: 1, solange zu wenig schwarz ist */
export function trueffelMal(z, teile) {
  if (!teile?.length || !regeln(z.ort).feilschen || !hatGeraet(z, 'hobel')) return 1; const L = zahlen(z).hobel; let ganz = 0, schwarz = 0, tief = 0;
  for (const t of teile) { const a = koerper(t).anteil, b = Math.max(...t.b); ganz += a; if (b >= GAR.verbrannt) { schwarz += a; tief += a * b; } }
  return schwarz < ganz * L.ab ? 1 : R3(zwischen(L.mal, Math.max(0, Math.min(1, (tief / schwarz - GAR.verbrannt) / (L.bis - GAR.verbrannt)))));
}
export const luxusMal = (z, t) => krebsMal(t, zahlen(z)) * trueffelMal(z, t?.teile) * flammMal(z, t) * pfefferMal(t, zahlen(z)) * schaumMal(z, t);
/** Was auf dem Zettel unter dem Namen steht */
export function zusatz(z, t) { const l = []; if (trueffelMal(z, t?.teile) > 1) l.push('Trüffel'); if (t?.krebs) l.push('Hummer'); if (t?.pfeffer) l.push('Pfeffer'); if (t?.espuma) l.push(schaumName(z)); return [l.length && 'mit ' + aufzaehlen(l), t?.flamme > 0.4 && 'flambiert'].filter(Boolean).join(', '); }
const aufzaehlen = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' und ' + l.at(-1) : l[0] || '');
/** Was heute ausser der Karte zu haben ist, für die Meldung am Anfang der Schicht. Von der Kiste, die erst noch kommt, weiss noch niemand etwas */
export function heuteAuch(z) { const l = [hatGeraet(z, 'hobel') && 'Trüffel', !(z.hummer.kiste > 0) && hatHummer(z) && 'Hummer', hatGeraet(z, 'muehle') && 'frischem Pfeffer'].filter(Boolean); return !regeln(z.ort).feilschen ? '' : [l.length && 'mit ' + aufzaehlen(l), hatBrenner(z) && 'flambiert'].filter(Boolean).join(', '); }
/** Was dieses Gerät dort aus dem billigsten Teller macht, für die Ladeliste: { name, preis, als, bis }, oder als ganzer Satz: { sagt, bis }. null: Dort bringt es nichts */
export function lockt(ort, geraet) {
  if (geraet === 'haube') return haubeLockt(ort);
  const D = datenVon(ort), mal = geraet === 'kiste' ? Math.max(...D.LUXUS.hummer.mal) : geraet === 'hobel' ? D.LUXUS.hobel.mal[1] : geraet === 'brenner' ? D.BRENNER.mal : geraet === 'muehle' ? D.LUXUS.muehle.hoechstens : 0; if (!mal || !regeln(ort).feilschen || !regeln(ort).laden.includes(geraet)) return null;
  const g = gerichteVon(ort).filter((x) => D.GERICHTE[x].ab <= 1 && (geraet !== 'hobel' || D.GERICHTE[x].teile.some((t) => t.z === 'kartoffel' || t.z === 'roesti'))).sort((a, b) => D.GERICHTE[a].preis - D.GERICHTE[b].preis)[0]; if (!g) return null;
  return { name: D.GERICHTE[g].name, preis: D.GERICHTE[g].preis, als: `${D.GERICHTE[g].name} ${geraet === 'brenner' ? 'flambiert' : { kiste: 'mit Hummer', muehle: 'mit Pfeffer' }[geraet] || 'mit Trüffel'}`, bis: Math.round(D.GERICHTE[g].preis * mal) };
}
/** Was er beim Servieren sieht: Schwarz ist jetzt Trüffel oder flambiert, und wo ein Hummer sitzt, sieht niemand mehr etwas anderes */
export function luxusMakel(k, g, t) {
  if (trueffelMal(k.z, t.teile) > 1 || schwarzGilt(t)) { const m = g.makel; for (let i = m.length; i--;) if (m[i].art === 'verbrannt' || m[i].art === 'trocken') m.splice(i, 1); }
  if (t.krebs || (haengt(k.z, g) && t.teile?.length)) abgelenkt(k, g); if (haengt(k.z, g)) k.sagt(g, k.wahl(zahlen(k.z).hummer.nase.tellerSagt), 2.4);
}
/** Er sieht nichts anderes mehr (oder gar nichts, loescher.js): Alle Fragen sind vergessen */
export function abgelenkt(k, g) { for (const m of g.makel || []) m.verziehen = true; if (g.makel) delete g.makel.zumutung; g.entsetzt = false; if (g.feil) g.feil.frage = false; for (const s in k.fragen) if (k.fragen[s].gast === g.id) { delete k.fragen[s]; k.senden(s, { t: 'frageWeg', g: g.id }); } }

// ---------- Wo er sitzt ----------
/** Alle Teller, auf denen er sitzen könnte: am Pass, in einer Hand, vor einem Gast. ort: in der Küche oder im Saal */
function* tellerliste(k) {
  const z = k.z; for (const id of PLAN.PASS) if (z.gef[id]?.teller) yield { t: z.gef[id].teller, neu: 'gef/' + id, id, raum: 'k', x: STATIONEN[id].x, z: STATIONEN[id].z };
  for (const s of k.koeche) if (s.hand?.art === 'teller') yield { t: s.hand, neu: 'sp/' + s.id, s, raum: s.raum, x: s.x, z: s.z };
  for (const g of Object.values(z.gaeste)) if (g.teller && g.feil) { const st = STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch]; if (st) yield { t: g.teller, neu: 'gaeste/' + g.id, g, raum: st.raum, x: st.x, z: st.z }; }
}
export const taugt = (t) => t?.art === 'teller' && !t.dreckig && !t.krebs && t.teile?.length > 0;
/** Der Teller an dieser Station: am Pass, oder der vor dem Gast */
export function tellerBei(z, id) { const st = STATIONEN[id]; if (!st) return null; const g = feilGast(z, id); return g ? (g.feil.faellt || g.feil.kind ? null : g.teller) : st.art === 'pass' || st.art === 'luke' ? z.gef[st.pass || id]?.teller : null; }

/** Die Knöpfe rund um den Hummer, vor allem anderen, was dort ginge */
export function luxusAktionen(z, sp, id, l) {
  if (!hatHummer(z) || sp.mini) return l; const h = sp.hand, st = STATIONEN[id];
  if (id === hummerHeim() && z.hummer.kiste > 0) return z.hummer.da && !h ? [A('kiste', 'Was ist da drin?'), ...l] : l;
  if (id === hummerHeim()) return h?.art === 'hummer' ? [A('zurueck', st.art === 'becken' ? 'Zurück ins Becken' : 'Zurück in die Kiste')] : !hummerDaheim(z) ? l : !h ? [A('hummer', 'Hummer nehmen'), ...l] : taugt(h) ? [A('hummerauf', 'Hummer draufsetzen'), ...l] : l;
  const t = tellerBei(z, id); if (h?.art === 'hummer') return taugt(t) ? [A('krebs', 'Hummer draufsetzen'), ...l] : l;
  if (h || !t?.krebs || feilGast(z, id)) return l; const reichen = l.filter((a) => a.a === 'reichen'); return [...(reichen.length ? reichen : l.filter((a) => a.a !== 'mini')), A('krebsweg', 'Hummer herunternehmen')];      // solange er frisst, richtet niemand etwas an
}
/** Liefert true, wenn es einer dieser Knöpfe war */
export function luxusTun(k, s, id, was) {
  const z = k.z, st = STATIONEN[id];
  if (was === 'hummer') { if (s.hand || !hummerDaheim(z)) return true; s.hand = { art: 'hummer' }; z.hummer.getragen = true; k.neu('hummer'); k.neu('sp/' + s.id); k.ereignis('gefangen', { z: id, wer: s.id, daheim: true }); return true; }
  if (was === 'hummerauf') { const o = [...tellerliste(k)].find((x) => x.s === s); if (o && taugt(o.t) && hummerDaheim(z)) { k.zaehle(s.id, 'krebs'); draufsetzen(k, o, s.id); } return true; }      // mit dem vollen Teller vor der Kiste: Er steigt gleich um
  if (was === 'kiste') { if (z.hummer.kiste > 0) kisteAuf(k, s); return true; }
  if (was === 'zurueck' && st?.art === 'luxus') { s.hand = null; Object.assign(z.hummer, { los: false, getragen: false }); k.neu('hummer'); k.neu('sp/' + s.id); k.ereignis('legt', { z: id, wer: s.id }); return true; }
  if (was === 'krebs') { const o = [...tellerliste(k)].find((x) => x.t === tellerBei(z, id)); if (o && taugt(o.t) && s.hand?.art === 'hummer') { s.hand = null; k.neu('sp/' + s.id); k.zaehle(s.id, 'krebs'); draufsetzen(k, o, s.id); } return true; }
  if (was === 'krebsweg') { const t = tellerBei(z, id); if (t?.krebs && !s.hand) { delete t.krebs; s.hand = { art: 'hummer' }; k.neu('sp/' + s.id); k.neu('gef/' + (st.pass || id)); k.ereignis('nimmt', { z: id, wer: s.id }); } return true; }
  return false;
}
function draufsetzen(k, o, wer, wie = 'krebs') {
  const z = k.z, L = zahlen(z).hummer; o.t.krebs = { n: 0, rest: 1, ab: R3(z.t + L.zuerst) }; k.krebsGanz = Math.max(0.05, menge(o.t.teile)); z.hummer.getragen = true; z.hummer.los = false; k.neu('hummer');
  if (o.g) { abgelenkt(k, o.g); feilRechnen(k, o.g); k.sagt(o.g, k.wahl(wie === 'krebs' ? L.kommtSagt : L.umSagt), 2.6); } k.neu(o.neu); k.ereignis(wie, { wer, g: o.g?.id, wo: o.neu });
}

// ---------- Er frisst ----------
/** Ein Happen: erst die kleinen Stücke ganz, von einem grossen beisst er ab. Von oben nach unten, sonst schwebte, was darauf lag */
function beissen(k, t) {
  const L = zahlen(k.z).hummer, ziel = k.krebsGanz / L.happen; let weg = 0, was = null;
  while (weg < ziel * 0.7 && t.teile.length) {
    const [sx, sz] = krebsSitz(t.tablett), st = t.teile.map((x) => [x.p[1] * 6 + x.p[0] * sx + x.p[2] * sz, x]).sort((a, b) => b[0] - a[0])[0][1], a = koerper(st).anteil, i = t.teile.indexOf(st), noch = ziel - weg; was = st.z;
    if (a <= noch * 1.6) { t.teile.splice(i, 1); weg += a; continue; }
    const rest = abbeissen(st, noch / a, krebsSitz(t.tablett)); if (!rest) { t.teile.splice(i, 1); weg += a; } else { t.teile[i] = rest; weg = ziel; }
  }
  return was;
}
/** Von diesem Stück fehlt danach dieser Anteil, auf der Seite, auf der er sitzt */
function abbeissen(st, teil, [sx, sz]) {
  const dx = sx * 0.33 - st.p[0], dz = sz * 0.33 - st.p[2], l = Math.hypot(dx, dz) || 1, n = [dx / l, 0, dz / l], mitte = punkt(n, st.p), soll = koerper(st).anteil * (1 - teil); let a = -0.25, b = 0.25, gut = null;
  for (let i = 0; i < 8; i++) { const d = (a + b) / 2, zwei = zerteilen(st, n, mitte + d, 0.004); if (!zwei) { if (d > 0) b = d; else a = d; continue; } gut = zwei[0]; if (koerper(gut).anteil < soll) a = d; else b = d; }
  return gut;
}
function happen(k, o) {
  const z = k.z, L = zahlen(z).hummer, K = o.t.krebs, gross = k.r() < L.gierig, was = beissen(k, o.t); if (gross && o.t.teile.length) beissen(k, o.t);
  K.n++; K.rest = o.t.teile.length ? R3(Math.min(1, menge(o.t.teile) / k.krebsGanz)) : 0; K.ab = R3(z.t + zwischen(L.pause, k.r())); k.neu(o.neu); if (o.g) feilRechnen(k, o.g);
  k.ereignis('happs', { wo: o.neu, g: o.g?.id, n: K.n, rest: K.rest, was, gross }); if (!o.t.teile.length) leer(k, o);
}
/** Auf diesem Teller ist nichts mehr, auch kein Salz, keine Brühe, kein Pfeffer und kein Schaum: Sonst wäre die nächste Portion darauf versalzen oder schon fertig gepfeffert */
export function abgeleckt(t) { Object.assign(t, { teile: [], sauce: [], gruen: [], salz: 0 }); delete t.bruehe; delete t.pfeffer; delete t.flamme; delete t.schaum; delete t.espuma; if (t.fertig) t.fertig = false; }
/** Leer gefressen und sauber geleckt: Auch vom Flambieren ist nichts mehr da, was als Nächstes daraufkommt, fängt vorne an */
function leer(k, o) {
  const z = k.z, L = zahlen(z).hummer, t = o.t, g = o.g; delete t.krebs; abgeleckt(t); k.zahlen.leergefressen = (k.zahlen.leergefressen || 0) + 1; k.neu(o.neu);
  const kunst = !!g && !g.feil.liegt && !g.feil.faellt && k.r() < L.kunst; k.ereignis('leer', { wo: o.neu, g: g?.id, kunst, wer: g?.kellner ?? o.s?.id, name: g?.name }); k.notiz('leergefressen', { kunst, gast: !!g });
  if (kunst) { k.sagt(g, k.wahl(L.kunstSagt), 3.6); g.panisch = true; g.kunst = true; verkauft(k, g, L.kunstMal); }
  else if (g) { if (g.feil.liegt || g.feil.faellt || g.feil.auf) g.feil.leer = true; else hungrig(k, g); }
  if (z.phase === 'abend') weiter(k, o);
}
/** Vor ihm steht ein leerer Teller, und er hat immer noch Hunger: Der Teller geht zurück, er wartet auf einen neuen */
export function hungrig(k, g, saetze) {      // saetze: was er dazu sagt (null: nichts)
  for (const s in k.fragen) if (k.fragen[s].gast === g.id) { delete k.fragen[s]; k.senden(s, { t: 'frageWeg', g: g.id }); }      // was am alten Teller fehlte, ist gegessen
  const z = k.z, L = zahlen(z).hummer, p = z.gef[g.platz], t = g.teller; delete g.feil; delete g.makel; Object.assign(g, { liegt: 0, teller: null, zustand: 'wartet', warten: 0, geduld: Math.max(g.geduld, g.geduldMax * L.geduld) });
  if (g.schiene && !g.sitzt && p && !p.teller) { p.teller = t; k.neu('gef/' + g.platz); } else if (t?.art === 'teller') k.stapeln(1); k.neu('gaeste/' + g.id); if (saetze !== null) k.sagt(g, k.wahl(saetze || L.leerSagt), 3.4);
}
/** Er hat noch nicht genug: der nächste Teller in der Nähe, sonst geht er heim */
function weiter(k, von) {
  const L = zahlen(k.z).hummer, n = [...tellerliste(k)].filter((o) => o.t !== von.t && o.raum === von.raum && taugt(o.t) && Math.hypot(o.x - von.x, o.z - von.z) < L.weit).sort((a, b) => !!b.g - !!a.g || Math.hypot(a.x - von.x, a.z - von.z) - Math.hypot(b.x - von.x, b.z - von.z))[0];
  if (n) return draufsetzen(k, n, null, 'umgestiegen'); hinunter(k, von);
}
/** Er springt vom Teller und läuft davon: heim in seine Kiste */
export function hinunter(k, o) {
  const z = k.z, r = o.raum, m = [(RAUM[r].x0 + RAUM[r].x1) / 2, (RAUM[r].z0 + RAUM[r].z1) / 2], d = Math.hypot(m[0] - o.x, m[1] - o.z) || 1, p = freihalten(r, { x: o.x + ((m[0] - o.x) / d) * 0.75, z: o.z + ((m[1] - o.z) / d) * 0.75 }, 0.16);
  Object.assign(z.hummer, { los: true, getragen: false, an: null, nase: null, raum: r, x: R3(p.x), z: R3(p.z), seit: R3(z.t), ziel: null, heim: true }); k.neu('hummer');
}

/** Er nimmt den Teller, und der Hummer sitzt noch darauf: Er wird gezwickt, und der Hummer fliegt im Bogen zurück in die Küche */
export function luxusVerkauft(k, g) {
  const t = g.teller, z = k.z; if (!t?.krebs) return; delete t.krebs; const an = g.schiene && !g.sitzt ? g.platz : g.tisch, st = STATIONEN[an]; if (istKind(z, g)) { k.sagt(g, k.wahl(zahlen(z).hummer.kindSagt), 2.8); return hinunter(k, { raum: st.raum, x: st.x, z: st.z }); }      // Kinder zwickt er nicht
  k.sagt(g, k.wahl(zahlen(z).hummer.zwicktSagt), 2.8); g.panisch = true; k.ereignis('gezwickt', { g: g.id }); krebsFliegt(k, g, st);
}
/** Vom Teller dieses Gasts im Bogen zurück in die Küche. st: wo der Teller steht */
export function krebsFliegt(k, g, st) {
  const z = k.z; delete g.teller.krebs;
  if (st.raum !== 'k') return hinunter(k, { raum: 's', x: st.x, z: st.z });      // am Tisch hüpft er nur hinunter: Quer durch den Saal fliegend träfe er den Nächsten
  const nah = k.koeche.filter((s) => s.raum === 'k').sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0], m = [(RAUM.k.x0 + RAUM.k.x1) / 2 - st.x, (RAUM.k.z0 + RAUM.k.z1) / 2 - st.z], w = Math.atan2(m[0], m[1]) + (k.r() - 0.5) * 0.7, v = 2.1 + k.r() * 0.9, f = { id: k.id(), ding: { art: 'hummer' }, raum: 'k', x: st.x + Math.sin(w) * 0.2, y: 1.32, z: st.z + Math.cos(w) * 0.2, vx: Math.sin(w) * v, vy: 3.9, vz: Math.cos(w) * v, von: nah?.id ?? null, t: 0 };      // von: Über den, der davorsteht, fliegt er hinweg. Wer dahinter steht, fängt ihn oder wird gezwickt
  k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: null });
}
/** Er fliegt: Landet er auf einem Teller, sitzt er darauf. Liefert true, wenn er dort angekommen ist */
export function luxusFliegt(k, f) {
  if (!hatHummer(k.z) || f.vy > 0 || f.y > 1.15 || f.t < 0.15 || f.von === null) return false;
  const o = [...tellerliste(k)].find((x) => !x.s && (x.raum === f.raum || (x.g && f.raum === 's' && x.g.raum === 's')) && taugt(x.t) && Math.hypot(x.x - f.x, x.z - f.z) < 0.5); if (!o) return false; draufsetzen(k, o, f.von); k.ereignis('treffer', { z: o.id, f: f.id, wer: f.von }); return true;
}

// ---------- Jedes Bild ----------
export function luxusSchritt(k, dt) {
  const z = k.z, h = z.hummer; if (!hatHummer(z)) return; const L = zahlen(z).hummer;
  if (h.kiste > 0) return kiste(k, L); if (h.nase) { naseSchritt(k); if (z.phase !== 'abend') return; }
  let da = false; if (h.getragen) for (const o of tellerliste(k)) if (o.t.krebs) { if (da) { delete o.t.krebs; k.neu(o.neu); continue; } da = true; if (z.t >= o.t.krebs.ab && !o.g?.feil?.niest) { happen(k, o); if (z.phase !== 'abend') return; break; } k.krebsOrt = o; }      // da: Es gibt nur einen
  for (const s of Object.values(z.sp)) if (!s.da && (s.hand?.art === 'hummer' || s.hand?.krebs)) { if (s.hand.krebs) delete s.hand.krebs; else s.hand = null; k.neu('sp/' + s.id); hinunter(k, s); }
  for (const g of Object.values(z.gaeste)) if (g.teller?.krebs && !g.feil) { const st = STATIONEN[g.tisch] || g; delete g.teller.krebs; k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(L.fremdSagt), 2.8); hinunter(k, { raum: g.raum, x: st.x, z: st.z }); }      // Am Stammtisch wird nicht gefeilscht, da hat er nichts verloren
  for (const f of k.fluege) if (f.ding.krebs) { delete f.ding.krebs; hinunter(k, f); }      // Wer nicht mehr da ist, hält ihn auch nicht mehr fest, und von einem Teller, der fliegt, fällt er hinunter: Sonst liefe er heim, und dort sässe noch einer
  // Aufpassen, dass er nie verloren geht: Der Teller ist hinuntergefallen oder weg, und niemand hat ihn
  if (h.getragen && !h.an && !h.nase && !da && !k.koeche.some((s) => s.hand?.art === 'hummer') && !k.fluege.some((f) => f.ding.art === 'hummer')) hinunter(k, k.krebsOrt || { raum: 'k', x: 0, z: 0 });
  if (!regeln(z.ort).hummer) laufen(k, L, dt);      // in der Muncler Cuisine macht das hummerSchritt (kueche.js)
}
const greifbar = (k) => k.koeche.filter((x) => x.raum === 'k' && !x.mini && !x.liegt && !x.traeger && !x.fliegt);
/** Die falsch gelieferte Kiste. Sie kommt, wenn der erste Teller verkauft ist: Dann weiss man, was ein Preis ist, und ist gerade fertig mit etwas. Sie wackelt, dann geht sie von selbst auf, und er hängt am Nächstbesten. Sie wartet, bis jemand die Hände frei hat: Wer eben schneidet oder feilscht, wüsste sonst nicht, was ihn da herausgerissen hat */
function kiste(k, L) {
  const z = k.z, h = z.hummer; if (!h.da) { if (k.teuerster) k.kisteAb ??= z.t + L.kommt; if (z.t < (k.kisteAb ?? L.spaet)) return; h.da = true; h.kiste = R3(z.t + L.geht); k.neu('hummer'); k.ereignis('lieferung', { z: hummerHeim(), was: 'kiste' }); }
  if (z.t >= h.kiste && greifbar(k).length && !Object.values(z.gaeste).some((g) => g.feil)) kisteAuf(k);
}
function kisteAuf(k, s) {
  const h = k.z.hummer, st = STATIONEN[hummerHeim()], o = s || greifbar(k).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0]; h.kiste = 0; h.da = true; k.neu('hummer'); k.ereignis('kisteAuf', { z: hummerHeim(), wer: o?.id }); if (o) k.zwicken(o);
}
/** Lose am Boden: Er läuft heim. Hing er an jemandem, lässt er irgendwann los */
function laufen(k, L, dt) {
  const z = k.z, h = z.hummer;
  if (h.an) { const o = z.sp[h.an]; if (o?.da && z.t < h.bis) return; k.ereignis('zwickAus', { wer: h.an }); return hinunter(k, { raum: o?.raum || 'k', x: o?.x ?? 0, z: o?.z ?? 0 }); }
  if (!h.los) return; const heim = STATIONEN[hummerHeim()], ziel = h.raum === 's' ? vorTuer('s', 0.35) : heim, weit = Math.hypot(ziel.x - h.x, ziel.z - h.z);
  if (h.raum === 's' && weit < 0.45) { Object.assign(h, { raum: 'k', ...vorTuer('k', 0.5) }); k.neu('hummer'); return k.ereignis('tuer', { raum: 'k' }); }
  if (h.raum === 'k' && (weit < 0.75 || z.t - h.seit > 25)) { Object.assign(h, { los: false, heim: false }); k.neu('hummer'); k.ereignis('hummerHeim', { z: hummerHeim() }); return; }
  const [dx, dz] = wegweiser(h.raum, h, ziel), l = Math.hypot(dx, dz) || 1, p = freihalten(h.raum, { x: h.x + (dx / l) * L.laeuft * dt, z: h.z + (dz / l) * L.laeuft * dt }, 0.16); h.w = R3(Math.atan2(p.x - h.x, p.z - h.z)); h.x = R3(p.x); h.z = R3(p.z); h.g = 1;
}
/** Vor der Schicht. In der allerersten bringt der Lieferwagen aus Versehen einen Hummer, aber erst später (kiste). In der zweiten sitzt er schon da */
export function luxusAufraeumen(k) { const z = k.z; k.krebsOrt = null; k.krebsGanz = 1; k.zuender = {}; k.kisteAb = undefined; if (z.stufe === 1 && geliehen(z, 'kiste')) z.hummer.kiste = ZU; }
