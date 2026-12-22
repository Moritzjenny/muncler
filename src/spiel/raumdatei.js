// Liest die Datei eines gebackenen Raums: das Gegenstück zu «schreibe» und «moebelblock» in raum/backen.mjs. Hier wird nur gerechnet, nichts kommt von Three.js: So tut es ein eigener Thread (auspacker.js),
// und das Bild steht nicht still, während nebenbei ein neuer Ort dazukommt. Bis zu einer Zwanzigstelsekunde je Ort war das. Aufgestellt werden die Räume in raum.js (raumAusDatei).
import { raumlaub } from './laubkarten.js';

const zack = (z) => (z >>> 1) ^ -(z & 1);
/** Die Ecken eines Dreiecks stehen als Abstand zur neusten Ecke da, in drei Spuren zu je einem Byte */
function ecken(B, o, nI) { const ind = new Uint32Array(nI); let neu = 0; for (let i = 0; i < nI; i++) { const d = B[o + i] | (B[o + nI + i] << 8) | (B[o + 2 * nI + i] << 16); ind[i] = neu - d; if (!d) neu++; } return ind; }
/** Liest Spur um Spur: je Ecke der Unterschied zur vorigen, ein oder zwei Byte breit. je: So viele Zahlen gehören zu einer Ecke, spuren: so viele davon stehen in der Datei */
function spuren(B, o, nV, ziel, je, zahl, weit) {
  for (let a = 0; a < zahl; a++) { let alt = 0; if (weit) { for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i] | (B[o + nV + i] << 8))) & 65535; ziel[i * je + a] = alt; } o += nV * 2; } else { for (let i = 0; i < nV; i++) { alt = (alt + zack(B[o + i])) & 255; ziel[i * je + a] = alt; } o += nV; } } return ziel;      // Uint8 in Int8: Zahlen über 127 werden von selbst negativ
}

/** Alles aus der Datei eines Raums, fertig zum Aufstellen. licht: { sonne } aus der Hauptdatei desselben Raums, denn was nur die Ich-Sicht sieht, hat keine eigenen Lichtdaten. masse: der Grundriss des Raums, für den Rasen.
 *  schrift: Der Schriftzug an der Wand kommt ganz ans Ende der Liste, damit man ihn ausblenden kann (netz.ohne: bis dahin) */
export function raumLesen(puffer, { licht = null, masse = null, schrift = false } = {}) {
  const k = new DataView(puffer), B = new Uint8Array(puffer); if (k.getUint32(0, true) !== 0x4d434e35) throw new Error('Raumdatei kaputt oder veraltet: node raum/backen.mjs');
  const nV = k.getUint32(4, true), nI = k.getUint32(8, true), f = (o) => k.getFloat32(o, true), z = 65535 / (k.getUint32(12, true) || 16383), lage = { ort: [f(16), f(20), f(24)], mass: [f(28) * z, f(32) * z, f(36) * z] }, netz = { ind: ecken(B, 40, nI) };      // z: So fein sind die Orte gerastert: 14 Bit, im Freien 16
  let o = 40 + nI * 3; netz.pos = spuren(B, o, nV, new Uint16Array(nV * 3), 3, 3, true); o += nV * 6; netz.farbe = spuren(B, o, nV, new Uint8Array(nV * 4), 4, 4); o += nV * 4; netz.richtung = spuren(B, o, nV, new Int8Array(nV * 4), 4, 4); o += nV * 4;      // die vierte Zahl der Richtung: wie frei die Sonne hierher scheint
  // Danach: was das Spiel sonst über das Licht wissen muss (Lampen, Sonne, Lichthöfe), als Text, dann die Lichtproben. Siehe lichtdaten in raum/backen.mjs
  const text = k.getUint32(o, true); let schein = null, rundum = null; o += 4;
  if (text) { schein = JSON.parse(new TextDecoder().decode(B.subarray(o, o + text))); o += text; const { n } = schein.sonden, zahl = n[0] * n[1] * n[2] * 12; schein.sonden.werte = new Int16Array(puffer.slice(o, o + zahl * 2)); o += zahl * 2; const [b, h] = schein.spiegel; rundum = { b, h, d: farbbild(B.subarray(o, o + b * h * 3), b * h) }; o += b * h * 3; }
  const so = (schein || licht)?.sonne, unbekannt = !schein && !licht; netz.sonnig = sonnige(netz, lage, so, unbekannt); ordne(netz); const moebel = moebelLesen(k, B, o, lage, so, unbekannt), laub = masse && raumlaub(netz, lage, masse); if (schrift) netz.ohne = ordne(netz, schriftzug(netz, lage));
  return { ...lage, netz, moebel, schein, rundum, laub };
}
function farbbild(d, n) { const f = new Uint8Array(n * 4).fill(255); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) f[i * 4 + a] = d[i * 3 + a]; return f; }
/** Die Möbel aus Blender hinten in der Datei: je Sammlung ein Netz im Raster des Raums */
function moebelLesen(k, B, o, lage, so, unbekannt) {
  const aus = [], zahl = k.getUint32(o, true); o += 4;
  for (let q = 0; q < zahl; q++) {
    const lang = k.getUint32(o, true), name = new TextDecoder().decode(B.subarray(o + 4, o + 4 + lang)).trim(), nV = k.getUint32(o + 4 + lang, true), nI = k.getUint32(o + 8 + lang, true), n = { name, ind: ecken(B, (o += 12 + lang), nI) }; o += nI * 3;
    n.pos = spuren(B, o, nV, new Uint16Array(nV * 3), 3, 3, true); o += nV * 6; n.uv = spuren(B, o, nV, new Uint16Array(nV * 2), 2, 2, true); o += nV * 4; n.richtung = spuren(B, o, nV, new Int8Array(nV * 4), 4, 4); o += nV * 4; n.tangente = spuren(B, o, nV, new Int8Array(nV * 4), 4, 4); o += nV * 4;
    n.farbe = spuren(B, o, nV, new Uint8Array(nV * 4), 4, 3); o += nV * 3; n.ton = spuren(B, o, nV, new Uint8Array(nV * 4), 4, 3); o += nV * 3; n.sonnig = sonnige(n, lage, so, unbekannt); ordne(n); aus.push(n);
  } return aus;
}
/** Auf welche Dreiecke kann je Sonne fallen? Eine 1 je Dreieck, das in der Bahn eines Fensters liegt und der Sonne zugewandt ist */
function sonnige({ ind: i, pos: p, richtung: r }, { ort: o, mass: s }, so, unbekannt) {
  const n = i.length / 3, aus = new Uint8Array(n); if (unbekannt) return aus.fill(1); if (!so) return aus;
  const [sx, sy, sz] = so.zur, kx = s[0] / 65535, ky = s[1] / 65535, kz = s[2] / 65535, F = so.fenster.slice(0, 4).map((f) => ({ x: f.achse === 'x', bei: f.bei, von: f.von, bis: f.bis, unten: f.y[0], oben: f.y[1] }));
  for (let k = 0; k < n; k++) {
    let frei = false, vorn = false; for (let e = 0; e < 3; e++) { const v = i[k * 3 + e] * 4; if (r[v + 3] > 0) frei = true; if (r[v] * sx + r[v + 1] * sy + r[v + 2] * sz > -40) vorn = true; } if (!frei || !vorn) continue;      // −40 von 127: Das Relief kann eine Fläche noch zur Sonne kippen
    for (const f of F) {
      let u0 = 1e9, u1 = -1e9, h0 = 1e9, h1 = -1e9, t1 = -1e9; for (let e = 0; e < 3; e++) { const v = i[k * 3 + e] * 3, x = p[v] * kx + o[0], y = p[v + 1] * ky + o[1], z = p[v + 2] * kz + o[2], t = (f.bei - (f.x ? x : z)) / (f.x ? sx : sz), u = (f.x ? z : x) + (f.x ? sz : sx) * t, h = y + sy * t; u0 = Math.min(u0, u); u1 = Math.max(u1, u); h0 = Math.min(h0, h); h1 = Math.max(h1, h); t1 = Math.max(t1, t); }
      const w = 0.01 + 0.01 * Math.max(0, t1); if (t1 >= 0 && u1 > f.von - w && u0 < f.bis + w && h1 > f.unten - w && h0 < f.oben + w) { aus[k] = 1; break; }
    }
  }
  return aus;
}
/** Ordnet die Dreiecke nach Muster, damit jedes seinen eigenen Werkstoff bekommt: gruppen sind { ab, zahl, muster, sonne }. dazu(nr): Diese kommen ganz ans Ende. Liefert, wo sie beginnen */
function ordne(n, dazu = null) {
  const { ind: i, farbe: f, sonnig } = n, zahlen = i.length / 3, topf = new Uint8Array(zahlen), zahl = new Uint32Array(257), neu = new Uint32Array(i.length), sonnigNeu = new Uint8Array(zahlen);
  for (let k = 0; k < zahlen; k++) zahl[(topf[k] = (f[i[k * 3] * 4 + 3] & 63) + (sonnig[k] ? 64 : 0) + (dazu?.(k) ? 128 : 0)) + 1]++;
  for (let a = 0; a < 256; a++) zahl[a + 1] += zahl[a]; const ab = zahl.slice();
  for (let k = 0; k < zahlen; k++) { const z = zahl[topf[k]]++, o = z * 3; neu[o] = i[k * 3]; neu[o + 1] = i[k * 3 + 1]; neu[o + 2] = i[k * 3 + 2]; sonnigNeu[z] = sonnig[k]; }
  n.ind = neu; n.sonnig = sonnigNeu; n.gruppen = []; for (let a = 0; a < 256; a++) if (ab[a + 1] > ab[a]) n.gruppen.push({ ab: ab[a] * 3, zahl: (ab[a + 1] - ab[a]) * 3, muster: a & 63, sonne: !!(a & 64) }); return ab[128] * 3;
}
/** Schriftzug und Ente über dem Eingang im Saal des Finales: alles ohne Holzmaserung in diesem Bereich, ohne die goldene Leiste am Balken */
function schriftzug({ ind: i, pos: p, farbe: f }, { ort: o, mass: s }) {
  const ort = (v) => [(p[v * 3] / 65535) * s[0] + o[0], (p[v * 3 + 1] / 65535) * s[1] + o[1], (p[v * 3 + 2] / 65535) * s[2] + o[2]];
  return (k) => { if (f[i[k * 3] * 4 + 3] & 63) return false; const d = [ort(i[k * 3]), ort(i[k * 3 + 1]), ort(i[k * 3 + 2])]; return d.every(([x, y, z]) => z > -3.59 && z < -3.2 && y > 2.29 && Math.abs(x) < (y < 2.72 ? 1.39 : 0.66)) && !d.every(([, y]) => y > 3 && y < 3.05); };
}
/** Alle Speicherblöcke, die in diesen Daten stecken: Ein Thread gibt sie weiter, statt sie zu kopieren */
export function bloecke(was, aus = new Set()) { if (ArrayBuffer.isView(was)) aus.add(was.buffer); else if (was && typeof was === 'object') for (const x of Object.values(was)) bloecke(x, aus); return [...aus]; }
