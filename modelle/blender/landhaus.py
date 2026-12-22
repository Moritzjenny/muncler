# Ländliches, das es an mehreren Orten gibt (Goldener Ochsen, Hütte, Hochzeit, Lager …): gestrichene Schranktüren, Holzrahmen, Täfer, Tischplatten, Scheiter, Körbe, Steingut.
# Wie moebel.py: Der Raum setzt die Sachen mit b.modell('landhaus/holzfeld', { ton, auf }), und was mit farbton=1 gebaut ist, färbt er ein.
import math

import numpy as np

from formen import Wechsel, Rechteck, TAU
from sammlung import Sammlung
from zier import kurve, bogen, P2
from moebel import vorne, leiste, landfront, baender, knopf, HELL

SAMMLUNG = S = Sammlung('landhaus')


@S.modell(kachel=320, aus=0.008, offen=0.55)
def tuerland(b):
    """Schranktür vom Dorfschreiner: gleich gross wie «tuer», gestrichen, mit Brettern in der Füllung."""
    with vorne(b, 0.26):
        landfront(b, 0.3, 0.26); baender(b, 0.3, 0.26)
        with b.bei(0.27, 0.024, -0.12):
            knopf(b, 0.0175)


@S.modell(kachel=224, aus=0.006, offen=0.55)
def ladeland(b):
    """Schublade vom Dorfschreiner: 0.6 breit, 0.25 hoch, zwei Knöpfe."""
    with vorne(b, 0.125):
        landfront(b, 0.3, 0.125, 1, rahmen=0.036)
        for s in (-1, 1):
            with b.bei(s * 0.15, 0.0155, 0):
                knopf(b, 0.0165)


@S.modell(kachel=160, aus=0.006, offen=0.5)
def karotuch(b):
    """Kariertes Küchentuch über einer Stange, gleich gross wie das Geschirrtuch."""
    def tuch(u, v):
        s = v * 0.31
        falte = np.sin(u * TAU * 1.4 + 2.2) * 0.6 + np.sin(u * TAU * 2.9 + 1) * 0.3
        return np.stack([(u - 0.5) * 0.25 * (1 - 0.06 * np.sin(np.clip(v * 1.2, 0, 1) * math.pi)), -s + 0.005 * np.sin(u * 6), 0.034 + 0.011 * falte * np.clip(v * 2.2, 0, 1) - 0.012 * v], -1)
    b.mit('karostoff', feld=0.021)
    b.flaeche(tuch, [0, 0.16, 0.34, 0.5, 0.66, 0.84, 1], [0, 0.4, 1], fein=(60, 40), wende=True)
    b.rohr([(-0.125, 0.0, 0.026), (0.125, 0.0, 0.026)], 0.0105, 5, zu='keins', wichtig=0.6)


@S.modell(kachel=256, aus=0.012, offen=0.5)
def holzrahmen(b):
    """Der Rahmen einer Tür oder eines Fensters aus Holz: aussen 1 × 1 (Mitte im Ursprung), 10 cm breit, steht 5.5 cm vor und reicht 6 cm in die Öffnung hinein. Die Farbe gibt der Raum. rand 0.12."""
    with vorne(b):
        u = Rechteck(0.5, 0.5)
        b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.36, glanz=0.04)
        b.zug([(0, -0.06, 's'), (0, 0.046, 'v'), (-0.008, 0.054, 'n'), (-0.092, 0.054, 'n'), (-0.1, 0.046, 'v'), (-0.1, -0.06, 's')], u, nur='spiel')
        b.zug([(0, -0.06, 's'), (0, 0.04, 's'), (-0.006, 0.05, 'g'), (-0.02, 0.054, 'g'), (-0.03, 0.047, 's'), (-0.036, 0.047, 's'), (-0.05, 0.053, 'g'), (-0.068, 0.053, 'g'), (-0.082, 0.047, 's'), (-0.094, 0.047, 'g'), (-0.1, 0.04, 's'), (-0.1, -0.06, 's')], u, nur='hoch')
        if b.hoch:      # die Stösse in den Ecken
            b.mit('farbe', farbe=0x57504a, rau=0.8)
            for sx in (-1, 1):
                for sz in (-1, 1):
                    b.rohr([(sx * 0.4985, 0.0415, sz * 0.4985), (sx * 0.48, 0.0538, sz * 0.48), (sx * 0.43, 0.0525, sz * 0.43), (sx * 0.402, 0.043, sz * 0.402)], 0.0011, 6, nur='hoch', eckig=True)


@S.modell(kachel=320, aus=0.01, offen=0.55)
def holzfeld(b):
    """Ein Feld für Täfer, Buffet und Truhe: Rahmen und abgeplattete Füllung, 1 × 1, die Mitte im Ursprung. Die Farbe gibt der Raum. rand 0.16."""
    with vorne(b):
        u = Rechteck(0.5, 0.5)
        b.mit('holz', farbe=HELL, farbton=1, maser='y', rau=0.38, glanz=0.04)
        b.zug([(0, 0, 's'), (-0.008, 0.02, 'n'), ('zu', 0.02)], u, nur='spiel')
        b.zug([(0, 0, 's'), (-0.003, 0.016, 'g'), (-0.014, 0.022, 'g'), (-0.03, 0.016, 'g'), (-0.036, 0.008, 's'), (-0.05, 0.008, 's'), (-0.105, 0.0195, 's'), ('zu', 0.0195)], u, nur='hoch')


@S.modell(kachel=512, aus=0.01, offen=0.5)
def holzplatte(b):
    """Eine Tischplatte aus breiten Brettern: liegt wie eine Front in der Ebene x, y (1.6 × 0.8, die Mitte im Ursprung), 0.045 dick nach +z. Der Raum dreht sie flach und färbt sie. rand 0.1."""
    with vorne(b):
        b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.34, glanz=0.05)
        b.zug([(0, 0, 's'), (0, 0.037, 'v'), (-0.008, 0.045, 'n'), ('zu', 0.045)], Rechteck(0.8, 0.4, 0.02, 1), nur='spiel')
        if b.hoch:
            b.zug([(0, 0, 's'), (0, 0.034, 'g'), (-0.004, 0.042, 'g'), (-0.012, 0.0445, 's'), ('zu', 0.0445)], Rechteck(0.8, 0.4, 0.02, 1), nur='hoch')
            zufall = np.random.default_rng(3)
            z, breit = -0.39, np.array([0.19, 0.21, 0.17, 0.21])
            for w in breit:
                h = zufall.uniform(0.86, 1.04)
                b.mit('holz', farbe=tuple(226 * h for _ in range(3)), farbton=1, maser='x', rau=0.34, glanz=0.05)
                b.kasten(-0.79, 0.03, z + 0.0006, 0.79, 0.0455, z + w - 0.0006, 0.0014, nur='hoch')
                z += w
            b.mit('holz', farbe=0x6a5a4e, farbton=1, maser='z', rau=0.5)
            for x in (-0.74, 0.74):      # Zapfen in den Enden
                for z in (-0.3, -0.1, 0.1, 0.3):
                    with b.bei(x, 0.0452, z):
                        b.dreh([(0.011, 0, 's'), (0.0105, 0.0007, 's'), (0, 0.0007)], 20, nur='hoch')


@S.modell(kachel=160, aus=0.01, offen=0.1)
def scheit(b):
    """Ein Rundholz mit Rinde, liegt entlang z von 0 bis 0.8 um den Ursprung, Halbmesser 0.056. Vorne (+z) sieht man die Jahrringe."""
    with b.lage():
        b.drehX(P2)
        b.mit('rinde')
        b.dreh([(0.0545, 0.0, 's'), (0.0565, 0.2, 'g'), (0.0545, 0.45, 'g'), (0.0565, 0.7, 'g'), (0.0545, 0.796, 's')], 8, wichtig=0.6)
        b.mit('stirnholz', um=('z', 0, 0), rand=0.051)
        b.dreh([(0.0545, 0.796, 's'), (0, 0.8)], 8, wichtig=2.6)


@S.modell(kachel=320, aus=0.014, offen=0.2)
def korb(b):
    """Ein geflochtener Weidenkorb: Halbmesser oben 0.25, 0.34 hoch, innen hohl."""
    aussen = kurve([0, 0.06, 0.2, 0.3, 0.34], [0.19, 0.205, 0.233, 0.243, 0.247])
    b.mit('holz', farbe=0xb98a48, maser='y', rau=0.7)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.19, 0, 's'), (0.205, 0.06, 'g'), (0.233, 0.2, 'g'), (0.245, 0.312, 's'), Wechsel(wichtig=0.8), (0.256, 0.322, 'g'), (0.254, 0.342, 'g'), (0.236, 0.346, 'g'), (0.226, 0.325, 's'), Wechsel(wichtig=0.5), (0.212, 0.2, 'g'), (0.18, 0.05, 'g'), (0, 0.04)], 16)
    if b.hoch:
        n, m = 26, 21
        for j in range(m):      # Ruten rundum, sie gehen abwechselnd vor und hinter den Staken durch
            y = 0.012 + j * 0.0148
            r = float(aussen(y))
            w = np.linspace(0, TAU, n * 6 + 1)
            weg = [(math.cos(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2))), y, math.sin(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2)))) for a in w]
            ton = (0xc79a54, 0xb98a46, 0xa8793a)[j % 3] if j not in (6, 7, 14) else 0x7a5228
            b.mit('holz', farbe=ton, maser='x', rau=0.6)
            b.rohr(weg, 0.0078, 8, zu='keins', eckig=True, nur='hoch')
        b.mit('holz', farbe=0xc79a54, maser='x', rau=0.6)
        for k in range(2):      # der Zopf am Rand
            w = np.linspace(0, TAU, 241)
            b.rohr([(math.cos(a) * (0.247 + 0.0075 * math.cos(22 * a + k * math.pi)), 0.332 + 0.0075 * math.sin(22 * a + k * math.pi), math.sin(a) * (0.247 + 0.0075 * math.cos(22 * a + k * math.pi))) for a in w], 0.0085, 8, zu='keins', eckig=True, nur='hoch')


def band(b, *baender, grund=0xe2d6bc, farbe=0x2f4f8f):
    """Gemalte Bänder im Profil eines Topfs: (von, bis, Halbmesser). Nur das Hochmodell hat dort Punkte, das Spielmodell bleibt so leicht wie ohne"""
    if not b.hoch:
        return []
    return [x for y0, y1, r in baender for x in ((r, y0, 'g'), Wechsel('keramik', farbe=farbe, rau=0.16), (r, y1, 'g'), Wechsel('keramik', farbe=grund, rau=0.2))]


@S.modell(kachel=208, aus=0.004, offen=0.05)
def steintopf(b):
    """Steinguttopf mit blauem Band und Holzdeckel: Halbmesser 0.085, 0.27 hoch mit Knauf."""
    b.mit('keramik', farbe=0xe2d6bc, rau=0.2)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.066, 0, 's'), (0.072, 0.008, 'g'), (0.085, 0.055, 'g'), *band(b, (0.067, 0.071, 0.0863), (0.0815, 0.1065, 0.0868), (0.117, 0.121, 0.0865)), (0.085, 0.15, 'g'), (0.07, 0.197, 'g'), (0.0655, 0.21, 's'), (0.071, 0.214, 'g'), (0.071, 0.226, 'g'), (0.064, 0.229, 's')], 14)
    b.mit('holz', farbe=0xa8693a, maser='x', rau=0.45)
    b.dreh([(0.0655, 0.2275, 's'), (0.0655, 0.24, 'g'), (0.058, 0.246, 's'), (0.014, 0.246, 's'), (0.0095, 0.252, 'g'), (0.0165, 0.262, 'g'), (0.012, 0.271, 'g'), (0, 0.273)], 12)
    if b.hoch:
        b.mit('keramik', farbe=0x2f4f8f, rau=0.16)
        for i in range(12):      # Tupfen
            with b.lage():
                b.drehY(i / 12 * TAU).schieb(0.0862, 0.143, 0).mass(0.25, 1, 1)
                b.kugel(0.006, 12, 8, nur='hoch')


@S.modell(kachel=192, aus=0.004, offen=0.12)
def krug(b):
    """Bauchiger Krug aus Steingut mit Henkel (nach +x): Halbmesser 0.09, 0.22 hoch."""
    b.mit('keramik', farbe=0xe2d6bc, rau=0.2)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.062, 0, 's'), (0.068, 0.006, 'g'), *band(b, (0.02, 0.026, 0.077)), (0.09, 0.07, 'g'), (0.083, 0.13, 'g'), (0.056, 0.178, 'g'), *band(b, (0.184, 0.189, 0.0557)), (0.0575, 0.205, 'g'), (0.068, 0.218, 'g'), (0.062, 0.22, 's'), Wechsel('keramik', farbe=0x8a7a5e, wichtig=0.4), (0.05, 0.2, 'g'), (0, 0.17)], 14)
    b.mit('keramik', farbe=0xe2d6bc, rau=0.2)
    b.rohr(bogen([(0.058, 0.196, 0), (0.1, 0.198, 0), (0.132, 0.16, 0), (0.12, 0.1, 0), (0.084, 0.078, 0)], 7), [0.0105, 0.0115, 0.0115, 0.011, 0.0105, 0.0105, 0.0105, 0.012], 6, breit=0.7, zu='keins')
    if b.hoch:
        b.mit('keramik', farbe=0x2f4f8f, rau=0.16)
        for i in range(5):      # Ranken
            with b.lage():
                b.drehY(i / 5 * TAU + 0.4)
                b.rohr([(0.0862, 0.045, -0.02), (0.0908, 0.066, 0.0), (0.0912, 0.09, 0.012), (0.0862, 0.122, 0.0)], [0.0006, 0.0019, 0.0019, 0.0005], 8, nur='hoch')
                for y, z in ((0.062, 0.012), (0.08, -0.008), (0.1, 0.02)):
                    with b.bei(0.09, y, z):
                        b.mass(0.28, 1, 0.55).kugel(0.0085, 12, 8, nur='hoch')


@S.modell(kachel=112, aus=0.003, offen=0.2)
def bierglas(b):
    """Ein leeres Glas auf dem Gestell: Halbmesser 0.034, 0.13 hoch. Es spiegelt den Raum wie Kristall und ist nicht durchsichtig."""
    b.mit('stahl', farbe=0xdfe8e4, rau=0.08, alt=0.0)
    b.dreh([Wechsel(wichtig=0.1), (0, 0.001), Wechsel(wichtig=1), (0.029, 0.001, 's'), (0.0305, 0.006, 'g'), (0.0315, 0.05, 'g'), (0.034, 0.13, 's'), (0.032, 0.13, 's'), Wechsel(wichtig=0.6), (0.0285, 0.03, 's'), (0, 0.028)], 10)
    if b.hoch:
        for i in range(10):      # Facetten
            with b.lage():
                b.drehY((i + 0.5) / 10 * TAU).schieb(0.0318, 0.042, 0).mass(0.16, 1, 0.34)
                b.kugel(0.03, 16, 10, nur='hoch')


@S.modell(kachel=128, aus=0.006, offen=0.1)
def kerzenstaender(b):
    """Kerzenständer aus Messing mit Kerze: Teller mit Halbmesser 0.055, der Docht bei y = 0.2. Die Flamme setzt der Raum."""
    b.mit('messing', rau=0.17, alt=0.35)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.048, 0, 's'), (0.056, 0.007, 'g'), (0.0555, 0.0115, 'g'), (0.049, 0.007, 's'), (0.02, 0.0085, 'g'), (0.0115, 0.02, 'g'), (0.0115, 0.032, 'g'), (0.021, 0.04, 'g'), (0.0225, 0.056, 'g'), (0.0185, 0.056, 's')], 12)
    b.rohr(bogen([(0.05, 0.009, 0), (0.078, 0.014, 0), (0.08, 0.034, 0), (0.058, 0.036, 0)], 4), 0.0042, 4, breit=1.5, zu='ende')
    b.mit('creme', farbe=0xf8ecd2)
    b.dreh([(0.017, 0.045, 's'), (0.0168, 0.175, 'g'), (0.018, 0.187, 'g'), (0.0115, 0.191, 'g'), (0, 0.186)], 8)
    if b.hoch:
        for i, l in enumerate((0.052, 0.03, 0.07)):
            w = i * 2.2
            b.rohr([(0.0168 * math.cos(w), 0.188, 0.0168 * math.sin(w)), (0.0174 * math.cos(w), 0.188 - l * 0.6, 0.0174 * math.sin(w)), (0.0174 * math.cos(w), 0.188 - l, 0.0174 * math.sin(w))], [0.0035, 0.0028, 0.0042], 10, nur='hoch')
        b.mit('farbe', farbe=0x2a1c14, rau=0.9).rohr([(0, 0.184, 0), (0.001, 0.199, 0)], 0.0016, 8, nur='hoch')


@S.modell(kachel=224, aus=0.01, offen=0.35)
def pflanzkiste(b):
    """Blumenkistchen aus Holz: 1.0 breit, 0.15 tief (Mitte im Ursprung), 0.12 hoch, voller Erde. Die Farbe gibt der Raum. rand 0.08."""
    b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.5)
    b.zug([(-0.006, 0, 's'), (0, 0.108, 's'), (0.006, 0.108, 's'), (0.006, 0.12, 's'), (-0.012, 0.12, 's'), Wechsel('schwammig', farbe=0x3a2618, poren=90, wichtig=0.7), ('zu', 0.109)], Rechteck(0.494, 0.069))
    if b.hoch:
        for s in (-1, 1):
            b.mit('holz', farbe=0xc8c0b6, farbton=1, maser='x', rau=0.5)
            b.kasten(-0.46, 0.022, min(s * 0.062, s * 0.071), 0.46, 0.09, max(s * 0.062, s * 0.071), 0.003, nur='hoch')


@S.modell(kachel=320, aus=0.01, offen=0.45)
def leisten(b):
    """Ein Meter Wandleisten: unten der Sockel (0.11 hoch), oben die Deckleiste auf dem Täfer (y von 0.945 bis 1.016). x von −0.5 bis 0.5, die Wand bei z = 0. Die Farbe gibt der Raum."""
    b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.34, glanz=0.05)
    leiste(b, [[(0.022, 0), (0.022, 0.082)], [(0.022, 0.082), (0.02, 0.098), (0.01, 0.108), (0, 0.112)]])
    leiste(b, [[(0, 0.945), (0.012, 0.948), (0.018, 0.964)], [(0.018, 0.964), (0.038, 0.97), (0.046, 0.986), (0.04, 1.004)], [(0.04, 1.004), (0.0, 1.016)]])
    if b.hoch:
        b.mit('holz', farbe=0x9a9088, farbton=1, maser='x', rau=0.5)
        leiste(b, [[(0.0221, 0.066), (0.0205, 0.0685), (0.0221, 0.071)]], nur='hoch')
        for x in (-0.36, 0.14):      # Nägel
            for y in (0.034, 0.984):
                with b.lage():
                    b.schieb(x, y, 0.0222 if y < 0.5 else 0.0458).drehX(P2)
                    b.mit('gusseisen', rau=0.5)
                    b.kugel(0.0035, 12, 6, von=0.0, nur='hoch')


@S.modell(kachel=384, aus=0.014, offen=0.45)
def balken(b):
    """Ein Meter Holzband unter der Decke: 0.24 hoch (ab y = 0), steht 0.07 vor der Wand (z = 0), von der Axt behauen. x von −0.5 bis 0.5. Die Farbe gibt der Raum."""
    b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.42, glanz=0.02)
    leiste(b, [[(0, 0), (0.056, 0)], [(0.056, 0), (0.066, 0.004), (0.07, 0.014)], [(0.07, 0.014), (0.07, 0.226)], [(0.07, 0.226), (0.066, 0.236), (0.056, 0.24)], [(0.056, 0.24), (0, 0.24)]], nur='spiel')
    if b.hoch:
        leiste(b, [[(0, 0), (0.056, 0)], [(0.056, 0), (0.066, 0.004), (0.07, 0.014)]], nur='hoch')
        leiste(b, [[(0.07, 0.226), (0.066, 0.236), (0.056, 0.24)], [(0.056, 0.24), (0, 0.24)]], nur='hoch')
        r = np.random.default_rng(12)
        schlag = [(r.uniform(-0.6, 0.6), r.uniform(-0.02, 0.26), r.uniform(0.05, 0.11), r.uniform(0.03, 0.06), r.uniform(0.0016, 0.0034), r.uniform(-0.5, 0.5)) for _ in range(70)]

        def axt(u, v):
            x, y, t = u - 0.5, 0.014 + v * 0.212, np.zeros_like(u)
            for sx, sy, a, c, d, w in schlag:
                dx, dy = x - sx, y - sy
                q = ((dx * math.cos(w) + dy * math.sin(w)) / a) ** 2 + ((-dx * math.sin(w) + dy * math.cos(w)) / c) ** 2
                t = np.maximum(t, d * np.clip(1 - q, 0, 1) ** 0.7)
            rand = np.clip(np.minimum(np.minimum(u, 1 - u) / 0.03, np.minimum(v, 1 - v) / 0.06), 0, 1)
            return np.stack([x, y, 0.07 - t * rand], -1)
        b.flaeche(axt, 1, 1, fein=(200, 60), nur='hoch')


@S.modell(kachel=256, aus=0.01, offen=0.2)
def pfosten(b):
    """Der Pfosten der Schwingtür aus Holz: 0.12 breit, 0.94 hoch, darauf eine Messingkugel (bis 1.075). Steht auf y = 0, die Mitte im Ursprung. Die Farbe des Holzes gibt der Raum."""
    holz = dict(farbe=HELL, farbton=1, maser='y', rau=0.36, glanz=0.04)
    b.mit('holz', **holz)
    b.zug([(0.012, 0, 's'), (0.012, 0.07, 's'), (0.0, 0.088, 'g'), (0, 0.85, 's'), (0.008, 0.862, 'g'), (0.02, 0.885, 'g'), (0.02, 0.92, 's'), (0.01, 0.935, 'g'), Wechsel(wichtig=0.7), ('zu', 0.94)], Rechteck(0.06, 0.06))
    b.mit('messing', rau=0.17, alt=0.35)
    b.dreh([(0.034, 0.936, 's'), (0.03, 0.948, 'g'), (0.022, 0.954, 'g')], 12)
    with b.bei(0, 1.008, 0):
        b.kugel(0.066, 14, 8)
    if b.hoch:
        b.mit('holz', **holz)
        for k in range(4):      # eine Füllung auf jeder Seite
            with b.lage():
                b.drehY(k * P2)
                with vorne(b, 0.468, 0.06):
                    b.zug([(-0.013, -0.001, 's'), (-0.0145, 0.004, 'g'), (-0.019, 0.004, 'g'), (-0.0225, -0.001, 's')], Rechteck(0.06, 0.37), nur='hoch')
                    b.zug([(-0.029, -0.001, 's'), (-0.032, 0.0025, 'g'), ('zu', 0.0025)], Rechteck(0.06, 0.37), nur='hoch')


@S.modell(kachel=384, aus=0.014, offen=0.4)
def deckenbalken(b):
    """Ein Meter Balken quer unter der Decke: 0.2 breit (z ±0.1), 0.18 hoch, hängt von y = 0 nach unten. x von −0.5 bis 0.5, von der Axt behauen, ohne Enden. Die Farbe gibt der Raum."""
    b.mit('holz', farbe=HELL, farbton=1, maser='x', rau=0.42, glanz=0.02)
    q, t = 0.1, 0.18
    kanten = [[(-q, -t + 0.02), (-q + 0.005, -t + 0.007), (-q + 0.018, -t)], [(q - 0.018, -t), (q - 0.005, -t + 0.007), (q, -t + 0.02)]]
    leiste(b, [[(-q, 0), (-q, -t + 0.02)], kanten[0], [(-q + 0.018, -t), (q - 0.018, -t)], kanten[1], [(q, -t + 0.02), (q, 0)]], nur='spiel')
    if b.hoch:
        leiste(b, kanten, nur='hoch')
        r = np.random.default_rng(31)
        for nr in range(3):      # links, unten, rechts
            breit = 0.16 if nr != 1 else 0.164
            schlag = [(r.uniform(-0.6, 0.6), r.uniform(-0.02, breit + 0.02), r.uniform(0.05, 0.11), r.uniform(0.03, 0.055), r.uniform(0.0016, 0.0036), r.uniform(-0.5, 0.5)) for _ in range(52)]

            def axt(u, v, nr=nr, breit=breit, schlag=schlag):
                x, y, tief = u - 0.5, v * breit, np.zeros_like(u)
                for sx, sy, a, c, d, w in schlag:
                    dx, dy = x - sx, y - sy
                    e = ((dx * math.cos(w) + dy * math.sin(w)) / a) ** 2 + ((-dx * math.sin(w) + dy * math.cos(w)) / c) ** 2
                    tief = np.maximum(tief, d * np.clip(1 - e, 0, 1) ** 0.7)
                tief = tief * np.clip(np.minimum(np.minimum(u, 1 - u) / 0.03, np.minimum(v, 1 - v) / 0.06), 0, 1)
                return np.stack([x, -y if nr == 0 else -t + tief if nr == 1 else -t + 0.02 + y, -q + tief if nr == 0 else -q + 0.018 + y if nr == 1 else q - tief], -1)
            b.flaeche(axt, 1, 1, fein=(200, 46), nur='hoch')
