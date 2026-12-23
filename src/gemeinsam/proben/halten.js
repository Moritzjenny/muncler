// Versuch 3: «Halten Sie mal!» An der Hochzeit am See ist die Torte nicht gekommen, auf dem Tortenwagen steht ein Topf heisser Kartoffeln. Die Gäste sind höflich: Wer freie
// Hände hat, hält, was man ihm gibt, macht todernst einen Schnitt mit der Handkante und drückt sie dem Nächsten in die Hand. Jede Gästehand verdoppelt den Preis, ab 64 Franken
// pfeift die Kartoffel, und irgendwann platzt sie. Selber verkauft sie kein Gast: Das können nur die Köche, an den, der gerade Hunger hat.
// Was der Browser dazu zeigt: src/spiel/proben/halten.js
import { HOCHZEIT } from '../orte/hochzeit.js';
import { RAUM, freihalten } from '../grundriss.js';
import { neuesStueck, RIESE } from '../form.js';
import { versuch } from './bauen.js';

// ---------- Zahlen (Sekunden, Meter, Franken) ----------
export const H = {
  ende: 240, bild: 2.5,      // so lange dauert eine Runde, so lange steht danach das Hochzeitsfoto
  start: 1, braut: 5, knall: 7,      // durch so viele Hände gingen die Kartoffeln der Köche und die der Braut schon. Die der Braut platzt immer bei 0:07: So hat jeder das ganze Spiel einmal gesehen
  mehr: [60, 120, 180], wieder: 3,      // Kartoffeln: so viele wie Köche plus eine, und dann je eine dazu. Gegessenes und Geplatztes liegt so viel später wieder im Topf
  topf: { ab: 4, klappert: 0.5, pause: 0.8, flug: [0.5, 0.085] },      // der Topf wirft von selbst: zuerst klappert der Deckel, dann fliegt sie so lange (fest und je Meter)
  schaut: 0.5, schnitt: [3.2, 0.86, 0.8], schritt: [1.75, 1.4], dreht: 0.45,      // so lange schaut ein Gast sie an, so lange dauert sein Schnitt (erste Hand, Faktor je Hand, mindestens); so lange dreht sich die Braut um, bevor sie wirft
  tempo: [1.3, 0.1, 2.2], heim: 0.7, nah: 0.75, nahKoch: 1, abstand: 0.85, fern: [0, 0, 0.5, 0.8, 1.1], eigen: 1,      // so schnell geht er zum Nächsten (fest, je Hand, höchstens), ohne Kartoffel zurück an seinen Platz, so nah übergibt er (einem Koch auf Armlänge, und auch sonst hält er von Köchen Abstand: Näher füllt ein Kopf in der Ich-Sicht das ganze Bild). Köche (je nachdem, wie viele es sind) sowie Braut und Toni gelten als so viel weiter weg
  pfeift: 6, hoechst: 10, gefahr: 0.05,      // ab so vielen Händen pfeift sie und platzt mit 5, 10, 15 … Prozent je Sekunde, bei so vielen sofort
  weit: 1.7, weitFoto: 0.7, stock: 30, stockKoch: 8, trocknet: 20,      // so weit spritzt sie (alle zusammen fürs Foto weniger: Dort soll nicht jeder gleich aussehen), so lange sieht man es einem Gast an und so lange einem Koch, so lange ist das Parkett rutschig
  heiss: 1.5, schwer: 0.3,      // eine pfeifende hält ein Koch höchstens so lange und kommt damit kaum vom Fleck
  hungerAb: 11.5, hunger: [0, 14, 10, 8, 7], hungrige: 2, isst: 2.2,      // ab dann bekommt je nach Zahl der Köche alle so viele Sekunden jemand Hunger, höchstens so viele zugleich
  hebt: 1.5, holt: 1.6, liegt: 1.4, rutscht: 0.33, davon: 2.4,      // so lange liegt eine am Boden, bis sie jemand holt und wie schnell; so lange liegt ein Ausgerutschter, und so weit fliegt ihm seine davon
  zielt: { weit: 4, genau: 0.13, fern: 7, winkel: 0.62, hunger: 0.35 }, reicht: 2.2,      // Würfe finden freie Hände, die so nah und so nah an der Blickrichtung sind, Hungrige zuerst. Wen man genau anschaut und wer Hunger hat, darf weiter weg stehen (fern)
  toni: 120, tuba: 1.2, schuss: [8.75, 2],      // dann kommt Tuba-Toni; so lange steckt sie in der Tuba, so schnell kommt sie heraus (nach vorn, nach oben)
  foto: 216, still: 237,      // die Fotografin kommt, alle stellen sich auf; ab dann hält jeder still und lächelt
  reden: 2,      // so viele reden höchstens zugleich
};

// ---------- Texte ----------
const WORT = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
export const SAGT = {
  // Köche
  geben: ['Halten Sie mal!', 'Nur ganz kurz!', 'Sie haben so ruhige Hände.', 'Das ist hier Tradition.', 'Ich bin gleich zurück.', 'Nicht schütteln.'],
  abnehmen: ['Danke fürs Halten!', 'Das machen Sie sehr schön.', 'Die wird schon vermisst.', 'Ich übernehme.'],
  zuwerfen: ['Fang!', 'Achtung, heiss!', 'Für den, der winkt!', 'Nur noch verkaufen!'],
  verkaufen: ['Bitte sehr. Von Hand gehalten.', 'Sie ist weit gereist.', 'Vorsicht, die ist beliebt.', 'Frisch vom Nachbarn.'],
  au: ['AU!', 'Heiss! Heiss! Heiss!', 'Ui, ui, ui!', 'Die lebt!'],
  // Gäste
  nimmt: ['Oh. Ja. Gern.', 'Eine Kartoffel. Wie aufmerksam.', 'Und was mache ich jetzt damit?', 'Ich habe gehofft, dass Sie mich fragen.', 'Selbstverständlich. Ich bin im Vorstand.', 'Warm. Wie ein kleines Tier.'],
  schneidet: ['Moment. Das will gekonnt sein.', 'So hat es mein Grossvater gemacht.', 'Ein Schnitt genügt.', 'Bitte nicht sprechen.'],
  gibt: ['Halten Sie mal!', 'Nein, nein, nach Ihnen!', 'Ich glaube, die gehört Ihnen.', 'Sie wollten doch auch einmal.', 'Ich muss kurz klatschen.', 'Ich habe sie für Sie angewärmt.'],
  gibtHeiss: ['Nein, SIE!', 'Nehmen Sie. NEHMEN SIE!', 'Sie pfeift nach Ihnen!', 'Ich habe Familie!', 'Alter vor Schönheit!', 'Ich habe heute schon gehalten!'],
  drueckt: ['Halten Sie mal!', 'Das haben Sie vorhin verloren.', 'Das kommt aus Ihrer Küche.', 'Ich glaube, sie ist so weit.', 'Zurück an den Absender.'],
  vorbei: ['Ihnen nicht. Sie essen sie ja.', 'Die ist nur zum Halten.', 'Fragen Sie die Küche.', 'Ich halte. Ich verkaufe nicht.'],
  hunger: ['Riecht es hier nach Kartoffel?', 'Ich habe seit der Kirche nichts gegessen.', 'Geld spielt keine Rolle.', 'Man sprach von Torte.', 'Alle haben eine. Nur ich nicht.'],
  billig: ['Am Stück. Rustikal.', 'Fast unberührt. Schade.', 'Eine Kartoffel. Punkt.', 'Da fehlen noch ein paar Hände.'],
  gut: ['Handarbeit! Das schmeckt man.', (n) => `Durch ${WORT[n]} Hände gegangen. Vorzüglich.`, 'Ich schmecke die Tante heraus.', 'Das ist noch Handwerk.'],
  heiss: ['Sie singt noch. Herrlich frisch.', (n) => `${preis(n)} Franken? Und jeden wert.`, 'Ich habe Tränen in den Augen. Auch vor Glück.', 'Ein Gedicht. Ein heisses.'],
  voll: ['Ich sehe alles so cremig.', 'So nah war ich dem Essen heute noch nie.', 'Macht nichts. Ist alles nur gemietet.', 'Jetzt passe ich zur Braut.', 'Und die Sauce?'],
  rutscht: ['Ich sitze. Danke.', 'Ist das Parkett gewachst oder gestampft?', 'Das war Absicht.', 'Von hier unten ist es auch schön.'],
  hebt: ['Da hat jemand etwas verloren.', 'Drei Sekunden, das gilt noch.', 'Man lässt doch nichts liegen.', 'Gehört die jemandem? Dann halte ich sie mal.'],
  braut: ['Achtung, hinter mir!', 'Das ist Tradition. Glaube ich.', 'Heute werfe ich alles.'],
  tuba: ['Moment. Da steckt etwas drin.', 'Achtung, tiefes B.', 'Das gibt einen vollen Ton.', 'Köpfe einziehen, ich spiele.'],
  foto: ['Ich arbeite.', 'Ich halte nur die Kamera.'],
  // Was immer kommt: beim ersten Mal, oder in einem bestimmten Augenblick
  ersterWurf: ['Wer sie fängt, heiratet!'], ersterKnall: ['Ist das Kartoffelstock? Oh, mit Muskat.'], brautVoll: ['Weiss auf Weiss. Sieht man kaum.'], toniKommt: ['Ich habe selber eine mitgebracht.'],
  fotoKommt: ['Das Hochzeitsfoto! Alle herschauen!'], fotoBald: ['Bitte nicht abwischen.'], fotoJetzt: ['Und jetzt alle: KAR-TOF-FEL!'],
};
/** Die Zeilen der Zeitung mit ihrer Bedingung. Zahlen stimmen immer, und gewählt wird unter denen, die passen */
const ZEILEN = [
  [(e) => e.voll === e.von, (e) => `${e.voll} von ${e.von}: Auf dem Hochzeitsbild ist niemand mehr zu erkennen. Alle zufrieden.`],
  [(e) => e.teuerste >= 9, (e) => `Eine Kartoffel geht durch ${WORT[e.teuerste]} Hände und kostet ${preis(e.teuerste)} Franken: echte Handarbeit.`],
  [(e) => e.platzt >= 30, (e) => `Festzelt meldet ${e.platzt} Knalle. Die Küche spricht von Schaum.`],
  [(e) => e.geld < 200, (e) => `Alle halten Kartoffeln, ${e.satt ? 'kaum jemand' : 'niemand'} isst. Die Stimmung war trotzdem warm.`],
  [(e) => e.geld >= 3000, (e) => `Köche verdienen ${e.geld} Franken mit ${WORT[e.kartoffeln]} Kartoffeln. Die Bauern fragen nach dem Rezept.`],
  [(e) => e.voll < e.von, (e) => `Hochzeitsfoto: ${e.voll} von ${e.von} unter Kartoffelstock. Die Braut trug ohnehin Weiss.`],
  [() => true, () => 'Torte kommt nicht. Es hat niemand gefragt.'],
];

// ---------- Wer da ist ----------
const leute = ([figur, name]) => ({ figur, name, zeichen: name[0] }), HAUS = [...HOCHZEIT.gaeste, ...HOCHZEIT.daten.FEST.leute.map(leute)], BRAUT = HAUS.find((g) => g.figur === 'braut'), KELLER = HAUS.find((g) => g.figur === 'hochzeitsfotografin'), TONI = leute(['tubist', 'Tuba-Toni']);
const FAMILIE = HAUS.filter((g) => ![BRAUT, KELLER].includes(g) && g.figur !== 'saengerin');      // wer aufs Hochzeitsfoto gehört, ist immer dabei; dazu kommen ausgeloste Bekannte
const BEKANNTE = [HAUS.find((g) => g.figur === 'saengerin'), ...[['bauer', 'Bauer Chrigel'], ['jasserin', 'Trumpf-Rösli'], ['baron', 'Baron von Schmatz'], ['madame', 'Madame Pomponette'], ['tante', 'Tante Adelheid'], ['direktor', 'Herr Direktor Klunker'], ['graefin', 'Gräfin Trüffel']].map(leute)];
const TOPF = { x: 0, z: -0.4 }, BOGEN = [1.25, -2.95], TONI_AN = [2.3, -0.5], TUER = [3.5, 3.2], VORNE = [0, 2.9], ANFANG = [[-0.62, 1.62], [0.62, 1.62], [-1.65, 1.35], [1.65, 1.35]];      // der Tortenwagen mit dem Topf, neben dem Rosenbogen kommt Toni herein und geht nach vorne, die Schwingtür (dort die Fotografin), wo sie steht und wo die Köche beginnen
const STEHEN = [-1, 1].flatMap((v) => [[1.45, -0.1], [0.9, -1.7], [2.3, -2.9], [3.1, -0.9], [3.15, 0.6]].map(([x, z]) => [x * v, z]));      // die beiden vorderen etwas aussen: Sonst verdecken sie den Köchen den ersten Knall
const PAAR = [[-0.38, 0.4], [0.38, 0.4]], KINDER = [[-1.02, 0.8], [1.02, 0.8]], REIHEN = [[0, -1.25], ...[-1, 1].flatMap((v) => [[1.05, -0.08], [1.68, 0.25], [1.05, -1.2], [1.85, -0.75]].map(([x, z]) => [x * v, z]))];      // fürs Foto: das Brautpaar vor dem Topf, die Kinder daneben, die andern aussen und dahinter

// ---------- Kartoffeln ----------
const R3 = (x) => Math.round(x * 1000) / 1000, weit = (a, b) => { const x = a.x - b.x, z = a.z - b.z; return Math.sqrt(x * x + z * z); }, raster = (x) => Math.round(x / 0.6) * 0.6, dreh = (von, nach) => Math.atan2(Math.sin(nach - von), Math.cos(nach - von)), hin = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
/** Was eine Kartoffel nach so vielen Händen kostet */
export const preis = (n) => 2 ** n;
/** Die Kartoffel in diesem Ding (oder null). Die Zahl der Hände gehört ans Stück: Das Ding darum herum wechselt, z. B. wenn jemand erschrickt */
export const stueck = (d) => (d?.art === 'stuecke' ? d.teile[0] || null : null);
export const haende = (d) => stueck(d)?.haende ?? 0;
export const pfeift = (d) => haende(d) >= H.pfeift;
const kartoffel = (k, n = 0) => ({ art: 'stuecke', teile: [Object.assign(neuesStueck(k.nr++, 'kartoffel', RIESE), { haende: n })] });
/** Hat dieser Gast freie Hände? Die Fotografin nie, sie hält die Kamera */
export const frei = (g) => !g.haelt && !(g.liegt > 0) && !g.traeger && !g.fliegt && g.tut !== 'isst' && g.eigen !== 'foto';
export const kochFrei = (s) => s.da && s.raum === 's' && !s.hand && !(s.liegt > 0) && !s.traeger && !s.fliegt;
const neu = (k, g) => k.neu('gaeste/' + g.id), gaeste = (k) => k.leuteImZelt;      // eine Liste, die nur wächst (gast): Hier wird sie vielhundertmal je Sekunde durchgegangen, und jede neue Liste ist später Abfall
/** Alle Kartoffeln, die gerade unterwegs sind: { d: das Ding, o: wo, und g, s, f oder b: bei wem } */
export function alle(k) {
  const l = []; for (const g of gaeste(k)) if (g.haelt) l.push({ d: g.haelt, o: g, g }); for (const s of Object.values(k.z.sp)) if (stueck(s.hand)) l.push({ d: s.hand, o: s, s });
  for (const f of k.fluege) if (!f.weg && stueck(f.ding)) l.push({ d: f.ding, o: f, f }); for (const b of Object.values(k.z.boden)) if (stueck(b.ding)) l.push({ d: b.ding, o: b, b }); return l;
}
/** So viele müssten es gerade sein: unterwegs, im Topf und auf dem Weg dorthin */
export const soll = (k) => k.kartoffeln + H.mehr.filter((t) => k.z.t >= t).length;
/** Diese Kartoffel gibt es nicht mehr. Eine neue liegt bald im Topf */
function weg(k, p) {
  if (p.g) { p.g.haelt = null; p.g.tut = 'frei'; neu(k, p.g); } if (p.s) { p.s.hand = null; k.neu('sp/' + p.s.id); } if (p.b) { delete k.z.boden[p.b.id]; k.neu('boden/' + p.b.id); }
  if (p.f) { p.f.weg = true; k.fluege = k.fluege.filter((f) => f !== p.f); }      // sofort hinaus: fliegen schaut erst am Schluss, wer weg ist, und bis dahin finge sie noch jemand
  k.zurueck.push(k.z.t + (k.z.halten.platzt ? 1 : 2) * H.wieder);      // nach dem ersten Knall kommt eine Weile nichts: Den Satz danach soll man hören
}
/** Eine Kartoffel fliegt in T Sekunden nach (x, z), ohne dass ein Koch sie geworfen hat. von: wer sie nicht gleich wieder fangen darf */
function flug(k, d, von, x, z, T, mehr = {}) { const y = mehr.y ?? 1, f = { id: k.id(), ding: d, raum: 's', x: R3(von.x), y, z: R3(von.z), vx: (x - von.x) / T, vy: (1 - y + 4.9 * T * T) / T, vz: (z - von.z) / T, von: mehr.von ?? null, vonGast: mehr.vonGast ?? null, t: 0, ...mehr.v }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: null }); return f; }
/** Davon in irgendeine Richtung: Jemand hat losgelassen */
function davon(k, d, o, wie, mehr) { const w = k.r() * 6.283; return flug(k, d, o, o.x + Math.sin(w) * wie, o.z + Math.cos(w) * wie, 0.7, mehr); }

// ---------- Reden ----------
/** Ein Spruch aus einem Topf voll: Keiner kommt zweimal, bevor alle dran waren */
function spruch(k, was, n) { const b = (k.beutel[was] ||= []); if (!b.length) b.push(...SAGT[was].map((x) => [k.r(), x]).sort((a, c) => a[0] - c[0]).map((x) => x[1])); const x = b.pop(); return typeof x === 'function' ? x(n) : x; }
/** wer: Gast oder Koch. Es reden höchstens zwei zugleich, sonst liest niemand etwas. muss: Das kommt immer. Kurz vor und nach dem ersten Knall ist es still */
function sprich(k, wer, was, { muss = false, n = 0, zeit = 2.3 } = {}) {
  const t = k.z.t; k.mund = k.mund.filter((x) => x.bis > t && x.wer !== wer.id); if (!muss && (k.mund.length >= H.reden || k.z.halten.foto > 1 || Math.abs(t - H.knall + 0.1) < 1.3)) return;
  const text = spruch(k, was, n); k.mund.push({ wer: wer.id, bis: t + zeit }); if (wer.farbe === undefined) k.sagt(wer, text, zeit); else k.ereignis('kochsagt', { wer: wer.id, text, zeit });
}
/** Etwas geschieht erst in einem Augenblick */
const spaeter = (k, in_, was) => k.spaeter.push({ t: k.z.t + in_, was });

// ---------- Geben, nehmen, essen, platzen ----------
/** Ein Gast bekommt eine Kartoffel in die Hände. Wer Hunger hat, isst sie und zahlt. von: wer sie ihm gab (Gast oder Koch), wie: gegeben, flug, boden oder anfang */
export function nimmt(k, g, d, von, wie = 'gegeben') {
  const z = k.z, t = z.t, n = haende(d), S = z.halten, koch = z.sp[von];
  if (g.hunger) {
    const fr = preis(n); z.geld += fr; k.neu('geld'); g.hunger = 0; g.tut = 'isst'; g.seit = R3(t); g.bis = R3(t + H.isst); k.zurueck.push(t + H.wieder); S.satt++; if (n > S.teuerste) S.teuerste = n; k.neu('halten'); neu(k, g);
    k.ereignis('abgekauft', { g: g.id, n, geld: fr, wer: koch?.id || null, wie }); if (koch) sprich(k, koch, 'verkaufen'); spaeter(k, 0.9, () => { if (!(g.liegt > 0)) sprich(k, g, n >= H.pfeift ? 'heiss' : n > 2 ? 'gut' : 'billig', { muss: true, n, zeit: 2.6 }); }); return;      // zuerst klingelt die Kasse, dann kaut er, dann urteilt er. Nicht «verkauft»: So heisst es schon beim Feilschen (feilschen.js), und das Hauptspiel suchte dann ein Gericht dazu
  }
  g.haelt = d; g.von = von; schneiden(k, g, t); if (wie === 'anfang') return; k.ereignis('gehalten', { g: g.id, n, von, wie });
  if (wie === 'boden') sprich(k, g, 'hebt'); else if (g.eigen !== 'toni' && n < H.pfeift) sprich(k, g, koch || k.r() < 0.6 ? 'nimmt' : 'schneidet');
}
/** Der Schnitt mit der Handkante: je mehr Hände, desto eiliger. Der erste Knall kommt genau mit dem Schnitt */
function schneiden(k, g, t) { const st = stueck(g.haelt); let bis = t + H.schaut + Math.max(H.schnitt[2], H.schnitt[0] * H.schnitt[1] ** st.haende); if (st.knall && bis > st.knall - 0.9) bis = st.knall; g.tut = 'schneidet'; g.seit = R3(t); g.bis = R3(bis); neu(k, g); }
function platzt(k, p, foto) {
  const z = k.z, { x, z: zz } = p.o, n = haende(p.d), t = z.t, S = z.halten, r = foto ? H.weitFoto : H.weit, erster = !S.platzt && !foto, wen = gaeste(k).filter((g) => g.eigen !== 'foto' && weit(g, p.o) < r), koeche = erster ? [] : k.koeche.filter((s) => s.raum === 's' && weit(s, p.o) < r), wo = p.g ? 'gast' : p.s ? 'koch' : p.f ? 'flug' : 'boden';
  for (const g of wen) { g.stock = R3(t + H.stock); neu(k, g); } for (const s of koeche) { s.stock = R3(t + H.stockKoch); k.neu('sp/' + s.id); k.zaehle(s.id, 'geplagt'); } weg(k, p); k.ereignis('geplatzt', { x: R3(x), z: R3(zz), n, wen: [...wen, ...koeche].map((o) => o.id), wo, bei: (p.g || p.s)?.id || null, erster, foto: !!foto }); if (foto) return;
  S.platzt++; k.neu('halten'); k.pfuetze('s', x, zz, 'brei'); for (const q of Object.values(z.pfuetzen)) q.bis ??= R3(t + H.trocknet);
  const nah = (g) => Math.min(...k.koeche.map((s) => weit(s, g))); spaeter(k, erster ? 1.1 : 0.7, () => { const o = wen.filter((g) => z.gaeste[g.id] && !(g.liegt > 0)).sort((a, b) => nah(a) - nah(b))[0]; if (o) sprich(k, o, erster ? 'ersterKnall' : o.eigen === 'braut' ? 'brautVoll' : 'voll', { muss: erster, zeit: erster ? 3 : 2.3 }); });      // Zuerst ist es einen Augenblick still. Dann redet, wer den Köchen am nächsten steht
}

// ---------- Die Gäste ----------
/** Wo im Zelt man überall hinkommt, in Feldern von 20 Zentimetern: Hinter ein paar Tische kommt niemand. Einmal gerechnet, es ändert sich nie */
const FELD = 0.2; let KARTE = null;
function karte() {
  if (KARTE) return KARTE; const w = RAUM.s, nx = Math.floor((w.x1 - w.x0) / FELD) + 1, nz = Math.floor((w.z1 - w.z0) / FELD) + 1, da = new Uint8Array(nx * nz), feld = (x, z) => [Math.round((x - w.x0) / FELD), Math.round((z - w.z0) / FELD)], l = [feld(0, 1)]; da[l[0][1] * nx + l[0][0]] = 1;
  for (let i = 0; i < l.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = l[i][0] + a, Z = l[i][1] + b; if (X < 0 || Z < 0 || X >= nx || Z >= nz || da[Z * nx + X]) continue; const x = w.x0 + X * FELD, z = w.z0 + Z * FELD, q = freihalten('s', { x, z }, 0.23); if (Math.hypot(q.x - x, q.z - z) > 1e-3) continue; da[Z * nx + X] = 1; l.push([X, Z]); }
  return (KARTE = { da, nx, nz, feld, l, w });
}
const begehbar = (x, z, rund = 0) => { const K = karte(), [a, b] = K.feld(x, z); for (let i = -rund; i <= rund; i++) for (let j = -rund; j <= rund; j++) { const X = a + i, Z = b + j; if (X >= 0 && Z >= 0 && X < K.nx && Z < K.nz && K.da[Z * K.nx + X]) return true; } return false; };      // rund: auch ein Feld daneben genügt
/** Der nächste Ort, an den man kommt */
const NAEHER = new Map();
function erreichbar(x, z) {
  if (begehbar(x, z)) return { x, z }; const K = karte(), c = K.feld(x, z).join(); let best = NAEHER.get(c); if (best) return { x: best.x, z: best.z }; for (const [a, b] of K.l) { const X = K.w.x0 + a * FELD, Z = K.w.z0 + b * FELD, d = Math.hypot(X - x, Z - z); if (!best || d < best.d) best = { d, x: X, z: Z }; } NAEHER.set(c, best); return { x: best.x, z: best.z };
}
/** Von jedem Feld die Weglänge zu einem Ziel, einmal je Ziel gerechnet. Der Wegweiser der Küche braucht dafür mehrere Millisekunden, und hier gehen zwölf Leute überallhin: Das spürte man */
const WEGE = new Map(), RUNDUM = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function wege(ziel) {
  const { da, nx, nz } = karte(), c = ziel[1] * nx + ziel[0]; let lang = WEGE.get(c); if (lang) return lang; lang = new Uint16Array(nx * nz).fill(60000); lang[c] = 0;
  for (let i = 0, l = [c]; i < l.length; i++) { const p = l[i], x = p % nx, z = (p - x) / nx; for (let j = 0; j < 8; j++) { const a = RUNDUM[j][0], b = RUNDUM[j][1], X = x + a, Z = z + b, n = Z * nx + X; if (X < 0 || Z < 0 || X >= nx || Z >= nz || !da[n] || (j > 3 && (!da[z * nx + X] || !da[Z * nx + x]))) continue; const k = lang[p] + (j > 3 ? 7 : 5); if (k < lang[n]) { lang[n] = k; l.push(n); } } } WEGE.set(c, lang); return lang;
}
/** In welche Richtung man von p aus zum Ziel geht, um alle Möbel herum */
export function herum(p, ziel) {
  const K = karte(), o = erreichbar(raster(ziel.x), raster(ziel.z)), lang = wege(K.feld(o.x, o.z)), [x, z] = K.feld(p.x, p.z); let best = null, k = 1e9; if (weit(p, ziel) <= 0.6) return [ziel.x - p.x, ziel.z - p.z];
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= K.nx || Z >= K.nz) continue; const dx = K.w.x0 + X * FELD - p.x, dz = K.w.z0 + Z * FELD - p.z, d = Math.hypot(dx, dz), l = (lang[Z * K.nx + X] / 5) * FELD + d * 1.02; if (d > 0.08 && l < k) { k = l; best = [dx, dz]; } } return k < 1000 ? best : [ziel.x - p.x, ziel.z - p.z];
}
/** Ein Schritt auf das Ziel zu, um Möbel und Leute herum. Gibt zurück, wie weit es noch ist */
function geh(k, g, ziel, v, dt) {
  const d = weit(g, ziel); if (d < 0.03) { g.g = 0; return d; } const m = Math.min(v * dt, d); let dx = ziel.x - g.x, dz = ziel.z - g.z; const vx = (dx / d) * Math.min(0.25, d), vz = (dz / d) * Math.min(0.25, d), p = freihalten('s', { x: g.x + vx, z: g.z + vz }, 0.2);
  if (Math.hypot(p.x - g.x - vx, p.z - g.z - vz) > 0.02) [dx, dz] = herum(g, ziel);      // nur wenn etwas im Weg steht
  const l = Math.hypot(dx, dz) || 1, q = { x: g.x + (dx / l) * m, z: g.z + (dz / l) * m };
  for (const o of k.umher) { const koch = o.farbe !== undefined, breit = koch ? H.abstand : 0.44; if (o === g || o.traeger || o.fliegt || o.liegt > 0) continue; const a = q.x - o.x, b = q.z - o.z, e = Math.hypot(a, b); if (e > breit || e < 1e-3 || a * dx + b * dz > 0) continue; const s = (dx * b - dz * a >= 0 ? -1 : 1) * m * 0.8, r = Math.min(breit - e, m * 0.6); q.x += (a / e) * r - (b / e) * s; q.z += (b / e) * r + (a / e) * s; if (koch || o.eigen === 'foto') continue; const u = freihalten('s', { x: o.x - (a / e) * m * 0.55, z: o.z - (b / e) * m * 0.55 }, 0.2); if (begehbar(u.x, u.z)) { o.x = R3(u.x); o.z = R3(u.z); } }      // niemand geht mitten durch den andern: Man drängt sich vorbei und schiebt ihn dabei ein wenig zur Seite (einen Koch nicht, um den geht man herum). Immer weniger, als man vorwärts geht, sonst stecken zwei fest
  if (!begehbar(g.x, g.z, 1)) { const o = erreichbar(g.x, g.z), e = weit(g, o) || 1; q.x = g.x + ((o.x - g.x) / e) * Math.min(m, e); q.z = g.z + ((o.z - g.z) / e) * Math.min(m, e); } else freihalten('s', q, 0.2);      // wen es hinter die Tische verschlägt, der steigt darüber
  g.x = R3(q.x); g.z = R3(q.z); g.w = R3(Math.atan2(dx, dz)); g.g = 1; return weit(g, ziel);
}
const schau = (g, ziel, dt) => { const d = dreh(g.w, hin(g, ziel)); g.w = R3(g.w + Math.max(-4 * dt, Math.min(4 * dt, d))); };
function gast(k, wer, x, z, eigen = null) { const id = k.id(), g = { id, name: wer.name, figur: wer.figur, zeichen: wer.zeichen, raum: 's', x, z, w: 0, g: 0, geduld: 1, geduldMax: 1, zustand: 'halt', tempo: 1, liegt: 0, tut: 'frei', haelt: null, von: null, seit: 0, bis: 0, hunger: 0, stock: 0, eigen, platz: [x, z], tisch: null }; k.z.gaeste[id] = g; k.leuteImZelt.push(g); neu(k, g); return g; }      // zustand: Damit weiss die gewöhnliche Küche nichts anzufangen, und so soll es sein
function gastSchritt(k, g, dt) {
  const z = k.z, t = z.t, S = z.halten;
  if (g.liegt > 0) { g.liegt = Math.max(0, R3(g.liegt - dt)); g.g = 0; if (!g.liegt) neu(k, g); return; } g.g = 0;
  if (g.eigen === 'foto') { const o = { x: VORNE[0], z: VORNE[1] }; if (geh(k, g, o, 1.9, dt) < 0.06) g.w = R3(Math.PI); return; }
  if (S.foto > 1) return schau(g, { x: VORNE[0], z: VORNE[1] }, dt);      // Achtung, Aufnahme: Alle halten still und lächeln, was auch immer in ihren Händen pfeift
  if (g.tut === 'isst') { if (t >= g.bis) { g.tut = 'frei'; neu(k, g); } return; }
  if (!g.haelt) return ohne(k, g, dt); const st = stueck(g.haelt);
  if (g.tut === 'schneidet') {
    const s = z.sp[g.von]; if (s && t < g.seit + H.schaut && weit(g, s) < H.schritt[0]) { const w = hin(s, g), q = freihalten('s', { x: g.x + Math.sin(w) * H.schritt[1] * dt, z: g.z + Math.cos(w) * H.schritt[1] * dt }, 0.2); g.x = R3(q.x); g.z = R3(q.z); g.g = 1; }      // Von einem Koch nimmt er sie mit einem Schritt zurück: So sieht der, was er damit macht
    const o = t < g.seit + H.schaut && (z.gaeste[g.von] || z.sp[g.von]) || k.koeche.slice().sort((a, b) => weit(a, g) - weit(b, g))[0]; if (o) schau(g, o, dt); if (t < g.bis) return;      // zuerst ein Blick zu dem, von dem er sie hat, dann zu den Köchen: Sie sollen sehen, wie gut er das kann
    st.haende++; g.seit = R3(t); k.ereignis('handschnitt', { g: g.id, n: st.haende });
    if (g.eigen === 'braut') { const da = gaeste(k).filter((o) => o !== g && frei(o) && !o.eigen).sort((a, b) => weit(a, g) - weit(b, g)), l = [...da, ...k.koeche.filter(kochFrei)].filter((o) => weit(o, g) > 1.2 && weit(o, g) < 5), o = st.knall ? da[0] : l.length ? k.wahl(l) : null; g.tut = 'wirft'; g.wen = o?.id || null; g.w = R3(hin(o || { x: 0, z: 1 }, g)); g.bis = R3(t + H.dreht); sprich(k, g, st.knall ? 'ersterWurf' : 'braut', { muss: !!st.knall }); }      // Sie dreht dem Ziel den Rücken zu
    else if (g.eigen === 'toni') { g.tut = 'tuba'; g.bis = R3(t + H.tuba); k.ereignis('tuba', { g: g.id }); sprich(k, g, 'tuba', { muss: true }); } else g.tut = 'sucht'; neu(k, g); return;
  }
  if (g.tut === 'kommt') { if (geh(k, g, { x: g.platz[0], z: g.platz[1] }, 1.2, dt) < 0.1 || t > g.bis) schneiden(k, g, t); return; }
  if (g.tut === 'wirft') { if (t < g.bis) return; const d = g.haelt, o = z.gaeste[g.wen] || z.sp[g.wen] || { x: 0, z: 1 }; g.haelt = null; g.tut = 'frei'; neu(k, g); flug(k, d, g, o.x, o.z, 0.5 + weit(o, g) * 0.085, { y: 1.3, vonGast: g.id }); k.ereignis('brautwurf', { g: g.id }); return; }
  if (g.tut === 'tuba') {      // Der Trichter sitzt an seiner Seite und zeigt auf den nächsten Koch
    const o = k.koeche.slice().sort((a, b) => weit(a, g) - weit(b, g))[0]; if (o) schau(g, o, dt); if (t < g.bis) return; const d = g.haelt, s = Math.sin(g.w), c = Math.cos(g.w), von = { x: g.x + s * 0.35 - c * 0.42, z: g.z + c * 0.35 + s * 0.42 }, w = o && weit(o, g) > 1.2 ? hin(von, o) : g.w;
    g.haelt = null; g.tut = 'frei'; neu(k, g); flug(k, d, von, 0, 0, 1, { y: 0.95, vonGast: g.id, v: { vx: Math.sin(w) * H.schuss[0], vz: Math.cos(w) * H.schuss[0], vy: H.schuss[1] } }); k.ereignis('tubaschuss', { g: g.id }); return;
  }
  // Sucht die nächsten freien Hände, nur nicht die, aus denen er sie hat
  let wen = null, nah = 1e9, koch = false; for (const o of gaeste(k)) if (o !== g && o.id !== g.von && !o.hunger && frei(o)) { const d = weit(o, g) + (o.eigen ? H.eigen : 0); if (d < nah) { nah = d; wen = o; } } for (const s of k.koeche) if (s.id !== g.von && kochFrei(s)) { const d = weit(s, g) + H.fern[Math.min(4, k.leute)]; if (d < nah) { nah = d; wen = s; koch = true; } } if (!wen) return;
  const n = st.haende, hungrig = gaeste(k).find((o) => o.hunger && weit(o, g) < 1.4); if (hungrig && st.vorbei !== g.id) { st.vorbei = g.id; sprich(k, g, 'vorbei', { muss: !k.vorbei }); k.vorbei = true; }      // an einem Hungrigen geht er damit vorbei: Der würde sie ja essen
  if (geh(k, g, wen, Math.min(H.tempo[2], H.tempo[0] + H.tempo[1] * n), dt) >= (koch ? H.nahKoch : H.nah)) return; const d = g.haelt; g.w = R3(hin(g, wen)); g.haelt = null; g.tut = 'frei'; neu(k, g);
  if (koch) { const s = wen; s.hand = d; k.neu('sp/' + s.id); k.ereignis('gedrueckt', { g: g.id, wer: s.id, n }); sprich(k, g, 'drueckt', { muss: true }); return; }
  if (n >= H.pfeift || k.r() < 0.34) sprich(k, g, n >= H.pfeift ? 'gibtHeiss' : 'gibt', { zeit: 1.9 }); nimmt(k, wen, d, g.id);
}
/** Ein Gast mit freien Händen: Er holt, was am Boden liegt, geht zurück an seinen Platz und schaut sonst den Kartoffeln zu */
function ohne(k, g, dt) {
  const z = k.z, t = z.t, foto = z.halten.foto > 0;
  let b = null; if (!g.hunger) for (const id in z.boden) { const q = z.boden[id]; if (stueck(q.ding) && t - (q.seit ??= t) > H.hebt && (!b || weit(q, g) < weit(b, g))) b = q; }
  if (b && !gaeste(k).some((o) => o !== g && frei(o) && !o.hunger && weit(o, b) < weit(g, b))) { if (geh(k, g, b, H.holt, dt) < 0.45) { delete z.boden[b.id]; k.neu('boden/' + b.id); nimmt(k, g, b.ding, null, 'boden'); } return; }
  const platz = { x: g.platz[0], z: g.platz[1] }, d = weit(g, platz), besetzt = k.umher.some((o) => o.farbe !== undefined && weit(o, platz) < H.abstand); if (d > (besetzt ? 1 : foto || g.zurueck ? 0.12 : 0.9)) { g.zurueck = true; geh(k, g, platz, foto ? 1.25 : H.heim, dt); return; } g.zurueck = false;      // steht ein Koch dort, genügt es daneben: Sonst schöbe er ihn weg
  let o = null; if (foto) o = { x: VORNE[0], z: VORNE[1] }; else { let nah = 4; for (const p of k.unterwegs) { const e = weit(p.o, g); if (e < nah && e > 0.1) { nah = e; o = p.o; } } } if (o) schau(g, o, dt);
}

// ---------- Was sonst im Zelt geschieht ----------
/** Der Topf wirft: dem Koch, der am längsten leere Hände hat, sonst dem nächsten freien Gast. Einen Augenblick vorher klappert der Deckel */
function topfSchritt(k) {
  const z = k.z, t = z.t, S = z.halten, T = H.topf; while (k.zurueck.length && k.zurueck[0] <= t) { k.zurueck.shift(); S.imTopf++; k.neu('halten'); } for (; k.mehr < H.mehr.length && t >= H.mehr[k.mehr]; k.mehr++) if (H.mehr[k.mehr] !== H.toni) { S.imTopf++; k.neu('halten'); }      // die bei 2:00 bringt Toni mit
  if (!S.imTopf || t < k.topfAb) return; const s = k.koeche.filter(kochFrei).sort((a, b) => (a.leerSeit || 0) - (b.leerSeit || 0))[0], o = s || gaeste(k).filter((g) => frei(g) && !g.hunger && !g.eigen).sort((a, b) => weit(a, TOPF) - weit(b, TOPF))[0]; if (!o) return;
  if (!k.klappert) { k.klappert = true; k.topfAb = t + T.klappert; k.ereignis('klappert', {}); return; } k.klappert = false; k.topfAb = t + T.pause; S.imTopf--; k.neu('halten'); if (s) s.leerSeit = t; flug(k, kartoffel(k), TOPF, o.x, o.z, T.flug[0] + weit(o, TOPF) * T.flug[1], { y: 1.15 }); k.ereignis('topfwurf', { wer: s?.id || null, g: s ? null : o.id });
}
function hungerSchritt(k) {
  const t = k.z.t; if (t < k.hungerAb) return; k.hungerAb = t + H.hunger[Math.min(4, k.leute)] * (0.8 + 0.4 * k.r()); const G = gaeste(k), l = G.filter((g) => !g.eigen && frei(g) && !g.hunger); if (!l.length || G.filter((g) => g.hunger).length >= H.hungrige) return;
  const g = k.wahl(l); g.hunger = R3(t); neu(k, g); k.ereignis('magenknurrt', { g: g.id }); sprich(k, g, 'hunger', { muss: true });
}
/** Je teurer, desto eher: Es ist egal, ob sie jemand hält, ob sie fliegt oder am Boden liegt */
function platzSchritt(k, dt) { for (const p of alle(k)) { const n = haende(p.d), st = stueck(p.d); if (st.knall ? k.z.t >= st.knall : n >= H.hoechst || (n >= H.pfeift && k.r() < H.gefahr * (n - H.pfeift + 1) * dt)) platzt(k, p); } }
/** Eine pfeifende hält ein Koch nicht lange aus */
function kochSchritt(k, s) {
  const t = k.z.t, st = stueck(s.hand); if (s.hand) s.leerSeit = t; if (!st) { s.heissVon = null; return; } if (s.heissVon !== st.i) { s.heissVon = st.i; s.heissBis = t + (st.haende >= H.pfeift ? H.heiss : 1e9); } if (t < s.heissBis || s.liegt > 0) return;
  const d = s.hand; s.hand = null; k.neu('sp/' + s.id); davon(k, d, s, 1.8, { von: s.id }); k.ereignis('verbrannt', { wer: s.id }); sprich(k, s, 'au', { muss: true, zeit: 1.4 });      // von: Sonst finge er sie im nächsten Augenblick wieder
}
/** Wen ein Wurf hinter die Tische setzt, der rutscht im Liegen darunter hervor: Zu Fuss käme er dort nie mehr heraus */
function hervor(k, s, dt) {
  if (s.traeger || s.fliegt || begehbar(s.x, s.z, s.liegt > 0 ? 0 : 1)) return; const o = erreichbar(s.x, s.z), d = weit(s, o) || 1, m = Math.min(3 * dt, d); s.x = R3(s.x + ((o.x - s.x) / d) * m); s.z = R3(s.z + ((o.z - s.z) / d) * m); s.rutsch = null; if (s.liegt > 0.2) return; if (!s.liegt) k.neu('sp/' + s.id); s.liegt = 0.3;
}
/** Wer als Gast über Kartoffelstock geht, sitzt darin, und seine Kartoffel fliegt davon. Danach ist die Stelle blank */
function rutschSchritt(k) {
  const z = k.z, t = z.t; for (const p of Object.values(z.pfuetzen)) {
    const g = t > p.bis ? null : gaeste(k).find((o) => o.g && !(o.liegt > 0) && !o.traeger && o.eigen !== 'foto' && weit(p, o) < H.rutscht); if (!g && t <= p.bis) continue; delete z.pfuetzen[p.id]; k.neu('pfuetzen/' + p.id); if (!g) continue;
    g.liegt = H.liegt; g.g = 0; k.ereignis('ausgerutscht', { g: g.id, x: R3(p.x), z: R3(p.z) }); if (g.haelt) { const d = g.haelt; g.haelt = null; g.tut = 'frei'; davon(k, d, g, H.davon, { vonGast: g.id }); } neu(k, g); spaeter(k, 0.8, () => sprich(k, g, 'rutscht'));
  }
}
/** Fürs Hochzeitsfoto: Jeder geht an den nächsten freien Platz der Aufstellung */
function aufstellen(k) {
  const l = gaeste(k).filter((g) => g.eigen !== 'foto'), setze = (g, p) => { if (g) g.platz = p; }, kinder = l.filter((g) => ['kind', 'blumenkind'].includes(g.figur)); setze(l.find((g) => g.eigen === 'braut'), PAAR[0]); setze(l.find((g) => g.figur === 'braeutigam'), PAAR[1]); kinder.forEach((g, i) => setze(g, KINDER[i]));
  const rest = l.filter((g) => g.eigen !== 'braut' && g.figur !== 'braeutigam' && !kinder.includes(g)), plaetze = REIHEN.slice(); while (rest.length && plaetze.length) { let best = null; for (const g of rest) for (const p of plaetze) { const d = Math.hypot(g.x - p[0], g.z - p[1]); if (!best || d < best.d) best = { d, g, p }; } setze(best.g, best.p); rest.splice(rest.indexOf(best.g), 1); plaetze.splice(plaetze.indexOf(best.p), 1); }
}
function auftritte(k) {
  const z = k.z, t = z.t, S = z.halten;
  if (!k.toni && t >= H.toni) { k.toni = true; const g = gast(k, TONI, ...BOGEN, 'toni'); g.platz = TONI_AN; g.tut = 'kommt'; g.bis = R3(t + 5); k.ereignis('auftritt', { g: g.id, art: 'toni', x: g.x, z: g.z }); g.haelt = kartoffel(k, 1); sprich(k, g, 'toniKommt', { muss: true, zeit: 3 }); }
  if (!S.foto && t >= H.foto) { S.foto = 1; k.neu('halten'); const g = gast(k, KELLER, ...TUER, 'foto'); k.ereignis('tuer', { raum: 's', wucht: 1 }); k.ereignis('auftritt', { g: g.id, art: 'foto', x: g.x, z: g.z }); aufstellen(k); spaeter(k, 2.5, () => sprich(k, g, 'fotoKommt', { muss: true, zeit: 3.5 })); spaeter(k, 12, () => sprich(k, g, 'fotoBald', { muss: true })); }
  if (S.foto === 1 && t >= H.still) { S.foto = 2; k.neu('halten'); const g = gaeste(k).find((o) => o.eigen === 'foto'); if (g) sprich(k, g, 'fotoJetzt', { muss: true, zeit: 3 }); k.ereignis('stillhalten', {}); }
  if (S.foto === 2 && t >= H.ende) { for (const p of alle(k)) platzt(k, p, true); k.zurueck = []; S.imTopf = 0; const l = gaeste(k).filter((g) => g.eigen !== 'foto'); S.foto = 3; S.voll = l.filter((g) => g.stock > t).length; S.von = l.length; k.neu('halten'); k.ereignis('gruppenbild', {}); }
  if (S.foto === 3 && t >= H.ende + H.bild) k.beenden(false);
}
function spiel(k, dt) {
  const z = k.z, t = z.t, S = z.halten; { const l = k.spaeter.filter((x) => x.t <= t); if (l.length) { k.spaeter = k.spaeter.filter((x) => x.t > t); for (const x of l) x.was(); } }
  for (const s of Object.values(z.sp)) { if (s.raum === 'k' && !s.fliegt && !s.traeger) { const luft = ([x, zz]) => Math.min(9, ...k.koeche.filter((o) => o !== s && o.raum === 's').map((o) => weit(o, { x, z: zz }))), [x, zz] = ANFANG.slice().sort((a, b) => luft(b) - luft(a))[0]; Object.assign(s, { raum: 's', x, z: zz, w: Math.PI }); k.neu('sp/' + s.id); } if (!s.da && stueck(s.hand)) { const d = s.hand; s.hand = null; k.neu('sp/' + s.id); k.aufBoden('s', s.x, s.z, d); } hervor(k, s, dt); }      // wer später dazukommt, steht auch im Zelt, und zwar niemandem auf den Füssen; wer weg ist, hält nichts mehr
  if (S.foto < 2) { topfSchritt(k); hungerSchritt(k); platzSchritt(k, dt); for (const s of k.koeche) kochSchritt(k, s); }
  k.unterwegs = alle(k); k.umher = [...gaeste(k), ...k.koeche]; for (const g of gaeste(k).slice()) if (!g.traeger && !g.fliegt) gastSchritt(k, g, dt); if (S.foto < 2) rutschSchritt(k); auftritte(k);
}

// ---------- Was die Köche können ----------
/** Was ein Koch an einem Gast oder am Boden tun kann. Zum Halten sagt niemand Nein, ausser die Fotografin */
function moeglich(z, sp, id) {
  const art = id[0], o = art === 'g' ? z.gaeste[id.slice(2)] : art === 'b' ? z.boden[id.slice(2)] : null, d = stueck(sp.hand); if (!o || z.halten?.foto > 2) return []; if (art === 'b') return sp.hand ? [] : [{ a: 'aufheben', text: 'Aufheben' }];
  if (d) return o.eigen === 'foto' || frei(o) ? [{ a: 'geben', text: o.hunger ? `Verkaufen (${preis(d.haende)} Fr.)` : 'Halten Sie mal!' }] : []; return !sp.hand && o.haelt ? [{ a: 'abnehmen', text: 'Abnehmen' }] : [];
}
/** Wohin ein Wurf gemeint war: freie Hände, möglichst genau in Blickrichtung, Hungrige zuerst */
function gemeint(k, s, w) {
  let best = null; const Z = H.zielt; for (const o of [...k.koeche.filter((x) => x !== s && kochFrei(x)), ...gaeste(k).filter(frei)]) { const d = weit(o, s), u = Math.abs(dreh(w, hin(s, o))); if (d > (o.hunger || u < Z.genau ? Z.fern : Z.weit) || d < 0.6 || u > Z.winkel) continue; const g = u + d * 0.05 - (o.hunger ? Z.hunger : 0); if (!best || g < best.g) best = { g, o, d }; } return best;
}

export const HALTEN = versuch(HOCHZEIT, {
  id: 'probe-halten', name: 'Halten Sie mal!', art: 'Versuch 3',
  kurz: 'Heisse Kartoffeln für höfliche Gäste: Jede Hand verdoppelt den Preis. Verkauft sie, bevor sie platzen!',
  ankunft: 'Jede Hand verdoppelt den Preis der Kartoffel. Verkauft sie einem Hungrigen, bevor sie platzt!',
  gaeste: [BRAUT, ...FAMILIE, ...BEKANNTE, KELLER, TONI],      // alle, die vorkommen können: So sind ihre Figuren geladen, bevor es losgeht
  umbau: { HINDERNISSE: { ...HOCHZEIT.plan.HINDERNISSE, s: { eckig: [], rund: [...HOCHZEIT.plan.HINDERNISSE.s.rund, [TOPF.x, TOPF.z, 0.35]] } } },
  regeln: { sterne: false }, daten: { FEST: null, ABEND: { ...HOCHZEIT.daten.ABEND, dauer: H.ende }, SAALWURF: { treff: 0.55 } },
  haken: {
    aufBoden(alt, raum, x, z, ding) { const p = raum === 's' && stueck(ding) ? erreichbar(x, z) : { x, z }; return alt(raum, p.x, p.z, ding); },      // hinter den Tischen läge sie bis zum Schluss: Sie rollt hervor
    aufraeumen(alt) {
      alt(); this.leuteImZelt = []; const k = this, z = k.z, S = (z.halten = { imTopf: 0, platzt: 0, teuerste: 0, satt: 0, foto: 0 }); z.torte = z.fest = null; z.t = 0; for (const [x, zz] of [...STEHEN, ...REIHEN, ...ANFANG]) herum(TOPF, { x, z: zz });      // von einer richtigen Hochzeit vorher bleibt nichts übrig, und die häufigsten Wege sind gerechnet, bevor es losgeht
      Object.assign(k, { zurueck: [], mehr: 0, toni: false, topfAb: H.topf.ab, klappert: false, hungerAb: H.hungerAb, spaeter: [], mund: [], beutel: {}, vorbei: false, geklopft: {}, umher: [], kartoffeln: k.leute + 1 });
      const los = (l) => l.map((x) => [k.r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), wer = los([...FAMILIE, ...los(BEKANNTE).slice(0, STEHEN.length - FAMILIE.length)]); STEHEN.forEach(([x, zz], i) => gast(k, wer[i], x, zz));
      const b = gast(k, BRAUT, 0, -2.9, 'braut'), d = kartoffel(k, H.braut); stueck(d).knall = H.knall; nimmt(k, b, d, null, 'anfang');
      for (const s of Object.values(z.sp)) Object.assign(s, { heissVon: null, leerSeit: 0, gab: false, stock: 0 }); k.koeche.forEach((s, i) => Object.assign(s, { raum: 's', x: ANFANG[i][0], z: ANFANG[i][1], w: R3(hin({ x: ANFANG[i][0], z: ANFANG[i][1] }, TOPF)), hand: kartoffel(k, H.start) }));
    },
    gaesteSchritt(alt, dt) { spiel(this, dt); },
    aktionen: (z, sp, id) => moeglich(z, sp, id),
    bTun(alt, s, m) {
      const k = this, z = k.z, id = String(m.z || ''), A = moeglich(z, s, id).find((a) => a.a === m.a); if (!A || s.liegt > 0 || s.traeger || s.fliegt) return; if (m.a === 'aufheben') return alt(s, m); const g = z.gaeste[id.slice(2)]; if (weit(g, s) > H.reicht) return;
      if (g.eigen === 'foto') return sprich(k, g, 'foto', { muss: z.halten.foto < 2 });
      if (m.a === 'geben') { const d = s.hand; s.hand = null; k.neu('sp/' + s.id); const wars = g.hunger; if (!wars) { k.zaehle(s.id, 'gelogen'); if (!s.gab) { s.gab = true; k.beutel.geben = SAGT.geben.slice(1).concat(SAGT.geben[0]); } sprich(k, s, 'geben', { zeit: 1.7 }); } nimmt(k, g, d, s.id); return; }      // die erste gibt jeder mit den Worten, nach denen der Versuch heisst
      s.hand = g.haelt; g.haelt = null; g.tut = 'frei'; k.neu('sp/' + s.id); neu(k, g); k.ereignis('abgenommen', { g: g.id, wer: s.id, n: haende(s.hand) }); sprich(k, s, 'abnehmen', { zeit: 1.7 });
    },
    bWurf(alt, s, m) {
      const vorher = this.fluege.length; alt(s, m); const f = this.fluege[vorher]; if (!f || !stueck(f.ding)) return; f.wurf = true; const b = gemeint(this, s, m.w); if (!b) return;
      const T = 0.42 + b.d * 0.085; f.vx = R3((b.o.x - f.x) / T); f.vz = R3((b.o.z - f.z) / T); f.vy = R3((1.05 - f.y + 4.9 * T * T) / T); if (b.o.farbe !== undefined) sprich(this, s, 'zuwerfen', { zeit: 1.6 });
    },
    treffbar() { return this.z.halten.foto > 2 ? [] : gaeste(this).filter(frei); },
    gastGetroffen(alt, f, g) { if (!stueck(f.ding) || (f.vonGast === g.id && f.t < 0.6)) return; f.weg = true; if (f.wurf) this.zaehle(f.von, 'gasttreffer'); nimmt(this, g, f.ding, f.von || f.vonGast, 'flug'); },      // ohne die Frist finge die Braut ihren eigenen Wurf
    durchTuer(alt, f) { f.vz = -Math.abs(f.vz) * 0.4; f.z = RAUM.s.z1 - 0.3; },      // die Küche ist leer und bleibt zu
    bTuer(alt, s) { if (s.liegt > 0 || s.traeger || s.fliegt || this.uhr - (this.geklopft[s.id] ?? -9) < 4) return; this.geklopft[s.id] = this.uhr; this.ereignis('tuer', { raum: 's', wucht: 0.12, wer: s.id }); this.ereignis('zugesperrt', { wer: s.id }); },
    saalSieht() {}, staunen() {}, stern() {}, hinweis: () => null,
    beenden(alt, zu) {
      alt(zu); const z = this.z, S = z.halten, e = z.ende, h = (e.halten = { platzt: S.platzt, teuerste: S.teuerste, satt: S.satt, voll: S.voll ?? 0, von: S.von ?? gaeste(this).length }); const l = ZEILEN.filter(([passt]) => passt({ ...h, geld: e.geld, kartoffeln: soll(this) })), z_ = l.length > 1 ? this.wahl(l.slice(0, -1)) : l[0]; e.zeile = z_[1]({ ...h, geld: e.geld, kartoffeln: soll(this) }); this.neu('ende');
    },
    zahlen: (e, geld) => [[geld(e.geld), 'eingenommen'], [e.halten.teuerste ? `${preis(e.halten.teuerste)} Fr.` : 'keine', e.halten.teuerste ? `die teuerste, ${e.halten.teuerste === 1 ? 'eine Hand' : `${e.halten.teuerste} Hände`}` : 'verkauft'], [e.halten.platzt, 'geplatzt'], [`${e.halten.voll} von ${e.halten.von}`, 'unter Kartoffelstock']],
  },
});
