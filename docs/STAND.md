# Stand und Übergabe (13.12.2026)

Diese Datei fasst zusammen, wo das Projekt steht und was als Nächstes kommt. Bei jedem grösseren Schritt
aktualisieren.

## Was es ist

**Muncler AG – unauffällig Mist bauen.** Ein lustiges 3D-Büro-Spiel in Godot 4.8 (GDScript, alles aus
einfachen Formen im Code, keine importierten Modelle, auch Töne und Musik entstehen im Code).
Grossraumbüro mit Kollegen (NPCs), die einen Tagesplan haben. Du musst dich wie ein Kollege benehmen,
heimlich Streiche spielen und darfst nicht auffallen. Mitspieler sehen genau gleich aus.
Regeln und Steuerung: `README.md`. Spielidee: `docs/KONZEPT.md`. Server und Upload: `docs/DEPLOYMENT.md`.

Moritz (Besitzer) schreibt Deutsch (Schweiz, «ss» statt «ß») und ist Godot-Anfänger. Mit ihm auf Deutsch
reden, kurz und konkret. Er spielt das Spiel selbst und gibt Rückmeldungen.

## Was fertig ist

- **Neuer Look** (Spielzeugwelt): runde Formen, gedämpfte Pastellfarben, Schrift Fredoka, Büro als
  schwebende Insel im Himmel. Moritz fand die erste Fassung zu grell, darum bewusst gedämpft.
- **Online-Mehrspieler** (bis 8 Spieler pro Büro): fester Spielserver auf Hetzner, niemand muss hosten.
  Arbeitstag, Streiche treffen auch Mitspieler, Verpetzen (R), Rangliste, spätes Einsteigen.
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
- **Wegweiser** (`scripts/guide.gd`): eigener Platz markiert, Pfeil über dem Zielort, Pfeil am Boden.
- **Kollegen laufen menschlicher** (`npc.gd`): kürzen Ecken ab, wo der direkte Weg frei ist, lenken in
  Bögen und schlingern leicht, gehen unterschiedlich schnell, bleiben einfach mal stehen, machen Umwege,
  zögern vor dem Hinsetzen, stehen am Platz kurz auf, haben «freie Pausen» zum Herumschlendern, joggen
  manchmal und hüpfen selten. Grund: Vorher liefen sie auf geraden Linien und echte Spieler fielen sofort auf.
- **Statistik in SQLite** (`server/stats.py`): viele Ereignisse, Tageszusammenfassung pro Spieler,
  Standort alle 5 s; Download als Datenbank oder CSV im Admin.
- **Töne und Musik** (`scripts/sfx.gd`), Taste M schaltet stumm.
- **Admin-Seite** https://muncler.ch/admin (Login): wer war da, wie lange, Streiche, Verpetzen, live.
- **Keine unsichtbaren Hindernisse mehr**: Jede Kollision hat genau die Form des sichtbaren Teils,
  die Glaswände des Chefbüros haben Sockel und farbigen Abschluss, Figuren schieben sich weich weg
  statt zu blockieren.
- Web-Version live auf https://muncler.ch, eigener Ladebildschirm (`web/shell.html`), eigenes Symbol.
- Frühere Versionen: Git-Tag `v0.1-kochshow` (Kochshow), Commit `47c3a70` (Büro nur Einzelspieler).

## Geprüft und nicht geprüft

- Geprüft mit Test-Bots ohne Grafik: allein; lokal ein Server mit zwei Bots; zwei Bots über
  `wss://play.muncler.ch`. Streiche, Verpetzen, Rangliste, Statistik-Datei: ohne Skriptfehler.
- Geprüft per Bildschirmfoto: Menü, Spielansicht, Ansicht eines verbundenen Mitspielers.
- **Nicht geprüft**: die Web-Version in einem echten Browser (Laden, Ton, Maus fangen, zwei Fenster)
  und wie die Töne klingen. Das muss Moritz ausprobieren.

## Infrastruktur

| Was | Wo | Stand |
|---|---|---|
| Webseite | https://muncler.ch (Hostpoint, Apache, Ordner `www/muncler.ch`) | läuft |
| Spielserver | Hetzner Cloud, Server `muncler-play` (CPX02, Ubuntu 26.04), Dienst `muncler` | läuft |
| Spielserver-Adresse | `play.muncler.ch` → `78.18.12.196` | A-Eintrag gesetzt |
| Admin-Seite | https://play.muncler.ch/admin/ (Caddy, Login), Dienst `muncler-stats` | läuft |
| Code | github.com/Moritzjenny/muncler (öffentlich) | Branch `main` |

- Zugänge stehen nur lokal in `.deploy.env` (nicht im Repo, weil das Repo öffentlich ist): Hostpoint
  (`DEPLOY_*`) und Spielserver (`SERVER_SSH`).
- Hetzner-Login mit Moritz' Schlüssel `~/.ssh/id_ed25519` (Passphrase im macOS-Schlüsselbund).
- Admin-Login: Benutzer `admin`, Passwort liegt auf dem Server in `/root/muncler-admin-passwort.txt`.
- Kosten: Hetzner 7,02 €/Monat (löschen = kündigen; ausschalten reicht nicht), 25 € Guthaben.

## Offen

1. Moritz testet im Browser (zwei Fenster) und gibt Rückmeldung zu Look, Ton, Steuerung, Tempo.
2. DNS: Für `play` gibt es im Moment keinen AAAA-Eintrag (nur IPv4). Das funktioniert. Wer will, trägt
   bei Hostpoint AAAA `play` → `2a01:4f8:1c16:fe49::1` ein.
3. Vor einem Reddit-Start: mehrere Büros gleichzeitig (im Moment ein Büro mit 8 Plätzen, weitere
   Besucher bekommen «Das Büro ist voll»), Schutz vor Schummeln (Clients melden ihre Position selbst),
   Statistik-Datei irgendwann aufräumen (wächst mit jeder Zeile).
4. Später: Touch-Steuerung fürs Handy, mehr Streiche, automatisches Deployment bei jedem Push.

## So ist der Mehrspieler gebaut

- Ein Rechner ist die «Autorität» und rechnet alles: der Server (`--server`), der Gastgeber oder beim
  Alleinspielen der eigene Rechner. Darum gibt es nur einen Code-Weg für alle drei Fälle.
- Namensregel in `scripts/game.gd`: `_s_…` läuft auf der Autorität (kommt von einem Spieler), `_c_…` läuft
  bei den Spielern. Helfer `_to()`, `_all()`, `_remote()`, `_srv()` rufen direkt auf, wenn Sender und
  Empfänger derselbe Rechner sind.
- Figuren anderer werden leicht verzögert (0,11 s) genau zwischen zwei Positionen vom Server gezeichnet
  (`actor.gd`, Zeitstempel im Schnappschuss). Vorher liefen sie einem Ziel hinterher und ruckelten.
- Spieler schicken 20× pro Sekunde ihre Position; der Server schickt 20× pro Sekunde alle Figuren
  (`_c_snap`) und 10× den eigenen Stand (`_c_me`: Verdacht, Punkte, Hinweistext).
- `VERSION` in `game.gd` hochzählen, wenn sich am Netzwerk etwas ändert, und Server und Web zusammen
  neu veröffentlichen.

## Wichtige Befehle

```bash
godot --path .                                                   # spielen
godot --headless --path . -- --bot --solo --showtime=60 --nofire # Testlauf allein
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
