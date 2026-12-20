# Muncler – was man wissen muss

Einstieg für alle, die am Spiel arbeiten (Menschen und KI-Agenten). Bei grösseren Änderungen mitpflegen.

| Datei | Inhalt |
|---|---|
| `docs/KONZEPT.md` | Idee, Sinn, Ton, Absichten hinter den Regeln, offene Fragen |
| `docs/SPIELREGELN.md` | alle Regeln mit Zahlen |
| `docs/STAND.md` | was fertig ist, was geprüft ist, was als Nächstes kommt |
| `docs/DEPLOYMENT.md` | Server, Webseite, Admin-Seite |

## In einem Satz

Ein lustiges Online-Dorf im Mittelalter: sammeln, herstellen, mit Händlern und echten Leuten handeln und
**munkeln**. Zettel am Anschlagbrett können wahr oder erfunden sein, und beides kann sich lohnen.

## Zusammenarbeit

- Moritz (Besitzer) spricht Deutsch, schreibt «ss» statt «ß» und lernt Godot gerade. Kurz und konkret auf
  Deutsch antworten. Moritz spielt selbst und schickt Bildschirmfotos.
- Alles im Spiel und im Code ist auf Deutsch benannt. Keine Umlaute in Bezeichnern.
- Das Repo ist **öffentlich**: keine Zugangsdaten, keine Serveradressen von Konten, nichts aus `.deploy.env`.
- Keine Nachbauten bestimmter anderer Spiele: Genre-Ideen ja, fremde Namen, Figuren, Karten oder Texte nein.
- Gespeichert werden nur Spitzname, eine zufällige Geräte-Kennung und Spielereignisse. **Keine IP-Adressen.**

## Aufbau

Godot 4.8, GDScript, Renderer «Compatibility» (läuft im Browser, auch auf dem Handy, ohne Threads).

| Pfad | Was |
|---|---|
| `muncler.tscn`, `dorf/main.gd` | Start: Server oder Spiel, Verbindung, eigene Figur, Kamera, Anfassen von Dingen |
| `dorf/server.gd` (`Dienst`) | **alle Spielregeln**. Läuft auf dem Server und beim Alleinspielen auf dem eigenen Gerät |
| `dorf/daten.gd` (`Daten`) | **alle Zahlen und Texte**: Waren, Preise, Rezepte, Händler, Aufträge. Hier wird am Gleichgewicht geschraubt |
| `dorf/ui.gd` (`Oberflaeche`) | Titelbild, Anzeigen, Minikarte, Fenster, Chat, Maus, Tasten, Finger |
| `dorf/welt.gd` (`Welt`) | Gelände, Wege, Orte, Hindernisse, Wegsuche (ohne Grafik, auch für den Server) |
| `dorf/landschaft.gd` | lädt das Dorf; Wasser, Gras, Rauch, ferner Wald |
| `dorf/licht.gd`, `dorf/stimmung.gd` | Sonne, Himmel, Dunst, Farbton; Lichtstrahlen, Nebel, Blütenstaub. Stärke oben in der Datei |
| `dorf/figur.gd`, `dorf/wesen.gd` | Figur mit Bewegungen; ein Wesen in der Welt mit Namen und Sprechblase |
| `dorf/dorf.tscn` | das Dorf als Szene, im Editor anschaubar |
| `dorf/modelle/`, `dorf/texturen/`, `dorf/material/`, `dorf/bilder/` | fertig gerechnete Modelle, Bilder, Symbole |
| `dorf/werkzeug/` | erzeugt diese Dateien (siehe unten) |
| `dorf/test/` | Prüfungen und Bildtests |
| `scripts/net.gd`, `scripts/sfx.gd` | Startoptionen; Töne und Musik (entstehen im Code) |
| `server/`, `admin/`, `web/` | Dienste auf dem Server, Admin-Seite, Ladebildschirm |

### Netzwerk

- Der Server entscheidet alles. Das Spiel schickt nur Wünsche: `spiel.tu("verkauf", ["runa", "holz", 5])`.
- Neuer Befehl: Funktion `_b_name(p, a)` in `server.gd` **und** ein Eintrag in `FORM` (welche Angaben in
  welcher Art). Was nicht passt, wird verworfen, bevor eine Regel es sieht.
- Antworten gehen mit `spiel.an(id, …)` oder `spiel.alle(…)` hinaus und kommen in `main.gd` bei `_empfang` an.
- Jeder bewegt seine Figur selbst; der Server begrenzt das Tempo und holt Schummler zurück.
- `Daten.VERSION` erhöhen, wenn sich am Netzwerk etwas ändert, und Server und Webseite zusammen hochladen.
- Wer man ist, bestimmt ein zufälliger Schlüssel auf dem Gerät. Der Server kennt nur dessen Prüfsumme.

### Modelle und Szene neu erzeugen

```bash
godot --headless --path . --script dorf/werkzeug/modelle.gd      # Häuser, Bäume, Gegenstände …
godot --headless --path . --script dorf/werkzeug/figuren.gd      # Körperteile, Kleider, Frisuren
godot --headless --path . --script dorf/werkzeug/aufbau.gd       # stellt dorf.tscn zusammen
godot --path . res://dorf/test/ikonen.tscn                       # Symbole für die Oberfläche
```

Achtung: `aufbau.gd` **überschreibt `dorf/dorf.tscn`**. Wer das Dorf im Editor von Hand umbaut, darf das
Skript danach nicht mehr laufen lassen.

**Eigene Modelle (z. B. Meshy):** Datei `dorf/modelle/<name>.res` durch das neue Mesh ersetzen, Ursprung
unten in der Mitte, 1 Einheit = 1 Meter, Vorderseite nach +Z, möglichst unter 10 000 Dreiecke.
Figuren mit Skelett brauchen Anpassungen in `figur.gd`; zuerst mit einer einzelnen Figur ausprobieren.

## Prüfen

```bash
godot --headless --path . --import                               # zeigt Fehler im Code
godot --headless --path . res://dorf/test/regeln.tscn            # alle Regeln, ohne Grafik (5 Sekunden)
godot --headless --path . res://dorf/test/bedienung.tscn         # Tastatur und Maus, ohne Grafik
godot --headless --path . res://dorf/test/bedienung.tscn -- --touch   # dasselbe mit Fingern
godot --path . res://dorf/test/fenster.tscn                      # alle Fenster öffnen, Bilder nach $TMPDIR/f_….png
godot --path . -- --solo --name=Test                             # direkt ins Dorf, allein
godot --path . -- --solo --name=Test --at=6,-2,0 --fenster=brett --shot=/tmp/a.png --wait=6
godot --path . --resolution 390x844 -- --touch                   # Handy-Ansicht am Computer
godot --path . res://dorf/test/rundgang.tscn                     # Bilder von allen Orten nach $TMPDIR/r0.png …
godot --path . --disable-vsync res://dorf/test/tempo.tscn        # Rechenzeit pro Bild, mit und ohne Stimmung
# Mehrspieler auf dem eigenen Gerät:
godot --headless --path . -- --server --port=9290 --save=/tmp/dorf.json
godot --headless --path . -- --bot --name=Bot1 --wait=40 --join=ws://127.0.0.1:9290
```

Neue Regel → neue Prüfung in `dorf/test/regeln.gd`, neue Taste oder Geste → `bedienung.gd`, neues Fenster → `fenster.gd`. Neue Klasse (`class_name`) → einmal `--import`.

## Stolpersteine

- Funktionen nie wie eingebaute nennen (`_set`, `_get`): Godot ruft sie sonst selbst auf.
- Finger auf dem iPhone haben beliebige, auch negative Nummern. Nie als Index benutzen.
- Textfelder im Handy-Browser laufen über `window.prompt` (`_tippfeld` in `ui.gd`).
- Neue Dateien im Web-Export: Testszenen, Werkzeuge und Addons sind in `export_presets.cfg` ausgeschlossen.
- Der Godot-Editor-Helfer (MCP) ist eine bezahlte Lizenz und gehört nie ins Repo (steht in `.gitignore`). Sein
  Eintrag `[editor_plugins]` in `project.godot` steht nur auf dem Mac von Moritz: nicht einchecken.
