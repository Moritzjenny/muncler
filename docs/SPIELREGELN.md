# Spielregeln

Alle Zahlen stehen in `dorf/daten.gd`, die Regeln in `dorf/server.gd`. Ändert sich dort etwas, hier nachtragen.

## Steuerung

| Was | Computer | Handy |
|---|---|---|
| gehen | WASD, Pfeile oder auf den Boden klicken | Stick links oder Boden antippen |
| rennen (kostet Ausdauer) | Shift | Stick weit hinausziehen |
| umsehen / Abstand | Maus ziehen / Mausrad | ziehen / zwei Finger |
| etwas tun | E oder anklicken | goldener Knopf oder antippen |
| Schwung beim Arbeiten | klicken oder Leertaste, wenn «Jetzt!» steht | goldener Knopf |
| nächster Baum, Fischplatz, Felsen | 1, 2, 3 | Plätze unten |
| essen, werfen, Tasche | 4, 5, 6 (auch I) | Plätze unten |
| Können, Gerüchte, Rangliste | K, G, R | Knöpfe rechts |
| reden, winken, Ton, Menü | Enter, F, M, Esc | Textfeld, Menü |

## Werte

- **Ansehen** (Herz, 0 bis 100, Start 50): gute Preise bei Händlern, und das Dorf glaubt deinen Zetteln eher.
- **Ausdauer** (Blitz): braucht man zum Rennen, erholt sich von selbst, Essen füllt sie sofort.
- **Gold**: Start 10.
- **Tasche**: 24 Plätze, dreimal um 12 erweiterbar (120, 450, 1500 Gold bei Quack).
- **Fähigkeiten** (Stufe 1 bis 50): Holzhacken, Fischen, Bergbau, Ernten, Kochen, Handwerk, Munkeln.
  Stufe s braucht insgesamt 22 · (s − 1)² Erfahrung.

## Sammeln

Man arbeitet im Takt. Pro Takt gibt es mit einer gewissen Chance ein Stück; sie steigt mit Stufe und Werkzeug.
Wer im goldenen letzten Drittel klickt, hat **35 % mehr Chance** («Schwung»). Jede Stelle gibt ein paar Stück
her und wächst dann nach.

| Stelle | Fähigkeit | ab Stufe | gibt |
|---|---|---|---|
| Baum / Eiche | Holzhacken | 1 / 8 | Holz / Eichenholz |
| Fischplatz / Hechtplatz | Fischen | 1 / 8 | Forelle / Hecht |
| Fels / Erzader | Bergbau | 1 / 3 | Stein / Eisenerz |
| Weizen / Pilze | Ernten | 1 / 4 | Weizen / Pilz |

Werkzeuge (Axt, Angel, Spitzhacke) gibt es in vier Güten beim Schmied Hagen, jede bringt 11 % mehr Chance.

## Herstellen

| Ort | Ware | Zutaten | ab Stufe |
|---|---|---|---|
| Backofen, Lagerfeuer | Bratfisch | 1 Forelle | Kochen 1 |
| | Brot | 2 Weizen | 3 |
| | Eintopf | 1 Pilz, 1 Salat, 2 Tomaten | 6 |
| | Brathecht | 1 Hecht | 9 |
| Esse | Eisenbarren | 2 Eisenerz | Handwerk 1 |
| | Hufeisen | 1 Eisenbarren | 4 |
| | Schwert | 3 Eisenbarren, 1 Holz | 12 |
| Werkbank | Brett | 1 Holz | 1 |
| | Holzente | 1 Eichenholz, 1 Brett | 6 |

Beim Kochen kann etwas **verkohlen**: am Anfang 42 %, pro Stufe 3,5 Punkte weniger. Verkohltes kann man werfen.

## Handel

- **Händler**: Käthe (Markt), Hagen (Schmiede), Bodo (Taverne), Runa (Holz und Wald), Meister Quack (Kram, kauft
  alles billig). Verkauft man viel vom Gleichen, sinkt der Preis und erholt sich langsam. ▲▼ zeigt, ob er
  gerade über oder unter normal liegt.
- **Stand**: Miete 15 Gold, bis zu 6 Angebote zum selbst gewählten Preis. Spieler und Dorfbewohner kaufen,
  auch wenn man nicht da ist. Faire Preise gehen schneller weg. Einen leeren, lange unbenutzten Stand räumt das Dorf.
- **Von Hand zu Hand**: Spieler ansprechen → Handeln. Beide legen Waren und Gold hin, beide sagen zu. Jede
  Änderung hebt beide Zusagen auf.

## Munkeln

**Lauschen.** Dorfbewohner und Händler erzählen Gerüchte, etwa 60 % stimmen. Mit der Fähigkeit *Munkeln* meldet
sich das Bauchgefühl («klingt echt», «da ist was faul»). Bier hilft ebenfalls.

**Zettel am Brett.** Drei Arten:
- *Preis-Gerücht*: «Käthe zahlt bald das Doppelte für Pilze!»
- *Schatz-Gerücht*: «Da liegt ein Schatz vergraben, neben dem Bootssteg!»
- *Freier Text*: Werbung, Witze, Verabredungen. Hängt 15 Minuten, fliegt bei vielen Quatsch-Stimmen.

Pro Person läuft höchstens ein Gerücht. Alle anderen stimmen ab: **Stimmt!** oder **Quatsch!** Die Dorfbewohner
stimmen mit; sie glaubt man eher, wer Ansehen und Munkel-Stufen hat. Nach **4 Minuten** kommt die Wahrheit heraus:

| | Schreiber | Abstimmende |
|---|---|---|
| **Stimmt** | 15 Gold + 6 pro Gläubigem, +6 Ansehen, Erfahrung | «Stimmt!» gewinnt: 18 Gold + 2 pro Munkel-Stufe |
| **Gelogen**, Mehrheit zweifelt | **Pranger** 20 s, −12 Ansehen | «Quatsch!» gewinnt gleich viel |
| **Erfunden**, Mehrheit glaubt es | 20 Gold + 5 pro Gläubigem, viel Erfahrung | «Quatsch!» gewinnt, die anderen fielen darauf herein |

Glaubt die Mehrheit ein erfundenes Preis-Gerücht schon vorher, **ändert sich der Preis für 2 Minuten wirklich**
(doppelt oder halb). Daran verdienen kann jeder, der schnell ist.

**Schätze** liegen an 8 möglichen Orten. Hingehen und graben: 45 bis 110 Gold und ein Fundstück.

## Frech sein

- **Beklauen** (nur Dorfbewohner): 56 % Chance plus Munkel-Stufe, bei Wachen viel weniger. 4 bis 11 Gold. Wer
  erwischt wird: Pranger 18 s, −9 Ansehen. Wer gerade beklaut wurde, passt eine Minute lang auf.
- **Pranger**: festgebunden. Alle dürfen Tomaten und Verkohltes werfen.
- **Tomaten** auf freie Leute kosten ein wenig Ansehen.

## Gemeinsam

- **Hausbau** im Westen: Fundament, Balken, Dach und Wände. Für Material gibt es Gold, Erfahrung und Ansehen. Ist
  das Haus fertig, feiert das Dorf: **8 Minuten doppelte Erfahrung für alle**.
- **Ereignisse** alle paar Minuten: entlaufene Schweine (laufen weg, folgen aber Salat), die goldene Ente (schnell,
  gibt viel Gold), der hungrige Troll (gemeinsam füttern).

## Aufträge

Neun Aufträge führen durch alle Teile des Spiels, danach kommen laufend zufällige. Der goldene Punkt auf der
Minikarte zeigt, wohin.

## Allein üben

Gleiche Regeln auf dem eigenen Gerät, mit eigenem Spielstand. Nichts davon zählt im Online-Dorf.
