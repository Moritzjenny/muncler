// Alle Spielregeln eines Abends in der Muncler Cuisine.
// Läuft auf dem Server (eine Küche je Runde) und beim Alleinspielen direkt im Browser.
// z ist der ganze Zustand als einfache Daten; was sich ändert, wird mit neu('pfad') vorgemerkt und verschickt.
import { STATIONEN, RAUM, TISCHE, PFANNEN, STUHL, THEKE, EINGANG, PLAN, freihalten, heraus, vorTuer, hinterTuer, nebenTuer, tuerBlick, wegweiser, HINDERNISSE, amOrt } from './grundriss.js';
import { koerper, neuesStueck, dreheZurueck, braeunen, braunVon, SORTEN, MAX_SCHNITTE, tiefe, drehungUm, zerteilen, ecken } from './form.js';
import * as BASIS from './daten.js';
import { makel, nenne } from './sicht.js';
import { aktionen, abstand, ortVon, MAX_TEILE, TELLER_TEILE, hatGeraet, spuelerFrei, steht, kaffeeVoll, kelleDrin, bierArt, unfug } from './aktionen.js';
import { bratStand, istGar } from './hinweis.js';
import { FINALE, ORTE, gaesteVon, regeln, datenVon, gerichteVon } from './orte/index.js';
import { flinkWarte, flinkTun, flinkSchritt, legeAuf, wasWird, auslegen, anDenRand, haeufeln, abspringen } from './flink.js';
import { HUETTE_REGELN, HUETTE_BEFEHLE } from './huette.js';
import { festAufraeumen, festBefehl, festTun, festFallen, festSchritt } from './fest.js';
import { fahrtAufraeumen, fahrtBefehl, fahrtTun, fahrtSchritt } from './fahrt.js';
import { feilAuf, feilTun, feilSchritt, feilWelt, feilAntwort, feilAufraeumen, verkauft, buhGast, istKind, leichterGast } from './feilschen.js';
import { anDieNase, nasenziel } from './nase.js';
import { luxusTun, luxusSchritt, luxusMakel, luxusMal, luxusFliegt, luxusAufraeumen } from './luxus.js';
import { haubeTun, haubeBefehl, haubeGast, haubeSchritt, haubeTrifft, haubeZu, haubeZeile, haubeAufraeumen, haubeSchluss } from './haube.js';
import { hatLetzten, letzterKommt, letzterWer, letzterDa, letzterMal, letzterVorher, letzterFehlt, letzterAufraeumen, nochDa, schlingt, ausklang } from './letzter.js';
import { suendenbock, beschuldigen, schuldSchritt, schuldFlug, schuldAufraeumen } from './schuld.js';
import { kochAnzuenden, brennt, brennerTun, brennerSchritt, brennerAufraeumen, brennerZeile, anwaermen } from './brenner.js';
import { muehleTun, muehleBefehl, muehleSchritt, muehleAufraeumen, muehleZeile, pfeffern } from './muehle.js';
import { loescherBefehl, loescherTun, loescherSchritt, loeschStrahl, schaumMakel, gastSchaeumen, loescherAufraeumen, schaumZeile } from './loescher.js';
import { bHoch, davongeflogen, zumHaufen, nochOben } from './luft.js';
import { vergleicht, genauso, verglichen, spruchliste, einsetzen, frecheAntwort, frechGesagt, knabbert, satt, kartenZeile, kartenAufraeumen } from './speisekarte.js';
import { danach, eigene, franken, wirtGeld } from './anzahlung.js';
import { leihen, kenntAus, hinschauen } from './leihgabe.js';
import { wurfziel, anflug, streift, daneben } from './wurf.js';
import { schneidet, heppBogen, zuwurf, behalten, bVerpasst, heppVorbei } from './hepp.js';
import { verschluckt, grussSchritt, erschuettert, grussAufraeumen, grussZeile } from './gruss.js';
import { getroffen, duckt, miterlebt, haeltAn, haelt, gastziel, bFangen, ausHunger, inDieTuba, platzt, schlachtSchritt, schlachtAufraeumen, schlachtSchluss, schlachtZeile } from './schlacht.js';
import { dackelAnmelden, dackelAufraeumen, dackelBleibt, dackelFaengt, dackelFlug, dackelGast, dackelHalten, dackelLage, dackelLos, dackelRuf, dackelSchluss, dackelSchritt, dackelSpur, dackelTun, dackelVomBrett, dackelZeile, hundAus } from './dackel.js';
import { HALLE, einsatz, lagerAufraeumen, lagerBefehl, lagerTun, lagerSchritt, insLager, hallenwand, geraetFliegt, geraetFaellt } from './lager.js';

// Zahlen, Texte und Regeln des Orts, an dem die Küche steht, die gerade rechnet (umgestellt wird ganz unten, vor jeder Methode)
let D = BASIS, REGEL = regeln(FINALE);
/** So hoch liegt hier der Boden: überall null, ausser auf der Rampe und im Lieferwagen der Lagerhalle */
const grund = (p) => PLAN.HOCH?.(p.x, p.z) || 0;

const R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000;
export const GEWICHT = { falsch: 3, fehlt: 3, roh: 3, dreck: 3, verbrannt: 3, salz: 3, wunsch: 2, matsch: 2, trocken: 2, klotz: 2, fad: 1.5, sauce: 1.5, trockenteller: 1.5, falschetunke: 1.5, gemischt: 1.5, gruen: 1, kaese: 1 };
GEWICHT.geschieden = 2;      // Berghütte: das Fondue, das niemand in Achten gerührt hat
GEWICHT.halbleer = 1.5;      // Speisewagen: Die Suppe ist unterwegs übergeschwappt (fahrt.js)
GEWICHT.schaum = 2;      // Vor lauter Schaum aus dem Feuerlöscher sieht er kein Essen mehr (loescher.js)
const SCHLUESSEL = ['t', 'z', 'a', 'r', 'wen', 'gast', 'fuer', 'i', 'k', 'art', 'wunsch', 'was'];      // diese Felder einer Nachricht dienen als Schlüssel: Ein Objekt darin liesse das Nachschlagen werfen
/** In der Fritteuse, für jedes Stück: warten, gut (gar und golden, raus damit), eilt (gleich schwarz), schwarz */
const frittStand = (t) => { const b = Math.max(...t.b); return b > D.GAR.verbrannt ? 'schwarz' : b > D.GAR.eilt ? 'eilt' : istGar(t, 'gebraten') && b > D.GAR.wenden ? 'gut' : 'warten'; };
const bremse = (b) => { for (const [ab, f] of D.HERD.bremse) if (b > ab) return f; return 1; };
/** Wie eine Meldung den Gast nennt: am Tisch nach der Nummer, an der Schiene beim Namen */
/** Ist der Teller schon bezahlt (feilschen.js), kommt jetzt nur noch das Trinkgeld. Hat er auch etwas getrunken, steht das dabei */
const trinkgeld = (g) => (g.gezahlt === undefined ? {} : { tip: g.weingeld ? 'glas' : 'nur' });
const amTisch = (g) => (REGEL.ausgabe === 'tisch' && STATIONEN[g.tisch]?.nr ? `Tisch ${STATIONEN[g.tisch].nr}` : g.name);      // am Stammtisch kennt man sich beim Namen
/** Was hier zum Essen getrunken wird, wo es keinen Wein gibt: Kaffee aus der Maschine oder eine Stange vom Zapfhahn (Zahlen und Sprüche) */
const trank = () => (REGEL.getraenk === 'zapf' ? D.BIER : D.KAFFEE);
/** Weg eines Gastes von (x, z) im Gästebereich zum Ausgang */
const hinaus = (x, z) => PLAN.hinaus(x, z).map((q) => [...q]);
const ort = (p) => [p.x, p.z];
const leererTeller = () => ({ art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] });
const leereSchale = () => ({ zutat: null, n: 0, k: 0, b: 0 });
/** Gilt hier die Rollenbahn? An der Raststätte, an der Chilbi und in der Mensa kommt der Gast selbst an die Durchreiche */
const bahn = () => REGEL.ausgabe === 'schiene' || REGEL.ausgabe === 'schoepftisch' || REGEL.ausgabe === 'klappe';
/** Chilbi: Die Gäste stehen draussen an, zahlen gleich an der Klappe und essen im Stehen */
const klappe = () => REGEL.ausgabe === 'klappe';
const zahl = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : 0);
/** Die Lage eines Stücks aus einer Nachricht übernehmen: begrenzt und mit sauberer Drehung */
const lage = (t, n, hoch = 0.7) => { t.p = [0, 1, 2].map((i) => R4(zahl(n.p?.[i], -0.7, i === 1 ? hoch : 0.7))); const q = [0, 1, 2, 3].map((i) => zahl(n.q?.[i], -1, 1)), l = Math.hypot(...q); t.q = l > 0.1 ? q.map((x) => R4(x / l)) : [0, 0, 0, 1]; };
/** Einer aus der Liste. Steht nur einer drin, wird nicht gewürfelt */
/** Was auf diesem Teller liegt, in einem halben Satz */
const daLiegt = (teile) => { const zahl = {}; for (const x of teile) zahl[x.z] = (zahl[x.z] || 0) + 1; const l = Object.keys(zahl); return l.length > 2 ? 'ein Durcheinander' : l.map((k) => (zahl[k] > 1 ? `ein Häufchen ${D.ZUTATEN[k].name}` : koerper(teile.find((x) => x.z === k)).anteil > 0.7 ? D.ZUTATEN[k].ein : `ein Stück ${D.ZUTATEN[k].name}`)).join(' und '); };
const eins = (k, l) => (l.length > 1 ? k.wahl(l) : l[0]);

export class Kueche {
  /** senden(spielerId | null für alle, nachricht, ausser) · r: Zufall · notiz(ereignis, daten): für die Statistik */
  constructor({ senden, r = Math.random, notiz = () => {} }) {
    this.senden = senden; this.r = r; this.notiz = notiz;
    this.nr = 1; this.offen = new Set(); this.uhr = 0; this.garUhr = 0; this.ortUhr = 0; this.fluege = []; this.hepp = new Map(); this.fort = {};      // fort: seit wann jemand die Verbindung verloren hat
    this.wuensche = []; this.werke = {};      // welche Wünsche schon da waren, was jeder Koch heute angestellt hat
    this.neuGekauft = []; this.neuDa = []; this.letzte = [];
    this.gehabt = new WeakMap(); this.geuebt = new Set(); this.lehren = {};      // wer schon einmal «Teurer!» gesagt hat, und wie oft ein Gast für jemanden gewartet hat, der es noch nie tat (feilschen.js)
    amOrt(FINALE); D = datenVon(FINALE); REGEL = regeln(FINALE);      // stufe: der wievielte Abend der Laufbahn (0: freies Spiel an einem festen Ort), abend: der wievielte an diesem Ort
    this.z = { phase: 'warten', ort: FINALE, stufe: 0, abend: 1, car: null, kasse: 0, besitz: [], karte: [], verrueckt: [], t: 0, sterne: D.STERNE, geld: 0, sp: {}, gef: {}, boden: {}, pfuetzen: {}, gaeste: {}, tische: {}, geraete: { loescher: true, mopp: true }, hummer: { los: false, raum: 'k', x: 0, z: 0, w: 0 }, stapel: 4, ziel: null, lager: {}, bereit: {}, laedt: {}, ab: 0, vorliebe: [], dabei: null, leih: [] };      // ab ziel: die Lagerhalle (lager.js). leih: was heute nur geliehen ist (leihgabe.js)
    this.z.bezahlt = eigene([]);      // die Orte, die euch gehören (anzahlung.js)
    this.aufraeumen();
  }
  neu(pfad) { this.offen.add(pfad); }
  id() { return String(this.nr++); }
  /** Eines aus der Liste. Aus festen Listen (daten.js) kommt nichts zum zweiten Mal, solange noch etwas anderes übrig ist: Ein Witz ist nur einmal neu */
  wahl(l) { const u = this.r(); if (l.length < 3) return l[Math.floor(u * l.length)]; let da = this.gehabt.get(l); if (!da) this.gehabt.set(l, (da = new Set())); if (da.size >= l.length) { const letztes = [...da].pop(); da.clear(); da.add(letztes); } const frei = [...l.keys()].filter((i) => !da.has(i)), i = frei[Math.floor(u * frei.length)]; da.add(i); return l[i]; }
  ereignis(e, daten = {}, an = null, ausser) { this.senden(an, { t: 'e', e, ...daten }, ausser); }
  melden(text, art = 'info') { this.ereignis('meldung', { text, art }); }
  get koeche() { return Object.values(this.z.sp).filter((s) => s.da); }
  /** Anzahl Köche, mindestens 1: danach richten sich Zeiten und Mengen */
  get leute() { return Math.max(1, this.koeche.length); }
  /** Spielt die Welt gerade so verrückt (Vollmond, Bohnerwachs …)? Das gibt es nur in einem Versuch (proben/ausrede.js) */
  hat(m) { return this.z.verrueckt.includes(m); }
  /** Für die Titel am Ende: was hat dieser Koch heute angestellt? */
  zaehle(id, was, n = 1) { if (id === undefined || this.z.phase !== 'abend') return; const w = (this.werke[id] ||= {}); w[was] = (w[was] || 0) + n; }

  aufraeumen() {
    const z = this.z; z.gef = {};
    for (const id in STATIONEN) {
      const a = STATIONEN[id].art;
      if (a === 'brett') z.gef[id] = { teile: [], wer: null };
      if (a === 'pfanne') z.gef[id] = { teile: [], wer: null, hitze: 2, feuer: 0, glut: 0, warm: 0 };      // warm: Der Rest einer Portion wird warm gehalten (flink.js)
      if (a === 'topf') z.gef[id] = { teile: [], wer: null, hitze: 2, feuer: 0, salz: 0, ruhe: 0, warm: 0 };
      if (a === 'pass') z.gef[id] = { teller: null, wer: null, gast: null };      // gast: wer an der Tablettschiene gerade davorsteht
      if (a === 'zapf') z.gef[id] = { wer: null, teile: [] };      // der Zapfhahn: wer gerade zapft
      if (a === 'kaffee') z.gef[id] = { tasse: false, seit: 0, ueber: false, wer: null };      // tasse: Es läuft gerade eine voll, seit dieser Spielzeit
      if (a === 'spuele') z.gef[id] = { teile: [], schmutzig: 0, wer: null, drin: 0, bis: 0, sauber: 0 };      // Geschirrspüler: drin = so viele Teller laufen gerade (bis zu dieser Spielzeit), sauber = so viele warten hinter der offenen Klappe
      if (a === 'fritteuse') z.gef[id] = { teile: [], wer: null, hitze: 2, feuer: 0, glut: 0, warm: 0 };
      if (a === 'schneider') z.gef[id] = { teile: [], wer: null, laeuft: 0 };      // laeuft: bis zu dieser Spielzeit rattert sie
      if (a === 'kessel') z.gef[id] = { zutat: null, n: 0, k: 0, b: 0, ruhe: 0, zeit: 0, kippt: false, schale: null, wer: null };      // n: Portionen. kippt: Er läuft gerade aus, in die Schale davor (schale) oder auf den Boden
      if (a === 'schale') z.gef[id] = { schale: null, reserve: null, wer: null };      // ein Platz im Schöpftisch: Steht dort eine Schale, ist sie { zutat, n, k, b }. reserve: die Schale im Fach darunter
    }
    z.tische = Object.fromEntries(TISCHE.map((t) => [t, { gast: null, dreckig: false, wer: null, glas: 0, neben: 0, fleck: 0 }]));      // wer: schenkt hier gerade ein, glas: so voll ist das Glas, neben: so viel ging gerade daneben, fleck: so gross ist der Fleck im Tischtuch
    Object.assign(z, { car: null, stamm: null, boden: {}, pfuetzen: {}, gaeste: {}, geraete: { loescher: true, mopp: true }, hummer: { los: false, raum: 'k', x: -3.5, z: -2.2, w: 0 }, stapel: D.ABEND.teller[this.leute], zwoelf: D.MITTAG ? D.MITTAG.vor[this.leute] : 0, tuerAuf: !D.MITTAG, kebab: 0, kommen: D.MITTAG ? this.mittagSoll() : 0 });      // zwoelf: Bis zu dieser Spielzeit wird in der Mensa vorgekocht, dann geht die Tür auf
    for (const s of Object.values(z.sp)) Object.assign(s, { hand: null, mini: null, regt: this.uhr, ruht: false, liegt: 0, rutsch: null, traeger: null, fliegt: null, eimer: false, schaum: 0, schwips: 0, zwick: 0, schonung: {}, fleck: null, tut: null });      // schaum, schwips, zwick: bis zu dieser Zeit (z.t), schonung: { Streich: bis }, fleck: { art, bis }, tut: { art, z, bis }: mitten in einem Handgriff (flink.js)
    const H = D.ABEND.hummer; this.fluege = []; this.hepp.clear(); this.plan = { gast: z.stufe === 1 ? 1 : 4, draussen: [], kontrolle: D.ABEND.kontrolleNach, hummer: H.ab + this.r() * H.dazu, hummerMal: H.mal[this.leute], ersatz: [], car: D.CAR ? (D.CAR.zeiten[Math.min(z.abend, D.CAR.zeiten.length - 1)] || []).map((t) => t + (this.r() * 2 - 1) * D.CAR.streuung) : [], tusch: D.TUSCH ? (D.TUSCH.zeiten[Math.min(z.abend, D.TUSCH.zeiten.length - 1)] || []).map((t) => t + (this.r() * 2 - 1) * D.TUSCH.streuung) : [], tuschAn: false }; this.werke = {}; this.carMal = 0; this.danach = {}; this.schliffUhr = 0;      // danach: was jemand schon gedrückt hat, während er noch beschäftigt war
    this.gekommen = 0; this.zahlen = { bedient: 0, gegangen: 0, vertuscht: 0, entdeckt: 0, erfuellt: 0, trinkgeld: 0, braende: 0, wein: 0, car: 0, kebab: 0, tusch: 0 }; this.ohneTisch = 0; this.album = []; this.kontrollen = 0; this.fragen = {}; schuldAufraeumen(this); kartenAufraeumen(this); this.ausschank = {}; this.stammPlan = null; this.leerGelaeutet = 0;      // car: so viele aus dem Reisecar wurden satt
    if (D.HUETTE) this.huetteAufraeumen();      // Berghütte: Holzofen, Scheiterbeige, Caquelon und der Fahrplan der Gondel (huette.js)
    leihen(this); feilAufraeumen(this); luxusAufraeumen(this); letzterAufraeumen(this); muehleAufraeumen(this); haubeAufraeumen(this); if (D.FEST) festAufraeumen(this);      // Hochzeit am See: Die Gesellschaft steht schon im Zelt (fest.js)
    brennerAufraeumen(this); loescherAufraeumen(this); grussAufraeumen(this); schlachtAufraeumen(this); dackelAufraeumen(this);
    if (D.FAHRT) fahrtAufraeumen(this);      // Speisewagen: der Fahrplan, die Torte, die Kanne (fahrt.js)
    if (D.LAGER) lagerAufraeumen(this);      // Lagerhalle: Fächer und Ladewagen (lager.js)
  }

  // ---------- Spieler ----------
  beitreten(id, name, wunsch) {
    const z = this.z; let s = z.sp[id];
    if (!s) {
      if (Object.keys(z.sp).length >= D.MAX_SPIELER) return null;
      const frei = D.FARBEN.map((_, i) => i).filter((i) => !Object.values(z.sp).some((x) => x.farbe === i));
      const farbe = frei.includes(wunsch) ? wunsch : frei[0], [x, zz] = PLAN.START(farbe); s = z.sp[id] = { id, name, farbe, raum: 'k', x, z: zz, w: Math.PI, g: 0, hand: null, mini: null, liegt: 0, da: true };      // der Platz gehört zur Farbe: So stehen nie zwei am selben Fleck, auch wenn die erste Farbe frei bleibt
      if (z.phase === 'abend' && this.koeche.length > 1) { z.stapel++; this.neu('stapel'); }
    }
    s.da = true; s.name = name; this.neu('sp/' + id);
    this.senden(id, { t: 'alles', id, v: D.VERSION, z: this.zustandFuer() });
    this.ereignis('kommt', { name, farbe: s.farbe }, null, id);
    return s;
  }
  zustandFuer() { return { ...this.z, ...(this.z.dackel ? { dackel: dackelSpur(this) } : {}), sp: Object.fromEntries(Object.entries(this.z.sp).map(([k, s]) => [k, { ...s }])) }; }
  abwesend(id) { const s = this.z.sp[id]; if (s) { s.da = false; this.fort[id] = this.uhr; this.miniZu(s); if (['koch', 'gast', 'geraet', 'muehle'].includes(s.hand?.art)) { const d = s.hand; s.hand = null; this.fallen(s, d, s.x, s.z + 0.5); } this.neu('sp/' + id); } }
  verlassen(id) {
    const s = this.z.sp[id]; if (!s) return;
    this.miniZu(s); if (s.hand) this.fallen(s, s.hand, s.x, s.z);
    delete this.z.sp[id]; this.neu('sp/' + id); for (const p of ['bereit', 'laedt']) if (id in this.z[p]) { delete this.z[p][id]; this.neu(p); } this.ereignis('geht', { name: s.name, farbe: s.farbe });
  }
  miniZu(s) {
    if (!s.mini) return; const id = s.mini, g = this.z.gef[id], t = this.z.tische[id]; s.mini = null; s.gepumpt = 0; this.neu('sp/' + s.id);
    if (this.z.haube) haubeZu(this, s);
    if (g) { g.wer = null; heppVorbei(this, id); nochOben(this, s, id); this.neu('gef/' + id); } else if (t) { t.wer = null; this.neu('tische/' + id); this.weinUrteil(s, id); }      // am Tisch wurde eingeschenkt: Jetzt schaut der Gast ins Glas
  }

  // ---------- Wünsche der Spieler ----------
  befehl(id, m) {
    const s = this.z.sp[id]; if (!s || !m || typeof m !== 'object' || SCHLUESSEL.some((k) => m[k] !== null && typeof m[k] === 'object')) return;
    if (this.z.haube && haubeBefehl(this, s, m)) return;      // unter der Silberhaube (haube.js)
    if (D.FEST && festBefehl(this, s, m)) return;      // Hochzeit am See: eigene Nachrichten ({ t: 'fest' })
    if (D.FAHRT && fahrtBefehl(this, s, m)) return;      // Speisewagen: eigene Nachrichten ({ t: 'fahrt' })
    if (D.LAGER && lagerBefehl(this, s, m)) return;      // Lagerhalle: bereit sein, Einsatz wählen, Ladeliste (lager.js)
    if (muehleBefehl(this, s, m)) return;      // Pfeffermühle: Beim Umdrehen räumt sie jemanden ab ({ t: 'schwenk' }, muehle.js)
    if (loescherBefehl(this, s, m)) return;      // Feuerlöscher: Solange die Taste gedrückt ist, spritzt er ({ t: 'spritzen' }, loescher.js)
    if (m.t === 'halle') { if (this.z.phase === 'ende') this.inDieHalle(); return; }      // die Zeitung ist gelesen: zurück in die Lagerhalle
    const f = { o: this.bOrt, tuer: this.bTuer, tun: this.bTun, wurf: this.bWurf, mini: this.bMini, stand: this.bStand, weg: this.bWeg, hoch: this.bHoch, verpasst: this.bVerpasst, fangen: this.bFangen, hitze: this.bHitze, name: this.bName, ruf: this.bRuf, start: this.bStart, sturz: this.bSturz, sauber: this.bSauber, packen: this.bPacken, zappeln: this.bZappeln, rempeln: this.bRempeln, plagen: this.bPlagen, schenken: this.bSchenken, kaufen: this.bKaufen, spender: this.bSpender, schoepfen: this.bSchoepfen, roesti: this.bRoesti, zapfen: this.bZapfen }[m.t];
    if (D.HUETTE && typeof m.t === 'string' && Object.hasOwn(HUETTE_BEFEHLE, m.t)) return this[HUETTE_BEFEHLE[m.t]](s, m);      // Berghütte: das Ei aufschlagen, im Fondue eine Acht rühren
    if (m.t !== 'o') s.regt = this.uhr; if (f) f.call(this, s, m);
  }
  // ---------- Kasse und Küchengeräte ----------
  /** Was die Küche von früher mitbringt: Geld in der Kasse und gekaufte Geräte (merkt sich der Browser dessen, der die Küche aufmacht) */
  /** dazu: Wer später in die Küche kommt, bringt seine Geräte mit (nicht mitten im Abend); die Kasse bleibt die dessen, der aufgemacht hat */
  ausstatten(d, dazu) {
    if (!d || typeof d !== 'object') return; const z = this.z; if (!dazu) { this.neuling = d.neuling === true; this.kennt = kenntAus(d.kennt); this.hund = hundAus(d.hund); }      // neuling: Er hat noch nie gefeilscht (feilschen.js). kennt: Diese Geräte hatte er schon einmal (leihgabe.js). hund: Wie oft und wann der Dackel schon da war (dackel.js)
    if (!dazu && Number.isFinite(d.kasse)) { z.kasse = Math.max(0, Math.min(99999, Math.round(d.kasse))); this.neu('kasse'); }
    if (!dazu && Array.isArray(d.wagen)) { z.vorliebe = Object.keys(D.GERAETE).filter((g) => d.wagen.slice(0, 40).includes(g)).sort((a, b) => d.wagen.indexOf(a) - d.wagen.indexOf(b)); this.neu('vorliebe'); }      // was zuletzt auf dem Ladewagen stand
    if (!dazu && Array.isArray(d.bezahlt)) { z.bezahlt = eigene(d.bezahlt.slice(0, 40)); this.neu('bezahlt'); if (z.bezahlt.includes(d.wirt)) { z.wirt = d.wirt; this.neu('wirt'); } }      // Orte gehören wie die Kasse dem, der aufmacht. Wer dazukommt, bekommt sie in seinem Browser dazu (haupt.js)
    if (!Array.isArray(d.besitz) || d.besitz.length > 40 || (dazu && z.phase === 'abend')) return;
    const mehr = Object.keys(D.GERAETE).filter((g) => d.besitz.includes(g) && !z.besitz.includes(g)); if (!mehr.length) return;
    z.besitz = Object.keys(D.GERAETE).filter((g) => mehr.includes(g) || z.besitz.includes(g)); this.neu('besitz'); if (D.LAGER) insLager(this, mehr, !dazu); if (dazu) { this.neuGekauft.push(...mehr); this.ereignis('mitgebracht', { was: mehr }); }
  }
  /** Ein Gerät kaufen: zwischen den Abenden, aus der gemeinsamen Kasse. In der Lagerhalle steht es danach in seinem Fach */
  bKaufen(s, m) {
    const z = this.z, G = Object.hasOwn(D.GERAETE, m.was) ? D.GERAETE[m.was] : null; if (!G || z.phase === 'abend' || z.besitz.includes(m.was) || z.kasse < G.preis) return;
    z.kasse -= G.preis; z.besitz.push(m.was); this.neuGekauft.push(m.was); this.neu('kasse'); this.neu('besitz'); if (D.LAGER) insLager(this, [m.was]); this.ereignis('gekauft', { was: m.was, wer: s.id }); this.notiz('gekauft', { was: m.was, abend: z.abend, name: s.name });
  }
  /** Der Saucenspender beim Anrichten: Der erste Druck sitzt (die Sauce legt der Browser des Spielers auf den Teller), jeder weitere geht daneben auf den Boden */
  bSpender(s) { const st = STATIONEN[s.mini]; if (!st || st.art !== 'pass' || !hatGeraet(this.z, 'spender') || this.z.phase !== 'abend') return; s.gepumpt = (s.gepumpt || 0) + 1; const daneben = s.gepumpt > 1; if (daneben) this.pfuetze(s.raum, s.x - 0.35, s.z + (this.r() - 0.5) * 0.5, 'sauce'); this.ereignis('spender', { wer: s.id, z: s.mini, daneben }); }
  /** Die Karte von heute: was neu ist, sicher, dazu zufällig vom Rest (KARTE in daten.js). Gerichte mit «braucht» nur, wenn das Gerät da ist */
  karteZiehen() {
    const z = this.z, K = D.KARTE, G = D.GERICHTE, mit = z.dabei || z.besitz, da = gerichteVon(z.ort).filter((g) => G[g].ab <= z.abend && (!G[g].braucht || mit.includes(G[g].braucht)));
    const neu = da.filter((g) => (G[g].braucht ? this.neuGekauft.includes(G[g].braucht) : G[g].ab === z.abend && z.abend > 1)), rest = da.filter((g) => !neu.includes(g)).map((g) => [this.r(), g]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const gross = K.gross[Math.min(z.abend, K.gross.length - 1)], karte = [...neu]; let einfach = 0;
    for (const g of rest) { if (karte.length >= gross) break; if (G[g].einfach && z.abend > 1 && ++einfach > K.einfach) continue; karte.push(g); }
    this.neuDa = [...neu]; this.neuGekauft = this.neuGekauft.filter((g) => !mit.includes(g)); this.letzte = []; return karte;      // was gekauft, aber daheim geblieben ist, bleibt neu
  }
  bOrt(s, m) {
    if (![m.x, m.z, m.w].every(Number.isFinite) || s.liegt > 0 || s.traeger || s.fliegt) return;
    const w = RAUM[s.raum]; if (m.r !== s.raum || (m.p && m.p !== this.z.phase)) return;      // p: Das hat er noch in der Halle abgeschickt, und jetzt steht er in der Küche: Sonst schaute er zu Beginn der Schicht irgendwohin
    const x = s.x, z = s.z; s.x = R3(Math.max(w.x0, Math.min(w.x1, m.x))); s.z = R3(Math.max(w.z0, Math.min(w.z1, m.z))); s.w = R3(m.w); s.n = Number.isFinite(m.n) ? Math.round(Math.max(-1.3, Math.min(1.2, m.n)) * 20) / 20 : 0; { const l = Math.hypot(s.x - x, s.z - z); if (l > 0.02) s.regt = this.uhr; if (l < 1.5) this.zaehle(s.id, 'weg', l); } s.g = m.g === 2 ? 2 : m.g ? 1 : 0; if (s.g === 2) s.spurt = this.uhr;
  }
  bTuer(s, m) {
    if (m.r && m.r !== s.raum) return; const von = vorTuer(s.raum);      // Er ist schon drüben, die Antwort war nur noch unterwegs: Sonst stiesse ihn das zweite Mal gleich wieder hinaus
    if (Math.hypot(s.x - von.x, s.z - von.z) > 1.6 || s.mini || s.liegt > 0 || s.traeger || s.fliegt) return;
    const raum = s.raum === 'k' ? 's' : 'k', halb = Math.min(0.45, RAUM[raum].tuerBreite / 2 - 0.3), seit = Math.max(-halb, Math.min(halb, nebenTuer(s.raum, s))), da = vorTuer(raum, 0.6, seit), davor = vorTuer(raum, 0.35, seit * 0.5), stoss = 3.2 * RAUM[raum].hinein;      // man kommt dort heraus, wo man hineingeht
    s.raum = raum; s.x = da.x; s.z = da.z; s.w = R3(tuerBlick(raum)); this.neu('sp/' + s.id); this.ereignis('tuer', { raum, wer: s.id });
    for (const o of this.koeche) if (o !== s && o.raum === raum && !o.liegt && !o.traeger && !o.fliegt && Math.hypot(o.x - davor.x, o.z - davor.z) < 0.62) this.hinfallen(o, 'bonk', RAUM[raum].quer ? stoss : 0, RAUM[raum].quer ? 0 : stoss);
  }
  bMini(s, m) {
    if (!m.an) { const id = s.mini; this.miniZu(s); if (id && m.fertig && this.z.gef[id]) { const g = this.z.gef[id]; if (g.teller) { const t = g.teller; t.fertig = true; t.von = s.id; if (this.z.gaeste[m.fuer]) t.fuer = String(m.fuer); this.neu('gef/' + id); this.ereignis('fertig', { z: id, wer: s.id }); const gast = this.z.gaeste[g.gast]; if (REGEL.ausgabe === 'schoepftisch' && gast?.zustand === 'wartet') { s.hand = t; g.teller = null; this.servieren(gast, s); } } else if (typeof m.raus === 'string' && m.raus.startsWith('nehmen') && 'hitze' in g) this.bTun(s, { z: id, a: m.raus }); } if (id && STATIONEN[id]?.art === 'spuele' && !s.hand) { const g = this.z.gef[id]; if (g.teile.length && g.teile.every((t) => t.d <= 0.05)) this.bTun(s, { z: id, a: 'nehmen' }); } return; }      // raus: alles gar, gleich aus der Pfanne oder dem Topf mitnehmen. Was man in der Spüle gewaschen hat, nimmt man auch gleich mit: Sonst liegt es dort den Tellern im Weg
    if (s.mini || typeof m.z !== 'string' || !aktionen(this.z, s, m.z).some((a) => a.a === 'mini') || abstand(this.z, s, m.z) > 2.5) return;
    const g = this.z.gef[m.z]; if (g.hitze === 0) { g.hitze = STATIONEN[m.z].art === 'topf' ? 2 : 1; if (g.warm === 2) g.warm = 1; }      // nach einem Brand war die Platte aus: klein weiterkochen
    s.mini = m.z; g.wer = s.id; this.neu('gef/' + m.z); this.neu('sp/' + s.id);
  }
  bHitze(s, m) { const g = this.z.gef[m.z]; if (g && 'hitze' in g && s.mini === m.z && [1, 2, 3].includes(m.s)) { g.hitze = m.s; this.neu('gef/' + m.z); } }
  bRuf(s, m) { if (Number.isInteger(m.i) && D.RUFE[m.i] && this.uhr - (s.gerufen ?? -9) > 0.8) { s.gerufen = this.uhr; this.ereignis('ruf', { wer: s.id, i: m.i }); if (m.i === D.BUH) this.erschrecken(s); if (D.HUNDERUF.includes(m.i)) dackelRuf(this, s); } }
  bStart() {
    const z = this.z; if (z.phase === 'abend') return;
    if (z.phase === 'ende' && !this.geschlossen) this.weiter(); this.los();
  }
  // ---------- Die Laufbahn ----------
  /** Wo gespielt wird. stufe: der n-te Abend der Laufbahn (orte/index.js). Ohne Stufe ist es freies Spiel: an einem festen Ort, am Abend abend */
  einstellen(wo) {
    const z = this.z; if (z.phase === 'abend') return; const e = einsatz(wo);
    Object.assign(z, { stufe: e.stufe, abend: e.abend, gastOrt: e.gastOrt }); this.umziehen(e.ort); this.neu('stufe'); this.neu('abend');
  }
  /** In die Lagerhalle: Hier wartet die Mannschaft vor jeder Schicht (lager.js). wo: der nächste Einsatz, wie bei einstellen. Ohne: der, der jetzt dran ist (nach einem Skandal derselbe noch einmal) */
  inDieHalle(wo) {
    const z = this.z; if (z.phase === 'abend') return; const e = einsatz(wo || (z.phase === 'ende' && !this.geschlossen ? danach(z) : { stufe: z.stufe, ort: z.gastOrt || z.ziel || z.ort, abend: z.abend }));
    Object.assign(z, { phase: 'warten', ziel: e.ort, stufe: e.stufe, abend: e.abend, gastOrt: e.gastOrt }); delete z.ende; this.umziehen(HALLE);
  }
  /** Der nächste Abend: im freien Spiel am selben Ort, in der Laufbahn eine Stufe weiter, vielleicht an einem neuen Ort, wenn der bezahlt ist (danach in anzahlung.js) */
  weiter() { const z = this.z, n = danach(z); z.abend = n.abend; if (!z.stufe) return; z.stufe = n.stufe; this.neu('stufe'); this.umziehen(n.ort); }
  /** An einen anderen Ort: Dort gilt ein anderer Grundriss, und alle stehen wieder in der Küche */
  umziehen(ort) {
    const z = this.z; if (ort === z.ort) return; z.ort = ort; amOrt(ort); D = datenVon(ort); REGEL = regeln(ort); z.verrueckt = []; this.aufraeumen();
    for (const s of Object.values(z.sp)) { const [x, zz] = PLAN.START(s.farbe); Object.assign(s, { raum: 'k', x, z: zz, w: Math.PI }); }
    this.senden(null, { t: 'alles', v: D.VERSION, z: this.zustandFuer() }); this.offen.clear();
  }
  /** Der Abend beginnt */
  los() {
    this.z.verrueckt = []; this.aufraeumen(); for (const g of this.z.leih) this.kennt?.add(g); this.z.karte = this.karteZiehen(); if (D.STAMM) this.stammEinrichten(); hinschauen(this);
    Object.assign(this.z, { phase: 'abend', t: 0, sterne: D.STERNE, geld: 0 }); this.geschlossen = false; delete this.z.ende; dackelAnmelden(this);
    this.notiz('abend', { abend: this.z.abend, ort: this.z.ort, koeche: this.koeche.length });
    this.senden(null, { t: 'alles', v: D.VERSION, z: this.zustandFuer() }); this.offen.clear();
    this.ereignis('start', { abend: this.z.abend, ort: this.z.ort, karte: this.z.karte });
  }

  bTun(s, m) {
    if (flinkWarte(this, s, m)) return; const z = this.z, id = String(m.z || ''), liste = aktionen(z, s, id), akt = liste.find((a) => a.a === m.a);
    if (!akt || s.mini || s.traeger || s.fliegt || abstand(z, s, id) > 2.2) return;
    const st = STATIONEN[id], gid = st?.pass || id, g = z.gef[gid], h = s.hand, fertig = (e, d) => { this.neu('sp/' + s.id); if (g) this.neu('gef/' + gid); if (e) this.ereignis(e, { z: id, wer: s.id, ...d }); };
    const [was, nur] = m.a.split(':'), holen = () => { const t = nur ? g.teile.filter((x) => x.z === nur) : g.teile; g.teile = nur ? g.teile.filter((x) => x.z !== nur) : []; if ('hitze' in g && !g.teile.length) { g.glut = 0; g.hitze = 2; g.warm = 0; } return t; };
    if (feilTun(this, s, id, was) || brennerTun(this, s, id, was) || luxusTun(this, s, id, was) || muehleTun(this, s, id, was) || haubeTun(this, s, id, was) || loescherTun(this, s, id, was) || dackelTun(this, s, id, was)) return;      // «Teurer!» und wecken (feilschen.js), der Flambierbrenner (brenner.js), der Hummer (luxus.js), die Pfeffermühle (muehle.js), sich selber servieren (haube.js), den Löscher abstellen (loescher.js), den Dackel füttern (dackel.js)
    if (D.LAGER && lagerTun(this, s, st, was, nur, (e, d) => { this.neu('sp/' + s.id); this.ereignis(e, { z: id, wer: s.id, ...d }); })) return;      // Lagerhalle: kaufen, nehmen, aufladen (lager.js)
    if (D.HUETTE && this.huetteTun(s, id, was, nur)) return;      // Berghütte: Ofen, Scheiterbeige, Caquelon (huette.js)
    if (D.FEST && festTun(this, s, id, was, fertig)) return;      // Hochzeit am See: Blechwagen, Belegplatz, Kühlkisten, Rolltisch, Tortenplatz
    if (D.FAHRT && fahrtTun(this, s, id, was, fertig)) return;      // Speisewagen: die Kaffeekanne, und wer im Tunnel serviert
    if (flinkTun(this, s, id, was, nur, fertig)) return;      // Vorrat, ZACK am Brett, Herd, Portionen, Sauce, Abwasch: ein Druck je Handgriff (flink.js)
    switch (was) {
      case 'mini': return this.bMini(s, { z: id, an: true });
      case 'hinwerfen': { const d = s.hand; s.hand = null; this.neu('sp/' + s.id); this.fallen(s, d, s.x - Math.sin(s.w) * 0.45, s.z - Math.cos(s.w) * 0.45); z.geraete.loescher = false; this.neu('geraete'); s.hand = { art: 'loescher' }; return fertig('nimmt'); }      // Es brennt: Da überlegt man nicht, wohin mit dem Teller
      case 'nehmen':
        if (st.art === 'vorrat' && D.ZUTATEN[st.zutat].sack) { s.hand = { art: 'sack', zutat: st.zutat }; return fertig('nimmt'); }      // Mensa: Das kommt sackweise in den Kessel
        if (st.art === 'schalen') { s.hand = { art: 'schale', ...leereSchale() }; return fertig('klirr'); }
        if (st.art === 'schale' && (!g.schale || kelleDrin(g.schale))) { s.hand = { art: 'schale', ...g.reserve }; g.reserve = null; return fertig('klirr'); }      // oben steht nichts Leeres: Dann ist die leere im Fach darunter gemeint
        if (st.art === 'kessel' || st.art === 'schale') { s.hand = { art: 'schale', ...g.schale }; g.schale = null; if (g.kippt) g.kippt = false; return fertig('klirr'); }
        if (st.art === 'teller') { this.stapeln(-1); s.hand = leererTeller(); return fertig('klirr'); }
        if (st.art === 'loescher' || st.art === 'mopp') { z.geraete[st.art] = false; this.neu('geraete'); s.hand = { art: st.art }; return fertig('nimmt'); }
        if (st.art === 'wein') { s.hand = { art: 'wein', rest: D.WEIN.glaeser }; return fertig('klirr'); }      // eine Flasche: rest Gläser sind noch drin
        if (st.art === 'pass' || st.art === 'luke') { s.hand = g.teller; g.teller = null; return fertig('klirr'); }
        if (st.art === 'kaffee') { s.hand = { art: 'kaffee', voll: R3(kaffeeVoll(g, z.t)) }; g.tasse = g.ueber = false; return fertig('klirr'); }
        s.hand = { art: 'stuecke', teile: holen() }; if ('salz' in g) { if (new Set(s.hand.teile.map((t) => t.z)).size > 1) s.hand.bruehe = true; for (const t of s.hand.teile) t.salz = g.salz; if (!g.teile.length) g.salz = 0; } return fertig('nimmt');
      case 'zurueck':
        if (st.art === 'teller') this.stapeln(1); else if (st.art === 'loescher' || st.art === 'mopp') { z.geraete[st.art] = true; this.neu('geraete'); } else if (st.art === 'becken') { z.hummer.los = false; z.hummer.getragen = false; this.neu('hummer'); this.plan.hummer = z.t + D.ABEND.hummer.pause + this.r() * 60; s.hand = null; return fertig('platsch'); }
        s.hand = null; return fertig('legt');
      case 'ablegen': {
        const neu = h.teile; s.hand = null;
        if (st.art === 'schneider') { this.schneiden(g, neu); return fertig('schneidet'); }
        this.hinein(gid, neu, s.id);
        fertig(st.art === 'spuele' ? 'platsch' : 'legt');
        if (st.art === 'spuele') this.bMini(s, { z: id, an: true });
        return;
      }
      case 'auflegen': {
        if (st.art === 'teller') { this.stapeln(-1); s.hand = leererTeller(); this.aufTeller(s.hand, h.teile); if (h.bruehe) s.hand.bruehe = true; return fertig('klirr'); }
        if (h.art === 'stuecke') { this.aufTeller(g.teller, h.teile); if (h.bruehe) g.teller.bruehe = true; s.hand = null; g.setzen = s.id; return fertig('legt'); }
        const t = holen(); this.aufTeller(h, t, st.art === 'topf' ? g.salz : 0); if (st.art === 'topf') { if (new Set(t.map((x) => x.z)).size > 1) h.bruehe = true; if (!g.teile.length) g.salz = 0; }
        return fertig('legt');
      }
      case 'einfuellen': Object.assign(g, { zutat: h.zutat, n: D.KESSEL.sack, k: 0, b: 0, ruhe: 0, zeit: 0, kippt: false, gar: false, setztAn: false, schwarz: false }); s.hand = null; return fertig('platsch', { kessel: true });
      case 'ruehren': g.ruhe = 0; g.setztAn = false; this.zaehle(s.id, 'geruehrt'); return fertig('ruehrt');
      case 'unterstellen': { const b = h || leereSchale(); g.schale = { zutat: b.zutat, n: b.n, k: b.k, b: b.b }; s.hand = null; return fertig('klirr'); }
      case 'kippen': g.kipptBis = R3(z.t + D.KESSEL.halten); if (g.kippt) return; Object.assign(g, { kippt: true, daneben: 0, nass: false }); return fertig('kippt');      // er läuft, solange jemand den Hebel hält (der Browser schickt das immer wieder)
      case 'leeren': Object.assign(g, { zutat: null, n: 0, k: 0, b: 0, ruhe: 0, zeit: 0, kippt: false, gar: false, setztAn: false, schwarz: false }); return fertig('platsch', { kessel: true });
      case 'reserve': g.reserve = { zutat: h.zutat, n: h.n, k: h.k, b: h.b }; s.hand = null; return fertig('klirr');
      case 'hoch': { const alt = g.schale; g.schale = g.reserve; g.reserve = alt; return fertig('klirr'); }      // die volle Schale kommt herauf, die leere wandert ins Fach darunter
      case 'tauschen': { const alt = g.schale; g.schale = { zutat: h.zutat, n: h.n, k: h.k, b: h.b }; s.hand = { art: 'schale', ...alt }; return fertig('klirr'); }
      case 'abstellen':
        if (st.art === 'schale') { g.schale = { zutat: h.zutat, n: h.n, k: h.k, b: h.b }; s.hand = null; return fertig('klirr'); }
        if (st.art === 'spuele') { const n = h.anzahl || 1; s.hand = null; if (spuelerFrei(z, n)) { g.drin += n; g.bis = R3(z.t + D.GERAET.spueler.dauer); return fertig('spuelt'); } g.schmutzig += n; return fertig('klirr'); }
        g.teller = h; g.setzen = h.teile.length && !h.sauce.length ? s.id : null; s.hand = null; return fertig('klirr');      // Liegt schon Sauce darauf, bleibt alles, wie es ist: Sonst hinge sie danach in der Luft
      case 'starten': Object.assign(g, { tasse: true, seit: R3(z.t), ueber: false }); return fertig('kaffeeAn');
      case 'trinken': s.hand = null; s.wach = R3(z.t + D.KAFFEE.wach); this.zaehle(s.id, 'kaffee'); return fertig('schluerf');
      case 'reichen': { const gast = z.gaeste[g.gast]; if (!h) { s.hand = g.teller; g.teller = null; this.neu('gef/' + gid); } return this.servieren(gast, s); }      // über die Durchreiche: aus der Hand, oder der Teller, der dort schon steht
      case 'kaffee': {
        const gast = z.gaeste[g.gast], K = D.KAFFEE, art = h.voll < K.gut[0] ? 'knapp' : h.voll <= K.gut[1] ? 'gut' : 'voll', geld = Math.round((K.preis * (art === 'knapp' ? 0.5 : 1) + (art === 'gut' ? K.trinkgeld : 0)));
        s.hand = null; Object.assign(gast, { glas: true, weingeld: geld, geduld: Math.min(gast.geduldMax, gast.geduld + K.geduld) }); this.zahlen.wein++; if (art === 'gut') this.zaehle(s.id, 'wein'); this.neu('gaeste/' + gast.id);
        this.sagt(gast, this.wahl(K.sagt[art]), 3); this.notiz('kaffee', { art, name: s.name }); return fertig('eingeschenkt', { g: gast.id, art, geld, kaffee: true });
      }
      case 'laeuten': return this.laeuten(s);
      case 'bier': return this.bierHin(s, id);
      case 'ausraeumen': z.stapel += g.sauber; g.sauber = 0; this.neu('stapel'); return fertig('klirr');
      case 'weg':
        if (h.art === 'teller') { const voll = h.sauce.length > 0; s.hand = REGEL.karton ? null : voll ? { art: 'teller', dreckig: true, anzahl: 1, teile: [], sauce: [] } : leererTeller(); } else if (h.art === 'schale') s.hand = { art: 'schale', ...leereSchale() }; else s.hand = null;
        return fertig('muell');
      case 'loeschen':
        this.feuerKleiner(id, s, 0.16); loeschStrahl(this, s, id);
        return fertig('loescht', { aus: !g.feuer });
      case 'aufheben': {
        const b = z.boden[id.slice(2)]; delete z.boden[id.slice(2)]; this.neu('boden/' + id.slice(2)); if (b.ding.art === 'stuecke') this.zaehle(s.id, 'boden');
        if (!h) s.hand = b.ding; else if (h.art === 'stuecke') h.teile.push(...b.ding.teile); else this.aufTeller(h, b.ding.teile);
        return fertig('nimmt');
      }
      case 'wischen': delete z.pfuetzen[id.slice(2)]; this.neu('pfuetzen/' + id.slice(2)); return fertig('wischt');
      case 'fangen': this.zaehle(s.id, 'hummer'); z.hummer.los = false; z.hummer.getragen = true; this.neu('hummer'); s.hand = { art: 'hummer' }; return fertig('gefangen');
      case 'ablenken': return this.ablenken(z.gaeste[id.slice(2)], s);
      case 'bestellung': return this.bestellen(z.gaeste[z.tische[id].gast], s);
      case 'wein': { const t = z.tische[id]; this.ausschank[id] = { glas: t.glas, rest: h.rest }; t.wer = s.id; t.neben = 0; s.mini = id; this.neu('tische/' + id); return fertig('entkorkt'); }      // das Einschenken ist ein Minispiel am Tisch (bSchenken, weinUrteil)
      case 'servieren': return this.servieren(z.gaeste[z.tische[id].gast], s);
      case 'abraeumen': Object.assign(z.tische[id], { dreckig: false, glas: st.stamm ? z.tische[id].glas : 0, fleck: 0 }); this.neu('tische/' + id); if (h) h.anzahl++; else s.hand = { art: 'teller', dreckig: true, anzahl: 1, teile: [], sauce: [] }; return fertig('klirr');
    }
  }
  /** Dieses Feuer wird um so viel kleiner. Liefert true, wenn es damit aus ist */
  feuerKleiner(id, s, um) { const g = this.z.gef[id]; g.feuer = Math.max(0, R3(g.feuer - um)); if (g.feuer) return false; this.geloescht(id); this.zaehle(s.id, 'geloescht'); this.melden('Feuer gelöscht. Nichts passiert. Niemand sagt etwas.', 'gut'); this.notiz('geloescht', { name: s.name }); return true; }
  /** Ein Teller vom Stapel oder zurück. Kartonteller gehen nie aus: Dort bleibt der Stapel, wie er ist */
  stapeln(n) { if (REGEL.karton) return; this.z.stapel += n; this.neu('stapel'); }
  /** Die Schneidemaschine: jedes ganze Stück in gleiche Scheiben quer zur längsten Seite, schon Geschnittenes noch einmal mittendurch. Die Scheiben liegen aufgefächert da */
  schneiden(g, l) {
    const S = D.GERAET.schneider, aus = [];
    l.forEach((t, nr) => {
      Object.assign(t, { p: [0, 0, 0], q: [0, 0, 0, 1] }); const e = ecken(koerper(t)), min = [9, 9, 9], max = [-9, -9, -9]; for (let i = 0; i < e.length; i += 3) for (let j = 0; j < 3; j++) { min[j] = Math.min(min[j], e[i + j]); max[j] = Math.max(max[j], e[i + j]); }
      let a = 0; for (const j of [2, 1]) if (max[j] - min[j] > max[a] - min[a] + 0.001) a = j; const n = t.s.length ? 2 : S.scheiben, achse = [0, 0, 0]; achse[a] = 1;
      const seite = (paar, d, oben) => { if (!paar) return null; const [u, v] = paar, uOben = koerper(u).mitte[a] > d; return uOben === oben ? u : v; }, da = [];
      for (let i = 0; i < n; i++) { const von = min[a] + ((max[a] - min[a]) * i) / n, bis = min[a] + ((max[a] - min[a]) * (i + 1)) / n; let x = t; if (i > 0) x = seite(zerteilen(x, achse, von), von, true); if (x && i < n - 1) x = seite(zerteilen(x, achse, bis), bis, false); if (x) da.push(x); }
      const scheiben = da.length > 1 ? da : [t]; scheiben.forEach((x, i) => { x.i = this.nr++; const quer = a === 2 ? 0 : 2, laengs = a === 1 ? 0 : a; x.p = [0, R4(-min[1]), 0]; x.p[quer] = R4((nr - (l.length - 1) / 2) * 0.09); x.p[laengs] = R4(x.p[laengs] + (i - (scheiben.length - 1) / 2) * 0.005); aus.push(x); });
    });
    g.teile = aus; g.laeuft = R3(this.z.t + S.dauer);
  }
  sorte(z, n) { if (z !== 'steak') return Math.floor(this.r() * n); const a = this.z.abend, r = this.r(); return r < 0.3 ? 0 : r < 0.7 - a * 0.05 ? 1 : r < 0.88 ? 2 : 3; }

  // Stücke in ein Gefäss legen. Die genaue Lage rechnet danach der Browser des Spielers (setzen) mit echter Physik.
  hinein(gid, neu, wer) {
    const g = this.z.gef[gid], art = STATIONEN[gid].art;
    if (art === 'pfanne') { if (g.warm === 2) anDenRand(g.teile); auslegen(neu, g.teile); } else if (art === 'brett' && neu.some((t) => t.s.length)) haeufeln(neu, g.teile, [0, 0], 0.14); else this.verteilen(neu, g.teile.length, art === 'brett' ? 0.2 : 0.1); g.teile.push(...neu); g.setzen = g.von = wer; if ('hitze' in g) { g.warm = 0; if (g.hitze === 0) g.hitze = 2; }
    if (art === 'topf') { g.ruhe = Math.min(g.ruhe, 8); for (const t of neu) t.d = Math.min(t.d, 0.3); }
    this.neu('gef/' + gid);
  }
  /** Aufs Geschirr damit, jedes an seinen Platz (legeAuf in flink.js). gericht: was es werden soll; sonst ergibt es sich aus dem, was beisammen ist */
  aufTeller(teller, neu, salz = 0, gericht = wasWird(this.z, [...teller.teile, ...neu])) { for (const t of neu) { if (t.salz) { salz = Math.max(salz, t.salz); delete t.salz; } } legeAuf(teller, neu, gericht); teller.salz += salz; teller.fertig = false; }
  verteilen(neu, schon, weit) {
    neu.forEach((t, i) => {
      const n = schon + i, gross = neu.length + schon, r = gross <= 1 ? 0 : weit * Math.sqrt((n + 0.5) / gross), w = n * 2.4, k = koerper(t);
      const flach = neu.length === 1 && !t.s.length; if (flach && t.z !== 'steak') t.q = [0, 0, 0, 1];
      let tief = 0; for (const f of k.flaechen) for (const p of f.p) { const [x, y, zz, ww] = t.q, yy = 2 * (x * y + zz * ww) * p[0] + (1 - 2 * (x * x + zz * zz)) * p[1] + 2 * (y * zz - x * ww) * p[2]; if (yy < tief) tief = yy; }
      const m = k.mitte; t.p = [R4(Math.cos(w) * r - (flach ? 0 : m[0] * 0.3)), R4(-tief), R4(Math.sin(w) * r)];
    });
  }

  // Ergebnis aus einem Minispiel (oder vom Setzen): Formen und Lage der Stücke
  bStand(s, m) {
    const gid = String(m.z || ''), g = this.z.gef[gid], st = STATIONEN[gid]; if (!g || !st) return;
    const darf = s.mini === gid || (g.setzen === s.id && !g.wer && !m.oben); if (!darf || !Array.isArray(m.teile)) return; if (st.art === 'brett') s.oben = !!m.oben;      // oben: Es fliegt noch (luft.js). Wer nicht mehr am Brett steht, von dem gilt so etwas nicht mehr
    const ziel = g.teller || g; if (!Array.isArray(ziel.teile)) { g.setzen = null; return; }      // nichts da, dessen Lage man melden könnte (ein Pass ohne Teller)
    if (st.art === 'brett' && m.schnitt) {
      const alt = new Map(ziel.teile.map((t) => [t.i, t])), neu = [], da = new Set();
      for (const n of m.teile.slice(0, TELLER_TEILE + 4)) {
        if (!n || typeof n !== 'object') continue; const von = alt.get(n.von ?? n.i); if (!von || !Number.isInteger(n.i) || n.i > 2 ** 31 || da.has(n.i) || (!alt.has(n.i) && n.i < 1e6)) continue; da.add(n.i);      // neue Nummern würfelt der Browser, über einer Million
        if (!Array.isArray(n.s) || n.s.length % 4 || n.s.length > MAX_SCHNITTE * 4 || n.s.some((x) => !Number.isInteger(x) || Math.abs(x) > 20000)) continue;
        const t = { ...von, i: n.i, s: n.s.slice(), b: [...von.b] }; if (koerper(t).anteil < 0.004) continue; lage(t, n, 1.6); neu.push(t);
      }
      if (neu.length) { behalten(this, s, ziel.teile, m.teile, neu, m.luft > 0); if (neu.length > ziel.teile.length) this.zaehle(s.id, 'schnitte'); ziel.teile = neu; if (m.luft > 0) { const n = Math.min(9, Math.round(m.luft)); this.zahlen.luft = (this.zahlen.luft || 0) + n; this.ereignis('hackt', { z: gid, wer: s.id, n }); } }      // luft: so viele Treffer in der Luft seit der letzten Meldung
    } else { const alt = new Map(ziel.teile.map((t) => [t.i, t])); for (const n of m.teile.slice(0, 40)) { if (!n || typeof n !== 'object') continue; const t = alt.get(n.i); if (t) lage(t, n, st.art === 'brett' ? 1.6 : st.art === 'pfanne' ? 2 : 0.7); } }
    if (g.teller && s.mini === gid) {      // Sauce: [x, y, z, r] in Millimetern; ein fünfter Wert 1 heisst: aus der zweiten Flasche (Chilbi: Ketchup)
      const liste = (l, n, k, auch = k) => (Array.isArray(l) ? l.slice(0, n).filter((x) => Array.isArray(x) && (x.length === k || x.length === auch) && x.every(Number.isFinite)).map((x) => x.map((y) => Math.round(zahl(y, -999, 999)))) : null);
      const s0 = ziel.sauce.length, g0 = ziel.gruen.length; ziel.sauce = liste(m.sauce, 90, 4, PLAN.TUNKE2 ? 5 : 4)?.map((x) => (x[4] ? [...x.slice(0, 4), 1] : x.slice(0, 4))) || ziel.sauce; ziel.gruen = liste(m.gruen, 14, 4) || ziel.gruen; this.zaehle(s.id, 'sauce', Math.max(0, ziel.sauce.length - s0)); this.zaehle(s.id, 'gruen', Math.max(0, ziel.gruen.length - g0)); if (Number.isFinite(m.salz)) ziel.salz = Math.round(zahl(m.salz, 0, 200)); if (Number.isInteger(m.dreh)) ziel.dreh = ((m.dreh % 4) + 4) % 4;      // in welcher Richtung auf dem Teller gemalt wird
    }
    if (st.art === 'topf' && s.mini === gid) { if (Number.isFinite(m.salz)) g.salz = Math.round(zahl(m.salz, 0, 200)); if (m.ruehrt) g.ruhe = 0; }
    g.setzen = null; this.neu('gef/' + gid);
  }
  bHoch(s, m) { bHoch(this, s, m); }
  bFangen(s) { bFangen(this, s); }      // «Fangen!»: was ein Gast wirft (schlacht.js)
  bVerpasst(s, m) { bVerpasst(this, s, m); }
  bWeg(s, m) {                          // ein Stück ist vom Brett gefallen oder aus der Pfanne geflogen
    const gid = s.mini, g = this.z.gef[gid], st = STATIONEN[gid]; if (!g) return;
    const ziel = g.teller || g, i = ziel.teile.findIndex((t) => t.i === m.i); if (i < 0) return;
    const [t] = ziel.teile.splice(i, 1), fliegt = st.art === 'brett' && [m.p, m.v].every((l) => Array.isArray(l) && l.length === 3); this.neu('gef/' + gid); if (m.hund && dackelVomBrett(this, s, st, t)) return; if (fliegt && davongeflogen(this, s, st, t, m.p, m.v)) return;      // in der Luft zerschnitten und über den Rand gesegelt
    if (m.hoch && verschluckt(this, s, gid, t)) return;      // viel zu fest geschwenkt: Der Dunstabzug hat es (gruss.js)
    if (m.springt && st.art === 'brett') { abspringen(this, s, st, t); return; }      // mit zu viel Wucht geschnitten
    const p = { x: st.x + Math.max(-1.4, Math.min(1.4, Number(m.x) || 0)), z: st.z + Math.max(-1.8, Math.min(1.8, Number(m.zz) || 0.8)) }; freihalten(st.raum, p, 0.15);      // hinter die Insel fällt es auch: Dort steht, wer von der anderen Seite schneidet
    if (t.z === 'erbse') { if (!Object.values(this.z.pfuetzen).some((q) => q.art === 'erbsen' && q.raum === st.raum && Math.hypot(q.x - p.x, q.z - p.z) < 0.7)) this.pfuetze(st.raum, p.x, p.z, 'erbsen'); } else this.aufBoden(st.raum, p.x, p.z, { art: 'stuecke', teile: [t] });      // Erbsen am Boden hebt keiner auf: Sie sind Kugellager, bis jemand wischt
    this.ereignis('platsch', { z: gid, boden: true });
  }
  /** Mensa: eine Kelle aus einer Schale aufs Tablett. Wo die Stücke landen, rechnet der Browser dessen, der schöpft (teile: [{ i, v, p, q }]) */
  bSchoepfen(s, m) {
    const z = this.z, gid = s.mini, g = z.gef[gid], sid = String(m.z || ''), b = z.gef[sid]?.schale; if (STATIONEN[gid]?.art !== 'pass' || !g?.teller || STATIONEN[sid]?.art !== 'schale' || !steht(z, sid) || !b || b.n < 0.6 || !Array.isArray(m.teile)) return;
    const da = new Set(g.teller.teile.map((t) => t.i)), neu = [];
    for (const n of m.teile.slice(0, D.ZUTATEN[b.zutat].kelle)) { if (!n || !Number.isInteger(n.i) || n.i < 1e6 || n.i > 2 ** 31 || da.has(n.i)) continue; da.add(n.i); const t = neuesStueck(n.i, b.zutat, Number.isInteger(n.v) && n.v >= 0 && n.v < SORTEN[b.zutat] ? n.v : 0); t.k = b.k; t.b = t.b.map(() => b.b); lage(t, n); neu.push(t); }
    if (!neu.length || g.teller.teile.length + neu.length > MAX_TEILE) return;
    b.n = R3(Math.max(0, b.n - 1)); g.teller.teile.push(...neu); g.teller.fertig = false; this.zaehle(s.id, 'kellen'); this.neu('gef/' + gid); this.neu('gef/' + sid); this.ereignis('schoepft', { z: gid, schale: sid, wer: s.id, zutat: b.zutat });
  }
  bSauber(s, m) {                       // Spüle: ein Teller ist geschrubbt oder das Essen ist wieder sauber
    if (s.mini !== 'spuele') return; const g = this.z.gef.spuele;
    if (m.teile) { for (const t of g.teile) t.d = 0; this.neu('gef/spuele'); this.ereignis('sauber', { wer: s.id }); } else if (g.schmutzig > 0 && this.uhr - (s.geputzt ?? -9) > 0.7) { s.geputzt = this.uhr; g.schmutzig--; this.z.stapel++; this.zaehle(s.id, 'abwasch'); this.neu('gef/spuele'); this.neu('stapel'); this.ereignis('sauber', { wer: s.id }); }
  }

  // ---------- Boden, Werfen, Packen, Rempeln ----------
  aufBoden(raum, x, z, ding) {
    if (ding.art === 'stuecke') { for (const t of ding.teile) { t.d = 1; delete t.salz; } if (!ding.teile.length) return; }
    const id = this.id(); this.z.boden[id] = { id, raum, x: R3(x), z: R3(z), w: R3(this.r() * 6), ding }; this.neu('boden/' + id); return id;
  }
  fallen(s, ding, x, z) {               // etwas aus der Hand geht zu Boden
    if (D.HUETTE && this.huetteFaellt(s, ding, x, z)) return;      // Berghütte: das Caquelon
    if (D.FEST && festFallen(this, s, ding, x, z)) return;      // Hochzeit am See: Goldtablett und Rolltisch
    if (ding.art === 'geraet') return geraetFaellt(this, s, ding, x, z);      // Lagerhalle: ein Küchengerät
    const p = freihalten(s.raum, { x, z }, 0.16);
    if (ding.art === 'teller' && REGEL.karton) {      // Karton zerbricht nicht: Was drauf lag, liegt jetzt am Boden, der Teller ist hin
      if (ding.teile?.length) this.aufBoden(s.raum, p.x, p.z, { art: 'stuecke', teile: ding.teile }); if (ding.sauce?.length > 8) this.pfuetze(s.raum, p.x, p.z, 'sauce'); this.ereignis('platsch', { boden: true, raum: s.raum });
    } else if (ding.art === 'teller') {
      for (let i = 0; i < (ding.anzahl || 1); i++) this.plan.ersatz.push(this.z.t + 18 + i * 6); this.zaehle(s.id, 'scherben', ding.anzahl || 1);
      this.aufBoden(s.raum, p.x, p.z, { art: 'scherben' }); if (ding.teile.length) this.aufBoden(s.raum, p.x + 0.22, p.z + 0.12, { art: 'stuecke', teile: ding.teile });
      if (ding.sauce?.length > 8) this.pfuetze(s.raum, p.x, p.z, 'sauce'); this.ereignis('scherben', { raum: s.raum });
    } else if (ding.art === 'hummer') { Object.assign(this.z.hummer, { los: true, getragen: false, raum: s.raum, x: p.x, z: p.z, seit: this.z.t }); this.neu('hummer'); } else if (ding.art === 'wein') { if (ding.rest > 0) this.pfuetze(s.raum, p.x, p.z, 'wein'); this.ereignis('scherben', { raum: s.raum }); } else if (ding.art === 'kaffee' || ding.art === 'bier') { if (ding.voll > 0.1) this.pfuetze(s.raum, p.x, p.z, ding.art); this.ereignis('scherben', { raum: s.raum }); } else if (ding.art === 'koch' || ding.art === 'gast') this.absetzen(ding, s.raum, p.x, p.z, 0, 0); else { if (ding.art === 'schale' && ding.n > 0.5) { this.pfuetze(s.raum, p.x + 0.3, p.z + 0.2, ding.zutat === 'erbse' ? 'erbsen' : 'brei'); Object.assign(ding, leereSchale()); this.ereignis('platsch', { boden: true, raum: s.raum }); } this.aufBoden(s.raum, p.x, p.z, ding); }      // die Schale bleibt heil, ihr Inhalt nicht
  }
  pfuetze(raum, x, z, art) { if (Object.keys(this.z.pfuetzen).length > 5) return; const id = this.id(), p = freihalten(raum, { x, z }, 0.3); this.z.pfuetzen[id] = { id, raum, x: R3(p.x), z: R3(p.z), art, r: 0.42 }; this.neu('pfuetzen/' + id); }
  hinfallen(s, wie, vx = 0, vz = 0, zeit = 1.2) {
    s.rutsch = [vx, vz]; if (s.liegt > 0) return; this.miniZu(s); s.liegt = zeit; this.zaehle(s.id, 'sturz'); this.neu('sp/' + s.id); this.ereignis(wie, { wer: s.id, raum: s.raum });
    if (s.hand) { const d = s.hand; s.hand = null; this.fallen(s, d, s.x + Math.sin(s.w) * 0.7, s.z + Math.cos(s.w) * 0.7); }
  }
  /** Eine geworfene oder fallengelassene Person kommt am Boden an */
  absetzen(ding, raum, x, z, vx, vz, wie = 'plumps', zeit) {
    const p = heraus(raum, freihalten(raum, { x, z }, 0.27));
    if (ding.art === 'koch') { const o = this.z.sp[ding.id]; if (!o) return; Object.assign(o, { raum, x: R3(p.x), z: R3(p.z), traeger: null, fliegt: null, liegt: 0 }); if (Math.hypot(vx, vz) > 0.5) o.w = R3(Math.atan2(-vx, -vz)); this.hinfallen(o, wie, vx, vz, zeit); return; }
    const g = this.z.gaeste[ding.id]; if (!g) return;
    Object.assign(g, { raum, x: R3(p.x), z: R3(p.z), traeger: null, fliegt: null, liegt: 1.8, zustand: 'geht', tempo: 2.1, weg: raum === 'k' ? [[...ort(vorTuer('k', 0.45)), 0, 's'], ...hinaus(...ort(vorTuer('s', 1)))] : hinaus(R3(p.x), R3(p.z)) }); this.neu('gaeste/' + g.id); this.ereignis(wie, { g: g.id, raum });
  }
  bPacken(s, m) {                       // einen Kollegen (oder einen schnüffelnden Gast) hochheben
    if (brennt(s, this.z.t) || s.hand || s.mini || s.liegt > 0 || s.traeger || s.fliegt) return; if (m.hund) return dackelHalten(this, s); const nah = (o) => o && o.raum === s.raum && !o.traeger && !o.fliegt && Math.hypot(o.x - s.x, o.z - s.z) < (Math.abs((o.x - s.x) * Math.cos(s.w) - (o.z - s.z) * Math.sin(s.w)) < 0.45 ? 2.1 : 1.5);      // Wen man genau anschaut, den erreicht man auch zwei Schritte weit
    const o = this.z.sp[m.wen]; if (o && o !== s && o.da && nah(o)) {
      if (o.hand?.art === 'koch' || o.hand?.art === 'gast') { const d = o.hand; o.hand = null; this.absetzen(d, o.raum, o.x, o.z, 0, 0); }
      this.miniZu(o); Object.assign(o, { liegt: 0, rutsch: null, traeger: s.id, zappel: 0 }); s.hand = { art: 'koch', id: o.id }; this.neu('sp/' + o.id); this.neu('sp/' + s.id); this.ereignis('gepackt', { wer: s.id, wen: o.id }); return;
    }
    const g = this.z.gaeste[m.gast]; if (!nah(g) || !['zurKueche', 'inKueche'].includes(g.zustand)) return;
    g.zustand = 'getragen'; g.traeger = s.id; s.hand = { art: 'gast', id: g.id }; this.neu('gaeste/' + g.id); this.neu('sp/' + s.id); this.ereignis('gepackt', { wer: s.id, gast: g.id }); this.ereignis('entwarnung', { funde: g.funde || 0, getragen: true });
    this.sagt(g, this.wahl(D.GETRAGEN), 4); this.notiz('gastGepackt', { name: s.name }); this.stern(-1, 'Gast hinausgetragen');
  }
  bZappeln(s) {                         // wer getragen wird, kann sich losstrampeln
    if (s.traeger === 'dackel') { if (this.uhr - (s.zapp ?? -9) > 0.6) dackelLos(this, s); return; }      // am Hund lässt man einfach los
    if (!s.traeger || this.uhr - (s.zapp ?? -9) < 0.09) return; s.zapp = this.uhr; s.zappel++; if (s.zappel % 3 === 0) this.ereignis('zappelt', { wer: s.id });
    if (s.zappel >= 9) { const t = this.z.sp[s.traeger]; if (t) { t.hand = null; this.neu('sp/' + t.id); } const p = heraus(s.raum, freihalten(s.raum, { x: s.x + 0.55, z: s.z + 0.2 }, 0.27)); Object.assign(s, { traeger: null, x: R3(p.x), z: R3(p.z) }); this.neu('sp/' + s.id); this.ereignis('frei', { wer: s.id }); }
  }
  bRempeln(s, m) {                      // mit Anlauf in jemanden hinein
    const versehen = this.uhr - (s.spurt ?? -9) > 0.6;      // ohne Anlauf: nur, wer rutscht, rennt oder gezogen wird
    if (s.liegt > 0 || s.traeger || s.mini || this.uhr - (s.rempel ?? -9) < 0.5 || (versehen && !['seife', 'espresso', 'band'].some((x) => this.hat(x)))) return;
    const o = this.z.sp[m.wen], g = this.z.gaeste[m.gast], x = o || g; if (!x || x === s || x.raum !== s.raum || x.traeger || x.fliegt || x.liegt > 0) return;
    if (versehen && o && (o.mini || this.uhr - (o.steht ?? -9) < 2.5)) return;      // aus Versehen stösst man niemanden vom Brett weg, und niemanden zweimal hintereinander um
    const dx = x.x - s.x, dz = x.z - s.z, d = Math.hypot(dx, dz) || 1; if (d > 1.3) return; s.rempel = this.uhr;
    this.zaehle(s.id, 'rempelt'); if (o) { this.hinfallen(o, 'umgehauen', (dx / d) * 4.2, (dz / d) * 4.2); return; }
    if (['zurKueche', 'inKueche', 'kommt'].includes(g.zustand)) this.gastUmhauen(g);
  }
  bSturz(s, m) {                        // zu schnell in die Möbel gerutscht (das merkt nur der Browser, der die Figur bewegt)
    if (!['seife', 'espresso', 'band', 'mond'].some((x) => this.hat(x)) || s.mini || s.liegt > 0 || s.traeger || s.fliegt || this.uhr - (s.steht ?? -9) < 1) return;
    const v = (x) => Math.max(-3, Math.min(3, Number(x) || 0)); this.hinfallen(s, 'bonk', v(m.x), v(m.z));
  }
  gastUmhauen(g) { if (g.liegt > 0) return; g.liegt = 2.2; this.neu('gaeste/' + g.id); this.ereignis('umgehauen', { g: g.id, raum: g.raum }); this.sagt(g, this.wahl(D.UMGERANNT), 2.5); this.stern(-1, 'Gast umgerannt'); }
  bWurf(s, m) {
    if (!s.hand || s.mini || s.liegt > 0 || s.traeger || !Number.isFinite(m.w)) return;
    const d = s.hand, person = d.art === 'koch' || d.art === 'gast', v = (person ? 6.2 : d.art === 'geraet' ? D.LAGER.wurf[D.LAGER.schwer[d.was]] : 4.6) * (this.hat('mond') ? 0.72 : 1); s.hand = null; this.neu('sp/' + s.id); if (person) { this.zaehle(s.id, 'wirft'); if (d.art === 'koch') this.zaehle(d.id, 'geflogen'); }      // bei Vollmond fliegt alles dreimal so lang
    const f = { id: this.id(), ding: d, raum: s.raum, x: s.x, y: (person ? 1.25 : 0.85) + grund(s), z: s.z, vx: Math.sin(m.w) * v, vy: person ? 3.3 : 3.1, vz: Math.cos(m.w) * v, von: s.id, t: 0 };
    const nase = d.art === 'hummer' && typeof m.gast === 'string' && nasenziel(this.z, { ...s, hand: d, w: m.w }, m.gast); if (nase) Object.assign(f, anflug(s, nase, f.y - grund(s), 9.8)); else { const hilft = REGEL.zielhilfe && !person && d.art !== 'geraet', g = hilft && gastziel(this, s, m.w, d.art); let o = hilft && wurfziel(this.koeche, s, m.w, d.art, (x) => schneidet(this.z, x, d)); if (o && g && daneben(s, m.w, g) < daneben(s, m.w, o)) o = null; const hund = this.z.dackel && dackelFlug(this.z, s, m.w, f.y, d, o || g); if (hund) Object.assign(f, hund); else if (o) Object.assign(f, schneidet(this.z, o, d) ? heppBogen(this.z, s, o, f.y) : anflug(s, o, f.y - grund(s), 9.8)); else if (g) Object.assign(f, anflug(s, g, f.y - grund(s), 9.8)); }      // ungefähr auf einen Kollegen oder einen Gast gezielt heisst: getroffen (wurf.js, schlacht.js). Stehen beide dort, zählt, wen das Fadenkreuz besser trifft. Fressbares, das eher dem Dackel gilt, fliegt ihm vor die Schnauze (dackel.js)
    if (person) { const o = d.art === 'koch' ? this.z.sp[d.id] : this.z.gaeste[d.id]; if (!o) return; o.traeger = null; o.fliegt = f.id; o.w = R3(m.w); this.neu((d.art === 'koch' ? 'sp/' : 'gaeste/') + d.id); this.ereignis('geworfen', { wer: s.id, wen: d.id }); if (klappe() && s.raum === 'k') this.staunen(); }
    this.fluege.push(f); this.ereignis('wurf', { f: { ...f }, wer: s.id });
  }
  fliegen(dt) {
    for (const f of this.fluege) {
      if (f.haelt) { haelt(this, f); continue; }      // ein Gast hat es in der Hand oder noch im Gesicht (schlacht.js)
      if (f.bahn) { schuldFlug(this, f, dt); continue; }      // was ein Gast nach jemandem wirft, fliegt eine feste Bahn (schuld.js)
      f.t += dt; f.vy -= (this.hat('mond') ? D.MOND : 9.8) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
      const person = f.ding.art === 'koch' || f.ding.art === 'gast', r = person ? 0.28 : 0.1, w = RAUM[f.raum]; let prall = false;
      const wagen = f.raum === 's' && PLAN.DURCH?.a === 'z' && f.x > RAUM.k.x0 - r && f.x < RAUM.k.x1 + r && Math.abs(f.x - w.tuer) > w.tuerBreite / 2, vorne = f.raum === 's' ? (wagen ? PLAN.DURCH.rand : w.z1) - r : w.z1;      // steht vorne der Wagen, prallt es an dessen Wand ab (neben ihm und in der Türnische geht es weiter)
      if (!person && PLAN.TUBA && inDieTuba(this, f)) continue;      // Chilbi: Die Blasmusik spielt ganz nah am Rand
      if (!f.durch && hinterTuer(f.raum, f) < r && Math.abs(nebenTuer(f.raum, f)) < w.tuerBreite / 2 && f.y < 2.1) this.durchTuer(f);      // durch die Schwingtür fliegt es in den anderen Raum
      else if (this.durchLuke(f, r, person)) prall = false;      // und durch die offene Durchreiche auch
      else { if (f.x < w.x0 + r || f.x > w.x1 - r) { f.vx *= -0.4; f.x = Math.max(w.x0 + r, Math.min(w.x1 - r, f.x)); prall = true; } if (f.z < w.z0 + r || f.z > vorne) { f.vz *= -0.4; f.z = Math.max(w.z0 + r, Math.min(vorne, f.z)); prall = true; } }
      if (PLAN.HALLE && hallenwand(f, r)) prall = true;      // Lagerhalle: hinten die Wand mit dem Tor, dahinter der Lieferwagen
      if (prall && person) this.ereignis('prall', { raum: f.raum, x: R3(f.x), y: R3(f.y), z: R3(f.z) });
      if (person) { this.personFliegt(f, r); continue; }
      if (f.ding.art === 'geraet' && geraetFliegt(this, f)) { f.weg = true; continue; }      // auf den Ladewagen geworfen
      if (f.ding.art === 'hummer' && luxusFliegt(this, f)) { f.weg = true; continue; }      // und der Hummer auf einen Teller
      if (this.z.dackel && dackelFaengt(this, f)) { f.weg = true; continue; }      // Schnapp! (dackel.js)
      if (f.ding.art === 'stuecke' && zuwurf(this, f, dt)) { f.weg = true; continue; }      // jemandem übers Schneidebrett: Ab hier rechnet sein Browser (hepp.js)
      const zuSchwer = f.ding.art === 'geraet' && D.LAGER.schwer[f.ding.was] > 2, fang = !zuSchwer && !f.gast && this.koeche.find((o) => o.raum === f.raum && !o.hand && !o.mini && !o.liegt && !o.traeger && !o.fliegt && (o.id !== f.von || f.t > 0.5) && f.y < 1.5 && streift(f, o, dt, 0.5));
      if (fang) { fang.hand = f.ding; if (f.ding.art === 'hummer') { this.z.hummer.getragen = true; this.neu('hummer'); } this.neu('sp/' + fang.id); this.ereignis('gefangen', { wer: fang.id, f: f.id, wurf: true }); f.weg = true; continue; }
      const opfer = unfug(this.z) && f.y > 0.45 && f.y < (f.luft ? 1.5 : 1.75) && this.koeche.find((o) => o.raum === f.raum && (o.hand || o.mini || zuSchwer || f.gast) && !o.liegt && !o.traeger && !o.fliegt && (o.id !== f.von || f.t > 0.5) && streift(f, o, dt, 0.42));
      if (opfer) { this.treffen(f, opfer); f.weg = true; continue; }      // wer keine Hand frei hat, fängt nichts: Den trifft es. Und was ein Gast geworfen hat, fängt man nicht von selbst
      const sitzer = f.raum === 's' && (REGEL.schlacht || !f.traf) && !f.panne && this.z.phase === 'abend' && f.t > 0.12 && f.y > 0.45 && this.treffbar().find((g) => g.id !== f.traf && f.y < (PLAN.SCHIENE && !g.sitzt ? 1.75 : 1.45) && Math.hypot(g.x - f.x, g.z - f.z) < D.SAALWURF.treff);
      if (sitzer) { if (!duckt(this, f, sitzer)) this.gastGetroffen(f, sitzer); if (this.z.phase !== 'abend') break; continue; }      // und im Saal sind Gäste im Weg
      if (f.vy < 0 && f.y < 1.0 && f.ding.art === 'stuecke' && f.raum === 'k' && f.fuer !== 'dackel') {       // trifft es eine Pfanne, einen Topf, ein Brett, den Müll?
        const ziel = Object.keys(STATIONEN).find((id) => { const q = STATIONEN[id]; if (q.raum !== 'k' || Math.hypot(q.x - f.x, q.z - f.z) > 0.42) return false; const g = this.z.gef[id]; return q.art === 'muell' || (['pfanne', 'topf', 'brett'].includes(q.art) && !g.wer && !g.feuer && g.teile.length + f.ding.teile.length <= MAX_TEILE); });
        if (ziel) { if (ziel !== 'muell') { this.hinein(ziel, f.ding.teile, f.von); } this.ereignis('treffer', { z: ziel, f: f.id, wer: f.von }); f.weg = true; continue; }
      }
      if (f.y <= (this.hochAuf(f) ? THEKE : grund(f) + 0.02)) { f.weg = true; const p = freihalten(f.raum, { x: f.x, z: f.z }, 0.2); if (f.kampf) platzt(this, f); else if (!f.luft || !zumHaufen(this, f.raum, p, f.ding)) this.fallen({ raum: f.raum, id: f.von }, f.ding, p.x, p.z); this.ereignis('aufschlag', { f: f.id, raum: f.raum, x: R3(p.x), z: R3(p.z), wein: f.ding.art === 'wein' && f.ding.rest > 0, kaffee: f.ding.art === 'kaffee' && f.ding.voll > 0.1 }); if (f.raum === 's' && !f.panne && !f.kampf) { this.saalSieht(p.x, p.z, f.ding, f.traf ? this.z.gaeste[f.traf] || {} : undefined); if (this.z.phase !== 'abend') break; } }
    }
    this.fluege = this.fluege.filter((f) => !f.weg);
  }
  durchTuer(f) {
    const raum = f.raum === 'k' ? 's' : 'k', w = RAUM[raum], da = vorTuer(raum, 0.35, nebenTuer(f.raum, f)); Object.assign(f, { raum, x: da.x, z: da.z, durch: true }); if (w.quer) f.vx = w.hinein * Math.abs(f.vx); else f.vz = w.hinein * Math.abs(f.vz); this.ereignis('tuer', { raum, wucht: 2 });
    if (f.ding.art === 'koch' || f.ding.art === 'gast') { const o = f.ding.art === 'koch' ? this.z.sp[f.ding.id] : this.z.gaeste[f.ding.id]; if (o) { o.raum = raum; this.neu((f.ding.art === 'koch' ? 'sp/' : 'gaeste/') + f.ding.id); } if (raum === 's') { this.staunen(); if (f.ding.art === 'koch' && o) this.flugkoch = o.name; } }
  }
  /**
   * Die Durchreiche ist offen (PLAN.DURCH, aus SCHIENE.durch): Was dort gegen die gemeinsame Wand fliegt, fliegt drüben weiter, in beide Richtungen.
   * An der Raststätte und in der Mensa liegt der Gästebereich rechts neben der Küche (Achse x), an der Chilbi hinter dem Wagen (Achse z).
   * Auch ein geworfener Kollege passt hindurch, wenn er nicht am Rahmen hängen bleibt
   */
  durchLuke(f, r, person) {
    const L = PLAN.DURCH; if (!L) return false; const k = f.raum === 'k', a = L.a, v = f['v' + a] * L.vor, weit = (f[a] - (k ? L.k : L.s)) * L.vor;      // weit: so weit ist es schon über die Wand hinaus (von der Küche aus gesehen)
    if (k ? !(v > 0 && weit > -r) : !(v < 0 && weit < r)) return false; if (f[L.b] < L.offen[0] + r || f[L.b] > L.offen[1] - r || f.y < L.y[0] + (person ? 0.2 : 0) || f.y > L.y[1] - 0.1) return false;      // ein Mensch fliegt flach: Er braucht in der Breite Platz, in der Höhe kaum mehr als eine Kartoffel
    const raum = k ? 's' : 'k', hin = k ? f[a] - L.d : f[a] + L.d, grenze = k ? L.rand + L.vor * (r + 0.01) : L.k - L.vor * (r + 0.01); f.raum = raum; f[a] = (L.vor > 0) === k ? Math.max(grenze, hin) : Math.min(grenze, hin); f.luke = (f.luke || 0) + 1; this.ereignis('durchreiche', { raum, x: R3(f.x), y: R3(f.y), z: R3(f.z), person: !!person, wer: f.von });
    if (person) { const o = f.ding.art === 'koch' ? this.z.sp[f.ding.id] : this.z.gaeste[f.ding.id]; if (o) { o.raum = raum; this.neu((f.ding.art === 'koch' ? 'sp/' : 'gaeste/') + f.ding.id); } if (k) { this.staunen(); if (f.ding.art === 'koch' && o) this.flugkoch = o.name; } }
    return true;
  }
  staunen() { const l = Object.values(this.z.gaeste).filter((g) => ['bestellen', 'wartet', 'isst', 'schaut'].includes(g.zustand)); if (l.length) this.sagt(this.wahl(l), this.wahl(D.STAUNEN), 3.5); this.ereignis('kreisch', {}); }
  personFliegt(f, r) {
    const z = this.z, o = f.ding.art === 'koch' ? z.sp[f.ding.id] : z.gaeste[f.ding.id]; if (!o) { f.weg = true; return; }
    for (const p of this.koeche) if (p !== o && p.raum === f.raum && !p.liegt && !p.traeger && !p.fliegt && (p.id !== f.von || f.t > 0.4) && f.y < 1.3 && Math.hypot(p.x - f.x, p.z - f.z) < 0.55) { this.hinfallen(p, 'umgehauen', f.vx * 0.6, f.vz * 0.6); f.vx *= 0.6; f.vz *= 0.6; }
    for (const g of Object.values(z.gaeste)) if (g !== o && g.raum === f.raum && ['zurKueche', 'inKueche', 'kommt'].includes(g.zustand) && !g.liegt && f.y < 1.3 && Math.hypot(g.x - f.x, g.z - f.z) < 0.55) this.gastUmhauen(g);
    if (f.raum === 'k' && f.y < 1.35) {
      for (const id of PLAN.HEISS) { const g = z.gef[id], s = STATIONEN[id]; if (g.feuer > 0 && Math.hypot(s.x - f.x, s.z - f.z) < 0.62) { this.geloescht(id); if (f.ding.art === 'koch') this.zaehle(o.id, 'geloescht'); this.ereignis('poloesch', { z: id }); this.melden(`${o.name} hat das Feuer mit dem Hintern gelöscht!`, 'gut'); this.notiz('poloesch', { name: o.name }); } }
      const m = STATIONEN.muell; if (f.vy < 0 && f.y < 0.85 && Math.hypot(m.x - f.x, m.z - f.z) < 0.42) { f.weg = true; this.absetzen(f.ding, 'k', m.x, m.z, 0, 0, 'eimer', 2.6); Object.assign(o, { x: m.x, z: m.z, eimer: true }); this.ereignis('aufschlag', { f: f.id, raum: 'k', x: m.x, z: m.z, person: true }); return; }
      const b = STATIONEN.becken; if (b && f.vy < 0 && f.y < 1.2 && Math.hypot(b.x - f.x, b.z - f.z) < 0.5 && !f.nass) { f.nass = true; this.ereignis('platsch', { z: 'becken', gross: true }); this.pfuetze('k', b.x + 0.3, b.z + 0.8, 'wasser'); if (!z.hummer.los && !z.hummer.getragen) { this.plan.hummer = 0; this.plan.hummerMal = Math.max(1, this.plan.hummerMal); } }      // einen Kollegen ins Becken geworfen: da hält ihn nichts mehr
    }
    const hoch = this.hochAuf(f);
    if (hoch && f.y < THEKE + 0.1 && f.vy < 0) { const p = freihalten(f.raum, { x: f.x, z: f.z }, 0.35), dx = p.x - f.x, dz = p.z - f.z, l = Math.hypot(dx, dz) || 1; f.hops = (f.hops || 0) + 1;
      if (f.hops > 1) { f.weg = true; Object.assign(o, { x: R3(p.x), z: R3(p.z) }); this.absetzen(f.ding, f.raum, p.x, p.z, 0, 0); this.ereignis('aufschlag', { f: f.id, raum: f.raum, x: R3(p.x), z: R3(p.z), person: true }); if (f.raum === 's') this.saalSieht(p.x, p.z, f.ding, o); return; }      // vom zweiten Möbel rutscht er einfach herunter: Zwischen zwei Tischen, die näher stehen, als ein Hüpfer weit ist, hüpfte er sonst ewig hin und her
      f.y = THEKE + 0.1; f.vy = 1.7; f.vx = (dx / l) * Math.max(2, l * 2.2); f.vz = (dz / l) * Math.max(2, l * 2.2); this.ereignis('prall', { raum: f.raum, x: R3(f.x), y: R3(f.y), z: R3(f.z), theke: true }); return; }
    o.x = R3(f.x); o.z = R3(f.z);
    if (f.y <= grund(f) + 0.05 && !hoch) { f.weg = true; this.absetzen(f.ding, f.raum, f.x, f.z, f.vx * 0.65, f.vz * 0.65); this.ereignis('aufschlag', { f: f.id, raum: f.raum, x: R3(f.x), z: R3(f.z), person: true }); if (f.raum === 's') this.saalSieht(f.x, f.z, f.ding, o); }
  }
  // ---------- Im Saal fliegt etwas ----------
  sitzende() { return Object.values(this.z.gaeste).filter((g) => g.raum === 's' && ['bestellen', 'wartet', 'schaut', 'isst', 'stamm'].includes(g.zustand)); }
  /** Wen Geworfenes treffen kann. Am Tisch: wer sitzt. Wo die Gäste selbst an die Durchreiche kommen: jeden, der dasteht, ansteht oder herumläuft */
  treffbar() { return PLAN.SCHIENE ? Object.values(this.z.gaeste).filter((g) => g.raum === 's' && !g.liegt && !g.traeger && !g.fliegt) : this.sitzende(); }
  /** Jeder Gast hat ein Gemüt, und das zeigt sich erst, wenn etwas fliegt: froh, streng oder normal */
  gemuet(g) { const A = D.SAALWURF.anteil, x = this.r(); return (g.gemuet ||= g.kritiker ? 'streng' : x < A.froh ? 'froh' : x < A.froh + A.streng ? 'streng' : 'normal'); }
  /** Geworfenes trifft einen Gast. Der Hummer hält sich an ihm fest (nase.js), alles andere bekommt man zurück (schlacht.js) */
  gastGetroffen(f, g) { if (!anDieNase(this, f, g)) getroffen(this, f, g); }
  /** Im Saal ist etwas gelandet oder zerplatzt: Wer in der Nähe sitzt, hat es gesehen (nur der Nächste sagt etwas dazu). Eine volle Flasche spritzt, wen sie erreicht */
  saalSieht(x, zz, d, ausser) {
    if (this.z.phase !== 'abend') return; const S = D.SAALWURF, person = d.art === 'koch' || d.art === 'gast', art = person ? 'person' : S.sieht[d.art] ? d.art : 'sonst', voll = d.art === 'wein' && d.rest > 0 && !ausser;
    const l = this.sitzende().filter((g) => g !== ausser).map((g) => [Math.hypot(g.x - x, g.z - zz), g]).filter(([a]) => a < S.nah).sort((a, b) => a[0] - b[0]);
    l.forEach(([a, g], i) => { if (this.z.phase !== 'abend' || g.zustand === 'geht') return; if (voll && a < S.spritz) { g.fleck = { art: 'wein', bis: R3(this.z.t + D.STREICH.fleck) }; this.neu('gaeste/' + g.id); this.saalUrteil(g, 'spritzer', 'wein', d); } else this.saalUrteil(g, 'nah', art, d, i > 0); });
  }
  /** Ein Gast erlebt, dass etwas fliegt. wie: 'treffer' (der Hummer hat ihn losgelassen), 'spritzer' (Wein aus der zerplatzten Flasche), 'nah' (es ist neben ihm gelandet). Er sagt etwas dazu, mehr nicht */
  saalUrteil(g, wie, art, d, stumm) { miterlebt(this, g, wie, art, d, stumm); }
  hochAuf(f) { return HINDERNISSE[f.raum].eckig.some(([a, b, c, d]) => f.x > a && f.x < c && f.z > b && f.z < d); }
  /** Wer durch eine Pfütze läuft, liegt darin. Mit dem Mopp in der Hand passiert nichts, und geschmolzener Käse klebt nur */
  ausrutschen() { for (const s of this.koeche) if (s.g && !s.mini && !s.liegt && !s.traeger && !s.fliegt && this.uhr - (s.steht ?? -9) > 1.6) for (const p of Object.values(this.z.pfuetzen)) if (p.raum === s.raum && Math.hypot(p.x - s.x, p.z - s.z) < p.r * 0.8 && s.hand?.art !== 'mopp' && p.art !== 'kaese') { this.hinfallen(s, 'rutsch'); break; } }
  koerperschritt(dt) {                  // liegen, rutschen, getragen werden
    const z = this.z;
    for (const s of Object.values(z.sp)) {
      if (s.traeger && s.traeger !== 'dackel') { const t = z.sp[s.traeger]; if (!t || t.hand?.id !== s.id) { s.traeger = null; this.neu('sp/' + s.id); } else { Object.assign(s, { x: t.x, z: t.z, w: t.w }); if (s.raum !== t.raum) { s.raum = t.raum; this.neu('sp/' + s.id); } } }
      if (s.liegt > 0) {
        s.liegt = Math.max(0, s.liegt - dt); const v = s.rutsch ? Math.hypot(...s.rutsch) : 0;
        if (v > 0.2 && !s.eimer) { const p = freihalten(s.raum, { x: s.x + s.rutsch[0] * dt, z: s.z + s.rutsch[1] * dt }, 0.27), k = Math.max(0, v - 6.5 * dt) / v; s.x = R3(p.x); s.z = R3(p.z); s.rutsch = [s.rutsch[0] * k, s.rutsch[1] * k]; if (v > 1.4) for (const o of this.koeche) if (o !== s && o.raum === s.raum && !o.liegt && !o.traeger && !o.fliegt && Math.hypot(o.x - s.x, o.z - s.z) < 0.5) this.hinfallen(o, 'umgehauen', s.rutsch[0] * 0.6, s.rutsch[1] * 0.6); }
        if (!s.liegt) { s.steht = this.uhr; if (s.eimer) { s.eimer = false; const p = freihalten('k', { x: s.x, z: s.z + 0.5 }, 0.27); s.x = R3(p.x); s.z = R3(p.z); } this.neu('sp/' + s.id); }
      }
    }
    for (const g of Object.values(z.gaeste)) if (g.traeger) { const t = z.sp[g.traeger]; if (!t || t.hand?.id !== g.id) this.absetzen({ art: 'gast', id: g.id }, g.raum, g.x, g.z, 0, 0); else { Object.assign(g, { x: t.x, z: t.z, w: t.w }); if (g.raum !== t.raum) { g.raum = t.raum; this.neu('gaeste/' + g.id); if (g.raum === 's') this.staunen(); } } }
  }

  // ---------- Streiche unter Kollegen ----------
  /** Ein Streich ist gelungen. s: wer ihn spielt (oder null), o: der Kollege, den es trifft (oder null), mehr: was Bild und Ton noch wissen müssen */
  streich(art, s, o, mehr = {}) { if (s) { this.zaehle(s.id, 'plagt'); this.notiz('streich', { art, name: s.name }); } if (o) this.zaehle(o.id, 'geplagt'); this.ereignis('streich', { art, wer: s?.id, wen: o?.id, raum: (o || s).raum, ...mehr }); }
  bPlagen(s, m) {                       // mit dem, was man trägt, dem Kollegen nebenan etwas antun (STREICHE in daten.js)
    const z = this.z, S = D.STREICHE[s.hand?.art], T = D.STREICH; if (!S || !unfug(z) || s.mini || s.liegt > 0 || s.traeger || s.fliegt || brennt(s, z.t) || this.uhr - (s.streicht ?? -9) < T.pause) return;
    const nah = (o) => o && o.raum === s.raum && !o.traeger && !o.fliegt && Math.hypot(o.x - s.x, o.z - s.z) < Math.max(T.weit, (S.weit || 0) + 0.25), o = z.sp[m.wen], g = z.gaeste[m.gast];
    if (o && o !== s && o.da && nah(o)) {
      if (o.schonung?.[S.art] > z.t && !(S.art === 'schaum' && brennt(o, z.t))) return;      // eben erst so geplagt (wer brennt, bekommt seinen Schaum trotzdem): Vor demselben Streich hat er jetzt eine Weile Ruhe
      if (S.art === 'schaum') { o.schaum = R3(z.t + T.schaum); this.zaehle(s.id, 'schaeumt'); }
      else if (S.art === 'wisch') { if (o.liegt > 0) return; const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || 1; this.hinfallen(o, 'rutsch', (dx / d) * 2.6, (dz / d) * 2.6); }
      else if (S.art === 'schwips') { if (!(s.hand.rest > 0)) return; s.hand.rest = R3(Math.max(0, s.hand.rest - 1)); o.schwips = R3(z.t + T.schwips); }
      else if (S.art === 'brand') { if (!kochAnzuenden(this, o, s, 'streich')) return; }
      else if (S.art === 'zwick') { if (z.hummer.an) return; s.hand = null; this.zwicken(o); }
      else if (S.art === 'pfeffer') pfeffern(this, s, o);
      s.streicht = this.uhr; o.schonung = { ...o.schonung, [S.art]: R3(z.t + S.schonung) }; this.neu('sp/' + o.id); this.neu('sp/' + s.id); this.streich(S.art, s, o); return;
    }
    if (S.art === 'brand' && g) { if (anwaermen(this, s, g, S.weit + 0.3)) s.streicht = this.uhr; return; }
    if (S.art !== 'schaum' || !nah(g) || !['zurKueche', 'inKueche'].includes(g.zustand) || g.blind > z.t) return;      // ein Gast auf Küchenbesuch: Mit Schaum im Gesicht sieht er eine Weile nichts
    s.streicht = this.uhr; gastSchaeumen(this, s, g);
  }
  /** Der Hummer beisst sich an jemandem fest und lässt nach ein paar Sekunden von selbst wieder los (hummerSchritt) */
  zwicken(o) { const z = this.z; o.zwick = R3(z.t + D.STREICH.zwick); Object.assign(z.hummer, { an: o.id, bis: o.zwick, los: false, getragen: true }); this.miniZu(o); this.neu('hummer'); this.neu('sp/' + o.id); }
  /** «BUH!»: Wer nah dabeisteht, zuckt zusammen. Aus der Hand oder vom Teller hüpft ein Stück; im Minispiel rutscht die Hand aus (das macht der Browser) */
  erschrecken(s) {
    if (!unfug(this.z) || s.liegt > 0 || s.traeger || s.fliegt || this.uhr - (s.buh ?? -9) < 3) return; s.buh = this.uhr;
    for (const o of this.koeche) {
      if (o === s || o.raum !== s.raum || o.liegt > 0 || o.traeger || o.fliegt || Math.hypot(o.x - s.x, o.z - s.z) > D.STREICH.schreck || this.uhr - (o.erschrak ?? -99) < D.STREICH.ruhe) continue;
      o.erschrak = this.uhr; const l = o.hand?.art === 'stuecke' || (o.hand?.art === 'teller' && !o.hand.dreckig) ? o.hand.teile : null, t = l?.pop();
      if (t) { if (o.hand.art === 'stuecke' && !l.length) o.hand = null; const p = freihalten(o.raum, { x: o.x + Math.sin(o.w) * 0.55, z: o.z + Math.cos(o.w) * 0.55 }, 0.16); this.aufBoden(o.raum, p.x, p.z, { art: 'stuecke', teile: [t] }); this.neu('sp/' + o.id); }
      this.streich('schreck', s, o, { hops: !!t });
    }
    buhGast(this, s); erschuettert(this);
  }
  /** Geworfenes trifft jemanden, der keine Hand frei hat: Essen und Wein geben einen Fleck, Schweres haut um, der Hummer beisst sich fest */
  treffen(f, o) {
    if (haubeTrifft(this, f, o)) return; const z = this.z, d = f.ding, von = f.gast ? null : z.sp[f.von], p = freihalten(f.raum, { x: o.x + Math.sign(f.vx) * 0.3, z: o.z + Math.sign(f.vz) * 0.3 }, 0.2);
    const heiss = (d.art === 'brenner' && kochAnzuenden(this, o, von, 'wurf')) || undefined; if (d.art === 'hummer') this.zwicken(o); else if (heiss) this.fallen({ raum: f.raum, id: f.von }, d, p.x, p.z);
    else {
      if (d.art === 'stuecke' || (d.art === 'wein' && d.rest > 0)) { o.fleck = { art: d.art === 'wein' ? 'wein' : d.teile[0]?.z || 'sauce', bis: R3(z.t + D.STREICH.fleck) }; this.neu('sp/' + o.id); }
      if (!f.luft || !zumHaufen(this, f.raum, p, d)) this.fallen({ raum: f.raum, id: f.von }, d, p.x, p.z); if (['teller', 'loescher', 'mopp', 'geraet', 'muehle', 'haube'].includes(d.art)) this.hinfallen(o, 'umgehauen', f.vx * 0.35, f.vz * 0.35);
    }
    this.streich('klatsch', von && von !== o ? von : null, o, { ding: d.art, heiss, zutat: d.teile?.[0]?.z, f: f.id, x: R3(f.x), y: R3(f.y), z: R3(f.z) });
  }

  // ---------- Wein ----------
  /** Zwischenstand vom Einschenken: voll (so voll ist das Glas, 0 bis 1) und daneben (so viel ging daneben, in Gläsern). Geurteilt wird, wenn das Minispiel zu ist. */
  bSchenken(s, m) {
    const id = s.mini, t = this.z.tische[id], A = this.ausschank[id], h = s.hand; if (!t || !A || t.wer !== s.id || h?.art !== 'wein') return;
    const zahl = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a), voll = Math.min(zahl(m.voll, t.glas, 1), A.glas + A.rest), daneben = Math.min(zahl(m.daneben, t.neben, D.WEIN.glaeser), A.rest - (voll - A.glas));      // zurück in die Flasche fliesst nichts, und mehr, als drin war, kommt nicht heraus
    t.glas = R3(voll); t.neben = R3(Math.max(t.neben, daneben)); h.rest = R3(Math.max(0, A.rest - (t.glas - A.glas) - t.neben)); this.neu('tische/' + id); this.neu('sp/' + s.id);
  }
  /** Das Einschenken ist vorbei: Der Gast sieht, was im Glas ist und was daneben ging. Jeder Gast urteilt einmal über sein Glas. */
  weinUrteil(s, id) {
    const z = this.z, t = z.tische[id], A = this.ausschank[id], W = D.WEIN, st = STATIONEN[id]; delete this.ausschank[id]; if (!A) return;
    const g = z.gaeste[t.gast], neu = t.glas - A.glas, sauerei = t.neben >= W.fleck, gross = t.neben >= W.pfuetze; if (s.hand?.art === 'wein' && s.hand.rest < 0.08) s.hand.rest = 0;
    if (sauerei) { t.fleck = R3(Math.min(1, t.fleck + t.neben)); if (gross) this.pfuetze(st.raum, st.x + 0.8, st.z + 0.15, 'wein'); } t.neben = 0; this.neu('tische/' + id);
    if (!g || !['wartet', 'schaut', 'isst'].includes(g.zustand) || g.glas || (neu < 0.05 && !sauerei)) return;
    let art = null, geld = 0;
    if (neu >= 0.05) {
      g.glas = true; art = t.glas < W.knapp ? 'knapp' : t.glas < W.gut[0] ? 'recht' : t.glas <= W.gut[1] ? 'gut' : 'voll'; const fein = art === 'gut' && !sauerei;
      geld = Math.round(((g.durst ? W.preis * (art === 'knapp' ? 0.5 : 1) : 0) + (fein ? W.trinkgeld : 0))); g.weingeld = geld; if (g.zustand === 'isst') g.zahlt += geld;
      g.geduld = Math.min(g.geduldMax, g.geduld + W.geduld[art === 'knapp' ? 0 : art === 'gut' ? 2 : 1]); if (g.durst) this.zahlen.wein++; if (fein) this.zaehle(s.id, 'wein');
    }
    if (sauerei) g.geduld = Math.max(5, g.geduld - W.malheur);
    this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(D.WEINSAGT[sauerei ? 'fleck' : art]), 3); this.ereignis('eingeschenkt', { g: g.id, wer: s.id, z: id, art, fleck: sauerei, geld }); this.notiz('wein', { art: art || 'daneben', fleck: sauerei, name: s.name });
    if (gross) this.stern(-1, `${amTisch(g)}: Wein über den Gast gegossen`);
  }
  /** Der Gast steht auf: Wer ihm gerade einschenkt, hört auf */
  tischZu(id) { const p = this.z.sp[this.z.tische[id]?.wer]; if (p) this.miniZu(p); }

  // ---------- Goldener Ochsen: die Rösti, der Zapfhahn, die Glocke und der Stammtisch ----------
  /** In der Pfanne: klein geschnittene Kartoffel zu einem Kuchen zusammendrücken (ZUTATEN.roesti.aus). Liegen zwei Kartoffeln darin, werden es zwei Kuchen: was links liegt und was rechts liegt. Was zu gross ist, hält nicht zusammen; das sagt die Küche nur dem, der drückt */
  bRoesti(s) {
    const id = s.mini, g = this.z.gef[id], A = D.ZUTATEN.roesti.aus; if (!REGEL.roesti || !g || STATIONEN[id].art !== 'pfanne' || g.feuer > 0) return;
    const l = g.teile.filter((t) => t.z === A.z), menge = l.reduce((a, t) => a + koerper(t).anteil, 0); if (!l.length) return;
    if (l.some((t) => koerper(t).anteil > A.hoechst)) return this.ereignis('roestiNein', { z: id, grund: 'gross' }, s.id); if (menge < A.menge) return this.ereignis('roestiNein', { z: id, grund: 'wenig' }, s.id);
    const haelften = [l], da = g.teile.filter((t) => t.z === 'roesti').map((t) => t.p[0]); if (menge >= A.zwei) { haelften[0] = []; haelften[1] = []; let m = 0; for (const t of l.slice().sort((a, b) => a.p[0] - b.p[0])) { haelften[m < menge / 2 - 0.05 ? 0 : 1].push(t); m += koerper(t).anteil; } }
    const kuchen = haelften.map((l, i) => {
      const mittel = (f) => l.reduce((a, t) => a + f(t), 0) / l.length, st = neuesStueck(this.nr++, 'roesti', Math.floor(this.r() * SORTEN.roesti)); st.k = R4(mittel((t) => t.k)); st.b = st.b.map(() => R4(mittel((t) => t.b.reduce((a, x) => a + x, 0) / 6))); st.d = R4(Math.max(...l.map((t) => t.d)));
      const x = haelften.length > 1 ? [-0.115, 0.115][i] : !da.length ? 0 : [-0.115, 0.115].sort((a, b) => Math.min(...da.map((d) => Math.abs(d - b))) - Math.min(...da.map((d) => Math.abs(d - a))))[0]; st.p = [x, R4(tiefe(st)), 0]; return st;      // liegt schon eine drin: auf die freie Seite
    });
    g.teile = [...g.teile.filter((t) => t.z !== A.z), ...kuchen]; g.setzen = null; this.neu('gef/' + id); this.zaehle(s.id, 'roesti', kuchen.length); this.ereignis('roesti', { z: id, wer: s.id, i: kuchen[0].i, n: kuchen.length });
  }
  /** Am Zapfhahn: Das Minispiel meldet, was im Glas ist (voll: Bier, schaum: die Krone darüber) und was daneben ging. Danach trägt man die Stange in der Hand */
  bZapfen(s, m) {
    const id = s.mini, st = STATIONEN[id]; if (st?.art !== 'zapf' || s.hand) return; const voll = R3(zahl(m.voll, 0, 1)), schaum = R3(Math.min(1 - voll, zahl(m.schaum, 0, 1))), daneben = zahl(m.daneben, 0, 3);
    this.miniZu(s); if (daneben >= D.BIER.pfuetze) this.pfuetze(st.raum, st.x + 0.8, st.z + 0.1, 'bier'); if (voll + schaum < 0.08) return;
    s.hand = { art: 'bier', voll, schaum }; this.neu('sp/' + s.id); const art = bierArt(s.hand, D.BIER); this.ereignis('gezapft', { z: id, wer: s.id, art }); this.notiz('gezapft', { art, name: s.name });
  }
  /** Eine Stange auf den Tisch: am kleinen Tisch zum Essen (wie der Wein im Finale), am Stammtisch ins leere Glas. Wie gezapft ist, sieht der Gast sofort */
  bierHin(s, id) {
    const z = this.z, t = z.tische[id], g = z.gaeste[t.gast], h = s.hand, B = D.BIER, S = D.STAMM, art = bierArt(h, B), halb = art === 'knapp' ? 0.5 : 1; s.hand = null; this.neu('sp/' + s.id);
    Object.assign(t, { glas: R3(Math.min(1, h.voll + h.schaum * 0.3)), krone: R3(h.schaum) }); this.neu('tische/' + id); this.zahlen.wein++; if (art === 'gut') this.zaehle(s.id, 'wein'); this.notiz('stange', { art, stamm: !!g.fest, name: s.name });
    if (!g.fest) {
      const geld = Math.round((B.preis * halb + (art === 'gut' ? B.trinkgeld : 0))); Object.assign(g, { glas: true, weingeld: geld, geduld: Math.min(g.geduldMax, g.geduld + B.geduld * (art === 'gut' || art === 'recht' ? 1 : 0.5)) }); if (g.zustand === 'isst') g.zahlt += geld;
      this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(B.sagt[art]), 3); this.ereignis('eingeschenkt', { g: g.id, wer: s.id, z: id, art, geld, bier: true }); return;
    }
    const rund = g.runde, P = this.stammPlan; Object.assign(g, { durst: false, runde: false }); if (g.zustand === 'stamm') g.geduld = g.geduldMax = 1; z.stamm.zeche = R3(z.stamm.zeche + S.preis * halb + (art === 'gut' ? S.trinkgeld : 0)); this.neu('gaeste/' + g.id);
    this.sagt(g, this.wahl(B.sagt[art]), 3); this.ereignis('eingeschenkt', { g: g.id, wer: s.id, z: id, art, geld: 0, bier: true, stamm: true }); this.stammLaune(S.bier[art]);
    if (rund && z.t <= P.rundeBis && !this.stammtisch().some((x) => x.runde)) { P.rundeBis = 0; this.stammLaune(S.runde.laune); const x = this.wahl(this.stammtisch().filter((y) => y !== g)); if (x) this.sagt(x, this.wahl(S.sagt.rundeDa), 3.5); this.ereignis('rundeDa'); this.melden('Die Runde steht: Der Stammtisch stösst auf die Küche an.', 'gut'); }
  }
  /** Die Glocke am Pass hört man in beiden Räumen. Steht ein frisch angerichteter Teller dort, wissen die Gäste: Gleich kommt etwas (einmal je Teller mehr Geduld). Wer nur bimmelt, nervt den Stammtisch */
  laeuten(s) {
    if (REGEL.ausgabe === 'glocke') return this.huetteLaeuten(s);      // Berghütte: Für jeden angerichteten Teller steht ein Gast auf und holt ihn
    const z = this.z, G = D.GLOCKE; if (!G || this.uhr - (s.gelaeutet ?? -9) < G.pause) return; s.gelaeutet = this.uhr; const neu = PLAN.PASS.map((id) => z.gef[id].teller).filter((t) => t?.fertig && !t.gelaeutet);
    for (const t of neu) t.gelaeutet = true; this.zaehle(s.id, 'glocke'); this.ereignis('glocke', { wer: s.id, gut: neu.length > 0 });
    if (neu.length) { this.leerGelaeutet = 0; const l = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').sort((a, b) => a.geduld - b.geduld); for (const g of l) g.geduld = Math.min(g.geduldMax, g.geduld + G.geduld); if (l[0] && this.r() < 0.5) this.sagt(l[0], this.wahl(G.sagt), 3); return; }
    if (++this.leerGelaeutet >= G.zuviel && z.stamm) { this.leerGelaeutet = 0; const l = this.stammtisch().filter((g) => g.zustand === 'stamm'); if (l.length) this.sagt(this.wahl(l), this.wahl(G.nervt), 3.5); this.stammLaune(G.laune); }
  }
  /** Wer am Stammtisch sitzt (oder gerade dorthin unterwegs ist) */
  stammtisch() { return Object.values(this.z.gaeste).filter((g) => g.fest); }
  stammLaune(n) { const s = this.z.stamm; if (!s || !n) return; s.laune = Math.max(0, Math.min(100, R3(s.laune + n))); this.neu('stamm'); this.ereignis('laune', { n, laune: s.laune }); }
  /** Zu Beginn des Abends: Drei sitzen schon da, die Pöstlerin kommt nach Feierabend. Was heute geplant ist: wer wann Hunger bekommt und wann eine Runde fällig wird */
  stammEinrichten() {
    const z = this.z, S = D.STAMM, n = this.leute, E = S.essen, R = S.runde, wer = gaesteVon(z.ort).filter((g) => g.stamm).sort((a, b) => a.stamm - b.stamm);
    z.stamm = { laune: S.laune, zeche: 0 }; this.zahlen.stamm = 0;
    const essen = z.abend >= E.ab ? wer.map((g) => [this.r(), g.stamm]).sort((a, b) => a[0] - b[0]).slice(0, E.zahl[n]).map(([, platz], i) => ({ platz, t: E.erste + i * E.abstand[n] + this.r() * 10 })) : [];
    this.stammPlan = { vreni: S.vreni + (this.r() * 2 - 1) * 12, essen, runden: z.abend >= R.ab ? R.zeiten.map((t) => t + (this.r() * 2 - 1) * 8) : [], rundeAn: false, rundeBis: 0, zu: false, erklaert: false };
    wer.slice(0, 3).forEach((w, i) => this.stammGast(w, S.start[i]));
  }
  /** Ein Stammgast. glas: so voll steht sein Glas schon da; ohne Angabe kommt er erst zur Tür herein */
  stammGast(w, glas) {
    const z = this.z, id = this.id(), tisch = 'stamm' + w.stamm, s = STATIONEN[tisch], da = glas !== undefined;
    z.gaeste[id] = { id, name: w.name, figur: w.figur, zeichen: w.zeichen, fest: true, tisch, gericht: D.STAMM.will[w.stamm - 1].gericht, zustand: da ? 'stamm' : 'kommt', raum: 's', x: da ? s.x : EINGANG[0][0], z: da ? R3(s.z - STUHL + 0.06) : EINGANG[0][1], w: da ? 0 : -Math.PI / 2, geduld: 1, geduldMax: 1, durst: false, weg: da ? [] : [...EINGANG.slice(1), ...PLAN.hinein(s)], tempo: 1.5 };
    Object.assign(z.tische[tisch], { gast: id, glas: da ? glas : 0, krone: da ? 0.14 : 0 }); this.neu('tische/' + tisch); this.neu('gaeste/' + id); if (!da) this.ereignis('gast', { g: id });
  }
  /** Das Glas ist leer: Er hebt es hoch und will eine neue Stange. Wer zu lange wartet, murrt (stammSchritt) */
  stammDurst(g, saetze = D.STAMM.sagt.durst, runde = false, stumm = false) {
    const S = D.STAMM, P = this.stammPlan, geduld = S.geduld[this.leute] * (runde ? S.runde.geduld : 1); Object.assign(g, { durst: true, runde }); if (g.zustand === 'stamm') Object.assign(g, { geduld, geduldMax: geduld }); this.neu('gaeste/' + g.id); this.ereignis('stammdurst', { g: g.id, runde });
    if (!stumm) this.sagt(g, this.wahl(saetze), 3.5); if (runde) return;
    if (!P.erklaert) { P.erklaert = true; this.melden(`${g.name} hebt das leere Glas: am Zapfhahn in der Stube eine Stange zapfen und hinstellen.`, 'warnung'); } else this.melden(`${g.name} am Stammtisch hat ein leeres Glas.`);
  }
  /** Ein Stammgast bestellt zu essen: was er immer nimmt, und so, wie er es immer will */
  stammHunger(g) {
    const z = this.z, S = D.STAMM, will = S.will[STATIONEN[g.tisch].stamm - 1], karte = z.karte.length ? z.karte : gerichteVon(z.ort), gericht = karte.includes(will.gericht) ? will.gericht : karte[0], W = D.WUENSCHE[will.wunsch], passt = W && (!W.nur || [].concat(W.nur).includes(gericht));
    const geduld = D.ABEND.geduldBestellen[this.leute]; Object.assign(g, { zustand: 'bestellen', gericht, wunsch: passt ? will.wunsch : null, geduld, geduldMax: geduld }); g.teile = this.rezeptFuer(g);
    this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(S.sagt.hunger), 3.5); this.ereignis('sitzt', { g: g.id });
  }
  /** Zurück zum Jass: nach dem Essen, oder wenn daraus nichts wurde */
  stammRuhe(g) {
    this.frageZu(g); this.tischZu(g.tisch);
    Object.assign(g, { zustand: 'stamm', wunsch: null, makel: null, erfuellt: false, entsetzt: false, bonus: 0, abzug: 0, weingeld: 0, geduld: 1, geduldMax: 1 }); delete g.teile; delete g.mist; delete g.note; if (g.durst) g.geduld = g.geduldMax = D.STAMM.geduld[this.leute]; this.neu('gaeste/' + g.id);
  }
  /** Niemand nahm die Bestellung auf, oder das Essen kam nie: Er isst heute nichts mehr und ist verstimmt */
  stammAbsage(g) { this.sagt(g, this.wahl(D.STAMM.sagt.absage), 4); this.notiz('gegangen', { gericht: g.gericht, bestellt: g.zustand === 'wartet', stamm: true }); this.ereignis('sauer', { g: g.id }); this.melden(`${g.name} hat das Warten satt. Der Stammtisch ist verstimmt.`, 'schlecht'); this.stammLaune(D.STAMM.absage); this.stammRuhe(g); }
  /** Ein Stammgast «geht» nicht, was auch passiert (entsetzt über den Teller): Er bleibt sitzen und merkt es sich */
  stammBleibt(g) { this.stammLaune(D.STAMM.absage); this.stammRuhe(g); }
  /** Wie ihm der Teller gefallen hat, schlägt auf die Laune des ganzen Tischs */
  stammNote(g) { const S = D.STAMM; this.stammLaune(S.note.find(([ab]) => g.note >= ab)[1] + (g.erfuellt ? S.wunsch : 0)); }
  /** Fertig gegessen: Es kommt auf den Deckel, der Teller bleibt stehen (abräumen), und es wird weitergejasst */
  stammSatt(g) {
    const z = this.z, t = z.tische[g.tisch]; g.zahlt = Math.max(0, g.zahlt + (g.bonus || 0) - (g.abzug || 0)); z.stamm.zeche = R3(z.stamm.zeche + g.zahlt); this.neu('stamm'); t.dreckig = true; g.teller = null; this.neu('tische/' + g.tisch);
    this.ereignis('deckel', { g: g.id, n: g.zahlt }); this.stammRuhe(g);
  }
  /** Zu jeder Rösti, die an einen anderen Tisch geht, hat der Stammtisch eine Meinung: Die eine mag sie hell, der andere dunkel. Recht machen kann man es nie beiden */
  stammMeint(teller) {
    const S = D.STAMM, r = teller.teile.find((x) => x.z === 'roesti'), mag = (g) => S.will[STATIONEN[g.tisch].stamm - 1].wunsch; if (!r || this.r() > S.meint) return;
    const l = this.stammtisch().filter((g) => g.zustand === 'stamm' && S.sagt[mag(g)]?.gut); if (!l.length) return; const g = this.wahl(l), oben = braunVon(r.b, dreheZurueck(r.q, [0, 1, 0])), [a, b] = D.WUNSCH[mag(g)], gut = oben >= a && oben <= b;
    this.sagt(g, this.wahl(S.sagt[mag(g)][gut ? 'gut' : 'schlecht']), 4); this.ereignis('meint', { g: g.id, gut }); if (gut) this.stammLaune(1);
  }
  stammSchritt(dt) {
    const z = this.z, S = D.STAMM, P = this.stammPlan, n = this.leute, R = S.runde, offen = z.t < D.ABEND.dauer, U = D.ABEND.ungeduldig;
    if (P.vreni !== null && z.t >= P.vreni) { P.vreni = null; const w = gaesteVon(z.ort).find((g) => g.stamm === 4); if (w && !z.tische.stamm4.gast) this.stammGast(w); }
    for (const g of this.stammtisch()) {
      if (g.zustand === 'kommt' || g.zustand === 'geht' || g.gafft) continue; const t = z.tische[g.tisch];
      if (t.glas > 0) { const alt = t.glas; t.glas = Math.max(0, Math.round((t.glas - (dt * S.durst[STATIONEN[g.tisch].stamm - 1]) / S.trinkt[n]) * 1e6) / 1e6); if (Math.floor(alt * 20) !== Math.floor(t.glas * 20) || !t.glas) this.neu('tische/' + g.tisch); if (!t.glas && offen) this.stammDurst(g); continue; }
      if (!g.durst || g.zustand !== 'stamm' || !offen) continue;      // wer gerade isst oder bestellt, hat andere Sorgen: Die Geduld fürs Bier läuft erst wieder beim Jassen
      const vor = g.geduld / g.geduldMax; g.geduld -= dt; if (vor > U && g.geduld / g.geduldMax <= U) this.melden(`${g.name} wartet auf die Stange. Der Stammtisch wird unruhig.`, 'warnung');
      if (g.geduld <= 0) { g.geduld = g.geduldMax; this.sagt(g, this.wahl(S.sagt.warten), 4); this.ereignis('sauer', { g: g.id }); this.stammLaune(S.warten); }
    }
    if (!offen) { if (!Object.values(z.gaeste).every((g) => (g.fest ? g.zustand === 'stamm' : g.zustand === 'geht'))) P.unter = null; else P.unter ??= z.t;      // unter sich. Kommt noch der letzte Gast, bleiben sie sitzen, bis auch er fertig ist: Das wollen sie sehen (findet er keinen Platz, warten sie nicht ewig)
      if (!P.zu && P.unter && (!letzterFehlt(this) || z.t > P.unter + 8)) this.stammZahlt(); else if (P.zu && z.t >= P.zu) for (const g of this.stammtisch()) g.heim = true; return; }      // heim: Sie bleiben sitzen und jassen weiter, aber der Abend ist für die Küche vorbei
    const e = P.essen[0]; if (e && z.t >= e.t) { const g = this.stammtisch().find((x) => STATIONEN[x.tisch].stamm === e.platz); if (g?.zustand === 'stamm' && !g.gafft && !z.tische[g.tisch].dreckig) { P.essen.shift(); this.stammHunger(g); } else if (z.t > e.t + 90) P.essen.shift(); }      // ist er noch nicht da oder gerade beschäftigt, wartet der Hunger eine Weile
    if (P.runden.length && !P.rundeAn && z.t >= P.runden[0] - R.vor) { P.rundeAn = true; this.ereignis('rundeKommt'); this.melden('Am Stammtisch geht eine Partie zu Ende: Gleich zahlt der Verlierer eine Runde. Stangen für alle!', 'warnung'); }
    if (P.runden.length && z.t >= P.runden[0]) {
      P.runden.shift(); P.rundeAn = false; P.rundeBis = z.t + S.geduld[n] * R.geduld; const l = this.stammtisch().filter((g) => g.zustand !== 'kommt' && g.zustand !== 'geht');
      l.forEach((g, i) => { Object.assign(z.tische[g.tisch], { glas: 0, krone: 0 }); this.neu('tische/' + g.tisch); this.stammDurst(g, S.sagt.runde, true, i > 0); }); this.ereignis('runde', { n: l.length });
    }
  }
  /** Feierabend: Der Stammtisch zahlt die Zeche, und wie viel davon, entscheidet die Laune. Heim geht er nicht: Kurz darauf ist der Abend zu Ende, und er jasst weiter */
  stammZahlt() {
    const z = this.z, S = D.STAMM, i = S.zahlt.findIndex(([ab]) => z.stamm.laune >= ab), [, anteil, sterne] = S.zahlt[i], geld = Math.round(z.stamm.zeche * anteil), l = this.stammtisch(); this.stammPlan.zu = z.t + S.schluss;
    z.geld += geld; this.neu('geld'); Object.assign(z.stamm, { bezahlt: geld, stufe: i }); this.neu('stamm'); this.zahlen.stamm = geld; this.notiz('stammtisch', { laune: z.stamm.laune, zeche: z.stamm.zeche, bezahlt: geld });
    if (l[0]) { const g = this.wahl(l); this.sagt(g, this.wahl(S.sagt.zahlt[i]), 5); this.ereignis('zahlt', { g: g.id, n: geld, stamm: true, stufe: i }); }
    this.melden(['Der Stammtisch zahlt und rundet grosszügig auf.', 'Der Stammtisch zahlt die Zeche.', 'Der Stammtisch zahlt, aber längst nicht alles.', 'Der Stammtisch lässt anschreiben.'][i] + ` +${geld}`, i < 2 ? 'gut' : 'schlecht');
    if (sterne) this.stern(sterne, sterne > 0 ? 'Der Stammtisch ist zufrieden' : 'Der Stammtisch ist sauer');
  }

  // ---------- Gäste ----------
  /** nach: So viele Sekunden später sagt er es erst (speisekarte.js); sagt er vorher etwas anderes, hat er es vergessen (netz.js) */
  sagt(gast, text, zeit = 3, nach = 0) { this.ereignis('sagt', { g: gast.id, text, zeit, ...(nach && { verzoegert: nach }) }); }
  stern(n, warum) {
    const alt = this.z.sterne; this.z.sterne = Math.max(0, Math.min(D.STERNE, alt + n)); this.neu('sterne');
    if (this.z.sterne !== alt || n < 0) this.ereignis('stern', { n, warum }); if (!this.z.sterne && this.z.phase === 'abend') this.beenden(true);
  }
  neuerGast() {
    if (REGEL.ausgabe === 'glocke') return this.huetteGast();      // Berghütte: Er bestellt an der Ausgabe und setzt sich dann auf die Terrasse
    if (bahn()) return this.gastAnSchiene();
    const z = this.z, frei = TISCHE.filter((t) => !z.tische[t].gast && !z.tische[t].dreckig && !STATIONEN[t].stamm), n = this.leute, mehr = D.ABEND.mehr?.[Math.min(z.abend, D.ABEND.mehr.length - 1)] || 0;      // der Stammtisch ist besetzt und zählt nicht mit. mehr: An manchen Abenden ist es voller
    const da = Object.values(z.gaeste).filter((g) => g.zustand !== 'geht' && !g.fest).length, platz = Math.min(frei.length, D.ABEND.tische[n] + mehr - da); if (platz < 1) return false;
    const alle = gaesteVon(z.gastOrt || z.ort).filter((g) => !g.stamm), unbekannt = () => { const neue = alle.filter((g) => !Object.values(z.gaeste).some((x) => x.figur === g.figur)); return this.wahl(neue.length ? neue : alle); };
    const kritiker = REGEL.kritiker && !this.letzterRuft && z.abend >= 3 && !this.kritikerDa && z.t > 150, wer = kritiker ? D.KRITIKER : this.wirtDran() || unbekannt();
    if (kritiker) this.kritikerDa = true;
    const id = this.id(), tisch = frei[0] === this.letzterTisch && frei[1] ? frei[1] : frei[0]; this.letzterTisch = tisch;
    const karte = z.karte.length ? z.karte : gerichteVon(z.ort).slice(0, 1), mal = this.zahlen.gaeste = (this.zahlen.gaeste || 0) + 1;
    // Was neu auf der Karte steht, kommt sicher dran: Ab dem zweiten Gast des Abends bestellt es einer nach dem andern. Sonst Zufall, aber nie dreimal dasselbe hintereinander
    const neu = mal > 1 && this.neuDa.shift(), dreimal = (g) => this.letzte.length > 1 && this.letzte.every((x) => x === g), gericht = neu || this.wahl(karte.filter((g) => !dreimal(g) || karte.length === 1)); this.letzte = [gericht, this.letzte[0]].filter(Boolean);
    const geduld = D.ABEND.geduldBestellen[n] + (mal === 1 ? 60 : 0), s = STATIONEN[tisch], gast = { id, name: wer.name, figur: wer.figur, zeichen: wer.zeichen || 'A', kritiker, tisch, gericht, zustand: 'kommt', raum: 's', x: EINGANG[0][0], z: EINGANG[0][1], w: -Math.PI / 2, geduld, geduldMax: geduld, weg: [...EINGANG.slice(1), ...(PLAN.hinein ? PLAN.hinein(s) : [[0, s.z - STUHL], [s.x, s.z - STUHL + 0.12]])], tempo: 1.5 };      // hinein: Wo die Tische anders stehen, sagt der Plan den Weg
    gast.wunsch = this.wuenschtSich(gast); gast.teile = this.rezeptFuer(gast); z.gaeste[id] = gast;
    z.tische[tisch].gast = id; this.neu('tische/' + tisch); this.neu('gaeste/' + id); this.ereignis('gast', { g: id }); this.wirtDa(gast, wer); return true;
  }
  /** Wer einen Ort eben erst angezahlt hat (z.wirt), bekommt am ersten Abend dort Besuch: Als Zweiter kommt der Verpächter, und euer Geld hat er noch in der Brusttasche (feilschen.js) */
  wirtDran() { if (this.letzterRuft) return letzterWer(this); const z = this.z, W = z.wirt && z.wirt === z.ort && z.stufe && REGEL.feilschen ? D.WIRTE[z.ort] : null; return !W || !(this.zahlen.gaeste >= 1) || Object.values(z.gaeste).some((g) => g.figur === W.figur) ? null : { name: W.name, figur: W.figur, zeichen: 'V', wirt: wirtGeld(z.ort) }; }
  wirtDa(g, wer) { if (wer.letzter) letzterDa(this, g); if (!wer.wirt) return; g.wirt = wer.wirt; this.z.wirt = null; this.neu('wirt'); this.neu('gaeste/' + g.id); this.ereignis('wirt', { g: g.id, name: g.name, geld: g.wirt }); }
  // ---------- Tablettschiene: Der Gast kommt selbst an die Durchreiche, sagt dort, was er will, zahlt an der Kasse und setzt sich ----------
  /** Wer an der Durchreiche steht, ansteht oder dorthin unterwegs ist */
  anSchiene() { return Object.values(this.z.gaeste).filter((g) => ['kommt', 'ansteht', 'wartet', 'schaut'].includes(g.zustand)); }
  /**
   * Ein neuer Gast für die Schiene. car: { i } = der i-te aus dem Reisecar (will das Tagesmenü, isst im Car, stellt sich an, wenn kein Platz frei ist).
   * welle: Mensa. Er kommt auf jeden Fall und stellt sich an; ist die Schlange schon zu lang, kehrt er in der Tür um und geht zum Kebab
   */
  gastAnSchiene(car, welle) {
    const z = this.z, n = this.leute, S = PLAN.SCHIENE, C = D.CAR, da = this.anSchiene(), frei = !da.some((g) => !g.platz) && this.tablettDa() && PLAN.PASS.find((p) => !z.gef[p].gast);
    if (!car && !welle && ((!frei && !klappe()) || da.length >= D.ABEND.tische[n])) return false;      // an der Klappe stellt man sich an, bis so viele davorstehen
    const alle = gaesteVon(z.ort), neue = alle.filter((g) => !Object.values(z.gaeste).some((x) => x.figur === g.figur)), leicht = z.stufe === 1 && (this.zahlen.gaeste || 0) < 2 ? neue.filter((g) => leichterGast(z, g)) : [], wer = car ? { name: C.namen[car.i % C.namen.length], figur: C.figur, zeichen: 'M' } : this.wirtDran() || this.wahl(leicht.length ? leicht : neue.length ? neue : alle);      // leicht: Mit den ersten zwei der allerersten Schicht lernt man es
    const karte = z.karte.length ? z.karte : gerichteVon(z.ort).slice(0, 1), mal = this.zahlen.gaeste = (this.zahlen.gaeste || 0) + 1, dreimal = (g) => this.letzte.length > 1 && this.letzte.every((x) => x === g);
    const gericht = car ? z.car.gericht : (z.stufe === 1 && mal === 1 && karte.includes(D.ABEND.erstes) && D.ABEND.erstes) || (mal > 1 && this.neuDa.shift()) || this.wahl(karte.filter((g) => !dreimal(g) || karte.length === 1)); if (!car) this.letzte = [gericht, this.letzte[0]].filter(Boolean);
    const id = this.id(), geduld = D.ABEND.geduldBestellen[n] * (car ? C.schlange : 1);      // diese Geduld gilt in der Schlange; die fürs Essen beginnt, wenn er bestellt hat
    const g = z.gaeste[id] = { id, name: wer.name, figur: wer.figur, zeichen: wer.zeichen || 'A', gericht, schiene: true, car: !!car, sitzt: false, tablett: false, platz: null, zustand: 'kommt', raum: 's', x: EINGANG[0][0], z: EINGANG[0][1], w: -Math.PI / 2, geduld, geduldMax: geduld, weg: S.herein.map((q) => [...q]), tempo: 1.6 };
    if (!car) { g.wunsch = this.wuenschtSich(g); const t = this.rezeptFuer(g); if (t) g.teile = t; }
    this.neu('gaeste/' + id); this.ereignis('gast', { g: id }); this.wirtDa(g, wer);
    if (welle && !g.letzter && da.filter((x) => !x.platz).length >= D.MITTAG.schlange[n]) return this.zumKebab(g);
    if (frei) this.anPlatz(g, frei); return true;
  }
  /** Dieser Platz an der Durchreiche gehört jetzt ihm: Tablett holen und hin */
  anPlatz(g, p) { const S = PLAN.SCHIENE; g.platz = p; this.z.gef[p].gast = g.id; this.neu('gef/' + p); if (D.MITTAG) { this.z.stapel--; this.neu('stapel'); }      // in der Mensa nimmt er eines der gewaschenen Tabletts: Sind keine mehr da, steht die Schlange
    Object.assign(g, { zustand: 'kommt', weg: [...g.weg, ...(g.tablett || !S.tabletts ? [] : [[...S.tabletts, 0.5, 'tablett']]), [...S.platz[p]]] }); this.neu('gaeste/' + g.id); }
  platzFrei(g) {
    const z = this.z, p = z.gef[g.platz]; if (p?.gast !== g.id) return; p.gast = null; this.neu('gef/' + g.platz);
    if (D.MITTAG && !p.teller && g.zustand === 'geht' && !g.teller) { z.stapel++; this.neu('stapel'); }      // Mensa: Er geht, bevor er an der Rollenbahn war. Sein Tablett kommt zurück auf den Stapel
    if (!D.MITTAG || !p.teller) return; const koch = z.sp[p.wer]; if (koch) this.miniZu(koch);      // Mensa: Sein Tablett liegt noch da. Leer kommt es zurück auf den Stapel, sonst in die Spüle
    if (p.teller.teile.length || p.teller.sauce.length || p.teller.gruen.length) { z.gef.spuele.schmutzig++; this.neu('gef/spuele'); } else { z.stapel++; this.neu('stapel'); } p.teller = null;
  }
  /** Mensa: Liegt noch ein gewaschenes Tablett auf dem Stapel? (An der Raststätte gehen sie nie aus.) */
  tablettDa() { return !D.MITTAG || this.z.stapel > 0; }
  /** Die Schlange ist ihm zu lang: Er kehrt in der Tür um. Jeder «kebab»-te, der so geht, kostet einen halben Stern */
  zumKebab(g) {
    const z = this.z, M = D.MITTAG; z.kebab++; this.neu('kebab'); this.zahlen.kebab++; this.zahlen.gegangen++; this.notiz('gegangen', { gericht: g.gericht, bestellt: false, kebab: true });
    Object.assign(g, { zustand: 'geht', tempo: 1.5, weg: [[...EINGANG[1], 1.6], [...EINGANG[0]]] }); this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(M.sagt), 3); this.ereignis('kebab', { g: g.id, n: z.kebab });
    if (z.kebab % M.kebab === 0) this.stern(-1, `${z.kebab} sind schon zum Kebab gegangen: Die Schlange war zu lang`); else this.melden(`${g.name} geht zum Kebab: Die Schlange ist zu lang.`, 'warnung'); return true;
  }
  /** Ein Gast der Schiene ist dort angekommen, wo er hinwollte */
  schieneWeiter(g, dt) {
    if (REGEL.ausgabe === 'glocke' && this.huetteWeiter(g)) return;
    const z = this.z, S = PLAN.SCHIENE;
    if (g.zustand === 'geht') { delete z.gaeste[g.id]; this.neu('gaeste/' + g.id); return; }
    if (g.zustand === 'kommt') { if (!g.platz) { g.zustand = 'ansteht'; this.neu('gaeste/' + g.id); return; } const [x, zz] = S.platz[g.platz]; Object.assign(g, { x, z: zz, w: R3(S.blick) }); if (D.MITTAG) { z.gef[g.platz].teller = { ...leererTeller(), tablett: true }; this.neu('gef/' + g.platz); } return this.bestellen(g, null); }      // er sagt selbst, was er will. In der Mensa liegt jetzt sein Tablett auf der Rollenbahn
    if (g.zustand === 'ansteht') return this.inSchlange(g, dt);
    if (g.zustand === 'zurKasse') return this.anKasse(g);
    if (g.zustand === 'zurueckgeben') { g.teller = null; g.tablett = false; z.gef.spuele.schmutzig++; this.neu('gef/spuele'); this.ereignis('rueckgabe', { g: g.id }); return this.gehen(g); }
    if (g.zustand === 'zumPlatz') { const st = STATIONEN[g.tisch], [x, zz] = this.sitzOrt(g.tisch); Object.assign(g, { zustand: 'isst', sitzt: !st.steh, x, z: zz, w: 0, warten: D.ABEND.essen }); this.neu('gaeste/' + g.id); this.ereignis('sitzt', { g: g.id }); }
  }
  /** In der Schlange: aufrücken. Wer vorne steht, geht an den nächsten freien Platz. Solange wartet er nicht ewig */
  inSchlange(g, dt) {
    const z = this.z, S = PLAN.SCHIENE, i = Object.values(z.gaeste).filter((x) => x.zustand === 'ansteht').indexOf(g), frei = PLAN.PASS.find((p) => !z.gef[p].gast);
    if (i === 0 && frei) { if (this.tablettDa()) return this.anPlatz(g, frei); if (this.uhr - (this.ohneTablett ?? -99) > 14) { this.ohneTablett = this.uhr; this.melden('Keine sauberen Tabletts mehr: Die Schlange steht. Abwaschen!', 'schlecht'); this.ereignis('ohneTablett', {}); } }
    const [x, zz] = S.schlange(i); if (Math.hypot(x - g.x, zz - g.z) > 0.08) { g.weg = [[x, zz]]; return; }
    g.w = R3(S.blick); this.geduldig(g, dt, 'schlange');
  }
  /** Der Gast hat geurteilt: Er gibt den Platz an der Durchreiche frei und schiebt sein Tablett zur Kasse */
  zurKasse(g) { this.platzFrei(g); if (!PLAN.SCHIENE.kasse) return this.anKasse(g); Object.assign(g, { zustand: 'zurKasse', tempo: 1.3, warten: 1.2, weg: [[...PLAN.SCHIENE.kasse, 1.3]] }); this.neu('gaeste/' + g.id); }      // ohne Kasse (Chilbi) zahlt er gleich dort, wo er steht
  /** Wo der Gast an diesem Tisch isst: auf dem Stuhl dahinter, am Stehtisch auf seinem Stehplatz */
  sitzOrt(t) { const st = STATIONEN[t]; return st.steh ? PLAN.SCHIENE.stehplatz(st.x, st.z).map(R3) : [st.x, R3(st.z - STUHL + 0.06)]; }
  /** An der Kasse: zahlen, dann an einen freien, sauberen Platz. Wer aus dem Car kommt oder keinen Platz findet, nimmt es mit: Sein Teller kommt durch die Rückgabe in die Spüle */
  anKasse(g) {
    const z = this.z, S = PLAN.SCHIENE, durstig = g.durst && !g.glas; g.zahlt = Math.max(0, g.zahlt + (g.bonus || 0) - (g.abzug || 0) - (durstig ? D.KAFFEE.durstig : 0)); z.geld += g.zahlt; this.neu('geld');
    this.ereignis('zahlt', { g: g.id, n: g.zahlt, kasse: true, ...trinkgeld(g) }); if (S.kasse) this.sagt(g, this.wahl(durstig ? D.KAFFEE.sagt.durstig : D.ABSCHIED[g.note >= 7 ? 'gut' : g.note >= 4 ? 'mittel' : 'schlecht']));      // an der Klappe hat er eben erst gesagt, wie es ihm schmeckt
    if (g.car && z.car) { z.car.bedient++; this.zahlen.car++; }
    if (REGEL.ausgabe === 'glocke') return this.huetteZumPlatz(g);      // Berghütte: Sein Platz auf der Terrasse ist schon seiner
    const frei = g.car ? [] : TISCHE.filter((t) => !z.tische[t].gast && !z.tische[t].dreckig);
    if (!frei.length && REGEL.karton) {      // Chilbi: Er isst im Gehen. Liegt es an Tellern, die keiner abgeräumt hat, kostet das mit der Zeit Sterne
      const K = D.KLAPPE, voll = TISCHE.some((t) => z.tische[t].dreckig && !z.tische[t].gast); Object.assign(g, { zustand: 'geht', mit: true, tempo: 1.5, warten: 1.1, weg: S.mitnehmen.map((q) => [...q]) }); this.neu('gaeste/' + g.id);
      if (voll) { this.sagt(g, this.wahl(K.vollSagt), 3.5); if (++this.ohneTisch % K.ohneTisch === 0) this.stern(-1, 'Kein Stehtisch frei: Überall liegen noch Kartonteller'); else this.melden('Kein Stehtisch frei: Draussen liegen noch Kartonteller.', 'warnung'); } return;
    }
    if (!frei.length) { g.teller = null; this.plan.draussen.push({ t: R3(z.t + D.ABEND.essen), g: g.id, name: g.name }); this.ereignis('draussen', { g: g.id, car: !!g.car }); Object.assign(g, { zustand: 'geht', mit: true, tempo: 1.7, weg: S.mitnehmen.map((q) => [...q]) }); this.neu('gaeste/' + g.id); return; }
    const t = this.wahl(frei); g.tisch = t; z.tische[t].gast = g.id; this.neu('tische/' + t); Object.assign(g, { zustand: 'zumPlatz', tempo: 1.4, warten: S.kasse ? 0 : 1.1, weg: S.zumSitz(...this.sitzOrt(t)) }); this.neu('gaeste/' + g.id);
  }
  /** Der Gast lässt seinen Teller stehen: am Tisch bleibt er dort (abräumen). An der Durchreiche kommt er zurück auf den Pass, und ist der belegt, in die Spüle */
  tellerBleibt(g) {
    const z = this.z, t = z.tische[g.tisch], p = z.gef[g.platz]; if (!g.teller) return;
    if (t) { t.dreckig = true; this.neu('tische/' + g.tisch); } else if (p && !p.teller) { p.teller = { ...g.teller, fertig: false }; this.neu('gef/' + g.platz); } else if (!REGEL.karton) { z.gef.spuele.schmutzig++; this.neu('gef/spuele'); }      // Karton kommt nie in die Spüle
    g.teller = null;
  }
  /** Die Geduld läuft ab: Bei wenig Rest meldet sich der Gast, am Ende geht er. wie: 'will' (bestellen), 'wartet' (aufs Essen) oder 'schlange' */
  geduldig(g, dt, wie) {
    const vor = g.geduld / g.geduldMax, U = D.ABEND.ungeduldig, T = { will: ['Will endlich bestellen!', 'niemand nahm die Bestellung auf', -1], wartet: ['Wo bleibt das Essen?', 'das Essen kam nicht', -2], schlange: ['Die Schlange ist zu lang!', 'die Schlange war zu lang', -1] }[wie]; g.geduld -= dt; if (wie === 'wartet') knabbert(this, g, U);      // Er isst die Speisekarte (speisekarte.js)
    if (vor > U && g.geduld / g.geduldMax <= U && !ausHunger(this, g)) { this.sagt(g, eins(this, D.UNGEDULD[wie === 'wartet' ? 'wartet' : 'will'])); this.melden(`${amTisch(g)} ${g.bisse > 1 ? D.SPEISEKARTE.isst : `wird ungeduldig: ${T[0]}`}`, 'warnung'); }
    if (g.geduld <= 0 && g.fest) return this.stammAbsage(g);      // der Stammtisch geht nicht, er ist verstimmt
    if (g.geduld <= 0) { const papier = satt(this, g); this.sagt(g, papier || eins(this, D.UNGEDULD.geht), 4); this.zahlen.gegangen++; this.notiz('gegangen', { gericht: g.gericht, bestellt: wie === 'wartet' }); this.gehen(g); this.ereignis('sauer', { g: g.id }); this.stern(T[2], `${amTisch(g)} ${papier ? D.SPEISEKARTE.gegessen : `ist gegangen, ${T[1]}`}`); }
  }
  // ---------- Die Mensa: der Mittag und die Kessel ----------
  /** Bis zwölf kommt niemand. Dann geht die Tür auf, und einer nach dem andern stellt sich an, bis alle da waren. Sind alle wieder draussen, ist der Mittag vorbei */
  mittagSoll() { const M = D.MITTAG; return M.gaeste[this.leute] + (this.z.abend > 1 ? M.dazu[this.leute] : 0); }
  mittagSchritt() {
    const z = this.z, n = this.leute, soll = this.mittagSoll();
    if (!z.tuerAuf) { if (z.t < z.zwoelf) return; z.tuerAuf = true; this.neu('tuerAuf'); this.plan.gast = 1.2; this.ereignis('zwoelf', { n: soll }); this.melden('Zwölf Uhr! Die gelbe Tür geht auf.', 'warnung'); }
    if (z.kommen !== Math.max(0, soll - this.gekommen)) { z.kommen = Math.max(0, soll - this.gekommen); this.neu('kommen'); }      // so viele kommen noch: Daran sieht man, ob es noch einen Kessel braucht
    if (this.gekommen < soll) { if (this.plan.gast <= 0) { this.gekommen++; this.letzterRuft = !this.letzter && this.gekommen === soll && hatLetzten(z); this.gastAnSchiene(null, true); this.letzterRuft = false; this.plan.gast = D.ABEND.pause[n] * (0.7 + this.r() * 0.6); } return; }
    if (ausklang(this) && !dackelBleibt(this)) this.beenden(false);
  }
  /** Die Kessel kochen von selbst, setzen ohne Umrühren an, und wer sie kippt, muss sie auch wieder zurückdrehen */
  kesselSchritt(dt) {
    const z = this.z, K = D.KESSEL;
    for (const id of PLAN.KESSEL_ORTE) {
      const g = z.gef[id], st = STATIONEN[id]; if (g.kippt && (!(g.n > 0) || z.t >= g.kipptBis)) { g.kippt = false; if (g.n > 0 && g.n < K.rest) { Object.assign(g, { zutat: null, n: 0, k: 0, b: 0, ruhe: 0, zeit: 0, kippt: false, nass: false, gar: false, setztAn: false, schwarz: false }); this.ereignis('kesselLeer', { z: id }); } this.neu('gef/' + id); this.ereignis('kipptAus', { z: id }); } if (!(g.n > 0)) continue;      // was nach dem Kippen noch drin ist und keine Kelle mehr gibt, bleibt am Boden kleben: Der Kessel ist leer
      const [gar, matsch] = K.zeit[g.zutat], N = D.ZUTATEN[g.zutat].name; g.zeit += dt; if (!g.gar) g.ruhe += dt; g.k = g.zeit < gar ? (0.8 * g.zeit) / gar : Math.min(3, 0.8 + (1.5 * (g.zeit - gar)) / (matsch - gar));
      if (!g.gar && g.zeit >= gar) { g.gar = true; this.neu('gef/' + id); this.ereignis('kesselGar', { z: id }); this.melden(`Kessel ${st.nr}: ${N} ${N.endsWith('n') ? 'sind' : 'ist'} gar. Ab in die Schale!`, 'gut'); }
      if (!g.gar && g.ruhe > K.ansetzen[g.zutat]) {      // ist es gar, hält der Kessel nur noch warm: Dann setzt nichts mehr an
        g.b = Math.min(2.2, g.b + (dt * 1.7) / K.brand);
        if (!g.setztAn) { g.setztAn = true; this.neu('gef/' + id); this.ereignis('setztAn', { z: id }); this.melden(`Kessel ${st.nr} setzt an: umrühren!`, 'warnung'); }
        if (!g.schwarz && g.b > D.GAR.verbrannt) { g.schwarz = true; this.neu('gef/' + id); this.melden(`Kessel ${st.nr} ist angebrannt.`, 'schlecht'); }
      }
      if (!g.kippt) continue;
      if (g.schale && !kelleDrin(g.schale) && g.schale.zutat !== g.zutat) Object.assign(g.schale, leereSchale());      // ein Rest unter einer Kelle gilt überall als leer (aktionen.js, goldener Pfeil): Dann nimmt die Schale auch hier alles auf, statt dass der ganze Kessel danebenläuft
      const f = Math.min(g.n, K.fluss * dt), b = g.schale, platz = b && (!b.n || b.zutat === g.zutat) ? Math.max(0, K.schale - b.n) : 0, rein = Math.min(f, platz); g.n -= f;
      if (rein > 0) { const alt = b.n; b.n += rein; b.zutat = g.zutat; b.k = (b.k * alt + g.k * rein) / b.n; b.b = (b.b * alt + g.b * rein) / b.n; }
      if (f > rein) { g.daneben = (g.daneben || 0) + f - rein; if (g.daneben > K.daneben && !g.nass) { g.nass = true; this.pfuetze('k', st.x, st.z + 1.15, g.zutat === 'erbse' ? 'erbsen' : 'brei'); this.ereignis('kesselUeber', { z: id }); this.melden(`Kessel ${st.nr} läuft über! Loslassen!`, 'schlecht'); } }
      if (g.n <= 0.02) { Object.assign(g, { zutat: null, n: 0, k: 0, b: 0, ruhe: 0, zeit: 0, kippt: false, nass: false, gar: false, setztAn: false, schwarz: false }); this.neu('gef/' + id); this.ereignis('kesselLeer', { z: id }); }
    }
  }
  // ---------- Der Reisecar ----------
  /** Er hupt, und kurz darauf steigt einer nach dem andern aus. Alle wollen das Tagesmenü. Sind alle wieder draussen, fährt er weiter */
  carSchritt() {
    const z = this.z, C = D.CAR, P = this.plan;
    if (P.car.length && z.t > D.ABEND.dauer - C.vor - 30) P.car = [];      // kurz vor Feierabend hupt keiner mehr: Sonst stünden fünf Hungrige vor einer geschlossenen Küche
    if (!z.car && P.car.length && z.t >= P.car[0]) {
      P.car.shift(); const l = REGEL.tagesmenue[Math.min(z.abend, REGEL.tagesmenue.length) - 1], gericht = l[this.carMal % l.length]; this.carMal++;
      z.car = { an: R3(z.t + C.vor), n: C.leute[this.leute], gericht, da: 0, bedient: 0 }; this.neu('car'); this.ereignis('car', { in: C.vor, n: z.car.n, gericht }); return;      // der Browser sagt es gross an (haupt.js)
    }
    const c = z.car; if (!c) return;
    if (c.da < c.n) { if (z.t >= c.an + c.da * C.abstand) { this.gastAnSchiene({ i: c.da }); c.da++; this.neu('car'); } return; }
    if (Object.values(z.gaeste).some((g) => g.car)) return;
    const alle = c.bedient >= c.n; z.car = null; this.neu('car'); this.ereignis('carWeg', { alle, n: c.n, bedient: c.bedient });
    if (alle) { z.geld += C.dank; this.neu('geld'); this.melden(`Der Reisecar fährt weiter: alle ${c.n} satt. Der Chauffeur legt ${C.dank} Franken drauf.`, 'gut'); this.stern(1, 'Der ganze Reisecar ist satt'); } else this.melden(`Der Reisecar fährt weiter. ${c.n - c.bedient} von ${c.n} sind hungrig wieder eingestiegen.`, 'schlecht');
  }
  /** So viele warten gerade aufs Essen. Sind es mehr als Köche, lassen sich die nächsten Zeit (ABEND.atem): Wer flink ist, hat mehr zu tun, wer noch übt, wird nicht überrannt */
  hungrige() { let n = 0; for (const g of Object.values(this.z.gaeste)) if (g.zustand === 'wartet' || g.zustand === 'bestellen') n++; return n; }
  /** Sekunden bis zum nächsten Gast */
  bisNaechster() {
    const n = this.leute, P = D.ABEND;
    return (this.z.abend === 1 && this.zahlen.gaeste === 1 ? P.zweiter[n] : P.pause[n]) * (P.eile?.[Math.min(this.z.abend, P.eile.length - 1)] ?? 1);
  }
  /** Ein Sonderwunsch, der zum Gericht und zum Abend passt, oder null. Was schon lange nicht mehr da war, kommt eher. */
  wuenschtSich(g) {
    const z = this.z, C = D.WUNSCH.chance, r = D.GERICHTE[g.gericht]; if (!REGEL.wuensche || g.kritiker || this.r() > C[Math.min(z.abend, C.length - 1)]) return null;
    const stueck = r.teile.reduce((a, t) => a + t.stuecke, 0), geht = { turm: !!r.turm, abstand: stueck <= 9 && stueck > 1, gesicht: stueck >= 4, see: !!r.sauce, ohnesauce: !!r.sauce, fein: r.teile.some((t) => t.stuecke > 1 && !t.hoechst) };
    const l = Object.keys(D.WUENSCHE).filter((w) => geht[w] !== false && (z.abend > 2 || D.WUENSCHE[w].leicht) && (!D.WUENSCHE[w].nur || [].concat(D.WUENSCHE[w].nur).includes(g.gericht))).map((w) => [this.wuensche.lastIndexOf(w) + this.r() * 3, w]).sort((a, b) => a[0] - b[0]); if (!l.length) return null; const w = l[0][1]; this.wuensche.push(w); return w;
  }
  /** Andere Stückzahlen als auf der Karte: etwa wenn jemand alles ganz klein will */
  rezeptFuer(g) {
    const l = D.GERICHTE[g.gericht].teile;
    if (g.wunsch === 'ohneerbsen') return l.filter((t) => t.z !== 'erbse'); if (g.wunsch === 'doppelt') return l.map((t) => (t.z === 'stock' ? { ...t, stuecke: 2, mind: 2 } : t));      // Mensa
    return g.wunsch === 'fein' ? l.map((t) => (t.stuecke > 1 && !t.hoechst ? { ...t, stuecke: t.stuecke * 2, hoechst: 0.22 } : t)) : undefined;
  }
  bestellen(g, s) {
    g.zustand = 'wartet'; const n = this.leute, f = Math.max(0.7, 1.05 - Math.min(this.z.abend, ORTE[this.z.ort].abende || 99) * 0.05) * (g.kritiker ? 0.85 : 1);      // wer an einem Ort bleibt, bis er den nächsten zahlen kann, bekommt deswegen keine ungeduldigeren Gäste
    const R = D.GERICHTE[g.gericht], W = D.WUENSCHE[g.wunsch]; g.geduldMax = g.geduld = (D.ABEND.geduldEssen[n] * f + (this.zahlen.gaeste <= 1 ? 50 : 0)) * (R.zeit || 1) * (W ? 1.1 : 1) * (g.car ? D.CAR.geduld : 1) * (g.letzter ? D.LETZTER.geduld : 1); g.seit = this.z.t;
    const durst = g.fest ? false : REGEL.wein ? this.z.abend >= D.WEIN.ab && this.r() < D.WEIN.chance[n] : !!REGEL.getraenk && !g.car && steht(this.z, REGEL.getraenk) && this.r() < trank().chance[n]; if (!g.fest) g.durst = durst; this.neu('gaeste/' + g.id);      // am Stammtisch heisst durst: Das Glas ist leer (stammSchritt)      // manche wollen Wein dazu: am Weinwagen eine Flasche holen und am Tisch einschenken
    this.sagt(g, [g.egal ? this.wahl(D.LETZTER.bestellt) : `${this.wahl(D.BESTELLT)} ${R.name}!`, W && this.wahl(W.sagt), durst && this.wahl(REGEL.wein ? D.WEINSAGT.bestellt : trank().sagt.bestellt)].filter(Boolean).join(' '), W && durst ? 6.5 : W || durst ? 5 : 3); this.ereignis('bestellung', { g: g.id, wer: s?.id, gericht: g.gericht, wunsch: g.wunsch, durst });
  }
  /** dunkel: Im Tunnel sieht der Gast weniger genau hin (fahrt.js) */
  servieren(g, s, dunkel = false) {
    const t = s.hand; s.hand = null; this.neu('sp/' + s.id); g.teller = t; g.zustand = 'schaut'; g.makel = makel(t, g, dunkel); luxusMakel(this, g, t); schaumMakel(this, g, t, dunkel); g.erfuellt = !!g.makel.wunsch?.ok; this.neu('gaeste/' + g.id); this.zaehle(s.id, 'serviert'); if (g.erfuellt) this.zaehle(t.von ?? s.id, 'erfuellt');
    const offen = g.makel.filter((m) => m.sichtbar && !m.verziehen).sort((a, b) => GEWICHT[b.art] - GEWICHT[a.art]); g.warten = 2.4; g.kellner = s.id;
    this.ereignis('serviert', { g: g.id, wer: s.id, vertuscht: g.makel.filter((m) => !m.sichtbar).map((m) => m.art) }); if (D.STAMM && !g.fest) this.stammMeint(t);
    const genau = offen.length || g.egal ? 0 : genauso(this, g); feilAuf(this, g, offen.length > 0 || genau > 0); if (genau) g.warten = g.feil ? genau : Math.max(genau, g.warten);      // Stimmt alles, freut er sich zuerst darüber (speisekarte.js)
    if (offen.length) this.nachfragen(g, s, offen); else if (g.egal) { const da = daLiegt(t.teile); this.sagt(g, this.wahl(D.LETZTER.nimmt).replace('{was}', da[0].toUpperCase() + da.slice(1)), 3.4); }
  }
  /** Ihm ist etwas aufgefallen, und er fragt diesen Koch danach: drei feine Namen zur Wahl, einer passt. offen: was er sieht, das Schlimmste zuerst. vor: Es ist ihm erst später aufgefallen, dann fängt er damit an («Moment.», loescher.js) */
  nachfragen(g, s, offen, vor) {
    const t = g.teller, frech = g.makel.zumutung, m = (frech && offen.find((o) => o.art === 'fehlt')) || offen[0], M = m.wunsch ? D.WUENSCHE[m.wunsch] : D.MAKEL[m.art], andere = Object.keys(D.MAKEL).filter((a) => !['wunsch', 'schaum'].includes(a) && !offen.some((o) => o.art === a));
    const falsch = []; while (falsch.length < 2) { const a = andere.splice(Math.floor(this.r() * andere.length), 1)[0]; falsch.push(this.wahl(D.MAKEL[a].namen)); }
    const namen = [this.wahl(M.namen), ...falsch].sort(() => this.r() - 0.5); let richtig = -1; namen.forEach((x, i) => { if (M.namen.includes(x)) richtig = i; });
    const nach = vor ? 0 : vergleicht(this, g, offen), dann = nach && { verzoegert: nach }, neck = frecheAntwort(this, g, namen, richtig);      // Zuerst hält er das Bild von der Karte neben den Teller: So lange weiss nur die Küche, dass er gleich fragt (speisekarte.js)
    g.warten = 11 + nach; this.fragen[s.id] = { gast: g.id, richtig, namen, art: m.art, bis: this.uhr + 10.5 + nach, ...(neck && { frech: neck }) }; const bock = suendenbock(this, s, g, t), petzen = bock ? { bock: this.z.sp[bock].name } : {}; if (bock) this.fragen[s.id].bock = bock;      // «Das war Ada!» (schuld.js)
    if (frech) {      // er ist entsetzt: Der feine Name rettet das nur noch mit Glück, sonst geht er, ohne zu zahlen
      const E = D.ENTSETZT, arten = t.teile, da = daLiegt(arten);
      g.entsetzt = true; for (const o of g.makel) if (o.art === 'falsch') o.sichtbar = true; this.fragen[s.id].glueck = g.kritiker ? 0 : arten.length ? E.chance : E.leer; this.neu('gaeste/' + g.id);
      const satz = this.wahl(spruchliste(this, g, arten.length ? 'entsetzt' : 'leer', arten.length ? E.sagt : E.leerSagt)).replaceAll('{gericht}', D.GERICHTE[g.gericht].name).replaceAll('{da}', da); this.sagt(g, satz[0].toUpperCase() + satz.slice(1), 9, nach); this.ereignis('entsetzt', { g: g.id, wer: s.id, ...dann });
      this.senden(s.id, { t: 'frage', g: g.id, art: m.art, was: arten.length ? `Bestellt war ${D.GERICHTE[g.gericht].name}` : 'Der Teller ist leer', namen, zeit: 10, entsetzt: true, ...petzen, ...dann }); return;
    }
    this.sagt(g, (vor ? vor + ' ' : '') + einsetzen(this, this.wahl(spruchliste(this, g, m.art, M.frage, m)), m), 9, nach); this.senden(s.id, { t: 'frage', g: g.id, art: m.art, was: M.was, zutat: m.z && D.ZUTATEN[m.z].name, namen, zeit: 10, ...petzen, ...dann });
  }
  bName(s, m) {
    const f = this.fragen[s.id]; if (!f || (f.namen && f.namen[m.i] === undefined && !(m.i === 3 && f.bock))) return; delete this.fragen[s.id]; const g = this.z.gaeste[f.gast]; if (!g || g.zustand !== 'schaut') return; verglichen(this, g);
    if (m.i === 3 && f.bock && beschuldigen(this, s, g, f)) return;
    g.warten = 1.8; const frech = f.glueck !== undefined, neck = f.frech?.i === m.i ? frechGesagt(this, frech, f) : null, gut = neck ? neck.gut : m.i === f.richtig && (!frech || this.r() < f.glueck), was = { sagt: f.namen?.[m.i], ...(neck && { neck: f.frech.n }) }; this.zaehle(s.id, gut ? 'gelogen' : 'ertappt'); g.mist = !gut;      // sagt: Auch wer am Herd steht, soll hören, wie sich der Kollege herausredet
    if (frech) { if (!gut) { this.ereignis('durchschaut', { g: g.id, wer: s.id, ...was }); return this.abgelehnt(g, neck?.satz || this.wahl(istKind(this.z, g) ? D.KINDERMUND.nein : D.ENTSETZT.nein)); } g.entsetzt = false; for (const x of g.makel) if (x.art === 'fehlt' || x.art === 'falsch') x.verziehen = true; this.neu('gaeste/' + g.id); this.sagt(g, neck?.satz || this.wahl(D.ENTSETZT.glaubt).replace('{gericht}', D.GERICHTE[g.gericht].name), 3.5); this.ereignis('ueberzeugt', { g: g.id, wer: s.id, frech: true, ...was }); feilAntwort(this, g, true); return; }
    if (gut) for (const x of g.makel) if (x.art === f.art) { x.verziehen = true; break; }
    if (gut && f.art === 'schaum') g.teller.espuma = true;      // «Espuma»: Das ist jetzt eine Spezialität (loescher.js)
    this.sagt(g, neck?.satz || (gut ? this.wahl(D.UEBERZEUGT) : eins(this, D.DURCHSCHAUT)), neck ? 3.2 : 2.5); this.ereignis(gut ? 'ueberzeugt' : 'durchschaut', { g: g.id, wer: s.id, ...was }); feilAntwort(this, g, gut);
  }
  /** Der entsetzte Gast nimmt den Teller nicht an: Er geht, ohne zu zahlen, und der Teller bleibt stehen */
  abgelehnt(g, satz) {
    const z = this.z; this.frageZu(g);
    this.album.push({ teller: JSON.parse(JSON.stringify(g.teller)), gericht: g.gericht, gast: g.name, note: 0, makel: g.makel, wunsch: g.wunsch, erfuellt: false, abgelehnt: true, preis: 0 }); if (this.album.length > 14) this.album.shift();
    this.zahlen.gegangen++; this.zahlen.entdeckt++; this.notiz('teller', { gericht: g.gericht, note: 0, offen: g.makel.filter((m) => m.sichtbar).map((m) => m.art), vertuscht: [], abgelehnt: true, name: z.sp[g.kellner]?.name });
    this.sagt(g, satz, 4); this.tellerBleibt(g); g.entsetzt = false; this.gehen(g); this.ereignis('sauer', { g: g.id });
    this.stern(g.kritiker ? -2 : -1, `${amTisch(g)} ist entsetzt${g.fest ? '' : ' gegangen'}: ${D.GERICHTE[g.gericht].name} war das nicht`);
  }
  /** Wie gut ihm gefällt, was er auf dem Teller sieht (0 bis 10). biss: Gesehen hat er es nicht, aber er merkt es beim Essen (loescher.js) */
  urteil(g) { let note = 10; const offen = g.makel.filter((m) => m.sichtbar); for (const m of offen) note -= m.verziehen && !m.biss ? 0.5 : GEWICHT[m.art] * (D.HEIKEL || 1); if (g.mist) note -= 1; if (g.kritiker) note -= offen.length * 0.5; return Math.max(0, Math.min(10, note + (g.erfuellt ? 1 : 0))); }
  /** Was ihm der Teller damit wert ist. Mit diesem Preis fängt das Feilschen an (feilschen.js); dann ist er gezahlt, bevor er isst, und später gibt es nur noch das Trinkgeld */
  wertVon(g) { const note = this.urteil(g); return Math.round((g.egal?.preis ?? D.GERICHTE[g.gericht].preis) * (note >= 8 ? 1 : 0.25 + note * 0.07) * luxusMal(this.z, g.teller) * letzterMal(this.z, g)); }
  essen(g) {
    if (g.entsetzt) return this.abgelehnt(g, this.wahl(D.ENTSETZT.stumm));
    this.frageZu(g);
    const note = this.urteil(g), offen = g.makel.filter((m) => m.sichtbar), zu = g.makel.filter((m) => !m.sichtbar), geld = g.gezahlt !== undefined ? 0 : this.wertVon(g), tip = Math.round(zu.length * 6 + (note >= 9 ? 8 : 0) + (g.erfuellt ? D.WUNSCH.trinkgeld : 0) + (g.geduld / g.geduldMax) * 6);
    Object.assign(g, { zustand: 'isst', warten: D.ABEND.essen, note, zahlt: geld + tip + (g.weingeld || 0) }); this.neu('gaeste/' + g.id);
    this.zahlen.bedient++; this.zahlen.vertuscht += zu.length; this.zahlen.entdeckt += offen.length; this.zahlen.trinkgeld += tip; if (g.erfuellt) { this.zahlen.erfuellt++; this.ereignis('erfuellt', { g: g.id, wunsch: g.wunsch }); }
    this.album.push({ teller: JSON.parse(JSON.stringify(g.teller)), gericht: g.gericht, gast: g.name, note, makel: g.makel, wunsch: g.wunsch, erfuellt: g.erfuellt, preis: g.gezahlt ?? geld }); if (this.album.length > 14) this.album.shift();
    this.notiz('teller', { gericht: g.gericht, note, offen: offen.map((m) => m.art), vertuscht: zu.map((m) => m.art), wunsch: g.wunsch || undefined, erfuellt: g.wunsch ? g.erfuellt : undefined, name: this.z.sp[g.kellner]?.name });
    if (g.mist === undefined && !g.panisch) { if (g.erfuellt && note >= 6) this.sagt(g, this.wahl(D.WUENSCHE[g.wunsch].danke), 3.5); else if (note >= 7) this.sagt(g, this.wahl(spruchliste(this, g, 'lob', D.LOB))); else if (note < 6) this.sagt(g, this.wahl(D.TADEL)); }      // wurde er beschwatzt, hat er schon etwas gesagt
    // Die Sterne ändern sich genau jetzt, wo er den Teller gesehen hat, und die Meldung sagt, welcher Tisch und warum
    const schuld = offen.filter((m) => !m.verziehen || m.biss).sort((a, b) => GEWICHT[b.art] - GEWICHT[a.art]).slice(0, 2).map(nenne).join(', ');
    this.stern(note >= 8.5 ? 1 : note >= 6 ? 0 : note >= 3 ? -1 : -2, note >= 8.5 ? `${amTisch(g)} ist begeistert` : `${amTisch(g)} hat ${schuld && offen.some((m) => m.verziehen && !m.biss) ? 'dafür etwas anderes' : 'es'} gemerkt: ${schuld || 'da stimmt etwas nicht'}`);      // dafür etwas anderes: Eine Ausrede hat er eben geschluckt
    if (g.schiene && this.z.phase === 'abend') this.zurKasse(g); if (g.fest && this.z.phase === 'abend') this.stammNote(g);
  }
  fertigGegessen(g) {
    const z = this.z; this.tischZu(g.tisch);
    if (REGEL.ausgabe === 'glocke') return this.huetteFertig(g);      // Berghütte: Den Teller bringt er selbst zurück, das Caquelon bleibt stehen
    if (g.schiene && D.MITTAG && z.gef.spuele.schmutzig < D.MITTAG.rueckgabe) return this.zurRueckgabe(g);      // Mensa: Er bringt sein Tablett selbst zur Rückgabe, und von dort rutscht es in die Spüle
    if (g.schiene) { if (D.MITTAG) this.sagt(g, this.wahl(D.MITTAG.vollSagt), 3); if (REGEL.karton && this.r() >= D.ABEND.liegenlassen[this.leute]) g.teller = null; else this.tellerBleibt(g); return this.gehen(g); }      // Chilbi: Wer ordentlich ist, wirft seinen Kartonteller selbst weg      // gezahlt hat er schon an der Kasse: Das Tablett bleibt stehen
    if (g.fest) return this.stammSatt(g);      // der Stammtisch bleibt sitzen und lässt aufschreiben
    const durstig = g.durst && !g.glas; if (durstig) g.zahlt = Math.max(0, g.zahlt - (REGEL.wein ? D.WEIN : trank()).durstig);      // der bestellte Wein kam nie
    g.zahlt = Math.max(0, g.zahlt + (g.bonus || 0) - (g.abzug || 0));      // wer im Saal etwas abbekommen hat, zahlt weniger; wer darüber lachen konnte, legt etwas drauf
    z.geld += g.zahlt; this.neu('geld'); z.tische[g.tisch].dreckig = true; g.teller = null; this.neu('tische/' + g.tisch); this.neu('gaeste/' + g.id);
    this.ereignis('zahlt', { g: g.id, n: g.zahlt, ...trinkgeld(g) }); this.sagt(g, this.wahl(durstig ? (REGEL.wein ? D.WEINSAGT : trank().sagt).durstig : D.ABSCHIED[g.note >= 7 ? 'gut' : g.note >= 4 ? 'mittel' : 'schlecht']));
    const andere = Object.values(z.gaeste).some((x) => ['zurKueche', 'inKueche', 'getragen'].includes(x.zustand)), reif = REGEL.kontrolle && z.t > this.plan.kontrolle && !andere;
    // In die Küche will am liebsten jemand, wenn es dort gerade peinlich aussieht: Vom Zahlen bis zur Tür bleibt Zeit zum Aufräumen
    const chaos = this.unordnung().length, lust = (g.kritiker ? 1 : !this.kontrollen && z.t > 230 ? 1 : g.note >= 8.5 ? 0.35 : g.note < 4 ? 0.6 : 0.2) + chaos * 0.4;
    if (reif && this.r() < lust) this.zurKueche(g); else this.gehen(g);
  }
  zurRueckgabe(g) { const z = this.z, t = z.tische[g.tisch]; if (t?.gast === g.id) { t.gast = null; this.neu('tische/' + g.tisch); } Object.assign(g, { zustand: 'zurueckgeben', sitzt: false, tempo: 1.5, teller: { ...leererTeller(), tablett: true, leer: true }, weg: PLAN.SCHIENE.zurRueckgabe(g.x, g.z).map((q) => [...q]) }); this.neu('gaeste/' + g.id); }
  /** Er will es nicht mehr wissen (gegangen, bedient, abgelenkt): Dann verschwindet die Frage auch beim Koch vom Bildschirm */
  frageZu(g) { verglichen(this, g); for (const s in this.fragen) if (this.fragen[s].gast === g.id) { delete this.fragen[s]; this.senden(s, { t: 'frageWeg', g: g.id }); } }
  gehen(g) { const z = this.z, t = z.tische[g.tisch]; this.frageZu(g); delete g.feil; if (g.fest) return this.stammBleibt(g); g.zustand = 'geht'; this.platzFrei(g); g.sitzt = false; if (t?.gast === g.id) { this.tischZu(g.tisch); t.gast = null; if (!t.dreckig) t.glas = t.fleck = 0; this.neu('tische/' + g.tisch); } Object.assign(g, { zustand: 'geht', tempo: 1.7, weg: g.raum === 's' ? hinaus(g.x, g.z) : g.weg }); this.neu('gaeste/' + g.id); }
  zurKueche(g) {
    this.kontrollen++; this.plan.kontrolle = this.z.t + D.ABEND.kontrollePause; this.z.tische[g.tisch].gast = null; this.neu('tische/' + g.tisch);
    Object.assign(g, { zustand: 'zurKueche', warten: 4.5, tempo: 0.95, gesehen: {}, weg: [[0, g.z], ort(vorTuer('s', 2.4)), ort(vorTuer('s', 0.45))] }); this.neu('gaeste/' + g.id);
    this.sagt(g, this.wahl(g.note >= 6 ? D.WILLKOCHDANKEN : D.WILLBESCHWEREN), 5); this.ereignis('alarm', { g: g.id, name: g.name });
  }
  ablenken(g, s) { g.wein = true; g.warten = (g.warten || 0) + 9; s.hand = null; this.neu('sp/' + s.id); this.neu('gaeste/' + g.id); this.sagt(g, 'Oh, ein Schlückchen geht immer …', 6); this.ereignis('klirr', { wer: s.id }); }
  inKueche(g) {
    Object.assign(g, { zustand: 'inKueche', raum: 'k', ...vorTuer('k', 0.5), w: 0, tempo: 1.25, warten: 0.8, funde: 0, sah: {}, weg: [[2.75, -1.5, 0.5], [0.3, -1.55, 1.1], [-2.6, -1.35, 1.1], [-2.5, 2.1, 0.9], [0.2, 2.3, 1.0], [2.75, 1.9, 0.9], [2.75, -1.5, 0.3], ort(vorTuer('k', 0.45))] });
    this.neu('gaeste/' + g.id); this.ereignis('tuer', { raum: 'k' }); this.ereignis('besuch', { g: g.id });
  }
  /** Alles, was in der Küche peinlich ist */
  unordnung() {
    const z = this.z, l = [];
    for (const p of PLAN.HEISS) { const g = z.gef[p], s = STATIONEN[p]; if (g.feuer > 0) l.push(['feuer', p, s.x, s.z]); else if (g.teile.some((t) => Math.max(...t.b) > 2)) l.push(['kohle', p, s.x, s.z]); }
    for (const b of Object.values(z.boden)) if (b.raum === 'k' && ['stuecke', 'scherben'].includes(b.ding.art)) l.push([b.ding.art === 'scherben' ? 'scherben' : 'boden', 'b' + b.id, b.x, b.z]);
    for (const p of Object.values(z.pfuetzen)) if (p.raum === 'k') l.push(['pfuetze', 'p' + p.id, p.x, p.z]);
    if (z.hummer.los && z.hummer.raum === 'k') l.push(['hummer', 'hummer', z.hummer.x, z.hummer.z]);
    return l;
  }
  umsehen(g, dt) {
    for (const [art, id, x, z] of this.unordnung()) {
      if (g.gesehen[id]) continue; const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz);
      let sieht = d < 4.4 && (dx * Math.sin(g.w) + dz * Math.cos(g.w)) / (d || 1) > 0.5;
      if (sieht) for (const s of this.koeche) if (s.raum === 'k' && !s.traeger && !s.liegt) { const u = ((s.x - g.x) * dx + (s.z - g.z) * dz) / (d * d || 1); if (u > 0.05 && u < 1 && Math.hypot(g.x + dx * u - s.x, g.z + dz * u - s.z) < 0.36) { sieht = false; if (!s.deckt || this.uhr - s.deckt > 3) { s.deckt = this.uhr; this.ereignis('deckt', { wer: s.id }); } } }   // «Stell dich davor!»
      if (sieht && art !== 'feuer' && HINDERNISSE.k.eckig[PLAN.INSEL]) { const [a, b, c, e] = HINDERNISSE.k.eckig[PLAN.INSEL]; for (let u = 0.1; u < 1; u += 0.1) { const px = g.x + dx * u, pz = g.z + dz * u; if (px > a && px < c && pz > b && pz < e) sieht = false; } }
      g.sah[id] = sieht ? (g.sah[id] || 0) + dt : Math.max(0, (g.sah[id] || 0) - dt);
      if (g.sah[id] > 0.5) { g.gesehen[id] = true; g.funde++; g.warten = Math.max(g.warten || 0, 1.2); const U = D.UNORDNUNG[art]; this.sagt(g, U.text, 2.5); this.ereignis('entdeckt', { g: g.id, art, x: R3(x), z: R3(z) }); this.notiz('entdeckt', { art }); if (g.funde <= 4) this.stern(-U.sterne, `${g.dienst ? g.name : 'Besuch in der Küche'} sieht ${U.sieht}`); if (this.z.phase !== 'abend') return; }
    }
  }
  gaesteSchritt(dt) {
    const z = this.z;
    for (const g of Object.values(z.gaeste)) {
      if (g.traeger || g.fliegt) continue; if (g.feil && g.zustand === 'schaut' && feilSchritt(this, g, dt)) { if (z.phase !== 'abend') return; continue; }      // er greift nach dem Teller, und solange kann man feilschen
      if (g.liegt > 0) { g.liegt = Math.max(0, g.liegt - dt); if (!g.liegt) this.neu('gaeste/' + g.id); continue; }
      if (haeltAn(this, g)) { g.g = 0; continue; }      // er hat etwas im Gesicht, holt aus oder steht mitten in der Essensschlacht (schlacht.js)
      if (haubeGast(this, g, dt) || dackelGast(this, g)) continue;      // er schaut, was unter der Silberhaube ist, oder sie bringt gerade ihren Hund
      const gehend = ['kommt', 'geht', 'zurKueche', 'inKueche', 'ansteht', 'zurKasse', 'zumPlatz', 'zurueckgeben'].includes(g.zustand);
      if (g.zustand === 'inKueche' && !(g.blind > z.t)) { this.umsehen(g, dt); if (z.phase !== 'abend') return; }
      if (['wartet', 'isst'].includes(g.zustand) && z.tische[g.tisch]?.wer && (g.zugeschaut = (g.zugeschaut || 0) + dt) < D.WEIN.zuschauen) continue;      // wem eingeschenkt wird, der schaut zu: Geduld und Hunger warten so lange
      if (gehend) {
        if (g.warten > 0) { g.warten -= dt; g.g = 0; if (g.zustand === 'inKueche') g.w = R3(g.w + Math.sin(this.uhr * 3) * dt * 1.6); continue; }
        const p = g.weg[0];
        if (p) {
          const dx = p[0] - g.x, dz = p[1] - g.z, d = Math.hypot(dx, dz), s = g.tempo * dt; g.g = 1;
          if (d <= s) { g.x = p[0]; g.z = p[1]; g.weg.shift(); if (p[2]) g.warten = p[2]; if (p[3] === 's') { Object.assign(g, { raum: 's', ...vorTuer('s', 0.6) }); this.neu('gaeste/' + g.id); this.ereignis('tuer', { raum: 's' }); } else if (p[3] === 'tablett') { g.tablett = true; this.neu('gaeste/' + g.id); this.ereignis('tablett', { g: g.id }); } } else { g.x = R3(g.x + (dx / d) * s); g.z = R3(g.z + (dz / d) * s); const w = Math.atan2(dx, dz), u = ((w - g.w + 9.42478) % 6.28319) - 3.14159; g.w = R3(g.w + u * Math.min(1, dt * 6)); }
          continue;
        }
        g.g = 0;
        if (g.schiene) { this.schieneWeiter(g, dt); if (z.phase !== 'abend') return; continue; }
        if (g.zustand === 'kommt') { const s = STATIONEN[g.tisch]; Object.assign(g, { zustand: g.fest ? 'stamm' : 'bestellen', x: s.x, z: s.z - STUHL + 0.06, w: 0 }); this.neu('gaeste/' + g.id); this.ereignis('sitzt', { g: g.id }); if (g.fest) this.stammDurst(g, D.STAMM.sagt.vreni); } else if (g.zustand === 'geht') { delete z.gaeste[g.id]; this.neu('gaeste/' + g.id); } else if (g.zustand === 'zurKueche') { this.inKueche(g); } else if (g.zustand === 'inKueche') {
          Object.assign(g, { raum: 's', ...vorTuer('s', 0.6), w: R3(Math.PI) }); this.ereignis('tuer', { raum: 's' });
          if (!g.funde) { this.sagt(g, 'Blitzsauber! Wie aus dem Bilderbuch!', 4); z.geld += 30; this.neu('geld'); this.ereignis('zahlt', { g: g.id, n: 30 }); this.stern(2, 'saubere Küche'); } else this.sagt(g, g.funde > 2 ? 'Ich habe genug gesehen!' : 'Interessante Küche. SEHR interessant.', 4);
          this.ereignis('entwarnung', { funde: g.funde }); this.notiz('kontrolle', { funde: g.funde }); g.weg = hinaus(g.x, g.z); g.zustand = 'geht'; g.tempo = 1.7; this.neu('gaeste/' + g.id);
        }
        continue;
      }
      if (g.zustand === 'bestellen' || g.zustand === 'wartet') {
        this.geduldig(g, dt, g.zustand === 'wartet' ? 'wartet' : 'will'); if (z.phase !== 'abend') return;
      } else { g.warten -= dt * (g.zustand === 'isst' ? schlingt(this, g) : 1); if (g.warten <= 0) { if (g.zustand === 'schaut') { this.essen(g); if (z.phase !== 'abend') return; } else if (g.zustand === 'isst') this.fertigGegessen(g); } }
    }
  }

  // ---------- Herd ----------
  kochen(dt) {
    const H = D.HERD, z = this.z;
    for (const id of PFANNEN) {
      const g = z.gef[id]; if (g.feuer > 0) { this.brennen(id, g, dt); continue; } if (!g.teile.length) { g.glut = 0; continue; }
      let heiss = 0;
      for (const t of g.teile) {
        const Z = D.ZUTATEN[t.z], sanft = Z.braun * H.ruhig[this.leute], zahm = (b) => bremse(b) * (b < D.GAR.verbrannt ? sanft : 1);      // ist es einmal schwarz, qualmt es so schnell wie immer
        const k = koerper(t), m = k.mitte, rand = Math.hypot(t.p[0], t.p[2]) > 0.15, n = dreheZurueck(t.q, [0, -1, 0]), d = Math.max(0.012, k.dicke);
        const oben = t.p[1] - tiefe(t, k) > 0.035 ? 0.2 : 1;                              // liegt auf anderen Stücken: kaum Hitze
        braeunen(t.b, n, (dt / H.braun) * H.stufen[g.hitze] * (rand ? H.randBraun : 1) * oben * Math.sqrt(0.05 / d), zahm); t.k = Math.min(3, t.k + (dt / (H.kern * Z.kern * d * d)) * H.kernStufen[g.hitze] * (rand ? H.randKern : 1) * oben);
        heiss = Math.max(heiss, ...t.b);
      }
      if (heiss <= H.feuerAb || !g.hitze) { g.glut = 0; continue; }
      if (!g.glut) { this.ereignis('qualm', { z: id }); if (!g.wer) this.melden(STATIONEN[id].rost ? 'Da qualmt der Rost!' : 'Da qualmt eine Pfanne!', 'schlecht'); }
      if ((g.glut += dt * H.stufen[g.hitze]) > H.feuerNach[this.leute]) this.anzuenden(id);
    }
    const F = D.GERAET.fritteuse;      // rundum gleich braun, ohne Wenden. Zu lange drin: erst schwarz, dann brennt das Fett
    for (const id of PLAN.FRITTEUSEN) {
      const f = z.gef[id]; if (!f.teile.length) delete this.zuender[id]; if (f.feuer > 0) this.brennen(id, f, dt);
      else if (f.teile.length && f.hitze) { let heiss = 0; for (const t of f.teile) { const d = Math.max(0.012, koerper(t).dicke); for (let i = 0; i < 6; i++) t.b[i] = Math.min(3, t.b[i] + dt / F.braun); t.k = Math.min(3, t.k + (dt / (H.kern * D.ZUTATEN[t.z].kern * d * d)) * F.kern); heiss = Math.max(heiss, ...t.b); } if (heiss > (hatGeraet(z, 'hobel') ? (this.zuender[id] ||= D.LUXUS.hobel.brand[0] + this.r() * (D.LUXUS.hobel.brand[1] - D.LUXUS.hobel.brand[0])) : F.brand)) { this.anzuenden(id); f.feuer = F.feuer; } }      // zuender: Wer Trüffel macht, weiss nie genau, wie schwarz es noch werden darf
    }
    // Es klingelt, wenn etwas gewendet werden oder heraus muss: die Fritteuse von selbst, die Pfannen mit dem Küchenwecker. Nicht, solange jemand davorsteht und brät
    for (const id of [...PFANNEN, ...PLAN.FRITTEUSEN]) {
      const p = z.gef[id], fritt = STATIONEN[id].art === 'fritteuse'; if (!p.teile.length || p.feuer > 0 || (!fritt && !hatGeraet(z, 'wecker'))) { p.weckt = null; continue; }
      const l = p.teile.map(fritt ? frittStand : bratStand), w = l.includes('eilt') ? 'eilt' : l.includes('wenden') ? 'wenden' : l.includes('gut') && l.every((x) => x === 'gut' || x === 'schwarz') ? 'gut' : null;
      if (w && w !== p.weckt && !p.wer) this.ereignis('wecker', { z: id, was: w }); p.weckt = w;
    }
    for (const id of PLAN.TOEPFE) {
      const g = z.gef[id];
      if (g.feuer > 0) this.brennen(id, g, dt);
      else if (g.teile.length) {
        for (const t of g.teile) { const d = Math.max(0.012, koerper(t).dicke); t.k = Math.min(3, t.k + (dt / (H.kern * (D.ZUTATEN[t.z].topf || 1) * d * d)) * H.kochen * H.kernStufen[g.hitze]); t.d = Math.max(0, t.d - dt * 0.05); for (let i = 0; i < 6; i++) if (t.b[i] > 1.4) t.b[i] -= dt * 0.02; }
        g.ruhe += dt * H.stufen[g.hitze]; if (g.ruhe > H.ueberkochen) { g.ruhe = 8; this.pfuetze('k', STATIONEN[id].x + 0.1, STATIONEN[id].z + 0.88, 'wasser'); this.ereignis('kochtUeber'); this.melden('Der Topf kocht über!', 'schlecht'); }
      } else g.ruhe = 0;
    }
  }
  anzuenden(id) { const g = this.z.gef[id]; if (g.feuer > 0) return; g.feuer = 0.5; g.brennt = 0; this.zahlen.braende++; if (g.von) this.zaehle(g.von, 'braende'); this.neu('gef/' + id); if (g.wer) { const s = this.z.sp[g.wer]; if (s) this.miniZu(s); } this.ereignis('feuer', { z: id }); this.melden('FEUER! Der Löscher hängt neben der Tür.', 'schlecht'); this.notiz('feuer', {}); }
  /** Feuer aus: Platte abgestellt, das Essen ist hinüber, fängt aber nicht gleich wieder an */
  geloescht(id) { const g = this.z.gef[id]; Object.assign(g, { feuer: 0, glut: 0, brennt: 0, hitze: 0 }); for (const t of g.teile) t.b = t.b.map((x) => Math.min(x, D.HERD.nachFeuer)); this.neu('gef/' + id); }
  brennen(id, g, dt) {
    g.brennt = (g.brennt || 0) + dt; g.feuer = Math.min(1, g.feuer + dt * 0.12); for (const t of g.teile) { for (let i = 0; i < 6; i++) t.b[i] = Math.min(3, t.b[i] + dt * 0.5); t.k = Math.min(3, t.k + dt * 0.2); }
    if (g.brennt > D.HERD.springt[this.leute]) { g.brennt = 0; const l = [...PFANNEN, ...PLAN.TOEPFE], i = l.indexOf(id), n = i < 0 ? [] : [l[i - 1], l[i + 1]].filter((x) => x && !this.z.gef[x].feuer); if (n.length) this.anzuenden(this.wahl(n)); }      // die Fritteuse steht abseits: Von ihr springt nichts über
  }

  // ---------- Hummer ----------
  /** Gerade brennt es, oder ein Gast steht in der Küche (oder ist auf dem Weg dorthin) */
  get brenzlig() { const z = this.z; return Object.values(z.gef).some((g) => g.feuer > 0) || Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche', 'getragen'].includes(g.zustand)); }
  hummerSchritt(dt) {
    const h = this.z.hummer, z = this.z, H = D.ABEND.hummer, P = this.plan;
    if (h.an) { const o = z.sp[h.an]; if (o?.da && z.t < h.bis) return; const p = freihalten(o?.raum || 'k', { x: o?.x ?? 0, z: (o?.z ?? 0) + 0.45 }, 0.16); Object.assign(h, { an: null, los: true, getragen: false, raum: o?.raum || 'k', x: R3(p.x), z: R3(p.z), seit: z.t, ziel: null, heim: false }); this.neu('hummer'); this.ereignis('zwickAus', { wer: o?.id }); return; }      // er hing an jemandem und hat losgelassen: Jetzt läuft er wieder frei herum
    if (!h.los) {
      if (h.getragen || !P.hummerMal || z.t < P.hummer || z.t >= D.ABEND.dauer || (this.leute < 2 && this.brenzlig)) return;      // allein nie zusätzlich zu Feuer oder Besuch
      P.hummerMal--; Object.assign(h, { los: true, raum: 'k', x: -3.4, z: -2.3, seit: z.t, ziel: null, heim: false }); this.neu('hummer'); this.ereignis('hummer'); this.melden('Der Hummer ist abgehauen!', 'schlecht'); return;
    }
    const w = RAUM[h.raum], lang = z.t - h.seit, unterwegs = h.raum === 's' ? lang > H.imSaal : h.heim || lang > H.bummelt[this.leute];
    const nah = this.koeche.filter((s) => s.raum === h.raum && !s.mini).map((s) => [Math.hypot(s.x - h.x, s.z - h.z), s]).sort((a, b) => a[0] - b[0])[0], angst = unterwegs ? 0.8 : 1.7;      // wer ein Ziel hat, huscht an stehenden Köchen vorbei (sonst käme er nie zur Tür), und wer in ein Minispiel vertieft ist, macht ihm keine Angst
    let tempo = 1.15, dx, dz;
    const zu = (p) => { [dx, dz] = wegweiser(h.raum, h, p); return Math.hypot(p.x - h.x, p.z - h.z); };      // um Herd, Kücheninsel und Tische herum
    if (nah && nah[0] < angst) { dx = h.x - nah[1].x; dz = h.z - nah[1].z; tempo = this.leute < 2 ? 2 : 2.35; h.ziel = null; if (h.x < w.x0 + 1.2 || h.x > w.x1 - 1.2) dz += Math.sign(dz || 1) * 1.2; if (h.z > w.z1 - 0.8) { dx += Math.sign(dx || 1) * 1.2; } } else {
      if (!h.ziel || Math.hypot(h.ziel[0] - h.x, h.ziel[1] - h.z) < 0.3 || z.t > h.zielBis) {
        const fress = Object.values(z.boden).find((b) => b.raum === h.raum && b.ding.art === 'stuecke');
        if (fress && Math.hypot(fress.x - h.x, fress.z - h.z) < 0.35) { fress.ding.teile.pop(); this.ereignis('knabbert', {}); if (!fress.ding.teile.length) delete z.boden[fress.id]; this.neu('boden/' + fress.id); h.warte = z.t + 1.2; }
        const p = fress ? { x: fress.x, z: fress.z } : freihalten(h.raum, { x: w.x0 + 0.5 + this.r() * (w.x1 - w.x0 - 1), z: -1.8 + this.r() * 4.6 }, 0.3); h.ziel = [p.x, p.z]; h.zielBis = z.t + 5;
      }
      if (h.warte > z.t) { h.g = 0; return; }
      dx = h.ziel[0] - h.x; dz = h.ziel[1] - h.z;
      if (h.heim && h.raum === 'k') {   // er hat genug gesehen und klettert von selbst zurück
        if (zu(STATIONEN.becken) < 0.85) { h.los = false; P.hummer = z.t + H.pause + this.r() * 60; this.neu('hummer'); this.ereignis('platsch', { z: 'becken' }); this.melden('Der Hummer hat genug gesehen und sitzt wieder im Becken.', 'gut'); return; }
      } else if (h.raum === 'k' && lang > H.bummelt[this.leute]) {      // Ausflug in den Saal
        if (zu(vorTuer('k', 0.4)) < 0.5) {
          Object.assign(h, { raum: 's', ...vorTuer('s', 0.6), ziel: null, seit: z.t }); this.neu('hummer'); this.ereignis('tuer', { raum: 's' }); this.ereignis('kreisch', {}); this.melden('Der Hummer ist im Speisesaal!', 'schlecht');
          for (const g of Object.values(z.gaeste)) if (g.zustand === 'wartet' || g.zustand === 'bestellen') { g.geduld = Math.max(8, g.geduld - 15); this.sagt(g, this.wahl(['IIIIH!', 'Da läuft mein Abendessen!', 'HILFE!'])); } this.stern(-1, 'Hummer im Saal'); return;
        }
      } else if (h.raum === 's' && lang > H.imSaal && zu(vorTuer('s', 0.4)) < 0.5) { Object.assign(h, { raum: 'k', ...vorTuer('k', 0.6), ziel: null, seit: z.t, heim: true }); this.neu('hummer'); this.ereignis('tuer', { raum: 'k' }); return; }
    }
    const l = Math.hypot(dx, dz) || 1, p = freihalten(h.raum, { x: h.x + (dx / l) * tempo * dt, z: h.z + (dz / l) * tempo * dt }, 0.16); h.w = R3(Math.atan2(p.x - h.x, p.z - h.z)); h.x = R3(p.x); h.z = R3(p.z); h.g = 1;
  }

  // ---------- Chilbi: der Tusch und der Blick durch die Klappe ----------
  /** Die Blasmusik zählt an, dann kommt der Tusch: Was niemand festhält, hüpft. Auf dem Rost drehen sich die Stücke, und eines springt gern herunter */
  tuschSchritt() {
    const z = this.z, P = this.plan, T = D.TUSCH; if (!P.tusch.length) return;
    if (!P.tuschAn && z.t >= P.tusch[0] - T.vor) { P.tuschAn = true; this.ereignis('tusch', { in: T.vor }); }
    if (z.t < P.tusch[0]) return; P.tusch.shift(); P.tuschAn = false; this.ereignis('tusch', { in: 0 });
    const l = Object.values(z.gaeste).filter((g) => ['wartet', 'isst', 'ansteht'].includes(g.zustand)); if (l.length) this.sagt(this.wahl(l), this.wahl(T.sagt), 3);
    for (const id of PFANNEN) {
      const g = z.gef[id], s = this.koeche.find((x) => !x.mini), st = STATIONEN[id]; if (!g.teile.length || g.wer || g.feuer || !s) continue;      // wer davorsteht, hält den Rost fest (und spürt den Ruck im Minispiel)
      this.zahlen.tusch++; if (this.r() < T.huepft) { const [t] = g.teile.splice(Math.floor(this.r() * g.teile.length), 1), p = freihalten('k', { x: st.x + (st.x < 0 ? 0.75 : -0.75), z: st.z + (this.r() - 0.5) * 0.5 }, 0.16); this.aufBoden('k', p.x, p.z, { art: 'stuecke', teile: [t] }); this.ereignis('platsch', { z: id, boden: true }); this.melden(`Beim Tusch ist ${D.ZUTATEN[t.z].ein} vom Rost gehüpft!`, 'warnung'); }
      for (const t of g.teile) { t.q = drehungUm([this.r() - 0.5, 0.2, this.r() - 0.5], Math.PI * (0.8 + this.r() * 0.4)).map(R4); t.p[1] = R4(tiefe(t) + 0.02); } g.setzen = s.id; this.neu('gef/' + id);
    }
  }
  /**
   * Wer an der Klappe steht, sieht in den Wagen: Brennt es über der Theke, merkt er es nach kurzer Zeit, ausser ein Koch steht in seiner Sichtlinie.
   * Das kostet Geduld und Trinkgeld, und beim ersten, der es sieht, einen halben Stern. Jeder Gast erschrickt über jedes Feuer nur einmal
   */
  klappeSieht(dt) {
    const z = this.z, L = PLAN.DURCH, K = D.KLAPPE, P = (this.plan.blick ||= {}); if (!L || !K) return; const brennt = PLAN.HEISS.filter((id) => z.gef[id].feuer > 0); for (const id in P) if (!brennt.includes(id)) delete P[id];      // P: Dieses Feuer hat schon einen Stern gekostet
    for (const g of Object.values(z.gaeste)) {
      if (g.blickt) for (const id in g.blickt) if (!brennt.includes(id)) delete g.blickt[id];
      if (!brennt.length || !g.platz || !['wartet', 'schaut'].includes(g.zustand) || g.liegt || g.traeger || g.fliegt || g.raum !== 's' || g.blind > z.t) continue;      // blind: mit Schaum im Gesicht
      const gx = g.x + (L.a === 'x' ? L.d : 0), gz = g.z + (L.a === 'z' ? L.d : 0), sah = (g.blickt ||= {});      // wo er steht, in den Massen der Küche
      for (const id of brennt) {
        if (sah[id] === true) continue; const st = STATIONEN[id], dx = st.x - gx, dz = st.z - gz, d2 = dx * dx + dz * dz || 1;
        const vor = this.koeche.find((p) => { if (p.raum !== 'k' || p.liegt || p.traeger || p.fliegt) return false; const u = ((p.x - gx) * dx + (p.z - gz) * dz) / d2; return u > 0.2 && u < 0.98 && Math.hypot(gx + dx * u - p.x, gz + dz * u - p.z) < K.breit; });
        if (vor) { sah[id] = Math.max(0, (sah[id] || 0) - dt); if (!vor.deckt || this.uhr - vor.deckt > 3) { vor.deckt = this.uhr; this.ereignis('deckt', { wer: vor.id }); } continue; }      // «Stell dich davor!»
        if ((sah[id] = (sah[id] || 0) + dt) < K.zeit) continue;
        sah[id] = true; g.geduld = Math.max(1, g.geduld - g.geduldMax * K.geduld); g.abzug = (g.abzug || 0) + K.abzug; this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(K.sagt), 3.5); this.ereignis('klappeSieht', { g: g.id, z: id }); this.notiz('entdeckt', { art: 'feuer' });
        if (P[id]) this.melden(`${g.name} hat das Feuer auch gesehen.`, 'warnung'); else { P[id] = true; this.stern(-K.sterne, `${g.name} sieht durch die Klappe: Im Wagen brennt es`); if (z.phase !== 'abend') return; }
      }
    }
  }

  // ---------- Takt ----------
  schritt(dt) {
    this.uhr += dt; const z = this.z; for (const s of this.koeche) { const ruht = !s.mini && !s.tut && this.uhr - (s.regt ??= this.uhr) > D.RUHT; if (ruht !== !!s.ruht) { s.ruht = ruht; this.neu('sp/' + s.id); } }      // ruht: Er steht seit einer Weile nur da. Dann bekommt der andere die Arbeit gezeigt (hinweis.js)
    this.koerperschritt(dt); this.fliegen(dt); if (D.LAGER) lagerSchritt(this, dt, D.LAGER);      // Lagerhalle: Sind alle bereit, fährt der Wagen ab
    if (unfug(z)) loescherSchritt(this, dt);      // Feuerlöscher: wer gerade spritzt, und wo Schaum zusammenfällt (auch in der Halle)
    if (z.phase === 'abend') {
      z.t += dt; this.kochen(dt); this.gaesteSchritt(dt); if (z.phase === 'abend') { feilWelt(this, dt); luxusSchritt(this, dt); haubeSchritt(this, dt); schuldSchritt(this); grussSchritt(this); schlachtSchritt(this); if (z.phase === 'abend') brennerSchritt(this, dt); if (z.phase === 'abend') muehleSchritt(this); if (z.phase === 'abend' && this.dackel) dackelSchritt(this, dt); }
      if (z.phase === 'abend') {
        if (REGEL.hummer) this.hummerSchritt(dt); if (D.CAR) this.carSchritt(); if (D.KESSEL) this.kesselSchritt(dt); if (D.TUSCH) this.tuschSchritt(); if (D.STAMM && z.stamm) this.stammSchritt(dt);
        if (D.HUETTE) { this.huetteSchritt(dt); if (z.phase !== 'abend') return; }      // Berghütte: das Feuer, das Fondue, die Gondel, die Glocke
        if (D.FEST) { festSchritt(this, dt); if (z.phase !== 'abend') return; }      // Hochzeit am See: vier Akte statt Bestellungen
        if (D.FAHRT) { fahrtSchritt(this, dt); if (z.phase !== 'abend') return; }      // Speisewagen: Fahrplan, Kurven, Tunnels, Kondukteur
        flinkSchritt(this, dt); if (z.phase !== 'abend') return;      // Abwasch, Schöpfen, und was jemand schon weitergedrückt hat (flink.js)
        { const k = z.gef.kaffee, st = STATIONEN.kaffee; if (k?.tasse && !k.ueber && kaffeeVoll(k, z.t) >= D.KAFFEE.ueber) { k.ueber = true; this.neu('gef/kaffee'); this.pfuetze('k', st.x, st.z + 0.85, 'kaffee'); this.ereignis('kaffeeUeber', { z: 'kaffee' }); this.melden('Die Kaffeemaschine läuft über!', 'schlecht'); } }
        this.ausrutschen();
        { const sp = z.gef.spuele, st = STATIONEN.spuele, K = D.GERAET.spueler; if (sp.drin && z.t >= sp.bis) { sp.sauber = sp.drin; sp.drin = 0; this.neu('gef/spuele'); this.ereignis('spuelerFertig', { n: sp.sauber }); }
          if (sp.sauber > 0) for (const s of this.koeche) if (s.raum === 'k' && s.g === 2 && !s.mini && !s.liegt && !s.traeger && !s.fliegt && this.uhr - (s.steht ?? -9) > 1.6 && Math.hypot(s.x - (st.x - 0.8), s.z - st.z) < K.klappe) { this.hinfallen(s, 'bonk', -1.5, 0); this.ereignis('klappe', { wer: s.id }); } }      // über die offene Klappe stolpert, wer rennt
        this.plan.ersatz = this.plan.ersatz.filter((t) => { if (z.t < t) return true; z.stapel++; this.neu('stapel'); return false; });
        this.plan.draussen = this.plan.draussen.filter((d) => { if (z.t < d.t) return true; z.gef.spuele.schmutzig++; this.neu('gef/spuele'); this.ereignis('rueckgabe', { g: d.g, name: d.name }); return false; });      // Wer draussen isst, bringt den Teller erst zurück, wenn er fertig ist (Moritz: Er war sofort wieder in der Spüle)
        for (const s of this.koeche) if (!s.g && !s.mini && !s.liegt && !s.traeger && !s.fliegt && !s.tut && this.uhr - (s.regt ?? 0) > 8 && !Object.values(z.gaeste).some((g) => g.feil && g.platz && STATIONEN[g.platz]?.raum === s.raum && Math.hypot(STATIONEN[g.platz].x - s.x, STATIONEN[g.platz].z - s.z) < 1.8)) this.zaehle(s.id, 'faul', dt);      // Wer vor einem Gast steht und den Preis hochtreibt, arbeitet
        if (!z.car) this.plan.gast -= dt * (D.ABEND.atem && this.hungrige() > this.leute ? D.ABEND.atem : 1);      // solange der Reisecar da ist, kommt sonst niemand
        const da = nochDa(this);
        if (D.MITTAG) this.mittagSchritt(); else {
          if (z.t < D.ABEND.dauer - (da ? letzterVorher(z, this.leute) : 0) && (this.plan.gast <= 0 || (!da && this.plan.gast > 6))) { if (!da) this.plan.gast = Math.min(this.plan.gast, 4); if (this.plan.gast <= 0) this.plan.gast = this.neuerGast() ? this.bisNaechster() : 3; }
          if ((z.t >= D.ABEND.dauer || (z.fahrt && this.letzter)) && !letzterKommt(this) && ausklang(this) && !z.schlacht.an && !dackelBleibt(this)) this.beenden(false);      // Speisewagen: Ist der Letzte zugestiegen und sind alle satt, muss niemand mehr auf die Endstation warten
        }
        if (klappe() && z.phase === 'abend') this.klappeSieht(dt);
      }
    }
    this.garUhr += dt; this.ortUhr += dt;
    if (this.garUhr >= 0.4) { this.garUhr = 0; if (z.phase === 'abend') for (const id of PLAN.KESSEL_ORTE) { const g = z.gef[id]; if (g.n > 0 || g.kippt) { for (const k of ['n', 'k', 'b', 'ruhe', 'zeit']) g[k] = R3(g[k]); if (g.schale) for (const k of ['n', 'k', 'b']) g.schale[k] = R3(g.schale[k]); this.neu('gef/' + id); } } if (z.phase === 'abend') for (const id of PLAN.HEISS) { const g = z.gef[id]; if (g.teile.length || g.feuer) this.senden(null, { t: 'gar', z: id, f: R3(g.feuer), r: R3(g.ruhe || 0), l: g.teile.map((t) => [t.i, Math.round(t.k * 100), ...t.b.map((x) => Math.round(x * 100))]) }); } }
    if (this.ortUhr >= 0.075) { this.ortUhr = 0; this.verschicken(); }
  }
  verschicken() {
    const z = this.z;
    if (this.offen.size) { const d = {}; for (const p of this.offen) { let v = z; for (const k of p.split('/')) v = v?.[k]; d[p] = v ?? null; } this.offen.clear(); this.senden(null, { t: 'd', d }); }
    const sp = Object.values(z.sp).map((s) => [s.id, s.raum, s.x, s.z, s.w, s.g, this.lage(s), s.n || 0]), ga = Object.values(z.gaeste).map((g) => [g.id, g.raum, g.x, g.z, g.w, g.g || 0, Math.round((g.geduld / g.geduldMax) * 100), this.lage(g)]);
    this.senden(null, { t: 'l', u: R3(z.t), sp, ga, h: z.hummer.los ? [z.hummer.raum, z.hummer.x, z.hummer.z, z.hummer.w, z.hummer.g || 0] : null, ...(z.dackel ? { d: dackelLage(z) } : {}), f: this.fluege.map((f) => [f.id, f.raum, R3(f.x), R3(f.y), R3(f.z)]) });
  }
  /** 0 steht, 1 liegt, 2 wird getragen, 3 steckt im Eimer, 4 hängt hinten am Dackel, sonst Flughöhe + 10 */
  lage(s) { if (s.fliegt) { const f = this.fluege.find((x) => x.id === s.fliegt); return f ? R3(10 + Math.max(0, f.y)) : 0; } return s.traeger ? (s.traeger === 'dackel' ? 4 : 2) : s.liegt > 0 ? (s.eimer ? 3 : 1) : 0; }
  beenden(zu) {
    const z = this.z, titel = this.titel(); z.phase = 'ende'; this.geschlossen = zu; for (const s of Object.values(z.sp)) { this.miniZu(s); Object.assign(s, { hand: null, schaum: 0, schwips: 0, zwick: 0, schonung: {} }); this.neu('sp/' + s.id); }
    brennerAufraeumen(this, true); haubeSchluss(this); loescherAufraeumen(this, true); schlachtSchluss(this); dackelSchluss(this);
    if (z.hummer.an || z.hummer.nase) { Object.assign(z.hummer, { an: null, nase: null, los: false, getragen: false }); this.neu('hummer'); }      // die Spielzeit steht ab jetzt still: Von selbst liefe nichts mehr ab
    if (!ORTE[z.ort].probe) z.kasse += z.geld; this.neu('kasse');      // was man in einem Versuch verdient, zählt nicht
    const dann = z.stufe && !zu ? danach(z).ort : null, weiter = dann !== z.ort ? dann : null;      // weiter: Nach diesem Abend zieht die Muncler AG an diesen Ort (er ist schon bezahlt)
    z.ende = { zu, ort: z.ort, stufe: z.stufe, weiter, abend: z.abend, sterne: z.sterne, geld: z.geld, kasse: z.kasse, ...this.zahlen, ...(z.stamm ? { stamm: { ...z.stamm } } : {}), teuerster: this.teuerster, album: this.album, titel, zeile: schlagzeile(this) }; this.neu('ende'); this.neu('phase');
    this.notiz('abendEnde', { abend: z.abend, ort: z.ort, sterne: z.sterne, geld: z.geld, titel: titel.map((t) => t.id), zu, ...this.zahlen }); this.kritikerDa = false; this.ereignis('ende', { zu });
  }
  /** Für jeden Koch den Titel, der am besten passt (jeden nur einmal): [{ von, name, farbe, id, n }] */
  titel() {
    const alle = this.koeche.flatMap((s) => Object.entries(this.werke[s.id] || {}).filter(([k]) => D.TITEL[k]).map(([k, n]) => ({ s, id: k, n, w: (n / D.TITEL[k].mal) * (0.9 + this.r() * 0.2) }))).sort((a, b) => b.w - a.w), aus = [];
    for (const t of alle) if (!aus.some((x) => x.s === t.s || x.id === t.id)) aus.push(t); return aus.map(({ s, id, n }) => ({ von: s.id, name: s.name, farbe: s.farbe, id, n: Math.round(n) }));
  }
}

/** Die Schlagzeile von heute: das Wichtigste zuerst, aber nie zwei Tage hintereinander dieselbe Art (k.zeileWar) */
function schlagzeile(k) {
  const a = k.album, schlimm = a.slice().sort((x, y) => x.note - y.note)[0], gut = a.slice().sort((x, y) => y.note - x.note)[0], z = k.zahlen, Z = D.ZEILEN, l = [], auch = (was, ja, text) => { if (ja) l.push([was, text]); };      // jeder Ort hat sein eigenes Blatt (ZEILEN in daten.js)
  if (k.geschlossen) return Z.zu;
  auch('schreck', k.schreck && k.r() < 0.6, () => haubeZeile(k));
  { const S = schlachtZeile(k); auch('schlacht', S, () => S); }      // heute flog das Essen durch den Saal (auch wenn sonst keines auf den Tisch kam)
  if (!a.length) return l.length ? l[0][1]() : Z.leer;
  { const B = brennerZeile(k); auch('brenner', B, () => B); }      // heute hat jemand gebrannt
  { const S = schaumZeile(k); auch('schaum', S, () => S); }      // heute hatten alle weisse Bärte
  { const G = grussZeile(k); auch('gruss', G, () => G); }      // heute fiel Essen von der Decke
  { const H = k.zahlen.dackel && dackelZeile(k); auch('dackel', H, () => H); }      // heute war Wienerli da
  { const P = kartenZeile(k); auch('karte', P, () => P); }      // heute hat jemand die Speisekarte gegessen
  { const T = k.teuerster; auch('teuer', T && T.preis >= Math.max(D.TEUER.ab, 2.5 * D.GERICHTE[T.gericht].preis) && k.r() < 0.75, () => k.wahl(D.TEUER[T.wirt ? 'wirt' : T.kunst ? 'kunst' : T.panik ? 'panik' : T.teller.krebs ? 'hummer' : T.teller.flamme > 1 ? 'flamme' : 'sonst'])({ ...T, preis: franken(T.preis), was: D.GERICHTE[T.gericht].name + (T.zusatz ? ' ' + T.zusatz : '') })); }
  auch('flugkoch', k.flugkoch && k.r() < 0.7, () => k.wahl(Z.flugkoch)(k.flugkoch));
  auch('flughummer', k.flughummer && k.r() < 0.5, () => k.wahl(Z.flughummer)(k.flughummer));
  auch('hatschi', k.hatschi && k.r() < 0.6, () => muehleZeile(k));
  auch('vertuscht', z.vertuscht >= 4, () => Z.vertuscht(z.vertuscht));
  { const S = k.z.stamm; if (Z.stammGut && S?.bezahlt !== undefined && k.r() < 0.5) { auch('stammtisch', S.stufe === 0, () => Z.stammGut(S.bezahlt)); auch('stammtisch', S.stufe === D.STAMM.zahlt.length - 1, () => Z.stammSchlecht); } }
  auch('schlimm', schlimm.note < 4, () => { const m = schlimm.makel.find((x) => x.sichtbar); return Z.schlimm(D.GERICHTE[schlimm.gericht].name, m ? nenne(m) : 'mutig'); });
  auch('braende', z.braende > 1, () => Z.braende(z.braende));
  auch('car', z.car >= 3 && Z.car && k.r() < 0.5, () => Z.car(z.car)); auch('tusch', z.tusch >= 2 && Z.tusch && k.r() < 0.5, () => Z.tusch(z.tusch));
  auch('kebab', z.kebab >= 3 && Z.kebab, () => Z.kebab(z.kebab)); auch('satt', z.bedient >= 9 && Z.satt && k.r() < 0.6, () => Z.satt(z.bedient));
  auch('gut', true, () => Z.gut(gut.gast, D.GERICHTE[gut.gericht].name));
  const neu = l.find(([was]) => was !== k.zeileWar) || l[0]; k.zeileWar = neu[0]; return neu[1]();
}

Object.assign(Kueche.prototype, HUETTE_REGELN);      // die Regeln der Berghütte (huette.js): Sie gehören zur Küche wie alle anderen
// Auf dem Server laufen mehrere Küchen nebeneinander, vielleicht an verschiedenen Orten. Der Grundriss ist aber einer für alle
// (grundriss.js), und ebenso Zahlen, Texte und Regeln (D, REGEL). Darum wählt jede Methode zuerst, was an ihrem Ort gilt; ist es schon
// gewählt, kostet das fast nichts.
for (const n of Object.getOwnPropertyNames(Kueche.prototype)) { const f = Object.getOwnPropertyDescriptor(Kueche.prototype, n).value; if (n !== 'constructor' && typeof f === 'function') Kueche.prototype[n] = function (...a) { const o = this.z.ort; amOrt(o); D = datenVon(o); REGEL = regeln(o); const h = REGEL.haken?.[n]; return h ? h.call(this, (...b) => f.apply(this, b), ...a) : f.apply(this, a); }; }      // haken: In einem Versuch (proben/) läuft diese Regel anders
