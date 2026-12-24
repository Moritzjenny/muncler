// Ort 4 von 8: der «Goldene Ochsen», die Dorfbeiz. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/04-Goldener-Ochsen/.
// Hier wird zum ersten Mal am Tisch bedient: Bestellung aufnehmen, kochen, anrichten, durch die Schwingtür tragen, servieren. Neu sind die Rösti
// (Kartoffel klein schneiden, in der Pfanne zu einem Kuchen drücken, als Ganzes wenden), der Zapfhahn in der Stube und der Stammtisch:
// Der sitzt den ganzen Abend da, will volle Gläser, hat zu jeder Rösti eine Meinung und zahlt am Schluss nach Laune.
import { STUHL, TISCH } from '../grundriss.js';
import { WUNSCH, TITEL } from '../daten.js';

// ---------- Grundriss ----------
// Küche: hinten, oben im Bild, der Gusseisenherd mit zwei Pfannen und dem Topf, daneben das Apfelmus und die Magronen, rechts davon die Schwingtür.
// Links die Harasse mit Kartoffeln und der Fleischkasten, in der Mitte die Insel mit den zwei Brettern, rechts Spüle, Teller, der Pass und die Glocke.
// Stube: hinten links der Stammtisch mit der Eckbank, rechts davon der Eingang, an der linken Wand das Buffet mit dem Zapfhahn, rechts der Kachelofen.
// Vorne, unten im Bild, die Schwingtür und rechts daneben die Durchreiche. Die vier kleinen Tische stehen dazwischen.
const HINTEN = -2.62, EIN = [[4.6, -4.0], [3.0, -4.0], [3.0, -2.75]], GASSE = { tisch1: 1.3, tisch2: 3.2, tisch3: 2.2, tisch4: 0.3 };      // HINTEN: der Gang an der Rückwand. GASSE: in dieser Gasse (x) geht ein Gast zu seinem Tisch nach vorne
const STAMM_Z = -1.9, STAMM_X = [-3.3, -2.5, -1.7, -0.9], BANK = [-4.4, -3.2, -0.35, -1.55], BUFFET = [-4.4, -0.3, -3.6, 2.2], OFEN = [3.7, 0.7, 4.4, 2.0], DURCH = [0.3, 2.56, 1.95, 3.0], INSEL = [-1.55, 0.15, 1.05, 1.05], HERD = [-3.3, -3.0, 1.15, -2.15], RECHTS = [3.05, -1.95, 3.8, 2.3];
const TISCHE = [[1.3, -1.1], [3.2, -0.4], [2.5, 1.3], [-1.5, 1.0]];
const HOCKER = [[-3.3, -0.02, 0.2], [-3.3, 1.92, 0.2]], KORB = [4.08, 2.4, 0.25];      // die zwei Hocker am Buffet und der Holzkorb neben dem Kachelofen: [x, z, Halbmesser]
/** Der Weg vom Eingang an den Platz: der Rückwand entlang und dann durch die Gasse nach vorne. An den Stammtisch kommt nur die Pöstlerin, und sie rutscht vom offenen Ende her auf die Bank */
const hinein = (s) => (s.stamm ? [[BANK[2] + 0.2, HINTEN], [s.x, s.z - STUHL + 0.12]] : [[GASSE[s.id], HINTEN], [GASSE[s.id], s.z - STUHL + 0.12], [s.x, s.z - STUHL + 0.12]]);
const PLAN = {
  RAUM: {
    k: { x0: -3.8, x1: 3.8, z0: -3.0, z1: 2.9, tuer: 2.55, tuerZ: -3.0, hinein: 1, tuerBreite: 1.3 },
    s: { x0: -4.4, x1: 4.4, z0: -3.2, z1: 3.0, tuer: -0.6, tuerZ: 3.0, hinein: -1, tuerBreite: 1.3 },
  },
  EINGANG: EIN,
  STATIONEN: {
    // der Gusseisenherd
    pfanne1: { raum: 'k', art: 'pfanne', x: -2.75, z: -2.55, h: 0.79 },
    pfanne2: { raum: 'k', art: 'pfanne', x: -1.95, z: -2.55, h: 0.79 },
    topf: { raum: 'k', art: 'topf', x: -1.15, z: -2.55, h: 0.79 },
    apfelmus: { raum: 'k', art: 'vorrat', zutat: 'apfelmus', ab: 2, x: -0.1, z: -2.6, h: 0.92 },      // ein Steinguttopf: Davon nimmt man eine Kelle
    hoernli: { raum: 'k', art: 'vorrat', zutat: 'hoernli', ab: 2, x: 0.65, z: -2.6, h: 0.9 },      // eine Blechdose Magronen: Man greift eine Handvoll
    loescher: { raum: 'k', art: 'loescher', x: 1.5, z: -2.82, h: 0.55 },
    kartoffel: { raum: 'k', art: 'vorrat', zutat: 'kartoffel', x: -3.35, z: -1.2, h: 0.84 },
    wurst: { raum: 'k', art: 'vorrat', zutat: 'wurst', x: -3.35, z: -0.25, h: 0.88 },
    mopp: { raum: 'k', art: 'mopp', x: -3.45, z: 2.3, h: 0.6 },
    brett1: { raum: 'k', art: 'brett', x: -0.95, z: 0.6, h: 0.79 },
    brett2: { raum: 'k', art: 'brett', x: 0.25, z: 0.6, h: 0.79 },
    luxus: { raum: 'k', art: 'luxus', x: 3.32, z: 2.62, h: 0.8, dreh: Math.PI },      // der goldene Wagen, auf dem die Hummerkiste steht (luxus.js)
    muell: { raum: 'k', art: 'muell', x: 1.45, z: 0.6, h: 0.55 },
    spuele: { raum: 'k', art: 'spuele', x: 3.4, z: -1.45, h: 0.7 },
    teller: { raum: 'k', art: 'teller', x: 3.4, z: -0.6, h: 0.76 },
    pass1: { raum: 'k', art: 'pass', x: 3.4, z: 0.2, h: 0.75 },
    pass2: { raum: 'k', art: 'pass', x: 3.4, z: 1.0, h: 0.75 },
    glocke: { raum: 'k', art: 'glocke', x: 3.42, z: 1.72, h: 0.78 },      // wer läutet, den hört man in beiden Räumen
    // Stube: die Durchreiche rechts neben der Schwingtür (dieselben Teller wie auf pass1 und pass2), der Zapfhahn, der Stammtisch und vier kleine Tische
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: 0.75, z: 2.78, h: 0.75 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: 1.5, z: 2.78, h: 0.75 },
    zapf: { raum: 's', art: 'zapf', x: -3.92, z: 0.9, h: 0.95 },
    stamm1: { raum: 's', art: 'tisch', stamm: 1, x: STAMM_X[0], z: STAMM_Z, h: TISCH },      // stamm: ein Platz am Stammtisch. Wer dort sitzt, steht bei den Gästen (stamm: 1 bis 4)
    stamm2: { raum: 's', art: 'tisch', stamm: 2, x: STAMM_X[1], z: STAMM_Z, h: TISCH },
    stamm3: { raum: 's', art: 'tisch', stamm: 3, x: STAMM_X[2], z: STAMM_Z, h: TISCH },
    stamm4: { raum: 's', art: 'tisch', stamm: 4, x: STAMM_X[3], z: STAMM_Z, h: TISCH },
    tisch1: { raum: 's', art: 'tisch', nr: 1, x: TISCHE[0][0], z: TISCHE[0][1], h: TISCH },
    tisch2: { raum: 's', art: 'tisch', nr: 2, x: TISCHE[1][0], z: TISCHE[1][1], h: TISCH },
    tisch3: { raum: 's', art: 'tisch', nr: 3, x: TISCHE[2][0], z: TISCHE[2][1], h: TISCH },
    tisch4: { raum: 's', art: 'tisch', nr: 4, x: TISCHE[3][0], z: TISCHE[3][1], h: TISCH },
  },
  HINDERNISSE: {
    k: {
      eckig: [HERD, [-3.8, -1.7, -3.0, 0.2], RECHTS, [-3.8, -3.0, -3.3, -2.15], INSEL, [2.86, 2.38, 3.8, 2.9]],      // Herd und Schrank, links Harasse und Fleischkasten, rechts Spüle bis Glocke, die Holzkiste neben dem Herd, die Insel, goldener Wagen
      rund: [[1.45, 0.6, 0.22], [1.5, -2.85, 0.14], [-3.5, 2.4, 0.16]],
    },
    s: {
      eckig: [DURCH, BANK, BUFFET, OFEN],
      rund: [[4.05, -2.85, 0.2], ...HOCKER, KORB, ...TISCHE.flatMap(([x, z]) => [[x, z, 0.58], [x, z - STUHL, 0.24]])],      // der Garderobenständer, Hocker und Holzkorb, die Tische und ihre Stühle
    },
  },
  INSEL: 4,
  START: (i) => [1.6 - i * 0.8, 2.0],
  hinein,
  hinaus: (x, z) => { const S = PLAN.STATIONEN, t = PLAN.TISCHE.map((id) => S[id]).sort((a, b) => Math.hypot(a.x - x, a.z - STUHL - z) - Math.hypot(b.x - x, b.z - STUHL - z))[0]; return [...hinein(t).slice(0, -1).reverse(), ...EIN.slice().reverse()]; },
  // Nur fürs Bild
  STAMMTISCH: { x: [-3.85, BANK[2] - 0.1], z: [STAMM_Z - 0.56, STAMM_Z + 0.3], bank: [BANK[1], STAMM_Z - 0.5] },      // x, z: die Tischplatte (sie reicht über die Bank: Der Teller steht 22 cm vor der Mitte des Platzes). bank: von der Rückwand bis hierher (z) reicht die Eckbank
  BUFFET, OFEN, DURCHREICHE: DURCH, HERD, RECHTS, INSEL_ORT: INSEL, BANK, HOCKER, KORB,
  ABZUG: { x: [-3.2, -0.77], z: [-2.9, -2.16], y: 1.76, ende: -2.08, zettel: [-2.35, 1.3, -2.9] }, DECKE: 2.74, HOBEL: [-1.5, -2.14, 1.8],
  STELLPLATZ: { wecker: [-0.62, -2.66] }, KAMERA: { k: 0.86, s: 0.88 }, TUER: { blatt: 0x2c5237, glas: [0xf0cf96, 0xe9bd78] }, EIMER: 0x23452d,
  SAUCE: 'Zwiebelsauce',      // so heisst hier, was aus der Sauciere kommt
  BRUEHE: [0xf3e3b4, 0xfdf4d6],      // was mit Magronen und Kartoffel aus dem Topf auf den Teller kommt, ist hier Rahm (Grund, Fettaugen)
  LICHT: { himmel: 0xffe6c2, boden: 0x86603c, sonne: 0xffdca6, grund: 0x1a130d, ferne: 0xa9d3ea },      // ferne: der Himmel über dem Dorf, wenn man in der Ich-Sicht steil durchs Fenster hinaufschaut
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'tisch', wein: false, getraenk: 'zapf', hummer: false, kontrolle: false, kritiker: false, wuensche: true,
  roesti: true,               // klein geschnittene Kartoffel lässt sich in der Pfanne zu einer Rösti zusammendrücken
  laden: ['kiste', 'hobel', 'brenner', 'muehle', 'haube', 'wecker'],          // dieses gekaufte Gerät hat hier einen Platz (auf dem Schrank neben dem Herd)
  tagesmenue: null,
};
// Zahlen und Sprüche, die im Ochsen anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  DACKEL: { zahlt: 10 },
  // tische: so viele der vier kleinen Tische sind gleichzeitig besetzt (der Stammtisch zählt nicht mit). eile: so viel kürzer sind die Pausen je Abend,
  // mehr: so viele Tische mehr sind es je Abend (am dritten ist Jassturnier, die Stube ist voll)
  GRIFF: { kartoffel: 2 },      // zwei Rösti, genau eine Pfanne voll: Nichts bleibt liegen
  ABEND: { dauer: 300, tische: [0, 2, 3, 3, 4], pause: [0, 40, 26, 18, 14], zweiter: [0, 70, 45, 28, 18], atem: 0.2, geduldBestellen: [0, 150, 120, 100, 90], geduldEssen: [0, 215, 190, 170, 160], ungeduldig: 0.35, essen: 11, teller: [0, 5, 6, 7, 8], eile: [1, 1, 0.95, 0.8], mehr: [0, 0, 0, 1], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  FEILSCHEN: { wucht: [28, 170] },      // hier kostet alles mehr: Für den Preis eines Tellers fällt noch keiner weit
  // Die Stange vom Zapfhahn. Gezapft wird in einem Minispiel; heraus kommt, wie voll das Glas ist (voll: Bier, schaum: die Krone darüber, zusammen höchstens 1)
  // und was daneben ging. gut: von so viel bis so viel Schaum sind es «zwei Finger», und darunter muss mindestens bier Bier sein. knapp: Weniger als so viel im Glas
  // ist eine halbe Stange. schal: kaum Schaum, schaumig: mehr Schaum als das. pfuetze: ab so viel daneben ist der Boden vor dem Buffet nass.
  // chance: so viele Gäste an den kleinen Tischen wollen eine (je Anzahl Köche). geduld: so viel länger wartet danach, wer eine bekommt
  BIER: {
    gut: [0.1, 0.27], bier: 0.64, knapp: 0.55, schal: 0.05, schaumig: 0.36, pfuetze: 0.3, chance: [0, 0.3, 0.4, 0.5, 0.55], preis: 5, trinkgeld: 3, geduld: 25, durstig: 3,
    sagt: {
      bestellt: ['Und eine Stange!', 'Und ein Bier dazu. Ein grosses Kleines.', 'Dazu eine Stange, gell!'],
      gut: ['Zwei Finger Schaum. So zapft man!', 'Prost! Wie gemalt.', 'Die Krone sitzt. Respekt!'], recht: ['Prost.', 'Danke. Geht schon.', 'Zum Wohl!'],
      knapp: ['Eine halbe Stange? Zahl ich auch nur halb.', 'Hat da schon einer daraus getrunken?', 'Ist das ein Probiererli?'],
      schaum: ['Ich hab ein Bier bestellt, kein Schaumbad!', 'Soll ich das löffeln?', 'Da ist mehr Hut als Bier.'],
      schal: ['Kein Schaum? Ist das Apfelsaft?', 'Flach wie das Seeland.', 'Das Bier ist müde. Ich auch.'],
      durstig: ['Und meine Stange? Ach, lassen wir das.', 'Das Bier kommt wohl mit der nächsten Post.'],
    },
  },
  // Der Stammtisch. laune: so gut gelaunt fangen sie an (0 bis 100). trinkt: so lange reicht eine Stange (je Anzahl Köche), durst: wie schnell jeder trinkt
  // (Platz 1 bis 4). start: so voll stehen die Gläser der drei, die schon da sind. vreni: Dann kommt die Pöstlerin und will gleich eine.
  // geduld: so lange hält einer das leere Glas hoch, bevor er murrt (das kostet «warten» Laune und fängt von vorne an). fast: Unter so viel im Glas
  // darf man schon nachschenken. bier: Laune je nachdem, wie gezapft ist.
  // essen: Ab diesem Abend bestellen so viele auch etwas zu essen (zahl, je Anzahl Köche): der erste nach «erste» Sekunden, dann alle «abstand».
  // note: Laune je nach Teller [ab dieser Note, so viel]. wunsch: dazu, wenn die Rösti so ist, wie er sie will. absage: Niemand nahm die Bestellung
  // auf, oder das Essen kam nie. runde: Ab diesem Abend ist Jassturnier: Zu diesen Zeiten gibt der Verlierer eine Runde aus (vor: so viele Sekunden
  // vorher wird sie angekündigt, geduld: so viel länger warten sie darauf, laune: das gibt es, wenn alle rechtzeitig eine haben).
  // zahlt: am Schluss [ab dieser Laune, dieser Anteil der Zeche, so viele halbe Sterne]; schluss: So viele Sekunden später ist der Abend zu Ende. meint: So oft sagt einer etwas zur Rösti am Nachbartisch.
  STAMM: {
    laune: 55, trinkt: [0, 330, 230, 175, 140], durst: [1, 0.85, 1.15, 0.95], start: [0.5, 0.16, 0.8], vreni: 70, geduld: [0, 85, 70, 60, 52], fast: 0.3, preis: 5, trinkgeld: 2, warten: -8,
    bier: { gut: 5, recht: 2, knapp: -2, schaum: -4, schal: -3 },
    essen: { ab: 2, zahl: [0, 2, 3, 4, 4], erste: 45, abstand: [0, 75, 55, 45, 38] }, note: [[8.5, 10], [6, 4], [3, -6], [0, -12]], wunsch: 5, absage: -10,
    runde: { ab: 3, zeiten: [105, 215], vor: 12, geduld: 1.5, laune: 8 }, schluss: 4,
    zahlt: [[80, 1.3, 1], [55, 1, 0], [30, 0.6, 0], [0, 0.25, -1]], meint: 0.7,
    // Wer was bestellt und wie er es will (Platz 1 bis 4): Darüber streiten sie seit dreissig Jahren
    will: [{ gericht: 'roestinature', wunsch: 'hell' }, { gericht: 'roestiwurst', wunsch: 'dunkel' }, { gericht: 'magronen', wunsch: 'drauf' }, { gericht: 'magronen', wunsch: 'daneben' }],
    sagt: {
      durst: ['Noch eine Stange!', 'Mein Glas hat ein Loch!', 'Hier verdurstet einer!', 'Trumpf ist Durst!', 'Eine Stange, aber subito!'],
      vreni: ['Die Post ist da. Und sie hat Durst!', 'Feierabend! Eine Stange, bevor ich umfalle.'],
      warten: ['Bis das Bier kommt, bin ich pensioniert.', 'Früher kam das Bier schneller. Früher war alles schneller.', 'Soll ich es selber zapfen?', 'Der Hahn ist dort drüben. Nur so als Hinweis.'],
      hunger: ['Jetzt hab ich Hunger. Wer nimmt auf?', 'Vom Jassen wird man nicht satt!', 'He, Küche! Hier wird bestellt.'],
      absage: ['Dann halt nicht. Ich ess daheim. Kalt.', 'Vergessen? Mich? Seit dreissig Jahren sitz ich hier!', 'Gut, dann trink ich mein Znacht.'],
      runde: ['Der Verlierer zahlt eine Runde!', 'Vier Bauern! Das gibt eine Runde!', 'Stöck, Wys, Stich: eine Runde!'],
      rundeDa: ['Auf die Küche! Prost!', 'So lob ich mir das Turnier!'],
      getroffen: ['Am Stammtisch wird gejasst, nicht geworfen! … Meistens.', 'Das schreib ich auf die Tafel!', 'Trumpf ist Kartoffel!'],
      // Die Rösti am Nachbartisch: Rösli mag sie hell, Chrigel dunkel. gut und schlecht: was sie dazu sagen
      hell: { gut: ['Goldgelb. Endlich einer, der es kann.', 'Schau, Chrigel: SO sieht eine Rösti aus.'], schlecht: ['Verbrannt! Dafür gab es früher Nachsitzen.', 'Die ist ja schwarz wie der Sepp beim Zahlen!'] },
      dunkel: { gut: ['Schön dunkel. So gehört das.', 'Siehst du, Rösli: Eine Rösti braucht Farbe.'], schlecht: ['Bleich wie ein Zürcher im Februar!', 'Die hat die Pfanne nur von weitem gesehen.'] },
      zahlt: [['Stimmt so. Ihr seid in Ordnung.', 'Der Rest ist für die Küche. Aber nicht weitersagen.'], ['Macht zusammen … ich runde auf den Franken.', 'Zahlen, bitte. War recht.'], ['Ich zahle, was es wert war. Also weniger.', 'Zwanzgi für Zwanzgi. Nachzählen!'], ['Schreibt es an. Auf den Sankt Nimmerleinstag.', 'Dafür zahl ich die Hälfte. Vom Viertel.']],
    },
  },
  // Die Glocke am Pass: pause: so lange Ruhe zwischen zwei Schlägen. geduld: Steht ein angerichteter Teller am Pass, warten die Gäste, die schon bestellt haben,
  // so viel länger (einmal je Teller). zuviel: Wer so oft hintereinander ohne Teller läutet, geht dem Stammtisch auf die Nerven (kostet «laune»)
  GLOCKE: { pause: 1.5, geduld: 10, zuviel: 4, laune: -2, sagt: ['Es läutet! Das ist meine Rösti.', 'Aha, es tut sich etwas.', 'Hört ihr? Die Küche lebt.'], nervt: ['Ist das die Kirche oder die Küche?', 'Hör auf mit dem Gebimmel!', 'Noch einmal, und ich nehm die Glocke mit heim.'] },
  WUNSCH: { ...WUNSCH, chance: [0, 0, 0.4, 0.5] },
  // Titel in der Zeitung: Hier wird gezapft statt eingeschenkt, und es gibt zwei, die es nur im Ochsen gibt
  TITEL: { ...TITEL, wein: { titel: 'Zapfmeister', text: (n) => `${n} ${n > 1 ? 'Stangen' : 'Stange'} mit zwei Fingern Schaum`, mal: 2.4 }, roesti: { titel: 'Röstikönig', text: (n) => `${n} Rösti zusammengedrückt`, mal: 3.2 }, glocke: { titel: 'Glöckner vom Ochsen', text: (n) => `${n}× geläutet`, mal: 7 } },
  // nur: Diesen Wunsch gibt es nur zu diesen Gerichten
  WUENSCHE: {
    dunkel: { nur: ['roestiwurst', 'roestinature'], leicht: true, kurz: 'Rösti DUNKEL', tu: 'Die dunkle Seite der Rösti nach oben!', sagt: ['Aber DUNKEL, wie es sich gehört!', 'Und schön dunkel, mit Kruste!'], danke: ['Diese Kruste! So gehört das.', 'Dunkel und knusprig. Wie beim Grosi.'], was: 'Rösti zu hell', frage: ['Ich sagte DUNKEL!', 'Die ist ja bleich. Hat die Angst?'], namen: ['Dunkel von innen', 'Rösti «Mondschein»', 'Die Kruste ist unten, zum Schutz'] },
    hell: { nur: ['roestiwurst', 'roestinature'], leicht: true, kurz: 'Rösti HELL', tu: 'Die helle Seite der Rösti nach oben!', sagt: ['Aber HELL, bitte. Goldgelb!', 'Und nicht zu dunkel, ich bin heikel!'], danke: ['Goldgelb! Wie die Sonne über dem Säntis.', 'So hell und fein. Merci!'], was: 'Rösti zu dunkel', frage: ['Ich sagte HELL!', 'Ist das eine Rösti oder ein Brikett?'], namen: ['Hell, stark gebräunt', 'Gold, nachgedunkelt', 'Rösti «Sonnenbrand»'] },
    drauf: { nur: 'magronen', leicht: true, kurz: 'Apfelmus OBENDRAUF', tu: 'Das Apfelmus oben auf die Magronen!', sagt: ['Und das Apfelmus OBENDRAUF, wie daheim!', 'Mit dem Mus obendrauf. Nicht daneben!'], danke: ['Obendrauf! Endlich macht es einer richtig.', 'So isst man das. Sag ich seit dreissig Jahren.'], was: 'Apfelmus nicht obendrauf', frage: ['Ich sagte OBENDRAUF!', 'Warum liegt das Mus da unten?'], namen: ['Das Mus ist abgerutscht', 'Obendrauf, von unten gesehen', 'Mus «Talstation»'] },
    daneben: { nur: 'magronen', leicht: true, kurz: 'Apfelmus DANEBEN', tu: 'Das Apfelmus neben die Magronen, nicht darauf!', sagt: ['Und das Apfelmus DANEBEN, nicht drauf!', 'Das Mus separat. Süss und salzig mischt man nicht!'], danke: ['Schön getrennt. So hat alles seine Ordnung.', 'Daneben! Wie es sich gehört.'], was: 'Apfelmus auf den Magronen', frage: ['Ich sagte DANEBEN!', 'Jetzt ist alles süss!'], namen: ['Das Mus wollte hinauf', 'Daneben, aber höher', 'Gipfelmus'] },
    ohnesauce: { nur: ['roestiwurst', 'roestinature'], leicht: true, kurz: 'OHNE Zwiebelsauce', tu: 'Keine Zwiebelsauce nehmen!', sagt: ['Aber OHNE Sauce, ich muss noch zum Chor!', 'Und keine Zwiebeln, ich hab noch ein Rendezvous!'], danke: ['Trocken und ehrlich. Danke!', 'Keine Zwiebel weit und breit. Bravo.'], was: 'doch mit Sauce', frage: ['Ich sagte OHNE Sauce!', 'Was ist das Braune da?'], namen: ['Das ist Schatten', 'Bratensaft, der kam von selbst', 'Nur zur Zierde'] },
  },
  BESTELLT: ['Mir', 'Ich nehm', 'Für mich wie immer:', 'Bringen Sie mir', 'Also gut:'],
  LOB: ['Wie beim Grosi!', 'So muss eine Beiz!', 'Da komm ich wieder. Morgen.', 'Das hält bis zum Melken!', 'Besser als am Schwingfest!', 'Dafür lass ich den Jass stehen!'],
  TADEL: ['Das erzähl ich am Stammtisch!', 'Der alte Wirt hätte sich geschämt.', 'Und das im Ochsen!', 'Da koch ich daheim besser. Und ich kann nicht kochen.', 'Das kommt vor die Gemeindeversammlung!'],
  ABSCHIED: { gut: ['Stimmt so! Adieu mitenand!', 'Bis morgen, gleiche Zeit!', 'Das sag ich dem ganzen Dorf!'], mittel: ['Na ja. Es war warm.', 'Man wird satt. Adieu.'], schlecht: ['Ich geh ins «Rössli»!', 'Das steht morgen im Anzeiger!'] },
  DURCHSCHAUT: ['Erzähl das dem Ochsen über der Tür!', 'Ja, ja. Und ich bin der Gemeindepräsident.', 'Chabis!'],
  UEBERZEUGT: ['Ach so! Sagen Sie das doch gleich!', 'Kenn ich. Macht meine Schwägerin auch so.', 'Aha, nach altem Rezept. Na dann.', 'Wollt ich grad sagen.'],
  UNGEDULD: { wartet: ['Ich muss noch in den Stall!', 'Kommt das heute noch?', 'Bis das kommt, ist Fasnacht!'], will: ['Hallo? Bedient hier jemand?'], geht: ['Dann halt nicht. Ich geh ins «Rössli»!', 'So lang wart ich nicht einmal aufs Postauto!', 'Daheim gibt es Cervelat. Adieu!'] },
  MAKEL: {
    verbrannt: { frage: ['Was ist das Schwarze da?', 'Ist das vom Kachelofen?', 'Hat das gebrannt?'], namen: ['Köhler-Rösti', 'Extra Kruste, Chef', 'Im Gusseisen gereift', 'Vom Herdfeuer geküsst'] },
    dreck: { namen: ['Würzmischung «Stubenboden»', 'Bodenständige Küche', 'Mit Sägemehl vom Schwingfest', 'Erdig im Abgang'] },
    roh: { frage: ['Das ist ja innen kalt!', 'Hat das gerade gemuht?'], namen: ['Das gart am Stammtisch nach', 'Aussen fertig, innen frisch', 'Schongang nach Grossmutter', 'Kartoffel «al dente»'] },
    matsch: { namen: ['Zum Löffeln', 'Für die dritten Zähne', 'Älpler-Brei, urchig'] },
    trocken: { namen: ['Hält bis zur Alpabfahrt', 'Bissfest wie ein Schwingerhosenbund', 'Landjäger-Art'] },
    salz: { namen: ['Vom Salzleckstein inspiriert', 'Macht Durst: Der Zapfhahn dankt', 'Gegen Glatteis'] },
    fad: { namen: ['Schonkost für den Chor', 'Salz steht auf dem Tisch', 'Natur pur'] },
    fehlt: { namen: ['Seniorenteller', 'Der Rest kommt mit der Post', 'Leichte Küche vor dem Jass'] },
    falsch: { namen: ['Beilage des Hauses', 'Gruss aus der Küche', 'Das isst man hier dazu'] },
    klotz: { frage: ['Wie soll ich das in den Mund kriegen?', 'Ist das eine ganze Kartoffel?'], namen: ['Bauernschnitt', 'Für grosse Hände', 'Portion «Schwingerkönig»'] },
    sauce: { was: 'in Zwiebelsauce ertränkt', frage: ['Ist da etwas unter der Sauce?', 'Hab ich Suppe bestellt?'], namen: ['Sauce à discrétion', 'Vollbad', 'Mit Schwimmflügeli serviert'] },
    trockenteller: { was: 'ohne Zwiebelsauce', frage: ['Und die Zwiebelsauce?', 'So trocken? Bin ich ein Kamel?'], namen: ['Die Sauce jasst noch', 'Pur, wie der Dorfbrunnen', 'Sauce gibt es am Sonntag'] },
    gruen: { namen: ['Heuet', 'Grünfutter', 'Frisch von der Matte'] },
  },
  ENTSETZT: {
    sagt: ['Ich bestelle {gericht} und kriege … {da}?!', '{da}. Aha. Und wo ist das Essen?', '{da}?! Ist heute Fasnacht?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Der Teller ist LEER.', 'Ist das der Fastenteller?', 'Luft hab ich daheim genug.'],
    glaubt: ['Ach, DAS ist {gericht}? Na, Hauptsache warm.', 'Neues Rezept, sagen Sie? Soso.', 'Gut. Aber das erzähl ich am Stammtisch.'],
    nein: ['Ich komm seit vierzig Jahren in den Ochsen. Mich legt keiner rein!', 'Für wie blöd halten Sie mich?', 'Das zeig ich dem Gemeinderat!', 'Dann geh ich halt ins «Rössli»!'],
    stumm: ['Da sagen Sie nichts mehr, gell. Adieu!', 'Auch gut. Ich bin dann im «Rössli».'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Ist heute Hornussen?'], teller: ['Polterabend?', 'Ui.'], person: ['Flog da eben der Koch?', 'Die schwingen hier in der Stube!'], sonst: ['Hä?', 'Was zum …?'] },
    sagtStreng: ['Also bitte!', 'Wo bin ich hier gelandet?', 'Das kommt vor den Gemeinderat!'], sagtFroh: ['Ha! Wie am Schwingfest!', 'Zugabe!', 'Hier ist wenigstens etwas los!'],
    getroffen: { stuecke: ['IIIH!', 'Mein Sonntagshemd!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Kopf!', 'Ich seh Sternchen. Und einen Ochsen.'] },
    lacht: ['Volltreffer! Das gibt einen Kranz!', 'Hahaha! Noch eins!'], zuviel: ['Hier fliegt mir zu viel herum!', 'Daheim ist es ruhiger.'], danach: ['Ich bleib nur, weil ich Hunger hab.', 'Eine Serviette. Sofort.', 'Die Reinigung zahlen Sie.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich bin doch kein Heuballen!', 'Hilfe! Der Koch schwingt mit mir!'],
  UMGERANNT: ['HE!', 'Mein Bier!', 'Rechtsvortritt, auch in der Stube!'],
  STAUNEN: ['Gehört das zum Menü?', 'Flog da eben ein Koch?', 'Das gibt es nur im Ochsen.', 'Bravo! Zugabe!'],
  ZEILEN: {
    zeitung: 'Dorf-Anzeiger', zu: '«Goldener Ochsen» amtlich geschlossen. Das «Rössli» gegenüber stellt drei Tische mehr hinaus.',
    leer: 'Beiz ohne Znacht: «Wenigstens lief der Zapfhahn», sagt der Stammtisch und jasst weiter.',
    vertuscht: (n) => `${n} Pannen im «Ochsen», und keiner hat etwas gemerkt. Stammgast: «Was in der Küche passiert, bleibt in der Küche.»`,
    schlimm: (gericht, makel) => `«${gericht}» entzweit das Dorf: ${makel}, aber mit Liebe serviert.`,
    braende: (n) => `${n} Brände an einem Abend im «Ochsen». Die Feuerwehr sass ohnehin schon am Stammtisch.`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} lasse ich jeden Jass stehen.»`,
    stammGut: (geld) => `Stammtisch im «Ochsen» zahlt ${geld} Franken und rundet auf. Im Dorf spricht man von einem Wunder.`,
    stammSchlecht: 'Stammtisch im «Ochsen» lässt anschreiben. Trumpf-Rösli: «Das Bier war schneller getrunken als gezapft.»',
  },
};

export const OCHSEN = {
  id: 'ochsen', nr: 4, name: 'Goldener Ochsen', art: 'Dorfbeiz', vorlage: '04-Goldener-Ochsen', licht: 'Herbstnachmittag',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 3, abendHeisst: 'Abend', uhr: 17,
  morgen: { 2: 'Der Käser hat geliefert: Heute gibt es Älplermagronen mit Apfelmus. Und der Stammtisch hat Hunger mitgebracht.', 3: 'Heute ist Jassturnier: Die Stube ist voll, und wer am Stammtisch verliert, zahlt eine Runde.' },
  ausgabe: 'tisch',
  kniff: 'Der Stammtisch: Vier Leute sitzen den ganzen Abend da, jassen, wollen volle Gläser und wissen alle, wie eine Rösti geht. Bezahlt wird am Schluss, je nach Laune.',
  ankunft: 'Zum ersten Mal tragen wir Teller an einen Tisch. Am Stammtisch sitzen Leute, die genau wissen, wie eine Rösti geht: Wer das leere Glas hebt, will eine Stange vom Zapfhahn.',
  abschied: 'Trumpf-Rösli gewinnt am Stammtisch beim Jassen eine Berghütte. Sie hat keine Zeit dafür. Wir schon.',
  zurueck: false, weiter: 'helikopter',
  farben: { tanne: 0x23452d, kupfer: 0xc1733d, karo: 0xb8342d, salbei: 0x929456, taefer: 0x75412a, putz: 0xf6dfbe },
  // stamm: Diese vier sitzen am Stammtisch (Platz 1 bis 4) und kommen nie an einen der kleinen Tische
  gaeste: [
    { name: 'Trumpf-Rösli', figur: 'jasserin', zeichen: 'R', muss: true, stamm: 1, sieht: 'weisse Locken, runde Brille, grüne Strickjacke, brauner Rock, Perlenkette' },
    { name: 'Bauer Chrigel', figur: 'bauer', zeichen: 'C', muss: true, stamm: 2, sieht: 'grüner Hut mit Feder, Schnauz, helles Hemd mit Hosenträgern, braune Hose' },
    { name: 'Schieber-Sepp', figur: 'jasser', zeichen: 'S', stamm: 3, sieht: 'Glatze, weisser Schnauz, runde Brille, grüne Weste über hellem Hemd' },
    { name: 'Pöstlerin Vreni', figur: 'poestlerin', zeichen: 'V', muss: true, stamm: 4, sieht: 'dunkelblaue Uniform und Mütze mit Posthorn, rotes Halstuch, blonder Zopf, Ledertasche' },
    { name: 'Blumen-Heidi', figur: 'floristin', zeichen: 'H', sieht: 'die Floristin vom Dorfplatz: dunkle Zöpfe mit rosa Rose, weinrotes Kleid mit Schürze' },
    { name: 'Schwinger Köbi', figur: 'schwinger', zeichen: 'K', sieht: 'breit wie ein Scheunentor: blondes kurzes Haar, kleiner Bart, blaues Hemd mit hellem Karo, Zwilchhose mit Trägern' },
    { name: 'Gemeinderat Bünzli', figur: 'gemeinderat', zeichen: 'B', sieht: 'dunkler Anzug mit gelber Weste und grüner Fliege, Filzhut, Brille, schaut streng' },
    { name: 'Käserin Marlis', figur: 'kaeserin', zeichen: 'M', sieht: 'rotes Haar im Dutt, gelbe Jacke mit brauner Weste, grüner Rock, roter Schal' },
  ],
  gerichte: [
    { name: 'Rösti mit Bratwurst und Zwiebelsauce', ab: 1, wie: 'Kartoffel klein schneiden, in der Pfanne zu einem Kuchen drücken und mit Schwung als Ganzes wenden; Wurst braten, Zwiebelsauce' },
    { name: 'Eine Stange', ab: 1, wie: 'am Zapfhahn: Glas erst schräg, dann gerade, zwei Finger Schaum' },
    { name: 'Älplermagronen mit Apfelmus', ab: 2, wie: 'eine Handvoll Magronen und Kartoffelstücke in den Topf, eine Kelle Apfelmus daneben oder obendrauf, je nachdem, wer fragt' },
  ],
};
