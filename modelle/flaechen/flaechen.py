# Oberflächen für Wände, Böden und Decken: Holz, Marmor, Putz, Kacheln … als Bilder, die sich nahtlos wiederholen. Reines numpy, kein Blender.
#   python modelle/flaechen/flaechen.py holz marmor        rechnet zwei neu (ohne Namen: alle) und legt sie nach web/flaeche-<name>-farbe.webp und -relief.webp
#   python modelle/flaechen/flaechen.py --bild aus.jpg holz   dazu ein Vorschaubild mit Licht von der Seite
# farbe:  wie viel heller oder dunkler, röter oder gelber die Farbe des Raums hier wird. 128 heisst: genau die Farbe des Raums.
# relief: Rot und Grün sagen, wie steil es in x und y ansteigt (128 = eben, ±127 = so steil, wie es bei der Oberfläche steht), Blau die Rauheit. Masse und Steilheit stehen auch in src/spiel/flaechen.js.
# Nahtlos ist alles von selbst: Das Rauschen entsteht aus ganzen Schwingungen je Bild (Fourier), und was einzeln gesetzt wird (Äste, Kellenstriche, Steine), läuft am Rand auf der andern Seite weiter.
import math
import os
import sys

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(HIER, '..', '..', 'web')
FLAECHEN = {}


def flaeche(breit, hoch, w=1024, h=1024, guete=(80, 78), steil=0.4):
    """Meldet eine Oberfläche an: so viele Meter breit und hoch, so viele Bildpunkte, und so steil ist es bei 0 und 255 im Relief."""
    def um(fn):
        FLAECHEN[fn.__name__] = (fn, breit, hoch, w, h, guete, steil)
        return fn
    return um


class Blatt:
    """Ein Bild, das sich wiederholt. x, y: Ort in Metern."""

    def __init__(self, breit, hoch, w, h):
        self.breit, self.hoch, self.w, self.h = breit, hoch, w, h
        y, x = np.mgrid[0:h, 0:w]
        self.x, self.y = (x + 0.5) * breit / w, (y + 0.5) * hoch / h
        self.fx, self.fy = np.meshgrid(np.fft.fftfreq(w, breit / w), np.fft.fftfreq(h, hoch / h))      # Schwingungen je Meter

    def rausch(self, samen, von=0.0, bis=1e9, beta=0.0, streck=(1, 1), drall=0.0):
        """Rauschen mit Mittel 0 und Streuung 1. von, bis: Schwingungen je Meter (weich begrenzt). beta: wie viel gröber Grosses ist als Feines (2 wolkig, 0 körnig). streck: so viel länger sind die Formen in x und y."""
        c, s = math.cos(drall), math.sin(drall)
        f = np.hypot((self.fx * c + self.fy * s) * streck[0], (-self.fx * s + self.fy * c) * streck[1])
        with np.errstate(divide='ignore', invalid='ignore'):
            a = np.where(f > 0, f ** (-beta / 2 - 0.5 * 0), 0)
            if von > 0:
                a = a * np.exp(-(np.maximum(0, np.log(von / np.maximum(f, 1e-9))) / 0.35) ** 2)
            if bis < 1e8:
                a = a * np.exp(-(np.maximum(0, np.log(np.maximum(f, 1e-9) / bis)) / 0.35) ** 2)
        a[0, 0] = 0
        r = np.fft.ifft2(np.fft.fft2(np.random.default_rng(samen).standard_normal((self.h, self.w))) * a).real
        return (r - r.mean()) / (r.std() + 1e-12)

    def weich(self, q, r):
        """Gauss-Unschärfe mit Halbmesser r (Meter)."""
        return np.fft.ifft2(np.fft.fft2(q) * np.exp(-2 * (math.pi * r) ** 2 * (self.fx ** 2 + self.fy ** 2))).real

    def steigung(self, hoehe):
        """Wie steil es in x und y ansteigt (Höhe in Metern)."""
        return ((np.roll(hoehe, -1, 1) - np.roll(hoehe, 1, 1)) * self.w / (2 * self.breit), (np.roll(hoehe, -1, 0) - np.roll(hoehe, 1, 0)) * self.h / (2 * self.hoch))

    def hol(self, q, x, y):
        """q an der Stelle x, y (Meter), am Rand geht es auf der andern Seite weiter."""
        u, v = np.mod(x / self.breit * self.w - 0.5, self.w), np.mod(y / self.hoch * self.h - 0.5, self.h)
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        a, b = u - i, v - j
        i0, i1, j0, j1 = i % self.w, (i + 1) % self.w, j % self.h, (j + 1) % self.h
        return (q[j0, i0] * (1 - a) + q[j0, i1] * a) * (1 - b) + (q[j1, i0] * (1 - a) + q[j1, i1] * a) * b

    def ab(self, x0, y0):
        """Abstand zu einem Ort, auf dem kürzesten Weg (auch über den Rand)."""
        return np.mod(self.x - x0 + self.breit / 2, self.breit) - self.breit / 2, np.mod(self.y - y0 + self.hoch / 2, self.hoch) - self.hoch / 2

    def zellen(self, px, py, k=2):
        """Abstände zum nächsten, übernächsten … Punkt, dazu die Nummer des nächsten."""
        n = len(px)
        d1, d2, nr = np.full((self.h, self.w), 1e9), np.full((self.h, self.w), 1e9), np.zeros((self.h, self.w), int)
        r = 3.2 * math.sqrt(self.breit * self.hoch / n)
        rx, ry = min(self.w, int(r / self.breit * self.w) + 2), min(self.h, int(r / self.hoch * self.h) + 2)
        for i in range(n):
            cx, cy = int(px[i] / self.breit * self.w), int(py[i] / self.hoch * self.h)
            ix, iy = np.arange(cx - rx // 2, cx + rx // 2 + 1), np.arange(cy - ry // 2, cy + ry // 2 + 1)
            if len(ix) > self.w: ix = np.arange(self.w)
            if len(iy) > self.h: iy = np.arange(self.h)
            dx, dy = (ix + 0.5) * self.breit / self.w - px[i], (iy + 0.5) * self.hoch / self.h - py[i]
            d = np.hypot(dx[None, :], dy[:, None])
            s = np.ix_(iy % self.h, ix % self.w)
            a, b, m = d1[s], d2[s], nr[s]
            nah = d < a
            d2[s] = np.where(nah, a, np.minimum(b, d))
            d1[s] = np.where(nah, d, a)
            nr[s] = np.where(nah, i, m)
        return d1, d2, nr


def stufe(q, a, b):
    t = np.clip((q - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ton(q, dunkel, hell=(1, 1, 1)):
    """q 0…1 → Farbe zwischen hell (0) und dunkel (1)."""
    return np.asarray(hell)[None, None, :] + (np.asarray(dunkel) - np.asarray(hell))[None, None, :] * q[..., None]


# ---------- Holz ----------
def _holz(B, samen, n, aeste, kraft, poren=1.0):
    """Maserung entlang x: n Jahrringe über die Höhe. aeste: Zahl der Äste. Liefert Farbe, Höhe, Rauheit."""
    r = np.random.default_rng(samen)
    ph = B.y / B.hoch * n + 1.9 * B.rausch(samen + 1, 0, 0.9, 1.0, (1, 0.2)) + 0.3 * B.rausch(samen + 2, 0.8, 3.5, 1.0, (1, 0.14)) + 0.07 * B.rausch(samen + 3, 5, 30, 1.0, (1, 0.08))
    ast, astrand, astring = np.zeros_like(ph), np.zeros_like(ph), np.zeros_like(ph)
    for i in range(aeste):
        g = r.uniform(0.007, 0.017)
        dx, dy = B.ab(r.uniform(0, B.breit), r.uniform(0, B.hoch))
        dx, dy = dx * r.uniform(0.62, 0.9), dy + dx * r.uniform(-0.12, 0.12)
        d = np.hypot(dx, dy)
        ph = ph + 1.9 * g / 0.012 * np.tanh(dy / (0.55 * g)) * np.exp(-(dx / (g * 5.2)) ** 2 - np.abs(dy) / (g * 3.2))      # die Fasern weichen dem Ast aus
        d = d * (1 + 0.1 * B.rausch(samen + 20 + i, 20, 90, 1))
        ast = np.maximum(ast, 1 - stufe(d, g * 0.82, g * 1.06))
        astrand = np.maximum(astrand, np.exp(-((d - g) / (0.16 * g)) ** 2))
        astring = np.where(d < g * 1.1, 0.5 + 0.5 * np.sin(d / g * 21), astring)
    s = ph - np.floor(ph)
    welche = np.mod(np.floor(ph).astype(int), n)
    staerke = (0.45 + 0.55 * r.random(n))[welche]
    spaet = s ** 2.4 * (1 - stufe(s, 0.9, 1.0)) * staerke * (1 - ast)      # Spätholz: wird allmählich dunkler und bricht dann ab
    por = np.clip(B.rausch(samen + 4, 130, 700, 0.2, (24, 1)) * 0.75 - 0.75 - 0.5 * s, 0, 1) * (1 - ast) * poren
    faser = B.rausch(samen + 5, 60, 900, 0.8, (40, 1))
    wolke = B.rausch(samen + 6, 0, 3, 1.6, (1, 0.4))
    c = ton(spaet * kraft, (0.52, 0.42, 0.33)) * ton(por, (0.6, 0.5, 0.42)) * (1 + 0.03 * faser + 0.045 * wolke)[..., None]
    c = c * ton(ast * (0.62 + 0.3 * astring), (0.42, 0.29, 0.2)) * ton(astrand, (0.45, 0.33, 0.26))
    hoehe = 0.00016 * spaet - 0.00032 * por + 0.000022 * faser - 0.0003 * astrand + 0.0002 * ast
    rau = 0.42 + 0.24 * por - 0.05 * spaet + 0.03 * wolke + 0.02 * faser - 0.06 * ast
    return c, hoehe, rau


@flaeche(2.4, 0.8)
def holz(B):
    """Ruhiges, geöltes Holz: Böden, Täfer, Rahmen, Tische. Die Maser läuft entlang x."""
    return _holz(B, 11, 26, 0, 0.95)


@flaeche(2.4, 0.8)
def kiefer(B):
    """Helles Nadelholz mit Ästen: Hütte und Buden. Die Maser läuft entlang x."""
    return _holz(B, 47, 22, 9, 1.0, 0.5)


# ---------- Stein ----------
@flaeche(2.0, 2.0, steil=0.1)
def marmor(B):
    """Polierter Marmor: lange Adern in drei Stärken, die sich verzweigen, dicker und dünner werden, dazu Wolken."""
    def adern(samen, kx, ky, breit, wirr, weg):
        """kx, ky: so oft kreuzen die Adern das Bild (ganze Zahlen, sonst passt der Rand nicht). wirr: wie sehr sie sich winden. weg: wie viel davon verschwindet"""
        w = wirr * (0.95 * B.rausch(samen, 0, 1.1, 1.0) + 0.42 * B.rausch(samen + 1, 1.2, 4.5, 0.8) + 0.13 * B.rausch(samen + 2, 5, 18, 0.8) + 0.035 * B.rausch(samen + 3, 20, 90, 0.8))
        q = np.abs(np.sin(math.pi * (kx * B.x / B.breit + ky * B.y / B.hoch) + w)) / math.hypot(kx, ky)      # 0 auf der Ader, sonst ungefähr der Abstand
        dick = breit * np.exp(0.75 * B.rausch(samen + 4, 0.6, 5, 0.6))
        da = stufe(B.rausch(samen + 5, 0, 2.2, 1.0), weg - 0.5, weg + 0.9)
        return np.exp(-(q / dick) ** 1.1) * da, np.exp(-(q / (dick * 9)) ** 1.2) * da
    a, ah = adern(101, 1, 2, 0.0095, 1.0, -1.1)
    b, bh = adern(131, 3, -2, 0.0044, 1.25, -0.3)
    e, _ = adern(161, 5, 4, 0.0022, 1.6, -0.1)
    wolke, fein = B.rausch(190, 0, 5, 1.8), B.rausch(191, 20, 400, 1.2)
    c = ton(np.clip(0.75 * ah + 0.45 * bh, 0, 1), (0.88, 0.83, 0.77)) * ton(np.clip(a + 0.6 * b + 0.4 * e, 0, 1), (0.5, 0.45, 0.42)) * (1 + 0.022 * wolke + 0.007 * fein)[..., None]
    hoehe = 0.0006 * B.rausch(192, 0, 3.5, 2) - 0.00002 * (a + b)
    rau = 0.15 + 0.09 * np.clip(a + b, 0, 1) + 0.035 * stufe(B.rausch(193, 0.5, 9, 1), 0.2, 1.6)
    return c, hoehe, rau


# ---------- Putz ----------
@flaeche(2.0, 2.0, 768, 768, (80, 76), 0.3)
def putz(B):
    """Von Hand abgezogener Kalkputz: weiche Buckel, darüber die Bögen der Kelle, dazwischen feiner Sand."""
    r = np.random.default_rng(7)
    h, glatt = 0.0005 * B.rausch(200, 0, 4.5, 2.4), np.zeros_like(B.x)
    for i in range(330):
        dx, dy = B.ab(r.uniform(0, B.breit), r.uniform(0, B.hoch))
        w, R, b = r.normal(0.6, 0.9), r.uniform(0.3, 0.7) * r.choice((-1, 1)), r.uniform(0.03, 0.06)      # Richtung, Bogen, halbe Breite der Kelle
        u, v = dx * math.cos(w) + dy * math.sin(w), -dx * math.sin(w) + dy * math.cos(w)
        q = (np.hypot(u, v - R) - abs(R)) / b      # quer zum Strich: −1 … 1
        m = (1 - stufe(np.abs(q), 0.35, 1.0)) * (1 - stufe(np.abs(u) / r.uniform(0.1, 0.22), 0.1, 1.0)) * (np.abs(v) < abs(R)) * r.uniform(0.35, 0.9)
        h, glatt = h * (1 - m * 0.55) + m * (0.00016 * q + 0.00012 * r.standard_normal() + 0.0002 * np.exp(-((q - 0.55) / 0.12) ** 2)), np.maximum(glatt * (1 - m * 0.5), m)
    sand, korn = B.rausch(201, 70, 190, 0.3), stufe(B.rausch(202, 45, 200, 0.5), 2.3, 3.6)
    h = B.weich(h, 0.0022) + 0.00006 * sand * (1.2 - glatt) - 0.0004 * korn
    mulde = B.weich(h, 0.018) - h
    c = 1 + 0.018 * B.rausch(203, 0, 3, 2) - 48 * np.clip(mulde, -0.0008, 0.0012) + 0.01 * sand
    return np.repeat((c * (1 - 0.2 * korn))[..., None], 3, 2) * ton(stufe(B.rausch(204, 0, 2.5, 1.5), 0, 2), (0.985, 0.965, 0.93)), h * 1.6, 0.9 - 0.14 * glatt


# ---------- Gewebe ----------
@flaeche(0.4, 0.4, 512, 512, (74, 74), 0.6)
def leinen(B):
    """Grobes Leinen: Faden über Faden, jeder ein wenig anders dick und anders hell."""
    r, n = np.random.default_rng(3), 96
    def faeden(laengs, quer, breit, samen, drall):
        wo = quer / breit * n + 0.22 * B.rausch(samen, 2, 40, 0.6, drall)
        i = np.floor(wo).astype(int) % n
        dick = (0.40 + 0.07 * r.random(n))[i] * (1 + 0.12 * B.rausch(samen + 1, 5, 90, 0.4, drall))
        rund = np.sqrt(np.clip(1 - ((wo - np.floor(wo) - 0.5) / dick) ** 2, 0, 1))
        return i, rund, (1 + 0.05 * r.standard_normal(n))[i]
    ik, k, hk = faeden(B.y, B.x, B.breit, 300, (1, 9))
    iz, s, hs = faeden(B.x, B.y, B.hoch, 310, (9, 1))
    welle = np.where((ik + iz) % 2 == 0, 1.0, -1.0)
    u, v = np.cos(math.pi * (np.mod(B.y / B.hoch * n, 1) - 0.5)), np.cos(math.pi * (np.mod(B.x / B.breit * n, 1) - 0.5))
    a, b = k * 0.6 + 0.4 * welle * u * (k > 0), s * 0.6 - 0.4 * welle * v * (s > 0)
    oben = a > b
    hoehe = np.maximum(a, b)
    c = np.where(oben, hk, hs) * (0.72 + 0.32 * np.clip(hoehe, 0, 1)) * (1 + 0.02 * B.rausch(320, 0, 8, 1.4))
    return np.repeat(c[..., None], 3, 2), 0.0005 * hoehe, 0.92 - 0.05 * hoehe


@flaeche(0.6, 0.6, 512, 512, (76, 72), 0.9)
def teppich(B):
    """Kurzer, dichter Flor: Büschel an Büschel, da und dort in eine andere Richtung gestrichen."""
    r, n = np.random.default_rng(5), 100
    j, i = np.mgrid[0:n, 0:n]
    px, py = ((i + 0.5 * (j % 2) + r.uniform(-0.34, 0.34, i.shape)) / n * B.breit).ravel() % B.breit, ((j + 0.5 + r.uniform(-0.34, 0.34, i.shape)) / n * B.hoch).ravel() % B.hoch
    d1, d2, nr = B.zellen(px, py)
    kuppe = np.clip((d2 - d1) / (0.9 * B.breit / n), 0, 1) ** 0.7
    hell, kippx, kippy = 1 + 0.1 * r.standard_normal(n * n), 0.2 * r.standard_normal(n * n), 0.2 * r.standard_normal(n * n)
    strich = B.rausch(330, 3, 9, 1.0)
    h = 0.0011 * kuppe * (1 + 0.25 * (hell[nr] - 1) * 6)
    c = hell[nr] * (0.6 + 0.5 * kuppe) * (1 + 0.035 * strich + 0.04 * B.rausch(331, 200, 420, 0))
    return np.repeat(c[..., None], 3, 2), h, np.full_like(c, 0.95), (kippx[nr] * kuppe + 0.05 * strich, kippy[nr] * kuppe)


@flaeche(0.4, 0.4, 512, 512, (74, 74), 0.6)
def leder(B):
    """Narbenleder: kleine Felder zwischen feinen Falten."""
    r, n = np.random.default_rng(8), 5200
    d1, d2, nr = B.zellen(r.uniform(0, B.breit, n), r.uniform(0, B.hoch, n))
    falte = 1 - stufe(d2 - d1, 0.0, 0.0022)
    h = -0.00035 * falte + 0.0001 * B.rausch(340, 5, 60, 1.4)
    c = (1 + 0.035 * r.standard_normal(n))[nr] * (1 - 0.3 * falte) * (1 + 0.05 * B.rausch(341, 0, 12, 1.4))
    return np.repeat(c[..., None], 3, 2), h, 0.46 + 0.25 * falte + 0.05 * B.rausch(342, 2, 30, 1)


# ---------- Gelegtes: Kacheln, Backstein, Pflaster ----------
def _fuge(B, dx, dy, bx, by, rund, wellig):
    """Abstand vom Rand eines rechteckigen Steins mit runden Ecken (innen positiv, Meter). dx, dy: von seiner Mitte."""
    qx, qy = np.abs(dx) - (bx - rund), np.abs(dy) - (by - rund)
    return rund - np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - np.minimum(np.maximum(qx, qy), 0) + wellig


@flaeche(0.94, 0.94, steil=0.6)
def kacheln(B):
    """Vier mal vier Kacheln (23.5 cm), von Hand verlegt: Jede liegt eine Spur schief, die Glasur ist leicht wellig, die Fugen sind sandig."""
    r, t = np.random.default_rng(9), 0.235
    i, j = np.floor(B.x / t).astype(int), np.floor(B.y / t).astype(int)
    nr = (i % 4) * 4 + j % 4
    dx, dy = B.x - (i + 0.5) * t, B.y - (j + 0.5) * t
    rand = _fuge(B, dx + r.uniform(-0.0005, 0.0005, 16)[nr], dy + r.uniform(-0.0005, 0.0005, 16)[nr], t / 2 - 0.0021, t / 2 - 0.0021, 0.005, 0.0003 * B.rausch(400, 10, 90, 0.8))
    drin = stufe(rand, -0.0006, 0.0006)
    kante = np.clip(rand / 0.0052, 0, 1)
    welle = B.rausch(401, 3, 16, 1.6)
    h = drin * (0.0016 * np.sqrt(np.clip(kante * (2 - kante), 0, 1)) + 0.00011 * welle) + (1 - drin) * 0.00012 * B.rausch(402, 200, 540, 0)
    gx, gy = drin * r.normal(0, 0.012, 16)[nr], drin * r.normal(0, 0.012, 16)[nr]
    punkte = stufe(B.rausch(403, 60, 300, 0.4), 2.9, 3.8) * drin
    glas = (1 + 0.032 * r.standard_normal(16))[nr] * (1 + 0.012 * welle) - 0.18 * punkte
    pools = 0.94 + 0.06 * stufe(rand, 0.0, 0.012)      # am Rand läuft die Glasur dicker zusammen
    c = ton(1 - drin, (0.66, 0.6, 0.54)) * (np.where(drin > 0.5, glas * pools, 1 + 0.06 * B.rausch(404, 100, 540, 0.3) + 0.08 * B.rausch(405, 1, 9, 1.4)))[..., None]
    return c, h, 0.16 * drin + 0.86 * (1 - drin) + 0.05 * drin * stufe(B.rausch(406, 1, 12, 1.2), 0, 2) + 0.3 * punkte, (gx, gy)


@flaeche(1.04, 0.656, 768, 512, (74, 72), 1.0)
def backstein(B):
    """Backstein im Läuferverband (26 × 8.2 cm): poröse Steine mit abgeschlagenen Kanten. Wo Mörtel ist, steht die Rauheit auf 1: Daran erkennt ihn das Spiel und gibt ihm seine helle Farbe."""
    r, bx, by = np.random.default_rng(12), 0.26, 0.082
    j = np.floor(B.y / by).astype(int)
    x = B.x + 0.13 * (j % 2)
    i = np.floor(x / bx).astype(int)
    nr = (i % 4) * 8 + j % 8
    dx, dy = x - (i + 0.5) * bx, B.y - (j + 0.5) * by
    fein, grob = B.rausch(410, 60, 360, 0.8), B.rausch(411, 8, 60, 1.0)
    rand = _fuge(B, dx, dy, bx / 2 - 0.0052, by / 2 - 0.0052, 0.006, 0.0013 * grob + 0.0003 * fein)
    drin = stufe(rand, -0.0008, 0.0012)
    kante = np.clip(rand / 0.008, 0, 1)
    pore = stufe(B.rausch(412, 80, 330, 0.5), 1.7, 2.8) * drin
    h = drin * (0.0042 * np.sqrt(np.clip(kante * (2 - kante), 0, 1)) + 0.00035 * grob + 0.00012 * fein - 0.0009 * pore) + (1 - drin) * (0.0006 * grob + 0.0002 * fein)
    warm = r.random(32)[nr]
    stein = ton(warm, (0.78, 0.66, 0.6), (1.14, 1.1, 1.06)) * (1 + 0.05 * grob + 0.05 * fein - 0.4 * pore - 0.12 * stufe(B.rausch(413, 1, 9, 1), 0.8, 2.2))[..., None]
    moertel = np.ones(3)[None, None, :] * (1 + 0.08 * fein + 0.06 * grob - 0.3 * np.exp(-np.abs(rand) / 0.0022))[..., None]
    return stein * drin[..., None] + moertel * (1 - drin)[..., None], h, 0.76 * drin + (1 - drin), (drin * r.normal(0, 0.02, 32)[nr], drin * r.normal(0, 0.03, 32)[nr])


@flaeche(1.16, 1.0, 768, 768, (74, 74), 1.2)
def pflaster(B):
    """Kopfsteinpflaster (14.5 × 12.5 cm): gewölbte, blank gelaufene Steine, in den Fugen Sand und etwas Feuchte."""
    r, bx, by = np.random.default_rng(15), 0.145, 0.125
    j = np.floor(B.y / by).astype(int)
    x = B.x + bx * np.mod((j % 8) * 0.618, 1)      # so weit ist jede Reihe versetzt; das Spiel rechnet genauso (raum.js) und schiebt ganze Steine, damit sich nichts sichtbar wiederholt
    i = np.floor(x / bx).astype(int)
    nr = (i % 8) * 8 + j % 8
    n = 64
    dx, dy = x - (i + 0.5) * bx, B.y - (j + 0.5) * by
    w = r.normal(0, 0.05, n)[nr]
    dx, dy = dx * np.cos(w) - dy * np.sin(w), dx * np.sin(w) + dy * np.cos(w)
    fein, grob = B.rausch(420, 60, 330, 0.9), B.rausch(421, 7, 45, 1.2)
    rand = _fuge(B, dx, dy, bx / 2 - r.uniform(0.004, 0.0095, n)[nr], by / 2 - r.uniform(0.004, 0.0085, n)[nr], 0.026, 0.0014 * grob)
    drin = stufe(rand, -0.001, 0.0016)
    kuppe = np.clip(rand / 0.05, 0, 1)
    rund = np.sqrt(np.clip(kuppe * (2 - kuppe), 0, 1))
    h = drin * (0.015 * rund + 0.0004 * grob + 0.00012 * fein) + (1 - drin) * 0.0008 * fein
    hell = (1 + 0.13 * r.standard_normal(n))[nr]
    c = ton(r.random(n)[nr], (0.96, 0.97, 1.04), (1.05, 1.0, 0.94)) * (hell * (0.74 + 0.36 * rund) * (1 + 0.05 * grob + 0.055 * fein))[..., None]
    f = ton(stufe(B.rausch(422, 0.5, 5, 1), 0, 2), (0.34, 0.4, 0.3), (0.42, 0.39, 0.36)) * (1 + 0.16 * fein)[..., None]
    return c * drin[..., None] + f * (1 - drin)[..., None], h, 0.36 * drin + 0.8 * (1 - drin) + 0.12 * (1 - rund) * drin + 0.05 * fein, (drin * r.normal(0, 0.05, n)[nr], drin * r.normal(0, 0.05, n)[nr])


@flaeche(2.2, 2.2, 768, 768)
def beton(B):
    """Geglätteter Beton: Wolken, Poren, feine Risse, blank gelaufene Stellen."""
    wolke, mittel, fein = B.rausch(430, 0, 4, 1.8), B.rausch(431, 4, 50, 1.4), B.rausch(432, 40, 170, 0.6)
    r = np.random.default_rng(17)
    loch = np.zeros_like(wolke)
    for _ in range(420):
        g = r.uniform(0.0012, 0.0042)
        dx, dy = B.ab(r.uniform(0, B.breit), r.uniform(0, B.hoch))
        s = (np.abs(dx) < 0.01) & (np.abs(dy) < 0.01)
        loch[s] = np.maximum(loch[s], 1 - stufe(np.hypot(dx[s], dy[s]), g * 0.6, g * 1.1))
    x, y = B.x + 0.06 * B.rausch(433, 0, 3, 1) + 0.008 * B.rausch(434, 5, 40, 1), B.y + 0.06 * B.rausch(435, 0, 3, 1) + 0.008 * B.rausch(436, 5, 40, 1)
    riss = np.exp(-(np.abs(B.hol(B.rausch(437, 0, 1.0, 0), x, y)) / 0.0065) ** 1.4) * stufe(B.rausch(438, 0, 2, 1), 0.3, 1.1)
    blank = stufe(B.rausch(439, 0, 3, 1.4), -0.2, 1.5)
    c = 1 + 0.075 * wolke + 0.035 * mittel + 0.03 * fein - 0.4 * loch - 0.32 * riss
    h = 0.0009 * B.rausch(440, 0, 4, 2.2) + 0.00012 * mittel + 0.00005 * fein - 0.0012 * loch - 0.0006 * riss
    return np.repeat(c[..., None], 3, 2) * ton(stufe(B.rausch(441, 0, 2.5, 1.5), 0, 2), (0.97, 0.94, 0.9)), h, 0.62 - 0.26 * blank + 0.04 * mittel + 0.2 * loch


# ---------- Ausgeben ----------
def rechne(name):
    fn, breit, hoch, w, h, guete, STEIL = FLAECHEN[name]
    B = Blatt(breit, hoch, w, h)
    c, hoehe, rau, *dazu = fn(B)
    c = c / c.mean((0, 1), keepdims=True)      # im Mittel ändert sich die Farbe des Raums nicht
    gx, gy = B.steigung(hoehe)
    if dazu:
        gx, gy = gx + dazu[0][0], gy + dazu[0][1]
    farbe = np.clip(c * 128, 0, 255)
    relief = np.stack([np.clip(gx / STEIL, -1, 1) * 127 + 128, np.clip(gy / STEIL, -1, 1) * 127 + 128, np.clip(rau, 0, 1) * 255], -1)
    return farbe.round().astype(np.uint8), relief.round().astype(np.uint8), (np.sqrt((gx ** 2 + gy ** 2).mean()), np.mean(np.hypot(gx, gy) > STEIL))


def vorschau(farbe, relief, grund, STEIL, licht=(-0.55, -0.45, 0.7), mal=2):
    """So sieht es mit Licht von oben links aus, zwei mal zwei Kacheln."""
    c = np.tile(farbe / 128.0, (mal, mal, 1))
    g = np.tile((relief[..., :2].astype(float) - 128) / 127 * STEIL, (mal, mal, 1))
    rau = np.tile(relief[..., 2] / 255.0, (mal, mal))
    n = np.stack([-g[..., 0], -g[..., 1], np.ones_like(rau)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    l = np.asarray(licht) / np.linalg.norm(licht)
    halb = l + (0, 0, 1)
    halb = halb / np.linalg.norm(halb)
    diff = np.clip(n @ l, 0, 1) / l[2]
    s = 2 / np.maximum(rau, 0.08) ** 4
    glanz = np.clip(n @ halb, 0, 1) ** s * np.sqrt(s) * 0.012
    b = np.asarray(grund)[None, None, :] ** 2.2 * c * (0.3 + 0.7 * diff)[..., None] + glanz[..., None]
    return (np.clip(b, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


GRUND = dict(holz=(0.66, 0.43, 0.26), kiefer=(0.78, 0.56, 0.34), marmor=(0.93, 0.87, 0.77), putz=(0.94, 0.89, 0.77), leinen=(0.9, 0.87, 0.8), teppich=(0.7, 0.13, 0.15), leder=(0.5, 0.22, 0.15), kacheln=(0.92, 0.88, 0.78), backstein=(0.62, 0.3, 0.22), pflaster=(0.45, 0.44, 0.47), beton=(0.62, 0.6, 0.57))

if __name__ == '__main__':
    arg = sys.argv[1:]
    bild = None
    if '--bild' in arg:
        i = arg.index('--bild')
        bild = arg[i + 1]
        del arg[i:i + 2]
    nur = '--nur-bild' in arg
    namen = [a for a in arg if not a.startswith('-')] or list(FLAECHEN)
    tafeln = []
    for name in namen:
        farbe, relief, (steil, zu) = rechne(name)
        gross = 0
        if not nur:
            for was, q, g in (('farbe', farbe, FLAECHEN[name][5][0]), ('relief', relief, FLAECHEN[name][5][1])):
                p = os.path.join(WEB, f'flaeche-{name}-{was}.webp')
                Image.fromarray(q).save(p, quality=g, method=6)
                gross += os.path.getsize(p)
        print(f'{name:10s} {farbe.shape[1]} × {farbe.shape[0]}  Farbe {farbe.std() / 128:.3f}  steil {steil:.3f} (über dem Rand {zu * 100:.1f} %)  Rauheit {relief[..., 2].mean() / 255:.2f}  {gross / 1024:.0f} KB', flush=True)
        if bild:
            tafeln.append((name, vorschau(farbe, relief, GRUND[name], FLAECHEN[name][6])))
    if bild:
        H = 900
        ims = [Image.fromarray(b).resize((round(b.shape[1] * H / b.shape[0] * FLAECHEN[n][1] / FLAECHEN[n][2] * b.shape[0] / b.shape[1]), H), Image.LANCZOS) for n, b in tafeln]
        blatt = Image.new('RGB', (sum(i.width + 10 for i in ims), H))
        x = 0
        for i in ims:
            blatt.paste(i, (x, 0))
            x += i.width + 10
        blatt.save(bild, quality=88)
