// Strahlenverfolgung fürs Licht-Backen: schneller Suchbaum (BVH) über alle Dreiecke.
export function baum(dreiecke) {
  const n = dreiecke.length, idx = new Uint32Array(n), mitte = new Float32Array(n * 3), box = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    idx[i] = i; const d = dreiecke[i];
    for (let a = 0; a < 3; a++) { const lo = Math.min(d[0][a], d[1][a], d[2][a]), hi = Math.max(d[0][a], d[1][a], d[2][a]); box[i * 6 + a] = lo; box[i * 6 + 3 + a] = hi; mitte[i * 3 + a] = (lo + hi) / 2; }
  }
  const kn = [], info = [];
  const bau = (von, bis) => {
    const k = kn.length / 6; kn.push(1e9, 1e9, 1e9, -1e9, -1e9, -1e9); info.push(0, 0);
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = von; i < bis; i++) { const t = idx[i]; for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], box[t * 6 + a]); b[3 + a] = Math.max(b[3 + a], box[t * 6 + 3 + a]); c[a] = Math.min(c[a], mitte[t * 3 + a]); c[3 + a] = Math.max(c[3 + a], mitte[t * 3 + a]); } }
    for (let a = 0; a < 6; a++) kn[k * 6 + a] = b[a];
    const zahl = bis - von;
    if (zahl <= 4) { info[k * 2] = von; info[k * 2 + 1] = zahl; return k; }
    // bester Schnitt nach Oberfläche (16 Fächer)
    let best = 1e18, ba = -1, bs = 0; const N = 16;
    for (let a = 0; a < 3; a++) {
      const w = c[3 + a] - c[a]; if (w < 1e-7) continue;
      const fz = new Array(N).fill(0), fb = Array.from({ length: N }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
      for (let i = von; i < bis; i++) { const t = idx[i], f = Math.min(N - 1, Math.floor(((mitte[t * 3 + a] - c[a]) / w) * N)); fz[f]++; const q = fb[f]; for (let e = 0; e < 3; e++) { q[e] = Math.min(q[e], box[t * 6 + e]); q[3 + e] = Math.max(q[3 + e], box[t * 6 + 3 + e]); } }
      const fl = (q) => { const x = q[3] - q[0], y = q[4] - q[1], z = q[5] - q[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
      const plus = (q, r) => { for (let e = 0; e < 3; e++) { q[e] = Math.min(q[e], r[e]); q[3 + e] = Math.max(q[3 + e], r[3 + e]); } };
      const re = new Array(N).fill(0); let q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], z = 0;
      for (let f = N - 1; f > 0; f--) { plus(q, fb[f]); z += fz[f]; re[f] = fl(q) * z; }
      q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; z = 0;
      for (let f = 0; f < N - 1; f++) { plus(q, fb[f]); z += fz[f]; const k2 = fl(q) * z + re[f + 1]; if (z && z < zahl && k2 < best) { best = k2; ba = a; bs = c[a] + (w * (f + 1)) / N; } }
    }
    let m = von;
    if (ba >= 0) { let j = bis - 1; while (m <= j) { if (mitte[idx[m] * 3 + ba] < bs) m++; else { const t = idx[m]; idx[m] = idx[j]; idx[j] = t; j--; } } }
    if (m === von || m === bis) m = (von + bis) >> 1;
    bau(von, m); info[k * 2] = bau(m, bis); info[k * 2 + 1] = 0;
    return k;
  };
  bau(0, n);
  const geteilt = (A, q) => { const x = new A(new SharedArrayBuffer(q.length * A.BYTES_PER_ELEMENT)); x.set(q); return x; };
  const ecken = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) { const d = dreiecke[idx[i]]; for (let a = 0; a < 3; a++) { ecken[i * 9 + a] = d[0][a]; ecken[i * 9 + 3 + a] = d[1][a] - d[0][a]; ecken[i * 9 + 6 + a] = d[2][a] - d[0][a]; } }
  return { kn: geteilt(Float32Array, kn), info: geteilt(Int32Array, info), idx: geteilt(Uint32Array, idx), ecken: geteilt(Float32Array, ecken) };
}

/** Sucht den nächsten Treffer. Schreibt [t, Dreieck-Nummer] nach aus; irgendeiner = true reicht für Schatten. */
export function macheSucher({ kn, info, idx, ecken }) {
  const st = new Int32Array(96);
  return function suche(ox, oy, oz, dx, dy, dz, tmax, aus, irgendeiner) {
    const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12);
    let sp = 0, best = tmax, hit = -1; st[sp++] = 0;
    while (sp) {
      const k = st[--sp], q = k * 6;
      let a = (kn[q] - ox) * ix, b = (kn[q + 3] - ox) * ix, lo = a < b ? a : b, hi = a < b ? b : a;
      a = (kn[q + 1] - oy) * iy; b = (kn[q + 4] - oy) * iy; let l = a < b ? a : b, h = a < b ? b : a; if (l > lo) lo = l; if (h < hi) hi = h;
      a = (kn[q + 2] - oz) * iz; b = (kn[q + 5] - oz) * iz; l = a < b ? a : b; h = a < b ? b : a; if (l > lo) lo = l; if (h < hi) hi = h;
      if (hi < 0 || lo > hi || lo > best) continue;
      const zahl = info[k * 2 + 1];
      if (!zahl) { st[sp++] = info[k * 2]; st[sp++] = k + 1; continue; }
      for (let i = info[k * 2], e = i + zahl; i < e; i++) {
        const o = i * 9, ax = ecken[o + 3], ay = ecken[o + 4], az = ecken[o + 5], bx = ecken[o + 6], by = ecken[o + 7], bz = ecken[o + 8];
        const px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz;
        if (det > -1e-12 && det < 1e-12) continue;
        const f = 1 / det, sx = ox - ecken[o], sy = oy - ecken[o + 1], sz = oz - ecken[o + 2], u = f * (sx * px + sy * py + sz * pz);
        if (u < 0 || u > 1) continue;
        const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = f * (dx * qx + dy * qy + dz * qz);
        if (v < 0 || u + v > 1) continue;
        const t = f * (bx * qx + by * qy + bz * qz);
        if (t > 1e-5 && t < best) { best = t; hit = idx[i]; if (irgendeiner) { aus[0] = t; aus[1] = hit; return true; } }
      }
    }
    aus[0] = best; aus[1] = hit;
    return hit >= 0;
  };
}
