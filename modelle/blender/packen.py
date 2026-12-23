# Packt die gebackenen Modelle einer Sammlung: ein gemeinsamer Atlas (Farbe, Relief, Stoff) und eine Datei mit allen Netzen.
#
# web/<name>-farbe.webp    Farbe (sRGB)
# web/<name>-relief.webp   Normalmap im Tangentenraum (rot nach rechts, grün nach oben, wie Blender und three.js sie erwarten)
# web/<name>-stoff.webp    rot: Schatten in Fugen (AO), grün: Rauheit, blau: Metall
# web/<name>.bin           alle Netze, so:
#
#   4 Bytes    «MCD1»
#   Uint32     Länge der Liste in Bytes
#   Liste      JSON (UTF-8), mit Leerzeichen auf ein Vielfaches von 4 aufgefüllt:
#              { "atlas": [Breite, Höhe], "netze": [ { "n": Name, "e": Ecken, "i": Indizes, "o": Beginn in den Daten, "min": [x, y, z], "mass": [x, y, z] } ] }
#              Ein Netz heisst wie sein Modell; bewegliche Teile hängen ihren Namen mit Punkt an («fritteuse.korb»).
#   Daten      je Netz hintereinander, alles Little Endian, jeder Beginn durch 4 teilbar:
#              Uint16 × 3 × e   Ort: min + Wert / 65535 × mass (Meter, Achsen wie im Spiel)
#              Uint16 × 2 × e   UV: Wert / 65535; v = 0 ist die oberste Zeile des Bilds (für Texturen mit flipY = false)
#              Int8 × 4 × e     Normale x, y, z (Wert / 127) und Farbton (0…127: Anteil, den das Spiel über die Eckenfarbe einfärbt)
#              Int8 × 4 × e     Tangente x, y, z (Wert / 127) und Vorzeichen der Bitangente (±127): dieselben, mit denen gebacken wurde
#              Uint16 × i       Dreiecke, aufgefüllt auf ein Vielfaches von 4 Bytes
#
# Gelesen wird das in src/spiel/edel/dinge.js und, wenn ein Modell fest in einem Raum steht, in raum/modelle.mjs. Dafür schreibt es dazu
# raum/modellfarben/<name>.bin: den Atlas in einem Sechzehntel der Grösse, ungepackt (Uint16 Breite, Uint16 Höhe, dann je Punkt R, G, B, Metall).
# Daraus weiss das Licht, welche Farbe ein Möbel in den Raum zurückwirft: Node kann kein WebP lesen.
import json
import os
import shutil
import subprocess
import tempfile

import numpy as np
from PIL import Image

from uv import Dach, Luecken

SCHATTEN_IN_FARBE = 0.3      # so viel vom Schatten der Fugen steckt auch in der Farbe: Die Sonne des Spiels wirft auf so Kleines keinen Schatten


def fuellen(bild, da, runden=10, rest=None):
    """Zieht die Ränder der Inseln nach aussen (sonst blutet beim Verkleinern Schwarz hinein). Was dann noch leer ist, bekommt «rest» oder den Mittelwert."""
    bild, da = bild.copy(), da.copy()
    for _ in range(runden):
        if da.all():
            break
        summe, zahl = np.zeros_like(bild), np.zeros(da.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            d = np.roll(da, (dy, dx), (0, 1))
            if dy == 1: d[0] = False
            if dy == -1: d[-1] = False
            if dx == 1: d[:, 0] = False
            if dx == -1: d[:, -1] = False
            summe += np.roll(bild, (dy, dx), (0, 1)) * d[..., None]
            zahl += d
        neu = (~da) & (zahl > 0)
        bild[neu] = summe[neu] / zahl[neu][:, None]
        da |= neu
    if not da.all():
        bild[~da] = rest if rest is not None else (bild[da].mean(0) if da.any() else 0.5)
    return bild


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def webp(feld, pfad, guete, scharf=False):
    """Schreibt ein Bild (0…1, oberste Zeile zuerst). scharf: für die Normalmap, dort verwischt die übliche Farbunterabtastung feine Rillen."""
    b = Image.fromarray((np.clip(feld, 0, 1) * 255 + 0.5).astype(np.uint8))
    werkzeug = shutil.which('cwebp')
    if werkzeug:      # kann, was Pillow nicht anbietet: die Farbe sorgfältiger unterabtasten
        with tempfile.TemporaryDirectory() as d:
            b.save(os.path.join(d, 'a.png'))
            subprocess.run([werkzeug, '-quiet', '-q', str(guete), '-m', '6', '-af'] + (['-sharp_yuv'] if scharf else []) + [os.path.join(d, 'a.png'), '-o', pfad], check=True)
    else:
        b.save(pfad, 'WEBP', quality=guete, method=6)


def packe(sammlung, lager, web, vorschau=True):
    modelle = []
    for name in sammlung.modelle:
        p = os.path.join(lager, name + '.npz')
        if not os.path.exists(p):
            print(f'  {name}: noch nicht gebacken, fehlt im Atlas')
            continue
        modelle.append((name, np.load(p)))
    if not modelle:
        return
    # Kacheln auf den kleinsten Atlas legen, der reicht
    voll = [(2048, 2048, lambda b, h, w=w: Luecken(b, h, w)) for w in (0, 1, 2)]      # passt es sonst nirgends, wird dichter gepackt
    for breit, hoch, art in [(b, h, Dach) for b, h in ((256, 256), (512, 256), (512, 512), (768, 512), (1024, 512), (1024, 768), (1024, 1024), (1536, 1024), (2048, 1024), (2048, 1536), (2048, 2048))] + voll + [(0, 0, None)]:
        if not breit:
            raise RuntimeError('Die Kacheln passen nicht auf 2048 × 2048: Kacheln verkleinern.')
        dach, platz = art(breit, hoch), {}
        for name, d in sorted(modelle, key=lambda m: -int(m[1]['kachel'])):
            k = int(d['kachel'])
            p = dach.lege(k, k)
            if p is None:
                break
            platz[name] = p
        else:
            break
    farbe, relief, stoff = (np.zeros((hoch, breit, 3), np.float32) for _ in range(3))
    relief[:] = (0.5, 0.5, 1.0); farbe[:] = 0.35; stoff[:] = (1.0, 0.5, 0.0)
    netze, daten, ort, belegt = [], [], 0, np.zeros((hoch, breit), np.float32)
    linear = np.zeros((hoch, breit, 3), np.float32)
    for name, d in modelle:
        k, (x, y) = int(d['kachel']), platz[name]
        da = (d['farbe'][..., 3] > 0) & (d['relief'][..., 3] > 0) & (d['stoff'][..., 3] > 0)
        st = fuellen(d['stoff'][..., :3], da)
        fa = fuellen(d['farbe'][..., :3] * (1 - SCHATTEN_IN_FARBE + SCHATTEN_IN_FARBE * d['stoff'][..., :1]), da)
        re = fuellen(d['relief'][..., :3], da, rest=(0.5, 0.5, 1.0))
        n = re * 2 - 1
        re = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6) * 0.5 + 0.5
        re[..., :2] = np.where(np.abs(re[..., :2] - 0.5) < 0.6 / 255, 0.5, re[..., :2])      # Leeres Relief liegt genau zwischen zwei Stufen: Sonst flackert es zwischen beiden, und in poliertem Metall und Lack sieht man das als Blöcke
        farbe[y:y + k, x:x + k], relief[y:y + k, x:x + k], stoff[y:y + k, x:x + k] = srgb(fa), re, st
        linear[y:y + k, x:x + k], belegt[y:y + k, x:x + k] = fa, da + 1e-4      # auch leere Stellen haben eine Farbe, sie zählen nur kaum
        # Netze: Ecken zusammenlegen, die nach dem Runden gleich sind
        for z, teil in enumerate(d['netze']):
            w = d['Z'] == z
            P, N, U, M, T = d['P'][w], d['N'][w], d['U'][w], d['M'][w], d['T'][w]
            krumm = np.linalg.norm(N, axis=1) < 0.5      # an spitzen Enden heben sich die Richtungen auf: Dort gilt die des Dreiecks
            if krumm.any():
                t = P.reshape(-1, 3, 3)
                f = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
                N = np.where(krumm[:, None], np.repeat(f / np.maximum(np.linalg.norm(f, axis=1, keepdims=True), 1e-12), 3, 0), N)
            mi, gr = P.min(0), np.maximum(np.ptp(P, 0), 1e-6)
            uv = np.stack([(x + U[:, 0] * k) / breit, 1 - (y + U[:, 1] * k) / hoch], 1)
            satz = np.concatenate([np.round((P - mi) / gr * 65535), np.round(np.clip(uv, 0, 1) * 65535), np.round(np.clip(N, -1, 1) * 127), np.round(np.clip(M, 0, 1) * 127)[:, None],
                                   np.round(np.clip(T[:, :3], -1, 1) * 127), np.where(T[:, 3:] < 0, -127, 127)], 1).astype(np.int64)
            ecken, index = np.unique(satz, axis=0, return_inverse=True)
            index = index.ravel()
            if len(ecken) > 65535:
                raise RuntimeError(f'{name}: zu viele Ecken für ein Netz.')
            block = ecken[:, 0:3].astype('<u2').tobytes() + ecken[:, 3:5].astype('<u2').tobytes() + ecken[:, 5:9].astype('i1').tobytes() + ecken[:, 9:13].astype('i1').tobytes() + index.astype('<u2').tobytes()
            block += b'\0' * (-len(block) % 4)
            netze.append(dict(n=name + ('.' + str(teil) if str(teil) else ''), e=len(ecken), i=len(index), o=ort, min=[round(float(q), 5) for q in mi], mass=[round(float(q), 5) for q in gr]))
            daten.append(block); ort += len(block)
    liste = json.dumps(dict(atlas=[breit, hoch], netze=netze), separators=(',', ':'), ensure_ascii=False).encode()
    liste += b' ' * (-len(liste) % 4)
    name = sammlung.name
    with open(os.path.join(web, name + '.bin'), 'wb') as f:
        f.write(b'MCD1' + np.uint32(len(liste)).tobytes() + liste + b''.join(daten))
    for was, feld, guete in zip(('farbe', 'relief', 'stoff'), (farbe, relief, stoff), sammlung.guete):
        webp(feld[::-1], os.path.join(web, f'{name}-{was}.webp'), guete, was == 'relief')
        if vorschau:
            Image.fromarray((np.clip(feld[::-1], 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(lager, f'atlas-{was}.png'))
    klein = lambda f: f.reshape(hoch // 16, 16, breit // 16, 16, -1).sum((1, 3))
    g = np.maximum(klein(belegt), 1e-6)
    f4 = np.concatenate([srgb(klein(linear * belegt[..., None]) / g), klein(stoff[..., 2:] * belegt[..., None]) / g], -1)[::-1]
    ziel = os.path.join(os.path.dirname(web), 'raum', 'modellfarben')
    os.makedirs(ziel, exist_ok=True)
    with open(os.path.join(ziel, name + '.bin'), 'wb') as f:
        f.write(np.array([breit // 16, hoch // 16], '<u2').tobytes() + (np.clip(f4, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    gr = {q: os.path.getsize(os.path.join(web, f'{name}{q}')) for q in ('.bin', '-farbe.webp', '-relief.webp', '-stoff.webp')}
    if os.environ.get('WERKSTATT_LISTE'):
        print('  ' + '  '.join(f'{n["n"]} {n["i"] // 3}/{n["e"]}' for n in netze))
    print(f'{len(modelle)} Modelle, {len(netze)} Netze, {sum(n["i"] for n in netze) // 3} Dreiecke, Atlas {breit} × {hoch}: ' + ', '.join(f'{q} {v / 1024:.0f} KB' for q, v in gr.items()) + f', zusammen {sum(gr.values()) / 1024:.0f} KB')
