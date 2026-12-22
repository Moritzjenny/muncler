# Mensa: was es nur hier gibt. Masse wie in src/spiel/geraete.js (gnSchale, sackBild) und src/spiel/orte/mensa/buehne.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import vorne
from schilder import CHROM as BLANK, TINTE, CREME, mit, platte, bild as form, feld, strich, wort, seitlich
from zier import schrift, schild, ente, niete, schraube, P2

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
        b.mit('stahl', strich='rund', rau=0.24, alt=0.45, farbe=0x9da2a6, faecher=0.9)      # gebürstet: senkrechte Lichtstreifen auf dem Mantel
        b.dreh([Grob(4), (0, yb), Wechsel(wichtig=0.25), (r * 0.6, yb, 'g'), Grob(1), Wechsel(wichtig=0.6), (r * 0.9, yb + 0.062, 'g'), (r, yb + 0.19, 'n'), Wechsel(wichtig=0.9), (r, yr - 0.004, 's'), (r + 0.024, yr + 0.008, 'g'), (r + 0.029, yr + 0.022, 'g'), (r + 0.021, yr + 0.034, 'g'), (r - 0.006, yr + 0.034, 'g'), (r - 0.014, yr + 0.022, 'n'),
                Wechsel('stahl', strich='rund', rau=0.32, alt=0.9, farbe=0xa9acae, wichtig=0.9), (r - 0.014, yb + 0.21, 'v'), (r * 0.87, yb + 0.09, 'g'), Grob(2), (r * 0.54, yb + 0.031, 'g'), Grob(4), (0, yb + 0.03)], 32)
        if b.hoch:      # Doppelmantel: zwei Wülste, dazwischen Nieten und das Schild
            b.mit('stahl', strich='rund', rau=0.2, alt=0.7, farbe=0x92979b)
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


# ---------- Rund um die Kessel ----------
GUSS = ('stahl', dict(strich='y', rau=0.3, alt=0.4))


@S.modell(kachel=288, aus=0.008, ao=0.08, offen=0.25)
def staender(b):
    """Der rechte Ständer eines Kippkessels (links wird er gespiegelt): 0.14 breit, 0.86 hoch, z von −0.24 bis 0.34. Das Lager der Achse sitzt innen (−x) bei y = 0.72, z = 0.12."""
    b.mit('stahl', rau=0.45, alt=0.8, farbe=0x8d8780)
    b.kasten(-0.09, 0, -0.24, 0.09, 0.045, 0.34, 0.006, ohne='u', wichtig=0.5)
    mit(b, GUSS)
    seitlich(b, 0.012, -0.07, 0.07, [(-0.2, 0.045), (0.3, 0.045), (0.3, 0.68), (0.235, 0.81), (0.14, 0.86), (-0.1, 0.86), (-0.2, 0.78)], 0.02, 1)
    with b.lage():
        b.schieb(-0.07, 0.72, 0.12).drehZ(P2)
        mit(b, BLANK)
        b.dreh([(0.084, -0.002, 's'), (0.08, 0.014, 'g'), (0.05, 0.02, 's'), (0.045, 0.044, 's'), (0, 0.046)], 12)
        if b.hoch:
            for i in range(6):
                w = i / 6 * TAU
                with b.bei(math.cos(w) * 0.066, 0.0165, math.sin(w) * 0.066):
                    schraube(b, 0.0075, i * 1.3, BLANK)
    if b.hoch:
        for z, y in ((-0.21, 0.045), (0.32, 0.045)):
            for x in (-0.06, 0.06):
                with b.bei(x, y, z):
                    schraube(b, 0.0095, x * 30 + z, BLANK)
        with b.lage():      # aussen eine Klappe für das Getriebe
            b.schieb(0.07, 0.36, 0.05).drehY(P2)
            mit(b, GUSS); platte(b, -0.16, -0.2, 0.16, 0.2, -0.001, 0.005, 0.002, 0.015, 5, nur='hoch')
            for x in (-0.14, 0.14):
                for y in (-0.18, 0.18):
                    with vorne(b, y, 0.004, x):
                        schraube(b, 0.006, x * 9 + y, BLANK)


@S.modell(kachel=160, aus=0.005, offen=0.2)
def handrad(b):
    """Das Handrad zum Kippen: Halbmesser 0.095, mit Kurbelgriff, schaut nach +z, die Nabe sitzt bei z = 0."""
    with vorne(b):
        mit(b, BLANK)
        b.dreh([(0.026, 0, 's'), (0.024, 0.036, 'g'), (0.012, 0.042, 'g'), (0, 0.043)], 8)
        b.rohr([(0.085 * math.cos(i / 14 * TAU), 0.024, 0.085 * math.sin(i / 14 * TAU)) for i in range(16)], 0.0105, 5, zu='keins')
        for i in range(3):
            w = i / 3 * TAU + 0.4
            b.rohr([(0.02 * math.cos(w), 0.026, 0.02 * math.sin(w)), (0.08 * math.cos(w), 0.024, 0.08 * math.sin(w))], 0.0072, 4, zu='keins', wichtig=0.7)
        b.mit('kunststoff', farbe=0x1c1a1a, rau=0.3)
        with b.bei(0.085 * math.cos(0.4), 0.024, 0.085 * math.sin(0.4)):
            b.dreh([(0.008, 0, 's'), (0.0135, 0.02, 'g'), (0.0155, 0.045, 'g'), (0.0105, 0.058, 'g'), (0, 0.061)], 7)


@S.modell(kachel=352, aus=0.008, ao=0.08, offen=0.15)
def kesseldeckel(b):
    """Der Deckel eines Kessels: Halbmesser 0.39, gewölbt bis y = 0.085, der Rand liegt bei y = −0.016. Griff und Scharniere sind dabei (die Scharniere bei z = −0.39)."""
    b.mit('stahl', strich='rund', rau=0.24, alt=0.45, farbe=0x9da2a6, faecher=0.8)
    b.dreh([(0, -0.008), Wechsel(wichtig=0.5), (0.34, -0.008, 's'), (0.342, -0.016, 's'), (0.384, -0.016, 's'), (0.39, -0.01, 'g'), (0.39, 0.002, 's'), Wechsel(wichtig=1), (0.366, 0.012, 'g'), (0.2, 0.066, 'g'), (0, 0.085)], 24)
    b.mit('kunststoff', farbe=0x1c1a1a, rau=0.32)
    b.rohr([(-0.11, 0.072, 0.1), (-0.105, 0.115, 0.1), (0.105, 0.115, 0.1), (0.11, 0.072, 0.1)], 0.0125, 6, zu='keins')
    b.mit('stahl', rau=0.4, alt=0.7, farbe=0x6e6862)
    for x in (-0.14, 0.14):
        b.kasten(x - 0.024, -0.014, -0.46, x + 0.024, 0.016, -0.33, 0.004)


def _nummer(b, n):
    b.mit('email', farbe=0xf2b21f, rau=0.16, abrieb=0.2)
    platte(b, -0.05, -0.065, 0.05, 0.065, 0, 0.006, 0.002, 0.008, 1)
    wort(b, TINTE, str(n), 0, 0, 0.006, 0.085, tief=0.0006)


@S.modell(kachel=80, aus=0.004, offen=0.55)
def nr1(b):
    """Die Nummer des ersten Kessels: 0.1 × 0.13, die Mitte im Ursprung."""
    _nummer(b, 1)


@S.modell(kachel=80, aus=0.004, offen=0.55)
def nr2(b):
    """Die Nummer des zweiten Kessels."""
    _nummer(b, 2)


@S.modell(kachel=80, aus=0.004, offen=0.55)
def nr3(b):
    """Die Nummer des dritten Kessels."""
    _nummer(b, 3)


# ---------- An den Wänden ----------
@S.modell(kachel=352, aus=0.008, offen=0.2)
def schuluhr(b):
    """Die Schulhausuhr ohne Zeiger (die bewegt die Bühne): Halbmesser 0.27, das Zifferblatt bei z = 0.028, schaut nach +z."""
    with vorne(b):
        b.mit('lack', farbe=0x36545b, rau=0.22, abrieb=0.1)
        b.dreh([(0.262, 0, 's'), (0.27, 0.012, 'g'), (0.268, 0.04, 'g'), (0.255, 0.052, 'g'), (0.242, 0.044, 'g'), (0.238, 0.028, 's'), Wechsel('papier', farbe=0xfaf3df, rau=0.4), (0, 0.028)], 28)
    if b.hoch:
        z = 0.0282
        for i in range(60):
            w = i / 60 * TAU
            r0, r1, d = (0.196, 0.226, 0.0062) if i % 5 == 0 else (0.214, 0.226, 0.002)
            strich(b, TINTE, [(math.sin(w) * r0, math.cos(w) * r0), (math.sin(w) * r1, math.cos(w) * r1)], d, z, 0.12)
        for i, t in enumerate(('12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11')):
            w = i / 12 * TAU
            wort(b, TINTE, t, math.sin(w) * 0.163, math.cos(w) * 0.163, z, 0.036 if i % 3 else 0.05)
        wort(b, 0x36545b, 'MUNCLER', 0, 0.072, z, 0.017)
        with b.bei(0, -0.082, z):
            b.mit('farbe', farbe=0xb5321f, rau=0.6); b.mass(0.07, 0.07, 0.004); ente(b)


def _rahmen(b, x, y, breit=0.045, farbe=0xe3b773, tief=0.032, blatt=None):
    """Holzrahmen um ein Blatt: aussen 2x × 2y, die Mitte im Ursprung. Das Blatt liegt bei z = 0.018."""
    b.mit('holz', farbe=farbe, maser='x', rau=0.38)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, tief - 0.006, 'v'), (-0.006, tief, 'n'), (-breit + 0.006, tief, 'v'), (-breit, 0.018, 's')], Rechteck(x, y, 0, 1), wichtig=0.7)
    if blatt:
        b.mit(blatt[0], **blatt[1])
        b.flaeche(lambda u, v: np.stack([(u - 0.5) * 2 * (x - breit), (v - 0.5) * 2 * (y - breit), np.full(np.shape(u), 0.018)], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)))


@S.modell(kachel=448, aus=0.006, offen=0.5)
def menueplan(b):
    """Der Menüplan der Woche: 1.8 breit, 1.0 hoch, die Mitte im Ursprung. Es gibt jeden Tag dasselbe."""
    _rahmen(b, 0.9, 0.5, blatt=('papier', dict(farbe=0xfaf1d9)))
    if not b.hoch:
        return
    z = 0.0184
    feld(b, 0x3f7f62, -0.85, 0.3, 0.85, 0.45, z)
    wort(b, CREME, 'MENÜPLAN', 0, 0.375, z + 0.0006, 0.095)
    for i, t in enumerate(('MO', 'DI', 'MI', 'DO', 'FR')):
        y = 0.215 - i * 0.142
        feld(b, 0xf2b21f if i % 2 == 0 else 0xf7d67a, -0.82, y - 0.055, -0.62, y + 0.055, z)
        wort(b, TINTE, t, -0.72, y, z + 0.0006, 0.062)
        wort(b, TINTE, 'HACKBÄLLCHEN, STOCK, ERBSEN' if i == 0 else 'siehe Montag', -0.06 if i == 0 else -0.27, y, z, 0.05 if i == 0 else 0.056, breit=1.0 if i == 0 else 0.6)
        feld(b, 0xcbbf9f, -0.82, y - 0.073, 0.82, y - 0.069, z)
    with b.bei(0.6, -0.14, z):
        b.mit('farbe', farbe=0xb5321f, rau=0.6); b.mass(0.36, 0.36, 0.006); ente(b)


@S.modell(kachel=512, aus=0.008, offen=0.5)
def anschlagbrett(b):
    """Das Anschlagbrett der Schule: 1.8 breit, 0.95 hoch, die Mitte im Ursprung, voll mit Zetteln."""
    _rahmen(b, 0.9, 0.475, blatt=('schale', dict(farbe=0xc79a62, zweite=0x9c7040, rau=0.9, beulen=0.0004, punkte=0.5)))
    if not b.hoch:
        return
    z = 0.0185
    zettel = ((-0.66, 0.2, 0.34, 0.3, 0xfbf6e8, 0.03, ('FUNDBÜRO', '14 Schals', '1 Schuh')), (-0.26, 0.22, 0.32, 0.26, 0xf7d64a, -0.04, ('ZIMMER', 'in WG frei', 'mit Katze')), (0.13, 0.17, 0.32, 0.36, 0xb9d9b0, 0.02, ('CHOR', 'sucht', 'Bässe!')),
              (0.6, 0.18, 0.42, 0.34, 0xf3a6a0, -0.02, ('SCHULBALL', 'Freitag', '20 Uhr')), (-0.62, -0.19, 0.4, 0.3, 0xa9cfe0, -0.03, ('VELO', 'gestohlen.', 'War rot.')), (-0.15, -0.2, 0.36, 0.3, 0xfbf6e8, 0.05, ('NACHHILFE', 'Mathe', 'wer kann?')), (0.45, -0.23, 0.6, 0.26, 0xfbf6e8, 0.01, ('KOCHLÖFFEL VERMISST', 'bitte in die Mensa')))
    for i, (x, y, w, h, f, d, t) in enumerate(zettel):
        with b.lage():
            b.schieb(x, y, z + 0.0004 * i).drehZ(d)
            b.mit('papier', farbe=f)
            b.kasten(-w / 2, -h / 2, 0, w / 2, h / 2, 0.0016, 0, nur='hoch')
            for j, q in enumerate(t):
                wort(b, TINTE if j else (0xb5321f, 0x2f5f8a, TINTE)[i % 3], q, 0, h * 0.24 - j * h * 0.27, 0.0016, 0.052 if j == 0 else 0.04, breit=w * 0.86)
        with vorne(b, y + h / 2 - 0.025, z + 0.0016, x):
            b.mit('kunststoff', farbe=(0xc02a22, 0x2f6fae, 0x2f8a4c)[i % 3], rau=0.2)
            b.dreh([(0.006, 0, 's'), (0.007, 0.004, 'g'), (0.0125, 0.007, 'g'), (0.008, 0.0105, 'g'), (0, 0.011)], 24, nur='hoch')


@S.modell(kachel=576, aus=0.008, offen=0.5)
def menuetafel(b):
    """Die Tafel über der Durchreiche, «MENÜ 1» und «MENÜ 2»: 2.4 breit, 0.39 hoch, die Mitte im Ursprung, 0.036 dick."""
    b.mit('email', farbe=0x36545b, rau=0.14, abrieb=0.3)
    for s in (-1, 1):      # zwei Hälften: So hat jede doppelt so viele Bildpunkte
        b.flaeche(lambda u, v, s=s: np.stack([(u + (s - 1) / 2) * 1.19, (v - 0.5) * 0.37, np.full(np.shape(u), 0.03)], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)), wichtig=1.6)
    mit(b, BLANK)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.03, 'v'), (-0.005, 0.036, 'n'), (-0.016, 0.036, 's'), (-0.018, 0.03, 's')], Rechteck(1.2, 0.195, 0.02, 1), wichtig=0.35)
    for x, n in ((-0.6, '1'), (0.6, '2')):
        wort(b, 0xf8cf55, 'MENÜ ' + n, x, 0.0, 0.03, 0.19, tief=0.0025, rau=0.25)
    feld(b, 0xf2b21f, -0.008, -0.15, 0.008, 0.15, 0.03, 0.002, 0.3)


@S.modell(kachel=256, aus=0.006, offen=0.5)
def rueckgabe(b):
    """Das Schild «RÜCKGABE» über der Klappe zur Küche: 0.8 breit, 0.2 hoch, die Mitte im Ursprung."""
    b.mit('email', farbe=0xf2b21f, rau=0.16, abrieb=0.3)
    platte(b, -0.4, -0.1, 0.4, 0.1, 0, 0.022, 0.005, 0.02, 1)
    wort(b, TINTE, 'RÜCKGABE', 0, 0.022, 0.022, 0.088, breit=0.66, tief=0.0014, rau=0.3)
    form(b, TINTE, [(-0.05, -0.052), (0.0, -0.08), (0.05, -0.052)], 0.022, 0.0012)


@S.modell(kachel=352, aus=0.006, offen=0.5)
def bildberg(b):
    """Das Bild vom Berg mit Enzian: 0.84 breit, 0.86 hoch, die Mitte im Ursprung."""
    _rahmen(b, 0.42, 0.43, blatt=('papier', dict(farbe=0xa9d6e8, rau=0.6)))
    if not b.hoch:
        return
    z, X, Y = 0.0184, 0.375, 0.385
    feld(b, 0xcfe8ea, -X, -0.1, X, 0.12, z)
    form(b, 0x8fb4c8, [(-X, -0.12), (X, -0.12), (X, 0.12), (0.26, 0.2), (0.12, 0.05), (-0.16, 0.1), (-0.3, 0.2), (-X, 0.12)], z, 0.001)
    form(b, 0x6f8494, [(-0.3, -0.13), (0.32, -0.13), (0.17, 0.08), (0.05, 0.31), (-0.04, 0.2), (-0.14, 0.12)], z, 0.0016)
    form(b, 0xfbf8ef, [(-0.09, 0.158), (-0.045, 0.13), (-0.015, 0.165), (0.03, 0.12), (0.07, 0.16), (0.125, 0.165), (0.05, 0.31), (-0.04, 0.2)], z, 0.0022)
    form(b, 0x7fae4f, [(-X, -Y), (X, -Y), (X, -0.1), (0.1, -0.13), (-0.12, -0.09), (-X, -0.13)], z, 0.0028)
    form(b, 0x5f9440, [(-X, -Y), (X, -Y), (X, -0.27), (0.05, -0.22), (-X, -0.25)], z, 0.0034)
    for x, y, g in ((-0.2, -0.24, 1.0), (-0.09, -0.29, 0.8), (0.17, -0.25, 1.1), (0.27, -0.3, 0.75), (0.05, -0.31, 0.65)):      # Enzian
        strich(b, 0x3f7a30, [(x, y - 0.07 * g), (x, y)], 0.005, z + 0.0034, 0.2)
        for i in range(5):
            w = i / 5 * TAU + 0.3
            form(b, 0x2f56b8, [(x + math.cos(w) * 0.008, y + math.sin(w) * 0.008), (x + math.cos(w + 0.5) * 0.034 * g, y + math.sin(w + 0.5) * 0.034 * g), (x + math.cos(w) * 0.056 * g, y + math.sin(w) * 0.056 * g), (x + math.cos(w - 0.5) * 0.034 * g, y + math.sin(w - 0.5) * 0.034 * g)][::-1], z + 0.0034, 0.0014)
        with vorne(b, y, z + 0.0046, x):
            b.mit('farbe', farbe=0xf4e27a, rau=0.6).dreh([(0, 0), (0.0085 * g, 0, 's'), (0.0085 * g, 0.0008, 's'), (0, 0.0008)], 20, nur='hoch')


@S.modell(kachel=176, aus=0.004, offen=0.4)
def blumen(b):
    """Tischblumen: gelbe Bällchen (Trommelstöckchen) in einer Flasche aus Stahl, rund 0.27 hoch."""
    b.mit('stahl', strich='rund', rau=0.24, alt=0.5, farbe=0xc4beb4)
    b.dreh([('zu', 0), (0.036, 0, 's'), (0.038, 0.006, 'g'), (0.038, 0.066, 'g'), (0.03, 0.09, 'g'), (0.021, 0.102, 's'), (0.021, 0.116, 's'), (0.017, 0.116, 's'), ('zu', 0.108)], 12)
    r = np.random.default_rng(4)
    for i, (x, y, z, g) in enumerate(((0.0, 0.245, 0.0, 0.03), (0.047, 0.222, 0.012, 0.028), (-0.044, 0.226, 0.018, 0.027), (0.012, 0.215, 0.05, 0.029), (-0.012, 0.22, -0.048, 0.027), (0.05, 0.185, 0.046, 0.024), (-0.058, 0.182, -0.022, 0.025), (0.052, 0.188, -0.042, 0.024), (-0.034, 0.184, 0.056, 0.023))):
        b.mit('farbe', farbe=0x6f8f3c, rau=0.6)
        b.rohr([(x * 0.12, 0.106, z * 0.12), (x * 0.7, 0.106 + (y - 0.106) * 0.55, z * 0.7), (x, y - g * 0.7, z)], 0.0022, 3, zu='keins', wichtig=0.4)
        b.mit('schale', farbe=(0xf6c724, 0xf2b81c, 0xf9d23c)[i % 3], zweite=0xd8921a, rau=0.75, beulen=0.002)
        with b.bei(x, y, z):
            b.drehY(float(r.uniform(0, 6))).kugel(g, 7, 4)


@S.modell(kachel=192, aus=0.005, offen=0.12)
def legigeraet(b):
    """Das Gerät an der Kasse, das die Legi liest: Der Ständer steht im Ursprung, das Gerät sitzt in 0.3 Höhe und schaut nach +z und nach oben."""
    mit(b, BLANK)
    b.dreh([(0.05, 0, 's'), (0.048, 0.006, 'g'), (0.018, 0.014, 'g'), (0.0135, 0.03, 's'), (0.0135, 0.27, 's')], 10)
    with b.lage():
        b.schieb(0, 0.3, 0.0).drehX(-0.62)
        b.mit('kunststoff', farbe=0x232226, rau=0.35)
        with vorne(b, 0.02, -0.02):
            b.zug([('zu', 0), (0, 0, 's'), (0, 0.036, 'v'), (-0.008, 0.044, 'n'), ('zu', 0.044)], Rechteck(0.1, 0.095, 0.02, 2))
        if b.hoch:
            z = 0.024
            b.mit('farbe', farbe=0x0c2416, rau=0.15); platte(b, -0.076, 0.03, 0.076, 0.094, z - 0.001, 0.003, 0.0006, 0.006, nur='hoch')
            wort(b, 0x86ffb0, 'LEGI?', 0, 0.062, z + 0.002, 0.03)
            for i in range(3):
                for j in range(4):
                    b.mit('kunststoff', farbe=0xe4dccb if j < 3 else (0xc02a22, 0xf0b43a, 0x2f8a4c)[i], rau=0.4)
                    platte(b, -0.074 + j * 0.039, 0.0 - i * 0.022, -0.042 + j * 0.039, 0.015 - i * 0.022, z - 0.001, 0.005, 0.0015, 0.003, nur='hoch')
            b.mit('farbe', farbe=0x0a0a0c, rau=0.9); platte(b, -0.05, -0.066, 0.05, -0.06, z - 0.001, 0.0016, 0, 0, nur='hoch')
