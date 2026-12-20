// Grundriss: wo alles steht. Räume: 'k' Küche, 's' Saal. Beide werden immer von vorne gezeigt:
// x nach rechts, z nach vorne (zur Kamera), y nach oben. Masse in Metern.
// Der Saal liegt hinter der Küche. Die Schwingtür ist in der Küche oben im Bild und im Saal unten:
// Wer nach oben hinausläuft, läuft im Saal einfach weiter nach oben. Die Tasten ändern ihre Richtung nie.

export const THEKE = 0.74;          // Höhe der Arbeitsflächen
export const TISCH = 0.6;           // Höhe der Tische im Saal

export const RAUM = {
  // tuer, tuerZ: Mitte der Schwingtür; hinein: in welche Richtung (z) es von dort in den Raum geht
  k: { x0: -4.8, x1: 4.8, z0: -3.4, z1: 3.3, tuer: 2.95, tuerZ: -3.4, hinein: 1, tuerBreite: 1.6 },
  s: { x0: -5.6, x1: 5.6, z0: -3.6, z1: 3.5, tuer: 0, tuerZ: 3.5, hinein: -1, tuerBreite: 1.7 },
};
/** Der Punkt vor der Schwingtür, so viele Meter im Raum drin */
export const vorTuer = (raum, weit = 0) => { const w = RAUM[raum]; return { x: w.tuer, z: Math.round((w.tuerZ + w.hinein * weit) * 1000) / 1000 }; };
/** So viele Meter ist z von der Wand mit der Schwingtür weg */
export const hinterTuer = (raum, z) => (z - RAUM[raum].tuerZ) * RAUM[raum].hinein;
// Der Eingang für die Gäste in der Rückwand des Saals: verdeckt im Windfang, in seiner Mitte, im Saal drin
export const EINGANG = [[1.8, -4.45], [0, -4.45], [0, -3.05]];
// Der Flügel: Ort, Drehung und wo der Pianist sitzt
export const FLUEGEL = { x: -3.95, z: -2.65, dreh: -1.85, hocker: 1.15 };

// Stationen: ort = Mitte des Gefässes oder der Sache, h = Höhe, dreh = Blickrichtung der Vorderseite
export const STATIONEN = {
  // Herd
  pfanne1: { raum: 'k', art: 'pfanne', x: -1.65, z: -2.98, h: 0.79 },
  pfanne2: { raum: 'k', art: 'pfanne', x: -0.8, z: -2.98, h: 0.79 },
  pfanne3: { raum: 'k', art: 'pfanne', x: 0.05, z: -2.98, h: 0.79 },
  topf: { raum: 'k', art: 'topf', x: 0.9, z: -2.98, h: 0.79 },
  // Vorräte
  kartoffel: { raum: 'k', art: 'vorrat', zutat: 'kartoffel', x: -4.35, z: -2.15, h: 0.95 },
  karotte: { raum: 'k', art: 'vorrat', zutat: 'karotte', x: -4.35, z: -1.45, h: 0.95 },
  tomate: { raum: 'k', art: 'vorrat', zutat: 'tomate', x: -4.35, z: -0.75, h: 0.95 },
  gurke: { raum: 'k', art: 'vorrat', zutat: 'gurke', x: -4.35, z: -0.05, h: 0.95 },
  zwiebel: { raum: 'k', art: 'vorrat', zutat: 'zwiebel', x: -4.35, z: 0.65, h: 0.95 },
  kuehlschrank: { raum: 'k', art: 'vorrat', zutat: 'steak', x: -4.2, z: 1.85, h: 1.0 },
  // Arbeitsplätze
  brett1: { raum: 'k', art: 'brett', x: -1.08, z: 0.78, h: 0.79 },
  brett2: { raum: 'k', art: 'brett', x: 0.28, z: 0.78, h: 0.79 },
  pass1: { raum: 'k', art: 'pass', x: 4.4, z: 0.2, h: 0.75 },
  pass2: { raum: 'k', art: 'pass', x: 4.4, z: 1.1, h: 0.75 },
  pass3: { raum: 'k', art: 'pass', x: 4.4, z: 2.0, h: 0.75 },
  spuele: { raum: 'k', art: 'spuele', x: 4.4, z: -1.75, h: 0.7 },
  teller: { raum: 'k', art: 'teller', x: 4.4, z: -0.75, h: 0.76 },
  muell: { raum: 'k', art: 'muell', x: 1.42, z: 0.75, h: 0.55 },
  becken: { raum: 'k', art: 'becken', x: -3.55, z: -3.0, h: 0.75 },
  loescher: { raum: 'k', art: 'loescher', x: 1.72, z: -3.2, h: 0.55 },
  mopp: { raum: 'k', art: 'mopp', x: 4.2, z: -3.1, h: 0.6 },
  // Saal
  tisch1: { raum: 's', art: 'tisch', nr: 1, x: -2.45, z: -1.35, h: TISCH },
  tisch2: { raum: 's', art: 'tisch', nr: 2, x: 2.6, z: -1.35, h: TISCH },
  tisch3: { raum: 's', art: 'tisch', nr: 3, x: -3.15, z: 1.2, h: TISCH },
  tisch4: { raum: 's', art: 'tisch', nr: 4, x: 3.15, z: 1.2, h: TISCH },
  // die Durchreiche rechts neben der Schwingtür: dieselben Teller wie auf pass1 bis pass3
  luke1: { raum: 's', art: 'luke', pass: 'pass1', x: 1.6, z: 3.3, h: 0.75 },
  luke2: { raum: 's', art: 'luke', pass: 'pass2', x: 2.25, z: 3.3, h: 0.75 },
  luke3: { raum: 's', art: 'luke', pass: 'pass3', x: 2.9, z: 3.3, h: 0.75 },
  wein: { raum: 's', art: 'wein', x: 5.1, z: -0.55, h: 0.75 },
};
for (const id in STATIONEN) STATIONEN[id].id = id;

export const STUHL = 0.8;           // der Gast sitzt so weit hinter dem Tisch
export const TISCHE = ['tisch1', 'tisch2', 'tisch3', 'tisch4'];
export const PFANNEN = ['pfanne1', 'pfanne2', 'pfanne3'];

// Hindernisse: Rechtecke [x0,z0,x1,z1] und Kreise [x,z,r]
export const HINDERNISSE = {
  k: {
    eckig: [[-4.8, -3.4, 1.3, -2.6], [-4.8, -2.7, -4.05, 1.22], [-4.8, 1.3, -3.85, 2.42], [4.05, -2.45, 4.8, 3.3], [-1.75, 0.3, 0.95, 1.25]],
    rund: [[1.42, 0.75, 0.22], [1.72, -3.25, 0.16], [4.2, -3.2, 0.16]],
  },
  s: {
    eckig: [[1.12, 3.06, 3.38, 3.5], [4.75, -1.0, 5.6, -0.1], [-5.6, -3.6, -3.05, -1.75], [2.3, -3.6, 3.9, -3.17]],       // Durchreiche, Weinwagen, Flügel, Anrichte
    rund: [[-1.45, -3.35, 0.22], [1.45, -3.35, 0.22], ...['tisch1', 'tisch2', 'tisch3', 'tisch4'].flatMap((t) => [[STATIONEN[t].x, STATIONEN[t].z, 0.6], [STATIONEN[t].x, STATIONEN[t].z - STUHL, 0.24]])],
  },
};

/** Schiebt einen Kreis (Figur) aus Wänden und Möbeln heraus. Verändert p = {x, z}. */
export function freihalten(raum, p, r = 0.27) {
  const h = HINDERNISSE[raum], w = RAUM[raum];
  for (let mal = 0; mal < 2; mal++) {
    for (const [x0, z0, x1, z1] of h.eckig) {
      const nx = Math.max(x0, Math.min(p.x, x1)), nz = Math.max(z0, Math.min(p.z, z1));
      const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      if (d > 1e-5) { p.x = nx + (dx / d) * r; p.z = nz + (dz / d) * r; continue; }
      // mittendrin: kürzester Weg hinaus, nicht in die Wand und möglichst nicht ins nächste Möbel
      let best = null; for (const [a, b] of [[x0 - r, p.z], [x1 + r, p.z], [p.x, z0 - r], [p.x, z1 + r]]) { if (a < w.x0 + r - 1e-6 || a > w.x1 - r + 1e-6 || b < w.z0 + r - 1e-6 || b > w.z1 - r + 1e-6) continue; const k = Math.abs(a - p.x) + Math.abs(b - p.z) + (h.eckig.some(([c, e, f, g]) => a > c - r * 0.9 && a < f + r * 0.9 && b > e - r * 0.9 && b < g + r * 0.9) ? 1 : 0); if (!best || k < best[2]) best = [a, b, k]; }
      if (best) { p.x = best[0]; p.z = best[1]; }
    }
    for (const [x, z, k] of h.rund) {
      const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 1e-4;
      if (d < r + k) { p.x = x + (dx / d) * (r + k); p.z = z + (dz / d) * (r + k); }
    }
    p.x = Math.max(w.x0 + r, Math.min(w.x1 - r, p.x));
    p.z = Math.max(w.z0 + r, Math.min(w.z1 - r, p.z));
  }
  return p;
}
