# Luxus: die Geräte, die aus einem gewöhnlichen Teller einen sündhaft teuren machen, und der goldene Wagen, auf dem sie in jeder Küche stehen.
# Poliertes Silber, Messing, Nussholz. Standfläche bei y = 0, die Mitte bei x = z = 0, vorne ist +z.
import math

import numpy as np

import feder
from formen import Flicken, Grob, Rechteck, Vieleck, Wechsel, _laenge, einheit, ort, TAU
from moebel import vorne
from sammlung import Sammlung
from schilder import bild, mit
from zier import P2, bogen, schrift, schraube

SAMMLUNG = S = Sammlung('luxus', guete=(84, 90, 78))      # Metall lebt vom Relief: Dort wird nicht gespart
VIERTEL, HAELFTEN = [ort(w=i / 4 * TAU) for i in range(4)], [ort(), ort(w=math.pi)]
SILBER, GOLD, MESSING = ('silber', {}), ('messing', dict(farbe=0xffcd66, rau=0.09, alt=0.3)), ('messing', dict(rau=0.14, alt=0.25))
STICH = ('silber', dict(farbe=0x746959, rau=0.32, alt=0.0, putz=0.0))      # was graviert ist, bleibt dunkel: Dort kommt kein Putztuch hin


def rundum(b, n, r, y, seg, start=0.0):
    """n Stellen rund um die Hochachse, auf den Flächen eines Vielecks mit seg Ecken. Bei jeder zeigt +x nach aussen."""
    k = math.pi / seg
    for i in range(n):
        w = start + i / n * TAU
        with b.lage():
            b.drehY(w).schieb(r * math.cos(k) / math.cos(w % (2 * k) - k), y, 0)
            yield i


def perlen(b, n, r, y, seg, dick):
    """Eine Perlenkante."""
    if b.hoch:
        for _ in rundum(b, n, r, y, seg):
            b.kugel(dick, 12, 8, nur='hoch')


def raendel(b, profil, y, lang, zahl, **k):
    """Ein gerändeltes Rad mit zwölf Seiten: ringsum «zahl» Rippen (durch zwölf teilbar), «lang» hoch, ihre Mitte bei y. Auf der Kachel liegt nur ein Viertel, dafür doppelt so fein."""
    r = max(p[0] for p in profil)
    for _ in b.an_orten(VIERTEL):
        b.mit('messing', rau=0.13, alt=0.35, mal=4)
        b.dreh(profil, 3, bogen=TAU / 4, art='wand', wichtig=2.0, **k)
    if b.hoch:
        b.mit('messing', rau=0.13, alt=0.35)
        d = 0.4 * TAU * r / zahl
        for _ in rundum(b, zahl, r, y, 12, math.pi / zahl):
            b.mass(0.5, 1, 1).dreh([(0, -lang / 2), (d, -lang / 2 + 0.0007, 'g'), (d, lang / 2 - 0.0007, 'g'), (0, lang / 2)], 10, nur='hoch')


# ---------- Was spiegelt ----------
# Eine Normalmap hat acht Bit je Richtung: Schon eine halbe Stufe sieht man in einem Spiegelbild als Kante. Wo Metall poliert ist, sind Hochmodell und Spielmodell darum genau gleich,
# und die Normalen kommen aus der Rechnung. Dann bleibt das Relief dort leer, und nur was wirklich vorsteht (Perlen, Wülste, Gravuren), braucht es.
def profil(punkte, schritt=0.0005):
    """Eine weiche Linie durch die Punkte (Halbmesser, Höhe) eines Drehkörpers. Ihre Richtung dreht überall stetig: Wo sie springt, bricht jede Spiegelung ab. → Orte und Normalen, dicht an dicht"""
    k = feder.Mantel(punkte, 96)
    d = einheit(np.gradient(k.D, k.l, axis=0))
    s = np.linspace(0, k.lang, int(k.lang / schritt) + 1)
    i = np.clip(np.searchsorted(k.l, s, side='right') - 1, 0, len(k.l) - 2)
    h = (k.l[i + 1] - k.l[i])[:, None]
    t = (s - k.l[i])[:, None] / h
    D = (2 * t ** 3 - 3 * t ** 2 + 1) * k.D[i] + (t ** 3 - 2 * t ** 2 + t) * h * d[i] + (3 * t ** 2 - 2 * t ** 3) * k.D[i + 1] + (t ** 3 - t ** 2) * h * d[i + 1]
    d = einheit(np.gradient(D, axis=0))
    return D, np.stack([d[:, 1], -d[:, 0]], 1)


def rundung(punkte, n):
    """Dasselbe Profil mit n Ringen. Sie liegen dort auf der Linie, wo die Strecken dazwischen am wenigsten abkürzen. → Orte und Normalen"""
    D, N = profil(punkte)
    i = [0, len(D) - 1]
    while len(i) < n:
        s = np.array(sorted(i))
        k = np.clip(np.searchsorted(s, np.arange(len(D)), side='right') - 1, 0, len(s) - 2)
        a, e = D[s[k]], D[s[k + 1]]
        q = np.clip(((D - a) * (e - a)).sum(1) / np.maximum(((e - a) ** 2).sum(1), 1e-12), 0, 1)[:, None]
        i.append(int(np.argmax(np.linalg.norm((D - a - (e - a) * q) * [1, 0.6], axis=1))))
    return D[sorted(i)], N[sorted(i)]


def gedreht(b, ringe, seg, bogen=TAU, quer=1.0, **k):
    """Ein Drehkörper aus Ringen mit ihren Normalen (rundung), als Band abgewickelt. quer: so viel Platz bekommt er rundherum, wo sich meistens nichts ändert."""
    D, N = ringe
    w = np.linspace(0, bogen, seg + 1)[:, None] + (0.0002 if b.hoch else 0)      # um ein Haar verdreht: Trifft ein Strahl beim Backen genau eine Ecke, geht er sonst mitten hindurch
    rund = lambda r, h: np.stack([np.cos(w) * r, 0 * w + h, -np.sin(w) * r], -1)
    UV = np.stack(np.broadcast_arrays(w * D[:, 0].max() * quer, _laenge(D)[None]), -1)
    return b._dazu(Flicken(rund(D[:, 0], D[:, 1]), rund(N[:, 0], N[:, 1]), UV, art='wand'), k.get('wichtig', 1.0))


def eben(b, umriss, y, rein=0.0, bauch=(0.0, 0.0), kipp=0.0, **k):
    """Eine ebene Fläche im Umriss, um «rein» schmaler, schaut nach oben. bauch: So viel weiter nach aussen kippen ihre Normalen je Meter Abstand von der Mitte (in x und z):
    Wo alle gleich stehen, spiegelt sich überall dasselbe, und poliertes Metall sieht aus wie Plastik oder, im Licht, wie ein weisser Zettel. kipp: So weit neigen sich alle nach +x."""
    U = umriss.punkte()
    C = U['C'] - U['M'] * rein
    mx, mz = C[:-1].mean(0) + (0.0001 if b.hoch else 0)
    P = np.stack([np.stack([C[:, 0], 0 * C[:, 0] + y, C[:, 1]], 1), np.repeat([[mx, y, mz]], len(C), 0)], 1)
    N = np.stack([(P[..., 0] - mx) * bauch[0] + kipp, 0 * P[..., 0] + 1, (P[..., 2] - mz) * bauch[1]], -1)
    return b._dazu(Flicken(P, einheit(N), P[..., [0, 2]], art='flach'), k.get('wichtig', 1.0))


# ---------- Die Silberhaube ----------
def halbe_ellipse(a, h, y0, n, *dazu):
    """Ringe einer Kuppel (Halbmesser a, Höhe h, ab y0): Halbmesser, Höhe und Normale. Sie liegen dort, wo die Richtung um gleich viel weiterdreht, und wo sie so steht wie bei «dazu»."""
    w = np.sort(np.append(np.linspace(0, P2, n + 1), dazu))
    t = np.arctan2(h * np.sin(w), a * np.cos(w))
    return a * np.cos(t), y0 + h * np.sin(t), np.cos(w), np.sin(w)


def spiegelglatt(b, ringe, seg, stufen=None, von=0.0, bis=TAU, **k):
    """Eine polierte Kuppel oder ein Stück davon, von oben abgewickelt."""
    r, y, nr, ny = ringe
    w = np.linspace(von, bis, seg + 1)[:, None] + (0.0002 if b.hoch else 0)
    weit = np.concatenate([np.cumsum(np.hypot(np.diff(r), np.diff(y))[::-1])[::-1], [0]]) + r[-1]
    rund = lambda q, h: np.stack([np.cos(w) * q, 0 * w + h, -np.sin(w) * q], -1)
    return b._dazu(Flicken(rund(r, y), rund(nr, ny), np.stack([np.cos(w) * weit, -np.sin(w) * weit], -1), art='flach', stufen=stufen, zu_u=True), k.get('wichtig', 1.0))


KUPPEL = halbe_ellipse(0.2562, 0.1325, 0.0605, 8, 1.438)      # der zweitoberste Ring liegt rund um die Blüte


@S.modell(kachel=768, aus=0.004, dicht=True)
def haube(b):
    """Die Silberhaube über einem Teller: unten Halbmesser 0.285, 0.24 hoch, die Mitte des goldenen Knaufs liegt bei y = 0.219. Das «M» im Lorbeerkranz schaut nach +z."""
    seg = 32
    b.dreh([Wechsel('silber', farbe=0xa99e8e, rau=0.2, alt=0.7, wichtig=0.165), Grob(2), (0, 0.184), (0.15, 0.156), (0.243, 0.07), (0.2775, 0.0425), Grob(1), (0.2785, 0, 's'), Wechsel('silber', wichtig=0.7), (0.2845, 0, 's')], seg)
    for _ in b.an_orten(VIERTEL):
        b.mit('silber', putz=0.5)
        b.dreh([(0.2845, 0, 's'), (0.2838, 0.0405, 's'), (0.2795, 0.047, 's'), (0.2562, 0.0605, 's')], seg // 4, bogen=TAU / 4, art='wand')
        gedreht(b, (np.stack(KUPPEL[:2], 1)[:2], np.stack(KUPPEL[2:], 1)[:2]), seg // 4, TAU / 4)      # der Fuss der Kuppel liegt beim Rand: Sonst franst die Kordel in das Spiegelbild darüber aus
    mit(b, SILBER)
    spiegelglatt(b, [q[1:-1] for q in KUPPEL], seg, [1, 1, 1, 1, 1, 2, 2, 2], wichtig=1.1)
    for i in range(4):      # die Blüte ist das Feinste an der Haube: Ihr Bild ist mehr als doppelt so dicht
        spiegelglatt(b, [q[-2:] for q in KUPPEL], seg // 8, von=i * P2, bis=(i + 1) * P2, wichtig=2.3)
    mit(b, GOLD)

    def knauf():
        r, y, d = 0.0245, 0.1962, 0.0012
        b.dreh([(0.0265, 0.191, 's'), (0.0235, 0.197), (0.0098, 0.2005), (0.0102, 0.2055)], 14, wichtig=1.4, aus=0.0035)
        b.dreh([(r - d, y - d, 's'), (r + d * 0.7, y - d * 0.6, 'g'), (r + d, y, 'g'), (r + d * 0.7, y + d * 0.6, 'g'), (r - d, y + d, 's')], 96, nur='hoch', aus=0.0035)
        with b.bei(0, 0.2192, 0):
            b.kugel(0.0197, 14, 6, von=-0.3, wichtig=1.2, aus=0.0035)
    b.gruppe = 1      # der Knauf ist seine eigene Gruppe: Sonst ist sein Fuss dort, wo er in der Blüte steckt, schwarz
    knauf()
    b.gruppe = 0
    if not b.hoch:
        return
    knauf()      # hier wirft er nur seinen Schatten auf die Blüte
    # Unter dem Knauf eine goldene Blüte
    k = feder.Mantel(list(zip(KUPPEL[0], KUPPEL[1])), seg)
    t = np.linspace(0, 1, 18)
    for i in range(16):
        f = k.um((i + 0.5) / 16 * TAU)
        feder.strich(b, f, np.stack([0 * t, k.lang - 0.024 - 0.034 * t], 1), 0.0225 * np.sin(np.pi * (0.2 + 0.76 * t)) ** 0.75, 'blatt', kipp=0.42, lupf=0.0009 + 0.0003 * (i % 2))
    mit(b, SILBER)
    # Perlen unten und oben am Rand, dazwischen feine Stäbe, am Fuss der Kuppel eine Kordel
    haut, ring = feder.Mantel([(0.2845, 0), (0.2838, 0.0405)], seg), np.linspace(-math.pi, math.pi, 161)
    perlen(b, 148, 0.2842, 0.0064, seg, 0.0054)
    perlen(b, 196, 0.2826, 0.0428, seg, 0.0042)
    for y in (0.0136, 0.0355):
        feder.strich(b, haut, np.stack([ring * 0.284, 0 * ring + y], 1), np.full(161, 0.0018), hoch=0.0008, rund=False)
    for _ in rundum(b, 192, 0.2566, 0.0632, seg):
        b.drehZ(0.5).drehX(0.7).mass(1, 1, 1.75)
        b.kugel(0.0031, 10, 8, nur='hoch')
    # Die breite Schulter: Pfeifen, eine neben der anderen
    schulter = feder.Mantel([(0.2795, 0.047), (0.2562, 0.0605)], seg)
    t = np.linspace(0.002, schulter.lang - 0.0025, 8)
    for i in range(84):
        feder.strich(b, schulter.um(i / 84 * TAU), np.stack([0 * t, t], 1), schulter.weit(t) * TAU / 84 * 0.97, hoch=0.0024)
    # Graviert: eine Ranke rund um den Rand, vorne das Monogramm
    mit(b, STICH)
    feld, x, u = TAU * 0.2842 / 28, np.linspace(-0.5, 0.5, 25), np.linspace(0, 1, 9)
    blatt = lambda x0, y0, w, l, d: (np.stack([x0 + np.cos(w) * l * u, y0 + np.sin(w) * l * u], 1), d * np.sin(np.pi * u ** 0.8) + 1e-5)
    for i in range(28):
        f = haut.um(i / 28 * TAU)
        feder.gravieren(b, [(np.stack([x * feld, 0.0245 + 0.0048 * np.sin(x * TAU)], 1), np.full(25, 0.0022))], f, rund=False)
        for s in (-1, 1):
            feder.gravieren(b, [blatt(s * feld / 4, 0.0245 + s * 0.0042, -s * (P2 + w), 0.0106, 0.0048) for w in (0, 0.95, -0.95)], f, 'blatt')
    y = k.lang * 0.32
    stiele, blaetter = feder.kranz(0.06)
    feder.gravieren(b, [(p + [0, y], w) for p, w in stiele], k)
    feder.gravieren(b, [(p + [0, y], w) for p, w in blaetter], k, 'blatt', ab=0.0001)
    feder.gravieren(b, [(p + [0, y + 0.002], w) for p, w in feder.schreibe('M', hoch=0.061, schraeg=0.2, haar=0.125, dick=0.31)], k, ab=0.0002)


# ---------- Die Tischglocke ----------
MANTEL = [(0.0254, 0), (0.0266, 0.0006), (0.0268, 0.0022), (0.0246, 0.0062), (0.0213, 0.0116), (0.0188, 0.0182), (0.0171, 0.025), (0.0142, 0.0306), (0.0098, 0.0339), (0.0044, 0.0352)]
STIEL = [(0.005, 0.0338), (0.0046, 0.0354), (0.0058, 0.0373), (0.0062, 0.0391), (0.0057, 0.0409), (0.0041, 0.0424), (0.0036, 0.0444), (0.0043, 0.048), (0.0053, 0.0525), (0.0056, 0.056), (0.0049, 0.0601), (0.0036, 0.0628), (0.0044, 0.0643), (0.0053, 0.0664), (0.0044, 0.0686), (0.0022, 0.06985), (0, 0.07)]


@S.modell(kachel=160, aus=0.003)
def glocke(b):
    """Eine kleine Tischglocke aus Messing, 0.07 hoch: für den Moment, in dem ein Teller verkauft ist."""
    seg = 24
    b.dreh([Wechsel('messing', rau=0.3, alt=0.6, wichtig=0.4), Grob(2), (0, 0.031), (0.0138, 0.0265), (0.0222, 0.0062), Grob(1), (0.0254, 0, 's')], seg)
    aussen = rundung(MANTEL, 9)
    for _ in b.an_orten(VIERTEL):
        b.mit('messing', rau=0.085, alt=0.25, mal=4)
        gedreht(b, aussen, seg // 4, TAU / 4, quer=0.5)
    b.mit('messing', rau=0.085, alt=0.25)
    b.aus, sonst = 0.0025, b.aus      # für sich gebacken, wie der Knauf der Haube
    gedreht(b, rundung(STIEL, 17), 10, quer=0.6, wichtig=0.8)
    b.aus = sonst
    b.dreh([Wechsel('messing', rau=0.25, alt=0.8, wichtig=0.4), Grob(2), (0, 0.0005), (0.0042, 0.004), (0.0018, 0.0095), (0.0012, 0.029)], 8)
    if b.hoch:      # drei feine Reifen, einer davon doppelt
        for y, d in ((0.0047, 0.0009), (0.0128, 0.0007), (0.0149, 0.0007), (0.0262, 0.0008)):
            r = float(np.interp(y, aussen[0][:, 1], aussen[0][:, 0]))
            b.dreh([(r - d * 0.3, y - d, 's'), (r + d * 0.7, y - d * 0.55, 'g'), (r + d, y, 'g'), (r + d * 0.7, y + d * 0.55, 'g'), (r - d * 0.3, y + d, 's')], seg)


# ---------- Die Pfeffermühle ----------
MUEHLE = [(0.06, 0), (0.0655, 0.013), (0.048, 0.044), (0.058, 0.074), (0.042, 0.104), (0.06, 0.185), (0.0635, 0.245), (0.054, 0.335), (0.033, 0.455), (0.027, 0.5), (0.044, 0.524), (0.029, 0.55), (0.043, 0.64), (0.0455, 0.76), (0.042, 0.88),
          (0.029, 0.975), (0.046, 1.001), (0.027, 1.03), (0.05, 1.086), (0.027, 1.142), (0.044, 1.16), (0.03, 1.184), (0.057, 1.238), (0.064, 1.285), (0.043, 1.362), (0.03, 1.394)]


def vieleck(w, ecken):
    """So viel näher bei der Achse liegt ein Vieleck an der Stelle w als der Kreis um seine Ecken."""
    k = math.pi / ecken
    return math.cos(k) / np.cos(np.mod(w, 2 * k) - k)


def gedrechselt(b, punkte, ecken, wuelste, baender, gewunden=None, seg=144):
    """Das Feine an einem gedrechselten Körper, nur im Relief. wuelste: (Höhe, halbe Breite, wie weit er vorsteht), baender: (ab dieser Höhe, Werkstoff).
    gewunden: (von, bis, Zahl der Stränge, Tiefe, Steigung je Umdrehung) macht aus einem Stück eine gedrehte Säule."""
    r, y = profil(punkte, 0.0008)[0].T
    glatt = r
    for h, breit, vor in wuelste:
        r = r + vor * np.sqrt(np.maximum(0, 1 - ((y - h) / breit) ** 2))
    w = np.linspace(0, TAU, seg + 1)[:, None]
    R = np.repeat(r[None], seg + 1, 0)
    if gewunden:
        von, bis, zahl, tief, steig = gewunden
        rein = np.clip(np.minimum(y - von, bis - y) / 0.035, 0, 1)
        R = R - tief * np.sqrt(np.maximum(0, 1 - (1 - rein) ** 2)) * (1 - np.abs(np.cos(zahl / 2 * (w - TAU * y / steig))) ** 0.75)
    P = np.stack([R * np.cos(w), 0 * w + y, -R * np.sin(w)], -1)
    ganz = np.concatenate([P[-2:-1], P, P[1:2]])
    N = einheit(np.cross(ganz[2:] - ganz[:-2], np.gradient(P, axis=1)))
    P[..., [0, 2]] *= vieleck(w, ecken)[..., None]      # die Normalen sind rund, die Orte liegen auf den Flächen des Spielmodells: So bleibt eine Kante waagrecht
    grenzen = [int(np.searchsorted(y, h)) for h, _ in baender] + [len(y) - 1]
    for (_, stoff), a, e in zip(baender, grenzen[:-1], grenzen[1:]):
        mit(b, stoff)
        b._dazu(Flicken(P[:, a:e + 1], N[:, a:e + 1], zu_u=True))
    return lambda h: np.interp(h, y, glatt)      # so dick ist er auf der Höhe h


@S.modell(kachel=448, aus=0.006)
def muehle(b):
    """Die Pfeffermühle: 1.60 hoch, unten 0.13 dick, gedrechseltes dunkles Holz mit einer gewundenen Säule, darauf eine Messingkrone mit rotem Samt und die Kurbel (nach +x bis 0.13).
    Dreht man die ganze Mühle um ihre Achse, sieht es aus, als liefe die Kurbel."""
    holz, m = ('holz', dict(farbe=0x3f1e11, maser='y', rau=0.17, relief=0.0, mal=2)), ('messing', dict(rau=0.12, alt=0.35))
    mit(b, holz)
    b.dreh([(0, 0), (0.06, 0)], 12, nur='spiel', wichtig=0.3)
    for _ in b.an_orten(HAELFTEN):
        if not b.hoch:
            gedreht(b, rundung(MUEHLE, 34), 6, math.pi)
    if b.hoch:
        b.dreh([(0, 0), (0.0603, 0)], 48, nur='hoch')
        schwarz = ('farbe', dict(farbe=0x120805, rau=0.4))
        dick = gedrechselt(b, MUEHLE, 12, [(0.031, 0.004, 0.0035), (0.052, 0.003, 0.002), (0.0925, 0.003, 0.002), (0.11, 0.005, 0.0042), (0.121, 0.003, 0.002), (0.466, 0.003, 0.002), (0.478, 0.006, 0.0045), (0.563, 0.0055, 0.0045), (0.5745, 0.003, 0.002),
                                   (0.9515, 0.003, 0.002), (0.963, 0.0055, 0.0045), (1.0395, 0.0045, 0.0035), (1.131, 0.0045, 0.0035), (1.1945, 0.0055, 0.0045), (1.206, 0.003, 0.002), (1.381, 0.0045, 0.0035)],
                        [(0, m), (0.027, holz), (0.106, m), (0.1145, holz)] + [q for y in (0.206, 0.216, 0.226) for q in ((y - 0.0018, schwarz), (y + 0.0018, holz))] + [(0.4725, m), (0.4835, holz), (0.5095, m), (0.5385, holz), (0.9865, m), (1.0155, holz)]
                        + [(1.0645, schwarz), (1.068, holz), (1.0735, schwarz), (1.077, holz), (1.1465, m), (1.1735, holz), (1.26, schwarz), (1.2635, holz), (1.27, schwarz), (1.2735, holz)], (0.582, 0.944, 6, 0.0062, 0.52))
        mit(b, m)
        for i in range(6):      # in jeder Furche der Säule liegt ein Messingdraht
            y = np.linspace(0.596, 0.93, 70)
            w, r = TAU * y / 0.52 + (i + 0.5) / 6 * TAU, dick(y) - 0.0052
            r = r * vieleck(w, 12)
            b.rohr(np.stack([r * np.cos(w), y, -r * np.sin(w)], 1), 0.0029, 10, nur='hoch')
    # Die Krone: ein Reif, acht Zacken, innen roter Samt
    mit(b, GOLD)
    zacken = lambda u: 1.4245 + 0.0305 * (1 - np.abs(((u * 4) % 1) * 2 - 1)) ** 1.25
    reif = lambda u, r, y: np.stack([r * np.cos(u * math.pi), y, -r * np.sin(u * math.pi)], -1)      # u: eine halbe Runde
    weit = lambda y: 0.0345 + 0.0095 * np.clip((y - 1.392) / 0.063, 0, 1) ** 1.3
    hinauf = lambda u, v: np.where(v < 0.5, 1.392 + 0.052 * v, 1.418 + (zacken(u) - 1.418) * (v * 2 - 1))
    for _ in b.an_orten(HAELFTEN):
        b.flaeche(lambda u, v: reif(u, weit(hinauf(u, v)), hinauf(u, v)), 8, [0, 0.5, 1], fein=(64, 24), wichtig=1.6, aus=0.0025)
        b.flaeche(lambda u, v: reif(u, weit(zacken(u) + (1.402 - zacken(u)) * v) - 0.0016 * np.minimum(1, v * 8), zacken(u) + (1.402 - zacken(u)) * v), 8, 1, fein=(64, 12), wichtig=0.8, aus=0.0025)
    b.dreh([(0.028, 1.392, 's'), (0.0345, 1.392, 's')], 16, wichtig=0.4, aus=0.0025)      # Boden des Reifs: Die Krone sitzt über Augenhöhe, man schaut leicht von unten hinein
    b.mit('tuch', farbe=0x7a1220, faden=420)
    b.dreh([(0.0345, 1.406, 's'), (0.0275, 1.4245), (0, 1.434)], 12, wichtig=1.2, aus=0.0025)
    if b.hoch:
        b.aus, sonst = 0.0025, b.aus
        mit(b, GOLD)
        for i in range(8):
            with b.lage():
                b.drehY((i + 0.5) / 8 * TAU).schieb(0.0437, 1.4555, 0)
                b.kugel(0.0044, 14, 8, nur='hoch')
        for y in (1.3945, 1.4165):
            b.dreh([(0.0335, y - 0.0022, 's'), (0.0378, y, 'g'), (0.0335, y + 0.0022, 's')], 96, nur='hoch')
        for i in range(16):
            with b.lage():
                b.drehY(i / 16 * TAU).schieb(0.0362, 1.4055, 0).mass(0.5, 1, 1)
                b.mit('keramik', farbe=(0x9c1020, 0x1f5138)[i % 2], rau=0.08)
                b.kugel(0.0048, 16, 10, nur='hoch')
        b.aus = sonst
    # Die Kurbel
    mit(b, MESSING)
    b.rohr([(0, 1.425, 0), (0, 1.505, 0)], 0.0068, 6, zu='keins')
    with b.bei(0, 1.5065, 0):
        b.kugel(0.0135, 8, 3, von=-0.3)
    b.rohr([(0, 1.503, 0), (0.04, 1.511, 0), (0.08, 1.506, 0), (0.108, 1.498, 0)], [0.0055, 0.0062, 0.0055, 0.0052], 6, breit=1.5, zu='keins')
    with b.bei(0.114, 0, 0):
        mit(b, MESSING)      # am Ende des Arms ein Auge, darin dreht der Griff
        b.dreh([(0, 1.4904), (0.0112, 1.4932), (0.0122, 1.499), (0.0092, 1.5035, 's'), (0.0066, 1.5035)], 8, wichtig=0.9)
        mit(b, holz)
        b.dreh([(0.0062, 1.5025, 's'), (0.0082, 1.504), (0.0105, 1.514), (0.0165, 1.55), (0.0155, 1.578), (0.009, 1.595), (0, 1.6)], 8)


# ---------- Der Luxuswagen ----------
@S.modell(kachel=640, aus=0.005, offen=0.01, dicht=True)
def wagen(b):
    """Der Luxuswagen: ein Servierwagen wie im Grandhotel, 0.90 × 0.46. Die obere Platte liegt bei y = 0.80, die untere bei 0.30, der geschwungene Griff rechts reicht bis x = 0.52. Vorne hängt das Schild «Haute Cuisine»."""
    m = ('messing', dict(rau=0.13, alt=0.3))
    kante, unten = Wechsel('messing', rau=0.12, alt=0.2, wichtig=0.9, art='wand'), Wechsel('holz', farbe=0x3f1e11, rau=0.4, wichtig=0.15)
    schwarz = Wechsel('gummi')
    for y0, y1, u, w, furnier in ((0.776, 0.8, Rechteck(0.45, 0.23, 0.035, 3), 1.0, dict(blatt=1.0)), (0.286, 0.3, Rechteck(0.43, 0.21, 0.03, 2), 0.55, dict(blatt=0.0, bogen=0.1))):
        b.zug([unten, ('zu', y0), (0, y0, 's'), kante, (0, y1 - 0.0025, 'g'), (-0.007, y1, 's'), Wechsel('furnier', rau=0.13, wichtig=w, art='flach', **furnier), ('zu', y1)], u)
    if b.hoch:      # eingelegt: ein Messingfaden, in der Mitte der Kranz. Beides liegt bündig im Lack, ohne Relief: Sonst sieht man seine Ränder als Flecken in der Spiegelung daneben
        mit(b, m)
        for d, w in ((0.03, 0.0038), (0.0375, 0.0016)):
            b.zug([(-d, 0.80006, 's'), (-d - w, 0.80006, 's')], Rechteck(0.45, 0.23, 0.035, 8), nur='hoch')
        with b.lage():
            b.schieb(0, 0.80002, 0).drehX(-P2)
            stiele, blaetter = feder.kranz(0.085)
            feder.gravieren(b, stiele + blaetter + feder.schreibe('M', hoch=0.086, schraeg=0.2, haar=0.08, dick=0.29), kipp=0.0)
    # Geländer hinten und an den Seiten, vorne offen
    mit(b, m)
    x, z, y = 0.4385, 0.2185, 0.8108
    b.rohr([(-x, y, 0.212), (-x, y, 0.024 - z), (-x + 0.008, y, 0.008 - z), (-x + 0.024, y, -z), (x - 0.024, y, -z), (x - 0.008, y, 0.008 - z), (x, y, 0.024 - z), (x, y, 0.212)], 0.0036, 5, zu='keins', wichtig=0.8)
    for _ in b.an_orten([ort(s * x, y, 0.214) for s in (-1, 1)]):
        b.kugel(0.0072, 6, 3, wichtig=0.8)
    for _ in b.an_orten([ort(s * x, 0, q) for s in (-1, 1) for q in (0.205, 0.01)] + [ort(q, 0, -z) for q in (-0.41, -0.205, 0, 0.205, 0.41)]):
        b.dreh([(0.0042, 0.8, 's'), (0.0028, y, 's')], 4, nur='spiel', wichtig=0.7)
        b.dreh([(0.0062, 0.8, 's'), (0.0058, 0.8015, 'g'), (0.0028, 0.803, 'g'), (0.004, 0.8055, 'g'), (0.0026, 0.808, 'g'), (0.0026, y, 's')], 24, nur='hoch')
    # Beine und Rollen: Auf der Kachel liegt je eines
    ecken = ((1, 1), (-1, 1), (-1, -1), (1, -1))
    for _ in b.an_orten([ort(sx * 0.405, 0, sz * 0.185) for sx, sz in ecken]):
        mit(b, m)
        b.dreh([Wechsel(wichtig=0.3), (0, 0.066), (0.0148, 0.066, 's'), Wechsel(wichtig=1.0), (0.0148, 0.078), (0.0092, 0.089), (0.0092, 0.752), (0.0155, 0.776, 's')], 6, wichtig=0.7)
        if b.hoch:
            for r, h, d in ((0.0092, 0.278, 0.0042), (0.0092, 0.3045, 0.0042), (0.0092, 0.106, 0.0026), (0.0092, 0.738, 0.0026), (0.0092, 0.7455, 0.0036)):
                b.dreh([(r - 0.001, h - d, 's'), (r + d * 0.8, h - d * 0.5, 'g'), (r + d, h, 'g'), (r + d * 0.8, h + d * 0.5, 'g'), (r - 0.001, h + d, 's')], 6)
    for _ in b.an_orten([ort(sx * 0.405, 0, sz * 0.185, w) for (sx, sz), w in zip(ecken, (0.9, -0.35, 0.5, 0.2))]):
        mit(b, m)
        b.rohr([(-0.0138, 0.026, 0.005), (-0.0128, 0.0665, 0), (0.0128, 0.0665, 0), (0.0138, 0.026, 0.005)], 0.0042, 4, breit=1.5, eckig=True, wichtig=0.8)
        b.schieb(0, 0.031, 0.006).drehZ(P2)
        b.dreh([(0, -0.0092), (0.031, -0.0075, 's'), (0.031, 0.0075, 's'), (0, 0.0092)], 12, nur='spiel', wichtig=1.0)
        b.dreh([(0, -0.0105), (0.0045, -0.0105, 's'), (0.0045, -0.009, 's'), (0.0165, -0.0075, 's'), schwarz, (0.0165, -0.0085, 's'), (0.0275, -0.0085, 'g'), (0.031, -0.005, 'g'), (0.031, 0.005, 'g'), (0.0275, 0.0085, 'g'), (0.0165, 0.0085, 's'),
                Wechsel(m[0], **m[1]), (0.0165, 0.0075, 's'), (0.0045, 0.009, 's'), (0.0045, 0.0105, 's'), (0, 0.0105)], 48, nur='hoch')
    # Der Griff: wächst rechts aus der Platte, schwingt hinaus und wieder hinauf, dazwischen Nussholz
    mit(b, m)
    arm = lambda s: [(0.4515, 0.788, s * 0.15), (0.4645, 0.7895, s * 0.15), (0.484, 0.804, s * 0.15), (0.491, 0.832, s * 0.15), (0.492, 0.862, s * 0.149), (0.502, 0.887, s * 0.142), (0.509, 0.895, s * 0.12)]
    b.rohr(arm(-1) + arm(1)[::-1], 0.0085, 6, zu='keins', wichtig=0.7)
    for _ in b.an_orten([ort(0.4497, 0.788, s * 0.15) for s in (-1, 1)]):      # eine Rosette deckt die Fuge
        b.drehZ(-P2).dreh([(0.0122, 0, 's'), (0.0122, 0.0024), (0.0096, 0.0046, 's'), (0.0074, 0.0046, 's')], 10, wichtig=0.8)
    with b.lage():
        b.schieb(0.509, 0.895, 0).drehX(P2)
        b.mit('holz', farbe=0x3f1e11, maser='z', rau=0.2, relief=0.2)
        b.dreh([(0.0085, -0.094, 's'), (0.0135, -0.086), (0.0158, 0), (0.0135, 0.086), (0.0085, 0.094, 's')], 8, wichtig=0.9)
        mit(b, m)
        for s in (-1, 1):
            b.dreh([(0.011, s * 0.09 - 0.0045, 's'), (0.0142, s * 0.09 - 0.0035, 'g'), (0.0146, s * 0.09, 'g'), (0.0142, s * 0.09 + 0.0035, 'g'), (0.011, s * 0.09 + 0.0045, 's')], 32, nur='hoch')
    # Das Schild: gewölbtes Email in einem Messingrahmen, die Schrift aus Gold
    with vorne(b, 0.709, 0.2105, 0):
        u = Rechteck(0.245, 0.0545, 0.03, 3)
        mit(b, GOLD)
        rand = -0.008 if b.hoch else -0.0085      # das Email reicht ein wenig unter den Rahmen des Spielmodells: Sonst bekommt es an den Ecken goldene Zähne
        b.zug([Wechsel(wichtig=0.2), ('zu', 0), (0, 0, 's'), Wechsel(wichtig=0.9), (-0.0012, 0.0078, 's'), (rand, 0.0055, 's'), Wechsel('email', farbe=0x123f2b, rau=0.07, abrieb=0.0, wichtig=2.1, art='flach'), ('zu', 0.0098)], u)
    mit(b, m)
    for _ in b.an_orten([ort(s * 0.17, 0, 0.2145) for s in (-1, 1)]):
        b.rohr([(0, 0.761, 0), (0, 0.778, 0)], 0.0035, 4, zu='keins', wichtig=0.5)
    if b.hoch:
        with b.bei(0, 0.709, 0.2105):
            b.mit('farbe', farbe=0xf4cf6c, rau=0.24, metall=0.45)      # nur halb Metall: So bleibt sie auch lesbar, wenn sich gerade nichts Helles darin spiegelt
            wort = feder.schreibe('Haute Cuisine', breit=0.34, hoch=0.076, haar=0.065, dick=0.2)
            gewoelbt = lambda x, y: tuple(np.stack(q, -1) for q in ((x, y, 0.0055 + 0.0043 * np.clip(np.minimum((0.2365 - np.abs(x)) / 0.2365 * 1.0, (0.046 - np.abs(y)) / 0.046), 0, 1)), (0 * x, 0 * x, 0 * x + 1), (0 * x + 1, 0 * x, 0 * x), (0 * x, 0 * x + 1, 0 * x)))
            feder.auftragen(b, wort, gewoelbt, hoch=0.0011)
            t = np.linspace(0, 1, 14)
            for s in (-1, 1):      # links und rechts ein Zierstrich mit Raute
                feder.auftragen(b, [(np.stack([s * (0.186 + 0.032 * t), 0 * t], 1), 0.0024 * np.sin(np.pi * t) ** 0.6 + 0.0004), (np.stack([0 * t + s * 0.202, 0.0065 * (2 * t - 1)], 1), 0.0068 * (1 - np.abs(2 * t - 1)) + 0.0002)], gewoelbt, hoch=0.0011, rund=False)


# ---------- Die Hummerkiste ----------
def spaene(b, n, wo, rand, breit=(0.0032, 0.005), lang=(0.05, 0.12), same=7):
    """Holzwolle: n gelockte Späne, jeder ein schmales Band. wo(zufall) → Mitte, Normale. rand: (kleinste, grösste Ecke), dort liegen sie an. Nur im Relief."""
    if not b.hoch:
        return
    z = np.random.default_rng(same)
    toene = (0xf0d9a4, 0xe2c284, 0xd1a861, 0xf7e6bd, 0xb98a48)
    for i in range(n):
        m, no = wo(z)
        l, w0, kr = z.uniform(*lang), z.uniform(0, TAU), z.uniform(-1, 1) * 55
        s = np.linspace(-0.5, 0.5, 26)
        w = w0 + kr * s * l + z.uniform(0.5, 1.6) * np.sin(s * z.uniform(6, 13) + z.uniform(0, 6))
        a = einheit(np.cross(no, [0.3, 0.2, 1.0]))
        c = np.cross(no, a)
        weg = np.cumsum(np.cos(w)[:, None] * a + np.sin(w)[:, None] * c, 0) * l / 26
        weg = weg - weg.mean(0) + m + no * (0.0035 * np.sin(s * z.uniform(5, 16) + z.uniform(0, 6)) + z.uniform(-0.002, 0.004))[:, None]
        weg = np.clip(weg, *rand) + z.normal(0, 0.0003, weg.shape)
        d = einheit(np.gradient(weg, axis=0))
        kipp = z.uniform(-0.9, 0.9) + 0.9 * np.sin(s * z.uniform(3, 9) + z.uniform(0, 6))
        nn = einheit(np.cross(np.cross(d, no), d))
        q = np.cross(d, nn)
        quer, hoch = q * np.cos(kipp)[:, None] + nn * np.sin(kipp)[:, None], nn * np.cos(kipp)[:, None] - q * np.sin(kipp)[:, None]
        b.mit('farbe', farbe=toene[z.integers(len(toene))], rau=0.62)
        e = np.linspace(-1, 1, 4)[None, :, None] * z.uniform(*breit) / 2
        P = weg[:, None] + quer[:, None] * e
        b._dazu(Flicken(P, np.repeat(hoch[:, None], 4, 1) + quer[:, None] * e * 60))
        b._dazu(Flicken(P - hoch[:, None] * 0.0004, -np.repeat(hoch[:, None], 4, 1)))


@S.modell(kachel=480, aus=0.008, ao=0.05, offen=0.03)
def kiste(b):
    """Eine zu kleine Kiste für einen lebenden Hummer, 0.42 × 0.30 × 0.17. Die Holzwolle liegt in der Mitte bei y = 0.11, darauf sitzt er. Der Pfeil «OBEN» zeigt nach unten."""
    fichte = (0xc99f68, 0xbd8f56, 0xd3ad78, 0xb58750)

    def brett(ton, maser, lang, y0, y1, dick, innen, w, dx=0.0, dreh=0.0):
        """Ein Brett, schaut nach +z, die Rückseite liegt bei z = 0. innen: Auch die Rückseite sieht man."""
        b.mit('holz', farbe=fichte[ton % 4], maser=maser, rau=0.7, aeste=0.55, relief=0.35)
        with b.lage():
            b.schieb(dx, (y0 + y1) / 2, 0).drehZ(dreh).drehX(P2)
            b.zug(([Wechsel(wichtig=0.5), ('zu', 0)] if innen else []) + [(0, 0, 's'), Wechsel(wichtig=0.4), (0, dick, 's', 0.0018), Wechsel(wichtig=w), ('zu', dick)], Rechteck(lang / 2, (y1 - y0) / 2))
    # von Hand genagelt: Keines sitzt ganz gerade. Beschriftet sind nur die zwei oberen vorne, die übrigen vier langen sind dasselbe Brett, und beide Seiten sind gleich
    reihen = ((0.0, 0.0515), (0.0592, 0.1107), (0.1185, 0.17))
    hinten = ort(w=math.pi)
    for _ in b.an_orten([hinten @ ort(0.0004, 0.1185, 0.1375), hinten @ ort(-0.0004, 0.0592, 0.1375), hinten @ ort(0, 0, 0.1375), ort(0, 0, 0.1375)]):      # gebacken wird das oberste hinten: Nur dort sieht man auch die Innenseite
        brett(0, 'x', 0.42, *reihen[0], 0.0125, True, 0.9)
    for i, lang, dx, w in ((1, 0.4194, 0.0002, 0.004), (2, 0.42, -0.0004, -0.005)):      # die Enden schliessen mit den Seiten ab: Was vorsteht, zeigt seine verdeckte, schwarze Innenseite
        with b.bei(0, 0, 0.1375):
            brett(i, 'x', lang, *reihen[i], 0.0125, i == 2, 1.7, dx, w)
    for _ in b.an_orten([ort(w=s * P2) @ ort(z=0.1975) for s in (1, -1)]):
        for i, (y0, y1) in enumerate(reihen):
            brett(i + 2, 'z', 0.275, y0 + 0.001 * (i > 0), y1 - 0.0015 * (i > 1), 0.0125, i == 2, 1.4)
    b.mit('holz', farbe=0xa5794a, maser='x', rau=0.8, relief=0.35)
    b.kasten(-0.2, 0.0003, -0.14, 0.2, 0.012, 0.14, 0, ohne='o', wichtig=0.15)
    # Holzwolle: ein Kissen, am Rand höher, auch hinter den Fugen
    huegel = lambda x, z: 0.110 + 0.022 * np.clip(np.maximum(np.abs(x) / 0.1965, np.abs(z) / 0.1375) - 0.62, 0, 1) ** 1.2 / 0.31 ** 1.2 + 0.004 * np.sin(x * 31 + 1) * np.sin(z * 37 + 2) * (np.abs(x) > 0.08)
    b.mit('farbe', farbe=0x70491f, rau=0.9)
    b.flaeche(lambda u, v: np.stack([(u - 0.5) * 0.3955, huegel((u - 0.5) * 0.3955, (0.5 - v) * 0.276) - (0.006 if b.hoch else 0), (0.5 - v) * 0.276], -1), 6, 4, fein=(40, 30), eben=((1, 0, 0), (0, 0, 1)), wichtig=0.76)      # so ein Gewirr kostet am meisten Platz und braucht am wenigsten Schärfe
    for s in (1, -1):
        for lang, tief, dreh in ((0.395, 0.1376, 0), (0.275, 0.1976, P2)):
            with b.lage():
                b.drehY(dreh + (0 if s > 0 else math.pi)).schieb(0, 0, tief - 0.0012)
                b.flaeche(lambda u, v: np.stack([(u - 0.5) * lang, 0.012 + v * 0.121, 0 * u], -1), 1, 1, fein=(2, 2), eben=((1, 0, 0), (0, 1, 0)), wichtig=0.3)
                spaene(b, 100 if lang > 0.3 else 68, lambda z: (np.array([z.uniform(-0.47, 0.47) * lang, z.uniform(0.02, 0.126), -0.0035]), np.array([0, 0, 1.0])), ((-lang / 2 + 0.004, 0.014, -0.02), (lang / 2 - 0.004, 0.131, 0.0)), same=11 + int(lang * 100) + s)

    def oben(z):
        x, q = z.uniform(-0.185, 0.185), z.uniform(-0.127, 0.127)
        e = 0.002
        n = einheit(np.array([huegel(x - e, q) - huegel(x + e, q), 2 * e, huegel(x, q - e) - huegel(x, q + e)]))
        return np.array([x, huegel(x, q) - 0.002, q]), n
    spaene(b, 400, oben, ((-0.1935, 0.09, -0.1345), (0.1935, 0.146, 0.1345)), breit=(0.005, 0.0075), lang=(0.06, 0.13), same=3)
    # Eiswürfel, halb versunken
    for i, (x, y, z, g, wy, wx, wz) in enumerate(((-0.158, 0.124, 0.094, 0.034, 0.5, 0.35, 0.2), (-0.116, 0.119, 0.108, 0.028, 1.1, -0.2, 0.5), (0.163, 0.125, -0.092, 0.035, 0.2, 0.4, -0.3), (0.165, 0.121, 0.072, 0.03, 0.8, 0.1, 0.45), (-0.166, 0.121, -0.1, 0.029, 0.3, -0.45, 0.1))):
        with b.lage():
            b.schieb(x, y, z).drehY(wy).drehX(wx).drehZ(wz)
            b.mit('eis', farbe=0xb4d8ea)
            b.zug([('zu', -g / 2), (0, -g / 2, 's', 0.004), (0, g / 2, 's', 0.004), ('zu', g / 2)], Rechteck(g / 2, g / 2, g * 0.2, 1), wichtig=0.75)
    # Aufgestempelt
    if b.hoch:
        for s, x, y in [(s, sx * 0.199, (y0 + y1) / 2 + d) for s in (0, 1) for sx in (-1, 1) for y0, y1 in reihen for d in (-0.013, 0.013)]:
            with b.lage():
                b.drehY(s * math.pi).schieb(x, y, 0.15)
                b.drehX(P2)
                b.mit('gusseisen', rau=0.5, blank=0.3)
                b.dreh([(0, 0.0006), (0.0028, 0.0006, 's'), (0.0032, -0.001)], 16, nur='hoch')
        rot = ('stempel', dict(farbe=0x8a1712, grund=0xc99f68, deckt=0.85))
        for wort, x in (('HUMMER', -0.0965), ('LEBEND', 0.0985)):
            with b.bei(x, 0.085, 0.1501):
                mit(b, rot)
                schrift(b, wort, 0.031, 0.0003, fett=0.022, sperr=1.1, breit=0.166)
        with b.bei(0.0015, 0.085, 0.1501):
            b.mit('stempel', farbe=0x8a1712, grund=0xc99f68, deckt=1.2)
            b.drehX(P2).dreh([(0.0048, 0, 's'), (0.0048, 0.0003, 's'), (0, 0.0003)], 24, nur='hoch')
        for wort, y in (('BITTE NICHT', 0.1525), ('STREICHELN', 0.1335)):
            with b.bei(-0.105, y, 0.1501):
                mit(b, rot)
                schrift(b, wort, 0.0142, 0.0003, fett=0.02, sperr=1.12)
        for s in (-1, 1):      # der Pfeil an beiden Seiten
            with b.lage():
                b.drehY(s * P2)
                b.mit('stempel', farbe=0x231d1a, grund=0xc99f68, deckt=0.85)
                with b.bei(0, 0.1435, 0.2101):
                    schrift(b, 'OBEN', 0.0335, 0.0003, fett=0.02, sperr=1.12)
                with b.lage():
                    b.schieb(0, 0.0545, 0.2101).drehX(P2)
                    b.zug([('zu', 0), (0, 0, 's'), (0, 0.0003, 's'), ('zu', 0.0003)], Vieleck([(0.012, -0.05), (-0.012, -0.05), (-0.012, 0.01), (0.012, 0.01)]), nur='hoch')
                    b.zug([('zu', 0), (0, 0, 's'), (0, 0.0003, 's'), ('zu', 0.0003)], Vieleck([(0.036, 0.01), (-0.036, 0.01), (0, 0.046)]), nur='hoch')
    # Der Lieferschein, unten abgerissen
    b.aus, sonst = 0.003, b.aus
    riss = lambda u: 0.0065 * np.interp(u, np.linspace(0, 1, 9), [0.2, 1.0, 0.35, 0.8, 0.1, 0.75, 0.45, 1.2, 0.5])
    with b.lage():
        b.schieb(0.118, 0.1342, 0.1512).drehZ(-0.09)
        b.mit('papier', farbe=0xf6efdf)
        zettel = lambda u, v, z=0.0008: np.stack([(u - 0.5) * 0.098, 0.031 - (0.0595 - riss(u)) * v, z + 0.005 * (np.abs(u - 0.5) * 2) ** 3 * v + 0.004 * v ** 4], -1)
        b.flaeche(zettel, np.linspace(0, 1, 9), 2, fein=(64, 24), eben=((1, 0, 0), (0, 1, 0)), wende=True, wichtig=2.0)
        b.mit('papier', farbe=0xdcd3be)
        b.gruppe = 1      # die Rückseite. Als eigene Gruppe beschattet das Brett sie nicht: Man sieht von ihr nur den Rand, der absteht, und dort kommt Licht hin
        b.flaeche(lambda u, v: zettel(u, v, 0.0006), np.linspace(0, 1, 9), 2, fein=(64, 24), eben=((-1, 0, 0), (0, 1, 0)), wichtig=0.25, aus=0.0013)
        b.gruppe = 0
        if b.hoch:
            b.mit('farbe', farbe=0x2a2422, rau=0.7)
            with b.bei(0, 0.0235, 0.0011):
                schrift(b, 'LIEFERSCHEIN', 0.0068, 0.0001, fett=0.02, breit=0.084)
            for y, l in ((0.0145, 0.8), (0.0085, 0.62), (0.0025, 0.74), (-0.0035, 0.5)):
                b.kasten(-0.043, y - 0.0007, 0.0006, -0.043 + 0.084 * l * 0.7, y + 0.0007, 0.0014, 0, nur='hoch')
            b.mit('stempel', farbe=0x8a1712, grund=0xf6efdf, deckt=0.9)
            with b.lage():
                b.schieb(0.0135, -0.0088, 0.0032).drehZ(0.22)
                schrift(b, 'EILT', 0.0155, 0.0001, fett=0.03)
    b.aus = sonst


# ---------- Der Trüffelhobel ----------
@S.modell(kachel=288, aus=0.004, dicht=True)
def hobel(b):
    """Der Trüffelhobel, 0.24 lang, liegt flach: poliertes Blatt (x von −0.12 bis 0.036) mit schrägem Messer über dem Schlitz (Schneide bei x = −0.066, y = 0.018), Stellschraube aus Messing, der Griff aus dunklem Holz zeigt nach +x."""
    m, ton = ('messing', dict(rau=0.13, alt=0.35)), 0xe9e8e6
    # Das Blatt: vorne rund, zum Griff hin schmaler, der Rand ist umgebogen
    umriss = Vieleck([(0.036, -0.0125), (0.012, -0.0405), (-0.12, -0.0425), (-0.12, 0.0425), (0.012, 0.0405), (0.036, 0.0125)], (0.004, 0.022, 0.031, 0.031, 0.022, 0.004), 4)
    b.zug([Wechsel('stahl', rau=0.34, wichtig=0.5), ('zu', 0.0105), (0, 0.0105, 's'), Wechsel('silber', rau=0.13, alt=0.3, farbe=ton, wichtig=0.8), (0.0002, 0.0147, 'g'), (-0.0028, 0.0147, 's'), (-0.0038, 0.0128)], umriss, fase=0.0004)
    b.mit('silber', rau=0.17, alt=0.1, putz=0.0, farbe=ton)
    eben(b, umriss, 0.0128, 0.0038, (1.6, 1.6), wichtig=1.3)
    b.rohr([(-0.104, 0.0054, -0.027), (-0.104, 0.0054, 0.027)], 0.0054, 6, wichtig=0.4)      # vorne steht es auf einem Steg
    # Das Messer: vorne hochgestellt, hinten verschraubt. Es wird für sich gebacken (eigenes «aus»), sonst färbt es auf das Blatt darunter ab, und dessen Spiegelbild bekommt Beulen
    b.aus, sonst = 0.003, b.aus
    with b.lage():
        b.schieb(-0.0665, 0.0182, 0).drehZ(-0.17)
        messer = Vieleck([(0.037, -0.03), (0.0, -0.0322), (0.0, 0.0322), (0.037, 0.03)])
        b.mit('silber', rau=0.23, alt=0.1, putz=0.0, farbe=ton)
        b.zug([Wechsel(wichtig=0.3), ('zu', -0.0014), (0, -0.0014, 's'), Wechsel(wichtig=0.7), (0, 0)], messer, fase=0)
        halb = lambda x: 0.0322 - 0.0022 * x / 0.037
        teil = lambda x0, x1: Vieleck([(x1, -halb(x1)), (x0, -halb(x0)), (x0, halb(x0)), (x1, halb(x1))])
        eben(b, teil(0.0044, 0.037), 0, 0, (7.0, 4.0), wichtig=1.3)
        b.mit('silber', rau=0.14, alt=0.0, putz=0.0, farbe=ton)      # die Schneide ist geschliffen, bündig und mit eigener Richtung: als Relief wäre ihre Kante fleckig
        eben(b, teil(0.0, 0.0044), 0, 0, (0.0, 4.0), -0.24, wichtig=1.3)
        b.aus = 0.0016
        for _ in b.an_orten([ort(0.0285, 0, s * 0.0185, s * 0.4) for s in (-1, 1)]):
            mit(b, m)
            b.dreh([(0.0044, 0, 's'), (0.0037, 0.0016), (0, 0.0021)], 8, nur='spiel', wichtig=1.3)
            schraube(b, 0.0044, 0.5, kopf=m)
    b.aus = sonst
    # Die Stellschraube
    with b.bei(0.007, 0, 0):
        mit(b, m)
        fuss = 0.0036 if b.hoch else 0.0042      # im feinen Modell dünner: Sonst steht sein Rand als Kratzer auf der Platte
        b.dreh([(fuss, 0.0128, 's'), (fuss, 0.0172, 's'), (0.0098, 0.0172, 's')], 12, wichtig=0.8)
        spiegelglatt(b, halbe_ellipse(0.0098, 0.0014, 0.0286, 2), 12, [1, 1, 2], wichtig=1.2)
        raendel(b, [(0.0098, 0.0172, 's'), (0.0112, 0.0188), (0.0112, 0.0268), (0.0098, 0.0286, 's')], 0.0228, 0.0084, 24)
    # Der Griff: gedrechselt, mit Zwinge und Kappe. Auch er wird für sich gebacken
    b.aus = 0.0025
    with b.lage():
        b.schieb(0, 0.0148, 0).drehZ(-P2)
        mit(b, m)
        b.dreh([Wechsel(wichtig=0.6), (0, 0.0262), (0.0098, 0.027, 's'), Wechsel(wichtig=0.9), (0.0112, 0.029), (0.0112, 0.0435), (0.0104, 0.045, 's')], 10)
        b.mit('holz', farbe=0x3f1e11, maser='x', rau=0.2, relief=0.15)
        b.dreh([(0.0104, 0.045, 's'), (0.0106, 0.052), (0.0138, 0.072), (0.0146, 0.086), (0.0125, 0.1), (0.0115, 0.1065), (0.0122, 0.1105, 's')], 10, wichtig=1.1)
        mit(b, m)
        b.dreh([(0.0122, 0.1105, 's'), (0.0122, 0.115), (0.0088, 0.119), (0, 0.12)], 10, wichtig=0.9)
    if not b.hoch:
        return
    for r, x in ((0.0112, 0.032), (0.0112, 0.0405), (0.0122, 0.1125)):      # Rillen und Wülste
        with b.lage():
            b.schieb(x, 0.0148, 0).drehZ(-P2)
            mit(b, m)
            b.dreh([(r - 0.0004, -0.0012, 's'), (r + 0.0008, 0, 'g'), (r - 0.0004, 0.0012, 's')], 10)
    b.aus = sonst
    b.mit('farbe', farbe=0x0f0d0c, rau=0.55)      # der Schlitz, durch den die Späne fallen, auch von unten zu sehen
    b.kasten(-0.0785, 0.01042, -0.0315, -0.062, 0.01285, 0.0315, 0, ecken=0.0015, nur='hoch')


# ---------- Trüffel und Späne ----------
def verformt(b, ab, F, e=1e-4):
    """Verformt, was seit dem Teil «ab» dazugekommen ist. F: Orte → Orte. Die Normalen kommen aus kleinen Schritten zur Seite."""
    for t in b.teile[ab:]:
        a = einheit(np.cross(t.N, np.where(np.abs(t.N[..., :1]) < 0.8, [1.0, 0, 0], [0, 1.0, 0])))
        c = np.cross(t.N, a)
        t.N = einheit(np.cross(F(t.P + a * e) - F(t.P - a * e), F(t.P + c * e) - F(t.P - c * e)))
        t.P = F(t.P)


def beulen(d):
    """So viel weiter aussen liegt die Haut eines Trüffels in der Richtung d."""
    x, y, z = np.moveaxis(d, -1, 0)
    return 1 + 0.07 * np.sin(2.3 * x + 1.9 * z + 0.6) * np.cos(2.6 * y - 1.4 * x + 1.9) + 0.06 * np.sin(3.6 * z - 2.4 * y + 0.4) + 0.05 * np.sin(4.4 * x + 3.0 * y + 2.2 * z + 1.0)


def warzen(d, n=330, same=4):
    """0 in den Furchen, gegen 1 oben auf den Warzen einer Trüffelhaut: Jede Stelle gehört zur nächsten von n Mitten."""
    z = np.random.default_rng(same)
    h = 1 - 2 * (np.arange(n) + 0.5) / n
    w = np.arange(n) * math.pi * (3 - math.sqrt(5))
    m = einheit(np.stack([np.sqrt(1 - h * h) * np.cos(w), h, np.sqrt(1 - h * h) * np.sin(w)], 1) + z.normal(0, 0.035, (n, 3)))
    nah = np.arccos(np.clip(d.reshape(-1, 3) @ m.T, -1, 1))
    wer, zwei = np.argmin(nah, 1), np.partition(nah, 1, axis=1)[:, :2]
    q = np.clip((zwei[:, 1] - zwei[:, 0]) / (3.1 / math.sqrt(n)), 0, 1)
    return ((1 - (1 - q) ** 2) * z.uniform(0.6, 1.15, n)[wer]).reshape(d.shape[:-1])


@S.modell(kachel=208, aus=0.0035, ao=0.012)
def trueffel(b):
    """Ein schwarzer Trüffel, 0.05 gross: warzige Haut, angeschnitten, die helle Marmorierung schaut nach vorne, oben und rechts."""
    R, h = 0.0252, 0.62
    rand, oben = R * math.sqrt(1 - h * h), R * h
    achse = einheit(np.array([0.34, 0.66, 0.67]))      # dorthin schaut der Schnitt
    x = einheit(np.cross([0, 1.0, 0], achse))
    A = np.stack([x, achse, np.cross(x, achse)], 1)
    eben = lambda y: np.clip((y - 0.2 * R) / (oben - 0.2 * R), 0, 1)[..., None]      # gegen den Schnitt hin wölbt sich nichts mehr aus seiner Ebene

    def haut(P, fein=False):
        d, t = einheit(P), eben(P[..., 1])
        s = np.concatenate([np.ones_like(t), 1 - t, np.ones_like(t)], -1)
        return P + P * s * (beulen(d)[..., None] - 1) + (d * s * (warzen(d)[..., None] - 0.55) * 0.0013 if fein else 0)

    def schnitt(P, fein=False):
        r = np.hypot(P[..., 0], P[..., 2])[..., None]
        q = haut(np.concatenate([P[..., :1] / np.maximum(r, 1e-9) * rand, np.full_like(r, oben), P[..., 2:] / np.maximum(r, 1e-9) * rand], -1), fein)
        weit = np.hypot(q[..., 0], q[..., 2])[..., None] / rand
        return P * (1 + (weit - 1) * np.clip(r / rand, 0, 1) ** 2 * [1, 0, 1])
    # damit er auf dem Tisch liegt: die Lage kommt immer aus der glatten Form
    w = np.linspace(-math.pi / 2, math.asin(h), 60)
    probe = haut(R * np.stack([np.cos(w)[:, None] * np.cos(np.linspace(0, TAU, 90)), np.repeat(np.sin(w)[:, None], 90, 1), np.cos(w)[:, None] * np.sin(np.linspace(0, TAU, 90))], -1)) @ A.T
    weg = np.array([(probe[..., i].min() + probe[..., i].max()) / 2 for i in range(3)]) - [0, np.ptp(probe[..., 1]) / 2, 0]
    ab = len(b.teile)
    b.mit('trueffelhaut')
    ringe = [(max(0.0, R * math.cos(a)), R * math.sin(a), 'g') for a in np.linspace(-math.pi / 2, math.asin(h), 230 if b.hoch else 9)]
    b.dreh(ringe, fein=420, nur='hoch')
    b.dreh([Grob(2)] + ringe[:2] + [Grob(1), ringe[2], Wechsel(art='wand')] + ringe[3:], 18, nur='spiel')      # unten eine Kappe, oben ein Band: So sind die Warzen überall gleich fein
    verformt(b, ab, lambda P: haut(P, b.hoch) @ A.T - weg)
    ab = len(b.teile)
    b.mit('trueffelfleisch', mass=210.0)
    b.dreh([(rand, oben), (0, oben)], 18, wichtig=1.3, aus=0.0034, **(dict(fein=420, nur='hoch') if b.hoch else {}))      # eigenes «aus»: Sonst färbt das Fleisch auf den Rand der Haut ab
    verformt(b, ab, lambda P: schnitt(P, b.hoch) @ A.T - weg)


@S.modell(kachel=128, aus=0.0025, ao=0.01)
def span(b):
    """Ein Trüffelspan, 0.034 gross, leicht gewellt, unten bei y = 0. Er liegt zu Dutzenden auf Tellern: 30 Dreiecke."""
    def F(P):
        x, y, z = np.moveaxis(P, -1, 0)
        w = np.arctan2(z, x)
        s = 1 + 0.055 * np.sin(2 * w + 0.8) + 0.05 * np.sin(3 * w + 2.0) + 0.02 * np.sin(5 * w)
        return np.stack([x * s, y + 0.0013 + 0.0012 * np.sin(x * 150 + 0.7) * np.cos(z * 120 - 0.4) + 0.0007 * np.sin(z * 210 + 1.1), z * s], -1)
    ab = len(b.teile)
    b.mit('trueffelfleisch', mass=230.0)
    if b.hoch:
        haut = Wechsel('trueffelhaut', spitze=0x32251d)
        b.dreh([(0, -0.0006), (0.0156, -0.0006, 'g'), haut, (0.0166, -0.0005, 'g'), (0.0169, 0, 'g'), (0.0166, 0.0006, 'g'), (0.0156, 0.0007, 'g'), Wechsel('trueffelfleisch', mass=230.0), (0, 0.0007)], fein=120, nur='hoch')
    else:
        b.dreh([(0, -0.0006), (0.0168, 0, 's'), Grob(2), (0.0095, 0.0007), (0, 0.0007)], 10)
    verformt(b, ab, F)


# ---------- Der Flambierbrenner ----------
NEIGUNG = math.radians(115.5)      # so weit biegt das Rohr um: hinauf, hinüber und ein wenig hinunter
BOGEN = [(0.026 - 0.026 * math.cos(a), 0.229 + 0.026 * math.sin(a), 0.0) for a in np.linspace(0, NEIGUNG, 6)]
RICHTUNG = (math.sin(NEIGUNG), math.cos(NEIGUNG), 0.0)
DUESE = tuple(p + 0.032 * d for p, d in zip(BOGEN[-1], RICHTUNG))      # die Mitte der Öffnung: (0.0661, 0.2387, 0). Hier beginnt die Flamme, sie bläst nach RICHTUNG (0.903, −0.431, 0)


@S.modell(kachel=336, aus=0.004, dicht=True)
def brenner(b):
    """Der Flambierbrenner: rote Gaskartusche, Messingkopf mit Drehregler (nach −x), kupfernes Rohr. 0.26 hoch, 0.10 breit. Die Öffnung der Düse liegt bei (0.066, 0.239, 0) und bläst nach (0.90, −0.43, 0)."""
    rot, m, seg = dict(farbe=0xa30d15, rau=0.1, abrieb=0.0), ('messing', dict(rau=0.12, alt=0.4)), 16
    b.mit('lack', **rot)
    fuss = [Wechsel('stahl', rau=0.22, alt=0.4, wichtig=0.3), Grob(2), (0, 0.0035), Grob(1), (0.0305, 0, 's')]
    schulter = [(0.0336, 0.1195), (0.0295, 0.1295), (0.0215, 0.1375), (0.0182, 0.142, 's')]
    if b.hoch:
        gold, creme = Wechsel('messing', rau=0.15, alt=0.1), Wechsel('farbe', farbe=0xe9d6b2, rau=0.3)
        b.dreh(fuss + [Wechsel('stahl', rau=0.16, alt=0.4), (0.0342, 0.0005, 'g'), (0.0346, 0.0025, 'g'), (0.0342, 0.0045, 's'), Wechsel('lack', **rot), (0.0338, 0.005, 's'), (0.034, 0.0305, 'g'), gold, (0.034, 0.0322, 'g'), creme, (0.034, 0.0338, 'g'), gold, (0.034, 0.0345, 'g'), creme,
                       (0.034, 0.1045, 'g'), gold, (0.034, 0.1052, 'g'), creme, (0.034, 0.1068, 'g'), gold, (0.034, 0.1085, 'g'), Wechsel('lack', **rot)] + schulter, seg)
        b.mit('farbe', farbe=0x8a0f14, rau=0.35)
        with b.bei(0, 0.0475, 0):
            schrift(b, 'FLAMBÉ', 0.0145, 0.0002, fett=0.024, sperr=1.12, rund=0.0341, breit=0.066)
        flamme = lambda f, h: [(f * x, 0.081 + h + f * y) for x, y, *_ in bogen([(0, -1), (0.5, -0.84), (0.74, -0.4), (0.62, 0.12), (0.4, 0.42), (0.3, 0.2), (0.22, 0.62), (-0.04, 1.2), (-0.16, 0.66), (-0.44, 0.3), (-0.7, -0.1), (-0.68, -0.55), (-0.42, -0.88), (0, -1)], 52)[:-1]]
        for f, h, ton, z in ((0.0165, 0, 0xc4301a, 0.0342), (0.0105, -0.0052, 0xf0a02c, 0.0345), (0.0055, -0.0092, 0xfbe9a8, 0.0348)):
            bild(b, ton, flamme(f, h), z, 0.0003, rau=0.35)
    else:
        b.dreh(fuss + [Wechsel(wichtig=1.0), (0.0342, 0.0015, 'g'), (0.034, 0.006, 'n')] + schulter, seg)
    # Der Kopf aus Messing: Mutter, Schaft, Kuppe. Die Mutter und der Regler werden für sich gebacken, sonst färben sie auf Kartusche und Schaft daneben ab
    b.aus, sonst = 0.003, b.aus
    raendel(b, [(0.0186, 0.1395, 's'), (0.0192, 0.1408), (0.0192, 0.1512), (0.0186, 0.1525, 's')], 0.146, 0.0104, 36)      # die Mutter, damit man sie von Hand löst
    b.aus = sonst
    mit(b, m)
    b.dreh([(0.0186, 0.1525, 's'), (0.013, 0.1535, 's'), (0.0122, 0.156), (0.0122, 0.1785), (0.0142, 0.1808), (0.0142, 0.1845), (0.0078, 0.1905), (0.0068, 0.1945, 's'), Wechsel(wichtig=0.4), (0.0044, 0.1945)], 12, wichtig=0.9)
    # Der Regler zeigt nach −x
    b.aus = 0.0025
    with b.lage():
        b.schieb(-0.0105, 0.1675, 0).drehZ(P2)
        b.dreh([(0.0052, 0, 's'), (0.0052, 0.006, 's'), (0.0115, 0.006, 's')], 12, wichtig=0.9)
        b.dreh([(0.0118, 0.019, 's'), (0.0062, 0.0192, 's'), (0.0052, 0.0212), (0, 0.022)], 12, wichtig=0.9)
        raendel(b, [(0.0115, 0.006, 's'), (0.0132, 0.0078), (0.0132, 0.0172), (0.0118, 0.019, 's')], 0.0125, 0.0098, 24)
        b.mit('email', farbe=0xa30d15, rau=0.08, abrieb=0.0)
        b.dreh([(0.0048, 0.0205, 's'), (0.0042, 0.0222, 'g'), (0, 0.0228)], 32, nur='hoch')
    b.aus = sonst
    # Das Rohr aus Kupfer, vorne die Düse: Der Stahl ist in allen Farben angelaufen
    b.mit('kupfer', hammer=0, rau=0.12)
    b.rohr([(0, 0.188, 0)] + BOGEN, 0.0052, 7, zu='keins', wichtig=0.9)
    with b.lage():
        b.schieb(*BOGEN[-1]).drehZ(-NEIGUNG)
        mit(b, m)
        b.zug([(-0.0038, -0.0054, 's'), (0, -0.0044, 's'), (0, 0.0036, 's'), (-0.0024, 0.0045, 's')], Vieleck([(0.0088 * math.cos(w), -0.0088 * math.sin(w)) for w in np.arange(6) / 6 * TAU]), wichtig=0.9, fase=0.0005)      # eine Mutter, sechs ebene Seiten. Sie reicht auch an den Ecken bis unter Rohr und Düse
        stahl = ('angelassen', dict(von=BOGEN[-1], bis=DUESE))
        mit(b, stahl)
        b.dreh([(0.0066, 0.004, 's'), (0.0068, 0.0145), (0.0112, 0.0305), (0.0116, 0.032, 's'), (0.0102, 0.032, 's'), Wechsel('farbe', farbe=0x1a1310, rau=0.75, wichtig=0.5), Grob(2), (0.0062, 0.0185), (0, 0.0165)], 12, wichtig=1.1)
        if b.hoch:
            b.mit('farbe', farbe=0x120d0b, rau=0.7)
            for i in range(6):      # Luftlöcher
                with b.lage():
                    b.drehY((i + 0.5) / 6 * TAU).schieb(0.0067, 0.0098, 0).mass(0.12, 1.35, 1)
                    b.kugel(0.0017, 16, 8, nur='hoch')
            mit(b, m)
            b.dreh([(0.0107, 0.0291, 's'), (0.0118, 0.0305, 'g'), (0.0117, 0.0319, 's')], 12)
    if b.hoch:
        mit(b, m)
        for r, y, d, n in ((0.0122, 0.1585, 0.0011, 12), (0.0122, 0.1764, 0.0011, 12), (0.0052, 0.196, 0.0012, 48), (0.0052, 0.2, 0.0007, 48)):
            b.dreh([(r - 0.0004, y - d, 's'), (r + d, y, 'g'), (r - 0.0004, y + d, 's')], n)
