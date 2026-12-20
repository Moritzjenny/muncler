// Alle Zahlen und Texte des Spiels. Hier wird am Gleichgewicht geschraubt.
export const VERSION = 12;               // erhöhen, wenn Server und Browser neu zusammenpassen müssen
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
// teile: Zutat, Zubereitung (roh, gebraten, gekocht), Anzahl Stücke, in die sie geschnitten wird
export const GERICHTE = {
  steak_kartoffel: { name: 'Steak Muncler', zusatz: 'mit Bratkartoffeln und Sauce', preis: 48, ab: 1, sauce: true, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 4 }] },
  salat: { name: 'Salade Élégante', zusatz: 'mit Tomate, Gurke und Dressing', preis: 26, ab: 1, sauce: true, teile: [{ z: 'tomate', art: 'roh', stuecke: 4 }, { z: 'gurke', art: 'roh', stuecke: 5 }] },
  steak_karotte: { name: 'Steak Royal', zusatz: 'an gekochten Karotten', preis: 46, ab: 2, sauce: true, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'karotte', art: 'gekocht', stuecke: 5 }] },
  eintopf: { name: 'Pot-au-feu 1897', zusatz: 'Karotte, Kartoffel und Zwiebel aus einem Topf', preis: 34, ab: 2, sauce: false, salz: true, teile: [{ z: 'karotte', art: 'gekocht', stuecke: 4 }, { z: 'kartoffel', art: 'gekocht', stuecke: 4 }, { z: 'zwiebel', art: 'gekocht', stuecke: 3 }] },
  pfanne: { name: 'Poêlée Grand-mère', zusatz: 'Kartoffel, Karotte und Zwiebel gebraten', preis: 36, ab: 3, sauce: false, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 4 }, { z: 'karotte', art: 'gebraten', stuecke: 4 }, { z: 'zwiebel', art: 'gebraten', stuecke: 3 }] },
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
export const RUFE = ['Hilfe!', 'Feuer!', 'Essen ist fertig!', 'Er kommt in die Küche!', 'Wer hat DAS geschnitten?!', 'Einfach Sauce drüber!'];

export const GAESTE = [
  { name: 'Baron von Schmatz', figur: 'baron' }, { name: 'Madame Pomponette', figur: 'madame' }, { name: 'Herr Direktor Klunker', figur: 'direktor' },
  { name: 'Gräfin Trüffel', figur: 'graefin' }, { name: 'Monsieur Baguette', figur: 'monsieur' }, { name: 'Tante Adelheid', figur: 'tante' },
  { name: 'Professor Gaumenfroh', figur: 'professor' }, { name: 'Signora Profiterole', figur: 'signora' },
];
export const KRITIKER = { name: 'Aurelius Feinzahn, Kritiker', figur: 'kritiker' };

// Was bei einer Küchenbesichtigung auffällt (in halben Sternen)
export const UNORDNUNG = {
  feuer: { text: 'ES BRENNT!', sterne: 2, sieht: 'Feuer' }, hummer: { text: 'Ist das ein HUMMER?', sterne: 2, sieht: 'einen Hummer' }, boden: { text: 'Das Essen liegt am Boden!', sterne: 1, sieht: 'Essen am Boden' },
  pfuetze: { text: 'Hier ist alles nass!', sterne: 1, sieht: 'eine Pfütze' }, kohle: { text: 'Was war das einmal?', sterne: 1, sieht: 'Kohle in der Pfanne' }, scherben: { text: 'Scherben!', sterne: 1, sieht: 'Scherben' },
};
