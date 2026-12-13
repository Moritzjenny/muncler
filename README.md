# Muncler AG – unauffällig Mist bauen

Ein lustiges Büro-Spiel: Du bist ein ganz normaler Angestellter im Grossraumbüro der Muncler AG, unter
lauter Kollegen, die genau gleich aussehen wie du. Halte dich an deinen Tagesplan, spiel heimlich Streiche
und lass dich nicht erwischen.

Gebaut mit **Godot 4.8** (GDScript). Figuren, Büro, Töne und Musik entstehen komplett im Code.
Online: **https://muncler.ch** (läuft im Browser). «Online spielen» bringt dich ohne Warteraum ins
nächstbeste Büro auf dem Spielserver, niemand muss hosten. Mit Freunden: «Privates Büro eröffnen» und
den Link (`muncler.ch/?b=CODE`) weitergeben.

Zu zweit testen: muncler.ch in **zwei Browser-Fenstern** öffnen (nicht zwei Tabs im selben Fenster:
Tabs im Hintergrund werden vom Browser gebremst) und in beiden «Online spielen».

Die frühere Kochshow-Version liegt im Git-Tag `v0.1-kochshow`.

## Spielen (lokal)

Godot öffnen → Projekt `muncler` → ▶️ (oder `F5`), oder im Terminal `godot --path .`.

| Taste | Was |
|---|---|
| WASD / Pfeile | gehen |
| Shift | rennen (auffällig!) |
| Leertaste | springen (auffällig!) |
| Maus / Mausrad | umschauen / Kamera näher oder weiter |
| E | benutzen: sitzen/aufstehen, Tacker nehmen, Furzkissen aus dem Spind |
| F halten | Streich vorbereiten |
| R halten | Figur neben dir beim Chef verpetzen (nur mit Mitspielern) |
| M | Ton aus/ein |
| Esc | Maus freigeben |

## So läuft ein Arbeitstag (8:00–17:00, etwa 8 Minuten)

- **Tagesplan** oben links: am Platz arbeiten, Meetings, Kaffeepause, WC … Dein Platz ist im Büro gelb
  markiert, ein grosser Pfeil zeigt auf den Zielort und ein kleiner Pfeil am Boden zeigt den Weg.
- **Sicht**: Du siehst nur in den Raum, in dem du bist (und durch offene Türen und das Glas des
  Chefbüros). Andere Räume liegen unter getöntem Glas, Figuren und Streiche darin sind unsichtbar.
  Wer länger als 35 s nicht am richtigen Ort ist, fällt auf.
- **Streiche** gehen erst los, wenn ein Opfer reintappt:
  - Furzkissen (aus deinem Spind in der Garderobe) auf einen Stuhl legen
  - Salz in die Kaffeemaschine (die nächsten 3 Kaffeetrinker)
  - Tacker von einem Pult klauen und im Wackelpudding im Kühlschrank verstecken
  - Den Bildschirm eines abwesenden Kollegen mit Post-its zukleben
  - Eine «Überraschung» auf dem Chefpult (dann tobt der Chef und sucht den Täter)
- **Punkte**: Grundwert, plus jeder Kollege, der lacht. Bist du beim Auslösen an deinem geplanten Ort:
  **Alibi ×2**.
- **Verdacht** steigt, wenn dich jemand beim Vorbereiten, Rennen oder Springen sieht (beim Chef viel
  stärker). Bei 100: **GEFEUERT!** (Punkte halbiert). Kaffee trinken oder Znüni essen senkt den Verdacht.
- **Mit Mitspielern**: Alle sehen aus wie Kollegen, ohne Namen. Streiche treffen auch Mitspieler (+100).
  **Verpetzen**: richtig geraten = der andere bekommt +34 Verdacht und du 150 Punkte; war es ein echter
  Kollege, steigt dein eigener Verdacht um 25. Wer später kommt, steigt mitten im Tag ein.

## Testen

```bash
# Ein Bot spielt allein einen schnellen Tag (60 s), ohne Grafik
godot --headless --path . -- --bot --solo --showtime=60 --nofire

# Mehrspieler lokal: ein Server und zwei Bots (jeweils eigenes Terminal)
godot --headless --path . -- --server --port=9090 --showtime=70 --nofire
godot --headless --path . -- --bot --join=ws://localhost:9090
# (ohne Code ist das Büro öffentlich: der Tag startet sofort; mit --code=TEST gibt es den Warteraum)

# Bildschirmfotos: Menü, mitten im Tag ("day" im Namen), feste Kamera von oben
godot --path . -- --shot=/tmp/menu.png
godot --path . -- --shot=/tmp/day.png
godot --path . -- --shot=/tmp/day_top.png --view=0,34,22,0,0,1
```

## Veröffentlichen

```bash
./scripts/deploy-server.sh                       # Spielserver (Hetzner) aktualisieren und neu starten
./scripts/build-web.sh && ./scripts/deploy.sh    # Web-Version bauen und zu Hostpoint hochladen
```

Immer beides zusammen, wenn sich am Netzwerk etwas ändert (`VERSION` in `scripts/game.gd` hochzählen:
alte Browser-Versionen bekommen dann den Hinweis, die Seite neu zu laden). Details: `docs/DEPLOYMENT.md`.

Admin-Seite (wer war da, wie lange, was gemacht): https://muncler.ch/admin (Login).

## Dateien

| Datei | Was |
|---|---|
| `scripts/main.gd` | Start, Tasten, Himmel, Licht, Wolken, Menü-Kamera |
| `scripts/office.gd` | das Büro: Insel, Räume, Möbel, Wegnetz, Orte (Stühle, Kaffee, WC …) |
| `scripts/game.gd` | Spielregeln und Netzwerk: Tagesablauf, Streiche, Verdacht, Verpetzen, Punkte, Test-Bot |
| `scripts/actor.gd` | eine Figur, die der Server steuert (Kollege oder Mitspieler) |
| `scripts/npc.gd` | Verhalten der Kollegen: Tagesplan, laufen, sitzen, sehen (nur auf dem Server) |
| `scripts/player.gd` | deine Figur: gehen, rennen, sitzen, tragen, Kamera |
| `scripts/guide.gd` | Wegweiser nur für dich: dein Platz, Zielort, Pfeil am Boden |
| `scripts/blob.gd` | die Bohnen-Figur mit Animation und Accessoires |
| `scripts/look.gd` | der Look: Farben, Materialien, Umrisslinie, runde Formen, Schrift |
| `scripts/ui.gd` | Menü, Lobby, Anzeigen im Spiel, Minikarte, Rangliste |
| `scripts/sfx.gd` | Töne und Musik (im Code erzeugt) |
| `scripts/net.gd` | Startoptionen, Server starten, verbinden |
| `admin/index.html` | Admin-Seite (liest die Ereignisse vom Spielserver) |
| `server/` | Spielserver: systemd-Dienste, Caddy, `match.py` (Vermittler: welches Büro?) und `stats.py` (Ereignisse → SQLite, Admin-Seite) |
