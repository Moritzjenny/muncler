# Stand und Übergabe (20.12.2026)

Diese Datei fasst zusammen, wo das Projekt steht und was als Nächstes kommt. Bei jedem grösseren Schritt
aktualisieren.

## Was es ist

**Muncler Center – wer klaut, wer passt auf?** Ein lustiges 3D-Online-Spiel in Godot 4.8 (GDScript,
alles aus einfachen Formen im Code, keine importierten Modelle, auch Töne und Musik entstehen im Code).
Einkaufszentrum mit Läden, Kassen, Kabinen, Kameras und viel Kundschaft (NPCs). **Langfinger gegen
Aufpasser**: Die Langfinger klauen unauffällig (als Doppelgänger echter Kundschaft), die Aufpasser
(jede Runde jemand anderes, allein abwechselnd) suchen sie und sind nach drei Fehlkontrollen gefeuert.
Regeln und Steuerung: `README.md`. Spielidee: `docs/KONZEPT.md`. Server und Upload: `docs/DEPLOYMENT.md`.

Moritz (Besitzer) schreibt Deutsch (Schweiz, «ss» statt «ß») und ist Godot-Anfänger. Mit ihm auf Deutsch
reden, kurz und konkret. Er spielt das Spiel selbst und gibt Rückmeldungen.

## Was fertig ist

- **Einkaufszentrum «Muncler Center»** (Version 8, 20.12.2026; das Büro mit «Team gegen Chef» liegt im
  Git-Tag `v0.3-buero`): `scripts/mall.gd` baut Halle mit Brunnen, Elektronik, Mode (Umkleiden),
  Drogerie, Supermarkt, Spielwaren, Eingang (4 Selbstbedienungskassen, Diebstahlsicherung, Schiebetüren,
  Security-Posten), WC (Kabinen), Café und Parkplatz. Kamera hinter der Figur unter der Decke, hohe Regale.
  Alle festen Teile sind zu wenigen Meshes mit Vertex-Farben zusammengefasst (schnell auf dem Handy).
- **Regeln «Langfinger gegen Aufpasser»** (`scripts/game.gd`, Stellschrauben oben unter «Balance»):
  Einstecken (Tasche füllt sich sichtbar), Korb und Kasse (bezahlen oder mogeln, Stichprobe der
  Kassenaufsicht), Etiketten in der Kabine entfernen, Alarm am Ausgang (Türen zu, Security rennt),
  Petzen und Kameras (Tipps an die Aufpasser), Kassenzettel über den Köpfen (nur Aufpasser),
  Taschenkontrolle, Fehlkontrollen, Durchsage «Gratis-Glace», Beute-Ziel, Frech- und Kassenzettel-Bonus,
  Enthüllung und Auszeichnungen am Schluss, erwischte Spieler schauen durch die Kameras zu.
  Computer-Figuren (`scripts/npc.gd`): Kundschaft (30 % mit eigener Tasche, zur Verwirrung),
  Langfinger-Bots, Kassenaufsicht Frau Meier, Security Herr Brunner, Detektiv (nur ohne menschlichen
  Aufpasser). Begründung der Regeln: `docs/KONZEPT.md`.
- **Balance, mit Bots gemessen** (20.12.): Tut der Aufpasser nichts, bringen drei Langfinger-Bots in
  3 Minuten etwa 730 Fr. hinaus (Ziel ohne Menschen: 1200). Ein Bot, der wahllos volle Taschen
  kontrolliert, ist nach drei Fehlkontrollen gefeuert. Mit echten Menschen ist das noch nicht geprüft.
- **Handy und Tablet** (`scripts/touch.gd`, `Net.touch`): Das Spiel erkennt Geräte mit Fingerbedienung
  (Hauptzeiger ist ein Finger) und zeigt dann Daumen-Stick, Knöpfe mit Beschriftung und eine kompakte
  Oberfläche, im Hoch- und im Querformat; beim Drehen wird die Oberfläche neu aufgebaut (`ui._rebuild`).
  Die 3D-Welt wird dort gröber gerechnet (`scaling_3d_scale`), Texteingabe läuft über die Eingabe des
  Browsers. Am Computer ändert sich nichts. Ausprobieren am Computer: `-- --touch`.
  Achtung: Die Kennung eines Fingers (`event.index`) ist je nach Gerät irgendeine Zahl. Android zählt
  0, 1, 2 …, das iPhone zählt ab einer Zufallszahl hoch, die bei etwa jedem zweiten Start des Browsers
  negativ ist (so steht es im Quelltext von WebKit, `WKTouchEventsGestureRecognizer.mm`; Godot reicht die
  Zahl unverändert weiter). `touch.gd` gibt darum jedem Finger eine eigene kleine Nummer (`_num_of`).
- **Online-Mehrspieler** (bis 8 Spieler pro Center): fester Spielserver auf Hetzner, niemand muss hosten.
  Kurze Runden (5 Minuten) mit Sieger, danach automatisch die nächste mit neuen Rollen, spätes Einsteigen
  (kommt draussen auf dem Parkplatz an).
- **Center und Vermittler**: Auf dem Server laufen mehrere Center (zurzeit 3). «Online spielen» bringt
  einen ohne Warteraum ins nächstbeste öffentliche Center. «Privates Center eröffnen» gibt einen Code
  und Link (`muncler.ch/?b=CODE`) für Freunde, dort gibt es den Warteraum. Siehe docs/DEPLOYMENT.md.
- **Unauffälliger Start**: Zum Tagesbeginn stehen die Spieler schon irgendwo im Center (bei Regalen,
  Schaufenstern, am Brunnen), zusammen mit gut zwei Dritteln der Kundschaft.
- **Allein üben** (ohne Server) und in der Desktop-Version «Selber hosten» zum Testen.
- **Markierungen** (`scripts/guide.gd`): rote «PETZE!»-Marken durch Wände (Langfinger), Pfeil über der
  Figur, die R kontrollieren würde (Aufpasser).
- **Figuren laufen menschlich** (`npc.gd`): kürzen Ecken ab, wo der direkte Weg frei ist, lenken in
  Bögen und schlingern leicht, gehen unterschiedlich schnell, bleiben einfach mal stehen, machen Umwege,
  zögern vor dem Hinsetzen, stehen am Platz kurz auf, haben «freie Pausen» zum Herumschlendern, joggen
  manchmal und hüpfen selten. Grund: Vorher liefen sie auf geraden Linien und echte Spieler fielen sofort auf.
- **Statistik in SQLite** (`server/stats.py`): viele Ereignisse, Tageszusammenfassung pro Spieler,
  Standort alle 5 s; Download als Datenbank oder CSV im Admin.
- **Töne und Musik** (`scripts/sfx.gd`), Taste M schaltet stumm.
- **Admin-Seite** https://muncler.ch/admin (Login): wer war da, wie lange, was gemacht. Die Auswertung
  kennt noch die Ereignisse der Büro-Fassung; die neuen (steal, pay, bank, check …) werden gespeichert,
  aber noch nicht schön zusammengefasst.
- **Keine unsichtbaren Hindernisse**: Jede Kollision hat genau die Form des sichtbaren Teils (Glas der
  Schaufenster: hält auf, versperrt aber nicht die Sicht), Figuren schieben sich weich weg.
- Web-Version live auf https://muncler.ch, eigener Ladebildschirm (`web/shell.html`), eigenes Symbol.
- Frühere Versionen: Git-Tag `v0.1-kochshow` (Kochshow), Commit `47c3a70` (Büro nur Einzelspieler).

## Geprüft und nicht geprüft

- Geprüft mit Test-Bots ohne Grafik: allein als Langfinger und als Aufpasser; ein Server mit zwei Bots
  über zwei Runden (Rollen wechseln, spätes Einsteigen, Erwischen, Fehlkontrollen bis zum Rauswurf,
  Enthüllung und Auszeichnungen). Bots teleportieren und sagen über die Balance mit Menschen wenig aus.
- Geprüft per Bildschirmfoto: Menü, Anzeigen der Langfinger, Elektronik, Halle, Kasse, Handy-Hochformat.
- Handy-Bedienung am Computer: Selbsttest (`--touchtest`: gehen, rennen, umsehen, zwei Finger, hüpfen,
  am Regal einstecken).
- **Nicht geprüft**: mit echten Menschen spielen, auf einem echten Handy, wie die neuen Töne (Kasse,
  Alarm) klingen. Das muss Moritz ausprobieren.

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

1. Grafik nach den Vorbildern von Moritz (warmes Holz, Creme, Petrol, Korallenrot, Gang-Schilder,
   Hängepflanzen, Markisen, Früchtekisten; keine Schweizer Fahnen).
2. Moritz spielt mit Freunden und gibt Rückmeldung: Beute-Ziel, Stärke der Computer-Aufpasser,
   Stichproben, Kameras, Petzen.
3. Admin-Seite auf die neuen Ereignisse umstellen.
4. Schutz vor Schummeln: Clients melden ihre Position selbst, und der Server schickt allen alle Figuren
   (und den Aufpassern die Kassenzettel). Ein zweites Fenster könnte zum Spicken dienen.
5. Mehr als 3 Center brauchen einen grösseren Server (eins ≈ 140 MB RAM).
6. Ideen aus `docs/KONZEPT.md`: Replay der besten Szene, Fallakte, Bonus-Scanner.

## So ist der Mehrspieler gebaut

- Ein Rechner ist die «Autorität» und rechnet alles: der Server (`--server`), der Gastgeber oder beim
  Alleinspielen der eigene Rechner. Darum gibt es nur einen Code-Weg für alle drei Fälle.
- Namensregel in `scripts/game.gd`: `_s_…` läuft auf der Autorität (kommt von einem Spieler), `_c_…` läuft
  bei den Spielern. Helfer `_to()`, `_all()`, `_remote()`, `_srv()` rufen direkt auf, wenn Sender und
  Empfänger derselbe Rechner sind.
- Figuren anderer werden leicht verzögert (0,11 s) genau zwischen zwei Positionen vom Server gezeichnet
  (`actor.gd`, Zeitstempel im Schnappschuss). Vorher liefen sie einem Ziel hinterher und ruckelten.
- Spieler schicken 20× pro Sekunde ihre Position; der Server schickt 20× pro Sekunde alle Figuren
  (`_c_snap`) und 10× den eigenen Stand (`_c_me`: Punkte, Beute, Fehlkontrollen, Tasche, Petzen,
  Hinweistext). Kassenzettel gehen nur an Aufpasser (`_c_receipts`, 2× pro Sekunde).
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
