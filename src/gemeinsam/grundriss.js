// Grundriss: wo alles steht. Jeder Ort der Laufbahn hat seinen eigenen Plan (eintragen), und es gilt immer der, der zuletzt mit
// amOrt(id) gewählt wurde: Was dieses Modul ausführt (RAUM, STATIONEN, HINDERNISSE, TISCHE, PFANNEN, EINGANG, FLUEGEL), zeigt dann dorthin.
// Hier unten steht der Plan der Muncler Cuisine; die andern stehen bei ihrem Ort in orte/<id>.js.
// Räume: 'k' Küche, 's' Saal (an jedem Ort: der Gästebereich). Beide werden immer von vorne gezeigt:
// x nach rechts, z nach vorne (zur Kamera), y nach oben. Masse in Metern.
// Der Saal liegt hinter der Küche. Die Schwingtür ist in der Küche oben im Bild und im Saal unten:
// Wer nach oben hinausläuft, läuft im Saal einfach weiter nach oben. Die Tasten ändern ihre Richtung nie.

export const THEKE = 0.74;          // Höhe der Arbeitsflächen
export const TISCH = 0.6;           // Höhe der Tische im Saal

const C_RAUM = {
  // tuer, tuerZ: Mitte der Schwingtür (x, z); hinein: in welche Richtung (z) es von dort in den Raum geht. quer: Die Tür sitzt in einer Seitenwand,
  // hinein gilt dann entlang x (so an der Raststätte: Tür und Durchreiche liegen in derselben Wand, der Raum nebenan ist wirklich nebenan)
  k: { x0: -4.8, x1: 4.8, z0: -3.4, z1: 3.3, tuer: 2.95, tuerZ: -3.4, hinein: 1, tuerBreite: 1.6 },
  s: { x0: -5.6, x1: 5.6, z0: -3.6, z1: 3.5, tuer: 0, tuerZ: 3.5, hinein: -1, tuerBreite: 1.7 },
};
const R3 = (v) => Math.round(v * 1000) / 1000;
/** Der Punkt vor der Schwingtür, so viele Meter im Raum drin (weit) und so viele neben ihrer Mitte (seit) */
export const vorTuer = (raum, weit = 0, seit = 0) => { const w = RAUM[raum]; return w.quer ? { x: R3(w.tuer + w.hinein * weit), z: R3(w.tuerZ + seit) } : { x: seit ? R3(w.tuer + seit) : w.tuer, z: R3(w.tuerZ + w.hinein * weit) }; };
/** So viele Meter ist der Punkt p von der Wand mit der Schwingtür weg */
export const hinterTuer = (raum, p) => { const w = RAUM[raum]; return (w.quer ? p.x - w.tuer : p.z - w.tuerZ) * w.hinein; };
/** So weit liegt p neben der Mitte der Schwingtür (entlang der Wand) */
export const nebenTuer = (raum, p) => { const w = RAUM[raum]; return w.quer ? p.z - w.tuerZ : p.x - w.tuer; };
/** Wohin man schaut, wenn man durch die Schwingtür in den Raum kommt */
export const tuerBlick = (raum) => { const w = RAUM[raum]; return w.quer ? (w.hinein > 0 ? Math.PI / 2 : -Math.PI / 2) : w.hinein > 0 ? 0 : Math.PI; };
// Der Eingang für die Gäste in der Rückwand des Saals: verdeckt im Windfang, in seiner Mitte, im Saal drin
const C_EINGANG = [[1.8, -4.45], [0, -4.45], [0, -3.05]];
// Der Flügel: Ort, Drehung und wo der Pianist sitzt
const C_FLUEGEL = { x: -3.95, z: -2.65, dreh: -1.85, hocker: 1.15 };

// Stationen: ort = Mitte des Gefässes oder der Sache, h = Höhe, dreh = Blickrichtung der Vorderseite
const C_STATIONEN = {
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
  luxus: { raum: 'k', art: 'luxus', x: 3.2, z: 3.5, h: 0.8, dreh: Math.PI },      // der goldene Wagen (luxus.js, brenner.js). Er steht vorne vor der Garderobe, wo ohnehin niemand mehr hinkommt: So versperrt er keinen Weg
  // Küchengeräte, die man erst kaufen muss (geraet: Name in GERAETE). Sie stehen auf der hinteren Arbeitsfläche zwischen Becken und Herd
  fritteuse: { raum: 'k', art: 'fritteuse', geraet: 'fritteuse', x: -2.93, z: -2.84, h: 0.79 },
  schneider: { raum: 'k', art: 'schneider', geraet: 'schneider', x: -2.33, z: -2.84, h: 0.79 },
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

export const STUHL = 0.8;           // der Gast sitzt so weit hinter dem Tisch
const C_TISCHE = ['tisch1', 'tisch2', 'tisch3', 'tisch4'];

// Hindernisse: Rechtecke [x0,z0,x1,z1] und Kreise [x,z,r]
const C_HINDERNISSE = {
  k: {
    eckig: [[-4.8, -3.4, 1.3, -2.6], [-4.8, -2.7, -4.05, 1.22], [-4.8, 1.3, -3.85, 2.42], [4.05, -2.45, 4.8, 3.3], [-1.75, 0.3, 0.95, 1.25]],
    rund: [[1.42, 0.75, 0.22], [1.72, -3.25, 0.16], [4.2, -3.2, 0.16]],
  },
  s: {
    eckig: [[1.12, 3.06, 3.38, 3.5], [4.75, -1.0, 5.6, -0.1], [-5.6, -3.6, -3.05, -1.75], [2.3, -3.6, 3.9, -3.17]],       // Durchreiche, Weinwagen, Flügel, Anrichte
    rund: [[-1.45, -3.35, 0.22], [1.45, -3.35, 0.22], ...C_TISCHE.flatMap((t) => [[C_STATIONEN[t].x, C_STATIONEN[t].z, 0.6], [C_STATIONEN[t].x, C_STATIONEN[t].z - STUHL, 0.24]])],
  },
};

// ---------- Welcher Plan gilt ----------
const PLAENE = {};
export let RAUM, STATIONEN, HINDERNISSE, TISCHE, PFANNEN, EINGANG, FLUEGEL, PLAN = null;
/**
 * Trägt den Plan eines Orts ein: { RAUM, STATIONEN, HINDERNISSE, EINGANG, FLUEGEL?, hinaus? }. Was sich aus den Stationen ergibt, steht danach
 * auch im Plan: PFANNEN, TOEPFE, FRITTEUSEN, HEISS (alle drei zusammen), BRETTER, PASS, TISCHE, KESSEL_ORTE, SCHALEN und VORRAT (Zutat → Station).
 * hinaus(x, z): der Weg eines Gastes von dort zum Ausgang. START(i): wo der i-te Koch zu Beginn steht.
 * DURCH: die offene Durchreiche (aus SCHIENE.durch), für beide Lagen gleich beschrieben. a: die Achse quer zur gemeinsamen Wand ('x': Der Gästebereich liegt
 * rechts neben der Küche, 'z': Er liegt dahinter), b: die Achse entlang der Wand, d: der Versatz (Ort drüben + d = Ort in der Küche), vor: in welche Richtung
 * es von der Küche aus hinübergeht (1 oder −1), k und s: wo die Wand in der Küche und drüben steht, rand: bis dorthin fliegt drüben etwas, offen und y: die Öffnung
 */
export function eintragen(id, plan) {
  const S = plan.STATIONEN, von = (art) => Object.keys(S).filter((k) => S[k].art === art); for (const s in S) S[s].id = s; plan.id = id;
  Object.assign(plan, { PFANNEN: von('pfanne'), TOEPFE: von('topf'), FRITTEUSEN: von('fritteuse'), BRETTER: von('brett'), PASS: von('pass'), TISCHE: von('tisch'), KESSEL_ORTE: von('kessel'), SCHALEN: von('schale'), VORRAT: Object.fromEntries(von('vorrat').map((k) => [S[k].zutat, k])) });
  { const L = plan.SCHIENE?.durch, K = plan.RAUM.k, G = plan.RAUM.s; plan.DURCH = !L ? null : L.dz !== undefined ? { a: 'z', b: 'x', d: L.dz, vor: -1, k: K.z0, s: Math.min(G.z1, K.z0 - L.dz), rand: Math.min(G.z1, K.z0 - L.dz), offen: L.x, y: L.y, gast: L.gast, koch: L.koch } : L.z ? { a: 'x', b: 'z', d: L.dx, vor: 1, k: K.x1, s: Math.max(G.x0, K.x1 - L.dx), rand: G.x0, offen: L.z, y: L.y, gast: L.gast, koch: L.koch } : null; }
  plan.HEISS = [...plan.PFANNEN, ...plan.TOEPFE, ...plan.FRITTEUSEN]; plan.FLUEGEL ||= null; plan.START ||= (i) => [2.2 - i * 0.8, 2.4]; plan.hinaus ||= (x, z) => [[plan.EINGANG.at(-1)[0], z], ...plan.EINGANG.slice().reverse()];
  PLAENE[id] = plan; return plan;
}
/** Ab jetzt gilt der Plan dieses Orts. Ein Ort ohne eigenen Plan (noch nicht gebaut) steht in der Muncler Cuisine */
export function amOrt(id) { const p = PLAENE[id] || PLAENE.cuisine; if (p !== PLAN) { PLAN = p; ({ RAUM, STATIONEN, HINDERNISSE, TISCHE, PFANNEN, EINGANG, FLUEGEL } = p); } return p; }
export const hatPlan = (id) => !!PLAENE[id];
/** Der Grundriss eines Orts, ohne dorthin umzuziehen */
export const planVon = (id) => PLAENE[id];
// STELLPLATZ (nur fürs Bild): wo gekaufte Geräte ohne eigene Station stehen: [x, z] und beim Spender dazu die Drehung
const C_STELLPLATZ = { spueler: [C_RAUM.k.x1 - 0.76, C_STATIONEN.spuele.z], wecker: [C_STATIONEN.pfanne3.x + 0.44, C_STATIONEN.pfanne3.z - 0.14], spender: [C_STATIONEN.teller.x + 0.14, C_STATIONEN.teller.z + 0.31, 0.5] };
eintragen('cuisine', { RAUM: C_RAUM, STATIONEN: C_STATIONEN, HINDERNISSE: C_HINDERNISSE, EINGANG: C_EINGANG, FLUEGEL: C_FLUEGEL, INSEL: 4, STELLPLATZ: C_STELLPLATZ, ABZUG: { x: [-2.15, 1.35], z: [-3.3, -2.48], y: 1.9, ende: -2.38, zettel: [-1.22, 1.32, -3.385] }, DECKE: 3.15, HOBEL: [-0.38, -2.46, 1.92], RAGT: [[-1.45, -3.35, 0.34], [1.45, -3.35, 0.34]] }); amOrt('cuisine');      // RAGT: die Rosensträusse auf ihren Sockeln, über die keine Kamera hinwegsieht [x, z, Radius]. INSEL: dieses Hindernis der Küche verdeckt einem Gast den Blick auf den Boden dahinter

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

// Wegweiser für alles, was selbständig irgendwohin will (der Hummer): um die Möbel herum statt dagegen.
const RASTER = 0.2, FELDER = {}, FREI = {};
function feld(raum, ziel, r) {              // für jede Zelle die Weglänge bis zum Ziel, einmal je Raum und Ziel gerechnet
  const name = `${PLAN.id}${raum}${ziel.x.toFixed(1)},${ziel.z.toFixed(1)}`; if (FELDER[name]) return FELDER[name];
  const w = RAUM[raum], nx = Math.ceil((w.x1 - w.x0) / RASTER) + 1, nz = Math.ceil((w.z1 - w.z0) / RASTER) + 1, lang = new Float32Array(nx * nz).fill(Infinity), platz = `${PLAN.id}${raum}${r}`, neu = !FREI[platz], frei = (FREI[platz] ||= new Uint8Array(nx * nz)), reihe = [];      // frei: wo überhaupt jemand stehen kann, bleibt für alle Ziele gleich
  for (let c = 0; c < nx * nz; c++) {
    const x = w.x0 + (c % nx) * RASTER, z = w.z0 + Math.floor(c / nx) * RASTER; if (neu) { const p = freihalten(raum, { x, z }, r); frei[c] = Math.hypot(p.x - x, p.z - z) < 0.02 ? 1 : 0; }
    const d = Math.hypot(ziel.x - x, ziel.z - z); if (frei[c] && d < 0.75) { lang[c] = d; reihe.push(c); }
  }
  for (let i = 0; i < reihe.length; i++) {
    const c = reihe[i], x = c % nx, z = (c - x) / nx;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const X = x + a, Z = z + b, n = Z * nx + X; if (X < 0 || Z < 0 || X >= nx || Z >= nz || !frei[n] || (a && b && (!frei[z * nx + X] || !frei[Z * nx + x]))) continue;
      const l = lang[c] + Math.hypot(a, b) * RASTER; if (l < lang[n] - 1e-4) { lang[n] = l; reihe.push(n); }
    }
  }
  return (FELDER[name] = { nx, nz, lang, w });
}
/** Wer geflogen kommt, landet manchmal dort, wo zu Fuss niemand hinkommt (zwischen zwei Hockern und dem Tisch) und käme nie wieder heraus: der nächste Fleck, von dem aus man zur Schwingtür kommt */
export function heraus(raum, p) {
  const f = feld(raum, vorTuer(raum), 0.27); let best = p, k = Infinity; for (let c = 0; c < f.lang.length; c++) if (f.lang[c] < Infinity) { const x = f.w.x0 + (c % f.nx) * RASTER, z = f.w.z0 + Math.floor(c / f.nx) * RASTER, d = Math.hypot(x - p.x, z - p.z); if (d < k) { k = d; best = { x, z }; } } return k < 0.22 ? p : best;
}
/** Richtung [dx, dz] von p zum Ziel, um alle Möbel herum */
export function wegweiser(raum, p, ziel, r = 0.2) {
  const f = feld(raum, ziel, r), x = Math.round((p.x - f.w.x0) / RASTER), z = Math.round((p.z - f.w.z0) / RASTER); let best = null, k = Infinity;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
    const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= f.nx || Z >= f.nz) continue; const dx = f.w.x0 + X * RASTER - p.x, dz = f.w.z0 + Z * RASTER - p.z, d = Math.hypot(dx, dz), l = f.lang[Z * f.nx + X] + d * 1.02; if (d > 0.08 && l < k) { k = l; best = [dx, dz]; }
  }
  return best && Math.hypot(ziel.x - p.x, ziel.z - p.z) > 0.6 ? best : [ziel.x - p.x, ziel.z - p.z];
}
