// Ort 1 von 8: «Letzte Ausfahrt», die Raststätte an der Autobahn. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/01-Letzte-Ausfahrt/.
// Hier gilt die Tablettschiene: Der Gast kommt mit dem Tablett an die Durchreiche, sagt, was er will, bekommt den Teller hingestellt,
// zahlt an der Kasse und setzt sich. Die Küche ist klein, und hinaus muss nur, wer Tabletts abräumt.
import { TISCH } from '../grundriss.js';

// ---------- Grundriss ----------
// Küche: hinten zwei Fritteusen, der Herd und die Kaffeemaschine, links der Vorrat, in der Mitte die Insel, rechts die Theke mit Spüle, Durchreiche und
// Tellern, daneben die Schwingtür. Gästebereich: links dieselbe Durchreiche mit der Schiene (hinten die Tabletts, vorne die Kasse) und dieselbe Tür,
// in der Mitte zwei Tische, hinten das Fenster zum Parkplatz. Der Gästebereich liegt wirklich rechts neben der Küche (um KX − GX verschoben):
// Was man durch die Durchreiche sieht, ist dort, wo man durch die Tür hinkommt. TZ, TB: Mitte und Breite der Tür in der gemeinsamen Wand
const PZ = [-1.0, -0.15, 0.7], KX = 3.2, GX = -3.85, STEH = -3.05, GANG = -2.05, EIN = [[5.2, -3.7], [3.3, -3.7], [3.3, -2.4]], TZ = 2.25, TB = 1.0, ENDE = TZ - TB / 2 - 0.05;
const PLAN = {
  RAUM: {
    k: { x0: -3.6, x1: 3.6, z0: -2.8, z1: 2.8, tuer: 3.6, tuerZ: TZ, quer: true, hinein: -1, tuerBreite: TB },
    s: { x0: -4.2, x1: 4.2, z0: -3.0, z1: 2.9, tuer: -4.2, tuerZ: TZ, quer: true, hinein: 1, tuerBreite: TB },
  },
  EINGANG: EIN,
  STATIONEN: {
    fritteuse: { raum: 'k', art: 'fritteuse', x: -1.95, z: -2.4, h: 0.79 },
    fritteuse2: { raum: 'k', art: 'fritteuse', x: -1.2, z: -2.4, h: 0.79 },
    pfanne1: { raum: 'k', art: 'pfanne', x: -0.3, z: -2.4, h: 0.79 },
    pfanne2: { raum: 'k', art: 'pfanne', x: 0.55, z: -2.4, h: 0.79 },
    kaffee: { raum: 'k', art: 'kaffee', ab: 2, x: 1.35, z: -2.45, h: 0.79 },
    schnitzel: { raum: 'k', art: 'vorrat', zutat: 'schnitzel', x: -3.15, z: 1.55, h: 1.0 },      // Kühlschrank
    wurst: { raum: 'k', art: 'vorrat', zutat: 'wurst', ab: 2, x: -3.15, z: 0.45, h: 0.86 },       // Kühltruhe
    kartoffel: { raum: 'k', art: 'vorrat', zutat: 'kartoffel', x: -3.15, z: -0.65, h: 0.9 },
    brett1: { raum: 'k', art: 'brett', x: -0.95, z: 0.7, h: 0.79 },
    brett2: { raum: 'k', art: 'brett', x: -0.15, z: 0.7, h: 0.79 },
    zitrone: { raum: 'k', art: 'vorrat', zutat: 'zitrone', x: 0.62, z: 0.7, h: 0.82 },
    kartoffelsalat: { raum: 'k', art: 'vorrat', zutat: 'kartoffelsalat', ab: 2, x: 1.12, z: 0.7, h: 0.84 },
    pass1: { raum: 'k', art: 'pass', x: KX, z: PZ[0], h: 0.75 },
    pass2: { raum: 'k', art: 'pass', x: KX, z: PZ[1], h: 0.75 },
    pass3: { raum: 'k', art: 'pass', x: KX, z: PZ[2], h: 0.75 },
    teller: { raum: 'k', art: 'teller', x: KX, z: 1.4, h: 0.76 },
    spuele: { raum: 'k', art: 'spuele', x: KX + 0.06, z: -2.1, h: 0.7 },      // etwas weiter hinten: So liegt der Teller beim Abwaschen frei im Becken
    luxus: { raum: 'k', art: 'luxus', x: 1.7, z: 0.7, h: 0.8, dreh: Math.PI / 2 },      // der goldene Wagen, auf dem die Hummerkiste steht (luxus.js)
    muell: { raum: 'k', art: 'muell', x: 2.3, z: -2.52, h: 0.55 },
    loescher: { raum: 'k', art: 'loescher', x: 1.9, z: -2.62, h: 0.55 },
    mopp: { raum: 'k', art: 'mopp', x: -3.2, z: -2.6, h: 0.6 },
    // Gästebereich: dieselben Teller wie auf pass1 bis pass3, von der anderen Seite
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: GX, z: PZ[0], h: 0.75 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: GX, z: PZ[1], h: 0.75 },
    luke3: { raum: 's', art: 'luke', pass: 'pass3', x: GX, z: PZ[2], h: 0.75 },
    tisch1: { raum: 's', art: 'tisch', nr: 1, x: -1.0, z: 0.35, h: TISCH },
    tisch2: { raum: 's', art: 'tisch', nr: 2, x: -0.1, z: 0.35, h: TISCH },
    tisch3: { raum: 's', art: 'tisch', nr: 3, x: 1.9, z: 0.35, h: TISCH },
    tisch4: { raum: 's', art: 'tisch', nr: 4, x: 2.8, z: 0.35, h: TISCH },
  },
  INSEL: 4,
  HINDERNISSE: {
    k: {
      eckig: [[-2.45, -2.8, 1.75, -2.02], [-3.6, 1.05, -2.72, 2.05], [-3.6, -0.05, -2.72, 0.95], [2.85, -2.8, 3.6, ENDE], [-1.45, 0.25, 1.45, 1.15], [-3.6, -1.1, -2.8, -0.2], [-3.6, -1.95, -3.05, -1.3], [1.45, 0.22, 1.94, 1.18], [-3.6, -2.8, -2.45, -1.95]],      // Herdzeile, Kühlschrank, Truhe, Theke mit Durchreiche, Insel, Kartoffeln, Schachteln, goldener Wagen, der Winkel hinter den Schachteln (heraus führt nur ein Spalt)
      rund: [[2.3, -2.52, 0.22], [1.9, -2.66, 0.14], [-3.2, -2.62, 0.16]],
    },
    s: {
      eckig: [[-4.2, -2.3, -3.5, ENDE], [-1.45, -0.02, 0.35, 0.72], [1.45, -0.02, 3.25, 0.72], [3.45, 0.6, 4.2, 1.7], [-4.2, -3.0, 2.3, -2.72], [-1, -0.45, -0.1, -0.02], [1.9, -0.45, 2.8, -0.02], [3.6, 1.7, 4.2, 2.9]],      // Schiene, zwei Tische, Automat, Fensterbank; zwischen zwei Hockern und ihrem Tisch und in der Ecke beim Automaten bliebe man stecken
      rund: [[-1.0, -0.45, 0.22], [-0.1, -0.45, 0.22], [1.9, -0.45, 0.22], [2.8, -0.45, 0.22], [3.85, 2.35, 0.24]],
    },
  },
  // Die Schiene: wo ein Gast vor seinem Platz an der Durchreiche steht, wo er das Tablett nimmt, wo er zahlt, und wo die Schlange wartet
  SCHIENE: {
    platz: { pass1: [STEH, PZ[0]], pass2: [STEH, PZ[1]], pass3: [STEH, PZ[2]] }, blick: -Math.PI / 2,
    x: GX, y: 0.745,                                          // fürs Bild: Dort liegt das Tablett auf der Schiene (seine Fläche ist dann so hoch wie der Teller auf dem Pass)
    durch: { dx: KX - GX, gast: -2.45, koch: 1.9, z: [-1.45, 1.15], y: [0.75, 1.95] },      // fürs Bild: Durch die Durchreiche sieht man, wer drüben davorsteht (Gäste links von «gast», Köche rechts von «koch»), um dx verschoben. z, y: ihre Öffnung, von bis. Was dort hineinfliegt, fliegt drüben weiter
    tabletts: [STEH, -1.95], kasse: [STEH, 1.3], kasseOrt: [GX, 1.3], zurueck: -2.6,
    schlange: (i) => [-2.1 + i * 0.72, GANG - 0.2],
    herein: [EIN[1], EIN[2], [-2.3, GANG]],
    zumSitz: (x, z) => [[-2.3, 1.2], [-2.05, -1.15], [x, -1.15], [x, z]],
    mitnehmen: [[-2.3, 1.2], [-2.3, GANG + 0.15], [EIN[2][0], GANG + 0.15], EIN[2], EIN[1], EIN[0]],
  },
  START: (i) => [1.6 - i * 0.8, 1.95],
  // Nur fürs Bild: wo gekaufte Geräte stehen ([x, z], beim Spender dazu Drehung und Farbe: hier ist es Ketchup), wie nah die Kamera von oben ist, Farben von Tür und Eimer
  ABZUG: { x: [-2.3, 0.88], z: [-2.7, -1.98], y: 1.93, ende: -1.9, zettel: [0.13, 1.27, -2.785] }, DECKE: 3.0, HOBEL: [-0.75, -2.0, 1.95],
  STELLPLATZ: { wecker: [1.06, -2.62], spender: [KX + 0.22, 1.06, 0.5, 0xb3261e] }, THEKE_ENDE: ENDE, KAMERA: { k: 0.86, s: 0.86 }, TUER: { blatt: 0xb53622, glas: [0xc9a877, 0xd9c9a6] }, EIMER: 0x3f6b6c, TUNKE: { art: 'ketchup', name: 'Ketchup', farbe: 0xb3261e }, LICHT: { himmel: 0xf6f1e4, boden: 0x8f8577, sonne: 0xfff4de, grund: 0x1b1a1a, ferne: 0x405d80 },      // TUNKE: was hier statt der Sauce über den Teller kommt
  hinaus: (x, z) => (x < -2.4 ? [[-2.5, z], [-2.3, GANG + 0.15], [EIN[2][0], GANG + 0.15], EIN[2], EIN[1], EIN[0]] : [[x, -1.15], [EIN[2][0], -1.7], EIN[2], EIN[1], EIN[0]]),
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'schiene', wein: false, getraenk: 'kaffee', hummer: false, kontrolle: false, kritiker: false, wuensche: false,
  laden: ['kiste', 'hobel', 'brenner', 'muehle', 'haube', 'wecker', 'spender'],          // diese gekauften Geräte haben hier einen Platz
  tagesmenue: [['portion'], ['wurstsalat', 'schnipo']],      // je Schicht, je Reisecar: Das wollen dann alle
};
// Zahlen und Sprüche, die an der Raststätte anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  DACKEL: { zahlt: 5 },
  ABEND: { erstes: 'portion', dauer: 240, tische: [0, 2, 3, 3, 3], pause: [0, 30, 20, 15, 12], zweiter: [0, 50, 34, 24, 16], atem: 0.4, geduldBestellen: [0, 140, 110, 95, 85], geduldEssen: [0, 185, 160, 145, 135], ungeduldig: 0.35, essen: 13, teller: [0, 5, 6, 7, 7], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  GERAET: { fritteuse: { braun: 20 } },      // die Fritteusen hier sind alt und gemütlich: Sie verzeihen mehr als die im Küchenladen
  // Der Reisecar: Er hupt, und vor Sekunden später steigen so viele Leute aus (je Anzahl Köche), einer alle abstand Sekunden, und wollen das Tagesmenü.
  // zeiten: wann er je Schicht hupt (± streuung), geduld: so viel länger warten seine Leute auf den Teller, schlange: so viel länger als andere
  // stehen sie an, dank: das legt der Chauffeur drauf, wenn alle satt wieder einsteigen. Sie essen im Car: Ihr Teller kommt durch die Rückgabe in die Spüle
  CAR: { vor: 25, leute: [0, 3, 4, 5, 5], zeiten: [[], [130], [55, 140]], streuung: 12, geduld: 1.35, schlange: 1.7, abstand: 0.9, dank: 12, figur: 'reisegast', namen: ['Sepp von der Männerriege', 'Ruedi von der Männerriege', 'Hausi von der Männerriege', 'Fredi von der Männerriege', 'Walti von der Männerriege'],
    hopp: { Sepp: 'Und … hopp.', Ruedi: 'Rolle rückwärts.', Hausi: 'Abgang vom Barren!', Fredi: 'Bitte Haltungsnoten.', Walti: 'Pyramide! Wer fängt …' } },      // Turner fallen nicht einfach um
  BESTELLT: ['Einmal', 'Für mich', 'Ich nehm', 'Machen Sie mir', 'Wie immer:'],
  LOB: ['Wie bei Mutti!', 'Dafür fahr ich extra raus!', 'Ehrlich gut!', 'Das hält bis Chiasso!', 'Da lohnt sich der Stau!', 'Besser als im Car!'],
  TADEL: ['Dafür hab ich angehalten?', 'Da war der Automat besser!', 'Nächstes Mal fahr ich durch!', 'Und das nennt sich Raststätte!', 'Das melde ich dem Pannendienst!'],
  ABSCHIED: { gut: ['Stimmt so!', 'Bis zur nächsten Tour!', 'Das sag ich den Kollegen am Funk!'], mittel: ['Na ja. Es war warm.', 'Hauptsache satt.'], schlecht: ['Nie wieder diese Ausfahrt!', 'Das kommt ins Gästebuch. Fett.'] },
  DURCHSCHAUT: ['Erzähl das deiner Grossmutter!', 'Ja, ja. Und ich bin der Papst.', 'Blödsinn!'],
  UEBERZEUGT: ['Ach so! Sagen Sie das doch gleich!', 'Kenn ich. Macht meine Schwägerin auch so.', 'Aha, modern. Na dann.', 'Wollt ich grad sagen.'],
  UNGEDULD: { wartet: ['Ich hab nur zwanzig Minuten Pause!', 'Kommt das heute noch?', 'Mein Motor läuft!'], will: ['Hallo? Ist da jemand?'], geht: ['Dann halt nicht. Ich fahre!', 'Mein Fahrtenschreiber wartet nicht!', 'Ich ess am Automaten!'] },
  MAKEL: {
    verbrannt: { frage: ['Was ist das Schwarze da?', 'Ist das Teer?', 'Hat das gebrannt?'], namen: ['Trucker-Kruste', 'Extra knusprig, Chef', 'Asphalt-Panade', 'Vom Auspuff geküsst'] },
    dreck: { namen: ['Würzmischung «Rastplatz»', 'Bodenständige Küche', 'Panade «Parkplatz»', 'Mit Strassenstaub verfeinert'] },
    roh: { frage: ['Das ist ja innen kalt!', 'Hat das gerade gezuckt?'], namen: ['Das gart im Car nach', 'Kaltstart-Schnitzel', 'Aussen fertig, innen frisch', 'Schongang'] },
    matsch: { namen: ['Zum Löffeln', 'Für die dritten Zähne', 'Schon vorgekaut, sozusagen'] },
    trocken: { namen: ['Reiseproviant, hält ewig', 'Bissfest wie ein Winterpneu', 'Zum Lutschen für unterwegs'] },
    salz: { namen: ['Gegen Glatteis', 'Streusalz-Edition', 'Elektrolyte für die Fahrt'] },
    fad: { namen: ['Schonkost für Chauffeure', 'Salz steht am Tisch', 'Diät «Tempomat»'] },
    fehlt: { namen: ['Kinderportion', 'Der Rest kommt mit der Post', 'Leichte Küche für lange Fahrten'] },
    falsch: { namen: ['Beilage des Hauses', 'Gratismuster', 'Überraschung vom Chef'] },
    klotz: { frage: ['Wie soll ich das in den Mund kriegen?', 'Ist das eine ganze Kartoffel?'], namen: ['Trucker-Schnitt', 'Portion «Sattelschlepper»', 'Für grosse Hände'] },
    sauce: { frage: ['Ist da etwas unter dem Ketchup?', 'Hab ich Tomatensuppe bestellt?'], namen: ['Ketchup à discrétion', 'Vollbad', 'Mit Schwimmflügeli serviert'] },
    trockenteller: { was: 'ohne Ketchup', frage: ['Und der Ketchup?'], namen: ['Ketchup kostet extra', 'Lieferung steckt im Stau', 'Pur, wie die Autobahn'] },
    gruen: { namen: ['Grünstreifen', 'Rabatte vom Rastplatz', 'Mittelstreifen'] },
  },
  ENTSETZT: {
    sagt: ['Ich bestelle {gericht} und kriege … {da}?!', '{da}. Aha. Und wo ist das Essen?', '{da}?! Bin ich hier bei der versteckten Kamera?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Der Teller ist LEER.', 'Ist das die Light-Variante?', 'Luft hab ich im Pneu genug.'],
    glaubt: ['Ach, DAS ist {gericht}? Na, Hauptsache warm.', 'Neue Rezeptur, sagen Sie? Soso.', 'Gut. Aber das erzähl ich am Stammtisch.'],
    nein: ['Ich fahr seit dreissig Jahren. Mich legt keiner rein!', 'Für wie blöd halten Sie mich?', 'Das fotografier ich für den Stammtisch!', 'Dann ess ich halt im Car!'],
    stumm: ['Da sagen Sie nichts mehr, gell. Tschüss!', 'Auch gut. Ich bin dann weg.'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Selbstbedienung mit Zustellung?'], teller: ['Polterabend?', 'Ui.'], person: ['Flog da eben der Koch?', 'Die haben hier Temperament.'], sonst: ['Hä?', 'Was zum …?'] },
    sagtStreng: ['Also bitte!', 'Wo bin ich hier gelandet?', 'Das melde ich dem Pannendienst!'], sagtFroh: ['Ha! Wie am Turnfest!', 'Zugabe!', 'Hier ist wenigstens was los!'],
    getroffen: { stuecke: ['IIIH!', 'Mein Gilet!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Kopf!', 'Ich seh Sternchen.'] },
    lacht: ['Volltreffer! Das erzähl ich im Car!', 'Hahaha! Noch eins!'], zuviel: ['Hier fliegt mir zu viel herum!', 'Ich ess im Auto.'], danach: ['Ich bleib nur, weil ich Hunger hab.', 'Eine Serviette. Sofort.', 'Die Reinigung zahlen Sie.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich muss in zehn Minuten weiter!', 'Mein Car fährt ohne mich!'],
  UMGERANNT: ['HE!', 'Mein Tablett!', 'Rechtsvortritt!'],
  STAUNEN: ['Gehört das zum Menü?', 'Flog da eben ein Koch?', 'Das gibt es nur an dieser Ausfahrt.'],
  ZEILEN: {
    zeitung: 'Rastplatz-Bote', zu: 'Raststätte «Letzte Ausfahrt» amtlich geschlossen. Der Snackautomat übernimmt den Betrieb und wirkt erleichtert.',
    leer: 'Raststätte ohne Essen: «Endlich einmal keine Schlange», lobt ein Chauffeur und fährt weiter.',
    vertuscht: (n) => `${n} Pannen, und keiner hat etwas gemerkt. Chauffeur: «Hier hält man die Klappe und die Durchreiche sauber.»`,
    schlimm: (gericht, makel) => `«${gericht}» entzweit den Parkplatz: ${makel}, aber heiss serviert.`,
    braende: (n) => `${n} Brände in einer Schicht. Die Feuerwehr von der Ausfahrt 34 kennt jetzt den Weg.`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} nehme ich jeden Stau in Kauf.»`,
    car: (n) => `Reisecar hält an der Letzten Ausfahrt: ${n} Leute satt, der Chauffeur spricht von einem Wunder.`,
  },
};

export const AUSFAHRT = {
  id: 'ausfahrt', nr: 1, name: 'Letzte Ausfahrt', art: 'Autobahnraststätte', vorlage: '01-Letzte-Ausfahrt', licht: 'Regen am Morgen',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 2, abendHeisst: 'Schicht', uhr: 6,      // uhr: Die Frühschicht beginnt um sechs
  morgen: { 2: 'Der Techniker war da: Die Kaffeemaschine läuft wieder. Die Wurstlieferung ist auch gekommen. Und der Reisecar kommt zweimal.' },
  ausgabe: 'schiene',
  kniff: 'Der Reisecar: Er hupt, und 25 Sekunden später stehen fünf Leute an der Schiene und wollen alle das Tagesmenü.',
  ankunft: 'Die Muncler AG hat an einer Versteigerung im falschen Moment die Hand gehoben. Jetzt gehört ihr eine Raststätte. Gekocht hat von uns noch niemand.',
  abschied: 'Belagsarbeiten: Die Ausfahrt bleibt gesperrt, voraussichtlich bis 2031. Die Blasmusik aus dem Reisecar überlässt uns für die Chilbi ihren Wurstwagen.',
  zurueck: true, weiter: 'minivan',
  farben: { senfgelb: 0xeba329, ketchup: 0xb53622, creme: 0xeed7ab, petrol: 0x365456, stahl: 0x948779, boden: 0x64554b },
  gaeste: [
    { name: 'Chauffeur Röbi Vollgas', figur: 'chauffeur', zeichen: 'V', muss: true, sieht: 'rotweisse Kappe, grosser Schnauz, braunes Gilet über dem Karohemd, Kaffeebecher' },
    { name: 'Turnvater Köbi', figur: 'reisegast', zeichen: 'K', muss: true, sieht: 'Reisecar-Gast: Glatze mit weissem Haarkranz, weisser Schnauz, Trainingsanzug in Petrol und Violett, weisse Turnschuhe' },
    { name: 'Frau Hurtig', figur: 'mantelmutter', zeichen: 'H', muss: true, sieht: 'dunkler Dutt, gelber Mantel mit Knöpfen, braune Handtasche, hat es eilig' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', sieht: 'Kind, etwa zwei Drittel so gross: gelbe Kappe, roter Pulli. Kommt an fast jedem Ort wieder vor' },
    { name: 'Pannenhelfer Dragan', figur: 'pannenhilfe', zeichen: 'D', sieht: 'dunkelblaue Jacke mit gelben Leuchtstreifen, Wollmütze, schaut streng' },
    { name: 'Töff-Trudi', figur: 'bikerin', zeichen: 'T', sieht: 'rote Zöpfe, schwarze Lederjacke, roter Schal, Handschuhe, Brille' },
    { name: 'Camper Wisi', figur: 'camper', zeichen: 'W', sieht: 'Sonnenhut, grüne Jacke, grosser Rucksack, kleiner Bart' },
    { name: 'Linienbus-Lydia', figur: 'busfahrerin', zeichen: 'L', sieht: 'dunkelblaue Uniform, türkise Krawatte, Schirmmütze, Brille' },
  ],
  gerichte: [
    { name: 'Schnitzel mit Pommes', ab: 1, wie: 'Schnitzel in der Pfanne wenden, Kartoffel in Stäbchen schneiden und frittieren, ein Schnitz Zitrone aus der Schale' },
    { name: 'Portion Pommes', ab: 1, wie: 'Kartoffel in Stäbchen, Fritteuse, Ketchup' },
    { name: 'Bratwurst mit Kartoffelsalat', ab: 2, wie: 'Wurst braten (sie rollt), eine Kelle Kartoffelsalat aus der Schale' },
    { name: 'Bratwurst mit Pommes', ab: 2, wie: 'Wurst braten, Pommes aus der Fritteuse, Ketchup' },
    { name: 'Kaffee', ab: 2, wie: 'Tasse unter die Maschine, Knopf drücken, rechtzeitig wegnehmen: sonst läuft sie über' },
  ],
};
