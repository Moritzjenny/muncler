# Muncler Cuisine – fünf Sterne, null Erfahrung

Einstieg für alle, die am Spiel arbeiten (Menschen und KI-Agenten). Bei grösseren Änderungen mitpflegen.

| Datei | Inhalt |
|---|---|
| `docs/ENTSCHEIDUNGEN.md` | **was entschieden wurde und warum** (zuerst lesen, wenn du übernimmst) |
| `docs/KONZEPT.md` | Idee, Ton, was lustig sein soll |
| `docs/SPIELREGELN.md` | alle Regeln mit Zahlen |
| `docs/STAND.md` | was fertig ist, was geprüft ist, was als Nächstes kommt |
| `docs/ORTE.md` | **Version 16:** die Laufbahn über acht Orte (Plan, Geschichte, was gebaut ist, wie ein Ort im Code zusammenhängt, wer was baut) |
| `docs/LAGERHALLE.md` | **Version 17:** die Lagerhalle, in der die Mannschaft vor jeder Schicht wartet, kauft und lädt (Ablauf, Regeln, wie sie gebaut ist) |
| `docs/VERSUCHE.md` | **Version 18:** die Versuchsküche: kleine spielbare Versuche zum Spielspass, was jeder herausfinden soll und wie man einen baut |
| `docs/GASTFIGUREN.md` | die 56 Gästemodelle des zweiten Agenten: Schlüssel je Ort, Grösse, Haltungen |
| `docs/DEPLOYMENT.md` | Server, Webseite, Admin-Seite |
| `docs/bilder/` | Konzeptbilder von Moritz: sie geben Stil, Kamera, Farben und Minispiele vor |
| `docs/bilder/orte/` | Vorlagen für die acht Orte der Version 16: je Ort Küche, Gästebereich, Figuren und Gerichte; `Bauvorlage.md` erklärt sie, `Orte.json` hat Farben und Listen |

## In einem Satz

1 bis 4 Leute ohne jede Ahnung führen ein Luxusrestaurant: Hinter der Schwingtür herrscht Chaos, davor
spielt ruhiger Jazz, und der Gast darf nichts merken. **Es zählt nur, was er sieht.**

## Zusammenarbeit

- Moritz (Besitzer) spricht Deutsch und schreibt «ss» statt «ß». Kurz und konkret auf Deutsch antworten.
  Moritz spielt selbst und schickt Bilder und Wünsche, oft mehrere nacheinander.
- Alles im Spiel und im Code ist auf Deutsch benannt. Keine Umlaute in Bezeichnern.
- Das Repo ist **öffentlich**: keine Zugangsdaten, keine Serveradressen von Konten, nichts aus `.deploy.env`.
- Keine Nachbauten bestimmter anderer Spiele: Genre-Ideen ja, fremde Namen, Figuren, Karten oder Texte nein.
- Gespeichert werden nur Spitzname, eine zufällige Geräte-Kennung und Spielereignisse. **Keine IP-Adressen.**
- Gelegentlich pushen und hochladen, damit Moritz ausprobieren kann.

## Aufbau

Kein Godot mehr. JavaScript-Module, Three.js fürs Bild, Rapier für die Physik, esbuild zum Packen, Node auf dem Server.

| Pfad | Was |
|---|---|
| `src/gemeinsam/` | läuft im Browser **und** auf dem Server |
| `… /kueche.js` (`Kueche`) | **alle Spielregeln**: Gäste, Herd, Feuer, Hummer, Küchenbesichtigung, Werfen (auch auf Gäste), Streiche, Wein, Kasse und Geräte, Karte des Abends, Wertung |
| `… /daten.js` | **alle Zahlen und Texte**. Hier wird am Gleichgewicht geschraubt |
| `… /aktionen.js` | was man womit gerade tun kann (Knöpfe im Browser, Prüfung auf dem Server) |
| `… /form.js` | schneidbare Zutaten: konvexe Körper aus Ebenen; ein Schnitt ist eine weitere Ebene |
| `… /sicht.js` | was der Gast auf dem Teller sieht, und daraus die Makel |
| `… /tablett.js` | Mensa: Masse von Tablett und Schale, die drei Fächer, was durcheinander liegt |
| `… /fest.js` | Hochzeit am See: alle Regeln des Fests in vier Akten (Häppchen, Goldtablett, Torte, Rolltisch, Noldi; der vierte Akt, die Rechnung mit der Polonaise, steht in `rechnung.js` und wird mit den Regeln aus `feilschen.js` gespielt). Die `Kueche` ruft sie nur an Orten mit `daten.FEST` |
| `… /huette.js` | Berghütte: alle Regeln, die nur dort gelten (Holzofen, Glocke, Gondel, Ei, Fondue, klebriger Käse), als `HUETTE_REGELN` für die `Kueche`; dazu `huetteAktionen` und `huetteAufgaben` |
| `… /fahrt.js` | Speisewagen: alle Regeln der Fahrt (Fahrplan mit Halten, Kurven, Tunnel, Kondukteur; Suppe mit Pegel, Torte, Kaffee aus der Kanne). Die `Kueche` ruft sie nur an Orten mit `daten.FAHRT` |
| `… /lager.js` | Lagerhalle: alles, was vor der Schicht gilt (kaufen, laden, bereit sein, abfahren), dazu `einsatz` (welcher Abend als Nächstes kommt) und `lagerHinweis`. Die `Kueche` ruft es nur in der Halle (`daten.LAGER`) |
| `… /leihgabe.js` | **Zur Probe** (Version 24): was heute auf dem goldenen Wagen steht, ohne dass es jemand bezahlt hat (`z.leih`, `geliehen(z, g)`). In der allerersten Schicht Silberhaube und Hummerkiste, danach je Schicht ein Gerät, das die Mannschaft noch nie hatte (`k.kennt`, weiss der Browser: `mc.probiert`). `hatGeraet` kennt die Leihgaben, darum geht alles Weitere von selbst |
| `… /anzahlung.js` | Anzahlungen: Jeder Ort der Laufbahn kostet Geld aus der Kasse (`ANZAHLUNG`, `WIRTE` in `daten.js`). `z.bezahlt`: die Orte, die euch gehören, `sparziel(z)`: worauf gespart wird, `danach(z)`: wohin es nach der Schicht geht |
| `… /feilschen.js` | **Feilschen am Tresen** (Version 20): Griff, «Teurer!», Nerven, Umfallen, Kegel, Wecken, der Verpächter. Zustand `g.feil`; die `Kueche` ruft es beim Servieren und in jedem Schritt. Zahlen und Sprüche: `FEILSCHEN` in `daten.js`, an und aus mit `regeln.feilschen` |
| `… /letzter.js` | der letzte Gast des Abends (zahlt das Doppelte, nimmt alles, was auf einem Teller liegt: `nimmtAlles`, `g.egal`) und der Schluss der Schicht (`nochDa`, `schlingt`, `ausklang`). Zahlen und Sprüche: `LETZTER` |
| `… /nase.js` | der Hummer im Gesicht eines Gasts (`g.nase`, `z.hummer.nase`): Solange er hängt, sieht der Gast nichts anderes und sagt einmal zu allem Ja. Sprüche: `LUXUS.hummer.nase`, im Bild `src/spiel/nasenbild.js` |
| `… /wurf.js` | Zielhilfe beim Werfen auf Kollegen (`regeln.zielhilfe`) |
| `… /flink.js` | **Handgriffe in der Küche.** Gekocht wird von Hand, in den Minispielen, immer (`handarbeit`: An der Stelle eines schnellen Knopfs steht das Minispiel; `HANDWEG`, `handHinweis`: Der goldene Pfeil führt dorthin). Mit einem Druck geht nur, was Lauferei spart: zwei Stück auf einmal, eine Portion samt Teller, Beilagen im Vorbeigehen (`holen`, `portion`, `tellern`, `hand`). Die Aktionen `zack`, `wenden`, `drauf`, `waschen` … der schnellen Küche von Version 21 stehen noch da, sind aber überall aus (`regeln.flink`). **Nicht wieder einschalten:** Die Handarbeit ist der Spass (`docs/ENTSCHEIDUNGEN.md`). Geprüft in `test/vonhand.test.mjs`. `s.tut`: Der Koch ist noch einen Augenblick beschäftigt. Zahlen: `FLINK`, `GRIFF` |
| `… /schuld.js` | **«Das war Ada!»** (Version 21): die vierte Antwort auf die Frage des Gasts, wer dafür in Frage kommt, der Wurf (`f.bahn` in `k.fluege`: eine feste Bahn durch Durchreiche oder Schwingtür) und wen er trifft. Zahlen und Sprüche: `SCHULD`, an und aus mit `regeln.schuld` |
| `… /luxus.js` | Hummer auf dem Teller (`teller.krebs`, `z.hummer`, `z.leih`) und Trüffelhobel: was sie aus einem Teller machen und wann es schiefgeht. Zahlen: `LUXUS` in `daten.js` |
| `… /haube.js` | **Silberhaube, «Selber servieren»** (Version 22): Ein Koch sitzt unter der Haube auf dem Tresen, die Gäste kommen schauen, und dann springt er heraus. Hinauf, die Traube (wer dazukommt, wo er steht, wie er wieder heimfindet, die Leute von draussen: `g.gafft`, `g.vorbei`, `k.gaffer`), die Hand, «BUH!», aufgedeckt. `z.haube` sagt, wo sie gerade ist (es gibt genau eine), `k.unter` weiss, wann die Hand kommt. Das Minispiel dazu heisst `s.mini = <Platz>`. Zahlen und Sprüche: `HAUBE` |
| `… /brenner.js` | **Flambierbrenner:** die Flamme auf dem Teller (`z.flamme`, `teller.flamme`), die Lunte (nur in der `Kueche`, nie im Zustand), der Koch, dem die Mütze brennt (`s.brennt`, `s.raucht`), das Publikum. Zahlen und Sprüche: `BRENNER` in `daten.js` |
| `… /muehle.js` | die Pfeffermühle: mahlen, bis der Gast niest (`teller.pfeffer`, `g.feil.nase`, `g.feil.niest`), der Chor, das Anstecken, die Leiter-Nummer. Wo sie steht: `z.geraete.muehle`. Wie viel eine Nase verträgt, weiss nur der Server (`k.nasen`). Zahlen: `LUXUS.muehle` in `daten.js` |
| `… /wuensche.js` | Sonderwünsche der Gäste (Turm, Herz, Monogramm …): ob der Teller sie erfüllt, und das Rezept einer Bestellung (`rezept(g)`) |
| `… /hinweis.js` | was als Nächstes sinnvoll ist (goldener Pfeil); danach spielen auch die Blechköche in den Prüfungen |
| `… /grundriss.js` | wo alles steht, Hindernisse, Schwingtür und Eingang (`freihalten`: der nächste freie Fleck, `heraus`: der nächste, von dem man auch wieder weggehen kann; im Finale ist die Tür in der Küche oben im Bild, im Saal unten; an der Raststätte sitzt sie in der Seitenwand neben der Durchreiche: `quer`). Je Ort ein Plan: `amOrt(id)` schaltet um, `PLAN`, `RAUM`, `STATIONEN` … zeigen auf den Ort, der gerade gilt |
| `… /bau.js` | Modellbaukasten (kantige Formen); `b.modell('moebel/tuer', { ton, auf })` stellt ein Möbel aus Blender in einen Raum, auf jede Breite und Höhe, ohne Rahmen und Griffe zu verzerren (`passend`) |
| `… /orte/` | die acht Orte der Laufbahn: `index.js` (`LEITER`, `stufe`, `regeln`, `datenVon`), je Ort eine Datei mit Geschichte und Gästen; bei gebauten Orten dazu `plan` (Grundriss, auch was nur das Bild braucht), `regeln` (was dort anders gilt) und `daten` (Zahlen und Sprüche über `daten.js`). Auch die Lagerhalle ist so eine Datei (`lager.js`), sie zählt aber nicht zur Laufbahn |
| `… /proben/` | die **Versuchsküche**: kleine Versuche zum Spielspass, die man an der Einsatztafel auswählt und direkt spielt. Ein Versuch (`versuch(ORT, { id: 'probe-…', haken, speisen, regeln, daten })`, eingetragen in `index.js`) spielt in den Räumen eines gebauten Orts, zählt nicht für Kasse und Laufbahn und lenkt mit `haken` einzelne Regeln der `Kueche` um (`servieren(alt, g, s)`; `this` ist die Küche, `alt(…)` die gewöhnliche Regel). Was der Browser dazu zeigt, steht in `src/spiel/proben/`, gebaut wie die Bühne eines Orts. `stille.js` (hier und in `src/spiel/proben/`) ist ein Baustein für alle: Alle erstarren und schauen durch die Augen eines Gasts. Zündet ein Versuch nicht, löscht man seine zwei Dateien und die zwei Einträge |
| `src/spiel/orte/huette/dinge.js`, `minis.js` | Berghütte: Modelle (Caquelon, Rechaud, Scheite, Kuhglocke, Gondel, Käserad) und das Minispiel «Fondue rühren» |
| `src/spiel/feilbild.js`, `luxusbild.js`, `muehlenbild.js` | Feilschen und Luxus im Bild: die Hand, der Zettel, das Gesicht, das Umfallen, die Banknoten; der goldene Wagen, der Hummer, der Hobel über dem Herd (Klassen `feil-` in `spiel.css`); die Pfeffermühle auf der Schulter und über dem Teller, die Nase, das Essen an der Scheibe, der Chor (Klassen `pf-`) |
| `src/spiel/sturz.js` | die Arten umzufallen (`STURZ`): Während der Stille davor steht die Figur still (`dt` 0), darum setzt hier jede Art ihre Haltung fest, von 0 bis 1. Danach übernimmt die Feder in der Figur (`losgelassen`). Welche dran ist, sagen die Regeln (`STURZARTEN`, `sturzart` in `feilschen.js`). Eine neue braucht einen Eintrag an beiden Orten; `test/sturz.test.mjs` prüft, dass nichts springt und nachher jeder wieder seine Form hat |
| `src/spiel/flink.js`, `eckbild.js`, `schuldbild.js` | was zu den schnellen Handgriffen fliegt, klingt und spritzt; das kleine Bild unter der Uhr für alles, was hinter dem eigenen Rücken geschieht (`eckbild.zeigen(gast, stand, text, dauer)`: zeichnet dieselbe Bühne ein zweites Mal); wie der Gast ausholt und wirft |
| `src/spiel/kundschaft.js` | **Unsere Kundschaft** (Version 21): wer beim Feilschen umfällt, wird fotografiert (`welt.vorBild`: zeichnet vor dem grossen Bild etwas Kleines und nimmt es gleich ab) und kommt ins Album (`mc.kundschaft`, Bilder unter `mc.bild.<figur>`). `KUNDEN`: alle, die umfallen können; kommt ein Gast dazu, der feilscht, steht er von selbst darin (wer nie feilscht, gehört in `NIE`). Zeichnet auch die Pinnwand in der Halle, den Streifen in der Zeitung und das Bild, das im Spiel hereinfliegt (Klassen `kd-`) |
| `src/spiel/brennerbild.js` | der Flambierbrenner im Bild: der Strahl, der brennende Koch (auch wenn man es selbst ist: Er lenkt nur noch), der Russ, der Applaus (Klassen `fl-` in `spiel.css`) |
| `src/spiel/haubenbild.js` | die Silberhaube im Bild: wie sie zittert, wer durch den Spalt schaut, die Hand am Knauf, der Sprung, der Heimweg (`Haubenbild`), und das Minispiel darunter, das die echte Bühne zeigt (`Haubenmini`: in der Ich-Sicht durch den Spalt, von oben von der Seite; Klassen `hb-`) |
| `src/spiel/flammen.js` | Flammen mit Rand und Spitze (`Flammen`): Zungen, Strahl, Lichthof und Schein am Boden, alles in einem Zeichenaufruf. Jedes Bild wird neu eingetragen, was brennt (`leeren`, `zunge`, `fertig`). Für Rauch und Funken gibt es `teilchen.js` |
| `src/spiel/orte/buehnen.js`, `… /<id>/buehne.js` | das Bühnenbild eines Orts: was sich nur dort bewegt (Reisecar, Regen, Kaffeemaschine, Zettel). Die Küche selbst baut `welt.js` aus dem Plan |
| `src/spiel/orte/hochzeit/dinge.js`, `minis.js`, `rechnung.js` | Modelle (Goldtablett, Häppchen, Tortenstöcke, Rosen, Rolltisch) und die drei Minispiele der Hochzeit (belegen, Torte bauen, anschneiden); der Rechnungsdrucker mit dem Papierstreifen und das Bild für die Zeitung |
| `src/spiel/orte/zug/dinge.js`, `minis.js` | Modelle (Kanne, Wärmeplatte, Torte, Glasglocke, Tasse) und die zwei Minispiele des Speisewagens (Torte schneiden, Kaffee einschenken). Die Landschaft, die vorbeizieht, steht in `buehne.js` |
| `src/spiel/halle.js` | die Anzeige in der Lagerhalle: nächster Einsatz, Kasse, Mannschaft, Ladeliste (Taste L) und Einsatztafel |
| `src/spiel/anzahlung.js` | was man davon sieht: Balken, Zettel des Verpächters, Stempel, Kassenzeile der Zeitung, Streifen in der Uhr (Klassen `az-` in `spiel.css`) |
| `src/spiel/orte/lager/` | was sich in der Halle ändert. `buehne.js`: Geräte im Regal und auf dem Wagen, Preise, Postkarten, Lampen; `blatt.js`: alles Gedruckte auf einer Leinwand und in einem Netz; `umrisse.js`: Umrisse der Geräte, die es noch nicht gibt |
| `src/spiel/orte/<id>/figuren.js` | die Figuren der Gäste eines Orts: **gehört dem zweiten Agenten**, wie `figuren.js` und die Stimmen in `ton.js` |
| `src/spiel/` | der Browserteil: Bild, Figuren, Minispiele, Oberfläche, Ton |
| `src/spiel/haende.js` | die eigenen Hände in der Ich-Sicht: Haltungen für alles, was man trägt, Greifen, Stossen, Werfen |
| `src/spiel/titelszene.js` | was hinter dem Menü der Startseite spielt (`TITELORT`: die Raststätte; Kamera, Gäste und der brennende Koch je Ort) |
| `src/spiel/abend.js` | wie sich die eigene Figur bewegt, wenn etwas sie aus dem Tritt bringt: der Kaffee überall, und in Versuch 4 die verrückte Welt (`z.verrueckt`: Mond, Seife, Zug, Espresso, Gummiband), dort auch Bild und Ton |
| `src/spiel/geraete.js` | die Küchengeräte und Werkzeuge: Ihre Körper kommen aus Blender (`ding('pfanne')`), was sich bewegt, füllt oder leuchtet, steht im Code (Öl, Sauce, Lampen, Zeiger) |
| `src/spiel/stoffe.js` | die Werkstoffe aller losen Dinge (matt, Glasur, Metall, Leuchten, `glas()`) und die weichen Rundungen: Was hier besser wird, wird überall besser |
| `src/spiel/raum.js`, `flaechen.js` | zeichnen die gebackenen Räume: Fugen, Bretter und Platten rechnet die Grafikkarte je `MUSTER` (`bau.js`), Maserung, Adern, Putz und Fäden samt Relief und Rauheit kommen aus `web/flaeche-*.webp`. Zuerst zeichnet sich jeder Raum nur in die Tiefe (`tiefeZuerst`), dann werden nur sichtbare Bildpunkte ausgemalt. Nach jeder Änderung am Shader messen (`TEMPO=1`, siehe Prüfungen) |
| `src/spiel/licht.js` | das gebackene Licht für alles, was sich bewegt: Lichtproben (Köche, Gäste, Pfannen nehmen die Helligkeit ihres Standorts an) und die Sonne mit ihren Fenstern. Wirkt von selbst auf jeden beleuchteten Werkstoff. Was draussen vor den Fenstern steht und nicht gebacken ist, durch `draussen(g)` schicken: Dort gilt das Raumlicht nicht, und es ist teuer |
| `src/spiel/welt.js` | die Bühne: Räume, Figuren, Kamera. Beim Ortswechsel räumt sie auf (`ausraeumen`, `freigeben`): Formen, die erst seit dem Einzug entstanden sind, werden freigegeben, **Werkstoffe nie** (mit dem letzten seiner Art verschwindet sein Programm, und beim nächsten Mal ruckelt es). Formen, die sich viele teilen, tragen `userData.geteilt` |
| `src/spiel/dunst.js` | Luft, die man sieht: Sonnenstrahlen, Lichtkegel unter Lampen, Lichthöfe, Staub, Schnee, Glühwürmchen |
| `src/spiel/laub.js` | Blätter, Tannenzweige, Gras, Blüten, Rosen und ganze Bäume als durchsichtige Karten. Sie wachsen beim Laden auf allem, was im Raum das passende `MUSTER` hat (`laub`, `nadel`, `bluete`, `gras`, `rose`, `baum` in `bau.js`) |
| `src/spiel/vorwaermen.js` | **damit nichts stockt:** übersetzt, was die Grafikkarte noch nie gezeichnet hat, schon im Menü (in eigenen Threads), lädt die Bilder hoch (grosse in Streifen von 4 MB, je Bild einer) und zeichnet jedes Programm einmal auf einen Bildpunkt. An einen Ort geht es erst, wenn er so weit ist (`ortBereit` in `haupt.js`); der nächste wird hinter der Zeitung vorbereitet. Kommt eine neue **Art** von Werkstoff dazu, die man im Menü noch nicht sieht (durchsichtig, von beiden Seiten, mit Bild …), gehört ein Muster davon in `vorrat()`. `test/browser/ruckler.mjs` sagt, ob eine fehlt |
| `src/spiel/physik.js`, `setzer.js` | die Physik der Minispiele. Was jemand ablegt, fällt in einem eigenen Thread ins Gefäss (`setzenNebenan`, `setzer.js`): Das sind über hundert Rechenschritte am Stück, und im Hauptthread stand so lange das Bild. **Merke:** Nichts, was mitten im Spiel geschieht, darf dort länger als ein paar Millisekunden rechnen |
| `src/spiel/nebenan.js`, `auspacker.js` | **Auspacken in eigenen Threads:** gebackene Räume (`raumdatei.js` liest sie, `laubkarten.js` lässt darin die Blätter wachsen), grosse Bilder und das gerechnete Metall der Schneidemaschine (`edel/schneider-bild.js`). Was `auspacker.js` einbindet, darf nichts von Three.js wissen. Geht im Thread etwas schief, tut es der Hauptthread selbst |
| `src/spiel/guete.js` | wird es ruckelig, macht es das Bild in Stufen leichter (weniger Bildpunkte, dann schlichte Räume). Fällt nur ab und zu ein Bild aus, wird es ein wenig gröber, und nur, solange das wirklich hilft. Umgestellt wird, ohne dass es stockt (`gueteAn`, `schaerfe` in `welt.js`) |
| `src/spiel/edel/dinge.js` | **alle losen Dinge aus Blender.** `ding('pfanne')` oder `ding('huette/caquelon')` gibt ein Netz mit einem Zeichenaufruf. Eine Sammlung (`dinge` und `moebel` überall, `landhaus` an ländlichen Orten, `gastro` in Grossküchen, `luxus` für den goldenen Wagen und seine Geräte, dazu eine je Ort) ist eine Datei mit Formen und drei Bilder (Farbe, Relief, Stoff: Fugenschatten, Rauheit, Metall), die sich alle Dinge darin teilen. Räume holen sich die Sammlungen, die sie brauchen, selbst |
| `src/spiel/edel/` | sonst: die Schneidemaschine mit eigenem, im Browser gerechnetem Bild und die Umgebung, die sich im Metall spiegelt. Quellen der Modelle in `modelle/` |
| `src/spiel/streiche.js` | was einem die Kollegen antun (Schaum vor den Augen, Schwips, Hummer am Hintern), soweit es die eigene Figur betrifft |
| `src/spiel/musik.js`, `ton.js` | Stück und Arrangement für Küche und Saal, Klangerzeugung und Effekte |
| `raum/` | die Räume als Code (`kueche.js` und `saal.js`: Finale; sonst je Ort eine Datei, Tabelle `RAEUME` in `licht.mjs`); `backen.mjs` rechnet das Licht fest in die Farben (`web/raum-*.bin`; `-ich`: was nur die Ich-Sicht sieht). `node raum/backen.mjs ausfahrt 24`: ein Ort als schnelle Vorschau; ohne Namen alle Räume (rund eine Viertelstunde; `ARBEITER=4` lässt dem Rechner Luft). Fein wird das Netz nur dort, wo sich das Licht sonst nicht wiedergeben lässt. **Was in `nurIch(…)` steht, verdeckt auch im Blick von oben, was dahinter liegt:** Fehlt dort etwas, muss der verdeckende Teil auch von oben gezeichnet werden. Sonne, Lichtkegel und Staub eines Raums stehen in `licht.mjs` (`SCHEIN`). **Möbel, Lampen, Türen und Deko kommen aus Blender** (`modelle.mjs` liest sie aus `web/<Sammlung>.bin`, `modellfarben/` sagt dem Licht ihre Farbe); `teile.js` hat fertige Helfer dafür (`landschrank`, `stahlfront`, `gestell`, `umRahmen`, `bretterplatte`, `deckenbalken`, `kappe` für die Mauerkrone, `himmelsbogen` für einen runden Himmel …). Gebacken wird nur ihr Licht, Farbe und Relief kommen im Spiel aus dem Atlas. Darum: **Wird eine Sammlung neu gepackt und verschiebt sich etwas im Atlas, muss jeder Raum, der sie braucht, neu gebacken werden.** Ändert sich das Format der Dateien, müssen alle neu gebacken werden. `npm run dev` zeigt die Räume aus `build/web`: nach dem Backen neu bauen |
| `modelle/blender/` | **die Werkstatt:** Bilder und Modelle, die mit Blender entstehen, als Python-Skripte (brauchen das Paket `bpy`, das Spiel selbst nicht). Ein Bauplan (`dinge/`: lose Dinge; `moebel.py`: Möbel für alle Orte; `landhaus.py`: ländliche Möbel; `gastro.py`: Grossküche; `luxus.py`: der goldene Wagen, Silberhaube, Trüffelhobel …; `orte/<id>.py`: was es nur an einem Ort gibt; `schilder.py`, `zier.py` und `feder.py`: Helfer für Schilder, Schrift, Verzierung, Schreibschrift und Gravuren) baut jedes Ding zweimal: fein fürs Relief und leicht fürs Spiel. Was mehrmals gleich vorkommt (vier Beine, acht Zacken), braucht mit `b.an_orten([…])` nur einmal Platz im Bild. `python modelle/blender/backen.py dinge pfanne teller` backt zwei Dinge neu, `… orte.huette` eine ganze Sammlung (`--nur-backen`: ohne zu packen, so gehen mehrere nebeneinander; `--packen`: nur packen); am Ende packt es sie nach `web/` (`<name>.bin`, `-farbe`, `-relief`, `-stoff.webp`). Diese Dateien gehören ins Repo. `WERKSTATT_ZWISCHEN` sagt, wo das Zwischenlager liegt. `laub.py` rechnet `web/laub.webp` |
| `modelle/flaechen/flaechen.py` | rechnet diese Oberflächen (reines numpy und Pillow). `python modelle/flaechen/flaechen.py holz` rechnet eine neu, `--bild aus.jpg holz` zeigt sie mit Licht von der Seite. Räume müssen danach nicht neu gebacken werden |
| `server/` | Spielserver (Node), Statistik (Python), Caddy, systemd |
| `web/`, `admin/` | Startseite, Titelbild, Admin-Seite |
| `test/` | Prüfungen; steuert ein Testskript das Spiel (`navigator.webdriver`), bleibt es in jedem Browser stumm (`lautsprecher` in `ton.js`); `hilfe/roboter.mjs` ist der Blechkoch, der ganze Abende durchspielt; `browser/spielt.mjs` spielt die gebaute Seite in einem echten Browser an; `browser/halle.mjs` führt alle Werkzeuge durch die Lagerhalle; `browser/fotos.mjs` fotografiert alle Orte (`RUNDUM=1`: aus allen vier Ecken; `TEMPO=1` misst die Bildzeit), `browser/requisiten.mjs` alles aus Blender (`… aus.jpg moebel/`: eine Sammlung), `browser/ladezeit.mjs` misst, wie lange das Laden dauert und wo es steht (`KALT=1`: wie beim allerersten Besuch), `browser/ruckler.mjs` lässt den Blechkoch im Browser spielen und nennt jedes Bild, das zu lange brauchte (`GROESSE=1512x860@2`: wie auf einem scharfen Laptop; `SICHT=ich`: in der Ich-Sicht, wo es am meisten auffällt; `KERN=webkit`: im Browserkern von Safari; beide vor dem Hochladen, wenn sich Werkstoffe, Räume oder das Laden geändert haben), `dinge.test.mjs` prüft die Dateien (Namen, Grösse, Gewicht, und ob die Räume alle Möbel finden) |

### Netzwerk

- Der Server entscheidet. Der Browser schickt Wünsche (`{t:'tun', z:'brett1', a:'nehmen'}`), `Kueche.befehl` prüft sie.
- `z.phase`: `warten` (in der Lagerhalle: `z.ort` ist `lager`, wohin es geht, steht in `z.ziel`) → `abend` → `ende` (Zeitung), mit `{t:'halle'}` zurück in die Halle. Welche Geräte dabei sind, steht in `z.dabei`.
- `z.ort` sagt, wo die Küche steht, `z.stufe` der wievielte Abend der Laufbahn es ist (0 = freies Spiel). Zieht die Küche um (`umziehen`), bekommen alle den ganzen Zustand neu (`alles`), und der Browser lädt die Räume des Orts nach.
- Zustand `z` ist eine einfache Datenstruktur. Geändertes mit `this.neu('gef/brett1')` vormerken, dann geht es an alle.
- Beim Alleinspielen läuft dieselbe `Kueche` im Browser, ohne Server.
- Minispiele rechnen ihre Physik beim Spieler, der sie spielt. Das Ergebnis (Schnitte und Lage jedes Stücks) geht
  mit `stand` an alle. Ein Stück ist nur: Zutat, Sorte, Liste der Schnittebenen, Lage, Bräune, gar, Dreck.
- `VERSION` in `daten.js` erhöhen, wenn Server und Browser neu zusammenpassen müssen.

### Vor dem Hochladen

**Zuerst** `./scripts/deploy-server.sh` (wenn sich `server/` oder Regeln geändert haben), danach `./scripts/deploy.sh` (Webseite). Beide bauen
selbst und prüfen vorher selbst (`scripts/pruefen.sh`: `npm test` und die Probe im Browser `npm run probe`); ist etwas rot, geht nichts hoch.
Dasselbe läuft bei jedem Push auf GitHub (`.github/workflows/pruefen.yml`): nach dem Push nachsehen, ob der Lauf grün ist. Vorher nachsehen, ob gerade jemand spielt. Einzelheiten in `docs/DEPLOYMENT.md`. Zum Ausprobieren: `npm run dev`, http://localhost:8120.
