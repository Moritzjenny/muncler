# Hochzeit am See: was es nur hier gibt. Masse wie in src/spiel/orte/hochzeit/dinge.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, TAU
from sammlung import Sammlung
from zier import kurve, ente, P2

SAMMLUNG = S = Sammlung('hochzeit')


@S.modell(kachel=320, aus=0.005)
def goldtablett(b):
    """Das Goldtablett: 0.52 × 0.35, die Fläche liegt bei y = 0.014, zwei Griffe."""
    b.mit('messing', rau=0.18, alt=0.3)
    u = Rechteck(0.26, 0.175, 0.03, 3)
    b.zug([('zu', 0), Wechsel(wichtig=0.25), (-0.02, 0, 'v'), (-0.004, 0.0065, 'g'), Wechsel(wichtig=0.8), (0, 0.019, 'g'), (-0.004, 0.0225, 'g'), (-0.0105, 0.0205, 'g'), Wechsel(wichtig=1), (-0.0185, 0.0145, 'n'), ('zu', 0.014)], u)
    b.mit('messing', rau=0.3, alt=0.6)
    for d in (0.026, 0.0295):
        b.zug([(-d, 0.0138, 's'), (-d, 0.01425, 's'), (-d - 0.0011, 0.01425, 's'), (-d - 0.0011, 0.0138, 's')], Rechteck(0.26, 0.175, 0.03, 10), nur='hoch')
    b.mit('messing', rau=0.15, alt=0.1)
    if b.hoch:      # Perlstab rundum, in der Mitte die verschlungenen Buchstaben
        e = Rechteck(0.253, 0.168, 0.024, 12).punkte()['C']
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
        for s in np.linspace(0, l[-1], 150, endpoint=False):
            x, z = np.interp(s, l, e[:, 0]), np.interp(s, l, e[:, 1])
            with b.bei(x, 0.0215, z):
                b.kugel(0.0033, 10, 6, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0139, 0).drehX(-P2)
        with b.bei(0, 0.005, 0):
            b.mass(0.1, 0.1, 0.004)
            ente(b, True)
    b.mit('messing', rau=0.18, alt=0.3)
    for s in (-1, 1):
        b.rohr([(s * 0.252, 0.0185, -0.066), (s * 0.282, 0.029, -0.062), (s * 0.297, 0.0335, -0.04), (s * 0.297, 0.0335, 0.04), (s * 0.282, 0.029, 0.062), (s * 0.252, 0.0185, 0.066)], [0.0078, 0.0068, 0.0068, 0.0068, 0.0068, 0.0078], 7, zu='keins')


@S.modell(kachel=416, aus=0.006, ao=0.08)
def rolltisch(b):
    """Der Rolltisch mit dem Tortenständer: Die Torte steht bei y = 0.82, der Griff zeigt nach −z."""
    b.mit('holz', farbe=0xa8683c, maser='x', rau=0.3)
    b.zug([('zu', 0.74), Wechsel(wichtig=0.25), (-0.012, 0.74, 'v'), (0, 0.748, 'n'), Wechsel(wichtig=0.8), (0, 0.772, 'v'), (-0.007, 0.78, 'n'), Wechsel(wichtig=1), ('zu', 0.78)], Rechteck(0.46, 0.33, 0.04, 2))
    b.mit('messing', rau=0.2)
    b.zug([(-0.0005, 0.7525, 's'), (0.0018, 0.7535, 'g'), (0.0018, 0.7615, 'g'), (-0.0005, 0.7625, 's')], Rechteck(0.46, 0.33, 0.04, 10), nur='hoch')
    b.mit('holz', farbe=0x7c4a2a, maser='x', rau=0.42)
    b.zug([('zu', 0.24), Wechsel(wichtig=0.25), (0, 0.24, 's'), Wechsel(wichtig=0.6), (0, 0.265, 's'), Wechsel(wichtig=0.8), ('zu', 0.265)], Rechteck(0.42, 0.29, 0.02, 1))
    for x in (-0.405, 0.405):
        for z in (-0.275, 0.275):
            with b.bei(x, 0, z):
                b.mit('holz', farbe=0x7c4a2a, maser='y', rau=0.4)
                b.dreh([(0.0235, 0.088, 's'), (0.0175, 0.19, 'g'), (0.0245, 0.24, 's'), (0.0245, 0.266, 's'), (0.0235, 0.5, 'g'), (0.0185, 0.67, 'g'), (0.0285, 0.742, 's')], 8, wichtig=0.6)
                with b.lage():      # Rad mit Messingnabe
                    b.schieb(0, 0.045, 0).drehZ(P2)
                    b.mit('messing', rau=0.22)
                    b.dreh([Grob(2), (0, -0.02), (0.0205, -0.0165, 's'), Wechsel('gummi'), Grob(1), (0.0435, -0.0125, 'g'), (0.0435, 0.0125, 'g'), Grob(2), Wechsel('messing', rau=0.22), (0.0205, 0.0165, 's'), (0, 0.02)], 12, wichtig=0.6)
                b.mit('messing', rau=0.22)
                b.dreh([(0.0235, 0.0885, 's'), (0.0255, 0.0925, 'g'), (0.0228, 0.1, 's')], 24, nur='hoch')
    b.mit('messing', rau=0.18)
    b.rohr([(-0.36, 0.765, -0.325), (-0.36, 0.815, -0.362), (-0.36, 0.855, -0.405), (-0.335, 0.862, -0.42), (0.335, 0.862, -0.42), (0.36, 0.855, -0.405), (0.36, 0.815, -0.362), (0.36, 0.765, -0.325)], 0.0135, 8, zu='keins', wichtig=0.8)
    b.dreh([Grob(2), (0.163, 0.7795, 's'), (0.155, 0.7875, 'g'), (0.052, 0.8, 's'), Grob(1), (0.325, 0.808, 'g'), (0.3375, 0.8135, 'g'), (0.33, 0.82, 'n'), Grob(2), (0, 0.82)], 28, wichtig=0.9)
    if b.hoch:
        for i in range(64):      # Kranz aus Bögen am Tortenständer
            with b.lage():
                b.drehY(i / 64 * TAU).schieb(0.3365, 0.813, 0).mass(0.4, 0.8, 1)
                b.kugel(0.0135, 12, 8, nur='hoch')
    # Unten: ein Stapel Teller und das Tuch
    b.mit('porzellan')
    with b.bei(0.18, 0.265, 0.02):
        b.dreh([(0.07, 0, 's'), (0.103, 0.0105, 'g'), (0.1035, 0.055, 'g'), (0.1005, 0.0605, 'g'), (0.071, 0.0505, 'g'), Grob(2), (0, 0.05)], 16, wichtig=0.7)
        for i in range(1, 5):
            b.mit('farbe', farbe=0x6a5a4a, rau=0.7)
            b.dreh([(0.1025, i * 0.0112, 's'), (0.1041, i * 0.0112 + 0.0001, 's'), (0.1041, i * 0.0112 + 0.0014, 's'), (0.1025, i * 0.0112 + 0.0015, 's')], 64, nur='hoch')
    b.mit('tuch', farbe=0xf6efe2)
    with b.lage():
        b.schieb(-0.19, 0.265, 0.0).drehY(0.12)
        b.zug([(0, 0, 'g'), (0.001, 0.012, 'g'), (-0.003, 0.027, 'g'), (-0.012, 0.031, 'n'), ('zu', 0.031)], Rechteck(0.105, 0.125, 0.012, 1), wichtig=0.6)
        for y in (0.01, 0.02):
            b.mit('tuch', farbe=0xc9b79a)
            b.zug([(0, y, 's'), (0.0014, y + 0.0002, 's'), (0.0014, y + 0.0012, 's'), (0, y + 0.0014, 's')], Rechteck(0.105, 0.125, 0.012, 4), nur='hoch')


@S.modell(kachel=192, aus=0.003, offen=0.02)
def tortenmesser(b):
    """Das Tortenmesser: breite Klinge entlang x, der Griff bei −x."""
    b.mit('stahl', strich='x', rau=0.17)
    halb = kurve([0, 0.06, 0.16, 0.225, 0.25], [0.0135, 0.0185, 0.0165, 0.0085, 0.0005])
    for s in (1, -1):
        b.flaeche(lambda u, v, s=s: np.stack([0.25 * u, s * (0.0004 + 0.002 * (1 - np.abs(v * 2 - 1))), (1 - v * 2) * halb(0.25 * u)], -1), [0, 0.25, 0.64, 0.9, 1], [0, 0.5, 1], eben=((1, 0, 0), (0, 0, 1)), fein=(60, 16), wende=s < 0)
    b.mit('messing', rau=0.17)
    b.rohr([(0.01, 0, 0), (-0.012, 0, 0), (-0.035, 0, 0), (-0.085, 0, 0), (-0.11, 0, 0), (-0.12, 0, 0)], [0.0075, 0.0125, 0.0095, 0.0135, 0.0145, 0.0085], 8, zu='beide')
    if b.hoch:
        for i in range(9):
            b.rohr([(-0.04 - i * 0.007, 0, 0), (-0.0425 - i * 0.007, 0, 0)], 0.0128 + 0.0002 * i, 24, nur='hoch', zu='keins')


def _stock(b, R, H=0.15):
    """Ein Tortenstock: Creme mit Spritzrand oben und Perlen unten, rosa Band."""
    b.mit('creme')
    b.dreh([(R + 0.004, 0, 's'), (R + 0.0065, 0.008, 'g'), (R + 0.0025, 0.0175, 'g'), Wechsel(wichtig=0.8), (R, 0.022, 'n'), (R, H - 0.034, 'g'), Wechsel(wichtig=1), (R + 0.0085, H - 0.018, 'g'), (R + 0.006, H + 0.002, 'g'), (R - 0.0095, H + 0.0065, 'g'), (R - 0.0215, H, 'n'), Wechsel(wichtig=0.8), Grob(2), (0, H)], 32)
    if b.hoch:
        n = int(round(TAU * R / 0.0225))
        for i in range(n):      # Rosetten: ein gedrehter Tupfer neben dem anderen
            with b.lage():
                b.drehY(i / n * TAU).schieb(R - 0.0065, H - 0.0085, 0).drehX(0.5)
                b.mass(1, 0.95, 0.72)
                b.kugel(0.0168, 18, 10, nur='hoch')
            with b.lage():
                b.drehY((i + 0.5) / n * TAU).schieb(R + 0.0008, 0.0085, 0)
                b.kugel(0.0088, 14, 8, nur='hoch')
        b.mit('keramik', farbe=0xdb8b8b, rau=0.3)
        b.dreh([(R - 0.001, 0.029, 's'), (R + 0.0018, 0.03, 'g'), (R + 0.0018, 0.051, 'g'), (R - 0.001, 0.052, 's')], 128, nur='hoch')
        b.mit('creme')
        m = max(6, int(round(TAU * R / 0.155)))
        for i in range(m):      # Girlanden mit einer Perle an jedem Ende
            a = i / m * TAU
            d = TAU / m
            weg = [((R + 0.0022) * math.cos(a + d * q), H - 0.043 - 0.034 * math.sin(q * math.pi), -(R + 0.0022) * math.sin(a + d * q)) for q in np.linspace(0, 1, 17)]
            b.rohr(weg, 0.0036, 10, nur='hoch')
            with b.bei((R + 0.002) * math.cos(a), H - 0.043, -(R + 0.002) * math.sin(a)):
                b.kugel(0.0072, 14, 8, nur='hoch')


@S.modell(kachel=320, aus=0.01, offen=0.36)
def stock0(b):
    """Der grosse Tortenstock: Halbmesser 0.3, 0.15 hoch."""
    _stock(b, 0.3)


@S.modell(kachel=224, aus=0.01, offen=0.36)
def stock1(b):
    """Der mittlere Tortenstock: Halbmesser 0.215."""
    _stock(b, 0.215)


@S.modell(kachel=192, aus=0.01, offen=0.36)
def stock2(b):
    """Der kleine Tortenstock: Halbmesser 0.14."""
    _stock(b, 0.14)


@S.modell(kachel=256, aus=0.003, ao=0.014, offen=0.1)
def zuckerrose(b):
    """Eine Zuckerrose mit zwei Blättern, rund 6 cm breit. Steht auf y = 0. Innen eine Kuppel, auf der die eingerollten Blätter nur im Bild
    stehen, aussen fünf runde Blütenblätter als Fläche: So bleibt der Umriss lebendig, und es sind wenige Dreiecke."""
    # die Mitte: im Hochmodell gewickelte Blätter, im Spiel eine glatte Kuppel
    kuppel = [(0.0135, 0.004, 's'), (0.0178, 0.0125, 'g'), (0.0163, 0.0225, 'g'), (0.0095, 0.0305, 'g'), (0, 0.0325)]
    if not b.hoch:
        b.mit('keramik', farbe=0xd87f8a)
        b.dreh(kuppel, 10)
    else:
        for ring, (n, r, oben, farbe) in enumerate(((5, 0.0172, 0.0252, 0xdf8f98), (4, 0.0135, 0.0292, 0xd47d88), (3, 0.0095, 0.0318, 0xc66c7a), (2, 0.0055, 0.0332, 0xb85a6a))):
            b.mit('keramik', farbe=farbe, rau=0.38)
            for i in range(n):
                w0, weite = (i + ring * 0.37) / n * TAU, TAU / n * 0.72

                def f(u, v, d=0.0):
                    q = u * 2 - 1
                    w = w0 + q * weite
                    hoehe = 0.003 + (oben - 0.003) * v * (1 - 0.2 * q * q)
                    rr = r * (0.86 + 0.2 * np.sin(np.clip(v * 0.8 + 0.1, 0, 1) * math.pi)) + 0.0016 * (v ** 6) + q * 0.0013 - d
                    return np.stack([np.cos(w) * rr, hoehe, -np.sin(w) * rr], -1)
                b.flaeche(f, 1, 1, fein=(26, 18), nur='hoch')
                b.flaeche(lambda u, v, f=f: f(u, v, 0.0011), 1, 1, fein=(26, 18), nur='hoch', wende=True)
                b.rohr([tuple(f(np.array(u), np.array(1.0), 0.0005)) for u in np.linspace(0, 1, 26)], 0.0007, 6, nur='hoch')
        with b.lage():
            b.schieb(0, 0.0275, 0)
            b.kugel(0.0052, 12, 8, nur='hoch')
    # aussen fünf offene Blätter
    b.mit('keramik', farbe=0xe8a3aa, rau=0.38)
    for i in range(5):
        w0 = (i + 0.2) / 5 * TAU

        def blatt(u, v, d=0.0):
            q = u * 2 - 1
            lang = 0.0235 * v * (1 - 0.36 * np.abs(q) ** 2.2 * v)
            breit = 0.0165 * (0.55 + 0.62 * np.sin(np.clip(0.12 + v * 0.72, 0, 1) * math.pi)) * (1 - 0.1 * v)
            aussen = 0.0085 + lang
            y = 0.0028 + 0.0115 * v ** 1.35 + 0.0038 * q * q * (0.3 + 0.7 * v) - 0.0035 * np.maximum(0, v - 0.7) / 0.3 - d
            quer = q * breit
            c, s = math.cos(w0), math.sin(w0)
            return np.stack([c * aussen + s * quer, y + 0.0012 * (i % 2), -s * aussen + c * quer], -1)
        fuer_sich = 0.0010 + 0.00001 * (i % 2 if i < 4 else 2)      # Nachbarn überlappen sich: Jedes Blatt wird für sich gebacken
        b.flaeche(blatt, [0, 0.25, 0.75, 1], [0, 0.55, 1], fein=(18, 16), aus=fuer_sich)
        b.flaeche(lambda u, v, f=blatt: f(u, v, 0.0009), [0, 0.25, 0.75, 1], [0, 0.55, 1], fein=(18, 16), wende=True, wichtig=0.4, aus=fuer_sich + 0.000005)
    b.mit('keramik', farbe=0x6f8a4c, rau=0.42)
    for s in (-1, 1):
        with b.lage():
            b.schieb(0, 0, 0.004).drehY(-0.55 * s + (math.pi if s < 0 else 0))
            laub = lambda u, v: np.stack([0.016 + 0.034 * u, 0.0028 + 0.0052 * np.sin(u * 2.7) + 0.003 * np.abs(v * 2 - 1) ** 1.3 * (1 - u), (1 - v * 2) * 0.0135 * np.sin(np.clip(u * 0.94 + 0.06, 0, 1) * math.pi) ** 0.75], -1)
            b.flaeche(laub, [0, 0.35, 0.7, 1], [0, 0.5, 1], fein=(20, 12), aus=0.0011)
            b.flaeche(lambda u, v: laub(u, v) - np.array([0, 0.0008, 0]), [0, 0.35, 0.7, 1], [0, 0.5, 1], fein=(20, 12), wende=True, wichtig=0.4, aus=0.00111)
