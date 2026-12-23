# Schreibschrift aus eigener Feder, Zierstriche und Gravuren. Jeder Buchstabe besteht aus Mittellinien; wie breit ein Strich ist, sagt seine Richtung,
# wie bei einer Spitzfeder: hinunter dick, hinauf eine Haarlinie. Ein Strich ist ein Paar (Punkte, Breiten) in der Ebene. Daraus wird entweder erhabenes Gold (auftragen)
# oder eine Rille in poliertem Metall (gravieren), auch rund um eine Glocke (Mantel). Alles gibt es nur im Hochmodell: Im Spiel steckt es im Relief.
import copy
import math

import numpy as np

from formen import Flicken, _laenge, einheit, hermite


def _i(x, oben=1.0, aus=0.62):
    """Der Grundstrich: hinunter, unten rund, als Haarlinie hinaus zum nächsten Buchstaben."""
    return [(x, oben), ((x, oben - 0.2), (x, 0.55), (x, 0.36)), ((x, 0.12), (x + 0.08, 0.0), (x + 0.2, 0.0)), ((x + 0.36, 0.0), (x + aus - 0.12, 0.26), (x + aus, 0.52))]


# Je Zeichen: seine Breite und die Züge (Anfang, dann je Bogen zwei Griffe und das Ende). Aufrecht, die Mittelhöhe ist 1, Grossbuchstaben sind 2.3 hoch
ZEICHEN = {
    'a': (0.98, [[(0.60, 0.80), ((0.56, 0.93), (0.47, 1.0), (0.36, 1.0)), ((0.15, 1.0), (0.0, 0.72), (0.0, 0.42)), ((0.0, 0.16), (0.09, 0.0), (0.22, 0.0)), ((0.38, 0.0), (0.54, 0.26), (0.60, 0.62)), ((0.61, 0.74), (0.62, 0.86), (0.62, 0.98))], _i(0.62)]),
    'e': (0.5, [[(-0.02, 0.42), ((0.2, 0.44), (0.42, 0.62), (0.42, 0.82)), ((0.42, 0.93), (0.37, 1.0), (0.29, 1.0)), ((0.12, 1.0), (0.0, 0.7), (0.0, 0.4)), ((0.0, 0.14), (0.1, 0.0), (0.25, 0.0)), ((0.42, 0.0), (0.54, 0.24), (0.62, 0.52))]]),
    'i': (0.42, [_i(0.0), [(0.06, 1.56), ((0.062, 1.54), (0.066, 1.50), (0.068, 1.48))]]),
    'n': (1.08, [[(-0.2, 0.52), ((-0.12, 0.78), (0.0, 1.0), (0.09, 1.0)), ((0.17, 1.0), (0.18, 0.9), (0.18, 0.74)), ((0.18, 0.5), (0.18, 0.2), (0.18, 0.02))],
                 [(0.18, 0.02), ((0.22, 0.5), (0.38, 1.0), (0.56, 1.0)), ((0.68, 1.0), (0.7, 0.86), (0.7, 0.72)), ((0.7, 0.56), (0.7, 0.44), (0.7, 0.36)), ((0.7, 0.12), (0.78, 0.0), (0.9, 0.0)), ((1.06, 0.0), (1.2, 0.26), (1.32, 0.52))]]),
    's': (0.62, [[(-0.2, 0.52), ((-0.05, 0.78), (0.08, 0.98), (0.16, 1.16)), ((0.17, 0.98), (0.2, 0.86), (0.28, 0.7)), ((0.37, 0.52), (0.42, 0.4), (0.4, 0.26)), ((0.38, 0.1), (0.27, 0.0), (0.14, 0.0)), ((0.04, 0.0), (-0.03, 0.05), (-0.04, 0.13))], [(0.14, 0.0), ((0.42, 0.0), (0.68, 0.26), (0.82, 0.52))]]),
    't': (0.42, [_i(0.0, 1.72), [(-0.26, 1.0), ((-0.1, 1.06), (0.16, 0.98), (0.36, 1.08))]]),
    'u': (1.0, [[(0.0, 1.0), ((0.0, 0.8), (0.0, 0.55), (0.0, 0.36)), ((0.0, 0.12), (0.08, 0.0), (0.2, 0.0)), ((0.38, 0.0), (0.56, 0.36), (0.62, 0.98))], _i(0.62)]),
    'C': (1.42, [[(0.86, 1.62), ((0.84, 1.5), (0.95, 1.44), (1.06, 1.5)), ((1.22, 1.6), (1.32, 1.86), (1.24, 2.08)), ((1.16, 2.26), (1.0, 2.32), (0.84, 2.3)), ((0.4, 2.24), (0.0, 1.62), (0.0, 0.92)), ((0.0, 0.36), (0.26, 0.0), (0.66, 0.0)), ((0.98, 0.0), (1.24, 0.22), (1.42, 0.52))]]),
    'H': (1.86, [[(-0.42, 1.42), ((-0.5, 1.5), (-0.5, 1.68), (-0.4, 1.84)), ((-0.24, 2.1), (0.02, 2.3), (0.24, 2.3)), ((0.44, 2.3), (0.46, 2.1), (0.42, 1.8)), ((0.36, 1.36), (0.34, 1.0), (0.26, 0.6)), ((0.18, 0.2), (0.0, 0.0), (-0.24, 0.0)), ((-0.44, 0.0), (-0.56, 0.12), (-0.56, 0.28)), ((-0.56, 0.4), (-0.48, 0.48), (-0.38, 0.46))],
                 [(1.62, 2.26), ((1.5, 2.36), (1.36, 2.26), (1.32, 2.06)), ((1.24, 1.6), (1.2, 0.9), (1.18, 0.42)), ((1.18, 0.14), (1.26, 0.0), (1.4, 0.0)), ((1.56, 0.0), (1.72, 0.24), (1.82, 0.52))], [(0.08, 0.98), ((0.24, 1.22), (0.46, 1.2), (0.7, 1.12)), ((0.94, 1.04), (1.16, 1.06), (1.38, 1.26))]]),
    'M': (2.6, [[(-0.30, 0.62), ((-0.40, 0.50), (-0.66, 0.52), (-0.70, 0.30)), ((-0.72, 0.10), (-0.52, -0.02), (-0.34, 0.0)), ((0.06, 0.04), (0.30, 0.86), (0.58, 2.34))], [(0.50, 2.20), ((0.60, 2.44), (0.74, 2.36), (0.76, 2.10)), ((0.80, 1.5), (0.80, 0.7), (0.86, 0.02))],
                [(0.86, 0.02), ((1.06, 0.8), (1.42, 1.8), (1.86, 2.34))], [(1.86, 2.34), ((1.80, 1.8), (1.74, 0.9), (1.74, 0.46)), ((1.74, 0.14), (1.88, 0.0), (2.06, 0.0)), ((2.36, 0.0), (2.58, 0.24), (2.54, 0.48)), ((2.50, 0.68), (2.26, 0.66), (2.26, 0.48))]]),
}


def zug(stuecke, schritt=0.03):
    """Bezierbogen → gleichmässig verteilte Punkte."""
    p = [np.array(stuecke[0], float)]
    for griffe in stuecke[1:]:
        s, (a, b, c) = p[-1], (np.array(q, float) for q in griffe)
        p += [(1 - t) ** 3 * s + 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3 * c for t in np.linspace(0, 1, 25)[1:]]
    p = np.array(p)
    l = _laenge(p)
    t = np.linspace(0, l[-1], max(3, int(l[-1] / schritt)) + 1)
    return np.stack([np.interp(t, l, p[:, i]) for i in (0, 1)], 1)


def feder(p, haar, dick, glatt=6):
    """Wie breit der Strich an jedem Punkt ist: hinunter dick, sonst eine Haarlinie, dazwischen weich."""
    d = einheit(np.gradient(p, axis=0))
    ab = np.clip((-d[:, 1] - 0.12) / 0.75, 0, 1)
    k = np.hanning(2 * glatt + 3)[1:-1]
    ab = np.convolve(np.pad(ab * ab * (3 - 2 * ab), glatt, mode='edge'), k / k.sum(), 'valid')
    return haar + (dick - haar) * ab


def schreibe(text, breit=None, hoch=None, schraeg=0.42, sperr=0.06, haar=0.05, dick=0.17):
    """Ein Wort in Schreibschrift, mittig um den Ursprung, höchstens so breit und so hoch (Meter). → Liste von Strichen"""
    aus, x = [], 0.0
    for z in text:
        if z == ' ':
            x += 0.7
            continue
        weit, zuege = ZEICHEN[z]
        for s in zuege:
            p = zug(s) + [x, 0]
            p[:, 0] += p[:, 1] * schraeg
            aus.append((p, feder(p, haar, dick)))
        x += weit + sperr
    alle = np.concatenate([p for p, _ in aus])
    m, g = (alle.min(0) + alle.max(0)) / 2, np.ptp(alle, 0)
    f = min(breit / g[0] if breit else 1e9, hoch / g[1] if hoch else 1e9)
    return [((p - m) * f, w * f) for p, w in aus]


def kranz(r, n=10, offen=0.34):
    """Ein Lorbeerkranz um den Ursprung, oben offen. r: Halbmesser der Zweige. → (Stiele, Blätter)"""
    stiele, blaetter = [], []
    for k in (-1, 1):
        w = np.linspace(-math.pi / 2 - 0.12, math.pi / 2 - offen, 60)
        stiele.append((np.stack([k * r * np.cos(w), r * np.sin(w)], 1), np.interp(np.arange(60), [0, 50, 59], [0.036, 0.024, 0.012]) * r))
        for i in range(n):
            t = i / (n - 1)
            a = -math.pi / 2 + 0.2 + t * (math.pi - offen - 0.26)
            for s in (-1, 1):
                q = r * np.array([k * math.cos(a + 0.05 * s), math.sin(a + 0.05 * s)])
                laengs, quer = np.array([-k * math.sin(a), math.cos(a)]), np.array([k * math.cos(a), math.sin(a)]) * s
                l, u = r * (0.3 - 0.07 * t), np.linspace(0, 1, 18)[:, None]
                blaetter.append((q + laengs * l * u * 0.86 + quer * l * (0.62 * u - 0.24 * u * u), l * 0.4 * np.sin(np.pi * u[:, 0] ** 0.8) ** 0.85 + 1e-5))
    return stiele, blaetter


def ebene(x, y):
    """Die Zeichenfläche schaut nach +z. → Ort, Normale, Richtung von x und von y"""
    n = np.zeros(x.shape + (3,))
    e, f, m = n.copy(), n.copy(), n.copy()
    e[..., 0] = f[..., 1] = m[..., 2] = 1
    return np.stack([x, y, 0 * x], -1), m, e, f


class Mantel:
    """Die Aussenhaut eines Drehkörpers als Zeichenfläche: x läuft nach rechts um die Achse, y dem Profil entlang hinauf (Meter, ab seinem ersten Punkt).
    profil und seg wie beim Drehkörper: Auch im Hochmodell ist er ein Vieleck, und die Striche sollen auf seinen Flächen liegen. w: Dort liegt x = 0 (0 = vorne)."""

    def __init__(self, profil, seg, w=0.0):
        A = np.array([p[:2] for p in profil], float)
        t = einheit(np.diff(A, axis=0))
        t = np.concatenate([t[:1], einheit(t[:-1] + t[1:]), t[-1:]])
        self.D = hermite(A, t, t)[0]
        d = einheit(np.gradient(self.D, axis=0))
        self.seg, self.l, self.d, self.lang, self.w = seg, _laenge(self.D), d, _laenge(self.D)[-1], w

    def um(self, w):
        """Dieselbe Fläche, die Zeichnung sitzt beim Winkel w. Weit weg von x = 0 verzieht sich ein Bild: Was sich rundherum wiederholt, zeichnet man darum immer in der Mitte."""
        k = copy.copy(self)
        k.w = w
        return k

    def weit(self, y):
        """Halbmesser an der Stelle y des Profils."""
        return np.interp(y, self.l, self.D[:, 0])

    def hoehe(self, y):
        """Der Weg am Profil, bei dem die Höhe y (Meter über Boden) erreicht ist."""
        return float(np.interp(y, self.D[:, 1], self.l))

    def __call__(self, x, y):
        r, h, tr, th = (np.interp(y, self.l, q) for q in (self.D[:, 0], self.D[:, 1], self.d[:, 0], self.d[:, 1]))
        quer, w, k = x / r, x / r + self.w, math.pi / self.seg
        r = r * math.cos(k) / np.cos(np.mod(w - math.pi / 2, 2 * k) - k)
        s, c = np.sin(w), np.cos(w)
        rechts = np.stack([c, 0 * c, -s], -1)
        return np.stack([r * s, h, r * c], -1), np.stack([th * s, -tr, th * c], -1), rechts, np.stack([tr * s, th, tr * c], -1) - rechts * (quer * tr)[..., None]


def _enden(p, w):
    """Runde Enden: ein paar Ringe mehr, die als Halbkreis zulaufen."""
    d = einheit(np.array([p[0] - p[1], p[-1] - p[-2]]))
    a = np.radians([25, 50, 70, 85])
    vorne = [(p[0] + d[0] * w[0] / 2 * math.sin(q), w[0] * math.cos(q)) for q in a[::-1]]
    hinten = [(p[-1] + d[1] * w[-1] / 2 * math.sin(q), w[-1] * math.cos(q)) for q in a]
    return np.concatenate([[q[0] for q in vorne], p, [q[0] for q in hinten]]), np.concatenate([[q[1] for q in vorne], w, [q[1] for q in hinten]])


def strich(b, flaeche, p, w, art='rund', hoch=0.0006, kipp=0.8, lupf=0.00006, rund=True):
    """Ein Strich mit den Breiten w durch die Punkte p, auf einer Zeichenfläche (ebene oder ein Mantel). Nur im Relief.
    'rund': erhaben wie aufgetragenes Gold, in der Mitte hoch. 'kerbe': eine Rille, die Normalen kippen zur Mitte. 'blatt': ein Grat in der Mitte, die Hälften fallen nach aussen ab."""
    if not b.hoch:
        return b
    p, w = _enden(np.asarray(p, float), np.asarray(w, float)) if rund else (np.asarray(p, float), np.asarray(w, float))
    d = einheit(np.gradient(p, axis=0))
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    s = np.sin(np.linspace(-math.pi / 2, math.pi / 2, 9))
    P, N, E, F = flaeche(*np.moveaxis(p[:, None] + n[:, None] * s[None, :, None] * w[:, None, None] / 2, -1, 0))
    q = einheit(np.cross(N, E * d[:, None, :1] + F * d[:, None, 1:]))      # quer zum Strich, auf der Fläche
    c = np.sqrt(np.maximum(0, 1 - s * s))[None, :, None]
    if art == 'rund':
        h = np.minimum(hoch, 0.8 * w / 2)[:, None, None]
        a = np.maximum(w / 2, 1e-7)[:, None, None]
        P, N = P + N * (h * c + lupf), einheit(N * np.maximum(c, 0.05) / h + q * s[None, :, None] / a)
    else:
        neig = np.tanh(3.5 * s)[None, :, None] * kipp * (-1 if art == 'kerbe' else 1)
        P, N = P + N * lupf, einheit(N + q * neig)
    return b._dazu(Flicken(P, N))


def auftragen(b, striche, flaeche=ebene, hoch=0.0006, **k):
    for i, (p, w) in enumerate(striche):
        strich(b, flaeche, p, w, 'rund', hoch, lupf=0.00004 + i * 0.000002, **k)
    return b


def gravieren(b, striche, flaeche=ebene, art='kerbe', kipp=0.8, ab=0.00006, **k):
    """ab: so hoch über der Fläche liegt der erste Strich (Meter), jeder weitere ein wenig höher: So weiss der Strahl beim Backen, welcher oben ist."""
    for i, (p, w) in enumerate(striche):
        strich(b, flaeche, p, w, art, kipp=kipp, lupf=ab + i * 0.000002, **k)
    return b
