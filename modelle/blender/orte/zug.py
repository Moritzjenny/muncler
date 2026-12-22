# Speisewagen: was es nur hier gibt. Masse wie in src/spiel/orte/zug/dinge.js.
import math

import numpy as np

import gastro
from formen import Wechsel, Grob, Rechteck, Vieleck, TAU
from sammlung import Sammlung
from moebel import vorne, leiste
from schilder import mit, bild, strich, wort
from zier import kurve, bogen, ente, schild, niete, schraube, schrift, P2

SAMMLUNG = S = Sammlung('zug')


@S.modell(kachel=352, aus=0.005)
def kanne(b):
    """Die Kaffeekanne: Stahl mit Messing, Ausguss nach −x (Mündung bei (−0.135, 0.2)), Griff nach +x."""
    b.mit('stahl', rau=0.15, alt=0.3)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.062, 0, 's'), Grob(1), Wechsel('messing', rau=0.18, wichtig=0.8), (0.0785, 0.003, 'g'), (0.0805, 0.0165, 'g'), (0.0775, 0.02, 's'), Wechsel('stahl', rau=0.15, alt=0.3), (0.0845, 0.046, 'g'), (0.0855, 0.078, 'g'), (0.0745, 0.133, 'g'), (0.0575, 0.177, 'g'), (0.0545, 0.1835, 's'),
            Wechsel('messing', rau=0.18), (0.0605, 0.185, 'g'), (0.0615, 0.196, 'g'), (0.0545, 0.1985, 's'), Wechsel('stahl', rau=0.15, alt=0.2), (0.0435, 0.2065, 'g'), Grob(2), (0, 0.2125)], 20)
    b.mit('holz', farbe=0x3a2418, maser='y', rau=0.25)
    b.dreh([(0.0065, 0.212, 's'), (0.0085, 0.2165, 'g'), (0.0165, 0.2245, 'g'), (0.0145, 0.2355, 'g'), (0, 0.2395)], 10, wichtig=0.8)
    b.mit('stahl', rau=0.15, alt=0.3)
    b.rohr([(-0.066, 0.058, 0), (-0.095, 0.082, 0), (-0.109, 0.125, 0), (-0.12, 0.172, 0), (-0.136, 0.2, 0)], [0.0245, 0.0195, 0.0145, 0.0112, 0.0105], 9, zu='keins', breit=0.85)
    b.mit('farbe', farbe=0x120c0a, rau=0.8)
    with b.lage():
        b.schieb(-0.1348, 0.198, 0).drehZ(0.52)
        b.dreh([(0.0102, 0, 's'), (0, 0)], 9, wichtig=0.3)
    b.mit('holz', farbe=0x3a2418, maser='y', rau=0.27)
    b.rohr([(0.0715, 0.17, 0), (0.1035, 0.1795, 0), (0.1295, 0.1645, 0), (0.138, 0.127, 0), (0.1245, 0.0825, 0), (0.0815, 0.052, 0)], [0.0088, 0.0098, 0.0112, 0.0118, 0.0105, 0.0088], 8, zu='keins', breit=1.3)
    b.mit('messing', rau=0.18)
    b.rohr([(0.07, 0.17, 0), (0.0845, 0.1755, 0)], 0.0112, 24, nur='hoch', zu='keins', breit=1.25)
    b.rohr([(0.0805, 0.0515, 0), (0.0935, 0.059, 0)], 0.0108, 24, nur='hoch', zu='keins', breit=1.25)
    with b.lage():
        b.schieb(0, 0.082, 0.0838).drehX(-0.09)
        ente(b, True, breit=0.058, dick=0.014, rund=0.0838)
    with b.lage():
        b.drehY(math.pi).schieb(0, 0.082, 0.0838).drehX(-0.09)
        ente(b, True, breit=0.058, dick=0.014, rund=0.0838)


@S.modell(kachel=224, aus=0.004)
def waermeplatte(b):
    """Die Wärmeplatte: Die Kanne steht bei y = 0.03. Das rote Lämpchen sitzt bei (0.09, 0.012, 0.1) und gehört zum Code."""
    b.mit('lack', abrieb=0.3)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (0.12, 0, 's'), Grob(1), Wechsel(wichtig=0.9), (0.1275, 0.004, 'g'), (0.1265, 0.0205, 'g'), (0.1195, 0.0272, 's'), Wechsel('messing', rau=0.18), (0.1175, 0.0305, 'g'), (0.1085, 0.0312, 's'), Wechsel('gusseisen', rau=0.42, blank=0.5), (0.1055, 0.0295, 's'), Grob(2), (0, 0.0295)], 28)
    b.mit('stahl', strich='rund', rau=0.35, alt=0.7, farbe=0x8a837c)
    for r in (0.035, 0.06, 0.085):
        b.dreh([(r + 0.0032, 0.0291, 's'), (r + 0.0026, 0.03, 'g'), (r - 0.0026, 0.03, 'g'), (r - 0.0032, 0.0291, 's')], 96, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0138, 0.1262)
        schild(b, 0.062, 0.0165, 'MUNCLER', tief=0.0014, dick=0.0006)


@S.modell(kachel=256, aus=0.004)
def tortenstaender(b):
    """Der Tortenständer: Messingfuss und Porzellanplatte. Die Torte steht bei y = 0.075."""
    b.mit('messing', rau=0.18)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (0.088, 0, 's'), Grob(1), Wechsel(wichtig=0.9), (0.0945, 0.004, 'g'), (0.0885, 0.011, 'g'), (0.045, 0.0185, 'g'), (0.0245, 0.031, 'g'), (0.0285, 0.0385, 'g'), (0.0205, 0.0455, 'g'), (0.062, 0.0615, 's')], 16)
    b.mit('porzellan')
    b.dreh([(0.055, 0.0605, 'g'), Wechsel(wichtig=0.35), (0.165, 0.0635, 'g'), Wechsel('messing', rau=0.18, alt=0, art='wand'), (0.1795, 0.0715, 'g'), (0.1755, 0.0755, 'g'), Wechsel('porzellan', wichtig=1), (0.1625, 0.0722, 'g'), (0.152, 0.071, 'n'), Grob(2), (0, 0.071)], 28, art='flach')


@S.modell(kachel=128, aus=0.003, offen=0.3)
def glockenknauf(b):
    """Messingknauf und Fussring der Glasglocke. Das Glas gehört zum Code (Halbmesser 0.168, 0.1445 hoch)."""
    b.mit('messing', rau=0.17)
    with b.bei(0, 0.1425, 0):
        b.dreh([(0.0215, 0, 's'), (0.0225, 0.0025, 'g'), (0.0125, 0.0075, 'g'), (0.0085, 0.0125, 'g'), (0.0165, 0.0205, 'g'), (0.0185, 0.0285, 'g'), (0.0125, 0.0365, 'g'), (0, 0.0395)], 10)
    b.dreh([(0.1725, 0, 's'), (0.1735, 0.0045, 'g'), (0.1665, 0.0085, 's'), (0.1655, 0, 's')], 32, wichtig=0.7)


# ============================================================ Der Wagen: Möbel, Lampen, Türen und Deko ============================================================
# Sie stehen fest in den gebackenen Räumen (raum/zug.js). Rückseite an der Wand (z = 0), die Schauseite zeigt nach +z.
NUSS, NUSS_TIEF, SAMT, PETROL, GOLD = 0x7a4327, 0x5a2e1a, 0x1a4b72, 0x16484f, 0xdca245
MESSING = ('messing', dict(rau=0.17, alt=0.3))
OPAL = ('farbe', dict(farbe=0xfff1d6, rau=0.22))      # das Glas der Lampen: Es leuchtet, das macht der Raum (leucht)
HOLZ = lambda maser='x', farbe=NUSS: ('holz', dict(farbe=farbe, maser=maser, rau=0.27, glanz=0.08))      # Nussbaum, poliert
STOFF = ('tuch', dict(farbe=SAMT, rau=0.72, faden=300))
LEINEN = ('tuch', dict(farbe=0xfbf1e0, rau=0.75, faden=520))


def torbogen(w, h, r, seg=4):
    """Der Weg um eine Türöffnung (w breit, h hoch, oben mit r gerundet): links hoch, hinüber, rechts hinunter. → (Ort und Richtung nach aussen an der Stelle u, Stellen fürs Spielmodell)"""
    l = np.array([h - r, r * P2, w - 2 * r, r * P2, h - r])
    k = np.concatenate([[0], np.cumsum(l)]) / l.sum()

    def ort(u):
        u = np.asarray(u, float)
        i = np.clip(np.searchsorted(k, u, side='right') - 1, 0, 4)
        t = (u - k[i]) / (k[i + 1] - k[i])
        c, s, wo = np.cos(t * P2), np.sin(t * P2), [i == 0, i == 1, i == 2, i == 3]
        x = np.select(wo, [0 * t - w / 2, -w / 2 + r - r * c, -w / 2 + r + t * (w - 2 * r), w / 2 - r + r * s], w / 2)
        y = np.select(wo, [t * (h - r), h - r + r * s, 0 * t + h, h - r + r * c], (1 - t) * (h - r))
        return x, y, np.select(wo, [0 * t - 1, -c, 0 * t, s], 1.0), np.select(wo, [0 * t, s, 0 * t + 1, c], 0.0)
    return ort, [0, *np.linspace(k[1], k[2], seg + 1), *np.linspace(k[3], k[4], seg + 1), 1]


def umlauf(b, weg, laeufe, fein=200, **k):
    """Zieht ein Profil um einen Torbogen. laeufe: Linienzüge aus (Abstand nach aussen, z), von innen nach aussen. Mehr als zwei Punkte sind ein Wulst."""
    ort, stellen = weg
    for lauf in laeufe:
        p = np.array(lauf, float)
        t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        t = t / t[-1]
        d, z = (kurve(t, p[:, 0]), kurve(t, p[:, 1])) if len(p) > 2 else ((lambda v, p=p: p[0, 0] + (p[1, 0] - p[0, 0]) * v), (lambda v, p=p: p[0, 1] + (p[1, 1] - p[0, 1]) * v))

        def f(u, v, d=d, z=z):
            x, y, nx, ny = ort(u)
            return np.stack([x + nx * d(v), y + ny * d(v), z(v)], -1)
        b.flaeche(f, stellen, list(t), fein=(fein, 8 * (len(p) - 1)), **k)


def viereck(b, a, c, d, e, nu=1, nv=1, **k):
    """Eine ebene Fläche: unten a → c, darüber e → d (von vorne gesehen gegen den Uhrzeiger)."""
    a, c, d, e = (np.array(q, float) for q in (a, c, d, e))
    f = lambda u, v: (1 - u)[..., None] * ((1 - v)[..., None] * a + v[..., None] * e) + u[..., None] * ((1 - v)[..., None] * c + v[..., None] * d)
    b.flaeche(f, nu, nv, fein=(6, 6), **k)


# ---------- Fenster ----------
@S.modell(kachel=416, aus=0.016, offen=0.55)
def fenster(b):
    """Panoramafenster: Rahmen mit runden Ecken um eine Öffnung von 1.6 × 1.0 (die Mitte im Ursprung), aussen Nussbaum, innen ein Wulst aus Messing, oben eine Stange. Kein Glas."""
    with vorne(b):
        u = Rechteck(0.87, 0.57, 0.2, 3)
        mit(b, HOLZ('x'))
        blank = Wechsel(*MESSING[:1], **MESSING[1], wichtig=1.1)
        b.zug([(0.003, 0, 's'), (-0.036, 0.0245, 's'), blank, (-0.062, 0.0455, 'n'), (-0.092, -0.05, 's')], u, nur='spiel')
        b.zug([(0, 0, 's'), (0, 0.016, 'g'), (-0.007, 0.022, 'g'), (-0.034, 0.019, 's'), blank, (-0.037, 0.034, 'g'), (-0.056, 0.046, 'g'), (-0.079, 0.036, 'g'), (-0.0905, 0.012, 'n'), (-0.092, -0.05, 's')], u, nur='hoch')
        mit(b, MESSING)
        b.kasten(-0.784, 0.004, -0.232, 0.784, 0.028, -0.206, 0.005)
        if b.hoch:
            for i in range(9):      # Schrauben im Holz
                for s in (-1, 1):
                    with b.bei(-0.64 + i * 0.16, 0.0205, s * 0.5535):
                        schraube(b, 0.0062, i * 1.3)


@S.modell(kachel=352, aus=0.012, offen=0.55)
def rollo(b):
    """Das blaue Rollo mit Goldfransen: 1.62 breit, hängt von y = 0 rund 0.33 herab, schaut nach +z (3 bis 7 cm vor der Wand). Oben die Walze."""
    n, breit = 5, 1.6
    unten = lambda u: 0.235 + 0.042 * np.abs(np.sin(u * n * math.pi)) ** 0.8
    x = lambda u: (u - 0.5) * breit

    def tuch(u, v):
        return np.stack([x(u), -v * unten(u), 0.052 + 0.012 * np.sin(v * 2.2) + 0.0035 * np.cos(u * n * TAU) * v ** 2], -1)

    def franse(u, v):
        p = tuch(u, 0 * v + 1)
        p[..., 1] -= v * 0.05
        p[..., 2] += 0.003 + 0.003 * np.abs(np.sin(u * math.pi * 105)) + 0.003 * v
        return p
    mit(b, STOFF)
    if not b.hoch:      # im Spiel ein einziger Streifen: Wo das Tuch aufhört und die Fransen beginnen, sagt das Bild
        b.flaeche(lambda u, v: np.stack([x(u), -v * (unten(u) + 0.05), 0.054 + 0.013 * v + 0.0035 * np.cos(u * n * TAU) * v ** 2], -1), n * 4, 1, wende=True)
    b.flaeche(tuch, n * 4, [0, 1], fein=(200, 30), wende=True, nur='hoch')
    b.mit('tuch', farbe=GOLD, rau=0.6, faden=260)
    b.flaeche(franse, n * 4, [0, 1], fein=(105 * 6, 4), wende=True, nur='hoch')
    if b.hoch:      # die Borte über den Fransen und eine Naht
        for ab, r in ((0.004, 0.0055), (0.034, 0.0022)):
            b.rohr([(float(x(u)), float(-unten(u) + ab), float(tuch(u, np.float64(1 - ab / unten(u)))[2] + 0.0016)) for u in np.linspace(0, 1, 160)], r, 10, nur='hoch', eckig=True)
    mit(b, HOLZ('x'))
    b.rohr([(-0.795, 0.002, 0.042), (0.795, 0.002, 0.042)], 0.026, 6, zu='keins')
    mit(b, MESSING)
    for s in (-1, 1):
        b.rohr([(s * 0.79, 0.002, 0.042), (s * 0.815, 0.002, 0.042)], [0.031, 0.026], 6, zu='ende')


# ---------- Lampen ----------
@S.modell(kachel=176, aus=0.004, offen=0.4)
def wandlampe(b):
    """Wandlampe: Rosette bei y = 0, der Arm schwingt nach oben und vorne. Das Glas (wandglas) hängt bei (0, 0.03, 0.15) und gehört nicht dazu."""
    mit(b, MESSING)
    with vorne(b):
        b.dreh([(0.05, 0, 's'), (0.047, 0.01, 'g'), (0.017, 0.021, 'g'), (0, 0.036)], 9, nur='spiel')
        b.dreh([(0.05, 0, 's'), (0.049, 0.007, 'g'), (0.036, 0.013, 'g'), (0.017, 0.02, 'g'), (0.0125, 0.034, 's'), (0, 0.036)], 10, nur='hoch')
        if b.hoch:
            for i in range(4):
                with b.lage():
                    b.drehY((i + 0.5) * P2).schieb(0.0405, 0.0095, 0)
                    schraube(b, 0.0045, i)
            mit(b, MESSING)
    b.rohr(bogen([(0, -0.012, 0.018), (0, 0.022, 0.034), (0, 0.095, 0.05), (0, 0.128, 0.1), (0, 0.105, 0.142), (0, 0.075, 0.15)], 7), 0.0085, 5, zu='keins')
    with b.bei(0, 0.03, 0.15):
        b.dreh([(0.058, -0.004, 's'), (0.0625, 0.005, 'g'), (0.044, 0.02, 'g'), (0.0125, 0.052, 's')], 11, nur='spiel')
        b.dreh([(0.056, -0.004, 's'), (0.0625, 0.002, 'g'), (0.061, 0.01, 'g'), (0.044, 0.02, 'g'), (0.021, 0.031, 'g'), (0.0125, 0.052, 's')], 12, nur='hoch')


@S.modell(kachel=144, aus=0.006, offen=0.5)
def wandglas(b):
    """Der kannelierte Schirm aus Opalglas: hängt von y = 0 bis −0.11, Halbmesser 0.075. Er leuchtet (leucht); die Deckenlampe nimmt ihn grösser."""
    mit(b, OPAL)
    p = [(0, -0.112), (0.034, -0.109, 'g'), (0.063, -0.088, 'g'), (0.0745, -0.052, 'g'), (0.069, -0.018, 'g'), (0.054, 0.003, 's')]
    b.dreh(p, 12, nur='spiel')
    if b.hoch:
        r, y = kurve([0, 0.25, 0.5, 0.72, 0.88, 1], [0.0008, 0.034, 0.063, 0.0745, 0.069, 0.054]), kurve([0, 0.25, 0.5, 0.72, 0.88, 1], [-0.112, -0.109, -0.088, -0.052, -0.018, 0.003])
        b.flaeche(lambda u, v: np.stack([np.cos(u * TAU) * r(v) * (1 + 0.045 * np.abs(np.sin(u * math.pi * 24)) * np.minimum(1, v * 3)), y(v), -np.sin(u * TAU) * r(v) * (1 + 0.045 * np.abs(np.sin(u * math.pi * 24)) * np.minimum(1, v * 3))], -1), 12, 6, fein=(384, 48), zu_u=True, nur='hoch')


@S.modell(kachel=144, aus=0.005, offen=0.5)
def deckenlampe(b):
    """Fassung der Deckenlampe: hängt bei y = 0 an der Decke. Das Glas (wandglas, 1.75-mal so gross) hängt bei y = −0.075."""
    mit(b, MESSING)
    b.dreh([(0.1, -0.088, 's'), (0.1125, -0.08, 'g'), (0.11, -0.066, 'g'), (0.06, -0.05, 'g'), (0.03, -0.034, 'g'), (0.032, -0.018, 'g'), (0.082, -0.008, 'g'), (0.086, 0, 's')], 14)


@S.modell(kachel=176, aus=0.006, offen=0.5)
def tischlampe(b):
    """Tischlampe: Messingfuss mit gedrechselter Säule, oben ein Knauf. Der Schirm (tischschirm) sitzt zwischen y = 0.19 und 0.305."""
    mit(b, MESSING)
    b.dreh([(0.0565, 0, 's'), (0.049, 0.013, 'g'), (0.018, 0.034, 'g'), (0.009, 0.056, 'g'), (0.009, 0.098, 'g'), (0.0185, 0.113, 'g'), (0.009, 0.128, 'g'), (0.0078, 0.2, 's')], 9, nur='spiel')
    b.dreh([(0.055, 0, 's'), (0.0565, 0.007, 'g'), (0.046, 0.014, 'g'), (0.041, 0.024, 'g'), (0.018, 0.034, 'g'), (0.0095, 0.052, 'g'), (0.0085, 0.098, 'g'), (0.0185, 0.113, 'g'), (0.0085, 0.128, 'g'), (0.0075, 0.2, 's')], 9, nur='hoch')
    b.dreh([(0.0115, 0.3045, 's'), (0.0105, 0.32, 'g'), (0, 0.33)], 6)
    if b.hoch:
        b.dreh([(0.058, 0.0085, 's'), (0.0588, 0.0105, 'g'), (0.057, 0.0125, 's')], 64, nur='hoch')


@S.modell(kachel=160, aus=0.006, offen=0.5)
def tischschirm(b):
    """Der plissierte Schirm der Tischlampe, steht mit seinem Unterrand auf y = 0.19. Er leuchtet (leucht)."""
    y0, y1, r0, r1 = 0.19, 0.305, 0.094, 0.056
    b.mit('tuch', farbe=0xffe9bd, rau=0.7, faden=600)
    b.dreh([(0, y0 + 0.01), Wechsel(wichtig=0.5), (r0, y0, 's'), Wechsel(wichtig=1.2), (r1, y1, 's'), Wechsel(wichtig=0.6), (0, y1)], 14)
    if b.hoch:
        falte = lambda u, r: r * (1 + 0.05 * np.abs(np.sin(u * math.pi * 36)))
        r = lambda v: r0 + (r1 - r0) * v
        b.flaeche(lambda u, v: np.stack([np.cos(u * TAU) * falte(u, r(v)), y0 + (y1 - y0) * v, -np.sin(u * TAU) * falte(u, r(v))], -1), 14, 1, fein=(504, 10), zu_u=True, nur='hoch')
        b.mit('tuch', farbe=GOLD, rau=0.6, faden=400)
        for y, q in ((y0 + 0.004, 0.0052), (y1 - 0.003, 0.004)):
            rr = r((y - y0) / (y1 - y0)) * 1.04
            b.dreh([(rr - 0.003, y - q, 's'), (rr + 0.0025, y - q * 0.6, 'g'), (rr + 0.0025, y + q * 0.6, 'g'), (rr - 0.003, y + q, 's')], 96, nur='hoch')


# ---------- Nischen ----------
@S.modell(kachel=288, aus=0.01, offen=0.3)
def lehne(b):
    """Die Wand zwischen zwei Bänken, 0.1 dick um x = 0: Nussbaum von der Wand (z = 0) bis z = 1.14, 1.06 hoch, zum Gang hin oben rund. Obenauf ein Messinglauf, der am Gang hinunterschwingt."""
    with b.lage():
        b.schieb(-0.05, 0, 0).drehZ(-P2)      # +y zeigt nach +x, x nach unten
        mit(b, HOLZ('x'))
        u = Vieleck([(0, 1.14), (0, 0), (-1.06, 0), (-1.06, 1.14)], [0, 0, 0, 0.15], 4)      # im Spiel nur ein Rand von 14 cm: Was hinter Polster und Sitz steckt, sieht niemand
        b.zug([(-0.14, 0, 's'), (0, 0, 's'), Wechsel(art='wand'), (0, 0.1, 's'), Wechsel(art='flach'), (-0.14, 0.1, 's')], u, nur='spiel')
        b.zug([('zu', 0), (0, 0, 's'), Wechsel(art='wand'), (0, 0.1, 's'), Wechsel(art='flach'), ('zu', 0.1)], u, nur='hoch')
        if b.hoch:      # Füllung unten und eine Messinglinie auf beiden Seiten
            for h, s in ((0.1, 1), (0, -1)):
                with b.lage():
                    b.schieb(0, h, 0).mass(1, s, 1)
                    mit(b, HOLZ('z'))
                    b.zug([(0, 0.0, 's'), (-0.004, 0.0055, 'g'), (-0.013, 0.0015, 's'), (-0.03, 0.001, 's'), (-0.05, 0.005, 's'), ('zu', 0.005)], Rechteck(0.16, 0.47, 0, 1, -0.24, 0.55), nur='hoch')
                    mit(b, MESSING)
                    b.zug([(0.01, 0, 's'), (0.008, 0.0022, 'g'), (0.0045, 0.0022, 'g'), (0.0025, 0, 's')], Rechteck(0.16, 0.47, 0, 1, -0.24, 0.55), nur='hoch')
    mit(b, MESSING)
    weg = [(0, 1.066, 0.004), (0, 1.066, 0.98), (0, 1.047, 1.07), (0, 0.985, 1.133), (0, 0.9, 1.148), (0, 0.52, 1.148), (0, 0.475, 1.136)]
    b.rohr(weg, [0.021, 0.021, 0.021, 0.021, 0.021, 0.021, 0.016], 6 if b.hoch else 5, zu='ende', breit=2.3, dreh=0 if b.hoch else P2)
    if b.hoch:      # Muffen, wo der Lauf an der Wand und am Holz sitzt
        for y, z, w in ((1.066, 0.02, 0), (1.066, 0.9, 0), (0.87, 1.148, P2), (0.56, 1.148, P2)):
            with b.lage():
                b.schieb(0, y, z).drehX(w)
                b.rohr([(0, 0, 0), (0, 0, 0.03)], 0.0235, 24, nur='hoch', breit=2.2)


def _gesteppt(X, Y, bx=0.2, by=0.17):
    """Kapitonné: Rauten von bx × by, dazwischen tiefe Falten. → 0 in der Falte, 1 auf dem Kissen"""
    a, c = X / bx + Y / by, X / bx - Y / by
    return np.abs(np.sin(math.pi * a) * np.sin(math.pi * c)) ** 0.42


@S.modell(kachel=320, aus=0.02, offen=0.55)
def polster(b):
    """Das gesteppte Rückenpolster aus blauem Samt: liegt auf der Lehne bei x = 0.05 und schaut nach +x, von z = 0.03 bis 1.08, von y = 0.45 bis 1.02."""
    B, H, dick = 1.05, 0.57, 0.105

    def kissen(u, v, falte=True):
        X, Y = (u - 0.5) * B, (v - 0.5) * H
        rand = ((1 - np.abs(2 * u - 1) ** 9) * (1 - np.abs(2 * v - 1) ** 6)).clip(0, 1) ** 0.5
        z = dick * rand
        return np.stack([X, Y, z - (0.02 * (1 - _gesteppt(X, Y)) * rand if falte else 0.006 * rand)], -1)
    with b.lage():
        b.schieb(0.048, 0.45 + H / 2, 0.03 + B / 2).drehY(P2)
        mit(b, STOFF)
        if not b.hoch:
            b.flaeche(lambda u, v: kissen(u, v, False), [0, 0.018, 0.08, 0.92, 0.982, 1], [0, 0.035, 0.15, 0.85, 0.965, 1])
            return
        b.flaeche(kissen, 5, 5, fein=(240, 150))
        b.mit('tuch', farbe=0x17566c, rau=0.6, faden=300)
        for i in range(-12, 13):
            for j in range(-8, 9):
                X, Y = 0.1 * i, 0.085 * j
                if (i + j) % 2 == 0 and abs(X) < B / 2 - 0.05 and abs(Y) < H / 2 - 0.04:
                    with b.bei(X, Y, float(kissen(np.float64(X / B + 0.5), np.float64(Y / H + 0.5))[2]) + 0.002):
                        b.mass(1, 1, 0.55).kugel(0.0125, 20, 10, nur='hoch')


@S.modell(kachel=320, aus=0.012, offen=0.3)
def sitz(b):
    """Die Sitzbank vor der Lehne: von x = 0.05 bis 0.5, von der Wand (z = 0) bis z = 1.12. Kasten aus Nussbaum, darauf das Samtkissen bis y = 0.455."""
    mit(b, HOLZ('x'))
    b.kasten(0.05, 0, 0, 0.47, 0.345, 1.1, 0.003, ohne='uo')
    if b.hoch:
        for lage_, breit, m in ((lambda: b.schieb(0.47, 0, 0.55).drehY(P2), 0.5, 0), (lambda: b.schieb(0.26, 0, 1.1), 0.165, 0)):
            with b.lage():
                lage_()
                with vorne(b, 0.175):
                    mit(b, HOLZ('x'))
                    b.zug([(0, 0, 's'), (-0.004, 0.0055, 'g'), (-0.012, 0.0015, 's'), (-0.028, 0.001, 's'), (-0.045, 0.005, 's'), ('zu', 0.005)], Rechteck(breit, 0.11), nur='hoch')
                    mit(b, MESSING)
                    b.zug([(0.01, 0, 's'), (0.008, 0.0022, 'g'), (0.0045, 0.0022, 'g'), (0.0025, 0, 's')], Rechteck(breit, 0.11), nur='hoch')
    mit(b, MESSING)
    b.zug([(0.0, 0.328, 's'), (0.006, 0.331, 'g'), (0.006, 0.343, 'g'), (0, 0.347, 's')], Rechteck(0.215, 0.555, 0.02, 4, 0.265, 0.553), nur='hoch')
    mit(b, STOFF)
    u = Rechteck(0.225, 0.56, 0.04, 1, 0.275, 0.56)
    b.zug([(-0.018, 0.345, 's'), (0, 0.358, 'g'), (0.003, 0.4, 'g'), (-0.012, 0.438, 'g'), (-0.045, 0.452, 'n'), ('zu', 0.455)], u)
    if b.hoch:      # die Oberseite gesteppt, rundum ein Keder
        def oben(u, v):
            X, Z = 0.095 + 0.36 * u, 0.045 + 1.03 * v
            rand = ((1 - np.abs(2 * u - 1) ** 8) * (1 - np.abs(2 * v - 1) ** 14)).clip(0, 1) ** 0.6
            return np.stack([X, 0.4535 + 0.0075 * _gesteppt(X - 0.275, Z - 0.56, 0.21, 0.2) * rand, Z], -1)
        b.flaeche(oben, 4, 4, fein=(110, 260), nur='hoch', wende=True)
        b.zug([(-0.0005, 0.3575, 's'), (0.0045, 0.362, 'g'), (0.0005, 0.3665, 's')], Rechteck(0.225, 0.56, 0.04, 6, 0.275, 0.56), nur='hoch')


@S.modell(kachel=384, aus=0.012, offen=0.6)
def tischtuch(b):
    """Das Tischtuch: liegt bei y = 0 auf dem Tisch von x = −0.37 bis 0.37, von der Wand (z = 0) bis z = 1.1. Es fällt in Falten, an den beiden Ecken zum Gang als Zipfel; über dem Saum läuft eine Goldlinie."""
    w, t, ecke = 0.37, 1.1, 0.16
    l = np.array([t, ecke, 2 * w, ecke, t])
    k = np.concatenate([[0], np.cumsum(l)]) / l.sum()

    def ort(u):
        """Wo der Rand an der Stelle u ist, wohin er fällt und wie tief"""
        i = np.clip(np.searchsorted(k, u, side='right') - 1, 0, 4)
        q = (u - k[i]) / (k[i + 1] - k[i])
        a = np.select([i == 0, i == 1, i == 2, i == 3], [0 * q, q * P2, 0 * q + P2, P2 + q * P2], math.pi)      # 0: nach −x, π/2: nach +z, π: nach +x
        x = np.select([i <= 1, i == 2], [0 * q - w, -w + 2 * w * q], w)
        z = np.select([i == 0, i == 4], [t * q, t * (1 - q)], t)
        s = u * l.sum()
        d = np.minimum(np.abs(s - (t + ecke / 2)), np.abs(s - (t + ecke * 1.5 + 2 * w)))      # so weit bis zum Zipfel
        vorn = np.clip((np.sin(a) ** 2), 0, 1)
        tief = 0.105 + 0.085 * vorn + 0.13 * np.exp(-(d / 0.11) ** 2)
        welle = np.cos((s - (t + ecke + w)) * TAU / 0.148) * vorn * 0.6 + np.cos(s * TAU / 0.19) * (1 - vorn) * 0.35
        aus = 0.014 + 0.012 * (1 + welle) * (1 - np.exp(-(d / 0.09) ** 2)) + 0.036 * np.exp(-(d / 0.06) ** 2)
        return x, z, -np.cos(a), np.sin(a), tief, aus

    def fall(u, v, mehr=0.0):
        x, z, nx, nz, tief, aus = ort(np.asarray(u, float))
        r = 0.011
        w1 = np.clip(v / 0.1, 0, 1) * P2
        v2 = np.clip((v - 0.1) / 0.9, 0, 1)
        d = r * np.sin(w1) + (aus - 0.006) * v2 ** 0.8 + mehr
        return np.stack([x + nx * d, -r * (1 - np.cos(w1)) - (tief - r) * v2, z + nz * d], -1)
    mit(b, LEINEN)
    viereck(b, (-w, 0, t), (w, 0, t), (w, 0, 0), (-w, 0, 0), eben=((1, 0, 0), (0, 0, -1)))
    halb = [k[2] + (k[3] - k[2]) * q for q in np.linspace(0, 1, 11)[1:-1]]
    stellen = [0, k[1] * 0.5, k[1] * 0.86, k[1], k[1] + (k[2] - k[1]) * 0.5, k[2], *halb, k[3], k[3] + (k[4] - k[3]) * 0.5, k[4], 1 - k[1] * 0.86, 1 - k[1] * 0.5, 1]
    b.flaeche(fall, stellen, [0, 0.1, 1], fein=(420, 40), wende=True)
    if b.hoch:
        b.mit('tuch', farbe=GOLD, rau=0.55, faden=500)
        for ab, br in ((0.034, 0.0095), (0.0185, 0.0035)):
            def linie(u, v, ab=ab, br=br):
                tief = ort(np.asarray(u, float))[4]
                return fall(u, 1 - (ab - br * v) / tief, 0.0009)
            b.flaeche(linie, 40, 1, fein=(420, 3), nur='hoch', wende=True)


@S.modell(kachel=224, aus=0.006, offen=0.35)
def edelweiss(b):
    """Edelweiss in einer Messingvase: 0.2 hoch, steht auf y = 0."""
    mit(b, MESSING)
    b.dreh([(0.027, 0, 's'), (0.029, 0.004, 'g'), (0.024, 0.012, 'g'), (0.031, 0.04, 'g'), (0.0285, 0.068, 'g'), (0.02, 0.083, 'g'), (0.027, 0.098, 's'), Wechsel('farbe', farbe=0x2a3a20, rau=0.8, wichtig=0.4), (0, 0.092)], 9)
    gruen = dict(farbe=0x7d9a5e, rau=0.7)
    blueten = [(0.0, 0.0, 0.192, 0.0, 0.0), (0.046, 0.35, 0.168, 0.6, 1.0), (0.049, 1.62, 0.16, 0.62, 2.1), (0.045, 2.75, 0.174, 0.55, 0.4), (0.05, 3.95, 0.158, 0.66, 1.7), (0.046, 5.2, 0.166, 0.58, 2.9)]
    for r, w, h, kipp, dreh in blueten:
        x, z = r * math.cos(w), -r * math.sin(w)
        b.mit('farbe', **gruen)
        b.rohr([(x * 0.25, 0.085, z * 0.25), (x * 0.7, h * 0.76, z * 0.7), (x, h - 0.004, z)], 0.0034, 3, zu='keins', wichtig=0.6)
        with b.lage():
            b.schieb(x, h, z).drehY(w).drehZ(-kipp).drehY(dreh)
            R, n = 0.0355, 7

            def stern(u, v, R=R, h0=0.0, dreh=0.0):
                a = u * TAU
                q = np.abs(np.cos((a + dreh) * n / 2))
                rho = v * R * (0.42 + 0.58 * q ** (1.0 if not b.hoch else 0.8))
                return np.stack([np.cos(a) * rho, h0 + 0.007 * v - 0.011 * v ** 3 + (0.0022 * q * np.sin(v * math.pi) if b.hoch else 0), -np.sin(a) * rho], -1)
            b.mit('tuch', farbe=0xfbf7ec, rau=0.8, faden=900)
            b.flaeche(lambda u, v: stern(u, v), 2 * n, 1, fein=(196, 14), eben=((1, 0, 0), (0, 0, -1)), wende=True)
            if b.hoch:
                b.flaeche(lambda u, v: stern(u, v, R * 0.66, 0.0028, math.pi / n), 2 * n, 1, fein=(196, 12), wende=True, nur='hoch')
                b.mit('tuch', farbe=0xe2b43a, rau=0.8, faden=500)
                for i in range(7):
                    q = 0.0052 if i else 0.0
                    with b.bei(q * math.cos(i * TAU / 6), 0.0048, q * math.sin(i * TAU / 6)):
                        b.mass(1, 0.7, 1).kugel(0.0034, 12, 8, nur='hoch')
    b.mit('farbe', **gruen)
    for i in range(6):      # schmale Blätter über dem Rand der Vase
        with b.lage():
            b.drehY(i * TAU / 6 + 0.4)
            b.flaeche(lambda u, v: np.stack([0.012 + 0.05 * v, 0.09 + 0.055 * v - 0.034 * v ** 2, (u - 0.5) * 0.019 * np.sin((0.12 + 0.88 * v) * math.pi) ** 0.8], -1), 1, [0, 0.5, 1], fein=(8, 16), wichtig=0.8)


@S.modell(kachel=112, aus=0.004, offen=0.35)
def menage(b):
    """Salz und Pfeffer: zwei gedrechselte Streuer mit Messinghaube, 0.07 hoch, 5 cm auseinander (x)."""
    for s, stoff in ((-1, HOLZ('y', 0x4a2413)), (1, ('porzellan', {}))):
        with b.bei(s * 0.0235, 0, 0):
            mit(b, stoff)
            haube = Wechsel(*MESSING[:1], **MESSING[1])
            b.dreh([(0.0175, 0, 's'), (0.0125, 0.026, 'g'), (0.0146, 0.046, 's'), haube, (0.0112, 0.0625, 'g'), (0, 0.068)], 7, nur='spiel')
            b.dreh([(0.0165, 0, 's'), (0.0175, 0.006, 'g'), (0.0125, 0.026, 'g'), (0.0145, 0.046, 's'), haube, (0.0148, 0.052, 'g'), (0.0105, 0.063, 'g'), (0, 0.068)], 7, nur='hoch')
            if b.hoch:
                b.mit('farbe', farbe=0x20160f, rau=0.8)
                for i in range(5):
                    with b.bei(0.0055 * math.cos(i * TAU / 5), 0.0655, 0.0055 * math.sin(i * TAU / 5)):
                        b.kugel(0.0011, 8, 6, nur='hoch')


# ---------- Gepäck ----------
@S.modell(kachel=224, aus=0.003, offen=0.3)
def gepaecktraeger(b):
    """Zwei Meter Gepäckträger (x von −1 bis 1) aus Messingrohr: Der Boden liegt bei y = 0, 2 bis 33 cm vor der Wand, vorne ein Geländer. Die Arme (traegerarm) kommen dazu."""
    mit(b, MESSING)
    for z, y, r in ((0.075, -0.009, 0.0085), (0.2, -0.009, 0.0085), (0.33, -0.007, 0.0105), (0.372, 0.075, 0.0125)):
        b.rohr([(-1, y, z), (1, y, z)], r, 4, zu='keins')
    for x in (-0.75, -0.25, 0.25, 0.75):
        b.rohr([(x, -0.02, 0.012), (x, -0.016, 0.342), (x, 0.075, 0.372)], 0.007, 3, zu='keins', eckig=True)


@S.modell(kachel=176, aus=0.004, offen=0.35)
def traegerarm(b):
    """Ein Arm des Gepäckträgers um x = 0: Platte an der Wand, der Arm schwingt sich darunter nach vorne und endet über dem Geländer in einer Kugel."""
    mit(b, MESSING)
    with vorne(b, -0.115):
        b.zug([(0, 0, 's'), (-0.004, 0.012, 'n'), ('zu', 0.012)], Rechteck(0.026, 0.085, 0.022, 1))
        if b.hoch:
            for s in (-1, 1):
                with b.bei(0, 0.012, s * 0.066):
                    schraube(b, 0.007, 0.4 + s)
            mit(b, MESSING)
    b.rohr(bogen([(0, -0.165, 0.01), (0, -0.16, 0.06), (0, -0.095, 0.15), (0, -0.045, 0.26), (0, -0.03, 0.345), (0, 0.03, 0.392), (0, 0.11, 0.388)], 7), 0.0125, 5, zu='keins', breit=1.25)
    b.rohr([(0, -0.045, 0.008), (0, -0.026, 0.09), (0, -0.026, 0.33)], 0.0085, 5, zu='keins')
    with b.bei(0, 0.107, 0.388):
        b.dreh([(0.012, 0.004, 's'), (0.0195, 0.024, 'g'), (0.013, 0.04, 'g'), (0, 0.045)], 6)


@S.modell(kachel=256, aus=0.008, offen=0.5)
def koffer(b):
    """Lederkoffer: 0.5 × 0.18 × 0.28, steht auf y = 0. Das Leder färbt der Raum (ton); zwei Riemen, Messingecken, vorne (+z) der Griff und zwei Schlösser."""
    x, z, h = 0.25, 0.14, 0.18
    u = Rechteck(x, z, 0.02, 1)
    b.mit('leder', farbe=0xd8d0c8, farbton=1, rau=0.42)
    b.zug([(0, 0.004, 's'), (0, h - 0.013, 'v'), (-0.013, h, 'n'), ('zu', h)], u)
    if b.hoch:
        b.zug([(0.0002, 0.107, 's'), (0.0035, 0.1105, 'g'), (0.0035, 0.1175, 'g'), (0.0002, 0.121, 's')], Rechteck(x, z, 0.02, 6), nur='hoch')
        b.mit('leder', farbe=0x5e3a24, rau=0.5)
        for s in (-1, 1):      # Riemen rundum
            a = s * 0.155
            b.kasten(a - 0.0165, 0.005, -z - 0.0035, a + 0.0165, h + 0.0035, z + 0.0035, 0.0015, nur='hoch')
            b.mit('messing', rau=0.2, alt=0.4)
            b.kasten(a - 0.021, 0.128, z + 0.002, a + 0.021, 0.16, z + 0.0055, 0.002, nur='hoch')
            b.mit('leder', farbe=0x3c2416, rau=0.55)
            b.kasten(a - 0.012, 0.134, z + 0.004, a + 0.012, 0.154, z + 0.0065, 0.001, nur='hoch')
            b.mit('leder', farbe=0x5e3a24, rau=0.5)
        b.mit('messing', rau=0.2, alt=0.4)
        for s in (-1, 1):
            b.kasten(s * 0.085 - 0.015, 0.098, z - 0.001, s * 0.085 + 0.015, 0.13, z + 0.005, 0.0015, nur='hoch')
            with vorne(b, 0.108, z + 0.005, s * 0.085):
                b.dreh([(0.0065, 0, 's'), (0.006, 0.002, 'g'), (0, 0.0022)], 24, nur='hoch')
            for t in (-1, 1):      # Ecken
                for y in (0.004, h - 0.036):
                    b.kasten(min(s * (x + 0.0018), s * (x - 0.034)), y, min(t * (z + 0.0018), t * (z - 0.034)), max(s * (x + 0.0018), s * (x - 0.034)), y + (0.034 if y < 0.1 else 0.0378), max(t * (z + 0.0018), t * (z - 0.034)), 0.004, ecken=0.018, nur='hoch')
    b.mit('leder', farbe=0x4e2e1c, rau=0.5)
    b.rohr([(-0.05, 0.138, z - 0.002), (-0.045, 0.142, z + 0.026), (0.045, 0.142, z + 0.026), (0.05, 0.138, z - 0.002)], 0.0085, 5, zu='keins', breit=1.2)


@S.modell(kachel=192, aus=0.006, offen=0.5)
def hutschachtel(b):
    """Runde Hutschachtel: Halbmesser 0.15, 0.19 hoch, gestreift, der Deckel mit einem Lederriemen."""
    b.mit('papier', farbe=0xcdb99a, rau=0.6)
    b.dreh([(0.146, 0.002, 's'), (0.146, 0.142, 's'), Wechsel('papier', farbe=0xb79a72, rau=0.6), (0.152, 0.142, 's'), (0.152, 0.184, 'v'), (0.146, 0.19, 'n'), (0, 0.192)], 16)
    if b.hoch:
        b.mit('farbe', farbe=0x23546a, rau=0.6)
        for i in range(24):
            with b.lage():
                b.drehY(i / 24 * TAU)
                b.kasten(0.1445, 0.004, -0.0075, 0.1468, 0.141, 0.0075, 0, nur='hoch')
        b.mit('leder', farbe=0x6a4128, rau=0.5)
        b.kasten(-0.1545, 0.003, -0.013, 0.1545, 0.1955, 0.013, 0.0015, nur='hoch')
        b.mit('messing', rau=0.2)
        b.dreh([(0.022, 0.1945, 's'), (0.02, 0.1985, 'g'), (0.013, 0.1985, 'g'), (0.011, 0.1945, 's')], 40, nur='hoch')


# ---------- Türen und Wände ----------
@S.modell(kachel=384, aus=0.008, offen=0.55)
def tuerblatt(b):
    """Die Wagentür: 1.1 breit, 2.03 hoch, oben gerundet, 4 cm dick, unten bei y = 0. Petrolgrüner Lack, Messingrand mit Nieten, Trittblech, Klinke links; das Fenster (0.38 × 0.6, die Mitte bei y = 1.42) leuchtet im Raum."""
    with vorne(b, 1.015):
        umriss = Vieleck([(0.55, 1.015), (0.55, -1.015), (-0.55, -1.015), (-0.55, 1.015)], [0, 0.1, 0.1, 0], 3)
        b.mit('kunststoff', farbe=PETROL, rau=0.5)      # seidenmatt: Auf Glanzlack spiegelte sich der Kachelboden in Streifen
        b.zug([(0, 0, 's'), (0, 0.04, 's'), ('zu', 0.04)], umriss)
        fensterplatz = Rechteck(0.19, 0.3, 0.09, 3, 0, -0.405)
        mit(b, MESSING)
        b.zug([(0.034, 0.0395, 's'), (0.03, 0.053, 'g'), (0.012, 0.058, 'g'), (-0.004, 0.047, 'g'), (-0.008, 0.041, 's')], fensterplatz)
        # Klinke
        b.zug([(0, 0.04, 's'), (-0.003, 0.046, 'n'), ('zu', 0.046)], Rechteck(0.026, 0.075, 0.012, 1, -0.43, -0.015))
        b.rohr([(-0.43, 0.044, -0.035), (-0.43, 0.088, -0.035), (-0.418, 0.094, -0.035), (-0.32, 0.09, -0.03)], [0.011, 0.011, 0.0125, 0.0105], 6, zu='ende')
        if not b.hoch:
            return
        b.mit('farbe', farbe=0x3a4a58, rau=0.15)
        b.zug([(-0.006, 0.0402, 's'), (-0.006, 0.0412, 's'), ('zu', 0.0412)], fensterplatz, nur='hoch')
        mit(b, MESSING)
        b.zug([(-0.012, 0.04, 's'), (-0.012, 0.0445, 's'), (-0.034, 0.0445, 's'), (-0.034, 0.04, 's')], umriss, nur='hoch')      # der Rand
        for y0, y1 in ((-0.96, -0.72),):      # das Trittblech
            b.mit('messing', rau=0.27, alt=0.45)
            b.kasten(-0.49, 0.0398, -y1, 0.49, 0.0445, -y0, 0.0015, nur='hoch')
            for x in np.linspace(-0.47, 0.47, 7):
                for y in (y0 + 0.022, y1 - 0.022):
                    with b.bei(x, 0.0442, -y):
                        niete(b, 0.008)
        mit(b, MESSING)
        for x in (-0.527, 0.527):
            for y in np.linspace(-0.98, 0.86, 13):
                with b.bei(x, 0.0442, -y):
                    niete(b, 0.0068)
        for x in np.linspace(-0.4, 0.4, 6):
            with b.bei(x, 0.0442, -0.992):
                niete(b, 0.0068)
        for w in np.arange(16) / 16 * TAU:      # Nieten rund ums Fenster
            c, s = math.cos(w), math.sin(w)
            x, y = 0.2 * abs(c) ** 0.55 * math.copysign(1, c), 0.31 * abs(s) ** 0.55 * math.copysign(1, s)
            with b.bei(x * 1.02, 0.0565, -0.405 - y * 1.015):
                niete(b, 0.0058)
        for y in (-0.62, 0.0, 0.76):      # Bänder rechts
            b.rohr([(0.545, 0.043, -y - 0.05), (0.545, 0.043, -y + 0.05)], 0.009, 16, nur='hoch')


@S.modell(kachel=288, aus=0.008, offen=0.55)
def tuerbogen(b):
    """Messingrahmen um eine Türöffnung von 1.1 × 2.04 mit runden Ecken: unten bei y = 0, 11 cm breit, reicht 5 cm in die Wand. Für breitere Türen streckt ihn der Raum (auf: x, rand 0.2)."""
    weg = torbogen(1.1, 2.04, 0.1)
    mit(b, MESSING)
    if not b.hoch:
        umlauf(b, weg, [[(0, -0.05), (0, 0.036)], [(0, 0.036), (0.012, 0.0475), (0.111, 0.0455)], [(0.111, 0.0455), (0.118, 0)]])
        return
    umlauf(b, weg, [[(0, -0.05), (0, 0.034)], [(0, 0.034), (0.005, 0.0465), (0.017, 0.05), (0.029, 0.0455), (0.033, 0.036)], [(0.033, 0.036), (0.085, 0.036)], [(0.085, 0.036), (0.089, 0.045), (0.099, 0.0485), (0.11, 0.045), (0.114, 0.034), (0.116, 0)]], fein=300)
    ort, _ = weg
    for u in np.linspace(0.012, 0.988, 31):
        x, y, nx, ny = (float(q) for q in ort(u))
        with vorne(b, y + ny * 0.059, 0.0358, x + nx * 0.059):
            niete(b, 0.0088, 0.7)


@S.modell(kachel=176, aus=0.008, offen=0.55)
def taefer(b):
    """Die Leiste um ein Feld im Wandtäfer: 0.6 breit, 0.9 hoch, unten bei y = 0. Ein Stab aus Nussbaum und eine Messingader, das Holz darin und darum herum zeichnet der Raum. Der Raum streckt es (rand 0.14)."""
    with vorne(b, 0.45):
        feld = Rechteck(0.3, 0.45)
        mit(b, HOLZ('z', 0x6e3b22))
        b.zug([(-0.046, 0.007, 's'), (-0.09, 0.007, 's')], feld, nur='spiel')
        b.zug([(-0.046, 0, 's'), (-0.047, 0.009, 'g'), (-0.053, 0.0125, 'g'), (-0.06, 0.01, 'g'), (-0.0635, 0.0055, 's'), Wechsel(*MESSING[:1], **MESSING[1]), (-0.065, 0.0105, 'g'), (-0.0705, 0.0125, 'g'), (-0.076, 0.0105, 'g'), (-0.0775, 0.0055, 's'), Wechsel('holz', farbe=0x6e3b22, maser='z', rau=0.27, glanz=0.08), (-0.081, 0.006, 'g'), (-0.09, 0.0, 's')], feld, nur='hoch')


@S.modell(kachel=256, aus=0.008, offen=0.6)
def gesims(b):
    """Ein Meter Gesims unter der Decke: 0.2 hoch (von y = 0 bis 0.2), 7 cm tief. Nussbaum mit zwei Messingstäben."""
    if not b.hoch:
        mit(b, MESSING)
        leiste(b, [[(0.004, -0.003), (0.037, 0.003)], [(0.037, 0.003), (0.0305, 0.027)]])
        mit(b, HOLZ('x', 0x6e3b22))
        leiste(b, [[(0.0305, 0.027), (0.0565, 0.146)]])
        mit(b, MESSING)
        leiste(b, [[(0.0565, 0.146), (0.065, 0.168)]])
        mit(b, HOLZ('x', 0x6e3b22))
        leiste(b, [[(0.063, 0.168), (0.062, 0.2)], [(0.062, 0.2), (0.0, 0.2)]])
        return
    mit(b, MESSING)
    leiste(b, [[(0.004, -0.002), (0.028, -0.003), (0.0385, 0.008), (0.036, 0.021), (0.026, 0.027)]])
    mit(b, HOLZ('x', 0x6e3b22))
    leiste(b, [[(0.026, 0.026), (0.03, 0.09), (0.05, 0.128), (0.056, 0.146)]])
    mit(b, MESSING)
    leiste(b, [[(0.056, 0.146), (0.066, 0.15), (0.068, 0.162), (0.058, 0.168)]])
    mit(b, HOLZ('x', 0x6e3b22))
    leiste(b, [[(0.058, 0.167), (0.062, 0.2)], [(0.062, 0.2), (0.0, 0.2)]])


# ---------- Küche ----------
@S.modell(kachel=352, aus=0.008, offen=0.55)
def platte(b):
    """Arbeitsplatte aus Edelstahl, wie in der Grossküche (gastro.py), aber mit halb so vielen Dreiecken: 1.0 breit (x), 0.8 tief (y), 0.045 dick, die Oberseite schaut nach +z, unten bei y = 0. rand 0.1."""
    if b.hoch:
        gastro.stahlplatte(b)
        return
    with vorne(b, 0.4):
        mit(b, gastro.BLECH('x', 0.27))
        b.zug([(0, 0, 's'), (0, 0.045, 's')], Rechteck(0.5, 0.4), wichtig=0.6)
        t = lambda e, r: [0, r / (2 * e), 1 - r / (2 * e), 1]
        b.flaeche(lambda x, y: np.stack([(x - 0.5) * 1.0, np.full(np.shape(x), 0.045), (0.5 - y) * 0.8], -1), t(0.5, 0.1), t(0.4, 0.1), fein=(4, 4), wichtig=1.1)


@S.modell(kachel=224, aus=0.008, ao=0.08, offen=0.7)
def becken(b):
    """Das Spülbecken zum Einlegen, wie in der Grossküche (gastro.py): Öffnung 0.74 × 0.68, der Rand rundum 0.03 breiter, 0.22 tief, liegt wie eine Platte."""
    gastro.becken(b)


@S.modell(kachel=144, aus=0.005, offen=0.3)
def reling(b):
    """0.6 m Messingreling für die Kante einer Arbeitsfläche: Sie hält, was in der Kurve rutscht. Ein Pfosten in der Mitte, der Lauf bei y = 0.055. Der Raum reiht sie aneinander."""
    mit(b, MESSING)
    b.rohr([(-0.3, 0.055, 0), (0.3, 0.055, 0)], 0.0105, 6, zu='keins')
    b.dreh([(0.0185, 0, 's'), (0.0085, 0.013, 'g'), (0.0085, 0.037, 'g'), (0.018, 0.053, 'g'), (0, 0.073)], 6, nur='spiel')
    b.dreh([(0.0185, 0, 's'), (0.0165, 0.007, 'g'), (0.0075, 0.014, 'g'), (0.0075, 0.038, 'g'), (0.0165, 0.049, 'g'), (0.0165, 0.062, 'g'), (0, 0.073)], 6, nur='hoch')
    if b.hoch:
        for s in (-1, 1):
            b.rohr([(s * 0.018, 0.055, 0), (s * 0.03, 0.055, 0)], 0.0125, 24, nur='hoch')


@S.modell(kachel=320, aus=0.01, offen=0.3)
def haube(b):
    """Die Dunsthaube über dem Herd: 1.8 breit (die Mitte bei x = 0), 0.62 tief, 0.46 hoch, unten bei y = 0. Petrolgrün, Messingkanten mit Nieten."""
    lack = ('kunststoff', dict(farbe=PETROL, rau=0.27))
    wm = lambda stoff, **k: Wechsel(stoff[0], **stoff[1], **k)
    u = Rechteck(0.9, 0.31, 0, 1, 0, 0.31)
    b.mit('stahl', strich='x', rau=0.35, alt=0.5, farbe=0x8f8a84)
    b.zug([('zu', 0.012), wm(MESSING), (-0.02, 0.012, 's'), (-0.02, 0, 's'), (0.006, 0, 'g'), (0.01, 0.01, 'g'), (0.004, 0.02, 's'), wm(lack), (0, 0.02, 's'), (0, 0.1, 's'), wm(MESSING), (0.007, 0.101, 'g'), (0.009, 0.111, 'g'), (0, 0.12, 's'), wm(lack), (-0.02, 0.12, 's')], u)
    mit(b, lack)
    B, T, y0, y1, bo, to = 0.885, 0.605, 0.118, 0.46, 0.42, 0.3
    viereck(b, (-B, y0, T), (B, y0, T), (bo, y1, to), (-bo, y1, to))
    viereck(b, (-B, y0, 0), (-B, y0, T), (-bo, y1, to), (-bo, y1, 0))
    viereck(b, (B, y0, T), (B, y0, 0), (bo, y1, 0), (bo, y1, to))
    if not b.hoch:
        return
    mit(b, MESSING)
    for s in (-1, 1):      # Leisten auf den Graten, dazwischen eine Ader
        b.rohr([(s * B, y0, T), (s * bo, y1, to)], 0.0105, 16, nur='hoch')
        b.rohr([(s * B, y0, 0.012), (s * bo, y1, 0.012)], 0.009, 16, nur='hoch')
    f = lambda x, t: (x, y0 + (y1 - y0) * t, T + (to - T) * t)
    for s in (-1, 1):
        b.rohr([f(s * 0.3, 0), f(s * 0.142, 1)], 0.007, 16, nur='hoch')
    b.rohr([f(-bo, 0.985), f(bo, 0.985)], 0.0105, 16, nur='hoch')
    for x in np.linspace(-0.84, 0.84, 13):
        with vorne(b, 0.06, 0.62, x):
            niete(b, 0.0125, 0.7)
    for s in (-1, 1):
        for z in (0.1, 0.24, 0.38, 0.52):
            with b.lage():
                b.schieb(s * 0.9, 0.06, z).drehZ(-s * P2)
                niete(b, 0.0125, 0.7)
    for x in np.linspace(-0.6, 0.6, 5):      # die Filter unten
        b.mit('farbe', farbe=0x3a3632, rau=0.6, metall=0.6)
        for j in range(7):
            b.kasten(x - 0.13, 0.0095, 0.09 + j * 0.065, x + 0.13, 0.0125, 0.125 + j * 0.065, 0, nur='hoch')


@S.modell(kachel=320, aus=0.005, offen=0.12)
def gewuerzbord(b):
    """Wandbord aus Nussbaum: 0.72 breit, 0.15 tief, die Oberseite bei y = 0, vorne ein Messinggeländer; darauf drei Porzellandosen und drei aus Messing. Darunter (y = −0.08, z = 0.1) eine Stange für Haken."""
    mit(b, HOLZ('x'))
    b.kasten(-0.36, -0.024, 0, 0.36, 0, 0.15, 0.003)
    mit(b, MESSING)
    b.rohr([(-0.35, 0.042, 0.142), (0.35, 0.042, 0.142)], 0.0055, 5, zu='keins')
    for x in (-0.35, 0, 0.35):
        b.rohr([(x, -0.002, 0.142), (x, 0.052, 0.142)], 0.0066, 4, zu='ende')
    b.rohr([(-0.36, -0.08, 0.1), (0.36, -0.08, 0.1)], 0.0085, 6)
    for s in (-1, 1):
        b.rohr([(s * 0.3, -0.13, 0.006), (s * 0.3, -0.08, 0.05), (s * 0.3, -0.078, 0.1), (s * 0.3, -0.022, 0.13)], 0.0075, 4, zu='keins')
    for x, r, h in ((-0.275, 0.049, 0.125), (-0.165, 0.044, 0.1), (-0.065, 0.044, 0.1)):
        with b.bei(x, 0, 0.068):
            b.mit('porzellan', farbe=0xf6f0e2)
            blank = Wechsel(*MESSING[:1], **MESSING[1])
            b.dreh([(r * 0.98, 0, 's'), (r, h * 0.86, 'g'), (r * 0.88, h, 's'), blank, (r * 0.86, h + 0.016, 'g'), (r * 0.27, h + 0.024, 'g'), (0, h + 0.042)], 9, nur='spiel')
            b.dreh([(r * 0.92, 0, 's'), (r, 0.01, 'g'), (r, h * 0.86, 'g'), (r * 0.82, h, 's'), blank, (r * 0.9, h + 0.002, 's'), (r * 0.86, h + 0.016, 'g'), (r * 0.25, h + 0.022, 'g'), (r * 0.24, h + 0.036, 'g'), (0, h + 0.042)], 10, nur='hoch')
            if b.hoch:
                b.mit('farbe', farbe=0x23546a, rau=0.3)
                for y in (h * 0.2, h * 0.76):
                    b.dreh([(r + 0.0002, y - 0.0022, 's'), (r + 0.0008, y, 'g'), (r + 0.0002, y + 0.0022, 's')], 64, nur='hoch')
                with b.bei(0, h * 0.48, 0):
                    schrift(b, {-0.275: 'MEHL', -0.165: 'SALZ', -0.065: 'TEE'}[x], 0.019, 0.0008, rund=r)
    for x, r, h in ((0.055, 0.04, 0.062), (0.15, 0.04, 0.062), (0.262, 0.05, 0.085)):
        with b.bei(x, 0, 0.068):
            b.mit('messing', rau=0.22, alt=0.5)
            b.dreh([(r * 1.02, 0, 's'), (r * 1.05, h * 0.99, 's'), (0, h + 0.002)], 8, nur='spiel')
            b.dreh([(r, 0, 's'), (r, h * 0.72, 's'), (r * 1.06, h * 0.73, 's'), (r * 1.06, h * 0.97, 'v'), (r * 0.96, h, 'n'), (0, h + 0.002)], 9, nur='hoch')


@S.modell(kachel=256, aus=0.004, offen=0.4)
def tellerstaender(b):
    """Tellerständer aus Messingdraht: 0.36 breit, 0.2 tief, 0.19 hoch, steht auf y = 0. Darin fünf weisse Teller, die nach links schauen."""
    mit(b, MESSING)
    for z in (0.02, 0.18):
        b.rohr([(-0.18, 0.018, z), (0.18, 0.018, z)], 0.006, 5)
        b.rohr([(-0.175, 0.105, z), (0.175, 0.105, z)], 0.006, 5, zu='keins')
    for s in (-1, 1):
        for z in (0.02, 0.18):
            b.rohr([(s * 0.175, 0, z), (s * 0.175, 0.118, z)], [0.009, 0.0065], 5, zu='ende')
        b.rohr([(s * 0.175, 0.105, 0.02), (s * 0.175, 0.105, 0.18)], 0.006, 5, zu='keins')
        b.rohr([(s * 0.175, 0.03, 0.02), (s * 0.175, 0.03, 0.18)], 0.005, 4, zu='keins')
    b.mit('porzellan', farbe=0xf8f3e8)
    r = 0.094
    for i in range(5):
        with b.lage():
            b.schieb(-0.118 + i * 0.058, 0.026 + r, 0.1).drehZ(P2 - 0.2)      # die Schauseite (+y) schaut nach links
            if i == 0 or i == 4 or b.hoch:
                b.dreh([(0, 0), (r * 0.56, 0, 'g'), (r, 0.012, 's'), (r * 0.985, 0.0155, 'g'), Wechsel(wichtig=1.2), (r * 0.62, 0.006, 'g'), (0, 0.004)], 12)
            else:
                b.dreh([(r * 0.56, 0, 'g'), (r, 0.012, 's'), (r * 0.985, 0.0155, 'g'), (r * 0.62, 0.006, 's')], 12)
            if b.hoch:
                b.mit('farbe', farbe=0x23546a, rau=0.2)
                b.dreh([(r * 0.9, 0.0136, 's'), (r * 0.88, 0.0138, 'g'), (r * 0.86, 0.0126, 's')], 64, nur='hoch')
                b.mit('porzellan', farbe=0xf8f3e8)


@S.modell(kachel=144, aus=0.006, offen=0.55)
def streifentuch(b):
    """Ein weisses Tuch mit blauen Streifen über einer Stange: 0.24 breit, hängt von y = 0 (der Stange, Halbmesser 1.2 cm) 0.34 herab, hinten 0.12."""
    k = np.array([[-0.34, 0.024], [-0.16, 0.021], [-0.03, 0.0175], [0.0, 0.0155], [0.0155, 0.0], [0.0, -0.0155], [-0.12, -0.015]])
    t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(k, axis=0), axis=1))]); t = t / t[-1]
    y, z = kurve(t, k[:, 0]), kurve(t, k[:, 1])

    def tuch(u, v, mehr=0.0):
        falte = 0.0075 * np.sin(u * TAU * 1.5 + 0.6) * np.clip(1 - v / t[3], 0, 1)
        return np.stack([(u - 0.5) * (0.24 - 0.012 * np.sin(v * math.pi)), y(v), z(v) + falte + mehr], -1)
    b.mit('tuch', farbe=0xf7f1e4, rau=0.85, faden=420)
    b.flaeche(tuch, 4, [0, t[2], t[3], t[4], t[5], 1], fein=(64, 90))
    if b.hoch:
        b.mit('tuch', farbe=0x2f62a0, rau=0.85, faden=420)
        for a, c in ((0.035, 0.05), (0.057, 0.063), (0.07, 0.076)):
            b.flaeche(lambda u, v, a=a, c=c: tuch(u, (a + (c - a) * v) / 0.5, 0.0009), 8, 1, fein=(64, 3), nur='hoch')


# ---------- Tafeln und Schilder ----------
def _tafel(b, bx, by, malen):
    """Emailtafel im Messingrahmen, halbe Masse bx × by um den Ursprung, schaut nach +z. malen(z) bemalt die Fläche bei z."""
    with vorne(b):
        u = Rechteck(bx, by)
        mit(b, MESSING)
        b.zug([(0, 0, 's'), (0, 0.02, 'g'), (-0.009, 0.029, 'g'), (-0.02, 0.026, 'g'), (-0.026, 0.016, 's')], u)
        b.mit('email', farbe=0x143f4c, rau=0.14, abrieb=0.05)
        b.zug([(-0.025, 0.016, 's'), ('zu', 0.016)], u)
        if b.hoch:
            for sx in (-1, 1):
                for sy in (-1, 1):
                    with b.bei(sx * (bx - 0.045), 0.016, sy * (by - 0.045)):
                        schraube(b, 0.0085, sx + sy * 0.6)
    if b.hoch:
        malen(0.0162)


@S.modell(kachel=352, aus=0.006, offen=0.55)
def tafelrestaurant(b):
    """Emailtafel «Restaurant Panorama» mit dem Wappen: 1.0 × 0.62, die Mitte im Ursprung."""
    def malen(z):
        wort(b, 0xf6ead0, 'RESTAURANT', 0, 0.02, z, 0.098, 0.8)
        wort(b, GOLD, 'PANORAMA', 0, -0.125, z, 0.075, 0.62)
        for s in (-1, 1):
            strich(b, GOLD, [(s * 0.05, -0.055), (s * 0.4, -0.055)], 0.003, z)
            strich(b, GOLD, [(s * 0.36, -0.125), (s * 0.42, -0.125)], 0.003, z)
        bild(b, GOLD, [(0, -0.067), (0.022, -0.055), (0, -0.043), (-0.022, -0.055)], z)
        b.mit('messing', rau=0.18, alt=0.25)
        with b.bei(0.01, 0.17, z + 0.001):
            ente(b, True, breit=0.165, dick=0.02)
        for a, r in ((0.045, 0.0028), (0.056, 0.0014)):
            x, y = 0.5 - a, 0.31 - a
            strich(b, GOLD, [(-x, -y), (x, -y), (x, y), (-x, y), (-x, -y)], r, z, eckig=True)
    _tafel(b, 0.5, 0.31, malen)


@S.modell(kachel=352, aus=0.006, offen=0.55)
def tafelstrecke(b):
    """Emailtafel «Alpenlinie» mit der Strecke unter den Bergen: 1.0 × 0.62, die Mitte im Ursprung."""
    def malen(z):
        bild(b, 0x2f7387, [(-0.44, -0.24), (0.44, -0.24), (0.44, -0.12), (0.3, -0.02), (0.19, -0.09), (0.05, 0.035), (-0.1, -0.07), (-0.24, 0.02), (-0.44, -0.11)], z, 0.0004)
        for x, y, g in ((0.05, 0.035, 1.0), (-0.24, 0.02, 0.8), (0.3, -0.02, 0.8)):      # Schnee auf den Gipfeln
            bild(b, 0xf6f1e4, [(x, y + 0.001), (x - 0.062 * g, y - 0.052 * g), (x - 0.028 * g, y - 0.04 * g), (x - 0.004 * g, y - 0.058 * g), (x + 0.024 * g, y - 0.04 * g), (x + 0.066 * g, y - 0.056 * g)], z + 0.0004, 0.0005)
        wort(b, 0xf6ead0, 'ALPENLINIE', 0, 0.165, z, 0.092, 0.78)
        wort(b, GOLD, 'WAGEN 7', 0, 0.078, z, 0.042, 0.4)
        strich(b, GOLD, [(-0.36, -0.165), (0.36, -0.165)], 0.0085, z + 0.0008)
        for i in range(-2, 3):
            r = 0.031 if i == 0 else 0.022
            for q, f in ((r, 0xf6ead0), (r * 0.62, 0xb8322a if i == 0 else 0x143f4c)):
                bild(b, f, [(i * 0.18 + q * math.cos(a), -0.165 + q * math.sin(a)) for a in np.arange(28) / 28 * TAU], z + 0.0012 + (0.0008 if q < r else 0))
        for a, r in ((0.045, 0.0028), (0.056, 0.0014)):
            x, y = 0.5 - a, 0.31 - a
            strich(b, GOLD, [(-x, -y), (x, -y), (x, y), (-x, y), (-x, -y)], r, z, eckig=True)
    _tafel(b, 0.5, 0.31, malen)


def _schildchen(b, breit, text):
    """Schmales Schild über einer Tür: 0.13 hoch, um den Ursprung."""
    with vorne(b):
        u = Rechteck(breit / 2, 0.065, 0.02, 1)
        mit(b, MESSING)
        b.zug([(0, 0, 's'), (0, 0.012, 'g'), (-0.006, 0.0165, 'g'), (-0.0135, 0.012, 's')], u)
        b.mit('email', farbe=0x23334b, rau=0.15, abrieb=0.05)
        b.zug([(-0.0125, 0.012, 's'), ('zu', 0.012)], u)
    if b.hoch:
        b.mit('messing', rau=0.18, alt=0.1)
        with b.bei(0, 0, 0.0122):
            schrift(b, text, 0.058, 0.0011, breit=breit - 0.11)
        for s in (-1, 1):
            with vorne(b, 0, 0.0122, s * (breit / 2 - 0.032)):
                schraube(b, 0.0065, 0.5 * s)


@S.modell(kachel=192, aus=0.005, offen=0.55)
def schildspeisewagen(b):
    """Schild «SPEISEWAGEN»: 0.82 × 0.13."""
    _schildchen(b, 0.82, 'SPEISEWAGEN')


@S.modell(kachel=144, aus=0.005, offen=0.55)
def schildkueche(b):
    """Schild «KÜCHE»: 0.46 × 0.13."""
    _schildchen(b, 0.46, 'KÜCHE')


@S.modell(kachel=144, aus=0.005, offen=0.55)
def schildgepaeck(b):
    """Schild «GEPÄCK»: 0.5 × 0.13."""
    _schildchen(b, 0.5, 'GEPÄCK')


@S.modell(kachel=256, aus=0.012, offen=0.25)
def brotkorb(b):
    """Der Brotkorb: Halbmesser 0.235, 0.14 hoch, geflochten, darin ein Leinentuch und acht Brötli mit einem Kreuz."""
    aussen = kurve([0, 0.05, 0.14], [0.175, 0.218, 0.232])
    b.mit('holz', farbe=0xb98a48, maser='y', rau=0.7)
    b.dreh([(0.17, 0, 's'), (0.216, 0.05, 'g'), (0.232, 0.128, 's'), Wechsel(wichtig=0.9), (0.242, 0.137, 'g'), (0.232, 0.147, 'g'), (0.215, 0.14, 's')], 16)
    if b.hoch:
        n = 30
        for j in range(8):      # Ruten rundum, abwechselnd vor und hinter den Staken
            y = 0.012 + j * 0.0152
            r = float(aussen(y))
            w = np.linspace(0, TAU, n * 6 + 1)
            b.mit('holz', farbe=(0xc79a54, 0xb98a46, 0xa8793a)[j % 3], maser='x', rau=0.6)
            b.rohr([(math.cos(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2))), y, math.sin(a) * (r + 0.0035 * math.cos(n / 2 * a + math.pi * (j % 2)))) for a in w], 0.0078, 8, zu='keins', eckig=True, nur='hoch')
        b.mit('holz', farbe=0xc79a54, maser='x', rau=0.6)
        for k in range(2):      # der Zopf am Rand
            b.rohr([(math.cos(a) * (0.23 + 0.0065 * math.cos(20 * a + k * math.pi)), 0.1385 + 0.0065 * math.sin(20 * a + k * math.pi), math.sin(a) * (0.23 + 0.0065 * math.cos(20 * a + k * math.pi))) for a in np.linspace(0, TAU, 241)], 0.0075, 8, zu='keins', eckig=True, nur='hoch')
    mit(b, LEINEN)
    welle = lambda u, v: np.stack([np.cos(u * TAU) * (0.06 + 0.158 * v), 0.052 + 0.082 * v ** 2 + 0.006 * np.sin(u * TAU * 7) * v, -np.sin(u * TAU) * (0.06 + 0.158 * v)], -1)
    b.flaeche(welle, 14, [0, 0.6, 1], fein=(168, 20), zu_u=True, wende=True)
    for i in range(8):
        w, d = i * 2.4, 0.115 if i < 5 else 0.05
        with b.lage():
            b.schieb(math.cos(w) * d, 0.092 if i < 5 else 0.137, math.sin(w) * d).drehY(w * 1.7).drehX(0.12 * (i % 3 - 1)).mass(1, 0.72, 0.9)
            b.mit('keramik', farbe=(0xd9a052, 0xe3b468, 0xcf9244)[i % 3], rau=0.5)
            b.kugel(0.06, 8, 4, von=-0.2)
            if b.hoch:      # das Kreuz, hell aufgesprungen
                b.mit('farbe', farbe=0xf3dcae, rau=0.8)
                for q in (0, 1):
                    with b.lage():
                        b.drehY(q * P2)
                        b.rohr([(0.0604 * math.sin(a), 0.0604 * math.cos(a), 0) for a in np.linspace(-0.75, 0.75, 15)], [0.001 + 0.0045 * math.cos(a / 0.75 * P2) for a in np.linspace(-0.75, 0.75, 15)], 10, nur='hoch')
