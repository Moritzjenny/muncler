# Gästemodelle für die Laufbahn

Die 56 Modelle ergänzen die bestehenden Figuren der Muncler Cuisine. Pro Ort gibt es acht eigene Baupläne.
Die Spalten zeigen den Stand beim Einbau in Version 16.1. Nur die Einträge in `gaeste` und `dazu` unter
`src/gemeinsam/orte/` bestimmen, wer tatsächlich kommt. Die Modelle ändern an diesen Listen nichts.

| Ort | Bereits eingetragene Modelle | Weitere verfügbare Schlüssel |
| --- | --- | --- |
| Letzte Ausfahrt · `ausfahrt` | `chauffeur`, `reisegast`, `mantelmutter`, `kind` | `pannenhilfe`, `bikerin`, `camper`, `busfahrerin` |
| Chilbi · `chilbi` | `stammkundin`, `tubist`, `strohhut` | `losfee`, `abwart`, `tambour`, `karussell`, `ballonkind` |
| Mensa · `mensa` | `lernender`, `studentin`, `bauarbeiter`, `mechanikerin`, `lehrerin` | `zeichner`, `schuelerin`, `hausdienst` |
| Goldener Ochsen · `ochsen` | `bauer`, `jasserin`, `poestlerin`, `jasser` | `floristin`, `schwinger`, `gemeinderat`, `kaeserin` |
| Berghütte · `huette` | `skifahrer`, `wanderer`, `skilehrerin` | `snowboarder`, `bergretter`, `gondelfrau`, `langlaeuferin`, `schlittelkind` |
| Hochzeit · `hochzeit` | `braut`, `braeutigam`, `brautmutter` | `trauzeuge`, `blumenkind`, `hochzeitsfotografin`, `brautvater`, `saengerin` |
| Speisewagen · `zug` | `reisende`, `kondukteur`, `fotograf` | `pendlerin`, `schaffnerin`, `uhrmacher`, `schriftstellerin`, `weltenbummler` |

Noldi (`kind`) kommt zusätzlich an der Chilbi und an der Hochzeit vor. Er zählt hier nur bei der Raststätte.
Wer genau acht Einträge je Gästeliste möchte, kann dort jeweils einen der fünf weiteren Schlüssel als Reserve behalten.
Gäste aus `dazu` zählen separat.

## Einbau

- Den Schlüssel in das Feld `figur` des Gastes übernehmen. Der Browser baut z. B. `new Figur('tubist')`.
  Die Baupläne stehen unter `src/spiel/orte/<id>/figuren.js`. Der zugehörige Wert `stimme` ist die Grundfrequenz in Hz.
  Die Geometrie wird erst beim ersten Auftritt erzeugt und danach geteilt.
- `figur.d.gross` ist bei Erwachsenen 1, bei `kind` und `blumenkind` 0.68, bei `schlittelkind` 0.72 und bei
  `ballonkind` 0.74. Das Modell ist bereits skaliert. Bei der Platzierung auf Sitz oder Tablett die Grösse
  berücksichtigen. Für dieselbe Hüfthöhe im Sitzen den Fuss um `0.44 * (1 - figur.d.gross)` Meter anheben.
- Spielgegenstände wie Tassen, Blumenstrauss, Zuckerwatte oder Torte an `figur.hand` hängen.
  Tuba und Rucksäcke sind am Körper befestigt und verschwinden u. a. beim Sitzen, Essen, Tragen und Werfen.
- Über `figur.schritt(dt, o)` die gewünschten Haltungen aktivieren. `ansteht` lässt Wartende wippen,
  `tablett` hebt beide Arme und hält den Anker waagrecht, `tanzt` bewegt Arme, Beine und Oberkörper.
  Für Stehtische `steht` und `isst` setzen und `sitzt` weglassen. Die Spiellogik entscheidet über den Zeitpunkt.
- `node --test test/gastfiguren.test.mjs` prüft auch Modelle, die noch in keiner Gästeliste stehen.
