# Was am Herd und auf dem Brett gebraucht wird: Pfanne, Kochtopf, Messer, Wender, Kellen, Reibe, Schwamm, Löscher, Kübel, Mopp, Schwenkrost.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, TAU
from zier import kurve, schrift, ente, niete, schild, P2
from . import SAMMLUNG as S


@S.modell(kachel=512, aus=0.005)
def pfanne(b):
    """Pfanne: Die Bratfläche liegt bei y = 0 und reicht bis PFANNE_R, der Stiel zeigt nach vorne rechts."""
    b.mit('gusseisen')
    b.dreh([Grob(2), (0, -0.016), Wechsel(wichtig=0.45), (0.218, -0.016, 'v'), Grob(1), (0.252, -0.008, 'n'), Wechsel(wichtig=0.8), (0.347, 0.098, 's'), (0.335, 0.098, 's'),
            Wechsel('eingebrannt', wichtig=1.5), (0.262, 0.012, 'g'), Grob(2), (0.236, 0.0, 'n'), (0, 0)], 40)
    with b.lage():
        b.drehY(-0.62)
        b.mit('messing').rohr([(0.338, 0.064, 0), (0.43, 0.105, 0)], [0.03, 0.026], 8, zu='anfang')
        b.mit('holz', farbe='holzdunkel', maser=(0.8, 0.15, 0.57)).rohr([(0.425, 0.103, 0), (0.5, 0.13, 0), (0.66, 0.165, 0), (0.775, 0.165, 0)], [0.025, 0.034, 0.037, 0.029], 8, zu='ende')
        # Zwinge, Nieten und die Öse am Ende: nur im Relief
        b.mit('messing')
        b.rohr([(0.418, 0.1, 0), (0.432, 0.106, 0)], 0.0305, 8, nur='hoch', zu='keins')
        for x, y in ((0.52, 0.166), (0.63, 0.196)):
            with b.bei(x, y, 0):
                b.kugel(0.011, 12, 4, von=0.05, nur='hoch')


@S.modell(kachel=384, aus=0.006)
def kochtopf(b):
    """Kochtopf: Kupfer, innen verzinnt. Das Wasser steht bei y = 0.17 mit Halbmesser 0.212."""
    b.mit('kupfer', hammer=0.0007)
    b.dreh([Grob(2), (0, -0.015), Wechsel(wichtig=0.3), (0.2, -0.015, 'v'), Grob(1), (0.2265, 0.012, 'n'), Wechsel(wichtig=1.0), (0.2265, 0.258, 'v'), (0.243, 0.2745, 'g'), (0.236, 0.284, 'g'),
            Wechsel('stahl', strich='rund', rau=0.34, alt=0.5), (0.2145, 0.268, 'n'), (0.2145, 0.034, 'v'), (0.188, 0.008, 'n'), Grob(2), (0, 0.008)], 28)
    for s in (-1, 1):
        b.mit('messing', rau=0.17)
        b.rohr([(s * 0.223, 0.214, 0.064), (s * 0.268, 0.222, 0.061), (s * 0.301, 0.226, 0.036), (s * 0.301, 0.226, -0.036), (s * 0.268, 0.222, -0.061), (s * 0.223, 0.214, -0.064)], 0.0135, 8, zu='keins')
        for z in (-0.064, 0.064):      # Nietplatten: nur im Relief
            with b.lage():
                b.drehY(-math.asin(z / 0.2265) * s).schieb(s * 0.2262, 0.214, 0).drehZ(-s * P2)
                with b.lage():
                    b.mass(1.25, 1, 0.92)
                    b.dreh([(0, 0), (0.026, 0, 's'), (0.026, 0.0022, 'g'), (0.022, 0.0036, 'g'), (0, 0.0036)], 32, nur='hoch')
                for x in (-0.022, 0.022):
                    with b.bei(x, 0.003, 0):
                        niete(b, 0.0062, 0.5)


@S.modell(kachel=320, aus=0.004)
def messer(b):
    """Kochmesser: Schneide entlang x von −0.21 bis 0.1 bei y = 0, Spitze bei −x, der Griff reicht bis x = 0.287."""
    oben = lambda t: 0.088 * (1 - (1 - t) ** 3.6)      # der Rücken: vorne geschwungen bis zur Spitze
    dick = lambda t: 0.0006 + 0.0052 * np.clip(t / 0.35, 0, 1) ** 0.8
    fase = lambda t: np.minimum(0.0165, oben(t) * 0.36)

    def ort(s, a, z):
        def f(u, v):
            q = a + (z - a) * v      # 0 Schneide, 1 Ende des Anschliffs, 2 Rücken
            y = np.where(q < 1, q * fase(u), fase(u) + (q - 1) * (oben(u) - fase(u)))
            d = np.where(q < 1, 0.0004 + (dick(u) - 0.0004) * q, dick(u) * (1 - 0.18 * (q - 1)))
            return np.stack([-0.21 + 0.31 * u, y, s * d], -1)
        return f
    laenge = [0, 0.05, 0.14, 0.3, 0.52, 1]
    for s in (1, -1):
        b.mit('stahl', strich='y', rau=0.2, alt=0.1)
        b.flaeche(ort(s, 1, 2), laenge, 1, eben=((1, 0, 0), (0, 1, 0)), wende=s < 0, fein=(60, 12), wichtig=1.25)
        b.mit('stahl', strich=(0.35, 1, 0), rau=0.12, alt=0.0, farbe=0xf4f3ef)
        b.flaeche(ort(s, 0, 1), laenge, 1, eben=((1, 0, 0), (0, 1, 0)), wende=s < 0, fein=(60, 6))
        with b.lage():      # geätzt: die Ente und der Name des Hauses
            b.schieb(0.0, 0.05, s * 0.0052)
            if s < 0:
                b.drehY(math.pi)
            b.mit('stahl', farbe=0x86827e, rau=0.5)
            with b.bei(0.052 * s, 0.002, 0):
                b.mass(0.036, 0.036, 0.004)
                ente(b)
            with b.bei(-0.022 * s, 0, 0):
                schrift(b, 'MUNCLER', 0.0125, 0.0006, breit=0.082)
    b.mit('stahl', strich='x', rau=0.2)
    b.flaeche(lambda u, v: np.stack([-0.21 + 0.31 * u, oben(u), (v * 2 - 1) * dick(u) * 0.82], -1), laenge, 1, wende=True, fein=(60, 4), wichtig=0.7)
    b.flaeche(lambda u, v: np.stack([np.full_like(u, 0.1), v * 0.03, (1 - u * 2) * (0.0004 + (dick(1.0) - 0.0004) * np.clip(v * 0.03 / fase(1.0), 0, 1))], -1), 1, [0, 0.55, 1], wichtig=0.4, fein=(4, 8))      # das Ende der Klinge unter dem Kropf
    # Kropf, Griff und drei Nieten
    b.mit('messing', rau=0.2)
    b.rohr([(0.093, 0.052, 0), (0.1, 0.055, 0), (0.121, 0.0585, 0)], [0.036, 0.0385, 0.031], 8, zu='beide', breit=0.46, dreh=TAU / 16)
    b.mit('holz', farbe='holzdunkel', maser='x', rau=0.32)
    b.rohr([(0.119, 0.058, 0), (0.17, 0.0615, 0), (0.225, 0.0585, 0), (0.262, 0.0492, 0), (0.279, 0.0415, 0), (0.2885, 0.0362, 0)], [0.0295, 0.028, 0.0255, 0.0282, 0.0265, 0.0165], 8, zu='ende', breit=0.62, dreh=TAU / 16)
    b.mit('messing', rau=0.18)
    for x, y in ((0.148, 0.061), (0.193, 0.0612), (0.238, 0.0555)):
        for s in (-1, 1):
            with b.lage():
                b.schieb(x, y, s * 0.0158).drehX(s * P2)
                b.dreh([(0, -0.002), (0.0068, -0.002, 's'), (0.0068, 0.0009, 'g'), (0.0052, 0.0014, 'g'), (0, 0.0014)], 20, nur='hoch')


@S.modell(kachel=288, aus=0.004)
def wender(b):
    """Pfannenwender: Blatt um den Ursprung, Stiel nach vorne (+z) und oben."""
    b.mit('stahl', strich='z', rau=0.24, alt=0.3)
    # Blatt mit drei Schlitzen: fünf Streifen, die Schneide hinten ist dünn
    for x0, z0, x1, z1 in ((-0.068, -0.05, -0.047, 0.05), (-0.03, -0.05, -0.0115, 0.05), (0.0095, -0.05, 0.028, 0.05), (0.045, -0.05, 0.066, 0.05)):
        b.kasten(x0, 0, z0, x1, 0.005, z1, 0.0012, ohne='uo')
        for y, w in ((0.005, 1), (0, -1)):
            b.flaeche(lambda u, v, a=x0, c=x1, h=y: np.stack([a + (c - a) * u, np.full_like(u, h), z1 + (z0 - z1) * v], -1), 1, 1, eben=((1, 0, 0), (0, 0, 1)), wende=w < 0, fein=(4, 8), wichtig=1.0 if w > 0 else 0.4)
    ecke = lambda z: 0.066 - 0.012 * np.clip((-0.07 - z) / 0.016, 0, 1) ** 2
    b.zug([('zu', 0), (0, 0, 's'), (0, 0.005, 's'), ('zu', 0.005)], Rechteck(0.067, 0.018, 0.012, 2, -0.001, -0.068), fase=0.0012)
    b.zug([('zu', 0), (0, 0, 's'), (0, 0.005, 's'), ('zu', 0.005)], Rechteck(0.067, 0.0155, 0.014, 2, -0.001, 0.0645), fase=0.0012)
    b.rohr([(0, 0.004, 0.066), (0, 0.012, 0.09), (0, 0.036, 0.126), (0, 0.076, 0.17)], [0.0085, 0.01, 0.0105, 0.012], 6, zu='keins', breit=1.35)
    b.mit('messing').rohr([(0, 0.07, 0.163), (0, 0.095, 0.19)], [0.0185, 0.0205], 8, zu='anfang')
    b.mit('holz', farbe='holzdunkel', maser=(0, 0.68, 0.72)).rohr([(0, 0.093, 0.187), (0, 0.13, 0.227), (0, 0.18, 0.28), (0, 0.232, 0.337)], [0.0195, 0.0255, 0.0265, 0.0195], 8, zu='ende')
    b.mit('messing')
    for y, z in ((0.137, 0.234), (0.187, 0.287)):
        with b.lage():
            b.schieb(0, y, z).drehX(-0.75).schieb(0, 0.0255, 0)
            niete(b, 0.0065, 0.4)
    with b.lage():
        b.schieb(0, 0.012, 0.09).drehX(-0.5).schieb(0, 0.009, 0)
        b.mit('stahl', rau=0.2)
        niete(b, 0.005, 0.5)


@S.modell(kachel=192, aus=0.004)
def kelle(b):
    """Holzlöffel zum Kochen: Die Laffe liegt um den Ursprung, der Stiel zeigt nach vorne oben."""
    b.mit('holz', farbe=0xb9773e, maser=(0, 0.75, 0.6), rau=0.5)
    with b.lage():
        b.mass(1, 1, 1.25)
        b.dreh([(0, -0.024), (0.032, -0.018, 'g'), (0.05, 0.001, 'g'), (0.0515, 0.009, 'g'), (0.045, 0.0105, 'g'), (0.03, -0.004, 'g'), (0, -0.011)], 16)
    b.rohr([(0, 0.0, 0.05), (0, 0.045, 0.068), (0, 0.17, 0.1), (0, 0.3, 0.145), (0, 0.42, 0.19)], [0.0135, 0.0115, 0.012, 0.0135, 0.0165], 7, zu='ende')


@S.modell(kachel=256, aus=0.004)
def schoepfkelle(b):
    """Schöpfkelle: Der Ursprung liegt mitten in der Schöpfe auf der Höhe ihres Rands, der Stiel zeigt nach +x und nach oben."""
    r = 0.058
    b.mit('stahl', rau=0.22, alt=0.3)
    b.dreh([(0, -r * 0.92), (r * 0.5, -r * 0.8, 'g'), (r * 0.87, -r * 0.46, 'g'), (r, -0.002, 'g'), (r + 0.001, 0.0012, 'g'), (r - 0.004, 0.0006, 'g'), (r * 0.83, -r * 0.42, 'g'), (r * 0.46, -r * 0.72, 'g'), (0, -r * 0.82)], 18)
    b.rohr([(r - 0.004, -0.004, 0), (r + 0.026, 0.012, 0), (r + 0.05, 0.05, 0), (r + 0.075, 0.13, 0), (r + 0.09, 0.3, 0)], [0.0062, 0.0062, 0.0062, 0.0062, 0.0068], 6, zu='keins', breit=1.7)
    b.mit('kunststoff', farbe=0x24201f)
    b.rohr([(r + 0.0895, 0.295, 0), (r + 0.0925, 0.345, 0), (r + 0.0955, 0.402, 0)], [0.0112, 0.0122, 0.0112], 8, zu='beide', breit=1.35)
    b.mit('stahl', rau=0.2)
    for y in (0.32, 0.375):
        with b.lage():
            b.schieb(r + 0.0905 + (y - 0.295) * 0.05 + 0.011, y, 0).drehZ(-P2)
            niete(b, 0.004, 0.4)


@S.modell(kachel=224, aus=0.004)
def reibe(b):
    """Käsereibe mit einem Stück Käse davor. Der Ursprung liegt unten an der Reibe."""
    b.mit('stahl', strich='y', rau=0.28)
    b.kasten(-0.035, 0, -0.004, 0.035, 0.15, 0.004, 0.0015)
    # Zähne: kleine aufgeworfene Zungen mit dunklem Loch, nur im Relief
    for j in range(9):
        for i in range(5):
            x, y = (i - 2) * 0.0125 + (0.0031 if j % 2 else -0.0031), 0.014 + j * 0.0152
            with b.bei(x, y, 0.004):
                b.mit('farbe', farbe=0x171412, rau=0.9)
                with b.lage():
                    b.schieb(0, -0.0024, 0).mass(1, 1, 0.12)
                    b.kugel(0.0033, 16, 8, nur='hoch')
                b.mit('stahl', rau=0.18)
                with b.lage():
                    b.schieb(0, 0.0014, 0).drehX(-0.5).mass(1, 0.8, 0.5)
                    b.kugel(0.0038, 16, 8, nur='hoch')
    b.mit('kunststoff', farbe=0x24201f)
    b.kasten(-0.031, 0.148, -0.0085, 0.031, 0.202, 0.0085, 0.003, ecken=0.0, weich=True)
    b.mit('schwammig', farbe=0xf2cf62, poren=120)
    with b.lage():
        b.schieb(0, 0.07, 0.03).drehX(0.3)
        from formen import Vieleck
        with b.lage():
            b.drehX(P2)
            b.zug([('zu', -0.02), (0, -0.02, 's'), (0, 0.02, 's'), ('zu', 0.02)], Vieleck([(0.031, 0.03), (0, -0.042), (-0.031, 0.03)], 0.004, 1), fase=0.0015)


@S.modell(kachel=224, aus=0.005)
def schwamm(b):
    """Putzschwamm: gelb, oben die grüne Kratzseite."""
    u = Rechteck(0.075, 0.05, 0.013, 2)
    b.mit('schwammig', farbe=0xf4c63c, poren=210)
    b.zug([('zu', 0), (-0.006, 0, 'v'), (0, 0.006, 'n'), (0, 0.034, 'g')], u)
    b.mit('schwammig', farbe=0x3f8a4c, poren=520)
    b.zug([(0, 0.034, 'g'), (0.0008, 0.043, 'v'), (-0.004, 0.048, 'n'), ('zu', 0.048)], u)


@S.modell(kachel=320, aus=0.006)
def loescher(b):
    """Feuerlöscher: rote Flasche mit Schlauch, der Hebel zeigt nach +x."""
    b.mit('lack', abrieb=0.2)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.3), (0.085, 0, 'v'), Grob(1), (0.0955, 0.014, 'n'), Wechsel(wichtig=1.0), (0.0955, 0.292, 'v'), (0.083, 0.336, 'g'), (0.056, 0.368, 'g'), (0.036, 0.379, 's'),
            Wechsel('messing'), (0.03, 0.379, 's'), (0.03, 0.397, 's'), (0, 0.397)], 20)
    # Banderole mit Flamme und Schrift
    b.mit('papier', farbe='creme')
    b.dreh([(0.0957, 0.118, 's'), (0.0966, 0.119, 's'), (0.0966, 0.221, 's'), (0.0957, 0.222, 's')], 48, nur='hoch')
    b.mit('farbe', farbe=0x9e1118, rau=0.4)
    schrift(b, 'FEUER?', 0.034, 0.0006, rund=0.0966)
    for y in (0.134, 0.206):
        b.dreh([(0.0966, y - 0.0022, 's'), (0.0972, y - 0.0022, 's'), (0.0972, y + 0.0022, 's'), (0.0966, y + 0.0022, 's')], 48, nur='hoch')
    b.mit('kunststoff', farbe=0x211d1c)
    b.kasten(-0.029, 0.392, -0.018, 0.031, 0.428, 0.018, 0.004, weich=True, ohne='u')
    b.rohr([(-0.02, 0.436, 0), (0.03, 0.44, 0), (0.104, 0.452, 0)], [0.0085, 0.0085, 0.0075], 6, breit=1.7)
    b.rohr([(0.02, 0.405, 0), (0.06, 0.398, 0), (0.092, 0.383, 0)], [0.008, 0.0075, 0.007], 6, breit=1.5, zu='ende')
    b.mit('gummi')
    b.rohr([(-0.024, 0.41, 0), (-0.075, 0.405, 0.004), (-0.122, 0.368, 0.012), (-0.14, 0.29, 0.024), (-0.136, 0.2, 0.038), (-0.128, 0.155, 0.045)], 0.0115, 7, zu='keins')
    b.rohr([(-0.129, 0.162, 0.044), (-0.127, 0.138, 0.0475), (-0.124, 0.1, 0.052)], [0.0135, 0.0165, 0.0225], 8, zu='ende')
    b.mit('messing')
    with b.lage():      # Manometer und Sicherungsring
        b.schieb(0.004, 0.411, 0.0178).drehX(P2)
        b.dreh([(0, 0), (0.0135, 0, 's'), (0.0135, 0.003, 'g'), (0.0105, 0.0034, 's'), (0.0105, 0.0018, 's'), (0, 0.0018)], 32, nur='hoch')
        b.mit('farbe', farbe=0x3f8a4c, rau=0.4)
        b.dreh([(0.0035, 0.0018, 's'), (0.0035, 0.0023, 's'), (0.0095, 0.0023, 's'), (0.0095, 0.0018, 's')], 24, bogen=1.4, start=0.6, nur='hoch')


def _kuebel(b, rand):
    """Der Kübel, ohne Farbe und Rand. Aussen gilt, was beim Aufruf eingestellt ist."""
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.158, 0, 'v'), Grob(1), (0.1735, 0.016, 'n'), Wechsel(wichtig=1.0), (0.2, 0.452, 's')], 24)
    b.mit(rand, rau=0.2)
    b.dreh([(0.2, 0.448, 's'), (0.2095, 0.45, 'g'), (0.2135, 0.4655, 'g'), (0.2085, 0.4805, 'g'), (0.194, 0.4805, 'g'), (0.1895, 0.462, 's')], 24)
    b.mit('kunststoff', farbe=0x120d0b, rau=0.7)
    b.dreh([(0.1895, 0.466, 'v'), (0.181, 0.34, 's'), Grob(2), (0, 0.34)], 24, wichtig=0.3)


@S.modell(kachel=320, aus=0.007)
def muelleimer(b):
    """Der Kübel im Finale: grüner Lack, Messing und die Ente."""
    b.mit('lack', farbe='gruen', abrieb=0.15)
    _kuebel(b, 'messing')
    b.mit('messing', rau=0.2)
    b.dreh([(0.1745, 0.03, 's'), (0.1805, 0.031, 'g'), (0.1815, 0.047, 'g'), (0.1756, 0.049, 's')], 48, nur='hoch')
    with b.lage():
        b.schieb(0, 0.245, 0.1865).drehX(-0.055)
        ente(b, True, breit=0.2, dick=0.05, rund=0.1865)


@S.modell(kachel=224, aus=0.006)
def kuebel(b):
    """Der schlichte Kübel der anderen Orte: Seine Farbe setzt das Spiel."""
    b.mit('lack', farbe=0xffffff, farbton=1, abrieb=0.0, rau=0.26)
    _kuebel(b, 'stahl')
    b.mit('lack', farbe=0xffffff, farbton=1, abrieb=0.0, rau=0.26)
    for y, r in ((0.07, 0.1772), (0.38, 0.196)):
        b.dreh([(r - 0.002, y - 0.009, 's'), (r + 0.0025, y - 0.004, 'g'), (r + 0.003, y + 0.004, 'g'), (r - 0.001, y + 0.009, 's')], 48, nur='hoch')


@S.modell(kachel=192, aus=0.008, offen=0.05)      # zwischen Ober- und Unterseite der Fransen ist am Rand ein schmaler Spalt
def mopp(b):
    """Der Mopp: steht auf y = 0, der Stiel ragt 1.18 m hoch."""
    b.mit('holz', farbe='holzhell', maser='y', rau=0.5)
    b.rohr([(0, 0.11, 0), (0, 0.65, 0), (0, 1.185, 0)], [0.0155, 0.0165, 0.0165], 7, zu='ende', wichtig=0.6)
    b.mit('messing')
    b.dreh([(0.056, 0.05, 's'), (0.054, 0.062, 'g'), (0.034, 0.096, 'g'), (0.0245, 0.126, 'g'), (0.0165, 0.13, 's')], 12)
    # Fransen: sechs breite Lappen, die Fäden stecken im Relief
    b.mit('tuch', farbe=0xf2ead9, faden=420)
    fall = kurve([0, 0.3, 0.62, 1], [0.075, 0.058, 0.02, 0.006])
    weit = kurve([0, 0.3, 0.62, 1], [0.03, 0.085, 0.142, 0.178])

    def fransen(u, v):
        w = u * TAU
        zipf = 1 + 0.13 * np.sin(w * 9) * v
        faden = 0.006 * np.abs(np.sin(w * 24)) * np.sin(np.clip(v, 0, 1) * math.pi) ** 0.5
        r = weit(v) * zipf
        return np.stack([np.cos(w) * r, fall(v) + faden + 0.01 * np.cos(w * 9) * v * (1 - v), -np.sin(w) * r], -1)
    b.flaeche(fransen, 18, [0, 0.3, 0.62, 1], fein=(288, 24), zu_u=True, wende=True)
    b.flaeche(lambda u, v: fransen(u, v) * np.stack([np.minimum(1, v / 0.3), 0 * v + 1, np.minimum(1, v / 0.3)], -1) - np.array([0, 0.004, 0]), 18, [0, 0.3, 0.62, 1], fein=(144, 12), zu_u=True, wichtig=0.3)      # von unten, bis in die Mitte und mit denselben Stufen: sonst schneidet die Unterseite durch die Oberseite


@S.modell(kachel=256, aus=0.004, offen=0.015)      # die Kettenglieder sind an den Enden offen: sieht niemand
def schwenkrost(b):
    """Der Schwenkrost der Chilbi: liegt wie die Pfanne (Rost bei y = 0, gleicher Rand) und hängt an drei Ketten."""
    b.mit('gusseisen', rau=0.5, blank=0.8)
    kreis = lambda r, y, n: [(math.cos(i / n * TAU) * r, y, -math.sin(i / n * TAU) * r) for i in range(n + 1)]
    b.rohr(kreis(0.25, -0.004, 24), 0.009, 4, zu='keins')
    b.rohr(kreis(0.34, 0.098, 24), 0.0095, 4, zu='keins')
    b.mit('stahl', strich='z', rau=0.3, alt=0.6, farbe=0xb9b2aa)
    for i in range(-8, 9):
        x = i * 0.029
        l = math.sqrt(0.25 ** 2 - x * x)
        b.rohr([(x, -0.004, l), (x, -0.004, -l)], 0.0045, 4, zu='keins', wichtig=0.8)
    b.mit('gusseisen', rau=0.5, blank=0.8)
    for z in (-0.12, 0.12):
        l = math.sqrt(0.25 ** 2 - z * z)
        b.rohr([(-l, -0.009, z), (l, -0.009, z)], 0.0055, 4, zu='keins', wichtig=0.6)
    for i in range(14):
        w = i / 14 * TAU
        b.rohr([(math.cos(w) * 0.25, -0.004, math.sin(w) * 0.25), (math.cos(w) * 0.305, 0.04, math.sin(w) * 0.305), (math.cos(w) * 0.34, 0.098, math.sin(w) * 0.34)], 0.004, 4, zu='keins', wichtig=0.6)
    b.mit('stahl', rau=0.35, alt=0.8, farbe=0xa9a29b)
    for i in range(3):
        w = 0.5 + i / 3 * TAU
        a = np.array([math.cos(w) * 0.34, 0.098, math.sin(w) * 0.34])
        z = np.array([math.cos(w) * 0.03, 0.94, math.sin(w) * 0.03])
        p = lambda t: tuple(a + (z - a) * t)
        for j in range(9):
            b.rohr([p(j / 9), p((j + 0.85) / 9)], 0.0065, 4, zu='keins', breit=1.7 if j % 2 else 0.6, wichtig=0.5)
    b.rohr(kreis(0.03, 0.94, 10), 0.007, 5, zu='keins', wichtig=0.6)
