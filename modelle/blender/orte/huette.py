# Berghütte: was es nur hier gibt. Masse wie in src/spiel/orte/huette/dinge.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from zier import kurve, bogen, schrift, ente, niete, schraube, P2
from moebel import vorne, leiste, stange, knopf, baender, HELL
from schilder import CHROM, TINTE, mit, platte, feld, strich, wort, seitlich

SAMMLUNG = S = Sammlung('huette')


@S.modell(kachel=352, aus=0.004)
def caquelon(b):
    """Das rote Caquelon mit Stiel (zeigt nach −x), innen hell glasiert. Steht auf y = 0, der Käse beginnt bei y = 0.014."""
    r, i, h, d = 0.128, 0.114, 0.082, 0.014
    b.mit('keramik', farbe=0xc42a22, rau=0.13)
    b.dreh([Grob(4), (0, 0), Wechsel(wichtig=0.25), (r * 0.74, 0, 's'), Grob(2), (r * 0.93, 0.008, 'g'), Grob(1), Wechsel(wichtig=1), (r + 0.002, 0.03, 'g'), (r + 0.001, 0.062, 'g'), (r + 0.004, h - 0.003, 'g'), (r - 0.001, h + 0.001, 'g'),
            Wechsel('keramik', farbe=0xf3ead6, rau=0.14), (i + 0.002, h - 0.004, 'g'), (i, h - 0.016, 'g'), (i, d + 0.018, 'g'), (i * 0.86, d, 'n'), Grob(4), (0, d)], 32)
    b.mit('keramik', farbe=0xf3ead6, rau=0.2)
    if b.hoch:      # ein Kranz weisser Kreuzstiche rundum
        for k in range(32):
            for w in (-0.75, 0.75):
                with b.lage():
                    b.drehY(k / 32 * TAU).schieb(r + 0.0015, 0.046, 0).drehX(w)
                    b.kasten(-0.0008, -0.0052, -0.0009, 0.0007, 0.0052, 0.0009, 0, nur='hoch')
    b.mit('keramik', farbe=0xa8221b, rau=0.16)
    b.rohr([(-r + 0.006, h * 0.6, 0), (-r - 0.03, h * 0.66, 0), (-r - 0.075, h * 0.76, 0), (-r - 0.118, h * 0.83, 0), (-r - 0.137, h * 0.84, 0)], [0.023, 0.0175, 0.0165, 0.0195, 0.013], 8, zu='ende', breit=1.15)
    b.mit('farbe', farbe=0x2a100d, rau=0.8)
    with b.lage():
        b.schieb(-r - 0.112, h * 0.82 + 0.0185, 0).mass(1, 0.2, 1)
        b.kugel(0.0055, 16, 8, nur='hoch')


@S.modell(kachel=160, aus=0.004)
def rechaud(b):
    """Das Rechaud unter dem Caquelon: Es steht 0.05 hoch. Das Flämmchen gehört zum Code."""
    b.mit('gusseisen', rau=0.5, blank=0.7)
    b.dreh([(0.1, 0.0425, 's'), (0.1135, 0.0425, 's'), (0.1145, 0.047, 'g'), (0.1115, 0.05, 'g'), (0.1015, 0.05, 's'), (0.1, 0.0425, 's')], 18)
    for i in range(3):
        w = i * 2.094 + 0.5
        c, s = math.cos(w), math.sin(w)
        b.rohr([(c * 0.107, 0.047, s * 0.107), (c * 0.118, 0.028, s * 0.118), (c * 0.121, 0.012, s * 0.121), (c * 0.13, 0.0045, s * 0.13)], [0.0058, 0.0062, 0.0062, 0.0085], 6, zu='ende')
        b.rohr([(c * 0.104, 0.0455, s * 0.104), (c * 0.03, 0.013, s * 0.03)], 0.0035, 4, zu='keins', wichtig=0.5)
    b.mit('messing', rau=0.2)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.3), (0.034, 0, 's'), Grob(1), (0.0375, 0.0035, 'g'), Wechsel(wichtig=1), (0.0365, 0.0125, 'g'), (0.029, 0.0165, 'g'), (0.014, 0.0175, 's'), Wechsel('farbe', farbe=0x14100f, rau=0.9), (0.0125, 0.0165, 's'), Grob(2), (0, 0.0165)], 16)


@S.modell(kachel=288, aus=0.006, offen=0.02)
def brotkorb(b):
    """Das Brotkörbchen: geflochten, mit kariertem Tuch über dem Rand. Steht auf y = 0, innen hohl (Halbmesser 0.076)."""
    r = 0.076
    b.mit('holz', farbe=0xc99a55, maser='y', rau=0.6)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (r * 0.76, 0, 's'), Grob(1), Wechsel(wichtig=1), (r * 0.95, 0.024, 'g'), (r + 0.001, 0.045, 'g'), (r + 0.004, 0.0505, 'g'), (r - 0.003, 0.0525, 'g'), Wechsel(wichtig=0.7), (r - 0.0075, 0.045, 'g'), (r * 0.72, 0.01, 'n'), Grob(2), (0, 0.01)], 20)
    if b.hoch:      # Flechtwerk: Ruten laufen abwechselnd vor und hinter den Staken durch
        wand = kurve([0, 0.024, 0.045], [r * 0.76, r * 0.95, r + 0.001])
        for k in range(9):
            y = 0.0035 + k * 0.0048
            rr = float(wand(y))
            b.mit('holz', farbe=0xc99a55 if k % 3 else 0x9a6b34, maser='x', rau=0.55)
            weg = [(math.cos(w) * (rr + 0.0016 * math.sin(w * 13 + k * math.pi)), y, -math.sin(w) * (rr + 0.0016 * math.sin(w * 13 + k * math.pi))) for w in np.linspace(0, TAU, 157)]
            b.rohr(weg, 0.0026, 8, nur='hoch', zu='keins')
        b.mit('holz', farbe=0x9a6b34, maser='x', rau=0.55)
        for s in (0, math.pi):
            weg = [(math.cos(w) * (r + 0.0012 + 0.0022 * math.cos(w * 20 + s)), 0.0505 + 0.0022 * math.sin(w * 20 + s), -math.sin(w) * (r + 0.0012 + 0.0022 * math.cos(w * 20 + s))) for w in np.linspace(0, TAU, 241)]
            b.rohr(weg, 0.0023, 8, nur='hoch', zu='keins')
    # Das Tuch: vier Zipfel hängen über den Rand
    for i in range(4):
        with b.lage():
            b.drehY(i * P2 + 0.4)
            zipfel = lambda u, v: np.stack([(u * 2 - 1) * (0.043 - 0.034 * v ** 1.4), 0.0565 - 0.004 * (1 - v) ** 2 - 0.044 * v ** 1.5 + 0.0016 * np.sin(u * 9) * v, (r - 0.012) + 0.0185 * np.sin(np.clip(v * 1.25, 0, 1) * P2) + 0.0045 * v], -1)
            b.mit('tuch', farbe=0xf7f3ea, faden=900)
            b.flaeche(zipfel, 2, [0, 0.3, 0.6, 1], fein=(32, 32), wende=True)
            if b.hoch:
                b.mit('tuch', farbe=0xc7302a, faden=900)
                for a in (0.16, 0.42, 0.68):
                    b.flaeche(lambda u, v, a=a: zipfel(a + 0.16 * u, v) + np.array([0, 0.0003, 0.0004]), 4, 4, fein=(6, 32), wende=True, nur='hoch')
                    b.flaeche(lambda u, v, a=a: zipfel(u, a + 0.13 * v) + np.array([0, 0.0003, 0.0004]), 4, 4, fein=(32, 6), wende=True, nur='hoch')
            b.mit('tuch', farbe=0xe9e2d4, faden=900)
            b.flaeche(lambda u, v: zipfel(u, v) - np.array([0, 0.0012, 0.0012]), 2, [0, 0.3, 0.6, 1], fein=(16, 16), wichtig=0.4)


@S.modell(kachel=128, aus=0.003, offen=0.01)
def fonduegabel(b):
    """Die lange Fonduegabel: liegt entlang z, die Zinken bei z = 0."""
    b.mit('stahl', rau=0.2)
    b.rohr([(0, 0, 0.024), (0, 0, 0.202)], 0.0034, 6, zu='keins')
    for x in (-0.0058, 0.0058):
        b.rohr([(x * 0.2, 0, 0.032), (x, 0, 0.0245), (x, 0, 0.0)], [0.0026, 0.0021, 0.0009], 4, zu='keins')
    b.mit('holz', farbe='holzdunkel', maser='z', rau=0.3)
    b.rohr([(0, 0, 0.2), (0, 0, 0.225), (0, 0, 0.292)], [0.0062, 0.0078, 0.0092], 7)
    b.mit('lack', abrieb=0)
    b.rohr([(0, 0, 0.268), (0, 0, 0.281)], 0.0094, 16, nur='hoch', zu='keins')


@S.modell(kachel=128, aus=0.004)
def ruehrloeffel(b):
    """Der Holzlöffel zum Rühren, mit Loch: steht senkrecht, die Laffe unten bei y = 0."""
    b.mit('holz', farbe=0xd9ae72, maser='y', rau=0.55)
    b.rohr([(0, 0.058, 0), (0, 0.12, 0), (0, 0.326, 0), (0, 0.336, 0), (0, 0.341, 0)], [0.0088, 0.0078, 0.0101, 0.0088, 0.005], 8, zu='ende')
    with b.lage():
        b.schieb(0, 0.036, 0).mass(1, 1.28, 0.3)
        b.kugel(0.0295, 12, 6)
    b.mit('farbe', farbe=0x3a2412, rau=0.9)
    for s in (-1, 1):
        with b.lage():
            b.schieb(0, 0.034, s * 0.0086).mass(1, 1.15, 0.12)
            b.kugel(0.0092, 24, 12, nur='hoch')


@S.modell(kachel=192, aus=0.006)
def scheit(b):
    """Ein Scheit: steht aufrecht um den Ursprung, 0.3 lang, Halbmesser 0.046. Rinde rundum, Jahrringe an den Enden."""
    b.mit('rinde')
    unrund = lambda w: 1 + 0.05 * np.sin(w * 2 + 0.6) + 0.035 * np.sin(w * 3 + 2)
    b.flaeche(lambda u, v: np.stack([np.cos(u * TAU) * 0.0455 * unrund(u * TAU), (v - 0.5) * 0.3, -np.sin(u * TAU) * 0.0455 * unrund(u * TAU)], -1), 10, 1, fein=(96, 48), zu_u=True)
    b.mit('stirnholz')
    for s in (1, -1):
        b.flaeche(lambda u, v, s=s: np.stack([np.cos(u * TAU) * 0.0455 * unrund(u * TAU) * v, np.full_like(u, s * 0.15), -np.sin(u * TAU) * 0.0455 * unrund(u * TAU) * v], -1), 10, 1, eben=((1, 0, 0), (0, 0, 1)), fein=(48, 8), zu_u=True, wende=s > 0, wichtig=1.2)



@S.modell(kachel=320, aus=0.01)
def beigenscheit(b):
    """Ein Scheit der Beige: steht aufrecht um den Ursprung, 0.58 lang, Halbmesser 0.1. Gespalten: vorne ist das helle Holz zu sehen."""
    unrund = lambda w: 1 + 0.035 * np.sin(w * 2 + 1.1) + 0.03 * np.sin(w * 3 + 0.4)
    bogen = TAU * 0.78      # die Rinde geht nicht ganz herum, den Rest schliesst die Spaltfläche
    um = lambda u: -bogen / 2 + bogen * u
    b.mit('rinde')
    b.flaeche(lambda u, v: np.stack([np.cos(um(u)) * 0.0985 * unrund(um(u)), (v - 0.5) * 0.58, -np.sin(um(u)) * 0.0985 * unrund(um(u))], -1), 10, 1, fein=(110, 70))
    e = np.array([-bogen / 2, bogen / 2])
    rand = np.stack([np.cos(e) * 0.0985 * unrund(e), -np.sin(e) * 0.0985 * unrund(e)], 1)
    b.mit('holz', farbe=0xe0b578, maser='y', rau=0.75)
    b.flaeche(lambda u, v: np.stack([rand[1, 0] + (rand[0, 0] - rand[1, 0]) * u + 0.004 * np.sin(u * 9 + v * 5) * np.sin(u * math.pi), (v - 0.5) * 0.58, rand[1, 1] + (rand[0, 1] - rand[1, 1]) * u], -1), 2, 1, fein=(40, 60), wichtig=1.1)
    b.mit('stirnholz')
    w = np.concatenate([um(np.linspace(0, 1, 11))])
    for s in (1, -1):
        def stirn(u, v, s=s):
            q = um(np.clip(u, 0, 1))
            return np.stack([np.cos(q) * 0.0985 * unrund(q) * v + (1 - v) * -0.02, np.full_like(u, s * 0.29), -np.sin(q) * 0.0985 * unrund(q) * v], -1)
        b.flaeche(stirn, 10, 1, eben=((1, 0, 0), (0, 0, 1)), fein=(60, 10), wende=s > 0, wichtig=1.2)
        # der Zwickel zwischen Mitte und Spaltfläche
        b.flaeche(lambda u, v, s=s: np.stack([(rand[1, 0] + (rand[0, 0] - rand[1, 0]) * u) * v + (1 - v) * -0.02, np.full_like(u, s * 0.29), (rand[1, 1] + (rand[0, 1] - rand[1, 1]) * u) * v], -1), 1, 1, eben=((1, 0, 0), (0, 0, 1)), fein=(10, 10), wende=s > 0, wichtig=1.2)


@S.modell(kachel=320, aus=0.005)
def kuhglocke(b):
    """Die Kuhglocke an der Ausgabe: Der Balken ragt aus der Wand (nach +x). «kuhglocke.glocke» hängt an ihrem Riemen, Ursprung oben, und schwingt."""
    b.mit('holz', farbe=0x8a5a34, maser='x', rau=0.6)
    with b.lage():
        b.schieb(0.15, -0.03, 0)
        b.kasten(-0.15, 0, -0.03, 0.15, 0.06, 0.03, 0.006, ecken=0.004, seg=1, weich=True)
    b.mit('holz', farbe=0x8a5a34, maser=(0.7, 0.7, 0), rau=0.6)
    b.rohr([(0.004, -0.19, 0), (0.15, -0.028, 0)], 0.0245, 4, dreh=TAU / 8, zu='keins')
    for x in (0.09, 0.2):
        with b.lage():
            b.schieb(x, 0, 0.0302).drehX(P2)
            b.mit('messing')
            niete(b, 0.006, 0.5)
    b.netz, b.gruppe = 'glocke', 1
    b.mit('leder', farbe=0x6a3f26)
    b.zug([(0, 0, 's'), (0.002, -0.05, 'g'), (0.004, -0.104, 's')][::-1], Rechteck(0.036, 0.0105, 0.004, 1))
    b.zug([(0, 0, 's'), ('zu', 0)], Rechteck(0.036, 0.0105, 0.004, 1), wichtig=0.4)
    if b.hoch:
        b.mit('messing', rau=0.2)
        with b.lage():      # Schnalle
            b.schieb(0, -0.05, 0.0135)
            b.rohr([(-0.03, -0.021, 0), (0.03, -0.021, 0), (0.03, 0.021, 0), (-0.03, 0.021, 0), (-0.03, -0.021, 0)], 0.0032, 10, nur='hoch', zu='keins', eckig=True)
            b.rohr([(0, -0.021, 0.001), (0, 0.024, 0.001)], 0.0024, 10, nur='hoch')
        b.mit('tuch', farbe=0xf1e2c0)
        for x in (-0.031, 0.031):
            for i in range(13):
                b.kasten(x - 0.0008, -0.006 - i * 0.0075, 0.0095, x + 0.0008, -0.0025 - i * 0.0075, 0.0135, 0.0003, nur='hoch')
    b.mit('messing', rau=0.26, alt=0.6)
    b.dreh([(0.0785, -0.2535, 's'), Wechsel(wichtig=1), (0.084, -0.262, 'g'), (0.0925, -0.2615, 'g'), (0.0905, -0.2525, 'g'), (0.0765, -0.227, 'g'), (0.0645, -0.176, 'g'), (0.0545, -0.128, 'g'), (0.0435, -0.1045, 'g'), Grob(2), (0, -0.095)], 20)
    b.mit('messing', rau=0.4, alt=1.0)
    b.dreh([(0, -0.118), (0.035, -0.121, 'g'), (0.056, -0.176, 'g'), (0.0785, -0.2535, 's')], 20, wichtig=0.35, aus=0.002)
    b.mit('messing', rau=0.24, alt=0.7)
    for y, r in ((-0.2445, 0.0856), (-0.238, 0.0826), (-0.137, 0.0569)):
        b.dreh([(r - 0.002, y - 0.0016, 's'), (r + 0.0012, y - 0.0008, 'g'), (r + 0.0012, y + 0.0008, 'g'), (r - 0.002, y + 0.0016, 's')], 96, nur='hoch')
    if b.hoch:      # ein Edelweiss vorne und hinten
        for k in (0, 1):
            with b.lage():
                b.drehY(k * math.pi).schieb(0, -0.189, 0.0665).drehX(-0.24 + P2)
                for i in range(8):
                    with b.lage():
                        b.drehY(i / 8 * TAU).schieb(0.0128, 0, 0).mass(1, 0.16, 0.42)
                        b.kugel(0.0125, 16, 8, nur='hoch')
                with b.lage():
                    b.mass(1, 0.5, 1)
                    b.kugel(0.0062, 16, 8, nur='hoch')
    b.mit('gusseisen', blank=0.8)
    b.rohr([(0, -0.12, 0), (0, -0.27, 0)], 0.0065, 5, zu='keins', wichtig=0.5)
    with b.bei(0, -0.283, 0):
        b.kugel(0.0185, 10, 6)


@S.modell(kachel=448, aus=0.02, ao=0.12)
def gondel(b):
    """Die Gondel: Sie hängt bei y = 0 am Seil (das läuft entlang x). Rot mit weissem Band, Fenster rundum."""
    w, t, y1, y0 = 0.85, 0.7, -1.25, -3.0
    b.mit('gusseisen', rau=0.5)
    b.kasten(-0.34, -0.06, -0.07, 0.34, 0.1, 0.07, 0.012, ecken=0.03, seg=1, weich=True)
    b.mit('stahl', rau=0.3, alt=0.7)
    for x in (-0.24, 0.24):
        with b.lage():
            b.schieb(x, 0.06, 0.03).drehX(P2)
            b.dreh([(0.085, 0, 's'), (0.092, 0.006, 'g'), (0.082, 0.022, 'g'), (0.092, 0.04, 'g'), (0.085, 0.052, 's'), (0.03, 0.052, 'g'), (0, 0.056)], 10, wichtig=0.7)
    b.rohr([(0, -0.05, 0), (0, -0.34, 0.0), (0, -0.62, 0.0), (0, y1 + 0.02, 0)], [0.05, 0.036, 0.036, 0.06], 8, zu='keins', wichtig=0.6)
    dach = Rechteck(w, t, 0.16, 3)
    b.mit('lack', farbe=0xc42a24, abrieb=0.25)
    b.zug([(-0.05, y1 - 0.22, 's'), (0.0, y1 - 0.2, 's'), (0.012, y1 - 0.17, 'g'), (0, y1 - 0.075, 'g'), (-0.09, y1 - 0.012, 'g'), (-0.24, y1 + 0.004, 'n'), ('zu', y1 + 0.01)], dach)
    # Kabine: unten rot, Band weiss, Scheiben mit Himmel darin
    b.zug([('zu', y0), Wechsel(wichtig=0.3), (-0.13, y0, 'v'), (-0.03, y0 + 0.05, 'g'), Wechsel(wichtig=1), (0, y0 + 0.17, 'g'), (0, y0 + 0.62, 's'), Wechsel('lack', farbe=0xf4f1ea, abrieb=0.1), (0.008, y0 + 0.63, 'g'), (0.008, y0 + 0.73, 'g'), (-0.006, y0 + 0.742, 's')], dach)
    b.mit('scheibe')
    b.zug([(-0.012, y0 + 0.74), (-0.012, y1 - 0.2)], dach, wichtig=0.8, art='wand')
    b.mit('lack', farbe=0xc42a24, abrieb=0.25)
    # Pfosten: an den Ecken und in der Mitte der Längsseiten
    if b.hoch:
        for x in (-w, w):
            for z in (-t, t):
                with b.lage():
                    b.schieb(x - math.copysign(0.16, x), 0, z - math.copysign(0.16, z)).drehY(math.atan2(-math.copysign(1, z), math.copysign(1, x)))
                    b.rohr([(0.151, y0 + 0.72, 0), (0.151, y1 - 0.17, 0)], 0.034, 20, nur='hoch', breit=1.6)
        for z in (-t, t):
            for x in (-0.3, 0.3):
                a, e = sorted((z * 0.982 - math.copysign(0.008, z), z * 0.982 + math.copysign(0.02, z)))
                b.kasten(x - 0.022, y0 + 0.73, a, x + 0.022, y1 - 0.18, e, 0.004, nur='hoch')
        b.mit('lack', farbe=0xf4f1ea, abrieb=0.1)
        for k in (0, 1):
            with b.lage():      # das weisse Kreuz auf beiden Seiten
                b.drehY(k * math.pi).schieb(0, y0 + 0.37, t - 0.002)
                b.kasten(-0.05, -0.16, 0, 0.05, 0.16, 0.012, 0.003, nur='hoch')
                b.kasten(-0.16, -0.05, 0, 0.16, 0.05, 0.012, 0.003, nur='hoch')
    b.mit('stahl', rau=0.35, alt=0.8)
    for z in (-t + 0.12, t - 0.12):
        b.rohr([(-w + 0.06, y0 - 0.028, z), (w - 0.06, y0 - 0.028, z)], 0.026, 6, zu='beide', wichtig=0.5)


@S.modell(kachel=320, aus=0.005)
def kaeserad(b):
    """Das Käserad auf seinem Brett, ein Keil ist herausgeschnitten. Steht auf y = 0."""
    b.mit('holz', farbe=0xc98d52, maser='x', rau=0.5)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (0.205, 0, 'v'), Grob(1), (0.21, 0.005, 'n'), Wechsel(wichtig=0.8), (0.21, 0.016, 'v'), (0.206, 0.02, 'n'), Grob(2), (0, 0.02)], 24)
    r, h, auf = 0.17, 0.085, 1.15
    b.mit('keramik', farbe=0xd2952f, rau=0.42)
    b.dreh([(r - 0.004, 0.0195, 'v'), (r + 0.003, 0.03, 'g'), (r + 0.006, 0.0625, 'g'), (r + 0.002, 0.098, 'g'), (r - 0.007, 0.105, 'n'), (0, 0.105)], 18, start=auf, bogen=TAU - auf)
    b.mit('schwammig', farbe=0xf2cd57, poren=62)
    profil = [(r - 0.004, 0.02), (r + 0.006, 0.0625), (r - 0.007, 0.105)]
    for w, k in ((auf, 1), (0.0, -1)):
        c, s = math.cos(w), -math.sin(w)
        rand = kurve([0.02, 0.0625, 0.105], [p[0] for p in profil])
        b.flaeche(lambda u, v, c=c, s=s: np.stack([c * u * rand(0.02 + 0.085 * v), 0.02 + 0.085 * v, s * u * rand(0.02 + 0.085 * v)], -1), 1, 1, fein=(32, 16), wende=k > 0, wichtig=1.1)
    b.mit('farbe', farbe=0x8f2a1c, rau=0.7)
    with b.lage():      # Brandzeichen auf dem Laib
        b.schieb(-0.045, 0.105, 0.035).drehX(-P2)
        schrift(b, 'MUNCLER', 0.022, 0.0004)
        with b.bei(0, 0.055, 0):
            b.mass(0.075, 0.075, 0.003)
            ente(b)


@S.modell(kachel=320, aus=0.005)
def brotlaib(b):
    """Der Brotlaib auf dem Brett, angeschnitten. Liegt entlang x auf y = 0."""
    b.mit('holz', farbe=0xc98d52, maser='x', rau=0.5)
    b.kasten(-0.2, 0, -0.12, 0.2, 0.018, 0.12, 0.004, ecken=0.02, seg=2, weich=False)
    b.mit('kruste')
    L = kurve([-0.168, -0.15, -0.09, 0, 0.09, 0.129], [0.0, 0.034, 0.066, 0.076, 0.075, 0.069])

    def laib(u, v):
        x = -0.1675 + 0.2965 * v
        q, w = L(x), u * TAU
        ein = 0.0055 * np.exp(-(((x + 0.06 + 0.34 * 0.05 * np.cos(w)) % 0.062 - 0.031) / 0.0075) ** 2) * np.clip(np.sin(w), 0, 1)
        y = np.sin(w)
        return np.stack([x, 0.018 + 0.047 + np.where(y > 0, y * (q * 0.95 - ein), y * np.minimum(0.047, q * 0.62)), -np.cos(w) * (q * 1.12 - ein)], -1)
    b.flaeche(laib, 14, [0, 0.05, 0.16, 0.36, 0.68, 1], fein=(120, 90), zu_u=True)
    b.mit('krume')
    b.flaeche(lambda u, v: np.stack([np.full_like(u, 0.129), laib(u, np.ones_like(u))[..., 1] * v + 0.065 * (1 - v), laib(u, np.ones_like(u))[..., 2] * v], -1), 14, 1, eben=((0, 0, 1), (0, 1, 0)), fein=(80, 8), zu_u=True, wichtig=1.2, wende=True)
    if b.hoch:
        for i in range(60):      # Krümel
            b.mit('krume')
            with b.lage():
                b.schieb(0.15 + 0.035 * math.sin(i * 7.1), 0.018, 0.08 * math.sin(i * 2.399))
                b.kugel(0.0012 + 0.0008 * (i % 3), 8, 4, nur='hoch')


# ============================================================ Einrichtung ============================================================
# Steht fest in den gebackenen Räumen (raum/huette.js). Was mit farbton=1 gebaut ist, färbt der Raum ein.
ROT, WEISS, BLAU = 0xc62f28, 0xf5efe2, 0x2f5f82
GUSS = ('gusseisen', dict(rau=0.4, blank=0.75, farbe=0x2d2928))
EISEN = ('gusseisen', dict(rau=0.48, blank=0.6))
ARVE = dict(farbe=0xd6a062, maser='x', rau=0.4, glanz=0.04, aeste=0.85)
BALKEN = dict(farbe=0x96653c, maser='x', rau=0.5, aeste=0.7)


def arme(g, r=None):
    """Die drei Rechtecke eines Kreuzes (x0, y0, x1, y1), seine Arme reichen g weit. Sie stossen nur aneinander: Lägen zwei aufeinander, gäbe es in der Mitte einen dunklen Fleck."""
    r = r or g * 0.31
    return (-g, -r, g, r), (-r, r, r, g), (-r, -g, r, -r)


def kreuz(b, x, y, z, g, dick=0.0008, farbe=WEISS, rau=0.35):
    """Ein Schweizerkreuz auf der Fläche bei z, seine Arme reichen g weit."""
    for x0, y0, x1, y1 in arme(g):
        feld(b, farbe, x + x0, y + y0, x + x1, y + y1, z, dick, rau)


def rundkreuz(b, r, y, g, w=0.0, farbe=WEISS, dick=0.0007):
    """Dasselbe auf der Wand eines Topfs mit Halbmesser r, in Richtung w (0 = nach vorne)."""
    if b.hoch:
        b.mit('farbe', farbe=farbe, rau=0.3)
        for x0, y0, x1, y1 in arme(g):
            b.flaeche(lambda u, v, x0=x0, y0=y0, x1=x1, y1=y1: np.stack([np.sin(w + (x0 + u * (x1 - x0)) / r) * (r + dick), y + y0 + v * (y1 - y0), np.cos(w + (x0 + u * (x1 - x0)) / r) * (r + dick)], -1), 1, 1, fein=(18, 4), nur='hoch')


# ---------- Küche ----------
@S.modell(kachel=704, aus=0.014, offen=0.35)
def holzofen(b):
    """Der schwarze Holzofen: 3.76 breit (die Mitte im Ursprung), hinten bei z = 0 an der Wand, die Front bei 0.776, die Platte bei y = 0.775.
    Links (x −1.35) die Feuertür: Hinter dem Gitter liegt ein schwarzes Feld (y 0.31 bis 0.61), davor zeichnet die Bühne die Flammen. Ringe für die Pfannen bei x −0.45, 0.4 und 1.25 (z 0.396), ihre Oberkante bei y 0.795."""
    F, W = 0.776, 1.85
    mit(b, GUSS)
    for x in (-1.72, -0.93, 0.68, 1.72):      # geschwungene Füsse, nur vorne: Hinten an der Wand sieht sie niemand
        with b.bei(x, 0, 0.69):
            b.zug([(0.016, 0, 's'), (0.012, 0.018, 'g'), (-0.012, 0.05, 'g'), (0.012, 0.1, 's')], Rechteck(0.042, 0.042, 0.014, 1), wichtig=0.4)
    flach = lambda x0, y0, x1, y1, z: (lambda u, v: np.stack([x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, np.full(np.shape(u), z)], -1))
    b.flaeche(flach(-W, 0.1, W, 0.735, F), 1, 1, fein=(4, 4), eben=((1, 0, 0), (0, 1, 0)), wichtig=0.45)
    for s in (-1, 1):
        b.flaeche(lambda u, v, s=s: np.stack([np.full(np.shape(u), s * W), 0.1 + 0.635 * v, F * (1 - u if s > 0 else u)], -1), 1, 1, fein=(4, 4), eben=((0, 0, -s), (0, 1, 0)), wichtig=0.6)
    for y0, y1, vor in ((0.1, 0.132, 0.012), (0.692, 0.735, 0.016)):      # Sockelleiste und Kranz
        b.kasten(-W - vor, y0, 0.0, W + vor, y1, F + vor, 0.005, wichtig=0.4)
    if b.hoch:      # Lisenen mit Nieten zwischen den Teilen
        for x in (-1.8, -0.93, 0.68, 1.8):
            mit(b, GUSS); b.kasten(x - 0.026, 0.13, F - 0.01, x + 0.026, 0.694, F + 0.008, 0.003, nur='hoch')
            for i in range(6):
                with vorne(b, 0.18 + i * 0.093, F + 0.0075, x):
                    niete(b, 0.0085)
    # Die Feuertür: ein Rahmen mit Gitter, dahinter ist es schwarz
    fx = -1.35
    b.mit('farbe', farbe=0x0c0a09, rau=0.9)
    b.flaeche(flach(fx - 0.255, 0.305, fx + 0.255, 0.615, F + 0.0045), 1, 1, fein=(2, 2), eben=((1, 0, 0), (0, 1, 0)), wichtig=0.2)
    mit(b, GUSS)
    with vorne(b, 0.46, F, fx):
        b.zug([(0, 0, 's'), (0, 0.03, 'v'), (-0.008, 0.038, 'n'), (-0.036, 0.038, 'n'), (-0.042, 0.03, 's'), (-0.042, 0, 's')], Rechteck(0.292, 0.192, 0.022, 1), wichtig=1.3)
        if b.hoch:
            for sx in (-1, 1):
                for sz in (-1, 1):
                    with b.bei(sx * 0.27, 0.0375, sz * 0.17):
                        niete(b, 0.0085)
    for i in range(5):
        x = fx - 0.2 + i * 0.1
        b.rohr([(x, 0.3, F + 0.029), (x, 0.62, F + 0.029)], 0.0075, 4, zu='keins', wichtig=0.6)
    b.mit('messing', rau=0.18, alt=0.45)
    b.rohr([(fx + 0.325, 0.4, F), (fx + 0.325, 0.4, F + 0.045), (fx + 0.325, 0.52, F + 0.045), (fx + 0.325, 0.52, F)], 0.0095, 6, zu='keins')
    for y in (0.37, 0.55):      # Scharniere
        b.rohr([(fx - 0.302, y - 0.035, F + 0.016), (fx - 0.302, y + 0.035, F + 0.016)], 0.0125, 5)
    # Die Aschenschublade darunter
    mit(b, GUSS)
    with vorne(b, 0.198, F, fx):
        b.zug([(0, 0), (0, 0.012, 'v'), (-0.005, 0.017, 'n'), ('zu', 0.017)], Rechteck(0.27, 0.052, 0.01, 1))
        with b.bei(0, 0.016, 0):
            knopf(b, 0.017)
    # Das Backrohr in der Mitte: eine schwere Tür mit gegossenem Bild vom Berg, ein Thermometer, die Stange für das Tuch
    mit(b, GUSS)
    with vorne(b, 0.39, F, -0.125):
        u = Rechteck(0.73, 0.235, 0.022, 1)
        b.zug([(0, 0), (0, 0.018, 'v'), (-0.007, 0.025, 'n'), ('zu', 0.025)], u, nur='spiel')
        b.zug([(0, 0), (0, 0.018, 's'), (-0.007, 0.025, 'g'), (-0.036, 0.025, 's'), (-0.042, 0.018, 's'), ('zu', 0.018)], u, nur='hoch')
    if b.hoch:
        z = F + 0.018
        guss = lambda p, d: _guss(b, [(x - 0.125, y + 0.39) for x, y in p], z, d)
        for x, w, h, d in ((-0.4, 0.21, 0.09, 0.003), (0.42, 0.23, 0.1, 0.003), (-0.2, 0.2, 0.15, 0.0045), (0.24, 0.22, 0.17, 0.0045), (0.0, 0.27, 0.26, 0.006)):      # die Bergkette, jeder Gipfel ein Dreieck vor dem andern
            guss([(x - w, -0.13), (x + w, -0.13), (x + 0.02, -0.13 + h)], d)
        guss([(-0.62, -0.165), (0.62, -0.165), (0.62, -0.135), (-0.62, -0.135)], 0.0065)
        b.mit('stahl', farbe=0xa49d94, rau=0.42, strich='x', alt=0.5)      # blank gescheuert: der Schnee auf den Gipfeln
        for x, y, w, h in ((0.02, 0.13, 0.068, 0.066), (-0.18, 0.02, 0.048, 0.036), (0.26, 0.04, 0.05, 0.039)):
            with vorne(b, 0, z):
                b.zug([('zu', 0.004), (0, 0.004, 's'), (0, 0.0078, 'g'), (-0.002, 0.0085, 'g'), ('zu', 0.0085)], Vieleck([(px - 0.125, -(py + 0.39)) for px, py in ((x - w, y - h), (x + w * 0.93, y - h), (x, y))], 0.004, 3), nur='hoch')
        mit(b, GUSS)
        for w in range(12):      # die Sonne hinter dem Gipfel
            a = w / 11 * math.pi
            strich(b, 0x5a534c, [(-0.105 + math.cos(a) * 0.17, 0.44 + math.sin(a) * 0.115), (-0.105 + math.cos(a) * 0.3, 0.44 + math.sin(a) * 0.15)], 0.0035, z + 0.001, 0.6)
        for x in (-0.68, 0.43):
            for y in (0.2, 0.58):
                with vorne(b, y, F + 0.025, x):
                    niete(b, 0.009)
    with vorne(b, 0.3, F + 0.025, 0.48):
        b.mit('messing', rau=0.2, alt=0.4)
        b.dreh([(0.056, 0, 's'), (0.055, 0.008, 'g'), (0.048, 0.01, 's'), Wechsel('email', farbe=0xf6f1e4, rau=0.12), (0.047, 0.0075, 's'), (0, 0.0075)], 14, wichtig=1.6)
        if b.hoch:
            for i in range(9):
                w = 2.4 - i * 0.6 * 0.98
                b.mit('farbe', farbe=0xc62f28 if i > 6 else 0x2a2422, rau=0.5)
                with b.lage():
                    b.drehY(w + P2)
                    b.kasten(0.031, 0.007, -0.0011, 0.042, 0.0082, 0.0011, 0, nur='hoch')
            b.mit('farbe', farbe=0xc62f28, rau=0.4)
            with b.lage():
                b.drehY(0.7)
                b.kasten(-0.008, 0.0078, -0.0014, 0.033, 0.0095, 0.0014, 0, nur='hoch')
    with vorne(b, 0.575, F + 0.024, -0.125):
        stange(b, 1.1, 0.036, 0.0095, 5)
    # Zwei Schubladen rechts
    for y, h in ((0.262, 0.1), (0.508, 0.115)):
        mit(b, GUSS)
        with vorne(b, y, F, 1.25):
            u = Rechteck(0.49, h, 0.014, 1)
            b.zug([(0, 0), (0, 0.014, 'v'), (-0.006, 0.02, 'n'), ('zu', 0.02)], u, nur='spiel')
            b.zug([(0, 0), (0, 0.014, 's'), (-0.006, 0.02, 'g'), (-0.026, 0.02, 's'), (-0.031, 0.0145, 's'), ('zu', 0.0145)], u, nur='hoch')
            for s in (-1, 1):
                with b.bei(s * 0.25, 0.0155, 0):
                    knopf(b, 0.017)
    # Die Platte: blank gescheuerter Guss, darin die Ringe
    b.mit('gusseisen', rau=0.33, blank=0.85, farbe=0x3a3634)
    b.zug([(-0.012, 0.735, 's'), (0, 0.742, 's'), (0, 0.766, 'v'), (-0.009, 0.775, 'n'), ('zu', 0.775)], Rechteck(1.88, 0.411, 0.03, 1, 0, 0.411), wichtig=1.0)
    if b.hoch:
        b.mit('farbe', farbe=0x141110, rau=0.8)
        for x in (-0.92, -0.025, 0.83):      # die Fugen zwischen den Platten
            b.kasten(x - 0.0016, 0.77, 0.02, x + 0.0016, 0.7756, 0.8, 0, nur='hoch')
    for x in (-0.45, 0.4, 1.25):
        with b.bei(x, 0.775, 0.396):
            mit(b, EISEN)
            b.dreh([(0.203, 0, 's'), (0.198, 0.0195, 's'), (0.169, 0.0195, 's'), (0.164, 0, 's')], 18, nur='spiel')
            b.dreh([(0.203, 0, 's'), (0.2, 0.016, 'g'), (0.196, 0.02, 'n'), (0.171, 0.02, 'n'), (0.166, 0.016, 'g'), (0.164, 0, 's')], 80, nur='hoch')
            for r in (0.11, 0.055):
                b.dreh([(r + 0.026, -0.001, 's'), (r + 0.025, 0.004, 'g'), (r, 0.004, 'g'), (r - 0.002, -0.001, 's')], 48, nur='hoch')
    with b.bei(fx, 0.775, 0.376):      # der Deckel über dem Feuer
        mit(b, EISEN)
        b.dreh([(0.182, 0, 's'), (0.18, 0.007, 'g'), (0.165, 0.01, 'g'), Grob(2), (0, 0.012)], 16)
        b.rohr([(-0.04, 0.008, 0), (-0.038, 0.034, 0), (0.038, 0.034, 0), (0.04, 0.008, 0)], 0.0065, 5, zu='keins')
    # Die Messingstange davor
    with vorne(b, 0.672, F + 0.012, 0):
        b.mit('messing', rau=0.15, alt=0.3)
        b.rohr([(-1.8, 0.07, 0), (1.8, 0.07, 0)], 0.0135, 8)
        for x in (-1.72, 0, 1.72):
            with b.bei(x, 0, 0):
                b.dreh([(0.024, 0, 's'), (0.022, 0.006, 'g'), (0.011, 0.014, 'g'), (0.011, 0.07, 's')], 6)
        for s in (-1, 1):
            with b.bei(s * 1.8, 0.07, 0):
                b.kugel(0.021, 6, 3)


def _guss(b, punkte, z, dick):
    """Eine gegossene Form auf einer Ofentür, die Kanten weich."""
    if b.hoch:
        mit(b, GUSS)
        with vorne(b, 0, z):
            b.zug([('zu', 0), (0, 0, 's'), (0, dick * 0.6, 'g'), (-dick * 0.7, dick, 'g'), ('zu', dick)], Vieleck([(x, -y) for x, y in punkte], 0.006, 4), nur='hoch')


@S.modell(kachel=256, aus=0.008, offen=0.2)
def ofenrohr(b):
    """Das Rohr des Holzofens: Es beginnt bei y = 0 auf der Platte (Halbmesser 0.095), macht ein Knie und geht bei y = 1.34 nach hinten in die Wand (z −0.2)."""
    b.mit('stahl', farbe=0x37322f, rau=0.4, strich='y', alt=0.7, fleck=0.7)
    b.dreh([(0.135, 0, 's'), (0.128, 0.012, 'g'), (0.106, 0.03, 'g'), (0.0975, 0.06, 's')], 12)
    b.dreh([(0.0962, 0.05, 's'), (0.0962, 1.095, 's')], 12, nur='spiel')
    b.dreh([(0.0955, 0.05, 's'), (0.0955, 0.52, 's'), (0.1, 0.525, 'g'), (0.1, 0.548, 'g'), (0.0955, 0.553, 's'), (0.0955, 1.06, 's'), (0.1, 1.065, 'g'), (0.1, 1.09, 'g'), (0.0955, 1.095, 's')], 72, nur='hoch')
    b.rohr([(0, 1.085, 0), (0, 1.17, 0), (0, 1.26, -0.03), (0, 1.32, -0.095), (0, 1.34, -0.2)], 0.0955, 12, zu='keins')
    mit(b, EISEN)
    with vorne(b, 0.8, 0.094):      # die Klappe
        b.dreh([(0.014, 0, 's'), (0.014, 0.018, 's'), (0.008, 0.022, 'g'), (0.008, 0.04, 's'), (0, 0.042)], 8)
        b.kasten(-0.05, 0.028, -0.007, 0.05, 0.036, 0.007, 0.002)
    if b.hoch:
        for y in (0.3, 0.92):
            for i in range(3):
                with b.lage():
                    b.schieb(0, y + (i - 1) * 0.05, 0).drehY(0.5).schieb(0.0955, 0, 0).drehZ(-P2)
                    niete(b, 0.006)


def _blaufront(b, bx, by, dick=0.024):
    """Gestrichene Front mit einer hellen Linie: Rahmen, Kehle, Füllung. Schaut nach +y."""
    wie = dict(farbton=1, maser='y', rau=0.32, abrieb=0.35)
    b.mit('gestrichen', farbe=HELL, **wie)
    u, r = Rechteck(bx, by), 0.05
    b.zug([(0, 0), (0, dick - 0.004, 'v'), (-0.004, dick, 'n'), ('zu', dick)], u, nur='spiel')
    b.zug([(0, 0), (0, dick - 0.004, 'v'), (-0.004, dick, 'n'), (-r + 0.004, dick, 's'), (-r, dick - 0.0055, 's'), (-r - 0.018, dick - 0.0055, 's'), (-r - 0.026, dick - 0.0005, 'g'), ('zu', dick - 0.0005)], u, nur='hoch')
    b.mit('gestrichen', farbe=0xf8ecd0, maser='y', rau=0.4, abrieb=0.15)      # die Linie steht ein wenig vor, sonst liegt sie im Schatten der Kehle und wird oliv
    b.zug([(-r + 0.003, dick - 0.0052, 's'), (-r + 0.002, dick + 0.0004, 'g'), (-r - 0.0155, dick + 0.0004, 'g'), (-r - 0.0165, dick - 0.0052, 's')], u, nur='hoch')


@S.modell(kachel=240, aus=0.007, offen=0.55)
def tuerblau(b):
    """Schranktür der Hütte: gestrichen (Farbe nach Wunsch), mit heller Linie und Messingknopf. 0.6 breit, 0.52 hoch, unten bei y = 0. rand [0.1, 0.17]."""
    with vorne(b, 0.26):
        _blaufront(b, 0.3, 0.26); baender(b, 0.3, 0.26)
        with b.bei(0.274, 0.024, -0.12):
            knopf(b, 0.0165)


@S.modell(kachel=208, aus=0.007, offen=0.55)
def ladeblau(b):
    """Schublade dazu: 0.6 breit, 0.25 hoch, zwei Messingknöpfe."""
    with vorne(b, 0.125):
        _blaufront(b, 0.3, 0.125)
        for s in (-1, 1):
            with b.bei(s * 0.14, 0.0235, 0):
                knopf(b, 0.0165)


@S.modell(kachel=448, aus=0.008, offen=0.5)
def arvenplatte(b):
    """Die Platte der Insel aus Arvenholz: 2.9 breit, 0.9 tief, 0.055 dick, unten bei y = 0, die Mitte im Ursprung."""
    d = 0.055
    if b.hoch:
        r, z, breit = np.random.default_rng(5), -0.45, (0.19, 0.16, 0.2, 0.17, 0.18)
        for i, w in enumerate(breit):
            h = r.uniform(0.92, 1.06)
            b.mit('holz', **{**ARVE, 'farbe': tuple(min(255, c * h) for c in (214, 160, 98))})
            b.kasten(-1.45, 0, z + 0.0005, 1.45, d - 0.0004 * (i % 2), z + w - 0.0005, 0.0045, ohne='u', nur='hoch')
            z += w
        b.mit('holz', farbe=0x8a5a30, maser='z', rau=0.5)
        for x in (-1.36, 1.36):      # Grätleisten schauen als Zapfen heraus
            for q in (-0.36, -0.18, 0, 0.17, 0.35):
                b.kasten(x - 0.014, d - 0.002, q - 0.014, x + 0.014, d + 0.0009, q + 0.014, 0.001, nur='hoch')
        b.mit('farbe', farbe=0x8f5f34, rau=0.7)
        for i in range(30):      # Messerspuren
            x, q, w, l = r.uniform(-1.3, 1.3), r.uniform(-0.38, 0.38), r.uniform(-0.6, 0.6), r.uniform(0.03, 0.1)
            b.rohr([(x - l * math.cos(w), d - 0.0002, q - l * math.sin(w)), (x + l * math.cos(w), d - 0.0002, q + l * math.sin(w))], [0.0002, 0.0006], 6, nur='hoch')
    else:
        b.mit('holz')
        for s in (-1, 1):      # zwei Hälften: doppelt so viele Bildpunkte
            b.flaeche(lambda u, v, s=s: np.stack([(u + (s - 1) / 2) * 1.445, np.full(np.shape(u), d), (0.5 - v) * 0.89], -1), 1, 1, eben=((1, 0, 0), (0, 0, -1)), wichtig=1.2)
        b.zug([(0, 0, 's'), (0, d - 0.005, 'v'), (-0.005, d, 'n')], Rechteck(1.45, 0.45, 0, 1), wichtig=0.8)


@S.modell(kachel=384, aus=0.01, offen=0.25)
def tischgestell(b):
    """Das Gestell der Insel: sechs Beine, unten ein Tablar (Oberkante 0.235), oben die Zarge. 2.78 breit, 0.78 tief, 0.7 hoch, die Mitte im Ursprung."""
    b.mit('holz', **{**ARVE, 'maser': 'y', 'farbe': 0xcb9455})
    for x in (-1.33, 0, 1.33):
        for z in (-0.33, 0.33):
            with b.bei(x, 0, z):
                b.zug([(0.012, 0, 's'), (0.012, 0.085, 's'), (0, 0.1, 's'), (0, 0.7, 's')], Rechteck(0.05, 0.05, 0.008, 1))
    b.mit('holz', **{**ARVE, 'farbe': 0xd3a064})
    for z in (-0.35, 0.35):
        b.kasten(-1.33, 0.6, z - 0.016, 1.33, 0.7, z + 0.016, 0.004, ohne='o', wichtig=0.9)
    for x in (-1.35, 1.35):
        b.kasten(x - 0.016, 0.6, -0.33, x + 0.016, 0.7, 0.33, 0.004, ohne='o', wichtig=0.6)
    b.kasten(-1.36, 0.2, -0.36, 1.36, 0.235, 0.36, 0.004, wichtig=0.6)
    if b.hoch:
        b.mit('farbe', farbe=0x7a4e28, rau=0.8)
        for z in (-0.18, 0, 0.18):
            b.kasten(-1.358, 0.232, z - 0.0012, 1.358, 0.2354, z + 0.0012, 0, nur='hoch')
        for x in (-1.33, 0, 1.33):
            for y in (0.63, 0.67):
                with vorne(b, y, 0.3805, x):
                    b.mit('holz', farbe=0x8a5a30, maser='y', rau=0.5); b.dreh([(0.01, 0, 's'), (0.0095, 0.0012, 'g'), (0, 0.0014)], 20, nur='hoch')


# ---------- Email, Blech, Geschirr ----------
@S.modell(kachel=224, aus=0.006, offen=0.03)
def emailtopf(b):
    """Topf aus Email mit weissem Rand und Deckel: Halbmesser 0.14 (mit Griffen 0.19), 0.21 hoch, steht auf y = 0. Die Farbe gibt der Raum."""
    r, h = 0.14, 0.135
    ton = dict(farbe=HELL, farbton=1, rau=0.1, abrieb=0.3)
    b.mit('email', **ton)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.12), (r * 0.9, 0, 's'), Grob(1), Wechsel(wichtig=1), (r, 0.014, 'g'), (r, h - 0.006, 'g'), Wechsel('email', farbe=0xf4f0e6, rau=0.12, abrieb=0.35), (r * 1.055, h + 0.001, 'g'), (r * 1.06, h + 0.008, 'g'), (r * 1.01, h + 0.012, 's'),
            Wechsel('email', **ton), (r * 0.985, h + 0.018, 'g'), (r * 0.7, h + 0.036, 'g'), (r * 0.2, h + 0.047, 's'), Grob(2), (0, h + 0.048)], 14)
    b.mit('kunststoff', farbe=0x1d1a1a, rau=0.3)
    with b.bei(0, h + 0.046, 0):
        b.dreh([(0.01, 0, 's'), (0.01, 0.008, 'g'), (0.022, 0.018, 'g'), (0.019, 0.028, 'g'), (0, 0.031)], 8)
    b.mit('email', **ton)
    for s in (-1, 1):
        with b.lage():
            b.mass(s, 1, 1)
            b.rohr(bogen([(r - 0.004, h * 0.76, 0.042), (r + 0.036, h * 0.82, 0.036), (r + 0.048, h * 0.82, 0), (r + 0.036, h * 0.82, -0.036), (r - 0.004, h * 0.76, -0.042)], 6), 0.0085, 5, zu='keins', breit=1.4)


@S.modell(kachel=176, aus=0.005, offen=0.05)
def wasserkessel(b):
    """Bauchiger Wasserkessel, die Tülle zeigt nach +x: Halbmesser 0.105, 0.25 hoch mit Bügel. Die Farbe gibt der Raum."""
    ton = dict(farbe=HELL, farbton=1, rau=0.1, abrieb=0.25)
    b.mit('email', **ton)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.12), (0.078, 0, 's'), Grob(1), Wechsel(wichtig=1), (0.1, 0.02, 'g'), (0.106, 0.06, 'g'), (0.092, 0.11, 'g'), (0.056, 0.142, 'g'), (0.05, 0.148, 's'), (0.045, 0.154, 'g'), (0.02, 0.163, 'g'), Grob(2), (0, 0.165)], 12)
    b.rohr([(0.085, 0.06, 0), (0.128, 0.086, 0), (0.15, 0.125, 0), (0.166, 0.14, 0)], [0.028, 0.019, 0.014, 0.0145], 7, zu='ende')
    b.mit('kunststoff', farbe=0x1d1a1a, rau=0.3)
    with b.bei(0, 0.163, 0):
        b.kugel(0.0145, 7, 4)
    mit(b, EISEN)
    b.rohr(bogen([(-0.078, 0.12, 0), (-0.098, 0.19, 0), (-0.05, 0.243, 0), (0.05, 0.243, 0), (0.098, 0.19, 0), (0.078, 0.12, 0)], 9), [0.0055, 0.0055, 0.006, 0.011, 0.0125, 0.0125, 0.011, 0.006, 0.0055, 0.0055], 6, zu='keins')


@S.modell(kachel=192, aus=0.005, offen=0.05)
def kaffeekanne(b):
    """Hohe Kanne aus Email mit Henkel (−x) und Schnabel (+x): Halbmesser 0.075, 0.24 hoch. Die Farbe gibt der Raum."""
    ton = dict(farbe=HELL, farbton=1, rau=0.1, abrieb=0.3)
    b.mit('email', **ton)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.12), (0.074, 0, 's'), Grob(1), Wechsel(wichtig=1), (0.078, 0.01, 'g'), (0.072, 0.08, 'g'), (0.057, 0.17, 'g'), Wechsel('email', farbe=0xf4f0e6, rau=0.12, abrieb=0.35), (0.06, 0.176, 'g'), (0.059, 0.184, 's'),
            Wechsel('email', **ton), (0.054, 0.19, 'g'), (0.036, 0.206, 'g'), (0.012, 0.212, 's'), Grob(2), (0, 0.213)], 12)
    b.rohr([(0.06, 0.055, 0), (0.1, 0.085, 0), (0.118, 0.135, 0), (0.14, 0.168, 0)], [0.024, 0.017, 0.012, 0.011], 6, zu='ende')
    b.rohr(bogen([(-0.056, 0.17, 0), (-0.1, 0.165, 0), (-0.118, 0.12, 0), (-0.098, 0.06, 0), (-0.071, 0.04, 0)], 7), 0.0085, 5, zu='keins', breit=1.5)
    b.mit('kunststoff', farbe=0x1d1a1a, rau=0.3)
    with b.bei(0, 0.211, 0):
        b.dreh([(0.006, 0, 's'), (0.006, 0.006, 'g'), (0.0145, 0.014, 'g'), (0.012, 0.024, 'g'), (0, 0.027)], 7)


@S.modell(kachel=112, aus=0.004, offen=0.1)
def tasse(b):
    """Rote Tasse mit weissem Kreuz (schaut nach +z), der Henkel zeigt nach +x: Halbmesser 0.042, 0.085 hoch."""
    r, h = 0.042, 0.085
    b.mit('email', farbe=ROT, rau=0.1, abrieb=0.25)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (r * 0.9, 0, 's'), (r, 0.007, 'g'), (r, h - 0.004, 'g'), Wechsel('email', farbe=0xf4f0e6, rau=0.12), (r + 0.0015, h, 'g'), (r - 0.003, h + 0.001, 'g'), Wechsel('email', farbe=0xf4f0e6, rau=0.12, wichtig=0.6), (r - 0.0045, h - 0.006, 's'), (r - 0.006, 0.014, 's'), (0, 0.012)], 12)
    b.mit('email', farbe=ROT, rau=0.1, abrieb=0.25)
    b.rohr(bogen([(r - 0.002, h * 0.8, 0), (r + 0.026, h * 0.8, 0), (r + 0.028, h * 0.34, 0), (r - 0.002, h * 0.24, 0)], 5), 0.0062, 5, zu='keins', breit=1.3)
    rundkreuz(b, r, h * 0.5, 0.018)


@S.modell(kachel=144, aus=0.004, offen=0.05)
def dose(b):
    """Rote Vorratsdose mit weissem Kreuz und Deckel: Halbmesser 0.056, 0.15 hoch."""
    r, h = 0.056, 0.105
    b.mit('email', farbe=ROT, rau=0.12, abrieb=0.35)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (r * 0.94, 0, 's'), (r, 0.006, 'g'), (r, h, 's'), Wechsel('email', farbe=0xf4f0e6, rau=0.12), (r + 0.003, h + 0.001, 's'), (r + 0.003, h + 0.013, 'g'), Wechsel('email', farbe=ROT, rau=0.12), (r - 0.001, h + 0.018, 'g'), (r * 0.5, h + 0.026, 'g'), (0.008, h + 0.028, 's'), (0.0135, h + 0.039, 'g'), (0.01, h + 0.046, 'g'), (0, h + 0.048)], 12)
    rundkreuz(b, r, h * 0.52, 0.024)


@S.modell(kachel=144, aus=0.005, offen=0.12)
def kreuztopf(b):
    """Weisser Topf mit rotem Kreuz und zwei Henkeln, voll Erde (für das Edelweiss): Halbmesser 0.07, 0.1 hoch, die Erde bei y = 0.088."""
    r, h = 0.07, 0.1
    b.mit('email', farbe=0xf3efe5, rau=0.13, abrieb=0.3)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (r * 0.74, 0, 's'), (r * 0.8, 0.008, 'g'), (r * 0.98, h * 0.6, 'g'), (r, h - 0.004, 'g'), Wechsel('email', farbe=ROT, rau=0.14), (r + 0.003, h, 'g'), (r - 0.004, h + 0.001, 's'), Wechsel('schwammig', farbe=0x3a2618, poren=120, wichtig=0.6), (r - 0.006, h - 0.012, 's'), (0, h - 0.01)], 12)
    b.mit('email', farbe=0xf3efe5, rau=0.13, abrieb=0.3)
    for s in (-1, 1):
        with b.lage():
            b.mass(s, 1, 1)
            b.rohr(bogen([(r * 0.95, h * 0.82, 0), (r + 0.026, h * 0.8, 0), (r + 0.024, h * 0.45, 0), (r * 0.9, h * 0.38, 0)], 4), 0.006, 5, zu='keins', breit=1.3)
    rundkreuz(b, r * 0.965, h * 0.5, 0.024, farbe=ROT)


@S.modell(kachel=224, aus=0.006, offen=0.7)
def edelweiss(b):
    """Ein Strauss Edelweiss zum Einstecken: Die Stiele beginnen bei y = 0, rund 0.24 hoch und 0.26 breit. Sieben Sterne aus wolligen Blättern."""
    r = np.random.default_rng(11)
    ort = [(0.0, 0.225, 0.01, 1.0), (0.075, 0.19, 0.035, 0.95), (-0.07, 0.196, 0.04, 0.95), (0.03, 0.16, 0.088, 0.9), (-0.045, 0.152, 0.082, 0.85), (0.095, 0.15, -0.035, 0.85), (-0.095, 0.15, -0.03, 0.85)]
    for i, (x, y, z, g) in enumerate(ort):
        b.mit('farbe', farbe=0x6f9455, rau=0.7)
        b.rohr([(x * 0.12, 0, z * 0.12), (x * 0.65, y * 0.6, z * 0.65), (x, y, z)], 0.0032, 3, zu='keins', wichtig=0.4)
        with b.lage():
            b.schieb(x, y, z).drehY(math.atan2(x, z + 0.06)).drehX(0.5 + 1.6 * math.hypot(x, z)).drehY(r.uniform(0, 6)).mass(g)
            for k in range(8):
                l = 0.05 if k % 2 else 0.041
                b.mit('tuch', farbe=0xf7f5ea, rau=0.9)
                with b.lage():
                    b.drehY(k * TAU / 8)
                    b.flaeche(lambda u, v, l=l: np.stack([(u - 0.5) * 0.026 * np.sin(np.pi * (0.16 + 0.8 * v)) * (1 + 0 * u), 0.004 + 0.011 * np.sin(v * 2.2) - 0.012 * v * v + 0.004 * (1 - (2 * u - 1) ** 2), v * l], -1), 1, [0, 0.55, 1], fein=(10, 14), wichtig=1.4, wende=True)
            b.mit('schwammig', farbe=0xf2c437, poren=420)
            b.dreh([(0.0135, 0.004, 's'), (0, 0.0135)], 7, wichtig=1.4)
    b.mit('schale', farbe=0x7d9c62, zweite=0x5f7f49, rau=0.75, beulen=0.0004, streifen=0.5)
    for i in range(7):      # schmale Blätter am Fuss
        with b.lage():
            b.drehY(i * TAU / 7 + 0.3)
            b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.03 * np.sin(np.pi * (0.2 + 0.78 * v)), 0.012 + 0.11 * v - 0.07 * v * v, 0.012 + 0.1 * v], -1), 1, [0, 0.5, 1], fein=(8, 14), wichtig=0.8, wende=True)


@S.modell(kachel=288, aus=0.012, offen=0.25)
def eierkorb(b):
    """Geflochtener Korb mit Bügel, voll Eier: Halbmesser 0.185, 0.31 hoch, steht auf y = 0."""
    aussen = kurve([0, 0.05, 0.115], [0.13, 0.158, 0.176])
    b.mit('holz', farbe=0xb98a48, maser='y', rau=0.7)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.13, 0, 's'), (0.158, 0.05, 'g'), (0.176, 0.112, 's'), Wechsel(wichtig=0.8), (0.187, 0.118, 'g'), (0.186, 0.132, 'g'), (0.17, 0.136, 'g'), (0.162, 0.12, 's'), Wechsel('tuch', farbe=0xe9dcc0, wichtig=0.5), (0.13, 0.075, 'g'), (0, 0.066)], 16)
    if b.hoch:
        n = 22
        for j in range(8):
            y = 0.009 + j * 0.0138
            r = float(aussen(y)); w = np.linspace(0, TAU, n * 6 + 1)
            b.mit('holz', farbe=(0xc79a54, 0xb98a46, 0xa8793a)[j % 3], maser='x', rau=0.6)
            b.rohr([(math.cos(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2))), y, math.sin(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2)))) for a in w], 0.0072, 8, zu='keins', eckig=True, nur='hoch')
        for k in range(2):
            w = np.linspace(0, TAU, 201)
            b.rohr([(math.cos(a) * (0.178 + 0.007 * math.cos(18 * a + k * math.pi)), 0.125 + 0.007 * math.sin(18 * a + k * math.pi), math.sin(a) * (0.178 + 0.007 * math.cos(18 * a + k * math.pi))) for a in w], 0.0078, 8, zu='keins', eckig=True, nur='hoch')
    b.mit('holz', farbe=0xa8793a, maser='x', rau=0.6)
    b.rohr([(math.cos(w) * 0.177, 0.124 + math.sin(w) * 0.185, 0) for w in np.linspace(0, math.pi, 9)], 0.0095, 4, zu='keins', breit=1.4)
    r = np.random.default_rng(7)
    for i in range(9):      # Eier: vorne und oben sieht man sie, darunter liegt das Tuch
        w, q = i * 2.4, 0.0 if not i else 0.062 + 0.034 * (i % 2)
        b.mit('schale', farbe=(0xf3e8d4, 0xd9a877, 0xe6c49c)[i % 3], zweite=(0xe6d6bc, 0xc08a58, 0xd6ad80)[i % 3], rau=0.42, beulen=0.0002, punkte=0.15)
        with b.lage():
            b.schieb(math.cos(w) * q, 0.106 + (0.028 if not i else 0.008 * (i % 3)), math.sin(w) * q).drehY(r.uniform(0, 6)).drehX(r.uniform(-0.9, 0.9)).mass(0.8, 1.06, 0.8)
            b.kugel(0.041, 7, 3, von=-0.28)


# ---------- An den Wänden ----------
@S.modell(kachel=112, aus=0.004, offen=0.5)
def wimpel(b):
    """Ein roter Wimpel mit weissem Kreuz, von beiden Seiten: 0.2 breit, 0.24 lang, hängt von y = 0."""
    b.mit('tuch', farbe=ROT, rau=0.85)
    with vorne(b):
        b.zug([('zu', -0.003), (0, -0.003, 's'), (0, 0.003, 's'), ('zu', 0.003)], Vieleck([(0.1, 0), (-0.1, 0), (0, 0.24)]))
    if b.hoch:
        for z, d in ((0.003, 0.0008), (-0.0038, 0.0008)):
            for x0, y0, x1, y1 in arme(0.044, 0.0145):
                b.mit('tuch', farbe=0xf8f4ea, rau=0.85).kasten(x0, -0.078 + y0, z, x1, -0.078 + y1, z + d, 0, nur='hoch')


@S.modell(kachel=144, aus=0.006, offen=0.45)
def topflappen(b):
    """Gesteppter Topflappen mit Kreuz, hängt an einer Ecke am Haken: Der Haken steckt bei y = 0 in der Wand (z = 0), darunter 0.28 hoch."""
    mit(b, EISEN)
    b.rohr([(0, 0.012, 0), (0, 0.004, 0.03), (0, 0.016, 0.042)], 0.004, 4, zu='ende')
    with b.lage():
        b.schieb(0, -0.124, 0.014).drehZ(math.pi / 4).drehX(-0.02)
        with vorne(b):
            b.mit('tuch', farbe=ROT, rau=0.9)
            b.zug([('zu', 0), (0, 0, 's'), (0.001, 0.008, 'g'), (-0.006, 0.015, 'g'), ('zu', 0.015)], Rechteck(0.094, 0.094, 0.02, 2))
        if b.hoch:
            b.mit('tuch', farbe=0xf4eee0, rau=0.9)
            b.rohr([(-0.09, -0.09, 0.012), (0.09, -0.09, 0.012), (0.09, 0.09, 0.012), (-0.09, 0.09, 0.012), (-0.09, -0.09, 0.012)], 0.0055, 8, zu='keins', nur='hoch')
            b.mit('tuch', farbe=0x9c211c, rau=0.9)
            for i in range(-3, 4):      # Steppnähte
                b.rohr([(i * 0.024, -0.086, 0.0148), (i * 0.024, 0.086, 0.0148)], 0.0011, 6, nur='hoch'); b.rohr([(-0.086, i * 0.024, 0.0148), (0.086, i * 0.024, 0.0148)], 0.0011, 6, nur='hoch')
            with b.lage():
                b.drehZ(-math.pi / 4)
                for x0, y0, x1, y1 in arme(0.05, 0.0165):
                    b.mit('tuch', farbe=0xf8f4ea, rau=0.9).kasten(x0, y0, 0.0145, x1, y1, 0.0172, 0, nur='hoch')


@S.modell(kachel=192, aus=0.006, offen=0.25)
def kochbesteck(b):
    """Vier Werkzeuge an einer Eisenstange: 0.5 breit, die Stange bei y = 0, die Wand bei z = 0, 0.46 lang."""
    mit(b, EISEN)
    b.rohr([(-0.25, 0, 0.03), (0.25, 0, 0.03)], 0.0065, 6)
    for x in (-0.2, 0.2):
        b.rohr([(x, 0, 0.0), (x, 0, 0.03)], 0.005, 4, zu='keins')
    for i, x in enumerate((-0.165, -0.055, 0.055, 0.165)):
        z = 0.034
        b.mit('stahl', farbe=0xb7b1a9, rau=0.24, strich='y', alt=0.5)
        b.rohr([(x, 0.004, z + 0.004), (x, -0.012, z + 0.012), (x, -0.03, z)], 0.003, 4, zu='keins', wichtig=0.5)
        b.rohr([(x, -0.16, z), (x, -0.31, z)], 0.0042, 5, zu='keins', wichtig=0.7)
        b.mit('holz', farbe=0x7a4a2a, maser='y', rau=0.35)
        b.rohr([(x, -0.026, z), (x, -0.1, z), (x, -0.165, z)], [0.008, 0.0105, 0.008], 6)
        b.mit('stahl', farbe=0xb7b1a9, rau=0.22, strich='y', alt=0.5)
        if i == 0:      # Kelle
            with b.lage():
                b.schieb(x, -0.345, z + 0.022).drehX(-0.5); b.dreh([(0, -0.03), (0.026, -0.022, 'g'), (0.042, 0.0, 's'), (0.039, 0.0, 's'), (0.022, -0.018, 'g'), (0, -0.026)], 10)
        elif i == 1:      # Fleischgabel
            for s in (-1, 1):
                b.rohr([(x, -0.305, z), (x + s * 0.013, -0.325, z), (x + s * 0.013, -0.43, z + 0.004)], [0.0042, 0.0042, 0.0016], 4, zu='ende')
        else:      # Schaufel und Schaumkelle
            with vorne(b, -0.37, z - 0.003, x):
                b.zug([('zu', 0), (0, 0, 's'), (0, 0.005, 's'), ('zu', 0.005)], Rechteck(0.034, 0.064, 0.012, 1) if i == 2 else Rechteck(0.042, 0.042, 0.0415, 3))
                b.mit('farbe', farbe=0x3a2c22, rau=0.9)
                if i == 2:
                    for q in (-0.016, 0, 0.016):
                        b.kasten(q - 0.0035, 0.004, -0.02, q + 0.0035, 0.0056, 0.045, 0, nur='hoch')
                else:
                    for q in range(12):
                        with b.bei(math.cos(q * 2.4) * 0.0088 * math.sqrt(q), 0.0044, math.sin(q * 2.4) * 0.0088 * math.sqrt(q)):
                            b.dreh([(0.0036, 0, 's'), (0.0036, 0.001, 's'), (0, 0.001)], 14, nur='hoch')


@S.modell(kachel=224, aus=0.008, offen=0.25)
def laterne(b):
    """Stalllaterne: Sie hängt mit ihrem Ring bei y = 0, unten bei −0.36. Das Glas (Halbmesser 0.066, y −0.29 bis −0.12) leuchtet und steht im Raum."""
    mit(b, EISEN)
    b.rohr([(math.cos(w) * 0.022, -0.022 + math.sin(w) * 0.022, 0) for w in np.linspace(0, TAU, 7)], 0.0038, 4, zu='keins')
    with b.bei(0, -0.36, 0):
        b.dreh([(0, 0), (0.07, 0, 's'), (0.092, 0.012, 'g'), (0.094, 0.035, 'g'), (0.08, 0.05, 'g'), (0.072, 0.07, 's'), (0.05, 0.072, 's')], 10)
        b.dreh([(0.05, 0.238, 's'), (0.078, 0.236, 's'), (0.116, 0.24, 's'), (0.118, 0.246, 'g'), (0.07, 0.275, 'g'), (0.05, 0.285, 's'), (0.052, 0.305, 'g'), (0.03, 0.318, 'g'), (0.008, 0.32, 's')], 10)
        for i in range(4):
            w = i * P2 + 0.4
            c, s = math.cos(w), math.sin(w)
            b.rohr([(c * 0.082, 0.05, s * 0.082), (c * 0.09, 0.145, s * 0.09), (c * 0.08, 0.24, s * 0.08)], 0.0045, 4, zu='keins', wichtig=0.6)
        for y in (0.115, 0.175):
            b.dreh([(0.0885, y - 0.0035, 's'), (0.093, y, 'g'), (0.0885, y + 0.0035, 's')], 10, wichtig=0.5)
    b.mit('messing', rau=0.2, alt=0.5)
    with b.lage():
        b.schieb(0.088, -0.332, 0.03).drehZ(-P2)
        b.dreh([(0.005, 0, 's'), (0.005, 0.02, 's'), (0.013, 0.022, 's'), (0.013, 0.028, 's'), (0, 0.028)], 7)


@S.modell(kachel=96, aus=0.005, offen=0.35)
def laternenarm(b):
    """Geschmiedeter Arm für eine Laterne: die Platte an der Wand (z = 0), der Haken bei z = 0.18, y = 0."""
    mit(b, EISEN)
    with vorne(b, 0.0):
        b.zug([(0, 0, 's'), (0, 0.006, 's', 0.002), ('zu', 0.006)], Rechteck(0.024, 0.09, 0.012, 2))
    b.rohr(bogen([(0, 0.05, 0.004), (0, 0.075, 0.08), (0, 0.055, 0.16), (0, 0.01, 0.182), (0, -0.004, 0.17)], 7), 0.0068, 5, zu='ende')
    b.rohr(bogen([(0, -0.06, 0.004), (0, -0.03, 0.05), (0, 0.03, 0.085), (0, 0.062, 0.11)], 4), 0.0055, 4, zu='keins')
    if b.hoch:
        for y in (-0.065, 0.068):
            with vorne(b, y, 0.006):
                schraube(b, 0.0075, 0.5, EISEN)


@S.modell(kachel=224, aus=0.008, offen=0.5)
def vorhang(b):
    """Kurzer karierter Vorhang oben am Fenster: 1.0 breit, 0.19 lang, hängt an einer Stange bei y = 0 (z 0.03 vor der Wand). rand 0.05."""
    def tuch(u, v):
        f = np.sin(u * TAU * 7) * 0.7 + np.sin(u * TAU * 3.1 + 1) * 0.3
        return np.stack([(u - 0.5), 0.012 - v * 0.2 + 0.006 * np.sin(u * TAU * 3.5) * v, 0.045 + 0.013 * f * (0.45 + 0.55 * v)], -1)
    b.mit('karostoff', feld=0.026)
    b.flaeche(tuch, 28, [0, 1], fein=(224, 24), wende=True)
    mit(b, EISEN)
    b.rohr([(-0.52, 0, 0.03), (0.52, 0, 0.03)], 0.0065, 5)


@S.modell(kachel=224, aus=0.01, offen=0.35)
def skijacke(b):
    """Eine Skijacke am Haken: 0.5 breit, 0.7 lang, hängt von y = 0, der Rücken an der Wand (z = 0). Die Farbe gibt der Raum."""
    ton = dict(farbe=HELL, farbton=1, rau=0.6, faden=420)
    b.mit('tuch', **ton)
    with b.bei(0, -0.68, 0.075):
        b.zug([(-0.012, 0, 's'), (0, 0.03, 'g'), (-0.006, 0.36, 'g'), (-0.01, 0.52, 'g'), (-0.075, 0.635, 'g'), (-0.115, 0.66, 's'), ('zu', 0.66)], Rechteck(0.205, 0.072, 0.05, 2))
    for s in (-1, 1):
        b.mit('tuch', **ton)
        b.rohr([(s * 0.13, -0.075, 0.07), (s * 0.205, -0.2, 0.072), (s * 0.232, -0.38, 0.08), (s * 0.226, -0.54, 0.095)], [0.06, 0.063, 0.057, 0.048], 7, zu='ende')
        b.mit('gummi', farbe=0x1c1b1d)
        b.rohr([(s * 0.226, -0.53, 0.094), (s * 0.225, -0.555, 0.096)], 0.0495, 7, zu='ende', wichtig=0.6)
    b.mit('tuch', farbe=HELL, farbton=1, rau=0.6, faden=420)
    b.rohr([(-0.075, -0.05, 0.075), (-0.055, -0.02, 0.125), (0.055, -0.02, 0.125), (0.075, -0.05, 0.075)], 0.028, 6)
    if b.hoch:
        for y in (-0.2, -0.32, -0.44, -0.56):      # Steppkanten
            b.mit('farbe', farbe=0x5a5a5a, farbton=1, rau=0.8)
            b.zug([(0.001, y - 0.004, 's'), (0.0014, y, 'g'), (0.001, y + 0.004, 's')], Rechteck(0.203, 0.071, 0.05, 6, 0, 0.075), nur='hoch')
        b.mit('stahl', farbe=0xc8c2b8, rau=0.25, alt=0.4); b.kasten(-0.0045, -0.67, 0.145, 0.0045, -0.06, 0.1505, 0.001, nur='hoch')
        b.mit('tuch', farbe=0xf4efe4, rau=0.7); b.kasten(-0.2, -0.29, 0.143, 0.2, -0.235, 0.1484, 0.001, nur='hoch')


@S.modell(kachel=160, aus=0.006, offen=0.25)
def muetze(b):
    """Gestrickte rote Mütze mit weissem Bommel: Halbmesser 0.1, 0.2 hoch, steht auf y = 0."""
    b.mit('tuch', farbe=ROT, rau=0.95, faden=260)
    b.dreh([(0.098, 0, 's'), Wechsel('tuch', farbe=0xf4eee0, rau=0.95, faden=260), (0.107, 0.006, 'g'), (0.107, 0.036, 'g'), Wechsel('tuch', farbe=ROT, rau=0.95, faden=260), (0.099, 0.042, 's'), (0.098, 0.08, 'g'), (0.07, 0.125, 'g'), (0.02, 0.145, 'g'), (0, 0.147)], 12)
    if b.hoch:
        for i in range(48):
            w = i / 48 * TAU
            b.mit('tuch', farbe=0xf4eee0, rau=0.95, faden=260).rohr([(math.cos(w) * 0.107, 0.005, math.sin(w) * 0.107), (math.cos(w) * 0.108, 0.037, math.sin(w) * 0.108)], 0.0042, 6, nur='hoch')
            if i % 6 == 0:
                for k, (dw, y) in enumerate(((0, 0.066), (0.07, 0.074), (-0.07, 0.074), (0.07, 0.058), (-0.07, 0.058), (0, 0.083), (0, 0.05))):
                    with b.bei(math.cos(w + dw) * 0.0985, y, math.sin(w + dw) * 0.0985):
                        b.kugel(0.0042, 8, 6, nur='hoch')
    b.mit('schwammig', farbe=0xf6f1e6, poren=190)
    with b.bei(0, 0.172, 0):
        b.kugel(0.036, 8, 4)


@S.modell(kachel=256, aus=0.006, offen=0.3)
def altski(b):
    """Zwei alte Holzski, gekreuzt an der Wand (z = 0): 1.05 breit, 1.75 hoch, die Mitte im Ursprung."""
    for k, s in enumerate((-1, 1)):
        with b.lage():
            b.schieb(0, -0.02, 0.004 + k * 0.018).drehZ(s * 0.52)
            b.mit('holz', farbe=0xa8713a, maser='y', rau=0.42, glanz=0.05, aeste=0.3)
            with vorne(b):
                b.zug([('zu', 0), (0, 0, 's'), (0, 0.013, 's', 0.003), ('zu', 0.013)], Vieleck([(0.045, 0.84), (0.041, -0.72), (0.026, -0.84), (0, -0.92), (-0.026, -0.84), (-0.041, -0.72), (-0.045, 0.84)]))
            b.mit('leder', farbe=0x4e3120)
            b.kasten(-0.05, -0.1, 0.012, 0.05, 0.03, 0.024, 0.004)
            mit(b, EISEN); b.kasten(-0.055, -0.13, 0.012, 0.055, -0.11, 0.032, 0.002)
            if b.hoch:
                b.mit('farbe', farbe=0x6b3f1e, rau=0.7); b.kasten(-0.0035, -0.8, 0.0125, 0.0035, 0.7, 0.0136, 0, nur='hoch')
                b.mit('farbe', farbe=ROT, rau=0.5); b.kasten(-0.043, 0.5, 0.0128, 0.043, 0.53, 0.0138, 0, nur='hoch'); b.kasten(-0.043, 0.55, 0.0128, 0.043, 0.56, 0.0138, 0, nur='hoch')


@S.modell(kachel=352, aus=0.007, offen=0.5)
def ordnung(b):
    """Die Hüttenordnung im Holzrahmen: 0.9 breit, 0.86 hoch, die Mitte im Ursprung."""
    b.mit('holz', farbe=0x7e5230, maser='x', rau=0.45)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.022, 'v'), (-0.006, 0.028, 'n'), (-0.05, 0.028, 'n'), (-0.056, 0.016, 's'), Wechsel('papier', farbe=0xf3e8cf, rau=0.75), ('zu', 0.016)], Rechteck(0.45, 0.43, 0.012, 1))
    z = 0.0162
    wort(b, 0x8e241c, 'HÜTTENORDNUNG', 0, 0.3, z, 0.072, breit=0.7)
    strich(b, 0x8e241c, [(-0.34, 0.245), (0.34, 0.245)], 0.0025, z)
    for i, t in enumerate(('1. Schuhe aus. Türe zu.', '2. Wer jodelt, wäscht ab.', '3. Kein Netz. Kein Mitleid.', '4. Geheizt wird mit Scheiten,', 'nicht mit Skis.', '5. Der letzte Käse gehört', 'dem Koch.')):
        wort(b, TINTE, t, -0.01 if t[0].isdigit() else 0.06, 0.175 - i * 0.078, z, 0.045, breit=0.68 if t[0].isdigit() else 0.5)


@S.modell(kachel=256, aus=0.01, offen=0.2)
def bank(b):
    """Eine einfache Holzbank: 1.3 breit, 0.36 tief, 0.42 hoch, die Mitte im Ursprung."""
    b.mit('holz', **ARVE)
    for z in (-0.09, 0.092):
        b.kasten(-0.65, 0.37, z - 0.089, 0.65, 0.42, z + 0.089, 0.006, ecken=0.012, seg=1)
    b.mit('holz', **{**ARVE, 'maser': 'y', 'farbe': 0xc08a50})
    for x in (-0.5, 0.5):
        with b.bei(x, 0, 0):
            b.zug([(0.0, 0, 's'), (-0.02, 0.37, 's')], Rechteck(0.035, 0.17))
    b.mit('holz', **{**ARVE, 'farbe': 0xc08a50}); b.kasten(-0.5, 0.14, -0.02, 0.5, 0.2, 0.02, 0.004, wichtig=0.5)


@S.modell(kachel=192, aus=0.006, offen=0.1)
def skischuh(b):
    """Ein Skischuh, die Spitze nach +z: 0.12 breit, 0.3 lang, 0.34 hoch. Die Farbe gibt der Raum."""
    b.mit('gummi', farbe=0x1c1b1d)
    b.zug([('zu', 0), (0, 0, 's'), (0.004, 0.02, 's')], Rechteck(0.052, 0.145, 0.045, 2), wichtig=0.4)
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.22)
    b.zug([(0.004, 0.02, 's'), (0.006, 0.05, 'g'), (-0.004, 0.09, 'g'), (-0.03, 0.118, 'g'), ('zu', 0.122)], Rechteck(0.052, 0.145, 0.045, 2))
    with b.lage():
        b.schieb(0, 0.09, -0.055).drehX(0.16)
        b.zug([(0, 0, 's'), (0.004, 0.06, 'g'), (0.0, 0.2, 'g'), (0.004, 0.235, 's'), Wechsel('tuch', farbe=0x2a282c, rau=0.95, faden=200), (-0.012, 0.25, 'g'), (-0.03, 0.235, 's'), ('zu', 0.21)], Rechteck(0.05, 0.075, 0.04, 2))
        for y in (0.07, 0.15):
            mit(b, CHROM); b.kasten(-0.058, y, 0.03, 0.045, y + 0.018, 0.084, 0.003)
    mit(b, CHROM)
    b.kasten(-0.05, 0.072, 0.02, 0.05, 0.09, 0.075, 0.003)


# ---------- Terrasse ----------
@S.modell(kachel=400, aus=0.01, offen=0.25)
def picknicktisch(b):
    """Tisch mit zwei Bänken an einem Gestell: 1.56 breit. Das Blatt von z −0.42 bis 0.3 bei y = 0.6, die Bänke bei 0.38 (hinten z −0.92 bis −0.57, vorne 0.46 bis 0.77)."""
    r = np.random.default_rng(9)
    ton = lambda: tuple(min(255, c * h) for h in (r.uniform(0.9, 1.06),) for c in (206, 150, 90))
    W, T, B = 0.78, 0.6, 0.38
    for z0, z1, y0, y1 in ((-0.42, -0.183, T - 0.046, T), (-0.179, 0.058, T - 0.046, T), (0.062, 0.3, T - 0.046, T), (-0.92, -0.748, B - 0.042, B), (-0.742, -0.57, B - 0.042, B), (0.46, 0.612, B - 0.042, B), (0.618, 0.77, B - 0.042, B)):
        b.mit('holz', farbe=ton(), maser='x', rau=0.5, aeste=0.8)
        b.kasten(-W, y0, z0, W, y1, z1, 0.007, ecken=0.012, seg=1, wichtig=1.0)
    b.mit('holz', farbe=0xb07a45, maser='y', rau=0.52, aeste=0.6)
    for x in (-0.6, 0.6):
        for p in (((-0.87, 0), (-0.77, 0), (-0.24, T - 0.046), (-0.34, T - 0.046)), ((0.6, 0), (0.7, 0), (0.2, T - 0.046), (0.1, T - 0.046))):
            seitlich(b, 0.005, x - 0.032, x + 0.032, p, wichtig=0.7)
        b.mit('holz', farbe=0xb07a45, maser='z', rau=0.52, aeste=0.6)
        b.kasten(x + (0.032 if x < 0 else -0.074), B - 0.112, -0.9, x + (0.074 if x < 0 else -0.032), B - 0.042, 0.75, 0.005, wichtig=0.5)
        b.mit('holz', farbe=0xb07a45, maser='y', rau=0.52, aeste=0.6)
    if b.hoch:
        for x in (-0.6, 0.6):      # Schrauben
            for z, y in ((-0.35, T), (-0.25, T), (-0.12, T), (0, T), (0.12, T), (0.24, T), (-0.87, B), (-0.79, B), (-0.7, B), (-0.61, B), (0.5, B), (0.57, B), (0.66, B), (0.73, B)):
                with b.bei(x, y - 0.0006, z):
                    b.mit('stahl', farbe=0x6e6862, rau=0.4, alt=0.8)
                    b.dreh([(0.0075, 0, 's'), (0.007, 0.0014, 'g'), (0, 0.0016)], 16, nur='hoch')


@S.modell(kachel=288, aus=0.02, offen=0.15)
def schirm(b):
    """Der rote Sonnenschirm, zugeklappt: 2.6 hoch, der Ständer hat Halbmesser 0.22. Steht auf y = 0."""
    b.mit('schale', farbe=0xb4b1ab, zweite=0x8f8c88, rau=0.85, beulen=0.0008, punkte=0.4)
    b.dreh([(0.22, 0, 's'), (0.225, 0.04, 'g'), (0.21, 0.065, 'g'), (0.06, 0.085, 's'), (0.044, 0.198, 's'), (0.03, 0.2, 's')], 12)
    b.mit('holz', farbe=0xc8935a, maser='y', rau=0.4, glanz=0.05)
    b.dreh([(0.0285, 0.19, 's'), (0.0285, 1.12, 's')], 8, wichtig=0.7)
    prof = kurve([0, 0.08, 0.3, 0.62, 0.9, 1.0], [0.062, 0.115, 0.1, 0.09, 0.062, 0.03])

    def stoff(u, v):
        w, y = u * TAU, 1.02 + 1.44 * v
        q = prof(v) * (1 + 0.24 * np.cos(8 * w + 1.5 * v) * (1 - v) ** 0.35 * (0.4 + 0.6 * np.abs(v - 0.31) ** 0.35))
        return np.stack([np.sin(w) * q, y, np.cos(w) * q], -1)
    b.mit('tuch', farbe=ROT, rau=0.85, faden=420)
    b.flaeche(stoff, 24, [0, 0.1, 0.31, 0.62, 1], fein=(192, 60), zu_u=True)
    b.mit('tuch', farbe=0xf4efe2, rau=0.8)
    b.dreh([(0.099, 1.445, 's'), (0.108, 1.452, 'g'), (0.108, 1.482, 'g'), (0.099, 1.489, 's')], 14)
    if b.hoch:
        b.mit('tuch', farbe=0xf8f4ea, rau=0.85)
        for x0, y0, x1, y1 in arme(0.062, 0.021):      # das Kreuz auf der Vorderseite
            b.flaeche(lambda u, v, x0=x0, y0=y0, x1=x1, y1=y1: stoff(((x0 + u * (x1 - x0)) / 0.1) / TAU % 1.0, 0.56 + (y0 + v * (y1 - y0)) / 1.44) + np.stack([np.zeros_like(u), np.zeros_like(u), np.full_like(u, 0.0025)], -1), 1, 1, fein=(24, 24), nur='hoch')
    b.mit('holz', farbe=0xb07a42, maser='y', rau=0.35, glanz=0.05)
    b.dreh([(0.034, 2.44, 's'), (0.036, 2.462, 'g'), (0.02, 2.475, 'g'), (0.024, 2.49, 'g'), (0.05, 2.53, 'g'), (0.045, 2.57, 'g'), (0, 2.592)], 8)


@S.modell(kachel=192, aus=0.01, offen=0.12)
def pfahl(b):
    """Pfosten des Geländers: 0.11 breit, von y −0.1 bis 1.02, die Kanten gebrochen."""
    b.mit('holz', **{**BALKEN, 'maser': 'y'})
    with b.bei(0, -0.1, 0):
        b.zug([(0, 0, 's'), (0, 1.095, 'v'), (-0.018, 1.12, 'n'), ('zu', 1.12)], Rechteck(0.055, 0.055, 0.009, 1))
    if b.hoch:
        b.mit('farbe', farbe=0x3c2616, rau=0.9)
        for k, (x, y0, y1) in enumerate(((0.012, 0.1, 0.62), (-0.02, 0.4, 0.95), (0.005, 0.02, 0.5), (0.018, 0.5, 0.9))):      # Trockenrisse
            with b.lage():
                b.drehY(k * P2)
                b.rohr([(x, y0, 0.0545), (x + 0.004, (y0 + y1) / 2, 0.0545), (x - 0.003, y1, 0.0545)], [0.0004, 0.0022, 0.0004], 8, nur='hoch')


@S.modell(kachel=256, aus=0.008, offen=0.3)
def latte(b):
    """Ein Balken des Geländers: 1.5 lang (x, die Mitte im Ursprung), 0.105 hoch, 0.05 dick, unten bei y = 0. Ohne Enden: Er steckt in den Pfosten."""
    b.mit('holz', **BALKEN)
    r = np.random.default_rng(4)
    leiste(b, [[(-0.025, 0), (0.025, 0)], [(0.025, 0), (0.025, 0.105)], [(0.025, 0.105), (-0.025, 0.105)], [(-0.025, 0.105), (-0.025, 0)]], 1.5)
    if b.hoch:
        b.mit('farbe', farbe=0x3c2616, rau=0.9)
        for s in (-1, 1):
            for i in range(3):
                x, y, l = r.uniform(-0.6, 0.4), r.uniform(0.025, 0.08), r.uniform(0.15, 0.4)
                b.rohr([(x, y, s * 0.0247), (x + l / 2, y + 0.003, s * 0.0247), (x + l, y - 0.002, s * 0.0247)], [0.0004, 0.0016, 0.0004], 8, nur='hoch')


def _ballen(sitz):
    """Höhe eines Schneehaufens aus Ballen: sitz = [(x, z, halbmesser, hoch), …]. → Funktion (x, z) → y"""
    def h(x, z):
        s = np.zeros(np.shape(x))
        for a, c, r, f in sitz:
            q = np.clip(1 - ((x - a) ** 2 + (z - c) ** 2) / (r * r), 0, 1)
            s = np.maximum(s, f * np.sqrt(q)) + 0.12 * np.minimum(s, f * np.sqrt(q))
        return s
    return h


@S.modell(kachel=144, aus=0.03, ao=0.12, offen=0.45)
def schneehaufen(b):
    """Zusammengeschobener Schnee: ein Haufen aus Ballen, rund 0.62 breit, 0.44 tief, 0.17 hoch, liegt auf y = 0."""
    h = _ballen([(-0.17, 0.02, 0.15, 0.125), (0.0, -0.05, 0.17, 0.165), (0.16, 0.0, 0.145, 0.13), (-0.07, 0.11, 0.12, 0.09), (0.09, 0.11, 0.12, 0.1), (0.25, 0.05, 0.075, 0.06), (-0.27, 0.05, 0.07, 0.05)])
    b.mit('schnee')

    def f(u, v):
        w, q = u * TAU, 1 - v
        x, z = np.cos(w) * 0.31 * q, -np.sin(w) * 0.215 * q
        return np.stack([x, h(x, z) * np.clip((1 - q) * 9, 0, 1) - 0.004 * (q > 0.985), z], -1)
    b.flaeche(f, 14, [0, 0.12, 0.36, 0.64, 1], fein=(120, 60), zu_u=True)


@S.modell(kachel=176, aus=0.02, ao=0.1, offen=0.45)
def schneestreif(b):
    """Schnee auf einem Balken: 1.5 lang (x, die Mitte im Ursprung), rund 0.09 breit, bis 0.06 hoch, an beiden Enden dünn. Liegt auf y = 0."""
    b.mit('schnee')
    r = np.random.default_rng(6)
    ph = r.uniform(0, 6, 6)
    dick = lambda x: np.clip((0.75 - np.abs(x)) / 0.1, 0, 1) ** 0.5 * (0.6 + 0.25 * np.sin(x * 9 + ph[0]) + 0.18 * np.sin(x * 21 + ph[1]) + 0.1 * np.sin(x * 47 + ph[2]))

    def f(u, v):
        x, w = (u - 0.5) * 1.5, v * math.pi
        d = np.maximum(dick(x), 0.05)
        return np.stack([x, 0.056 * d * np.sin(w) ** 0.8 - 0.012 * d * (np.abs(np.cos(w)) > 0.97), np.cos(w) * (0.031 + 0.016 * d)], -1)
    b.flaeche(f, 14, [0, 0.22, 0.5, 0.78, 1], fein=(200, 40))


@S.modell(kachel=96, aus=0.02, ao=0.08, offen=0.15)
def schneekappe(b):
    """Schneemütze auf einem Pfosten: Halbmesser 0.085, 0.085 hoch, liegt auf y = 0 und hängt ein wenig über."""
    b.mit('schnee')
    b.dreh([(0.055, 0.004, 's'), (0.08, -0.008, 'g'), (0.09, 0.022, 'g'), (0.076, 0.062, 'g'), (0.04, 0.083, 'g'), (0, 0.088)], 10)


@S.modell(kachel=224, aus=0.03, ao=0.12, offen=0.4)
def traufe(b):
    """Der Rand eines verschneiten Dachs, 1.5 lang (x): Der Schnee quillt über die Kante (nach +z, bis 0.12), darunter hängen Eiszapfen (bis y −0.28). Oben bei y = 0.2, hinten bei z = −0.2."""
    b.mit('schnee')
    ph = np.random.default_rng(8).uniform(0, 6, 5)
    welle = lambda x: 0.03 * np.sin(x * TAU / 1.5 * 2 + ph[0]) + 0.018 * np.sin(x * TAU / 1.5 * 5 + ph[1]) + 0.01 * np.sin(x * TAU / 1.5 * 9 + ph[2])
    weg_z, weg_y = kurve([0, 0.3, 0.5, 0.68, 0.85, 1], [-0.2, -0.02, 0.085, 0.115, 0.08, 0.0]), kurve([0, 0.3, 0.5, 0.68, 0.85, 1], [0.2, 0.2, 0.165, 0.08, 0.005, 0.0])

    def f(u, v):
        x = (u - 0.5) * 1.5
        k = np.sin(np.clip((v - 0.25) / 0.6, 0, 1) * math.pi)
        return np.stack([x, weg_y(v) - 0.5 * welle(x) * k, weg_z(v) + welle(x) * k], -1)
    b.flaeche(f, 12, [0, 0.3, 0.5, 0.68, 0.85, 1], fein=(160, 60), wende=True)
    b.mit('glas', farbe=0xb9dcf4, rau=0.05)
    r = np.random.default_rng(3)
    for i in range(11):
        x, l, d = -0.69 + i * 0.138 + r.uniform(-0.03, 0.03), (0.09, 0.2, 0.13, 0.27, 0.11, 0.17, 0.24, 0.1, 0.15, 0.22, 0.12)[i], r.uniform(0.009, 0.015)
        b.rohr([(x, 0.01, 0.045 + welle(x) * 0.6), (x, -l * 0.45, 0.046 + welle(x) * 0.6), (x + 0.004, -l, 0.046 + welle(x) * 0.6)], [d, d * 0.55, d * 0.08], 4, zu='keins', wichtig=0.7)


@S.modell(kachel=288, aus=0.005, offen=0.12)
def ski(b):
    """Ein Ski, aufgestellt: 0.09 breit, 1.76 hoch, der Belag bei z = 0, die Spitze biegt sich nach vorne. Die Farbe gibt der Raum."""
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.18)
    b.kasten(-0.045, 0, 0, 0.045, 1.55, 0.015, 0.003, ohne='o')
    with b.lage():
        b.schieb(0, 1.55, 0).drehX(0.2)
        with vorne(b, 0, 0):
            b.zug([('zu', 0), (0, 0, 's'), (0, 0.015, 's', 0.003), ('zu', 0.015)], Vieleck([(0.045, 0), (0.044, -0.1), (0.028, -0.17), (0, -0.2), (-0.028, -0.17), (-0.044, -0.1), (-0.045, 0)]))
    b.mit('kunststoff', farbe=0x1c1b1e, rau=0.35)
    b.kasten(-0.04, 0.6, 0.014, 0.04, 0.72, 0.05, 0.006, ecken=0.012, seg=1); b.kasten(-0.042, 0.92, 0.014, 0.042, 1.0, 0.055, 0.006, ecken=0.012, seg=1)
    mit(b, CHROM)
    b.kasten(-0.026, 0.72, 0.014, 0.026, 0.92, 0.022, 0.002, wichtig=0.7)
    if b.hoch:
        z = 0.0152
        for y0, y1, f in ((1.12, 1.15, 0xf7f2e6), (1.165, 1.175, 0xf7f2e6), (0.3, 0.33, 0xf7f2e6), (0.27, 0.285, 0xf7f2e6)):
            feld(b, f, -0.0435, y0, 0.0435, y1, z - 0.0004, 0.0006, 0.25)
        with b.lage():
            b.schieb(0, 1.36, z).drehZ(P2)
            b.mit('farbe', farbe=0xf7f2e6, rau=0.25); schrift(b, 'PULVER', 0.046, 0.0005, breit=0.3)
        with b.lage():
            b.schieb(0, 0.15, z)
            b.mit('farbe', farbe=0xf7f2e6, rau=0.25)
            for i in range(3):      # eine Schneeflocke
                with b.lage():
                    b.drehZ(i * math.pi / 3); b.kasten(-0.03, -0.0028, -0.0006, 0.03, 0.0028, 0.0006, 0, nur='hoch')


@S.modell(kachel=112, aus=0.004, offen=0.15)
def skistock(b):
    """Ein Skistock, die Spitze bei y = 0: 1.24 hoch. Den Griff färbt der Raum ein."""
    b.mit('stahl', farbe=0xbdb8b0, rau=0.22, strich='y', alt=0.4)
    b.rohr([(0, 0, 0), (0, 0.05, 0), (0, 1.1, 0)], [0.0025, 0.0075, 0.0085], 5, zu='anfang', wichtig=0.7)
    b.mit('kunststoff', farbe=0x1c1b1e, rau=0.4)
    with b.bei(0, 0.07, 0):
        b.dreh([(0.01, -0.006, 's'), (0.042, 0, 's'), (0.042, 0.005, 's'), (0.01, 0.014, 's')], 9)
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.4)
    b.dreh([(0.0105, 1.08, 's'), (0.0165, 1.095, 'g'), (0.0145, 1.15, 'g'), (0.0165, 1.2, 'g'), (0.023, 1.215, 'g'), (0.021, 1.235, 'g'), (0, 1.242)], 8)


@S.modell(kachel=256, aus=0.01, offen=0.2)
def hackstock(b):
    """Der Scheitstock mit der Axt: Halbmesser 0.16, 0.34 hoch, der Stiel der Axt ragt bis 0.82 nach links oben."""
    b.mit('rinde')
    b.dreh([(0.172, 0, 's'), (0.16, 0.06, 'g'), (0.155, 0.2, 'g'), (0.158, 0.338, 's')], 12, wichtig=0.8)
    b.mit('stirnholz', um=('y', 0, 0), rand=0.148)
    b.dreh([(0.158, 0.338, 's'), (0, 0.342)], 12, wichtig=1.4)
    with b.lage():
        b.schieb(0.015, 0.325, 0.02).drehZ(0.55).drehY(0.25)
        b.mit('stahl', farbe=0xa8a29a, rau=0.24, strich='y', alt=0.6, fleck=0.5)
        seitlich(b, 0.0, -0.075, 0.062, [(-0.004, -0.02), (0.004, -0.02), (0.017, 0.06), (0.017, 0.085), (-0.017, 0.085), (-0.017, 0.06)])
        b.mit('holz', farbe=0xc08a4c, maser='y', rau=0.4, glanz=0.05)
        b.rohr([(0.02, 0.05, 0), (0.028, 0.3, 0), (0.018, 0.47, 0), (0.024, 0.53, 0)], [0.0155, 0.0135, 0.0145, 0.019], 6, breit=1.35)


@S.modell(kachel=320, aus=0.01, offen=0.12)
def fass(b):
    """Ein halbes Fass voll Erde: Halbmesser 0.2, 0.5 hoch, drei Eisenreifen. Die Erde liegt bei y = 0.45."""
    q, seg = kurve([0, 0.18, 0.36, 0.5], [0.165, 0.198, 0.2, 0.18]), 16
    holz = dict(farbe=0xa06a38, maser='y', rau=0.5, aeste=0.25)
    b.mit('holz', **holz)
    b.dreh([(0.165, 0, 's'), (0.198, 0.18, 'g'), (0.2, 0.36, 'g'), (0.18, 0.5, 's'), (0.158, 0.5, 's'), Wechsel('schwammig', farbe=0x3a2618, poren=90, wichtig=0.6), (0.16, 0.45, 's'), (0, 0.458)], seg)
    if b.hoch:
        b.mit('farbe', farbe=0x3a2314, rau=0.9)
        for i in range(18):      # Fugen zwischen den Dauben
            w = i / 18 * TAU
            b.rohr([(math.cos(w) * (float(q(y)) + 0.0003), y, math.sin(w) * (float(q(y)) + 0.0003)) for y in np.linspace(0.002, 0.498, 14)], 0.0018, 6, eckig=True, nur='hoch')
    mit(b, EISEN)
    for y0, y1 in ((0.03, 0.062), (0.2, 0.226), (0.42, 0.452)):
        r0, r1 = float(q(y0)) + 0.0045, float(q(y1)) + 0.0045
        b.dreh([(r0, y0, 's'), (r1, y1, 's')], seg, wichtig=0.8)
        if b.hoch:
            for d in (-0.012, 0.012):
                with b.lage():
                    b.drehY(0.6 + y0).schieb((r0 + r1) / 2, (y0 + y1) / 2 + d * 0.5, d).drehZ(-P2)
                    niete(b, 0.005)


@S.modell(kachel=288, aus=0.006, offen=0.5)
def ausgabe(b):
    """Das Schild über der Ausgabe: rotes Email, 1.4 breit, 0.34 hoch, die Mitte im Ursprung, dick 0.024."""
    b.mit('email', farbe=ROT, rau=0.13, abrieb=0.4)
    platte(b, -0.7, -0.17, 0.7, 0.17, 0, 0.024, 0.006, 0.03, 1)
    if b.hoch:
        with vorne(b, 0, 0.024):
            b.mit('email', farbe=0xf6f1e4, rau=0.14)
            b.zug([(-0.02, -0.0005, 's'), (-0.021, 0.0014, 'g'), (-0.026, 0.0014, 'g'), (-0.027, -0.0005, 's')], Rechteck(0.7, 0.17, 0.03, 6), nur='hoch')
            for x in (-0.655, 0.655):
                with b.bei(x, 0, 0):
                    schraube(b, 0.009, 0.7)
        wort(b, 0xf8f4ea, 'AUSGABE', 0, 0, 0.024, 0.165, breit=0.84, tief=0.0016, rau=0.14)
        for x in (-0.54, 0.54):
            kreuz(b, x, 0, 0.024, 0.062, 0.0016, 0xf8f4ea, 0.14)
