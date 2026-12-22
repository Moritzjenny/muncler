# Mensa: was es nur hier gibt. Masse wie in src/spiel/geraete.js (gnSchale, sackBild) und src/spiel/orte/mensa/buehne.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from zier import schrift, schild, ente, niete, P2

SAMMLUNG = S = Sammlung('mensa')
CHROM = dict(rau=0.24, alt=0.5, farbe=0xc4beb4)


@S.modell(kachel=288, aus=0.004)
def gnschale(b):
    """Die Einsatzschale: Der Ursprung liegt in der Mitte auf der Höhe ihres Rands (SCHALE in src/gemeinsam/tablett.js: 0.36 × 0.46, 0.15 tief, Rand 0.016)."""
    x, z, h, r, u, d = 0.18, 0.23, 0.15, 0.016, 0.021, 0.003
    b.mit('stahl', strich='x', **CHROM)
    b.zug([('zu', -h), Wechsel(wichtig=0.4), (-u - 0.012, -h, 'v'), (-u + 0.001, -h + 0.012, 'n'), (0, -0.0065, 's'), Wechsel(wichtig=0.8), (r - 0.001, -0.0065, 's'), (r, -0.003, 'g'), (r - 0.0035, 0, 'g'), Wechsel(wichtig=1), (0.003, 0, 'g'), (-d, -0.005, 'g'),
           (-u - d + 0.002, -h + d + 0.013, 'v'), (-u - d - 0.011, -h + d, 'n'), ('zu', -h + d)], Rechteck(x, z, 0.032, 3))
    b.mit('farbe', farbe=0x6e6860, rau=0.6)
    if b.hoch:      # Füllstriche und Prägung an der langen Innenseite
        for s in (-1, 1):
            for y in (-0.04, -0.07, -0.1):
                q = x - d - u * (-y / h) - 0.0002
                b.kasten(min(s * q, s * (q - 0.0006)), y - 0.0009, -0.05, max(s * q, s * (q - 0.0006)), y + 0.0009, 0.05, 0, nur='hoch')


@S.modell(kachel=192, aus=0.004)
def deckel(b):
    """Der Deckel für das leere Becken im Schöpftisch: 0.4 × 0.5, steht auf y = 0."""
    b.mit('stahl', strich='x', **CHROM)
    b.zug([('zu', 0), Wechsel(wichtig=0.15), (0, 0, 's'), Wechsel(wichtig=1), (0, 0.0075, 'g'), (-0.004, 0.0115, 'g'), (-0.02, 0.0105, 'g'), (-0.034, 0.0145, 'n'), ('zu', 0.0145)], Rechteck(0.2, 0.25, 0.03, 2))
    b.mit('kunststoff', farbe=0x1d1918, rau=0.3)
    b.rohr([(-0.06, 0.012, 0), (-0.058, 0.042, 0), (-0.044, 0.053, 0), (0.044, 0.053, 0), (0.058, 0.042, 0), (0.06, 0.012, 0)], 0.0085, 6, zu='keins', breit=1.5)
    b.mit('stahl', rau=0.2)
    for x in (-0.06, 0.06):
        with b.bei(x, 0.0142, 0):
            b.dreh([(0, 0), (0.0175, 0, 's'), (0.0165, 0.003, 'g'), (0, 0.0042)], 24, nur='hoch')


@S.modell(kachel=512, aus=0.008, ao=0.08)
def kesseltopf(b):
    """Der Topf eines Kippkessels. Der Ursprung liegt auf der Achse, um die er kippt; die Mitte des Topfs bei z = −0.12, vorne (+z) die Schnauze (PLAN.KESSEL: r 0.37, Boden 0.5, Rand 1.0, Achse 0.72)."""
    r, yb, yr, z0 = 0.37, -0.22, 0.28, -0.12
    with b.bei(0, 0, z0):
        b.mit('stahl', strich='rund', **CHROM)
        b.dreh([Grob(4), (0, yb), Wechsel(wichtig=0.25), (r * 0.6, yb, 'g'), Grob(1), Wechsel(wichtig=0.6), (r * 0.9, yb + 0.062, 'g'), (r, yb + 0.19, 'n'), Wechsel(wichtig=0.9), (r, yr - 0.004, 's'), (r + 0.024, yr + 0.008, 'g'), (r + 0.029, yr + 0.022, 'g'), (r + 0.021, yr + 0.034, 'g'), (r - 0.006, yr + 0.034, 'g'), (r - 0.014, yr + 0.022, 'n'),
                Wechsel('stahl', strich='rund', rau=0.32, alt=0.9, farbe=0xb5aea4, wichtig=0.9), (r - 0.014, yb + 0.21, 'v'), (r * 0.87, yb + 0.09, 'g'), Grob(2), (r * 0.54, yb + 0.031, 'g'), Grob(4), (0, yb + 0.03)], 32)
        if b.hoch:      # Doppelmantel: zwei Wülste, dazwischen Nieten und das Schild
            b.mit('stahl', strich='rund', rau=0.2, alt=0.7, farbe=0xa39c92)
            for y in (yr - 0.145, yr - 0.045):
                b.dreh([(r - 0.002, y - 0.011, 's'), (r + 0.0065, y - 0.006, 'g'), (r + 0.0065, y + 0.006, 'g'), (r - 0.002, y + 0.011, 's')], 128, nur='hoch')
            b.mit('stahl', rau=0.2)
            for i in range(28):
                with b.lage():
                    b.drehY(i / 28 * TAU).schieb(r, yr - 0.0115, 0).drehZ(-P2)
                    niete(b, 0.0058, 0.6)
        with b.lage():
            b.schieb(0, yr - 0.095, r - 0.001)
            schild(b, 0.2, 0.058, 'MUNCLER', schrift_hoch=0.023, tief=0.004)
        # Die Schnauze: eine Rinne, die vorne schmaler wird
        b.mit('stahl', strich='z', **CHROM)
        aussen = lambda v: r - 0.018 + 0.108 * v
        breit = lambda v: 0.098 - 0.05 * v
        rinne = lambda u, v: np.stack([(u * 2 - 1) * breit(v), yr + 0.012 + 0.024 * np.abs(u * 2 - 1) ** 2.2 - 0.004 * v, aussen(v) - 0.018 * (u * 2 - 1) ** 2 * v], -1)
        b.flaeche(rinne, [0, 0.12, 0.3, 0.7, 0.88, 1], 2, eben=((1, 0, 0), (0, 0, -1)), fein=(40, 24), wende=True)
        b.flaeche(lambda u, v: rinne(u, v) - np.array([0, 0.006, 0]) * (0.2 + 0.8 * (1 - v))[..., None], [0, 0.12, 0.3, 0.7, 0.88, 1], 2, eben=((1, 0, 0), (0, 0, 1)), fein=(40, 24), wichtig=0.5)
    # Die Zapfen in den Ständern
    b.mit('stahl', rau=0.3, alt=0.9, farbe=0x9a938a)
    for s in (-1, 1):
        with b.lage():
            b.schieb(s * (r - 0.012), 0, 0).drehZ(-s * P2)
            b.dreh([(0.062, 0, 's'), (0.062, 0.014, 'g'), (0.05, 0.02, 's'), (0.05, 0.078, 'g'), (0.045, 0.084, 's'), (0, 0.084)], 12, wichtig=0.5)


def _sack(b, stoff, wie, schildfarbe, zeilen, bild):
    """Ein Sack, der auf y = 0 steht: rund 0.34 breit, 0.39 hoch, 0.18 tief, oben zugenäht. schildfarbe: der Aufdruck auf beiden Seiten."""
    from zier import kurve
    H = [0, 0.02, 0.06, 0.16, 0.26, 0.32, 0.35, 0.385]
    a = kurve(H, [0.142, 0.16, 0.168, 0.17, 0.167, 0.158, 0.151, 0.149])
    d = kurve(H, [0.062, 0.08, 0.09, 0.092, 0.08, 0.043, 0.013, 0.007])
    k = kurve(H, [2.6, 2.8, 3.0, 3.0, 2.8, 2.6, 4.0, 5.0])
    pot = lambda c, y: np.sign(c) * np.abs(c) ** (2 / k(y))

    def haut(u, v, mehr=0.0):
        w, y = u * TAU, 0.385 * v
        c, s = np.cos(w), np.sin(w)
        falte = (0.0028 * np.sin(w * 11 + y * 30) + 0.0018 * np.sin(w * 23 - y * 55)) * np.exp(-((y - 0.33) / 0.05) ** 2) + 0.0016 * np.sin(w * 7 + y * 22) * np.exp(-((y - 0.03) / 0.05) ** 2)
        return np.stack([pot(c, y) * (a(y) + mehr + falte), y, -pot(s, y) * (d(y) + mehr + falte)], -1)
    b.mit(stoff, **wie)
    b.flaeche(haut, 14, [0, 0.055, 0.16, 0.42, 0.68, 0.83, 0.9, 1], fein=(140, 90), zu_u=True)
    b.flaeche(lambda u, v: haut(u, 0 * v) * np.stack([v, v, v], -1), 14, 1, eben=((1, 0, 0), (0, 0, 1)), fein=(60, 4), zu_u=True, wichtig=0.15)
    b.flaeche(lambda u, v: haut(u, 0 * v + 1) * np.stack([v, 0 * v + 1, v], -1), 14, 1, eben=((1, 0, 0), (0, 0, -1)), fein=(60, 4), zu_u=True, wichtig=0.25, wende=True)
    if not b.hoch:
        return
    vorn = lambda x, y: d(y) * np.maximum(0.02, 1 - np.minimum(1, np.abs(x) / a(y)) ** k(y)) ** (1 / k(y))
    for s in (0, 1):
        with b.lage():
            b.drehY(s * math.pi)
            # das farbige Feld, darin Schrift und Bild
            b.mit('farbe', farbe=schildfarbe, rau=0.42)
            b.flaeche(lambda u, v: np.stack([(u * 2 - 1) * 0.128, 0.085 + 0.17 * v, vorn((u * 2 - 1) * 0.128, 0.085 + 0.17 * v) + 0.0007], -1), 4, 4, fein=(40, 30), nur='hoch')
            b.mit('farbe', farbe=0xfaf3e2, rau=0.45)
            for q0, q1 in ((0.089, 0.0925), (0.2475, 0.251)):
                b.flaeche(lambda u, v, q0=q0, q1=q1: np.stack([(u * 2 - 1) * 0.122, q0 + (q1 - q0) * v, vorn((u * 2 - 1) * 0.122, q0 + (q1 - q0) * v) + 0.0011], -1), 4, 1, fein=(40, 3), nur='hoch')
            for text, y, hoch in zeilen:
                from zier import _buchstaben
                if not text:
                    continue
                v, f = _buchstaben(text, 0.03, 1.06)
                h = min(hoch, 0.222 / np.ptp(v[:, 0]))
                x, yy = v[:, 0] * h, y + v[:, 1] * h
                b.netz_roh(np.stack([x, yy, vorn(x, yy) + 0.0009 + 0.0006 * v[:, 2] * 2], 1), f)
            bild(b, vorn)
    # die Naht oben
    b.mit('tuch', farbe=0xc23a2c)
    for i in range(22):
        x = -0.136 + i * 0.0124
        for s in (-1, 1):
            b.kasten(x, 0.3625, min(s * 0.006, s * 0.0135), x + 0.0075, 0.3655, max(s * 0.006, s * 0.0135), 0.0006, nur='hoch')


@S.modell(kachel=352, aus=0.008, offen=0.008)
def erbsensack(b):
    """Der Sack Erbsen aus der Tiefkühltruhe: glatte Folie mit grünem Feld."""
    def bild(b, vorn):
        for i, (x, y, r) in enumerate(((-0.036, 0.128, 0.0155), (0, 0.121, 0.017), (0.036, 0.128, 0.0155), (-0.018, 0.146, 0.0135), (0.018, 0.146, 0.0135))):
            b.mit('kunststoff', farbe=0xa6d763 if i % 2 else 0x8fc64c, rau=0.25)
            with b.bei(x, y, float(vorn(x, y))):
                b.mass(1, 1, 0.35)
                b.kugel(r, 28, 14, nur='hoch')
    _sack(b, 'kunststoff', dict(farbe=0xb4d2d6, rau=0.24), 0x3f8a3a, (('ERBSEN', 0.205, 0.05),), bild)


@S.modell(kachel=352, aus=0.008, offen=0.008)
def flockensack(b):
    """Der Papiersack Kartoffelflocken."""
    def bild(b, vorn):
        b.mit('keramik', farbe=0xcfa257, rau=0.5)
        for x, y, r, w in ((-0.026, 0.121, 0.023, 0.3), (0.028, 0.123, 0.021, -0.5)):
            with b.bei(x, y, float(vorn(x, y))):
                b.drehZ(w).mass(1.25, 0.86, 0.3)
                b.kugel(r, 28, 14, nur='hoch')
    _sack(b, 'papier', dict(farbe=0xd9c49a, rau=0.85), 0xa8382a, (('KARTOFFEL', 0.216, 0.034), ('STOCK', 0.176, 0.034)), bild)


@S.modell(kachel=352, aus=0.008, offen=0.008)
def pennesack(b):
    """Der Papiersack Penne."""
    def bild(b, vorn):
        b.mit('keramik', farbe=0xf0cd6c, rau=0.4)
        for i in range(5):
            x, y, w = -0.056 + i * 0.028, 0.124 + 0.006 * (i % 2), 0.5 - 0.25 * i
            z = float(vorn(x, y)) + 0.001
            c, s = math.cos(w) * 0.017, math.sin(w) * 0.017
            b.rohr([(x - s, y - c, z), (x + s, y + c, z)], 0.0062, 14, nur='hoch', zu='beide')
    _sack(b, 'papier', dict(farbe=0xdccba4, rau=0.85), 0x2f6b56, (('PENNE', 0.2, 0.05),), bild)


@S.modell(kachel=320, aus=0.005)
def fleischkiste(b):
    """Die Kiste Hackbällchen: Karton, 0.4 × 0.28, 0.2 hoch, mit Klebeband."""
    b.mit('papier', farbe=0xbd8d58, rau=0.88)
    b.kasten(-0.2, 0, -0.14, 0.2, 0.2, 0.14, 0.0025, ecken=0.004, seg=1)
    if not b.hoch:
        return
    b.mit('papier', farbe=0xb08150, rau=0.9)      # die Rillen der Wellpappe schlagen durch
    for i in range(27):
        x = -0.192 + i * 0.0148
        for s in (-1, 1):
            b.kasten(x, 0.006, min(s * 0.1397, s * 0.1402), x + 0.0052, 0.194, max(s * 0.1397, s * 0.1402), 0.0001, nur='hoch')
    b.mit('farbe', farbe=0x5a3b1c, rau=0.95)      # der Schlitz zwischen den Deckelklappen
    b.kasten(-0.199, 0.1994, -0.0007, 0.199, 0.2002, 0.0007, 0, nur='hoch')
    b.mit('kunststoff', farbe=0xa67a45, rau=0.2)      # Klebeband
    b.kasten(-0.2012, 0.12, -0.026, 0.2012, 0.2012, 0.026, 0.0006, nur='hoch')
    for s in (0, 1):
        with b.lage():
            b.drehY(s * math.pi)
            b.mit('farbe', farbe=0x8a2f22, rau=0.5)
            b.kasten(-0.13, 0.045, 0.1398, 0.13, 0.155, 0.1412, 0.0003, nur='hoch')
            b.mit('farbe', farbe=0xfaf3e2, rau=0.5)
            with b.bei(0.0, 0.127, 0.141):
                schrift(b, 'HACKBÄLLCHEN', 0.024, 0.0006, breit=0.225)
            b.mit('keramik', farbe=0x8a4f2c, rau=0.4)
            for i in range(4):
                with b.bei(-0.054 + i * 0.036, 0.078, 0.141):
                    b.mass(1, 1, 0.3)
                    b.kugel(0.0155, 28, 14, nur='hoch')
