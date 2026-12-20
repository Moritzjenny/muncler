# Entscheidungen

Was gilt, warum, und von wem es kommt. Neueste Wünsche von Moritz gehen vor. Stand: 20.12.2026.

## Der Weg hierher

| Wann | Spiel | Was daraus wurde |
|---|---|---|
| 13.12.2026 | Kochshow «Live auf Sendung» (Marke `v0.1-kochshow`) | «Es zählt nur, was die Kamera sieht.» Am selben Tag ersetzt, kein Grund notiert |
| bis 20.12. | Büro, dann Einkaufszentrum mit Langfingern | für Moritz «super langweilig» |
| 20.12. | Mittelalterdorf Munkelbach in Godot (Marke `v9-munkelbach`) | «echt cool», aber zu wenig Spass, Mehrspieler wacklig, Laden «viel zu lang» (18 MB) |
| 20.12. | **Muncler Cuisine** | Idee von Moritz, mit einem anderen KI-Agenten ausgearbeitet |

Moritz braucht von den alten Projekten nichts mehr. Sie stehen nur noch in der Git-Geschichte.

## Was Moritz will (sinngemäss aus den Nachrichten)

- Lustig ab 2 Personen, allein vollständig spielbar: «wenn man alleine ist, muss man alle Sachen alleine machen,
  wenn man mehr Leute hat, können die einem helfen». Zu zweit bis zu viert wird parallel gearbeitet.
- Keine festen Rollen. Jeder darf jederzeit alles.
- Eine Bestellung kommt in die Küche, dazu eine Anleitung: für dieses Menü musst du A, B und C machen.
- Küchenschritte sind **Minispiele mit echter oder fast echter Physik**: schneiden, braten, kochen, dosieren, anrichten.
  «Die Physik in den Minigames ist wichtig. Das ist glaub auch das, was es lustig macht.»
- Was man schneidet, bleibt genau so geschnitten, für alle sichtbar, bis auf den Teller. Es sieht dann meistens lustig schlecht aus.
- Fleisch kann man verbraten oder, wenn es dick ist, innen roh lassen.
- Teller abwaschen gehört dazu.
- Ausserhalb der Minispiele: Kollegen packen, rempeln, werfen. Muss nicht spielentscheidend sein.
- In der Küche voller Krach, durch die Schwingtür «ZACK» ruhiger **Jazz**, und den Weltuntergang hört man nur noch schwach.
- Gut aussehen und stimmig sein, aber nicht lahm. Soll auch auf dem Handy gehen.
- Bilder in `docs/bilder/`: «so in der Art, muss ja nicht genau so sein».
- Ausgearbeitete Ideen des anderen Agenten (Kampagne, Personal, Upgrades, weitere Minispiele) sind Vorschläge, keine Pflicht.

## Grundsätze

1. **Der Gast merkt nur, was er sieht.** `sicht.js` schickt vom Platz des Gastes Strahlen auf den Teller. Darum hilft es
   wirklich, die verbrannte Seite nach unten zu drehen oder Sauce darüber zu giessen. Roh innen merkt er beim Essen immer.
2. **Makel statt Prozente.** Keine Wertung «Hygiene 12 %», sondern sichtbare Pannen, jede mit einem Trick zum Vertuschen.
   Vertuschte Makel geben Trinkgeld: schlampig und schlau soll sich lohnen.
3. **Munkeln:** Fällt dem Gast etwas auf, fragt er. Wer den passenden feinen Namen wählt («Röstung Vésuve» für verbrannt),
   macht die Panne zur Spezialität. In der Gruppe muss der Kellner wissen, was in der Küche passiert ist.
4. **Küchenbesichtigung ist der Höhepunkt:** Ein Gast will dem Koch danken und kommt in die Küche. Aufräumen, ihn mit Wein
   aufhalten oder sich vor das Feuer stellen (der Körper verdeckt die Sicht wirklich).
5. **Klein anfangen:** eine Küche, ein Saal, wenige Gerichte. Erst wenn der Kern lustig ist, kommt mehr dazu.
6. **Physik dort, wo sie Spass macht:** volle Physik in den Minispielen. In der Welt einfache Wurfbögen, weil viele
   Dinge, die überall gleich herumfliegen müssen, online das Schwierigste sind.

## Technik

| Entscheid | Grund |
|---|---|
| Three.js statt Godot | Godot allein lud 9,6 MB. Ziel jetzt: unter 2 MB für alles |
| Zutaten als Schnitt von Ebenen | beliebig oft schneidbar, ein Stück braucht nur ein paar Zahlen im Netz, überall gleich |
| Rapier 0.14 (nicht neuer) | 0,5 MB statt 1,2 MB, kann alles Nötige; lädt im Hintergrund |
| Licht vorgerechnet (`raum/backen.mjs`) | sieht weich und warm aus, kostet auf dem Handy nichts |
| Küche und Saal sind zwei Bühnen, beide mit Blick auf die Schwingtür | so zeigen es die Konzeptbilder; beim Durchgehen wird umgeblendet |
| Server in Node, dieselbe Regel-Datei im Browser | allein spielen braucht keinen Server, und es gibt nur eine Wahrheit |
| Physik rechnet der Spieler, der das Minispiel spielt | kein Ruckeln, der Server bleibt klein (1 CPU, 1 GB) |
| Herd: Zeit bis durch ∝ Dicke², Bräune je Seite | dünne Stücke verbrennen zuerst, dicke bleiben innen roh, ohne Sonderregeln |
