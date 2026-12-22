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


def _umriss(spline, fein=5):
    """Ein Umriss einer Schrift als Streckenzug (x, y)."""
    from mathutils.geometry import interpolate_bezier
    q, aus = spline.bezier_points, []
    for i, p in enumerate(q):
        n = q[(i + 1) % len(q)]
        sehne, h, k = n.co - p.co, p.handle_right - p.co, n.handle_left - n.co
        gerade = all(abs(sehne.x * w.y - sehne.y * w.x) < 1e-4 * max(sehne.length, 1e-6) for w in (h, k))
        aus += [p.co.xy[:]] if gerade else [w.xy[:] for w in interpolate_bezier(p.co, p.handle_right, n.handle_left, n.co, fein + 1)[:-1]]
    p = np.array(aus, float)
    return p[np.linalg.norm(p - np.roll(p, 1, 0), axis=1) > 1e-6]


def _gefuellt(ringe):
    """Füllt die Umrisse eines Zeichens: innen ist, was die Umrisse zusammen nicht null Mal umlaufen. So dürfen sie sich auch überlappen. → (Ecken, Dreiecke gegen den Uhrzeiger)"""
    from mathutils import Vector
    from mathutils.geometry import delaunay_2d_cdt
    e = np.concatenate(ringe)
    kanten, ab = [], 0
    for r in ringe:
        kanten += [(ab + j, ab + (j + 1) % len(r)) for j in range(len(r))]
        ab += len(r)
    v, _, f, *_ = delaunay_2d_cdt([Vector(q) for q in e], kanten, [], 0, 1e-6)
    v, f = np.array([q[:] for q in v]), np.array(f, int)
    m = v[f].mean(1)
    zahl = np.zeros(len(f), int)
    for r in ringe:
        a, b = r, np.roll(r, -1, 0)
        for p, q in zip(a, b):
            quer = (q[0] - p[0]) * (m[:, 1] - p[1]) - (m[:, 0] - p[0]) * (q[1] - p[1])
            zahl += ((p[1] <= m[:, 1]) & (q[1] > m[:, 1]) & (quer > 0)).astype(int) - ((p[1] > m[:, 1]) & (q[1] <= m[:, 1]) & (quer < 0)).astype(int)
    f = f[zahl != 0]
    d = v[f]
    kehr = np.cross(d[:, 1] - d[:, 0], d[:, 2] - d[:, 0]) < 0
    f[kehr] = f[kehr][:, ::-1]
    return v, f


def _buchstaben(text, fett, sperr):
    """Netz eines Schriftzugs: 1 hoch, mittig um den Ursprung, liegt in der Ebene z = 0 und ist 1 dick.
    Gefüllt wird sie hier (_gefuellt): In der Schrift des Spiels überlappen sich die Striche eines Buchstabens, und dort liesse Blender selbst Löcher.
    Fett wird sie, indem sie mit acht leicht verschobenen Kopien verschmilzt: Nach aussen geschobene Umrisse überschneiden sich an den Serifen und fransen aus."""
    k = (text, fett, sperr)
    if k not in _schrift:
        import bpy
        c = bpy.data.curves.new('schrift', 'FONT')
        c.font = bpy.data.fonts.load(SCHRIFTART, check_existing=True)
        c.body, c.space_character = text, sperr
        o = bpy.data.objects.new('schrift', c)
        bpy.context.scene.collection.objects.link(o)
        zeichen = {}
        for s in o.to_curve(bpy.context.evaluated_depsgraph_get()).splines:
            zeichen.setdefault(s.character_index, []).append(_umriss(s))
        o.to_curve_clear()
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.curves.remove(c)
        v, f, n = [], [], 0
        for ringe in zeichen.values():
            ringe = [r for r in ringe if len(r) > 2]
            if not ringe:
                continue
            gross = max(ringe, key=lambda r: np.ptp(r[:, 0]) * np.ptp(r[:, 1]))      # der äussere Umriss gibt die Richtung vor
            if (gross[:, 0] * np.roll(gross[:, 1], -1) - np.roll(gross[:, 0], -1) * gross[:, 1]).sum() < 0:
                ringe = [r[::-1] for r in ringe]
            if fett:
                ringe = ringe + [r + [fett * math.cos(w), fett * math.sin(w)] for w in np.arange(8) / 8 * 2 * math.pi for r in ringe]
            e, d = _gefuellt(ringe)
            m = len(e)
            v += [np.column_stack([e, np.full(m, h)]) for h in (0.5, 0.5, -0.5)]      # oben, und für die Seiten der Rand nochmals oben und unten
            f += [tuple(int(j) + n for j in q) for q in d]
            innen = {(int(q[i - 1]), int(q[i])) for q in d for i in range(3)}
            f += [(n + 2 * m + i, n + 2 * m + j, n + m + j, n + m + i) for i, j in innen if (j, i) not in innen]
            n += 3 * m
        v = np.concatenate(v)
        halt = np.unique(np.concatenate(f))      # nur Ecken, die auch jemand braucht
        neu = np.zeros(len(v), int)
        neu[halt] = np.arange(len(halt))
        v, f = v[halt], [tuple(int(neu[j]) for j in q) for q in f]
        v[:, :2] -= (v[:, :2].min(0) + v[:, :2].max(0)) / 2
        v[:, :2] /= np.ptp(v[:, 1])
        _schrift[k] = (v, f)
    v, f = _schrift[k]
    return v.copy(), f


def schrift(b, text, hoch, tief=0.0006, *, fett=0.014, sperr=1.08, rund=0.0, breit=None):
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
