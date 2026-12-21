# Spielregeln

Alle Zahlen stehen in `src/gemeinsam/daten.js`, der Ablauf in `src/gemeinsam/kueche.js`. Ändert sich dort etwas
Wichtiges, hier nachführen.

## Ein Abend

- 19:00 bis 23:00 Uhr dauert **5½ Minuten** (330 s), danach werden die letzten Gäste noch fertig bedient. Dann kommt die Zeitung.
- Angefangen wird mit **5 Sternen** (gezählt in halben). Bei 0 Sternen ist sofort Schluss: «SKANDAL!», Abend nochmals versuchen.
- Wer den Abend übersteht, hat beim nächsten Mal Abend 2, 3, … Der erreichte Abend bleibt im Browser gespeichert, ebenso der
  höchste Tagesumsatz («Neuer Rekord!») und die eigene Titelsammlung.
- Auf der Startseite wählt man unter «Welcher Abend?», womit es weitergeht: von 1 bis zum höchsten erreichten. Das gilt für allein und mit
  Freunden. Wer in eine andere Küche kommt, spielt deren Abend.
- Ab Abend 2 wird vorher gewählt, was heute anders ist (siehe unten).

| Köche | Gäste gleichzeitig | neuer Gast alle | Geduld beim Bestellen | Geduld aufs Essen | Teller im Haus |
|---|---|---|---|---|---|
| 1 | 2 | 34 s | 140 s | 200 s | 4 |
| 2 | 3 | 22 s | 110 s | 175 s | 5 |
| 3 | 4 | 16 s | 95 s | 160 s | 6 |
| 4 | 4 | 12 s | 85 s | 150 s | 6 |

Der allererste Gast hat 60 s mehr beim Bestellen und 50 s mehr beim Essen. Am ersten Abend lässt sich der zweite Gast länger Zeit
(allein 65 s, zu zweit 40, sonst 24 und 16): zuerst einmal ein Gericht kennenlernen. Aufs Essen wartet niemand gleich lang: am ersten
Abend volle Geduld, danach jeden Abend 5 % weniger (nie unter 70 %).

Wer bestellen will, hat schon einen Zettel («will bestellen») mit Geduldsbalken, den man überall sieht, auch in der Küche und im
Minispiel. Bei 35 % Restgeduld kommt für alle eine Meldung mit Ton: «Tisch 2 wird ungeduldig: …».

## Gerichte

| Gericht | Preis | ab Abend | Was drauf muss |
|---|---|---|---|
| Steak Muncler | 48 | 1 | Steak gebraten, Kartoffel in 4 Stücken gebraten, Sauce |
| Salade Élégante | 26 | 1 | Tomate in 4, Gurke in 5 Stücken, roh, Dressing |
| Steak Royal | 46 | 2 | Steak gebraten, Karotte in 5 Stücken gekocht, Sauce |
| Pot-au-feu 1897 | 34 | 2 | Karotte 4, Kartoffel 4, Zwiebel 3, alles im Topf, salzen |
| Poêlée Grand-mère | 36 | 3 | Kartoffel 4, Karotte 4, Zwiebel 3, alles gebraten |
| Tartare 1897 | 52 | 4 | Steak roh in 8, Zwiebel roh in 4 Stücken |
| Steak Frites | 58 | 5 | Steak gebraten, Kartoffel in 10 Stücken gebraten, Sauce |
| Potage Rouge | 38 | 6 | Tomate 4, Karotte 3, Zwiebel 2, alles im Topf, salzen |
| Carpaccio Vert | 34 | 7 | Gurke in 10 feinen Scheiben, Tomate in 4, roh, Dressing |

## Was heute anders ist

Ab Abend 2 liegen vor jedem Abend **drei Karten** auf dem Tisch, dazu «Ein ganz normaler Abend, bitte». Jeder Koch hat eine Stimme
(Tippen oder Tasten 1 bis 4), umentscheiden geht. Haben alle gewählt, gewinnt die Karte mit den meisten Stimmen, bei Gleichstand lost
das Spiel. Nach der ersten Stimme wartet es höchstens 20 s auf die anderen. Es liegen immer die Karten da, die man am längsten nicht
hatte, die von gestern zuletzt. Was man schon gespielt hat, merkt sich der Browser, auch für das nächste Mal. **Ab Abend 8 hat jede Karte
zwei Überraschungen.** Die Zuschläge multiplizieren sich.

| Karte | ab | Gäste zahlen | Geduld | Was anders ist |
|---|---|---|---|---|
| Vollmond | 2 | +20 % | +10 % | Schwerkraft ein Drittel, in den Minispielen und beim Laufen und Werfen |
| Frisch gebohnert | 2 | +30 % | +15 % | Man gleitet weiter (gut 1½ m) und prallt an Möbeln ab; wer mit Anlauf hineinrutscht, fällt um. Auch auf dem Brett und Teller rutscht alles |
| Riesengemüse | 2 | +20 % | +40 % | Gemüse anderthalbmal so gross, anderthalbmal so viele Stücke auf dem Zettel |
| Zwillingstreffen | 3 | +20 % | +35 % | Gäste kommen zusammen, sehen gleich aus und bestellen dasselbe |
| Der Nachtzug | 3 | +30 % | +15 % | Erste Fahrt nach 22 bis 38 s, dann alle 42 bis 58 s. 3.4 s vorher läutet es, dann bebt es 5.5 s: Wer läuft, stolpert, und in Pfanne und Teller hüpft alles. Stehen und arbeiten ist sicher |
| Fünf Espresso | 3 | +30 % | −15 % | Gehtempo ×1.6, Gäste kommen und essen schneller, die Hand zittert in den Minispielen |
| Verknotete Schürzen | 3, ab 2 Köchen | +50 % | +40 % | Ein Gummiband verbindet die Köche, auch durch die Schwingtür. Frei sind 5 m, dann zieht es; ab 1.4 m Dehnung reisst es jemanden aus dem Minispiel (die Arbeit bleibt liegen) |
| Stromausfall | 4 | +30 % | +15 % | Nur Kerzenlicht um den Koch und in den Minispielen um die eigene Hand. Der Gast sieht auch weniger |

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

Am Schluss steht in der Zeitung, wie der Abend lief, mit Fotos aller Teller. Jeder Koch bekommt **einen eigenen Titel** für das, was er
mehr als üblich getan hat («Saucenbaron: 4 Liter Sauce vergossen», «Die Abrissbirne», «Plagegeist», «Sommelier»). Es gibt 22, und jeder Browser sammelt
die eigenen. Dazu steht da, was morgen neu ist.

## Wege und Knöpfe

Laufen (WASD, Pfeile oder Daumen), `E` die naheliegende Aktion, `F` die zweite, `Q` packen, werfen und plagen, `Leertaste` Anlauf,
`T` rufen (sieben Rufe, der letzte ist «BUH!»), `Esc` Menü. Der goldene Pfeil zeigt, was gerade am meisten hilft. Er ist nur ein Vorschlag und lässt sich ausschalten.

**Ich-Sicht** (Vorgabe; `V` oder das Menü schaltet zum Blick von oben und zurück): Die Maus dreht den Blick, man läuft mit WASD dorthin,
wohin man schaut, die Pfeiltasten links und rechts drehen ebenfalls. Linke Maustaste = `E`, rechte = `Q`. Bedient wird, was man ansieht.
Auf dem Handy läuft der linke Daumen und der rechte wischt den Blick. Wer hinfällt, sieht die Küche schief vom Boden; wer getragen oder
geworfen wird, schaut von dort, wo er gerade ist. Man sieht die eigenen Hände und was sie halten. Die andern sehen am Kopf, wohin man
schaut (hoch, hinunter, zur Seite). Ein Minispiel zeigt die Arbeitsfläche von der Seite, an der man gerade steht.

Man trägt immer **ein** Ding: Stücke, einen Teller, Löscher, Mopp, eine Flasche Wein, den Hummer oder einen Kollegen.

## Minispiele

- **Schneiden:** Das Messer folgt der Maus oder dem Finger. Ein Zug ist ein Schnitt, genau dort, wo man zieht. Stücke kullern
  weg und können vom Brett fallen.
- **Braten:** Klicken oder tippen wendet ein Stück, Ziehen schiebt es, Schwenken wirft alles hoch (auch daneben). Hitze klein, mittel, gross.
  Die Unterseite sieht man nicht, darum zeigt ein Rand, was zu tun ist: **golden = wenden, rot = gleich schwarz, grün = gar.** Ist alles
  gar, heisst der Knopf «Herausnehmen», und man hat die Stücke gleich in der Hand. Vorher heisst er «Kurz weg – brät weiter».
  Wenden klappt fast immer (95 bis 100 %): Der Wurf wird vorausgerechnet, bis eine hellere Seite unten liegt. Schwenken bleibt Glückssache.
- **Kochen:** umrühren und salzen, am Schluss ebenfalls «Herausnehmen». 34 s ohne Umrühren (bei mittlerer Hitze), dann kocht der Topf über und macht eine Pfütze.
- **Anrichten:** Stücke verschieben und drehen, Sauce giessen, Petersilie und Salz streuen. «Blick des Gastes» zeigt, was er gleich sieht.
  Oben steht, was ihm noch auffallen würde. **Das kostet hier noch nichts**, es zählt erst am Tisch.
- **Abwaschen:** schrubben, bis der Teller quietscht. Dreckige Stücke kann man dort auch abspülen.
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
Löschen: Löscher neben der Schwingtür holen und Knopf halten. Oder einen Kollegen darüberwerfen, das geht auch.
**Gelöscht ist gelöscht:** Die Platte ist danach aus, und das Verkohlte fängt nicht von selbst wieder an. Sie geht wieder an, sobald man
etwas Neues hineinlegt oder weiterbrät.

## Der Gast

Beim Servieren schaut er den Teller an. `sicht.js` schickt dafür von seinem Platz Strahlen auf den Teller: **Was er nicht sieht,
gibt es nicht.** Aus jedem Makel wird ein Abzug von der Note (Start 10):

| Makel | Abzug | Makel | Abzug |
|---|---|---|---|
| verbrannt, innen roh, vom Boden, fehlt, nicht bestellt, versalzen | 3 | ohne Salz, ertränkt in Sauce, ohne Sauce | 1.5 |
| verkocht, zäh, riesengross, Sonderwunsch vergessen | 2 | Petersilien-Wald | 1 |

- Fällt ihm etwas auf, fragt er den, der serviert hat. Drei feine Namen stehen zur Wahl, einer passt («Röstung Vésuve» für
  verbrannt). Richtig: nur noch 0.5 Abzug. Falsch: 1 Punkt zusätzlich weg. Zeit: 10 s.
- **Geld:** ab Note 8 voller Preis, darunter 25 % plus 7 % je Punkt. **Trinkgeld:** 6 je vertuschtem Makel, 8 ab Note 9, 14 für einen erfüllten
  Wunsch, bis 6 für Tempo. Alles mal den Zuschlag des Abends.
- **Sterne:** ab 8.5 +½, ab 6 nichts, ab 3 −½, darunter −1. Sie ändern sich genau dann, wenn der Gast den Teller angeschaut hat (rund
  2½ s nach dem Servieren oder gleich nach der Antwort), und die Meldung sagt, wer und warum: «Tisch 1 hat es gemerkt: Kartoffel verbrannt».
- Wer ungeduldig geht, kostet −1. Hat niemand seine Bestellung aufgenommen, nur −½.
- **Aurelius Feinzahn, Kritiker**, kommt ab Abend 3 einmal pro Abend (nach 150 s). Er hat 15 % weniger Geduld, zieht je Makel 0.5 mehr ab
  und will danach sicher in die Küche.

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
- Auch Essen kann man werfen. Wer freie Hände hat, fängt es. Es landet auch in Pfanne, Topf, auf dem Brett oder im Müll.
- Neugierige Gäste lassen sich packen und umrennen. Das kostet je −½ Stern.

## Streiche

Dieselbe Taste wie Packen und Werfen (`Q`, rechte Maustaste, am Handy «Plagen»): Steht ein Kollege nah genug (1.15 m, in der Ich-Sicht
muss man ihn ansehen), tut man ihm mit dem, was man trägt, etwas an. Der Knopf sagt, was. Zwischen zwei Streichen liegen 1.2 s.
Denselben Streich kann man demselben Kollegen erst nach einer Schonfrist wieder spielen (Schaum 14 s, Mopp 5 s, Wein 4 s, Hummer 7 s),
ein anderer geht sofort. So lange zeigt der Knopf wieder «Werfen».

| In der Hand | Streich | Was dem Opfer passiert |
|---|---|---|
| Löscher | einschäumen | 7 s Schaum vor den Augen (er rutscht langsam hinunter), die andern sehen eine Schaumhaube |
| Mopp | die Füsse wegwischen | fällt um, rutscht weg und lässt alles fallen |
| Weinflasche | Wein einflössen (kostet ein Glas) | 14 s Schwips: Das Bild schwankt, man läuft Bögen, hat Schluckauf, und im Minispiel zittert die Flasche |
| Hummer | den Hummer ansetzen | er hängt 4 s am Hintern: Man rennt im Zickzack, das Minispiel geht zu. Danach lässt er los und ist frei |
| nichts nötig | «BUH!» rufen (`T`, dann `7`) | wer näher als 1.9 m steht, erschrickt: Ein Stück hüpft aus der Hand oder vom Teller; im Minispiel hüpft alles, und die Flasche kippt |
| etwas werfen | treffen | wer keine Hand frei hat, fängt nicht: Essen und Wein geben 40 s einen Fleck auf der Jacke, Teller, Löscher und Mopp hauen um, der Hummer beisst sich fest |

- Erschrecken kann man jemanden nur alle 7 s, und «BUH!» wirkt höchstens alle 3 s.
- Streiche kosten nichts und bringen nichts, ausser in der Zeitung: «Plagegeist» und «Blitzableiter».
- Einziger Streich mit Folgen: ein Gast auf Küchenbesuch (siehe «Küchenbesichtigung»).

## Was sonst schiefgeht

- **Pfützen:** Wer hineinläuft, fällt und lässt alles fallen. Nach dem Aufstehen hat man 1.6 s Ruhe. Mit dem Mopp in der Hand rutscht niemand aus.
- **Teller kaputt:** Scherben am Boden, nach 18 s steht ein neuer Teller da.
- **Hummer:** haut frühestens nach 120 bis 200 s ab, höchstens **einmal** am Abend (ab drei Köchen zweimal). Wer allein kocht, hat ihn nie
  gleichzeitig mit einem Feuer oder einer Küchenbesichtigung am Hals. Er frisst, was am Boden liegt. Fängt ihn niemand, geht er nach 45 s
  (zu zweit 35, sonst 28) in den Saal: −½ Stern, alle Gäste 15 s ungeduldiger. Nach 12 s hat er genug gesehen und klettert von selbst
  zurück ins Becken. Danach gibt er 90 bis 150 s Ruhe. Nur wer einen Kollegen ins Becken wirft, weckt ihn sofort. Er findet um alle Möbel
  herum (`wegweiser` in `grundriss.js`); wer in ein Minispiel vertieft ist, macht ihm keine Angst.
- Keine sauberen Teller mehr: abräumen und abwaschen.
