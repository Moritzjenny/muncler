// Ort 5 von 8: die Berghütte mit Sonnenterrasse. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/05-Berghuette/.
// Hier gilt die Glocke: Der Gast bestellt an der Ausgabe und setzt sich auf die Terrasse. Steht sein Teller angerichtet da, läutet man, und er holt ihn selbst.
// Nur das Fondue trägt der Koch hinaus: ein Caquelon für den ganzen Tisch. Gekocht wird auf Holz (die Regeln dazu stehen in ../huette.js).
import { TISCH } from '../grundriss.js';
import { WUNSCH, TITEL } from '../daten.js';

// ---------- Grundriss ----------
// Küche: hinten links der schwarze Holzofen (ganz links die Feuertür, daneben zwei Pfannen und ab dem zweiten Tag das Caquelon), an der linken Wand die
// Scheiterbeige, die Kartoffeln und die Eier. In der Mitte die Insel mit zwei Brettern, dem Käserad und dem Brot. Rechts die Spüle, die Ausgabe mit der Glocke
// und daneben die Schwingtür. Terrasse: links dieselbe Ausgabe in der Hüttenwand und dieselbe Tür, davor im Schnee das Holz. Vier Tische mit Bänken, versetzt
// in zwei Reihen; hinten das Geländer, hinter dem die Gondel steigt. Die Terrasse liegt wirklich rechts neben der Küche (um KX − GX verschoben).
const PZ = [-1.0, -0.15, 0.7], KX = 3.2, GX = -3.85, STEH = -3.05, EIN = [[7.2, -2.75], [4.55, -2.75]], TZ = 2.25, TB = 1.0, ENDE = TZ - TB / 2 - 0.05;
const HERD = [-3.45, -2.8, 0.25, -2.02], BEIGE = [-3.6, -1.8, -2.85, -0.7], INSEL = [-1.45, 0.25, 1.45, 1.15], THEKE = [2.85, -2.8, 3.6, ENDE], BORD = [0.5, -2.8, 1.5, -2.1], HOLZ = [-3.0, 2.6, -1.8, 3.1], SIMS = [-4.2, -1.6, -3.5, 1.6], SKI = [2.6, -3.3, 4.2, -3.02];
// Die vier Tische: [x, z] der Mitte. Auf der hinteren Bank (im Bild oben) sitzen je zwei Gäste und schauen nach vorne; die vordere Bank bleibt frei, so sieht man die Teller
const BAENKE = [[-0.9, -1.25], [2.1, -1.25], [0.4, 1.45], [3.2, 1.45]], SITZ = 0.38, BREIT = 0.8, TIEF = 0.95, VORN = 0.78, HINTEN = -2.7, MITTE = 0.1, GANG = -2.45, RAND = 4.3, SCHIRM = [1.8, 1.3, 0.1], FASS = [-3.92, 2.98, 0.2];
/** Der Gang, von dem aus man sich an diesen Platz setzt (z): hinten dem Geländer entlang, oder zwischen den zwei Reihen */
const gang = (z) => (z < 0 ? HINTEN : MITTE);
const sitze = Object.fromEntries(BAENKE.flatMap(([x, z], i) => [-1, 1].map((s, j) => [`tisch${i * 2 + j + 1}`, { raum: 's', art: 'tisch', nr: i * 2 + j + 1, bank: i, x: x + s * SITZ, z, h: TISCH }])));
const PLAN = {
  RAUM: {
    k: { x0: -3.6, x1: 3.6, z0: -2.8, z1: 2.8, tuer: 3.6, tuerZ: TZ, quer: true, hinein: -1, tuerBreite: TB },
    s: { x0: -4.2, x1: 4.8, z0: -3.3, z1: 3.1, tuer: -4.2, tuerZ: TZ, quer: true, hinein: 1, tuerBreite: TB },
  },
  EINGANG: EIN,
  STATIONEN: {
    // der Holzofen: Seine Hitze ist das Feuer. Die Pfannen und das Caquelon stehen auf derselben Platte
    ofen: { raum: 'k', art: 'ofen', x: -2.95, z: -2.42, h: 0.62 },
    pfanne1: { raum: 'k', art: 'pfanne', x: -2.05, z: -2.4, h: 0.79 },
    pfanne2: { raum: 'k', art: 'pfanne', x: -1.2, z: -2.4, h: 0.79 },
    caquelon: { raum: 'k', art: 'caquelon', ab: 2, x: -0.35, z: -2.4, h: 0.79 },
    scheite: { raum: 'k', art: 'scheite', x: -3.2, z: -1.25, h: 0.8 },      // die Scheiterbeige neben dem Ofen
    kartoffel: { raum: 'k', art: 'vorrat', zutat: 'kartoffel', x: -3.15, z: -0.05, h: 0.84 },
    ei: { raum: 'k', art: 'vorrat', zutat: 'ei', x: -3.15, z: 1.05, h: 0.9 },      // ein Korb Eier auf dem Hocker
    mopp: { raum: 'k', art: 'mopp', x: -3.2, z: 2.45, h: 0.6 },
    brett1: { raum: 'k', art: 'brett', x: -0.95, z: 0.7, h: 0.79 },
    brett2: { raum: 'k', art: 'brett', x: -0.15, z: 0.7, h: 0.79 },
    kaese: { raum: 'k', art: 'vorrat', zutat: 'kaese', ab: 2, x: 0.62, z: 0.7, h: 0.93 },      // das Käserad auf der Insel
    brot: { raum: 'k', art: 'vorrat', zutat: 'brot', ab: 2, x: 1.15, z: 0.7, h: 0.88 },
    teller: { raum: 'k', art: 'teller', x: 1.0, z: -2.45, h: 0.8 },      // das Tellerbord an der Rückwand
    loescher: { raum: 'k', art: 'loescher', x: 1.9, z: -2.62, h: 0.55 },
    luxus: { raum: 'k', art: 'luxus', x: 1.7, z: 0.7, h: 0.8, dreh: Math.PI / 2 },      // der goldene Wagen, auf dem die Hummerkiste steht (luxus.js)
    muell: { raum: 'k', art: 'muell', x: 2.3, z: -2.52, h: 0.55 },
    spuele: { raum: 'k', art: 'spuele', x: KX + 0.06, z: -2.1, h: 0.7 },
    pass1: { raum: 'k', art: 'pass', x: KX, z: PZ[0], h: 0.75 },
    pass2: { raum: 'k', art: 'pass', x: KX, z: PZ[1], h: 0.75 },
    pass3: { raum: 'k', art: 'pass', x: KX, z: PZ[2], h: 0.75 },
    glocke: { raum: 'k', art: 'glocke', x: KX + 0.12, z: 1.32, h: 1.22 },      // sie hängt am Pfosten der Ausgabe: Man hört sie auf der ganzen Terrasse
    // Terrasse: dieselben Teller wie auf pass1 bis pass3, von der anderen Seite. Das Holz liegt vorne im Schnee
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: GX, z: PZ[0], h: 0.75 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: GX, z: PZ[1], h: 0.75 },
    luke3: { raum: 's', art: 'luke', pass: 'pass3', x: GX, z: PZ[2], h: 0.75 },
    holz: { raum: 's', art: 'holz', x: -2.4, z: 2.85, h: 0.6 },
    ...sitze,
  },
  INSEL: 2,
  HINDERNISSE: {
    k: {
      eckig: [HERD, BEIGE, INSEL, THEKE, BORD, [-3.6, -0.5, -2.8, 0.4], [-3.6, 0.6, -2.8, 1.5], [1.45, 0.22, 1.94, 1.18]],      // Holzofen, Scheiterbeige, Insel, Theke mit Ausgabe, Tellerbord, Kartoffeln, Eier, goldener Wagen
      rund: [[2.3, -2.52, 0.22], [1.9, -2.66, 0.14], [-3.2, 2.5, 0.16]],
    },
    s: {
      eckig: [SIMS, HOLZ, SKI, ...BAENKE.map(([x, z]) => [x - BREIT, z - TIEF, x + BREIT, z + VORN])],      // das Sims der Ausgabe, die Holzbeige im Schnee, der Skiständer am Geländer, die vier Tische mit ihren Bänken
      rund: [SCHIRM, FASS],
    },
  },
  // Die Ausgabe: wo ein Gast davorsteht (zum Bestellen und wenn er seinen Teller holt), wo die Schlange wartet und wie er an seinen Platz und wieder hinaus kommt
  SCHIENE: {
    platz: { pass1: [STEH, PZ[0]], pass2: [STEH, PZ[1]], pass3: [STEH, PZ[2]] }, blick: -Math.PI / 2,
    x: GX, y: 0.745,
    durch: { dx: KX - GX, gast: -2.45, koch: 1.9, z: [-1.45, 1.15], y: [0.75, 1.95] },      // fürs Bild: Durch die Ausgabe sieht man, wer drüben davorsteht, um dx verschoben. z, y: ihre Öffnung. Was hineinfliegt, fliegt drüben weiter
    schlange: (i) => [-2.3 + i * 0.7, HINTEN - 0.05],
    herein: [EIN[1], [GANG, HINTEN - 0.05]],
    gang: GANG,      // der Gang vor der Ausgabe (x)
    zumSitz: (x, z) => [[GANG, gang(z)], [x, gang(z)], [x, z]],      // von der Ausgabe an seinen Platz
    vomSitz: (x, z) => [[x, gang(z)], [GANG, gang(z)]],      // und zurück in den Gang vor der Ausgabe
    direkt: (x, z) => (z < 0 ? [[x, HINTEN], [x, z]] : [[RAND, HINTEN], [RAND, MITTE], [x, MITTE], [x, z]]),      // vom Eingang gleich an den Platz (wer beim Fondue nur mitisst)
    zurueck: [STEH, 1.3],      // hier stellt er den leeren Teller zurück
    mitnehmen: [[GANG, HINTEN], EIN[1], EIN[0]],
  },
  START: (i) => [1.6 - i * 0.8, 1.95],
  hinaus: (x, z) => (x < GANG + 0.25 ? [[GANG, z], [GANG, HINTEN], EIN[1], EIN[0]] : z < HINTEN + 0.3 ? [EIN[1], EIN[0]] : z < -0.2 ? [[x, HINTEN], EIN[1], EIN[0]] : [[x, MITTE], [RAND, MITTE], [RAND, HINTEN], EIN[0]]),
  // Nur fürs Bild
  HOLZOFEN: true,      // der Herd ohne Drehknopf: Die Hitze kommt vom Feuer (z.gef.ofen)
  HERD, BEIGE, INSEL_ORT: INSEL, THEKE, BORD, HOLZ, SIMS, SKI, BAENKE, BANK: { sitz: SITZ, breit: BREIT, tief: TIEF, vorn: VORN }, SCHIRM, FASS, THEKE_ENDE: ENDE,
  SEIL: { x: [-9.5, 7.2], y: [0.3, 3.35], z: -7.2 },      // das Seil der Gondel hinter dem Geländer: von links unten nach rechts oben zur Bergstation (dort steigt man aus und kommt von rechts auf die Terrasse)
  ABZUG: { luke: true, x: [-2.5, -1.02], z: [-2.68, -2.12], y: 2.71, ende: -2.12, zettel: [-2.83, 1.5, -2.78] }, HOBEL: [-1.62, -2.24, 2.68], KANTE: { x: -3.75, y: 2.98 }, DECKE: 2.9,      // KANTE: die Traufe über der Terrasse. Das verschneite Dach ist eine Schanze
  STELLPLATZ: { wecker: [1.37, -2.56] }, KAMERA: { k: 0.86, s: 0.9 }, TUER: { blatt: 0xd5332c, stahl: true, glas: [0xbfe0f4, 0xf2d6a8] }, EIMER: 0x315c79,
  LICHT: { himmel: 0xf3f7ff, boden: 0xa9a6a2, sonne: 0xfff3da, grund: 0x161a22, ferne: 0x86bdee },      // ferne: der Winterhimmel, wenn man in der Ich-Sicht steil hinaufschaut
  DRAUSSEN: true,
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'glocke', wein: false, getraenk: null, hummer: false, kontrolle: false, kritiker: false, wuensche: true,
  roesti: true,               // wie im Ochsen: klein geschnittene Kartoffel in der Pfanne zusammendrücken
  laden: ['kiste', 'hobel', 'brenner', 'muehle', 'haube', 'wecker'],          // der Küchenwecker steht auf dem Tellerbord
  tagesmenue: null,
};
// Zahlen und Sprüche, die in der Hütte anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  DACKEL: { zahlt: 12 },
  // tische: so viele Gäste, die nicht mit der Gondel kamen, sind gleichzeitig da (je Anzahl Köche)
  GRIFF: { kartoffel: 2 },      // zwei Rösti, genau eine Pfanne voll: Nichts bleibt liegen
  ABEND: { dauer: 300, tische: [0, 2, 3, 4, 4], pause: [0, 48, 30, 21, 16], zweiter: [0, 66, 42, 28, 20], atem: 0.2, geduldBestellen: [0, 150, 120, 100, 90], geduldEssen: [0, 225, 200, 180, 170], ungeduldig: 0.35, essen: 12, teller: [0, 5, 6, 7, 8], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  FEILSCHEN: { wucht: [34, 220] },
  HAUBE: { geld: [0.2, 0.2] },      // Silberhaube: Hier oben ist ein Teller am teuersten. Mit einem Viertel wäre man alleine lieber unter der Haube als am Herd
  // Die Hütte. bestellt: So lange bleibt der Gast nach dem Bestellen noch an der Ausgabe stehen, dann setzt er sich. gerufen: Wem geläutet wurde, der hat mindestens
  // noch so viel Geduld. keinTeller: Steht er an der Ausgabe und sein Teller ist weg, kostet das so viel Geduld
  HUETTE: { bestellt: 2.2, gerufen: 30, keinTeller: 20, sagt: { keinTeller: ['Es hat doch geläutet? Wo ist mein Teller?', 'Fehlalarm? Ich bin extra aufgestanden!'], platz: ['Ich sitz dann draussen in der Sonne.', 'Läuten Sie, wenn es so weit ist!', 'Ich warte auf der Terrasse.'], voll: ['Kein Platz frei? Dann ess ich im Stehen.'] } },
  // Der Holzofen. holz: so viel Feuer zu Beginn (in Scheiten), beige: so viele Scheite liegen neben dem Ofen, arm: so viele trägt man von draussen herein,
  // beigeVoll: mehr haben neben dem Ofen nicht Platz. brennt: so viele Sekunden hält ein Scheit (je Anzahl Köche). stufen: bis zu so viel Feuer ist es schwach
  // und gut, darüber zu heiss (dann gilt die grösste Stufe des Herds, HERD.stufen). voll: Mehr passt nicht hinein. warnung: Darunter meldet sich das Feuer.
  // kalt: Ist es ganz aus, dauert es nach dem Nachlegen so lange, bis die Platte wieder warm ist
  // nachlegen: Unter so viel Feuer rät der goldene Pfeil zum nächsten Scheit
  OFEN: { holz: 1.7, beige: 5, arm: 4, beigeVoll: 9, brennt: [0, 55, 48, 42, 38], stufen: [1, 2.6], voll: 4, warnung: 0.55, nachlegen: 1.25, kalt: 7 },
  // Die Gondel. vor: so viele Sekunden vorher sieht man sie steigen. leute: so viele steigen aus (je Anzahl Köche). zeiten: wann sie am 1. und 2. Tag kommt
  // (± streuung). abstand: in diesem Takt kommen die Leute auf die Terrasse. geduld: so viel länger warten sie aufs Essen. dank: Sind alle satt, legt die Bergbahn das drauf.
  // paar: Ab diesem Tag sind die ersten zwei ein Paar und bestellen zusammen ein Fondue
  GONDEL: { vor: 20, leute: [0, 2, 3, 4, 4], zeiten: [[], [150], [62, 195]], streuung: 10, abstand: 1.1, geduld: 1.3, dank: 12, paar: 2, sagt: ['Die Gondel war voll. Ich auch gleich.', 'Bergluft macht Hunger!', 'Erst essen, dann Piste.'] },
  // Das Ei. Wie fest man es am Pfannenrand aufschlägt, misst das Minispiel (0 bis 1). Unter zart hält die Schale, über fest splittert sie:
  // Dann ist das Gelbe geplatzt, und es liegt Schale im Ei (schale: so viel «Dreck», den der Gast sieht, wenn nichts darüber liegt). dauer: So lange holt die Hand aus (nur fürs Bild)
  EI: { zart: 0.36, fest: 0.74, schale: 0.3, dauer: 1.15 },
  // Das Fondue. tempo: So schnell schmilzt ein Würfel von «mass» Dicke bei gutem Feuer (dickere Stücke viel langsamer). scheiden: Wird es so viele Sekunden nicht
  // in Achten gerührt, scheidet es (je Anzahl Köche); ab «ab» geschmolzen läuft diese Uhr, bei zu heissem Feuer «heiss» mal so schnell. warnung: Ab diesem Anteil
  // meldet es sich. pause: Öfter als so zählt keine Acht. tropft: Wer mit dem vollen Caquelon
  // rennt, verliert alle so viele Sekunden einen Klecks. klebt: So lange klebt man nach einem Schritt in den Käse, bremse: so viel langsamer ist man dann.
  // fertig: Ab so viel geschmolzen ist es glatt (voll: weiter geht es nicht). hitze: so schnell schmilzt es bei schwachem, gutem und zu heissem Feuer, fein: Kleineres als
  // «mass» schmilzt höchstens so viel schneller. ruehrt: So viel hilft jede Acht beim Schmelzen. retten: Ist es geschieden, binden so viele Achten es wieder.
  // ruehren: Ab diesem Anteil der Zeit rät der goldene Pfeil zum Rühren. chance: So oft kommt ein Paar fürs Fondue zu Fuss (je Anzahl Köche; mit der Gondel kommt immer eines).
  // verliebt: Diese zwei kommen an Fondue-Tagen nur zusammen, mit der letzten Gondel. Schmeckt es, macht er ihr den Antrag, und vor Glück gibt es «glueck» Franken
  FONDUE: { tempo: 0.036, mass: 0.03, fein: 1.5, hitze: [0, 0.5, 1, 1.4], fertig: 0.74, voll: 1.4, scheiden: [0, 24, 21, 19, 18], ab: 0.3, heiss: 1.8, warnung: 0.6, ruehren: 0.45, ruehrt: 0.03, retten: 5, pause: 0.4, tropft: 2.2, klebt: 1.4, bremse: 0.38, chance: [0, 0, 0.25, 0.3, 0.35], verliebt: ['skifahrer', 'skilehrerin'], glueck: 20,
    sagt: { allein: ['Dann halt kein Fondue. Schade um die Aussicht.'], da: ['Das Fondue! Gabeln bereit!', 'Wer das Brot verliert, zahlt eine Runde.', 'Endlich. Ich rühre, du tunkst.'], antrag: ['Corina … willst du? Hier, über dem Fondue?', 'Corina, mit dir würde ich jedes Caquelon teilen. Für immer?'], ja: ['Ja! Aber das letzte Brot gehört mir.', 'Ja! Und die da drin machen das Essen.'], spaeter: ['Bei DEM Fondue frag ich lieber ein andermal.', 'Eigentlich wollte ich dich heute etwas fragen. Aber nicht bei diesem Fondue.'] } },
  // Die Glocke an der Ausgabe. pause: so lange Ruhe zwischen zwei Schlägen. zuviel: Wer so oft hintereinander läutet, ohne dass ein angerichteter Teller dasteht,
  // holt alle umsonst von der Bank: Das kostet jeden, der wartet, «aerger» Sekunden Geduld
  GLOCKE: { pause: 1.5, zuviel: 3, aerger: 14, sagt: ['Das ist meins!', 'Es läutet: Ich komme!', 'Endlich. Ich hab schon Schnee gegessen.', 'Die Glocke! Platz da, das ist meine Rösti.'], nervt: ['Läutet es zum Essen oder zur Messe?', 'Fehlalarm! Ich bin doch kein Hund.', 'Noch einmal umsonst, und ich läute zurück.'] },
  WUNSCH: { ...WUNSCH, chance: [0, 0.3, 0.45] },
  // Titel in der Zeitung, die es nur hier gibt
  TITEL: { ...TITEL, holz: { titel: 'Heizer vom Dienst', text: (n) => `${n} Scheite nachgelegt`, mal: 5 }, acht: { titel: 'Achterbahn im Caquelon', text: (n) => `${n} Achten ins Fondue gerührt`, mal: 14 }, ei: { titel: 'Eierflüsterer', text: (n) => `${n} ${n > 1 ? 'Eier' : 'Ei'} ohne Schale aufgeschlagen`, mal: 3.4 }, roesti: { titel: 'Röstikönig', text: (n) => `${n} Rösti zusammengedrückt`, mal: 3.4 }, glocke: { titel: 'Hüttenglöckner', text: (n) => `${n}× geläutet`, mal: 7 } },
  // nur: Diesen Wunsch gibt es nur zu diesen Gerichten
  WUENSCHE: {
    dunkel: { nur: ['roestiei'], leicht: true, kurz: 'Rösti DUNKEL', tu: 'Die dunkle Seite der Rösti nach oben!', sagt: ['Aber DUNKEL, mit Kruste!', 'Und schön dunkel, ich war den ganzen Tag im Schnee!'], danke: ['Diese Kruste! Dafür fahr ich extra herauf.', 'Dunkel und knusprig. So muss das am Berg.'], was: 'Rösti zu hell', frage: ['Ich sagte DUNKEL!', 'Die ist ja bleich wie die Piste.'], namen: ['Rösti «Neuschnee»', 'Dunkel von innen', 'Die Kruste ist unten, wegen der Lawinengefahr'] },
    hell: { nur: ['roestiei'], leicht: true, kurz: 'Rösti HELL', tu: 'Die helle Seite der Rösti nach oben!', sagt: ['Aber HELL, bitte. Goldgelb wie die Sonne!', 'Und nicht zu dunkel, gell!'], danke: ['Goldgelb! Wie der Gipfel am Morgen.', 'So hell und fein. Merci vielmal!'], was: 'Rösti zu dunkel', frage: ['Ich sagte HELL!', 'Ist das eine Rösti oder ein Brikett für den Ofen?'], namen: ['Rösti «Alpenglühen»', 'Gold, nachgedunkelt', 'Hell, mit Sonnenbrand'] },
  },
  BESTELLT: ['Mir', 'Ich nehm', 'Für mich', 'Einmal', 'Also gut:'],
  LOB: ['Dafür steig ich nochmals herauf!', 'Besser als die Aussicht!', 'Das hält bis ins Tal!', 'So schmeckt nur ein Holzofen!', 'Jetzt fahr ich die schwarze Piste!', 'Herrlich. Und das auf 2400 Metern!'],
  TADEL: ['Dafür bin ich 800 Höhenmeter gestiegen?', 'Das erzähl ich unten an der Talstation!', 'In der Hütte nebenan gibt es wenigstens Suppe.', 'Da hätte ich das Sandwich aus dem Rucksack nehmen können.', 'Das war eine Talfahrt.'],
  ABSCHIED: { gut: ['Stimmt so! Ski heil!', 'Bis zur nächsten Gondel!', 'Das sag ich der ganzen Skischule!'], mittel: ['Na ja. Es war warm.', 'Man wird satt. Tschüss.'], schlecht: ['Ich fahr ins Tal essen!', 'Morgen nehm ich den anderen Lift!'] },
  DURCHSCHAUT: ['Erzählen Sie das dem Murmeltier!', 'Ja, ja. Und ich bin die Lawinenkommission.', 'Chabis!'],
  UEBERZEUGT: ['Ach so! Eine Spezialität vom Berg!', 'Kenn ich. Macht man im Nachbartal auch so.', 'Aha, nach altem Hüttenrezept. Na dann.', 'Die Höhe macht das wohl.'],
  UNGEDULD: { wartet: ['Die letzte Gondel wartet nicht!', 'Kommt das heute noch?', 'Bis das kommt, ist der Schnee geschmolzen!'], will: ['Hallo? Ist die Hütte bewirtet?'], geht: ['Dann halt nicht. Ich fahr ab!', 'So lang warte ich nicht einmal am Skilift!', 'Im Rucksack hab ich noch einen Riegel. Tschüss!'] },
  MAKEL: {
    verbrannt: { frage: ['Was ist das Schwarze da?', 'Kommt das direkt aus dem Ofenrohr?', 'Hat das gebrannt?'], namen: ['Köhler-Rösti', 'Vom Holzfeuer geküsst', 'Kruste «Schwarze Piste»', 'Im Gusseisen gereift'] },
    dreck: { was: 'mit Schale oder Dreck', frage: ['Knirscht das?', 'Ist das … Eierschale?', 'Da klebt doch etwas dran?'], namen: ['Kalk für die Knochen', 'Knusper-Topping «Geröll»', 'Mit echtem Hüttenboden', 'Mineralien vom Berg'] },
    roh: { frage: ['Das ist ja innen kalt!', 'Das läuft mir ja davon!', 'Ist der Ofen ausgegangen?'], namen: ['Gletscherfrisch', 'Aussen fertig, innen frisch', 'Gart in der Sonne nach', 'Garung «Schneeschmelze»'] },
    matsch: { namen: ['Zum Löffeln', 'Lawine auf dem Teller', 'Hüttenbrei, urchig'] },
    trocken: { namen: ['Hält bis zur Talabfahrt', 'Bissfest wie ein Skischuh', 'Trockenfleisch-Art'] },
    salz: { namen: ['Gegen Glatteis', 'Vom Salzleckstein der Gämsen', 'Macht Durst: Der Schnee ist gratis'] },
    fad: { namen: ['Schonkost für Höhenkranke', 'Salz steht auf dem Tisch', 'Natur pur'] },
    fehlt: { namen: ['Leichtgepäck', 'Der Rest kommt mit der nächsten Gondel', 'Diät vor der Abfahrt'] },
    falsch: { namen: ['Beilage der Hüttenwartin', 'Gruss aus der Küche', 'Das isst man hier oben dazu'] },
    klotz: { frage: ['Wie soll ich das auf die Gabel kriegen?', 'Ist das ein ganzer Laib?'], namen: ['Bergführer-Portion', 'Für grosse Handschuhe', 'Findling'] },
    sauce: { namen: ['Sauce à discrétion', 'Schmelzwasser', 'Mit Schwimmflügeli serviert'] },
    gruen: { namen: ['Alpwiese', 'Frisch von der Matte', 'Heuet'] },
    geschieden: { was: 'geschieden', frage: ['Warum schwimmt da Fett obenauf?', 'Das Fondue hat sich getrennt. Wie meine Eltern.', 'Ist das Käse oder Gummi in Suppe?'], namen: ['Fondue «getrennte Wege»', 'Zweierlei vom Käse', 'Käse an eigener Bouillon', 'Dekonstruiertes Fondue'] },
  },
  ENTSETZT: {
    sagt: ['Ich bestelle {gericht} und kriege … {da}?!', '{da}. Aha. Und wo ist das Essen?', '{da}?! Ist das die Höhenluft?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Da ist ja NICHTS drin.', 'Luft hab ich hier oben genug.', 'Ist das die Diät für Skispringer?'],
    glaubt: ['Ach, DAS ist {gericht}? Na, Hauptsache warm.', 'Hüttenart, sagen Sie? Soso.', 'Gut. Aber das erzähl ich in der Gondel.'],
    nein: ['Ich komm seit zwanzig Wintern herauf. Mich legt keiner rein!', 'Für wie blöd halten Sie mich?', 'Das melde ich dem Skiclub!', 'Dann fahr ich halt ins Tal!'],
    stumm: ['Da sagen Sie nichts mehr, gell. Tschüss!', 'Auch gut. Ich bin dann auf der Piste.'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Schneeballschlacht?'], teller: ['Ui.', 'Lawine!'], person: ['Flog da eben der Koch?', 'Ohne Ski? Respekt!'], sonst: ['Hä?', 'Was zum …?'] },
    sagtStreng: ['Also bitte!', 'Wo bin ich hier gelandet?', 'Das melde ich der Bergbahn!'], sagtFroh: ['Ha! Wie beim Skispringen!', 'Zugabe!', 'Haltungsnote 18,5!'],
    getroffen: { stuecke: ['IIIH!', 'Meine neue Skijacke!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Helm! Zum Glück.', 'Ich seh Sternchen. Und ein Matterhorn.'] },
    lacht: ['Volltreffer! Wie beim Biathlon!', 'Hahaha! Noch eins!'], zuviel: ['Hier fliegt mir zu viel herum!', 'Auf der Piste ist es ruhiger.'], danach: ['Ich bleib nur, weil die Gondel erst in einer Stunde fährt.', 'Eine Serviette. Sofort.', 'Die Reinigung zahlen Sie.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich bin doch kein Rucksack!', 'Hilfe! Bergrettung!'],
  UMGERANNT: ['HE!', 'Vortritt hat, wer von oben kommt!', 'Pistenrowdy!'],
  STAUNEN: ['Gehört das zum Menü?', 'Flog da eben ein Koch?', 'Das gibt es nur hier oben.', 'Bravo! Zugabe!'],
  ZEILEN: {
    zeitung: 'Gipfel-Bote', zu: 'Berghütte amtlich geschlossen. Die Hütte nebenan verkauft jetzt doppelt so viel Suppe.',
    leer: 'Hütte ohne Zmittag: «Wenigstens die Aussicht war gratis», sagt ein Gast und packt den Riegel aus.',
    vertuscht: (n) => `${n} Pannen auf 2400 Metern, und keiner hat etwas gemerkt. Bergführer: «Was auf der Hütte passiert, bleibt auf der Hütte.»`,
    schlimm: (gericht, makel) => `«${gericht}» entzweit die Terrasse: ${makel}, aber mit Aussicht serviert.`,
    braende: (n) => `${n} Brände an einem Tag in der Berghütte. Die Bergrettung kam zum Löschen und blieb zum Essen.`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} lasse ich jede Abfahrt stehen.»`,
    car: (n) => `${n} satte Gäste aus der Gondel. Die Bergbahn meldet: Talwärts fuhr sie deutlich schwerer.`,
    satt: (n) => `${n} Teller über die Ausgabe: Auf der Terrasse läutet es öfter als im Tal die Kirche.`,
  },
};

export const HUETTE = {
  id: 'huette', nr: 5, name: 'Berghütte', art: 'Sonnenterrasse', vorlage: '05-Berghuette', licht: 'Wintermittag',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 2, abendHeisst: 'Tag', uhr: 11,
  morgen: { 2: 'Das Käserad ist da: Heute gibt es Fondue. Ein Caquelon für den ganzen Tisch, und das trägt der Koch hinaus.' },
  ausgabe: 'glocke',
  kniff: 'Der Holzofen hat keinen Drehknopf: Die Hitze ist das Feuer, und das will Scheite. Die Gäste kommen gondelweise; man sieht die Gondel steigen.',
  ankunft: '2400 Meter über Meer. Gekocht wird auf Holz: Ohne Scheit kein Feuer, mit zu vielen brennt alles an. Bestellt wird an der Ausgabe. Ist der Teller fertig, läuten: Der Gast holt ihn selbst.',
  abschied: 'Auf der Terrasse macht ein Skifahrer der Skilehrerin über dem Fondue einen Antrag. Sie sagt Ja und zeigt auf uns: «Die machen das Essen.»',
  zurueck: false, weiter: 'boot',
  farben: { arve: 0xd99b5f, emaille: 0x315c79, signalrot: 0xd5332c, schnee: 0xf4f8fb, eis: 0x99c9ef, ofen: 0x383536 },
  gaeste: [
    { name: 'Schuss-Beat', figur: 'skifahrer', zeichen: 'B', muss: true, sieht: 'blauer Skianzug, Helm in Blau und Gelb mit Skibrille auf der Stirn, Skischuhe' },
    { name: 'Wander-Werni', figur: 'wanderer', zeichen: 'W', muss: true, sieht: 'rote Bommelmütze mit Muster, grüne Jacke, brauner Rucksack mit gerollter Matte' },
    { name: 'Skilehrerin Corina', figur: 'skilehrerin', zeichen: 'C', muss: true, sieht: 'roter Skianzug, roter Helm mit Skibrille, blonder Zopf, schwarze Handschuhe' },
    { name: 'Powder-Luca', figur: 'snowboarder', zeichen: 'L', sieht: 'gelbe Jacke, violette Wollmütze mit türkisem Rand, violetter Schal, dunkle weite Hose' },
    { name: 'Bergretter Urs', figur: 'bergretter', zeichen: 'U', sieht: 'orange Jacke mit gelben Leuchtstreifen, weisser Helm, roter Rucksack, Bart' },
    { name: 'Gondel-Gerda', figur: 'gondelfrau', zeichen: 'G', sieht: 'die Frau von der Bergbahn: petrolgrüne Uniform mit Doppelknöpfen, gelber Schal, Brille, Bob' },
    { name: 'Loipen-Lea', figur: 'langlaeuferin', zeichen: 'E', sieht: 'violetter Langlaufdress, helle Handschuhe, zwei dunkle Zöpfe, Ohrringe' },
    { name: 'Schlittel-Mia', figur: 'schlittelkind', zeichen: 'M', sieht: 'ein Kind: türkise Jacke, rosa Bommelmütze, rosa Schal und Handschuhe, rotes Haar' },
  ],
  dazu: ['stammkundin', 'jasser'],
  gerichte: [
    { name: 'Rösti mit Spiegelei', ab: 1, wie: 'Rösti wie im Ochsen, aber auf dem Holzofen; das Ei am Pfannenrand aufschlagen, ohne dass das Gelbe platzt' },
    { name: 'Käsefondue mit Brotwürfeln', ab: 2, wie: 'Käse vom Rad würfeln, im Caquelon in Achten rühren, Brot würfeln; das Caquelon trägt der Koch für den ganzen Tisch hinaus' },
  ],
};
