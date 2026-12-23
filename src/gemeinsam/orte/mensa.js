// Ort 3 von 8: die Mensa der Berufsschule. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/03-Mensa/.
// Hier gilt der Schöpftisch: Bis zwölf wird in drei Kesseln vorgekocht und in Schalen abgefüllt. Um Punkt zwölf geht die gelbe Tür auf,
// die Lernenden schieben ihr Tablett über die Rollenbahn, und geschöpft wird im Takt. Das Tablett geben sie selbst zurück: Es landet in der Spüle.
import { TISCH } from '../grundriss.js';
import { WUNSCH } from '../daten.js';

// ---------- Grundriss ----------
// Küche: hinten drei Kippkessel (davor steht je eine Schale), links der Vorrat, rechts der Schöpftisch an der Durchreiche, vorne rechts die Spüle an der Rückgabe,
// hinten rechts die Schwingtür. Gästebereich: links die Rollenbahn (hinten die Tabletts, vorne die Rückgabe), in der Mitte zwei lange Tische, rechts die gelbe Tür
// zum Pausenhof. Der Gästebereich liegt wirklich rechts neben der Küche: Schwingtür (TZ, TB: Mitte und Breite), Durchreiche und Rückgabe sitzen in derselben Wand.
const KX = 3.76, SX = 3.33, GX = -4.08, STEH = -3.3, GANG = -2.75, PZ = [-0.55, 0.55], SZ = [-0.81, -0.27, 0.27, 0.81], KES = [-2.4, -0.9, 0.6], TZ = -2.2, TB = 1.0;      // KX: dort liegt das Tablett auf dem Schöpftisch, SX: dort stehen die Schalen
const BAHN = TZ + TB / 2 + 0.1;      // dort beginnt die Rollenbahn: gleich neben der Schwingtür
const EIN = [[5.7, -1.7], [4.0, -1.7], [3.3, -1.9]], RAUS = [[GANG, 2.5], [3.3, 2.5], [3.3, -1.7], EIN[1], EIN[0]], SITZ = [-1.2, -0.3, 0.6, 1.5], T1 = -0.75, T2 = 1.25;
const gang = (z) => (z < -1 ? -2.0 : 0.04);      // hinter welcher Stuhlreihe man zu diesem Platz geht
const PLAN = {
  RAUM: {
    k: { x0: -4.0, x1: 4.0, z0: -3.0, z1: 3.0, tuer: 4.0, tuerZ: TZ, quer: true, hinein: -1, tuerBreite: TB },
    s: { x0: -4.4, x1: 4.4, z0: -3.2, z1: 3.0, tuer: -4.4, tuerZ: TZ, quer: true, hinein: 1, tuerBreite: TB },
  },
  EINGANG: EIN,
  STATIONEN: {
    kessel1: { raum: 'k', art: 'kessel', nr: 1, x: KES[0], z: -2.05, h: 0.9 },
    kessel2: { raum: 'k', art: 'kessel', nr: 2, x: KES[1], z: -2.05, h: 0.9 },
    kessel3: { raum: 'k', art: 'kessel', nr: 3, x: KES[2], z: -2.05, h: 0.9 },
    schalen: { raum: 'k', art: 'schalen', x: 1.75, z: -2.6, h: 0.95 },                          // der Stapel leerer Schalen
    hackball: { raum: 'k', art: 'vorrat', zutat: 'hackball', x: -3.5, z: -1.5, h: 1.0 },        // Kühlschrank
    erbse: { raum: 'k', art: 'vorrat', zutat: 'erbse', x: -3.5, z: -0.4, h: 0.86 },             // Tiefkühltruhe
    stock: { raum: 'k', art: 'vorrat', zutat: 'stock', x: -3.5, z: 0.7, h: 0.9 },               // Säcke auf der Palette
    penne: { raum: 'k', art: 'vorrat', zutat: 'penne', ab: 2, x: -3.5, z: 1.8, h: 0.9 },
    schale1: { raum: 'k', art: 'schale', nr: 1, x: SX, z: SZ[0], h: 0.8 },
    schale2: { raum: 'k', art: 'schale', nr: 2, x: SX, z: SZ[1], h: 0.8 },
    schale3: { raum: 'k', art: 'schale', nr: 3, x: SX, z: SZ[2], h: 0.8 },
    schale4: { raum: 'k', art: 'schale', nr: 4, ab: 2, x: SX, z: SZ[3], h: 0.8 },
    pass1: { raum: 'k', art: 'pass', x: KX, z: PZ[0], h: 0.8 },
    pass2: { raum: 'k', art: 'pass', x: KX, z: PZ[1], h: 0.8 },
    spuele: { raum: 'k', art: 'spuele', x: 3.55, z: 2.35, h: 0.7 },
    luxus: { raum: 'k', art: 'luxus', x: 1.35, z: 2.7, h: 0.8, dreh: Math.PI },      // der goldene Wagen, auf dem die Hummerkiste steht (luxus.js)
    muell: { raum: 'k', art: 'muell', x: 2.3, z: 2.55, h: 0.55 },
    loescher: { raum: 'k', art: 'loescher', x: 2.62, z: -2.86, h: 0.55 },
    mopp: { raum: 'k', art: 'mopp', x: -3.65, z: 2.72, h: 0.6 },
    // Gästebereich: dieselben Tabletts wie auf pass1 und pass2, von der anderen Seite
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: GX, z: PZ[0], h: 0.8 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: GX, z: PZ[1], h: 0.8 },
    ...Object.fromEntries([T1, T2].flatMap((tz, j) => SITZ.map((x, i) => [`tisch${j * 4 + i + 1}`, { raum: 's', art: 'tisch', nr: j * 4 + i + 1, x, z: tz, h: TISCH }]))),
  },
  HINDERNISSE: {
    k: {
      eckig: [...KES.map((x) => [x - 0.6, -3.0, x + 0.6, -1.4]), [1.3, -3.0, 2.2, -2.3], [-4.0, -3.0, -3.05, 2.35], [3.12, -1.35, 4.0, 1.35], [3.05, 1.8, 4.0, 3.0], [0.88, 2.46, 1.82, 3.0]],      // drei Kessel mit Schalenwagen, Schalenregal, Vorrat, Schöpftisch, Spüle, goldener Wagen
      rund: [[2.3, 2.55, 0.22], [2.62, -2.88, 0.12], [-3.65, 2.74, 0.16]],
    },
    s: {
      eckig: [[-4.4, BAHN, -3.72, 2.7], [SITZ[0] - 0.5, T1 - 0.37, SITZ[3] + 0.5, T1 + 0.37], [SITZ[0] - 0.5, T2 - 0.37, SITZ[3] + 0.5, T2 + 0.37], [-2.2, -3.2, 2.6, -2.92], [3.75, 0.3, 4.4, 2.2]],      // Rollenbahn, zwei lange Tische, Fensterbank, Geschirrwagen
      rund: [...[T1, T2].flatMap((tz) => SITZ.map((x) => [x, tz - 0.8, 0.22])), [3.9, -2.75, 0.26]],
    },
  },
  // Die Rollenbahn: wo ein Gast vor seinem Platz am Schöpftisch steht, wo er das Tablett nimmt, wo er zahlt (mit der Legi), wo er es zurückgibt, und wo die Schlange wartet
  SCHIENE: {
    platz: { pass1: [STEH, PZ[0]], pass2: [STEH, PZ[1]] }, blick: -Math.PI / 2,
    x: GX, y: 0.8,
    durch: { dx: 4.0 + 4.4, gast: -2.6, koch: 2.2, z: [-1.2, 1.2], y: [0.8, 1.86] },      // z, y: die Öffnung über dem Schöpftisch, von bis
    tabletts: [STEH, -1.25], stapel: [GX, -1.25], kasse: [STEH, 1.35], kasseOrt: [GX, 1.3], rueckgabe: [STEH, 2.25], rueckgabeOrt: [GX, 2.3],
    schlange: (i) => [-2.65 + i * 0.68, -2.45],
    herein: [EIN[1], EIN[2], [3.2, -2.45]],
    zumSitz: (x, z) => [[GANG, 1.35], [GANG, gang(z)], [x, gang(z)], [x, z]],
    zurRueckgabe: (x, z) => [[x, gang(z)], [GANG, gang(z)], [GANG, 2.25], [STEH, 2.25]],
    mitnehmen: [[GANG, 1.35], ...RAUS],
  },
  START: (i) => [1.4 - i * 0.8, 1.2],
  // Nur fürs Bild
  KESSEL: { x: KES, z: -2.42, schale: -1.78, hoch: 0.34, r: 0.37, rand: 1.0, boden: 0.5, achse: [0.72, -2.3] },      // wo die Kessel stehen, und wo davor die Schale auf ihrem Wagen (hoch: so hoch steht ihr Rand). r, rand, boden: der Topf. achse: Um sie kippt er (Höhe, z)
  SCHOEPF: { x: SX, kx: KX, z: SZ, mitte: [3.56, 0], reserve: 0.45 }, BAHN,           // die Schalen im Schöpftisch, die Mitte des Bilds beim Schöpfen und wie hoch der Rand der Reserveschale im Fach darunter steht
  UHR: { k: [3.3, 2.28, -3.0], s: [3.6, 2.3, -3.2] }, HOF: { x: 4.4, z: [-2.2, -1.2], hoch: 2.1 },      // die Schulhausuhren (die Zeiger bewegt die Bühne) und die gelbe Tür zum Pausenhof
  KAMERA: { k: 0.94, s: 0.98 }, TUER: { blatt: 0xf2b21f, stahl: true, glas: [0xa9c8c4, 0xcfe3dc] }, EIMER: 0xf2b21f, TUNKE: { art: 'tomatensauce', name: 'Tomatensauce', farbe: 0xc2371c }, STREU: { art: 'kaese', name: 'Reibkäse', farbe: 0xf6e3a1 },
  LICHT: { himmel: 0xf3f7ee, boden: 0x8aa694, sonne: 0xfff3cf, grund: 0x1a2421, ferne: 0x5daae6 },
  hinaus: (x, z) => (x < -2.4 ? [[GANG, z], ...RAUS] : z < -2.2 ? [[3.3, -2.45], EIN[1], EIN[0]] : [[x, gang(z)], [3.3, gang(z)], [3.3, -1.7], EIN[1], EIN[0]]),
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'schoepftisch', karten: false, wein: false, getraenk: null, hummer: false, kontrolle: false, kritiker: false, wuensche: true,
  laden: ['kiste', 'haube'],          // nur, was auf dem goldenen Wagen mitfährt: Ein gekauftes Gerät hat hier noch keinen Platz
  tagesmenue: null,
};
// Zahlen und Sprüche, die in der Mensa anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  // geduldBestellen: so lange steht man hier in der Schlange, geduldEssen: so lange wartet man vor dem leeren Tablett. teller: so viele Tabletts gibt es
  ABEND: { dauer: 205, tische: [0, 8, 8, 8, 8], pause: [0, 10, 7, 5.6, 5], zweiter: [0, 10, 7, 5.6, 5], geduldBestellen: [0, 100, 92, 84, 78], geduldEssen: [0, 76, 68, 62, 58], ungeduldig: 0.3, essen: 11, teller: [0, 8, 9, 10, 11], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  HEIKEL: 0.7,          // die Lernenden sind nicht heikel: Ein Makel wiegt hier so viel weniger
  // Der Mittag: Bis «vor» Sekunden (je Anzahl Köche) wird vorgekocht, dann ist es zwölf. Danach kommen «gaeste» Leute (am zweiten Mittag «dazu» mehr),
  // einer alle ABEND.pause Sekunden. Stehen schon «schlange» Leute an, kehrt der Nächste um und geht zum Kebab; jeder «kebab»-te kostet einen halben Stern.
  // rueckgabe: So viele schmutzige Tabletts fasst die Rückgabe. Ist sie voll, bleiben die Tabletts auf den Tischen stehen
  // Mehr Köche heisst nicht viel mehr Gäste: Geschöpft wird nur an zwei Plätzen. Wer dazukommt, kocht nach, füllt ab und wäscht Tabletts
  MITTAG: { vor: [0, 105, 92, 82, 76], gaeste: [0, 10, 15, 19, 22], dazu: 2, schlange: [0, 5, 6, 7, 8], kebab: 2, rueckgabe: 6, uhr: [11.5, 13], sagt: ['Die Schlange! Ich geh zum Kebab.', 'So lange steh ich nicht an. Kebab!', 'Bis ich dran bin, ist die Pause um.'], vollSagt: ['Die Rückgabe ist voll! Ich lass es stehen.', 'Wohin mit dem Tablett? Egal.'] },      // uhr: Die Uhr läuft von halb zwölf bis zwölf (so lange wird vorgekocht), danach in ABEND.dauer Sekunden bis eins
  // Die Kessel: Ein Sack gibt «sack» Portionen, eine Schale fasst «schale». Beim Kippen laufen «fluss» Portionen je Sekunde hinaus, solange jemand
  // den Hebel hält (und noch «halten» Sekunden länger). zeit: nach so vielen Sekunden gar, nach so vielen verkocht. ansetzen: So lange darf es beim
  // Kochen ohne Umrühren stehen, dann brennt es in «brand» Sekunden an. Ist es gar, hält der Kessel warm, und nichts setzt mehr an.
  // daneben: Mehr Portionen dürfen nicht neben die Schale laufen, sonst gibt es eine Pfütze (wer loslässt, sobald sie voll ist, bleibt darunter).
  // rest: Bleibt nach dem Kippen weniger im Kessel, gilt er als leer
  KESSEL: { sack: 16, schale: 8, fluss: 2.6, halten: 0.45, daneben: 2.2, rest: 0.6, brand: 10, zeit: { erbse: [15, 240], stock: [22, 260], hackball: [32, 300], penne: [20, 62] }, ansetzen: { erbse: 1e9, stock: 9, hackball: 13, penne: 9 } },
  WUNSCH: { ...WUNSCH, chance: [0, 0.2, 0.34] },
  // nur: Diesen Wunsch gibt es nur zu diesem Gericht
  WUENSCHE: {
    ohneerbsen: { nur: 'menu1', leicht: true, kurz: 'Ohne Erbsen', tu: 'Keine Erbsen aufs Tablett!', sagt: ['Aber OHNE Erbsen!', 'Und keine Erbsen. Bin allergisch gegen Grün.'], danke: ['Kein einziges grünes Ding. Danke!', 'Endlich hört mal jemand zu!'], was: 'Erbsen trotz Wunsch', frage: ['Ich hab gesagt: OHNE Erbsen!', 'Und was ist das Grüne da?'], namen: ['Deko, nicht zum Essen', 'Vitamine vom Haus', 'Die sind nur zu Besuch'] },
    doppelt: { nur: 'menu1', leicht: true, kurz: 'Doppelt Stock', tu: 'Zwei Kellen Kartoffelstock!', sagt: ['Und doppelt Stock!', 'Und zwei Kellen Stock, ich hab Sport gehabt.'], danke: ['Ein Berg! Ich zieh ein!', 'Zwei Kellen! Das ist Liebe.'], was: 'nur eine Kelle Stock', frage: ['Ich hab DOPPELT Stock gesagt!', 'Ist das die grosse Portion?'], namen: ['Die zweite Kelle ist innen', 'Stock, konzentriert', 'Doppelt gerührt'] },
    ohnekaese: { nur: 'menu2', leicht: true, kurz: 'Ohne Käse', tu: 'Keinen Käse drüber!', sagt: ['Aber OHNE Käse!', 'Und keinen Käse, der stinkt.'], danke: ['Kein Käse. Perfekt.', 'Danke! Mein Banknachbar dankt auch.'], was: 'Käse trotz Wunsch', frage: ['Ich hab gesagt: OHNE Käse!', 'Was schneit denn da?'], namen: ['Parmesan-Ersatz ohne Parmesan', 'Das ist Zitronenabrieb', 'Schnee von gestern'] },
  },
  BESTELLT: ['Einmal', 'Für mich', 'Ich nehm', 'Wie immer:', 'Heute'],
  LOB: ['Besser als bei Mami! Nicht weitersagen.', 'Dafür schwänz ich nicht!', 'Mega!', 'Das gibt eine Sechs!', 'Fast wie Kebab!', 'Krass gut.'],
  TADEL: ['Das gibt eine Zwei.', 'Morgen wieder Kebab.', 'Dafür steh ich an?', 'Das kommt in den Klassenchat!', 'Sogar das Znüni war besser.'],
  ABSCHIED: { gut: ['Bis morgen!', 'Merci, Chef!', 'Legi piept, Bauch voll.'], mittel: ['Na ja. War warm.', 'Hauptsache satt.'], schlecht: ['Morgen bring ich ein Sandwich.', 'Das melde ich dem Rektor.'] },
  DURCHSCHAUT: ['Ja, klar. Und ich bin der Rektor.', 'Glaub ich nicht.', 'Netter Versuch.'],
  UEBERZEUGT: ['Ah, das ist so gewollt? Krass.', 'Okay, wenn Sie meinen.', 'Steht das so im Lehrplan? Na dann.', 'Hab ich auf Insta gesehen. Passt.'],
  UNGEDULD: { wartet: ['Ich hab nur 45 Minuten Mittag!', 'Kommt da noch was aufs Tablett?', 'Mein Tablett ist leer. Mein Bauch auch.'], will: ['Geht das da vorne mal weiter?'], geht: ['Dann halt Kebab.', 'Ich geh zum Kebab!', 'Die Pause ist gleich um. Tschüss!'] },
  MAKEL: {
    verbrannt: { frage: ['Was ist das Schwarze da?', 'Ist das angebrannt?', 'Hat der Kessel gebrannt?'], namen: ['Röstaroma, extra', 'Vom Kesselboden, das Beste', 'Rauchnote wie am Lagerfeuer', 'Karamellisiert, sagt man'] },
    dreck: { namen: ['Bodenhaltung', 'Fünf-Sekunden-Regel bestanden', 'Mit Linoleum-Aroma', 'Vom Hausdienst abgesegnet'] },
    roh: { frage: ['Das ist ja innen kalt!', 'Sind die noch gefroren?'], namen: ['Aufgetaut wird im Magen', 'Kern «Gletscher»', 'Zum Fertigkauen', 'Rohkost-Woche'] },
    matsch: { frage: ['Muss das so weich sein?', 'Sind das Penne oder ist das Kleister?'], namen: ['Für nach der Zahnspange', 'Schon vorgekaut', 'Püree, zweite Sorte'] },
    trocken: { frage: ['Sind das Hackbällchen oder Golfbälle?'], namen: ['Für die Kaumuskeln', 'Turnhallen-Qualität', 'Hält bis zur Abschlussprüfung'] },
    salz: { namen: ['Für nach dem Sport', 'Isotonisch', 'Meersalz-Projektwoche'] },
    fad: { namen: ['Salz steht am Tisch', 'Schonkost vor der Prüfung', 'Neutral wie die Schweiz'] },
    fehlt: { frage: ['Und der Rest?', 'Ist das die Kinderportion?', 'Da ist ja ein Fach leer!'], namen: ['Sparmassnahme vom Kanton', 'Diät-Menü', 'Kommt in der zweiten Pause', 'Platz fürs Dessert'] },
    falsch: { namen: ['Gratisbeilage', 'Probierportion', 'Bonus vom Chef'] },
    sauce: { frage: ['Sind da Penne unter der Sauce?', 'Hab ich Suppe bestellt?'], namen: ['Sauce à discrétion', 'Penne im Hallenbad', 'Mit Schwimmflügeli'] },
    trockenteller: { was: 'ohne Sauce', frage: ['Und die Sauce?'], namen: ['Sauce gibts im zweiten Lehrjahr', 'Penne pur, wie in Italien', 'Sauce war aus'] },
    gruen: { was: 'Käselawine', frage: ['Sind da Penne unter dem Käse?'], namen: ['Fondue Mensa', 'Schneefall bis in tiefe Lagen', 'Käse-Wochen'] },
    gemischt: { frage: ['Warum sind die Erbsen im Stock?', 'Wozu hat das Tablett Fächer?', 'Das liegt ja alles durcheinander!'], namen: ['Eintopf, flach serviert', 'Teamarbeit auf dem Tablett', 'Fusion-Küche', 'Im Magen kommt alles zusammen'] },
    kaese: { frage: ['Und der Käse?'], namen: ['Käse separat', 'Vegan interpretiert', 'Der Käse hat Ferien'] },
  },
  ENTSETZT: {
    sagt: ['Ich nehm {gericht} und kriege … {da}?!', '{da}. Echt jetzt?', '{da}?! Ist das ein Lehrlingsstreich?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Das Tablett ist LEER.', 'Ist das die Diätwoche?', 'Luft gibts draussen gratis.'],
    glaubt: ['Ach, DAS ist {gericht}? Okay. Hunger hab ich trotzdem.', 'Neues Konzept? Na gut.', 'Passt. Aber ich erzähls weiter.'],
    nein: ['Ich bin im zweiten Lehrjahr, nicht blöd!', 'Verarschen kann ich mich selber!', 'Das kommt in den Klassenchat!', 'Dann halt Kebab!'],
    stumm: ['Keine Antwort ist auch eine Antwort. Tschüss!', 'Okay. Kebab.'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Essensschlacht?!'], teller: ['Uuuh!', 'Das Tablett fliegt!'], person: ['Flog da eben der Koch?', 'Krass. Kann der das nochmal?'], sonst: ['Hä?', 'Was geht?'] },
    sagtStreng: ['Also bitte! Wir sind hier an einer Schule!', 'Das gibt einen Eintrag!', 'Ich hole den Rektor!'], sagtFroh: ['ESSENSSCHLACHT!', 'Nochmal!', 'Endlich läuft hier mal was!'],
    getroffen: { stuecke: ['IIIH!', 'Mein Hoodie!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Kopf!', 'Ich seh Sterne.'] },
    lacht: ['Volltreffer! Das poste ich!', 'Hahaha! Nochmal!'], genugSagt: ['Hier fliegt mir zu viel rum!', 'Ich ess draussen.'], gehtSagt: ['Jetzt reichts! Kebab!', 'Den Hoodie zahlen Sie!'], bleibt: ['Ich bleib nur, weil ich Hunger hab.', 'Eine Serviette. Sofort.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich hab gleich Berufskunde!', 'Das sag ich dem Rektor!'],
  UMGERANNT: ['HE!', 'Mein Tablett!', 'Pass doch auf!'],
  STAUNEN: ['Gehört das zum Unterricht?', 'Flog da eben ein Koch?', 'Das gibts nur in unserer Mensa.'],
  ZEILEN: {
    zeitung: 'Znüniblatt', zu: 'Mensa der Berufsschule amtlich geschlossen. Der Kebabstand gegenüber stellt drei Leute ein.',
    leer: 'Mensa ohne Essen: «Endlich einmal keine Schlange», lobt die Schulleitung.',
    vertuscht: (n) => `${n} Pannen, und keiner hat etwas gemerkt. Ein Lernender: «Wir sind nicht heikel. Wir haben Hunger.»`,
    schlimm: (gericht, makel) => `«${gericht}» entzweit die Berufsschule: ${makel}, aber pünktlich um zwölf.`,
    braende: (n) => `${n} Brände an einem Mittag. Die Feuerwehr-Klasse dankt für die Übung.`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} schwänze ich sogar den Kebab.»`,
    kebab: (n) => `${n} Lernende am Kebabstand gesichtet: In der Mensa war die Schlange zu lang.`,
    satt: (n) => `${n} Tabletts in einer Mittagspause: Die Berufsschule ist satt, der Nachmittagsunterricht schläft.`,
  },
};

export const MENSA = {
  id: 'mensa', nr: 3, name: 'Mensa', art: 'Berufsschule', vorlage: '03-Mensa', licht: 'Kurz vor zwölf',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 2, abendHeisst: 'Mittag',
  morgen: { 2: 'Heute gibt es zwei Menüs: Zu Menü 1 kommen Penne mit Tomatensauce und Reibkäse. Kessel gibt es weiterhin drei.' },
  ausgabe: 'schoepftisch',
  kniff: 'Die Uhr: Bis zwölf wird vorgekocht, um Punkt zwölf geht die gelbe Tür auf. Was dann nicht im Kessel ist, fehlt. Geschöpft wird im Takt.',
  ankunft: 'Drei Kessel, vierhundert Lernende, und um Punkt zwölf geht die gelbe Tür auf.',
  abschied: 'Sommerferien, die Schule ist zu. Polier Brechbühl sagt, seine Mutter suche für den «Goldenen Ochsen» jemanden, der kochen kann. Wir haben uns trotzdem gemeldet.',
  zurueck: false, weiter: 'minivan',
  farben: { mint: 0x8aae93, sonnengelb: 0xf4bb2e, tablett: 0x517eb0, birke: 0xe8bb73, edelstahl: 0xb6afa4, fenster: 0x36545b },
  gaeste: [
    { name: 'Kevin, 2. Lehrjahr', figur: 'lernender', zeichen: 'K', muss: true, sieht: 'rote Stachelfrisur, Kopfhörer um den Hals, gestreifter Pulli, Stifte in der Hosentasche' },
    { name: 'Lara mit dem Rucksack', figur: 'studentin', zeichen: 'L', muss: true, sieht: 'dunkle Locken, gelber Kapuzenpulli, brauner Rucksack, braune Hose mit Taschen' },
    { name: 'Polier Brechbühl', figur: 'bauarbeiter', zeichen: 'B', muss: true, sieht: 'oranger Helm, Leuchtweste über blauem Hemd, grosser Schnauz' },
    { name: 'Jasmin aus der Werkstatt', figur: 'mechanikerin', zeichen: 'J', sieht: 'dunkelblaues Überkleid, dunkler Dutt, Ohrringe' },
    { name: 'Frau Rotstift', figur: 'lehrerin', zeichen: 'R', sieht: 'Lehrerin: graue Haare mit Dutt, Brille, grüner Pullover, Perlenkette, Kaffeetasse' },
    { name: 'Malik vom Zeichensaal', figur: 'zeichner', zeichen: 'M', sieht: 'Afro, Brille, türkisfarbener Kittel mit Stiften in der Brusttasche' },
    { name: 'Noemi, 1. Lehrjahr', figur: 'schuelerin', zeichen: 'N', sieht: 'dunkler Bob, Kopfhörer, violetter Pulli, weisse Turnschuhe' },
    { name: 'Herr Zgraggen vom Hausdienst', figur: 'hausdienst', zeichen: 'Z', sieht: 'grüne Schirmkappe, grüne Weste mit vielen Taschen, Bart' },
  ],
  gerichte: [
    { name: 'Menü 1: Hackbällchen, Kartoffelstock, Erbsen', ab: 1, wie: 'drei Kessel vorkochen und rühren, dann aus drei Schalen ins Tablett mit drei Fächern schöpfen' },
    { name: 'Menü 2: Penne mit Tomatensauce und Käse', ab: 2, wie: 'Penne im Kessel (nicht verkochen), eine Kelle Sauce, Käse darüberstreuen' },
  ],
};
