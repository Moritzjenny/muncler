# Abwicklung: verteilt die Flicken eines Spielmodells auf seine Kachel. Jeder Flicken bringt seine Abwicklung in Metern mit;
# hier bekommen alle dieselbe Dichte (mal «wichtig»), zu lange Bänder werden geteilt, dann wird dicht gepackt.
import numpy as np

RAND = 3      # so viele Bildpunkte bleiben um jede Insel frei (zwischen zwei Inseln also doppelt so viele)


class Luecken:
    """Packt Rechtecke dichter als das Dach: merkt sich alle freien Rechtecke (sie dürfen sich überlappen) und nimmt das knappste. Für Atlanten, die fast voll sind."""

    def __init__(self, b, h, wahl=0):
        self.frei, self.wahl = [(0, 0, b, h)], wahl

    def lege(self, b, h):
        """→ (x, y) oder None, wenn es nicht mehr passt."""
        gut = [(min(fb - b, fh - h), max(fb - b, fh - h), y, x) if self.wahl == 0 else (y + h, x, 0, 0) if self.wahl == 1 else (fb * fh - b * h, min(fb - b, fh - h), y, x) for x, y, fb, fh in self.frei if fb >= b and fh >= h]
        orte = [(x, y) for x, y, fb, fh in self.frei if fb >= b and fh >= h]
        if not gut:
            return None
        x, y = orte[gut.index(min(gut))]
        neu = []
        for fx, fy, fb, fh in self.frei:
            if x >= fx + fb or x + b <= fx or y >= fy + fh or y + h <= fy:
                neu.append((fx, fy, fb, fh))
                continue
            neu += [r for r in ((fx, fy, x - fx, fh), (x + b, fy, fx + fb - x - b, fh), (fx, fy, fb, y - fy), (fx, y + h, fb, fy + fh - y - h)) if r[2] > 0 and r[3] > 0]
        self.frei = [r for i, r in enumerate(neu) if not any(j != i and q[0] <= r[0] and q[1] <= r[1] and q[0] + q[2] >= r[0] + r[2] and q[1] + q[3] >= r[1] + r[3] and (q != r or j < i) for j, q in enumerate(neu))]
        return x, y


class Dach:
    """Packt Rechtecke von links unten her (Skyline): merkt sich nur die Linie, über der noch frei ist."""

    def __init__(self, b, h):
        self.b, self.h, self.linie = b, h, [(0, 0, b)]      # (x, y, breite)

    def _passt(self, i, b, h):
        x, _, _ = self.linie[i]
        if x + b > self.b:
            return None
        y, rest, j = 0, b, i
        while rest > 0:
            if j >= len(self.linie):
                return None
            y = max(y, self.linie[j][1])
            rest -= self.linie[j][2]
            j += 1
        return y if y + h <= self.h else None

    def lege(self, b, h):
        """→ (x, y) oder None, wenn es nicht mehr passt."""
        best = None
        for i in range(len(self.linie)):
            y = self._passt(i, b, h)
            if y is not None and (best is None or (y + h, self.linie[i][0]) < (best[1] + h, best[2])):
                best = (i, y, self.linie[i][0])
        if best is None:
            return None
        i, y, x = best
        neu, ende, rest = [(x, y + h, b)], x + b, []
        for (lx, ly, lb) in self.linie[i:]:
            if lx + lb <= ende:
                continue
            if lx < ende:
                rest.append((ende, ly, lx + lb - ende))
            else:
                rest.append((lx, ly, lb))
        self.linie = self.linie[:i] + neu + rest
        return x, y


def _teilen(t, grenze):
    """Teilt einen Flicken an einer Gitterlinie, solange seine Abwicklung länger als grenze (Meter, schon gewichtet) ist."""
    uv = t.UV
    b, h = np.ptp(uv[..., 0]) * t.wichtig, np.ptp(uv[..., 1]) * t.wichtig
    if max(b, h) <= grenze or t.art != 'wand':
        return [t]
    # entlang welcher Gitterachse läuft die lange Seite?
    lang = 0 if b >= h else 1
    spur = uv[:, 0, lang] if np.ptp(uv[:, 0, lang]) > np.ptp(uv[0, :, lang]) else None
    achse = 0 if spur is not None else 1
    n = t.P.shape[achse]
    if n < 3:
        return [t]
    werte = uv[:, 0, lang] if achse == 0 else uv[0, :, lang]
    m = int(np.argmin(np.abs(werte - (werte[0] + werte[-1]) / 2)))
    if achse == 0 and getattr(t, 'stufen', None):      # grobe Ringe haben nur jede vierte Ecke: dort schneiden
        m = int(round(m / 4)) * 4
    m = max(1, min(n - 2, m))
    aus = []
    for a, e in ((0, m + 1), (m, n)):
        s = (slice(a, e), slice(None)) if achse == 0 else (slice(None), slice(a, e))
        k = type(t)(t.P[s], t.N[s], t.UV[s])
        k.__dict__.update({q: v for q, v in t.__dict__.items() if q not in ('P', 'N', 'UV')})
        aus += _teilen(k, grenze)
    return aus


def verteilen(teile, kachel, dicht=False):
    """Legt die Flicken auf die Kachel (kachel Bildpunkte im Quadrat). dicht: füllt auch die Lücken neben grossen Flicken. → (Flicken, UV je Flicken von 0 bis 1, Dichte in Bildpunkten je Meter)"""
    flaeche = sum(max(np.ptp(t.UV[..., 0]), 1e-4) * max(np.ptp(t.UV[..., 1]), 1e-4) * t.wichtig ** 2 for t in teile)
    dichte = kachel * ((1.0 if dicht else 0.8) / flaeche) ** 0.5
    for versuch in range(60):
        liste = [k for t in teile for k in _teilen(t, 0.62 * kachel / dichte)]
        masse = []
        for t in liste:
            b, h = np.ptp(t.UV[..., 0]) * t.wichtig * dichte, np.ptp(t.UV[..., 1]) * t.wichtig * dichte
            masse.append((max(2.0, b), max(2.0, h)))
        reihe = sorted(range(len(liste)), key=lambda i: -max(masse[i]))
        dach, platz, gut = (Luecken if dicht else Dach)(kachel, kachel), {}, True
        for i in reihe:
            b, h = masse[i]
            quer = h > b      # alle liegend: so füllen sich die Reihen besser
            bb, hh = (h, b) if quer else (b, h)
            p = dach.lege(int(np.ceil(bb)) + 2 * RAND, int(np.ceil(hh)) + 2 * RAND)
            if p is None:
                gut = False
                break
            platz[i] = (p[0] + RAND, p[1] + RAND, quer)
        if gut:
            break
        dichte *= 0.98 if dicht else 0.95
    else:
        raise RuntimeError('Die Flicken passen nicht auf die Kachel.')
    uvs = []
    for i, t in enumerate(liste):
        x, y, quer = platz[i]
        u = (t.UV[..., 0] - t.UV[..., 0].min()) * t.wichtig * dichte
        v = (t.UV[..., 1] - t.UV[..., 1].min()) * t.wichtig * dichte
        # schmale Inseln mittig in ihre zwei Bildpunkte
        if quer:
            u, v = v, np.ptp(u) - u if np.ptp(u) > 0 else u
        uvs.append(np.stack([(x + u + (max(0, 2 - np.ptp(u)) / 2)) / kachel, (y + v + (max(0, 2 - np.ptp(v)) / 2)) / kachel], -1))
    return liste, uvs, dichte
