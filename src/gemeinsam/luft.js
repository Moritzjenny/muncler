// Was die Küche davon hat, wenn am Brett jemand alles in die Luft wirft und dort weiterschneidet (Version 25). Gerechnet wird das im Browser (src/spiel/luft.js). Hier steht, was für alle gilt. Zahlen: LUFT in daten.js, an und aus mit regeln.luft.
//
// Ein Stück, das über den Rand segelt, fliegt in die Richtung weiter, in die es flog, nur mit etwas Zielhilfe dorthin, wo es etwas zu lachen gibt: ins eigene Gesicht, einem Kollegen an den Kopf, in ein offenes Gefäss, sonst frei durch die Küche.
// Ohne diese Hilfe träfe etwa eines von zwanzig. Es fliegt in hohem Bogen: So sieht man es kommen, und wer einen Schritt zur Seite macht, dem geht es am Ohr vorbei. Gäste trifft es nie, und sie sehen es nicht (panne).
// Am Boden kommt es zu dem, was daneben schon liegt (zumHaufen): Sonst wäre jeder Spass drei Mal Bücken.
//
// Die Kueche ruft: bHoch ({ t: 'hoch' }), davongeflogen (bWeg), zumHaufen (was aufschlägt) und nochOben (miniZu).
import { STATIONEN } from './grundriss.js';
import { datenVon, regeln } from './orte/index.js';
import { MAX_TEILE } from './aktionen.js';
import { drehe, koerper, tiefe } from './form.js';
import { haeufeln } from './flink.js';

const R3 = (x) => Math.round(x * 1000) / 1000, klemm = (x, a, b) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : 0)), dreht = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Er wirft alles hoch. k: wie fest (0 bis 1), absicht: Er wollte das. Die andern hören es, und nebenan hüpft es mit */
export function bHoch(k, s, m) {
  if (STATIONEN[s.mini]?.art !== 'brett' || !regeln(k.z.ort).luft || k.uhr - (s.warf ?? -9) < 0.4) return; s.warf = k.uhr; s.oben = true; k.zahlen.hoch = (k.zahlen.hoch || 0) + 1; if (m.absicht) k.zahlen.hochGewollt = (k.zahlen.hochGewollt || 0) + 1;
  k.ereignis('hoch', { z: s.mini, wer: s.id, k: R3(klemm(m.k, 0, 1)) });
}

/** Ein Stück t ist über den Rand des Bretts (st) gesegelt. p: wo, vom Brett aus gemessen, v: wie schnell. false: So viel auf einmal fliegt nicht, es fällt einfach hinunter */
export function davongeflogen(k, s, st, t, p, v) {
  const L = datenVon(k.z.ort).LUFT, H = L.hilfe; if (k.uhr - (s.segeltAb ?? -9) > 1) { s.segeltAb = k.uhr; s.segelt = 0; } if (++s.segelt > 4) return false;
  const x = st.x + klemm(p[0], -0.7, 0.7), y = st.h + klemm(p[1], 0.1, 1.2), z = st.z + klemm(p[2], -0.6, 0.6), vx = klemm(v[0], -5, 5), vz = klemm(v[2], -5, 5), w = Math.atan2(vx, vz);
  const bogen = (a, b, h, dauer) => ({ vx: (a - x) / dauer, vy: (h - y) / dauer + 4.9 * dauer, vz: (b - z) / dauer }), weg = (a, b) => dreht(Math.atan2(a - x, b - z), w), naechster = (l, winkel) => l.filter((q) => weg(q.x, q.z) < winkel && Math.hypot(q.x - x, q.z - z) < H.weit).sort((a, b) => weg(a.x, a.z) - weg(b.x, b.z))[0];
  const zuIhm = Math.atan2(s.x - st.x, s.z - st.z), vorn = Math.round(zuIhm / (Math.PI / 2)) * (Math.PI / 2);      // Er schaut immer gerade von einer Seite aufs Brett (viertel in minispiele.js), auch wenn er etwas daneben steht
  let flug = null, wen = null; const kollege = naechster(k.koeche.filter((o) => o.id !== s.id && o.raum === st.raum && !o.liegt && !o.traeger && !o.fliegt), H.kollege[0]);
  if (kollege && k.r() < H.kollege[1]) { wen = kollege.id; flug = bogen(kollege.x, kollege.z, 1.3, 0.72 + 0.09 * Math.hypot(kollege.x - x, kollege.z - z)); }
  else if (Math.min(dreht(vorn, w), dreht(zuIhm, w)) < H.ich) { wen = s.id; flug = bogen(s.x, s.z, 1.3, 0.64); }      // ins eigene Gesicht. Wer selbst geworfen hat, den trifft es frühestens nach einer halben Sekunde (fliegen in kueche.js)
  else {
    const g = naechster(Object.keys(STATIONEN).filter((id) => { const q = STATIONEN[id], g = k.z.gef[id]; return id !== s.mini && q.raum === st.raum && (q.art === 'muell' || (['pfanne', 'topf', 'brett'].includes(q.art) && !g.wer && !g.feuer && g.teile.length < MAX_TEILE && (k.leute > 1 || g.teile.every((o) => o.z === t.z)))); }).map((id) => STATIONEN[id]), H.gefaess[0]);      // wer allein ist, findet nichts Fremdes in seiner Pfanne
    if (g && k.r() < H.gefaess[1]) flug = bogen(g.x, g.z, 0.95, 0.8);
  }
  if (!flug) { const l = Math.hypot(vx, vz) || 1, q = klemm(l * H.frei[0], H.frei[1], H.frei[2]) / l; flug = { vx: vx * q, vy: 2.4 + k.r() * 1.4, vz: vz * q }; }
  haeufeln([t]); const f = { id: k.id(), ding: { art: 'stuecke', teile: [t] }, raum: st.raum, x: R3(x), y: R3(y), z: R3(z), ...flug, von: s.id, t: 0, luft: true, panne: true, ...(wen ? { wen } : {}) }; k.zahlen.davon = (k.zahlen.davon || 0) + 1; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: s.id, springt: true }); return true;      // haeufeln: Es liegt jetzt nicht mehr irgendwo über dem Brett, sondern für sich allein, sonst hinge es dem Fänger über dem Kopf
}

/** Was davongeflogen ist, kommt am Boden zu einem Haufen in der Nähe, wenn dort einer liegt: So hebt man alles zusammen auf */
export function zumHaufen(k, raum, p, ding) {
  if (ding.art !== 'stuecke') return false; const L = datenVon(k.z.ort).LUFT, h = Object.values(k.z.boden).find((b) => b.raum === raum && b.ding.art === 'stuecke' && b.ding.teile.length && b.ding.teile.length + ding.teile.length <= MAX_TEILE && Math.hypot(b.x - p.x, b.z - p.z) < L.haufen); if (!h) return false;
  const l = h.ding.teile, mitte = (t) => drehe(t.q, koerper(t).mitte), m = mitte(l[0]), cx = l[0].p[0] + m[0], cz = l[0].p[2] + m[2], unten = l[0].p[1] - tiefe(l[0]);
  for (const t of ding.teile) { const n = l.length, w = n * 2.4, r = 0.07 + 0.014 * n, q = mitte(t); t.p = [R3(cx + Math.cos(w) * r - q[0]), R3(unten + tiefe(t)), R3(cz + Math.sin(w) * r - q[2])]; t.d = 1; delete t.salz; l.push(t); } k.neu('boden/' + h.id); return true;
}

/**
 * Er hört mitten im Wurf auf oder wird weggerissen (gepackt, umgehauen, Verbindung weg), und seine Stücke sind noch oben (s.oben: bHoch, bStand). Hängen bleiben darf nichts, auch wenn nie wieder jemand etwas meldet: Darum liegt es für alle sofort tief,
 * und gleich darauf lässt ein Browser es richtig fallen (setzen). Lieber der eines Kollegen: Vom eigenen sind noch Meldungen unterwegs, die von eben erzählen (die gelten nicht mehr, bStand)
 */
export function nochOben(k, s, id) {
  const pfanne = STATIONEN[id]?.art === 'pfanne'; if (!pfanne && (STATIONEN[id]?.art !== 'brett' || !s.oben)) return; s.oben = false; const g = k.z.gef[id], hoch = g.teile.filter((t) => t.p[1] - tiefe(t) > (pfanne ? 0.25 : 0.03)); if (!hoch.length) return; for (const t of hoch) t.p[1] = R3(tiefe(t));
  const o = k.koeche.find((x) => x.id !== s.id) || (s.da ? s : null); if (o) g.setzen = o.id;
}
