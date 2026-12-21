# Muncler Cuisine · Orte für Version 16

Vorlagen des zweiten Agenten nach der Liste der Orte in `docs/STAND.md`. Die Bilder sind verlustfrei aus den PNG umgewandelt (WebP, volle Grösse, pixelgleich).

Die 24 Bilder der acht Restaurants sind Konzeptbilder und Modellvorlagen. Die gerenderten Materialien und Hintergründe sind aufwendiger als im Browser. Für den Bau zählen vor allem Silhouetten, Stationen, Farbflächen und Laufwege. Die Bilder zeigen mögliche Spielmomente. Zusätzliche Rezepte, Pannen und neue Animationen sind Vorschläge.

## Einstieg

- `Start.html` lokal öffnen. Die Bilder lassen sich einzeln gross öffnen.
- `Orte.json` enthält die acht Datensätze und die [Lagerhalle](#00--lagerhalle--die-lobby-der-muncler-ag) mit Bildpfaden relativ zum jeweiligen Ordner. Die Farben sind vorgeschlagene sRGB-Basiswerte vor der Beleuchtung.
- Das dritte Bild pro Ort zeigt von links nach rechts drei Gästetypen und zwei Gerichte. Die Gerichte sind zur besseren Lesbarkeit vergrössert.
- Als erste Prototypen eignen sich 01, 03 und 06. So lassen sich Tablettschiene, Portionierung und freier Tischservice getrennt erproben.

## Gemeinsame Formensprache

- Die Köche bleiben an weisser Haube, farbigem Band, runder Nase und Schürze erkennbar. Bei Gästen pro Figur ein grosses Merkmal am Kopf und eines am Körper wählen. Kleine Muster zu Farbflächen vereinfachen.
- Im bisherigen Three.js-Projekt lassen sich die Körper und Bewegungen aus `src/spiel/figuren.js` weiterverwenden. Tuba, Rucksack oder Schleier als Zusatzteile behandeln. Prüfen, ob die Figur damit sitzen, essen, den Kopf drehen und getragen werden kann. Für das Kind die Sitzhöhe gesondert prüfen.
- Die Referenz für die Skalierung ist eine vorhandene Kochfigur. In der schrägen Spielkamera zuerst die Route zwischen Vorrat, Herd, Anrichten und Ausgabe testen. Die Spielfigur und ihre Hände dürfen in der Ich-Sicht den Übergabepunkt nicht verdecken.
- Küche und Publikum sind getrennt für die Lesbarkeit inszeniert. Lage und Blickrichtung von Tür und Pass beim Modellieren abgleichen. Keine Wandposition aus den Einzelbildern voraussetzen. Das Finale behält den vorhandenen Grundriss.
- Licht und Schatten wie im bestehenden Spiel vorbacken. Nur die gut sichtbaren beweglichen Elemente separat halten. Fernsicht auf Busse, Chilbi, See und Berge in wenigen Kulissenebenen aufbauen. Für den Zug lassen sich nahe und ferne Ebenen in unterschiedlichem Tempo verschieben.
- Für den Aufstieg zuerst die Art der Ausgabe wechseln. Am Anfang stehen robuste Tabletts, danach Geschirr am Tisch und zuletzt weisses Porzellan mit Goldrand. Die Glocke am Pass und die runden Türfenster können als wiederkehrende Motive dienen.

## 01 · Letzte Ausfahrt — Autobahnraststätte

Ein Reisecar hält. Unter der flackernden Röhre warten die ersten roten Tabletts.

- **Küche** — Links lagern, hinten frittieren, an der Insel anrichten. Kaffee und Tabletts gehören direkt an die gelbe Durchreiche rechts.
- **Gästebereich** — Die Schiene links führt bis zur Kasse. Zwischen beiden gelben Tischen bleibt der Weg zum Fenster frei. Den Bus hinter der Scheibe als grosse Farbfläche zeigen.
- **Detail** — Das Warnschild steht neben der Pfütze. Eine Portion Pommes liegt genau dort, wo schon jemand gewischt hat.
- **Bauteile** — Rote Tabletts, Kaffeemaschine, Frittierkorb, Automat, Warnschild
- **Gäste** — Chauffeur mit rotweisser Kappe · Reisecar-Gast im Trainingsanzug · Mutter im gelben Mantel
- **Gerichte** — Schnitzel mit Pommes und Zitrone · Bratwurst mit Kartoffelsalat
- **Licht** — Regen am Morgen
- **Palette** — Senfgelb `#EBA329` · Ketchup `#B53622` · Creme `#EED7AB` · Petrol `#365456` · Stahl `#948779` · Boden `#64554B`

[Küche](01-Letzte-Ausfahrt/01-Kueche.webp) · [Gästebereich](01-Letzte-Ausfahrt/02-Gaeste.webp) · [Modellvorlage](01-Letzte-Ausfahrt/03-Figuren-und-Gerichte.webp)

## 02 · Chilbi — Imbisswagen

Die Blasmusik steht schon an der Klappe. Drinnen wollen zwei Köche gleichzeitig am Senf vorbei.

- **Küche** — Die U-Form hält die Mitte frei. Grill und Fritteuse links, Brötchen und Saucen unter der Klappe, Crêpeplatte rechts.
- **Gästebereich** — Der Weg der Gäste führt diagonal zur offenen Klappe. Die Stehtische rechts liegen ausserhalb der Schlange. Das Riesenrad bleibt Kulisse.
- **Detail** — Eine Bratwurst rollt unter dem Wagen hervor. Durch die Klappe sieht der Koch nur den oberen Rand der Tuba.
- **Bauteile** — Wagenhülle, Streifenmarkise, Glühbirnen, Papierboote, Tuba
- **Gäste** — Stammkundin mit Schürze · Kind mit Zuckerwatte · Tubist in roter Uniform
- **Gerichte** — Bratwurst im Brot mit Senf · Erdbeercrêpe in Papier
- **Licht** — Blaue Stunde
- **Palette** — Lack `#11766F` · Markise `#DA4038` · Vanille `#FFEDC3` · Lichter `#FFC64F` · Abend `#23345C` · Metall `#B3AAA0`

[Küche](02-Chilbi/01-Kueche.webp) · [Gästebereich](02-Chilbi/02-Gaeste.webp) · [Modellvorlage](02-Chilbi/03-Figuren-und-Gerichte.webp)

## 03 · Mensa — Berufsschule

Drei Kessel, drei Fächer. Die erste Erbse rollt schon unter den Schöpftisch.

- **Küche** — Kessel und Einsatzschalen stehen in derselben Reihenfolge. Die drei Farben der Beilagen helfen beim Portionieren. Hinten rechts bleibt der Weg zur Schwingtür frei.
- **Gästebereich** — Tabletts laufen links über die Rollen. Rechts stehen zwei Tischreihen und das Rückgaberegal. Zwischen Anstehen und Rückgabe genug Platz zum Kreuzen lassen.
- **Detail** — Die Uhr über der gelben Tür kündigt den Ansturm an. Der Schöpflöffel liegt am Boden.
- **Bauteile** — Kippkessel, Einsatzschalen, Dreifachtablett, Rollenbahn, Schulhausuhr
- **Gäste** — Lernender mit Kopfhörern · Studentin mit Rucksack · Bauarbeiter mit Helm
- **Gerichte** — Hackbällchen mit Stock und Erbsen · Penne mit Tomatensauce und Käse
- **Licht** — Kurz vor zwölf
- **Palette** — Mint `#8AAE93` · Sonnengelb `#F4BB2E` · Tablett `#517EB0` · Birke `#E8BB73` · Edelstahl `#B6AFA4` · Fenster `#36545B`

[Küche](03-Mensa/01-Kueche.webp) · [Gästebereich](03-Mensa/02-Gaeste.webp) · [Modellvorlage](03-Mensa/03-Figuren-und-Gerichte.webp)

## 04 · Goldener Ochsen — Dorfbeiz

Der erste Tischservice führt direkt an die Jassrunde. Alle vier wissen, wie die Rösti richtig geht.

- **Küche** — Gusseisenherd links, Rösti auf der Insel, Glocke am Pass. Der goldene Ochsenkopf markiert die Verbindung in die Stube.
- **Gästebereich** — Vom Durchgang zwischen Kachelofen und Theke gelangt man zum runden Stammtisch. Ein freier Stuhl zeigt, wo die Pöstlerin gleich Platz nehmen könnte.
- **Detail** — Eine Spur Zwiebelsauce führt vom Herd zur Glocke. Am Stammtisch hebt schon jemand den leeren Krug.
- **Bauteile** — Ochsentür, Kachelofen, Zapfhahn, Jasskarten, Karostoff
- **Gäste** — Bauer mit Federhut · Jasserin mit runder Brille · Pöstlerin mit Ledertasche
- **Gerichte** — Rösti mit Bratwurst und Zwiebelsauce · Älplermagronen mit Apfelmus
- **Licht** — Herbstnachmittag
- **Palette** — Tanne `#23452D` · Kupfer `#C1733D` · Karo `#B8342D` · Salbei `#929456` · Täfer `#75412A` · Putz `#F6DFBE`

[Küche](04-Goldener-Ochsen/01-Kueche.webp) · [Gästebereich](04-Goldener-Ochsen/02-Gaeste.webp) · [Modellvorlage](04-Goldener-Ochsen/03-Figuren-und-Gerichte.webp)

## 05 · Berghütte — Sonnenterrasse

Wenn die rote Gondel über dem Geländer auftaucht, bleibt nur noch wenig Zeit zum Nachlegen.

- **Küche** — Der schwarze Holzofen sitzt links neben dem Holzvorrat. Auf der Insel bleiben Käserad, Brot und Caquelon als drei klar lesbare Formen.
- **Gästebereich** — Die Ausgabe öffnet sich links zur Terrasse. Die Bänke stehen versetzt, damit der Weg für Skischuhe breit bleibt. Schnee nur entlang der Ränder.
- **Detail** — Die Gondel liefert die nächste Gruppe. Der erste Gast zieht einen viel zu langen Käsefaden aus dem Topf.
- **Bauteile** — Holzofen mit Glut, Scheite, Caquelon, Skiständer, Gondel
- **Gäste** — Skifahrer im blauen Anzug · Wanderer mit Bommelmütze · Skilehrerin in Rot
- **Gerichte** — Rösti mit Spiegelei · Käsefondue mit Brotwürfeln
- **Licht** — Wintermittag
- **Palette** — Arve `#D99B5F` · Emaille `#315C79` · Signalrot `#D5332C` · Schnee `#F4F8FB` · Eis `#99C9EF` · Ofen `#383536`

[Küche](05-Berghuette/01-Kueche.webp) · [Gästebereich](05-Berghuette/02-Gaeste.webp) · [Modellvorlage](05-Berghuette/03-Figuren-und-Gerichte.webp)

## 06 · Hochzeit am See — Festzelt

Zwei Hände am Tortenständer. Im Saal ist das erste Stück schon verschwunden.

- **Küche** — Links stehen Kühlkisten und Blechwagen. In der Mitte braucht die Torte rundum Platz. Der Weg vom Rolltisch zur Ausgabe bleibt frei von Zeltstangen.
- **Gästebereich** — Tische an den Rand, Tanzfläche in die Mitte. Seitlich am Paar vorbei führt ein längerer Weg zum Tortenwagen. Der Rosenbogen öffnet den Blick zum See.
- **Detail** — Die Torte neigt sich beim Tragen. Das fehlende Stück und ein paar Krümel verraten den kleinen Gast.
- **Bauteile** — Tortenetagen, Rolltisch, Lampions, Rosenbogen, Stuhlschleifen
- **Gäste** — Braut mit Rosenkranz · Bräutigam mit Fliege · Brautmutter mit rosa Hut
- **Gerichte** — Dreistöckige Rosentorte · Apérohäppchen auf Goldtablett
- **Licht** — Sommerdämmerung
- **Palette** — Zelt `#FFEBD1` · Rose `#DB8B8B` · Blätter `#617343` · Messing `#CD963E` · Parkett `#B37246` · See `#67658C`

[Küche](06-Hochzeit/01-Kueche.webp) · [Gästebereich](06-Hochzeit/02-Gaeste.webp) · [Modellvorlage](06-Hochzeit/03-Figuren-und-Gerichte.webp)

## 07 · Speisewagen — Panoramazug

Der Gang ist gerade. Die Strecke macht eine Kurve. Das erste Brötli ist schon unterwegs.

- **Küche** — Zwei parallele Arbeitszeilen flankieren den Gang. Links werden Teller gespült und Kaffee gekocht, rechts wird geschnitten und gebraten. Messingrelinge fangen Rutschendes auf.
- **Gästebereich** — Die Stirntür bleibt in der Bildmitte. Tischnischen und Gepäckablagen als wiederholbare Module bauen. Nur die Landschaft hinter den Fenstern bewegt sich.
- **Detail** — Ein loses Brötli rollt vor dem Kondukteur her. Derselbe Richtungswechsel ist am rutschenden Teller in der Küche zu sehen.
- **Bauteile** — Stirntür, Messingreling, Polsterbank, Gepäcknetz, Tischlampe
- **Gäste** — Reisende mit Blütenhut · Kondukteur mit Schirmmütze · Fotograf mit Kamera
- **Gerichte** — Tomatensuppe mit Brötli · Schokoladentorte mit Kaffee
- **Licht** — Sonnenuntergang
- **Palette** — Petrol `#174D5B` · Nussbaum `#754026` · Messing `#D79C42` · Leinen `#FFE9C6` · Abendrot `#F09561` · Uniform `#23334B`

[Küche](07-Speisewagen/01-Kueche.webp) · [Gästebereich](07-Speisewagen/02-Gaeste.webp) · [Modellvorlage](07-Speisewagen/03-Figuren-und-Gerichte.webp)

## 08 · Muncler Cuisine — Fünf-Sterne-Finale

Vor der Schwingtür prüft der Kritiker die Sauce. Dahinter hat sich der Hummer selbständig gemacht.

- **Küche** — Das bestehende Layout beibehalten. Gemüse links, Herd unter der grünen Haube, zwei Bretter auf der Mittelinsel, Spüle und Pass rechts. Die Ente markiert die Schwingtür.
- **Gästebereich** — Vier weisse Rundtische rahmen den roten Läufer ein. Flügel links, Porträts rechts. Für die Türpositionen und die tatsächliche Tischanordnung gilt der bestehende Spielraum.
- **Detail** — Der Kritiker sitzt mit freiem Blick auf die Tür. Der rote Hummer hebt sich deutlich vom grünen Schachbrett ab.
- **Bauteile** — Doppeltür, Ente, Flügel, Tischlampen, Hummer
- **Gäste** — Kritiker mit Monokel · Dame mit Perlenkette · Signora im goldenen Kleid
- **Gerichte** — Steak mit Kartoffeln und Jus · Fischfilet mit Karotten und Zitrone
- **Licht** — Abendservice
- **Palette** — Smaragd `#104F35` · Gold `#E3AC3C` · Burgunder `#941F2B` · Porzellan `#FFF0CD` · Nussbaum `#60331F` · Nacht `#263054`

[Küche](08-Muncler-Cuisine/01-Kueche.webp) · [Gästebereich](08-Muncler-Cuisine/02-Gaeste.webp) · [Modellvorlage](08-Muncler-Cuisine/03-Figuren-und-Gerichte.webp)

## 00 · Lagerhalle — die Lobby der Muncler AG

Vier Köche, ein leerer Wagen und eine Kartoffel. Wer wirft hier eigentlich wen?

Die Halle ersetzt als Entwurf den Wartebildschirm und den Laden zwischen den Schichten. Sie gehört vor den Einsatz und zählt nicht als neunter Ort. Die acht bisherigen Einträge in `Orte.json` behalten ihre Reihenfolge. Die Halle steht separat am Ende mit `nr: 0`. Die Perspektivbilder zeigen Spielmomente. Piktogramme, Fachreihenfolge und einzelne Geräteformen sind darin beispielhaft. Verbindlich für den Nachbau sind der [Grundriss](00-Lagerhalle/03-Grundriss.webp), die [Fachbelegung](00-Lagerhalle/04d-Stellplaetze.webp), die Originalmodelle und die Koordinaten in `Orte.json`.

[Spielkamera](00-Lagerhalle/01-Halle.webp) · [Vier Köche](00-Lagerhalle/01a-Vier-Koeche.webp) · [Fast leer](00-Lagerhalle/01b-Anfang.webp) · [Volles Lager](00-Lagerhalle/01c-Volles-Lager.webp)

[Ich kaufe](00-Lagerhalle/02a-Einkauf.webp) · [Ich lade ein](00-Lagerhalle/02b-Beladen.webp) · [Ich warte](00-Lagerhalle/02c-Warten.webp) · [Bauteile](00-Lagerhalle/04-Bauteile.webp) · [Gerätewahl](00-Lagerhalle/05-Geraetewahl.webp) · [Einsatztafel](00-Lagerhalle/06-Einsatztafel.webp)

### Wege und Kameras

- **Innenmass** — 9,60 × 6,40 m, Wände 2,80 m hoch. Ursprung in der Bodenmitte, +x nach rechts, +z zur Kamera. Alle Positionspaare sind Mittelpunkte (x, z) in Metern.
- **Warten** — Vorne bleiben 4,40 × 2,80 m frei, Mitte (0 / 1,45). Die vier Köche starten bei z = 1,80 mit einem Meter Abstand. Eine Kartoffel am Boden reicht für den ersten Streich. Die beiden seitlichen Gänge zu Tafel und Einkauf bleiben offen.
- **Lager** — Je Wand hinten ein 2,40 m langes und 0,90 m tiefes Regal. Drei Spalten à 0,80 m, je zwei Ebenen bei 0,26 m und 1,04 m. Der obere Abschluss liegt bei 1,85 m. Davor drei freie Bodenfelder von je 1,00 × 0,90 m. Vitrinen und Wagen stehen auf ihren Rädern, Kisten auf Paletten. Die höchste Vitrine steht neben dem Regal, ganz vorne bleibt es niedrig.
- **Einkauf** — Rote Theke hinten rechts (2,55 / −2,85), Sackkarre daneben. Das gelbe Schild am Fach und der Katalog an der Theke öffnen dasselbe Angebot. Nach dem Kauf steht das Gerät am festen Platz. Das Team entscheidet separat, ob es mitkommt.
- **Laden** — Der Wagen (0 / −1,05) steht quer vor dem Tor. Deckhöhe 0,32 m. Links und rechts bleiben je rund 2,63 m zum Regal. Die Rampe endet 0,89 m hinter dem Wagen. Das ist eine Übergabezone. Die üblichen Laufwege führen seitlich vorbei.
- **Einsatz** — Hinten links (−2,75 / −3,12) zeigt die Tafel Ziel und Schicht. Vier farbige Leuchten mit Haken oder Punkten zeigen die Bereitschaft. In der Nähe öffnet sich die grosse Ansicht mit acht Postkarten, «Ich bin bereit» und «Schicht starten». Beim Aufbruch gehen alle zum mittigen Tor. Fahrzeug und Umgebung hinter der Schwelle sind austauschbare Kulissen für spätere Fahrten.
- **Spielkamera** — Von +z mittig zur Rückwand, ca. 40° abwärts. Im Bild mindestens 10,40 m Breite und 6,95 m projizierte Höhe um (0 / 1,40 / 0) halten. Den Ausschnitt ans Seitenverhältnis anpassen, auch auf schmalen Bildschirmen ohne Kamerafahrt. Vorderwand, Decke und störende Lampen ausblenden. Die Übersicht 01 hat Vorrang vor den näheren Stimmungsbildern 01a–c.
- **Ich-Sicht** — Entwurf auf 1,40 m Augenhöhe, nahe der bestehenden Spielkamera mit 1,36 m. Am Fach aus etwa einem Meter Entfernung lesen. Am mittleren Holm zwei getrennte Schilder mit Pfeilen nach oben und unten auf 0,85–1,15 m Höhe anbringen. In der Ich-Sicht bestimmt die Blickrichtung das Fach, in der Übersicht zeigen zwei Schaltflächen am selben Standpunkt beide Geräte. Bodenplätze bekommen einen kurzen Schildpfosten. Die Hände bleiben im unteren Bilddrittel. Vorderwand, Schürze, Tür, Balken und Lampen sind hier sichtbar. An der Vorderwand gibt es keine Pflichtaktion.

### 16 Geräteplätze und zwei Reserven

[01–05 im Spiel](00-Lagerhalle/04a-Originalmodelle.webp) · [06–09 in Planung](00-Lagerhalle/04b-Geplante-Geraete.webp) · [10–12 in Planung](00-Lagerhalle/04c-Mobile-Geraete.webp) · [Beide Wände mit allen Nummern](00-Lagerhalle/04d-Stellplaetze.webp)

Die Spalten laufen von der Rückwand zur Kamera. Die Nummer am Fach bleibt immer gleich. Die Nummer auf der gelben Ladefläche gilt nur für den Einsatz.

| Seite und Ebene | Hinten | Mitte | Vorne |
|---|---|---|---|
| Links oben | 06 Mixer | 02 Saucenspender | 01 Küchenwecker |
| Links unten | 08 Rührwerk | 04 Fritteuse | 03 Schneidemaschine |
| Links Boden | 05 Geschirrspüler | 07 Backofen | 11 Sprinkler im Rohrkasten |
| Rechts oben | 13 Wärmelampe | 14 Mikrowelle | 16 Bon-Drucker |
| Rechts unten | 12 Wischroboter mit Ladestation | 15 Dampfgarer | R1 Reserve |
| Rechts Boden | 09 Dessertstation | 10 Servierwagen | R2 Reserve |

- **01–05** — Blatt 04a zeigt die echten Modelle aus `src/spiel/geraete.js`, einzeln vergrössert. Preise in Franken gemäss `GERAETE` in `src/gemeinsam/daten.js`. In der Küche bleiben `STELLPLATZ` und `STATIONEN` in `src/gemeinsam/grundriss.js` massgeblich. Der Spüler steht in der Halle als Modul mit geschlossener Klappe, im Einsatz unter der Spüle.
- **06–12** — Geplant. Jedes Bild zeigt einen Handgriff und die Panne, die er auslösen kann. Die Rohre des Sprinklers liegen im Lager in einer Kiste und kommen erst im Einsatz an die Decke. Der Wischroboter parkt im unteren Fach mit seiner Ladestation. Die Geräteblätter zeigen ihre Macken im Betrieb. Die Halle bleibt trocken.
- **13–16, R1 und R2** — Vier unverbindliche Kandidaten ohne Preis und Kaufaktion. Die Wärmelampe liegt zerlegt im Fach. R1 und R2 bleiben frei. Das volle Lager illustriert einen späteren Ausbau mit möglichen Kandidaten.
- **Zielküche** — An der Raststätte passen derzeit Wecker und Saucenspender. Die fest eingebauten Fritteusen belegen keinen Wagenplatz. Für andere Geräte zeigt die Ladeliste «Heute kein Platz in dieser Küche».

### Vom Kauf bis zur Abfahrt

1. **Angebot** — Am Anfang ist jedes Fach leer. Ein Schild zeigt Nummer, Name und Umriss. Nur kaufbare Geräte haben ein gelbes Preisschild, etwa Fach 03 mit der Schneidemaschine für 380 Fr. Die Kiste mit Preisschild dient als Muster an der Theke.
2. **Eingelagert** — Das echte Gerät steht im Fach mit grünem Haken. Der Anhänger entfällt. Kleine Geräte stehen vorne am Regalrand. Grosse Geräte stehen auf dem Boden.
3. **Heute dabei** — Am jetzt leeren Fach bleibt die Silhouette mit der goldenen Wagennummer. Auf dem Wagen steht das Gerät oder eine nummerierte Transportkiste. Diese vertritt auch die breite Dessertstation, damit sie in einen einzelnen Platz passt.

**A · Tragen.** Gerät oder Kiste aufnehmen, zum Wagen bringen und auf das leuchtende Feld setzen. Die Kiste vertritt schwere Geräte und bleibt unterhalb der Blicklinie. Die Platznummer am Fach und auf dem Wagen stimmt überein. Zurücklegen geht am Wagen. Ein fallengelassenes Gerät soll sich am Fach wiederfinden lassen.

**B · Ladeliste.** Am Katalog «Mitnehmen» oder «Zurücklegen» wählen. Alle sehen gleichzeitig, welche zwei oder drei Plätze belegt sind. Bei zwei Plätzen ist das dritte Feld abgedeckt. Sind alle belegt, vor einem Tausch das betroffene Gerät anzeigen.

**Empfehlung.** Das Tragen macht die Wartezeit zu einer gemeinsamen Szene. Die Ladeliste bleibt als Abkürzung fürs Handy und für Soloschichten. Beide Varianten verwenden dieselbe Belegung. Wer gerade ein Gerät trägt, belegt es sichtbar für die anderen. Die Zuständigkeit für die Freigabe der Abfahrt bleibt offen. Im Beispiel wartet die Mannschaft auf Gelb. Zum Testen zuerst zwei Plätze ausprobieren und prüfen, ob eine dritte Wahl noch eine echte Entscheidung lässt.

### Bau und Licht

- **Bauteile** — Steckregal aus vier Winkelprofilen und Bohlen, Palette aus Latten, Kiste mit Anhänger, Sackkarre aus Rohren und zwei Rädern, gelber Wagen mit drei Rahmen, Anschlagbrett mit Karten und vier Leuchten, Tor mit Pollern, Rampe und zweifarbiger Lieferwagen mit kleiner Ente. Formen aus Kästen, Zylindern und Drehkörpern bauen. Schrift, Nummern und Symbole getrennt auflegen.
- **Licht** — Hohe Fenster links werfen lange honigfarbene Flächen nach rechts. Grüne Emaillelampen wärmen Tafel und Theke. Ein heller Verlauf am Tor genügt für Dunst. Boden, Wände, Regale und leere Paletten fest beleuchten. Geräte, Kisten, Wagen, Tor und Mannschaft separat mit einfachen Kontaktschatten zeichnen. So bleiben nach dem Ausladen keine eingebrannten Geräteschatten zurück.
- **Palette vor Licht, sRGB** — Flaschengrün `#174537` · Ladegelb `#F5AC27` · Kistenrot `#B43A29` · Rahmen `#214F4C` · Holz `#D79045` · Creme `#F5DFB7` · Boden `#AE8B70` · Stahl `#938E83`
