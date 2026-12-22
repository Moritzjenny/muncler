# Versuchsküche

Kleine, schnell gebaute Versuche. Jeder stellt **eine** Frage zum Spielspass, und beantwortet wird sie nur durch Spielen: allein, dann zu zweit.
Was zündet, wird ausgebaut. Was nicht zündet, fliegt wieder hinaus (zwei Dateien und zwei Einträge). Schöner gemacht wird vorher nichts.

**Spielen:** in der Lagerhalle an die Einsatztafel, unten «Versuchsküche», Karte wählen, los. Ein Versuch zählt weder für die Kasse noch für die
Laufbahn, und er hat keinen goldenen Pfeil.

## Versuch 1: Schwamm drüber

**Die Lieferung ist nie angekommen. Serviert wird, was herumliegt, und es muss nur aussehen wie Essen.**
Die Frage: Lachen zwei Leute, wenn ein Gast einen Schwamm für ein Schnitzel hält?

- Schauplatz ist der Wurstwagen an der Chilbi. Echt gibt es noch genau eine Wurst, ein Bürli und eine Kartoffel.
- Sechzehn Dinge liegen herum, im Wagen und davor: Schwamm, Kerze, Tennisball, Karton, Seife, Schuhsohle, Ballon, Badeente, Wecker, Teddybär,
  Chilischote, Leimstift, Socke, Batterie, Blumenstrauss, Billardkugel. Man kann sie schneiden, braten, werfen und anrichten wie jede Zutat.
  Gehen sie aus, fällt etwas vom Riesenrad.
- **Schein:** Das Spiel misst, wie sehr der Teller nach dem Bestellten aussieht (Grösse, Form, Farbe, Anzahl). Sauce und Petersilie decken zu, was
  nicht stimmt; wer den Teller ertränkt, verliert 20 Punkte.
- Der Gast schaut 3,4 Sekunden hin. Beschwipste glauben es ab 30 %, normale ab 46 %, strenge ab 62 %. Fehlt wenig (13 Punkte), stutzt er, und ein
  feiner Name rettet den Teller («Soufflé Luftikus»).
- **Geglaubt:** Er isst es, und dann wirkt es. Der Schwamm quillt auf, der Ballon lässt ihn schweben, die Ente macht Quak. Bezahlt wird Frechheit: Je
  weniger es nach Essen aussah und je mehr verschiedene Dinge auf dem Teller waren, desto mehr. Dazu ein halber Stern.
- **Erwischt:** «DAS IST EIN SCHWAMM!» Der Teller fliegt zurück, ein halber Stern ist weg, und alle schauen 4 Punkte genauer hin, bis wieder einer sichtlich
  geniesst.
- Eine Runde dauert vier Minuten. Danach druckt die Zeitung die frechsten Teller.
- Durchgerechnet mit Blechköchen (je zehn Runden): allein 10 bis 13 Gäste und 4,5 bis 4,7 Sterne, zu zweit 13 bis 19 Gäste und 3,8 bis 4,7 Sterne. Ob es lustig
  ist, sagt das nicht.

## Einen Versuch bauen

1. `src/gemeinsam/proben/<name>.js`: `versuch(ORT, { id: 'probe-<name>', name, art, kurz, ankunft, speisen, haken, regeln, daten })`. `haken` lenkt einzelne
   Regeln der `Kueche` um (`servieren(alt, g, s)`), dazu `aktionen`, `hinweis`, `zettel` und `zahlen` (Knöpfe, Pfeil, Bestellzettel, Zahlen der Zeitung).
   Ein Haken kann nur umlenken, was es in der `Kueche` gibt; eigene Helfer sind gewöhnliche Funktionen. Weder `aktionen.js` noch `orte/index.js` einbinden.
2. `src/spiel/proben/<name>.js`: was der Browser dazu zeigt, gebaut wie die Bühne eines Orts (`einrichten`, `schritt`, `ereignis`, `haltung`, `schilder`, `weg`).
   Ton, Oberfläche und Leitung stehen in `welt.draht`.
3. Beide in `index.js` daneben eintragen. `test/proben.test.mjs` und die Probe im Browser spielen ihn dann von selbst an.
