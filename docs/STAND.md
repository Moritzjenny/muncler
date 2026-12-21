# Stand

Stand: 21.12.2026. **Online auf [muncler.ch](https://muncler.ch)**, Version 16.1.

| Teil | Stand |
|---|---|
| Alleinspielen, Koop bis 4 mit Code oder Link, mitten im Abend dazukommen | fertig |
| Laufbahn über acht Orte (Version 16): Gerüst, erster Ort «Letzte Ausfahrt» (Raststätte), Finale | fertig, von Moritz noch nicht gespielt. Sechs Orte fehlen noch und werden übersprungen; die Gäste der Raststätte sehen noch aus wie der Baron (Figuren: zweiter Agent) |
| Dreizehn Gerichte (sechs einfache für den ersten Abend), sechs Minispiele mit Physik (schneiden, braten, kochen, anrichten, abwaschen, einschenken) | fertig |
| Kasse, Laden in der Zeitung, fünf Küchengeräte, Karte des Abends (Version 15) | fertig, von Moritz noch nicht gespielt |
| Entsetzte Gäste bei frechen Tellern, Gäste reagieren auf alles, was im Saal fliegt (Version 15) | fertig, von Moritz noch nicht gespielt |
| Gäste, feine Namen, Trinkgeld, Kritiker, Küchenbesichtigung, Feuer, Hummer, Pfützen, Zeitung am Schluss | fertig |
| Packen, werfen, rempeln, losstrampeln | fertig |
| Wein einschenken, sechs Streiche unter Kollegen (Version 14) | fertig, von Moritz noch nicht gespielt |
| Acht Überraschungen zur Wahl, Sonderwünsche, Titel, Rekord | fertig, von Moritz noch nicht gespielt |
| Handy (quer und hochkant) | fertig, nur in simulierten Handys geprüft |
| Ton | Neue Küchenmusik und Saal-Jazz nach der ersten Rückmeldung. Hörtest der neuen Fassung offen. |
| Server, Admin-Seite mit Statistik | fertig |

## Neu in Version 16.1: Raststätte nachgebessert (21.12.2026, Server und Webseite)

Moritz hat die Raststätte gespielt und fünf Fehler gemeldet. Alle fünf sind behoben:

- **Die Tür liegt jetzt in derselben Wand wie die Durchreiche** (Küche rechts, Gästebereich links, gleiche Höhe). Vorher ging man in
  der Küche nach hinten hinaus und kam im Gästebereich von vorne herein, während man durch die Durchreiche nach rechts hinübersah: Der
  Nebenraum war «anders orientiert, als wenn ich zur Tür rauslaufe». Jetzt führt beides in dieselbe Richtung. Dafür kann eine Tür
  auch in einer Seitenwand sitzen (`RAUM[r].quer`, siehe `docs/ORTE.md`).
- **Das Spülbecken ist offen.** Der Unterbau der Theke lief als geschlossener Kasten durch das Becken, der Teller lag darunter. Die
  Spüle steht neu am hinteren Ende der Theke (dort, wo vorher nichts war), mit Regal darüber.
- **Bei der Tür guckt nichts mehr durch:** Die Fensterbank des Gästebereichs ragte in die Küche. Jeder Raum zeichnet vom andern nur
  noch, was hinter der eigenen Wand liegt.
- **Nur noch ein gelber Rahmen** um die Durchreiche, auch von den Gästen aus; Regal und Wasserhahn der Küche schweben nicht mehr im
  Gästebereich.
- **Was nur die Kamera eines Minispiels sieht, wird mitgebacken** (`seiten()` in `raum/licht.mjs`): Neben dem Becken fehlte sonst ein
  Stück Arbeitsplatte.
- **Geprüft:** `npm test` (195), darunter neu «Die Tür liegt in derselben Wand wie die Durchreiche» (durchgehen und durchgeworfen
  werden, beide Richtungen). Im Browser ohne Fenster und Ton: Tür von beiden Seiten und von oben, Gang hindurch mit echten Tasten,
  Durchreiche von beiden Seiten, Abwaschen, gekaufter Saucenspender und Wecker an ihrem Platz. Probe grün.
- **Dabei, aber noch ausgeschaltet:** die Regeln der Mensa (`gebaut: false`): Kessel, Schalen, Schöpftisch, Tablett mit Fächern,
  12-Uhr-Welle. Räume, Schöpfspiel und Prüfungen fehlen noch.

## Neu in Version 16: die Laufbahn beginnt an der Raststätte (21.12.2026, Server und Webseite)

Der Plan für alle acht Orte steht in `docs/ORTE.md`, die Regeln der Raststätte in `docs/SPIELREGELN.md` («Die Laufbahn und ihre Orte»).

- **Laufbahn:** Wer neu ist, beginnt an der «Letzten Ausfahrt» und kommt nach zwei Schichten ins Fünfsternhaus (die sechs Orte
  dazwischen werden übersprungen, bis sie gebaut sind). Die Startseite fragt «Wo geht es weiter?»: Jede erreichte Stufe lässt sich
  wählen. Wer schon vor Version 16 gespielt hat, behält seine Abende im Finale. Die Zeitung heisst je Ort anders («Rastplatz-Bote»)
  und erzählt am letzten Abend, warum es weitergeht; beim Ankommen steht die Geschichte des neuen Orts im Bild.
- **Letzte Ausfahrt:** eigene Küche (zwei Fritteusen, zwei Pfannen, Insel, Kaffeemaschine) und eigener Gästebereich (Tablettschiene,
  Kasse, vier Plätze, Fenster auf den Parkplatz im Regen). Der Gast kommt selbst an die Durchreiche, bestellt dort, zahlt an der
  Kasse und setzt sich. Neu: Schnitzel, Bratwurst, Kartoffelsalat, Zitronenschnitz, Ketchup aus der Flasche, Kaffee (läuft über,
  wenn man ihn vergisst; selber trinken macht schnell und zittrig). Der Kniff ist der Reisecar: Er hupt, fährt vor dem Fenster vor,
  und 25 Sekunden später wollen drei bis fünf Leute dasselbe Tagesmenü.
- **Durch die Durchreiche** sieht man in den anderen Raum und wer dort steht.
- **Gerüst für die nächsten Orte:** Grundriss, Regeln, Zahlen und Sprüche je Ort; `welt.js` baut jede Küche aus dem Plan; Räume werden
  je Ort gebacken und erst geladen, wenn man dorthin geht (Ladezeit der Startseite unverändert).
- **Geprüft:** 29 Prüfungen in `test/ausfahrt.test.mjs` (Schiene, Kasse, Mitnehmen, Reisecar, Kaffee, Geräte mit Platz, Laufbahn, ein
  Anfänger-Blechkoch schafft beide Schichten allein). Im Browser ohne Fenster und Ton: beide Räume von oben und in der Ich-Sicht, beide
  Schichten, ein Blechkoch als zweiter Koch über drei Minuten, Zeitung, Umzug ins Finale und zurück zum Titelbild. Die Probe spielt
  jetzt allein an der Raststätte und zu zweit im Finale (die zweite Person muss dafür erst dorthin umziehen).
- **Noch nicht geprüft:** Handy an der Raststätte, zu viert, echte Maus. **Gespielt hat es noch kein Mensch.**

## Neu in Version 15: Geräte, Karte des Abends, empfindliche Gäste (21.12.2026, Server und Webseite)

Der fünfte Wunsch nach Version 13 (Geräte kaufen), dazu mehr Abwechslung am ersten Abend und vier Dinge, die Moritz beim Spielen aufgefallen
sind. Regeln mit Zahlen in `SPIELREGELN.md` («Kasse und Geräte», «Gerichte», «Der Gast», «Im Saal fliegt etwas»), Gründe in `ENTSCHEIDUNGEN.md`.

- **Kasse und Laden:** Was ein Abend einbringt, bleibt in der Kasse. In der Zeitung steht der Laden: Küchenwecker (120), Saucenspender
  (220), Schneidemaschine (380), Fritteuse (450), Geschirrspüler (600). Gekauftes steht ab dem nächsten Abend in der Küche und bleibt.
  Jedes Gerät nimmt einen Handgriff ab und hat eine Macke (die Fritteuse brennt, die Schneidemaschine schneidet auch das Steak,
  über die offene Klappe des Geschirrspülers stolpert, wer rennt, der Spender macht beim zweiten Druck eine Pfütze).
- **Karte des Abends:** Nicht mehr alle Gerichte jeden Abend, sondern drei bis fünf («Heute auf der Karte: …»). Am ersten Abend drei von
  sechs einfachen Gerichten, zufällig. Vier neue einfache: Steak Nature, Pommes Dorées, Tomates Simples, Crudités du Jardin.
  Steak Frites und Carpaccio Vert gibt es erst mit Fritteuse und Schneidemaschine, dafür schon ab Abend 2.
- **Zettel grösser** auf grossen Bildschirmen (ab 1500 Pixel Breite in drei Stufen bis 1.75-fach).
- **Entsetzte Gäste:** Liegt vom Bestellten so gut wie nichts auf dem Teller (die rohe Tomate statt des Steaks), sagt der Gast, was er
  davon hält, und der feine Name rettet das nur noch mit Glück (1 zu 4, beim leeren Teller 1 zu 10). Sonst geht er, ohne zu zahlen.
- **Im Saal fliegt etwas:** Geworfenes trifft Gäste am Tisch (Fleck, Spruch), eine volle Flasche zerplatzt und spritzt, und wer es
  nur sieht, sagt auch etwas dazu. Jeder Gast hat ein Gemüt: Der Frohe lacht und gibt mehr Trinkgeld, der Strenge geht, die andern
  murren, bis es ihnen reicht. Die offene Flasche verliert im Flug Wein.
- **Messer:** Der Griff zeigt jetzt von jeder Seite des Bretts zu einem hin (von Norden war es um 180 Grad verdreht). Die Klinge steht
  steil nach unten dicht über dem Schnittgut, die gestrichelte Schnittlinie ist weg (Rückmeldung an Moritz: «zu schräg gehalten»).
  Zum Ausprobieren, lässt sich leicht zurückdrehen.
- **Sicht von oben:** Fritteuse und Schneidemaschine stehen an der Rückwand, wo die eigene Figur sie verdeckt. Darum schwebt über
  ihnen ein Meldelicht (orange: läuft, grün: fertig, rot blinkend: gleich schwarz), und der Knopf der Fritteuse sagt, wie weit es ist
  («Korb leeren: goldbraun!»).

Geprüft: 157 Prüfungen (17 neue in `test/geraete.test.mjs`, 14 in `test/saal.test.mjs`; die Blechköche benutzen die Geräte), Probe im
Browser, dazu von Hand im unsichtbaren Browser: Laden am Bildschirm und am Handy, alle Geräte von oben und in der Ich-Sicht,
Saucenspender, Messer von Süden, Norden und oben, entsetzter Gast, Treffer und Flasche im Saal. **Nicht geprüft:** zu zweit im Browser
mit mitgebrachten Geräten (nur an den Regeln und am Server), echte Telefone, und ob es Spass macht.

## Neu in Version 14: Wein und Streiche (21.12.2026, Server und Webseite)

Zwei der fünf Wünsche nach Version 13. Regeln mit Zahlen in `SPIELREGELN.md` («Wein», «Streiche»), Gründe in `ENTSCHEIDUNGEN.md`.

- **Wein einschenken:** Ab Abend 2 bestellen manche Gäste Wein dazu (Zettel «Wein dazu», Glas über dem Gast). Flasche am Weinwagen
  holen, am Tisch im Minispiel einschenken: Flasche führen, kippen, mit echtem Strahl. Zwischen den goldenen Ringen gibt es Trinkgeld,
  daneben einen Fleck aufs Tischtuch, viel daneben eine Pfütze und −½ Stern. Glas und Fleck bleiben auf dem Tisch stehen.
- **Streiche** mit der Taste fürs Packen (`Q`, am Handy «Plagen»), je nachdem, was man trägt: Löscher = einschäumen, Mopp = Füsse
  wegwischen, Flasche = Wein einflössen (Schwips mit Schluckauf), Hummer = ansetzen. Dazu «BUH!» als siebter Ruf, und Geworfenes
  trifft, wer keine Hand frei hat (Fleck auf der Jacke). Ein neugieriger Gast lässt sich einschäumen.
- Die Weinflasche ist grösser, und in der Ich-Sicht hält man sie mit dem Daumen vorn und den Fingern hinten (beides von Moritz).
- Drei neue Titel für die Zeitung: Plagegeist, Blitzableiter, Sommelier.

- Behoben vor dem Hochladen: In der Ich-Sicht war die Maus schon in der Lobby gefangen (man kam nur mit Esc auf «Türen auf!»), jetzt wird sie
  erst am Abend eingefangen. Eine Nachricht, an der die Regeln scheitern, beendet nicht mehr den ganzen Server (gab es seit Version 13).

Geprüft: 126 Prüfungen (16 neue in `test/streiche.test.mjs`, die Blechköche schenken ein), Probe im Browser, dazu von Hand im
unsichtbaren Browser: alle Streiche in beide Richtungen in der Ich-Sicht und von oben, am Handy hoch und quer, in Safaris Motor;
Einschenken von vorn und von der Seite, erschreckt und mit Schwips. **Nicht geprüft:** echtes Zusammenspiel zweier Menschen, echte
Telefone, und ob es Spass macht.

## Neu in Version 13: Kein Abend wie der andere

Antwort auf «Wiederholt sich dann aber immer ein bisschen». Warum genau so, steht in `ENTSCHEIDUNGEN.md`.

- **Drei Karten vor jedem Abend**, alle stimmen ab: Vollmond, Frisch gebohnert, Riesengemüse, Zwillingstreffen, Nachtzug, Fünf Espresso,
  Verknotete Schürzen (ab zwei Köchen), Stromausfall. Ab Abend 8 zwei davon gleichzeitig.
- **Sonderwünsche** der Gäste, neun Stück, und **vier neue Gerichte** an den Abenden 4 bis 7.
- **Zeitung:** ein Titel für jeden Koch, Rekord, Titelsammlung, was morgen neu ist.
- Der goldene Pfeil widerspricht sich nicht mehr, wenn zwei Gäste dieselbe Zutat verschieden klein wollen.
- Statistik: zeigt, welche Überraschungen gewählt werden und wie diese Abende ausgehen. Automatische Testbesuche zählen nicht mehr mit.

## Zum Ausprobieren: Ich-Sicht (20.12.2026, nur Webseite)

Erster von fünf Wünschen nach Version 13 (siehe `ENTSCHEIDUNGEN.md`, «Was Moritz will»). Plagen und Wein sind Version 14, es folgen:
Geräte kaufen, andere Orte (Mensa, Hochzeit).

- **Man sieht die Küche aus den eigenen Augen.** Maus (oder rechter Daumen) schaut, WASD läuft, Klick = `E`, Rechtsklick = `Q`.
  `V` oder das Menü schaltet zurück zum Blick von oben; das Spiel ist in beiden Sichten dasselbe.
- Küche und Saal haben dafür Decke und Vorderwand bekommen: Lieferantentür, Tafel «Tage ohne Brand: 0», Garderobe, Kassettendecke,
  und durch Schwingtür und Durchreiche sieht man aus dem Saal ein Stück Küche.
- Was man trägt, sieht man unten rechts. Wen man trägt, hält man vor sich. Wer hinfällt, liegt schief am Boden.
- Offen: ob Moritz die Ich-Sicht behalten will. Dann lohnt es sich, die Räume geschlossen zu beleuchten und den Blick von oben aufzugeben.

## Ich-Sicht, zweite Runde (21.12.2026, Server und Webseite, weiterhin Version 13)

Nach Moritz' erster Runde in der Ich-Sicht:

- **Hände:** Man sieht die eigenen Hände. Sie halten, was man trägt, greifen, stossen die Tür auf und werfen.
- **Minispiele drehen nicht mehr um:** Schneiden, Kochen, Anrichten und Abwaschen zeigen die Arbeitsfläche von der Seite, an der man steht.
  Ein Herz darf auf dem Teller in jede der vier Richtungen zeigen.
- **Kopf und Augen:** Die andern sehen am Kopf, wohin man schaut. Köche und Gäste schauen einen an, Gäste drehen den Kopf zum Kellner.
- **Handy:** Kollegen packen und werfen geht mit dem Knopf «Packen» und mit dem grossen Knopf.
- Messer auf den Brettern haben wieder beide Seiten der Klinge. Im Titelbild steht die Tür nicht mehr im Weg. Der Abzug hat von unten
  Filter und Lampen.
- Zwei eigene Fehler der ersten Runde behoben: Liegend sah man nicht vom Boden, und die Hand wippte nicht beim Gehen. Beide Male hatte ein
  Kommentar mitten in der Zeile den Rest verschluckt. Eine Prüfung sucht jetzt danach.

## Nachbesserung: Tragen in der Ich-Sicht (21.12.2026, nur Webseite)

Moritz: Beim Hochheben schwebten die Hände über der getragenen Person. Jetzt liegt sie quer vor einem **auf** den Armen, schaut einen an
und verdeckt die Hände. Geprüft im Browser: Kollege und Gast tragen, hoch- und hinunterschauen, werfen, Handy quer und hoch.

## Nachbesserung: Pfanne (20.12.2026, nur Webseite)

- **Nichts fällt mehr durch die Pfanne.** Sie ist in der Physik so gross wie im Bild und massiv, bewegt sich gleichmässig, und der Wender
  schiebt nicht über den Rand. Stücke stecken nicht mehr mit einer Ecke im Boden und liegen ruhig. Nachgemessen in je 400 Versuchen
  (wenden, schwenken, schieben, rütteln, bei 20 bis 120 Bildern pro Sekunde und mit Rucklern): vorher bis zu 229 Durchfaller, jetzt keiner.
  Wer fest schwenkt oder rüttelt, wirft weiterhin etwas hinaus: Das ist Absicht.

## Version 12 (nach der zweiten Rückmeldung von Moritz)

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

- `npm test`: 195 Prüfungen (7 davon für die Gliederung der Orte, 31 für Raststätte und Laufbahn), darunter 51 ganze Abende mit 1 bis 4 Blechköchen und jede Überraschung einen Abend lang. Keiner darf festhängen, kein Hinweis darf den vorigen
  aufheben. `pannen.test.mjs` und `anfaenger.test.mjs` halten fest, was Moritz gestört hat (Tür, Feuer, Hummer, Sterne, Kartoffeln).
  Der `Anfaenger` in `hilfe/roboter.mjs` spielt langsam und umständlich wie ein Mensch: Allein muss er den ersten Abend mit mindestens
  3½ Sternen schaffen. `physik.test.mjs` prüft mit der echten Physik, dass Wenden wendet, nichts durch den Pfannenboden fällt und nichts darin steckenbleibt. Schneller geht es, wenn man die Dateien in `test/` gleichzeitig startet.
- In Chrome und Safari (Playwright), auch im Handyformat: Titel, Lobby, alle Minispiele, alle Gerichte mit echten Tasten und Mauszügen.
- Version 13 ebenso: Karten, jede Überraschung in beiden Räumen, jeder Wunsch mit der Maus, Laufen auf Seife, Mond und Espresso, zu zweit
  mit Gleichstand und Gummiband. Alle 28 Paare von Überraschungen mit geübten und umständlichen Blechköchen.
- Auf dem echten Server: zu zweit mit Code, Menü nach 0.2 bis 0.9 s, alles geladen nach 0.5 bis 1 s.
- Verbindung weg und wieder da, Server neu gestartet, Seite neu geladen.
- Ich-Sicht: Bilder aus allen Ecken beider Räume, ein ganzes Gericht in Chrome und Safari-Technik, Handy quer und hoch mit echten
  Berührungen, zu zweit packen, tragen und werfen. Das Einfangen der Maus lässt sich ohne Fenster nicht prüfen (der Browser lehnt es ab):
  Dort ist nur der Ablauf mit nachgestelltem Einfang geprüft. **Mit echter Maus hat es noch niemand gespielt.**
- Ich-Sicht, zweite Runde: jede Haltung der Hände in Chrome, Safari-Technik und im Handyformat; Brett von drei Seiten, Topf von zwei,
  Pass und Spüle; ein Herz von der Küchenseite gemalt (86 %) und derselbe Teller danach von oben; zu zweit Kopf und Augen; auf dem Handy
  packen und werfen mit beiden Knöpfen; liegend vom Boden; Titelbild quer und hoch.
- Version 14: siehe oben unter «Neu in Version 14». Die Blechköche holen Wein und schenken ein; die Streiche prüft `streiche.test.mjs`
  an den Regeln, der Browser dazu ist von Hand durchgespielt (ein Koch im Browser, der zweite über die Regeln ferngesteuert).

## Was man noch nicht weiss

- Zu zweit lustig ist es: vier Abende am Stück, «richtig cool», «recht witzig» (20.12.2026, noch mit Version 11). Aber: **«Wiederholt sich dann
  aber immer ein bisschen».** Version 13 ist die Antwort darauf, gespielt hat sie noch niemand. Zu beobachten: Welche Überraschungen werden
  gewählt, welche gemieden (Admin-Seite)? Wird nach der Zeitung gleich weitergespielt? Macht das Gummiband Spass oder nervt es?
- Ob ein Abend für Menschen zu schwer oder zu leicht ist. Blechköche holen immer fast alle Sterne. Zum Schrauben: `ABEND` und `HERD`
  in `daten.js` (viele Zahlen stehen dort je Anzahl Köche).
- Wie es auf einem alten Handy läuft.
- Version 14: Machen die Streiche zu zweit Spass, oder nerven sie (vor allem Mopp und Schaum)? Ist der Wein allein zu viel? (Der Pfeil schickt jetzt jeden hin, der ohnehin im Saal steht.) Sind die Schonfristen richtig (`schonung` in `STREICHE`)?
  Trifft man das Glas mit Maus und Finger gut genug? Zum Schrauben: `WEIN` und `STREICH` in `daten.js`.
- Version 16: Ist die Raststätte als Einstieg leicht genug und trotzdem lustig? Kommt der Reisecar zu früh, zu oft, mit zu vielen
  Leuten? Reichen drei Plätze an der Durchreiche? Merkt man, dass man durch die Durchreiche reicht statt zu servieren? Ist der Kaffee
  ein Spass oder eine Last? Zum Schrauben: `DATEN` und `REGELN` in `src/gemeinsam/orte/ausfahrt.js`, `KAFFEE` in `daten.js`.
- Version 15: Stimmen die Preise? (Blechköche verdienen allein 360 bis 510 je Abend, zu zweit 570 bis 970: das erste Gerät nach einem
  Abend, alle fünf nach drei bis fünf.) Schneidet man mit dem steilen Messer ohne Linie genauer oder schlechter? Ist 1 zu 4 beim
  entsetzten Gast lustig oder zu streng? Gehen im Saal zu viele Gäste, wenn Kollegen sich bewerfen? Zum Schrauben: `GERAETE`, `GERAET`,
  `KARTE`, `ENTSETZT`, `SAALWURF` in `daten.js`.

## Als Nächstes

- **Geräte, zweiter Teil:** solche, die neue Gerichte bringen (Mixer, Backofen, Rührwerk, Dessertstation), dazu Servierwagen, Sprinkler,
  Wischroboter. Moritz (21.12.2026): Die Geräte müssen dort stehen, wo man sie **auch von oben** sieht. Die Rückwand ist voll und von der
  eigenen Figur verdeckt; für mehr Geräte braucht die Küche Platz an der Ostseite oder frei im Raum.
- **Version 16, die Laufbahn** (Moritz, 21.12.2026): Die Muncler AG fängt an einer Raststätte an und arbeitet sich über acht Orte bis ins
  Fünfsternhaus von heute hoch, jeder Ort mit eigener Küche, eigenem Ablauf und einem Kniff. **Der ganze Plan steht in `docs/ORTE.md`**
  (Leiter, Geschichte, jeder Ort einzeln, Reihenfolge des Bauens, wer was baut).
  - **Gebaut:** das Gerüst und der erste Ort, die Raststätte (siehe oben «Neu in Version 16»).
  - **Als Nächstes:** die Mensa (Schöpfen), dann die Hochzeit (Tablett, Torte), danach Chilbi, Goldener Ochsen, Berghütte und
    Speisewagen. Nach jedem Ort: Prüfungen, Probe, hochladen, Moritz spielt.
  - **Figuren:** Der zweite Agent baut die Gäste in `src/spiel/orte/<id>/figuren.js`; bis dahin steht der Baron da. Lokal zeigt
    `?ort=mensa` die Gäste eines Orts, der noch nicht gebaut ist, im Saal des Finales; `?ort=ausfahrt&abend=2` führt direkt an die
    Raststätte.
  - **Offen an der Raststätte:** Tüte für Gäste, die es mitnehmen; Tablett in der Hand der neuen Figuren (`figur.hand`).
  - **Vorlagen:** `docs/bilder/orte/` (je Ort Küche, Gästebereich, drei Gäste und zwei Gerichte; `Bauvorlage.md`).
  - **Version 17:** die Überfahrt zwischen den Orten (Minivan, Helikopter, Boot) als eigenes Spiel.

## Ideen für danach (erst nach Rückmeldung)

Passend zu Version 13: ein stiller Abend («Baby schläft am Nebentisch», Lärm vermeiden), eine Saison von sieben Abenden mit Gala am Schluss,
verdientes Geld für unnütze Anschaffungen, Minispiele mit neuem Werkzeug (Crêpe werfen, Torte zu zweit tragen, Soufflé, das nicht
erschrecken darf). Ausserdem:

Sauce selber kochen, Kartoffeln schälen, Flambieren, Pfannkuchen wenden, Tablett balancieren, mehr Gerichte und Gäste,
Küche ausbauen mit dem verdienten Geld, Sprachchat, der durch die Schwingtür dumpf klingt.
