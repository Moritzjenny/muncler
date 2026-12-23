# Die Lagerhalle: hier wartet die Muncler AG (Version 17)

**Online seit dem 22.12.2026.** Konzept vom selben Tag, nach Moritz' Idee und der Vorlage in `docs/bilder/orte/00-Lagerhalle/` (dazu `Bauvorlage.md`, Abschnitt «00 ·
Lagerhalle», und die Koordinaten in `Orte.json`, `nr: 0`).

## In einem Satz

Vor jeder Schicht steht die Mannschaft in der eigenen Halle: Geräte kaufen, bis zu drei auf den Wagen stellen, den nächsten Ort
anzahlen, einander herumwerfen, und wer bereit ist, steigt in den Lieferwagen.

## Warum

- **Kein Wartebildschirm mehr.** Bisher wartete man vor einer Karte mit dem Code, und gekauft wurde in einer Liste in der Zeitung.
  Jetzt ist beides ein Ort, in dem man sich schon bewegt, packt und wirft.
- **Eine Entscheidung statt einer Sammlung.** Bisher stand jedes gekaufte Gerät für immer in der Küche. Jetzt passen nur drei auf den
  Wagen. Was mitkommt, bestimmt den Abend.
- **Man sieht, was man geschafft hat:** volle Regale, die Postkarten der Einsätze, und auf welchen schon der Stempel «Gehört uns» sitzt.
- **Ein Ziel vor Augen:** An jeder Postkarte, die euch noch nicht gehört, hängt ein Preis. Links oben steht, wie viel bis zum nächsten Ort fehlt.

## Ablauf

1. **Ankommen.** Vom Titelbild geht es immer in die Halle, allein oder mit Freunden. Der Code für die Freunde steht oben im Bild, bis
   die Küche voll ist.
2. **Einkaufen.** Am Fach oder an der roten Theke, aus der gemeinsamen Kasse. Danach steht das Gerät an seinem festen Platz im Regal.
3. **Laden.** Ein Gerät nehmen und auf den gelben Wagen stellen. Wer es wirft, darf auch treffen. Kaputt geht nichts. Was zuletzt auf
   dem Wagen stand, steht beim nächsten Mal wieder dort, wenn es in die neue Küche passt.
4. **Anzahlen.** Reicht die Kasse für den nächsten Ort, wird aus dem Balken links oben ein goldener Knopf. Er pulsiert erst, wenn auch der
   goldene Pfeil zum Zahlen rät. Beim Zahlen geht die Tafel auf, der Stempel knallt auf die Karte, der Verpächter bedankt sich, und der nächste
   Einsatz ist der erste Abend dort. Wer gerade die Ladeliste oder das Menü offen hat, liest den Dank, sobald er es schliesst.
5. **Einsteigen.** Wer auf der Rampe steht, ist bereit. Wer trödelt, wird hineingetragen oder hineingeworfen. Sind alle drin, zählt
   der Wagen von drei herunter und fährt ab. Dasselbe tut der Knopf «Ich bin bereit» (allein: «Schicht starten», Taste Enter).
6. **Zurück.** Nach der Zeitung geht es wieder in die Halle, und an der Tafel hängt der nächste Einsatz.

**Abkürzung (Handy, allein, eilig):** Die Ladeliste (Taste L, Knopf, oder an der Theke) kann alles auch ohne Laufen: kaufen,
mitnehmen, zurücklegen. Beide Wege zeigen dieselbe Ladung.

## Regeln und Zahlen

| Was | Regel |
|---|---|
| Plätze auf dem Wagen | überall 3 |
| Was passt | `laden` des Orts (`src/gemeinsam/orte/<id>.js`): Hummerkiste, Trüffelhobel, Flambierbrenner, Silberhaube und Pfeffermühle an Raststätte, Chilbi, Ochsen und Hütte (Mensa: ohne Hobel und Brenner), dazu Raststätte Wecker und Spender, Chilbi, Ochsen und Hütte Wecker, Finale alle ausser Kiste und Haube (dort wohnt der Hummer im Becken, und der goldene Wagen fehlt), Hochzeit und Zug nichts. Was nicht passt, sagt es am Fach und lässt sich nicht aufladen |
| Preise | `GERAETE` in `daten.js`: Hummerkiste 240, Trüffelhobel 180, Flambierbrenner 520, Pfeffermühle 320, Silberhaube 160, Wecker 120, Spender 220, Schneidemaschine 380, Fritteuse 450, Spüler 600 |
| Fächer | 16 und zwei Reserven, die Nummer bleibt für immer. 01 bis 05, 13 (Pfeffermühle), 14 (Trüffelhobel), 15 (Flambierbrenner), 16 (Hummerkiste) und R1 (Silberhaube) sind gebaut. 06 bis 12 sind geplant: Name und Umriss am Fach, ohne Preis. Die Pfeffermühle passt in kein Fach (`lehnt`): Sie lehnt davor in der Ecke am Regal, im Fach steht immer die Tafel |
| Bereit | auf der Rampe (auch liegend oder getragen) oder mit dem Knopf. Sind es alle, geht es nach 3 Sekunden los, allein sofort. Steigt einer aus, zählt es von vorn. Hängt jemand an der Tafel ein anderes Ziel hin, ist niemand mehr bereit: Zugesagt hat man für etwas anderes. Auf jemanden, dem die Verbindung abreisst, wartet der Wagen 10 Sekunden (`wartet`), dann fährt er ohne ihn. Lädt der nächste Ort bei jemandem noch (langsame Leitung), wartet er auch darauf, höchstens 20 Sekunden (`laedt`) |
| Anzahlung | Chilbi 300, Mensa 900, Ochsen 2'000, Hütte 4'000, Hochzeit 7'000, Speisewagen 11'000, Muncler Cuisine 15'000 (`ANZAHLUNG` in `daten.js`). Alles dazu: `docs/SPIELREGELN.md`, «Anzahlungen» |
| Goldener Pfeil | nennt den nächsten sinnvollen Schritt (abstellen, laden, kaufen, was sich lohnt, anzahlen, einsteigen), und am Regal tut E genau das (von zwei Fächern übereinander zuerst das gemeinte). Wer schon eingestiegen oder bereit ist, bekommt keinen Pfeil mehr |
| Einsatztafel | acht Postkarten. Was euch gehört, trägt den Stempel. Am Rest klebt der Zettel des Verpächters mit seinem Gesicht, seinem Satz und dem Preis. An der Tafel in der Halle ist die Karte dunkler, bis sie bezahlt ist, und das Preisschild leuchtet, sobald das Geld reicht |
| Zurückholen | am Fach, auch vom Wagen oder vom Boden. Nicht, solange es jemand trägt oder es noch fliegt. Verliert jemand die Verbindung, fällt es ihm sofort aus den Händen |
| Was am Boden liegt | Geräte, die bei der Abfahrt am Boden liegen, bleiben in der Halle und stehen beim nächsten Mal wieder im Regal. Was jemand im Lieferwagen noch in den Händen hält, kommt mit, solange Platz ist |

Solange gebaut wird (`ALLES_OFFEN`), lassen sich auch Orte wählen, die noch nicht bezahlt sind. Das steht unter den Karten.

## Beide Sichten

- **Von oben:** Die Kamera steht fest, die ganze Halle ist im Bild (mindestens 10,40 m breit). Vorderwand, Decke und Lampen fehlen.
- **Aus den eigenen Augen:** Balkendecke, grüne Emaillelampen, die Vorderwand mit Tür und Schürzen. Fächer liest man aus einem Meter.
- **Die Maus** bleibt in der Halle frei, bis jemand ins Bild klickt: Sonst käme man nicht an «Link kopieren», an die Ladeliste und an die Tafel.
  Escape gibt sie wieder her, ohne die Pause zu öffnen.
- Zwei Fächer liegen übereinander. In der Ich-Sicht zählt, wohin man schaut, von oben zeigt das Schild beide.

## Im Code

| Wo | Was |
|---|---|
| `src/gemeinsam/orte/lager.js` | Grundriss, Fächer, Texte. Die Halle ist ein Ort wie die andern (`z.ort = 'lager'`), zählt aber nicht zur Laufbahn (`LEITER`) |
| `src/gemeinsam/lager.js` | die Regeln: `lagerAktionen`, `lagerTun`, `lagerBefehl`, `lagerSchritt`. Die `Kueche` ruft sie nur in der Halle |
| Zustand | `z.ziel` (der Ort des nächsten Einsatzes, `z.stufe` und `z.abend` gehören dazu), `z.lager` { Gerät: `'fach'`, Platz 0 bis 2 auf dem Wagen, oder `'weg'` (jemand trägt es, oder es liegt am Boden) }, `z.bereit` { Koch: true }, `z.laedt` { Koch: seit wann sein Browser den nächsten Ort holt }, `z.ab` (Sekunden bis zur Abfahrt), `z.vorliebe` (was zuletzt mitkam), `z.dabei` (was heute in der Küche steht), `z.bezahlt` (die Orte, die euch gehören, in der Reihenfolge der Laufbahn) |
| Nachrichten | `start`, `bereit` { an }, `laedt` { an } (schickt der Browser von selbst), `ziel` { stufe } oder { ort, abend }, `kaufen` { was }, `laden` { was, an } (Ladeliste), `anzahlen` { ort }, `halle` (nach der Zeitung zurück) |
| Ereignisse | `angezahlt` { ort, wer }, `gekauft`, `mitgebracht`, `nimmt`, `steht`, `geladen`, `passtNicht`, `wagenVoll`, `bereit`, `ziel`, `geraetBoden`, `wagenFaehrt` { in }, `wagenWartet` |
| `raum/lager.js` | der gebackene Raum. Er bleibt, wie er ist: Tor, Lieferwagen, Regale, Theke, Einsatztafel, auch die Tafeln der Geräte, die es noch nicht gibt |
| `src/spiel/orte/lager/` | was sich ändert. `buehne.js`: Geräte, Preise, Postkarten mit Preisschild oder Stempel, die vier Lampen der Tafel. `blatt.js`: alles Gedruckte auf einer Leinwand und in einem Netz. `umrisse.js`: die Umrisse der Geräte |
| `src/spiel/halle.js` | die Anzeige: Einsatz, Kasse, Ladeliste, Tafel, Knopf |
| `src/gemeinsam/anzahlung.js`, `src/spiel/anzahlung.js` | Anzahlungen: was ein Ort kostet, worauf gespart wird (`sparziel`) und wohin es danach geht (`danach`); im Browser der Balken, der Zettel, der Stempel, die Kassenzeile der Zeitung und der Streifen in der Uhr |
| `modelle/blender/orte/lager.py` | Regal, Wagen, Lieferwagen, Theke, Tafel, Schilder … aus Blender |
| `test/lager.test.mjs`, `test/anzahlung.test.mjs` | kaufen, laden, bereit sein, abfahren, zurückkommen, zu viert; Orte anzahlen und weiterziehen |

Der Zielort wird im Hintergrund geladen und vorgewärmt, solange man in der Halle ist. Hängt jemand mehrmals schnell hintereinander um, wird nur
das letzte Ziel geholt. Fährt der Wagen ab, ist er bereit. Damit dabei nichts
stockt, packen eigene Threads die Räume und die grossen Bilder aus (`nebenan.js`, `auspacker.js`), und die Bilder gehen in Streifen an die Grafikkarte.

**Grundriss:** Der Rückwand entlang (Hecktüren, Theke, Löscher) sperren die Hindernisse bis in die Wand. Sonst landet dort, wer oder was
geworfen wird, und kommt nicht mehr heraus; eine Prüfung geht dafür die ganze Halle ab.
