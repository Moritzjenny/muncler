"""Blätter, Tannenzweige, Gras, Blüten und ganze Bäume für die Naturszenen: ein Bild mit zwölf Feldern (web/laub.webp).

    python modelle/blender/laub.py web/laub.webp [vorschau.png]        (Python mit bpy, numpy und Pillow)

In Blender stehen echte kleine Blätter: gewölbt, gefaltet, mit Rippen. Cycles schaut von oben darauf und schreibt vier Dinge in EIN Bild:
R wie hell (Schatten zwischen den Blättern, Rippen, jedes Blatt etwas anders), G und B wohin die Fläche schaut (x und y), A wo überhaupt Blatt ist.
Die Farbe fehlt mit Absicht: Sie kommt im Spiel vom gebackenen Raum (src/spiel/laub.js). So passt dasselbe Bild zu Frühling, Herbst und Abendrot.
Felder, von links oben: Laub gross, Laub fein, Tannenzweig, Tannenzweig fein / Gras, Gras mit Ähren, Blütenball, Blüten locker / Rose, drei Rosen, ganze Tanne, ganze Laubkrone
"""
import sys, math, os, tempfile
import numpy as np
import bpy

ZIEL = sys.argv[1] if len(sys.argv) > 1 else 'laub.webp'
VORSCHAU = sys.argv[2] if len(sys.argv) > 2 else None
B, H, MEHR = 1024, 768, 2
Z = np.random.default_rng(7)
ecken, flaechen, eigen = [], [], []          # eigen je Ecke: (Zufall je Blatt, quer -1..1, längs 0..1)


def dreh(p, winkel, achse):
    c, s = math.cos(winkel), math.sin(winkel); x, y, z = p[..., 0], p[..., 1], p[..., 2]
    return np.stack({'x': (x, y * c - z * s, y * s + z * c), 'y': (x * c + z * s, y, -x * s + z * c), 'z': (x * c - y * s, x * s + y * c, z)}[achse], -1)


def netz(p, quer, laengs, nr):
    """p: Gitter (n, m, 3) von Punkten wird eine Fläche"""
    n, m = p.shape[:2]; o = len(ecken); ecken.extend(p.reshape(-1, 3).tolist()); eigen.extend(zip([nr] * (n * m), quer.reshape(-1).tolist(), laengs.reshape(-1).tolist()))
    for i in range(n - 1):
        for j in range(m - 1): a = o + i * m + j; flaechen.append((a, a + 1, a + m + 1, a + m))


def blatt(wo, richtung, lang, breit, neigung=0.3, rolle=0.0, wolbung=0.5, falte=0.35, form='oval', n=8, m=5, zacken=0.0, nr=None):
    s = np.linspace(0, 1, n)[:, None]; q = np.linspace(-1, 1, m)[None, :]
    if form == 'oval': b = np.sin(np.pi * s ** 0.82) ** 0.85 * (1 - 0.12 * s)
    elif form == 'halm': b = (1 - s) ** 0.75 * (0.55 + 0.45 * np.minimum(1, s * 6))
    elif form == 'nadel': b = np.minimum(1, (1 - s) * 3.2) * np.minimum(1, 0.6 + s * 4)
    else: b = np.minimum(1, s * 2.6) ** 0.7 * np.sqrt(np.maximum(0, 1 - np.maximum(0, (s - 0.45) / 0.55) ** 2.4)) * (1 - 0.1 * np.exp(-((s - 1) / 0.12) ** 2))      # Blütenblatt: breit, vorne rund
    if zacken: b = b * (1 - zacken * np.abs(((s * 7) % 1) - 0.5))
    x = s * lang + 0 * q; y = q * breit * b / 2; z = np.abs(q) ** 1.4 * breit * falte * b - wolbung * lang * s ** 2 * 0.5 + 0 * x
    p = np.stack([x, y, z], -1); p = dreh(p, rolle, 'x'); p = dreh(p, -neigung, 'y'); p = dreh(p, richtung, 'z') + np.array(wo)
    netz(p, q + 0 * s, s + 0 * q, float(Z.random()) if nr is None else nr)


def stiel(pfad, dick, nr=0.35):
    p = np.array(pfad, float); n = len(p); r = np.linspace(dick, dick * 0.45, n); w = np.linspace(0, 2 * math.pi, 7); ringe = []
    for i in range(n):
        t = p[min(n - 1, i + 1)] - p[max(0, i - 1)]; t = t / (np.linalg.norm(t) + 1e-9); a = np.cross(t, [0, 0, 1.0]); a = a / (np.linalg.norm(a) + 1e-9); b = np.cross(t, a)
        ringe.append(p[i] + r[i] * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b))
    g = np.array(ringe); netz(g, np.zeros(g.shape[:2]), np.zeros(g.shape[:2]), nr)


def laub(cx, cy, zahl, lang, breit, zweige, zacken=0.0):
    """Ein Büschel: Zweige aus der Mitte, daran die Blätter, oben die jüngsten"""
    for k in range(zweige):
        w = 2 * math.pi * k / zweige + Z.normal(0, 0.18); r = 0.33 + Z.random() * 0.06; e = np.array([math.cos(w) * r, math.sin(w) * r, -0.05]); m = e * 0.5 + np.array([-e[1], e[0], 0]) * Z.normal(0, 0.12)
        stiel([[cx, cy, 0], [cx + m[0], cy + m[1], 0.02], [cx + e[0], cy + e[1], -0.05]], 0.008)
        for i in range(zahl):
            t = (i + 0.6) / zahl; p = m * 2 * t * (1 - t) + e * t * t; s = 1 if i % 2 else -1; g = 0.72 + 0.4 * Z.random()
            blatt([cx + p[0], cy + p[1], 0.02 + 0.1 * (1 - t) + Z.random() * 0.05], w + s * (0.95 - 0.5 * t) + Z.normal(0, 0.22), lang * g, breit * g, 0.12 + Z.random() * 0.35, Z.normal(0, 0.35), 0.5 + Z.random() * 0.5, 0.32, zacken=zacken)
        blatt([cx + e[0] * 0.93, cy + e[1] * 0.93, 0.03], w + Z.normal(0, 0.15), lang * 0.95, breit * 0.9, 0.15, Z.normal(0, 0.3), 0.5)
    for i in range(6): blatt([cx + Z.normal(0, 0.05), cy + Z.normal(0, 0.05), 0.14 + i * 0.012], Z.random() * 6.28, lang * 0.8, breit * 0.8, 0.45, Z.normal(0, 0.4), 0.5, zacken=zacken)


def tanne(cx, cy, seiten, nadel, dicht, breit=0.0125):
    """Ein flacher Zweig, unten angewachsen (y = 0), die Spitze oben"""
    def nadeln(a, b, hoch, laenge):
        d = np.array(b) - np.array(a); l = np.linalg.norm(d[:2]); w = math.atan2(d[1], d[0]); n = max(4, int(l * dicht))
        for i in range(n):
            t = (i + 0.5) / n; p = np.array(a) + d * t
            for s in (-1, 1, 0): blatt([p[0], p[1], hoch + 0.012 + (0.01 if s == 0 else 0)], w + s * (0.92 + Z.normal(0, 0.09)) + (Z.normal(0, 0.3) if s == 0 else 0), laenge * (0.85 + 0.3 * Z.random()) * (1 - 0.35 * t), breit, 0.12 + (0.35 if s == 0 else 0) + Z.random() * 0.12, Z.normal(0, 0.5), 0.25, 0.3, 'nadel', 5, 3)
        blatt([b[0], b[1], hoch + 0.012], w, laenge * 0.7, breit, 0.1, 0, 0.1, 0.3, 'nadel', 5, 3)
    y0, y1 = cy - 0.47, cy + 0.38; stiel([[cx, y0, 0], [cx + 0.01, cy, 0.02], [cx, y1, 0]], 0.011); nadeln([cx, y0 + 0.02, 0], [cx, y1, 0], 0.03, nadel)
    for i in range(seiten):
        t = (i + 0.4) / seiten; y = y0 + 0.03 + (y1 - y0 - 0.06) * t; l = 0.42 * (1 - t) ** 0.75 + 0.07; s = 1 if i % 2 else -1; w = math.pi / 2 - s * (0.98 - 0.25 * t + Z.normal(0, 0.05)); e = [cx + math.cos(w) * l, y + math.sin(w) * l, -0.02]
        stiel([[cx, y, 0], [(cx + e[0]) / 2, (y + e[1]) / 2 + 0.01, 0.015], e], 0.007); nadeln([cx, y, 0], e, 0.0 + 0.02 * (i % 2), nadel * (0.95 - 0.25 * t))


def gras(cx, cy, zahl, aehren):
    y0 = cy - 0.49
    for i in range(zahl):
        x = cx + Z.normal(0, 0.13); aussen = (x - cx) / 0.3; hoch = (0.93 - 0.42 * min(1, abs(aussen))) * (0.55 + 0.45 * Z.random())
        blatt([x, y0, Z.random() * 0.12], math.pi / 2 - aussen * 0.42 + Z.normal(0, 0.12), hoch, 0.03 + Z.random() * 0.018, 0.02, Z.normal(0, 0.9), 0.25 + Z.random() * 0.5, 0.35, 'halm', 12, 3)
    for i in range(aehren):
        x = cx + Z.normal(0, 0.1); w = math.pi / 2 - (x - cx) * 1.6; l = 0.72 + Z.random() * 0.18; e = [x + math.cos(w) * l, y0 + math.sin(w) * l, 0.16]; stiel([[x, y0, 0.1], [(x + e[0]) / 2, (y0 + e[1]) / 2, 0.15], e], 0.005, 0.8)
        for k in range(16): t = k / 15; blatt([e[0] - math.cos(w) * 0.17 * (1 - t), e[1] - math.sin(w) * 0.17 * (1 - t), 0.17], w + (1 if k % 2 else -1) * 0.55, 0.045, 0.018, 0.2, 0, 0.2, 0.3, 'oval', 5, 3)


def bluete(p, g, blaetter, breit, heben, kippx, kippy, mitte=True):
    r0 = Z.random() * 6.28; o = len(ecken)
    for k in range(blaetter): blatt([0, 0, 0], r0 + k * 6.2832 / blaetter + Z.normal(0, 0.05), g, g * breit, heben + Z.normal(0, 0.06), Z.normal(0, 0.12), 0.55, 0.12, 'bluete', 8, 7)
    if mitte:
        for k in range(5): w = k * 1.2566; blatt([math.cos(w) * g * 0.1, math.sin(w) * g * 0.1, g * 0.05], w, g * 0.12, g * 0.1, 1.0, 0, 0.2, 0.2, 'oval', 4, 3)
    q = np.array(ecken[o:]); q = dreh(dreh(q, kippx, 'x'), kippy, 'y') + np.array(p)
    ecken[o:] = q.tolist()


def ball(cx, cy, radius, zahl, g, blaetter, breit):
    """Blütenball: kleine Blüten auf einer Halbkugel, dicht an dicht"""
    for i in range(zahl):
        h = 1 - (i + 0.5) / zahl * 0.96; r = math.sqrt(1 - h * h); w = i * 2.39996; x, y = math.cos(w) * r, math.sin(w) * r
        bluete([cx + x * radius, cy + y * radius, h * radius * 0.62], g * (0.88 + 0.24 * Z.random()), blaetter, breit, 0.18, -y * 0.75 + Z.normal(0, 0.12), x * 0.75 + Z.normal(0, 0.12))


def rose(cx, cy, g, hoch=0.0):
    """Eine offene Rose von vorn: Jedes Blatt ist ein Stück Schale um die Mitte, innen eng und steil, aussen weit und flach, der Rand rollt nach aussen"""
    s = np.linspace(0, 1, 13)[:, None]; q = np.linspace(-1, 1, 15)[None, :]; dreh0 = Z.random() * 6.28
    for zahl, r0, r1, z0, z1, spann, rolle in ((2, 0.0, 0.055, 0.2, 0.62, 1.9, 0.0), (3, 0.03, 0.12, 0.1, 0.6, 1.35, 0.01), (3, 0.05, 0.2, 0.05, 0.56, 1.25, 0.02), (4, 0.08, 0.31, 0.0, 0.5, 1.1, 0.035), (5, 0.1, 0.45, -0.05, 0.42, 0.95, 0.05), (5, 0.14, 0.62, -0.1, 0.31, 0.86, 0.07), (6, 0.18, 0.8, -0.15, 0.17, 0.74, 0.08), (7, 0.2, 0.95, -0.2, 0.03, 0.62, 0.07)):
        dreh0 += 0.9
        for k in range(zahl):
            weit = 1 + Z.normal(0, 0.035); t = s * (1 - 0.2 * np.abs(q) ** 3.2) + 0 * q; r = (r0 + (r1 * weit - r0) * t ** 1.4 + rolle * t ** 9) * (1 + 0.075 * q); z = z0 + (z1 - z0) * t ** 0.75 - rolle * 1.1 * t ** 9; w = dreh0 + k * 6.2832 / zahl + q * spann + Z.normal(0, 0.05)
            netz(np.stack([cx + r * np.cos(w) * g, cy + r * np.sin(w) * g, hoch + z * g], -1), 0 * t + 0.6, t, 0.25 + 0.75 * float(Z.random()))


def dreirosen(cx, cy):
    for k in range(3): w = 0.5 + k * 2.0944; rose(cx + math.cos(w) * 0.215, cy + math.sin(w) * 0.215, 0.235 + 0.015 * k, 0.05 * k)
    for k in range(9): w = k * 0.698 + 0.2; blatt([cx + math.cos(w) * 0.2, cy + math.sin(w) * 0.2, -0.12], w, 0.27, 0.13, 0.1, Z.normal(0, 0.3), 0.4, nr=-0.5)


def tannenbaum(cx, cy):
    """Eine ganze Tanne von der Seite: Stufe um Stufe hängen die Äste, jede unten breiter; steht auf dem unteren Rand"""
    y0 = cy - 0.49; stiel([[cx, y0, 0], [cx, cy, 0], [cx, cy + 0.42, 0]], 0.022, -0.6); stufen = 30
    for i in range(stufen):
        t = i / stufen; y = y0 + 0.13 + 0.8 * t ** 0.96; absatz = 1 - (i % 5) / 5; l = (0.33 * (1 - t) ** 0.9 + 0.012) * (0.6 + 0.5 * absatz); n = 14 if t < 0.6 else 9; a0 = Z.random() * 6.28
        for k in range(n):
            a = a0 + k * 6.2832 / n + Z.normal(0, 0.1); lang = l * (0.85 + 0.25 * Z.random()); dx, dz = math.cos(a) * lang, math.sin(a) * lang * 0.7; fall = 0.36 * lang + 0.01; m = max(3, int(lang * 36))
            for s in range(m):
                u = (s + 0.7) / m; p = [cx + dx * u, y - fall * u * u + 0.03 * u, dz * u]; w = math.atan2(-fall * 1.5 * u - 0.01, dx if abs(dx) > 0.02 else 0.02 * (1 if dx >= 0 else -1))
                for q in (-1, 0, 1): blatt(p, w + q * 0.62 + Z.normal(0, 0.1), 0.047 * (1.15 - 0.45 * t) * (1 if q else 1.2), 0.013, 0.12 + Z.random() * 0.3, Z.normal(0, 0.4), 0.5, 0.3, 'oval', 4, 3, nr=-0.75 + 1.5 * u * (0.45 + 0.55 * absatz) + 0.25 * Z.random())
    for k in range(7): blatt([cx, cy + 0.4 + 0.006 * k, 0.05], math.pi / 2 + (k - 3) * 0.16, 0.085 - abs(k - 3) * 0.012, 0.013, 0.1, 0, 0.1, 0.3, 'oval', 4, 3, nr=0.5)


def krone(cx, cy):
    """Eine ganze Laubkrone von der Seite: Ballen aus kleinen Blättern, oben im Licht, unten im Schatten, ohne Stamm"""
    ballen = [(0, 0.24, 0.0, 0.2), (-0.22, 0.12, 0.02, 0.19), (0.23, 0.1, 0.0, 0.19), (0.02, 0.05, 0.16, 0.2), (-0.29, -0.09, -0.02, 0.16), (0.3, -0.1, -0.02, 0.155), (-0.14, -0.12, 0.13, 0.17), (0.15, -0.13, 0.12, 0.17), (0.0, -0.21, 0.02, 0.17)]
    for bx, by, bz, r in ballen:
        for i in range(int(1500 * r * r / 0.04)):
            h = Z.random() * 1.2 - 0.2; w = Z.random() * 6.2832; q = math.sqrt(max(0, 1 - h * h)); n = [math.cos(w) * q, math.sin(w) * q, h]; e = r * (0.9 + 0.2 * Z.random())
            blatt([cx + bx + n[0] * e, cy + by + n[1] * e, bz + n[2] * e], w + Z.normal(0, 0.8), 0.052 * (0.8 + 0.5 * Z.random()), 0.03, 0.5 * h - 0.1 + Z.normal(0, 0.35), Z.normal(0, 0.5), 0.5, 0.3, 'oval', 4, 3, nr=max(-1.1, min(1, -0.05 + 0.85 * n[1] + 0.5 * by + 0.4 * (Z.random() - 0.5))))


def feld(cx, cy, was, *mehr, steht=False):
    """Ein Feld bauen und so verkleinern, dass es nirgends ins Nachbarfeld ragt"""
    o = len(ecken); was(cx, cy, *mehr); q = np.array(ecken[o:]); m = np.array([cx, cy - 0.49 if steht else cy, 0]); d = q - m
    f = min(1.0, 0.485 / max(1e-6, np.abs(d[:, 0]).max()), (0.97 if steht else 0.485) / max(1e-6, np.abs(d[:, 1]).max())); ecken[o:] = (m + d * f).tolist()


feld(0.5, 2.5, laub, 6, 0.2, 0.115, 7); feld(1.5, 2.5, laub, 9, 0.125, 0.068, 9, 0.25); feld(2.5, 2.5, tanne, 15, 0.075, 44); feld(3.5, 2.5, tanne, 21, 0.055, 60, 0.0105)
feld(0.5, 1.5, gras, 58, 0, steht=True); feld(1.5, 1.5, gras, 40, 5, steht=True); feld(2.5, 1.5, ball, 0.4, 62, 0.078, 4, 0.98)
feld(0.5, 0.5, rose, 0.5); feld(1.5, 0.5, dreirosen); feld(2.5, 0.5, tannenbaum, steht=True); feld(3.5, 0.5, krone)
for i in range(17):
    w = i * 2.39996; r = 0.37 * math.sqrt((i + 0.4) / 17); bluete([3.5 + math.cos(w) * r, 1.5 + math.sin(w) * r, 0.1 * (1 - r) + Z.random() * 0.07], 0.098 * (0.85 + 0.3 * Z.random()), 5, 0.86, 0.3, Z.normal(0, 0.3), Z.normal(0, 0.3))

# ---------- Blender ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('laub'); me.from_pydata(ecken, [], flaechen); me.update()
a = me.color_attributes.new('eigen', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.array([[n, q * 0.5 + 0.5, l, 1] for n, q, l in eigen], np.float32).reshape(-1))
for p in me.polygons: p.use_smooth = True
s = bpy.context.scene; s.collection.objects.link(bpy.data.objects.new('laub', me))
m = bpy.data.materials.new('messen'); m.use_nodes = True; k = m.node_tree; k.nodes.clear(); neu = k.nodes.new; an = lambda x, y: k.links.new(x, y)


def rechne(art, x, y=None, wert=None):
    n = neu('ShaderNodeMath'); n.operation = art
    for i, q in enumerate((x, y if y is not None else wert)):
        if q is None: continue
        if isinstance(q, (int, float)): n.inputs[i].default_value = q
        else: an(q, n.inputs[i])
    return n.outputs[0]


at = neu('ShaderNodeVertexColor'); at.layer_name = 'eigen'; tr = neu('ShaderNodeSeparateColor'); an(at.outputs['Color'], tr.inputs[0]); nr, quer, laengs = tr.outputs
ao = neu('ShaderNodeAmbientOcclusion'); ao.samples = 16; ao.inputs['Distance'].default_value = 0.16
geo = neu('ShaderNodeNewGeometry'); seite = rechne('SUBTRACT', 1.0, rechne('MULTIPLY', geo.outputs['Backfacing'], 2.0)); no = neu('ShaderNodeSeparateXYZ'); an(geo.outputs['Normal'], no.inputs[0])
# Rippen: die mittlere hell, schräge Seitenrippen ganz fein
rippe = rechne('SMOOTH_MIN', rechne('MULTIPLY', rechne('ABSOLUTE', rechne('SUBTRACT', quer, 0.5)), 14.0), 1.0); schraeg = rechne('SINE', rechne('MULTIPLY', rechne('ADD', laengs, rechne('MULTIPLY', rechne('ABSOLUTE', rechne('SUBTRACT', quer, 0.5)), -0.55)), 62.0))
hell = rechne('MULTIPLY', rechne('ADD', 0.3, rechne('MULTIPLY', rechne('POWER', ao.outputs['AO'], 1.3), 0.7)), rechne('ADD', 0.68, rechne('MULTIPLY', nr, 0.32))); hell = rechne('MULTIPLY', hell, rechne('ADD', rechne('ADD', 1.12, rechne('MULTIPLY', rippe, -0.12)), rechne('MULTIPLY', schraeg, 0.035)))
# Was höher liegt, bekommt mehr Himmel. Von hinten durchscheinendes Licht gibt es nicht: Das übernimmt die Farbe
hell = rechne('MULTIPLY', hell, rechne('ADD', 0.62, rechne('MULTIPLY', rechne('ABSOLUTE', no.outputs[2]), 0.42)))
zu = neu('ShaderNodeCombineColor'); an(hell, zu.inputs[0])
for i in (0, 1): an(rechne('ADD', 0.5, rechne('MULTIPLY', rechne('MULTIPLY', no.outputs[i], seite), 0.5)), zu.inputs[i + 1])
em = neu('ShaderNodeEmission'); an(zu.outputs[0], em.inputs['Color']); aus = neu('ShaderNodeOutputMaterial'); an(em.outputs[0], aus.inputs['Surface']); me.materials.append(m)
cam = bpy.data.cameras.new('oben'); cam.type = 'ORTHO'; cam.ortho_scale = 4; cam.clip_end = 20; co = bpy.data.objects.new('oben', cam); co.location = (2, 1.5, 5); s.collection.objects.link(co); s.camera = co
s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.use_denoising = False; s.cycles.max_bounces = 1; s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = B * MEHR, H * MEHR; s.view_settings.view_transform = 'Raw'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; s.cycles.device = 'GPU'
except Exception as f: print('ohne Grafikkarte:', f)
roh = os.path.join(tempfile.mkdtemp(), 'laub.exr'); s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '32'; s.render.filepath = roh; bpy.ops.render.render(write_still=True)
bild = bpy.data.images.load(roh); d = np.empty(B * H * MEHR * MEHR * 4, np.float32); bild.pixels.foreach_get(d); d = d.reshape(H * MEHR, B * MEHR, 4)[::-1]
d = d.reshape(H, MEHR, B, MEHR, 4).mean((1, 3)); alpha = d[..., 3:4]; rgb = d[..., :3] / np.maximum(alpha, 1e-4)      # EXR ist mit Alpha vormultipliziert
# Unter dem Durchsichtigen die Farbe des nächsten Blatts weiterziehen: Sonst bekämen die Ränder in der Ferne dunkle Säume
fertig = alpha[..., 0] > 0.35; f = np.where(fertig[..., None], rgb, 0); da = fertig.astype(np.float32)
for _ in range(40):
    su = np.zeros_like(f); za = np.zeros_like(da)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)): su += np.roll(f * da[..., None], (dy, dx), (0, 1)); za += np.roll(da, (dy, dx), (0, 1))
    neu_da = (da < 0.5) & (za > 0); f[neu_da] = su[neu_da] / za[neu_da][:, None]; da[neu_da] = 1
f[da < 0.5] = (0.5, 0.5, 0.5)
from PIL import Image
out = np.concatenate([np.clip(f, 0, 1), np.clip(alpha, 0, 1)], -1); im = Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA'); im.save(ZIEL, 'WEBP', quality=78, alpha_quality=80, method=6, exact=True)
print(ZIEL, os.path.getsize(ZIEL) // 1024, 'KB,', len(flaechen), 'Flächen, hell im Mittel', float(rgb[..., 0][fertig].mean()), 'gedeckt', [round(float((alpha[y:y + 256, x:x + 256, 0] > 0.5).mean()), 2) for y in (0, 256, 512) for x in (0, 256, 512, 768)])
if VORSCHAU:
    v = np.ones((H * 2, B, 3)) * np.array([0.62, 0.72, 0.8]); farben = [(0.42, 0.6, 0.26), (0.36, 0.55, 0.24), (0.2, 0.4, 0.28), (0.2, 0.42, 0.26), (0.45, 0.62, 0.26), (0.55, 0.64, 0.3), (0.75, 0.62, 0.88), (0.92, 0.22, 0.2), (0.93, 0.55, 0.6), (0.95, 0.9, 0.82), (0.24, 0.42, 0.3), (0.5, 0.62, 0.26)]
    for i, c in enumerate(farben): y, x = (i // 4) * 256, (i % 4) * 256; al = out[y:y + 256, x:x + 256, 3:4]; v[y:y + 256, x:x + 256] = v[y:y + 256, x:x + 256] * (1 - al) + al * np.clip(out[y:y + 256, x:x + 256, :1] * np.array(c) * 1.5, 0, 1); v[H + y:H + y + 256, x:x + 256] = np.concatenate([out[y:y + 256, x:x + 256, 1:3], np.ones((256, 256, 1)) * 0.8], -1) * al + 0.2 * (1 - al)
    Image.fromarray((v * 255).astype(np.uint8)).save(VORSCHAU)
