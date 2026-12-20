// Backt das Licht der Räume in die Farben der Dreiecke und schreibt web/raum-<name>.bin.
//   node raum/backen.mjs            beide Räume, gute Qualität (etwa eine Minute)
//   node raum/backen.mjs kueche 40  nur die Küche, schnelle Vorschau mit 40 Strahlen
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { cpus } from 'node:os';
import { baum, macheSucher } from './strahlen.mjs';
import { LICHT } from './licht.mjs';
import { Bau } from '../src/gemeinsam/bau.js';
import { kreuz, einheit, zufall } from '../src/gemeinsam/form.js';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

if (!isMainThread) arbeiter(); else await haupt();

async function haupt() {
  const welche = process.argv[2] && isNaN(process.argv[2]) ? [process.argv[2]] : ['kueche', 'saal'];
  const strahlen = Number(process.argv.find((x, i) => i > 1 && !isNaN(x)) || 220);
  for (const name of welche) {
    const t0 = Date.now(), b = new Bau(), mod = await import(`./${name}.js`);
    mod[name](b);
    const L = LICHT[name], alle = b.dreiecke, stoffe = [...new Set(alle.map((d) => d[3]))], nr = new Map(stoffe.map((s, i) => [s, i]));
    const st = new Float32Array(new SharedArrayBuffer(stoffe.length * 32));
    stoffe.forEach((s, i) => st.set([lin(s.f[0]), lin(s.f[1]), lin(s.f[2]), s.leucht, s.art === 'metall' ? 1 : s.art === 'glanz' ? 2 : 0, s.rau], i * 8));
    const von = new Uint16Array(new SharedArrayBuffer(alle.length * 2)); alle.forEach((d, i) => { von[i] = nr.get(d[3]); });
    const normale = (d) => einheit(kreuz([d[1][0] - d[0][0], d[1][1] - d[0][1], d[1][2] - d[0][2]], [d[2][0] - d[0][0], d[2][1] - d[0][1], d[2][2] - d[0][2]]));
    const nn = new Float32Array(new SharedArrayBuffer(alle.length * 12)); alle.forEach((d, i) => nn.set(normale(d), i * 3));
    const B = baum(alle), suche = macheSucher(B), aus = [0, 0];
    // Nur behalten, was eine der Kameras überhaupt sehen kann
    const proben = [[0.34, 0.33, 0.33], [0.97, 0.015, 0.015], [0.015, 0.97, 0.015], [0.015, 0.015, 0.97], [0.49, 0.49, 0.02], [0.02, 0.49, 0.49], [0.49, 0.02, 0.49], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]];
    const gesehen = (d, n) => {
      if (!isFinite(n[0])) return false;
      for (const g of proben) {
        const p = [0, 1, 2].map((a) => d[0][a] * g[0] + d[1][a] * g[1] + d[2][a] * g[2] + n[a] * 0.002);
        for (const k of L.kameras) {
          const v = [k[0] - p[0], k[1] - p[1], k[2] - p[2]];
          if (v[0] * n[0] + v[1] * n[1] + v[2] * n[2] > 0 && !suche(p[0], p[1], p[2], v[0], v[1], v[2], 1, aus, true)) return true;
        }
      }
      return false;
    };
    // Punkte sammeln; gleiche Stelle, gleiche Richtung, gleicher Stoff = ein Punkt
    const pos = [], nor = [], sto = [], mit = [], map = new Map(), farbe = [];
    const ecke = (p, n, s, m) => {
      const k = p.map((x) => Math.round(x * 4000)).join() + '|' + n.map((x) => Math.round(x * 60)).join() + '|' + s;
      let i = map.get(k); if (i === undefined) { i = pos.length; map.set(k, i); pos.push(p); nor.push(n); sto.push(s); mit.push(m); } return i;
    };
    const dreh = (d, n, s) => { const m = [0, 1, 2].map((a) => (d[0][a] + d[1][a] + d[2][a]) / 3); return [ecke(d[0], n, s, m), ecke(d[1], n, s, m), ecke(d[2], n, s, m), n, s]; };
    let netz = alle.map((d) => [d, normale(d)]).filter(([, n]) => isFinite(n[0])).map(([d, n]) => dreh(d, n, nr.get(d[3])));
    // Teilen: eine Kante wird überall geteilt, wo sie vorkommt (keine Ritzen)
    const kante = (a, c) => { const x = pos[a].map((v) => Math.round(v * 4000)).join(), y = pos[c].map((v) => Math.round(v * 4000)).join(); return x < y ? x + '/' + y : y + '/' + x; };
    const teile = (will) => {
      const zu = new Set();
      for (const t of netz) for (let i = 0; i < 3; i++) { const a = t[i], c = t[(i + 1) % 3]; if (will(a, c)) zu.add(kante(a, c)); }
      if (!zu.size) return 0;
      const neu = [];
      for (const t of netz) {
        const [a, c, e, n, s] = t, P = (i) => pos[i], M = (i, j) => P(i).map((x, k) => (x + P(j)[k]) / 2);
        const ab = zu.has(kante(a, c)), bc = zu.has(kante(c, e)), ca = zu.has(kante(e, a)), D = (x, y, z) => neu.push(dreh([x, y, z], n, s));
        const A = P(a), C = P(c), E = P(e), z = ab + bc + ca;
        if (!z) { neu.push(t); continue; }
        if (z === 3) { const x = M(a, c), y = M(c, e), w = M(e, a); D(A, x, w); D(x, C, y); D(w, y, E); D(x, y, w); continue; }
        const dreh3 = ab ? (ca && !bc ? [E, A, C] : [A, C, E]) : bc ? [C, E, A] : [E, A, C];   // erste Kante ist geteilt
        const [X, Y, Z] = dreh3, m1 = X.map((x, k) => (x + Y[k]) / 2);
        if (z === 1) { D(X, m1, Z); D(m1, Y, Z); } else { const m2 = Y.map((x, k) => (x + Z[k]) / 2); D(X, m1, Z); D(m1, m2, Z); D(m1, Y, m2); }
      }
      netz = neu; return zu.size;
    };
    const weite = (a, c) => Math.hypot(pos[a][0] - pos[c][0], pos[a][1] - pos[c][1], pos[a][2] - pos[c][2]);
    while (teile((a, c) => weite(a, c) > 0.62));
    const sichtbar = netz.filter((t) => gesehen([pos[t[0]], pos[t[1]], pos[t[2]]], t[3]));
    netz = sichtbar; { const neu = netz.map((t) => [[pos[t[0]], pos[t[1]], pos[t[2]]], t[3], t[4]]); pos.length = nor.length = sto.length = mit.length = 0; map.clear(); netz = neu.map(([d, n, s]) => dreh(d, n, s)); }
    const arbeit = Array.from({ length: Math.max(1, cpus().length - 1) }, () => new Worker(new URL(import.meta.url), { workerData: { B, st, von, nn, name, strahlen } }));
    const rechne = async () => {
      const a = farbe.length, n = pos.length - a; if (!n) return;
      const ein = new Float32Array(new SharedArrayBuffer(n * 40)), raus = new Float32Array(new SharedArrayBuffer(n * 16)), zaehler = new Int32Array(new SharedArrayBuffer(4));
      for (let i = 0; i < n; i++) ein.set([...pos[a + i], ...nor[a + i], sto[a + i], ...mit[a + i]], i * 10);
      await Promise.all(arbeit.map((w) => new Promise((ok, f) => { w.once('message', ok); w.once('error', f); w.postMessage({ ein, raus, zaehler, n }); })));
      for (let i = 0; i < n; i++) farbe.push([raus[i * 4], raus[i * 4 + 1], raus[i * 4 + 2], raus[i * 4 + 3]]);
    };
    await rechne();
    for (const min of [0.3, 0.15, 0.075]) {            // feiner teilen, wo das Licht schnell wechselt (Schattenkanten)
      teile((a, c) => { const l = weite(a, c); if (l < min) return false; const x = farbe[a], y = farbe[c]; if (!x || !y) return false; if (x[3] || y[3]) return l > (x[3] !== y[3] ? 0.17 : 0.45); const h = (q) => Math.sqrt(0.3 * q[0] + 0.6 * q[1] + 0.1 * q[2]); return Math.abs(h(x) - h(y)) > (L.fein || 0.06); });
      await rechne();
    }
    arbeit.forEach((w) => w.terminate());
    // Punkte, die unter einem Möbel stecken, übernehmen die Farbe ihrer freien Nachbarn (sonst schwarze Zacken)
    netz = netz.filter((t) => !(farbe[t[0]][3] || farbe[t[1]][3] || farbe[t[2]][3]) || gesehen([pos[t[0]], pos[t[1]], pos[t[2]]], t[3]));
    for (let mal = 0; mal < 12; mal++) {
      const nachbar = new Map();
      for (const t of netz) for (let i = 0; i < 3; i++) if (farbe[t[i]][3]) { let q = nachbar.get(t[i]); if (!q) nachbar.set(t[i], (q = [])); for (let j = 1; j < 3; j++) { const c = farbe[t[(i + j) % 3]]; if (!c[3]) q.push(c); } }
      if (!nachbar.size) break;
      for (const [i, q] of nachbar) if (q.length) farbe[i] = [0, 1, 2].map((a) => (q.reduce((x, c) => x + c[a], 0) / q.length) * 0.82);
    }
    schreibe(name, netz, pos, farbe, sto, stoffe);
    console.log(`${name}: ${alle.length} Dreiecke, davon ${sichtbar.length} sichtbar → ${netz.length} gebacken in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}

function schreibe(name, netz, pos, farbe, sto, stoffe) {
  const neu = new Map(), vp = [], vc = [], ind = [];
  for (const t of netz) for (let i = 0; i < 3; i++) {
    const p = pos[t[i]], c = farbe[t[i]].slice(0, 3).map((x) => Math.max(0, Math.min(255, Math.round(srgb(x) * 255)))), m = stoffe[sto[t[i]]].muster;
    const k = p.map((x) => Math.round(x * 2000)).join() + '|' + c.map((x) => x >> 2).join() + '|' + m;       // fast gleiche Punkte zusammenlegen
    let j = neu.get(k); if (j === undefined) { j = vp.length; neu.set(k, j); vp.push(p); vc.push([...c, m]); }
    ind.push(j);
  }
  const min = [9e9, 9e9, 9e9], max = [-9e9, -9e9, -9e9];
  for (const p of vp) for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], p[a]); max[a] = Math.max(max[a], p[a]); }
  const nV = vp.length, nI = ind.length;
  const kopf = Buffer.alloc(40); kopf.writeUInt32LE(0x4d434e32, 0); kopf.writeUInt32LE(nV, 4); kopf.writeUInt32LE(nI, 8);
  for (let a = 0; a < 3; a++) { kopf.writeFloatLE(min[a], 16 + a * 4); kopf.writeFloatLE(max[a] - min[a], 28 + a * 4); }
  // Punkte stehen in der Reihenfolge ihres ersten Gebrauchs: der Abstand zum neuesten Punkt ist meist sehr klein
  const ebene = (werte, bytes) => { const n = werte.length, aus = Buffer.alloc(n * bytes); for (let i = 0; i < n; i++) for (let b = 0; b < bytes; b++) aus[b * n + i] = (werte[i] >>> (8 * b)) & 255; return aus; };
  let neuester = 0; const iz = ind.map((i) => { const d = neuester - i; if (!d) neuester++; return d; });
  const zick = (d, bits) => { const h = 1 << (bits - 1), m = (1 << bits) - 1; d = ((d + h) & m) - h; return (d << 1) ^ (d >> 31); };
  const teile = [kopf, ebene(iz, 3)];
  for (let a = 0; a < 3; a++) { let alt = 0; teile.push(ebene(vp.map((p) => { const q = Math.round(((p[a] - min[a]) / (max[a] - min[a])) * 16383), d = zick(q - alt, 16); alt = q; return d; }), 2)); }
  for (let a = 0; a < 4; a++) { let alt = 0; teile.push(ebene(vc.map((c) => { const d = zick(c[a] - alt, 8) & 255; alt = c[a]; return d; }), 1)); }
  const alles = Buffer.concat(teile);
  writeFileSync(new URL(`../web/raum-${name}.bin`, import.meta.url), alles);
  console.log(`  ${nV} Punkte, ${(alles.length / 1024).toFixed(0)} KB, gepackt ${(gzipSync(alles, { level: 9 }).length / 1024).toFixed(0)} KB`);
}

// ---------- Rechnen (in mehreren Arbeitern gleichzeitig) ----------
function arbeiter() {
  const { B, st, von, nn, name, strahlen } = workerData, L = LICHT[name], suche = macheSucher(B), aus = [0, 0], r = zufall(1 + Math.floor(Math.random() * 1e6));
  const env = L.himmel, lampen = L.lampen.map((l) => ({ ...l }));
  // Licht, das direkt von den Lampen auf einen Punkt fällt
  const direkt = (px, py, pz, nx, ny, nz, proben, ziel) => {
    let R = 0, G = 0, C = 0;
    for (const l of lampen) {
      let s = 0;
      for (let i = 0; i < proben; i++) {
        let x = l.ort[0] - px + (r() - 0.5) * 2 * l.radius, y = l.ort[1] - py + (r() - 0.5) * 2 * l.radius, z = l.ort[2] - pz + (r() - 0.5) * 2 * l.radius;
        const d2 = x * x + y * y + z * z, d = Math.sqrt(d2), c = (x * nx + y * ny + z * nz) / d; if (c <= 0) continue;
        if (!suche(px, py, pz, x / d, y / d, z / d, d - (l.frei ?? 0.12), aus, true)) s += c / (d2 + (l.weich ?? 0.15));
      }
      s = (s / proben) * l.staerke; R += s * l.farbe[0]; G += s * l.farbe[1]; C += s * l.farbe[2];
    }
    ziel[0] = R; ziel[1] = G; ziel[2] = C;
  };
  const D = [0, 0, 0], H = [0, 0, 0];
  // Wie hell ist es in Richtung d? (leucht: leuchtende Dinge mitzählen)
  const blick = (px, py, pz, dx, dy, dz, leucht, ziel) => {
    if (!suche(px, py, pz, dx, dy, dz, 60, aus, false)) { env(dx, dy, dz, ziel); return; }
    const t = aus[0], i = aus[1], s = von[i] * 8; let nx = nn[i * 3], ny = nn[i * 3 + 1], nz = nn[i * 3 + 2]; if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
    const hx = px + dx * t + nx * 0.003, hy = py + dy * t + ny * 0.003, hz = pz + dz * t + nz * 0.003;
    direkt(hx, hy, hz, nx, ny, nz, 1, H);
    const e = st[s + 3] * (leucht ? 1 : L.leuchtAnteil ?? 0.6), g = L.grund;
    for (let a = 0; a < 3; a++) ziel[a] = st[s + a] * (H[a] + g[a] * (0.75 + 0.25 * ny) + e * 2);
  };
  parentPort.on('message', ({ ein, raus, zaehler, n }) => {
    const Z = [0, 0, 0], g = (Math.sqrt(5) - 1) / 2;
    for (;;) {
      const a = Atomics.add(zaehler, 0, 64); if (a >= n) break;
      for (let i = a; i < Math.min(n, a + 64); i++) {
        const o = i * 10, nx = ein[o + 3], ny = ein[o + 4], nz = ein[o + 5], s = ein[o + 6] * 8;
        // ein Hauch zur Mitte des Dreiecks hin, damit der Punkt nicht in der Nachbarwand steckt
        const zx = ein[o + 7] - ein[o], zy = ein[o + 8] - ein[o + 1], zz = ein[o + 9] - ein[o + 2], zl = Math.hypot(zx, zy, zz) || 1, e = Math.min(0.012, zl * 0.2) / zl;
        const px = ein[o] + zx * e + nx * 0.004, py = ein[o + 1] + zy * e + ny * 0.004, pz = ein[o + 2] + zz * e + nz * 0.004;
        raus[i * 4 + 3] = suche(px, py, pz, nx, ny, nz, 0.14, aus, true) && zl > 0.05 ? 1 : 0;
        const metall = st[s + 4] === 1, glanz = st[s + 4] === 2, leucht = st[s + 3];
        let tx = Math.abs(nx) < 0.8 ? 1 : 0, ty = tx ? 0 : 1, tz = 0, c = tx * nx + ty * ny; tx -= nx * c; ty -= ny * c; tz = -nz * c; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
        const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
        let E = [0, 0, 0];
        const N = metall ? Math.ceil(strahlen / 3) : strahlen, r1 = r(), r2 = r();
        for (let k = 0; k < N; k++) {
          const u = (((k + 0.5) / N) + r1) % 1, v = (k * g + r2) % 1, q = Math.sqrt(u), w = v * 2 * Math.PI, x = q * Math.cos(w), y = q * Math.sin(w), z = Math.sqrt(1 - u);
          blick(px, py, pz, tx * x + bx * y + nx * z, ty * x + by * y + ny * z, tz * x + bz * y + nz * z, false, Z);
          for (let h = 0; h < 3; h++) E[h] += Z[h] / N;
        }
        direkt(px, py, pz, nx, ny, nz, metall ? 8 : 24, D);
        const F = [0, 0, 0];
        if (metall || glanz) {                     // Spiegelung, so wie die feste Kamera sie sieht
          const K = L.auge, vx = px - K[0], vy = py - K[1], vz = pz - K[2], vl = Math.hypot(vx, vy, vz), ix = vx / vl, iy = vy / vl, iz = vz / vl, cn = ix * nx + iy * ny + iz * nz;
          const rx = ix - 2 * cn * nx, ry = iy - 2 * cn * ny, rz = iz - 2 * cn * nz, rau = metall ? st[s + 5] : 0.16, M = metall ? Math.max(24, strahlen >> 1) : Math.max(10, strahlen >> 3), S = [0, 0, 0]; let m = 0;
          for (let k = 0; k < M; k++) {
            let x = rx + (r() + r() + r() - 1.5) * rau, y = ry + (r() + r() + r() - 1.5) * rau, z = rz + (r() + r() + r() - 1.5) * rau; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
            if (x * nx + y * ny + z * nz <= 0.01) continue;
            blick(px, py, pz, x, y, z, true, Z); m++; for (let h = 0; h < 3; h++) S[h] += Math.min(Z[h], 4);
          }
          const fr = metall ? 1 : 0.04 + 0.5 * (1 - Math.min(1, Math.abs(cn))) ** 5;
          for (let h = 0; h < 3; h++) F[h] = m ? (S[h] / m) * fr * (metall ? st[s + h] * 1.15 : 1) : 0;
        }
        for (let h = 0; h < 3; h++) {
          const alb = st[s + h], diff = (E[h] + D[h]) * alb * (metall ? 0.35 : 1);
          const x = (diff + F[h] + leucht * alb) * L.belichtung;
          raus[i * 4 + h] = x < 0.6 ? x : 0.6 + 0.4 * (1 - Math.exp(-(x - 0.6) / 0.4));       // Lichter weich auslaufen lassen
        }
      }
    }
    parentPort.postMessage('fertig');
  });
}
