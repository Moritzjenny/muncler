// Alle Zahlen und Texte des Spiels. Hier wird am Gleichgewicht geschraubt.
export const VERSION = 14;               // erhöhen, wenn Server und Browser neu zusammenpassen müssen
export const MAX_SPIELER = 4;
export const TEMPO = 3.5;                // Gehtempo in m/s

export const FARBEN = [                  // die vier Köche aus den Konzeptbildern
  { name: 'rot', schuerze: 0xc9242c, haut: 0xf6c09a, haar: 0x2b2422, bart: 'gross' },
  { name: 'blau', schuerze: 0x2c55b8, haut: 0xf8c9a4, haar: 0xeeb23c, bart: 'mittel' },
  { name: 'gelb', schuerze: 0xe3a81f, haut: 0x8a5233, haar: 0x2a2220, bart: 'klein' },
  { name: 'gruen', schuerze: 0x3c8f4c, haut: 0xf3bf97, haar: 0x6b4028, bart: 'mittel', brille: true },
];

// ---------- Zutaten ----------
// In der Pfanne: braun = so schnell bräunt es (1 = wie HERD.braun), kern = so viel länger braucht es innen
export const ZUTATEN = {
  steak: { name: 'Steak', mehr: 'Steaks', braun: 0.9, kern: 1, haut: 0xb5322c, schnitt: 0xc43a34, gar: 0x8d5238, farbe: '#b5322c' },
  kartoffel: { name: 'Kartoffel', mehr: 'Kartoffeln', braun: 0.6, kern: 1.35, haut: 0xc98c42, schnitt: 0xf6dc6a, gar: 0xf7cf45, farbe: '#c98c42' },
  karotte: { name: 'Karotte', mehr: 'Karotten', braun: 0.6, kern: 1.35, haut: 0xf07f22, schnitt: 0xffa040, gar: 0xf57a14, farbe: '#f07f22' },
  tomate: { name: 'Tomate', mehr: 'Tomaten', braun: 1, kern: 1, haut: 0xd92f20, schnitt: 0xf0604a, gar: 0xc04028, farbe: '#d92f20' },
  gurke: { name: 'Gurke', mehr: 'Gurken', braun: 1, kern: 1, haut: 0x3f7d33, schnitt: 0xd3e7a2, gar: 0xb4c070, farbe: '#4f9a3b' },
  zwiebel: { name: 'Zwiebel', mehr: 'Zwiebeln', braun: 0.6, kern: 1.2, haut: 0xd39a4a, schnitt: 0xf6ecdd, gar: 0xe8cf95, farbe: '#d39a4a' },
};

// ---------- Gerichte ----------
// teile: Zutat, Zubereitung (roh, gebraten, gekocht), Anzahl Stücke, in die sie geschnitten wird, hoechst: so gross darf ein Stück
// sein (Anteil am Ganzen, sonst die Hälfte). zeit: so viel länger als üblich warten die Gäste darauf
export const GERICHTE = {
  steak_kartoffel: { name: 'Steak Muncler', zusatz: 'mit Bratkartoffeln und Sauce', preis: 48, ab: 1, sauce: true, turm: 0.18, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 4 }] },
  salat: { name: 'Salade Élégante', zusatz: 'mit Tomate, Gurke und Dressing', preis: 26, ab: 1, sauce: true, turm: 0.19, teile: [{ z: 'tomate', art: 'roh', stuecke: 4 }, { z: 'gurke', art: 'roh', stuecke: 5 }] },
  steak_karotte: { name: 'Steak Royal', zusatz: 'an gekochten Karotten', preis: 46, ab: 2, sauce: true, turm: 0.14, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'karotte', art: 'gekocht', stuecke: 5 }] },
  eintopf: { name: 'Pot-au-feu 1897', zusatz: 'Karotte, Kartoffel und Zwiebel aus einem Topf', preis: 34, ab: 2, sauce: false, salz: true, zeit: 1.25, teile: [{ z: 'karotte', art: 'gekocht', stuecke: 4 }, { z: 'kartoffel', art: 'gekocht', stuecke: 4 }, { z: 'zwiebel', art: 'gekocht', stuecke: 3 }] },
  pfanne: { name: 'Poêlée Grand-mère', zusatz: 'Kartoffel, Karotte und Zwiebel gebraten', preis: 36, ab: 3, sauce: false, zeit: 1.2, turm: 0.19, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 4 }, { z: 'karotte', art: 'gebraten', stuecke: 4 }, { z: 'zwiebel', art: 'gebraten', stuecke: 3 }] },
  tatar: { name: 'Tartare 1897', zusatz: 'rohes Steak, klein gehackt, mit Zwiebel', preis: 52, ab: 4, sauce: false, turm: 0.145, teile: [{ z: 'steak', art: 'roh', stuecke: 8, hoechst: 0.25 }, { z: 'zwiebel', art: 'roh', stuecke: 4 }] },
  frites: { name: 'Steak Frites', zusatz: 'mit einem Berg Pommes', preis: 58, ab: 5, sauce: true, zeit: 1.15, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 10, hoechst: 0.2 }] },
  suppe: { name: 'Potage Rouge', zusatz: 'Tomate, Karotte und Zwiebel aus dem Topf', preis: 38, ab: 6, sauce: false, salz: true, zeit: 1.25, teile: [{ z: 'tomate', art: 'gekocht', stuecke: 4 }, { z: 'karotte', art: 'gekocht', stuecke: 3 }, { z: 'zwiebel', art: 'gekocht', stuecke: 2 }] },
  carpaccio: { name: 'Carpaccio Vert', zusatz: 'Gurke in feinen Scheiben, mit Tomate', preis: 34, ab: 7, sauce: true, teile: [{ z: 'gurke', art: 'roh', stuecke: 10, hoechst: 0.18 }, { z: 'tomate', art: 'roh', stuecke: 4 }] },
};

// ---------- Kochen ----------
export const HERD = {
  kern: 6400,            // Sekunden bis durch = kern × Dicke² (Dicke in Metern, siehe form.js)
  braun: 8.5,            // Sekunden, bis eine Seite goldbraun ist (Dicke 5 cm, mittlere Hitze)
  stufen: [0, 0.5, 1, 1.75], kernStufen: [0, 0.72, 1, 1.3],    // Hitze klein, mittel, gross: braun wird es schneller als durch
  ruhig: [0, 0.75, 0.9, 1, 1],                                 // allein und zu zweit bräunt alles gemächlicher (nur bis es schwarz ist: Danach qualmt es wie immer)
  randBraun: 0.35, randKern: 0.7,                              // am kühlen Rand der Pfanne
  kochen: 0.8,           // Topf: so viel langsamer als die Pfanne, dafür von allen Seiten
  bremse: [[1.65, 0.35], [1.1, 0.6]],                          // was schon dunkel ist, wird langsamer schwarz: [ab so viel Bräune, nur noch so schnell]
  // Feuer, Zahlen je Anzahl Köche: Ab feuerAb qualmt die Pfanne, und erst nach so vielen Sekunden Qualm (bei mittlerer Hitze) brennt
  // sie. Nach «springt» Sekunden greift der Brand auf den Nachbarn über. Allein hat man für alles am meisten Zeit.
  feuerAb: 2.35, feuerNach: [0, 22, 14, 11, 10], springt: [0, 32, 20, 15, 13],
  nachFeuer: 2.1,        // Löschen schaltet die Platte aus und kühlt das Essen auf höchstens diese Bräune: nichts fängt gleich wieder an
  ueberkochen: 34,       // Sekunden ohne Umrühren, bis der Topf überkocht
};
// wenden und eilt: ab so viel Bräune der Unterseite leuchtet ein Stück beim Braten golden (jetzt wenden) und rot (gleich schwarz)
export const GAR = { roh: 0.62, zart: 0.8, trocken: 1.75, matsch: 2.3, blass: 0.3, wenden: 0.6, eilt: 1.2, dunkel: 1.35, verbrannt: 1.65 };

// ---------- Ablauf eines Abends ----------
export const ABEND = {
  dauer: 330,                                  // Sekunden, in denen neue Gäste kommen (19:00 bis 23:00)
  tische: [0, 2, 3, 4, 4],                     // gleichzeitig besetzte Tische je Anzahl Köche
  pause: [0, 34, 22, 16, 12],                  // Sekunden zwischen zwei Gästen
  zweiter: [0, 65, 40, 24, 16],                // am ersten Abend lässt sich der zweite Gast länger Zeit: zuerst einmal ein Gericht kennenlernen
  geduldBestellen: [0, 140, 110, 95, 85], geduldEssen: [0, 200, 175, 160, 150],
  ungeduldig: 0.35,                            // bei so viel Restgeduld melden sie sich, und das hört man auch in der Küche
  essen: 9, teller: [0, 4, 5, 6, 6],
  kontrolleNach: 95, kontrollePause: 110,      // frühestens so spät will ein Gast in die Küche
  // Hummer: höchstens so oft pro Abend (je Anzahl Köche), frühestens nach ab bis ab + dazu Sekunden, danach mindestens pause Ruhe.
  // Nach «bummelt» Sekunden schaut er in den Saal, bleibt dort imSaal Sekunden und klettert dann von selbst zurück ins Becken.
  hummer: { mal: [0, 1, 1, 2, 2], ab: 120, dazu: 80, pause: 90, bummelt: [0, 45, 35, 28, 28], imSaal: 12 },
};
export const STERNE = 10;                      // halbe Sterne

// ---------- Wein ----------
// Ab Abend ab bestellt ein Teil der Gäste Wein zum Essen (chance je Anzahl Köche). Eine Flasche reicht für glaeser Gläser.
// Eingeschenkt wird am Tisch in einem Minispiel. Heraus kommt: voll (Anteil bis zum Rand) und daneben (was auf dem Tischtuch landet, in Gläsern).
// gut: von da bis da ist es richtig eingeschenkt. knapp: darunter ist es ein Fingerhut. fleck: ab so viel daneben merkt es der Gast,
// pfuetze: ab so viel tropft es auf den Boden. geduld: so viel länger wartet er danach [Fingerhut, recht, genau richtig], malheur: so viel
// kürzer nach einem Fleck. preis und trinkgeld (für genau richtig) kommen zur Rechnung; durstig: so viel weniger Trinkgeld, wenn der Wein nie kam.
// zuschauen: so viele Sekunden schaut ein Gast beim Einschenken höchstens zu, ohne dass seine Geduld weiterläuft.
export const WEIN = { ab: 2, chance: [0, 0.35, 0.5, 0.55, 0.6], glaeser: 3, preis: 14, trinkgeld: 6, gut: [0.55, 0.85], knapp: 0.3, fleck: 0.18, pfuetze: 0.5, geduld: [12, 30, 45], malheur: 12, durstig: 5, zuschauen: 15 };
export const WEINSAGT = {
  bestellt: ['Und dazu ein Glas Roten!', 'Und Wein. Viel Wein.', 'Und ein Gläschen vom Guten!'], gut: ['Ein Kenner!', 'Genau richtig eingeschenkt!', 'Wie im Grand Hotel!'], recht: ['Danke sehr.', 'Zum Wohl!'],
  knapp: ['Ein Fingerhut?', 'Ist die Flasche schon leer?'], voll: ['Randvoll! Mutig.', 'Oh, Sie meinen es gut mit mir!'], fleck: ['Auf meine HOSE!', 'Das Tischtuch trinkt mit!', 'Der Wein gehört ins GLAS!'],
  durstig: ['Und mein Wein? Ach, lassen Sie.', 'Den Wein haben Sie wohl selbst getrunken?'],
};

// ---------- Streiche unter Kollegen ----------
// Mit dem, was man trägt, lässt sich am Kollegen nebenan etwas anstellen (dieselbe Taste wie Packen und Werfen). art: was dann passiert,
// text: was auf dem Knopf steht. Dazu kommen: Geworfenes trifft, wer keine Hand frei hat (klatsch), und «BUH!» erschreckt, wer nah steht (schreck).
// schonung: So viele Sekunden lang kann man demselben Kollegen denselben Streich nicht nochmals spielen (sonst liegt einer dauernd am Boden oder sieht nie mehr etwas).
// Ein anderer Streich geht sofort: Schaum, dann Mopp, dann Hummer ist erlaubtes Chaos
export const STREICHE = { loescher: { art: 'schaum', text: 'einschäumen', schonung: 14 }, mopp: { art: 'wisch', text: 'die Füsse wegwischen', schonung: 5 }, wein: { art: 'schwips', text: 'Wein einflössen', schonung: 4 }, hummer: { art: 'zwick', text: 'den Hummer ansetzen', schonung: 7 } };
// weit: so nah muss man stehen. schaum: Sekunden Schaum vor den Augen, schwips: so lange schwankt alles, zwick: so lange hängt der Hummer am Hintern,
// fleck: so lange sieht man, was einen getroffen hat. schreck: so nah muss man für «BUH!» stehen, ruhe: so lange erschrickt jemand danach nicht
// noch einmal. blind: so lange sieht ein eingeschäumter Gast in der Küche nichts (kostet einen halben Stern). pause: so lange kann derselbe Koch nicht nochmals plagen
export const STREICH = { weit: 1.5, pause: 1.2, schaum: 7, schwips: 14, zwick: 4, fleck: 40, schreck: 1.9, ruhe: 7, blind: 6 };
export const SCHAUMGAST = ['ICH SEHE NICHTS!', 'Ist das SAHNE?', 'Mein Monokel!'];

// ---------- Kein Abend wie der andere ----------
// Ab dem zweiten Abend liegen drei Karten auf dem Tisch, und alle Köche stimmen ab. ab: frühester Abend, koeche: so viele braucht es
// mindestens, lohn: so viel mehr zahlen die Gäste, geduld: so viel länger warten sie. Ab KARTEN.doppelt hat jede Karte zwei davon.
export const MOTTOS = {
  mond: { name: 'Vollmond', text: 'Alles ist federleicht. Auch Kartoffeln, Steaks und Köche.', zeile: 'Schwerelos gut: «Mein Steak schwebte. Ich auch.»', ab: 2, lohn: 1.2, geduld: 1.1 },
  seife: { name: 'Frisch gebohnert', text: 'Der Boden glänzt, und nichts bleibt, wo es ist. Bremsen sind ausverkauft.', zeile: 'Glanzleistung! So sauber war der Boden noch nie. So nah sah ihn die Mannschaft auch noch nie.', ab: 2, lohn: 1.3, geduld: 1.15 },
  riesen: { name: 'Riesengemüse', text: 'Der Bauer hat es dieses Jahr übertrieben.', zeile: 'Gast von Karotte eingeklemmt. «Es war mir eine Ehre.»', ab: 2, lohn: 1.2, geduld: 1.4 },
  zwillinge: { name: 'Zwillingstreffen', text: 'Sie kommen zusammen, sehen gleich aus und bestellen dasselbe. Gleichzeitig.', zeile: 'Reporter sieht doppelt: «Und beide waren zufrieden. Glaube ich.»', ab: 3, lohn: 1.2, geduld: 1.35 },
  zug: { name: 'Der Nachtzug', text: 'Er fährt direkt unter der Küche durch. Wenn es läutet: stehen bleiben!', zeile: 'Der Nachtzug hatte keine Verspätung. Das Essen schon.', ab: 3, lohn: 1.3, geduld: 1.15 },
  espresso: { name: 'Fünf Espresso', text: 'Alle sind hellwach, auch die Gäste. Nur die Hände zittern ein wenig.', zeile: 'Schnellster Service der Stadt! Der Koch war schon wieder weg, bevor er da war.', ab: 3, lohn: 1.3, geduld: 0.85, pause: 0.78 },
  band: { name: 'Verknotete Schürzen', text: 'Jemand hat euch zusammengebunden. Mit Gummiband.', zeile: 'Selten sah man eine Küche, die so zusammenhält. Es blieb ihr nichts anderes übrig.', ab: 3, koeche: 2, lohn: 1.5, geduld: 1.4, pause: 1.2 },
  dunkel: { name: 'Stromausfall', text: 'Heute nur Kerzenlicht. Ihr seht fast nichts. Die Gäste zum Glück auch nicht.', zeile: 'Dinner im Dunkeln: «Ich weiss nicht, was ich gegessen habe, aber es war köstlich.»', ab: 4, lohn: 1.3, geduld: 1.15 },
};
export const KARTEN = { ab: 2, doppelt: 8, frist: 20, pause: 2.6, pauseEinig: 1.1, gespielt: 6 };      // frist: so lange wartet die Wahl nach der ersten Stimme auf die anderen, gespielt: so viel mehr zählt gespielt als nur ausgelegt
export const MOND = 3.3;                       // Fallbeschleunigung bei Vollmond (sonst 9.8)
// Nachtzug: erste Fahrt nach ab bis ab + dazu Sekunden, danach alle pause bis pause + dazu. Es läutet vorwarnung Sekunden vorher und bebt dauer Sekunden.
// Wer dann läuft, stolpert im Schnitt nach stolpern Sekunden.
export const ZUG = { ab: 22, dazu: 16, pause: 42, vorwarnung: 3.4, dauer: 5.5, stolpern: 1.1 };
export const ESPRESSO = { tempo: 1.6, essen: 0.6 };      // Gehtempo, Essenszeit
export const RIESIG = { mal: 1.5, stuecke: 1.5, hoechst: 0.3 };       // so viel grösser ist das Gemüse, so viel mehr Stücke stehen auf dem Zettel
export const BAND = { lang: 5, zug: 24, reisst: 1.4 };                // so lang ist das Gummiband ohne zu ziehen, so stark zieht es, ab so viel Dehnung reisst es jemanden aus der Arbeit

// ---------- Sonderwünsche ----------
// Was ein Gast ausser dem Gericht noch will. Ob der Teller es hergibt, prüft wuensche.js. kurz: auf dem Zettel, tu: Hinweis beim
// Anrichten, sagt: beim Bestellen, danke: erfüllt, was, frage und namen wie bei MAKEL (nicht erfüllt). leicht: kommt schon am zweiten Abend
export const WUENSCHE = {
  turm: { kurz: 'Hoch gestapelt', tu: 'Hoch stapeln!', sagt: ['Und bitte HOCH gestapelt, ich bin Architekt!', 'Und je höher, desto besser!'], danke: ['Was für ein Turm!', 'Den darf man gar nicht essen!'], was: 'kein Turm', frage: ['Das nennen Sie einen Turm?', 'Der Turm ist wohl umgefallen?'], namen: ['Bungalow-Küche', 'Turm, liegend serviert', 'Erdgeschoss «Chic»'] },
  gesicht: { kurz: 'Ein lachendes Gesicht', tu: 'Ein Gesicht machen!', leicht: true, sagt: ['Und mein Teller soll mich ANLACHEN!', 'Und bitte mit einem Gesicht drauf!'], danke: ['Es lacht mich an! Ich lache zurück!', 'Der Teller mag mich!'], was: 'kein Gesicht', frage: ['Und wo ist das Gesicht?', 'Warum schaut mein Teller so böse?'], namen: ['Abstrakte Phase', 'Es schläft schon', 'Selbstporträt des Kochs'] },
  herz: { kurz: 'Ein Herz aus Sauce', tu: 'Ein Herz aus Sauce malen!', sagt: ['Und ein Herz dazu, es ist unser Hochzeitstag!', 'Und bitte mit etwas Liebe. Sichtbar.'], danke: ['Ein HERZ! Für MICH!', 'Ich nehme den Teller mit nach Hause!'], was: 'kein Herz', frage: ['Und wo ist die Liebe?', 'Das soll ein Herz sein?'], namen: ['Herz, anatomisch korrekt', 'Gebrochenes Herz der Saison', 'Liebe auf den zweiten Blick'] },
  monogramm: { kurz: 'Monogramm aus Sauce', tu: 'Den Buchstaben mit Sauce malen!', sagt: ['Und mein Monogramm, wie im Grand Hotel!', 'Und mit meinem Anfangsbuchstaben, bitte.'], danke: ['Mein Monogramm! Wie auf meinen Servietten!', 'Endlich ein Haus mit Stil!'], was: 'ohne Monogramm', frage: ['Und mein Monogramm?', 'Welcher Buchstabe soll das sein?'], namen: ['Handschrift des Arztes', 'Inkognito-Service', 'Chiffre «X»'] },
  abstand: { kurz: 'Nichts darf sich berühren', tu: 'Alles auseinanderschieben!', sagt: ['Aber NICHTS darf sich berühren!', 'Und bitte mit Abstand. Alles.'], danke: ['Ordnung! Endlich Ordnung!', 'Jedes Stück hat sein Zimmer!'], was: 'berührt sich', frage: ['Die berühren sich ja!', 'Was machen die zwei da miteinander?'], namen: ['Tanz der Aromen', 'Gemüse in einer festen Beziehung', 'Gruppenbild mit Steak'] },
  gruen: { kurz: 'Ganz viel Petersilie', tu: 'Petersilie, viel Petersilie!', leicht: true, sagt: ['Und Petersilie! VIEL Petersilie!', 'Und so grün wie möglich, bitte!'], danke: ['Ein Wald! Ein WALD!', 'Da wohnt sicher ein Reh!'], was: 'zu wenig Petersilie', frage: ['Und wo ist der Wald?', 'Das nennen Sie grün?'], namen: ['Petersilie, unsichtbar', 'Herbstlaub, schon gefallen', 'Grün nach innen'] },
  see: { kurz: 'Es muss schwimmen', tu: 'Alles in Sauce ertränken!', leicht: true, sagt: ['Und Sauce! Es soll SCHWIMMEN!', 'Und nicht sparen mit der Sauce!'], danke: ['Ich brauche einen Schnorchel!', 'Land unter! Wunderbar!'], was: 'zu wenig Sauce', frage: ['Das soll schwimmen?', 'Und wo ist der Rest der Sauce?'], namen: ['Ebbe', 'See, ausgetrocknet', 'Sauce «Désert»'] },
  ohnesauce: { kurz: 'OHNE Sauce', tu: 'Keine Sauce nehmen!', leicht: true, sagt: ['Aber OHNE Sauce, ich bin misstrauisch!', 'Und keine Sauce! Ich will sehen, was ich esse!'], danke: ['Endlich sieht man, was man isst!', 'Ehrliche Küche!'], was: 'doch mit Sauce', frage: ['Ich sagte OHNE Sauce!', 'Was ist das Braune?'], namen: ['Luft, stark eingekocht', 'Schatten vom Steak', 'Tau der Provence'] },
  fein: { kurz: 'Alles ganz klein', tu: 'Nur ganz kleine Stücke!', sagt: ['Und bitte ganz klein geschnitten!', 'Aber fein, ich habe einen kleinen Mund!'], danke: ['So fein! Haben Sie eine Lupe benutzt?', 'Wie für ein Vögelchen!'], was: 'zu grob', frage: ['Das soll klein sein?', 'Wie gross ist denn Ihr Mund?'], namen: ['Fein, in der Grossfassung', 'Mikro-Küche, vergrössert', 'Miniatur «Elefant»'] },
};
export const WUNSCH = { chance: [0, 0, 0.45, 0.55, 0.6], turmRiesen: 1.35, gruen: 9, see: 0.42, deckt: 0.75, luft: 0.003, trinkgeld: 14 };      // chance je Abend; turmRiesen: So viel höher muss der Turm aus Riesengemüse sein, see: Anteil Sauce, deckt: so viel der Vorlage muss gemalt sein

// ---------- Makel und ihre feinen Namen ----------
// Wer den Namen zum richtigen Makel sagt, hat die Panne in eine Spezialität verwandelt.
export const MAKEL = {
  verbrannt: { was: 'verbrannt', frage: ['Was sind das für schwarze Stellen?', 'Ist das … Kohle?', 'Das hier ist ja ganz schwarz!'], namen: ['Röstung «Vésuve»', 'Kruste au charbon', 'Geflämmt nach Art des Hauses', 'Café-Noir-Glasur'] },
  dreck: { was: 'vom Boden', frage: ['Da klebt doch etwas dran?', 'Sind das … Krümel?', 'Ist da ein Haar drauf?'], namen: ['Terroir-Kruste', 'Erdige Note der Region', 'Handverlesener Waldboden', 'Panade «Parquet»'] },
  roh: { was: 'innen roh', frage: ['Das ist ja innen roh!', 'Hat das gerade gezuckt?', 'Das hier ist eiskalt in der Mitte!'], namen: ['Bleu, sehr bleu', 'Warmes Carpaccio', 'Lebendige Küche', 'Garung «Dornröschen»'] },
  matsch: { was: 'verkocht', frage: ['Muss das so weich sein?', 'Das zerfällt ja schon beim Anschauen!'], namen: ['Dekonstruiertes Püree', 'Zart bis zur Aufgabe', 'Texture «nuage»'] },
  trocken: { was: 'zäh', frage: ['Ist das Fleisch oder Schuhsohle?', 'Das knirscht beim Kauen!'], namen: ['48 Stunden gereift', 'Trocken gelagert wie ein guter Wein', 'Biss «al dentissimo»'] },
  salz: { was: 'versalzen', frage: ['Wasser! Schnell, Wasser!', 'Da ist ja das halbe Meer drin!'], namen: ['Meeresbrise', 'Fleur de sel, sehr viel Fleur', 'Salzkruste ohne Kruste'] },
  fad: { was: 'ohne Salz', frage: ['Das schmeckt nach … nichts.', 'Haben Sie das Salz vergessen?'], namen: ['Natur pur', 'Purismus', 'Salz ist so 1896'] },
  fehlt: { was: 'fehlt', frage: ['Und wo ist der Rest?', 'Ich glaube, da fehlt etwas.', 'Ist das alles?'], namen: ['Nouvelle Cuisine', 'Die Kunst des Weglassens', 'Minimalisme'] },
  falsch: { was: 'nicht bestellt', frage: ['Das habe ich nicht bestellt!', 'Was macht DAS auf meinem Teller?'], namen: ['Gruss aus der Küche', 'Surprise du chef', 'Interpretation des Hauses'] },
  klotz: { was: 'riesengross', frage: ['Wie soll ich das in den Mund bekommen?', 'Haben Sie das mit der Axt geschnitten?'], namen: ['Rustikaler Handschnitt', 'Kubistische Phase', 'Portion «Généreuse»'] },
  sauce: { was: 'ertränkt', frage: ['Schwimmt da etwas unter der Sauce?', 'Habe ich Suppe bestellt?'], namen: ['Sauce en abondance', 'Im eigenen See serviert', 'Bain de sauce'] },
  trockenteller: { was: 'ohne Sauce', frage: ['Wo ist denn die Sauce?'], namen: ['Sauce auf Anfrage', 'Sauce, unsichtbar', 'Jus imaginaire'] },
  gruen: { was: 'Petersilien-Wald', frage: ['Ist das ein Gericht oder ein Gebüsch?'], namen: ['Jardin sauvage', 'Waldspaziergang', 'Forêt du persil'] },
  wunsch: { was: 'Sonderwunsch vergessen', frage: ['Und mein Sonderwunsch?'], namen: ['Überraschung ohne Überraschung', 'Wunsch, schwebend'] },      // der genaue Text kommt aus WUENSCHE
};

export const LOB = ['Magnifique!', 'Ein Gedicht!', 'Ich weine gleich!', 'Das schmeckt nach Paris!', 'Fünf Sterne!', 'Meine Grossmutter wäre neidisch!'];
export const TADEL = ['Unerhört!', 'Das wird ein Nachspiel haben!', 'Ich schreibe eine Rezension!', 'Für DAS bezahle ich?', 'Skandal!'];
export const ABSCHIED = { gut: ['Behalten Sie den Rest!', 'Ich komme wieder!', 'Das erzähle ich allen!'], mittel: ['Nun ja. Es war … warm.', 'Die Rechnung. Bitte.'], schlecht: ['Nie wieder!', 'Das steht morgen in der Zeitung!'] };   // beim Zahlen
export const UEBERZEUGT = ['Ach SO! Wie raffiniert!', 'Natürlich! Das kenne ich aus Paris.', 'Oh! Das ist ja Kunst!', 'Ich wollte es gerade sagen.'];
export const BESTELLT = ['Für mich bitte …', 'Ich nehme …', 'Man hat mir empfohlen: …', 'Bringen Sie mir …'];
export const WILLKOCHDANKEN = ['Ich muss dem Küchenchef persönlich danken!', 'Ich möchte einen Blick in die Küche werfen!', 'So etwas! Wo ist der Koch? Ich gehe ihn umarmen!'];
export const WILLBESCHWEREN = ['Das will ich in der Küche SEHEN!', 'Jetzt rede ich mit dem Küchenchef!'];
export const GETRAGEN = ['LASSEN SIE MICH RUNTER!', 'Das ist SEIDE von 1897!', 'Wissen Sie, wer ich BIN?!'];
export const UMGERANNT = ['UNERHÖRT!', 'Meine Brille!', 'Mein Rücken!'];
export const STAUNEN = ['Gehört das zum Programm?', 'Bravo! Zugabe!', 'Flog da eben ein Koch?', 'Das stand nicht auf der Karte.'];
export const RUFE = ['Hilfe!', 'Feuer!', 'Essen ist fertig!', 'Er kommt in die Küche!', 'Wer hat DAS geschnitten?!', 'Einfach Sauce drüber!', 'BUH!'];
export const BUH = 6;                          // «BUH!» in RUFE: Wer nah dabeisteht, erschrickt

export const GAESTE = [
  { name: 'Baron von Schmatz', figur: 'baron', zeichen: 'S' }, { name: 'Madame Pomponette', figur: 'madame', zeichen: 'P' }, { name: 'Herr Direktor Klunker', figur: 'direktor', zeichen: 'K' },
  { name: 'Gräfin Trüffel', figur: 'graefin', zeichen: 'T' }, { name: 'Monsieur Baguette', figur: 'monsieur', zeichen: 'B' }, { name: 'Tante Adelheid', figur: 'tante', zeichen: 'A' },
  { name: 'Professor Gaumenfroh', figur: 'professor', zeichen: 'G' }, { name: 'Signora Profiterole', figur: 'signora', zeichen: 'P' },
  { name: 'Kapitän Backbord', figur: 'kapitaen', zeichen: 'B' },
  { name: 'Diva Goldkehlchen', figur: 'diva', zeichen: 'G' },
  { name: 'Maestro Pesto', figur: 'maestro', zeichen: 'P' },
  { name: 'Baronin Apfelkern', figur: 'baronin', zeichen: 'A' },
  { name: 'Dr. Krokant', figur: 'krokant', zeichen: 'K' },
  { name: 'Lady Safran', figur: 'lady', zeichen: 'S' },
];
export const KRITIKER = { name: 'Aurelius Feinzahn, Kritiker', figur: 'kritiker' };

// Was bei einer Küchenbesichtigung auffällt (in halben Sternen)
export const UNORDNUNG = {
  feuer: { text: 'ES BRENNT!', sterne: 2, sieht: 'Feuer' }, hummer: { text: 'Ist das ein HUMMER?', sterne: 2, sieht: 'einen Hummer' }, boden: { text: 'Das Essen liegt am Boden!', sterne: 1, sieht: 'Essen am Boden' },
  pfuetze: { text: 'Hier ist alles nass!', sterne: 1, sieht: 'eine Pfütze' }, kohle: { text: 'Was war das einmal?', sterne: 1, sieht: 'Kohle in der Pfanne' }, scherben: { text: 'Scherben!', sterne: 1, sieht: 'Scherben' },
};
export const IMZUG = ['Ah, der 19 Uhr 42. Pünktlich.', 'Halten Sie Ihr Glas fest, Teuerste.', 'Das Haus hat eben Temperament.', 'Man gewöhnt sich daran.'];

// ---------- Titel am Ende des Abends ----------
// Jeder Koch bekommt den Titel, der am besten zu seinem Abend passt. mal: so viel davon ist an einem Abend normal; je weiter darüber, desto eher.
export const TITEL = {
  scherben: { titel: 'Tellerschreck', text: (n) => `${n} Teller zerdeppert`, mal: 1.4 },
  sturz: { titel: 'Bodenprüfer', text: (n) => `${n}× den Boden aus der Nähe geprüft`, mal: 3 },
  geflogen: { titel: 'Flugkoch', text: (n) => `${n}× durch die Küche geflogen`, mal: 1.8 },
  wirft: { titel: 'Meister im Kollegenweitwurf', text: (n) => `${n}× jemanden geworfen`, mal: 1.8 },
  rempelt: { titel: 'Die Abrissbirne', text: (n) => `${n}× jemanden umgerannt`, mal: 2 },
  schnitte: { titel: 'Die Axt im Haus', text: (n) => `${n} Schnitte, davon ein paar gerade`, mal: 26 },
  sauce: { titel: 'Saucenbaron', text: (n) => `${Math.max(1, Math.round(n / 40))} Liter Sauce vergossen`, mal: 110 },
  gruen: { titel: 'Förster', text: (n) => `${n} Zweige Petersilie angepflanzt`, mal: 9 },
  braende: { titel: 'Feuerteufel', text: (n) => (n > 1 ? `${n} Brände gelegt` : 'Einen Brand gelegt, einen schönen'), mal: 0.7 },
  geloescht: { titel: 'Feuerwehr mit Schürze', text: (n) => (n > 1 ? `${n} Brände gelöscht` : 'Das Haus steht noch'), mal: 0.8 },
  gelogen: { titel: 'Oberlügner', text: (n) => `${n}× gelogen, ${n}× geglaubt`, mal: 1.8 },
  ertappt: { titel: 'Schlechteste Ausrede', text: (n) => `${n}× gelogen, niemand hat es geglaubt`, mal: 1.8 },
  erfuellt: { titel: 'Wunschfee', text: (n) => `${n} ${n > 1 ? 'Sonderwünsche' : 'Sonderwunsch'} erfüllt`, mal: 1.8 },
  abwasch: { titel: 'Tellerwäscher, bald Millionär', text: (n) => `${n} Teller geschrubbt`, mal: 5 },
  serviert: { titel: 'Oberkellner', text: (n) => `${n} Teller serviert`, mal: 4.5 },
  boden: { titel: 'Fünf-Sekunden-Regel', text: (n) => `${n}× etwas vom Boden aufgehoben`, mal: 2.5 },
  hummer: { titel: 'Hummerflüsterer', text: (n) => `${n}× den Hummer überredet`, mal: 0.9 },
  weg: { titel: 'Marathonkoch', text: (n) => `${(n / 1000).toFixed(1).replace('.', ',')} km gelaufen`, mal: 750 },
  plagt: { titel: 'Plagegeist', text: (n) => (n > 1 ? `${n} Streiche gespielt` : 'Einen Streich gespielt, einen guten'), mal: 2.4 },
  geplagt: { titel: 'Blitzableiter', text: (n) => `${n}× etwas abbekommen`, mal: 2.4 },
  wein: { titel: 'Sommelier', text: (n) => `${n} ${n > 1 ? 'Gläser' : 'Glas'} genau richtig eingeschenkt`, mal: 1.6 },
  faul: { titel: 'Dekoration', text: (n) => `${Math.round(n / 6) / 10 < 1.5 ? `${Math.round(n)} Sekunden` : `${Math.round(n / 60)} Minuten`} herumgestanden`.replace('.', ','), mal: 130 },
};
