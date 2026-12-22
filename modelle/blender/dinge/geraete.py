# Die gekauften Küchengeräte, eine Familie: roter Lack, Messing, Stahl und das Schild MUNCLER. Die Schneidemaschine (src/spiel/edel/schneider.js) gehört dazu.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, TAU
from zier import schrift, ente, niete, schraube, schild, P2
from . import SAMMLUNG as S


def _auge(b, r=0.0135):
    """Fassung eines Lämpchens (das Lämpchen selbst leuchtet im Spiel): ein Messingring im Ursprung, schaut nach +y."""
    b.mit('messing', rau=0.18)
    b.dreh([(0, 0), (r, 0, 's'), (r, 0.0024, 'g'), (r * 0.72, 0.0034, 's'), (r * 0.72, 0.0006, 's'), (0, 0.0006)], 32, nur='hoch')


@S.modell(kachel=512, aus=0.005)
def fritteuse(b):
    """Die Fritteuse: offene Wanne, Korb mit Griff nach vorne. Korbboden bei y = 0.07, Öl bei 0.155, das Lämpchen sitzt bei (0.12, 0.078, 0.19)."""
    b.mit('lack', abrieb=0.4)
    aussen = Rechteck(0.22, 0.17, 0.03, 3)
    b.zug([('zu', 0.012), Wechsel(wichtig=0.2), (-0.006, 0.012, 'v'), (0, 0.018, 'n'), Wechsel(wichtig=0.9), (0, 0.176, 's'), Wechsel('stahl', rau=0.24, alt=0.4, wichtig=1), (0.0025, 0.1775, 'g'), (0.0035, 0.192, 'g'), (-0.003, 0.2, 'g'), (-0.026, 0.2, 'g'), (-0.0305, 0.194, 'n'),
           Wechsel('stahl', rau=0.36, alt=1.0, farbe=0xa8a19a, wichtig=0.6), (-0.0305, 0.078, 'v'), (-0.04, 0.066, 'n'), ('zu', 0.066)], aussen)
    # Zierleiste rundum, Lüftungsschlitze an den Seiten: nur im Relief
    b.mit('messing', rau=0.18)
    b.zug([(-0.0005, 0.146, 's'), (0.0018, 0.1465, 'g'), (0.0018, 0.1525, 'g'), (-0.0005, 0.153, 's')], Rechteck(0.22, 0.17, 0.03, 10), nur='hoch')
    b.zug([(-0.0005, 0.0265, 's'), (0.0015, 0.027, 'g'), (0.0015, 0.0315, 'g'), (-0.0005, 0.032, 's')], Rechteck(0.22, 0.17, 0.03, 10), nur='hoch')
    b.mit('farbe', farbe=0x14100f, rau=0.8)
    if b.hoch:
        for s in (-1, 1):
            for i in range(-4, 5):
                with b.lage():
                    b.schieb(s * 0.2198, 0.09, i * 0.018).drehZ(-s * P2)
                    b.zug([(0, 0, 's'), (0, 0.0006, 's'), ('zu', 0.0006)], Rechteck(0.028, 0.0036, 0.0036, 6), nur='hoch')
    # Frontplatte aus Stahl mit Schild, Regler und Thermometer
    b.mit('stahl', strich='x', rau=0.28)
    with b.lage():
        b.schieb(0, 0.0785, 0.169).drehX(P2)
        b.zug([(0, 0, 'v'), (0, 0.0135, 'v'), (-0.0035, 0.017, 'n'), ('zu', 0.017)], Rechteck(0.186, 0.0445, 0.012, 2))
        for x in (-0.176, 0.176):
            for z in (-0.034, 0.034):
                with b.bei(x, 0.0168, z):
                    schraube(b, 0.0052, x * 20 + z * 9)
        with b.bei(0.12, 0.0168, 0):
            _auge(b, 0.0215)
    with b.bei(0.022, 0.0785, 0.1858):
        schild(b, 0.128, 0.044, 'MUNCLER', schrift_hoch=0.017)
    # Regler: ein Drehknopf mit Rändel und Zeiger
    with b.lage():
        b.schieb(-0.112, 0.0785, 0.1862).drehX(P2)
        b.mit('messing', rau=0.2)
        b.dreh([(0.0305, -0.001), (0.0305, 0.0022, 'g'), (0.027, 0.0034, 's'), (0, 0.0034)], 48, nur='hoch')
        b.mit('kunststoff', farbe=0x1d1918, rau=0.28)
        b.dreh([(0.0245, 0, 's'), (0.0235, 0.0115, 'g'), (0.0205, 0.0165, 'g'), (0, 0.0175)], 16)
        if b.hoch:
            for i in range(20):
                with b.lage():
                    b.drehY(i / 20 * TAU).schieb(0.0238, 0.006, 0).mass(0.35, 1, 0.55)
                    b.kugel(0.0052, 10, 6, nur='hoch')
        b.mit('farbe', farbe='creme', rau=0.4)
        with b.lage():
            b.drehY(0.7)
            b.kasten(-0.0014, 0.0168, -0.0195, 0.0014, 0.0184, -0.006, 0.0003, nur='hoch')
    b.mit('farbe', farbe=0x2a211d, rau=0.6)
    if b.hoch:
        for i in range(9):
            w = -2.2 + i * 0.55
            with b.lage():
                b.schieb(-0.112, 0.0785, 0.1861).drehZ(-w)
                b.kasten(-0.0008, 0.0335, 0, 0.0008, 0.0385, 0.0004, 0, nur='hoch')
    # Füsse
    b.mit('gummi')
    for x in (-0.17, 0.17):
        for z in (-0.13, 0.13):
            with b.bei(x, 0, z):
                b.dreh([Grob(2), (0, 0), (0.0185, 0, 's'), Grob(1), (0.0215, 0.0135)], 8, wichtig=0.25)
    # Der Korb: Rand, Boden und Wände aus Draht
    b.mit('messing', rau=0.22)
    x, z = 0.176, 0.126
    b.rohr([(-x, 0.207, -z), (x, 0.207, -z), (x, 0.207, z), (-x, 0.207, z), (-x, 0.207, -z)], 0.0058, 6, eckig=True, zu='keins')
    b.mit('stahl', rau=0.3, alt=0.6)
    for a in (-0.116, -0.058, 0, 0.058, 0.116):
        b.rohr([(a, 0.205, -z), (a, 0.07, -z + 0.012), (a, 0.07, z - 0.012), (a, 0.205, z)], 0.0026, 4, zu='keins', eckig=True, wichtig=0.7)
    for c in (-0.063, 0, 0.063):
        b.rohr([(-x, 0.205, c), (-x + 0.012, 0.0705, c), (x - 0.012, 0.0705, c), (x, 0.205, c)], 0.0026, 4, zu='keins', eckig=True, wichtig=0.7)
    b.mit('messing', rau=0.2)
    b.rohr([(0, 0.207, 0.122), (0, 0.226, 0.166), (0, 0.239, 0.205), (0, 0.24, 0.258)], [0.0082, 0.0078, 0.0078, 0.0085], 6, zu='keins', breit=1.5)
    b.mit('messing').rohr([(0, 0.24, 0.246), (0, 0.24, 0.262)], 0.0172, 8, zu='anfang')
    b.mit('holz', farbe='holzdunkel', maser='z', rau=0.32).rohr([(0, 0.24, 0.26), (0, 0.241, 0.305), (0, 0.24, 0.362)], [0.0155, 0.0195, 0.0165], 8, zu='ende')


@S.modell(kachel=384, aus=0.004)
def wecker(b):
    """Der Küchenwecker: zwei Glocken, Zifferblatt nach vorne (+z). Die Zeiger stehen auf kurz vor zwölf."""
    with b.lage():
        b.schieb(0, 0.082, 0).drehX(P2)
        b.mit('lack', abrieb=0.35)
        b.dreh([Grob(2), (0, -0.026), Wechsel(wichtig=0.4), (0.046, -0.026, 'g'), Grob(1), (0.061, -0.019, 'g'), Wechsel(wichtig=0.9), (0.0665, -0.007, 'g'), (0.0665, 0.015, 's'),
                Wechsel('messing', rau=0.17), (0.0685, 0.0165, 'g'), (0.0675, 0.0265, 'g'), (0.0615, 0.0292, 'g'), (0.0565, 0.0262, 's')], 22)
        b.mit('papier', farbe=0xf8ecd2, rau=0.35)
        b.dreh([(0.0575, 0.0245, 's'), Grob(2), (0, 0.0245)], 22, art='flach', wichtig=1.7)
    if b.hoch:
        for i in range(60):
            w, gross = i / 60 * TAU, i % 5 == 0
            with b.lage():
                b.schieb(0, 0.082, 0.0243).drehZ(w)
                b.mit('farbe', farbe=0x9e1118 if i == 0 else 0x2a211d, rau=0.5)
                h = 0.0062 if gross else 0.003
                b.kasten(-0.0011 if gross else -0.0004, 0.0535 - h, 0, 0.0011 if gross else 0.0004, 0.0535, 0.0004, 0, nur='hoch')
        b.mit('farbe', farbe=0x2a211d, rau=0.5)
        for text, w in (('12', 0), ('3', -P2), ('6', math.pi), ('9', P2)):
            with b.bei(-math.sin(w) * 0.0385, 0.082 + math.cos(w) * 0.0385, 0.0243):
                schrift(b, text, 0.0115, 0.0004)
        with b.bei(0, 0.0655, 0.0243):
            schrift(b, 'MUNCLER', 0.0046, 0.0003, fett=0.008)
        for w, l, d in ((0.12, 0.0345, 0.0017), (0.95, 0.0235, 0.0021)):      # Zeiger mit spitzem Ende
            with b.lage():
                b.schieb(0, 0.082, 0.0255).drehZ(w)
                b.kasten(-d, -0.007, 0, d, l * 0.8, 0.0009, 0.0003, nur='hoch')
                b.kasten(-d * 0.5, l * 0.8, 0, d * 0.5, l, 0.0009, 0.0002, nur='hoch')
        b.mit('messing', rau=0.18)
        with b.lage():
            b.schieb(0, 0.082, 0.0255).drehX(P2)
            b.dreh([(0, 0), (0.0042, 0, 's'), (0.0042, 0.0018, 'g'), (0, 0.0026)], 24, nur='hoch')
    b.mit('messing', rau=0.17)
    for s in (-1, 1):
        with b.lage():      # Glocken
            b.schieb(s * 0.0425, 0.1455, 0).drehZ(-s * 0.52)
            b.dreh([(0.026, 0.0015, 's'), (0.0335, 0, 's'), (0.0345, 0.0035, 'g'), (0.0305, 0.0165, 'g'), (0.0185, 0.0268, 'g'), (0, 0.0308)], 12)
            with b.bei(0, 0.0302, 0):
                niete(b, 0.0055, 0.7)
        b.rohr([(s * 0.0355, 0.034, 0.002), (s * 0.0505, 0.0115, 0.005), (s * 0.0575, 0.004, 0.007)], [0.0068, 0.0062, 0.0082], 6, zu='ende', wichtig=0.7)
    # Klöppel zwischen den Glocken, darüber der Bügel
    b.rohr([(0, 0.145, 0), (0, 0.1735, 0)], 0.0034, 5, zu='keins', wichtig=0.6)
    with b.bei(0, 0.1745, 0):
        with b.lage():
            b.mass(1.55, 0.8, 0.9)
            b.kugel(0.0072, 8, 4)
    b.rohr([(-0.0385, 0.1655, 0), (-0.031, 0.1945, 0), (0, 0.2075, 0), (0.031, 0.1945, 0), (0.0385, 0.1655, 0)], [0.0036, 0.0042, 0.0052, 0.0042, 0.0036], 6, zu='keins', breit=1.6)


@S.modell(kachel=320, aus=0.004)
def spender(b):
    """Der Saucenspender: Flasche mit Pumpe, der Hahn zeigt nach −x. Die Farbe der Sauce setzt das Spiel."""
    b.mit('keramik', farbe=0xffffff, farbton=1, rau=0.13)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.05, 0, 'v'), Grob(1), (0.0572, 0.0085, 'n'), Wechsel(wichtig=1), (0.0572, 0.041, 's'), Wechsel('papier', farbe=0xeadcb8, rau=0.45, wichtig=1.5), (0.0572, 0.122, 's'), Wechsel('keramik', farbe=0xffffff, farbton=1, rau=0.13), (0.0572, 0.142, 'v'), (0.052, 0.163, 'g'), (0.0375, 0.1805, 'g'), (0.0325, 0.1865, 's'),
            Wechsel('messing', rau=0.18), (0.0365, 0.1875, 'g'), (0.0365, 0.2035, 'g'), Grob(2), (0.0125, 0.2125, 's'), (0.0112, 0.252, 's')], 16)
    b.mit('messing', rau=0.18)
    if b.hoch:      # Rändel am Schraubring
        for i in range(36):
            with b.lage():
                b.drehY(i / 36 * TAU).schieb(0.0364, 0.1955, 0).mass(0.4, 1, 0.42)
                b.kugel(0.0064, 8, 6, nur='hoch')
    R = 0.0572
    b.mit('messing', rau=0.2, alt=0)
    for y in (0.0465, 0.1165):
        b.dreh([(R, y - 0.0011, 's'), (R + 0.0009, y - 0.0009, 's'), (R + 0.0009, y + 0.0009, 's'), (R, y + 0.0011, 's')], 96, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0945, R)
        ente(b, breit=0.038, dick=0.011, rund=R)
    b.mit('farbe', farbe=0x9e1118, rau=0.5)
    with b.bei(0, 0.0635, 0):
        schrift(b, 'SAUCE', 0.0165, 0.0004, rund=R + 0.0005)
    # Hahn und Druckknopf
    b.mit('messing', rau=0.17)
    b.rohr([(0.008, 0.2635, 0), (-0.048, 0.265, 0), (-0.081, 0.2605, 0), (-0.0965, 0.249, 0), (-0.1005, 0.2325, 0)], [0.0098, 0.0092, 0.0086, 0.0082, 0.0076], 7, zu='beide')
    b.dreh([(0.0175, 0.2505, 's'), (0.0185, 0.2545, 'g'), (0.0175, 0.2715, 's')], 12)
    b.mit('kunststoff', farbe=0x1d1918, rau=0.25)
    b.dreh([(0.0135, 0.2705, 's'), (0.0285, 0.272, 'g'), (0.0305, 0.2765, 'g'), (0.0285, 0.2825, 'g'), Grob(2), (0, 0.2845)], 14)


@S.modell(kachel=448, aus=0.006)
def spueler(b):
    """Der Geschirrspüler unten an der Theke. Ursprung am Scharnier, die Klappe («spueler.klappe») fällt nach −x auf; halbe Breite 0.31, Höhe 0.56."""
    B, H = 0.31, 0.56
    # Gehäuse: dunkle Öffnung, oben die Blende mit Schild
    b.mit('farbe', farbe=0x161312, rau=0.5)
    b.flaeche(lambda u, v: np.stack([np.full_like(u, -0.004), v * H, -B + 2 * B * u], -1), 1, 1, eben=((0, 0, 1), (0, 1, 0)), fein=(4, 4), wichtig=0.12, wende=False)
    b.mit('lack', abrieb=0.2)
    with b.lage():
        b.schieb(-0.004, H + 0.0255, 0).drehZ(P2)      # die Ebene schaut jetzt nach −x, ihr x zeigt nach oben
        b.zug([(0, -0.012, 'v'), (0, 0.004, 'v'), (-0.003, 0.0075, 'n'), ('zu', 0.0075)], Rechteck(0.0255, B, 0.006, 1))
        with b.bei(0, 0.0074, B - 0.07):
            _auge(b, 0.0195)
    with b.lage():
        b.schieb(-0.0114, H + 0.0255, -0.02).drehY(-P2)
        schild(b, 0.15, 0.036, 'MUNCLER')
    # Klappe aus gebürstetem Stahl mit Messinggriff und der Ente
    b.netz, b.gruppe = 'klappe', 1
    b.mit('stahl', strich='z', rau=0.3, alt=0.25)
    with b.lage():
        b.schieb(-0.006, H / 2, 0).drehZ(P2)
        b.zug([('zu', 0), Wechsel(wichtig=0.45), (-0.004, 0, 'v'), (0, 0.004, 'n'), Wechsel(wichtig=0.6), (0, 0.021, 'v'), (-0.007, 0.028, 'n'), Wechsel(wichtig=1), ('zu', 0.028)], Rechteck(H / 2, B, 0.012, 1))
        b.mit('stahl', strich='z', rau=0.24)
        b.zug([(-0.03, 0.0278, 's'), (-0.0315, 0.0252, 'g'), (-0.0335, 0.0252, 'g'), (-0.035, 0.0278, 's')], Rechteck(H / 2, B, 0.03, 8), nur='hoch')
        for x in (-H / 2 + 0.018, H / 2 - 0.018):
            for z in (-B + 0.018, B - 0.018):
                with b.bei(x, 0.0278, z):
                    schraube(b, 0.0062, x * 9 + z * 14, ('stahl', dict(rau=0.2)))
    b.mit('messing', rau=0.18)
    with b.lage():
        b.schieb(-0.0336, 0.23, 0).drehY(-P2).mass(0.17, 0.17, 0.009)
        ente(b, True)
    g = H - 0.075
    b.rohr([(-0.032, g, -0.215), (-0.055, g, -0.213), (-0.0685, g, -0.2), (-0.0685, g, 0.2), (-0.055, g, 0.213), (-0.032, g, 0.215)], 0.0112, 8, zu='keins')
    for z in (-0.215, 0.215):
        with b.lage():
            b.schieb(-0.0338, g, z).drehZ(P2)
            b.dreh([(0, 0), (0.0195, 0, 's'), (0.0195, 0.002, 'g'), (0.0165, 0.0036, 's'), (0, 0.0036)], 32, nur='hoch')
    # Innen an der Klappe: der Korb für die Teller
    b.netz, b.gruppe = 'korb', 2
    b.mit('stahl', rau=0.26, alt=0.4)
    for y in (0.1, 0.24, 0.38):
        b.rohr([(-0.004, y, -B + 0.05), (0.02, y, -B + 0.05), (0.02, y, B - 0.05), (-0.004, y, B - 0.05)], 0.004, 5, zu='keins', eckig=True, wichtig=0.8)
    for z in (-0.17, 0, 0.17):
        b.rohr([(0.0205, 0.07, z), (0.0205, 0.41, z)], 0.0032, 4, zu='beide', wichtig=0.6)


@S.modell(kachel=224, aus=0.006)
def becken(b):
    """Das Hummerbecken: Messingrahmen, Sand und Pflanzen. Das Wasser (0.69 × 0.27 × 0.41) gehört zum Code."""
    x, z, h, d = 0.36, 0.22, 0.36, 0.0125
    b.mit('messing', rau=0.2)
    for y in (d, h + d):
        b.rohr([(-x + d, y, -z + d), (x - d, y, -z + d), (x - d, y, z - d), (-x + d, y, z - d), (-x + d, y, -z + d)], d * 1.414, 4, eckig=True, zu='keins', dreh=TAU / 8)
    for a in (-x + d, x - d):
        for c in (-z + d, z - d):
            b.rohr([(a, 0.02, c), (a, h + 0.005, c)], d * 1.414, 4, zu='keins', dreh=TAU / 8, wichtig=0.8)
    b.mit('tuch', farbe=0xe2c48a, faden=300)
    huegel = lambda u, v: 0.034 + 0.008 * np.sin(u * 9) * np.cos(v * 7 + 1) + 0.006 * np.sin(u * 17 + v * 11)
    b.flaeche(lambda u, v: np.stack([(u * 2 - 1) * (x - 0.02), huegel(u, v), (1 - v * 2) * (z - 0.02)], -1), 6, 4, eben=((1, 0, 0), (0, 0, 1)), fein=(48, 32))
    b.mit('kunststoff', farbe=0x4f8f3b, rau=0.4)
    for a, c, w in ((-0.25, -0.1, 0.4), (0.22, 0.05, -0.5), (-0.22, -0.06, 2.0), (0.25, 0.09, 1.4)):
        welle = lambda v, w=w: 0.018 * np.sin(v * 5 + w * 3)
        with b.lage():
            b.schieb(a, 0.03, c).drehY(w)
            for s in (1, -1):
                b.flaeche(lambda u, v, s=s: np.stack([(u * 2 - 1) * 0.026 * np.sin(np.clip(v * 0.93 + 0.07, 0, 1) * math.pi) ** 0.6 + welle(v), v * 0.21, 0.012 * np.sin(v * 4) + 0 * u], -1), 1, 4, fein=(8, 24), wende=s < 0)
