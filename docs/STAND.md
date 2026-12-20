# Stand

Stand: 20.12.2026. **Online auf [muncler.ch](https://muncler.ch)**, Version 11.

| Teil | Stand |
|---|---|
| Alleinspielen, Koop bis 4 mit Code oder Link, mitten im Abend dazukommen | fertig |
| Fünf Gerichte, fünf Minispiele mit Physik (schneiden, braten, kochen, anrichten, abwaschen) | fertig |
| Gäste, feine Namen, Trinkgeld, Kritiker, Küchenbesichtigung, Feuer, Hummer, Pfützen, Zeitung am Schluss | fertig |
| Packen, werfen, rempeln, losstrampeln | fertig |
| Handy (quer und hochkant) | fertig, nur in simulierten Handys geprüft |
| Ton | Neue Küchenmusik und Saal-Jazz nach der ersten Rückmeldung. Hörtest der neuen Fassung offen. |
| Server, Admin-Seite mit Statistik | fertig |

## Neu in Version 11 (nach der ersten Rückmeldung von Moritz)

- **Saal umgedreht:** Schwingtür und Durchreiche unten im Bild, Eingang der Gäste hinten. Dieselbe Taste führt durch die Tür weiter.
- **Feuer** kommt später und mit Vorwarnung, und nach dem Löschen fängt nichts von selbst wieder an.
- **Hummer** haut höchstens ein- bis zweimal am Abend ab und klettert notfalls selbst zurück.
- Köche und Gäste mit glatteren Formen, angepassten Gesichtern, Kleidung und Gang. Beim Tragen bleibt der Teller ruhiger.
- Flotter Küchenwalzer und ruhiger Swing im Saal. Beide wechseln die Akkorde gemeinsam und halten ihr Tempo auch bei Pannen.

## Was geprüft ist

- `npm test`: 55 Prüfungen, darunter 36 ganze Abende mit 1 bis 4 Blechköchen. Keiner darf festhängen, kein Hinweis darf den vorigen
  aufheben. `pannen.test.mjs` hält fest, was Moritz gestört hat (Tür, Feuer, Hummer). Schneller geht es, wenn man die Dateien in `test/` gleichzeitig startet.
- In Chrome und Safari (Playwright), auch im Handyformat: Titel, Lobby, alle Minispiele, alle Gerichte mit echten Tasten und Mauszügen.
- Auf dem echten Server: zu zweit mit Code, Menü nach 0.2 bis 0.9 s, alles geladen nach 0.5 bis 1 s.
- Verbindung weg und wieder da, Server neu gestartet, Seite neu geladen.

## Was man noch nicht weiss

- **Ob es zu zweit lustig ist.** Das ist die wichtigste Frage, und nur Moritz und Freunde können sie beantworten.
- Ob ein Abend für Menschen zu schwer oder zu leicht ist. Blechköche holen immer fast alle Sterne. Zum Schrauben: `ABEND` und `HERD`
  in `daten.js` (viele Zahlen stehen dort je Anzahl Köche).
- Wie es auf einem alten Handy läuft.

## Ideen für danach (erst nach Rückmeldung)

Sauce selber kochen, Kartoffeln schälen, Flambieren, Pfannkuchen wenden, Tablett balancieren, mehr Gerichte und Gäste,
Küche ausbauen mit dem verdienten Geld, Sprachchat, der durch die Schwingtür dumpf klingt.
