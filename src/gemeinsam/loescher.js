// Der Feuerlöscher: Wer ihn in der Hand hat und die Taste hält, spritzt, auf alles, was im Weg ist. Und überall gilt der Grundsatz des Spiels: Es zählt nur, was der Gast sieht. Mit Schaum im Gesicht sieht er nichts.
// Ein Feuer geht aus. Ein Kollege hat eine Schaumhaube und schneidet blind weiter. Ein Gast tastet ins Leere: Bekommt er jetzt seinen Teller, nimmt er, was da ist. Steht er schon davor, greift er nicht zu, und er sieht den Zettel nicht:
// Jedes «Teurer!» treibt den Preis hoch, und er findet nur, es werde ja alles teurer. Dann rutscht der Schaum herunter, zwei Augen gehen auf, sie schauen auf den Zettel, und der ganze Schreck kommt auf einmal. Alle wissen, was gleich kommt, nur er nicht.
// Auf einem Teller heisst Schaum «Espuma». Er deckt zu, was darunter liegt (schaum.js, sicht.js), und fällt langsam wieder zusammen: Kommt etwas Schwarzes zum Vorschein, während der Gast noch davorsteht, will er es wissen. Er ist Ausrede, nicht Abkürzung.
//
// Die Kueche ruft: loescherBefehl ({ t: 'spritzen' }), loescherTun (Knöpfe), loescherSchritt (jedes Bild), loeschStrahl (der Knopf «Löschen»), schaumMakel (der Teller kommt), gastSchaeumen (auch Taste Q), loescherAufraeumen, schaumZeile;
// aktionen.js: loescherAktionen; feilschen.js: blindKlack und schaumSchritt; luxus.js: schaumMal. Den Knopf zum Spritzen setzt sich der Browser selbst davor (spritzKnopf): Pfeil und Blechköche kennen ihn nicht, sie holen den Löscher nur fürs Feuer.
// Zustand: z.tank = { n, an }: So voll war er zuletzt (0 bis 1), und seit dann hängt er an der Wand und füllt sich (null: Jemand hat ihn, oder er liegt herum). Beim Koch strahl: was er gerade trifft ('' nichts, 'f:' ein Feuer, 'k:' ein Kollege, 'g:' ein Gast,
// 't:' ein Teller, je mit der Kennung, 'h' der Hummer; null: Er spritzt nicht). Beim Gast blind, bart, wehrt: bis zu dieser Zeit (z.t), geschaeumt: 1 einmal, 2 auch schon abgewehrt. In g.feil tastet: Er steht blind davor, stau: So viel Schreck
// wartet auf ihn, blinde: so oft hat er «Teurer!» gehört und nicht verstanden, sieht: Bis dann schaut er auf den Zettel, traum: Der ganze Preis auf einmal hat ihn umgehauen. teller.schaum: 0 bis 1, teller.espuma: Er ist damit eine Spezialität
import { STATIONEN, PLAN, freihalten } from './grundriss.js';
import { regeln, datenVon } from './orte/index.js';
import { unfug } from './aktionen.js';
import { makel } from './sicht.js';
import { feilGast, feilRechnen, griff, schreck, gesicht, wucht, wecken, verkauft, teurer, druck, naechster, laune, istKind } from './feilschen.js';
import { abgelenkt } from './luxus.js';
import { brennt, ahnungslos, flammeAus } from './brenner.js';
import { postenDazu, rechnungVergessen } from './rechnung.js';
import { franken } from './anzahlung.js';
import { verglichen } from './speisekarte.js';

const R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000, A = (a, text) => ({ a, text }), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), zwischen = ([a, b], u) => a + (b - a) * u;
const zahlen = (z) => datenVon(z.ort).LOESCHER, AUGE = 1.36;      // so hoch schaut ein Koch in der Ich-Sicht (welt.js)
/** Auf Gäste und Teller wirkt er nur, wo gefeilscht wird: In den Versuchen (proben/) bleibt es bei Feuer, Kollegen und dem Gast in der Küche */
const mitGaesten = (z) => z.phase === 'abend' && regeln(z.ort).feilschen;
/** Ein Teller, auf dem Schaum etwas hermacht. Tablett, Goldtablett und Torte nicht */
const taugt = (t) => t?.art === 'teller' && !t.dreckig && !t.tablett && t.teile?.length > 0;

// ---------- Tank und Knöpfe ----------
/** So voll ist er jetzt, 0 bis 1. An der Wand füllt er sich von selbst */
export function tank(z) { const T = z.tank; return !T ? 1 : T.an === null ? T.n : Math.min(1, T.n + Math.max(0, z.t - T.an) / zahlen(z).fuellt); }
/** Hat er ihn in der Hand, und könnte er damit spritzen? */
export const kannSpritzen = (z, s) => s?.hand?.art === 'loescher' && unfug(z) && !s.mini && !(s.liegt > 0) && !s.traeger && !s.fliegt && !(s.zwick > z.t);
/** Für den Browser: «Schaum marsch!» zuvorderst, solange nichts Dringenderes an der Reihe ist: ein Feuer, oder der Haken, wenn er auch hinschaut (sonst hängt er ihn zurück, während neben der Tür der Kondukteur steht). ziel: was er sonst vor der Nase hätte (bestesZiel). eben: Er hat ihn gerade erst genommen oder gerade noch gespritzt. Wer dann vor dem Haken noch einmal drückt, will Schaum sehen und ihn nicht zurückhängen */
export function spritzKnopf(z, sp, ziel, eben = false) {
  const a = ziel?.aktionen[0]?.a, st = STATIONEN.loescher, vorHaken = () => (st.x - sp.x) * Math.sin(sp.w) + (st.z - sp.z) * Math.cos(sp.w) > 0.7 * weit(st, sp); if (!kannSpritzen(z, sp) || a === 'loeschen' || (a === 'zurueck' && !eben && vorHaken())) return ziel;
  return { id: ziel?.id ?? '', aktionen: [A('spritzen', zahlen(z).knopf), ...(ziel?.aktionen || [])] };
}
/** Der Löscher, der gleich neben einem am Boden steht */
const amBoden = (z, sp) => Object.values(z.boden).filter((b) => b.ding.art === 'loescher' && b.raum === sp.raum && weit(b, sp) < 1.5).sort((a, b) => weit(a, sp) - weit(b, sp))[0];
/** Damit es auch allein geht: Am Pass schiebt man den Teller mit einer Hand hinüber, und wo man ihn an den Tisch trägt, stellt man den Löscher so lange daneben hin. l: was dort sonst ginge */
export function loescherAktionen(z, sp, id, l) {
  const st = STATIONEN[id], h = sp.hand; if ((st?.art !== 'pass' && st?.art !== 'tisch') || sp.mini || !regeln(z.ort).feilschen) return l;
  if (!h) return amBoden(z, sp) ? [...l, A('loescher', zahlen(z).nimmt)] : l; if (h.art !== 'loescher') return l;
  const p = z.gef[id], gast = p && z.gaeste[p.gast];
  return [...(gast?.zustand === 'wartet' && p.teller?.fertig && !p.wer && regeln(z.ort).ausgabe !== 'schoepftisch' ? [A('reichen', `Teller für ${gast.name} hinüberschieben`)] : []), ...l, A('stellen', zahlen(z).stellt)];
}
/** Liefert true, wenn es einer dieser Knöpfe war */
export function loescherTun(k, s, id, was) {
  const z = k.z, liegt = was === 'loescher' ? amBoden(z, s) : was === 'aufheben' ? z.boden[id.slice(2)] : null;
  if (was === 'loescher' || (liegt?.ding.art === 'loescher' && !s.hand)) { if (liegt && !s.hand) { delete z.boden[liegt.id]; s.hand = { art: 'loescher' }; k.neu('boden/' + liegt.id); k.neu('sp/' + s.id); k.ereignis('nimmt', { z: id, wer: s.id }); } return true; }
  if (s.hand?.art !== 'loescher') return false;
  if (was === 'stellen') {      // neben sich, wo am meisten Platz ist: Vor einem steht der Tisch
    const [p] = [1, -1].map((i) => { const x = s.x + Math.cos(s.w) * 0.42 * i, zz = s.z - Math.sin(s.w) * 0.42 * i, q = freihalten(s.raum, { x, z: zz }, 0.16); return [q, Math.hypot(q.x - x, q.z - zz)]; }).sort((a, b) => a[1] - b[1])[0];
    s.hand = null; k.aufBoden(s.raum, p.x, p.z, { art: 'loescher', steht: true }); k.neu('sp/' + s.id); k.ereignis('legt', { z: id, wer: s.id }); return true;
  }
  if (was === 'reichen') { const p = z.gef[id], gast = z.gaeste[p.gast], h = s.hand; s.hand = p.teller; p.teller = null; k.neu('gef/' + id); k.servieren(gast, s); if (z.phase === 'abend') s.hand = h; k.neu('sp/' + s.id); return true; }
  return false;
}

// ---------- Wohin der Strahl geht ----------
/** { t: 'spritzen', w, n }: Der Browser schickt das, solange die Taste gedrückt ist. w: Blickrichtung, n: Neigung (nur in der Ich-Sicht: Dort entscheidet das Fadenkreuz). aus: losgelassen. Liefert true, wenn die Nachricht hierher gehörte */
export function loescherBefehl(k, s, m) {
  if (m.t !== 'spritzen') return false; s.regt = k.uhr; if (m.aus) { losgelassen(k, s); return true; } if (!kannSpritzen(k.z, s)) return true;
  const S = strahl(k, s); S.w = Number.isFinite(m.w) ? m.w : s.w; S.n = Number.isFinite(m.n) ? Math.max(-1.5, Math.min(1.4, m.n)) : null; S.fest = null; return true;
}
/** Der Strahl dieses Kochs, von jetzt an wieder eine Weile gültig. ab: seit dann, auf: was er trifft, seit: so lange schon, getan: darauf hat er schon gewirkt, gesicht: Wen er mit diesem Druck auf die Taste schon eingeschäumt hat */
function strahl(k, s) { const S = (k.strahl[s.id] ||= { id: s.id, ab: k.uhr, auf: '', seit: 0, getan: null, gesicht: null, takt: 0, pfff: -9 }); S.bis = k.uhr + zahlen(k.z).gilt; return S; }
/** Der Knopf «Löschen» direkt vor dem Feuer: Er löscht selbst (kueche.js), hier geht es nur darum, dass alle den Strahl sehen */
export function loeschStrahl(k, s, id) { const S = strahl(k, s); S.w = s.w; S.n = null; S.fest = 'f:' + id; }
const zeigt = (k, s, was) => { if ((s.strahl ?? null) !== was) { s.strahl = was; k.neu('sp/' + s.id + '/strahl'); } };
function aus(k, s) { if (!k.strahl[s.id]) return; delete k.strahl[s.id]; zeigt(k, s, null); k.neu('tank'); }
/** Wer nur kurz tippt, bekommt trotzdem einen ganzen Spritzer: Sonst geschähe nichts, und der Knopf sähe kaputt aus */
function losgelassen(k, s) { const S = k.strahl[s.id], bis = S ? S.ab + zahlen(k.z).kurz : 0; if (bis > k.uhr) S.bis = bis; else aus(k, s); }

/** Ein Punkt in den Massen des Raums, in dem dieser Koch steht. In den andern Raum spritzt man nur durch die offene Durchreiche, und nur, wenn die Linie auch hindurchgeht. Sonst null */
export function hierher(raum, p, s) {
  if (raum === s.raum) return p; const L = PLAN.DURCH; if (!L) return null; const { a, b } = L, inK = s.raum === 'k', q = { x: p.x, z: p.z }; q[a] += inK ? L.d : -L.d;
  const u = ((inK ? L.k : L.s) - s[a]) / (q[a] - s[a] || 1e-6), quer = s[b] + (q[b] - s[b]) * u; return u > 0 && u < 1 && quer > L.offen[0] - 0.15 && quer < L.offen[1] + 0.15 ? q : null;
}
/** Wo sein Teller steht: an der Durchreiche auf dem Pass, sonst auf seinem Tisch */
const platte = (g) => STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch];
/** Alle Teller mit etwas darauf: am Pass, in einer Hand (auch wenn der Koch eben die Verbindung verloren hat), vor einem Gast, in der Luft. neu und dann: unter welchem Pfad er im Zustand steht (null: Er fliegt gerade und steht nirgends) */
function* alleTeller(k) {
  const z = k.z; for (const id of PLAN.PASS) { const p = z.gef[id]; if (p?.teller) yield { teller: p.teller, neu: 'gef/' + id, dann: '/teller', pass: id, wer: p.wer }; }
  for (const s of Object.values(z.sp)) if (s.hand?.art === 'teller') yield { teller: s.hand, neu: 'sp/' + s.id, dann: '/hand', koch: s };
  for (const g of Object.values(z.gaeste)) if (g.teller) yield { teller: g.teller, neu: 'gaeste/' + g.id, dann: '/teller', gast: g };
  for (const f of k.fluege) if (f.ding?.art === 'teller') yield { teller: f.ding, neu: null };
}
const SITZT = ['bestellen', 'wartet', 'schaut', 'isst', 'stamm'], LAEUFT = ['kommt', 'ansteht', 'geht', 'zurKueche', 'inKueche', 'zurKasse', 'zumPlatz', 'zurueckgeben', 'polonaise'];
/** Alles im Strahl, das Naheliegendste zuerst: [{ was, x, z, d, wert, und dazu feuer, koch, gast, teller oder hummer }] */
function imStrahl(k, s, S, L) {
  const z = k.z, sin = Math.sin(S.w), cos = Math.cos(S.w), l = [], breit = (L.winkel * Math.PI) / 180;
  const dazu = (was, p, unten, oben, mehr) => {      // unten, oben: So hoch ist es. Das zählt nur in der Ich-Sicht
    if (!p) return; const dx = p.x - s.x, dz = p.z - s.z, vorn = dx * sin + dz * cos, d = Math.hypot(dx, dz); if (vorn < 0.05 || d > L.weit + (mehr.gast?.liegt > 0 ? L.amBoden : 0)) return; let wert = Math.atan2(Math.abs(dx * cos - dz * sin), vorn);
    if (S.n !== null) { const a = Math.atan2(unten - AUGE, d), b = Math.atan2(oben - AUGE, d); wert = Math.hypot(wert, (S.n < a ? a - S.n : S.n > b ? S.n - b : 0) * L.steil); }
    if (wert <= breit + L.rand / Math.max(0.35, d)) l.push({ was, x: p.x, z: p.z, d, wert: wert + d * 0.06, ...mehr });
  };
  if (z.phase === 'abend') for (const id of PLAN.HEISS) if (z.gef[id]?.feuer > 0) dazu('f:' + id, hierher('k', STATIONEN[id], s), 0.6, 1.4, { feuer: id });
  for (const o of k.koeche) if (o !== s && !o.traeger && !o.fliegt && !(z.haube?.wo === 'drauf' && z.haube.s === o.id)) { const t = taugt(o.hand); dazu('k:' + o.id, hierher(o.raum, o, s), o.liegt > 0 ? 0 : t ? 1 : 0.35, o.liegt > 0 ? 0.45 : 1.5, { koch: o }); if (t && mitGaesten(z)) dazu('t:k' + o.id, hierher(o.raum, o, s), 0.75, 0.95, { teller: o.hand, neu: 'sp/' + o.id, dann: '/hand', bei: o }); }
  if (z.hummer.los && z.phase === 'abend') dazu('h', hierher(z.hummer.raum, z.hummer, s), 0, 0.15, { hummer: true });
  if (!mitGaesten(z)) return l;
  for (const id of PLAN.PASS) { const p = z.gef[id], st = STATIONEN[id]; if (taugt(p?.teller)) dazu('t:' + id, hierher(st.raum, st, s), 0.7, 0.9, { teller: p.teller, neu: 'gef/' + id, dann: '/teller', fuer: z.gaeste[p.gast]?.zustand === 'wartet' ? p.gast : null }); }
  for (const g of Object.values(z.gaeste)) {
    const f = g.feil, st = platte(g), sitzt = SITZT.includes(g.zustand) && (!g.schiene || g.sitzt); if (g.traeger || g.fliegt || f?.faellt || f?.auf || (g.liegt > 0 && !f?.liegt)) continue;
    dazu('g:' + g.id, hierher(g.raum, g, s), g.liegt > 0 ? 0 : sitzt ? 0.55 : 0.75, g.liegt > 0 ? 0.4 : sitzt ? 1.1 : 1.25, { gast: g });
    if (st && taugt(g.teller) && (f || (sitzt && g.zustand === 'isst')) && !f?.liegt) dazu('t:g' + g.id, hierher(st.raum, st, s), sitzt ? 0.55 : 0.7, sitzt ? 0.75 : 0.9, { teller: g.teller, neu: 'gaeste/' + g.id, dann: '/teller', vor: g });
  }
  return l;
}
/** Von oben gesehen zielt man nur mit der Richtung, und Gesicht und Teller liegen auf derselben Linie. Dann gilt, was gerade mehr hergibt: Wer noch sieht, bekommt es ins Gesicht, wer schon nichts mehr sieht, auf den Teller. Wartet er erst darauf, bekommt es der Teller */
function vonOben(z, l, S, L) {
  const da = (was) => l.some((o) => o.was === was), eben = (x) => S.gesicht === x, voll = (t) => t.schaum >= 0.9;      // eben: Mit demselben Druck auf die Taste ging es schon in sein Gesicht, und dort bleibt der Strahl
  const frisch = (g) => eben(g.id) || (istKind(z, g) ? !(g.bart > z.t + L.bart - 4) : !(g.blind > z.t) && g.geschaeumt !== 2), kahl = (o) => eben(o.id) || !(o.schaum > z.t || o.schonung?.schaum > z.t);
  return l.filter((o) => {
    if (o.vor) return !frisch(o.vor) || !da('g:' + o.vor.id);      // der Teller, vor dem einer steht
    if (o.fuer) return !eben(o.fuer) && !(voll(o.teller) && da('g:' + o.fuer));      // der Teller, auf den einer wartet
    if (o.bei) return !kahl(o.bei); if (o.koch) return kahl(o.koch) || !da('t:k' + o.koch.id);
    return !o.gast || eben(o.gast.id) || (frisch(o.gast) ? !l.some((x) => x.fuer === o.gast.id && !voll(x.teller)) : !da('t:g' + o.gast.id));
  });
}

/** Einer spritzt, jedes Bild */
function spritzt(k, s, S, dt) {
  const z = k.z, L = zahlen(z); if (!s?.da || !kannSpritzen(z, s) || k.uhr > S.bis) return s ? aus(k, s) : delete k.strahl[S.id]; if (S.fest) return zeigt(k, s, S.fest);
  const selbst = brennt(s, z.t) && !ahnungslos(s, z.t, datenVon(z.ort).BRENNER); let l = imStrahl(k, s, S, L); if (S.n === null) l = vonOben(z, l, S, L); l.sort((a, b) => a.wert - b.wert);
  const feuer = l.filter((o) => o.feuer), brand = selbst ? { was: 'k:' + s.id, koch: s } : l.find((o) => o.koch && brennt(o.koch, z.t)), alt = l.find((o) => o.was === S.auf), ziel = brand || feuer[0] || (alt && alt.wert < l[0].wert + 0.08 ? alt : l[0]);      // Wer brennt, geht vor. Sonst bleibt er, wo er ist, solange nichts deutlich näher liegt: Der Strahl zittert nicht hin und her
  if (!brand && !feuer.length) {      // für ein Feuer reicht er immer
    if (!(z.tank.n > 0)) { zeigt(k, s, null); if (k.uhr - S.pfff > L.pfff) { S.pfff = k.uhr; k.ereignis('leerspritz', { wer: s.id, text: k.wahl(L.leer) }); } return; }
    z.tank.n = R4(Math.max(0, z.tank.n - dt / L.tank)); if (!z.tank.n || k.uhr - S.takt > 0.2) k.neu('tank');
  }
  const takt = k.uhr - S.takt > 0.2; if (takt) S.takt = k.uhr; zeigt(k, s, ziel?.was || ''); if (ziel?.was !== S.auf) Object.assign(S, { auf: ziel?.was || '', seit: 0, getan: null }); S.seit += dt;
  for (const o of feuer) { const da = z.gef[o.feuer].feuer > 0 && k.feuerKleiner(o.feuer, s, dt); if (da) { k.neu('gef/' + o.feuer); k.ereignis('loescht', { z: o.feuer, wer: s.id, aus: true }); } else if (takt) nurDas(k, 'gef/' + o.feuer, '/feuer'); }
  if (!ziel || ziel.feuer) return; if (ziel.teller) return tellerSchaeumen(k, ziel, dt, takt);
  if (S.seit < L.trifft || S.getan === ziel.was || (ziel.gast && nochNicht(z, ziel.gast))) return; S.getan = ziel.was;
  if (ziel.koch) kochSchaeumen(k, s, ziel.koch, S); else if (ziel.gast) { S.gesicht = ziel.gast.id; gastSchaeumen(k, s, ziel.gast); } else hummerNass(k, s);
}
/** Nur diese eine Zahl verschicken und nicht den ganzen Teller: Sie ändert sich ein paar Mal in der Sekunde. Geht das Ganze ohnehin mit, reicht das */
function nurDas(k, ganz, ...rest) { if (!k.offen.has(ganz)) for (const r of rest) k.neu(ganz + r); }

// ---------- Wen er trifft ----------
/** Ein Kollege: derselbe Streich wie mit der Taste Q, mit derselben Schonung. Danach schiebt ihn der Strahl nur noch (das macht sein Browser). Wer brennt, ist gelöscht, auch man selbst */
function kochSchaeumen(k, s, o, S) {
  const z = k.z, D = datenVon(z.ort), dran = brennt(o, z.t); if (o.schonung?.schaum > z.t && !dran) return; S.gesicht = o.id; s.streicht = k.uhr;
  o.schaum = R3(z.t + D.STREICH.schaum); o.schonung = { ...o.schonung, schaum: R3(z.t + D.STREICHE.loescher.schonung) }; k.neu('sp/' + o.id); if (o !== s) k.zaehle(s.id, 'schaeumt'); k.streich('schaum', o === s ? null : s, o);
}
/** Der Hummer am Boden: Er schüttelt sich und läuft weiter */
function hummerNass(k, s) { const h = k.z.hummer, d = weit(h, s) || 1, p = freihalten(h.raum, { x: h.x + ((h.x - s.x) / d) * 0.35, z: h.z + ((h.z - s.z) / d) * 0.35 }, 0.16); if (h.raum === s.raum) Object.assign(h, { x: R3(p.x), z: R3(p.z) }); k.ereignis('krebsSchaum', { raum: h.raum }); }

/** Jetzt gerade nützt es nichts, aber gleich: Er ist eben erst umgefallen, oder der Schaum rutscht, und er liest den Zettel. Wer draufhält, trifft ihn, sobald es geht */
const nochNicht = (z, g) => { const f = g.feil, P = datenVon(z.ort).FEILSCHEN; return !!f && (f.liegt ? z.t <= f.liegt - P.liegt + P.ruht : !!f.sieht); };
/** Ein Gast hat Schaum im Gesicht. Beim ersten Mal sieht er eine Weile nichts, und das kostet einen halben Stern. Beim zweiten Mal hält er die Hände davor. Kinder finden es grossartig */
export function gastSchaeumen(k, s, g) {
  const z = k.z, D = datenVon(z.ort), L = D.LOESCHER, t = z.t, f = g.feil, neu = () => k.neu('gaeste/' + g.id); if (g.traeger || g.fliegt || f?.faellt || f?.auf || nochNicht(z, g)) return;
  if (f?.liegt) { k.zaehle(s.id, 'geweckt'); return wecken(k, g, 'rahm', s.id); } if (g.liegt > 0 || g.blind > t) return;
  if (istKind(z, g)) {
    if (g.bart > t + L.bart - 3) return; g.bart = R3(t + L.bart); g.geduld = Math.min(g.geduldMax, g.geduld + 10); neu(); baerte(k, s); k.zaehle(s.id, 'schaeumt'); k.streich('schaum', s, null, { g: g.id, kind: true }); return k.sagt(g, k.wahl(L.wer.kind), 2.6);
  }
  if (g.geschaeumt) { if (g.geschaeumt > 1) return; g.geschaeumt = 2; g.wehrt = R3(t + L.wehrt); if (f && !f.frage && f.gebannt === undefined) f.seit = Math.max(f.seit, R3(t + L.wehrt * 0.6)); neu(); k.ereignis('wehrt', { g: g.id, wer: s.id }); return k.sagt(g, k.wahl(L.wehrtSagt), 2.2); }
  Object.assign(g, { geschaeumt: 1, blind: R3(t + D.STREICH.blind), bart: R3(t + L.bart) }); if (LAEUFT.includes(g.zustand)) g.warten = Math.max(g.warten || 0, ['zurKueche', 'inKueche'].includes(g.zustand) ? D.STREICH.blind : L.steht);
  const fragt = g.teller?.teile?.length > 0 && (f?.frage || Object.values(k.fragen).some((q) => q.gast === g.id)); if (fragt) { nichtGesehen(k, g); if (f) { f.seit = R3(t); feilRechnen(k, g, true); } else g.warten = Math.min(g.warten, 2.4); }      // Er wollte eben noch etwas wissen. Was war es gleich?
  if (f && k.flamme && feilGast(z, k.flamme.id) === g) flammeAus(k); if (f && !f.frage && !f.kind && !f.niest) tasten(k, g);
  neu(); baerte(k, s); k.zaehle(s.id, 'schaeumt'); k.streich('schaum', s, null, { g: g.id }); const hier = L.ort[z.ort] || [], wer = fragt ? 'frage' : g.dienst ? 'dienst' : g.wirt ? 'wirt' : g.kritiker ? 'kritiker' : g.fest ? 'stamm' : null; k.sagt(g, k.wahl(L.wer[wer] || [...D.SCHAUMGAST, ...hier, ...hier]), 3);
  k.stern(-1, 'Gast eingeschäumt');      // zuletzt: Damit kann der Abend zu Ende sein
}
/** Was er nicht sieht, stört ihn nicht. Aber Rohes knackt, und was fehlt, fehlt: Danach fragt er nicht, es zählt nur, beim Preis und bei den Sternen (biss, urteil in kueche.js). Sonst wäre einschäumen einfacher als kochen. Liefert das Erste davon */
function nichtGesehen(k, g) { const l = (g.makel || []).filter((m) => !m.verziehen && zahlen(k.z).biss[m.art]); abgelenkt(k, g); for (const m of l) m.biss = true; return l[0]?.art; }
/** So viele weisse Bärte gleichzeitig: für die Schlagzeile */
function baerte(k, s) { const n = Object.values(k.z.gaeste).filter((g) => g.bart > k.z.t).length; if (n > k.baerte.n) k.baerte = { n, koch: s.name }; }

// ---------- Blind vor dem Zettel ----------
/** Seine Hand tastet daneben. Sie bleibt, wo sie ist, bis er wieder etwas sieht, und der Schreck von vorher verfliegt so lange auch nicht. Die Pfeffermühle hat ihre eigene Uhr (halt): Darum jedes Mal nachsehen */
function tasten(k, g) {
  const z = k.z, f = g.feil, ende = R3(g.blind + 9); if (f.tastet && f.halt >= g.blind) return; f.arm = R3(Math.min(0.6, griff(f, z.t))); f.halt = ende; if (!f.tastet) Object.assign(f, { schreck: R3(schreck(f, z.t, datenVon(z.ort).FEILSCHEN)), tastet: true, stau: 0, blinde: 0, vorher: f.preis }); f.am = R3(g.blind); k.neu('gaeste/' + g.id);
}
/** «Teurer!», und er sieht den Zettel nicht: Der Preis steigt, und er versteht nur, dass alles teurer wird. Der Schreck wartet auf ihn (stau) */
export function blindKlack(k, g, wer, umsonst) {
  const z = k.z, D = datenVon(z.ort), P = D.FEILSCHEN, L = D.LOESCHER, f = g.feil; tasten(k, g); if (f.preis >= f.tasche) return; const alt = f.preis, D_ = druck(z, f);      // mehr hat der Verpächter nicht dabei
  f.preis = teurer(z, f); f.mal = D_.mal; f.n++; f.blinde++; if (!f.sprung) f.schritt = naechster(k, P); if (!umsonst) f.stau = R3(f.stau + (D_.stoss / f.nerven) * laune(k, f));
  f.dauer = R3(Math.max(P.kuerzest, f.dauer * P.schneller)); delete f.lehre; k.neu('gaeste/' + g.id); if (f.rechnung) postenDazu(k, g, f.preis - alt); k.ereignis('klack', { g: g.id, wer, n: f.n, preis: f.preis, schreck: Math.round(f.schreck), umsonst: !!umsonst, blind: true });
  k.sagt(g, k.wahl(f.rechnung ? L.rattert : g.wirt ? L.wirtHoert : L.hoert[Math.min(L.hoert.length, f.blinde) - 1]), 2.6);
}
/** Was auf ihn wartet, wenn jetzt noch einmal jemand «Teurer!» sagt. Danach färbt sich der Zettel (droht in feilschen.js): Er selbst sieht die Farbe nicht, aber wer ruft, will wissen, wann es zu viel wird */
export const drohtBlind = (z, f) => f.schreck + (f.stau + druck(z, f).stoss) * (1 - zahlen(z).abschlag);
/** Ein Gast steht vor seinem Teller und sieht nichts, oder er wischt sich eben die Augen frei. Die Kueche tut so lange nichts anderes mit ihm (feilSchritt) */
export function schaumSchritt(k, g) {
  const z = k.z, f = g.feil, t = z.t; if (f.sieht) { if (t >= f.sieht) siehtPreis(k, g); return; } if (g.blind > t) return tasten(k, g);
  // Der Schaum rutscht herunter, die Augen gehen auf, der Blick geht zum Zettel. Was er davon hält, weiss noch niemand
  const S = zahlen(z).sieht, u = wucht(f.preis, datenVon(z.ort).FEILSCHEN), dauer = f.blinde ? zwischen(S.sonst, u) : S.harmlos; Object.assign(f, { sieht: R3(t + dauer), am: R3(t + dauer), halt: R3(t + 9), tastet: false }); k.neu('gaeste/' + g.id); k.ereignis('schaumweg', { g: g.id, n: f.blinde, vorher: f.vorher, preis: f.preis, u: R3(u), dauer: R3(dauer) });
}
/** Er hat es gelesen. Entweder: «Fünfundvierzig?! … Na gut.» Oder er kommt nicht einmal bis zum Ende der Zahl */
function siehtPreis(k, g) {
  const z = k.z, D = datenVon(z.ort), P = D.FEILSCHEN, L = D.LOESCHER, f = g.feil, t = z.t, n = f.blinde, stau = f.stau; Object.assign(f, { sieht: 0, blinde: 0, stau: 0, halt: 0 }); k.neu('gaeste/' + g.id);
  if (!n) { f.seit = R3(t + 0.2 - f.arm * f.dauer); return k.sagt(g, k.wahl(L.harmlos), 2); }
  const zahl = trenn(zahlwort(f.preis)); f.schreck = R3(f.schreck + stau * (1 - L.abschlag)); f.am = R3(t);
  if (f.schreck >= 100) { const u = wucht(f.preis, P); Object.assign(f, { traum: 1, war: f.preis, faellt: R3(t + L.kippt) }); k.sagt(g, gross(zahl.slice(0, Math.max(3, Math.ceil(zahl.length * 0.56)))) + ' …', 1.3); k.ereignis('stille', { g: g.id, u: R3(u), dauer: L.kippt, preis: f.preis, schaum: true }); return; }
  k.ereignis('schaumpreis', { g: g.id, n, preis: f.preis, vorher: f.vorher }); if (f.preis >= f.tasche) { verkauft(k, g); return k.sagt(g, k.wahl(P.wirt.alles), 4); }
  f.schreck = R3(f.schreck * L.gefasst); f.seit = R3(t + L.nochmal); k.sagt(g, k.wahl(gesicht(g.figur, P) === 'stein' ? L.steinGut : L.naGut).replace('{zahl}', gross(zahl)).replace('{vorher}', trenn(zahlwort(f.vorher))), 3);
}
/** Etwas anderes haut ihn um, während er noch nichts sieht (der Hummer lässt seine Nase los): Dann ist es damit vorbei, und was er blind gehört hat, hält er für einen Traum. Sonst käme der Schreck, der auf ihn wartet, nach dem Wecken noch einmal */
export function blindUm(f) { if (f.blinde) Object.assign(f, { traum: 1, war: f.preis }); if (f.tastet || f.sieht) Object.assign(f, { tastet: false, stau: 0, blinde: 0, sieht: 0, halt: 0 }); }
/** Wen der ganze Preis auf einmal umgehauen hat, der weiss nichts mehr davon, bevor ihn jemand wecken kann (traum in FEILSCHEN): Er hält ihn für einen Traum. Sonst wäre einschäumen, umhauen und wecken das beste Geschäft im Haus */
function traum(k, g) {
  const z = k.z, f = g.feil; if (f.traum === 1) { if (!f.auf) return; if (f.rechnung) rechnungVergessen(k, g); f.traum = 2; k.neu('gaeste/' + g.id); return; }
  if (f.auf) return; if (f.rechnung) k.ereignis('vergessen', { g: g.id }); k.sagt(g, k.wahl(zahlen(z).traum).replace('{n}', franken(f.war)), 3.2); delete f.traum; delete f.war; k.neu('gaeste/' + g.id);
}
const trenn = (w) => w.replace(/(hundert|tausend)(?=.{5})/g, '$1\u00AD');      // Hier darf die Zeile umbrechen: Dreihundertsiebenundzwanzig passt in keine Sprechblase
const gross = (w) => w[0].toUpperCase() + w.slice(1), EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], ZEHNER = ['', '', 'zwanzig', 'dreissig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const kleiner = (n) => (n < 20 ? EINER[n] : (n % 10 ? EINER[n % 10] + 'und' : '') + ZEHNER[Math.floor(n / 10)]), hundert = (n) => (n < 100 ? '' : (n < 200 ? '' : EINER[Math.floor(n / 100)]) + 'hundert') + kleiner(n % 100);
/** 45 → fünfundvierzig. Gelesen erschrickt man mehr als bei einer Ziffer */
export function zahlwort(n) { n = Math.max(0, Math.round(n)); const t = Math.floor(n / 1000), w = (t ? (t === 1 ? '' : hundert(t % 1000)) + 'tausend' : '') + hundert(n % 1000); return !w ? 'null' : w.endsWith('ein') ? w + 's' : w; }

// ---------- Schaum auf dem Teller ----------
/** So viel teurer macht ihn der Schaum, wenn er eine Spezialität ist */
export const schaumMal = (z, t) => (t?.espuma ? zahlen(z).teller.mal : 1);
/** Wie das auf dem Zettel heisst */
export const schaumName = (z) => zahlen(z).teller.name;
const vorEinem = (k, g) => (k.deckt[g.id] ||= { dunkel: false, ab: 0 });
/** Der Berg wächst, solange jemand darauf hält. Auf einer Flamme macht es «pfff», und der Hummer schüttelt sich */
function tellerSchaeumen(k, o, dt, takt) {
  const z = k.z, L = zahlen(z), T = L.teller, t = o.teller, g = o.vor, vor = t.schaum || 0; t.schaum = R4(Math.min(1, vor + dt / T.voll)); k.schaeumt = true; if (takt || !vor) nurDas(k, o.neu, o.dann + '/schaum');
  if (k.flamme && (g ? feilGast(z, k.flamme.id) === g : o.neu === 'gef/' + k.flamme.id)) { flammeAus(k); k.ereignis('zischt', { wo: o.neu }); }
  if (t.krebs && !(k.krebsNass > z.t)) { k.krebsNass = z.t + 1.6; t.krebs.ab = Math.max(t.krebs.ab, R3(z.t + 1.2)); k.ereignis('krebsSchaum', { wo: o.neu, g: g?.id }); }
  if (!g?.feil) return; vorEinem(k, g); if (t.espuma || g.feil.frage || g.feil.kind || vor >= T.klecks[0] || t.schaum < T.klecks[0]) return;
  t.espuma = true; feilRechnen(k, g); if (!(g.blind > z.t) && !g.feil.sieht && !g.feil.niest) k.sagt(g, k.wahl(L.sahne), 2.2);
}
/** Der Teller kommt (servieren). Sieht der Gast gerade nichts, nimmt er, was da ist, ausser es ist gar nichts da: Das merkt er beim Tasten. Rohes und Fehlendes drückt den Preis (nichtGesehen). Sonst zählt, was aus dem Schaum herausschaut, und ein ordentlicher Klecks ist eine Spezialität */
export function schaumMakel(k, g, t, dunkel) {
  const z = k.z, L = zahlen(z), T = L.teller, blind = g.blind > z.t && t.teile?.length > 0; if (t.espuma && !(t.schaum > 0)) delete t.espuma;
  if (blind) { if (g.makel.zumutung) g.mist = true; k.sagt(g, k.wahl(L.biss[nichtGesehen(k, g)] || L.fluffig), 3); }
  if (!(t.schaum > 0)) return; k.schaeumt = true; Object.assign(vorEinem(k, g), { dunkel: !!dunkel, ab: z.t + T.schaut });
  if (t.schaum >= T.klecks[0] && t.schaum <= T.klecks[1] && !g.makel.some((m) => m.art === 'schaum')) { t.espuma = true; if (!blind && !g.makel.some((m) => m.sichtbar && !m.verziehen)) k.sagt(g, k.wahl(L.sahne), 2.4); }
}
/** Der Schaum fällt zusammen, überall gleich schnell. Wer einen Teller anrichtet, wischt ihn weg (das dauert einen Augenblick, und so lange sieht er nichts vom Teller), und wer davon isst, schmeckt es */
function faellt(k, dt) {
  const z = k.z, T = zahlen(z).teller, takt = k.uhr - k.schaumTakt > 0.35; let n = 0; if (takt) k.schaumTakt = k.uhr;
  for (const o of alleTeller(k)) {
    const t = o.teller; if (!(t.schaum > 0)) continue; n++; t.schaum = R4(Math.max(0, t.schaum - dt / (o.wer ? T.wischt : T.faellt))); if (!t.schaum) delete t.schaum; if (o.neu && (takt || !t.schaum)) nurDas(k, o.neu, o.dann + '/schaum');
    if (o.gast?.zustand === 'isst' && t.schaum > 0.05 && k.seife[o.gast.id] !== 0) { const ab = (k.seife[o.gast.id] ||= z.t + T.seife); if (z.t >= ab) { k.seife[o.gast.id] = 0; k.sagt(o.gast, k.wahl(zahlen(z).seifeSagt), 3); } }
  }
  k.schaeumt = n > 0;
}
/** Wer vor einem Teller mit Schaum steht, schaut immer wieder hin. Kommt etwas zum Vorschein, fragt er danach, einmal. Und verschwindet, wonach er eben fragt, unter dem Schaum, hat er es sich wohl eingebildet */
function nachsehen(k) {
  const z = k.z, L = zahlen(z);
  for (const id in k.deckt) {
    const C = k.deckt[id], g = z.gaeste[id], f = g?.feil, t = g?.teller; if (!f || !t) { delete k.deckt[id]; continue; } if (z.t < C.ab) continue; C.ab = z.t + L.teller.schaut;
    if (g.blind > z.t || f.tastet || f.sieht || f.faellt || f.liegt || f.auf || f.niest || f.kind || f.gebannt !== undefined || t.krebs || g.entsetzt || g.mist) continue;
    const jetzt = makel(t, g, C.dunkel), frage = Object.keys(k.fragen).find((s) => k.fragen[s].gast === g.id); if (!(t.schaum > 0)) delete k.deckt[id];
    if (f.frage) {
      const art = k.fragen[frage]?.art, da = (a) => jetzt.some((x) => x.art === a && x.sichtbar); if (!art || da(art)) continue; const wolke = g.makel.findIndex((m) => m.art === 'schaum'); if (wolke >= 0 && !da('schaum')) g.makel.splice(wolke, 1);
      for (const m of g.makel) if (!da(m.art)) m.sichtbar = false; delete k.fragen[frage]; k.senden(frage, { t: 'frageWeg', g: g.id }); verglichen(k, g); f.frage = false; f.seit = R3(z.t + 0.5); feilRechnen(k, g); k.sagt(g, k.wahl(art === 'schaum' ? L.harmlos : L.weg), 2.6); continue;
    }
    if (g.gemerkt) continue; const neu = jetzt.filter((m) => m.sichtbar && m.art !== 'wunsch' && !g.makel.some((x) => x.art === m.art && (x.sichtbar || x.verziehen))); if (neu.length) vorschein(k, g, neu);
  }
}
/** «Moment. Ist das … Kohle?» Er stellt die Frage, die er sonst gleich am Anfang gestellt hätte (nachfragen in kueche.js). Antworten soll, wer serviert hat, und hat der keine Zeit, wer am nächsten steht */
function vorschein(k, g, neu) {
  const z = k.z, f = g.feil, st = platte(g), frei = (s) => s?.da && !s.mini && !k.fragen[s.id], s = frei(z.sp[g.kellner]) ? z.sp[g.kellner] : k.koeche.filter(frei).sort((a, b) => (a.raum !== st.raum) - (b.raum !== st.raum) || weit(a, st) - weit(b, st))[0]; if (!s) return;
  g.gemerkt = true; delete g.makel.zumutung; for (const m of neu) { const da = g.makel.find((x) => x.art === m.art); if (da) Object.assign(da, m); else g.makel.push({ ...m }); }
  f.frage = true; f.halt = 0; feilRechnen(k, g); k.ereignis('vorschein', { g: g.id, art: neu[0].art }); k.nachfragen(g, s, neu, k.wahl(zahlen(z).moment));
}

// ---------- Jedes Bild ----------
/** Solange niemand spritzt und nirgends Schaum ist, geschieht hier nichts */
export function loescherSchritt(k, dt) {
  const z = k.z; for (const id in k.strahl) { spritzt(k, z.sp[id], k.strahl[id], dt); if (!unfug(z)) return; }
  if (k.schaeumt) faellt(k, dt); for (const _ in k.deckt) { nachsehen(k); break; } for (const g of Object.values(z.gaeste)) if (g.feil?.traum && !g.feil.faellt && !g.feil.liegt) traum(k, g);
  // Aufpassen, dass er nie verloren geht: Wer nicht mehr da ist, hat ihn zurückgehängt, und wo er nirgends ist, hängt er an der Wand
  for (const s of Object.values(z.sp)) if (!s.da && s.hand?.art === 'loescher') { s.hand = null; k.neu('sp/' + s.id); }
  const hat = Object.values(z.sp).some((s) => s.hand?.art === 'loescher'); if (!z.geraete.loescher && !hat && !k.fluege.some((f) => f.ding.art === 'loescher') && !Object.values(z.boden).some((b) => b.ding.art === 'loescher')) { z.geraete.loescher = true; k.neu('geraete'); }
  const T = z.tank, haengt = z.geraete.loescher && !hat; if (haengt === (T.an !== null)) return; Object.assign(T, { n: R4(tank(z)), an: haengt ? R3(z.t) : null }); k.neu('tank');
}
/** Vor der Schicht: Er hängt voll an der Wand. Am Ende der Schicht (ende) spritzt nur niemand mehr */
export function loescherAufraeumen(k, ende) {
  const z = k.z; k.strahl = {}; for (const s of Object.values(z.sp)) if ((s.strahl ?? null) !== null) s.strahl = null; if (ende) return;
  z.tank = { n: 1, an: 0 }; Object.assign(k, { deckt: {}, seife: {}, schaeumt: false, schaumTakt: 0, krebsNass: 0, baerte: { n: 0, koch: '' } }); k.neu('tank');
}
/** Die Schlagzeile, wenn genug Gäste gleichzeitig einen Bart hatten, oder null */
export function schaumZeile(k) { const L = zahlen(k.z), T = k.baerte; return !(T?.n >= L.zeileAb) || k.r() > 0.7 ? null : k.wahl(L.zeilen)({ ...T, brand: k.zahlen.braende }); }
