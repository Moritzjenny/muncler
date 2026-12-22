# Die losen Dinge des Spiels: Pfannen, Töpfe, Geräte, Geschirr und was an den Orten dazukommt.
# Jede Anleitung baut ihr Ding genau dort und so gross, wie es src/spiel/geraete.js, essen.js und orte/*/dinge.js erwarten.
from sammlung import Sammlung

SAMMLUNG = Sammlung('dinge')

from . import kueche, geschirr, geraete      # noqa: E402, F401
