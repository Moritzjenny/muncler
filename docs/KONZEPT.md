# Spielkonzept: Muncler – Live auf Sendung

## Die Idee in einem Satz

Eine Live-Kochshow im Fernsehen, bei der **nur zählt, was die Kamera sieht**: Vorne lächeln und
kochen, hinten brennt es.

## Warum es Spass macht

- **Klarer Gegensatz:** schön aussehen vs. Chaos. Das erzeugt von selbst lustige Momente.
- **Koop, weil man muss:** Einer moderiert vor der Kamera, andere holen Zutaten, einer löscht.
  Die Kamera schwenkt, also muss man sich zurufen: «Kamera kommt zum Herd!»
- **Heimlich naschen (der Muncler-Twist):** Alle sind hungrig. Naschen ist erlaubt, aber wer vor der
  Kamera erwischt wird, kostet das Team Quote. Am Ende gibt es den Titel «Oberfresser».
- **Wabbelige Figuren:** stolpern, werfen, fallen. Physik macht Pannen.

## Stand Prototyp (Version 0.1)

- Studio mit Set (Kochinsel, Herd, Servierplatte, Moderationsplatz), Backstage (Vorratsregale,
  Abfall, Feuerlöscher), TV-Kamera und Publikum
- 4 Rezepte (Tomatensuppe, Käsefondue, Fischknusperli, Rüeblitorte)
- Kamera mit 3 Einstellungen, Live-Bild im HUD, rote Bildfläche am Boden
- Einschaltquote: Moderation +, kochender Topf +, Gericht präsentiert ++; Feuer −, Unordnung −,
  beim Naschen erwischt −−
- Feuer (Anbrennen, Kurzschluss, breitet sich aus), Feuerlöscher
- Online für 1–4 Spieler, Lobby mit Chat, Auswertung mit Sternen

## Ideen für danach

**Mehr Pannen**
- Die Kulisse wackelt und muss festgehalten werden
- Eine Ratte rennt durchs Bild
- Ein Gast-Promi (Figur), der beim Probieren das Gesicht verzieht
- Der Strom fällt aus, die Kamera zeigt nur Rauschen
- Werbepause: 20 Sekunden Ruhe zum Aufräumen

**Mehr Koop**
- Schwere Dinge (Riesentopf, Hochzeitstorte) nur zu zweit tragbar
- Zutaten müssen erst geschnitten/gewaschen werden (Kette: holen → schneiden → Topf)
- Regieraum: ein Spieler sieht die Kamera-Planung und funkt durch

**Mehr Sendungen (Level)**
- Alphütte mit Fondue und Kühen
- Sushi-Bar auf einem schaukelnden Schiff
- Food-Truck auf dem Pass (fahrend!)
- Das schlechte Restaurant «Chez Muncler» als eigene Sendung

**Aussehen**
- Bessere Modelle (CC0 von Kenney, Quaternius, KayKit) einbauen
- Geräusche: Mampfen, Applaus, Feuer, Studio-Jingle
- Schamhut für Ertappte

## Technik und Betrieb (geplant)

- Spiel als Web-Export auf **muncler.ch** (Hostpoint)
- Spielserver (Godot ohne Grafik) auf einem kleinen VPS (z.B. Hetzner), erreichbar über
  `wss://play.muncler.ch` (Caddy als Vermittler mit automatischem Zertifikat)
- Automatisches Deployment bei jedem Push, wie bei sympto-ms
