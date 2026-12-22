# Einrichtung, die es an mehreren Orten gibt: Schranktüren, Herd, Spüle, Lampen, Kisten, Gemüse, Kupfer. Sie steht fest in den gebackenen Räumen:
# raum/*.js setzen sie mit b.modell('moebel/tuer', { ton: 0x2f6b4b }). Rückseite an der Wand (z = 0), die Schauseite zeigt nach +z.
# Was mit farbton=1 gebaut ist, färbt der Raum ein (ton): Dieselbe Tür passt in die grüne und in die blaue Küche.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from zier import kurve, bogen, ente as wappen, niete, schraube, schrift, P2

SAMMLUNG = S = Sammlung('moebel')
HELL = 0xe2e2e2      # Lack, den der Raum einfärbt: nicht ganz weiss, damit abgegriffene Kanten heller sein können


# ---------- Bauteile ----------
class vorne:
    """with vorne(b, y, z, x): … Danach liegt alles in einer Front: x bleibt, +y schaut nach vorne, −z nach oben."""

    def __init__(self, b, y=0.0, z=0.0, x=0.0):
        self.b, self.o = b, (x, y, z)

    def __enter__(self):
        self.l = self.b.lage(); self.l.__enter__()
        self.b.schieb(*self.o).drehX(P2)
        return self.b

    def __exit__(self, *a):
        self.l.__exit__(*a)


def knopf(b, r=0.018, seg=8):
    """Ein gedrechselter Messingknopf im Ursprung, schaut nach +y."""
    b.mit('messing', rau=0.16, alt=0.25)
    b.dreh([(r * 0.5, 0, 's'), (r * 0.42, r * 0.55, 'g'), (r * 0.98, r * 1.15, 'g'), (r * 0.8, r * 1.75, 'g'), (0, r * 1.98)], seg)
    b.dreh([(r * 1.12, 0, 's'), (r * 1.06, r * 0.14, 'g'), (r * 0.5, r * 0.2, 's')], 32, nur='hoch')


def muschel(b, breit=0.045, hoch=0.03, tief=0.024):
    """Muschelgriff aus Messing: greift man von unten (+z der Front)."""
    b.mit('messing', rau=0.18, alt=0.35)
    b.flaeche(lambda u, v: np.stack([breit * np.cos(u * math.pi), tief * np.sin(u * math.pi) * np.sin(v * P2), -hoch * np.sin(u * math.pi) * np.cos(v * P2) + hoch * 0.4], -1), 6, 2, fein=(40, 16))
    b.kasten(-breit * 1.12, 0, -hoch * 0.72, breit * 1.12, 0.0016, hoch * 0.5, 0.0008, nur='hoch')
    for s in (-1, 1):
        with b.bei(s * breit * 1.0, 0.0014, hoch * 0.3):
            schraube(b, 0.0032, 0.5 * s)


def stange(b, lang, ab, r=0.012, seg=8, fuss=0.07):
    """Griffstange: Sie steht um «ab» vor der Front (Ursprung: Mitte, schaut nach +y), zwei Halter."""
    b.mit('messing', rau=0.15, alt=0.2)
    h = lang / 2
    b.rohr([(-h, ab, 0), (-h + 0.006, ab, 0), (-h + 0.02, ab, 0), (-h + 0.026, ab, 0), (h - 0.026, ab, 0), (h - 0.02, ab, 0), (h - 0.006, ab, 0), (h, ab, 0)], [r * 0.7, r * 1.45, r * 1.45, r, r, r * 1.45, r * 1.45, r * 0.7], seg)
    for s in (-1, 1):
        with b.bei(s * (h - fuss), 0, 0):
            b.dreh([(r * 1.5, 0, 's'), (r * 1.4, 0.004, 'g'), (r * 0.75, 0.01, 'g'), (r * 0.75, ab, 's')], 6)


def front(b, bx, by, dick=0.024, gold=True, rahmen=0.056):
    """Eine lackierte Front (Tür, Lade) um den Ursprung, schaut nach +y: Rahmen, goldene Perlleiste, Füllung. Im Spiel nur eine Platte mit gebrochener Kante."""
    b.mit('lack', farbe=HELL, farbton=1, abrieb=0.3, rau=0.22)
    u, r = Rechteck(bx, by), rahmen
    b.zug([(0, 0), (0, dick - 0.004, 'v'), (-0.004, dick, 'n'), ('zu', dick)], u, nur='spiel')
    b.zug([(0, 0), (0, dick - 0.004, 'v'), (-0.004, dick, 'n'), (-r, dick, 's'), (-r - 0.004, dick - 0.0075, 'g'), (-r - 0.01, dick - 0.0095, 's'), (-r - 0.02, dick - 0.0095, 's'), (-r - 0.042, dick - 0.002, 's'), ('zu', dick - 0.002)], u, nur='hoch')
    if gold:
        b.mit('messing', rau=0.18, alt=0.25)
        b.zug([(-r + 0.002, dick - 0.001, 's'), (-r - 0.0015, dick + 0.0026, 'g'), (-r - 0.005, dick - 0.0005, 's')], u, nur='hoch')
        b.zug([(-r - 0.055, dick - 0.0025, 's'), (-r - 0.0565, dick - 0.0008, 'g'), (-r - 0.058, dick - 0.0025, 's')], u, nur='hoch')


def landfront(b, bx, by, bretter=4, dick=0.024, rahmen=0.058):
    """Eine gestrichene Front vom Schreiner: Rahmen mit stumpfen Stössen, dazwischen Bretter mit Fuge."""
    b.mit('gestrichen', farbe=HELL, farbton=1, maser='y')
    if not b.hoch:
        b.zug([(0, 0), (0, dick - 0.004, 'v'), (-0.004, dick, 'n'), ('zu', dick)], Rechteck(bx, by))
        return
    r = rahmen
    for s in (-1, 1):
        b.kasten(min(s * bx, s * (bx - r)), 0, -by, max(s * bx, s * (bx - r)), dick, by, 0.003)
    ix, iz = bx - r, by - r
    for i in range(max(1, bretter)):
        w = 2 * ix / max(1, bretter)
        b.kasten(-ix + i * w + 0.0004, 0, -iz - 0.004, -ix + (i + 1) * w - 0.0004, dick - 0.0085, iz + 0.004, 0.0035)
    b.mit('gestrichen', farbe=HELL, farbton=1, maser='x')
    for s in (-1, 1):
        b.kasten(-ix, 0, min(s * by, s * (by - r)), ix, dick, max(s * by, s * (by - r)), 0.003)


def baender(b, bx, by, dick=0.024):
    """Zwei Scharniere an der linken Kante, nur im Relief."""
    b.mit('messing', rau=0.22, alt=0.5)
    for s in (-1, 1):
        b.rohr([(-bx + 0.004, dick - 0.001, s * by * 0.68 - 0.022), (-bx + 0.004, dick - 0.001, s * by * 0.68 + 0.022)], 0.0045, 12, nur='hoch')


# ---------- Schränke ----------
@S.modell(kachel=320, aus=0.008, offen=0.55)
def tuer(b):
    """Schranktür mit Goldleiste: 0.6 breit, 0.52 hoch, unten bei y = 0, 24 mm dick. Der Knauf sitzt rechts."""
    with vorne(b, 0.26):
        front(b, 0.3, 0.26); baender(b, 0.3, 0.26)
        with b.bei(0.272, 0.024, -0.12):
            knopf(b, 0.0185)


@S.modell(kachel=224, aus=0.008, offen=0.55)
def lade(b):
    """Schublade mit Goldleiste und Muschelgriff: 0.6 breit, 0.25 hoch."""
    with vorne(b, 0.125):
        front(b, 0.3, 0.125, rahmen=0.034)
        with b.bei(0, 0.0225, 0):
            muschel(b)


@S.modell(kachel=288, aus=0.006, offen=0.55)
def tuerstahl(b):
    """Schranktür einer Grossküche: gebürsteter Stahl, oben eine Griffleiste. 0.6 breit, 0.52 hoch."""
    with vorne(b, 0.26):
        b.mit('stahl', strich='x', rau=0.27, alt=0.5, farbe=0xb2aea8, fleck=0.8)
        u = Rechteck(0.3, 0.26)
        b.zug([(0, 0), (0, 0.02, 'v'), (-0.004, 0.024, 'n'), ('zu', 0.024)], u)
        b.zug([(-0.026, 0.0238, 's'), (-0.028, 0.0256, 'g'), (-0.031, 0.0256, 'g'), (-0.033, 0.0238, 's')], u, nur='hoch')
        b.kasten(-0.2, 0.022, -0.236, 0.2, 0.04, -0.212, 0.004)
        b.mit('farbe', farbe=0x3a3836, rau=0.7).kasten(-0.196, 0.0238, -0.2125, 0.196, 0.0246, -0.206, 0, nur='hoch')
        for x in (-0.276, 0.276):
            for z in (-0.236, 0.236):
                with b.bei(x, 0.0238, z):
                    schraube(b, 0.0048, x + z, ('stahl', dict(rau=0.25)))


# ---------- Spüle ----------
@S.modell(kachel=320, aus=0.006, offen=0.3)
def spuelbecken(b):
    """Der Schüttstein: x ±0.46, von z = 0.1 bis 0.84, Unterkante bei y = 0.46, Rand bei 0.75, Boden bei 0.54."""
    b.mit('porzellan', rau=0.09)
    b.zug([Wechsel(wichtig=0.35), (-0.03, 0.46, 's'), Wechsel(wichtig=1.0), (-0.004, 0.4605, 'g'), (0, 0.472, 'n'), (0, 0.74, 'v'), Wechsel(art='flach'), (-0.01, 0.75, 'g'), (-0.05, 0.75, 'g'), Wechsel(art='wand'), (-0.06, 0.741, 'n'), (-0.075, 0.566, 'v'), Wechsel(art='flach'), (-0.1, 0.543, 'n'), ('zu', 0.54)], Rechteck(0.46, 0.37, 0.035, 2, 0, 0.47))
    if b.hoch:
        for i in range(17):      # gerillte Schürze
            x = -0.4 + i * 0.05
            if abs(x) > 0.13:
                b.rohr([(x, 0.51, 0.8385), (x, 0.7, 0.8385)], 0.0042, 14, nur='hoch')
        b.mit('messing', rau=0.16)
        with b.bei(0.012, 0.6, 0.8395):
            b.mass(0.26, 0.26, 0.016)
            wappen(b)
        with b.bei(0, 0, 0.47):
            b.mit('messing', rau=0.2, alt=0.6)
            b.dreh([(0, 0.5405), (0.036, 0.5405, 's'), (0.036, 0.543, 'g'), (0.027, 0.5434, 's'), (0.0255, 0.5415, 's'), (0, 0.5415)], 40, nur='hoch')
            b.mit('farbe', farbe=0x1a1614, rau=0.9)
            for i in range(6):
                with b.bei(0.0155 * math.cos(i / 6 * TAU), 0.5414, 0.0155 * math.sin(i / 6 * TAU)):
                    b.dreh([(0, 0), (0.0045, 0, 's'), (0.0045, 0.0004, 's'), (0, 0.0004)], 14, nur='hoch')


@S.modell(kachel=224, aus=0.005, offen=0.1)
def hahn(b):
    """Der Wasserhahn: steht auf y = 0, der Auslauf endet bei y = 0.32, 24 cm weiter vorne."""
    b.mit('messing', rau=0.13, alt=0.2)
    b.dreh([(0.036, 0, 's'), (0.035, 0.007, 'g'), (0.022, 0.016, 'g'), (0.0195, 0.052, 'g'), (0.0255, 0.06, 'g'), (0.0255, 0.07, 'g'), (0.017, 0.08, 's')], 10)
    b.rohr(bogen([(0, 0.075, 0), (0, 0.27, 0), (0, 0.375, 0.055), (0, 0.402, 0.125), (0, 0.375, 0.198), (0, 0.318, 0.24)], 9), [0.0165] * 8 + [0.0165, 0.0195], 8, zu='ende')
    b.dreh([(0.0165, 0.262, 's'), (0.0215, 0.267, 'g'), (0.0215, 0.273, 'g'), (0.0165, 0.278, 's')], 32, nur='hoch')
    b.rohr([(-0.14, 0.036, 0), (0.14, 0.036, 0)], 0.011, 6, zu='keins')
    for s in (-1, 1):
        with b.bei(s * 0.14, 0, 0):
            b.mit('messing', rau=0.13, alt=0.2)
            b.dreh([(0.03, 0, 's'), (0.028, 0.006, 'g'), (0.017, 0.012, 'g'), (0.0165, 0.052, 'g'), (0.021, 0.058, 's'), (0.012, 0.064, 's'), (0.0115, 0.084, 's')], 8)
            with b.lage():
                b.drehY(0.5 + s * 0.35)
                for q in (0, 1):
                    b.rohr([(-0.046, 0.082, 0), (-0.04, 0.082, 0), (0.04, 0.082, 0), (0.046, 0.082, 0)], [0.006, 0.0092, 0.0092, 0.006], 5)
                    b.drehY(P2)
            b.mit('porzellan', rau=0.08)
            b.dreh([(0.0125, 0.084, 's'), (0.0125, 0.093, 'g'), (0.008, 0.0965, 'g'), (0, 0.0972)], 8)
            b.mit('farbe', farbe=0x2a5a9a if s > 0 else 0xb3261e, rau=0.4)
            b.dreh([(0.0052, 0.0966, 's'), (0.0052, 0.0976, 's'), (0.0034, 0.0976, 's'), (0.0034, 0.0966, 's')], 24, nur='hoch')


# ---------- Herd ----------
@S.modell(kachel=288, aus=0.004, offen=0.35)
def rost(b):
    """Ein Kochfeld: Rost aus Gusseisen (0.76 × 0.66, 45 mm hoch) mit vier Fingern über dem Brenner. Liegt auf y = 0."""
    b.mit('gusseisen', blank=0.55)
    b.zug([(0, 0, 's'), (0, 0.04, 'v'), (-0.005, 0.045, 'n'), (-0.031, 0.045, 'v'), (-0.036, 0.04, 'n'), (-0.036, 0, 's')], Rechteck(0.378, 0.328, 0.02, 1))
    for i in range(4):
        with b.lage():
            b.drehY(i * P2 + math.atan2(0.31, 0.36) * (1 if i % 2 == 0 else 1) + (0 if i % 2 == 0 else P2 - 2 * math.atan2(0.31, 0.36)))
            b.kasten(0.115, 0.006, -0.013, 0.455, 0.045, 0.013, 0.005, ohne='u')
    b.mit('gusseisen', farbe=0x2a2523, blank=0.2)
    b.dreh([(0.108, 0, 's'), (0.106, 0.012, 'g'), (0.082, 0.014, 's'), (0.08, 0.025, 'g'), (0.07, 0.03, 'g'), (0, 0.031)], 12)
    b.mit('messing', rau=0.3, alt=0.7)
    b.dreh([(0.079, 0.0135, 's'), (0.0815, 0.0145, 's'), (0.0815, 0.0225, 's'), (0.079, 0.0235, 's')], 64, nur='hoch')
    if b.hoch:
        b.mit('farbe', farbe=0x120e0c, rau=0.9)
        for i in range(36):
            with b.lage():
                b.drehY(i / 36 * TAU).kasten(0.08, 0.0165, -0.0022, 0.0822, 0.0212, 0.0022, 0, nur='hoch')


@S.modell(kachel=96, aus=0.003, offen=0.5)
def drehknopf(b):
    """Herdknopf aus Messing mit schwarzer Marke, Halbmesser 36 mm. Sitzt bei z = 0 auf der Front und schaut nach +z."""
    with vorne(b):
        r = 0.036
        b.mit('messing', rau=0.17, alt=0.3)
        b.dreh([(r, 0, 's'), (r, 0.006, 'g'), (r * 0.8, 0.011, 'g'), (r * 0.72, 0.013, 's'), (r * 0.66, 0.031, 'g'), (r * 0.56, 0.035, 'g'), (0, 0.036)], 12)
        if b.hoch:
            for i in range(20):
                with b.lage():
                    b.drehY(i / 20 * TAU).schieb(r * 0.69, 0.0225, 0).mass(0.35, 2.6, 1)
                    b.kugel(0.0031, 10, 6, nur='hoch')
        b.mit('lack', farbe='schwarz', abrieb=0)
        b.kasten(-0.0022, 0.0352, -r * 0.58, 0.0022, 0.0368, -r * 0.12, 0.0005, nur='hoch')


@S.modell(kachel=48, aus=0.003, offen=0.5)
def ziernagel(b):
    """Zierknopf aus Messing (Halbmesser 34 mm), schaut nach +z."""
    with vorne(b):
        b.mit('messing', rau=0.17, alt=0.3)
        b.dreh([(0.034, 0, 's'), (0.0325, 0.006, 'g'), (0.021, 0.019, 'g'), (0, 0.0235)], 10)


@S.modell(kachel=320, aus=0.007, offen=0.55)
def ofentuer(b):
    """Backofentür: 0.92 breit, 0.35 hoch, unten bei y = 0. Lack nach Wunsch, Rahmen und Griffstange aus Messing (sie steht 4.5 cm vor)."""
    with vorne(b, 0.175):
        b.mit('lack', farbe=HELL, farbton=1, abrieb=0.25, rau=0.18)
        u = Rechteck(0.46, 0.175, 0.012, 1)
        b.zug([(0, 0), (0, 0.02, 'v'), (-0.005, 0.025, 'n'), ('zu', 0.025)], u)
        b.mit('messing', rau=0.17, alt=0.25)
        b.zug([(-0.043, 0.0245, 's'), (-0.045, 0.0305, 'g'), (-0.052, 0.0325, 'g'), (-0.059, 0.0305, 'g'), (-0.061, 0.0245, 's')], Rechteck(0.46, 0.175, 0.012, 4), nur='hoch')
        for x in (-1, 1):
            for z in (-1, 1):
                with b.bei(x * 0.408, 0.0325, z * 0.123):
                    niete(b, 0.0085, 0.6)
        with b.bei(0, 0.0246, 0.018):
            b.mass(1, 1, 1).drehX(-P2).mass(0.17, 0.17, 0.014)
            wappen(b)
        with b.bei(0, 0.024, -0.142):
            stange(b, 0.78, 0.042, 0.0125)


@S.modell(kachel=448, aus=0.01, offen=0.12)
def kuehlschrank(b):
    """Der alte Kühlschrank: x ±0.52, z von −0.45 bis 0.5, 1.72 hoch, runde Ecken, zwei Türen, Griffe rechts von der Mitte. Lack nach Wunsch."""
    b.mit('lack', farbe=HELL, farbton=1, abrieb=0.2, rau=0.14)
    b.zug([(0, 0.07, 's'), (0, 1.62, 'v'), Wechsel(art='flach', wichtig=1.3), (-0.022, 1.686, 'g'), (-0.075, 1.72, 'n'), ('zu', 1.722)], Rechteck(0.52, 0.45, 0.09, 3), wichtig=0.5)
    for (y0, y1) in ((0.13, 1.115), (1.145, 1.665)):
        with vorne(b, (y0 + y1) / 2, 0.435):
            b.mit('lack', farbe=HELL, farbton=1, abrieb=0.2, rau=0.14)
            b.zug([(0, 0, 's'), (0, 0.03, 'n'), (-0.014, 0.05, 'g'), (-0.045, 0.0585, 'g'), ('zu', 0.062)], Rechteck(0.5, (y1 - y0) / 2, 0.075, 3), wichtig=1.25, art='flach')
            b.mit('gummi')
            b.zug([(0.001, 0.0135, 's'), (0.0022, 0.0145, 's'), (0.0022, 0.0195, 's'), (0.001, 0.0205, 's')], Rechteck(0.5, (y1 - y0) / 2, 0.075, 10), nur='hoch')
    b.mit('messing', rau=0.15, alt=0.2)
    b.zug([(0, 0, 's'), (0.004, 0.012, 'g'), (0.004, 0.056, 'g'), (-0.004, 0.066, 's')], Rechteck(0.52, 0.462, 0.08, 2, 0, 0.004), wichtig=0.6)
    for y in (0.95, 1.29):
        b.rohr(bogen([(0.36, y, 0.485), (0.355, y, 0.535), (0.3, y, 0.555), (0.1, y, 0.555), (0.045, y, 0.535), (0.04, y, 0.485)], 9), [0.022, 0.018, 0.0165, 0.0165, 0.0185, 0.0185, 0.0165, 0.0165, 0.018, 0.022], 7, zu='keins')
    if b.hoch:
        for (y0, y1) in ((0.13, 1.115), (1.145, 1.665)):      # Zierleiste rund um jede Tür
            with vorne(b, (y0 + y1) / 2, 0.435):
                b.zug([(-0.058, 0.0585, 's'), (-0.0595, 0.0625, 'g'), (-0.063, 0.0625, 'g'), (-0.0645, 0.0588, 's')], Rechteck(0.5, (y1 - y0) / 2, 0.075, 12), nur='hoch')
        with b.bei(-0.24, 1.43, 0.496):
            b.mass(0.3, 0.3, 0.075)
            wappen(b)


# ---------- Lampen ----------
@S.modell(kachel=288, aus=0.004, offen=0.03)
def haengelampe(b):
    """Emaillampe: Schirm mit Halbmesser 0.4, von y = −0.215 bis zum Messingkopf bei 0.14. Aussen färbt der Raum, innen ist sie weiss. Die Birne setzt der Raum hinein."""
    b.mit('email', farbe=0xffe9c4, verlauf=(0xd9a066, 0.12, 0.4), rau=0.2, abrieb=0.0)      # Die Birne macht daraus Weiss in der Mitte und Honig am Rand
    b.dreh([Grob(2), Wechsel(wichtig=0.5), (0, -0.012), (0.055, -0.016, 'g'), (0.19, -0.034, 'g'), Grob(1), (0.3, -0.078, 'g'), (0.366, -0.14, 'g'), (0.389, -0.205, 's'),
            Wechsel('messing', rau=0.18), (0.392, -0.213, 'g'), (0.405, -0.211, 'g'), (0.406, -0.196, 'g'), (0.396, -0.188, 's'),
            Wechsel('email', farbe=HELL, rau=0.12, abrieb=0.12, farbton=1), (0.374, -0.13, 'g'), (0.308, -0.064, 'g'), (0.2, -0.018, 'g'), Grob(2), (0.1, 0.002, 'g'), (0.058, 0.01, 's'),
            Wechsel('messing', rau=0.16, alt=0.35), (0.066, 0.013, 's'), (0.066, 0.034, 'g'), (0.042, 0.056, 'g'), (0.03, 0.1, 'g'), (0.036, 0.108, 's'), (0.014, 0.135, 'g'), (0, 0.137)], 20)
    b.mit('messing', rau=0.2, alt=0.5)
    for i in range(6 if b.hoch else 0):
        with b.lage():
            b.drehY(i / 6 * TAU).schieb(0.083, 0.0055, 0)
            niete(b, 0.0055, 0.7)


@S.modell(kachel=192, aus=0.005, offen=0.5)
def leuchter(b):
    """Wandleuchter: Messingschild, drei Arme mit Kerzen. Der Ursprung liegt an der Wand, die Dochte bei y = 0.17 und 0.25. Die Flammen setzt der Raum."""
    b.mit('messing', rau=0.17, alt=0.4)
    with vorne(b, -0.06):
        b.zug([(0, 0, 's'), (0, 0.007, 'g'), (-0.007, 0.0115, 'g'), (-0.014, 0.0085, 'n'), ('zu', 0.0085)], Rechteck(0.034, 0.16, 0.032, 2))
        b.dreh([(0.0245, 0.0085, 's'), (0.024, 0.016, 'g'), (0.014, 0.0235, 'g'), (0, 0.025)], 8)
    for x, y in ((-0.16, 0.02), (0, 0.1), (0.16, 0.02)):
        b.mit('messing', rau=0.17, alt=0.4)
        b.rohr(bogen([(0, -0.07, 0.015), (x * 0.45, -0.135, 0.07), (x * 0.95, -0.075, 0.118), (x, y, 0.12)], 5), [0.0125, 0.0105, 0.0095, 0.0095, 0.0095, 0.011], 5, zu='keins')
        with b.bei(x, y, 0.12):
            b.dreh([(0.008, -0.006, 's'), (0.03, 0.002, 'g'), (0.041, 0.013, 'g'), (0.037, 0.016, 'g'), (0.024, 0.0075, 's'), (0.0235, 0.026, 'g'), (0.019, 0.026, 's')], 8)
            b.mit('creme', farbe=0xf8ecd2)
            b.dreh([(0.0175, 0.02, 's'), (0.0172, 0.128, 'g'), (0.0185, 0.142, 'g'), (0.012, 0.147, 'g'), (0, 0.142)], 7)
            if b.hoch:      # Wachsnasen
                for i, l in enumerate((0.05, 0.03, 0.062)):
                    w = i * 2.2 + x * 9
                    b.rohr([(0.0172 * math.cos(w), 0.143, 0.0172 * math.sin(w)), (0.0178 * math.cos(w), 0.143 - l * 0.6, 0.0178 * math.sin(w)), (0.0178 * math.cos(w), 0.143 - l, 0.0178 * math.sin(w))], [0.0035, 0.0028, 0.0042], 10, nur='hoch')
                b.mit('farbe', farbe=0x2a1c14, rau=0.9).rohr([(0, 0.14, 0), (0.001, 0.152, 0)], 0.0016, 8, nur='hoch')


@S.modell(kachel=80, aus=0.003, offen=0.02)
def kerze(b):
    """Kerze auf einem Messingteller, 15.5 cm hoch. Die Flamme setzt der Raum."""
    b.mit('messing', rau=0.17, alt=0.3)
    b.dreh([(0, 0), (0.036, 0, 's'), (0.043, 0.012, 'g'), (0.039, 0.016, 'g'), (0.022, 0.007, 's'), (0.0215, 0.022, 's'), (0.0175, 0.022, 's')], 9)
    b.mit('creme', farbe=0xf8ecd2)
    b.dreh([(0.0178, 0.012, 's'), (0.0175, 0.138, 'g'), (0.0188, 0.15, 'g'), (0.012, 0.156, 'g'), (0, 0.151)], 7)
    if b.hoch:
        for i, l in enumerate((0.04, 0.07, 0.028, 0.055)):
            w = i * 1.7
            b.rohr([(0.0174 * math.cos(w), 0.152, 0.0174 * math.sin(w)), (0.018 * math.cos(w), 0.152 - l, 0.018 * math.sin(w))], [0.0032, 0.0042], 10, nur='hoch')


# ---------- Kupfer, Glas, Tuch ----------
@S.modell(kachel=256, aus=0.004, offen=0.5)
def haengepfanne(b):
    """Kupferpfanne an der Wand: hängt am Haken im Ursprung, der Boden schaut nach vorne. Halbmesser 0.2, die Mitte bei y = −0.5."""
    b.mit('messing', rau=0.25, alt=0.4)
    b.rohr([(0, 0.022, 0), (0, 0.002, 0.012), (0, -0.026, 0.03), (0, -0.022, 0.05), (0, -0.004, 0.056)], [0.009, 0.0075, 0.0072, 0.007, 0.006], 5)
    b.mit('gusseisen', blank=0.5)
    b.rohr([(0, -0.014, 0.034), (0, -0.04, 0.034), (0, -0.16, 0.026), (0, -0.265, 0.03), (0, -0.312, 0.046)], [0.0125, 0.018, 0.0125, 0.015, 0.021], 6, breit=1.2, zu='beide')
    b.mit('farbe', farbe=0x120e0c, rau=0.9)
    with vorne(b, -0.034, 0.0505):
        b.dreh([(0, 0), (0.0085, 0, 's'), (0.0085, 0.0006, 's'), (0, 0.0006)], 20, nur='hoch')
    with vorne(b, -0.5, 0.004):
        b.mit('stahl', farbe='kupfer', strich='rund', um=('z', 0, -0.5), rau=0.24, alt=0.1, faecher=1.0)      # auf der Drehbank poliert
        b.dreh([(0.196, 0.003, 's'), (0.205, 0.0, 'g'), (0.207, 0.006, 'g'), (0.2, 0.0125, 'g'), (0.19, 0.045, 'g'), (0.176, 0.058, 'g'), Wechsel(wichtig=1.1), (0.16, 0.06, 'n'), Grob(2), (0, 0.061)], 20)
        for r in (0.05, 0.1, 0.15):
            b.dreh([(r - 0.0012, 0.0598, 's'), (r, 0.0616, 'g'), (r + 0.0012, 0.0598, 's')][::-1], 96, nur='hoch')
    b.mit('messing', rau=0.2, alt=0.3)
    for x in (-0.011, 0.011):
        with b.lage():
            b.schieb(x, -0.304, 0.067).drehX(P2)
            niete(b, 0.0055, 0.6)


@S.modell(kachel=256, aus=0.004, offen=0.02)
def kupfertopf(b):
    """Kupfertopf mit Deckel: Halbmesser 0.17, Rand bei y = 0.17, der Deckelknauf endet bei 0.265. Der Raum streckt ihn, wie er ihn braucht."""
    b.mit('kupfer', hammer=0.0003)
    b.dreh([Wechsel(wichtig=0.2), (0, 0), (0.156, 0, 's'), Wechsel(wichtig=1), (0.168, 0.014, 'g'), (0.17, 0.03, 'n'), (0.17, 0.155, 'g'), Wechsel('messing', rau=0.18), (0.1705, 0.162, 's'), (0.1785, 0.166, 'g'), (0.1785, 0.174, 'g'), (0.171, 0.178, 's'),
            Wechsel('kupfer', hammer=0.00015), (0.165, 0.185, 'g'), (0.115, 0.205, 'g'), Grob(2), (0.05, 0.217, 'g'), (0.02, 0.219, 's')], 20)
    b.mit('messing', rau=0.16, alt=0.25)
    b.dreh([(0.021, 0.2185, 's'), (0.011, 0.226, 'g'), (0.0115, 0.234, 'g'), (0.0255, 0.244, 'g'), (0.0255, 0.254, 'g'), (0.013, 0.264, 'g'), (0, 0.266)], 8)
    for s in (-1, 1):
        b.rohr([(s * 0.166, 0.137, 0.052), (s * 0.206, 0.142, 0.05), (s * 0.224, 0.143, 0.03), (s * 0.224, 0.143, -0.03), (s * 0.206, 0.142, -0.05), (s * 0.166, 0.137, -0.052)], [0.011, 0.0105, 0.01, 0.01, 0.0105, 0.011], 6, zu='keins')
        for z in (-0.052, 0.052):
            with b.lage():
                b.drehY(math.atan2(-z, s * 0.162)).schieb(0.1695, 0.137, 0).drehZ(-P2)
                b.dreh([(0.018, -0.001, 's'), (0.018, 0.0024, 'g'), (0.011, 0.0034, 's')], 24, nur='hoch')


@S.modell(kachel=192, aus=0.012, offen=0.05)
def vase(b):
    """Pokalvase aus Messing: 0.34 hoch, oben Halbmesser 0.168. Oben offen, dunkel."""
    b.mit('messing', rau=0.15, alt=0.45)
    b.dreh([Wechsel(wichtig=0.2), (0, 0), Wechsel(wichtig=1), (0.105, 0, 's'), (0.112, 0.014, 'g'), (0.104, 0.03, 's'), (0.06, 0.052, 'g'), (0.046, 0.074, 'g'), (0.056, 0.092, 's'), (0.056, 0.1, 's'), (0.078, 0.122, 'g'), (0.144, 0.2, 'g'), (0.152, 0.25, 'g'), (0.136, 0.302, 'g'),
            (0.148, 0.33, 'g'), (0.168, 0.34, 'g'), (0.158, 0.341, 's'), Wechsel('farbe', farbe=0x3a2616, rau=0.9, wichtig=0.3), Grob(2), (0.13, 0.31, 'g'), (0, 0.306)], 16)
    if b.hoch:
        b.mit('messing', rau=0.13, alt=0.5)
        for i in range(24):      # Godronen am Bauch
            with b.lage():
                b.drehY(i / 24 * TAU)
                b.rohr([(0.082, 0.126, 0), (0.118, 0.164, 0), (0.1445, 0.2, 0)], [0.005, 0.0085, 0.004], 12, nur='hoch')
        for i in range(48):
            with b.lage():
                b.drehY(i / 48 * TAU).schieb(0.1375, 0.302, 0)
                b.kugel(0.0052, 10, 6, nur='hoch')


@S.modell(kachel=160, aus=0.005, offen=0.02)
def flasche(b):
    """Eine Flasche fürs Regal: 0.32 hoch, Halbmesser 0.041. Das Glas färbt der Raum, Etikett und Kapsel sind fest."""
    b.mit('glas', farbe=0xe8e8e8, farbton=1)
    b.dreh([Wechsel(wichtig=0.2), (0, 0), Wechsel(wichtig=0.8), (0.037, 0, 's'), (0.041, 0.008, 'n'), Wechsel(wichtig=0.8), (0.041, 0.05, 'g'), Wechsel('papier', farbe=0xf1e4c6), (0.0413, 0.05, 'v'), (0.0413, 0.138, 'v'), Wechsel('glas', farbe=0xe8e8e8, farbton=1), (0.041, 0.165, 'n'),
            (0.034, 0.198, 'g'), (0.0165, 0.236, 'g'), Wechsel('lack', farbe=0x8e1a20, abrieb=0), (0.0155, 0.262, 'g'), (0.0155, 0.29, 'g'), (0.0178, 0.293, 's'), (0.0178, 0.306, 's'), (0.0155, 0.309, 's'), (0.0152, 0.32, 's'), (0, 0.32)], 10)
    if b.hoch:
        b.mit('lack', farbe=0x8a5a20, abrieb=0)
        for y in (0.058, 0.13):
            b.dreh([(0.0412, y, 's'), (0.0416, y, 's'), (0.0416, y + 0.0022, 's'), (0.0412, y + 0.0022, 's')], 48, nur='hoch')
        for k in (0, math.pi):
            with b.lage():
                b.drehY(k).schieb(0, 0.096, 0)
                b.mit('messing', rau=0.2)
                with b.bei(0, 0.004, 0.0411):
                    wappen(b, breit=0.038, dick=0.011, rund=0.0411)


@S.modell(kachel=160, aus=0.006, offen=0.5)
def geschirrtuch(b):
    """Geschirrtuch über einer Stange: 0.25 breit, hängt von y = 0 bis −0.31, vor der Wand. Unten drei rote Streifen."""
    def tuch(u, v):
        s = v * 0.31
        falte = np.sin(u * TAU * 1.5 + 0.6) * 0.6 + np.sin(u * TAU * 3.2) * 0.25
        x = (u - 0.5) * 0.25 * (1 - 0.1 * np.sin(np.clip(v * 1.2, 0, 1) * math.pi) * 0.6)
        return np.stack([x, -s - 0.004 * np.sin(u * 7), 0.034 + 0.011 * falte * np.clip(v * 2.2, 0, 1) - 0.012 * v], -1)
    b.mit('tuch', farbe=0xf4ecdc)
    b.flaeche(tuch, [0, 0.16, 0.34, 0.5, 0.66, 0.84, 1], [0, 0.4, 1], fein=(60, 40), wende=True)
    b.rohr([(-0.125, 0.0, 0.026), (0.125, 0.0, 0.026)], 0.0105, 5, zu='keins', wichtig=0.6)
    b.mit('tuch', farbe=0xb3262d)
    for a, e in ((0.72, 0.755), (0.775, 0.785), (0.805, 0.84)):
        b.flaeche(lambda u, v, a=a, e=e: tuch(u, a + (e - a) * v) + np.array([0, 0, 0.0007]), 1, 1, fein=(60, 4), nur='hoch', wende=True)


@S.modell(kachel=96, aus=0.003, offen=0.5)
def konsole(b):
    """Regalträger aus Messing: Wandplatte und ein geschwungener Arm. Das Brett liegt bei y = 0, er reicht 0.31 nach vorne und 0.26 nach unten."""
    b.mit('messing', rau=0.18, alt=0.4)
    with vorne(b, -0.14):
        b.zug([(0, 0, 's'), (0, 0.005, 'g'), (-0.005, 0.0085, 'n'), ('zu', 0.0085)], Rechteck(0.017, 0.125, 0.016, 1))
    b.rohr(bogen([(0, -0.245, 0.007), (0, -0.2, 0.07), (0, -0.11, 0.18), (0, -0.03, 0.255), (0, -0.008, 0.31)], 6), [0.0125, 0.0125, 0.0115, 0.011, 0.0105, 0.01, 0.0085], 6, zu='ende')
    b.kasten(-0.012, -0.012, 0.008, 0.012, 0, 0.3, 0.002, ohne='o', wichtig=0.6)
    if b.hoch:
        for y in (-0.045, -0.235):
            with b.lage():
                b.schieb(0, y, 0.0082).drehX(P2)
                schraube(b, 0.0055, 0.7)


@S.modell(kachel=224, aus=0.004, offen=0.5)
def uhr(b):
    """Wanduhr mit Messingring, Halbmesser 0.25. Um sieben geht die Tür auf: Dort stehen die Zeiger."""
    with vorne(b):
        b.mit('messing', rau=0.16, alt=0.35)
        b.dreh([(0.25, 0, 's'), (0.252, 0.016, 'g'), (0.238, 0.04, 'g'), (0.216, 0.042, 'g'), (0.206, 0.026, 's'), Wechsel('email', farbe=0xf7efdd, abrieb=0), Grob(2), (0, 0.026)], 24)
    if b.hoch:
        b.mit('farbe', farbe=0x241a16, rau=0.5)
        for i in range(12):
            w = i / 12 * TAU
            with b.bei(math.sin(w) * 0.158, math.cos(w) * 0.158, 0.026):
                schrift(b, str(i or 12), 0.036, 0.0005)
        for i in range(60):
            with b.lage():
                b.drehZ(i / 60 * TAU).kasten(-0.0009 if i % 5 else -0.0022, 0.186, 0.0255, 0.0009 if i % 5 else 0.0022, 0.198, 0.0266, 0, nur='hoch')
        b.kasten(-0.006, -0.03, 0.026, 0.006, 0.165, 0.0292, 0.0008, nur='hoch')
        with b.lage():
            b.drehZ(-7 / 12 * TAU).kasten(-0.0075, -0.025, 0.0262, 0.0075, 0.112, 0.0305, 0.0008, nur='hoch')
        b.mit('messing', rau=0.16)
        with vorne(b, 0, 0.03):
            b.dreh([(0.013, 0, 's'), (0.012, 0.0035, 'g'), (0, 0.0045)], 24, nur='hoch')
        b.mit('messing', rau=0.3, alt=0.5)
        with b.bei(0.006, -0.075, 0.026):
            wappen(b, breit=0.075, dick=0.004)


# ---------- Kisten und Gemüse ----------
@S.modell(kachel=256, aus=0.0035, offen=0.35)
def kiste(b):
    """Gemüsekiste aus Latten: 0.6 breit, 0.56 tief, 0.18 hoch, oben offen. Steht auf y = 0."""
    bx, bz = 0.3, 0.28
    b.mit('holz', farbe=0xb07c44, maser='x', rau=0.7)
    b.kasten(-bx + 0.01, 0.004, -bz + 0.01, bx - 0.01, 0.018, bz - 0.01, 0.001, ohne='u', wichtig=0.5)
    b.mit('holz', farbe=0xb07c44, maser='y', rau=0.7)
    for x in (-1, 1):
        for z in (-1, 1):
            b.kasten(min(x * 0.246, x * 0.286), 0.018, min(z * 0.226, z * 0.266), max(x * 0.246, x * 0.286), 0.197, max(z * 0.226, z * 0.266), 0.002, ohne='u', wichtig=0.6)
    for lage, (y0, y1) in enumerate(((0.0, 0.082), (0.096, 0.18))):
        b.mit('holz', farbe=0xd9a463 if lage else 0xcf9a5a, maser='x', rau=0.62)
        for z in (-1, 1):
            b.kasten(-bx - 0.012, y0, min(z * bz, z * (bz + 0.014)), bx + 0.012, y1, max(z * bz, z * (bz + 0.014)), 0.002)
        b.mit('holz', farbe=0xd4a05e if lage else 0xc99455, maser='z', rau=0.62)
        for x in (-1, 1):
            b.kasten(min(x * (bx - 0.014), x * bx), y0, -bz, max(x * (bx - 0.014), x * bx), y1, bz, 0.002)
        if b.hoch:
            b.mit('stahl', rau=0.45, farbe=0x8a8580)
            for z in (-1, 1):
                for x in (-0.262, 0.262):
                    with b.lage():
                        b.schieb(x + 0.008 * lage, (y0 + y1) / 2 + 0.012 * (1 if x > 0 else -1), z * (bz + 0.0138)).drehX(P2 * z)
                        b.dreh([(0, 0), (0.0042, 0, 's'), (0.0038, 0.0009, 'g'), (0, 0.0011)], 14, nur='hoch')
            if lage:      # eingebrannt: das Haus
                b.mit('farbe', farbe=0x5a3218, rau=0.8)
                with b.bei(0, 0.138, bz + 0.0138):
                    schrift(b, 'MUNCLER', 0.026, 0.0003)


def _kugelig(f, seg, ringe):
    """Hülle aus einer Rechnung: f(Winkel, Breite −1…1) liefert Halbmesser und Höhe."""
    def g(u, v):
        w = u * TAU
        r, y = f(w, v * 2 - 1)
        return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
    return g


@S.modell(kachel=112, aus=0.006, offen=0.02)
def kartoffel(b):
    """Eine Kartoffel, 24 cm lang (Gemüse ist hier gross), die Mitte im Ursprung."""
    b.mit('schale', farbe=0xcf9f5c, zweite=0xa5723a, rau=0.68, punkte=0.65, beulen=0.004)
    with b.lage():
        b.mass(1.42, 1.0, 1.02)
        b.flaeche(_kugelig(lambda w, h: (0.0835 * np.sqrt(np.clip(1 - h * h, 0, 1)) ** 0.9 * (1 + 0.05 * np.cos(w * 2 + 0.7) + 0.035 * np.sin(w * 3 + h * 2)), 0.08 * h * (1 + 0.05 * np.cos(w + 1))), 9, 5), 9, [0, 0.14, 0.38, 0.64, 0.87, 1], fein=(48, 28), zu_u=True)


@S.modell(kachel=144, aus=0.004, offen=0.06)
def karotte(b):
    """Eine Karotte mit Kraut: Spitze bei x = −0.18, das Kraut wächst ab 0.165."""
    b.mit('schale', farbe=0xf08a2e, zweite=0xd8661a, rau=0.42, ringe=0.7, beulen=0.0018)
    b.rohr([(-0.18, -0.004, 0), (-0.11, 0.002, 0.002), (0.0, 0, 0), (0.1, 0, 0), (0.152, 0, 0), (0.17, 0, 0)], [0.005, 0.022, 0.04, 0.052, 0.05, 0.026], 8, zu='beide')
    b.mit('schale', farbe=0x4f9438, zweite=0x2f6a24, rau=0.6, streifen=0.5, achse='x')
    for i, (w, l, k) in enumerate(((0.35, 0.17, 0.1), (-0.5, 0.15, 0.4), (0.05, 0.19, 0.75), (0.75, 0.12, -0.3), (-0.95, 0.11, -0.1))):
        with b.lage():
            b.schieb(0.162, 0, 0).drehY(w).drehZ(k * 0.75)
            b.rohr([(0, 0, 0), (l * 0.35, 0, 0), (l * 0.72, 0.004, 0), (l, 0.012, 0)], [0.007, 0.0105, 0.0225, 0.003], 4, zu='keins', breit=0.45)


@S.modell(kachel=112, aus=0.004, offen=0.08)
def tomate(b):
    """Eine Tomate mit Stern, Halbmesser 8 cm, die Mitte im Ursprung."""
    b.mit('schale', farbe=0xd92a1c, zweite=0xb3160f, rau=0.13, beulen=0.0008)
    prof_r, prof_y = kurve([-1, -0.72, 0, 0.55, 0.88, 1], [0, 0.058, 0.082, 0.069, 0.036, 0.0]), kurve([-1, -0.72, 0, 0.55, 0.88, 1], [-0.066, -0.057, 0.0, 0.049, 0.066, 0.055])
    b.flaeche(_kugelig(lambda w, h: (prof_r(h) * (1 + 0.035 * np.cos(5 * w)), prof_y(h)), 10, 5), 10, [0, 0.14, 0.5, 0.775, 0.94, 1], fein=(60, 30), zu_u=True)
    b.mit('schale', farbe=0x4c9238, zweite=0x2c6420, rau=0.6)
    for i in range(5):
        with b.lage():
            b.drehY(i / 5 * TAU + 0.3)
            b.flaeche(lambda u, v: np.stack([0.004 + 0.06 * u, 0.0625 + 0.013 * np.sin(u * 3.0) - 0.006 * u + 0.003 * np.abs(v * 2 - 1), (1 - v * 2) * 0.0125 * np.sin(np.clip(0.25 + u * 0.75, 0, 1) * math.pi)], -1), [0, 0.45, 1], [0, 1], fein=(16, 8), aus=0.0021)
    b.rohr([(0, 0.055, 0), (0.002, 0.08, 0.001), (0.007, 0.094, 0.002)], [0.0075, 0.0055, 0.0065], 5, zu='ende')


@S.modell(kachel=128, aus=0.004, offen=0.02)
def gurke(b):
    """Eine Gurke entlang x, 38 cm lang."""
    b.mit('schale', farbe=0x3a7a2e, zweite=0x8cae4e, rau=0.3, streifen=0.6, achse='x', punkte=0.35, beulen=0.0016)
    b.rohr([(-0.19, 0.003, 0), (-0.176, 0.002, 0), (-0.12, -0.002, 0.003), (0, -0.005, 0.006), (0.12, -0.002, 0.003), (0.176, 0.002, 0), (0.19, 0.004, 0)], [0.014, 0.036, 0.05, 0.053, 0.05, 0.034, 0.012], 8)


@S.modell(kachel=112, aus=0.004, offen=0.04)
def zwiebel(b):
    """Eine Zwiebel, Halbmesser 7.4 cm, mit trockener Spitze und Wurzelbart."""
    b.mit('schale', farbe=0xdca552, zweite=0xa4622a, rau=0.3, streifen=0.75, achse='y', beulen=0.0008)
    b.dreh([(0, -0.064), (0.016, -0.064, 'g'), (0.056, -0.045, 'g'), (0.075, -0.004, 'g'), (0.061, 0.035, 'g'), (0.022, 0.06, 'g'), (0.0085, 0.082, 'g'), (0.011, 0.104, 'g'), (0, 0.1)], 9)
    if b.hoch:
        b.mit('farbe', farbe=0xcdb68e, rau=0.9)
        for i in range(26):
            w, r = i * 2.4, 0.003 + 0.0125 * (i / 26)
            b.rohr([(r * math.cos(w), -0.063, r * math.sin(w)), (r * 1.4 * math.cos(w + 0.3), -0.0668, r * 1.4 * math.sin(w + 0.3))], 0.0008, 6, nur='hoch')


# ---------- Das Wappen ----------
@S.modell(kachel=288, aus=0.02, offen=0.3)
def ente(b):
    """Die Ente mit Kochmütze und Lorbeer aus Messing, das Wappen des Hauses: rund 1 breit, blickt nach links, schaut nach +z. Der Raum macht sie kleiner."""
    b.mit('messing', rau=0.17, alt=0.45)

    def ei(x, y, z, r, mx=1.0, my=1.0, mz=1.0, dreh=0.0, seg=10, ringe=5, **k):
        with b.lage():
            b.schieb(x, y, z).drehZ(dreh).mass(mx, my, mz).drehX(P2)
            b.kugel(r, seg, ringe, von=-0.12, **k)
    ei(0.06, -0.1, 0, 0.25, 1, 0.62, 0.42, seg=14)
    ei(0.265, -0.03, 0, 0.13, 1, 0.45, 0.45, 0.6, seg=8, ringe=4)
    ei(0.1, -0.07, 0.08, 0.15, 1, 0.55, 0.35, 0.12, seg=12, ringe=4)
    b.rohr([(-0.03, -0.1, 0), (-0.085, -0.01, 0), (-0.12, 0.08, 0), (-0.115, 0.17, 0)], [0.13, 0.1, 0.08, 0.08], 9, zu='keins')
    ei(-0.12, 0.19, 0, 0.105, seg=12)
    ei(-0.235, 0.175, 0, 0.065, 1.35, 0.42, 0.8, seg=8, ringe=4)
    with b.lage():
        b.schieb(-0.11, 0.265, 0).drehZ(-0.08)
        b.dreh([(0.074, 0, 's'), (0.077, 0.082, 'g'), (0.1, 0.112, 'g'), (0.113, 0.15, 'g'), (0.088, 0.186, 'g'), (0, 0.2)], 10)
        if b.hoch:
            for i in range(7):
                w = i / 7 * TAU
                with b.bei(math.cos(w) * 0.066, 0.135, math.sin(w) * 0.066):
                    b.mass(1, 1.05, 1).kugel(0.047, 16, 10, nur='hoch')
    if b.hoch:
        b.mit('farbe', farbe=0x1a1210, rau=0.3)
        with b.bei(-0.155, 0.212, 0.088):
            b.kugel(0.015, 14, 8, nur='hoch')
        b.mit('messing', rau=0.17, alt=0.45)
        for i in range(4):      # Federn am Flügel
            with b.lage():
                b.schieb(0.1 + i * 0.035, -0.08 - i * 0.006, 0.128 - i * 0.009).drehZ(-0.35).mass(1, 0.5, 0.18)
                b.kugel(0.062, 18, 8, nur='hoch')
    b.mit('messing', rau=0.2, alt=0.55)
    for k in (-1, 1):
        b.rohr([(k * 0.5 * math.cos(w), 0.5 * math.sin(w) + 0.02, 0) for w in np.linspace(-1.05, 0.72, 6)], 0.011, 4, zu='keins', wichtig=0.5)
        for i in range(6):
            w = -0.85 + i * 0.3
            for a in (-0.55, 0.55):
                with b.lage():
                    b.mass(k, 1, 1).schieb(math.cos(w) * 0.5, math.sin(w) * 0.5 + 0.02, 0.004).drehZ(w + P2 + a)
                    b.flaeche(lambda u, v: np.stack([0.135 * u, (v * 2 - 1) * 0.031 * np.sin(np.clip(0.08 + u * 0.92, 0, 1) * math.pi) ** 0.8, 0.022 * np.sin(u * 2.9) - 0.012 * np.abs(v * 2 - 1) ** 1.4], -1), [0, 0.5, 1], [0, 0.5, 1], fein=(18, 12), wichtig=0.8, aus=0.0201)


# ---------- Rahmen, Füllungen, Leisten: Der Raum bringt sie auf Mass (auf: { x, y, rand } in src/gemeinsam/bau.js) ----------
def leiste(b, laeufe, lang=1.0, **k):
    """Eine Leiste entlang von x, um den Ursprung. laeufe: Linienzüge aus (z, y), von unten aussen herum nach oben. Zwei Punkte sind eine ebene Fläche, mehr eine Kehle oder ein Stab."""
    for lauf in laeufe:
        p = np.array(lauf, float)
        t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        t = t / t[-1]
        z, y = (kurve(t, p[:, 0]), kurve(t, p[:, 1])) if len(p) > 2 else ((lambda v, p=p: p[0, 0] + (p[1, 0] - p[0, 0]) * v), (lambda v, p=p: p[0, 1] + (p[1, 1] - p[0, 1]) * v))
        b.flaeche(lambda u, v, z=z, y=y: np.stack([(u - 0.5) * lang, y(v), z(v)], -1), 1, list(t), fein=(4, 10 * (len(p) - 1)), **k)
    return b


@S.modell(kachel=256, aus=0.012, offen=0.5)
def rahmen(b):
    """Türrahmen aus Messing: aussen 1 × 1 (Mitte im Ursprung), 11 cm breit, steht 6.5 cm vor und reicht 6 cm in die Öffnung hinein. rand 0.12."""
    with vorne(b):
        b.mit('messing', rau=0.2, alt=0.4)
        u = Rechteck(0.5, 0.5)
        b.zug([(0, -0.06, 's'), (0, 0.054, 'v'), (-0.009, 0.063, 'n'), (-0.101, 0.063, 'n'), (-0.11, 0.054, 'v'), (-0.11, -0.06, 's')], u, nur='spiel')
        b.zug([(0, -0.06, 's'), (0, 0.05, 's'), (-0.005, 0.061, 'g'), (-0.016, 0.0645, 'g'), (-0.028, 0.058, 's'), (-0.034, 0.053, 's'), (-0.076, 0.053, 's'), (-0.082, 0.058, 's'), (-0.093, 0.0645, 'g'), (-0.105, 0.061, 'g'), (-0.11, 0.05, 's'), (-0.11, -0.06, 's')], u, nur='hoch')


@S.modell(kachel=288, aus=0.008, offen=0.55)
def fuellung(b):
    """Lackierte Füllung mit Goldleiste, ohne Griff: 0.6 breit, 0.52 hoch, unten bei y = 0. rand 0.12."""
    with vorne(b, 0.26):
        front(b, 0.3, 0.26)


# ---------- Schwingtüren: Jede Seite ist dasselbe Modell, einmal umgedreht (src/spiel/geraete.js) ----------
def _schwing(b, breit, r, zier, blech):
    """Eine Seite eines Türflügels: Scharnier bei x = 0, von der Mitte des Blatts (z = 0) nach vorne. Das Glas setzt das Spiel ein, denn es leuchtet in der Farbe des Raums dahinter."""
    hoch, m = 2.04, breit / 2
    unten = lambda y: hoch / 2 - y      # Höhe über dem Boden → z der Front
    with vorne(b, hoch / 2, 0, m):
        b.mit('lack', farbe=HELL, farbton=1, rau=0.2, abrieb=0.25)
        b.zug([(0, 0, 's'), (0, 0.021, 'v'), (-0.004, 0.025, 'n')], Rechteck(m, hoch / 2))
        # Das Blatt ist dort geteilt, wo «auf» streckt: So wandert auf jeder Breite und Höhe auch das Bild mit dem Bullauge, den Bändern und dem Trittblech mit
        ex, ez = m - 0.004, hoch / 2 - 0.004
        rx, kx = (m - 0.1, 0.25) if breit > 0.6 else (m - 0.06, 0.165)
        teil = lambda werte, e: [(w + e) / (2 * e) for w in werte]
        b.flaeche(lambda u, v: np.stack([(u * 2 - 1) * ex, np.full(np.shape(u), 0.025), (1 - v * 2) * ez], -1), [0, *teil([-rx, -kx, kx, rx], ex), 1], [0, *teil([-(hoch / 2 - 0.85), hoch / 2 - 0.85], ez), 1], fein=(4, 4))
        b.mit(*zier[0], **zier[1])
        with b.bei(0, 0, unten(1.47)):
            b.dreh([(r + 0.036, 0.0245, 's'), (r + 0.032, 0.036, 'g'), (r + 0.017, 0.043, 'g'), (r + 0.003, 0.037, 'g'), (r - 0.007, 0.0255, 's')], 24)
            if b.hoch:
                for i in range(8):
                    with b.lage():
                        b.drehY((i + 0.5) / 8 * TAU).schieb(r + 0.018, 0.0415, 0)
                        schraube(b, 0.0062, 0.5 + i)
                b.mit(*zier[0], **zier[1])
        oben, tief = unten(1.985), unten(0.375)
        b.zug([(0.0015, 0.0245, 's'), (-0.001, 0.0282, 'g'), (-0.0035, 0.0245, 's')], Rechteck(m - 0.045, (tief - oben) / 2, 0.0, 2, 0, (tief + oben) / 2), nur='hoch')
        for z in (unten(1.74), unten(0.47)):      # Bänder am Scharnier
            b.kasten(-m, 0.024, z - 0.055, -m + 0.105, 0.0275, z + 0.055, 0.0012, nur='hoch')
            b.rohr([(-m + 0.006, 0.0265, z - 0.05), (-m + 0.006, 0.0265, z + 0.05)], 0.0075, 14, nur='hoch')
            if b.hoch:
                for x, y in ((0.045, -0.035), (0.045, 0.035), (0.085, 0)):
                    with b.bei(-m + x, 0.0272, z + y):
                        schraube(b, 0.0055, x * 40 + y * 9)
                b.mit(*zier[0], **zier[1])
        # Griffstange, sie steht wirklich vor
        x = m - (0.09 if breit > 0.6 else 0.06)
        b.kasten(x - 0.026, 0.0245, unten(1.22), x + 0.026, 0.0268, unten(0.74), 0.0012, nur='hoch')
        b.rohr([(x, 0.025, unten(0.8)), (x, 0.058, unten(0.8)), (x, 0.068, unten(0.83)), (x, 0.068, unten(1.13)), (x, 0.058, unten(1.16)), (x, 0.025, unten(1.16))], [0.012, 0.0125, 0.0125, 0.0125, 0.0125, 0.012], 7, zu='keins')
        b.mit(*blech[0], **blech[1])      # das Trittblech: Hier stösst man die Tür auf, wenn beide Hände voll sind
        b.kasten(-m + 0.03, 0.024, unten(0.325), m - 0.03, 0.0275, unten(0.03), 0.0012, nur='hoch')
        if b.hoch:
            for i in (-1, 0, 1):
                for y in (0.052, 0.303):
                    with b.bei(i * (m - 0.055), 0.0273, unten(y)):
                        schraube(b, 0.0055, i * 2 + y * 9)


_ZIER = (('messing',), dict(rau=0.19, alt=0.35))
_BLECH = (('stahl',), dict(rau=0.27, strich='x', farbe='gold'))


@S.modell(kachel=512, aus=0.012, offen=0.55)
def schwingtuer(b):
    """Flügel einer Schwingtür mit Bullauge (Halbmesser 0.21 bei y = 1.47), Trittblech und Griffstange aus Messing: 0.8 × 2.04. auf: rand [0.1, 0.8], kern 0.25."""
    _schwing(b, 0.8, 0.21, _ZIER, _BLECH)


@S.modell(kachel=448, aus=0.012, offen=0.55)
def schwingtuerschmal(b):
    """Derselbe Flügel für schmale Türen: 0.47 breit, das Bullauge hat Halbmesser 0.125. auf: rand [0.06, 0.8], kern 0.165."""
    _schwing(b, 0.47, 0.125, _ZIER, _BLECH)


@S.modell(kachel=448, aus=0.012, offen=0.55)
def schwingtuerstahl(b):
    """Der schmale Flügel mit Beschlägen aus Stahl, für Mensa und Hütte."""
    _schwing(b, 0.47, 0.125, (('stahl',), dict(rau=0.16, alt=0.3)), (('stahl',), dict(rau=0.27, strich='x')))


@S.modell(kachel=320, aus=0.012, offen=0.5)
def schwinghalb(b):
    """Der halbhohe Flügel vorne im Bild, eine Seite: Scharnier bei x = 0, 0.8 breit, 0.768 hoch. auf: rand [0.12, 0.2]."""
    hoch = 0.74
    unten = lambda y: hoch / 2 - y
    with vorne(b, hoch / 2, 0, 0.4):
        b.mit('lack', farbe=HELL, farbton=1, rau=0.2, abrieb=0.3)
        b.zug([(0, 0, 's'), (0, 0.021, 'v'), (-0.004, 0.025, 'n'), ('zu', 0.025)], Rechteck(0.4, hoch / 2 - 0.0075, 0, 1, 0, -0.0075))
        b.mit('messing', rau=0.18, alt=0.3)
        b.zug([(0.002, 0.0245, 's'), (-0.003, 0.0305, 'g'), (-0.008, 0.0265, 's'), (-0.014, 0.024, 's')], Rechteck(0.345, 0.172, 0, 1, 0, unten(0.51)), nur='hoch')
        b.mit('stahl', rau=0.27, strich='x', farbe='gold')
        b.kasten(-0.37, 0.024, unten(0.27), 0.37, 0.0275, unten(0.03), 0.0012, nur='hoch')
        if b.hoch:
            for i in (-1, 0, 1):
                for y in (0.05, 0.25):
                    with b.bei(i * 0.345, 0.0273, unten(y)):
                        schraube(b, 0.0055, i * 2 + y * 9)
    b.mit('messing', rau=0.17, alt=0.3)
    with b.lage():
        b.schieb(0.4, hoch, 0)
        leiste(b, [[(0, 0), (0.037, 0)], [(0.037, 0), (0.0415, 0.008), (0.0385, 0.022), (0.024, 0.029), (0, 0.03)]], 0.8)
        for s in (-1, 1):
            b.kasten(min(s * 0.4, s * 0.398), 0, 0, max(s * 0.4, s * 0.398), 0.028, 0.036, 0.0006, wichtig=0.3)


# ---------- Kleines auf Theken und Haken ----------
@S.modell(kachel=176, aus=0.004, offen=0.1)
def tischglocke(b):
    """Die Glocke am Pass: Messing auf einem Sockel aus Nussholz, Halbmesser 0.12, 0.175 hoch."""
    b.mit('holz', farbe=0x5a3019, maser='x', rau=0.32, glanz=0.05)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.118, 0, 's'), (0.12, 0.012, 'g'), (0.112, 0.022, 'g'), (0.106, 0.031, 'g'), (0.092, 0.035, 's')], 16)
    b.mit('messing', rau=0.13, alt=0.25)
    b.dreh([(0.1, 0.035, 's'), (0.1035, 0.041, 'g'), (0.0985, 0.048, 'g'), (0.095, 0.066, 'g'), (0.074, 0.106, 'g'), (0.036, 0.13, 'g'), (0.014, 0.135, 's')], 16)
    b.dreh([(0.0155, 0.134, 's'), (0.0095, 0.141, 'g'), (0.0105, 0.147, 'g'), (0.021, 0.156, 'g'), (0.0195, 0.169, 'g'), (0, 0.175)], 8)
    if b.hoch:
        for y, r in ((0.054, 0.0982), (0.059, 0.0975)):
            b.dreh([(r - 0.0004, y - 0.0012, 's'), (r + 0.0012, y, 'g'), (r - 0.001, y + 0.0012, 's')], 64, nur='hoch')


@S.modell(kachel=208, aus=0.012, offen=0.05)
def mehlsack(b):
    """Ein zugebundener Sack, 0.34 hoch, Halbmesser 0.17. Das Tuch färbt der Raum."""
    b.mit('tuch', farbe=HELL, farbton=1, faden=260)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.118, 0, 'g'), (0.158, 0.035, 'g'), (0.17, 0.11, 'g'), (0.158, 0.185, 'g'), (0.115, 0.24, 'g'), (0.055, 0.268, 'g'), (0.04, 0.282, 'g'), (0.056, 0.302, 'g'), (0.082, 0.335, 'g'), (0.06, 0.332, 'g'), (0, 0.312)], 14)
    if b.hoch:
        for i in range(22):      # Falten, die zur Schnur hinlaufen
            w = i * 2.39996
            with b.lage():
                b.drehY(w)
                b.rohr([(0.163, 0.17, 0), (0.118, 0.241, 0.004), (0.058, 0.27, 0.002), (0.0415, 0.283, 0)], [0.0005, 0.0065, 0.006, 0.003], 10, nur='hoch')
            with b.lage():
                b.drehY(w + 0.1)
                b.rohr([(0.041, 0.285, 0), (0.058, 0.304, 0), (0.083, 0.336, 0)], [0.003, 0.0055, 0.006], 10, nur='hoch')
    b.mit('tuch', farbe=0x8a6234, faden=300)
    b.dreh([(0.041, 0.272, 's'), (0.0495, 0.276, 'g'), (0.0495, 0.288, 'g'), (0.0405, 0.292, 's')], 10)


@S.modell(kachel=320, aus=0.02, offen=0.55)
def kochjacke(b):
    """Eine weisse Kochjacke am Haken: 0.52 breit, der Kragen bei y = 0, der Saum bei −0.7, hängt an der Wand (z = 0)."""
    b.mit('tuch', farbe=0xf3eee4, faden=420)
    with vorne(b):
        for s in (-1, 1):      # Ärmel
            u = Vieleck([(s * 0.12, 0.035), (s * 0.185, 0.05), (s * 0.262, 0.4), (s * 0.255, 0.505), (s * 0.175, 0.5)][::s], 0.02, 1)
            b.zug([(0, 0, 's'), (-0.002, 0.018, 'g'), (-0.022, 0.05, 'g'), ('zu', 0.057)], u, wichtig=0.8)
        u = Vieleck([(-0.06, 0.0), (0.06, 0.0), (0.165, 0.045), (0.185, 0.36), (0.2, 0.69), (-0.2, 0.69), (-0.185, 0.36), (-0.165, 0.045)][::-1], 0.012, 1)
        b.zug([(0, 0, 's'), (-0.002, 0.03, 'g'), (-0.03, 0.075, 'g'), ('zu', 0.083)], u)
        if b.hoch:
            y = 0.079
            b.rohr([(0.075, y, 0.1), (0.078, y + 0.004, 0.3), (0.07, y + 0.003, 0.5), (0.074, y - 0.004, 0.67)], 0.0035, 10, nur='hoch')      # die Knopfleiste
            for s in (-1, 1):
                for i in range(4):
                    b.mit('creme', farbe=0xf6e7c8)
                    with b.bei(s * 0.052, 0.082, 0.14 + i * 0.098):
                        b.dreh([(0.0125, 0, 's'), (0.012, 0.0045, 'g'), (0.007, 0.006, 'g'), (0, 0.0045)], 20, nur='hoch')
                b.mit('tuch', farbe=0xf3eee4, faden=420)
                b.rohr([(s * 0.012, 0.07, 0.075), (s * 0.045, 0.074, 0.035), (s * 0.062, 0.05, 0.008)], [0.011, 0.014, 0.012], 14, nur='hoch')      # Kragen
                for z in (0.42, 0.55):
                    b.rohr([(s * 0.12, y - 0.004, z), (s * 0.17, y - 0.018, z + 0.02)], [0.0005, 0.006], 10, nur='hoch')
            b.mit('tuch', farbe=0x2f7a52)
            with b.bei(0.115, 0.0785, 0.19):
                b.drehX(-P2).mass(0.052, 0.052, 0.02)
                b.mit('tuch', farbe=0xd9a441)
                wappen(b)


@S.modell(kachel=176, aus=0.004, offen=0.35)
def schuessel(b):
    """Porzellanschüssel mit Goldrand: Halbmesser 0.17, 0.13 hoch, innen hohl."""
    b.mit('porzellan')
    b.dreh([Wechsel(wichtig=0.1), (0, 0.004), Wechsel(wichtig=0.6), (0.07, 0.004, 's'), (0.074, 0, 's'), (0.084, 0.004, 'g'), (0.082, 0.016, 'g'), Wechsel(wichtig=1), (0.13, 0.05, 'g'), (0.16, 0.1, 'g'), (0.17, 0.128, 'g'), (0.164, 0.13, 'g'), (0.15, 0.098, 'g'), (0.112, 0.045, 'g'), Grob(2), (0.055, 0.021, 'g'), (0, 0.017)], 18)
    b.mit('messing', rau=0.15)
    b.dreh([(0.1678, 0.1235, 's'), (0.1715, 0.128, 'g'), (0.166, 0.1318, 'g'), (0.1625, 0.128, 's')], 72, nur='hoch')


@S.modell(kachel=144, aus=0.004, offen=0.05)
def dose(b):
    """Vorratsdose aus Email mit Messingdeckel: Halbmesser 0.075, 0.165 hoch. Das Email färbt der Raum."""
    b.mit('email', farbe=HELL, farbton=1)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.071, 0, 's'), (0.075, 0.005, 'g'), (0.075, 0.108, 's')], 14)
    b.mit('messing', rau=0.17, alt=0.3)
    b.dreh([(0.0745, 0.106, 's'), (0.079, 0.109, 'g'), (0.079, 0.121, 'g'), (0.07, 0.13, 'g'), (0.02, 0.137, 's'), (0.0085, 0.142, 'g'), (0.0185, 0.152, 'g'), (0.0165, 0.162, 'g'), (0, 0.165)], 14)
    if b.hoch:
        with b.lage():
            b.schieb(0, 0.055, 0)
            wappen(b, breit=0.062, dick=0.012, rund=0.0748)


@S.modell(kachel=384, aus=0.006, offen=0.55)
def schneidbrett(b):
    """Schneidbrett mit Saftrille: 0.82 × 0.52, 0.045 dick, steht auf y = 0."""
    b.mit('holz', farbe=0xb5673a, maser='x', rau=0.42)
    u = Rechteck(0.41, 0.26, 0.022, 2)
    b.zug([(0, 0, 's'), (0, 0.036, 'v'), (-0.006, 0.045, 'n'), ('zu', 0.045)], u, nur='spiel')
    b.zug([(0, 0, 's'), (0, 0.038, 'g'), (-0.007, 0.045, 'g'), (-0.034, 0.045, 's'), (-0.038, 0.0395, 'g'), (-0.046, 0.0375, 'g'), (-0.054, 0.0395, 'g'), (-0.058, 0.045, 's'), ('zu', 0.045)], u, nur='hoch')
    if b.hoch:      # Spuren von tausend Zwiebeln
        zufall = np.random.default_rng(5)
        b.mit('holz', farbe=0x8f4c28, maser='x', rau=0.6)
        for _ in range(26):
            x, z, w, l = zufall.uniform(-0.28, 0.28), zufall.uniform(-0.15, 0.15), zufall.uniform(-0.5, 0.5) + P2, zufall.uniform(0.02, 0.07)
            b.rohr([(x - math.cos(w) * l, 0.0449, z - math.sin(w) * l), (x, 0.0452, z), (x + math.cos(w) * l, 0.0449, z + math.sin(w) * l)], [0.0002, 0.0007, 0.0002], 6, nur='hoch')


@S.modell(kachel=176, aus=0.004, offen=0.1)
def blumentopf(b):
    """Blumentopf aus Ton mit Erde: Halbmesser 0.13, 0.17 hoch. Was darin wächst, setzt der Raum."""
    b.mit('keramik', farbe=0xb9683c, rau=0.55)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.09, 0, 's'), (0.095, 0.006, 'g'), (0.112, 0.115, 's'), (0.127, 0.117, 's'), (0.131, 0.124, 'g'), (0.133, 0.16, 'g'), (0.128, 0.168, 'g'), (0.117, 0.168, 'g'), (0.112, 0.15, 's')], 14)
    b.mit('schwammig', farbe=0x3a2618, poren=90)
    b.dreh([(0.113, 0.152, 's'), (0.05, 0.158, 'g'), (0, 0.156)], 14, wichtig=0.5)


@S.modell(kachel=144, aus=0.006, offen=0.55)
def loescherschild(b):
    """Das Schild über dem Feuerlöscher: rotes Email, weisses Zeichen. 0.24 × 0.24, die Mitte im Ursprung."""
    with vorne(b):
        b.mit('email', farbe=0xb3121a, rau=0.14, abrieb=0.35)
        b.zug([(0, 0, 's'), (-0.002, 0.008, 'g'), (-0.008, 0.011, 'g'), ('zu', 0.011)], Rechteck(0.12, 0.12, 0.016, 2))
        if b.hoch:
            b.mit('email', farbe=0xfaf4e6, rau=0.14, abrieb=0.1)
            b.zug([(0, 0.0105, 's'), (-0.0015, 0.0125, 's'), (-0.004, 0.0125, 's'), (-0.0055, 0.0105, 's')], Rechteck(0.109, 0.109, 0.01, 6), nur='hoch')
            flach = lambda u, **k: b.zug([(0, 0.0105, 's'), (-0.0012, 0.0125, 'n'), ('zu', 0.0125)], u, nur='hoch', **k)
            flach(Rechteck(0.027, 0.05, 0.014, 6, -0.012, 0.034))
            flach(Rechteck(0.011, 0.01, 0.002, 2, -0.012, -0.027))
            flach(Rechteck(0.03, 0.0055, 0.004, 2, -0.018, -0.043))
            b.rohr(bogen([(0.002, 0.0115, -0.027), (0.036, 0.0115, -0.024), (0.045, 0.0115, 0.008), (0.047, 0.0115, 0.05)], 16), 0.0042, 10, nur='hoch')
            flach(Vieleck([(0.041, 0.05), (0.053, 0.05), (0.06, 0.082), (0.034, 0.082)][::-1], 0.002, 1))


@S.modell(kachel=640, aus=0.01, offen=0.55)
def blockplatte(b):
    """Die Platte einer Kochinsel: Ahorn und Nussbaum, Streifen für Streifen verleimt, rundum eine Messingkante. 2.78 × 1.03, 0.1 dick, unten bei y = 0, die Mitte im Ursprung."""
    b.mit('holz', farbe=0xd99a58, maser='x', rau=0.36, glanz=0.06)
    u = Rechteck(1.39, 0.515, 0.012, 1)
    b.zug([(0, 0, 's'), (0, 0.088, 'v'), (-0.009, 0.1, 'n'), ('zu', 0.1)], u, nur='spiel')
    b.zug([(0, 0, 's'), (0, 0.084, 'g'), (-0.004, 0.096, 'g'), (-0.014, 0.0995, 's'), ('zu', 0.0995)], u, nur='hoch')
    if b.hoch:
        zufall = np.random.default_rng(11)
        n, z = 17, -0.505
        breit = zufall.uniform(0.75, 1.25, n)
        breit *= 1.01 / breit.sum()
        for i, w in enumerate(breit):      # die Streifen, jeder aus zwei bis drei Stücken
            stoesse = np.concatenate([[-1.38], np.sort(zufall.uniform(-1.0, 1.0, 1 + i % 2)), [1.38]])
            for x0, x1 in zip(stoesse, stoesse[1:]):
                hell = zufall.uniform(0.86, 1.1)
                grund = (0x9a5a30 if i % 5 == 2 else 0xdba05e if i % 2 else 0xcf9150)
                b.mit('holz', farbe=tuple(min(255, ((grund >> s) & 255) * hell) for s in (16, 8, 0)), maser='x', rau=0.34, glanz=0.05)
                b.kasten(x0 + 0.0004, 0.09, z + 0.0004, x1 - 0.0004, 0.1003, z + w - 0.0004, 0.0007, nur='hoch')
            z += w
    b.mit('messing', rau=0.2, alt=0.35)
    b.zug([(0.0005, 0.006, 's'), (0.005, 0.01, 'g'), (0.005, 0.028, 'g'), (0.0005, 0.032, 's')], u, nur='hoch')
