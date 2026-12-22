# Verzierungen, die an vielen Dingen vorkommen: Schrift, die Ente (das Wappen des Hauses), Nieten, Schrauben, Schilder.
# Fast alles davon gibt es nur im Hochmodell: Im Spiel steckt es im Relief und kostet kein einziges Dreieck.
import math
import os

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
SCHRIFTART = os.path.join(HIER, '..', '..', 'web', 'bitter.woff2')      # die Schrift des Spiels
P2 = math.pi / 2


def bogen(weg, n):
    """Ein weicher Weg mit n Strecken durch die Punkte (Catmull-Rom): für Henkel und Bügel, die man von nah sieht."""
    p = np.asarray(weg, float)
    q = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]])
    aus = []
    for t in np.linspace(0, len(p) - 1, n + 1):
        i = min(int(t), len(p) - 2)
        s = t - i
        a, b, c, d = q[i:i + 4]
        aus.append(0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s ** 2 + (3 * b - a - 3 * c + d) * s ** 3))
    return [tuple(map(float, x)) for x in aus]


def kurve(xs, ys):
    """Weiche Kurve durch Stützpunkte, ohne Überschwinger (monotone kubische Interpolation). → Funktion, die auch ganze Felder nimmt."""
    x, y = np.asarray(xs, float), np.asarray(ys, float)
    h, d = np.diff(x), np.diff(y) / np.diff(x)
    m = np.zeros(len(x))
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1):
        if d[i - 1] * d[i] > 0:
            a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (a + b) / (a / d[i - 1] + b / d[i])

    def f(t):
        t = np.clip(np.asarray(t, float), x[0], x[-1])
        i = np.clip(np.searchsorted(x, t, side='right') - 1, 0, len(x) - 2)
        s = (t - x[i]) / h[i]
        return (1 + 2 * s) * (1 - s) ** 2 * y[i] + s * (1 - s) ** 2 * h[i] * m[i] + s * s * (3 - 2 * s) * y[i + 1] + s * s * (s - 1) * h[i] * m[i + 1]
    return f


_schrift = {}


def _buchstaben(text, fett, sperr):
    """Netz eines Schriftzugs: 1 hoch, mittig um den Ursprung, liegt in der Ebene z = 0 und ist 1 dick."""
    k = (text, fett, sperr)
    if k not in _schrift:
        import bpy
        c = bpy.data.curves.new('schrift', 'FONT')
        c.font = bpy.data.fonts.load(SCHRIFTART, check_existing=True)
        c.body, c.extrude, c.resolution_u, c.offset, c.space_character = text, 0.5, 4, fett, sperr
        o = bpy.data.objects.new('schrift', c)
        bpy.context.scene.collection.objects.link(o)
        m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        v = np.array([p.co[:] for p in m.vertices], float)
        f = [tuple(p.vertices) for p in m.polygons]
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.curves.remove(c)
        bpy.data.meshes.remove(m)
        v[:, :2] -= (v[:, :2].min(0) + v[:, :2].max(0)) / 2
        v[:, :2] /= np.ptp(v[:, 1])
        _schrift[k] = (v, f)
    v, f = _schrift[k]
    return v.copy(), f


def schrift(b, text, hoch, tief=0.0006, *, fett=0.022, sperr=1.08, rund=0.0, breit=None):
    """Erhabene Schrift, mittig um den Ursprung, schaut nach +z. hoch: Höhe der Buchstaben, tief: wie weit sie vorstehen.
    rund: Halbmesser einer Dose um die Hochachse, auf der sie steht (der Ursprung ist dann die Achse). breit: höchstens so breit"""
    if not b.hoch:
        return b
    v, f = _buchstaben(text, fett, sperr)
    h = hoch if breit is None else min(hoch, breit / np.ptp(v[:, 0]))
    v = v * [h, h, 2 * tief]
    if rund:
        w, r = v[:, 0] / rund, rund + v[:, 2]
        v = np.stack([np.sin(w) * r, v[:, 1], np.cos(w) * r], 1)
    return b.netz_roh(v, f)


def ente(b, lorbeer=False, breit=1.0, dick=None, rund=0.0):
    """Die Ente mit Kochmütze, das Wappen des Hauses (wie in raum/teile.js). Blickt nach links, schaut nach +z. Nur im Relief.
    breit: so gross ist sie (Körper etwa 0.6 davon), dick: Mass in z (Vorgabe: wie breit). rund: Halbmesser der Dose, an die sie sich schmiegt (der Ursprung liegt auf dem Blech)"""
    if not b.hoch:
        return b
    dick = breit if dick is None else dick

    def tief(x):      # so weit weicht das Blech dort zurück
        return -(rund - math.sqrt(max(0.0, rund * rund - (x * breit) ** 2))) / dick if rund else 0.0
    with b.lage():
        b.mass(breit, breit, dick)
        _ente(b, lorbeer, tief)
    return b


def _ente(b, lorbeer, tief):
    def ei(x, y, z, r, mx=1.0, my=1.0, mz=1.0, dreh=0.0):
        with b.lage():
            b.schieb(x, y, z + tief(x)).drehZ(dreh).mass(mx, my, mz)
            b.kugel(r, 28, 14, nur='hoch')
    ei(0.06, -0.1, 0, 0.25, 1, 0.62, 0.42)
    ei(0.27, -0.02, 0, 0.11, 1, 0.45, 0.4, 0.6)
    ei(0.1, -0.07, 0.08, 0.15, 1, 0.55, 0.35, 0.12)
    b.rohr([(-0.06, -0.06, tief(0.06)), (-0.12, 0.06, tief(0.12)), (-0.1, 0.16, tief(0.1))], [0.12, 0.08, 0.08], 16, nur='hoch')
    ei(-0.12, 0.19, 0, 0.105)
    ei(-0.23, 0.175, 0, 0.065, 1.3, 0.42, 0.8)
    with b.lage():
        b.schieb(-0.11, 0.27, tief(0.11)).drehZ(-0.08)
        b.dreh([(0, 0), (0.075, 0, 's'), (0.075, 0.08, 's'), (0, 0.08)], 24, nur='hoch')
        for i in range(5):
            w = i / 5 * 2 * math.pi
            ei(math.cos(w) * 0.055, 0.12, math.sin(w) * 0.04, 0.062)
        ei(0, 0.12, 0, 0.075)
    if lorbeer:
        for k in (-1, 1):
            for i in range(6):
                w = -0.85 + i * 0.3
                for a in (-0.55, 0.55):
                    with b.lage():
                        b.mass(k, 1, 1).schieb(math.cos(w) * 0.5, math.sin(w) * 0.5 + 0.02, tief(math.cos(w) * 0.5)).drehZ(w + P2 + a).schieb(0.06, 0, 0).mass(1, 0.42, 0.35)
                        b.kugel(0.07, 16, 8, nur='hoch')
    return b


def niete(b, r=0.007, flach=0.55):
    """Ein Nietenkopf im Ursprung, schaut nach +y. Nur im Relief."""
    with b.lage():
        b.mass(1, flach, 1)
        b.kugel(r, 20, 6, von=0.0, nur='hoch')
    return b


def schraube(b, r=0.007, dreh=0.4, kopf=('messing', {}), schlitz=0x3a2a18):
    """Eine Schlitzschraube im Ursprung, schaut nach +y. Nur im Relief."""
    if not b.hoch:
        return b
    with b.lage():
        b.mit(kopf[0], **kopf[1])
        b.dreh([(0, 0), (r, 0, 's'), (r, r * 0.22, 'g'), (r * 0.8, r * 0.42, 'g'), (0, r * 0.5)], 24, nur='hoch')
        b.drehY(dreh)
        b.mit('farbe', farbe=schlitz, rau=0.7).kasten(-r * 0.86, r * 0.3, -r * 0.13, r * 0.86, r * 0.53, r * 0.13, 0, nur='hoch')
    return b


def schild(b, breit, hoch, text, *, tief=0.0022, grund='rot', rand=None, schrift_hoch=None, dick=0.0009):
    """Das Schild der Hausgeräte: Messingrahmen, Lack, erhabene Schrift. Mittig um den Ursprung, schaut nach +z. Nur im Relief."""
    if not b.hoch:
        return b
    from formen import Rechteck
    r = hoch * 0.46
    rand = rand or hoch * 0.11
    with b.lage():
        b.drehX(P2)      # die Ebene des Schilds schaut jetzt nach +z, sein Umriss liegt in x und −y
        b.mit('messing', rau=0.18, alt=0.2)
        b.zug([(0, -0.001), (0, tief * 0.8, 'g'), (-rand * 0.35, tief, 'g'), (-rand, tief, 's'), (-rand, tief * 0.45, 's'), ('zu', tief * 0.45)], Rechteck(breit / 2, hoch / 2, r, 8), nur='hoch')
        b.mit('lack', farbe=grund, abrieb=0.0, rau=0.2)
        b.zug([(-rand, tief * 0.4), (-rand, tief * 0.55, 's'), ('zu', tief * 0.55)], Rechteck(breit / 2, hoch / 2, r, 8), nur='hoch')
    with b.bei(0, 0, tief * 0.55):
        b.mit('messing', rau=0.16, alt=0.1)
        schrift(b, text, schrift_hoch or hoch * 0.42, dick, breit=breit * 0.8)
    return b
