# Stand und Übergabe (14.12.2026)

Diese Datei fasst zusammen, wo das Projekt steht und was als Nächstes kommt. Bei jedem grösseren Schritt
aktualisieren.

## Was es ist

**Muncler AG – unauffällig Mist bauen.** Ein lustiges 3D-Büro-Spiel in Godot 4.8 (GDScript, alles aus
einfachen Formen im Code, keine importierten Modelle, auch Töne und Musik entstehen im Code).
Grossraumbüro mit Kollegen (NPCs), die einen Tagesplan haben. **Team gegen Chef**: Das Team stiftet
heimlich Chaos (Streiche), jeder als Doppelgänger eines echten Kollegen; der Chef (ein Spieler, jeden Tag
ein anderer, allein der Computer) sucht und feuert die Unruhestifter und fliegt bei drei Fehlgriffen selbst.
Regeln und Steuerung: `README.md`. Spielidee: `docs/KONZEPT.md`. Server und Upload: `docs/DEPLOYMENT.md`.

Moritz (Besitzer) schreibt Deutsch (Schweiz, «ss» statt «ß») und ist Godot-Anfänger. Mit ihm auf Deutsch
reden, kurz und konkret. Er spielt das Spiel selbst und gibt Rückmeldungen.

## Was fertig ist

- **Neuer Look** (Spielzeugwelt): runde Formen, gedämpfte Pastellfarben, Schrift Fredoka, Büro als
  schwebende Insel im Himmel. Moritz fand die erste Fassung zu grell, darum bewusst gedämpft.
- **Neue Regeln «Team gegen Chef»** (Version 7, Dezember 2026; die alten Regeln «jeder für sich» mit
  Tagesplan und Verdacht liegen im Git-Tag `v0.2-jeder-fuer-sich`): Chaos-Ziel, Doppelgänger, Petzen mit
  Steckbrief, Aufhalten und Umziehen, Feuern mit Rückkehr als Temporär, Fehlgriffe, Kontrolle, Fallen
  entschärfen, Kombos, Punkteliste über alle Tage, Karriere auf dem Gerät. Begründung: `docs/KONZEPT.md`.
  Alle Stellschrauben stehen oben in `scripts/game.gd` unter «Balance».
- **Handy und Tablet** (`scripts/touch.gd`, `Net.touch`): Das Spiel erkennt Geräte mit Fingerbedienung
  (Hauptzeiger ist ein Finger) und zeigt dann Daumen-Stick, Knöpfe mit Beschriftung und eine kompakte
  Oberfläche, im Hoch- und im Querformat; beim Drehen wird die Oberfläche neu aufgebaut (`ui._rebuild`).
  Die 3D-Welt wird dort gröber gerechnet (`scaling_3d_scale`), Texteingabe läuft über die Eingabe des
  Browsers. Am Computer ändert sich nichts. Ausprobieren am Computer: `-- --touch`.
  Achtung: Die Kennung eines Fingers (`event.index`) ist je nach Gerät irgendeine Zahl. Android zählt
  0, 1, 2 …, das iPhone zählt ab einer Zufallszahl hoch, die bei etwa jedem zweiten Start des Browsers
  negativ ist (so steht es im Quelltext von WebKit, `WKTouchEventsGestureRecognizer.mm`; Godot reicht die
  Zahl unverändert weiter). `touch.gd` gibt darum jedem Finger eine eigene kleine Nummer (`_num_of`).
- **Online-Mehrspieler** (bis 8 Spieler pro Büro): fester Spielserver auf Hetzner, niemand muss hosten.
  Kurze Tage (5½ Minuten) mit Sieger, danach automatisch der nächste Tag mit neuem Chef, spätes Einsteigen.
- **Büros und Vermittler**: Auf dem Server laufen mehrere Büros (zurzeit 3). «Online spielen» bringt
  einen ohne Warteraum ins nächstbeste öffentliche Büro; der Tag läuft dort von selbst und beginnt nach
  der Rangliste neu. «Privates Büro eröffnen» gibt einen Code und Link (`muncler.ch/?b=CODE`) für Freunde,
  dort gibt es den Warteraum mit «Arbeitstag starten». Siehe docs/DEPLOYMENT.md.
- **Unauffälliger Start**: Zum Tagesbeginn sitzen die Spieler schon an ihrem Platz, gut die Hälfte der
  Kollegen auch; der Rest kommt aus dem Lift. Nachzügler tauchen in einem Raum auf, in dem kein Mitspieler
  ist (`game._hidden_spawn`). Grund: Vorher kamen alle Spieler zusammen aus dem Lift und waren enttarnt.
- **Allein üben** (ohne Server) und in der Desktop-Version «Selber hosten» zum Testen.
- **Sicht nur in den eigenen Raum**: andere Räume liegen unter getöntem Glas, Figuren und vorbereitete
  Streiche darin sind unsichtbar (`office.update_view`). Undurchsichtige Deckel habe ich verworfen: Sie
  verdeckten bei flacher Kamera die eigene Figur.
- **Markierungen** (`scripts/guide.gd`): eigener Platz (gross mit Pfeil am Boden bei einer Kontrolle),
  rote «PETZE!»-Marken durch Wände, beim Chef ein Pfeil über der Figur, die R treffen würde.
- **Kollegen laufen menschlicher** (`npc.gd`): kürzen Ecken ab, wo der direkte Weg frei ist, lenken in
  Bögen und schlingern leicht, gehen unterschiedlich schnell, bleiben einfach mal stehen, machen Umwege,
  zögern vor dem Hinsetzen, stehen am Platz kurz auf, haben «freie Pausen» zum Herumschlendern, joggen
  manchmal und hüpfen selten. Grund: Vorher liefen sie auf geraden Linien und echte Spieler fielen sofort auf.
- **Statistik in SQLite** (`server/stats.py`): viele Ereignisse, Tageszusammenfassung pro Spieler,
  Standort alle 5 s; Download als Datenbank oder CSV im Admin.
- **Töne und Musik** (`scripts/sfx.gd`), Taste M schaltet stumm.
- **Admin-Seite** https://muncler.ch/admin (Login): wer war da, wie lange, Streiche, Siege Team/Chef,
  gefeuert und Fehlgriffe, live pro Büro mit Chaos-Stand.
- **Keine unsichtbaren Hindernisse mehr**: Jede Kollision hat genau die Form des sichtbaren Teils,
  die Glaswände des Chefbüros haben Sockel und farbigen Abschluss, Figuren schieben sich weich weg
  statt zu blockieren.
- Web-Version live auf https://muncler.ch, eigener Ladebildschirm (`web/shell.html`), eigenes Symbol.
- Frühere Versionen: Git-Tag `v0.1-kochshow` (Kochshow), Commit `47c3a70` (Büro nur Einzelspieler).

## Geprüft und nicht geprüft

- Geprüft mit Test-Bots ohne Grafik (neue Regeln): allein gegen den Computer-Chef; ein Server mit zwei
  und drei Bots über mehrere Tage (Chef wechselt, Feuern, Fehlgriffe bis zum Rauswurf des Chefs,
  Rückkehr als Temporär, Petzen, Aufhalten, Umziehen, Kontrolle, Entschärfen, Chef verlässt das Büro,
  privates Büro mit Warteraum); Computer-Chef geht Tipps nach und feuert; Statistik-Datenbank.
- Geprüft per Bildschirmfoto: Anzeigen fürs Team, Anzeigen für den Chef, Feierabend-Tafel.
- Handy-Bedienung, am Computer geprüft: Selbsttest mit nachgestellten Finger-Ereignissen (`--touchtest`:
  aufstehen, gehen, rennen, umsehen, zwei Finger, hüpfen, Streich halten), Bildschirmfotos im Hoch- und
  Querformat (Menü, Warteraum, Team, Chef, Feierabend), Drehen mitten im Tag.
- Rückmeldung von Moritz (14.12.): Auf dem Handy liess sich der Stick nicht bedienen. Dazu passt ein
  Fehler, der jetzt behoben ist: Der Stick hielt Finger mit negativer Kennung für «kein Finger» (siehe
  oben); Knöpfe und Umsehen gingen trotzdem. Ob das auf seinem Gerät die Ursache war, ist noch nicht
  bestätigt. Der Selbsttest nummeriert die Finger seither wie ein iPhone und hätte den Fehler so
  gefunden. Zusätzlich geprüft: die gebaute Web-Version in Chromium mit Handy-Emulation, im Hoch- und
  Querformat, mit Finger-Ereignissen des Browsers (Kennungen 0, 1 wie Android) und mit selbst erzeugten
  (`new TouchEvent` auf dem Canvas, Kennungen wie auf dem iPhone): vor der Korrektur blieb der Stick tot,
  danach läuft die Figur, auch mit einem zweiten Finger zum Umsehen.
  **Nicht geprüft: die Korrektur auf einem echten Handy.** Offen sind dort ausserdem: Läuft es flüssig?
  Sind Stick und Knöpfe gut erreichbar? Klappen Namenseingabe, Vollbild und «Link teilen»?
- **Nicht geprüft**: wie es sich mit echten Menschen spielt. Die Balance (Chaos-Ziel, Dauer von Feuern
  und Kontrolle, Punkte) ist geschätzt, Bots teleportieren und sagen darüber wenig aus. Ebenfalls nicht
  geprüft: die Web-Version in einem echten Browser (Laden, Ton, Maus fangen, zwei Fenster) und wie die
  Töne klingen. Das muss Moritz ausprobieren.

## Infrastruktur

| Was | Wo | Stand |
|---|---|---|
| Webseite | https://muncler.ch (Hostpoint, Apache, Ordner `www/muncler.ch`) | läuft |
| Spielserver | Hetzner Cloud, Server `muncler-play` (CPX02, Ubuntu 26.04), Dienste `muncler@9101…9103`, `muncler-match` | läuft |
| Spielserver-Adresse | `play.muncler.ch` → `78.18.12.196` | A-Eintrag gesetzt |
| Admin-Seite | https://play.muncler.ch/admin/ (Caddy, Login), Dienst `muncler-stats` | läuft |
| Code | github.com/Moritzjenny/muncler (öffentlich) | Branch `main` |

- Zugänge stehen nur lokal in `.deploy.env` (nicht im Repo, weil das Repo öffentlich ist): Hostpoint
  (`DEPLOY_*`) und Spielserver (`SERVER_SSH`).
- Hetzner-Login mit Moritz' Schlüssel `~/.ssh/id_ed25519` (Passphrase im macOS-Schlüsselbund).
- Admin-Login: Benutzer `admin`, Passwort liegt auf dem Server in `/root/muncler-admin-passwort.txt`.
- Kosten: Hetzner 7,02 €/Monat (löschen = kündigen; ausschalten reicht nicht), 25 € Guthaben.

## Offen

1. Moritz spielt die neuen Regeln mit Freunden (am besten 3–5 Leute) und gibt Rückmeldung: Ist das
   Chaos-Ziel zu leicht oder zu schwer? Ist der Chef zu stark? Macht beides Spass?
2. Schutz vor Schummeln: Clients melden ihre Position selbst, und der Server schickt allen alle Figuren.
   Wer als Chef ein zweites Fenster öffnet, könnte sein Team-Fenster zum Spicken benutzen.
3. Mehr als 3 Büros brauchen einen grösseren Server (ein Büro ≈ 140 MB RAM).
4. DNS: Für `play` gibt es keinen AAAA-Eintrag (nur IPv4). Das funktioniert.
5. Später: Schalter «Chef spielt der Computer» im privaten Büro, zweiter Aufpasser ab 6 Spielern,
   mehr Streiche, automatisches Deployment bei jedem Push.

## So ist der Mehrspieler gebaut

- Ein Rechner ist die «Autorität» und rechnet alles: der Server (`--server`), der Gastgeber oder beim
  Alleinspielen der eigene Rechner. Darum gibt es nur einen Code-Weg für alle drei Fälle.
- Namensregel in `scripts/game.gd`: `_s_…` läuft auf der Autorität (kommt von einem Spieler), `_c_…` läuft
  bei den Spielern. Helfer `_to()`, `_all()`, `_remote()`, `_srv()` rufen direkt auf, wenn Sender und
  Empfänger derselbe Rechner sind.
- Figuren anderer werden leicht verzögert (0,11 s) genau zwischen zwei Positionen vom Server gezeichnet
  (`actor.gd`, Zeitstempel im Schnappschuss). Vorher liefen sie einem Ziel hinterher und ruckelten.
- Spieler schicken 20× pro Sekunde ihre Position; der Server schickt 20× pro Sekunde alle Figuren
  (`_c_snap`) und 10× den eigenen Stand (`_c_me`: Punkte, Chaos, Fehlgriffe, Petzen, Hinweistext).
- `VERSION` in `game.gd` hochzählen, wenn sich am Netzwerk etwas ändert, und Server und Web zusammen
  neu veröffentlichen.

## Wichtige Befehle

```bash
godot --path .                                                   # spielen
godot --headless --path . -- --bot --solo --showtime=60          # Testlauf allein
./scripts/deploy-server.sh                                       # Spielserver aktualisieren
./scripts/build-web.sh && ./scripts/deploy.sh                    # Web-Version auf muncler.ch laden
```

Hinweise:
- Godot-Exportvorlagen 4.8 (nur Web) liegen in `~/Library/Application Support/Godot/export_templates/4.8.stable/`.
- Für den Upload braucht ssh den Server-Fingerabdruck von Hostpoint. Falls «Host key verification failed»:
  `ssh-keyscan -t ed25519 <host> >> ~/.ssh/known_hosts` (Host steht in `.deploy.env`).
- **Licht**: Der Renderer (GL Compatibility) zählt das Schattenlicht der Sonne nicht linear zum
  Umgebungslicht dazu. Darum ist die Sonne so schwach eingestellt (`main.gd`: Umgebung 0.57, Sonne 0.035).
  Höhere Werte machen sofort alles weiss. Ausprobieren: `-- --light=0.57,0.035 --shot=…`.
- Möbel und Wände sind matt (`Look.flat`), Figuren glänzen leicht (`Look.mat`).
- Auf dem Server ohne Grafik werden keine Schilder und keine Schrift erzeugt (`Net.dedicated`).
