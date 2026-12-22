# Was auf den Tisch kommt: Teller, Tabletts, Saucieren, Flaschen, Tassen, Salz und Pfeffer, die kleine Glocke.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from zier import bogen, kurve, schrift, ente, P2
from . import SAMMLUNG as S


@S.modell(kachel=512, aus=0.004)
def teller(b):
    """Der Porzellanteller mit Goldrand. Das Essen liegt bei y = 0.016 (TELLERHOEHE), der Rand steigt bis 0.038."""
    b.mit('porzellan')
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.22), (0.142, 0.0, 's'), Grob(1), (0.15, 0.002, 'g'), (0.2, 0.012, 'g'), Wechsel(wichtig=0.25), (0.27, 0.0305, 'g'), Wechsel('messing', rau=0.18, alt=0.0, art='wand'), (0.2765, 0.036, 'g'), (0.268, 0.0388, 'g'),
            Wechsel('porzellan', wichtig=1.0), (0.2, 0.0222, 'g'), (0.175, 0.0162, 'g'), Grob(2), (0.16, 0.016, 'n'), (0, 0.016)], 36, art='flach')
    # Goldene Linien und die Ente auf dem Rand: nur im Relief
    b.mit('messing', rau=0.18, alt=0.0)
    hoch = kurve([0.175, 0.2, 0.268], [0.0162, 0.0222, 0.0388])
    for r, d in ((0.2565, 0.0011), (0.2065, 0.0008)):
        b.dreh([(r - d, float(hoch(r - d)) - 0.0002, 's'), (r - d, float(hoch(r - d)) + 0.0003, 's'), (r + d, float(hoch(r + d)) + 0.0003, 's'), (r + d, float(hoch(r + d)) - 0.0002, 's')][::-1], 128, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0308, -0.2325).drehX(-P2 + 0.235).mass(0.047, 0.047, 0.0045)
        ente(b)


@S.modell(kachel=352, aus=0.006)
def kartonteller(b):
    """Der Kartonteller der Chilbi: gleich gross und gleich tief, mit gewelltem Rand."""
    b.mit('papier', farbe=0xe7d3a8, rau=0.8)
    aussen, hoch = [0, 0.15, 0.172, 0.2, 0.274], [0.016, 0.016, 0.0162, 0.021, 0.0372]
    ho = kurve(aussen, hoch)

    def oben(d):
        def f(u, v):
            w, r = u * TAU, v
            welle = np.clip((r - 0.185) / 0.03, 0, 1)
            return np.stack([np.cos(w) * r, ho(r) - d + welle * 0.0016 * np.sin(w * 60), -np.sin(w) * r], -1)
        return f
    strich = lambda a, e, d: (lambda u, v: oben(d)(u, a + (e - a) * v))
    b.dreh([(0.172, 0.016, 'v'), Grob(2), (0.15, 0.016), (0, 0.016)], 36, wichtig=0.9)
    b.flaeche(strich(0.172, 0.274, 0), 36, [0, 0.28, 1], fein=(720, 24), zu_u=True, wende=True)
    b.mit('papier', farbe=0xd6bd8c, rau=0.85)
    b.dreh([Grob(2), (0, 0), (0.15, 0, 'g'), Grob(1), (0.2, 0.0108, 'g'), (0.2755, 0.0342, 'g'), (0.274, 0.0372, 's')], 36, wichtig=0.4)
    b.mit('farbe', farbe=0xb3261e, rau=0.6)
    with b.lage():
        b.schieb(0, 0.0161, 0).drehX(-P2)
        with b.bei(0, 0.045, 0):
            b.mass(0.1, 0.1, 0.002)
            ente(b)
        with b.bei(0, -0.028, 0):
            schrift(b, 'CHILBI', 0.026, 0.0003)


@S.modell(kachel=320, aus=0.005)
def faechertablett(b):
    """Das Tablett der Mensa: drei Fächer, der Boden liegt bei y = 0.012, der Rand bei 0.036 (src/gemeinsam/tablett.js)."""
    x, z, ix, iz, rand, steg, sx, d = 0.3, 0.22, 0.28, 0.2, 0.024, 0.016, 0.02, 0.012
    b.mit('kunststoff', farbe=0x4f7db2, rau=0.3)
    u = Rechteck(x, z, 0.034, 3)
    b.zug([('zu', 0), Wechsel(wichtig=0.3), (-0.012, 0, 'v'), (0, 0.009, 'n'), Wechsel(wichtig=0.7), (0, d + rand - 0.004, 'v'), (-0.0045, d + rand, 'g'), Wechsel(wichtig=1), (-0.0115, d + rand - 0.0008, 'g'), (-0.0165, d + 0.0125, 'g'), (-0.0265, d, 'n'), ('zu', d)], u)
    # Stege: oben rund, unten mit Hohlkehle ins Fach
    for (a, c), breite, laenge, quer in (((sx, 0), 0.0065, iz + 0.004, False), (((sx + ix) / 2, 0), 0.0065, (ix - sx) / 2 + 0.002, True)):
        with b.lage():
            b.schieb(a, d, c)
            if quer:
                b.drehY(P2)
            prof = [(-0.017, 0.0, 'n'), (-0.0085, 0.004, 'g'), (-0.0052, steg - 0.0025, 'g'), (0, steg, 'g'), (0.0052, steg - 0.0025, 'g'), (0.0085, 0.004, 'g'), (0.017, 0.0, 'v')]
            px, py = np.array([p[0] for p in prof]), np.array([p[1] for p in prof])
            weich_ = kurve(px, py)
            b.flaeche(lambda s, t, L=laenge: np.stack([-0.017 + 0.034 * s, weich_(-0.017 + 0.034 * s), (t * 2 - 1) * L], -1), [0, 0.25, 0.35, 0.5, 0.65, 0.75, 1], 1, fein=(40, 4), wende=True)
    # Prägung in der Mitte des grossen Fachs und Griffmulden
    b.mit('kunststoff', farbe=0x456f9f, rau=0.36)
    with b.lage():
        b.schieb(-0.13, d + 0.0001, 0.0).drehX(-P2)
        schrift(b, 'MENSA', 0.036, 0.0005)
    b.mit('kunststoff', farbe=0x5585ba, rau=0.24)
    b.zug([(-0.0045, d + rand, 's'), (-0.0052, d + rand + 0.0006, 'g'), (-0.008, d + rand + 0.0006, 'g'), (-0.0088, d + rand, 's')], Rechteck(x, z, 0.034, 10), nur='hoch')


@S.modell(kachel=288, aus=0.005)
def schienentablett(b):
    """Das rote Tablett der Selbstbedienung, lang in z. Die Fläche liegt bei y = 0.008."""
    x, z, d, h = 0.3, 0.37, 0.008, 0.022
    b.mit('kunststoff', farbe=0xb53622, rau=0.28)
    b.zug([('zu', 0), Wechsel(wichtig=0.25), (-0.01, 0, 'v'), (0, 0.006, 'n'), Wechsel(wichtig=0.6), (0, h - 0.004, 'v'), (-0.004, h, 'g'), Wechsel(wichtig=1), (-0.0105, h - 0.0008, 'g'), (-0.0155, d + 0.004, 'g'), (-0.022, d, 'n'), ('zu', d)], Rechteck(x, z, 0.036, 3))
    # rutschfeste Noppen und die geprägte Ente
    b.mit('kunststoff', farbe=0xa83020, rau=0.5)
    if b.hoch:
        for i in range(-9, 10):
            for j in range(-12, 13):
                if (i * 0.028) ** 2 / 0.115 ** 2 + (j * 0.028) ** 2 / 0.115 ** 2 < 1:
                    continue
                with b.lage():
                    b.schieb(i * 0.028, d - 0.0003, j * 0.028)
                    b.mass(1, 0.3, 1)
                    b.kugel(0.0052, 12, 4, von=0.0, nur='hoch')
    b.mit('kunststoff', farbe=0xc4432e, rau=0.3)
    with b.lage():
        b.schieb(0, d - 0.0005, 0).drehX(-P2).mass(0.17, 0.17, 0.007)
        ente(b, True)


@S.modell(kachel=320, aus=0.005)
def tablett(b):
    """Das goldene Serviertablett: Fläche bei y = 0.008, Rand bis 0.02."""
    b.mit('messing', rau=0.2, alt=0.4)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.166, 0, 'v'), Grob(1), (0.193, 0.0085, 'g'), Wechsel(wichtig=0.8, art='wand'), (0.2015, 0.0155, 'g'), (0.1975, 0.0205, 'g'), (0.1915, 0.0185, 'g'), Wechsel(wichtig=1), (0.1665, 0.0085, 'n'), Grob(2), (0, 0.008)], 28)
    b.mit('messing', rau=0.34, alt=0.7)
    for r, d in ((0.158, 0.0012), (0.152, 0.0006), (0.075, 0.0008)):      # gravierte Ringe
        b.dreh([(r + d, 0.0078, 's'), (r + d, 0.0083, 's'), (r - d, 0.0083, 's'), (r - d, 0.0078, 's')], 128, nur='hoch')
    if b.hoch:      # Kranz aus Tropfen rund um den Rand
        for i in range(48):
            w = i / 48 * TAU
            with b.lage():
                b.drehY(w).schieb(0.1965, 0.0195, 0).mass(1, 0.5, 1.45)
                b.kugel(0.0042, 12, 6, nur='hoch')
    b.mit('messing', rau=0.16, alt=0.1)
    with b.lage():
        b.schieb(0, 0.0078, 0).drehX(-P2).mass(0.105, 0.105, 0.007)
        ente(b, True)


@S.modell(kachel=288, aus=0.005)
def glocke(b):
    """Die Tischglocke des Passes: Messing auf dunklem Holz."""
    b.mit('holz', farbe='holzdunkel', maser='x', rau=0.34)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.082, 0, 'v'), Grob(1), (0.0865, 0.005, 'n'), Wechsel(wichtig=1), (0.0865, 0.0145, 'v'), (0.0755, 0.0255, 'n'), Grob(2), (0.05, 0.0255)], 18)
    b.mit('messing', rau=0.16, alt=0.35)
    b.dreh([(0.071, 0.0255, 's'), (0.0735, 0.0305, 'g'), (0.0675, 0.039, 'g'), (0.0625, 0.0585, 'g'), (0.0465, 0.0835, 'g'), Grob(2), (0.0085, 0.0985, 's'), (0.0075, 0.104, 'g'), (0.0138, 0.113, 'g'), (0.0098, 0.1215, 'g'), (0, 0.1235)], 18)
    for y, r in ((0.0445, 0.0672), (0.0485, 0.0662)):
        b.dreh([(r - 0.001, y - 0.0009, 's'), (r + 0.0006, y - 0.0005, 'g'), (r + 0.0006, y + 0.0005, 'g'), (r - 0.0012, y + 0.0009, 's')], 64, nur='hoch')


@S.modell(kachel=256, aus=0.004)
def butter(b):
    """Butter auf ihrem Porzellanteller."""
    b.mit('porzellan')
    b.zug([('zu', 0), Wechsel(wichtig=0.3), (-0.026, 0, 'v'), (-0.004, 0.0105, 'g'), (0, 0.0185, 'g'), (-0.005, 0.0218, 'g'), Wechsel(wichtig=1), (-0.022, 0.0125, 'g'), (-0.034, 0.0108, 'n'), ('zu', 0.0108)], Rechteck(0.12, 0.075, 0.03, 3))
    b.mit('messing', rau=0.18, alt=0)
    b.zug([(-0.0035, 0.0212, 's'), (-0.0038, 0.0218, 's'), (-0.006, 0.0216, 's'), (-0.0063, 0.021, 's')], Rechteck(0.12, 0.075, 0.03, 10), nur='hoch')
    b.mit('porzellan', farbe=0xffe07e, rau=0.36)
    b.zug([(0, 0.0105), (0, 0.082, 'v'), (-0.007, 0.0895, 'n'), ('zu', 0.0895)], Rechteck(0.072, 0.043, 0.006, 1), wichtig=0.9)
    if b.hoch:      # Striche für die Portionen
        for i in range(-2, 3):
            b.mit('porzellan', farbe=0xe9c45c, rau=0.5)
            b.kasten(i * 0.0235 - 0.0006, 0.0885, -0.037, i * 0.0235 + 0.0006, 0.09, 0.037, 0, nur='hoch')


@S.modell(kachel=256, aus=0.005)
def serviette(b):
    """Eine gefaltete Stoffserviette mit roten Streifen."""
    streifen = [(0.08, 0.087), (0.1, 0.104)]
    b.mit('tuch', farbe=0xfbf3e6)
    b.zug([('zu', 0), Wechsel(wichtig=0.2), (-0.004, 0, 'v'), (0, 0.004, 'g'), (0, 0.0135, 'g'), (-0.0045, 0.018, 'n'), ('zu', 0.018)], Rechteck(0.09, 0.14, 0.006, 1))
    with b.lage():
        b.schieb(0.012, 0.018, 0.01).drehY(0.05)
        b.zug([('zu', 0), Wechsel(wichtig=0.15), (0, 0, 's'), Wechsel(wichtig=1), (0.0008, 0.005, 'g'), (0, 0.0105, 'g'), (-0.0045, 0.0145, 'n'), ('zu', 0.0145)], Rechteck(0.085, 0.135, 0.006, 1))
        b.mit('tuch', farbe=0xb3262d)
        for a, e in streifen:
            b.kasten(-0.0857, 0.0006, a, 0.0857, 0.0152, e, 0, nur='hoch')
        b.kasten(-0.055, 0.0006, -0.1357, -0.05, 0.0152, 0.1357, 0, nur='hoch')
        b.mit('tuch', farbe=0xc9a45a)
        with b.lage():
            b.schieb(0.03, 0.0145, -0.07).drehX(-P2).mass(0.055, 0.055, 0.004)
            ente(b)


@S.modell(kachel=352, aus=0.005)
def sauciere(b):
    """Die Sauciere: Der Ausguss zeigt nach −x, der Strahl kommt aus (−0.17, 0.105, 0). Die Farbe der Sauce setzt das Spiel."""
    H = [0, 0.012, 0.024, 0.034, 0.055, 0.08, 0.112]
    lang = kurve(H, [0.06, 0.054, 0.044, 0.052, 0.085, 0.101, 0.106])
    breit = kurve(H, [0.045, 0.04, 0.033, 0.041, 0.063, 0.071, 0.069])
    schnabel = kurve(H, [0, 0, 0, 0, 0.016, 0.036, 0.066])
    hebt = kurve(H, [0, 0, 0, 0, 0.006, 0.014, 0.03])

    def ring(w, y, d):
        """Ein Punkt der Wand auf Höhe y im Winkel w, um d nach innen versetzt."""
        c, s = np.cos(w), np.sin(w)
        t = np.maximum(0, -c)
        x = c * (lang(y) - d) - t ** 3 * schnabel(y)
        z = s * (breit(y) - d) * (1 - t ** 3 * 0.35 * np.clip(schnabel(y) / 0.03, 0, 1))
        return np.stack([x, y + t ** 2 * hebt(y), -z], -1)
    b.mit('porzellan')
    stufen = np.array([0, 0.012, 0.024, 0.036, 0.06, 0.088, 0.112])
    aussen = lambda u, v: ring(u * TAU, v * 0.112, 0)
    b.flaeche(aussen, 20, stufen / 0.112, fein=(96, 60), zu_u=True)
    b.mit('messing', rau=0.18, alt=0)
    b.flaeche(lambda u, v: ring(u * TAU, 0.112, v * 0.006) + np.stack([0 * u, 0.0028 * np.sin(v * math.pi), 0 * u], -1), 20, [0, 0.5, 1], fein=(96, 10), zu_u=True, wichtig=1.4)
    b.mit('porzellan')
    b.flaeche(lambda u, v: ring(u * TAU, 0.112 - v * 0.02, 0.006 + v * 0.002), 20, 1, fein=(96, 10), zu_u=True)
    b.mit('keramik', farbe=0xffffff, farbton=1, rau=0.13)
    b.flaeche(lambda u, v: ring(u * TAU, 0.0935, 0.0055) * np.stack([1 - v, np.ones_like(v), 1 - v], -1) * np.array([1, 0, 1]) + np.stack([0 * u, 0.0945 + 0.022 * np.maximum(0, -np.cos(u * TAU)) ** 2 * (1 - v) ** 2, 0 * u], -1), 20, 1, eben=((1, 0, 0), (0, 0, -1)), fein=(64, 20), zu_u=True)
    b.mit('porzellan')
    b.flaeche(lambda u, v: ring(u * TAU, 0 * u, 0) * np.stack([v, v * 0, v], -1), 20, 1, eben=((1, 0, 0), (0, 0, 1)), fein=(64, 6), zu_u=True, wichtig=0.25)
    b.rohr(bogen([(0.096, 0.1, 0), (0.122, 0.129, 0), (0.152, 0.139, 0), (0.178, 0.122, 0), (0.181, 0.09, 0), (0.16, 0.058, 0), (0.122, 0.046, 0), (0.08, 0.047, 0)], 11), 0.0108, 6, zu='keins', breit=1.25)


@S.modell(kachel=224, aus=0.004)
def salz(b):
    """Der Salzstreuer: Porzellan mit Messingkappe."""
    b.mit('porzellan')
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.3), (0.034, 0, 'v'), Grob(1), (0.0415, 0.008, 'g'), Wechsel(wichtig=1), (0.0395, 0.028, 'g'), (0.0315, 0.082, 's'), Wechsel('messing', rau=0.18), (0.0345, 0.0835, 'g'), (0.0345, 0.0985, 'g'), (0.0285, 0.1125, 'g'), Grob(2), (0, 0.1205)], 16)
    b.mit('farbe', farbe=0x1c1410, rau=0.9)
    for i, (r, n) in enumerate(((0, 1), (0.0105, 6))):
        for j in range(n):
            with b.lage():
                b.schieb(math.cos(j / n * TAU) * r, 0.1204 - r * 0.21, math.sin(j / n * TAU) * r)
                b.mass(1, 0.18, 1)
                b.kugel(0.0021, 12, 6, nur='hoch')
    b.mit('farbe', farbe=0x9e1118, rau=0.35)
    with b.lage():
        b.schieb(0, 0.05, 0).drehX(-0.14)
        schrift(b, 'S', 0.021, 0.0005, rund=0.0368)


@S.modell(kachel=256, aus=0.005)
def muehle(b):
    """Die Pfeffermühle: gedrechseltes Holz, 0.3 hoch, oben ein Messingknopf."""
    b.mit('holz', farbe='holzdunkel', maser='y', rau=0.27)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.3), (0.05, 0, 'v'), Grob(1), (0.0565, 0.009, 'g'), Wechsel(wichtig=1), (0.0545, 0.024, 'g'), (0.0415, 0.066, 'g'), (0.0325, 0.122, 'g'), (0.0395, 0.166, 'g'), (0.0475, 0.198, 'g'), (0.0445, 0.214, 's'),
            Wechsel('messing', rau=0.18), (0.0345, 0.2165, 's'), (0.0345, 0.2235, 's'), Wechsel('holz', farbe='holzdunkel', maser='y', rau=0.27), (0.0405, 0.226, 'g'), (0.0455, 0.249, 'g'), (0.0375, 0.276, 'g'), (0.0175, 0.2885, 's'),
            Wechsel('messing', rau=0.16), (0.0085, 0.2905, 'g'), (0.0165, 0.3, 'g'), (0.0135, 0.313, 'g'), (0, 0.318)], 12)
    b.mit('holz', farbe=0x3c1d11, maser='y', rau=0.4)
    for y, r in ((0.0385, 0.0503), (0.0425, 0.0488), (0.184, 0.0447), (0.255, 0.0452)):
        b.dreh([(r - 0.002, y - 0.0011, 's'), (r + 0.0005, y - 0.0006, 'g'), (r + 0.0005, y + 0.0006, 'g'), (r - 0.002, y + 0.0011, 's')], 48, nur='hoch')


@S.modell(kachel=288, aus=0.004)
def ketchup(b):
    """Die Quetschflasche: liegt schräg in der Hand, die Spitze sitzt dort, wo bei der Sauciere der Schnabel ist. Ihre Farbe setzt das Spiel."""
    b.schieb(-0.165, 0.125, 0).drehZ(-1.15)
    b.mit('kunststoff', farbe=0xf4efe6, rau=0.3)
    b.dreh([(0, 0), (0.0035, 0.0, 's'), (0.0065, 0.014, 'g'), (0.0115, 0.0335, 'g'), (0.0165, 0.037, 'g'), (0.0165, 0.052, 's')], 14)
    b.mit('kunststoff', farbe=0xffffff, farbton=1, rau=0.22)
    b.dreh([(0.0135, 0.0525, 's'), (0.021, 0.056, 'g'), (0.0335, 0.078, 'g'), (0.0372, 0.101, 'g'), Wechsel('papier', farbe=0xeadcb8, rau=0.4, wichtig=1.5), (0.035, 0.135, 'g'), (0.0358, 0.169, 'g'),
            Wechsel('kunststoff', farbe=0xffffff, farbton=1, rau=0.22), (0.0372, 0.186, 'g'), (0.0325, 0.2045, 'g'), Grob(2), (0, 0.2075)], 16)
    b.mit('messing', rau=0.2, alt=0)
    for y, r in ((0.103, 0.0371), (0.167, 0.0357)):
        b.dreh([(r - 0.0004, y - 0.0013, 's'), (r + 0.0006, y - 0.001, 's'), (r + 0.0006, y + 0.001, 's'), (r - 0.0004, y + 0.0013, 's')], 64, nur='hoch')
    b.mit('farbe', farbe=0x9e1118, rau=0.35)
    for k in (0, 1):
        with b.lage():      # Die Spitze zeigt nach unten: Die Schrift läuft der Länge nach
            b.drehY(k * math.pi + P2).drehZ(math.pi).schieb(0, -0.135, 0)
            schrift(b, 'SAUCE', 0.02, 0.0005, rund=0.0353)


@S.modell(kachel=352, aus=0.005)
def weinflasche(b):
    """Die Weinflasche: 0.39 hoch, Boden bei y = 0, grösster Halbmesser 0.0494."""
    q = 1.3
    b.mit('glas', farbe=0x16301f, rau=0.07)
    b.dreh([Grob(2), (0, 0.008), Wechsel(wichtig=0.25), (0.024 * q, 0.0035, 'g'), (0.034 * q, 0, 'g'), Grob(1), (0.038 * q, 0.01 * q, 'n'), Wechsel(wichtig=1), (0.038 * q, 0.041 * q, 's')], 16)
    b.dreh([(0.038 * q, 0.125 * q, 's'), (0.038 * q, 0.15 * q, 'v'), (0.0335 * q, 0.176 * q, 'g'), (0.0195 * q, 0.203 * q, 'g'), (0.0142 * q, 0.222 * q, 'g'), (0.0134 * q, 0.249 * q, 's'),
            Wechsel('lack', farbe=0x7a1424, rau=0.3, abrieb=0), (0.0142 * q, 0.2495 * q, 'g'), (0.0146 * q, 0.28 * q, 's'), (0.0162 * q, 0.2815 * q, 'g'), (0.0162 * q, 0.293 * q, 'g'), (0.0125 * q, 0.3 * q, 's'), Grob(2), (0, 0.3 * q)], 20)
    R = 0.038 * q
    b.dreh([(R, 0.041 * q, 's'), (R, 0.125 * q, 's')], 8, start=0, bogen=math.pi, wichtig=0.45)
    b.dreh([(R, 0.041 * q, 's'), (R, 0.125 * q, 's')], 8, start=-math.pi, bogen=math.pi, wichtig=2)
    b.mit('papier', farbe=0xf2e8d2, rau=0.75)
    b.dreh([(R - 0.0005, 0.0415 * q, 's'), (R + 0.0005, 0.042 * q, 's'), (R + 0.0005, 0.124 * q, 's'), (R - 0.0005, 0.1245 * q, 's')], 96, start=-P2 - 1.35, bogen=2.7, nur='hoch')
    b.mit('messing', rau=0.2, alt=0)
    for y in (0.0455, 0.1205):
        b.dreh([(R, (y - 0.0008) * q, 's'), (R + 0.0009, (y - 0.0007) * q, 's'), (R + 0.0009, (y + 0.0007) * q, 's'), (R, (y + 0.0008) * q, 's')], 96, start=-P2 - 1.28, bogen=2.56, nur='hoch')
    with b.lage():
        b.schieb(0, 0.1005 * q, R + 0.0002)
        ente(b, breit=0.036, dick=0.011, rund=R)
    b.mit('farbe', farbe=0x7a1424, rau=0.6)
    with b.bei(0, 0.0755 * q, 0):
        schrift(b, 'MUNCLER', 0.0115, 0.0004, rund=R + 0.0005)
    b.mit('farbe', farbe=0x4a3a2c, rau=0.6)
    with b.bei(0, 0.0605 * q, 0):
        schrift(b, 'GRAND CRU', 0.0068, 0.0004, rund=R + 0.0005, fett=0.005)
    b.mit('messing', rau=0.2, alt=0)
    b.dreh([(0.0147 * q, 0.262 * q, 's'), (0.0151 * q, 0.2625 * q, 's'), (0.0151 * q, 0.2665 * q, 's'), (0.0147 * q, 0.267 * q, 's')], 48, nur='hoch')


@S.modell(kachel=320, aus=0.004)
def kaffeetasse(b):
    """Die Kaffeetasse. Der Kaffee darin (eine Scheibe) gehört zum Code: Innen ist sie 0.045 bis 0.05 weit, der Boden liegt bei 0.018."""
    b.mit('porzellan')
    b.dreh([Grob(2), (0, 0.002), Wechsel(wichtig=0.25), (0.03, 0.0015, 's'), (0.0325, 0, 's'), (0.0385, 0, 'g'), Grob(1), (0.0405, 0.0055, 'g'), Wechsel(wichtig=1), (0.0515, 0.018, 'g'), (0.0565, 0.054, 'g'), (0.0585, 0.1015, 'g'), Wechsel('messing', rau=0.18, alt=0), (0.0568, 0.1062, 'g'), (0.0522, 0.1045, 'g'),
            Wechsel('porzellan'), (0.0508, 0.095, 'g'), (0.0462, 0.029, 'g'), (0.037, 0.0185, 'n'), Grob(2), (0, 0.018)], 16)
    b.rohr(bogen([(0.0555, 0.088, 0), (0.075, 0.0945, 0), (0.0935, 0.084, 0), (0.096, 0.06, 0), (0.0825, 0.038, 0), (0.0545, 0.0295, 0)], 9), 0.0074, 6, zu='keins', breit=1.35)
    b.mit('messing', rau=0.18, alt=0)
    b.dreh([(0.0578, 0.0915, 's'), (0.0588, 0.092, 's'), (0.0589, 0.0935, 's'), (0.0579, 0.094, 's')], 96, nur='hoch')
    with b.lage():
        b.schieb(0, 0.058, 0.0565).drehX(-0.05)
        ente(b, breit=0.046, dick=0.01, rund=0.0565)


@S.modell(kachel=192, aus=0.004)
def untertasse(b):
    """Die Untertasse: Die Tasse steht bei y = 0.008."""
    b.mit('porzellan')
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.032, 0, 'g'), Grob(1), (0.0605, 0.0052, 'g'), Wechsel('messing', rau=0.18, alt=0, art='wand'), (0.0752, 0.0115, 'g'), (0.0728, 0.0131, 'g'), Wechsel('porzellan', wichtig=1), (0.0575, 0.0084, 'g'), (0.0415, 0.0079, 'g'), Grob(2), (0, 0.0078)], 20, art='flach')


@S.modell(kachel=224, aus=0.004)
def scherben(b):
    """Neun Scherben eines Tellers mit Goldrand, verstreut auf 0.42 × 0.36."""
    zufall = np.random.default_rng(8)
    for i in range(9):
        w, r = i * 2.39996, 0.055 + 0.15 * math.sqrt((i + 0.5) / 9)
        g = 0.034 + 0.026 * zufall.random()
        n = 4 + i % 2
        ecken = [(math.cos(k / n * TAU + 0.5 * zufall.random()) * g * (0.75 + 0.5 * zufall.random()), -math.sin(k / n * TAU + 0.35 * zufall.random()) * g * (0.75 + 0.5 * zufall.random())) for k in range(n)]
        with b.lage():
            b.schieb(math.cos(w) * r, 0.0035 + 0.004 * zufall.random(), math.sin(w) * r * 0.86).drehY(zufall.random() * TAU).drehX((zufall.random() - 0.5) * 0.34)
            b.mit('porzellan')
            b.zug([('zu', 0), Wechsel(wichtig=0.4), (0, 0, 's'), Wechsel(wichtig=0.8), (0, 0.0068, 's'), Wechsel(wichtig=1), ('zu', 0.0068)], Vieleck(ecken, 0))
            if i % 3 == 0:      # Stücke vom Rand tragen noch Gold
                b.mit('messing', rau=0.18, alt=0)
                e = np.array(ecken)
                a, c = e[0], e[1]
                b.rohr([(a[0] * 0.93, 0.0062, a[1] * 0.93), (c[0] * 0.93, 0.0062, c[1] * 0.93)], 0.0022, 10, nur='hoch')
