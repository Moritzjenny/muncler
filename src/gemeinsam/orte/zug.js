// Ort 7 von 8: der Speisewagen im Panoramazug. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/07-Speisewagen/.
// Tischservice in Nischen links und rechts vom Gang. Die Küche ist selbst ein Gang zwischen zwei Zeilen, und der Wagen fährt: In jeder Kurve
// rutscht, was lose ist, die Suppe schwappt in der Tasse, und jeder Gast steigt an seinem Halt aus, bedient oder nicht. Auf der zweiten Fahrt
// kommen die Schokoladentorte, der Kaffee aus der Kanne und die Tunnels dazu. Die Regeln der Fahrt stehen in gemeinsam/fahrt.js.
import { TISCH } from '../grundriss.js';
import { TITEL, KAFFEE } from '../daten.js';

// ---------- Grundriss ----------
// Küche: Man schaut den Gang entlang auf die Trennwand zum Speiseraum, in ihrer Mitte die Schwingtür, links und rechts davon die Durchreiche.
// Linke Zeile: Spüle, Teller, Tomaten, Brötli, die Kaffeekanne. Rechte Zeile: der Herd mit zwei Töpfen, zwei Bretter, die Torte unter der Glasglocke.
// Speiseraum: sechs Nischen am Gang, je eine Bank, ein Tisch am Fenster und die Bank der nächsten Nische dahinter. Hinten die Wagentür zum Perron,
// vorne, unten im Bild, die Schwingtür und die Durchreiche.
const KB = 2.3, ZEILE = 0.7, K0 = -3.4, K1 = 3.2, HINTEN = 0.65, ENDE = 2.2, THEKE_X = 0.75;      // halbe Breite des Wagens, Tiefe der Zeilen, Trennwand und vorderes Ende der Küche, Tiefe der Theke an der Trennwand, bis hierher (z) reichen die Zeilen, ab hier (x) steht die Theke neben der Tür
const S0 = -3.7, S1 = 3.4, GANG = 1.15, TX = 1.62, TZ = [1.5, -0.5, -2.5], BANK = 1.05, SOCKEL = 0.44, SITZ = 0.66;      // Speiseraum: Wagentür und Trennwand, halbe Breite des Gangs, die Tische (x und z), so weit reicht eine Nische vor und hinter ihren Tisch, Tiefe des Sockels unter der Durchreiche, so weit vor dem Tisch rutscht man in die Bank
const EIN = [[0, -4.9], [0, -3.45]], LX = KB - ZEILE / 2, PASS_X = [-1.45, -1.0, 1.0, 1.45];      // LX: die Mitte der Zeilen
const NISCHEN = TZ.flatMap((z) => [[-TX, z], [TX, z]]);      // Tisch 1 und 2 stehen der Küche am nächsten
/** Der Weg vom Gang an den Platz: auf der eigenen Seite des Gangs bis vor die Nische, dann hinein auf die Bank */
const hinein = (s) => [[Math.sign(s.x) * 0.3, s.z - SITZ], [s.x, s.z - SITZ]];
const PLAN = {
  RAUM: {
    k: { x0: -KB, x1: KB, z0: K0, z1: K1, tuer: 0, tuerZ: K0, hinein: 1, tuerBreite: 1.3 },
    s: { x0: -KB, x1: KB, z0: S0, z1: S1, tuer: 0, tuerZ: S1, hinein: -1, tuerBreite: 1.3 },
  },
  EINGANG: EIN,
  STATIONEN: {
    // an der Trennwand: die Durchreiche, links und rechts von der Schwingtür
    pass1: { raum: 'k', art: 'pass', x: PASS_X[0], z: K0 + 0.33, h: 0.75 },
    pass2: { raum: 'k', art: 'pass', x: PASS_X[1], z: K0 + 0.33, h: 0.75 },
    pass3: { raum: 'k', art: 'pass', x: PASS_X[2], z: K0 + 0.33, h: 0.75 },
    pass4: { raum: 'k', art: 'pass', x: PASS_X[3], z: K0 + 0.33, h: 0.75 },
    // linke Zeile
    spuele: { raum: 'k', art: 'spuele', x: -LX, z: -2.1, h: 0.7 },
    teller: { raum: 'k', art: 'teller', x: -LX, z: -1.25, h: 0.76 },
    tomate: { raum: 'k', art: 'vorrat', zutat: 'tomate', x: -LX, z: -0.4, h: 0.9 },
    broetli: { raum: 'k', art: 'vorrat', zutat: 'broetli', x: -LX, z: 0.45, h: 0.88 },
    kanne: { raum: 'k', art: 'kanne', ab: 2, x: -LX, z: 1.4, h: 0.78 },      // die Kaffeekanne auf ihrer Wärmeplatte (zweite Fahrt)
    loescher: { raum: 'k', art: 'loescher', x: -KB + 0.12, z: 2.55, h: 0.55 },
    // rechte Zeile
    topf1: { raum: 'k', art: 'topf', x: LX, z: -2.1, h: 0.79 },
    topf2: { raum: 'k', art: 'topf', x: LX, z: -1.3, h: 0.79 },
    brett1: { raum: 'k', art: 'brett', x: LX, z: -0.4, h: 0.76 },
    brett2: { raum: 'k', art: 'brett', x: LX, z: 0.45, h: 0.76 },
    kuchen: { raum: 'k', art: 'kuchen', ab: 2, x: LX, z: 1.4, h: 0.76 },      // die Schokoladentorte unter der Glasglocke (zweite Fahrt)
    muell: { raum: 'k', art: 'muell', x: 1.92, z: 2.5, h: 0.55 },
    mopp: { raum: 'k', art: 'mopp', x: 2.05, z: 2.95, h: 0.6 },
    // Speiseraum: die Durchreiche (dieselben Teller wie auf pass1 bis pass4), sechs Tische, und auf jedem steht auf der zweiten Fahrt eine Kaffeetasse
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: PASS_X[0], z: S1 - 0.22, h: 0.75 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: PASS_X[1], z: S1 - 0.22, h: 0.75 },
    luke3: { raum: 's', art: 'luke', pass: 'pass3', x: PASS_X[2], z: S1 - 0.22, h: 0.75 },
    luke4: { raum: 's', art: 'luke', pass: 'pass4', x: PASS_X[3], z: S1 - 0.22, h: 0.75 },
    ...Object.fromEntries(NISCHEN.map(([x, z], i) => [`tisch${i + 1}`, { raum: 's', art: 'tisch', nr: i + 1, x, z, h: TISCH }])),
    ...Object.fromEntries(NISCHEN.map(([x, z], i) => [`tasse${i + 1}`, { raum: 's', art: 'tasse', tisch: `tisch${i + 1}`, nr: i + 1, ab: 2, x: x - Math.sign(x) * 0.3, z: z - 0.1, h: TISCH }])),      // tisch: Die Tasse gehört dem Gast an diesem Tisch
  },
  HINDERNISSE: {
    k: {
      eckig: [[-KB, K0, -THEKE_X, K0 + HINTEN], [THEKE_X, K0, KB, K0 + HINTEN], [-KB, K0 + HINTEN, -KB + ZEILE, ENDE], [KB - ZEILE, K0 + HINTEN, KB, ENDE]],      // die Theken an der Trennwand, die linke und die rechte Zeile
      rund: [[1.92, 2.5, 0.22], [-KB + 0.1, 2.55, 0.12], [2.05, 2.95, 0.16]],
    },
    s: {
      eckig: [[-KB, TZ[2] - BANK, -GANG, TZ[0] + BANK], [GANG, TZ[2] - BANK, KB, TZ[0] + BANK], [-KB, S1 - SOCKEL, -0.7, S1], [0.7, S1 - SOCKEL, KB, S1]],      // die Nischen links und rechts, der Sockel unter der Durchreiche
      rund: [],
    },
  },
  START: (i) => [0.9 - i * 0.6, 2.3],
  hinein,
  hinaus: (x, z) => [[Math.sign(x) * 0.3, z], [Math.sign(x) * 0.3, EIN[1][1] + 0.4], ...EIN.slice().reverse()],
  // Nur fürs Bild
  WAGEN: { breit: KB, zeile: ZEILE, hinten: HINTEN, ende: ENDE, theke: THEKE_X, gang: GANG, tx: TX, tz: TZ, bank: BANK, sockel: SOCKEL, luke: [0.78, 1.68], lampen: { k: [-2.0, 0.2, 2.4], s: [-2.5, -0.5, 1.5] }, fenster: { y: [1.02, 2.02], k: [[-2.5, -0.9], [-0.6, 1.0], [1.3, 2.9]], s: TZ.map((z) => [z - 0.8, z + 0.8]) } },      // luke: die Öffnung der Durchreiche (von x, bis x, auf beiden Seiten der Tür). lampen: die Deckenlampen über dem Gang (z). fenster: Höhe, und von wo bis wo (z) die Panoramafenster in den Seitenwänden reichen
  KAMERA: { k: 0.84, s: 0.86 }, TUER: { blatt: 0x174d5b, glas: [0xf3c78c, 0xf0b070] }, EIMER: 0x174d5b,
  BRUEHE: [0xcf3d1c, 0xf5895a],      // Tomatensuppe (Grund, Fettaugen)
  LICHT: { himmel: 0xffdcb4, boden: 0x70503c, sonne: 0xffc88e, grund: 0x1e0d06, ferne: 0xf3ab72 },      // ferne: der Abendhimmel, wenn man in der Ich-Sicht steil durchs Fenster hinaufschaut
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'tisch', karten: false, wein: false, hummer: false, kontrolle: false, kritiker: false, wuensche: false,
  getraenk: 'kaffee',         // zur Torte gehört ein Kaffee: Er kommt aus der Kanne und wird am Tisch eingeschenkt (fahrt.js), eine Maschine gibt es nicht
  laden: [],
  tagesmenue: null,
};
// Der Fahrplan: so lange steht der Zug am Anfang, so lange fährt er von Halt zu Halt, so lange steht er an einem Halt
const ABFAHRT = 10, STRECKE = 58, HALT = 10, HALTE = 5;
// Zahlen und Sprüche, die im Speisewagen anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  // dauer: die ganze Fahrt bis zur Endstation. tische: so viele Nischen sind gleichzeitig besetzt. Wann Gäste kommen und wie lange sie warten, sagt der Fahrplan (FAHRT):
  // pause, zweiter und die Geduld gelten hier nicht
  ABEND: { dauer: ABFAHRT + HALTE * STRECKE + (HALTE - 1) * HALT, tische: [0, 2, 3, 4, 5], pause: [0, 60, 60, 60, 60], zweiter: [0, 60, 60, 60, 60], geduldBestellen: [0, 120, 120, 120, 120], geduldEssen: [0, 120, 120, 120, 120], ungeduldig: 0.3, essen: 10, teller: [0, 5, 6, 7, 8], eile: [1, 1, 1], mehr: [0, 0, 0], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  FEILSCHEN: { wucht: [42, 240] },
  // ---------- Die Fahrt (fahrt.js) ----------
  FAHRT: {
    // halte: die Namen je Fahrt, vom Abfahrtsort bis zur Endstation. einsteigen: so viele steigen an einem Halt höchstens zu (je Anzahl Köche).
    // weit: so viele Halte weit fährt, wer dieses Gericht bestellt (Zufall aus der Liste; wer am Abfahrtsort einsteigt, fährt am weitesten). Wer es bis zur
    // Endstation nicht mehr so weit hätte, steigt gar nicht erst ein. verpasst: so viele halbe Sterne kostet ein Gast, der hungrig aussteigt.
    // schnell: Wer an seinem Halt noch isst, ist in so vielen Sekunden fertig
    abfahrt: ABFAHRT, strecke: STRECKE, halt: HALT,
    halte: [null, ['Bahnhof am See', 'Rüebligen', 'Nebelbrugg', 'Chäsiwil', 'Gletschwil', 'Schoggikon'], ['Schoggikon', 'Murmeliwil', 'Föhnlingen', 'Kuhglockingen', 'Doppelrahm', 'Nobligen']],
    einsteigen: [0, 2, 3, 3, 4], weit: { tomatensuppe: [2, 3], schoggitorte: [1, 2, 2] }, verpasst: -1, schnell: 1.5,
    // Kurven: zeiten: je Fahrt und Strecke, so viele Sekunden nach der Abfahrt beginnt eine (± streuung). vor: so lange vorher kündigt sie sich an (Quietschen,
    // die Landschaft kippt), dauer: so lange zieht es alles nach aussen. rutscht: so schnell rutscht, was am Boden liegt (m/s).
    // rollt: Was davon ganz und unbewacht auf einem Brett der Zeile liegt, deren Kante aussen ist, rollt über die Reling auf den Boden.
    // schub: so stark zieht es die eigene Figur nach aussen (m/s²), mini: so stark schiebt es im Minispiel (m/s²)
    kurve: { zeiten: [null, [[30], [15, 38], [15, 38], [15, 38], [15, 38]], [[15, 38], [12, 44], [15, 38], [12, 44], [15, 38]]], streuung: 3, vor: 3.2, dauer: 3, rutscht: 1.1, rollt: ['tomate', 'broetli'], schub: 2.6, mini: 3.4 },
    // Tunnels (zweite Fahrt): strecken: auf diesen Strecken (ab 0), nach so vielen Sekunden. Wer im Dunkeln serviert, dem schaut der Gast weniger genau auf den Teller
    tunnel: { strecken: [null, [], [1, 3]], nach: 26, vor: 3, dauer: 6 },
    // Kondukteur Pünktli geht nach Fahrplan durch die Küche: strecken: auf diesen Strecken (ab 0), nach so vielen Sekunden steht er in der Wagentür.
    // wartet: so lange kündigt er sich dort an. funde: Mehr als so viel schreibt er auf einem Gang nicht auf. runde: sein Weg durch die Küche [x, z, so lange schaut er sich dort um]
    kondukteur: { strecken: [null, [3], [2, 4]], nach: 4, wartet: 4.5, tempo: 1.05, funde: 2, runde: [[0.25, -1.6, 0.7], [-0.25, 0.4, 1.0], [0.2, 2.1, 1.0], [0, 0.2, 0.3], [0, K0 + 0.45]] },
    // Die Suppe im Teller: voll = 1. Was beim Tragen überschwappt, rechnet der Browser dessen, der trägt (feder, daempf: die Welle im Teller; schub: so stark
    // stösst sie das eigene Anfahren und Bremsen an, kurve: so stark die Kurve, rand: so schräg darf der Spiegel stehen, bevor es schwappt, wenn der Teller voll ist,
    // frei: so viel mehr, wenn er leer wäre; fluss: so viel geht je Sekunde über den Rand, je Einheit zu viel). hoechst: Mehr nimmt die Küche je Meldung nicht an.
    // knapp: Darunter sieht der Gast einen halb leeren Teller. pfuetze: Nach so viel Verschüttetem liegt eine Pfütze am Boden. randvoll: Ab so viel zählt es für den Titel
    suppe: { feder: 150, daempf: 2.6, schub: 0.014, kurve: 0.2, rand: 0.62, frei: 0.9, fluss: 0.9, hoechst: 0.25, knapp: 0.55, pfuetze: 0.3, randvoll: 0.92 },
    // Die Torte: grad: eine ganze. mind: Dünner schneidet das Messer nicht. dick: Ab so viel Grad staunt der Gast (und die Torte ist schneller weg).
    // gut: so breit ist ein rechtes Stück (das zeigt das Minispiel). Ist weniger als ein rechtes Stück übrig, kommt eine frische Torte unter die Glocke: Sie kostet nachschub Franken.
    // rasch: So breit wird ein Stück, das man mit einem Druck abschneidet. pendel, daempf: Das Messer hinkt dem Zeiger nach und schwingt; stoss: so stark schlägt ein Schienenstoss es aus (Grad je Sekunde), takt: alle so viele Sekunden
    torte: { grad: 360, mind: 4, dick: 58, gut: [30, 52], rasch: [27, 62], nachschub: 12, pendel: 60, daempf: 4.5, stoss: 150, takt: 1.25 },
    // Der Kaffee: tassen: so viele gibt eine Kanne. gut: von da bis da ist die Tasse richtig voll, knapp: darunter ist es ein Schluck. fleck: ab so viel daneben merkt es der Gast,
    // pfuetze: ab so viel tropft es auf den Boden. malheur: so viel zieht er dann von der Rechnung ab. wartet: Wer die Torte hat und noch keinen Kaffee, isst so viel länger.
    // fluss: so schnell füllt sich die Tasse. stoss: so stark schlägt ein Schienenstoss die Kanne aus (m/s), takt: alle so viele Sekunden
    kaffee: {
      tassen: 4, gut: [0.6, 0.92], knapp: 0.3, fleck: 0.18, pfuetze: 0.6, preis: 18, trinkgeld: 9, malheur: 12, wartet: 10, fluss: 0.42, stoss: 0.5, takt: 1.25,
      sagt: {
        gut: ['Heiss und voll. Wie es sich gehört!', 'Kein Tropfen daneben, bei dem Gerüttel. Respekt!', 'So schenkt man in der ersten Klasse ein.'], recht: ['Danke sehr.', 'Merci!'],
        knapp: ['Ist das ein Schluck oder ein Versehen?', 'Ein Fingerhut Kaffee. Für die Reiseapotheke?'], voll: ['Randvoll! Den trinke ich erst nach der nächsten Kurve.', 'Oh, Sie meinen es gut. Jetzt bloss keine Weiche!'],
        fleck: ['Auf mein REISEKOSTÜM!', 'Der Kaffee gehört in die TASSE!', 'Das Tischtuch ist jetzt auch wach.'],
      },
    },
    // Amalie Muncler steigt auf der zweiten Fahrt an diesem Halt zu, bestellt Torte und fährt bis zur Endstation
    amalie: { fahrt: 2, halt: 2, gericht: 'schoggitorte' },
    sagt: {
      einsteigen: ['Ist hier noch frei?', 'Ein Fensterplatz! Wie bestellt.', 'Uff, gerade noch erwischt!', 'Fährt dieser Wagen auch bis {halt}?'],
      raus: ['{halt}! Ich muss raus. Hungrig.', 'Mein Halt. Dann esse ich eben am Bahnhofbuffet!', 'Zu spät, ich steige aus. Adieu!', 'Bis das kommt, bin ich daheim. Adieu!'],
      schnell: ['Mein Halt! Den Rest nehme ich mit.', 'Oh, {halt}! Zahlen, bitte, subito.', 'Schon da? Das ging ja zügig.'],
      kurve: ['Hui!', 'Festhalten!', 'Meine Güte, fährt der sportlich!', 'Ich liebe diese Strecke.', 'Hoppla, die Kurve vor dem Viadukt!', 'Schwapp.'],
      tunnel: ['Huch! Wer hat das Licht ausgemacht?', 'Ich sehe meine Hand nicht. Und den Teller auch nicht.', 'Romantisch!', 'Im Dunkeln schmeckt alles nach Abenteuer.', 'Hallo? Ist da jemand?'],
      dunkel: ['Ich sehe nichts. Riecht aber gut!', 'Im Tunnel sieht alles tadellos aus.', 'Danke! Glaube ich.'],
      dick: ['Ui, das ist ja ein Stück für den Kondukteur!', 'Soll ich das mit dem ganzen Abteil teilen?', 'Das nenne ich eine Portion. Die Torte tut mir leid.'],
      amalie: ['Ein Fensterplatz, bitte. Ich reise bis zur Endstation.', 'Guten Abend. Ich suche übrigens eine Küchenmannschaft.'],
      kontrolle: ['Kontrollgang! Die Küche, bitte.', 'Fahrplanmässige Küchenkontrolle. Pünktlich, wie immer.', 'Alle Billette … ach nein. Alle Böden, bitte!'],
      sauber: ['Tadellos. Wie mein Fahrplan.', 'Sauber! Das trage ich lobend ein.', 'Keine Beanstandung. Weiterfahren!'],
      schmutzig: ['Das gibt einen Eintrag ins Kontrollheft!', 'So fährt man nicht durch mein Bahnnetz!', 'Ich komme wieder. Pünktlich.'],
    },
  },
  // Zur Torte gehört ein Kaffee. Kommt er nie, zieht der Gast durstig ab (kueche.js); eingeschenkt wird nach FAHRT.kaffee
  KAFFEE: { ...KAFFEE, durstig: 4, sagt: { ...KAFFEE.sagt, bestellt: ['Mit Kaffee, versteht sich.', 'Und den Kaffee dazu, heiss!'], durstig: ['Und mein Kaffee? Torte ohne Kaffee ist wie ein Zug ohne Lok.', 'Der Kaffee kommt wohl mit dem nächsten Zug.'] } },
  // Was der Kondukteur in der Küche sieht
  UNORDNUNG: {
    feuer: { text: 'FEUER IM WAGEN!', sterne: 2, sieht: 'Feuer' }, hummer: { text: 'Ist das ein HUMMER?', sterne: 2, sieht: 'einen Hummer' }, boden: { text: 'Das liegt ja am Boden! Im fahrenden Zug!', sterne: 1, sieht: 'Essen am Boden' },
    pfuetze: { text: 'Nasser Boden! Rutschgefahr, Paragraph 12!', sterne: 1, sieht: 'eine Pfütze' }, kohle: { text: 'Kohle gehört in die Lok!', sterne: 1, sieht: 'Kohle im Topf' }, scherben: { text: 'Scherben! Das gibt ein Protokoll.', sterne: 1, sieht: 'Scherben' },
  },
  // Titel in der Zeitung: Hier wird Kaffee eingeschenkt statt Wein, und wer die Suppe randvoll an den Tisch bringt, wird dafür berühmt
  TITEL: { ...TITEL, wein: { titel: 'Kannenkünstler', text: (n) => `${n} ${n > 1 ? 'Tassen' : 'Tasse'} Kaffee ohne einen Tropfen daneben`, mal: 2.4 }, suppe: { titel: 'Suppenkapitän', text: (n) => `${n} Teller Suppe randvoll durch den Zug getragen`, mal: 3 }, torte: { titel: 'Tortenchirurg', text: (n) => `${n} ${n > 1 ? 'Stücke' : 'Stück'} Torte genau richtig geschnitten`, mal: 3 } },
  BESTELLT: ['Für mich', 'Ich nehme', 'Bringen Sie mir', 'Einmal', 'Bis zu meinem Halt, bitte:'],
  LOB: ['Wie im Grand Hotel, nur schneller!', 'Dafür verpasse ich fast meinen Halt!', 'So schmeckt Reisen!', 'Erste Klasse!', 'Das beste Billett meines Lebens!', 'Bravo! Und das bei dem Gerüttel.'],
  TADEL: ['Zweite Klasse. Höchstens.', 'Das melde ich dem Kondukteur!', 'Dafür habe ich Zuschlag bezahlt?', 'Da war das Bahnhofbuffet besser. Und das war zu.', 'Das gibt eine Beschwerde. Mit Durchschlag!'],
  ABSCHIED: { gut: ['Stimmt so! Gute Fahrt!', 'Ich fahre morgen wieder. Extra.', 'Das erzähle ich im ganzen Abteil!'], mittel: ['Na ja. Die Aussicht war schön.', 'Man wird satt. Adieu.'], schlecht: ['Nächstes Mal nehme ich das Postauto!', 'Das schreibe ich ins Beschwerdebuch!'] },
  DURCHSCHAUT: ['Erzählen Sie das dem Lokführer!', 'Ja, ja. Und ich bin der Bahnhofvorstand.', 'Chabis!'],
  UEBERZEUGT: ['Ach so! Sagen Sie das doch gleich!', 'Aha, Spezialität der Strecke. Na dann.', 'Kenne ich aus dem Nachtzug.', 'Wollte ich gerade sagen.'],
  UNGEDULD: { wartet: ['Ich muss gleich aussteigen!', 'Mein Halt kommt näher. Mein Essen nicht.', 'Kommt das noch vor der Endstation?'], will: ['Hallo? Bedient hier jemand?', 'Bestellen, bitte! Ich steige bald aus.'], geht: ['Mein Halt. Dann eben nicht!', 'Ich muss raus. Hungrig!', 'Adieu. Ich esse am Bahnhofbuffet.'] },
  MAKEL: {
    verbrannt: { frage: ['Ist das Kohle für die Lok?', 'Hat der Heizer gekocht?', 'Was ist das Schwarze da?'], namen: ['Dampflok-Art', 'Im Tunnel geräuchert', 'Kohle vom Tender', 'Extra geheizt, Chef'] },
    dreck: { namen: ['Würzmischung «Wagenboden»', 'Mit Schotter verfeinert', 'Vom Perron, ganz frisch', 'Bodenhaftung inbegriffen'] },
    roh: { frage: ['Das ist ja innen kalt!', 'Die Tomate ist noch auf der Hinfahrt!'], namen: ['Gart bis zur Endstation nach', 'Kalte Küche, zweite Klasse', 'Schongang, wegen der Kurven', 'Tomate «Abfahrt»'] },
    matsch: { namen: ['Zum Trinken, wegen der Kurven', 'Püree «Weichenstellung»', 'Für Reisende ohne Gebiss'] },
    trocken: { namen: ['Hält bis zur Endstation', 'Reiseproviant, haltbar', 'Zäh wie ein Fahrplanwechsel'] },
    salz: { namen: ['Streusalz, für die Weichen', 'Macht Durst bis zur Endstation', 'Salzig wie der Zuschlag'] },
    fad: { namen: ['Schonkost für Reisekranke', 'Salz gibt es im nächsten Wagen', 'Neutral wie die Schweiz'] },
    fehlt: { frage: ['Da fehlt doch etwas?', 'Ist der Rest im Gepäckwagen?', 'Ist das eine Kinderportion?'], namen: ['Der Rest kommt mit dem nächsten Zug', 'Portion zum halben Preis', 'Leichtes Gepäck', 'Kurzstrecken-Portion'] },
    falsch: { namen: ['Gruss aus dem Gepäcknetz', 'Beilage des Hauses', 'Reiseproviant, inklusive'] },
    klotz: { frage: ['Wie soll ich das in den Mund kriegen?', 'Ist das eine ganze Tomate?'], namen: ['Bergbahn-Schnitt', 'Schwellen-Format', 'Für grossen Hunger am Pass'] },
    sauce: { namen: ['Vollbad', 'Sauce à discrétion', 'Mit Schwimmweste serviert'] },
    gruen: { namen: ['Alpwiese', 'Aussicht inklusive', 'Grün wie das Signal'] },
    // Speisewagen: Die Suppe ist unterwegs übergeschwappt
    halbleer: { was: 'Suppe halb verschüttet', frage: ['Der Teller ist ja halb leer!', 'Wo ist der Rest meiner Suppe?', 'Haben Sie unterwegs probiert?'], namen: ['Kurven-Portion', 'Halb voll, sagen Optimisten', 'Suppe «Bergstrecke»', 'Tiefstand, wegen der Tunnels', 'Der Rest ist Aussicht'] },
  },
  ENTSETZT: {
    sagt: ['Ich bestelle {gericht} und kriege … {da}?!', '{da}. Aha. Ist das die zweite Klasse?', '{da}?! Hat der Zug zu fest gebremst?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Der Teller ist LEER.', 'Ist das die Luft vom letzten Tunnel?', 'Leer. Wie der Wagen nach der Endstation.'],
    glaubt: ['Ach, DAS ist {gericht}? Na, Hauptsache, wir fahren.', 'Neue Rezeptur der Bahn, sagen Sie? Soso.', 'Gut. Aber das melde ich dem Kondukteur.'],
    nein: ['Ich fahre diese Strecke seit dreissig Jahren. Mich legt keiner rein!', 'Für wie blöd halten Sie mich?', 'Das kommt ins Beschwerdebuch!', 'Dann esse ich am Bahnhofbuffet!'],
    stumm: ['Da sagen Sie nichts mehr, gell. Adieu!', 'Auch gut. Ich steige aus.'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'War das eine Weiche?'], teller: ['Notbremse?', 'Ui.'], person: ['Flog da eben der Koch?', 'Der hat die Kurve nicht gekriegt!'], sonst: ['Hä?', 'Was zum …?'] },
    sagtStreng: ['Also bitte!', 'Und das in der ersten Klasse!', 'Das melde ich dem Kondukteur!'], sagtFroh: ['Ha! Das nenne ich Bordunterhaltung!', 'Zugabe!', 'Endlich ist etwas los auf der Strecke!'],
    getroffen: { stuecke: ['IIIH!', 'Mein Reisekostüm!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Kopf!', 'Ich sehe Sternchen. Und einen Tunnel.'] },
    lacht: ['Volltreffer! Das gibt Bonusmeilen!', 'Hahaha! Noch eins!'], genugSagt: ['Hier fliegt mir zu viel herum!', 'Ich setze mich in den Gepäckwagen, da ist es ruhiger.'], gehtSagt: ['Jetzt reichts! Ich steige aus!', 'Die Reinigung zahlt die Bahn!'], bleibt: ['Ich bleibe nur, weil der Zug fährt.', 'Eine Serviette. Sofort.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich bin doch kein Handgepäck!', 'Hilfe! Ich werde umgeladen!'],
  UMGERANNT: ['HE!', 'Mein Kaffee!', 'Im Gang wird nicht gerannt!'],
  STAUNEN: ['Gehört das zur Aussicht?', 'Flog da eben ein Koch?', 'Das gibt es nur auf dieser Strecke.', 'Bravo! Zugabe!'],
  ZEILEN: {
    zeitung: 'Der Fahrplan-Bote', zu: 'Speisewagen unterwegs abgehängt. Die Bahn: «Der Wagen blieb aus Scham stehen.»',
    leer: 'Speisewagen ohne Speisen: «Wenigstens war die Aussicht warm», sagt eine Reisende.',
    vertuscht: (n) => `${n} Pannen im Speisewagen, und kein Fahrgast hat etwas gemerkt. Kondukteur: «Es lag an den Kurven. Sage ich jetzt einmal.»`,
    schlimm: (gericht, makel) => `«${gericht}» sorgt für Verspätung im Speisewagen: ${makel}, aber pünktlich serviert.`,
    braende: (n) => `${n} Brände im fahrenden Speisewagen. Die Bahn spricht von «zusätzlicher Dampftraktion».`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} würde ich meinen Halt verpassen.»`,
    satt: (n) => `${n} Reisende satt zwischen zwei Bahnhöfen: Der Speisewagen fährt pünktlicher als der Zug.`,
  },
};

export const ZUG = {
  id: 'zug', nr: 7, name: 'Speisewagen', art: 'Panoramazug', vorlage: '07-Speisewagen', licht: 'Sonnenuntergang',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 2, abendHeisst: 'Fahrt', uhr: 17,
  morgen: { 2: 'Zweite Fahrt: Heute gibt es Schokoladentorte mit Kaffee aus der Kanne, die Strecke führt durch zwei Tunnels, und in einer Nische sitzt eine Dame mit Blütenhut.' },
  ausgabe: 'tisch',
  kniff: 'Der Zug fährt: In jeder Kurve rutscht, was nicht festgehalten wird, und die Suppe schwappt. Jeder Gast steigt an seinem Halt aus, bedient oder nicht.',
  ankunft: 'Der Koch des Speisewagens ist beim letzten Halt Zigaretten holen gegangen. Der Kondukteur sieht unsere Mützen und sagt: «Mitkommen.» Wir kochen unsere Billette ab. Jeder Gast steigt an seinem Halt aus, und in den Kurven schwappt die Suppe: stehen bleiben oder langsam gehen.',
  abschied: 'Im Speisewagen sitzt eine Dame mit Blütenhut. Ihr gehört ein Fünfsternhaus, dem heute früh der ganze Küchenstab gekündigt hat. Sie fragt nach unserem Namen. «Muncler? Wie mein Haus! Dann fangen Sie morgen an.» An der Endstation wartet ihre Limousine.',
  zurueck: false, weiter: 'limousine',
  farben: { petrol: 0x174d5b, nussbaum: 0x754026, messing: 0xd79c42, leinen: 0xffe9c6, abendrot: 0xf09561, uniform: 0x23334b },
  // stamm: Diese zwei kommen nie von selbst an einen Tisch. Der Kondukteur ist im Dienst (er geht durch die Küche), und Amalie Muncler steigt nur auf der zweiten Fahrt zu (FAHRT.amalie)
  gaeste: [
    { name: 'Amalie Muncler', figur: 'reisende', zeichen: 'M', muss: true, stamm: 'dame', sieht: 'dunkle Haare, grüner Hut mit weisser Blüte, grünes Kleid, Perlenkette, Kaffeetasse. Ihr gehört das Haus im Finale' },
    { name: 'Kondukteur Pünktli', figur: 'kondukteur', zeichen: 'P', muss: true, stamm: 'dienst', sieht: 'dunkelblaue Uniform mit goldenen Knöpfen, Schirmmütze mit Abzeichen, rote Krawatte' },
    { name: 'Herr Blende', figur: 'fotograf', zeichen: 'B', muss: true, sieht: 'brauner Schlapphut, Schnauz, beige Jacke, Kamera vor dem Bauch, Umhängetasche' },
    { name: 'Frau Anschluss', figur: 'pendlerin', zeichen: 'A', sieht: 'dunkler Dutt, Brille, rote Jacke, gelber Schal, Handtasche: Sie hat immer den nächsten Anschluss im Kopf' },
    { name: 'Minibar-Moni', figur: 'schaffnerin', zeichen: 'O', sieht: 'blaue Uniform, rote Schirmmütze, rotes Halstuch, Ohrringe: Sie schiebt sonst die Minibar und hat heute frei' },
    { name: 'Herr Sekundli', figur: 'uhrmacher', zeichen: 'S', sieht: 'weisses Haar, Zylinder, Monokel, brauner Anzug mit goldener Weste, Fliege: der Uhrmacher' },
    { name: 'Krimi-Klara', figur: 'schriftstellerin', zeichen: 'K', sieht: 'rotes Haar, violetter Sonnenhut mit Feder, violettes Kleid, Brille: Sie schreibt an einem Mord im Speisewagen' },
    { name: 'Rucksack-Reto', figur: 'weltenbummler', zeichen: 'R', sieht: 'dunkle Locken, kleiner Bart, grünblaue Jacke mit vielen Taschen, oranger Schal, Rucksack' },
  ],
  dazu: ['professor', 'mantelmutter', 'wanderer'],
  gerichte: [
    { name: 'Tomatensuppe mit Brötli', ab: 1, wie: 'Tomate schneiden, im Topf kochen und salzen, in den Teller schöpfen, ein Brötli dazu und durch den fahrenden Wagen tragen, ohne dass sie überschwappt' },
    { name: 'Schokoladentorte mit Kaffee', ab: 2, wie: 'ein Stück von der Torte schneiden (weder hauchdünn noch für den Kondukteur), Kaffee am Tisch aus der Kanne einschenken, zwischen zwei Schienenstössen' },
  ],
};
