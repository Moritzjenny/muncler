# Backt eine Sammlung von Modellen: Hochmodell → Spielmodell mit Relief (Normalmap), Farbe und Stoff (Schatten, Rauheit, Metall).
#
#   python modelle/blender/backen.py dinge                 alles neu backen und packen (in Teilen: siehe --teil)
#   python modelle/blender/backen.py dinge pfanne messer   nur diese neu backen, der Rest kommt aus dem Zwischenlager, dann packen
#   python modelle/blender/backen.py dinge --packen        nur packen
#   python modelle/blender/backen.py dinge pfanne --bild   dazu ein Bild des Hochmodells ins Zwischenlager (zum Ansehen der Werkstoffe)
#   python modelle/blender/backen.py dinge --teil 2/6      das zweite Sechstel der Modelle backen, nicht packen
#   python modelle/blender/backen.py dinge pfanne --nur-backen   backen, nicht packen (wenn mehrere nebeneinander laufen: am Schluss einmal --packen)
#
# Braucht ein Python mit Blender als Modul (pip install bpy pillow numpy). Eine Sammlung ist ein Modul neben dieser Datei,
# das «SAMMLUNG» anbietet (sammlung.py): heute dinge, später eine je Ort. Gepackt wird nach web/<name>.bin und web/<name>-*.webp.
# Zwischenlager: $WERKSTATT_ZWISCHEN oder der Ordner für Vorläufiges des Rechners. Dort liegt je Modell eine Datei; packen.py setzt sie zusammen.
import importlib
import math
import os
import sys
import tempfile
import time

import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

from formen import Bau, Flicken, Netzteil, dreiecke      # noqa: E402
import uv as abwicklung      # noqa: E402

B = lambda p: np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)      # Spiel (x, y, z) → Blender (x, −z, y)
S = lambda p: np.stack([p[..., 0], p[..., 2], -p[..., 1]], -1)      # und zurück


def lager(sammlung):
    d = os.path.join(os.environ.get('WERKSTATT_ZWISCHEN') or os.path.join(tempfile.gettempdir(), 'muncler-werkstatt'), sammlung)
    os.makedirs(d, exist_ok=True)
    return d


def _leeren(bpy):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for l in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.curves):
        for x in list(l):
            l.remove(x)


def _netz(bpy, name, v, f, glatt=True):
    m = bpy.data.meshes.new(name)
    m.from_pydata(v.tolist(), [], f if isinstance(f, list) else f.tolist())
    if glatt:
        m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def _hochmodell(bpy, bau):
    """Je Gruppe und Werkstoff ein Netz. Die Normalen kommen aus der Rechnung der Formen: So gibt es auch dort keine Naht, wo zwei Gitter aneinanderstossen."""
    import stoffe
    sammel = {}
    for t in bau.teile:
        sammel.setdefault((t.gruppe, t.aus, t.stoff, isinstance(t, Netzteil)), []).append(t)
    aus = []
    for (gruppe, weit, stoff, roh), teile in sammel.items():
        vs, ns, fs, n = [], [], [], 0
        for t in teile:
            if roh:
                vs.append(t.v); fs += [[i + n for i in f] for f in t.f]; n += len(t.v)
            else:
                P, N, _, tri = dreiecke(t)
                vs.append(P); ns.append(N); fs += (tri + n).tolist(); n += len(P)
        o = _netz(bpy, f'hoch{len(aus)}', B(np.concatenate(vs)), fs)
        if roh:
            o.data.set_sharp_from_angle(angle=math.radians(46))
        else:
            o.data.normals_split_custom_set_from_vertices(B(np.concatenate(ns)).tolist())
        o.data.materials.append(stoffe.werkstoff(stoff))
        aus.append((gruppe, weit, o))
    return aus


def _ecken(feld, index):
    """Werte je Ecke eines Dreiecks → Werte je Ecke des Netzes (alle, die auf eine Ecke fallen, sind gleich)."""
    aus = np.zeros((index.max() + 1, feld.shape[1]))
    aus[index.ravel()] = feld
    return aus


def _vermehren(s, **felder):
    """Was an mehreren Orten steht (Bau.an_orten), ist nur einmal gebacken. Hier kommen die übrigen dazu. felder: Name=(Art, Werte je Ecke), Art 'ort', 'richtung' oder None (bleibt, wie es ist)"""
    aus = {n: [v] for n, (_, v) in felder.items()}
    for lagen in {id(k): k for k in s['K'] if k}.values():
        wahl = np.repeat([k is lagen for k in s['K']], 3)
        for m in lagen:
            for n, (art, v) in felder.items():
                q = v[wahl]
                aus[n].append(np.concatenate([q[:, :3] @ m[:3, :3].T + (m[:3, 3] if art == 'ort' else 0), q[:, 3:]], 1) if art else q)
    return [np.concatenate(v) for v in aus.values()]


def _spielmodell(bpy, bau, kachel, dicht):
    """Verteilt die Flicken auf die Kachel und baut je Gruppe ein Netz mit eigenen Normalen. → (Netze, Felder je Ecke)"""
    teile, uvs, dichte = abwicklung.verteilen(bau.teile, kachel, dicht)
    sammel = {}
    for t, u in zip(teile, uvs):
        sammel.setdefault((t.gruppe, t.aus), []).append((t, u))
    aus = []
    for (gruppe, weit), l in sammel.items():
        P, N, U, M, Z, K = [], [], [], [], [], []
        for t, u in l:
            p, n, _, tri = dreiecke(t)
            q = tri.ravel()
            P.append(p[q]); N.append(n[q]); U.append(u.reshape(-1, 2)[q]); M.append(np.full(len(q), t.maske)); Z += [t.netz] * len(q); K += [t.kopien] * len(tri)
        P, N, U, M = np.concatenate(P), np.concatenate(N), np.concatenate(U), np.concatenate(M)
        # Ecken mit gleichem Ort, gleicher Normale und gleicher Abwicklung sind eine Ecke: Nur so rechnet Blender für alle Dreiecke
        # rundherum dieselbe Tangente (sonst hätte jedes Dreieck seine eigene, und das Relief bekäme an jeder Kante eine Naht)
        _, erste, index = np.unique(np.round(np.concatenate([P * 1e6, N * 1e4, U * 1e6], 1)), axis=0, return_index=True, return_inverse=True)
        index = index.ravel().reshape(-1, 3)
        ganz = (index[:, 0] != index[:, 1]) & (index[:, 1] != index[:, 2]) & (index[:, 0] != index[:, 2])
        wahl = np.repeat(ganz, 3)
        P, N, U, M, Z, K, index = P[wahl], N[wahl], U[wahl], M[wahl], [z for z, w in zip(Z, wahl) if w], [k for k, w in zip(K, ganz) if w], index[ganz]
        o = _netz(bpy, f"spiel{len(aus)}", B(_ecken(P, index)), index)
        o.data.uv_layers.new(name='uv').data.foreach_set('uv', U.ravel())
        o.data.normals_split_custom_set_from_vertices(B(_ecken(N, index)).tolist())
        aus.append(dict(gruppe=gruppe, weit=weit, o=o, P=P, N=N, U=U, M=M, Z=Z, K=K))
    return aus, dichte


def _innen(spiel):
    """Anteil der Strahlen von aussen, die zuerst eine Rückseite treffen: Solche Flächen zeigen nach innen, man sähe durch sie hindurch."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    P = np.concatenate([_vermehren(s, P=('ort', s['P']))[0] for s in spiel])
    baum = BVHTree.FromPolygons(P.tolist(), np.arange(len(P)).reshape(-1, 3).tolist())
    mi, r = (P.min(0) + P.max(0)) / 2, np.linalg.norm(np.ptp(P, 0)) / 2
    tri = P.reshape(-1, 3, 3)
    fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    treffer = falsch = 0
    g = math.pi * (3 - math.sqrt(5))
    for a in range(60):
        y = 1 - 2 * (a + 0.5) / 60
        q = math.sqrt(1 - y * y)
        d = np.array([q * math.cos(a * g), y, q * math.sin(a * g)])
        u = np.cross([0, 1, 0] if abs(y) < 0.9 else [1, 0, 0], d); u /= np.linalg.norm(u)
        w = np.cross(d, u)
        for i in range(18):
            for j in range(18):
                p = mi + d * r * 2 + u * ((i + 0.5) / 9 - 1) * r + w * ((j + 0.5) / 9 - 1) * r
                h = baum.ray_cast(Vector(p), Vector(-d), r * 4)
                if h[0] is None:
                    continue
                treffer += 1
                falsch += fn[h[2]] @ d < 0
    return falsch / max(1, treffer)


def _ueberstand(hoch, spiel):
    """Wie weit steht das Hochmodell vor das Spielmodell? Was weiter vorsteht als der Strahl beginnt («aus»), bekäme beim Backen ein Loch. → je Gruppe der grösste Abstand"""
    from mathutils.bvhtree import BVHTree
    aus = {}
    for s in spiel:
        P = _vermehren(s, P=('ort', s['P']))[0]
        baum = BVHTree.FromPolygons(P.tolist(), np.arange(len(P)).reshape(-1, 3).tolist())
        for g, w, o in hoch:
            if (g, w) != (s['gruppe'], s['weit']):
                continue
            v = np.zeros(len(o.data.vertices) * 3, np.float32)
            o.data.vertices.foreach_get('co', v)
            v = S(v.reshape(-1, 3))
            for p in v[::max(1, len(v) // 3000)].tolist():
                ort, n, _, d = baum.find_nearest(p)
                if ort is None or d <= aus.get((g, w), 0) or (p[0] - ort[0]) * n[0] + (p[1] - ort[1]) * n[1] + (p[2] - ort[2]) * n[2] <= 0.5 * d:
                    continue
                h = baum.ray_cast(p, n)      # trifft der Weg nach aussen zuerst eine Rückseite, liegt der Punkt im Innern: Den sieht niemand
                if h[0] is None or h[1].dot(n) <= 0:
                    aus[(g, w)] = d
    return aus


def _verkleinern(a, k, f, relief):
    """Fasst je f × f Bildpunkte zu einem zusammen. Es zählen nur die, auf denen etwas liegt; Normalen werden als Richtungen gemittelt."""
    a = a.reshape(k, f, k, f, 4).transpose(0, 2, 1, 3, 4).reshape(k, k, f * f, 4)
    w = (a[..., 3:] > 0).astype(np.float32)
    zahl = w.sum(2)
    m = (a[..., :3] * w).sum(2) / np.maximum(zahl, 1)
    if relief:
        n = m * 2 - 1
        m = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6) * 0.5 + 0.5
    return np.concatenate([m, (zahl > 0).astype(np.float32)], -1).astype(np.float32)


def _bild(bpy, pfad, hoch):
    """Ein Bild des Hochmodells: warmes Licht von links oben, zum Ansehen der Werkstoffe."""
    import stoffe
    from mathutils import Vector
    sz = bpy.context.scene
    for o in hoch:
        for m in o.data.materials:
            stoffe.durchgang(m, 'relief')
    ecken = np.concatenate([np.array([o.matrix_world @ Vector(c) for c in o.bound_box]) for o in hoch])
    mi, r = (ecken.min(0) + ecken.max(0)) / 2, np.linalg.norm(np.ptp(ecken, 0)) / 2
    kam = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    sz.collection.objects.link(kam)
    kam.data.lens = 85
    v = Vector((0.6, -1.0, 0.62)).normalized()
    kam.location = Vector(mi) + v * r * 5.6
    kam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
    sz.camera = kam
    for ort, kraft, farbe, gr in (((-2.2, -2.4, 3.6), 60, (1, 0.93, 0.82), 1.6), ((3, -1, 1.5), 16, (1, 0.85, 0.7), 3), ((0.5, 3, 2.4), 22, (0.8, 0.88, 1), 2.5)):
        l = bpy.data.objects.new('licht', bpy.data.lights.new('licht', 'AREA'))
        l.data.energy, l.data.color, l.data.size = kraft * r * r * 12, farbe, gr * r
        l.location = Vector(mi) + Vector(ort).normalized() * r * 4
        l.rotation_euler = (Vector(mi) - l.location).to_track_quat('-Z', 'Y').to_euler()
        sz.collection.objects.link(l)
    w = bpy.data.worlds.new('welt'); sz.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.36, 0.25, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    boden = _netz(bpy, 'boden', np.array([[-9, -9, ecken[:, 2].min()], [9, -9, ecken[:, 2].min()], [9, 9, ecken[:, 2].min()], [-9, 9, ecken[:, 2].min()]]) * [r, r, 1] + [mi[0], mi[1], 0], [[0, 1, 2, 3]], False)
    bm = bpy.data.materials.new('boden'); bm.use_nodes = True
    bm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.48, 0.27, 0.13, 1)
    boden.data.materials.append(bm)
    sz.cycles.samples, sz.render.resolution_x, sz.render.resolution_y, sz.render.filepath = 48, 720, 600, pfad
    sz.cycles.use_denoising = True
    sz.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)
    for o in (kam, boden):
        bpy.data.objects.remove(o, do_unlink=True)
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o, do_unlink=True)


def backe(bpy, sammlung, name, bild=False):
    """Baut ein Modell fein und leicht, backt die drei Durchgänge und legt das Ergebnis ins Zwischenlager."""
    import stoffe
    fn, wie = sammlung.modelle[name]
    kachel, ao, weit = wie.get('kachel', 256), wie.get('ao', 0.05), wie.get('aus', 0.004)
    t0 = time.time()
    _leeren(bpy); stoffe.vergessen()
    sz = bpy.context.scene
    fein, leicht = Bau(True), Bau(False)
    fein.aus = leicht.aus = weit
    fn(fein); fn(leicht)
    leicht.teile = [t for t in leicht.teile if isinstance(t, Flicken)]
    hoch = _hochmodell(bpy, fein)
    if bild:
        _bild(bpy, os.path.join(lager(sammlung.name), name + '-hoch.png'), [o for _, _, o in hoch])
    spiel, dichte = _spielmodell(bpy, leicht, kachel, wie.get('dicht', False))
    falsch, erlaubt = _innen(spiel), wie.get('offen', 0.004)
    steht = _ueberstand(hoch, spiel)
    meldung = ''
    for s in spiel:
        d = steht.get((s['gruppe'], s['weit']), 0)
        s['strahl'] = max(s['weit'], min(d * 1.12 + 0.0004, s['weit'] * 2.5))
        if d * 1.05 > s['strahl']:
            meldung += f'  ACHTUNG: steht {1000 * d:.1f} mm vor, der Strahl beginnt bei {1000 * s["strahl"]:.1f}'
    f = 3 if kachel <= 256 else 2      # so viel feiner wird gebacken und danach verkleinert: Sonst franst Schrift aus
    gross = kachel * f

    sz.render.engine = 'CYCLES'
    sz.cycles.device = 'GPU' if os.environ.get('WERKSTATT_GPU') else 'CPU'
    sz.render.bake.margin = 0
    sz.render.bake.use_clear = False
    sz.render.bake.target = 'IMAGE_TEXTURES'
    ziel = bpy.data.materials.new('ziel'); ziel.use_nodes = True
    knoten = ziel.node_tree.nodes.new('ShaderNodeTexImage'); ziel.node_tree.nodes.active = knoten
    bilder = {}
    for was in ('relief', 'farbe', 'stoff'):
        im = bpy.data.images.new(was, gross, gross, alpha=True, float_buffer=True)
        im.colorspace_settings.name = 'Non-Color'
        im.pixels.foreach_set(np.zeros(gross * gross * 4, np.float32))
        bilder[was] = im
    for s in spiel:
        s['o'].data.materials.append(ziel)
        s['o'].hide_render = True
    for was, proben in (('relief', 1), ('farbe', 3), ('stoff', 6)):
        for _, _, o in hoch:
            for m in o.data.materials:
                stoffe.durchgang(m, was, ao)
        knoten.image = bilder[was]
        sz.cycles.samples = proben
        for s in spiel:
            quelle = [o for g, w, o in hoch if g == s['gruppe'] and w == s['weit']]
            if not quelle:
                raise RuntimeError(f'{name}: Gruppe {s["gruppe"]} hat kein Hochmodell.')
            for o in bpy.data.objects:
                o.select_set(False)
            for g, _, o in hoch:      # Bewegliche Teile (Klappe, Korb) sollen einander nicht beschatten: Sie stehen im Spiel mal so, mal so
                o.hide_render = g != s['gruppe']
            for o in quelle:
                o.select_set(True)
            s['o'].hide_render = False
            s['o'].select_set(True)
            bpy.context.view_layer.objects.active = s['o']
            bpy.ops.object.bake(type='NORMAL' if was == 'relief' else 'EMIT', use_selected_to_active=True, cage_extrusion=s['strahl'], max_ray_distance=s['strahl'] * 2.5,
                                normal_space='TANGENT', margin=0, use_clear=False, target='IMAGE_TEXTURES')
            s['o'].hide_render = True
    px = {}
    for was, im in bilder.items():
        a = np.zeros(gross * gross * 4, np.float32)
        im.pixels.foreach_get(a)
        px[was] = _verkleinern(a, kachel, f, was == 'relief')
    # Tangenten, wie Blender sie beim Backen benutzt hat
    P, N, U, M, T, Z = [], [], [], [], [], []
    for s in spiel:
        me = s['o'].data
        me.calc_tangents(uvmap='uv')
        t = np.zeros(len(me.loops) * 3, np.float32); me.loops.foreach_get('tangent', t)
        v = np.zeros(len(me.loops), np.float32); me.loops.foreach_get('bitangent_sign', v)
        nb = np.zeros(len(me.loops) * 3, np.float32); me.loops.foreach_get('normal', nb)
        for l, w in zip((P, N, T, U, M, Z), _vermehren(s, P=('ort', s['P']), N=('richtung', S(nb.reshape(-1, 3))), T=('richtung', np.concatenate([S(t.reshape(-1, 3)), v[:, None]], 1)), U=(None, s['U']), M=(None, s['M']), Z=(None, np.array(s['Z'])))):
            l.append(w)
    P, N, T, U, M, Z = (np.concatenate(l) for l in (P, N, T, U, M, Z))
    netze = sorted(set(Z.tolist()))
    datei = os.path.join(lager(sammlung.name), name)      # erst daneben schreiben, dann umbenennen: So liest niemand, der gerade packt, eine halbe Datei
    np.savez_compressed(datei + '.neu.npz', P=P, N=N, U=U, M=M, T=T,
                        Z=np.array([netze.index(z) for z in Z.tolist()], np.int32), netze=np.array(netze), relief=px['relief'], farbe=px['farbe'], stoff=px['stoff'], kachel=kachel)
    os.replace(datei + '.neu.npz', datei + '.npz')
    n = len(P) // 3
    print(f'{name:16s} {n:5d} Dreiecke  Kachel {kachel}  {dichte:5.0f} Punkte/m  bedeckt {100 * (px["farbe"][..., 3] > 0).mean():3.0f} %  {time.time() - t0:4.1f} s' + (f'  ACHTUNG: {100 * falsch:.1f} % der Flächen zeigen nach innen' if falsch > erlaubt else '') + meldung)
    return falsch > erlaubt


def main():
    teil = sys.argv[sys.argv.index('--teil') + 1] if '--teil' in sys.argv else None
    arg = [a for a in sys.argv[1:] if not a.startswith('--') and a != teil]
    schalter = [a for a in sys.argv[1:] if a.startswith('--')]
    if not arg:
        print(__doc__ or 'python backen.py <sammlung> [modell …]'); sys.exit(2)
    sammlung = importlib.import_module(arg[0]).SAMMLUNG
    namen = arg[1:] or list(sammlung.modelle)
    if teil:
        a, b = map(int, teil.split('/'))
        namen = [n for i, n in enumerate(sammlung.modelle) if i * b // len(sammlung.modelle) == a - 1]
    if '--packen' not in schalter:
        import bpy
        schlecht = [n for n in namen if backe(bpy, sammlung, n, '--bild' in schalter)]
        if schlecht:
            print('Flächen zeigen nach innen bei: ' + ', '.join(schlecht)); sys.exit(1)
    if not teil and '--nur-backen' not in schalter:
        import packen
        packen.packe(sammlung, lager(sammlung.name), os.path.join(HIER, '..', '..', 'web'))


if __name__ == '__main__':
    main()
