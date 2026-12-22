# Die Lagerhalle: hier wartet die Muncler AG (Version 17)

**Im Bau, noch nicht online.** Konzept vom 22.12.2026, nach Moritz' Idee und der Vorlage in `docs/bilder/orte/00-Lagerhalle/` (dazu `Bauvorlage.md`, Abschnitt «00 ·
Lagerhalle», und die Koordinaten in `Orte.json`, `nr: 0`).

## In einem Satz

Vor jeder Schicht steht die Mannschaft in der eigenen Halle: Geräte kaufen, zwei oder drei auf den Wagen stellen, einander
herumwerfen, und wer bereit ist, steigt in den Lieferwagen.

## Warum

- **Kein Wartebildschirm mehr.** Bisher wartete man vor einer Karte mit dem Code, und gekauft wurde in einer Liste in der Zeitung.
  Jetzt ist beides ein Ort, in dem man sich schon bewegt, packt und wirft.
- **Eine Entscheidung statt einer Sammlung.** Bisher stand jedes gekaufte Gerät für immer in der Küche. Jetzt passen nur zwei auf den
  Wagen (ins Fünfsternhaus drei). Was mitkommt, bestimmt den Abend.
- **Man sieht, was man geschafft hat:** volle Regale, die Postkarten der Einsätze, und wo noch ein «?» hängt.

## Ablauf

1. **Ankommen.** Vom Titelbild geht es immer in die Halle, allein oder mit Freunden. Der Code für die Freunde steht oben im Bild, bis
   die Küche voll ist.
2. **Einkaufen.** Am Fach oder an der roten Theke, aus der gemeinsamen Kasse. Danach steht das Gerät an seinem festen Platz im Regal.
3. **Laden.** Ein Gerät nehmen und auf den gelben Wagen stellen. Wer es wirft, darf auch treffen. Kaputt geht nichts. Was zuletzt auf
   dem Wagen stand, steht beim nächsten Mal wieder dort, wenn es in die neue Küche passt.
4. **Einsteigen.** Wer auf der Rampe steht, ist bereit. Wer trödelt, wird hineingetragen oder hineingeworfen. Sind alle drin, zählt
   der Wagen von drei herunter und fährt ab. Dasselbe tut der Knopf «Ich bin bereit» (allein: «Schicht starten», Taste Enter).
5. **Zurück.** Nach der Zeitung geht es wieder in die Halle, und an der Tafel hängt der nächste Einsatz.

**Abkürzung (Handy, allein, eilig):** Die Ladeliste (Taste L, Knopf, oder an der Theke) kann alles auch ohne Laufen: kaufen,
mitnehmen, zurücklegen. Beide Wege zeigen dieselbe Ladung.

## Regeln und Zahlen

| Was | Regel |
|---|---|
| Plätze auf dem Wagen | 2, ins Fünfsternhaus 3. Das dritte Feld ist sonst abgedeckt |
| Was passt | `laden` des Orts (`src/gemeinsam/orte/<id>.js`): Raststätte Wecker und Spender, Chilbi, Ochsen und Hütte Wecker, Finale alle fünf, Mensa, Hochzeit und Zug nichts. Was nicht passt, sagt es am Fach und lässt sich nicht aufladen |
| Preise | wie bisher (`GERAETE` in `daten.js`): Wecker 120, Spender 220, Schneidemaschine 380, Fritteuse 450, Spüler 600 |
| Fächer | 16 und zwei Reserven, die Nummer bleibt für immer. 01 bis 05 sind gebaut. 06 bis 12 sind geplant: Name und Umriss am Fach, ohne Preis. 13 bis 16 zeigen nur den Umriss |
| Bereit | auf der Rampe (auch liegend oder getragen) oder mit dem Knopf. Sind es alle, geht es nach 3 Sekunden los, allein sofort. Steigt einer aus, zählt es von vorn |
| Einsatztafel | acht Postkarten. Wo man schon war und der nächste Einsatz: mit Bild. Alles dahinter: «?» |
| Was am Boden liegt | Geräte, die bei der Abfahrt am Boden liegen oder getragen werden, bleiben in der Halle und stehen beim nächsten Mal wieder im Regal |

Solange gebaut wird (`ALLES_OFFEN`), lassen sich auch die Orte hinter einem «?» wählen, mit dem Vermerk «zum Ausprobieren offen».

**Offen, dazu will Moritz noch mehr sagen:** was hinter der Tafel steckt (bisherige Einsätze, Fortschritt, Spannung). Gebaut ist
vorerst nur das Nötigste davon.

## Beide Sichten

- **Von oben:** Die Kamera steht fest, die ganze Halle ist im Bild (mindestens 10,40 m breit). Vorderwand, Decke und Lampen fehlen.
- **Aus den eigenen Augen:** Balkendecke, grüne Emaillelampen, die Vorderwand mit Tür und Schürzen. Fächer liest man aus einem Meter.
- Zwei Fächer liegen übereinander. In der Ich-Sicht zählt, wohin man schaut, von oben zeigt das Schild beide.

## Im Code

| Wo | Was |
|---|---|
| `src/gemeinsam/orte/lager.js` | Grundriss, Fächer, Texte. Die Halle ist ein Ort wie die andern (`z.ort = 'lager'`), zählt aber nicht zur Laufbahn (`LEITER`) |
| `src/gemeinsam/lager.js` | die Regeln: `lagerAktionen`, `lagerTun`, `lagerBefehl`, `lagerSchritt`. Die `Kueche` ruft sie nur in der Halle |
| Zustand | `z.ziel` { ort, stufe, abend }, `z.wagen` (drei Plätze), `z.bereit` { Koch: true }, `z.ab` (die Abfahrt läuft), `z.dabei` (was heute in der Küche steht) |
| Nachrichten | `bereit` { an }, `ziel` { stufe }, `kaufen` { was }, `laden` { was, an } (Ladeliste), `halle` (nach der Zeitung zurück), `start` |
| `raum/lager.js`, `src/spiel/orte/lager/` | der gebackene Raum und was sich darin bewegt (Tor, Wagen, Geräte, Lichter der Tafel) |
| `src/spiel/halle.js` | die Anzeige: Einsatz, Kasse, Ladeliste, Tafel, Knopf |
| `modelle/blender/orte/lager.py` | Regal, Wagen, Lieferwagen, Theke, Tafel, Schilder … aus Blender |
| `test/lager.test.mjs` | kaufen, laden, bereit sein, abfahren, zurückkommen, zu viert |

Der Zielort wird im Hintergrund geladen und vorgewärmt, solange man in der Halle ist. Fährt der Wagen ab, ist er bereit.
