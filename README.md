# Muncler AG – unauffällig Mist bauen

Ein lustiges Büro-Spiel für 1 bis 8 Leute: **Das Team** stiftet heimlich Chaos im Grossraumbüro der
Muncler AG, getarnt als ganz normale Kollegen. **Der Chef** versucht herauszufinden, welche der vielen
gleich aussehenden Figuren die Unruhestifter sind, und feuert sie. Jeden Tag ist jemand anderes Chef.

Gebaut mit **Godot 4.8** (GDScript). Figuren, Büro, Töne und Musik entstehen komplett im Code.
Online: **https://muncler.ch** (läuft im Browser). «Online spielen» bringt dich ohne Warteraum ins
nächstbeste Büro auf dem Spielserver, niemand muss hosten. Mit Freunden: «Privates Büro eröffnen» und
den Link (`muncler.ch/?b=CODE`) weitergeben.

Zu zweit testen: muncler.ch in **zwei Browser-Fenstern** öffnen (nicht zwei Tabs im selben Fenster:
Tabs im Hintergrund werden vom Browser gebremst) und in beiden «Online spielen».

Frühere Fassungen: Git-Tag `v0.2-jeder-fuer-sich` (jeder für sich, mit Tagesplan) und `v0.1-kochshow`
(Kochshow).

## Spielen (lokal)

Godot öffnen → Projekt `muncler` → ▶️ (oder `F5`), oder im Terminal `godot --path .`.

| Taste | Was |
|---|---|
| WASD / Pfeile | gehen |
| Shift | rennen |
| Leertaste | springen |
| Maus / Mausrad | umschauen / Kamera näher oder weiter |
| E | benutzen: sitzen/aufstehen, Tacker nehmen, Furzkissen aus dem Spind · Chef: Falle entschärfen |
| F halten | Team: Streich vorbereiten, Petze aufhalten, umziehen · Chef: Kontrolle ausrufen |
| R halten | Chef: die Figur neben dir feuern |
| M | Ton aus/ein |
| Esc | Maus freigeben |

### Auf Handy und Tablet

Öffnet man muncler.ch auf einem Gerät mit Fingerbedienung, schaltet das Spiel von selbst um (im Hoch- und
im Querformat, beim Drehen baut sich die Oberfläche neu auf). Am Computer bleibt alles wie oben.

| Geste | Was |
|---|---|
| links unten ziehen | Daumen-Stick: gehen; weit hinausziehen: rennen |
| sonst ziehen | umsehen; mit zwei Fingern: Kamera näher oder weiter |
| Knopf BENUTZEN (antippen) | wie E |
| Knopf HALTEN (gedrückt halten) | wie F |
| Knopf FEUERN (gedrückt halten, nur Chef) | wie R |
| Knopf HÜPFEN | springen |
| «Menü» neben der Uhr | Ton, Vollbild (wo der Browser es kann), zurück zum Hauptmenü |

Neben jedem Knopf steht, was er gerade tun würde. Name und Code tippt man über die Eingabe des Geräts
ein; «Link teilen» im privaten Büro öffnet das Teilen-Menü (WhatsApp usw.).

## So läuft ein Arbeitstag (8:00–17:00, etwa 5½ Minuten)

**Rollen.** Ab zwei Spielern ist ein Mensch der Chef (jeden Tag der Nächste), alle anderen sind das Team.
Allein oder beim Üben spielt der Computer den Chef («Herr Brunner»). Nach der Rangliste beginnt der
nächste Tag von selbst.

**Tarnung.** Jedes Teammitglied sieht haargenau so aus wie ein echter Kollege (sein Doppelgänger).
Das Team erkennt sich an Namensschildern, der Chef sieht nur lauter gleiche Figuren.

**Ziel des Teams: Chaos.** Streiche gehen erst los, wenn ein Opfer hineintappt, und füllen dann den
Chaos-Balken (Ziel: 1000, plus 400 pro weiterem Teammitglied). Ist er voll, gewinnt das Team sofort.

| Streich | Punkte |
|---|---|
| Furzkissen (aus dem Spind in der Garderobe) auf einen Stuhl legen | 120 |
| Salz in die Kaffeemaschine (die nächsten 3 Kaffeetrinker) | 80 |
| Tacker von einem Pult klauen und im Wackelpudding im Kühlschrank verstecken | 160 |
| Bildschirm eines Kollegen mit Post-its zukleben | 90 |
| Eine «Überraschung» auf dem Chefpult | 250 |

Dazu: +25 für jeden Kollegen, der lacht · ×1,5, wenn es vor den Augen des Chefs passiert · +150, wenn es
den Chef selbst erwischt · Kombo, wenn mehrere Streiche kurz nacheinander losgehen (jeder weitere +25 %, bis doppelt).

**Petzen.** Sieht ein Kollege, wie du etwas vorbereitest, rennt er mit einem roten «!» zum Chef und
beschreibt dich (Farbe, Accessoires, Raum). Das Team kann die Petze unterwegs aufhalten (F halten, +60)
oder sich umziehen (F halten am Spind oder im WC): Danach passt der Steckbrief nur noch auf den armen
echten Kollegen.

**Ziel des Chefs: bis 17:00 den Laden im Griff behalten.**
- **Feuern** (nah heran, R halten): Trifft es einen Spieler, verliert das Team 150 Chaos und der Spieler
  setzt 14 s aus; dann kommt er als «Temporär» mit neuem Aussehen zurück. Trifft es einen echten
  Kollegen, ist das ein **Fehlgriff** (+100 Chaos). Beim dritten Fehlgriff fliegt der Chef selbst, und
  das Team gewinnt.
- **Steckbriefe** der Petzen stehen links im Bild, der Raum des Tipps leuchtet auf der Karte.
- **Fallen entschärfen** (E): Furzkissen und Post-its entfernen, Kaffeemaschine und Kühlschrank prüfen.
- **Kontrolle** (F halten, alle 75 s): Alle Kollegen gehen für 14 s an ihren Platz. Wer jetzt noch
  herumläuft, ist verdächtig.

**Sicht.** Du siehst nur in den Raum, in dem du bist (und durch offene Türen und das Glas des
Chefbüros). Das Team sieht den Chef auf der Karte nur, solange ihn ein Teammitglied im Blick hat.

**Punkte und Karriere.** Rechts steht die Punkteliste aller Spieler im Büro (über alle Tage). Deine
Punkte zählen ausserdem auf deine Karriere ein, die auf dem Gerät gespeichert bleibt: vom
Praktikanten bis zum «Verwaltungsrat des Unfugs».

## Testen

```bash
# Ein Bot spielt allein einen schnellen Tag (60 s) gegen den Computer-Chef, ohne Grafik
godot --headless --path . -- --bot --solo --showtime=60

# Mehrspieler lokal: ein Server und zwei Bots (jeweils eigenes Terminal). Ab dem zweiten Tag ist
# einer der Bots der Chef; --rounds=3 spielt drei Tage.
godot --headless --path . -- --server --port=9090 --showtime=60
godot --headless --path . -- --bot --join=ws://localhost:9090 --rounds=3
# (ohne Code ist das Büro öffentlich: der Tag startet sofort; mit --code=TEST gibt es den Warteraum)

# Prüfen, ob der Computer-Chef einem Tipp nachgeht und feuert
godot --headless --path . -- --bot --solo --lazy --showtime=70

# Handy-Bedienung am Computer ausprobieren (Fenster im Hochformat), und der Selbsttest dazu:
# Er tippt und zieht wie ein Finger (nummeriert wie auf einem iPhone) und meldet, ob die Figur gehorcht
godot --path . --resolution 390x844 -- --touch
godot --path . --resolution 390x844 -- --touch --touchtest --nofire --shot=/tmp/day_touch.png --shotwait=13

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
| `scripts/game.gd` | Spielregeln und Netzwerk: Rollen, Doppelgänger, Streiche, Chaos, Petzen, Feuern, Punkte, Test-Bot |
| `scripts/actor.gd` | eine Figur, die der Server steuert (Kollege oder Mitspieler) |
| `scripts/npc.gd` | Verhalten der Kollegen: Tagesplan, laufen, sitzen, sehen, petzen; der Computer-Chef (nur auf dem Server) |
| `scripts/player.gd` | deine Figur: gehen, rennen, sitzen, tragen, Kamera |
| `scripts/touch.gd` | Bedienung mit den Fingern: Daumen-Stick, umsehen, Knöpfe (nur Handy/Tablet) |
| `scripts/guide.gd` | Markierungen nur für dich: dein Platz, Petzen, Ziel des Chefs |
| `scripts/blob.gd` | die Bohnen-Figur mit Animation und Accessoires |
| `scripts/look.gd` | der Look: Farben, Materialien, Umrisslinie, runde Formen, Schrift |
| `scripts/ui.gd` | Menü, Lobby, Anzeigen im Spiel, Minikarte, Rangliste |
| `scripts/sfx.gd` | Töne und Musik (im Code erzeugt) |
| `scripts/net.gd` | Startoptionen, Server starten, verbinden |
| `admin/index.html` | Admin-Seite (liest die Ereignisse vom Spielserver) |
| `server/` | Spielserver: systemd-Dienste, Caddy, `match.py` (Vermittler: welches Büro?) und `stats.py` (Ereignisse → SQLite, Admin-Seite) |
