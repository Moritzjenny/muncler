# Muncler Center – wer klaut, wer passt auf?

Ein lustiges Online-Spiel für 1 bis 8 Leute im Einkaufszentrum «Muncler Center». **Die Langfinger**
stecken heimlich Ware ein, mogeln an der Selbstbedienungskasse und bringen die Beute hinaus, getarnt als
ganz normale Kundschaft. **Die Aufpasser** in Zivil suchen unter lauter gleich aussehenden Figuren die
Diebe, ohne Unschuldige zu kontrollieren. Die Rollen wechseln jede Runde.

Gebaut mit **Godot 4.8** (GDScript). Figuren, Center, Töne und Musik entstehen komplett im Code.
Online: **https://muncler.ch** (läuft im Browser). «Online spielen» bringt dich ohne Warteraum ins
nächstbeste Center auf dem Spielserver, niemand muss hosten. Mit Freunden: «Privates Center eröffnen» und
den Link (`muncler.ch/?b=CODE`) weitergeben.

Zu zweit testen: muncler.ch in **zwei Browser-Fenstern** öffnen (nicht zwei Tabs im selben Fenster:
Tabs im Hintergrund werden vom Browser gebremst) und in beiden «Online spielen».

Frühere Fassungen: Git-Tags `v0.3-buero` (Büro, Team gegen Chef), `v0.2-jeder-fuer-sich` (Büro, jeder
für sich) und `v0.1-kochshow` (Kochshow).

## Spielen (lokal)

Godot öffnen → Projekt `muncler` → ▶️ (oder `F5`), oder im Terminal `godot --path .`.

| Taste | Was |
|---|---|
| WASD / Pfeile | gehen |
| Shift | rennen |
| Leertaste | springen |
| Maus / Mausrad | umschauen / Kamera näher oder weiter |
| E | Ware in den Korb, an der Kasse bezahlen, in der Kabine umziehen, sitzen/aufstehen |
| F halten | Langfinger: einstecken, an der Kasse mogeln, in der Kabine Etiketten entfernen, Petze ablenken · Aufpasser: Durchsage «Gratis-Glace!» |
| R halten | Aufpasser: Taschenkontrolle bei der Figur neben dir |
| C | Aufpasser: durch die Überwachungskameras schalten (gehen = zurück) |
| M | Ton aus/ein |
| Esc | Maus freigeben |

### Auf Handy und Tablet

Öffnet man muncler.ch auf einem Gerät mit Fingerbedienung, schaltet das Spiel von selbst um (im Hoch- und
im Querformat). Am Computer bleibt alles wie oben.

| Geste | Was |
|---|---|
| links unten ziehen | Daumen-Stick: gehen; weit hinausziehen: rennen |
| sonst ziehen | umsehen; mit zwei Fingern: Kamera näher oder weiter |
| Knopf BENUTZEN (antippen) | wie E |
| Knopf HALTEN (gedrückt halten) | wie F |
| Knopf KONTROLLE (nur Aufpasser) | wie R |
| Knopf HÜPFEN / KAMERA (Aufpasser) | springen / wie C |
| «Menü» neben der Uhr | Ton, Vollbild (wo der Browser es kann), zurück zum Hauptmenü |

Neben jedem Knopf steht, was er gerade tun würde.

## So läuft ein Einkaufstag (9:00–19:00, 5 Minuten)

**Rollen.** Ab zwei Spielern passt ein Mensch auf (ab sechs zwei), alle anderen sind Langfinger; die
Rolle wechselt jede Runde. Allein wechselt man ab: einmal Langfinger, einmal Aufpasser. Fehlende Spieler
ersetzt der Computer: Langfinger-Bots auf der Diebesseite, ohne menschlichen Aufpasser ein Detektiv in
Zivil. Immer dabei: Herr Brunner (Security in Uniform), Frau Meier (Kassenaufsicht) und viel brave
Kundschaft.

**Tarnung.** Jeder Langfinger sieht haargenau so aus wie eine echte Kundin oder ein echter Kunde. Die
Langfinger erkennen sich an grünen Namensschildern, die Aufpasser sehen nur lauter gleiche Figuren.

**Langfinger: Beute hinausbringen.** Ziel ist ein gemeinsamer Beute-Betrag (300 Fr., plus 600 pro Mensch
und 300 pro Bot). Was durch die Türen auf den Parkplatz kommt, zählt mit seinem Preis.
- **Einstecken** (F halten am Regal): geht schnell, aber die Tasche wird sichtbar voller. Grosses
  (Klopapier, Konsole) füllt sie schneller. Ein Fernseher passt gar nicht hinein.
- **In den Korb** (E) und an der **Selbstbedienungskasse** bezahlen (E) oder **mogeln** (F halten: das
  Teuerste wird nicht gescannt). Wer bezahlt, hat einen Kassenzettel als Tarnung (+20 % Beute).
  Frau Meier macht Stichproben: Bleib dann stehen, sonst bist du verdächtig.
- **Etiketten**: Teure Ware piepst am Ausgang. In einer Kabine (Umkleide in der Mode oder WC) entfernt
  man sie (F halten). Bei Alarm gehen die Türen kurz zu, und Herr Brunner rennt los.
- **Frech** (×1,5): einstecken, während ein Aufpasser in der Nähe ist.
- **Petzen**: Wer dich beim Einstecken sieht, rennt zu den Aufpassern. Lenk die Petze ab (F halten).
  Die Kameras filmen ebenfalls; die Aufnahme kommt ein paar Sekunden später bei den Aufpassern an.
- **Erwischt**: 100 Fr. Busse, die Ware ist weg, und du kommst nach 13 s mit neuem Aussehen zurück. Bis
  dahin schaust du durch die Kameras zu.

**Aufpasser: die Langfinger erwischen.**
- **Hinweise**: volle Taschen, Kassenzettel (über den Köpfen, nur für Aufpasser sichtbar: «Kassenzettel
  12 Fr.» bei einer randvollen Tasche voller Klopapier ist vielleicht harmlos), Steckbriefe der Petzen,
  Aufnahmen der Kameras, Alarm am Ausgang.
- **Taschenkontrolle** (R halten neben einer Figur): Unbezahlte Ware gefunden = erwischt (+150 Punkte und
  die halbe Beute). Unschuldig = **Fehlkontrolle**: «X war KEIN Dieb!», die Langfinger bekommen 100 Fr.
  Beute geschenkt. Drei Fehlkontrollen, und die Aufpasser sind gefeuert.
- **Kameras** (C): durch die Überwachungskameras schauen.
- **Durchsage** (F halten, alle 70 s): «Gratis-Glace beim Brunnen!» Die brave Kundschaft geht hin. Wer
  jetzt noch einkauft, ist verdächtig.

**Sieg.** Die Langfinger gewinnen, sobald die Beute das Ziel erreicht oder die Aufpasser dreimal
daneben lagen. Sonst gewinnen die Aufpasser bei Ladenschluss. Danach werden alle Langfinger enthüllt
(auch die Bots), es gibt Auszeichnungen (Meisterdieb·in, Dreistester Klau, Adlerauge, Peinlichste
Kontrolle …), und die nächste Runde beginnt mit neuen Rollen.

**Punkte und Karriere.** Langfinger bekommen den Wert ihrer Beute, Aufpasser Punkte fürs Erwischen
(Fehlkontrollen kosten). Rechts steht die Punkteliste aller Spieler im Center. Deine Punkte zählen
ausserdem auf deine Karriere ein, die auf dem Gerät gespeichert bleibt.

## Testen

```bash
# Ein Bot spielt allein einen schnellen Tag (60 s), ohne Grafik (--role=thief oder guard, --debug: Verlauf)
godot --headless --path . -- --bot --solo --showtime=60
godot --headless --path . -- --bot --solo --role=guard --rounds=1 --debug

# Mehrspieler lokal: ein Server und zwei Bots (jeweils eigenes Terminal). Einer der Bots passt auf;
# --rounds=3 spielt drei Tage.
godot --headless --path . -- --server --port=9090 --showtime=60
godot --headless --path . -- --bot --join=ws://localhost:9090 --rounds=3
# (ohne Code ist das Center öffentlich: der Tag startet sofort; mit --code=TEST gibt es den Warteraum)

# Balance: Wie viel schaffen die Langfinger-Bots, wenn der Aufpasser nichts tut?
godot --headless --path . -- --bot --solo --role=guard --lazy --rounds=1 --debug

# Handy-Bedienung am Computer ausprobieren (Fenster im Hochformat), und der Selbsttest dazu:
# Er tippt und zieht wie ein Finger (nummeriert wie auf einem iPhone) und meldet, ob die Figur gehorcht
godot --path . --resolution 390x844 -- --touch
godot --path . --resolution 390x844 -- --touch --touchtest --role=thief --shot=/tmp/day_touch.png --shotwait=14

# Bildschirmfotos: Menü, mitten im Tag ("day" im Namen; --at=x,z,Grad stellt die Figur hin),
# feste Kamera (--view=…), nur die 3D-Welt (--noui)
godot --path . -- --shot=/tmp/menu.png
godot --path . -- --shot=/tmp/day.png --at=-4,3,0
godot --path . -- --shot=/tmp/day_top.png --view=0,34,22,0,0,1 --noui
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
| `scripts/mall.gd` | das Center: Insel, Läden, Regale mit Ware, Kassen, Kabinen, Kameras, Türen, Wegnetz, Orte |
| `scripts/game.gd` | Spielregeln und Netzwerk: Rollen, Doppelgänger, Tasche, Kasse, Alarm, Petzen, Kontrolle, Beute, Punkte, Test-Bot |
| `scripts/actor.gd` | eine Figur, die der Server steuert (Kundschaft oder Mitspieler), mit Tasche und Korb |
| `scripts/npc.gd` | Verhalten der Computer-Figuren: Kundschaft, Langfinger-Bots, Aufsicht, Security, Detektiv (nur auf dem Server) |
| `scripts/player.gd` | deine Figur: gehen, rennen, sitzen, tragen, Kamera, Überwachungskameras |
| `scripts/touch.gd` | Bedienung mit den Fingern: Daumen-Stick, umsehen, Knöpfe (nur Handy/Tablet) |
| `scripts/guide.gd` | Markierungen nur für dich: Petzen (Langfinger), Ziel der Kontrolle (Aufpasser) |
| `scripts/blob.gd` | die Bohnen-Figur mit Animation und Accessoires |
| `scripts/look.gd` | der Look: Farben, Materialien, Umrisslinie, runde Formen, Schrift |
| `scripts/ui.gd` | Menü, Lobby, Anzeigen im Spiel, Minikarte, Rangliste |
| `scripts/sfx.gd` | Töne und Musik (im Code erzeugt) |
| `scripts/net.gd` | Startoptionen, Server starten, verbinden |
| `admin/index.html` | Admin-Seite (liest die Ereignisse vom Spielserver) |
| `server/` | Spielserver: systemd-Dienste, Caddy, `match.py` (Vermittler: welches Center?) und `stats.py` (Ereignisse → SQLite, Admin-Seite) |
