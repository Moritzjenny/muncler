# Werkstoffe für die Hochmodelle: Glanzlack, Messing, Kupfer mit Hammerschlag, Gusseisen, Stahl, Holz, Porzellan, Leder, Stoff …
# Jeder Werkstoff ist eine Rechnung im Raum (keine Abwicklung nötig): Farbe, Rauheit, Metall und Höhe (in Metern, daraus das Relief).
# Dazu Gebrauchsspuren: «kanten» findet erhabene Kanten (dort ist Lack abgerieben, Messing blank), «ritzen» die Fugen (dort sitzt Patina).
# Gebacken wird in drei Durchgängen: Relief (der Werkstoff, wie er ist), Farbe und Stoff (Schatten in Fugen, Rauheit, Metall) als Leuchten.
import math
import bpy

FARBEN = dict(      # dieselben Töne wie die Schneidemaschine (src/spiel/edel/schneider.js)
    rot=0x9e1118, gold=0xf6c468, stahl=0xdedcda, creme=0xf3e4c8, schwarz=0x1a1817, grund=0x787068,
    kupfer=0xe88a5c, eisen=0x37302e, porzellan=0xf0e9dd, gruen=0x1f5138, weiss=0xf7f3ea,
    holz=0x8a4a28, holzdunkel=0x5a2f1e, holzhell=0xd8954f, silber=0xf6f3ee, nuss=0x4e2d1a,
)


def lin(c):
    """Farbe (0xRRGGBB, Name oder drei Werte 0…255) → Licht (linear)."""
    if isinstance(c, str):
        c = FARBEN[c]
    if isinstance(c, int):
        c = ((c >> 16) & 255, (c >> 8) & 255, c & 255)
    f = lambda x: (x / 255 / 12.92) if x / 255 <= 0.04045 else ((x / 255 + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


class K:
    """Kleiner Knotenbauer: Jede Funktion liefert einen Ausgang, den man weiterverwenden kann. Zahlen und Farben gehen überall, wo ein Ausgang geht."""

    def __init__(self, name):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.nt = self.mat.node_tree
        self.nt.nodes.clear()
        self.ort = self.neu('ShaderNodeTexCoord').outputs['Object']      # Blender-Achsen: x rechts, y nach hinten, z hoch (Meter)

    def neu(self, typ, **eig):
        n = self.nt.nodes.new(typ)
        for k, v in eig.items():
            setattr(n, k, v)
        return n

    def an(self, eingang, wert):
        if wert is None:
            return
        if isinstance(wert, bpy.types.NodeSocket):
            self.nt.links.new(wert, eingang)
        elif eingang.type == 'RGBA':
            eingang.default_value = wert if not isinstance(wert, (int, float)) else (wert, wert, wert, 1.0)
        elif eingang.type == 'VECTOR':
            eingang.default_value = wert
        else:
            eingang.default_value = wert

    def r(self, op, a, b=None, c=None):
        """Rechnen: 'ADD', 'MULTIPLY', 'SUBTRACT', 'POWER', 'MINIMUM', 'MAXIMUM', 'SINE', 'ABSOLUTE', 'FRACT' …"""
        n = self.neu('ShaderNodeMath', operation=op)
        for i, w in enumerate((a, b, c)):
            self.an(n.inputs[i], w)
        return n.outputs[0]

    def stufe(self, x, a, b):
        """Weicher Übergang von 0 (bei a) nach 1 (bei b)."""
        n = self.neu('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        self.an(n.inputs[0], x); n.inputs[1].default_value, n.inputs[2].default_value = a, b
        return n.outputs[0]

    def misch(self, a, b, f):
        """Farbe a nach b, f = 0…1."""
        n = self.neu('ShaderNodeMix', data_type='RGBA')
        self.an(n.inputs[0], f); self.an(n.inputs[6], a); self.an(n.inputs[7], b)
        return n.outputs[2]

    def mal(self, farbe, f):
        """Farbe heller oder dunkler: mal f."""
        n = self.neu('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
        n.inputs[0].default_value = 1.0
        self.an(n.inputs[6], farbe)
        g = self.neu('ShaderNodeCombineColor')
        for i in range(3):
            self.an(g.inputs[i], f)
        self.nt.links.new(g.outputs[0], n.inputs[7])
        return n.outputs[2]

    def lage(self, mass=(1, 1, 1), vec=None):
        n = self.neu('ShaderNodeMapping')
        self.nt.links.new(vec or self.ort, n.inputs[0])
        n.inputs['Scale'].default_value = mass
        return n.outputs[0]

    def entlang(self, achse, lang=0.02, vec=None):
        """Ort, entlang einer Achse im Spiel ('x', 'y', 'z' oder eine Richtung) in die Länge gezogen: für Maserung und Bürstenstrich."""
        a = {'x': (1, 0, 0), 'y': (0, 1, 0), 'z': (0, 0, 1)}.get(achse, achse) if isinstance(achse, str) else achse
        l = math.sqrt(sum(q * q for q in a))
        t = (a[0] / l, -a[2] / l, a[1] / l)      # Spiel (x, y, z) → Blender (x, −z, y)
        h = (0, 0, 1) if abs(t[2]) < 0.9 else (1, 0, 0)
        u = (t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0])
        lu = math.sqrt(sum(q * q for q in u)); u = tuple(q / lu for q in u)
        w = (t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0])
        c = self.neu('ShaderNodeCombineXYZ')
        for i, (r, f) in enumerate(((t, lang), (u, 1.0), (w, 1.0))):
            d = self.neu('ShaderNodeVectorMath', operation='DOT_PRODUCT')
            self.nt.links.new(vec or self.ort, d.inputs[0]); d.inputs[1].default_value = r
            self.an(c.inputs[i], self.r('MULTIPLY', d.outputs['Value'], f))
        return c.outputs[0]

    def rausch(self, mass, detail=2.0, rau=0.5, vec=None, dehnen=None):
        """Wolken 0…1. mass: Wiederholungen je Meter. dehnen: (x, y, z) zieht das Muster in die Länge (kleine Zahl = lang)."""
        n = self.neu('ShaderNodeTexNoise')
        v = vec or self.ort
        if dehnen:
            v = self.lage(dehnen, v)
        self.nt.links.new(v, n.inputs['Vector'])
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = mass, detail, rau
        return n.outputs[0]

    def zellen(self, mass, vec=None, zufall=1.0):
        """Abstand zur nächsten Zellmitte (Voronoi): für Hammerschlag und Poren."""
        n = self.neu('ShaderNodeTexVoronoi')
        self.nt.links.new(vec or self.ort, n.inputs['Vector'])
        n.inputs['Scale'].default_value, n.inputs['Randomness'].default_value = mass, zufall
        return n.outputs['Distance']

    def rund(self):
        """Ort als (Abstand von der Hochachse, Höhe, 0): Ein Muster darauf läuft in Ringen um die Achse (gedrehtes Metall)."""
        s = self.neu('ShaderNodeSeparateXYZ'); self.nt.links.new(self.ort, s.inputs[0])
        rr = self.r('SQRT', self.r('ADD', self.r('MULTIPLY', s.outputs[0], s.outputs[0]), self.r('MULTIPLY', s.outputs[1], s.outputs[1])))
        c = self.neu('ShaderNodeCombineXYZ'); self.an(c.inputs[0], rr); self.an(c.inputs[1], s.outputs[2])
        return c.outputs[0]

    def polar(self, um):
        """Abstand und Winkel um eine Achse im Spiel. um: ('y', x, z) steht senkrecht, ('z', x, y) schaut nach vorne."""
        s = self.neu('ShaderNodeSeparateXYZ'); self.nt.links.new(self.ort, s.inputs[0])
        a = self.r('SUBTRACT', s.outputs[0], um[1])
        b = self.r('ADD', s.outputs[1], um[2]) if um[0] == 'y' else self.r('SUBTRACT', s.outputs[2], um[2])
        return self.r('SQRT', self.r('ADD', self.r('MULTIPLY', a, a), self.r('MULTIPLY', b, b))), self.r('ARCTAN2', b, a)

    def laengs(self, um):
        """Wie weit entlang der Achse «um»: So bekommt auch die Wand eines Topfs feine Ringe, nicht nur sein Boden."""
        s = self.neu('ShaderNodeSeparateXYZ'); self.nt.links.new(self.ort, s.inputs[0])
        return s.outputs[2] if um[0] == 'y' else s.outputs[1]

    def falten(self, mal):
        """Ab hier wiederholt sich jedes Muster nach 1/mal Umdrehung um die Hochachse, ohne Naht: für Drehteile, von denen nur ein Stück auf der Kachel liegt (Bau.an_orten)."""
        r, w = self.polar(('y', 0, 0))
        h, r, w = self.laengs(('y', 0, 0)), self.r('MULTIPLY', r, 1.0 / mal), self.r('MULTIPLY', w, float(mal))
        c = self.neu('ShaderNodeCombineXYZ')
        for i, q in enumerate((self.r('MULTIPLY', r, self.r('COSINE', w)), self.r('MULTIPLY', r, self.r('SINE', w)), h)):
            self.an(c.inputs[i], q)
        self.ort = c.outputs[0]

    def kanten(self, weit=0.004):
        """0 auf der Fläche, gegen 1 an erhabenen Kanten: Dort reibt sich alles ab."""
        n = self.neu('ShaderNodeAmbientOcclusion', inside=True, only_local=True, samples=16)
        n.inputs['Distance'].default_value = weit
        return self.r('SUBTRACT', 1.0, n.outputs['AO'])

    def ritzen(self, weit=0.012):
        """0 auf der Fläche, gegen 1 in Fugen und Ecken: Dort bleibt Patina."""
        n = self.neu('ShaderNodeAmbientOcclusion', samples=16)
        n.inputs['Distance'].default_value = weit
        return self.r('SUBTRACT', 1.0, n.outputs['AO'])

    def fertig(self, farbe, rau, metall=0.0, hoehe=None):
        """Schliesst den Werkstoff ab. hoehe: Relief in Metern."""
        aus = self.neu('ShaderNodeOutputMaterial'); aus.name = 'AUS'
        p = self.neu('ShaderNodeBsdfPrincipled'); p.name = 'BSDF'
        self.an(p.inputs['Base Color'], farbe); self.an(p.inputs['Roughness'], rau); self.an(p.inputs['Metallic'], metall)
        if hoehe is not None:
            b = self.neu('ShaderNodeBump')
            b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = 1.0, 1.0
            self.an(b.inputs['Height'], hoehe)
            self.nt.links.new(b.outputs[0], p.inputs['Normal'])
        ef = self.neu('ShaderNodeEmission'); ef.name = 'E_FARBE'
        self.an(ef.inputs['Color'], farbe)
        ao = self.neu('ShaderNodeAmbientOcclusion', samples=24); ao.name = 'AO_STOFF'
        c = self.neu('ShaderNodeCombineColor')
        self.nt.links.new(ao.outputs['AO'], c.inputs[0]); self.an(c.inputs[1], rau); self.an(c.inputs[2], metall)
        es = self.neu('ShaderNodeEmission'); es.name = 'E_STOFF'
        self.nt.links.new(c.outputs[0], es.inputs['Color'])
        self.nt.links.new(p.outputs[0], aus.inputs['Surface'])
        return self.mat


def durchgang(mat, was, ao=0.05):
    """Steckt den Werkstoff für einen Durchgang um: 'relief' (wie er ist), 'farbe' oder 'stoff'."""
    nt = mat.node_tree
    quelle = {'relief': 'BSDF', 'farbe': 'E_FARBE', 'stoff': 'E_STOFF'}[was]
    nt.nodes['AO_STOFF'].inputs['Distance'].default_value = ao
    nt.links.new(nt.nodes[quelle].outputs[0], nt.nodes['AUS'].inputs['Surface'])


# ---------- Die Werkstoffe. Jeder nimmt einen Knotenbauer k und seine Angaben ----------
def _lack(k, farbe, rau, abrieb, grund='grund', peau=0.00003):
    f = farbe if isinstance(farbe, bpy.types.NodeSocket) else lin(farbe)
    wolke = k.rausch(14, 3)
    c = k.mal(f, k.r('ADD', 0.93, k.r('MULTIPLY', wolke, 0.14)))
    kante = k.kanten(0.0035)
    ritze = k.ritzen(0.012)
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.45)))
    # an den Kanten ist der Lack dünn (heller), wo viel gerieben wird, kommt der Grund durch
    c = k.misch(c, k.mal(f, 1.5), k.r('MULTIPLY', k.stufe(kante, 0.05, 0.5), 0.3))
    ab = k.r('MULTIPLY', k.stufe(k.r('MULTIPLY', kante, k.r('ADD', 0.35, k.rausch(260, 2))), 0.62 - 0.3 * abrieb, 0.72 - 0.3 * abrieb), 1.0 if abrieb > 0 else 0.0)
    c = k.misch(c, lin(grund), ab)
    r = k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', k.stufe(k.rausch(9, 2), 0.35, 0.75), 0.07), k.r('MULTIPLY', ritze, 0.3)))
    r = k.r('ADD', r, k.r('MULTIPLY', ab, 0.3))
    h = k.r('SUBTRACT', k.r('MULTIPLY', k.rausch(420, 1), peau), k.r('MULTIPLY', ab, 0.00025))
    return k.fertig(c, r, k.r('MULTIPLY', ab, 0.75), h)


def lack(k, farbe='rot', rau=0.17, abrieb=0.35):
    """Glanzlack: tiefes Rot wie die Schneidemaschine. abrieb 0…1: wie viel an den Kanten fehlt."""
    return _lack(k, farbe, rau, abrieb)


def email(k, farbe='weiss', rau=0.1, abrieb=0.2, verlauf=None):
    """Email: glasig und dick, an Kanten schlägt das dunkle Eisen durch. verlauf: (Farbe, r0, r1), von der Hochachse nach aussen geht es in diese Farbe über (das Innere einer Lampe)."""
    f = k.misch(lin(farbe), lin(verlauf[0]), k.stufe(k.polar(('y', 0, 0))[0], verlauf[1], verlauf[2])) if verlauf else farbe
    return _lack(k, f, rau, abrieb, grund=0x2a2624, peau=0.00006)


def kunststoff(k, farbe='schwarz', rau=0.32):
    f = lin(farbe)
    ritze = k.ritzen(0.01)
    c = k.mal(f, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.4)))
    return k.fertig(c, k.r('ADD', rau, k.r('MULTIPLY', k.rausch(30, 2), 0.06)), 0.0)


def gummi(k, farbe=0x161515):
    return k.fertig(lin(farbe), 0.85, 0.0, k.r('MULTIPLY', k.rausch(600, 1), 0.00004))


def messing(k, farbe='gold', rau=0.2, alt=0.35, mal=1):
    """Poliertes Messing. alt 0…1: wie dunkel es in den Fugen angelaufen ist. mal: siehe K.falten."""
    if mal > 1:
        k.falten(mal)
    f = lin(farbe)
    ritze, kante = k.ritzen(0.014), k.kanten(0.003)
    fleck = k.stufe(k.rausch(22, 3), 0.45, 0.8)
    dunkel = k.r('MINIMUM', 1.0, k.r('ADD', k.r('MULTIPLY', ritze, 1.4 * alt + 0.25), k.r('MULTIPLY', fleck, 0.25 * alt)))
    c = k.misch(f, lin((150, 96, 40)), dunkel)
    c = k.misch(c, k.mal(f, 1.12), k.r('MULTIPLY', k.stufe(kante, 0.1, 0.5), 0.5))
    r = k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', dunkel, 0.32), k.r('MULTIPLY', k.rausch(700, 1, dehnen=(1, 1, 0.04)), 0.05)))
    return k.fertig(c, r, 1.0)


def kupfer(k, hammer=0.0005, rau=0.2, farbe='kupfer'):
    """Kupfer. hammer: Tiefe des Hammerschlags in Metern (0 = glatt poliert)."""
    f = lin(farbe)
    ritze = k.ritzen(0.014)
    delle = k.stufe(k.zellen(72), 0.0, 0.62)      # 0 in der Mitte der Delle, 1 am Grat
    wolke = k.rausch(11, 3)
    c = k.mal(f, k.r('ADD', 0.86, k.r('MULTIPLY', wolke, 0.2)))
    if hammer:
        c = k.mal(c, k.r('ADD', 0.9, k.r('MULTIPLY', delle, 0.16)))
    c = k.misch(c, lin((120, 58, 34)), k.r('MINIMUM', 1.0, k.r('MULTIPLY', ritze, 1.1)))
    r = k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', ritze, 0.3), k.r('MULTIPLY', k.stufe(wolke, 0.4, 0.8), 0.1)))
    h = k.r('MULTIPLY', k.r('POWER', delle, 1.6), hammer) if hammer else None
    return k.fertig(c, r, 1.0, h)


def gusseisen(k, rau=0.55, blank=0.6, farbe=0x322c2a):
    """Gusseisen: dunkel und körnig, an den Kanten blank gescheuert."""
    f = lin(farbe)
    kante = k.kanten(0.004)
    korn = k.rausch(900, 2)
    ab = k.stufe(k.r('MULTIPLY', kante, k.r('ADD', 0.5, k.rausch(180, 2))), 0.3, 0.62) if blank else 0.0
    c = k.mal(f, k.r('ADD', 0.8, k.r('MULTIPLY', k.rausch(16, 3), 0.4)))
    c = k.misch(c, lin((150, 144, 138)), k.r('MULTIPLY', ab, blank)) if blank else c
    r = k.r('SUBTRACT', k.r('ADD', rau, k.r('MULTIPLY', korn, 0.12)), k.r('MULTIPLY', ab, 0.25)) if blank else k.r('ADD', rau, k.r('MULTIPLY', korn, 0.12))
    m = k.r('ADD', 0.55, k.r('MULTIPLY', ab, 0.45)) if blank else 0.55
    return k.fertig(c, r, m, k.r('MULTIPLY', korn, 0.00012))


def eingebrannt(k, rau=0.3):
    """Die Bratfläche einer alten Pfanne: schwarz eingebrannt, glatt, mit den Ringen der Drehbank und einem Schimmer von Fett."""
    v = k.rund()
    ringe = k.rausch(900, 1, vec=v, dehnen=(1, 0.02, 1))
    wolke = k.rausch(7, 3)
    c = k.mal(lin((34, 30, 28)), k.r('ADD', 0.75, k.r('ADD', k.r('MULTIPLY', wolke, 0.5), k.r('MULTIPLY', ringe, 0.18))))
    r = k.r('ADD', rau - 0.08, k.r('ADD', k.r('MULTIPLY', k.stufe(wolke, 0.3, 0.8), 0.2), k.r('MULTIPLY', ringe, 0.1)))
    return k.fertig(c, r, 0.35, k.r('MULTIPLY', ringe, 0.00005))


def stahl(k, rau=0.3, strich=None, farbe='stahl', alt=0.2, um=('y', 0, 0), faecher=0.0, fleck=0.0):
    """Stahl. strich: 'x', 'y', 'z' oder eine Richtung (gebürstet entlang dieser Achse im Spiel), 'rund' (gedreht, Ringe um die Achse «um») oder nichts (poliert).
    faecher 0…1: der helle Fächer, den das Licht auf gedrehte Scheiben zeichnet (Pfannenboden, Deckel), auf der Wand eines Topfs werden daraus senkrechte Streifen. Er steht fest im Bild, das merkt niemand.
    fleck 0…1: So oft wurde schon daran gewischt. Wolken aus altem Fett und Putzmittel, blank geriebene Kanten."""
    f = lin(farbe)
    ritze = k.ritzen(0.012)
    if strich == 'rund':
        weit, winkel = k.polar(um)
        v = k.neu('ShaderNodeCombineXYZ'); k.an(v.inputs[0], weit); k.an(v.inputs[1], k.laengs(um))
        s = k.rausch(1300, 2, vec=v.outputs[0])
    elif strich:
        s = k.rausch(1300, 2, vec=k.entlang(strich, 0.012))
    else:
        s = k.rausch(40, 2)
    stark = 0.18 if strich else 0.05
    wolke = k.stufe(k.rausch(13, 3), 0.3, 0.8)
    c = k.mal(f, k.r('ADD', 0.9 - 0.06 * alt, k.r('MULTIPLY', s, 0.12)))
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.5)))
    if faecher:
        zittern = k.r('MULTIPLY', k.r('SUBTRACT', s, 0.5), 0.9)
        welle = lambda w0, a, b: k.stufe(k.r('COSINE', k.r('MULTIPLY', k.r('SUBTRACT', k.r('ADD', winkel, zittern), w0), 2.0)), a, b)
        hell = k.r('MULTIPLY', k.r('ADD', welle(1.05, 0.1, 1.0), k.r('MULTIPLY', welle(0.15, 0.72, 1.0), 0.5)), k.stufe(weit, 0.0, 0.012))
        c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', welle(1.05 + math.pi / 2, 0.0, 1.0), 0.42 * faecher)))
        c = k.misch(c, k.misch(c, (1.0, 0.95, 0.88, 1.0), 0.55), k.r('MINIMUM', 1.0, k.r('MULTIPLY', hell, 0.75 * faecher)))
    r = k.r('ADD', rau - stark / 2, k.r('ADD', k.r('MULTIPLY', s, stark), k.r('ADD', k.r('MULTIPLY', wolke, 0.12 * alt), k.r('MULTIPLY', ritze, 0.3))))
    if fleck:
        fett, blank = k.stufe(k.rausch(5.5, 6), 0.36, 0.7), k.stufe(k.kanten(0.006), 0.08, 0.55)
        c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', fett, 0.3 * fleck)))
        c = k.mal(c, k.r('ADD', 1.0, k.r('MULTIPLY', blank, 0.55 * fleck)))
        r = k.r('ADD', r, k.r('SUBTRACT', k.r('MULTIPLY', fett, 0.14 * fleck), k.r('MULTIPLY', blank, 0.08 * fleck)))
    return k.fertig(c, r, 1.0, k.r('MULTIPLY', s, 0.00005) if strich else None)


def holz(k, farbe='holz', maser='x', rau=0.42, glanz=0.0, aeste=0.0, relief=1.0, mal=1):
    """Geöltes Holz. maser: entlang dieser Achse im Spiel ('x', 'y', 'z' oder eine Richtung). aeste 0…1: so kräftig sieht man die Äste (Arve, Fichte). relief: so tief spürt man die Poren (unter Lack fast nichts). mal: siehe K.falten."""
    if mal > 1:
        k.falten(mal)
    f = lin(farbe)
    # Jahrringe: verzogene Bänder, dazu feine Poren entlang der Maser
    v = k.entlang(maser, 0.05)
    band = k.rausch(55, 3, vec=v)
    band = k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('MULTIPLY', band, 5.0)), 0.5))
    poren = k.rausch(900, 2, vec=v)
    c = k.mal(f, k.r('ADD', 0.72, k.r('ADD', k.r('MULTIPLY', band, 0.75), k.r('MULTIPLY', poren, 0.16))))
    if aeste:      # dunkle Augen mit einem Hof, in Richtung der Maser etwas länger als breit
        a = k.zellen(5.2, vec=k.entlang(maser, 0.62))
        ring = k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('MULTIPLY', a, 34.0)), 0.5))
        hof, kern = k.r('SUBTRACT', 1.0, k.stufe(a, 0.05, 0.2)), k.r('SUBTRACT', 1.0, k.stufe(a, 0.055, 0.085))
        c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', hof, 0.2 * aeste)))
        c = k.misch(c, k.mal(f, k.r('ADD', 0.3, k.r('MULTIPLY', ring, 0.3))), k.r('MULTIPLY', kern, aeste))
    ritze, kante = k.ritzen(0.01), k.kanten(0.004)
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.5)))
    c = k.misch(c, k.mal(f, 1.45), k.r('MULTIPLY', k.stufe(kante, 0.1, 0.6), 0.35))      # abgegriffene Kanten sind heller
    r = k.r('ADD', rau - glanz, k.r('ADD', k.r('MULTIPLY', poren, 0.14), k.r('MULTIPLY', band, 0.1)))
    return k.fertig(c, r, 0.0, k.r('MULTIPLY', k.r('ADD', poren, k.r('MULTIPLY', band, 0.6)), 0.00012 * relief))


def porzellan(k, farbe='porzellan', rau=0.11):
    """Porzellan mit Glasur: in Fugen sammelt sich die Glasur und wird eine Spur wärmer."""
    f = lin(farbe)
    ritze = k.ritzen(0.01)
    c = k.misch(k.mal(f, k.r('ADD', 0.97, k.r('MULTIPLY', k.rausch(9, 2), 0.05))), lin((214, 196, 168)), k.r('MULTIPLY', ritze, 0.6))
    return k.fertig(c, k.r('ADD', rau, k.r('MULTIPLY', k.stufe(k.rausch(11, 2), 0.4, 0.8), 0.04)), 0.0)


def keramik(k, farbe=0xd5332c, rau=0.16):
    """Farbige Glasur auf Ton: an den Kanten läuft sie dünn und heller ab."""
    f = lin(farbe)
    kante, ritze = k.kanten(0.004), k.ritzen(0.012)
    c = k.mal(f, k.r('ADD', 0.9, k.r('MULTIPLY', k.rausch(12, 3), 0.18)))
    c = k.misch(c, k.mal(f, 1.7), k.r('MULTIPLY', k.stufe(kante, 0.08, 0.5), 0.4))
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.4)))
    return k.fertig(c, k.r('ADD', rau, k.r('MULTIPLY', ritze, 0.25)), 0.0, k.r('MULTIPLY', k.rausch(60, 2), 0.00012))


def leder(k, farbe=0x5a3a26, rau=0.55):
    f = lin(farbe)
    falte = k.zellen(240)
    kante = k.kanten(0.004)
    c = k.mal(f, k.r('ADD', 0.8, k.r('MULTIPLY', k.rausch(30, 3), 0.4)))
    c = k.misch(c, k.mal(f, 1.6), k.r('MULTIPLY', k.stufe(kante, 0.1, 0.6), 0.5))
    return k.fertig(c, k.r('ADD', rau, k.r('MULTIPLY', falte, 0.2)), 0.0, k.r('MULTIPLY', k.stufe(falte, 0.0, 0.5), 0.00025))


def tuch(k, farbe='weiss', rau=0.85, faden=700):
    """Gewebter Stoff: feines Gitter aus Fäden."""
    f = lin(farbe)
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])
    w = lambda a: k.r('ABSOLUTE', k.r('SINE', k.r('MULTIPLY', a, faden * math.pi)))
    gewebe = k.r('MULTIPLY', k.r('ADD', w(s.outputs[0]), k.r('ADD', w(s.outputs[1]), w(s.outputs[2]))), 0.333)
    ritze = k.ritzen(0.012)
    c = k.mal(f, k.r('SUBTRACT', k.r('ADD', 0.86, k.r('MULTIPLY', gewebe, 0.16)), k.r('MULTIPLY', ritze, 0.35)))
    return k.fertig(c, rau, 0.0, k.r('MULTIPLY', gewebe, 0.00025))


def schwammig(k, farbe=0xf2c53a, poren=260):
    f = lin(farbe)
    p = k.stufe(k.zellen(poren), 0.12, 0.42)
    c = k.mal(f, k.r('ADD', 0.62, k.r('MULTIPLY', p, 0.42)))
    return k.fertig(c, 0.9, 0.0, k.r('MULTIPLY', p, 0.0012))


def glas(k, farbe=0x1d3a29, rau=0.06):
    """Dunkles Flaschenglas (im Spiel undurchsichtig): fast schwarz, am Rand schimmert die Farbe."""
    f = lin(farbe)
    ritze = k.ritzen(0.01)
    return k.fertig(k.mal(f, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.4))), k.r('ADD', rau, k.r('MULTIPLY', k.rausch(10, 2), 0.04)), 0.0)


def papier(k, farbe='creme', rau=0.7):
    f = lin(farbe)
    return k.fertig(k.mal(f, k.r('ADD', 0.94, k.r('MULTIPLY', k.rausch(300, 2), 0.1))), rau, 0.0)


def rinde(k, farbe=0x6a4a30):
    """Baumrinde: tiefe Risse der Länge nach (das Scheit steht beim Backen aufrecht)."""
    f = lin(farbe)
    v = k.entlang('y', 0.16)
    risse = k.stufe(k.zellen(105, vec=v), 0.06, 0.5)
    korn = k.rausch(420, 3, vec=v)
    c = k.mal(f, k.r('ADD', 0.35, k.r('ADD', k.r('MULTIPLY', risse, 0.55), k.r('MULTIPLY', korn, 0.5))))
    c = k.misch(c, lin((128, 122, 92)), k.r('MULTIPLY', k.stufe(k.rausch(26, 3), 0.56, 0.74), 0.5))      # etwas Flechte
    return k.fertig(c, 0.88, 0.0, k.r('ADD', k.r('MULTIPLY', risse, -0.0032), k.r('MULTIPLY', korn, 0.0008)))


def stirnholz(k, farbe=0xe0b578, um=('y', 0, 0), rand=0.043):
    """Die Schnittfläche eines Scheits: Jahrringe um die Achse «um», aussen (ab dem Halbmesser rand) dunkel wie die Rinde, ein paar Trockenrisse."""
    f = lin(farbe)
    weit, _ = k.polar(um)
    wackel = k.r('MULTIPLY', k.rausch(38, 2), 0.009)
    ring = k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('MULTIPLY', k.r('ADD', weit, wackel), 185.0)), 0.5))
    c = k.mal(f, k.r('ADD', 0.66, k.r('MULTIPLY', ring, 0.72)))
    c = k.misch(c, lin((96, 62, 38)), k.stufe(weit, rand - 0.002, rand + 0.0025))      # dunkler Rand unter der Rinde
    c = k.mal(c, k.r('ADD', 0.88, k.r('MULTIPLY', k.rausch(800, 2), 0.2)))
    return k.fertig(c, 0.8, 0.0, k.r('MULTIPLY', ring, 0.0002))


def scheibe(k, farbe=0x6f9cb8):
    """Eine Fensterscheibe, hinter der es dunkel ist: oben spiegelt sich der Himmel, dazu zwei schräge Glanzstreifen."""
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])
    hoch = k.stufe(s.outputs[2], -2.3, -1.4)
    schraeg = k.r('FRACT', k.r('MULTIPLY', k.r('ADD', k.r('ADD', s.outputs[0], s.outputs[1]), k.r('MULTIPLY', s.outputs[2], 0.55)), 0.9))
    streif = k.r('MULTIPLY', k.stufe(schraeg, 0.1, 0.13), k.r('SUBTRACT', 1.0, k.stufe(schraeg, 0.3, 0.33)))
    c = k.misch(lin(0x22303a), lin(farbe), k.r('ADD', k.r('MULTIPLY', hoch, 0.55), k.r('MULTIPLY', streif, 0.35)))
    return k.fertig(c, 0.06, 0.0)


def kruste(k, farbe=0xa8622e):
    """Brotkruste: dunkel gebacken, oben mehlig, in den Einschnitten hell."""
    f = lin(farbe)
    wolke, korn = k.rausch(24, 4), k.rausch(240, 3)
    c = k.mal(f, k.r('ADD', 0.55, k.r('ADD', k.r('MULTIPLY', wolke, 0.6), k.r('MULTIPLY', korn, 0.3))))
    c = k.misch(c, lin(0xe6c08a), k.r('MINIMUM', 1.0, k.r('MULTIPLY', k.ritzen(0.012), 1.5)))
    n = k.neu('ShaderNodeSeparateXYZ'); g = k.neu('ShaderNodeNewGeometry'); k.nt.links.new(g.outputs['Normal'], n.inputs[0])
    mehl = k.r('MULTIPLY', k.stufe(n.outputs[2], 0.35, 0.95), k.stufe(k.rausch(70, 4), 0.42, 0.72))
    c = k.misch(c, lin(0xf5ead6), k.r('MULTIPLY', mehl, 0.75))
    return k.fertig(c, k.r('ADD', 0.62, k.r('MULTIPLY', mehl, 0.25)), 0.0, k.r('ADD', k.r('MULTIPLY', korn, 0.0012), k.r('MULTIPLY', wolke, 0.0015)))


def krume(k, farbe=0xf0dcb0):
    """Das Innere von Brot: hell, mit vielen Poren."""
    p = k.r('MULTIPLY', k.stufe(k.zellen(150), 0.1, 0.42), k.stufe(k.zellen(330), 0.08, 0.4))
    return k.fertig(k.mal(lin(farbe), k.r('ADD', 0.68, k.r('MULTIPLY', p, 0.36))), 0.9, 0.0, k.r('MULTIPLY', p, 0.0016))


def creme(k, farbe=0xf4e8d3):
    """Buttercreme: weich, mit den feinen Streifen der Palette, in den Fugen wärmer."""
    ritze = k.ritzen(0.02)
    streif = k.rausch(170, 2, dehnen=(0.12, 0.12, 1))
    c = k.misch(k.mal(lin(farbe), k.r('ADD', 0.95, k.r('MULTIPLY', streif, 0.07))), lin(0xeec89a), k.r('MULTIPLY', ritze, 0.55))
    return k.fertig(c, 0.42, 0.0, k.r('MULTIPLY', streif, 0.0006))


def gestrichen(k, farbe='gruen', maser='y', rau=0.4, abrieb=0.45, grund=0xc99a62):
    """Gestrichenes Holz: Die Maserung drückt durch die Farbe, an den Kanten ist sie abgegriffen und das Holz kommt durch."""
    f = lin(farbe)
    v = k.entlang(maser, 0.05)
    poren, band = k.rausch(620, 2, vec=v), k.rausch(48, 3, vec=v)
    c = k.mal(f, k.r('ADD', 0.88, k.r('ADD', k.r('MULTIPLY', poren, 0.12), k.r('MULTIPLY', band, 0.08))))
    kante, ritze = k.kanten(0.004), k.ritzen(0.012)
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', ritze, 0.5)))
    c = k.misch(c, k.mal(f, 1.35), k.r('MULTIPLY', k.stufe(kante, 0.05, 0.5), 0.4))
    ab = k.stufe(k.r('MULTIPLY', kante, k.r('ADD', 0.3, k.rausch(140, 3))), 0.6 - 0.3 * abrieb, 0.74 - 0.3 * abrieb)
    c = k.misch(c, lin(grund), k.r('MULTIPLY', ab, 1.0 if abrieb > 0 else 0.0))
    return k.fertig(c, k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', poren, 0.1), k.r('MULTIPLY', ab, 0.25))), 0.0, k.r('ADD', k.r('MULTIPLY', poren, 0.0001), k.r('MULTIPLY', band, 0.00016)))


def schale(k, farbe=0xc99a58, zweite=0xa87538, rau=0.5, beulen=0.0012, punkte=0.0, streifen=0.0, achse='y', ringe=0.0):
    """Schale von Gemüse und Obst. zweite: Farbe der Flecken, streifen: Adern entlang der Achse, ringe: Kerben quer zu x (Karotte), punkte: Augen und Poren."""
    f, g = lin(farbe), lin(zweite)
    wolke = k.stufe(k.rausch(26, 3), 0.32, 0.72)
    c = k.misch(f, g, k.r('MULTIPLY', wolke, 0.55))
    h = k.r('MULTIPLY', k.rausch(38, 2), beulen)
    if streifen:
        s = k.stufe(k.rausch(70, 3, vec=k.entlang(achse, 0.03)), 0.42, 0.62)
        c = k.misch(c, g, k.r('MULTIPLY', s, streifen))
        h = k.r('ADD', h, k.r('MULTIPLY', s, 0.0004))
    if ringe:
        r = k.stufe(k.rausch(95, 2, vec=k.lage((1, 0.09, 0.09))), 0.56, 0.68)
        c = k.misch(c, k.mal(g, 0.72), k.r('MULTIPLY', r, ringe))
        h = k.r('SUBTRACT', h, k.r('MULTIPLY', r, 0.0011))
    if punkte:
        p = k.stufe(k.zellen(62), 0.2, 0.08)
        c = k.misch(c, k.mal(g, 0.55), k.r('MULTIPLY', p, punkte))
        h = k.r('SUBTRACT', h, k.r('MULTIPLY', p, 0.0016))
    return k.fertig(k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', k.ritzen(0.014), 0.5))), k.r('ADD', rau, k.r('MULTIPLY', wolke, 0.1)), 0.0, h)


def karostoff(k, farbe=0xc0282c, zweite=0xf8f1e4, feld=0.05, oben=None, rand=0.5, faden=700):
    """Karierter Stoff: zwei Bahnen Streifen, wo sie sich kreuzen, ist die Farbe satt. Das Muster liegt in x und z, hängt der Stoff (oben: Höhe der Tischkante,
    rand: ihr Abstand von der Mitte), läuft es über die Kante weiter. Ohne oben: ein Tuch an der Wand, das Muster in x und y."""
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])      # Blender: x, −z, y des Spiels
    x, z, y = s.outputs[0], s.outputs[1], s.outputs[2]
    band = lambda a: k.stufe(k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('ADD', k.r('DIVIDE', a, 2 * feld), 100.25)), 0.5)), 0.245, 0.255)
    if oben is None:
        p, q = band(x), band(y)
    else:
        n = k.neu('ShaderNodeSeparateXYZ'); g = k.neu('ShaderNodeNewGeometry'); k.nt.links.new(g.outputs['Normal'], n.inputs[0])
        ax, az, ay = (k.r('ABSOLUTE', n.outputs[i]) for i in range(3))
        flach = k.stufe(ay, 0.6, 0.75)
        nach_x = k.r('GREATER_THAN', ax, az)      # diese Seite schaut nach x: Dort laufen z und die Höhe
        tief = k.r('ADD', rand, k.r('SUBTRACT', oben, y))
        mix = lambda a, b, t: k.r('ADD', k.r('MULTIPLY', a, k.r('SUBTRACT', 1.0, t)), k.r('MULTIPLY', b, t))
        p = band(mix(mix(x, tief, nach_x), x, flach))
        q = band(mix(mix(tief, z, nach_x), z, flach))
    w = lambda a: k.r('ABSOLUTE', k.r('SINE', k.r('MULTIPLY', a, faden * math.pi)))
    gewebe = k.r('MULTIPLY', k.r('ADD', w(x), k.r('ADD', w(y), w(z))), 0.333)
    c = k.misch(lin(zweite), lin(farbe), k.r('ADD', k.r('MULTIPLY', p, 0.5), k.r('MULTIPLY', q, 0.5)))
    c = k.mal(c, k.r('SUBTRACT', k.r('ADD', 0.88, k.r('MULTIPLY', gewebe, 0.14)), k.r('MULTIPLY', k.ritzen(0.02), 0.3)))
    return k.fertig(c, 0.86, 0.0, k.r('MULTIPLY', gewebe, 0.00025))


def schnee(k, farbe=0xf3f7fb):
    """Schnee: weich und körnig, in den Mulden blau."""
    mulde, korn, weich = k.ritzen(0.06), k.rausch(620, 3), k.rausch(26, 3)
    c = k.misch(lin(farbe), lin(0xa9c8e6), k.r('MULTIPLY', mulde, 0.8))
    c = k.mal(c, k.r('ADD', 0.95, k.r('MULTIPLY', korn, 0.1)))
    return k.fertig(c, k.r('ADD', 0.5, k.r('MULTIPLY', korn, 0.35)), 0.0, k.r('ADD', k.r('MULTIPLY', korn, 0.0006), k.r('MULTIPLY', weich, 0.005)))


def silber(k, farbe='silber', rau=0.06, alt=0.5, putz=1.0, um=('y', 0, 0)):
    """Poliertes Silber: fast weiss, in den Fugen warm angelaufen. alt 0…1: wie dunkel. putz 0…1: die feinen Bogen vom Polieren (Ringe um die Achse «um»)
    und ein paar Fingerwolken. Sie stehen nur in der Rauheit: Man sieht sie erst dort, wo sich etwas spiegelt."""
    f = lin(farbe)
    ritze, kante = k.ritzen(0.008), k.kanten(0.0025)
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])
    v = k.neu('ShaderNodeCombineXYZ'); k.an(v.inputs[0], k.polar(um)[0]); k.an(v.inputs[1], k.laengs(um))
    k.an(v.inputs[2], k.r('MULTIPLY', k.r('ADD', s.outputs[0], k.r('MULTIPLY', s.outputs[1], 1.7)), 0.02))      # die Ringe reissen unterwegs ab, ohne Naht
    ringe, wolke = k.stufe(k.rausch(330, 3, vec=v.outputs[0]), 0.4, 0.8), k.stufe(k.rausch(9, 4, dehnen=(1, 0.4, 1)), 0.45, 0.8)
    anlauf = k.r('MINIMUM', 1.0, k.r('MULTIPLY', ritze, 0.3 + 1.8 * alt))
    c = k.misch(k.mal(f, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', wolke, 0.05))), lin((112, 90, 62)), anlauf)
    c = k.misch(c, (1.0, 1.0, 1.0, 1.0), k.r('MULTIPLY', k.stufe(kante, 0.12, 0.5), 0.6))
    r = k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', anlauf, 0.28), k.r('MULTIPLY', k.r('ADD', k.r('MULTIPLY', ringe, 0.075), k.r('MULTIPLY', wolke, 0.05)), putz)))
    return k.fertig(c, r, 1.0)


def furnier(k, farbe='nuss', dunkel=0x1c0e08, rau=0.15, blatt=0.0, tief=0.23, bogen=0.17):
    """Nussbaumfurnier unter Hochglanzlack, liegt in x und z: In der Mitte laufen die Jahrringe als spitze Bogen, aussen als Streifen der Länge nach.
    blatt: so breit sind die zwei Blätter, die in der Mitte wie ein Buch aufgeklappt sind (0: ein Blatt). bogen: Steigung der Bogen, tief: halbe Tiefe der Platte"""
    s = k.neu('ShaderNodeSeparateXYZ'); k.nt.links.new(k.ort, s.inputs[0])
    x, z = s.outputs[0], s.outputs[1]
    u = k.r('ABSOLUTE', x) if blatt else k.r('ADD', x, 0.5)
    v = k.neu('ShaderNodeCombineXYZ'); k.an(v.inputs[0], u); k.an(v.inputs[1], z)
    zug = k.lage((0.35, 1.0, 1.0), v.outputs[0])      # Wellen, die der Maser folgen
    welle = k.r('ADD', k.r('MULTIPLY', k.r('SUBTRACT', k.rausch(7, 3, vec=zug), 0.5), 0.085), k.r('MULTIPLY', k.r('SUBTRACT', k.rausch(38, 2, vec=zug), 0.5), 0.011))
    quer = k.r('MULTIPLY', k.r('ADD', z, k.r('MULTIPLY', welle, 0.55)), 0.62)
    weit = k.r('ADD', k.r('ADD', 0.02, k.r('MULTIPLY', u, bogen)), welle)
    ring = k.r('SQRT', k.r('ADD', k.r('MULTIPLY', quer, quer), k.r('MULTIPLY', weit, weit)))
    jahr = k.r('FRACT', k.r('MULTIPLY', ring, 118.0))
    band = k.r('MULTIPLY', k.r('POWER', jahr, 1.6), k.r('SUBTRACT', 1.0, k.stufe(jahr, 0.9, 1.0)))      # langsam dunkler, dann springt es: Früh- und Spätholz
    fein = k.lage((0.03, 1.0, 1.0), v.outputs[0])
    poren, faser = k.stufe(k.rausch(420, 2, vec=fein), 0.56, 0.72), k.rausch(150, 3, vec=fein)
    breit = k.rausch(5, 2, vec=zug)      # das Kernholz ist nicht überall gleich dunkel
    schimmer = k.rausch(16, 2, vec=k.lage((1.0, 0.22, 1.0), v.outputs[0]))      # quer zur Maser: das Flimmern im polierten Holz
    c = k.misch(k.mal(lin(farbe), 1.35), lin(dunkel), k.r('MINIMUM', 1.0, k.r('ADD', k.r('MULTIPLY', band, 0.62), k.r('MULTIPLY', k.stufe(breit, 0.38, 0.72), 0.5))))
    c = k.mal(c, k.r('ADD', 0.62, k.r('ADD', k.r('MULTIPLY', schimmer, 0.42), k.r('MULTIPLY', faser, 0.34))))
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', poren, 0.4)))
    c = k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', k.ritzen(0.012), 0.5)))
    return k.fertig(c, k.r('ADD', rau, k.r('ADD', k.r('MULTIPLY', poren, 0.1), k.r('MULTIPLY', k.stufe(k.rausch(8, 3), 0.45, 0.8), 0.07))), 0.0)


def trueffelfleisch(k, farbe=0x34221a, ader=0xe2cda8, mass=150.0):
    """Das Innere eines schwarzen Trüffels: dunkles Braun, durchzogen von hellen Adern, die sich verzweigen."""
    w = k.neu('ShaderNodeTexNoise'); k.nt.links.new(k.ort, w.inputs['Vector']); w.inputs['Scale'].default_value, w.inputs['Detail'].default_value = 95.0, 2.0
    v = k.neu('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); k.nt.links.new(w.outputs['Color'], v.inputs[0]); v.inputs[1].default_value = (0.011, 0.011, 0.011); k.nt.links.new(k.ort, v.inputs[2])

    def adern(m, a, b):
        n = k.neu('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); k.nt.links.new(v.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = m
        return k.r('SUBTRACT', 1.0, k.stufe(n.outputs['Distance'], a, b))
    dick = k.r('MULTIPLY', adern(mass, 0.02, 0.085), k.r('ADD', 0.35, k.r('MULTIPLY', k.stufe(k.rausch(120, 2), 0.35, 0.6), 0.65)))
    duenn = k.r('MULTIPLY', adern(mass * 2.1, 0.01, 0.08), 0.26)
    c = k.mal(lin(farbe), k.r('ADD', 0.7, k.r('MULTIPLY', k.rausch(260, 3), 0.6)))
    c = k.misch(c, lin(ader), k.r('MINIMUM', 1.0, k.r('MAXIMUM', dick, duenn)))
    return k.fertig(c, 0.5, 0.0)


def trueffelhaut(k, farbe=0x211814, spitze=0x6a5443):
    """Die Haut eines schwarzen Trüffels: fast schwarz, die Warzen obenauf heller gerieben, in den Furchen ganz dunkel."""
    oben, tief = k.stufe(k.kanten(0.0022), 0.06, 0.5), k.stufe(k.ritzen(0.004), 0.25, 0.85)
    c = k.mal(lin(farbe), k.r('ADD', 0.75, k.r('MULTIPLY', k.rausch(170, 3), 0.6)))
    c = k.misch(k.misch(c, lin(spitze), k.r('MULTIPLY', oben, 0.6)), lin(0x0c0807), k.r('MULTIPLY', tief, 0.75))
    return k.fertig(c, k.r('SUBTRACT', 0.66, k.r('MULTIPLY', oben, 0.2)), 0.0)


def angelassen(k, von=(0, 0, 0), bis=(0, 1, 0), rau=0.17):
    """Stahl, der heiss war: Vom Ort «von» zum Ort «bis» (im Spiel) läuft er strohgelb, kupfern, violett und blau an."""
    a, e = ((p[0], -p[2], p[1]) for p in (von, bis))
    d = k.neu('ShaderNodeVectorMath', operation='SUBTRACT'); k.nt.links.new(k.ort, d.inputs[0]); d.inputs[1].default_value = a
    s = k.neu('ShaderNodeVectorMath', operation='DOT_PRODUCT'); k.nt.links.new(d.outputs[0], s.inputs[0])
    s.inputs[1].default_value = tuple((q - p) / sum((y - x) ** 2 for x, y in zip(a, e)) for p, q in zip(a, e))
    r = k.neu('ShaderNodeValToRGB'); k.an(r.inputs[0], k.r('ADD', s.outputs['Value'], k.r('MULTIPLY', k.r('SUBTRACT', k.rausch(150, 2), 0.5), 0.16)))
    toene = ((0.0, 0xdcd6cc), (0.22, 0xe0c88a), (0.4, 0xc9803f), (0.55, 0x96495c), (0.69, 0x5a4f98), (0.84, 0x4a86bd), (1.0, 0x9aa7ad))
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.0, 1.0
    for ort, _ in toene[1:-1]:
        r.color_ramp.elements.new(ort)
    for q, (_, ton) in zip(r.color_ramp.elements, toene):
        q.color = lin(ton)
    return k.fertig(k.mal(r.outputs[0], k.r('SUBTRACT', 1.0, k.r('MULTIPLY', k.ritzen(0.006), 0.4))), k.r('ADD', rau, k.r('MULTIPLY', k.rausch(60, 2), 0.1)), 1.0)


def stempel(k, farbe=0x7a1d14, grund=0xc49a62, deckt=0.75):
    """Aufgestempelte Farbe auf Holz: Sie deckt nicht überall, in den Poren bleibt sie weg."""
    fleck = k.stufe(k.r('ADD', k.r('MULTIPLY', k.rausch(130, 3), 0.7), k.r('MULTIPLY', k.rausch(700, 2, vec=k.entlang('x', 0.06)), 0.3)), 0.62 - 0.4 * deckt, 0.72 - 0.25 * deckt)
    return k.fertig(k.misch(lin(grund), k.mal(lin(farbe), k.r('ADD', 0.85, k.r('MULTIPLY', k.rausch(40, 2), 0.3))), k.r('MULTIPLY', fleck, 0.92)), 0.75, 0.0)


def eis(k, farbe=0xd4e8f2, rau=0.07):
    """Ein Eiswürfel, im Spiel undurchsichtig: aussen klar und bläulich, innen weiss vor Luft, mit Rissen."""
    kern, riss = k.stufe(k.rausch(48, 3), 0.42, 0.66), k.neu('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE')
    k.nt.links.new(k.ort, riss.inputs['Vector']); riss.inputs['Scale'].default_value = 62.0
    r = k.r('SUBTRACT', 1.0, k.stufe(riss.outputs['Distance'], 0.0, 0.05))
    c = k.misch(k.mal(lin(farbe), 0.72), lin(0xf2f9fc), k.r('MINIMUM', 1.0, k.r('ADD', k.r('MULTIPLY', kern, 0.4), k.r('MULTIPLY', r, 0.4))))
    c = k.misch(c, lin(0xf7fbfd), k.r('MULTIPLY', k.stufe(k.kanten(0.004), 0.1, 0.55), 0.7))
    return k.fertig(k.mal(c, k.r('SUBTRACT', 1.0, k.r('MULTIPLY', k.ritzen(0.012), 0.4))), k.r('ADD', rau, k.r('MULTIPLY', kern, 0.08)), 0.0, k.r('MULTIPLY', k.rausch(70, 2), 0.0006))


def farbe(k, farbe=0xffffff, rau=0.5, metall=0.0):
    """Schlicht: eine Farbe, eine Rauheit."""
    return k.fertig(lin(farbe), rau, metall)


STOFFE = {f.__name__: f for f in (gestrichen, schale, karostoff, lack, email, kunststoff, gummi, messing, kupfer, gusseisen, eingebrannt, stahl, holz, porzellan, keramik, leder, tuch, schwammig, glas, papier, rinde, stirnholz, scheibe, kruste, krume, creme, schnee, silber, furnier, trueffelfleisch, trueffelhaut, angelassen, stempel, eis, farbe)}
_fertige = {}


def werkstoff(schluessel):
    """(Name, Angaben) → Blender-Werkstoff. Gleiche Angaben, gleicher Werkstoff."""
    if schluessel not in _fertige:
        name, wie = schluessel
        _fertige[schluessel] = STOFFE[name](K(name + str(len(_fertige))), **dict(wie))
    return _fertige[schluessel]


def vergessen():
    _fertige.clear()
