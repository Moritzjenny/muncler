# Berghütte: was es nur hier gibt. Masse wie in src/spiel/orte/huette/dinge.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, TAU
from sammlung import Sammlung
from zier import kurve, schrift, ente, niete, P2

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
            b.dreh([(0.085, 0, 's'), (0.092, 0.006, 'g'), (0.082, 0.022, 'g'), (0.092, 0.04, 'g'), (0.085, 0.052, 's'), (0.03, 0.052, 'g'), (0, 0.056)], 14, wichtig=0.7)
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
