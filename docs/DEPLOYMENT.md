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

Der Spielserver ist dasselbe Godot-Projekt, gestartet ohne Grafik mit `--server`. Caddy nimmt
`wss://play.muncler.ch` entgegen (HTTPS-Zertifikat automatisch) und leitet an Port 9080 weiter.
Die Web-Version verbindet sich automatisch dorthin (`Net.default_url()`).

```bash
./scripts/deploy-server.sh
```

Das Skript kopiert das Projekt nach `/opt/muncler/game`, die Admin-Seite nach `/opt/muncler/www/admin`,
den Dienst (`server/muncler.service`) und die Caddy-Einstellung (`server/Caddyfile`) an ihren Platz und
startet den Dienst `muncler` neu. Adresse des Servers: `SERVER_SSH=root@…` in `.deploy.env`.

Nachsehen auf dem Server:

```bash
systemctl status muncler          # läuft der Spielserver?
journalctl -u muncler -f          # was passiert gerade (wer kommt, Streiche, Fehler)
```

Einmalig eingerichtet (steht nicht im Skript): Ubuntu, Firewall (22/80/443), Caddy, Godot 4.8 unter
`/usr/local/bin/godot`, Systembenutzer `muncler` mit Home `/opt/muncler`.

## Admin-Seite

https://muncler.ch/admin leitet auf https://play.muncler.ch/admin/ weiter. Die Seite zeigt ein
Anmeldeformular; geschützt sind die Daten unter `/admin/data/` (Caddy `basicauth`). Nur die Admin-Seite
aktualisieren, ohne das Spiel neu zu starten: `./scripts/deploy-server.sh --nur-admin`.

- Der Spielserver schreibt eine Zeile pro Ereignis nach `/opt/muncler/stats/events.jsonl` und alle 5 s
  `status.json` (wer ist gerade da).
- Der Dienst `muncler-stats` (`server/stats.py`, nur Python 3) liest diese Zeilen laufend in die
  SQLite-Datenbank `/opt/muncler/stats/muncler.db` ein und beantwortet die Admin-Seite unter
  `/admin/api/…` (Übersicht, Download der Datenbank, Tabellen als CSV).
- Tabellen: `sessions` (Besuche), `days` (Arbeitstage), `day_players` (ein Spieler an einem Tag: Punkte,
  Strecke, Sprünge, Rennen, Verdacht, Zeit pro Raum), `pranks`, `reports`, `positions` (alle 5 s der
  Standort), `events` (alles andere roh als JSON).
- Gespeichert werden Spitznamen, eine zufällige Geräte-Kennung (bleibt im Browser, erkennt Wiederkehrer),
  Plattform, Sprache, Fenstergrösse und Spielereignisse. **Keine IP-Adressen.**
- Platz: grob 0,2 MB pro Spieler und Spielstunde. Die Datenbank lässt sich jederzeit neu aufbauen:
  `muncler.db*` löschen und `systemctl restart muncler-stats` (liest `events.jsonl` von vorn).
- Benutzername und Passwort-Hash liegen nur auf dem Server in `/etc/caddy/admin-benutzer`.
  Das Passwort im Klartext steht in `/root/muncler-admin-passwort.txt` (nur root lesbar).
- Neues Passwort setzen (auf dem Server): `caddy hash-password` ausführen, Passwort eingeben, dann in
  `/etc/caddy/admin-benutzer` die Zeile `admin <Hash>` ersetzen und `systemctl reload caddy`.
