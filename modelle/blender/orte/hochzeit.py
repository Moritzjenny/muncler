# Hochzeit am See: was es nur hier gibt. Zuerst die losen Dinge (Masse wie in src/spiel/orte/hochzeit/dinge.js), dann alles, was fest in den beiden Zelten steht.
# Für das Feste gilt wie in moebel.py: Rückseite an der Wand (z = 0), die Schauseite zeigt nach +z, und was mit farbton=1 gebaut ist, färbt der Raum ein.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from moebel import HELL, vorne
from sammlung import Sammlung
from schilder import CHROM, mit, platte, feld, strich, wort, seitlich
from zier import kurve, ente, schraube, P2

SAMMLUNG = S = Sammlung('hochzeit')
GOLD = ('messing', dict(rau=0.18, alt=0.35))
BLECH = lambda strich='x', rau=0.26: ('stahl', dict(strich=strich, rau=rau, alt=0.35, farbe=0xb2aea8, fleck=0.7))
# Alle Tücher ohne Fäden (faden=0): Auf so grossen Flächen ist das Bild zu grob dafür, ein Gewebe gäbe nur Streifen. Was man sieht, sind die Falten
WEISS, ROSA = ('tuch', dict(farbe=0xfaf3e8, rau=0.82, faden=0)), ('tuch', dict(farbe=0xeb989f, rau=0.42, faden=0))
BAND, GOLD_BAND = ('tuch', dict(farbe=0xfff6e4, rau=0.4, faden=0)), ('tuch', dict(farbe=0xecc06a, rau=0.36, faden=0))


@S.modell(kachel=320, aus=0.005)
def goldtablett(b):
    """Das Goldtablett: 0.52 × 0.35, die Fläche liegt bei y = 0.014, zwei Griffe."""
    b.mit('messing', rau=0.18, alt=0.3)
    u = Rechteck(0.26, 0.175, 0.03, 3)
    b.zug([('zu', 0), Wechsel(wichtig=0.25), (-0.02, 0, 'v'), (-0.004, 0.0065, 'g'), Wechsel(wichtig=0.8), (0, 0.019, 'g'), (-0.004, 0.0225, 'g'), (-0.0105, 0.0205, 'g'), Wechsel(wichtig=1), (-0.0185, 0.0145, 'n'), ('zu', 0.014)], u)
    b.mit('messing', rau=0.3, alt=0.6)
    for d in (0.026, 0.0295):
        b.zug([(-d, 0.0138, 's'), (-d, 0.01425, 's'), (-d - 0.0011, 0.01425, 's'), (-d - 0.0011, 0.0138, 's')], Rechteck(0.26, 0.175, 0.03, 10), nur='hoch')
    b.mit('messing', rau=0.15, alt=0.1)
    if b.hoch:      # Perlstab rundum, in der Mitte die verschlungenen Buchstaben
        e = Rechteck(0.253, 0.168, 0.024, 12).punkte()['C']
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
        for s in np.linspace(0, l[-1], 150, endpoint=False):
            x, z = np.interp(s, l, e[:, 0]), np.interp(s, l, e[:, 1])
            with b.bei(x, 0.0215, z):
                b.kugel(0.0033, 10, 6, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0139, 0).drehX(-P2)
        with b.bei(0, 0.005, 0):
            b.mass(0.1, 0.1, 0.004)
            ente(b, True)
    b.mit('messing', rau=0.18, alt=0.3)
    for s in (-1, 1):
        b.rohr([(s * 0.252, 0.0185, -0.066), (s * 0.282, 0.029, -0.062), (s * 0.297, 0.0335, -0.04), (s * 0.297, 0.0335, 0.04), (s * 0.282, 0.029, 0.062), (s * 0.252, 0.0185, 0.066)], [0.0078, 0.0068, 0.0068, 0.0068, 0.0068, 0.0078], 7, zu='keins')


@S.modell(kachel=416, aus=0.006, ao=0.08)
def rolltisch(b):
    """Der Rolltisch mit dem Tortenständer: Die Torte steht bei y = 0.82, der Griff zeigt nach −z."""
    b.mit('holz', farbe=0xa8683c, maser='x', rau=0.3)
    b.zug([('zu', 0.74), Wechsel(wichtig=0.25), (-0.012, 0.74, 'v'), (0, 0.748, 'n'), Wechsel(wichtig=0.8), (0, 0.772, 'v'), (-0.007, 0.78, 'n'), Wechsel(wichtig=1), ('zu', 0.78)], Rechteck(0.46, 0.33, 0.04, 2))
    b.mit('messing', rau=0.2)
    b.zug([(-0.0005, 0.7525, 's'), (0.0018, 0.7535, 'g'), (0.0018, 0.7615, 'g'), (-0.0005, 0.7625, 's')], Rechteck(0.46, 0.33, 0.04, 10), nur='hoch')
    b.mit('holz', farbe=0x7c4a2a, maser='x', rau=0.42)
    b.zug([('zu', 0.24), Wechsel(wichtig=0.25), (0, 0.24, 's'), Wechsel(wichtig=0.6), (0, 0.265, 's'), Wechsel(wichtig=0.8), ('zu', 0.265)], Rechteck(0.42, 0.29, 0.02, 1))
    for x in (-0.405, 0.405):
        for z in (-0.275, 0.275):
            with b.bei(x, 0, z):
                b.mit('holz', farbe=0x7c4a2a, maser='y', rau=0.4)
                b.dreh([(0.0235, 0.088, 's'), (0.0175, 0.19, 'g'), (0.0245, 0.24, 's'), (0.0245, 0.266, 's'), (0.0235, 0.5, 'g'), (0.0185, 0.67, 'g'), (0.0285, 0.742, 's')], 8, wichtig=0.6)
                with b.lage():      # Rad mit Messingnabe
                    b.schieb(0, 0.045, 0).drehZ(P2)
                    b.mit('messing', rau=0.22)
                    b.dreh([Grob(2), (0, -0.02), (0.0205, -0.0165, 's'), Wechsel('gummi'), Grob(1), (0.0435, -0.0125, 'g'), (0.0435, 0.0125, 'g'), Grob(2), Wechsel('messing', rau=0.22), (0.0205, 0.0165, 's'), (0, 0.02)], 12, wichtig=0.6)
                b.mit('messing', rau=0.22)
                b.dreh([(0.0235, 0.0885, 's'), (0.0255, 0.0925, 'g'), (0.0228, 0.1, 's')], 24, nur='hoch')
    b.mit('messing', rau=0.18)
    b.rohr([(-0.36, 0.765, -0.325), (-0.36, 0.815, -0.362), (-0.36, 0.855, -0.405), (-0.335, 0.862, -0.42), (0.335, 0.862, -0.42), (0.36, 0.855, -0.405), (0.36, 0.815, -0.362), (0.36, 0.765, -0.325)], 0.0135, 8, zu='keins', wichtig=0.8)
    b.dreh([Grob(2), (0.163, 0.7795, 's'), (0.155, 0.7875, 'g'), (0.052, 0.8, 's'), Grob(1), (0.325, 0.808, 'g'), (0.3375, 0.8135, 'g'), (0.33, 0.82, 'n'), Grob(2), (0, 0.82)], 28, wichtig=0.9)
    if b.hoch:
        for i in range(64):      # Kranz aus Bögen am Tortenständer
            with b.lage():
                b.drehY(i / 64 * TAU).schieb(0.3365, 0.813, 0).mass(0.4, 0.8, 1)
                b.kugel(0.0135, 12, 8, nur='hoch')
    # Unten: ein Stapel Teller und das Tuch
    b.mit('porzellan')
    with b.bei(0.18, 0.265, 0.02):
        b.dreh([(0.07, 0, 's'), (0.103, 0.0105, 'g'), (0.1035, 0.055, 'g'), (0.1005, 0.0605, 'g'), (0.071, 0.0505, 'g'), Grob(2), (0, 0.05)], 16, wichtig=0.7)
        for i in range(1, 5):
            b.mit('farbe', farbe=0x6a5a4a, rau=0.7)
            b.dreh([(0.1025, i * 0.0112, 's'), (0.1041, i * 0.0112 + 0.0001, 's'), (0.1041, i * 0.0112 + 0.0014, 's'), (0.1025, i * 0.0112 + 0.0015, 's')], 64, nur='hoch')
    b.mit('tuch', farbe=0xf6efe2)
    with b.lage():
        b.schieb(-0.19, 0.265, 0.0).drehY(0.12)
        b.zug([(0, 0, 'g'), (0.001, 0.012, 'g'), (-0.003, 0.027, 'g'), (-0.012, 0.031, 'n'), ('zu', 0.031)], Rechteck(0.105, 0.125, 0.012, 1), wichtig=0.6)
        for y in (0.01, 0.02):
            b.mit('tuch', farbe=0xc9b79a)
            b.zug([(0, y, 's'), (0.0014, y + 0.0002, 's'), (0.0014, y + 0.0012, 's'), (0, y + 0.0014, 's')], Rechteck(0.105, 0.125, 0.012, 4), nur='hoch')


@S.modell(kachel=192, aus=0.003, offen=0.02)
def tortenmesser(b):
    """Das Tortenmesser: breite Klinge entlang x, der Griff bei −x."""
    b.mit('stahl', strich='x', rau=0.17)
    halb = kurve([0, 0.06, 0.16, 0.225, 0.25], [0.0135, 0.0185, 0.0165, 0.0085, 0.0005])
    for s in (1, -1):
        b.flaeche(lambda u, v, s=s: np.stack([0.25 * u, s * (0.0004 + 0.002 * (1 - np.abs(v * 2 - 1))), (1 - v * 2) * halb(0.25 * u)], -1), [0, 0.25, 0.64, 0.9, 1], [0, 0.5, 1], eben=((1, 0, 0), (0, 0, 1)), fein=(60, 16), wende=s < 0)
    b.mit('messing', rau=0.17)
    b.rohr([(0.01, 0, 0), (-0.012, 0, 0), (-0.035, 0, 0), (-0.085, 0, 0), (-0.11, 0, 0), (-0.12, 0, 0)], [0.0075, 0.0125, 0.0095, 0.0135, 0.0145, 0.0085], 8, zu='beide')
    if b.hoch:
        for i in range(9):
            b.rohr([(-0.04 - i * 0.007, 0, 0), (-0.0425 - i * 0.007, 0, 0)], 0.0128 + 0.0002 * i, 24, nur='hoch', zu='keins')


def _stock(b, R, H=0.15):
    """Ein Tortenstock: Creme mit Spritzrand oben und Perlen unten, rosa Band."""
    b.mit('creme')
    b.dreh([(R + 0.004, 0, 's'), (R + 0.0065, 0.008, 'g'), (R + 0.0025, 0.0175, 'g'), Wechsel(wichtig=0.8), (R, 0.022, 'n'), (R, H - 0.034, 'g'), Wechsel(wichtig=1), (R + 0.0085, H - 0.018, 'g'), (R + 0.006, H + 0.002, 'g'), (R - 0.0095, H + 0.0065, 'g'), (R - 0.0215, H, 'n'), Wechsel(wichtig=0.8), Grob(2), (0, H)], 32)
    if b.hoch:
        n = int(round(TAU * R / 0.0225))
        for i in range(n):      # Rosetten: ein gedrehter Tupfer neben dem anderen
            with b.lage():
                b.drehY(i / n * TAU).schieb(R - 0.0065, H - 0.0085, 0).drehX(0.5)
                b.mass(1, 0.95, 0.72)
                b.kugel(0.0168, 18, 10, nur='hoch')
            with b.lage():
                b.drehY((i + 0.5) / n * TAU).schieb(R + 0.0008, 0.0085, 0)
                b.kugel(0.0088, 14, 8, nur='hoch')
        b.mit('keramik', farbe=0xdb8b8b, rau=0.3)
        b.dreh([(R - 0.001, 0.029, 's'), (R + 0.0018, 0.03, 'g'), (R + 0.0018, 0.051, 'g'), (R - 0.001, 0.052, 's')], 128, nur='hoch')
        b.mit('creme')
        m = max(6, int(round(TAU * R / 0.155)))
        for i in range(m):      # Girlanden mit einer Perle an jedem Ende
            a = i / m * TAU
            d = TAU / m
            weg = [((R + 0.0022) * math.cos(a + d * q), H - 0.043 - 0.034 * math.sin(q * math.pi), -(R + 0.0022) * math.sin(a + d * q)) for q in np.linspace(0, 1, 17)]
            b.rohr(weg, 0.0036, 10, nur='hoch')
            with b.bei((R + 0.002) * math.cos(a), H - 0.043, -(R + 0.002) * math.sin(a)):
                b.kugel(0.0072, 14, 8, nur='hoch')


@S.modell(kachel=320, aus=0.01, offen=0.36)
def stock0(b):
    """Der grosse Tortenstock: Halbmesser 0.3, 0.15 hoch."""
    _stock(b, 0.3)


@S.modell(kachel=224, aus=0.01, offen=0.36)
def stock1(b):
    """Der mittlere Tortenstock: Halbmesser 0.215."""
    _stock(b, 0.215)


@S.modell(kachel=192, aus=0.01, offen=0.36)
def stock2(b):
    """Der kleine Tortenstock: Halbmesser 0.14."""
    _stock(b, 0.14)


@S.modell(kachel=256, aus=0.003, ao=0.014, offen=0.1)
def zuckerrose(b):
    """Eine Zuckerrose mit zwei Blättern, rund 6 cm breit. Steht auf y = 0. Innen eine Kuppel, auf der die eingerollten Blätter nur im Bild
    stehen, aussen fünf runde Blütenblätter als Fläche: So bleibt der Umriss lebendig, und es sind wenige Dreiecke."""
    # die Mitte: im Hochmodell gewickelte Blätter, im Spiel eine glatte Kuppel
    kuppel = [(0.0135, 0.004, 's'), (0.0178, 0.0125, 'g'), (0.0163, 0.0225, 'g'), (0.0095, 0.0305, 'g'), (0, 0.0325)]
    if not b.hoch:
        b.mit('keramik', farbe=0xd87f8a)
        b.dreh(kuppel, 10)
    else:
        for ring, (n, r, oben, farbe) in enumerate(((5, 0.0172, 0.0252, 0xdf8f98), (4, 0.0135, 0.0292, 0xd47d88), (3, 0.0095, 0.0318, 0xc66c7a), (2, 0.0055, 0.0332, 0xb85a6a))):
            b.mit('keramik', farbe=farbe, rau=0.38)
            for i in range(n):
                w0, weite = (i + ring * 0.37) / n * TAU, TAU / n * 0.72

                def f(u, v, d=0.0):
                    q = u * 2 - 1
                    w = w0 + q * weite
                    hoehe = 0.003 + (oben - 0.003) * v * (1 - 0.2 * q * q)
                    rr = r * (0.86 + 0.2 * np.sin(np.clip(v * 0.8 + 0.1, 0, 1) * math.pi)) + 0.0016 * (v ** 6) + q * 0.0013 - d
                    return np.stack([np.cos(w) * rr, hoehe, -np.sin(w) * rr], -1)
                b.flaeche(f, 1, 1, fein=(26, 18), nur='hoch')
                b.flaeche(lambda u, v, f=f: f(u, v, 0.0011), 1, 1, fein=(26, 18), nur='hoch', wende=True)
                b.rohr([tuple(f(np.array(u), np.array(1.0), 0.0005)) for u in np.linspace(0, 1, 26)], 0.0007, 6, nur='hoch')
        with b.lage():
            b.schieb(0, 0.0275, 0)
            b.kugel(0.0052, 12, 8, nur='hoch')
    # aussen fünf offene Blätter
    b.mit('keramik', farbe=0xe8a3aa, rau=0.38)
    for i in range(5):
        w0 = (i + 0.2) / 5 * TAU

        def blatt(u, v, d=0.0):
            q = u * 2 - 1
            lang = 0.0235 * v * (1 - 0.36 * np.abs(q) ** 2.2 * v)
            breit = 0.0165 * (0.55 + 0.62 * np.sin(np.clip(0.12 + v * 0.72, 0, 1) * math.pi)) * (1 - 0.1 * v)
            aussen = 0.0085 + lang
            y = 0.0028 + 0.0115 * v ** 1.35 + 0.0038 * q * q * (0.3 + 0.7 * v) - 0.0035 * np.maximum(0, v - 0.7) / 0.3 - d
            quer = q * breit
            c, s = math.cos(w0), math.sin(w0)
            return np.stack([c * aussen + s * quer, y + 0.0012 * (i % 2), -s * aussen + c * quer], -1)
        fuer_sich = 0.0010 + 0.00001 * (i % 2 if i < 4 else 2)      # Nachbarn überlappen sich: Jedes Blatt wird für sich gebacken
        b.flaeche(blatt, [0, 0.25, 0.75, 1], [0, 0.55, 1], fein=(18, 16), aus=fuer_sich)
        b.flaeche(lambda u, v, f=blatt: f(u, v, 0.0009), [0, 0.25, 0.75, 1], [0, 0.55, 1], fein=(18, 16), wende=True, wichtig=0.4, aus=fuer_sich + 0.000005)
    b.mit('keramik', farbe=0x6f8a4c, rau=0.42)
    for s in (-1, 1):
        with b.lage():
            b.schieb(0, 0, 0.004).drehY(-0.55 * s + (math.pi if s < 0 else 0))
            laub = lambda u, v: np.stack([0.016 + 0.034 * u, 0.0028 + 0.0052 * np.sin(u * 2.7) + 0.003 * np.abs(v * 2 - 1) ** 1.3 * (1 - u), (1 - v * 2) * 0.0135 * np.sin(np.clip(u * 0.94 + 0.06, 0, 1) * math.pi) ** 0.75], -1)
            b.flaeche(laub, [0, 0.35, 0.7, 1], [0, 0.5, 1], fein=(20, 12), aus=0.0011)
            b.flaeche(lambda u, v: laub(u, v) - np.array([0, 0.0008, 0]), [0, 0.35, 0.7, 1], [0, 0.5, 1], fein=(20, 12), wende=True, wichtig=0.4, aus=0.00111)


# ---------- Das Zelt: Bahnen, Stangen, Vorhänge ----------
BAHN, HOCH = 1.1, 2.49


def _bahn(u, y):
    """So weit steht die Zeltbahn von der Wand ab. u läuft von 0 bis 1 und schliesst an sich selbst an: Der Raum reiht die Bahnen aneinander, ohne dass man eine Naht sieht."""
    s, w = np.clip((HOCH - y) / HOCH, 0, 1), TAU * u
    return 0.04 + 0.03 * (0.32 + 0.68 * s) * np.cos(2 * w + 0.7 * np.sin(2.4 * s)) + 0.012 * np.cos(w - 0.9 + 1.4 * s)


def _bahnfalten(u, y):
    """Dazu die feinen Falten: Von der Öse oben in der Mitte spannen sie sich fächerförmig, zwischen den Ösen hängt der Stoff in Bögen durch, unten fällt er in weichen Zügen."""
    s, w = np.clip((HOCH - y) / HOCH, 0, 1), TAU * u
    dx, dy = (u - 0.5) * BAHN, HOCH - y
    q = np.abs(dx) / (BAHN / 2)
    grat = lambda c, p: (0.5 + 0.5 * c) ** p
    z = 1.35 * (0.15 + 0.85 * s) * (0.0125 * grat(np.cos(3 * w + 1.1 + 0.5 * s), 2.4) + 0.0095 * grat(np.cos(5 * w - 0.4 - 0.8 * s), 2.6) - 0.007)
    weit, winkel = np.hypot(dx, dy), np.arctan2(dx, dy + 0.02)
    z = z + 0.019 * np.cos(7 * winkel + 0.5) * np.exp(-weit / 0.62) * np.clip(weit / 0.1, 0, 1) * (1 - q * q) ** 2
    g = 0.09 + q * (2 - q)
    c = dy / g
    z = z + 0.016 * g * np.cos(TAU * (c / 0.125 + 1e-6) ** 0.82) * np.exp(-(c / 0.36) ** 2)
    return z + 0.0022 * np.clip(1 - (np.abs(dx) / 0.013) ** 8, 0, 1)      # die Kappnaht in der Mitte


@S.modell(kachel=512, aus=0.075, ao=0.3, offen=0.55)
def zeltbahn(b):
    """Eine Bahn der Zeltwand: 1.1 breit, 2.49 hoch, 4 cm vor der Wand (z = 0). Der Raum reiht, spiegelt, streckt und färbt sie; dieselbe Bahn ist auch das Dach.
    Im Spiel ist sie ganz flach, alle Falten stecken im Relief: So braucht eine Wand voller Tuch nur wenige Lichtpunkte."""
    b.mit('tuch', farbe=HELL, farbton=1, rau=0.84, faden=0)

    def f(u, v):
        y = HOCH * (1 - v)
        return np.stack([(u - 0.5) * BAHN, y, _bahn(u, y) + _bahnfalten(u, y) if b.hoch else np.full(np.shape(u), 0.04)], -1)
    b.flaeche(f, 3, [0, 0.05, 0.22, 0.45, 0.72, 1], fein=(220, 420), wende=True)      # die schmale Reihe oben: Dort fällt der Schatten des Rohrs darauf
    if b.hoch:
        y = HOCH - 0.07
        with vorne(b, y, float(_bahn(0.5, y) + _bahnfalten(0.5, y))):
            mit(b, GOLD)
            b.dreh([(0.013, -0.001, 's'), (0.0145, 0.0045, 'g'), (0.022, 0.0045, 'g'), (0.0245, -0.001, 's')], 32, nur='hoch')
            b.mit('farbe', farbe=0x4a3626, rau=0.9)
            b.dreh([(0, 0.0012), (0.0135, 0.0012, 's')], 24, nur='hoch')
        b.mit('farbe', farbe=0xb9a88c, rau=0.9)
        for x in (-0.0085, 0.0085):      # gesteppt
            for i in range(120):
                y0 = HOCH - 0.12 - i * 0.0195
                u = 0.5 + x / BAHN
                z = float(_bahn(u, y0) + _bahnfalten(u, y0))
                b.kasten(x - 0.0009, y0 - 0.011, z - 0.002, x + 0.0009, y0, z + 0.0008, 0, nur='hoch')


@S.modell(kachel=192, aus=0.006, offen=0.4)
def zeltstange(b):
    """Zeltstange aus Messing, 2.4 hoch, oben ein Knauf. Der Raum streckt sie zwischen Fuss und oberer Muffe (rand 0.36)."""
    mit(b, GOLD)
    b.dreh([(0.04, y, 'g') for y in (0.05, 0.615, 1.18, 1.745, 2.31)], 7)      # in vier Stücken: So passt das lange Rohr auf die Kachel
    b.dreh([(0.088, 0, 's'), (0.085, 0.014, 'g'), (0.056, 0.03, 'g'), (0.05, 0.082, 'g'), (0.04, 0.09, 's')] if b.hoch else [(0.088, 0, 's'), (0.083, 0.016, 's'), (0.053, 0.032, 'g'), (0.04, 0.09, 's')], 7)
    for y in (1.05, 2.16):
        with b.bei(0, y, 0):
            b.mit('messing', rau=0.26, alt=0.6)
            b.dreh([(0.04, -0.045, 's'), (0.0535, -0.036, 's'), (0.0535, 0.036, 's'), (0.04, 0.045, 's')], 7)
            if b.hoch:
                for d in (-0.027, 0.027):
                    b.dreh([(0.053, d - 0.005, 's'), (0.0565, d, 'g'), (0.053, d + 0.005, 's')], 48, nur='hoch')
                with b.lage():
                    b.schieb(0, 0, 0.053).drehX(P2)
                    schraube(b, 0.012, 0.6)
    mit(b, GOLD)
    with b.bei(0, 2.345, 0):
        b.dreh([(0.03, -0.04, 's'), (0.034, -0.032, 'g'), (0.056, 0.0, 'g'), (0.036, 0.042, 'g'), (0, 0.055)] if b.hoch else [(0.036, -0.035, 's'), (0.056, 0.0, 'g'), (0.036, 0.042, 'g'), (0, 0.055)], 7)


@S.modell(kachel=128, aus=0.006, offen=0.02)
def messingrohr(b):
    """Ein Stück Rohr aus Messing, 1 m lang (x von −0.5 bis 0.5), Halbmesser 0.034, an jedem Ende ein Ring. Der Raum reiht die Stücke aneinander: Traufe, First, Handlauf."""
    mit(b, GOLD)
    with b.lage():
        b.schieb(-0.5, 0, 0).drehZ(-P2)
        b.dreh([(0.034, 0, 's'), (0.034, 0.5, 'g'), (0.034, 1, 's')], 7)
        if b.hoch:
            b.mit('messing', rau=0.26, alt=0.6)
            for y in (0.02, 0.98):
                b.dreh([(0.0335, y - 0.018, 's'), (0.0385, y - 0.014, 'g'), (0.0385, y + 0.014, 'g'), (0.0335, y + 0.018, 's')], 48, nur='hoch')


def _faltenwurf(b, stoff, hoch, breit, tief, falten, seg, stufen, stark=0.13, mitte=0.0, wichtig=1.0):
    """Zusammengeraffter Stoff: ein Bündel, dessen halbe Breite und Tiefe über die Höhe wechseln (breit, tief: Funktionen der Höhe). Rundum geschlossen."""
    mit(b, stoff)

    def f(u, v):
        y, w = hoch * v, TAU * u
        k = 1.0
        if b.hoch:
            k = 1 + stark * (0.62 * np.cos(falten * w + 1.6 * y) + 0.38 * np.cos((falten + 4) * w - 2.3 * y + 1.0)) * (0.55 + 0.45 * np.cos(3.0 * y + w))
        return np.stack([np.cos(w) * breit(y) * k, y, mitte - np.sin(w) * tief(y) * k], -1)
    b.flaeche(f, seg, stufen, fein=(260, 220), wichtig=wichtig)


@S.modell(kachel=320, aus=0.016, ao=0.05, offen=0.2)
def raffung(b):
    """Ein geraffter Vorhang an einer Zeltstange: 2.4 hoch, oben 0.46 breit, bei y = 1.2 von einem rosa Band gehalten. Die Mitte im Ursprung, 6 cm nach vorne und hinten. Die Rosen am Band setzt der Raum."""
    b_ = kurve([0, 0.35, 0.8, 1.08, 1.2, 1.32, 1.65, 2.1, 2.4], [0.15, 0.142, 0.108, 0.066, 0.05, 0.062, 0.115, 0.185, 0.23])
    t_ = kurve([0, 0.8, 1.2, 1.65, 2.4], [0.062, 0.058, 0.044, 0.05, 0.036])
    _faltenwurf(b, WEISS, 2.4, b_, t_, 11, 12, [0, 0.2, 0.36, 0.5, 0.62, 0.8, 1])
    mit(b, ROSA)
    with b.bei(0, 1.2, 0):
        b.mass(1, 1, 0.86)
        b.dreh([(0.05, -0.043, 's'), (0.0565, -0.034, 'g'), (0.0565, 0.034, 'g'), (0.05, 0.043, 's')], 10)
        if b.hoch:
            for i in range(4):
                b.dreh([(0.056, -0.03 + i * 0.018, 's'), (0.0595, -0.024 + i * 0.018, 'g'), (0.056, -0.018 + i * 0.018, 's')], 64, nur='hoch')


@S.modell(kachel=192, aus=0.012, ao=0.04, offen=0.25)
def tuchfuss(b):
    """Der Fuss des Rosenbogens: Tuch um die Stange gewickelt, 0.95 hoch, unten ausgestellt."""
    b_ = kurve([0, 0.2, 0.5, 0.8, 0.95], [0.185, 0.148, 0.118, 0.085, 0.066])
    _faltenwurf(b, WEISS, 0.95, b_, b_, 9, 10, [0, 0.25, 0.6, 0.86, 1], 0.12)
    mit(b, ROSA)
    with b.bei(0, 0.83, 0):
        b.dreh([(0.08, -0.03, 's'), (0.0905, -0.022, 'g'), (0.0865, 0.022, 'g'), (0.074, 0.03, 's')], 10)


@S.modell(kachel=192, aus=0.012, offen=0.5)
def volant(b):
    """Der Volant an der Traufe: 1.0 breit, vier Bögen, sie hängen von y = 0 bis −0.24. Schaut nach +z, die Farbe des Stoffs gibt der Raum."""
    b.mit('tuch', farbe=HELL, farbton=1, rau=0.84, faden=0)
    unten = lambda u: -0.15 - 0.09 * np.abs(np.sin(4 * math.pi * u)) ** 0.8

    def f(u, v):
        welle = np.cos(TAU * 8 * u) * 0.005 * v if b.hoch else 0.0
        return np.stack([u - 0.5, unten(u) * v, 0.008 + 0.012 * v * np.sin(4 * math.pi * u) ** 2 + welle], -1)
    b.flaeche(f, 16, 1, fein=(320, 40), wende=True)
    if b.hoch:
        mit(b, ROSA)
        for i in range(4):
            weg = [tuple(f(np.array((i + t) / 4), np.array(0.985)) + [0, 0, 0.001]) for t in np.linspace(0.005, 0.995, 28)]
            b.rohr(weg, 0.0065, 10, nur='hoch')
        with b.bei(0, -0.012, 0.009):
            b.kasten(-0.5, -0.004, 0, 0.5, 0.004, 0.0022, 0, nur='hoch')


@S.modell(kachel=192, aus=0.01, offen=0.05)
def zeltrolle(b):
    """Die aufgerollte Zeltbahn über der Öffnung: 1.0 lang entlang x, die Achse im Ursprung, zwei rosa Bänder bei x = ±0.3. Der Raum streckt sie (rand 0.12, kern 0)."""
    b.mit('tuch', farbe=0xf0e2c8, rau=0.84, faden=0)
    b.rohr([(-0.5, 0, 0), (-0.34, 0, 0), (-0.26, 0, 0), (0.26, 0, 0), (0.34, 0, 0), (0.5, 0, 0)], 0.066, 9)
    if b.hoch:
        for i in range(5):      # die Lagen wickeln sich schräg um die Rolle
            w = i * 1.27
            b.rohr([(x, math.cos(w + x * 0.5) * 0.0655, math.sin(w + x * 0.5) * 0.0655) for x in np.linspace(-0.5, 0.5, 14)], 0.0042, 8, nur='hoch')
        for s in (-1, 1):      # Schnecke an beiden Enden
            weg = [(s * 0.5005, math.cos(t) * (0.004 + t * 0.0026), math.sin(t) * (0.004 + t * 0.0026)) for t in np.linspace(0, 23, 150)]
            b.mit('farbe', farbe=0x9d8a6a, rau=0.9)
            b.rohr(weg, 0.0016, 6, nur='hoch')
    mit(b, ROSA)
    for x in (-0.3, 0.3):
        b.rohr([(x - 0.026, 0, 0), (x - 0.022, 0, 0), (x + 0.022, 0, 0), (x + 0.026, 0, 0)], [0.066, 0.0705, 0.0705, 0.066], 9, zu='keins')


@S.modell(kachel=224, aus=0.006, offen=0.05)
def lampion(b):
    """Papierlampion mit Rippen aus Draht, Halbmesser 0.14, die Mitte im Ursprung, oben und unten eine Kappe aus Messing. Der Raum lässt ihn leuchten und tönt ihn."""
    R, n = 0.14, 11
    if not b.hoch:
        b.mit('papier', farbe=0xfff0c8, farbton=1)
        b.dreh([(R * math.cos(w), R * 0.94 * math.sin(w), 'g') for w in (-1.2, -0.8, -0.32, 0.32, 0.8, 1.2)], 12)
    else:
        w = np.linspace(-1.2, 1.2, n + 1)
        for i in range(n):      # zwischen zwei Drähten bläht sich das Papier, in der Mitte scheint das Licht am hellsten durch
            m = abs((i + 0.5) / n * 2 - 1)
            b.mit('papier', farbe=tuple(int(a + (c - a) * m ** 1.5) for a, c in zip((255, 240, 196), (246, 186, 104))), farbton=1, rau=0.8)
            t = np.linspace(w[i], w[i + 1], 9)
            r = R * (0.982 + 0.022 * np.sin(np.linspace(0, math.pi, 9)) ** 0.7)
            b.dreh([(float(q * math.cos(a)), float(q * 0.94 * math.sin(a)), 'g') for q, a in zip(r, t)], 64, nur='hoch')
        b.mit('papier', farbe=0xb98a4c, farbton=1, rau=0.8)
        for a in w[1:-1]:
            r, y = R * 0.984 * math.cos(a), R * 0.94 * 0.984 * math.sin(a)
            b.dreh([(r - 0.001, y - 0.0013, 's'), (r + 0.0011, y, 'g'), (r - 0.001, y + 0.0013, 's')], 64, nur='hoch')
    mit(b, GOLD)
    for s in (-1, 1):
        with b.lage():
            b.schieb(0, s * 0.122, 0)
            if s < 0:
                b.drehX(math.pi)
            b.dreh([(0.0535, -0.002, 's'), (0.05, 0.012, 'g'), (0.026, 0.019, 's'), Grob(1), (0, 0.021)] if b.hoch else [(0.0535, -0.002, 's'), (0.044, 0.0165, 's'), (0, 0.02)], 6, wichtig=0.7)


# ---------- Schleifen, Rosen aus Band ----------
def _schleife(b, g=1.0, lang=0.2, stoff=ROSA, seg=6):
    """Eine gebundene Schleife im Ursprung, sie schaut nach +z: zwei Schlaufen, der Knoten und zwei Bänder, die «lang» hinunterhängen."""
    mit(b, stoff)
    with b.lage():
        b.mass(g)
        for s in (-1, 1):
            def schlaufe(u, v, s=s):
                w = u * TAU
                k = 0.013 * (1 - v) + 0.047 * np.sin(np.clip(0.05 + v * 0.95, 0, 1) ** 1.15 * math.pi) ** 0.72
                if b.hoch:
                    k = k * (1 + 0.16 * np.cos(6 * w + 0.6) * (1 - v) ** 0.8)
                return np.stack([s * (0.012 + 0.098 * v), k * np.cos(w) + 0.016 * v - 0.012 * v * v, 0.016 + 0.46 * k * np.sin(w)], -1)
            b.flaeche(schlaufe, seg, [0, 0.42, 0.8, 1], fein=(72, 40), wende=s < 0)

            def band(u, v, s=s):
                q, L = u * 2 - 1, lang / g
                x = s * (0.008 + 0.062 * v ** 0.75) + q * (0.012 + 0.012 * v)
                kerbe = 0.02 * (1 - np.abs(q)) * np.clip((v - 0.9) / 0.1, 0, 1) if b.hoch else 0.0
                return np.stack([x, -0.008 - L * v + kerbe, 0.012 + 0.005 * np.sin(v * 7 + s) + (0.0022 * np.cos(q * 7) if b.hoch else 0.0)], -1)
            b.flaeche(band, 1, [0, 0.45, 1], fein=(24, 60), wende=True)
        with b.bei(0, 0, 0.018):
            b.mass(0.8, 1.05, 0.72)
            b.kugel(0.023, 6, 4)
            if b.hoch:
                for i in range(3):
                    b.rohr([(-0.012 + i * 0.012, -0.0215, 0.006), (-0.01 + i * 0.01, 0, 0.0235), (-0.012 + i * 0.012, 0.0215, 0.006)], 0.0034, 8, nur='hoch')


class _Rand:
    """Der Rand eines gerundeten Rechtecks als Weg: u von 0 bis 1 → Ort (x, z) und die Richtung nach aussen. Damit fällt ein Tuch in Falten um einen Tisch oder einen Stuhl."""

    def __init__(self, bx, bz, r, mx=0.0, mz=0.0):
        self.a = (bx, bz, r, mx, mz)
        l = np.cumsum([0, 2 * (bz - r), r * P2, 2 * (bx - r), r * P2, 2 * (bz - r), r * P2, 2 * (bx - r), r * P2])
        self.umfang, self.l = l[-1], l / l[-1]

    def ecken(self, seite=0, ecke=2):
        """Die Stellen fürs Spielmodell: «seite» zusätzliche Punkte je Seite, «ecke» Strecken je Ecke."""
        aus = []
        for i in range(8):
            n = ecke if i % 2 else seite + 1
            aus += list(np.linspace(self.l[i], self.l[i + 1], n + 1)[:-1])
        return aus + [1.0]

    def __call__(self, u):
        bx, bz, r, mx, mz = self.a
        s = np.clip(u, 0, 1)
        i = np.clip(np.searchsorted(self.l, s, side='right') - 1, 0, 7)
        t = (s - self.l[i]) / (self.l[i + 1] - self.l[i])
        k = i // 2
        cx, cz = np.array([bx - r, -(bx - r), -(bx - r), bx - r]), np.array([-(bz - r), -(bz - r), bz - r, bz - r])      # Mitten der Ecken, in die jede Seite mündet
        w = np.where(i % 2 == 1, (k + t) * P2, k * P2)
        nx, nz = np.cos(w), -np.sin(w)
        vor = (k - 1) % 4      # die Ecke, aus der eine Seite kommt
        ex, ez = np.where(i % 2 == 1, cx[k], cx[vor] + (cx[k] - cx[vor]) * t), np.where(i % 2 == 1, cz[k], cz[vor] + (cz[k] - cz[vor]) * t)
        return mx + ex + nx * r, mz + ez + nz * r, nx, nz


def _rock(b, rand, hoch, stufen, weite, falten, tief, us, wichtig=1.0, fein=(420, 160)):
    """Ein Tuch, das rund um «rand» bis zum Boden fällt. weite: so weit steht es ab (Funktion der Höhe), falten: wie viele, tief: wie tief sie unten sind. stufen: Höhen fürs Spielmodell"""
    def f(u, v):
        y = hoch * v
        x, z, nx, nz = rand(u)
        unten = np.clip(1 - v, 0, 1) ** 1.25
        d = weite(y) + tief * unten * (np.cos(TAU * falten * u) if not b.hoch else 0.78 * np.cos(TAU * falten * u) + 0.3 * np.cos(TAU * (falten + 5) * u + 1.3) + 0.2 * np.cos(TAU * (falten * 2 - 3) * u + 2.1))
        return np.stack([x + nx * d, y, z + nz * d], -1)
    b.flaeche(f, us, stufen, fein=fein, wichtig=wichtig)


# ---------- Das Fest: Tische, Stühle, Gedecke ----------
@S.modell(kachel=416, aus=0.014, ao=0.07, offen=0.12)
def husse(b):
    """Ein Stuhl mit weisser Husse und rosa Schleife. Er schaut nach +z, der Sitz bei y = 0.46, die Lehne endet bei 0.95, hinten hängt die Schleife."""
    mit(b, WEISS)
    r = _Rand(0.2, 0.21, 0.05, 0, -0.01)
    w = kurve([0, 0.2, 0.4, 0.445], [0.026, 0.013, 0.004, 0.0])
    _rock(b, r, 0.445, [0, 0.45, 1], w, 14, 0.011, r.ecken(1, 2), 1.0)
    b.zug([(0, 0.445, 'n'), (-0.004, 0.456, 'g'), (-0.022, 0.464, 'n'), ('zu', 0.466)] if b.hoch else [(0, 0.445, 'n'), (-0.018, 0.464, 'n'), ('zu', 0.464)], Rechteck(0.2, 0.21, 0.05, 2, 0, -0.01), wichtig=0.8)
    # die Lehne: oben rund, ein weiches Polster unter dem Stoff
    with b.lage():
        b.schieb(0, 0.66, -0.2205).drehX(P2 - 0.05)
        b.zug([('zu', 0), (-0.018, 0.0, 'v'), (0, 0.018, 'n'), (0, 0.062, 'v'), (-0.018, 0.08, 'n'), ('zu', 0.083 if b.hoch else 0.08)], Rechteck(0.2, 0.292, 0.105, 3))
        if b.hoch:      # über und unter der Schärpe ist der Stoff gerafft: flache Falten, die auslaufen
            for y, t in ((0.0815, -1), (0.0, 1)):      # vorne und hinten
                for i, x in enumerate((-0.15, -0.09, -0.025, 0.04, 0.1, 0.155)):
                    for s in (-1, 1):
                        z, L = 0.007 + s * 0.03, 0.08 + 0.02 * ((i * 5 + s) % 3)
                        b.rohr([(x, y + t * 0.0272, z), (x + 0.008 * s, y + t * 0.0285, z + s * L * 0.5), (x + 0.014 * s, y + t * 0.0315, z + s * L)], 0.03, 16, nur='hoch')
    mit(b, ROSA)
    if b.hoch:      # die Schärpe rund um die Lehne
        b.zug([(-0.003, 0.612, 's'), (0.0045, 0.618, 'g'), (0.0035, 0.65, 'g'), (0.0045, 0.688, 'g'), (-0.003, 0.694, 's')], Rechteck(0.2, 0.0415, 0.02, 8, 0, -0.18), nur='hoch')
        for y in (0.634, 0.668):
            b.zug([(0.003, y - 0.003, 's'), (0.0062, y, 'g'), (0.003, y + 0.003, 's')], Rechteck(0.2, 0.0415, 0.02, 8, 0, -0.18), nur='hoch')
    with b.lage():
        b.schieb(0, 0.655, -0.222).drehY(math.pi)
        _schleife(b, 1.12, 0.29)


@S.modell(kachel=416, aus=0.014, ao=0.09, offen=0.1)
def tischtuch(b):
    """Der runde Tisch: ein weisses Tuch bis zum Boden, in Falten. Die Platte liegt bei y = 0.74, Halbmesser 0.5, unten 0.57."""
    mit(b, WEISS)
    n = 15
    r_ = kurve([0, 0.3, 0.6, 0.715], [0.572, 0.545, 0.516, 0.505])

    def f(u, v):
        y, w = 0.722 * v, TAU * u
        a = np.clip(1 - v, 0, 1) ** 1.1
        k = 0.034 * a * np.cos(n * w)
        if b.hoch:
            k = 0.03 * a * np.cos(n * w + 0.35 * np.sin(3 * w)) + 0.008 * a * np.cos((2 * n - 4) * w + 1.0) + 0.0055 * a ** 0.5 * np.cos((n + 7) * w)
        r = r_(y) + k
        return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
    b.flaeche(f, 2 * n, [0, 0.42, 0.86, 1], fein=(540, 150))
    b.dreh([(0.505, 0.722, 'n'), (0.49, 0.74, 'n'), Grob(2), (0.3, 0.74, 'g'), (0, 0.74)], 2 * n, wichtig=0.8)
    if b.hoch:      # ein goldener Streifen, flach aufgestickt: Feineres wäre in dieser Auflösung nur schmutzig
        b.mit('tuch', farbe=0xe6c583, rau=0.5, faden=0)
        b.dreh([(0.461, 0.7405, 's'), (0.446, 0.7405, 's')], 128, nur='hoch')


@S.modell(kachel=224, aus=0.004, ao=0.03, offen=0.05)
def gedeck(b):
    """Ein Gedeck: Teller mit Goldrand (Halbmesser 0.105), darauf die gerollte Serviette in Rosa mit goldenem Ring, Gabel und Messer. Wer davor sitzt, sitzt bei −z."""
    b.mit('porzellan')
    b.dreh([(0.05, 0, 's'), (0.1, 0.0125, 'g'), (0.105, 0.0165, 's'), (0.101, 0.0175, 's'), (0.07, 0.0075, 'g'), Grob(2), (0, 0.007)] if b.hoch else [(0.05, 0, 's'), (0.105, 0.0165, 's'), (0.07, 0.0075, 'g'), Grob(2), (0, 0.007)], 12)
    if b.hoch:
        mit(b, GOLD)
        b.dreh([(0.1035, 0.0163, 's'), (0.1032, 0.0186, 'g'), (0.0985, 0.0172, 's')], 96, nur='hoch')
        b.dreh([(0.0745, 0.0076, 's'), (0.0735, 0.0091, 'g'), (0.072, 0.0076, 's')], 96, nur='hoch')
    mit(b, ROSA)
    with b.lage():
        b.schieb(0, 0.0205, 0).drehY(0.18)
        b.mass(1, 0.62, 1)
        b.rohr([(0, 0, -0.066), (0, 0, -0.012), (0, 0, 0.012), (0, 0, 0.066)] if b.hoch else [(0, 0, -0.066), (0, 0, 0), (0, 0, 0.066)], [0.027, 0.0165, 0.0165, 0.029] if b.hoch else [0.027, 0.0165, 0.029], 6)
        if b.hoch:
            for i in range(9):
                w = i / 9 * math.pi
                b.rohr([(math.cos(w) * 0.0265, math.sin(w) * 0.0265, -0.064), (math.cos(w) * 0.0158, math.sin(w) * 0.0158, 0), (math.cos(w) * 0.0282, math.sin(w) * 0.0282, 0.064)], 0.0024, 8, nur='hoch')
            mit(b, GOLD)
            b.rohr([(0, 0, -0.009), (0, 0, 0.009)], 0.0195, 32, nur='hoch', zu='keins')
    b.mit('messing', rau=0.16, alt=0.15)
    for x0, x1, z1 in ((0.12, 0.143, 0.073), (-0.141, -0.122, 0.078)):      # links die Gabel, rechts das Messer: flach auf dem Tuch
        b.flaeche(lambda u, v, x0=x0, x1=x1, z1=z1: np.stack([x0 + (x1 - x0) * u, np.full(np.shape(u), 0.004), -0.088 + (z1 + 0.088) * v], -1), 1, 1, fein=(2, 2), wende=True)
    if b.hoch:
        mit(b, WEISS)
        b.kasten(0.12, 0.0035, -0.088, 0.143, 0.0046, 0.073, 0, nur='hoch')
        b.kasten(-0.141, 0.0035, -0.088, -0.122, 0.0046, 0.078, 0, nur='hoch')
        b.mit('messing', rau=0.16, alt=0.15)
        b.kasten(0.129, 0.004, -0.082, 0.134, 0.0066, 0.03, 0.001, nur='hoch')
        b.kasten(0.1235, 0.004, 0.026, 0.1395, 0.0066, 0.04, 0.001, nur='hoch')
        for i in range(4):
            b.kasten(0.1235 + i * 0.0045, 0.004, 0.038, 0.126 + i * 0.0045, 0.0066, 0.068, 0.0008, nur='hoch')
        b.kasten(-0.1345, 0.004, -0.082, -0.1285, 0.0066, -0.005, 0.001, nur='hoch')
        b.kasten(-0.1375, 0.004, -0.005, -0.1265, 0.0062, 0.072, 0.001, nur='hoch')


@S.modell(kachel=128, aus=0.003, offen=0.05)
def sektglas(b):
    """Ein Sektglas, 0.215 hoch, zu drei Vierteln voll."""
    b.mit('glas', farbe=0xe9e4d6, rau=0.05)
    b.dreh([(0.031, 0.0015, 's'), (0.005, 0.0075, 's'), Grob(2), (0.0046, 0.082, 's')], 8)
    b.dreh([(0.0046, 0.078, 's'), Wechsel('keramik', farbe=0xf2c558, rau=0.07), (0.0235, 0.105, 'g'), (0.0272, 0.165, 's'), Wechsel('glas', farbe=0xf3efe4, rau=0.05), (0.0262, 0.215, 's'), Wechsel('keramik', farbe=0xf7d983, rau=0.12), Grob(2), (0, 0.208)], 8)
    if b.hoch:
        b.mit('farbe', farbe=0xfff6d8, rau=0.2)
        for i in range(26):
            w, y = i * 2.4, 0.1 + (i * 37 % 26) / 26 * 0.062
            with b.bei(math.cos(w) * np.interp(y, [0.09, 0.105, 0.165], [0.018, 0.0232, 0.027]), y, math.sin(w) * np.interp(y, [0.09, 0.105, 0.165], [0.018, 0.0232, 0.027])):
                b.kugel(0.0013, 8, 5, nur='hoch')


@S.modell(kachel=160, aus=0.004, offen=0.05)
def goldvase(b):
    """Die Goldvase für die Rosen, 0.14 hoch. Die Blumen setzt der Raum."""
    mit(b, GOLD)
    b.dreh([(0.041, 0, 's'), (0.044, 0.008, 's'), (0.055, 0.04, 'g'), (0.045, 0.075, 'g'), (0.031, 0.095, 'g'), (0.045, 0.14, 's'), (0.038, 0.136, 's'), Grob(2), (0, 0.11)], 10)
    if b.hoch:
        for i in range(20):      # gerippt
            with b.lage():
                b.drehY(i / 20 * TAU)
                b.rohr([(0.045, 0.012, 0), (0.0545, 0.04, 0), (0.0445, 0.075, 0), (0.032, 0.093, 0)], [0.003, 0.0052, 0.0042, 0.002], 10, nur='hoch')


@S.modell(kachel=224, aus=0.006, ao=0.04, offen=0.35)
def laterne(b):
    """Eine goldene Laterne, 0.36 hoch, 0.16 breit. Innen ist sie leer: Kerze und Flamme setzt der Raum hinein (Boden bei y = 0.022)."""
    mit(b, GOLD)
    q = dict(start=math.pi / 4)
    b.dreh([(0.113, 0, 's'), (0.113, 0.014, 's'), (0.1, 0.022, 's'), (0, 0.022)], 4, **q)
    b.dreh([(0, 0.206), (0.118, 0.206, 's'), (0.118, 0.218, 's'), (0.05, 0.268, 's'), (0.05, 0.29, 's'), (0.03, 0.3, 's'), (0, 0.306)], 4, **q)
    for x in (-1, 1):
        for z in (-1, 1):
            b.kasten(x * 0.066 - 0.0075, 0.02, z * 0.066 - 0.0075, x * 0.066 + 0.0075, 0.208, z * 0.066 + 0.0075, 0, ohne='uo')
    b.rohr([(math.sin(w) * 0.027, 0.326 - math.cos(w) * 0.027, 0) for w in np.linspace(0.3, TAU - 0.3, 7)], 0.0046, 4, zu='keins')
    if b.hoch:
        for x in (-1, 1):
            for z in (-1, 1):
                with b.bei(x * 0.066, 0.034, z * 0.066):
                    b.kugel(0.0118, 14, 8, nur='hoch')
                with b.bei(x * 0.066, 0.194, z * 0.066):
                    b.kugel(0.0118, 14, 8, nur='hoch')
        for i in range(4):      # Lüftungsschlitze im Dach
            with b.lage():
                b.drehY(i * P2)
                b.mit('farbe', farbe=0x5a3a18, rau=0.8)
                for x in (-0.012, 0, 0.012):
                    b.kasten(x - 0.0025, 0.2735, 0.0345, x + 0.0025, 0.2865, 0.0362, 0, nur='hoch')


# ---------- Gaben ----------
@S.modell(kachel=320, aus=0.012, ao=0.07, offen=0.1)
def gabentisch(b):
    """Der Gabentisch: 0.9 × 0.6, 0.72 hoch, weisses Tuch bis zum Boden, darüber ein rosa Läufer, vorne eine Schleife."""
    mit(b, WEISS)
    r = _Rand(0.44, 0.29, 0.04)
    w = kurve([0, 0.3, 0.6, 0.7], [0.036, 0.02, 0.005, 0.0])
    _rock(b, r, 0.7, [0, 0.45, 1], w, 21, 0.014, r.ecken(2, 1))
    b.zug([(0, 0.7, 'n'), (-0.014, 0.72, 'n'), ('zu', 0.72)], Rechteck(0.44, 0.29, 0.04, 1), wichtig=0.7)
    if b.hoch:
        mit(b, ROSA)
        for z in (-1, 1):
            platz = lambda u, v, z=z: np.stack([(u - 0.5) * 0.3 * z, 0.7215 - 0.33 * v - 0.004 * np.cos(u * TAU * 3) * v, z * (0.2935 + 0.029 * v + 0.0025 * np.cos(u * TAU * 3) * v)], -1)
            b.flaeche(platz, 1, 1, fein=(90, 60), nur='hoch', wende=True)
        b.kasten(-0.15, 0.7195, -0.294, 0.15, 0.7225, 0.294, 0, nur='hoch')
        mit(b, GOLD)
        for x in (-0.146, 0.146):
            b.kasten(x - 0.003, 0.722, -0.292, x + 0.003, 0.7236, 0.292, 0, nur='hoch')
    with b.bei(0, 0.6, 0.3):
        _schleife(b, 1.0, 0.2, GOLD_BAND)


@S.modell(kachel=256, aus=0.008, ao=0.05, offen=0.12)
def geschenk(b):
    """Ein Geschenk mit Deckel, Band und Schleife: 0.3 × 0.24, 0.26 hoch. Das Papier färbt der Raum, das Band ist cremefarben. Der Raum bringt es auf jede Grösse (rand 0.02, kern 0.12)."""
    b.mit('papier', farbe=0xb4b4b4, farbton=1, rau=0.42)
    b.zug([(0, 0, 's'), (0, 0.185, 's')], Rechteck(0.144, 0.114))
    b.zug([(0, 0.183, 's'), (0.006, 0.183, 's'), (0.006, 0.26, 's'), ('zu', 0.26)], Rechteck(0.144, 0.114))
    if b.hoch:
        b.mit('papier', farbe=0xffffff, rau=0.3)      # im Spiel nimmt auch das Band die Farbe des Papiers an, nur viel heller
        for bx, bz, dx, dz in ((0.017, 0.1155, 0, 0.006), (0.1455, 0.017, 0.006, 0)):      # über Kreuz, am Deckel steht es weiter vor
            b.kasten(-bx, 0.001, -bz, bx, 0.184, bz, 0, nur='hoch')
            b.kasten(-bx - dx, 0.184, -bz - dz, bx + dx, 0.2618, bz + dz, 0.001, nur='hoch')
    with b.lage():
        b.schieb(0, 0.258, 0).drehX(-P2)
        _schleife(b, 0.92, 0.1, BAND)


@S.modell(kachel=192, aus=0.008, ao=0.05, offen=0.12)
def hutschachtel(b):
    """Eine runde Schachtel mit Deckel, Halbmesser 0.13, 0.17 hoch, gestreift. Das Papier färbt der Raum."""
    b.mit('papier', farbe=0xb4b4b4, farbton=1, rau=0.42)
    b.dreh([(0.124, 0, 's'), (0.124, 0.122, 's')], 14)
    b.dreh([(0.124, 0.12, 's'), (0.131, 0.12, 's'), (0.131, 0.17, 's'), Grob(2), (0, 0.17)], 14)
    if b.hoch:
        b.mit('papier', farbe=0xfff6e6, rau=0.42)
        for i in range(12):
            b.dreh([(0.1235, 0.001, 's'), (0.1249, 0.001, 's'), (0.1249, 0.121, 's'), (0.1235, 0.121, 's')], 6, start=i / 12 * TAU, bogen=TAU / 24, nur='hoch')
        mit(b, GOLD)
        b.dreh([(0.1305, 0.121, 's'), (0.1325, 0.1225, 'g'), (0.1325, 0.1285, 'g'), (0.1305, 0.13, 's')], 96, nur='hoch')
    with b.lage():
        b.schieb(0, 0.169, 0).drehX(-P2)
        _schleife(b, 0.85, 0.08, BAND, 5)


# ---------- Das Küchenzelt ----------
ALU = ('stahl', dict(strich='y', rau=0.3, alt=0.5, farbe=0xc6c0b6))


@S.modell(kachel=512, aus=0.012, ao=0.09, offen=0.35)
def kuehlkiste(b):
    """Kühlkiste vom Partyservice: 0.84 × 0.72, 0.6 hoch, innen hohl (0.74 × 0.62, der Boden auf 0.2). Der Deckel lehnt offen nach hinten (bis y = 1.32, z = −0.45). Vorne bei z = 0.36. Den Lack färbt der Raum."""
    lack, innen = ('lack', dict(farbe=HELL, farbton=1, rau=0.28, abrieb=0.3)), ('kunststoff', dict(farbe=0xe6e6e0, rau=0.4))
    u = Rechteck(0.42, 0.36, 0.03, 2)
    mit(b, lack)
    b.zug([(0, 0.035, 's'), (0, 0.592, 'v'), (-0.006, 0.6, 'n'), Wechsel(*innen[:1], **innen[1]), (-0.046, 0.6, 's'), (-0.05, 0.2, 's'), ('zu', 0.2)], u)
    with b.lage():
        b.schieb(0, 0.6, -0.312).drehX(-0.12)
        with vorne(b, 0.362, -0.072):
            mit(b, lack)
            b.zug([(0, 0, 's'), (0, 0.064, 'v'), (-0.006, 0.07, 'n'), Wechsel(*innen[:1], **innen[1]), (-0.032, 0.07, 's'), (-0.04, 0.052, 's'), ('zu', 0.052)], u)
            if b.hoch:
                mit(b, ALU)      # Rahmen aus Aluminium, eine Dichtung aus Gummi, im Deckel ein geprägtes Feld
                b.zug([(0.0005, 0.042, 's'), (0.0035, 0.044, 'g'), (0.0035, 0.066, 'g'), (-0.004, 0.0735, 'g'), (-0.012, 0.0735, 's'), (-0.013, 0.069, 's')], u, nur='hoch')
                b.mit('gummi', farbe=0x6e6a66)
                b.zug([(-0.019, 0.069, 's'), (-0.0205, 0.0755, 'g'), (-0.027, 0.0755, 'g'), (-0.0285, 0.069, 's')], u, nur='hoch')
                b.mit(*innen[:1], **innen[1])
                b.zug([(-0.075, 0.051, 's'), (-0.079, 0.0575, 'g'), (-0.087, 0.0575, 's'), (-0.093, 0.0515, 's')], u, nur='hoch')
                for x in (-0.3, 0.3):
                    for z in (-0.24, 0.24):
                        with b.bei(x * 1.31, 0.066, z * 1.39):
                            mit(b, ALU); b.kugel(0.026, 24, 12, nur='hoch')
    if b.hoch:
        mit(b, ALU)      # Kanten, Ecken und zwei Schienen rundum
        b.zug([(-0.0005, 0.556, 's'), (0.0035, 0.558, 'g'), (0.0035, 0.597, 'g'), (-0.004, 0.6045, 'g'), (-0.022, 0.6045, 's'), (-0.023, 0.599, 's')], u, nur='hoch')
        b.zug([(-0.0005, 0.036, 's'), (0.0035, 0.038, 'g'), (0.0035, 0.066, 'g'), (-0.0005, 0.068, 's')], u, nur='hoch')
        for sx in (-1, 1):
            for sz in (-1, 1):
                b.rohr([(sx * 0.39, 0.04, sz * 0.33), (sx * 0.39, 0.58, sz * 0.33)], 0.0335, 24, nur='hoch')
                for y in (0.075, 0.562):
                    with b.bei(sx * 0.388, y, sz * 0.328):
                        b.mass(1, 1.25, 1); b.kugel(0.041, 28, 14, nur='hoch')
        mit(b, lack)
        for y in (0.235, 0.4):
            b.zug([(0, y - 0.013, 's'), (0.0035, y - 0.008, 'g'), (0.0035, y + 0.008, 'g'), (0, y + 0.013, 's')], u, nur='hoch')
        b.mit('papier', farbe=0xfaf3e2)      # ein Aufkleber: Wer trägt, weiss Bescheid
        platte(b, -0.105, 0.265, 0.105, 0.372, 0.3595, 0.0012, 0.0004, 0.008, 4, nur='hoch')
        wort(b, 0xb0455a, 'TORTE', 0, 0.336, 0.3606, 0.032, tief=0.0005)
        wort(b, 0x4a3a34, 'NICHT KIPPEN', 0, 0.293, 0.3606, 0.0185, breit=0.18, tief=0.0005)
    for x in (-0.24, 0.24):      # Spannverschlüsse
        mit(b, GOLD)
        b.kasten(x - 0.034, 0.475, 0.35, x + 0.034, 0.585, 0.3725, 0, ohne='u')
        if b.hoch:
            b.kasten(x - 0.034, 0.545, 0.3715, x + 0.034, 0.584, 0.3765, 0.002, nur='hoch')
            b.kasten(x - 0.017, 0.482, 0.3715, x + 0.017, 0.553, 0.3785, 0.003, nur='hoch')
            b.rohr([(x - 0.024, 0.545, 0.3745), (x + 0.024, 0.545, 0.3745)], 0.0055, 14, nur='hoch')
            for sx in (-1, 1):
                for y in (0.49, 0.571):
                    with vorne(b, y, 0.3725 if y < 0.5 else 0.3765, x + sx * 0.026):
                        schraube(b, 0.0045, 0.4 + sx)
    mit(b, GOLD)
    b.rohr([(-0.085, 0.51, 0.364), (-0.085, 0.5, 0.398), (0.085, 0.5, 0.398), (0.085, 0.51, 0.364)], 0.0095, 6, zu='keins')
    for s in (-1, 1):
        b.rohr([(s * 0.421, 0.44, -0.095), (s * 0.458, 0.425, -0.095), (s * 0.458, 0.425, 0.095), (s * 0.421, 0.44, 0.095)], 0.0095, 5, zu='keins')
        b.mit('gummi')
        for z in (-0.28, 0.28):
            b.kasten(s * 0.34 - 0.035, 0, z - 0.035, s * 0.34 + 0.035, 0.036, z + 0.035, 0, ohne='uo', wichtig=0.4)
        mit(b, GOLD)


@S.modell(kachel=512, aus=0.012, ao=0.07, offen=0.4)
def gasherd(b):
    """Der Gasherd: 0.67 breit, 0.746 tief (vorne bei z = 0.746), die Platte bei y = 0.74, die Roste bis 0.762. Vier Flammen bei x = ±0.155, z = 0.2 und 0.546. Hinten eine Blende bis 0.86."""
    mit(b, BLECH())
    b.kasten(-0.33, 0.085, 0.01, 0.33, 0.7, 0.728, 0, ohne='uo')
    b.zug([(0, 0.698, 's'), (0.005, 0.7, 's'), (0.005, 0.736, 'v'), (0, 0.742, 'n'), ('zu', 0.742)], Rechteck(0.33, 0.368, 0, 1, 0, 0.373), wichtig=0.9)
    b.kasten(-0.335, 0.74, 0.0, 0.335, 0.86, 0.028, 0.003, ohne='u')
    # die Backofentür mit Fenster und Messinggriff
    platte(b, -0.29, 0.15, 0.29, 0.555, 0.726, 0.024, 0.004)
    if b.hoch:
        mit(b, ('stahl', dict(strich='x', rau=0.2, alt=0.4, farbe=0xc9c4bb)))
        platte(b, -0.215, 0.205, 0.215, 0.455, 0.748, 0.0045, 0.002, 0.018, 5, nur='hoch')
        b.mit('farbe', farbe=0x3a1d10, rau=0.08)
        platte(b, -0.198, 0.222, 0.198, 0.438, 0.7505, 0.0035, 0.001, 0.012, 5, nur='hoch')
        for i, c in enumerate((0x6e3010, 0x9c4a14, 0xc8691e)):      # drinnen glüht es
            strich(b, c, [(-0.17 + i * 0.02, 0.262 - i * 0.006), (0.17 - i * 0.02, 0.262 - i * 0.006)], 0.028 - i * 0.008, 0.754, 0.02, 0.08)
        b.mit('farbe', farbe=0x2a1c16, rau=0.4)
        for y in (0.31, 0.375):
            b.kasten(-0.197, y, 0.753, 0.197, y + 0.0045, 0.7548, 0, nur='hoch')
        b.mit('farbe', farbe=0x46423e, rau=0.8)
        b.kasten(-0.331, 0.566, 0.727, 0.331, 0.571, 0.7285, 0, nur='hoch')
        b.mit('messing', rau=0.16, alt=0.2)
        with b.bei(0, 0.51, 0.7502):
            b.mass(0.045, 0.045, 0.004)
            ente(b, True)
        for x in (-0.312, 0.312):
            for y in (0.12, 0.34, 0.545):
                with vorne(b, y, 0.728, x):
                    schraube(b, 0.006, 0.5 + x + y, CHROM)
        b.mit('farbe', farbe=0x4a4642, rau=0.8)
        for i in range(9):      # Lüftungsschlitze in der Blende
            platte(b, -0.27 + i * 0.0625, 0.8, -0.23 + i * 0.0625, 0.812, 0.0275, 0.0012, 0.0003, 0.005, 3, nur='hoch')
    mit(b, GOLD)
    b.rohr([(-0.235, 0.522, 0.748), (-0.235, 0.522, 0.79), (0.235, 0.522, 0.79), (0.235, 0.522, 0.748)], 0.0125, 6, zu='keins', eckig=True)
    for i in range(5):      # Drehknöpfe aus Messing
        with vorne(b, 0.634, 0.728, -0.25 + i * 0.125):
            b.mit('messing', rau=0.2, alt=0.4)
            b.dreh([(0.031, 0, 's'), (0.028, 0.008, 's'), (0.0235, 0.009, 's'), (0.0215, 0.032, 's'), Grob(2), (0, 0.034)] if b.hoch else [(0.03, 0, 's'), (0.0225, 0.032, 's'), Grob(2), (0, 0.034)], 8)
            if b.hoch:
                for k in range(16):
                    w = k / 16 * TAU
                    b.rohr([(math.cos(w) * 0.0228, 0.01, math.sin(w) * 0.0228), (math.cos(w) * 0.0216, 0.031, math.sin(w) * 0.0216)], 0.0016, 6, nur='hoch')
                b.mit('farbe', farbe=0xfaf0dc, rau=0.5)
                b.kasten(-0.0018, 0.0335, -0.021, 0.0018, 0.0352, -0.006, 0, nur='hoch')
    if b.hoch:      # die Mulde unter den Rosten: dunkel eingebrannt
        b.mit('eingebrannt', rau=0.42)
        for x in (-0.158, 0.158):
            b.zug([('zu', 0.7425), (0, 0.7425, 's'), (0.003, 0.746, 'g'), (0.008, 0.742, 's')], Rechteck(0.138, 0.32, 0.02, 6, x, 0.373), nur='hoch')
    for x in (-0.155, 0.155):
        for z in (0.2, 0.546):
            with b.bei(x, 0.741, z):
                b.mit('gusseisen', rau=0.5)
                b.dreh([(0.05, 0, 's'), (0.044, 0.013, 's'), Grob(2), (0, 0.015)], 8, wichtig=0.7)
                if b.hoch:
                    mit(b, GOLD)
                    b.dreh([(0.049, 0.002, 's'), (0.053, 0.005, 'g'), (0.048, 0.008, 's')], 48, nur='hoch')
        b.mit('gusseisen', rau=0.52, blank=0.5)      # je zwei Flammen teilen sich einen Rost
        for q in (-0.128, 0.128):
            b.kasten(x + q - 0.006, 0.746, 0.066, x + q + 0.006, 0.764, 0.68, 0, ohne='u', wichtig=0.6)
        for z in (0.066, 0.2, 0.373, 0.546, 0.668):
            b.kasten(x - 0.128, 0.748, z - 0.0055, x + 0.128, 0.7645, z + 0.0055, 0, ohne='u', wichtig=0.6)
        b.kasten(x - 0.0055, 0.748, 0.066, x + 0.0055, 0.7645, 0.68, 0, ohne='u', wichtig=0.6)
    b.mit('messing', rau=0.24, alt=0.5)
    for x in (-0.28, 0.28):
        for z in (0.07, 0.67):
            b.kasten(x - 0.026, 0, z - 0.026, x + 0.026, 0.086, z + 0.026, 0, ohne='uo', wichtig=0.5)


STUFEN = (0.22, 0.385, 0.55, 0.715, 0.88, 1.05)


@S.modell(kachel=352, aus=0.006, ao=0.05, offen=0.35)
def blechwagen(b):
    """Der Blechwagen: zwei Bügel auf Rollen, 1.36 hoch, x von −0.37 bis 0.27, z ± 0.31. Schienen auf 0.22, 0.385, 0.55, 0.715, 0.88 und 1.05 (Oberkante)."""
    x0, x1, z = -0.37, 0.27, 0.31
    mit(b, BLECH('y', 0.24))
    for s in (-1, 1):
        b.rohr([(x0, 0.085, s * z), (x0, 1.27, s * z), (x0 + 0.025, 1.335, s * z), (x0 + 0.09, 1.36, s * z), (x1 - 0.09, 1.36, s * z), (x1 - 0.025, 1.335, s * z), (x1, 1.27, s * z), (x1, 0.085, s * z)], 0.0145, 5, zu='keins')
        for y in STUFEN:
            b.kasten(x0, y - 0.0125, s * z - (0.034 if s > 0 else 0), x1, y, s * z + (0 if s > 0 else 0.034), 0, wichtig=0.5)
        b.kasten(x0, 0.1, s * z - 0.012, x1, 0.126, s * z + 0.012, 0, wichtig=0.4)
    for x in (x0, x1):
        b.kasten(x - 0.012, 0.1, -z, x + 0.012, 0.126, z, 0, wichtig=0.4, ohne='')
        b.rohr([(x - (0.02 if x > 0 else -0.02), 1.342, -z), (x - (0.02 if x > 0 else -0.02), 1.342, z)], 0.011, 5, zu='keins', wichtig=0.5)
        for s in (-1, 1):
            with b.bei(x, 0, s * z):
                mit(b, GOLD)
                b.kasten(-0.02, 0.066, -0.021, 0.02, 0.1, 0.021, 0, ohne='o', wichtig=0.4)
                with b.lage():
                    b.schieb(0.008, 0.045, 0).drehX(P2)
                    b.mit('gummi')
                    b.dreh([Grob(2), (0, -0.0165), Grob(1), (0.044, -0.0145, 's'), (0.044, 0.0145, 's'), Grob(2), (0, 0.0165)], 10, wichtig=0.5)
                    if b.hoch:
                        for d in (-1, 1):
                            nabe = [(0, d * 0.0165), (0.014, d * 0.0165, 's'), (0.0125, d * 0.02, 's'), (0, d * 0.0205)]
                            mit(b, GOLD)
                            b.dreh(nabe if d > 0 else nabe[::-1], 24, nur='hoch')


def _happen(b, sorte):
    """Ein belegtes Häppchen, Halbmesser 0.045, 0.05 hoch. Im Spiel nur eine Kuppel, das Bild macht den Belag."""
    if not b.hoch:
        b.mit('keramik', farbe=0xe2b57c)
        b.dreh([(0.0455, 0.0, 's'), (0.039, 0.022, 'g'), (0, 0.044)], 6)
        return
    b.mit('kruste', farbe=0xc98a48)
    b.dreh([(0.045, 0, 's'), (0.0465, 0.006, 'g'), (0.044, 0.0125, 'g'), (0.036, 0.0145, 'n'), (0, 0.0145)], 32, nur='hoch')
    if sorte == 0:      # Lachsrose mit Dill
        for k, (r, y, n) in enumerate(((0.029, 0.018, 5), (0.018, 0.027, 4), (0.008, 0.034, 3))):
            for i in range(n):
                w = (i + k * 0.4) / n * TAU
                b.mit('keramik', farbe=(0xf2836a, 0xf59a80, 0xf7ab92)[(i + k) % 3], rau=0.3)
                with b.lage():
                    b.schieb(math.cos(w) * r * 0.62, y, -math.sin(w) * r * 0.62).drehY(w).drehZ(-0.5).mass(0.35, 0.85, 1)
                    b.kugel(0.0185 - k * 0.003, 18, 10, nur='hoch')
        b.mit('keramik', farbe=0x55873a, rau=0.6)
        for i in range(5):
            b.rohr([(0.012, 0.034, 0.006), (0.02 + i * 0.002, 0.038, 0.012 - i * 0.006), (0.031, 0.034 - i * 0.001, 0.02 - i * 0.01)], 0.0013, 6, nur='hoch')
    elif sorte == 1:      # Käsewürfel mit Tomate
        b.mit('kunststoff', farbe=0xf4c548, rau=0.4)
        with b.lage():
            b.schieb(0, 0.014, 0).drehY(0.5)
            b.kasten(-0.0195, 0, -0.0195, 0.0195, 0.021, 0.0195, 0.003, ecken=0.004, nur='hoch')
        b.mit('keramik', farbe=0xd6362a, rau=0.14)
        with b.bei(0, 0.038, 0):
            b.kugel(0.0115, 20, 12, nur='hoch')
        b.mit('keramik', farbe=0x55873a, rau=0.6)
        for i in range(3):
            with b.lage():
                b.drehY(i / 3 * TAU + 0.3).schieb(0.029, 0.0165, 0).mass(1, 0.3, 0.6)
                b.kugel(0.0095, 14, 8, nur='hoch')
    else:      # Rahmtupfer mit Beeren
        b.mit('creme')
        for r, y, q in ((0.026, 0.0185, 0.0095), (0.016, 0.0275, 0.0085)):
            for i in range(9):
                w = i / 9 * TAU
                with b.bei(math.cos(w) * r, y, math.sin(w) * r):
                    b.kugel(q, 14, 8, nur='hoch')
        for i in range(3):
            w = i / 3 * TAU
            b.mit('keramik', farbe=0xc3243a if i else 0x4a3a78, rau=0.16)
            with b.bei(math.cos(w) * 0.0095, 0.0365, math.sin(w) * 0.0095):
                b.kugel(0.0092, 18, 10, nur='hoch')


@S.modell(kachel=384, aus=0.014, ao=0.03, offen=0.1)
def haeppchenblech(b):
    """Ein Blech voller Häppchen: 0.44 × 0.58 (lang in z), es liegt auf y = 0. Zwölf Stück in drei Sorten."""
    mit(b, BLECH('z', 0.22))
    b.zug([(-0.004, 0.0, 's'), (0.0, 0.017, 's'), (-0.007, 0.017, 's'), (-0.012, 0.005, 's'), ('zu', 0.005)], Rechteck(0.22, 0.29))
    if b.hoch:
        b.zug([(-0.001, 0.0145, 's'), (0.0014, 0.0165, 'g'), (-0.0035, 0.0195, 'g'), (-0.0085, 0.0165, 's')], Rechteck(0.22, 0.29, 0.008, 4), nur='hoch')
    for i in range(12):
        with b.bei((i % 3 - 1) * 0.134, 0.005, (i // 3 - 1.5) * 0.137):
            _happen(b, (i // 3) % 3)


@S.modell(kachel=320, aus=0.01, ao=0.06, offen=0.25)
def warmhalter(b):
    """Ein runder Warmhalter: Haube und Wanne aus Chrom, Gestell und Knauf aus Messing, darunter der Brenner. Halbmesser 0.19, 0.38 hoch, die Haube schaut mit dem Griff nach +z."""
    mit(b, CHROM)
    b.dreh([Grob(2), (0, 0.098), Grob(1), (0.13, 0.1, 'g'), (0.178, 0.128, 'g'), (0.184, 0.172, 's'), (0.194, 0.176, 's'), (0.193, 0.188, 's')], 14)
    b.dreh([(0.193, 0.188, 'n'), (0.186, 0.226, 'g'), (0.146, 0.285, 'g'), (0.078, 0.32, 'g'), Grob(2), (0, 0.33)], 14, wichtig=1.2)
    if b.hoch:
        mit(b, GOLD)
        b.dreh([(0.192, 0.181, 's'), (0.1985, 0.185, 'g'), (0.1985, 0.192, 'g'), (0.1905, 0.1965, 's')], 96, nur='hoch')
        b.mit('stahl', rau=0.1, alt=0.2)
        for r, y in ((0.152, 0.2795), (0.146, 0.2855)):
            b.dreh([(r + 0.0015, y - 0.001, 's'), (r + 0.0015, y + 0.0015, 'g'), (r - 0.002, y + 0.0015, 's')], 96, nur='hoch')
    mit(b, GOLD)
    with b.bei(0, 0.328, 0):
        b.dreh([(0.012, 0, 's'), (0.01, 0.016, 'g'), (0.0225, 0.032, 'g'), Grob(1), (0, 0.05)], 7)
    b.rohr([(-0.055, 0.228, 0.186), (-0.055, 0.24, 0.222), (0.055, 0.24, 0.222), (0.055, 0.228, 0.186)], 0.0082, 5, zu='keins')
    for i in range(4):
        w = (i + 0.5) * P2
        c, s = math.cos(w), math.sin(w)
        b.rohr([(c * 0.192, 0.186, s * 0.192), (c * 0.197, 0.09, s * 0.197), (c * 0.182, 0.045, s * 0.182), (c * 0.202, 0.004, s * 0.202)], [0.0085, 0.0085, 0.0085, 0.0125], 5, zu='keins')
        if b.hoch:
            with b.bei(c * 0.2, 0.012, s * 0.2):
                b.kugel(0.0155, 18, 10, nur='hoch')
    b.dreh([(0.036, 0.0, 's'), (0.038, 0.045, 's'), Grob(2), (0, 0.047)], 8, wichtig=0.6)
    if b.hoch:
        b.mit('farbe', farbe=0xf59a2a, rau=0.3)
        b.dreh([(0, 0.0465), (0.022, 0.0465, 's'), (0.012, 0.062, 'g'), (0, 0.084)], 24, nur='hoch')


def _schaelchen(b, inhalt):
    """Ein Porzellanschälchen, Halbmesser 0.082, 0.062 hoch. inhalt(b): was im Hochmodell drinliegt; im Spiel ist es eine Kuppel."""
    b.mit('porzellan')
    b.dreh([(0.042, 0, 's'), (0.07, 0.028, 'g'), (0.082, 0.061, 's'), Wechsel(), (0.073, 0.059, 's')], 11)
    if b.hoch:
        mit(b, GOLD)
        b.dreh([(0.0815, 0.0585, 's'), (0.0835, 0.061, 'g'), (0.08, 0.0632, 's')], 80, nur='hoch')
        b.mit('porzellan')
        b.dreh([(0.0735, 0.0595, 's'), (0.066, 0.036, 'g'), (0, 0.03)], 48, nur='hoch')
        inhalt(b)
    else:
        b.mit('keramik')
        b.dreh([(0.073, 0.052, 's'), (0.044, 0.068, 'g'), Grob(1), (0, 0.075)], 11)


@S.modell(kachel=160, aus=0.02, ao=0.03, offen=0.1)
def schalelachs(b):
    """Schälchen mit gerolltem Lachs und Dill."""
    def drin(b):
        for i in range(13):
            w, r = i * 2.4, 0.013 * math.sqrt(i)
            b.mit('keramik', farbe=(0xf2836a, 0xf59a80, 0xee7558)[i % 3], rau=0.28)
            with b.lage():
                b.schieb(math.cos(w) * r, 0.06 - r * 0.16, math.sin(w) * r).drehY(w * 1.7).drehX(0.3)
                b.rohr([(math.cos(t) * (0.004 + t * 0.0013), 0.004 * math.sin(i), math.sin(t) * (0.004 + t * 0.0013)) for t in np.linspace(0, 8.5, 26)], 0.0046, 8, nur='hoch')
        b.mit('keramik', farbe=0x55873a, rau=0.6)
        for i in range(8):
            w = i * 0.8
            b.rohr([(math.cos(w) * 0.012, 0.072, math.sin(w) * 0.012), (math.cos(w) * 0.034, 0.075, math.sin(w) * 0.034), (math.cos(w + 0.3) * 0.052, 0.066, math.sin(w + 0.3) * 0.052)], 0.0014, 6, nur='hoch')
    _schaelchen(b, drin)


@S.modell(kachel=160, aus=0.02, ao=0.03, offen=0.1)
def schalekaese(b):
    """Schälchen mit Käsewürfeln und kleinen Tomaten."""
    def drin(b):
        for i in range(17):
            w, r = i * 2.4, 0.0138 * math.sqrt(i)
            with b.lage():
                b.schieb(math.cos(w) * r, 0.061 - r * 0.18 + (i * 7 % 5) * 0.0014, math.sin(w) * r)
                if i % 5 == 2:
                    b.mit('keramik', farbe=0xd6362a, rau=0.14).kugel(0.0125, 18, 10, nur='hoch')
                else:
                    b.mit('kunststoff', farbe=(0xf4c548, 0xf0b838, 0xf7d26a)[i % 3], rau=0.4)
                    b.drehY(i * 1.1).drehX(0.3 * math.sin(i * 2)).drehZ(0.35 * math.cos(i))
                    b.kasten(-0.011, -0.011, -0.011, 0.011, 0.011, 0.011, 0.002, ecken=0.002, nur='hoch')
    _schaelchen(b, drin)


@S.modell(kachel=160, aus=0.02, ao=0.03, offen=0.1)
def schalebeere(b):
    """Schälchen mit Himbeeren und Heidelbeeren."""
    def drin(b):
        for i in range(19):
            w, r = i * 2.4, 0.0132 * math.sqrt(i)
            with b.bei(math.cos(w) * r, 0.0615 - r * 0.18 + (i * 7 % 5) * 0.001, math.sin(w) * r):
                if i % 4 == 1:
                    b.mit('schale', farbe=0x3d3a72, zweite=0x6a6aa4, rau=0.5, beulen=0.0002).kugel(0.0098, 18, 10, nur='hoch')
                    continue
                b.mit('keramik', farbe=(0xc3243a, 0xd23a4e, 0xae1c34)[i % 3], rau=0.22)
                for k in range(16):      # eine Himbeere aus lauter Perlen
                    y = 1 - (2 * k + 1) / 16
                    q, a = math.sqrt(1 - y * y), k * 2.4
                    with b.bei(math.cos(a) * q * 0.0088, y * 0.0088, math.sin(a) * q * 0.0088):
                        b.kugel(0.0042, 10, 6, nur='hoch')
    _schaelchen(b, drin)


@S.modell(kachel=224, aus=0.02, ao=0.05, offen=0.12)
def rahmschuessel(b):
    """Die Rührschüssel aus Messing mit geschlagenem Rahm, der Schwingbesen steckt darin (Griff nach +x). Halbmesser 0.126, die Schüssel 0.095 hoch."""
    b.mit('messing', rau=0.16, alt=0.25)
    b.dreh([(0.055, 0, 's'), (0.102, 0.036, 'g'), (0.123, 0.088, 's'), (0.127, 0.095, 's'), (0.115, 0.091, 's')], 13)
    if b.hoch:
        b.dreh([(0.122, 0.086, 's'), (0.1285, 0.0915, 'g'), (0.1225, 0.097, 'g'), (0.1165, 0.092, 's')], 96, nur='hoch')
    b.mit('creme', farbe=0xfdf6e6)
    if not b.hoch:
        b.dreh([(0.116, 0.078, 's'), (0.07, 0.1, 'g'), (0, 0.122)], 13)
    else:
        def rahm(u, v):      # Wirbel, wie ihn der Besen zieht
            r, w = 0.117 * (1 - v), TAU * u
            y = 0.078 + 0.044 * (1 - (r / 0.117) ** 1.5) + 0.0075 * np.sin(2 * w + r * 95) * np.clip(r / 0.02, 0, 1) * np.clip((0.117 - r) / 0.02, 0, 1)
            return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
        b.flaeche(rahm, 1, 1, fein=(180, 90), nur='hoch')
    mit(b, CHROM)
    with b.lage():
        b.schieb(0.03, 0.095, 0.01).drehZ(-0.62).drehY(0.4)
        for i in range(2):
            w = i / 2 * math.pi + 0.3
            c, s = math.cos(w), math.sin(w)
            b.rohr([(c * 0.007, 0.1, s * 0.007), (c * 0.029, 0.05, s * 0.029), (c * 0.031, 0.01, s * 0.031)], 0.0024, 3, zu='keins', wichtig=0.6)
            b.rohr([(-c * 0.007, 0.1, -s * 0.007), (-c * 0.029, 0.05, -s * 0.029), (-c * 0.031, 0.01, -s * 0.031)], 0.0024, 3, zu='keins', wichtig=0.6)
        b.rohr([(0, 0.092, 0), (0, 0.112, 0), (0, 0.2, 0), (0, 0.216, 0)], [0.0075, 0.0105, 0.0125, 0.007], 6)


@S.modell(kachel=256, aus=0.006, ao=0.05, offen=0.1)
def filterkaffee(b):
    """Die Filterkaffeemaschine: Edelstahl, schwarzer Kopf, die Glaskanne auf der Wärmeplatte. 0.28 breit, 0.42 hoch, vorne bei z = 0.15."""
    mit(b, BLECH('x', 0.22))
    b.kasten(-0.14, 0, -0.15, 0.14, 0.045, 0.15, 0.006, ohne='u')
    b.kasten(-0.14, 0.045, -0.15, 0.14, 0.29, -0.05, 0, ohne='uo', wichtig=0.8)
    b.kasten(-0.14, 0.29, -0.15, 0.14, 0.42, 0.13, 0.01, ecken=0.02, seg=1)
    b.mit('kunststoff', farbe=0x232022, rau=0.3)
    with b.bei(0, 0, 0.045):
        b.dreh([(0.036, 0.222, 's'), (0.074, 0.292, 's')], 9)
    if b.hoch:
        platte(b, -0.115, 0.316, 0.115, 0.392, 0.1285, 0.0035, 0.001, 0.008, 4, nur='hoch')
        for i, c in enumerate((0xd8362a, 0x6fbf5a)):
            with vorne(b, 0.354, 0.1315, 0.05 + i * 0.04):
                mit(b, CHROM); b.dreh([(0.0155, 0, 's'), (0.0145, 0.004, 's'), (0.0115, 0.0045, 's')], 32, nur='hoch')
                b.mit('farbe', farbe=c, rau=0.2); b.dreh([(0.0115, 0.0045, 's'), (0.008, 0.007, 'g'), (0, 0.0078)], 24, nur='hoch')
        wort(b, 0xe8d9b8, 'KAFFEE', -0.045, 0.354, 0.132, 0.024, tief=0.0008)
        b.mit('farbe', farbe=0x2a2624, rau=0.5)
        with b.bei(0, 0.0448, 0.045):
            b.dreh([(0, 0), (0.084, 0, 's'), (0.082, 0.004, 's'), (0, 0.004)], 48, nur='hoch')
    with b.bei(0, 0.047, 0.045):      # die Kanne, halb voll
        b.mit('glas', farbe=0x2c160c, rau=0.06)
        b.dreh([(0.062, 0, 's'), (0.081, 0.045, 'g'), (0.078, 0.082, 's'), Wechsel('glas', farbe=0x8f8c88, rau=0.05), (0.056, 0.134, 's'), Wechsel('kunststoff', farbe=0x1f1c1d, rau=0.3), (0.0585, 0.156, 's'), Grob(1), (0, 0.162)], 11)
        b.mit('kunststoff', farbe=0x1f1c1d, rau=0.3)
        b.rohr([(0.054, 0.146, 0.0), (0.112, 0.142, 0.0), (0.124, 0.115, 0.0), (0.108, 0.04, 0.0), (0.082, 0.036, 0.0)], 0.0095, 5, zu='keins')
        if b.hoch:
            mit(b, CHROM); b.dreh([(0.0765, 0.0905, 's'), (0.079, 0.093, 'g'), (0.0735, 0.0965, 's')], 64, nur='hoch')


@S.modell(kachel=160, aus=0.005, ao=0.02, offen=0.05)
def tellerturm(b):
    """Ein Stapel Dessertteller mit Goldrand: Halbmesser 0.105, 0.125 hoch, der oberste Teller zeigt seine Mulde."""
    b.mit('porzellan')
    if not b.hoch:
        b.dreh([(0.06, 0, 's'), (0.1, 0.012, 'g'), (0.105, 0.12, 's'), (0.07, 0.112, 'g'), Grob(2), (0, 0.111)], 14)
        return
    for i in range(10):
        with b.bei(math.sin(i * 2.1) * 0.0012, i * 0.0115, math.cos(i * 1.7) * 0.0012):
            b.mit('porzellan')
            b.dreh([(0.055, 0.0, 's'), (0.1, 0.0115, 'g'), (0.105, 0.0165, 's'), (0.101, 0.0175, 's'), (0.07, 0.0085, 'g'), (0, 0.008)], 64, nur='hoch')
            mit(b, GOLD)
            b.dreh([(0.1035, 0.0152, 's'), (0.1058, 0.0165, 'g'), (0.0995, 0.018, 's')], 96, nur='hoch')


@S.modell(kachel=128, aus=0.005, offen=0.05)
def serviettenstapel(b):
    """Gefaltete Servietten in Rosa und Creme: 0.19 × 0.19, 0.06 hoch."""
    if not b.hoch:
        mit(b, ROSA)
        b.kasten(-0.095, 0, -0.095, 0.095, 0.06, 0.095, 0, ohne='u')
        return
    for i in range(6):
        mit(b, BAND if i % 2 else ROSA)
        with b.lage():
            b.schieb(0.001 * math.sin(i * 2), i * 0.01, 0.001 * math.cos(i * 3)).drehY(0.012 * math.sin(i * 5))
            b.kasten(-0.094, 0, -0.094, 0.094, 0.0092, 0.094, 0.0038, ecken=0.006, nur='hoch')
    mit(b, GOLD)
    b.kasten(-0.0955, 0.001, -0.012, 0.0955, 0.0612, 0.012, 0.001, nur='hoch')


@S.modell(kachel=256, aus=0.05, ao=0.05, offen=0.2)
def eisbett(b):
    """Zerstossenes Eis in der Kühlkiste: 0.72 × 0.6, darauf steht ein Tortenstock (y = 0.15 in der Mitte, am Rand türmt es sich ein wenig)."""
    def f(u, v):
        x, z = (u - 0.5) * 0.735, (v - 0.5) * 0.615
        r = np.hypot(x / 0.33, z / 0.28)
        return np.stack([x, 0.137 + 0.03 * np.clip(r - 0.9, 0, 1) + 0.006 * np.sin(x * 31 + 1) * np.sin(z * 27), z], -1)
    b.mit('glas', farbe=0xdfeef4, rau=0.12)
    b.flaeche(f, [0, 0.14, 0.38, 0.62, 0.86, 1], [0, 0.16, 0.5, 0.84, 1], fein=(60, 50), wende=True, eben=((1, 0, 0), (0, 0, 1)))
    if b.hoch:
        z = np.random.default_rng(4)
        for i in range(420):
            x, y = z.uniform(-0.36, 0.36), z.uniform(-0.3, 0.3)
            r = math.hypot(x / 0.33, y / 0.28)
            b.mit('glas', farbe=(0xe8f4f8, 0xcfe4ee, 0xf6fbfc)[i % 3], rau=0.1)
            with b.lage():
                b.schieb(x, 0.137 + 0.03 * max(0.0, r - 0.9) + z.uniform(-0.006, 0.004), y).drehY(z.uniform(0, 3)).drehX(z.uniform(-0.5, 0.5)).drehZ(z.uniform(-0.5, 0.5))
                g = z.uniform(0.012, 0.021)
                b.kasten(-g, -g, -g, g, g * 0.8, g, 0.004, ecken=0.005, seg=3, nur='hoch')


@S.modell(kachel=96, aus=0.008, ao=0.03, offen=0.1)
def kabelbruecke(b):
    """Ein Stück Kabelbrücke in Gelb und Schwarz: 0.54 lang (z von 0 bis 0.54), 0.156 breit, 2.4 cm hoch. Der Raum reiht die Stücke aneinander."""
    xs, ys = [-0.078, -0.046, 0.046, 0.078], [0.0, 0.024, 0.024, 0.0]
    b.mit('gummi', farbe=0x2a282a)
    b.flaeche(lambda u, v: np.stack([np.interp(u * 3, range(4), xs), np.interp(u * 3, range(4), ys), 0.54 * v], -1), [0, 1 / 3, 2 / 3, 1], 1, fein=(30, 2), wende=True)
    if b.hoch:
        for z0, farbe in ((0.0, 0xf0bf34), (0.27, 0x2a282a)):
            b.mit('kunststoff', farbe=farbe, rau=0.42)
            b.flaeche(lambda u, v: np.stack([np.interp(u * 3, range(4), xs) * 0.985, np.interp(u * 3, range(4), ys) + 0.0012, z0 + 0.004 + 0.262 * v], -1), 1, 1, fein=(30, 2), nur='hoch', wende=True)
            for i in range(6):      # Rippen gegen das Ausrutschen
                b.kasten(-0.036, 0.0245, z0 + 0.026 + i * 0.04, 0.036, 0.0268, z0 + 0.044 + i * 0.04, 0.001, ecken=0.006, seg=3, nur='hoch')


@S.modell(kachel=224, aus=0.008, ao=0.06, offen=0.12)
def lautsprecher(b):
    """Der Lautsprecher auf seinem Stativ: 1.74 hoch, die Box 0.36 breit, sie schaut nach +z."""
    b.mit('gusseisen', rau=0.5, blank=0.3)
    for i in range(3):
        w = i * TAU / 3 + P2
        b.rohr([(math.cos(w) * 0.36, 0.008, math.sin(w) * 0.36), (0, 0.56, 0)], 0.0135, 4, zu='anfang', wichtig=0.6)
    b.rohr([(0, 0.42, 0), (0, 1.22, 0)], 0.019, 6, zu='keins', wichtig=0.6)
    b.mit('kunststoff', farbe=0x232125, rau=0.5)
    b.kasten(-0.18, 1.2, -0.15, 0.18, 1.74, 0.13, 0.018, ecken=0.045, seg=1, weich=False)
    if b.hoch:
        b.mit('farbe', farbe=0x141316, rau=0.85)
        platte(b, -0.15, 1.225, 0.15, 1.715, 0.1285, 0.007, 0.003, 0.022, 5, nur='hoch')
        b.mit('stahl', rau=0.35, alt=0.3, farbe=0x6a6668)
        for y, r in ((1.37, 0.118), (1.6, 0.068)):
            with vorne(b, y, 0.1345):
                b.dreh([(r + 0.012, 0, 's'), (r + 0.01, 0.0065, 'g'), (r - 0.002, 0.0065, 'g'), (r - 0.006, 0, 's')], 72, nur='hoch')
                b.mit('gummi', farbe=0x2a282c)
                b.dreh([(r - 0.004, 0.0005, 's'), (r - 0.012, 0.0045, 'g'), (r - 0.026, 0.0005, 'g'), (r * 0.42, 0.002, 's'), (r * 0.36, 0.0095, 'g'), (0, 0.0115)], 72, nur='hoch')
                b.mit('stahl', rau=0.35, alt=0.3, farbe=0x6a6668)
        b.mit('messing', rau=0.2)
        with b.bei(0, 1.492, 0.1355):
            b.mass(0.03, 0.03, 0.003)
            ente(b)


@S.modell(kachel=384, aus=0.012, ao=0.06, offen=0.25)
def festtafel(b):
    """Die Tafel auf der Staffelei mit dem Ablauf des Abends: 1.0 breit, 1.75 hoch, sie schaut nach +z. Die Tafel reicht von y = 0.66 bis 1.66."""
    b.mit('holz', farbe=0x8a5a34, maser='y')
    for s in (-1, 1):
        b.kasten(s * 0.41 - 0.026, 0, -0.022, s * 0.41 + 0.026, 1.75, 0.018, 0, wichtig=0.6)
    b.rohr([(0, 1.6, -0.03), (0, 0.006, -0.42)], 0.022, 4, wichtig=0.5)
    b.mit('holz', farbe=0x8a5a34, maser='x')
    b.kasten(-0.5, 0.625, 0.016, 0.5, 0.66, 0.095, 0, wichtig=0.7)
    b.mit('messing', rau=0.24, alt=0.55)
    platte(b, -0.5, 0.66, 0.5, 1.66, 0.018, 0.034, 0.006)
    if b.hoch:
        with vorne(b, 1.16, 0.0):      # Goldrahmen, innen die Schiefertafel
            b.zug([(0.0, 0.03, 's'), (0.0, 0.05, 'g'), (-0.012, 0.0565, 'g'), (-0.03, 0.05, 'g'), (-0.04, 0.0545, 'g'), (-0.052, 0.046, 's'), (-0.056, 0.03, 's')], Rechteck(0.5, 0.5), nur='hoch')
        b.mit('farbe', farbe=0x27332d, rau=0.85)
        platte(b, -0.452, 0.708, 0.452, 1.612, 0.05, 0.0025, 0.0005, nur='hoch')
        KREIDE, z = 0xf6efdf, 0.0527
        wort(b, 0xf3b9b4, 'ABLAUF', 0, 1.5, z, 0.095, breit=0.62)
        strich(b, 0xe6c078, [(-0.3, 1.425), (-0.1, 1.418), (0.1, 1.428), (0.3, 1.42)], 0.004, z)
        for nr, text, y in (('1', 'APERO', 1.31), ('2', 'REDE', 1.15), ('3', 'TORTE', 0.99)):
            wort(b, 0xe6c078, nr, -0.27, y, z, 0.09)
            wort(b, KREIDE, text, 0.07, y, z, 0.085, breit=0.44)
        for s in (-1, 1):      # zwei Rosen mit Blättern in den unteren Ecken
            for k, (r, c) in enumerate(((0.052, 0xd98088), (0.036, 0xf0a8ac), (0.019, 0xc2656f))):
                weg = [(s * 0.33 + math.cos(t) * r * (1 + 0.1 * math.sin(3 * t + k)), 0.81 + math.sin(t) * r * (1 + 0.1 * math.cos(2 * t + k))) for t in np.linspace(0, TAU, 22)]
                strich(b, c, weg, 0.0065, z)
            for w in (0.4, 2.5, 4.2):
                strich(b, 0x86a866, [(s * 0.33 + math.cos(w) * 0.064, 0.81 + math.sin(w) * 0.064), (s * 0.33 + math.cos(w + 0.2) * 0.096, 0.81 + math.sin(w + 0.2) * 0.09)], 0.011, z)
        strich(b, 0xf0a8ac, [(-0.2, 0.815), (-0.08, 0.83), (0.08, 0.8), (0.2, 0.815)], 0.0045, z)


@S.modell(kachel=448, aus=0.05, ao=0.35, offen=0.2)
def lieferwagen(b):
    """Der Lieferwagen des Partyservice: 1.9 breit, 4.5 lang, 2.2 hoch, die Nase schaut nach +z. Er steht auf y = 0. Man sieht ihn von links (−x), von vorne und von oben."""
    creme, rose = ('lack', dict(farbe=0xf4e8d2, rau=0.17, abrieb=0.0)), ('lack', dict(farbe=0xd68085, rau=0.17, abrieb=0.0))
    mit(b, creme)
    seitlich(b, 0.09, -0.95, 0.95, [(-2.2, 0.36), (2.1, 0.36), (2.26, 0.62), (2.24, 1.16), (1.86, 1.98), (1.5, 2.2), (-2.02, 2.2), (-2.2, 2.0)])
    if b.hoch:
        for s in (-1, 1):
            with b.lage():
                b.schieb(s * 0.95, 0, 0).drehY(s * P2)      # +z schaut nach aussen; links läuft x zur Nase, rechts von ihr weg
                d = -s
                x = lambda q: q * d      # noqa: E731
                ecke = lambda p: [(x(a), y) for a, y in (p if d > 0 else p[::-1])]
                mit(b, rose)
                for p in ([(-2.19, 0.4), (2.06, 0.4), (2.2, 0.62), (2.19, 1.06), (-2.19, 1.06)],):
                    q = ecke(p)
                    with vorne(b, 0, -0.002):
                        b.zug([('zu', 0.0), (0, 0.0, 's'), (0, 0.006, 's'), ('zu', 0.006)], Vieleck([(a, -y) for a, y in q]), nur='hoch')
                mit(b, CHROM)
                b.kasten(min(x(-2.19), x(2.2)), 1.055, -0.002, max(x(-2.19), x(2.2)), 1.085, 0.012, 0.004, nur='hoch')
                for p in ([(1.06, 1.2), (2.06, 1.2), (1.78, 1.86), (1.06, 1.86)],):      # das Fenster der Türe
                    for rand, dick, stoff in ((0.03, 0.004, ('gummi', dict(farbe=0x141517))), (0.0, 0.007, ('scheibe', dict(farbe=0x8a86a8)))):
                        mit(b, stoff)
                        m = (sum(a for a, _ in p) / 4, sum(y for _, y in p) / 4)
                        g = [(m[0] + (a - m[0]) * (1 + rand * 2), m[1] + (y - m[1]) * (1 + rand * 3)) for a, y in p]
                        with vorne(b, 0, -0.001):
                            b.zug([('zu', 0.0), (0, 0.0, 's'), (0, dick, 's'), ('zu', dick)], Vieleck([(a, -y) for a, y in ecke(g)], 0.05, 4), nur='hoch')
                for a in (0.94, -2.0):      # Fugen der Türen
                    feld(b, 0x8a7a6a, x(a) - 0.006, 0.44, x(a) + 0.006, 2.02, 0.004, 0.003)
                mit(b, CHROM)
                b.kasten(min(x(1.06), x(1.24)), 1.13, 0, max(x(1.06), x(1.24)), 1.16, 0.022, 0.006, nur='hoch')
                with b.bei(x(-1.62), 1.62, 0.0):
                    b.mit('messing', rau=0.2, alt=0.3)
                    b.mass(0.5, 0.5, 0.03)
                    ente(b, True)
                wort(b, 0xb0455a, 'MUNCLER CUISINE', x(-0.28), 1.74, 0.001, 0.2, breit=2.05, tief=0.004)
                wort(b, 0x5c6f45, 'FESTE & TORTEN', x(-0.28), 1.44, 0.001, 0.13, breit=1.5, tief=0.004)
                b.mit('farbe', farbe=0x1c1718, rau=0.9)
                for a in (-1.4, 1.45):
                    with vorne(b, 0.42, -0.004, x(a)):
                        b.dreh([(0, 0), (0.45, 0, 's'), (0.45, 0.012, 's'), (0, 0.012)], 40, nur='hoch')
        # vorne: Scheibe, Scheinwerfer, Schild
        with b.lage():
            b.schieb(0, 1.16, 2.24).drehX(-0.434)
            b.mit('gummi', farbe=0x141517); platte(b, -0.84, 0.07, 0.84, 0.84, -0.004, 0.012, 0.003, 0.12, 5, nur='hoch')
            b.mit('scheibe', farbe=0x8a86a8); platte(b, -0.8, 0.11, 0.8, 0.8, -0.002, 0.014, 0.002, 0.09, 5, nur='hoch')
            mit(b, CHROM); b.kasten(-0.01, 0.09, 0.009, 0.01, 0.82, 0.018, 0.003, nur='hoch')
        with b.lage():
            b.schieb(0, 0, 2.255)
            b.mit('farbe', farbe=0xd68085, rau=0.17); platte(b, -0.86, 0.56, 0.86, 1.06, -0.03, 0.03, 0.002, nur='hoch')
            for x_ in (-0.64, 0.64):
                with vorne(b, 0.86, -0.002, x_):
                    mit(b, CHROM); b.dreh([(0.15, 0, 's'), (0.145, 0.018, 'g'), (0.12, 0.02, 's'), (0.115, 0.008, 's')], 48, nur='hoch')
                    b.mit('farbe', farbe=0xfff0c8, rau=0.12); b.dreh([(0.117, 0.004, 's'), (0.08, 0.026, 'g'), (0, 0.034)], 40, nur='hoch')
            mit(b, CHROM)
            for i in range(4):
                b.kasten(-0.36, 0.74 + i * 0.07, -0.004, 0.36, 0.765 + i * 0.07, 0.012, 0.005, nur='hoch')
        b.mit('farbe', farbe=0xeadcc2, rau=0.4)
        for i in range(5):      # Sicken im Dach
            b.kasten(-0.62 + i * 0.31 - 0.012, 2.195, -1.9, -0.62 + i * 0.31 + 0.012, 2.206, 1.35, 0.004, nur='hoch')
    mit(b, CHROM)
    b.kasten(-0.93, 0.4, 2.16, 0.93, 0.56, 2.36, 0.02, ecken=0.05, seg=1, wichtig=0.8)
    if b.hoch:
        b.mit('farbe', farbe=0xf4f0e2, rau=0.4); platte(b, -0.26, 0.425, 0.26, 0.535, 2.358, 0.006, 0.002, 0.008, 3, nur='hoch')
        wort(b, 0x1c1816, 'UR 2005', 0, 0.48, 2.364, 0.07, tief=0.002)
    for s in (-1, 1):
        for z in (-1.4, 1.45):
            with b.lage():
                b.schieb(s * 0.965, 0.37, z).drehZ(-s * P2)
                b.mit('gummi', farbe=0x1d1d20)
                b.dreh([(0.37, -0.14, 's'), (0.37, 0.0, 's'), Grob(2), (0, 0.004)], 12, wichtig=0.6)
                if b.hoch:
                    mit(b, CHROM)
                    b.dreh([(0.235, 0.002, 's'), (0.225, 0.014, 'g'), (0.17, 0.007, 'g'), (0.1, 0.016, 'g'), (0, 0.026)], 48, nur='hoch')

