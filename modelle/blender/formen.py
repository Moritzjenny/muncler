# Formen für die Werkstatt: Jedes Modell wird zweimal mit derselben Anleitung gebaut, einmal fein (Hochmodell, davon wird
# gebacken) und einmal leicht (Spielmodell, das geht ins Spiel). Die Anleitung ist eine Funktion, die einen «Bau» bekommt.
#
# Koordinaten wie im Spiel: x nach rechts, y nach oben, z zum Betrachter. Masse in Metern.
# Ein Bau sammelt «Flicken»: Gitter aus Orten und Normalen. Beim Spielmodell hat jeder Flicken dazu seine Abwicklung (UV in
# Metern): Daraus verteilt uv.py den Platz auf der Kachel. Wo ein Umriss rund ist, kommen die Normalen aus der Rechnung und
# nicht aus den Dreiecken: So bleibt eine polierte Fläche glatt, und die Normalmap muss nur das Feine tragen.
#
# Profil eines Drehkörpers: Punkte (Halbmesser, Höhe), gegen den Uhrzeigersinn um den Werkstoff herum. Wer am Boden in der
# Mitte beginnt, geht also zuerst nach aussen, dann aussen hoch, über den Rand und innen wieder hinunter.
# Ein dritter Wert sagt, was an der Ecke gilt:
#   's' scharf: Die Normale springt, das Hochmodell bekommt eine feine Fase, die Abwicklung beginnt neu
#   'g' glatt (Vorgabe unter 40 Grad): eine Normale für beide Seiten, das Hochmodell läuft als Bogen durch
#   'v' / 'n': die Normale der vorherigen / der nächsten Strecke. So bleibt eine gerade Wand bis an die Ecke gerade
#   'f' Fase: Die Ecke wird durch zwei Punkte ersetzt (vierter Wert: so weit von der Ecke), die Flächen daneben bleiben eben
import math
import numpy as np

TAU = 2 * math.pi
SCHARF = math.radians(40)


def einheit(v):
    l = np.linalg.norm(v, axis=-1, keepdims=True)
    return v / np.where(l > 1e-12, l, 1.0)


class Flicken:
    """Ein Gitter aus Orten P und Normalen N (nu, nv, 3). Spielmodell: UV (nu, nv, 2) in Metern und wie wichtig es ist."""

    def __init__(self, P, N, UV=None, **mehr):
        self.P, self.N, self.UV = np.asarray(P, float), np.asarray(N, float), UV
        self.__dict__.update(mehr)


class Netzteil:
    """Ein fertiges Netz fürs Hochmodell (Schrift, Sonderformen): Ecken und Flächen."""

    def __init__(self, v, f, **mehr):
        self.v, self.f = np.asarray(v, float), f
        self.__dict__.update(mehr)


class Wechsel:
    """In einem Profil: Ab hier gilt ein anderer Werkstoff. Wechsel('messing') oder Wechsel('lack', farbe=0xffffff, farbton=1).
    wichtig: Ab hier bekommt die Fläche so viel mal mehr Platz auf der Kachel (Unterseiten weniger, Schauseiten mehr).
    art: 'wand' oder 'flach', wie diese Strecke abgewickelt wird. Ein schmaler Goldrand als Band braucht viel weniger Platz als ein ganzer Kreis."""

    def __init__(self, stoff=None, **wie):
        self.maske, self.wichtig, self.art = wie.pop('farbton', 0.0), wie.pop('wichtig', 1.0), wie.pop('art', None)
        self.stoff = (stoff, tuple(sorted(wie.items()))) if stoff else None


class Grob:
    """In einem Profil: Die folgenden Ringe haben nur jede n-te Ecke (2 oder 4). Wo man den Umriss nicht sieht (Boden, Mitte), reicht das;
    der Übergang zum feinen Ring wird verzahnt. Die Zahl der Strecken im Umriss muss durch n teilbar sein."""

    def __init__(self, n=2):
        self.n = n


# ---------- Umrisse: worum ein Profil herumgezogen wird ----------
class Kreis:
    """Der Umriss eines Drehkörpers. Winkel wie im Spiel: (cos w, −sin w) in (x, z)."""

    def __init__(self, seg=32, start=0.0, bogen=None):
        self.seg, self.start, self.bogen = seg, start, bogen

    def punkte(self, echt=False, fein=96):
        n = max(3, int(round(fein * (self.bogen or TAU) / TAU))) if echt else self.seg
        w = self.start + np.linspace(0, self.bogen or TAU, n + 1)
        N = np.stack([np.cos(w), -np.sin(w)], 1)
        return dict(C=np.zeros((n + 1, 2)), Nv=N, Nn=N, M=N, bruch=np.zeros(n + 1, bool), zu=self.bogen is None, kreis=True)


class Rechteck:
    """Rechteck mit halber Breite bx und halber Tiefe bz um (mx, mz). r: Rundung der Ecken, seg: Strecken je Ecke im Spielmodell
    (1 = Fase mit ebenen Seiten, 0 oder r = 0: scharfe Ecke). Ein Profil mit Abstand a liegt um a ausserhalb dieses Umrisses."""

    def __init__(self, bx, bz, r=0.0, seg=2, mx=0.0, mz=0.0):
        self.bx, self.bz, self.r, self.seg, self.mx, self.mz = bx, bz, r, seg, mx, mz

    def punkte(self, echt=False, fein=96, hoch=False):
        r = self.r
        seg = self.seg if r > 0 else 0
        if echt:
            r, seg = max(r, 0.0008), 10
        elif hoch and seg == 0:      # eine scharfe Kante bekommt im Hochmodell eine feine Rundung, die ins Relief wandert
            r, seg = 0.0008, 4
        C, Nv, Nn, M, bruch, R, E = [], [], [], [], [], [], []
        for c in range(4):
            sx, sz = [(1, -1), (-1, -1), (-1, 1), (1, 1)][c]
            m = np.array([self.mx + sx * (self.bx - r), self.mz + sz * (self.bz - r)])
            if seg == 0:      # scharfe Ecke: zwei Normalen, der Ort wandert auf der Gehrung
                a, b = c * TAU / 4, (c + 1) * TAU / 4
                na, nb = np.array([math.cos(a), -math.sin(a)]), np.array([math.cos(b), -math.sin(b)])
                C.append(m); Nv.append(na); Nn.append(nb); M.append(na + nb); bruch.append(True); R.append(1e9); E.append(na + nb)
            else:
                for j in range(seg + 1):
                    w = (c + j / seg) * TAU / 4
                    n = np.array([math.cos(w), -math.sin(w)])
                    C.append(m + r * n); Nv.append(n); Nn.append(n); M.append(n); bruch.append(False); R.append(r); E.append(np.array([sx, sz], float))
        for l in (C, Nv, Nn, M, bruch, R, E):
            l.append(l[0])
        return dict(C=np.array(C), Nv=np.array(Nv), Nn=np.array(Nn), M=np.array(M), bruch=np.array(bruch), R=np.array(R), E=np.array(E), zu=True, kreis=False)


class Vieleck:
    """Ein gewölbtes Vieleck (x, z) als Umriss, die Ecken im Sinn des Kreises (von +x über −z nach −x). rund: Rundung je Ecke oder eine für alle."""

    def __init__(self, ecken, rund=0.0, seg=2):
        self.e, self.rund, self.seg = np.asarray(ecken, float), rund, seg

    def punkte(self, echt=False, fein=96, hoch=False):
        e, n = self.e, len(self.e)
        C, Nv, Nn, M, bruch, R, E = [], [], [], [], [], [], []
        for i in range(n):
            a, b, c = e[i - 1], e[i], e[(i + 1) % n]
            u, v = einheit(b - a), einheit(c - b)
            na, nb = np.array([-u[1], u[0]]), np.array([-v[1], v[0]])
            if na @ (b - e.mean(0)) < 0:
                na, nb = -na, -nb
            r = (self.rund[i] if np.ndim(self.rund) else self.rund)
            seg = self.seg if r > 0 else 0
            if echt:
                r, seg = max(r, 0.0008), 10
            elif hoch and seg == 0:
                r, seg = 0.0008, 4
            wink = math.acos(max(-1, min(1, float(na @ nb))))
            if seg == 0 or wink < 1e-4:
                C.append(b); Nv.append(na); Nn.append(nb); M.append((na + nb) / (1 + na @ nb)); bruch.append(wink > SCHARF); R.append(1e9); E.append(M[-1])
            else:
                t = min(r * math.tan(wink / 2), 0.49 * np.linalg.norm(b - a), 0.49 * np.linalg.norm(c - b))
                rr = t / math.tan(wink / 2)
                m = b - u * t - na * rr
                for j in range(seg + 1):
                    q = einheit(na * math.sin((1 - j / seg) * wink) + nb * math.sin(j / seg * wink))
                    C.append(m + rr * q); Nv.append(q); Nn.append(q); M.append(q); bruch.append(False); R.append(rr); E.append((na + nb) / (1 + na @ nb))
        for l in (C, Nv, Nn, M, bruch, R, E):
            l.append(l[0])
        return dict(C=np.array(C), Nv=np.array(Nv), Nn=np.array(Nn), M=np.array(M), bruch=np.array(bruch), R=np.array(R), E=np.array(E), zu=True, kreis=False)


# ---------- Kurven ----------
def hermite(P, Tl, Tr, fein=8.0):
    """Zieht eine weiche Kurve durch die Punkte P. Tl, Tr: Richtung, mit der die Kurve an jedem Punkt ankommt und weitergeht.
    Gerade Strecken bleiben gerade. → dichte Punkte und die Stelle jedes alten Punkts darin"""
    aus, wo = [P[0]], [0]
    lang = np.linalg.norm(np.diff(P, axis=0), axis=1)
    for j in range(len(P) - 1):
        a, b = P[j], P[j + 1]
        s = b - a
        l = lang[j]
        # neben einer kurzen Strecke biegt eine lange nur an ihrem Ende: Sonst wölbt sich eine gerade Wand in der Mitte um Zentimeter
        la = min(l, 2.5 * max(lang[j - 1], 0.02 * l)) if j else l
        lb = min(l, 2.5 * max(lang[j + 1], 0.02 * l)) if j < len(lang) - 1 else l
        if l < 1e-9:
            wo.append(len(aus) - 1)
            continue
        t0, t1 = einheit(Tr[j]), einheit(Tl[j + 1])
        d = s / l
        w = math.acos(max(-1, min(1, float(t0 @ d)))) + math.acos(max(-1, min(1, float(t1 @ d))))
        q = 1 if w < 0.01 else max(2, min(16, int(math.ceil(math.degrees(w) / fein)))) * (2 if min(la, lb) < 0.5 * l else 1)
        for i in range(1, q + 1):
            t = i / q
            aus.append((2 * t**3 - 3 * t**2 + 1) * a + (t**3 - 2 * t**2 + t) * la * t0 + (-2 * t**3 + 3 * t**2) * b + (t**3 - t**2) * lb * t1)
        wo.append(len(aus) - 1)
    return np.array(aus), wo


def fasen(P, wo, mass):
    """Bricht in einer dichten Kurve die Ecken an den Stellen wo um mass (Länge auf beiden Seiten) mit einem kleinen Bogen."""
    aus, letzte = [], 0
    for i, e in sorted(zip(wo, mass)):
        if e <= 0 or i <= 0 or i >= len(P) - 1:
            continue
        a, b, c = P[i - 1], P[i], P[i + 1]
        la, lc = np.linalg.norm(a - b), np.linalg.norm(c - b)
        if la < 1e-9 or lc < 1e-9:
            continue
        e = min(e, 0.49 * la, 0.49 * lc)
        p1, p2 = b + (a - b) / la * e, b + (c - b) / lc * e
        aus.extend(P[letzte:i])
        for t in np.linspace(0, 1, 5):
            aus.append((1 - t) ** 2 * p1 + 2 * t * (1 - t) * b + t * t * p2)
        letzte = i + 1
    aus.extend(P[letzte:])
    return np.array(aus)


def _laenge(P):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])


def ort(x=0.0, y=0.0, z=0.0, w=0.0):
    """Eine Lage als Matrix: um die Hochachse gedreht, dann verschoben. Für Bau.an_orten."""
    c, s = math.cos(w), math.sin(w)
    return np.array([[c, 0, s, x], [0, 1, 0, y], [-s, 0, c, z], [0, 0, 0, 1.0]])


class Bau:
    """Sammelt die Flicken eines Modells. hoch: Hochmodell (fein) oder Spielmodell (leicht)."""

    def __init__(self, hoch):
        self.hoch, self.teile = hoch, []
        self.m = np.eye(4)
        self.stoff, self.maske, self.netz, self.gruppe, self.aus, self.kopien = ('stahl', ()), 0.0, '', 0, None, None
        self.wichtig = 1.0

    # ----- Lage: wie Bau in src/gemeinsam/bau.js -----
    def _mal(self, a):
        self.m = self.m @ a
        return self

    def schieb(self, x, y, z):
        a = np.eye(4); a[:3, 3] = [x, y, z]
        return self._mal(a)

    def drehX(self, w):
        c, s = math.cos(w), math.sin(w)
        a = np.eye(4); a[1:3, 1:3] = [[c, -s], [s, c]]
        return self._mal(a)

    def drehY(self, w):
        c, s = math.cos(w), math.sin(w)
        a = np.eye(4); a[0, 0], a[0, 2], a[2, 0], a[2, 2] = c, s, -s, c
        return self._mal(a)

    def drehZ(self, w):
        c, s = math.cos(w), math.sin(w)
        a = np.eye(4); a[0:2, 0:2] = [[c, -s], [s, c]]
        return self._mal(a)

    def mass(self, x, y=None, z=None):
        y = x if y is None else y
        z = x if z is None else z
        return self._mal(np.diag([x, y, z, 1.0]))

    class _Lage:
        def __init__(self, b):
            self.b = b

        def __enter__(self):
            self.alt = (self.b.m.copy(), self.b.stoff, self.b.maske, self.b.wichtig)
            return self.b

        def __exit__(self, *a):
            self.b.m, self.b.stoff, self.b.maske, self.b.wichtig = self.alt

    def lage(self):
        """with b.lage(): … Danach gilt wieder die alte Lage (und der alte Werkstoff)."""
        return Bau._Lage(self)

    def bei(self, x, y, z):
        l = Bau._Lage(self)
        l.__enter__()
        self.schieb(x, y, z)
        l.b = self

        class Zurueck:
            def __enter__(s):
                return self

            def __exit__(s, *a):
                l.__exit__()
        return Zurueck()

    def an_orten(self, lagen):
        """for i in b.an_orten([ort(…), …]): Dasselbe Teil an mehreren Orten. Das Hochmodell baut es überall, das Spielmodell nur am ersten: Die übrigen zeigen dieselbe Stelle der Kachel
        (backen.py stellt sie nach dem Backen dazu). So bleibt mehr Platz für alles andere. Was an jedem Ort anders aussehen soll, gehört nicht hier hinein."""
        grund, alt = self.m, self.kopien
        neu = [grund @ l @ np.linalg.inv(grund @ lagen[0]) for l in lagen[1:]]
        for i, l in enumerate(lagen if self.hoch else lagen[:1]):
            with self.lage():
                self.m = grund @ l
                self.kopien = None if self.hoch else neu + [a @ k for a in alt or [] for k in [np.eye(4)] + neu]
                yield i
                self.kopien = alt

    def mit(self, stoff, **wie):
        """Der Werkstoff für alles, was folgt (Name aus stoffe.py und seine Angaben). farbton: Anteil, den das Spiel einfärbt (0…1)."""
        self.maske = wie.pop('farbton', 0.0)
        self.stoff = (stoff, tuple(sorted(wie.items())))
        return self

    def _dazu(self, teil, wichtig=1.0, aus=None):
        m3 = self.m[:3, :3]
        nm = np.linalg.inv(m3).T
        if isinstance(teil, Netzteil):
            teil.v = teil.v @ m3.T + self.m[:3, 3]
        else:
            teil.P = teil.P @ m3.T + self.m[:3, 3]
            teil.N = einheit(teil.N @ nm.T)
        teil.stoff, teil.maske, teil.netz, teil.gruppe, teil.kopien = self.stoff, self.maske, self.netz, self.gruppe, self.kopien
        teil.wichtig = wichtig * self.wichtig
        teil.aus = aus if aus is not None else self.aus
        self.teile.append(teil)
        return self

    def _nur(self, nur):
        return nur is not None and nur != ('hoch' if self.hoch else 'spiel')

    # ----- Profil um einen Umriss ziehen -----
    def dreh(self, profil, seg=32, *, start=0.0, bogen=None, **k):
        """Drehkörper um die Hochachse."""
        return self.zug(profil, Kreis(seg, start, bogen), **k)

    def zug(self, profil, umriss, *, fase=0.0012, art=None, wichtig=1.0, nur=None, teile=None, fein=96, aus=None):
        """Zieht ein Profil (Abstand vom Umriss, Höhe) um einen Umriss. ('zu', y) schliesst mit einer Fläche zur Mitte.
        Ein Wechsel(…) zwischen zwei Punkten: Ab dem Punkt davor gilt ein anderer Werkstoff (das Hochmodell läuft trotzdem in einem Stück durch).
        art: 'flach' (von oben abgewickelt) oder 'wand' (als Band), sonst wählt jede Strecke selbst. teile: in so viele Bänder schneiden"""
        if self._nur(nur):
            return self
        # Der Umriss des Hochmodells ist dasselbe Vieleck wie im Spielmodell, mit denselben Normalen: Rund wirkt beides durch die Normalen,
        # und das Relief muss rundherum nichts ausgleichen. Nur was es allein im Hochmodell gibt (Nieten, Wülste), ist wirklich rund
        U = umriss.punkte(echt=self.hoch and nur == 'hoch', fein=fein, **({} if isinstance(umriss, Kreis) else {'hoch': self.hoch}))
        kreis = U['kreis']
        pts, stoffe, jetzt, grob, schritt = [], [], (self.stoff, self.maske, 1.0, None), [], 1
        for p in profil:
            if isinstance(p, Grob):
                schritt = p.n
                continue
            grob.append(schritt) if not isinstance(p, Wechsel) else None
            if isinstance(p, Wechsel):
                jetzt = (p.stoff, p.maske, p.wichtig, p.art) if p.stoff else (jetzt[0], jetzt[1], p.wichtig, p.art)
                if stoffe:
                    stoffe[-1] = jetzt
                continue
            if isinstance(p[0], str):
                pts.append([None, p[1], None, None, True])
            else:
                pts.append([p[0], p[1], p[2] if len(p) > 2 else None, p[3] if len(p) > 3 else None, kreis and abs(p[0]) < 1e-9])
            stoffe.append(jetzt)      # der Werkstoff der Strecke, die an diesem Punkt beginnt
        # Die Mitte liegt für die Rechnung der Richtungen ein Stück innerhalb des nächsten Rings
        for j, p in enumerate(pts):
            if p[0] is None:
                nachbar = pts[j + 1] if j == 0 else pts[j - 1]
                p[0] = nachbar[0] - (min(umriss.bx, umriss.bz) if isinstance(umriss, Rechteck) else float(np.abs(U['C']).max()))
        A = np.array([[p[0], p[1]] for p in pts], float)
        n = len(pts)

        def wende(j):
            u, v = einheit(A[j] - A[j - 1]), einheit(A[j + 1] - A[j])
            return math.acos(max(-1, min(1, float(u @ v))))
        # Vorgabe je Ecke nach dem Winkel, dann die Fasen auflösen
        neu, neustoff, neugrob = [], [], []
        for j, p in enumerate(pts):
            typ = p[2]
            if 0 < j < n - 1 and typ is None:
                typ = 's' if wende(j) > SCHARF else 'g'
            if typ == 'f' and 0 < j < n - 1:
                e = p[3] or 0.006
                e = min(e, 0.45 * np.linalg.norm(A[j - 1] - A[j]), 0.45 * np.linalg.norm(A[j + 1] - A[j]))
                neu.append([*(A[j] + einheit(A[j - 1] - A[j]) * e), 'v', None, False]); neustoff.append(stoffe[j - 1]); neugrob.append(grob[j])
                neu.append([*(A[j] + einheit(A[j + 1] - A[j]) * e), 'n', None, False]); neustoff.append(stoffe[j]); neugrob.append(grob[j])
            else:
                neu.append([A[j][0], A[j][1], typ, p[3], p[4]]); neustoff.append(stoffe[j]); neugrob.append(grob[j])
        pts, stoffe, grob, n = neu, neustoff, neugrob, len(neu)
        A = np.array([[p[0], p[1]] for p in pts], float)
        typ = [p[2] for p in pts]
        zu = [p[4] for p in pts]
        S = np.diff(A, axis=0)
        L = np.linalg.norm(S, axis=1)
        T = S / np.where(L > 1e-12, L, 1)[:, None]
        # Richtung der Kurve an jedem Punkt: links (ankommend) und rechts (weitergehend)
        Tl, Tr = np.zeros((n, 2)), np.zeros((n, 2))
        for j in range(n):
            vor, nach = (T[j - 1] if j > 0 else None), (T[j] if j < n - 1 else None)
            if vor is None:
                Tl[j] = Tr[j] = nach
            elif nach is None:
                Tl[j] = Tr[j] = vor
            elif typ[j] == 's':
                Tl[j], Tr[j] = vor, nach
            elif typ[j] == 'v':
                Tl[j] = Tr[j] = vor
            elif typ[j] == 'n':
                Tl[j] = Tr[j] = nach
            else:
                Tl[j] = Tr[j] = einheit(vor + nach)
            if zu[j] and kreis:      # auf der Achse steht die Fläche waagrecht
                r = nach if vor is None else vor
                Tl[j] = Tr[j] = np.array([math.copysign(1, r[0]) if abs(r[0]) > 1e-9 else 1.0, 0.0])
        normal = lambda t: np.stack([t[..., 1], -t[..., 0]], -1)
        C, M = U['C'], U['M']
        kern = np.zeros(2) if kreis else C[:-1].mean(0)      # dorthin läuft eine Fläche, die zur Mitte schliesst
        nu = len(C)

        def um(a):
            """Der Umriss, um a versetzt. Weiter nach innen als die Rundung einer Ecke reicht, wird sie zur Spitze (sonst überschlägt sie sich)."""
            if 'R' not in U:
                return C + M * a
            k = U['R'] + a
            return np.where((k >= 0)[:, None], C + M * a, C - M * U['R'][:, None] + U['E'] * k[:, None])

        def sehne(F, g):
            """Ein grober Ring: Zwischen jeder g-ten Ecke liegen die übrigen auf der geraden Strecke."""
            if g == 1:
                return F
            i = np.arange(nu)
            a, t = (i // g) * g, ((i % g) / g)[:, None]
            return F[a] * (1 - t) + F[np.minimum(a + g, nu - 1)] * t

        def ring(a, y, z_, g=1):
            xz = np.repeat(kern[None], nu, 0) if z_ else sehne(um(a), g)
            return np.stack([xz[:, 0], np.full(nu, y), xz[:, 1]], 1)

        def gitter(No, punkte, normalen, mitten, idx=slice(None), stufen=None):
            stufen = stufen or [1] * len(mitten)
            P = np.stack([ring(a, y, z_, g)[idx] for (a, y), z_, g in zip(punkte, mitten, stufen)], 1)
            N = np.stack([np.stack([einheit(sehne(No, g))[idx][:, 0] * q[0], np.full(len(P), q[1]), einheit(sehne(No, g))[idx][:, 1] * q[0]], 1) for q, g in zip(normalen, stufen)], 1)
            for i, z_ in enumerate(mitten):
                if z_:
                    N[:, i] = [0, math.copysign(1, normalen[i][1] if abs(normalen[i][1]) > 1e-9 else 1), 0]
            return P, N
        merk = (self.stoff, self.maske)

        def dazu(teil, wer):
            self.stoff, self.maske = wer[:2]
            self._dazu(teil, wichtig * wer[2], aus)
            self.stoff, self.maske = merk
        wechsel = [j for j in range(1, n - 1) if stoffe[j] != stoffe[j - 1]]

        if self.hoch:
            D, wo = hermite(A, Tl, Tr)
            ecken = [(wo[j], (pts[j][3] or fase)) for j in range(1, n - 1) if typ[j] == 's']
            D = fasen(D, [e[0] for e in ecken], [e[1] for e in ecken])
            k = len(D)
            nd = einheit(normal(einheit(np.gradient(D, axis=0))))
            # welcher Ring ist grob? Jeder dichte Punkt gehört zur Strecke zwischen zwei Punkten des Profils: dort gilt der feinere, an den Punkten selbst deren eigener
            nah = np.array([int(np.argmin(np.linalg.norm(A - d, axis=1))) for d in D])
            genau = np.array([np.linalg.norm(A[nah[i]] - D[i]) < max(2.5 * fase, 1e-6) for i in range(k)])
            lage_ = np.array([np.searchsorted(_laenge(A), s_, side='right') - 1 for s_ in _laenge(D) / max(_laenge(D)[-1], 1e-9) * _laenge(A)[-1]]).clip(0, n - 2)
            stufen = [grob[nah[i]] if genau[i] else min(grob[lage_[i]], grob[lage_[i] + 1]) for i in range(k)]
            P, N = gitter(einheit(U['Nv'] + U['Nn']), D, nd, [(i == 0 and zu[0]) or (i == k - 1 and zu[-1]) for i in range(k)], stufen=stufen)
            # Schliesst eine eckige Fläche zur Mitte, liegen die Ringe dazwischen auf dem Weg dorthin. Um ihren Abstand versetzt, würden sich runde Ecken überschlagen
            if not kreis:
                for ende, nachbar, feld in ((0, 1, 0), (n - 1, n - 2, n - 2)):
                    if not zu[ende]:
                        continue
                    a0, a1 = A[nachbar, 0], A[ende, 0]
                    for i in range(k):
                        if lage_[i] == feld and not genau[i]:
                            t = min(1.0, max(0.0, (D[i, 0] - a0) / (a1 - a0)))
                            P[:, i, [0, 2]] = (1 - t) * sehne(um(a0), stufen[i]) + t * kern
            # an den Wechseln des Werkstoffs teilen: Beide Teile haben dort dieselben Orte und Normalen, man sieht keine Naht
            grenzen = [0] + [int(np.argmin(np.linalg.norm(D - A[j], axis=1))) for j in wechsel] + [k - 1]
            for q, (d0, d1) in enumerate(zip(grenzen[:-1], grenzen[1:])):
                if d1 > d0:
                    dazu(Flicken(P[:, d0:d1 + 1], N[:, d0:d1 + 1], zu_u=U['zu']), stoffe[([0] + wechsel)[q]])
            return self

        # Spielmodell: an scharfen Ecken und an Wechseln neu ansetzen, jede Strecke als Fläche von oben oder als Band abwickeln
        nv, nn = normal(Tl), normal(Tr)
        schnitte = sorted(set([0] + [j for j in range(1, n - 1) if typ[j] == 's'] + wechsel + [n - 1]))
        laeufe = []
        for j0, j1 in zip(schnitte[:-1], schnitte[1:]):
            da, dy = np.abs(S[j0:j1, 0]).sum(), np.abs(S[j0:j1, 1]).sum()
            so = stoffe[j0][3] or art
            if not ((so == 'flach') if so else da >= dy):
                laeufe.append((j0, j1, 'wand'))
                continue
            a, zuletzt = j0, 0.0      # wo der Abstand umkehrt, würde sich die Abwicklung überlappen: dort teilen (auch wenn ein senkrechtes Stück dazwischenliegt)
            for j in range(j0, j1):
                if abs(S[j, 0]) < 1e-9:
                    continue
                if zuletzt * S[j, 0] < 0:
                    laeufe.append((a, j, 'flach'))
                    a = j
                zuletzt = S[j, 0]
            laeufe.append((a, j1, 'flach'))
        umfang = lambda a: _laenge(um(a))
        Nmittel = einheit(U['Nv'] + U['Nn'])
        for j0, j1, wie in laeufe:
            ks = list(range(j0, j1 + 1))
            echt = [k for k in ks if not zu[k]]
            amin, amax = min(A[k, 0] for k in echt), max(A[k, 0] for k in echt)
            mitten = [zu[k] for k in ks]
            if wie == 'flach' and not art and not any(mitten) and U['zu'] and umfang(amin)[-1] > 0.6 * umfang(amax)[-1]:
                wie = 'wand'      # ein schmaler Ring: als Band braucht er viel weniger Platz
            s = _laenge(A[ks])
            pn = [nn[k] if k == j0 else nv[k] for k in ks]
            if wie == 'flach':
                # von innen nach aussen abwickeln: Der innerste echte Ring liegt, wie er ist, jeder weitere um seine Strecke weiter aussen
                ki = ks.index(min(echt, key=lambda k: A[k, 0]))
                P, N = gitter(Nmittel, A[ks], pn, mitten, stufen=[grob[k] for k in ks])
                if kreis:      # der Halbmesser auf der Kachel ist der Weg entlang des Profils: So verzerrt eine Schüssel nicht
                    rho = np.abs(s - s[mitten.index(True)]) if any(mitten) else A[ks[ki], 0] + np.abs(s - s[ki])
                    UV = np.stack([sehne(M, grob[k]) * rho[q] for q, k in enumerate(ks)], 1)
                else:
                    grund = um(A[ks[ki], 0])
                    UV = np.stack([(np.repeat(kern[None], nu, 0) if mitten[q] else sehne(grund + M * abs(s[q] - s[ki]), grob[k])) for q, k in enumerate(ks)], 1)
                dazu(Flicken(P, N, UV, art='flach', stufen=[grob[k] for k in ks]), stoffe[j0])
                continue
            # Band: an scharfen Ecken des Umrisses teilen
            u = umfang(amax)
            br = [0] + [i for i in range(1, nu - 1) if U['bruch'][i]] + [nu - 1]
            for i0, i1 in zip(br[:-1], br[1:]):
                kk = max(1, min(teile if (teile and len(br) == 2) else 1, i1 - i0))      # zu lange Bänder teilt uv.py selbst
                g = np.linspace(i0, i1, kk + 1).round().astype(int)
                for a0, a1 in zip(g[:-1], g[1:]):
                    if a1 <= a0:
                        continue
                    idx = np.arange(a0, a1 + 1)
                    No = np.array([U['Nn'][i] if i == a0 else U['Nv'][i] for i in range(nu)])      # für den ganzen Umriss: gitter() wählt daraus selbst aus
                    P, N = gitter(No, A[ks], pn, mitten, idx, [grob[k] for k in ks])
                    UV = np.stack([np.stack([u[idx] - u[a0], np.full(len(idx), s[q])], 1) for q in range(len(ks))], 1)
                    dazu(Flicken(P, N, UV, art='wand', stufen=[grob[k] for k in ks] if a0 % 4 == 0 else None), stoffe[j0])
        return self

    def kasten(self, x0, y0, z0, x1, y1, z1, fase=0.004, *, ecken=0.0, seg=2, weich=False, ohne='', **k):
        """Kasten. fase: gebrochene Kanten oben und unten (weich: im Spielmodell als eigene Fläche, sonst nur im Relief).
        ecken: Rundung der senkrechten Kanten. ohne: 'u' ohne Boden, 'o' ohne Deckel"""
        u = Rechteck((x1 - x0) / 2, (z1 - z0) / 2, ecken, seg, (x0 + x1) / 2, (z0 + z1) / 2)
        p = []
        if 'u' not in ohne:
            p += [('zu', y0)]
        p += [(-fase, y0, 'v'), (0, y0 + fase, 'n')] if weich and fase else [(0, y0, 's', fase)]
        p += [(0, y1 - fase, 'v'), (-fase, y1, 'n')] if weich and fase else [(0, y1, 's', fase)]
        if 'o' not in ohne:
            p += [('zu', y1)]
        return self.zug(p, u, **k)

    def kugel(self, r, seg=12, ringe=6, *, von=-0.5, bis=0.5, **k):
        """Kugel oder Kugelkappe um den Ursprung. von, bis: Breitengrade in halben Umdrehungen (−0.5 unten, 0.5 oben)."""
        w = np.linspace(von * math.pi, bis * math.pi, ringe + 1)
        p = [(0.0 if abs(abs(a) - math.pi / 2) < 1e-9 else r * math.cos(a), r * math.sin(a), 'g') for a in w]
        return self.dreh(p, seg, **k)

    def zylinder(self, r0, r1, h, seg=12, **k):
        return self.dreh([(0, 0), (r0, 0, 's'), (r1, h, 's'), (0, h)], seg, **k)

    # ----- Rohr entlang eines Wegs -----
    def rohr(self, weg, radius, n=6, *, zu='beide', eckig=False, breit=1.0, wichtig=1.0, nur=None, aus=None, dreh=0.0):
        """Rohr entlang eines Wegs aus Punkten. radius: einer für alle oder je Punkt. breit: Querschnitt in die Breite gezogen (oval).
        zu: welche Enden geschlossen sind ('beide', 'anfang', 'ende', 'keins'): Was in einem anderen Teil steckt, braucht keinen Deckel.
        eckig: Der Weg bleibt ein Streckenzug, sonst läuft das Hochmodell als weiche Kurve durch die Punkte"""
        if self._nur(nur):
            return self
        W = np.asarray(weg, float)
        m = len(W)
        R = np.full(m, radius, float) if np.ndim(radius) == 0 else np.asarray(radius, float)
        S = einheit(np.diff(W, axis=0))
        Tl = np.array([S[max(j - 1, 0)] if (eckig or j == m - 1) else (S[0] if j == 0 else einheit(S[j - 1] + S[j])) for j in range(m)])
        Tr = np.array([S[min(j, m - 2)] if (eckig or j == 0) else (S[-1] if j == m - 1 else einheit(S[j - 1] + S[j])) for j in range(m)])
        if self.hoch:
            D, wo = hermite(W, Tl, Tr, 6.0)
            lw, ld = _laenge(W), _laenge(D)
            Rd = np.interp(ld, [ld[i] for i in wo], R)
            if eckig:
                D2 = fasen(D, wo[1:-1], [0.002] * (m - 2))
                Rd = np.interp(_laenge(D2) / max(_laenge(D2)[-1], 1e-9), ld / max(ld[-1], 1e-9), Rd)
                D = D2
            W, R, m = D, Rd, len(D)
            if nur == 'hoch':
                n = max(16, min(32, int(TAU * R.max() / 0.0015)))
            S = einheit(np.diff(W, axis=0))
        # Rahmen mitführen: der Querschnitt verdreht sich nicht
        t = np.array([S[0]] + [einheit(S[j - 1] + S[j]) for j in range(1, m - 1)] + [S[-1]])
        a = np.array([0.0, 1.0, 0.0]) if abs(t[0][1]) < 0.9 else np.array([1.0, 0.0, 0.0])
        u = einheit(np.cross(a, t[0]))
        U_, V_ = [u], [np.cross(t[0], u)]
        for j in range(1, m):
            achse = np.cross(t[j - 1], t[j])
            s, c = np.linalg.norm(achse), float(t[j - 1] @ t[j])
            if s > 1e-9:
                k, w = achse / s, math.atan2(s, c)
                rot = lambda v: v * math.cos(w) + np.cross(k, v) * math.sin(w) + k * (k @ v) * (1 - math.cos(w))
                u = rot(u)
            U_.append(u); V_.append(np.cross(t[j], u))
        wk = dreh + np.linspace(0, TAU, n + 1)
        P = np.zeros((n + 1, m, 3)); N = np.zeros((n + 1, m, 3))
        for j in range(m):
            for i, w in enumerate(wk):
                q = U_[j] * math.cos(w) * breit + V_[j] * math.sin(w)
                nq = einheit(U_[j] * math.cos(w) / breit + V_[j] * math.sin(w))
                p = W[j] + R[j] * q
                if 0 < j < m - 1 and not self.hoch:      # auf Gehrung: der Ring liegt in der Ebene zwischen den Strecken
                    nenner = float(S[j - 1] @ t[j])
                    if abs(nenner) > 0.2:
                        p = p - S[j - 1] * float((p - W[j]) @ t[j]) / nenner
                P[i, j], N[i, j] = p, nq
        lw = _laenge(W)
        if self.hoch:
            if zu != 'keins':      # Enden schliessen: eine flache Kuppe, die ein wenig übersteht (auch wo das Spielmodell offen ist)
                def kuppe(j, r):
                    l = []
                    for f, h in ((0.86, 0.06), (0.58, 0.13), (0.0, 0.16)):
                        l.append((W[j] + (P[:, j] - W[j]) * f + r * R[j] * h, einheit(N[:, j] * f + r * (1 - f))))
                    return l
                a, b = kuppe(0, -t[0]), kuppe(m - 1, t[-1])
                P = np.stack([q[0] for q in a[::-1]] + [P[:, j] for j in range(m)] + [q[0] for q in b], 1)
                N = np.stack([q[1] for q in a[::-1]] + [N[:, j] for j in range(m)] + [q[1] for q in b], 1)
            return self._dazu(Flicken(P, N, zu_u=True), wichtig, aus)
        um = TAU * R.max() * (1 + breit) / 2
        # Band der Länge nach abwickeln und in Stücke teilen, die nicht zu schmal und lang sind
        UV = np.stack([np.stack([np.full(m, um * i / n), lw], 1) for i in range(n + 1)], 0)      # ein Band der Länge nach; zu lange teilt uv.py
        self._dazu(Flicken(P, N, UV, art='wand'), wichtig, aus)
        for j, r, wo_ in ((0, -t[0], 'anfang'), (m - 1, t[-1], 'ende')):
            if zu in ('beide', wo_):
                Pk = np.stack([np.repeat(W[j][None], n + 1, 0), P[:, j]], 1)
                Nk = np.repeat(np.repeat(r[None, None], n + 1, 0), 2, 1)
                UVk = np.stack([np.zeros((n + 1, 2)), np.stack([np.cos(wk) * R[j] * breit, np.sin(wk) * R[j]], 1)], 1)
                self._dazu(Flicken(Pk, Nk, UVk, art='flach'), wichtig, aus)
        return self

    # ----- freie Fläche -----
    def flaeche(self, f, nu, nv, *, fein=(48, 48), eben=None, zu_u=False, wichtig=1.0, nur=None, aus=None, wende=False):
        """Eine Fläche aus einer Rechnung: f(u, v) mit u, v von 0 bis 1 (Felder) liefert die Orte (…, 3).
        nu, nv: Felder im Spielmodell, oder Listen mit den Stellen. eben: (Achse rechts, Achse hoch) für eine flache Abwicklung,
        sonst wird nach den Längen im Gitter abgewickelt. Die Normalen kommen aus der Rechnung (wende: sie zeigen sonst auf die falsche Seite)."""
        if self._nur(nur):
            return self
        us = np.linspace(0, 1, (fein[0] if self.hoch else nu) + 1) if np.ndim(nu) == 0 else np.asarray(nu, float)
        vs = np.linspace(0, 1, (fein[1] if self.hoch else nv) + 1) if np.ndim(nv) == 0 else np.asarray(nv, float)
        if self.hoch and np.ndim(nu):
            us = np.unique(np.concatenate([us, np.linspace(0, 1, fein[0] + 1)]))
        if self.hoch and np.ndim(nv):
            vs = np.unique(np.concatenate([vs, np.linspace(0, 1, fein[1] + 1)]))
        Ug, Vg = np.meshgrid(us, vs, indexing='ij')
        P = f(Ug, Vg)
        e = 1e-4
        du = f(np.clip(Ug + e, 0, 1), Vg) - f(np.clip(Ug - e, 0, 1), Vg)
        dv = f(Ug, np.clip(Vg + e, 0, 1)) - f(Ug, np.clip(Vg - e, 0, 1))
        N = einheit(np.cross(du, dv)) * (-1 if wende else 1)
        if self.hoch:
            return self._dazu(Flicken(P, N, zu_u=zu_u), wichtig, aus)
        if eben is not None:
            a, b = np.asarray(eben[0], float), np.asarray(eben[1], float)
            UV = np.stack([P @ a, P @ b], -1)
        else:
            lu = np.concatenate([np.zeros((1, P.shape[1])), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)], 0).max(1)
            lv = np.concatenate([np.zeros((P.shape[0], 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1).max(0)
            UV = np.stack(np.meshgrid(lu, lv, indexing='ij'), -1)
        return self._dazu(Flicken(P, N, UV, art='flach' if eben is not None else 'wand'), wichtig, aus)

    def netz_roh(self, v, f, nur='hoch'):
        """Ein fertiges Netz (nur Hochmodell): für Schrift und alles, was Blender selbst baut."""
        if self._nur(nur):
            return self
        return self._dazu(Netzteil(v, f))


# ---------- Vom Flicken zum Dreieck ----------
def dreiecke(teil):
    """Zerlegt einen Flicken in Dreiecke: → (Orte, Normalen, UV, Ecken je Dreieck). Entartete fallen weg, die Richtung folgt den Normalen.
    Hat ein Ring nur jede zweite oder vierte Ecke (stufen), wird der Übergang zum feineren verzahnt."""
    P, N = teil.P, teil.N
    nu, nv = P.shape[:2]
    idx = np.arange(nu * nv).reshape(nu, nv)
    Pf, Nf = P.reshape(-1, 3), N.reshape(-1, 3)
    stufen = getattr(teil, 'stufen', None) or [1] * nv
    tri = []
    for k in range(nv - 1):
        ga, gb = stufen[k], stufen[k + 1]
        g = max(ga, gb)
        if (nu - 1) % g:
            ga = gb = g = 1
        for i0 in range(0, nu - 1, g):
            a = [idx[i0 + q * ga, k] for q in range(g // ga + 1)]
            b = [idx[i0 + q * gb, k + 1] for q in range(g // gb + 1)]
            if len(a) == 2 and len(b) == 2:      # ein Viereck: die kürzere Diagonale nehmen, das gibt weniger Splitter an Fächern und Kegeln
                if np.linalg.norm(Pf[a[0]] - Pf[b[1]]) <= np.linalg.norm(Pf[a[1]] - Pf[b[0]]) + 1e-12:
                    tri += [(a[0], a[1], b[1]), (a[0], b[1], b[0])]
                else:
                    tri += [(a[0], a[1], b[0]), (a[1], b[1], b[0])]
                continue
            fein_, grob_ = (a, b) if len(a) > len(b) else (b, a)
            m = len(fein_) - 1
            tri += [(fein_[q], fein_[q + 1], grob_[0] if q < m // 2 else grob_[1]) for q in range(m)] + [(fein_[m // 2], grob_[1], grob_[0])]
    tri = np.array(tri, int).reshape(-1, 3)
    e1, e2 = Pf[tri[:, 1]] - Pf[tri[:, 0]], Pf[tri[:, 2]] - Pf[tri[:, 0]]
    fn = np.cross(e1, e2)
    gross = np.linalg.norm(fn, axis=1) > 1e-10
    tri, fn = tri[gross], fn[gross]
    falsch = np.einsum('ij,ij->i', fn, Nf[tri].sum(1)) < 0
    tri[falsch] = tri[falsch][:, ::-1]
    return Pf, Nf, (teil.UV.reshape(-1, 2) if teil.UV is not None else None), tri
