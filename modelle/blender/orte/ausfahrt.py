# Letzte Ausfahrt (Raststätte): was es nur hier gibt. Masse wie in src/spiel/orte/ausfahrt/buehne.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import vorne
from schilder import CHROM, TINTE, CREME, mit, platte, bild, feld, strich, wort, seitlich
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


BLECH = ('stahl', dict(strich='x', rau=0.28, alt=0.55))
ROT, PETROL = 0xb5321f, 0x365456


# ---------- Der Automat ----------
@S.modell(kachel=576, aus=0.012, ao=0.06, offen=0.1)
def automat(b):
    """Der Getränkeautomat: 1.1 breit, 0.75 tief (z = 0 bis 0.75), 1.95 hoch. In den Rahmen links gehört «auslage» (Mitte x −0.19, y 1.22, bei z = 0.722), sie leuchtet."""
    b.mit('farbe', farbe=0x1c1918, rau=0.7)
    b.zug([(-0.05, 0, 's'), (-0.05, 0.06, 's')], Rechteck(0.55, 0.36, 0.03, 1, 0, 0.36), wichtig=0.2)
    b.mit('lack', farbe=ROT, rau=0.18, abrieb=0.55)
    b.zug([('zu', 0.055), Wechsel(wichtig=0.1), (0, 0.055, 's'), Wechsel(wichtig=1), (0, 1.925, 'v'), (-0.025, 1.95, 'n'), Wechsel(wichtig=0.5), ('zu', 1.95)], Rechteck(0.55, 0.36, 0.03, 2, 0, 0.36))
    if b.hoch:      # die Tür: eine Fuge rundum, Scharniere, eine Leiste
        b.mit('farbe', farbe=0x120d0c, rau=0.8)
        for s in (-1, 1):
            b.kasten(min(s * 0.549, s * 0.5507), 0.09, 0.655, max(s * 0.549, s * 0.5507), 1.9, 0.661, 0, nur='hoch')
        mit(b, CHROM)
        for y in (0.4, 1.6):
            b.rohr([(0.553, y - 0.05, 0.658), (0.553, y + 0.05, 0.658)], 0.009, 16, nur='hoch')
    # Rahmen der Auslage: steht vor, damit sie tief liegt
    mit(b, CHROM)
    with vorne(b, 1.22, 0.72, -0.19):
        b.zug([(0, 0, 's'), (0, 0.022, 'v'), (-0.006, 0.028, 'n'), (-0.03, 0.028, 's'), (-0.034, 0.0, 's')], Rechteck(0.32, 0.565, 0.02, 1), wichtig=0.9)
    # Bedienfeld rechts
    b.mit('kunststoff', farbe=0x201d1c, rau=0.3)
    platte(b, 0.18, 0.92, 0.48, 1.76, 0.72, 0.016, 0.004, 0.015, 1)
    z = 0.736
    if b.hoch:
        b.mit('farbe', farbe=0x0c1c14, rau=0.2)
        platte(b, 0.21, 1.62, 0.45, 1.71, z - 0.002, 0.004, 0.001, 0.006, nur='hoch')
        wort(b, 0x7dffae, '2.50', 0.36, 1.665, z + 0.002, 0.046)
        for i in range(4):      # Tasten
            for j in range(3):
                b.mit('kunststoff', farbe=0xe9e2d2 if i < 3 or j == 1 else (0xc02a22 if j == 0 else 0x2f8a4c), rau=0.35)
                platte(b, 0.222 + j * 0.077, 1.5 - i * 0.062, 0.28 + j * 0.077, 1.548 - i * 0.062, z - 0.001, 0.009, 0.003, 0.006, nur='hoch')
                wort(b, TINTE, '123456789*0#'[i * 3 + j], 0.251 + j * 0.077, 1.524 - i * 0.062, z + 0.008, 0.026)
        mit(b, CHROM)
        platte(b, 0.225, 1.13, 0.3, 1.25, z - 0.001, 0.008, 0.002, 0.008, nur='hoch')      # Münzschlitz
        platte(b, 0.335, 1.13, 0.44, 1.25, z - 0.001, 0.008, 0.002, 0.008, nur='hoch')
        feld(b, 0x0b0908, 0.258, 1.16, 0.267, 1.22, z + 0.0065); feld(b, 0x0b0908, 0.35, 1.18, 0.425, 1.187, z + 0.0065)
        wort(b, CREME, 'MÜNZEN', 0.262, 1.108, z, 0.016); wort(b, CREME, 'NOTEN', 0.388, 1.108, z, 0.016)
        b.mit('farbe', farbe=0x0b0908, rau=0.85)
        platte(b, 0.25, 0.95, 0.41, 1.06, z - 0.001, 0.0016, 0.0004, 0.02, nur='hoch')      # Rückgabe
        mit(b, CHROM)
        platte(b, 0.262, 1.02, 0.398, 1.05, z, 0.006, 0.002, 0.004, nur='hoch')
    # Ausgabe unten: ein tiefes Fach mit Klappe
    b.mit('kunststoff', farbe=0x171413, rau=0.35)
    with vorne(b, 0.38, 0.72, -0.19):
        b.zug([(0, 0, 's'), (0, 0.012, 'v'), (-0.004, 0.016, 'n'), (-0.026, 0.016, 's'), (-0.03, 0.001, 's'), ('zu', 0.001)], Rechteck(0.32, 0.12, 0.02, 1))
    if b.hoch:
        b.mit('kunststoff', farbe=0x3a3532, rau=0.22)
        with b.lage():
            b.schieb(-0.19, 0.476, 0.7225).drehX(0.05)
            b.kasten(-0.284, -0.115, 0, 0.284, 0, 0.004, 0.001, nur='hoch')
        wort(b, 0xcfc6b8, 'DRÜCKEN', -0.19, 0.42, 0.7305, 0.024)
        wort(b, CREME, 'GETRÄNKE & MEHR', 0.0, 1.862, 0.72, 0.06, breit=0.9, tief=0.0016)
        for y in (0.6, 0.63):
            feld(b, CREME, -0.5, y, 0.5, y + 0.012, 0.72)
        b.mit('farbe', farbe=CREME, rau=0.5)
        with b.bei(0.33, 0.3, 0.72):
            b.mass(0.24, 0.24, 0.006)
            ente(b)
        # rechte Seite: Kaffeetasse über den Bergen
        with b.lage():
            b.schieb(0.55, 0, 0.36).drehY(P2)
            bild(b, 0x23403f, [(-0.335, 0.07), (0.335, 0.07), (0.335, 0.62), (0.2, 0.74), (0.1, 0.66), (-0.06, 0.9), (-0.2, 0.68), (-0.335, 0.76)], 0)
            bild(b, 0xf4f0e6, [(-0.125, 0.8), (-0.075, 0.83), (-0.05, 0.79), (-0.01, 0.826), (-0.06, 0.9)], 0.0004)
            bild(b, 0xf4f0e6, [(0.152, 0.7), (0.185, 0.715), (0.205, 0.695), (0.245, 0.7), (0.2, 0.74)], 0.0004)
            bild(b, 0xf4f0e6, [(-0.335, 0.72), (-0.31, 0.7), (-0.285, 0.725), (-0.335, 0.76)], 0.0004)
            bild(b, CREME, [(-0.09, 1.2), (0.09, 1.2), (0.115, 1.24), (0.125, 1.36), (-0.125, 1.36), (-0.115, 1.24)], 0)
            strich(b, CREME, [(0.115, 1.34), (0.18, 1.335), (0.185, 1.27), (0.1, 1.235)], 0.013, 0)
            bild(b, CREME, [(-0.17, 1.165), (0.17, 1.165), (0.19, 1.185), (-0.19, 1.185)], 0)
            bild(b, 0x5a2f1c, [(-0.11, 1.335), (0.11, 1.335), (0.115, 1.352), (-0.115, 1.352)], 0.0006)
            for x in (-0.06, 0.0, 0.06):
                strich(b, CREME, [(x, 1.4), (x + 0.018, 1.44), (x - 0.012, 1.48), (x + 0.012, 1.53)], [0.005, 0.0085, 0.0085, 0.002], 0)


@S.modell(kachel=448, aus=0.05, ao=0.05, offen=0.5)
def auslage(b):
    """Was im Automaten steht: 0.576 breit, 1.066 hoch, die Mitte im Ursprung, schaut nach +z. Der Raum lässt sie leuchten."""
    b.mit('farbe', farbe=0xfdeccb, rau=0.6)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.576, (v - 0.5) * 1.066, np.zeros(np.shape(u))], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)))
    if not b.hoch:
        return
    z = np.random.default_rng(5)
    F = [0xd8402c, 0xf0a92c, 0x2f8a78, 0xf6efdf, 0x3d5fa8, 0x8a4a9c, 0x57a044]
    for r in range(4):
        y = -0.52 + r * 0.262
        mit(b, CHROM)
        b.kasten(-0.288, y - 0.012, 0, 0.288, y, 0.045, 0.002, nur='hoch')
        for i in range(5):
            x = -0.226 + i * 0.113
            f = F[(i * 2 + r * 3) % 7]
            g = F[(i * 2 + r * 3 + 3) % 7]
            b.mit('papier', farbe=0xfdf8ea)      # Preisschild
            b.kasten(x - 0.026, y - 0.0115, 0.0445, x + 0.026, y - 0.0012, 0.0462, 0, nur='hoch')
            b.mit('farbe', farbe=TINTE, rau=0.6)
            b.kasten(x - 0.014, y - 0.0085, 0.046, x + 0.014, y - 0.0045, 0.0466, 0, nur='hoch')
            with b.bei(x, y, 0.02):
                if r == 0:      # Säcklein mit Nüssen und Chips
                    b.mit('kunststoff', farbe=f, rau=0.22)
                    b.zug([(-0.006, 0.0, 's'), (0.0, 0.03, 'g'), (0.004, 0.08, 'g'), (0.0, 0.14, 'g'), (-0.008, 0.172, 's'), ('zu', 0.172)], Rechteck(0.044, 0.018, 0.012, 6), nur='hoch')
                    feld(b, g, -0.03, 0.05, 0.03, 0.105, 0.0205, 0.002)
                elif r == 1:      # Riegel und Schachteln
                    b.mit('papier', farbe=f, rau=0.4)
                    h = 0.12 + 0.04 * (i % 2)
                    b.kasten(-0.04, 0, -0.018, 0.04, h, 0.02, 0.002, nur='hoch')
                    feld(b, g, -0.04, h * 0.4, 0.04, h * 0.62, 0.02, 0.0008)
                    feld(b, 0xfaf3e2, -0.026, h * 0.45, 0.026, h * 0.57, 0.0205, 0.0008)
                elif r == 2:      # Dosen
                    b.mit('lack', farbe=f, rau=0.16, abrieb=0.0)
                    b.dreh([(0.026, 0, 's'), (0.034, 0.01, 'g'), (0.034, 0.112, 'g'), (0.027, 0.124, 's'), Wechsel(*CHROM[:1], **CHROM[1]), (0.027, 0.128, 's'), (0, 0.126)], 40, nur='hoch')
                    b.mit('farbe', farbe=g, rau=0.3)
                    b.dreh([(0.0341, 0.045, 's'), (0.0347, 0.047, 's'), (0.0347, 0.078, 's'), (0.0341, 0.08, 's')], 40, nur='hoch')
                else:      # Fläschlein
                    b.mit('glas', farbe=[0x7a3a1c, 0xc8782a, 0x2f6a4a][i % 3], rau=0.1)
                    b.dreh([(0, 0), (0.03, 0, 's'), (0.032, 0.012, 'g'), (0.032, 0.1, 'g'), (0.014, 0.145, 'g'), (0.0125, 0.178, 's')], 40, nur='hoch')
                    b.mit('papier', farbe=f)
                    b.dreh([(0.0321, 0.03, 's'), (0.0328, 0.031, 's'), (0.0328, 0.082, 's'), (0.0321, 0.083, 's')], 40, nur='hoch')
                    b.mit('kunststoff', farbe=g, rau=0.3)
                    b.dreh([(0.0145, 0.172, 's'), (0.0145, 0.192, 's'), (0, 0.193)], 24, nur='hoch')


# ---------- An der Kasse ----------
@S.modell(kachel=352, aus=0.012, ao=0.05, offen=0.05)
def kasse(b):
    """Die alte Registrierkasse: 0.42 breit, 0.38 tief (Mitte im Ursprung), 0.37 hoch, die Tasten schauen nach +z."""
    LACK = ('lack', dict(farbe=0xe9d6a6, rau=0.26, abrieb=0.35))
    b.mit('gummi')
    for x in (-0.18, 0.18):
        for q in (-0.15, 0.15):
            with b.bei(x, 0, q):
                b.dreh([(0.015, 0, 's'), (0.017, 0.012, 's')], 6, wichtig=0.2)
    mit(b, LACK)
    b.zug([('zu', 0.012), Wechsel(wichtig=0.2), (-0.004, 0.012, 'v'), (0, 0.016, 'n'), Wechsel(wichtig=1), (0, 0.098, 'v'), (-0.006, 0.104, 'n'), ('zu', 0.104)], Rechteck(0.21, 0.19, 0.014, 1))
    seitlich(b, 0.005, -0.198, 0.198, [(-0.175, 0.1), (0.172, 0.1), (0.172, 0.142), (0.005, 0.236), (-0.175, 0.236)], 0.008, 1)
    # Anzeige hinten oben, auf einem Hals
    b.zug([(0, 0.23, 's'), (0, 0.262, 's')], Rechteck(0.07, 0.04, 0.01, 1, 0, -0.11), wichtig=0.4)
    with b.lage():
        b.schieb(0, 0.308, -0.11).drehX(-0.12)
        b.zug([('zu', -0.055), Wechsel(wichtig=0.3), (0, -0.055, 's'), Wechsel(wichtig=1), (0, 0.05, 'v'), (-0.006, 0.056, 'n'), ('zu', 0.056)], Rechteck(0.13, 0.048, 0.014, 1))
        if b.hoch:
            b.mit('farbe', farbe=0x0d2116, rau=0.12)
            platte(b, -0.108, -0.03, 0.108, 0.034, 0.0472, 0.0016, 0.0004, 0.006, nur='hoch')
            wort(b, 0x86ffb0, 'CHF 18.50', 0, 0.002, 0.0488, 0.03, breit=0.19)
    if b.hoch:
        b.mit('farbe', farbe=0x1a1412, rau=0.8)      # Fuge der Schublade
        for r in ((-0.196, 0.026, 0.196, 0.028), (-0.196, 0.09, 0.196, 0.092), (-0.196, 0.026, -0.194, 0.092), (0.194, 0.026, 0.196, 0.092)):
            b.kasten(r[0], r[1], 0.1893, r[2], r[3], 0.1906, 0, nur='hoch')
        mit(b, CHROM)
        platte(b, -0.05, 0.05, 0.05, 0.066, 0.19, 0.012, 0.003, 0.006, nur='hoch')
        with vorne(b, 0.058, 0.19, 0.15):
            b.dreh([(0.013, 0, 's'), (0.012, 0.004, 'g'), (0, 0.005)], 28, nur='hoch')
            b.mit('farbe', farbe=0x120e0c, rau=0.7).kasten(-0.0015, 0.0046, -0.006, 0.0015, 0.0056, 0.006, 0, nur='hoch')
        with b.lage():      # das schräge Tastenfeld: Ursprung oben hinten, +z läuft den Hang hinunter
            lang = math.hypot(0.167, 0.094)
            b.schieb(0, 0.236, 0.005).drehX(math.atan2(0.094, 0.167))
            b.mit('farbe', farbe=0x4a4038, rau=0.6)
            b.kasten(-0.175, -0.0005, 0.012, 0.175, 0.0006, lang - 0.012, 0, nur='hoch')
            for i in range(4):
                for j in range(8):
                    if j == 7 and i in (1, 3):
                        continue
                    f = 0xf6efdc if j < 4 else [0xd9a441, 0xd9a441, 0x6fa392, 0x2f8a4c if i else 0xc02a22][j - 4]
                    b.mit('kunststoff', farbe=f, rau=0.32)
                    x, q = -0.152 + j * 0.0434, 0.02 + i * 0.0405
                    h = 0.0755 if j == 7 else 0.035
                    b.zug([(0, 0, 's'), (-0.001, 0.007, 'g'), (-0.004, 0.0105, 'g'), ('zu', 0.0098)], Rechteck(0.0178, h / 2, 0.005, 4, x, q + h / 2), nur='hoch')
                    if j < 3 and i < 3:
                        b.mit('farbe', farbe=TINTE, rau=0.6)
                        with b.lage():
                            b.schieb(x, 0.0098, q + h / 2).drehX(-P2)
                            schrift(b, str([7, 8, 9, 4, 5, 6, 1, 2, 3][i * 3 + j]), 0.016, 0.0008)
        b.mit('farbe', farbe=ROT, rau=0.4)
        with b.bei(-0.14, 0.075, 0.19):
            b.mass(0.06, 0.06, 0.004)
            ente(b)
    # der letzte Beleg hängt noch heraus
    b.mit('papier', farbe=0xfdf9ec, rau=0.8)
    b.flaeche(lambda u, v: np.stack([0.095 + u * 0.062, 0.234 + 0.075 * np.sin(v * 1.9), -0.125 + 0.052 * (1 - np.cos(v * 1.9))], -1), 1, 3, fein=(4, 24), wichtig=0.8, wende=True)
    if b.hoch:
        for i in range(5):
            v = 0.25 + i * 0.15
            with b.bei(0.126, 0.2348 + 0.075 * math.sin(v * 1.9), -0.1236 + 0.052 * (1 - math.cos(v * 1.9))):
                b.mit('farbe', farbe=0x6a5f58, rau=0.7).kasten(-0.022, -0.001, -0.0004, 0.004 + 0.018 * (i % 2), 0.001, 0.0008, 0, nur='hoch')


@S.modell(kachel=352, aus=0.012, ao=0.06, offen=0.08)
def rueeblitorte(b):
    """Rüeblitorte auf einem Messingfuss: 0.32 breit, 0.24 hoch. Ein Stück fehlt (vorne rechts). Die Glasglocke steht im Code (Halbmesser 0.14, auf y = 0.105)."""
    b.mit('messing', rau=0.18, alt=0.3)
    b.dreh([(0, 0), (0.075, 0, 's'), (0.078, 0.006, 'g'), (0.05, 0.018, 'g'), (0.022, 0.034, 'g'), (0.017, 0.055, 'g'), (0.026, 0.082, 'g'), (0.06, 0.094, 's'), (0.15, 0.094, 's'), (0.156, 0.1, 'g'), (0.152, 0.106, 's'), Grob(2), (0, 0.105)], 18)
    b.mit('papier', farbe=0xfffaf0, rau=0.85)
    if b.hoch:      # Tortenpapier mit Zacken
        for i in range(28):
            w = i / 28 * TAU
            with b.bei(math.cos(w) * 0.128, 0.1052, math.sin(w) * 0.128):
                b.dreh([(0, 0), (0.0125, 0, 's'), (0.0125, 0.0007, 's'), (0, 0.0007)], 16, nur='hoch')
        b.dreh([(0, 0.1052), (0.128, 0.1052, 's'), (0.128, 0.1061, 's'), (0, 0.1061)], 48, nur='hoch')
    R, U, O = 0.112, 0.106, 0.182
    a0, a1 = 0.15, 0.15 + TAU * 7 / 8      # von +x über −z gemessen: das fehlende Stück liegt vorne rechts
    w = lambda u: a0 + (a1 - a0) * u
    b.mit('creme', farbe=0xfbf3e4)
    b.flaeche(lambda u, v: np.stack([np.cos(w(u)) * (R - 0.004 * np.clip(v * 5 - 4, 0, 1) ** 2), U + (O - U) * v, -np.sin(w(u)) * (R - 0.004 * np.clip(v * 5 - 4, 0, 1) ** 2)], -1), 14, [0, 0.8, 1], fein=(96, 24))
    b.flaeche(lambda u, v: np.stack([np.cos(w(u)) * (R - 0.004) * (1 - v), np.full(np.shape(u), O), -np.sin(w(u)) * (R - 0.004) * (1 - v)], -1), 14, 1, fein=(96, 12), eben=((1, 0, 0), (0, 0, -1)), wichtig=1.1)
    b.mit('krume', farbe=0xc07a3a)
    for q, s in ((a0, 1), (a1, -1)):      # die Schnittflächen
        f = lambda u, v, q=q, s=s: np.stack([np.cos(q) * R * (u if s > 0 else 1 - u), U + (O - U - 0.002) * v, -np.sin(q) * R * (u if s > 0 else 1 - u)], -1)
        b.flaeche(f, 1, 1, fein=(16, 16), wichtig=1.2)
    if b.hoch:
        for q, s in ((a0, 1), (a1, -1)):
            with b.lage():
                b.drehY(q)
                b.mit('creme', farbe=0xfbf3e4)
                b.kasten(0.0, O - 0.011, -0.0012, R, O, 0.0012, 0, nur='hoch')
                b.kasten(0.0, U + 0.034, -0.001, R - 0.004, U + 0.041, 0.001, 0, nur='hoch')
                b.mit('farbe', farbe=0xe8772a, rau=0.7)
                z = np.random.default_rng(int(q * 100))
                for _ in range(26):
                    with b.bei(z.uniform(0.01, R - 0.012), z.uniform(U + 0.006, O - 0.016), 0):
                        b.drehZ(z.uniform(0, 3)).kasten(-0.0035, -0.0011, -0.0014, 0.0035, 0.0011, 0.0014, 0, nur='hoch')
        b.mit('creme', farbe=0xfbf3e4)
        for i in range(40):      # Tupfen am unteren Rand
            q = a0 + (a1 - a0) * (i + 0.5) / 40
            with b.bei(math.cos(q) * R, U + 0.004, -math.sin(q) * R):
                b.kugel(0.0082, 16, 8, nur='hoch')
    for i in range(7):      # Marzipanrüebli, je Stück eines
        q = a0 + (a1 - a0) * (i + 0.5) / 7
        with b.lage():
            b.schieb(math.cos(q) * 0.07, O + 0.007, -math.sin(q) * 0.07).drehY(q).drehZ(P2 - 0.05)
            b.mit('creme', farbe=0xf07c22)
            b.dreh([(0, -0.024), (0.005, -0.014, 'g'), (0.0088, 0.006, 'g'), (0.0075, 0.014, 'g'), (0, 0.016)], 6, wichtig=0.9)
            b.mit('creme', farbe=0x4f8f35)
            b.rohr([(0, 0.013, 0), (0.0015, 0.027, 0)], [0.0052, 0.0014], 4, zu='keins', wichtig=0.7)


# ---------- An der Wand ----------
@S.modell(kachel=448, aus=0.008, offen=0.1)
def passplakat(b):
    """Reiseplakat im Goldrahmen: die Passstrasse, zu der hier alle wollen. 0.68 breit, 0.84 hoch, die Mitte im Ursprung, 0.03 dick."""
    b.mit('gestrichen', farbe=0xe0a43a, maser='y', abrieb=0.3)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.022, 'v'), (-0.008, 0.03, 'n'), (-0.03, 0.03, 'v'), (-0.038, 0.02, 's')], Rechteck(0.34, 0.42, 0.0, 1))
    b.mit('papier', farbe=0xf3dfae, rau=0.55)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.606, (v - 0.5) * 0.766, np.full(np.shape(u), 0.02)], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)), wichtig=1.4)
    if not b.hoch:
        return
    z = 0.0202
    X, Y = 0.285, 0.365
    feld(b, 0x8fc3cf, -X, -0.27, X, Y, z)      # Himmel, nach unten heller
    feld(b, 0xa9d2d3, -X, -0.27, X, 0.24, z, 0.0008); feld(b, 0xcfe3d2, -X, -0.27, X, 0.13, z, 0.001)
    with vorne(b, 0.27, z, 0.19):
        b.mit('farbe', farbe=0xf6c94a, rau=0.6)
        b.dreh([(0, 0), (0.052, 0, 's'), (0.052, 0.0012, 's'), (0, 0.0012)], 48, nur='hoch')
    bild(b, 0x6f8f9c, [(-X, -0.1), (X, -0.1), (X, 0.1), (0.2, 0.17), (0.1, 0.06), (-0.02, 0.15), (-0.16, 0.08), (-X, 0.19)], z, 0.0016)
    bild(b, 0x4b6b78, [(-0.25, -0.12), (0.2, -0.12), (0.12, 0.05), (0.03, 0.18), (-0.02, 0.255), (-0.1, 0.14), (-0.17, 0.05)], z, 0.0022)      # der grosse Berg
    bild(b, 0xfbf7ec, [(-0.075, 0.175), (-0.045, 0.14), (-0.025, 0.165), (0.0, 0.125), (0.02, 0.155), (0.045, 0.16), (0.03, 0.18), (-0.02, 0.255)], z, 0.0028)
    bild(b, 0xd8e4e4, [(-0.02, 0.16), (0.0, 0.125), (0.02, 0.155), (0.045, 0.16), (0.03, 0.18), (-0.02, 0.255)], z, 0.0032)
    bild(b, 0xfbf7ec, [(0.165, 0.135), (0.19, 0.12), (0.215, 0.135), (0.238, 0.14), (0.2, 0.17)], z, 0.0022)
    bild(b, 0x5f8a4c, [(-X, -0.27), (X, -0.27), (X, -0.02), (0.12, -0.05), (-0.08, -0.01), (-X, 0.02)], z, 0.0034)
    bild(b, 0x3f6d3e, [(-X, -0.27), (0.1, -0.27), (0.02, -0.17), (-0.13, -0.1), (-X, -0.09)], z, 0.004)
    # Viadukt
    feld(b, 0xe7d3a8, 0.02, -0.075, X, -0.055, z, 0.0046)
    for i in range(6):
        feld(b, 0xd4bb8c, 0.035 + i * 0.046, -0.15, 0.047 + i * 0.046, -0.07, z, 0.0044)
    # die Strasse windet sich nach vorne
    for f, r, h in ((0xf6ecd2, (0.006, 0.011, 0.016, 0.024, 0.036, 0.05), 0.0), (0x5b5a5e, (0.0045, 0.0088, 0.013, 0.02, 0.031, 0.044), 0.0008)):
        strich(b, f, [(0.02, -0.066), (-0.07, -0.085), (0.05, -0.12), (-0.09, -0.165), (0.08, -0.215), (0.02, -0.268)], list(r), z + 0.004 + h, 0.06)
    for x, y, h in ((-0.24, -0.24, 0.085), (-0.19, -0.255, 0.07), (0.2, -0.255, 0.09), (0.25, -0.24, 0.07), (-0.265, -0.13, 0.05)):
        for k in range(3):
            bild(b, 0x24503a, [(x - h * (0.3 - k * 0.07), y + k * h * 0.27), (x + h * (0.3 - k * 0.07), y + k * h * 0.27), (x, y + h * (0.5 + k * 0.27))], z, 0.0075)
    feld(b, 0x23403f, -X, -Y, X, -0.268, z, 0.008)
    wort(b, 0xf6e3b0, 'DER PASS RUFT', 0, -0.317, z + 0.008, 0.05, breit=0.52)


@S.modell(kachel=640, aus=0.008, offen=0.3)
def tafel(b):
    """Die Tafel «SELBSTBEDIENUNG»: 2.4 breit, 0.36 hoch, die Mitte im Ursprung, 0.035 dick. Emaille mit Chromrand."""
    b.mit('email', farbe=PETROL, rau=0.14, abrieb=0.35)
    for s in (-1, 1):      # zwei Hälften: So hat jede doppelt so viele Bildpunkte
        b.flaeche(lambda u, v, s=s: np.stack([(u + (s - 1) / 2) * 1.19, (v - 0.5) * 0.34, np.full(np.shape(u), 0.03)], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)), wichtig=1.6)
    mit(b, CHROM)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.03, 'v'), (-0.005, 0.036, 'n'), (-0.016, 0.036, 's'), (-0.018, 0.03, 's')], Rechteck(1.2, 0.18, 0.02, 1), wichtig=0.35)
    wort(b, 0xf7ecd0, 'SELBSTBEDIENUNG', 0, 0.0, 0.03, 0.17, breit=2.1, tief=0.0025, rau=0.25)
    if b.hoch:
        for x in (-1.14, 1.14):
            for y in (-0.12, 0.12):
                with vorne(b, y, 0.03, x):
                    schraube(b, 0.011, x + y * 9, CHROM)


@S.modell(kachel=352, aus=0.006, offen=0.12)
def dienstplan(b):
    """Pinnwand mit dem Dienstplan: 1.2 breit, 0.9 hoch, die Mitte im Ursprung. Alle ausser DU sind gestrichen."""
    b.mit('holz', farbe=0x8a5a34, maser='x')
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.026, 'v'), (-0.006, 0.032, 'n'), (-0.036, 0.032, 'v'), (-0.042, 0.018, 's')], Rechteck(0.6, 0.45, 0, 1), wichtig=0.7)
    b.mit('schale', farbe=0xc79a62, zweite=0x9c7040, rau=0.9, beulen=0.0004, punkte=0.5)      # Kork
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 1.12, (v - 0.5) * 0.82, np.full(np.shape(u), 0.018)], -1), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)))
    if not b.hoch:
        return
    z = 0.0185
    b.mit('papier', farbe=0xfbf6e8)
    with b.lage():
        b.schieb(-0.2, 0.0, z).drehZ(0.015)
        b.kasten(-0.31, -0.37, 0, 0.31, 0.37, 0.0015, 0, nur='hoch')
        wort(b, TINTE, 'DIENSTPLAN', 0, 0.305, 0.0015, 0.062, breit=0.5)
        feld(b, TINTE, -0.27, 0.252, 0.27, 0.257, 0.0015)
        for i, n in enumerate(('Beat', 'Vreni', 'Kudi', 'Du', 'Röbi', 'Heidi', 'Walti')):
            y = 0.205 - i * 0.083
            wort(b, 0x3b4a78, n, -0.18, y, 0.0015, 0.045 if n != 'Du' else 0.056)
            feld(b, 0xcfc6b4, -0.27, y - 0.043, 0.27, y - 0.041, 0.0015)
            for j in range(5):
                if n == 'Du' or (i * 3 + j) % 4 == 0:
                    with vorne(b, y, 0.0015, -0.04 + j * 0.068):
                        b.mit('farbe', farbe=0x2f8a4c if n == 'Du' else 0x9a9388, rau=0.6)
                        b.dreh([(0, 0), (0.017, 0, 's'), (0.017, 0.0006, 's'), (0, 0.0006)], 24, nur='hoch')
            if n != 'Du':
                strich(b, 0xc02a22, [(-0.27, y - 0.012), (0.0, y + 0.006), (0.27, y - 0.004)], 0.0055, 0.0016)
        for s in (-1, 1):
            strich(b, 0x2f8a4c, [(0.275 * s, 0.205 - 3 * 0.083 + 0.03), (0.285 * s, 0.205 - 3 * 0.083 - 0.03)], 0.004, 0.0016)
    for x, y, f, w, t in ((0.33, 0.22, 0xf7d64a, -0.05, ('ab morgen', 'alles besser')), (0.36, -0.13, 0xf3a6a0, 0.06, ('Wo ist', 'der Schlüssel?'))):
        with b.lage():
            b.schieb(x, y, z).drehZ(w)
            b.mit('papier', farbe=f)
            b.kasten(-0.13, -0.13, 0, 0.13, 0.13, 0.0014, 0, nur='hoch')
            for i, q in enumerate(t):
                wort(b, TINTE, q, 0, 0.03 - i * 0.055, 0.0014, 0.036, breit=0.22)
    for x, y, f in ((-0.2, 0.35, 0xc02a22), (0.33, 0.335, 0x2f6fae), (0.36, -0.02, 0x2f8a4c), (0.5, 0.36, 0xc02a22)):
        with vorne(b, y, z, x):
            b.mit('kunststoff', farbe=f, rau=0.2)
            b.dreh([(0.006, 0, 's'), (0.007, 0.006, 'g'), (0.0125, 0.0105, 'g'), (0.008, 0.0155, 'g'), (0, 0.0165)], 24, nur='hoch')


# ---------- Am Boden ----------
@S.modell(kachel=288, aus=0.008, offen=0.06)
def warnschild(b):
    """Klappschild «Achtung Rutschgefahr»: 0.34 breit, 0.6 hoch, steht auf y = 0, von beiden Seiten gleich."""
    for s in (0, 1):
        with b.lage():
            b.drehY(s * math.pi).schieb(0, 0, 0.145).drehX(-0.235)
            b.mit('kunststoff', farbe=0xf2bd1e, rau=0.34)
            with vorne(b, 0.3, -0.006):
                b.zug([(0, -0.002, 's'), (0, 0.009, 'v'), (-0.004, 0.013, 'n'), ('zu', 0.013)], Vieleck([(-0.17, 0.3), (0.17, 0.3), (0.145, -0.27), (0.12, -0.3), (-0.12, -0.3), (-0.145, -0.27)], [0.012, 0.012, 0.01, 0.01, 0.01, 0.01], 1))
            if b.hoch:
                q = 0.0072
                with vorne(b, 0.3, -0.006):
                    b.zug([(-0.01, 0.0128, 's'), (-0.012, 0.0152, 'g'), (-0.017, 0.0152, 'g'), (-0.019, 0.0128, 's')], Vieleck([(-0.17, 0.3), (0.17, 0.3), (0.145, -0.27), (0.12, -0.3), (-0.12, -0.3), (-0.145, -0.27)], 0.012, 4), nur='hoch')
                b.mit('farbe', farbe=0x151110, rau=0.8)
                platte(b, -0.05, 0.545, 0.05, 0.572, q - 0.0005, 0.001, 0.0003, 0.013, nur='hoch')      # Griffloch
                d = [(-0.115, 0.17), (0.115, 0.17), (0.0, 0.405)]
                strich(b, 0x1c1816, [d[0], d[1], d[2], d[0], d[1]], 0.0085, q, 0.12, eckig=True)
                m = lambda *p, r=0.0085: strich(b, 0x1c1816, p, r, q, 0.12)
                with vorne(b, 0.337, q, -0.03):      # das Männchen rutscht nach hinten weg
                    b.mit('farbe', farbe=0x1c1816, rau=0.7).dreh([(0, 0), (0.0155, 0, 's'), (0.0155, 0.001, 's'), (0, 0.001)], 32, nur='hoch')
                m((-0.02, 0.306), (0.004, 0.252), r=0.0115); m((0.004, 0.252), (-0.022, 0.222), (-0.05, 0.198), r=0.0075); m((0.004, 0.252), (0.036, 0.25), (0.064, 0.23), r=0.0075)
                m((-0.02, 0.3), (-0.05, 0.275), r=0.0058); m((-0.018, 0.3), (0.02, 0.3), (0.034, 0.32), r=0.0058)
                m((-0.085, 0.188), (0.08, 0.188), r=0.0035)
                wort(b, 0x1c1816, 'ACHTUNG', 0, 0.455, q, 0.046, breit=0.24)
                wort(b, 0x1c1816, 'RUTSCHGEFAHR', 0, 0.105, q, 0.03, breit=0.26); wort(b, 0x1c1816, 'seit 2019', 0, 0.06, q, 0.02)
    b.mit('kunststoff', farbe=0xd9a516, rau=0.34)
    b.rohr([(-0.12, 0.588, 0), (0.12, 0.588, 0)], 0.014, 6)


@S.modell(kachel=256, aus=0.008, ao=0.06, offen=0.2)
def pflanzkasten(b):
    """Holzkasten auf der Fensterbank: 0.8 breit, 0.18 tief, 0.15 hoch, steht auf y = 0. Die Efeutute darin wächst im Spiel (Muster «laub»)."""
    b.mit('gestrichen', farbe=0xa8663a, maser='x', abrieb=0.3)
    b.zug([(0, 0, 's'), (0.006, 0.15, 's'), Wechsel(wichtig=0.5), (-0.012, 0.15, 's'), (-0.014, 0.12, 's')], Rechteck(0.4, 0.085, 0.0, 1))
    if b.hoch:
        for y in (0.05, 0.1):
            b.mit('farbe', farbe=0x3a2114, rau=0.9)
            b.kasten(-0.4055, y - 0.0012, -0.0895, 0.4055, y + 0.0012, 0.0895, 0, nur='hoch')
        for x in (-0.3, 0.3):
            for y in (0.026, 0.076, 0.126):
                with vorne(b, y, 0.0865 + y * 0.03, x):
                    schraube(b, 0.006, x * 7 + y * 30, ('messing', {}))
    b.mit('farbe', farbe=0x2c1c14, rau=0.95)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.776, np.full(np.shape(u), 0.122), (0.5 - v) * 0.146], -1), 1, 1, fein=(4, 4), wichtig=0.3)


@S.modell(kachel=352, aus=0.008, offen=0.3)
def zeitungen(b):
    """Zeitungsständer aus Draht mit drei Fächern: 0.6 breit, 1.15 hoch, 0.3 tief, lehnt an der Wand (z = 0)."""
    mit(b, CHROM)
    for x in (-0.3, 0.3):
        b.rohr([(x, 0.0, 0.27), (x, 0.04, 0.26), (x, 1.05, 0.06), (x * 0.94, 1.13, 0.045)], 0.0095, 5, zu='beide')
        b.rohr([(x, 0.32, 0.2), (x, 0.0, 0.03)], 0.008, 4, zu='ende', wichtig=0.4)
    b.rohr([(-0.282, 1.13, 0.045), (0.282, 1.13, 0.045)], 0.0095, 5, zu='keins')
    b.mit('email', farbe=ROT, rau=0.2, abrieb=0.2)
    platte(b, -0.2, 1.045, 0.2, 1.15, 0.05, 0.012, 0.003, 0.012, 1)
    wort(b, CREME, 'ZEITUNGEN', 0, 1.097, 0.062, 0.05, breit=0.33, tief=0.0014)
    for i in range(3):
        y = 0.2 + i * 0.285
        q = 0.06 + (1.05 - y) * 0.2
        mit(b, BLECH)
        b.kasten(-0.29, y - 0.012, q - 0.01, 0.29, y, q + 0.085, 0.002, wichtig=0.6)
        b.kasten(-0.29, y, q + 0.077, 0.29, y + 0.05, q + 0.085, 0.002, wichtig=0.6, ohne='u')
        for k in range(2):      # zwei Blätter je Fach
            x = -0.145 + k * 0.29
            with b.lage():
                b.schieb(x, y + 0.002, q + 0.052).drehX(-0.2)
                b.mit('papier', farbe=(0xf5efdf, 0xe9a93a, 0x4a7f92, 0xf5efdf, 0xc64a38, 0xf5efdf)[i * 2 + k], rau=0.6)
                b.kasten(-0.13, 0, 0, 0.13, 0.245, 0.018, 0.001, ohne='u')
                if b.hoch:
                    zeitung = (i * 2 + k) in (0, 3, 5)
                    if zeitung:
                        wort(b, TINTE, 'MUNCLER POST', 0, 0.217, 0.018, 0.028, breit=0.235)
                        feld(b, TINTE, -0.12, 0.196, 0.12, 0.199, 0.018)
                        feld(b, 0x9aa4a0, -0.118, 0.098, 0.018, 0.186, 0.018)
                        for r in range(8):
                            feld(b, 0x8a837a, 0.03, 0.18 - r * 0.0115, 0.118 - 0.03 * (r % 3 == 2), 0.1835 - r * 0.0115, 0.018)
                    else:
                        wort(b, CREME, ('', 'KOCHEN', 'BERGE', '', 'AUTO', '')[i * 2 + k], 0, 0.212, 0.018, 0.034, breit=0.22, tief=0.001)
                        bild(b, 0xfaf0d6, [(-0.09, 0.07), (0.09, 0.07), (0.02, 0.18), (-0.03, 0.15)], 0.018)


@S.modell(kachel=416, aus=0.008, ao=0.06, offen=0.12)
def garderobe(b):
    """Hakenleiste mit einer vergessenen Jacke und einer Mütze: 1.4 breit, die Leiste bei y = 0, die Jacke hängt 0.75 hinunter. Rückseite an der Wand (z = 0)."""
    b.mit('holz', farbe=0x8a5a34, maser='x')
    b.kasten(-0.7, -0.055, 0, 0.7, 0.055, 0.026, 0.005, ecken=0.0)
    mit(b, CHROM)
    for x in (-0.55, -0.18, 0.19, 0.55):
        b.rohr([(x, 0.02, 0.024), (x, 0.03, 0.075), (x, 0.055, 0.088)], [0.0075, 0.0065, 0.011], 6, zu='ende')
        b.rohr([(x, -0.012, 0.024), (x, -0.045, 0.055), (x, -0.03, 0.08)], [0.007, 0.006, 0.0085], 5, zu='ende')
        if b.hoch:
            with vorne(b, 0.0, 0.026, x):
                b.zug([(0, -0.001, 's'), (0, 0.003, 'g'), (-0.003, 0.0045, 'g'), ('zu', 0.0045)], Rechteck(0.013, 0.036, 0.012, 6), nur='hoch')
    JACKE = ('tuch', dict(farbe=0x2f6a6c, faden=260, rau=0.7))
    with vorne(b, 0.0, 0.03, -0.18):
        mit(b, JACKE)
        for s in (-1, 1):      # Ärmel
            b.zug([(0, 0, 's'), (-0.002, 0.028, 'g'), (-0.03, 0.074, 'g'), ('zu', 0.082)], Vieleck([(s * 0.12, 0.05), (s * 0.2, 0.075), (s * 0.292, 0.44), (s * 0.285, 0.58), (s * 0.19, 0.57)][::s], 0.02, 1), wichtig=0.8)
        b.zug([(0, 0, 's'), (-0.002, 0.045, 'g'), (-0.036, 0.1, 'g'), ('zu', 0.11)], Vieleck([(-0.07, 0.012), (0.07, 0.012), (0.18, 0.06), (0.2, 0.4), (0.21, 0.74), (-0.21, 0.74), (-0.2, 0.4), (-0.18, 0.06)][::-1], 0.012, 1))
        if b.hoch:
            for y in (0.2, 0.32, 0.44, 0.56, 0.67):      # gesteppt
                b.rohr([(-0.2, 0.085, y), (-0.1, 0.113, y + 0.004), (0.1, 0.113, y + 0.004), (0.2, 0.085, y)], 0.0055, 10, nur='hoch')
            b.mit('tuch', farbe=0xf0b43a, faden=300, rau=0.5)
            b.kasten(-0.2, 0.06, 0.375, 0.2, 0.1125, 0.405, 0, nur='hoch')      # ein gelber Streifen
            b.mit('kunststoff', farbe=0x1c1a1a, rau=0.4)
            b.rohr([(0, 0.108, 0.05), (0.002, 0.116, 0.3), (0.0, 0.114, 0.72)], 0.0045, 10, nur='hoch')
            mit(b, CHROM)
            b.rohr([(0, 0.12, 0.13), (0.002, 0.12, 0.165)], 0.005, 10, nur='hoch')
            mit(b, JACKE)
            for s in (-1, 1):
                b.rohr([(s * 0.012, 0.095, 0.09), (s * 0.055, 0.1, 0.045), (s * 0.075, 0.06, 0.012)], [0.014, 0.019, 0.015], 14, nur='hoch')
                b.rohr([(s * 0.07, 0.108, 0.52), (s * 0.14, 0.098, 0.5)], 0.006, 10, nur='hoch')
    with b.lage():      # die Mütze: Schirm nach vorne unten
        b.schieb(0.55, -0.03, 0.1).drehX(0.45)
        b.mit('tuch', farbe=0xc23a2a, faden=260, rau=0.75)
        b.mass(1, 0.8, 1)
        b.dreh([(0.098, -0.06, 's'), (0.1, -0.02, 'g'), (0.085, 0.045, 'g'), (0.045, 0.088, 'g'), (0, 0.1)], 12)
        b.mit('tuch', farbe=0xf4ead2, faden=260, rau=0.75)
        b.flaeche(lambda u, v: np.stack([np.sin((u - 0.5) * 2.5) * (0.099 + 0.018 * v), -0.05 - 0.022 * v - 0.014 * np.sin(u * math.pi) * v, np.cos((u - 0.5) * 2.5) * 0.099 + 0.085 * v * np.sin(u * math.pi)], -1), 6, 1, fein=(32, 8), wende=True, wichtig=0.9)
        if b.hoch:
            for i in range(6):
                w = i / 6 * TAU
                b.rohr([(math.cos(w) * 0.1, -0.03, math.sin(w) * 0.1), (math.cos(w) * 0.083, 0.047, math.sin(w) * 0.083), (0, 0.1, 0)], 0.0016, 8, nur='hoch')
            with b.lage():
                b.schieb(0, 0.0, 0.094).drehX(-0.15)
                b.mit('tuch', farbe=0xf4ead2, faden=260)
                b.mass(0.085, 0.1, 0.02)
                ente(b)


@S.modell(kachel=256, aus=0.006, offen=0.15)
def schirmstaender(b):
    """Schirmständer aus gelochtem Blech mit zwei Schirmen: Halbmesser 0.14, zusammen 0.9 hoch."""
    b.mit('email', farbe=PETROL, rau=0.2, abrieb=0.3)
    b.dreh([(0, 0), Wechsel(wichtig=0.2), (0.125, 0, 's'), Wechsel(wichtig=1), (0.135, 0.012, 'g'), (0.14, 0.03, 's'), (0.14, 0.5, 's'), (0.146, 0.506, 'g'), (0.146, 0.518, 'g'), (0.138, 0.522, 's'), Wechsel(wichtig=0.5), (0.132, 0.5, 's'), (0.126, 0.05, 's'), (0, 0.05)], 14)
    if b.hoch:
        b.mit('farbe', farbe=0x0d1413, rau=0.9)
        for j in range(9):
            for i in range(20):
                w = (i + 0.5 * (j % 2)) / 20 * TAU
                with b.lage():
                    b.drehY(w)
                    with vorne(b, 0.09 + j * 0.044, 0.1392):
                        b.dreh([(0, 0), (0.0125, 0, 's'), (0.0125, 0.0014, 's'), (0, 0.0014)], 20, nur='hoch')
    for (x, z, dx, dz, f, griff) in ((0.05, 0.02, 0.05, 0.03, 0xb5321f, True), (-0.05, -0.03, -0.045, -0.02, 0x23201f, False)):
        P = lambda t: (x + dx * t, 0.06 + 0.74 * t, z + dz * t)
        b.mit('tuch', farbe=f, faden=300, rau=0.6)
        b.rohr([P(0.0), P(0.12), P(0.62), P(0.8)], [0.007, 0.022, 0.03, 0.009], 7, zu='anfang')
        if b.hoch:
            b.mit('tuch', farbe=0x16100e, faden=300)
            b.rohr([P(0.52), P(0.545)], [0.0302, 0.0302], 14, nur='hoch')
        mit(b, CHROM)
        b.rohr([P(0.78), P(1.0)], 0.0058, 5, zu='keins', wichtig=0.6)
        b.mit('holz', farbe=0x8a4f2a, maser='y')
        o = P(1.0)
        if griff:
            b.rohr([(o[0], o[1], o[2]), (o[0], o[1] + 0.07, o[2]), (o[0] + 0.022, o[1] + 0.1, o[2]), (o[0] + 0.055, o[1] + 0.095, o[2]), (o[0] + 0.066, o[1] + 0.06, o[2])], 0.0115, 6, zu='beide')
        else:
            b.rohr([(o[0], o[1], o[2]), (o[0] - 0.002, o[1] + 0.05, o[2]), (o[0] - 0.004, o[1] + 0.1, o[2])], [0.011, 0.0135, 0.0165], 7, zu='beide')


# ---------- Draussen im Regen ----------
def rad(b, r, breit, seg=14):
    """Ein Rad in der Ebene z = 0, die Aussenseite schaut nach +z."""
    with b.lage():
        b.drehX(P2)
        b.mit('gummi', farbe=0x1d1d20)
        b.dreh([(r * 0.62, -breit, 's'), (r * 0.94, -breit, 'g'), (r, -breit * 0.8, 'g'), (r, -breit * 0.16, 'g'), (r * 0.94, 0.0, 'g'), (r * 0.64, 0.0, 's'), Wechsel(*('stahl',), rau=0.35, alt=0.6), (r * 0.6, -0.025, 'g'), (r * 0.34, -0.05, 's'), (r * 0.3, 0.012, 'g'), (r * 0.16, 0.03, 's'), Grob(2), (0, 0.032)], seg)
        if b.hoch:
            for i in range(10):
                w = i / 10 * TAU
                with b.bei(math.cos(w) * r * 0.46, -0.036, math.sin(w) * r * 0.46):
                    b.mit('farbe', farbe=0x141416, rau=0.8).dreh([(0, 0), (r * 0.055, 0.0, 's'), (r * 0.055, 0.004, 's'), (0, 0.004)], 16, nur='hoch')
                with b.bei(math.cos(w + 0.3) * r * 0.235, 0.02, math.sin(w + 0.3) * r * 0.235):
                    mit(b, CHROM); b.dreh([(0, 0), (r * 0.035, 0, 's'), (r * 0.03, 0.014, 's'), (0, 0.014)], 6, nur='hoch')


def scheiben(b, x0, y0, x1, y1, z, ecken=0.06, rand=0.02):
    """Eine dunkle Scheibe mit Gummirand, bündig in der Wand eines Wagens."""
    b.mit('gummi', farbe=0x141517)
    platte(b, x0 - rand, y0 - rand, x1 + rand, y1 + rand, z - 0.006, 0.012, 0.003, ecken + rand, 4, nur='hoch')
    b.mit('scheibe', farbe=0x5f7c8c)
    platte(b, x0, y0, x1, y1, z - 0.004, 0.013, 0.002, ecken, 4, nur='hoch')


@S.modell(kachel=704, aus=0.05, ao=0.4, offen=0.12)
def reisecar(b):
    """Der Reisecar: 8.9 lang, 3.3 hoch, 2.4 breit, die Nase schaut nach −x, die Türen zeigen nach +z. Er steht auf y = 0, die Mitte im Ursprung. Man sieht ihn nur von der Seite und ein wenig von vorne."""
    WEISS = ('lack', dict(farbe=0xf2eee4, rau=0.16, abrieb=0.0))
    mit(b, WEISS)
    # Der Kasten: ein Querschnitt mit runden Dachkanten, der Länge nach gezogen, die Front leicht geneigt
    zy = [(-1.2, 0.42), (1.2, 0.42), (1.2, 2.86), (1.02, 3.2), (-1.02, 3.2), (-1.2, 2.86)]
    l0, l1 = -4.42, 4.42
    nase = lambda y: 0.02 + 0.32 * max(0.0, (y - 1.25) / 1.95) ** 1.4      # so weit weicht die Front oben zurück
    laengs = lambda p, q, **k: b.flaeche(lambda u, v: np.stack([(l0 + (nase(p[1]) * (1 - v) + nase(q[1]) * v)) * (1 - u) + l1 * u, p[1] + (q[1] - p[1]) * v, p[0] + (q[0] - p[0]) * v], -1), 1, 1, fein=(4, 4), **k)
    for (p, q), g in zip(((zy[1], (1.2, 1.25)), ((1.2, 1.25), zy[2]), (zy[2], zy[3])), (1, 1.2, 0.5)):
        laengs(p, q, wichtig=g)
    laengs(zy[3], zy[4], wichtig=0.12)
    f = lambda u, v: (lambda y: np.stack([l0 + np.vectorize(nase)(y), y, (u * 2 - 1) * np.interp(y, [0.42, 2.86, 3.2], [1.2, 1.2, 1.02])], -1))(0.42 + 2.78 * v)
    b.flaeche(f, 1, [0, 0.3, 0.5, 0.7, 0.878, 1], fein=(8, 40), wichtig=0.9)      # die Front
    h = lambda u, v: (lambda y: np.stack([np.full(np.shape(y), l1), y, (1 - u * 2) * np.interp(y, [0.42, 2.86, 3.2], [1.2, 1.2, 1.02])], -1))(0.42 + 2.78 * v)
    b.flaeche(h, 1, [0, 0.878, 1], fein=(8, 40), wichtig=0.6)      # das Heck
    z = 1.2
    if b.hoch:
        for x0, x1 in ((-3.55, -2.35), (-2.23, -1.03), (-0.91, 0.29), (0.41, 1.61), (1.73, 2.93), (3.05, 4.25)):
            scheiben(b, x0, 1.72, x1, 2.78, z)
        scheiben(b, -4.0, 0.72, -3.68, 2.78, z, 0.05)      # die Tür vorne
        for y0, y1, c in ((1.12, 1.42, 0xb3262d), (1.45, 1.49, 0xe0a43a), (0.5, 0.62, 0xb3262d)):
            feld(b, c, -4.4, y0, 4.42, y1, z, 0.002, 0.25)
        feld(b, 0xb3262d, 4.3, 1.4, 4.42, 3.0, z, 0.0024, 0.25)      # ein Schwung nach hinten hinauf
        bild(b, 0xb3262d, [(2.9, 1.41), (4.31, 1.41), (4.31, 1.7)], z, 0.0024, 0.25)
        wort(b, 0x23403f, 'ALPENGRUSS REISEN', -0.3, 0.87, z, 0.26, breit=3.7, tief=0.004)
        for x in (-2.3, 0.0, 1.05):      # Kofferklappen
            b.mit('farbe', farbe=0xb9b3a8, rau=0.6)
            for r in ((x - 0.52, 0.64, x + 0.52, 0.648), (x - 0.52, 1.092, x + 0.52, 1.1), (x - 0.52, 0.64, x - 0.512, 1.1), (x + 0.512, 0.64, x + 0.52, 1.1)):
                b.kasten(r[0], r[1], z - 0.001, r[2], r[3], z + 0.0012, 0, nur='hoch')
        for i in range(7):
            feld(b, 0xf0a32c, -3.3 + i * 1.2, 0.665, -3.2 + i * 1.2, 0.7, z, 0.01, 0.2)
        # Front: Scheibe, Zielanzeige, Lichter, Schild
        with b.lage():
            b.schieb(l0, 0, 0).drehY(-P2)      # +z schaut jetzt nach −x, x läuft entlang von +z
            with b.lage():
                b.schieb(0, 1.3, -0.02).drehX(-0.165)
                b.mit('gummi', farbe=0x141517); platte(b, -1.12, 0.0, 1.12, 1.36, -0.005, 0.02, 0.004, 0.12, 5, nur='hoch')
                b.mit('scheibe', farbe=0x5f7c8c); platte(b, -1.09, 0.03, 1.09, 1.33, -0.002, 0.022, 0.003, 0.1, 5, nur='hoch')
                b.mit('farbe', farbe=0x15110f, rau=0.4); platte(b, -0.75, 1.42, 0.75, 1.68, -0.03, 0.03, 0.004, 0.03, 4, nur='hoch')
                wort(b, 0xffb63a, 'ZUM PASS', 0, 1.55, 0.0, 0.15, breit=1.2, tief=0.003)
            for s in (-1, 1):
                mit(b, CHROM); platte(b, min(s * 0.68, s * 1.1), 0.78, max(s * 0.68, s * 1.1), 1.02, -0.004, 0.016, 0.004, 0.08, 5, nur='hoch')
                b.mit('farbe', farbe=0xfff4d2, rau=0.12); platte(b, min(s * 0.72, s * 0.97), 0.81, max(s * 0.72, s * 0.97), 0.99, 0.008, 0.014, 0.003, 0.07, 5, nur='hoch')
                b.mit('farbe', farbe=0xf0922a, rau=0.2); platte(b, min(s * 0.99, s * 1.08), 0.83, max(s * 0.99, s * 1.08), 0.97, 0.008, 0.012, 0.003, 0.03, 5, nur='hoch')
            b.mit('farbe', farbe=0x1b1b1d, rau=0.7); platte(b, -0.5, 0.5, 0.5, 0.72, -0.002, 0.006, 0.002, 0.03, 4, nur='hoch')
            with b.bei(0, 1.13, 0.0):
                mit(b, CHROM); b.mass(0.34, 0.34, 0.03); ente(b, True)
        with b.lage():      # Heck: Fenster, Klappe, Rücklichter
            b.schieb(l1, 0, 0).drehY(P2)
            scheiben(b, -0.95, 1.85, 0.95, 2.72, 0, 0.1)
            feld(b, 0xb3262d, -1.2, 1.12, 1.2, 1.42, 0, 0.002, 0.25)
            for r in ((-0.8, 0.6, 0.8, 0.61), (-0.8, 1.08, 0.8, 1.09), (-0.8, 0.6, -0.79, 1.09), (0.79, 0.6, 0.8, 1.09)):
                feld(b, 0xb9b3a8, *r, 0, 0.001)
            for s in (-1, 1):
                b.mit('farbe', farbe=0xc02018, rau=0.15); platte(b, min(s * 0.88, s * 1.12), 0.72, max(s * 0.88, s * 1.12), 1.02, -0.002, 0.012, 0.004, 0.05, 5, nur='hoch')
            b.mit('farbe', farbe=0xf4f0e2, rau=0.4); platte(b, -0.26, 0.76, 0.26, 0.88, -0.002, 0.008, 0.002, 0.01, 3, nur='hoch')
            wort(b, 0x1c1816, 'UR 2019', 0, 0.82, 0.006, 0.075, tief=0.002)
    # Dachaufbau, Aussenspiegel, Radkästen und Räder
    mit(b, WEISS)
    b.kasten(-1.4, 3.18, -0.7, 1.2, 3.34, 0.7, 0.05, wichtig=0.12, ohne='u')
    b.mit('kunststoff', farbe=0x1d1c1e, rau=0.35)
    b.rohr([(-4.02, 2.95, 1.1), (-4.42, 3.0, 1.32), (-4.6, 2.86, 1.36)], 0.03, 5, zu='keins', wichtig=0.5)
    b.kasten(-4.69, 2.36, 1.26, -4.57, 2.86, 1.48, 0.02, wichtig=0.7)
    for x in (-2.95, 2.35, 3.38):
        with b.bei(x, 0.5, 1.2):
            b.mit('farbe', farbe=0x0f0f11, rau=0.9)
            with b.lage():
                b.drehX(P2)
                b.dreh([(0.6, 0.003, 's'), Grob(2), (0, 0.003)], 16, wichtig=0.15)
            with b.bei(0, 0, 0.03):
                rad(b, 0.5, 0.05)
    b.mit('farbe', farbe=0x151517, rau=0.9)
    b.kasten(-4.2, 0.2, -1.1, 4.3, 0.43, 1.14, 0, wichtig=0.08, ohne='o')


@S.modell(kachel=512, aus=0.05, ao=0.3, offen=0.15)
def lastwagen(b):
    """Der Lastwagen, der seit gestern dasteht: 6.6 lang, 3.35 hoch, die Nase schaut nach +x, gesehen von +z. Steht auf y = 0; der Auflieger geht von x = −2.7 bis 1.95, das Führerhaus bis 3.9."""
    PLANE = ('tuch', dict(farbe=0xa8392c, faden=40, rau=0.55))
    mit(b, PLANE)
    b.kasten(-2.7, 1.02, -1.0, 1.95, 3.35, 1.0, 0.02, ecken=0.04, seg=1, ohne='u')
    if b.hoch:
        for i in range(9):      # Spriegel zeichnen sich unter der Plane ab, unten die Riemen
            x = -2.55 + i * 0.543
            b.rohr([(x, 1.08, 0.992), (x, 3.28, 0.992)], 0.02, 10, nur='hoch')
            mit(b, CHROM); b.kasten(x + 0.25, 1.05, 0.998, x + 0.29, 1.32, 1.008, 0.002, nur='hoch'); mit(b, PLANE)
        wort(b, 0xf4e8d0, 'KÄSE AUS DEN BERGEN', -0.38, 2.2, 1.0, 0.36, breit=3.7, tief=0.012, rau=0.5)
        feld(b, 0xf4e8d0, -2.68, 1.5, 1.93, 1.54, 1.0, 0.003); feld(b, 0xf4e8d0, -2.68, 2.86, 1.93, 2.9, 1.0, 0.003)
    b.mit('farbe', farbe=0x2a2a2d, rau=0.7)
    b.kasten(-2.65, 0.74, -0.85, 3.8, 1.03, 0.86, 0.01, wichtig=0.35)
    mit(b, ('stahl', dict(rau=0.4, alt=0.7)))
    with b.lage():
        b.schieb(1.0, 0.62, 0.62).drehZ(-P2)
        b.dreh([(0, -0.42), (0.2, -0.42, 's'), (0.22, -0.4, 'g'), (0.22, 0.4, 'g'), (0.2, 0.42, 's'), (0, 0.42)], 12, wichtig=0.6)      # Tank
    # Führerhaus
    WEISS = ('lack', dict(farbe=0xeeeae0, rau=0.18, abrieb=0.1))
    mit(b, WEISS)
    with b.lage():
        b.schieb(0, 0, -0.98)
        b.drehX(P2).mass(1, 1, -1)      # die Seitenansicht (x, y) wird entlang von z gezogen
        p = [(2.12, 0.62), (3.84, 0.62), (3.9, 0.9), (3.9, 1.72), (3.62, 2.72), (3.2, 3.02), (2.12, 3.02)]
        b.zug([('zu', 0), Wechsel(wichtig=0.1), (-0.05, 0, 'v'), (0, 0.05, 'n'), Wechsel(wichtig=0.8), (0, 1.91, 'v'), (-0.05, 1.96, 'n'), Wechsel(wichtig=1.2), ('zu', 1.96)], Vieleck(p[::-1], 0.06, 1))
    z = 0.98
    if b.hoch:
        b.mit('gummi', farbe=0x141517)
        with vorne(b, 0, z):
            b.zug([('zu', -0.002), (0, -0.002, 's'), (0, 0.005, 's'), ('zu', 0.005)], Vieleck([(2.72, -1.74), (3.74, -1.74), (3.52, -2.56), (2.72, -2.56)], 0.06, 5), nur='hoch')
            b.mit('scheibe', farbe=0x5f7c8c)
            b.zug([('zu', 0.0), (0, 0.0, 's'), (0, 0.009, 's'), ('zu', 0.009)], Vieleck([(2.76, -1.78), (3.69, -1.78), (3.5, -2.52), (2.76, -2.52)], 0.05, 5), nur='hoch')
        for r in ((2.62, 0.8, 2.63, 2.68), (3.76, 0.8, 3.77, 1.72), (2.62, 0.8, 3.77, 0.81)):      # Fugen der Tür
            feld(b, 0x8f8a80, *r, z, 0.001)
        b.mit('kunststoff', farbe=0x222022, rau=0.4); platte(b, 2.7, 1.5, 2.92, 1.56, z, 0.02, 0.006, 0.02, nur='hoch')
        feld(b, 0xb3262d, 2.13, 1.28, 3.88, 1.42, z, 0.002); feld(b, 0xb3262d, 2.13, 1.2, 3.88, 1.23, z, 0.002)
        feld(b, 0xf0922a, 3.78, 0.98, 3.86, 1.08, z, 0.012, 0.2)
        with b.bei(3.2, 1.08, z):
            b.mit('farbe', farbe=0x23403f, rau=0.4); b.mass(0.36, 0.36, 0.01); ente(b)
        with b.lage():      # Front: Grill, Licht
            b.schieb(3.9, 0, 0).drehY(P2)
            b.mit('farbe', farbe=0x1c1c1f, rau=0.5); platte(b, -0.7, 1.0, 0.7, 1.6, -0.004, 0.01, 0.003, 0.05, 4, nur='hoch')
            mit(b, CHROM)
            for i in range(5):
                b.kasten(-0.66, 1.06 + i * 0.11, 0.004, 0.66, 1.085 + i * 0.11, 0.012, 0.002, nur='hoch')
            for s in (-1, 1):
                b.mit('farbe', farbe=0xfff4d2, rau=0.12); platte(b, min(s * 0.62, s * 0.88), 0.74, max(s * 0.62, s * 0.88), 0.9, -0.004, 0.012, 0.004, 0.05, 5, nur='hoch')
            with b.lage():
                b.schieb(0, 1.72, 0).drehX(-math.atan2(0.28, 1.0))
                scheiben(b, -0.84, 0.1, 0.84, 0.94, 0, 0.08)
    mit(b, WEISS)      # Windabweiser auf dem Dach
    with b.lage():
        b.schieb(0, 0, -0.85)
        b.drehX(P2).mass(1, 1, -1)
        b.zug([('zu', 0), (0, 0, 's'), (0, 1.7, 's'), ('zu', 1.7)], Vieleck([(2.14, 3.0), (3.15, 3.0), (2.5, 3.34), (2.14, 3.4)][::-1]), wichtig=0.5)
    b.mit('kunststoff', farbe=0x1d1c1e, rau=0.35)
    b.kasten(3.62, 1.95, 1.06, 3.72, 2.55, 1.26, 0.015, wichtig=0.7)
    b.rohr([(3.6, 2.6, 0.95), (3.67, 2.6, 1.16), (3.67, 2.5, 1.16)], 0.02, 4, zu='keins', wichtig=0.4)
    for x in (-2.05, -1.1, 0.0, 3.1):
        with b.bei(x, 0.46, 0.86 if x < 2 else 0.99):
            rad(b, 0.46, 0.3 if x < 2 else 0.12)


@S.modell(kachel=224, aus=0.01, offen=0.12)
def laterne(b):
    """Parkplatzlaterne mit zwei Köpfen: 3.7 hoch. Die Gläser (y = 3.5, x = ±0.62) leuchten und kommen vom Raum."""
    EISEN = ('stahl', dict(farbe=0x4a4d50, rau=0.45, alt=0.7))
    mit(b, EISEN)
    b.dreh([(0.13, 0, 's'), (0.135, 0.05, 'g'), (0.085, 0.09, 'g'), (0.075, 0.5, 's'), (0.06, 0.52, 's'), (0.048, 3.5, 's')], 8)
    for s in (-1, 1):
        b.rohr([(0, 3.45, 0), (s * 0.12, 3.6, 0), (s * 0.4, 3.66, 0), (s * 0.62, 3.6, 0)], [0.04, 0.032, 0.028, 0.028], 6, zu='keins')
        with b.bei(s * 0.62, 3.5, 0):
            b.dreh([(0.2, 0.0, 's'), (0.205, 0.02, 'g'), (0.12, 0.075, 'g'), (0.05, 0.12, 'g'), (0, 0.125)], 10)
    with b.bei(0, 3.5, 0):
        b.dreh([(0.052, 0, 's'), (0.03, 0.1, 'g'), (0, 0.13)], 8, wichtig=0.5)


@S.modell(kachel=288, aus=0.014, offen=0.12)
def zapfsaeule(b):
    """Zapfsäule aus besseren Zeiten: 0.62 breit, 0.42 tief, 1.75 hoch, schaut nach +z. Der Schlauch hängt rechts."""
    b.mit('farbe', farbe=0x3a3a3c, rau=0.8)
    b.kasten(-0.36, 0, -0.26, 0.36, 0.1, 0.26, 0.01, wichtig=0.5, ohne='u')
    b.mit('lack', farbe=ROT, rau=0.2, abrieb=0.5)
    b.zug([(0, 0.1, 's'), (0, 0.92, 's')], Rechteck(0.31, 0.21, 0.05, 2))
    mit(b, CHROM)
    b.zug([(0, 0.92, 's'), (0.008, 0.928, 'g'), (0.008, 0.952, 'g'), (0, 0.96, 's')], Rechteck(0.31, 0.21, 0.05, 2), wichtig=0.7)
    b.mit('lack', farbe=0xf0e4c6, rau=0.2, abrieb=0.35)
    b.zug([(0, 0.96, 's'), (0, 1.42, 'g'), (-0.03, 1.5, 'g'), (-0.1, 1.53, 's'), ('zu', 1.53)], Rechteck(0.31, 0.21, 0.05, 2))
    b.mit('porzellan')
    with b.bei(0, 1.53, 0):
        b.dreh([(0.05, 0, 's'), (0.06, 0.02, 's'), (0.096, 0.045, 'g'), (0.122, 0.09, 'g'), (0.122, 0.14, 'g'), (0.09, 0.19, 'g'), Grob(2), (0.045, 0.213, 'g'), (0, 0.22)], 14)
    if b.hoch:
        z = 0.21
        mit(b, CHROM); platte(b, -0.2, 1.07, 0.2, 1.39, z - 0.001, 0.012, 0.004, 0.03, 5, nur='hoch')
        b.mit('farbe', farbe=0xfbf5e4, rau=0.3); platte(b, -0.18, 1.09, 0.18, 1.37, z + 0.004, 0.009, 0.002, 0.02, 5, nur='hoch')
        for i, t in enumerate(('88.80', '0.00')):
            feld(b, 0x1c1816, -0.14, 1.25 - i * 0.115, 0.14, 1.34 - i * 0.115, z + 0.0125); wort(b, 0xf6f0dc, t, 0, 1.295 - i * 0.115, z + 0.0131, 0.06)
        wort(b, CREME, 'DIESEL', 0, 0.75, z, 0.09, breit=0.42, tief=0.002)
        b.mit('farbe', farbe=CREME, rau=0.4)
        with b.bei(0, 0.45, z):
            b.mass(0.36, 0.36, 0.01); ente(b)
        b.mit('farbe', farbe=CREME, rau=0.5); platte(b, -0.22, 0.17, 0.22, 0.2, z - 0.001, 0.002, 0, 0, nur='hoch')
    b.mit('gummi', farbe=0x19181a)
    b.rohr([(0.3, 1.3, 0.05), (0.42, 1.28, 0.08), (0.47, 0.8, 0.1), (0.44, 0.3, 0.1), (0.38, 0.32, 0.08), (0.36, 0.7, 0.04)], 0.018, 5, zu='keins')
    mit(b, CHROM)
    b.rohr([(0.36, 0.68, 0.04), (0.36, 0.86, 0.03), (0.33, 0.95, 0.02)], [0.02, 0.026, 0.016], 6, zu='ende')


# ---------- In der Küche ----------
@S.modell(kachel=640, aus=0.006, offen=0.5)
def blocktisch(b):
    """Die Platte der Insel: Hackblock aus Buchenstäben, 2.9 breit (x), 0.9 tief (z), 0.052 dick, unten bei y = 0, die Mitte im Ursprung. Alt und zerkratzt."""
    n, breit = 12, 0.9 / 12
    r = np.random.default_rng(8)
    t = (0xc98f55, 0xbd8249, 0xd49b60, 0xb97a42, 0xcf965b, 0xc58a50)
    if b.hoch:      # Stab an Stab, die Stösse versetzt
        for i in range(n):
            x, q = -1.45, -0.45 + i * breit
            k = 0
            while x < 1.449:
                l = float(r.uniform(0.35, 0.95)) if k else float(r.uniform(0.2, 0.8))
                c = min(1.45, x + l)
                if 1.45 - c < 0.18:
                    c = 1.45
                b.mit('holz', farbe=t[int(r.integers(6))], maser='x', rau=0.46, glanz=0.05)
                b.kasten(x + 0.0004, 0.0, q + 0.0004, c - 0.0004, 0.052 - 0.0004 * float(r.uniform(0, 1)), q + breit - 0.0004, 0.0016, ohne='u', nur='hoch')
                x, k = c, k + 1
        b.mit('farbe', farbe=0x5a341a, rau=0.8)
        b.kasten(-1.449, 0.002, -0.449, 1.449, 0.0505, 0.449, 0, nur='hoch')      # die Fugen
        b.mit('farbe', farbe=0x7a4c28, rau=0.7)
        for i in range(46):      # Messerspuren
            x, q, w, l = r.uniform(-1.3, 1.3), r.uniform(-0.38, 0.38), r.uniform(-0.6, 0.6), r.uniform(0.03, 0.11)
            b.rohr([(x - l * math.cos(w), 0.0518, q - l * math.sin(w)), (x + l * math.cos(w), 0.0518, q + l * math.sin(w))], [0.0002, 0.0006], 6, nur='hoch')
        for x in (-1.32, 1.32):      # Bolzen an der Vorderseite
            for q, w in ((0.45, 0), (-0.45, math.pi)):
                with b.lage():
                    b.schieb(x, 0.026, q).drehY(w).drehX(P2)
                    mit(b, CHROM); b.dreh([(0.013, 0, 's'), (0.012, 0.004, 'g'), (0, 0.0055)], 24, nur='hoch')
    else:
        b.mit('holz')
        for s in (-1, 1):      # zwei Hälften: doppelt so viele Bildpunkte
            b.flaeche(lambda u, v, s=s: np.stack([(u + (s - 1) / 2) * 1.446, np.full(np.shape(u), 0.052), (0.5 - v) * 0.892], -1), 1, 1, eben=((1, 0, 0), (0, 0, -1)), wichtig=1.2)
        b.zug([(0, 0, 's'), (0, 0.048, 'v'), (-0.004, 0.052, 'n')], Rechteck(1.45, 0.45, 0, 1), wichtig=0.8)


@S.modell(kachel=224, aus=0.005, offen=0.35)
def zitronen(b):
    """Sieben Zitronenschnitze, wild durcheinander: füllen einen Behälter von 0.26 × 0.3, der Boden bei y = 0, der Haufen 0.09 hoch."""
    a, r, w = 0.076, 0.05, math.radians(33)

    def rund(u):
        return r * np.sin(np.clip(u, 0.0, 1.0) * math.pi) ** 0.72

    def schnitz():
        b.mit('schale', farbe=0xf3c926, zweite=0xe0a818, rau=0.42, beulen=0.0006, punkte=0.5)
        b.flaeche(lambda u, v: np.stack([(u - 0.5) * 2 * a, -rund(u) * np.cos((v - 0.5) * 2 * w), rund(u) * np.sin((v - 0.5) * 2 * w)], -1), [0.02, 0.16, 0.38, 0.62, 0.84, 0.98], 2, fein=(40, 20), wende=False)
        for s in (-1, 1):
            b.mit('creme', farbe=0xf8efc4)
            b.flaeche(lambda u, v, s=s: np.stack([(u - 0.5) * 2 * a, -rund(u) * v * math.cos(w), s * rund(u) * v * math.sin(w)], -1), [0.02, 0.16, 0.38, 0.62, 0.84, 0.98], 1, fein=(40, 10), wende=s > 0)
            if b.hoch:      # das Fruchtfleisch steht etwas vor
                b.mit('kunststoff', farbe=0xf4c832, rau=0.22)
                b.flaeche(lambda u, v, s=s: np.stack([(u - 0.5) * 2 * a * 0.86, -rund(u * 0.8 + 0.1) * (0.06 + v * 0.78) * math.cos(w) + 0.0008 * math.sin(w), s * (rund(u * 0.8 + 0.1) * (0.06 + v * 0.78) * math.sin(w) + 0.0012 * (1 + 0.35 * np.sin(u * 40 + v * 9)))], -1), 1, 1, fein=(60, 14), wende=s > 0, nur='hoch')
    for x, y, z, dy, dx in ((-0.05, 0.047, -0.09, 0.4, 0.5), (0.055, 0.045, -0.085, 2.6, -0.4), (-0.06, 0.046, 0.01, 1.4, 0.3), (0.05, 0.046, 0.02, 0.2, -0.6), (-0.045, 0.047, 0.1, 2.9, 0.4), (0.055, 0.046, 0.105, 1.0, 0.5), (0.0, 0.088, 0.0, 0.7, -0.3)):
        with b.lage():
            b.schieb(x, y, z).drehY(dy).drehX(dx)
            schnitz()


@S.modell(kachel=224, aus=0.015, ao=0.05, offen=0.55)
def salat(b):
    """Kartoffelsalat mit Schnittlauch, darin steckt ein Löffel: füllt einen Behälter von 0.3 × 0.34, der Boden bei y = 0, der Haufen 0.1 hoch."""
    def berg(u, v):
        x, z = (u - 0.5) * 2, (v - 0.5) * 2
        h = 0.052 + 0.045 * np.clip(1 - x * x, 0, 1) ** 0.6 * np.clip(1 - z * z, 0, 1) ** 0.6 + 0.004 * np.sin(x * 5 + 1) * np.sin(z * 6)
        return np.stack([x * 0.15, h, -z * 0.17], -1)
    b.mit('creme', farbe=0xeed98c)
    b.flaeche(berg, 5, 5, fein=(60, 60), wende=False)
    if b.hoch:
        r = np.random.default_rng(12)
        for i in range(74):      # Kartoffelscheiben
            u, v = r.uniform(0.07, 0.93), r.uniform(0.07, 0.93)
            p = berg(np.array(u), np.array(v))
            b.mit('kruste', farbe=(0xf0d583, 0xe8c566, 0xf4df9c)[i % 3])
            with b.lage():
                b.schieb(float(p[0]), float(p[1]) + 0.001, float(p[2])).drehY(r.uniform(0, 6)).drehX(r.uniform(-0.55, 0.55)).drehZ(r.uniform(-0.45, 0.45))
                g = r.uniform(0.016, 0.026)
                b.dreh([(0, -0.003), (g * 0.9, -0.003, 'g'), (g, 0, 'g'), (g * 0.9, 0.0035, 'g'), (0, 0.004)], 22, nur='hoch')
        for i in range(120):      # Schnittlauch
            u, v = r.uniform(0.06, 0.94), r.uniform(0.06, 0.94)
            p = berg(np.array(u), np.array(v))
            b.mit('kunststoff', farbe=(0x5f9a34, 0x4a8428)[i % 2], rau=0.4)
            w = r.uniform(0, 6.3)
            q = (float(p[0]), float(p[1]) + 0.0062, float(p[2]))
            b.rohr([(q[0] - 0.004 * math.cos(w), q[1], q[2] - 0.004 * math.sin(w)), (q[0] + 0.004 * math.cos(w), q[1] + 0.001, q[2] + 0.004 * math.sin(w))], 0.0016, 8, nur='hoch')
    mit(b, CHROM)
    b.rohr([(0.05, 0.075, 0.05), (0.1, 0.125, 0.12), (0.155, 0.17, 0.2)], [0.007, 0.0055, 0.008], 5, zu='ende', breit=1.6)


@S.modell(kachel=96, aus=0.005, offen=0.35)
def aschenbecher(b):
    """Der rote Aschenbecher aus Melamin: Halbmesser 0.05, 0.026 hoch."""
    b.mit('kunststoff', farbe=0xb5321f, rau=0.2)
    b.dreh([(0.044, 0, 's'), (0.05, 0.012, 'g'), (0.049, 0.024, 'g'), (0.045, 0.026, 'g'), (0.039, 0.022, 'g'), (0.036, 0.008, 'g'), (0, 0.007)], 14)
    if b.hoch:
        b.mit('kunststoff', farbe=0x7a1d10, rau=0.3)
        for i in range(3):      # Kerben für Zigaretten
            w = i / 3 * TAU + 0.4
            b.rohr([(0.034 * math.cos(w), 0.0245, 0.034 * math.sin(w)), (0.052 * math.cos(w), 0.0245, 0.052 * math.sin(w))], 0.005, 14, nur='hoch')


@S.modell(kachel=128, aus=0.004, offen=0.6)
def pfuetze(b):
    """Eine Lache Frittieröl auf dem Boden: rund 0.5 × 0.36, 6 mm hoch, liegt auf y = 0."""
    def rand(w):
        return 1 + 0.16 * np.sin(w * 2 + 0.8) + 0.12 * np.sin(w * 3 + 2.1) + 0.07 * np.sin(w * 5 + 0.4)

    def lache(u, v):
        w = -u * TAU
        q = np.asarray(v, float)
        return np.stack([0.25 * q * rand(w) * np.cos(w), 0.0065 * np.sqrt(np.clip(1 - q ** 5, 0, 1)), 0.18 * q * rand(w) * np.sin(w)], -1)
    b.mit('kunststoff', farbe=0xa57820, rau=0.05)
    b.flaeche(lache, 20, [0, 0.82, 1], fein=(120, 30), wende=True)
    for x, z, r in ((0.29, 0.1, 0.03), (-0.2, 0.19, 0.022), (0.33, 0.02, 0.014)):      # Spritzer daneben
        with b.bei(x, 0, z):
            b.dreh([(r, 0, 's'), (r * 0.9, 0.003, 'g'), (0, 0.004)], 9)
