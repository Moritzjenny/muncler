# Stand (20.12.2026, Version 9)

**Online auf [muncler.ch](https://muncler.ch) seit dem 20.12.2026.** Bei jedem grösseren Schritt aktualisieren. Idee und offene Fragen: `KONZEPT.md`. Regeln: `SPIELREGELN.md`.

## Was fertig ist

- **Munkelbach**: Marktplatz mit Brunnen, Taverne, Schmiede, Mühle, Feldern, Bach mit Steg und Brücke, Wald mit
  Lager, Steinbruch, Bauplätzen, Schweinestall. Händler, Dorfbewohner, Tiere.
- **Spiel**: sammeln, herstellen, Händler mit beweglichen Preisen, eigene Stände, Handel von Hand zu Hand, Lauschen,
  Zettel am Brett mit Abstimmung und Auflösung, Pranger und Tomaten, Beklauen, Schätze, gemeinsamer Hausbau,
  Ereignisse, Einstieg mit neun Aufträgen, zufällige Aufträge, Rangliste, Chat.
- **Online**: ein gemeinsames Dorf für bis zu 40 Leute, Spielstand bleibt erhalten, auch nach einem Neustart.
- **Allein üben** ohne Internet mit denselben Regeln.
- **Handy und Tablet**: Daumen-Stick, goldener Knopf, Hoch- und Querformat.
- **Grafik**: Modelle, Texturen, Figuren und Bewegungen aus dem Code. Stimmung: goldene Nachmittagssonne, Dunst in der
  Ferne, Lichtstrahlen im Wald, Nebel am Bach, schwebender Blütenstaub, Wolkenschatten (`licht.gd`, `stimmung.gd`).
- **Admin-Seite**: wer war da, wie weit kommen Neue im Einstieg, Zettel, Lügen, Schätze.

## Was Platzhalter ist

Alle Modelle lassen sich einzeln durch bessere ersetzen (siehe `AGENTS.md`). Am meisten bringen würden:
Figuren mit Skelett und Animationen, die Taverne, die Tiere, der Troll.

## Geprüft

- Alle Regeln automatisch (`dorf/test/regeln.tscn`), auch unsinnige und böswillige Eingaben und der Neustart.
- Bedienung automatisch (`dorf/test/bedienung.tscn`): Tastatur, Maus und Finger, auch mit den negativen
  Fingernummern des iPhones.
- Server mit simulierten Spielern, die über das Netz laufen, Holz fällen und verkaufen. Spielstand vor dem Neustart.
- Im Browser: Chrome und WebKit (iPhone-Format, simuliert), rund 60 Bilder pro Sekunde auf einem Mac mit M4.
- Auf muncler.ch selbst: zwei Browser gleichzeitig im gemeinsamen Dorf, sie sehen sich und können reden. Neustart des
  Servers mit Spielstand.
- Bilder aller wichtigen Orte und aller 15 Fenster, am Computer und im Handy-Hochformat.

## Nicht geprüft

- Mit echten Menschen spielen: Tempo, Preise, ob Lügen Spass macht.
- Auf echten Handys: Geschwindigkeit, Bedienung mit zwei Daumen.
- Wie die Töne und die Musik klingen.
- Viele Leute gleichzeitig (getestet mit 6).

## Als Nächstes (Vorschläge)

1. Rückmeldungen von Moritz und Freunden einarbeiten.
2. Tag und Nacht: Laternen, Glühwürmchen, Sternenhimmel.
3. Erste eigene Figur aus Meshy mit Skelett einbauen (Wirt Bodo).
4. Spielstand mit einem Code auf ein anderes Gerät mitnehmen.
5. Stummschalten und Melden, bevor viele Fremde mitspielen.

## Früher

Vor Munkelbach gab es andere Spiele unter diesem Namen. Sie liegen nur noch in der Git-Geschichte (bis und mit
Commit `6919b53`) und haben mit dem heutigen Code nichts zu tun.
