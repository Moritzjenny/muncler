# Der Goldene Ochsen: Stabelle, karierter Tisch, Gussherd mit Kupferhaube, Kachelofen, Zapfhahn, Stammtisch. Masse aus raum/ochsen.js und src/gemeinsam/orte/ochsen.js.
import math

import numpy as np

from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from zier import kurve, bogen, niete, schraube, schrift, P2
from moebel import leiste, vorne, knopf, stange
from landhaus import band

SAMMLUNG = S = Sammlung('ochsen')
TISCH = 0.6      # Höhe der Tischfläche (src/gemeinsam/grundriss.js)
EICHE, NUSS, DUNKEL, HELLHOLZ = 0xa9652f, 0x7f4826, 0x573019, 0xd3a062


# ---------- Bauteile ----------
def spiegel(rechts, rund=0.0, seg=2):
    """Ein Umriss, der links und rechts gleich ist. rechts: die rechte Seite von unten nach oben, Punkte (x, y) mit y nach oben. Für Fronten (vorne)."""
    r = [(x, -y) for x, y in rechts]
    return Vieleck(r + [(-x, z) for x, z in r[::-1] if x > 1e-6], rund, seg)


def herz(g=1.0, x=0.0, y=0.0, n=40):
    """Ein Herz als Umriss, rund 34 g Millimeter breit, um (x, y), y nach oben. Für Fronten."""
    t = P2 - np.arange(n) / n * TAU
    hx = 16 * np.sin(t) ** 3
    hy = 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    return Vieleck([(x + a * g * 0.00108, -(y + b * g * 0.00108)) for a, b in zip(hx, hy)])


def einlage(b, umriss, hoch, farbe=0x3a1f12):
    """Ein Ausschnitt, der nur aufgemalt ist: dunkle Fläche mit einem feinen Rand auf der Höhe «hoch» einer Front. Nur im Relief."""
    if not b.hoch:
        return
    b.mit('farbe', farbe=farbe, rau=0.8)
    b.zug([(0, hoch - 0.0004, 's'), (-0.0004, hoch + 0.0004, 's'), ('zu', hoch + 0.0004)], umriss, nur='hoch')
    b.mit('holz', farbe=0xc98a4a, maser='y', rau=0.4)
    b.zug([(0.0032, hoch - 0.0003, 's'), (0.0012, hoch + 0.0012, 'g'), (-0.0006, hoch + 0.0005, 's')], umriss, nur='hoch')


def kopf(b, metall=('messing', dict(rau=0.17, alt=0.45)), nur=None):
    """Der Ochsenkopf: schaut nach +z, etwa 40 cm breit, die Stirn im Ursprung."""
    m = lambda: b.mit(metall[0], **metall[1])
    m()
    with b.lage():
        b.mass(1, 1.12, 0.6).kugel(0.1, 12, 7, nur=nur)
    with b.bei(0, -0.088, 0.018):
        b.mass(1.02, 0.74, 0.62).kugel(0.074, 12, 6, nur=nur)
    for s in (-1, 1):
        b.rohr([(s * 0.066, 0.072, 0), (s * 0.115, 0.076, 0.004), (s * 0.158, 0.095, 0.01), (s * 0.186, 0.135, 0.014), (s * 0.183, 0.196, 0.01)], [0.027, 0.0265, 0.022, 0.0155, 0.003], 7, zu='keins', nur=nur)
        with b.bei(s * 0.078, 0.034, 0.002):
            b.drehZ(s * -0.42).mass(s, 1, 1)
            b.rohr([(0, 0, 0), (0.03, 0.004, 0.004), (0.066, -0.002, 0.004), (0.094, -0.014, 0)], [0.012, 0.026, 0.022, 0.003], 6, breit=0.45, zu='keins', dreh=P2, nur=nur)
    if b.hoch:
        for i in range(17):      # der Schopf zwischen den Hörnern
            w = (i / 16 - 0.5) * 2.3
            b.rohr([(math.sin(w) * 0.03, 0.108 - 0.012 * abs(w), 0.03), (math.sin(w) * 0.05, 0.07 - 0.012 * abs(w), 0.062), (math.sin(w) * 0.047 + 0.006 * math.sin(i * 3), 0.032, 0.066)], [0.0105, 0.0095, 0.0015], 10, nur='hoch')
        for s in (-1, 1):
            b.mit('farbe', farbe=0x1c130c, rau=0.25)
            with b.bei(s * 0.047, 0.012, 0.052):
                b.kugel(0.0125, 16, 10, nur='hoch')
            m()
            with b.bei(s * 0.048, 0.025, 0.056):
                b.drehZ(s * -0.35).mass(1.5, 0.36, 0.7).kugel(0.0125, 14, 8, nur='hoch')
            b.mit('farbe', farbe=0x2a1c10, rau=0.5)
            with b.bei(s * 0.027, -0.09, 0.061):
                b.mass(1, 0.8, 0.5).kugel(0.0125, 14, 8, nur='hoch')
            m()
            for k in range(1, 6):      # Ringe auf den Hörnern
                q = k / 7
                with b.bei(s * (0.075 + 0.085 * q), 0.0735 + 0.03 * q ** 2.2, 0.002 + 0.01 * q):
                    b.drehZ(P2 - s * (P2 - 0.55 * q) + P2)
                    b.dreh([(0.0262 - 0.007 * q, -0.0024, 's'), (0.0285 - 0.0075 * q, 0, 'g'), (0.0262 - 0.007 * q, 0.0024, 's')], 20, nur='hoch')
        b.rohr([(math.sin(a) * 0.045, -0.118 - 0.008 * math.cos(a), 0.052 - 0.006 * abs(math.sin(a))) for a in np.linspace(-1.2, 1.2, 9)], 0.0024, 8, nur='hoch')      # Maul
    m()
    b.rohr([(math.sin(a) * 0.027, -0.127 - math.cos(a) * 0.027, 0.064) for a in np.linspace(-2.4, 2.4, 8)], 0.0058, 5, zu='keins', nur=nur)      # der Nasenring


@S.modell(kachel=320, aus=0.012, ao=0.05, offen=0.15)
def ochsenkopf(b):
    """Der goldene Ochsenkopf, das Wappen des Hauses: schaut nach +z, 40 cm breit, die Stirn im Ursprung."""
    kopf(b)


# ---------- Stube: Stabelle, Tisch, Hocker ----------
@S.modell(kachel=384, aus=0.01, ao=0.08, offen=0.15)
def stabelle(b):
    """Stabelle mit Herz in der Lehne: schaut nach +z, der Sitz bei y = 0.465, die Lehne endet bei 1.0."""
    for x in (-1, 1):
        for z in (-1, 1):
            b.mit('holz', farbe=EICHE, maser='y', rau=0.4)
            b.rohr([(x * 0.218, 0, z * 0.202), (x * 0.202, 0.09, z * 0.185), (x * 0.168, 0.29, z * 0.15), (x * 0.142, 0.43, z * 0.122)], [0.0145, 0.0195, 0.0265, 0.0205], 7, zu='anfang')
            if b.hoch:
                for q in (0.3, 0.66):
                    with b.bei(x * (0.218 - 0.076 * q), 0.43 * q, z * (0.202 - 0.08 * q)):
                        b.dreh([(0.0185 + 0.006 * q, -0.004, 's'), (0.0215 + 0.0085 * q, 0, 'g'), (0.0185 + 0.006 * q, 0.004, 's')], 24, nur='hoch')
    b.mit('holz', farbe=EICHE, maser='z', rau=0.34, glanz=0.06)
    b.zug([('zu', 0.422), (-0.014, 0.422, 's'), (0, 0.436, 'g'), (0, 0.454, 'g'), (-0.012, 0.466, 'g'), Wechsel(wichtig=1.2), ('zu', 0.464)], Vieleck([(0.21, -0.2), (-0.21, -0.2), (-0.232, 0.21), (0.232, 0.21)], 0.035, 2))
    with b.lage():
        b.schieb(0, 0.455, -0.158).drehX(-0.15)
        with vorne(b, 0, -0.018):
            u = spiegel([(0.082, 0), (0.092, 0.06), (0.13, 0.15), (0.192, 0.27), (0.2, 0.345), (0.17, 0.41), (0.142, 0.45), (0.135, 0.5), (0.085, 0.522), (0.0, 0.548)], 0.02, 1)
            b.mit('holz', farbe=EICHE, maser='y', rau=0.34, glanz=0.05)
            b.zug([('zu', 0), (-0.004, 0, 's'), (0, 0.004, 's'), (0, 0.03, 's'), (-0.004, 0.035, 's'), Wechsel(wichtig=1.3), ('zu', 0.035)], u)
            for seite in (0, 1):
                with b.lage():
                    if seite:
                        b.schieb(0, 0.035, 0).drehZ(math.pi)
                    einlage(b, herz(3.4, 0, 0.345), 0.0352)
                    if b.hoch:
                        b.mit('holz', farbe=0x6a3a1c, maser='y', rau=0.5)
                        b.zug([(-0.0135, 0.0348, 's'), (-0.0152, 0.0362, 'g'), (-0.0168, 0.0348, 's')], u, nur='hoch')
                        for s in (-1, 1):      # geschnitzte Ranken
                            b.rohr([(s * 0.02, 0.0352, -0.22), (s * 0.062, 0.0356, -0.2), (s * 0.082, 0.0356, -0.155), (s * 0.055, 0.0356, -0.12), (s * 0.034, 0.0352, -0.145)], [0.0008, 0.0026, 0.0026, 0.0022, 0.0008], 8, nur='hoch')
                            for q, w in ((0.06, 0.6), (0.085, -0.2)):
                                with b.bei(s * q, 0.0352, -0.185 + w * 0.03):
                                    b.drehY(s * w).mass(0.42, 0.13, 1).kugel(0.017, 14, 8, nur='hoch')


def _rand(w, a, e=3.4):
    c, s = np.cos(w), np.sin(w)
    r = a / (np.abs(c) ** e + np.abs(s) ** e) ** (1 / e)
    return r * c, r * s


@S.modell(kachel=576, aus=0.014, offen=0.4)
def tisch(b):
    """Kleiner Tisch mit rot-weiss kariertem Tuch: 1 × 1 mit runden Ecken, Fläche bei y = 0.6, der Saum fällt bis 0.34. Gedrechselter Fuss."""
    def fall(u, v):
        w = u * TAU
        x, z = _rand(w, 0.5)
        ecke = np.abs(np.sin(2 * w)) ** 2.5
        nx, nz = np.abs(np.cos(w)) ** 1.6 * np.sign(np.cos(w)), np.abs(np.sin(w)) ** 1.6 * np.sign(np.sin(w))
        l = np.sqrt(nx ** 2 + nz ** 2)
        falte = np.cos(w * 24) * 0.007 * (1 - ecke) + ecke * (0.026 + 0.024 * np.cos(w * 24 + 0.6))
        d = 0.009 * np.sin(np.clip(v * 4, 0, 1) * P2) + v ** 1.3 * (0.016 + falte)
        y = TISCH - 0.003 - v * (0.205 + 0.052 * ecke) - 0.003 * np.sin(np.clip(v * 5, 0, 1) * P2)
        return np.stack([x + nx / l * d, y, -(z + nz / l * d)], -1)
    b.mit('karostoff', oben=TISCH, rand=0.5, feld=0.05)
    b.flaeche(fall, 48, [0, 0.12, 0.5, 1], fein=(480, 40), zu_u=True, wende=True)
    w = np.arange(48) / 48 * TAU
    x, z = _rand(w, 0.5)
    b.zug([(0, TISCH - 0.003, 's'), (-0.003, TISCH, 'n'), Wechsel(wichtig=1.1), ('zu', TISCH)], Vieleck(np.stack([x, -z], 1)))
    b.mit('holz', farbe=NUSS, maser='y', rau=0.36, glanz=0.04)
    b.dreh([(0.25, 0, 's'), (0.262, 0.012, 'g'), (0.25, 0.034, 'g'), (0.13, 0.062, 'g'), (0.062, 0.1, 'g'), (0.05, 0.15, 's'), (0.068, 0.17, 'g'), (0.05, 0.19, 's'), (0.068, 0.3, 'g'), (0.046, 0.44, 'g'), (0.06, 0.54, 'g')], 12, wichtig=0.7)


@S.modell(kachel=256, aus=0.01, ao=0.06, offen=0.15)
def hocker(b):
    """Barhocker mit grünem Lederpolster: Halbmesser 0.17, Sitz bei y = 0.68."""
    for i in range(3):
        w = i / 3 * TAU + 0.5
        c, s = math.cos(w), math.sin(w)
        b.mit('holz', farbe=EICHE, maser='y', rau=0.38)
        b.rohr([(c * 0.205, 0, s * 0.205), (c * 0.182, 0.12, s * 0.182), (c * 0.135, 0.4, s * 0.135), (c * 0.105, 0.6, s * 0.105)], [0.0155, 0.021, 0.0245, 0.019], 7, zu='anfang')
    b.mit('messing', rau=0.18, alt=0.45)
    b.rohr([(math.cos(a) * 0.157, 0.3, math.sin(a) * 0.157) for a in np.linspace(0, TAU, 15)], 0.0105, 6, zu='keins')
    b.mit('holz', farbe=EICHE, maser='x', rau=0.36)
    b.dreh([(0, 0.588), (0.152, 0.588, 's'), (0.17, 0.602, 'g'), (0.17, 0.622, 'g'), (0.162, 0.63, 's')], 16)
    b.mit('leder', farbe=0x2c6b43, rau=0.42)
    b.dreh([(0.162, 0.628, 's'), (0.171, 0.642, 'g'), (0.164, 0.664, 'g'), (0.12, 0.684, 'g'), Grob(2), (0, 0.69)], 16)
    if b.hoch:
        for i in range(28):
            with b.lage():
                b.drehY(i / 28 * TAU).schieb(0.168, 0.633, 0).drehZ(-P2)
                b.mit('messing', rau=0.18)
                niete(b, 0.0052, 0.7)
        with b.bei(0, 0.688, 0):
            b.mit('leder', farbe=0x245a38, rau=0.42)
            niete(b, 0.013, 0.4)


@S.modell(kachel=448, aus=0.014, offen=0.3)
def bank(b):
    """Ein Meter Eckbank mit Rückenlehne: 0.79 tief, Sitz mit grünem Polster bei y = 0.49, die Lehne bis 1.06. Rückseite an der Wand (z = 0), x von −0.5 bis 0.5. Der Raum reiht sie aneinander."""
    b.mit('holz', farbe=DUNKEL, maser='x', rau=0.45)
    leiste(b, [[(0.71, 0), (0.71, 0.4)]])
    b.mit('holz', farbe=NUSS, maser='x', rau=0.36, glanz=0.04)
    leiste(b, [[(0.71, 0.4), (0.78, 0.4)], [(0.78, 0.4), (0.792, 0.412), (0.792, 0.438), (0.78, 0.45)], [(0.78, 0.45), (0.745, 0.45)]])
    b.mit('tuch', farbe=0x2f6b45, faden=420)
    leiste(b, [[(0.745, 0.449), (0.752, 0.468), (0.735, 0.487), (0.68, 0.493)], [(0.68, 0.493), (0.1, 0.493)], [(0.1, 0.493), (0.075, 0.485), (0.066, 0.462)]])
    b.mit('holz', farbe=NUSS, maser='y', rau=0.36, glanz=0.04)
    leiste(b, [[(0.052, 0.455), (0.045, 0.98)]])
    b.mit('holz', farbe=NUSS, maser='x', rau=0.34, glanz=0.05)
    leiste(b, [[(0.045, 0.975), (0.066, 0.982), (0.075, 1.01), (0.07, 1.045), (0.052, 1.06)], [(0.052, 1.06), (0, 1.06)]])
    if b.hoch:
        for i in range(5):      # Füllungen in der Lehne
            x = -0.5 + (i + 0.5) / 5
            with vorne(b, 0.745, 0.0478, x):
                b.mit('holz', farbe=0x8d5230, maser='y', rau=0.36, glanz=0.04)
                b.zug([(0, 0.004, 's'), (-0.004, 0.0085, 'g'), (-0.014, 0.0035, 's'), (-0.03, 0.0035, 's'), (-0.05, 0.0085, 's'), ('zu', 0.0085)], Rechteck(0.088, 0.19), nur='hoch')
        b.mit('tuch', farbe=0x285c3b, faden=420)
        for i in range(4):
            for z in (0.24, 0.52):
                with b.bei(-0.375 + i * 0.25, 0.4925, z):
                    niete(b, 0.012, 0.35)


@S.modell(kachel=320, aus=0.012, offen=0.2)
def bankwange(b):
    """Die geschweifte Wange am Ende der Eckbank: 0.8 tief (z von 0 bis 0.8), 1.08 hoch, 0.05 dick um x = 0."""
    b.mit('holz', farbe=NUSS, maser='y', rau=0.36, glanz=0.05)
    oben = kurve([0, 0.07, 0.12, 0.16, 0.26, 0.44, 0.66, 0.77, 0.8], [1.08, 1.08, 1.045, 0.93, 0.76, 0.665, 0.61, 0.575, 0.525])
    tief = [0, 0.07, 0.12, 0.17, 0.27, 0.42, 0.62, 0.75, 0.8]
    fein = lambda u: np.interp(u, np.linspace(0, 1, len(tief)), tief)
    for s in (-1, 1):      # zwei Seiten, dazwischen die Kante. So braucht es keinen sternförmigen Umriss
        b.flaeche(lambda u, v: np.stack([np.full_like(u, s * 0.025), v * oben(fein(u)), fein(u if s < 0 else 1 - u)] if s < 0 else [np.full_like(u, 0.025), v * oben(fein(1 - u)), fein(1 - u)], -1), len(tief) - 1, 1, fein=(len(tief) * 12, 30), wichtig=1.2)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.05, oben(fein(1 - v)), fein(1 - v)], -1), 1, len(tief) - 1, fein=(6, len(tief) * 12))
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.05, v * 0.525, np.full_like(u, 0.8)], -1), 1, 1, fein=(6, 20))
    with b.lage():
        b.drehY(-P2)      # die Front schaut nach −x: x der Front läuft mit z
        with vorne(b, 0, -0.026):
            for seite in (0, 1):
                with b.lage():
                    if seite:
                        b.mass(1, -1, 1).schieb(0, -0.052, 0)
                    einlage(b, herz(3.0, 0.4, 0.3), 0.0522)
    if b.hoch:
        b.mit('holz', farbe=0x4a2a15, maser='y', rau=0.5)
        for s in (-1, 1):      # eine Kerbe folgt der geschweiften Kante
            b.rohr([(s * 0.0252, float(oben(z)) - 0.028, z + (0.022 if z < 0.02 else 0)) for z in np.linspace(0, 0.77, 40)], 0.0018, 8, nur='hoch')


@S.modell(kachel=640, aus=0.014, offen=0.35)
def stammtisch(b):
    """Der Stammtisch: Platte 3.4 × 0.86 bei y = 0.6 aus dicken Brettern, zwei Böcke bei x = −0.75 und 0.85. Die Mitte im Ursprung."""
    u = Rechteck(1.7, 0.43, 0.03, 2)
    b.mit('holz', farbe=0x97592c, maser='x', rau=0.3, glanz=0.08)
    b.zug([('zu', 0.548), (-0.01, 0.548, 's'), (0, 0.558, 's'), (0, 0.59, 'v'), (-0.01, 0.6, 'n'), Wechsel(wichtig=1.15), ('zu', 0.6)], u, nur='spiel')
    if b.hoch:
        b.zug([(-0.01, 0.548, 's'), (0, 0.558, 'g'), (0, 0.588, 'g'), (-0.012, 0.5995, 's'), ('zu', 0.5995)], u, nur='hoch')
        zufall = np.random.default_rng(8)
        z = -0.42
        for w in (0.18, 0.16, 0.17, 0.155, 0.175):
            h = zufall.uniform(0.88, 1.08)
            b.mit('holz', farbe=(151 * h, 89 * h, 44 * h), maser='x', rau=0.28, glanz=0.07)
            b.kasten(-1.55, 0.58, z + 0.0007, 1.55, 0.6006, z + w - 0.0007, 0.0014, nur='hoch')
            z += w
        for x in (-1, 1):      # Gratleisten an den Enden
            b.mit('holz', farbe=0x8c5228, maser='z', rau=0.3, glanz=0.06)
            b.kasten(min(x * 1.551, x * 1.69), 0.58, -0.42, max(x * 1.551, x * 1.69), 0.6006, 0.42, 0.0016, nur='hoch')
            for z in (-0.32, -0.16, 0, 0.16, 0.32):
                b.mit('holz', farbe=0x5b3218, maser='z', rau=0.5)
                with b.bei(x * 1.62, 0.6004, z):
                    b.dreh([(0.0085, 0, 's'), (0.008, 0.0008, 's'), (0, 0.0008)], 20, nur='hoch')
        b.mit('farbe', farbe=0x3f2410, rau=0.7)      # Namen und Kerben von hundert Jahren
        for x, z, t, w in ((-1.0, 0.2, 'SEPP 1974', 0.1), (0.3, 0.27, 'BUURE-TRUMPF', -0.06), (1.05, -0.1, 'HANS + ROSLI', 0.2)):
            with b.lage():
                b.schieb(x, 0.6004, z).drehY(w).drehX(-P2)
                schrift(b, t, 0.034, 0.0005)
    b.mit('holz', farbe=NUSS, maser='y', rau=0.4)
    for x in (-0.75, 0.85):
        b.kasten(x - 0.05, 0.055, -0.01, x + 0.05, 0.548, 0.27, 0.006, ohne='uo')
        b.kasten(x - 0.07, 0, -0.07, x + 0.07, 0.058, 0.33, 0.01, ohne='u', weich=True)
    b.mit('holz', farbe=NUSS, maser='x', rau=0.4)
    b.kasten(-0.75, 0.2, 0.1, 0.85, 0.27, 0.16, 0.006)


# ---------- Stube: Ofen, Buffet, Kleinkram ----------
@S.modell(kachel=640, aus=0.03, ao=0.1, offen=0.35)
def kachelofen(b):
    """Der grüne Kachelofen: 1.32 breit, 0.69 tief, 1.93 hoch. Rückseite an der Wand (z = 0), die Mitte bei x = 0. Hinter der Tür (x ± 0.15, y 0.46 bis 0.84, z = 0.69) brennt es: Das Feuer setzt der Raum."""
    zufall = np.random.default_rng(4)
    GRUEN = [0x2c7046, 0x24613b, 0x37824f, 0x2f7a42]
    b.mit('gusseisen', blank=0.3)
    b.kasten(-0.65, 0, 0.004, 0.65, 0.12, 0.68, 0.008, ohne='u')

    def block(bx, y0, y1, tz):
        b.mit('keramik', farbe=0x1f5636, rau=0.14)
        b.kasten(-bx, y0, 0.004, bx, y1, tz, 0.008, ohne='uo')

    def sims(bx, y0, y1, tz, vor):
        b.mit('keramik', farbe=0x2f7a4c, rau=0.13)
        h = y1 - y0
        b.zug([(0, y0, 's'), (vor * 0.5, y0 + h * 0.25, 'g'), (vor, y0 + h * 0.5, 's'), (vor, y1 - h * 0.18, 'g'), (vor * 0.8, y1, 's'), ('zu', y1)], Rechteck(bx, tz / 2, 0, 1, 0, tz / 2 + 0.002))
    block(0.63, 0.12, 1.2, 0.66)
    sims(0.63, 1.2, 1.28, 0.66, 0.032)
    block(0.39, 1.28, 1.86, 0.5)
    sims(0.39, 1.86, 1.94, 0.5, 0.032)

    def kachel(x, y, w, h, z):
        """Eine Kachel mit Kissen und Blüte: Mitte (x, y), in der Front bei z"""
        if not b.hoch:
            return
        with vorne(b, y, z - 0.002, x):
            b.mit('keramik', farbe=GRUEN[zufall.integers(4)], rau=0.12)
            b.zug([(-0.0035, 0, 's'), (-0.0045, 0.012, 'g'), (-0.012, 0.0185, 'g'), (-0.022, 0.0165, 's'), (-0.029, 0.0105, 's'), (-0.045, 0.012, 'g'), (-0.06, 0.0165, 's'), ('zu', 0.0165)], Rechteck(w / 2, h / 2), nur='hoch')
            r = min(w, h) * 0.2
            for k in range(6):
                with b.lage():
                    b.drehY(k / 6 * TAU).schieb(r * 0.62, 0.0165, 0).mass(1, 0.32, 0.52).kugel(r * 0.52, 16, 8, nur='hoch')
            with b.bei(0, 0.017, 0):
                b.mass(1, 0.5, 1).kugel(r * 0.27, 14, 8, nur='hoch')
            for sx in (-1, 1):
                for sz in (-1, 1):
                    with b.bei(sx * (w / 2 - 0.052), 0.0125, sz * (h / 2 - 0.052)):
                        b.drehY(sx * sz * math.pi / 4).mass(1, 0.3, 0.45).kugel(0.019, 14, 8, nur='hoch')
    w = 1.26 / 6
    for i in range(6):
        for j in range(4):
            if not (0 < j < 3 and i in (2, 3)):
                kachel(-0.63 + (i + 0.5) * w, 0.27 + j * 0.265, w, 0.262, 0.66)
    for s in (-1, 1):
        with b.lage():
            b.drehY(s * P2)
            for i in range(3):
                for j in range(4):
                    kachel((-s * (0.012 + (i + 0.5) * 0.215)), 0.27 + j * 0.265, 0.213, 0.262, 0.63)
            for i in range(2):
                for j in range(2):
                    kachel(-s * (0.012 + (i + 0.5) * 0.243), 1.43 + j * 0.286, 0.241, 0.28, 0.39)
    for i in range(3):
        for j in range(2):
            kachel((i - 1) * 0.258, 1.43 + j * 0.286, 0.256, 0.28, 0.5)
    # das Türchen
    with vorne(b, 0.67, 0.66, 0):
        b.mit('gusseisen', blank=0.7)
        b.zug([(0, 0, 's'), (0, 0.022, 'v'), (-0.006, 0.03, 'n'), (-0.056, 0.03, 's'), (-0.06, 0.012, 's'), Wechsel('farbe', farbe=0x120b08, rau=0.9), ('zu', 0.012)], Rechteck(0.21, 0.27, 0.02, 1))
        if b.hoch:
            b.mit('gusseisen', blank=0.8)
            for x in (-0.18, 0.18):
                for z in (-0.24, 0.24):
                    with b.bei(x, 0.03, z):
                        niete(b, 0.012, 0.6)
            b.zug([(-0.012, 0.0295, 's'), (-0.015, 0.033, 'g'), (-0.018, 0.0295, 's')], Rechteck(0.21, 0.27, 0.02, 4), nur='hoch')
        with b.bei(0.18, 0.03, 0.02):
            knopf(b, 0.02, 8)


@S.modell(kachel=288, aus=0.006, offen=0.2)
def zapfhahn(b):
    """Der Zapfhahn auf dem Buffet: Messingsäule im Ursprung, zwei Hähne. Der vordere endet bei (−0.13, 0.31, 0.2), darunter das Tropfblech."""
    b.mit('stahl', rau=0.28, strich='x')
    b.kasten(-0.3, 0, 0.07, 0.17, 0.008, 0.33, 0.002, ohne='u')
    if b.hoch:
        b.mit('farbe', farbe=0x14100e, rau=0.8)
        for i in range(17):
            b.kasten(-0.28 + i * 0.026, 0.006, 0.085, -0.272 + i * 0.026, 0.0086, 0.315, 0, nur='hoch')
    b.mit('messing', rau=0.13, alt=0.35)
    b.dreh([(0.074, 0, 's'), (0.078, 0.012, 'g'), (0.066, 0.026, 'g'), (0.044, 0.046, 'g'), (0.036, 0.07, 's'), (0.035, 0.29, 's'), (0.05, 0.306, 'g'), (0.05, 0.318, 's'), (0.054, 0.33, 'g'), (0.054, 0.385, 'g'), (0.05, 0.4, 's'), (0.036, 0.418, 'g'), (0.014, 0.432, 'g'), (0.012, 0.442, 'g'), (0.024, 0.456, 'g'), (0.018, 0.476, 'g'), (0, 0.482)], 14)
    if b.hoch:
        for y in (0.085, 0.275):
            b.dreh([(0.0355, y - 0.006, 's'), (0.0405, y, 'g'), (0.0355, y + 0.006, 's')], 48, nur='hoch')
        for i in range(12):      # Kannelüren
            with b.lage():
                b.drehY(i / 12 * TAU)
                b.rohr([(0.0352, 0.1, 0), (0.0364, 0.12, 0), (0.0364, 0.24, 0), (0.0352, 0.26, 0)], [0.0005, 0.0036, 0.0036, 0.0005], 8, nur='hoch')
    for dx, dz in ((-0.13, 0.2), (0.14, 0.16)):
        b.mit('messing', rau=0.13, alt=0.3)
        b.rohr(bogen([(dx * 0.22, 0.358, 0.03), (dx * 0.62, 0.372, dz * 0.56), (dx * 0.98, 0.366, dz * 0.96), (dx, 0.31, dz)], 6), [0.019, 0.0175, 0.0175, 0.018, 0.0165, 0.0145, 0.0115], 7, zu='ende')
        with b.bei(dx * 0.72, 0.372, dz * 0.68):
            b.dreh([(0.0135, 0, 's'), (0.017, 0.012, 'g'), (0.0115, 0.026, 's')], 8)
        b.mit('porzellan', farbe=0xf4ede0)
        b.rohr([(dx * 0.72, 0.396, dz * 0.68), (dx * 0.72, 0.42, dz * 0.67), (dx * 0.72, 0.5, dz * 0.62), (dx * 0.72, 0.555, dz * 0.57), (dx * 0.72, 0.575, dz * 0.55)], [0.0085, 0.013, 0.0185, 0.0205, 0.0125], 8, zu='ende')
        if b.hoch:
            b.mit('messing', rau=0.14)
            b.rohr([(dx * 0.72, 0.424, dz * 0.668), (dx * 0.72, 0.43, dz * 0.665)], 0.0148, 20, nur='hoch')


@S.modell(kachel=448, aus=0.014, ao=0.08, offen=0.15)
def garderobe(b):
    """Garderobenständer: 1.82 hoch, mit Lodenmantel und einem Hut mit Feder."""
    b.mit('holz', farbe=EICHE, maser='y', rau=0.36, glanz=0.05)
    for i in range(3):
        w = i / 3 * TAU + 0.4
        c, s = math.cos(w), math.sin(w)
        b.rohr(bogen([(c * 0.235, 0.012, s * 0.235), (c * 0.17, 0.05, s * 0.17), (c * 0.09, 0.15, s * 0.09), (c * 0.018, 0.23, s * 0.018)], 4), [0.017, 0.019, 0.021, 0.02, 0.016], 5, zu='anfang')
    b.dreh([(0.0, 0.12), (0.022, 0.12, 's'), (0.03, 0.16, 'g'), (0.03, 0.26, 'g'), (0.0225, 0.3, 'g'), (0.0225, 1.5, 'g'), (0.031, 1.54, 'g'), (0.031, 1.63, 'g'), (0.0205, 1.67, 'g'), (0.0205, 1.73, 'g'), (0.036, 1.765, 'g'), (0.031, 1.8, 'g'), (0, 1.822)], 9)
    for i in range(4):
        w = i / 4 * TAU + 0.8
        c, s = math.cos(w), math.sin(w)
        b.mit('messing', rau=0.18, alt=0.4)
        b.rohr([(c * 0.02, 1.575, s * 0.02), (c * 0.085, 1.585, s * 0.085), (c * 0.135, 1.63, s * 0.135), (c * 0.14, 1.7, s * 0.14)], [0.0085, 0.0085, 0.0085, 0.011], 5, zu='ende')
    # der Mantel
    f = kurve([0, 0.12, 0.4, 0.75, 1], [0.045, 0.125, 0.15, 0.185, 0.21])

    def mantel(u, v):
        w = u * TAU
        falte = np.cos(7 * w + 0.8 * np.sin(2 * w)) * 0.022 * np.clip(v * 1.6 - 0.25, 0, 1)
        r = f(v) + falte
        return np.stack([-0.1 + np.cos(w) * r * 0.86, 1.64 - 1.02 * v, 0.07 - np.sin(w) * r * 0.66], -1)
    b.mit('tuch', farbe=0x4d5f3f, faden=380, rau=0.95)
    b.flaeche(mantel, 18, [0, 0.12, 0.45, 1], fein=(200, 60), zu_u=True, wende=True)
    for s in (-1, 1):
        b.rohr([(-0.1 + s * 0.1, 1.53, 0.08), (-0.1 + s * 0.17, 1.36, 0.1), (-0.1 + s * 0.175, 1.1, 0.12), (-0.1 + s * 0.17, 0.93, 0.125)], [0.05, 0.052, 0.046, 0.045], 7, zu='ende')
    if b.hoch:
        b.mit('leder', farbe=0x6a4526)
        for i in range(4):
            with b.bei(-0.092, 1.42 - i * 0.13, 0.166 + i * 0.012):
                b.mass(1, 1, 0.5).kugel(0.014, 14, 8, nur='hoch')
        b.mit('tuch', farbe=0x7a2a24, faden=380)
        b.rohr([(-0.15, 1.6, 0.1), (-0.12, 1.5, 0.155), (-0.1, 1.42, 0.168)], [0.012, 0.016, 0.006], 10, nur='hoch')
    # der Hut
    with b.bei(0.105, 1.715, -0.085):
        b.drehZ(-0.42)
        b.mit('tuch', farbe=0x3f5e38, faden=520, rau=0.95)
        b.dreh([(0, -0.004), (0.13, -0.006, 's'), (0.147, 0.006, 'g'), (0.135, 0.012, 'g'), (0.086, 0.01, 's'), Wechsel('tuch', farbe=0x8a2a24, faden=520), (0.085, 0.036, 's'), Wechsel('tuch', farbe=0x3f5e38, faden=520, rau=0.95), (0.08, 0.075, 'g'), (0.066, 0.108, 'g'), (0.03, 0.1, 'g'), (0, 0.092)], 12)
        b.mit('tuch', farbe=0xf2ead8, faden=900)
        b.rohr([(0.082, 0.02, 0.02), (0.1, 0.09, 0.025), (0.09, 0.165, 0.02), (0.06, 0.21, 0.012)], [0.004, 0.014, 0.011, 0.002], 4, breit=0.3)


@S.modell(kachel=112, aus=0.004, offen=0.1)
def pokal(b):
    """Der Jasspokal: Messing auf einem Sockel aus schwarzem Holz, 0.19 hoch, zwei Henkel."""
    b.mit('holz', farbe=0x2a1c14, maser='x', rau=0.25)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.041, 0, 's'), (0.041, 0.022, 's'), (0.036, 0.028, 's')], 10)
    b.mit('messing', rau=0.14, alt=0.3)
    b.dreh([(0.033, 0.028, 's'), (0.028, 0.036, 'g'), (0.0095, 0.052, 'g'), (0.013, 0.063, 'g'), (0.0095, 0.074, 'g'), (0.034, 0.092, 'g'), (0.049, 0.13, 'g'), (0.0485, 0.172, 'g'), (0.0555, 0.19, 's'), Wechsel(wichtig=0.4), (0.046, 0.176, 'g'), (0.0, 0.1)], 12)
    for s in (-1, 1):
        b.rohr([(s * 0.047, 0.168, 0), (s * 0.077, 0.17, 0), (s * 0.08, 0.135, 0), (s * 0.041, 0.106, 0)], [0.0048, 0.0052, 0.0052, 0.0042], 5, zu='keins')
    if b.hoch:
        with vorne(b, 0.145, 0.0482):
            b.zug([(0, 0, 's'), (0, 0.0014, 'g'), (-0.003, 0.0022, 'g'), ('zu', 0.0022)], Rechteck(0.021, 0.015, 0.008, 6), nur='hoch')
        with b.bei(0, 0.145, 0.0506):
            b.mit('farbe', farbe=0x4a3210, rau=0.5)
            schrift(b, '1. RANG', 0.0075, 0.0004)


@S.modell(kachel=192, aus=0.004, offen=0.15)
def stammschild(b):
    """Das Schild auf dem Stammtisch: Messing im schwarzen Bügel, 0.27 breit, 0.36 hoch. Auf beiden Seiten lesbar."""
    b.mit('gusseisen', blank=0.4)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.068, 0, 's'), (0.071, 0.009, 'g'), (0.05, 0.018, 'g'), (0.012, 0.024, 's')], 12)
    b.rohr([(0, 0.02, 0), (0, 0.312, 0)], 0.0075, 6, zu='keins')
    b.rohr([(-0.135, 0.294, 0), (0.135, 0.294, 0)], 0.0062, 6)
    b.mit('messing', rau=0.16, alt=0.3)
    with b.bei(0, 0.332, 0):
        b.kugel(0.021, 8, 5)
    with vorne(b, 0.21, -0.006):
        u = Rechteck(0.124, 0.066, 0.014, 2)
        b.zug([('zu', 0), (-0.002, 0, 's'), (0, 0.002, 's'), (0, 0.01, 's'), (-0.002, 0.012, 's'), ('zu', 0.012)], u)
    if b.hoch:
        for s in (0, 1):
            with b.bei(0, 0.21, 0):
                b.drehY(s * math.pi).schieb(0, 0, 0.006)
                b.mit('email', farbe=0x7a1a1c, abrieb=0.1)
                with vorne(b, 0, -0.0006):
                    b.zug([(-0.007, 0, 's'), (-0.008, 0.0018, 'g'), ('zu', 0.0018)], Rechteck(0.124, 0.066, 0.014, 6), nur='hoch')
                b.mit('messing', rau=0.16, alt=0.2)
                with b.bei(0, 0.012, 0.0012):
                    schrift(b, 'STAMM', 0.05, 0.0012, breit=0.2)
                with b.bei(0, -0.036, 0.0012):
                    schrift(b, 'TISCH', 0.027, 0.0012)


@S.modell(kachel=176, aus=0.004, offen=0.35)
def jasstafel(b):
    """Die Jasstafel: Schiefer im Holzrahmen, 0.27 × 0.21, liegt auf y = 0, mit Kreidestrichen, Kreide und Schwämmchen."""
    b.mit('holz', farbe=HELLHOLZ, maser='x', rau=0.4)
    u = Rechteck(0.135, 0.105, 0.006, 1)
    b.zug([(0, 0, 's'), (0, 0.012, 's', 0.002), (-0.016, 0.012, 's', 0.001), (-0.017, 0.009, 's'), Wechsel('farbe', farbe=0x262c2b, rau=0.75), ('zu', 0.009)], u)
    b.mit('papier', farbe=0xf4efe2)
    b.rohr([(0.02, 0.016, 0.08), (0.075, 0.016, 0.093)], 0.0052, 5)
    if b.hoch:
        for s in (-1, 1):
            b.rohr([(s * 0.0, 0.0091, -0.08), (s * 0.0, 0.0091, 0.075)], 0.0009, 6, nur='hoch')
            for y in (-0.045, 0.0, 0.045):
                b.rohr([(s * 0.018, 0.0091, y), (s * 0.108, 0.0091, y + 0.002)], 0.0009, 6, nur='hoch')
            for i in range(4 if s < 0 else 3):
                b.rohr([(s * 0.09 + i * 0.013, 0.0092, -0.075), (s * 0.09 + i * 0.013 + 0.002, 0.0092, -0.052)], 0.0012, 6, nur='hoch')
            b.rohr([(s * 0.09 - 0.008, 0.0092, -0.056), (s * 0.09 + 0.046, 0.0092, -0.072)], 0.0012, 6, nur='hoch')


@S.modell(kachel=256, aus=0.003, offen=0.35)
def jassteppich(b):
    """Der grüne Jassteppich mit fünf aufgefächerten Karten und dem Stock: 0.36 × 0.24, liegt auf y = 0."""
    b.mit('tuch', farbe=0x2c6b42, faden=700, rau=0.95)
    b.zug([(0, 0, 's'), (0, 0.004, 's', 0.001), Wechsel(wichtig=1), ('zu', 0.004)], Rechteck(0.18, 0.12, 0.008, 1))
    if b.hoch:
        b.mit('tuch', farbe=0xc89a3a, faden=700)
        b.zug([(-0.006, 0.0039, 's'), (-0.0075, 0.005, 'g'), (-0.0095, 0.0039, 's')], Rechteck(0.18, 0.12, 0.008, 6), nur='hoch')
    ROT, SCHWARZ = 0xb8261f, 0x23211f
    for i in range(5):
        with b.bei(-0.045, 0.0042 + i * 0.0009, 0.005):
            b.drehY(-0.55 + i * 0.27).schieb(0, 0, -0.03)
            b.mit('papier', farbe=0xf8f2e2, rau=0.45)
            b.zug([(0, 0, 's'), (0, 0.0009, 's'), Wechsel(wichtig=1.3), ('zu', 0.0009)], Rechteck(0.03, 0.046, 0.004, 1), fase=0.0002)
            if b.hoch:
                b.mit('farbe', farbe=(ROT, SCHWARZ, 0xc28a1c, 0x2d6a3c, ROT)[i], rau=0.5)
                b.zug([(0, 0.0009, 's'), (-0.0003, 0.0012, 's'), ('zu', 0.0012)], Vieleck([(0.011, 0), (0, -0.016), (-0.011, 0), (0, 0.016)]), nur='hoch')
                for s in (-1, 1):
                    b.zug([(0, 0.0009, 's'), (-0.0002, 0.0012, 's'), ('zu', 0.0012)], Rechteck(0.0032, 0.0048, 0, 1, s * 0.022, s * 0.036), nur='hoch')
    with b.bei(0.115, 0.004, 0.01):
        b.drehY(0.12)
        b.mit('papier', farbe=0xf8f2e2, rau=0.45)
        b.zug([(0, 0, 's'), (0, 0.024, 's', 0.0006), Wechsel(wichtig=1.2), ('zu', 0.024)], Rechteck(0.03, 0.046, 0.004, 1))
        if b.hoch:
            b.mit('farbe', farbe=0x8a1f22, rau=0.5)
            b.zug([(-0.003, 0.0239, 's'), (-0.0032, 0.0244, 's'), ('zu', 0.0244)], Rechteck(0.03, 0.046, 0.004, 4), nur='hoch')
            b.mit('farbe', farbe=0xe0b04a, rau=0.4)
            for x in np.linspace(-0.02, 0.02, 5):
                for z in np.linspace(-0.034, 0.034, 8):
                    with b.bei(x, 0.0243, z):
                        b.mass(1, 0.25, 1).kugel(0.0022, 8, 6, nur='hoch')
            b.mit('farbe', farbe=0xcfc6b0, rau=0.6)
            for y in np.arange(0.002, 0.024, 0.0022):
                b.zug([(0.0001, y, 's'), (0.0004, y + 0.0004, 's'), (0.0001, y + 0.0008, 's')], Rechteck(0.03, 0.046, 0.004, 4), nur='hoch')


@S.modell(kachel=208, aus=0.006, offen=0.25)
def brezelkorb(b):
    """Ein flaches Körbchen voller Brezeln: Halbmesser 0.1, 0.075 hoch."""
    b.mit('holz', farbe=0xb98a48, maser='y', rau=0.7)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.062, 0, 's'), (0.08, 0.022, 'g'), (0.095, 0.045, 's'), (0.101, 0.05, 'g'), (0.095, 0.054, 'g'), (0.086, 0.046, 's'), (0.06, 0.018, 'g'), (0, 0.016)], 14)
    if b.hoch:
        for j in range(5):
            y = 0.004 + j * 0.0095
            w = np.linspace(0, TAU, 121)
            b.rohr([(math.cos(a) * (0.066 + y * 0.66 + 0.002 * math.cos(10 * a + math.pi * j)), y, math.sin(a) * (0.066 + y * 0.66 + 0.002 * math.cos(10 * a + math.pi * j))) for a in w], 0.005, 8, zu='keins', eckig=True, nur='hoch')
    for i, (x, y, z, dy, dx) in enumerate(((0.032, 0.04, 0.012, 0.2, 0.25), (-0.034, 0.042, 0.022, 2.0, -0.2), (0.0, 0.056, -0.028, 4.2, 0.3))):
        with b.bei(x, y, z):
            b.drehY(dy).drehX(dx)
            b.mit('kruste', farbe=0x9a5220)
            b.rohr([(-0.012, 0.004, 0.028), (-0.042, 0, 0.012), (-0.046, 0, -0.018), (-0.02, 0, -0.034), (0.02, 0, -0.034), (0.046, 0, -0.018), (0.042, 0, 0.012), (0.012, 0.004, 0.028)], [0.0065, 0.0085, 0.009, 0.0105, 0.0105, 0.009, 0.0085, 0.0065], 6, zu='keins')
            b.rohr([(-0.03, 0.004, -0.024), (-0.004, 0.008, 0.004), (0.016, 0.004, 0.03)], [0.0045, 0.0065, 0.0065], 5)
            b.rohr([(0.03, 0.004, -0.024), (0.004, 0.01, 0.004), (-0.016, 0.004, 0.03)], [0.0045, 0.0065, 0.0065], 5)
            if b.hoch:
                b.mit('papier', farbe=0xf6f0e4)
                r = np.random.default_rng(i)
                for _ in range(26):
                    a = r.uniform(0, TAU)
                    with b.bei(math.cos(a) * 0.04, 0.0085, math.sin(a) * 0.029 - 0.004):
                        b.kugel(r.uniform(0.0012, 0.0022), 6, 4, nur='hoch')


@S.modell(kachel=176, aus=0.02, offen=0.55)
def vorhang(b):
    """Kurzes kariertes Vorhänglein mit Rüschen: hängt von y = 0 bis −0.5, von x = 0 bis 0.38, schaut nach +z."""
    def f(u, v):
        w = 5.5 * TAU * u
        return np.stack([0.38 * u + 0.004 * np.sin(2 * w), -0.5 * v + 0.004 * np.cos(w) * v, 0.022 + (0.009 + 0.011 * v) * np.cos(w)], -1)
    b.mit('karostoff', feld=0.03)
    b.flaeche(f, 11, [0, 0.06, 1], fein=(132, 40), wende=True)
    if b.hoch:
        b.mit('messing', rau=0.2)
        for i in range(6):
            with b.bei((i + 0.25) / 5.5 * 0.38, 0.006, 0.026):
                b.drehX(P2)
                b.rohr([(math.cos(a) * 0.015, 0, math.sin(a) * 0.015) for a in np.linspace(0, TAU, 25)], 0.0018, 8, zu='keins', nur='hoch')


def _bild(b, bx, by, malen):
    """Ein Ölbild im geschnitzten Goldrahmen, halbe Masse bx × by, schaut nach +z."""
    with vorne(b):
        u = Rechteck(bx, by)
        b.mit('messing', rau=0.3, alt=0.65)
        b.zug([(0, 0, 's'), (0, 0.022, 'g'), (-0.012, 0.036, 'g'), (-0.03, 0.03, 'g'), (-0.05, 0.014, 's')], u)
        b.mit('gestrichen', farbe=0x9fbccb, maser='x', abrieb=0.0)
        b.zug([(-0.049, 0.014, 's'), ('zu', 0.014)], u)
        if b.hoch:
            b.mit('messing', rau=0.25, alt=0.6)
            e = Rechteck(bx - 0.012, by - 0.012).punkte()['C']
            l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))])
            for s in np.linspace(0, l[-1], int(l[-1] / 0.026), endpoint=False):      # Blattstab
                with b.bei(np.interp(s, l, e[:, 0]), 0.034, np.interp(s, l, e[:, 1])):
                    b.mass(1, 0.45, 1).kugel(0.0095, 12, 8, nur='hoch')
            malen(lambda farbe, punkte, h: (b.mit('gestrichen', farbe=farbe, maser='x', abrieb=0.0), b.zug([(0, 0.0138, 's'), (-0.0008, 0.0142 + h * 0.0003, 's'), ('zu', 0.0142 + h * 0.0003)], Vieleck([(x, -y) for x, y in punkte]), nur='hoch')), bx - 0.05, by - 0.05)


@S.modell(kachel=288, aus=0.01, offen=0.5)
def bildochs(b):
    """Der Ochse in Öl: 0.52 × 0.42, die Mitte im Ursprung, schaut nach +z."""
    def malen(p, x, y):
        p(0xd8e3dc, [(x, 0.0), (x, 0.06), (0.05, 0.075), (-x, 0.05), (-x, 0.0)], 0)
        p(0x7f97a4, [(x, -0.01), (0.15, 0.09), (0.09, 0.05), (0.02, 0.105), (-0.07, 0.03), (-0.13, 0.075), (-x, 0.02), (-x, -0.03), (x, -0.03)], 1)
        p(0x7fae58, [(x, -y), (x, 0.0), (0.06, 0.018), (-0.09, -0.012), (-x, 0.006), (-x, -y)], 2)
        p(0x5f9446, [(x, -y), (x, -0.075), (0.0, -0.062), (-x, -0.088), (-x, -y)], 3)
        for a in (-0.082, -0.055, 0.052, 0.082):
            p(0x6a3c20, [(a + 0.011, -0.118), (a + 0.013, -0.04), (a - 0.013, -0.04), (a - 0.009, -0.118)], 4)
        p(0x9a5c30, [(0.108, -0.045), (0.112, 0.012), (0.09, 0.038), (0.0, 0.032), (-0.08, 0.044), (-0.1, 0.012), (-0.092, -0.05), (0.0, -0.062)], 5)
        p(0x9a5c30, [(-0.09, 0.03), (-0.088, 0.062), (-0.125, 0.072), (-0.16, 0.034), (-0.158, 0.006), (-0.125, 0.004)], 6)
        p(0xe6d2b4, [(-0.146, 0.022), (-0.158, 0.032), (-0.167, 0.014), (-0.158, 0.002)], 7)
        for d in (0, 0.03):
            p(0xf2e8d2, [(-0.105 - d, 0.068), (-0.112 - d, 0.1), (-0.119 - d, 0.068)], 7)
    _bild(b, 0.26, 0.21, malen)


@S.modell(kachel=288, aus=0.01, offen=0.5)
def bildberg(b):
    """Das Bergbild: 0.6 × 0.44, die Mitte im Ursprung, schaut nach +z."""
    def malen(p, x, y):
        p(0xf0dfb8, [(x, -0.02), (x, 0.06), (-x, 0.08), (-x, -0.02)], 0)
        p(0x8095a6, [(x, -0.06), (x, 0.03), (0.17, 0.085), (0.11, 0.05), (0.04, 0.0), (0.0, -0.06)], 1)
        p(0x6b8294, [(0.12, -0.07), (0.03, 0.06), (-0.04, 0.135), (-0.1, 0.07), (-0.19, 0.0), (-x, -0.03), (-x, -0.07)], 2)
        p(0xf7f5ee, [(0.02, 0.075), (-0.04, 0.136), (-0.088, 0.084), (-0.062, 0.07), (-0.045, 0.09), (-0.02, 0.064)], 3)
        p(0x4f7c4a, [(x, -y), (x, -0.045), (0.1, -0.075), (-0.05, -0.05), (-x, -0.065), (-x, -y)], 4)
        p(0x8fc6d6, [(0.16, -0.115), (0.1, -0.092), (-0.02, -0.096), (-0.08, -0.12), (0.02, -0.136)], 5)
        for a, h in ((-0.2, 0.07), (-0.175, 0.09), (0.19, 0.08), (0.215, 0.06)):
            p(0x2f5a38, [(a + 0.017, -0.12), (a, -0.12 + h), (a - 0.017, -0.12)], 6)
    _bild(b, 0.3, 0.22, malen)


# ---------- Küche ----------
@S.modell(kachel=704, aus=0.016, ao=0.12, offen=0.3)
def gussherd(b):
    """Der Gusseisenherd mit Messing: 2.59 breit, 0.84 tief, die Platte bei y = 0.775, die Rückwand reicht bis 1.5. Rückseite an der Wand (z = 0), die Mitte bei x = 0. Kochstellen bei x = −0.765, 0.035 und 0.835, z = 0.45."""
    bx, t = 1.265, 0.79
    b.mit('gusseisen', rau=0.5, blank=0.6)
    for x in (-bx + 0.12, bx - 0.12):
        for z in (0.13, t - 0.12):
            with b.bei(x, 0, z):
                b.dreh([(0.03, 0, 's'), (0.05, 0.012, 'g'), (0.046, 0.03, 'g'), (0.028, 0.05, 'g'), (0.044, 0.1, 's')], 8)
    b.kasten(-bx, 0.1, 0.004, bx, 0.742, t, 0.01, ohne='o')
    b.zug([(0.0, 0.742, 's'), (0.03, 0.742, 's'), (0.034, 0.75, 'v'), (0.034, 0.766, 'v'), (0.026, 0.775, 'n'), Wechsel(wichtig=1.1), ('zu', 0.775)], Rechteck(bx - 0.004, t / 2, 0, 1, 0, t / 2 + 0.002))
    for x in (-0.765, 0.035, 0.835):
        with b.bei(x, 0.775, 0.45):
            b.dreh([(0.216, 0, 's'), (0.213, 0.009, 'g'), (0.204, 0.013, 's'), (0.166, 0.013, 's'), (0.16, 0.005, 's'), Grob(2), (0, 0.005)], 20)
            if b.hoch:
                for r in (0.19, 0.12, 0.075):
                    y = 0.013 if r > 0.17 else 0.005
                    b.mit('farbe', farbe=0x0d0a09, rau=0.8)
                    b.dreh([(r - 0.0028, y - 0.0002, 's'), (r - 0.002, y + 0.0005, 's'), (r + 0.002, y + 0.0005, 's'), (r + 0.0028, y - 0.0002, 's')][::-1], 64, nur='hoch')
                b.mit('gusseisen', rau=0.5, blank=0.6)
    b.kasten(-bx, 0.775, 0.004, bx, 1.5, 0.045, 0.006, ohne='u')
    b.mit('messing', rau=0.17, alt=0.4)
    b.rohr([(-bx - 0.008, 1.505, 0.03), (bx + 0.008, 1.505, 0.03)], 0.02, 7)
    if b.hoch:
        for x in np.linspace(-bx + 0.03, bx - 0.03, 24):
            for y in (0.8, 1.462):
                with b.lage():
                    b.schieb(x, y, 0.0448).drehX(P2)
                    niete(b, 0.008, 0.6)
        for x in np.linspace(-bx + 0.03, bx - 0.03, 24):
            with b.lage():
                b.schieb(x, 0.712, t - 0.0004).drehX(P2)
                niete(b, 0.009, 0.6)
    # Stange vor dem Herd
    b.mit('messing', rau=0.15, alt=0.3)
    b.rohr([(-bx - 0.03, 0.665, t + 0.085), (bx + 0.03, 0.665, t + 0.085)], 0.014, 7)
    for x in (-bx + 0.1, 0, bx - 0.1):
        b.rohr([(x, 0.665, t - 0.002), (x, 0.665, t + 0.085)], [0.0115, 0.0105], 6, zu='keins')
        with vorne(b, 0.665, t - 0.001, x):
            b.dreh([(0.026, 0, 's'), (0.024, 0.006, 'g'), (0.012, 0.01, 's')], 24, nur='hoch')
    # drei Ofentüren
    for i in range(3):
        with vorne(b, 0.385, t - 0.002, (i - 1) * 0.843):
            b.mit('gusseisen', rau=0.46, blank=0.8)
            u = Rechteck(0.345, 0.2, 0.022, 1)
            b.zug([(0, 0, 's'), (0, 0.018, 'v'), (-0.006, 0.024, 'n'), Wechsel(wichtig=1.2), ('zu', 0.024)], u, nur='spiel')
            b.zug([(0, 0, 's'), (0, 0.018, 'g'), (-0.006, 0.024, 'g'), (-0.036, 0.024, 's'), (-0.042, 0.015, 's'), ('zu', 0.015)], u, nur='hoch')
            b.mit('messing', rau=0.18, alt=0.45)
            b.zug([(-0.043, 0.0145, 's'), (-0.046, 0.021, 'g'), (-0.0525, 0.021, 'g'), (-0.056, 0.0145, 's')], u, nur='hoch')
            if b.hoch:
                with b.bei(0, 0.014, 0.03):
                    b.drehX(-P2).mass(0.9, 0.9, 0.2)
                    kopf(b, nur='hoch')
                for x in (-0.3, 0.3):
                    for z in (-0.158, 0.158):
                        with b.bei(x, 0.0238, z):
                            schraube(b, 0.0075, x * 9 + z)
                for z in (-0.1, 0.1):
                    b.mit('gusseisen', rau=0.46, blank=0.9)
                    b.kasten(-0.372, 0.004, z - 0.02, -0.3, 0.0275, z + 0.02, 0.003, nur='hoch')
            with b.bei(0, 0.022, -0.152):
                stange(b, 0.42, 0.04, 0.0105, 7, 0.06)


@S.modell(kachel=576, aus=0.02, ao=0.12, offen=0.45)
def kupferhaube(b):
    """Die Kupferhaube über dem Herd: 2.63 breit, 0.92 tief, unten bei y = 0; bei y = 0.62 geht sie in den Kamin über (0.92 breit, 0.52 tief), der bis 1.17 reicht. Rückseite an der Wand, die Mitte bei x = 0."""
    q = kurve([0, 0.35, 0.7, 1.0], [1.0, 0.68, 0.43, 0.35])
    bx, y0, h = 1.3, 0.09, 0.55
    tief = lambda k: 0.52 + 0.38 * (k - 0.35) / 0.65
    stufen = [0, 0.2, 0.5, 1]

    def vorn(u, v):
        k = q(v)
        return np.stack([(u * 2 - 1) * bx * k, y0 + h * v, tief(k)], -1)

    def seite(s):
        return lambda u, v: np.stack([s * bx * q(v), y0 + h * v, tief(q(v)) * (1 - u if s > 0 else u)], -1)
    b.mit('kupfer', hammer=0.0005, rau=0.24)
    b.flaeche(vorn, 1, stufen, fein=(90, 40), wende=False)
    for s in (-1, 1):
        b.flaeche(seite(s), 1, stufen, fein=(30, 40))
    b.kasten(-0.455, y0 + h, 0.004, 0.455, 1.17, 0.52, 0.006, ohne='uo')
    b.mit('kupfer', hammer=0.0, rau=0.2)
    b.zug([(-0.012, 0.004, 's'), (0.012, 0.0, 's'), (0.018, 0.012, 'g'), (0.018, 0.078, 'g'), (0.008, 0.094, 's'), (-0.002, 0.094, 's')], Rechteck(1.3, 0.45, 0, 1, 0, 0.452))
    # von unten: der Fettfilter aus Blech, fünf Einsätze mit Lamellen
    b.mit('stahl', farbe=0x7d7872, rau=0.38, strich='x', alt=0.6)
    b.flaeche(lambda u, v: np.stack([(u * 2 - 1) * 1.29, np.full(np.shape(u), 0.05), 0.004 + v * 0.89], -1), 1, 1, fein=(4, 4))
    if b.hoch:
        for i in range(5):
            x = -1.28 + 0.512 * i
            b.kasten(x + 0.006, 0.041, 0.03, x + 0.506, 0.0505, 0.052, 0.002); b.kasten(x + 0.006, 0.041, 0.848, x + 0.506, 0.0505, 0.87, 0.002)
            b.kasten(x + 0.006, 0.041, 0.03, x + 0.028, 0.0505, 0.87, 0.002); b.kasten(x + 0.484, 0.041, 0.03, x + 0.506, 0.0505, 0.87, 0.002)
            for z in np.linspace(0.075, 0.825, 16):
                b.rohr([(x + 0.03, 0.049, z), (x + 0.482, 0.049, z)], 0.012, 10, zu='keins', nur='hoch')
    b.mit('messing', rau=0.17, alt=0.4)
    with b.bei(0, y0 + h - 0.022, 0):
        b.zug([(-0.002, 0.0, 's'), (0.018, 0.008, 'g'), (0.018, 0.034, 'g'), (-0.002, 0.044, 's')], Rechteck(0.457, 0.259, 0, 1, 0, 0.261))
    if b.hoch:
        for x in np.linspace(-1.26, 1.26, 22):
            with b.lage():
                b.schieb(x, 0.045, 0.9195).drehX(P2)
                niete(b, 0.0135, 0.6)
        for s in (-1, 1):
            for z in np.linspace(0.06, 0.86, 8):
                with b.lage():
                    b.schieb(s * 1.3175, 0.045, z).drehZ(-s * P2)
                    niete(b, 0.0135, 0.6)
        for u in (-0.36, 0.36):      # die Nähte der Bleche
            weg = [(u * bx * float(q(v)), y0 + h * v, float(tief(q(v)))) for v in np.linspace(0, 1, 9)]
            b.mit('kupfer', hammer=0.0, rau=0.2)
            b.rohr(weg, 0.0075, 12, nur='hoch')
            for v in np.linspace(0.05, 0.95, 11):
                with b.lage():
                    b.schieb(u * bx * float(q(v)), y0 + h * v, float(tief(q(v))) + 0.007).drehX(P2 - 0.6 * (1 - v))
                    niete(b, 0.0075, 0.6)


@S.modell(kachel=320, aus=0.006, offen=0.2)
def wurstbrett(b):
    """Vier Bratwürste auf einem Nussbaumbrett: 0.54 × 0.4, liegt auf y = 0."""
    b.mit('holz', farbe=0x8a5229, maser='x', rau=0.42)
    b.zug([(0, 0, 's'), (0, 0.02, 'v'), (-0.005, 0.025, 'n'), ('zu', 0.025)], Rechteck(0.27, 0.2, 0.03, 2))
    for i in range(4):
        with b.bei(-0.16 + i * 0.1, 0.055 + (i % 2) * 0.004, 0.0):
            b.drehY(0.22 - i * 0.13)
            b.mit('schale', farbe=0xc58a66, rau=0.3)
            b.rohr([(0, 0, -0.158), (0.003, 0, -0.146), (0.012, 0, -0.1), (0.018, 0, 0), (0.012, 0, 0.1), (0.003, 0, 0.146), (0, 0, 0.158)], [0.009, 0.024, 0.0335, 0.0345, 0.0335, 0.024, 0.009], 9)
            for s in (-1, 1):
                b.rohr([(0, 0, s * 0.156), (-0.004, 0.002, s * 0.172)], [0.0065, 0.0095], 5, zu='ende')
            if b.hoch:
                r = np.random.default_rng(i)
                b.mit('schale', farbe=0xe9d2b4, rau=0.3)
                for _ in range(70):      # Fettstückchen und Kräuter unter der Haut
                    a, z = r.uniform(0.2, 2.9), r.uniform(-0.13, 0.13)
                    with b.bei(0.016 - 0.6 * z * z + math.cos(a) * 0.0335, math.sin(a) * 0.0335, z):
                        b.kugel(r.uniform(0.0015, 0.0034), 6, 4, nur='hoch')


@S.modell(kachel=224, aus=0.005, offen=0.3)
def apfelmus(b):
    """Apfelmus im Steinguttopf mit Holzlöffel: Halbmesser 0.135, 0.18 hoch, der Löffel ragt bis 0.33."""
    b.mit('keramik', farbe=0xe2d6bc, rau=0.2)
    b.dreh([Wechsel(wichtig=0.1), (0, 0), Wechsel(wichtig=1), (0.1, 0, 's'), (0.108, 0.008, 'g'), (0.136, 0.055, 'g'), *band(b, (0.077, 0.081, 0.1375), (0.089, 0.111, 0.138), (0.119, 0.123, 0.1372)), (0.135, 0.135, 'g'), (0.12, 0.166, 'g'), (0.124, 0.18, 'g'), (0.115, 0.183, 's'), Wechsel(wichtig=0.7), (0.108, 0.168, 'g'), (0.115, 0.142, 's'), Wechsel('creme', farbe=0xe4ac3e), (0.08, 0.151, 'g'), (0.035, 0.147, 'g'), (0, 0.156)], 16)
    if b.hoch:
        b.mit('creme', farbe=0xe8b448)
        r = np.random.default_rng(2)
        for _ in range(60):
            a, q = r.uniform(0, TAU), 0.105 * math.sqrt(r.uniform(0, 1))
            with b.bei(math.cos(a) * q, 0.147, math.sin(a) * q):
                b.mass(1, 0.45, 1).kugel(r.uniform(0.006, 0.014), 10, 6, nur='hoch')
    b.mit('holz', farbe=EICHE, maser='y', rau=0.45)
    b.rohr([(0.015, 0.14, 0.01), (0.05, 0.195, 0.03), (0.105, 0.29, 0.06), (0.128, 0.33, 0.072)], [0.011, 0.0085, 0.009, 0.011], 6, zu='ende')


@S.modell(kachel=256, aus=0.02, offen=0.35)
def hoernlidose(b):
    """Eine rote Blechdose voller Magronen: 0.3 × 0.22, 0.15 hoch, offen."""
    b.mit('lack', farbe=0xa92e24, rau=0.24, abrieb=0.6)
    b.zug([(0, 0, 's'), (0, 0.142, 's'), (0.003, 0.146, 'g'), (0, 0.151, 'g'), (-0.004, 0.148, 's'), Wechsel('stahl', rau=0.35, wichtig=0.6), (-0.006, 0.11, 's')], Rechteck(0.15, 0.11, 0.012, 2))
    b.mit('creme', farbe=0xe3b75e)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.288, 0.115 + 0.032 * np.sin(np.pi * u) * np.sin(np.pi * v), (0.5 - v) * 0.208], -1), 5, 4, fein=(20, 20))
    if b.hoch:
        r = np.random.default_rng(9)
        for i in range(150):      # Hörnli: kleine gebogene Röhrchen
            u, v = r.uniform(0.04, 0.96), r.uniform(0.04, 0.96)
            with b.bei((u - 0.5) * 0.28, 0.118 + 0.032 * math.sin(math.pi * u) * math.sin(math.pi * v) + r.uniform(0, 0.008), (0.5 - v) * 0.2):
                b.drehY(r.uniform(0, TAU)).drehZ(r.uniform(-0.5, 0.5))
                b.mit('creme', farbe=(0xeac670, 0xe0b254, 0xf0d288)[i % 3])
                b.rohr([(math.cos(a) * 0.012, math.sin(a) * 0.007, 0) for a in np.linspace(0.1, 3.0, 6)], 0.0056, 12, nur='hoch')
        b.mit('email', farbe=0xf5ecd8)
        with vorne(b, 0.075, 0.1098):
            b.zug([(0, 0, 's'), (-0.001, 0.0014, 'g'), ('zu', 0.0014)], Rechteck(0.105, 0.04, 0.012, 6), nur='hoch')
        b.mit('farbe', farbe=0x7a1f18, rau=0.4)
        with b.bei(0, 0.075, 0.1113):
            schrift(b, 'MAGRONEN', 0.034, 0.0006, breit=0.17)


@S.modell(kachel=256, aus=0.008, offen=0.1)
def zwiebelzopf(b):
    """Ein Zopf aus sieben Zwiebeln: hängt am Haken im Ursprung, 0.72 lang, vor der Wand (z von 0 bis 0.13)."""
    b.mit('messing', rau=0.25, alt=0.4)
    b.rohr([(0, 0.02, 0), (0, 0.02, 0.05), (0, -0.004, 0.066), (0, 0.004, 0.078)], [0.0065, 0.0065, 0.006, 0.005], 5)
    b.mit('holz', farbe=0xc9a868, maser='y', rau=0.8)
    b.rohr([(0, 0.004, 0.06), (0.012, -0.1, 0.05), (-0.012, -0.3, 0.05), (0.01, -0.5, 0.05), (0, -0.64, 0.055)], [0.012, 0.016, 0.017, 0.016, 0.012], 5, zu='keins')
    for i in range(7):
        with b.bei(0.036 if i % 2 else -0.036, -0.09 - i * 0.088, 0.074 + 0.008 * (i % 3)):
            b.drehZ(-0.5 if i % 2 else 0.5).drehX(0.2)
            b.mit('schale', farbe=(0xbf6f26, 0xb0601f, 0xc97f33)[i % 3], rau=0.24)
            b.dreh([(0, -0.052), (0.022, -0.046, 'g'), (0.048, -0.022, 'g'), (0.053, 0.004, 'g'), (0.036, 0.034, 'g'), (0.012, 0.052, 'g'), (0.006, 0.07, 's')], 9)
            if b.hoch:
                for k in range(18):
                    with b.lage():
                        b.drehY(k / 18 * TAU)
                        b.mit('schale', farbe=0x8f4a16, rau=0.3)
                        b.rohr([(0.024, -0.0455, 0), (0.0485, -0.022, 0), (0.0532, 0.004, 0), (0.0362, 0.034, 0), (0.0125, 0.052, 0)], [0.0002, 0.0007, 0.0009, 0.0008, 0.0003], 6, nur='hoch')
