# Idee und Absichten

## Worum es geht

«Man munkelt …» ist der Kern. In **Munkelbach** steht eine goldene Ente auf dem Brunnen, die Schweine
entlaufen ständig, und am Anschlagbrett hängen Zettel, die stimmen oder auch nicht. Alle Spieler leben im
**selben Dorf**, ihr Besitz bleibt gespeichert, und fast alles geht besser mit anderen zusammen (oder auf
deren Kosten).

Wer spielt: Leute, die zwischendurch zehn Minuten im Browser etwas Lustiges machen wollen, und Leute, die
gern über Wochen etwas aufbauen. Ohne Anmeldung, ohne Installation, auch auf dem Handy.

**Das Ziel:** sich einen Platz im Dorf aufbauen. Es gibt keinen Endpunkt, an dem jemand gewonnen hat. Wer heute
angelt, kann morgen schmieden. Für eine gute Runde reicht ein kleines abgeschlossenes Vorhaben, und am Ende
weiss man, worauf man beim nächsten Mal Lust hat.

**Der Massstab:** Wird aus einem einfachen Vorhaben eine Geschichte, die man jemandem erzählen möchte?

| Zeitraum | Was antreibt | Stand |
|---|---|---|
| Erste Minuten | sich zurechtfinden, etwas sammeln, der erste Erlös | eingebaut |
| Ein Abend | bessere Angel, einem Gerücht nachgehen, zusammen ein Dorfproblem lösen | eingebaut |
| Mehrere Abende | ein Handwerk meistern, eigener Marktstand, gemeinsam ein Haus bauen | eingebaut |
| Langfristig | eigener Betrieb, eigenes Haus, die Umgebung erkunden, im Dorf bekannt sein | spätere Idee, bisher nur Ansehen und Rangliste |

«Eingebaut» heisst: spielbar und automatisch geprüft, aber noch nicht mit mehreren Menschen ausprobiert.

### Nach dem ersten Verkauf

Die wichtigste Prüffrage: Läuft man danach freiwillig nochmals los? Nach den ersten zwei Aufträgen hat man rund
50 Gold und kann wählen: auf besseres Werkzeug sparen (ab 80), Fisch braten statt roh verkaufen (bringt gut das
Doppelte), für 15 Gold einen Stand mieten oder einem Gerücht folgen.

Zu zweit wird dieselbe Runde anders: Man teilt sich Sammeln und Kochen auf und tauscht von Hand zu Hand, kauft am
Stand des anderen, kann sich bei Gerüchten helfen oder hereinlegen, und entlaufene Schweine lassen sich einander
zutreiben.

## Wie es sich anfühlen soll

1. **Lustig vor ernst.** Keine Kämpfe auf Leben und Tod, keine Verluste, die wehtun. Strafen sind peinlich
   statt teuer: Pranger, Tomaten, weniger Ansehen.
2. **Gemütlich mit Reibung.** Sammeln geht nebenbei, aber wer im richtigen Moment klickt, ist deutlich schneller.
3. **Andere Leute sind der Inhalt.** Händler kaufen alles, aber echte Spieler zahlen besser und reden zurück.
4. **Schön anzusehen.** Warm, rund, farbig, weiche Formen. Immer etwas, das sich bewegt.
5. **Sofort verständlich.** Oben links steht immer ein nächster Schritt. Nichts muss man lesen, um loszulegen.
6. **Der Witz funktioniert auch für die betroffene Person.** Wer am Pranger steht oder hereinfällt, soll mitlachen
   können.

## Warum die Regeln so sind

**Munkeln muss sich mit Wahrheit und mit Lüge lohnen.** Sonst wäre entweder jeder Zettel wahr oder jeder
gelogen, und das Brett wäre langweilig.
- Die Wahrheit ist sicher: Gold, Erfahrung und Ansehen. Ansehen bringt bessere Preise, und man glaubt dir eher.
- Die Lüge ist ein Spiel mit Risiko: Glaubt das Dorf sie, ändert sich der Preis wirklich für zwei Minuten.
  Wer vorher eingekauft hat, verdient. Fliegt sie auf: Pranger.
- Ansehen ist das Kapital der Lügner. Man baut es mit Wahrheit auf und verspielt es mit einer grossen Lüge.
- Wer abstimmt, gewinnt mit gutem Gespür. Hinweise bekommt man durch Lauschen, Hingehen und Überlegen
  (wer profitiert davon?). Die Fähigkeit *Munkeln* verstärkt das Bauchgefühl.
- Die Dorfbewohner stimmen mit ab, damit es auch mit wenigen Spielern funktioniert.

**Handel hat vier Wege**, vom bequemsten zum lohnendsten: Händler (immer, aber Preise fallen bei grossen
Mengen), Preis-Gerüchte abwarten, eigener Stand (verkauft auch, wenn man weg ist), Handel von Hand zu Hand.
Händler verkaufen teurer, als irgendwer ankauft, damit es keine Goldmaschine ohne Arbeit gibt.

**Alles hängt zusammen.** Holz wird Brett, Brett geht in den Hausbau, der Hausbau gibt ein Fest mit doppelter
Erfahrung für alle. Verkohlter Fisch ist Wurfmaterial für den Pranger. Nichts ist ganz nutzlos.

**Ereignisse stören die Routine.** Schweine, goldene Ente und Troll bringen Leute am selben Ort zusammen,
ohne dass man sich verabreden muss.

**Nichts lässt sich wegnehmen.** Man kann Dorfbewohner beklauen, aber keine Mitspieler. Beim Handel müssen
beide zusagen, und jede Änderung hebt die Zusagen auf. So kann man frech spielen, ohne jemandem den Abend
zu verderben.

## Grafik

Vorbilder von Moritz: stilisiertes Dorf mit Fachwerk, Wassermühle, Schmiede, Wald mit Zelt und Wegweiser,
Figuren mit Tunika, Kapuzenkragen und Rucksack, Anzeigen in dunklem Schiefer mit hellem Rand. Zurzeit entstehen
alle Modelle im Code. Sie sind so abgelegt, dass man sie einzeln durch bessere (z. B. aus Meshy) ersetzen kann.

## Offene Fragen

Für Moritz zu entscheiden, am besten nach dem Ausprobieren mit Freunden:

1. **Tempo:** Kommt man zu schnell oder zu langsam voran? (Stufenkurve und Preise in `daten.gd`)
2. **Lügen:** Lohnt es sich zu oft, zu selten? Sind 4 Minuten bis zur Auflösung zu lang?
3. **Belohnung in Abwesenheit:** Wer vor der Auflösung eines Zettels geht, bekommt nichts. Nachzahlen?
4. **Konto:** Der Spielstand hängt am Gerät. Soll man ihn mit einem Code auf ein anderes Gerät mitnehmen können?
5. **Kämpfe:** Soll es Kämpfe geben (Wildschweine, Räuber, Turnier) oder bleibt das Dorf friedlich?
   Schwerter sind zurzeit nur Handelsware.
6. **Mehr Welt:** Mine, Verlies, Nachbardorf, Burg, Museum mit Ritter-Saal?
7. **Eigenes Haus:** Nach dem gemeinsamen Hausbau ein Haus besitzen und einrichten?
8. **Benehmen:** Grobe Schimpfwörter werden ersetzt. Braucht es Stummschalten, Melden, Sperren?
9. **Gilden, Freundesliste, Briefe** an Leute, die gerade nicht da sind?
10. **Modelle:** Welche zuerst ersetzen? Vorschlag: eine Figur mit Skelett als Test (Wirt Bodo), dann die Taverne.
11. **Wirtschaft auf Dauer:** Kommt genug Gold wieder aus dem Spiel (Werkzeug, Taschen, Standmiete)?

Dazugekommen beim Abgleich mit einer zweiten Sicht auf das Spiel (20.12.2026):

12. **Holz als Brennstoff:** Soll Kochen Holz brauchen? Dann brauchen sich Holzfäller und Fischer gegenseitig.
13. **Falsche Gerüchte:** Glaubt das Dorf eine Lüge, kann ein Preis für zwei Minuten auf die Hälfte fallen. Soll der
    übliche Preis immer garantiert sein?
14. **Stufen:** Zurzeit 1 bis 50. Reichen 20, dafür mit mehr Neuem pro Stufe?
15. **Titel:** «Dorflegende», «Berüchtigter Hühnerdieb» statt nur Ansehen als Zahl?
16. **Pranger:** Was kann man dort selbst Lustiges tun, statt nur zu warten?
17. **Springen:** Braucht es das?
18. **Ente oder Gans?** Im Spiel ist das Wahrzeichen eine goldene Ente.
