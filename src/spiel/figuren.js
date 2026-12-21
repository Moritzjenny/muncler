// Köche, Gäste, Pianist und Hummer. Aus dem Modellbaukasten, bewegt nur mit Rechnung:
// Ziele für Arme, Beine, Kopf und Hut kommen aus dem Zustand, dazwischen sitzen Federn. Darum schlenkern
// die Glieder, wenn jemand gerempelt, getragen oder geworfen wird.
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { FARBEN } from '../gemeinsam/daten.js';
import { ORTSFIGUREN } from './orte/figuren.js';
import { kleidung, zierde, gepaeck, aermel, hose } from './orte/garderobe.js';
import { bauen } from './stoffe.js';
import { F } from '../../raum/farben.js';

const WEISS = stoff(0xfaf3e8), KNOPF = stoff(0xe8a92c, { art: 'glanz' }), AUGE = stoff(0x1c1514, { art: 'glanz' }), SCHUH = stoff(0x2c2526, { art: 'glanz' }), MUND = stoff(0x7c2320), ZUNGE = stoff(0xd9605a), ZAHN = stoff(0xfffaf0);
const dunkler = (h, f) => { const c = [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map((x) => Math.min(1, x * f)); return stoff(c); };
const PI = Math.PI;

// ---------- Einzelteile ----------
function ei(b, f, x, y, z, rx, ry, rz, stufe = 1) {
  b.bei(x, y, z, () => b.mit(f).mass(rx, ry, rz).kugel(1, stufe, 0));
}
function nase(b, haut, g = 1) {
  const [r, gr, bl] = stoff(haut).f;
  ei(b, stoff([Math.min(1, r * 1.06), gr * 0.77, bl * 0.73]), 0, 0.204, 0.248, 0.079*g, 0.064*g, 0.072*g);
}
function locken(b, f, dicht = 1) {
  // Durchgehender Haaransatz, davor eine kurze Reihe modellierter Locken.
  ei(b, f, 0, 0.189, -0.085, 0.276, 0.224, 0.20);
  for (let i = -3; i <= 3; i++) {
    const w = i * 0.47, r = (0.079 + 0.009 * Math.cos(4*w)) * dicht;
    ei(b, f, Math.sin(w)*0.23, 0.103 + Math.abs(i)*0.018, -Math.cos(w)*0.224, r, r*1.17, r);
  }
  for (const k of [-1, 1]) {
    ei(b, f, k*0.202, 0.254, -0.013, 0.084, 0.095, 0.11);
    ei(b, f, k*0.214, 0.239, 0.085, 0.065, 0.065, 0.064);
  }
}
function schnauz(b, f, art) {
  const g = { gross: 1.14, mittel: 1, klein: 0.86 }[art] || 1;
  for (const k of [-1, 1]) b.bei(0, 0.148, 0.258, () => {
    b.mit(f).mass(k*g, g, 1);
    b.rohr([[0, 0, 0], [0.046, -0.015, 0.01], [0.102, -0.035, -0.008],
      [0.15, -0.037, -0.036], [0.19, -0.014, -0.056], [0.195, 0.019, -0.056], [0.179, 0.029, -0.051]],
      [0.024, 0.043, 0.038, 0.029, 0.018, 0.01, 0.003], 8);
  });
}
function auge(b, k) {
  ei(b, AUGE, k*0.09, 0, 0.225, 0.026, 0.04, 0.021);
}
/** Glanzlichter: ein grosses oben, ein kleines unten. Wandert das Auge, bleiben sie fast stehen: So wirkt es rund und feucht statt aufgemalt. */
function glanz(b, k) {
  ei(b, ZAHN, k*0.09 - 0.006, 0.013, 0.2462, 0.0075, 0.0085, 0.004);
  ei(b, ZAHN, k*0.09 + 0.007, -0.015, 0.2452, 0.0034, 0.004, 0.003, 0);
}
function braue(b, f) {
  b.mit(f).rohr([[-0.047, -0.006, 0], [-0.019, 0.006, 0.004], [0.008, 0.008, 0.006],
    [0.032, 0.002, 0.005], [0.048, -0.008, 0]], [0.005, 0.014, 0.015, 0.011, 0.004], 6);
}
function kopfform(b, haut, breit = 1) {
  ei(b, haut, 0, 0.16, 0, 0.27*breit, 0.25, 0.256, 2);
  for (const k of [-1, 1]) ei(b, haut, k*0.261*breit, 0.16, 0.069, 0.041, 0.053, 0.042);
}
function muetze(b, band) {
  // Ein gefalteter Ballon statt acht einzelner Kugeln. Die Manschette sitzt tief auf dem Kopf.
  b.mit(WEISS).dreh([[0.185, -0.036], [0.22, -0.031], [0.219, 0.004], [0.216, 0.1], [0.23, 0.13]], 18, { boden: true });
  b.mit(band).dreh([[0.217, -0.011], [0.226, -0.004], [0.226, 0.045], [0.216, 0.052]], 18);
  b.mit(WEISS).dreh([[0.2, 0.077], [0.266, 0.098], [0.305, 0.155], [0.309, 0.228],
    [0.277, 0.286], [0.205, 0.319], [0.114, 0.333], [0, 0.338]], 24, { welle: 0.095 });
}
function schuh(b, hose, farbe = SCHUH) {
  b.mit(hose).dreh([[0.074, -0.23], [0.092, -0.16], [0.099, 0.02]], 10, { boden: true, deckel: true });
  ei(b, farbe, 0, -0.235, 0.037, 0.094, 0.069, 0.135);
}
function arm(b, aermel, haut, lang = 0.25) {
  b.mit(aermel).dreh([[0.069, -lang], [0.084, -lang+0.015], [0.085, -lang+0.054],
    [0.08, -lang+0.063], [0.097, -0.05], [0.088, 0.012], [0.057, 0.058], [0, 0.077]], 10, { boden: true });
  ei(b, haut, 0, -lang-0.041, 0.011, 0.076, 0.081, 0.073);
  ei(b, haut, -0.043, -lang-0.027, 0.061, 0.035, 0.042, 0.032, 0);
}
function schleife(b, f, g = 1) {
  for (const k of [-1, 1]) b.in(() => {
    b.mass(k*g,g,g).mit(f);
    b.rohr([[0,0,0], [0.061,0.006,0], [0.097,0.009,-0.012], [0.111,0.01,-0.02]],
      [0.019,0.043,0.047,0.016], 7);
    b.rohr([[0,0,0], [0.037,-0.058,-0.002], [0.067,-0.105,-0.012]], [0.013,0.022,0.017], 6);
  });
  ei(b, f, 0, 0, 0.01, 0.035*g, 0.036*g, 0.031*g);
}

/** Baut die Einzelteile eines Kochs */
function koch(nr) {
  const f = FARBEN[nr], hosenstoff = stoff(0x393542), sch = stoff(f.schuerze), tuch = f.schuerze;
  return {
    haut: f.haut, haar: f.haar, beine: 0.3, gross: 1,
    rumpf: (b) => {
      b.mit(WEISS).dreh([[0.19,-0.04], [0.296,0.06], [0.308,0.148], [0.293,0.245],
        [0.264,0.325], [0.192,0.427], [0.11,0.49]], 16, { boden:true, deckel:true });
      b.mit(sch).dreh([[0.235,-0.076], [0.303,-0.076], [0.321,-0.065], [0.331,0.02],
        [0.322,0.129], [0.307,0.167]], 16, { boden:true });
      b.mit(dunkler(tuch,0.83)).dreh([[0.319,0.118], [0.329,0.123], [0.324,0.168], [0.3,0.176]], 16);
      b.bei(0, 0.143, -0.327, () => { b.drehY(PI); schleife(b,tuch,1.12); });
      for (const x of [-0.069,0.069]) for (const [y,z] of [[0.222,0.286],[0.299,0.26]])
        ei(b,KNOPF,x,y,z,0.021,0.021,0.015,0);
      b.mit(sch).dreh([[0.212,0.379],[0.23,0.395],[0.216,0.432],[0.159,0.471]],16);
      b.bei(0,0.389,0.228,() => { b.drehX(-0.6); schleife(b,tuch,0.73); });
    },
    kopf: (b) => { kopfform(b, f.haut); nase(b, f.haut); locken(b, f.haar, 1); schnauz(b, f.haar, f.bart); if (f.brille) brille(b); },
    hut: (b) => muetze(b, f.schuerze), hutOrt: [0, 0.354, -0.01],
    arm: (b) => arm(b, WEISS, f.haut), bein: (b) => schuh(b, hosenstoff),
  };
}
function brille(b, farbe = 0x2a1d1a) { b.mit(stoff(farbe, { art: 'glanz' })); for (const s of [-1, 1]) { const r = []; for (let i = 0; i <= 10; i++) r.push([s * 0.088 + Math.cos((i / 10) * PI * 2) * 0.052, 0.255 + Math.sin((i / 10) * PI * 2) * 0.052, 0.248]); b.rohr(r, 0.008, 4, false); b.rohr([[s * 0.14, 0.255, 0.248], [s * 0.25, 0.265, 0.08]], 0.007, 4); } b.rohr([[-0.036, 0.255, 0.25], [0.036, 0.255, 0.25]], 0.008, 4); }
function monokel(b) { const r = []; for (let i = 0; i <= 12; i++) r.push([0.09 + Math.cos((i / 12) * PI * 2) * 0.06, 0.255 + Math.sin((i / 12) * PI * 2) * 0.06, 0.25]); b.mit(F.gold).rohr(r, 0.01, 5, false); b.rohr([[0.14, 0.22, 0.25], [0.17, 0.12, 0.23], [0.16, 0.0, 0.2]], 0.005, 4); }

// Kopfbedeckungen sitzen auf derselben Feder wie die Kochmütze.
function kapitaensmuetze(b) {
  const blau = 0x192a49;
  ei(b, blau, 0, 0.015, 0.18, 0.225, 0.025, 0.145);
  b.mit(blau).dreh([[0.218, 0], [0.22, 0.084]], 18, { boden: true });
  b.mit(WEISS).dreh([[0.22, 0.068], [0.276, 0.113], [0.264, 0.162], [0.16, 0.19], [0, 0.194]], 18);
  b.mit(KNOPF).dreh([[0.221, 0.028], [0.222, 0.044]], 18);
  ei(b, blau, 0, 0.096, 0.25, 0.061, 0.066, 0.024);
  b.mit(KNOPF).rohr([[0, 0.134, 0.273], [0, 0.064, 0.273]], 0.008, 5);
  b.rohr([[-0.037, 0.094, 0.272], [-0.025, 0.072, 0.274], [0, 0.064, 0.274], [0.025, 0.072, 0.274], [0.037, 0.094, 0.272]], 0.007, 5);
  b.rohr([[-0.021, 0.114, 0.274], [0.021, 0.114, 0.274]], 0.006, 5);
}
function barett(b) {
  b.drehZ(-0.19);
  b.mit(0x154139).dreh([[0.205, 0], [0.22, 0.07]], 16, { boden: true });
  ei(b, 0x278361, 0.04, 0.102, -0.01, 0.295, 0.107, 0.26, 2);
  b.bei(0.04, 0.19, 0, () => b.mit(0x154139).dose(0.024, 0.058, 8));
}
function zylinder(b) {
  b.drehZ(0.065);
  b.mit(0x261c36).dreh([[0.3, 0], [0.306, 0.018], [0.193, 0.034], [0.17, 0.14],
    [0.194, 0.268], [0.186, 0.284]], 18, { boden: true, deckel: true });
  b.mit(0xbb2251).dreh([[0.196, 0.034], [0.184, 0.104]], 18);
  ei(b, KNOPF, 0.119, 0.07, 0.152, 0.042, 0.042, 0.025);
}
function diadem(b) {
  b.mit(KNOPF).dreh([[0.218, 0.018], [0.222, 0.05]], 16, { boden: true, deckel: true });
  for (let i = -2; i <= 2; i++) b.in(() => {
    b.drehY(i * 0.33);
    const h = 0.074 - Math.abs(i) * 0.015;
    ei(b, KNOPF, 0, 0.035 + h, 0.22, 0.038, h, 0.02, 0);
    ei(b, i ? WEISS : 0x49e1c7, 0, 0.035 + h, 0.236, 0.022, h * 0.6, 0.014, 0);
  });
}
function apfelhut(b) {
  b.drehZ(0.14);
  b.mit(0xf4cb73).dreh([[0.312, 0], [0.32, 0.02], [0.224, 0.044], [0.199, 0.111], [0, 0.115]], 18, { boden: true });
  b.mit(0x9d2337).dreh([[0.229, 0.04], [0.215, 0.08]], 18);
  for (const k of [-1, 1]) ei(b, 0xe03334, k * 0.036, 0.158, 0.009, 0.088, 0.093, 0.099);
  b.mit(0x603023).rohr([[0, 0.212, 0], [0.02, 0.306, 0]], 0.013, 5);
  b.bei(0.074, 0.271, 0, () => { b.drehZ(0.47); ei(b, 0x60a03c, 0, 0, 0, 0.084, 0.03, 0.044); });
}
function federschmuck(b) {
  b.mit(KNOPF).dreh([[0.27, -0.013], [0.268, 0.019]], 18);
  for (const k of [-1, 1]) b.bei(-0.191, -0.008, 0.163, () => {
    b.drehZ(0.4 + k * 0.23);
    const h = 0.144 - k * 0.024;
    ei(b, k < 0 ? 0x167771 : 0x3bd0ab, 0, h, 0, 0.056, h, 0.034);
    ei(b, KNOPF, 0, h * 1.45, 0.027, 0.03, 0.047, 0.014);
    ei(b, 0x203450, 0, h * 1.45, 0.038, 0.018, 0.028, 0.01);
  });
  ei(b, KNOPF, -0.19, 0, 0.16, 0.056, 0.055, 0.044);
}
function kurzhaar(b, haar) {
  ei(b, haar, 0, 0.155, -0.075, 0.276, 0.206, 0.209, 2);
  for (const k of [-1, 1]) ei(b, haar, k * 0.221, 0.241, 0.038, 0.05, 0.105, 0.091);
}
function bob(b, haar) {
  ei(b, haar, 0, 0.22, -0.066, 0.279, 0.24, 0.232, 2);
  for (const k of [-1, 1]) ei(b, haar, k * 0.226, 0.175, 0.026, 0.084, 0.205, 0.132, 2);
  b.bei(0, 0.358, 0.133, () => { b.drehZ(0.1); ei(b, haar, 0, 0, 0, 0.201, 0.069, 0.087, 2); });
}
function afro(b, haar) {
  ei(b, haar, 0, 0.271, -0.102, 0.336, 0.314, 0.291, 2);
  for (let i = -4; i <= 4; i++) {
    const w = i * 0.51;
    ei(b, haar, 0.273 * Math.sin(w), 0.241 + 0.232 * Math.cos(w), -0.037, 0.107, 0.115, 0.14);
  }
}
function zoepfe(b, haar) {
  ei(b, haar, 0, 0.22, -0.055, 0.274, 0.23, 0.231, 2);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) ei(b, haar, k * (0.232 + i * 0.016), 0.258 - i * 0.084, 0.042 + (i % 2) * 0.037, 0.079 - i * 0.008, 0.092, 0.077);
    b.bei(k * 0.277, -0.028, 0.125, () => schleife(b, 0xb42439, 0.53));
  }
}
function blumenhut(b) { b.mit(0xb02535).dreh([[0.2, 0.02], [0.36, 0], [0.37, 0.012], [0.21, 0.04], [0.19, 0.15], [0.14, 0.18]], 14, { deckel: true, boden: true }); b.mit(F.rotDunkel).dreh([[0.214, 0.04], [0.205, 0.085]], 14); b.bei(0.18, 0.08, 0.1, () => b.mit(F.rose).kugel(0.06, 1, 0.15)); }

// Gäste: Haut, Haare, Kleider und ein paar Extras
const GAST = {
  ...ORTSFIGUREN,
  baron: { haut: 0xf6c3a0, haar: 0xf4eee6, anzug: 0x2b2527, weste: 0xe9d3a8, fliege: 0x9c1f2c, bart: 'gross', glatze: true, monokel: true },
  madame: { haut: 0xf5c4a4, haar: 0xa9a2a3, kleid: 0x9c2336, dutt: true, perlen: true, dame: true },
  direktor: { haut: 0xeab58c, haar: 0x2c201c, anzug: 0x2b2f45, weste: 0xf5ece0, fliege: 0xc9242c, kurz: true },
  graefin: { haut: 0xf7cdb0, haar: 0xd9b25c, kleid: 0xb02535, hut: blumenhut, perlen: true, dame: true },
  monsieur: { haut: 0xf1b98f, haar: 0x5d3a28, anzug: 0x5a2a3c, weste: 0xd9b36a, fliege: 0x2f6b4b, bart: 'gross', kurz: true },
  tante: { haut: 0xf5c7a8, haar: 0xd8d2cf, kleid: 0x3e6b58, lockig: true, brille: true, perlen: true, dame: true },
  professor: { haut: 0xf3c19d, haar: 0xefe9df, anzug: 0x5d4632, weste: 0x8a9a5c, fliege: 0x3f5f9c, lockig: true, brille: true, bart: 'mittel', glatze: true },
  signora: { haut: 0xc98a5e, haar: 0x1f1719, kleid: 0xc08a24, dutt: true, perlen: true, dame: true },
  kapitaen: { haut: 0xc18056, haar: 0xe4d7c1, anzug: 0x182e52, weste: 0xfaf0d5, fliege: 0xc83930, glatze: true, bart: 'mittel', hut: kapitaensmuetze },
  diva: { haut: 0x89452e, haar: 0x291824, kleid: 0x803c99, frisur: afro, hut: diadem, perlen: true, dame: true },
  maestro: { haut: 0xf2b784, haar: 0xa44421, anzug: 0xb65521, weste: 0xffcc68, fliege: 0x17704c, bart: 'klein', brille: true, frisur: kurzhaar, hut: barett },
  baronin: { haut: 0xf7c6ae, haar: 0x9d3f22, kleid: 0x298267, frisur: zoepfe, hut: apfelhut, dame: true },
  krokant: { haut: 0x713d29, haar: 0x21161b, anzug: 0x43294f, weste: 0xeeb959, fliege: 0xc22050, frisur: kurzhaar, hut: zylinder },
  lady: { haut: 0xe4a977, haar: 0x201928, kleid: 0x10617b, frisur: bob, hut: federschmuck, perlen: true, dame: true },
  kritiker: { haut: 0xf6c3a0, haar: 0xfaf6ef, anzug: 0x1f1b1d, weste: 0xfaf3e8, fliege: 0x8a1a24, bart: 'gross', glatze: true, monokel: true, streng: true },
  pianist: { haut: 0xf0bd95, haar: 0x241a19, anzug: 0x231f22, weste: 0xfaf3e8, fliege: 0x231f22, bart: 'mittel', lockig: true },
};
function gast(art) {
  const g = GAST[art] || GAST.baron, haar = stoff(g.haar), stoffA = stoff(g.jacke ?? g.anzug ?? g.kleid);
  return {
    haut: g.haut, haar: g.haar, beine: 0.32, gross: g.gross ?? 1, gast: true, streng: g.streng,
    rumpf: (b) => {
      if (g.jacke) {
        kleidung(b, g);
        if (g.fliege) b.bei(0, 0.43, 0.205, () => schleife(b, g.fliege, 0.85));
      } else if (g.dame) {
        b.mit(stoffA).dreh([[0.34, -0.2], [0.315, 0.0], [0.25, 0.17], [0.265, 0.29], [0.2, 0.41], [0.12, 0.47]], 12, { boden: true, deckel: true, welle: 0.04 });
        b.mit(stoff(stoff(g.kleid).f.map((c) => c * 0.72))).dreh([[0.255, 0.16], [0.262, 0.17], [0.262, 0.2], [0.25, 0.21]], 12); b.mit(stoff(g.haut)).dreh([[0.205, 0.405], [0.15, 0.465], [0.1, 0.5]], 12);
      } else {
        b.mit(stoffA).dreh([[0.21, -0.06], [0.295, 0.03], [0.315, 0.15], [0.29, 0.29], [0.21, 0.41], [0.12, 0.48]], 12, { boden: true, deckel: true });
        b.mit(stoff(g.weste)); b.dreh([[0.298, 0.03], [0.324, 0.15], [0.30, 0.29], [0.224, 0.41]], 4, { start: PI * 1.5 - 0.42, bogen: 0.84 }); for (const y of [0.1, 0.19, 0.28]) b.bei(0, y, 0.329 - Math.abs(y - 0.15) * 0.185, () => { b.mit(KNOPF); b.mass(1, 1, 0.5); b.kugel(0.016, 1, 0); });
        b.mit(stoff(stoffA.f.map((c) => Math.min(1, c * 1.5 + 0.03)))); for (const s of [-1, 1]) b.weg([[s * 0.1, 0.42, 0.205], [s * 0.21, 0.36, 0.19], [s * 0.1, 0.18, 0.302]], [0, 0.2, -1]);
        b.mit(WEISS).dreh([[0.13, 0.43], [0.125, 0.5]], 10); b.bei(0, 0.43, 0.205, () => schleife(b, g.fliege, 0.85));
      }
      zierde(b, g);
      if (g.perlen) for (let i = 0; i < 11; i++) { const w = PI * 0.08 + (i / 10) * PI * 0.84; b.bei(Math.cos(w) * 0.21, 0.42 - Math.sin(w) * 0.046, Math.sin(w) * 0.225, () => b.mit(F.weiss).kugel(0.021, 0, 0)); }
    },
    kopf: (b) => {
      kopfform(b, g.haut, g.dame ? 0.96 : 1); nase(b, g.haut, g.dame ? 0.78 : 1);
      if (g.frisur) g.frisur(b, haar);
      else if (g.afro) afro(b, haar);
      else if (g.zoepfe) zoepfe(b, haar);
      else if (g.bob) bob(b, haar);
      else if (g.hut && g.jacke && !g.glatze) kurzhaar(b, haar);
      else if (g.glatze) { for (const s of [-1, 1]) for (const [x, y, z, r] of [[0.235, 0.2, -0.03, 0.085], [0.225, 0.1, -0.02, 0.085], [0.17, 0.13, -0.15, 0.09]]) b.bei(x * s, y, z, () => b.mit(haar).kugel(r, 1, 0.12, Math.round(x * 100))); b.bei(0, 0.1, -0.2, () => b.mit(haar).kugel(0.1, 1, 0.1)); } else if (g.dutt) { b.mit(haar); b.bei(0, 0.22, -0.045, () => { b.mass(1.06, 1, 1); b.kugel(0.262, 1, 0.04, 9); }); b.bei(0, 0.46, -0.1, () => b.kugel(0.13, 1, 0.08, 3)); for (const s of [-1, 1]) b.bei(s * 0.2, 0.31, 0.07, () => b.kugel(0.09, 1, 0.08, 4)); } else if (g.lockig) { locken(b, g.haar, 1.1); for (const [x, y, z, r] of [[0, 0.37, -0.02, 0.15], [0.13, 0.35, 0.03, 0.11], [-0.13, 0.35, 0.03, 0.11], [0, 0.36, 0.11, 0.1]]) b.bei(x, y, z, () => b.mit(haar).kugel(r, 1, 0.12, Math.round(x * 70 + 9))); } else if (g.kurz) { b.mit(haar); b.bei(0, 0.215, -0.045, () => { b.mass(1.04, 0.98, 0.98); b.kugel(0.262, 1, 0.035, 8); }); for (const [x, r] of [[-0.1, 0.1], [0.04, 0.11], [0.14, 0.08]]) b.bei(x, 0.39, 0.09, () => b.kugel(r, 1, 0.1, 6)); } else { b.mit(haar); b.bei(0, 0.2, -0.05, () => { b.kugel(0.268, 1, 0.04, 7); }); for (const s of [-1, 1]) b.bei(s * 0.22, 0.03, -0.02, () => b.kugel(0.1, 1, 0.1, 5)); }
      if (g.bart) schnauz(b, g.haar, g.bart); if (g.brille) brille(b, 0x8a6a2c); if (g.monokel) monokel(b);
      if (g.schmuck) g.schmuck(b);
      if (g.dame || g.ohrringe) { for (const s of [-1, 1]) b.bei(s * 0.268, 0.09, 0.02, () => b.mit(F.gold).kugel(0.025, 1, 0)); }
    },
    hut: g.hut, hutOrt: [0, 0.344, -0.01],
    arm: (b) => {
      arm(b, stoffA, g.handschuh ?? (g.dame ? 0xf7efe4 : g.haut));
      aermel(b, g);
    },
    bein: (b) => {
      schuh(b, g.dame || g.rock ? stoff(0xd9b89a) : g.hose ?? stoffA, g.schuh);
      hose(b, g);
    },
    beintasche: g.taschen || g.stifte,
    gepaeck: g.tuba || g.rucksack ? (b) => gepaeck(b, g) : null,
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
const teil = (schluessel, fn) => { if (!vorlagen.has(schluessel)) vorlagen.set(schluessel, bauen(fn, true, !schluessel.startsWith('hummer'))); return vorlagen.get(schluessel).clone(); };
const G = (eltern, x, y, z) => { const g = new Group(); g.position.set(x, y, z); eltern.add(g); return g; };

export class Figur extends Group {
  /** art: 'koch0' … 'koch3' oder eine Gäste-Figur */
  constructor(art) {
    super(); this.art = art; const d = art.startsWith('koch') ? koch(+art[4]) : gast(art); this.d = d;
    this.schatten = bodenschatten(0.46 * d.gross); this.add(this.schatten);
    this.alles = G(this, 0, 0, 0);                                       // kippt beim Hinfallen und Fliegen
    this.alles.scale.setScalar(d.gross);
    this.huefte = G(this.alles, 0, d.beine, 0); this.rumpf = G(this.huefte, 0, 0, 0); this.rumpf.add(teil(art + 'r', d.rumpf));
    if (d.gepaeck) {
      this.gepaeck = teil(art + 'g', d.gepaeck);
      this.rumpf.add(this.gepaeck);
    }
    this.kopf = G(this.rumpf, 0, 0.47, 0.02); this.kopf.add(teil(art + 'k', d.kopf));
    this.augen = G(this.kopf, 0, 0.251, 0); this.pupillen = teil('augen', (b) => { auge(b, 1); auge(b, -1); }); this.glanz = teil('glanz', (b) => { glanz(b, 1); glanz(b, -1); }); this.augen.add(this.pupillen, this.glanz);
    if (d.gast && !GAST[art]?.bart) {
      this.laecheln = teil('laecheln', (b) => b.mit(MUND).rohr(
        [[-0.057,0.107,0.243],[-0.032,0.089,0.244],[0,0.084,0.244],[0.032,0.089,0.244],[0.057,0.107,0.243]],
        [0.003,0.008,0.009,0.008,0.003], 5));
      this.kopf.add(this.laecheln);
    }
    this.brauen = [-1, 1].map((s) => { const g = G(this.kopf, s * 0.09, 0.309, 0.188); g.add(teil(art + 'b', (b) => braue(b, d.haar))); return g; });
    this.mund = G(this.kopf, 0, 0.073, 0.234); this.mund.rotation.x = 0.34; this.mund.add(teil('mund', (b) => { b.mit(MUND); b.mass(1, 1, 0.45); b.kugel(0.05, 1, 0); b.mit(ZUNGE); b.bei(0, -0.02, 0.022, () => { b.mass(1, 0.6, 1); b.kugel(0.032, 1, 0); }); }));
    if (d.hut) { this.hut = G(this.kopf, ...d.hutOrt); this.hut.add(teil(art + 'h', d.hut)); }
    this.arme = [-1, 1].map((s) => { const g = G(this.rumpf, s * 0.259, 0.343, 0.029); g.add(teil(art + 'a', d.arm)); g.scale.x = s; return g; });
    this.beine = [-1, 1].map((s) => { const g = G(this.huefte, s * 0.115, 0.0, 0); g.add(teil(art + 'f', d.bein)); if (d.beintasche) g.scale.x = s; return g; });
    this.hand = G(this.rumpf, 0, 0.265, 0.47);                             // hier hängt, was jemand trägt
    this.f = { kx: new Feder(90, 9), kz: new Feder(90, 9), hx: new Feder(70, 5.5), hz: new Feder(70, 5.5), rx: new Feder(130, 14), rz: new Feder(130, 14), kipp: new Feder(95, 13), huepf: new Feder(160, 13) };
    this.ar = [0, 1].map(() => [new Feder(110, 10), new Feder(110, 10)]); this.be = [0, 1].map(() => new Feder(150, 13));
    this.t = Math.random() * 9; this.gang = 0; this.lauf = 0; this.blinzel = 1.4 + Math.random() * 2; this.alt = null; this.vel = [0, 0, 0]; this.w = 0; this.mundAuf = 0; this.braueZiel = 0; this.aug = [0, 0]; this.augZiel = [0, 0]; this.augUhr = Math.random() * 2; this.kopfDreh = 0;
  }
  /**
   * o: { x, y, z, w, ansteht, tablett, tanzt, steht, geht, rennt, traegt, sitzt, isst, schaut, liegt, getragen, fliegt, arbeitet, panik, freut, sauer, klavier, redet,
   *      mond: hüpft weit und langsam, zittert: zu viel Espresso, neig: Der Kopf schaut hoch (+) oder hinunter (−), wie die Person in der Ich-Sicht,
   *      ziel: [x, y, z] in der Welt, wohin die Augen schauen (jemand in der Nähe), kopfMit: Der Kopf dreht sich mit dorthin,
   *      blick, nick: Der Kopf ist so weit zur Seite gedreht und gesenkt (Gäste sehen sich in der Küche um; wen man trägt, der schaut einen an),
   *      schwankt: hat einen Schwips (schwere Lider, es wiegt ihn hin und her), huepf: ein Hopser (Schluckauf, Schreck) }
   */
  schritt(dt, o) {
    dt = Math.min(dt, 0.05); if (!dt) return; this.t += dt; const t = this.t, y = o.y || 0;
    if (!this.alt || Math.hypot(o.x - this.alt[0], o.z - this.alt[2]) > 2.5) { this.alt = [o.x, y, o.z]; this.w = o.w; this.vel = [0, 0, 0]; }
    // Geschwindigkeit glätten und nur ihre Änderung als Impuls weitergeben. Ein
    // grosser Netzsprung darf den Hut nicht vom Kopf oder die Arme durch den Bauch schleudern.
    const anteil = 1 - Math.exp(-18 * dt);
    const impuls = (i, ort) => {
      const v = Math.max(-12, Math.min(12, (ort - this.alt[i]) / dt));
      this.alt[i] = ort;
      const d = (v - this.vel[i]) * anteil;
      this.vel[i] += d;
      return d;
    };
    const dx = impuls(0, o.x), hoch = impuls(1, y), dz = impuls(2, o.z);
    const winkel = o.w - this.w;
    this.w += Math.atan2(Math.sin(winkel), Math.cos(winkel)) * (1 - Math.exp(-(o.liegt || o.fliegt ? 5 : 17) * dt));
    const s = Math.sin(this.w), c = Math.cos(this.w), vor = dx * s + dz * c, seit = dx * c - dz * s;
    this.position.set(o.x, 0, o.z); this.rotation.y = this.w; this.alles.position.y = y; this.schatten.visible = !o.getragen; const sg = Math.max(0.35, 1 - y * 0.35); this.schatten.scale.set(sg, sg, 1);
    const tempo = Math.hypot(this.vel[0], this.vel[2]), geht = o.geht && !o.liegt && !o.fliegt && !o.getragen && !o.sitzt, los = o.fliegt || o.getragen;
    const frei = !los && !o.liegt && !o.sitzt && !o.panik && !o.freut && !o.isst && !o.traegt;
    const tablett = o.tablett && !los && !o.liegt && !o.sitzt && !o.isst && o.traegt !== 'koch';
    const tanzt = frei && !tablett && o.tanzt;
    const tanz = tanzt ? Math.sin(t * 6) : 0;
    const warten = frei && !geht && !o.tanzt && o.ansteht ? Math.sin(t * 3) : 0;
    if (this.gepaeck) this.gepaeck.visible = !los && !o.liegt && !o.sitzt && !o.tablett && !o.isst;
    // Anlaufen und ausrollen. Der Gang bleibt auch bei einem Spurt lesbar.
    this.lauf += ((geht ? Math.min(1, tempo * 0.56) : 0) - this.lauf) * anteil;
    this.gang += dt * Math.min(18, 5.8 + tempo * 2.25) * this.lauf * (o.mond ? 0.42 : 1);
    const g = Math.sin(this.gang) * this.lauf, schub = Math.cos(this.gang) * this.lauf;
    const atmen = Math.sin(t * 2.2) * 0.007 * (1 - this.lauf), f = this.f;
    f.huepf.hin(0, dt, o.huepf ? 2.2 : 0);
    this.huefte.position.y = this.d.beine + atmen + Math.abs(tanz) * 0.056 + warten * 0.013 + schub*schub*(o.mond ? 0.34 : 0.028) + (o.sitzt ? 0.12 : 0) + (o.mond && !o.sitzt ? Math.sin(t * 1.7) * 0.03 + 0.03 : 0)
      + Math.max(-0.1, f.huepf.x) + (o.panik ? Math.abs(Math.sin(t * 13)) * 0.04 : 0);
    this.huefte.position.x = o.zittert && !o.liegt ? Math.sin(t * 61) * 0.011 : 0; this.huefte.position.z = o.zittert && !o.liegt ? Math.sin(t * 53) * 0.008 : 0;
    if (o.mond) { const s2 = Math.max(0.45, 1 - schub*schub*0.4); this.schatten.scale.set(s2 * sg, s2 * sg, 1); }
    this.huefte.scale.set(1 - f.huepf.x * 0.5, 1 + f.huepf.x * 0.8, 1 - f.huepf.x * 0.5);
    const tragen = o.traegt && o.traegt !== 'koch';
    const neigung = this.lauf * (o.rennt ? 0.42 : 0.16) * (tragen ? 0.45 : 1);
    this.rumpf.rotation.x = f.rx.hin(neigung + (o.schaut ? 0.34 : 0) + (o.arbeitet ? 0.2 : 0)
      + (o.klavier ? 0.1 + Math.sin(t * 2.3) * 0.06 : 0) - (o.traegt === 'koch' ? 0.1 : 0), dt, -vor * 0.084);
    this.rumpf.rotation.z = f.rz.hin(tanz * 0.19 + warten * 0.041 + (o.klavier ? Math.sin(t * 1.15) * 0.1 : 0) + (o.schwankt ? Math.sin(t * 2.1) * 0.2 : 0), dt, seit * 0.06) + schub*0.04;
    this.rumpf.rotation.y = g * (tragen ? 0.025 : 0.073);
    if (tablett) this.hand.quaternion.copy(this.rumpf.quaternion).invert();
    else this.hand.rotation.set(-this.rumpf.rotation.x * 0.85, 0, -this.rumpf.rotation.z * 0.85);
    const liegen = o.liegt ? -PI / 2 + 0.12 : 0; f.kipp.hin(los ? 0 : liegen, dt); this.alles.rotation.x = o.fliegt ? o.dreh || 0 : o.getragen ? -PI / 2 : f.kipp.x; this.alles.rotation.z = 0; if (!los) { const k = Math.abs(Math.sin(f.kipp.x)); this.alles.position.y = y + k * 0.3 * this.d.gross; this.alles.position.z = k * 0.55 * this.d.gross; } else this.alles.position.z = o.getragen ? 0.6 : 0;
    // Kopf und Hut federn nach
    this.kopf.rotation.x = f.kx.hin((o.schaut ? 0.32 : 0) + (o.isst ? 0.12 + Math.sin(t * 7) * 0.05 : 0) + (o.freut ? -0.15 + Math.sin(t * 9) * 0.1 : 0) + (o.liegt ? 0.25 : 0) + (o.nick || 0) - this.rumpf.rotation.x * 0.5 - (o.neig || 0) * 0.62, dt, -vor * 0.05 - hoch * 0.02);
    this.kopf.rotation.z = f.kz.hin(Math.sin(t * 0.9) * 0.035 + (o.panik ? Math.sin(t * 17) * 0.12 : 0) + (o.sauer ? Math.sin(t * 22) * 0.04 : 0) + (o.schwankt ? Math.sin(t * 1.7 + 1) * 0.24 : 0), dt, seit * 0.05);
    // Augen: Sie schauen zu dem, der in der Nähe ist, und sonst wandern sie ab und zu. Der Kopf dreht bei Gästen mit, die Augen sind ihm voraus.
    let ax = 0, ay = 0, ky = 0;
    if (o.schaut || o.isst || o.arbeitet) ay = -0.75;
    else if (o.ziel && !o.zu && !los && !o.liegt) {
      const zx = o.ziel[0] - o.x, zz = o.ziel[2] - o.z, lx = zx * c - zz * s, lz = zx * s + zz * c, d = Math.hypot(lx, lz);
      if (d > 0.08 && lz > -0.3 * d) { const wy = Math.atan2(lx, lz); if (o.kopfMit) ky = Math.max(-0.75, Math.min(0.75, wy * 0.62)); ax = Math.max(-1, Math.min(1, (wy - this.kopfDreh) / 0.7)); ay = Math.max(-1, Math.min(1, (Math.atan2(o.ziel[1] - (y + this.huefte.position.y + 0.72), d) + this.kopf.rotation.x) / 0.55)); }
    } else if (!los) { this.augUhr -= dt; if (this.augUhr < 0) { this.augUhr = 0.7 + Math.random() * 2.6; this.augZiel = Math.random() < 0.45 ? [0, 0] : [(Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.7]; } [ax, ay] = this.augZiel; }
    const ru = Math.min(1, dt * 18); this.aug[0] += (ax - this.aug[0]) * ru; this.aug[1] += (ay - this.aug[1]) * ru;
    this.pupillen.position.set(this.aug[0] * 0.012, this.aug[1] * 0.008, 0); this.glanz.position.set(this.aug[0] * 0.0045, this.aug[1] * 0.003, 0);
    this.kopfDreh += ((o.blick || ky) - this.kopfDreh) * Math.min(1, dt * (o.blick ? 14 : 5)); this.kopf.rotation.y = this.kopfDreh + Math.sin(t * 0.6) * 0.06;
    if (this.hut) {
      const grenze = (x) => Math.max(-0.24, Math.min(0.24, x));
      this.hut.rotation.x = grenze(f.hx.hin(-0.05 - this.kopf.rotation.x * 0.35 + g*0.04, dt, -vor*0.23 - hoch*0.09));
      this.hut.rotation.z = grenze(f.hz.hin(-this.kopf.rotation.z * 0.5 + schub*0.038, dt, seit*0.23));
      this.hut.position.y = this.d.hutOrt[1] + schub*schub*0.009;
    }
    // Arme: Ziel je nach Tätigkeit
    for (let i = 0; i < 2; i++) {
      const k = i ? 1 : -1; let x = Math.sin(t * 2 + i) * 0.04, z = 0.25;
      const schwingen = !(tablett || tanzt || o.traegt || o.arbeitet || o.klavier || o.isst || o.sitzt || o.panik || o.freut || (o.winkt && i) || los || o.liegt);
      if (o.traegt === 'koch') { x = -2.95 + Math.sin(t * 9 + i) * 0.06; z = 0.15; } else if (o.traegt) { x = -1.24; z = -0.21; } else if (o.arbeitet) { x = -1.05 + (i ? Math.sin(t * 11) * 0.35 : 0); z = -0.2; } else if (o.klavier) { x = -1.2 + Math.max(0, Math.sin(t * 7.5 + i * 2.4)) * 0.16; z = -0.05 + Math.sin(t * 1.15) * 0.18 * k; } else if (o.isst) { x = i ? -1.1 - Math.max(0, Math.sin(t * 3.5)) * 0.95 : -0.9; z = i ? -0.35 : 0.0; } else if (o.sitzt) { x = -0.75; z = -0.08; } if (o.panik && !o.traegt) { x = -2.7 + Math.sin(t * 19 + i * 2) * 0.35; z = 0.45; } if (o.freut) { x = -2.5 + Math.sin(t * 12 + i) * 0.3; z = 0.2; } if (o.winkt && i) { x = -2.6; z = 0.2 + Math.sin(t * 11) * 0.35; }
      if (tablett) { x = -1.31; z = -0.1; }
      else if (tanzt) { x = -1.32 + k * tanz * 0.94; z = 0.58; }
      if (los) { x = -1.5 + Math.sin(t * 17 + i * 2.1) * 1.3; z = 0.75 + Math.cos(t * 14 + i) * 0.5; } if (o.liegt) { x = -0.4; z = 1.25; }
      const [fx, fz] = this.ar[i];
      this.arme[i].rotation.x = fx.hin(x, dt, vor * 0.23 + hoch * 0.1) - (schwingen ? g*k*0.56 : 0);
      this.arme[i].rotation.z = k * Math.max(-0.4, fz.hin(z, dt, Math.abs(hoch) * 0.07 + seit * 0.14 * k));
      let bx = Math.min(0, k * tanz) * 0.52;
      if (o.sitzt) bx = -1.45;
      if (los) bx = Math.sin(t * 15 + i * PI);
      if (o.liegt) bx = -1.1 + Math.sin(t * 6 + i * 2) * 0.22;
      const bein = this.beine[i], schritt = o.sitzt || los || o.liegt ? 0 : k*g;
      bein.rotation.x = this.be[i].hin(bx, dt, vor * 0.12) + schritt * (o.rennt ? 0.93 : 0.68);
      bein.position.y = -0.052 * schritt*schritt + Math.max(0, -k*schub)*0.033;
    }
    // Gesicht
    this.blinzel -= dt;
    if (this.blinzel < 0) this.blinzel = 1.6 + Math.random() * 3.5;
    const offen = o.zu ? 0 : Math.min(1, Math.abs(this.blinzel - 0.085) / 0.063);
    this.augen.scale.y = 0.13 + offen * (o.panik || los ? 1.06 : o.schwankt ? 0.42 : 0.87);
    const auf = o.panik || los || o.staunt ? 1.25 : o.redet ? 0.45 + Math.abs(Math.sin(t * 13)) * 0.7 : o.isst ? Math.max(0, Math.sin(t * 7)) * 0.7 : o.freut ? 0.9 : 0.01; this.mundAuf += (auf - this.mundAuf) * Math.min(1, dt * 16); this.mund.scale.set(0.85 + this.mundAuf * 0.15, Math.max(0.02, this.mundAuf), 1); this.mund.visible = this.mundAuf > 0.06;
    if (this.laecheln) this.laecheln.visible = !this.mund.visible && !o.sauer;
    const br = o.sauer || this.d.streng ? -0.45 : o.panik || los ? 0.5 : 0.08; this.braueZiel += (br - this.braueZiel) * Math.min(1, dt * 10); this.brauen.forEach((b, i) => {
      const k = i ? 1 : -1, y = 0.309 + (o.panik || los ? 0.012 : 0) - (o.sauer ? 0.009 : 0);
      b.position.set(k*0.09, y, 0.256 * Math.sqrt(1 - (0.09 / 0.27)**2 - ((y-0.16)/0.25)**2));
      b.rotation.set(-0.64, k*0.4, -k*this.braueZiel, 'YXZ');
      b.scale.x = k;
    });
  }
}

/** Stromausfall: Jeder Koch trägt eine Kerze auf der Mütze */
export const kerze = () => bauen((b) => { b.mit(stoff(0xf0b03c, { art: 'glanz' })).dreh([[0.07, 0], [0.085, 0.012], [0.03, 0.02]], 12, { boden: true }); b.mit(stoff(0xfdf3dc)).dreh([[0.03, 0.015], [0.03, 0.15], [0.02, 0.158], [0, 0.16]], 10); b.mit(stoff(0xffc04a, { leucht: 4 })).bei(0, 0.2, 0, () => { b.mass(0.6, 1.3, 0.6); b.kugel(0.034, 1, 0); }); b.mit(stoff(0xfff3c0, { leucht: 4 })).bei(0, 0.188, 0.01, () => { b.mass(0.6, 1, 0.6); b.kugel(0.02, 1, 0); }); });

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
