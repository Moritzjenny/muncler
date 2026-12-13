# Stand und Übergabe (13.12.2026)

Diese Datei fasst zusammen, wo das Projekt steht und was als Nächstes kommt. Bei jedem grösseren Schritt
aktualisieren.

## Was es ist

**Muncler AG – unauffällig Mist bauen.** Ein lustiges 3D-Büro-Spiel in Godot 4.8 (GDScript, alles aus
einfachen Formen im Code, keine importierten Modelle). Grossraumbüro mit NPCs, die einen Tagesplan haben.
Du musst dich wie ein NPC benehmen, heimlich Streiche spielen und darfst nicht auffallen.
Regeln und Steuerung: `README.md`. Spielidee und Mehrspieler-Pläne: `docs/KONZEPT.md`.

Moritz (Besitzer) schreibt Deutsch (Schweiz, «ss» statt «ß») und ist Godot-Anfänger. Mit ihm auf Deutsch
reden, kurz und konkret. Er spielt das Spiel selbst und gibt Rückmeldungen.

## Was fertig ist

- **Einzelspieler-Prototyp** (Commit `beb7861` und folgende): Büro, 18 NPCs + Chef «Herr Brunner» +
  Empfang, Tagesplan, 5 Streiche (Furzkissen, Salz im Kaffee, Tacker im Wackelpudding, Post-its,
  Chefpult), Alibi ×2, Verdacht mit Blickfeld, Feierabend-Auswertung, Minikarte.
- Test-Bot durchgespielt: alle 5 Streiche lösen aus, keine Fehler, ~145 fps headless.
- **Web-Version live auf https://muncler.ch** (Hostpoint), eigener Ladebildschirm (`web/shell.html`),
  eigenes Symbol (`icon.svg`), kein Godot-Logo.
- Frühere Version (Kochshow «Live auf Sendung», mit funktionierendem Online-Mehrspieler): Git-Tag
  `v0.1-kochshow`. Dort steht der Netzwerk-Code (`scripts/game.gd` in diesem Tag) als Vorlage.

## Infrastruktur

| Was | Wo | Stand |
|---|---|---|
| Webseite | https://muncler.ch (Hostpoint, Apache, Ordner `www/muncler.ch`) | läuft, FreeSSL |
| Spielserver | Hetzner Cloud, Projekt «Muncler», Server `muncler-play` (CPX02, Nürnberg, Ubuntu 26.04) | eingerichtet, Spiel läuft dort noch nicht |
| Spielserver-Adresse | `play.muncler.ch` → `78.18.12.196` (IPv6 `2a01:4f8:1c16:fe49::1`) | A-Eintrag gesetzt |
| Code | github.com/Moritzjenny/muncler (öffentlich) | Branch `main` |

- Hostpoint-Zugang (Server, Konto, Pfad) steht nur lokal in `.deploy.env` (nicht im Repo, weil das Repo
  öffentlich ist), ebenso der SSH-Schlüssel für den Upload (`DEPLOY_KEY`).
- Hetzner-Server: Login `ssh root@78.18.12.196` mit Moritz' Schlüssel `~/.ssh/id_ed25519` (Passphrase,
  liegt im macOS-Schlüsselbund). Eingerichtet: automatische Updates, Firewall (nur 22/80/443), SSH nur
  mit Schlüssel, fail2ban, 1 GB Swap, Godot 4.8 unter `/usr/local/bin/godot`, Systembenutzer `muncler`
  (Home `/opt/muncler`), Caddy mit `/etc/caddy/Caddyfile`: `play.muncler.ch { reverse_proxy localhost:9080 }`.
  Zertifikat für play.muncler.ch ist ausgestellt. Bis das Spiel läuft, antwortet es mit 502.
- Kosten: Hetzner 7,02 €/Monat (stündlich abgerechnet, löschen = kündigen; ausschalten reicht nicht),
  25 € Guthaben aufgeladen. Hostpoint: bestehendes Smart-Webhosting.

## Offen

1. **DNS: AAAA-Eintrag für `play`** bei Hostpoint (Typ AAAA, Name `play`, Wert `2a01:4f8:1c16:fe49::1`).
   Moritz trägt ihn ein. Ohne ihn liefert die Wildcard `*.muncler.ch` eine Hostpoint-IPv6, und Geräte mit
   IPv6 landen bei Hostpoint statt beim Spielserver. Prüfen: `dig +short AAAA play.muncler.ch @ns.hostpoint.ch`.
2. **Mehrspieler fürs Büro bauen** (nächste grosse Aufgabe), siehe unten.
3. Moritz hat das Büro noch nicht selbst ausführlich gespielt: Rückmeldung zu Steuerung, Kamera,
   Verdacht und Tempo abwarten.
4. Später: Sounds, Touch-Steuerung (Handy geht im Moment nicht), Modelle (Kenney/Quaternius/KayKit, CC0).

## Plan Mehrspieler

- Server ist die Autorität: Uhr, NPCs, Streiche, Verdacht, Punkte laufen nur auf dem Server. Clients
  steuern ihre eigene Figur und schicken Position/Eingaben; Server schickt Schnappschüsse (~20 Hz).
  Vorlage: Netzwerk-Code im Tag `v0.1-kochshow` (`WebSocketMultiplayerPeer`, Helfer `_to()/_all()`,
  Namensregel `_c_*` = läuft auf Client, `_s_*` = läuft auf Server).
- `scripts/net.gd` gibt es schon: `--server`, `--port=`, `host()`, `join(url)`, `default_url()`
  (im Web automatisch `wss://play.<domain>`, sonst `ws://localhost:9080`).
- Spielregeln dazu: Mitspieler sehen aus wie NPCs (keine Namen über den Köpfen), Streiche treffen auch
  Mitspieler, **Verpetzen** (richtig: der andere kriegt Verdacht, man selbst Punkte; falsch: eigener
  Verdacht steigt), Lobby, Tag startet, wenn alle bereit sind.
- Zuerst lokal testen (ein Server + zwei Fenster / Bots), dann auf den Hetzner-Server.
- Deployment Spielserver (noch zu bauen): Projekt nach `/opt/muncler/game` kopieren, `godot --headless
  --path /opt/muncler/game --import`, systemd-Dienst `muncler.service` mit
  `godot --headless --path /opt/muncler/game -- --server --port=9080` als Benutzer `muncler`.
  Skript dafür z. B. `scripts/deploy-server.sh`, Zugang wie oben in `.deploy.env` ergänzen.

## Wichtige Befehle

```bash
godot --path .                                        # spielen
godot --headless --path . -- --bot --showtime=90      # Testlauf, Bot legt alle Streiche (90 s Tag)
godot --path . -- --shot=/tmp/day.png                 # Bildschirmfoto mitten im Tag ("day" im Namen)
./scripts/build-web.sh && ./scripts/deploy.sh         # Web-Version bauen und auf muncler.ch laden
```

Hinweise:
- Godot-Exportvorlagen 4.8 (nur Web) liegen in `~/Library/Application Support/Godot/export_templates/4.8.stable/`.
- Für den Upload braucht ssh den Server-Fingerabdruck von Hostpoint. Falls «Host key verification failed»:
  `ssh-keyscan -t ed25519 <host> >> ~/.ssh/known_hosts` (Host steht in `.deploy.env`).
- Im Bot-Modus wird man nicht gefeuert (Verdacht wird nur gemeldet), und `game.gd` druckt alle 8 s den
  NPC-Zustand.
- Licht/Look: Möbel matt (`Look.matte`), Wände 2 m hoch, Kamera schräg von oben ohne Wandkollision.
