# Stand

Stand: 20.12.2026. **Online auf [muncler.ch](https://muncler.ch)**, Version 12.

| Teil | Stand |
|---|---|
| Alleinspielen, Koop bis 4 mit Code oder Link, mitten im Abend dazukommen | fertig |
| Fünf Gerichte, fünf Minispiele mit Physik (schneiden, braten, kochen, anrichten, abwaschen) | fertig |
| Gäste, feine Namen, Trinkgeld, Kritiker, Küchenbesichtigung, Feuer, Hummer, Pfützen, Zeitung am Schluss | fertig |
| Packen, werfen, rempeln, losstrampeln | fertig |
| Handy (quer und hochkant) | fertig, nur in simulierten Handys geprüft |
| Ton | Neue Küchenmusik und Saal-Jazz nach der ersten Rückmeldung. Hörtest der neuen Fassung offen. |
| Server, Admin-Seite mit Statistik | fertig |

## Neu in Version 12 (nach der zweiten Rückmeldung von Moritz)

- **Sterne** ändern sich erst, wenn der Gast den Teller gesehen hat, und die Meldung nennt Tisch und Grund. Wer bestellen will, hat einen
  Zettel, meldet sich vorher und wartet rund doppelt so lang.
- **Braten:** Kartoffeln haben doppelt so lange Zeit. Goldener Rand = wenden, rot = gleich schwarz, grün = gar. Danach «Herausnehmen» und am
  Stapel gleich auf einen Teller damit. Wer wendet, bekommt sicher eine andere Seite.
- Der Hummer bleibt nicht mehr an Möbeln hängen.

## Version 11 (nach der ersten Rückmeldung von Moritz)

- **Saal umgedreht:** Schwingtür und Durchreiche unten im Bild, Eingang der Gäste hinten. Dieselbe Taste führt durch die Tür weiter.
- **Feuer** kommt später und mit Vorwarnung, und nach dem Löschen fängt nichts von selbst wieder an.
- **Hummer** haut höchstens ein- bis zweimal am Abend ab und klettert notfalls selbst zurück.
- Köche und Gäste mit glatteren Formen, angepassten Gesichtern, Kleidung und Gang. Beim Tragen bleibt der Teller ruhiger.
- Flotter Küchenwalzer und ruhiger Swing im Saal. Beide wechseln die Akkorde gemeinsam und halten ihr Tempo auch bei Pannen.

## Was geprüft ist

- `npm test`: 65 Prüfungen, darunter 36 ganze Abende mit 1 bis 4 Blechköchen. Keiner darf festhängen, kein Hinweis darf den vorigen
  aufheben. `pannen.test.mjs` und `anfaenger.test.mjs` halten fest, was Moritz gestört hat (Tür, Feuer, Hummer, Sterne, Kartoffeln).
  Der `Anfaenger` in `hilfe/roboter.mjs` spielt langsam und umständlich wie ein Mensch: Allein muss er den ersten Abend mit mindestens
  3½ Sternen schaffen. `physik.test.mjs` prüft mit der echten Physik, dass Wenden wendet. Schneller geht es, wenn man die Dateien in `test/` gleichzeitig startet.
- In Chrome und Safari (Playwright), auch im Handyformat: Titel, Lobby, alle Minispiele, alle Gerichte mit echten Tasten und Mauszügen.
- Auf dem echten Server: zu zweit mit Code, Menü nach 0.2 bis 0.9 s, alles geladen nach 0.5 bis 1 s.
- Verbindung weg und wieder da, Server neu gestartet, Seite neu geladen.

## Was man noch nicht weiss

- Zu zweit lustig ist es: vier Abende am Stück, «richtig cool», «recht witzig» (20.12.2026, noch mit Version 11). Aber: **«Wiederholt sich dann
  aber immer ein bisschen».** Nach Abend 3 kam nichts Neues mehr. Das ist jetzt die wichtigste Baustelle.
- Ob ein Abend für Menschen zu schwer oder zu leicht ist. Blechköche holen immer fast alle Sterne. Zum Schrauben: `ABEND` und `HERD`
  in `daten.js` (viele Zahlen stehen dort je Anzahl Köche).
- Wie es auf einem alten Handy läuft.

## Ideen für danach (erst nach Rückmeldung)

Sauce selber kochen, Kartoffeln schälen, Flambieren, Pfannkuchen wenden, Tablett balancieren, mehr Gerichte und Gäste,
Küche ausbauen mit dem verdienten Geld, Sprachchat, der durch die Schwingtür dumpf klingt.
