# Muncler – man munkelt in Munkelbach

Ein lustiges Online-Dorf im Mittelalter, direkt im Browser: **https://muncler.ch**

Holz hacken, fischen, kochen, schmieden, auf dem Markt mit Händlern und echten Leuten handeln, und vor allem:
**munkeln**. Zettel am Anschlagbrett können stimmen oder frei erfunden sein, und beides kann sich lohnen. Wer
beim Lügen erwischt wird, steht am Pranger und bekommt Tomaten ab. Alle spielen im selben Dorf, der Besitz
bleibt gespeichert. Keine Anmeldung, keine Installation, auch auf dem Handy.

Gebaut mit **Godot 4.8** (GDScript). Modelle, Texturen, Töne und Musik entstehen im Code.

## Weiterlesen

| Datei | Inhalt |
|---|---|
| [AGENTS.md](AGENTS.md) | Einstieg für alle, die daran arbeiten: Aufbau, Befehle, Stolpersteine |
| [docs/KONZEPT.md](docs/KONZEPT.md) | Idee, Absichten hinter den Regeln, offene Fragen |
| [docs/SPIELREGELN.md](docs/SPIELREGELN.md) | Steuerung und alle Regeln mit Zahlen |
| [docs/STAND.md](docs/STAND.md) | was fertig ist und was als Nächstes kommt |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Server und Webseite |

## Lokal starten

Godot öffnen → Projekt `muncler` → ▶️ (oder `F5`), oder im Terminal `godot --path .`. «Ins Dorf» verbindet mit
dem echten Server, «Allein üben» läuft ohne Internet.

Das Dorf anschauen und umbauen: im Editor `dorf/dorf.tscn` öffnen (vorher den Hinweis zu `aufbau.gd` in
`AGENTS.md` lesen).

## Veröffentlichen

```bash
./scripts/deploy-server.sh                       # Spielserver aktualisieren und neu starten
./scripts/build-web.sh && ./scripts/deploy.sh    # Webseite bauen und hochladen
```
