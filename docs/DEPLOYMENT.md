# Veröffentlichen

| Was | Wo | Wie |
|---|---|---|
| Webseite (Spiel, Bilder, Ton aus Code) | muncler.ch, gewöhnlicher Webspace (Hostpoint, Apache) | `./scripts/deploy.sh` |
| Spielserver (Node), Statistik (Python), Admin-Seite | play.muncler.ch, kleiner Linux-Server (Hetzner, Caddy davor) | `./scripts/deploy-server.sh` |

Beide brauchen Einträge in `.deploy.env` (Vorlage im Kopf von `scripts/deploy.sh`, dazu `SERVER_SSH=…`). Die Datei ist nicht im
Repo und gehört nie hinein. Im Repo, in Meldungen und in Commits stehen auch keine Kontonamen und keine IP-Adressen.

## Jedes Mal

```bash
npm test                       # muss ohne Fehler durchlaufen
./scripts/deploy-server.sh     # zuerst der Server, wenn sich server/ oder die Regeln in src/gemeinsam geändert haben
./scripts/deploy.sh            # dann die Webseite
```

- **Haben sich Regeln oder Nachrichten so geändert, dass alt und neu nicht zusammenpassen:** `VERSION` in `src/gemeinsam/daten.js` erhöhen
  und beides hochladen, zuerst den Server. Wer noch die alte Seite offen hat, wird gebeten, neu zu laden.
- Nach einem Neustart des Servers verbinden sich alle von selbst wieder, mit demselben Code. Die Küche beginnt in der Lobby.
- Danach kurz prüfen: `curl https://play.muncler.ch/kueche/gesund` muss `ok` und die Version sagen, und einmal zu zweit mit Code spielen.
- Vorher nachsehen, ob gerade jemand spielt (Admin-Seite): Der Neustart des Servers beendet laufende Abende.
- Beide Skripte bauen selbst frisch. `deploy.sh` bricht ab, wenn der Spielserver noch mit einer anderen `VERSION` läuft.
- Beim ersten Mal und nach Änderungen in `raum/`: `npm run raum` (rechnet das Licht, rund eine halbe Minute).

## Wie die Webseite schnell bleibt

Alle grossen Dateien tragen ihren Fingerabdruck im Namen (`spiel-5f2a….js`). Der Browser darf sie ein Jahr behalten, nur
`index.html` fragt er jedes Mal neu ab (`web/.htaccess`). `deploy.sh` lädt deshalb zuerst die neuen Dateien hoch, dann
`index.html`, und räumt erst am Schluss die alten weg. Zusammen sind es rund 1,9 MB (gepackt); das Menü braucht davon nur rund 0,35 MB.

## Spielserver

- Dienst `muncler-cuisine`: `/opt/muncler/cuisine/muncler-server.mjs`, eine einzige gepackte Datei, Port 9110 (nur von innen).
- Caddy leitet `wss://play.muncler.ch/kueche` dorthin, HTTPS macht Caddy selbst. `GET /kueche/offen` listet offene Küchen fürs Menü.
- Jede Küche hat einen Code aus vier Buchstaben und lebt nur im Arbeitsspeicher. Wer die Verbindung verliert, hat 60 s Zeit
  zurückzukommen. Ist niemand mehr da, verschwindet die Küche kurz danach. Höchstens 200 Küchen und 400 Verbindungen.
- Einmalig eingerichtet (steht nicht im Skript): Ubuntu, Firewall (22/80/443), Caddy, `apt install nodejs` (Version 22), Benutzer `muncler`
  mit Home `/opt/muncler`.

```bash
systemctl status muncler-cuisine muncler-stats caddy      # läuft alles?
journalctl -u muncler-cuisine -f                          # Fehler mitlesen
```

Das frühere Spiel (Dorf Munkelbach) ist seit dem 20.12.2026 auf Wunsch von Moritz vom Server gelöscht, samt Spielstand, Diensten und Godot.
Der Code bleibt unter der Marke `v9-munkelbach`. In `/opt/muncler/stats` liegen noch Ereignisse der früheren Spiele, die Auswertung
überspringt sie.

## Admin-Seite

https://muncler.ch/admin führt auf https://play.muncler.ch/admin/. Die Seite selbst zeigt nur ein Anmeldeformular, geschützt sind die
Daten unter `/admin/api/` und `/admin/data/` (Caddy `basicauth`). Nur diese Seite aktualisieren, ohne das Spiel anzufassen:
`./scripts/deploy-server.sh --nur-admin`.

- Der Spielserver schreibt je Ereignis eine Zeile nach `/opt/muncler/stats/events-9110.jsonl` und regelmässig `status-9110.json` (wer ist da).
- `muncler-stats` (`server/stats.py`) liest das in eine SQLite-Datenbank. Ändert sich der Aufbau, `VERSION` in `stats.py` erhöhen, dann
  baut sie sich neu auf. Ereignisse der früheren Spiele zählt sie nicht mit (`FIRST`).
- Gespeichert werden Spitzname, eine zufällige Geräte-Kennung, Plattform, Sprache, Fenstergrösse und Spielereignisse. **Keine IP-Adressen.**
- Benutzername und Passwort-Hash stehen nur auf dem Server (`/etc/caddy/admin-benutzer`), das Passwort in einer Datei, die nur root lesen
  kann. Neues Passwort: auf dem Server `caddy hash-password`, Hash in der Datei ersetzen, `systemctl reload caddy`.
- Automatische Testbesuche heissen «Test 1», «Test 2» …; `stats.py` zählt sie nicht mit (auch nicht die vom 20.12.2026: «Ada», «Bruno», «Probe»).
