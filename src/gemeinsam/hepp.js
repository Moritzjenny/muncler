// «Hepp!» (Version 26): Wer eine ganze rohe Zutat trägt, wirft sie dem Kollegen am Schneidebrett zu. Ab dem Rand des Bretts rechnet dessen Browser weiter, in Zeitlupe (herein in src/spiel/luft.js).
// Zerschneidet er sie in der Luft, liegt sie halbiert auf seinem Brett, und beide lesen «Und hopp!». Verpasst er sie, hat er sie im Gesicht, und auf dem Brett springt alles hoch. So oder so ist sie dort, wo man sie braucht.
// Kommt sie von hinten, trifft sie zuerst seinen Kopf und prallt von dort aufs Brett. Zerschneiden kann er sie auch dann noch.
// Es ist nie Pflicht und bringt nichts ein. Alles andere (Halbes, Verbranntes, Teller) trifft ihn wie immer (treffen in kueche.js). Zahlen und Sprüche: LUFT.hepp in daten.js, an und aus mit regeln.luft.
//
// Die Kueche ruft: heppBogen (bWurf), zuwurf (fliegen), behalten (bStand), bVerpasst ({ t: 'verpasst', i }) und heppVorbei (miniZu).
// Nur in der Kueche: k.hepp = Map: Nummer des Stücks → { W, da }. W ist der ganze Wurf ({ von, wen, brett, seit, hopp, kopf }). da: Der Browser am Brett weiss von dem Stück. Bis dahin fehlt es in seinen Meldungen, und wegfallen darf es darum nicht.
import { STATIONEN } from './grundriss.js';
import { datenVon, regeln } from './orte/index.js';
import { istGanz, passt } from './aktionen.js';
import { haeufeln } from './flink.js';
import { streift, wurfziel } from './wurf.js';

const R3 = (x) => Math.round(x * 1000) / 1000, zahlen = (z) => datenVon(z.ort).LUFT.hepp;

/** Schneidet er gerade, und hat dieses Ding auf seinem Brett Platz? */
export function schneidet(z, o, ding) { const st = STATIONEN[o?.mini]; return st?.art === 'brett' && st.raum === o.raum && regeln(z.ort).luft && istGanz(ding) && passt(z.gef[o.mini].teile, ding.teile); }
/** Wem am Brett würfe er das, was er trägt, gerade zu? Der Koch oder null (für den Knopf) */
export function heppAn(z, s) { if (!istGanz(s.hand) || !regeln(z.ort).luft || !regeln(z.ort).zielhilfe) return null; const o = wurfziel(Object.values(z.sp), s, s.w, s.hand.art, (x) => schneidet(z, x, s.hand)); return o && schneidet(z, o, s.hand) ? o : null; }
/** So muss es losfliegen, damit es ihm in schönem Bogen übers Brett kommt: gemächlicher als ein gewöhnlicher Wurf, sonst sieht er es nicht kommen */
export function heppBogen(z, s, o, y) { const H = zahlen(z), st = STATIONEN[o.mini], dx = st.x - s.x, dz = st.z - s.z, t = Math.max(H.mindest, Math.hypot(dx, dz) / H.tempo); return { vx: dx / t, vy: (st.h + H.von - y) / t + 4.9 * t, vz: dz / t, hepp: o.id }; }

/** Kommt da gerade etwas übers Brett geflogen, an dem jemand schneidet? Dann gehört es ab jetzt ihm. true: Der Flug ist zu Ende */
export function zuwurf(k, f, dt) {
  if (f.luft || !f.von) return false;
  for (const o of k.koeche) {
    if (o.id === f.von || o.raum !== f.raum || o.liegt > 0 || o.traeger || o.fliegt || !schneidet(k.z, o, f.ding)) continue;
    const st = STATIONEN[o.mini], ziel = f.hepp === o.id, kopf = f.y > 0.45 && f.y < 1.85 && streift(f, o, dt, 0.42), brett = f.y > st.h && f.y < st.h + 1.3 && (ziel || (f.vy < 0 && f.y < st.h + 0.35)) && streift(f, st, dt, 0.43); if (!kopf && !brett) continue;      // was nicht ihm gilt, darf übers Brett hinwegfliegen, in die Pfanne nebenan
    const l = Math.hypot(f.vx, f.vz) || 1, r = [-f.vx / l, -f.vz / l], vorn = Math.round(Math.atan2(o.x - st.x, o.z - st.z) / (Math.PI / 2)) * (Math.PI / 2), hinten = kopf && r[0] * Math.sin(vorn) + r[1] * Math.cos(vorn) > 0.5, g = k.z.gef[o.mini], W = { von: f.von, wen: o.id, brett: o.mini, seit: k.uhr, hopp: false, kopf: hinten };
    for (const t of f.ding.teile) { haeufeln([t]); t.p = [R3(r[0] * 0.3), R3(t.p[1] + 0.3), R3(r[1] * 0.25)]; k.hepp.set(t.i, { W, da: false }); }
    g.teile.push(...f.ding.teile); o.oben = true; k.neu('gef/' + o.mini); k.zahlen.hepp = (k.zahlen.hepp || 0) + 1; k.ereignis('zuwurf', { z: o.mini, wer: o.id, von: f.von, f: f.id, r: r.map(R3), hinten, teile: f.ding.teile.map((t) => ({ ...t })) }); if (hinten) insGesicht(k, W, o, f.ding.teile[0].z, f, true); return true;
  }
  return false;
}
/** Es klatscht: ein Fleck, und sein Browser lässt auf dem Brett alles hochspringen (ruck) */
function insGesicht(k, W, o, zutat, p, hinten = false) {
  W.kopf = true; o.fleck = { art: zutat, bis: R3(k.z.t + datenVon(k.z.ort).STREICH.fleck) }; k.neu('sp/' + o.id); const von = k.z.sp[W.von]; k.streich('klatsch', von && von !== o ? von : null, o, { ding: 'stuecke', zutat, hepp: true, ...(hinten ? { hinten } : {}), x: R3(p.x), y: R3(p.y), z: R3(p.z) });
}
/** Der Browser am Brett meldet, was jetzt dort liegt. neu: die Liste, die gilt. Von einem Stück, das eben erst angeflogen kam, weiss er vielleicht noch nichts: Es bleibt. Hat er es in der Luft geteilt, freuen sich beide */
export function behalten(k, s, alt, gemeldet, neu, luft) {
  if (!k.hepp.size) return; const kennt = new Set(gemeldet.flatMap((n) => [n?.i, n?.von]));
  for (const t of alt) { const q = k.hepp.get(t.i); if (q && !q.da) { if (kennt.has(t.i)) q.da = true; else neu.push(t); } }
  if (luft) for (const n of gemeldet) { const q = n && n.i !== n.von && k.hepp.get(n.von); if (!q || q.W.hopp || k.uhr - q.W.seit > zahlen(k.z).gilt) continue; q.W.hopp = true; k.zahlen.hopp = (k.zahlen.hopp || 0) + 1; k.zaehle(s.id, 'hopp'); k.ereignis('hopp', { z: q.W.brett, wer: s.id, von: q.W.von }); }
}
/** Niemand hat es aufgehalten: Es ist ihm ins Gesicht geflogen, einmal je Wurf */
export function bVerpasst(k, s, m) { const q = k.hepp.get(m.i), t = q && k.z.gef[q.W.brett]?.teile.find((x) => x.i === m.i); if (t && q.W.wen === s.id && s.mini === q.W.brett && !q.W.kopf) insGesicht(k, q.W, s, t.z, { x: s.x, y: 1.35, z: s.z }); }
/** Er ist weg vom Brett: Was dort liegt, liegt dort wie alles andere */
export function heppVorbei(k, brett) { for (const [i, { W }] of k.hepp) if (W.brett === brett) k.hepp.delete(i); }
