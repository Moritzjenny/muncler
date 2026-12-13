# Muncler AG – unauffällig Mist bauen

Ein lustiges Büro-Spiel: Du bist ein ganz normaler Angestellter im Grossraumbüro der Muncler AG, unter
lauter Kollegen, die genau gleich aussehen wie du. Halte dich an deinen Tagesplan, spiel heimlich Streiche
und lass dich nicht erwischen.

Gebaut mit **Godot 4.8** (GDScript). Figuren und Büro sind komplett aus einfachen Formen im Code gebaut.
Online: **https://muncler.ch** (Web-Export, läuft im Browser).

Aktueller Stand: **Einzelspieler-Prototyp**. Mehrspieler (Mitspieler tarnen sich als NPCs, man kann
verpetzen) kommt später. Die Netzwerk-Grundlage liegt in `scripts/net.gd`. Die frühere Kochshow-Version
liegt im Git-Tag `v0.1-kochshow`.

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
| Esc | Maus freigeben |

## So läuft ein Arbeitstag (8:00–17:00, etwa 8 Minuten)

- **Tagesplan** oben links: am Platz arbeiten, Meetings, Kaffeepause, WC … Die Minikarte zeigt, wohin.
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
  stärker). Bei 100: **GEFEUERT!**

## Testen

```bash
# Testlauf ohne Grafik: ein Bot spielt einen schnellen Tag (90 s) und legt alle Streiche
godot --headless --path . -- --bot --showtime=90

# Bildschirmfotos (Menü bzw. mitten im Arbeitstag)
godot --path . -- --shot=/tmp/menu.png
godot --path . -- --shot=/tmp/day.png
```

## Im Web veröffentlichen

```bash
./scripts/build-web.sh     # Web-Export nach build/web
./scripts/deploy.sh        # per SSH zu Hostpoint hochladen (siehe docs/DEPLOYMENT.md)
```

## Dateien

| Datei | Was |
|---|---|
| `scripts/main.gd` | Start, Tasten, Licht, Menü-Kamera |
| `scripts/office.gd` | das Büro: Räume, Möbel, Wegnetz, Orte (Stühle, Kaffee, WC …) |
| `scripts/game.gd` | Spielregeln: Tagesablauf, Streiche, Verdacht, Punkte, Test-Bot |
| `scripts/npc.gd` | ein Angestellter: Tagesplan, laufen, sitzen, sehen |
| `scripts/player.gd` | deine Figur: gehen, rennen, sitzen, tragen, Kamera |
| `scripts/blob.gd` | die Bohnen-Figur mit Animation und Accessoires |
| `scripts/look.gd` | Comic-Look: Materialien, Umrisslinie, Formen |
| `scripts/ui.gd` | Menü, HUD, Minikarte, Feierabend-Auswertung |
| `scripts/net.gd` | Startoptionen und Netzwerk-Grundlage (für später) |
