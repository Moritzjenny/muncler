// Ort 2 von 8: der Imbisswagen an der Chilbi. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/02-Chilbi/.
// Hier gilt die Klappe: Die Gäste stehen draussen an, sagen an der Klappe, was sie wollen, bekommen den Kartonteller hingestellt, zahlen gleich dort
// und essen an einem Stehtisch. Im Wagen ist alles in Griffweite, und wer an der Klappe steht, schaut einem auf die Finger.
import { WUNSCH } from '../daten.js';

// ---------- Grundriss ----------
// Küche (der Wagen von innen): hinten, oben im Bild, die Theke unter der Klappe mit zwei Brettern, zwei Plätzen auf dem Sims und den Kartontellern, rechts
// daneben die Tür. Links der Schwenkrost und die Fritteuse, vorne die Kisten mit Würsten, Bürli und Kartoffeln, das Becken und der Kübel.
// Der Festplatz liegt wirklich hinter der Klappe: Was im Wagen bei z = KZ steht, steht draussen bei z = GZ (Versatz in z, durch.dz), x ist gleich.
// Die Rückwand des Wagens ist draussen die Wand bei z = WAND; Tür und Klappe sitzen beide darin
const KZ = -0.84, GZ = 2.3, PX = [0.0, 0.62], TX = 2.0, TB = 0.9, WAND = -1.15 - (KZ - GZ), STEH = 1.4, VORN = 0.86, LINKS = -2.08, BLOCK = -1.76, STEHTISCH = 0.9;      // LINKS: Rost und Fritteuse, so weit von der Wand, dass der Rost frei hängt. BLOCK: bis dahin reicht der Block, auf dem sie stehen
const EIN = [[-6.6, 0.95], [-5.0, 0.95], [-4.45, 1.3]], TISCHE = [[-2.9, -0.9], [-0.9, -1.6], [1.2, -1.6], [3.2, -0.9]];
const neben = (x) => x + (x < 0.4 ? 0.8 : -0.8);      // die Gasse neben einem Stehtisch: Dort geht hindurch, wer sich dahinter stellt
const PLAN = {
  RAUM: {
    k: { x0: -2.5, x1: 2.5, z0: -1.15, z1: 1.15, tuer: TX, tuerZ: -1.15, hinein: 1, tuerBreite: TB },
    s: { x0: -5.2, x1: 5.2, z0: -3.6, z1: 2.35, tuer: TX, tuerZ: 2.35, hinein: -1, tuerBreite: TB },
  },
  EINGANG: EIN,
  STATIONEN: {
    rost: { raum: 'k', art: 'pfanne', rost: true, x: LINKS, z: 0.3, h: 0.8 },      // der Schwenkrost: gilt als Pfanne (Hitze, Bräune, Feuer), sieht nur anders aus
    fritteuse: { raum: 'k', art: 'fritteuse', x: -2.2, z: -0.42, h: 0.79, dreh: Math.PI / 2 },      // an der Wand, Griff und Lampe zum Gang: So kommt der Griff dem Rost nicht in die Ketten
    brett1: { raum: 'k', art: 'brett', x: -1.44, z: KZ, h: 0.79 },
    brett2: { raum: 'k', art: 'brett', x: -0.68, z: KZ, h: 0.79 },
    pass1: { raum: 'k', art: 'pass', x: PX[0], z: KZ, h: 0.79 },
    pass2: { raum: 'k', art: 'pass', x: PX[1], z: KZ, h: 0.79 },
    teller: { raum: 'k', art: 'teller', x: 1.22, z: KZ, h: 0.8 },      // Kartonteller: Sie gehen nie aus und nie kaputt
    wurst: { raum: 'k', art: 'vorrat', zutat: 'wurst', x: -1.45, z: VORN, h: 0.84 },      // Kühlbox
    buerli: { raum: 'k', art: 'vorrat', zutat: 'buerli', x: -0.7, z: VORN, h: 0.86 },      // Brotkorb
    kartoffel: { raum: 'k', art: 'vorrat', zutat: 'kartoffel', x: 0.05, z: VORN, h: 0.84 },
    zwiebel: { raum: 'k', art: 'vorrat', zutat: 'zwiebel', ab: 2, x: 0.8, z: VORN, h: 0.84 },
    spuele: { raum: 'k', art: 'spuele', x: 1.55, z: VORN + 0.02, h: 0.7 },      // ein Becken mit Kanister: Hier wäscht man nur, was am Boden lag
    luxus: { raum: 'k', art: 'luxus', x: 2.27, z: 0.24, h: 0.8, dreh: -Math.PI / 2, breit: 0.58 },      // der goldene Wagen, auf dem die Hummerkiste steht (luxus.js)
    muell: { raum: 'k', art: 'muell', x: 2.25, z: 0.78, h: 0.55 },
    loescher: { raum: 'k', art: 'loescher', x: 2.36, z: -0.46, h: 0.55 },      // ein Stück weg vom goldenen Wagen: Dort hängt der Flambierbrenner, und der sieht ihm ähnlich
    mopp: { raum: 'k', art: 'mopp', x: -2.2, z: 0.88, h: 0.6 },
    // Festplatz: dieselben Teller wie auf pass1 und pass2, von draussen
    luke1: { raum: 's', art: 'luke', pass: 'pass1', x: PX[0], z: GZ, h: 0.79 },
    luke2: { raum: 's', art: 'luke', pass: 'pass2', x: PX[1], z: GZ, h: 0.79 },
    tisch1: { raum: 's', art: 'tisch', nr: 1, steh: true, x: TISCHE[0][0], z: TISCHE[0][1], h: STEHTISCH },
    tisch2: { raum: 's', art: 'tisch', nr: 2, steh: true, x: TISCHE[1][0], z: TISCHE[1][1], h: STEHTISCH },
    tisch3: { raum: 's', art: 'tisch', nr: 3, steh: true, x: TISCHE[2][0], z: TISCHE[2][1], h: STEHTISCH },
    tisch4: { raum: 's', art: 'tisch', nr: 4, steh: true, x: TISCHE[3][0], z: TISCHE[3][1], h: STEHTISCH },
    kuebel: { raum: 's', art: 'muell', x: 3.1, z: 1.5, h: 0.6 },      // für die Kartonteller, die auf den Stehtischen liegen bleiben
  },
  HINDERNISSE: {
    k: {
      eckig: [[-2.5, -1.15, BLOCK, 1.15], [BLOCK, -1.15, 1.52, -0.53], [BLOCK, 0.6, 1.95, 1.15], [2.04, -0.02, 2.5, 0.5]],      // links Rost und Fritteuse, hinten die Theke unter der Klappe, vorne die Kisten und das Becken, goldener Wagen
      rund: [[2.25, 0.78, 0.22], [2.4, -0.46, 0.1]],
    },
    s: {
      eckig: [[-2.5, WAND, TX - TB / 2 - 0.05, 2.35], [TX + TB / 2 + 0.05, WAND, 2.5, 2.35]],      // der Wagen: seine Rückwand mit der Klappe, daneben die Tür
      rund: [...TISCHE.map(([x, z]) => [x, z, 0.39]), [3.1, 1.5, 0.22], [-4.6, -2.9, 0.3], [4.55, -2.75, 0.3]],      // Stehtische, Kübel, zwei Laternen
    },
  },
  // Die Klappe: wo ein Gast vor seinem Platz steht (er schaut zum Wagen), wo die Schlange wartet und wie er danach an einen Stehtisch kommt.
  // Ohne tabletts und ohne kasse: Niemand holt ein Tablett, und gezahlt wird gleich an der Klappe
  SCHIENE: {
    platz: { pass1: [PX[0], STEH], pass2: [PX[1], STEH] }, blick: 0,
    // dz: Der Festplatz liegt um so viel hinter der Küche (z draussen + dz = z im Wagen). x, y: die Öffnung der Klappe, von bis. gast, koch: Von drinnen sieht man
    // jeden Gast, von draussen jeden Koch, der im Gang steht (fürs Bild)
    durch: { dz: KZ - GZ, gast: -99, koch: 0.5, x: [-1.9, 1.1], y: [0.9, 1.95] },
    schlange: (i) => [-0.85 - i * 0.7, STEH - 0.05],
    schau: -1,                                              // Silberhaube: Von links schaut man zu, rechts steht die Kasse im Bild
    herein: [EIN[1], EIN[2], [-4.3, STEH - 0.05]],
    stehplatz: (x, z) => [x, z - 0.62],                      // hinter dem Stehtisch: So schaut er beim Essen zum Wagen
    zumSitz: (x, z) => [[0.4, 0.55], [neben(x), 0.55], [neben(x), z], [x, z]],
    mitnehmen: [[0.4, 0.55], [5.0, -0.2], [6.6, -0.2]],
  },
  START: (i) => [-1.2 + i * 0.8, 0.04],
  // Nur fürs Bild
  ABZUG: { luke: true, nacht: true, x: [-2.4, -1.76], z: [-0.04, 0.42], y: 2.45, ende: 0.42, zettel: [-2.455, 1.3, -0.12, 1] }, HOBEL: [-1.82, -0.06, 2.24, 1], KANTE: { z: 0.83, y: 2.1 }, DECKE: 2.6,      // KANTE: vom vorderen Rand der Markise springt, was übers Dach rollt
  STELLPLATZ: { wecker: [-2.37, -0.1] }, KAMERA: { k: 0.6, s: 0.9, vor: -0.25 }, DRAUSSEN: true, BLOCK, KAMIN: [1.2, 2.8, 0], BUEHNE: { x: 0, z: -5.1, h: 0.38 }, TUBA: { x: -1.49, y: 1.53, z: -4.62, breit: 1.8, steckt: [1.8, 3.2], gast: 0.6 }, RIESENRAD: { x: 3.7, y: 6.7, z: -13.5, r: 5.4 },      // BUEHNE: Dort steht die Blasmusik. TUBA: Was gegen die Bühne fliegt (so weit links und rechts der Mitte), verschwindet darin, steckt so lange fest und trifft danach so oft einen Gast (schlacht.js). RIESENRAD: Nabe und Radius
  TUER: { blatt: 0x11766f, glas: [0xffedc3, 0xf3d9a4] }, EIMER: 0xda4038,
  TUNKE: { art: 'senf', name: 'Senf', farbe: 0xd9a320 }, TUNKE2: { art: 'ketchup', name: 'Ketchup', farbe: 0xb3261e },      // zwei Flaschen: Was das Gericht verlangt, steht bei ihm (tunke: 2 = die zweite)
  LICHT: { himmel: 0x8794c8, boden: 0x6a5846, sonne: 0xffd29c, grund: 0x141a2c, ferne: 0x1f2742 },
  hinaus: (x, z) => (z > 0.3 ? [[x, 0.72], [EIN[1][0], 0.72], [EIN[0][0], 0.72]] : [[x, -2.6], [-5.0, -2.6], [-6.6, -2.6]]),
};

// ---------- Was hier anders gilt ----------
const REGELN = {
  ausgabe: 'klappe', wein: false, getraenk: null, hummer: false, kontrolle: false, kritiker: false, wuensche: true,
  karton: true,          // Kartonteller: Der Stapel geht nie aus, nichts zerbricht, und was schmutzig ist, kommt in den Kübel statt in die Spüle
  laden: ['kiste', 'hobel', 'brenner', 'muehle', 'haube', 'wecker'],          // dieses gekaufte Gerät hat hier einen Platz (neben dem Rost)
  tagesmenue: null,
};
// Zahlen und Sprüche, die an der Chilbi anders sind als in daten.js (dort steht, was sie bedeuten)
const DATEN = {
  DACKEL: { zahlt: 6 },
  // tische: so viele stehen höchstens an der Klappe und in der Schlange. liegenlassen: So oft bleibt der Kartonteller auf dem Stehtisch liegen (je Anzahl
  // Köche): Allein räumen die Gäste selbst ab, zu dritt und zu viert muss einer hinaus
  ABEND: { dauer: 240, tische: [0, 3, 4, 5, 6], pause: [0, 30, 20, 15, 12], zweiter: [0, 45, 32, 24, 16], atem: 0.4, geduldBestellen: [0, 130, 112, 98, 88], geduldEssen: [0, 175, 150, 135, 125], ungeduldig: 0.35, essen: 12, teller: [0, 9, 9, 9, 9], liegenlassen: [0, 0, 0.3, 0.85, 1], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 9], einfach: 9 },
  GERAET: { fritteuse: { braun: 18 } },
  // Der Tusch der Blasmusik: wann er je Abend kommt (± streuung), vor: So viele Sekunden vorher zählt der Dirigent an. huepft: So oft springt dabei
  // ein Stück vom Rost, wenn niemand davorsteht
  TUSCH: { zeiten: [[], [82, 175], [52, 122, 192]], streuung: 10, vor: 3.2, huepft: 0.4, sagt: ['Tätärää!', 'Bravo, Musik!', 'Zugabe!', 'Das ist mein Lied!'] },
  // Wer an der Klappe steht, sieht in den Wagen: Brennt es und steht kein Koch davor (breit: so nah an der Sichtlinie), hat er es nach «zeit» Sekunden gesehen.
  // Das kostet einen halben Stern, Geduld (Anteil) und Trinkgeld. ohneTisch: Jeder so vielte, der vor lauter liegengebliebenen Tellern keinen Stehtisch findet, kostet auch einen
  KLAPPE: { zeit: 0.7, breit: 0.56, sterne: 1, geduld: 0.2, abzug: 3, ohneTisch: 2, sagt: ['Bei Ihnen BRENNTS!', 'Ist das Feuer da bestellt?', 'Soll das so qualmen?', 'Ich seh Flammen. Ist das normal?'], vollSagt: ['Kein Stehtisch frei! Dann ess ich im Gehen.', 'Überall Kartonteller. Räumt hier keiner ab?'] },
  WUNSCH: { ...WUNSCH, chance: [0, 0.3, 0.5] },
  // nur: Diesen Wunsch gibt es nur zu diesen Gerichten
  WUENSCHE: {
    ohnesauce: { nur: ['bratwurst', 'zwiebelwurst'], leicht: true, kurz: 'OHNE Senf', tu: 'Keinen Senf! Gar nichts drauf!', sagt: ['Aber OHNE Senf, ich bin aus St. Gallen!', 'Und wehe, da ist Senf dran!'], danke: ['Ohne Senf. So gehört sich das!', 'Endlich einer, der es begreift!'], was: 'doch mit Sauce', frage: ['Ich sagte OHNE Senf!', 'Was ist das Gelbe da?!'], namen: ['Das ist Butter', 'Goldrand vom Rost', 'Nur der Schatten der Lichterkette'] },
    beides: { nur: ['bratwurst', 'zwiebelwurst', 'chilbipommes'], leicht: true, kurz: 'Senf UND Ketchup', tu: 'Senf und Ketchup drauf, beides!', sagt: ['Und mit beidem, Senf UND Ketchup!', 'Rot und gelb, bitte. Ich kann mich nicht entscheiden.'], danke: ['Rot und Gelb! Wie die Lichterkette!', 'Beides! Sie verstehen mich.'], was: 'nicht beide Saucen', frage: ['Ich wollte BEIDES!', 'Und wo ist die zweite Sauce?'], namen: ['Die andere ist darunter', 'Zweifarbig, einfarbig serviert', 'Die zweite gibt es am Stand nebenan'] },
    welle: { nur: ['bratwurst', 'zwiebelwurst'], leicht: true, kurz: 'Eine Schlangenlinie Senf', tu: 'Eine Schlangenlinie Senf über den Teller malen!', sagt: ['Und den Senf als Schlangenlinie, wie früher!', 'Und bitte eine schöne Welle Senf drüber!'], danke: ['Die Welle! Wie bei Grossvater am Stand!', 'So schön hat das noch keiner gemalt!'], was: 'keine Schlangenlinie', frage: ['Das soll eine Schlangenlinie sein?', 'Und wo ist meine Welle?'], namen: ['Welle bei Windstille', 'Schlange, eingerollt', 'Moderne Linie'] },
    see: { nur: 'chilbipommes', leicht: true, kurz: 'Im Ketchup ertränkt', tu: 'Alles im Ketchup ertränken!', sagt: ['Und viel Ketchup. VIEL!', 'Und Ketchup, bis man keine Pommes mehr sieht!'], danke: ['Ein roter See! Herrlich!', 'So viel Ketchup! Sie sind ein Schatz.'], was: 'zu wenig Ketchup', frage: ['Das nennen Sie viel?', 'Und der Rest vom Ketchup?'], namen: ['Ketchup, sparsam wie der Kassier', 'Der See ist ausgelaufen', 'Rot nach innen'] },
  },
  BESTELLT: ['Einmal', 'Für mich', 'Ich nehm', 'Geben Sie mir', 'Wie jedes Jahr:'],
  LOB: ['Wie früher an der Chilbi!', 'Dafür stand ich gern an!', 'Besser als am Stand vom Turnverein!', 'Das ist ein Fest!', 'Dafür lass ich die Achterbahn stehen!', 'Zum Reinliegen!'],
  TADEL: ['Dafür stand ich an?', 'Da geh ich nächstes Jahr zum Turnverein!', 'Und das an der Chilbi!', 'Das erzähl ich am Schiessstand!', 'Dafür hab ich mein Los verkauft?'],
  ABSCHIED: { gut: ['Stimmt so! Schönen Abend!', 'Bis morgen, selbe Zeit!', 'Das sag ich der ganzen Musik!'], mittel: ['Na ja. Es war warm.', 'Hauptsache etwas im Magen.'], schlecht: ['Nächstes Jahr gibts Magenbrot!', 'Das melde ich dem Chilbi-Komitee.'] },
  DURCHSCHAUT: ['Erzähl das dem Karussellpferd!', 'Ja, ja. Und ich bin der Schützenkönig.', 'Chabis!'],
  UEBERZEUGT: ['Ach so! Chilbi-Spezial, sagen Sie?', 'Kenn ich. Macht der Metzger im Dorf auch so.', 'Aha, modern. Na dann.', 'Wollt ich grad sagen.'],
  UNGEDULD: { wartet: ['Meine Musik spielt gleich weiter!', 'Kommt das heute noch?', 'Das Riesenrad war schneller!'], will: ['Hallo? Geht es da vorne weiter?'], geht: ['Dann halt nicht. Ich geh zum Turnverein!', 'Ich hol mir Magenbrot!', 'So lang steh ich für keine Wurst an!'] },
  MAKEL: {
    verbrannt: { frage: ['Was ist das Schwarze da?', 'Ist das vom Feuerwerk übrig?', 'Hat das gebrannt?'], namen: ['Chilbi-Kruste', 'Holzkohle-Aroma, verstärkt', 'Vom Feuerwerk geküsst', 'Extra knusprig, Chef'] },
    dreck: { namen: ['Würzmischung «Festplatz»', 'Mit Konfetti verfeinert', 'Bodenhaftung inklusive', 'Panade «Kiesplatz»'] },
    roh: { frage: ['Die ist ja innen kalt!', 'Hat die gerade gezuckt?'], namen: ['Die gart auf dem Riesenrad nach', 'Aussen fertig, innen frisch', 'Wurst «blau»', 'Schongang'] },
    matsch: { namen: ['Zum Löffeln', 'Für die dritten Zähne', 'Schon vorgekaut, sozusagen'] },
    trocken: { namen: ['Hält bis zur nächsten Chilbi', 'Bissfest wie ein Autoscooter', 'Zum Lutschen fürs Riesenrad'] },
    salz: { namen: ['Gegen Glatteis', 'Macht Durst, der Getränkestand dankt', 'Meersalz vom Dorfbrunnen'] },
    fad: { namen: ['Schonkost für Karussellfahrer', 'Salz gibts am Stand nebenan', 'Natur pur'] },
    fehlt: { namen: ['Kinderportion', 'Der Rest ist auf dem Karussell', 'Leichte Küche vor der Achterbahn'] },
    falsch: { namen: ['Beilage des Hauses', 'Gratismuster vom Wagen', 'Trostpreis'] },
    klotz: { frage: ['Wie soll ich das in den Mund kriegen?', 'Ist das eine ganze Kartoffel?'], namen: ['Handschnitt «Schausteller»', 'Für grosse Hände', 'Portion «Riesenrad»'] },
    sauce: { was: 'ertränkt', frage: ['Ist da etwas unter der Sauce?', 'Hab ich Suppe bestellt?'], namen: ['Sauce à discrétion', 'Vollbad', 'Mit Schwimmflügeli serviert'] },
    trockenteller: { was: 'ohne Sauce', frage: ['So trocken? Ganz ohne alles?', 'Und die Sauce dazu?'], namen: ['Die Flasche ist am Stand nebenan', 'Pur, wie der Festplatz', 'Sauce kostet einen Jeton extra'] },
    falschetunke: { was: 'falsche Sauce', frage: ['Ketchup auf der Bratwurst?!', 'Das ist doch die falsche Flasche!', 'Senf auf Pommes? Wer macht denn so was?'], namen: ['Fusion «Festplatz»', 'So isst man das in Zürich', 'Die Flaschen sahen gleich aus', 'Überraschung vom Wagen'] },
    gruen: { namen: ['Girlande', 'Grünzeug vom Festumzug', 'Konfetti, ungefärbt'] },
  },
  ENTSETZT: {
    sagt: ['Ich bestelle {gericht} und kriege … {da}?!', '{da}. Aha. Und wo ist das Essen?', '{da}?! Ist das die Tombola?', 'Seit wann heisst {da} «{gericht}»?'],
    leerSagt: ['Der Teller ist LEER.', 'Karton hab ich daheim genug.', 'Ist das der Trostpreis?'],
    glaubt: ['Ach, DAS ist {gericht}? Na, Hauptsache warm.', 'Chilbi-Ausgabe, sagen Sie? Soso.', 'Gut. Aber das erzähl ich am Schiessstand.'],
    nein: ['Ich komm seit vierzig Jahren an die Chilbi. Mich legt keiner rein!', 'Für wie blöd halten Sie mich?', 'Das zeig ich dem Chilbi-Komitee!', 'Dann geh ich halt zum Turnverein!'],
    stumm: ['Da sagen Sie nichts mehr, gell. Adieu!', 'Auch gut. Ich bin dann beim Magenbrot.'],
  },
  SAALWURF: {
    sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Ist das die neue Wurfbude?'], teller: ['Frisbee?', 'Ui.'], person: ['Flog da eben der Koch?', 'Ist das die neue Bahn?'], sonst: ['Hä?', 'Was zum …?'] },
    sagtStreng: ['Also bitte!', 'Wo bin ich hier gelandet?', 'Das melde ich dem Chilbi-Komitee!'], sagtFroh: ['Ha! Besser als die Schiessbude!', 'Zugabe!', 'Hier ist was los!'],
    getroffen: { stuecke: ['IIIH!', 'Mein Sonntagshemd!', 'Das war {was}. Im Gesicht.'], hart: ['AUA!', 'Mein Kopf!', 'Ich seh Sternchen. Und ein Riesenrad.'] },
    lacht: ['Volltreffer! Was hab ich gewonnen?', 'Hahaha! Noch eins!'], zuviel: ['Hier fliegt mir zu viel herum!', 'Beim Karussell ist es ruhiger.'], danach: ['Ich bleib nur, weil ich Hunger hab.', 'Eine Serviette. Sofort.', 'Die Reinigung zahlen Sie.'],
  },
  GETRAGEN: ['LASS MICH RUNTER!', 'Ich hab noch ein Los offen!', 'Hilfe! Der Wurststand entführt mich!'],
  UMGERANNT: ['HE!', 'Meine Zuckerwatte!', 'Autoscooter ist da drüben!'],
  STAUNEN: ['Gehört das zum Programm?', 'Flog da eben ein Koch durch den Wagen?', 'Das ist besser als das Kasperlitheater!', 'Bravo! Zugabe!'],
  ZEILEN: {
    zeitung: 'Chilbi-Blatt', zu: 'Wurstwagen an der Chilbi amtlich geschlossen. Der Stand vom Turnverein übernimmt und kann sein Glück kaum fassen.',
    leer: 'Wurstwagen ohne Wurst: «Wenigstens roch es gut», sagt eine Besucherin und stellt sich beim Magenbrot an.',
    vertuscht: (n) => `${n} Pannen im Wurstwagen, und keiner hat etwas gemerkt. Stammgast: «Durch die Klappe sieht man eben nicht alles.»`,
    schlimm: (gericht, makel) => `«${gericht}» entzweit den Festplatz: ${makel}, aber heiss über die Theke.`,
    braende: (n) => `${n} Brände in einem Abend. Die Feuerwehr spielt sonst in der Blasmusik und kam im Marschschritt.`,
    gut: (gast, gericht) => `${gast}: «Für ${gericht} lasse ich das Riesenrad stehen.»`,
    tusch: (n) => `Blasmusik spielt ${n} Tusche. Im Wurstwagen hüpfen die Würste mit.`,
  },
};

export const CHILBI = {
  id: 'chilbi', nr: 2, name: 'Chilbi', art: 'Imbisswagen', vorlage: '02-Chilbi', licht: 'Blaue Stunde',
  gebaut: true,
  plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 2, abendHeisst: 'Abend', uhr: 18,
  morgen: { 2: 'Die Zwiebeln sind gekommen: Heute gibt es Zwiebelwurst. Die Blasmusik hat ein neues Stück geübt und spielt einen Tusch mehr.' },
  ausgabe: 'klappe',
  kniff: 'Ein Wagen und eine Klappe: Wer davorsteht, sieht, was über der Theke brennt. Beim Tusch der Blasmusik hüpft, was niemand festhält.',
  ankunft: 'Ein Wagen, ein Rost, eine Klappe. Davor steht das halbe Dorf und schaut uns auf die Finger.',
  abschied: 'Die Chilbi zieht weiter, der Wagen auch. Der Abwart der Berufsschule stand jeden Abend an: Seine Mensaköchin hat im Lotto gewonnen und ist seit Montag auf Mallorca.',
  zurueck: false, weiter: 'minivan',
  farben: { lack: 0x11766f, markise: 0xda4038, vanille: 0xffedc3, lichter: 0xffc64f, abend: 0x23345c, metall: 0xb3aaa0 },
  gaeste: [
    { name: 'Trudi Stammplatz', figur: 'stammkundin', zeichen: 'S', muss: true, sieht: 'graue Locken mit Dutt, runde Brille, grünes Kleid mit heller Schürze, Perlenkette' },
    { name: 'Tuba-Toni', figur: 'tubist', zeichen: 'T', muss: true, sieht: 'rote Uniform mit goldenen Knöpfen, schwarzer Hut mit Feder, Schnauz, Tuba im Arm' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', muss: true, sieht: 'dasselbe Kind wie an der Raststätte, hier mit Zuckerwatte (die Zuckerwatte ist ein Ding in der Hand, kein Teil der Figur)' },
    { name: 'Herr Magenbrot', figur: 'strohhut', zeichen: 'M', sieht: 'Strohhut mit rotem Band, weisser Schnauz, rote Weste über weissem Hemd' },
    { name: 'Losfee Lotti', figur: 'losfee', zeichen: 'L', sieht: 'Losverkäuferin vom Stand nebenan: dunkle Locken mit gelber Rose, petrolblaues Kleid, Perlenkette' },
    { name: 'Abwart Hugentobler', figur: 'abwart', zeichen: 'H', sieht: 'der Abwart der Berufsschule: Glatze, Brille, blaugrauer Kittel, schaut streng und steht jeden Abend an' },
    { name: 'Tambour Fredi', figur: 'tambour', zeichen: 'F', sieht: 'Trommler der Blasmusik: dunkelblaue Uniform mit rotem Besatz, rote Schirmmütze mit Feder' },
    { name: 'Karussell-Kari', figur: 'karussell', zeichen: 'K', sieht: 'der Mann vom Karussell: rote Locken, helles Hemd mit roten Hosenträgern, petrolblaue Fliege' },
    { name: 'Ballon-Bea (6)', figur: 'ballonkind', zeichen: 'B', sieht: 'Kind, etwa drei Viertel so gross: Zöpfe, pinke Kapuzenjacke, helle Schuhe' },
  ],
  gerichte: [
    { name: 'Bratwurst mit Bürli', ab: 1, wie: 'Wurst auf dem Schwenkrost wenden (sie rollt), ein Bürli aus dem Korb, Senf' },
    { name: 'Pommes Chilbi', ab: 1, wie: 'Kartoffel in Stäbchen schneiden, Fritteuse, Ketchup' },
    { name: 'Zwiebelwurst', ab: 2, wie: 'Wurst und Zwiebelscheiben auf den Rost, ein Bürli, Senf' },
  ],
};
