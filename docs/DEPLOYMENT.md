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

## Mehrspieler-Server (Hetzner)

Server `muncler-play` (Hetzner Cloud, 78.18.12.196) ist eingerichtet: Firewall, Caddy, Godot 4.8.
Caddy leitet `wss://play.muncler.ch` an den Godot-Server auf Port 9080 weiter. Der Spieldienst selbst
kommt, sobald das Büro Mehrspieler kann. Details und offene Punkte: `docs/STAND.md`.
Die Web-Version verbindet sich automatisch dorthin (`Net.default_url()`).
