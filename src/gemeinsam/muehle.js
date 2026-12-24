// Die Pfeffermühle: 1,60 Meter Nussbaum. Der Kellner fragt «Pfeffer?», der Gast soll halt sagen, und er sagt es nie. Jede Umdrehung macht den Teller teurer, und solange gemahlen wird,
// schaut er zu, und seine Hand ruht. Die Zündschnur ist seine Nase: Sie zuckt (ungefähr), dann kommt «Ha … haaa …», und entweder geht es wieder, oder es knallt.
// HATSCHI: Was auf dem Teller lag, hat der Koch davor im Gesicht, der Hummer fliegt, die Schlange fällt um wie Kegel, alle rufen «Gesundheit!», und wer in der Nähe steht, niest gleich auch.
// Es kostet nie einen Stern und nie Geld aus der Kasse. Manchmal kommt es erst, wenn er schon bezahlt hat. Getragen wird sie quer über der Schulter: Wer sich damit schnell umdreht, räumt ab.
//
// Die Kueche ruft: muehleTun (Knöpfe), muehleBefehl ({ t: 'schwenk' }), muehleSchritt (jedes Bild), pfeffern (Taste Q), muehleAufraeumen; aktionen.js: muehleAktionen;
// feilschen.js: muehleNiest (das «Haaa …» ist vorbei) und muehleVerkauft (er greift zu).
// Zustand: z.geraete.muehle (true oder nichts: Sie steht neben dem goldenen Wagen, eine Station: Dort lehnt sie, false: Jemand hat sie, oder sie liegt oder fliegt), teller.pfeffer = Umdrehungen,
// g.feil: halt (bis dann schaut er zu), arm (so weit war seine Hand), nase (was man ihr ansieht, 0 bis 3), niest (dann entscheidet es sich). Wie viel eine Nase verträgt, steht nur in k.nasen, nie in z
import { STATIONEN, PLAN } from './grundriss.js';
import { regeln, datenVon } from './orte/index.js';
import { hatGeraet, unfug } from './aktionen.js';
import { feilGast, feilRechnen, schreck, griff, gesicht, wucht, wecken, istKind } from './feilschen.js';
import { hungrig, krebsFliegt, abgeleckt } from './luxus.js';
import { kochAnzuenden } from './brenner.js';

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text }), zwischen = ([a, b], u) => a + (b - a) * u;
const zahlen = (z) => datenVon(z.ort).LUXUS.muehle, steht = (o) => !(o.liegt > 0) && !o.traeger && !o.fliegt;

// ---------- Was es ausmacht ----------
/** Ist sie heute dabei? Ihr Platz ist neben dem goldenen Wagen: Wo keiner steht, gibt es auch sie nicht */
export const muehleDa = (z) => hatGeraet(z, 'muehle') && !!STATIONEN.luxus && regeln(z.ort).feilschen;
/** Wo sie steht: true (daheim), eine Station (dort lehnt sie) oder false (unterwegs) */
export const muehleWo = (z) => z.geraete.muehle ?? true;
/** So viel teurer macht der Pfeffer diesen Teller */
export const pfefferMal = (t, L) => (t?.pfeffer ? Math.min(L.muehle.hoechstens, L.muehle.mal ** t.pfeffer) : 1);
/** Trägt er sie? In der Lagerhalle ist sie ein Gerät wie jedes andere */
export const traegtMuehle = (h) => h?.art === 'muehle' || (h?.art === 'geraet' && h.was === 'muehle');

// ---------- Knöpfe ----------
/** l: was dort sonst ginge. Mahlen kommt zuerst, nehmen und anlehnen zuletzt */
export function muehleAktionen(z, sp, id, l) {
  if (!muehleDa(z) || sp.mini) return l; const h = sp.hand, st = STATIONEN[id], wo = muehleWo(z), heim = st?.art === 'luxus';
  if (h?.art !== 'muehle') return !h && (wo === id || (heim && wo === true)) ? [...l, A('muehle', 'Pfeffermühle nehmen')] : l;
  if (heim) return [A('muehleweg', 'Pfeffermühle zurückstellen')]; const g = feilGast(z, id), f = g?.feil, n = g?.teller?.pfeffer || 0;
  if (f) return f.liegt ? [A('pfefferwecken', 'Mit Pfeffer wecken'), ...l] : f.frage || f.faellt || f.auf || f.kind ? l : [A('mahlen', f.niest ? 'Haaa …' : n ? 'Sagen Sie halt …' : 'Pfeffer? (gedrückt halten)'), ...l];
  if (st?.art !== 'pass' && st?.art !== 'tisch') return l; const p = z.gef[id], gast = p && z.gaeste[p.gast];      // Der Teller steht fertig da, und beide Hände sind voll: Den schiebt man mit dem Fuss der Mühle hinüber
  return [...(gast?.zustand === 'wartet' && p.teller?.fertig && !p.wer && regeln(z.ort).ausgabe !== 'schoepftisch' ? [A('reichen', `Teller für ${gast.name} hinüberschieben`)] : []), ...l, ...(wo ? [] : [A('anlehnen', 'Pfeffermühle hier anlehnen')])];
}
/** Liefert true, wenn es einer dieser Knöpfe war */
export function muehleTun(k, s, id, was) {
  const z = k.z, st = STATIONEN[id], stellt = (wo, hand, e) => { z.geraete.muehle = wo; s.hand = hand; k.neu('geraete'); k.neu('sp/' + s.id); k.ereignis(e, { z: id, wer: s.id, was: 'muehle' }); };
  if (was === 'muehle') { if (!s.hand && muehleWo(z)) stellt(false, { art: 'muehle' }, 'nimmt'); return true; }
  if (s.hand?.art !== 'muehle') return false;
  if (was === 'muehleweg') { stellt(true, null, 'legt'); return true; }
  if (was === 'anlehnen') { stellt(id, null, 'legt'); const g = z.gaeste[(st.art === 'tisch' ? z.tische : z.gef)[id]?.gast]; if (g && k.r() < 0.6) k.sagt(g, k.wahl(zahlen(z).lehntSagt), 2.8); return true; }
  if (was === 'mahlen') { mahlen(k, s, feilGast(z, id)); return true; }
  if (was === 'pfefferwecken') { const g = feilGast(z, id); if (g?.feil.liegt) { k.zaehle(s.id, 'geweckt'); wecken(k, g, 'pfeffer', s.id); spaetHolen(k, g, s.id); } return true; }
  if (was === 'reichen') { const p = z.gef[id], gast = z.gaeste[p.gast], m = s.hand; s.hand = p.teller; p.teller = null; k.neu('gef/' + id); k.servieren(gast, s); s.hand = m; k.neu('sp/' + s.id); return true; }
  return false;
}

/** Der goldene Pfeil für den, der sie trägt: zu dem, der gerade zugreift, sonst zurück damit. Wo man die Teller an den Tisch trägt, braucht man dafür beide Hände: Da lehnt sie besser schon beim Nächsten. Von selbst schickt er niemanden nach ihr, und darum rühren auch die Blechköche sie nicht an */
export function muehleAufgaben(z, dazu) {
  const g = Object.values(z.gaeste).filter(({ feil: f }) => f && !f.kind && !f.frage && !f.faellt && !f.liegt && !f.auf).sort((a, b) => (a.feil.nase || 0) - (b.feil.nase || 0))[0], p = PLAN.PASS.find((id) => z.gef[id]?.teller?.fertig && z.gaeste[z.gef[id].gast]?.zustand === 'wartet');
  if (g) dazu(g.schiene && !g.sitzt ? g.platz : g.tisch, 'mahlen', g.feil.niest ? 'Luft anhalten!' : g.feil.nase > 1 ? 'Da zuckt doch etwas. Noch eine?' : `${g.name} hätte gern Pfeffer`, 'pfeffer'); if (p) dazu(p, 'reichen', 'Teller hinüberschieben', 'servieren');
  const n = regeln(z.ort).ausgabe === 'tisch' && Object.values(z.gaeste).filter((x) => x.zustand === 'wartet' && x.tisch && !x.feil && !istKind(z, x)).sort((x, y) => x.geduld - y.geduld)[0]; if (n) dazu(n.tisch, 'anlehnen', `Pfeffermühle bei ${n.name} anlehnen`, 'weg'); dazu('luxus', 'muehleweg', p ? 'Pfeffermühle zurückstellen' : 'Noch greift keiner zu: Pfeffermühle zurückstellen', 'weg');
}

// ---------- Mahlen ----------
/** Er schaut bis t zu, und danach greift er dort weiter, wo er stehen geblieben ist. Flambiert ein Kollege gleichzeitig (brenner.js), gilt für dessen Flamme dasselbe */
function ruht(f, t, arm) { Object.assign(f, { arm: R3(arm), halt: R3(t) }); f.am = f.halt; f.seit = R3(f.halt - arm * f.dauer); if (f.gebannt !== undefined) f.gebannt = f.halt; }
/** Seine Nase, von der ersten Umdrehung an. genug: bei dieser Umdrehung niest er, trug: um so viele zuckt sie zu spät oder (unter null) zu früh, alarm: bei dieser geht es noch einmal gut, ruhe: bis dahin sieht man ihr nichts an */
function naseVon(k, g) {
  if (k.nasen[g.id]) return k.nasen[g.id]; const z = k.z, L = zahlen(z), art = gesicht(g.figur, datenVon(z.ort).FEILSCHEN), [a, b] = istKind(z, g) ? L.kinder : L.nase, genug = a + Math.floor(k.r() * (b - a + 1)), stein = art === 'stein', alarm = !stein && genug > 5 && k.r() < L.alarm ? 3 + Math.floor(k.r() * (genug - 5)) : 0;
  return (k.nasen[g.id] = { n: 0, genug, alarm, ruhe: 0, stein, trug: Math.round((k.r() * 2 - 1) * L.trug) - (art === 'mimose' ? L.frueh : 0) });
}
/** Eine Umdrehung: Der Teller wird teurer, der Gast schaut zu, und er erschrickt nicht. Die Nase zählt mit */
function mahlen(k, s, g) {
  const z = k.z, L = zahlen(z), D = datenVon(z.ort), f = g?.feil, t = z.t; if (!f || f.niest || k.uhr - (s.gemahlen ?? -9) < L.takt) return; s.gemahlen = k.uhr;
  const N = naseVon(k, g), T = g.teller, n = (T.pfeffer = (T.pfeffer || 0) + 1), arm = griff(f, t); N.n++; N.wer = s.id; k.zaehle(s.id, 'pfeffer');
  f.schreck = R3(schreck(f, t, D.FEILSCHEN)); ruht(f, t + L.schaut, arm); feilRechnen(k, g);
  const rest = N.genug - N.n + N.trug, echt = N.n >= N.genug; f.nase = N.stein || N.n < N.ruhe ? 0 : rest <= 1 ? 3 : rest <= 3 ? 2 : rest <= 5 ? 1 : 0;
  k.ereignis('gemahlen', { g: g.id, wer: s.id, n, preis: f.preis, nase: f.nase }); if (echt || N.n === N.alarm) return haaa(k, g, N, echt);
  if (n === 1 || N.n % 3 === 1) { const art = gesicht(g.figur, D.FEILSCHEN); k.sagt(g, k.wahl(istKind(z, g) ? L.kindSagt : art ? L[art + 'Sagt'] : n === 1 ? L.erstSagt : n < 8 ? L.sagt : L.vielSagt), 2.2); }
}
/** Es kitzelt, und alle halten den Atem an. Ob es ernst ist, weiss man erst, wenn es vorbei ist. Dem Steinernen sieht man auch das nicht an: Er macht nur kurz die Augen zu */
function haaa(k, g, N, echt) { const z = k.z, L = zahlen(z), f = g.feil, u = wucht(f.preis, datenVon(z.ort).FEILSCHEN), dauer = N.stein ? L.stein : zwischen(L.holt, u) * (0.85 + k.r() * 0.3); N.echt = echt; f.nase = N.stein ? 0 : 3; f.niest = R3(z.t + dauer); k.neu('gaeste/' + g.id); k.ereignis('haaa', { g: g.id, dauer: R3(dauer), u: R3(u), stein: N.stein }); }
/** Das «Haaa …» ist vorbei */
export function muehleNiest(k, g) {
  const z = k.z, L = zahlen(z), f = g.feil, N = k.nasen[g.id]; f.niest = 0; if (N?.echt) return hatschi(k, g, N);
  if (N) { N.alarm = 0; N.ruhe = N.n + 3; } f.nase = 0; ruht(f, z.t + L.schaut, f.arm); k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(L.gehtSagt), 2.4); k.ereignis('gehtwieder', { g: g.id });
}

// ---------- HATSCHI ----------
/** Wo sein Gesicht ist und wohin er niest, in den Massen des Raums, in dem der Koch vor ihm steht: an der Durchreiche die Küche (dafür beugt er sich vor, auch über die Schienen der Mensa), am Tisch der Saal */
function gesichtVon(g) {
  const L = PLAN.DURCH, p = STATIONEN[g.platz]; if (g.schiene && !g.sitzt && L) { const x = L.a === 'x'; return { raum: 'k', x: x ? p.x + L.vor * 0.8 : g.x, z: x ? g.z : p.z + L.vor * 0.8, dx: x ? -L.vor : 0, dz: x ? 0 : -L.vor }; }
  const q = STATIONEN[g.tisch], l = Math.hypot(q.x - g.x, q.z - g.z) || 1; return { raum: 's', x: g.x, z: g.z, dx: (q.x - g.x) / l, dz: (q.z - g.z) / l };
}
/** Die Station, an der sein Teller steht */
const st_ = (g) => (g.schiene && !g.sitzt ? g.platz : g.tisch);
function hatschi(k, g, N) {
  const z = k.z, L = zahlen(z), D = datenVon(z.ort), f = g.feil, t = g.teller, u = wucht(f.preis, D.FEILSCHEN), G = gesichtVon(g), zutat = t.teile[0]?.z || 'sauce', teile = t.teile.map((x) => x.z), st = STATIONEN[st_(g)]; if (g.bart > z.t) g.blind = g.bart = 0;      // den Schaum aus dem Feuerlöscher pustet es ihm vom Gesicht
  // Er niest dorthin, wo der steht, der gemahlen hat: Den trifft es auch für wenig Geld, wenn er nicht davongelaufen ist. Wer davorsteht, hat das Essen im Gesicht, rutscht zurück und sitzt erst einmal da, und die Mühle fliegt hinterher
  const sieht = k.koeche.filter((s) => s.raum === G.raum && steht(s)).map((s) => { const x = s.x - G.x, y = s.z - G.z, d = Math.hypot(x, y) || 0.01; return { s, d, x: x / d, z: y / d }; }).filter((o) => o.d < (o.s.id === N.wer ? L.trifft[1] : zwischen(L.trifft, u))), m = sieht.find((o) => o.s.id === N.wer && (G.raum === 's' || o.x * G.dx + o.z * G.dz > 0.5)); if (m) { G.dx = m.x; G.dz = m.z; }
  const davor = sieht.filter((o) => o.x * G.dx + o.z * G.dz > 0.8).map((o) => ({ ...o, ab: 0.08 + o.d * 0.11 }));      // ab: So lange fliegt es bis zu ihm
  const { kegel, stuhl } = druckwelle(k, g, u), chor = rufen(k, g, [...kegel, ...stuhl], davor.map((o) => o.s.id)); k.zahlen.hatschi = (k.zahlen.hatschi || 0) + 1; k.zaehle(N.wer, 'hatschi'); if (!(k.hatschi?.kegel >= kegel.length)) k.hatschi = { gast: g.name, n: t.pfeffer, kegel: kegel.length, preis: f.preis };
  k.ereignis('hatschi', { g: g.id, wer: N.wer, n: t.pfeffer, preis: f.preis, name: g.name, u: R3(u), stein: N.stein, wen: davor.map((o) => [o.s.id, R3(o.ab)]), raum: G.raum, dx: R3(G.dx), dz: R3(G.dz), teile, kegel: kegel.length, chor }); k.notiz('hatschi', { preis: f.preis, umdrehungen: t.pfeffer, kegel: kegel.length, getroffen: davor.length });
  for (const { s, x, z: y, ab } of davor) spaeter(k, ab, () => { if (!s.da || !steht(s)) return; const v = zwischen(L.wirft, u); s.fleck = { art: zutat, bis: R3(z.t + D.STREICH.fleck) }; if (s.hand && !['koch', 'gast'].includes(s.hand.art)) fliegen(k, s, x, y, 2.4); k.hinfallen(s, 'geniest', x * v, y * v, L.sitzt); k.neu('sp/' + s.id); });
  const F = k.flamme; if (F && F.id === st_(g)) spaeter(k, 0.3, () => kochAnzuenden(k, z.sp[F.wer], z.sp[N.wer], 'springt'));      // Er niest in die Flamme: Wer den Brenner hält, brennt
  if (t.krebs) krebsFliegt(k, g, st); abgeleckt(t); delete k.nasen[g.id]; hungrig(k, g, null); pointe(k, g, chor.length ? (istKind(z, g) ? L.kindHalt : L.haltSagt) : L.selbstSagt);
  if (z.phase === 'abend') spaeter(k, 0.5, () => anstecken(k, G.raum, st.x, st.z, new Set(), 1));      // erst, wenn das Essen angekommen ist: Wer am Boden sitzt, steht zuerst wieder auf
}
/** Er sagt es doch noch, aber erst, wenn alle Gesundheit gewünscht haben */
const pointe = (k, g, saetze) => spaeter(k, zahlen(k.z).pointe, () => { if (k.z.gaeste[g.id] === g && steht(g) && !g.feil) k.sagt(g, k.wahl(saetze), 3.2); });
/** Was einer in den Händen hat, fliegt in diese Richtung davon (eine Panne: Im Saal nimmt sie niemand übel) */
function fliegen(k, s, dx, dz, v) { const f = { id: k.id(), ding: s.hand, raum: s.raum, x: R3(s.x + dx * 0.35), y: 1.15, z: R3(s.z + dz * 0.35), vx: dx * v, vy: 2.5, vz: dz * v, von: s.id, t: 0, panne: true }; s.hand = null; k.neu('sp/' + s.id); k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: null }); }
/** Die Druckwelle: Wer herumsteht, fällt um, der Nächste zuerst. Wer sitzt oder auf sein Essen wartet, plumpst dort, wo er ist. Wer gerade selbst um einen Teller feilscht, zieht vor Schreck die Hand zurück */
function druckwelle(k, g, u) {
  const z = k.z, L = zahlen(z), F = datenVon(z.ort).FEILSCHEN, kegel = [], stuhl = []; let n = Math.round(zwischen(F.kegelZahl, u));
  const l = Object.values(z.gaeste).filter((o) => o !== g && o.raum === 's' && steht(o)).map((o) => [Math.hypot(o.x - g.x, o.z - g.z) || 0.01, o]).sort((a, b) => a[0] - b[0]);
  for (const [d, o] of l) {
    if (o.feil) { const f = o.feil; if (d < 3 && !f.frage && !f.faellt && !f.auf && !f.niest) { f.halt = 0; f.seit = R3(z.t + 0.9); if (f.gebannt !== undefined) f.gebannt = R3(z.t); k.neu('gaeste/' + o.id); } continue; }
    if (d < zwischen(L.weit, u) && n > 0) {
      n--; const geht = !o.sitzt && ['ansteht', 'kommt', 'geht'].includes(o.zustand), dx = (o.x - g.x) / d, dz = (o.z - g.z) / d, ab = 0.06 + d * 0.15; if (geht) { kegel.push(o.id); k.kegel.push({ g: o.id, ab: z.t + ab, dx, dz, nr: kegel.length }); continue; }
      stuhl.push(o.id); spaeter(k, ab, () => { if (z.gaeste[o.id] !== o || o.feil || !steht(o)) return; o.liegt = R3(L.stuhl); k.neu('gaeste/' + o.id); k.ereignis('kegel', { g: o.id, nr: 1, stuhl: true }); }); continue;
    }
    if (o.geduldMax > 1 && ['ansteht', 'wartet', 'bestellen'].includes(o.zustand)) o.geduld = Math.min(o.geduldMax, o.geduld + zwischen(F.schau, u));      // wer zusieht, vergisst die Zeit
  }
  k.zahlen.umgefallen = (k.zahlen.umgefallen || 0) + kegel.length + stuhl.length; return { kegel, stuhl };
}
/** Im Chor, leicht versetzt: jeder, der noch steht oder sitzt, auch die Köche. Einer ist immer zu spät, und steht keiner mehr, kommt es vom Boden. [[wer, wann, liegt er dabei?], …] */
function rufen(k, g, um, nass) {
  const z = k.z, l = Object.values(z.gaeste).filter((o) => o !== g && o.raum === 's' && steht(o) && !um.includes(o.id)).map((o) => [Math.hypot(o.x - g.x, o.z - g.z), o.id]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, id]) => id);
  for (const s of k.koeche) if (steht(s) && !nass.includes(s.id)) l.push(s.id);
  return [...l.map((id, i) => [id, R3(0.5 + (l.length > 2 && i === l.length - 1 ? 1 : i * 0.07 + k.r() * 0.12))]), ...(l.length < 2 ? um.slice(0, 2).map((id, i) => [id, R3(1.25 + i * 0.4), 1]) : [])];
}
/** Er hat schon bezahlt, und jetzt kommt es doch noch: «Ha … haaa …», alle drehen sich nach ihm um. Kosten kann es nichts mehr, umfallen tun sie trotzdem */
const kannNiesen = (k, g) => k.z.gaeste[g.id] === g && g.raum === 's' && !(g.liegt > 0 && !g.feil?.auf) && !g.traeger && !g.fliegt;
function spaetHolen(k, g, wer) { const L = zahlen(k.z); if (!kannNiesen(k, g)) return; k.ereignis('haaa', { g: g.id, dauer: L.spaetHolt, u: 0.2, stein: !!k.nasen[g.id]?.stein, spaet: true }); spaeter(k, L.spaetHolt, () => spaetNiesen(k, g, wer)); }
function spaetNiesen(k, g, wer) {
  const z = k.z, L = zahlen(z), N = k.nasen[g.id]; wer ??= N?.wer; if (!kannNiesen(k, g)) return; const u = wucht(g.gezahlt ?? g.feil?.preis ?? 20, datenVon(z.ort).FEILSCHEN), { kegel, stuhl } = druckwelle(k, g, u), chor = rufen(k, g, [...kegel, ...stuhl], []);
  k.zahlen.hatschi = (k.zahlen.hatschi || 0) + 1; k.zaehle(wer, 'hatschi'); delete k.nasen[g.id]; k.ereignis('hatschi', { g: g.id, wer, name: g.name, u: R3(u), spaet: true, stein: !!N?.stein, wen: [], teile: [], kegel: kegel.length, chor }); pointe(k, g, chor.length ? L.spaetSagt : L.selbstSagt);
}
/** Er hat zugegriffen. Vielleicht findet er es fad, und vielleicht war die Nase schon weiter, als alle dachten */
export function muehleVerkauft(k, g) {
  const L = zahlen(k.z), N = k.nasen[g.id]; if (!g.teller?.pfeffer || !N) return; if (k.r() < L.fad) spaeter(k, 1.1, () => k.z.gaeste[g.id] === g && steht(g) && k.sagt(g, k.wahl(L.fadSagt), 2.8));
  if (k.r() < (L.spaet * N.n) / N.genug) spaeter(k, zwischen(L.spaetNach, k.r()), () => spaetHolen(k, g));
}

// ---------- Ansteckend ----------
/** Der Pfeffer liegt in der Luft: Wer nah genug steht, muss gleich auch. schon: Jeder niest nur einmal je Hatschi, runde: von einem Koch steckt sich nur noch der nächste an */
function anstecken(k, raum, x, zz, schon, runde) {
  const L = zahlen(k.z), l = runde > L.runden ? [] : k.koeche.filter((s) => s.raum === raum && !schon.has(s.id)).map((s) => [Math.hypot(s.x - x, s.z - zz), s]).filter(([d]) => d < L.steckt).sort((a, b) => a[0] - b[0]).slice(0, runde > 1 ? 1 : 9);
  for (const [, s] of l) { schon.add(s.id); kitzeln(k, s, Math.max(0, s.liegt || 0) + zwischen(L.danach, k.r()), schon, runde); }
}
const kitzeln = (k, s, nach, schon, runde) => { k.ereignis('kitzelt', { wer: s.id, in: R3(nach) }); spaeter(k, nach, () => kochNiest(k, s.id, schon, runde)); };
/** Ein Koch niest: Was er trägt, fliegt ihm aus den Händen, er selbst einen Schritt zurück (das macht sein Browser), und wer dicht vor ihm steht, sitzt */
function kochNiest(k, id, schon, runde) {
  const z = k.z, s = z.sp[id]; if (!s?.da) return; if (!steht(s)) { if (s.liegt > 0) spaeter(k, s.liegt + 0.2, () => kochNiest(k, id, schon, runde)); return; }
  const h = s.hand, dx = Math.sin(s.w), dz = Math.cos(s.w), nah = Object.values(z.gaeste).filter((g) => g.raum === s.raum && steht(g)).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0];
  k.ereignis('kochniest', { wer: id, raum: s.raum, runde, was: h?.art, chor: nah ? [[nah.id, 0.45]] : [] }); if (z.haube?.wo === 'drauf' && z.haube.s === id) return k.befehl(id, { t: 'buh' }); if (h && ['koch', 'gast'].includes(h.art)) { s.hand = null; k.neu('sp/' + id); k.fallen(s, h, s.x + dx * 0.7, s.z + dz * 0.7); } else if (h) fliegen(k, s, dx, dz, 1.9);
  for (const o of k.koeche) if (o !== s && o.raum === s.raum && steht(o)) { const x = o.x - s.x, y = o.z - s.z, d = Math.hypot(x, y) || 1; if (d < 1.35 && (x * dx + y * dz) / d > 0.75) k.hinfallen(o, 'geniest', (x / d) * 3, (y / d) * 3, 1); }
  anstecken(k, s.raum, s.x, s.z, schon, runde + 1);
}
/** Taste Q: dem Kollegen Pfeffer in die Nase. Er merkt es, und zwei Sekunden lang kann er nichts dagegen tun */
export const pfeffern = (k, s, o) => { k.zaehle(s.id, 'pfeffer', 3); kitzeln(k, o, zahlen(k.z).streich, new Set([o.id]), 2); };

// ---------- Die Leiter-Nummer ----------
/** { t: 'schwenk', wen | gast, r }: Wer sie trägt und sich schnell umdreht (das merkt nur sein Browser), räumt mit einem der Enden jemanden ab. r: Drehrichtung, 1 oder −1. Liefert true, wenn die Nachricht hierher gehörte */
export function muehleBefehl(k, s, m) {
  if (m.t !== 'schwenk') return false; const z = k.z, L = datenVon(z.ort).LUXUS.muehle.leiter, o = z.sp[m.wen], g = o ? null : z.gaeste[m.gast], x = o || g;
  if (!traegtMuehle(s.hand) || !unfug(z) || s.mini || !steht(s) || !x || x === s || (o && !o.da) || x.raum !== s.raum || !steht(x) || k.uhr - (s.schwenkt ?? -9) < L.pause || k.uhr - (x.abgeraeumt ?? -99) < L.schont) return true;
  const dx = x.x - s.x, dz = x.z - s.z, d = Math.hypot(dx, dz) || 1, r = m.r < 0 ? -1 : 1, vx = ((dz * r + dx * 0.5) / d) * L.wucht, vz = ((-dx * r + dz * 0.5) / d) * L.wucht; if (d > L.weit || (g && (g.feil || g.sitzt || !['ansteht', 'kommt', 'geht', 'zurKueche', 'inKueche'].includes(g.zustand)))) return true;
  s.schwenkt = k.uhr; x.abgeraeumt = k.uhr; k.zaehle(s.id, 'leiter'); k.ereignis('leiter', { wer: s.id, wen: o?.id, g: g?.id, raum: s.raum, x: R3(x.x), z: R3(x.z) });
  if (o) return k.hinfallen(o, 'umgehauen', vx, vz), true; Object.assign(g, { liegt: L.gast, w: R3(Math.atan2(-vx, -vz)), rutsch: g.raum === 's' ? [vx * 0.6, vz * 0.6] : undefined }); k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(zahlen(z).umSagt), 2.6); return true;
}

// ---------- Jedes Bild ----------
const spaeter = (k, nach, tu) => k.pfeffer.push({ ab: k.z.t + nach, tu });
export function muehleSchritt(k) {
  const z = k.z; if (!muehleDa(z)) return;
  if (k.pfeffer.length) { const jetzt = k.pfeffer.filter((q) => z.t >= q.ab); k.pfeffer = k.pfeffer.filter((q) => z.t < q.ab); for (const q of jetzt) { q.tu(); if (z.phase !== 'abend') return; } }
  if (!muehleWo(z) && !k.koeche.some((s) => s.hand?.art === 'muehle') && !Object.values(z.boden).some((b) => b.ding.art === 'muehle') && !k.fluege.some((f) => f.ding.art === 'muehle')) { z.geraete.muehle = true; k.neu('geraete'); }      // Aufpassen, dass sie nie verloren geht
}
/** Vor der Schicht */
export const muehleAufraeumen = (k) => { k.pfeffer = []; k.nasen = {}; k.hatschi = null; };
/** Was sie über den schönsten Nieser schreiben */
export const muehleZeile = (k) => { const L = zahlen(k.z), T = k.hatschi; return k.wahl(T.kegel ? L.zeilen.kegel : L.zeilen.sonst)({ ...T, bis: L.bis[k.z.ort] || 'ins Nachbardorf' }); };
