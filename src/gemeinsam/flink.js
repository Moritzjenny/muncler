// Die Handgriffe in der Küche: weniger laufen und tragen, aber gekocht wird von Hand.
//
// Mehrere Kartoffeln auf einmal nehmen, eine Portion samt Teller vom Herd holen, Beilagen im Vorbeigehen: Das geht mit einem Druck. Schneiden, braten, rühren, anrichten, schöpfen
// und abwaschen sind Minispiele mit echter Physik, denn genau das ist lustig (handarbeit). Mit regeln.flink ginge auch das mit einem Druck («ZACK!»), und das Minispiel wäre der
// zweite Knopf («Von Hand …»). Das ist nirgends an. Hier steht beides: was man gerade drücken kann (flinkAktionen, flinkPass: reine Funktionen über den Zustand, im Browser
// und auf dem Server), und was dann geschieht (flinkTun, flinkSchritt; k ist die Küche). Die Zahlen dazu: GRIFF, ZACK und FLINK in daten.js.
import { STATIONEN, PLAN } from './grundriss.js';
import { ZUTATEN, GERICHTE, GAR, ZACK, FLINK, WUNSCH } from './daten.js';
import { koerper, drehe, drehMal, drehungUm, dreheZurueck, braunVon, neuesStueck, strahl, tiefe, flach, zuGross, massstab, SORTEN, MAX_SCHNITTE, N_TEILER, D_TEILER } from './form.js';
import { MAX_TEILE, TELLER_TEILE, PORTION, REICHWEITE, istGanz, passt, passtAuf, hatGeraet, spuelerFrei, steht, abstand, kelleDrin } from './aktionen.js';
import { planen, bratStand, istGar, vorstufe, herdFrei } from './hinweis.js';
import { rezept, pruefe } from './wuensche.js';
import { fachMitte } from './tablett.js';
import { festBelegt } from './fest.js';
import { regeln, datenVon } from './orte/index.js';

const R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000, A = (a, text) => ({ a, text });
const von = (l, z) => l.filter((t) => t.z === z), sorten = (l) => [...new Set(l.map((t) => t.z))], menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0), braunst = (t) => Math.max(...t.b), heil = (t) => t.s.length === 0;
export const leererTeller = () => ({ art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] });

// ---------- Der Griff in den Vorrat ----------
/** So viele Stücke greift man hier auf einmal (ZUTATEN.hand, oder was der Ort will: GRIFF) */
export const griff = (z, x) => { const n = datenVon(z.ort).GRIFF[x] ?? ZUTATEN[x].hand ?? 1; return regeln(z.ort).flink || ZUTATEN[x].portion ? n : Math.min(n, 2); };      // von Hand geschnitten haben mehr als zwei auf dem Brett keinen Platz (MAX_TEILE)

// ---------- ZACK ----------
const teilungen = new Map();
/** So teilt ein Hieb ein ganzes Stück: für jedes Teil die Liste seiner Schnitte (st.s). Alle Kartoffeln einer Sorte zerfallen gleich, darum teilen sich ihre Stäbe Körper und Netz. null: Das hackt man nicht */
export function teilung(z, v) {
  const name = z + v; if (teilungen.has(name)) return teilungen.get(name); const k = koerper({ z, v, s: [] }), weit = [0, 1, 2].map((a) => k.max[a] - k.min[a]); let W = ZACK[z] && ['x', 'y', 'z'].map((a) => ZACK[z][a] || []);
  if (!W && ZUTATEN[z].kram) {      // was in keinem Rezept steht (proben/): der Länge nach in Streifen von höchstens 5 cm. Sind das weniger als drei, dann in Scheiben
    const lang = weit.indexOf(Math.max(...weit)), n = weit.map((w, a) => (a === lang ? 1 : Math.max(1, Math.min(3, Math.ceil(w / 0.05 - 0.2))))); if (n[0] * n[1] * n[2] < 3) n[lang] = 4; W = n.map((m) => Array.from({ length: m - 1 }, (_, i) => (i + 1) / m));
  }
  if (!W) { teilungen.set(name, null); return null; }
  const l = [], grenzen = W.map((f, a) => [null, ...f.map((x) => Math.round((k.min[a] + weit[a] * x) * D_TEILER)), null]), ebene = (a, s, d) => [0, 1, 2].map((i) => (i === a ? s * N_TEILER : 0)).concat(s * d || 0);
  for (let x = 0; x <= W[0].length; x++) for (let y = 0; y <= W[1].length; y++) for (let u = 0; u <= W[2].length; u++) { const s = []; [x, y, u].forEach((i, a) => { const [d, e] = [grenzen[a][i], grenzen[a][i + 1]]; if (d !== null) s.push(...ebene(a, -1, d)); if (e !== null) s.push(...ebene(a, 1, e)); }); const K = koerper({ z, v, s }); if (K.anteil > 0.02) { K.oft = true; l.push(s); } }
  teilungen.set(name, l); return l;
}
/** Quer zur längsten Seite mitten entzwei: die Schnitte beider Hälften */
function haelften(t) { const k = koerper(t), weit = [0, 1, 2].map((a) => k.max[a] - k.min[a]), a = weit.indexOf(Math.max(...weit)), d = Math.round(k.mitte[a] * D_TEILER); return [1, -1].map((s) => [...t.s, ...[0, 1, 2].map((i) => (i === a ? s * N_TEILER : 0)), s * d || 0]); }
/** Was ein Hieb hier braucht, im Voraus gerechnet: je Zutat und Sorte ein Stück Arbeit (es kostet beim ersten Mal mehrere Millisekunden, und mitten im Spiel stünde so lange das Bild). fn(z, v, teile): was man damit gleich noch vorbereitet */
export const vorrechnen = (fn = () => {}) => Object.keys(ZACK).flatMap((z) => Array.from({ length: SORTEN[z] || 1 }, (_, v) => () => fn(z, v, teilung(z, v))));
const hackbar = (t) => (ZACK[t.z] || ZUTATEN[t.z].kram ? (heil(t) ? !!teilung(t.z, t.v) : koerper(t).anteil >= 0.06 && t.s.length / 4 < MAX_SCHNITTE) : false);
/**
 * Ein Hieb: Alles Ganze zerfällt in passende Stücke. Ist nichts Ganzes mehr dabei, halbiert er jedes Stück, die grössten zuerst. Mehr als MAX_TEILE
 * werden es nie: Was darüber ginge, bleibt, wie es ist. nr(): die nächste freie Nummer. Ergebnis: { teile, schnitte: so oft ging die Klinge durch }
 */
export function hieb(l, nr) {
  const ganz = l.some((t) => heil(t) && hackbar(t)), teile = []; let n = l.length, schnitte = 0;
  for (const t of ganz ? l : l.slice().sort((a, b) => koerper(b).anteil - koerper(a).anteil)) {
    const s = !hackbar(t) || (ganz && !heil(t)) ? null : ganz ? teilung(t.z, t.v) : haelften(t); if (!s || n + s.length - 1 > MAX_TEILE) { teile.push(t); continue; }
    n += s.length - 1; schnitte += ganz ? Object.values(ZACK[t.z] || { x: [0, 0, 0] }).reduce((a, w) => a + w.length, 0) : 1; for (const x of s) teile.push({ ...t, i: nr(), s: [...x], b: [...t.b], p: [...t.p], q: [...t.q] });
  }
  return { teile, schnitte };
}
/** Ist das, was der Plan aus diesem Haufen nimmt, noch zu grob dafür? (Tatar, «fein geschnitten») */
/** Ist auf diesem Brett noch Platz, um von Hand zu schneiden? Jeder Schnitt gibt ein Stück mehr, und mehr als MAX_TEILE haben nicht Platz. neu: was erst noch dazukommt */
export const schnittplatz = (z, id, neu = 0) => regeln(z.ort).flink || z.gef[id].teile.length + neu < MAX_TEILE - 3;
const zuGrob = (plan, wo, wer) => plan().best.some((b) => b.offen.some((o) => o.q?.wo === wo && (wo !== 'hand' || o.q.wer === wer) && zuGross(o.l, o.teil)));

// ---------- Portionen ----------
/** Ist dieser Teil des Rezepts auf dem Teller? */
export const hat = (t, teil) => menge(von(t.teile, teil.z)) >= 0.35;
/** Reicht dieser Haufen noch für eine Portion? (vor: für eine ganze Rösti) */
export const reicht = (l, teil) => (ZUTATEN[teil.z].portion ? l.length >= ZUTATEN[teil.z].portion * 0.6 : menge(l) >= (ZUTATEN[teil.vor]?.aus.menge || 0.35));
/** Ist dieses Stück so weit, dass es für diesen Teil des Rezepts auf den Teller darf? heiss: Es brät noch, dann soll es auch golden sein. Schwarzes darf immer: dafür gibt es Sauce. Eine Vorstufe (rohe Kartoffel für die Rösti) nie */
export const soweit = (t, teil, heiss) => !teil.vor && (teil.art === 'roh' ? !zuGross([t], teil) : (istGar(t, teil.art) && (!heiss || t.z === 'spiegelei' || braunst(t) > GAR.wenden)) || braunst(t) > 1.3);
/** Genau eine Portion aus diesem Haufen: so viele Stücke, wie das Rezept verlangt, aber nie ein kümmerliches Häufchen. Zuerst, was gar ist, das Braunste davon; was noch einmal unters Messer müsste, zuletzt. Bleibt danach zu wenig für den Nächsten, kommt der Rest mit (noch: Auf den wartet schon jemand, und für ihn reicht er) */
export function eine(l, teil, noch) {
  const rang = (t) => (soweit(t, teil) ? (braunst(t) > GAR.eilt ? 1 : 0) : 2), da = von(l, teil.z).map((t) => ({ t, m: koerper(t).anteil, r: rang(t), b: braunst(t), g: zuGross([t], teil) })), n = ZUTATEN[teil.z].portion, viele = teil.stuecke > 1, aus = [];
  da.sort((a, b) => a.r - b.r || (viele ? a.g - b.g : b.m - a.m) || b.b - a.b); if (n) return da.slice(0, n).map((x) => x.t);
  const genug = teil.vor ? ZUTATEN[teil.vor].aus.menge || 0.85 : FLINK.menge; let m = 0; for (const x of da) { if (viele ? (aus.length >= teil.stuecke && m >= genug) || m >= 0.98 : m >= 0.85) break; aus.push(x); m += x.m; }
  const rest = da.slice(aus.length); if (viele && rest.length && da.length <= PORTION && !(noch && reicht(rest.map((x) => x.t), teil)) && rest.reduce((a, x) => a + x.m, 0) < m * FLINK.krumen && rest.every((x) => x.r === aus[0].r)) aus.push(...rest); return aus.map((x) => x.t);
}
/**
 * Für wen ist eine Portion von hier? l: was dort liegt, t: der Teller, auf den sie soll (null: ein neuer). Gehört der Teller schon zu einer Bestellung, zählt nur
 * die. Sonst zuerst, wer damit etwas Gares bekommt, dann, wer damit alles hat, dann, wer am längsten wartet. Wartet niemand darauf, gilt die Karte.
 * Ergebnis: { g, r, teile: die Stücke, roh: Davon ist etwas noch nicht so weit, ganz: Dann ist alles auf dem Teller }, oder null
 */
export function portionFuer(z, plan, t, l, id) {
  const art = STATIONEN[id]?.art, herd = ['pfanne', 'topf', 'fritteuse'].includes(art), heiss = herd && art !== 'topf' && z.gef[id].hitze > 0, leer = !t?.teile.length;
  const wo = art === 'pass' ? 'hand' : id, holen = (g, r, b) => {
    const teile = [], ohne = []; let nochRoh = false;
    for (const teil of r.teile) { if (!leer && hat(t, teil)) continue; const seins = b?.offen.find((o) => o.teil.z === teil.z && o.q?.wo === wo && o.l.length && o.l.every((x) => l.includes(x)))?.l, p = herd && (art === 'topf') !== (teil.art === 'gekocht') ? [] : seins || eine(l, teil), gut = p.length > 0 && p.every((x) => soweit(x, teil, heiss)); if (!p.length || (!gut && (!herd || b?.offen.some((o) => o.teil.z === teil.z && o.q && o.q.wo !== wo)))) { ohne.push(teil); continue; } teile.push(...p); if (!gut) nochRoh = true; }
    const eilig = nochRoh && heiss ? teile.filter((x) => soweit(x, r.teile.find((teil) => teil.z === x.z), true)) : []; if (eilig.some((x) => braunst(x) > GAR.eilt)) return { g, r, teile: eilig, roh: false, ganz: false };      // Eines davon wird gleich schwarz: Das wartet nicht auf den Rest
    return teile.length ? { g, r, teile, roh: nochRoh, ganz: ohne.every((teil) => ZUTATEN[teil.z].fertig) } : null;
  };
  const sein = leer ? null : plan.best.find((b) => b.teller?.t === t), wer = leer ? plan.best.filter((b) => !b.teller || b.teller.t === t) : sein ? [sein] : [], best = wer.map((b) => holen(b.g, b.r, b)).filter(Boolean).sort((a, b) => a.roh - b.roh || b.ganz - a.ganz)[0]; if (best || sein) return best || null;
  return z.karte.map((x) => GERICHTE[x]).filter((r) => r && !r.caquelon && (leer || t.teile.every((x) => r.teile.some((y) => y.z === x.z)))).map((r) => holen(null, r)).filter(Boolean).sort((a, b) => a.roh - b.roh || b.ganz - a.ganz || a.r.teile.length - b.r.teile.length)[0] || null;
}
/** Steht das nebeneinander, so dass man vom selben Fleck aus beides erreicht? */
const daneben = (a, b) => { const [p, q] = [STATIONEN[a], STATIONEN[b]]; return a !== b && !!p && !!q && p.raum === q.raum && Math.hypot(p.x - q.x, p.z - q.z) <= FLINK.daneben[p.art === 'tisch' ? 1 : 0]; };
/**
 * Wer bei id die Portion p auf seinen Teller t nimmt, nimmt gleich mit, was für dieselbe Bestellung daneben fertig ist: die Pommes aus der Fritteuse neben der Pfanne, das
 * Spiegelei aus der zweiten Pfanne, das Bürli aus der Schale. Apfelmus nicht: Da muss man sagen, wohin. Ergebnis: [{ id, teile }], aus einer Schale [{ id, zutat }]
 */
function dazuVon(z, plan, p, t, id, wer) {
  const b = p?.g && !p.roh && STATIONEN[id].art !== 'pass' && plan.best.find((x) => x.g === p.g); if (!b) return [];
  return b.r.teile.flatMap((teil) => {
    if (p.teile.some((x) => x.z === teil.z) || (t && hat(t, teil))) return []; const o = b.offen.find((x) => x.teil.z === teil.z), wo = o?.q?.wo, schale = PLAN.VORRAT[teil.z];
    if (wo) return wo !== 'hand' && daneben(id, wo) && (!z.gef[wo].wer || z.gef[wo].wer === wer) && !(z.gef[wo].feuer > 0) && o.l.every((x) => soweit(x, teil, 'glut' in z.gef[wo] && z.gef[wo].hitze > 0)) ? [{ id: wo, teile: o.l }] : [];
    return ZUTATEN[teil.z].fertig && teil.z !== 'apfelmus' && STATIONEN[schale]?.art === 'vorrat' && steht(z, schale) && daneben(id, schale) ? [{ id: schale, zutat: teil.z }] : [];
  });
}
/** Was auf dem Knopf steht: das Gericht, wenn damit alles auf dem Teller ist (bis auf eine Beilage aus der Schale), sonst, was dazukommt. null: Es kommt nur, was hier liegt */
const zusammen = (p, mit, t) => { if (!mit.length) return null; const neu = [...sorten(p.teile), ...mit.map((m) => m.zutat || m.teile[0].z)]; return p.r.teile.every((teil) => neu.includes(teil.z) || ZUTATEN[teil.z].fertig || (t && hat(t, teil))) ? p.r.name : neu.map((x) => ZUTATEN[x].name).join(' und '); };
/** Welches Gericht wird das? Danach richtet sich, wo auf dem Teller was liegt */
export const wasWird = (z, l) => { const x = sorten(l), alle = [...Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').map(rezept), ...z.karte.map((g) => GERICHTE[g])]; return alle.find((r) => r && x.every((y) => r.teile.some((t) => t.z === y))); };
/** So steht eine Zutat im Rezept, wenn man sie in die Hand nimmt: Kartoffel für eine Rösti ist deren Vorstufe */
const alsTeil = (t, x) => (ZUTATEN[t.z].aus?.z === x ? vorstufe(t) : t), aufDerKarte = (z, x, art) => z.karte.flatMap((g) => GERICHTE[g].teile).map((t) => alsTeil(t, x)).find((t) => t.z === x && (!art || t.art === art));

// ---------- Hinein in Pfanne, Topf und Fritteuse ----------
const grundflaeche = (t) => { const k = koerper(t), [a, b] = [0, 1, 2].map((i) => k.max[i] - k.min[i]).sort((x, y) => y - x); return (a * b) / massstab(t.v) ** 2; }, belegt = (l) => l.reduce((a, t) => a + grundflaeche(t), 0);
const alsKuchen = () => vorstufe({ z: 'roesti', art: 'gebraten' }), KUCHEN = 0.048;      // so viel Platz (m²) braucht eine Rösti
/** Wird aus diesen Stücken in dieser Pfanne eine Rösti? Klein geschnittene, rohe Kartoffel genügt, wenn eine Rösti auf der Karte steht */
const wirdKuchen = (z, id, l) => { const K = ZUTATEN.roesti.aus, k = von(l, K.z).filter((t) => t.k < GAR.roh); return !!regeln(z.ort).roesti && STATIONEN[id].art === 'pfanne' && k.length > 0 && !zuGross(k, K) && menge(k) >= K.menge && z.karte.some((g) => GERICHTE[g].teile.some((t) => t.z === 'roesti')); };
/**
 * Was von dem, was man trägt, mit einem Druck hineinkommt. In den Korb: so viel, wie er fasst. In die Pfanne: Portion um Portion, solange alles nebeneinander Platz
 * hat (übereinander wird nichts braun). In den Topf: für alle, die darauf warten, mindestens zwei. Was übrig ist, bleibt in der Hand; was gar in Pfanne oder Topf bleibt, wird warm gehalten
 */
export function hinein(z, plan, sp, id, l) {
  const blass = l.filter((t) => braunst(t) <= 1.3); if (blass.length) l = blass;      // Verkohltes kommt nicht mit dem Rohen zurück aufs Feuer
  const art = STATIONEN[id].art, da = z.gef[id].teile, topf = art === 'topf'; if (art === 'fritteuse') return l.slice(0, Math.max(0, datenVon(z.ort).GERAET.fritteuse.platz - da.length));
  if (wirdKuchen(z, id, l)) { const teil = alsKuchen(), aus = []; for (let n = 1, p; belegt(da) + n * KUCHEN <= FLINK.pfanne && reicht((p = l.filter((t) => !aus.includes(t))), teil); n++) aus.push(...eine(p, teil)); const uebrig = l.filter((t) => !aus.includes(t)); return aus.length && !reicht(uebrig, teil) ? l : aus; }      // was für keine weitere Rösti reicht, kommt mit hinein
  const garArt = topf ? 'gekocht' : 'gebraten', mein = (o) => o.q?.wo === 'hand' && o.q.wer === sp.id && o.teil.art === garArt, offen = plan.best.flatMap((b) => b.offen).filter(mein).map((o) => o.teil), aus = []; let rest = l;
  const spaeter = !topf ? 0 : plan.best.flatMap((b) => b.offen).filter((o) => o.teil.art === 'gekocht' && !mein(o) && o.q?.wo !== id).reduce((a, o) => a + (o.l.length || o.teil.stuecke), 0);      // Der Topf fasst nicht alles: Für das, was die anderen noch brauchen, bleibt Platz
  const passtHier = (x) => von(offen, x).length > 0 || aufDerKarte(z, x, garArt), s = sorten(l).filter(passtHier); if (!s.length) aus.push(...l);      // steht in keinem Rezept: alles hinein. Sonst nur, was hierher gehört
  for (const x of s) {
    const fuer = von(offen, x), karte = aufDerKarte(z, x, garArt);
    for (let i = 0; von(rest, x).length; i++) { const p = eine(rest, fuer[i] || fuer[0] || karte); if (i && (topf ? i >= Math.max(2, fuer.length) || da.length + aus.length + p.length + spaeter > MAX_TEILE : belegt([...da, ...aus, ...p]) > FLINK.pfanne)) break; aus.push(...p); rest = rest.filter((t) => !p.includes(t)); }
  }
  const frei = Math.max(0, MAX_TEILE - da.length); if (topf) return aus.slice(0, frei); let f = belegt(da); return aus.filter((t, i) => i < frei && ((f += grundflaeche(t)) <= FLINK.pfanne || (!i && !da.length)));
}

// ---------- Was einem Teller noch fehlt ----------
const HANDWERK = ['turm', 'abstand', 'gruen', 'see', 'herz', 'gesicht', 'monogramm', 'welle'];      // diese Wünsche gehen nur mit den Händen
/** Was auf Salat kommt, ist Dressing (essen.js malt es so) */
export const hatDressing = (teile) => !teile.some((t) => t.z === 'steak') && teile.some((t) => t.z === 'gurke' || t.z === 'tomate');
const kehrseite = (q) => drehMal(drehungUm([1, 0, 0], Math.PI), q).map(R4), verkehrt = (t) => ({ ...t, teile: t.teile.map((x) => (x.z === 'roesti' ? { ...x, q: kehrseite(x.q) } : x)) });
/** Liegt alles auf dem Teller, was der Gast bestellt hat? */
export const vollstaendig = (t, r) => r.teile.every((teil) => hat(t, teil));
/** Der letzte Schliff für einen Gast. was: ['sauce', 'salz' …] geht mit einem Druck. hand: Dieser Wunsch braucht die Hände, oder etwas Peinliches will versteckt werden */
export function fehlt(t, g) {
  const r = rezept(g); if (!r) return { was: [], hand: false }; const w = g.wunsch, was = [], zwei = t.sauce.filter((x) => x[4]).length, eins = t.sauce.length - zwei;
  if ((w === 'hell' || w === 'dunkel') && !pruefe(t, g).ok && pruefe(verkehrt(t), g).ok) was.push('drehen');
  if (w === 'beides') { if (eins < WUNSCH.beides) was.push('sauce'); if (zwei < WUNSCH.beides) was.push('sauce2'); } else if (r.sauce && w !== 'ohnesauce' && !t.sauce.length) was.push(r.tunke === 2 ? 'sauce2' : 'sauce');
  if (r.salz && t.salz < 4) was.push('salz'); if (r.kaese && w !== 'ohnekaese' && t.gruen.length < r.kaese) was.push('kaese');
  return { was, hand: !t.fertig && (HANDWERK.includes(w) || ((w === 'drauf' || w === 'daneben') && !pruefe(t, g).ok) || t.teile.some((x) => braunst(x) > GAR.verbrannt || x.d > 0.1)) };
}
/** Dasselbe für den Knopf und den Pfeil: Wer einen Teller von Hand fertig gemacht hat, darf ihn auch so servieren */
export const nochZuTun = (z, t, g) => (t.fertig && !regeln(z.ort).flink ? { was: [], hand: false } : fehlt(t, g));
/** Eine Bestellung, wie sie zu diesem Teller passt, wenn ihn noch niemand bestellt hat: das Gericht des Abends, von dem schon alles drauf ist */
const nachKarte = (z, t) => ({ gericht: z.karte.filter((x) => vollstaendig(t, GERICHTE[x])).sort((a, b) => GERICHTE[b].teile.length - GERICHTE[a].teile.length)[0] });
/** Heisst wie die Flasche am Ort: «Ketchup und Salz drauf» */
export function draufText(t, was) { const n = { sauce: PLAN.TUNKE?.name || (hatDressing(t.teile) ? 'Dressing' : PLAN.SAUCE || 'Sauce'), sauce2: PLAN.TUNKE2?.name, salz: 'Salz', kaese: PLAN.STREU?.name || 'Käse' }, l = was.map((x) => n[x]).filter(Boolean), text = l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]; return was.includes('drehen') ? (text ? `Umdrehen, ${text} drauf` : 'Rösti umdrehen') : `${text} drauf`; }
/** Will jemand, der wartet, Salz an dem, was in diesem Topf ist, und es ist noch keines drin? */
export const salzlos = (z, g) => g.salz < 4 && [...Object.values(z.gaeste).filter((x) => x.zustand === 'wartet').map((x) => x.gericht), ...z.karte].some((x) => GERICHTE[x].salz && GERICHTE[x].teile.some((t) => t.art === 'gekocht' && g.teile.some((y) => y.z === t.z)));

// ---------- Was kann man gerade drücken? ----------
const einzeln = (a, l) => { const s = sorten(l); return s.length > 1 ? s.map((z) => A(`${a}:${z}`, `Nur ${ZUTATEN[z].name}`)) : []; }, heisst = (l) => sorten(l).map((x) => ZUTATEN[x][von(l, x).length > 1 ? 'mehr' : 'name']).join(', ');
/** Mit einem Teller in der Hand vor einem Haufen: zuerst genau eine Portion, dann alles, dann nur eines davon */
function aufDenTeller(z, plan, sp, l, id) {
  const t = sp.hand; if (!l.length) return []; const p = portionFuer(z, plan(), t, l, id), mit = p ? zusammen(p, dazuVon(z, plan(), p, t, id, sp.id), t) : null, teil = p && (mit || p.teile.length < l.length) && passtAuf(t.teile, p.teile), roh = p?.roh ? ' (noch nicht gar)' : '';
  return [...(teil ? [A('portion', mit ? `${mit} auf den Teller` : `Eine Portion auf den Teller${roh}`)] : []), ...(passtAuf(t.teile, l) ? [A('auflegen', teil ? (mit ? 'Nur das von hier' : 'Alles auf den Teller') : `Auf den Teller${roh}`), ...einzeln('auflegen', l)] : [])];
}
/** Mit leeren Händen vor etwas Fertigem: ein Teller vom Stapel und gleich eine Portion darauf. null: Nichts ist so weit, oder es wartet schon jemand anders darauf */
function aufEinenTeller(z, plan, l, id, wer) {
  if (!(z.stapel > 0) || !l.length) return null; const p = portionFuer(z, plan(), null, l, id); if (!p || p.roh || !(p.g || !plan().best.some((b) => b.offen.some((o) => o.q?.wo === id)))) return null;
  const mit = zusammen(p, dazuVon(z, plan(), p, null, id, wer)); return A('tellern', `${mit ? `${mit} auf` : p.teile.length < l.length ? 'Eine Portion auf' : 'Auf'} einen ${regeln(z.ort).karton ? 'Kartonteller' : 'Teller'}`);
}
/** Vom Haufen auf dem Brett: die Portion, auf die jemand wartet (zuerst, was auf den Herd kann: Rohes nimmt man gleich mit dem Teller), sonst nach der Karte. Hat eine zweite auf dem Herd oder im Korb daneben Platz, kommt sie gleich mit. Ergebnis: { l, n } oder null: Damit weiss gerade niemand etwas anzufangen */
function vomBrett(z, plan, sp, l, id) {
  const P = plan(), hier = P.best.flatMap((b) => b.offen).filter((x) => x.q?.wo === id), frei = (i) => !z.gef[i].wer || z.gef[i].wer === sp.id, o = hier.find((x) => !x.l.every((t) => soweit(t, x.teil)) && herdFrei(z, P, frei, x.teil, x.l)) || hier[0], teil = o?.teil || sorten(l).map((x) => aufDerKarte(z, x)).find(Boolean); if (!teil) return null;
  const aus = o ? o.l : eine(l, teil), rest = l.filter((t) => !aus.includes(t) && t.k >= GAR.roh === aus[0].k >= GAR.roh), p = teil.art !== 'roh' && reicht(von(rest, teil.z), teil) ? eine(rest, teil) : []; const korb = teil.art === 'gebraten' && !ZUTATEN[teil.z].fleisch && PLAN.FRITTEUSEN.some((i) => steht(z, i) && frei(i) && z.gef[i].teile.length + aus.length + p.length <= datenVon(z.ort).GERAET.fritteuse.platz); return p.length && (teil.art === 'gekocht' || teil.vor || korb || belegt([...aus, ...p]) <= FLINK.pfanne) ? { l: [...aus, ...p], n: 2 } : { l: aus, n: 1 };
}
const wieBraun = (l) => { const b = Math.max(...l.map(braunst)); return b > GAR.verbrannt ? ' (verkohlt)' : b > GAR.eilt ? ': schnell!' : b > GAR.wenden ? ': goldbraun!' : ' (noch blass)'; };

/** Die Knöpfe an Vorrat, Brett, Pfanne, Topf, Fritteuse, Schneidemaschine und Spüle. null: Hier gilt das Übliche (aktionen.js). plan(): die Zuteilung dieses Augenblicks (planen in hinweis.js) */
export function flinkAktionen(z, sp, id, hier, g, besetzt, plan) {
  const h = sp.hand, stuecke = h?.art === 'stuecke', teller = h?.art === 'teller' && !h.dreckig, l = g?.teile;
  switch (hier.art) {
    case 'vorrat': {
      const x = hier.zutat, Z = ZUTATEN[x]; if (Z.sack) return null; if (h && teller && Z.fertig && !Z.kram) return !passtAuf(h.teile, [x]) ? [] : x === 'apfelmus' ? [A('auflegen:daneben', `${Z.name} daneben`), A('auflegen:drauf', `${Z.name} obendrauf`)] : [A('auflegen', `${Z.name} auf den Teller`)];      // Apfelmus isst jeder anders: Wohin es kommt, entscheidet, wer es hinlegt
      if (h) return istGanz(h) && h.teile[0].z === x ? [A('zurueck', 'Zurücklegen')] : []; const n = griff(z, x); if (Z.portion) return [A('nehmen', `Eine Handvoll ${Z.mehr} nehmen`)]; if (n < 2) return [A('nehmen', `${Z.name} nehmen`)];
      return [A('nehmen', `${n} ${Z.mehr} nehmen`), A('nehmen:1', `Nur ${Z.ein}`)];
    }
    case 'brett': {
      if (besetzt) return []; const mehr = (t) => t.length < MAX_TEILE || t.some(heil), zack = (t, soll) => { const ganz = t.filter((x) => heil(x) && hackbar(x)); return A('zack', ganz.length ? `ZACK! ${heisst(ganz)} schneiden` : soll ? 'ZACK! Feiner schneiden' : 'ZACK! Noch feiner schneiden'); };
      const soll = (t, wo) => t.some(hackbar) && mehr(t) && (t.some((x) => heil(x) && hackbar(x) && !ZUTATEN[x.z].fleisch) || zuGrob(plan, wo, sp.id));      // Das gehört zerlegt. Fleisch bleibt ganz, ausser jemand will Tatar
      if (!h) {
        if (!l.length) return []; const s = sorten(l).length > 1, nehmen = A('nehmen', s ? 'Alles nehmen' : 'Nehmen'), hand = A('mini', 'Von Hand schneiden'), rest = einzeln('nehmen', l), kann = l.some(hackbar) && mehr(l);
        const auf = aufEinenTeller(z, plan, l, id, sp.id); if (soll(l, id)) return [zack(l, true), ...(auf ? [auf] : []), nehmen, hand, ...rest]; const p = !auf && !l.some(heil) && vomBrett(z, plan, sp, l, id), teil = p && p.l.length < l.length;
        return [...(auf ? [auf] : []), ...(teil ? [A('holen', p.n > 1 ? 'Zwei Portionen nehmen' : 'Eine Portion nehmen')] : []), A('nehmen', teil || s ? 'Alles nehmen' : 'Nehmen'), ...(s ? rest : []), ...(kann ? [zack(l)] : []), hand];
      }
      if (stuecke) {
        const auf = z.stapel > 0 && !h.teile.some(heil) && passt(l, h.teile) ? portionFuer(z, plan(), null, [...h.teile, ...l], id) : null; if (auf?.g && auf.ganz && !auf.roh) return [A('tellern', auf.teile.length < h.teile.length + l.length ? 'Teller her, eine Portion drauf' : 'Teller her und drauf'), A('ablegen', 'Aufs Brett')];      // Rohes ist nach dem Hieb fertig: Was nicht auf den Teller gehört, bleibt auf dem Brett
        const kann = h.teile.some(hackbar) && mehr(h.teile), ab = passt(l, h.teile) ? [A('ablegen', 'Aufs Brett')] : [], hand = ab.length && schnittplatz(z, id, h.teile.length) ? [A('hand', 'Von Hand schneiden')] : []; return !kann ? ab : soll(h.teile, 'hand') ? [zack(h.teile, true), ...hand, ...ab] : [...ab, zack(h.teile), ...hand]; }
      return teller ? aufDenTeller(z, plan, sp, l, id) : [];
    }
    case 'pfanne': case 'topf': {
      if (g.feuer > 0) return h?.art === 'loescher' ? [A('loeschen', 'Löschen (gedrückt halten)')] : []; if (besetzt) return [];
      const pf = hier.art === 'pfanne', rost = hier.rost, wo = rost ? 'auf den Rost' : pf ? 'in die Pfanne' : 'in den Topf';
      if (!h) {
        if (!l.length) return []; const nehmen = A('nehmen', rost ? 'Vom Rost nehmen' : 'Herausnehmen'), rest = einzeln('nehmen', l), hand = A('mini', pf ? `Von Hand ${rost ? 'grillieren' : 'braten'}` : 'Von Hand rühren');
        if (pf && l.some((t) => t.z === 'ei')) return [A('schlagen', 'Ei aufschlagen'), A('mini', 'Von Hand aufschlagen'), nehmen, ...rest]; if (pf && wirdKuchen(z, id, l)) return [A('druecken', 'Zur Rösti zusammendrücken'), hand, nehmen, ...rest];
        const gut = l.every((t) => (pf ? ['gut', 'schwarz'].includes(bratStand(t)) : istGar(t, 'gekocht'))), salz = !pf && salzlos(z, g), dreht = !pf ? [A('ruehren', salz ? 'Umrühren und salzen' : 'Umrühren')] : l.some((t) => t.z !== 'spiegelei') ? [A('wenden', 'Wenden')] : [], auf = aufEinenTeller(z, plan, l, id, sp.id), draengt = pf && l.some((t) => ['wenden', 'eilt'].includes(bratStand(t)));      // Ein Spiegelei wendet man nicht
        return gut && !salz ? [...(auf ? [auf] : []), nehmen, ...dreht, hand, ...rest] : auf && !draengt && !salz ? [auf, ...dreht, nehmen, hand, ...rest] : [...dreht, ...(auf ? [auf] : []), nehmen, hand, ...rest];
      }
      if (stuecke) { const n = hinein(z, plan(), sp, id, h.teile), teil = n.length < h.teile.length, ei = pf && n.some((t) => t.z === 'ei'), kuchen = wirdKuchen(z, id, n); if ((ei || kuchen) && !teil && !regeln(z.ort).flink) return [A('hand', ei ? 'Ei in die Pfanne schlagen' : 'Als Rösti in die Pfanne drücken')]; return n.length ? [A('ablegen', ei ? 'Ei in die Pfanne schlagen' : kuchen ? 'Als Rösti in die Pfanne drücken' : teil ? `Eine Portion ${wo}` : wo[0].toUpperCase() + wo.slice(1)), ...((ei || kuchen) && !teil ? [A('hand', ei ? 'Von Hand aufschlagen' : 'Von Hand zusammendrücken')] : []), ...(teil && passt(l, h.teile) ? [A('ablegen:alles', `Alles ${wo}`)] : [])] : []; }
      return teller ? aufDenTeller(z, plan, sp, l, id) : [];
    }
    case 'fritteuse': {      // brät von selbst, rundum gleichmässig. Wer sie vergisst, hat einen Fettbrand
      if (g.feuer > 0) return h?.art === 'loescher' ? [A('loeschen', 'Löschen (gedrückt halten)')] : [];
      if (!h) { if (!l.length) return []; const auf = aufEinenTeller(z, plan, l, id, sp.id), wie = wieBraun(l); return [...(auf ? [A('tellern', auf.text + (wie === ': schnell!' ? wie : ''))] : []), A('nehmen', `Korb leeren${wie}`), ...einzeln('nehmen', l)]; }      // wer davorsteht, verdeckt den Korb: Darum sagt der Knopf, wie weit es ist
      if (stuecke) { const n = hinein(z, null, sp, id, h.teile).length; return n ? [A('ablegen', n < h.teile.length ? `${n} Stück in die Fritteuse` : 'In die Fritteuse')] : []; } return teller ? aufDenTeller(z, plan, sp, l, id) : [];
    }
    case 'schneider': {      // schneidet alles, was man hineinlegt, in gleiche Scheiben
      if (g.laeuft > z.t) return []; if (stuecke) return !l.length && h.teile.length <= datenVon(z.ort).GERAET.schneider.platz ? [A('ablegen', 'In die Schneidemaschine')] : [];
      if (!h) { const auf = aufEinenTeller(z, plan, l, id, sp.id); return l.length ? [...(auf ? [auf] : []), A('nehmen', 'Nehmen'), ...einzeln('nehmen', l)] : []; } return teller ? aufDenTeller(z, plan, sp, l, id) : [];
    }
    case 'spuele': {
      const R = regeln(z.ort), n = g.schmutzig, wort = R.ausgabe === 'schoepftisch' ? ['Tablett', 'Tabletts'] : ['Teller', 'Teller'];
      if (h?.art === 'teller' && h.dreckig) return R.karton ? [] : [A('abstellen', spuelerFrei(z, h.anzahl || 1) ? 'In den Geschirrspüler' : besetzt ? 'Dazustellen' : R.flink ? 'In die Spüle und abwaschen' : 'In die Spüle')];      // Karton wäscht keiner ab
      if (besetzt) return []; if (sp.tut?.art === 'waschen') return h ? [] : [A('waschen', 'Schneller!')]; if (stuecke && h.teile.some((t) => t.d > 0.05)) return [A('waschen', 'Abwaschen'), ...(passt(l, h.teile) ? [A('ablegen', 'Von Hand abwaschen')] : [])]; if (h) return [];
      if (l.length) return l.some((t) => t.d > 0.05) ? [A('waschen', 'Abwaschen'), A('mini', 'Von Hand abwaschen'), A('nehmen', 'Nehmen')] : [A('nehmen', 'Nehmen')];
      return [...(g.sauber > 0 ? [A('ausraeumen', `Geschirrspüler ausräumen (${g.sauber})`)] : []), ...(n > 0 ? [A('waschen', `${n > 1 ? `${n} ${wort[1]}` : wort[0]} abwaschen`), A('mini', 'Von Hand abwaschen')] : [])];
    }
  }
  return null;
}
/**
 * Am Pass kommt vor das, was dort ohnehin geht (l, aus aktionen.js), der letzte Schliff mit einem Druck: auf dem Pass oder gleich in der Hand. Trägt man Stücke,
 * kommt genau eine Portion auf den Teller; steht dort keiner, bringt man ihn mit. Was der Gast bekommt (reichen, servieren), steht weiterhin in aktionen.js
 */
export function flinkPass(z, sp, id, l, plan) {
  const hier = STATIONEN[id], g = z.gef[id], h = sp.hand; if (hier?.art !== 'pass' || !g || sp.liegt > 0 || sp.traeger || sp.fliegt || sp.zwick > z.t || !steht(z, id) || (g.wer && g.wer !== sp.id)) return l;
  const R = regeln(z.ort); if (R.haken?.aktionen?.(z, sp, id, hier)) return l; if (R.ausgabe === 'schoepftisch') {
    if (h || !g.teller) return l; const kelle = schoepfKnopf(z, sp, id), hand = sp.tut?.art === 'schoepfen' ? [] : l.map((a) => (a.a === 'mini' ? A('mini', 'Von Hand schöpfen') : a));
    return !R.flink && !tablettVoll(z, id) ? [...kelle.filter((a) => a.a !== 'hinueber'), ...hand, ...kelle.filter((a) => a.a === 'hinueber')] : [...kelle, ...hand];      // von Hand: Fehlt noch etwas, schiebt man es nicht aus Versehen hinüber
  }
  if (h?.art === 'stuecke') {
    const p = (!istGanz(h) || ZUTATEN[h.teile[0].z].fertig) && portionFuer(z, plan(), g.teller, h.teile, id), teil = p && !p.roh && p.teile.length < h.teile.length;
    if (g.teller) return teil && passtAuf(g.teller.teile, p.teile) ? [A('portion', 'Eine Portion auf den Teller'), ...l.map((a) => (a.a === 'auflegen' ? A('auflegen', 'Alles auf den Teller') : a))] : l; return p && !p.roh && z.stapel > 0 ? [A('tellern', teil ? 'Teller her, eine Portion drauf' : 'Teller her und drauf'), ...l] : l;
  }
  const t = h ? (h.art === 'teller' && !h.dreckig ? h : null) : g.teller; if (!t?.teile.length) return l;
  const m = l.map((a) => (a.a === 'mini' ? A('mini', 'Von Hand anrichten') : a)), zuerst = (...x) => [...x.flatMap((y) => m.filter((a) => a.a === y)), ...m.filter((a) => !x.includes(a.a))], b = plan().best.find((x) => x.teller?.t === t);
  if (!b || !vollstaendig(t, b.r)) { const l = h ? m : zuerst('nehmen', 'mini'), v = !b && l.length ? fehlt(t, nachKarte(z, t)).was : []; return v.length ? [l[0], A('drauf', draufText(t, v)), ...l.slice(1)] : l; }      // Fehlt noch etwas, holt man es am schnellsten mit dem Teller in der Hand. Hat ihn noch niemand bestellt, darf man ihn auf Vorrat fertig machen
  const f = nochZuTun(z, t, b.g), selbst = !R.flink && h && (f.hand || f.was.length) && m.some((a) => a.a === 'abstellen') ? [A('hand', 'Von Hand anrichten')] : [];      // selbst: den Teller hinstellen und gleich anrichten
  return f.hand ? [...selbst, ...zuerst('mini', 'abstellen', 'nehmen')] : [...(f.was.length ? [A('drauf', draufText(t, f.was))] : []), ...selbst, ...zuerst('reichen', 'nehmen', 'abstellen').map((a) => (a.a === 'abstellen' && !f.was.length && R.ausgabe === 'glocke' ? A('abstellen', 'Auf die Ausgabe stellen') : a))];
}

// ---------- Kochen ist Handarbeit ----------
/** Was mit einem Druck ginge, obwohl es dafür ein Minispiel gibt, je Art der Station */
const EINDRUCK = { brett: ['zack'], pfanne: ['wenden', 'schlagen', 'druecken'], topf: ['ruehren'], spuele: ['waschen'], pass: ['drauf', 'schoepfen'], beleg: ['belegen'], kuchen: ['abschneiden'] };
const gross = (t) => t[0].toUpperCase() + t.slice(1), ohneHand = (t) => (t.startsWith('Von Hand ') ? gross(t.slice(9)) : t);
/** So heisst der Knopf, der das Minispiel öffnet: nach dem, was dort zu tun ist */
const handText = (hand, rasch) => (!rasch || rasch.a === 'wenden' ? ohneHand(hand.text) : rasch.a === 'drauf' ? `Anrichten: ${rasch.text}` : rasch.text.replace('ZACK! ', ''));
/** Die Knöpfe einer Station, wo von Hand gekocht wird: An der Stelle des schnellen Handgriffs steht das Minispiel, und beides gibt es nur einmal. hinweis.js führt mit HANDWEG dorthin */
export function handarbeit(z, id, l) {
  const weg = !regeln(z.ort).flink && EINDRUCK[STATIONEN[id]?.art]; if (!weg) return l;
  const rasch = l.find((a) => weg.includes(a.a)), hand = l.find((a) => a.a === 'mini' || a.a === 'hand' || a.text.startsWith('Von Hand')), neu = []; for (const a of l) { const x = weg.includes(a.a) ? hand : a; if (x && !neu.includes(x)) neu.push(x); }
  return neu.map((a) => (a === hand ? { ...a, text: handText(a, rasch) } : a));
}
/** Welcher Knopf statt des schnellen Handgriffs gemeint ist */
export const HANDWEG = { zack: ['mini', 'hand'], wenden: ['mini'], ruehren: ['mini'], schlagen: ['mini'], druecken: ['mini'], waschen: ['mini', 'ablegen'], drauf: ['mini', 'hand'], schoepfen: ['mini'], belegen: ['mini', 'hand'], abschneiden: ['mini', 'hand'], ablegen: ['hand'] };
/** Was der goldene Pfeil dazu sagt */
export const handHinweis = (z, x) => (regeln(z.ort).flink ? x.text : x.a === 'drauf' ? `Anrichten: ${x.text.replace(', am Pass', '')}` : ohneHand(x.text.replace('ZACK! ', '')));

// ---------- Anordnen, ohne Physik ----------
/** Wie hoch liegt hier etwas? (x, z im Gefäss) */
export function hoehe(l, x, z) { let h = 0; for (const t of l) { const k = koerper(t); k.weit ??= Math.max(...k.flaechen.flatMap((f) => f.p.map((p) => Math.hypot(...p)))); if (Math.hypot(x - t.p[0], z - t.p[2]) > k.weit) continue; const s = strahl(t, [x, 1, z], [0, -1, 0]); if (s && 1 - s.t > h) h = 1 - s.t; } return h; }
/** Ein Stück in der Drehung q hierhin legen (x, z: seine Mitte), auf das, was dort schon liegt (l). Liegt es ungleich auf, neigt es sich */
function lege(t, l, x, z, q) {
  const k = koerper(t), a = [0, 1, 2].map((i) => k.max[i] - k.min[i]), i = a.indexOf(Math.max(...a)), e = drehe(q, [0, 1, 2].map((j) => (j === i ? a[i] * 0.36 : 0))), da = l.length > 0, m = da ? hoehe(l, x, z) : 0, v = da ? hoehe(l, x + e[0], z + e[2]) : 0, h = da ? hoehe(l, x - e[0], z - e[2]) : 0, weit = Math.hypot(e[0], e[2]) * 2;
  if (weit > 0.03 && Math.abs(v - h) > 0.004 && m < (v + h) / 2 + 0.02) q = drehMal(drehungUm([-e[2], 0, e[0]].map((c) => (c * 2) / weit), Math.max(-0.4, Math.min(0.4, Math.atan2(v - h, weit)))), q);
  t.q = q.map(R4); const c = drehe(t.q, k.mitte), y = Math.max(m, (v + h) / 2); t.p = [R4(x - c[0]), R4(Math.max(tiefe(t), y > 0 ? y + Math.min(...a) / 2 - c[1] : 0)), R4(z - c[2])];
}
const gier = (w) => drehungUm([0, 1, 0], w);
/** Locker aufgehäuft um (x, z): jedes flach, kreuz und quer, auf dem, was schon da ist, und nicht höher als hoechst. So liegt es in der Hand und auf dem Teller; auf dem Pass rechnet der Browser mit echter Physik weiter */
export function haeufeln(neu, da = [], [x, z] = [0, 0], weit = 0.075, hoechst = 0.17) {
  const l = [...da]; neu.forEach((t, i) => { const w = i * 2.4 + 0.6, r = neu.length > 1 ? weit * Math.sqrt((i + 0.4) / neu.length) : 0; lege(t, l, x + Math.cos(w) * r, z + Math.sin(w) * r, drehMal(gier(neu.length > 1 ? i * 1.9 + 0.3 : 0), flach(t))); l.push(t); });
  const hoch = Math.max(...neu.map((t) => t.p[1])); if (hoch > hoechst) for (const t of neu) t.p[1] = R4(Math.max(tiefe(t), (t.p[1] * hoechst) / hoch));
}
const RINGE = [0, 0.05, 0.09, 0.115, 0.14, 0.165], achse = (i) => [0, 1, 2].map((j) => (j === i ? 1 : 0));
/** Der Umriss eines liegenden Stücks von oben: Mitte und die waagrechten Achsen mit ihrer halben Länge */
const umriss = (t, x, z) => { const k = koerper(t); return { x, z, a: [0, 1, 2].map((i) => { const d = drehe(t.q, achse(i)), n = Math.hypot(d[0], d[2]); return n > 0.5 ? [d[0] / n, d[2] / n, (k.max[i] - k.min[i]) / 2] : null; }).filter(Boolean) }; };
const halb = (o, dx, dz) => o.a.reduce((s, [x, z, e]) => s + Math.abs(dx * x + dz * z) * e, 0), stoesst = (p, q) => { for (const o of [p, q]) for (const [dx, dz] of o.a) if (Math.abs((p.x - q.x) * dx + (p.z - q.z) * dz) >= (halb(p, dx, dz) + halb(q, dx, dz)) * 0.94) return false; return true; };
/**
 * In die Pfanne: eines neben das andere, die grossen zuerst, so nahe an der Mitte, wie es geht. Finden grosse Stücke so keinen Platz, rückt das erste aus der Mitte,
 * und was schon drin liegt, macht Platz (es bleibt auf seiner Seite liegen). Was dann noch übrig ist, kommt obendrauf
 */
export function auslegen(neu, da = []) {
  const suche = (l, fest, ab) => {
    const da = fest.map((t) => { const m = drehe(t.q, koerper(t).mitte); return umriss(t, t.p[0] + m[0], t.p[2] + m[2]); }), wohin = new Map(); let voll = Infinity;
    for (const t of l) {
      const q0 = neu.includes(t) ? flach(t) : t.q, gross = grundflaeche(t); let gut = null; if (gross > voll * 0.9) { wohin.set(t, null); continue; }      // für eines dieser Grösse war schon kein Platz mehr
      const lagen = [0, 1.5708, 0.7854, -0.7854].map((w) => { const q = drehMal(gier(w), q0); return { q, u: umriss({ ...t, q }, 0, 0) }; });
      suche: for (const r of RINGE) { if (!wohin.size && r < ab) continue; for (let i = 0; i < (r ? 12 : 1); i++) for (const { q, u } of lagen) { const x = Math.cos(i * 0.5236) * r, z = Math.sin(i * 0.5236) * r, K = { x, z, a: u.a }; if (Math.hypot(Math.abs(x) + halb(K, 1, 0) * 0.75, Math.abs(z) + halb(K, 0, 1) * 0.75) > 0.25 || da.some((o) => stoesst(o, K))) continue; gut = { x, z, q, K }; break suche; } }
      wohin.set(t, gut); if (gut) da.push(gut.K); else voll = Math.min(voll, gross);
    }
    return { wohin, offen: [...wohin.values()].filter((x) => !x).length };
  };
  const gross = (l) => l.slice().sort((a, b) => koerper(b).volumen - koerper(a).volumen); let best = suche(gross(neu), da, 0); if (best.offen && neu.length + da.length <= 4) for (const ab of [0.115, 0.09, 0.05, 0.14]) { const v = suche(gross([...da, ...neu]), [], ab); if (v.offen < best.offen) best = v; if (!best.offen) break; }
  const l = da.filter((t) => !best.wohin.has(t)); for (const [t, o] of best.wohin) if (o) { lege(t, [], o.x, o.z, o.q); l.push(t); } for (const [t, o] of best.wohin) if (!o) { lege(t, l, 0, 0, drehMal(gier(l.length * 1.9), neu.includes(t) ? flach(t) : t.q)); l.push(t); }
}
/** Was fertig ist und warm gehalten wird, rückt rundherum an den kühlen Rand (HERD.randBraun), wenn Neues in die Pfanne kommt: Sonst wäre es schwarz, bis das andere so weit ist. Eine Rösti ist dafür zu gross */
export function anDenRand(l) {
  const weit = (t) => { const k = koerper(t); return [0, 1, 2].map((i) => k.max[i] - k.min[i]); }, klein = l.filter((t) => weit(t).sort((a, b) => b - a)[1] < 0.12), da = [];
  klein.forEach((t, i) => { const w = (i * 6.2832) / Math.max(6, klein.length), a = weit(t), d = [0, 1, 2].map((j) => drehe(t.q, [0, 1, 2].map((n) => (n === j ? a[j] : 0)))).sort((x, y) => Math.hypot(y[0], y[2]) - Math.hypot(x[0], x[2]))[0]; lege(t, da, Math.cos(w) * 0.19, Math.sin(w) * 0.19, drehMal(gier(Math.atan2(d[2], d[0]) - w - 1.5708), t.q)); da.push(t); });
}
const PLAETZE = { 1: [[0, 0]], 2: [[-0.055, 0], [0.1, 0.015]], 3: [[-0.05, -0.03], [0.1, -0.02], [0.01, 0.12]] };      // wo auf dem Teller was liegt, nach der Reihenfolge im Rezept
/**
 * Neues auf den Teller t: jeder Teil des Gerichts r an seinen Platz, Kleines als Häufchen, Zitrone und Bürli an den Rand. Was aus der Pfanne kommt, bleibt so herum
 * liegen, wie es dort lag. wohin: 'drauf' oder 'daneben' (Apfelmus)
 */
export function legeAuf(t, neu, r, wohin) {
  const G = (r?.teile || []).filter((x) => !ZUTATEN[x.z].fertig), P = PLAETZE[Math.max(1, Math.min(3, G.length))], liegt = (x) => { const k = koerper(x), a = [0, 1, 2].map((i) => k.max[i] - k.min[i]), i = a.indexOf(Math.min(...a)); return Math.abs(drehe(x.q, [0, 1, 2].map((j) => (j === i ? 1 : 0)))[1]) > 0.9; };
  for (const z of sorten(neu)) {
    const l = von(neu, z), [x0, z0] = P[Math.max(0, G.findIndex((x) => x.z === z)) % P.length];
    if (ZUTATEN[z].fertig && !ZUTATEN[z].kram) for (const x of l) {      // Beilagen aus der Schale: am Rand dorthin, wo am wenigsten liegt, oder obendrauf
      let platz = [x0, z0, 9]; if (wohin !== 'drauf') for (let j = 0; j < 16; j++) { const w = 0.7 + j * 0.3927, p = [Math.cos(w) * 0.15, Math.sin(w) * 0.15], h = hoehe(t.teile, ...p) + hoehe(t.teile, p[0] * 0.75, p[1] * 0.75) * 0.5 + hoehe(t.teile, p[0] * 1.2, p[1] * 1.2) * 0.5; if (h < platz[2] - 0.004) platz = [...p, h]; }
      lege(x, wohin === 'daneben' || (wohin !== 'drauf' && platz[2] < 0.01) ? [] : t.teile, platz[0], platz[1], drehMal(gier(wohin === 'drauf' ? 0 : 1.5708 - Math.atan2(platz[1], platz[0])), flach(x))); t.teile.push(x);
    }
    else if (l.length === 1) { lege(l[0], t.teile, x0, z0, liegt(l[0]) ? l[0].q : flach(l[0])); t.teile.push(l[0]); } else { haeufeln(l, t.teile, [x0, z0], G.length > 1 ? 0.06 : 0.075); t.teile.push(...l); }
  }
}
/** Der letzte Schliff: ein Kringel Sauce über den Haufen, Salz, Käse, und eine Rösti dreht sich um */
function schmuecke(t, was) {
  if (was.includes('drehen')) for (const x of t.teile) if (x.z === 'roesti') { x.q = kehrseite(x.q); x.p[1] = R4(tiefe(x)); }
  const haufen = sorten(t.teile).map((x) => { const l = von(t.teile, x), v = l.reduce((a, y) => a + koerper(y).volumen, 0); return { v: ZUTATEN[x].fertig ? v * 0.1 : v, p: [0, 2].map((a) => l.reduce((s, y) => s + koerper(y).volumen * (y.p[a] + drehe(y.q, koerper(y).mitte)[a]), 0) / v) }; }).sort((a, b) => b.v - a.v)[0], [x, z] = haufen?.p || [0, 0], beide = was.includes('sauce') && was.includes('sauce2');
  for (const s of ['sauce', 'sauce2']) if (was.includes(s)) for (let i = 0, n = beide ? 8 : FLINK.kleckse, zwei = s === 'sauce2'; i < n; i++) { const w = i * 2.4, r = 0.0115 * Math.sqrt(i) + 0.002, a = x + Math.cos(w) * r + (beide ? (zwei ? 0.038 : -0.038) : 0), b = z + Math.sin(w) * r; t.sauce.push([Math.round(a * 1000), Math.round(hoehe(t.teile, a, b) * 1000), Math.round(b * 1000), 18 + ((i * 5) % 8), ...(zwei ? [1] : [])]); }
  if (was.includes('salz')) t.salz = Math.max(t.salz, FLINK.salz); if (was.includes('kaese')) for (let i = 0; i < 5; i++) { const a = x + Math.cos(i * 1.257) * 0.045, b = z + Math.sin(i * 1.257) * 0.045; t.gruen.push([a, hoehe(t.teile, a, b) + 0.002, b].map((c) => Math.round(c * 1000)).concat(i * 130)); }
  t.fertig = true;
}
/** Die blasse Seite nach unten: Von den Seiten, auf denen das Stück liegen kann, die bleichste, auf dem kürzesten Weg. gern: Wer wendet, will, dass sich etwas dreht. Dann bleibt nur liegen, was sonst auf eine viel dunklere Seite käme */
export function gewendet(t, gern = true) {
  const k = koerper(t), halb = [0, 1, 2].map((a) => (k.max[a] - k.min[a]) / 2), unten = dreheZurueck(t.q, [0, -1, 0]); let best = null;
  for (let a = 0; a < 3; a++) if (halb[a] <= Math.min(...halb) * 1.3) for (const s of [1, -1]) { const n = [0, 0, 0]; n[a] = s; const b = braunVon(t.b, n) + (unten[a] * s > 0.7 ? (gern ? 0.4 : -0.05) : 0); if (!best || b < best.b - 1e-6) best = { n, b }; }
  const w = drehe(t.q, best.n); if (w[1] < -0.7) return t.q; const lang = drehe(t.q, [0, 1, 2].map((a) => (halb[a] === Math.max(...halb) ? 1 : 0))), q = Math.hypot(w[0], w[2]), achse = q > 0.05 ? [w[2] / q, 0, -w[0] / q] : [lang[0], 0, lang[2]].map((x) => x / (Math.hypot(lang[0], lang[2]) || 1));
  return drehMal(drehungUm(achse, Math.acos(Math.max(-1, Math.min(1, -w[1])))), t.q).map(R4);
}

// ---------- Mensa: schöpfen mit einem Druck ----------
/** In welches Fach des Tabletts was gehört */
export const FACH = { stock: 0, penne: 0, erbse: 1, hackball: 2 };
/** Womit es am Schöpftisch weitergeht. id: eine Kelle aus dieser Schale. drauf: Sauce und Käse. Sonst ist das Tablett so weit. leer: Das fehlt noch, aber seine Schale ist leer */
export function naechsteKelle(z, id) {
  const t = z.gef[id].teller, g = z.gaeste[z.gef[id].gast], leer = []; if (!t || g?.zustand !== 'wartet') return null;
  for (const teil of rezept(g).teile) { if (von(t.teile, teil.z).length >= teil.stuecke) continue; const s = PLAN.SCHALEN.find((i) => steht(z, i) && z.gef[i].schale?.zutat === teil.z && kelleDrin(z.gef[i].schale)); if (s) return { id: s, leer }; leer.push(teil.z); }
  const f = fehlt(t, g).was; return f.length && t.teile.length ? { drauf: f, leer } : { leer };
}
/** Alles drauf, was auf dieses Tablett gehört: Jetzt muss man es nur noch hinüberschieben */
export const tablettVoll = (z, id) => { const n = naechsteKelle(z, id); return !!n && !n.id && !n.drauf && !n.leer.length; };
function schoepfKnopf(z, sp, id) {
  const n = naechsteKelle(z, id); if (!n) return []; const g = z.gaeste[z.gef[id].gast], ohne = n.leer.map((x) => ZUTATEN[x].name).join(' und '), da = z.gef[id].teller.teile.length > 0; if (sp.tut?.art === 'schoepfen') return [A('schoepfen', 'Schneller!')];
  return [...(n.id || n.drauf || !ohne ? [n.id || n.drauf ? A('schoepfen', `Schöpfen für ${g.name}${ohne ? ` (${ohne} fehlt!)` : ''}`) : A(regeln(z.ort).flink ? 'schoepfen' : 'hinueber', `Tablett für ${g.name} hinüberschieben`)] : []), ...(ohne && da && !n.id && !n.drauf ? [A('hinueber', `Ohne ${ohne} hinüberschieben`)] : [])];
}

// ---------- Was dann geschieht ----------
/** Der Koch ist mit einem Handgriff beschäftigt: art, wo, und bis wann (Spielzeit). je: Es geht danach weiter, Stück um Stück, solange er an diesem Fleck steht */
export function beschaeftigt(k, s, art, id, dauer, je) { const t = k.z.t; s.tut = { art, z: id, seit: R3(t), bis: R3(t + dauer), ...(je ? { je, fleck: s.tut?.art === art ? s.tut.fleck : [s.x, s.z] } : {}) }; k.neu('sp/' + s.id); }
/** Ein Handgriff dauert einen Augenblick. Wer da schon weiterdrückt, kommt gleich danach dran; ein Doppelklick am selben Ort zählt nur einmal. true: Das wartet */
export function flinkWarte(k, s, m) { const t = s.tut; if (!t || t.je || !(k.z.t < t.bis)) return false; if (m.z !== t.z || k.z.t - t.seit >= FLINK.doppelt) k.danach[s.id] = { t: 'tun', z: m.z, a: m.a }; return true; }
/** Abwaschen und Schöpfen gehen weiter, solange man davorsteht. Hier hört es auf */
function hoertAuf(k, s) { const id = s.tut.z, g = k.z.gef[id]; s.tut = null; k.neu('sp/' + s.id); if (g?.wer === s.id && s.mini !== id) { g.wer = null; k.neu('gef/' + id); } }
/** Etwas aus einem Gefäss nehmen. Was auf dem Herd zurückbleibt, wird warm gehalten (warmHalten) */
function heraus(g, l) { g.teile = g.teile.filter((t) => !l.includes(t)); if (!('hitze' in g)) return; if (g.teile.length) { g.warm = 1; warmHalten(g); return; } Object.assign(g, { warm: 0, hitze: 2, ...('glut' in g ? { glut: 0 } : {}), ...('salz' in g ? { salz: 0 } : {}) }); }
/** Hat jemand eine Portion genommen, geht die Platte von selbst aus (der Korb hängt ab), sobald der Rest gar ist. So wird er nicht schwarz, bis der Nächste ihn will. Was noch niemand angerührt hat, brät weiter, und wer es vergisst, hat ein Feuer. warm: 1 heisst, das kommt noch, 2, der Rest steht warm (in der Berghütte neben dem Feuer). Solange jemand davorsteht und von Hand brät oder rührt (wer), stellt niemand ab */
function warmHalten(g) { if (g.wer || g.warm !== 1 || !g.teile.every((t) => ('salz' in g ? istGar(t, 'gekocht') : istGar(t, 'gebraten') && (braunst(t) > GAR.wenden || t.z === 'spiegelei')))) return false; g.hitze = 0; g.warm = 2; return true; }
/** Vom Brett springt ein Stück davon und fliegt wie geworfen. Am liebsten dorthin, wo es etwas zu lachen gibt (SPRUNG): einem Kollegen an den Kopf, in eine Pfanne, sonst irgendwo neben einem auf den Boden */
export function abspringen(k, s, st, t) {
  const S = datenVon(k.z.ort).SPRUNG, los = [], topf = [], dazu = (x, z, y, n, l = los) => { const d = Math.hypot(x - st.x, z - st.z); if (d > 0.6 && d < S.weit) l.push({ x, z, y, n }); };
  for (const o of k.koeche) if (o.id !== s.id && o.raum === st.raum && !o.liegt && !o.traeger && !o.fliegt) dazu(o.x, o.z, 1.2, S.kollege);
  for (const id in STATIONEN) { const q = STATIONEN[id], g = k.z.gef[id]; if (id !== s.mini && q.raum === st.raum && (q.art === 'muell' || (['pfanne', 'topf', 'brett'].includes(q.art) && !g.wer && !g.feuer && g.teile.length < MAX_TEILE && (k.leute > 1 || g.teile.every((x) => x.z === t.z))))) dazu(q.x, q.z, 0.95, 1, topf); }      // wer allein ist, findet nichts Fremdes in seiner Pfanne
  for (const q of topf) los.push({ ...q, n: S.gefaess / topf.length });
  const w = Math.atan2(s.x - st.x, s.z - st.z) + (k.r() < 0.5 ? -1 : 1) * (0.7 + k.r() * 0.7), v = 1.4 + k.r() * 0.6; dazu(st.x + Math.sin(w) * v, st.z + Math.cos(w) * v, 0, S.boden);
  let n = k.r() * los.reduce((a, q) => a + q.n, 0); const ziel = los.find((q) => (n -= q.n) <= 0) || los.at(-1), hoch = 3.4, y = 1.05, zeit = (hoch + Math.sqrt(hoch * hoch + 19.6 * (y - ziel.y))) / 9.8, m = drehe(t.q, koerper(t).mitte), x = st.x + t.p[0] + m[0], z = st.z + t.p[2] + m[2]; haeufeln([t]);
  const f = { id: k.id(), ding: { art: 'stuecke', teile: [t] }, raum: st.raum, x, y, z, vx: (ziel.x - x) / zeit, vy: hoch, vz: (ziel.z - z) / zeit, von: s.id, t: 0 }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, springt: true });
}
/** In der Pfanne wird aus klein geschnittener Kartoffel eine Rösti (reicht sie, zwei) und aus jedem Ei ein Spiegelei. Dieselben Regeln wie im Minispiel, mit ruhiger Hand */
function formen(k, s, id) {
  const g = k.z.gef[id], roh = g.teile.filter((t) => t.z === 'kartoffel' && t.k < GAR.roh), alt = g.teile.filter((t) => t.z !== 'ei' && !roh.includes(t)), m = s.mini; s.mini = id;
  for (const t of g.teile.filter((x) => x.z === 'ei')) k.huetteEi(s, { i: t.i, kraft: FLINK.ei });
  if (wirdKuchen(k.z, id, roh)) { const n = hinein({ ...k.z, gef: { ...k.z.gef, [id]: { ...g, teile: alt } } }, null, s, id, roh), halb = Math.floor(n.length / 2), zu2 = menge(n) >= 2 * ZUTATEN.roesti.aus.menge, eins = zu2 ? n.slice(0, halb) : n, zwei = zu2 ? n.slice(halb) : [], rest = roh.filter((t) => !n.includes(t)); g.teile = [...alt, ...eins, ...(zwei.length ? [] : rest)]; k.bRoesti(s); if (zwei.length) { g.teile.push(...zwei, ...rest); k.bRoesti(s); } }
  s.mini = m; const neu = g.teile.filter((t) => !alt.includes(t)); auslegen(neu, alt); k.neu('gef/' + id);
}
/** Der Abwasch: ein Teller nach dem andern, bis der Stapel sauber ist oder der Koch einen Schritt weggeht */
function waescht(k, s, id) { const g = k.z.gef[id], W = FLINK.waschen, je = R3(Math.min(W.je, W.hoechst / g.schmutzig)); g.wer = s.id; beschaeftigt(k, s, 'waschen', id, je, je); k.neu('gef/' + id); k.ereignis('abwasch', { z: id, wer: s.id, n: g.schmutzig }); }
function schliffDran(k, s, t, was, id) { const g = planen(k.z).best.find((b) => b.teller?.t === t)?.g; schmuecke(t, was); t.von = s.id; if (g?.wunsch) t.fuer = g.id; if (was.some((x) => x.startsWith('sauce'))) k.zaehle(s.id, 'sauce', FLINK.kleckse); k.neu('sp/' + s.id); k.neu('gef/' + id); }
/** Kelle um Kelle aufs Tablett: was als Nächstes fehlt. Ist alles drauf, geht es hinüber zum Gast. auchSo: auch wenn etwas fehlt */
function schoepft(k, s, id, auchSo) {
  const z = k.z, g = z.gef[id], n = naechsteKelle(z, id), t = g.teller; if (!n) return hoertAuf(k, s);
  if (n.id) {
    const b = z.gef[n.id].schale, x = b.zutat, [fx, fz] = fachMitte(FACH[x]), neu = Array.from({ length: Math.min(ZUTATEN[x].kelle, MAX_TEILE - t.teile.length) }, (_, i) => { const y = neuesStueck(k.nr++, x, i % SORTEN[x]); y.k = b.k; y.b = y.b.map(() => b.b); return y; }); if (!neu.length) return hoertAuf(k, s);
    haeufeln(neu, t.teile, [fx, fz], x === 'penne' ? 0.085 : 0.05, 0.09); b.n = R3(Math.max(0, b.n - 1)); t.teile.push(...neu); t.fertig = false; k.zaehle(s.id, 'kellen'); k.neu('gef/' + id); k.neu('gef/' + n.id); k.ereignis('schoepft', { z: id, schale: n.id, wer: s.id, zutat: x });
  } else if (n.drauf) { schliffDran(k, s, t, n.drauf, id); k.ereignis('drauf', { z: id, wer: s.id, was: n.drauf }); } else {
    if (n.leer.length && !auchSo) return hoertAuf(k, s); const gast = z.gaeste[g.gast]; t.fertig = true; t.von = s.id; hoertAuf(k, s); s.hand = t; g.teller = null; k.neu('gef/' + id); return k.servieren(gast, s);
  }
  beschaeftigt(k, s, 'schoepfen', id, FLINK.kelle, FLINK.kelle);
}

/** Was hier passiert, wenn jemand drückt. was, nur: der Knopf («nehmen», «1»). fertig(ereignis, daten): merkt vor, was sich geändert hat, und meldet es allen. false: Das macht die Küche wie immer */
export function flinkTun(k, s, id, was, nur, fertig) {
  const z = k.z, st = STATIONEN[id], g = z.gef[id], h = s.hand, plan = () => planen(z, s); if (!st) return false;
  switch (was) {
    case 'nehmen': {
      if (st.art !== 'vorrat' || ZUTATEN[st.zutat].sack) return false; const x = st.zutat, n = +nur || griff(z, x);
      s.hand = { art: 'stuecke', teile: Array.from({ length: n }, () => neuesStueck(k.nr++, x, k.sorte(x, SORTEN[x]))) }; if (n > 1) haeufeln(s.hand.teile, [], [0, 0], 0.06); fertig('nimmt', { n }); return true;
    }
    case 'zack': {
      const hand = h?.art === 'stuecke', l = hand ? h.teile : g.teile, { teile, schnitte } = hieb(l, () => k.nr++), S = FLINK.springt, n = teile.length; if (!hand) g.teile = []; k.zaehle(s.id, 'schnitte', schnitte);
      if (n >= S.ab && k.r() < S.chance) abspringen(k, s, st, teile.splice(Math.floor(k.r() * n), 1)[0]); haeufeln(teile, [], [0, 0], 0.09, 0.13); s.hand = { ...(hand ? h : { art: 'stuecke' }), teile }; beschaeftigt(k, s, 'zack', id, FLINK.hieb); fertig('zack', { n, zutaten: sorten(l) }); return true;
    }
    case 'hand': {      // hinlegen, was man trägt, und gleich das Minispiel dazu
      if (h.art === 'teller') { g.teller = h; g.setzen = null; s.hand = null; fertig('klirr'); } else { k.hinein(id, h.teile, s.id); s.hand = null; fertig(st.art === 'brett' ? 'legt' : 'zisch'); }
      k.bMini(s, { z: id, an: true }); return true;
    }
    case 'holen': { const p = vomBrett(z, plan, s, g.teile, id)?.l; if (p) { heraus(g, p); s.hand = { art: 'stuecke', teile: p }; haeufeln(p); fertig('nimmt', { n: p.length }); } return true; }
    case 'ablegen': {
      if (!['pfanne', 'topf', 'fritteuse'].includes(st.art)) return false; const neu = nur ? h.teile : hinein(z, plan(), s, id, h.teile), rest = h.teile.filter((t) => !neu.includes(t)), kuchen = !nur && wirdKuchen(z, id, neu), ei = st.art === 'pfanne' && neu.some((t) => t.z === 'ei'); s.hand = rest.length ? { ...h, teile: rest } : null;
      if (st.art === 'fritteuse') { g.warm = 0; g.hitze = 2; for (const t of neu) t.q = flach(t); k.verteilen(neu, g.teile.length, 0.085); neu.forEach((t, i) => { t.p[1] = R4(t.p[1] + ((g.teile.length + i) % 5) * 0.013); }); g.teile.push(...neu); g.von = s.id; } else k.hinein(id, neu, s.id);
      fertig(st.art === 'topf' ? 'platsch' : 'zisch', { n: neu.length }); if ((kuchen || ei) && regeln(z.ort).flink) formen(k, s, id); return true;
    }
    case 'druecken': case 'schlagen': formen(k, s, id); return true;
    case 'wenden': {
      const l = g.teile.filter((t) => t.z !== 'spiegelei'), will = l.filter((t) => gewendet(t, false) !== t.q);      // Liegen Steak und Karotte nebeneinander, dreht sich, was es nötig hat. Hat es nichts nötig, dreht sich alles
      for (const t of will.length ? will : l) { const c = koerper(t).mitte, a = drehe(t.q, c); t.q = gewendet(t, !will.length); const b = drehe(t.q, c); t.p = [R4(t.p[0] + a[0] - b[0]), R4(tiefe(t) + 0.02), R4(t.p[2] + a[2] - b[2])]; }      // jedes dreht sich an seinem Platz
      g.setzen = g.von = s.id; if (g.warm === 2) g.warm = 0; if (g.hitze === 0) g.hitze = 1; beschaeftigt(k, s, 'wenden', id, FLINK.wenden); fertig('wendet', { n: g.teile.length }); return true;
    }
    case 'ruehren': { if (st.art !== 'topf') return false; const salz = salzlos(z, g); g.ruhe = 0; if (salz) g.salz = FLINK.salz; k.zaehle(s.id, 'geruehrt'); beschaeftigt(k, s, 'ruehren', id, FLINK.wenden); fertig('ruehrt', { salz }); return true; }
    case 'auflegen': {
      if (st.art !== 'vorrat') return false; const t = neuesStueck(k.nr++, st.zutat, k.sorte(st.zutat, SORTEN[st.zutat])); legeAuf(h, [t], wasWird(z, [...h.teile, t]), nur); h.fertig = false; h.von = s.id; fertig('portion', { n: 1, zutat: t.z }); schliff(k); return true;
    }
    case 'portion': case 'tellern': {
      if (h?.art === 'stuecke' && st.art === 'brett') { k.hinein(id, h.teile, s.id); s.hand = null; return flinkTun(k, s, id, was, nur, fertig); }      // erst aufs Brett damit, dann von dort auf den Teller
      const trage = h?.art === 'stuecke', neu = was === 'tellern', l = trage ? h.teile : g.teile, t = neu ? leererTeller() : trage ? g.teller : h, P = plan(), p = portionFuer(z, P, neu ? null : t, l, id); if (!p) return true; const mit = trage ? [] : dazuVon(z, P, p, neu ? null : t, id, s.id);
      if (neu) k.stapeln(-1); const salz = !trage && st.art === 'topf' ? g.salz : 0; if (trage) { h.teile = l.filter((x) => !p.teile.includes(x)); if (h.bruehe) t.bruehe = true; if (!h.teile.length) s.hand = null; g.teller = t; g.setzen = t.sauce.length ? null : s.id; } else { heraus(g, p.teile); s.hand = t; }
      if (!trage && st.art === 'topf' && sorten(p.teile).length > 1) t.bruehe = true; k.aufTeller(t, p.teile, salz, p.r); t.von = s.id;
      for (const m of mit) { const x = m.teile || [neuesStueck(k.nr++, m.zutat, k.sorte(m.zutat, SORTEN[m.zutat]))]; if (t.teile.length + x.length > TELLER_TEILE) continue; if (m.teile) { heraus(z.gef[m.id], x); k.neu('gef/' + m.id); } k.aufTeller(t, x, 0, p.r); }
      fertig('portion', { n: p.teile.length, zutat: p.teile[0].z, teller: neu, ...(mit.length ? { mit: mit.map((m) => m.id) } : {}) }); schliff(k); return true;
    }
    case 'abraeumen': {
      if (st.art !== 'tisch' || !geschirr(z, id)) return false; const l = raeumtAb(k, s, id); fertig('klirr', { n: l.length, tische: l }); return true;
    }
    case 'abstellen': {
      if (st.art !== 'spuele' || spuelerFrei(z, h.anzahl || 1) || !regeln(z.ort).flink) return false; g.schmutzig += h.anzahl || 1; s.hand = null; fertig('klirr'); if (!g.wer) waescht(k, s, id); return true;
    }
    case 'waschen': {
      if (s.tut?.je) { s.tut.bis = R3(z.t); return true; } const l = h ? h.teile : g.teile; if (!l.length) { waescht(k, s, id); return true; }
      for (const t of l) t.d = 0; if (!h) { s.hand = { art: 'stuecke', teile: l }; g.teile = []; } beschaeftigt(k, s, 'abspuelen', id, FLINK.hieb); fertig('abwasch', { n: 0 }); return true;      // Essen vom Boden: einmal unters Wasser halten
    }
    case 'drauf': { const t = h || g.teller, b = plan().best.find((x) => x.teller?.t === t), f = fehlt(t, b?.g || nachKarte(z, t)).was; if (!f.length) return true; schliffDran(k, s, t, f, id); beschaeftigt(k, s, 'drauf', id, FLINK.drauf); fertig('drauf', { was: f }); return true; }
    case 'schoepfen': if (s.tut?.je) { s.tut.bis = R3(z.t); return true; } g.wer = s.id; beschaeftigt(k, s, 'schoepfen', id, 0, FLINK.kelle); schoepft(k, s, id); return true;
    case 'hinueber': g.wer = s.id; beschaeftigt(k, s, 'schoepfen', id, 0, FLINK.kelle); schoepft(k, s, id, true); return true;
  }
  return false;
}

/** Steht auf diesem Tisch nur noch Geschirr? Am Stammtisch räumt man neben dem Gast ab */
const geschirr = (z, i) => { const t = z.tische[i]; return !!t?.dreckig && !t.topf && (!t.gast || z.gaeste[t.gast]?.zustand === 'stamm'); };
/** Abräumen, höchstens vier Teller auf einmal: Steht am Tisch daneben auch Geschirr, kommt es gleich mit. Ergebnis: diese Tische sind jetzt frei */
function raeumtAb(k, s, id) {
  const z = k.z, h = s.hand, l = [id, ...PLAN.TISCHE.filter((i) => daneben(id, i) && geschirr(z, i))].slice(0, 4 - (h?.anzahl || 0)); for (const i of l) { Object.assign(z.tische[i], { dreckig: false, glas: STATIONEN[i].stamm ? z.tische[i].glas : 0, fleck: 0 }); k.neu('tische/' + i); }
  if (h) h.anzahl += l.length; else s.hand = { art: 'teller', dreckig: true, anzahl: l.length, teile: [], sauce: [] }; k.neu('sp/' + s.id); return l;
}
/**
 * Im Vorbeigehen: Trägt jemand einen Teller, dem noch eine Beilage fehlt, an deren Schale vorbei, hüpft sie von selbst darauf (Apfelmus nicht: Da muss man sagen, wohin).
 * Und wer schon Schmutziges trägt, nimmt mit, was auf den Tischen steht, an denen er vorbeikommt
 */
function imVorbeigehen(k, s) {
  const z = k.z, h = s.hand; if (FLINK.vorbei && h?.dreckig && h.anzahl < 4 && !s.mini && !(s.liegt > 0) && !s.traeger && !s.fliegt) { const id = PLAN.TISCHE.find((i) => STATIONEN[i].raum === s.raum && geschirr(z, i) && abstand(z, s, i) < FLINK.vorbei); if (id) { const l = raeumtAb(k, s, id); k.ereignis('klirr', { z: id, wer: s.id, n: l.length, tische: l, vorbei: true }); } return; }
  if (!FLINK.vorbei || h?.art !== 'teller' || h.dreckig || h.fertig || !h.teile.length || h.teile.length >= TELLER_TEILE || s.mini || s.liegt > 0 || s.traeger || s.fliegt || s.raum !== 'k') return;
  for (const x in PLAN.VORRAT) {
    if (!ZUTATEN[x]?.fertig || ZUTATEN[x].kram || x === 'apfelmus') continue; const id = PLAN.VORRAT[x]; if (STATIONEN[id]?.art !== 'vorrat' || von(h.teile, x).length || abstand(z, s, id) > FLINK.vorbei || !steht(z, id)) continue;
    const b = planen(z).best.find((q) => q.teller?.t === h); if (!b?.offen.some((o) => o.teil.z === x)) continue; const t = neuesStueck(k.nr++, x, k.sorte(x, SORTEN[x])); legeAuf(h, [t], b.r); h.von = s.id; k.neu('sp/' + s.id); k.ereignis('portion', { z: id, wer: s.id, n: 1, zutat: x, vorbei: true }); schliff(k); return;
  }
}
/** Jeden Augenblick des Abends: was Stück um Stück weitergeht (Abwasch, Schöpfen, Häppchen), und was jemand während eines Handgriffs schon gedrückt hat */
export function flinkSchritt(k, dt) {
  const z = k.z;
  for (const s of Object.values(z.sp)) {
    const t = s.tut; if (t?.je) {
      const g = z.gef[t.z]; if (!g || !s.da || s.mini || (s.hand && t.art !== 'belegen') || s.liegt > 0 || s.traeger || s.fliegt || s.raum !== STATIONEN[t.z].raum || Math.hypot(s.x - t.fleck[0], s.z - t.fleck[1]) > FLINK.waschen.schritt) hoertAuf(k, s);      // Ein Schritt weg, und es ist genug: Der Rest bleibt stehen
      else if (z.t >= t.bis) { if (t.art === 'schoepfen') schoepft(k, s, t.z); else if (t.art === 'belegen') { if (festBelegt(k, s, t.z)) beschaeftigt(k, s, 'belegen', t.z, t.je, t.je); else hoertAuf(k, s); } else { g.schmutzig--; z.stapel++; k.zaehle(s.id, 'abwasch'); k.neu('stapel'); k.neu('gef/' + t.z); k.ereignis('sauber', { wer: s.id, n: g.schmutzig }); if (g.schmutzig > 0) beschaeftigt(k, s, 'waschen', t.z, t.je, t.je); else hoertAuf(k, s); } }
      if (z.phase !== 'abend') return;
    }
    imVorbeigehen(k, s); const m = k.danach[s.id]; if (m && !(s.tut && z.t < s.tut.bis)) { delete k.danach[s.id]; k.bTun(s, m); if (z.phase !== 'abend') return; }
  }
  if ((k.schliffUhr -= dt) < 0) { k.schliffUhr = 0.2; for (const id of PLAN.HEISS) if (!z.gef[id].feuer && warmHalten(z.gef[id])) k.neu('gef/' + id); for (const id of ['spuele', ...PLAN.PASS]) { const g = z.gef[id], s = z.sp[g?.wer]; if (g?.wer && s?.mini !== id && s?.tut?.z !== id) { g.wer = null; k.neu('gef/' + id); } } schliff(k); }      // wer gegangen ist, hält keinen Platz besetzt
}
/** Ein Teller, dem nichts mehr fehlt, gilt von selbst als angerichtet. Steht der Saucenspender da, gibt der mit regeln.flink auch die Sauce dazu, sobald ein voller Teller am Pass ist; sonst drückt man beim Anrichten auf seine Pumpe (Kueche.bSpender) */
function schliff(k) {
  const z = k.z; if (['schoepftisch', 'fest'].includes(regeln(z.ort).ausgabe) || !PLAN.PASS.length) return; const spender = regeln(z.ort).flink && hatGeraet(z, 'spender');
  for (const b of planen(z).best) {
    const p = b.teller, t = p?.t; if (!t?.teile.length || t.fertig || !vollstaendig(t, b.r)) continue; const f = fehlt(t, b.g), hand = p.wo === 'hand', s = z.sp[p.wer]; if (f.hand || (!hand && p.wer)) continue;
    const sauce = f.was.filter((x) => x.startsWith('sauce')), id = hand ? PLAN.PASS.find((i) => abstand(z, s, i) < REICHWEITE) : p.wo; if (spender && sauce.length && id) { const wer = s || z.sp[t.von] || k.koeche[0]; if (!wer) continue; schliffDran(k, wer, t, sauce, id); t.fertig = false; k.ereignis('drauf', { z: id, wer: wer.id, was: sauce, spender: true }); f.was = f.was.filter((x) => !sauce.includes(x)); }
    if (!f.was.length) { t.fertig = true; k.neu(hand ? 'sp/' + p.wer : 'gef/' + p.wo); }
  }
}
