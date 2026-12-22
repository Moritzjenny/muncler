# Platten, aufgemalte Formen, Striche und Wörter: für Schilder, Plakate und alles, was bedruckt ist. Aufgemaltes gibt es nur im Hochmodell: Im Spiel steckt es im Bild und kostet kein Dreieck.
import math

from formen import Wechsel, Rechteck, Vieleck
from moebel import vorne
from zier import schrift, P2

CHROM = ('stahl', dict(rau=0.14, alt=0.25))
TINTE, CREME = 0x2a2422, 0xf4e8d0


def mit(b, stoff):
    return b.mit(stoff[0], **stoff[1])


def platte(b, x0, y0, x1, y1, z, dick, fase=0.004, ecken=0.0, seg=2, **k):
    """Eine Platte, die senkrecht vor z steht: von (x0, y0) bis (x1, y1), dick nach vorne."""
    with vorne(b, (y0 + y1) / 2, z, (x0 + x1) / 2):
        b.zug([(0, 0, 's'), (0, dick - fase, 'v'), (-fase, dick, 'n'), ('zu', dick)], Rechteck((x1 - x0) / 2, (y1 - y0) / 2, ecken, seg if ecken else 1), **k)


def bild(b, farbe, punkte, z, dick=0.0006, rau=0.65, rund=0.0):
    """Eine aufgemalte Form (x, y), Ecken gegen den Uhrzeiger, vorne auf der Fläche bei z. Nur im Relief. Darf einspringen, wenn man von ihrer Mitte aus jede Ecke sieht."""
    if b.hoch:
        b.mit('farbe', farbe=farbe, rau=rau)
        with vorne(b, 0, z):
            b.zug([('zu', 0.0), (0, 0.0, 's'), (0, dick, 's'), ('zu', dick)], Vieleck([(x, -y) for x, y in punkte], rund, 4), nur='hoch')


def feld(b, farbe, x0, y0, x1, y1, z, dick=0.0006, rau=0.65):
    if b.hoch:
        b.mit('farbe', farbe=farbe, rau=rau)
        b.kasten(x0, y0, z - 0.0006, x1, y1, z + dick, 0, nur='hoch')


def strich(b, farbe, punkte, r, z, flach=0.25, rau=0.65, eckig=False):
    """Ein gemalter Strich durch die Punkte (x, y) auf der Fläche bei z."""
    if b.hoch:
        b.mit('farbe', farbe=farbe, rau=rau)
        with b.bei(0, 0, z):
            b.mass(1, 1, flach)
            b.rohr([(x, y, 0) for x, y in punkte], r, 10, eckig=eckig, nur='hoch')


def wort(b, farbe, text, x, y, z, hoch, breit=None, tief=0.0006, rau=0.6):
    if b.hoch:
        b.mit('farbe', farbe=farbe, rau=rau)
        with b.bei(x, y, z):
            schrift(b, text, hoch, tief, breit=breit)


def seitlich(b, profil, x0, x1, punkte, rund=0.0, seg=2, **k):
    """Ein Körper, den man von der Seite zeichnet: punkte (z, y) seiner Seitenansicht, gezogen von x0 bis x1. profil: Abstände an beiden Enden (Fase)."""
    f = profil
    with b.lage():
        b.schieb(x0, 0, 0).drehZ(-P2)      # +y zeigt jetzt nach +x, x nach unten
        p = [(-y, z) for z, y in punkte]
        if sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) > 0:
            p = p[::-1]
        l = x1 - x0
        b.zug([('zu', 0), (-f, 0, 'v'), (0, f, 'n'), Wechsel(art='wand'), (0, l - f, 'v'), Wechsel(art='flach'), (-f, l, 'n'), ('zu', l)], Vieleck(p, rund, seg), **k)
