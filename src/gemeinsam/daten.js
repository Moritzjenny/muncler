// Alle Zahlen und Texte des Spiels. Hier wird am Gleichgewicht geschraubt.
export const RUHT = 6;      // so viele Sekunden ohne Schritt und ohne Handgriff, dann zählt ein Koch beim Verteilen der Arbeit nicht mehr mit (hinweis.js)
export const VERSION = 30;               // erhöhen, wenn Server und Browser neu zusammenpassen müssen. Vor dem Punkt steht das grosse Vorhaben (16: die Laufbahn, 17: die Lagerhalle, 18: die Versuchsküche), dahinter jede Fassung davon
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
// hand: so viele Stücke greift man auf einmal aus dem Vorrat (ohne Angabe: eines). Es soll für zwei bis drei Teller reichen
export const ZUTATEN = {
  steak: { hand: 2, fleisch: true, name: 'Steak', mehr: 'Steaks', ein: 'ein Steak', braun: 0.9, kern: 1, haut: 0xb5322c, schnitt: 0xc43a34, gar: 0x8d5238, farbe: '#b5322c' },
  kartoffel: { hand: 3, name: 'Kartoffel', mehr: 'Kartoffeln', ein: 'eine Kartoffel', braun: 0.6, kern: 1.35, haut: 0xc98c42, schnitt: 0xf6dc6a, gar: 0xf7cf45, farbe: '#c98c42' },
  karotte: { hand: 2, name: 'Karotte', mehr: 'Karotten', ein: 'eine Karotte', braun: 0.6, kern: 1.35, haut: 0xf07f22, schnitt: 0xffa040, gar: 0xf57a14, farbe: '#f07f22' },
  tomate: { hand: 2, name: 'Tomate', mehr: 'Tomaten', ein: 'eine Tomate', braun: 1, kern: 1, haut: 0xd92f20, schnitt: 0xf0604a, gar: 0xc04028, farbe: '#d92f20' },
  gurke: { hand: 2, name: 'Gurke', mehr: 'Gurken', ein: 'eine Gurke', braun: 1, kern: 1, haut: 0x3f7d33, schnitt: 0xd3e7a2, gar: 0xb4c070, farbe: '#4f9a3b' },
  zwiebel: { hand: 2, name: 'Zwiebel', mehr: 'Zwiebeln', ein: 'eine Zwiebel', braun: 0.6, kern: 1.2, haut: 0xd39a4a, schnitt: 0xf6ecdd, gar: 0xe8cf95, farbe: '#d39a4a' },
  // Raststätte (Version 16). fertig: liegt schon zubereitet bereit und kommt so auf den Teller, wie man es aus der Schale nimmt.
  // fleisch: gehört in die Pfanne (nicht in die Fritteuse) und wird trocken, wenn es zu lange brät
  schnitzel: { hand: 2, fleisch: true, name: 'Schnitzel', mehr: 'Schnitzel', ein: 'ein Schnitzel', braun: 0.8, kern: 4.4, haut: 0xe6cc98, schnitt: 0xeadcc4, gar: 0xd8b070, farbe: '#d9a441' },
  wurst: { hand: 2, fleisch: true, name: 'Bratwurst', mehr: 'Bratwürste', ein: 'eine Bratwurst', braun: 0.75, kern: 1.8, haut: 0xecd8c6, schnitt: 0xf0e2d4, gar: 0xd9b48c, farbe: '#d9b48c' },
  zitrone: { name: 'Zitronenschnitz', mehr: 'Zitronenschnitze', ein: 'einen Zitronenschnitz', braun: 1, kern: 1, haut: 0xf4d23a, schnitt: 0xf8eba0, gar: 0xd8c060, farbe: '#f4d23a', fertig: true },
  buerli: { name: 'Bürli', mehr: 'Bürli', ein: 'ein Bürli', braun: 1, kern: 1, haut: 0xc48a44, schnitt: 0xf3e3c2, gar: 0xa8702f, farbe: '#c48a44', fertig: true },      // Chilbi: aus dem Brotkorb, so wie es ist
  kartoffelsalat: { name: 'Kartoffelsalat', mehr: 'Kellen Kartoffelsalat', ein: 'eine Kelle Kartoffelsalat', braun: 1, kern: 1, haut: 0xf0e0a2, schnitt: 0xf4e8b8, gar: 0xe0cc88, farbe: '#eedc9a', fertig: true },
  // Mensa (Version 16): Das kommt sackweise in den Kessel und mit der Kelle aufs Tablett. kelle: so viele Stücke sind eine Kelle voll,
  // sack: so heisst, was man aus dem Vorrat holt
  erbse: { name: 'Erbsen', mehr: 'Erbsen', ein: 'eine Erbse', braun: 1, kern: 1, haut: 0x6fae3c, schnitt: 0x9ccf5a, gar: 0x86b440, farbe: '#6fae3c', kelle: 7, sack: 'Sack Erbsen' },
  stock: { name: 'Kartoffelstock', mehr: 'Kellen Kartoffelstock', ein: 'eine Kelle Kartoffelstock', braun: 1, kern: 1, haut: 0xf6ecc0, schnitt: 0xf6ecc0, gar: 0xf3df94, farbe: '#f0dc92', kelle: 1, sack: 'Sack Kartoffelflocken' },
  hackball: { fleisch: true, name: 'Hackbällchen', mehr: 'Hackbällchen', ein: 'ein Hackbällchen', braun: 1, kern: 1, haut: 0xd49a8c, schnitt: 0xd9a79a, gar: 0x8a4f2c, farbe: '#8a4f2c', kelle: 3, sack: 'Kiste Hackbällchen' },
  penne: { name: 'Penne', mehr: 'Penne', ein: 'eine Penne', braun: 1, kern: 1, haut: 0xf2dc92, schnitt: 0xf2dc92, gar: 0xecc260, farbe: '#ecc260', kelle: 6, sack: 'Sack Penne' },
  // Goldener Ochsen (Version 16.6). Die Rösti gibt es in keinem Vorrat: Sie entsteht in der Pfanne. aus: Dort drückt man diese Zutat zu einem Kuchen zusammen
  // (z). stuecke: In so viele Stücke schneidet man sie dafür (das sagt der Hinweis). hoechst: Grösser darf keines sein (in ganzen Kartoffeln; ein Viertel
  // geht durch, eine halbe hält nicht zusammen). menge: So viel braucht es zusammen mindestens.
  // portion: so viele Stücke gehören auf einen Teller (Magronen zählt man). topf: so viel länger braucht es im Topf (so Kleines wäre sonst sofort verkocht)
  roesti: { name: 'Rösti', mehr: 'Rösti', ein: 'eine Rösti', braun: 0.6, kern: 3, haut: 0xf3dc8c, schnitt: 0xf6e6a8, gar: 0xeab84c, farbe: '#e0a83c', aus: { z: 'kartoffel', stuecke: 6, hoechst: 0.3, menge: 0.6, zwei: 1.5 } },
  // Berghütte: Das Spiegelei entsteht in der Pfanne aus dem Ei, das man am Rand aufschlägt (aus.schlag: wie fest, misst das Minispiel; EI in orte/huette.js).
  // Käse und Brot werden gewürfelt: Der Käse schmilzt im Caquelon, das Brot kommt ins Körbchen daneben
  ei: { hand: 2, name: 'Ei', mehr: 'Eier', ein: 'ein Ei', braun: 0.2, kern: 6, haut: 0xe6c79c, schnitt: 0xf6d75a, gar: 0xe6c79c, farbe: '#e6c79c' },
  spiegelei: { name: 'Spiegelei', mehr: 'Spiegeleier', ein: 'ein Spiegelei', braun: 0.3, kern: 17, haut: 0xf3efe2, schnitt: 0xfbf7ea, gar: 0xffffff, farbe: '#f6d75a', aus: { z: 'ei', stuecke: 1, schlag: true } },
  kaese: { name: 'Käse', mehr: 'Käsewürfel', ein: 'ein Stück Käse', braun: 0.6, kern: 1, haut: 0xd9a23c, schnitt: 0xf4d873, gar: 0xf6d264, farbe: '#f0c850' },
  brot: { name: 'Brot', mehr: 'Brotwürfel', ein: 'ein Stück Brot', braun: 0.8, kern: 1, haut: 0xb0703a, schnitt: 0xf1dfb6, gar: 0xe8cf9a, farbe: '#c98e4e' },
  hoernli: { name: 'Magronen', mehr: 'Magronen', ein: 'eine Magrone', braun: 1, kern: 1, topf: 8, hand: 6, portion: 6, haut: 0xf2dc92, schnitt: 0xf2dc92, gar: 0xecc260, farbe: '#ecc260' },
  apfelmus: { name: 'Apfelmus', mehr: 'Kellen Apfelmus', ein: 'eine Kelle Apfelmus', braun: 1, kern: 1, haut: 0xe6c460, schnitt: 0xecd27c, gar: 0xd9b050, farbe: '#e3c05a', fertig: true },
  // Speisewagen (Version 16). Das Brötli liegt im Korb. Die Torte gibt es in keinem Vorrat: Unter der Glasglocke schneidet man ein Stück ab (fahrt.js),
  // und wie breit es geraten ist, sieht man ihm an
  broetli: { name: 'Brötli', mehr: 'Brötli', ein: 'ein Brötli', braun: 1, kern: 1, haut: 0xd9a55a, schnitt: 0xf6e8c8, gar: 0xb07a3a, farbe: '#d9a55a', fertig: true },
  torte: { name: 'Schokoladentorte', mehr: 'Stück Schokoladentorte', ein: 'ein Stück Schokoladentorte', braun: 1, kern: 1, haut: 0x4a281a, schnitt: 0x7a4426, gar: 0x4a281a, farbe: '#5a3120', fertig: true },
};

// ---------- Gerichte ----------
// teile: Zutat, Zubereitung (roh, gebraten, gekocht), Anzahl Stücke, in die sie geschnitten wird, hoechst: so gross darf ein Stück
// sein (Anteil am Ganzen, sonst die Hälfte). zeit: so viel länger als üblich warten die Gäste darauf.
// ort: an welchem Ort der Laufbahn es auf der Karte steht (ohne Angabe: in der Muncler Cuisine). ab: ab welchem Abend dort
export const GERICHTE = {
  steak_kartoffel: { name: 'Steak Muncler', zusatz: 'mit Bratkartoffeln und Sauce', preis: 120, ab: 1, einfach: true, sauce: true, turm: 0.18, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 4 }] },
  steak_nature: { name: 'Steak Nature', zusatz: 'nur das Steak, mit Sauce', preis: 85, ab: 1, einfach: true, sauce: true, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }] },
  pommes: { name: 'Pommes Dorées', zusatz: 'goldene Bratkartoffeln mit Sauce', preis: 60, ab: 1, einfach: true, sauce: true, turm: 0.15, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 5 }] },
  tomaten: { name: 'Tomates Simples', zusatz: 'Tomate in Scheiben, mit Dressing', preis: 50, ab: 1, einfach: true, sauce: true, teile: [{ z: 'tomate', art: 'roh', stuecke: 5 }] },
  crudites: { name: 'Crudités du Jardin', zusatz: 'Karotte und Gurke, roh, mit Dressing', preis: 65, ab: 1, einfach: true, sauce: true, turm: 0.17, teile: [{ z: 'karotte', art: 'roh', stuecke: 4 }, { z: 'gurke', art: 'roh', stuecke: 4 }] },
  salat: { name: 'Salade Élégante', zusatz: 'mit Tomate, Gurke und Dressing', preis: 65, ab: 1, einfach: true, sauce: true, turm: 0.19, teile: [{ z: 'tomate', art: 'roh', stuecke: 4 }, { z: 'gurke', art: 'roh', stuecke: 5 }] },
  steak_karotte: { name: 'Steak Royal', zusatz: 'an gekochten Karotten', preis: 115, ab: 2, sauce: true, turm: 0.14, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'karotte', art: 'gekocht', stuecke: 5 }] },
  eintopf: { name: 'Pot-au-feu 1897', zusatz: 'Karotte, Kartoffel und Zwiebel aus einem Topf', preis: 85, ab: 2, sauce: false, salz: true, zeit: 1.25, teile: [{ z: 'karotte', art: 'gekocht', stuecke: 4 }, { z: 'kartoffel', art: 'gekocht', stuecke: 4 }, { z: 'zwiebel', art: 'gekocht', stuecke: 3 }] },
  pfanne: { name: 'Poêlée Grand-mère', zusatz: 'Kartoffel, Karotte und Zwiebel gebraten', preis: 90, ab: 3, sauce: false, zeit: 1.2, turm: 0.19, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 4 }, { z: 'karotte', art: 'gebraten', stuecke: 4 }, { z: 'zwiebel', art: 'gebraten', stuecke: 3 }] },
  tatar: { name: 'Tartare 1897', zusatz: 'rohes Steak, klein gehackt, mit Zwiebel', preis: 130, ab: 4, sauce: false, turm: 0.145, teile: [{ z: 'steak', art: 'roh', stuecke: 8, hoechst: 0.25 }, { z: 'zwiebel', art: 'roh', stuecke: 4 }] },
  frites: { name: 'Steak Frites', zusatz: 'mit einem Berg Pommes', preis: 145, ab: 2, braucht: 'fritteuse', sauce: true, zeit: 1.15, teile: [{ z: 'steak', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 10, hoechst: 0.2 }] },
  suppe: { name: 'Potage Rouge', zusatz: 'Tomate, Karotte und Zwiebel aus dem Topf', preis: 95, ab: 6, sauce: false, salz: true, zeit: 1.25, teile: [{ z: 'tomate', art: 'gekocht', stuecke: 4 }, { z: 'karotte', art: 'gekocht', stuecke: 3 }, { z: 'zwiebel', art: 'gekocht', stuecke: 2 }] },
  // Letzte Ausfahrt (Raststätte): wenig Geld, wenig Schritte. Ketchup statt Sauce
  schnipo: { ort: 'ausfahrt', name: 'Schnitzel mit Pommes', zusatz: 'paniert, mit einem Schnitz Zitrone', preis: 17, ab: 1, sauce: false, teile: [{ z: 'schnitzel', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 6, hoechst: 0.3 }, { z: 'zitrone', art: 'roh', stuecke: 1 }] },
  irgendetwas: { ort: 'niemand', name: 'Irgendetwas', preis: 0, ab: 1e9, sauce: false, teile: [] },      // steht auf keiner Karte: Das bestellt der letzte Gast des Abends (letzter.js), und dann zählt jeder Teller, auf dem etwas liegt
  portion: { ort: 'ausfahrt', name: 'Portion Pommes', zusatz: 'mit Ketchup', preis: 9, ab: 1, sauce: true, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 8, hoechst: 0.25 }] },
  wurstsalat: { ort: 'ausfahrt', name: 'Bratwurst mit Kartoffelsalat', zusatz: 'eine Kelle aus der Schale', preis: 15, ab: 2, sauce: false, teile: [{ z: 'wurst', art: 'gebraten', stuecke: 1 }, { z: 'kartoffelsalat', art: 'roh', stuecke: 1 }] },
  wurstpommes: { ort: 'ausfahrt', name: 'Bratwurst mit Pommes', zusatz: 'und Ketchup', preis: 15, ab: 2, sauce: true, teile: [{ z: 'wurst', art: 'gebraten', stuecke: 1 }, { z: 'kartoffel', art: 'gebraten', stuecke: 6, hoechst: 0.3 }] },
  // Chilbi: vom Schwenkrost und aus der Fritteuse auf den Kartonteller. tunke: 2 = dazu gehört die zweite Flasche des Orts (Ketchup), sonst die erste (Senf)
  bratwurst: { ort: 'chilbi', name: 'Bratwurst mit Bürli', zusatz: 'vom Rost, mit Senf', preis: 12, ab: 1, sauce: true, teile: [{ z: 'wurst', art: 'gebraten', stuecke: 1 }, { z: 'buerli', art: 'roh', stuecke: 1 }] },
  chilbipommes: { ort: 'chilbi', name: 'Pommes Chilbi', zusatz: 'mit Ketchup', preis: 8, ab: 1, sauce: true, tunke: 2, teile: [{ z: 'kartoffel', art: 'gebraten', stuecke: 8, hoechst: 0.25 }] },
  zwiebelwurst: { ort: 'chilbi', name: 'Zwiebelwurst', zusatz: 'Bratwurst mit Zwiebeln vom Rost, Bürli und Senf', preis: 15, ab: 2, sauce: true, zeit: 1.1, teile: [{ z: 'wurst', art: 'gebraten', stuecke: 1 }, { z: 'zwiebel', art: 'gebraten', stuecke: 3 }, { z: 'buerli', art: 'roh', stuecke: 1 }] },
  // Mensa: aus dem Kessel in die Schale, mit der Kelle aufs Tablett. mind: so viele Stücke müssen es mindestens sein (hier wird nichts geschnitten).
  // kaese: so viel Reibkäse gehört mindestens darüber
  menu1: { ort: 'mensa', name: 'Menü 1', zusatz: 'Hackbällchen, Kartoffelstock und Erbsen', preis: 9, ab: 1, sauce: false, teile: [{ z: 'hackball', art: 'gekocht', stuecke: 3, mind: 2 }, { z: 'stock', art: 'gekocht', stuecke: 1, mind: 1 }, { z: 'erbse', art: 'gekocht', stuecke: 7, mind: 4 }] },
  menu2: { ort: 'mensa', name: 'Menü 2', zusatz: 'Penne mit Tomatensauce und Reibkäse', preis: 8, ab: 2, sauce: true, kaese: 3, teile: [{ z: 'penne', art: 'gekocht', stuecke: 6, mind: 4 }] },
  // Goldener Ochsen: Die Rösti entsteht in der Pfanne aus klein geschnittener Kartoffel (ZUTATEN.roesti.aus). Die Magronen kommen als Handvoll aus der Dose:
  // Da wird gezählt (mind), nicht geschnitten
  roestiwurst: { ort: 'ochsen', name: 'Rösti mit Bratwurst', zusatz: 'und Zwiebelsauce', preis: 36, ab: 1, sauce: true, zeit: 1.1, teile: [{ z: 'roesti', art: 'gebraten', stuecke: 1 }, { z: 'wurst', art: 'gebraten', stuecke: 1 }] },
  roestinature: { ort: 'ochsen', name: 'Rösti nature', zusatz: 'golden, mit Zwiebelsauce', preis: 26, ab: 1, sauce: true, teile: [{ z: 'roesti', art: 'gebraten', stuecke: 1 }] },
  // Berghütte: Das Fondue kommt nicht auf einen Teller, sondern im Caquelon an den Tisch (caquelon), ein Topf für zwei
  roestiei: { ort: 'huette', name: 'Rösti mit Spiegelei', zusatz: 'vom Holzofen', preis: 38, ab: 1, sauce: false, zeit: 1.1, teile: [{ z: 'roesti', art: 'gebraten', stuecke: 1 }, { z: 'spiegelei', art: 'gebraten', stuecke: 1 }] },
  fondue: { ort: 'huette', name: 'Käsefondue', zusatz: 'für zwei, mit Brotwürfeln', preis: 92, ab: 2, sauce: false, caquelon: true, zeit: 1.2, teile: [{ z: 'kaese', art: 'gekocht', stuecke: 6, hoechst: 0.3 }, { z: 'brot', art: 'roh', stuecke: 4, hoechst: 0.4 }] },
  magronen: { ort: 'ochsen', name: 'Älplermagronen', zusatz: 'Magronen und Kartoffel aus einem Topf, mit Apfelmus', preis: 32, ab: 2, sauce: false, zeit: 1.15, teile: [{ z: 'hoernli', art: 'gekocht', stuecke: 1, mind: 4 }, { z: 'kartoffel', art: 'gekocht', stuecke: 3 }, { z: 'apfelmus', art: 'roh', stuecke: 1 }] },
  // Speisewagen: Die Suppe kommt aus dem Topf in den Teller und muss voll am Tisch ankommen (pegel, fahrt.js). Zur Torte gehört ein Kaffee aus der Kanne
  tomatensuppe: { ort: 'zug', name: 'Tomatensuppe', zusatz: 'mit Brötli', preis: 98, ab: 1, sauce: false, salz: true, teile: [{ z: 'tomate', art: 'gekocht', stuecke: 4 }, { z: 'broetli', art: 'roh', stuecke: 1 }] },
  schoggitorte: { ort: 'zug', name: 'Schokoladentorte', zusatz: 'ein Stück, mit Kaffee', preis: 84, ab: 2, sauce: false, teile: [{ z: 'torte', art: 'roh', stuecke: 1 }] },
  carpaccio: { name: 'Carpaccio Vert', zusatz: 'Gurke in feinen Scheiben, mit Tomate', preis: 110, ab: 2, braucht: 'schneider', sauce: true, teile: [{ z: 'gurke', art: 'roh', stuecke: 10, hoechst: 0.18 }, { z: 'tomate', art: 'roh', stuecke: 4 }] },
};

// ---------- Feilschen (feilschen.js) ----------
// Der Gast greift in «griff» Sekunden nach seinem Teller. Ein «Teurer!» davor: Preis mal «mal», die Hand zuckt zurück («zuckt» Sekunden) und kommt jedes Mal schneller wieder
// («schneller», höchstens «kuerzest»). Dafür erschrickt er um «schreck», dazu «je» für jede Verdoppelung des ersten Preises, geteilt durch seine Nerven; ist die Hand schon fast am
// Teller (ab «abKnapp»), nur um «knapp» davon. Je Sekunde verfliegt etwas davon. Ab «zittert» sieht man es ihm an, bei 100 fällt er um: Nach «still» Sekunden Stille (beim ersten,
// zweiten, dritten Mal) liegt er «liegt» Sekunden da. Wer daneben vor seinem Teller steht, zahlt vor Schreck mal «panik». Geweckt hält er weniger aus («duenner»), nach «genug» Stürzen geht er heim.
// ruht: So lange liegt er mindestens, bis man ihn wecken kann. weit: So weit weg darf der stehen, auf den er fällt, kegel: so nah der Nächste. In den letzten «schluss» Sekunden der Schicht zählt jedes «Teurer!» doppelt. hasenfuss: Der allererste Gast der Laufbahn hält so viel weniger aus.
export const FEILSCHEN = {
  griff: 3, erster: 1.8, zuckt: 0.4, schneller: 0.88, kuerzest: 0.9, mal: 1.4, schreck: 12, je: 22, abKnapp: 0.68, knapp: 0.66, verfliegt: 6, zittert: 55, ertappt: 30, liegt: 8, ruht: 1.1, kegelLiegt: 2.4, steht: 0.7,
  // lehre: Wer noch nie «Teurer!» gesagt hat, bekommt am ersten Abend Zeit dafür. Die Hand bleibt vor dem Teller stehen (arm: so weit ist sie schon), bis jemand drückt, höchstens wartet Sekunden lang. mal: so viele Gäste lang
  lehre: { arm: 0.6, wartet: 15, mal: 2, sagt: ['Nur {n} Franken?', '{n} Franken? Mehr nicht?', 'So wenig? Für {gericht}?'] },
  // vergisst: Von wann bis wann (Sekunden nach dem Aufprall) er am Boden den Preis vergisst, traum: dasselbe, wenn ihm der Schaum vom Gesicht gerutscht ist (loescher.js). Bis man ihn wecken kann (ruht), weiss er nichts mehr. weg: Weiss er weniger als das, fängt alles von vorn an. wackelt: So erschrocken steht er wieder auf.
  // streut: Der nächste Druck macht ihn mal ** (von … bis) teurer. launisch: Derselbe Druck erschreckt einmal weniger und einmal mehr. Das weiss niemand vorher, auch der Browser nicht: Rot heisst «gefährlich», nicht «jetzt»
  // vergessen: nur bei der Rechnung der Hochzeit
  vergisst: [0.6, 6.5], traum: [0.2, 1], weg: 0.12, wackelt: 42, streut: [0.62, 1.38], launisch: [0.65, 1.35],
  buh: { nah: 1.9, ruhe: 4, mal: 1.5, sagt: ['HUCH! Ja! JA! {n}!', 'Hinter mir ist auch jemand?!', 'Ist das hier eine Geisterbahn?', '{n}! Was auch immer! Hauptsache, das hört auf!', 'Machen Sie das beruflich?', 'Mein Herz! … {n}? Ja, von mir aus!'], huch: ['HUCH!', 'Jesses!', 'Lassen Sie das!', 'Steht das auch auf der Karte?', 'Mit mir nicht! … Doch.', 'Ich hab mich gar nicht erschrocken.'] },
  panik: 2, duenner: 0.85, genug: 3, satt: 0.16, vergessen: 0.2, schluss: 30, hasenfuss: 0.6, nerven: [0.8, 1.3], mut: { kritiker: 1.7, chauffeur: 1.25, mantelmutter: 0.85, reisende: 1.8, gemeinderat: 1.4, abwart: 1.4, schwinger: 0.7, baron: 0.8, diva: 0.9 },
  wucht: [14, 85], still: [0.35, 1.25], theater: 0.85, rutscht: [0.7, 4.2], weit: [1.3, 3.6], kegel: [0.95, 1.6], kegelZahl: [1, 7], schau: [9, 22],      // je teurer der Teller (von … bis Franken), desto länger die Stille, desto weiter fliegt er und desto mehr reisst er mit. theater: Fällt er nicht einfach um, sondern wie ein Baum, ein Ballon oder eine Diva (feilschen.js: sturzart), braucht das wenigstens so lange. schau: So viele Sekunden Geduld bekommt zurück, wer zusieht
  stein: ['gemeinderat', 'abwart', 'chauffeur', 'uhrmacher', 'reisende', 'kapitaen', 'krokant', 'bauer', 'bergretter', 'zeichner', 'hausdienst', 'tubist', 'jasser', 'camper', 'kritiker', 'gondelfrau'], mimose: ['mantelmutter', 'baron', 'diva', 'madame', 'graefin', 'losfee', 'floristin', 'skifahrer', 'schriftstellerin', 'studentin', 'stammkundin', 'busfahrerin', 'langlaeuferin'], stand: 1.15,      // wem man nichts ansieht, und wer schon beim ersten Mal stirbt: Beide halten etwas mehr aus, als man meint
  // kette: was dasteht, wenn einer den Nächsten mitreisst (zwei, drei, viele, die ganze Polonaise), der Reihe nach
  kette: [['Doppelt!', 'Im Duett!', 'Zwei zum Preis von einem!', 'Und gleich noch jemand!'], ['Drei auf einen Streich!', 'Das Trio liegt!', 'Umfallen im Dreivierteltakt!'], ['Alle neune!', 'Abgeräumt!', 'Kettenreaktion!'], ['Die ganze Polonaise!']],
  kinder: ['kind', 'ballonkind', 'schlittelkind'], taschengeld: 2, wecken: 'Mit Sauce wecken', kommt: 'Sauce kommt …',
  sagt: [
    ['{n} Franken? Na gut.', '{n}. Soso.', 'Vorhin stand da noch etwas anderes.', 'Feiertagszuschlag, nehme ich an.', '{n}? Der Zettel ist ja noch feucht.', 'Aha. Mit Aussicht, vermutlich.', '{n}. Man gönnt sich ja sonst alles.', 'Ist das mit oder ohne Teller?', '{n}? Das war bestimmt die Inflation.'],
    ['{n}?!', 'Hat sich der Zettel eben bewegt?', '{n} Franken? Mit Besteck?', 'Ist das der Preis oder die Hausnummer?', '{n}? Ich wollte essen, nicht investieren.', 'Steht das Komma am richtigen Ort?', 'Kann ich auch nur daran riechen?', 'Moment, meine Brille. … {n}!', 'Dafür tanke ich zweimal voll.'],
    ['{n}! Für {gericht}!', 'Dafür bekam ich früher ein Velo!', 'Ist der Teller inbegriffen?', 'Muss ich das verzollen?', 'Gehört mir danach ein Stück vom Haus?', '{n}! Das war einmal meine Miete!', 'Kann es für {n} wenigstens singen?', 'Füttert mich dafür jemand?', '{n}! Und das erbt sonst meine Tochter!'],
    ['{n} … Geht das auch in Raten?', 'Meine Frau darf das nie erfahren.', 'Dann verkaufe ich eben das Auto.', 'Ich nehme es. Ich nehme es ja schon!', 'Nehmen Sie auch eine Niere?', 'Dann arbeite ich eben, bis ich achtzig bin.', 'Ich rufe kurz meine Bank an. Und meine Mutter.', '{n}! Es gibt ja noch andere Zähne als goldene.', 'Einmal im Leben … {n} …'],
    ['Mir wird ganz anders …', 'Ich sehe ein Licht.', 'Grossmutter? Bist du das?', 'Meine Knie …', 'Wer hat das Licht gedimmt?', 'Bitte … nicht … noch …', 'Ich höre Alphörner …', 'Warum kommt der Boden näher?', 'Sagen Sie der Katze … adieu …', 'Ist das der Himmel? Er hat eine Speisekarte.', 'Ich spüre mein Portemonnaie nicht mehr.'],
  ],
  steinSagt: ['Aha.', 'So.', '{n}.', 'Hm.', 'Gut.', 'Ist recht.', 'Notiert.', 'Wie Sie meinen.', 'Von mir aus.', 'Kommt vor.', 'Nun.', '{n}. Schon teurer gegessen.'],
  mimoseSagt: ['{n}?! Ich sterbe!', 'Ich sterbe schon wieder!', 'Halten Sie mich!', 'Meine Pumpe!', 'Rufen Sie meine Schwester an!', 'Ich sehe Engel. Sie haben Preisschilder.', 'Das ist mein Ende! … {n}, sagten Sie?', 'Sagen Sie den Kindern, es war {gericht}!', 'Ich falle! Ich sage es nur!', 'Mein Herz! … Nein, die andere Seite!', 'Wer giesst dann meine Geranien?!', '{n}?! Holen Sie einen Pfarrer! Einen günstigen!'],
  kindSagt: ['Ich hab 2 Franken 40.', 'Mami hat gesagt, 2 Franken 40 reichen.', 'Du redest komisch. Ich hab 2 Franken 40.'],
  panikSagt: ['ICH NEHMS! ICH NEHMS!', 'Hier! Das Doppelte! Und kein Wort mehr!', 'Stimmt so! STIMMT SO!', 'Ich habe nichts gesehen! Behalten Sie den Rest!', 'Da! Alles! Nur nicht umfallen müssen!', 'Einpacken! Nein! Ich esse es im Rennen!'],
  sattSagt: ['Köstlich! Ich bin pappsatt. Stimmt so.', '{gericht}: das beste Essen meines Lebens. Glaube ich.', 'Vorzüglich! Und so leicht!'],      // er meint, er habe schon gegessen: zahlt, geht, und der Teller ist noch da
  vergessenSagt: ['Guten Tag! Was kostet das hier?', 'Wo bin ich? {n} Franken? Das ist ja geschenkt!', 'Bin ich neu hier? Oh, {gericht}!', 'Schön haben Sie es hier! Eben eröffnet?', 'Einen Tisch für … wie heisse ich?'],      // er weiss von nichts mehr, auch nicht vom Preis
  wenigerSagt: ['Waren es nicht {n}? Doch. {n}.', 'Ich erinnere mich an {n}. Mehr war da nicht.', '{n}, sagten Sie. Ganz bestimmt {n}.', 'Für {n} stehe ich sogar auf.', 'Mein letztes Wort: {n}. Und wer hat mich geduscht?', '{n}. Den Rest habe ich geträumt, oder?'],      // er lag zu lange: Ein Teil des Preises ist weg
  wiederDa: ['Wo war ich? Ah: {gericht}!', '{gericht}? Davon habe ich eben geträumt.', 'Riecht es hier nach Sauce?', 'Ich habe kurz die Augen ausgeruht. {n}, ja?', 'War ich lange weg? … {n}, stimmt.', 'Ich habe nur den Boden geprüft. Sehr gut.'],
  heimSagt: ['Ich geh heim. Mir ist nicht gut.', 'Ich esse daheim. Dort kostet es nichts.', 'Sagen Sie meiner Bank, es tut mir leid.', 'Ich komme wieder, wenn ich geerbt habe.', 'Daheim falle ich weicher.'],
  // Der Verpächter: So viele «Teurer!» braucht es, bis die ganze Anzahlung wieder da ist, so viel halten seine Nerven aus (von … bis), so viel länger zögert er beim ersten Griff
  wirt: {
    stufen: 6, nerven: [1.1, 2.7], griff: 1.25,
    sagt: [['{n}? Bitte sehr, ich habe es ja.', '{n} Franken? Heute kann ich mir das leisten.'], ['{n}! Diese Note kenne ich doch.', '{n}? Die ist noch warm.'], ['{n}! Auf der hier ist ein Fettfleck. Der ist von euch!', '{n}! Die hatte ich noch keine Stunde!'], ['{n}!! Das war für die Ferien!', '{n}! Davon wollte ich die Heizung flicken!'], ['{n}!!! Ich hätte daheim essen sollen.', '{n}! Ich höre die Kasse schon im Schlaf!']],
    alles: ['Da! Alles! Jetzt habe ich noch einen Knopf.', 'Nehmt es! Nehmt es wieder! Ich will nur essen!', 'Das ist alles. Ich gehe zu Fuss heim.'],
  },
};

// ---------- Luxus (luxus.js) ----------
// Hummer: Er sitzt auf dem Teller und frisst ihn leer (happen: in so vielen Bissen, pause: so lange kaut er, von … bis Sekunden, gierig: so oft nimmt er gleich zwei). mal: so viel teurer ist das Essen, wenn schon
// so viele Achtel fehlen. weit: So weit springt er zum nächsten Teller. kunst: So oft gilt auch ein leerer Teller etwas. geduld: So viel davon hat, wer vor einem leeren Teller steht, mindestens wieder.
// kommt, spaet, geht: In der allerersten Schicht steht so viele Sekunden nach dem ersten verkauften Teller (spätestens zu dieser Zeit) eine falsch gelieferte Kiste da, und so viel später geht sie von selbst auf.
// Trüffelhobel: Was schwarz ist, heisst Trüffel. mal: gerade schwarz … bis: kurz vor dem Brand; ab: so viel davon muss schwarz sein; brand: Mit dem Hobel weiss man nie genau, wann das Fett brennt
export const LUXUS = {
  hummer: {
    happen: 8, zuerst: 1.3, pause: [0.7, 3.6], gierig: 0.2, mal: [1, 1.15, 1.35, 1.6, 1.9, 2.3, 2.9, 4], weit: 1.3, kunst: 0.15, kunstMal: 2, geduld: 0.55, laeuft: 1.15, kommt: 2.5, spaet: 140, geht: 8,
    kommtSagt: ['Oh. Der bewegt sich noch.', 'Ist der im Preis inbegriffen?', 'Guten Tag, Herr Hummer.', 'Und wer isst jetzt wen?'], umSagt: ['Habe ich den bestellt?', 'Der war doch eben noch drüben!', 'Ein Hummer. Einfach so.'],
    kindSagt: ['Darf ich ihn behalten?', 'Der hat mich angelacht!', 'Wie heisst er?', 'Der hat Hunger!'],
    fremdSagt: ['Der sitzt auf meinem Platz.', 'Der gehört hier nicht zum Stammtisch.', 'Hat der auch bestellt?'],
    zwicktSagt: ['AUA! Das lebt ja noch!', 'Frischer geht es nicht. AU!', 'Er hat mich angeschaut. Und dann gebissen!', 'Nehmen Sie den Kellner weg!'],
    leerSagt: ['Da ist ja gar nichts mehr drauf.', 'War das alles?', 'Hat der da eben mein Essen gegessen?', 'Ich nehme das Gleiche. Mit Essen.'],
    kunstSagt: ['Ein leerer Teller! Das ist KUNST!', 'Endlich einer, der weglassen kann!', 'So wenig habe ich noch nie bekommen. Grossartig!'],
    // An der Nase (nase.js). So lange hängt er, so lange starrt der Gast zuerst nur, so viel Geduld gewinnt, wer zuschaut, und so sehr erschrickt, wer gerade feilscht, wenn der Hummer wieder loslässt (wie ein gewöhnliches «Teurer!»)
    nase: {
      dauer: 3.8, starrt: 0.7, schau: 6, schreck: 20,
      sagt: ['Beide Dase! BEIDE DASE!', 'Dehbed Sie das Tier weg!', 'Es had bich ad der Dase!', 'Idh krieg keide Luft!'], kindSagt: ['Schau, Bami, ein Rüssel!', 'Er bag bich!', 'Idh bid ein Elefadt!'], kritikerSagt: ['Idh dotiere: Hubber, sehr adhädglidh.'],
      jaSagt: ['Ja! JA! ALLES! Dur weg dabit!', 'Idh zahle! IDH ZAHLE!', 'Egal! EGAL! Debt das Geld!'], tellerSagt: ['Stelled Sie es irgeddwo hid!', 'Dadke. IDH HABE GERADE BESUCH.'], losSagt: ['Wo waren wir? Ach ja: AUA.', 'Der hat einen festen Händedruck.', 'Ist sie noch dran?', 'Jetzt rieche ich das Meer.'], kindLos: ['NOCHMAL!', 'Jetzt der andere!', 'Kommt er wieder?'],
      nachbarSagt: ['Ist das der Gruss aus der Küche?', 'Steht Ihnen.', 'Bei mir lag er nur auf dem Teller.', 'Halten Sie still, ich mache ein Foto!', 'Darf ich den dann haben?'],
    },
  },
  hobel: { mal: [1.4, 2.6], ab: 0.4, bis: 2.6, brand: [2.1, 2.9] },
  // Pfeffermühle (muehle.js). mal: So viel teurer macht jede Umdrehung (zusammen nie mehr als hoechstens), schaut: so lange ruht seine Hand danach, takt: schneller dreht niemand. nase: bei der wievielten Umdrehung einer niest
  // (von … bis), kinder: bei ihnen früher. trug: Um so viele Umdrehungen zuckt die Nase zu früh oder zu spät, bei den Mimosen dazu um frueh zu früh. alarm: So oft geht es vorher einmal gut. holt: so lange dauert das «Haaa …»,
  // stein: bei denen, die sich nichts anmerken lassen. trifft: So weit fliegt das Essen, wirft: so heftig rutscht der Koch davor zurück, sitzt: so lange bleibt er sitzen. weit: So weit reicht die Druckwelle, stuhl: so lange liegt,
  // wer vom Stuhl plumpst (wie viele umfallen, steht in FEILSCHEN: kegelZahl). pointe: So viel später sagt er doch noch halt. steckt: So nah muss man stehen, um auch zu niesen, danach: so viel später, runden: über so viele Köche geht es weiter.
  // spaet: So oft niest einer erst, wenn er schon bezahlt hat (je weiter die Nase war, desto eher), spaetNach: so viel später, spaetHolt: so lange holt er dann Luft. fad: So oft findet er sein Essen fad. streich: Taste Q, so lange kitzelt es den Kollegen.
  // leiter: Wer sich mit ihr umdreht, räumt ab, was höchstens so weit weg steht (weit), denselben erst nach schont Sekunden wieder; gast: So lange liegt ein Gast davon
  muehle: {
    mal: 1.1, hoechstens: 2.5, schaut: 0.95, takt: 0.13, nase: [4, 16], kinder: [2, 6], trug: 2, frueh: 3, alarm: 0.4, holt: [1, 1.7], stein: 0.35, trifft: [1.9, 2.6], wirft: [2.9, 4], sitzt: 1.15, weit: [1.6, 4.4], stuhl: 1.7, pointe: 1.7,
    steckt: 2.5, danach: [0.8, 2], runden: 3, spaet: 0.6, spaetNach: [1.6, 5], spaetHolt: 1, fad: 0.4, streich: 2, leiter: { weit: 1.55, pause: 0.3, schont: 5, gast: 1.9, wucht: 3.2 },
    erstSagt: ['Gern.', 'Nur zu.', 'Einen Hauch.', 'Ich sage dann halt.'],
    sagt: ['Mehr.', 'Noch.', 'Weiter.', 'Ich sage dann schon.', 'Hat das schon angefangen?', 'Ich spüre noch nichts.', 'Ist die überhaupt gefüllt?'],
    vielSagt: ['Ich sehe das Essen noch.', 'Da ist noch eine helle Stelle.', 'Nicht aufhören.', 'Weiter. Ich habe Zeit.', 'Langsam kommt es hin. Mehr.'],
    steinSagt: ['Mehr.', 'Weiter.', 'Noch.', 'Hm.'], mimoseSagt: ['Ich spüre jedes Korn!', 'Es kitzelt! Weiter!', 'Ich bin allergisch. Mehr.', 'Meine arme Nase!'], kindSagt: ['Das kitzelt!', 'Mehr! Mehr! Mehr!', 'Darf ich auch mal?', 'Schneit es?'],
    gehtSagt: ['… Geht wieder.', '… Doch nicht. Weiter.', '… Weg. Wo waren wir?', '… Nein. Mehr.'],
    haltSagt: ['Halt.', 'Halt. Das reicht.', 'So. Halt.', 'Schmeckt nach nichts.', 'Da fehlt noch Pfeffer.', 'Pardon. Heuschnupfen.'], kindHalt: ['NOCHMAL!', 'Nochmal! Nochmal!'], selbstSagt: ['Gesundheit. … Danke.'],      // selbst: Es ist niemand da, der es ihm wünschen könnte
    spaetSagt: ['Halt.', 'Ah. Jetzt spüre ich ihn.', 'Der kommt aber spät, der Pfeffer.'], fadSagt: ['Fehlt nur etwas Pfeffer.', 'Angenehm mild.', 'Gut. Etwas fad vielleicht.'],
    lehntSagt: ['Ist das ein Fernrohr?', 'Kommt da noch ein Dach drauf?', 'Erwarten wir ein Schiff?', 'Ist das mein Besteck?'], umSagt: ['Passen Sie doch auf mit Ihrem Baum!', 'Ist hier eine Baustelle?', 'Wer trägt denn hier ein Treppengeländer?', 'Ich wollte nur etwas essen.'],
    // Schlagzeilen über den schönsten Nieser der Schicht. T: { gast, n (Umdrehungen), kegel, preis, bis }
    zeilen: { kegel: [(T) => `${T.gast} niest, die Schlange fällt: «Gesundheit!» hört man bis ${T.bis}.`, (T) => `Hatschi! ${T.kegel > 1 ? `${T.kegel} Gäste liegen` : 'Ein Gast liegt'} am Boden, ${T.gast} hätte gern noch etwas Pfeffer.`], sonst: [(T) => `${T.gast} niest sein Essen weg und verlangt nach mehr Pfeffer. «Gesundheit!» hört man bis ${T.bis}.`, (T) => `«Er hat nie halt gesagt»: Koch nach Nieser von ${T.gast} wieder bei Bewusstsein.`] },
    bis: { ausfahrt: 'auf die Gegenfahrbahn', chilbi: 'zuoberst aufs Riesenrad', mensa: 'ins Lehrerzimmer', ochsen: 'in die Kirche', huette: 'hinunter ins Tal', cuisine: 'in die Oper nebenan' },
  },
};

// ---------- Der Flambierbrenner (brenner.js) ----------
// Solange die Flamme auf einem Teller steht, wird er teurer: nach «dauer» Sekunden mal «mal», und die letzten Sekunden bringen am meisten («steil»). Dem Gast bleibt die Hand stehen, danach zögert er noch «nach» Sekunden.
// lunte: Nach so vielen Sekunden Feuer (von … bis, über alle Teller zusammen) springt sie über: auf die nächste Mütze im Umkreis von «springt» Metern, sonst auf die eigene. Vorher hustet der Brenner alle «hustet» Sekunden,
// und das letzte Mal «kurz» davor. Wer brennt, merkt es erst nach «merkt» Sekunden und rennt dann (mal «tempo»), bis «brennt» Sekunden um sind, ihn jemand einschäumt, er durch eine Pfütze läuft oder an die Spüle kommt
// (so nah: «spuele», mit einem Teller in den Händen erst ganz dicht davor: Der will noch zum Gast, und mancher Weg führt an der Spüle vorbei). Wen er berührt («weiter»), dem gibt er es weiter. Was er trägt, wird mitflambiert. raucht, russ: So lange sieht man es ihm danach noch an. Wer zuschaut, klatscht: Er bekommt «geduld» Sekunden zurück
// und wirft beim ersten Mal einen Batzen (dieser Teil von dem, was sein Teller kostet).
// halten: So lange brennt sie weiter, wenn die Taste los ist. krebs: So lange hält es der Hummer darunter aus. genug: Ab so viel Feuer schickt einen der goldene Pfeil wieder heim
export const BRENNER = {
  mal: 2, dauer: 7, steil: 1.3, nach: 0.5, halten: 0.45, genug: 5, krebs: 1.3, lunte: [2, 8], hustet: [1.4, 3.4], kurz: [0.35, 1], springt: 2.4,
  brennt: 6, merkt: 0.9, tempo: 1.4, weiter: 0.7, weiterAb: 2.4, spuele: [0.5, 0.2], schaum: 2.5, raucht: 6, russ: 30, geduld: 14, batzen: 0.3,
  staunt: ['Oh! Feuer!', 'Wie schön das tanzt …', 'Näher! Noch näher!', 'Ich habe ganz vergessen, was ich wollte.', 'Nicht aufhören.', 'Wer braucht schon Augenbrauen.'],
  gast: ['Ich bin schon durch, danke.', 'Nicht die Frisur!', 'Medium. Höchstens.', 'Erst zahlen, dann grillieren!', 'Vorsicht, das ist Kunstfaser!', 'Ich hatte Mittagessen bestellt, keine Dauerwelle.', 'Warm genug. Danke.'], gastRuhe: 4,
  daWas: ['Sie haben da was.', 'Verzeihung. Ihre Mütze.', 'Weiter oben. Noch weiter oben.', 'Gehört die Kerze zur Uniform?', 'Riecht es hier nach Hut?'],
  klatscht: ['Ah! Am Tisch flambiert!', 'Ist das der Koch oder das Dessert?', 'Bei uns brennt nur die Kerze.', 'Endlich einer mit Feuer!', 'Bravo! Noch einen!', 'Den hätte ich gern medium.', 'Kommt der auch an unseren Tisch?', 'So frisch sieht man das selten.'],
  bringt: ['Und er serviert noch!', 'Pünktlich. Respekt.', 'Ist der im Preis inbegriffen?', 'Vorsicht, der Koch ist heiss.', 'Stellen Sie es hin. Und sich in den Regen.'],
  schreit: ['HEISS! HEISS!', 'WASSER!', 'MEINE MÜTZE!', 'NICHT PUSTEN!', 'AUS! AUS! AUS!', 'HEISS! HEISS! HEISS!', 'DAS IST BAUMWOLLE!'],
  aus: { zeit: ['Alles im Griff.', 'Das muss so.', 'Riecht ihr das auch?', 'Gut durch.', 'Die war eh zu gross.'], spuele: ['Aaaaah.', 'Schöner Abend heute.'], pfuetze: ['Wer sagt, ich wische nie?', 'Aaaaah.'], schaum: ['Danke. Glaube ich.', 'Mit Sahne, bitte.'], weiter: ['Hier. Halt mal.', 'Jetzt du.', 'Bitte sehr.'] },
  zeile: { bringt: [(T) => `Koch brennt, ${T.was} pünktlich.`, (T) => `«Ist das der Koch oder das Dessert?» ${T.gast} nahm beides.`], sonst: [(T) => `${T.koch} am Tisch flambiert. Die Gäste verlangen Nachschlag.`, (T) => `Mütze brennt, Publikum tobt. ${T.koch}: «Das muss so.»`] },
};

// ---------- Die Silberhaube (haube.js) ----------
// Ein Koch serviert sich selber. steigt: So lange klettert er auf den Tresen, zuerst: so viel später schaut der Gast davor, kommt: alle so viele Sekunden (von … bis) einer mehr, höchstens so viele zusammen.
// greift: Nach so vielen Sekunden (von … bis, niemand weiss es vorher) hebt der Gast die Hand; kennt: Hat er den Koch schon einmal gesehen, geht es um so viel schneller. hand: So lange braucht sie bis zum Knauf,
// gnade: So viel zu spät darf ein «BUH!» noch ankommen (die Leitung braucht auch ihre Zeit). geld: So viel lässt jeder fallen, gemessen am Durchschnitt der Karte: der Erste allein, und dazu für jeden, der noch zuschaut.
// faellt, reihe: Der Erste fällt so viel später um, die andern der Reihe nach. liegt: so lange, wirft: so weit. steht: So lange steht der Koch mit offenen Armen da, dann kommt die Haube wieder herunter.
// starrt: So lange schauen ihn alle an, wenn er aufgedeckt wird, purzelt: so lange liegt er danach. weniger: So viel seiner Geduld verliert der Gast dabei. heim: So lange rollt die Haube zurück auf den Wagen,
// boden: So lange lässt sie sich bitten, wenn sie irgendwo am Boden liegt. reihen, abstand: In so weiten Bögen stehen die Neugierigen, und so weit auseinander. tempo: so eilig haben sie es
// bleibt: Berghütte: So lange bleibt an der Ausgabe stehen, wer bestellt hat, wenn der Koch vor ihm die Haube trägt
// vorbei: Schaut drinnen schon jeder, kommen Leute von draussen hereingerannt (tempo), bis so viele davorstehen (bis). Sie schauen, lassen Kleingeld fallen wie alle und gehen wieder
// liefert: In der allerersten Schicht bringt sie zu dieser Zeit der Lieferwagen, geliehen (leihgabe.js), und beim ersten Mal wartet die Hand so lange (erstes): Da schauen schon vier oder fünf
export const HAUBE = {
  liefert: 5.6, erstes: 9.5, steigt: 0.7, zuerst: 0.5, kommt: [0.8, 1.7], hoechstens: 6, greift: [4.5, 11], kennt: 0.6, hand: 1.1, gnade: 0.15, geld: [0.25, 0.25], faellt: 0.1, reihe: 0.15, liegt: 2.4, wirft: 1.8, steht: 2.3,
  starrt: 1.5, purzelt: 1.6, weniger: 0.2, heim: 2.8, boden: 20, reihen: [0.95, 1.3, 1.65, 2], abstand: 0.44, tempo: 2.1, bleibt: 6,
  vorbei: { bis: 5, tempo: 3.2, sagt: ['Da stehen Leute! Da muss etwas sein.', 'Ich wollte nur aufs WC. Was ist das?', 'Ich bin nur auf der Durchreise. Was gibt es?', 'Von draussen sah es gratis aus.', 'Lasst mich auch schauen!'], geht: ['Und ich wollte nur aufs WC.', 'Das glaubt mir daheim niemand.', 'Ich komme wieder. Mit Kissen.', 'Wo wollte ich eigentlich hin?'], verpasst: ['Habe ich etwas verpasst?', 'Warum liegen hier alle?', 'Falsche Tür. Entschuldigung.'] },
  vorne: ['Was ist denn da drin?', 'Das habe ich nicht bestellt. Aber ich will es.', 'Bewegt sich das?', 'Es hat geblinzelt.', 'Endlich. Eine anständige Portion.', 'Guten Tag. Sind Sie das Essen?'],
  kommtSagt: ['Was gibt es da?', 'Das nehme ich auch.', 'Es atmet!', 'Riecht nach Koch.', 'Pst. Es hört uns.', 'Ich tippe auf Braten.', 'Ist das der Hummer?', 'Bei mir daheim ist das kleiner.', 'Lassen Sie mich durch, ich bin hungrig.', 'Hat es eben gekichert?'],
  stammSagt: ['Dafür stehe ich auf. Zum ersten Mal seit 1987.', 'Halt meine Karten. Und nicht schauen!', 'Rück mal, ich sehe nichts.', 'Das gab es unter dem alten Wirt nie.'],
  bleibtSagt: ['Und was ist DAS?', 'Ist das für mich?', 'Ich warte noch kurz.'],
  greiftSagt: ['Nur ein kleiner Blick …', 'Ich halte das nicht mehr aus …', 'Es schaut ja niemand …', 'Ich mache das jetzt auf …'],
  aufSagt: ['Oh. Nur Personal.', 'Zurück in die Küche damit.', 'Ist der überhaupt durch?', 'Den habe ich nicht bestellt.', 'Gibt es den auch mit Pommes?', 'Auf dem Bild war er grösser.'],
  kenntVorher: ['Ach. Der schon wieder.', 'Ich weiss, was da drin ist.', 'Soll ich so tun, als wäre ich überrascht?'], kenntSagt: ['Den kenne ich schon.', 'Den kenne ich schon. Trotzdem schön.', 'Buh, ja. Und mein Essen?'],
  kindSagt: ['NOCHMAL!', 'Nochmal! Nochmal!', 'Noch höher!', 'Darf ich auch drunter?'], wieder: ['Genau das nehme ich.', 'Mein Herz! … Nochmal.', 'Einpacken, bitte.', 'So frisch bekommt man das sonst nirgends.', 'Fünf Sterne. Und einen Stuhl.', 'Ich hatte die Suppe.'],
  rufe: ['Die kennen dich schon.', 'Einer.', 'Zwei auf einen Schreck!', 'Drei auf einen Schreck!', 'Vier auf einen Schreck!', 'Fünf auf einen Schreck!', 'Alle sechs auf einen Schreck!'],      // so viele liegen
  // Schlagzeile, wenn so viele auf einmal umgefallen sind. T: { koch, gast, n, geld }
  zeileAb: 5, zeilen: [(T) => `Überraschungsgang: ${T.koch} serviert sich selber, ${T.n} Gäste gehen zu Boden.`, (T) => `«Das Beste an der Karte war der Koch»: ${T.gast} und ${T.n - 1} andere wieder bei Bewusstsein.`, (T) => `${T.n} Gäste fallen um, ${T.geld} Franken Kleingeld bleiben liegen. Bestellt hatte das niemand.`],
};

// ---------- Der Feuerlöscher (loescher.js) ----------
// Wer ihn in der Hand hat und die Taste hält, spritzt: auf Feuer, Kollegen, Gäste und Teller. weit: so viele Meter, winkel: so breit (halber Kegel in Grad), rand: so dick ist der Strahl schon an der Düse, amBoden: und so viel weiter läuft der Schaum zu einem, der umgefallen ist. gilt: So lange gilt eine Meldung des Browsers,
// der immer wieder sagt, wohin gezielt wird. trifft: So lange muss der Strahl auf einem Gesicht stehen. kurz: So lange kommt er mindestens, auch wenn jemand nur tippt. rueck: So schnell schiebt er den zurück, der spritzt (m/s), schub: und den Kollegen, den er trifft.
// tank: Er reicht für so viele Sekunden, und an der Wand ist er nach «fuellt» Sekunden wieder voll. Für ein Feuer und für jeden, der brennt, reicht er immer. pfff: Ist er leer, macht er nur noch das, alle so viele Sekunden.
// Wie lange ein Gast nichts sieht, steht bei STREICH (blind). bart: So lange hat er danach noch einen Bart (vom Treffer an gerechnet), steht: so lange bleibt stehen, wer gerade unterwegs war, wehrt: so lange hält er beim zweiten Mal die Hände vors Gesicht.
// sieht: Der Schaum rutscht, die Augen gehen auf, der Blick geht zum Zettel. So lange dauert es, bis er etwas sagt: ohne ein einziges «Teurer!», und sonst von … bis, je nachdem, wie viel darauf steht.
// abschlag: Um so viel weniger erschrickt er auf einmal, als wenn er jedes «Teurer!» einzeln gehört hätte: Vier Mal halten drei von vier aus, fünf Mal gut jeder dritte, sieben Mal keiner. Die Farbe des Zettels sagt es voraus (drohtBlind). kippt: Ist es zu viel, steht er noch so lange. Sonst zögert er so lange (nochmal), bevor er wieder zugreift,
// und wer «Na gut» gesagt hat, ist halbwegs gefasst: So viel vom Schreck bleibt noch. Es lässt sich weiter feilschen, aber jetzt sieht er wieder zu.
// teller: Voll Schaum ist er nach «voll» Sekunden, und nach «faellt» Sekunden ist alles wieder zusammengefallen. Mit einem ordentlichen Klecks (von … bis) kostet er mal «mal», und so («name») steht es auf dem Zettel.
// schaut: Alle so viele Sekunden sieht der Gast nach, ob darunter etwas zum Vorschein kommt (moment) oder ob das, wonach er eben fragt, gerade verschwunden ist (weg), seife: So viel später schmeckt er es
export const LOESCHER = {
  weit: 3.4, winkel: 20, rand: 0.18, steil: 1.7, amBoden: 0.7, gilt: 0.45, trifft: 0.25, rueck: 0.4, schub: 1.1, tank: 6, fuellt: 12, pfff: 1.4, bart: 28, steht: 2, wehrt: 1.4, kurz: 0.36, sieht: { harmlos: 0.9, sonst: [1.65, 1.95] }, abschlag: 0.45, gefasst: 0.6, kippt: 0.32, nochmal: 0.9,
  teller: { voll: 1.8, faellt: 16, wischt: 4, klecks: [0.3, 0.8], mal: 1.15, name: 'Schaum', schaut: 0.4, seife: 1.6 },
  knopf: 'Schaum marsch! (halten)', ungelesen: 'ungelesen', ecke: ['Gleich sieht {name} den Preis', '{name} nimmt es gefasst'], tipp: 'Er sieht den Preis nicht: Jetzt «Teurer!»', stellt: 'Löscher hier abstellen', nimmt: 'Feuerlöscher nehmen', karte: ['Schaum marsch!', 'Wer Schaum im Gesicht hat, sieht weder Teller noch Preis.'],
  leer: ['Pfff.', 'Mehr ist nicht drin.', 'Der ist leer. Wie ich.', 'Das war sein letzter Schnauf.'],
  // Was ein Gast sagt, wenn er nichts mehr sieht: SCHAUMGAST, und dazu, was ihm nur an diesem Ort einfällt oder nur einem wie ihm. frage: Er wollte eben noch etwas wissen
  ort: { ausfahrt: ['Ist das die Waschanlage?'], chilbi: ['Ist das Zuckerwatte?'], mensa: ['Ist das der Kartoffelstock?'], ochsen: ['Ist schon Fasnacht?'], huette: ['LAWINE!'], hochzeit: ['Ich dachte, wir werfen Reis.', 'Ist das schon die Torte?'], zug: ['Schon wieder ein Tunnel?'] },
  wer: { kind: ['Nochmal! Nochmal!', 'Ich bin der Samichlaus!', 'Schau, ein Bart!', 'Jetzt du! Jetzt du!'], kritiker: ['Ein Hauch von Brandschutz.', 'Ich notiere: Vorspeise kam von vorn.', 'Interessant. Ich schreibe blind weiter.'], dienst: ['Ich sehe nichts. Also ist alles in Ordnung.', 'Das steht so nicht im Fahrplan.'],
    wirt: ['Das steht nicht im Pachtvertrag!', 'Für den Schaum zahle ich aber nichts!'], stamm: ['So eine Blume will ich auf meinem Bier.', 'Das gab es unter dem alten Wirt nur am Samstag.'], frage: ['Ich hatte eben noch eine Frage.', 'Was wollte ich sagen?', 'Es war etwas mit dem Teller.'] },
  wehrtSagt: ['Nicht nochmal!', 'Einmal reicht!', 'Ich bin schon rasiert!'], fluffig: ['Fluffig.', 'Fluffig.', 'Riecht nach Essen. Nehme ich.', 'Es fühlt sich teuer an.'], biss: { fehlt: ['Fluffig. Wo ist der Rest?', 'Fluffig. Aber wenig.', 'Ich taste vor allem Teller.'], roh: ['Fluffig. Und es knackt.', 'Sehr al dente.', 'Es wehrt sich noch.'] },
  hoert: [['Ja, ja. Alles wird teurer.', 'Wem sagen Sie das.', 'Was ist teurer?'], ['Schlimm, diese Preise.', 'Das Benzin auch!', 'Und erst die Mieten!'], ['Der Arme, der das zahlt.', 'Wer kann sich das noch leisten?', 'Zum Glück betrifft es mich nicht.'], ['Sie sagen das mit so viel Freude.', 'Mit wem reden Sie eigentlich?', 'Mich geht das ja nichts an.', 'Sie haben eine teure Stimme.']],      // auf das erste, zweite, dritte und jedes weitere «Teurer!»
  wirtHoert: ['Die Pacht? Die wird immer teurer.', 'Ganz meine Meinung.', 'Das sage ich meinen Pächtern auch immer.', 'So spricht ein Geschäftsmann.'],      // der Verpächter
  rattert: ['Was rattert da?', 'Schreiben Sie etwas auf?', 'Das klingt nach viel Papier.', 'Ist das schon die Musik?'],
  harmlos: ['Ah. Da ist es ja.', 'So. Wo waren wir?', 'Erfrischend.', 'Bin ich schon dran?'], naGut: ['{zahl}?! … Na gut.', '{zahl}?! … Na gut.', '{zahl}?! … Blind war es billiger.', '{zahl}?! … Vorhin waren es {vorher}.', '{zahl}?! … Ist der Schaum inbegriffen?'], steinGut: ['{zahl}. … Aha.', '{zahl}. … So, so.'],
  traeumt: 'Nur ein böser Traum …', traum: ['Ich habe geträumt, es koste {n} Franken.', 'Im Traum kostete es {n} Franken. Haha.', 'Ich hatte einen furchtbaren Traum. Darin kam ein Preis vor.'],
  sahne: ['Oh. Sahne.', 'Das wäre doch nicht nötig gewesen.', 'Ist der Schaum inbegriffen?'], moment: ['Moment.', 'Halt.', 'Moment mal.'], weg: ['… Welche Stellen?', 'Eben war da noch etwas.', 'Habe ich mir wohl eingebildet.'], seifeSagt: ['Schmeckt nach Seife. Sehr modern.', 'Im Abgang etwas Notausgang.', 'Es schäumt beim Kauen. Interessant.'],
  // Schlagzeile, wenn so viele Gäste gleichzeitig einen Bart hatten. T: { n, koch }
  zeileAb: 3, zeilen: [(T) => `Brandschutz geht vor: ${T.n} Gäste gleichzeitig mit Vollbart.`, (T) => `«Ist das Sahne?» ${T.n} Gäste mit weissen Bärten, gebrannt hat es ${T.brand ? 'woanders' : 'nirgends'}.`, (T) => `${T.koch} schäumt: ${T.n} Gäste sahen nichts und zahlten trotzdem.`],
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
  atem: 0.2,                                   // nur noch so schnell kommen neue Gäste, solange mehr aufs Bestellen oder aufs Essen warten, als Köche da sind: Wer flink ist, hat mehr zu tun, wer übt, wird nicht überrannt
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

// ---------- Tageskarte und Küchengeräte (Version 15) ----------
// Jeden Abend steht etwas anderes auf der Karte. gross: so viele Gerichte je Abend (der letzte Wert gilt für alle späteren), einfach: so viele der
// einfachen Gerichte des ersten Abends dürfen ab Abend 2 noch dabei sein. Was neu ist (neuer Abend oder neues Gerät), steht sicher drauf.
export const KARTE = { gross: [0, 3, 4, 5], einfach: 2 };
// Geräte kauft man nach dem Abend mit dem verdienten Geld (z.kasse, z.besitz). Jedes nimmt einen Handgriff ab und hat eine Macke.
// Ein Gericht mit «braucht» kommt erst auf die Karte, wenn das Gerät in der Küche steht.
// probe: was die Ansage sagt, wenn es zur Probe dabei ist (leihgabe.js), zurueck: was nach der Schicht in der Zeitung steht
export const GERAETE = {
  kiste: { name: 'Hummerkiste', preis: 240, lohnt: true, text: 'Ein Hummer, lebend. Auf den Teller damit: Er frisst ihn leer, und je weniger noch daliegt, desto teurer ist es.', macke: 'Ist der Teller leer, zahlt keiner mehr. Und er zwickt.', probe: 'Setz ihn auf einen vollen Teller: Er frisst ihn leer, und das kostet.', zurueck: 'Der Hummer wurde abgeholt. Er hat gewinkt.' },
  hobel: { name: 'Trüffelhobel', preis: 180, lohnt: true, text: 'Hängt über dem Herd. Was schwarz ist, heisst jetzt Trüffel, und je schwärzer, desto teurer.', macke: 'Kurz vor dem besten Preis brennt es.', probe: 'Er hängt an der Kette über dem Herd. Was schwarz wird, heisst heute Trüffel.', zurueck: 'Den Trüffelhobel hat der Vertreter wieder mitgenommen, samt Trüffel.' },
  brenner: { name: 'Flambierbrenner', preis: 520, lohnt: true, text: 'Flambiert jeden Teller, bis der Preis stimmt.', macke: 'Unterscheidet nicht zwischen Dessert und Personal.', probe: 'Er flambiert jeden Teller. Und jeden, der im Weg steht.', zurueck: 'Den Flambierbrenner hat die Feuerwehr abgeholt.' },
  muehle: { name: 'Pfeffermühle', preis: 320, lohnt: true, text: '1,60 Meter Nussbaum. Der Gast sagt, wann genug ist.', macke: 'Er sagt es nie.', probe: 'Stell dich damit vor einen Gast, der nach dem Teller greift.', zurueck: 'Die Pfeffermühle ist wieder beim Vertreter. Er niest noch.' },
  haube: { name: 'Silberhaube', preis: 160, lohnt: true, text: 'Darunter passt genau ein Koch.', macke: 'Früher oder später schaut einer nach.', probe: 'Darunter passt genau ein Koch. Der erste Gast schaut sicher nach.', zurueck: 'Das Grand Hotel hat seine Silberhaube zurück und fragt, warum sie nach Koch riecht.' },
  wecker: { name: 'Küchenwecker', preis: 120, text: 'Klingelt, sobald in einer Pfanne etwas gewendet werden oder heraus muss. Man hört ihn bis in den Saal.', macke: 'Er klingelt wirklich JEDES Mal.' },
  spender: { name: 'Saucenspender', preis: 220, text: 'Beim Anrichten: ein Druck auf die Pumpe, eine saubere Portion Sauce.', macke: 'Wer zweimal drückt, wischt danach den Boden.' },
  schneider: { name: 'Schneidemaschine', preis: 380, lohnt: true, text: 'Gemüse hinein, acht saubere Scheiben heraus. Ganz ohne Messer.', macke: 'Sie schneidet alles, was man hineinlegt. Auch das Steak.', bringt: 'carpaccio' },
  fritteuse: { name: 'Fritteuse', preis: 450, lohnt: true, text: 'Kartoffeln in den Korb, kein Wenden mehr. Sie klingelt, wenn sie fertig ist.', macke: 'Vergisst man sie, brennt das Fett.', bringt: 'frites' },
  spueler: { name: 'Geschirrspüler', preis: 600, text: 'Schmutzige Teller hinein, nach 20 Sekunden sind sie sauber.', macke: 'Über die offene Klappe stolpert, wer rennt.' },
};
// fritteuse: braun = Sekunden je Bräunungsstufe (golden ab 0.6, schwarz ab 1.65), kern = so viel schneller gart es als in der Pfanne, brand = ab dieser Bräune brennt das Fett,
// platz = so viele Stücke fasst der Korb. schneider: so viele Scheiben je ganzem Stück, so lange rattert sie, so viele Stücke aufs Mal.
// spueler: so lange läuft er, so viele Teller passen hinein, so nah an der offenen Klappe stolpert man
export const GERAET = { fritteuse: { braun: 15, kern: 1.3, brand: 2.6, feuer: 0.8, platz: 26 }, schneider: { scheiben: 8, dauer: 2.2, platz: 3 }, spueler: { dauer: 20, platz: 6, klappe: 0.5 } };

// ---------- Handgriffe in der Küche (flink.js) ----------
// Gekocht wird von Hand, in den Minispielen. Abgekürzt ist nur, was sonst Lauferei wäre: zwei Stück auf einmal, eine Portion samt Teller, die Beilage im Vorbeigehen.
// Was mit einem Druck auch noch ginge (hieb, wenden, drauf, kelle, waschen: regeln.flink), ist überall abgeschaltet.
// GRIFF: Hier kann ein Ort oder ein Versuch sagen, dass man bei ihm mehr oder weniger auf einmal aus dem Vorrat greift als üblich (ZUTATEN.hand)
export const GRIFF = {};
// ZACK (nur mit regeln.flink): Ein Hieb am Brett teilt jedes ganze Stück auf einmal. Je Achse des Stücks (x ist seine Länge) die Stellen, an denen die Klinge durchgeht, von 0 bis 1.
// Sie liegen so, dass alle Teile etwa gleich schwer werden (die Karotte ist vorne dünn), und so eng, dass sie für jedes Gericht klein genug sind.
// Noch ein Hieb halbiert jedes Stück. Was hier nicht steht und in keinem Vorrat liegt, wird der Länge nach in Streifen geteilt
export const ZACK = {
  kartoffel: { y: [0.504], z: [0.32, 0.494, 0.667] },      // acht Stäbe
  karotte: { x: [0.412, 0.586, 0.722, 0.84] }, tomate: { x: [0.295, 0.438, 0.568, 0.712] }, gurke: { x: [0.22, 0.375, 0.505, 0.635, 0.785] },      // Scheiben
  zwiebel: { x: [0.505], z: [0.491] }, kaese: { x: [0.543, 0.801], z: [0.5] }, brot: { x: [0.493], z: [0.508] },      // Viertel und Würfel
  steak: { x: [0.287, 0.485, 0.694], z: [0.481] }, schnitzel: { x: [0.313, 0.506, 0.701] }, wurst: { x: [0.252, 0.42, 0.58, 0.748] },
};
// hieb, wenden, drauf, kelle: So viele Sekunden ist man mit dem Handgriff beschäftigt. doppelt: So kurz danach zählt ein zweiter Druck am selben Ort nicht.
// springt: ab so vielen Stücken hüpft bei einem Hieb manchmal eines vom Brett. menge: So viel (in ganzen Kartoffeln) gehört mindestens zu einer Portion, auch wenn die Stücke
// klein sind; bleibt weniger als dieser Anteil einer Portion übrig (krumen), kommt es mit. pfanne: so viel Grundfläche (m²) hat darin nebeneinander Platz. salz: so viel kommt in den Topf oder auf den Teller,
// kleckse: so viel Sauce ist genau richtig. ei: so fest schlägt man es am Pfannenrand auf. waschen: Sekunden je Teller, höchstens für den ganzen Stapel, und wer so weit weggeht, hört auf.
// daneben: Was so nahe (m) beieinander steht, erreicht man vom selben Fleck aus: Geräte und Schalen, dann Tische. Wer dort einen Teller belegt oder abräumt, nimmt gleich beides mit.
// vorbei: So nahe an der Schale hüpft eine Beilage (Zitrone, Bürli, Brötli) von selbst auf den Teller, dem sie fehlt. 0: nie, dann braucht es dafür einen Druck
export const FLINK = { hieb: 0.4, wenden: 0.3, drauf: 0.4, kelle: 0.45, doppelt: 0.22, springt: { ab: 8, chance: 0.25 }, menge: 0.48, krumen: 0.6, pfanne: 0.125, salz: 12, kleckse: 16, ei: 0.55, daneben: [1.65, 2.2], vorbei: 1.15, waschen: { je: 0.8, hoechst: 2.5, schritt: 0.3 },
  schwer: 0.45, rufe: { zack: ['ZACK!', 'Tschak!', 'Hopp, klein!', 'ZACK!', 'Sitzt!'] } };

// Beim Schneiden von Hand: Wer mit mindestens so viel Wucht (kraft, 0 bis 1) zuhaut, dem springt manchmal (chance) das kleinste Stück davon, sobald so viele daliegen (ab).
// Wohin, wird gelost: zu den Kollegen, in eines der offenen Gefässe oder auf den Boden (kollege, gefaess, boden: so viele Lose). weit: So weit fliegt es höchstens (m)
export const SPRUNG = { kraft: 0.75, chance: 0.22, ab: 5, kollege: 3, gefaess: 2, boden: 1, weit: 4, ruft: ['Hoppla!', 'Ui!', 'Weg ist es!'] };

// ---------- Hochwerfen und in der Luft schneiden (Version 25) ----------
// Gerechnet wird im Browser (src/spiel/luft.js), was davonsegelt, lenkt die Küche (src/gemeinsam/luft.js). Tempo in m/s, Zeit in Sekunden, Winkel im Bogenmass.
// hieb: So schnell muss ein Strich sein, der nur Holz trifft, damit alles hochspringt, und ab dem zweiten Wert gibt er am meisten her. aus: so viel Kraft gibt das. holt: So lange holt man aus, bis der Balken voll ist. kurz: Kürzer gedrückt ist die Leertaste ein gewöhnlicher Schnitt.
// hoch: So schnell geht es hinauf. mitte: zurück zur Brettmitte. weicht: weg von der Klinge. streut, dreht: wie wild. ruht: Nur was langsamer ist als das, springt.
// lupe: So langsam vergeht die Zeit. eilt: mit jedem Strich, der trifft, etwas schneller, bis lupeMax. frist: So lange wartet sie auf den ersten Strich (Maus, Finger). danach: so lange nach einem Treffer. hoechstens: im ganzen Wurf. halt: Bei jedem Treffer steht alles einen Augenblick.
// breit: So genau muss man treffen (Bildpunkte, Maus und Finger). klick: So weit reicht ein Hieb auf beide Seiten, wenn man nur klickt. stoss: So gehen die Hälften auseinander, und so viel mehr mit jedem weiteren Schnitt. hebt: hinauf. kippt: die obere mehr als die untere. wirbelt: wie sie sich drehen.
// span: Kleiner wird kein Stück (Anteil an der ganzen Zutat). prallt: Dann schlägt die Klinge es nur weg. zaun: Ab dieser Höhe kann etwas davonsegeln. weg: höchstens so viele je Wurf (allein, zu mehreren).
// meldet: So oft erfahren es die andern. haufen: So nahe beieinander kommt am Boden alles zusammen. hilfe: Wohin es fliegt. ich: in diesem Winkel ins eigene Gesicht. kollege, gefaess: Winkel und Chance. weit: höchstens so weit. frei: sonst so viel schneller, mindestens, höchstens
export const LUFT = {
  hieb: [2.2, 6], aus: [0.3, 0.8], holt: 0.7, kurz: 0.18, hoch: [1.6, 3.2], mitte: 0.5, weicht: 0.2, streut: 0.1, dreht: [2, 6], ruht: 0.3,
  lupe: 0.28, eilt: 0.05, lupeMax: 0.7, frist: [0.55, 0.8], danach: 0.6, hoechstens: 6, halt: 0.04,
  breit: [6, 16], klick: 80, stoss: [0.1, 0.1], hebt: 0.75, kippt: 0.25, wirbelt: [4, 9], span: 0.03, prallt: 0.6, zaun: 0.22, weg: [2, 3],
  meldet: 0.09, haufen: 0.7, hilfe: { ich: 0.7, kollege: [0.87, 0.67], gefaess: [0.61, 0.5], weit: 4, frei: [2.2, 1.2, 4.6] },
  // «Hepp!» (Version 26): einem Kollegen am Brett etwas zuwerfen. tempo, mindest: So schnell fliegt es hinüber (m/s) und so lange mindestens (s). von: So hoch kommt es übers Brett (m über dem Holz). gesicht: So hoch ist es, wenn es einem ins Gesicht fliegt.
  // dauer: so lange braucht es vom Rand bis dorthin (Sekunden im Flug, die Zeitlupe kommt dazu). lupe, frist: so langsam und so lange (Sekunden vor dem Bildschirm). bremst: Die Klinge nimmt ihm so viel Schwung, dass die Hälften aufs Brett fallen. gilt: So lange nach dem Wurf zählt es noch
  hepp: { tempo: 4.2, mindest: 0.35, von: 0.3, gesicht: 0.36, dauer: 0.3, lupe: 0.17, frist: 2.4, dreht: [3, 7], bremst: 0.2, prallt: 0.45, gilt: 8, ruft: ['Hepp!', 'Fang!', 'Da kommt was!', 'Achtung, fliegt!'], mehr: ['Noch eine!', 'Mehr davon!', 'Und die nächste!', 'War das alles?'] },
};

// ---------- «Gruss aus der Küche» (Version 27) ----------
// Wer die Pfanne viel zu fest schwenkt, dem schluckt der Dunstabzug ein Stück weg, und das fällt einem Gast auf den Kopf (src/gemeinsam/gruss.js). bis, laedt: So weit geht der Balken über «voll» (1) hinaus, und so viele Sekunden braucht er dafür.
// ab: So fest muss es mindestens sein, damit er schluckt, sicher: so fest, dass er es ganz bestimmt tut. anteil: So viel von einer vollen Pfanne schluckt er (bei ab, bei bis), hoechstens: mehr Stücke nie.
// tempo, reise: So schnell poltert es durchs Rohr (m/s), und so lange mindestens und höchstens (s). still: So lange ist es danach ruhig. folgt: So viele Sekunden nach dem ersten fallen die andern (das dritte platzt ihm mitten in den Satz).
// klemmt, zurueck: der Anteil, der stecken bleibt, und der, der beim Abzug wieder herauskommt. voll: Bei so vielen, die klemmen, hustet er (es ist jedes Mal anders), spaet: sonst nach so langer Zeit. loest: So oft löst es sich, wenn jemand umfällt oder «BUH!» ruft.
// hustet: So lange rattert er vorher, russ: so nah am Herd wird man dabei schwarz (m). starrt: So lange sitzt der Gast reglos da. spricht, isst, holt: So lange redet er, isst er, holt er aus. behaelt: So oft behält er es einfach auf. geduld: So viel seiner Geduld kommt zurück, wenn es schmeckt
export const GRUSS = {
  bis: 1.6, laedt: 0.75, ab: 1.2, sicher: 1.5, anteil: [0.2, 0.45], hoechstens: 4,
  tempo: 2.3, reise: [1.7, 3.2], still: [0.7, 1.2], folgt: [0, 0.4, 1.7, 2.2],
  klemmt: 0.26, zurueck: 0.16, voll: [3, 6], spaet: [40, 80], loest: 0.6, hustet: 1.6, russ: 1.7,
  starrt: 1.1, spricht: 1.1, isst: 2.6, holt: 0.75, behaelt: 0.22, geduld: 0.3,
  schild: ['Abzug zieht!', ['Nicht zu fest', 'schwenken.'], 'Der Chef'],      // der Zettel an der Wand über dem Herd (abzugbild.js)
  // Was beim Schwenken im Bild steht, wenn der Balken schon voll ist: der Reihe nach
  warnt: ['Das reicht!', 'Zu fest!', 'Du willst es so.'], weg: ['Verschluckt!', 'Weg ist es!', 'Schlüüürf!'],
  klemmtSagt: ['Im Abzug klemmt etwas.', 'Im Abzug klemmt noch mehr.'], hustetSagt: 'Der Abzug hustet!', russSagt: 'Jetzt siehst du aus wie ein Kaminfeger.',
  gut: ['Oh! Ein Gruss aus der Küche!', 'Ah, das Amuse-Bouche. Von ganz oben.', 'Ein Gruss aus der Küche! Wie aufmerksam!', 'Wie originell serviert!'],
  roh: ['Der Gruss ist ja noch ROH!', 'Roh! Und in meiner Frisur!', 'Das ist nicht gar. Das ist nicht einmal warm.'],
  schwarz: ['Das ist kein Gruss, das ist ein Brikett!', 'Ist das Kohle?!', 'Ganz schwarz! Wie mein Kragen jetzt!'],
  noch: ['Danke, das reicht.', 'Ist das jetzt ein Abonnement?', 'Und wo bleibt der Wein?'],
  retour: ['Zurück an den Absender!', 'Retour!', 'Annahme verweigert!'], treffer: ['Zugestellt.', 'Einschreiben!', 'So. Angekommen.'], daneben: ['Nicht zustellbar.', 'Verflixt.', 'Der Absender ist unbekannt verzogen.'],
  kind: ['Nochmal! Nochmal!', 'Es regnet Essen!', 'Ich habe einen Hut!'], kritiker: ['Amuse-Bouche, von oben serviert. Mutig.', 'Service: überraschend. Sehr überraschend.'],
  // Wer es aufbehält, sagt nichts. Der Nachbar schon. Und wer daneben leer ausgeht, auch
  nachbar: ['Sie haben da etwas.', 'Entschuldigung, Sie haben da … oben.', 'Das auf Ihrem Kopf. Ist das Absicht?'], antwort: ['Ich weiss. Steht mir, oder?', 'Das trägt man jetzt so.', 'Lassen Sie es. Es hält warm.'],
  neid: ['Und ich?', 'Ich nehme dasselbe.', 'Bei mir hat es noch nie geregnet.'],
  // Zeitung. was: im Wemfall («einem Schnitzel»), n: so vielen fiel etwas auf den Kopf
  zeilen: { behaelt: [({ name, was }) => `${name} geht mit ${was} auf dem Kopf nach Hause. Zufrieden.`, ({ was }) => `Neue Hutmode: Gast trägt den ganzen Abend ${was.replace(/^einem /, 'ein ').replace(/^einer /, 'eine ')}`], regen: [({ n }) => `${n} Grüsse aus der Küche, alle von oben. Der Gastroführer sucht noch das richtige Symbol.`, () => 'Im Lokal regnet es Essen. Der Wetterdienst ist ratlos.'] },
};

// ---------- Streiche unter Kollegen ----------
// Mit dem, was man trägt, lässt sich am Kollegen nebenan etwas anstellen (dieselbe Taste wie Packen und Werfen). art: was dann passiert,
// text: was auf dem Knopf steht. Dazu kommen: Geworfenes trifft, wer keine Hand frei hat (klatsch), und «BUH!» erschreckt, wer nah steht (schreck).
// schonung: So viele Sekunden lang kann man demselben Kollegen denselben Streich nicht nochmals spielen (sonst liegt einer dauernd am Boden oder sieht nie mehr etwas).
// Ein anderer Streich geht sofort: Schaum, dann Mopp, dann Hummer ist erlaubtes Chaos
export const STREICHE = { loescher: { art: 'schaum', text: 'einschäumen', schonung: 14, weit: 2.4 }, mopp: { art: 'wisch', text: 'die Füsse wegwischen', schonung: 5, weit: 1.8 }, wein: { art: 'schwips', text: 'Wein einflössen', schonung: 4 }, hummer: { art: 'zwick', text: 'den Hummer ansetzen', nase: 'den Hummer an die Nase', schonung: 7 }, muehle: { art: 'pfeffer', text: 'Pfeffer in die Nase blasen', schonung: 8, weit: 1.9 },
  brenner: { art: 'brand', text: 'anzünden', gast: 'die Frisur anwärmen', schonung: 14, weit: 2.1 } };      // die Schonung gilt auch, wenn die Flamme von selbst überspringt (brenner.js)
// weit: so nah muss man stehen (mit langem Werkzeug reicht man weiter, das steht oben). schaum: Sekunden Schaum vor den Augen, schwips: so lange schwankt alles, zwick: so lange hängt der Hummer am Hintern,
// fleck: so lange sieht man, was einen getroffen hat. schreck: so nah muss man für «BUH!» stehen, ruhe: so lange erschrickt jemand danach nicht
// noch einmal. blind: so lange sieht ein eingeschäumter Gast nichts (kostet einen halben Stern, loescher.js). pause: so lange kann derselbe Koch nicht nochmals plagen
/** Wer E drückt, und es geschieht nichts, soll wenigstens wissen, warum (warumNicht in aktionen.js) */
export const NEIN = { dran: { brett: 'schneidet hier', pfanne: 'brät hier', fritteuse: 'frittiert hier', topf: 'rührt hier', kessel: 'schöpft hier', pass: 'richtet hier an', spuele: 'wäscht hier ab', sonst: 'ist hier dran' }, haende: 'Beide Hände voll', feuer: 'Das löscht nur der Feuerlöscher', leer: 'Da ist nichts zum Flambieren', teller: 'Dafür braucht es zuerst einen Teller', weit: 'Noch einen Schritt näher' };
export const STREICH = { weit: 1.5, pause: 1.2, schaum: 7, schwips: 14, zwick: 4, fleck: 40, schreck: 1.9, ruhe: 7, blind: 6 };
export const SCHAUMGAST = ['ICH SEHE NICHTS!', 'Ist das SAHNE?', 'Mein Monokel!', 'Wer hat das Licht ausgemacht?', 'Ist das der Gruss aus der Küche?'];

// ---------- Verrückte Welt ----------
// Das gibt es nur in der Versuchsküche: In «Das war nur der Zug» wird wahr, was der Koch dem Gast erzählt (z.verrueckt, src/spiel/abend.js). Die Überraschungskarten, die daraus
// im Finale ganze Abende machten, sind seit Version 22 weg (Moritz: Das brauchen wir nicht mehr).
export const MOND = 3.3;                       // Fallbeschleunigung bei Vollmond (sonst 9.8)
export const ESPRESSO = { tempo: 1.6 };        // Gehtempo
export const RIESIG = { mal: 1.5 };            // so viel grösser ist das Gemüse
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
export const WUNSCH = { chance: [0, 0, 0.45, 0.55, 0.6], gruen: 9, see: 0.42, deckt: 0.75, luft: 0.003, trinkgeld: 14, beides: 3, hell: [0.3, 0.85], dunkel: [1, 1.65], drauf: 0.012 };      // chance je Abend; see: Anteil Sauce, deckt: so viel der Vorlage muss gemalt sein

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
  gemischt: { was: 'im falschen Fach', frage: ['Warum liegt das alles durcheinander?', 'Wozu hat das Tablett Fächer?'], namen: ['Fusion-Küche', 'Eintopf, flach serviert', 'Alles kommt am selben Ort an'] },      // Mensa: Das Tablett hat Fächer
  kaese: { was: 'ohne Käse', frage: ['Und der Käse?'], namen: ['Käse separat', 'Vegan interpretiert', 'Käse auf Wunsch unsichtbar'] },
  schaum: { was: 'nur Schaum', frage: ['Haben Sie mir eine Wolke serviert?', 'Und wo ist das Essen?', 'Ist darunter noch etwas?'], namen: ['Espuma', 'Nuage de la maison', 'Luftige Küche'] },      // vor lauter Schaum aus dem Feuerlöscher sieht er kein Essen mehr (loescher.js)
  wunsch: { was: 'Sonderwunsch vergessen', frage: ['Und mein Sonderwunsch?'], namen: ['Überraschung ohne Überraschung', 'Wunsch, schwebend'] },      // der genaue Text kommt aus WUENSCHE
};

// «Bestellt / Bekommen» (speisekarte.js): Der Gast hält das Hochglanzbild von der Karte neben seinen Teller und vergleicht. Er greift danach (vor), schaut mal hin und her (blick, je Mal, von mal[0] bis mal[1])
// und lässt es einen Augenblick wirken (nach). biss: Bei so viel Restgeduld beisst er zum ersten und zum dritten Mal in die Karte, dazwischen, wenn er ungeduldig wird. kaut: So lange hat er daran (alles in Sekunden)
export const SPEISEKARTE = {
  // Was unter dem Foto steht. Alles, was man dafür braucht, kommt darin vor, die Zahlen in Worten (geprüft in test/speisekarte.test.mjs). Ein neues Gericht braucht hier einen Satz und ein Foto (web/gerichte)
  text: {
    schnipo: 'Ein goldbraunes Schnitzel, sechs knusprige Pommes, ein Schnitz Zitrone. Unverändert seit 1974.',
    portion: 'Acht Pommes, goldbraun, mit Ketchup. Auch als Beilage zu gar nichts.',
    wurstsalat: 'Eine Bratwurst mit Grillstreifen, dazu Kartoffelsalat aus eigener Schale.',
    wurstpommes: 'Eine Bratwurst, sechs Pommes, Ketchup. Passt auf jeden Beifahrersitz.',
    bratwurst: 'Eine Bratwurst, braun vom Rost, ein Bürli, ein Strich Senf. Mehr braucht kein Mensch.',
    chilbipommes: 'Acht Pommes, goldbraun, mit Ketchup. Bitte nicht vor der Achterbahn.',
    zwiebelwurst: 'Eine Bratwurst, drei Stücke goldene Zwiebel, ein Bürli, Senf. Geküsst wird morgen wieder.',
    menu1: 'Drei Hackbällchen, eine Kugel Kartoffelstock, sieben Erbsen. Der Kanton empfiehlt alle sieben.',
    menu2: 'Sechs Penne, Tomatensauce, eine Schneedecke aus Reibkäse. Nachschlag auf Antrag.',
    roestiwurst: 'Eine Rösti, golden und rund, eine Bratwurst, Zwiebelsauce. Danach geht man nicht, man rollt.',
    roestinature: 'Eine goldene Rösti mit Zwiebelsauce. Die Kartoffel wollte es so.',
    magronen: 'Magronen und drei Stücke Kartoffel aus einem Topf, dazu Apfelmus. Doch, das gehört so.',
    roestiei: 'Eine goldene Rösti, darauf ein Spiegelei wie ein Sonnenaufgang. Ohne Eierschale.',
    fondue: 'Sechs Würfel Käse, geschmolzen, vier Würfel Brot. Wer sein Brot verliert, singt.',
    tomatensuppe: 'Vier Stücke Tomate, heiss und rot, eine Prise Salz, ein Brötli. In Kurven bitte festhalten.',
    schoggitorte: 'Ein Stück, drei Schichten Schokolade, saubere Kanten. Fährt erste Klasse.',
    steak_kartoffel: 'Ein Steak an vier goldenen Stücken Kartoffel, dazu eine Sauce mit Vergangenheit.',
    steak_nature: 'Ein Steak und eine Sauce. Weglassen ist die höchste Kunst.',
    pommes: 'Fünf Stücke Kartoffel in Gold, dazu Sauce. Ein sechstes wäre vulgär.',
    tomaten: 'Fünf Stücke Tomate im Dressing. Der Chef hat sie persönlich nicht gekocht.',
    crudites: 'Vier Stücke Karotte, vier Stücke Gurke, roh, im Dressing. Der Garten lässt grüssen.',
    salat: 'Vier Stücke Tomate, fünf Stücke Gurke und ein Dressing, über das man spricht.',
    steak_karotte: 'Ein Steak, fünf Stücke Karotte, butterweich gekocht, Sauce. Ein König ass es zweimal.',
    eintopf: 'Vier Stücke Karotte, vier Stücke Kartoffel, drei Stücke Zwiebel, eine Prise Salz. Köchelt angeblich seit 1897.',
    pfanne: 'Vier Stücke Kartoffel, vier Stücke Karotte, drei Stücke Zwiebel, goldbraun. Grossmutter weiss nichts davon.',
    tatar: 'Acht kleine Stücke Steak, vier Stücke Zwiebel, alles roh. Wer fragt, warum, ist kein Kenner.',
    frites: 'Ein Steak und zehn Pommes, dazu Sauce. Von Hand geschnitten, das sieht man.',
    suppe: 'Vier Stücke Tomate, drei Stücke Karotte, zwei Stücke Zwiebel, eine Prise Salz. Heiss und rot wie die Liebe.',
    carpaccio: 'Zehn Scheiben Gurke, vier Stücke Tomate, Dressing. Durch die Gurke liest man Zeitung.',
    irgendetwas: 'Was noch da ist. Er fragt nicht, wir sagen nichts.',
  },
  vor: 0.45, blick: 0.5, nach: 0.45, mal: [2, 4], biss: [0.78, 0.14], kaut: 3, frechChance: 0.5, frechEntsetzt: 0.35,
  // Was ihm auffällt, wenn er das Bild danebenhält. Die Sprüche des Orts (MAKEL) kommen dazu. {ein}: die Zutat, um die es geht
  frage: {
    verbrannt: ['Das Bild ist farbig.', 'Auf dem Bild ist das goldbraun. Das hier ist nachtbraun.', 'Haben Sie das Bild auch so lange gebraten?'], dreck: ['Auf dem Bild hat es keine Haare.', 'Ich habe nachgezählt: Auf dem Bild sind keine Krümel.'],
    roh: ['Das Bild ist wärmer.', 'Auf dem Bild ist das schon fertig.'], matsch: ['Auf dem Bild hat das noch Ecken.', 'Auf dem Bild steht es von selbst.'], trocken: ['Das Bild ist weicher.', 'Auf dem Bild glänzt das. Hier staubt es.'],
    salz: ['Auf dem Bild hat es nicht geschneit.', 'Auf dem Bild sehe ich nirgends ein Meer.'], fad: ['Ich habe am Bild geleckt. Es hat mehr Geschmack.'], fehlt: ['Auf dem Bild sehe ich {ein}. Hier sehe ich Teller.', 'Und wo ist der Rest vom Bild?', 'Das Bild ist voller als der Teller.'],
    falsch: ['Zeigen Sie mir auf dem Bild {ein}.', 'Das ist nicht auf dem Bild. Ich habe auch hinten geschaut.'], klotz: ['Ist das Bild verkleinert?', 'Auf dem Bild sind das Stücke. Mehrzahl.', 'Auf dem Bild passt das in einen Mund.'],
    sauce: ['Auf dem Bild sieht man das Essen.', 'Auf dem Bild ist kein See.'], trockenteller: ['Die Sauce gibt es wohl nur auf dem Bild.'], gruen: ['Auf dem Bild ist ein Blatt. Das da ist ein Wald.'], gemischt: ['Auf dem Bild kennen die sich noch gar nicht.'],
    kaese: ['Auf dem Bild ist der Käse schon da.'], schaum: ['Auf dem Bild war kein Nebel.'], geschieden: ['Auf dem Bild sind die beiden noch zusammen.'], halbleer: ['Auf dem Bild ist der Teller voll.'], falschetunke: ['Auf dem Bild hat das eine andere Farbe.'],
  },
  kind: ['Bei Mami sieht es aus wie auf dem Bild.', 'Das Bild lügt. Oder du.'],
  entsetzt: ['Wo genau auf dem Bild sehen Sie {da}?', 'Haben Sie das Bild überhaupt angeschaut?', 'Bestellt habe ich {gericht}. Bekommen habe ich {da}.'], leer: ['Da ist ja das Bild nahrhafter.', 'Auf dem Bild ist etwas drauf. Das ist der Unterschied.'],
  // Er hat vor lauter Hunger in die Karte gebissen, und jetzt vergleicht er
  probiert: ['Das Bild war besser. Ich habe es probiert.', 'Ich hatte vorhin das Bild. Das war zarter.'],
  // Es stimmt alles: So viele Sekunden schaut er noch auf den Teller, und so lange strahlt er, bevor es ums Geld geht. mehr: Es ist etwas darauf, das er nicht bestellt hat, und es ist gut
  genau: {
    nach: 0.25, strahlt: 1.3, sagt: ['Genau wie auf dem Bild! Wie haben Sie das gemacht?', 'Das ist ja schöner als das Bild!', 'Da stimmt doch etwas nicht. Es stimmt alles.', 'So etwas sehe ich sonst nur auf Bildern.', 'Die Karte brauche ich jetzt nicht mehr.', 'Haben Sie das ausgedruckt?'],
    mehr: ['Das war nicht auf dem Bild. Bitte nicht wegnehmen.', 'Das ist ja mehr als auf dem Bild! Ich sage nichts.', 'Ich habe das nicht bestellt. Ich nehme es sofort.'], kind: ['Wie auf dem Bild! Darf ich?', 'Das Bild kann man ja essen!'],
  },
  lob: ['Das Bild hat nicht gelogen.', 'Darf ich die Karte behalten? Als Andenken.'], lobBiss: ['Schmeckt besser als die Karte!', 'Viel besser als das Bild. Das war etwas zäh.'],
  // Freche Antworten: Sie ziehen in der Hälfte der Fälle (frechChance), beim Entsetzten seltener
  frech: [
    { sagt: 'Das Bild ist nur ein Serviervorschlag.', ja: ['Stimmt, da steht es. Ganz klein.', 'Ah. Ein Vorschlag. Dann ist ja gut.'], nein: ['Der Vorschlag ist abgelehnt.', 'Servieren Sie mir lieber den Vorschlag.'] },
    { sagt: 'Drehen Sie das Bild einmal um.', ja: ['Ah! JETZT.', 'Tatsächlich. Ganz genau so.'], nein: ['Habe ich. Es wird nicht besser.', 'Jetzt ist es kopfüber und immer noch schöner.'], dreht: true },
    { sagt: 'Das Bild ist noch vom letzten Koch.', ja: ['Ach, der mit dem Talent. Schade.', 'Und der ist jetzt weg? Verstehe. Mein Beileid.'], nein: ['Kann ich bitte den letzten Koch sprechen?', 'Und wo isst man bei dem jetzt?'] },
  ],
  // Beim ersten Biss (jedes zweite Mal kaut er bloss), beim dritten, und wenn die Karte weg ist
  bissSagt: { 1: ['Nur ein Eckchen.', '', 'Mmh. Glänzend.', '', 'Das Bild sieht so gut aus …', ''], 3: ['Das Bild ist fein. Etwas zäh.', 'Hat jemand die Getränkekarte? Zum Runterspülen.', 'Die Rückseite ist auch gut.'] },
  satt: ['Danke, ich bin satt.', 'Die Karte war ausgezeichnet. Adieu!', 'Kompliment an die Druckerei.'], isst: 'isst jetzt die Speisekarte. Wo bleibt das Essen?', gegessen: 'hat die Speisekarte gegessen und ist gegangen, das Essen kam nicht',
  zeile: ['Gast isst Speisekarte und lobt sie in den höchsten Tönen. {gast}: «Endlich einmal etwas, das aussieht wie auf dem Bild.»', '«Die Karte ist besser als die Küche», sagt {gast}. Und hat beides probiert. Fast.', 'Neu auf der Karte: die Karte. {gast} hat sie bis auf den letzten Rand gegessen.'],
};

export const LOB = ['Magnifique!', 'Ein Gedicht!', 'Ich weine gleich!', 'Das schmeckt nach Paris!', 'Fünf Sterne!', 'Meine Grossmutter wäre neidisch!'];
export const TADEL = ['Unerhört!', 'Das wird ein Nachspiel haben!', 'Ich schreibe eine Rezension!', 'Für DAS bezahle ich?', 'Skandal!'];
export const ABSCHIED = { gut: ['Behalten Sie den Rest!', 'Ich komme wieder!', 'Das erzähle ich allen!'], mittel: ['Nun ja. Es war … warm.', 'Die Rechnung. Bitte.'], schlecht: ['Nie wieder!', 'Das steht morgen in der Zeitung!'] };   // beim Zahlen
// Wenn die Geduld knapp wird (wartet: aufs Essen, will: bestellen) und wenn sie aus ist (geht)
export const UNGEDULD = { wartet: ['Dauert das noch lange?'], will: ['Huhu? Bedienung?'], geht: ['Ich gehe! So etwas habe ich noch NIE erlebt!'] };
export const DURCHSCHAUT = ['Papperlapapp!'];
export const UEBERZEUGT = ['Ach SO! Wie raffiniert!', 'Natürlich! Das kenne ich aus Paris.', 'Oh! Das ist ja Kunst!', 'Ich wollte es gerade sagen.'];
// Entsetzen: Liegt von dem, was bestellt war, so gut wie nichts auf dem Teller, hilft der feine Name nur noch mit Glück (chance; leer: bei einem leeren Teller).
// Sonst steht der Gast auf und geht, ohne zu zahlen. {gericht}: was er bestellt hat, {da}: was stattdessen daliegt
export const ENTSETZT = {
  chance: 0.25, leer: 0.1,
  sagt: ['Ich bestelle {gericht} und bekomme … {da}?!', '{da}. Einfach nur {da}.', '{da}?! Wo ist die versteckte Kamera?', 'Seit wann nennt man {da} «{gericht}»?', 'Ich zähle bis drei. Dann liegt hier {gericht}.'],
  leerSagt: ['Der Teller ist LEER.', 'Sie servieren mir … Luft?', 'Ich sehe nichts. Bin ich blind geworden?', 'Ist das die Diät-Karte?'],
  glaubt: ['Ach, DAS ist {gericht}? Wie … mutig.', 'Dekonstruiert, sagen Sie? Ich bin zu alt für diese Welt.', 'Das isst man jetzt so in Paris? Natürlich wusste ich das.', 'Nun gut. Aber ich schaue Ihnen auf die Finger.'],
  nein: ['Für wie dumm halten Sie mich?!', 'Ich bin vielleicht reich, aber nicht blöd!', 'Davon hört mein Anwalt!', 'Eine Frechheit mit Petersilie!', 'Schämen Sie sich. Draussen. Dort gehe ich jetzt nämlich hin.'],
  stumm: ['Dazu fällt Ihnen nichts ein? Mir auch nicht. Adieu!', 'Ihr Schweigen sagt alles.'],
};
// Im Saal fliegt etwas. Jeder Gast hat ein Gemüt (anteil): Der Frohe lacht, der Strenge ist empört, die andern wundern sich. Deswegen geht niemand, und es kostet nichts: Wen es trifft, der wirft es zurück (SCHLACHT).
// nah: so weit sieht einer, was landet. treff: so nah fliegt es ihm an den Kopf. spritz: so weit spritzt eine volle Flasche. zuviel: Das sagt, wer danebensitzt, wenn es immer mehr werden, danach: und das nach der Schlacht
/** Ein Kind sagt es anders als einer, der seit dreissig Jahren fährt */
export const KINDERMUND = { nein: ['Das ist gar nicht echt!', 'Ich bin sieben, nicht blöd!', 'Das ess ich nicht. Das schaut mich an.', 'Meine Kochecke daheim ist besser!'], geht: ['Das sage ich meinem Mami!', 'Ihr seid gemein! Und jetzt geh ich!', 'Ich zeichne euch! Mit Hörnern!'] };
export const SAALWURF = {
  nah: 1.7, treff: 0.36, spritz: 0.95, anteil: { froh: 0.25, streng: 0.25 },
  sieht: { stuecke: ['Hä?', 'Flog da eben {was}?', 'Bei uns zu Hause wirft man nicht mit Essen.', 'Ist das hier Selbstbedienung?'], wein: ['Der gute Wein!', 'Jahrgang … Fussboden.', 'War das der Bordeaux?'], teller: ['Polterabend?', 'Scherben bringen Glück. Sagt man.'], hummer: ['Es LEBT!', 'Das Tier schaut mich an.'], person: ['Flog da eben ein Koch?', 'Gehört das zum Programm?', 'War das der Küchenchef?'], sonst: ['Hä?', 'Was zum …?', 'Wie bitte?!'] },
  sagtStreng: ['Unerhört!', 'In was für ein Lokal bin ich hier geraten?', 'Das melde ich dem Gastroführer!'],
  sagtFroh: ['Bravo! Zugabe!', 'Ha! Wie im Zirkus!', 'Noch einmal, noch einmal!', 'Ein Erlebnis-Restaurant! Herrlich!'],
  getroffen: { stuecke: ['IIIH!', 'Mein Hemd!', 'Das war {was}. In meinem Gesicht.'], wein: ['Mein Kleid!', 'Das geht nie wieder raus!', 'Ich bin ganz nass!'], hart: ['AUA!', 'Mein Kopf!', 'Ich sehe Sterne. Fünf Stück.'], hummer: ['Es hat mich BERÜHRT!', 'Ich rieche nie wieder etwas!', 'Das war ein Hummer. An MEINER Nase.'] },
  lacht: ['Volltreffer! Das erzähle ich im Club!', 'Ha! Wie früher im Internat!', 'Hahaha! Noch eins!'],
  zuviel: ['Hier fliegt mir zu viel durch die Luft!', 'Ich esse lieber dort, wo das Essen liegen bleibt.', 'Schatz, nimm die Brille ab.'],
  danach: ['Ich bleibe nur, weil ich Hunger habe.', 'Ein Tuch, bitte. Sofort.', 'Die Reinigung schicke ich Ihnen in Rechnung.'],
  kritiker: ['Ich lege kurz den Stift weg.', 'Ich notiere: «Geschosse zum Hauptgang.»', 'Das bleibt unter uns.'],
};
// ---------- Essensschlacht (schlacht.js) ----------
// starrt, holt: So lange klebt es ihm im Gesicht, und so lange holt er aus (s). schneller: Mit jedem Mal hin und her um so viel schneller, aber beides dauert mindestens so lange (kurz). kindMal: Kinder zögern weniger. nachher: So lange zögert, wer zuerst noch fertig gefeilscht hat.
// tempo, mindestens, vor, hoch: wie es fliegt (wie bei SCHULD). fang: So lange vor der Ankunft darf man schon zugreifen, gnade: so lange danach noch (der Tastendruck braucht seine Zeit bis zum Server).
// wach: So lange ist auf der Hut, wen es erwischt hat. duckt: So oft duckt er sich dann, wenn hinter ihm jemand steht (hinten: höchstens so weit, winkel: so genau dahinter). gibtAuf: So oft wirft einer dem andern Gast etwas zurück, dann ist es ihm genug.
// ab: Sind so viele auf der Hut (oder alle, die da sind), geht es los, frühestens so lange nach dem letzten Mal (pause). still: So lange ist es vorher still, dauer: so lange wird geworfen, schluss: so lange dauert es danach, bis wieder jemand etwas sagt (zuerst landet, was noch in der Luft war, dann putzen sich alle ab).
// alle: So oft wirft jeder (sind es mehr oder weniger als zugleich, seltener oder öfter, höchstens um wenige mal so schnell: Es fliegt immer etwa gleich viel). vorbei: der Anteil, der danebengeht, rache: der Anteil, der dem gilt, der einen eben getroffen hat, koch: der Anteil, der sonst einem Koch gilt. kochPause, fern, amWerk: höchstens so oft trifft es denselben Koch, hinter der Schwingtür und mitten in der Arbeit seltener.
// fenster, reicht: So viele Treffer in so kurzer Zeit, und ein Koch fällt um, ein Gast ergibt sich (so lange: ergibt). serviette: So lange lässt man ihn sie schwenken, dann bekommt er erst recht eine ab. boden: So viel bleibt höchstens als Nachschub liegen. geduld: So viel ihrer Geduld haben nachher alle wieder. laune: So viel hebt es die Laune am Stammtisch
// hunger: So oft wirft einer von selbst, dem es zu lange dauert, höchstens alle hungerPause Sekunden, und danach wartet er noch ein wenig (hungerGibt)
export const SCHLACHT = {
  starrt: 0.8, verdaut: 1.6, holt: 0.8, schneller: 0.78, kurz: 0.24, kindMal: 0.45, nachher: 0.9,
  tempo: 6.2, mindestens: 0.55, vor: 0.85, hoch: 1.25, fang: 0.42, gnade: 0.14,
  wach: 14, duckt: 0.5, hinten: 4, winkel: 0.6, gibtAuf: 3,
  ab: 3, pause: 45, still: 1.6, dauer: [12, 15], schluss: 2, alle: [0.9, 1.7], zugleich: 5, wenige: 0.45, vorbei: 0.25, rache: 0.5, koch: 0.2, kochPause: 1.4, fern: 3, amWerk: 4.5,
  fenster: 6, reicht: 3, ergibt: 4, serviette: 1, boden: 6, geduld: 0.4, laune: 10, hunger: 0.35, hungerPause: 40, hungerGibt: 0.1,
  // Was er sagt, während es noch klebt. Wer lacht, streng ist oder schreibt, hat seine eigenen Worte (SAALWURF)
  aha: ['Aha.', 'So.', 'Soso.', 'Interessant.', 'Verstehe.', 'Ach, so eines ist das hier.'], kind: ['JAAA!', 'Endlich!', 'Ich darf auch!'], blind: ['Wer war das?!', 'Ich höre Sie atmen!'],
  geduckt: ['Sie haben sich GEDUCKT!', 'Das war für SIE!', 'Können Sie nicht stillhalten?!'], nachherSagt: ['Und das ist von mir.', 'Ach ja. Da war noch etwas.', 'So. Das Geschäftliche ist erledigt.'],
  gibt: ['Das ist Ihres.', 'Sie haben da etwas verloren.', 'Und zurück!', 'Bitte sehr!', 'Mit den besten Grüssen!'], kindGibt: ['FANG!', 'Nochmal!', 'HAHAHA!'], hungerSagt: ['HUNGER!', 'Damit ihr mich nicht vergesst!', 'Hallo?! HALLO!'],
  treffer: ['Quitt.', 'Das tat gut.', 'Steht Ihnen.', 'So sieht das nämlich aus.'], daneben: ['Stillhalten!', 'Das war der Wind.', 'Beim nächsten Mal.'], gefangen: ['Oh.', 'Nicht schlecht.', 'Äh. Behalten Sie es.', 'So war das nicht gedacht.'],
  ducktSagt: ['Daneben!', 'Zu langsam!', 'Gelernt ist gelernt.'], gibtAufSagt: ['Gut. Unentschieden.', 'Lassen wir das.', 'Mir ist nicht mehr danach.'], ergibtSagt: ['Ich ergebe mich!', 'Weisse Serviette!', 'Gnade! Das ist geliehen!'], dochNicht: ['NA WARTE!', 'Das war eine SERVIETTE!', 'Ich hatte mich ERGEBEN!', 'Jetzt erst recht!'],
  ruft: 'ESSENSSCHLACHT!', vorbeiSagt: ['… Vorzüglich.', 'Wo waren wir?', 'Der Service ist heute sehr persönlich.', 'Noch etwas Brot, bitte. Diesmal zum Essen.'],
  // Zeitung. was: im Wemfall («einer Wurst»). koch: Ein Koch hat angefangen, gast: Ein Gast war es selbst
  zeilen: { koch: [({ name, was, gast }) => `Essensschlacht im Lokal! Angefangen hat ${name}, mit ${was}. ${gast} hat nur geantwortet.`, ({ name, was }) => `Ganzer Saal bewirft sich mit Essen. ${name}: «Es war nur eine Frage der Zeit.» Es war eine Frage von ${was}.`], gast: [({ name, was }) => `Weil das Essen auf sich warten liess, eröffnete ${name} das Feuer: mit ${was}. Der Saal schloss sich an.`] },
};
// ---------- Wienerli, der Dackel (dackel.js) ----------
// kommt: ab dieser Spielzeit (im Versuch, sonst). alle: spätestens in jeder so vielten Schicht ist er wieder da, in der davor jedes zweite Mal. holt: So lange (s) hat Frau Tüpfli höchstens, um ihn abzuholen.
// kurz: So lang ist sein Leib, wenn er kommt (m), dazu: was Kopf und Schwanz noch ausmachen, hoechstens: länger wird er nicht. lang: ab dann staunen die Gäste über die Länge statt über das Gesicht. brav: Darunter hat er kaum zugenommen.
// bissen: [Meter, bei diesem Volumen, mindestens, höchstens]. kaut, schluckt: So lange (s) ist ein Bissen unterwegs: kaut + Länge / schluckt[0], höchstens schluckt[1]. pause: So lange kaut er, bevor er den nächsten nimmt. schnuppert: So lange riecht er an dem, was am Boden liegt, bevor er es frisst.
// riecht: So weit weg riecht er, was jemand trägt oder brät. nah: So nah setzt er sich dazu, und so weit darf man weggehen, bis er aufsteht. bettelt: So lange schaut er, hofft: so lange noch, wenn es nichts mehr zu holen gibt, satt: So lange hat er danach genug von dem. steht: So lange steht er herum. tempo: in m/s (folgt: gemütlich bis eilig).
// schaut: So lange schaut er einem Gast ins Gesicht, gastPause: bis zum nächsten, gibt: So oft gibt der ihm etwas (solange er noch klein ist, später). saal, kueche: Wo die Gäste am Tisch sitzen, bleibt er so lange draussen und so lange drinnen.
// knurrt: Ab dieser Länge knurrt nach jedem Bissen der Bauch (dauer), und je Meter darüber hört er so oft nicht mehr auf (je). wieder: Danach ist so lange sicher Ruhe. sucht: So lange läuft er mit vollen Backen höchstens jemandem nach, still: So lange steht er vor ihm. saust: So lange braucht das Hinterteil bis nach vorn (fest, dazu je Meter). heraus: So vieles kommt höchstens wieder heraus.
// greift: So nah muss man hinten stehen, um sich festzuhalten, haengt: So weit hinter dem Schwanz hängt der Erste, und so weit dahinter jeder weitere. fliegt: So wird man vorne weggeschleudert (vorwärts, hinauf). spaet: So lange (s je Meter) braucht ein Tritt auf den Schwanz, bis er vorne ankommt, jault: höchstens alle so viele Sekunden.
// zahlt: Franken je Meter, wenn sie ihn abholt, zahltBrav: Trinkgeld, wenn er nicht gewachsen ist
export const DACKEL = {
  kommt: [3, 14], alle: 2, holt: 22, kurz: 0.6, dazu: 0.5, hoechstens: 12, lang: 2.6, brav: 1.3,
  bissen: [0.4, 0.0015, 0.12, 0.6], kaut: 0.5, schluckt: [1.4, 3], pause: 0.9, schnuppert: 4,
  riecht: 4, nah: [1.3, 1.65], bettelt: 9, hofft: 1.6, satt: 7, steht: [0.8, 2.5], tempo: { bummelt: 0.8, hin: 1.6, folgt: [1.2, 2.4], tuer: 1.6, voll: 2, heim: 2.2, rennt: 4.3, ruf: 2.8 }, ruf: [0.45, 12],
  schaut: [5, 8], gastPause: [10, 16], gibt: [0.75, 0.35], saal: [14, 22], kueche: [18, 28],
  knurrt: { ab: 2.2, je: 0.09, mehr: 0.05, dauer: 1.1 }, wieder: 30, sucht: 5, still: 1.7, staunt: 1.7, saust: [0.5, 0.22], heraus: 12,
  greift: 1.5, haengt: [0.35, 0.75], fliegt: [6, 3.2], rennt: { schreck: 0.5, hoechstens: 9, pause: 14, wirft: [4.4, 2.5], rollt: 3, fern: 1.9, sagt: 3 }, spaet: 0.32, jault: 16, zahlt: 25, zahltBrav: 2,
  frau: 'Frau Tüpfli', figur: 'tante', name: 'Wienerli', knopf: { fuettern: [[0, 'Füttern'], [1.4, 'Nur noch einen'], [3, 'Den Allerletzten']], streicheln: 'Streicheln', lieberNicht: 'Jetzt streicheln?!', halten: 'Hinten festhalten', haltenVoll: 'Gut festhalten!', schnell: 'Noch schnell einen' },
  // Was auf dem Schild steht: bei jedem Besuch das nächste
  schild: [['Bitte nicht', 'FÜTTERN!'], ['Wirklich', 'NICHT!'], ['Er hat schon', 'GEGESSEN.'], ['Er', 'LÜGT.'], ['Auch nicht', 'NUR EINEN!'], ['Ich merke', 'DAS.']],
  // Frau Tüpfli bringt ihn: das erste Mal ausführlich, später kennt man sich
  bringt: ['Das ist Wienerli. Ich hole ihn nachher wieder.', 'Er ist auf Diät. Auf KEINEN Fall füttern!'], nochmals: ['Da sind wir wieder. Er wollte unbedingt zu Ihnen.', 'Der Tierarzt lässt fragen, was Sie ihm geben.', 'Heute ist er WIRKLICH auf Diät.', 'Er sitzt seit gestern vor Ihrer Tür.', 'Er ist wieder ganz der Alte. Bitte lassen Sie ihn so.'],
  einer: ['Ach. Einer geht.', 'Wie er schaut! Gut. EINER.', 'Einer zählt nicht.', 'Das ist kein Essen, das ist ein Guetzli.'], geht: ['Tschüssli, Wienerli!', 'Und dass mir keiner weich wird!', 'Seien Sie stark.', 'Ich merke das SOFORT.'],
  kochGibt: ['Nur einer.', 'Psst.', 'Das hat keiner gesehen.', 'Er schaut halt so.', 'Der hat ja noch gar nichts gehabt.', 'Der Letzte. Wirklich.', 'Das zählt nicht.'], gastGibt: ['Psst. Nur einer.', 'Nicht weitersagen.', 'Da. Und jetzt schau woanders hin.', 'Ich bin ohnehin auf Diät.', 'Das bleibt unter uns.', 'Sagen Sie nichts der Frau.'],
  untenSagt: ['Da unten winselt etwas.', 'Ist da unten jemand?', 'Wer schaut mich da an?', 'So klein, und schon so traurig.', 'Mich hat etwas Nasses angestupst.', 'Unter dem Tresen atmet jemand.'], schautSagt: ['Er schaut mich an.', 'Guten Tag. Sind Sie hier der Chef?', 'Der Kellner ist heute aber haarig.', 'Er blinzelt nicht.', 'Ich habe nichts! Ehrlich!', 'Das ist MEIN Teller.', 'Er hat Wimpern. Lange Wimpern.', 'Dieser Blick! Ich gestehe alles.', 'Empfehlen Sie auch etwas?', 'So hat mich mein Mann nie angeschaut.', 'Atmet der mir ins Essen?', 'Ich glaube, er will mich adoptieren.'], langSagt: ['Ist das EIN Hund?', 'Wo hört der auf?', 'Vorne ist er hier. Und hinten?', 'Ich zähle zwei Beine. Und viel später noch zwei.', 'Wie viele sind das?', 'Den habe ich kürzer in Erinnerung.', 'Kommt da noch etwas nach?', 'Wedelt der noch hier oder schon draussen?', 'Der ist ja länger als die Karte.', 'Wo steigt man da ein?', 'Wenn der hinten friert, merkt er es morgen.', 'Gibt es den auch als halbe Portion?'],
  gastSagt: ['Gesundheit?', 'War ICH das?', 'Meine Frisur!', 'Das war der Hund. Ich schwöre es.'],
  // Hinten hängt ein Koch, und er geht durch: was der Koch ruft, und was die Gäste sagen, an denen es vorbeikommt
  kochRennt: ['SITZ! SIIITZ!', 'PLAAATZ!', 'BRAAAV! BRAAAAV!', 'BEI FUSS! BEI FUUUSS!', 'HUIIIII!', 'STOPP! HALT! AUS!'], renntSagt: ['War das der Koch?', 'So wischt man also den Boden.', 'Bremsen Sie doch!', 'Der Service ist heute schnell.', 'Wer führt da wen aus?', 'Einmal mitfahren, bitte!', 'Ich hatte bestellt! … Er ist weg.', 'Haben Sie das AUCH gesehen?'],
  // Sie holt ihn ab. m: Meter
  ruft: ['Wienerli! Wir gehen!', 'Wiiienerli! Komm!', 'So, Wienerli! Feierabend!'], brav0: 'Da bist du ja!', bravSagt: ['Kein Gramm zugenommen. Brav!', 'Sehen Sie? Es GEHT.', 'Genau gleich lang. Sie haben ein Herz aus Stein.'], kuerzer: ['… Der war kürzer.', '… Da kommt noch mehr.', '… War der schon immer so lang?'],
  // Und wenn ihm jemand noch schnell etwas gibt, während sie misst (höchstens nochmal Mal wartet sie, bis es hinten ankommt)
  nochmal: 2, siehtsSagt: ['He! Das habe ich GESEHEN.', 'Vor meinen AUGEN?!', 'Ich stehe HIER.', 'So läuft das also bei Ihnen.'], nochmalsSagt: ['{m} Meter?! Eben war er noch kürzer!', 'Moment. Jetzt sind es {m} Meter.', '{m} Meter. Und wir gehen JETZT.', '{m}! Der wächst ja, während ich messe!'],
  zahltSagt: ['{m} Meter! Das ist fürs Essen. Und das fürs Schweigen.', '{m} Meter. Bei uns zieht es ohnehin unter der Tür.', '{m} Meter! Endlich wärmt er mir beide Füsse.', '{m} Meter. Das reicht für alle Türen im Haus.'],
  zeilen: { rennt: [(name) => `${name} hinter einem Dackel durchs Lokal gezogen. Ein Gast lobt: «Der Service ist schneller geworden.»`, (name) => `Dackel führt ${name} aus.`], ruelps: [(n) => `Dackel gibt ${n > 1 ? `${n}×` : 'auf einmal'} alles zurück. Die Küche: «Es war noch gut.»`, () => '«Bitte nicht füttern», stand auf dem Schild. Die Gäste wissen jetzt, warum.'], meter: [(m) => `Dackel geht mit ${m} Metern nach Hause. «Wir haben ihm NICHTS gegeben», sagt die ganze Küche.`, (m) => `${m} Meter Dackel: Das Tram musste zweimal halten.`] },
};
export const BESTELLT = ['Für mich bitte …', 'Ich nehme …', 'Man hat mir empfohlen: …', 'Bringen Sie mir …'];
export const WILLKOCHDANKEN = ['Ich muss dem Küchenchef persönlich danken!', 'Ich möchte einen Blick in die Küche werfen!', 'So etwas! Wo ist der Koch? Ich gehe ihn umarmen!'];
export const WILLBESCHWEREN = ['Das will ich in der Küche SEHEN!', 'Jetzt rede ich mit dem Küchenchef!'];
export const GETRAGEN = ['LASSEN SIE MICH RUNTER!', 'Das ist SEIDE von 1897!', 'Wissen Sie, wer ich BIN?!'];
export const UMGERANNT = ['UNERHÖRT!', 'Meine Brille!', 'Mein Rücken!'];
export const STAUNEN = ['Gehört das zum Programm?', 'Bravo! Zugabe!', 'Flog da eben ein Koch?', 'Das stand nicht auf der Karte.'];
export const RUFE = ['Hilfe!', 'Feuer!', 'Essen ist fertig!', 'Er kommt in die Küche!', 'Wer hat DAS geschnitten?!', 'Einfach Sauce drüber!', 'BUH!', 'Wienerli!'];
export const BUH = 6;                          // «BUH!» in RUFE: Wer nah dabeisteht, erschrickt
export const HUNDERUF = [7, 2];                // Darauf hört der Dackel: auf seinen Namen (steht nur auf der Liste, wenn er da ist) und auf «Essen ist fertig!»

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

// ---------- Titel am Ende des Abends ----------
// Jeder Koch bekommt den Titel, der am besten zu seinem Abend passt. mal: so viel davon ist an einem Abend normal; je weiter darüber, desto eher.
export const TITEL = {
  scherben: { titel: 'Tellerschreck', text: (n) => `${n} Teller zerdeppert`, mal: 1.4 },
  sturz: { titel: 'Bodenprüfer', text: (n) => `${n}× den Boden aus der Nähe geprüft`, mal: 3 },
  geflogen: { titel: 'Flugkoch', text: (n) => `${n}× durch die Küche geflogen`, mal: 1.8 },
  wirft: { titel: 'Meister im Kollegenweitwurf', text: (n) => `${n}× jemanden geworfen`, mal: 1.8 },
  gasttreffer: { titel: 'Schrecken des Speisesaals', text: (n) => (n > 1 ? `${n} Gäste abgeschossen` : 'Einen Gast abgeschossen'), mal: 0.7 },
  rempelt: { titel: 'Die Abrissbirne', text: (n) => `${n}× jemanden umgerannt`, mal: 2 },
  schnitte: { titel: 'Die Axt im Haus', text: (n) => `${n} Schnitte, davon ein paar gerade`, mal: 26 },
  sauce: { titel: 'Saucenbaron', text: (n) => `${Math.max(1, Math.round(n / 40))} Liter Sauce vergossen`, mal: 110 },
  gruen: { titel: 'Förster', text: (n) => `${n} Zweige Petersilie angepflanzt`, mal: 9 },
  braende: { titel: 'Feuerteufel', text: (n) => (n > 1 ? `${n} Brände gelegt` : 'Einen Brand gelegt, einen schönen'), mal: 0.7 },
  geloescht: { titel: 'Feuerwehr mit Schürze', text: (n) => (n > 1 ? `${n} Brände gelöscht` : 'Das Haus steht noch'), mal: 0.8 },
  gelogen: { titel: 'Oberlügner', text: (n) => `${n}× gelogen, ${n}× geglaubt`, mal: 1.8 },
  ertappt: { titel: 'Schlechteste Ausrede', text: (n) => `${n}× gelogen, niemand hat es geglaubt`, mal: 1.8 },
  petzt: { titel: 'Die Petze', text: (n) => `${n}× auf andere gezeigt`, mal: 0.8 },
  schuld: { titel: 'Sündenbock vom Dienst', text: (n) => `${n}× schuld gewesen, ${n}× nichts gewusst`, mal: 0.8 },
  geduckt: { titel: 'Aalglatt', text: (n) => `${n}× ausgewichen`, mal: 0.8 },
  erfuellt: { titel: 'Wunschfee', text: (n) => `${n} ${n > 1 ? 'Sonderwünsche' : 'Sonderwunsch'} erfüllt`, mal: 1.8 },
  abwasch: { titel: 'Tellerwäscher, bald Millionär', text: (n) => `${n} Teller geschrubbt`, mal: 5 },
  serviert: { titel: 'Oberkellner', text: (n) => `${n} Teller serviert`, mal: 4.5 },
  boden: { titel: 'Fünf-Sekunden-Regel', text: (n) => `${n}× etwas vom Boden aufgehoben`, mal: 2.5 },
  hummer: { titel: 'Hummerflüsterer', text: (n) => `${n}× den Hummer überredet`, mal: 0.9 },
  selber: { titel: 'Der Überraschungsgang', text: (n) => (n > 1 ? `${n}× sich selber serviert` : 'Sich selber serviert, mit Petersilie'), mal: 1.5 },
  weg: { titel: 'Marathonkoch', text: (n) => `${(n / 1000).toFixed(1).replace('.', ',')} km gelaufen`, mal: 750 },
  plagt: { titel: 'Plagegeist', text: (n) => (n > 1 ? `${n} Streiche gespielt` : 'Einen Streich gespielt, einen guten'), mal: 2.4 },
  gebrannt: { titel: 'Flambé des Hauses', text: (n) => (n > 1 ? `${n}× gebrannt und trotzdem weitergekocht` : 'Einmal gebrannt, schön gleichmässig'), mal: 1.5 },
  angezuendet: { titel: 'Der Brandstifter', text: (n) => (n > 1 ? `${n}× das Personal flambiert` : 'Einen Kollegen flambiert, auf den Punkt'), mal: 1.1 },
  schaeumt: { titel: 'Der Schaumschläger', text: (n) => (n > 1 ? `${n} Leute eingeschäumt` : 'Jemanden eingeschäumt, gründlich'), mal: 1.9 },
  geplagt: { titel: 'Blitzableiter', text: (n) => `${n}× etwas abbekommen`, mal: 2.4 },
  wein: { titel: 'Sommelier', text: (n) => `${n} ${n > 1 ? 'Gläser' : 'Glas'} genau richtig eingeschenkt`, mal: 1.6 },
  pfeffer: { titel: 'Der Pfefferfürst', text: (n) => `${n} Umdrehungen, und keiner sagte halt`, mal: 30 },
  gefangen: { titel: 'Der Torhüter', text: (n) => (n > 1 ? `${n}× gefangen, was die Gäste warfen` : 'Gefangen, was ein Gast warf, mit einer Hand'), mal: 1.1 },
  hatschi: { titel: 'Gesundheit!', text: (n) => (n > 1 ? `${n} Gäste zum Niesen gebracht` : 'Einen Gast zum Niesen gebracht'), mal: 1.6 },
  leiter: { titel: 'Der Leitermann', text: (n) => `${n}× jemanden abgeräumt, ohne hinzusehen`, mal: 1.4 },
  klack: { titel: 'Der Halsabschneider', text: (n) => `${n}× «Teurer!» gesagt und nie rot geworden`, mal: 9 },
  gekippt: { titel: 'Der Umwerfende', text: (n) => (n > 1 ? `${n} Gäste sind bei seinen Preisen umgefallen` : 'Ein Gast ist bei seinen Preisen umgefallen'), mal: 1.5 },
  geweckt: { titel: 'Notarzt mit Saucenflasche', text: (n) => (n > 1 ? `${n} Gäste wiederbelebt, alle mit Flecken` : 'Einen Gast wiederbelebt, mit Flecken'), mal: 1.8 },
  krebs: { titel: 'Der Hummerdompteur', text: (n) => `${n}× den Hummer mitessen lassen`, mal: 1.8 },
  dackel: { titel: 'Der Weichgekochte', text: (n) => (n > 1 ? `Dem Dackel ${n}× «nur einen» gegeben` : 'Dem Dackel nur einen gegeben, ehrlich'), mal: 4.5 },
  schlitten: { titel: 'Der Anhänger', text: (n) => (n > 1 ? `${n}× hinten am Dackel mitgefahren` : 'Hinten am Dackel mitgefahren'), mal: 1.1 },
  buh: { titel: 'Das Hausgespenst', text: (n) => (n > 1 ? `${n} Gäste erschreckt` : 'Einen Gast erschreckt, gründlich'), mal: 1.6 },
  faul: { titel: 'Dekoration', text: (n) => `${Math.round(n / 6) / 10 < 1.5 ? `${Math.round(n)} Sekunden` : `${Math.round(n / 60)} Minuten`} herumgestanden`.replace('.', ','), mal: 130 },
};

// ---------- Kaffee (Raststätte) ----------
// Die Maschine füllt eine Tasse in dauer Sekunden (voll = 1). nehmen: ab so voll kann man sie wegnehmen, gut: so voll ist sie richtig,
// ueber: so voll läuft sie über (Pfütze). chance: so viele Gäste wollen einen (je Anzahl Köche). wach: so lange wirkt einer, den man selbst trinkt
export const KAFFEE = {
  dauer: 6, nehmen: 0.3, gut: [0.75, 1.15], ueber: 1.6, chance: [0, 0.3, 0.4, 0.45, 0.5], preis: 4, trinkgeld: 3, geduld: 25, durstig: 3, wach: 20, tempo: 1.3, zittern: 0.55,      // tempo, zittern: so viel schneller geht, wer selbst einen trinkt, und so stark zittert die Hand (1 = wie bei «Fünf Espresso»)
  sagt: { bestellt: ['Und einen Kaffee!', 'Dazu einen Kaffee, schwarz.', 'Und Kaffee. Viel Kaffee.'], gut: ['Der weckt Tote!', 'So muss Kaffee!', 'Merci, den brauch ich.'], knapp: ['Ist das ein Espresso?', 'Halb leer. Oder halb voll?'], voll: ['Randvoll! Den trag ich wie ein rohes Ei.', 'Hoppla, der schwappt.'], durstig: ['Und mein Kaffee?', 'Ohne Kaffee fahr ich in den Graben.'] },
};

// ---------- «Das war Ada!» (schuld.js) ----------
// holt: so lange holt der Gast aus, tempo: so schnell fliegt es (m/s), mindestens: so lange mindestens, vor: so genau hält er vor, trifft, streift: so nah muss es an der Beschuldigten und an allen andern vorbeifliegen,
// ruhe: danach greift er wieder nach dem Teller, geduld: so viel davon hat er wieder, wenn er sein Essen noch einmal will
export const SCHULD = {
  holt: 0.9, tempo: 6.5, mindestens: 0.5, vor: 0.85, trifft: 0.45, streift: 0.3, hoch: 1.25, ruhe: 1.6, geduld: 0.6,
  sagt: ['{name}!!', 'Na warte, {name}!', '{name}? FANG!', 'So, {name}. Das gibt es zurück!', 'Immer {name}!'], eigene: ['Dafür habe ich immer eine Kartoffel dabei.', 'Die trage ich seit Tagen mit mir herum.'],
  treffer: ['Das tat gut. Wo waren wir?', 'Volltreffer. Was kostet das?', 'So. Und jetzt: Mahlzeit!'], daneben: ['Flink, eure Küche.', 'Beim nächsten Teller treffe ich!', 'Daneben. Es tat trotzdem gut.'],
  imWeg: ['Wer petzt, soll nicht im Weg stehen.', 'Oh. Auch recht.', 'Den Richtigen trifft es immer.'], falsch: ['Hoppla. Wer war das?', 'Falsche Schürze. Entschuldigung!', 'Einer wird es schon gewesen sein.'],
};

// ---------- Der Letzte des Abends (letzter.js) ----------
// mal: so viel mehr zahlt er, hungrig: er kommt erst, wenn höchstens so viele noch auf ihr Essen warten, spaet: aber spätestens so viele Sekunden nach Feierabend, geduld, nerven: so viel mehr davon hat er
// vorher: So lange vor Feierabend kommt sonst niemand mehr, gerechnet in Pausen zwischen zwei Gästen: Sein Platz ist schon vergeben, und der Abend wird durch ihn kaum länger
export const LETZTER = {
  mal: 2, hungrig: 1, spaet: 40, vorher: 1, geduld: 1.4, nerven: 1.25, schlingt: 3, aus: 3.5,      // schlingt: Wartet nach Feierabend niemand mehr auf etwas, essen die Letzten so viel schneller. aus: So viele Sekunden, nachdem alle bezahlt haben, kommt die Zeitung
  sagt: ['Haben Sie noch offen? Ich zahle das Doppelte!', 'Überall ist schon zu. Ich zahle das Doppelte!', 'Ich habe noch Licht gesehen. Ich zahle das Doppelte!', 'Bitte! Irgendetwas! Ich zahle das Doppelte!'],
  bestellt: ['Irgendetwas. Wirklich.', 'Was Sie gerade da haben!', 'Überraschen Sie mich. Nein. Doch.', 'Alles, was auf einen Teller passt.', 'Egal was. Hauptsache Teller.'],      // wo er wirklich alles nimmt (nimmtAlles in letzter.js)
  nimmt: ['{was}! Genau das wollte ich nie. Her damit.', '{was}. Um diese Zeit ist das Gourmet.', 'Ich frage nicht. Sagen Sie nichts.', '{was}. Ich weine gleich.', '{was}. Und der Teller ist auch dabei?', 'So sehe ich innerlich auch aus.'],
};

// ---------- Anzahlungen: Wer weiter will, zahlt zuerst ----------
// Jeder Ort der Laufbahn ausser der Raststätte gehört noch jemandem, und der will Geld sehen: Franken aus der gemeinsamen Kasse, bezahlt wird in der Lagerhalle (anzahlung.js)
export const ANZAHLUNG = { chilbi: 300, mensa: 900, ochsen: 2000, huette: 4000, hochzeit: 7000, zug: 9000, cuisine: 12000 };
/** Wem der Ort bis dahin gehört. rest: So viel vom Geld hat er noch dabei, wenn er am ersten Abend selbst essen kommt, weg: wo der Rest ist (feilschen.js). figur: sein Gesicht (figuren.js), will: steht auf dem Zettel an der Postkarte, danke: sagt er, sobald bezahlt ist, der: der Ort mit Artikel, für ganze Sätze, kurz: wo der Platz knapp ist (in der Uhr) */
export const WIRTE = {
  chilbi: { der: 'die Chilbi', name: 'Tuba-Toni', figur: 'tubist', will: 'Den Wurstwagen gibt es zum Preis einer neuen Tuba. In der alten steckt seit Samstag eine Bratwurst.', danke: 'Die neue Tuba ist bestellt! Die alte bekommt ihr dazu. Samt Wurst.' },
  mensa: { der: 'die Mensa', name: 'Abwart Hugentobler', figur: 'abwart', will: 'Kaution für die drei Kessel. Beim letzten Küchenteam waren es am Schluss noch zwei.', danke: 'Drei Kessel, drei Deckel. Ich habe sie gezählt, nummeriert und fotografiert.' },
  ochsen: { der: 'der Goldene Ochsen', kurz: 'Ochsen', name: 'Mutter Brechbühl', figur: 'stammkundin', rest: 0.6, weg: 'Den Rest hat schon der Sohn.', will: 'Die Küche bekommt ihr, sobald der Bierdeckel meines Sohnes bezahlt ist. Er läuft seit 1987.', danke: 'Der Deckel ist bezahlt! Mein Sohn hat zur Feier gleich einen neuen angefangen.' },
  huette: { der: 'die Berghütte', name: 'Trumpf-Rösli', figur: 'jasserin', rest: 0.5, weg: 'Die andere Hälfte ist schon verjasst.', will: 'Die Hütte habe ich beim Jassen gewonnen. Den Schlüssel gebe ich euch. Über das Schloss reden wir noch.', danke: 'Da ist der Schlüssel. Wenn er klemmt: Ich bin immer durchs Fenster.' },
  hochzeit: { der: 'die Hochzeit am See', kurz: 'Hochzeit', name: 'Brautmutter Rosmarie', figur: 'brautmutter', will: 'Kaution auf die Torte, und zwar bar. Handschlag nehme ich keinen, ich habe eure Hände gesehen.', danke: 'Es stimmt, ich habe zweimal gezählt. Und jetzt: Hände waschen. Alle.' },
  zug: { der: 'der Speisewagen', name: 'Kondukteur Pünktli', figur: 'kondukteur', rest: 0.4, weg: 'Der Rest ist jetzt eine sehr genaue Uhr.', will: 'Ein Kollektivbillett samt Küche. Ein Retourbillett hat noch niemand verlangt.', danke: 'Billett geknipst. Einsteigen, Türen schliessen, Suppe festhalten.' },
  cuisine: { der: 'die Muncler Cuisine', kurz: 'Cuisine', name: 'Amalie Muncler', figur: 'reisende', rest: 0.3, weg: 'Der Rest hängt schon als Kronleuchter im Saal.', will: 'Der Lohn, den der alte Küchenstab nie bekam. Dafür gehören euch die Schürzen. Die meisten sind gewaschen.', danke: 'Das Haus gehört euch. Der Schlüssel liegt unter der goldenen Ente. Sie beisst.' },
};

// ---------- Die Zeitung am Morgen danach ----------
// zeitung: wie das Blatt heisst. Die Schlagzeile sucht sich die Küche aus (schlagzeile in kueche.js); jeder Ort hat seine eigenen
// Schlagzeilen über den teuersten Teller der Schicht, für alle Blätter. T: { preis, was, gast }; ab: So viel muss er mindestens gekostet haben
export const TEUER = {
  ab: 55,
  sonst: [(T) => `${T.preis} Franken für «${T.was}»: «Das war es mir wert», sagt ${T.gast}, seit wieder Puls da ist.`, (T) => `«${T.was}» kostet jetzt ${T.preis} Franken. Die Nationalbank spricht von einem Einzelfall.`, (T) => `${T.gast} isst für ${T.preis} Franken und weint nur kurz.`, (T) => `Bank gewährt ${T.gast} einen Kredit für «${T.was}». Zum Nachtisch reicht es erst nächstes Jahr.`],
  hummer: [(T) => `Hummer frisst Teller fast leer, ${T.gast} zahlt ${T.preis} Franken: «Endlich feine Küche!»`, (T) => `${T.preis} Franken für das, was der Hummer übrig liess. ${T.gast}: «Man schmeckt die Auswahl.»`],
  flamme: [(T) => `${T.gast} zahlt ${T.preis} Franken für «${T.was}» und hat seither keine Augenbrauen mehr.`, (T) => `«${T.was}», ${T.preis} Franken: «Man zahlt das Feuer mit», sagt ${T.gast}.`],
  kunst: [(T) => `${T.gast} kauft leeren Teller für ${T.preis} Franken. Das Kunsthaus hatte weniger geboten.`],
  wirt: [(T) => `${T.gast} verpachtet und zahlt gleich wieder zurück: ${T.preis} Franken für «${T.was}».`, (T) => `«Das Geld war doch eben noch meins»: ${T.gast} zahlt ${T.preis} Franken für «${T.was}».`],
  panik: [(T) => `Kurz vor Schluss: ${T.gast} zahlt vor lauter Angst ${T.preis} Franken für «${T.was}».`],
};
export const ZEILEN = {
  zeitung: 'Le Canard Doré', zu: 'SKANDAL! Gesundheitsamt schliesst die Muncler Cuisine. Die goldene Ente schweigt.',
  leer: 'Muncler Cuisine: das erste Restaurant ganz ohne Essen. Die Kritik ist begeistert von der Ruhe.',
  vertuscht: (n) => `«Man spürt, dass hier jemand etwas verbirgt. Vermutlich Genie.» ${n} Pannen, und keiner hat etwas gemerkt.`,
  schlimm: (gericht, makel) => `«${gericht}» spaltet die Feinschmecker: ${makel}, aber mit Haltung serviert.`,
  braende: (n) => `${n} Brände an einem Abend: «Endlich wieder eine Küche mit Feuer!»`,
  gut: (gast, gericht) => `${gast} unter Tränen: «${gericht} hat mein Leben verändert.»`,
  // Was die Gäste fliegen sahen: ein Koch im Gästebereich, ein Hummer im Gesicht
  flugkoch: [(n) => `${n} besucht die Gäste, und zwar im Flug. «So nah war uns die Küche noch nie.»`, (n) => `Neues Menü: ${n}, frisch durch die Durchreiche. Niemand hatte es bestellt.`, (n) => `${n} landet unverletzt neben Tisch 1. Die Haltungsnoten lagen bei 9,5.`],
  flughummer: [(n) => `Hummer trifft ${n} im Gesicht: «Endlich einmal frischer Fisch.»`, (n) => `${n} und ein Hummer kommen sich näher. Beide wollen sich dazu nicht äussern.`],
};
