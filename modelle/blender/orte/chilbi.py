# Chilbi: der Imbisswagen «Zum heissen Rost» und der Festplatz davor. Masse wie in raum/chilbi.js, Vorlagen in docs/bilder/orte/02-Chilbi/.
import math

import numpy as np

import stoffe
from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import vorne, HELL
from schilder import CHROM, mit, platte, bild, feld, strich, wort, seitlich
from zier import schrift, niete, schraube, kurve, bogen, P2

SAMMLUNG = S = Sammlung('chilbi')
LACK = dict(farbe=HELL, farbton=1, rau=0.16, abrieb=0.2)      # Lack, den der Raum einfärbt
MESSING = dict(rau=0.17, alt=0.35)
ROT, VANILLE, PETROL, TAFEL, KREIDE = 0xc8342c, 0xf6e6c0, 0x11766f, 0x1f302c, 0xf6f0e0


# ---------- Werkstoffe, die es nur hier gibt ----------
def _streifen(k, a, schmal=0.02):
    """1 oder 0, abwechselnd bei jeder ganzen Zahl von a, mit weicher Kante."""
    return k.stufe(k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('ADD', k.r('MULTIPLY', a, 0.5), 100.0)), 0.5)), 0.25 - schmal, 0.25 + schmal)


def _ort(k):
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])
    return s.outputs[0], s.outputs[2], s.outputs[1]      # x, y, −z des Spiels


def rundkaro(k, farbe=0xc22a2a, zweite=0xfaf2e2, feld=0.055, oben=0.9):
    """Kariertes Tuch auf einem runden Tisch: Das Muster läuft über die Kante und hängt weiter, ohne sich zu stauchen."""
    x, y, z = _ort(k)
    weit = k.r('SQRT', k.r('ADD', k.r('MULTIPLY', x, x), k.r('MULTIPLY', z, z)))
    streck = k.r('ADD', 1.0, k.r('DIVIDE', k.r('MAXIMUM', 0.0, k.r('SUBTRACT', oben, y)), k.r('MAXIMUM', weit, 0.05)))
    p, q = (_streifen(k, k.r('DIVIDE', k.r('MULTIPLY', a, streck), feld), 0.008) for a in (x, z))
    w = lambda a: k.r('ABSOLUTE', k.r('SINE', k.r('MULTIPLY', a, 420 * math.pi)))
    gewebe = k.r('MULTIPLY', k.r('ADD', w(x), k.r('ADD', w(y), w(z))), 0.333)
    c = k.misch(stoffe.lin(zweite), stoffe.lin(farbe), k.r('ADD', k.r('MULTIPLY', p, 0.5), k.r('MULTIPLY', q, 0.5)))
    c = k.mal(c, k.r('SUBTRACT', k.r('ADD', 0.9, k.r('MULTIPLY', gewebe, 0.12)), k.r('MULTIPLY', k.ritzen(0.05), 0.35)))
    return k.fertig(c, 0.86, 0.0, k.r('MULTIPLY', gewebe, 0.0003))


def pluesch(k, farbe=HELL, haar=0.0022):
    """Plüsch und Zuckerwatte: lauter kleine Locken."""
    korn, locke = k.rausch(260, 3), k.rausch(75, 3)
    c = k.mal(stoffe.lin(farbe), k.r('SUBTRACT', k.r('ADD', 0.66, k.r('ADD', k.r('MULTIPLY', korn, 0.42), k.r('MULTIPLY', locke, 0.22))), k.r('MULTIPLY', k.ritzen(0.04), 0.45)))
    return k.fertig(c, 0.95, 0.0, k.r('ADD', k.r('MULTIPLY', korn, haar), k.r('MULTIPLY', locke, haar * 1.8)))


def glutbett(k):
    """Holzkohle: jedes Stück aussen grau und schwarz, dazwischen glüht es."""
    kohle, heiss = k.stufe(k.zellen(21), 0.46, 0.8), k.stufe(k.rausch(9, 2), 0.36, 0.64)
    g = k.r('MULTIPLY', k.r('ADD', 0.1, k.r('MULTIPLY', kohle, 0.95)), k.r('ADD', 0.45, k.r('MULTIPLY', heiss, 0.65)))
    g = k.r('ADD', g, k.r('MULTIPLY', k.r('POWER', heiss, 2.0), 0.2))      # wo es am heissesten ist, glimmt auch die Kohle
    c = k.misch(stoffe.lin(0x2c1a16), stoffe.lin(0xf2430c), k.stufe(g, 0.1, 0.6))
    c = k.misch(c, stoffe.lin(0xffb851), k.stufe(g, 0.62, 1.1))
    return k.fertig(k.mal(c, k.r('ADD', 0.8, k.r('MULTIPLY', k.rausch(120, 3), 0.35))), 0.9, 0.0, k.r('MULTIPLY', kohle, -0.01))


def zuckerstange(k, farbe=ROT, zweite=VANILLE, n=8, dreh=0.0, rau=0.24, falten=0.0):
    """Streifen um die Hochachse, n rundherum. dreh: so viele Streifen wandern sie je Meter weiter. falten: gefaltetes Papier"""
    x, y, z = _ort(k)
    a = k.r('ADD', k.r('MULTIPLY', k.r('ARCTAN2', z, x), n / TAU), k.r('MULTIPLY', y, dreh))
    c = k.mal(k.misch(stoffe.lin(zweite), stoffe.lin(farbe), _streifen(k, a)), k.r('SUBTRACT', k.r('ADD', 0.93, k.r('MULTIPLY', k.rausch(16, 3), 0.14)), k.r('MULTIPLY', k.ritzen(0.02), 0.45)))
    return k.fertig(c, rau, 0.0, k.r('MULTIPLY', k.r('ABSOLUTE', k.r('SINE', k.r('MULTIPLY', a, math.pi))), falten) if falten else None)


def druckpapier(k, farbe=0xcf3a30, zweite=0xfcf5e8, feld=0.0125, oben=0.045):
    """Festes Papier, rot mit Rauten bedruckt, innen weiss (innen: Dort schaut die Fläche nach oben oder zur Mitte)."""
    x, y, z = _ort(k)
    a = k.r('SUBTRACT', x, z)
    p, q = (_streifen(k, k.r('DIVIDE', k.r('ADD', a, k.r('MULTIPLY', y, m)), feld), 0.02) for m in (1.15, -1.15))
    raute = k.r('SUBTRACT', k.r('ADD', p, q), k.r('MULTIPLY', k.r('MULTIPLY', p, q), 2.0))
    n = k.neu('ShaderNodeSeparateXYZ'); g = k.neu('ShaderNodeNewGeometry'); k.nt.links.new(g.outputs['Normal'], n.inputs[0])
    nach_aussen = k.r('ADD', k.r('MULTIPLY', n.outputs[0], x), k.r('MULTIPLY', n.outputs[1], z))
    c = k.misch(stoffe.lin(zweite), stoffe.lin(farbe), k.r('MULTIPLY', raute, k.stufe(nach_aussen, 0.0, 0.01)))
    return k.fertig(k.mal(c, k.r('SUBTRACT', k.r('ADD', 0.95, k.r('MULTIPLY', k.rausch(300, 2), 0.08)), k.r('MULTIPLY', k.ritzen(0.01), 0.5))), 0.55, 0.0)


stoffe.STOFFE.update({f.__name__: f for f in (rundkaro, pluesch, glutbett, zuckerstange, druckpapier)})


# ============================================================ der Wagen ============================================================
@S.modell(kachel=192, aus=0.006, ao=0.05, offen=0.4)
def kugellampe(b):
    """Wandarm aus Messing, die Rückplatte liegt an der Wand (z = 0). Die Glaskugel («kugel») hängt darunter, ihre Mitte bei (0, 0, 0.165)."""
    b.mit('messing', **MESSING)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.007, 'v'), (-0.012, 0.015, 'n'), ('zu', 0.015)], Rechteck(0.046, 0.09, 0.0455, 3))
        b.zug([(-0.016, 0.0145, 's'), (-0.018, 0.0185, 'g'), (-0.024, 0.0185, 'g'), (-0.026, 0.0145, 's')], Rechteck(0.046, 0.09, 0.0455, 12), nur='hoch')
        for z in (-0.066, 0.066):
            with b.bei(0, 0.0148, z):
                schraube(b, 0.0065, z * 9)
    b.rohr(bogen([(0, 0.0, 0.012), (0, 0.045, 0.034), (0, 0.13, 0.062), (0, 0.166, 0.115), (0, 0.128, 0.165)], 7), [0.013, 0.0105, 0.009, 0.0085, 0.0085, 0.0085, 0.009, 0.0095], 7, zu='keins')
    with b.bei(0, 0, 0.165):
        b.dreh([(0.044, 0.0875, 's'), (0.057, 0.0805, 's'), (0.0595, 0.09, 'g'), (0.045, 0.106, 'g'), (0.02, 0.115, 'g'), (0.0165, 0.13, 'g'), (0, 0.136)], 12)


@S.modell(kachel=96, aus=0.004)
def kugel(b):
    """Milchglaskugel, Halbmesser 0.1, die Mitte im Ursprung. Der Raum lässt sie leuchten."""
    b.mit('farbe', farbe=0xffbe7e, rau=0.2)
    b.kugel(0.1, 18, 9)


@S.modell(kachel=256, aus=0.01, ao=0.05, offen=0.6)
def klappenrahmen(b):
    """Gerundeter Rahmen um Klappe, Tür und Fenster: 1 × 1 um den Ursprung (aussen), innen je 0.09 schmaler, die Laibung reicht bis z = −0.075. auf: rand 0.2"""
    b.mit('lack', **LACK)
    with vorne(b):
        b.zug([(0, 0, 's'), (0, 0.018, 'g'), (-0.02, 0.041, 'g'), (-0.053, 0.037, 's'), Wechsel(CHROM[0], **CHROM[1]), (-0.063, 0.045, 'g'), (-0.075, 0.036, 's'), Wechsel('lack', **LACK), (-0.09, 0.032, 's'), (-0.09, -0.075)], Rechteck(0.5, 0.5, 0.17, 6))


def _krone(b, lage, n, fein):
    """Der Querschnitt der Mauerkrone, entlang eines Wegs gezogen: lage(u, y, z) → Ort. y = 0: die Oberkante der Wand, z = 0: ihre Innenseite."""
    def zug(p, nv, f):
        b.flaeche(lambda u, v: lage(u, *p(v)), n, nv, fein=(fein, f))
    mit(b, CHROM)
    zug(lambda v: (-0.123 + 0 * v, 0.018 * v), 1, 2)
    zug(lambda v: (-0.11 + 0.013 * np.sin((v - 0.5) * math.pi), 0.018 + 0.011 * np.cos((v - 0.5) * math.pi)), 3, 16)
    b.mit('lack', **LACK)
    zug(lambda v: (-0.097 + 0.057 * v, 0.018 + 0.011 * v), 1, 4)
    zug(lambda v: (-0.04 + 0.062 * np.sin(v * math.pi), -0.035 + 0.064 * np.cos(v * math.pi)), 6, 40)
    zug(lambda v: (-0.04 - 0.07 * v, -0.099 + 0.008 * v), 1, 4)


@S.modell(kachel=112, aus=0.005, offen=0.6)
def krone(b):
    """Der gerundete Abschluss oben auf der Wand: 1 lang (x), die Innenseite der Wand bei z = 0, ihre Oberkante bei y = 0. Innen läuft eine Chromleiste mit."""
    _krone(b, lambda u, y, z: np.stack(np.broadcast_arrays(u - 0.5, y, z), -1), 1, 40)


@S.modell(kachel=160, aus=0.005, offen=0.6)
def rundung(b):
    """Dieselbe Krone als Viertelbogen (Halbmesser 0.5): Sie beginnt bei (−0.5, 0), läuft nach rechts und biegt nach unten ab, bis (0, −0.5)."""
    def lage(u, y, z):
        w, r = u * P2, 0.5 + y
        return np.stack(np.broadcast_arrays(-0.5 + r * np.sin(w), -0.5 + r * np.cos(w), z), -1)
    _krone(b, lage, 7, 60)


@S.modell(kachel=256, aus=0.008, offen=0.55)
def fronttuer(b):
    """Front im Wagen: 0.6 breit, 0.5 hoch, unten bei y = 0. Lack in einem Chromrand, oben in der Mitte die Griffmulde. auf: rand 0.1, kern 0.09"""
    u = Rechteck(0.3, 0.25, 0.04, 2)
    with vorne(b, 0.25):
        mit(b, CHROM)
        b.zug([(0, 0), (0, 0.012, 'v'), (-0.004, 0.017, 'n'), (-0.013, 0.017, 's'), Wechsel('lack', **LACK), (-0.015, 0.0125, 's'), ('zu', 0.0125)], u)
        b.mit('lack', **LACK)
        b.zug([(-0.04, 0.012, 's'), (-0.047, 0.0158, 'g'), (-0.054, 0.0158, 'g'), (-0.061, 0.012, 's')], u, nur='hoch')
        with b.bei(0, 0.0125, -0.158):
            mit(b, CHROM)
            g = Rechteck(0.082, 0.023, 0.0225, 2)
            b.zug([(0, -0.0005, 's'), (0, 0.007, 'v'), (-0.004, 0.0115, 'n'), ('zu', 0.0115)], g, nur='spiel')
            b.zug([(0, -0.0005, 's'), (0, 0.008, 'g'), (-0.0035, 0.0125, 'g'), (-0.0075, 0.0115, 's'), Wechsel('stahl', rau=0.3, alt=0.9), (-0.0115, 0.002, 'g'), ('zu', 0.0008)], g, nur='hoch')
            if b.hoch:      # der Steg, unter den man greift
                mit(b, CHROM)
                b.kasten(-0.066, 0.004, -0.017, 0.066, 0.0125, -0.002, 0.004, ecken=0.004, nur='hoch')


@S.modell(kachel=256, aus=0.01, offen=0.7)
def blech(b):
    """Ein Feld der Aussenhaut: 1 × 1, unten bei y = 0: lackiertes Blech, an beiden Seiten eine Naht mit Nieten. auf: rand 0.07"""
    with vorne(b, 0.5):
        b.mit('lack', **{**LACK, 'rau': 0.2})
        b.zug([(0, 0, 's'), (0, 0.004, 's'), ('zu', 0.004)], Rechteck(0.5, 0.5))
        if b.hoch:
            for s in (-1, 1):
                b.mit('lack', **{**LACK, 'rau': 0.2})
                b.kasten(min(s * 0.5, s * 0.452), 0.003, -0.5, max(s * 0.5, s * 0.452), 0.0065, 0.5, 0.002, nur='hoch')
                for i in range(12):
                    with b.bei(s * 0.475, 0.0062, -0.458 + i * 0.0833):
                        niete(b, 0.0105, 0.6)


@S.modell(kachel=288, aus=0.012, ao=0.06, offen=0.55)
def rad(b):
    """Rad des Wagens mit Weisswand, Chromkappe und Radlauf: Die Achse liegt im Ursprung und schaut nach +z, Halbmesser 0.3, das Blech dahinter bei z = 0."""
    with vorne(b):
        b.mit('gummi')
        b.dreh([(0.3, 0.004, 's'), Wechsel(art='wand'), (0.302, 0.1, 'v'), Wechsel(art='flach'), (0.286, 0.128, 'g'), (0.248, 0.136, 'g'), Wechsel('lack', farbe=VANILLE, rau=0.35, abrieb=0.1), (0.2, 0.132, 's'), Wechsel('gummi'), (0.186, 0.122, 's'),
                Wechsel('lack', farbe=VANILLE, rau=0.2, abrieb=0.2), (0.178, 0.114, 'g'), (0.118, 0.1, 's'), Wechsel(*CHROM[:1], **CHROM[1]), (0.112, 0.112, 'g'), Grob(2), (0.076, 0.136, 'g'), (0.03, 0.148, 'g'), (0, 0.15)], 26)
        if b.hoch:
            b.mit('gummi')
            for i in range(40):      # Profil
                with b.lage():
                    b.drehY(i / 40 * TAU).schieb(0, 0, 0.301)
                    b.kasten(-0.008, 0.02, -0.004, 0.008, 0.092, 0.005, 0.002, nur='hoch')
            b.mit('farbe', farbe=0x2a2422, rau=0.8)
            for i in range(8):
                w = i / 8 * TAU
                with b.bei(math.cos(w) * 0.148, 0.103, math.sin(w) * 0.148):
                    b.dreh([(0, 0), (0.0125, 0, 's'), (0.0125, 0.006, 's'), (0, 0.006)], 20, nur='hoch')
    b.mit('lack', farbe=0xd2cabb, rau=0.24, abrieb=0.25)      # der Radlauf: heller Lack, denn Chrom spiegelt dort nur die Nacht
    w = np.linspace(-0.12, math.pi + 0.12, 15)
    b.flaeche(lambda u, v: np.stack([np.cos(-0.12 + (math.pi + 0.24) * u) * (0.41 - 0.055 * v), np.sin(-0.12 + (math.pi + 0.24) * u) * (0.41 - 0.055 * v), 0.034 * np.sin(np.clip(v * 1.5, 0, 1) * P2) + 0.012 * v], -1), len(w) - 1, 3, fein=(120, 16))


@S.modell(kachel=256, aus=0.01, ao=0.06, offen=0.35)
def feuerschale(b):
    """Gusseiserne Schale für die Glut, Halbmesser 0.29, 0.055 hoch. In die Mitte gehört «glut»."""
    b.mit('gusseisen')
    b.dreh([(0.19, 0.0, 's'), (0.262, 0.026, 'g'), (0.284, 0.05, 'v'), (0.29, 0.055, 'n'), (0.272, 0.055, 's'), (0.246, 0.034, 'g'), (0.22, 0.019, 'g'), (0, 0.016)], 24)
    if b.hoch:
        for i in range(8):
            w = (i + 0.5) / 8 * TAU
            with b.bei(math.cos(w) * 0.281, 0.054, math.sin(w) * 0.281):
                niete(b, 0.006, 0.6)


@S.modell(kachel=192, aus=0.02, ao=0.02, offen=0.7)
def glut(b):
    """Das Glutbett in der Schale: Halbmesser 0.23, in der Mitte 0.04 hoch. Der Raum lässt es glühen, dunkle Kohle bleibt dabei dunkel."""
    b.mit('glutbett')
    p = lambda u, v: 0.017 + 0.021 * (1 - v ** 2)
    b.flaeche(lambda u, v: np.stack([np.cos(u * TAU) * v * 0.235, p(u, v) + 0.006 * np.sin(u * TAU * 5 + v * 9) * np.sin(v * 11) * (1 - v), -np.sin(u * TAU) * v * 0.235], -1), 16, [0.02, 0.45, 1], fein=(120, 40), zu_u=True, eben=((1, 0, 0), (0, 0, -1)), wende=True)
    b.dreh([(0.0048, 0.0385), (0, 0.0385)], 16, wichtig=0.3)


@S.modell(kachel=208, aus=0.008, ao=0.05, offen=0.12)
def galgen(b):
    """Der Galgen des Schwenkrosts: Er steht mit dem Fuss im Ursprung, 1.06 hoch, der Haken hängt bei (0.38, 0.96)."""
    b.mit('gusseisen')
    b.dreh([(0.046, 0, 's'), (0.046, 0.008, 'g'), (0.024, 0.018, 'g'), (0.017, 0.034, 's')], 10)
    b.rohr([(0, 0.03, 0), (0, 0.9, 0), (0.022, 1.005, 0), (0.08, 1.04, 0), (0.4, 1.04, 0), (0.437, 1.03, 0), (0.44, 0.995, 0), (0.414, 0.99, 0)], [0.0165, 0.0165, 0.016, 0.0155, 0.0135, 0.011, 0.009, 0.006], 8, zu='ende')
    b.rohr(bogen([(0.0, 0.7, 0), (0.028, 0.79, 0), (0.1, 0.86, 0), (0.19, 0.92, 0), (0.225, 0.99, 0), (0.22, 1.032, 0)], 6), 0.0095, 5, zu='keins')      # die Strebe, geschmiedet
    b.rohr(bogen([(0.1, 0.862, 0), (0.135, 0.835, 0), (0.125, 0.79, 0), (0.085, 0.795, 0), (0.088, 0.823, 0)], 6), [0.0085, 0.008, 0.0075, 0.007, 0.006, 0.005, 0.0045], 5, zu='ende')
    b.mit('messing', **MESSING)
    b.dreh([(0.0165, 0.69, 's'), (0.024, 0.701, 'g'), (0.0165, 0.712, 's')], 8, wichtig=0.6)
    with b.bei(0.38, 0, 0):      # der Haken
        b.mit('gusseisen')
        b.dreh([(0.018, 1.022, 's'), (0.022, 1.038, 'g'), (0.016, 1.058, 's'), ('zu', 1.058)], 8, wichtig=0.6)
        b.rohr(bogen([(0, 1.03, 0), (0, 0.995, 0), (0.018, 0.965, 0), (0, 0.946, 0), (-0.02, 0.96, 0), (-0.017, 0.98, 0)], 7), 0.0058, 5, zu='ende')


@S.modell(kachel=400, aus=0.009, ao=0.05)
def kasse(b):
    """Die alte Registrierkasse: 0.3 breit, 0.3 tief, 0.31 hoch, die Tasten schauen nach +z. Sie rundet selbst auf."""
    b.mit('gummi')
    b.zug([('zu', 0), (0, 0, 's'), (0, 0.012, 's')], Rechteck(0.138, 0.138), wichtig=0.2)
    b.mit('lack', farbe=0xeeddb6, rau=0.2, abrieb=0.25)
    b.zug([('zu', 0.01), Wechsel(wichtig=0.1), (0, 0.01, 's'), Wechsel(wichtig=1), (0, 0.078, 'v'), (-0.008, 0.086, 'n'), ('zu', 0.086)], Rechteck(0.15, 0.15, 0.018, 2))      # Schublade
    seitlich(b, 0.006, -0.139, 0.139, [(0.139, 0.084), (0.139, 0.104), (-0.018, 0.196), (-0.138, 0.196), (-0.138, 0.084)], 0.012, 2)
    b.zug([(0, 0.19, 's'), (0, 0.276, 'v'), (-0.012, 0.288, 'n'), ('zu', 0.288)], Rechteck(0.112, 0.042, 0.018, 2, 0, -0.088))      # Anzeige
    b.mit('messing', **MESSING)
    platte(b, -0.092, 0.212, 0.092, 0.268, -0.0465, 0.005, 0.002, 0.008, 1)
    if b.hoch:
        b.mit('farbe', farbe=0x0f2018, rau=0.12)
        platte(b, -0.085, 0.2185, 0.085, 0.2615, -0.0425, 0.0025, 0.001, 0.004, nur='hoch')
        wort(b, 0xa8f5b6, '12.00', 0.02, 0.24, -0.0398, 0.028)
        b.mit('messing', **MESSING)
        b.zug([(0.0006, 0.076, 's'), (0.003, 0.079, 'g'), (0.0006, 0.082, 's')], Rechteck(0.15, 0.15, 0.018, 10), nur='hoch')
        platte(b, -0.128, 0.02, 0.128, 0.068, 0.1495, 0.004, 0.002, 0.008, nur='hoch')
        b.mit('lack', farbe=PETROL, rau=0.18, abrieb=0.1)
        platte(b, -0.123, 0.025, 0.123, 0.063, 0.151, 0.0042, 0.001, 0.005, nur='hoch')
        b.mit('messing', rau=0.15, alt=0.1)
        with b.bei(-0.03, 0.044, 0.155):
            schrift(b, 'ZUM HEISSEN ROST', 0.017, 0.0008, breit=0.16)
        with b.bei(0.093, 0.044, 0.1552):
            with b.lage():
                b.drehX(P2)
                b.dreh([(0, 0), (0.011, 0, 's'), (0.011, 0.002, 'g'), (0.006, 0.0035, 'g'), (0, 0.0035)], 40, nur='hoch')
            feld(b, 0x1a1210, -0.0012, -0.006, 0.0012, 0.006, 0.0034)
        with b.lage():      # hinten sieht der Gast, was er schuldet
            b.drehY(math.pi)
            for y0, y1, z, f, text, hoch in ((0.207, 0.264, 0.13, 0x0f2018, '12.00', 0.028), (0.108, 0.174, 0.138, PETROL, 'MERCI', 0.03)):
                b.mit('messing', **MESSING)
                platte(b, -0.088, y0, 0.088, y1, z - 0.0005, 0.003, 0.0012, 0.008, nur='hoch')
                b.mit('farbe', farbe=f, rau=0.14)
                platte(b, -0.082, y0 + 0.006, 0.082, y1 - 0.006, z + 0.0018, 0.0014, 0.0006, 0.004, nur='hoch')
                wort(b, 0xa8f5b6 if f == 0x0f2018 else 0xf3dca0, text, 0, (y0 + y1) / 2, z + 0.0034, hoch)
        with b.lage():      # die Tasten auf der Schräge
            b.schieb(0, 0.104, 0.139).drehX(math.atan2(0.092, 0.157))
            for i in range(4):
                for j in range(7):
                    f = ROT if j == 6 else (PETROL if j == 0 else 0xfbf4e2)
                    with b.bei(-0.111 + j * 0.037, -0.001, -0.028 - i * 0.036):
                        b.mit('messing', **MESSING)
                        b.dreh([(0.0145, 0, 's'), (0.0145, 0.0035, 'g'), (0.0125, 0.005, 's')], 32, nur='hoch')
                        b.mit('kunststoff', farbe=f, rau=0.25)
                        b.dreh([(0.0125, 0.003, 's'), (0.0125, 0.0065, 'g'), (0.0105, 0.0085, 'g'), (0, 0.0078)], 32, nur='hoch')
                        if 0 < j < 6:
                            with b.lage():
                                b.schieb(0, 0.0083, 0).drehX(-P2)
                                b.mit('farbe', farbe=0x2a211d, rau=0.5)
                                schrift(b, str((i * 5 + j) % 10), 0.0105, 0.0004)
    # die Kurbel
    mit(b, CHROM)
    b.rohr([(0.13, 0.135, -0.03), (0.172, 0.135, -0.03), (0.177, 0.137, -0.027), (0.177, 0.196, 0.022)], [0.0085, 0.0085, 0.0075, 0.0065], 6, zu='keins')
    b.mit('kunststoff', farbe=0xb3262d, rau=0.2)
    with b.bei(0.177, 0.206, 0.03):
        b.kugel(0.0165, 8, 5)


@S.modell(kachel=256, aus=0.004, ao=0.03, offen=0.12)
def pommesschalen(b):
    """Vier Kartonschalen ineinander: 0.19 × 0.14, 0.115 hoch."""
    b.mit('druckpapier')
    for i, (dx, dz, w) in enumerate(((0, 0, 0), (0.003, -0.002, 0.05), (-0.003, 0.002, -0.06), (0.002, 0.001, 0.03))):
        with b.lage():
            b.schieb(dx, i * 0.0235, dz).drehY(w)
            u = Rechteck(0.062, 0.04, 0.008, 1)
            if i < 3:      # von den unteren sieht man nur den Rand
                b.zug([(0.012, 0.018) if i else (0, 0), (0.0275, 0.0445, 's'), (0.0262, 0.0452, 's'), (0.016, 0.028)], u, wichtig=0.8)
            else:
                b.zug([(0.012, 0.018), (0.0275, 0.0445, 's'), (0.0262, 0.0452, 's'), (0.001, 0.002, 's'), ('zu', 0.002)], u, wichtig=1.2)


def _wurst(b, l=0.12, r=0.0225, krumm=0.012, seg=7):
    """Eine rohe Bratwurst entlang x, um den Ursprung."""
    b.mit('schale', farbe=0xe39a7c, zweite=0xc77258, rau=0.34, beulen=0.0008)
    b.rohr([(-l, krumm * 0.4, 0), (-l * 0.88, krumm * 0.2, 0), (-l * 0.4, -krumm * 0.5, 0), (l * 0.4, -krumm * 0.5, 0), (l * 0.88, krumm * 0.2, 0), (l, krumm * 0.4, 0)], [r * 0.34, r * 0.82, r, r, r * 0.82, r * 0.34], seg)
    if b.hoch:
        b.mit('farbe', farbe=0xb0604a, rau=0.5)
        for s in (-1, 1):
            b.rohr([(s * l, krumm * 0.4, 0), (s * (l + 0.008), krumm * 0.5, 0.001)], [r * 0.3, r * 0.16], 10, nur='hoch')


@S.modell(kachel=400, aus=0.016, ao=0.05, offen=0.4)
def kuehlbox(b):
    """Die blaue Kühlbox: 0.6 × 0.4, 0.13 hoch, darin Würste auf Eis."""
    b.mit('kunststoff', farbe=0x2a6496, rau=0.24)
    u = Rechteck(0.3, 0.2, 0.045, 2)
    b.zug([(-0.014, 0, 's'), Wechsel(art='wand'), (-0.002, 0.012, 'g'), (0, 0.098, 's'), Wechsel('kunststoff', farbe=0xf2eee2, rau=0.26), (0.006, 0.102, 's'), (0.006, 0.122, 'g'), (-0.001, 0.13, 'g'), (-0.024, 0.13, 'g'), (-0.031, 0.121, 's'), (-0.036, 0.05)], u)
    if b.hoch:
        b.mit('kunststoff', farbe=0x2a6496, rau=0.24)
        for y in (0.032, 0.054, 0.076):
            b.zug([(-0.001, y - 0.006, 's'), (0.0022, y - 0.003, 'g'), (0.0022, y + 0.003, 'g'), (-0.001, y + 0.006, 's')], u)
        b.mit('farbe', farbe=0xf2eee2, rau=0.4)
        with b.bei(0, 0.055, 0.1995):
            b.kasten(-0.075, -0.026, 0, 0.075, 0.026, 0.0032, 0.001, nur='hoch')
        wort(b, 0x2a6496, 'EISKALT', 0, 0.055, 0.203, 0.024)
    # das Eis
    b.mit('farbe', farbe=0xdcecf2, rau=0.16)
    eis = lambda x, z: 0.064 + 0.007 * np.sin(x * 23 + 1) * np.sin(z * 31) + 0.004 * np.sin(x * 61 + z * 17)
    b.flaeche(lambda u, v: np.stack([-0.262 + 0.524 * u, eis(-0.262 + 0.524 * u, 0.162 - 0.324 * v), 0.162 - 0.324 * v], -1), 6, 4, fein=(60, 40), eben=((1, 0, 0), (0, 0, -1)))
    if b.hoch:
        r = np.random.default_rng(5)
        for i in range(210):
            x, z, g = r.uniform(-0.25, 0.25), r.uniform(-0.15, 0.15), r.uniform(0.009, 0.0145)
            b.mit('farbe', farbe=[0xe4f1f6, 0xd2e5ee, 0xf3f9fb][i % 3], rau=0.3)
            with b.lage():
                b.schieb(x, float(eis(x, z)) - 0.002, z).drehY(r.uniform(0, 6)).drehX(r.uniform(-0.35, 0.35)).drehZ(r.uniform(-0.35, 0.35))
                b.kasten(-g, -g * 0.8, -g, g, g * 0.8, g, 0.0025, nur='hoch')
    for i, (x, z, w, h) in enumerate(((-0.2, 0.01, 1.62, 0), (-0.122, -0.012, 1.47, 0.004), (-0.045, 0.014, 1.6, 0), (0.034, -0.006, 1.5, 0.003), (0.112, 0.01, 1.66, 0), (0.192, -0.008, 1.52, 0.002))):
        with b.lage():
            b.schieb(x, 0.081 + h, z).drehY(w)
            _wurst(b)


def _buerli(b, r, seg=8, ringe=4):
    """Ein Bürli: rund, flach, oben kreuzweise eingeschnitten und mehlig."""
    b.mit('kruste', farbe=0xb26c2e)
    f = lambda u, v: np.stack([np.cos(u * TAU) * np.sin(v * 2.35) * r * (1 + 0.05 * np.sin(u * TAU * 3 + 1)), r * 0.62 * np.cos(v * 2.35) - r * 0.09 * np.exp(-((np.minimum(np.abs(np.cos(u * TAU)), np.abs(np.sin(u * TAU))) * np.sin(v * 2.35)) / 0.11) ** 2) * (v < 0.42), -np.sin(u * TAU) * np.sin(v * 2.35) * r], -1)
    b.flaeche(f, seg, [0.001, 0.34, 0.68, 1], fein=(96, 48), zu_u=True, wende=True)


@S.modell(kachel=448, aus=0.014, ao=0.06, offen=0.06)
def brotkorb(b):
    """Der Weidenkorb mit Tuch und Bürli: Halbmesser 0.29, der Rand 0.13 hoch."""
    n = 18
    def wand_(u, v):
        w, y = u * TAU, v * 0.118
        r = 0.205 + 0.07 * np.sin(v * P2)
        if b.hoch:
            r = r + 0.0052 * np.sin(w * 22) * np.sign(np.sin(v * math.pi * 11)) * np.abs(np.sin(v * math.pi * 11)) ** 0.5 + 0.002 * np.abs(np.sin(v * math.pi * 11))
        return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
    b.mit('holz', farbe=0xc08a48, maser='x', rau=0.5)
    b.flaeche(wand_, n, 2, fein=(528, 132), zu_u=True)
    b.dreh([(0.27, 0.11, 's'), (0.291, 0.114, 'g'), (0.293, 0.127, 'g'), (0.278, 0.134, 's')], n)
    if b.hoch:      # der Zopf am Rand
        for i in range(54):
            w = i / 54 * TAU
            with b.lage():
                b.drehY(w).schieb(0.284, 0.122, 0).drehX(0.55)
                b.mass(0.62, 1, 1.5)
                b.kugel(0.0145, 16, 8, nur='hoch')
    # das Tuch: weiss mit rotem Rand, sein Saum schaut über den Korb
    def tuch_(u, v):
        w = u * TAU
        welle = np.sin(w * 6) * 0.5 + np.sin(w * 4 + 1) * 0.5
        t = (1 - v)
        r = np.where(v < 0.3, 0.3 - v / 0.3 * 0.022, 0.278 - (v - 0.3) / 0.7 * 0.07) + 0.006 * welle * t
        y = np.where(v < 0.3, 0.112 + 0.032 * np.sin(v / 0.3 * P2) + 0.012 * welle * (1 - v / 0.3), 0.144 - (v - 0.3) / 0.7 * 0.062)
        return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
    b.mit('tuch', farbe=0xf8f0df, faden=420)
    b.flaeche(tuch_, n * 2 if b.hoch else n, [0, 0.3, 1], fein=(180, 40), zu_u=True)
    b.dreh([(0.212, 0.083), (0, 0.075)], n)
    if b.hoch:
        for v, d in ((0.05, 0.0032), (0.13, 0.0014)):
            u = np.linspace(0, 1, 181)
            p = tuch_(u, np.full(181, v))
            b.mit('tuch', farbe=0xc22a2a, faden=420)
            b.rohr([tuple(q) for q in p], d, 8, nur='hoch')
    r = np.random.default_rng(8)
    for i, (x, z, y, g) in enumerate(((0.0, 0.0, 0.142, 0.082), (0.135, 0.03, 0.118, 0.08), (0.05, 0.135, 0.116, 0.078), (-0.085, 0.112, 0.12, 0.08), (-0.14, -0.012, 0.117, 0.079), (-0.068, -0.13, 0.118, 0.08), (0.076, -0.116, 0.121, 0.081))):
        with b.lage():
            b.schieb(x, y, z).drehY(r.uniform(0, 6)).drehZ(r.uniform(-0.18, 0.18))
            _buerli(b, g)


@S.modell(kachel=320, aus=0.006, offen=0.5)
def preistafel(b):
    """Schiefertafel in lackiertem Rahmen: 0.62 × 0.6, unten bei y = 0. «Senf gratis» hat ein Gast dazugeschrieben, niemand wischt es weg."""
    b.mit('lack', **LACK)
    with vorne(b, 0.3):
        b.zug([(0, 0, 's'), (0, 0.018, 'v'), (-0.007, 0.026, 'n'), (-0.03, 0.026, 's'), Wechsel('farbe', farbe=TAFEL, rau=0.75), (-0.036, 0.015, 's'), ('zu', 0.015)], Rechteck(0.31, 0.3, 0.035, 2))
        if b.hoch:
            b.mit('messing', **MESSING)
            for x in (-0.292, 0.292):
                for z in (-0.282, 0.282):
                    with b.bei(x, 0.0258, z):
                        schraube(b, 0.0065, x + z)
    if b.hoch:
        for text, x, y, h, br in (('WURST', -0.085, 0.475, 0.07, None), ('12', 0.195, 0.475, 0.07, None), ('POMMES', -0.07, 0.36, 0.066, 0.3), ('8', 0.195, 0.36, 0.066, None), ('SENF GRATIS', 0, 0.225, 0.045, 0.44)):
            wort(b, KREIDE, text, x, y, 0.0152, h, br, 0.0005, 0.9)
        strich(b, KREIDE, [(-0.23, 0.29), (-0.08, 0.284), (0.09, 0.291), (0.235, 0.286)], 0.0026, 0.0152)
        # eine Wurst mit Gesicht, in Kreide
        w = bogen([(-0.13, 0.13), (-0.07, 0.098), (0.05, 0.092), (0.13, 0.128), (0.12, 0.163), (0.05, 0.136), (-0.05, 0.138), (-0.12, 0.167), (-0.13, 0.13)], 40)
        strich(b, 0xe9a08a, [q[:2] for q in w], 0.0032, 0.0152)
        for x in (-0.03, 0.008):
            strich(b, KREIDE, [(x, 0.118), (x, 0.124)], 0.004, 0.0152)
        strich(b, KREIDE, [(-0.03, 0.108), (-0.011, 0.103), (0.008, 0.109)], 0.0022, 0.0152)


# ============================================================ Tuch und Papier ============================================================
@S.modell(kachel=320, aus=0.008, ao=0.06, offen=0.7)
def markise(b):
    """Ein Stück Markise aus vier Bahnen: 1.2 breit, liegt flach von z = 0 (Wand) bis z = 1, dazwischen hängt es etwas durch. Von beiden Seiten zu sehen. Der Raum neigt es und zieht es auf seine Länge."""
    for i in range(4):
        x0 = -0.6 + i * 0.3
        b.mit('tuch', faden=300, rau=0.8, **(dict(farbe=HELL, farbton=1) if i % 2 == 0 else dict(farbe=0xf8ecd2)))
        for unten in (False, True):
            h = -0.0025 if unten else 0.0
            b.flaeche(lambda u, v: np.stack([x0 + 0.3 * u, h - 0.03 * np.sin(v * math.pi) - 0.007 * np.sin(u * math.pi) * (1 if b.hoch else 0), v * 1.0], -1), 1, 3, fein=(24, 48), wende=not unten, wichtig=0.6 if unten else 1.0)
        if b.hoch and i:
            b.mit('tuch', faden=300, farbe=0xe9d9b8)
            b.rohr([(x0, 0.0005 - 0.03 * math.sin(t * math.pi), t) for t in np.linspace(0, 1, 13)], 0.0022, 8, nur='hoch')


@S.modell(kachel=288, aus=0.008, ao=0.04, offen=0.7)
def volant(b):
    """Der Saum einer Markise: 0.6 breit, vier runde Bogen, oben bei y = 0, unten bei −0.15. Von beiden Seiten zu sehen, schaut nach +z."""
    us = [0.5 - 0.5 * math.cos(i / 7 * math.pi) for i in range(8)]      # an den Enden dichter: So bleibt der Bogen mit wenigen Ecken rund
    for i in range(4):
        x0, farbig = -0.3 + i * 0.15, i % 2 == 0
        tief = lambda u: 0.066 + 0.084 * np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1))
        for hinten in (False, True):
            b.mit('tuch', faden=420, rau=0.8, **(dict(farbe=HELL, farbton=1) if farbig else dict(farbe=0xf8ecd2)))
            z = -0.0025 if hinten else 0.0
            b.flaeche(lambda u, v: np.stack([x0 + 0.15 * u, -v * tief(u), z + 0.016 * np.sin(v * 2.4) + (0.006 * np.sin(u * math.pi) * v if b.hoch else 0)], -1), us, 1, fein=(48, 40), wende=not hinten, wichtig=0.7 if hinten else 1.0)
        if b.hoch:      # Paspel am Bogen, Naht oben
            b.mit('tuch', faden=420, farbe=0xf8ecd2 if farbig else 0xc9342c)
            u = np.linspace(0.004, 0.996, 40)
            b.rohr([(x0 + 0.15 * a, -float(tief(a)) * 0.965 + 0.002, 0.016 * math.sin(2.35) + 0.0055 * math.sin(a * math.pi)) for a in u], 0.0034, 8, nur='hoch')
    if b.hoch:
        b.mit('tuch', faden=420, farbe=0xf8ecd2)
        b.rohr([(-0.3, -0.004, 0.001), (0.3, -0.004, 0.001)], 0.0045, 10, nur='hoch')


@S.modell(kachel=112, aus=0.005, offen=0.7)
def wimpel(b):
    """Ein Papierwimpel: 0.2 breit, die Spitze bei y = −0.28, oben um die Schnur gefalzt. Von beiden Seiten zu sehen."""
    b.mit('papier', farbe=HELL, farbton=1, rau=0.6)
    for hinten in (False, True):
        f = lambda u, v: np.stack([(u - 0.5) * 0.2 * (1 - v * 0.97), -0.28 * v, (-0.0015 if hinten else 0) + 0.014 * np.sin(v * 2.6) * (1 - 0.3 * u)], -1)
        b.flaeche(f, 1, [0, 0.4, 1], fein=(16, 40), wende=not hinten)
    if b.hoch:
        for z, k in ((0.0012, 1), (-0.0027, -1)):
            b.kasten(-0.1, -0.024, min(z, z + 0.0016 * k), 0.1, 0.0, max(z, z + 0.0016 * k), 0.0006, nur='hoch')


# ============================================================ der Festplatz ============================================================
@S.modell(kachel=544, aus=0.016, ao=0.08, offen=0.35)
def stehtisch(b):
    """Stehtisch: Fuss und Säule aus Chrom, die Platte 0.74 im Durchmesser bei y = 0.9, darüber ein kariertes Tuch, dessen vier Zipfel tiefer hängen."""
    mit(b, ('stahl', dict(rau=0.2, alt=0.4)))
    b.dreh([(0.27, 0, 's'), (0.272, 0.01, 'g'), (0.25, 0.021, 'g'), (0.09, 0.032, 'g'), Grob(2), (0.048, 0.044, 'g'), (0.036, 0.075, 's'), (0.036, 0.83)], 20)
    R, Y = 0.352, 0.9
    b.mit('rundkaro', oben=Y)
    b.dreh([(R, Y, 's'), Wechsel(wichtig=1.25), (0, Y)], 32)

    def fall(u, v):
        w = u * TAU
        ecke = np.abs(np.sin(2 * w)) ** 2.2
        t = np.clip((v - 0.2) / 0.8, 0, 1)
        lang = 0.165 + 0.105 * ecke
        falte = ecke * 0.3 + 0.09 * np.cos(w * 8) * (1 - ecke) - 0.13 * np.abs(np.sin(2 * w)) ** 0.7 * (1 - ecke) + 0.05
        bogen_ = np.clip(v / 0.2, 0, 1) * P2
        r = R + 0.018 * np.sin(bogen_) + t * lang * falte
        y = Y - 0.018 * (1 - np.cos(bogen_)) - t * lang
        return np.stack([np.cos(w) * r, y, -np.sin(w) * r], -1)
    b.flaeche(fall, 32, [0, 0.1, 0.2, 0.6, 1], fein=(384, 60), zu_u=True, wende=True)
    if b.hoch:      # der Saum
        b.mit('tuch', farbe=0xfaf2e2, faden=500)
        b.rohr([tuple(fall(np.array(u), np.array(0.985)) + 0.0006) for u in np.linspace(0, 1, 193)], 0.0022, 6, nur='hoch')


@S.modell(kachel=224, aus=0.005, ao=0.04)
def tischlaterne(b):
    """Windlicht aus Messing: 0.16 hoch, mit Henkel. Glas und Flamme (Halbmesser 0.03, y von 0.018 bis 0.095) gehören dem Raum."""
    b.mit('messing', **MESSING)
    b.dreh([(0.048, 0, 's'), (0.05, 0.006, 'g'), (0.044, 0.012, 'g'), (0.038, 0.018, 's'), ('zu', 0.018)], 12)
    for i in range(4):
        w = (i + 0.5) / 4 * TAU
        x, z = math.cos(w) * 0.037, math.sin(w) * 0.037
        b.rohr([(x, 0.014, z), (x, 0.1, z)], 0.0034, 4, zu='keins', wichtig=0.6)
    b.dreh([(0.033, 0.0965, 's'), (0.047, 0.0965, 's'), (0.048, 0.103, 'g'), (0.032, 0.116, 'g'), (0.0165, 0.122, 's'), (0.0165, 0.132, 's'), (0.02, 0.135, 'g'), (0.009, 0.144, 'g'), (0, 0.146)], 12)
    b.rohr([(math.cos(w) * 0.043, 0.112 + math.sin(w) * 0.05, 0) for w in np.linspace(0, math.pi, 8)], 0.0028, 4, zu='keins')
    if b.hoch:
        for i in range(8):      # Löcher für die warme Luft
            w = i / 8 * TAU
            with b.lage():
                b.drehY(w).schieb(0, 0.1115, 0.0385).drehX(0.95)
                b.mit('farbe', farbe=0x2a1a0c, rau=0.9)
                b.dreh([(0, 0), (0.0038, 0, 's'), (0.0038, 0.001, 's'), (0, 0.001)], 16, nur='hoch')


@S.modell(kachel=256, aus=0.008, ao=0.05)
def mast(b):
    """Der Lampenmast aus Messing: 3.3 hoch, die Kugel (Halbmesser 0.17) sitzt bei y = 3.46 in der Fassung, darüber eine Spitze."""
    b.mit('messing', rau=0.2, alt=0.45)
    b.dreh([(0.155, 0, 's'), (0.155, 0.028, 'v'), (0.146, 0.038, 'n'), (0.112, 0.048, 'g'), (0.074, 0.09, 'g'), (0.058, 0.15, 's'), (0.07, 0.172, 'g'), (0.052, 0.194, 's')], 12)
    b.rohr([(0, 0.19, 0), (0, 1.68, 0), (0, 3.2, 0)], [0.048, 0.04, 0.034], 9, zu='keins', eckig=True)
    b.dreh([(0.038, 1.63, 's'), (0.057, 1.645, 'g'), (0.057, 1.67, 'g'), (0.038, 1.685, 's')], 10, wichtig=0.7)
    b.dreh([(0.034, 3.185, 's'), (0.052, 3.2, 'g'), (0.038, 3.23, 'g'), (0.082, 3.275, 'g'), (0.094, 3.31, 's'), (0.08, 3.316, 's')], 12)
    b.dreh([(0.056, 3.612, 's'), (0.062, 3.622, 'g'), (0.016, 3.662, 's'), (0.027, 3.69, 'g'), (0.012, 3.72, 'g'), (0, 3.77)], 9, wichtig=0.8)


@S.modell(kachel=320, aus=0.008, ao=0.06, offen=0.3)
def blumenkasten(b):
    """Blumenkasten am Rand des Platzes: 1.46 × 0.48, 0.42 hoch, die Erde bei y = 0.375. Vorne und hinten gleich."""
    b.mit('lack', farbe=0x0f5f59, rau=0.3, abrieb=0.35)
    b.zug([(-0.03, 0, 's'), Wechsel(art='wand'), (-0.03, 0.05, 's'), Wechsel(wichtig=0.5), (-0.012, 0.05, 's'), Wechsel(wichtig=1), (-0.012, 0.352, 's'), Wechsel('lack', farbe=VANILLE, rau=0.3, abrieb=0.4), (0, 0.356, 's'), (0, 0.412, 'v'), (-0.008, 0.42, 'n'), (-0.036, 0.42, 's'), (-0.036, 0.376, 's'), Wechsel('schwammig', farbe=0x4a3222, poren=90), ('zu', 0.376)], Rechteck(0.73, 0.24, 0.02, 1))
    if b.hoch:
        for s in (-1, 1):
            with b.lage():
                b.mass(1, 1, s) if s < 0 else None
                for i in range(3):
                    x = -0.46 + i * 0.46
                    b.mit('messing', **MESSING)
                    with vorne(b, 0.2, 0.2275, x):
                        b.zug([(0, 0, 's'), (-0.003, 0.0045, 'g'), (-0.009, 0.0045, 'g'), (-0.012, 0, 's')], Rechteck(0.205, 0.115, 0.03, 8), nur='hoch')
                    for j in range(6):      # eine Blume aus Messing
                        w = j / 6 * TAU
                        with b.lage():
                            b.schieb(x + math.cos(w) * 0.034, 0.2 + math.sin(w) * 0.034, 0.228).drehZ(w).mass(1.5, 0.85, 0.3)
                            b.kugel(0.017, 20, 8, nur='hoch')
                    with b.lage():
                        b.schieb(x, 0.2, 0.23).mass(1, 1, 0.5)
                        b.kugel(0.013, 20, 8, nur='hoch')
                    strich(b, 0xd9a84a, [q[:2] for q in bogen([(x - 0.17, 0.16), (x - 0.12, 0.225), (x - 0.075, 0.19), (x - 0.095, 0.165)], 16)], 0.0042, 0.2275)
                    strich(b, 0xd9a84a, [q[:2] for q in bogen([(x + 0.17, 0.16), (x + 0.12, 0.225), (x + 0.075, 0.19), (x + 0.095, 0.165)], 16)], 0.0042, 0.2275)


@S.modell(kachel=288, aus=0.01, ao=0.06, offen=0.15)
def fass(b):
    """Holzfass mit vier Eisenreifen: 0.8 hoch, Halbmesser 0.3. Darauf kann man sein Bier abstellen."""
    bauch = lambda y: 0.246 + 0.056 * math.sin(max(0.0, min(1.0, y / 0.8)) * math.pi)
    reifen = ((0.03, 0.075), (0.2, 0.24), (0.56, 0.6), (0.725, 0.77))
    b.mit('holz', farbe=0x9a6236, maser='y', rau=0.42)
    holz, eisen = Wechsel('holz', farbe=0x9a6236, maser='y', rau=0.42), Wechsel('gusseisen', rau=0.42, blank=0.7)
    p = [(bauch(0), 0, 's')]
    for a, c in reifen:
        if b.hoch:
            p += [(bauch(a), a, 's'), eisen, (bauch(a) + 0.0045, a + 0.002, 'g'), (bauch(c) + 0.0045, c - 0.002, 'g'), (bauch(c), c, 's'), holz]
        else:
            p += [((bauch(a) + bauch(c)) / 2 + 0.003, (a + c) / 2, 'g')]
    p += [(bauch(0.8), 0.8, 's'), (bauch(0.8) - 0.02, 0.8, 's'), (bauch(0.8) - 0.026, 0.772, 's'), Wechsel('holz', farbe=0x9a6236, maser='x', rau=0.45), (0, 0.772)]
    b.dreh(p, 16)
    if b.hoch:      # Fugen zwischen den Dauben
        b.mit('farbe', farbe=0x3a2212, rau=0.9)
        for i in range(16):
            w = (i + 0.5) / 16 * TAU
            b.rohr([(math.cos(w) * (bauch(y) * math.cos(math.pi / 16) + 0.0002), y, math.sin(w) * (bauch(y) * math.cos(math.pi / 16) + 0.0002)) for y in np.linspace(0.004, 0.796, 24)], 0.0016, 8, nur='hoch')
        for i in range(5):
            x = -0.17 + i * 0.085
            l = math.sqrt(max(0.0, 0.213 ** 2 - x * x))
            b.kasten(x - 0.0014, 0.7712, -l, x + 0.0014, 0.773, l, 0, nur='hoch')


@S.modell(kachel=128, aus=0.006)
def ballon(b):
    """Ein Ballon: Der Knoten liegt im Ursprung, 0.42 hoch, Halbmesser 0.165."""
    b.mit('kunststoff', farbe=HELL, farbton=1, rau=0.16)
    b.dreh([(0.017, -0.014, 's'), (0.007, 0.002, 'g'), (0.034, 0.024, 'g'), (0.1, 0.086, 'g'), (0.146, 0.158, 'g'), (0.165, 0.243, 'g'), (0.148, 0.328, 'g'), (0.093, 0.39, 'g'), (0, 0.415)], 13)


GIEBEL = kurve([0, 0.2, 0.4, 0.54, 0.64, 0.86, 1.12, 1.36, 1.52, 1.66], [0.86, 0.835, 0.755, 0.64, 0.575, 0.5, 0.455, 0.435, 0.4, 0.29])      # die geschweifte Oberkante: halbe Breite → Höhe. Dieselben Zahlen stehen in raum/chilbi.js, dort sitzen die Birnen darauf


@S.modell(kachel=608, aus=0.012, ao=0.05, offen=0.6)
def giebel(b):
    """Der geschnitzte Giebel einer Bude: 3.32 breit, in der Mitte 0.86 hoch, unten bei y = 0, schaut nach +z. Rand in Vanille, das Feld färbt der Raum, darauf Ranken aus Gold."""
    xs = np.array([-1.66, -1.52, -1.24, -0.86, -0.64, -0.54, -0.4, -0.2, 0, 0.2, 0.4, 0.54, 0.64, 0.86, 1.24, 1.52, 1.66])
    us = (xs / 3.32 + 0.5).tolist()
    oben = lambda x: GIEBEL(np.abs(x))
    b.mit('lack', farbe=VANILLE, rau=0.28, abrieb=0.25)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 3.32, v * oben((u - 0.5) * 3.32), 0.02 + 0 * u], -1), us, 1, fein=(332, 40))
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 3.32, oben((u - 0.5) * 3.32), 0.02 - 0.05 * v], -1), us, 1, fein=(332, 6), wichtig=0.5)
    feld_ = lambda x: oben(x) - 0.085 - 0.02 * np.abs(x) ** 3
    xi = [q for q in xs if abs(q) < 1.53]
    b.mit('lack', **{**LACK, 'rau': 0.24})
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 3.04, 0.055 + v * (feld_((u - 0.5) * 3.04) - 0.055), 0.026 + 0 * u], -1), [q / 3.04 + 0.5 for q in xi], 1, fein=(304, 40))
    if not b.hoch:
        return
    gold = lambda: b.mit('messing', rau=0.2, alt=0.4)
    gold()
    x = np.linspace(-1.52, 1.52, 240)
    rund = [(float(q), float(feld_(q)), 0.026) for q in x]
    b.rohr(rund, 0.0085, 10, nur='hoch')
    b.rohr([rund[0], (-1.52, 0.055, 0.026), (1.52, 0.055, 0.026), rund[-1]], 0.0085, 10, eckig=True, nur='hoch')
    b.mit('lack', farbe=ROT, rau=0.25, abrieb=0.2)
    b.rohr([(float(q), float(oben(q)) - 0.02, 0.02) for q in np.linspace(-1.64, 1.64, 240)], 0.009, 10, nur='hoch')
    for s in (-1, 1):      # Ranken: ein Stiel, der sich zweimal einrollt, mit Blättern
        gold()
        stiel = bogen([(0.2, 0.34), (0.36, 0.2), (0.62, 0.17), (0.86, 0.28), (1.0, 0.33), (1.13, 0.27), (1.09, 0.18), (1.0, 0.2), (1.03, 0.25)], 90)
        b.rohr([(s * p[0], p[1], 0.027) for p in stiel], [0.013 - 0.007 * t for t in np.linspace(0, 1, 91)], 12, nur='hoch')
        rolle = bogen([(0.4, 0.19), (0.52, 0.33), (0.46, 0.44), (0.35, 0.42), (0.34, 0.33), (0.41, 0.32), (0.42, 0.37)], 60)
        b.rohr([(s * p[0], p[1], 0.027) for p in rolle], [0.011 - 0.006 * t for t in np.linspace(0, 1, 61)], 12, nur='hoch')
        aussen = bogen([(1.0, 0.31), (1.18, 0.33), (1.34, 0.28), (1.4, 0.19), (1.33, 0.14), (1.27, 0.18), (1.31, 0.21)], 50)
        b.rohr([(s * p[0], p[1], 0.027) for p in aussen], [0.01 - 0.0055 * t for t in np.linspace(0, 1, 51)], 12, nur='hoch')
        for px, py, w, g in ((0.56, 0.235, 1.1, 0.05), (0.7, 0.245, 1.9, 0.045), (0.75, 0.15, -0.9, 0.045), (0.9, 0.23, -1.2, 0.04), (0.3, 0.2, -2.2, 0.045), (0.55, 0.42, 0.7, 0.04), (0.3, 0.44, 2.4, 0.035), (1.2, 0.27, -1.1, 0.036), (1.3, 0.335, 0.9, 0.03), (0.47, 0.13, -1.8, 0.04)):
            with b.lage():
                b.mass(s, 1, 1).schieb(px, py, 0.027).drehZ(w).schieb(g * 0.8, 0, 0).mass(1, 0.42, 0.2)
                b.kugel(g, 24, 10, nur='hoch')
    # in der Mitte eine Muschel, darüber ein Stern
    for i in range(9):
        w = math.pi * (0.1 + 0.8 * i / 8)
        with b.lage():
            b.schieb(0, 0.24, 0.028).drehZ(w).schieb(0.13, 0, 0).mass(1, 0.23, 0.14)
            b.kugel(0.125, 24, 10, nur='hoch')
    with b.lage():
        b.schieb(0, 0.235, 0.03).mass(1, 1, 0.45)
        b.kugel(0.05, 28, 12, nur='hoch')
    b.mit('lack', farbe=VANILLE, rau=0.25, abrieb=0.2)
    zack = [(math.cos(P2 + i * math.pi / 5) * (0.075 if i % 2 == 0 else 0.033), 0.61 + math.sin(P2 + i * math.pi / 5) * (0.075 if i % 2 == 0 else 0.033)) for i in range(10)]
    with vorne(b, 0, 0.026):
        b.zug([('zu', 0), (0, 0, 's'), (-0.004, 0.006, 's'), ('zu', 0.008)], Vieleck([(p[0], -p[1]) for p in zack]), nur='hoch')


@S.modell(kachel=288, aus=0.01, offen=0.6)
def budenfront(b):
    """Ein Feld der Budentheke: 1 breit, 0.95 hoch, 0.03 dick: Lack mit Goldleisten, in der Mitte eine Raute. auf: rand 0.2, kern 0.2"""
    with vorne(b, 0.475):
        b.mit('lack', **{**LACK, 'rau': 0.24, 'abrieb': 0.4})
        b.zug([(0, 0, 's'), (0, 0.022, 'v'), (-0.008, 0.03, 'n'), ('zu', 0.03)], Rechteck(0.5, 0.475))
        if b.hoch:
            b.zug([(-0.075, 0.029, 's'), (-0.09, 0.036, 'g'), ('zu', 0.036)], Rechteck(0.5, 0.475, 0.04, 6), nur='hoch')
            b.mit('messing', rau=0.2, alt=0.4)
            for r, d in ((0.06, 0.008), (0.115, 0.005)):
                b.zug([(-r, 0.029, 's'), (-r - d * 0.5, 0.029 + d * 1.5, 'g'), (-r - d * 1.5, 0.029 + d * 1.5, 'g'), (-r - d * 2, 0.029, 's')], Rechteck(0.5, 0.475, 0.05, 8), nur='hoch')
            with b.lage():
                b.schieb(0, 0.0355, 0).drehY(P2 / 2)
                b.zug([(0, 0, 's'), (-0.006, 0.009, 'g'), (-0.016, 0.009, 'g'), (-0.022, 0, 's')], Rechteck(0.13, 0.13, 0.012, 6), nur='hoch')
                b.mit('lack', farbe=VANILLE, rau=0.25, abrieb=0.3)
            for i in range(8):
                w = i / 8 * TAU
                with b.lage():
                    b.schieb(math.cos(w) * 0.05, 0.0362, math.sin(w) * 0.05).drehY(-w).mass(1.3, 0.3, 0.62)
                    b.mit('messing', rau=0.2, alt=0.3)
                    b.kugel(0.032, 24, 10, nur='hoch')


@S.modell(kachel=320, aus=0.012, ao=0.08)
def teddy(b):
    """Der Hauptpreis: ein Teddybär, der sitzt, 0.62 hoch. Bauch und Schnauze hell, das Fell färbt der Raum."""
    fell = lambda: b.mit('pluesch', farbton=1)

    def ei(x, y, z, r, mx=1.0, my=1.0, mz=1.0, seg=8, ringe=5, dx=0.0, dz=0.0, von=-0.5, **k):
        with b.lage():
            b.schieb(x, y, z).drehZ(dz).drehX(dx).mass(mx, my, mz)
            b.kugel(r, seg, ringe, von=von, **k)
    fell()
    ei(0, 0.17, 0, 0.17, 0.95, 1.05, 0.86, 9, 4)
    ei(0, 0.435, 0.012, 0.155, 1.06, 0.96, 0.94, 11, 5)
    for s in (-1, 1):
        ei(s * 0.118, 0.555, -0.005, 0.056, 1, 1, 0.6, 7, 3)
        ei(s * 0.115, 0.05, 0.135, 0.062, 1, 0.95, 1.55, 6, 3, dx=0.05)      # Beine
        ei(s * 0.168, 0.225, 0.062, 0.048, 1, 1.75, 1, 6, 3, dx=-0.75, dz=s * 0.55)      # Arme
    b.mit('pluesch', farbe=0xf7ead0)
    ei(0, 0.4, 0.125, 0.068, 1.1, 0.8, 0.85, 8, 3)
    if b.hoch:      # Bauch, Ohren, Sohlen und Augen stecken nur im Bild
        ei(0, 0.165, 0.054, 0.114, 0.92, 1.0, 0.86, 40, 20, nur='hoch')
        for s in (-1, 1):
            ei(s * 0.118, 0.553, 0.021, 0.036, 1, 1, 0.45, 24, 10, nur='hoch')
            ei(s * 0.115, 0.052, 0.2, 0.042, 1, 1, 0.75, 24, 10, nur='hoch')
    b.mit('kunststoff', farbe=0x1a1312, rau=0.1)
    ei(0, 0.424, 0.18, 0.022, 1.25, 0.85, 0.8, 6, 3)
    if b.hoch:
        for s in (-1, 1):
            ei(s * 0.062, 0.478, 0.143, 0.017, 1, 1.15, 0.6, 24, 12, nur='hoch')
        b.mit('farbe', farbe=0x3a2420, rau=0.8)
        b.rohr([(0, 0.405, 0.183), (0, 0.386, 0.182)], 0.0026, 8, nur='hoch')
        b.rohr(bogen([(-0.032, 0.387, 0.17), (-0.015, 0.373, 0.177), (0, 0.386, 0.182), (0.015, 0.373, 0.177), (0.032, 0.387, 0.17)], 20), 0.0026, 8, nur='hoch')
    b.mit('tuch', farbe=0xc22a2a)      # die Schleife
    for s in (-1, 1):
        with b.lage():
            b.schieb(s * 0.042, 0.308, 0.142).drehZ(s * 0.12).mass(1.25, 0.75, 0.42)
            b.kugel(0.034, 6, 3)
    ei(0, 0.308, 0.15, 0.0155, seg=5, ringe=2)


@S.modell(kachel=224, aus=0.014, ao=0.06)
def zuckerwatte(b):
    """Zuckerwatte am Stiel: 0.62 hoch, die Watte färbt der Raum."""
    b.mit('papier', farbe=0xf4ead6)
    b.dreh([(0.006, 0, 's'), Wechsel(art='wand'), (0.024, 0.3, 's')], 7, wichtig=0.7)
    b.mit('pluesch', farbton=1, haar=0.004)

    def wolke(u, v):
        w, h = u * TAU, v * math.pi
        r = 1 + 0.1 * np.sin(3 * w + 1) * np.sin(h) + 0.09 * np.sin(2 * w + 4 * h) * np.sin(h) + 0.07 * np.cos(5 * w - 3 * h) * np.sin(h)
        return np.stack([np.cos(w) * np.sin(h) * 0.145 * r, 0.42 - np.cos(h) * 0.19 * r, np.sin(w) * np.sin(h) * 0.145 * r], -1)
    b.flaeche(wolke, 13, [0.001, 0.13, 0.27, 0.41, 0.55, 0.69, 0.84, 0.999], fein=(96, 64), zu_u=True, wende=True)


@S.modell(kachel=224, aus=0.01, ao=0.04, offen=0.05)
def magenbrot(b):
    """Eine gestreifte Tüte Magenbrot: 0.36 hoch, Halbmesser oben 0.1."""
    b.mit('zuckerstange', n=12, rau=0.6, falten=0.0016)
    b.dreh([(0.045, 0, 's'), Wechsel(art='wand'), (0.098, 0.25, 's'), Wechsel('papier', farbe=0xf7ecd4), (0.095, 0.251, 's'), (0.082, 0.215)], 12)
    r = np.random.default_rng(3)
    for i, (x, z, y) in enumerate(((0, 0, 0.292), (0.052, 0.022, 0.262), (-0.03, 0.052, 0.264), (-0.05, -0.028, 0.262), (0.022, -0.056, 0.264), (0.0, 0.01, 0.235))):
        with b.lage():
            b.schieb(x, y, z).drehY(r.uniform(0, 3)).drehX(r.uniform(-0.6, 0.6)).drehZ(r.uniform(-0.5, 0.5))
            b.mit('schale', farbe=0x6e3a1c, zweite=0x4a2412, rau=0.32, beulen=0.003)
            b.kasten(-0.038, -0.022, -0.026, 0.038, 0.022, 0.026, 0.008)


@S.modell(kachel=256, aus=0.008, ao=0.03, offen=0.12)
def lebkuchenherz(b):
    """Lebkuchenherz am roten Band: 0.4 breit, die Mitte im Ursprung, das Band läuft oben bei y = 0.5 zusammen. Vorne und hinten zu sehen."""
    def rand(w):
        x = 0.2 * np.sin(w) ** 3
        y = (13 * np.cos(w) - 5 * np.cos(2 * w) - 2 * np.cos(3 * w) - np.cos(4 * w)) / 17 * 0.2 + 0.012
        return x, y
    n = 22
    kuchen = dict(farbe=0x8a4a22, zweite=0x6a3416, rau=0.6, beulen=0.0012)
    for s in (1, -1):
        def seite(u, v, s=s):
            x, y = rand(u * TAU)
            return np.stack([x * v, 0.01 + (y - 0.01) * v, s * (0.014 - 0.006 * v ** 8)], -1)
        b.mit('schale', **kuchen)
        b.flaeche(seite, n, [0.02, 1], fein=(180, 40), zu_u=True, wende=s < 0, eben=((s, 0, 0), (0, 1, 0)), wichtig=1.0 if s > 0 else 0.5)
    b.flaeche(lambda u, v: np.stack([*rand(u * TAU), 0.008 - 0.016 * v], -1), n, 1, fein=(180, 6), zu_u=True, wende=False, wichtig=0.5)
    b.mit('tuch', farbe=0xc22a2a)
    for s in (-1, 1):
        b.rohr([(s * 0.1, 0.16, 0), (s * 0.07, 0.34, 0), (0, 0.5, 0)], 0.0052, 4, zu='keins', wichtig=0.5)
    if not b.hoch:
        return
    b.mit('creme', farbe=0xfdf6ea)
    for i in range(44):      # Zuckerguss: lauter Tupfen am Rand
        x, y = rand(np.array(i / 44 * TAU))
        with b.lage():
            b.schieb(float(x) * 0.885, 0.01 + (float(y) - 0.01) * 0.885, 0.013).mass(1, 1, 0.55)
            b.kugel(0.0105, 16, 8, nur='hoch')
    b.mit('creme', farbe=0xf29ab4)
    for x, y in ((-0.075, 0.105), (0.075, 0.105), (0, -0.115)):
        for j in range(5):
            w = j / 5 * TAU + 0.3
            with b.lage():
                b.schieb(x + math.cos(w) * 0.0145, y + math.sin(w) * 0.0145, 0.0135).mass(1, 1, 0.5)
                b.kugel(0.0098, 16, 8, nur='hoch')
    b.mit('creme', farbe=0xfdf6ea)
    for text, y, h in (('SCHATZ', 0.045, 0.047), ('I HA DI GÄRN', -0.022, 0.0275)):
        with b.bei(0, y, 0.0135):
            schrift(b, text, h, 0.0016, fett=0.03, breit=0.262)


@S.modell(kachel=288, aus=0.01, ao=0.06)
def saeule(b):
    """Gedrechselte Säule wie an einem Karussell: 2.4 hoch, rot und hell gestreift, Fuss und Kopf vergoldet. auf: y, rand 0.4"""
    gold = Wechsel('messing', rau=0.2, alt=0.4)
    b.mit('lack', farbe=ROT, rau=0.24, abrieb=0.3)
    b.dreh([(0.125, 0, 's'), Wechsel(art='wand'), (0.125, 0.16, 's'), gold, (0.108, 0.17, 'g'), (0.108, 0.19, 'g'), (0.082, 0.215, 's'), Wechsel('zuckerstange', n=6, dreh=5.0), (0.07, 0.24, 's'), (0.078, 0.6, 'g'), (0.07, 1.2, 'g'), (0.062, 2.12, 's'),
            gold, (0.088, 2.135, 'g'), (0.088, 2.16, 'g'), (0.066, 2.18, 'g'), (0.076, 2.25, 'g'), (0.128, 2.33, 's'), Wechsel('lack', farbe=ROT, rau=0.24, abrieb=0.3), (0.14, 2.332, 's'), (0.14, 2.4, 's'), (0, 2.4)], 12)


@S.modell(kachel=192, aus=0.006, ao=0.05, offen=0.25)
def notenstaender(b):
    """Notenständer: 0.66 hoch, die Noten schauen nach −z zum Musikanten, der Rücken des Pults zum Publikum (+z)."""
    b.mit('gusseisen')
    for i in range(3):
        w = i / 3 * TAU + P2
        b.rohr([(math.cos(w) * 0.13, 0.006, math.sin(w) * 0.13), (math.cos(w) * 0.05, 0.05, math.sin(w) * 0.05), (0, 0.075, 0)], 0.0075, 5, zu='anfang')
    b.rohr([(0, 0.05, 0), (0, 0.3, 0), (0, 0.5, 0)], [0.0125, 0.0115, 0.0085], 7, zu='keins')
    with b.lage():
        b.schieb(0, 0.46, 0.012).drehX(0.42)
        b.mit('gusseisen')
        b.kasten(-0.17, 0, -0.004, 0.17, 0.21, 0.006, 0.002, ohne='')
        b.kasten(-0.17, 0, -0.036, 0.17, 0.008, -0.004, 0.002)
        b.mit('papier', farbe=0xfaf3e2)
        b.kasten(-0.145, 0.008, -0.0075, 0.145, 0.232, -0.004, 0.0004)
        if b.hoch:
            for s in (-1, 1):
                for j in range(5):
                    for i in range(5):
                        feld(b, 0x2a2422, s * 0.075 - 0.058, 0.03 + j * 0.04 + i * 0.0048, s * 0.075 + 0.058, 0.0308 + j * 0.04 + i * 0.0048, -0.0087)
                    for i in range(6):
                        with b.lage():
                            b.schieb(s * 0.075 - 0.046 + i * 0.018, 0.034 + j * 0.04 + (i * 7 % 5) * 0.0036, -0.0078).mass(1.3, 1, 0.3)
                            b.mit('farbe', farbe=0x2a2422, rau=0.6)
                            b.kugel(0.0034, 12, 6, nur='hoch')
            b.mit('messing', rau=0.2, alt=0.3)      # eine Lyra auf dem Rücken
            for s in (-1, 1):
                b.rohr([(s * p[0], p[1], 0.0075) for p in bogen([(0.008, 0.055), (0.05, 0.075), (0.052, 0.115), (0.03, 0.145), (0.046, 0.17)], 30)], 0.0042, 10, nur='hoch')
            for x in (-0.014, 0, 0.014):
                b.rohr([(x, 0.068, 0.007), (x, 0.158, 0.007)], 0.0014, 8, nur='hoch')
            b.rohr([(-0.036, 0.158, 0.0075), (0.036, 0.158, 0.0075)], 0.0034, 10, nur='hoch')


@S.modell(kachel=224, aus=0.01, ao=0.08, offen=0.2)
def kuebel(b):
    """Der Kübel für die Kartonteller: 0.62 hoch, Halbmesser 0.21, zwei Chromreifen."""
    rot, chrom, hell = Wechsel('lack', farbe=ROT, rau=0.2, abrieb=0.4), Wechsel(CHROM[0], **CHROM[1]), Wechsel('lack', farbe=VANILLE, rau=0.22, abrieb=0.3)
    b.mit('lack', farbe=ROT, rau=0.2, abrieb=0.4)
    b.dreh([(0.185, 0, 's'), Wechsel(art='wand'), (0.192, 0.016, 'g'), (0.197, 0.2, 's'), chrom, (0.203, 0.206, 'g'), (0.203, 0.222, 'g'), (0.198, 0.228, 's'), hell, (0.203, 0.4, 's'), chrom, (0.209, 0.406, 'g'), (0.209, 0.422, 'g'), (0.204, 0.428, 's'), rot, (0.207, 0.594, 's'),
            chrom, (0.215, 0.602, 'g'), (0.21, 0.618, 'g'), (0.196, 0.614, 's'), Wechsel('stahl', rau=0.5, alt=0.9, farbe=0x8a827a), (0.186, 0.14, 's'), Wechsel(wichtig=0.4), (0, 0.13)], 18)
    if b.hoch:      # rundherum steht, was man soll
        for w in (0.0, 2.1, 4.2):
            with b.lage():
                b.drehY(w).schieb(0, 0.313, 0)
                b.mit('farbe', farbe=PETROL, rau=0.4)
                schrift(b, 'MERCI', 0.075, 0.0012, rund=0.2005)


# ============================================================ Schilder ============================================================
def _schild(name, text, breit, hoch, gross, farbe, kachel, dick=0.03, stern=False):
    """Ein gemaltes Schild: breit × hoch um den Ursprung, schaut nach +z, mit Goldrand und heller Schrift auf Lack."""
    def baue(b):
        b.mit('lack', farbe=farbe, rau=0.22, abrieb=0.25)
        with vorne(b):
            b.zug([(0, 0, 's'), Wechsel(wichtig=0.6), (0, dick - 0.005, 's'), (-0.007, dick, 's')], Rechteck(breit / 2, hoch / 2))
        w, h = breit / 2 - 0.007, hoch / 2 - 0.007
        b.flaeche(lambda u, v: np.stack([-w + 2 * w * u, -h + 2 * h * v, dick + 0 * u], -1), 8, 1, fein=(64, 12))      # in Feldern: So lässt es sich zerschneiden und füllt seine Kachel
        if not b.hoch:
            return
        b.mit('messing', rau=0.18, alt=0.3)
        r = hoch * 0.075
        with vorne(b):
            b.zug([(-r, dick - 0.0008, 's'), (-r - 0.003, dick + 0.004, 'g'), (-r - 0.008, dick + 0.004, 'g'), (-r - 0.011, dick - 0.0008, 's')], Rechteck(breit / 2, hoch / 2, hoch * 0.2, 10), nur='hoch')
        zack = [(math.cos(P2 + i * math.pi / 5) * hoch * (0.17 if i % 2 == 0 else 0.075), math.sin(P2 + i * math.pi / 5) * hoch * (0.17 if i % 2 == 0 else 0.075)) for i in range(10)]
        for s in (-1, 1) if stern else ():      # links und rechts ein kleiner Stern
            with vorne(b, 0, dick - 0.0005, s * (breit / 2 - hoch * 0.46)):
                b.zug([('zu', 0), (0, 0, 's'), (-0.002, 0.004, 's'), ('zu', 0.005)], Vieleck([(p[0], -p[1]) for p in zack]), nur='hoch')
        b.mit('lack', farbe=0xffe2a0, rau=0.2, abrieb=0.0)
        with b.bei(0, 0, dick - 0.0005):
            schrift(b, text, gross, 0.0042, breit=breit - hoch * 0.7, fett=0.02)
    baue.__name__, baue.__doc__ = name, f'Schild «{text}», {breit} × {hoch}, die Mitte im Ursprung, schaut nach +z.'
    S.modell(kachel=kachel, aus=0.008, ao=0.03, offen=0.6)(baue)


_schild('schildrost', 'ZUM HEISSEN ROST', 3.0, 0.5, 0.27, ROT, 384, 0.05)
_schild('schildmusik', 'MUSIK EINTRACHT', 2.5, 0.27, 0.155, 0xa4281f, 320, 0.02, True)
_schild('schildlose', 'LOSE', 1.3, 0.3, 0.17, 0x0d4f4a, 208, 0.02, True)
_schild('schildmagenbrot', 'MAGENBROT', 1.6, 0.3, 0.16, 0x7d1f1a, 240, 0.02)
_schild('schildschiessen', 'SCHIESSEN', 1.6, 0.3, 0.16, 0x7d1f1a, 240, 0.02)
_schild('schildwatte', 'ZUCKERWATTE', 1.8, 0.3, 0.155, 0x0d4f4a, 240, 0.02)
_schild('schildchilbi', 'CHILBI', 2.3, 0.5, 0.29, PETROL, 256, 0.05, True)
_schild('schildbahnen', 'BAHNEN', 2.3, 0.5, 0.28, PETROL, 256, 0.05)
