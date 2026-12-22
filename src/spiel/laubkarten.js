// Wo die Blätter, Zweige, Rosen und Grashalme eines Raums hinkommen: der rechnende Teil von laub.js. Nur Zahlen, nichts von Three.js: So rechnet es ein eigener Thread (auspacker.js), und im Spiel steht nichts still.
import { MUSTER } from '../gemeinsam/bau.js';
import { zufall } from '../gemeinsam/form.js';

export const { laub: LAUB, nadel: NADEL, bluete: BLUETE, gras: GRAS, rose: ROSE, baum: BAUM } = MUSTER;
export const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mal = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/** Senkrecht zu n, um den Winkel w gedreht */
function quer(n, w) { const a = eins(kreuz(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = kreuz(n, a), c = Math.cos(w), s = Math.sin(w); return plus(mal(a, c), b, s); }

/** Karten auf Dreiecken wachsen lassen. l: Liste aus { p: [neun Zahlen], m: Muster, c: [r, g, b] von 0 bis 1 }. frei: Hier darf kein Gras wachsen (x0, z0, x1, z1), denn dort geht man */
export function karten(l, frei, grenze = 5200) {
  const eltern = [], wo = new Map(), finde = (i) => { while (eltern[i] !== i) i = eltern[i] = eltern[eltern[i]]; return i; }, D = [], r = zufall(71), aus = { ort: [], ax: [], ay: [], farbe: [], feld: [] };
  for (const d of l) {      // Dreiecke, die sich einen Punkt teilen, gehören zum selben Stück: eine Krone, eine Tannenstufe, eine Blütenkugel
    const p = d.p, u = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], v = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], k = kreuz(u, v), f = Math.hypot(k[0], k[1], k[2]) / 2; if (f < 1e-8) continue;
    let st = -1; if (d.m !== GRAS) for (let e = 0; e < 3; e++) { const q = d.m + ',' + Math.round(p[e * 3] * 250) + ',' + Math.round(p[e * 3 + 1] * 250) + ',' + Math.round(p[e * 3 + 2] * 250); let i = wo.get(q); if (i === undefined) { i = eltern.length; eltern.push(i); wo.set(q, i); } if (st < 0) st = i; else eltern[finde(i)] = finde(st); }
    D.push({ ...d, u, v, n: mal(k, 0.5 / f), f, st });
  }
  const S = new Map(); for (const d of D) { if (d.st < 0) continue; const k = finde(d.st); let s = S.get(k); if (!s) S.set(k, (s = { m: d.m, f: 0, min: [9e9, 9e9, 9e9], max: [-9e9, -9e9, -9e9], l: [] })); s.f += d.f; s.l.push(d); for (let e = 0; e < 9; e++) { const a = e % 3; if (d.p[e] < s.min[a]) s.min[a] = d.p[e]; if (d.p[e] > s.max[a]) s.max[a] = d.p[e]; } }
  const stuecke = [...S.values()]; for (const s of stuecke) { s.mitte = s.min.map((x, a) => (x + s.max[a]) / 2); s.halb = s.min.map((x, a) => Math.max(1e-3, (s.max[a] - x) / 2)); s.r = Math.cbrt(s.halb[0] * s.halb[1] * s.halb[2]); s.g = s.m === ROSE ? Math.max(0.02, Math.min(s.r * 0.8, 0.036 + s.r * 0.11)) : s.m === NADEL ? Math.max(0.12, Math.min(0.8, Math.max(s.halb[0], s.halb[2]) * 0.62)) : s.m === BLUETE ? Math.max(0.045, s.r * 1.15) : Math.max(0.075, Math.min(0.62, s.r * 0.78)); s.zahl = s.m === BAUM ? 1 : s.m === ROSE ? Math.max(s.r > 0.06 ? 11 : s.r > 0.035 ? 8 : 6, Math.round(5.6 * (s.r / s.g) ** 2)) : s.f / (s.g * s.g * (s.m === NADEL ? 0.62 : s.m === BLUETE ? 0.95 : 0.62)); }
  stuecke.sort((a, b) => (b.m === BAUM) - (a.m === BAUM)); aus.baeume = stuecke.filter((s) => s.m === BAUM).length;      // ganze Bäume zuerst: Auf langsamen Geräten bleiben nur sie
  const summe = stuecke.reduce((a, s) => a + s.zahl, 0), knapp = Math.min(1, grenze / Math.max(1, summe)); if (knapp < 1) for (const s of stuecke) if (s.m !== ROSE && s.m !== BAUM) { s.g /= Math.sqrt(knapp); s.zahl *= knapp; }
  const karte = (o, ax, ay, c, feld, steht, k = 1) => { aus.ort.push(...o); aus.ax.push(...ax); aus.ay.push(...ay); aus.farbe.push(...c.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255)), Math.round(k * 200)); aus.feld.push(feld, steht); };
  const punkt = (d) => { let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; } return [d.p[0] + d.u[0] * a + d.v[0] * b, d.p[1] + d.u[1] * a + d.v[1] * b, d.p[2] + d.u[2] * a + d.v[2] * b]; };
  for (const s of stuecke) {
    if (s.m === BAUM) { const c = [0, 1, 2].map((a) => s.l.reduce((x, d) => x + d.c[a] * d.f, 0) / s.f), h = s.halb[1] * 1.04, b = h * (0.62 + 0.16 * r()); karte([s.mitte[0], s.min[1] + h, s.mitte[2]], [b, 0, 0], [0, h, 0], c.map((x) => x * 1.25), 10, 2, 0.9 + r() * 0.2); continue; }      // ein ganzer Baum: EINE Karte statt eines Kegels
    if (s.m === ROSE) {      // eine Kugel voller Rosen: Die Blüten schauen gleichmässig verteilt nach allen Seiten
      const n = s.zahl, w0 = r() * 6.28, aussen = 1.02 * Math.sqrt(Math.max(0.1, 1 - 0.61 * (s.g / s.r) ** 2)); for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, q = Math.sqrt(1 - y * y), w = w0 + i * 2.39996, v = [Math.cos(w) * q, y, Math.sin(w) * q]; let d = s.l[0], g = -9; for (const e of s.l) { const k = e.n[0] * v[0] + e.n[1] * v[1] + e.n[2] * v[2]; if (k > g) { g = k; d = e; } } const x = quer(v, r() * 6.28), k = kreuz(v, x), f = s.g * (0.9 + 0.2 * r()); karte(s.mitte.map((m, a) => m + v[a] * s.halb[a] * aussen), mal(x, f), mal(k, f), d.c, 8, 0, 0.94 + r() * 0.16); }
      continue;
    }
    const jede = s.f / Math.max(1, Math.round(s.zahl)); let rest = jede * r(); const gross = s.m === LAUB && s.r > 0.2 ? stuecke.filter((q) => q !== s && q.m === LAUB && Math.hypot(...q.mitte.map((x, a) => x - s.mitte[a])) < q.r + s.r) : [];
    for (const d of s.l) { rest -= d.f; while (rest <= 0) { rest += jede; const p = punkt(d), g = s.g * (0.78 + 0.44 * r());
      if (gross.some((q) => q.mitte.reduce((a, x, i) => a + ((p[i] - x) / q.halb[i]) ** 2, 0) < 0.72)) continue;      // steckt im Innern einer Nachbarkugel: sieht niemand
      if (s.m === NADEL) { let t = plus([0, -1, 0], d.n, d.n[1]); if (Math.hypot(...t) < 0.1) t = quer(d.n, r() * 6.28); t = eins(plus(eins(t), quer(d.n, r() * 6.28), 0.22)); const hebt = 0.16 + r() * 0.3, y = eins(plus(t, d.n, hebt)), x = eins(kreuz(y, d.n)); karte(plus(plus(p, y, g * 0.28), d.n, g * 0.05), mal(x, g * 0.6), mal(y, g * 0.62), d.c, r() < 0.5 ? 2 : 3, 1, 0.86 + r() * 0.3); }
      else { const n = eins(plus(d.n, quer(d.n, r() * 6.28), s.m === BLUETE ? 0.3 * r() : 0.85 * r())), x = quer(n, r() * 6.28), y = kreuz(n, x), f = s.m === BLUETE ? (s.r > 0.075 ? 6 : 7) : s.r > 0.32 ? (r() < 0.6 ? 0 : 1) : r() < 0.3 ? 0 : 1; karte(plus(p, d.n, g * (s.m === BLUETE ? 0.06 : 0.1 + 0.12 * r())), mal(x, g * 0.62), mal(y, g * 0.62), d.c, f, 0, 0.86 + r() * 0.3); } } }
  }
  // Rasen: Büschel, nur wo niemand geht, nah am Haus dichter
  const wiese = D.filter((d) => d.m === GRAS && d.n[1] > 0.8); if (wiese.length && frei) { const [x0, z0, x1, z1] = frei, abstand = (p) => Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(z0 - p[2], 0, p[2] - z1)); let rest = 0.1, n = 0;
    for (const d of wiese) { rest -= d.f; while (rest <= 0 && n < 1500) { rest += 0.13; const p = punkt(d), a = abstand(p); if (a < 0.12 || a > 11 || r() > 1.15 - a * 0.085) continue; const g = (0.07 + 0.1 * r()) * (1 + a * 0.05), w = r() * 3.14, f = r() < 0.8 ? 4 : 5; n++; for (const q of [w, w + 1.6]) karte([p[0], p[1] + g * 0.94, p[2]], [Math.cos(q) * g, 0, Math.sin(q) * g], [0, g, 0], d.c, f, 1, 1.02 + r() * 0.25); } } }
  return aus.ort.length ? aus : null;
}
/** Alle Karten eines gebackenen Raums als fertige Listen, oder null, wenn dort nichts wächst. n: die Dreiecke (raumdatei.js), lage: Ort und Mass ihres Rasters, raum: Masse des Raums (dort wächst kein Gras) */
export function raumlaub(n, { ort: o, mass: s }, raum) {
  const { ind: i, pos: p, farbe: f } = n, l = [];
  for (let k = 0; k < i.length; k += 3) { const v = i[k], m = f[v * 4 + 3] & 63; if (m < LAUB || (m > GRAS && m !== ROSE && m !== BAUM)) continue; const q = [], c = [0, 0, 0]; for (let e = 0; e < 3; e++) { const w = i[k + e]; q.push((p[w * 3] / 65535) * s[0] + o[0], (p[w * 3 + 1] / 65535) * s[1] + o[1], (p[w * 3 + 2] / 65535) * s[2] + o[2]); for (let a = 0; a < 3; a++) c[a] += f[w * 4 + a] / 765; } l.push({ p: q, m, c }); if (m === BAUM) i[k + 1] = i[k + 2] = v; }      // Den Kegel selbst sieht man nicht mehr: Er sagt nur, wo der Baum steht
  const aus = l.length ? karten(l, [raum.x0 - 0.1, raum.z0 - 0.1, raum.x1 + 0.1, raum.z1 + 0.1]) : null; return aus && { ort: new Float32Array(aus.ort), ax: new Float32Array(aus.ax), ay: new Float32Array(aus.ay), farbe: new Uint8Array(aus.farbe), feld: new Float32Array(aus.feld), baeume: aus.baeume || 0 };
}
