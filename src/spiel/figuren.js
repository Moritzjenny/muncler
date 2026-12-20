// Köche, Gäste, Pianist und Hummer. Alles kantig aus dem Modellbaukasten, bewegt nur mit Rechnung:
// Ziele für Arme, Beine, Kopf und Hut kommen aus dem Zustand, dazwischen sitzen Federn. Darum schlenkern
// die Glieder, wenn jemand gerempelt, getragen oder geworfen wird.
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { FARBEN } from '../gemeinsam/daten.js';
import { bauen } from './stoffe.js';
import { F } from '../../raum/farben.js';

const WEISS = stoff(0xfaf3e8), KNOPF = stoff(0xe8a92c, { art: 'glanz' }), AUGE = stoff(0x1c1514, { art: 'glanz' }), SCHUH = stoff(0x2c2526, { art: 'glanz' }), MUND = stoff(0x7c2320), ZUNGE = stoff(0xd9605a), ZAHN = stoff(0xfffaf0);
const dunkler = (h, f) => { const c = [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map((x) => Math.min(1, x * f)); return stoff(c); };
const PI = Math.PI;

// ---------- Einzelteile ----------
function nase(b, haut, g = 1) { b.bei(0, 0.205, 0.262, () => { b.mit(dunkler(haut, 1.04)); const f = stoff(haut).f; b.mit(stoff([Math.min(1, f[0] * 1.02), f[1] * 0.78, f[2] * 0.72])); b.mass(1.05, 0.92, 1); b.kugel(0.066 * g, 1, 0.03, 4); }); }
function locken(b, f, dicht = 1, unten = 0) {
  for (const s of [-1, 1]) for (const [x, y, z, r] of [[0.235, 0.2, -0.02, 0.088], [0.225, 0.1, 0.0, 0.08], [0.205, 0.27, -0.08, 0.075], [0.19, 0.13, -0.13, 0.09], [0.2, 0.02, -0.07, 0.07]]) b.bei(x * s, y + unten, z, () => { b.mit(stoff(f)); b.kugel(r * dicht, 1, 0.12, Math.round(x * 900 + y * 100)); });
  for (const [x, y, z, r] of [[0, 0.12, -0.22, 0.12], [0.09, 0.2, -0.2, 0.1], [-0.09, 0.2, -0.2, 0.1], [0.07, 0.03, -0.19, 0.09], [-0.07, 0.03, -0.19, 0.09]]) b.bei(x, y + unten, z, () => { b.mit(stoff(f)); b.kugel(r * dicht, 1, 0.12, Math.round(x * 500 + 90)); });
}
function schnauz(b, f, art) {
  b.mit(stoff(f));
  const g = { gross: 1.25, mittel: 1, klein: 0.8 }[art] || 1;
  for (const s of [-1, 1]) b.rohr([[0, 0.135, 0.27], [s * 0.06 * g, 0.115, 0.285], [s * 0.125 * g, 0.105, 0.245], [s * 0.175 * g, 0.13, 0.2], [s * 0.185 * g, 0.175, 0.2]], [0.03 * g, 0.044 * g, 0.034 * g, 0.018 * g, 0.006], 6);
}
function auge(b, s) { b.bei(s * 0.085, 0.262, 0.232, () => { b.mit(AUGE); b.mass(0.8, 1.35, 0.5); b.kugel(0.026, 1, 0); b.mit(ZAHN); b.bei(0.009, 0.01, 0.022, () => b.kugel(0.0075, 0, 0)); }); }
function braue(b, f) { b.mit(stoff(f)).rohr([[-0.05, -0.008, 0], [0, 0.012, 0.012], [0.05, -0.004, 0]], [0.009, 0.019, 0.01], 5); }
function kopfform(b, haut, breit = 1) { b.mit(stoff(haut)); b.bei(0, 0.16, 0, () => { b.mass(1.02 * breit, 0.93, 0.97); b.kugel(0.262, 1, 0.025, 11); }); for (const s of [-1, 1]) b.bei(s * 0.262 * breit, 0.165, 0.02, () => { b.mass(0.6, 1, 0.8); b.kugel(0.055, 1, 0.04, 3); }); }
function muetze(b, band) {
  b.mit(stoff(band)).dreh([[0.212, 0], [0.222, 0.004], [0.224, 0.056], [0.214, 0.06]], 14); b.mit(WEISS).dreh([[0.2, -0.02], [0.205, 0.0]], 14); b.dreh([[0.214, 0.058], [0.222, 0.12]], 14);
  const n = 8; for (let i = 0; i < n; i++) { const w = (i / n) * PI * 2 + 0.2; b.bei(Math.cos(w) * 0.165, 0.2, Math.sin(w) * 0.165, () => { b.mass(1, 1.05, 1); b.kugel(0.125, 1, 0.06, i + 2); }); }
  b.bei(0, 0.235, 0, () => { b.mass(1.25, 0.72, 1.25); b.kugel(0.17, 1, 0.05, 5); });
}
function schuh(b, hose, kurz = 0.24) { b.mit(hose).dreh([[0.075, -kurz], [0.092, -kurz + 0.05], [0.1, 0.02]], 8, { boden: true, deckel: true }); b.mit(SCHUH).bei(0, -kurz - 0.035, 0.035, () => { b.mass(0.78, 0.62, 1.15); b.kugel(0.1, 1, 0.03, 2); }); }
function arm(b, aermel, haut, lang = 0.25) { b.mit(aermel).rohr([[0, 0.02, 0], [0, -0.1, 0.01], [0, -lang, 0.02]], [0.082, 0.078, 0.07], 8); b.mit(aermel).bei(0, 0, 0, () => b.kugel(0.085, 1, 0.02)); b.mit(stoff(haut)).bei(0, -lang - 0.045, 0.025, () => { b.mass(1, 1.05, 0.95); b.kugel(0.07, 1, 0.05, 6); }); b.bei(0.045, -lang - 0.02, 0.06, () => b.kugel(0.03, 0, 0)); }
function schleife(b, f, g = 1) { b.mit(stoff(f)); for (const s of [-1, 1]) { b.in(() => { b.mass(s * g, g, g); b.weg([[0.012, 0.012, 0], [0.1, 0.055, 0.012], [0.105, -0.05, 0.012], [0.012, -0.015, 0]], [0, 0, -1]); b.weg([[0.012, 0.012, 0], [0.1, 0.055, 0.012], [0.105, -0.05, 0.012], [0.012, -0.015, 0]], [0, 0, 1]); b.weg([[0.0, -0.005, 0], [0.05, -0.15, 0.015], [0.09, -0.13, 0.01], [0.02, 0.0, 0]], [0, 0, -1]); b.weg([[0.0, -0.005, 0], [0.05, -0.15, 0.015], [0.09, -0.13, 0.01], [0.02, 0.0, 0]], [0, 0, 1]); }); } b.kugel(0.026 * g, 1, 0.05); }

const FARBIG = (h) => (typeof h === 'number' ? stoff(h) : h);

/** Baut die Einzelteile eines Kochs */
function koch(nr) {
  const f = FARBEN[nr], hosenstoff = stoff(0xe9e1d6), sch = stoff(f.schuerze), tuch = f.schuerze;
  return {
    haut: f.haut, haar: f.haar, beine: 0.3,
    rumpf: (b) => {
      b.mit(WEISS); b.dreh([[0.2, -0.04], [0.285, 0.03], [0.312, 0.15], [0.285, 0.29], [0.2, 0.42], [0.11, 0.49]], 12, { boden: true, deckel: true });
      b.mit(sch).dreh([[0.335, -0.11], [0.325, 0.0], [0.322, 0.13], [0.3, 0.165]], 12, { start: PI * 1.5 - PI * 0.82, bogen: PI * 1.64 }); b.dreh([[0.3, 0.165], [0.335, -0.11]].reverse().map(([r, y]) => [r - 0.004, y]), 12, { start: PI * 1.5 - PI * 0.82, bogen: PI * 1.64 });
      b.mit(stoff(stoff(tuch).f.map((c) => c * 0.8))).dreh([[0.325, 0.12], [0.33, 0.13], [0.326, 0.17], [0.3, 0.178]], 12);
      b.bei(0, 0.145, -0.335, () => { b.drehY(PI); schleife(b, tuch, 1.25); });
      for (const x of [-0.055, 0.055]) for (const [y, z] of [[0.235, 0.297], [0.32, 0.262]]) b.bei(x, y, z, () => { b.mit(KNOPF); b.mass(1, 1, 0.6); b.kugel(0.02, 1, 0); });
      b.mit(sch).dreh([[0.2, 0.375], [0.235, 0.4], [0.225, 0.45], [0.14, 0.5]], 12); b.bei(0, 0.385, 0.235, () => { b.drehX(-0.35); schleife(b, tuch, 0.95); });
    },
    kopf: (b) => { kopfform(b, f.haut); nase(b, f.haut); locken(b, f.haar, 1); schnauz(b, f.haar, f.bart); if (f.brille) brille(b); },
    hut: (b) => muetze(b, f.schuerze), hutOrt: [0, 0.335, -0.02],
    arm: (b) => arm(b, WEISS, f.haut), bein: (b) => schuh(b, hosenstoff),
  };
}
function brille(b, farbe = 0x2a1d1a) { b.mit(stoff(farbe, { art: 'glanz' })); for (const s of [-1, 1]) { const r = []; for (let i = 0; i <= 10; i++) r.push([s * 0.088 + Math.cos((i / 10) * PI * 2) * 0.052, 0.258 + Math.sin((i / 10) * PI * 2) * 0.052, 0.262]); b.rohr(r, 0.008, 4, false); b.rohr([[s * 0.14, 0.262, 0.258], [s * 0.25, 0.265, 0.08]], 0.007, 4); } b.rohr([[-0.036, 0.262, 0.268], [0.036, 0.262, 0.268]], 0.008, 4); }
function monokel(b) { const r = []; for (let i = 0; i <= 12; i++) r.push([0.09 + Math.cos((i / 12) * PI * 2) * 0.06, 0.258 + Math.sin((i / 12) * PI * 2) * 0.06, 0.262]); b.mit(F.gold).rohr(r, 0.01, 5, false); b.rohr([[0.14, 0.22, 0.25], [0.17, 0.12, 0.23], [0.16, 0.0, 0.2]], 0.005, 4); }

// Gäste: Haut, Haare, Kleider und ein paar Extras
const GAST = {
  baron: { haut: 0xf6c3a0, haar: 0xf4eee6, anzug: 0x2b2527, weste: 0xe9d3a8, fliege: 0x9c1f2c, bart: 'gross', glatze: true, monokel: true },
  madame: { haut: 0xf5c4a4, haar: 0xa9a2a3, kleid: 0x9c2336, dutt: true, perlen: true, dame: true },
  direktor: { haut: 0xeab58c, haar: 0x2c201c, anzug: 0x2b2f45, weste: 0xf5ece0, fliege: 0xc9242c, kurz: true },
  graefin: { haut: 0xf7cdb0, haar: 0xd9b25c, kleid: 0xb02535, hut: 0xb02535, perlen: true, dame: true },
  monsieur: { haut: 0xf1b98f, haar: 0x5d3a28, anzug: 0x5a2a3c, weste: 0xd9b36a, fliege: 0x2f6b4b, bart: 'gross', kurz: true },
  tante: { haut: 0xf5c7a8, haar: 0xd8d2cf, kleid: 0x3e6b58, lockig: true, brille: true, perlen: true, dame: true },
  professor: { haut: 0xf3c19d, haar: 0xefe9df, anzug: 0x5d4632, weste: 0x8a9a5c, fliege: 0x3f5f9c, lockig: true, brille: true, bart: 'mittel', glatze: true },
  signora: { haut: 0xc98a5e, haar: 0x1f1719, kleid: 0xc08a24, dutt: true, perlen: true, dame: true },
  kritiker: { haut: 0xf6c3a0, haar: 0xfaf6ef, anzug: 0x1f1b1d, weste: 0xfaf3e8, fliege: 0x8a1a24, bart: 'gross', glatze: true, monokel: true, streng: true },
  pianist: { haut: 0xf0bd95, haar: 0x241a19, anzug: 0x231f22, weste: 0xfaf3e8, fliege: 0x231f22, bart: 'mittel', lockig: true },
};
function gast(art) {
  const g = GAST[art] || GAST.baron, haar = stoff(g.haar), stoffA = stoff(g.anzug ?? g.kleid);
  return {
    haut: g.haut, haar: g.haar, beine: 0.32, gast: true, streng: g.streng,
    rumpf: (b) => {
      if (g.dame) {
        b.mit(stoffA).dreh([[0.34, -0.2], [0.315, 0.0], [0.25, 0.17], [0.265, 0.29], [0.2, 0.41], [0.12, 0.47]], 12, { boden: true, deckel: true, welle: 0.04 });
        b.mit(stoff(stoff(g.kleid).f.map((c) => c * 0.72))).dreh([[0.255, 0.16], [0.262, 0.17], [0.262, 0.2], [0.25, 0.21]], 12); b.mit(stoff(g.haut)).dreh([[0.205, 0.405], [0.15, 0.465], [0.1, 0.5]], 12);
      } else {
        b.mit(stoffA).dreh([[0.21, -0.06], [0.295, 0.03], [0.315, 0.15], [0.29, 0.29], [0.21, 0.41], [0.12, 0.48]], 12, { boden: true, deckel: true });
        b.mit(stoff(g.weste)); b.dreh([[0.3, 0.02], [0.321, 0.15], [0.296, 0.29], [0.216, 0.41]], 4, { start: PI * 1.5 - 0.42, bogen: 0.84 }); for (const y of [0.1, 0.19, 0.28]) b.bei(0, y, 0.318 - Math.max(0, y - 0.15) * 0.22, () => { b.mit(KNOPF); b.mass(1, 1, 0.5); b.kugel(0.016, 1, 0); });
        b.mit(stoff(stoffA.f.map((c) => Math.min(1, c * 1.5 + 0.03)))); for (const s of [-1, 1]) b.weg([[s * 0.1, 0.42, 0.205], [s * 0.21, 0.36, 0.19], [s * 0.1, 0.12, 0.315]], [0, 0.2, -1]);
        b.mit(WEISS).dreh([[0.13, 0.43], [0.125, 0.5]], 10); b.bei(0, 0.43, 0.205, () => schleife(b, g.fliege, 0.85));
      }
      if (g.perlen) for (let i = 0; i < 11; i++) { const w = PI * 0.08 + (i / 10) * PI * 0.84; b.bei(Math.cos(w) * 0.175, 0.425 - Math.sin(w) * 0.04, Math.sin(w) * 0.185, () => b.mit(F.weiss).kugel(0.021, 1, 0)); }
    },
    kopf: (b) => {
      kopfform(b, g.haut, g.dame ? 0.96 : 1); nase(b, g.haut, g.dame ? 0.78 : 1);
      if (g.glatze) { for (const s of [-1, 1]) for (const [x, y, z, r] of [[0.235, 0.2, -0.03, 0.085], [0.225, 0.1, -0.02, 0.085], [0.17, 0.13, -0.15, 0.09]]) b.bei(x * s, y, z, () => b.mit(haar).kugel(r, 1, 0.12, Math.round(x * 100))); b.bei(0, 0.1, -0.2, () => b.mit(haar).kugel(0.1, 1, 0.1)); } else if (g.dutt) { b.mit(haar); b.bei(0, 0.22, -0.045, () => { b.mass(1.06, 1, 1); b.kugel(0.262, 1, 0.04, 9); }); b.bei(0, 0.46, -0.1, () => b.kugel(0.13, 1, 0.08, 3)); for (const s of [-1, 1]) b.bei(s * 0.2, 0.31, 0.07, () => b.kugel(0.09, 1, 0.08, 4)); } else if (g.lockig) { locken(b, g.haar, 1.1); for (const [x, y, z, r] of [[0, 0.37, -0.02, 0.15], [0.13, 0.35, 0.03, 0.11], [-0.13, 0.35, 0.03, 0.11], [0, 0.36, 0.11, 0.1]]) b.bei(x, y, z, () => b.mit(haar).kugel(r, 1, 0.12, Math.round(x * 70 + 9))); } else if (g.kurz) { b.mit(haar); b.bei(0, 0.215, -0.045, () => { b.mass(1.04, 0.98, 0.98); b.kugel(0.262, 1, 0.035, 8); }); for (const [x, r] of [[-0.1, 0.1], [0.04, 0.11], [0.14, 0.08]]) b.bei(x, 0.39, 0.09, () => b.kugel(r, 1, 0.1, 6)); } else { b.mit(haar); b.bei(0, 0.2, -0.05, () => { b.kugel(0.268, 1, 0.04, 7); }); for (const s of [-1, 1]) b.bei(s * 0.22, 0.03, -0.02, () => b.kugel(0.1, 1, 0.1, 5)); }
      if (g.bart) schnauz(b, g.haar, g.bart); if (g.brille) brille(b, 0x8a6a2c); if (g.monokel) monokel(b);
      if (g.dame) { for (const s of [-1, 1]) b.bei(s * 0.268, 0.09, 0.02, () => b.mit(F.gold).kugel(0.025, 1, 0)); }
    },
    hut: g.hut ? (b) => { b.mit(stoff(g.hut)).dreh([[0.2, 0.02], [0.36, 0], [0.37, 0.012], [0.21, 0.04], [0.19, 0.15], [0.14, 0.18]], 14, { deckel: true, boden: true }); b.mit(F.rotDunkel).dreh([[0.214, 0.04], [0.205, 0.085]], 14); b.bei(0.18, 0.08, 0.1, () => b.mit(F.rose).kugel(0.06, 1, 0.15)); } : null, hutOrt: [0, 0.33, -0.02],
    arm: (b) => (g.dame ? arm(b, stoffA, 0xf7efe4) : arm(b, stoffA, g.haut)), bein: (b) => schuh(b, g.dame ? stoff(0xd9b89a) : stoffA),
  };
}

// ---------- Schatten unter den Füssen ----------
let schattenBild = null;
export function bodenschatten(r) {
  if (!schattenBild) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(30,12,4,.62)'); g.addColorStop(0.55, 'rgba(30,12,4,.4)'); g.addColorStop(1, 'rgba(30,12,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); schattenBild = new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  const m = new Mesh(new PlaneGeometry(2 * r, 2 * r), schattenBild); m.rotation.x = -PI / 2; m.position.y = 0.012; m.renderOrder = 1; return m;
}

/** Feder mit Dämpfung: folgt einem Ziel, schwingt dabei nach */
class Feder { constructor(hart = 120, zaeh = 12) { this.x = 0; this.v = 0; this.h = hart; this.z = zaeh; } hin(ziel, dt, stoss = 0) { this.v += ((ziel - this.x) * this.h - this.v * this.z) * dt + stoss; this.x += this.v * dt; return this.x; } }

const vorlagen = new Map();
const teil = (schluessel, fn) => { if (!vorlagen.has(schluessel)) vorlagen.set(schluessel, bauen(fn)); return vorlagen.get(schluessel).clone(); };
const G = (eltern, x, y, z) => { const g = new Group(); g.position.set(x, y, z); eltern.add(g); return g; };

export class Figur extends Group {
  /** art: 'koch0' … 'koch3' oder eine Gäste-Figur */
  constructor(art) {
    super(); this.art = art; const d = art.startsWith('koch') ? koch(+art[4]) : gast(art); this.d = d;
    this.schatten = bodenschatten(0.46); this.add(this.schatten);
    this.alles = G(this, 0, 0, 0);                                       // kippt beim Hinfallen und Fliegen
    this.huefte = G(this.alles, 0, d.beine, 0); this.rumpf = G(this.huefte, 0, 0, 0); this.rumpf.add(teil(art + 'r', d.rumpf));
    this.kopf = G(this.rumpf, 0, 0.47, 0.02); this.kopf.add(teil(art + 'k', d.kopf));
    this.augen = G(this.kopf, 0, 0, 0); this.augen.add(teil('augen', (b) => { auge(b, 1); auge(b, -1); }));
    this.brauen = [-1, 1].map((s) => { const g = G(this.kopf, s * 0.088, 0.335, 0.222); g.add(teil(art + 'b', (b) => braue(b, d.haar))); return g; });
    this.mund = G(this.kopf, 0, 0.055, 0.238); this.mund.add(teil('mund', (b) => { b.mit(MUND); b.mass(1, 1, 0.45); b.kugel(0.05, 1, 0); b.mit(ZUNGE); b.bei(0, -0.02, 0.022, () => { b.mass(1, 0.6, 1); b.kugel(0.032, 1, 0); }); }));
    if (d.hut) { this.hut = G(this.kopf, ...d.hutOrt); this.hut.add(teil(art + 'h', d.hut)); }
    this.arme = [-1, 1].map((s) => { const g = G(this.rumpf, s * 0.265, 0.36, 0.01); g.add(teil(art + 'a', d.arm)); g.scale.x = s; return g; });
    this.beine = [-1, 1].map((s) => { const g = G(this.huefte, s * 0.115, 0.0, 0); g.add(teil(art + 'f', d.bein)); return g; });
    this.hand = G(this.rumpf, 0, 0.2, 0.44);                             // hier hängt, was jemand trägt
    this.f = { kx: new Feder(90, 9), kz: new Feder(90, 9), hx: new Feder(70, 5.5), hz: new Feder(70, 5.5), rx: new Feder(130, 14), rz: new Feder(130, 14), kipp: new Feder(95, 13), huepf: new Feder(160, 13) };
    this.ar = [0, 1].map(() => [new Feder(110, 10), new Feder(110, 10)]); this.be = [0, 1].map(() => new Feder(150, 13));
    this.t = Math.random() * 9; this.gang = 0; this.blinzel = 2; this.alt = null; this.vel = [0, 0, 0]; this.w = 0; this.mundAuf = 0; this.braueZiel = 0;
  }
  /**
   * o: { x, y, z, w, geht, rennt, traegt, sitzt, isst, schaut, liegt, getragen, fliegt, arbeitet, panik, freut, sauer, klavier, redet }
   */
  schritt(dt, o) {
    dt = Math.min(dt, 0.05); if (!dt) return; this.t += dt; const t = this.t, y = o.y || 0;
    if (!this.alt || Math.hypot(o.x - this.alt[0], o.z - this.alt[2]) > 2.5) { this.alt = [o.x, y, o.z]; this.w = o.w; this.vel = [0, 0, 0]; }
    const v = [(o.x - this.alt[0]) / dt, (y - this.alt[1]) / dt, (o.z - this.alt[2]) / dt], a = v.map((q, i) => Math.max(-40, Math.min(40, q - this.vel[i]))); this.vel = this.vel.map((q, i) => q + (v[i] - q) * Math.min(1, dt * 18)); this.alt = [o.x, y, o.z];
    let dw = ((o.w - this.w + 9.42478) % 6.28319) - PI; if (dw < -PI) dw += 2 * PI; this.w += dw * Math.min(1, dt * (o.liegt || o.fliegt ? 4 : 14));
    const s = Math.sin(this.w), c = Math.cos(this.w), vor = a[0] * s + a[2] * c, seit = a[0] * c - a[2] * s, hoch = a[1];       // Beschleunigung aus Sicht der Figur
    this.position.set(o.x, 0, o.z); this.rotation.y = this.w; this.alles.position.y = y; this.schatten.visible = !o.getragen; const sg = Math.max(0.35, 1 - y * 0.35); this.schatten.scale.set(sg, sg, 1);
    const tempo = Math.hypot(this.vel[0], this.vel[2]), geht = o.geht && !o.liegt && !o.fliegt && !o.getragen && !o.sitzt, los = o.fliegt || o.getragen;
    this.gang += dt * (geht ? 6.5 + tempo * 2.3 : 0); const g = Math.sin(this.gang), gz = geht ? 1 : 0, wild = los ? 1 : 0;
    // Körper: wippt, lehnt sich in die Bewegung, kippt beim Hinfallen
    const atmen = Math.sin(t * 2.2) * 0.012, f = this.f;
    f.huepf.hin(0, dt, o.huepf ? 2.2 : 0); this.huefte.position.y = this.d.beine + (geht ? Math.abs(g) * 0.045 : atmen * 0.6) + (o.sitzt ? 0.12 : 0) + Math.max(-0.1, f.huepf.x) + (o.panik ? Math.abs(Math.sin(t * 13)) * 0.04 : 0); this.huefte.scale.set(1 - f.huepf.x * 0.5, 1 + f.huepf.x * 0.8, 1 - f.huepf.x * 0.5);
    this.rumpf.rotation.x = f.rx.hin((geht ? 0.1 + tempo * 0.025 : 0) + (o.rennt ? 0.28 : 0) + (o.schaut ? 0.34 : 0) + (o.arbeitet ? 0.2 : 0) + (o.klavier ? 0.1 + Math.sin(t * 2.3) * 0.06 : 0) - (o.traegt === 'koch' ? 0.1 : 0), dt, -vor * 0.028);
    this.rumpf.rotation.z = f.rz.hin((geht ? g * 0.07 : 0) + (o.klavier ? Math.sin(t * 1.15) * 0.1 : 0), dt, seit * 0.02);
    const liegen = o.liegt ? -PI / 2 + 0.12 : 0; f.kipp.hin(los ? 0 : liegen, dt); this.alles.rotation.x = o.fliegt ? o.dreh || 0 : o.getragen ? -PI / 2 : f.kipp.x; this.alles.rotation.z = 0; if (!los) { const k = Math.abs(Math.sin(f.kipp.x)); this.alles.position.y = y + k * 0.3; this.alles.position.z = k * 0.55; } else this.alles.position.z = o.getragen ? 0.6 : 0;
    // Kopf und Hut federn nach
    this.kopf.rotation.x = f.kx.hin((o.schaut ? 0.32 : 0) + (o.isst ? 0.12 + Math.sin(t * 7) * 0.05 : 0) + (o.freut ? -0.15 + Math.sin(t * 9) * 0.1 : 0) + (o.liegt ? 0.25 : 0) - this.rumpf.rotation.x * 0.5, dt, -vor * 0.05 - hoch * 0.02);
    this.kopf.rotation.z = f.kz.hin(Math.sin(t * 0.9) * 0.035 + (o.panik ? Math.sin(t * 17) * 0.12 : 0) + (o.sauer ? Math.sin(t * 22) * 0.04 : 0), dt, seit * 0.05); this.kopf.rotation.y = o.blick || Math.sin(t * 0.6) * 0.06;
    if (this.hut) { this.hut.rotation.x = f.hx.hin(-0.06 - this.kopf.rotation.x * 0.35, dt, -vor * 0.09 - hoch * 0.05 + (geht ? g * 0.05 : 0)); this.hut.rotation.z = f.hz.hin(-this.kopf.rotation.z * 0.5, dt, seit * 0.09); this.hut.position.y = this.d.hutOrt[1] + Math.max(0, -hoch * 0.004); }
    // Arme: Ziel je nach Tätigkeit
    for (let i = 0; i < 2; i++) {
      const k = i ? 1 : -1; let x = geht ? -g * k * 0.85 : Math.sin(t * 2 + i) * 0.04, z = 0.16;
      if (o.traegt === 'koch') { x = -2.95 + Math.sin(t * 9 + i) * 0.06; z = 0.15; } else if (o.traegt) { x = -1.18; z = -0.12; } else if (o.arbeitet) { x = -1.05 + (i ? Math.sin(t * 11) * 0.35 : 0); z = -0.2; } else if (o.klavier) { x = -1.2 + Math.max(0, Math.sin(t * 7.5 + i * 2.4)) * 0.16; z = -0.05 + Math.sin(t * 1.15) * 0.18 * k; } else if (o.isst) { x = i ? -1.1 - Math.max(0, Math.sin(t * 3.5)) * 0.95 : -0.9; z = i ? -0.35 : 0.0; } else if (o.sitzt) { x = -0.75; z = -0.08; } if (o.panik && !o.traegt) { x = -2.7 + Math.sin(t * 19 + i * 2) * 0.35; z = 0.45; } if (o.freut) { x = -2.5 + Math.sin(t * 12 + i) * 0.3; z = 0.2; } if (o.winkt && i) { x = -2.6; z = 0.2 + Math.sin(t * 11) * 0.35; }
      if (los) { x = -1.5 + Math.sin(t * 17 + i * 2.1) * 1.3; z = 0.75 + Math.cos(t * 14 + i) * 0.5; } if (o.liegt) { x = -0.4; z = 1.25; }
      const [fx, fz] = this.ar[i]; this.arme[i].rotation.x = fx.hin(x, dt, vor * 0.12 + hoch * 0.05); this.arme[i].rotation.z = k * Math.max(-0.4, fz.hin(z, dt, Math.abs(hoch) * 0.04 + seit * 0.08 * k));
      let bx = geht ? g * k * 0.95 : 0; if (o.sitzt) bx = -1.45; if (los) bx = Math.sin(t * 15 + i * PI) * 1.0; if (o.liegt) bx = -1.1 + Math.sin(t * 6 + i * 2) * 0.22; this.beine[i].rotation.x = this.be[i].hin(bx, dt, vor * 0.07);
    }
    // Gesicht
    this.blinzel -= dt; if (this.blinzel < 0) this.blinzel = 1.6 + Math.random() * 3.5; this.augen.scale.y = o.zu || this.blinzel < 0.12 ? 0.12 : o.panik || los ? 1.25 : 1; this.augen.position.y = this.augen.scale.y < 0.5 ? 0.23 : this.augen.scale.y > 1.1 ? -0.06 : 0;
    const auf = o.panik || los || o.staunt ? 1.25 : o.redet ? 0.45 + Math.abs(Math.sin(t * 13)) * 0.7 : o.isst ? Math.max(0, Math.sin(t * 7)) * 0.7 : o.freut ? 0.9 : 0.01; this.mundAuf += (auf - this.mundAuf) * Math.min(1, dt * 16); this.mund.scale.set(0.85 + this.mundAuf * 0.15, Math.max(0.02, this.mundAuf), 1); this.mund.visible = this.mundAuf > 0.06;
    const br = o.sauer || this.d.streng ? -0.45 : o.panik || los ? 0.5 : 0.08; this.braueZiel += (br - this.braueZiel) * Math.min(1, dt * 10); this.brauen.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * this.braueZiel; b.position.y = 0.335 + (o.panik || los ? 0.03 : 0) - (o.sauer ? 0.012 : 0); });
  }
}

// ---------- Hummer ----------
export class Hummer extends Group {
  constructor() {
    super(); this.add(bodenschatten(0.2)); const rot = stoff(0xd8261f, { art: 'glanz' }), dunkel = stoff(0xa81a18, { art: 'glanz' }); this.k = G(this, 0, 0.07, 0);
    this.k.add(teil('hummerk', (b) => { b.mit(rot); b.bei(0, 0, 0.05, () => { b.mass(0.85, 0.75, 1.3); b.kugel(0.085, 1, 0.05); }); for (let i = 0; i < 4; i++) b.bei(0, 0, -0.06 - i * 0.05, () => { b.mit(i % 2 ? rot : dunkel); b.mass(1, 0.7, 0.7); b.kugel(0.062 - i * 0.009, 1, 0.03); }); b.mit(rot); for (const s of [-1, 0, 1]) b.bei(s * 0.04, 0, -0.27, () => { b.drehY(s * -0.5); b.mass(0.5, 0.2, 1); b.kugel(0.05, 0, 0); }); for (const s of [-1, 1]) { b.mit(AUGE); b.bei(s * 0.03, 0.085, 0.12, () => b.kugel(0.018, 1, 0)); b.mit(dunkel).rohr([[s * 0.03, 0.04, 0.11], [s * 0.03, 0.08, 0.12]], 0.007, 4); b.rohr([[s * 0.02, 0.03, 0.15], [s * 0.08, 0.1, 0.25], [s * 0.12, 0.08, 0.33]], 0.004, 3); } }));
    this.scheren = [-1, 1].map((s) => { const g = G(this.k, s * 0.07, 0, 0.1); g.add(teil('hummers' + s, (b) => { b.mit(rot).rohr([[0, 0, 0], [s * 0.07, 0.01, 0.06]], 0.018, 5); b.bei(s * 0.09, 0.015, 0.13, () => { b.mass(0.8, 0.5, 1.3); b.kugel(0.055, 1, 0.05); }); b.bei(s * 0.06, 0.02, 0.2, () => { b.drehY(s * 0.4); b.mass(0.4, 0.4, 1.2); b.kugel(0.035, 0, 0); }); })); return g; });
    this.beine = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = G(this.k, s * 0.06, -0.01, 0.06 - i * 0.05); g.add(teil('hummerb' + s, (b) => b.mit(dunkel).rohr([[0, 0, 0], [s * 0.06, 0.02, 0], [s * 0.09, -0.06, 0]], 0.009, 4))); this.beine.push(g); } this.t = 0; this.w = 0;
  }
  schritt(dt, o) { this.t += dt; let d = ((o.w - this.w + 9.42478) % 6.28319) - PI; if (d < -PI) d += 2 * PI; this.w += d * Math.min(1, dt * 12); this.position.set(o.x, o.y || 0, o.z); this.rotation.y = this.w; const l = o.g ? 1 : 0.15; this.k.rotation.z = Math.sin(this.t * 22) * 0.08 * l; this.beine.forEach((b, i) => { b.rotation.y = Math.sin(this.t * 26 + i * 2) * 0.5 * l; }); this.scheren.forEach((s, i) => { s.rotation.y = (i ? -1 : 1) * (0.15 + Math.max(0, Math.sin(this.t * 7 + i)) * 0.5); s.rotation.x = -0.25 - Math.max(0, Math.sin(this.t * 5 + i)) * 0.4; }); }
}
