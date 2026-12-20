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

Der Spielserver ist dasselbe Godot-Projekt, gestartet ohne Grafik mit `--server`. Es läuft **ein Dorf** für bis zu 40
Leute (Dienst `muncler@9101`, Vorlage `server/muncler@.service`), damit sich alle treffen. Es braucht rund 100 MB
Arbeitsspeicher.

- **Spielstand**: `/opt/muncler/speicher/dorf-9101.json`. Das ist die einzige Datei mit dem Besitz der Spieler. Vor
  heiklen Umbauten kopieren. Gesichert wird alle 15 Sekunden und direkt vor jedem Anhalten oder Neustart: Der Dienst
  legt dafür `dorf-9101.json.stopp` an, das Dorf sichert und räumt die Datei weg (`ExecStop` in `muncler@.service`).
- **Vermittler** (`server/match.py`, Dienst `muncler-match`): `https://play.muncler.ch/mm/join?v=9` antwortet mit der
  Adresse des Dorfes, oder mit einer Meldung (voll, schläft, neue Version). Welche Dörfer es gibt, steht in
  `server/muncler-match.service` (`MUNCLER_ROOMS`).
- **Caddy** leitet `wss://play.muncler.ch/r/<Port>` an das Dorf auf diesem Port weiter (HTTPS-Zertifikat automatisch).

```bash
./scripts/deploy-server.sh
```

Das Skript kopiert das Projekt nach `/opt/muncler/game`, die Admin-Seite nach `/opt/muncler/www/admin`, Statistik und
Vermittler nach `/opt/muncler/statsd`, die Dienste und die Caddy-Einstellung (`server/Caddyfile`) an ihren Platz und
startet das Dorf neu. Wer gerade spielt, wird kurz getrennt; der Spielstand bleibt. Dörfer, die nicht mehr in
`MUNCLER_ROOMS` stehen, hält es an. Adresse des Servers:
`SERVER_SSH=root@…` in `.deploy.env`. Server und Webseite immer zusammen hochladen, wenn sich `VERSION` in
`dorf/daten.gd` ändert.

Nachsehen auf dem Server:

```bash
systemctl status 'muncler@*' muncler-match muncler-stats   # läuft alles?
journalctl -u muncler@9101 -f                              # was passiert gerade (Fehler)
```

Einmalig eingerichtet (steht nicht im Skript): Ubuntu, Firewall (22/80/443), Caddy, Godot 4.8 unter
`/usr/local/bin/godot`, Systembenutzer `muncler` mit Home `/opt/muncler`.

## Admin-Seite

https://muncler.ch/admin leitet auf https://play.muncler.ch/admin/ weiter. Die Seite zeigt ein
Anmeldeformular; geschützt sind die Daten unter `/admin/data/` (Caddy `basicauth`). Nur die Admin-Seite
aktualisieren, ohne das Spiel neu zu starten: `./scripts/deploy-server.sh --nur-admin`.

- Das Dorf schreibt eine Zeile pro Ereignis nach `/opt/muncler/stats/events-<Port>.jsonl` und alle paar Sekunden
  `status-<Port>.json` (wer ist gerade da; das liest auch der Vermittler).
- Der Dienst `muncler-stats` (`server/stats.py`, nur Python 3) liest diese Zeilen laufend in die SQLite-Datenbank
  `/opt/muncler/stats/muncler.db` ein und beantwortet die Admin-Seite unter `/admin/api/…`.
- Tabellen: `sessions` (Besuche) und `events` (alle Ereignisse als JSON). Ereignisse: `join`, `leave`, `quest`
  (Auftrag erledigt), `note` (Zettel: Art, wahr oder erfunden; der Text wird nicht gespeichert), `treasure`.
  Ändert sich der Aufbau, `VERSION` in `stats.py` erhöhen: Der Dienst baut die Datenbank dann neu auf.
  Ereignisse früherer Spiele, die noch vorne in den Dateien stehen, überspringt er (`FIRST` in `stats.py`).
- Gespeichert werden Spitznamen, eine zufällige Geräte-Kennung (bleibt im Browser, erkennt Wiederkehrer),
  Plattform, Sprache, Fenstergrösse und Spielereignisse. **Keine IP-Adressen.**
- Die Datenbank lässt sich jederzeit neu aufbauen:
  `muncler.db*` löschen und `systemctl restart muncler-stats` (liest alle `events*.jsonl` von vorn).
- Benutzername und Passwort-Hash liegen nur auf dem Server in `/etc/caddy/admin-benutzer`.
  Das Passwort im Klartext steht in `/root/muncler-admin-passwort.txt` (nur root lesbar).
- Neues Passwort setzen (auf dem Server): `caddy hash-password` ausführen, Passwort eingeben, dann in
  `/etc/caddy/admin-benutzer` die Zeile `admin <Hash>` ersetzen und `systemctl reload caddy`.
