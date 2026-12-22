# Letzte Ausfahrt (Raststätte): was es nur hier gibt. Masse wie in src/spiel/orte/ausfahrt/buehne.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, TAU
from sammlung import Sammlung
from zier import schrift, schild, ente, niete, schraube, P2

SAMMLUNG = S = Sammlung('ausfahrt')


@S.modell(kachel=512, aus=0.006, ao=0.07)
def kaffeemaschine(b):
    """Die Kaffeemaschine: Die Tasse steht bei (0, 0.056, 0.09) unter dem Auslauf (0, 0.3, 0.09). Strahl, Tasse und das Lämpchen bei (0.1, 0.44, 0.18) gehören zum Code."""
    b.mit('stahl', strich='x', rau=0.24, alt=0.5)
    # Sockel mit Tropfblech
    with b.bei(0, 0, 0.02):
        b.zug([('zu', 0.012), Wechsel(wichtig=0.2), (-0.004, 0.012, 'v'), (0, 0.016, 'n'), Wechsel(wichtig=0.8), (0, 0.038, 'v'), (-0.007, 0.045, 'n'), ('zu', 0.045)], Rechteck(0.21, 0.19, 0.022, 2))
    b.mit('farbe', farbe=0x16100e, rau=0.5)
    b.kasten(-0.16, 0.0448, -0.005, 0.16, 0.0502, 0.19, 0.001, ecken=0.012, seg=1)
    if b.hoch:
        b.mit('stahl', rau=0.2, alt=0.4)
        for i in range(17):
            b.rohr([(-0.144 + i * 0.018, 0.0508, 0.004), (-0.144 + i * 0.018, 0.0508, 0.181)], 0.0032, 12, nur='hoch')
        b.zug([(-0.004, 0.0445, 's'), (-0.004, 0.053, 'g'), (0.003, 0.053, 'g'), (0.003, 0.0445, 's')], Rechteck(0.16, 0.0975, 0.012, 8, 0, 0.0925), nur='hoch')
    b.mit('gummi')
    for x in (-0.17, 0.17):
        for z in (-0.13, 0.17):
            with b.bei(x, 0, z):
                b.dreh([Grob(2), (0, 0), (0.018, 0, 's'), Grob(1), (0.021, 0.013)], 8, wichtig=0.2)
    # Rückwand: rot lackiert, zwischen Sockel und Kopf
    b.mit('lack', abrieb=0.3)
    with b.bei(0, 0, -0.095):
        b.zug([(0, 0.044), (0, 0.352)], Rechteck(0.196, 0.075, 0.018, 2), wichtig=0.9)
    if b.hoch:
        b.mit('messing', rau=0.18)
        for y in (0.062, 0.334):
            b.zug([(-0.0005, y - 0.003, 's'), (0.0018, y - 0.0024, 'g'), (0.0018, y + 0.0024, 'g'), (-0.0005, y + 0.003, 's')], Rechteck(0.196, 0.075, 0.018, 10, 0, -0.095), nur='hoch')
        with b.lage():
            b.schieb(0, 0.205, -0.0202).mass(0.13, 0.13, 0.008)
            ente(b, True)
    # Kopf: abgerundeter Stahlkasten mit Blende
    b.mit('stahl', strich='x', rau=0.24, alt=0.5)
    b.zug([('zu', 0.352), Wechsel(wichtig=0.4), (-0.012, 0.352, 'v'), (0, 0.364, 'n'), Wechsel(wichtig=1), (0, 0.498, 'v'), (-0.022, 0.52, 'n'), Wechsel(wichtig=0.7), ('zu', 0.52)], Rechteck(0.21, 0.17, 0.03, 3))
    b.mit('farbe', farbe=0x1d1614, rau=0.32)
    b.kasten(-0.172, 0.397, 0.1692, 0.172, 0.483, 0.1755, 0.003, wichtig=1.1, ohne='')
    if b.hoch:
        b.mit('messing', rau=0.18)
        with b.lage():
            b.schieb(0, 0.44, 0.1692).drehX(P2)
            b.zug([(0.003, 0, 's'), (0.003, 0.0085, 'g'), (-0.003, 0.0085, 'g'), (-0.003, 0, 's')], Rechteck(0.172, 0.043, 0.006, 6), nur='hoch')
        # Druckanzeige links, Schild in der Mitte, Fassung des Lämpchens rechts
        with b.lage():
            b.schieb(-0.118, 0.44, 0.1755).drehX(P2)
            b.mit('messing', rau=0.18)
            b.dreh([(0.031, 0, 's'), (0.031, 0.007, 'g'), (0.026, 0.009, 'g'), (0.0245, 0.004, 's'), (0.0245, 0, 's')], 64, nur='hoch')
            b.mit('papier', farbe=0xf8ecd2, rau=0.3)
            b.dreh([(0, 0), (0.0245, 0, 's'), (0.0245, 0.0035, 's'), (0, 0.0035)], 48, nur='hoch')
        for i in range(9):
            w = -2.2 + i * 0.55
            with b.lage():
                b.schieb(-0.118, 0.44, 0.1793).drehZ(-w)
                b.mit('farbe', farbe=0xb3262d if i > 6 else 0x2a211d, rau=0.5)
                b.kasten(-0.0009, 0.0165, 0, 0.0009, 0.0215, 0.0006, 0, nur='hoch')
        with b.lage():
            b.schieb(-0.118, 0.44, 0.1794).drehZ(-0.5)
            b.mit('farbe', farbe=0x9e1118, rau=0.4)
            b.kasten(-0.0012, -0.005, 0, 0.0012, 0.018, 0.0012, 0.0004, nur='hoch')
        with b.lage():
            b.schieb(0.1, 0.44, 0.1755).drehX(P2)
            b.mit('messing', rau=0.18)
            b.zug([(0.004, 0, 's'), (0.004, 0.003, 'g'), (0, 0.004, 'g'), (0, 0, 's')], Rechteck(0.0155, 0.0155, 0.002, 4), nur='hoch')
    with b.bei(0, 0.44, 0.1752):
        schild(b, 0.142, 0.046, 'ESPRESSO', schrift_hoch=0.0165)
    # Brühgruppe mit Siebträger: Der Auslauf liegt über der Tasse
    b.mit('messing', rau=0.18)
    with b.bei(0, 0, 0.09):
        b.dreh([(0.052, 0.3535, 's'), (0.052, 0.338, 'g'), (0.045, 0.33, 's'), Wechsel('stahl', rau=0.16, alt=0.3), (0.042, 0.33, 's'), (0.041, 0.315, 'g'), (0.022, 0.306, 'g'), (0.0165, 0.2985, 's'), Wechsel('farbe', farbe=0x120c0a, rau=0.8), (0, 0.2985)][::-1], 16)
    b.mit('stahl', rau=0.16, alt=0.3)
    b.rohr([(0.03, 0.319, 0.106), (0.062, 0.318, 0.132)], 0.0085, 8, zu='keins')
    b.mit('kunststoff', farbe=0x1d1918, rau=0.28)
    b.rohr([(0.058, 0.318, 0.129), (0.086, 0.3165, 0.151), (0.128, 0.313, 0.184), (0.138, 0.312, 0.192)], [0.0125, 0.0145, 0.0165, 0.011], 8, zu='ende')
    # Dampfrohr links
    b.mit('stahl', rau=0.15, alt=0.3)
    b.rohr([(-0.142, 0.36, 0.12), (-0.146, 0.315, 0.138), (-0.15, 0.235, 0.152), (-0.142, 0.165, 0.158)], [0.0066, 0.006, 0.006, 0.0072], 7, zu='ende')
    # Reling mit gestapelten Tassen obendrauf
    b.mit('messing', rau=0.18)
    b.rohr([(-0.185, 0.552, 0.143), (0.185, 0.552, 0.143), (0.185, 0.552, -0.143), (-0.185, 0.552, -0.143), (-0.185, 0.552, 0.143)], 0.0055, 6, eckig=True, zu='keins')
    for x in (-0.185, 0.185):
        for z in (-0.143, 0.143):
            b.rohr([(x, 0.514, z), (x, 0.552, z)], 0.0055, 5, zu='keins', wichtig=0.6)
    for x, z, n, w in ((0.128, -0.05, 2, 0.4), (0.03, -0.075, 1, 2.2), (-0.07, -0.05, 1, 5.0)):
        with b.lage():
            b.schieb(x, 0.519, z).drehY(w)
            b.mit('porzellan')
            for i in range(n):      # die Tassen stehen kopfüber
                with b.bei(0, i * 0.052, 0):
                    b.dreh([(0.045, 0, 'g'), (0.047, 0.003, 'g'), (0.0445, 0.03, 'g'), (0.032, 0.051, 'g'), (0.0225, 0.0545, 's'), (0.0215, 0.059, 's'), (0.017, 0.0585, 's'), (0.0165, 0.0555, 's'), Grob(2), (0, 0.0555)], 14, wichtig=0.8)
                    b.rohr([(0.042, 0.012, 0), (0.063, 0.012, 0), (0.066, 0.03, 0), (0.04, 0.04, 0)], 0.0048, 5, zu='keins', wichtig=0.7)
