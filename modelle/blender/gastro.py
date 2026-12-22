# Grossküche und Kantine: Edelstahl, Kunststoff und Blech, für Raststätte, Mensa, Chilbi und Lagerhalle. Wie moebel.py steht alles fest in den Räumen:
# Rückseite an der Wand (z = 0), die Schauseite zeigt nach +z. Was mit farbton=1 gebaut ist, färbt der Raum ein.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import HELL, vorne
from zier import kurve, bogen, niete, schraube, schrift, ente as wappen, P2

SAMMLUNG = S = Sammlung('gastro')
CHROM = ('stahl', dict(rau=0.14, alt=0.25))
BLECH = lambda strich='x', rau=0.26: ('stahl', dict(strich=strich, rau=rau, alt=0.35))


def mit(b, stoff):
    return b.mit(stoff[0], **stoff[1])


def tafel(b, x0, y0, x1, y1, z, xs=(), ys=(), **k):
    """Eine senkrechte Fläche bei z, geteilt bei xs und ys: dort, wo der Raum sie streckt."""
    t = lambda a, c, l: [0, *[(w - a) / (c - a) for w in l], 1]
    return b.flaeche(lambda u, v: np.stack([x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, np.full(np.shape(u), z)], -1), t(x0, x1, xs), t(y0, y1, ys), fein=(4, 4), **k)


# ---------- Tische und Stühle ----------
@S.modell(kachel=416, aus=0.006, ao=0.08, offen=0.3)
def stuhl(b):
    """Der Schalenstuhl: Sitz und Lehne aus einem Stück Kunststoff auf verchromtem Rohr. Schaut nach +z, der Sitz bei y = 0.45, die Lehne endet bei 0.87. Die Schale färbt der Raum."""
    n = 60
    t = np.linspace(0, 1, 12)
    pz = kurve(t, [0.212, 0.196, 0.13, 0.03, -0.07, -0.142, -0.19, -0.214, -0.232, -0.25, -0.265, -0.28])
    py = kurve(t, [0.424, 0.441, 0.447, 0.441, 0.438, 0.448, 0.49, 0.56, 0.645, 0.735, 0.82, 0.872])
    bw = kurve(t, [0.15, 0.196, 0.212, 0.216, 0.211, 0.196, 0.178, 0.178, 0.19, 0.2, 0.19, 0.125])

    def schale(seite):
        def f(u, v):
            z, y, w = pz(v), py(v), bw(v)
            e = 1e-3
            a, c = np.clip(v - e, 0, 1), np.clip(v + e, 0, 1)
            tz, ty = pz(c) - pz(a), py(c) - py(a)
            l = np.sqrt(tz * tz + ty * ty)
            nz, ny = ty / l, -tz / l      # nach oben und vorne
            q = u * 2 - 1
            mulde = 0.02 * q * q * (0.35 + 0.65 * np.sin(np.clip(v, 0, 1) * math.pi))      # die Ränder stehen auf
            dick = 0.0 if seite > 0 else 0.016 * (1 - np.abs(q) ** 6) * np.clip(np.minimum(v, 1 - v) * 22, 0, 1)
            h = mulde - dick
            return np.stack([q * w, y + ny * h, z + nz * h], -1)
        return f
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.26)
    vs = [0, 0.05, 0.16, 0.32, 0.44, 0.53, 0.64, 0.8, 0.94, 1]
    b.flaeche(schale(1), [0, 0.2, 0.5, 0.8, 1], vs, fein=(24, n), wichtig=1.2)
    b.flaeche(schale(-1), [0, 0.5, 1], [0, 0.16, 0.44, 0.53, 0.64, 0.94, 1], fein=(24, n), wende=True, wichtig=0.6)
    if b.hoch:      # Griffloch oben in der Lehne, zwei Schrauben im Sitz
        b.mit('farbe', farbe=0x1b1614, rau=0.8)
        with b.lage():
            b.schieb(0, 0.8, -0.2535).drehX(P2 - 0.18)
            b.zug([('zu', 0.0), (0, 0.0, 's'), (0, 0.0048, 's'), ('zu', 0.0048)], Rechteck(0.052, 0.0125, 0.012, 8), nur='hoch')
        mit(b, CHROM)
        for x in (-0.1, 0.1):
            for z in (-0.06, 0.1):
                with b.bei(x, float(np.interp(z, [-0.07, 0.03, 0.13], [0.438, 0.441, 0.447])) + 0.0045, z):
                    b.dreh([(0.0095, -0.003, 's'), (0.0095, 0.0012, 'g'), (0.006, 0.0032, 'g'), (0, 0.0036)], 24, nur='hoch')
    mit(b, CHROM)
    for s in (-1, 1):      # je Seite ein gebogenes Rohr: vorne hoch, unter dem Sitz durch, hinten hinunter
        b.rohr([(s * 0.205, 0, 0.215), (s * 0.182, 0.39, 0.165), (s * 0.178, 0.418, 0.135), (s * 0.172, 0.418, -0.12), (s * 0.178, 0.39, -0.155), (s * 0.21, 0, -0.235)], 0.0115, 6, zu='keins')
        b.mit('gummi')
        for z, e in ((0.215, 0.205), (-0.235, 0.21)):
            with b.bei(s * e, 0, z):
                b.dreh([(0, 0), (0.015, 0, 's'), (0.0145, 0.026, 's')], 6, wichtig=0.4)
        mit(b, CHROM)
    for z in (0.1, -0.09):
        b.rohr([(-0.176, 0.418, z), (0.176, 0.418, z)], 0.0095, 5, zu='keins', wichtig=0.5)


@S.modell(kachel=288, aus=0.006, offen=0.2)
def tischfuss(b):
    """Der Trompetenfuss eines Tischs: 0.7 hoch, unten Halbmesser 0.27, oben ein Teller. Der Raum streckt ihn zwischen 0.2 und 0.6 (rand: [0.05, 0.2])."""
    mit(b, ('stahl', dict(rau=0.17, alt=0.45, strich='rund')))
    b.dreh([(0.27, 0, 's'), (0.274, 0.007, 'g'), (0.262, 0.017, 'g'), (0.17, 0.031, 'g'), (0.092, 0.052, 'g'), (0.052, 0.094, 'g'), (0.0415, 0.16, 'g'), (0.04, 0.2, 's'), (0.04, 0.6, 's'), (0.048, 0.628, 'g'), (0.066, 0.645, 's'), Grob(2), (0.13, 0.69, 's'), (0.13, 0.7, 's')], 18)
    b.mit('gummi')
    b.dreh([(0.272, 0.0005, 's'), (0.2765, 0.002, 'g'), (0.2765, 0.007, 'g'), (0.272, 0.009, 's')], 48, nur='hoch')


@S.modell(kachel=512, aus=0.006, offen=0.5)
def tischplatte(b):
    """Tischblatt mit Kunstharz und Chromband: 1.0 breit (x), 0.8 tief (y), 0.034 dick (nach +z schaut die Oberseite), unten bei y = 0. rand 0.1. Die Fläche färbt der Raum."""
    with vorne(b, 0.4):
        u = Rechteck(0.5, 0.4, 0.045, 3)
        b.mit('farbe', farbe=0x5a4632, rau=0.8)
        b.zug([('zu', 0), (-0.006, 0, 's')], u, wichtig=0.3)
        mit(b, CHROM)
        b.zug([(-0.006, 0, 's'), (0, 0.004, 'g'), (0, 0.027, 'g'), (-0.004, 0.0325, 's')], u, wichtig=0.8)
        for y in (0.0105, 0.0165, 0.0225):      # drei Rillen im Chromband
            b.zug([(-0.0005, y - 0.0012, 's'), (0.0016, y, 'g'), (-0.0005, y + 0.0012, 's')], Rechteck(0.5, 0.4, 0.045, 12), nur='hoch')
        b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.2)
        b.zug([(-0.004, 0.0325, 's'), (-0.0075, 0.034, 's')], u, wichtig=0.6)
        ex, ey = 0.4925, 0.3925
        # Mitte als eigene Fläche, geteilt am Rand: So bleibt das Muster beim Strecken gleichmässig
        b.zug([(-0.0075, 0.034, 's'), (-0.05, 0.034, 's'), ('zu', 0.034)], u, art='flach')
        if b.hoch:      # Gebrauch: ein paar Ringe von Gläsern, kaum zu sehen
            b.mit('kunststoff', farbe=0xd6d6d6, farbton=1, rau=0.34)
            z = np.random.default_rng(3)
            for _ in range(7):
                x, y, r = z.uniform(-0.38, 0.38), z.uniform(-0.28, 0.28), z.uniform(0.028, 0.04)
                with b.bei(x, 0.034, y):
                    b.dreh([(r, -0.001, 's'), (r - 0.0004, 0.00012, 's'), (r - 0.0022, 0.00012, 's'), (r - 0.0026, -0.001, 's')], 48, nur='hoch')


@S.modell(kachel=112, aus=0.004, offen=0.2)
def salz(b):
    """Salzstreuer aus Glas mit Stahlkappe, 0.1 hoch."""
    b.mit('farbe', farbe=0xf3f1ea, rau=0.12)
    b.dreh([(0, 0), (0.021, 0, 's'), (0.0245, 0.004, 'g'), (0.0245, 0.01, 's'), (0.0195, 0.066, 's')], 8)
    mit(b, CHROM)
    b.dreh([(0.0205, 0.064, 's'), (0.0215, 0.07, 'g'), (0.0205, 0.086, 'g'), (0.0125, 0.0965, 'g'), (0, 0.099)], 8)
    if b.hoch:
        b.mit('farbe', farbe=0xffffff, rau=0.7)
        b.dreh([(0.0252, 0.012, 's'), (0.0226, 0.04, 's')], 48, nur='hoch')
        b.mit('farbe', farbe=0x201c1a, rau=0.8)
        for i in range(7):
            w, r = i / 6 * TAU, 0.0 if i == 6 else 0.0075
            with b.bei(math.cos(w) * r, 0.0962 if i < 6 else 0.0985, math.sin(w) * r):
                b.kugel(0.0013, 10, 6, nur='hoch')


@S.modell(kachel=144, aus=0.005, offen=0.3)
def servietten(b):
    """Serviettenspender aus Chrom: 0.12 breit, 0.13 hoch, die Serviette schaut vorne und hinten heraus."""
    mit(b, ('stahl', dict(rau=0.12, alt=0.3)))
    b.zug([('zu', 0), Wechsel(wichtig=0.2), (0.006, 0, 's'), (0.006, 0.006, 'v'), (0, 0.012, 'n'), Wechsel(wichtig=1), (0, 0.112, 'g'), (-0.006, 0.124, 'g'), (-0.018, 0.13, 'g'), ('zu', 0.131)], Rechteck(0.06, 0.046, 0.012, 2))
    for s in (-1, 1):
        with b.lage():
            if s < 0:
                b.drehY(math.pi)
            if b.hoch:
                b.mit('farbe', farbe=0x24201d, rau=0.8)
                b.kasten(-0.043, 0.024, 0.044, 0.043, 0.104, 0.0464, 0.001, ecken=0.0, nur='hoch')
                mit(b, CHROM)
                with vorne(b, 0.064, 0.0455):
                    b.zug([(0.0025, 0, 's'), (0.0025, 0.0022, 'g'), (-0.0025, 0.0022, 'g'), (-0.0025, 0, 's')], Rechteck(0.044, 0.041, 0.006, 6), nur='hoch')
            b.mit('papier', farbe=0xfaf6ee, rau=0.85)
            b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.07, 0.036 + 0.056 * v, 0.0466 + 0.016 * np.sin(v * math.pi) * (0.55 + 0.45 * np.sin(u * math.pi))], -1), 2, 3, fein=(16, 16))


# ---------- Untergestelle ----------
@S.modell(kachel=144, aus=0.004, offen=0.25)
def rolle(b):
    """Lenkrolle mit Bremse unter Tischen und Wagen: 0.1 hoch, die Platte oben, das Rad läuft entlang von z."""
    mit(b, ('stahl', dict(rau=0.24, alt=0.5)))
    b.kasten(-0.026, 0.094, -0.026, 0.026, 0.1, 0.026, 0.001, ecken=0.004, seg=1, wichtig=0.5)
    b.dreh([(0.021, 0.094, 's'), (0.022, 0.086, 'g'), (0.016, 0.081, 's')], 8, wichtig=0.6)
    for s in (-1, 1):      # die Gabel
        with b.lage():
            b.schieb(s * 0.0165, 0, 0).drehZ(-P2 if s > 0 else P2)
            # In dieser Lage zeigt +y nach aussen, x nach unten (s > 0) oder oben
            q = 1 if s > 0 else -1
            umriss = [(-0.083 * q, -0.014), (-0.083 * q, 0.012), (-0.034 * q, 0.0), (-0.03 * q, -0.018), (-0.046 * q, -0.024)]
            b.zug([(0, 0, 's'), (0, 0.003, 's'), ('zu', 0.003)], Vieleck(umriss if q > 0 else umriss[::-1]))
    b.mit('gummi', farbe=0x1c1a1a)
    with b.lage():
        b.schieb(-0.012, 0.0405, -0.012).drehZ(-P2)
        b.dreh([(0, 0), Wechsel(wichtig=0.7), (0.026, 0, 's'), Wechsel(wichtig=1.1), (0.0365, 0.0, 'g'), (0.0405, 0.005, 'g'), (0.0405, 0.019, 'g'), (0.0365, 0.024, 'g'), (0.026, 0.024, 's'), Wechsel(wichtig=0.7), (0, 0.024)], 12)
        if b.hoch:
            b.mit('kunststoff', farbe=0x8c8a86, rau=0.4)
            for y in (-0.001, 0.0235):
                b.dreh([(0, y), (0.022, y, 's'), (0.022, y + 0.0015, 's'), (0, y + 0.0015)], 40, nur='hoch')
    mit(b, ('stahl', dict(rau=0.24, alt=0.5)))
    if b.hoch:
        with b.lage():
            b.schieb(-0.021, 0.0405, -0.012).drehZ(-P2)
            b.dreh([(0, 0), (0.0055, 0, 's'), (0.0055, 0.042, 's'), (0, 0.042)], 24, nur='hoch')
    b.mit('kunststoff', farbe=0xc4281e, rau=0.35)
    b.kasten(-0.011, 0.062, 0.012, 0.011, 0.068, 0.046, 0.002, wichtig=0.5)


@S.modell(kachel=160, aus=0.005, offen=0.3)
def stahlbein(b):
    """Tischbein aus Vierkantrohr: 1 m hoch, 0.05 stark, unten ein Stellfuss. rand 0.12."""
    mit(b, BLECH('y'))
    u = Rechteck(0.025, 0.025, 0.004, 1)
    b.zug([(0, 0.03, 's'), (0, 0.12, 's'), (0, 0.88, 's'), (0, 1.0, 's')], u)
    b.mit('gummi')
    b.dreh([(0, 0), (0.021, 0, 's'), (0.021, 0.008, 'g'), (0.012, 0.012, 's')], 8, wichtig=0.5)
    mit(b, CHROM)
    b.dreh([(0.012, 0.012, 's'), (0.012, 0.031, 's')], 6, wichtig=0.4)
    if b.hoch:
        with vorne(b, 0.965, 0.025):
            schraube(b, 0.006, 0.7, CHROM)


@S.modell(kachel=640, aus=0.008, offen=0.55)
def stahlplatte(b):
    """Arbeitsplatte oder Tablar aus Edelstahl: 1.0 breit (x), 0.8 tief (y), 0.045 dick, die Oberseite schaut nach +z, unten bei y = 0. rand 0.1. Gebürstet, rundum eine gerollte Kante, feine Schnittspuren."""
    with vorne(b, 0.4):
        mit(b, BLECH('x', 0.27))
        u = Rechteck(0.5, 0.4, 0.004, 1)
        b.zug([(0, 0, 's'), (0, 0.039, 'v'), (-0.006, 0.045, 'n')], u, wichtig=0.6, nur='spiel')
        b.zug([(0, 0, 's'), (0, 0.036, 'g'), (-0.003, 0.043, 'g'), (-0.0095, 0.0455, 'g'), (-0.02, 0.045, 's')], u, nur='hoch')
        t = lambda e, r: [0, r / (2 * e), 1 - r / (2 * e), 1]
        ex, ey = 0.494, 0.394
        b.flaeche(lambda x, y: np.stack([(x * 2 - 1) * ex, np.full(np.shape(x), 0.045), (1 - y * 2) * ey], -1), t(ex, 0.094), t(ey, 0.094), fein=(4, 4), wichtig=1.1)
        if b.hoch:      # Spuren von Messern und Töpfen
            z = np.random.default_rng(17)
            mit(b, ('stahl', dict(rau=0.4, alt=0.2)))
            for _ in range(46):
                x, y, w, l = z.uniform(-0.42, 0.42), z.uniform(-0.32, 0.32), z.normal(0, 0.5), z.uniform(0.02, 0.09)
                with b.lage():
                    b.schieb(x, 0.045, y).drehY(w)
                    b.kasten(-l, -0.0002, -0.0003, l, 0.00012, 0.0003, 0, nur='hoch')


@S.modell(kachel=224, aus=0.006, offen=0.5)
def aufkantung(b):
    """Der hochgezogene Rand einer Arbeitsplatte an der Wand: 1 m lang, 0.1 hoch, mit einem Wulst oben. rand 0.1."""
    mit(b, BLECH('x', 0.24))
    r = [(0.012, 0), (0.02, 0.004), (0.022, 0.014)]
    teile = [0, 0.1, 0.9, 1]
    lauf = lambda p: b.flaeche(lambda u, v: np.stack([u - 0.5, np.interp(v, np.linspace(0, 1, len(p)), [q[1] for q in p]), np.interp(v, np.linspace(0, 1, len(p)), [q[0] for q in p])], -1), teile, list(np.linspace(0, 1, len(p))), fein=(4, 4))
    lauf([(0.034, 0), (0.021, 0.01)]); lauf([(0.021, 0.01), (0.021, 0.084)])
    b.rohr([(-0.5, 0.091, 0.0135), (0.5, 0.091, 0.0135)], 0.0105, 8, zu='beide')


# ---------- Lüftung und Licht ----------
@S.modell(kachel=640, aus=0.012, offen=0.5)
def stahlhaube(b):
    """Abzugshaube einer Grossküche: 1.0 breit, an der Wand 0.46 hoch, 0.9 tief, vorne 0.15. Unten offen (die Filter hängt der Raum hinein). rand 0.15."""
    mit(b, BLECH('x', 0.24))
    xs = [0, 0.15, 0.85, 1]
    lauf = lambda a, c, ts=(0, 1), **k: b.flaeche(lambda u, v: np.stack([u - 0.5, a[1] + (c[1] - a[1]) * v, a[0] + (c[0] - a[0]) * v], -1), xs, list(ts), fein=(4, 6), **k)
    lauf((0.9, 0), (0.9, 0.15), wichtig=1.2); lauf((0.9, 0.15), (0.44, 0.46), wichtig=1.1); lauf((0.44, 0.46), (0, 0.46), wichtig=0.6)
    for s in (-1, 1):
        ob = lambda z: np.interp(z, [0, 0.44, 0.9], [0.46, 0.46, 0.15])
        f = (lambda u, v: np.stack([np.full(np.shape(u), 0.5), ob(0.9 * (1 - u)) * v, 0.9 * (1 - u)], -1)) if s > 0 else (lambda u, v: np.stack([np.full(np.shape(u), -0.5), ob(0.9 * u) * v, 0.9 * u], -1))
        b.flaeche(f, [0, 1 - 0.44 / 0.9, 1] if s > 0 else [0, 0.44 / 0.9, 1], 1, fein=(40, 4), wichtig=0.7)
    # der Rand unten, nach innen umgelegt
    b.zug([(0, 0, 's'), (-0.028, 0, 's'), (-0.028, 0.03, 's')], Rechteck(0.5, 0.45, 0, 1, 0, 0.45), wichtig=0.5)
    if b.hoch:
        for y in (0.012, 0.138):      # Wülste vorne
            b.rohr([(-0.499, y, 0.9), (0.499, y, 0.9)], 0.0035, 12, nur='hoch')
        d = np.array([0.44 - 0.9, 0.46 - 0.15]); d = d / np.linalg.norm(d)
        for x in (-0.47, 0.47):
            for t in np.linspace(0.05, 0.95, 9):
                p = np.array([0.9, 0.15]) + (np.array([0.44, 0.46]) - np.array([0.9, 0.15])) * t
                with b.lage():
                    b.schieb(x, p[1], p[0]).drehX(math.atan2(d[1], -d[0]) * 1.0 if False else math.atan2(0.46, 0.31))
                    niete(b, 0.0065, 0.5)
            for y in (0.04, 0.075, 0.11):
                with vorne(b, y, 0.9, x):
                    niete(b, 0.0055, 0.5)


@S.modell(kachel=288, aus=0.006, offen=0.4)
def fettfilter(b):
    """Ein Filter in der Haube, schaut nach unten: 0.5 × 0.5, die Lamellen laufen entlang von z, 0.02 dick, die Unterseite bei y = 0."""
    with b.lage():
        b.drehX(math.pi)
        mit(b, BLECH('z', 0.3))
        u = Rechteck(0.248, 0.248, 0.004, 1)
        b.zug([(0, -0.02, 's'), (0, 0, 's'), ('zu', 0)], u, nur='spiel')
        b.zug([(0, -0.02, 's'), (0, 0, 's', 0.001), (-0.022, 0, 's', 0.001), (-0.022, -0.012, 's')], u, nur='hoch')
        if b.hoch:
            for i in range(11):
                x = -0.2 + i * 0.04
                b.flaeche(lambda p, q, x=x: np.stack([x - 0.014 + 0.028 * p, -0.0135 + 0.012 * np.sin(p * math.pi) ** 0.7, 0.226 - 0.452 * q], -1), 1, 1, fein=(16, 2), nur='hoch')
            b.mit('farbe', farbe=0x1d1815, rau=0.75)
            b.kasten(-0.23, -0.0195, -0.23, 0.23, -0.015, 0.23, 0, nur='hoch')
            mit(b, CHROM)
            for z in (-0.12, 0.12):
                b.rohr([(-0.03, -0.004, z), (-0.03, 0.008, z), (0.03, 0.008, z), (0.03, -0.004, z)], 0.003, 12, nur='hoch')


@S.modell(kachel=256, aus=0.008, offen=0.5)
def luftkanal(b):
    """Lüftungskanal über der Haube: 0.6 breit, 0.5 tief, 1 m hoch, oben und unten ein Flansch. rand 0.1."""
    mit(b, BLECH('y', 0.32))
    u = Rechteck(0.3, 0.25, 0, 1, 0, 0.25)
    b.zug([(0.014, 0, 's'), (0.014, 0.022, 's'), (0, 0.022, 's'), (0, 0.1, 's'), (0, 0.9, 's'), (0, 0.978, 's'), (0.014, 0.978, 's'), (0.014, 1.0, 's')], u)
    if b.hoch:
        for x0, x1, z0, z1 in ((-0.3, 0.3, 0.5, 0.5),):      # Kreuzkantung: die Versteifung auf jedem Blech
            b.rohr([(x0, 0.03, z0), (x1, 0.97, z1)], 0.0022, 8, nur='hoch'); b.rohr([(x1, 0.03, z0), (x0, 0.97, z1)], 0.0022, 8, nur='hoch')
        for s in (-1, 1):
            b.rohr([(s * 0.3, 0.03, 0.02), (s * 0.3, 0.97, 0.48)], 0.0022, 8, nur='hoch'); b.rohr([(s * 0.3, 0.97, 0.02), (s * 0.3, 0.03, 0.48)], 0.0022, 8, nur='hoch')
        for x in (-0.24, -0.08, 0.08, 0.24):
            for y in (0.011, 0.989):
                with vorne(b, y, 0.514, x):
                    schraube(b, 0.005, x * 9, CHROM)


@S.modell(kachel=288, aus=0.008, offen=0.45)
def roehre(b):
    """Fassung einer Leuchtstoffröhre: 1.6 lang (x), hängt bei y = 0 an der Decke, 0.075 tief. Die Röhre (Halbmesser 0.019, bei y = −0.088, von −0.74 bis 0.74) leuchtet und kommt vom Raum. rand 0.12."""
    b.mit('email', farbe=0xf2eee4, rau=0.24, abrieb=0.0)
    xs = [0, 0.075, 0.925, 1]
    p = [(0.036, 0.0), (0.04, -0.036), (0.082, -0.062), (0.079, -0.066), (0.0, -0.05)]
    for s in (-1, 1):
        for a, c in zip(p, p[1:]):
            q = (c, a) if s > 0 else (a, c)
            b.flaeche(lambda u, v, q=q, s=s: np.stack([(u - 0.5) * 1.6, q[0][1] + (q[1][1] - q[0][1]) * v, s * (q[0][0] + (q[1][0] - q[0][0]) * v)], -1), xs, 1, fein=(4, 4), wichtig=0.7)
    for s in (-1, 1):      # Endkappen mit den Sockeln
        b.mit('kunststoff', farbe=0xe9e4d8, rau=0.4)
        b.kasten(min(s * 0.8, s * 0.812), -0.068, -0.084, max(s * 0.8, s * 0.812), 0.0, 0.084, 0.003, wichtig=0.8)
        b.kasten(min(s * 0.742, s * 0.768), -0.112, -0.016, max(s * 0.742, s * 0.768), -0.05, 0.016, 0.004)
        if b.hoch:
            mit(b, CHROM)
            for z in (-0.05, 0.05):
                with b.lage():
                    b.schieb(s * 0.812, -0.03, z).drehZ(-s * P2)
                    schraube(b, 0.005, z * 9, CHROM)


# ---------- An der Wand ----------
@S.modell(kachel=352, aus=0.01, offen=0.45)
def wandbrett(b):
    """Tablar aus Edelstahl an der Wand: 1.0 breit, 0.35 tief, die Oberseite bei y = 0, darunter zwei Stützen 0.25 nach innen versetzt. rand 0.3."""
    mit(b, BLECH('x', 0.25))
    xs = [0, 0.3, 0.7, 1]
    b.flaeche(lambda u, v: np.stack([u - 0.5, np.zeros(np.shape(u)), 0.35 * (1 - v)], -1), xs, 1, fein=(4, 4), wichtig=0.9)
    b.flaeche(lambda u, v: np.stack([u - 0.5, -0.03 + 0.03 * v, np.full(np.shape(u), 0.35)], -1), xs, 1, fein=(4, 4))
    b.flaeche(lambda u, v: np.stack([u - 0.5, np.full(np.shape(u), -0.03), 0.35 * v], -1), xs, 1, fein=(4, 4), wichtig=0.4)
    for s in (-1, 1):
        b.flaeche((lambda u, v: np.stack([np.full(np.shape(u), 0.5), -0.03 + 0.03 * v, 0.35 * (1 - u)], -1)) if s > 0 else (lambda u, v: np.stack([np.full(np.shape(u), -0.5), -0.03 + 0.03 * v, 0.35 * u], -1)), 1, 1, fein=(4, 4), wichtig=0.4)
    if b.hoch:
        b.rohr([(-0.5, -0.0165, 0.35), (0.5, -0.0165, 0.35)], 0.004, 12, nur='hoch')
    for x in (-0.33, 0.33):
        b.kasten(x - 0.016, -0.27, 0.0, x + 0.016, -0.03, 0.007, 0.001, wichtig=0.5)
        b.rohr([(x, -0.245, 0.006), (x, -0.035, 0.31)], 0.0095, 5, zu='keins')
        for y in (-0.255, -0.06):
            with vorne(b, y, 0.007, x):
                if b.hoch:
                    schraube(b, 0.006, x + y * 7, CHROM)
        mit(b, BLECH('x', 0.25))


@S.modell(kachel=352, aus=0.008, ao=0.05, offen=0.3)
def kellen(b):
    """Werkzeuge an der Stange: Schöpfkelle, Wender, Schaumkelle und Schwingbesen. Die Stange ist 0.9 lang, ihre Mitte im Ursprung, die Wand bei z = 0, die Werkzeuge hängen 0.42 hinunter."""
    mit(b, CHROM)
    b.rohr([(-0.45, 0, 0.045), (0.45, 0, 0.045)], 0.0085, 6)
    for x in (-0.36, 0.36):
        b.rohr([(x, 0, 0), (x, 0, 0.045)], 0.007, 5, zu='keins', wichtig=0.4)
        with vorne(b, 0, 0, x):
            b.dreh([(0.021, 0, 's'), (0.019, 0.005, 'g'), (0.008, 0.008, 's')], 8, wichtig=0.4)

    def stiel(x, unten, r=0.0055):
        b.mit(*CHROM[:1], **CHROM[1])
        b.rohr([(x, 0.0115, 0.036), (x, 0.018, 0.047), (x, 0.008, 0.0575), (x, -0.03, 0.0565), (x, unten, 0.0535)], [0.0035, 0.0035, 0.0035, r, r], 5, zu='keins')
        b.mit('kunststoff', farbe=0x23201e, rau=0.4)
        b.rohr([(x, -0.03, 0.0565), (x, -0.06, 0.056), (x, -0.125, 0.0555), (x, -0.15, 0.055)], [0.0065, 0.0092, 0.0092, 0.0065], 6, zu='beide')
        mit(b, CHROM)
    stiel(-0.26, -0.33)      # Schöpfkelle
    with b.lage():
        b.schieb(-0.26, -0.375, 0.05).drehX(P2 - 0.35)
        b.dreh([(0, -0.032), (0.034, -0.024, 'g'), (0.054, 0.0, 'g'), (0.058, 0.022, 's'), (0.0555, 0.022, 's'), (0.05, 0.0, 'g'), (0.03, -0.021, 'g'), (0, -0.028)], 12)
    stiel(-0.085, -0.3)      # Wender
    with vorne(b, -0.35, 0.052, -0.085):
        b.zug([('zu', -0.0014), (0, -0.0014, 's'), (0, 0.0014, 's'), ('zu', 0.0014)], Vieleck([(-0.05, 0.062), (0.05, 0.062), (0.042, -0.058), (-0.042, -0.058)][::-1]))
        if b.hoch:
            b.mit('farbe', farbe=0x2a2624, rau=0.8)
            for x in (-0.024, 0, 0.024):
                b.kasten(x - 0.004, 0.0012, -0.03, x + 0.004, 0.0018, 0.036, 0, nur='hoch')
    stiel(0.09, -0.31)      # Schaumkelle
    with vorne(b, -0.365, 0.05, 0.09):
        b.dreh([(0, -0.006), (0.04, -0.003, 'g'), (0.06, 0.004, 's'), (0.06, 0.0065, 's'), (0.04, 0.0, 'g'), (0, -0.003)], 14)
        if b.hoch:
            b.mit('farbe', farbe=0x2a2624, rau=0.8)
            for r, n in ((0.0, 1), (0.018, 6), (0.036, 12)):
                for i in range(n):
                    w = i / n * TAU
                    with b.bei(math.cos(w) * r, float(np.interp(r, [0, 0.04, 0.06], [-0.003, 0.0, 0.0065])) + 0.0002, math.sin(w) * r):
                        b.dreh([(0, 0), (0.0034, 0, 's'), (0.0034, 0.0004, 's'), (0, 0.0004)], 16, nur='hoch')
    stiel(0.27, -0.2)      # Schwingbesen
    for i in range(3):
        w = i / 3 * math.pi
        x = lambda q: 0.27 + math.cos(w) * q
        z = lambda q: 0.0535 + math.sin(w) * q
        b.rohr([(x(0.006), -0.19, z(0.006)), (x(0.03), -0.29, z(0.03)), (x(0.027), -0.35, z(0.027)), (x(0), -0.372, z(0)), (x(-0.027), -0.35, z(-0.027)), (x(-0.03), -0.29, z(-0.03)), (x(-0.006), -0.19, z(-0.006))], 0.0022, 3, zu='keins')


@S.modell(kachel=224, aus=0.006, offen=0.5)
def notausgang(b):
    """Das grüne Schild über der Tür: 0.6 × 0.2, 0.04 dick, die Mitte im Ursprung."""
    with vorne(b):
        b.mit('kunststoff', farbe=0x11793f, rau=0.3)
        b.zug([(0, 0, 's'), (0, 0.034, 'v'), (-0.006, 0.04, 'n'), ('zu', 0.04)], Rechteck(0.3, 0.1, 0.012, 1))
        if b.hoch:
            b.mit('farbe', farbe=0xf4fff2, rau=0.5)
            b.zug([(-0.009, 0.0398, 's'), (-0.009, 0.0404, 's'), (-0.013, 0.0404, 's'), (-0.013, 0.0398, 's')], Rechteck(0.3, 0.1, 0.012, 6), nur='hoch')
            p = lambda *q, r=0.0075: b.rohr([(x, 0.0402, -y) for x, y in q], r, 12, nur='hoch')
            # Männchen, das zur Tür rennt
            with b.bei(-0.118, 0.0402, -0.057):
                b.dreh([(0, 0), (0.0135, 0, 's'), (0.0135, 0.0006, 's'), (0, 0.0006)], 32, nur='hoch')
            p((-0.13, 0.036), (-0.148, -0.006), r=0.0105); p((-0.148, -0.006), (-0.118, -0.024), (-0.128, -0.062)); p((-0.15, -0.006), (-0.176, -0.036), (-0.21, -0.03)); p((-0.13, 0.034), (-0.1, 0.012), (-0.078, 0.02), r=0.006); p((-0.134, 0.034), (-0.168, 0.03), (-0.182, 0.004), r=0.006)
            b.kasten(-0.055, 0.0398, -0.066, 0.02, 0.0405, 0.066, 0, nur='hoch')
            b.mit('farbe', farbe=0x11793f, rau=0.5)
            b.kasten(-0.046, 0.0402, -0.057, 0.011, 0.0409, 0.066, 0, nur='hoch')
            b.mit('farbe', farbe=0xf4fff2, rau=0.5)
            p((0.07, 0.0), (0.2, 0.0), r=0.011); p((0.158, 0.043), (0.205, 0.0), (0.158, -0.043), r=0.011)


# ---------- Kühlen und lagern ----------
@S.modell(kachel=448, aus=0.008, offen=0.1)
def truhe(b):
    """Tiefkühltruhe: 0.96 breit (x), 0.8 tief (z = 0 bis 0.8), 0.86 hoch, die Griffstange schaut nach +z. Der Lack nach Wunsch."""
    b.mit('farbe', farbe=0x24201f, rau=0.7)
    b.zug([(-0.03, 0.0, 's'), (-0.03, 0.06, 's')], Rechteck(0.48, 0.4, 0.02, 1, 0, 0.4), wichtig=0.3)
    b.mit('lack', farbe=HELL, farbton=1, rau=0.16, abrieb=0.25)
    b.zug([(-0.012, 0.055, 's'), (0, 0.067, 'g'), (0, 0.755, 's')], Rechteck(0.48, 0.4, 0.045, 2, 0, 0.4), wichtig=0.9)
    b.mit('gummi', farbe=0x3a3836)
    b.zug([(-0.006, 0.752, 's'), (-0.006, 0.775, 's')], Rechteck(0.48, 0.4, 0.045, 2, 0, 0.4), wichtig=0.4)
    b.mit('lack', farbe=HELL, farbton=1, rau=0.14, abrieb=0.2)
    b.zug([(0.004, 0.774, 's'), (0.012, 0.782, 'g'), (0.012, 0.822, 'g'), (-0.004, 0.846, 'g'), (-0.05, 0.858, 'g'), ('zu', 0.862)], Rechteck(0.48, 0.4, 0.05, 2, 0, 0.4), wichtig=0.9)
    mit(b, CHROM)
    b.rohr(bogen([(-0.18, 0.8, 0.808), (-0.175, 0.802, 0.845), (-0.13, 0.803, 0.858), (0.13, 0.803, 0.858), (0.175, 0.802, 0.845), (0.18, 0.8, 0.808)], 9), 0.0115, 7, zu='keins')
    if b.hoch:
        for s in (-1, 1):
            with vorne(b, 0.8, 0.8115, s * 0.18):
                b.dreh([(0.022, 0, 's'), (0.02, 0.005, 'g'), (0.012, 0.007, 's')], 32, nur='hoch')
        with vorne(b, 0.42, 0.8, -0.27):      # Schneeflocke, in Blech geprägt
            mit(b, CHROM)
            for i in range(6):
                with b.lage():
                    b.drehY(i * math.pi / 3)
                    b.rohr([(0, 0, 0), (0.1, 0, 0)], 0.0042, 12, nur='hoch')
                    for q in (0.045, 0.072):
                        b.rohr([(q, 0, 0), (q + 0.024, 0, 0.022)], 0.0036, 12, nur='hoch'); b.rohr([(q, 0, 0), (q + 0.024, 0, -0.022)], 0.0036, 12, nur='hoch')
        b.mit('farbe', farbe=0x1d1a18, rau=0.8)
        for i in range(6):      # Lüftungsschlitze
            b.kasten(0.2, 0.125 + i * 0.026, 0.7995, 0.4, 0.136 + i * 0.026, 0.8008, 0, nur='hoch')
        with vorne(b, 0.34, 0.8, 0.36):
            mit(b, CHROM)
            b.dreh([(0.036, 0, 's'), (0.034, 0.006, 'g'), (0.028, 0.007, 's'), Wechsel('farbe', farbe=0xf6f2e6, rau=0.4), (0.028, 0.0045, 's'), (0, 0.0045)], 48, nur='hoch')
            b.mit('farbe', farbe=0xb3262d, rau=0.5)
            with b.lage():
                b.drehY(0.8)
                b.kasten(-0.0014, 0.0045, -0.024, 0.0014, 0.006, 0.004, 0, nur='hoch')


@S.modell(kachel=512, aus=0.008, offen=0.15)
def kuehlschrankstahl(b):
    """Der Kühlschrank einer Grossküche: 0.96 breit, 0.8 tief (z = 0 bis 0.8), 1.94 hoch, zwei Türen, Griffe links, oben die Anzeige."""
    mit(b, BLECH('y', 0.27))
    u = Rechteck(0.48, 0.385, 0.012, 1, 0, 0.385)
    b.zug([(0, 0.12, 's'), (0, 1.92, 'v'), (-0.012, 1.94, 'n'), Wechsel(wichtig=0.5), ('zu', 1.94)], u, wichtig=0.6)
    b.mit('farbe', farbe=0x211e1d, rau=0.75)
    b.zug([(-0.035, 0, 's'), (-0.035, 0.12, 's')], u, wichtig=0.25)
    for y0, y1 in ((0.16, 0.93), (0.96, 1.76)):
        with vorne(b, (y0 + y1) / 2, 0.77):
            b.mit('gummi')
            b.zug([(-0.008, 0, 's'), (-0.008, 0.01, 's')], Rechteck(0.462, (y1 - y0) / 2, 0.012, 1), wichtig=0.4)
            mit(b, BLECH('y', 0.23))
            b.zug([(0, 0.008, 's'), (0, 0.032, 'v'), (-0.008, 0.04, 'n'), ('zu', 0.04)], Rechteck(0.462, (y1 - y0) / 2, 0.012, 1))
            b.zug([(-0.03, 0.0398, 's'), (-0.032, 0.0418, 'g'), (-0.036, 0.0418, 'g'), (-0.038, 0.0398, 's')], Rechteck(0.462, (y1 - y0) / 2, 0.012, 6), nur='hoch')
        gy = 0.82 if y0 < 0.5 else 1.08
        mit(b, CHROM)
        a, c = (gy - 0.24, gy + 0.02) if y0 < 0.5 else (gy - 0.02, gy + 0.24)
        b.rohr([(-0.4, a, 0.808), (-0.4, a, 0.846), (-0.4, a + 0.02, 0.858), (-0.4, c - 0.02, 0.858), (-0.4, c, 0.846), (-0.4, c, 0.808)], 0.0115, 7, zu='keins')
        if b.hoch:
            for y in (a, c):
                with vorne(b, y, 0.809, -0.4):
                    b.dreh([(0.02, 0, 's'), (0.018, 0.004, 'g'), (0.011, 0.006, 's')], 32, nur='hoch')
    if b.hoch:
        with vorne(b, 1.845, 0.77):
            b.mit('farbe', farbe=0x181615, rau=0.25)
            b.zug([(0, 0, 's'), (0, 0.004, 's', 0.001), ('zu', 0.004)], Rechteck(0.16, 0.036, 0.01, 6), nur='hoch')
            b.mit('farbe', farbe=0x7ff0c0, rau=0.4)
            with b.bei(0.02, 0.0042, 0.02):
                b.drehX(-P2)
                schrift(b, '4 °C', 0.044, 0.0004)
        with vorne(b, 1.845, 0.77, -0.32):
            b.mass(0.1, 0.03, 0.1).drehX(-P2)
            wappen(b)
        b.mit('farbe', farbe=0x0f0e0d, rau=0.8)
        for i in range(5):
            b.kasten(-0.36, 0.03 + i * 0.017, 0.7345, 0.36, 0.038 + i * 0.017, 0.7362, 0, nur='hoch')


@S.modell(kachel=288, aus=0.006, offen=0.4)
def spind(b):
    """Garderobenschrank für Angestellte: 0.44 breit, 0.42 tief, 1.85 hoch. Der Lack nach Wunsch."""
    b.mit('lack', farbe=0xb8b8b8, farbton=1, rau=0.3, abrieb=0.2)
    b.zug([(0, 0.1, 's'), (0, 1.85, 's'), ('zu', 1.85)], Rechteck(0.22, 0.2, 0, 1, 0, 0.2), wichtig=0.5)
    mit(b, ('stahl', dict(rau=0.35, alt=0.4)))
    for x in (-0.195, 0.195):
        for z in (0.03, 0.37):
            b.kasten(x - 0.013, 0, z - 0.013, x + 0.013, 0.1, z + 0.013, 0, wichtig=0.2, ohne='uo')
    with vorne(b, 0.975, 0.4):
        b.mit('lack', farbe=HELL, farbton=1, rau=0.28, abrieb=0.35)
        b.zug([(0, 0, 's'), (0, 0.014, 'v'), (-0.004, 0.018, 'n'), ('zu', 0.018)], Rechteck(0.208, 0.863, 0.004, 1))
        if b.hoch:
            b.zug([(-0.03, 0.0178, 's'), (-0.034, 0.0215, 'g'), (-0.04, 0.0215, 'g'), (-0.044, 0.0178, 's')], Rechteck(0.208, 0.863, 0.004, 4), nur='hoch')
            b.mit('farbe', farbe=0x141211, rau=0.8)
            for m in (-0.67, 0.62):      # Lüftungsschlitze oben und unten
                for i in range(6):
                    b.kasten(-0.09, 0.0178, m + i * 0.022, 0.09, 0.0186, m + i * 0.022 + 0.0085, 0, nur='hoch')
            mit(b, CHROM)
            for i in range(6):
                for m in (-0.67, 0.62):
                    pass
            b.mit('papier', farbe=0xf4ecd6)
            b.kasten(-0.062, 0.0175, -0.43, 0.062, 0.0192, -0.385, 0, nur='hoch')
            b.mit('farbe', farbe=0x3a4a6a, rau=0.7)
            for i, l in enumerate((0.09, 0.06)):
                b.kasten(-0.05, 0.019, -0.419 + i * 0.016, -0.05 + l, 0.0196, -0.4145 + i * 0.016, 0, nur='hoch')
        mit(b, CHROM)
        with b.bei(0.165, 0.0178, 0.02):
            b.zug([(0, 0, 's'), (0, 0.006, 'v'), (-0.003, 0.009, 'n'), ('zu', 0.009)], Rechteck(0.013, 0.045, 0.006, 1), wichtig=0.5)
            if b.hoch:
                b.mit('farbe', farbe=0x181615, rau=0.7)
                b.kasten(-0.002, 0.0088, 0.006, 0.002, 0.0096, 0.022, 0, nur='hoch')


@S.modell(kachel=288, aus=0.006, offen=0.3)
def karton(b):
    """Zugeklebte Schachtel: 0.5 breit, 0.4 hoch, 0.5 tief, die Mitte der Unterseite im Ursprung. Vorne die Ente und zwei Pfeile, rechts eine Schneeflocke."""
    KART, DRUCK = 0xc0905a, 0x7a4a26
    b.mit('papier', farbe=KART, rau=0.85)
    b.zug([(-0.003, 0, 's'), (0, 0.006, 'g'), (0, 0.394, 'g'), (-0.004, 0.4, 's'), ('zu', 0.4)], Rechteck(0.25, 0.25, 0.004, 1))
    if b.hoch:
        b.mit('papier', farbe=0xa67a48, rau=0.9)
        b.kasten(-0.2505, 0.3995, -0.0012, 0.2505, 0.4004, 0.0012, 0, nur='hoch')
        b.mit('kunststoff', farbe=0xd9b884, rau=0.22)      # Klebeband, über die Kanten hinunter
        b.kasten(-0.2512, 0.4, -0.027, 0.2512, 0.4009, 0.027, 0, nur='hoch')
        for s in (-1, 1):
            b.kasten(min(s * 0.25, s * 0.2509), 0.31, -0.027, max(s * 0.25, s * 0.2509), 0.4009, 0.027, 0, nur='hoch')
        b.mit('farbe', farbe=DRUCK, rau=0.85)
        with b.bei(-0.07, 0.2, 0.25):
            b.mass(0.15, 0.15, 0.004)
            wappen(b)
        b.mit('farbe', farbe=DRUCK, rau=0.85)
        for x in (0.1, 0.165):
            with vorne(b, 0.22, 0.25, x):
                b.kasten(-0.006, 0, -0.01, 0.006, 0.0006, 0.045, 0, nur='hoch')
                b.zug([('zu', 0.0), (0, 0, 's'), (0, 0.0006, 's'), ('zu', 0.0006)], Vieleck([(-0.02, -0.01), (0.02, -0.01), (0, -0.045)][::-1]), nur='hoch')
        b.kasten(0.075, 0.15, 0.25, 0.19, 0.156, 0.2506, 0, nur='hoch')
        with b.lage():
            b.schieb(0.25, 0.2, 0).drehY(P2)
            with vorne(b):
                for i in range(6):
                    with b.lage():
                        b.drehY(i * math.pi / 3)
                        b.kasten(0, 0, -0.0045, 0.075, 0.0006, 0.0045, 0, nur='hoch')
                        for q in (0.03, 0.052):
                            for s in (-1, 1):
                                with b.lage():
                                    b.schieb(q, 0, 0).drehY(s * 0.8)
                                    b.kasten(0, 0, -0.0035, 0.022, 0.0006, 0.0035, 0, nur='hoch')


@S.modell(kachel=320, aus=0.012, offen=0.35)
def harass(b):
    """Getränkeharass aus Kunststoff: 0.6 breit, 0.3 hoch, 0.42 tief, oben offen. Die Farbe nach Wunsch."""
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.34)
    u = Rechteck(0.3, 0.21, 0.018, 1)
    b.zug([(0, 0, 's'), (0, 0.028, 's'), (-0.006, 0.032, 's'), (-0.006, 0.268, 's'), (0, 0.272, 's'), (0, 0.3, 's'), Wechsel(wichtig=0.7), (-0.02, 0.3, 's'), (-0.02, 0.05, 's'), ('zu', 0.05)], u, nur='spiel')
    b.zug([(0, 0, 's'), (0, 0.028, 's'), (-0.012, 0.031, 's'), (-0.012, 0.269, 's'), (0, 0.272, 's'), (0, 0.3, 's', 0.002), (-0.02, 0.3, 's', 0.002), (-0.02, 0.05, 's'), ('zu', 0.05)], u, nur='hoch')
    if b.hoch:
        for z in (-0.2045, 0.2045):      # senkrechte Rippen und das Schild
            for x in (-0.27, -0.21, -0.15, 0.15, 0.21, 0.27):
                b.kasten(x - 0.007, 0.029, z - 0.0055, x + 0.007, 0.271, z + 0.0055, 0.001, nur='hoch')
            b.kasten(-0.12, 0.06, z - 0.005, 0.12, 0.2, z + 0.005, 0.002, nur='hoch')
        for x in (-0.2945, 0.2945):
            for z in (-0.18, -0.1, 0.1, 0.18):
                b.kasten(x - 0.0055, 0.029, z - 0.007, x + 0.0055, 0.271, z + 0.007, 0.001, nur='hoch')
            b.kasten(x - 0.0055, 0.12, -0.08, x + 0.0055, 0.13, 0.08, 0.001, nur='hoch')
        b.mit('farbe', farbe=0x15100e, rau=0.9)
        for s in (-1, 1):      # Grifflöcher
            b.kasten(min(s * 0.286, s * 0.2915), 0.2, -0.062, max(s * 0.286, s * 0.2915), 0.245, 0.062, 0, nur='hoch')
        for s in (-1, 1):
            with b.lage():
                b.schieb(0, 0.13, s * 0.2095)
                if s < 0:
                    b.drehY(math.pi)
                b.mit('farbe', farbe=0xfbf4e2, rau=0.5)
                b.mass(0.17, 0.17, 0.006)
                wappen(b)


# ---------- Kleines ----------
@S.modell(kachel=192, aus=0.005, offen=0.4)
def gn(b):
    """Gastronormbehälter: 0.32 breit, 0.36 tief, 0.1 hoch, steht auf y = 0."""
    mit(b, BLECH('x', 0.24))
    u = Rechteck(0.16, 0.18, 0.03, 2)
    b.zug([('zu', 0), Wechsel(wichtig=0.6), (-0.028, 0, 'g'), (-0.018, 0.008, 'g'), (-0.012, 0.09, 's'), Wechsel(wichtig=1), (0, 0.094, 's'), (0, 0.1, 'g'), (-0.012, 0.1, 'g'), (-0.0165, 0.094, 'g'), (-0.022, 0.012, 'g'), (-0.034, 0.004, 'g'), ('zu', 0.003)], u)


@S.modell(kachel=320, aus=0.01, offen=0.25)
def abfalleimer(b):
    """Kübel mit Schwingdeckel: Halbmesser 0.22, 0.86 hoch, die Klappe schaut nach +z. Der Lack nach Wunsch."""
    b.mit('gummi')
    b.dreh([(0, 0), (0.205, 0, 's'), (0.215, 0.02, 's')], 16, wichtig=0.2)
    b.mit('lack', farbe=HELL, farbton=1, rau=0.2, abrieb=0.3)
    b.dreh([(0.212, 0.02, 's'), (0.22, 0.03, 'g'), (0.22, 0.6, 's')], 16)
    mit(b, ('stahl', dict(rau=0.2, alt=0.35, strich='rund')))
    b.dreh([(0.22, 0.598, 's'), (0.2275, 0.606, 'g'), (0.2275, 0.628, 'g'), (0.22, 0.636, 's'), (0.217, 0.66, 'g'), (0.196, 0.75, 'g'), (0.142, 0.824, 'g'), (0.07, 0.854, 'g'), (0, 0.862)], 16)
    if b.hoch:
        for y in (0.06, 0.56):
            b.dreh([(0.2198, y - 0.006, 's'), (0.224, y, 'g'), (0.2198, y + 0.006, 's')], 96, nur='hoch')
        with b.bei(0, 0.33, 0.2):
            mit(b, CHROM)
            b.mass(0.2, 0.2, 0.05)
            wappen(b, False, rund=0.0)
    # die Klappe
    f = lambda u, v: (lambda w, h: np.stack([np.sin(w) * np.interp(h, [0.655, 0.75, 0.8], [0.222, 0.2015, 0.172]), h, np.cos(w) * np.interp(h, [0.655, 0.75, 0.8], [0.222, 0.2015, 0.172])], -1))((u - 0.5) * 1.15, 0.662 + 0.128 * v)
    b.mit('kunststoff', farbe=0x211e1d, rau=0.35)
    b.flaeche(f, 4, 2, fein=(24, 12), wichtig=0.9)
    if b.hoch:
        b.mit('farbe', farbe=0xf3ecdc, rau=0.5)
        with b.lage():
            b.schieb(0, 0.712, 0.2125).drehX(-0.33)
            schrift(b, 'DANKE', 0.032, 0.001, rund=0.2125, breit=0.15)


@S.modell(kachel=256, aus=0.004, offen=0.5)
def fussmatte(b):
    """Gummimatte: 1.0 breit, 0.6 tief, liegt auf y = 0, 0.012 dick."""
    b.mit('gummi', farbe=0x24211f)
    u = Rechteck(0.5, 0.3, 0.02, 1)
    b.zug([(0, 0, 's'), (-0.006, 0.012, 's'), ('zu', 0.012)], u, nur='spiel')
    b.zug([(0, 0, 's'), (-0.006, 0.0115, 'g'), (-0.012, 0.0125, 'g'), (-0.03, 0.0125, 'g'), (-0.036, 0.008, 's'), ('zu', 0.008)], u, nur='hoch')
    if b.hoch:
        for i in range(35):
            x = -0.442 + i * 0.026
            b.rohr([(x, 0.0075, -0.255), (x, 0.0075, 0.255)], 0.0062, 10, nur='hoch')


@S.modell(kachel=352, aus=0.01, offen=0.5)
def heizkoerper(b):
    """Heizkörper mit Rippen: 0.8 breit, 0.6 hoch, 0.12 tief, unten bei y = 0. Der Lack nach Wunsch. Mehrere nebeneinander ergeben einen langen."""
    b.mit('lack', farbe=HELL, farbton=1, rau=0.24, abrieb=0.2)
    n = 10
    if not b.hoch:
        b.kasten(-0.4, 0.02, 0.028, 0.4, 0.58, 0.104, 0, ohne='')
    b.kasten(-0.4, 0.0, 0.02, 0.4, 0.05, 0.12, 0.012, ecken=0.0)
    b.kasten(-0.4, 0.55, 0.02, 0.4, 0.6, 0.12, 0.012, ecken=0.0)
    if b.hoch:
        for i in range(n):
            x = -0.4 + (i + 0.5) * 0.08
            for z in (0.048, 0.092):
                b.rohr([(x, 0.04, z), (x, 0.56, z)], 0.0165, 16, nur='hoch', breit=1.55)


@S.modell(kachel=320, aus=0.01, offen=0.5)
def profilrahmen(b):
    """Fenster- oder Türrahmen aus lackiertem Metall mit Gummidichtung: aussen 1 × 1 (Mitte im Ursprung), 0.09 breit, steht 0.07 vor und reicht 0.06 in die Öffnung hinein. rand 0.12. Der Lack nach Wunsch."""
    with vorne(b):
        b.mit('lack', farbe=HELL, farbton=1, rau=0.26, abrieb=0.25)
        u = Rechteck(0.5, 0.5)
        b.zug([(0, -0.06, 's'), (0, 0.06, 'v'), (-0.01, 0.07, 'n'), (-0.08, 0.07, 'n'), (-0.09, 0.06, 'v'), (-0.09, -0.06, 's')], u, nur='spiel')
        b.zug([(0, -0.06, 's'), (0, 0.058, 'g'), (-0.004, 0.067, 'g'), (-0.013, 0.07, 's'), (-0.05, 0.07, 's'), (-0.053, 0.0665, 's'), (-0.057, 0.0665, 's'), (-0.06, 0.07, 's'), (-0.078, 0.07, 's'), (-0.086, 0.067, 'g'), (-0.09, 0.058, 'g'), (-0.09, -0.06, 's')], u, nur='hoch')
        b.mit('gummi')
        b.zug([(-0.0895, -0.012, 's'), (-0.094, -0.006, 'g'), (-0.094, 0.006, 'g'), (-0.0895, 0.012, 's')], u, nur='hoch')


@S.modell(kachel=160, aus=0.006, offen=0.5)
def sprosse(b):
    """Pfosten im Fenster, passt zum profilrahmen: 1 m hoch, 0.08 breit, von z = −0.06 bis 0.06, unten bei y = 0. rand 0.1. Der Lack nach Wunsch."""
    b.mit('lack', farbe=HELL, farbton=1, rau=0.26, abrieb=0.25)
    u = Rechteck(0.04, 0.06)
    b.zug([(0, 0, 's'), (0, 0.1, 's'), (0, 0.9, 's'), (0, 1, 's')], Rechteck(0.04, 0.06, 0.008, 1), nur='spiel')
    b.zug([(0, 0, 's'), (0, 1, 's')], Rechteck(0.04, 0.06, 0.008, 1), nur='hoch')
    b.mit('gummi')
    for s in (-1, 1):
        b.rohr([(s * 0.04, 0.0, 0), (s * 0.04, 1.0, 0)], 0.006, 10, nur='hoch')
