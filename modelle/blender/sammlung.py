# Eine Sammlung von Modellen, die sich einen Atlas teilen: «dinge» (was es überall gibt) und eine je Ort (orte/).
class Sammlung:
    def __init__(self, name, guete=(86, 90, 82)):
        """guete: wie sorgfältig die drei Bilder verpackt werden (Farbe, Relief, Stoff; WebP 0…100)."""
        self.name, self.modelle, self.guete = name, {}, guete

    def modell(self, kachel=256, **wie):
        """Meldet eine Bauanleitung an: eine Funktion, die einen Bau (formen.py) füllt. kachel: Kantenlänge ihres Platzes im Atlas (Bildpunkte);
        was im Bild gross ist, bekommt mehr. aus: so weit vor dem Spielmodell beginnt der Strahl beim Backen. ao: Reichweite der Schatten in Fugen.
        offen: so viel Blick auf Rückseiten ist erlaubt (0…1), etwa bei Kettengliedern, die an den Enden offen sind.
        dicht: füllt auf der Kachel auch die Lücken neben grossen Flächen."""
        def anmelden(fn):
            self.modelle[fn.__name__] = (fn, dict(kachel=kachel, **wie))
            return fn
        return anmelden
