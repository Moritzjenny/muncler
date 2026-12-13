# Deployment (Web)

Die Web-Version ist eine statische Seite (HTML, JS, WASM, PCK). Sie braucht keinen speziellen Server:
Der Export ist ohne Threads gebaut (`variant/thread_support=false`), darum sind keine besonderen
Header (COOP/COEP) nötig. Jeder normale Webspace mit HTTPS reicht.

## Einmalig

1. **Godot-Exportvorlagen 4.8** installieren: im Editor *Editor → Export-Vorlagen verwalten → Herunterladen*,
   oder die Dateien `web_nothreads_release.zip` / `web_nothreads_debug.zip` nach
   `~/Library/Application Support/Godot/export_templates/4.8.stable/` legen.
2. **Website beim Hoster** anlegen (z. B. Hostpoint Control Panel → WEBSITES → Website erstellen,
   Domain `muncler.ch`, Alias `www.muncler.ch`, Verzeichnis `www/muncler.ch`, FreeSSL aktivieren).
3. **SSH-Zugang** mit Schlüssel einrichten und die Zugangsdaten in `.deploy.env` eintragen
   (Vorlage im Kopf von `scripts/deploy.sh`). Die Datei ist in `.gitignore`.

## Jedes Mal

```bash
./scripts/build-web.sh
./scripts/deploy.sh
```

## Spielserver (Hetzner)

Der Spielserver ist dasselbe Godot-Projekt, gestartet ohne Grafik mit `--server`. Es laufen mehrere
**Büros** nebeneinander: je ein Spielserver auf einem eigenen Port (Dienste `muncler@9101`, `muncler@9102` …,
Vorlage `server/muncler@.service`). Welche Büros es gibt, steht in `server/muncler-match.service`
(`MUNCLER_ROOMS`). Ein Büro braucht rund 150 MB Arbeitsspeicher und fasst 8 Spieler.

Der **Vermittler** (`server/match.py`, Dienst `muncler-match`) verteilt die Spieler:

- `https://play.muncler.ch/mm/join` → nächstbestes öffentliches Büro (dort, wo schon am meisten los ist)
- `https://play.muncler.ch/mm/new` → leeres Büro wird privat, Antwort enthält den Code
- `https://play.muncler.ch/mm/join?code=…` → privates Büro (Einladungs-Link `https://muncler.ch/?b=CODE`)

Caddy leitet `wss://play.muncler.ch/r/<Port>` an das Büro auf diesem Port weiter (HTTPS-Zertifikat
automatisch). Ein Büro wird privat, sobald der Erste mit Code eintritt, und wieder frei, wenn alle weg sind.
Ein Büro bleibt immer für «Online spielen» reserviert.

```bash
./scripts/deploy-server.sh
```

Das Skript kopiert das Projekt nach `/opt/muncler/game`, die Admin-Seite nach `/opt/muncler/www/admin`,
Statistik und Vermittler nach `/opt/muncler/statsd`, die Dienste und die Caddy-Einstellung
(`server/Caddyfile`) an ihren Platz und startet alle Büros neu. Adresse des Servers: `SERVER_SSH=root@…`
in `.deploy.env`. Server und Web-Version immer zusammen hochladen, wenn sich `VERSION` in `game.gd` ändert.

Nachsehen auf dem Server:

```bash
systemctl status 'muncler@*' muncler-match muncler-stats   # läuft alles?
journalctl -u muncler@9101 -f     # was passiert in einem Büro (wer kommt, Streiche, Fehler)
```

Einmalig eingerichtet (steht nicht im Skript): Ubuntu, Firewall (22/80/443), Caddy, Godot 4.8 unter
`/usr/local/bin/godot`, Systembenutzer `muncler` mit Home `/opt/muncler`.

## Admin-Seite

https://muncler.ch/admin leitet auf https://play.muncler.ch/admin/ weiter. Die Seite zeigt ein
Anmeldeformular; geschützt sind die Daten unter `/admin/data/` (Caddy `basicauth`). Nur die Admin-Seite
aktualisieren, ohne das Spiel neu zu starten: `./scripts/deploy-server.sh --nur-admin`.

- Jedes Büro schreibt eine Zeile pro Ereignis nach `/opt/muncler/stats/events-<Port>.jsonl` und alle 5 s
  `status-<Port>.json` (wer ist gerade da; das liest auch der Vermittler).
- Der Dienst `muncler-stats` (`server/stats.py`, nur Python 3) liest diese Zeilen laufend in die
  SQLite-Datenbank `/opt/muncler/stats/muncler.db` ein und beantwortet die Admin-Seite unter
  `/admin/api/…` (Übersicht, Download der Datenbank, Tabellen als CSV).
- Tabellen: `sessions` (Besuche), `days` (Arbeitstage: Chef, Chaos-Ziel, Chaos, Fehlgriffe, Sieger),
  `day_players` (ein Spieler an einem Tag: Rolle, Sieg, Punkte, Strecke, Sprünge, Rennen, Zeit pro Raum),
  `pranks`, `firings` (wen der Chef gefeuert hat, richtig oder Fehlgriff), `tips` (Petzen), `positions`
  (alle 5 s der Standort), `events` (alles andere roh als JSON). `reports` stammt aus den alten Regeln.
  Ändert sich der Aufbau, `VERSION` in `stats.py` hochzählen: Der Dienst baut die Datenbank dann beim
  Start aus den Ereignis-Dateien neu auf.
- Gespeichert werden Spitznamen, eine zufällige Geräte-Kennung (bleibt im Browser, erkennt Wiederkehrer),
  Plattform, Sprache, Fenstergrösse und Spielereignisse. **Keine IP-Adressen.**
- Platz: grob 0,2 MB pro Spieler und Spielstunde. Die Datenbank lässt sich jederzeit neu aufbauen:
  `muncler.db*` löschen und `systemctl restart muncler-stats` (liest alle `events*.jsonl` von vorn).
- Benutzername und Passwort-Hash liegen nur auf dem Server in `/etc/caddy/admin-benutzer`.
  Das Passwort im Klartext steht in `/root/muncler-admin-passwort.txt` (nur root lesbar).
- Neues Passwort setzen (auf dem Server): `caddy hash-password` ausführen, Passwort eingeben, dann in
  `/etc/caddy/admin-benutzer` die Zeile `admin <Hash>` ersetzen und `systemctl reload caddy`.
