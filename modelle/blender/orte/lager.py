# Lagerhalle der Muncler AG: was es nur hier gibt. Masse wie in src/gemeinsam/orte/lager.js (Fächer, Wagen, Tor, Laderaum).
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import vorne, HELL
from schilder import CHROM, TINTE, CREME, mit, platte, bild, feld, strich, wort, seitlich
from zier import bogen, schrift, ente, niete, schraube, P2

SAMMLUNG = S = Sammlung('lager')
GRUEN, GELB, ROT, WEISS, FICHTE = 0x1b4d3a, 0xf0a41c, 0xb5331f, 0xf3e3c0, 0xcf9450
STAHLGRUEN = dict(farbe=0x1f5444, abrieb=0.45, rau=0.3)


# ---------- Was sich bewegt oder verschwindet (Bühne) ----------
@S.modell(kachel=288, aus=0.008, ao=0.12)
def gehaeuse(b):
    """Der Kasten um den Geschirrspüler (dinge/spueler): 0.63 breit, 0.645 hoch, vorne bei z = 0.285 offen, dort sitzt die Klappe. Steht auf y = 0."""
    x, z0, z1, h = 0.315, -0.29, 0.284, 0.645
    b.mit('gummi')
    for sx in (-1, 1):
        for z in (z0 + 0.05, z1 - 0.06):
            with b.bei(sx * (x - 0.05), 0, z):
                b.dreh([(0.022, 0, 's'), (0.024, 0.022, 's')], 6, wichtig=0.2)
    b.mit('stahl', rau=0.34, strich='y', alt=0.45, farbe=0xb9b4aa)
    b.zug([('zu', 0.02), Wechsel(wichtig=0.1), (-0.006, 0.02, 'v'), (0, 0.028, 'n'), Wechsel(wichtig=1), (0, h - 0.03, 's'), Wechsel('stahl', rau=0.22, strich='x', alt=0.6, farbe=0xc4bfb5), (0.006, h - 0.029, 's'), (0.006, h - 0.006, 'v'), (0.0, h, 'n'), ('zu', h)],
          Rechteck(x, (z1 - z0) / 2, 0.012, 1, 0, (z0 + z1) / 2))
    b.mit('farbe', farbe=0x14110f, rau=0.8)
    with vorne(b, 0.315, z1 - 0.0005):
        b.zug([(0, 0.0006, 's'), ('zu', 0.0006)], Rechteck(0.303, 0.29), wichtig=0.15)
    if not b.hoch:
        return
    b.mit('farbe', farbe=0x3b3733, rau=0.7)
    for s in (-1, 1):      # Lüftungsschlitze, Schrauben und der Kleber «OBEN»
        for i in range(6):
            b.kasten(min(s * x, s * (x + 0.0005)), 0.1 + i * 0.022, -0.17, max(s * x, s * (x + 0.0005)), 0.108 + i * 0.022, 0.02, 0, nur='hoch')
        for y in (0.06, 0.58):
            for z in (z0 + 0.04, z1 - 0.04):
                with b.lage():
                    b.schieb(s * x, y, z).drehZ(-s * P2)
                    schraube(b, 0.007, y * 9 + z, CHROM)
        b.mit('papier', farbe=0xf2c238, rau=0.6)
        b.kasten(min(s * x, s * (x + 0.0006)), 0.4, -0.12, max(s * x, s * (x + 0.0006)), 0.52, 0.08, 0, nur='hoch')
        b.mit('farbe', farbe=TINTE, rau=0.7)
        with b.lage():
            b.schieb(s * (x + 0.0006), 0.46, -0.02).drehY(s * P2)
            schrift(b, '35 KG', 0.05, 0.0004)
        b.mit('farbe', farbe=0x3b3733, rau=0.7)


@S.modell(kachel=256, aus=0.006, offen=0.2)
def schild(b):
    """Die Tafel eines Fachs: cremeweisses Emaille, 0.6 breit, 0.38 hoch, unten bei y = 0, die Vorderseite bei z = 0.012. Das Bild darauf malt der Code. Hinten eine Stütze."""
    b.mit('email', farbe=0xf8ecd0, rau=0.24, abrieb=0.12)
    platte(b, -0.3, 0.0, 0.3, 0.38, 0, 0.012, fase=0.004, ecken=0.035, seg=2)
    b.mit('email', farbe=0xd9c9a4, rau=0.35)
    with b.lage():
        b.schieb(0, 0.19, 0.0006).drehX(-P2)
        b.zug([(0, 0, 's'), ('zu', 0)], Rechteck(0.3, 0.19, 0.035, 2), wichtig=0.3)
    b.mit('stahl', rau=0.35, alt=0.6)
    b.rohr([(0, 0.27, 0.0), (0, 0.27, -0.012), (0, 0.02, -0.13)], 0.007, 4, zu='ende', eckig=True, wichtig=0.4)
    if b.hoch:
        for x in (-0.268, 0.268):
            for y in (0.032, 0.348):
                with vorne(b, y, 0.012, x):
                    b.mit('messing', rau=0.22, alt=0.3)
                    niete(b, 0.0135, 0.5)
                    b.mit('farbe', farbe=0x3a2a18, rau=0.7)
                    b.kasten(-0.011, 0.0055, -0.0014, 0.011, 0.0075, 0.0014, 0, nur='hoch')


@S.modell(kachel=256, aus=0.012, ao=0.08, offen=0.6)
def plane(b):
    """Die Plane über dem dritten Platz des Wagens: liegt über etwas, das niemand sehen soll. ±0.36 in x, ±0.33 in z, 0.17 hoch, kreuzweise verschnürt."""
    def hoch(x, z):
        k = np.clip((0.245 - np.abs(x)) / 0.075, 0, 1), np.clip((0.215 - np.abs(z + 0.01)) / 0.075, 0, 1)
        w = k[0] * k[0] * (3 - 2 * k[0]) * k[1] * k[1] * (3 - 2 * k[1])
        falte = 0.006 * np.sin(x * 23 + z * 9) * np.sin(z * 19 - x * 7) + 0.004 * np.sin(x * 41 - z * 33)
        rand = np.clip((np.maximum(np.abs(x) / 0.36, np.abs(z) / 0.33) - 0.86) / 0.14, 0, 1)
        return 0.006 + 0.158 * w + falte * (0.25 + w * (1 - w) * 3.2) * (1 - rand) + 0.004 * (1 - w)
    ort = lambda u, v, mehr=0.0: np.stack([(u - 0.5) * 0.72, hoch((u - 0.5) * 0.72, (0.5 - v) * 0.66) + mehr, (0.5 - v) * 0.66], -1)
    b.mit('tuch', farbe=0x3d5b49, rau=0.72, faden=420)
    n = [0, 0.09, 0.17, 0.24, 0.33, 0.5, 0.67, 0.76, 0.83, 0.91, 1]
    b.flaeche(ort, n, [0, 0.1, 0.19, 0.27, 0.37, 0.52, 0.65, 0.75, 0.83, 0.92, 1], fein=(150, 150), eben=((1, 0, 0), (0, 0, -1)))
    if not b.hoch:
        return
    b.mit('tuch', farbe=0x2f4a3a, rau=0.7, faden=420)      # umgenähter Saum
    for a, c in ((0.0, 0.035), (0.965, 1.0)):
        b.flaeche(lambda u, v, a=a, c=c: ort(a + (c - a) * u, v, 0.0012), 2, 2, fein=(6, 150), nur='hoch')
        b.flaeche(lambda u, v, a=a, c=c: ort(u, a + (c - a) * v, 0.0012), 2, 2, fein=(150, 6), nur='hoch')
    b.mit('messing', rau=0.25, alt=0.5)
    for x in (-0.33, -0.11, 0.11, 0.33):
        for z in (-0.3, 0.3):
            with b.bei(x, float(hoch(np.array(x), np.array(z))) + 0.001, z):
                b.dreh([(0.013, 0, 's'), (0.0125, 0.0025, 'g'), (0.008, 0.003, 'g'), (0.0065, 0.0005, 's')], 32, nur='hoch')
    b.mit('tuch', farbe=0xd9b36a, rau=0.8, faden=260)
    for quer in (0, 1):
        t = np.linspace(-0.355, 0.355, 60) if not quer else np.linspace(-0.325, 0.325, 60)
        h = hoch(t, np.zeros(60) + 0.01) if not quer else hoch(np.zeros(60) + 0.02, t)
        h = np.maximum.reduce([np.interp(t, [t[0], -0.2, 0.2, t[-1]], [0.008, 0.166, 0.166, 0.008]), h + 0.003])
        b.rohr([(float(q), float(y), 0.01) if not quer else (0.02, float(y), float(q)) for q, y in zip(t, h)], 0.0062, 12, nur='hoch')
    with b.bei(0.02, 0.176, 0.01):      # der Knoten
        b.mass(1, 0.5, 0.8)
        b.kugel(0.019, 24, 12, nur='hoch')


# ---------- Regal, Palette, Kiste ----------
@S.modell(kachel=352, aus=0.008, ao=0.06, offen=0.05)
def regalrahmen(b):
    """Seitenrahmen des Steckregals: 0.9 tief (z), 1.85 hoch, 0.06 breit, vorne (+z) und hinten ein gelochter Pfosten, dazwischen Streben. Mitte im Ursprung."""
    b.mit('lack', **STAHLGRUEN)
    for s in (-1, 1):
        z = s * 0.415
        b.kasten(-0.03, 0.012, z - 0.03, 0.03, 1.85, z + 0.03, 0.004, ohne='u', wichtig=1.3 if s > 0 else 0.7)
        b.kasten(-0.055, 0, z - 0.055, 0.055, 0.014, z + 0.055, 0.003, ohne='u', wichtig=0.6)
    for y in (0.12, 0.96, 1.77):
        b.kasten(-0.014, y - 0.02, -0.386, 0.014, y + 0.02, 0.386, 0.002, wichtig=0.6)
    for y, d in ((0.14, 1), (0.98, -1)):
        l = math.hypot(0.77, 0.77)
        with b.lage():
            b.schieb(0, y + 0.385, 0).drehX(-d * math.pi / 4)
            b.kasten(-0.01, -0.016, -l / 2, 0.01, 0.016, l / 2, 0.002, ohne='', wichtig=0.6)
    if not b.hoch:
        return
    for s in (-1, 1):      # Langlöcher vorne und seitlich, Schrauben in Messing
        for i in range(25):
            y = 0.09 + i * 0.07
            b.mit('farbe', farbe=0x0a1712, rau=0.95)
            for d in (-0.0135, 0.0135) if i % 2 else (0,):
                with vorne(b, y, s * 0.445 + (0.0 if s > 0 else -0.0006), d):
                    b.zug([('zu', 0), (0, 0, 's'), (0, 0.0006, 's'), ('zu', 0.0006)], Rechteck(0.0052, 0.013, 0.005, 6), nur='hoch')
            for q in (-1, 1):
                with b.lage():
                    b.schieb(q * 0.03, y, s * 0.415).drehZ(-q * P2)
                    b.zug([('zu', 0), (0, 0, 's'), (0, 0.0006, 's'), ('zu', 0.0006)], Rechteck(0.012, 0.0052, 0.005, 6), nur='hoch')
        b.mit('messing', rau=0.22, alt=0.4)
        for y in (0.235, 1.015, 1.775):
            with vorne(b, y, 0.445):
                niete(b, 0.013, 0.6)
            for q in (-1, 1):
                with b.lage():
                    b.schieb(q * 0.03, y, s * 0.415).drehZ(-q * P2)
                    niete(b, 0.012, 0.6)


@S.modell(kachel=320, aus=0.006, ao=0.05)
def regalbrett(b):
    """Ein Feld des Regals: drei Bohlen, 0.74 breit (x), 0.88 tief, 0.05 dick, oben bei y = 0, vorne (+z) ein Träger aus grünem Blech darunter."""
    r = np.random.default_rng(4)
    if b.hoch:
        z = -0.44
        for i, w in enumerate((0.3, 0.29, 0.29)):
            h = r.uniform(0.94, 1.05)
            b.mit('holz', farbe=tuple(min(255, c * h) for c in (0xdc, 0x9c, 0x50)), maser='x', rau=0.5, aeste=0.5)
            b.kasten(-0.37, -0.05, z + 0.0012, 0.37, -0.0006 * (i % 2), z + w - 0.0012, 0.004, nur='hoch')
            z += w
        b.mit('stahl', rau=0.3, alt=0.6)
        for x in (-0.335, 0.335):
            for q in (-0.36, -0.22, -0.07, 0.07, 0.22, 0.36):
                with b.bei(x, 0, q):
                    schraube(b, 0.0075, q * 20, ('stahl', dict(rau=0.3, alt=0.6)))
    b.mit('holz', farbe=0xdc9c50, maser='x', rau=0.5)
    b.kasten(-0.37, -0.05, -0.44, 0.37, 0, 0.44, 0.004, nur='spiel')
    b.mit('lack', **STAHLGRUEN)
    b.kasten(-0.37, -0.105, 0.385, 0.37, -0.05, 0.425, 0.003, ohne='o', wichtig=0.8)


@S.modell(kachel=272, aus=0.008, ao=0.08, offen=0.2)
def transportkiste(b):
    """Holzkiste mit Eckleisten: 0.6 breit, 0.32 hoch, 0.48 tief, steht auf y = 0. Vorne «MUNCLER» und die Ente."""
    X, Z, H = 0.3, 0.24, 0.32
    b.mit('holz', farbe=0xc98d4c, maser='x', rau=0.6)
    b.kasten(-X + 0.014, 0.006, -Z + 0.014, X - 0.014, H - 0.008, Z - 0.014, 0.002, ohne='u')
    if b.hoch:      # Bretter
        for s in (-1, 1):
            for i in range(4):
                y = 0.008 + i * 0.077
                b.mit('holz', farbe=(0xc78a48, 0xd09654, 0xbd8142, 0xcb904e)[(i + (s > 0)) % 4], maser='x', rau=0.6, aeste=0.6)
                a, c = sorted((s * (Z - 0.018), s * (Z - 0.013)))
                b.kasten(-X + 0.013, y, a, X - 0.013, y + 0.0755, c, 0.002, nur='hoch')
                b.mit('holz', farbe=(0xc78a48, 0xd09654, 0xbd8142, 0xcb904e)[(i + 2) % 4], maser='z', rau=0.6)
                a, c = sorted((s * (X - 0.018), s * (X - 0.013)))
                b.kasten(a, y, -Z + 0.013, c, y + 0.0755, Z - 0.013, 0.002, nur='hoch')
        for i in range(4):
            b.mit('holz', farbe=(0xd09654, 0xc78a48, 0xd8a05c, 0xbd8142)[i], maser='x', rau=0.6)
            b.kasten(-X + 0.013, H - 0.012, -Z + 0.014 + i * 0.113, X - 0.013, H - 0.007, -Z + 0.0125 + (i + 1) * 0.113, 0.002, nur='hoch')
    b.mit('holz', farbe=0xe0a862, maser='y', rau=0.55)
    for x in (-X, X):
        for z in (-Z, Z):
            q = [sorted((x, x - math.copysign(0.052, x))), sorted((z, z - math.copysign(0.052, z)))]
            b.kasten(q[0][0], 0, q[1][0], q[0][1], H, q[1][1], 0.003, ohne='u')
    b.mit('holz', farbe=0xe0a862, maser='x', rau=0.55)
    for s in (-1, 1):
        for y in (0.001, H - 0.054):
            a, c = sorted((s * Z, s * (Z - 0.02)))
            b.kasten(-X + 0.052, y, a, X - 0.052, y + 0.052, c, 0.003, wichtig=0.8)
            a, c = sorted((s * X, s * (X - 0.02)))
            b.kasten(a, y, -Z + 0.052, c, y + 0.052, Z - 0.052, 0.003, wichtig=0.6)
    if b.hoch:
        for s in (-1, 1):
            for x in (-X + 0.026, X - 0.026):
                for y in (0.027, H - 0.027):
                    with vorne(b, y, Z, x) if s > 0 else b.lage():
                        if s < 0:
                            b.schieb(x, y, -Z).drehX(-P2)
                        b.mit('stahl', rau=0.3, alt=0.7)
                        niete(b, 0.011, 0.5)
        wort(b, 0x5a3416, 'MUNCLER', 0.05, 0.16, Z - 0.0128, 0.05, tief=0.0005, rau=0.9)
        b.mit('farbe', farbe=0x5a3416, rau=0.9)
        with b.bei(-0.16, 0.155, Z - 0.0128):
            ente(b, breit=0.12, dick=0.004)


# ---------- Ladewagen ----------
def _rolle(b, vor):
    """Lenkrolle: Das Rad steht auf y = 0, oben die Platte bei y = 0.215."""
    b.mit('stahl', rau=0.32, alt=0.6, farbe=0xb8b0a4)
    b.kasten(-0.05, 0.2, -0.045, 0.05, 0.216, 0.045, 0.003, ohne='o', wichtig=0.4)
    for s in (-1, 1):
        z0, z1 = sorted((s * 0.03, s * 0.037))
        seitlich_ = [(-0.034, 0.2), (0.034, 0.2), (0.02, 0.07), (-0.02, 0.07)]
        with vorne(b, 0, z0):
            b.zug([('zu', 0), (0, 0, 's'), (0, z1 - z0, 's'), ('zu', z1 - z0)], Vieleck([(x, -y) for x, y in seitlich_]), wichtig=0.5)
    with b.lage():
        b.schieb(0, 0.088, -0.024).drehX(P2)
        b.mit('gummi')
        b.dreh([(0.07, 0, 's'), (0.082, 0.004, 'g'), (0.088, 0.016, 'g'), (0.088, 0.032, 'g'), (0.082, 0.044, 'g'), (0.07, 0.048, 's')], 14)
        b.mit('kunststoff', farbe=0xd8cbb0, rau=0.35)
        for y, r in ((0.004, -1), (0.044, 1)):
            b.dreh([(0.07, y, 's'), (0.0, y, 's')] if r > 0 else [(0, y), (0.07, y, 's')], 14, wichtig=0.4)
    b.mit('messing', rau=0.22, alt=0.4)
    with vorne(b, 0.088, 0.037):
        b.dreh([(0.017, 0, 's'), (0.0165, 0.006, 'g'), (0.009, 0.0125, 'g'), (0, 0.0135)], 8, wichtig=0.6)


@S.modell(kachel=672, aus=0.01, ao=0.12)
def ladewagen(b):
    """Der gelbe Ladewagen: 2.55 breit, 0.82 tief, die Ladefläche bei y = 0.32, der Bügel links. Drei cremeweisse Felder um x = −0.82, 0, 0.82."""
    X, Z, D = 1.275, 0.41, 0.32
    b.mit('lack', farbe=GELB, abrieb=0.5, rau=0.2)
    u = Rechteck(X, Z, 0.075, 4)
    b.zug([('zu', 0.218), Wechsel(wichtig=0.12), (-0.012, 0.218, 's'), Wechsel(wichtig=1), (0, 0.226, 'g'), (0.002, 0.24, 'n'), (0.002, 0.31, 'v'), (-0.004, 0.329, 'g'), (-0.018, 0.334, 'g'), (-0.036, 0.33, 'g'), (-0.044, 0.318, 's')], u)
    if b.hoch:      # Bretter der Länge nach, darauf die Felder
        z = -Z + 0.043
        for i in range(6):
            b.mit('holz', farbe=(0xc77f42, 0xd08a4b, 0xbf773b, 0xcc8547, 0xc57c3f, 0xd38f50)[i], maser='x', rau=0.42, glanz=0.2, aeste=0.4)
            b.kasten(-X + 0.043, 0.3, z + 0.0007, X - 0.043, D - 0.0005 * (i % 2), z + 0.1217, 0.0025, nur='hoch')
            z += 0.1223
        b.mit('gestrichen', farbe=WEISS, maser='x', rau=0.45, abrieb=0.7, grund=0xc77f42)
        for x in (-0.82, 0, 0.82):
            b.zug([(0, D - 0.001, 's'), (0, D + 0.0009, 's'), (-0.03, D + 0.0009, 's'), (-0.03, D - 0.001, 's')], Rechteck(0.36, 0.325, 0.03, 6, x, 0), nur='hoch')
    b.mit('holz', farbe=0xc98246, maser='x', rau=0.42)
    b.kasten(-X + 0.043, D - 0.01, -Z + 0.043, X - 0.043, D, Z - 0.043, 0, nur='spiel', ohne='u', wichtig=1.3)
    # Bügel: zwei Rohre, oben rund verbunden, unten in Hülsen
    b.mit('lack', farbe=GELB, abrieb=0.5, rau=0.2)
    x, h = -X + 0.03, 1.0
    b.rohr([(x, 0.3, 0.32), (x - 0.03, 0.6, 0.32), (x - 0.062, h - 0.15, 0.318), (x - 0.074, h - 0.045, 0.28), (x - 0.079, h, 0.18), (x - 0.079, h, -0.18), (x - 0.074, h - 0.045, -0.28), (x - 0.062, h - 0.15, -0.318), (x - 0.03, 0.6, -0.32), (x, 0.3, -0.32)], 0.025, 8, zu='keins', wichtig=0.9)
    b.mit('gummi')
    for s in (-1, 1):
        b.rohr([(x + 0.003, 0.318, s * 0.32), (x - 0.007, 0.4, s * 0.32)], 0.034, 8, zu='ende', wichtig=0.4)
    for x in (-1.05, 1.05):
        for z in (-0.3, 0.3):
            with b.bei(x, 0.0, z):
                if z < 0:
                    b.drehY(math.pi)
                _rolle(b, 1)
    if b.hoch:
        b.mit('messing', rau=0.2, alt=0.35)
        for x in (-1.13, 1.13):
            with vorne(b, 0.275, Z + 0.002, x):
                niete(b, 0.02, 0.5)
        for s in (-1, 1):
            with b.lage():
                b.drehY(0 if s > 0 else math.pi).schieb(0.41, 0.275, Z + 0.002)
                b.mit('farbe', farbe=0x3a2408, rau=0.6)
                schrift(b, 'MUNCLER AG', 0.042, 0.0006)


# ---------- Tor, Rampe, Poller ----------
@S.modell(kachel=432, aus=0.012, ao=0.12, offen=0.1)
def rolltor(b):
    """Der Kasten des Rolltors mit Trommel, Schienen und dem Rest des Panzers: Öffnung ±1.4, 2.08 hoch, das Ganze 2.42 hoch, die Wand liegt bei z = 0."""
    b.mit('stahl', rau=0.36, alt=0.7, farbe=0x8f8a80)
    with b.lage():      # Trommel
        b.schieb(-1.5, 2.27, 0.13).drehZ(-P2)
        b.dreh([(0.122, 0, 's'), (0.122, 0.08, 's'), (0.115, 0.084, 's'), (0.115, 2.916, 's'), (0.122, 2.92, 's'), (0.122, 3.0, 's')], 12)
    b.mit('stahl', rau=0.4, alt=0.8, farbe=0x6f6a62)
    for s in (-1, 1):
        x0, x1 = sorted((s * 1.5, s * 1.55))
        b.kasten(x0, 2.1, 0, x1, 2.43, 0.27, 0.004, wichtig=0.7)
        x0, x1 = sorted((s * 1.4, s * 1.52))
        b.kasten(x0, 0, 0, x1, 2.12, 0.075, 0.004, ohne='uo', wichtig=0.9)
    # der Rest des Panzers: Lamellen und Abschlussleiste
    rillen = lambda u, v: np.stack([(u - 0.5) * 2.8, 2.08 + 0.17 * v, 0.045 + 0.008 * np.abs(np.sin(v * math.pi * 4))], -1)
    b.mit('stahl', rau=0.34, strich='x', alt=0.6, farbe=0xa09a90)
    b.flaeche(rillen, 1, 1, fein=(4, 96), eben=((1, 0, 0), (0, 1, 0)))
    b.mit('gummi')
    b.kasten(-1.4, 2.05, 0.02, 1.4, 2.085, 0.075, 0.004, wichtig=0.5)
    if b.hoch:
        b.mit('stahl', rau=0.3, alt=0.7)
        for s in (-1, 1):
            for y in (0.12, 0.7, 1.3, 1.9):
                with vorne(b, y, 0.075, s * 1.46):
                    niete(b, 0.012, 0.6)
            for y in (2.16, 2.37):
                with b.lage():
                    b.schieb(s * 1.55, y, 0.06).drehZ(-s * P2)
                    niete(b, 0.012, 0.6)
            for y in np.arange(0.1, 2.0, 0.27):      # gelb-schwarz, unten abgewetzt
                feld(b, 0xe9a51f, s * 1.46 - 0.018, y, s * 1.46 + 0.018, y + 0.13, 0.075, rau=0.4)


@S.modell(kachel=176, aus=0.006, offen=0.2)
def poller(b):
    """Schwarz-gelber Poller: 0.92 hoch, Halbmesser 0.075, mit Fussplatte."""
    b.mit('stahl', rau=0.4, alt=0.8, farbe=0x7a746a)
    b.kasten(-0.11, 0, -0.11, 0.11, 0.014, 0.11, 0.003, ohne='u', wichtig=0.4)
    p, n = [(0.075, 0.013, 's')], 6
    for i in range(n):
        y = 0.013 + (i + 1) * 0.142
        p += [Wechsel('lack', farbe=GELB if i % 2 else 0x1c1a19, abrieb=0.6, rau=0.24), (0.075, y, 's')] if i < n - 1 else [Wechsel('lack', farbe=GELB, abrieb=0.5, rau=0.22), (0.075, 0.875, 'g'), (0.063, 0.908, 'g'), (0.035, 0.922, 'g'), (0, 0.925)]
    if b.hoch:
        b.dreh(p, 12)
    else:
        b.mit('lack', farbe=GELB)
        b.dreh([(0.075, 0.013, 's'), (0.075, 0.875, 'g'), (0.063, 0.908, 'g'), (0.035, 0.922, 'g'), (0, 0.925)], 12)
    if b.hoch:
        for x in (-0.085, 0.085):
            for z in (-0.085, 0.085):
                with b.bei(x, 0.014, z):
                    b.mit('stahl', rau=0.3, alt=0.7)
                    niete(b, 0.012, 0.6)


@S.modell(kachel=336, aus=0.006, offen=0.5)
def rampe(b):
    """Die Rampe: 1.24 breit, steigt von z = 0.85 (y = 0) nach z = 0 auf y = 0.3. Riffelblech mit Querrippen, links und rechts eine gelbe Kante."""
    X, L, H = 0.62, 0.85, 0.3
    l, w = math.hypot(L, H), math.atan2(H, L)
    b.mit('stahl', rau=0.4, alt=0.8, farbe=0x9b958b)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 2 * (X - 0.03), H * v, L * (1 - v)], -1), 1, 2, fein=(40, 40), eben=((1, 0, 0), (0, math.sin(w), -math.cos(w))))
    b.mit('lack', farbe=0xe9a51f, abrieb=0.7, rau=0.3)
    for s in (-1, 1):
        x0, x1 = sorted((s * X, s * (X - 0.035)))
        seitlich(b, 0.003, x0, x1, [(L, 0.0), (0.0, H + 0.02), (0.0, 0.0)], wichtig=0.6)
        with b.lage():
            b.schieb(s * (X - 0.0175), 0.0, L).drehX(w)
            b.kasten(-0.0175, 0, -l, 0.0175, 0.026, 0, 0.003, ohne='u', wichtig=0.8)
    if b.hoch:
        with b.lage():
            b.schieb(0, 0, L).drehX(w)
            b.mit('stahl', rau=0.3, alt=0.7, farbe=0xb5afa4)
            for i in range(9):
                z = -0.07 - i * 0.095
                b.kasten(-X + 0.04, 0, z - 0.011, X - 0.04, 0.0055, z + 0.011, 0.002, nur='hoch')
            for i in range(9):
                for j in range(17):
                    with b.lage():
                        b.schieb(-0.56 + j * 0.07 + (i % 2) * 0.0, 0.0004, -0.118 - i * 0.095).drehY(0.75 if (i + j) % 2 else -0.75).mass(1, 0.25, 0.3)
                        b.kugel(0.017, 12, 6, von=0.0, nur='hoch')


# ---------- Lieferwagen ----------
def _bogen(t, x, y0, yk, yt, n=3.2, a=0.16):
    """Umriss wie ein Brotlaib von unten rechts über das Dach nach unten links. t: 0…1, a: Anteil der geraden Seiten. → x, y"""
    t = np.asarray(t, float)
    w = np.clip((t - a) / (1 - 2 * a), 0, 1) * math.pi
    c, s = np.cos(w), np.sin(w)
    px = x * np.sign(c) * np.abs(c) ** (2 / n)
    py = np.where(t < a, y0 + (yk - y0) * t / a, np.where(t > 1 - a, y0 + (yk - y0) * (1 - t) / a, yk + (yt - yk) * np.abs(s) ** (2 / n)))
    return px, py


@S.modell(kachel=848, aus=0.02, ao=0.25, offen=0.75)
def lieferwagen(b):
    """Der Lieferwagen der Muncler AG, von hinten: Die Ladekante liegt bei z = 0 auf y = 0.3, er steht nach −z (3.5 lang), ±1.0 breit, 2.13 hoch (er muss unter das Rolltor passen). Der Laderaum ist 1.85 tief und offen, die Türen sind eigene Teile."""
    A = 0.16
    knick = [0, A] + [A + (1 - 2 * A) * q for q in (0.045, 0.12, 0.2, 0.29, 0.4, 0.5, 0.6, 0.71, 0.8, 0.88, 0.955)] + [1 - A, 1]
    innen, aussen = (0.8, 0.95, 1.44, 1.79), (1.0, 0.95, 1.42, 2.13)
    creme, gruen = ('lack', dict(farbe=0xf1dfb8, abrieb=0.12, rau=0.2)), ('lack', dict(farbe=0x1f5a3f, abrieb=0.25, rau=0.18))

    def ring(p):
        """Fläche zwischen zwei Umrissen: p ist eine Liste (Anteil von innen nach aussen, z)."""
        k, zz = [q[0] for q in p], [q[1] for q in p]
        st = np.linspace(0, 1, len(p))

        def f(u, v):
            m, z = np.interp(v, st, k), np.interp(v, st, zz)
            (xi, yi), (xa, ya) = _bogen(u, *innen, a=A), _bogen(u, *aussen, a=A)
            return np.stack([xi + (xa - xi) * m, yi + (ya - yi) * m, z], -1)
        return f
    # Dach und Seiten oben: Laibung, Heck, Rundung, Flanke
    mit(b, creme)
    b.flaeche(ring([(0, -0.09), (0, 0)]), knick, 1, fein=(160, 6), wende=True, wichtig=0.6)
    b.flaeche(ring([(0, 0), (0.62, 0)]), knick, 1, fein=(160, 12), wende=True, wichtig=1.2)
    b.flaeche(ring([(0.62, 0), (0.9, -0.022), (1.0, -0.085)]), knick, [0, 0.5, 1], fein=(160, 24), wende=True)
    b.flaeche(ring([(1, -0.085), (1, -2.35)]), knick, 1, fein=(160, 40), wende=True, wichtig=0.32)
    b.flaeche(ring([(1, -2.35), (0.97, -2.7), (0.6, -3.1), (-0.6, -3.3)]), knick, 3, fein=(120, 30), wende=True, wichtig=0.08)
    # unten: grün, mit dem Knick der Zierleiste
    mit(b, gruen)
    for s in (-1, 1):
        for z0, z1, x0, x1, w in ((-0.09, 0, 0.8, 0.8, 0.5), (0, 0, 0.8, 0.924, 1.2)):
            f = lambda u, v, z0=z0, z1=z1, x0=x0, x1=x1, s=s: np.stack([s * (x0 + (x1 - x0) * v), 0.2 + 0.75 * u, z0 + (z1 - z0) * v], -1)
            b.flaeche(f, 1, 1, fein=(20, 8), wende=s > 0, wichtig=w)
        rund = lambda u, v, s=s: np.stack([s * np.interp(v, [0, 0.5, 1], [0.924, 0.98, 1.0]), 0.2 + 0.75 * u, np.interp(v, [0, 0.5, 1], [0, -0.022, -0.085])], -1)
        b.flaeche(rund, 1, [0, 0.5, 1], fein=(20, 24), wende=s > 0)
        b.flaeche(lambda u, v, s=s: np.stack([0 * u + s, 0.2 + 0.75 * u, -0.085 - 3.2 * v], -1), 1, 1, fein=(20, 60), wende=s > 0, wichtig=0.3)
    b.mit('farbe', farbe=0x15120f, rau=0.9)
    b.kasten(-0.99, 0.2, -3.3, 0.99, 0.26, -0.02, 0, ohne='o', wichtig=0.03)
    # Ladekante und Stossstangen
    b.mit('stahl', rau=0.3, alt=0.6)
    b.kasten(-0.8, 0.26, -0.12, 0.8, 0.301, 0.012, 0.004, ohne='u', wichtig=0.9)
    b.mit('stahl', rau=0.16, alt=0.3)
    for s in (-1, 1):
        b.rohr([(s * 0.64, 0.24, 0.035), (s * 0.72, 0.24, 0.05), (s * 0.95, 0.24, 0.045), (s * 1.045, 0.24, -0.03), (s * 1.05, 0.24, -0.2)], [0.04, 0.05, 0.05, 0.05, 0.045], 8, wichtig=0.8)
    # Laderaum: Bretterboden, helle Wände mit Leisten, die Decke gewölbt
    zi = -1.85
    b.mit('holz', farbe=0xb87f48, maser='z', rau=0.6)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 1.72, 0 * u + 0.3, -0.05 + (zi + 0.05) * v], -1), 1, 2, fein=(20, 40), eben=((1, 0, 0), (0, 0, -1)), wichtig=0.9)
    raum = (0.86, 0.3, 1.5, 1.9)
    b.mit('lack', farbe=0xd9cba8, abrieb=0.5, rau=0.4)

    def tunnel(u, v):
        x, y = _bogen(u, *raum, a=A)
        return np.stack([x, y, -0.09 + (zi + 0.09) * v], -1)
    b.flaeche(tunnel, knick, 2, fein=(140, 40), wichtig=0.5)

    def schott(u, v):
        x, y = _bogen(u, *raum, a=A)
        return np.stack([x * v, 1.2 + (y - 1.2) * v, 0 * u + zi], -1)
    b.flaeche(schott, knick, 1, fein=(140, 20), eben=((1, 0, 0), (0, 1, 0)), wende=True, wichtig=0.6)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 1.72 * v, 1.2 - 0.9 * v, 0 * u + zi], -1), 1, 1, fein=(20, 20), eben=((1, 0, 0), (0, 1, 0)), wende=True, wichtig=0.6)
    # zwischen Öffnung (0.8) und Laderaum (0.86) die Rückseite des Rahmens
    b.mit('lack', farbe=0xc9ba96, abrieb=0.4, rau=0.4)

    def rueck(u, v):
        (xi, yi), (xa, ya) = _bogen(u, 0.8, 0.3, 1.44, 1.79, a=A), _bogen(u, *raum, a=A)
        return np.stack([xi + (xa - xi) * v, yi + (ya - yi) * v, 0 * u - 0.09], -1)
    b.flaeche(rueck, knick, 1, fein=(120, 6), wichtig=0.15)
    # Räder: von hinten sieht man die Laufflächen unter dem Wagen
    for s in (-1, 1):
        for z, w in ((-0.8, 0.8), (-2.7, 0.2)):
            with b.lage():
                b.schieb(s * 0.8, 0.33, z).drehZ(-s * P2)
                b.mit('gummi')
                b.dreh([(0.26, -0.1, 's'), (0.31, -0.095, 'g'), (0.33, -0.07, 'g'), (0.33, 0.12, 'g'), (0.31, 0.165, 'g'), (0.26, 0.17, 's')], 7, start=(0 if s > 0 else math.pi) - 1.25, bogen=2.5, wichtig=w * 0.6)      # nur unten: Oben ragte es in den Laderaum
    # Seitenspiegel
    for s in (-1, 1):
        b.mit('stahl', rau=0.16, alt=0.2)
        b.rohr([(s * 0.99, 1.35, -2.3), (s * 1.12, 1.42, -2.28)], 0.012, 4, zu='keins', wichtig=0.4)
        with b.lage():
            b.schieb(s * 1.16, 1.46, -2.28).mass(0.75, 1.15, 0.4)
            b.kugel(0.1, 8, 4, wichtig=0.5)
    # Schlusslichter
    for s in (-1, 1):
        with vorne(b, 0.72, 0.0, s * 0.875):
            b.mit('stahl', rau=0.14, alt=0.2)
            b.dreh([(0.062, 0, 's'), (0.06, 0.012, 'g'), (0.05, 0.013, 's')], 12, wichtig=0.8)
            b.mit('lack', farbe=0xe2331f, abrieb=0, rau=0.1)
            b.dreh([(0.05, 0.012, 's'), (0.042, 0.03, 'g'), (0.022, 0.041, 'g'), (0, 0.044)], 12)
        b.mit('lack', farbe=0xf08a1c, abrieb=0, rau=0.12)
        with vorne(b, 0.56, 0.0, s * 0.875):
            b.dreh([(0.034, 0, 's'), (0.032, 0.012, 'g'), (0.018, 0.02, 'g'), (0, 0.022)], 8, wichtig=0.7)
    if not b.hoch:
        return
    # Zierleiste zwischen Creme und Grün, die Ente über der Öffnung, der Name darunter
    b.mit('messing', rau=0.18, alt=0.2)
    for s in (-1, 1):
        weg = [(s * 0.8, 0.95, 0.001), (s * 0.924, 0.95, 0.001), (s * 0.982, 0.95, -0.022), (s * 1.001, 0.95, -0.09), (s * 1.001, 0.95, -3.2)]
        b.rohr(weg, 0.012, 16, nur='hoch')
    with b.bei(0, 1.95, 0.0):
        b.mit('messing', rau=0.18, alt=0.15)
        ente(b, True, breit=0.23, dick=0.012)
    for s in (-1, 1):
        wort(b, 0x1f5a3f, 'MUNCLER' if s < 0 else 'AG', s * 0.33, 1.925, 0.0, 0.085, tief=0.0015, rau=0.3)
        b.mit('stahl', rau=0.16, alt=0.2)      # Scharniere der offenen Türen
        for y in (0.58, 1.4):
            b.rohr([(s * 0.86, y - 0.05, 0.004), (s * 0.86, y + 0.05, 0.004)], 0.014, 16, nur='hoch')
        # Seite: Fenster und Tür des Fahrerhauses, Türgriff, Radlauf
        b.mit('scheibe', farbe=0x4b6470)
        x0, x1 = sorted((s * 0.996, s * 1.0035))
        b.kasten(x0, 1.08, -2.95, x1, 1.58, -2.3, 0.002, nur='hoch')
        b.mit('farbe', farbe=0x2a2018, rau=0.9)
        x0, x1 = sorted((s * 0.996, s * 1.0015))
        for z in (-2.2, -3.02):
            b.kasten(x0, 0.4, z - 0.004, x1, 1.66, z + 0.004, 0, nur='hoch')
        for z in (-0.8, -2.7):
            with b.lage():
                b.schieb(s * 0.998, 0.33, z).drehZ(-s * P2)
                b.mit('farbe', farbe=0x100d0b, rau=0.95)
                b.dreh([(0, 0.0), (0.39, 0.0, 's'), (0.39, 0.0035, 's'), (0, 0.0035)], 64, nur='hoch')
                b.mit('gummi')
                b.dreh([(0.2, 0.003, 's'), (0.21, 0.007, 'g'), (0.32, 0.007, 'g'), (0.33, 0.003, 's')], 64, nur='hoch')
                b.mit('stahl', rau=0.16, alt=0.2)
                b.dreh([(0.19, 0.003, 's'), (0.18, 0.008, 'g'), (0.1, 0.006, 'g'), (0.06, 0.012, 'g'), (0, 0.014)], 64, nur='hoch')
    # Laderaum: Fugen im Boden, Leisten an den Wänden, eine Lampe
    b.mit('farbe', farbe=0x4a2c16, rau=0.95)
    for i in range(1, 8):
        b.kasten(-0.86 + i * 0.215 - 0.002, 0.2995, zi, -0.86 + i * 0.215 + 0.002, 0.3006, -0.06, 0, nur='hoch')
    b.mit('holz', farbe=0xb87f48, maser='z', rau=0.6)
    for s in (-1, 1):
        for y in (0.62, 1.12):
            x0, x1 = sorted((s * 0.862, s * 0.842))
            b.kasten(x0, y - 0.03, zi, x1, y + 0.03, -0.1, 0.003, nur='hoch')
    b.mit('lack', farbe=0xc9ba96, abrieb=0.4, rau=0.4)
    for z in (-0.5, -0.95, -1.4):
        weg = [(float(x) * 0.992, float(y) - 0.006 * (y > 1.7), z) for x, y in zip(*_bogen(np.linspace(0.02, 0.98, 60), *raum, a=A))]
        b.rohr(weg, 0.018, 12, nur='hoch')


@S.modell(kachel=336, aus=0.008, ao=0.12)
def wagentuer(b):
    """Eine Hecktür des Lieferwagens: Scharnier bei x = 0, 0.6 breit nach +x, von y = 0.32 bis 1.77, aussen +z, innen −z. Oben aussen rund."""
    d = 0.022
    ecken = [(0, 0.32), (0.6, 0.32), (0.6, 1.77), (0.3, 1.75), (0.1, 1.67), (0.0, 1.5)]
    # untere Hälfte grün, obere cremeweiss; innen alles cremeweiss
    unten = [(0, 0.32), (0.6, 0.32), (0.6, 0.95), (0, 0.95)]
    oben = [(0, 0.95), (0.6, 0.95)] + ecken[2:]
    for teil, f in ((unten, dict(farbe=0x1f5a3f, abrieb=0.25, rau=0.18)), (oben, dict(farbe=0xf1dfb8, abrieb=0.12, rau=0.2))):
        with vorne(b, 0, 0):
            b.mit('lack', **f)
            b.zug([(0, 0, 's'), (0, d - 0.004, 'v'), (-0.004, d, 'n'), ('zu', d)], Vieleck([(x, -y) for x, y in teil]), nur='hoch')
    b.mit('lack', farbe=0xf1dfb8, abrieb=0.12, rau=0.2)
    with vorne(b, 0, 0):
        b.zug([(0, -d, 's'), (0, d, 's'), ('zu', d)], Vieleck([(x, -y) for x, y in ecken]), nur='spiel')
    with b.lage():      # Innenseite
        b.drehX(-P2)
        b.mit('lack', farbe=0xe6d5ae, abrieb=0.3, rau=0.28)
        b.zug([(0, 0, 's'), (0, d - 0.004, 'v'), (-0.004, d, 'n'), ('zu', d)], Vieleck([(x, y) for x, y in ecken]), nur='hoch')
        b.zug([(0, d, 's'), ('zu', d)], Vieleck([(x, y) for x, y in ecken]), nur='spiel')
    if not b.hoch:
        return
    for s in (-1, 1):      # Fenster mit Gummi, Rahmen, Griff
        with b.lage():
            if s < 0:
                b.mass(1, 1, -1)
            with vorne(b, 1.35, d, 0.32):
                b.mit('gummi')
                b.zug([(0.022, -0.002, 's'), (0.02, 0.007, 'g'), (0.0, 0.007, 'g'), (-0.004, -0.001, 's')], Rechteck(0.19, 0.18, 0.05, 8), nur='hoch')
                b.mit('scheibe', farbe=0x6f8f9c)
                b.zug([(0, 0.0012, 's'), ('zu', 0.0012)], Rechteck(0.19, 0.18, 0.05, 8), nur='hoch')
            b.mit('messing', rau=0.18, alt=0.25)
            if s > 0:
                b.rohr([(0.0, 0.95, d), (0.6, 0.95, d)], 0.011, 16, nur='hoch')
                with vorne(b, 0.83, d, 0.52):
                    b.zug([(0.02, 0, 's'), (0.018, 0.006, 'g'), (0, 0.007, 'g'), ('zu', 0.007)], Rechteck(0.012, 0.05, 0.01, 6), nur='hoch')
            else:      # innen: zwei Sicken und das Netz für die Schürzen
                b.mit('lack', farbe=0xd2c198, abrieb=0.4, rau=0.3)
                with vorne(b, 0.64, d, 0.3):
                    b.zug([(0.0, -0.001, 's'), (-0.006, 0.006, 'g'), (-0.03, 0.006, 'g'), (-0.036, -0.001, 's')], Rechteck(0.24, 0.26, 0.03, 6), nur='hoch')
                b.mit('tuch', farbe=0x7a4a26, faden=400)
                for i in range(9):
                    b.rohr([(0.1 + i * 0.05, 0.46, d), (0.1 + i * 0.05, 0.86, d)], 0.0025, 8, nur='hoch')
                    if i < 8:
                        b.rohr([(0.08, 0.47 + i * 0.052, d), (0.52, 0.47 + i * 0.052, d)], 0.0025, 8, nur='hoch')


# ---------- Tafel, Theke, Schilder ----------
@S.modell(kachel=688, aus=0.008, ao=0.06, offen=0.6)
def einsatztafel(b):
    """Das Anschlagbrett: 2.35 breit, 1.4 hoch, unten bei y = 0, die Wand bei z = 0, das Tuch bei z = 0.03. Oben «EINSATZ», unten vier Fassungen für die Lampen (y = 0.19, Abstand 0.24)."""
    X, H = 1.175, 1.4
    b.mit('holz', farbe=0xc07a38, maser='x', rau=0.45)
    if b.hoch:
        r = 0.068
        for y in (0, H - r):
            b.mit('holz', farbe=0xc9823f, maser='x', rau=0.42, glanz=0.2)
            b.kasten(-X, y, 0, X, y + r, 0.055, 0.006, nur='hoch')
        for s in (-1, 1):
            b.mit('holz', farbe=0xbb7534, maser='y', rau=0.42, glanz=0.2)
            x0, x1 = sorted((s * X, s * (X - r)))
            b.kasten(x0, r + 0.0008, 0, x1, H - r - 0.0008, 0.0535, 0.006, nur='hoch')
        for x in (-X + 0.034, X - 0.034):
            for y in (0.034, H - 0.034):
                with vorne(b, y, 0.055, x):
                    schraube(b, 0.012, x + y)
    with vorne(b, H / 2, 0):
        b.zug([(0, 0, 's'), (0, 0.055, 's'), (-0.068, 0.055, 's'), (-0.068, 0.03, 's')], Rechteck(X, H / 2), nur='spiel')
        b.mit('tuch', farbe=0x1c4a34, rau=0.9, faden=520)
        b.zug([(-0.06, 0.03, 's'), ('zu', 0.03)], Rechteck(X, H / 2), wichtig=1.1)
    b.mit('messing', rau=0.2, alt=0.3)
    for i in range(4):
        with vorne(b, 0.19, 0.03, (i - 1.5) * 0.24):
            b.dreh([(0.078, 0, 's'), (0.076, 0.016, 'g'), (0.066, 0.02, 'g'), (0.056, 0.004, 's')], 14)
    if not b.hoch:
        return
    b.mit('farbe', farbe=0xf6e6c2, rau=0.55)
    with b.bei(0, 1.232, 0.03):
        schrift(b, 'EINSATZ', 0.148, 0.004, sperr=1.14)
    for s in (-1, 1):
        feld(b, 0xe0a63a, min(s * 0.6, s * 1.06), 1.226, max(s * 0.6, s * 1.06), 1.238, 0.03, 0.0008)
        feld(b, 0xe0a63a, min(s * 0.56, s * 1.06), 0.186, max(s * 0.56, s * 1.06), 0.194, 0.03, 0.0008)


@S.modell(kachel=416, aus=0.008, ao=0.1, offen=0.2)
def verkaufstheke(b):
    """Die rote Theke des Einkaufs: 1.8 breit, 0.86 hoch, 0.7 tief, die Rückseite bei z = −0.35. Vorne zwei Felder, oben eine Holzplatte."""
    X, Z = 0.9, 0.35
    b.mit('farbe', farbe=0x2a1510, rau=0.7)
    b.kasten(-X + 0.05, 0, -Z, X - 0.05, 0.08, Z - 0.06, 0, ohne='uo', wichtig=0.2)
    b.mit('lack', farbe=0xb0301e, abrieb=0.35, rau=0.24)
    b.kasten(-X + 0.025, 0.08, -Z, X - 0.025, 0.815, Z - 0.03, 0.004, ohne='uo')
    if b.hoch:
        for s in (-1, 1):
            with vorne(b, 0.44, Z - 0.03, s * 0.435):
                b.zug([(0.0, -0.001, 's'), (0, 0.012, 'g'), (-0.006, 0.015, 'g'), (-0.05, 0.015, 's'), (-0.054, 0.006, 'g'), (-0.062, 0.0, 's')], Rechteck(0.415, 0.33, 0.004, 1), nur='hoch')
                b.mit('messing', rau=0.18, alt=0.25)
                b.zug([(-0.058, -0.001, 's'), (-0.0605, 0.005, 'g'), (-0.066, 0.005, 'g'), (-0.0685, -0.001, 's')], Rechteck(0.415, 0.33, 0.004, 1), nur='hoch')
                b.mit('lack', farbe=0xb0301e, abrieb=0.35, rau=0.24)
        for s in (-1, 1):
            with b.bei(s * 0.435, 0.44, Z - 0.03):
                b.mit('messing', rau=0.18, alt=0.2)
                ente(b, True, breit=0.3, dick=0.016)
    b.mit('holz', farbe=0xcf8c48, maser='x', rau=0.32, glanz=0.4)
    b.kasten(-X, 0.815, -Z, X, 0.86, Z, 0.008, weich=True)


@S.modell(kachel=256, aus=0.006, ao=0.05, offen=0.3)
def computer(b):
    """Der alte Computer mit dem Katalog: 0.42 breit, 0.42 hoch, der Bildschirm schaut nach +z, davor die Tastatur. Steht auf y = 0."""
    beige = dict(farbe=0xe6d8b8, rau=0.42)
    b.mit('kunststoff', **beige)
    b.kasten(-0.17, 0, -0.17, 0.17, 0.06, 0.1, 0.006, weich=True, ohne='u', wichtig=0.7)
    b.dreh([(0.075, 0.06, 's'), (0.06, 0.085, 's')], 8, wichtig=0.3)
    # Röhre: vorne gross, hinten schmaler
    with vorne(b, 0.235, 0.1):
        b.zug([('zu', -0.29), Wechsel(wichtig=0.2), (-0.075, -0.29, 's'), Wechsel(wichtig=0.6), (-0.045, -0.12, 's'), (-0.012, -0.1, 's'), Wechsel(wichtig=1), (0, -0.09, 'v'), (0, -0.006, 'v'), (-0.006, 0, 'n'), (-0.036, 0, 's'), Wechsel(wichtig=1.2), (-0.042, -0.012, 's')], Rechteck(0.19, 0.155, 0.02, 1))
        b.mit('farbe', farbe=0x10241a, rau=0.16)
        b.zug([(-0.04, -0.012, 's'), ('zu', -0.012)], Rechteck(0.19, 0.155, 0.02, 1), wichtig=1.5)
    b.mit('kunststoff', **beige)
    with b.lage():
        b.schieb(0, 0.0, 0.2).drehX(0.07)
        b.kasten(-0.2, 0, -0.07, 0.2, 0.022, 0.07, 0.004, ohne='u', wichtig=0.9)
        if b.hoch:
            for j in range(4):
                for i in range(13 - (j == 3) * 6):
                    b.mit('kunststoff', farbe=0xf4ead0 if (i and i < 12) else 0xc9b994, rau=0.4)
                    x = -0.18 + i * 0.0275 + (j == 3) * 0.082
                    b.kasten(x, 0.0218, -0.056 + j * 0.029, x + 0.024, 0.029, -0.031 + j * 0.029, 0.002, nur='hoch')
    if b.hoch:
        wort(b, 0x7dffa8, 'KATALOG', 0, 0.315, 0.088, 0.034, tief=0.0004, rau=0.3)
        for i, l in enumerate((0.2, 0.24, 0.17, 0.22)):
            feld(b, 0x4fc97a, -0.125, 0.278 - i * 0.026, -0.125 + l, 0.286 - i * 0.026, 0.0878, 0.0003, 0.3)
        feld(b, 0xa8ffc8, 0.1, 0.17, 0.118, 0.186, 0.0878, 0.0003, 0.3)
        b.mit('lack', farbe=0x3fae5a, abrieb=0)
        with vorne(b, 0.093, 0.1, 0.15):
            niete(b, 0.005, 0.5)
        b.mit('farbe', farbe=0x5a4f3c, rau=0.8)
        for i in range(8):
            b.kasten(-0.15 + i * 0.016, 0.022, 0.0995, -0.142 + i * 0.016, 0.046, 0.1004, 0, nur='hoch')


@S.modell(kachel=192, aus=0.004, offen=0.35)
def kataloge(b):
    """Drei rote Kataloge übereinander, leicht verdreht: 0.3 breit, 0.13 hoch."""
    y = 0.0
    for i, (w, f, d) in enumerate(((0.05, 0xb5331f, 0.044), (-0.12, 0xc43a24, 0.038), (0.16, 0xa82b1a, 0.042))):
        with b.lage():
            b.schieb(0.008 * i - 0.008, y, 0).drehY(w)
            b.mit('papier', farbe=0xf3e6c8, rau=0.8)
            b.kasten(-0.126, 0.004, -0.096, 0.13, d - 0.004, 0.092, 0.001, ohne='uo', wichtig=0.5)
            b.mit('lack', farbe=f, abrieb=0.2, rau=0.34)
            for a, c in ((0, 0.005), (d - 0.005, d)):
                b.kasten(-0.135, a, -0.1, 0.135, c, 0.1, 0.0012, ohne='u' if a == 0 else '', wichtig=1 if a else 0.4)
            b.kasten(-0.135, 0, 0.094, 0.135, d, 0.1, 0.0012, wichtig=0.9)
            for x in (-0.1, -0.088, 0.088, 0.1):
                feld(b, 0xf0c25a, x - 0.003, 0.002, x + 0.003, d - 0.002, 0.1, 0.0004, 0.3)
            if i == 2 and b.hoch:
                b.mit('messing', rau=0.2, alt=0.1)
                with b.lage():
                    b.schieb(0, d, 0).drehX(-P2)
                    with b.bei(0, 0.03, 0):
                        ente(b, breit=0.095, dick=0.005)
                    b.mit('farbe', farbe=0xf6d98a, rau=0.4)
                    with b.bei(0, -0.052, 0):
                        schrift(b, 'KATALOG', 0.034, 0.0008)
        y += d


@S.modell(kachel=304, aus=0.006, ao=0.04, offen=0.05)
def einkaufsschild(b):
    """Das gelbe Schild «EINKAUF»: 1.15 breit, 0.34 hoch um den Ursprung, hängt an zwei Messingstangen (bis y = 0.45) vor der Wand bei z = 0."""
    with vorne(b, 0, 0.05):
        b.mit('email', farbe=0xd98c12, rau=0.2, abrieb=0.3)
        b.zug([('zu', 0.0), Wechsel(wichtig=0.2), (0, 0, 's'), Wechsel(wichtig=1), (0, 0.032, 'v'), (-0.006, 0.038, 'g'), (-0.026, 0.038, 'g'), (-0.034, 0.03, 's'), Wechsel('email', farbe=0xf6b829, rau=0.16, abrieb=0.15), ('zu', 0.03)], Rechteck(0.575, 0.17, 0.06, 3))
    b.mit('messing', rau=0.18, alt=0.3)
    for s in (-1, 1):
        x = s * 0.42
        b.rohr([(x, 0.16, 0.069), (x, 0.45, 0.069)], 0.0095, 6, zu='keins', wichtig=0.7)
        b.rohr([(x, 0.45, 0.0), (x, 0.45, 0.075)], 0.0095, 6, zu='keins', wichtig=0.5)
        with b.bei(x, 0.45, 0.075):
            b.kugel(0.024, 8, 5)
        with b.lage():
            b.schieb(x, 0.45, 0).drehX(P2)
            b.dreh([(0.034, 0, 's'), (0.031, 0.008, 'g'), (0.012, 0.012, 's')], 8, wichtig=0.6)
    if b.hoch:
        b.mit('farbe', farbe=0x1c3a28, rau=0.4)
        with b.bei(0, 0, 0.08):
            schrift(b, 'EINKAUF', 0.145, 0.003, sperr=1.12)
        for x in (-0.53, 0.53):
            with vorne(b, 0, 0.088, x):
                schraube(b, 0.009, x)


@S.modell(kachel=304, aus=0.004, offen=0.6)
def unfalltafel(b):
    """«TAGE OHNE UNFALL: 0»: 0.62 breit, 0.44 hoch um den Ursprung, die Wand bei z = 0."""
    b.mit('email', farbe=0xf6ebd2, rau=0.22, abrieb=0.2)
    platte(b, -0.31, -0.22, 0.31, 0.22, 0, 0.014, ecken=0.03, seg=2)
    if not b.hoch:
        return
    feld(b, 0x1c5a3c, -0.292, 0.075, 0.292, 0.2, 0.014, 0.0004, 0.3)
    wort(b, 0xf6ebd2, 'TAGE OHNE UNFALL', 0, 0.138, 0.0144, 0.052, breit=0.54)
    b.mit('farbe', farbe=0x1d1a18, rau=0.4)
    b.kasten(-0.085, -0.19, 0.0135, 0.085, 0.052, 0.0175, 0.002, nur='hoch')
    wort(b, 0xffb52e, '0', 0, -0.069, 0.0175, 0.17)
    b.mit('farbe', farbe=0xb5331f, rau=0.4)
    for s in (-1, 1):      # die Ente liegt auf dem Rücken
        with b.lage():
            b.schieb(s * 0.19, -0.075, 0.014).drehZ(s * 2.2).mass(-s, 1, 1)
            ente(b, breit=0.17, dick=0.004)
    for x in (-0.285, 0.285):
        for y in (-0.195, 0.0):
            with vorne(b, y, 0.014, x):
                schraube(b, 0.008, x * 9)


@S.modell(kachel=272, aus=0.004, offen=0.7)
def plakat(b):
    """Plakat «HEBEN MIT DEN KNIEN»: 0.44 breit, 0.62 hoch um den Ursprung, mit Reisszwecken an der Wand bei z = 0."""
    b.mit('papier', farbe=0xf3dfb4, rau=0.75)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.44, (v - 0.5) * 0.62, 0 * u + 0.004], -1), 1, 1, fein=(4, 4))
    if not b.hoch:
        return
    feld(b, 0xb5331f, -0.2, 0.18, 0.2, 0.29, 0.0045, 0.0003)
    wort(b, 0xf8ecd0, 'HEBEN', 0, 0.236, 0.0048, 0.066)
    wort(b, 0x7a2416, 'MIT DEN KNIEN', 0, -0.262, 0.0045, 0.036, breit=0.38)
    bild(b, 0x1f5a3f, [(-0.2, -0.22), (0.2, -0.22), (0.2, 0.165), (-0.2, 0.165)], 0.0042, 0.0003)
    b.mit('farbe', farbe=0xf8ecd0, rau=0.6)
    with b.bei(0, -0.03, 0.0045):      # ein Koch in der Hocke stemmt den Geschirrspüler
        b.mass(1, 1, 0.03)
        b.kasten(-0.075, 0.075, -0.02, 0.075, 0.185, 0.02, 0.006, nur='hoch')
        b.kugel(0.036, 24, 10, nur='hoch')
        for s in (-1, 1):
            b.rohr([(s * 0.03, -0.055, 0), (s * 0.085, 0.0, 0), (s * 0.07, 0.08, 0)], 0.012, 12, nur='hoch')
            b.rohr([(s * 0.022, -0.115, 0), (s * 0.085, -0.115, 0), (s * 0.06, -0.18, 0)], 0.014, 12, nur='hoch')
        b.kasten(-0.036, -0.125, -0.02, 0.036, -0.03, 0.02, 0.012, nur='hoch')
    b.mit('lack', farbe=0xd23a26, abrieb=0)
    for x in (-0.2, 0.2):
        for y in (-0.29, 0.29):
            if x < 0 and y < 0:      # diese Ecke hat sich gelöst
                continue
            with vorne(b, y, 0.005, x):
                niete(b, 0.008, 0.6)


# ---------- Sackkarre, Fenster, Garderobe, Balken, Ente ----------
@S.modell(kachel=240, aus=0.01)
def sackkarre(b):
    """Die rote Sackkarre: 0.43 breit, 1.05 hoch, steht auf y = 0, schaut nach +z. Hinten zwei Räder."""
    b.mit('lack', farbe=0xc4301f, abrieb=0.45, rau=0.2)
    w = [(-0.15, 0.03, 0.03), (-0.15, 0.5, 0.0), (-0.15, 0.88, -0.03), (-0.135, 0.98, -0.06), (-0.08, 1.035, -0.085), (0.08, 1.035, -0.085), (0.135, 0.98, -0.06), (0.15, 0.88, -0.03), (0.15, 0.5, 0.0), (0.15, 0.03, 0.03)]
    b.rohr(w, 0.0165, 7, zu='beide')
    for y, z in ((0.26, 0.016), (0.52, 0.0), (0.78, -0.018)):
        b.rohr([(-0.15, y, z), (0.15, y, z)], 0.0125, 6, zu='keins', wichtig=0.7)
    b.kasten(-0.19, 0.018, 0.02, 0.19, 0.03, 0.24, 0.003)
    b.kasten(-0.19, 0.03, 0.016, 0.19, 0.11, 0.028, 0.003, ohne='u', wichtig=0.6)
    b.mit('stahl', rau=0.3, alt=0.6)
    b.rohr([(-0.2, 0.105, -0.07), (0.2, 0.105, -0.07)], 0.011, 6, zu='keins', wichtig=0.4)
    for s in (-1, 1):
        b.rohr([(s * 0.13, 0.105, -0.07), (s * 0.15, 0.2, 0.018)], 0.009, 4, zu='keins', wichtig=0.4)
        with b.lage():
            b.schieb(s * 0.17, 0.105, -0.07).drehZ(-s * P2)
            b.mit('gummi')
            b.dreh([(0.066, -0.004, 's'), (0.098, -0.002, 'g'), (0.105, 0.012, 'g'), (0.105, 0.03, 'g'), (0.098, 0.044, 'g'), (0.066, 0.046, 's'), Wechsel('kunststoff', farbe=0xe6d8b8, rau=0.35), (0.062, 0.038, 's'), (0.026, 0.038, 's'), Wechsel('messing', rau=0.2), (0.022, 0.05, 'g'), (0, 0.053)], 12)
            b.mit('kunststoff', farbe=0xe6d8b8, rau=0.35)
            b.dreh([(0, 0.0), (0.066, 0.0, 's')], 12, wichtig=0.2)


@S.modell(kachel=288, aus=0.006, ao=0.06, offen=0.4)
def hallenfenster(b):
    """Das hohe Fenster aus Holz: Öffnung 1.5 breit, 0.66 hoch um den Ursprung, der Rahmen steht 6 cm darum herum. Vier auf zwei Scheiben, die Wand bei z = 0."""
    X, Y = 0.75, 0.33
    b.mit('holz', farbe=0x8a5228, maser='x', rau=0.45)
    with vorne(b, 0, -0.07):
        b.zug([(0, 0, 's'), Wechsel(wichtig=0.7), (0, 0.098, 'v'), (0.004, 0.102, 'n'), Wechsel(wichtig=1), (0.056, 0.102, 'v'), (0.06, 0.098, 'n'), Wechsel(wichtig=0.6), (0.06, 0.07, 's')][::-1], Rechteck(X, Y))
    for x in (-X / 2, 0, X / 2):
        b.mit('holz', farbe=0x8a5228, maser='y', rau=0.45)
        d = 0.022 if x == 0 else 0.015
        b.kasten(x - d, -Y, -0.05, x + d, Y, 0.012 if x == 0 else 0.0, 0.003, ohne='uo', wichtig=0.8)
    b.mit('holz', farbe=0x945a2e, maser='x', rau=0.45)
    b.kasten(-X, -0.015, -0.045, X, 0.015, -0.002, 0.003, ohne='', wichtig=0.7)


@S.modell(kachel=240, aus=0.012, ao=0.05, offen=0.5)
def garderobe(b):
    """Rote Hakenleiste mit einer weissen Schürze: 0.5 breit, von y = 0.04 bis −0.92, die Wand bei z = 0."""
    b.mit('lack', farbe=0xb5331f, abrieb=0.3, rau=0.24)
    b.kasten(-0.25, -0.045, 0, 0.25, 0.04, 0.02, 0.005)
    b.mit('messing', rau=0.18, alt=0.3)
    for x in (-0.18, 0, 0.18):
        with vorne(b, 0, 0.02, x):
            b.dreh([(0.016, 0, 's'), (0.008, 0.01, 'g'), (0.009, 0.03, 'g'), (0.018, 0.038, 'g'), (0.014, 0.048, 'g'), (0, 0.052)], 8)
    b.mit('tuch', farbe=0xf4ecdc, faden=260)
    b.rohr([(-0.085, -0.2, 0.034), (-0.07, -0.1, 0.042), (0, 0.006, 0.052), (0.07, -0.1, 0.042), (0.085, -0.2, 0.034)], 0.008, 4, zu='keins', wichtig=0.5)

    def stoff(u, v, mehr=0.0):
        breit = np.interp(v, [0, 0.3, 0.42, 0.52, 1], [0.095, 0.105, 0.15, 0.185, 0.2])
        x = (u - 0.5) * 2 * breit
        falte = 0.012 * np.sin(u * 15 + 0.6) * np.clip(v * 1.4 - 0.25, 0, 1)
        return np.stack([x, -0.19 - 0.72 * v, 0.03 + 0.012 * np.sin(u * math.pi) + falte + mehr], -1)
    nu = [0, 0.17, 0.38, 0.6, 0.8, 1]
    b.flaeche(stoff, nu, [0, 0.3, 0.42, 0.52, 1], fein=(70, 90), wende=True)
    if b.hoch:
        b.mit('tuch', farbe=0xe6dcc6, faden=260)
        b.flaeche(lambda u, v: stoff(0.27 + 0.46 * u, 0.56 + 0.2 * v, 0.0022), 6, 6, fein=(50, 24), wende=True, nur='hoch')
        for a, c in ((0, 0.03), (0.97, 1)):
            b.flaeche(lambda u, v, a=a, c=c: stoff(a + (c - a) * u, v, 0.0014), 2, 6, fein=(4, 90), wende=True, nur='hoch')


@S.modell(kachel=208, aus=0.006, offen=0.15)
def balken(b):
    """Ein Meter Balken vom Dachstuhl, dunkel gebeizt: läuft entlang x (±0.5), 0.14 breit, 0.18 hoch, oben bei y = 0."""
    b.mit('holz', farbe=0x5b3620, maser='x', rau=0.6, aeste=0.6)
    with b.lage():
        b.schieb(-0.5, -0.09, 0).drehZ(-P2)
        b.zug([(0, 0, 's'), (0, 1, 's')], Rechteck(0.09, 0.07, 0.012, 1))


@S.modell(kachel=144, aus=0.007, offen=0.05)
def badeente(b):
    """Die gelbe Badeente: 0.15 lang, schaut nach +z, steht auf y = 0."""
    b.mit('kunststoff', farbe=0xf7bd1e, rau=0.22)
    with b.lage():
        b.schieb(0, 0.036, 0).mass(1, 0.72, 1.3)
        b.kugel(0.052, 12, 6, von=-0.36)
    with b.lage():      # Bürzel
        b.schieb(0, 0.05, -0.058).drehX(-0.7).mass(0.8, 0.5, 1)
        b.kugel(0.028, 8, 4)
    with b.bei(0, 0.099, 0.026):
        b.kugel(0.036, 12, 7)
    b.mit('kunststoff', farbe=0xe8651a, rau=0.25)
    with b.lage():
        b.schieb(0, 0.094, 0.062).mass(1.05, 0.42, 1)
        b.kugel(0.018, 8, 4)
    if b.hoch:
        b.mit('farbe', farbe=0x14110f, rau=0.12)
        for s in (-1, 1):
            with b.lage():
                b.schieb(s * 0.0185, 0.11, 0.0555).drehY(s * 0.5).mass(1, 1.25, 0.35)
                b.kugel(0.0068, 20, 10, nur='hoch')
        b.mit('kunststoff', farbe=0xefae10, rau=0.25)
        for s in (-1, 1):
            with b.lage():
                b.schieb(s * 0.049, 0.043, -0.006).drehX(-0.25).mass(0.22, 0.6, 1.15)
                b.kugel(0.032, 24, 12, nur='hoch')
