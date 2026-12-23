// Versuch 1 «Schwamm drüber»: Die Lieferung ist nie angekommen. Serviert wird, was herumliegt, und es muss nur aussehen wie Essen.
// Alles, was herumliegt (KRAM), gilt als Zutat: Man kann es schneiden, braten, werfen und anrichten wie eine Kartoffel (form.js, essen.js).
// Der Gast schaut drei Sekunden hin (schein: wie sehr der Teller nach dem Bestellten aussieht, 0 bis 1). Glaubt er es, isst er es, und dann wirkt es.
import { CHILBI } from '../orte/chilbi.js';
import { ZUTATEN, GERICHTE } from '../daten.js';
import { SORTEN, FORMEN, koerper, neuesStueck, braunVon, drehe, SCHNITT } from '../form.js';
import { sicht } from '../sicht.js';
import { versuch } from './bauen.js';

// ---------- Was herumliegt ----------
const kasten = (a, b, c, f = 0.006) => ({ aus }) => { aus.push([[1, 0, 0], a], [[-1, 0, 0], a], [[0, 1, 0], b], [[0, -1, 0], b], [[0, 0, 1], c], [[0, 0, -1], c]); const w = Math.SQRT1_2; for (const s of [-1, 1]) for (const t of [-1, 1]) aus.push([[s * w, t * w, 0], (a + b - f) * w], [[s * w, 0, t * w], (a + c - f) * w], [[0, s * w, t * w], (b + c - f) * w]); };
const kugeln = (l, n = 54, rau = 0.012) => ({ r, mit, huelle, rundum }) => mit(rundum(n, r), huelle(l), rau);
const stange = (l, enden = null) => ({ r, aus, mit, huelle, laengs }) => { mit(laengs(10, [-80, -45, -12, 0, 12, 45, 80], r), huelle(l), 0.008); if (enden) aus.push([[1, 0, 0], enden], [[-1, 0, 0], enden]); };
const platte = (umriss, dick, k = 20) => ({ aus, huelle }) => { const h = huelle(umriss), t = dick / 2, f = Math.min(0.005, t * 0.7), w = Math.SQRT1_2; aus.push([[0, 1, 0], t], [[0, -1, 0], t]); for (let i = 0; i < k; i++) { const a = (i / k) * 2 * Math.PI, n = [Math.cos(a), 0, Math.sin(a)], d = h(n); aus.push([n, d], [[n[0] * w, w, n[2] * w], (d + t - f) * w], [[n[0] * w, -w, n[2] * w], (d + t - f) * w]); } };
/** name, ein, wen: wie es heisst (wen: der vierte Fall, wo er anders lautet). form: der Körper. haut, schnitt: Farbe aussen und innen. wirkt: was es mit dem macht, der es isst (WIRKUNG).
 *  ausrede: der feine Name dafür, falls der Gast stutzt. lob: was er sagt, wenn er es glaubt. ort: [Raum, x, z, Höhe], wo es zu Beginn liegt */
export const KRAM = {
  schwamm: { name: 'Schwamm', ein: 'ein Schwamm', wen: 'einen Schwamm', form: kasten(0.076, 0.024, 0.051, 0.01), haut: 0xf2c832, schnitt: 0xf7dc6a, wirkt: 'quillt', ausrede: 'Soufflé «Luftikus»', lob: 'So saftig! Wie macht ihr das?', ort: ['k', -0.34, -0.66, 0.79] },
  kerze: { name: 'Kerze', ein: 'eine Kerze', form: stange([[-0.075, 0, 0, 0.025], [0.075, 0, 0, 0.025]], 0.095), haut: 0xf3e9cf, schnitt: 0xf7f0dc, wirkt: 'leuchtet', ausrede: 'Wienerli am Docht', lob: 'Das geht runter wie Wachs!', ort: ['k', 1.7, 0.62, 0] },
  tennisball: { name: 'Tennisball', ein: 'ein Tennisball', wen: 'einen Tennisball', form: kugeln([[0, 0, 0, 0.056]], 60, 0.004), haut: 0xc9dc3c, schnitt: 0x6b5a4a, wirkt: 'huepft', ausrede: 'Knödel nach Wimbledon-Art', lob: 'Endlich ein Knödel mit Biss!', ort: ['k', -1.5, 0.42, 0] },
  karton: { name: 'Karton', ein: 'ein Stück Karton', form: kasten(0.12, 0.0075, 0.088, 0.002), haut: 0xc09a64, schnitt: 0xd2b07c, wirkt: 'steif', ausrede: 'Knäckeschnitzel, recycelt', lob: 'Knusprig! Fast wie echt!', ort: ['k', 0.8, 0.7, 1.03] },
  seife: { name: 'Seife', ein: 'eine Seife', form: kasten(0.056, 0.022, 0.036, 0.014), haut: 0xf4b6c6, schnitt: 0xf9d3dc, wirkt: 'blubbert', ausrede: 'Frischkäse aus Marseille', lob: 'Das räumt den Magen so richtig auf!', ort: ['k', 0.5, 0.42, 0] },
  sohle: { name: 'Schuhsohle', ein: 'eine Schuhsohle', form: platte([[-0.085, 0, 0, 0.043], [-0.01, 0, 0.004, 0.036], [0.08, 0, 0.006, 0.052]], 0.022), haut: 0x5a3a24, schnitt: 0x7a5638, wirkt: 'tanzt', ausrede: 'Dry Aged, Grösse 42', lob: 'Zäh, aber ehrlich. Wie bei Muttern!', ort: ['k', 2.05, -0.2, 0] },
  ballon: { name: 'Ballon', ein: 'ein Ballon', wen: 'einen Ballon', form: kugeln([[0, 0, 0, 0.076, 0.07, 0.076]], 60, 0.002), haut: 0xd8262a, schnitt: 0xe8605a, wirkt: 'schwebt', ausrede: 'Luftgetrocknete Tomate', lob: 'Ganz leicht, diese Tomate!', ort: ['s', -0.66, -1.5, 0.92] },
  ente: { name: 'Badeente', ein: 'eine Badeente', form: kugeln([[0, -0.012, -0.004, 0.05, 0.052, 0.074], [0, 0.038, 0.03, 0.033]], 56, 0.01), haut: 0xf6c21c, schnitt: 0xf9da66, wirkt: 'quakt', ausrede: 'Canard à la Badewanne', lob: 'Zart wie ein Küken! Quak. … Quak?', ort: ['s', 0.98, -1.5, 0.92] },
  wecker: { name: 'Wecker', ein: 'ein Wecker', wen: 'einen Wecker', form: ({ aus, huelle }) => { const h = huelle([[0, -0.028, 0, 0.076], [0, 0.066, 0, 0.038]]); for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI, n = [Math.cos(a), Math.sin(a), 0]; aus.push([n, h(n)]); } aus.push([[0, 0, 1], 0.034], [[0, 0, -1], 0.034]); }, haut: 0xc23a2c, schnitt: 0xb8b2a8, wirkt: 'klingelt', ausrede: 'Auf die Minute gereift', lob: 'Knackig! … Hört ihr das auch?', ort: ['s', -2.7, -0.78, 0.92] },
  teddy: { name: 'Teddybär', ein: 'ein Teddybär', wen: 'einen Teddybären', form: kugeln([[0, -0.05, 0, 0.074, 0.076, 0.066], [0, 0.056, 0.004, 0.068, 0.062, 0.058]], 56, 0.02), haut: 0x9a6236, schnitt: 0xf1e2c6, wirkt: 'liebt', ausrede: 'Bär aus Freilandhaltung', lob: 'So weich! Ich könnte die ganze Welt umarmen!', ort: ['s', 3.0, -0.78, 0.92] },
  chili: { name: 'Chilischote', ein: 'eine Chilischote', form: stange([[-0.08, 0, 0.018, 0.009], [0, 0, 0, 0.019], [0.062, 0, 0.012, 0.021]]), haut: 0xc81e14, schnitt: 0xe86a3a, wirkt: 'speit', ausrede: 'Ein Hauch von Süden', lob: 'Schön mild. … Moment.', ort: ['s', 4.4, -1.9, 0] },
  leim: { name: 'Leimstift', ein: 'ein Leimstift', wen: 'einen Leimstift', form: stange([[-0.06, 0, 0, 0.021], [0.06, 0, 0, 0.021]], 0.066), haut: 0xf4f4ee, schnitt: 0xfafaf4, wirkt: 'klebt', ausrede: 'Hält Leib und Seele zusammen', lob: 'Mmmh! Mmmh! MMMH!', ort: ['s', 0.1, 0.1, 0] },
  socke: { name: 'Socke', ein: 'eine Socke', form: stange([[-0.085, 0, 0, 0.027], [0.03, 0, 0, 0.029], [0.075, 0, 0.034, 0.028]]), haut: 0xb9b4a6, schnitt: 0xd8d4c8, wirkt: 'stinkt', ausrede: 'Würzig im Naturdarm', lob: 'Kräftig! Erinnert mich an meinen Mann.', ort: ['s', -4.3, 0.6, 0] },
  batterie: { name: 'Batterie', ein: 'eine Batterie', form: stange([[-0.055, 0, 0, 0.026], [0.055, 0, 0, 0.026]], 0.064), haut: 0xb4682a, schnitt: 0x3a3634, wirkt: 'blitzt', ausrede: 'Voller Energie, reich an Eisen', lob: 'Das gibt Kraft! DAS GIBT KRAFT!', ort: ['s', 4.4, 0.6, 0] },
  blumen: { name: 'Blumenstrauss', ein: 'ein Blumenstrauss', wen: 'einen Blumenstrauss', form: kugeln([[0, 0, 0, 0.07, 0.045, 0.056], [0.04, 0.01, 0.01, 0.045]], 48, 0.1), haut: 0x4f9a3b, schnitt: 0x9ccf5a, wirkt: 'summt', ausrede: 'Wildkräuter der Saison', lob: 'Das duftet wie Omas Garten!', ort: ['s', -1.9, -2.6, 0] },
  pingpong: { name: 'Billardkugel', ein: 'eine Billardkugel', form: kugeln([[0, 0, 0, 0.043]], 60, 0.002), haut: 0xf6f0e0, schnitt: 0xf6f0e0, wirkt: 'rollt', ausrede: 'Ei vom Strauss, hart gekocht', lob: 'Liegt ein wenig schwer im Magen.', ort: ['s', 2.2, -2.7, 0] },
};
for (const [z, K] of Object.entries(KRAM)) { K.wen ||= K.ein; FORMEN[z] = K.form; SORTEN[z] = 1; ZUTATEN[z] = { kram: true, name: K.name, mehr: K.name, ein: K.ein, braun: 1, kern: 1.6, haut: K.haut, schnitt: K.schnitt, gar: K.haut, farbe: '#' + K.haut.toString(16).padStart(6, '0'), fertig: true }; }

// ---------- Was bestellt wird, und wie es aussehen müsste ----------
/** So sieht es aus, wenn es echt ist. n: wie viele Stücke, mass: Länge, Breite, Höhe in Metern (der Grösse nach), farbe */
const SOLL = {
  wurst: { n: 1, mass: [0.2, 0.052, 0.052], farbe: 0xb9793f, wort: 'Bratwurst' }, buerli: { n: 1, mass: [0.125, 0.1, 0.075], farbe: 0xc48a44, wort: 'Bürli' }, kartoffel: { n: 6, mass: [0.12, 0.04, 0.035], farbe: 0xe3ae44, wort: 'Pommes' },
  schnitzel: { n: 1, mass: [0.25, 0.19, 0.018], farbe: 0xc58a44, wort: 'Schnitzel' }, tomate: { n: 4, mass: [0.13, 0.1, 0.04], farbe: 0xd9392a, wort: 'Tomate' }, gurke: { n: 4, mass: [0.09, 0.08, 0.035], farbe: 0x8dbb5a, wort: 'Gurke' },
  kaese: { n: 3, mass: [0.1, 0.065, 0.05], farbe: 0xf4d25a, wort: 'Käse' }, steak: { n: 1, mass: [0.25, 0.19, 0.045], farbe: 0x74401f, wort: 'Steak' }, zitrone: { n: 1, mass: [0.09, 0.05, 0.05], farbe: 0xf4d23a, wort: 'Zitrone' },
};
const R = (z, stuecke = 1, art = 'gebraten') => ({ z, art, stuecke }), ESSEN = {
  sd_wurst: { name: 'Bratwurst mit Bürli', zusatz: 'oder was so aussieht', preis: 12, teile: [R('wurst'), R('buerli', 1, 'roh')] },
  sd_pommes: { name: 'Pommes', zusatz: 'oder was so aussieht', preis: 9, teile: [R('kartoffel', 6)] },
  sd_schnipo: { name: 'Schnitzel mit Pommes', zusatz: 'oder was so aussieht', preis: 16, teile: [R('schnitzel'), R('kartoffel', 6)] },
  sd_tomaten: { name: 'Tomatensalat', zusatz: 'oder was so aussieht', preis: 11, teile: [R('tomate', 4, 'roh')] },
  sd_kaese: { name: 'Käse mit Bürli', zusatz: 'oder was so aussieht', preis: 13, teile: [R('kaese', 3, 'roh'), R('buerli', 1, 'roh')] },
  sd_steak: { name: 'Steak vom Rost', zusatz: 'oder was so aussieht', preis: 19, teile: [R('steak')] },
  sd_salat: { name: 'Gurke und Tomate', zusatz: 'oder was so aussieht', preis: 12, teile: [R('gurke', 4, 'roh'), R('tomate', 4, 'roh')] },
};
for (const g of Object.keys(ESSEN)) GERICHTE[g] = { ort: 'probe-schwamm', ab: 1, einfach: true, sauce: true, ...ESSEN[g] };

// ---------- Der Schein ----------
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), rgb = (h) => [lin((h >> 16) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const GOLD = rgb(0xc07a2c), DUNKEL = rgb(0x4a2610), KOHLE = rgb(0x17110e);
/** Farbe als Helligkeit und zwei Buntwerte: So liegen Abstände ungefähr da, wo das Auge sie sieht */
function lab(c) { const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.9505), y = f(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]), z = f((0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
const FARBE = Object.fromEntries(Object.entries(SOLL).map(([z, s]) => [z, lab(rgb(s.farbe))])), HAUTFARBE = new Map(), hautVon = (z) => { if (!HAUTFARBE.has(z)) HAUTFARBE.set(z, [rgb(ZUTATEN[z].haut), rgb(ZUTATEN[z].schnitt)]); return HAUTFARBE.get(z); };
/** Wie ein Stück aussieht: Masse der Grösse nach, und die Farbe dessen, was man von oben sieht (gemischt wie in essen.js) */
function aussehen(t) {
  const k = koerper(t), m = [0, 1, 2].map((a) => k.max[a] - k.min[a]).sort((a, b) => b - a), [haut, schnitt] = hautVon(t.z), c = [0, 0, 0]; let fl = 0;
  for (const f of k.flaechen) {
    const oben = drehe(t.q, f.n)[1]; if (oben < -0.2) continue; let a = 0; const [p, ...r] = f.p; for (let i = 1; i < r.length; i++) { const u = r[i - 1].map((x, j) => x - p[j]), v = r[i].map((x, j) => x - p[j]); a += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } a *= 0.25 + Math.max(0, oben);
    const b = braunVon(t.b, f.n); let q = mix(f.art === SCHNITT ? schnitt : haut, GOLD, glatt(0.1, 1, b) * 0.72); q = mix(mix(q, DUNKEL, glatt(1.05, 1.6, b) * 0.85), KOHLE, glatt(1.5, 2.05, b)); for (let i = 0; i < 3; i++) c[i] += q[i] * a; fl += a;
  }
  return { mass: m, farbe: lab(c.map((x) => x / (fl || 1))) };
}
/** Wie sehr sehen diese Stücke nach dem Bestellten aus? 0 bis 1 */
export function gleicht(stuecke, z) {
  const S = SOLL[z]; if (!S || !stuecke.length) return 0; if (stuecke[0].z === z) return 1; const l = stuecke.map(aussehen), n = l.length;
  const form = l.reduce((a, x) => a + Math.exp(-(0.4 * Math.abs(Math.log(x.mass[0] / S.mass[0])) + 0.5 * Math.abs(Math.log(x.mass[1] / S.mass[1])) + 0.45 * Math.abs(Math.log(x.mass[2] / S.mass[2])))), 0) / n;
  const farbe = l.reduce((a, x) => { const F = FARBE[z], d = Math.hypot((x.farbe[0] - F[0]) * 0.7, x.farbe[1] - F[1], x.farbe[2] - F[2]); return a + Math.exp(-((d / 42) ** 1.25)); }, 0) / n;
  const zahl = n < S.n ? (n / S.n) ** 0.55 : Math.max(0.6, 1 - (n - S.n) * (S.n === 1 ? 0.14 : 0.03)); return Math.max(0, Math.min(1, form ** 0.75 * farbe ** 0.8 * zahl));
}
const sorten = (l) => { const m = new Map(); for (const t of l) { if (!m.has(t.z)) m.set(t.z, []); m.get(t.z).push(t); } return m; };
/** Der ganze Teller: { gesamt, teile: [{ z, wort, wert, da }] }. da: was dort liegt (oder null). Sauce und Petersilie decken zu, was nicht stimmt */
export function schein(teller, gericht) {
  const soll = GERICHTE[gericht].teile, l = sorten(teller.teile), namen = [...l.keys()], offen = sicht(teller), nackt = teller.sauce.length || teller.gruen.length ? sicht({ ...teller, sauce: [], gruen: [] }) : offen;
  const wert = (z, s) => { const w = gleicht(l.get(z), s), zu = nackt.stuecke[z] ? 1 - (offen.stuecke[z] || 0) / nackt.stuecke[z] : 0; return w + (1 - w) * Math.max(0, zu) * 0.6; };
  let best = null; const suche = (i, frei, aus) => { if (i === soll.length) { const s = aus.reduce((a, x) => a + x.wert, 0); if (!best || s > best.s) best = { s, aus: [...aus], rest: frei.length }; return; } for (const z of [null, ...frei]) suche(i + 1, z ? frei.filter((x) => x !== z) : frei, [...aus, { z: soll[i].z, wort: SOLL[soll[i].z].wort, da: z, wert: z ? wert(z, soll[i].z) : 0 }]); };
  suche(0, namen.slice(0, 5), []); const w = best.aus.map((x) => x.wert), mittel = w.reduce((a, b) => a + b, 0) / w.length, suppe = offen.sauce > offen.strahlen * 0.5 ? 0.2 : 0;
  return { gesamt: Math.max(0, Math.min(1, mittel * 0.65 + Math.min(...w) * 0.35 - best.rest * 0.07 - suppe)), teile: best.aus, suppe: suppe > 0 };
}
/** Was man gerade in der Hand hat: Wonach sieht es am ehesten aus, von allem, was gerade jemand bestellt hat? [{ wort, wert }], das Beste zuerst */
export function gleichtWem(teile, z) { const soll = [...new Set(Object.values(z.gaeste).filter((g) => ['wartet', 'kommt', 'ansteht'].includes(g.zustand)).flatMap((g) => GERICHTE[g.gericht]?.teile.map((t) => t.z) || []))], l = [...sorten(teile).values()]; return soll.filter((s) => SOLL[s]).map((s) => ({ wort: SOLL[s].wort, wert: Math.max(...l.map((x) => gleicht(x, s))) })).sort((a, b) => b.wert - a.wert); }

// ---------- Die Gäste ----------
/** Wie genau einer hinschaut: So viel Schein braucht es */
export const BLICK = { beschwipst: { ab: 0.3, zeichen: '🥴', wort: 'beschwipst' }, normal: { ab: 0.46, zeichen: '🙂', wort: 'normal' }, streng: { ab: 0.62, zeichen: '🧐', wort: 'schaut genau' } };
const REIHE = ['beschwipst', 'normal', 'normal', 'beschwipst', 'streng', 'normal', 'beschwipst', 'normal'], VERDACHT = 0.04, FRAGT = 0.13, SCHAUT = 3.4;
/** So viel Schein braucht es bei diesem Gast. Wer mitbekommt, wie jemand erwischt wird, schaut genauer hin */
export const braucht = (g, z) => Math.min(0.85, BLICK[g.auge || 'normal'].ab + (z.verdacht || 0) * VERDACHT);
const ECHT = { wurst: 1, buerli: 1, kartoffel: 1, zwiebel: 0 }, GAFFT = ['Hmm …', 'Lass mal sehen …', 'Was haben wir denn da?', 'Sieht ja … interessant aus.'], NACHSCHUB = { alle: [0, 11, 6.5, 5, 4], ab: 20, unten: 13 }, VOLL = 26;      // VOLL: so viele Stücke fasst eine Hand oder ein Teller (wie MAX_TEILE in aktionen.js, das hier im Kreis herum geladen würde)
export const WIRKUNG = {
  quillt: ['Mir ist so … voll.', 'Hat jemand Wasser?', 'Meine Hose!'], leuchtet: ['Mir geht ein Licht auf!', 'Riecht es hier verbrannt?', 'Happy Birthday to me!'], huepft: ['Hui!', 'Ich kann – hopp – nicht – hopp – aufhören!', 'Aufschlag!'], steif: ['Mir geht es … bestens.', 'Ich bin ganz … steif.', 'Rums.'], blubbert: ['Blub.', 'Bin ich sauber!', 'Blubblub.'], tanzt: ['Meine Füsse! Sie tanzen!', 'Olé!', 'Ich kann nicht aufhören!'], schwebt: ['Oh. OH.', 'Hallo da unten!', 'Mir ist so leicht ums Herz!'], quakt: ['Quak.', 'QUAK!', 'Quak? Quak.'], klingelt: ['RRRRING!', 'Ist das Ihr Telefon?', 'Schon sechs Uhr?!'], liebt: ['Ich liebe euch alle!', 'Kommt in meine Arme!', 'Ihr seid die Besten!'], speit: ['HAAAH!', 'Wasser! WASSER!', 'Das zieht nach!'], klebt: ['Mmmh! Mmmh!', 'MMMMH!', '… mmh?'], stinkt: ['Riecht ihr das auch?', 'War ich nicht.', 'Hier käselt es.'], blitzt: ['Bzzzt!', 'Ich fühle mich geladen!', 'Licht aus? Ich mach Licht!'], summt: ['Weg da! Weg!', 'Warum folgen die mir?', 'Bienen!'], rollt: ['Ui. Schwer.', 'Klack.', 'Schwarze Acht in die Ecke!'],
};
/** Was der Teller mit dem Gast macht: das Auffälligste, das nicht echt ist */
const kramAuf = (teller) => [...sorten(teller.teile)].filter(([z]) => ZUTATEN[z].kram).sort((a, b) => b[1].reduce((s, t) => s + koerper(t).volumen, 0) - a[1].reduce((s, t) => s + koerper(t).volumen, 0)).map(([z]) => z);

/** Legt ein Ding hin */
const hinlegen = (k, z, raum, x, zz, y = 0) => { const id = k.aufBoden(raum, x, zz, { art: 'stuecke', teile: [neuesStueck(k.nr++, z, 0)] }); if (y) k.z.boden[id].y = y; };

const HAKEN = {
  /** Am Vorrat gibt es fast nichts mehr, was herumliegt, heisst beim Namen, und wer mit dem Teller vor einem Gast steht, gibt ihn ihm */
  aktionen(z, sp, id, hier) {
    const h = sp.hand, A = (a, text) => ({ a, text }); if (hier?.art === 'vorrat') { const n = z.echt?.[hier.zutat] || 0; return !h && n > 0 ? [A('nehmen', `${ZUTATEN[hier.zutat].name} nehmen (die letzte echte!)`)] : []; }
    if (id.startsWith('b:')) { const b = z.boden[id.slice(2)], t = b?.ding.teile; if (!t?.length || b.raum !== sp.raum) return null; const was = [...new Set(t.map((x) => ZUTATEN[x.z].name))].join(' und '); return !h ? [A('aufheben', `${was} nehmen`)] : ['stuecke', 'teller'].includes(h.art) && !h.dreckig && h.teile.length + t.length <= VOLL ? [A('aufheben', `${was} ${h.art === 'teller' ? 'auf den Teller' : 'dazunehmen'}`)] : []; }
    if (hier?.art === 'pass' && h?.art === 'teller' && !h.dreckig) { const g = z.gaeste[z.gef[id]?.gast]; if (g?.zustand === 'wartet') return [A('reichen', `${g.name} servieren`), ...(z.gef[id].teller || z.gef[id].wer ? [] : [A('abstellen', 'Zum Anrichten abstellen')])]; }
    return null;
  },
  hinweis: () => null,
  zettel: (g) => [...GERICHTE[g.gericht].teile.map((t) => `Etwas, das aussieht wie ${SOLL[t.z].wort}`), `Glaubt es ab ${Math.round(BLICK[g.auge || 'normal'].ab * 100)} % (${BLICK[g.auge || 'normal'].zeichen} ${BLICK[g.auge || 'normal'].wort})`],
  aufraeumen(alt) { alt(); const z = this.z; Object.assign(z, { echt: { ...ECHT }, verdacht: 0 }); this.plan.gast = 0.5; Object.assign(this, { reihe: 0, fallt: NACHSCHUB.ab, spaeter: [] }); for (const [k, K] of Object.entries(KRAM)) hinlegen(this, k, ...K.ort); },
  /** Hier ist nichts dreckig: Der Gast isst ja schon Seife */
  aufBoden(alt, raum, x, z, ding) { const id = alt(raum, x, z, ding); if (ding.art === 'stuecke') for (const t of ding.teile) t.d = 0; return id; },
  bTun(alt, s, m) { const hier = String(m.z || ''), z = this.z, vorher = s.hand; alt(s, m); if (m.a === 'nehmen' && z.echt && hier in z.echt && !vorher && s.hand) { z.echt[hier]--; this.neu('echt'); } },
  gastAnSchiene(alt, ...a) { const da = new Set(Object.keys(this.z.gaeste)), ok = alt(...a); for (const g of Object.values(this.z.gaeste)) if (!da.has(g.id)) { g.auge = REIHE[this.reihe++ % REIHE.length]; this.neu('gaeste/' + g.id); } return ok; },
  servieren(alt, g, s) {
    const t = s.hand; s.hand = null; this.neu('sp/' + s.id); const S = schein(t, g.gericht); Object.assign(g, { teller: t, zustand: 'schaut', makel: [], schein: Math.round(S.gesamt * 100) / 100, braucht: Math.round(braucht(g, this.z) * 100) / 100, warten: SCHAUT, kellner: s.id, gekostet: kramAuf(t) }); this.neu('gaeste/' + g.id); this.zaehle(s.id, 'serviert');
    const knapp = g.schein < g.braucht && g.schein >= g.braucht - FRAGT && g.gekostet.length > 0; this.sagt(g, this.wahl(GAFFT), SCHAUT - 0.3); this.ereignis('schein', { g: g.id, wer: s.id, name: g.name, schein: g.schein, braucht: g.braucht, zeit: SCHAUT, stutzt: knapp, teile: S.teile.map((x) => [x.wort, Math.round(x.wert * 100), x.da]) });
    if (!knapp) return;      // fast geglaubt: Er fragt nach, und eine gute Ausrede rettet es
    const K = KRAM[g.gekostet[0]], andere = Object.values(KRAM).filter((x) => x !== K), falsch = []; while (falsch.length < 2) falsch.push(andere.splice(Math.floor(this.r() * andere.length), 1)[0].ausrede);
    const namen = [K.ausrede, ...falsch].sort(() => this.r() - 0.5); g.warten = SCHAUT + 8; this.fragen[s.id] = { gast: g.id, richtig: namen.indexOf(K.ausrede), bis: this.uhr + SCHAUT + 8 }; this.spaeter.push({ bis: this.z.t + SCHAUT, tu: () => { if (this.z.gaeste[g.id]?.zustand !== 'schaut') return; this.sagt(g, 'Moment. Was GENAU ist das?', 6); this.senden(s.id, { t: 'frage', g: g.id, art: 'falsch', was: 'Er stutzt', namen, zeit: 7.5 }); } });
  },
  bName(alt, s, m) { const f = this.fragen[s.id]; if (!f) return; delete this.fragen[s.id]; const g = this.z.gaeste[f.gast]; if (!g || g.zustand !== 'schaut') return; const gut = m.i === f.richtig; this.zaehle(s.id, gut ? 'gelogen' : 'ertappt'); g.warten = 1.4; if (gut) { g.beschwatzt = true; this.sagt(g, this.wahl(['Ach so! Na dann!', 'Aha, das kenn ich aus Paris!', 'Sagen Sie das doch gleich!']), 1.6); } else this.sagt(g, this.wahl(['Wie bitte?!', 'Für wie blöd halten Sie mich?']), 1.6); this.ereignis(gut ? 'ueberzeugt' : 'durchschaut', { g: g.id, wer: s.id }); },
  essen(alt, g) {
    for (const k in this.fragen) if (this.fragen[k].gast === g.id) delete this.fragen[k]; const z = this.z, ok = g.beschwatzt || g.schein >= g.braucht, was = g.gekostet, G = GERICHTE[g.gericht], K = KRAM[was[0]], mal = Math.round((1 + was.length * (0.6 + (1 - g.schein) * 2.4)) * 10) / 10;
    this.album.push({ teller: JSON.parse(JSON.stringify(g.teller)), gericht: g.gericht, gast: g.name, note: ok ? 5 + mal : 0, mal: ok && was.length ? mal : 0, ding: K ? K.ein : null, wen: K ? K.wen : null, makel: [], zeile: ok ? (was.length ? `${was.map((x) => KRAM[x].name).join(' und ')}. ${g.name}: «${K.lob}»` : `Sogar echt! ${g.name} war enttäuscht.`) : `Aufgeflogen: ${was.map((x) => KRAM[x].name).join(' und ') || 'leer'}` }); if (this.album.length > 14) this.album.shift();
    if (!ok) {      // erwischt: Der Teller kommt zurück, durch die Klappe
      this.zahlen.gegangen++; this.zahlen.entdeckt++; z.verdacht++; this.neu('verdacht'); this.sagt(g, K ? `DAS IST ${K.ein.toUpperCase()}!` : 'Das soll ein Essen sein?!', 4); this.ereignis('erwischt', { g: g.id, wer: g.kellner, was: was[0] || null, name: g.name }); const s = z.sp[g.kellner], t = g.teller; g.teller = null;
      if (s?.da && s.raum === 'k' && t.teile.length) { const dx = s.x - g.x, dz = s.z + 0.55, l = Math.hypot(dx, dz) || 1, f = { id: this.id(), ding: { art: 'stuecke', teile: t.teile }, raum: 'k', x: g.x, y: 1.25, z: -0.62, vx: (dx / l) * 3.4, vy: 1.6, vz: Math.max(1.2, (dz / l) * 3.4), von: null, t: 0 }; this.fluege.push(f); this.ereignis('wurf', { f: { ...f } }); }
      this.gehen(g); this.ereignis('sauer', { g: g.id }); this.stern(-1, `${g.name} hat gemerkt, dass das kein Essen ist`); return;
    }
    const geld = Math.round(G.preis * mal); Object.assign(g, { zustand: 'isst', warten: 15, note: 9, zahlt: geld, wirkt: K ? K.wirkt : null, wirktAb: R3(z.t + 4.5) }); this.neu('gaeste/' + g.id); this.zahlen.bedient++; this.zahlen.vertuscht += was.length; if (z.verdacht > 0 && was.length) { z.verdacht--; this.neu('verdacht'); }      // wer es sichtlich geniesst, beruhigt die andern
     this.sagt(g, K ? K.lob : 'Hm. Schmeckt nach … Essen.', 3.5); this.ereignis('geschluckt', { g: g.id, wer: g.kellner, name: g.name, mal, geld, was, schein: g.schein, braucht: g.braucht }); if (was.length) this.stern(1, `${g.name} hat ${K.wen} gegessen und ist begeistert`); this.zurKasse(g);
  },
  beenden(alt, zu) {
    alt(zu); const e = this.z.ende, l = e.album.slice().sort((a, b) => b.mal - a.mal), a = l[0], b = l.find((x) => !x.mal && x.ding); e.frech = a?.mal || 0;
    e.zeile = zu ? `Wurstwagen geschlossen: ${b ? `${b.gast} fand ${b.wen} auf dem Teller` : 'Die Leute wollten Essen'}.` : a?.mal ? this.wahl([`${a.gast} isst ${a.wen} und lobt den Koch: «${GERICHTE[a.gericht].name} wie früher!»`, `Geheimtipp an der Chilbi: ${GERICHTE[a.gericht].name}. «Ich wusste nicht, dass man so kochen kann», sagt ${a.gast}. Es war ${a.ding}.`, `${a.gast} bestellt ${GERICHTE[a.gericht].name}, bekommt ${a.wen} und will das Rezept.`]) : b ? `«DAS IST ${b.ding.toUpperCase()}!» ${b.gast} deckt den Wurstwagen-Skandal auf.` : e.bedient ? 'Wurstwagen serviert echtes Essen. Das Publikum ist enttäuscht.' : 'Wurstwagen war den ganzen Abend offen. Gemerkt hat es niemand.'; this.neu('ende');
  },
  zahlen: (e, geld) => [[geld(e.geld), 'Einnahmen'], [e.bedient, 'haben es geschluckt'], [e.entdeckt, 'haben es gemerkt'], ['×' + (e.frech || 0).toLocaleString('de-CH'), 'grösste Frechheit'], [e.vertuscht, 'Dinge aufgegessen']],
  gaesteSchritt(alt, dt) {
    alt(dt); const z = this.z; if (z.phase !== 'abend') return; for (const s of this.spaeter.filter((x) => z.t >= x.bis)) { this.spaeter.splice(this.spaeter.indexOf(s), 1); s.tu(); }
    for (const g of Object.values(z.gaeste)) { if (!g.wirkt || z.t < g.wirktAb) continue; if (!(g.redetAb > z.t)) { g.redetAb = z.t + 4 + this.r() * 3; this.sagt(g, this.wahl(WIRKUNG[g.wirkt]), 2.2); } if (g.wirkt === 'steif' && !(g.liegt > 0) && z.t > (g.kipptAb ||= z.t + 1.5)) { g.kipptAb = z.t + 5; g.liegt = 2.2; this.neu('gaeste/' + g.id); this.ereignis('plumps', { g: g.id, raum: g.raum }); } }
    if ((this.fallt -= dt) <= 0) {      // Nachschub: Was herumliegt, geht aus. Zum Glück verlieren die Leute auf dem Riesenrad allerhand
      this.fallt = NACHSCHUB.alle[this.leute] || 5; const da = Object.values(z.boden).filter((b) => b.ding.art === 'stuecke').length; if (da < NACHSCHUB.unten) { const k = this.wahl(Object.keys(KRAM)), f = { id: this.id(), ding: { art: 'stuecke', teile: [neuesStueck(this.nr++, k, 0)] }, raum: 's', x: -2.5 + this.r() * 5, y: 7, z: -0.6 + this.r() * 1.2, vx: 0, vy: 0, vz: 0, von: null, t: 0 }; this.fluege.push(f); this.ereignis('wurf', { f: { ...f } }); this.melden(`Vom Riesenrad fällt ${KRAM[k].ein}!`, 'gut'); }
    }
  },
};
const R3 = (x) => Math.round(x * 1000) / 1000;

export const SCHWAMM = versuch(CHILBI, {
  id: 'probe-schwamm', name: 'Schwamm drüber', art: 'Versuch 1', kurz: 'Die Lieferung kam nie an. Serviert, was herumliegt. Es muss nur aussehen wie Essen.', speisen: Object.keys(ESSEN), haken: HAKEN,
  ankunft: 'Die Lieferung kam nie an! Nehmt einen Teller, legt darauf, was herumliegt, und gebt ihn dem Gast. Schneiden, braten und Senf drüber helfen. Hauptsache, es sieht aus wie Essen.',
  regeln: { karten: false, wuensche: false, laden: [], tagesmenue: null },
  daten: { GRIFF: { kartoffel: 1, wurst: 1, zwiebel: 1, buerli: 1 }, TUSCH: null, ABEND: { ...CHILBI.daten.ABEND, dauer: 240, tische: [0, 3, 4, 5, 6], pause: [0, 17, 12, 9, 8], zweiter: [0, 14, 10, 8, 7], geduldBestellen: [0, 140, 120, 110, 100], geduldEssen: [0, 130, 115, 105, 100] }, KARTE: { gross: [0, 7], einfach: 9 }, GERAET: { fritteuse: { braun: 7, kern: 6 } } },
});
