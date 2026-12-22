# Das Fünfsternhaus: Tisch, Stuhl, Flügel, Leuchter, Haube. Masse aus raum/saal.js und raum/kueche.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from zier import kurve, bogen, ente as wappen, niete, schrift, P2
from moebel import leiste, vorne, knopf, stange, HELL

SAMMLUNG = S = Sammlung('cuisine')
TISCH = 0.6      # Höhe der Tischfläche (src/gemeinsam/grundriss.js)


@S.modell(kachel=512, aus=0.012, offen=0.4)
def tisch(b):
    """Der runde Tisch mit dem langen weissen Tuch: Fläche mit Halbmesser 0.6 bei y = 0.6, der Saum fällt bis 0.13 in weichen Falten."""
    def fall(u, v, d=0.0):
        w = u * TAU
        a = v ** 1.25
        falte = 0.5 + 0.5 * np.cos(12 * w + 0.5 * np.sin(3 * w))
        r = 0.598 + 0.012 * np.sin(np.clip(v * 3, 0, 1) * P2) + a * (0.012 + 0.072 * falte + 0.012 * np.cos(5 * w + 1))
        y = TISCH - 0.006 - (0.464 + 0.006 * np.cos(4 * w)) * v
        return np.stack([np.cos(w) * (r + d), y, -np.sin(w) * (r + d)], -1)
    b.mit('tuch', farbe=0xfbf4e8, faden=620)
    b.flaeche(fall, 48, [0, 0.22, 0.58, 1], fein=(576, 40), zu_u=True, wende=True)
    b.dreh([(0.6, TISCH - 0.006, 's'), (0.592, TISCH, 'n'), Grob(2), Wechsel(wichtig=0.95), (0.4, TISCH), Grob(4), (0, TISCH)], 48)
    if b.hoch:      # Damast: ein Kranz aus Ranken, am Saum eine Borte
        b.mit('tuch', farbe=0xffffff, rau=0.55, faden=620)
        for r in (0.44, 0.555):
            b.dreh([(r - 0.003, TISCH - 0.0002, 's'), (r - 0.003, TISCH + 0.0006, 's'), (r + 0.003, TISCH + 0.0006, 's'), (r + 0.003, TISCH - 0.0002, 's')][::-1], 128, nur='hoch')
        for i in range(24):
            with b.lage():
                b.drehY(i / 24 * TAU).schieb(0.4975, TISCH + 0.0002, 0)
                for q in (-1, 1):
                    with b.lage():
                        b.drehY(q * 0.8).mass(1, 0.02, 0.42).kugel(0.034, 16, 6, nur='hoch')
        b.mit('tuch', farbe=0xd9b56a, rau=0.5, faden=620)
        for a, e in ((0.915, 0.94), (0.955, 0.965)):
            b.flaeche(lambda u, v, a=a, e=e: fall(u, a + (e - a) * v, 0.0009), 1, 1, fein=(576, 3), nur='hoch', zu_u=True, wende=True)


@S.modell(kachel=192, aus=0.004, offen=0.55)
def gedeck(b):
    """Besteck und Serviette für einen Platz, liegt auf y = 0: Gabel links bei x = −0.35, Messer und Löffel rechts, die Serviette ganz links. Gegessen wird von +z her nicht: Der Gast sitzt bei −z."""
    b.mit('stahl', farbe=0xeae6dc, rau=0.16, alt=0.1)      # Tafelsilber
    def griff(x, z0, z1, breit):
        b.flaeche(lambda u, v: np.stack([x + (u * 2 - 1) * breit(v), 0.0075 * np.sqrt(np.clip(1 - (u * 2 - 1) ** 2, 0, 1)) ** 0.7 + 0.0012, z0 + (z1 - z0) * v], -1), [0, 0.5, 1], [0, 0.12, 0.45, 0.62, 0.72, 0.84, 1], fein=(14, 60), wende=True)
    griff(-0.35, -0.335, -0.125, lambda v: np.interp(v, [0, 0.12, 0.62, 0.72, 0.8, 1], [0.0105, 0.0105, 0.0048, 0.0095, 0.0135, 0.0125]))
    griff(0.3, -0.335, -0.105, lambda v: np.interp(v, [0, 0.1, 0.42, 0.45, 0.85, 1], [0.0095, 0.0105, 0.0085, 0.0115, 0.0125, 0.003]))
    griff(0.36, -0.335, -0.135, lambda v: np.interp(v, [0, 0.12, 0.58, 0.68, 0.84, 1], [0.0105, 0.0105, 0.0045, 0.011, 0.0185, 0.007]))
    if b.hoch:
        b.mit('farbe', farbe=0x6a4a1c, rau=0.6)
        for x in (-0.3562, -0.35, -0.3438):
            b.kasten(x - 0.0011, 0.004, -0.165, x + 0.0011, 0.0095, -0.124, 0, nur='hoch')
    b.mit('tuch', farbe=0xc22a34, faden=800)
    with b.bei(-0.45, 0, -0.23):
        b.zug([(0, 0, 's'), (0.001, 0.008, 'g'), (-0.004, 0.018, 'n'), ('zu', 0.021)], Rechteck(0.042, 0.095, 0.004, 1))
        b.mit('messing', rau=0.18)
        b.kasten(-0.0435, 0.004, -0.013, 0.0435, 0.0225, 0.013, 0.002, nur='hoch')


@S.modell(kachel=480, aus=0.006, ao=0.09, offen=0.2)
def stuhl(b):
    """Der Stuhl im Saal: Goldgestell, rotes Polster, ovale Lehne. Schaut nach +z, der Sitz bei y = 0.49, die Lehne endet bei 1.17."""
    b.mit('messing', rau=0.22, alt=0.55)
    for x in (-1, 1):      # Beine: vorne gedrechselt, hinten geschwungen
        with b.bei(x * 0.2, 0, 0.175):
            b.dreh([(0.0135, 0, 's'), (0.0195, 0.012, 'g'), (0.0125, 0.03, 'g'), (0.0165, 0.2, 'g'), (0.024, 0.33, 'g'), (0.0175, 0.345, 'g'), (0.0265, 0.362, 'g'), (0.0265, 0.4, 's')], 7)
        b.rohr([(x * 0.215, 0, -0.25), (x * 0.205, 0.2, -0.205), (x * 0.2, 0.42, -0.19), (x * 0.195, 0.6, -0.21)], [0.0155, 0.0205, 0.0245, 0.022], 7, zu='anfang')
    b.zug([(-0.014, 0.372, 's'), (0, 0.378, 'g'), (0, 0.424, 'g'), (-0.012, 0.434, 's')], Rechteck(0.252, 0.222, 0.045, 2))
    b.mit('tuch', farbe=0xb0212c, faden=520)
    b.zug([(-0.016, 0.428, 's'), (-0.004, 0.44, 'g'), (-0.006, 0.468, 'g'), (-0.032, 0.487, 'g'), (-0.09, 0.497, 'g'), ('zu', 0.503)], Rechteck(0.252, 0.222, 0.05, 2), wichtig=1.1)
    if b.hoch:
        b.mit('messing', rau=0.25)
        for i in range(44):      # Polsternägel rund um den Sitz
            e = Rechteck(0.2495, 0.2195, 0.045, 10).punkte()['C']
            l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
            s = i / 44 * l[-1]
            with b.bei(np.interp(s, l, e[:, 0]), 0.4385, np.interp(s, l, e[:, 1])):
                b.kugel(0.0048, 10, 6, nur='hoch')
    # Lehne: ein Oval, leicht nach hinten geneigt
    with b.lage():
        b.schieb(0, 0.84, -0.232).drehX(P2 - 0.1)
        oval = lambda r, n: [(0.205 * r * math.cos(w), 0, -0.3 * (1 + (r - 1) * 0.68) * math.sin(w)) for w in np.linspace(0, TAU, n + 1)]
        b.mit('messing', rau=0.2, alt=0.5)
        n = 64 if b.hoch else 16
        ecken = [(p[0], p[2]) for p in oval(1.0, n)[:-1]]
        b.zug([(-0.002, -0.024, 's'), (0.017, -0.019, 'g'), (0.024, 0.0, 'g'), (0.017, 0.019, 'g'), (-0.003, 0.024, 'g'), (-0.012, 0.013, 's')], Vieleck(ecken))
        b.mit('tuch', farbe=0xb0212c, faden=520)
        b.zug([(-0.01, 0.012, 's'), (-0.022, 0.022, 'g'), (-0.07, 0.032, 'g'), ('zu', 0.036)], Vieleck(ecken), wichtig=1.05)
        b.mit('tuch', farbe=0x8e1a24, faden=520)
        b.zug([('zu', -0.021), (-0.002, -0.021, 's')], Vieleck(ecken), wichtig=0.7)
        if b.hoch:
            b.mit('messing', rau=0.16)
            for i in range(40):      # Perlen auf dem Rahmen
                w = (i + 0.5) / 40 * TAU
                with b.bei(0.2185 * math.cos(w), 0.0165, -0.3125 * math.sin(w)):
                    b.kugel(0.0062, 10, 6, nur='hoch')
            for sx in (-1, 0, 1):      # geheftetes Polster: Knöpfe
                for sz in ((-0.12, 0.04) if sx else (-0.2, -0.04, 0.12)):
                    with b.bei(sx * 0.085, 0.0345, sz):
                        b.mit('tuch', farbe=0x9a1c26)
                        b.kugel(0.009, 14, 8, nur='hoch')


@S.modell(kachel=128, aus=0.003, offen=0.35)
def lampenfuss(b):
    """Der Fuss der Tischlampe aus Messing: 0.17 hoch, Halbmesser 0.062."""
    b.mit('messing', rau=0.14, alt=0.3)
    b.dreh([(0.062, 0, 's'), (0.063, 0.01, 'g'), (0.05, 0.019, 's'), (0.03, 0.027, 'g'), (0.0135, 0.042, 'g'), (0.0135, 0.052, 'g'), (0.0225, 0.068, 'g'), (0.0165, 0.088, 'g'), (0.0105, 0.104, 'g'), (0.0105, 0.172, 's')], 12)


@S.modell(kachel=144, aus=0.004, offen=0.35)
def lampenschirm(b):
    """Der Schirm der Tischlampe: gefaltete Seide mit goldenen Borten, von y = 0.14 bis 0.27. Der Raum lässt ihn leuchten."""
    b.mit('tuch', farbe=0xfde6bb, faden=900)
    b.dreh([(0.1, 0.14, 's'), (0.076, 0.206, 'g'), (0.056, 0.27, 's'), Grob(2), (0, 0.27)], 14)
    if b.hoch:
        for i in range(56):
            w = i / 56 * TAU
            b.rohr([(0.0998 * math.cos(w), 0.1405, 0.0998 * math.sin(w)), (0.0758 * math.cos(w), 0.206, 0.0758 * math.sin(w)), (0.0558 * math.cos(w), 0.2695, 0.0558 * math.sin(w))], [0.0032, 0.0025, 0.0018], 8, nur='hoch')
        b.mit('messing', rau=0.3)
        for r, y in ((0.0995, 0.144), (0.057, 0.267)):
            b.dreh([(r - 0.003, y - 0.004, 's'), (r + 0.0035, y - 0.003, 'g'), (r + 0.002, y + 0.004, 'g'), (r - 0.004, y + 0.004, 's')], 56, nur='hoch')


@S.modell(kachel=448, aus=0.005, offen=0.12)
def kronleuchter(b):
    """Der Kronleuchter ohne sein Glas: Der Ursprung liegt in der Mitte des Rings (Halbmesser 0.46), oben die Aufhängung bei y = 0.43. Acht Bügel, vier Arme mit Kerzen."""
    b.mit('messing', rau=0.15, alt=0.35)
    b.dreh([(0.012, 0.23, 's'), (0.1, 0.236, 'g'), (0.108, 0.25, 'g'), (0.07, 0.27, 'g'), (0.036, 0.3, 'g'), (0.03, 0.335, 'g'), (0.058, 0.375, 'g'), (0.052, 0.398, 'g'), (0.02, 0.42, 'g'), (0.0125, 0.45, 's')], 12)
    b.dreh([(0.428, -0.028, 's'), (0.452, -0.026, 'g'), (0.464, 0.0, 'g'), (0.456, 0.028, 'g'), (0.43, 0.038, 's'), (0.426, 0.0, 'g'), (0.428, -0.028, 's')], 24)
    if b.hoch:
        for i in range(72):
            with b.lage():
                b.drehY(i / 72 * TAU).schieb(0.4615, 0.001, 0).mass(0.5, 1.6, 1)
                b.kugel(0.0095, 12, 8, nur='hoch')
    for i in range(8):
        with b.lage():
            b.drehY(i / 8 * TAU)
            b.mit('messing', rau=0.17, alt=0.35)
            b.rohr(bogen([(0.095, 0.243, 0), (0.17, 0.225, 0), (0.29, 0.115, 0), (0.428, 0.032, 0)], 4), [0.0095, 0.0085, 0.0085, 0.0085, 0.0095], 4, zu='keins')
            b.rohr([(0.436, -0.02, 0), (0.366, -0.108, 0), (0.17, -0.232, 0), (0.02, -0.262, 0)], [0.0085, 0.0085, 0.0085, 0.0085], 4, zu='keins')
            if i % 2:
                b.rohr([(0.45, 0.002, 0), (0.5, -0.022, 0), (0.535, 0.0, 0), (0.535, 0.03, 0)], [0.0105, 0.0095, 0.0095, 0.0095], 5, zu='keins')
                with b.bei(0.535, 0.03, 0):
                    b.dreh([(0.008, -0.004, 's'), (0.04, 0.008, 'g'), (0.036, 0.012, 'g'), (0.019, 0.006, 's'), (0.018, 0.02, 's')], 8)
                    b.mit('creme', farbe=0xf8ecd2)
                    b.dreh([(0.0155, 0.014, 's'), (0.0155, 0.088, 'g'), (0.0105, 0.094, 'g'), (0, 0.09)], 6)
    b.mit('messing', rau=0.14, alt=0.3)
    b.dreh([(0, -0.335), (0.012, -0.328, 'g'), (0.02, -0.312, 'g'), (0.0095, -0.295, 'g'), (0.0335, -0.274, 'g'), (0.034, -0.254, 's')], 10)


@S.modell(kachel=160, aus=0.004, offen=0.25)
def leuchtglas(b):
    """Das Glas des Kronleuchters: oben ein Schirm, unten die Schale. Der Raum lässt es leuchten."""
    b.mit('porzellan', farbe=0xffeec8, rau=0.25)
    b.dreh([Grob(2), (0, -0.252), (0.08, -0.246, 'g'), Grob(1), (0.2, -0.21, 'g'), (0.33, -0.12, 'g'), (0.42, -0.01, 's')], 20)
    b.dreh([(0.42, 0.005, 's'), (0.29, 0.092, 'g'), (0.165, 0.2, 'g'), (0.095, 0.236, 's')], 20)


@S.modell(kachel=640, aus=0.009, ao=0.1, offen=0.12)
def fluegel(b):
    """Der Konzertflügel: Die Tasten schauen nach +z (Kante bei 0.78), der Deckel steht offen (Scharnier links bei x = −0.75). Boden des Kastens bei y = 0.62."""
    u = [(-0.75, 0.5), (-0.75, -0.6)]
    schwung = bogen([(-0.75, -0.6, 0), (-0.62, -0.88, 0), (-0.3, -1.0, 0), (0.05, -0.93, 0), (0.28, -0.62, 0), (0.5, -0.22, 0), (0.75, 0.02, 0)], 14)
    umriss = [(x, z) for x, z, _ in schwung][::-1]
    ecken = [(0.75, 0.5)] + umriss + [(-0.75, 0.5)]
    lack = dict(farbe=0x141213, rau=0.07, abrieb=0.0)

    def rand(profil, **k):
        b.zug(profil, _Umriss(ecken), **k)
    b.mit('lack', **lack)
    # Zarge (aussen, Rand oben, innen) und Boden
    rand([Wechsel(wichtig=0.12), ('zu', 0.62), Wechsel(wichtig=1), (-0.004, 0.62, 's'), (0, 0.626, 'n'), (0, 0.83, 'v'), (-0.006, 0.837, 'n'), (-0.026, 0.837, 's'), (-0.028, 0.79, 's')])
    # Resonanzboden mit Gussrahmen und Saiten
    b.mit('holz', farbe=0xd9a45c, maser=(0.5, 0, 1), rau=0.25, glanz=0.05)
    rand([(-0.026, 0.792, 'v'), ('zu', 0.792)], wichtig=1.1)
    if b.hoch:
        b.mit('messing', rau=0.32, alt=0.35, farbe=0xe0a848)
        rand([(-0.027, 0.7915, 's'), (-0.027, 0.798, 's'), (-0.075, 0.8, 'g'), (-0.09, 0.7915, 's')], nur='hoch')
        for x0, z0, x1, z1 in ((-0.42, 0.42, -0.5, -0.8), (-0.05, 0.42, -0.2, -0.86), (0.3, 0.42, 0.12, -0.62)):
            b.rohr([(x0, 0.796, z0), (x1, 0.796, z1)], 0.0135, 12, nur='hoch')
        b.kasten(-0.72, 0.79, 0.3, 0.72, 0.803, 0.44, 0.004, nur='hoch')
        b.mit('stahl', rau=0.2)
        for i in range(46):
            x = -0.69 + i * 0.0305
            hinten = np.interp(x, [-0.75, -0.55, -0.2, 0.1, 0.35, 0.75], [-0.55, -0.82, -0.9, -0.75, -0.42, 0.08])
            b.rohr([(x, 0.7985, 0.36), (x - 0.05, 0.7985, hinten)], 0.0014, 6, nur='hoch')
            with b.bei(x, 0.803, 0.39 + 0.02 * (i % 3)):
                b.dreh([(0, 0), (0.0045, 0, 's'), (0.0045, 0.006, 's'), (0, 0.006)], 10, nur='hoch')
    # Klaviatur: Backen, Tasten, Deckel darüber
    b.mit('lack', **lack)
    b.kasten(-0.78, 0.615, 0.48, 0.78, 0.7, 0.785, 0.006, wichtig=0.8)
    for x in (-1, 1):
        b.kasten(min(x * 0.785, x * 0.705), 0.7, 0.49, max(x * 0.785, x * 0.705), 0.782, 0.785, 0.008, ohne='u', wichtig=0.7)
    b.kasten(-0.705, 0.7, 0.485, 0.705, 0.85, 0.535, 0.004, ohne='u', wichtig=0.8)
    b.mit('porzellan', farbe=0xf6efe0, rau=0.12)
    b.kasten(-0.7, 0.7, 0.535, 0.7, 0.723, 0.768, 0.002, ohne='u', wichtig=1.2)
    if b.hoch:
        b.mit('farbe', farbe=0x2a201c, rau=0.8)
        for i in range(1, 36):
            x = -0.7 + i * 1.4 / 36
            b.kasten(x - 0.0008, 0.7, 0.535, x + 0.0008, 0.7236, 0.7684, 0, nur='hoch')
    b.mit('lack', farbe=0x181516, rau=0.12, abrieb=0)
    for i in range(35):
        if i % 7 not in (2, 6):
            x = -0.7 + (i + 1) * 1.4 / 36
            b.kasten(x - 0.0105, 0.72, 0.537, x + 0.0105, 0.7365, 0.69, 0.003, nur='hoch')
    b.mit('messing', rau=0.2)
    with b.bei(0, 0.81, 0.5352):
        schrift(b, 'MUNCLER & CIE', 0.024, 0.0008)
    # Notenpult mit Blatt
    with b.lage():
        b.schieb(0, 0.845, 0.37).drehX(-0.28)
        b.mit('lack', **lack)
        b.kasten(-0.34, 0, -0.012, 0.34, 0.24, 0, 0.004, wichtig=0.7)
        b.kasten(-0.34, 0, 0, 0.34, 0.012, 0.03, 0.002, wichtig=0.5)
        b.mit('papier', farbe=0xfaf3e2)
        b.kasten(-0.21, 0.012, 0.0, 0.21, 0.275, 0.004, 0.0005, ohne='u')
        if b.hoch:
            b.mit('farbe', farbe=0x3a302a, rau=0.8)
            b.kasten(-0.0006, 0.012, 0.0038, 0.0006, 0.275, 0.0044, 0, nur='hoch')
            for s in (-1, 1):
                for j in range(6):
                    for l in range(5):
                        y = 0.245 - j * 0.037 - l * 0.0042
                        b.kasten(min(s * 0.018, s * 0.195), y, 0.0038, max(s * 0.018, s * 0.195), y + 0.0008, 0.0043, 0, nur='hoch')
                    for n in range(9):
                        with b.bei(s * (0.03 + n * 0.0195), 0.245 - j * 0.037 - (n * 5 + j * 3) % 5 * 0.0042, 0.004):
                            b.mass(1.3, 1, 0.3).kugel(0.0028, 8, 5, nur='hoch')
                            b.kasten(0.0016, 0, 0, 0.0026, 0.013, 0.002, 0, nur='hoch')
    # Der offene Deckel: Scharnier links, steht um 43 Grad auf
    with b.lage():
        b.schieb(-0.75, 0.842, 0).drehZ(0.75).schieb(0.75, 0, 0)
        b.mit('lack', **lack)
        deckel = [(0.75, 0.3)] + umriss + [(-0.75, 0.3)]
        b.zug([('zu', 0), (0.002, 0, 's'), (0.006, 0.004, 'g'), (0.006, 0.018, 'g'), (0.002, 0.022, 's'), ('zu', 0.022)], _Umriss(deckel), wichtig=0.7)
    b.mit('messing', rau=0.17)
    b.rohr([(0.42, 0.83, -0.2), (0.13, 1.63, -0.2)], 0.0105, 6, zu='keins')
    # Beine mit Rollen, Lyra mit Pedalen
    for x, z in ((-0.62, 0.5), (0.62, 0.5), (-0.28, -0.72)):
        with b.bei(x, 0, z):
            b.mit('messing', rau=0.2)
            b.dreh([(0.022, 0, 's'), (0.03, 0.02, 'g'), (0.024, 0.045, 's'), (0.036, 0.05, 's'), (0.038, 0.1, 's')], 8, wichtig=0.7)
            b.mit('lack', **lack)
            b.dreh([(0.036, 0.1, 's'), (0.044, 0.3, 'g'), (0.07, 0.52, 'g'), (0.086, 0.58, 'g'), (0.086, 0.62, 's')], 8, wichtig=0.7)
    b.mit('lack', **lack)
    b.kasten(-0.13, 0.1, 0.3, 0.13, 0.145, 0.4, 0.006, wichtig=0.6)
    for x in (-0.085, 0.085):
        b.rohr([(x, 0.14, 0.35), (x * 1.25, 0.38, 0.35), (x * 0.7, 0.62, 0.35)], 0.0145, 6, zu='keins', wichtig=0.6)
    b.mit('messing', rau=0.15)
    for x in (-0.07, 0, 0.07):
        b.kasten(x - 0.018, 0.1, 0.395, x + 0.018, 0.112, 0.5, 0.004, wichtig=0.8)


class _Umriss(Vieleck):
    """Ein Umriss, der auch nach innen gewölbt sein darf: Die Normale folgt dem Lauf der Ecken statt der Mitte."""

    def punkte(self, echt=False, fein=96, hoch=False):
        e = np.asarray(self.e, float)
        n = len(e)
        flaeche = 0.5 * sum(e[i][0] * e[(i + 1) % n][1] - e[(i + 1) % n][0] * e[i][1] for i in range(n))
        sinn = 1 if flaeche < 0 else -1
        C, Nv, Nn, M, bruch, R, E = [], [], [], [], [], [], []
        for i in range(n):
            a, m, c = e[i - 1], e[i], e[(i + 1) % n]
            u, v = (m - a) / np.linalg.norm(m - a), (c - m) / np.linalg.norm(c - m)
            na, nb = sinn * np.array([-u[1], u[0]]), sinn * np.array([-v[1], v[0]])
            wink = math.acos(max(-1, min(1, float(na @ nb))))
            mitte = (na + nb) / (1 + na @ nb)
            if wink > math.radians(40):
                C.append(m); Nv.append(na); Nn.append(nb); M.append(mitte); bruch.append(True)
            else:
                q = (na + nb) / np.linalg.norm(na + nb)
                C.append(m); Nv.append(q); Nn.append(q); M.append(mitte); bruch.append(False)
            R.append(1e9); E.append(mitte)
        for l in (C, Nv, Nn, M, bruch, R, E):
            l.append(l[0])
        return dict(C=np.array(C), Nv=np.array(Nv), Nn=np.array(Nn), M=np.array(M), bruch=np.array(bruch), R=np.array(R), E=np.array(E), zu=True, kreis=False)


@S.modell(kachel=224, aus=0.006, offen=0.25)
def klavierbank(b):
    """Die Klavierbank: 0.6 × 0.32, der Sitz bei y = 0.47."""
    b.mit('lack', farbe=0x141213, rau=0.09, abrieb=0.0)
    for x in (-1, 1):
        for z in (-1, 1):
            with b.bei(x * 0.25, 0, z * 0.115):
                b.dreh([(0.013, 0, 's'), (0.02, 0.06, 'g'), (0.0145, 0.09, 'g'), (0.026, 0.28, 'g'), (0.02, 0.3, 'g'), (0.027, 0.325, 'g'), (0.027, 0.37, 's')], 7)
    b.zug([(-0.02, 0.352, 's'), (0, 0.358, 'g'), (0, 0.41, 'g'), (-0.008, 0.418, 's')], Rechteck(0.3, 0.16, 0.012, 1))
    b.mit('tuch', farbe=0xb0212c, faden=520)
    b.zug([(-0.012, 0.414, 's'), (-0.004, 0.424, 'g'), (-0.008, 0.452, 'g'), (-0.035, 0.467, 'g'), ('zu', 0.475)], Rechteck(0.3, 0.16, 0.02, 1), wichtig=1.1)
    if b.hoch:
        for x in (-0.2, -0.1, 0, 0.1, 0.2):
            for z in (-0.055, 0.055):
                with b.bei(x, 0.4745, z):
                    b.kugel(0.008, 12, 6, nur='hoch')


@S.modell(kachel=352, aus=0.005, ao=0.09, offen=0.06)
def weinwagen(b):
    """Der Weinwagen ohne Flaschen: zwei Böden aus Nussholz (oben bei y = 0.745, unten 0.32) in einem Messinggestell mit Rollen, 0.92 × 0.64."""
    for y0, y1, bx, bz, w in ((0.715, 0.745, 0.44, 0.3, 1.0), (0.29, 0.32, 0.425, 0.285, 0.6)):
        b.mit('holz', farbe=0x7a3f22, maser='x', rau=0.28, glanz=0.05)
        b.zug([Wechsel(wichtig=0.2), ('zu', y0), (0, y0, 's'), Wechsel(wichtig=0.7), (0, y1, 's'), Wechsel(wichtig=w), ('zu', y1)], Rechteck(bx, bz, 0.03, 2))
        b.mit('messing', rau=0.17, alt=0.3)
        b.zug([(0.002, y0 - 0.004, 's'), (0.01, y0 - 0.002, 'g'), (0.0125, y1 - 0.004, 'g'), (0.0125, y1 + 0.012, 'g'), (0.006, y1 + 0.0165, 'g'), (0.0005, y1 + 0.012, 'g'), (0.0, y1 - 0.001, 's')], Rechteck(bx, bz, 0.03, 2), wichtig=0.8)
    for x in (-1, 1):
        for z in (-1, 1):
            with b.bei(x * 0.42, 0, z * 0.28):
                b.mit('messing', rau=0.16, alt=0.3)
                b.dreh([(0.0195, 0.098, 's'), (0.0165, 0.12, 'g'), (0.0165, 0.79, 'g'), (0.024, 0.8, 'g'), (0.023, 0.822, 'g'), (0, 0.836)], 8, wichtig=0.8)
                with b.lage():
                    b.schieb(0, 0.05, 0).drehZ(P2)
                    b.mit('messing', rau=0.2)
                    b.dreh([Grob(2), (0, -0.018), (0.024, -0.0165, 's'), Wechsel('gummi'), Grob(1), (0.048, -0.0135, 'g'), (0.05, 0.0, 'g'), (0.048, 0.0135, 'g'), Grob(2), Wechsel('messing', rau=0.2), (0.024, 0.0165, 's'), (0, 0.018)], 12, wichtig=0.6)
    b.mit('messing', rau=0.16, alt=0.25)
    for x in (-1, 1):      # Schiebebügel an beiden Enden
        b.rohr([(x * 0.43, 0.79, -0.27), (x * 0.505, 0.835, -0.22), (x * 0.52, 0.845, -0.12), (x * 0.52, 0.845, 0.12), (x * 0.505, 0.835, 0.22), (x * 0.43, 0.79, 0.27)], 0.0115, 7, zu='keins')


@S.modell(kachel=256, aus=0.006, offen=0.2)
def sockel(b):
    """Blumensockel: 0.48 breit, 0.67 hoch, Holz mit goldenen Leisten, steht an der Wand (Mitte im Ursprung)."""
    b.mit('holz', farbe=0x7d4225, maser='y', rau=0.3, glanz=0.04)
    b.zug([(0.03, 0, 's'), (0.03, 0.07, 's'), (0.012, 0.09, 'g'), (0, 0.095, 's'), (0, 0.585, 's'), (0.012, 0.6, 'g'), (0.04, 0.622, 'g'), (0.042, 0.66, 's'), (0.034, 0.67, 's'), Wechsel(wichtig=0.6), ('zu', 0.67)], Rechteck(0.2, 0.2))
    b.mit('messing', rau=0.2, alt=0.3)
    if b.hoch:
        for k in range(4):
            with b.lage():
                b.drehY(k * P2)
                with vorne(b, 0.34, 0.2):
                    b.zug([(-0.045, -0.001, 's'), (-0.047, 0.0055, 'g'), (-0.053, 0.0055, 'g'), (-0.055, -0.001, 's')], Rechteck(0.2, 0.245, 0.0, 1), nur='hoch')
                    b.mit('holz', farbe=0x8d4e2c, maser='y', rau=0.3, glanz=0.04)
                    b.zug([(-0.07, -0.001, 's'), (-0.085, 0.0045, 's'), ('zu', 0.0045)], Rechteck(0.2, 0.245), nur='hoch')
                    b.mit('messing', rau=0.2, alt=0.3)
        b.zug([(0.0405, 0.634, 's'), (0.0445, 0.637, 'g'), (0.0445, 0.647, 'g'), (0.0405, 0.65, 's')], Rechteck(0.2, 0.2), nur='hoch')


@S.modell(kachel=448, aus=0.007, offen=0.55)
def kredenz(b):
    """Die Anrichte im Saal: x ±0.76, 0.4 tief, die Marmorplatte bei y = 0.765, drei Türen mit goldenen Leisten."""
    b.mit('holz', farbe=0x6a3820, maser='x', rau=0.3, glanz=0.04)
    b.zug([(0.012, 0, 's'), (0.012, 0.085, 's'), (0.0, 0.1, 's'), (0, 0.72, 's')], Rechteck(0.745, 0.19, 0.0, 1, 0, 0.19), wichtig=0.8)
    for i in range(3):
        with vorne(b, 0.41, 0.378, -0.49 + i * 0.49):
            b.mit('holz', farbe=0x8a4a28, maser='y', rau=0.28, glanz=0.04)
            u = Rechteck(0.228, 0.275)
            b.zug([(0, 0), (0, 0.016, 'v'), (-0.004, 0.02, 'n'), ('zu', 0.02)], u, nur='spiel')
            b.zug([(0, 0), (0, 0.016, 'v'), (-0.004, 0.02, 'n'), (-0.04, 0.02, 's'), (-0.045, 0.0125, 's'), (-0.06, 0.0125, 's'), (-0.08, 0.0185, 's'), ('zu', 0.0185)], u, nur='hoch')
            b.mit('messing', rau=0.18, alt=0.3)
            b.zug([(-0.038, 0.0195, 's'), (-0.0415, 0.0235, 'g'), (-0.0465, 0.0195, 's')], u, nur='hoch')
            if b.hoch:
                for x in (-1, 1):
                    for z in (-1, 1):
                        with b.bei(x * 0.176, 0.02, z * 0.222):
                            b.mass(1, 0.4, 1).kugel(0.0125, 16, 8, nur='hoch')
            with b.bei(0.195 if i < 2 else -0.195, 0.02, -0.06):
                knopf(b, 0.0145)
    b.mit('keramik', farbe=0xcdb49a, rau=0.12)
    b.zug([Wechsel(wichtig=0.2), (-0.03, 0.72, 's'), Wechsel(wichtig=1), (0.016, 0.72, 's'), (0.024, 0.73, 'g'), (0.024, 0.754, 'g'), (0.014, 0.765, 'n'), ('zu', 0.765)], Rechteck(0.76, 0.2, 0.0, 1, 0, 0.2))
    b.mit('messing', rau=0.17)
    b.zug([(0.0235, 0.735, 's'), (0.0262, 0.738, 'g'), (0.0262, 0.747, 'g'), (0.0235, 0.75, 's')], Rechteck(0.76, 0.2, 0.0, 1, 0, 0.2), nur='hoch')


@S.modell(kachel=160, aus=0.005, offen=0.04)
def servierglocke(b):
    """Silberne Servierglocke mit goldenem Knauf: Halbmesser 0.165, 0.195 hoch."""
    b.mit('stahl', rau=0.09, farbe=0xe6e3de, alt=0.1)
    b.dreh([Wechsel(wichtig=0.15), (0, 0), Wechsel(wichtig=1), (0.158, 0, 's'), (0.166, 0.004, 'g'), (0.164, 0.011, 'g'), (0.156, 0.014, 's'), (0.154, 0.045, 'g'), (0.134, 0.09, 'g'), (0.094, 0.128, 'g'), (0.04, 0.148, 'g'), (0.013, 0.152, 's')], 20)
    b.mit('messing', rau=0.15)
    b.dreh([(0.0165, 0.151, 's'), (0.0085, 0.158, 'g'), (0.0095, 0.166, 'g'), (0.0215, 0.176, 'g'), (0.019, 0.19, 'g'), (0, 0.195)], 8)
    if b.hoch:
        b.mit('stahl', rau=0.12, farbe=0xe6e3de)
        for i in range(60):
            with b.lage():
                b.drehY(i / 60 * TAU).schieb(0.1645, 0.0075, 0)
                b.kugel(0.0042, 10, 6, nur='hoch')


@S.modell(kachel=512, aus=0.012, offen=0.55)
def vorhang(b):
    """Ein geraffter Samtvorhang, linke Hälfte: 1.12 breit (x von 0 bis 1.12), von y = 0 (Boden) bis 3.0, zur linken Seite gerafft, die Kordel bei y = 1.1. Der Raum streckt und spiegelt ihn. Goldborte am Rand."""
    def flaeche(u, v, d=0.0):
        y = 3.0 * (1 - v)
        t = np.clip(1 - np.abs(y - 1.1) / np.where(y > 1.1, 1.9, 1.76), 0, 1)
        t = t * t * (3 - 2 * t)
        eng = 1 - 0.63 * t
        welle = 0.5 + 0.5 * np.cos(u * 6 * TAU)
        x = u * 1.12 * eng + 0.012 * np.sin(u * 3 * TAU + y * 1.4)
        z = 0.03 + 0.085 * welle * (0.75 + 0.35 * t) + 0.02 * np.sin(u * 4 + y) + d
        return np.stack([x, y + 0.012 * np.cos(u * 6 * TAU) * (v > 0.98), z], -1)
    b.mit('tuch', farbe=0xa61e28, faden=480, rau=0.7)
    b.flaeche(flaeche, 24, [0, 0.2, 0.42, 0.56, 0.633, 0.71, 0.85, 1], fein=(240, 120), wende=True)
    if b.hoch:
        b.mit('messing', rau=0.4, alt=0.4)
        b.flaeche(lambda u, v: flaeche(0.965 + 0.02 * u, v, 0.0012), 1, 1, fein=(4, 160), nur='hoch', wende=True)
    b.mit('messing', rau=0.32, alt=0.45)
    ring = [(0.21 + 0.225 * math.cos(w), 1.1 + 0.012 * math.sin(w * 2), 0.085 + 0.075 * math.sin(w)) for w in np.linspace(math.pi * 1.05, -math.pi * 0.05, 9)]
    b.rohr(ring, 0.0175, 6, zu='beide')
    if b.hoch:      # gedrehte Kordel
        p = np.array(ring)
        for k in range(3):
            weg = []
            for t in np.linspace(0, 1, 90):
                m = np.array([np.interp(t * 8, range(9), p[:, a]) for a in range(3)])
                w = t * 38 + k / 3 * TAU
                weg.append(tuple(m + np.array([0, math.cos(w), math.sin(w)]) * 0.0105))
            b.rohr(weg, 0.0088, 8, nur='hoch')
    with b.bei(0.3, 1.08, 0.165):      # Quaste
        b.dreh([(0, -0.17), (0.03, -0.165, 's'), (0.0235, -0.09, 'g'), (0.016, -0.066, 's'), (0.0245, -0.05, 'g'), (0.0245, -0.034, 'g'), (0.0135, -0.016, 'g'), (0, -0.01)], 8)
        if b.hoch:
            for i in range(30):
                w = i / 30 * TAU
                b.rohr([(0.0165 * math.cos(w), -0.066, 0.0165 * math.sin(w)), (0.0238 * math.cos(w), -0.092, 0.0238 * math.sin(w)), (0.03 * math.cos(w), -0.168, 0.03 * math.sin(w))], 0.0022, 6, nur='hoch')


@S.modell(kachel=384, aus=0.01, offen=0.55)
def enteBild(b):
    """Das Bild der Gründer-Ente in schwerem Goldrahmen: 1.0 breit, 1.24 hoch, die Mitte im Ursprung."""
    with vorne(b):
        b.mit('messing', rau=0.24, alt=0.55)
        u = Rechteck(0.5, 0.62)
        b.zug([(0, 0, 's'), (0.0, 0.03, 'g'), (-0.012, 0.06, 'g'), (-0.03, 0.066, 'g'), (-0.05, 0.045, 'g'), (-0.075, 0.05, 'g'), (-0.09, 0.03, 's'), (-0.094, 0.018, 's')], u)
        b.mit('leder', farbe=0x3c241c, rau=0.7)
        b.zug([(-0.093, 0.018, 'v'), ('zu', 0.018)], u)
        if b.hoch:
            b.mit('messing', rau=0.18, alt=0.6)
            for x in (-1, 1):      # geschnitzte Ecken
                for z in (-1, 1):
                    for i in range(5):
                        with b.lage():
                            b.schieb(x * 0.452, 0.056, z * 0.572).drehY(math.atan2(-z, x) + (i - 2) * 0.5).schieb(-0.034, 0, 0).mass(1, 0.3, 0.42)
                            b.kugel(0.033, 16, 8, nur='hoch')
            e = Rechteck(0.438, 0.558).punkte()['C']
            l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
            for s in np.linspace(0, l[-1], 160, endpoint=False):
                with b.bei(np.interp(s, l, e[:, 0]), 0.0475, np.interp(s, l, e[:, 1])):
                    b.kugel(0.0062, 10, 6, nur='hoch')


@S.modell(kachel=512, aus=0.034, offen=0.55)
def haube(b):
    """Der Schirm der Haube: sitzt auf der Kante (y = 0), 1.26 hoch, unten 3.65 breit und 1.0 tief, oben schmaler. Grüner Lack, vier Rippen aus Messing."""
    k = kurve([0, 0.3, 0.62, 1.0], [1.0, 0.86, 0.74, 0.66])
    bx, h = 1.825, 1.26
    tief = lambda q: 0.35 + 0.65 * (q - 0.62) / 0.38

    def vorn(u, v):
        q = k(v)
        return np.stack([(u * 2 - 1) * bx * q, h * v, tief(q)], -1)

    def seite(s):
        def f(u, v):
            q = k(v)
            return np.stack([s * bx * q, h * v, tief(q) * (1 - u if s > 0 else u)], -1)
        return f
    stufen = [0, 0.17, 0.36, 0.62, 1]
    b.mit('lack', farbe=HELL, farbton=1, rau=0.16, abrieb=0.0)
    b.flaeche(vorn, 1, stufen, fein=(80, 40), wende=False)
    for s in (-1, 1):
        b.flaeche(seite(s), 1, stufen, fein=(20, 40))
    b.mit('messing', rau=0.17, alt=0.3)
    for u in (-1, -0.34, 0.34, 1):
        weg = [(u * bx * float(k(v)), h * v, float(tief(k(v))) + 0.006) for v in (0, 0.17, 0.36, 0.62, 1)]
        b.rohr(weg, 0.029, 6, zu='keins')
    if b.hoch:
        for u in (-1, -0.34, 0.34, 1):
            for v in np.linspace(0.04, 0.96, 13):
                q = float(k(v))
                with b.lage():
                    b.schieb(u * bx * q, h * v, float(tief(q)) + 0.034).drehX(P2)
                    niete(b, 0.011, 0.6)
    with b.bei(0.02, h * 0.33, float(tief(k(0.33))) + 0.013):      # das Wappen in der Mitte, ein wenig vor dem Blech: Es wölbt sich nach vorne
        b.drehX(-0.52)
        b.mit('messing', rau=0.16, alt=0.35)
        if b.hoch:
            b.mass(0.52, 0.52, 0.08)
            wappen(b, True)


# ---------- Das Täfer ----------
NUSS, NUSSHELL, NUSSDUNKEL = 0x8a4826, 0x99532e, 0x5d3019


@S.modell(kachel=384, aus=0.01, offen=0.55)
def feld(b):
    """Ein Feld im Täfer: profilierte Leiste, goldener Stab, abgeplattete Füllung aus Nussholz. 1 × 1, die Mitte im Ursprung. rand 0.14."""
    with vorne(b):
        u = Rechteck(0.5, 0.5)
        b.mit('holz', farbe=NUSSHELL, maser='y', rau=0.3, glanz=0.05)
        b.zug([(0, 0, 's'), (-0.01, 0.018, 'n'), ('zu', 0.018)], u, nur='spiel')
        b.zug([(0, 0, 's'), (-0.003, 0.014, 'g'), (-0.014, 0.0225, 'g'), (-0.028, 0.0165, 'g'), (-0.036, 0.009, 's'), (-0.054, 0.009, 's'), (-0.1, 0.0185, 's'), ('zu', 0.0185)], u, nur='hoch')
        b.mit('messing', rau=0.2, alt=0.35)
        b.zug([(-0.037, 0.0085, 's'), (-0.0405, 0.0145, 'g'), (-0.0475, 0.0145, 'g'), (-0.051, 0.0085, 's')], u, nur='hoch')


@S.modell(kachel=320, aus=0.014, offen=0.5)
def gesims(b):
    """Das Gesims über dem Täfer, ein Meter lang: goldener Stab, Zahnschnitt, Kehle, Krone mit Goldkante. y von −0.29 bis 0.31, steht 0.22 vor."""
    b.mit('messing', rau=0.18, alt=0.35)
    leiste(b, [[(0, -0.29), (0.09, -0.29)], [(0.09, -0.29), (0.103, -0.281), (0.103, -0.266), (0.088, -0.256)]])
    b.mit('holz', farbe=NUSSDUNKEL, maser='x', rau=0.32, glanz=0.05)
    leiste(b, [[(0.088, -0.256), (0.088, -0.1)], [(0.088, -0.1), (0.108, -0.085), (0.118, -0.05), (0.118, -0.012)], [(0.118, -0.012), (0.135, -0.012)]])
    b.mit('holz', farbe=NUSS, maser='x', rau=0.3, glanz=0.05)
    leiste(b, [[(0.135, -0.012), (0.135, 0.02)], [(0.135, 0.02), (0.142, 0.1), (0.165, 0.17), (0.2, 0.21)], [(0.2, 0.21), (0.2, 0.272)]])
    b.mit('messing', rau=0.18, alt=0.35)
    leiste(b, [[(0.2, 0.272), (0.217, 0.279), (0.222, 0.293), (0.214, 0.308)], [(0.214, 0.308), (0, 0.31)]])
    if b.hoch:
        b.mit('holz', farbe=NUSS, maser='y', rau=0.32, glanz=0.05)
        for i in range(14):      # Zahnschnitt
            x = -0.5 + (i + 0.5) / 14
            b.kasten(x - 0.02, -0.232, 0.08, x + 0.02, -0.125, 0.0985, 0.003, nur='hoch')
        b.mit('messing', rau=0.18, alt=0.4)
        for i in range(28):
            with b.bei(-0.5 + (i + 0.5) / 28, -0.273, 0.1005):
                b.kugel(0.0078, 12, 8, nur='hoch')


@S.modell(kachel=256, aus=0.012, offen=0.5)
def leisten(b):
    """Fussleiste (bis y = 0.18) und Stuhlleiste (y = 0.89 bis 0.945) des Täfers, ein Meter lang."""
    b.mit('holz', farbe=NUSSDUNKEL, maser='x', rau=0.34, glanz=0.04)
    leiste(b, [[(0.052, 0), (0.052, 0.115)], [(0.052, 0.115), (0.05, 0.135), (0.036, 0.15), (0.028, 0.158)]])
    b.mit('messing', rau=0.2, alt=0.4)
    leiste(b, [[(0.028, 0.158), (0.034, 0.163), (0.034, 0.173), (0.024, 0.18), (0, 0.18)]])
    b.mit('holz', farbe=NUSS, maser='x', rau=0.32, glanz=0.05)
    leiste(b, [[(0, 0.885), (0.016, 0.888), (0.022, 0.9), (0.024, 0.905)]])
    b.mit('messing', rau=0.18, alt=0.35)
    leiste(b, [[(0.024, 0.905), (0.036, 0.909), (0.041, 0.92), (0.034, 0.932)], [(0.034, 0.932), (0, 0.94)]])


@S.modell(kachel=224, aus=0.01, offen=0.2)
def pfosten(b):
    """Der Pfosten der Schwingtür: Messing, 0.12 breit, 0.94 hoch, darauf eine Kugel (bis 1.075). Steht auf y = 0, die Mitte im Ursprung."""
    b.mit('messing', rau=0.19, alt=0.4)
    b.zug([(0.012, 0, 's'), (0.012, 0.06, 's'), (0.0, 0.08, 'g'), (0, 0.85, 's'), (0.008, 0.862, 'g'), (0.02, 0.885, 'g'), (0.02, 0.92, 's'), (0.01, 0.935, 'g'), Wechsel(wichtig=0.7), ('zu', 0.94)], Rechteck(0.06, 0.06))
    b.dreh([(0.034, 0.936, 's'), (0.03, 0.948, 'g'), (0.022, 0.954, 'g')], 12)
    with b.bei(0, 1.008, 0):
        b.kugel(0.066, 14, 8)
    if b.hoch:
        for k in range(4):      # vertiefte Füllung auf jeder Seite
            with b.lage():
                b.drehY(k * P2)
                with vorne(b, 0.465, 0.06):
                    b.zug([(-0.012, -0.001, 's'), (-0.0135, 0.0032, 'g'), (-0.0165, 0.0032, 'g'), (-0.018, -0.001, 's')], Rechteck(0.06, 0.375), nur='hoch')


@S.modell(kachel=384, aus=0.014, offen=0.5)
def sternenschild(b):
    """Das Schild mit den fünf Sternen: 1.6 × 0.48, die Mitte im Ursprung, schweres Messing auf dunklem Leder."""
    with vorne(b):
        u = Rechteck(0.8, 0.24)
        b.mit('messing', rau=0.18, alt=0.45)
        b.zug([(0, 0, 's'), (0, 0.045, 'g'), (-0.015, 0.066, 'g'), (-0.036, 0.058, 'g'), (-0.05, 0.03, 's')], u)
        b.mit('leder', farbe=0x3a221b, rau=0.65)
        b.zug([(-0.049, 0.03, 'v'), ('zu', 0.03)], u)
        if b.hoch:
            b.mit('messing', rau=0.15, alt=0.35)
            for i in range(-2, 3):
                p = [(math.sin(k * math.pi / 5) * (0.118 if k % 2 == 0 else 0.049), -math.cos(k * math.pi / 5) * (0.118 if k % 2 == 0 else 0.049)) for k in range(10)]
                for k in range(10):
                    (x0, z0), (x1, z1) = p[k], p[(k + 1) % 10]
                    x0 += i * 0.27; x1 += i * 0.27
                    m = np.array([[i * 0.27, 0.044, 0.004], [x0, 0.0305, z0 + 0.004], [x1, 0.0305, z1 + 0.004]])
                    b.flaeche(lambda s, t, m=m: m[0] + (m[1] - m[0]) * (s * (1 - t))[..., None] + (m[2] - m[0]) * (s * t)[..., None], 1, 1, fein=(8, 8), nur='hoch', wende=True)
            e = Rechteck(0.769, 0.209).punkte()['C']
            l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
            for s in np.linspace(0, l[-1], 150, endpoint=False):
                with b.bei(np.interp(s, l, e[:, 0]), 0.0585, np.interp(s, l, e[:, 1])):
                    b.kugel(0.006, 10, 6, nur='hoch')


@S.modell(kachel=192, aus=0.02, offen=0.6)
def schabracke(b):
    """Ein Bogen der Schabracke über dem Fenster: roter Samt mit Goldfranse, 0.74 breit, oben bei y = 0, der Bauch hängt bis −0.4."""
    tief = lambda u: 0.13 + 0.27 * np.sin(np.pi * u) ** 0.8
    f = lambda u, v: np.stack([(u - 0.5) * 0.74, -tief(u) * v, 0.2 + 0.075 * np.sin(np.pi * u) * np.sin(np.pi * (0.15 + 0.6 * v)) + 0.0 * v], -1)
    b.mit('tuch', farbe=0x9c1b25, faden=260, rau=0.75)
    if b.hoch:
        g = lambda u, v: f(u, v) + np.stack([0 * u, 0 * u, 0.007 * np.sin(v * 34 * (0.35 + 0.65 * np.sin(np.pi * u))) * np.minimum(1, v * 4)], -1)      # die Falten laufen von Ecke zu Ecke
        b.flaeche(g, 1, 1, fein=(48, 72), wende=True, nur='hoch')
    b.flaeche(f, 6, [0, 0.5, 0.93], fein=(48, 24), wende=True, nur='spiel')
    b.mit('messing', rau=0.4, alt=0.6)
    b.flaeche(lambda u, v: f(u, 0.93 + 0.07 * v) + np.stack([0 * u, 0 * u, 0.004 + 0 * u], -1), 6, 1, fein=(48, 4), wende=True)
    if b.hoch:
        for i in range(74):
            u = (i + 0.5) / 74
            p = f(np.array(u), np.array(0.945))
            with b.bei(p[0], p[1] - 0.006, p[2] + 0.006):
                b.mass(1, 2.6, 0.8).kugel(0.0042, 8, 6, nur='hoch')


@S.modell(kachel=160, aus=0.01, offen=0.5)
def rosette(b):
    """Die Rosette an der Decke, an der ein Kronleuchter hängt: Halbmesser 0.36, die Decke liegt bei y = 0, sie schaut nach unten."""
    b.mit('messing', rau=0.2, alt=0.4)
    with b.lage():
        b.drehX(math.pi)
        b.dreh([(0.36, 0, 's'), (0.355, 0.012, 'g'), (0.33, 0.02, 'g'), (0.3, 0.014, 's'), (0.29, 0.014, 's'), (0.2, 0.034, 'g'), (0.12, 0.05, 'g'), (0.06, 0.07, 'g'), (0.02, 0.085, 's')], 20)
        if b.hoch:
            for i in range(16):
                with b.lage():
                    b.drehY(i / 16 * TAU).schieb(0.21, 0.031, 0).drehZ(-0.2).mass(1, 0.14, 0.42)
                    b.kugel(0.075, 24, 12, nur='hoch')


@S.modell(kachel=144, aus=0.004, offen=0.2)
def weinglas(b):
    """Ein Glas Weisswein auf dem Weinwagen: 0.165 hoch. Das Kristall ist hier ein Spiegel: Es zeigt den Raum, wie echtes Glas, und kostet keine Durchsicht. Den Wein färbt der Raum."""
    b.mit('stahl', farbe=0xe4ebe8, rau=0.07, alt=0.0)
    b.dreh([Wechsel(wichtig=0.1), (0, 0.001), Wechsel(wichtig=1), (0.032, 0.001, 's'), (0.0315, 0.0045, 'g'), (0.014, 0.009, 'g'), (0.0052, 0.022, 'g'), (0.0046, 0.058, 'g'), (0.0075, 0.069, 'g'), (0.022, 0.08, 'g'), (0.0325, 0.0965, 's')], 10)
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.08)
    b.dreh([(0.0325, 0.0965, 's'), (0.0352, 0.114, 'g'), (0.0348, 0.124, 's')], 10)
    b.mit('stahl', farbe=0xf0f4f2, rau=0.07, alt=0.0)
    b.dreh([(0.0348, 0.124, 's'), (0.0325, 0.147, 'g'), (0.0295, 0.165, 's'), (0.0283, 0.165, 's'), (0.0312, 0.147, 'g'), (0.0333, 0.124, 's')], 10)
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.05)
    b.dreh([(0.0334, 0.124, 's'), (0, 0.124)], 10, wichtig=0.6)
