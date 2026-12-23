// Handgriffe für die Prüfungen: einen Koch vor eine Station stellen, einen Knopf drücken, einen Abend ohne neue Gäste, einen Gast mit einer bestimmten Bestellung.
import assert from 'node:assert/strict';
import { Kueche } from '../../src/gemeinsam/kueche.js';
import { amOrt, STATIONEN, freihalten } from '../../src/gemeinsam/grundriss.js';
import { aktionen } from '../../src/gemeinsam/aktionen.js';
import { neuesStueck, zerteilen, koerper, tiefe } from '../../src/gemeinsam/form.js';
import { hieb } from '../../src/gemeinsam/flink.js';

export const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const STUFE = { ausfahrt: 1, chilbi: 3, mensa: 5, ochsen: 7, huette: 10, hochzeit: 12, zug: 13, cuisine: 15 };      // die Stufe der Laufbahn, auf der jeder Ort beginnt
let nr = 7e6;
export const neueNr = () => nr++;
export const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
export const hin = (k, id, wer = 'p0') => { amOrt(k.z.ort); const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
export const knoepfe = (k, id, wer = 'p0') => { hin(k, id, wer); return aktionen(k.z, k.z.sp[wer], id); }, bietet = (k, id, wer) => knoepfe(k, id, wer).map((x) => x.a), text = (k, id, a) => knoepfe(k, id).find((x) => x.a === a)?.text;
export const druecke = (k, id, a, wer = 'p0') => { const l = bietet(k, id, wer); assert.ok(l.includes(a), `${id}: «${a}» wird nicht angeboten (${l})`); k.befehl(wer, { t: 'tun', z: id, a }); };
/** Drücken und abwarten, bis der Handgriff vorbei ist */
export const tu = (k, id, a, wer = 'p0') => { druecke(k, id, a, wer); laufe(k, 0.5); };
export const stueck = (zutat, o = {}) => { const t = { ...neuesStueck(nr++, zutat, 0), k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7], ...o }; if (!o.p) t.p = [0, tiefe(t) + 0.001, 0]; return t; };
/** n ganze Stücke, mit einem Hieb geteilt */
export const zerhackt = (zutat, n, o = {}) => hieb(Array.from({ length: n }, () => ({ ...neuesStueck(nr++, zutat, 0), ...o })), () => nr++).teile;
/** Ein Stück von Hand in n Teile geschnitten: immer das grösste noch einmal mitten durch */
export function fein(zutat, n, o = {}) {
  let l = [{ ...neuesStueck(nr++, zutat, 0), ...o, p: [0, 0.02, 0] }]; const r = zufall(77);
  for (let v = 0; l.length < n && v < 400; v++) { l.sort((a, b) => koerper(b).anteil - koerper(a).anteil); const x = l[0], w = r() * 3.14, m = koerper(x).mitte, e = [Math.cos(w), 0, Math.sin(w)], t = zerteilen(x, e, e[0] * (x.p[0] + m[0]) + e[2] * (x.p[2] + m[2])); if (t) { t[1].i = nr++; l = [...t, ...l.slice(1)]; } }
  return l;
}
export const gar = { k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] }, teller = (teile = []) => ({ art: 'teller', teile, sauce: [], salz: 0, gruen: [] });
/** Ein Abend an diesem Ort ohne neue Gäste. aus: alle Nachrichten. fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
export function abend(stufe, n = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push(m) }); for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i);
  k.einstellen({ stufe }); k.los(); amOrt(k.z.ort); return { k, z: k.z, s: k.z.sp.p0, aus, fest, e: (name) => aus.filter((m) => m.e === name) };
}
export const still = (k) => { k.z.hummer.kiste = 0; k.plan.gast = 1e9; k.plan.car = 1e9; if (k.z.car) k.z.car = null; if (k.stammPlan) Object.assign(k.stammPlan, { vreni: null, essen: [], runden: [] }); };
/** … und ein Gast, der auf dieses Gericht wartet */
export function mitGast(stufe, gericht, wunsch = null, n = 1) {
  const m = abend(stufe, n), { k, z } = m, da = () => Object.values(z.gaeste).find((g) => !g.fest && (g.zustand === 'wartet' || (g.zustand === 'bestellen' && g.tisch))); laufe(k, 200, da); const gast = da(); assert.ok(gast, 'ein Gast ist da'); still(k);
  for (const g of Object.values(z.gaeste)) if (g !== gast && !g.fest) { if (g.platz) z.gef[g.platz].gast = null; if (g.tisch) z.tische[g.tisch].gast = null; delete z.gaeste[g.id]; } if (gast.zustand === 'bestellen') druecke(k, gast.tisch, 'bestellung'); assert.equal(gast.zustand, 'wartet');
  Object.assign(gast, { gericht, wunsch, geduld: 900, geduldMax: 900 }); delete gast.teile; m.aus.length = 0; return { ...m, gast };
}
