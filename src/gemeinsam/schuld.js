// «Das war Ada!» (Version 21): Fragt der Gast, was das auf seinem Teller soll, kann man es zu zweit auch einfach jemand anderem in die Schuhe schieben.
// Dem Gast ist es dann egal, was es ist: Er nimmt es vom Teller und wirft es nach ihr, durch die Durchreiche oder durch die Schwingtür, wo immer Ada gerade steht. Er selbst ist versöhnt, und das Feilschen geht weiter.
// Er zielt dorthin, wo sie steht (wer geradeaus läuft, dem hält er vor), und dann fliegt es, wie es fliegt: Wer die Ohren offen hat und einen Haken schlägt, den trifft es nicht. Und wer in der Bahn steht, hat es selbst im Gesicht, auch wer gerade gepetzt hat.
// Damit es ein Hin und Her bleibt, glaubt es einem der Gast erst wieder, wenn man selbst verpetzt worden ist (k.petzen). Zahlen und Sprüche: SCHULD in daten.js, an und aus mit regeln.schuld
import { PLAN, RAUM, vorTuer, freihalten } from './grundriss.js';
import { regeln, datenVon } from './orte/index.js';
import { unfug } from './aktionen.js';
import { feilRechnen } from './feilschen.js';
import { neuesStueck } from './form.js';
import { reizen, nochZuFangen, schlachtDa, fliegtWeiter } from './schlacht.js';

const R3 = (x) => Math.round(x * 1000) / 1000, klemme = (x, a, b) => Math.max(a, Math.min(b, x));

export function schuldAufraeumen(k) { k.schuld = []; k.petzen = new Set(); k.schuldig = {}; }

/** Wem man es in die Schuhe schieben kann (seine Kennung): am liebsten dem, der den Teller wirklich gemacht hat, sonst wer bisher am wenigsten schuld war. null: niemand, oder man ist selbst zuerst dran */
export function suendenbock(k, s, g, t) {
  if (!regeln(k.z.ort).schuld || !unfug(k.z) || g.kritiker || g.fest || g.dienst || g.wirt || k.petzen.has(s.id)) return null;
  const l = k.koeche.filter((o) => o !== s && !o.traeger && !o.fliegt); return (l.find((o) => o.id === t.von) || l.sort((a, b) => (k.schuldig[a.id] || 0) - (k.schuldig[b.id] || 0))[0])?.id ?? null;
}

/** Die vierte Antwort. f: die Frage, die offen war (kueche.js: servieren). Liefert false, wenn der andere unterdessen gegangen ist */
export function beschuldigen(k, s, g, f) {
  const z = k.z, P = datenVon(z.ort).SCHULD, o = z.sp[f.bock]; if (!o?.da) return false;
  k.petzen.add(s.id); k.petzen.delete(o.id); k.schuldig[o.id] = (k.schuldig[o.id] || 0) + 1; k.zaehle(s.id, 'petzt'); k.zaehle(o.id, 'schuld'); const m = g.makel.find((x) => x.art === f.art); if (m) m.verziehen = true; g.warten = P.holt + 4; k.neu('gaeste/' + g.id);
  k.schuld.push({ g: g.id, o: o.id, von: s.id, zutat: m?.z, wirft: R3(z.t + P.holt), frech: f.glueck !== undefined, spur: [] }); k.sagt(g, k.wahl(P.sagt).replaceAll('{name}', o.name), 2.2); k.ereignis('schuld', { g: g.id, wer: s.id, wen: o.id, dauer: P.holt }); return true;
}

/** Einmal je Bild: Wer ausgeholt hat, wirft */
export function schuldSchritt(k) {
  if (!k.schuld.length) return; const z = k.z;
  for (const e of k.schuld) {
    const g = z.gaeste[e.g], o = z.sp[e.o]; if (!g || g.zustand !== 'schaut' || g.liegt > 0 || g.traeger || g.fliegt) { e.weg = true; continue; }
    if (o) { e.spur.push({ x: o.x, z: o.z, raum: o.raum, t: z.t }); while (e.spur[0].t < z.t - 0.25) e.spur.shift(); } if (z.t < e.wirft) continue; e.weg = true; werfen(k, g, o?.da ? o : null, e);
  }
  k.schuld = k.schuld.filter((e) => !e.weg);
}

/** Was er wirft: das Stück, um das es geht. Liegt fast nichts auf dem Teller, hat er selbst etwas dabei; war das Essen gar nicht das bestellte, fliegt der ganze Teller, und er will jetzt sein Essen */
function werfen(k, g, o, e) {
  const z = k.z, P = datenVon(z.ort).SCHULD, t = g.teller; let ding, eigene = false;
  if (e.frech) { ding = t; delete g.feil; delete g.makel; Object.assign(g, { teller: null, entsetzt: false, mist: false, zustand: 'wartet', warten: 0, geduld: Math.max(g.geduld, g.geduldMax * P.geduld) }); }
  else {
    const i = t.teile.length > 2 ? Math.max(0, t.teile.findIndex((x) => x.z === e.zutat)) : -1; eigene = i < 0; const st = eigene ? neuesStueck(k.id(), 'kartoffel', 0) : t.teile.splice(i, 1)[0]; st.p = [0, 0, 0]; ding = { art: 'stuecke', teile: [st] };
    if (g.feil) { g.feil.frage = false; feilRechnen(k, g); g.feil.seit = R3(z.t + P.ruhe); } g.warten = P.ruhe;
  }
  k.neu('gaeste/' + g.id); if (eigene) k.sagt(g, k.wahl(P.eigene), 2.4); if (o) { reizen(k, g, 'k:' + o.id); nachJemandem(k, g, o, ding, e.von, e.spur); }
}
/**
 * Ein Gast wirft ding nach einem Koch (o), durch die Durchreiche oder durch die Tür. spur: wo der Koch eben noch war, mehr: kommt an den Flug (gruss.js: retour).
 * In der Essensschlacht (schlacht.js) kann o auch ein Gast sein (mehr.opfer) und g die Tuba; dort gelten eigene Zahlen (P), und dazu kommt an die Meldung, die so heisst (als)
 */
export function nachJemandem(k, g, o, ding, wer, spur, mehr = {}, P = datenVon(k.z.ort).SCHULD, als = 'wurf', dazu = {}) {
  const z = k.z;
  // Er hält vor: dorthin, wo sie bis dahin ist, wenn sie so weiterläuft
  const s = spur.find((p) => p.raum === o.raum), vor = s && z.t - s.t > 0.05 ? [(o.x - s.x) / (z.t - s.t), (o.z - s.z) / (z.t - s.t)] : [0, 0], R = RAUM[o.raum]; let ziel = { x: o.x, z: o.z }, b = bahn(g, o.raum, ziel);
  if (Math.hypot(...vor) > 0.4) { ziel = freihalten(o.raum, { x: klemme(o.x + vor[0] * b.dauer(P) * P.vor, R.x0 + 0.25, R.x1 - 0.25), z: klemme(o.z + vor[1] * b.dauer(P) * P.vor, R.z0 + 0.25, R.z1 - 0.25) }, 0.2); b = bahn(g, o.raum, ziel); }
  const f = { id: mehr.id || k.id(), ding, raum: b.wege[0].raum, x: g.x, y: P.hoch, z: g.z, vx: 0, vy: 0, vz: 0, von: wer, t: 0, bahn: b.wege, dauer: R3(b.dauer(P)), gast: g.id, bock: o.id, ...mehr }; laengs(f, 0); k.fluege.push(f); k.ereignis(als, { f: { ...f }, gast: g.id, ...dazu });
}
/** Der Weg vom Gast bis zu ihr, in geraden Stücken: durch die Durchreiche, sonst durch die Schwingtür */
export function bahn(g, raum, ziel) {
  const D = PLAN.DURCH, wege = [], weg = (r, p, q) => wege.push({ raum: r, von: [R3(p.x), R3(p.z)], nach: [R3(q.x), R3(q.z)], l: Math.max(0.01, Math.hypot(q.x - p.x, q.z - p.z)) }); let hier, dort;
  if (raum !== g.raum) {
    if (D) { const a = D.a, b = D.b, von = g[a] + D.d, u = klemme((D.k - von) / (ziel[a] - von || 1e-6), 0, 1), bei = klemme(g[b] + (ziel[b] - g[b]) * u, D.offen[0] + 0.2, D.offen[1] - 0.2); hier = { [a]: D.s, [b]: bei }; dort = { [a]: D.k, [b]: bei }; if (g.raum === 'k') [hier, dort] = [dort, hier]; }
    else { hier = vorTuer(g.raum, 0.02); dort = vorTuer(raum, 0.02); }
    weg(g.raum, g, hier); weg(raum, dort, ziel);
  } else weg(raum, g, ziel);
  return { wege, dauer: (P) => Math.max(P.mindestens, wege.reduce((a, w) => a + w.l, 0) / P.tempo) };
}
/** Wo es nach dem Anteil u der Flugzeit ist */
function laengs(f, u) {
  const ganz = f.bahn.reduce((a, w) => a + w.l, 0); let s = u * ganz, i = 0; while (i < f.bahn.length - 1 && s > f.bahn[i].l) s -= f.bahn[i++].l; const w = f.bahn[i], v = Math.min(1, s / w.l), tempo = ganz / f.dauer;
  f.x = w.von[0] + (w.nach[0] - w.von[0]) * v; f.z = w.von[1] + (w.nach[1] - w.von[1]) * v; f.vx = ((w.nach[0] - w.von[0]) / w.l) * tempo; f.vz = ((w.nach[1] - w.von[1]) / w.l) * tempo; const h = Math.min(0.3, ganz * 0.06), ab = f.hoch ?? 1.25; f.y = ab + (1.05 - ab) * u + 4 * h * u * (1 - u); return w.raum;      // hoch: Er hat sich geduckt, und es fliegt von dort weiter, wo es gerade war
}
/** Es fliegt seine Bahn, bis es jemanden trifft oder ankommt (kueche.js: fliegen) */
export function schuldFlug(k, f, dt) {
  const z = k.z, P = datenVon(z.ort).SCHULD, alt = f.raum; f.t += dt; const u = Math.min(1, f.t / f.dauer); f.raum = laengs(f, u); if (f.raum !== alt && !PLAN.DURCH) k.ereignis('tuer', { raum: f.raum, wucht: 2 });
  const o = k.koeche.find((p) => p.raum === f.raum && !(p.liegt > 0) && !p.traeger && !p.fliegt && Math.hypot(p.x - f.x, p.z - f.z) < (p.id === f.faengt ? 1.1 : p.id === f.bock ? P.trifft : P.streift)), g = z.gaeste[f.gast]; if ((!o && u < 1) || (o && nochZuFangen(k, f, o, dt))) return; if (f.schlacht) return schlachtDa(k, f, o); f.weg = true;      // nochZuFangen: Wer im richtigen Augenblick zugreift, hat es (schlacht.js)
  if (o) { const spielt = !!o.mini; k.treffen(f, o); if (!spielt && f.ding.art === 'stuecke') k.hinfallen(o, 'umgehauen', f.vx * 0.3, f.vz * 0.3); }      // wer gerade schneidet, bleibt stehen: Er hat es auf der Jacke, und das Brett wackelt
  else { k.zaehle(f.bock, 'geduckt'); fliegtWeiter(f); }      // Was danebengeht, fliegt weiter, bis es irgendwo landet
  const wie = !o ? 'daneben' : o.id === f.bock ? 'treffer' : o.id === f.von ? 'imWeg' : 'falsch', satz = f.retour ? datenVon(z.ort).GRUSS[o ? 'treffer' : 'daneben'] : P[wie]; k.ereignis('schuldtreffer', { g: f.gast, wer: f.von, bock: f.bock, wen: o?.id, wie, retour: f.retour }); if (g && !g.liegt) k.sagt(g, k.wahl(satz).replaceAll('{name}', z.sp[f.bock]?.name || 'Du'), 2.4);
}
