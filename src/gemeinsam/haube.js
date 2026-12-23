// Die Silberhaube («Selber servieren»): Ein Koch setzt sich unter die grosse Haube auf den Tresen. Der Gast davor beugt sich vor, dann kommt fast jede Sekunde noch jemand dazu, und im
// richtigen Augenblick springt der Koch heraus. «BUH!»: Alle, die geschaut haben, fallen der Reihe nach um und lassen vor Schreck Kleingeld fallen, und wer daneben gerade vor seinem Teller
// steht, kauft sofort zum Doppelten (panik in feilschen.js). Wer zu früh springt, erschreckt nur einen. Wer zu lange wartet, wird aufgedeckt. Jeden erwischt man nur einmal.
//
// z.haube: null (heute nicht dabei) oder { wo, … }. Es gibt nur eine, und sie ist immer genau an einem Ort:
//   wagen                                     auf dem goldenen Wagen
//   weg                                       in einer Hand, am Boden oder in der Luft (dort heisst sie { art: 'haube' })
//   drauf { s, z, g, t, da, hand }            Koch s sitzt seit t darunter, am Platz z. g: der Gast davor, da: wer schaut, der Reihe nach, hand: Seit dann greift er nach dem Knauf (0: noch nicht)
//   buh   { s, z, g, t, bis, da, um }         er ist herausgesprungen. um: wer dabei umfällt
//   auf   { s, z, g, t, bis, da }             er wurde aufgedeckt
//   heim  { von, t, bis }                     sie ist auf dem Weg zurück. von: [Raum, x, z, Höhe]
// g.gafft: Er gehört gerade zur Traube, und seine Geduld steht still. 1: Er schaut von seinem Platz aus, 2: Er ist aufgestanden oder dazugekommen. g.kennt: Er ist schon einmal erschrocken.
// g.vorbei: Er kommt von draussen und will nichts essen, nur schauen: Schaut drinnen schon jeder, rennen Leute von der Strasse herein. So gibt es auch dort eine Traube, wo gerade nur zwei anstehen
// Wann die Hand kommt, weiss nur die Küche (k.unter.greift). In z steht es nie: Sonst könnte man es im Browser nachlesen. Zahlen und Sprüche: HAUBE in daten.js
import { STATIONEN, PLAN, RAUM, EINGANG, freihalten, heraus, wegweiser } from './grundriss.js';
import { regeln, datenVon, gerichteVon, gaesteVon } from './orte/index.js';
import { hatGeraet, REICHWEITE } from './aktionen.js';
import { istKind, panik } from './feilschen.js';
import { geliehen } from './leihgabe.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text }), TAU = Math.PI * 2;
const zahlen = (z) => datenVon(z.ort).HAUBE, zwischen = ([a, b], u) => a + (b - a) * u, besetzt = (h) => h?.s !== undefined;

// ---------- Was gerade gilt ----------
/** Ist sie heute dabei? Sie wohnt auf dem goldenen Wagen */
export const hatHaube = (z) => hatGeraet(z, 'haube') && !!STATIONEN.luxus;
/** Sitzt dieser Koch gerade darunter (oder steht er mit offenen Armen auf dem Tresen)? */
export const unterHaube = (z, id) => besetzt(z.haube) && z.haube.s === id;
/** Wo sie steht, in den Massen des Gästebereichs: Mitte, Höhe, und a: die Richtung, aus der die Gäste schauen */
export function haubenOrt(id) {
  const st = STATIONEN[id], l = st?.art === 'pass' && Object.values(STATIONEN).find((q) => q.art === 'luke' && q.pass === id); if (!st || (l && !PLAN.SCHIENE)) return null;
  return l ? { pass: true, x: l.x, z: l.z, h: l.h, a: [R3(-Math.sin(PLAN.SCHIENE.blick)), R3(-Math.cos(PLAN.SCHIENE.blick))] } : { pass: false, x: st.x, z: st.z, h: st.h || 0.6, a: [0, -1] };
}
/** Von dieser Seite schaut man im Bild zu (quer zu a, 1 oder -1). An der Durchreiche dort, wo die Nachbarn stehen: Sie bleiben an ihrem Platz, und man sieht an ihnen vorbei. Im Ochsen so, dass man dahinter den Stammtisch sieht. Wer dazukommt, stellt sich auf die andere Seite: So sieht man alle Gesichter und die Augen im Spalt */
export function haubenSeite(id) {
  const o = haubenOrt(id), R = RAUM.s, q = [-o.a[1], o.a[0]]; if (o.pass && PLAN.SCHIENE.schau) return PLAN.SCHIENE.schau; const plaetze = o.pass ? PLAN.PASS.filter((p) => p !== id).map((p) => PLAN.SCHIENE.platz[p]) : Object.keys(STATIONEN).filter((t) => t !== id && STATIONEN[t].art === 'tisch' && !STATIONEN[t].stamm).map((t) => [STATIONEN[t].x, STATIONEN[t].z - 0.74]), stamm = Object.values(STATIONEN).filter((t) => t.stamm);
  if (!o.pass && PLAN.SCHIRM) plaetze.push(PLAN.SCHIRM, PLAN.SCHIRM); const gut = (s) => { const x = o.x + q[0] * s * 2, z = o.z + q[1] * s * 2; return plaetze.reduce((n, [a, b]) => { const l = ((a - o.x) * q[0] + (b - o.z) * q[1]) * s, v = (a - o.x) * o.a[0] + (b - o.z) * o.a[1]; return n + (l > 0.2 && l < 2.4 && Math.abs(v - 0.5) < 0.9 ? (o.pass ? 0.6 : -0.6) : 0); }, -1.5 * Math.max(0, R.x0 - x, x - R.x1, R.z0 - z, z - R.z1)) + (o.pass ? 0 : stamm.filter((t) => ((t.x - o.x) * q[0] + (t.z - o.z) * q[1]) * s < 0).length * 0.2); }; return gut(1) >= gut(-1) ? 1 : -1;
}
const leer = (t) => !t || (t.tablett && !t.teile.length && !t.sauce.length && !t.gruen.length);      // in der Mensa liegt sein leeres Tablett schon da: Darauf sitzt es sich gut
/** Steht er an der Durchreiche, an seinem Platz? */
const amPass = (z, g) => g.zustand === 'wartet' && !!g.platz && z.gef[g.platz]?.gast === g.id;
/** Vor wem man sich hier selber servieren könnte: Er wartet und hat noch nichts. Nicht bei Kindern, beim Verpächter, am Stammtisch und bei Leuten mit Dienstausweis */
export function haubenGast(z, id) {
  const st = STATIONEN[id], p = st?.art === 'pass' ? z.gef[id] : null, t = st?.art === 'tisch' ? z.tische[id] : null, g = z.gaeste[p ? p.gast : t?.gast]; if (!g || (p || t).wer || (p && !leer(p.teller))) return null;
  return g.zustand !== 'wartet' || g.raum !== 's' || g.teller || g.feil || g.liegt > 0 || g.traeger || g.fliegt || g.lauf || g.gerufen || g.gafft || g.wirt || g.dienst || g.kritiker || g.fest || istKind(z, g) || (t && g.schiene && !g.sitzt) ? null : g;
}
const jeKopf = (D, karte, n) => { const l = karte.map((g) => D.GERICHTE[g].preis), mitte = l.length ? l.reduce((a, x) => a + x, 0) / l.length : 0, [erster, je] = D.HAUBE.geld; return n < 1 ? 0 : Math.max(1, Math.round(mitte * (erster + je * (n - 1)))); };
/** So viel lässt jeder fallen, wenn n Leute geschaut haben */
export const kleingeld = (z, n) => jeKopf(datenVon(z.ort), z.karte, n);
/** Was sie dort bringt, für Ladeliste und Zeitung (lockt in luxus.js): { sagt, bis } */
export function haubeLockt(ort) { const D = datenVon(ort); if (!regeln(ort).laden.includes('haube')) return null; const bis = jeKopf(D, gerichteVon(ort).filter((g) => D.GERICHTE[g].ab <= 1), D.HAUBE.hoechstens); return { bis, sagt: `Sechs schauen, was darunter ist, einer springt heraus, und jeder lässt vor Schreck ${bis} Franken fallen.` }; }

/** So weit rechts von der Mitte steht sie auf dem Wagen, vom Koch aus gesehen. Links ist Platz für die Hummerkiste */
export const HAUBENSEITE = 0.17;
/** Schaut man auf dem Wagen eher auf die Haube oder auf das, was daneben liegt? */
function schautHin(sp, st) { const dx = st.x - sp.x, dz = st.z - sp.z, d = Math.hypot(dx, dz) || 1; return (Math.cos(sp.w) * dx - Math.sin(sp.w) * dz) / d > Math.sin(0.5 * Math.atan2(HAUBENSEITE, d)); }      // wer nach rechts schaut, hat die Mitte des Wagens links

/** Die Knöpfe rund um die Haube, vor allem anderen, was dort ginge */
export function haubeAktionen(z, sp, id, l) {
  const h = z.haube, st = STATIONEN[id]; if (!h || sp.mini || !st) return l;
  if (besetzt(h) && (id === h.z || st.pass === h.z)) return [];      // hier sitzt gerade einer drunter
  if (st.art === 'luxus') return sp.hand?.art === 'haube' ? [A('haubeheim', 'Silberhaube zurückstellen')] : sp.hand || h.wo !== 'wagen' ? l : l.length && !schautHin(sp, st) ? [...l, A('haube', 'Silberhaube nehmen')] : [A('haube', 'Silberhaube nehmen'), ...l];
  if (z.gaeste[z.tische[id]?.gast]?.gafft === 2) return [];      // Er ist aufgestanden und schaut: Hier sitzt gerade niemand
  return sp.hand?.art === 'haube' && haubenGast(z, id) ? [A('selber', 'Selber servieren!'), ...l] : l;
}

// ---------- Hinauf, herunter ----------
const setze = (k, h) => { k.z.haube = h; k.neu('haube'); };
/** Liefert true, wenn es einer dieser Knöpfe war */
export function haubeTun(k, s, id, was) {
  const z = k.z;
  if (was === 'haube') { if (!s.hand && z.haube?.wo === 'wagen') { s.hand = { art: 'haube' }; setze(k, { wo: 'weg' }); k.neu('sp/' + s.id); k.ereignis('haubeNimmt', { z: id, wer: s.id }); } return true; }
  if (was === 'haubeheim') { if (s.hand?.art === 'haube') { s.hand = null; setze(k, { wo: 'wagen' }); k.neu('sp/' + s.id); k.ereignis('haubeDa', { z: id, wer: s.id }); } return true; }
  if (was === 'selber') { const g = haubenGast(z, id); if (g && !s.mini && s.hand?.art === 'haube') hinauf(k, s, id, g); return true; }
  return false;
}
function hinauf(k, s, id, g) {
  const z = k.z, H = zahlen(z), st = STATIONEN[id], gef = z.gef[id], ab = z.t + H.steigt; s.hand = null; s.mini = id; (gef || z.tische[id]).wer = s.id;
  k.unter = { ort: haubenOrt(id), fuss: { x: s.x, z: s.z, w: R3(Math.atan2(st.x - s.x, st.z - s.z)) }, greift: ab + (k.gesprungen || z.stufe !== 1 ? zwischen(H.greift, k.r()) * (g.kennt ? H.kennt : 1) : H.erstes), naechster: ab + H.zuerst, dabei: false, dann: [], liegt: 0, bleibt: {}, gesagt: k.unter.gesagt };      // fuss: Hier steht er nachher wieder. In der allerersten Schicht haben beim ersten Mal alle etwas mehr Geduld
  k.gesprungen = true; setze(k, { wo: 'drauf', s: s.id, z: id, g: g.id, t: R3(z.t), da: [], hand: 0 }); gaffen(k, g, true); k.neu('sp/' + s.id); k.neu((gef ? 'gef/' : 'tische/') + id); k.zaehle(s.id, 'selber'); k.ereignis('selber', { wer: s.id, z: id, g: g.id });
}
/** Das Minispiel ist zu, warum auch immer (gesprungen, aufgedeckt, umgerannt, gepackt, Verbindung weg): Die Haube macht sich auf den Heimweg, und alle gehen an ihren Platz. miniZu in kueche.js ruft es */
export function haubeZu(k, s) {
  const z = k.z, h = z.haube, o = k.unter.ort; if (!unterHaube(z, s.id) || z.phase !== 'abend') return; const st = STATIONEN[h.z];
  for (const id in k.gaffer) k.gaffer[id].heim = true; rollt(k, st.raum, st.x, st.z, o.h); if (h.wo === 'drauf') k.ereignis('haubeAus', { wer: s.id, z: h.z, g: h.g });
}
/** Von allein zurück auf den Wagen: Sie rollt */
function rollt(k, raum, x, z, h) { const t = k.z.t; setze(k, { wo: 'heim', von: [raum, R3(x), R3(z), h], t: R3(t), bis: R3(t + zahlen(k.z).heim) }); k.ereignis('haubeRollt', { raum }); }

/** Unter der Haube gibt es nur zwei Dinge zu tun: springen oder leise wieder hinausklettern. true: Diese Nachricht ist erledigt */
export function haubeBefehl(k, s, m) {
  const D = datenVon(k.z.ort); if (!unterHaube(k.z, s.id)) return m.t === 'buh'; if (m.t === 'name' || (m.t === 'ruf' && m.i !== D.BUH)) return false;
  if (m.t === 'buh' || m.t === 'ruf') buh(k, s); else if (m.t === 'mini' && !m.an && k.z.haube.wo === 'drauf') k.miniZu(s); return true;
}

// ---------- Die Traube ----------
/** Einer sagt etwas. Zwei sagen nie kurz nacheinander dasselbe */
function rede(k, g, saetze, dauer) { const U = k.unter, eben = U.gesagt.slice(1 - Math.min(9, saetze.length)), neu = saetze.filter((s) => !eben.includes(s)), s = k.wahl(neu.length ? neu : saetze); U.gesagt = [...U.gesagt.slice(-7), s]; k.sagt(g, s, dauer); }
/** Der gehört ab jetzt dazu. Wer nichts zu verlieren hat (er steht an, geht gerade heim oder hat noch kein Essen vor sich), kommt näher, sogar der Stammtisch steht auf. Die andern recken den Hals */
function gaffen(k, g, vorne) {
  const z = k.z, pass = amPass(z, g), kommt = !vorne && !pass && ['ansteht', 'geht', 'wartet', 'bestellen', 'stamm'].includes(g.zustand), ziel = kommt ? fleck(k, g) : null;
  k.gaffer[g.id] = { zustand: g.zustand, ziel, platz: ['ansteht', 'geht'].includes(g.zustand) ? null : pass ? [...PLAN.SCHIENE.platz[g.platz], PLAN.SCHIENE.blick] : [g.x, g.z, g.w], bank: ziel && g.fest ? ausDerBank(g) : null, uhr: 0 }; g.gafft = ziel ? 2 : 1; k.neu('gaeste/' + g.id);
}
/** Wer auf der Bank hinter dem Stammtisch sitzt, rutscht zuerst ihr entlang hinaus: bis hierher. null: Er sitzt vorne und steht einfach auf */
function ausDerBank(g) { const frei = (x) => { const p = freihalten('s', { x, z: g.z }, 0.2); return Math.hypot(p.x - x, p.z - g.z) < 0.02; }; if (frei(g.x)) return null; for (let d = 0.1; d < 5; d += 0.1) for (const s of [1, -1]) if (frei(g.x + s * d)) return [R3(g.x + s * d), g.z]; return null; }
/** Ein freier Fleck in der Traube: nah an der Haube, neben dem Gast davor statt hinter seinem Rücken, links und rechts etwa gleich viele, und niemand steht in einem andern. Wo man im Bild zuschaut (haubenSeite), steht nur zuvorderst, wer sonst nirgends Platz hat */
function fleck(k, g) {
  const z = k.z, H = zahlen(z), o = k.unter.ort, vorne = Math.atan2(o.a[0], o.a[1]), seite = (x, y) => Math.sign((x - o.x) * o.a[1] - (y - o.z) * o.a[0]), voll = [...(o.pass ? Object.values(PLAN.SCHIENE.platz) : []), ...Object.values(z.gaeste).filter((x) => x !== g && x.raum === 's').map((x) => k.gaffer[x.id]?.ziel || [x.x, x.z])];
  const frei = haubenSeite(z.haube.z), links = Object.values(k.gaffer).reduce((a, q) => a + (q.ziel ? seite(...q.ziel) : 0), 0); let best = null, wert = 1e9;
  for (const r of H.reihen) for (let i = -7; i <= 7; i++) {
    const w = vorne + i * 0.21, x = o.x + Math.sin(w) * r, y = o.z + Math.cos(w) * r, f = freihalten('s', { x, z: y }, 0.24); if (Math.hypot(f.x - x, f.z - y) > 0.03 || voll.some(([a, b]) => Math.hypot(a - x, b - y) < H.abstand)) continue;
    const n = r * 1.3 + Math.abs(Math.abs(i) - 2.4) * 0.16 + seite(x, y) * links * 0.3 + Math.hypot(g.x - x, g.z - y) * 0.2 + (Math.abs(i) > 1 && seite(x, y) === -frei ? (r * Math.cos(i * 0.21) < 1.1 ? 3 : 1.1) : 0); if (n < wert) { wert = n; best = [R3(x), R3(y)]; }
  }
  return best;
}
/** Kommt er in Frage? Wer schon einmal erschrocken ist, bleibt, wo er ist */
const neugierig = (g) => g.raum === 's' && !g.gafft && !g.kennt && !g.feil && !(g.liegt > 0) && !g.traeger && !g.fliegt && !g.dienst && !g.lauf && !g.gerufen && ['ansteht', 'wartet', 'bestellen', 'stamm', 'mit', 'isst', 'geht'].includes(g.zustand) && (g.zustand !== 'geht' || (!g.mit && !g.entsetzt));
/** Er steht davor und schaut: Ab jetzt zählt er */
function dabei(k, g) { const h = k.z.haube, H = zahlen(k.z); h.da.push(g.id); k.neu('haube'); if (h.da.length % 2 === 0 && !g.vorbei && !g.fest) rede(k, g, H.kommtSagt, 2.4); k.ereignis('gafft', { g: g.id, n: h.da.length }); }
const unterwegs = (k) => Object.values(k.gaffer).filter((q) => q.fern).length;
/** Drinnen schaut schon jeder: Da kommt einer von draussen hereingerannt. Jeder nur, bis er einmal erschrocken ist. true: Es kommt einer */
function vonDraussen(k) {
  const z = k.z, V = zahlen(z).vorbei, l = gaesteVon(z.ort).filter((w) => !w.stamm && !istKind(z, w) && !k.gesehen.has(w.figur) && !Object.values(z.gaeste).some((g) => g.figur === w.figur)), n = unterwegs(k); if (!l.length || z.haube.da.length + n >= V.bis) return false;
  const wer = k.wahl(l), [[x, y], [a, b]] = EINGANG, id = k.id(), g = z.gaeste[id] = { id, name: wer.name, figur: wer.figur, zeichen: wer.zeichen || 'A', gericht: z.karte[0], vorbei: true, zustand: 'geht', raum: 's', x, z: y, w: R3(Math.atan2(a - x, b - y)), geduld: 1, geduldMax: 1, weg: [], tempo: 1.7 };
  gaffen(k, g); if (!k.gaffer[id].ziel) { delete k.gaffer[id]; delete z.gaeste[id]; return false; } k.gaffer[id].fern = EINGANG.slice(1).map((p) => [...p]); if (!n || k.r() < 0.4) rede(k, g, V.sagt, 2.6); k.ereignis('vorbei', { g: id }); return true;
}
/** Wer drinnen als Nächster schauen kommt: der, der es am wenigsten weit hat und nichts Besseres vorhat */
function drinnen(k) { const o = k.unter.ort, weit = (x) => Math.hypot(x.x - o.x, x.z - o.z) + (x.zustand === 'isst' ? 3 : x.zustand === 'geht' ? 2 : 0); return Object.values(k.z.gaeste).filter(neugierig).map((x) => [weit(x), x]).filter(([d]) => d < 10).sort((a, b) => a[0] - b[0])[0]?.[1]; }
function einerMehr(k) {
  const z = k.z, H = zahlen(z), h = z.haube, U = k.unter, erster = z.gaeste[h.g]; U.naechster = z.t + zwischen(H.kommt, k.r());
  if (!U.dabei) { U.dabei = true; if (!drinnen(k)) U.naechster = z.t + H.kommt[0] / 2; if (!erster.kennt) { h.da.push(erster.id); k.neu('haube'); } rede(k, erster, erster.kennt ? H.kenntVorher : H.vorne, 3); k.ereignis('gafft', { g: erster.id, n: h.da.length }); return; }
  if (h.da.length + unterwegs(k) >= H.hoechstens) return; const g = drinnen(k);
  if (g) { gaffen(k, g); const q = k.gaffer[g.id]; if (g.fest && q.ziel) { q.fern = q.bank ? [[...q.bank]] : []; rede(k, g, H.stammSagt, 2.6); } else dabei(k, g); } else if (!vonDraussen(k)) U.naechster = z.t + 0.4;
}
const hinaus = (g) => PLAN.hinaus(g.x, g.z).map((p) => [...p]);
/** Sofort an seinen Platz, ohne den Weg dorthin: wenn die Schicht aus ist, oder wenn er dort jetzt etwas anderes zu tun hat */
function hinsetzen(k, id) { const g = k.z.gaeste[id], p = k.gaffer[id].platz; if (g && p && g.raum === 's' && !g.traeger && !g.fliegt && g.zustand !== 'geht') Object.assign(g, { x: R3(p[0]), z: R3(p[1]), w: R3(p[2]), g: 0 }); }
function loslassen(k, id) { const g = k.z.gaeste[id]; delete k.gaffer[id]; if (g?.vorbei && !g.weg.length && g.raum === 's') g.weg = hinaus(g); if (g?.gafft) { delete g.gafft; g.g = 0; k.neu('gaeste/' + id); } }
/** Berghütte: Wer an der Ausgabe bestellt hat, setzt sich gleich auf die Terrasse. Ausser es steht einer mit einer riesigen Silberhaube vor ihm, da bleibt er noch einen Augenblick. true: Er bleibt */
export function haubeHaelt(k, g, dt) {
  const z = k.z; if (g.gafft) return true; if (!z.haube || g.kennt || !g.platz || g.gerufen || g.lauf || !haubenGast(z, g.platz)) return false; const st = STATIONEN[g.platz], B = k.unter.bleibt, H = zahlen(z);
  if (!k.koeche.some((s) => s.hand?.art === 'haube' && s.raum === 'k' && Math.hypot(s.x - st.x, s.z - st.z) < 2.2)) return false; if (!B[g.id]) rede(k, g, H.bleibtSagt, 2.5); return (B[g.id] = (B[g.id] || 0) + dt) < H.bleibt;
}

// ---------- Hin und zurück ----------
/** Kommt er geradeaus dorthin, ohne an ein Möbel zu stossen? Der eigene Stuhl zählt nicht */
function geradeaus(g, [x, z]) { const l = Math.hypot(x - g.x, z - g.z); for (let d = 0.5; d < l - 0.4; d += 0.15) { const a = g.x + ((x - g.x) * d) / l, b = g.z + ((z - g.z) * d) / l, p = freihalten('s', { x: a, z: b }, 0.2); if (Math.hypot(p.x - a, p.z - b) > 0.02) return false; } return true; }
const dreh = (g, w, dt) => { const u = ((((w - g.w + Math.PI) % TAU) + TAU) % TAU) - Math.PI; g.w = R3(g.w + u * Math.min(1, dt * 7)); return Math.abs(u) < 0.1; };
/** Einen Schritt näher ans Ziel. Steht etwas im Weg, geht er um die Möbel herum in Richtung um, bis der Weg frei ist (für jeden solchen Punkt rechnet der Wegweiser einmal eine Karte: Darum sind es immer dieselben paar). true: angekommen */
function geh(g, q, [x, z], um, dt, tempo) {
  const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz), s = tempo * dt; if (d <= s + 0.01) { g.x = R3(x); g.z = R3(z); g.g = 0; return true; } if (!q.gerade && (q.schaut = (q.schaut || 0) - dt) <= 0) { q.schaut = 0.25; q.gerade = d < 0.8 || Math.hypot(um[0] - g.x, um[1] - g.z) < 0.5 || geradeaus(g, [x, z]); }
  const [a, b] = q.gerade ? [dx, dz] : wegweiser('s', g, { x: um[0], z: um[1] }), l = Math.hypot(a, b) || 1, p = { x: g.x + (a / l) * s, z: g.z + (b / l) * s }; if (!q.gerade) freihalten('s', p, 0.2); g.x = R3(p.x); g.z = R3(p.z); g.g = 1; dreh(g, Math.atan2(a, b), dt); return false;
}
/** Wohin er gehört, wenn es vorbei ist: an seinen Platz, in die Schlange oder weiter auf seinen Heimweg. null: Das findet er selbst */
function heimweg(k, g, q) {
  if (q.platz) return q.platz; if (g.vorbei && !g.weg.length) g.weg = hinaus(g); if (g.zustand !== 'ansteht') return g.weg?.[0] || null; const z = k.z, i = Object.values(z.gaeste).filter((x) => x.zustand === 'ansteht').indexOf(g);
  return !i && PLAN.PASS.some((p) => !z.gef[p].gast) ? null : PLAN.SCHIENE.schlange(i);      // ist vorne frei, geht er gleich dorthin
}
/** Wer von weiter her kommt: von draussen durch die Tür, und dann rennt er, oder vom Stammtisch. Dazu zählt er erst, wenn er davorsteht. true: Er ist noch unterwegs */
function rennt(k, g, q, o, dt) {
  const H = zahlen(k.z), T = g.vorbei ? H.vorbei.tempo : H.tempo, p = q.fern[0]; q.uhr += dt;
  if (p) { const dx = p[0] - g.x, dz = p[1] - g.z, d = Math.hypot(dx, dz), s = T * dt; g.g = 1; if (d <= s) q.fern.shift(); else { g.x = R3(g.x + (dx / d) * s); g.z = R3(g.z + (dz / d) * s); dreh(g, Math.atan2(dx, dz), dt); } return true; }
  if (q.uhr < 9 && !geh(g, q, q.ziel, [o.x + o.a[0], o.z + o.a[1]], dt, T) && Math.hypot(q.ziel[0] - g.x, q.ziel[1] - g.z) > 0.5) return true; q.fern = null; q.uhr = 0; if (k.z.haube.wo === 'drauf') dabei(k, g); return true;
}
/** Ein Gast, der zur Traube gehört, jedes Bild. true: Die Kueche soll mit ihm nichts anderes tun */
export function haubeGast(k, g, dt) {
  const q = k.gaffer[g.id]; if (!q) return false; const z = k.z, H = zahlen(z), o = k.unter.ort;
  if (!q.heim) { if (q.fern && rennt(k, g, q, o, dt)) return true; if (q.ziel && (q.uhr += dt) < 4 && !geh(g, q, q.ziel, [o.x + o.a[0], o.z + o.a[1]], dt, H.tempo)) return true; g.g = 0; dreh(g, Math.atan2(o.x - g.x, o.z - g.z), dt); return true; }
  if (q.um) { q.um = false; if (q.erster || k.r() < 0.3) rede(k, g, g.vorbei ? H.vorbei.geht : H.wieder, 2.8); }      // eben wieder aufgestanden
  const ziel = heimweg(k, g, q); if (!ziel) { loslassen(k, g.id); return false; } if (q.zurueck === undefined) { q.zurueck = 0; q.gerade = false; } if (q.bank) { if ((q.zurueck += dt) >= 10 || geh(g, q, q.bank, q.bank, dt, H.tempo)) { q.bank = null; q.gerade = true; } return true; }
  if ((q.zurueck += dt) < 10 && (!geh(g, q, ziel, ziel, dt, H.tempo) || (q.platz && !dreh(g, ziel[2], dt)))) return true;
  if (q.platz) Object.assign(g, { x: R3(ziel[0]), z: R3(ziel[1]), w: R3(ziel[2]) }); loslassen(k, g.id); return true;
}

// ---------- BUH! ----------
function buh(k, s) {
  const z = k.z, H = zahlen(z), h = z.haube, U = k.unter, o = U.ort, erster = z.gaeste[h.g]; if (h.wo !== 'drauf' || z.t < h.t + H.steigt * 0.8) return;
  const wer = !U.dabei && !erster?.kennt ? [h.g, ...h.da] : h.da, da = wer.map((id) => z.gaeste[id]).filter((g) => g && k.gaffer[g.id] && !(g.liegt > 0)), um = da.filter((g) => !istKind(z, g)), je = kleingeld(z, da.length);      // Wer sofort springt, erschreckt den, der davorsteht
  um.forEach((g, i) => {
    const l = Math.hypot(g.x - o.x, g.z - o.z) || 1; g.kennt = true; if (g.vorbei) k.gesehen.add(g.figur); Object.assign(k.gaffer[g.id], { um: true, erster: !i });
    k.kegel.push({ g: g.id, ab: z.t + H.faellt + i * H.reihe, dx: (g.x - o.x) / l, dz: (g.z - o.z) / l, nr: i, liegt: H.liegt, wirft: H.wirft, dann: () => { z.geld += je; k.neu('geld'); k.ereignis('kleingeld', { g: g.id, n: je, nr: i }); } });
  });
  for (const g of da) { if (g.geduldMax > 1) g.geduld = g.geduldMax; k.neu('gaeste/' + g.id); }      // Unterhaltung: So kurz war das Warten noch nie
  const spaeter = (ab, g, l) => U.dann.push({ ab: z.t + ab, tu: () => z.gaeste[g.id] === g && rede(k, g, l, 2.6) }); da.filter((g) => !um.includes(g)).forEach((g, i) => spaeter(0.9 + i * 0.35, g, H.kindSagt)); if (erster?.kennt && !um.includes(erster)) spaeter(1.1, erster, H.kenntSagt); Object.keys(k.gaffer).filter((id) => k.gaffer[id].fern && z.gaeste[id].vorbei).forEach((id, i) => spaeter(1.4 + i * 0.5, z.gaeste[id], H.vorbei.verpasst));
  setze(k, { wo: 'buh', s: s.id, z: h.z, g: h.g, t: R3(z.t), bis: R3(z.t + H.steht), da: da.map((g) => g.id), um: um.map((g) => g.id) }); k.zahlen.umgefallen = (k.zahlen.umgefallen || 0) + um.length;
  if (um.length >= H.zeileAb && um.length > (k.schreck?.n || 0)) k.schreck = { n: um.length, geld: je * um.length, koch: s.name, gast: um[0].name };
  k.ereignis('buh', { wer: s.id, z: h.z, g: h.g, um: um.length, kinder: da.length - um.length, geld: je * um.length }); k.notiz('selber', { wie: 'buh', um: um.length, geld: je * um.length, sek: Math.round((z.t - h.t) * 10) / 10, name: s.name }); if (um.length) panik(k);      // Fällt niemand um, erschrickt auch der Nachbar nicht
}
/** Die Hand ist am Knauf. Zuerst schauen ihn alle nur an */
function aufgedeckt(k) {
  const z = k.z, H = zahlen(z), h = z.haube, g = z.gaeste[h.g], s = z.sp[h.s]; g.geduld = Math.max(1, g.geduld - g.geduldMax * H.weniger); k.neu('gaeste/' + g.id); k.unter.dann.push({ ab: z.t + H.starrt * 0.42, tu: () => z.gaeste[g.id] === g && rede(k, g, H.aufSagt, 3.4) });
  setze(k, { wo: 'auf', s: s.id, z: h.z, g: g.id, t: R3(z.t), bis: R3(z.t + H.starrt), da: h.da }); k.ereignis('aufgedeckt', { wer: s.id, z: h.z, g: g.id, name: g.name }); k.notiz('selber', { wie: 'auf', um: 0, geld: 0, sek: Math.round((z.t - h.t) * 10) / 10, name: s.name });
}
/** Etwas Geworfenes trifft den, der darunter sitzt: Es klingt nur, und das macht erst recht neugierig. true: Damit ist es erledigt */
export function haubeTrifft(k, f, o) {
  if (!unterHaube(k.z, o.id) || k.z.haube.wo !== 'drauf') return false; const p = freihalten(f.raum, { x: o.x, z: o.z }, 0.2);
  k.fallen({ raum: f.raum, id: f.von }, f.ding, p.x, p.z); k.ereignis('haubeDong', { z: k.z.haube.z, wer: f.von, f: f.id }); k.unter.naechster = Math.min(k.unter.naechster, k.z.t + 0.2); return true;
}

// ---------- Takt ----------
/** Einmal je Bild. Hier steht auch, was sie nie darf: verschwinden */
export function haubeSchritt(k, dt) {
  const z = k.z, U = k.unter, t = z.t; if (k.liefert && t >= k.liefert) { k.liefert = 0; setze(k, { wo: 'wagen' }); k.ereignis('lieferung', { z: 'luxus', was: 'haube' }); } if (!z.haube) return; const H = zahlen(z);
  for (const x of U.dann.filter((x) => t >= x.ab)) x.tu(); U.dann = U.dann.filter((x) => t < x.ab);
  for (const id in k.gaffer) { const g = z.gaeste[id]; if (g && (g.feil ? g.liegt > 0 && !g.feil.liegt : g.zustand === k.gaffer[id].zustand) && g.raum === 's' && !g.traeger && !g.fliegt) continue; hinsetzen(k, id); loslassen(k, id); if (z.haube.wo === 'drauf' && z.haube.da.includes(id)) { z.haube.da = z.haube.da.filter((x) => x !== id); k.neu('haube'); } }      // Er hat jetzt etwas anderes vor: Sein Teller ist da (liegt er noch am Boden, steht er zuerst auf), oder er ist fort
  const h = z.haube; if (h.wo === 'heim') { if (t >= h.bis) { setze(k, { wo: 'wagen' }); k.ereignis('haubeDa', { z: 'luxus' }); } return; } if (h.wo === 'weg') return suchen(k, dt); if (h.wo === 'wagen') return;
  const s = z.sp[h.s], g = z.gaeste[h.g]; if (!s || s.mini !== h.z) return rollt(k, STATIONEN[h.z].raum, STATIONEN[h.z].x, STATIONEN[h.z].z, U.ort.h); Object.assign(s, U.fuss, { g: 0 }); if (h.wo === 'buh') { if (t >= h.bis) k.miniZu(s); return; }
  if (h.wo === 'auf') { if (t < h.bis) return; const w = U.fuss.w; k.ereignis('ausgelacht', { wer: s.id, g: h.g, n: h.da.length }); k.hinfallen(s, 'plumps', -Math.sin(w) * 2.4, -Math.cos(w) * 2.4, H.purzelt); return; }      // rückwärts vom Tresen
  if (!g || !k.gaffer[g.id] || g.teller) return k.miniZu(s);      // Vor der Haube steht niemand mehr, oder er hat jetzt etwas Richtiges zu essen
  if (t >= U.naechster) einerMehr(k); if (g.liegt > 0) { U.greift = Math.max(U.greift, t + 1.5); if (h.hand) { h.hand = 0; k.neu('haube'); } return; }
  if (h.hand) { if (t >= h.hand + H.hand + H.gnade) aufgedeckt(k); } else if (t >= U.greift) { h.hand = R3(t); k.neu('haube'); if (k.r() < 0.5) rede(k, g, H.greiftSagt, 1.6); k.ereignis('haubeHand', { g: g.id, z: h.z, wer: s.id }); }
}
/** Jemand hat sie dabei, oder sie liegt herum: dann nicht ewig, und nie dort, wo man nicht hinkommt */
function suchen(k, dt) {
  const z = k.z, U = k.unter, s = Object.values(z.sp).find((o) => o.hand?.art === 'haube'); if (s) { U.liegt = 0; if (!s.da) { s.hand = null; k.neu('sp/' + s.id); rollt(k, s.raum, s.x, s.z, 0.4); } return; }
  if (k.fluege.some((f) => f.ding.art === 'haube')) return; const b = Object.values(z.boden).find((x) => x.ding.art === 'haube'); if (!b) return setze(k, { wo: 'wagen' });
  if (!U.liegt) { const p = heraus(b.raum, { x: b.x, z: b.z }); if (Math.hypot(p.x - b.x, p.z - b.z) > REICHWEITE - 0.2) U.liegt = 1e9; } U.liegt += dt; if (U.liegt < zahlen(z).boden) return; delete z.boden[b.id]; k.neu('boden/' + b.id); rollt(k, b.raum, b.x, b.z, 0);
}
/** Vor der Schicht: Sie steht auf dem Wagen, und niemand schaut. In der allerersten Schicht bringt sie der Lieferwagen, kurz bevor der erste Gast an der Durchreiche steht */
export function haubeAufraeumen(k) {
  const z = k.z; k.liefert = z.stufe === 1 && geliehen(z, 'haube') ? zahlen(z).liefert : 0; k.gesprungen = false; z.haube = hatHaube(z) && !k.liefert ? { wo: 'wagen' } : null; k.gaffer = {}; k.gesehen = new Set(); k.unter = { ort: null, dann: [], liegt: 0, bleibt: {}, gesagt: [] }; k.schreck = null;
  if (k.liefert) Object.values(z.sp).filter((s) => s.da).sort((a, b) => a.farbe - b.farbe).forEach((s, i) => { const [x, zz] = PLAN.START(i), st = STATIONEN.luxus; Object.assign(s, { x, z: zz, w: R3(Math.atan2(st.x + 0.35 - x, st.z - zz)) }); });      // alle stehen davor und schauen hin, wenn sie vom Himmel fällt
}
/** Die Schicht ist aus: Ab jetzt steht die Spielzeit still, von selbst käme sie nie mehr heim */
export function haubeSchluss(k) { const z = k.z; if (!z.haube) return; for (const id in k.gaffer) { hinsetzen(k, id); loslassen(k, id); } for (const b of Object.values(z.boden)) if (b.ding.art === 'haube') { delete z.boden[b.id]; k.neu('boden/' + b.id); } k.fluege = k.fluege.filter((f) => f.ding.art !== 'haube'); k.unter.dann = []; setze(k, { wo: 'wagen' }); }
/** Was die Zeitung dazu schreibt, wenn viele auf einmal umgefallen sind */
export const haubeZeile = (k) => k.wahl(zahlen(k.z).zeilen)(k.schreck);
