// Versuch 4 «Das war nur der Zug»: Es kracht, ein Gast fragt, einer von uns schwindelt, und zwei Sekunden später ist die Ausrede wahr.
// Zwei Sorten: Welt-Ausreden machen die Welt verrückt (es gelten nur die zwei jüngsten), Arbeits-Ausreden schaffen einen Handgriff ab, bis zum Schluss.
// Gezählt wird, wie viele bedient sind: Pommes zählen 1, Umfallen zählt 2. Eine Panne kostet nie etwas. In der Schlussminute ist alles auf einmal wahr, was heute gesagt wurde.
import { AUSFAHRT } from '../orte/ausfahrt.js';
import { GERICHTE } from '../daten.js';
import { PLAN, STATIONEN, EINGANG, freihalten, vorTuer } from '../grundriss.js';
import { neuesStueck, massstab, drehungUm, RIESE, N_TEILER, D_TEILER } from '../form.js';
import { versuch } from './bauen.js';

/** Alle Zahlen des Versuchs: Sekunden und Meter. Nichts davon hängt an den Zahlen der Raststätte */
export const W = {
  dauer: 165, finale: 50, schluss: [0.6, 6], nachhall: 1.1,      // so lange ist offen, so lange dauert die Schlussminute, ab dann und bis dann gilt die Antwort auf die letzte Frage, und so lange steht sie noch allein im Raum
  erste: 4, sperre: [0, 1, 2, 2, 2], frist: 8, wirkt: 2, ruhe: 9, hilfe: 3,      // dann kracht der erste Stapel; so lange sind die Zettel gesperrt (Zeit zum Schreien, je Anzahl Köche); dann antwortet der Gast sich selbst; so lange nach der Antwort ist sie wahr; so lange ist danach Ruhe, und passiert dann nichts, hilft das Spiel nach
  laeutet: 1.2, dann: 0.95,                       // wer den Zug erfindet, hört ihn so lange vor dem Stempel, und mit dem Stempel bebt es; so lange nach dem Stempel sagt der Gast etwas dazu (vorher hängt der Zettel davor)
  zettel: 2, welt: 2,                             // so viele Zettel hat eine Karte, so viele Welt-Ausreden gelten zugleich
  hand: 5, voll: 10, korb: 14, braun: 5, gold: 0.6, hoechst: 1.1, portion: 3,      // eine Handvoll, so viele hält man, so viele fasst ein Korb; 1/braun je Sekunde wird es dunkler, ab gold ist es gut, weiter als hoechst geht es nicht; mit weniger Stäbchen ist es keine Portion
  gaeste: 7, haus: 14, nach: 0.9, kommt: 2.6, rennt: 3.4,      // so viele stehen an, so viele sind höchstens im Haus, alle so viele Sekunden kommt einer nach, so schnell kommen sie, so schnell rennen sie bedient hinaus
  wirft: 0.22, weit: 4.5, winkel: 0.62, bogen: 0.6, satt: 1.2,      // so oft kann man werfen, so weit und so schräg hilft der Wurf beim Zielen; so lange ist mindestens in der Luft, was ein Gast zurückwirft, und so lange nimmt er danach nichts
  griff: 1.25, stueck: 2, streut: 0.45, boden: 7,      // so nah an einer Station, an der es etwas zu tun gibt, hebt man nichts vom Boden auf; von einer Handvoll bleiben so viele einzelne Stäbchen liegen, so weit verstreut, so viele je Raum
  tritt: 0.18, glatt: 2.5, platt: 0.8, schonung: 3,      // so nah rutscht man auf einem aus, erst so lange nachdem es fiel (man soll es sehen können); wer hinfällt, drückt alle in dieser Nähe platt, und so lange nach dem Aufstehen rutscht er nicht mehr
  liegt: { kegel: 1.8, umgerannt: 2, tritt: 1.6, riesig: 1.5 }, umgefallen: 2,      // so lange liegt ein Gast, und so viel zählt er dann
  volltreffer: 15,                                // so oft höchstens steht gross im Bild, dass man den Kollegen getroffen hat: An der Durchreiche geschieht das andauernd
  kegel: 0.62, chef: 1.6, tief: 1.7,              // so weit räumt ein Fliegender ab, nach «Der Chef serviert persönlich» der Kollege, solange er tiefer fliegt als das
  blas: { erst: 1.5, alle: 11, vor: 3, hoch: 4.2, mond: 2.4, tanzt: 2 },      // der Tusch: zuerst nach, dann alle, angezählt vorher; so schnell fliegt hoch, was man hält (bei Vollmond), so lange tanzen die Gäste
  selbst: { alle: 7, da: 3, tempo: 2.4 },         // Selbstbedienung: alle so viele Sekunden kommt einer in die Küche, höchstens so viele zugleich
  riege: 12, hunger: 3, einlass: 0.3, faellt: 0.8,      // Schlussminute: so viele steigen aus dem Car, so schnell haben sie wieder Hunger, einer steigt alle so viele Sekunden aus, länger liegt kein Koch
};
const R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), LEER = () => {}, SPEISE = 'ar_pommes', ID = 'probe-ausrede';
GERICHTE[SPEISE] = { ort: ID, ab: 1, einfach: true, name: 'Pommes', zusatz: 'eine Portion', preis: 1, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 1 }] };

// ---------- Wer hier isst, und wo sie stehen ----------
const ROEBI = { name: 'Chauffeur Röbi Vollgas', figur: 'chauffeur' }, KOEBI = { name: 'Turnvater Köbi', figur: 'reisegast' }, HURTIG = { name: 'Frau Hurtig', figur: 'mantelmutter' };
const LEUTE = [ROEBI, KOEBI, HURTIG, { name: 'Pannenhelfer Dragan', figur: 'pannenhilfe' }, { name: 'Töff-Trudi', figur: 'bikerin' }, { name: 'Camper Wisi', figur: 'camper' }, { name: 'Linienbus-Lydia', figur: 'busfahrerin' }];
const ANDERE = [{ name: 'Frau Eilig', figur: 'mantelmutter' }, { name: 'Pannenhelfer Urs', figur: 'pannenhilfe' }, { name: 'Töff-Vreni', figur: 'bikerin' }, { name: 'Camper Röschu', figur: 'camper' }, { name: 'Postauto-Priska', figur: 'busfahrerin' }];
const RIEGE = ['Sepp', 'Ruedi', 'Hausi', 'Fredi', 'Walti', 'Godi', 'Bärti', 'Chrigel', 'Ueli', 'Res', 'Toni'].map((n) => ({ name: `${n} von der Männerriege`, figur: 'reisegast' }));
const PLATZ = { pass1: [-3.05, -1.0], pass2: [-3.05, -0.15], pass3: [-3.05, 0.7] }, VORN = Object.keys(PLATZ), BLICK = -Math.PI / 2, HEREIN = [[3.3, -3.7], [3.3, -2.4]], BEISEITE = -2.3;      // an der Durchreiche, der Weg herein, und wohin tritt, wer schon hat und noch auf eine Antwort wartet
const STAND = [[0.1, -0.35, 1.57], [0, -1.15, 1.57], [0.4, 2.2, 2.15], [-0.5, 1.6, 1.9]];      // hier fangen die Köche an (x, z, Blick), zu zweit nebeneinander, die andern hinter dem Tisch: Jeder sieht die Durchreiche mit den Gästen, und daneben kracht gleich der erste Stapel
const schlange = (i) => [R3(-2.1 + i * 0.72), -2.25];
const TRAUBE = [[-3.05, -1], [-3.05, -0.15], [-3.05, 0.7], [-2.35, -1.2], [-2.35, -0.56], [-2.35, 0.4], [-2.35, 1.2], [-1.75, -0.8], [-1.75, 0.1], [-1.75, 0.95], [-2, -1.8], [-1.1, -1.2]], MITTEN = 4;      // so stehen die zwölf aus dem Car da, Röbi mitten unter ihnen, in der Lücke zwischen zwei Vorderen

// ---------- Die Ausreden ----------
/**
 * welt: Sie macht die Welt verrückt. effekt: Was dann mit Köchen, Physik, Licht und Ton geschieht, steht in src/spiel/abend.js (z.verrueckt); die Blasmusik macht alles hier. Sonst schafft sie einen Handgriff ab (tafel: durchgestrichen). leute: ab so vielen Köchen.
 * sagt: der Koch. dann: der Gast, sobald es wahr ist. fragt: der Gast, wenn wirklich etwas nicht stimmt, und sonst: wenn eigentlich nichts fehlt. zeile: So steht es in der Zeitung
 */
export const AUSREDEN = {
  zug: { welt: true, effekt: true, tafel: 'Der Zug', sagt: 'Das war nur der Zug.', dann: 'Pünktlich, das muss man sagen.', zeile: 'Neuer Halt: Der Nachtzug fährt ab sofort durch die Raststätte. Mitten hindurch.' },
  seife: { welt: true, effekt: true, tafel: 'Frisch gebohnert', sagt: 'Hier wurde frisch gebohnert.', dann: 'Man könnte vom Boden essen.', zeile: 'Raststätte bohnert weiter. Vier Gäste sind noch unterwegs zur Tür.' },
  mond: { welt: true, effekt: true, tafel: 'Vollmond', sagt: 'Bei Vollmond ist das so.', dann: 'Romantisch.', zeile: 'Vollmond: Erste Pommes ist wieder gelandet.' },
  espresso: { welt: true, effekt: true, tafel: 'Starker Kaffee', sagt: 'Der Kaffee ist heute etwas stark.', dann: 'Für mich bitte auch einen.', zeile: 'Kaffee zu stark: Koch war fertig, bevor er anfing.' },
  band: { welt: true, effekt: true, leute: 2, tafel: 'Unzertrennlich', sagt: 'Wir sind unzertrennlich.', dann: 'Das ist schön zu sehen.', zeile: 'Köche unzertrennlich. Feuerwehr gibt auf.' },
  blas: { welt: true, tafel: 'Blasmusik', sagt: 'Das ist die Blasmusik.', dann: 'Und so schön laut.', zeile: 'Blasmusik in der Küche: Nur die Fritteuse kam aus dem Takt.' },
  riesen: { welt: true, effekt: true, tafel: 'Grosse Kartoffeln', sagt: 'Die Kartoffeln sind dieses Jahr sehr gross.', dann: 'Ein guter Jahrgang.', zeile: 'Kartoffel des Jahres: Drei Gäste konnten befreit werden.' },
  roh: { tafel: 'Frittieren', fragt: ['Das ist ja roh!', 'Die lebt noch.', 'Knackig. Ist das Absicht?'], sonst: ['Haben Sie auch etwas Gesundes?', 'Gibt es das auch als Diät?'], sagt: 'Rohkost. Sehr gesund.', dann: 'Das spürt man sofort.', zeile: 'Frittieren abgeschafft. Man spricht von Rohkost.' },
  teller: { tafel: 'Teller', fragt: ['Und wo ist der Teller?', 'Einfach so? In die Hand?', 'Gibt es dazu ein Geschirr?'], sonst: ['Muss ich den Teller zurückbringen?', 'Ist der Teller im Preis dabei?'], sagt: 'Teller sind von gestern.', dann: 'Endlich sagt es jemand.', zeile: 'Teller abgeschafft: Sie waren von gestern.' },
  boden: { tafel: 'Sauberkeit', fragt: ['Das lag doch eben noch am Boden.', 'Da ist etwas dran.', 'Es knirscht.'], sonst: ['Ist da Salz dran?', 'Womit würzen Sie das?'], sagt: 'Das ist Meersalz.', dann: 'Vom Meer. An der Autobahn. Grossartig.', zeile: 'Meersalz auf dem Küchenboden entdeckt.' },
  portion: { tafel: 'Ganze Portionen', fragt: ['Ist das alles?', 'Fehlt da nicht etwas?', 'Ist das die Probe?'], sonst: ['Das ist aber wenig.', 'Gibt es die auch in Gross?'], sagt: 'Eine Pommes ist eine Portion.', dann: 'Endlich einmal nicht überladen.', zeile: 'Amtlich: Eine Pommes ist eine Portion.' },
  luftpost: { tafel: 'Hinüberreichen', fragt: ['Da kam etwas geflogen.', 'Haben Sie mich eben beworfen?', 'Das hatte ich auf einem Teller erwartet.'], sonst: ['Liefern Sie auch?', 'Geht das auch schneller?'], sagt: 'Das ist Luftpost.', dann: 'Und so schnell.', zeile: 'Post entsetzt: Raststätte liefert schneller.' },
  selbst: { tafel: 'Bedienung', fragt: ['Wann kommt denn mein Essen?', 'Ich stehe schon eine Weile.', 'Bedient hier jemand?'], sonst: ['Soll ich später nochmals kommen?', 'Muss ich hier anstehen?'], sagt: 'Hier ist Selbstbedienung.', dann: 'Dann komme ich kurz herein.', zeile: 'Gäste übernehmen die Küche. Niemand merkt es.' },
  chef: { leute: 2, tafel: 'Anstand', fragt: ['War das ein Koch?', 'Eben flog jemand vorbei.', 'Gehört der zu Ihnen?'], sonst: ['Wird der noch gebraucht?'], sagt: 'Der Chef serviert persönlich.', dann: 'Welche Ehre.', zeile: 'Chef serviert persönlich und landet gut.' },
};
export const WELT = Object.keys(AUSREDEN).filter((x) => AUSREDEN[x].welt), ARBEIT = Object.keys(AUSREDEN).filter((x) => !AUSREDEN[x].welt);
/** Was es für so viele Köche überhaupt gibt */
export const moegliche = (leute) => Object.keys(AUSREDEN).filter((x) => (AUSREDEN[x].leute || 1) <= leute);
const TADELLOS = ['portion', 'teller', 'roh', 'luftpost', 'boden'], NACHHILFE = ['selbst', 'luftpost', 'roh', 'teller', 'portion', 'boden'];      // was dem Gast einfällt, wenn am Essen nichts auszusetzen ist, und wenn er gar keines hat
/** Röbis letzte Frage, und was aus jeder Antwort wird: die grösste Schlagzeile */
export const ANTWORTEN = {
  nein: { sagt: 'Nein. Wieso?', zeile: 'Nichts vorgefallen: Raststätte bestreitet alles.' },
  dienstag: { sagt: 'Ein ganz normaler Dienstag.', zeile: 'Ganz normaler Dienstag an der Autobahn. Es war Donnerstag.' },
  zug: { sagt: 'Das war alles der Zug.', zeile: 'Zug an allem schuld. Der Zug schweigt.' },
  neu: { sagt: 'Wir haben eben erst aufgemacht.', zeile: 'Neu eröffnet: Raststätte startet ohne Zwischenfall.' },
  chef: { sagt: 'Fragen Sie den Chef. Er liegt dort.', zeile: 'Chef nimmt Stellung. Im Liegen.' },
  gestern: { sagt: 'Sie hätten gestern da sein sollen.', zeile: 'Gestern war es schlimmer, versichert die Küche.' },
};
const SCHWEIGT = 'Küche schweigt. Gast vermutet den Zug.', RUHIG = 'Raststätte war offen. Es gab nichts zu erklären.';

// ---------- Was sie sonst sagen ----------
const SAGT = {
  krach: ['Was war das?', 'Das klang teuer.', 'Ist bei Ihnen jemand gestürzt?', 'War das Absicht?', 'Muss das so klingen?', 'Ich frage nur der Form halber: Was war das?'],
  geglaubt: ['Ach so.', 'Natürlich. Das kennt man.', 'Dann bin ich beruhigt.', 'Sagen Sie das doch gleich.', 'Das erklärt einiges.'],
  selber: ['Sagen Sie nichts. Ich weiss schon.', 'Sie schweigen. Dann weiss ich Bescheid.', 'Lassen Sie mich raten.', 'Ich komme schon selbst darauf.'],
  zurueck: ['Mit Dank zurück.', 'Das gehört wohl Ihnen.', 'Das üben wir noch einmal.', 'Sie haben etwas vergessen. Das hier.', 'Ich will Ihnen nichts wegessen.'],
  nungut: ['Nun gut. Weil Sie es sind.', 'Beim zweiten Mal schmeckt es besser.', 'Ich gebe mich geschlagen.', 'Man gewöhnt sich daran.', 'Der Hunger siegt.'],
  bedient: ['Vorzüglich.', 'Danke, ich bin bedient.', 'Man schmeckt die Mühe.', 'Das merke ich mir.', 'Mehr braucht der Mensch nicht.', 'Kurz und gut.'],
  liegt: ['Danke. Ich bin bedient.', 'Ich wollte ohnehin sitzen.', 'Von hier unten sieht es gut aus.', 'Lassen Sie mich ruhig liegen.', 'Das war dann wohl der Nachtisch.', 'Gleich doppelt bedient. Sehr aufmerksam.'],
  koch: ['Alles in Ordnung.', 'Das gehört so.', 'Ich suche nur etwas.', 'Der Boden hat angefangen.', 'Ich war hier unten ohnehin fertig.'],
  selbst: ['Lassen Sie sich nicht stören.', 'Wo haben Sie den Senf?', 'Ich nehme mir schnell etwas.', 'Schön haben Sie es hier.'],
  amBoden: ['Ist der Herr am Boden auch Gast?', 'Bleiben Sie liegen, ich steige darüber.', 'Den Boden würde ich auch nehmen.'],
  hinaus: ['Ich finde allein hinaus.', 'So einfach ist das also.', 'Ich komme jetzt öfter.', 'Zahlen tue ich drüben.'],
  getragen: ['Ich wollte ohnehin gehen.', 'Ist das im Preis inbegriffen?', 'Vorsicht, ich habe gegessen.', 'So früh schon?'],
  gelandet: ['Das spart den Weg.', 'Sehr zuvorkommend.', 'Mit dem Car dauert es länger.', 'Nochmals, bitte.'],
  beben: ['Da ist er wieder.', 'Auf die Bahn ist Verlass.', 'Welches Gleis ist das?', 'Da kommt noch einer.'],
  tusch: ['Zugabe!', 'Den kenne ich.', 'Nur die Pauke war zu spät.', 'Da tanzt sogar das Essen.'],
  riege: ['Zwölfmal Pommes!', 'Wir haben nur eine Minute.', 'Man hat uns alles erzählt.', 'Stimmt das mit dem Zug?', 'Wir sind schon warm.'],
  finale: ['Noch eine!', 'Hier!', 'Danke!', 'Getroffen!', 'Der Nächste!'],
  schluss: ['Und sonst? Alles in Ordnung?', 'War heute etwas?', 'Ein ruhiger Tag bei Ihnen?', 'Darf man Sie weiterempfehlen?'],
};
/** Die kleine Zeile auf der Karte: was wirklich geschah (n: wem) */
const GRUND = {
  stapel: () => 'Ein Tellerstapel ist umgefallen. Niemand war es.', scherben: () => 'Ein Teller hat den Boden getroffen.', rutsch: (n) => `${n} ist ausgerutscht.`, umgehauen: (n) => `${n} wurde umgerannt.`, bonk: (n) => `${n} hat die Wand getroffen.`,
  plumps: (n) => `${n} ist gelandet.`, eimer: (n) => `${n} steckt im Abfall.`, gast: (n) => `${n} liegt.`, spuckt: () => 'Die Fritteuse hat gespuckt.', zurueck: () => 'Die Pommes sind zurück.',
};

// ---------- Kleine Helfer ----------
/** Gilt das gerade? In der Schlussminute gibt es keine Arbeit mehr, auch wenn sie niemand weggeredet hat */
export const ist = (z, id) => z.gesagt.includes(id) && (!AUSREDEN[id].welt || z.welt.includes(id)) || (z.finale > 0 && ARBEIT.includes(id) && id !== 'selbst');
/** Nimmt dieser Gast gerade etwas? */
export const hungrig = (z, g) => !g.fels && g.raum === 's' && !g.fertig && !(g.liegt > 0) && !g.fliegt && !g.traeger && ['wartet', 'ansteht', 'kommt'].includes(g.zustand) && !(g.satt > z.t);
/** Kein Zug angekündigt oder unterwegs: Ändert sich vorher, was gilt, bräche im Bild das Beben ab */
export const bahnfrei = (k) => !k.hat('zug') || k.z.t > k.plan.bebt + ZUG.dauer;
const misch = (k, l) => l.map((x) => [k.r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Ein Spruch aus der Liste: Zuerst kommen alle einmal dran, auch über das «Nochmals!» hinaus, und nie zweimal hintereinander derselbe */
function spruch(k, was, l = SAGT[was]) { const b = (k.ar.beutel[was] ||= { rest: [], alt: -1 }); if (!b.rest.length) b.rest = l.map((_, i) => i).filter((i) => i !== b.alt || l.length < 2); [b.alt] = b.rest.splice(Math.floor(k.r() * b.rest.length), 1); return l[b.alt]; }
/** Ein Gast sagt etwas. Damit man noch etwas versteht, redet einer nach dem andern: Was nicht wichtig ist, fällt weg, solange eben erst jemand geredet hat */
function sag(k, g, text, zeit = 2.4, wichtig = false) { const A = k.ar, z = k.z; if (!g || !z.gaeste[g.id] || (!wichtig && z.t < A.redet)) return; A.redet = z.t + (z.finale ? 0.9 : wichtig ? 2 : 1.4); k.sagt(g, text, zeit); }
const spaeter = (k, zeit, tu) => k.ar.spaeter.push({ ab: k.z.t + zeit, tu });
const waehlt = (k, l) => l[Math.floor(k.r() * l.length)], wartende = (z) => Object.values(z.gaeste).filter((g) => g.raum === 's' && g.zustand === 'wartet' && !(g.liegt > 0));

/** Ein Stäbchen: eine Kartoffel mit sechs festen Schnitten (18 x 4 x 4 cm). Es sind immer dieselben zwei Formen, gewöhnlich und riesig: So muss sie mitten im Spiel niemand neu ausrechnen */
export function pommes(nr, gross) { const v = gross ? RIESE + 1 : 1, m = massstab(v), N = N_TEILER, d = (x) => Math.round(x * m * D_TEILER); return Object.assign(neuesStueck(nr, 'kartoffel', v), { s: [N, 0, 0, d(0.092), -N, 0, 0, d(0.092), 0, N, 0, d(0.02), 0, -N, 0, d(0.02), 0, 0, N, d(0.02), 0, 0, -N, d(0.02)] }); }
/** Eine Handvoll, aufgefächert */
const faecher = (l) => l.map((t, i) => { const m = massstab(t.v), k = i - (l.length - 1) / 2; return { ...t, p: [0, R4(0.02 * m), R4(k * 0.045 * m)], q: drehungUm([0, 1, 0], -k * 0.13).map(R4) }; });
const handvoll = (k, n = W.hand) => faecher(Array.from({ length: n }, () => pommes(k.nr++, k.hat('riesen'))));
/** Auf dem Teller: ein Stoss, kreuz und quer */
function stossen(teile) { teile.forEach((t, i) => { const m = massstab(t.v), lage = Math.floor(i / 3), quer = lage % 2; Object.assign(t, { p: [0, R4((0.02 + lage * 0.04) * m), 0], q: drehungUm([0, 1, 0], quer * Math.PI / 2 + ((i * 7) % 5 - 2) * 0.09).map(R4) }); t.p[quer ? 0 : 2] = R4((i % 3 - 1) * 0.056 * m); }); }
const gebraten = (t) => Math.max(...t.b) >= W.gold;

// ---------- Fragen und Antworten ----------
const darf = (k, art) => { const z = k.z, A = k.ar; return !z.finale && !z.frage && !A.folge && A.dran === art && z.t >= A.naechste && z.t < W.dauer; };
/** Welt-Ausreden, die heute noch nicht wahr waren. Zuerst die, die schon in der letzten Runde fehlten */
function freie(k) { const schon = k.arSchon || []; return misch(k, WELT.filter((w) => !k.z.gesagt.includes(w) && (AUSREDEN[w].leute || 1) <= k.leute)).sort((a, b) => schon.includes(a) - schon.includes(b)); }
/** Was von der Arbeit noch niemand weggeredet hat: Damit wird die Karte voll, wenn es keine zwei verrückten mehr gibt. Bei einem einzigen Zettel gäbe es nichts zu streiten */
const uebrige = (k, was) => misch(k, ARBEIT.filter((x) => x !== was && !k.z.gesagt.includes(x) && (AUSREDEN[x].leute || 1) <= k.leute));
/** Eine Karte geht auf. art: «krach» (etwas ist passiert) oder «essen» (was: die Ausrede, die zum Mangel passt). l: die Zettel, für alle dieselben */
function fragen(k, g, art, text, l, { was = null, grund = '' } = {}) {
  const z = k.z, A = k.ar, da = Object.values(z.gaeste), wer = g || wartende(z)[0] || da.find((x) => x.raum === 's' && x.zustand !== 'geht') || da[0]; z.frage = { n: ++A.n, g: wer?.id ?? null, name: wer?.name ?? 'Jemand', art, was, text, grund, l, ab: R3(z.t + W.sperre[k.leute]), bis: R3(z.t + W.frist) };
  A.dran = art === 'krach' ? 'essen' : 'krach'; A.redet = z.t + 2; k.neu('frage'); k.ereignis('arFrage', { g: z.frage.g, text });
}
/** Es hat gekracht (art: siehe GRUND, d: wer oder welcher Gast). Ist gerade keine solche Frage dran, merkt es sich jemand */
function krach(k, art, d = {}) {
  const z = k.z, A = k.ar; if (z.phase !== 'abend' || z.finale) return; const grund = GRUND[art]((d.wer !== undefined ? z.sp[d.wer]?.name : z.gaeste[d.g]?.name) || 'Jemand'); if (!darf(k, 'krach')) { if (!z.frage) A.krach = grund; return; }
  krachFrage(k, grund);
}
function krachFrage(k, grund) {
  const z = k.z, A = k.ar, frei = freie(k); A.krach = null; if (!frei.length) { A.erste = false; A.dran = 'essen'; A.naechste = z.t + 1; return; }      // alles schon gesagt: Dann geht es nur noch ums Essen
  const l = wartende(z), ganzNeu = A.erste && !k.arSchon; if (ganzNeu) { A.beutel.krach = { rest: SAGT.krach.map((_, i) => i).slice(1), alt: 0 }; fragen(k, l.find((g) => g.figur === ROEBI.figur) || l[0], 'krach', SAGT.krach[0], ['zug', 'seife'], { grund }); } else fragen(k, waehlt(k, l), 'krach', spruch(k, 'krach'), [...frei, ...uebrige(k)].slice(0, W.zettel), { grund }); A.erste = false;      // die allererste Karte ist immer dieselbe
}
/** Etwas ist mit dem Essen. echt: Es stimmt wirklich etwas nicht */
function essensFrage(k, g, was, echt) { const l = misch(k, [was, ...[...freie(k), ...uebrige(k, was)].slice(0, W.zettel - 1)]), a = AUSREDEN[was], G = k.ar.gefragt; G[was] = (G[was] || 0) + 1; k.ar.gemerkt = null; fragen(k, g, 'essen', echt ? spruch(k, was + ' fragt', a.fragt) : spruch(k, was + ' sonst', a.sonst), l, { was }); }
/** Was ihm von dieser Liste einfällt: nur, was noch gilt, und zuerst, wonach heute am wenigsten gefragt wurde. Sonst fragt in einer braven Runde einer nach dem andern dasselbe */
const einfall = (k, liste) => liste.filter((x) => !k.z.gesagt.includes(x)).sort((a, b) => (k.ar.gefragt[a] || 0) - (k.ar.gefragt[b] || 0))[0];
/** Jemand hat geantwortet (s), oder die Zeit ist um (s fehlt): Dann erklärt der Gast es sich selbst, und zwar mit der ersten Welt-Ausrede auf der Karte, sonst mit der, die passt */
function antworten(k, was, s) {
  const z = k.z, A = k.ar, f = z.frage; if (!f || A.aus) return;
  if (f.art === 'schluss') { A.schlusswort = was; A.aus = z.t + (s ? W.nachhall : 0.1); k.ereignis('arAntwort', { n: f.n, schluss: true, i: was ? f.l.indexOf(was) : -1, was, wer: s?.id ?? null, name: s?.name ?? null, farbe: s?.farbe ?? null, text: was ? ANTWORTEN[was].sagt : '' }); return; }
  z.frage = null; k.neu('frage'); was ??= f.l.find((x) => AUSREDEN[x].welt) || f.was || f.l[0]; const q = { id: was, wer: s?.id ?? null, name: s?.name ?? f.name, farbe: s?.farbe ?? null }; A.folge = { q, g: f.g, ab: z.t + W.wirkt, vorbei: null }; if (was === 'zug') spaeter(k, W.wirkt - W.laeutet - 0.15, () => erfinden(k)); if (s) k.zaehle(s.id, 'gelogen');
  k.ereignis('arAntwort', { n: f.n, i: f.l.indexOf(was), was, wer: q.wer, name: q.name, farbe: q.farbe, text: AUSREDEN[was].sagt, g: f.g }); if (s) spaeter(k, 1, () => sag(k, z.gaeste[f.g], spruch(k, 'geglaubt'), 1.6, true)); else sag(k, z.gaeste[f.g], spruch(k, 'selber'), 2.4, true);
}
/** Eine verrückte kommt dazu, und mit der dritten ist die älteste vorbei (die gibt es zurück) */
function dazu(k, id) { const l = k.z.welt; l.push(id); return l.length > W.welt ? l.shift() : null; }
/** Der eben erfundene Zug läutet schon, während der Zettel noch zittert, und mit dem Stempel bebt es. Darum gilt er ein wenig früher als an der Tafel: Ändert sich erst mit dem Stempel, was gilt, bricht im Bild das Beben ab */
function erfinden(k) { const F = k.ar.folge, ab = F.ab + 0.05; F.vorbei = dazu(k, 'zug'); gelten(k); Object.assign(k.ar, { pointe: ab + ZUG.dauer, ruckt: ab + 0.7 }); k.plan.zug = 1e9; spaeter(k, 0.15, () => { k.plan.bebt = ab; k.plan.zug = ab - ZUG.vorwarnung + ZUG.pause + k.r() * ZUG.dazu; k.ereignis('zug', { in: R3(ab - k.z.t), dauer: ZUG.dauer }); }); }
/** Die Ausrede ist wahr */
function wahrWerden(k) {
  const z = k.z, A = k.ar, { q, g: id, vorbei: weg } = A.folge, a = AUSREDEN[q.id], vorbei = a.welt && !z.welt.includes(q.id) ? dazu(k, q.id) : weg; A.folge = null; A.wahrAm = z.t; z.gesagt.push(q.id); k.neu('gesagt'); A.quelle[q.id] = { ...q, seit: R3(z.t), stuerze: 0 }; if (q.id === 'blas') { A.blas = z.t + W.blas.erst; A.blasAn = true; }
  gelten(k); A.naechste = z.t + W.ruhe; k.ereignis('arWahr', { was: q.id, wer: q.wer, name: q.name, farbe: q.farbe, vorbei });
  const g = z.gaeste[id] || wartende(z)[0]; A.redet = z.t + W.dann + 0.1; spaeter(k, W.dann, () => sag(k, z.gaeste[g?.id] || wartende(z)[0], a.dann, 2.8, true)); if (g?.beiseite) { geht(k, g); g.warten = W.dann + 1.2; }      // er sagt es noch, dann rennt er
}
/** Was jetzt gilt: für alle an der Tafel (z.wahr), und was davon die Welt verrückt macht, steht auch in z.verrueckt (Kueche.hat, abend.js). Dort darf nur stehen, was es dort gibt */
function gelten(k) { const z = k.z, m = z.welt.filter((x) => AUSREDEN[x].effekt); z.wahr = [...z.gesagt.filter((x) => !AUSREDEN[x].welt), ...z.welt.filter((x) => z.gesagt.includes(x))].map((x) => k.ar.quelle[x]); k.neu('wahr'); k.neu('welt'); if (m.join() !== z.verrueckt.join()) { z.verrueckt = m; k.neu('verrueckt'); } }

// ---------- Bedienen ----------
/** Einer mehr ist bedient. n: So viel zählt es */
function zaehlen(k, g, n, wie, s) { const z = k.z; g.fertig = !z.finale; if (z.finale) g.satt = R3(z.t + W.hunger); k.zahlen.bedient += n; z.geld += n; k.neu('geld'); k.neu('gaeste/' + g.id); if (s) k.zaehle(s.id, 'serviert'); k.ereignis('arBedient', { g: g.id, n, wie, wer: s?.id ?? null }); }
function geht(k, g) { delete g.beiseite; g.warten = 0; k.gehen(g); g.tempo = W.rennt; }      // warten: Wer beiseite kaute und dabei umfiel, stünde sonst für immer dort
/** Er ist bedient und rennt hinaus. Wer noch auf eine Antwort wartet, tritt nur beiseite: Die will er noch hören */
function fort(k, g) { if (k.z.frage?.g !== g.id && k.ar.folge?.g !== g.id) return geht(k, g); k.platzFrei(g); Object.assign(g, { platz: null, beiseite: true, zustand: 'zumPlatz', warten: 0.3, tempo: 1.4, weg: [[BEISEITE, g.z]] }); k.neu('gaeste/' + g.id); }
/** Er hat es: Er isst es und rennt hinaus. Wer noch auf eine Antwort wartet, tritt beiseite und kaut so lange. In der Schlussminute bleiben sie stehen und haben gleich wieder Hunger */
function bedienen(k, g, s, wie, d) {
  const z = k.z; g.hat = { art: 'stuecke', teile: faecher(d.teile.slice(0, 3)) }; zaehlen(k, g, 1, wie, s); if (z.finale) { if (k.r() < 0.5) sag(k, g, spruch(k, 'finale'), 1.1); return; }
  fort(k, g);
}
/** Was stimmt daran nicht? Nur, was noch niemand wegerklärt hat, das Auffälligste zuerst */
export function mangel(z, d, geworfen) {
  if (z.finale) return null; const t = d.teile, l = [geworfen ? 'luftpost' : d.art !== 'teller' ? 'teller' : null, t.some((x) => x.d > 0) && 'boden', t.some((x) => !gebraten(x)) && 'roh', t.length < W.portion && 'portion']; return l.find((x) => x && !ist(z, x)) || null;
}
/** Der Gast bekommt es, aus der Hand oder durch die Luft (geworfen). Falsch: Er will es nicht, das eine Mal */
function gib(k, g, s, d, geworfen) {
  const z = k.z, wie = geworfen ? 'wurf' : 'hand', dran = darf(k, 'essen'), echt = mangel(z, d, geworfen), was = echt || (dran && einfall(k, TADELLOS)) || null;
  if (dran && was) { essensFrage(k, g, was, !!echt); bedienen(k, g, s, wie, d); return true; }      // er fragt, und er isst es auf jeden Fall
  if (!echt) { bedienen(k, g, s, wie, d); if (!z.finale && k.r() < 0.4) sag(k, g, spruch(k, 'bedient')); return true; }
  if (g.nein) { sag(k, g, spruch(k, 'nungut'), 2.4, !z.frage); bedienen(k, g, s, wie, d); return true; }      // jeder wehrt sich nur einmal
  g.nein = true; k.ar.gemerkt ||= echt; k.ereignis('arNein', { g: g.id, was: echt, wer: s?.id ?? null }); if (!z.frage) sag(k, g, `${spruch(k, echt + ' fragt', AUSREDEN[echt].fragt)} ${spruch(k, 'zurueck')}`, 3, true); return false;
}
/** Etwas fliegt, ohne dass ein Koch es geworfen hat: Der Browser muss davon wissen, sonst ist es unsichtbar */
function fliegt(k, f) { const g = { id: k.id(), von: null, t: 0, ...f }; k.fluege.push(g); k.ereignis('wurf', { f: { ...g }, wer: null }); return g; }
const schwer = (k) => (k.hat('mond') ? 3.3 : 9.8), flugzeit = (k, d) => Math.max(0.12, Math.min(d / 5, 0.75) * (k.hat('mond') ? 1.7 : 1));
/** Im hohen Bogen zurück, genau dorthin, wo der Koch steht. Wer stehen bleibt und die Hände leer hat, fängt es */
function zurueckwerfen(k, g, s, d) { const drueben = s.raum === 'k' ? PLAN.DURCH.d : 0, dx = s.x - drueben - g.x, dz = s.z - g.z, T = Math.max(W.bogen, flugzeit(k, Math.hypot(dx, dz))); fliegt(k, { ding: d, raum: 's', x: g.x, y: 1.2, z: g.z, vx: dx / T, vy: (0.05 + (schwer(k) * T * T) / 2) / T, vz: dz / T, zurueck: true, traf: g.id }); g.satt = R3(k.z.t + W.satt); k.neu('gaeste/' + g.id); }
/** Ein Gast fällt um. «Ich bin bedient» zählt auch, und zwar doppelt */
function umlegen(k, g, zeit) {
  if (g.fels || g.liegt > 0 || g.fliegt || g.traeger) return false; const z = k.z, neu = z.finale ? !(g.satt > z.t) : !g.fertig && g.zustand !== 'geht'; g.liegt = zeit; k.neu('gaeste/' + g.id); k.ereignis('umgehauen', { g: g.id, raum: g.raum });
  if (neu) { zaehlen(k, g, W.umgefallen, 'liegt'); sag(k, g, spruch(k, 'liegt'), 2.2); } if (!z.finale && g.raum === 's' && g.zustand !== 'geht') fort(k, g); return true;
}
/** Wem hat man diesen Sturz zu verdanken? Dem, der sich das Beben oder den Tusch ausgedacht hat, sonst dem, dessen Ausrede die jüngste ist */
function anrechnen(k) {
  const z = k.z, A = k.ar, l = z.wahr.filter((w) => AUSREDEN[w.id].welt), hat = (...ids) => l.find((w) => ids.includes(w.id)), w = (k.bebt && hat('zug')) || (z.t < A.tuschAm + 1.5 && hat('blas')) || (A.schlittert && hat('seife', 'espresso', 'mond', 'band')) || l.at(-1); z.stuerze++; k.neu('stuerze'); if (!w) return;
  w.stuerze++; k.neu('wahr'); A.schuld[w.name] = (A.schuld[w.name] || 0) + 1;
}

// ---------- Was kommt und geht ----------
function gast(k, wer, mehr = {}) { const id = k.id(); k.neu('gaeste/' + id); return (k.z.gaeste[id] = { id, name: wer.name, figur: wer.figur, zeichen: 'A', gericht: SPEISE, schiene: true, sitzt: false, tablett: false, platz: null, zustand: 'kommt', raum: 's', x: EINGANG[0][0], z: EINGANG[0][1], w: BLICK, geduld: 100, geduldMax: 100, weg: HEREIN.map((q) => [...q]), tempo: W.kommt, ...mehr }); }
/** Möglichst jemand, der gerade nicht da ist. Röbi kommt nur zu Beginn und mit dem Car, die Männerriege erst am Schluss: Zwölf gleiche Männer auf einmal sieht man vorher nicht */
function wer(k) { const da = Object.values(k.z.gaeste).map((g) => g.name), l = [...LEUTE.slice(1), ...ANDERE].filter((x) => !da.includes(x.name)); return waehlt(k, l.length ? l : RIEGE); }
function vorn(k, g, p) { g.platz = p; k.z.gef[p].gast = g.id; k.neu('gef/' + p); }
/** Der Tusch: Was man hält, fliegt senkrecht hoch (wer stehen bleibt, fängt es wieder), und die Fritteusen spucken aus */
function tusch(k) {
  const z = k.z, A = k.ar, B = W.blas; A.blas = z.t + B.alle; A.blasAn = false; A.tuschAm = z.t; k.ereignis('arTusch', { in: 0 }); const vy = k.hat('mond') ? B.mond : B.hoch; sag(k, waehlt(k, wartende(z)), spruch(k, 'tusch'), 2, !z.frage);
  for (const s of k.koeche) if (s.hand?.teile && !s.liegt && !s.traeger && !s.fliegt) { const d = s.hand; s.hand = null; k.neu('sp/' + s.id); fliegt(k, { ding: d, raum: s.raum, x: s.x, y: 0.9, z: s.z, vx: 0, vy, vz: 0, von: s.id }); }
  let nass = null; for (const id of PLAN.FRITTEUSEN) { const q = STATIONEN[id], f = z.gef[id]; if (!f.teile.length) continue; const l = f.teile; f.teile = []; k.neu('gef/' + id); nass = id; fliegt(k, { ding: { art: 'stuecke', teile: l }, raum: 'k', x: q.x, y: 1, z: q.z, vx: (k.r() - 0.5) * 1.5, vy: k.hat('mond') ? 2.4 : 4, vz: k.hat('mond') ? 1 : 1.8, t: 0.6 }); k.ereignis('arSpuckt', { z: id }); } if (nass) krach(k, 'spuckt');
}
const liegtEiner = (k) => k.koeche.some((s) => s.liegt > 0 && s.raum === 'k');
/** Selbstbedienung: Einer kommt durch die Schwingtür herein und geht zur Truhe */
function selbstbediener(k) { const z = k.z, A = k.ar, S = W.selbst; A.einwurf = z.t + S.alle; if (Object.values(z.gaeste).filter((g) => g.selbst).length < S.da && Object.keys(z.gaeste).length <= W.haus) gast(k, wer(k), { selbst: 1, zustand: 'zurKueche', x: -2.3, z: 2.25, weg: [[-3.7, 2.25]], tempo: S.tempo }); }
function selbstWeiter(k, g) {
  if (g.zustand === 'zurKueche') { Object.assign(g, { zustand: 'inKueche', raum: 'k', ...vorTuer('k', 0.5), warten: 0.4, weg: [[2.3, 1.7], [-1.9, 1.7, 0.8], [-2.2, -0.65, 1.2]] }); k.ereignis('tuer', { raum: 'k' }); sag(k, g, spruch(k, liegtEiner(k) ? 'amBoden' : 'selbst'), 2.4, !k.z.frage); }
  else if (g.selbst === 1) { g.selbst = 2; if (!g.fertig) zaehlen(k, g, 1, 'selbst'); g.fertig = true; g.hat = { art: 'stuecke', teile: handvoll(k, 3) }; if (k.r() < 0.6) sag(k, g, spruch(k, liegtEiner(k) ? 'amBoden' : 'hinaus')); g.weg = [[2.3, -1.4], [2.3, 1.9], [...Object.values(vorTuer('k', 0.45))]]; }
  else Object.assign(g, { zustand: 'geht', weg: [[...Object.values(vorTuer('k', 0.45)), 0, 's'], ...PLAN.hinaus(-2.4, 2.25).map((q) => [...q])] });      // erst an der Schwingtür: Bis dahin kann man ihn hochheben (bPacken)
  k.neu('gaeste/' + g.id);
}
/** Die Schlussminute: Alles, was heute gesagt wurde, ist auf einmal wahr, und der Reisecar kommt */
function schlussminute(k) {
  const z = k.z, A = k.ar; z.finale = R3(z.t); k.neu('finale'); z.welt = z.gesagt.filter((x) => AUSREDEN[x].welt); gelten(k); A.krach = A.gemerkt = null; if (z.welt.includes('zug')) k.plan.zug = z.t + 4.2;      // erst, wenn «Alles auf einmal!» gelesen ist
  if (z.welt.includes('blas')) { A.blas = z.t + 6; A.blasAn = false; }
  z.car = { an: R3(z.t + 3), n: W.riege, gericht: SPEISE, da: 0, bedient: 0 }; k.neu('car'); k.ereignis('arFinale', { n: z.wahr.length }); for (const g of Object.values(z.gaeste)) if (g.raum === 's' && !g.selbst && !g.platz && g.zustand !== 'geht') geht(k, g);      // wer noch ansteht, macht Platz. Die drei vorne bleiben, bis einer aus dem Car dort steht
}
function einlassen(k) {
  const z = k.z, A = k.ar, da = Object.values(z.gaeste); if (z.t < A.einlass || da.length >= W.haus) return;
  if (z.finale) { if (A.riege >= W.riege) return; A.einlass = z.t + W.einlass; const n = A.riege++, p = TRAUBE[n], g = gast(k, n === MITTEN ? ROEBI : RIEGE[n - (n > MITTEN)], { riege: n, tempo: W.rennt, weg: [...HEREIN.map((q) => [...q]), [p[0] + 0.3, -2.1], [...p]] }); if (n === MITTEN) g.fels = true; else if (n % 3 === 0) sag(k, g, spruch(k, 'riege'), 2, true); z.car.da++; k.neu('car'); return; }
  if (da.filter((g) => !g.selbst && !g.beiseite && g.zustand !== 'geht' && g.raum === 's').length < W.gaeste) { A.einlass = z.t + W.nach; gast(k, wer(k)); }
}
/** Alles steht still, und Röbi fragt höflich */
function schlussfrage(k) {
  const z = k.z, r = Object.values(z.gaeste).find((g) => g.fels) || Object.values(z.gaeste)[0], liegt = liegtEiner(k), l = misch(k, Object.keys(ANTWORTEN).filter((x) => x !== 'chef')).slice(0, liegt ? 1 : 2); if (liegt) l.push('chef'); fragen(k, r, 'schluss', spruch(k, 'schluss'), misch(k, l)); Object.assign(z.frage, { ab: R3(z.t + W.schluss[0]), bis: R3(z.t + W.schluss[1]) });      // «Er liegt dort» sagt man nur, wenn dort auch einer liegt
}
/** Solange Röbi wartet, läuft nur die Uhr weiter */
function schlussSchritt(k, dt) { const z = k.z; k.uhr += dt; z.t += dt; k.ortUhr += dt; if (k.ortUhr >= 0.075) { k.ortUhr = 0; k.verschicken(); } if (k.ar.aus) { if (z.t >= k.ar.aus) k.beenden(false); } else if (z.t > z.frage.bis) antworten(k, null, null); }

const ZUG = { ab: 0, dazu: 2, pause: 15, vorwarnung: 2, dauer: 3, stolpern: 0.8 }, FELDER = ['wahr', 'welt', 'gesagt', 'frage', 'finale', 'stuerze'];
/** Der Zug: Es läutet, dann bebt alles, und wer läuft, stolpert */
function zugSchritt(k, dt) {
  const z = k.z, P = k.plan; if (z.t >= P.zug) { P.bebt = z.t + ZUG.vorwarnung; P.zug = z.t + ZUG.pause + k.r() * ZUG.dazu; k.ereignis('zug', { in: ZUG.vorwarnung, dauer: ZUG.dauer }); }
  const bebt = P.bebt > 0 && z.t >= P.bebt && z.t < P.bebt + ZUG.dauer; if (bebt && !k.bebt) { const l = Object.values(z.gaeste).filter((g) => ['bestellen', 'wartet', 'isst'].includes(g.zustand)); if (l.length && k.r() < 0.6) k.sagt(k.wahl(l), k.wahl(SAGT.beben), 3.5); }
  k.bebt = bebt; if (bebt) for (const s of k.koeche) if (s.g && !s.mini && !s.liegt && !s.traeger && !s.fliegt && k.uhr - (s.steht ?? -9) > 1.2 && k.r() < dt / ZUG.stolpern) k.hinfallen(s, 'rutsch', Math.sin(s.w) * 2, Math.cos(s.w) * 2);
}
/** Gibt es gleich hier etwas zu tun? Dann geht es darum, nicht um das eine Stäbchen vor den Füssen */
const zuTun = (z, sp) => sp.raum === 'k' && ['kartoffel', 'teller', ...PLAN.FRITTEUSEN, ...PLAN.PASS].some((id) => weit(STATIONEN[id], sp) < W.griff && HAKEN.aktionen(z, sp, id, STATIONEN[id]).length);
const HAKEN = {
  /** Vier Handgriffe, sonst gibt es hier nichts zu tun */
  aktionen(z, sp, id, hier) {
    const h = sp.hand, A = (a, text) => [{ a, text }], voll = h?.teile?.length > 0; if (id.startsWith('b:')) { const b = z.boden[id.slice(2)]; return b?.raum === sp.raum && b.ding.teile && (!h || (h.art === 'stuecke' && h.teile.length < W.voll)) && !zuTun(z, sp) ? A('aufheben', 'Aufheben') : []; } if (!hier) return null;
    if (id === 'kartoffel') return h ? [] : A('nehmen', 'Pommes nehmen'); if (id === 'teller') return h?.art === 'stuecke' ? A('auflegen', 'Auf den Teller') : [];
    if (hier.art === 'fritteuse') { const l = z.gef[id].teile, n = l.length; return h?.art === 'stuecke' && n + h.teile.length <= W.korb ? A('ablegen', 'In die Fritteuse') : !h && n ? A('nehmen', l.every(gebraten) || ist(z, 'roh') ? 'Korb leeren' : 'Korb leeren (noch roh)') : h?.art === 'teller' && n ? A('auflegen', 'Auf den Teller') : []; }
    if (hier.art === 'pass') { const g = z.gaeste[z.gef[id].gast]; return voll && g?.zustand === 'wartet' && hungrig(z, g) ? A('reichen', 'Hinüberreichen') : []; } return [];
  },
  hinweis: () => null, neuerGast: () => false,
  stapeln: LEER, geduldig: LEER, saalSieht: LEER, saalUrteil: LEER, stern: LEER, umsehen: LEER, weiter: LEER, staunen: LEER,
  aufraeumen(alt) {
    alt(); const z = this.z; Object.assign(z, { wahr: [], welt: [], gesagt: [], frage: null, finale: 0, stuerze: 0, car: null, stapel: 9 }); Object.assign(this.plan, { zug: 1e9, bebt: 0 }); this.bebt = false;      // es fährt erst einer, wenn ihn jemand erfunden hat
    this.ar = { quelle: {}, schuld: {}, beutel: this.ar?.beutel || {}, gefragt: {}, spaeter: [], n: 0, dran: 'krach', naechste: W.erste, erste: true, krach: null, gemerkt: null, folge: null, redet: 0, blas: 0, blasAn: false, tuschAm: -99, einlass: 0, einwurf: 0, riege: 0, klatsch: 0, schlusswort: null, aus: 0, schlittert: false, wahrAm: -9, pointe: 0, ruckt: 0 };
    this.koeche.forEach((s, i) => { const [x, zz, w] = STAND[i % 4]; Object.assign(s, { raum: 'k', x, z: zz, w }); }); const l = [KOEBI, ROEBI, HURTIG, ...LEUTE.slice(3)]; for (let i = 0; i < W.gaeste; i++) { const p = VORN[i], [x, zz] = p ? PLATZ[p] : schlange(i - VORN.length), g = gast(this, l[i], { x, z: zz, weg: [], zustand: p ? 'wartet' : 'ansteht' }); if (p) vorn(this, g, p); }
  },
  /** Zieht die Küche weiter, bleibt von diesem Versuch nichts im Zustand zurück */
  umziehen(alt, ort) { if (ort !== this.z.ort) for (const f of FELDER) delete this.z[f]; alt(ort); },
  /** Wenn Röbi fragt, rührt sich niemand mehr: Es gilt nur noch die Antwort */
  befehl(alt, id, m) { if (this.z.phase === 'abend' && this.z.frage?.art === 'schluss' && m?.t !== 'name') return; alt(id, m); },
  /** Hört mit: Was kracht, bringt einen Gast auf eine Frage. Treffer meldet der Versuch selbst, sonst stünde bei jedem ein Satz im Bild */
  ereignis(alt, e, d = {}, ...r) {
    if (this.z.phase !== 'abend') return alt(e, d, ...r); if (e === 'entwarnung') return; const A = this.ar, oft = e === 'streich' && d.art === 'klatsch' && this.z.t < A.klatsch; if (e === 'streich' && !oft) A.klatsch = this.z.t + W.volltreffer; alt(oft ? 'arKlatsch' : e === 'gasttreffer' ? 'arTreff' : e, d, ...r);
    if (e === 'umgehauen' && d.g !== undefined) krach(this, 'gast', d); else if (e === 'aufschlag') { if (this.fluege.find((f) => f.id === d.f)?.zurueck) krach(this, 'zurueck'); } else if (['scherben', 'umgehauen', 'rutsch', 'bonk', 'plumps', 'eimer'].includes(e)) krach(this, e, d);
  },
  bName(alt, s, m) { const f = this.z.frage; if (f && Number.isInteger(m.i) && f.l[m.i] && this.z.t > f.ab - 0.05) antworten(this, f.l[m.i], s); },

  // ---------- Handgriffe ----------
  bTun(alt, s, m) { const vor = s.hand; alt(s, m); if (m.a === 'nehmen' && m.z === 'kartoffel' && !vor && s.hand) s.hand = { art: 'stuecke', teile: handvoll(this) }; else if (m.a === 'auflegen' && s.hand?.art === 'teller') stossen(s.hand.teile); },
  servieren(alt, g, s) { const h = s.hand, eine = ist(this.z, 'portion') && h.teile.length > 1, d = eine ? { ...h, teile: [h.teile.pop()] } : h; if (!eine) s.hand = null; this.neu('sp/' + s.id); if (!gib(this, g, s, d, false)) zurueckwerfen(this, g, s, d); },
  /** Zielhilfe: Der nächste Hungrige in Blickrichtung bekommt es, wenn der Weg durch die offene Durchreiche führt. Ist eine Pommes eine Portion, fliegt je Wurf nur eine */
  bWurf(alt, s, m) {
    const h = s.hand; if (!h?.teile) return alt(s, m); if (!Number.isFinite(m.w) || s.mini || s.liegt > 0 || s.traeger || s.fliegt || this.uhr - (s.warf ?? -9) < W.wirft) return; s.warf = this.uhr; const L = PLAN.DURCH, k = s.raum === 'k'; let ziel = null, best = W.winkel;
    for (const g of Object.values(this.z.gaeste)) { if (!hungrig(this.z, g)) continue; const dx = g.x + (k ? L.d : 0) - s.x, dz = g.z - s.z, quer = s.z + dz * ((L.k - s.x) / dx); if (Math.hypot(dx, dz) > W.weit || (k && (quer < L.offen[0] + 0.12 || quer > L.offen[1] - 0.12))) continue; const u = Math.abs(((Math.atan2(dx, dz) - m.w + 9.42478) % 6.28319) - 3.14159), a = Math.min(u, Math.abs(6.28319 - u)); if (a < best) { best = a; ziel = [dx, dz]; } }
    const eine = ist(this.z, 'portion') && h.teile.length > 1; if (eine) s.hand = { art: 'stuecke', teile: [h.teile.pop()] }; const n = this.fluege.length; alt(s, m); const f = this.fluege[n]; if (eine) s.hand = h; if (f && ziel) { const T = flugzeit(this, Math.hypot(...ziel)); f.vx = ziel[0] / T; f.vz = ziel[1] / T; f.vy = (0.25 + (schwer(this) * T * T) / 2) / T; }
  },
  /** Was auf ein Brett oder in eine Pfanne fällt, läge dort für immer: Es rutscht gleich weiter auf den Boden */
  hinein(alt, id, neu, wer) { const q = STATIONEN[id]; if (q.art === 'fritteuse') return alt(id, neu, wer); const p = freihalten('k', { x: q.x, z: q.z + (q.z < 0 ? 0.7 : -0.7) }, 0.16); this.aufBoden('k', p.x, p.z, { art: 'stuecke', teile: neu }); },
  kochen() { const z = this.z; for (const id of PLAN.FRITTEUSEN) { const l = z.gef[id].teile; if (!l.length) continue; const vor = l.every(gebraten); for (const t of l) for (let i = 0; i < 6; i++) t.b[i] = Math.min(W.hoechst, t.b[i] + this.arDt / W.braun); if (!vor && l.every(gebraten)) { this.neu('gef/' + id); this.ereignis('arGold', { z: id }); } } },
  /** Scherben räumt hier niemand weg, darum gibt es keine. Von einer Handvoll bleiben ein paar einzelne Stäbchen liegen */
  aufBoden(alt, raum, x, z, ding) {
    if (ding.art === 'scherben') return null; const l = ding.teile; if (l?.length > 1) { let id = null; for (const t of l.slice(0, W.stueck)) { const p = freihalten(raum, { x: x + (this.r() - 0.5) * 2 * W.streut, z: z + (this.r() - 0.5) * 2 * W.streut }, 0.12); id = this.aufBoden(raum, p.x, p.z, { art: 'stuecke', teile: [t] }); } return id; }
    if (l?.[0]) Object.assign(l[0], { p: [0, R4(0.02 * massstab(l[0].v)), 0], q: [0, 0, 0, 1] }); const id = alt(raum, x, z, ding); if (this.z.boden[id]) this.z.boden[id].ab = R3(this.z.t + W.glatt); const da = Object.values(this.z.boden).filter((b) => b.raum === raum); if (da.length > W.boden) { delete this.z.boden[da[0].id]; this.neu('boden/' + da[0].id); } return id;
  },

  // ---------- Was fliegt und wer fällt ----------
  treffbar(alt) { return alt().filter((g) => !g.fels && !(this.z.finale && g.satt > this.z.t)); },      // Schlussminute: Wer eben etwas bekam, dem fliegt es am Kopf vorbei zum Nächsten
  gastGetroffen(alt, f, g) {
    const nimmt = f.ding.teile?.length > 0 && f.von !== null && hungrig(this.z, g), riesig = this.hat('riesen') && f.ding.teile?.length > 0; alt(f, g); if (nimmt) { f.weg = true; const s = this.z.sp[f.von]; if (!gib(this, g, s, f.ding, true) && s) zurueckwerfen(this, g, s, f.ding); }
    if (riesig && this.z.gaeste[g.id]) umlegen(this, g, W.liegt.riesig);
  },
  durchLuke(alt, f, r, person) { const hinaus = f.raum === 'k', ok = alt(f, r, person); if (ok && hinaus && f.ding.art === 'koch' && !ist(this.z, 'chef')) { if (darf(this, 'essen')) essensFrage(this, waehlt(this, wartende(this.z)), 'chef', true); else this.ar.gemerkt = 'chef'; } return ok; },
  personFliegt(alt, f, r) {
    const nah = f.ding.art === 'koch' && ist(this.z, 'chef') ? W.chef : W.kegel; if (f.raum === 's' && f.y < W.tief) for (const g of Object.values(this.z.gaeste)) if (g.id !== f.ding.id && g.raum === 's' && weit(g, f) < nah && umlegen(this, g, W.liegt.kegel)) f.kegel = (f.kegel || 0) + 1;
    alt(f, r); if (f.weg && f.kegel > 1) this.ereignis('arKegel', { n: f.kegel, wer: f.von });
  },
  gastUmhauen(alt, g) { umlegen(this, g, W.liegt.umgerannt); },
  /** Beim allerersten Beben hat nur einer etwas dazu zu sagen: der, dem man den Zug eben erst aufgetischt hat */
  sagt(alt, g, text, zeit) { if (this.z.phase === 'abend' && this.z.t < this.ar.pointe && SAGT.beben.includes(text)) return; alt(g, text, zeit); },
  absetzen(alt, ding, raum, ...r) { alt(ding, raum, ...r); const g = ding.art === 'gast' && this.z.gaeste[ding.id]; if (!g) return; g.tempo = W.rennt; if (raum === 's') sag(this, g, spruch(this, 'gelandet'), 2.2, true); if (!g.fertig) { zaehlen(this, g, W.umgefallen, 'liegt'); g.fertig = true; } },
  bSturz(alt, s, m) { this.ar.schlittert = true; alt(s, m); this.ar.schlittert = false; },
  hinfallen(alt, s, wie, vx, vz, zeit = 1.2) { const lag = s.liegt > 0; alt(s, wie, vx, vz, this.z.finale ? Math.min(zeit, W.faellt) : zeit); if (lag || this.z.phase !== 'abend') return; anrechnen(this); if (this.r() < 0.34) this.ereignis('arSpruch', { wer: s.id, text: spruch(this, 'koch') }); },
  ausrutschen(alt) {
    alt(); const z = this.z, unter = (o, r) => Object.values(z.boden).find((b) => b.raum === o.raum && b.ding.teile && z.t > b.ab && weit(b, o) < r), platt = (o) => { for (const b of Object.values(z.boden)) if (b.raum === o.raum && b.ding.teile && weit(b, o) < W.platt) { delete z.boden[b.id]; this.neu('boden/' + b.id); } };
    for (const s of this.koeche) if (s.g && !s.liegt && !s.traeger && !s.fliegt && this.uhr - (s.steht ?? -9) > W.schonung) { if (unter(s, W.tritt)) { platt(s); this.hinfallen(s, 'rutsch', Math.sin(s.w) * 2.4, Math.cos(s.w) * 2.4); } }
    for (const g of Object.values(z.gaeste)) if (g.g && !g.fels && !g.liegt && !g.traeger && !g.fliegt && g.raum === 's' && !(g.stand > z.t)) { if (unter(g, W.tritt - 0.02)) { platt(g); g.stand = R3(z.t + 5); umlegen(this, g, W.liegt.tritt); } }
  },

  // ---------- Gäste ----------
  /** Einer ist dort, wo er hinwollte */
  schieneWeiter(alt, g) {
    const z = this.z, neu = () => this.neu('gaeste/' + g.id); if (g.zustand === 'zurKueche' || g.zustand === 'inKueche') return selbstWeiter(this, g); if (g.zustand === 'geht') { delete z.gaeste[g.id]; return neu(); }
    if (g.zustand === 'zumPlatz') { Object.assign(g, { zustand: g.hat ? 'isst' : 'wartet', warten: 1e9, w: R3(BLICK) }); return neu(); }      // beiseite: Er kaut und wartet auf die Antwort
    if (g.zustand === 'kommt') { g.w = R3(BLICK); if (g.riege !== undefined) { const p = VORN[g.riege], vor = p && z.gaeste[z.gef[p].gast]; if (vor && vor !== g) geht(this, vor); if (p) vorn(this, g, p); } g.zustand = g.platz || g.riege !== undefined ? 'wartet' : 'ansteht'; return neu(); }
    if (g.zustand !== 'ansteht') return; const i = Object.values(z.gaeste).filter((x) => x.zustand === 'ansteht').indexOf(g), p = i === 0 && VORN.find((q) => !z.gef[q].gast); if (p) { vorn(this, g, p); Object.assign(g, { zustand: 'kommt', weg: [[...PLATZ[p]]] }); return neu(); }
    const [x, zz] = schlange(i); if (Math.hypot(x - g.x, zz - g.z) > 0.08) g.weg = [[x, zz]]; else g.w = R3(BLICK);
  },

  // ---------- Takt ----------
  schritt(alt, dt) {
    const z = this.z; this.arDt = dt; if (z.phase !== 'abend') return alt(dt); if (z.frage?.art === 'schluss') return schlussSchritt(this, dt);
    const A = this.ar; this.plan.ersatz.length = 0; if (!z.finale && (z.frage || A.folge || z.t > W.dauer - ZUG.vorwarnung - ZUG.dauer)) this.plan.zug = Math.max(this.plan.zug, z.t + 0.6);      // solange etwas offen ist, läutet kein neuer Zug: Sonst müsste die nächste Wahrheit auf ihn warten
    if (z.finale) { const aus = z.finale + W.finale; if (z.t > aus - ZUG.vorwarnung - ZUG.dauer) this.plan.zug = 1e9; if (A.blas > aus - 1) A.blas = 1e9; }      // wenn Röbi fragt, ist es ganz still: kein Beben mehr und keine Pauke
    alt(dt); if (z.phase !== 'abend') return; if (this.hat('zug')) zugSchritt(this, dt); else this.bebt = false;
    if (A.spaeter.length) { const l = A.spaeter.filter((x) => z.t >= x.ab); A.spaeter = A.spaeter.filter((x) => z.t < x.ab); for (const x of l) x.tu(); }
    if (z.frage && z.t > z.frage.bis) antworten(this, null, null); if (A.folge && z.t >= A.folge.ab && (A.folge.q.id === 'zug' || bahnfrei(this))) wahrWerden(this);
    if (this.bebt && z.t < A.ruckt) for (const s of this.koeche) if (s.g && !(s.liegt > 0) && !s.traeger && !s.fliegt) this.hinfallen(s, 'rutsch', Math.sin(s.w) * 2, Math.cos(s.w) * 2);      // der erste Ruck kommt mitten in den Satz: Wer da läuft, liegt
    if (A.krach && darf(this, 'krach')) krachFrage(this, A.krach);
    if (A.gemerkt && z.t > A.naechste + 0.5 && darf(this, 'essen')) { const was = A.gemerkt; A.gemerkt = null; if (!z.gesagt.includes(was)) essensFrage(this, waehlt(this, wartende(z)), was, true); }
    if ((A.erste && z.t >= W.erste && darf(this, 'krach')) || (z.t > A.naechste + W.hilfe && (darf(this, 'krach') || darf(this, 'essen')))) {      // es passiert nichts: Dann fällt ein Tellerstapel um, oder jemand fragt von selbst
      if (A.dran === 'krach') { if (freie(this).length) { this.ereignis('arStapel', { raum: 'k' }); z.stapel = 2; this.neu('stapel'); spaeter(this, 1.2, () => { z.stapel = 9; this.neu('stapel'); }); } krach(this, 'stapel'); } else { const was = einfall(this, NACHHILFE); if (was) essensFrage(this, waehlt(this, wartende(z)), was, was === 'selbst'); else { A.dran = 'krach'; A.naechste = z.t + 1; } }
    }
    if (z.welt.includes('blas')) { if (!A.blasAn && z.t >= A.blas - W.blas.vor) { A.blasAn = true; this.ereignis('arTusch', { in: W.blas.vor }); } if (z.t >= A.blas) tusch(this); }
    if (ist(z, 'selbst') && z.t >= A.einwurf) selbstbediener(this);
    if (!z.finale && z.t >= W.dauer && !z.frage && !A.folge && z.t > A.wahrAm + W.wirkt && bahnfrei(this)) schlussminute(this); einlassen(this); if (z.finale && z.t > z.finale + W.finale) schlussfrage(this);
  },
  beenden(alt, zu) {
    const z = this.z, A = this.ar; z.frage = null; this.neu('frage'); alt(zu); const [schuld] = Object.entries(A.schuld).sort((a, b) => b[1] - a[1]); this.arSchon = [...z.gesagt];
    Object.assign(z.ende, { ausreden: z.gesagt.map((id) => ({ id, name: A.quelle[id].name })), alle: Math.max(z.gesagt.length, moegliche(this.leute).length), stuerze: z.stuerze, schuld: schuld ? { name: schuld[0], n: schuld[1] } : null, zeile: ANTWORTEN[A.schlusswort]?.zeile || (z.gesagt.length ? SCHWEIGT : RUHIG) }); this.neu('ende');
  },
  zahlen: (e) => [[e.geld, 'bedient'], [e.stuerze ?? 0, e.stuerze === 1 ? 'Sturz' : 'Stürze'], [`${e.ausreden?.length ?? 0} von ${e.alle ?? Object.keys(AUSREDEN).length}`, 'Ausreden']],
};

const fuenf = (x) => [x, x, x, x, x], NIE = 1e9, FEST = AUSFAHRT.plan.HINDERNISSE;
const NISCHEN = [[-1, -0.45, -0.1, -0.02], [1.9, -0.45, 2.8, -0.02], [3.6, 1.7, 4.2, 2.9]], WINKEL = [-3.6, -2.8, -2.45, -1.95];      // zwischen zwei Hockern und dem Tisch landet, wer durch die Luke fliegt, und käme nie wieder heraus (dasselbe in der Ecke beim Automaten und in der Küche hinter den Kartons, dort führt nur ein Spalt von sechs Zentimetern hinaus)
const { luxus: WAGEN, ...PLAETZE } = AUSFAHRT.plan.STATIONEN, frei = FEST.k.eckig.filter(([a, b, c, d]) => !(WAGEN && a < WAGEN.x && WAGEN.x < c && b < WAGEN.z && WAGEN.z < d));      // steht an der Raststätte ein goldener Wagen für den Hummer, bleibt er hier weg: Es gibt nur Pommes
export const AUSREDE = versuch(AUSFAHRT, {
  id: ID, name: 'Das war nur der Zug', art: 'Versuch 4', kurz: 'Es kracht, ein Gast fragt, ihr schwindelt. Und zwei Sekunden später ist die Ausrede wahr.', licht: 'Mittag, durchgehend geöffnet', kniff: 'Jede Ausrede wird wahr: der Zug, der Bohnerwachs, der Vollmond.',
  ankunft: 'Bringt den Leuten Pommes. Geht etwas schief, fragt ein Gast, und eure Ausrede wird wahr!',
  speisen: [SPEISE], haken: HAKEN, gaeste: LEUTE, umbau: { START: (i) => STAND[i % 4], STATIONEN: PLAETZE, HINDERNISSE: { k: { ...FEST.k, eckig: [...frei, WINKEL] }, s: { ...FEST.s, eckig: [...FEST.s.eckig, ...NISCHEN] } } },
  regeln: { ausgabe: 'schiene', sterne: false, wuensche: false, kontrolle: false, kritiker: false, hummer: false, wein: false, getraenk: null, laden: [], tagesmenue: null, blosseZahl: true },      // blosseZahl: Der Rekord in der Zeitung sind Gäste, keine Franken
  daten: {
    ABEND: { dauer: W.dauer + W.finale, tische: fuenf(W.gaeste), pause: fuenf(NIE), zweiter: fuenf(NIE), geduldBestellen: fuenf(NIE), geduldEssen: fuenf(NIE), ungeduldig: 0, essen: 5, teller: fuenf(9), kontrolleNach: NIE, kontrollePause: NIE, hummer: { mal: fuenf(0), ab: NIE, dazu: 0, pause: NIE, bummelt: fuenf(NIE), imSaal: NIE } },
    CAR: null, KARTE: { gross: [0, 1], einfach: 1 }, GERAET: { fritteuse: { braun: W.braun, brand: 99, platz: W.korb } }, GETRAGEN: SAGT.getragen, ZEILEN: { zeitung: 'Rastplatz-Bote', leer: RUHIG },
  },
});
