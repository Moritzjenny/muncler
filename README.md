# Muncler – Live auf Sendung

Koop-Chaos für 1–4 Spieler (online, auch im Browser): Ihr seid wabbelige Fernsehköche in einer
Live-Kochshow. **Es zählt nur, was die TV-Kamera sieht.** Vor der Kamera wird elegant gekocht und
moderiert, dahinter brennt es, fliegen Zutaten und wird heimlich genascht.

Gebaut mit **Godot 4.8** (GDScript), Figuren und Studio komplett aus einfachen Formen im Code.

## Spielen (lokal)

1. Godot öffnen → Projekt `muncler` importieren/öffnen → oben rechts ▶️ (oder `F5`).
2. **Selber hosten** klicken. Du bist jetzt Server und Spieler zugleich.
3. Zweites Fenster zum Mitspielen: im Godot-Editor *Debug → Customize Run Instances…* → 2 Instanzen,
   oder im Terminal `godot --path .` und dort **Verbinden** (Adresse `ws://localhost:9080`).
4. Mitspieler im gleichen WLAN: Adresse `ws://<IP-deines-Macs>:9080` eingeben.

### Steuerung

| Taste | Was |
|---|---|
| WASD / Pfeile | laufen |
| Maus | umschauen (ins Bild klicken fängt die Maus, Esc gibt sie frei) |
| Leertaste | springen |
| E | Gegenstand nehmen / ablegen |
| F oder Klick | werfen · mit Feuerlöscher: halten zum Löschen |
| Q halten | heimlich naschen (nicht vor der Kamera!) |
| Enter | Chat |
| Mausrad | Kamera näher/weiter |

### So läuft eine Sendung (5 Minuten)

- **Rezept** oben links. Zutaten liegen **backstage** in den Regalen → in den **Topf** auf dem Herd
  bringen (ablegen oder reinwerfen).
- Fertiges Gericht auf die **Servierplatte** stellen, **während die Kamera hinschaut** → Applaus und Quote.
- Bleibt es zu lange auf dem Herd: **es brennt**. Feuerlöscher hängen an den Seitenwänden.
- Die TV-Kamera **schwenkt** alle 10–16 Sekunden (Herd · Moderation · Totale). Oben rechts siehst du
  das Live-Bild, auf dem Boden die rote Bildfläche.
- Jemand sollte auf dem roten **X moderieren**, wenn die Kamera dort ist, sonst sinkt die Quote.
- Im Bild schlecht: Feuer, Zeug am Boden, Naschen. Wer beim Naschen gefilmt wird: **ERTAPPT!**
- Am Ende: Sterne nach der durchschnittlichen Einschaltquote, dazu der Titel «Oberfresser».

## Server ohne Grafik

```bash
godot --headless --path . -- --server            # Port 9080
godot --headless --path . -- --server --port=9100
```

## Testen

```bash
# Server + zwei Testspieler, kurze Sendung (60 s); der Server schreibt alle Ereignisse ins Terminal
godot --headless --path . -- --server --showtime=60 &
godot --headless --path . -- --bot &
godot --headless --path . -- --bot &

# Bildschirmfoto machen (verbindet sich mit localhost, wartet 6 s, speichert, beendet)
godot --path . -- --shot=/tmp/bild.png
```

## Aufbau

```
main.tscn            Szene: Studio, Spieler, Gegenstände, Effekte, Spiellogik, Oberfläche
scripts/net.gd       Autoload: Server/Verbindung, Startoptionen
scripts/game.gd      Spiellogik und Netzwerk (Server rechnet, Clients zeigen an)
scripts/studio.gd    Studio bauen, TV-Kamera (Einstellungen, "im Bild?"-Prüfung)
scripts/player.gd    Spielfigur: eigene Steuerung + Kamera, fremde Figuren folgen dem Server
scripts/blob.gd      Aussehen der Wabbelfigur, Feder-Animationen, Hüte
scripts/item.gd      Gegenstand (Physik auf dem Server)
scripts/items.gd     Alle Gegenstände und Rezepte
scripts/fire.gd      Feuer-Effekt
scripts/look.gd      Farben, Comic-Materialien mit Umriss, Hilfsfunktionen
scripts/ui.gd        Menü, Lobby, HUD mit Live-Bild, Auswertung, Chat
docs/KONZEPT.md      Spielidee und Ausbaupläne
```

**Netzwerk:** WebSocket (funktioniert auch im Browser). Jeder steuert seine eigene Figur selbst,
der Server rechnet Gegenstände, Topf, Feuer, Kamera und Quote und schickt 20× pro Sekunde den Stand.
