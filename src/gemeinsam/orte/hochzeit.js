// Ort 6 von 8: die Hochzeit am See, Catering im Festzelt. Plan: docs/ORTE.md. Bilder: docs/bilder/orte/06-Hochzeit/.
// Ein einziges langes Fest in drei Akten (Regeln: ../fest.js): Apéro mit dem Goldtablett, die Torte bauen, der Einzug. Danach kommt die Rechnung (../rechnung.js).
// Hinten das Küchenzelt (Blechwagen, Belegplätze, Kühlkisten, Rolltisch), vorne das Festzelt mit Tanzfläche und Rosenbogen zum See.

// ---------- Grundriss ----------
// Die Schwingtür sitzt wie im Fünfsternhaus: im Küchenzelt hinten rechts, im Festzelt vorne rechts. Tische gibt es als Stationen keine:
// Hier bestellt niemand, die Gäste stehen und tanzen. Die runden Tische am Rand sind nur Hindernisse.
const TANZ = [-2.1, -1.9, 2.1, 1.1], PLATZ = [-3.6, -1.7];      // Tanzfläche (x0, z0, x1, z1) und wo die Torte im Festzelt hinkommt
const PLAN = {
  RAUM: {
    k: { x0: -4.4, x1: 4.4, z0: -3.1, z1: 3.0, tuer: 2.7, tuerZ: -3.1, hinein: 1, tuerBreite: 1.6 },
    s: { x0: -5.6, x1: 5.6, z0: -3.6, z1: 3.5, tuer: 3.5, tuerZ: 3.5, hinein: -1, tuerBreite: 1.7 },
  },
  EINGANG: [[1.6, -4.7], [0, -4.7], [0, -3.2]],      // durch den Rosenbogen
  STATIONEN: {
    blech: { raum: 'k', art: 'blech', x: -3.95, z: -0.6, h: 1.05 },      // Blechwagen: Goldtabletts mit je sechs Böden
    kiste1: { raum: 'k', art: 'kiste', x: -3.7, z: -2.6, h: 0.6, gr: 0 },      // drei Kühlkisten: der grosse, der mittlere, der kleine Tortenstock
    kiste2: { raum: 'k', art: 'kiste', x: -2.75, z: -2.6, h: 0.6, gr: 1 },
    kiste3: { raum: 'k', art: 'kiste', x: -1.8, z: -2.6, h: 0.6, gr: 2 },
    spuele: { raum: 'k', art: 'spuele', x: 0.5, z: -2.7, h: 0.74 },
    rolltisch: { raum: 'k', art: 'torte', x: -0.6, z: 0.3, h: 0.82 },      // in der Mitte, rundum frei
    beleg1: { raum: 'k', art: 'beleg', x: 3.9, z: -1.3, h: 0.74 },      // zwei Belegplätze an der langen Theke
    beleg2: { raum: 'k', art: 'beleg', x: 3.9, z: 0.1, h: 0.74 },
    teller: { raum: 'k', art: 'teller', x: 3.95, z: 1.15, h: 0.74 },      // Dessertteller: Sie liegen nur da
    messer: { raum: 'k', art: 'messer', x: 3.9, z: 1.95, h: 0.74 },      // das Tortenmesser: Es bleibt jedes Mal in der Küche liegen
    muell: { raum: 'k', art: 'muell', x: -4.02, z: 0.75, h: 0.55 },
    loescher: { raum: 'k', art: 'loescher', x: -4.2, z: 1.5, h: 0.55 },
    mopp: { raum: 'k', art: 'mopp', x: -4.2, z: 2.25, h: 0.6 },
    tortenplatz: { raum: 's', art: 'tortenplatz', x: PLATZ[0], z: PLATZ[1], h: 0.82 },      // links hinten im Festzelt: Dort wird angeschnitten
  },
  HINDERNISSE: {
    k: { eckig: [[3.5, -2.2, 4.4, 2.5], [-4.4, -1.15, -3.6, -0.05], [-4.4, -3.1, -1.3, -2.25], [-0.5, -3.1, 1.5, -2.35]], rund: [[-4.02, 0.75, 0.26]] },      // Theke, Blechwagen, Kühlkisten, Herd mit Spülbecken, Abfallsack
    // Vier Zeltstangen an den Ecken der Tanzfläche, fünf runde Tische mit Stühlen am Rand
    s: { eckig: [], rund: [[-2.5, -2.3, 0.12], [2.5, -2.3, 0.12], [-2.5, 1.5, 0.12], [2.5, 1.5, 0.12], [-3.9, 2.35, 0.82], [-1.3, 2.55, 0.82], [1.2, 2.55, 0.82], [4.65, -0.6, 0.82], [4.6, -2.55, 0.82], [-4.75, 0.45, 0.7]] },
  },
  START: (i) => [-0.4 + i * 0.8, 1.9],
  KAMERA: { k: 0.93, s: 1 }, DRAUSSEN: true,
  TUER: { blatt: 0x5c7a45, glas: [0xfff0cf, 0xf3d9a4] }, EIMER: 0x617343,
  LICHT: { himmel: 0xffe3c4, boden: 0x8c6a50, sonne: 0xffcf9c, grund: 0x2b2438, ferne: 0x8e86bc },      // ferne: das Violett, in dem der gebackene Abendhimmel oben endet
  // Was nur das Fest braucht (fest.js und die Bühne): Tanzfläche, Rosenbogen, Stehplätze, die Runde der Brautmutter, Kabel und Kanten
  FEST: {
    tanz: TANZ, platz: PLATZ, bogen: [0, -3.0],      // bogen: Dort steht, wer die Rede hält
    // Wer bei der Torte steht, sobald sie da ist: links von ihr, damit man sie im Blick von oben sieht. Die Brautmutter passt von hinten auf
    braut: [-4.6, -1.75], braeutigam: [-4.6, -2.45], mutter: [-3.85, -2.85],
    // Die Polonaise: eine Linie quer über das Parkett. Beim Punkt Nummer kopf steht die Brautmutter und zahlt, hinter ihr die ganze Gesellschaft; danach machen sie kehrt und tanzen hinten herum davon, damit niemand durch den Koch bei der Torte läuft
    polonaise: { weg: [[4.0, 1.0], [2.2, 0.35], [0.3, -0.55], [-1.2, -1.15], [-2.55, -1.45], [-2.0, -1.98], [-1.0, -2.55], [0.7, -2.7], [1.7, -2.15], [1.9, -1.0], [1.2, 0.1], [0, 0.6], [-1.4, 0.5]], kopf: 4 },
    stehen: [[-3.2, 0.4], [3.1, 0.5], [-1.3, -2.7], [0, 1.55], [3.2, -1.2], [2.9, 1.9], [1.4, -2.75], [-1.5, 1.5], [3.0, -2.5], [-3.0, 1.35], [4.4, 1.0], [1.6, 1.55], [4.5, 2.2]],
    runde: [[-3.5, 1.25], [-3.05, -2.75], [0, -2.85], [3.45, -2.45], [3.65, 1.45], [0.8, 1.55]],
    // Schwellen: Strecken am Boden, über die Tablett und Torte nur sachte kommen. In der Küche ein Kabel quer vor der Tür, im Festzelt der Rand des Parketts und ein Kabel am hinteren Weg
    schwellen: [
      { raum: 'k', a: [1.5, -2.35], b: [3.5, -0.75], was: 'Kabel' },
      { raum: 's', a: [TANZ[0], TANZ[1]], b: [TANZ[2], TANZ[1]], was: 'Parkett' }, { raum: 's', a: [TANZ[2], TANZ[1]], b: [TANZ[2], TANZ[3]], was: 'Parkett' },
      { raum: 's', a: [TANZ[2], TANZ[3]], b: [TANZ[0], TANZ[3]], was: 'Parkett' }, { raum: 's', a: [TANZ[0], TANZ[3]], b: [TANZ[0], TANZ[1]], was: 'Parkett' },
      { raum: 's', a: [2.5, -2.3], b: [2.5, -3.6], was: 'Kabel' },
    ],
  },
};

// ---------- Regeln ----------
const REGELN = {
  ausgabe: 'fest',       // kein Pass, keine Tische: Häppchen und Torte gehen auf dem Goldtablett zu den Gästen
  wein: false, getraenk: null, hummer: false, kontrolle: false, kritiker: false, wuensche: false,
  laden: [],             // im Zelt steht nur, was der Partyservice mitgebracht hat
  dackel: false,         // hier heult schon Noldi
  speisekarte: false,    // es gibt, was das Brautpaar ausgesucht hat
  tagesmenue: null,
};

// ---------- Zahlen und Sprüche ----------
const DATEN = {
  // tische 0: Es kommt niemand zur Tür herein, die Gesellschaft ist von Anfang an da (fest.js stellt sie auf)
  ABEND: { dauer: 420, tische: [0, 0, 0, 0, 0], pause: [0, 30, 20, 15, 12], zweiter: [0, 50, 34, 24, 16], geduldBestellen: [0, 130, 112, 98, 88], geduldEssen: [0, 175, 150, 135, 125], ungeduldig: 0.35, essen: 12, teller: [0, 0, 0, 0, 0], liegenlassen: [0, 0, 0, 0, 0], kontrolleNach: 1e9, kontrollePause: 1e9, hummer: { mal: [0, 0, 0, 0, 0], ab: 1e9, dazu: 0, pause: 1e9, bummelt: [0, 45, 35, 28, 28], imSaal: 12 } },
  KARTE: { gross: [0, 0], einfach: 0 },      // keine Karte: Es gibt, was bestellt wurde
  FEST: {
    akt: [150, 240],      // Sekunden: Ende des Apéros, Ende der Rede
    // Wer da ist: Brautpaar, Brautmutter und Noldi immer; dazu stehende Gäste und weitere Tanzpaare je nach Zahl der Köche
    gaeste: [0, 8, 9, 9, 9], paare: [0, 1, 1, 2, 2],
    leute: [['brautvater', 'Brautvater Hansruedi'], ['trauzeuge', 'Trauzeuge Beat'], ['hochzeitsfotografin', 'Fotografin Keller'], ['saengerin', 'Sängerin Dolores'], ['blumenkind', 'Blumenkind Lina']],
    // Apéro
    aperoHoechstens: 4,      // so viele halbe Sterne kostet der Apéro höchstens: Die Torte soll noch zählen, auch wenn der Apéro misslingt
    boeden: 6, hungrig: [0, 3, 4, 5, 6], geduld: 45, erster: 5, pause: [14, 26],      // so viele wollen zugleich ein Häppchen, so lange warten sie, so lange sind sie danach satt
    nah: 0.95, zoegert: 0.4,      // so nah muss das Tablett kommen, so lange greift der Gast
    preis: 4, schoen: 2,      // Franken je Häppchen, Trinkgeld für ein sauber belegtes
    genau: 0.02, daneben: 0.045,      // Belegen: bis hierhin sitzt der Belag schön; darüber liegt er neben dem Boden
    rasch: { je: 0.4, weit: 0.034 },      // Belegen mit einem Druck: Sekunden je Häppchen, und so weit neben die Mitte fällt der Belag dabei höchstens. Schöner wird es von Hand
    noldi: 2, noldiPause: 16,      // so viele nimmt Noldi auf einmal, so lange lässt er einen danach in Ruhe
    wirbel: { r: 0.62, pause: 4, weg: 2 },      // Tanzpaare: so nah wirbeln sie einen herum, so viele Häppchen fliegen dabei
    rosmarie: { tempo: 0.75, sieht: 1.5, halt: 2.5 },      // die Brautmutter macht ihre Runde und sieht, was am Boden liegt
    // Torte
    versatz: 0.085, rosen: 8, reserve: 2,      // weiter daneben rutscht der Stock wieder ab; acht Rosen gehören drauf, zwei sind Reserve
    spaet: 20, spaetMal: 4,      // steht die Torte nach der Rede nicht, kostet das alle 20 Sekunden einen halben Stern
    alleinNascht: 2.2,      // allein wartet Noldi so viel länger: Wer schnell das Messer holt, schafft es
    wache: 2.3, nascht: 4.5, bisse: 2, naschPause: 9,      // Noldi nascht, wenn so lange kein Koch so nah bei der Torte ist
    sicht: 1.9,      // die Braut sieht eine Lücke, die ihr höchstens so weit (im Bogenmass) abgewandt ist
    stuecke: [0, 8, 10, 12, 12], schnittMin: 0.16, gleich: 0.3, klein: 0.55, gross: 1.6,      // so viele Stücke; ein Stück gilt als schön, wenn es höchstens 30 % vom Mass abweicht
    stueck: 9, stueckSchoen: 3, stueckKlein: 4, aufsTablett: 4, geduldTorte: 85,
    pauschale: 1800, ende: 7,      // Franken von der Brautmutter, wenn alle ihre Torte haben, bei fünf Sternen (sonst entsprechend weniger); Sekunden bis zur Zeitung
    // Die Rechnung (rechnung.js). sprung: so viel teurer macht sie jeder Posten; nerven: so viel hält Rosmarie aus (von … bis); griff: so lange greift sie danach; stellt: so lange stellen sich alle auf;
    // nah, wartet, ruhe: Sie greift erst zu, wenn ein Koch so nah bei der Torte steht, oder nach so vielen Sekunden, und gönnt ihm zuerst einen Augenblick; halb: So viel gibt es, wenn die Torte nicht für alle gereicht hat;
    // tanzt, marsch: So lange und so schnell zieht die Polonaise danach durchs Zelt; hoechstens: Länger dauert das Zahlen nie
    rechnung: {
      sprung: 1.2, nerven: [0.95, 2], griff: 4.6, stellt: 3.4, nah: 2.4, wartet: 14, ruhe: 1.6, halb: 0.4, tanzt: 7, marsch: 1.05, hoechstens: 130, fest: 'Ein Fest, wie besprochen',
      fragt: ['So. Und was macht das jetzt?', 'Die Rechnung, bitte. Ich habe die Brille dabei.', 'Ich möchte zahlen. Bevor hinter mir alle losziehen.'],
      posten: [
        ['Luft im Zelt', 'Die LUFT? Die war schon da!'], ['Lächeln des Personals', 'Wann hat hier jemand gelächelt?'], ['Seeblick', 'Der See gehört der Gemeinde!'], ['Sonnenuntergang', 'Den hat der Herrgott gemacht!'],
        ['Servietten falten', 'Gefaltet? Die waren zerknüllt!'], ['Parkett abgetanzt', 'Mein Schwager tanzt gar nicht. Er schwankt!'], ['Zuhören bei der Rede', 'Das verstehe ich. Das war Arbeit.'], ['Applaus', 'Geklatscht haben WIR!'],
        ['Aufpassen auf Noldi', 'Behalten Sie ihn. Dann sind wir quitt.'], ['Gabeln, leihweise', 'Ich habe sie doch alle zurückgelegt! Fast alle.'], ['Blumen anschauen', 'Das sind MEINE Blumen!'], ['Rührung (drei Tränen)', 'Geweint habe doch nur ich!'],
        ['Stehplätze', 'Weil es keine Stühle gab!'], ['Musik, mitgesummt', 'Ich habe nur geatmet!'],
      ],
      schweigen: ['Schweigen über die Torte', 'Moment. Was ist mit der Torte?'],
      spaet: [['Papier, extralang', 'Das PAPIER zahle ich auch noch?'], ['Diese Rechnung schreiben', 'Die Rechnung kostet auch etwas?!'], ['Aufrunden', 'Aufgerundet? Worauf? Auf den Mond?'], ['Trinkgeld, freiwillig', 'Freiwillig? Seit wann bin ich freiwillig?']],
      zahltSagt: ['Da. Und ich will eine Quittung.', 'Gut. Und jetzt wird getanzt!', 'Teurer als die Kapelle. Aber wenigstens hat es geschmeckt.'],
      teuerSagt: ['Dafür hätte ich noch eine zweite Tochter verheiraten können!', 'Da. Mein Auto steht vor dem Zelt. Der Schlüssel steckt.', 'So. Jetzt bin ich arm. Musik!'],
      vaterSagt: ['Lasst sie liegen. So ruhig war es seit dreissig Jahren nicht. Ich zahle.', 'Ich übernehme das. Und bitte leise, sie schläft.', 'Sie atmet. Gut. Was war abgemacht?'],
      vergessenSagt: ['Wo bin ich? Und wer heiratet hier?', 'Schönes Fest! Von wem ist das?', 'Was kostet das? Ich habe es vergessen. Oder verdrängt.'],
      wiederDa: ['Habe ich Rahm im Gesicht?', 'Ich habe geträumt, ich müsste zahlen.', 'Mmh. Die Torte ist wirklich gut.'],
    },
    // Wackeln (rechnet der Browser dessen, der trägt): Feder, Dämpfung, wie stark Beschleunigung kippt (schub), ab welcher Neigung etwas rutscht.
    // schwelle und wirbel: so hoch schlägt es für sich allein aus, wenn man über ein Kabel fährt oder herumgewirbelt wird. stuetze: Steht ein
    // zweiter Koch so nah (nah) beim Rolltisch, wackelt die Torte um diesen Faktor weniger. tempo: Mit dem Rolltisch geht man langsamer
    tablett: { feder: 46, daempf: 5.2, schub: 1.45, rutscht: 0.7, schwelle: 0.3, wirbel: 0.5, spurt: 2.2, takt: 0.35 },
    wagen: { feder: 30, daempf: 3.1, schub: 1.85, rutscht: 1, warnt: 0.6, schwelle: 0.55, wirbel: 0.75, spurt: 2.2, stuetze: 2.4, nah: 1.25, tempo: 0.82 },
    sagt: {
      ruft: ['Hallo? Häppchen?', 'Juhu, hierher!', 'Ich hätte auch gern eins!', 'Psst! Hier ist noch jemand hungrig.', 'Kommt das Tablett auch einmal zu mir?'],
      nimmt: ['Mmh, Lachs. Wie am Polterabend, nur ohne Polizei.', 'Danke! Das dritte ist immer das beste.', 'Oh, mit Tomätli! Da sage ich nicht Nein.', 'Fein. Und wo ist der Weisswein?', 'Merci vielmal. Seit der Kirche habe ich nichts gegessen.', 'Das Beeri obendrauf! Jesses, wie herzig.', 'Endlich. Die Predigt ging zwei Stunden.', 'Klein, aber teuer. Wie die Flitterwochen.', 'Eins für jetzt. Das für später hole ich gleich.'],
      schief: ['Der Lachs hängt etwas schief. Wie Onkel Fredi.', 'Ist das Kunst, oder ist es umgefallen?', 'Schmeckt besser, als es aussieht.', 'Belegt hat das jemand im Laufschritt, gell?'],
      nackt: ['Ein trockenes Brötli? Ist das die Sparvariante?', 'Da fehlt doch etwas obendrauf.', 'Aha. Der Boden der Tatsachen.', 'Ohne alles? Die Ehe fängt ja gut an.'],
      dreckig: ['Es knirscht ein wenig. Ist das Mohn?', 'Hm. Schmeckt nach Parkett.', 'Interessant. So erdig.'],
      hungrig: ['Gibt es hier auch etwas zu essen, oder nur Reden?', 'Ich sehe das Tablett immer nur von hinten.', 'Mein Magen knurrt lauter als die Musik.', 'An der Hochzeit von Müllers gab es wenigstens Chips.'],
      noldi: ['Ich nehme zwei. Eins für meinen Hund.', 'Mami hat gesagt, ich darf.', 'Hat es auch welche ohne Fisch? Egal.', 'Ich habe noch gar keins gehabt. Fast.'],
      mutterGut: ['Akzeptabel.', 'Na also. Es geht doch.', 'Die Garnitur sitzt. Weitermachen.'],
      mutterSchief: ['Schief belegt. An meiner Hochzeit hätte es das nicht gegeben.', 'Das Auge isst mit. Merken Sie sich das.', 'Haben Sie das mit Handschuhen belegt? Mit Boxhandschuhen?'],
      mutterPfui: ['Das bieten Sie der Brautmutter an?', 'Ich habe genau gesehen, wo das vorher lag.', 'Ein nackter Boden. Für mich. Soso.'],
      mutterBoden: ['Auf dem Parkett liegt ein Häppchen. An der Hochzeit meiner Tochter!', 'Wer hat hier Lachs verloren?', 'Das hebe ICH jetzt auf. Und ich merke es mir.'],
      mutterRunde: ['Ich schaue nur, ob alles seine Ordnung hat.', 'Die Servietten liegen schief. Alle.', 'Wer hat die Stühle so hingestellt?'],
      wirbel: ['Hoppla! Darf ich bitten?', 'Linksherum, bitte!', 'Achtung, wir kommen!', 'Und eins, zwei, drei … oh.', 'Das Personal tanzt mit, wie schön!'],
      rede: ['Liebe Gäste, ich mache es kurz.', 'Kennengelernt haben wir uns an der Chilbi. Sie hat mir die Bratwurst weggegessen.', 'Mein Schwiegervater sagte: Bub, wenn du sie heiratest, zahlst du das Zelt.', 'Ich danke Rosmarie. Sie hat alles organisiert. Wirklich alles. Auch mich.', 'Dank auch an den Partyservice, der seit gestern durcharbeitet. Glaube ich.', 'Den Ring hatte ich übrigens im Handschuhfach. Drei Wochen lang.', 'Und jetzt fehlt nur noch eines: die Torte!'],
      hinhalten: ['Äh … die Torte kommt gleich. Kennt ihr den vom Pfarrer und dem Traktor?', 'Dann erzähle ich noch, wie wir das Zelt aufgestellt haben.', 'Ich könnte auch etwas singen.', 'Rosmarie, schau nicht so.'],
      redeAus: ['Da kommt sie ja schon! Ich bin fertig.', 'Die Torte! Vergesst, was ich sagen wollte.'],
      hoert: ['Hört, hört!', 'Bravo!', 'Jööö.', 'Das mit der Bratwurst stimmt.'],
      noldiTorte: ['Mmmh, Torte …', 'Ich schau ja nur!', 'Die Rose da ist ganz locker. Soll ich?', 'Wann wird die angeschnitten? Jetzt?'],
      noldiNascht: ['Mmpf. Ich war das nicht!', 'Das war schon so.', 'Die hat da eine Delle gehabt. Ehrlich.'],
      brautGut: ['Oh! Sie ist wunderschön!', 'Genau so habe ich sie mir gewünscht.'],
      brautLuecke: ['Da FEHLT ein Stück!', 'Wer hat in meine Torte gebissen?!'],
      mutterLuecke: ['Ich habe es ja gesagt: Man hätte den Konditor nehmen sollen.', 'Angebissen. Vor allen Leuten.'],
      brautKahl: ['Hübsch. Etwas kahl vielleicht?', 'Waren da nicht mehr Rosen bestellt?'],
      brautStock: ['Waren es nicht drei Stöcke?', 'Sie ist … kleiner als auf dem Foto.'],
      stueck: ['Ein Stück wie aus dem Bilderbuch.', 'Genau richtig. Danke!', 'Mit Rose! Die hebe ich auf.', 'Mmh. Dafür hat sich die Rede gelohnt.'],
      stueckKlein: ['Ist das ein Stück oder ein Krümel?', 'Für die Linie, nehme ich an.', 'Das sehe ich nur mit Brille.'],
      stueckGross: ['Hui, das ist ja ein halber Stock!', 'Das reicht bis Weihnachten.', 'Da hat es jemand gut mit mir gemeint.'],
      stueckBraut: ['Das erste Stück! Danke.', 'Für mich? Ich teile es mit ihm. Vielleicht.'],
      stueckMutter: ['Es schmeckt. Das überrascht mich.', 'Nicht zu süss. Immerhin.'],
      stueckDreckig: ['Knusprig. Ist das Krokant?', 'Die Creme hat ein Muster. Ist das ein Schuhprofil?', 'Schmeckt ein bisschen nach Tanzfläche.'],
      stueckPfui: ['Da steckt ein Absatz drin. Ein ABSATZ.', 'Dieses Stück lag am Boden. Ich habe es gesehen.'],
      erstes: ['Das erste Stück gehört der Braut!', 'Zuerst die Braut. So gehört sich das.'],
      ohne: ['Und ich? Ich habe extra nichts gegessen!', 'Keine Torte? An einer Hochzeit?'],
      prost: ['Auf das Brautpaar!', 'Hoch sollen sie leben!', 'Prost!', 'Auf die Liebe und den Lachs!'],
    },
    zeilen: {
      luecke: 'Skandal am See: Braut entdeckt Biss in der Hochzeitstorte. Ein Siebenjähriger schweigt',
      vertuscht: 'Niemand merkt etwas: Eine Rose rettet die Hochzeitstorte. Ein Siebenjähriger schweigt',
      stock: 'Aus drei Stöcken wurden zwei: Hochzeitstorte verliert unterwegs das Obergeschoss',
      boden: (n) => `${n} Häppchen auf dem Parkett: Die Brautmutter führt Buch`,
      spaet: 'Bräutigam redet und redet: Die Torte liess auf sich warten',
      krumm: 'Tortenstücke vom Krümel bis zum Ziegelstein: Hochzeitsgäste vergleichen ihre Teller',
      polonaise: (n) => `Brautmutter fällt beim Zahlen um, und ${n - 1} Gäste fallen mit: Längste Polonaise am See endet am Boden`,
      rechnung: (p) => `Hochzeitsgäste zahlen ${p.n} Franken für «${p.t}». Die Brautmutter will es rahmen lassen`,
      ohne: (n) => `Hochzeit am See: ${n} Gäste gehen ohne Torte heim. Die Brautmutter schreibt einen Brief`,
      gut: 'Ein Fest wie im Film: Torte heil, Gäste satt, Brautmutter beinahe zufrieden',
      sonst: 'Hochzeit am See: Es wurde getanzt, gegessen und nur wenig fallen gelassen',
    },
  },
  FEILSCHEN: { verfliegt: 3.2, knapp: 0.8, schneller: 0.84, vergessen: 0.25, wucht: [1500, 3800], still: [1, 1.4], kegel: [1.1, 1.7], kegelZahl: [9, 17], kegelLiegt: 3, liegt: 9, schluss: 0, wecken: 'Torte ins Gesicht!', kommt: 'Torte kommt …' },      // gefeilscht wird hier nur einmal, ganz am Schluss: um die Rechnung
  ZEILEN: { zeitung: 'Seebote', zu: 'Hochzeit am See endet vor der Torte: Die Brautmutter schickt den Partyservice heim', leer: 'Hochzeit am See: Es wurde getanzt, gegessen und nur wenig fallen gelassen' },
};

export const HOCHZEIT = {
  id: 'hochzeit', nr: 6, name: 'Hochzeit am See', art: 'Festzelt', vorlage: '06-Hochzeit', licht: 'Sommerdämmerung',
  gebaut: true, plan: PLAN, regeln: REGELN, daten: DATEN,
  abende: 1, abendHeisst: 'Fest', uhr: 17,
  ausgabe: 'fest',
  kniff: 'Ein langer Abend, fast alles ist vorbereitet: Häppchen auf dem Tablett durch die Tanzenden balancieren, die Torte stapeln, sie zu zweit hineintragen. Ein Kind nascht. Und wer zahlt, will die Rechnung sehen.',
  ankunft: 'Ein Festzelt am See, hundert Gäste, eine Torte mit drei Stöcken. Fast alles ist vorbereitet. Fast.',
  abschied: 'Ein Fest wie im Film. Nur stand unser Lieferwagen am Hang, und die Handbremse war nie unsere Stärke. Er liegt jetzt im See. Wir nehmen den Zug.',
  zurueck: true, weiter: 'zug',
  farben: { zelt: 0xffebd1, rose: 0xdb8b8b, blaetter: 0x617343, messing: 0xcd963e, parkett: 0xb37246, see: 0x67658c },
  gaeste: [
    { name: 'Die Braut', figur: 'braut', zeichen: 'B', muss: true, sieht: 'blonde Haare, Rosenkranz und Schleier, weisses Kleid, Perlen, Rosenstrauss (darf der Skilehrerin ähnlich sehen)' },
    { name: 'Der Bräutigam', figur: 'braeutigam', zeichen: 'B', muss: true, sieht: 'dunkle Locken, Schnauz, schwarzer Frack mit Fliege, Rose im Knopfloch' },
    { name: 'Brautmutter Rosmarie', figur: 'brautmutter', zeichen: 'R', muss: true, sieht: 'graue Haare, rosa Hut mit Rosen, rosa Kleid, Perlenkette; die Strengste im Zelt' },
    { name: 'Noldi (7)', figur: 'kind', zeichen: 'N', sieht: 'dasselbe Kind, hier mit einem Stück Torte' },
  ],
  dazu: ['tubist', 'bauer', 'jasserin', 'baron', 'madame', 'tante', 'direktor', 'graefin'],
  gerichte: [
    { name: 'Apérohäppchen auf dem Goldtablett', ab: 1, wie: 'im Akkord belegen (Boden, Belag, Garnitur), dann mit dem Tablett durch die Gäste: Es kippt, wenn man rennt oder bremst' },
    { name: 'Rosentorte mit drei Stöcken', ab: 1, wie: 'stapeln und mit Rosen verzieren, zu zweit über die Tanzfläche tragen (allein: auf dem Rolltisch), in gleich grosse Stücke schneiden' },
  ],
};
