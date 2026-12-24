# Spielregeln

Alle Zahlen stehen in `src/gemeinsam/daten.js`, der Ablauf in `src/gemeinsam/kueche.js`. Ändert sich dort etwas
Wichtiges, hier nachführen.

Ab Version 16 gibt es mehrere Orte. Was hier steht, gilt im Finale (Muncler Cuisine) und überall, wo ein Ort nichts anderes sagt.
Was an einem Ort anders ist, steht ganz unten unter «Die Laufbahn und ihre Orte» und im Code in `src/gemeinsam/orte/<id>.js`.

## Ein Abend

- 19:00 bis 23:00 Uhr dauert **5½ Minuten** (330 s), danach werden die letzten Gäste noch fertig bedient, und ganz am Schluss kommt noch der letzte Gast, der das Doppelte zahlt (siehe «Feilschen und Luxus»). Dann kommt die Zeitung.
- **Nach Feierabend** läuft die Uhr orange weiter und sagt, wer noch da ist («Feierabend. Noch 2 Gäste», «Nur noch Töff-Trudi»). Will niemand mehr etwas, essen die Letzten dreimal so schnell, und dreieinhalb Sekunden nachdem alle
  bezahlt haben, ist die Zeitung da. (Am Stammtisch zahlt der Stammtisch zuletzt.)
- Angefangen wird mit **5 Sternen** (gezählt in halben). Bei 0 Sternen ist sofort Schluss: «SKANDAL!», Abend nochmals versuchen.
- Wer den Abend übersteht, hat beim nächsten Mal Abend 2, 3, … Der erreichte Abend bleibt im Browser gespeichert, ebenso der
  höchste Tagesumsatz («Neuer Rekord!») und die eigene Titelsammlung.
- Auf der Startseite wählt man unter «Wo geht es weiter?» den nächsten Einsatz, allein oder mit Freunden. Danach steht man in der
  **Lagerhalle** (siehe unten) und kann ihn dort noch ändern. Wer in eine andere Küche kommt, spielt deren Abend.

| Köche | Gäste gleichzeitig | neuer Gast alle | Geduld beim Bestellen | Geduld aufs Essen | Teller im Haus |
|---|---|---|---|---|---|
| 1 | 2 | 34 s | 140 s | 200 s | 4 |
| 2 | 3 | 22 s | 110 s | 175 s | 5 |
| 3 | 4 | 16 s | 95 s | 160 s | 6 |
| 4 | 4 | 12 s | 85 s | 150 s | 6 |

Der allererste Gast hat 60 s mehr beim Bestellen und 50 s mehr beim Essen. Am ersten Abend lässt sich der zweite Gast länger Zeit
(allein 65 s, zu zweit 40, sonst 24 und 16): zuerst einmal ein Gericht kennenlernen. Aufs Essen wartet niemand gleich lang: am ersten
Abend volle Geduld, danach jeden Abend 5 % weniger (nie unter 70 %).

**Wer übt, wird nicht überrannt** (`ABEND.atem`): Warten mehr Leute aufs Bestellen oder aufs Essen, als Köche da sind, lässt sich der nächste Gast viel länger Zeit (nur noch ein Fünftel so
schnell, an der Raststätte und an der Chilbi zwei Fünftel). Wer flink ist, hat dafür mehr zu tun und mehr in der Kasse.

Wer bestellen will, hat schon einen Zettel («will bestellen») mit Geduldsbalken, den man überall sieht, auch in der Küche und im
Minispiel. Bei 35 % Restgeduld kommt für alle eine Meldung mit Ton: «Tisch 2 wird ungeduldig: …».

## Gerichte

| Gericht | Preis | ab Abend | Was drauf muss |
|---|---|---|---|
| Steak Muncler | 120 | 1, einfach | Steak gebraten, Kartoffel in 4 Stücken gebraten, Sauce |
| Steak Nature | 85 | 1, einfach | nur das Steak, gebraten, Sauce |
| Pommes Dorées | 60 | 1, einfach | Kartoffel in 5 Stücken gebraten, Sauce |
| Tomates Simples | 50 | 1, einfach | Tomate in 5 Scheiben, roh, Dressing |
| Crudités du Jardin | 65 | 1, einfach | Karotte in 4, Gurke in 4 Stücken, roh, Dressing |
| Salade Élégante | 65 | 1, einfach | Tomate in 4, Gurke in 5 Stücken, roh, Dressing |
| Steak Royal | 115 | 2 | Steak gebraten, Karotte in 5 Stücken gekocht, Sauce |
| Pot-au-feu 1897 | 85 | 2 | Karotte 4, Kartoffel 4, Zwiebel 3, alles im Topf, salzen |
| Poêlée Grand-mère | 90 | 3 | Kartoffel 4, Karotte 4, Zwiebel 3, alles gebraten |
| Tartare 1897 | 130 | 4 | Steak roh in 8, Zwiebel roh in 4 Stücken |
| Potage Rouge | 95 | 6 | Tomate 4, Karotte 3, Zwiebel 2, alles im Topf, salzen |
| Steak Frites | 145 | 2, braucht die Fritteuse | Steak gebraten, Kartoffel in 10 Stücken gebraten, Sauce |
| Carpaccio Vert | 110 | 2, braucht die Schneidemaschine | Gurke in 10 feinen Scheiben, Tomate in 4, roh, Dressing |

**Die Karte des Abends** (`karteZiehen` in `kueche.js`, `KARTE` in `daten.js`): Nicht alles steht jeden Abend zur Wahl. Am ersten Abend sind
es drei der sechs einfachen Gerichte, zufällig gezogen; am zweiten vier Gerichte, ab dem dritten fünf, davon höchstens zwei einfache.
Was neu ist (ein Gericht, das an diesem Abend dazukommt, oder eines, das ein eben gekauftes Gerät bringt), steht sicher darauf und wird
vom zweiten Gast an der Reihe nach bestellt. Sonst bestellt jeder Gast zufällig von der Karte, aber nie dreimal hintereinander dasselbe.
Zu Beginn sagt eine Meldung, was heute auf der Karte steht.

## Kasse und Geräte

- Was ein Abend einbringt, kommt am Schluss in die **Kasse** (`z.kasse`), auch wenn der Abend mit 0 Sternen endet. Sie bleibt im Browser
  gespeichert.
- **Gekauft wird in der Lagerhalle**, vor jeder Schicht, jedes Gerät einmal. Danach steht es für immer in seinem Fach.
- **In die Küche kommt nur, was auf dem Wagen steht:** höchstens drei Geräte, an jedem Ort. Die Gerichte, die ein Gerät bringt, kommen nur auf die
  Karte, wenn es dabei ist.
- **Die Küche gehört dem, der sie aufmacht:** Wer allein spielt oder die Küche für Freunde öffnet, bringt Kasse und Geräte mit. Wer
  dazukommt, bringt seine Geräte mit (nicht mitten im Abend), aber nicht sein Geld. Was in einer fremden Halle steht, nimmt jeder
  als eigenes Gerät mit nach Hause; die Kasse behält der Gastgeber. Auch die bezahlten Orte (siehe
  Anzahlungen) sind die des Gastgebers, und wer mitspielt, nimmt sie mit nach Hause. Gastgeber bleibt man auch, wenn man die
  Seite neu lädt und über den Code zurückkommt, ausser man hat dazwischen allein gespielt.

| Gerät | Preis | Was es tut | Macke |
|---|---|---|---|
| **Hummerkiste** | 240 | bringt den Hummer: Er macht aus jedem Teller «… mit Hummer», und der Preis steigt, solange er frisst (siehe «Feilschen und Luxus») | leerer Teller: Dann zahlt keiner mehr. Und er zwickt |
| **Trüffelhobel** | 180 | hängt an einer goldenen Kette über dem Herd: Was schwarz ist, heisst Trüffel. Je schwärzer, desto teurer | kurz vor dem besten Preis brennt das Fett, und niemand weiss genau, wann |
| **Flambierbrenner** | 520 | hängt am goldenen Wagen: Solange man die Flamme auf einen Teller hält, wird er fliessend teurer, nach 7 Sekunden kostet er das Doppelte (siehe «Feilschen und Luxus») | irgendwann springt sie über, auf die Mütze des nächsten Kochs |
| **Pfeffermühle** | 320 | 1,60 Meter Nussbaum, steht neben dem goldenen Wagen. Vor einem Gast, der nach dem Teller greift: Jede Umdrehung macht ihn teurer, und so lange ruht seine Hand | Halt sagt er nie. Irgendwann niest er |
| **Silberhaube** | 160 | steht auf dem goldenen Wagen, und darunter passt genau ein Koch: Er serviert sich selber und springt heraus, wenn alle schauen (siehe «Feilschen und Luxus») | früher oder später schaut einer nach |
| Küchenwecker | 120 | klingelt, wenn in einer Pfanne etwas gewendet werden muss, fertig ist oder gleich schwarz wird (nur wenn niemand daran arbeitet) | er klingelt jedes Mal, und man hört ihn bis in den Saal |
| Saucenspender | 220 | beim Anrichten das fünfte Werkzeug: ein Druck auf die Pumpe, eine saubere Portion Sauce genau in die Mitte | jeder weitere Druck am selben Teller gibt eine Saucenpfütze am Boden |
| Schneidemaschine | 380 | hineinlegen, 2.2 s später liegen acht Scheiben da. Schon Geschnittenes (bis drei Stücke) wird halbiert. Bringt Carpaccio Vert | sie schneidet alles, auch das Steak |
| Fritteuse | 450 | bräunt alles rundum gleichmässig, ohne Wenden: golden nach rund 9 s, sie klingelt von selbst. Fasst 26 Stücke. Bringt Steak Frites | schwarz nach rund 25 s, nach rund 39 s brennt das Fett (löschen wie eine Pfanne; das Feuer springt nicht über) |
| Geschirrspüler | 600 | bis sechs schmutzige Teller hinein, nach 20 s sauber, «ausräumen» legt sie auf den Stapel. Niemand steht mehr an der Spüle | solange saubere Teller drin sind, steht die Klappe offen: Wer daran vorbeirennt, liegt |

**Zur Probe** (seit Version 24, `src/gemeinsam/leihgabe.js`): Was die Mannschaft noch nie hatte, bekommt sie für eine Schicht geliehen. In der allerersten Schicht vertut sich der Lieferwagen: Nach fünfeinhalb Sekunden scheppert die
Silberhaube vom Grand Hotel auf den goldenen Wagen, und alle schauen zu. Ist der erste Teller verkauft (spätestens nach 140 Sekunden), steht daneben eine Kiste, die sich bewegt: Darin ist der Hummer, und er bleibt auch in der zweiten Schicht.
Danach liegt in jeder Schicht das nächste unbekannte Gerät bei (Pfeffermühle, Flambierbrenner, Trüffelhobel), solange es am Ort Platz hat. Geliehenes braucht keinen Platz auf dem Wagen, und nach der Schicht geht es zurück: In der Zeitung steht,
was der Besitzer dazu meint und was es kostet. Was einem gehört, wird nie geliehen. In den Versuchen gibt es nichts zur Probe.

Fritteuse und Schneidemaschine stehen links neben dem Herd. In der Sicht von oben schwebt über ihnen ein Meldelicht (orange: läuft,
grün: fertig, rot blinkend: gleich schwarz), und der Knopf der Fritteuse sagt, wie weit es ist. Zahlen: `GERAETE`, `GERAET` in `daten.js`.

## Anzahlungen: Der nächste Ort kostet Geld

Dafür ist das Geld da: Jeder Ort ausser der Raststätte will eine Anzahlung aus der gemeinsamen Kasse, und erst dann geht es dorthin weiter.
Nur mit Pommes dauert das ewig. Wer zuerst in Geräte steckt, was teurere Gerichte bringt, ist schneller dort.

| Ort | Anzahlung | Bei wem |
|---|---|---|
| Letzte Ausfahrt | gehört euch schon | |
| Chilbi | 300 | Tuba-Toni |
| Mensa | 900 | Abwart Hugentobler |
| Goldener Ochsen | 2'000 | Mutter Brechbühl |
| Berghütte | 4'000 | Trumpf-Rösli |
| Hochzeit am See | 7'000 | Brautmutter Rosmarie |
| Speisewagen | 9'000 | Kondukteur Pünktli |
| Muncler Cuisine | 12'000 | Amalie Muncler |

- **Bezahlt wird in der Lagerhalle,** mit dem goldenen Knopf links oben (Taste `B`), an der Einsatztafel oder auf dem Zettel an der Postkarte.
  Danach hängt der erste Abend an diesem Ort als nächster Einsatz da. Jeder in der Halle darf zahlen, solange der Wagen nicht abfährt. Wer im
  Eifer zweimal drückt, zahlt trotzdem nur einen Ort: Der Knopf links oben ruht danach kurz. Hängt ein Versuch da, bleibt dort der Balken.
- **Die Reihenfolge ist frei:** Wer genug hat, darf einen Ort überspringen und ihn später nachholen.
- **Nicht bezahlt? Dann bleibt man.** Der letzte Abend eines Orts kommt wieder, und der Abend zählt weiter («Schicht 3»). Wer früher zahlen kann, zieht
  früher weiter, auch schon nach der ersten Schicht.
- **Was man sieht:** links oben in der Halle, wie viel noch fehlt, während der Schicht ein Streifen unten in der Uhr (Kasse und heutige Einnahmen
  zusammen, reicht es zum ersten Mal, sagt es eine Meldung), in der Zeitung, was heute dazukam. Gespart wird auf den billigsten Ort, der noch fehlt.
- **Bezahlt ist bezahlt:** Der Browser merkt sich die Orte (`mc.bezahlt`). Wer in einer fremden Küche mitspielt, verliert nie etwas und nimmt mit, was
  dort bezahlt ist. Bei Spielständen von früher gilt alles bis zum erspielten Ort als bezahlt.
- **Der goldene Pfeil** rät zuerst zu den Geräten, die mehr einbringen, als sie kosten (Hummerkiste, Trüffelhobel, Flambierbrenner, Pfeffermühle, Schneidemaschine, Fritteuse), solange
  sie weniger kosten als der nächste Ort. Zu allem anderen rät er nur, wenn das Geld danach noch für den Ort reicht. Dann führt er zur Tafel. Steht der erste Abend an einem neuen Ort bevor, drängt er nicht schon zum übernächsten.

- **Der Verpächter kommt essen:** Am ersten Abend an einem frisch bezahlten Ort ist der zweite Gast der, dem ihr das Geld gegeben habt. Es steckt noch in seiner
  Brusttasche: an der Chilbi und in der Mensa alles, im Ochsen 60 %, auf der Hütte die Hälfte (der Rest ist verjasst), im Zug 40 %, in der Cuisine 30 %. Mit rund
  sechs Mal «Teurer!» gehört es wieder euch. Fällt er vorher um, weiss er von nichts mehr, und der Preis fängt unten an; beim dritten Mal geht er heim, samt Geld.

Preise und Verpächter: `ANZAHLUNG` und `WIRTE` in `daten.js`, Regeln: `src/gemeinsam/anzahlung.js`, der Verpächter als Gast: `feilschen.js`.

## Feilschen und Luxus

Seit Version 20 ist der Teller nicht fertig, wenn er vor dem Gast steht: Dann fängt es an. Gilt überall ausser in den Versuchen
(`regeln.feilschen`); an der Hochzeit geht es nur einmal um Geld, ganz am Schluss (4. Akt, die Rechnung). Regeln: `src/gemeinsam/feilschen.js` und `luxus.js`, Zahlen: `FEILSCHEN` und `LUXUS` in `daten.js`, Bild: `src/spiel/feilbild.js` und `luxusbild.js`.

- **Der Griff:** Der Gast greift nach dem Teller, das dauert rund drei Sekunden. Ist die Hand dort, zahlt er, was auf dem Zettel steht, und isst.
- **«Teurer!»** (E, bevor die Hand dort ist): Der Preis steigt im Schnitt auf das 1,4-Fache, einmal weniger, einmal mehr (es steht auf dem Knopf), die Hand zuckt zurück, und er greift danach etwas schneller. Jedes Mal erschrickt er
  mehr, über einen grossen Sprung mehr als über einen kleinen. Wer bis zum letzten Augenblick wartet, erschreckt ihn um ein Drittel weniger. Der Schreck verfliegt langsam.
- **Die Farbe des Zettels** sagt, wie es um den nächsten Druck steht: Weiss und Gelb halten, Orange hält fast immer (in einem von zehn Fällen nicht), und **Rot ist eine Wette**: Zwei von drei fallen um. Genauer weiss es niemand, denn wie viel
  einer erträgt, ist jedes Mal ein wenig anders. Den Steinernen sieht man nichts an, ihr Zettel ist grau («Pokergesicht»).
- **Beim ersten Mal** wartet der Gast: Wer noch nie «Teurer!» gesagt hat, bekommt eine Karte dazu, und die Hand bleibt so lange stehen.
- **«BUH!»** (`T`, dann `7`) neben einem Gast, der gerade nach dem Teller greift, ist ein anderthalbmal so grosser Schreck, und er sagt dazu Ja: Der Preis steigt, von hinten, von der Seite oder über die Durchreiche mitten ins Gesicht.
- **Zu viel:** Die Musik setzt aus, und er fällt um. Je teurer der Teller, desto weiter fliegt er und desto mehr Leute in der Schlange reisst er mit (bis sieben).
  Jeder fällt anders als der vor ihm (seit Version 24, `src/spiel/sturz.js`): steif wie ein Brett, langsam wie ein Baum, er kreiselt wie eine Münze, landet mit der Nase im Essen, greift sich an die Stirn, hängt vor Schreck
  strampelnd in der Luft, oder er saust wie ein losgelassener Ballon durch den Raum und liegt danach platt wie ein Teppich da, bis ihn jemand weckt. Alle sehen dasselbe. Wer am Tisch sitzt, kreiselt nicht, und für ein paar Franken gibt es kein Theater.
  Wer gerade daneben vor seinem Teller steht, kauft vor Schreck sofort zum doppelten Preis. Wer zuschaut, vergisst die Zeit (9 bis 22 Sekunden Geduld zurück).
- **Wecken** (E, mit Sauce, oder etwas an den Kopf werfen): Solange er liegt, vergisst er den Preis. Man sieht ihn auf dem Zettel sinken, und nach sechseinhalb Sekunden ist vom ganzen Aufschlag nichts mehr übrig. Wer schnell ist, rettet das meiste.
  Er steht auf, ist noch wacklig auf den Beinen und will meistens weiterkaufen, zu dem Preis, an den er sich erinnert. Manchmal weiss er von nichts mehr und
  fängt vorne an, manchmal meint er, er habe schon gegessen, zahlt und geht. Beim dritten Mal geht er heim. Wen acht Sekunden lang niemand weckt, der geht auch.
- **Wie viel jemand aushält,** steht nirgends. Man sieht es ihm an: Schweiss, Zittern, Herzklopfen. Den Steinernen (Gemeinderat, Abwart, Chauffeur, Uhrmacher …) sieht
  man nichts an, die Mimosen (Baron, Diva, Gräfin …) sterben schon beim ersten Mal und halten doch mehr aus als die anderen. Kinder haben 2 Franken und fallen nicht um.
- **Die Ausrede:** Fragt ein Gast nach einem Makel und die Ausrede sitzt, wird es gleich teurer («Spezialität»). Sitzt sie nicht, erschrickt er.
- **Die letzten 30 Sekunden** zählt jedes «Teurer!» doppelt beim Preis, aber nur anderthalbmal beim Schreck: Ein doppelter Druck ist weniger gefährlich als zwei einzelne.
- **Der letzte Gast** (seit Version 22, `src/gemeinsam/letzter.js`, Zahlen: `LETZTER`): Ist Feierabend und wartet höchstens noch einer aufs Bestellen oder aufs Essen, geht die Tür noch einmal auf, spätestens 40 Sekunden nach Küchenschluss. Damit es bis dahin ruhiger wird,
  kommt in der letzten Pause vor Feierabend sonst niemand mehr. Er zahlt das Doppelte, wartet länger (mal 1,4) und hält etwas mehr aus (mal 1,25). Bei ihm geht es wieder in gewöhnlichen Schritten hinauf, damit es länger spannend bleibt. Nach ihm ist Schluss. Er ist nie ein Kind.
  In der Mensa ist es der Letzte aus der Schlange, im Speisewagen, wer als Letzter zusteigt (auf der ersten Fahrt zwei Halte vor der Endstation). An der Hochzeit und in den Versuchen gibt es ihn nicht.

  **Er nimmt wirklich irgendetwas** (seit Version 24, überall ausser in der Mensa und im Speisewagen, wo jedes Gericht sein eigenes Geschirr hat): Auf seinem Zettel steht kein Gericht, sondern drei Fragezeichen, und es zählt jeder Teller, auf dem etwas liegt. Eine rohe
  Kartoffel, drei Zitronenschnitze, der Rest von vorhin: Bezahlt wird das Teuerste, was heute auf der Karte steht, und davon das Doppelte. Nur was verbrannt ist oder am Boden lag, fällt ihm noch auf.

**Der Hummer** (Hummerkiste; in der Muncler Cuisine wohnt er im Becken; am allerersten Abend wird er falsch geliefert, und wer ihn noch nie hatte, bekommt ihn einmal geliehen):
Er kommt von Hand oder geworfen auf irgendeinen Teller und frisst ihn in acht Happen leer, jeder nach einer anderen Pause (0,7 bis 3,6 Sekunden). Mit jedem Happen steigt
der Preis, bis auf das Vierfache. Solange er da sitzt, fragt niemand nach Sauce oder Farbe. Greift der Gast zu, wird er gezwickt, und der Hummer fliegt im Bogen in die
Küche zurück. Ist der Teller leer, zahlt keiner mehr, ausser er hält es für Kunst (15 %, dann das Doppelte). Danach steigt der Hummer auf den nächsten Teller um oder läuft heim.
Wer mit einem vollen Teller vor seiner Kiste steht, kann ihn auch gleich daraufsetzen und beide hinübertragen.

**Der Hummer an der Nase** (seit Version 24, `src/gemeinsam/nase.js`): Wirft man ihn einem Gast ins Gesicht, hält er sich fest, dort, wo es am meisten absteht. Knapp vier Sekunden lang schielt der Gast auf die eigene Nase, redet wie bei
Schnupfen und sieht nichts anderes mehr: Er nimmt jeden Teller, auf dem etwas liegt, und zu einem «Teurer!» sagt er Ja, ohne zu erschrecken. Dann lässt der Hummer los und krabbelt heim, und jetzt erschrickt der Gast. Wer schwache Nerven hat, geht.
Kinder wollen es noch einmal. Das geschieht jedem nur einmal je Besuch, danach prallt er ab, und die Nase bleibt rot.

**Der Trüffelhobel:** Sind mindestens 40 % eines Tellers schwarz, heisst er «mit Trüffel» und kostet das 1,4- bis 2,6-Fache, je schwärzer, desto mehr. Mit dem Hobel über dem
Herd brennt das Fett bei jeder Portion zu einem anderen Zeitpunkt.

**Die Pfeffermühle:** «Pfeffer? Sagen Sie halt.» Sie steht neben dem goldenen Wagen und ist grösser als er. Man nimmt sie, stellt sich vor einen Gast, der gerade nach dem Teller greift, und hält `E` (am Handy den grossen Knopf).

- **Mahlen:** Jede Umdrehung macht den Teller um 10 % teurer, zusammen höchstens auf das Zweieinhalbfache. Der Gast schaut zu, und seine Hand bleibt stehen; knapp eine Sekunde nach der letzten
  Umdrehung greift er dort weiter, wo er war. Er erschrickt nicht, und ein Kollege darf gleichzeitig «Teurer!» rufen.
- **Die Nase** ist die Zündschnur: Jeder niest nach 4 bis 16 Umdrehungen, Kinder nach 2 bis 6, und keiner weiss, wann. Sie wird rot und zuckt, aber bis zu zwei Umdrehungen zu früh oder zu spät.
  Dann «Ha … haaa …», und alle halten den Atem an. Mancher holt vorher schon einmal umsonst Luft («… Geht wieder.»). Den Steinernen sieht man nichts an, bei den Mimosen zuckt sie viel zu früh.
- **HATSCHI!** Alles, was auf dem Teller lag, hat im Gesicht, wer davorsteht: Er rutscht zurück und sitzt, die Mühle fliegt ihm nach, der Hummer im Bogen in die Küche. Wer gemahlen hat, bekommt es
  immer ab, ausser er ist schon davongelaufen (2,6 Meter). Die Schlange fällt um (je teurer der Teller, desto mehr), am Tisch kippen die Nachbarn vom Stuhl. Dann rufen alle im Chor «Gesundheit!»,
  und erst jetzt sagt der Gast: «Halt.» Er hat wieder Hunger und wartet auf einen neuen Teller. Das kostet keinen Stern und kein Geld aus der Kasse.
- **Ansteckend:** Der Pfeffer bleibt in der Luft. Köche im Umkreis von 2,5 Metern niesen 0,8 bis 2 Sekunden später auch, und was sie tragen, fliegt ihnen aus den Händen. Von da steckt sich noch je einer
  an, jeder höchstens einmal.
- **Zu spät:** War die Nase schon weit, niest mancher erst, wenn er bezahlt hat und mit dem Teller davongeht. Das Geld bleibt, die Schlange liegt.
- **Die Leiter-Nummer:** Getragen wird sie quer über der Schulter. Wer sich damit schnell umdreht, räumt mit beiden Enden ab, wer um ihn herum steht (bis 1,55 Meter): Kollegen und stehende Gäste, nur
  nicht den, um dessen Teller gerade gefeilscht wird. Im Blick von oben zählt nur, wer wirklich kehrtmacht. Der Kollege am Boden liest, wer sich da umgedreht hat, und hat danach fünf Sekunden Ruhe.
- **Mit dem Flambierbrenner zusammen:** Einer hält die Flamme, einer dreht, und am selben Teller zählt beides. Niest der Gast in die Flamme, brennt, wer den Brenner hält.
- **Dazu:** Man kann sie an der Durchreiche oder am Tisch anlehnen, bis der Nächste kommt, einen fertigen Teller mit ihr hinüberschieben und einen Umgefallenen mit Pfeffer wecken (danach niest er).
  Wo man die Teller an den Tisch trägt, lehnt sie am besten schon dort, bevor das Essen kommt: Der goldene Pfeil sagt, bei wem.
- Regeln: `src/gemeinsam/muehle.js`, Zahlen und Sprüche: `LUXUS.muehle` in `daten.js`, Bild: `src/spiel/muehlenbild.js`.

**Die Silberhaube** («Selber servieren», Regeln: `src/gemeinsam/haube.js`, Zahlen und Sprüche: `HAUBE` in `daten.js`, Bild: `src/spiel/haubenbild.js`): Man nimmt sie vom goldenen Wagen und trägt sie vor
einen Gast, der wartet und noch nichts hat. E, und der Koch sitzt unter der Haube auf dem Tresen (oder auf dem Tisch) und schaut durch den Spalt hinaus. Nicht bei Kindern, beim Verpächter, bei Kritikern und
am Stammtisch, und nicht, solange der Gast etwas fragt oder feilscht.

- **Neugier:** Zuerst beugt sich der Gast davor. Dann kommt alle 0,8 bis 1,7 Sekunden noch jemand, höchstens sechs: Wer ansteht oder wartet, stellt sich dazu, wer isst, reckt den Hals, und im Ochsen steht
  sogar der Stammtisch auf. Schaut drinnen schon jeder, rennen Leute von draussen herein, bis fünf davorstehen. Solange sie schauen, läuft ihre Geduld nicht.
- **Die Hand:** Nach 4,5 bis 11 Sekunden greift der Gast nach dem Knauf, jedes Mal zu einer anderen Zeit, und 1,1 Sekunden später ist er dort. Das ist die einzige Warnung.
- **«BUH!»** (E, Klick oder der grosse Knopf): Alle, die geschaut haben, fallen der Reihe nach um und lassen Kleingeld fallen. Schaut nur einer, ist es ein Viertel dessen, was ein Teller im Durchschnitt kostet,
  und für jeden weiteren Zuschauer lässt **jeder** noch ein Viertel mehr fallen: Einer bringt an der Raststätte 3 Franken, fünf bringen 80. (In der Berghütte ist es ein Fünftel, im Fünfsternhaus ein Achtel: Dort kosten die Teller am meisten.) Wer gerade daneben vor seinem Teller steht, kauft vor Schreck sofort
  zum doppelten Preis, wie beim Umfallen, ausser es ist gar niemand umgefallen. Einer treibt also nebenan den Preis hoch, der andere springt im richtigen Augenblick. Allein geht das auch: zwei Teller hinstellen,
  hochtreiben, unter die Haube. Danach stehen alle von selbst wieder auf und warten mit voller Geduld weiter, und die Haube rollt zurück auf den Wagen.
- **Aufgedeckt:** Ist die Hand am Knauf, hebt er die Haube ab («Oh. Nur Personal.»). Alle lachen, der Koch purzelt rückwärts in die Küche (1,6 Sekunden), und der Gast hat ein Fünftel weniger Geduld. Das
  kostet keinen Stern und kein Geld.
- **Jeden erwischt man nur einmal.** Beim nächsten Mal sagt er «Den kenne ich schon.», fällt nicht um und gibt nichts. Es braucht also neue Gäste. Kinder fallen nie um: Sie zählen als Zuschauer, klatschen und
  rufen «Nochmal!».
- **Leise wieder hinausklettern** (Esc) darf man jederzeit. Wer umgerannt oder gepackt wird, ist auch draussen. Bleibt die Haube irgendwo liegen, rollt sie nach 20 Sekunden von selbst heim.
- **Was es bringt** (mit Blechköchen gemessen, die frech feilschen): Wer wartet, bis vier oder fünf schauen, nimmt in dieser Zeit im Mittel das Anderthalbfache dessen ein, was freches Feilschen in derselben Zeit bringt (je nach Ort das 1,1- bis 2,1-Fache), und
  die ganze Schicht bringt meistens 15 bis 35 % mehr. Wer immer sofort springt, verdient weniger als beim Feilschen. Wer bis zum letzten Augenblick wartet, wird jedes fünfte bis achte Mal aufgedeckt und hat am Schluss
  etwa gleich viel wie jemand, der bei vieren springt.

**Das Eckbild** (seit Version 21, `src/spiel/eckbild.js`): Kippt ein Gast um, während man am Herd steht, woanders hinschaut oder ein Minispiel spielt, sieht man es im selben Augenblick wie alle andern,
in einem kleinen Bild unter der Uhr. Ebenso, wenn einer gleich etwas nach jemandem wirft, und im Blick von oben immer, wenn der Gast hinter der Wand der Durchreiche steht (liegt sie rechts im Bild, kommt das kleine Bild nach links). Um ein paar Franken (unter einem Zehntel des Teuersten, was dieser Ort hergibt) bleibt es weg, auf schwachen Geräten auch.

**Unsere Kundschaft** (seit Version 21, `src/spiel/kundschaft.js`): Wer beim Feilschen umfällt, wird dabei fotografiert. Das Bild hängt danach in der Lagerhalle hinter der Theke, das ganze Album öffnet `K`. Gesammelt
wird im eigenen Browser, 56 Leute an acht Orten; Kinder, das Brautpaar und der Stammtisch fallen nie um. Klebt am Preiszettel eine kleine Kamera, fehlt dieser Gast noch. Fällt jemand ein zweites Mal um und war es
teurer, ersetzt das neue Bild das alte.

**Der Flambierbrenner** (Regeln: `src/gemeinsam/brenner.js`, Zahlen und Sprüche: `BRENNER` in `daten.js`, Bild: `src/spiel/brennerbild.js` und `flammen.js`) hängt links am goldenen Wagen, und es gibt genau einen.
Mit ihm in der Hand vor den Teller eines Gasts oder vor einen fertigen am Pass, und E gedrückt halten (am Handy den grossen Knopf). Der Teller heisst jetzt «…, flambiert» und wird fliessend teurer,
zuerst langsam, dann immer schneller, bis zum Doppelten nach 7 Sekunden Flamme. Solange sie brennt, schaut der Gast gebannt zu: Seine Hand bleibt stehen, er erschrickt nicht, und «Teurer!» wirkt erst danach wieder.
Die Flamme folgt dem Blick: Mit gedrückter Taste streicht man von einem Teller zum nächsten, und wer wegschaut, dem geht sie aus. Am Pass, wo noch kein Preis steht, zeigt ein grosses Schild über der Flamme, wie viel teurer es schon ist («× 1.5»).
War etwas verbrannt, gilt es nun als flambiert. Dem Hummer wird es nach gut einer Sekunde zu heiss: Er springt vom Teller und rennt heim. Wer beides will, flambiert also zuerst und setzt ihn danach darauf: Das wird miteinander malgenommen.

- **Die Lunte:** Nach 2 bis 8 Sekunden Flamme springt sie über, auf die Mütze des nächsten Kollegen im Umkreis von 2,4 m, sonst auf die eigene. Gezählt wird über alle Teller zusammen, loslassen
  hilft also nichts. Kurz vorher hustet der Brenner. Aber er hustet auch sonst. Was der Teller schon wert ist, bleibt.
- **Wer brennt,** merkt es als Letzter: Eine Sekunde lang hat er nur ein Flämmchen auf der Mütze und keine Ahnung («Sie haben da was.»). Dann rennt er 1,4-mal so schnell und kann nicht stehen bleiben, nur lenken.
  Er greift nach nichts mehr. Aber den Teller, den er gerade trägt, bringt er noch hin: E halten und am richtigen Gast vorbeirennen (am Handy genügt das Rennen). Der Teller wird dabei mitflambiert: Koch brennt, Suppe pünktlich.
- **Aus** geht es nach sechs Sekunden von selbst, sofort an der Spüle (mit einem Teller in der Hand muss er ganz nahe heran), in einer Pfütze (danach ist der Boden trocken) und mit Schaum aus dem Löscher. Oder er gibt das Feuer weiter: Ab zweieinhalb Sekunden brennt, wen er
  berührt. Danach raucht die Mütze, das Gesicht ist eine halbe Minute lang russig, und 14 Sekunden nach dem Anzünden kann er wieder Feuer fangen.
- **Das Publikum:** Wer einen brennenden Koch sieht, im selben Raum oder durch die Durchreiche, klatscht, hat wieder etwas mehr Geduld (14 Sekunden) und wirft beim ersten Mal einen Batzen (30 % von dem, was sein Gericht kostet).
- Küche, Essen und Gäste fangen davon nie Feuer, und es kostet nie einen Stern.

**Der Feuerlöscher spritzt** («Schaum marsch!», Regeln: `src/gemeinsam/loescher.js` und `schaum.js`, Zahlen und Sprüche: `LOESCHER` in `daten.js`, Bild: `src/spiel/loescherbild.js`). Er hängt an jedem Ort an der Wand und kostet nichts.
Mit ihm in der Hand E gedrückt halten (am Handy den grossen Knopf): ein dicker Strahl, 3,4 m weit, in der Ich-Sicht dorthin, wo das Fadenkreuz hinzeigt, von oben dorthin, wohin der Koch schaut. Wer nur kurz tippt, bekommt trotzdem einen ganzen Spritzer. Er schiebt einen langsam zurück.
Der Tank reicht für 6 Sekunden (Zeiger am Löscher, weisser Balken am Knopf), an der Wand ist er nach 12 Sekunden wieder voll. Leer macht er nur noch «pfff», aber für ein Feuer und für jeden, der brennt, reicht er immer.

- **Feuer** geht aus, auch aus der Entfernung. **Ein Kollege** hat nach einer Viertelsekunde Schaum vor den Augen (wie beim Streich mit `Q`) und wird weggeschoben. Am Schneidebrett bleibt er stehen und schneidet blind weiter. Danach hat er 14 Sekunden Ruhe: So lange schiebt ihn der Strahl nur noch.
- **Ein Gast** sieht 6 Sekunden lang nichts und tastet in der Luft. Das kostet je Gast einmal einen halben Stern. Bekommt er so seinen Teller, nimmt er, was da ist («Fluffig.»), und fragt nach nichts. Was er nicht sieht, stört ihn nicht, aber Rohes knackt, und was fehlt, fehlt («Fluffig. Und es knackt.»): Beides zählt beim Preis und bei den Sternen wie sonst. Einen leeren Teller merkt er sofort.
- **Steht er schon vor dem Teller,** tastet seine Hand daneben, und **er sieht den Zettel nicht:** Jedes «Teurer!» treibt den Preis hoch, ohne dass er erschrickt («Zum Glück betrifft es mich nicht.»). Dann rutscht der Schaum herunter, zwei Augen gehen auf, sie schauen
  auf den Zettel, und der ganze Schreck kommt auf einmal, aber nur gut halb so gross, wie wenn er jedes Mal zugehört hätte. **Die Farbe des Zettels gilt auch jetzt:** Wer bei Rot aufhört, dem hält fast jeder stand («Fünfunddreissig?! … Na gut.»), wer bei Rot noch einmal ruft, haut drei von vier um.
  Meistens sind vier Rufe gerade richtig, fünf hält gut jeder dritte aus, sieben keiner. Wer es aushält, ist danach halbwegs gefasst, und es lässt sich weiter feilschen. Wer umfällt, vergisst den Preis, noch bevor man ihn wecken kann (der Zettel rennt in einer Sekunde ganz hinunter): Er hält ihn für einen bösen Traum, und es fängt unten wieder an. Nur die Knie zittern ihm noch. Wer am Herd oder in einem Minispiel steht, sieht den Augenblick im kleinen Bild unter der Uhr.
- **Nur einmal:** Beim zweiten Mal hält er die Hände vors Gesicht («Ich bin schon rasiert!»), danach wirkt es nicht mehr. Kinder bekommen einen Bart, wollen es nochmal und kosten keinen Stern. Der Verpächter findet, die Pacht werde immer teurer, und hat auch blind nicht mehr dabei als eure Anzahlung.
  Der Kondukteur sieht nichts, also ist alles in Ordnung. An der Hochzeit trifft es jeden Gast, im vierten Akt auch die Brautmutter: Dann rattert der Drucker, und sie liest danach den ganzen Streifen auf einmal.
- **Schaum auf dem Teller** (am Pass, am Tisch, in der Hand des Kollegen): In knapp zwei Sekunden wächst ein Schaumberg, in 16 fällt er wieder zusammen. Er **verdeckt wirklich**, was darunter liegt: Der Gast sieht nur, was herausschaut. Kommt etwas Schwarzes zum Vorschein, während er noch davorsteht,
  will er es doch noch wissen (je Gast einmal). Verschwindet unter dem Schaum, wonach er eben fragt, hat er es sich wohl eingebildet. Ein ordentlicher Klecks (0,3 bis 0,8 voll) macht den Teller 15 % teurer («mit Schaum»), im Finale 30 % («Espuma!»). Sieht er vor lauter Schaum kein Essen mehr,
  ist das ein Makel für sich («Haben Sie mir eine Wolke serviert?»). Schaum ersetzt nichts: Ohne Ketchup fehlt der Ketchup. Auf Tablett, Goldtablett, Torte und ins Caquelon geht keiner.
  Richtet gerade jemand an, landet der Schaum vor dessen Nase auf dem Teller, und in vier Sekunden ist er weggewischt.
- **Welches Ziel?** In der Ich-Sicht entscheidet das Fadenkreuz: Gesicht oder Teller. Von oben und am Handy trifft es zuerst den Gast, der schon vor seinem Teller steht, und sobald er nichts mehr sieht, den Teller. Wartet nur ein Teller, trifft es den.
- **Allein** steht «Teurer!» auf der Taste, die auf dem Preiszettel steht (F). Am Pass schiebt man den fertigen Teller mit dem Löscher in der Hand hinüber, und am Tisch lässt er sich abstellen («Löscher hier abstellen»).
- Schaum löscht auch die Flamme auf dem Teller, der Hummer schüttelt sich darin, und wer umgefallen ist, wacht davon auf. Unter die Silberhaube kommt keiner. In den Versuchen bleibt es bei Feuer, Kollegen und dem Gast in der Küche.
- **Was es bringt** (mit Blechköchen gemessen, je Gast, gegen freches Feilschen): stur vier Mal rufen 21 % mehr (je nach Ort 14 bis 29), auf die Farbe schauen und bei Rot aufhören 39 % mehr (33 bis 43), bei Rot noch einmal rufen 10 % weniger, sieben Mal rufen 39 % weniger. Dafür kostet es Wege und Sterne:
  Über die ganze Schicht bringt es an der Raststätte, wo alles nah beieinander ist, rund ein Viertel mehr, im Ochsen wenig, und im Finale bleibt sogar weniger übrig, weil unterdessen niemand mit den andern feilscht.

In der Zeitung steht der **teuerste Teller** der Schicht mit Bild, und der Browser merkt sich den Rekord.

## Die Lagerhalle

Hier wartet die Mannschaft vor jeder Schicht, allein und mit Freunden (Regeln: `src/gemeinsam/lager.js`, Zahlen: `LAGER` in
`src/gemeinsam/orte/lager.js`, Konzept: `docs/LAGERHALLE.md`). Man bewegt sich wie in der Küche: laufen, packen, werfen, plagen.

- **Kaufen:** am Fach eines Geräts oder an der roten Theke, aus der gemeinsamen Kasse. Zwei Fächer liegen übereinander: Wer hinunterschaut,
  meint das untere. Siebzehn Fächer haben einen Namen, zehn davon gibt es schon zu kaufen. Die Pfeffermühle passt in keines und lehnt in der Ecke am Regal.
- **Laden:** ein Gerät nehmen und auf den gelben Wagen vor dem Tor stellen, **drei Plätze**, egal, wohin es geht. Ist der Platz besetzt, tauscht man.
  Geworfen gilt auch: Was auf dem Wagen oder im Lieferwagen landet, ist geladen. Ein Kollege mit freien Händen fängt es, den Geschirrspüler
  fängt niemand. Kaputt geht nichts, aber der Saucenspender spuckt, wenn er zu Boden fällt.
- **Was passt,** hängt vom nächsten Einsatz ab (`regeln.laden` des Orts): Hummerkiste, Trüffelhobel, Pfeffermühle und Silberhaube überall ausser an der Hochzeit und im Speisewagen (in der
  Mensa ohne den Hobel), der Flambierbrenner überall, wo es auch den Hobel gibt, an der Raststätte dazu Küchenwecker und Saucenspender, an Chilbi, Ochsen und Berghütte der Küchenwecker, im Finale alle ausser Kiste und Haube (dort wohnt der Hummer im Becken).
- **Vorgeladen:** Beim Ankommen steht auf dem Wagen, was zuletzt mitkam, soweit es in die nächste Küche passt.
- **Zurückholen:** Was auf dem Wagen steht oder irgendwo am Boden liegt, holt man an seinem Fach zurück. Nur was ein Kollege in den Händen
  hat oder was gerade fliegt, bekommt man so nicht.
- **Die Ladeliste** (Taste `L`, Knopf links oben oder die Theke) kann dasselbe ohne Laufen: kaufen, mitnehmen, zurücklegen.
- **Die Einsatztafel** zeigt acht Postkarten. Was euch gehört, trägt den Stempel «Gehört uns». Am Rest klebt der Zettel des Verpächters mit dem Preis, und an der
  Tafel in der Halle hängt ein Preisschild. Wer einen Einsatz wählt oder einen Ort anzahlt, ändert ihn für alle, und wer schon bereit war, muss neu zusagen.
- **Losfahren:** Wer auf der Rampe oder im Lieferwagen steht (auch liegend oder getragen), ist bereit, ebenso wer «Ich bin bereit» drückt
  (Eingabetaste). Sind es alle, zählt es **drei Sekunden** herunter. Steigt einer aus, steht der Wagen wieder. Reisst jemandem
  die Verbindung ab, wartet der Wagen **10 Sekunden** auf ihn, dann fährt er ohne ihn. Holt
  jemandes Browser den nächsten Ort noch, wartet er höchstens **20 Sekunden**. Allein geht es mit «Schicht starten» sofort los. Was jemand im Lieferwagen noch in den Händen hält, kommt mit, solange Platz ist. Was am Boden liegt, bleibt hier.

## Sonderwünsche

Ab Abend 2 will fast jeder zweite Gast etwas dazu (45 %, dann 55 %, ab Abend 4 60 %; der Kritiker nie). Der Wunsch steht rot auf dem Zettel,
und beim Anrichten zeigt die Zeile oben, wie weit man ist.

| Wunsch | erfüllt, wenn |
|---|---|
| Hoch gestapelt | der Turm hoch genug ist: Steak Muncler 18 cm, Salade 19, Steak Royal 14, Poêlée 19, Tartare 14.5 (Riesengemüse ×1.35) |
| Ein lachendes Gesicht | Augen und Mund liegen (Sauce, Petersilie oder Gemüse) |
| Herz oder Monogramm aus Sauce | drei Viertel der goldenen Punkte bedeckt sind und daneben noch Teller zu sehen ist |

Was gemalt wird (Gesicht, Herz, Monogramm), darf in jede der vier Richtungen zeigen: Der Teller ist rund. Die Vorlage steht so, wie der
erste Koch am Teller stand, und bleibt für alle dort.
| Nichts darf sich berühren | zwischen allen Stücken Luft ist |
| Ganz viel Petersilie | neun Zweige darauf liegen (der «Petersilien-Wald» zählt dann nicht als Makel) |
| Es muss schwimmen / OHNE Sauce | 42 % des Tellers voll Sauce sind / kein Tropfen darauf ist |
| Alles ganz klein | doppelt so viele Stücke, keines zu gross |

Am zweiten Abend gibt es nur die leichten (Gesicht, Petersilie, schwimmen, ohne Sauce). Erfüllt: Note +1 und 14 Franken Trinkgeld.
Vergessen: ein Makel mit 2 Punkten Abzug, aus dem man sich wie immer mit einem feinen Namen herausreden kann.

## Zeitung und Titel

Am Schluss steht in der Zeitung, wie der Abend lief, mit Fotos aller Teller. Zuoberst das frechste Paar: «Bestellt» und «Bekommen». Jeder Koch bekommt **einen eigenen Titel** für das, was er
mehr als üblich getan hat («Saucenbaron: 4 Liter Sauce vergossen», «Die Abrissbirne», «Plagegeist», «Sommelier», «Der Brandstifter»). Es gibt über 30, und jeder Browser sammelt
die eigenen. Dazu steht da, was morgen neu ist, was in der Kasse liegt und welches Gerät dafür zu haben
ist. Dazu rechnet sie vor, was bis zum nächsten Ort noch fehlt. Von der Zeitung geht es zurück in die Lagerhalle, dort hängt schon der nächste Einsatz.
Oben steht, was man einander zeigt: die Titel, der teuerste Teller, die Kasse, die Fotos. Die blossen Zahlen kommen zuunterst, und solange es weiter unten noch etwas gibt, zeigt ein Pfeil dorthin.

## Wege und Knöpfe

Laufen (WASD, Pfeile oder Daumen), `E` die naheliegende Aktion, `F` die zweite, `Q` packen, werfen und plagen, `Leertaste` Anlauf,
`T` rufen (sieben Rufe, der letzte ist «BUH!»), `Esc` Menü. Der goldene Pfeil zeigt, was gerade am meisten hilft. Er ist nur ein Vorschlag und lässt sich ausschalten.
Zu mehreren teilt er die Arbeit auf. Wer sechs Sekunden lang nichts tut (`RUHT`), zählt dabei nicht mit: Dann zeigt er den anderen auch, was sonst an dieser Station bliebe.

**Ich-Sicht** (Vorgabe; `V` oder das Menü schaltet zum Blick von oben und zurück): Die Maus dreht den Blick, man läuft mit WASD dorthin,
wohin man schaut, die Pfeiltasten links und rechts drehen ebenfalls. Linke Maustaste = `E`, rechte = `Q`. **Die Taste gehört dem, was unter dem Fadenkreuz liegt**
(`src/gemeinsam/blick.js`), nicht dem, was am nächsten steht. Was man genau anschaut, erreicht man aus 1,9 m, auch einen Kollegen; ist es etwas weiter weg, steht da «Noch einen Schritt näher». Geht es gerade nicht, steht unter dem Fadenkreuz, warum («Ada schneidet hier», «Beide Hände voll»). Ist nur ein Streich möglich, tut ihn auch `E`. Wer die Taste schon hält, wenn er ankommt, hat gedrückt.
Auf dem Handy läuft der linke Daumen und der rechte wischt den Blick. Wer hinfällt, sieht die Küche schief vom Boden; wer getragen oder
geworfen wird, schaut von dort, wo er gerade ist. Man sieht die eigenen Hände und was sie halten. Die andern sehen am Kopf, wohin man
schaut (hoch, hinunter, zur Seite). Ein Minispiel zeigt die Arbeitsfläche von der Seite, an der man gerade steht.
Steht ein Kollege zwischen einem und dem Gast, mit dem man feilscht, geht er in diesem Bild in die Knie: Das Gesicht des Gasts bleibt frei.
Beim Feilschen steht auf dem Preis nichts anderes: Alle übrigen Knöpfe sind darunter, höchstens zwei.

Man trägt immer **ein** Ding: Stücke, einen Teller, Löscher, Mopp, eine Flasche Wein, den Hummer, den Flambierbrenner oder einen Kollegen.

## Handgriffe

**Gekocht wird von Hand.** Schneiden, braten, rühren, schöpfen, anrichten und abwaschen sind Minispiele mit Physik, an jedem Ort und jedes Mal. Einen Knopf, der eines davon
überspringt, gibt es nicht. Abgekürzt ist nur, was sonst Lauferei wäre (Regeln: `src/gemeinsam/flink.js`, Zahlen: `FLINK`, `GRIFF` und `ZUTATEN.hand` in `daten.js`).

| Wo | Was `E` tut |
|---|---|
| Vorrat | zwei Stück auf einmal, `F` nimmt nur eines. «Zurücklegen» geht, solange alles ganz ist |
| Brett | hinlegen und gleich schneiden. Beide liegen nebeneinander, und ein Schnitt geht durch alles, was die Klinge kreuzt: So schneidet man einmal für zwei Teller. Danach nimmt man eine Portion, oder zwei, wenn sie im Korb oder Topf Platz haben |
| Pfanne, Rost | «In die Pfanne», soweit es nebeneinander Platz hat. Eier und Rösti legt man hinein und ist gleich mit beiden Händen dabei. Gewendet wird von Hand |
| Topf | «In den Topf». Umrühren und salzen macht man von Hand; ist er voll, sagt der Pfeil, was heraus muss |
| Gerät oder Brett, mit einem Teller in der Hand | **genau eine Portion** für die Bestellung, zu der dieser Teller am besten passt, sonst für ein Gericht auf der Karte. `F`: alles auf den Teller. Mit leeren Händen kommt der Teller vom Stapel gleich mit |
| Pass | den Teller hinstellen und gleich anrichten. Fehlt nichts mehr, reicht `E` ihn hinüber |
| Spüle | «In die Spüle», dann abwaschen, einen nach dem andern. Was am Boden lag, wäscht man ebenso und hat es danach wieder in der Hand |

Vom Vorrat bis zum Gast sind das sechs bis acht Druck auf `E` und zwei bis vier Minispiele.

- **Was daneben steht, kommt mit:** Liegt die Beilage fertig im Gerät nebenan (bis 1.65 m), nimmt ein Druck beides auf den Teller («Schnitzel und Pommes auf den Teller»).
  Tische bis 2.2 m nebeneinander räumt man zusammen ab, und wer schon Geschirr trägt, nimmt jeden weiteren Tisch im Vorbeigehen mit (höchstens vier Teller).
  Zitronenschnitz, Bürli und Brötli hüpfen im Vorbeigehen auf den Teller, dem sie fehlen.
- **Warm halten:** Nimmt jemand eine Portion heraus, geht die Platte aus, sobald der Rest gar ist. Kommt Neues dazu, rückt das Fertige an den Rand. Was noch niemand angerührt
  hat, brät weiter und wird schwarz.
- **Doppelklick:** Zweimal schnell am selben Ort zählt einmal. Wer während eines Handgriffs schon am nächsten Ort drückt, kommt gleich danach dran.
- **Im Weg:** Reste in einer Pfanne, Gemüse in der Spüle, volle Bretter, Teller auf dem vollen Pass, die niemand mehr will: Der goldene Pfeil zeigt darauf, bevor jemand davorsteht und nicht weiterkommt.

## Minispiele

Das ist die Arbeit, und das ist der Spass. Es gibt sie an jedem Ort, und kein Knopf nimmt sie einem ab.

- **Schneiden:** Das Messer folgt der Maus oder dem Finger. Ein Zug ist ein Schnitt, genau dort, wo man zieht. Stücke kullern
  weg und rutschen auch neben das Brett, aber nur so weit, wie man sie sieht und mit der Klinge noch hinkommt. Die Klinge steht steil nach unten dicht über dem, was darunter liegt: Wo sie schwebt, wird
  geschnitten (seit Version 15 ohne gestrichelte Linie). Der Griff zeigt immer zu einem hin, von welcher Seite man auch ans Brett tritt.
  Wer mit voller Wucht zuhaut («ZACK!»), dem springt manchmal ein Stück davon (22 %, sobald fünf Stücke daliegen, `SPRUNG`): am ehesten einem Kollegen an den Kopf, sonst in eine
  Pfanne, einen Topf, den Abfalleimer oder auf den Boden. Wer beide Hände frei hat, fängt es.
  Sind nur noch ein bis drei Stücke zu dick für das Gericht, tragen sie ein Schild: «zu gross» (seit Version 24).
- **Hochwerfen und in der Luft schneiden** (seit Version 25, Zahlen: `LUFT`): Trifft ein schneller Strich nichts als Holz (ab 2,2 m/s, das ist ein kräftiges Wischen), springt alles auf dem Brett hoch. Wer es darauf anlegt, hält die
  Leertaste oder den Knopf «Hochwerfen» und lässt los: Nach 0,7 s ist der Balken voll. Kurz angetippt ist die Leertaste ein gewöhnlicher Schnitt.
  Über dem Brett vergeht die Zeit dann nur noch 0,28-mal so schnell, und jeder Strich teilt, was er im Bild kreuzt, schräg, von unten, hin und her. Ein blosser Klick genügt auch. Mit jedem Strich, der trifft, wird die Zeit etwas schneller
  (bis 0,7), und jeder Schnitt stösst die Hälften weiter auseinander als der letzte. Wer 0,55 s nichts tut, dem fällt alles wieder aufs Brett (in den ersten zwei Würfen bleibt mehr Zeit).
  **Wer nicht schneidet, verliert nie etwas.** Nach dem ersten Treffer kann etwas über den Rand segeln: bei drei bis vier Strichen in jedem vierten Wurf, bei acht in jedem zweiten, höchstens zwei Stücke, zu mehreren drei. Es fliegt in die Richtung
  weiter, in die es flog, mit etwas Zielhilfe: ins eigene Gesicht (dann springt vor Schreck alles noch einmal hoch), einem Kollegen an den Kopf (zwei von drei; mit freien Händen fängt er es, wer einen Schritt zur Seite macht, dem geht es am Ohr vorbei),
  in Pfanne, Topf, Kübel oder auf das andere Brett, sonst auf den Boden. Dort kommt alles im Umkreis von 0,7 m zu einem Haufen zusammen. Gäste trifft es nie, und es kostet keine Sterne.
  Steht gleich neben dem Brett eine Wand (Speisewagen, Chilbi), prallt dort alles ab. Wer mitten im Flug aufhört oder weggerissen wird, verliert auch nichts: Es fällt aufs Brett.
  Wer schneidet, sieht im kleinen Bild unter der Uhr, wen es trifft («Ada: Platsch!»), wer es fängt oder ob es danebenging. Wer am Brett erschreckt («BUH!») oder getroffen wird, dem fliegt ebenfalls alles hoch, und wirft einer daneben mit aller Kraft, hüpft es auch bei einem selbst.
  Es ist nie nötig und bringt nichts ein: Ein Strich in der Luft teilt ein bis zwei Stücke, einer auf dem Brett oft mehr.
- **«Hepp!»** (seit Version 26, `src/gemeinsam/hepp.js`, Zahlen: `LUFT.hepp`): Wer eine ganze, saubere, rohe Zutat trägt und zu einem Kollegen schaut, der gerade schneidet, wirft sie ihm zu («Q: Ada zuwerfen: Hepp!», am Handy der Knopf «Hepp!»).
  Er ruft es laut, und sie segelt im Bogen übers Brett. Dort hat der andere ein bis zwei Sekunden: Zerschneidet er sie in der Luft, fallen die Hälften aufs Brett, beide lesen «Und hopp!», und er ruft «Noch eine!».
  Verpasst er sie, hat er sie im Gesicht («Volltreffer!», ein Fleck, und auf dem Brett springt alles hoch). Von hinten trifft sie zuerst seinen Hinterkopf, auch danach lässt sie sich noch zerschneiden. **Auf dem Brett liegt sie am Schluss so oder so.**
  Es kostet nichts, bringt nichts ein und ist nie nötig. Zwei Stück auf einmal gehen auch. Halbes, Schmutziges und Teller treffen ihn wie immer auf die Jacke, und auf ein volles Brett passt nichts mehr. In den Versuchen ist es aus.
- **Braten:** Klicken oder tippen wendet ein Stück, Ziehen schiebt es, Schwenken wirft alles hoch (auch daneben). Hitze klein, mittel, gross.
  Die Unterseite sieht man nicht, darum zeigt ein Rand, was zu tun ist: **golden = wenden, rot = gleich schwarz, grün = gar.** Ist alles
  gar, heisst der Knopf «Herausnehmen», und man hat die Stücke gleich in der Hand. Vorher heisst er «Kurz weg – brät weiter».
  Wenden klappt fast immer (95 bis 100 %): Der Wurf wird vorausgerechnet, bis eine hellere Seite unten liegt. Schwenken bleibt Glückssache.
- **Viel zu fest schwenken: «Gruss aus der Küche»** (seit Version 27, `src/gemeinsam/gruss.js`, Zahlen: `GRUSS`): Nach 0,9 s ist der Balken voll, und bis dahin ist alles wie immer. Wer trotzdem weiterhält, sieht ihn über den Rand laufen
  («Das reicht!», «Zu fest!», «Du willst es so.», 0,75 s bis zum Anschlag). Lässt er dann los, fliegt alles bis zum Dunstabzug hinauf, die Kamera fährt mit zurück, und oben wird es einen Augenblick lang ganz langsam.
  Der Abzug schluckt 20 bis 45 % der Stücke, höchstens vier. Der Rest prallt ab und kommt wieder herunter: Man fährt mit der Pfanne darunter («Auffangen!», Maus nach links und rechts, ohne zu drücken, am Handy ziehen). Was danebengeht, liegt am Boden.
  Knapp über dem vollen Balken reicht es noch nicht bis hinauf.
  Dann poltert es 1,7 bis 3,2 s durchs Rohr und über die Decke. Alle Köpfe gehen mit, nur einer merkt nichts. Wer ihn gerade nicht sieht, sieht ihn im kleinen Bild unter der Uhr («Frau Hurtig ahnt nichts»). Es wird still, und dann fällt es ihm auf den Kopf und bleibt liegen.
  **Gar:** «Oh! Ein Gruss aus der Küche!» Er isst es und wartet danach geduldiger (30 %). **Roh oder schwarz:** «Annahme verweigert!» Er wirft es dem zurück, der geschwenkt hat, wo immer der gerade steht.
  Manche (22 %) behalten es einfach auf. Der Nachbar spricht sie darauf an, und sie gehen damit nach Hause. Das steht dann in der Zeitung.
  Es kommt nicht jedes Mal beim Gast heraus: 26 % klemmen im Rohr, 16 % kommen beim Abzug wieder herunter, dem ins Gesicht, der davorsteht. (Bis zum ersten Treffer einer Schicht trifft es immer einen Gast, sofern einer da ist.)
  Klemmen drei bis sechs, oder kippt drüben jemand um, oder ruft jemand «BUH!», oder spätestens nach 80 s **hustet der Abzug:** Er rattert 1,6 s, und dann kommt alles auf einmal. Jeder Gast bekommt eines, der Rest fällt in der Küche herunter, und wer am Herd steht, ist schwarz wie ein Kaminfeger.
  An der Chilbi und in der Berghütte hängt kein Abzug, dort steht über dem Herd die Dachluke offen: Es rollt übers Dach und springt vom Rand. Mensa, Hochzeit und Speisewagen haben keine Pfanne. Es ist nie nötig, kostet keinen Stern, und in den Versuchen ist es aus.
- **Kochen:** umrühren und salzen, am Schluss ebenfalls «Herausnehmen». 34 s ohne Umrühren (bei mittlerer Hitze), dann kocht der Topf über und macht eine Pfütze.
- **Anrichten:** Stücke verschieben und drehen, Sauce giessen, Petersilie und Salz streuen. «Blick des Gastes» (gedrückt halten, oder antippen: dann zwei Sekunden) zeigt, was er gleich sieht, und daneben das Bild von der Karte, mit dem er es vergleicht. Fertig ist der Teller erst mit «Anrichten fertig» (oder Enter). `Esc`, `E` oder «Zurück»: Man tritt nur zurück, und alles bleibt liegen.
  Mit dem Saucenspender (gekauft) gibt es ein fünftes Werkzeug: ein Druck, eine Portion. Nach neunzig Klecksen auf demselben Teller kommt aus der Flasche nur noch ein Geräusch.
  Liegt alles auf dem Teller, was bestellt ist, gilt er auch ohne dieses Minispiel als angerichtet.
  Oben steht, was ihm noch auffallen würde. **Das kostet hier noch nichts**, es zählt erst am Tisch.
- **Abwaschen:** schrubben, bis der Teller quietscht. Dreckige Stücke kann man dort auch abspülen. Wäscht schon jemand, stellt man ihm sein Geschirr dazu.
- **Einschenken** (am Tisch, siehe «Wein»): Die Flasche folgt der Maus oder dem Finger, Halten kippt sie. Ein dünner Strahl fällt fast
  senkrecht, ein kräftiger schiesst über das Glas hinaus, und eine volle Flasche läuft früher als eine fast leere.

Was jemand geschnitten, gebraten oder angerichtet hat, bleibt genau so liegen, und alle arbeiten damit weiter. Fertiges aus der Hand kann man
am Tellerstapel direkt auf einen Teller legen.

### Garen

- Zeit bis durch = 6400 × Dicke² (Dicke in Metern). Doppelt so dick heisst viermal so lange. Dicke ist `3 × Volumen / Oberfläche`.
- Jede von sechs Seiten bräunt einzeln, dünne Stücke schneller. Grosse Hitze macht schneller braun als durch.
- Am Pfannenrand ist es kühler, und was auf anderen Stücken liegt, bekommt kaum Hitze.

| Wert | unter / ab | heisst |
|---|---|---|
| Garung | < 0.62 | innen roh |
| Garung | > 2.3 | Steak zäh, Gekochtes matschig |
| Bräune | > 1.65 | verbrannt |
| Bräune | > 2.35 | **die Pfanne qualmt**, bald brennt sie |

Was schon dunkel ist, wird langsamer schwarz: ab 1.1 noch mit 60 % Tempo, ab 1.65 mit 35 %. Kartoffel, Karotte und Zwiebel bräunen mit
60 % Tempo, Steak mit 90 %. Allein bräunt alles nur mit 75 %, zu zweit mit 90 % Tempo, bis es schwarz ist.

| Ohne Wenden, allein | golden | schwarz | innen gar | es brennt |
|---|---|---|---|---|
| Kartoffelviertel, kleine Hitze | 21 s | 70 s | 19 s | 145 s |
| Kartoffelviertel, mittlere Hitze | 10 s | 35 s | 14 s | 72 s |
| Kartoffelviertel, grosse Hitze | 6 s | 20 s | 11 s | 41 s |
| Steak, mittlere Hitze | 8 s | 27 s | 14 s | 67 s |

Zu viert geht es rund ein Viertel schneller (Kartoffel schwarz nach 26 s, Steak nach 20 s).

### Feuer

Erst qualmt es: Warnzeichen über der Pfanne (im Saal über der Schwingtür), Meldung, der Rauchmelder piepst einzeln. Wer dann nichts tut,
hat ein Feuer. Allein hat man für alles am meisten Zeit:

| Köche | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Sekunden Qualm, bis es brennt (mittlere Hitze; gross: gut halb so lang) | 22 | 14 | 11 | 10 |
| Sekunden, bis das Feuer auf die Nachbarplatte springt | 32 | 20 | 15 | 13 |

Ein vergessenes Steak brennt damit bei mittlerer Hitze nach rund 67 s (allein) bis 48 s (zu viert), bei grosser nach 38 bis 27 s.
Löschen: Löscher neben der Schwingtür holen und Knopf halten, auch aus zwei Metern Entfernung. Dafür reicht sein Tank immer. Wer gerade etwas trägt, kann am Löscher alles fallen lassen und ihn mit demselben Druck nehmen. Zurückhängen lässt er sich erst, wenn nichts mehr brennt. Oder einen Kollegen darüberwerfen, das geht auch.
**Gelöscht ist gelöscht:** Die Platte ist danach aus, und das Verkohlte fängt nicht von selbst wieder an. Sie geht wieder an, sobald man
etwas Neues hineinlegt oder weiterbrät.

## Der Gast

Beim Servieren schaut er den Teller an. `sicht.js` schickt dafür von seinem Platz Strahlen auf den Teller: **Was er nicht sieht,
gibt es nicht.** Aus jedem Makel wird ein Abzug von der Note (Start 10):

| Makel | Abzug | Makel | Abzug |
|---|---|---|---|
| verbrannt, innen roh, vom Boden, fehlt, nicht bestellt, versalzen | 3 | ohne Salz, ertränkt in Sauce, ohne Sauce | 1.5 |
| verkocht, zäh, riesengross, Sonderwunsch vergessen | 2 | Petersilien-Wald | 1 |

- Fällt ihm etwas auf, vergleicht er zuerst mit dem Bild auf der Karte («Die Speisekarte» gleich hier darunter). Dann fragt er den, der serviert hat. Drei feine Namen stehen zur Wahl, einer passt («Röstung Vésuve» für
  verbrannt). Richtig: nur noch 0.5 Abzug. Falsch: 1 Punkt zusätzlich weg. Zeit: 10 s.
- **«Das war Ada!»** (seit Version 21, ab zwei Köchen, überall ausser an der Hochzeit und in den Versuchen; Regeln: `src/gemeinsam/schuld.js`, Zahlen: `SCHULD` in `daten.js`): die vierte
  Antwort. Sie zeigt auf den, der den Teller gemacht hat, sonst auf den, der bisher am wenigsten schuld war. Der Gast holt aus (0.9 s), nimmt das Stück vom Teller und wirft es nach ihm, durch
  die Durchreiche oder durch die Schwingtür. Er ist versöhnt (nur noch 0.5 Abzug), und das Feilschen geht weiter. Wen es trifft, der fällt um und verliert, was er trägt; wer gerade ein Minispiel spielt, hat es nur
  auf der Jacke. **Wer einen Haken schlägt, dem weicht es aus** (der Gast hält vor, wer geradeaus läuft, wird getroffen), und **wer in der Bahn steht, hat es selbst im Gesicht**, auch wer gepetzt hat.
  Liegen höchstens zwei Stücke auf dem Teller, hat der Gast eine eigene Kartoffel dabei. War es gar nicht das Bestellte, fliegt der ganze Teller, und er will jetzt sein Essen (60 % Geduld, kein Stern weg).
  Ein zweites Mal glaubt er es einem erst, wenn man selbst verpetzt worden ist. Kritiker und Verpächter fallen nicht darauf herein.
- **Der Stempel** zeigt den Preis. Was nachher noch dazukommt, steht neben der Uhr («+14 Trinkgeld»).
- **Geld:** ab Note 8 voller Preis, darunter 25 % plus 7 % je Punkt. **Trinkgeld:** 6 je vertuschtem Makel, 8 ab Note 9, 14 für einen erfüllten
  Wunsch, bis 6 für Tempo. Alles mal den Zuschlag des Abends.
- **Sterne:** ab 8.5 +½, ab 6 nichts, ab 3 −½, darunter −1. Sie ändern sich genau dann, wenn der Gast den Teller angeschaut hat (rund
  2½ s nach dem Servieren oder gleich nach der Antwort), und die Meldung sagt, wer und warum: «Tisch 1 hat es gemerkt: Kartoffel verbrannt».
- **Entsetzen:** Liegt von mehr als der Hälfte der bestellten Zutaten so gut wie nichts auf dem Teller (weniger als 12 % der Zutat: die rohe
  Tomate statt des Steaks, der leere Teller), ist das kein Makel mehr. Der Gast sagt, was er sieht («Ich bestelle Steak Nature und
  bekomme … eine Tomate?!»), und der richtige feine Name rettet es nur noch **mit Glück: 1 zu 4, beim leeren Teller 1 zu 10, beim
  Kritiker nie.** Mit Glück gelten «fehlt» und «nicht bestellt» als verziehen, und er isst. Sonst (auch beim falschen Namen oder ohne
  Antwort) steht er auf und geht, ohne zu zahlen: −½ Stern, beim Kritiker −1, der Teller bleibt stehen. Fehlt nur ein Teil (Steak
  ohne Kartoffel), fragt er wie bisher. Zahlen und Sprüche: `ENTSETZT` in `daten.js`.
- Wer ungeduldig geht, kostet −1. Hat niemand seine Bestellung aufgenommen, nur −½.
- **Aurelius Feinzahn, Kritiker**, kommt ab Abend 3 einmal pro Abend (nach 150 s). Er hat 15 % weniger Geduld, zieht je Makel 0.5 mehr ab
  und will danach sicher in die Küche.

## Die Speisekarte: bestellt und bekommen

Seit Version 30 (Regeln: `src/gemeinsam/speisekarte.js`, Zahlen und Sprüche: `SPEISEKARTE` in `daten.js`, Bild: `src/spiel/kartenbild.js` und `vergleichsbild.js`, an und aus mit `regeln.speisekarte`).
**Jeder Gast hält die Speisekarte in der Hand, und darauf ist ein Hochglanzfoto von dem, was er bestellt hat.** An der Hochzeit gibt es keine, in den Versuchen auch nicht (ausser in Versuch 5).

- **Er vergleicht.** Kommt sein Teller und sieht er einen Makel, hält er das Bild daneben und schaut hin und her: Karte, Teller, Karte, Teller. Je mehr nicht stimmt, desto öfter, zwei- bis viermal, zusammen 1,9 bis 2,9 s.
  Dabei landen am Bildschirm zwei Fotos: «Bestellt» und «Bekommen». Erst dann fragt er, und zum Antworten bleiben die gewohnten 10 s. Wer den Teller nicht selbst hingestellt hat, sieht dasselbe Fotopaar klein unter der Uhr,
  mit dem Spruch des Gasts und dem, was der Kollege geantwortet hat.
- **Freche Antworten:** Bei jeder zweiten Frage steht an der Stelle eines falschen Namens etwas Freches («Drehen Sie das Bild einmal um.»). Es passt immer und zieht in der Hälfte der Fälle, beim Entsetzten in 35 %.
  Das Entsetzen rettet damit auch, wer nicht weiss, wie der Schaden heisst.
- **Stimmt alles,** schaut er nur ein einziges Mal hin (1,2 s). Aufs rechte Foto knallt der Stempel «Genau so!» (hat der Teller etwas, das ihn teurer macht: «Noch besser!»), er strahlt, wirft die Karte hoch,
  und erst dann kommt der Preis. Ein Blick heisst also: gut. Schaut er ein zweites Mal hin, hat er etwas gemerkt. Nicht so bei Schaum und Hummer auf dem Teller, dazu haben die Gäste ihre eigenen Sprüche.
- **Ist er empört** und geht, zerknüllt er die Karte und wirft sie dem Koch an den Kopf. Das kostet nichts, es sitzt nur.
- **Wer zu lange wartet, isst die Speisekarte:** der erste Biss bei 78 % Geduld, der zweite, wenn er ungeduldig wird (mit Meldung), der dritte bei 14 %. Ist die Geduld ganz zu Ende, hat er sie aufgegessen: «Danke, ich bin satt.»
  Er geht, und das kostet gleich viel wie vorher (einen Stern). So sieht man jedem von der Küche aus an, wie eilig es ist. Hat er schon hineingebissen und bekommt dann einen schlechten Teller, erzählt er, dass das Bild besser geschmeckt hat.
- **Der Bestellzettel** zeigt das Foto, kleine Zeichen (was, wie viel davon, wie) und einen Satz, in dem alles steht, was man braucht: «Ein goldbraunes Schnitzel, sechs knusprige Pommes, ein Schnitz Zitrone. Unverändert seit 1974.»
  Abgehakt wird nichts mehr. Der Satz steht 6,5 s lang da und danach, wenn man den Zettel antippt. Was als Nächstes sinnvoll ist, sagt der goldene Pfeil.
- **Die Zeitung** druckt zuoberst das frechste Paar der Schicht (viel daneben und trotzdem viel bezahlt), mit dem Stempel «Bezahlt: 58 Franken». «Bild speichern» macht daraus ein Bild zum Verschicken (am Handy: «Bild teilen»).
- **Ein neues Gericht** braucht einen Satz (`SPEISEKARTE.text`) und ein Foto (`web/gerichte/<gericht>.webp`, 600 × 480; `modelle/blender/gerichte.py`, Liste in `src/spiel/gerichtefoto.js`). Beides prüft `test/speisekarte.test.mjs`.

## Wein

Ab Abend 2 bestellen manche Gäste Wein dazu (allein 35 %, zu zweit 50 %, zu dritt 55 %, zu viert 60 %). Es steht auf dem Zettel
(«Wein dazu») und als Glas über dem Gast. Am **Weinwagen** im Saal holt man eine Flasche, sie reicht für **drei Gläser**. Am Tisch wird
im Minispiel eingeschenkt; geurteilt wird, wenn man «Fertig» drückt. Jeder Gast bekommt ein Glas.

| Im Glas | unter 30 % | bis 55 % | **55 bis 85 % (zwischen den goldenen Ringen)** | darüber |
|---|---|---|---|---|
| Er sagt | «Ein Fingerhut?» | «Danke sehr.» | «Ein Kenner!» | «Randvoll! Mutig.» |
| Rechnung | halber Preis (7) | 14 | 14 **+ 6 Trinkgeld** | 14 |
| wartet danach länger | 12 s | 30 s | 45 s | 30 s |

- Geld gibt es nur für bestellten Wein, alles mal den Zuschlag des Abends. Ein Glas aufs Haus für einen Gast ohne Bestellung bringt
  die Wartezeit und, genau richtig eingeschenkt, das Trinkgeld.
- **Daneben:** Ab einem knappen Fünftel Glas gibt es einen Fleck auf dem Tischtuch: kein Trinkgeld, der Gast wartet 12 s weniger lang
  («Auf meine HOSE!»). Ab einem halben Glas tropft es auf den Boden: Weinpfütze neben dem Tisch und **−½ Stern**.
- Solange jemand einschenkt, schaut der Gast zu (höchstens 15 s): Geduld und Essen warten.
- Der bestellte Wein darf auch noch zum Essen kommen. Kommt er nie: 5 Franken weniger.
- Wer erschrickt, getroffen wird oder einen Schwips hat (siehe «Streiche»), schenkt entsprechend ein.

## Küchenbesichtigung

Frühestens nach 95 s, höchstens alle 110 s. Beim ersten Mal kommt sicher einer, sobald 130 s um sind, danach eher, wenn er begeistert
oder wütend war. Er spaziert eine feste Runde. Was er eine halbe Sekunde lang sieht, kostet:

| Feuer, Hummer | Essen am Boden, Pfütze, Kohle in der Pfanne, Scherben |
|---|---|
| −1 Stern | −½ Stern |

Gezählt werden höchstens vier Funde. Nichts gefunden: **+1 Stern und 30 Franken.** Was hilft:
aufräumen, ihm im Saal die Flasche Wein überlassen (9 s), sich davorstellen (Körper verdecken die Sicht wirklich), ihn hinaustragen
(−½ Stern) oder ihm mit dem Löscher Schaum ins Gesicht sprühen (6 s sieht er nichts und bleibt stehen, −½ Stern).

## Packen, rempeln, werfen

- `Q` hebt einen Kollegen hoch, nochmals `Q` wirft ihn in Laufrichtung. Er prallt ab, rutscht weiter und haut andere um.
  Wer getragen wird, strampelt sich mit neun Mal Drücken los.
- Wurf in den Müll: steckt 2.6 s kopfüber drin. Ins Hummerbecken: Platsch, und der Hummer ist wach. Durch die Schwingtür: landet im Saal.
- Anlauf in jemanden hinein: er fällt um und lässt alles fallen. Auf Seife, mit fünf Espresso oder am Gummiband reicht auch Schwung. Aus Versehen
  trifft es aber nie jemanden, der gerade arbeitet oder eben erst aufgestanden ist (2.5 s).
- **Zielen auf Kollegen** hilft das Spiel ein wenig (`src/gemeinsam/wurf.js`): Wer ungefähr in ihre Richtung wirft, trifft dorthin, wo sie in dem Augenblick standen. Ein Schritt zur Seite genügt, und es fliegt vorbei. Auf Gäste hilft es ebenso, auch durch die offene Durchreiche.
- Auch Essen kann man werfen. Wer freie Hände hat, fängt es. Es landet auch in Pfanne, Topf, auf dem Brett oder im Müll.
- Neugierige Gäste lassen sich packen und umrennen. Das kostet je −½ Stern.

### Im Saal fliegt etwas: die Essensschlacht

Seit Version 28 (Regeln: `src/gemeinsam/schlacht.js`, Zahlen und Sprüche: `SCHLACHT` und `SAALWURF` in `daten.js`, Bild: `src/spiel/schlachtbild.js`, an und aus mit `regeln.schlacht`).
**Wer einen Gast trifft, bekommt es zurück. Und wer danebenwirft, hat den Nächsten am Hals.** Das kostet keinen Stern, kein Geld und keinen Gast, nur Zeit und was man gerade in der Hand hatte.

- **Es klebt.** Zuerst geschieht nichts. Nach 0,8 s sagt er ein Wort («Soso.»), nimmt es aus dem Gesicht, holt 0,8 s aus, und genau dieses Stück kommt zurück. Mit jedem Mal hin und her geht es schneller, Kinder zögern kaum.
- **Fangen:** Wer die Hände frei hat, sieht einen Ring um das, was auf ihn zukommt. Wird er golden, drückt man `E` (oder klickt, am Handy der grosse Knopf): gefangen, und man hat wieder etwas zum Werfen. Zu früh gedrückt heisst ins Leere gegriffen.
  Ein Schritt zur Seite tut es auch.
- **Auf der Hut:** Wen es in den letzten 14 s erwischt hat, der duckt sich in der Hälfte der Fälle, wenn jemand hinter ihm steht. Dann hat es der hinter ihm im Gesicht, und der wirft nach dem, der sich geduckt hat. So werden es immer mehr,
  und die Musik wird immer schneller.
- **«ESSENSSCHLACHT!»** Sind drei auf der Hut (oder alle, die da sind, mindestens zwei), hört die Musik auf. 1,6 s Stille, dann ruft es der Würdigste im Saal, und 12 bis 15 s lang wirft jeder nach jedem, auch nach den Köchen. Wer gerade arbeitet oder hinter
  der Schwingtür steht, bekommt wenig ab. Drei Treffer in 6 s: Ein Koch fällt um, ein Gast schwenkt die weisse Serviette (das hilft ihm eine Sekunde lang). Danach putzen sich alle ab, und niemand spricht je wieder davon. Alle haben 40 % ihrer Geduld wieder.
  Bis zur nächsten vergehen mindestens 45 s.
- **Wer noch feilscht,** etwas gefragt hat oder einen Hummer an der Nase, bringt das zuerst zu Ende. Dann: «Ach ja. Da war noch etwas.»
- **Hunger:** Wem es zu lange dauert, der wirft manchmal von selbst (höchstens alle 40 s, nur nach einem Koch mit freien Händen, und nie, bevor jemand gegessen hat).
- **Die Tuba** (Chilbi): Was gegen die Bühne der Blasmusik fliegt, verschwindet im Trichter. Zwei bis drei Sekunden lang klingt sie gestopft, dann kommt es wieder heraus, meistens zu einem Gast.
- Landet etwas neben jemandem, sagt er etwas dazu, mehr nicht. Flecken sieht man 40 s lang auf der Jacke. Spritzt eine volle Flasche, hat der Nächste einen Weinfleck.
- Titel für die Zeitung: «Schrecken des Speisesaals», «Der Torhüter», «Aalglatt». Hat es eine Schlacht gegeben, schreibt sie, wer womit angefangen hat.

### Durch die Durchreiche (Raststätte, Mensa)

Wo die Gäste selbst an die Durchreiche kommen, ist sie offen: Was man aus der Küche auf ihrer Höhe gegen die Wand wirft, **fliegt
im Gästebereich weiter**, und umgekehrt (Raststätte: 2.6 m breit, von 0.75 bis 1.95 m hoch; Mensa: 2.4 m, von 0.8 bis 1.86 m).
Daneben und darüber ist Wand. Wer zu weit weg steht, trifft nur noch die Theke. Auch ein geworfener Kollege passt hindurch.

- An diesen Orten kann es **jeden Gast im Gästebereich** treffen: wer an der Durchreiche wartet, wer ansteht, wer herumläuft, wer sitzt. Zurück kommt es durch dieselbe Öffnung.
- Mensa: Geht einer, bevor er an der Rollenbahn war, kommt sein Tablett zurück auf den Stapel.
- Im Bild sieht man durch die Durchreiche, was drüben geschieht, in beide Richtungen: Wer in der Ich-Sicht draussen steht, sieht die Pfannen, Körbe und Bretter, wie sie gerade sind, den goldenen Wagen, Feuer, Rauch und die Kollegen. Öffnung: `SCHIENE.durch` im Plan des Orts (`z`, `y`).

## Streiche

Dieselbe Taste wie Packen und Werfen (`Q`, rechte Maustaste, am Handy «Plagen»): Steht ein Kollege nah genug (1.4 m, mit dem Löscher 2.4, dem Brenner 2.1, der
Pfeffermühle 1.9, dem Mopp 1.8; in der Ich-Sicht muss man ihn ansehen), tut man ihm mit dem, was man trägt, etwas an. Der Knopf sagt, was. Zwischen zwei Streichen liegen 1.2 s.
Denselben Streich kann man demselben Kollegen erst nach einer Schonfrist wieder spielen (Schaum 14 s, Mopp 5 s, Wein 4 s, Hummer 7 s, Brenner 14 s, Pfeffer 8 s),
ein anderer geht sofort. So lange zeigt der Knopf wieder «Werfen».

| In der Hand | Streich | Was dem Opfer passiert |
|---|---|---|
| Löscher | einschäumen | 7 s Schaum vor den Augen (er rutscht langsam hinunter), die andern sehen eine Schaumhaube. Mit E spritzt er weiter und auf alles, auch auf Gäste und Teller (siehe «Feilschen und Luxus») |
| Mopp | die Füsse wegwischen | fällt um, rutscht weg und lässt alles fallen |
| Weinflasche | Wein einflössen (kostet ein Glas) | 14 s Schwips: Das Bild schwankt, man läuft Bögen, hat Schluckauf, und im Minispiel zittert die Flasche |
| Hummer | den Hummer ansetzen | er hängt 4 s am Hintern: Man rennt im Zickzack, das Minispiel geht zu. Danach lässt er los und ist frei. **Bei einem Gast** steht auf derselben Taste «den Hummer an die Nase setzen» (siehe «Feilschen und Luxus») |
| Flambierbrenner | anzünden | seine Mütze brennt: Er rennt und kann nicht stehen bleiben, bis er Wasser findet (siehe «Feilschen und Luxus»). Brennt er schon, hilft nur noch der Löscher, und solange lässt sich im selben Raum auch kein Brenner vom Wagen nehmen. **Einem Gast** wärmt man die Frisur an: Er sagt etwas dazu, mehr geschieht nicht |
| Pfeffermühle | Pfeffer in die Nase blasen | er merkt es, kann nichts dagegen tun, und zwei Sekunden später niest er und lässt fallen, was er trägt |
| nichts nötig | «BUH!» rufen (`T`, dann `7`) | wer näher als 1.9 m steht, erschrickt: Ein Stück hüpft aus der Hand oder vom Teller; im Minispiel hüpft alles, und die Flasche kippt |
| etwas werfen | treffen | wer keine Hand frei hat, fängt nicht: Essen und Wein geben 40 s einen Fleck auf der Jacke, Teller, Löscher und Mopp hauen um, der Hummer beisst sich fest, der Flambierbrenner zündet an |

- Erschrecken kann man jemanden nur alle 7 s, und «BUH!» wirkt höchstens alle 3 s.
- Streiche kosten nichts und bringen nichts, ausser in der Zeitung: «Plagegeist» und «Blitzableiter».
- Einziger Streich mit Folgen: ein Gast auf Küchenbesuch (siehe «Küchenbesichtigung»).

## Wienerli, der Dackel

Seit Version 29 (Regeln: `src/gemeinsam/dackel.js` und `spur.js`, Zahlen und Sprüche: `DACKEL` in `daten.js`, Bild: `src/spiel/dackelmodell.js` und `dackelbild.js`, an und aus mit `regeln.dackel`).
**«Bitte nicht FÜTTERN!» steht auf dem Schild an seinem Hals. Und dann schaut er einen an.** Er nimmt niemandem etwas weg, kostet keinen Stern, keinen Gast und keinen Teller, und nichts davon muss man tun.

- **Wann:** Frau Tüpfli bringt ihn kurz nach Beginn der Schicht und holt ihn nach Feierabend wieder ab. Das erste Mal kommt er in der zweiten Schicht, danach jede zweite oder dritte (`mc.hund` im Browser dessen, der die Küche
  aufmacht). An der Hochzeit und im Speisewagen ist er nie. Im Versuch 5 «Bitte nicht füttern!» kommt er immer.
- **Füttern:** `E`, wenn man etwas Essbares in der Hand hat und ihn anschaut, oder ihm zuwerfen (`Q`, er fängt es aus der Luft). An Brett und Pfanne setzt er sich gegenüber hin; schiebt man ihm mit der rechten Maustaste (Handy: «Hand»)
  ein Stück vor die Schnauze oder über den Rand, ist es weg. Ist er noch zu kurz, wartet er unten und schnappt es im Fallen. Am Boden schnuppert er zuerst vier Sekunden daran: Wer schneller ist, hebt es ihm vor der Nase weg. Geschirr und Geräte frisst er nicht. Gäste füttern ihn auch, heimlich.
- **Rufen:** `T`, dann «Wienerli!» oder «Essen ist fertig!». Er bellt, kommt gerannt, auch durch die Schwingtür, stellt sich vor einen hin und schaut, was es gibt. Wer nichts hat, wird nach ein paar Sekunden wieder verlassen.
- **PLOPP:** Jeder Bissen wandert als Beule durch den ganzen Hund, und erst hinten wird er länger, um 12 bis 60 cm, je nach Bissen (eine Kartoffel gut 50). Sein Leib liegt immer dort, wo der Kopf schon war: um die Insel, durch die
  Schwingtür (sie bleibt offen, solange er darin liegt), unter Tischen hindurch. Man steigt über ihn hinweg, er hält niemanden auf. Bei zwölf Metern ist Schluss.
- **Er richtet sich auf,** und je länger er ist, desto höher kommt er: ab einem Meter liegt die Schnauze auf dem Brett und in der Durchreiche, mit anderthalb steht er dem Gast Auge in Auge gegenüber.
- **Festhalten:** Hinten packt man ihn mit `Q`, und dann **geht er durch:** im Galopp um die Möbel, durch die Schwingtür in den andern Raum, bis zu neun Sekunden lang. Zuletzt bremst er. Der Koch nicht. Wer vorher loslässt (`Q`, `E` oder
  Leertaste), kugelt noch ein Stück. Es können sich mehrere anhängen. Danach hat er 14 Sekunden genug davon und zieht einen nur noch gemütlich mit. Läuft vorne ein Kollege mit einer Wurst davon, zieht er alle hinterher.
- **BÜÄÄRPS:** Ab 2,2 m knurrt nach jedem PLOPP der Bauch, und je länger er ist, desto eher hört es nicht mehr auf (je Meter darüber 9 %, dazu 5 % für jedes Mal, das es gerade noch gut ging; frühestens 30 s nach dem letzten Mal). Dann werden die Backen dick, er sucht sich jemanden, am liebsten den, der ihn
  gefüttert hat, stellt sich vor ihn hin, die Musik hört auf, und nach 1,7 s kommt alles wieder heraus, unversehrt: Kartoffeln, Würste, Schnitzel fliegen durch den Raum und durch die offene Durchreiche. Wen es trifft, der liegt; ein Gast wirft zurück
  (Essensschlacht). Gleichzeitig saust das Hinterteil den ganzen Weg nach vorn, mit allen, die daran hängen. Danach ist er wieder ein gewöhnlicher Dackel und staunt selbst am meisten.
  Wer ihn mit vollen Backen streichelt («Jetzt streicheln?!»), bekommt es selbst ab, auch wenn er gerade auf jemand anderen gezielt hat.
- **Abgeholt:** Frau Tüpfli ruft, er kommt, und sie zahlt nach Metern (Raststätte 5 Franken je Meter, Finale 25). Das ist ein Trinkgeld und nie der beste Verdienst: Was er frisst, wäre auf dem Teller mehr wert.
  Füttert ihn noch schnell jemand, während sie misst, sieht sie es, misst nochmals und zahlt den Unterschied, höchstens zweimal.
- Solange jemand feilscht oder das Essen fliegt, fängt er nichts Neues an, und am Tresen macht er dem Handel Platz.
- Titel für die Zeitung: «Der Weichgekochte» (am meisten gefüttert), «Der Anhänger» (am längsten mitgefahren).

## Was sonst schiefgeht

- **Pfützen:** Wer hineinläuft, fällt und lässt alles fallen. Nach dem Aufstehen hat man 1.6 s Ruhe. Mit dem Mopp in der Hand rutscht niemand aus.
- **Teller kaputt:** Scherben am Boden, nach 18 s steht ein neuer Teller da.
- **Hummer:** haut frühestens nach 120 bis 200 s ab, höchstens **einmal** am Abend (ab drei Köchen zweimal). Wer allein kocht, hat ihn nie
  gleichzeitig mit einem Feuer oder einer Küchenbesichtigung am Hals. Er frisst, was am Boden liegt. Fängt ihn niemand, geht er nach 45 s
  (zu zweit 35, sonst 28) in den Saal: −½ Stern, alle Gäste 15 s ungeduldiger. Nach 12 s hat er genug gesehen und klettert von selbst
  zurück ins Becken. Danach gibt er 90 bis 150 s Ruhe. Nur wer einen Kollegen ins Becken wirft, weckt ihn sofort. Er findet um alle Möbel
  herum (`wegweiser` in `grundriss.js`); wer in ein Minispiel vertieft ist, macht ihm keine Angst.
- Keine sauberen Teller mehr: abräumen und abwaschen.

## Die Laufbahn und ihre Orte

- **Stufe:** `z.stufe` zählt die Abende über alle Orte (Leiter und Geschichte: `docs/ORTE.md`). Wer neu ist, beginnt auf Stufe 1 an der
  Raststätte. **An den nächsten Ort geht es erst, wenn er bezahlt ist** (siehe Anzahlungen): Bis dahin wiederholt sich der letzte Abend, `z.abend` zählt weiter.
  Reicht das Geld, sagt die Zeitung, warum es weitergeht. Orte, die noch nicht gebaut sind, werden übersprungen. Stufe 0 ist das freie Spiel (ohne Laufbahn,
  immer am selben Ort).
- **Null Sterne:** Das Lokal wird geschlossen, und derselbe Abend kommt noch einmal.
- **Auf der Startseite** («Wo geht es weiter?») und an der Einsatztafel lässt sich jede schon erreichte Stufe an einem bezahlten Ort wählen (solange gebaut
  wird: jeder gebaute Ort, auch unbezahlt, siehe `docs/ORTE.md`). Wer dazukommt, spielt dort mit.
- **Kasse und Geräte** reisen mit. Ein gekauftes Gerät kommt aber nur an Orte mit, an denen es einen Platz hat (`regeln.laden`).
- **Je Ort umschaltbar** (`regeln` in der Datei des Orts): wie das Essen zum Gast kommt (`ausgabe`), Wein oder ein
  anderes Getränk, Hummer, Küchenbesichtigung, Kritiker, Sonderwünsche. Zahlen und Sprüche legt `daten` über die aus `daten.js`.

### Letzte Ausfahrt (Raststätte, Stufen 1 und 2)

- **Eine Schicht** dauert 4 Minuten (6:00 bis 10:00 Uhr), und die Gäste kommen dicht (allein alle 30 s, zu viert alle 12 s). Warten mehr
  Leute aufs Bestellen oder aufs Essen, als Köche da sind, lassen sich die nächsten Zeit (`ABEND.atem`: nur noch 40 % so schnell). So hat Tempo, wer geübt ist, und
  wer noch lernt, wird nicht überrannt. Es gibt keinen Wein, keinen Hummer, keine Küchenbesichtigung,
  keinen Kritiker und keine Sonderwünsche. Mit kommen Küchenwecker und Saucenspender (hier mit Ketchup).
- **Tablettschiene:** Der Gast kommt herein, nimmt ein Tablett und stellt sich an einen der drei Plätze der Durchreiche. Dort sagt er
  selbst, was er will (niemand nimmt eine Bestellung auf). Der Koch stellt den Teller von der Küche aus vor ihn in die Durchreiche;
  er darf auch schon dort stehen, bevor der Gast kommt. Der Gast schaut ihn an wie am Tisch (Makel, Ausreden), geht zur Kasse, zahlt
  und setzt sich an einen der vier Plätze. Nach dem Essen bleibt das Tablett stehen: abräumen wie sonst.
- **Kein Platz frei oder aus dem Reisecar:** Der Gast isst draussen. Sein Teller kommt nach der Essenszeit (13 s) durch die Rückgabe
  schmutzig in die Spüle, nicht sofort.
- **Fertiges aus dem Vorrat** (Kartoffelsalat, Zitronenschnitz, Bürli): damit auf den Tellerstapel, und man hat einen Teller damit in der Hand.
- **Sind alle drei Plätze besetzt,** stehen die Nächsten an. Wer ansteht, verliert langsam die Geduld.
- **Einen leeren Teller** nimmt niemand an: Er bleibt in der Durchreiche stehen, der Gast geht.
- **Gerichte:** Schnitzel mit Pommes und Zitronenschnitz (17), Portion Pommes mit Ketchup (9); ab der zweiten Schicht Bratwurst mit
  Kartoffelsalat (15) und Bratwurst mit Pommes und Ketchup (15). Schnitzel und Wurst kommen aus der Tiefkühltruhe und in die Pfanne,
  Pommes in eine der beiden Fritteusen (sie sind alt und verzeihen mehr), der Kartoffelsalat mit der Kelle aus der Schale, der
  Zitronenschnitz aus der Schale daneben. Statt Sauce gibt es Ketchup aus der Flasche.
- **Erste Schicht:** Die Kaffeemaschine ist defekt, Wurst und Kartoffelsalat sind nicht geliefert (an allen dreien hängt ein Zettel). Dafür fällt die Silberhaube vom Himmel (siehe «Zur Probe»). Die ersten zwei Gäste sind Erwachsene, denen man ansieht,
  wie es ihnen geht, und der allererste bestellt eine Portion Pommes.
- **Der Reisecar** hupt in der ersten Schicht einmal (nach knapp zwei Minuten), in der zweiten zweimal. 25 Sekunden später steigen 3 Leute
  aus (zu zweit 4, ab drei Köchen 5) und wollen alle dasselbe Tagesmenü: in der ersten Schicht die Portion Pommes, in der zweiten erst
  Bratwurst mit Kartoffelsalat, dann Schnitzel mit Pommes. Hört man die Hupe, darf man schon vorkochen: Der Pfeil weiss, was sie wollen. Kurz vor Feierabend hupt es nie. Es ist die Männerriege, und jeder hat seine eigenen Nerven und seinen eigenen Abgang («Bitte Haltungsnoten.»). Sie warten geduldiger als andere und essen im Car. Sind alle satt, legt der
  Chauffeur 12 Franken drauf, und es gibt einen Stern.
- **Kaffee** (ab der zweiten Schicht): Manche bestellen einen dazu (allein 30 %, zu viert 50 %). An der Maschine eine Tasse starten:
  Sie ist nach 6 Sekunden voll. Zwischen 75 % und 115 % ist sie gut (4 Franken und 3 Trinkgeld), darunter gibt es die Hälfte, darüber
  kein Trinkgeld. Wer sie vergisst: Bei 160 % läuft sie über, und vor der Maschine liegt eine Pfütze. Die Tasse reicht man dem Gast an
  der Durchreiche. Wer seinen Kaffee nicht bekommt, zahlt 3 Franken weniger.
- **Selber trinken:** 20 Sekunden lang geht man 1.3-mal so schnell, und die Hand zittert in den Minispielen (ein wenig).

### Chilbi (Imbisswagen, Stufen 3 und 4)

- **Ein Abend** dauert 4 Minuten (ab 18 Uhr), und die Gäste kommen dicht wie an der Raststätte (auch hier gilt `atem`). Es gibt keinen Wein, keinen Hummer, keine Küchenbesichtigung und
  keinen Kritiker, aber Sonderwünsche (am ersten Abend bei 30 %, am zweiten bei 50 % der Gäste). Mit kommt der Küchenwecker.
- **Klappe:** Zwei Plätze. Der Gast stellt sich hin, bestellt selbst, der Kartonteller kommt vor ihn auf den Sims
  (`pass1`, `pass2`), er schaut ihn an, zahlt dort und isst zwölf Sekunden an einem der vier Stehtische. Sind beide Plätze
  besetzt, steht man an. An Klappe und Schlange zusammen stehen höchstens 3, 4, 5, 6 Leute (ein bis vier Köche).
- **Kartonteller** gehen nie aus und zerbrechen nicht. Fällt einer, liegt am Boden, was drauf war, und der Teller ist hin.
  Schmutzige kommen in den Kübel, nie in die Spüle (im Becken wäscht man nur, was am Boden lag).
- **Gerichte:** Bratwurst mit Bürli (Fr. 12: Wurst vom Rost, das Bürli ganz dazu, Senf), Pommes Chilbi (Fr. 8: acht Stäbchen,
  keines grösser als ein Viertel der Kartoffel, Fritteuse, Ketchup), ab dem zweiten Abend Zwiebelwurst (Fr. 15: dazu drei
  Zwiebelscheiben vom Rost).
- **Zwei Flaschen:** Im Anrichten stehen Senf und Ketchup. Welche das Gericht verlangt, steht bei ihm (`tunke: 2` = Ketchup).
  Die falsche Flasche ist der Makel «falsche Sauce». Wünsche: «ohne Senf», «Senf UND Ketchup», «eine Schlangenlinie Senf»,
  «im Ketchup ertränkt».
- **Der Gast schaut zu** (`KLAPPE`): Brennt der Rost oder die Fritteuse und steht kein Koch in der Sichtlinie (näher als 0.56 m
  daran, nicht am Boden), hat es jeder an der Klappe nach 0.7 Sekunden gesehen. Das kostet einen halben Stern (je Feuer nur
  einmal), ein Fünftel der Geduld und Fr. 3 Trinkgeld. Über dasselbe Feuer erschrickt ein Gast nur einmal.
- **Der Tusch** (`TUSCH`): am ersten Abend nach etwa 82 und 175 Sekunden, am zweiten nach 52, 122 und 192 (je ± 10). Die Musik
  zählt 3.2 Sekunden vorher an. Was dann auf dem Rost liegt und niemand festhält (im Minispiel am Rost), dreht sich, und mit
  40 % hüpft ein Stück auf den Boden.
- **Stehtische:** Allein räumen die Gäste selbst ab. Zu zweit bleiben 30 % der Kartonteller liegen, zu dritt 85 %, zu viert
  alle. Ein Tisch mit Teller ist besetzt. Findet ein Gast keinen freien Tisch, isst er im Gehen; liegt das an liegen gelassenen
  Tellern, kostet jeder zweite einen halben Stern.
- **Werfen:** Die Klappe (3 m breit, von 0.9 bis 1.95 m hoch) ist offen wie die Durchreichen. Wer davorsteht, bekommt ab, was
  hinausfliegt.

### Mensa (Berufsschule, Stufen 5 und 6)

- **Ein Mittag hat zwei Teile.** Die Uhr steht auf halb zwölf, und bis zwölf wird vorgekocht: allein 100 Sekunden, zu zweit 90, zu
  dritt 82, zu viert 76. Dann läutet die Schulglocke, die gelbe Tür geht auf, und in 205 Sekunden (bis ein Uhr) kommen 9 Leute
  (zu zweit 14, zu dritt 16, zu viert 18; am zweiten Mittag 1 mehr, ab drei Köchen 2), allein alle 14 Sekunden einer, zu viert alle 7. Kein Wein, keine
  Küchenbesichtigung, kein Kritiker; von den gekauften Geräten passen nur Hummerkiste, Pfeffermühle und Silberhaube. Vor der Durchreiche wartet man allein 120, zu viert 96 Sekunden, vor dem leeren Tablett 84 bis 68. Die Lernenden sind nicht heikel: Ein Makel wiegt nur 70 %.
- **Kessel:** Einen Sack vom Vorrat in einen der drei Kippkessel leeren: Das gibt 16 Portionen. Gar nach 15 Sekunden (Erbsen), 20
  (Penne), 22 (Kartoffelstock) und 32 (Hackbällchen). Stock und Penne setzen an, wenn 9 Sekunden niemand rührt, Hackbällchen nach
  13, Erbsen nie; danach brennt es in 10 Sekunden an (die Lampe am Kessel blinkt orange). Ist es gar (Lampe grün), hält der Kessel
  warm. Nur die Penne verkochen: nach 62 Sekunden.
- **Kippen:** Ist der Kessel gar, stellt ein Druck mit leeren Händen eine Schale vom Regal darunter; wer die Taste gleich hält, kippt auch schon: 2,6 Portionen je Sekunde laufen hinein, eine
  Schale fasst 8. Wer weiterhält, wenn sie voll ist, oder ohne Schale kippt: Ab 2,2 Portionen daneben liegt eine Pfütze (Erbsen am
  Boden sind Kugellager).
- **Schöpftisch:** vier Plätze für Schalen, unter jedem ein Fach für die Reserve. Ist die obere Schale leer, holt ein Griff die
  Reserve herauf; die leere wandert ins Fach darunter und will zurück unter den Kessel.
- **Schöpfen:** Der Gast nimmt ein Tablett vom Stapel und stellt sich an einen der zwei Plätze der Durchreiche. Sein Tablett liegt
  auf dem Pass. Geschöpft wird von Hand (Minispiel), und jede Zutat hat ihre Kelle: Eine Kelle gibt 3 Hackbällchen, 1 Kartoffelstock, 7 Erbsen oder 6 Penne und
  braucht eine Portion aus der Schale. Was aus der Kelle fällt, fällt wirklich; was neben dem Tablett landet, liegt am Boden. «Tablett
  rüberschieben» (oder Enter) gibt es dem Gast: Er schaut es an wie einen Teller (Makel, Ausreden), hält die Karte ans Gerät und
  setzt sich. Esc, E oder «Zurück»: Man tritt zurück, das Tablett bleibt liegen, der Gast wartet weiter (etwa um eine Schale zu
  holen). Eine Schale mit einem Rest unter einer Kelle gilt als leer; unter einem Kessel wird der Rest verworfen.
- **Gerichte:** Menü 1 (9 Franken): Hackbällchen (mindestens 2), Kartoffelstock, Erbsen (mindestens 4), jedes in seinem Fach, sonst
  «durcheinander». Ab dem zweiten Mittag Menü 2 (8): Penne (mindestens 4) mit Tomatensauce aus der Saucenkelle und Reibkäse (mindestens
  dreimal reiben).
- **Wünsche:** «Ohne Erbsen», «Doppelt Stock» (zwei Kellen), «Ohne Käse». Am ersten Mittag jeder Fünfte, am zweiten jeder Dritte.
- **Die Schlange:** Stehen schon 5 an (zu zweit 6, zu dritt 7, zu viert 8), kehrt der Nächste um und geht zum Kebab. Jeder zweite,
  der so geht, kostet einen halben Stern.
- **Tabletts:** Es gibt 8 (zu zweit 9, zu dritt 10, zu viert 11). Nach dem Essen bringt der Gast seins zur Rückgabe: Es rutscht
  schmutzig in die Spüle. Die Rückgabe fasst 6; ist sie voll, bleibt das Tablett auf dem Tisch stehen und muss abgeräumt werden. Ohne
  sauberes Tablett auf dem Stapel steht die Schlange: abwaschen.

### Goldener Ochsen (Dorfbeiz, Stufen 7 bis 9)

- **Ein Abend** dauert 300 Sekunden und läuft wie im Finale: Der Gast setzt sich an einen der vier kleinen Tische, man nimmt die
  Bestellung auf, kocht, richtet an, trägt den Teller durch die Schwingtür, serviert und redet sich heraus. Gleichzeitig besetzt
  sind allein 2 Tische, zu zweit und zu dritt 3, zu viert 4; am dritten Abend (Jassturnier) einer mehr. Kein Wein,
  kein Hummer, keine Küchenbesichtigung, kein Kritiker. Von den Geräten kommt nur der Wecker mit.
- **Gerichte:** Rösti mit Bratwurst und Zwiebelsauce (36 Franken), Rösti nature mit Zwiebelsauce (26); ab dem zweiten Abend
  Älplermagronen (32): Magronen (mindestens 4 auf dem Teller) und drei Stück Kartoffel aus dem Topf, dazu eine Kelle Apfelmus.
  Die Magronen kommen als Handvoll (6 Stück) aus der Blechdose, das Apfelmus fertig aus dem Steinguttopf.
  Was mit Magronen und Kartoffel zusammen aus dem Topf kommt, bringt wie im Finale Flüssigkeit auf den Teller: hier ist es heller Rahm
  (`PLAN.BRUEHE`), keine Brühe. Er zählt nicht als Makel.
- **Rösti:** Kartoffel auf dem Brett klein schneiden (kein Stück grösser als 30 % einer Kartoffel, zusammen mindestens 60 %: sechs
  Stücke aus einer Kartoffel reichen; zwei Kartoffeln geben zwei Rösti), alles in die Pfanne
  und «Zusammendrücken» (Taste R). Sind Stücke zu gross oder ist es zu
  wenig, sagt das Spiel es, und nichts geht verloren. Die Rösti brät wie ein Stück Fleisch, aber der Wender ist zu klein: Man
  schwenkt die Pfanne (Leertaste halten und loslassen). Mit etwa halber Kraft dreht sie sich einmal; mit zu wenig fällt sie
  zurück, mit voller überdreht sie und rutscht zur Seite. Welche Seite oben liegt, zählt für die Wünsche «hell» und «dunkel».
- **Zapfen:** Am Buffet in der Stube, mit leeren Händen. Halten zapft, links und rechts neigt das Glas. Ins aufrechte Glas
  schäumt es stark, ins schräge kaum; der Schaum fällt langsam zusammen. Was über den Rand läuft, geht daneben: Ab 0,3 Glas
  liegt eine Pfütze vor dem Buffet. «Fertig» nimmt die Stange in die Hand (man kann sie auch ins Tropfblech leeren).
  **Eine schöne Stange** hat mindestens 64 % Bier und darüber 10 bis 27 % Schaum (zwei Finger). Sind Bier und Schaum zusammen
  weniger als 55 %, ist sie knapp (halber Preis); über 36 % Schaum ist «mehr Schaum als Bier», unter 5 % ist sie schal. Alles
  dazwischen geht als Stange durch.
- **Die Stange am kleinen Tisch:** Allein will jeder dritte Gast eine (zu zweit 40 %, zu dritt 50 %, zu viert 55 %): Das Bierglas
  steht über seinem Kopf und auf dem Zettel. 5 Franken, für eine schöne 3 Franken Trinkgeld dazu; wer sie hat, wartet 25
  Sekunden länger aufs Essen (bei einer schlechten die Hälfte).
- **Die Glocke** am Ende des Passes hört man in beiden Räumen. Steht ein fertig angerichteter Teller auf dem Pass, wartet jeder
  Gast, der auf sein Essen wartet, 10 Sekunden länger (einmal je Teller). Wer viermal läutet, ohne dass etwas Neues dasteht,
  bekommt vom Stammtisch einen Spruch und kostet 2 Punkte Laune.
- **Der Stammtisch:** Drei sitzen von Anfang an da (ihre Gläser sind verschieden voll), die Pöstlerin kommt nach etwa 70
  Sekunden. Sie gehen den ganzen Abend nicht. Ein volles Glas reicht allein etwa 330 Sekunden (zu zweit 230, zu dritt 175, zu
  viert 140; jeder trinkt etwas anders schnell). Ist es leer, hebt er es: Das Bierglas steht über seinem Kopf, und das Spiel
  sagt es an. Bekommt er 85 Sekunden lang nichts (zu zweit 70, zu dritt 60, zu viert 52), murrt er, die Laune sinkt um 8, und
  die Frist beginnt neu. Jede Stange kommt mit 5 Franken auf den Deckel, eine schöne mit 2 Franken mehr.
- **Die Laune** des Tischs geht von 0 bis 100 und beginnt bei 55. Unter der Uhr steht sie in einem Wort (bestens ab 80, zufrieden
  ab 55, mürrisch ab 30, sonst sauer). Eine schöne Stange +5, eine rechte +2, eine knappe −2, zu viel Schaum −4, schal −3.
  Ein Teller mit Note 8,5 oder besser +10, ab 6 +4, ab 3 −6, darunter −12; ein erfüllter Wunsch +5. Wer vergeblich aufs
  Bestellen oder aufs Essen wartet, isst heute nichts mehr: −10. Ein Treffer mit Geworfenem: −8 und ein halber Stern.
- **Der Stammtisch isst** ab dem zweiten Abend: allein zwei von ihnen, zu zweit drei, sonst alle vier, der erste nach etwa 45
  Sekunden, die andern im Abstand von 75 (zu zweit 55, zu dritt 45, zu viert 38). Jeder bestellt, was er immer nimmt, und so,
  wie er es immer will: Rösti nature HELL (die helle Seite oben, Bräune 0,3 bis 0,85), Rösti mit Bratwurst DUNKEL (1 bis 1,65),
  Magronen mit dem Apfelmus OBENDRAUF oder DANEBEN. Das Essen kommt auf den Deckel, der Teller bleibt stehen und will abgeräumt
  werden, und es wird weitergejasst.
- **Die Runde** (nur am dritten Abend, nach etwa 105 und 215 Sekunden): 12 Sekunden vorher sagt das Spiel sie an. Dann sind alle
  Gläser leer. Stehen alle Stangen innert der anderthalbfachen Frist, gibt das +8 Laune obendrauf.
- **Zahltag:** Nach Feierabend, sobald auch der letzte Gast gegangen und die Stube sonst leer ist, zahlt der Stammtisch die Zeche: bei Laune ab 80 130 % und ein halber Stern dazu, ab
  55 alles, ab 30 60 %, darunter ein Viertel und ein halber Stern weg.
- **Meinungen:** Geht eine Rösti an einen anderen Tisch, sagt in 70 % der Fälle einer vom Stammtisch, ob sie nach seinem Geschmack
  ist. Trifft sie ihn, gibt das einen Punkt Laune; sonst kostet es nichts.
- **Wünsche** an den kleinen Tischen (am zweiten Abend 40 %, am dritten 50 %): Rösti hell, Rösti dunkel, ohne Zwiebelsauce,
  Apfelmus obendrauf, Apfelmus daneben.
- **Titel in der Zeitung:** Zapfmeister (schöne Stangen), Röstikönig (zusammengedrückte Rösti), Glöckner vom Ochsen.

### Berghütte (Sonnenterrasse, Stufen 10 und 11)

- **Ein Tag** dauert 300 Sekunden. Bestellt wird an der Ausgabe: Der Gast kommt aus der Bergstation, sagt, was er will, bleibt
  noch 2,2 Sekunden stehen und setzt sich an seinen Platz auf der Terrasse (acht Plätze an vier Tischen). Niemand nimmt die
  Bestellung auf. Er kommt nur, wenn ein Platz frei ist. Zu Fuss sind gleichzeitig da: allein 2 Gäste, zu zweit 3, sonst 4;
  die aus der Gondel kommen dazu. Kein Wein, kein Hummer, keine Küchenbesichtigung, kein Kritiker. Von den
  Geräten kommt nur der Wecker mit.
- **Gerichte:** Rösti mit Spiegelei (38 Franken); ab dem zweiten Tag Käsefondue für zwei (92): sechs Käsewürfel (keiner
  grösser als 30 % des Keils) geschmolzen im Caquelon, vier Brotwürfel (keiner grösser als 40 %) im Körbchen daneben.
  Sonderwünsche gibt es nur zur Rösti: HELL oder DUNKEL (allein bei 30 % der Gäste, sonst 45 %).
- **Die Glocke** hängt am Pfosten der Ausgabe. Für jeden fertig angerichteten Teller auf der Ausgabe steht ein Gast auf: der,
  dem der Teller zugedacht ist, sonst der, zu dessen Wunsch er passt, sonst wer am längsten wartet. Wer gerufen ist, hat
  mindestens noch 30 Sekunden Geduld. Er kommt an die Ausgabe, schaut den Teller an (dort redet man sich heraus), zahlt, trägt
  ihn an seinen Platz, isst 12 Sekunden und bringt den leeren Teller zurück: Der liegt dann in der Spüle. Ist der Teller weg,
  wenn er ankommt, kostet das 20 Sekunden Geduld, und er setzt sich wieder. Zwischen zwei Schlägen liegen 1,5 Sekunden. Wer
  dreimal läutet, ohne dass ein angerichteter Teller dasteht, kostet jeden, der wartet, 14 Sekunden Geduld.
- **Der Holzofen** hat keinen Drehknopf. Sein Feuer wird in Scheiten gezählt und ist die Hitze beider Pfannen und des
  Caquelons: bis 1 Scheit **schwach** (Stufe 1), bis 2,6 **gut** (Stufe 2), darüber **zu heiss** (Stufe 3). Der Tag beginnt mit
  1,7. Ein Scheit brennt allein 55 Sekunden (zu zweit 48, zu dritt 42, zu viert 38). Mehr als 4 passen nicht hinein. Unter 0,55
  meldet sich das Feuer («wird schwach»), bei 0 ist es aus: Dann gart nichts, und nach dem Nachlegen bleibt die Platte noch
  7 Sekunden schwach. Der goldene Pfeil rät unter 1,25 zum nächsten Scheit.
- **Holz:** Neben dem Ofen liegt eine Beige mit 5 Scheiten (Platz für 9). An der Ofentür legt ein Druck mit leeren Händen eines davon nach, sobald das Feuer eines verträgt.
  Ist die Beige leer, holt man draussen auf der Terrasse einen Arm voll (4 Scheite) und legt sie auf die Beige.
- **Das Ei** schlägt man am Pfannenrand auf (Minispiel): Knopf (oder Leertaste) halten, loslassen. Die Kraft
  steigt in 1,15 Sekunden von 0 auf 1. Unter 0,36 hält die Schale (nochmals), bis 0,74 gibt es ein sauberes Spiegelei, darüber
  platzt das Gelbe, und es liegt Schale im Ei: Das sieht der Gast als Dreck (0,3), wenn nichts darüber liegt. Das Spiegelei
  brät nur von unten und wird nicht gewendet. Die Rösti geht wie im Ochsen.
- **Das Fondue:** Käse vom Rad und Brot vom Laib auf dem Brett würfeln; der Käse kommt ins Caquelon auf dem Ofen, das Brot ins
  Körbchen daneben. Ein Würfel von 3 cm schmilzt bei gutem Feuer in etwa 20 Sekunden (schwach halb so schnell, zu heiss 1,4-mal;
  dickere Stücke im Quadrat langsamer: Ein ganzer Keil schmilzt kaum). Ab 30 % geschmolzen will es **in Achten gerührt** werden:
  Bleibt die Acht allein 24 Sekunden aus (zu zweit 21, zu dritt 19, zu viert 18; bei zu heissem Feuer zählt die Zeit 1,8-fach),
  **scheidet es**. Ab 60 % dieser Frist meldet es sich. Jede Acht stellt die Uhr auf null und hilft beim Schmelzen; öfter als
  alle 0,4 Sekunden zählt keine. Im Kreis rühren zählt nicht, und wer zu wild rührt, dem schwappt ein Klecks auf den Boden.
  Ein geschiedenes Fondue binden 5 Achten wieder. **Glatt** ist es, wenn aller Käse geschmolzen und nichts geschieden ist.
- **Das Caquelon** nimmt man vom Ofen (das Brot kommt mit) und trägt es an den Tisch dessen, der bestellt hat. Geläutet wird
  dafür nicht. Dort bleibt es stehen, auch wenn die beiden gegangen sind: Solange das leere Caquelon nicht abgeräumt und
  zurück auf dem Ofen ist, bleibt der Platz gesperrt. Der Gast sieht, was er auf jedem Teller sieht (roh, zu wenig, zu
  grosse Stücke), und dazu, ob es **geschieden** ist.
- **Käse klebt:** Wer mit dem vollen Caquelon rennt, verliert alle 2,2 Sekunden einen Klecks. Eine Käsepfütze lässt niemanden
  ausrutschen: Wer hineintritt, klebt 1,4 Sekunden und kommt nur mit 38 % des Tempos voran. Der Mopp wischt sie weg (wer ihn
  trägt, klebt nicht). Ein fallen gelassenes volles Caquelon gibt eine Pfütze, und das Brot liegt daneben.
- **Die Gondel:** Am ersten Tag kommt sie einmal (nach etwa 150 Sekunden), am zweiten zweimal (etwa 62 und 195), jeweils ± 10.
  20 Sekunden vorher gibt es einen Gong und eine Ansage, und man sieht sie am Seil steigen. Dann steigen allein 2 Leute aus, zu
  zweit 3, sonst 4, im Abstand von 1,1 Sekunden; ab 8 Sekunden vorher kommt sonst niemand. Sie warten 1,3-mal so geduldig.
  Sind alle aus der Gondel bedient, legt die Bergbahn 12 Franken drauf, und es gibt einen halben Stern.
- **Paare:** Ein Fondue bestellt immer ein Paar, und es braucht einen ganzen freien Tisch. Einer bestellt und zahlt, die
  Begleitung setzt sich gleich hin. Am zweiten Tag sind die ersten zwei jeder Gondel ein Paar; zu Fuss kommt eines zu zweit
  mit 25 % (zu dritt 30 %, zu viert 35 %), allein nie. Mit der letzten Gondel kommen Schuss-Beat und Skilehrerin Corina:
  Bekommt ihr Fondue mindestens die Note 6, macht er ihr den Antrag, sie sagt Ja, und es gibt 20 Franken Trinkgeld.
- **Zeitung:** «Gipfel-Bote». Titel, die es nur hier gibt: Heizer vom Dienst (nachgelegte Scheite), Achterbahn im Caquelon
  (gerührte Achten), Eierflüsterer (Eier ohne Schale aufgeschlagen), Hüttenglöckner; dazu der Röstikönig aus dem Ochsen.
### Hochzeit am See (Festzelt, Stufe 12)

- **Ein einziges Fest** von höchstens 420 Sekunden in drei Akten, und danach wird gezahlt (4. Akt). Keine Speisekarte, keine Tische,
  kein Herd, kein Wein, kein Hummer, keine Küchenbesichtigung, kein Kritiker, keine Wünsche, keine gekauften Geräte. Im Zelt stehen das
  Brautpaar, Brautmutter Rosmarie, Noldi und 8 Gäste (ab zwei Köchen 9); dazu tanzt neben dem Brautpaar 1 Paar (zu dritt und zu
  viert 2). Der Akt und seine Zeit stehen oben rechts unter den Sternen.
- **Akt 1, Apéro (bis Sekunde 150).** Auf dem Belegplatz steht ein Goldtablett mit 6 nackten Böden; neue gibt es am Blechwagen.
  - **Belegen** (Minispiel): Lachsrose, Käse mit Tomate, Cremetupfer wechseln sich ab. Der Belag pendelt unter dem Zeiger und
    fällt mit dem Schwung, den er hat. Höchstens 2 cm neben der Mitte: schön. Bis 4,5 cm: schief. Weiter daneben: ein Klecks auf dem
    Tablett, und der Boden bleibt nackt.
  - **Wer will:** Höchstens 3 Gäste zugleich wollen ein Häppchen (zu zweit 4, zu dritt 5, zu viert 6), der erste nach 5 Sekunden,
    die letzten bis 12 Sekunden vor der Rede. Sie warten 45 Sekunden (danach: ein halber Stern weg, mit Namen; der ganze Apéro kostet so höchstens zwei Sterne) und sind nach einem
    Häppchen 14 bis 26 Sekunden satt. Kommt das Tablett auf 95 cm heran, greift der Nächststehende nach 0,4 Sekunden zu; im Spurt
    bedient man niemanden.
  - **Was es bringt:** 4 Franken, schön belegt 2 Trinkgeld dazu. Ein nackter Boden bringt nichts, kostet aber auch nichts. Ein
    Häppchen, das am Boden lag, bezahlen die Gäste trotzdem («schmeckt nach Parkett»).
  - **Die Brautmutter** macht ihre Runde, nimmt sich das schönste Häppchen und merkt alles: Ein nackter Boden oder eines vom Boden
    kostet bei ihr einen halben Stern. Was im Festzelt am Boden liegt (Häppchen, ein Tortenstock), findet sie auf 1,5 m: ein halber
    Stern. Steht ein Koch höchstens 60 cm davor, sieht sie nur seine Schuhe.
  - **Das Tablett wackelt** (rechnet der Browser dessen, der trägt; die Wasserwaage zeigt es): Anlaufen und Anhalten verträgt es,
    eine Kehrtwende, Zickzack oder ein Spurt nicht (eine Kurve um die Ecke geht). Dann rutscht alle 0,35 Sekunden ein Stück vom Tablett. Auch die
    Parkettkante und das Kabel geben einen Stoss: Wer gerade und ruhig darübergeht, merkt nichts.
  - **Tanzpaare** drehen sich über das Parkett. Wer ihnen auf 62 cm in die Mitte läuft, wird herumgewirbelt: 2 Stücke fliegen vom
    Tablett, danach hat man 4 Sekunden Ruhe. Das kostet nichts, solange niemand findet, was am Boden liegt.
  - **Noldi** streunt herum und stibitzt im Vorbeigehen 2 Häppchen vom Tablett, höchstens alle 16 Sekunden.
  - **Aufheben:** Mit einem Tablett in der Hand kommt ein Häppchen dreckig zurück aufs Tablett, mit leeren Händen steckt man es ein.
- **Akt 2, die Rede (Sekunde 150 bis 240).** Wer noch wartete, hört zu; die Tanzpaare stehen still. Jetzt wird die Torte gebaut.
  - **Stöcke:** In jeder Kühlkiste liegt einer (gross, mittel, klein), und sie kommen in dieser Reihenfolge auf den Rolltisch. Im
    Minispiel hängt der Stock schwer am Zeiger und pendelt; ein Klick setzt ihn ab. Mehr als 8,5 cm neben der Mitte: Er rutscht
    wieder ab und man versucht es noch einmal. Fällt ein Stock zu Boden, hat er eine Delle (kostet nichts, solange er nicht im Festzelt liegen bleibt).
  - **Rosen:** Stehen alle drei, steckt jeder Klick auf die Torte eine Rose dorthin, 8 Stück. Dann ist die Torte fertig.
  - **Vorbauen** darf man schon im Apéro; losschieben erst ab der Rede. Steht die Torte vor dem Ende der Rede im Festzelt, bricht
    der Bräutigam ab, und der dritte Akt beginnt sofort. 30 Sekunden vor dem Ende kommt eine Warnung.
- **Akt 3, der Einzug (ab Sekunde 240).** Jetzt darf die Torte auch unfertig los (die Braut merkt es: kein halber Stern dazu).
  Solange sie nicht steht, hält der Bräutigam die Gäste hin, und alle 20 Sekunden geht ein halber Stern, höchstens viermal.
  - **Der Rolltisch** fährt vor einem her, mit 82 % des Lauftempos. Er stösst an Möbel und Wände und passt durch die Tür. Mit Q
    lässt man ihn stehen. **Die Torte schwankt** wie das Tablett: Eine Kehrtwende oder ein Spurt kippt den obersten Stock
    zu Boden (ein halber Stern, seine Rosen sind hin, und die Brautmutter findet ihn obendrein). Kabel und Parkettkante geben
    einen Stoss: geradeaus und in ruhiger Fahrt harmlos, in der Kurve oder gleich nach dem Anfahren nicht. Steht ein zweiter Koch auf 1,25 m beim Rolltisch,
    schwankt alles 2,4-mal weniger. Ist die Torte in der Küche, liegt in der Kühlkiste Ersatz für einen verlorenen Stock.
  - **Die Torte steht** auf dem Teppich; Brautpaar und Brautmutter stellen sich dazu, die Braut plaudert noch. Das Tortenmesser
    liegt in der Küche. **Noldi:** Ist 4,5 Sekunden (allein 10 Sekunden) lang kein Koch näher als 2,3 m bei der Torte, beisst er hinein, auf der Seite
    der Braut. Nach 9 Sekunden ein zweites Mal, dann ist er satt. Die Lücke allein kostet nichts.
  - **Verstecken:** «Torte drehen» dreht sie um ein Viertel (die Braut sieht eine Lücke, die ihr weniger als 109° abgewandt ist:
    Es braucht also zwei Vierteldrehungen), «Rose vor die Lücke stecken» deckt sie zu (2 Reserve-Rosen). Über der Torte steht,
    ob die Braut die Lücke sähe.
  - **Das Urteil:** Setzt jemand das Messer an, schaut die Braut hin, ein einziges Mal. Sieht sie eine Lücke: ein ganzer Stern weg.
    Sonst ein halber dazu, wenn die Torte drei Stöcke und mindestens vier Rosen hat.
  - **Anschneiden** (Minispiel): Das Messer kreist über der Torte, jeder Klick ist ein Schnitt von der Mitte zum Rand. Es braucht
    so viele Schnitte wie Stücke: 8 (zu zweit 10, zu dritt und zu viert 12). Nach dem ersten zeigen goldene Punkte, wo die übrigen
    hingehören. Schnitte, die näher als 9° beieinanderliegen, rutschen ab.
  - **Verteilen:** 4 Stücke passen aufs Goldtablett. Wer Torte bekommt (Brautpaar, Brautmutter, die stehenden Gäste), hat ein
    Ausrufezeichen und wartet 85 Sekunden. Ein Stück bringt 9 Franken; weicht es höchstens 30 % vom gerechten Mass ab, 3 Trinkgeld
    dazu; ist es kleiner als 55 %, nur 4. **Das erste Stück gehört der Braut:** ein halber Stern dazu. Wer vergeblich wartet, kostet
    einen halben Stern. Ein Stück, das am Boden lag, kommt zurück aufs Tablett: Die Gäste merken nichts, Braut und Brautmutter
    schon (ein halber Stern).
- **4. Akt, die Rechnung:** Haben alle ihre Torte, wird angestossen, und die ganze Gesellschaft stellt sich zur Polonaise auf: zuvorderst Brautmutter Rosmarie, dann das
  Brautpaar, zuletzt Noldi. Auf dem Rolltisch steht der Rechnungsdrucker, und Rosmarie will zahlen, was abgemacht war (die Pauschale: 1'800 Franken bei fünf Sternen, sonst
  entsprechend weniger). Gefeilscht wird wie am Tresen, nur mit Papier:
  - **Jeder Druck ist ein Posten mehr** («Luft im Zelt», «Applaus», «Schweigen über die Torte», wenn Noldi genascht hat). Der Streifen wird länger und die Rechnung um ein
    Fünftel teurer. Rosmarie sagt zu jedem Posten, was sie davon hält. Greift sie nach der Rechnung (4,6 Sekunden, jedes Mal etwas schneller), zahlt sie, was draufsteht.
  - **Zu viel** (meist nach fünf bis acht Posten, jedes Fest anders): Sie fällt um, und mit ihr die ganze Polonaise. «Torte ins Gesicht!» weckt sie. In einem von vier Fällen
    weiss sie danach von nichts mehr, und die Rechnung fängt wieder oben an.
  - Weckt sie neun Sekunden lang niemand, oder fällt sie zum dritten Mal, zahlt der Brautvater, aber nur, was abgemacht war. Weniger als das gibt es also nie.
  - Sie greift erst zu, wenn ein Koch bei der Torte steht. Kommt keiner, nimmt sie die Rechnung nach 14 Sekunden selbst.
  - Danach tanzt die Polonaise 7 Sekunden davon, und der «Seebote» erscheint: mit einem Bild vom Umfallen und der ganzen Rechnung.
- **Reicht die Torte nicht,** gehen die Wartenden leer aus (je ein halber Stern, höchstens anderthalb), und auf der Rechnung stehen nur 40 % der Pauschale. Bekam höchstens
  die Hälfte ein Stück, gibt es gar nichts. Spätestens nach 420 Sekunden ist die Torte verteilt oder nicht; das Zahlen dauert danach höchstens noch 130 Sekunden.
- **Wer mitten im Fest dazukommt,** steht im Küchenzelt und holt sich ein Tablett vom Blechwagen. Geht die Verbindung dessen weg, der
  die Torte schiebt, steht der Rolltisch wieder in der Küche.
- **Die Schlagzeile** nennt das Auffälligste: die umgefallene Polonaise, die entdeckte Lücke, Gäste ohne Torte, den verlorenen Stock, die vertuschte Lücke,
  vier und mehr Häppchen am Boden, einen frechen Posten der Rechnung, die verspätete Torte, krumme Stücke, sonst das gelungene Fest. Die Zeitung zählt Häppchen,
  Tortenstücke, wer leer ausging und was am Boden landete.

### Speisewagen (Panoramazug, Stufen 13 und 14)

- **Zwei Fahrten** zu je 340 Sekunden nach Fahrplan: 10 Sekunden am Abfahrtsort, dann fünf Strecken zu 58 Sekunden, dazwischen
  vier Halte zu 10 Sekunden. Fahrt 1: Bahnhof am See, Rüebligen, Nebelbrugg, Chäsiwil, Gletschwil, Schoggikon. Fahrt 2:
  Schoggikon, Murmeliwil, Föhnlingen, Kuhglockingen, Doppelrahm, Nobligen. An der Endstation steigen alle aus, und der
  «Fahrplan-Bote» erscheint. Tischservice in sechs Nischen; keine Karten, kein Wein, kein Hummer, kein Kritiker, keine Wünsche,
  keine gekauften Geräte. Oben rechts steht immer der nächste Halt, die Zeit bis dorthin und welche Tische dort aussteigen («Tische 1, 2 steigen in Rüebligen aus»).
- **Gerichte:** Tomatensuppe mit Brötli (98 Franken, es ist schliesslich ein Zug: Tomate in vier Stücken gekocht und gesalzen, dazu ein Brötli aus dem Korb).
  Auf der zweiten Fahrt dazu Schokoladentorte (84 Franken: ein Stück auf dem Teller) mit Kaffee (18 Franken).
- **Halte.** Gäste steigen nur an Halten zu, auch am Abfahrtsort: je Halt höchstens 2 (zu zweit und zu dritt 3, zu viert 4),
  solange eine Nische frei ist (besetzt sind höchstens 2, zu zweit 3, zu dritt 4, zu viert 5). Erst steigt aus, wer angekommen
  ist, 2 Sekunden später wird zugestiegen.
  - **Jeder Gast hat ein Ziel.** Es steht über seinem Kopf («bis Chäsiwil»; rot «nächster Halt Chäsiwil», sobald es der nächste
    ist). Wer Suppe bestellt, fährt 2 oder 3 Halte weit, wer Torte bestellt, 1 oder 2; wer am Abfahrtsort einsteigt, fährt am
    weitesten. Seine Geduld ist genau die Zeit bis zu seinem Halt (66 bis 204 Sekunden): Der Balken am Zettel zeigt die Strecke.
  - **An seinem Halt steigt er aus.** Wartet er noch aufs Bestellen oder aufs Essen, kostet das einen halben Stern (mit Tisch
    und Grund). Isst er gerade, ist er in 1,5 Sekunden fertig und zahlt.
  - Reicht die Strecke für ein Gericht nicht mehr (die Suppe braucht noch 2 Halte), bestellt es niemand mehr: Am letzten Halt
    vor der Endstation gibt es nur noch Torte, und auf der ersten Fahrt steigt dort niemand mehr zu.
- **Kurven** stehen im Fahrplan: auf der ersten Fahrt eine auf der ersten Strecke (30 Sekunden nach der Abfahrt) und zwei auf
  jeder weiteren (nach 15 und 38 Sekunden), auf der zweiten Fahrt zwei auf jeder Strecke (nach 15 und 38 oder nach 12 und 44
  Sekunden), je ± 3 Sekunden. Nach welcher Seite es zieht, ist Zufall. 3,2 Sekunden vorher pfeift es, oben steht «Kurve in
  3 · gleich zieht es alles nach links», und in der Ich-Sicht neigt sich die Landschaft. Dann zieht es 3 Sekunden lang:
  - **Vom Brett rollt,** was rund und ganz ist (ganze Tomaten, Brötli), über die Reling auf den Boden, wenn es zum Gang hin
    zieht (die Bretter stehen auf der rechten Zeile: also wenn es nach links zieht). Was geschnitten ist, hält die Messingreling,
    und ein Brett, an dem gerade jemand schneidet, ist bewacht.
  - **Was am Boden liegt,** rutscht mit 1,1 m/s nach aussen, bis etwas im Weg steht.
  - **Die eigene Figur** zieht es sanft mit (2,6 m/s²). Wer in der Kurve spurtet, den trägt es hinaus: Er fällt hin und verliert,
    was er trägt. Wer geht oder steht, bleibt stehen.
  - **In den Minispielen** zieht es Messer und Kanne zur Seite (3,4 m/s²), und die Suppe schwappt stärker.
- **Suppe tragen.** Aus dem Topf kommt sie voll in den Teller (Pegel 100 %). Die Welle im Teller rechnet der Browser dessen, der
  trägt: Anfahren, Bremsen, Haken und Kurven stossen sie an, und steht der Spiegel zu schräg, schwappt es über. Unten im Bild
  zeigt ein Teller den Spiegel und den Pegel. Ruhig gehen und in der Kurve stehen bleiben reicht.
  - Unter 55 % sieht der Gast einen halb leeren Teller (Makel «Suppe halb verschüttet», Gewicht 1,5, mit eigenen Ausreden).
  - Je 30 % Verschüttetes liegt eine Pfütze am Boden.
  - Wer mit mindestens 92 % am Tisch ankommt, sammelt für den Titel «Suppenkapitän».
  - Je Meldung nimmt die Küche höchstens 25 % an. Die Blechköche der Prüfungen verschütten nichts.
- **Torte schneiden** (zweite Fahrt). Die Torte steht unter der Glasglocke auf der rechten Zeile, eine ganze hat 360°.
  Man stellt sich mit einem sauberen Teller davor (Minispiel): Das Messer hinkt dem Zeiger nach und schwingt, jeder Schienenstoss (alle 1,25
  Sekunden) schlägt es aus, und in der Kurve zieht es zur Seite. Ein Klick schneidet.
  - **Recht** ist ein Stück von 30° bis 52°: Das zeigt der goldene Bogen am Tortenrand.
  - **Hauchdünn** (unter 25°): Der Gast findet, es fehle etwas, ausser es kommt ein zweites Stück dazu.
  - **Für den Kondukteur** (über 58°): Der Gast staunt, es kostet nichts, aber die Torte ist schneller weg. Dünner als 4° und
    dicker als 72° schneidet das Messer nicht.
  - Ist weniger als ein rechtes Stück (30°) übrig, kommt sofort eine frische Torte unter die Glocke: 12 Franken aus der Kasse.
- **Kaffee einschenken** (zweite Fahrt, Minispiel am Tisch). Wer Torte bestellt, will Kaffee dazu. Die Kanne steht auf der
  Wärmeplatte der linken Zeile und reicht für 4 Tassen; zurück auf der Platte wird sie aufgefüllt. Am Tisch folgt die Kanne dem
  Zeiger, halten giesst (in 2,4 Sekunden wäre die Tasse voll), und jeder Schienenstoss versetzt die Kanne.
  - **Gut** ist die Tasse von 60 % bis 92 %: 18 Franken und 9 Franken Trinkgeld. Darunter gibt es nur den Preis, unter 30 % («ein
    Schluck») die Hälfte, über 92 % («randvoll») den Preis ohne Trinkgeld.
  - **Daneben:** Ab 18 % einer Tasse auf dem Tischtuch merkt es der Gast: 12 Franken Abzug und kein Trinkgeld. Ab 60 % tropft
    es auf den Boden (Pfütze).
  - Wer die Torte hat und noch keinen Kaffee, isst 10 Sekunden länger. Kommt der Kaffee nie, zahlt er 4 Franken weniger.
  - Fällt die Kanne zu Boden, ist der Kaffee draussen (Pfütze). Steigt der Gast aus, steht für den nächsten eine frische Tasse da.
- **Tunnel** (zweite Fahrt): auf der zweiten und der vierten Strecke, 26 Sekunden nach der Abfahrt. 3 Sekunden vorher steht es
  oben, dann ist es 6 Sekunden dunkel: Hell bleibt es nur um die Tischlampen und die Deckenlampen. Wer im Dunkeln serviert,
  dem schaut der Gast weniger genau auf den Teller, und einen halb leeren Suppenteller sieht er gar nicht.
- **Kondukteur Pünktli** macht nach Fahrplan seinen Kontrollgang durch die Küche: auf der ersten Fahrt auf der vierten Strecke,
  auf der zweiten auf der dritten und der fünften, je 4 Sekunden nach der Abfahrt. Er meldet sich 4,5 Sekunden lang in der
  Wagentür an, geht durch den Gang in die Küche und schaut sich um. Was er sieht, kostet wie bei der Küchenbesichtigung:
  Essen am Boden, eine Pfütze, Scherben oder Kohle im Topf je einen halben Stern, Feuer einen ganzen. Mehr als 2 Dinge
  schreibt er auf einem Gang nicht auf. Ist der Boden frei, gibt es Lob.
- **Amalie Muncler** steigt auf der zweiten Fahrt am zweiten Halt (Föhnlingen) zu, bestellt Torte und fährt bis zur Endstation.
  Danach geht die Laufbahn im Finale weiter.
- **Titel in der Zeitung:** Suppenkapitän (randvolle Teller), Tortenchirurg (Stücke, die weder hauchdünn noch zu dick sind),
  Kannenkünstler (gute Tassen ohne einen Tropfen daneben).
