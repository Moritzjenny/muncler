// Bauteile, die in beiden Räumen vorkommen: Schränke, Ente, Lampen, Rosen, Vorhänge …
import { stoff, MUSTER } from '../src/gemeinsam/bau.js';
import { grundform, zufall } from '../src/gemeinsam/form.js';
import { F } from './farben.js';
import { TABLETT as FT, SCHALE } from '../src/gemeinsam/tablett.js';

export const ZUTATFARBE = { kartoffel: 0xc98c42, karotte: 0xf07f22, tomate: 0xd92f20, gurke: 0x3f7d33, zwiebel: 0xd39a4a, steak: 0xb5322c, schnitzel: 0xd9a05a, wurst: 0xc98a6a, zitrone: 0xf2d23c, kartoffelsalat: 0xe8cf7a, buerli: 0xc48a44 };
const P2 = Math.PI * 2;

/** Ente mit Kochmütze und Lorbeer, das Wappen des Hauses. Blickt nach links, Breite etwa 1. */
export function ente(b, s = F.gold, lorbeer = true) {
  b.in(() => {
    b.mit(s);
    b.bei(0.06, -0.1, 0, () => { b.mass(1, 0.62, 0.42); b.kugel(0.25, 2, 0.02); });                       // Körper
    b.bei(0.27, -0.02, 0, () => { b.drehZ(0.6); b.mass(1, 0.45, 0.4); b.kugel(0.11, 1, 0); });             // Schwanz
    b.bei(0.1, -0.07, 0.08, () => { b.drehZ(0.12); b.mass(1, 0.55, 0.35); b.kugel(0.15, 1, 0.02); });      // Flügel
    b.rohr([[-0.06, -0.06, 0], [-0.12, 0.06, 0], [-0.1, 0.16, 0]], [0.12, 0.08, 0.08], 8);                 // Hals
    b.bei(-0.12, 0.19, 0, () => b.kugel(0.105, 2, 0));                                                     // Kopf
    b.bei(-0.23, 0.175, 0, () => { b.mass(1.3, 0.42, 0.8); b.kugel(0.065, 1, 0); });                        // Schnabel
    b.bei(-0.11, 0.27, 0, () => { b.drehZ(-0.08); b.dose(0.075, 0.08, 10, 0.006); b.schieb(0, 0.12, 0); for (let i = 0; i < 5; i++) b.bei(Math.cos((i / 5) * P2) * 0.055, 0, Math.sin((i / 5) * P2) * 0.04, () => b.kugel(0.062, 1, 0)); b.kugel(0.075, 1, 0); });
    b.bei(-0.15, 0.215, 0.095, () => { b.mit(F.dunkel); b.kugel(0.014, 1, 0); });
    if (lorbeer) for (const k of [-1, 1]) b.in(() => {
      b.mit(s); b.mass(k, 1, 1);
      for (let i = 0; i < 6; i++) { const w = -0.85 + i * 0.3, r = 0.5; for (const a of [-0.55, 0.55]) b.bei(Math.cos(w) * r, Math.sin(w) * r + 0.02, 0, () => { b.drehZ(w + Math.PI / 2 + a); b.schieb(0.06, 0, 0); b.mass(1, 0.42, 0.35); b.kugel(0.07, 0, 0); }); }
    });
  });
}

/** Schrankfront: Rückseite bei z=0, Vorderseite bei z=tiefe, von x0 bis x1. */
export function schraenke(b, x0, x1, tiefe, h = 0.69, o = {}) {
  const z = tiefe - 0.05, n = Math.max(1, Math.round((x1 - x0) / 0.66)), w = (x1 - x0) / n;
  b.mit(F.gruenDunkel).kasten(x0, 0, 0, x1, 0.07, z - 0.05, 0);
  b.mit(F.gruen).kasten(x0, 0.07, 0, x1, h, z, 0.004, '-y');
  b.mit(F.goldMatt).kasten(x0, 0.07, z, x1, 0.095, z + 0.012, 0.003);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w + 0.035, c = x0 + (i + 1) * w - 0.035;
    if (o.schubladen && i % 2 === 0) {
      for (const [u, v] of [[0.13, 0.38], [0.41, 0.65]]) { b.mit(F.gruenHell).kasten(a, u, z, c, v, z + 0.025, 0.008); b.mit(F.goldMatt).rahmen(a + 0.035, u + 0.035, c - 0.035, v - 0.035, z + 0.02, 0.014, 0.014, 0.003); knauf(b, (a + c) / 2, (u + v) / 2, z + 0.03); }
    } else {
      b.mit(F.gruenHell).kasten(a, 0.13, z, c, 0.65, z + 0.025, 0.008); b.mit(F.goldMatt).rahmen(a + 0.045, 0.175, c - 0.045, 0.605, z + 0.02, 0.016, 0.014, 0.003);
      knauf(b, i % 2 ? a + 0.02 : c - 0.02, 0.52, z + 0.03);
    }
  }
}
export function knauf(b, x, y, z, r = 0.024) { b.bei(x, y, z, () => { b.mit(F.gold).kugel(r, 1, 0); }); }

export function platte(b, x0, z0, x1, z1, s = F.stein, y = 0.69, d = 0.05) { b.mit(s).kasten(x0, y, z0, x1, y + d, z1, 0.012); }

/** Ein Haufen Gemüse, gestapelt in einer schrägen Kiste. Vorderseite +z. */
/** Die vier Innenwände eines offenen Kastens (kasten zeichnet nur die Aussenseite: Wer hineinschaut, sähe sonst durch ihn hindurch) */
export function innenwaende(b, x0, y0, z0, x1, y1, z1) {
  for (const x of [x0, x1]) b.weg([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [x === x0 ? -99 : 99, y0, z0]);
  for (const z of [z0, z1]) b.weg([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [x0, y0, z === z0 ? -99 : 99]);
}
export function kiste(b, zutat, breite = 0.6, tiefe = 0.56, samen = 1) {
  const r = zufall(samen * 31 + 5);
  b.in(() => {
    b.schieb(0, 0.02, 0); b.drehX(0.3);
    b.mit(F.kisteDunkel).kasten(-breite / 2, 0, -tiefe / 2, breite / 2, 0.02, tiefe / 2, 0);
    for (const s of [-1, 1]) for (const y of [0.02, 0.105]) b.mit(F.kiste).kasten(s * breite / 2 - 0.012, y, -tiefe / 2, s * breite / 2 + 0.012, y + 0.075, tiefe / 2, 0.004);
    for (const z of [-tiefe / 2, tiefe / 2]) for (const y of [0.02, 0.105]) b.mit(F.kiste).kasten(-breite / 2, y, z - 0.012, breite / 2, y + 0.075, z + 0.012, 0.004);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.mit(F.kisteDunkel).kasten(x * (breite / 2 - 0.03) - 0.02, 0, z * (tiefe / 2 - 0.03) - 0.02, x * (breite / 2 - 0.03) + 0.02, 0.2, z * (tiefe / 2 - 0.03) + 0.02, 0.003);
    const lang = zutat === 'karotte' || zutat === 'gurke';
    for (let lage = 0; lage < 2; lage++) {
      const nx = lang ? 2 : 3, nz = lang ? 4 - lage : 3 - lage;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.in(() => {
        b.schieb(((i + 0.5) / nx - 0.5) * (breite - 0.06) + (r() - 0.5) * 0.02, 0.1 + lage * 0.085, ((j + 0.5) / nz - 0.5) * (tiefe - 0.08) + (r() - 0.5) * 0.02);
        if (lang) { b.drehY((r() - 0.5) * 0.35 + (i ? Math.PI : 0)); b.mass(0.82); } else { b.drehY(r() * 6); b.drehZ((r() - 0.5) * 0.7); b.mass(zutat === 'kartoffel' ? 0.82 : 0.95); }
        gemuese(b, zutat, Math.floor(r() * 2), r);
      });
    }
  });
}
export function gemuese(b, zutat, v = 0, r = Math.random) {
  const f = stoff(ZUTATFARBE[zutat]).f, h = 0.92 + r() * 0.16;
  b.mit(stoff([f[0] * h, f[1] * h, f[2] * h], { art: zutat === 'tomate' ? 'glanz' : 'matt' }));
  for (const fl of grundform(zutat, v).flaechen) b.flaeche(fl.p);
  if (zutat === 'karotte') b.bei(0.17, 0, 0, () => gruenzeug(b));
  if (zutat === 'tomate') b.bei(0, 0.066, 0, () => stern(b));
}
/** Karottenkraut, wächst nach +x */
export function gruenzeug(b) {
  for (let i = 0; i < 6; i++) b.in(() => { b.drehX(i * 1.05); b.drehZ(0.35 + (i % 2) * 0.2); b.mit(i % 2 ? F.blatt : F.blattDunkel); b.schieb(0.06, 0, 0); b.mass(1, 0.28, 0.4); b.kugel(0.065, 0, 0.1, i + 1); });
}
export function stern(b) {
  b.mit(F.blatt);
  for (let i = 0; i < 5; i++) b.in(() => { b.drehY((i / 5) * P2); b.weg([[0.004, 0.012, 0.012], [0.055, 0.0, 0], [0.004, 0.012, -0.012]], [0, -1, 0]); });
  b.zylinder(0.006, 0.005, 0.03, 5);
}

export function topf(b, r = 0.2, h = 0.2, deckel = true) {
  b.mit(F.kupfer).dreh([[r * 0.92, 0], [r, 0.02], [r, h], [r * 1.05, h + 0.012]], 14, { boden: true });
  if (deckel) { b.dreh([[r * 1.05, h + 0.012], [r * 0.9, h + 0.045], [r * 0.3, h + 0.075], [0, h + 0.08]], 14); b.mit(F.gold); b.bei(0, h + 0.105, 0, () => b.kugel(0.028, 1, 0)); }
  for (const s of [-1, 1]) b.mit(F.gold).rohr([[s * r, h * 0.8, 0.05], [s * (r + 0.06), h * 0.82, 0.04], [s * (r + 0.06), h * 0.82, -0.04], [s * r, h * 0.8, -0.05]], 0.011, 5);
}
/** Kupferpfanne an der Wand, hängt an einem Haken bei 0,0,0 */
export function haengepfanne(b, r) {
  b.mit(F.goldMatt).rohr([[0, 0.02, 0], [0, 0, 0.03], [0, -0.03, 0.03]], 0.007, 5);
  b.mit(F.eisen).kasten(-0.014, -0.3, 0.012, 0.014, -0.02, 0.03, 0.004);
  b.bei(0, -0.3 - r, 0.02, () => { b.drehX(Math.PI / 2); b.mit(F.kupfer).dreh([[r * 0.85, 0], [r * 1.02, 0.06], [r * 0.94, 0.06], [r * 0.8, 0.012], [0, 0.012]], 14); });
}
export function teller(b, r = 0.2) { b.mit(F.porzellan).dreh([[0, 0], [r * 0.55, 0], [r, 0.028], [r * 0.98, 0.034], [r * 0.62, 0.01], [0, 0.01]], 16); }
export function tellerstapel(b, n, r = 0.2) { for (let i = 0; i < n; i++) b.bei((i * 37 % 7 - 3) * 0.0015, i * 0.021, (i * 23 % 5 - 2) * 0.0015, () => teller(b, r)); }
export function pfeffermuehle(b, h = 0.3) {
  b.mit(F.holzDunkel).dreh([[0.052, 0], [0.056, 0.02], [0.045, 0.06], [0.032, h * 0.42], [0.045, h * 0.6], [0.047, h * 0.7], [0.03, h * 0.74], [0.042, h * 0.8], [0.044, h * 0.9], [0.02, h * 0.97]], 10, { boden: true, deckel: true });
  b.bei(0, h, 0, () => b.mit(F.gold).kugel(0.018, 1, 0));
}
export function haengelampe(b, y0, r = 0.36) {        // Aufhängung oben bei y=0, Schirm bei y0 (negativ)
  b.mit(F.goldMatt).zylinder(0.012, 0.012, y0, 6); b.bei(0, y0, 0, () => {
    b.mit(F.gold).dreh([[0.06, 0], [0.07, 0.03], [0.04, 0.1], [0.02, 0.14]], 10, { boden: true, deckel: true });
    b.mit(F.gruen).dreh([[r, -0.2], [r * 0.93, -0.12], [r * 0.6, -0.02], [0.06, 0.01]], 14);
    b.mit(F.gold).dreh([[r - 0.012, -0.215], [r + 0.012, -0.215], [r + 0.012, -0.185], [r - 0.012, -0.185]], 14);
    b.mit(F.creme).dreh([[0.05, -0.02], [r * 0.58, -0.035], [r * 0.9, -0.13], [r - 0.012, -0.2]], 14);
    b.mit(F.licht); b.bei(0, -0.16, 0, () => b.kugel(0.085, 1, 0));
  });
}
export function rosen(b, r = 0.22, n = 16, samen = 2) {
  const rnd = zufall(samen);
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 1.15, s = Math.sqrt(Math.max(0, 1 - y * y)), w = i * 2.4;
    b.bei(Math.cos(w) * s * r, y * r * 0.85, Math.sin(w) * s * r, () => {
      b.mit(i % 3 ? F.rose : F.rot).kugel(r * 0.34, 1, 0.14, i + 3);
      if (rnd() < 0.6) { b.mit(i % 2 ? F.blatt : F.blattDunkel); b.schieb(Math.cos(w) * r * 0.2, -r * 0.2, Math.sin(w) * r * 0.2); b.mass(1, 0.4, 1); b.kugel(r * 0.3, 0, 0.2, i); }
    });
  }
}
export function vase(b, h = 0.3, r = 0.13) { b.mit(F.gold).dreh([[r * 0.7, 0], [r * 0.75, h * 0.08], [r * 0.3, h * 0.2], [r * 0.45, h * 0.35], [r, h * 0.7], [r * 0.9, h * 0.92], [r * 1.12, h]], 12, { boden: true, deckel: true }); }
/** Wandleuchter mit drei Kerzen, Wand bei z=0 */
export function leuchter(b, n = 3) {
  b.mit(F.gold).kasten(-0.035, -0.22, 0, 0.035, 0.1, 0.025, 0.01);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.16, y = i === (n - 1) / 2 ? 0.1 : 0.02;
    b.mit(F.goldMatt).rohr([[0, -0.1, 0.02], [x * 0.6, -0.14, 0.1], [x, y - 0.05, 0.12], [x, y, 0.12]], 0.011, 5);
    b.bei(x, y, 0.12, () => kerze(b, 0.14)); }
}
export function kerze(b, h = 0.14) {
  b.mit(F.gold).zylinder(0.035, 0.04, 0.016, 8); b.mit(F.creme).bei(0, 0.016, 0, () => b.zylinder(0.018, 0.016, h, 7));
  b.mit(F.flamme).bei(0, h + 0.05, 0, () => b.dreh([[0, -0.03], [0.018, 0], [0.012, 0.03], [0, 0.065]], 6));
}
/** Gerafter Vorhang von x0 bis x1 (Wand bei z=0), oben y1, unten y0; raff: Höhe der Kordel; zu: Seite, zu der er gezogen ist */
export function vorhang(b, x0, x1, y0, y1, raff, zu, tiefe = 0.1) {
  const n = 12, reihen = 9, breite = x1 - x0;
  const p = (i, j) => {
    const y = y1 + ((y0 - y1) * j) / reihen, t = Math.max(0, 1 - Math.abs(y - raff) / (y > raff ? y1 - raff : (raff - y0) * 1.6));
    const eng = 1 - 0.62 * t * t, u = i / n, x = zu < 0 ? x0 + u * breite * eng : x1 - (1 - u) * breite * eng;
    return [x, y, 0.05 + tiefe * (0.5 + 0.5 * Math.cos(i * Math.PI)) * (0.6 + 0.4 * eng)];
  };
  b.mit(F.vorhang);
  for (let i = 0; i < n; i++) for (let j = 0; j < reihen; j++) b.flaeche([p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j)]);
  const xk = zu < 0 ? x0 + breite * 0.2 : x1 - breite * 0.2;
  // Raffhalter: eine goldene Kordel, die den gerafften Vorhang umschlingt, mit Quaste vorne (vorher nur ein flaches Oval, Moritz: «sollte eher ein Bund sein»)
  const ex = breite * 0.21, ez = 0.065, cz = 0.088, ring = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [xk + Math.cos(a) * ex, raff + Math.sin(a * 3) * 0.006, cz + Math.sin(a) * ez]; });
  b.mit(F.gold).rohr(ring, 0.016, 7);
  b.bei(xk + ex * 0.35, raff + 0.01, cz + ez + 0.004, () => { b.kugel(0.022, 1, 0); b.rohr([[0, 0, 0], [0.01, -0.07, 0.006]], 0.007, 5, false); b.bei(0.012, -0.11, 0.008, () => { b.mass(1, 1.7, 1); b.kugel(0.022, 1, 0.02); }); });
}

/** Rotes Tablett der Selbstbedienung, liegt auf y = 0, lang in z. Es ist so gross, dass ein Teller (Durchmesser 54 cm) in die Mitte passt und eine Tasse in die Ecke: TABLETT = halbe Breite, halbe Länge, Höhe der Fläche */
export const TABLETT = [0.3, 0.37, 0.008];
export function schienentablett(b, s = stoff(0xb53622, { art: 'glanz' })) { const [x, z, d] = TABLETT, r = 0.016, h = 0.022; b.mit(s).kasten(-x, 0, -z, x, d, z, 0.004); b.kasten(-x, d, -z, -x + r, h, z, 0.004); b.kasten(x - r, d, -z, x, h, z, 0.004); b.kasten(-x, d, -z, x, h, -z + r, 0.004); b.kasten(-x, d, z - r, x, h, z, 0.004); }

const GEIST = new Map();
/** Alles, was fn baut, sieht man nur in der Ich-Sicht (Decke, Vorderwand): Von oben schaut man dort hindurch.
 *  art 1: fest. art 2: lässt beim Backen das Licht von oben durch (Decken), damit die Wände so hell bleiben wie im Blick von oben. */
export function nurIch(b, art, fn) {
  const n = b.dreiecke.length; fn(b);
  for (let i = n; i < b.dreiecke.length; i++) { const d = b.dreiecke[i], k = d[3]; let q = GEIST.get(k); if (!q) GEIST.set(k, (q = {})); d[3] = q[art] || (q[art] = { ...k, nurIch: art }); }
}
/** Dunkle Fläche aussen um die Wände, damit man von oben nicht hinter die Kulisse sieht */
export function aussen(b, R, h, vorne) {
  const w = 7, s = stoff(0x24140e); b.mit(s);
  b.flaeche([[R.x0 - w, h, R.z0], [R.x1 + w, h, R.z0], [R.x1 + w, h, R.z0 - w], [R.x0 - w, h, R.z0 - w]]);
  b.flaeche([[R.x0 - w, h, vorne], [R.x0, h, vorne], [R.x0, h, R.z0], [R.x0 - w, h, R.z0]]);
  b.flaeche([[R.x1, h, vorne], [R.x1 + w, h, vorne], [R.x1 + w, h, R.z0], [R.x1, h, R.z0]]);
}

/** Das Tablett der Mensa mit drei Fächern (Masse: tablett.js). Der Boden der Fächer liegt auf y = dick, das Tablett steht auf y = 0 */
export function faechertablett(b, s = stoff(0x517eb0, { art: 'glanz' })) {
  const { b: x, t: z, innenB: ix, innenT: iz, rand, steg, stegX, dick: d } = FT, e = 0.006;
  b.mit(s).kasten(-x, 0, -z, x, d, z, 0.006); b.kasten(-x, d, -z, -ix, d + rand, z, 0.005); b.kasten(ix, d, -z, x, d + rand, z, 0.005); b.kasten(-ix, d, -z, ix, d + rand, -iz, 0.005); b.kasten(-ix, d, iz, ix, d + rand, z, 0.005);
  b.kasten(stegX - e, d, -iz, stegX + e, d + steg, iz, 0.004); b.kasten(stegX + e, d, -e, ix, d + steg, e, 0.004);
}
/** Einsatzschale aus Blech, innen hohl. Der Ursprung liegt in der Mitte auf der Höhe ihres Rands */
export function gnschale(b, s = F.stahl) {
  // Eine zusammenhängende Blechhaut. Der Einzug lässt bei 28 mm Stapelabstand
  // gut 4 mm für die 3 mm starke Wand der nächsten Schale.
  const { b: x, t: z, h, rand: r, einzug: u, blech: d } = SCHALE;
  const ring = (a, y) => [[-x - a, y, z + a], [x + a, y, z + a], [x + a, y, -z - a], [-x - a, y, -z - a]];
  const profil = [ring(-u, -h), ring(0, -0.006), ring(r, -0.006), ring(r, -0.002), ring(r - 0.002, 0), ring(-d, 0), ring(-u - d, -h + d)];
  b.mit(s).flaeche(profil[0].slice().reverse());
  for (let i = 1; i < profil.length; i++) {
    const unten = profil[i - 1], oben = profil[i];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      b.flaeche([unten[j], unten[k], oben[k], oben[j]]);
    }
  }
  b.flaeche(profil.at(-1));
}

/** Himmel hinter einem Fenster, von p nach q (x, z): stufen [[Höhe, Farbe], …], dazwischen fein abgestuft. Wolken zeichnet das Spiel darauf (MUSTER.himmel). hinter: ein Punkt auf der Rückseite */
export function himmelsband(b, p, q, hinter, stufen, leucht = 1) {
  for (let i = 0; i + 1 < stufen.length; i++) {
    const [y0, a] = stufen[i], [y1, c] = stufen[i + 1], n = Math.max(1, Math.round((y1 - y0) / 0.16));
    for (let k = 0; k < Math.min(n, 12); k++) { const m = Math.min(n, 12), t = (k + 0.5) / m, f = [16, 8, 0].map((s) => (((a >> s) & 255) + (((c >> s) & 255) - ((a >> s) & 255)) * t) / 255), u = y0 + ((y1 - y0) * k) / m, v = y0 + ((y1 - y0) * (k + 1)) / m; b.mit(stoff(f, { leucht, muster: MUSTER.himmel })).weg([[p[0], u, p[1]], [q[0], u, q[1]], [q[0], v, q[1]], [p[0], v, p[1]]], hinter); }
  }
}
