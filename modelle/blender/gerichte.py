# Die Fotos auf der Speisekarte: jedes Gericht so, wie es auf dem Bild aussieht und nie auf dem Teller («Bestellt» und «Bekommen»).
# Teil A schneidet Gerichte aus den Konzeptbildern aus (AUSSCHNITTE), Teil B baut die übrigen in einem kleinen Fotostudio (GERICHTE): ein Baukasten
# aus Geschirr und Zutaten, ein paar Lampen, ein cremefarbener Grund. Alle Bilder sind 600 × 480, am Rand überall genau GRUND.
#   python modelle/blender/gerichte.py                    alle 32 Bilder nach web/gerichte/
#   python modelle/blender/gerichte.py portion salat      nur diese
#   python modelle/blender/gerichte.py --probe salat      schnell und grob, zum Ausprobieren (nach GERICHTE_PROBEN, sonst in den Ordner für Vorläufiges)
#   python modelle/blender/gerichte.py --bogen            Kontaktbogen der fertigen Bilder, an denselben Ort
# Braucht bpy, numpy und Pillow, sonst nichts. Ein Teller hat den Halbmesser 1, z zeigt nach oben, die Kamera steht vorne (-y) und schaut herab.
# Jedes Gericht ist eine Funktion unter «Gerichte»: Der Tisch merkt sich, wie hoch es wo ist, setz stellt etwas darauf, leg lässt es liegen, wie es fällt.
import io
import math
import os
import sys
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

WURZEL = Path(os.environ.get('GERICHTE_WURZEL') or Path(__file__).resolve().parents[2])
VORLAGEN, ZIEL = WURZEL / 'docs/bilder/orte', WURZEL / 'web/gerichte'
PROBEN = Path(os.environ.get('GERICHTE_PROBEN') or tempfile.gettempdir())
BREIT, HOCH, GRUND = 600, 480, 0xfdf5e9
TELLERBREITE, HOECHSTENS = 0.88, 0.915         # so viel vom Bild füllt ein Gericht: in der Breite, und wenn es hoch ist, in der Höhe
TAU = math.tau


# ---------- Rechnen ----------
def stufe(a, b, x):
    """0 vor a, 1 nach b, dazwischen weich"""
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mische(a, b, t):
    """Farben oder Punkte mischen, t je Punkt"""
    return np.asarray(a, float) + (np.asarray(b, float) - a) * np.asarray(t, float)[..., None]


def linear(c):
    c = np.asarray(c, float)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def anzeige(c):
    c = np.maximum(c, 0)
    return np.where(c <= 0.0031308, 12.92 * c, 1.055 * np.power(c, 1 / 2.4) - 0.055)


def rgb(h): return np.array([h >> 16 & 255, h >> 8 & 255, h & 255], float)
def farbe(h): return linear(rgb(h) / 255)
def weg(*a): return np.stack(np.broadcast_arrays(*a), -1).astype(float)


def rauschen(p, saat=0):
    """Gradientenrauschen, etwa -1 bis 1, für Punkte (…, 3)"""
    p = np.asarray(p, float)
    i = np.floor(p).astype(np.int64)
    f, r = p - i, 0
    u = f ** 3 * (f * (f * 6 - 15) + 10)
    for e in np.ndindex(2, 2, 2):
        q, d = i + e, f - e
        h = (q[..., 0] * 374761393 + q[..., 1] * 668265263 + q[..., 2] * 1440662683 + saat * 982451653) & 0xffffffff
        h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
        h ^= h >> 16
        w, z = (h & 0xffff) / 65536 * TAU, (h >> 16) / 32768 - 1
        s = np.sqrt(np.maximum(1 - z * z, 0))
        r = r + (d[..., 0] * s * np.cos(w) + d[..., 1] * s * np.sin(w) + d[..., 2] * z) * np.where(e, u, 1 - u).prod(-1)
    return r * 1.7


def wolken(p, saat=0, okt=3):
    p = np.asarray(p, float)
    return sum(rauschen(p * 2 ** o + 17.3 * o, saat + o) * 0.5 ** o for o in range(okt)) / (2 - 0.5 ** (okt - 1))


def weich(a, r):
    """Weichzeichner über ein Bild (h, w) oder (h, w, n)"""
    n = max(1, math.ceil(r * 2.6))
    k = np.exp(-0.5 * (np.arange(-n, n + 1) / r) ** 2)
    for achse in (0, 1):
        b = np.pad(a, [(n, n) if i == achse else (0, 0) for i in range(a.ndim)], mode='edge')
        a = sum(g * np.take(b, range(i, i + a.shape[achse]), achse) for i, g in enumerate(k / k.sum()))
    return a


def skaliert(a, b, h, art=Image.LANCZOS):
    return np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32), 'F').resize((b, h), art), float) for i in range(a.shape[2])], 2)


# ---------- Teil A: aus den Konzeptbildern ----------
# Blatt, Kasten um das Gericht, und was sicher dazugehört, obwohl es so hell ist wie der Grund: Ellipsen (Mitte x, y, Halbmesser quer, nach oben, nach unten) und Kästen
AUSSCHNITTE = {
    'schnipo': ('01-Letzte-Ausfahrt', (745, 90, 992, 261), []),
    'wurstsalat': ('01-Letzte-Ausfahrt', (1000, 87, 1240, 261), []),
    'bratwurst': ('02-Chilbi', (742, 89, 968, 256), []),
    'menu1': ('03-Mensa', (731, 90, 983, 263), []),
    'menu2': ('03-Mensa', (996, 89, 1243, 263), []),
    'roestiwurst': ('04-Goldener-Ochsen', (716, 76, 980, 266), []),
    'magronen': ('04-Goldener-Ochsen', (989, 74, 1235, 273), []),
    'roestiei': ('05-Berghuette', (736, 150, 980, 292), [(857.5, 218, 119.5, 65.5, 71)]),
    'fondue': ('05-Berghuette', (1003, 33, 1239, 295), []),
    'torte': ('06-Hochzeit', (748, 12, 967, 292), [(857, 47, 44.5, 8.5, 9), (813, 47, 904, 95), (857, 98, 63, 13, 14), (794, 98, 920, 150), (857, 157, 85, 16, 17), (773, 157, 943, 215)]),
    'happen': ('06-Hochzeit', (986, 87, 1238, 256), []),
    'tomatensuppe': ('07-Speisewagen', (731, 72, 968, 263), [(852.6, 198.6, 113, 10, 62)]),
    'schoggitorte': ('07-Speisewagen', (979, 46, 1237, 271), [(1102, 199, 120, 20, 68.5), (1172, 221, 61, 20, 35)]),
    'steak_kartoffel': ('08-Muncler-Cuisine', (703, 77, 968, 269), []),
}
SCHATTEN = np.array([0.66, 1.0, 1.36])          # Schatten auf dem Grund sind warm: Blau verschwindet zuerst, Rot zuletzt


def flut(karte, x=None, y=None):
    """Der Teil einer Ja-Nein-Karte, der mit (x, y) zusammenhängt, sonst der, den man vom Rand her erreicht."""
    b = Image.new('L', (karte.shape[1] + 2, karte.shape[0] + 2), 255 if x is None else 0)
    b.paste(Image.fromarray(karte.astype(np.uint8) * 255), (1, 1))
    ImageDraw.floodfill(b, (0, 0) if x is None else (int(x) + 1, int(y) + 1), 128)
    return np.asarray(b)[1:-1, 1:-1] == 128


def nachziehen(a):
    """Nach dem Vergrössern: Jeder Bildpunkt rückt ein wenig von der nächsten Kante weg, das macht sie schmal. Danach schärfen, ohne helle Säume."""
    gy, gx = np.gradient(weich(a @ [0.3, 0.55, 0.15], 0.8))
    k = np.hypot(gx, gy)
    ky, kx = np.gradient(weich(k / (k + 9), 1.3))
    h, w = k.shape
    y, x = np.mgrid[0:h, 0:w].astype(float)
    y, x = np.clip(y - np.clip(ky * 9, -1.3, 1.3), 0, h - 1.001), np.clip(x - np.clip(kx * 9, -1.3, 1.3), 0, w - 1.001)
    i, j = y.astype(int), x.astype(int)
    u, v = (y - i)[..., None], (x - j)[..., None]
    b = (a[i, j] * (1 - v) + a[i, j + 1] * v) * (1 - u) + (a[i + 1, j] * (1 - v) + a[i + 1, j + 1] * v) * u
    n = [np.roll(b, (p, q), (0, 1)) for p in (-1, 0, 1) for q in (-1, 0, 1)]
    return np.clip(b + 0.55 * (b - weich(b, 1.4)), np.min(n, 0) - 3, np.max(n, 0) + 3)


def ausschneiden(name):
    blatt, (x0, y0, x1, y1), sicher = AUSSCHNITTE[name]
    a = np.asarray(Image.open(VORLAGEN / blatt / '03-Figuren-und-Gerichte.webp').convert('RGB'), float)
    s = min(BREIT * TELLERBREITE / (x1 - x0), HOCH * HOECHSTENS / (y1 - y0))
    mx, my, r = (x0 + x1) / 2, (y0 + y1) / 2 + 0.08 * (HOCH / s - (y1 - y0)), 24
    X0, Y0, n, m = int(mx - BREIT / s / 2) - r, int(my - HOCH / s / 2) - r, int(BREIT / s) + 2 * r, int(HOCH / s) + 2 * r
    rand = np.concatenate([a[:6, x0:x1], a[-6:, x0:x1]])
    a = a[np.clip(np.arange(Y0, Y0 + m), 0, len(a) - 1)][:, np.clip(np.arange(X0, X0 + n), 0, a.shape[1] - 1)] * (rgb(GRUND) / np.median(rand, (0, 1)))
    w, h = round(n * s), round(m * s)
    g = skaliert(a, w, h)
    x, y = X0 + (np.arange(w) + 0.5) / s, (Y0 + (np.arange(h) + 0.5) / s)[:, None]
    # Hintergrund ist, was man vom Rand her erreicht: heller als der Grund (die Säume um die Dinge) oder ein ruhiger Verlauf in der Farbe der Schatten
    q = np.clip(weich(g, 0.9) / rgb(GRUND), 1e-3, None)
    d = np.maximum(-np.log(q[..., 1]) / SCHATTEN[1], 0)
    fern = np.abs(np.log(q[..., 0]) + d * 0.62) + np.abs(np.log(q[..., 2]) + d * 1.4)
    hinten = (q.min(2) > 0.992) | ((np.hypot(*np.gradient(q.mean(2))) * s < 0.02 + 0.10 * d) & (fern < 0.1 + 0.6 * d) & (q.mean(2) > 0.55))
    for f in sicher:
        hinten &= ((x - f[0]) / f[2]) ** 2 + ((y - f[1]) / np.where(y < f[1], f[3], f[4])) ** 2 > 1 if len(f) == 5 else (x < f[0]) | (x > f[2]) | (y < f[1]) | (y > f[3])
    ding = ~flut(hinten) & (x > x0 - 1) & (x < x1 + 1) & (y > y0 - 2) & (y < y1 + 14)
    ding = ~flut(~flut(ding, (mx - X0) * s, ((y0 + y1) / 2 - Y0) * s))
    fremd = ~flut(hinten) & ~ding & ((x < x0 - 1) | (x > x1 + 1))
    # Schatten ohne das Korn der Vorlage, aber nur der eigene: Beim Nachbarn und weiter weg hört er auf
    frei = (~ding & ~fremd).astype(float)
    schatten = np.minimum(weich(np.minimum(g / rgb(GRUND), 1) * frei[..., None], 2.2) / (weich(frei, 2.2)[..., None] + 1e-6), 1)
    d, f = ding.astype(float), fremd.astype(float)
    nah = np.clip(1 - 1.4 * weich(f, 9) / (weich(d, 9) + 1e-4), 0, 1) * stufe(1.2, 0.3, weich(f, 40) / (weich(d, 40) + 1e-3)) * (frei + ding)
    ox, oy = round((mx - X0) * s - BREIT / 2), round((my - Y0) * s - HOCH / 2)
    aus = np.s_[oy:oy + HOCH, ox:ox + BREIT]
    deckt = stufe(0.25, 0.75, weich(d, 0.8))[..., None]
    return grund(1 - (1 - schatten[aus]) * nah[aus][..., None], 20) * (1 - deckt[aus]) + nachziehen(g)[aus] * deckt[aus]


def grund(schatten, unten=46):
    """Der Grund mit seinem Schatten (1 = keiner). Zum Bildrand hin läuft er genau in GRUND aus, damit man auf der Karte keine Kante sieht; unten: auf so vielen Bildpunkten"""
    h, w = schatten.shape[:2]
    y, x = np.mgrid[0:h, 0:w] + 0.5
    x, y = stufe(2, 46, np.minimum(x, w - x) * BREIT / w), stufe(2, unten, np.minimum(y, h - y) * BREIT / w)
    return rgb(GRUND) * (1 - np.maximum(1 - schatten - 0.008, 0) * (x * y)[..., None])


# ---------- Netze ----------
def netz(name, p, f, stoff, **werte):
    """p: Punkte (…, 3), f: Flächen. werte: farbe (je Punkt oder eine für alle) und Zahlen je Punkt; der Werkstoff holt sie sich als Attribut."""
    import bpy
    p, f = np.asarray(p, np.float32).reshape(-1, 3), np.asarray(f, np.int32)
    q = p[f] - np.append(p[:, :2].mean(0), p[:, 2].min() - 0.5)          # Alle Flächen schauen nach aussen, offene nach oben
    if (q.mean(1) * np.cross(q[:, 2] - q[:, 0], q[:, -1] - q[:, 1])).sum() < 0:
        f = f[:, ::-1]
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(p))
    m.vertices.foreach_set('co', p.ravel())
    m.loops.add(f.size)
    m.loops.foreach_set('vertex_index', f.ravel())
    m.polygons.add(len(f))
    m.polygons.foreach_set('loop_start', np.arange(0, f.size, f.shape[1], dtype=np.int32))
    m.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    m.update(calc_edges=True)
    for n, w in werte.items():
        w = np.asarray(w, np.float32)
        if n == 'farbe':
            w = np.broadcast_to(w.reshape(-1, 3), (len(p), 3))
            m.color_attributes.new(n, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([w, np.ones((len(p), 1), np.float32)], 1).ravel())
        else:
            m.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.broadcast_to(w.ravel(), len(p)).copy())
    m.materials.append(stoff)
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def gitter(n, m, rund=True, mal=1):
    """Vierecke zwischen n Ringen zu m Punkten; mal: so viele Netze dieser Art hintereinander"""
    i, j = np.arange(n - 1)[:, None], np.arange(m if rund else m - 1)[None]
    a, b = i * m + j, i * m + (j + 1) % m
    f = np.stack([a, b, b + m, a + m], -1).reshape(-1, 4)
    return (f[None] + np.arange(mal)[:, None, None] * n * m).reshape(-1, 4)


def drehkoerper(name, profil, stoff, seg=256, **werte):
    """profil: Punkte (Halbmesser, Höhe), von innen nach aussen"""
    p, v = np.asarray(profil, float), np.arange(seg) / seg * TAU
    r, z = p[:, :1], p[:, 1:]
    return netz(name, weg(r * np.cos(v), r * np.sin(v), z), gitter(len(p), seg), stoff, **werte)


def linie(punkte, n):
    """Eine weiche Linie durch die Punkte, n Stellen in gleichen Abständen"""
    p = np.asarray(punkte, float)
    q = np.concatenate([2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]])
    t = np.linspace(0, 1, 32, endpoint=False)[:, None]
    l = np.concatenate([0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(q, q[1:], q[2:], q[3:])] + [p[-1:]])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(l, axis=0), axis=1))])
    return np.stack([np.interp(np.linspace(0, s[-1], n), s, l[:, i]) for i in range(p.shape[1])], 1)


def schlauch(name, bahn, dick, stoff, seg=24, hoch=1.0, oben=(0, 0, 1), **werte):
    """Ein Schlauch entlang einer Bahn (n, 3); dick: Halbmesser, einer oder je Stelle, hoch: so viel höher als breit"""
    k = np.arange(len(bahn))
    u = (1 - np.cos(np.pi * k / k[-1])) / 2 * k[-1]                             # an den Enden dichter, damit sie rund werden
    b, _, n, q = rahmen(np.stack([np.interp(u, k, x) for x in np.asarray(bahn, float).T], 1), oben)
    v = np.arange(seg) / seg * TAU
    r = np.interp(u, k, np.broadcast_to(dick, len(k)))[:, None, None]
    p = b[:, None] + r * (q[:, None] * np.cos(v)[:, None] + n[:, None] * np.sin(v)[:, None] * hoch)
    return netz(name, p, gitter(len(b), seg), stoff, **werte)


def rahmen(bahn, oben=(0, 0, 1)):
    """→ Punkte, Richtung, nach oben, nach der Seite"""
    b = np.asarray(bahn, float)
    t = np.gradient(b, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12
    q = np.cross(np.broadcast_to(oben, b.shape), t)
    q /= np.linalg.norm(q, axis=1)[:, None] + 1e-12
    return b, t, np.cross(t, q), q


def spitz(n, vorne=0.12, hinten=0.12):
    """Dicke entlang eines Schlauchs, der an beiden Enden rund zuläuft (0 bis 1)"""
    u = np.linspace(0, 1, n)
    return np.sqrt(np.clip(1 - np.clip(1 - u / vorne, 0, 1) ** 2, 0, 1) * np.clip(1 - np.clip(1 - (1 - u) / hinten, 0, 1) ** 2, 0, 1))


def dreh(p, w=0.0, kipp=0.0, roll=0.0):
    """Punkte drehen, in Grad: zuerst um die Längsachse x (roll), dann nach oben kippen, dann um die Hochachse"""
    r, k, w = (math.radians(a) for a in (roll, -kipp, w))
    x = np.array([[1, 0, 0], [0, math.cos(r), -math.sin(r)], [0, math.sin(r), math.cos(r)]])
    y = np.array([[math.cos(k), 0, math.sin(k)], [0, 1, 0], [-math.sin(k), 0, math.cos(k)]])
    z = np.array([[math.cos(w), -math.sin(w), 0], [math.sin(w), math.cos(w), 0], [0, 0, 1]])
    return np.asarray(p, float) @ (z @ y @ x).T


# ---------- Werkstoffe ----------
def stoff(name, rau=0.4, lack=0.0, lackrau=0.1, unter=0.0, tief=(0.05, 0.02, 0.01), metall=0.0, glas=0.0, brechung=1.45, relief=(), fest=None, matt=0.5):
    """rau: ohne Zahl zählt der Wert je Punkt. lack: nasse, fettige Haut darüber. unter, tief: so viel Licht geht unter die Haut und so weit (rot, grün, blau).
    relief: Körnung [(Feinheit, Stärke, Höhe)]. fest: eine Farbe für alles, sonst zählt die Farbe je Punkt."""
    import bpy
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t, neu = m.node_tree, m.node_tree.nodes.new
    e = t.nodes['Principled BSDF'].inputs
    for k, w in {'Coat Weight': lack, 'Coat Roughness': lackrau, 'Subsurface Weight': unter, 'Subsurface Radius': tief, 'Subsurface Scale': 1.0,
                 'Metallic': metall, 'Transmission Weight': glas, 'IOR': brechung, 'Specular IOR Level': matt}.items():
        e[k].default_value = w

    def attribut(n, ziel):
        a = neu('ShaderNodeAttribute')
        a.attribute_name = n
        t.links.new(a.outputs['Color' if n == 'farbe' else 'Fac'], ziel)
    if fest is None:
        attribut('farbe', e['Base Color'])
    else:
        e['Base Color'].default_value = (*fest, 1)
    if rau is None:
        attribut('rau', e['Roughness'])
    else:
        e['Roughness'].default_value = rau
    vor = None
    for fein, stark, hoch in relief:
        r, b = neu('ShaderNodeTexNoise'), neu('ShaderNodeBump')
        r.inputs['Scale'].default_value, r.inputs['Detail'].default_value = fein, 3
        b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = stark, hoch
        t.links.new(neu('ShaderNodeTexCoord').outputs['Object'], r.inputs['Vector'])
        t.links.new(r.outputs['Fac'], b.inputs['Height'])
        if vor:
            t.links.new(vor, b.inputs['Normal'])
        vor = b.outputs['Normal']
        t.links.new(vor, e['Normal'])
        t.links.new(vor, e['Coat Normal'])
    return m


def porzellan(fein=True): return stoff('porzellan' if fein else 'steingut', rau=0.32, lack=0.5, lackrau=0.12, unter=0.12, tief=(0.03, 0.022, 0.016), fest=(0.975, 0.890, 0.855) if fein else (0.905, 0.815, 0.785))
def gold(): return stoff('gold', rau=0.30, metall=1.0, lack=0.4, lackrau=0.1, fest=(1.0, 0.74, 0.31))


# ---------- Studio ----------
def lampe(name, ort, ziel, gross, stark, ton=(1, 1, 1), hoch=None):
    import bpy
    from mathutils import Vector
    l = bpy.data.lights.new(name, 'AREA')
    l.shape, l.size, l.energy, l.color = 'RECTANGLE' if hoch else 'DISK', gross, stark, ton
    if hoch:
        l.size_y = hoch
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = ort, (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    return o


def studio():
    """Leerer Raum, Licht, Grund und Kamera"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.008
    c.use_denoising, c.denoiser, c.denoising_input_passes = True, 'OPENIMAGEDENOISE', 'RGB_ALBEDO_NORMAL'
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 12, 5, 5, 10
    c.sample_clamp_indirect, c.blur_glossy, c.caustics_reflective, c.caustics_refractive = 6, 0.5, False, False
    try:                      # die Grafikkarte ist viermal schneller; ohne geht es auch
        v = bpy.context.preferences.addons['cycles'].preferences
        v.compute_device_type = 'METAL'
        v.get_devices()
        for d in v.devices:
            d.use = d.type == 'METAL'
        c.device = 'GPU'
    except TypeError:
        pass
    s.render.threads_mode, s.render.threads = 'FIXED', 5
    s.view_settings.view_transform, s.render.film_transparent = 'Standard', True
    b = s.render.image_settings
    b.file_format, b.color_mode, b.color_depth = 'OPEN_EXR', 'RGBA', '32'
    s.world = w = bpy.data.worlds.new('himmel')
    w.use_nodes = True
    h = w.node_tree.nodes['Background'].inputs
    h[0].default_value, h[1].default_value = (1.0, 0.90, 0.81, 1), 0.28
    lampe('haupt', (-1.5, 1.3, 6.4), (0, 0, 0.1), 3.2, 330, (1, 0.975, 0.95))
    lampe('vorne', (-3.0, -6.5, 3.6), (0, 0, 0.1), 4.0, 62, (1, 0.93, 0.86))
    lampe('hinten', (3.6, 4.6, 2.6), (0, 0, 0.2), 2.0, 75, (1, 0.92, 0.82))
    lampe('fenster', (-2.9, -0.6, 5.0), (0, 0, 0.1), 1.1, 55, hoch=1.5).visible_diffuse = False         # nur für die Glanzlichter
    netz('grund', [[-30, -30, 0], [30, -30, 0], [30, 30, 0], [-30, 30, 0]], [[0, 1, 2, 3]], stoff('grund', rau=1.0, matt=0, fest=farbe(0xf6e4cf)))
    k = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    s.collection.objects.link(k)
    s.camera = k


def glanzhimmel():
    """Was sich im Silber spiegelt: ein Raum mit dunklem Horizont, heller Decke und zwei Fenstern. Auf das Licht selbst hat er keinen Einfluss."""
    import bpy
    w, h = np.meshgrid((np.arange(1024) + 0.5) / 1024 * 360 - 180, (np.arange(512) + 0.5) / 512 * 180 - 90)          # Grad: 0 = von vorn gesehen rechts, 90 = hinten; Höhe
    w = (180 - w + 180) % 360 - 180
    hoehe = [-90, -42, -14, -2, 6, 22, 42, 66, 90]
    c = np.interp(h, hoehe, [0.22, 0.44, 0.30, 0.13, 0.11, 0.18, 0.44, 0.78, 0.93])[..., None] * np.array([1.04, 1.0, 0.95])
    for mitte, breit, unten, oben, hell in ((158, 25, 14, 62, 2.6), (22, 15, 16, 50, 1.1), (-100, 34, 30, 58, 0.7)):
        d = np.abs((w - mitte + 180) % 360 - 180)
        fenster = stufe(breit + 2, breit - 2, d) * stufe(unten - 2, unten + 2, h) * stufe(oben + 2, oben - 2, h)
        c = c + fenster[..., None] * hell * np.array([1.0, 0.96, 0.90])
    b = bpy.data.images.new('raum', 1024, 512, float_buffer=True)
    b.colorspace_settings.name = 'Non-Color'
    b.pixels.foreach_set(np.concatenate([c, np.ones((512, 1024, 1))], -1).astype(np.float32).ravel())
    t = bpy.context.scene.world.node_tree
    art, mix, zwei, bild = (t.nodes.new(f'ShaderNode{n}') for n in ('LightPath', 'MixShader', 'Background', 'TexEnvironment'))
    bild.image = b
    for von, nach in ((bild.outputs[0], zwei.inputs[0]), (art.outputs['Is Glossy Ray'], mix.inputs[0]), (t.nodes['Background'].outputs[0], mix.inputs[1]),
                      (zwei.outputs[0], mix.inputs[2]), (mix.outputs[0], t.nodes['World Output'].inputs[0])):
        t.links.new(von, nach)
    for n in ('haupt', 'vorne', 'hinten', 'fenster', 'teller', 'grund'):          # Porzellan im Silber sähe aus wie Porzellan
        bpy.data.objects[n].visible_glossy = False


def kamera(neigung=44, abstand=11.0):
    """Blickt schräg von vorne herab und nimmt jedes Gericht gleich gross ins Bild"""
    import bpy
    k, w = bpy.data.objects['kamera'], math.radians(neigung)
    r, o = np.array([0, -math.cos(w), math.sin(w)]), np.array([0, math.sin(w), math.cos(w)])
    p = np.concatenate([punkte(q) for q in bpy.context.scene.objects if q.type == 'MESH' and q.name != 'grund'])
    m = (p.min(0) + p.max(0)) / 2 + r * abstand
    p = np.stack([p[:, 0] - m[0], (p - m) @ o], 1) / ((m - p) @ r)[:, None]
    u, v = p.min(0), p.max(0)
    f = min(TELLERBREITE / (v - u)[0], HOECHSTENS * HOCH / BREIT / (v - u)[1])
    c = (u + v) / 2 * f - [0, 0.08 * (HOCH / BREIT - (v - u)[1] * f)]               # ein wenig über der Mitte: Unten braucht der Schatten Platz
    k.location, k.rotation_euler = m, (math.pi / 2 - w, 0, 0)
    k.data.sensor_width, k.data.lens, k.data.shift_x, k.data.shift_y = 36, 36 * f, *c


def rechnen(b, h, proben):
    import bpy
    s, datei = bpy.context.scene, str(PROBEN / f'gericht-{os.getpid()}.exr')
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples, s.render.filepath = b, h, proben, datei
    bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(datei)
    a = np.empty(b * h * 4, np.float32)
    i.pixels.foreach_get(a)
    bpy.data.images.remove(i)
    os.remove(datei)
    return a.reshape(h, b, 4)[::-1].astype(float)


def belichten(g=2, proben=160):
    """Zwei Bilder: das Gericht allein (mit Deckung) und der Grund mit seinem Schatten, im Verhältnis zum leeren Grund"""
    import bpy
    boden, haupt, neben = bpy.data.objects['grund'], bpy.data.objects['haupt'].data, [bpy.data.objects[n] for n in ('vorne', 'hinten')]
    dinge = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o != boden]
    boden.visible_camera = False
    a = rechnen(BREIT * g, HOCH * g, proben)
    boden.visible_camera, haupt.size = True, haupt.size * 1.7           # Der Schatten kommt nur von oben: weich, und nah am Teller
    for o in neben:
        o.hide_render = True
    for o in dinge:
        o.visible_camera = False
    s = rechnen(BREIT // 2, HOCH // 2, 48)[..., :3]
    for o in dinge:
        o.hide_render = True
    s /= rechnen(BREIT // 2, HOCH // 2, 48)[..., :3]
    for o in [*dinge, *neben]:
        o.hide_render, o.visible_camera = False, True
    haupt.size /= 1.7
    return a.astype(np.float32), s.astype(np.float32)


def entwickeln(a, s):
    """Aus Licht ein Bild: Weiss läuft weich aus, dunkle Stellen werden wärmer, der Grund bekommt genau seine Farbe."""
    h, b = a.shape[:2]
    deckt = np.clip(a[..., 3:], 0, 1)
    x = np.maximum(a[..., :3] / np.maximum(deckt, 1e-4), 0) * [1.04, 1.0, 0.97]
    x = x ** [0.92, 1.0, 1.09]
    x = np.where(x > 0.6, 0.6 + 0.4 * np.tanh((x - 0.6) / 0.4), x)
    y = anzeige(x)
    grau = (y @ [0.3, 0.55, 0.15])[..., None]
    y = np.clip(grau + (y - grau) * 1.04, 0, 1)
    y = np.clip(y + 0.12 * (y - 0.5) * (1 - (2 * y - 1) ** 2), 0, 1) * 255
    d = np.maximum(-np.log(np.clip(s @ [0.2, 0.7, 0.1], 0.02, 1)) - 0.012, 0)[..., None]
    d = np.maximum(skaliert(weich(d, 2.75), b, h, Image.BICUBIC), 0) * 0.86
    boden = grund(anzeige(np.exp(-d * SCHATTEN) * farbe(GRUND)) * 255 / rgb(GRUND))
    y = y * deckt + boden * (1 - deckt)
    if b != BREIT:
        y = skaliert(y, BREIT, HOCH)
        y = y + 0.35 * (y - weich(y, 0.9))
    return y


# ---------- Tisch ----------
def punkte(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)


def rueck(o, x=0.0, y=0.0, z=0.0, mal=1.0):
    o.data.vertices.foreach_set('co', (punkte(o) * mal + [x, y, z]).astype(np.float32).ravel())
    o.data.update()
    return o


class Tisch:
    """Merkt sich, wie hoch es wo ist. Was man darauf legt, schwebt nicht und steckt in nichts."""
    def __init__(self, weit=1.4, zelle=0.008):
        self.weit, self.zelle = weit, zelle
        self.z = np.zeros((int(2 * weit / zelle) + 1,) * 2)

    def feld(self, p): return tuple(np.clip(np.rint((np.asarray(p)[..., :2] + self.weit) / self.zelle).astype(int), 0, len(self.z) - 1).reshape(-1, 2).T)
    def hoehe(self, x, y): return self.z[self.feld(weg(x, y))].reshape(np.broadcast(x, y).shape)

    def sanft(self, r=0.03):
        """Dieselbe Höhe ohne Kanten: So legt sich etwas Weiches darüber."""
        z = weich(np.maximum(self.z, weich(self.z, r / self.zelle)), r / self.zelle / 2)

        def h(x, y):
            u, v = (np.clip((np.asarray(a) + self.weit) / self.zelle, 0, len(z) - 1.001) for a in (x, y))
            i, j = u.astype(int), v.astype(int)
            u, v = u - i, v - j
            return (z[i, j] * (1 - v) + z[i, j + 1] * v) * (1 - u) + (z[i + 1, j] * (1 - v) + z[i + 1, j + 1] * v) * u
        return h

    def dazu(self, o, p=None):
        p = punkte(o) if p is None else p
        n = np.full(self.z.shape, -9.0)
        np.maximum.at(n, self.feld(p), p[:, 2])
        self.z = np.maximum(self.z, np.max([np.roll(n, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)], 0))
        return o

    def setz(self, o, x=0.0, y=0.0, w=0.0, kipp=0.0, roll=0.0, tief=0.004, merken=True, neigung=None):
        """Stellt o an die Stelle (x, y), so gedreht, und senkt es ab, bis es aufliegt. neigung: Steigung in x und y, wie eine schräge Ebene"""
        p = dreh(punkte(o), w, kipp, roll)
        if neigung is not None:
            n = np.array([-neigung[0], -neigung[1], 1.0])
            n /= np.linalg.norm(n)
            v = np.array([-n[1], n[0], 0])
            k = np.array([[0, 0, v[1]], [0, 0, -v[0]], [-v[1], v[0], 0]])
            p = p @ (np.eye(3) + k + k @ k / (1 + n[2])).T
        p += [x, y, 0]
        p[:, 2] += (self.z[self.feld(p)] - p[:, 2]).max() - tief
        o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
        o.data.update()
        return self.dazu(o, p) if merken else o

    def leg(self, o, x=0.0, y=0.0, w=0.0, roll=0.0, tief=0.005, steil=0.8, merken=True):
        """Wie setz, aber das Ding kippt so, wie es von selbst zu liegen käme: mit der Mitte so tief wie möglich."""
        p = dreh(punkte(o), w, 0, roll)
        p = p[np.random.default_rng(1).permutation(len(p))[:2500]]
        d = self.z[self.feld(p + [x, y, 0])] - p[:, 2]
        a, b, um = 0.0, 0.0, steil
        for _ in range(4):
            g = np.linspace(-um, um, 17)
            u, v = (q.ravel() for q in np.meshgrid(np.clip(a + g, -steil, steil), np.clip(b + g, -steil, steil)))
            h = np.array([(d - i * p[:, 0] - j * p[:, 1]).max() + 0.02 * (i * i + j * j) for i, j in zip(u, v)])
            a, b, um = u[h.argmin()], v[h.argmin()], um / 6
        return self.setz(o, x, y, w, 0, roll, tief, merken, (a, b))


# ---------- Baukasten: Geschirr ----------
def teller():
    """Schlicht, mit dickem rundem Rand"""
    p = [(0, 0.050), (0.30, 0.050), (0.58, 0.052), (0.74, 0.060), (0.84, 0.082), (0.885, 0.108), (0.910, 0.132), (0.935, 0.150), (0.962, 0.154), (0.986, 0.142), (1.0, 0.116),
         (0.994, 0.088), (0.960, 0.062), (0.86, 0.036), (0.72, 0.012), (0.64, 0.002), (0.60, 0.0)]
    return drehkoerper('teller', linie(p, 160), porzellan(False))


def goldteller():
    """Fein, mit flacher Fahne und Goldrand"""
    drehkoerper('goldrand', linie([(0.948, 0.137), (0.955, 0.1455), (0.972, 0.1515), (0.992, 0.146), (1.005, 0.129), (1.007, 0.110), (0.998, 0.092), (0.985, 0.084)], 40), gold())
    p = [(0, 0.040), (0.35, 0.040), (0.58, 0.043), (0.655, 0.055), (0.700, 0.082), (0.728, 0.101), (0.76, 0.107), (0.85, 0.121), (0.94, 0.138), (0.972, 0.143), (0.992, 0.134),
         (0.998, 0.115), (0.985, 0.090), (0.93, 0.066), (0.80, 0.034), (0.66, 0.008), (0.60, 0.0)]
    return drehkoerper('teller', linie(p, 180), porzellan())


# ---------- Baukasten: vom Grill und aus dem Fett ----------
def pommes(lang=0.85, dick=0.145, saat=0, braun=0.35, krumm=1.0, n=150, m=96):
    """Längs der x-Achse, Mitte im Ursprung: ein weicher Balken mit Längsfalten, an Kanten und Enden goldbraun"""
    z, k = np.random.default_rng(saat + 100), 0.032 * dick / 0.14
    v, r = np.linspace(0, np.pi / 2, 9), 1 - 2 * k / dick
    s = np.concatenate([[-lang / 2] * 7, -lang / 2 + k * (1 - np.cos(v[1:])), np.linspace(-lang / 2 + k, lang / 2 - k, n)[1:-1], lang / 2 - k + k * np.sin(v[:-1]), [lang / 2] * 7])
    q = np.concatenate([np.linspace(0, r, 8)[:-1], r + (1 - r) * np.sin(v[1:]), np.ones(n - 2), r + (1 - r) * np.cos(v[:-1]), np.linspace(r, 0, 8)[1:]])
    v, e = (np.arange(m) + 0.5) / m * TAU, 2 / z.uniform(3.6, 4.8)
    cx, cy = np.sign(np.cos(v)) * np.abs(np.cos(v)) ** e, np.sign(np.sin(v)) * np.abs(np.sin(v)) ** e
    s, q = (np.repeat(a[:, None], m, 1) for a in (s, q))
    l, ecke = s / lang * 2, np.minimum(np.abs(cx), np.abs(cy)) / np.maximum(np.abs(cx), np.abs(cy))
    y, h = q * cx * dick / 2 * z.uniform(0.98, 1.14), q * cy * dick / 2 * z.uniform(0.88, 1.02)
    y = y + z.uniform(-0.14, 0.14) * h
    rille, fein = wolken(weg(s * 1.6 + saat * 1.7, y * 26, h * 26), saat + 9), wolken(weg(s * 3.5 + saat * 1.7, y * 75, h * 75), saat + 14, 2)
    ende, kopf = stufe(0.40, 0.5, np.abs(s) / lang), np.abs(s) > lang / 2 - k * 0.7
    f = 1 + 0.10 * wolken(weg(s * 1.9 + saat * 3.1, y * 5, h * 5), saat + 3, 2) + z.uniform(-0.09, 0.09) * l - 0.05 * (1 - stufe(0.30, 0.92, ecke)) + (0.062 * rille + 0.014 * fein) * (1 - 0.6 * ende)
    d = z.uniform(-0.16, 0.16) * l
    y, h = (y * np.cos(d) - h * np.sin(d)) * f, (y * np.sin(d) + h * np.cos(d)) * f
    x = s + np.sign(s) * ende * (z.uniform(-0.25, 0.25) * y + 0.006 * wolken(weg(y * 14 + saat, h * 14, np.sign(s) * 3), saat + 5))
    y, h = y + krumm * z.uniform(-0.055, 0.055) * (l ** 2 - 0.33) * lang, h + krumm * z.uniform(-0.030, 0.030) * (l ** 2 - 0.33) * lang
    # innen hell, längs gestreift; Kanten und Enden sind länger im Fett gewesen
    p = weg(x, y, h) + saat * 1.3
    hell, gelb, goldig, br = farbe(0xffdc6c), farbe(0xffc62e), farbe(0xf8990f), farbe(0xd0701a)
    fleck, blase = wolken(p * [3.2, 8, 8], saat + 21), wolken(p * [30, 42, 42], saat + 22)
    c = mische(gelb, hell, stufe(-0.35, 0.40, fleck) * 0.9)
    c = mische(c, goldig, stufe(0.02, 0.42, -rille) * 0.62 * ~kopf + stufe(0.15, 0.55, blase) * 0.18)
    rost = stufe(0.45, 1.0, ecke) * ~kopf * (0.18 + 0.60 * fleck) + 0.55 * stufe(0.80, 1.0, q) * kopf + 0.45 * stufe(0.55, 1.0, ende) * ~kopf + 0.40 * blase + 0.35 * fleck
    c = mische(c, goldig, stufe(0.05, 0.75, rost) * 0.75)
    c = mische(c, br, stufe(0.50, 1.35, rost) * 1.5 * braun)
    haut = stoff('frittiert', rau=0.48, lack=0.18, lackrau=0.25, unter=0.35, tief=(0.060, 0.030, 0.004), relief=[(46, 0.25, 0.008)])
    return netz('pommes', weg(x, y, h) * (1 + 0.012 * blase[..., None] * [0, 1, 1]), gitter(len(s), m), haut, farbe=c)


def bratwurst(lang=1.45, dick=0.178, bogen=0.8, saat=1, streifen=6, n=420, m=200, braun=1.0):
    """Liegt längs der x-Achse, die Enden zum Betrachter hin gebogen (bogen: Winkel im Bogenmass)"""
    k, v = dick * 1.15, np.linspace(0, np.pi / 2, 46)
    s = np.concatenate([-lang / 2 + k * (1 - np.cos(v)), np.linspace(-lang / 2 + k, lang / 2 - k, n)[1:-1], lang / 2 - k + k * np.sin(v)])[:, None]
    r = np.concatenate([np.sin(v), np.ones(n - 2), np.cos(v)])[:, None] * dick
    v = np.arange(m)[None] / m * TAU
    o = weg(s * 1.5, np.cos(v) * 0.5, np.sin(v) * 0.5) + saat * 7.7
    spitze = 1 - np.clip((lang / 2 - np.abs(s)) / (k * 0.9), 0, 1)
    r = r * (1 + 0.030 * rauschen(o * 1.4, saat) + 0.010 * rauschen(o * 5, saat + 1)) * (1 - 0.05 * stufe(0.35, 1, spitze) * (0.5 + 0.5 * np.sin(v * 11 + 3 * rauschen(o * 3, saat + 4))))
    # Vom Grill: Balken mit runden Enden, quer über die Oberseite
    p, grill = weg(s, np.cos(v) * dick, np.sin(v) * dick), 9.0
    for i in range(streifen):
        l = s - (i - (streifen - 1) / 2) * (lang - 1.6 * dick) / streifen - 0.012 * math.sin(i * 2.1 + saat) + 0.2 * (v - 1.75) * dick
        a, b = np.abs(l) - 0.012, np.abs((v - 1.75 + np.pi) % TAU - np.pi) * dick - 0.125 - 0.014 * math.sin(i * 3.7 + saat)
        grill = np.minimum(grill, np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - 0.030)
    grill = grill + 0.010 * wolken(p * 22, saat + 8)
    tief = stufe(0.009, -0.010, grill)
    r = r - 0.0075 * stufe(0.012, -0.014, grill)
    R, w, h = lang / bogen, s / (lang / bogen), r * np.sin(v)
    y = -R + (R + r * np.cos(v)) * np.cos(w) + R * (1 - math.cos(bogen / 2)) * 0.5
    x, h = (R + r * np.cos(v)) * np.sin(w), np.where(h < -dick * 0.85, -dick * 0.85 + (h + dick * 0.85) * 0.3, h)
    # Unten blass, oben geröstet, die Zipfel am dunkelsten
    oben = np.sin(v) + 0.30 * wolken(p * 5, saat + 11) + 0.10 * wolken(p * 24, saat + 12, 2)
    blass, haut, rost, rot, dunkel = farbe(0xeebb93), farbe(0xdd9a66), farbe(0xb8561f), farbe(0x93381a), farbe(0x5a2519)
    blass, haut = (mische(f, rost, max(braun - 1, 0)) for f in (blass, haut))
    c = mische(blass, haut, stufe(-0.7, 0.25, oben))
    c = mische(c, rost, stufe(0.15, 0.85, oben) * 0.90 * braun)
    c = mische(c, rot, stufe(0.25, 1.0, oben + 0.5 * wolken(p * 9 + 5, saat + 13)) * 0.45 * braun)
    c = mische(c, rot, stufe(0.0, 0.9, spitze) * (0.40 + 0.35 * stufe(-0.2, 0.6, oben)))
    c = mische(c, farbe(0xb0602c), stufe(0.28, 0.52, wolken(p * [20, 34, 34] + 9, saat + 17, 2)) * stufe(-0.45, 0.05, oben) * (1 - stufe(0.35, 0.75, oben)) * 0.75)
    c = mische(c, rot * 0.8, stufe(0.045, 0.0, grill) * 0.45)
    c = mische(c, dunkel * (1 + 0.25 * wolken(p * 40, saat + 19, 2))[..., None], tief * 0.95)
    pelle = stoff('wurst', rau=None, lack=0.7, lackrau=0.13, unter=0.28, tief=(0.06, 0.021, 0.009), relief=[(26, 0.12, 0.012), (90, 0.08, 0.004)])
    return netz('wurst', weg(x, y, h), gitter(len(s), m), pelle, farbe=c, rau=0.30 + 0.16 * tief)


def ketchup(t, x, y, r=0.26, hoch=0.12, saat=3, sanft=0.03, n=400, m=800):
    """Ein gespritzter Klecks: unten rund ausgelaufen, darauf eine Schnecke mit Spitze. Er legt sich über das, was darunter ist."""
    q, v = np.linspace(1, 0, n)[:, None], np.arange(m)[None] / m * TAU
    rand = r * (1 + 0.05 * np.sin(3 * v + saat) + 0.035 * np.sin(5 * v + 2 * saat) + 0.02 * np.sin(2 * v))
    g = (2.1 * (1 - q) / 0.94 - v / TAU) % 1
    wulst = np.clip(1 - (2 * g - 1) ** 2, 0, 1) ** 0.6 * stufe(0.12, 0.34, q) * (1 - 0.6 * stufe(0.8, 1, q))
    z = hoch * (0.34 * np.sqrt(np.clip(1 - (1 - np.clip(q / 0.26, 0, 1)) ** 2, 0, 1)) + 0.40 * stufe(0.05, 0.95, q) + 0.24 * wulst + 0.22 * stufe(0.86, 1.0, q))
    z = weich(np.concatenate([z[:, -20:], z, z[:, :20]], 1), 4)[:, 20:-20]          # die Rille der Schnecke ohne Zacken
    px, py = x + rand * (1 - q) * np.cos(v), y + rand * (1 - q) * np.sin(v)
    o = netz('ketchup', weg(px, py, t.sanft(sanft)(px, py) + z - 0.004), gitter(n, m), stoff('ketchup', rau=0.20, lack=1.0, lackrau=0.04, unter=0.18, tief=(0.03, 0.003, 0.002), fest=farbe(0xc21b0b)))
    return t.dazu(o)


# ---------- Baukasten: Brot, Zwiebeln, Saucen ----------
def brothaelfte(lang=1.86, seite=1, saat=0, n=260, m=200):
    """Eine Hälfte des aufgeschnittenen Bürli, längs der x-Achse. seite: 1 hinten (man sieht die Krume), -1 vorne"""
    u, v = np.linspace(-1, 1, n)[:, None], np.arange(m)[None] / m * TAU
    u = np.sin(u * np.pi / 2)
    d = np.clip(1 - np.abs(u) ** 2.7, 0, 1) ** (1 / 2.2)                       # so dick ist es noch, zu den Enden hin
    a, b = (0.265, 0.235) if seite < 0 else (0.265, 0.335)
    y, z = np.cos(v) * a * d, np.sin(v) * b * d
    p = weg(u * lang / 2, y * 1.0, z)
    y, z = y * (1 + 0.05 * wolken(p * 2.6, saat)), z * (1 + 0.06 * wolken(p * 2.2 + 7, saat + 1))
    # aufgeschnitten: Was über die Schnittfläche hinausragt, wird flach
    w = math.radians(35 if seite > 0 else 62)
    ny, nz, h = -seite * math.cos(w), math.sin(w), (0.085 if seite > 0 else 0.14) * (0.55 + 0.45 * d)
    t = y * ny + z * nz - h - 0.010 * wolken(p * 9 + 3, saat + 2)
    ueber = np.where(t > -0.02, t - (-0.02 + 0.02 * np.tanh((t + 0.02) / 0.03)), 0)
    y, z, krume = y - ueber * ny, z - ueber * nz, stufe(-0.004, 0.012, t + 0.006 * wolken(p * 26, saat + 3))
    z = np.where(z < -b * 0.80, -b * 0.80 + (z + b * 0.80) * 0.25, z)
    q = weg(u * lang / 2, y, z)
    # Kruste: oben hell, an den Flanken golden, unten dunkler, mit feinen Bläschen
    k = z / b + 0.25 * wolken(q * 3, saat + 5)
    hell, goldig, br = farbe(0xfbcd7c), farbe(0xf59d30), farbe(0xc9741f)
    c = mische(br, goldig, stufe(-0.95, -0.15, k))
    c = mische(c, hell, stufe(0.15, 1.05, k) * 0.75)
    c = mische(c, br, stufe(0.25, 0.7, wolken(q * [2.5, 5, 5] + 11, saat + 6)) * 0.30)
    poren = wolken(q * 30, saat + 7, 2)
    c = mische(c, farbe(0xffe2a6), stufe(0.36, 0.58, poren) * 0.50)
    c = mische(c, br, stufe(0.38, 0.62, -poren) * 0.30)
    # Krume: hell, mit Löchern und Fetzen
    loch = wolken(q * [13, 24, 24], saat + 8)
    teig = mische(farbe(0xfff0cc), farbe(0xfbe0a8), stufe(-0.35, 0.45, -loch))
    teig = mische(teig, farbe(0xf0c47c), stufe(0.30, 0.70, -loch) * 0.45)
    c = mische(c, teig, krume)
    q = q + (krume * 0.009 * loch + (1 - krume) * 0.004 * poren)[..., None] * [0, ny, nz]
    return netz('brot', q, gitter(n, m), stoff('brot', rau=0.55, lack=0.12, lackrau=0.35, unter=0.25, tief=(0.05, 0.028, 0.012), relief=[(45, 0.16, 0.008)]), farbe=c)


def zwiebelring(t, x, y, r=0.13, saat=0, band=0.055, dick=0.034, art='gebraten', steif=0.75, n=160, m=22):
    """Ein Ring, der sich über das legt, was schon da ist. art: roh, gebraten (goldbraun) oder geschmort (braun glasiert), steif: 1 = starr wie ein Reif, 0 = weich wie ein Band"""
    z, w = np.random.default_rng(saat + 40), np.arange(n) / n * TAU
    rr = r * (1 + 0.10 * np.cos(2 * w + z.uniform(0, 6)) + 0.05 * np.cos(3 * w + z.uniform(0, 6)))
    px, py = x + rr * np.cos(w), y + rr * np.sin(w)
    h = np.max([t.hoehe(px + a * np.cos(w), py + a * np.sin(w)) for a in (-dick, 0, dick)], 0)
    # Die Ebene, auf der ein steifer Reif zu liegen käme; ein weicher sackt dazwischen durch
    u, l = np.meshgrid(np.linspace(-0.8, 0.8, 33), np.linspace(-0.8, 0.8, 33))
    k = (h - u[..., None] * (px - x) - l[..., None] * (py - y)).max(-1) + 0.02 * (u * u + l * l)
    i = np.unravel_index(k.argmin(), k.shape)
    eben = k[i] + u[i] * (px - x) + l[i] * (py - y)
    weicher = np.real(np.fft.ifft(np.fft.fft(h) * np.exp(-0.5 * (np.fft.fftfreq(n, 1 / n) * 0.35) ** 2)))
    h = np.maximum(steif * eben + (1 - steif) * weicher, weicher - 0.01)
    v = np.arange(m) / m * TAU
    e = 0.75
    a, b = np.sign(np.cos(v)) * np.abs(np.cos(v)) ** e * dick / 2, np.sign(np.sin(v)) * np.abs(np.sin(v)) ** e * band / 2
    bauch = 0.014 * (1 - (2 * b / band) ** 2)                                   # eine Schale wölbt sich nach aussen
    schief = 0.25 * np.cos(w + z.uniform(0, 6))[:, None]
    aus = a + bauch + b * schief
    p = weg((px[:, None] + aus * np.cos(w)[:, None]), (py[:, None] + aus * np.sin(w)[:, None]), h[:, None] + band / 2 + b - 0.004)
    p[..., 2] += 0.007 * wolken(p * 14, saat)
    f = wolken(p * 9, saat + 3) + 0.4 * z.uniform(-1, 1)
    rand = np.broadcast_to(stufe(0.55, 1.0, np.abs(2 * b / band)), f.shape)
    if art == 'roh':
        c = mische(farbe(0xfff9f0), farbe(0xa83c78), 0.10 * rand + 0.85 * stufe(0.35, 1.0, a / dick * 2))
    elif art == 'geschmort':
        c = mische(farbe(0xf4cb90), farbe(0xcf8f48), stufe(-0.6, 0.6, f) * 0.75 + rand * 0.25)
    else:
        c = mische(farbe(0xfcd77f), farbe(0xeca33c), stufe(-0.5, 0.5, f))
        c = mische(c, farbe(0xa85a1c), np.clip(rand * 0.5 + stufe(0.1, 0.9, f) * 0.6, 0, 1) * 0.75)
    o = netz('zwiebel', p, gitter(n + 1, m) % (n * m), stoff('zwiebel', rau=0.32, lack=0.7, lackrau=0.10, unter=0.40, tief=(0.05, 0.03, 0.012)), farbe=c)
    return t.dazu(o)


def senf(t, bahn, dick=0.034, n=420):
    """Eine Schlangenlinie aus der Tube, auf allem, was darunterliegt. bahn: Punkte (x, y)"""
    b = linie(bahn, n)
    h = t.hoehe(b[:, 0], b[:, 1])
    k = n // 40
    h = np.max([np.roll(np.pad(h, k, mode='edge'), i)[k:-k] for i in range(-k, k + 1)], 0)
    h = weich(h[:, None], n / 28)[:, 0] + dick * 0.45
    r = dick * spitz(n, 0.035, 0.035) * (1 + 0.10 * wolken(weg(np.arange(n) / 26, 0, 0), 3, 2))
    o = schlauch('senf', np.column_stack([b, h]), r, stoff('senf', rau=0.28, lack=0.75, lackrau=0.08, unter=0.3, tief=(0.03, 0.018, 0.002), fest=farbe(0xfcc313)), seg=28)
    return t.dazu(o)


def pfuetze(umriss, z, hoch, hell, dunkel, rand=0.085, n=90, m=320):
    """Sauce, die ausgelaufen ist: umriss = Kreise (x, y, r), rundherum ein runder Rand. Wo sie dünn ist, scheint der Teller durch: hell, sonst dunkel"""
    mx, my = np.mean([u[0] for u in umriss]), np.mean([u[1] for u in umriss])
    v, t = np.arange(m) / m * TAU, np.linspace(0, 1, n)[:, None]
    dx, dy, r = np.cos(v), np.sin(v), np.zeros(m)
    for x, y, k in umriss:
        b = (x - mx) * dx + (y - my) * dy
        q = b * b - (x - mx) ** 2 - (y - my) ** 2 + k * k
        r = np.maximum(r, np.where(q > 0, b + np.sqrt(np.maximum(q, 0)), 0))
    f = np.fft.fftfreq(m, 1 / m)
    r = np.real(np.fft.ifft(np.fft.fft(r) * np.exp(-0.5 * (f / 9) ** 2)))[None]
    t = 1 - (1 - t) ** 1.5
    e = np.clip((1 - t) * r / rand, 0, 1)
    h = hoch * np.sqrt(1 - (1 - e) ** 2)
    p = weg(mx + t * r * dx, my + t * r * dy, z + h + 0.0006)
    return netz('sauce', p, gitter(n, m), stoff('sauce', rau=0.14, lack=1.0, lackrau=0.02), farbe=mische(hell, dunkel, stufe(0.05, 0.95, e) * (0.86 + 0.14 * wolken(p * 5, 3))))


# ---------- Baukasten: Kartoffeln in der Pfanne ----------
def roesti(r=0.60, hoch=0.13, saat=0, zahl=1500):
    """Ein Kuchen aus lauter Kartoffelstreifen: Jeder liegt auf der Kuppel, am Rand stehen sie heraus und sind am dunkelsten"""
    z = np.random.default_rng(saat)
    kuppel = lambda d: hoch * np.clip(1 - np.clip(d / r, 0, 1) ** 5, 0, 1) ** 0.55
    v = np.arange(180) / 180 * TAU
    t = np.linspace(0, 1, 60)[:, None]
    kern = netz('roesti', weg(t * r * 0.97 * np.cos(v), t * r * 0.97 * np.sin(v), kuppel(t * r) - 0.012), gitter(60, 180),
                stoff('roesti', rau=0.45, lack=0.35, lackrau=0.18, unter=0.2, tief=(0.03, 0.013, 0.003), relief=[(50, 0.25, 0.006)]), farbe=farbe(0xd98a1e))
    n, m = 12, 8
    d, w = r * np.sqrt(z.uniform(0, 1.04, zahl)), z.uniform(0, TAU, zahl)
    l, b = z.uniform(0.09, 0.24, zahl), z.uniform(0.011, 0.018, zahl)
    richtung = np.where(d > r * 0.86, w + np.pi / 2 + z.normal(0, 0.55, zahl), z.uniform(0, TAU, zahl))
    s = np.linspace(-0.5, 0.5, n)[None] * l[:, None]
    kr = z.normal(0, 2.2, zahl)[:, None]
    ri = richtung[:, None] + kr * s
    x, y = (d * np.cos(w))[:, None] + s * np.cos(ri), (d * np.sin(w))[:, None] + s * np.sin(ri)
    a = np.hypot(x, y)
    ueber = np.maximum(a - r * 1.03, 0)
    x, y = x * (1 - ueber / np.maximum(a, 1e-6) * 0.7), y * (1 - ueber / np.maximum(a, 1e-6) * 0.7)
    a = np.hypot(x, y)
    h = np.where(a < r * 0.985, kuppel(a), kuppel(r * 0.985)) + b[:, None] * (0.2 + 1.1 * z.uniform(0, 1, (zahl, 1))) + 0.05 * z.uniform(-0.4, 1, (zahl, 1)) * s
    h = np.maximum(h, b[:, None] * 0.8)
    q = np.stack([x, y, h], -1)
    t = np.gradient(q, axis=1)
    t /= np.linalg.norm(t, axis=2)[..., None]
    q1 = np.cross([0, 0, 1.0], t)
    q1 /= np.linalg.norm(q1, axis=2)[..., None]
    q2 = np.cross(t, q1)
    v = np.arange(m) / m * TAU + np.pi / 8
    dick = b[:, None] * spitz(n, 0.12, 0.12)[None] * (1 + 0.15 * z.uniform(-1, 1, (zahl, n)))
    p = q[:, :, None] + dick[..., None, None] * (q1[:, :, None] * (np.cos(v) * 1.25)[:, None] + q2[:, :, None] * (np.sin(v) * 0.8)[:, None])
    ton = wolken(weg(x * 4.5, y * 4.5, 0), saat + 2) + 0.35 * z.normal(0, 1, (zahl, 1)) + 0.55 * stufe(0.80, 1.02, a / r) + 0.25 * np.abs(s / l[:, None] * 2) ** 3
    c = mische(farbe(0xffcf56), farbe(0xf3a426), stufe(-0.55, 0.15, ton))
    c = mische(c, farbe(0xcf6f1c), stufe(0.10, 0.75, ton) * 0.9)
    c = mische(c, farbe(0x8a3d12), stufe(0.65, 1.3, ton) * 0.85)
    return kern, netz('roesti', p, gitter(n, m, mal=zahl), stoff('roesti'), farbe=np.repeat(c[:, :, None], m, 2))


# ---------- Baukasten: Gemüse ----------
_KUGELN = {}


def kugelnetz(fein):
    """→ gleichmässig verteilte Richtungen und die Dreiecke dazwischen"""
    if fein not in _KUGELN:
        import bmesh
        b = bmesh.new()
        bmesh.ops.create_icosphere(b, subdivisions=fein, radius=1)
        _KUGELN[fein] = np.array([v.co[:] for v in b.verts]), np.array([[v.index for v in f.verts] for f in b.faces])
        b.free()
    return _KUGELN[fein]


def brocken(name, werkstoff, male, achsen, ebenen=(), mitte=(0, 0, 0), kante=24, fein=6, beule=0.02, saat=0, strecke=(1, 1, 1)):
    """Ein Stück aus einem Ganzen: ein Ellipsoid mit den Halbachsen «achsen» (unendlich: eine Walze), von ebenen (Richtung, Abstand) beschnitten, alle Kanten gerundet.
    mitte: ein Punkt im Innern. male(p, haut, naht) → Farbe je Punkt und wie weit er vorsteht; haut: 1 auf der Schale, 0 auf einer Schnittfläche, naht: 1 genau auf einer Kante"""
    (d, f), c, a = kugelnetz(fein), np.asarray(mitte, float), np.asarray(achsen, float)
    d = d * strecke
    d = d / np.linalg.norm(d, axis=1)[:, None]
    w, u = d / a, c / a
    A, B, C = (w * w).sum(1), w @ u, u @ u - 1
    k = [(A / (np.sqrt(np.maximum(B * B - A * C, 0)) - B)) ** kante]
    for n, h in ebenen:
        n = np.asarray(n, float) / np.linalg.norm(n)
        k.append(np.maximum(d @ n / (h - n @ c), 0) ** kante)
    k = np.stack(k)
    summe = k.sum(0)
    p = c + d * (summe ** (-1 / kante) * (1 + beule * wolken(d * 2.0 + saat * 3.3, saat)))[:, None]
    ton, vor = male(p, k[0] / summe, stufe(0.0, 0.42, 1 - k.max(0) / summe))
    return netz(name, p + d * np.asarray(vor)[..., None], f, werkstoff, farbe=ton)


def scheibe(name, werkstoff, r, dick, male, form=None, n=120, m=420, rund=0.35):
    """Eine Scheibe, die flach auf z = 0 liegt. male(q, w, seite) → Farbe und Höhe; q: Abstand von der Mitte (1 = Rand), w: Winkel, seite: 1 auf dem Mantel. form(w): Umriss um 1 herum"""
    k, v = dick * rund, np.linspace(0, np.pi / 2, 7)
    q = np.concatenate([np.linspace(0, 1, n) * (r - k), r - k + k * np.sin(v[1:]), [r + 0.10 * dick * (1 - (a / 3) ** 2) for a in (-2, -1, 0, 1, 2)], r - k + k * np.cos(v), np.linspace(r - k, 0, 12)[1:]])[:, None]
    h = np.concatenate([np.full(n, dick), dick - k + k * np.cos(v[1:]), np.linspace(dick - k, k, 7)[1:-1], k - k * np.sin(v), np.zeros(11)])[:, None]
    seite = np.concatenate([np.zeros(n), stufe(0, 1, v[1:]), np.ones(5), 1 - stufe(0, 1, v), np.zeros(11)])[:, None]
    w = np.arange(m)[None] / m * TAU
    um = np.ones_like(w) if form is None else form(w)
    ton, vor = male(q / r * np.ones_like(w), w * np.ones_like(q), seite * np.ones_like(w))
    h = h + np.where(np.arange(len(q))[:, None] < n + 6, vor, 0)
    return netz(name, weg(q * um * np.cos(w), q * um * np.sin(w), h), gitter(len(q), m), werkstoff, farbe=ton)


def nass(name, unter=0.35, tief=(0.05, 0.02, 0.01), rau=0.3, lack=0.8, relief=()): return stoff(name, rau=rau, lack=lack, lackrau=0.07, unter=unter, tief=tief, relief=relief)


def tomatenfleisch(q, h, w, saat, kammern):
    """Was man sieht, wenn man eine Tomate aufschneidet. q: Abstand von der Achse, h: Höhe (beide 1 = Schale), w: Winkel → Farbe, Vertiefung, wie sehr Kammer"""
    z = np.random.default_rng(saat + 7)
    p = weg(q * np.cos(w), q * np.sin(w), h)
    s = np.hypot(q, h)
    grenzen = (np.arange(kammern) + z.uniform(-0.12, 0.12, kammern)) / kammern * TAU
    abstand = np.min([np.abs((w - g + np.pi) % TAU - np.pi) for g in grenzen], 0) * np.maximum(q, 0.05)
    k = np.minimum(np.minimum(abstand - 0.058, q - 0.26 - 0.05 * np.cos(w * kammern)), 0.80 - s) + 0.016 * wolken(p * 7, saat)
    k = stufe(-0.012, 0.030, k)
    fleisch = mische(farbe(0xf9b27e), farbe(0xee5a35), stufe(0.05, 0.62, s + 0.10 * wolken(p * 6, saat + 2)))
    fleisch = mische(fleisch, farbe(0xf58a5c), stufe(0.25, 0.6, wolken(weg(w * 9, s * 2.5, 0), saat + 3)) * 0.45)
    fleisch = mische(fleisch, farbe(0xd42a1a), stufe(0.90, 0.985, s))
    gel = mische(farbe(0xc93a14), farbe(0xe8651f), stufe(-0.3, 0.5, wolken(p * 5 + 3, saat + 4)))
    return mische(fleisch, gel, k), -0.05 * k, k


def kerne(name, orte, laengs, quer, dick, werkstoff, ton):
    """Viele kleine Kerne auf einmal. orte: (x, y, z, Winkel)"""
    d, f = kugelnetz(3)
    o, z = np.asarray(orte, float), np.random.default_rng(5)
    g = z.uniform(0.85, 1.15, (len(o), 1))
    x, y = d[:, 0] * laengs, d[:, 1] * quer * (1 - 0.35 * d[:, 0])                  # vorne spitzer
    c, s = np.cos(o[:, 3:]), np.sin(o[:, 3:])
    p = np.stack([o[:, :1] + (x * c - y * s) * g, o[:, 1:2] + (x * s + y * c) * g, o[:, 2:3] + d[:, 2] * dick * g], -1)
    return netz(name, p, (f[None] + np.arange(len(o))[:, None, None] * len(d)).reshape(-1, 3), werkstoff, farbe=ton)


def tomatenscheibe(t, x, y, w=0, r=0.27, dick=0.055, saat=0, **k):
    """Eine Scheibe Tomate samt Kernen, gleich auf den Tisch gelegt"""
    z = np.random.default_rng(saat + 60)
    kammern, wellen = 5 + saat % 2, z.uniform(0, 6, 3)
    form = lambda v: 1 + 0.018 * np.cos(2 * v + wellen[0]) + 0.014 * np.cos(kammern * v + wellen[1]) + 0.008 * np.cos(3 * v + wellen[2])

    def male(q, v, seite):
        c, tief, _ = tomatenfleisch(q, 0 * q, v, saat, kammern)
        return mische(c, farbe(0xc81e12), stufe(0.2, 0.9, seite)), tief * 0.16 + 0.0015 * wolken(weg(q * np.cos(v), q * np.sin(v), 0) * 18, saat)
    o = scheibe('tomate', nass('tomate'), r, dick, male, form)
    grenzen = (np.arange(kammern) + np.random.default_rng(saat + 7).uniform(-0.12, 0.12, kammern)) / kammern * TAU
    orte = []
    for a, b in zip(grenzen, np.roll(grenzen, -1)):
        b = a + (b - a) % TAU
        for g, s in ((a, 1), (b, -1)):
            for q in (0.42, 0.56, 0.70):
                q += z.uniform(-0.03, 0.03)
                v = g + s * (0.125 + z.uniform(-0.015, 0.02)) / q
                if s > 0 and v < (a + b) / 2 - 0.02 or s < 0 and v > (a + b) / 2 + 0.02:
                    orte.append((q * r * np.cos(v), q * r * np.sin(v), dick - 0.0065, v + z.uniform(-0.3, 0.3)))
    e = kerne('kerne', orte, 0.0215, 0.0125, 0.0075, nass('kerne', 0.5, (0.03, 0.025, 0.01)), farbe(0xf9d98c))
    return zusammen(t, [o, e], x, y, w, **k)


def zusammen(t, dinge, x, y, w=0, leg=True, **k):
    """Mehrere Teile, die zusammengehören, bewegen sich wie das erste"""
    p = [punkte(o) for o in dinge]
    basis = p[0][np.linspace(0, len(p[0]) - 1, 400).astype(int)]
    (t.leg if leg else t.setz)(dinge[0], x, y, w, **k)
    neu = punkte(dinge[0])[np.linspace(0, len(p[0]) - 1, 400).astype(int)]
    m = np.linalg.lstsq(np.column_stack([basis, np.ones(400)]), neu, rcond=None)[0]
    for o, q in zip(dinge[1:], p[1:]):
        o.data.vertices.foreach_set('co', (np.column_stack([q, np.ones(len(q))]) @ m).astype(np.float32).ravel())
        o.data.update()
        t.dazu(o)
    return dinge[0]


def gurkenscheibe(r=0.20, dick=0.035, saat=0):
    z = np.random.default_rng(saat + 80)
    a0, wellen = z.uniform(0, TAU), z.uniform(0, 6, 2)
    stellen = [(0.30 + 0.115 * i + z.uniform(-0.015, 0.015), a0 + TAU / 3 * l + s * (0.20 + 0.30 / (1 + i)) + z.uniform(-0.05, 0.05)) for l in range(3) for i in range(3) for s in (-1, 1)]

    def male(q, w, seite):
        x, y = q * np.cos(w), q * np.sin(w)
        p, stern = weg(x, y, 0), np.min([np.abs((w - a0 - TAU / 3 * (l + 0.5) + np.pi) % TAU - np.pi) for l in range(3)], 0) * q
        c = mische(farbe(0xdfeab4), farbe(0xc9dd8c), stufe(0.60, 0.88, q + 0.03 * wolken(weg(w * 6, q * 3, 0), saat)))
        innen = stufe(0.60, 0.50, q + 0.035 * np.cos(3 * (w - a0)) + 0.02 * wolken(p * 6, saat + 1))
        c = mische(c, farbe(0xbdd27c), innen * 0.85)
        c = mische(c, farbe(0xe6efc2), stufe(0.055, 0.015, stern) * innen * 0.8)
        c = mische(c, farbe(0xe2ecba), stufe(0.2, 0.6, wolken(weg(w * 14, q * 2, 0), saat + 2)) * 0.35 * (1 - innen))
        kern = np.full(q.shape, 9.0)
        for s, v in stellen:
            u = (x - s * math.cos(v)) * math.cos(v) + (y - s * math.sin(v)) * math.sin(v)
            l = -(x - s * math.cos(v)) * math.sin(v) + (y - s * math.sin(v)) * math.cos(v)
            kern = np.minimum(kern, np.hypot(u / 0.080, l / (0.034 * (1 - 0.35 * np.clip(u / 0.08, -1, 1)))))
        c = mische(c, farbe(0x9db860), stufe(1.5, 1.05, kern) * 0.7)
        c = mische(c, farbe(0xf1f3d3), stufe(1.05, 0.85, kern))
        c = mische(c, farbe(0x9cc255), stufe(0.885, 0.93, q))
        haut = mische(farbe(0x2f6b2a), farbe(0x5b9140), stufe(0.05, 0.6, wolken(weg(np.cos(w) * 4, np.sin(w) * 4, seite), saat + 5)))
        c = mische(c, haut, stufe(0.945, 0.965, q))
        return c, 0.0022 * stufe(1.1, 0.7, kern) - 0.0016 * innen
    return scheibe('gurke', nass('gurke', 0.45, (0.03, 0.035, 0.012)), r, dick, male, lambda w: 1 + 0.012 * np.cos(3 * (w - a0)) + 0.010 * np.cos(2 * w + wellen[0]))


def karottenfarbe(q, w, l, schale, saat):
    """q: Abstand von der Mitte (1 = Schale), l: längs"""
    p = weg(q * np.cos(w), q * np.sin(w), l)
    herz = stufe(0.50, 0.42, q + 0.035 * np.cos(w * 7 + saat) + 0.03 * wolken(p * 4, saat))
    c = mische(farbe(0xff9a34), farbe(0xf47d1c), stufe(0.55, 1.0, q))
    c = mische(c, farbe(0xffb24e), stufe(0.15, 0.55, wolken(weg(w * 11, q * 2, l), saat + 2)) * 0.6)
    c = mische(c, farbe(0xe8690f), stufe(0.09, 0.0, np.abs(q - 0.47 - 0.035 * np.cos(w * 7 + saat))) * 0.75)
    c = mische(c, farbe(0xffb651), herz * 0.85)
    aussen = mische(farbe(0xf5831f), farbe(0xdd5f0c), stufe(0.15, 0.6, wolken(weg(l * 26, np.cos(w), np.sin(w)), saat + 3)) * 0.8)
    return mische(c, aussen, schale)


def karotte(lang=0.34, dick=0.105, schraeg=0.35, duenner=0.8, saat=0, kante=20):
    """Ein Stück längs der x-Achse, schräg geschnitten, zu einem Ende hin dünner"""
    z = np.random.default_rng(saat + 20)
    n = np.array([1.0, schraeg * z.choice([-1, 1]), z.uniform(-0.1, 0.35)])

    def male(p, haut, naht):
        q, w = np.hypot(p[:, 1], p[:, 2]) / dick, np.arctan2(p[:, 2], p[:, 1])
        r = wolken(weg(p[:, 0] * 30, np.cos(w) * 1.5, np.sin(w) * 1.5), saat + 9, 2)
        return karottenfarbe(q, w, p[:, 0] * 4, stufe(0.35, 0.7, haut), saat), -0.0045 * stufe(0.2, 0.55, r) * stufe(0.6, 1, haut)
    o = brocken('karotte', nass('karotte', 0.35, (0.06, 0.022, 0.004), lack=0.9), male, (np.inf, dick, dick),
                [(n, lang / 2 * np.linalg.norm(n) / n[0] * 0.98), (-n, lang / 2)], kante=kante, saat=saat, strecke=(1.8, 1, 1))
    p = punkte(o)
    p[:, 1:] *= (1 - (1 - duenner) * (p[:, :1] / lang + 0.5))
    o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
    return o


def kartoffel(r=0.17, saat=0, art='gebraten', schnitte=2):
    """Ein Schnitz Kartoffel mit gerundeter Schale und flachen Schnittflächen. art: gebraten (goldbraun, die Kanten dunkler) oder gekocht (hell und mehlig)"""
    z = np.random.default_rng(saat + 30)
    a, g = r * np.array([1.25, 1.0, 0.92]) * z.uniform(0.94, 1.06, 3), z.uniform(0, 0.4)
    ebenen = [((0.15, math.sin(g), math.cos(g)), r * 0.32), ((-0.25, math.cos(g + 0.2), -math.sin(g + 0.2)), r * 0.40), ((1, 0.2, 0.1), r * 0.85)][:schnitte]

    def male(p, haut, naht):
        f, k = wolken(p * 9 + saat, saat + 3), wolken(p * 30, saat + 4)
        if art == 'gekocht':
            c = mische(farbe(0xfbe9a4), farbe(0xf3d06f), stufe(-0.4, 0.6, f + 0.5 * haut))
            return mische(c, farbe(0xe8bb52), naht * 0.35), 0.0025 * k
        c = mische(farbe(0xffd263), farbe(0xf0a52c), stufe(-0.55, 0.45, f + 0.45 * haut))
        br = np.clip(naht * 0.75 + stufe(0.15, 0.75, f + 0.4 * k) * 0.8, 0, 1)
        c = mische(c, farbe(0xc46a1c), br * 0.8)
        return mische(c, farbe(0x8f4312), np.clip(br * 1.2 - 0.65, 0, 1) * 0.8), 0.0035 * k - 0.002 * stufe(0.3, 0.7, f)
    return brocken('kartoffel', stoff('kartoffel', rau=0.42, lack=0.45, lackrau=0.16, unter=0.30, tief=(0.05, 0.028, 0.008), relief=[(55, 0.15, 0.006)]),
                   male, a, ebenen, (-0.02, -r * 0.18, -r * 0.18), kante=16, beule=0.05, saat=saat)


def zwiebelstueck(r=0.16, saat=0, gar=0.5, bogen=100):
    """Ein Schnitz Zwiebel: Man sieht Schale um Schale. gar: 0 glasig gekocht, 1 goldbraun gebraten"""
    w = math.radians(bogen / 2)

    def male(p, haut, naht):
        q, f = np.linalg.norm(p / [1.15, 1, 1], axis=1) / r, wolken(p * 7 + 5, saat + 3)
        lage = q * 4.6 + 0.05 * wolken(p * 7, saat)
        t, offen = lage % 1, 1 - haut
        fuge = stufe(0.10, 0.0, np.minimum(t, 1 - t)) * offen                      # zwischen zwei Schalen
        ader = stufe(0.15, 0.6, wolken(weg(np.arctan2(p[:, 2], p[:, 1]) * 13, p[:, 0] * 3, 0), saat + 2)) * haut
        c = mische(farbe(0xfff8e2), farbe(0xf4e7b6), stufe(0.2, 1, t) * 0.8 * offen + 0.5 * haut)
        c = mische(c, farbe(0xdcc27c), np.maximum(fuge * 0.6, ader * 0.3))
        c = mische(c, farbe(0xf6bf5c), gar * np.clip(0.55 + 0.9 * f + 0.25 * haut, 0, 1))
        c = mische(c, farbe(0xb5661f), gar * np.clip(naht * 0.55 + stufe(0.15, 0.75, f) * 0.55 + stufe(0.75, 1.0, q) * offen * 0.45, 0, 1) * 0.75)
        return c, (0.009 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) - 0.004 * fuge) * offen * stufe(0.98, 0.84, q)
    return brocken('zwiebel', nass('zwiebelstueck', 0.5, (0.05, 0.035, 0.012), lack=0.8), male, (r * 1.15, r, r),
                   [((0, math.cos(w), -math.sin(w)), 0.004), ((0, -math.cos(w), -math.sin(w)), 0.004)], (0, 0, r * 0.55), kante=15, fein=7, saat=saat)


# ---------- Baukasten: Fleisch ----------
def steak(a=0.42, b=0.36, hoch=0.26, saat=0, gitter_w=(32, -34), n=130, m=720):
    """Ein dickes Steak: oben Grillstreifen über Kreuz, an der Seite die Fasern, alles glänzt"""
    z = np.random.default_rng(saat + 70)
    k, v = 0.055, np.linspace(0, np.pi / 2, 14)
    e = 1 - k / b
    q = np.concatenate([np.linspace(0, e, n), e + (1 - e) * np.sin(v[1:]), np.ones(70), e + (1 - e) * np.cos(v), [0.6, 0]])[:, None]
    h = np.concatenate([np.full(n, hoch), hoch - k + k * np.cos(v[1:]), np.linspace(hoch - k, k, 72)[1:-1], k - k * np.sin(v), [0, 0]])[:, None]
    w = np.arange(m)[None] / m * TAU
    g = z.uniform(0, 6, 4)
    um = 1 + 0.045 * np.cos(2 * w + g[0]) + 0.040 * np.cos(3 * w + g[1]) + 0.018 * np.cos(5 * w + g[2])
    seite = stufe(e, 1, q) * np.ones_like(w)
    hh = h / hoch
    bauch = 1 + 0.045 * np.sin(np.pi * np.clip(hh, 0, 1)) * seite
    x, y = q * um * a * bauch * np.cos(w), q * um * b * bauch * np.sin(w)
    p = weg(x, y, h * np.ones_like(w))
    # Seite: Fasern von oben nach unten, dazwischen ein paar tiefere Furchen
    faser = wolken(weg(np.cos(w) * 16, np.sin(w) * 16, hh * 1.1), saat + 1)
    furche = np.abs(rauschen(weg(np.cos(w) * 3.2, np.sin(w) * 3.2, hh * 0.5), saat + 5))
    furche = stufe(0.13, 0.0, furche)
    r = 1 + seite * (0.022 * faser - 0.045 * furche * stufe(0.02, 0.25, hh) * stufe(1.05, 0.7, hh))
    # Oben: gewölbt, körnig, mit eingebrannten Streifen
    oben = stufe(0.93, 1.0, hh)
    korn, beule = wolken(p * 26, saat + 7), wolken(p * 4, saat + 8)
    streif = np.full(x.shape, 9.0)
    for i, gw in enumerate(gitter_w):
        c, s = math.cos(math.radians(gw)), math.sin(math.radians(gw))
        u = (-x * s + y * c) / 0.150 + 0.5 * i + 0.07 * rauschen(weg((x * c + y * s) * 5, i * 9, 0), saat + 9)
        streif = np.minimum(streif, np.abs(u - np.rint(u)) * 0.150)
    streif = streif + 0.006 * korn
    brand = stufe(0.024, 0.010, streif) * oben
    hoehe = p[..., 2] + oben * (0.012 * beule + 0.004 * korn + 0.014 * (1 - q ** 2) - 0.008 * stufe(0.030, 0.008, streif))
    x, y = x * r, y * r
    # Farbe
    kruste, hell, tief, rosa, schwarz = farbe(0x74381d), farbe(0x9a5530), farbe(0x451f10), farbe(0x9c5638), farbe(0x2a120a)
    c = mische(kruste, hell, stufe(-0.35, 0.55, korn + 0.6 * beule) * 0.8)
    c = mische(c, tief, stufe(0.80, 1.0, q) * 0.55 + 0.25 * stufe(0.2, 0.6, wolken(p * 9, saat + 11)))
    c = mische(c, schwarz, brand * 0.92)
    f = mische(farbe(0x81442a), rosa, stufe(0.05, 0.45, hh) * stufe(0.95, 0.60, hh))
    f = mische(f, farbe(0xb4734f), stufe(0.05, 0.55, faser) * 0.55)
    f = mische(f, tief, np.clip(stufe(0.0, 0.5, -faser) * 0.45 + furche * 0.65, 0, 1))
    f = mische(f, tief, stufe(0.72, 1.0, hh) * 0.75)
    f = mische(f, tief, stufe(0.22, 0.0, hh) * 0.6)
    c = np.where(oben[..., None] > 0, mische(f, c, oben), f)
    return netz('steak', weg(x, y, hoehe), gitter(len(q), m), stoff('steak', rau=0.38, lack=0.75, lackrau=0.14, unter=0.12, tief=(0.03, 0.008, 0.005), relief=[(70, 0.30, 0.006), (160, 0.25, 0.003)]), farbe=c)


def steaksauce(umriss): return pfuetze(umriss, 0.042, 0.030, farbe(0xa8500c), farbe(0x331104))


# ---------- Baukasten: Kräuter ----------
def blatt(lang=0.16, breit=0.10, biegen=0.6, wellen=0.0, saat=0, falten=5, n=44, m=34):
    """Ein Blatt vom Stiel (Ursprung) längs +x: Mittelrippe, Seitenrippen, dazwischen gewölbt. → Punkte (n, m, 3), Farbe"""
    u, v = np.linspace(0.0, 1, n)[:, None], np.linspace(-1, 1, m)[None]
    w = breit / 2 * np.sin(np.pi * u ** 0.80) ** 0.80 * (1 - 0.25 * u)
    x, y = lang * u * np.ones_like(v), w * v
    rippe = np.abs(v)
    seiten = np.abs(((u * falten - rippe * 1.1) % 1) - 0.5) * 2                     # 1 auf den Seitenrippen
    h = w * (0.55 * (1 - (2 * rippe - 1) ** 2)) * 0.6 + w * 0.42 * rippe ** 1.5 * 0.5
    h = h - 0.05 * w * stufe(0.75, 1.0, seiten) * stufe(0.05, 0.3, rippe) + wellen * w * np.sin(u * 17 + saat) * rippe ** 2
    x, h = lang * (np.sin(biegen * u) / max(biegen, 1e-3)) + h * np.sin(biegen * u), h * np.cos(biegen * u) - lang * (1 - np.cos(biegen * u)) / max(biegen, 1e-3)
    dunkel, hell = farbe(0x3f7f26), farbe(0x74b23c)
    c = mische(dunkel, hell, stufe(-0.5, 0.7, wolken(weg(u * 3, v * 1.5, saat), saat)) * 0.8 * np.ones_like(rippe))
    c = mische(c, farbe(0xa6d066), np.clip(stufe(0.10, 0.0, rippe) + 0.45 * stufe(0.80, 1.0, seiten), 0, 1) * 0.55)
    return np.stack(np.broadcast_arrays(x, y, h), -1), c


def kraut(): return stoff('kraut', rau=0.38, lack=0.35, lackrau=0.18, unter=0.25, tief=(0.012, 0.03, 0.006))


def netze(name, teile, werkstoff):
    """Viele Gitternetze als ein Ding. teile: (Punkte (n, m, 3), Farbe, rundherum)"""
    p, f, c, k = [], [], [], 0
    for q, ton, rund in teile:
        n, m = q.shape[:2]
        p.append(q.reshape(-1, 3))
        f.append(gitter(n, m, rund) + k)
        c.append(np.broadcast_to(ton, q.shape).reshape(-1, 3))
        k += n * m
    return netz(name, np.concatenate(p), np.concatenate(f), werkstoff, farbe=np.concatenate(c))


def roehre(bahn, dick, seg=8):
    b, _, n, q = rahmen(bahn)
    v = np.arange(seg) / seg * TAU
    return b[:, None] + np.broadcast_to(dick, len(b))[:, None, None] * (q[:, None] * np.cos(v)[:, None] + n[:, None] * np.sin(v)[:, None])


def basilikum(gross=1.0, saat=0, blaetter=((0, 1.0), (128, 0.9), (242, 0.8))):
    """Ein Zweiglein aus einem Punkt: je Blatt Richtung und Grösse, dazu zwei kleine Herzblätter"""
    teile = []
    for i, (w, g) in enumerate(blaetter):
        p, c = blatt(0.19 * g * gross, 0.125 * g * gross, 0.75, 0.05, saat + i)
        teile.append((dreh(p, w, 14, 0) + [0, 0, 0.030 * gross], c, False))
    for i, w in enumerate((60, 190)):
        p, c = blatt(0.075 * gross, 0.05 * gross, 0.5, 0, saat + 9 + i)
        teile.append((dreh(p, w, 38, 0) + [0, 0, 0.042 * gross], mische(c, farbe(0x9ccb52), np.full(c.shape[:2], 0.4)), False))
    return netze('basilikum', teile, kraut())


def petersilie(gross=1.0, saat=0, zweige=((-38, 0.9), (4, 1.0), (46, 0.85))):
    """Ein Sträusschen: je Zweig drei Blättchen mit tiefen Zacken, ein wenig gekräuselt"""
    z, teile = np.random.default_rng(saat + 90), []
    n, m = 26, 70
    for w, g in zweige:
        g = g * gross
        ende = np.array([0.15 * g, 0, 0.075 * g])
        stiel = linie([(0, 0, 0), (0.07 * g, 0, 0.05 * g), ende], 14)
        teile.append((dreh(roehre(stiel, 0.0055 * gross), w), farbe(0x7fb347), True))
        for d, k in ((-72, 0.80), (0, 1.0), (70, 0.82)):
            s, a = np.linspace(0, 1, n)[:, None], np.linspace(-1, 1, m)[None]
            f = 0.5 + 0.5 * np.cos(a * np.pi * 2.0)                                # drei Lappen …
            zack = 0.5 + 0.5 * np.cos(a * np.pi * 9 + 0.6 * z.uniform(-1, 1))       # … mit Zähnen
            r = 0.105 * g * k * (0.46 + 0.42 * f ** 0.8 + 0.15 * zack) * (1 - 0.18 * np.abs(a))
            wi = a * 1.55
            kraus = (0.016 * np.sin(a * 19 + z.uniform(0, 6)) * s ** 2 + 0.030 * s ** 2 * (f - 0.6) + 0.012 * np.sin(a * 8 + z.uniform(0, 6)) * s) * g
            q = weg(s * r * np.cos(wi), s * r * np.sin(wi), kraus)
            ton = mische(farbe(0x3f8428), farbe(0x79bb3e), stufe(0.2, 1.0, s * (0.55 + 0.45 * zack)) * np.ones_like(a))
            ton = mische(ton, farbe(0xa2d160), stufe(0.92, 1.0, np.cos(a * np.pi * 4.5)) * stufe(1.0, 0.3, s) * 0.5)
            teile.append((dreh(dreh(q, d, 22 + z.uniform(-10, 14), z.uniform(-18, 18)) + ende, w), ton, False))
    return netze('petersilie', teile, kraut())


def rosmarin(lang=0.55, saat=0, bogen=0.12):
    """Ein Zweig, der flach liegt: Stiel und schmale Nadeln nach allen Seiten, zur Spitze hin kürzer"""
    z, teile = np.random.default_rng(saat + 110), []
    s = linie([(-lang / 2, 0, 0.012), (0, bogen * lang, 0.030), (lang / 2, 0.15 * bogen * lang, 0.055)], 60)
    teile.append((roehre(s, 0.0075 * np.linspace(1.1, 0.5, 60)), farbe(0x8a7a48), True))
    b, t, h, q = rahmen(s)
    for i, u in enumerate(np.repeat(np.linspace(0.06, 0.99, 21), 4)):
        k = min(int(u * 59), 59)
        w = i * 2.399 + z.uniform(-0.3, 0.3)
        nach = q[k] * math.cos(w) + h[k] * max(math.sin(w), -0.25)
        auf = math.radians(z.uniform(30, 48)) * (1 - 0.55 * u ** 3)
        r = t[k] * math.cos(auf) + nach * math.sin(auf)
        l = 0.112 * (1 - 0.45 * u ** 2) * z.uniform(0.8, 1.12)
        bahn = b[k] + np.linspace(0, l, 12)[:, None] * r + (np.linspace(0, 1, 12) ** 2)[:, None] * t[k] * l * 0.22
        p = roehre(bahn, 0.0086 * spitz(12, 0.15, 0.5), 8)
        ton = mische(farbe(0x4c7a36), farbe(0x86ab58), np.full(p.shape[:2], np.clip(0.15 + 0.6 * u ** 2 + z.uniform(-0.15, 0.25), 0, 1)))
        teile.append((p, ton, True))
    return netze('rosmarin', teile, kraut())


def schnipsel(t, orte, saat=0, gross=0.013):
    """Gehackte Kräuter: kleine grüne Stückchen, wo man sie hinstreut"""
    z, teile = np.random.default_rng(saat + 130), []
    v = np.arange(10) / 10 * TAU
    for x, y in orte:
        r, h = gross * z.uniform(0.7, 1.25), gross * z.uniform(0.7, 1.3)
        q = np.array([[0, 1.0], [0.75, 1.0], [1, 0.75], [1, 0.2], [0.8, 0], [0, 0]])
        p = weg(q[:, :1] * r * np.cos(v) * z.uniform(0.7, 1), q[:, :1] * r * np.sin(v), q[:, 1:] * h * np.ones_like(v))
        p = dreh(p, z.uniform(0, 360), z.uniform(-25, 25)) + [x, y, float(t.hoehe(x, y)) - 0.002]
        teile.append((p, mische(farbe(0x2f7a22), farbe(0x69ad38), np.full(p.shape[:2], z.uniform(0, 1))), True))
    return netze('schnipsel', teile, kraut())


# ---------- Baukasten: Schalen, Pfanne, Haube ----------
def schale(r=0.72, hoch=0.44, fuss=0.34, dick=0.045):
    """Eine tiefe Schale mit rundem Rand und Goldstreifen, innen und aussen glatt. → die Teile, dazu Höhe und Halbmesser für einen Inhalt, der fast bis zum Rand steht"""
    p = linie([(0, 0.075), (0.30 * r, 0.080), (0.62 * r, 0.130), (0.82 * r, 0.52 * hoch), (r - dick, hoch - 0.03), (r - dick * 0.75, hoch), (r - dick * 0.35, hoch + 0.012), (r, hoch - 0.004), (r + 0.004, hoch - 0.035),
               (0.90 * r, 0.48 * hoch), (0.70 * r, 0.115), (0.50 * r, 0.045), (fuss + 0.01, 0.035), (fuss, 0.012), (fuss - 0.02, 0.0), (0, 0.0)], 220)
    teile = [drehkoerper('schale', p, porzellan()),
             drehkoerper('goldrand', linie([(r - dick * 0.62, hoch + 0.006), (r - dick * 0.35, hoch + 0.0165), (r - 0.003, hoch + 0.004), (r + 0.0075, hoch - 0.018), (r + 0.006, hoch - 0.052)], 26), gold())]
    return teile, hoch - 0.075, float(np.interp(hoch - 0.075, *(p[20:110, ::-1].T)))


def kupferpfanne(r=0.70, hoch=0.24, griff=(38, 0.92)):
    """Aussen Kupfer, innen verzinnt, der Griff aus Messing. griff: Richtung und Länge"""
    kupfer = stoff('kupfer', rau=0.22, metall=1.0, lack=0.3, lackrau=0.06, fest=(0.93, 0.42, 0.24), relief=[(14, 0.05, 0.01)])
    zinn = stoff('zinn', rau=0.32, metall=0.85, fest=(0.80, 0.74, 0.68))
    innen = drehkoerper('zinn', linie([(0, 0.030), (0.5 * r, 0.030), (0.80 * r, 0.034), (0.90 * r, 0.065), (0.955 * r, 0.6 * hoch), (r - 0.012, hoch), (r, hoch + 0.010)], 90), zinn)
    aussen = drehkoerper('kupfer', linie([(r - 0.004, hoch + 0.008), (r + 0.012, hoch + 0.012), (r + 0.030, hoch + 0.004), (r + 0.026, hoch - 0.014), (r + 0.006, hoch - 0.03),
                                          (0.965 * r, 0.6 * hoch), (0.92 * r, 0.055), (0.84 * r, 0.010), (0.74 * r, 0.0), (0, 0.0)], 130), kupfer)
    l = griff[1]
    b = linie([(r - 0.02, 0, 0.60 * hoch), (r + 0.10, 0, 0.70 * hoch), (r + 0.4 * l, 0, 1.05 * hoch), (r + 0.8 * l, 0, 1.45 * hoch), (r + l, 0, 1.55 * hoch)], 90)
    u = np.linspace(0, 1, 90)
    schlauch('griff', dreh(b, griff[0]), (0.040 + 0.016 * u + 0.014 * stufe(0.75, 0.95, u)) * spitz(90, 0.001, 0.07), stoff('griff', rau=0.28, metall=1.0, lack=0.3, fest=(0.86, 0.58, 0.24)), seg=40, hoch=0.55)
    for i in (-1, 1):
        d, f = kugelnetz(3)
        netz('niete', dreh(d * [0.012, 0.024, 0.024] + [0.955 * r, i * 0.055, 0.62 * hoch], griff[0]), f, zinn)
    return innen, aussen


def silberhaube(r=0.70, hoch=0.62):
    """Eine glänzende Haube mit Knauf"""
    silber = stoff('silber', rau=0.08, metall=1.0, fest=(0.95, 0.92, 0.89))
    kuppel = [(0.97 * r * math.sin(a) ** 0.86, 0.13 + (hoch - 0.13) * math.cos(a) ** 0.90) for a in np.linspace(0, np.pi / 2, 24)]
    drehkoerper('haube', linie([(0.0001, hoch)] + kuppel[2:] +
                               [(r * 0.972, 0.095), (r * 0.985, 0.082), (r + 0.012, 0.076), (r + 0.028, 0.064), (r + 0.030, 0.050), (r + 0.016, 0.042), (r - 0.02, 0.042)], 420), silber)
    drehkoerper('knauf', linie([(0.115, hoch - 0.016), (0.105, hoch + 0.006), (0.060, hoch + 0.018), (0.034, hoch + 0.032), (0.034, hoch + 0.050),
                                (0.066, hoch + 0.070), (0.088, hoch + 0.104), (0.082, hoch + 0.142), (0.050, hoch + 0.170), (0.0001, hoch + 0.178)], 120), silber)


def fragezeichen(x, y, z, gross=0.5, schief=8):
    """Geschwungen und golden, steht in der Luft und schaut in die Kamera"""
    b = linie([(-0.30, 0.66), (-0.29, 0.80), (-0.17, 0.94), (0.03, 0.985), (0.23, 0.92), (0.32, 0.74), (0.25, 0.56), (0.09, 0.44), (0.01, 0.33), (0.0, 0.24)], 240)
    u, s = np.linspace(0, 1, 240), math.radians(schief)
    d = gross * (0.092 + 0.048 * np.sin(np.pi * u) ** 1.5) * spitz(240, 0.055, 0.055)

    def raum(p):
        a, c = (p[:, 0] * math.cos(s) + p[:, 1] * math.sin(s)) * gross, (p[:, 1] * math.cos(s) - p[:, 0] * math.sin(s)) * gross
        return np.stack([a + x, y + c * 0.4, z + c], 1)                                   # der Kamera ein wenig zugeneigt
    schlauch('frage', raum(b), d, gold(), seg=48, oben=(0, -1, 0))
    e, f = kugelnetz(5)
    netz('punkt', e * gross * 0.118 + raum(np.array([[0.0, 0.06]])), f, gold())


def papierschale(lang=0.86, breit=0.60, hoch=0.36, schraeg=0.17, streifen=22, dick=0.012, n=60, m=640):
    """Ein Schälchen aus Karton, rot und weiss gestreift, oben breiter als unten, der Rand gewellt"""
    u = np.arange(m) / m
    # Umriss: Rechteck mit runden Ecken, nach der Länge abgefahren
    def umriss(a, b, e=0.16):
        w = np.linspace(0, TAU, 4001)
        x, y = np.sign(np.cos(w)) * np.abs(np.cos(w)) ** (2 / 7) * a, np.sign(np.sin(w)) * np.abs(np.sin(w)) ** (2 / 7) * b
        s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))])
        return np.interp(u * s[-1], s, x), np.interp(u * s[-1], s, y)
    teile = []
    h = np.linspace(0, 1, n)[:, None]
    for innen in (1, 0):
        k = -dick * innen
        x0, y0 = umriss(lang / 2 + k, breit / 2 + k)
        x1, y1 = umriss(lang / 2 + schraeg + k, breit / 2 + schraeg * 0.85 + k)
        bo = 0.5 + 0.5 * np.cos(u * TAU * streifen)
        z = (0.012 * innen + h * (hoch + 0.022 * bo[None] - 0.012 * innen))
        x, y = x0 + (x1 - x0) * h, y0 + (y1 - y0) * h
        q = stufe(-0.10, 0.10, np.cos(u * TAU * streifen))[None] * np.ones_like(h)
        rot, weiss = farbe(0xdc2f2a), farbe(0xfbf0e6)
        c = mische(weiss, rot, q) if not innen else mische(weiss, farbe(0xf0a79c), q * 0.35)
        teile.append((weg(x, y, z), c, True))
        teile.append((weg(x0 * np.linspace(1, 0, 8)[:, None], y0 * np.linspace(1, 0, 8)[:, None], 0.012 * innen), weiss, True))
    oben = np.stack([teile[0][0][-1], teile[2][0][-1]])
    teile.append((oben, farbe(0xfbf0e6), True))
    return netze('papier', teile, stoff('papier', rau=0.6, lack=0.1, lackrau=0.4, unter=0.15, tief=(0.02, 0.015, 0.012)))


# ---------- Baukasten: Tatar ----------
def tatarturm(t, x, y, r=0.42, hoch=0.25, saat=0, zahl=2600):
    """Fein gehacktes Rindfleisch, zu einem Türmchen gedrückt"""
    z = np.random.default_rng(saat)
    d, f = kugelnetz(2)
    v = np.arange(120) / 120 * TAU
    q = np.array([[0, hoch - 0.012], [r * 0.6, hoch - 0.012], [r * 0.93, hoch - 0.02], [r * 0.965, hoch - 0.05], [r * 0.965, 0.0]])
    kern = netz('tatar', weg(q[:, :1] * np.cos(v), q[:, :1] * np.sin(v), q[:, 1:] * np.ones_like(v)), gitter(5, 120), stoff('tatarkern', rau=1.0, matt=0), farbe=farbe(0x8e1a16))
    oben = z.uniform(0, 1, zahl) < r * r / (r * r + 2 * r * hoch * 1.15)
    w = z.uniform(0, TAU, zahl)
    a = np.where(oben, r * np.sqrt(z.uniform(0, 1, zahl)) * 0.98, r * z.uniform(0.955, 0.995, zahl))
    h = np.where(oben, hoch - 0.006 + z.uniform(-0.008, 0.010, zahl) - 0.03 * stufe(0.88, 1.0, a / r), z.uniform(0.008, hoch - 0.022, zahl))
    g = z.uniform(0.013, 0.026, (zahl, 1)) * z.uniform(0.65, 1.3, (zahl, 3))
    dr = [dreh(np.eye(3), *z.uniform(0, 360, 3)) for _ in range(zahl)]
    e = np.sign(d) * np.abs(d) ** 0.75
    p = np.einsum('kij,kjl->kil', e[None] * g[:, None], np.stack(dr)) + np.stack([a * np.cos(w), a * np.sin(w), h], 1)[:, None]
    p[..., 2] = np.maximum(p[..., 2], 0.002)
    ton = z.normal(0, 1, zahl)
    c = mische(mische(farbe(0xa8201c), farbe(0xcf3b30), stufe(-1.2, 0.8, ton)), farbe(0xf0a090), (z.uniform(0, 1, zahl) < 0.10) * 0.75)
    o = netz('tatar', p, (f[None] + np.arange(zahl)[:, None, None] * len(d)).reshape(-1, 3), nass('tatar', 0.35, (0.05, 0.012, 0.008), lack=0.7),
             farbe=np.repeat(c[:, None], len(d), 1))
    return zusammen(t, [kern, o], x, y, leg=False, tief=0)


def eigelb(r=0.15, hoch=0.105):
    v = np.linspace(0, np.pi / 2, 30)
    return drehkoerper('eigelb', [(r * math.sin(a) ** 0.94, hoch * math.cos(a) ** 0.85) for a in v] + [(r * 0.96, -0.012), (0, -0.012)],
                       nass('eigelb', 0.4, (0.05, 0.022, 0.003), rau=0.18, lack=1.0), farbe=farbe(0xfbab14))


# ---------- Baukasten: Tomatenschnitze, Stifte, Dressing, Suppen ----------
def tomatenschnitz(t, x, y, w=0, roll=180, r=0.20, saat=0, leg=False, kipp=0):
    """Ein Viertel, die Achse liegt längs: Haut aussen, auf den Schnittflächen Fleisch, Kammern und Kerne"""
    v, z = math.pi / 4, np.random.default_rng(saat + 65)

    def male(p, haut, naht):
        q, h = np.hypot(p[:, 1], p[:, 2]) / r, p[:, 0] / (0.92 * r)
        c, tief, k = tomatenfleisch(q, h, np.arctan2(p[:, 2], p[:, 1]), 4 * (saat % 3), 4)
        schale = stufe(0.25, 0.6, haut)
        rot = mische(farbe(0xd9200f), farbe(0xee4a1e), stufe(0.72, 1.0, np.abs(h)) * 0.6)
        return mische(c, rot, schale), tief * 0.30 * (1 - schale)
    o = brocken('tomate', nass('tomate'), male, (0.92 * r, r, r), [((0, math.cos(v), -math.sin(v)), 0.003), ((0, -math.cos(v), -math.sin(v)), 0.003)], (0, 0, r * 0.6), kante=26, saat=saat)
    d, f = kugelnetz(3)
    teile = []
    for s in (-1, 1):
        for i in range(7):
            h, q = (i - 3) * 0.17 + z.uniform(-0.03, 0.03), (0.44, 0.60)[i % 2] + z.uniform(-0.04, 0.04)
            e = np.array([0, s * math.sin(v), math.cos(v)])                                 # auf der Schnittfläche nach aussen
            n = np.array([0, s * math.cos(v), -math.sin(v)])
            a = e * 0.8 + [0.55 * np.sign(h + 0.01), 0, 0]                                  # die Spitze zeigt nach aussen
            a /= np.linalg.norm(a)
            teile.append(d[:, :1] * a * 0.021 + d[:, 1:2] * np.cross(n, a) * 0.0125 + (d[:, 2:] - 1) * n * 0.008 + e * q * r + [h * 0.92 * r, 0, 0])
    k = netz('kerne', np.stack(teile), (f[None] + np.arange(len(teile))[:, None, None] * len(d)).reshape(-1, 3), nass('kerne', 0.5, (0.03, 0.025, 0.01)), farbe=farbe(0xf9d98c))
    return zusammen(t, [o, k], x, y, w, leg, roll=roll, **({} if leg else {'kipp': kipp}))


def stift(art='karotte', lang=0.72, dick=0.105, saat=0):
    """Ein Rüeblistift (vierkantig) oder ein Gurkenstift (ein Viertel der Gurke, aussen grün), längs der x-Achse"""
    z = np.random.default_rng(saat + 35)
    if art == 'karotte':
        b, h = dick / 2 * z.uniform(0.95, 1.1), dick / 2 * z.uniform(0.92, 1.05)
        n = np.array([1, z.uniform(-0.12, 0.12), z.uniform(-0.12, 0.12)])

        def male(p, haut, naht):
            q = weg(p[:, 0] * 3, p[:, 1] * 26, p[:, 2] * 26)
            c = mische(farbe(0xff9a30), farbe(0xf57f1b), stufe(-0.5, 0.5, wolken(q + saat, saat)))
            c = mische(c, farbe(0xffba5c), stufe(0.2, 0.6, wolken(q * [1, 2, 2] + 5, saat + 1)) * 0.6)
            return mische(c, farbe(0xffb45a), naht * 0.35), 0.004 * wolken(q, saat + 2)
        return brocken('karotte', stoff('rueeblistift', rau=0.42, lack=0.25, lackrau=0.2, unter=0.35, tief=(0.06, 0.022, 0.004)), male, (9, 9, 9),
                       [(n, lang / 2), (-n, lang / 2), ((0, 1, 0), b), ((0, -1, 0), b), ((0, 0.05, 1), h), ((0, 0, -1), h)], kante=26, beule=0.03, saat=saat, strecke=(6, 1, 1))
    r, u = dick * 1.45, math.radians(41)

    def male(p, haut, naht):
        q = np.hypot(p[:, 1], p[:, 2]) / r
        c = mische(farbe(0xd3e59a), farbe(0xe9f1c4), stufe(0.35, 0.8, q))
        c = mische(c, farbe(0xf4f7dd), stufe(0.15, 0.5, wolken(weg(p[:, 0] * 22, p[:, 1] * 30, p[:, 2] * 30), saat)) * 0.6)
        c = mische(c, farbe(0xa9cb63), stufe(0.86, 0.95, q))
        haut = stufe(0.3, 0.62, haut)
        g = mische(farbe(0x2f6b2a), farbe(0x4f8a39), stufe(0.0, 0.5, wolken(weg(p[:, 0] * 2.5, p[:, 1] * 34, p[:, 2] * 34), saat + 3)))
        return mische(c, g, haut), 0.0035 * wolken(p * 34, saat + 1) * (1 - haut)
    n = np.array([1, z.uniform(-0.1, 0.1), z.uniform(-0.1, 0.1)])
    o = brocken('gurke', nass('gurke', 0.45, (0.03, 0.035, 0.012)), male, (np.inf, r, r),
                [(n, lang / 2), (-n, lang / 2), ((0, math.cos(u), -math.sin(u)), 0.0), ((0, -math.cos(u), -math.sin(u)), 0.0), ((0, 0, -1), -r * 0.30)], (0, 0, r * 0.68), kante=26, saat=saat, strecke=(5, 1, 1))
    p = punkte(o) - [0, 0, r * 0.66]
    o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
    return o


def dressing(t, orte, ton=0xf0d264, flach=0.42):
    """Tropfen auf dem Teller oder auf dem, was dort liegt. orte: (x, y, Halbmesser)"""
    v, a, teile = np.arange(36) / 36 * TAU, np.linspace(0, np.pi / 2, 12)[:, None], []
    for x, y, r in orte:
        z = float(t.hoehe(x, y))
        teile.append((weg(x + r * np.sin(a) * np.cos(v), y + r * np.sin(a) * np.sin(v), z + r * flach * np.cos(a) ** 0.8), farbe(ton), True))
    return netze('dressing', teile, stoff(f'dressing{ton}', rau=0.12, lack=1.0, lackrau=0.03, unter=0.3, tief=(0.04, 0.03, 0.006)))


def spiegel(r, z, werkstoff, male, n=240, m=420):
    """Die Oberfläche einer Suppe: ein Kreis, am Rand ein wenig hochgezogen. male(x, y) → Farbe, Höhe"""
    q, w = np.linspace(0, 1, n)[:, None], np.arange(m)[None] / m * TAU
    x, y = q * r * np.cos(w), q * r * np.sin(w)
    c, h = male(x, y)
    return netz('suppe', weg(x, y, z + h + 0.012 * stufe(0.955, 1.0, q)), gitter(n, m), werkstoff, farbe=c)


def bruehe():
    """Klare Brühe: Das Licht geht gerade hindurch und wird golden, obenauf spiegelt sie."""
    import bpy
    m = bpy.data.materials.new('bruehe')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    aus, mix, klar, glanz, fr, a = (t.nodes.new(f'ShaderNode{n}') for n in ('OutputMaterial', 'MixShader', 'BsdfTransparent', 'BsdfGlossy', 'Fresnel', 'Attribute'))
    a.attribute_name, glanz.inputs['Roughness'].default_value, fr.inputs['IOR'].default_value = 'farbe', 0.04, 1.5
    for von, nach in ((a.outputs['Color'], klar.inputs['Color']), (fr.outputs[0], mix.inputs[0]), (klar.outputs[0], mix.inputs[1]), (glanz.outputs[0], mix.inputs[2]), (mix.outputs[0], aus.inputs['Surface'])):
        t.links.new(von, nach)
    return m


# ---------- Gerichte ----------
def haufen(t, x, y, w, lagen, lang=(0.78, 0.98), dick=0.145, saat=0, **k):
    """Pommes auf einem Haufen um (x, y), längs in Richtung w. lagen: je Stück wie weit längs, wie weit quer, wie viel verdreht"""
    z, c, s = np.random.default_rng(saat), math.cos(math.radians(w)), math.sin(math.radians(w))
    for i, (l, q, d) in enumerate(lagen):
        t.leg(pommes(z.uniform(*lang), dick, saat=saat * 20 + i, **k), x + l * c - q * s, y + l * s + q * c, w + d, roll=90 * z.integers(4))


def portion():
    t = Tisch()
    t.dazu(teller())
    ketchup(t, -0.46, -0.36, 0.28, 0.14)
    haufen(t, 0.17, 0.07, -34, [(-0.04, -0.32, 3), (0.06, -0.11, -4), (-0.06, 0.11, 3), (0.05, 0.33, -3), (0.03, -0.21, 8), (-0.02, 0.02, -7), (-0.04, 0.23, 6), (0.0, -0.06, 30)], (0.88, 1.04), 0.17, 1)


def wurstpommes():
    t = Tisch()
    t.dazu(teller())
    t.setz(bratwurst(1.42, 0.205, 0.85, saat=2), -0.14, 0.36, 20)
    ketchup(t, -0.42, -0.34, 0.25, 0.13)
    haufen(t, 0.34, -0.28, -30, [(0.00, -0.25, 5), (0.04, -0.04, -4), (0.0, 0.17, 4), (0.02, -0.14, 14), (0.0, 0.08, -9), (0.0, -0.05, 32)], (0.70, 0.82), 0.155, 2)


def stehen(o, fuss, schraeg, neigung=62, roll=0):
    """Ein Stück, das aufrecht steckt: fuss = unteres Ende, schraeg = so viele Grad nach rechts, nach hinten gelehnt"""
    a, n = math.radians(schraeg), math.radians(neigung)
    d = np.array([math.sin(a), math.cos(a) * math.cos(n), math.cos(a) * math.sin(n)])
    p = punkte(o)
    p = dreh(p - [p[:, 0].min(), 0, 0], math.degrees(math.atan2(d[1], d[0])), math.degrees(math.asin(d[2])), roll) + fuss
    o.data.vertices.foreach_set('co', p.astype(np.float32).ravel())
    o.data.update()
    return o


def chilbipommes():
    papierschale(0.80, 0.42, 0.36, 0.15)
    for i, (x, w, l) in enumerate(((-0.33, -21, 0.90), (-0.165, -9, 1.06), (0.0, 1, 0.96), (0.165, 11, 1.08), (0.33, 22, 0.92))):
        stehen(pommes(l, 0.16, saat=60 + i), (x, 0.045, 0.05), w, roll=90 * i)
    for i, (x, w, l) in enumerate(((-0.25, -15, 0.70), (-0.05, 4, 0.78), (0.15, -7, 0.66))):
        stehen(pommes(l, 0.16, saat=70 + i), (x, -0.125, 0.05), w, roll=90 * i)
    t = Tisch()
    t.z[:] = 0.24
    ketchup(t, 0.29, -0.115, 0.185, 0.16)


def zwiebelwurst():
    t, w = Tisch(), 24
    c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
    t.setz(brothaelfte(1.68, seite=1, saat=1), -0.225 * s, 0.225 * c, w, roll=2)
    t.setz(brothaelfte(1.68, seite=-1, saat=2), 0.215 * s, -0.215 * c, w, roll=0)
    t.setz(bratwurst(1.78, 0.195, 0.10, saat=4, streifen=6, braun=1.5), 0, 0, w, tief=0.07)
    z = np.random.default_rng(2)
    for i, l in enumerate((-0.56, -0.40, -0.22, -0.06, 0.10, 0.26, 0.42, 0.57)):
        q = 0.045 * (-1) ** i - 0.06
        zwiebelring(t, l * c - q * s, l * s + q * c, z.uniform(0.115, 0.15), saat=i, band=0.048, steif=0.5)
    l = np.linspace(-0.66, 0.66, 60)
    q = 0.085 * np.cos(np.linspace(0, 8 * np.pi, 60)) - 0.05                          # eine weiche Schlangenlinie
    senf(t, np.stack([l * c - q * s, l * s + q * c], 1), 0.042)


def roestinature():
    t = Tisch()
    t.dazu(teller())
    pfuetze([(0.30, -0.26, 0.34), (0.46, 0.02, 0.30), (0.06, -0.44, 0.24), (0.10, -0.1, 0.3)], 0.050, 0.030, farbe(0xc9762a), farbe(0x7d3c10))
    for o in roesti(0.62, 0.15, 1):
        t.dazu(rueck(o, -0.20, 0.12, 0.050))
    for i, (x, y, r) in enumerate([(0.42, -0.24, 0.150), (0.42, -0.24, 0.085), (0.58, 0.02, 0.120), (0.20, -0.47, 0.130), (0.20, -0.47, 0.070), (0.40, -0.47, 0.085), (0.62, -0.20, 0.080)]):
        zwiebelring(t, x, y, r, saat=i + 20, band=0.050, dick=0.038, art='geschmort', steif=0.85)
    t.setz(petersilie(1.4), -0.22, 0.06, 84, tief=0.01)


def steak_nature():
    t = Tisch()
    t.dazu(goldteller())
    steaksauce([(-0.20, -0.14, 0.46), (0.08, -0.20, 0.46), (0.32, -0.06, 0.34)])
    t.setz(steak(0.52, 0.45, 0.34, saat=1), 0, 0.08)
    t.leg(rosmarin(0.72), 0.02, 0.10, 20)


def goldene_pommes():
    t = Tisch()
    t.dazu(goldteller())
    haufen(t, 0, 0.06, 30, [(0, -0.25, 0), (0, 0.25, 0)], (0.90, 0.94), 0.205, 6, krumm=0.3)
    haufen(t, 0, 0.06, 120, [(0, -0.25, 0), (0, 0.25, 0)], (0.90, 0.94), 0.205, 7, krumm=0.3)
    haufen(t, 0, 0.06, 30, [(0, 0, 0)], (0.92, 0.96), 0.205, 8, krumm=0.3)
    dressing(t, [(0.62 * math.cos(w), 0.02 + 0.62 * math.sin(w), 0.066 - 0.007 * i) for i, w in enumerate(np.radians(np.linspace(200, 322, 8)))], 0x5a1f06, 0.5)
    t.setz(petersilie(1.3), 0.0, 0.04, 80, tief=0.01)


def tomaten():
    t = Tisch()
    t.dazu(goldteller())
    for i, w in enumerate(np.linspace(168, 12, 5)):
        tomatenscheibe(t, 0.425 * math.cos(math.radians(w)), -0.09 + 0.40 * math.sin(math.radians(w)), 25 * i, 0.325, 0.064, saat=i, tief=0.030 if i else 0.005)      # weich: Sie drücken sich zusammen
    t.setz(basilikum(1.6), 0.0, -0.44, 92)
    dressing(t, [(-0.50, -0.40, 0.040), (-0.37, -0.50, 0.028), (-0.24, -0.58, 0.036), (0.24, -0.58, 0.026), (0.37, -0.51, 0.038), (0.50, -0.42, 0.028), (-0.64, -0.34, 0.026), (0.63, -0.35, 0.034)])


def garbe(t, x, y, stifte, taille=0.19, hoch=0.34, raus=0.10, dreher=0.30):
    """Stifte aufrecht im Kreis, mit Schnittlauch zusammengebunden (hoch: wie weit über dem Teller)"""
    p, ab = [], float(t.hoehe(x, y))
    for i, o in enumerate(stifte):
        w = i / len(stifte) * TAU + 0.2
        r, u = np.array([math.cos(w), math.sin(w), 0]), np.array([-math.sin(w), math.cos(w), 0])
        a = raus * r + dreher * u + [0, 0, 1]
        a /= np.linalg.norm(a)
        b = r - (r @ a) * a
        b /= np.linalg.norm(b)
        q = (punkte(o) + [0.09, 0, 0]) @ np.stack([a, np.cross(b, a), b]) + taille * r + [x, y, hoch + ab]
        q[:, 2] = np.maximum(q[:, 2], ab + 0.002)
        p.append(q)
        o.data.vertices.foreach_set('co', q.astype(np.float32).ravel())
        o.data.update()
        t.dazu(o)
    # Das Band folgt der Hülle der Stifte
    q = np.concatenate(p)
    q = q[np.abs(q[:, 2] - hoch - ab) < 0.03][:, :2] - [x, y]
    w = np.arange(240) / 240 * TAU
    e = np.stack([np.cos(w), np.sin(w)], 1)
    h = (q @ e.T).max(0)
    r = np.min([np.where(np.cos(w - v) > 0.2, k / np.maximum(np.cos(w - v), 0.2), 9) for v, k in zip(w, h)], 0) + 0.010
    gruen, teile = farbe(0x5a9a35), []
    for l in (-0.022, 0.006, 0.030):
        b = weg(x + r * e[:, 0], y + r * e[:, 1], hoch + ab + l + 0.012 * np.sin(w * 2 + l * 90))
        teile.append((roehre(np.concatenate([b, b[:2]]), 0.0145, 12), gruen, True))
    v = int(np.argmin(np.abs(w - 1.5 * math.pi - 0.15)))
    k = np.array([x + (r[v] + 0.02) * e[v, 0], y + (r[v] + 0.02) * e[v, 1], hoch + ab + 0.004])
    for dx, dz in ((-0.17, -0.16), (0.15, -0.20), (0.20, 0.03)):
        teile.append((roehre(linie([k, k + [dx * 0.45, -0.045, dz * 0.25 + 0.02], k + [dx, -0.05, dz]], 30), 0.0125 * spitz(30, 0.05, 0.6), 12),
                      mische(gruen, farbe(0x86bf4c), np.linspace(0, 1, 30)[:, None] * np.ones(12)), True))
    v = np.arange(24) / 24 * TAU
    u = np.linspace(0, np.pi, 14)[:, None]
    teile.append((weg(np.sin(u) * np.cos(v) * 0.030, np.sin(u) * np.sin(v) * 0.024, np.cos(u) * 0.034) + k, gruen, True))
    netze('schnittlauch', teile, kraut())


def crudites():
    t = Tisch()
    t.dazu(goldteller())
    garbe(t, -0.24, 0.14, [stift('karotte' if i % 2 else 'gurke', 0.96 + 0.03 * (i % 3), (0.105, 0.135)[i % 2], saat=i) for i in range(8)])
    k, h, r = schale(0.60, 0.34, 0.30)

    def male(x, y):                                                              # in der Mitte mit dem Löffel verrührt
        q = np.hypot(x, y)
        wirbel = 0.030 * np.exp(-(q / 0.30) ** 2) * (1 + 0.7 * np.sin(2 * np.arctan2(y, x) + q * 22))
        return np.broadcast_to(farbe(0xfbe3a6), (*x.shape, 3)), wirbel + 0.004 * wolken(weg(x * 6, y * 6, 0), 2)
    d = spiegel(r, h, stoff('dip', rau=0.35, lack=0.5, lackrau=0.15, unter=0.35, tief=(0.03, 0.02, 0.01)), male)
    for o in [*k, d]:
        t.dazu(rueck(o, 0.38, -0.24, 0.040, 0.54))
    z = np.random.default_rng(4)
    a, b = z.uniform(0, TAU, 18), np.sqrt(z.uniform(0.02, 0.9, 18)) * 0.21
    schnipsel(t, np.stack([0.38 + b * np.cos(a), -0.24 + b * np.sin(a)], 1), 1, 0.014)


def salat():
    t = Tisch()
    t.dazu(goldteller())
    for i, w in enumerate(np.arange(5) * 72 + 90):
        t.leg(gurkenscheibe(0.29, 0.05, saat=i), 0.44 * math.cos(math.radians(w)), 0.44 * math.sin(math.radians(w)), w)
    for i, (x, y, w) in enumerate([(-0.17, 0.09, 14), (0.18, 0.11, -18), (-0.16, -0.17, -12), (0.19, -0.16, 16)]):
        tomatenschnitz(t, x * 1.12, y * 1.1, w, saat=i, r=0.22)
    t.setz(basilikum(1.15), 0.01, 0.05, 90)
    dressing(t, [(0.45 * math.cos(w), 0.45 * math.sin(w), r) for w, r in ((3.6, 0.026), (3.95, 0.018), (4.2, 0.024), (5.2, 0.026), (5.6, 0.018), (5.95, 0.024), (6.4, 0.018), (2.9, 0.02))])


def steak_karotte():
    t = Tisch()
    t.dazu(goldteller())
    steaksauce([(-0.32, -0.14, 0.40), (-0.10, -0.28, 0.36), (0.08, -0.36, 0.22)])
    t.setz(steak(0.43, 0.38, 0.32, saat=3), -0.29, 0.08)
    for i, (x, y, w) in enumerate([(0.44, 0.25, -157), (0.52, 0.03, -154), (0.58, -0.19, -158), (0.49, 0.14, -152), (0.56, -0.08, -160)]):
        t.leg(karotte(0.44, 0.112, saat=i), x, y, w, steil=0.2)
    t.leg(rosmarin(0.55), -0.29, 0.10, 160)


def eintopf():
    t = Tisch()
    t.dazu(goldteller())
    _, h, r = schale(0.82, 0.46)
    z = np.random.default_rng(1)
    auge = np.concatenate([z.uniform(-0.62, 0.62, (30, 2)), z.uniform(0.012, 0.034, (30, 1))], 1)

    def male(x, y):
        c = mische(farbe(0xf7c86c), farbe(0xffeabf), stufe(0.55, 1.0, np.hypot(x, y) / r))
        d = np.min([np.hypot(x - a, y - b) / k for a, b, k in auge], 0)                  # Fettaugen
        return mische(c, farbe(0xffdf8e), stufe(1.0, 0.9, d)), 0.0012 * wolken(weg(x * 5, y * 5, 0), 1) + 0.004 * np.sqrt(np.clip(1 - d * d, 0, 1))
    spiegel(r, h, bruehe(), male)
    s = Tisch()
    s.z[:] = h - 0.10
    for i, (x, y, w) in enumerate([(-0.38, 0.20, 20), (0.10, 0.42, 100), (0.42, -0.04, 60), (-0.10, -0.32, 0)]):
        s.setz(kartoffel(0.17, saat=i + 4, art='gekocht'), x, y, w)
    for i, (x, y, w) in enumerate([(-0.12, 0.12, 30), (0.47, 0.27, -30), (-0.46, -0.14, 70), (0.22, -0.34, 20)]):
        s.leg(karotte(0.29, 0.105, saat=i + 5), x, y, w)
    for i, (x, y, w) in enumerate([(0.14, 0.02, 10), (-0.20, 0.45, 60), (0.44, -0.30, -40)]):
        s.setz(zwiebelstueck(0.16, saat=i, gar=0.12), x, y, w, roll=160)
    s.setz(petersilie(1.4), -0.08, -0.06, 80)


def pfanne():
    t = Tisch()
    for o in kupferpfanne(0.72, 0.21, (44, 0.62)):
        t.dazu(o)
    stuecke = [('k', 0.47, 250), ('r', 0.47, 295), ('z', 0.49, 340), ('k', 0.46, 22), ('r', 0.47, 68), ('k', 0.46, 112), ('r', 0.48, 158), ('z', 0.47, 204), ('k', 0.17, 100), ('r', 0.18, 330), ('z', 0.17, 215)]
    for i, (art, r, w) in enumerate(stuecke):
        x, y = r * math.cos(math.radians(w)), r * math.sin(math.radians(w)) - 0.01
        if art == 'k':
            t.leg(kartoffel(0.185, saat=i), x, y, w + 80, steil=0.3)
        elif art == 'r':
            t.leg(karotte(0.33, 0.112, saat=i), x, y, (-148, -28, -52, -132)[(i > 1) + (i > 4) + (i > 8)], steil=0.3)
        else:
            t.setz(zwiebelstueck(0.18, saat=i, gar=0.9), x, y, (i * 40) % 70 - 30, roll=160)
    t.setz(petersilie(1.4), 0.02, 0.0, 80)


def tatar():
    t = Tisch()
    t.dazu(goldteller())
    tatarturm(t, 0, 0.12, 0.46, 0.30)
    t.setz(eigelb(0.185, 0.13), 0, 0.12, tief=0.02)
    for i, (x, y, r) in enumerate([(0.27, -0.50, 0.13), (0.27, -0.50, 0.075), (-0.30, -0.49, 0.13), (-0.51, -0.31, 0.10)]):
        zwiebelring(t, x, y, r, saat=i, art='roh', band=0.055, dick=0.026, steif=1)
    t.setz(petersilie(1.3), 0.17, 0.29, 60, tief=0.01)


def frites():
    t = Tisch()
    t.dazu(goldteller())
    steaksauce([(-0.36, -0.10, 0.36), (-0.22, -0.28, 0.32), (-0.08, -0.36, 0.20)])
    t.setz(steak(0.40, 0.36, 0.32, saat=4), -0.33, 0.12)
    haufen(t, 0.36, -0.06, -46, [(0.06, -0.22, 2), (0.04, -0.11, -3), (0.01, 0.0, 2), (-0.02, 0.11, -2), (-0.03, 0.22, 3),
                                 (0.05, -0.16, 6), (0.0, -0.05, -5), (0.0, 0.07, 5), (-0.03, 0.17, -6), (0, 0.0, 24)], (0.64, 0.78), 0.100, 9)
    t.leg(rosmarin(0.50), -0.33, 0.14, 160)


def suppe():
    t = Tisch()
    t.dazu(goldteller())
    _, h, r = schale(0.82, 0.42)

    def male(x, y):
        # Der Rahm: eine Spirale von innen nach aussen, sie wird dünner
        q, d = np.hypot(x, y), 9.0
        for k in range(3):
            u = ((np.arctan2(y, x) - 0.5) % TAU + k * TAU) / (1.72 * TAU)
            d = np.minimum(d, np.where(u < 1, np.abs(q - 0.13 - 0.40 * u) - 0.034 * np.sqrt(np.clip(u / 0.08, 0, 1)) * np.sqrt(np.clip(1 - u, 0, 1)), 9))
        rahm = stufe(0.006, -0.006, d + 0.005 * wolken(weg(x * 9, y * 9, 0), 4, 2))
        c = mische(farbe(0xcb3d17), farbe(0xb4300d), stufe(-0.4, 0.5, wolken(weg(x * 7, y * 7, 0), 2)))
        c = mische(c, farbe(0xe8702c), stufe(0.90, 1.0, q / r) * 0.6)
        return mische(c, farbe(0xfff0d2), rahm), 0.004 * rahm + 0.0012 * wolken(weg(x * 9, y * 9, 0), 5)
    t.dazu(spiegel(r, h, stoff('tomatensuppe', rau=0.22, lack=0.6, lackrau=0.08, unter=0.3, tief=(0.05, 0.015, 0.005)), male, 420, 1100))
    z = np.random.default_rng(3)
    a, b = z.uniform(0, TAU, 34), np.sqrt(z.uniform(0.25, 0.80, 34)) * r
    schnipsel(t, np.stack([b * np.cos(a), b * np.sin(a)], 1), 1, 0.013)
    t.setz(basilikum(1.7), 0, 0, 95)


def carpaccio():
    t = Tisch()
    t.dazu(goldteller())
    for i, w in enumerate(np.arange(10) * 36 + 90):
        t.leg(gurkenscheibe(0.235, 0.016, saat=i), 0.47 * math.cos(math.radians(w)), 0.02 + 0.47 * math.sin(math.radians(w)), w)
    for i, (x, y, w) in enumerate([(-0.15, 0.07, 14), (0.16, 0.09, -18), (-0.14, -0.15, -12), (0.17, -0.14, 16)]):
        tomatenschnitz(t, x, y, w, saat=i, r=0.165)
    t.setz(basilikum(1.1), 0.01, -0.02, 90)
    dressing(t, [(0.47 * math.cos(w), 0.02 + 0.47 * math.sin(w), r) for w, r in ((3.3, 0.018), (3.6, 0.026), (3.95, 0.018), (4.4, 0.024), (4.9, 0.018),
                                                                                 (5.3, 0.026), (5.7, 0.018), (6.05, 0.024), (0.6, 0.018), (2.4, 0.018))])


def irgendetwas():
    goldteller()
    silberhaube(0.70, 0.57)
    fragezeichen(0, 0.05, 0.80, 0.52)
    glanzhimmel()
    return {'neigung': 37}


GERICHTE = {'portion': portion, 'wurstpommes': wurstpommes, 'chilbipommes': chilbipommes, 'zwiebelwurst': zwiebelwurst, 'roestinature': roestinature, 'steak_nature': steak_nature, 'pommes': goldene_pommes,
            'tomaten': tomaten, 'crudites': crudites, 'salat': salat, 'steak_karotte': steak_karotte, 'eintopf': eintopf, 'pfanne': pfanne, 'tatar': tatar, 'frites': frites, 'suppe': suppe, 'carpaccio': carpaccio,
            'irgendetwas': irgendetwas}


# ---------- Ablauf ----------
def machen(name, probe=False):
    zeit, aus = time.time(), PROBEN if probe else ZIEL
    if name in AUSSCHNITTE:
        a = ausschneiden(name)
    else:
        studio()
        kamera(**(GERICHTE[name]() or {}))
        a = entwickeln(*(belichten(1, 48) if probe else belichten()))
    aus.mkdir(parents=True, exist_ok=True)
    b = Image.fromarray(np.round(np.clip(a, 0, 255)).astype(np.uint8))
    if probe:
        b.save(aus / f'{name}.png')
    daten = webp(b)
    (aus / f'{name}.webp').write_bytes(daten)
    print(f'{name}: {time.time() - zeit:.1f} s, {len(daten) / 1024:.0f} KB', flush=True)


def webp(b):
    """Beim Packen verrutschen flache Farben um ein, zwei Stufen, je nach Güte an anderen Orten. Genommen wird die erste Güte, bei der der Bildrand überall GRUND bleibt."""
    beste = np.inf, b''
    for q in (82, 83, 84, 85, 86, 81, 80, 87, 88, 79, 78, 89, 90, 91):
        d = io.BytesIO()
        b.save(d, 'WEBP', quality=q, method=6)
        a = np.asarray(Image.open(d).convert('RGB'), float)
        weit = np.maximum(np.abs(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]) - rgb(GRUND)) - 1, 0).sum()          # eine Stufe Rundung ist immer dabei
        if weit < beste[0]:
            beste = weit, d.getvalue()
        if weit == 0:
            break
    return beste[1]


def kontaktbogen(namen, spalten=6, breit=300):
    """Alle fertigen Bilder auf einem Blatt, mit Namen"""
    hoch, schrift = breit * HOCH // BREIT, ImageFont.load_default(17)
    b = Image.new('RGB', (spalten * breit, math.ceil(len(namen) / spalten) * (hoch + 26)), tuple(int(v) for v in rgb(GRUND)))
    feder = ImageDraw.Draw(b)
    for i, n in enumerate(namen):
        x, y = i % spalten * breit, i // spalten * (hoch + 26)
        b.paste(Image.open(ZIEL / f'{n}.webp').convert('RGB').resize((breit, hoch), Image.LANCZOS), (x, y))
        feder.text((x + breit / 2, y + hoch + 8), n, fill=(90, 62, 40), font=schrift, anchor='mm')
    b.save(PROBEN / 'kontaktbogen.jpg', quality=92)
    print(PROBEN / 'kontaktbogen.jpg')


if __name__ == '__main__':
    namen = [a for a in sys.argv[1:] if a[0] != '-'] or [*AUSSCHNITTE, *GERICHTE]
    if '--bogen' in sys.argv:
        kontaktbogen(namen)
    else:
        for n in namen:
            machen(n, '--probe' in sys.argv)
