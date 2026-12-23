// Echte Physik (Rapier) für die Minispiele und fürs Ablegen von Stücken.
// Rapier ist gross (0,5 MB) und wird darum erst geladen, wenn die Titelseite schon da ist.
import { koerper, braunVon, dreheZurueck, neuesStueck, tiefe, massstab, RIESE } from '../gemeinsam/form.js';
import { TABLETT } from '../gemeinsam/tablett.js';

let R = null, laden = null;
export const physikDa = () => !!R;
export function ladePhysik(url) {
  laden ||= (async () => { const m = await import(/* @vite-ignore */ url); await m.bereit; R = m; return R; })();
  return laden;
}

// Was der Abend an der Physik ändert: g = Fallbeschleunigung (Vollmond), reibung (frisch gebohnert), bebt = 0 bis 1 (Nachtzug).
// hoch: so viel schneller oder langsamer springt etwas ab, lang: so viel länger ist es dann in der Luft
export const WELT = { g: 9.8, reibung: 1, hoch: 1, lang: 1, bebt: 0, schub: 0 };      // schub: In der Kurve (Speisewagen) zieht es alles Lose zur Seite (m/s², entlang x)
export function abendPhysik(g = 9.8, reibung = 1) { const hoch = 0.4 + 0.6 * Math.sqrt(g / 9.8); Object.assign(WELT, { g, reibung, hoch, lang: (hoch * 9.8) / g }); }

const FEIN = new Set(['pfanne', 'teller', 'brett', 'tablett']), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), Z = (a, b) => a + Math.random() * (b - a), AB = [0, -1, 0], stossen = (k, s) => { k.setLinvel(s.v, true); k.setAngvel(s.w, true); };
const viertel = (achse, w) => { const s = Math.sin(w / 2), c = Math.cos(w / 2); return { x: achse === 'x' ? s : 0, y: achse === 'y' ? s : 0, z: achse === 'z' ? s : 0, w: c }; };
const mal = (a, b) => ({ w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z, x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w });

/**
 * Die Form eines Stücks für die Physik. Rapier stützt eine Fläche nur auf ihre ersten vier Ecken. Eine Schnittfläche hat ein Dutzend, und die ersten vier
 * liegen nebeneinander am Rand: Das Stück kippte darüber hinaus, versank mit der anderen Seite im Boden und zappelte (jedes vierte Kartoffelviertel).
 * Darum behält hier jede grössere Fläche nur vier weit auseinanderliegende Ecken; die übrigen rücken um Bruchteile eines Millimeters nach innen (Fase von 5°).
 */
const STECKT = 0.012, FASE = 0.0875, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function huelle(k) {
  if (k.huelle) return k.huelle; const P = new Map(), eins = (x) => { const s = Math.round(x[0] * 5000) + ',' + Math.round(x[1] * 5000) + ',' + Math.round(x[2] * 5000); let p = P.get(s); if (!p) P.set(s, (p = [x[0], x[1], x[2]])); return p; }, weit = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mitteVon = (l) => [0, 1, 2].map((i) => l.reduce((s, p) => s + p[i], 0) / l.length);
  const fl = k.flaechen.map((f) => { const p = [...new Set(f.p.map(eins))], m = mitteVon(p); let g = 0; for (let i = 0; i < p.length; i++) { const u = p[i].map((x, j) => x - m[j]), v = p[(i + 1) % p.length].map((x, j) => x - m[j]); g += Math.hypot(...kreuz(u, v)) / 2; } return { n: f.n, p, g, m }; }).filter((f) => f.p.length > 4 && f.g > 0.0003).sort((a, b) => b.g - a.g);
  for (const f of fl) {
    const da = [f.p.reduce((a, b) => (weit(b, f.m) > weit(a, f.m) ? b : a))]; while (da.length < 4) da.push(f.p.reduce((a, b) => (Math.min(...da.map((x) => weit(x, b))) > Math.min(...da.map((x) => weit(x, a))) ? b : a)));
    const ecke = f.p.filter((p) => da.includes(p)), c = mitteVon(ecke);
    for (const p of f.p) { if (da.includes(p)) continue; let d = 0; for (let i = 0; i < 4; i++) { const a = ecke[i], b = ecke[(i + 1) % 4], o = kreuz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], f.n), l = Math.hypot(...o) || 1, hier = ((p[0] - a[0]) * o[0] + (p[1] - a[1]) * o[1] + (p[2] - a[2]) * o[2]) / l, innen = ((c[0] - a[0]) * o[0] + (c[1] - a[1]) * o[1] + (c[2] - a[2]) * o[2]) / l; if (hier * innen < 0) d = Math.max(d, Math.abs(hier)); } const t = Math.max(0.0002, d * FASE); for (let i = 0; i < 3; i++) p[i] -= f.n[i] * t; }
  }
  return (k.huelle = new Float32Array([...P.values()].flat()));
}

export class Physik {
  /** art: brett | pfanne | topf | teller | schuessel | spuele | tablett. Der Ursprung liegt auf dem Boden des Gefässes. */
  constructor(art) {
    this.w = new R.World({ x: 0, y: -WELT.g, z: 0 }); this.w.timestep = 1 / 60; this.w.integrationParameters.lengthUnit = 0.15; this.w.numSolverIterations = 6;
    this.koerper = new Map(); this.rest = 0; this.art = art; this.zaeh = 0; this.grob = false; this.mass = 1;      // mass: kleiner als 1 ist Zeitlupe. Es sind gleich viele Rechenschritte, nur jeder kürzer: So bleibt es flüssig
    this.fest = this.w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());
    const k = (d, o = {}) => this.w.createCollider(d.setFriction((o.reibung ?? 0.65) * WELT.reibung).setRestitution(o.sprung ?? 0.12), this.fest);
    const boden = (r, h, o) => k(R.ColliderDesc.cylinder(h / 2, r).setTranslation(0, -h / 2, 0), o);
    const rand = (r, hoehe, schraeg, n, o) => { for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2, l = r * Math.tan(Math.PI / n) * 1.15, s = Math.sin(schraeg), c = Math.cos(schraeg), q = mal(viertel('y', -w), viertel('z', -schraeg)); k(R.ColliderDesc.cuboid(0.012, hoehe / 2, l).setTranslation(Math.cos(w) * (r + s * hoehe / 2 + 0.012 * c), (c * hoehe) / 2 - 0.012 * s, Math.sin(w) * (r + s * hoehe / 2 + 0.012 * c)).setRotation(q), o); } };
    // Ring aus massiven Keilen mit dem Querschnitt [[Abstand, Höhe], …]. Ein dünner Rand taugt nicht: Breite Stücke drücken sich hindurch, und dann zieht er sie durch den Boden
    const ring = (n, profil, o) => { for (let i = 0; i < n; i++) k(R.ColliderDesc.convexHull(new Float32Array([i, i + 1].flatMap((j) => profil.flatMap(([r, y]) => [Math.cos((j / n) * Math.PI * 2) * r, y, Math.sin((j / n) * Math.PI * 2) * r])))), o); };
    if (art === 'brett') { k(R.ColliderDesc.cuboid(0.41, 0.025, 0.26).setTranslation(0, -0.025, 0), { reibung: 0.8 }); k(R.ColliderDesc.cuboid(0.75, 0.05, 0.5).setTranslation(0, -0.1, 0)); }
    if (art === 'pfanne') { k(R.ColliderDesc.cuboid(0.25, 0.06, 0.25).setTranslation(0, -0.06, 0), { reibung: 0.35, sprung: 0.05 }); ring(20, [[0.248, 0], [0.335, 0.098], [0.347, 0.098], [0.39, 0], [0.39, -0.12], [0.248, -0.12]], { reibung: 0.25 }); }      // innen genau wie die sichtbare Pfanne in geraete.js
    if (art === 'topf') { boden(0.19, 0.05); rand(0.185, 0.3, 0, 18, { reibung: 0.2 }); }
    if (art === 'teller') { boden(0.18, 0.05, { reibung: 0.7 }); rand(0.172, 0.105, 1.36, 20, { reibung: 0.7 }); k(R.ColliderDesc.cuboid(0.6, 0.05, 0.5).setTranslation(0, -0.066, 0)); }
    if (art === 'schuessel') { boden(0.1, 0.05); rand(0.1, 0.17, 0.75, 14); }
    if (art === 'spuele') k(R.ColliderDesc.cuboid(0.4, 0.05, 0.28).setTranslation(0, -0.05, 0));
    if (art === 'tablett') {      // Mensa (Masse: tablett.js): der Boden der drei Fächer, aussen der Rand, dazwischen die Stege, darunter der Tisch
      const T = TABLETT, u = 0.03, kante = (bx, h, bz, x, z, o) => k(R.ColliderDesc.cuboid(bx, (h + u) / 2, bz).setTranslation(x, (h - u) / 2, z), o);
      k(R.ColliderDesc.cuboid(T.b, u, T.t).setTranslation(0, -u, 0), { reibung: 0.8, sprung: 0.04 });
      for (const s of [-1, 1]) { kante(T.b, T.rand, (T.t - T.innenT) / 2, 0, (s * (T.t + T.innenT)) / 2, { sprung: 0.05 }); kante((T.b - T.innenB) / 2, T.rand, T.t, (s * (T.b + T.innenB)) / 2, 0, { sprung: 0.05 }); }
      kante(0.006, T.steg, T.innenT, T.stegX, 0, { sprung: 0.05 }); kante((T.innenB - T.stegX) / 2, T.steg, 0.006, (T.innenB + T.stegX) / 2, 0, { sprung: 0.05 });
      k(R.ColliderDesc.cuboid(1.2, 0.05, 0.7).setTranslation(0, -T.dick - 0.05, 0));
    }
  }
  dazu(st, o = {}) {
    const d = R.RigidBodyDesc.dynamic().setTranslation(...(o.p || st.p)).setRotation({ x: st.q[0], y: st.q[1], z: st.q[2], w: st.q[3] }).setCcdEnabled(true).setLinearDamping(0.25).setAngularDamping(0.7);
    const b = this.w.createRigidBody(d), form = R.ColliderDesc.convexHull(huelle(koerper(st)));
    if (!form) { this.w.removeRigidBody(b); return null; }
    this.w.createCollider(form.setDensity(700).setFriction((o.reibung ?? 0.6) * WELT.reibung).setRestitution(o.sprung ?? 0.14), b); const gross = massstab(st.v); if (st.z === 'karotte' && !st.s.length) this.w.createCollider(R.ColliderDesc.cuboid(0.035 * gross, 0.016 * gross, 0.016 * gross).setTranslation((0.155 * [1, 0.9, 1.1][st.v % RIESE] + 0.035) * gross, 0, 0).setDensity(30).setFriction(0.4), b);      // das Kraut
    const e = { b, st, alter: 0 }; this.koerper.set(st.i, e); return e;
  }
  /** Unsichtbare Wände: bis hierhin sieht man. l: [[x0, x1, z0, z1, fest], …]. teilt: Ab dieser Höhe lässt sich der Zaun öffnen (obenAuf), dann segelt hinaus, was in der Luft ist (luft.js). fest: Dort steht wirklich eine Wand, die bleibt zu */
  zaun(l, teilt = 0) {
    const wand = ([x0, x1, z0, z1], y0, y1) => this.w.createCollider(R.ColliderDesc.cuboid((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2).setTranslation((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).setFriction(0.1).setRestitution(0.1), this.fest); if (!teilt) { for (const q of l) wand(q, -0.2, 0.6); return; }
    this.oberzaun = l.map((q) => { wand(q, -0.2, teilt); const c = wand(q, teilt, 1.8); return q[4] ? null : c; }).filter(Boolean);
  }
  obenAuf(auf) { for (const c of this.oberzaun || []) c.setEnabled(!auf); }
  weg(i) { const e = this.koerper.get(i); if (e) { this.w.removeRigidBody(e.b); this.koerper.delete(i); } }
  lage(e) { const p = e.b.translation(), q = e.b.rotation(); e.st.p = [p.x, p.y, p.z]; e.st.q = [q.x, q.y, q.z, q.w]; return e.st; }
  /** So oft wird in einem Sechzigstel gerechnet. Was gedreht durch die Luft fliegt, schlägt mit einer Kante auf: Bei nur einem Schritt taucht es bis zu 4 cm in den Boden ein, bei vieren sieht man nichts mehr. Viele Stücke sind klein und tauchen kaum ein: dort wird gröber gerechnet, und ebenso, wenn das Gerät nicht nachkommt (grob). */
  get fein() { const n = this.koerper.size; return !FEIN.has(this.art) || this.grob ? 1 : n <= 3 ? 4 : n <= 8 ? 2 : 1; }
  /** Rechnet weiter, immer in gleich grossen Schritten. vor: wird vor jedem Schritt gerufen. */
  schritt(dt, vor) { this.rest = Math.min(this.rest + dt, 0.07); while (this.rest >= 1 / 60) { this.rest -= 1 / 60; const m = this.mass; if (WELT.bebt && m === 1) this.beben(WELT.bebt); if (WELT.schub) this.schieben(WELT.schub * m); const n = m < 0.6 ? 1 : this.fein, t0 = performance.now(); this.w.timestep = m / 60 / n; for (let i = 0; i < n; i++) { vor?.(m / 60 / n); this.w.step(); } this.zaeh += (performance.now() - t0 - this.zaeh) * 0.05; if (this.zaeh > 5) this.grob = true; else if (this.zaeh < 0.8) this.grob = false; for (const e of this.koerper.values()) { e.alter += 1 / 60; this.lage(e); } if (this.art === 'brett') this.heraus(); } }
  /**
   * Steckt etwas mehr als gut einen Zentimeter tief im Brett oder in der Arbeitsfläche, hüpft es heraus und legt sich neu hin. Das kommt nach dem Hochwerfen vor: Ein ganzer Haufen fällt aufeinander, und was zuunterst mit einer
   * Kante aufschlägt, wird hineingedrückt. Von selbst käme es nicht wieder (jeder vierzehnte Wurf mit zehn Tomatenstücken): Ist es tiefer als die halbe Brettdicke, schiebt Rapier es unten hinaus.
   */
  heraus() {
    for (const e of this.koerper.values()) {
      const { b, st } = e, P = huelle(koerper(st)), [x, y, z, w] = st.q, [px, py, pz] = st.p, a = 2 * (x * y + w * z), c = 1 - 2 * (x * x + z * z), d = 2 * (y * z - w * x); let t = 0;
      for (let i = 0; i < P.length; i += 3) {
        const h = py + a * P[i] + c * P[i + 1] + d * P[i + 2]; if (h > -STECKT) continue;
        const X = Math.abs(px + (1 - 2 * (y * y + z * z)) * P[i] + 2 * (x * y - w * z) * P[i + 1] + 2 * (x * z + w * y) * P[i + 2]), Q = Math.abs(pz + 2 * (x * z - w * y) * P[i] + 2 * (y * z + w * x) * P[i + 1] + (1 - 2 * (x * x + y * y)) * P[i + 2]);
        t = Math.max(t, Math.min(-h, 0.41 - X, 0.26 - Q), -0.05 - h);      // im Brett (0,82 × 0,52 m) oder darunter in der Arbeitsfläche; was nur an der Brettkante lehnt, zählt nicht
      }
      if (t < STECKT || e.alter - (e.heraus ?? -1) < 0.15) continue; e.heraus = e.alter; const v = b.linvel(), vx = v.x, vz = v.z;
      b.setTranslation({ x: px, y: py + t + 0.002, z: pz }, true); b.setLinvel({ x: vx * 0.4, y: 0.35, z: vz * 0.4 }, true); b.setAngvel({ x: Z(-5, 5), y: Z(-3, 3), z: Z(-5, 5) }, true); this.lage(e);
    }
  }
  /** Der Nachtzug fährt unten durch: Alles hüpft im selben Takt, jedes Stück ein wenig anders. Nachgemessen: Aus der Pfanne geht dabei etwa jedes dreissigste Stück verloren, vom Teller rutscht jedes sechste. */
  schieben(a) { for (const { b } of this.koerper.values()) { const v = b.linvel(); b.setLinvel({ x: v.x + a / 60, y: v.y, z: v.z }, true); } }
  beben(k) { if (Math.random() > 0.2) return; k *= 0.5 * Math.sqrt(WELT.g / 9.8); const x = Z(-0.3, 0.3) * k, z = Z(-0.3, 0.3) * k, y = Z(0.2, 0.75) * k; for (const { b } of this.koerper.values()) { const v = b.linvel(), a = b.angvel(); if (v.y > 0.5 * k) continue; b.setLinvel({ x: v.x + x * Z(0.5, 1.5), y: v.y + y * Z(0.4, 1.3), z: v.z + z * Z(0.5, 1.5) }, true); b.setAngvel({ x: a.x + Z(-5, 5) * k, y: a.y + Z(-3, 3) * k, z: a.z + Z(-5, 5) * k }, true); } }
  /**
   * Wendet ein Stück in der Pfanne mit einem kleinen Wurf. Ein Keil fällt gern auf dieselbe Seite zurück, darum wird in einer Kopie der Welt vorausgerechnet:
   * Es gilt der erste Wurf, nach dem eine andere, hellere Seite auf dem Pfannenboden liegt, und klappt keiner, der beste. Dauert ein paar Millisekunden:
   * Vorausgerechnet wird grob (ein Schritt je Sechzigstel). Das trifft gleich gut wie die feine Rechnung und kostet ein Viertel.
   */
  wenden(e) {
    const st = e.st, r = Math.hypot(st.p[0], st.p[2]) || 1, hoch = (1.45 + Math.min(0.35, koerper(st).dicke * 4)) * WELT.hoch, vorher = dreheZurueck(st.q, AB), t0 = performance.now(), foto = this.w.takeSnapshot(); let best = null;
    for (let i = 0; i < 8 && (i < 2 || performance.now() - t0 < 20); i++) {
      const a = Z(0, 6.28), b = Z(0, 6.28), wild = Math.min(1, i / 3), h = hoch * Z(1, 1 + 0.12 * wild), om = ((Math.PI * WELT.g) / (2 * h)) * Z(0.92 - 0.2 * wild, 1.06 + 0.3 * wild), v = Math.min(0.22, r) / WELT.lang, weg = Z(0, 0.3 * wild) / WELT.lang;      // klappt es nicht gleich, immer wilder
      const stoss = { v: { x: (-st.p[0] / r) * v + Math.cos(b) * weg, y: h, z: (-st.p[2] / r) * v + Math.sin(b) * weg }, w: { x: Math.cos(a) * om, y: Z(-0.6, 0.6), z: Math.sin(a) * om } };
      const w = R.World.restoreSnapshot(foto), k = w.getRigidBody(e.b.handle), lang = 54 * WELT.lang; w.timestep = 1 / 60; stossen(k, stoss); for (let n = 0; n < lang; n++) { w.step(); if (n > lang * 0.45 && n % 3 === 0) { const l = k.linvel(), a = k.angvel(); if (Math.hypot(l.x, l.y, l.z) < 0.04 && Math.hypot(a.x, a.y, a.z) < 0.5) break; } }      // liegt es, ist alles gesagt
      const p = k.translation(), q = k.rotation(), neu = { ...st, p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] }, n = dreheZurueck(neu.q, AB); w.free();
      const gleich = n[0] * vorher[0] + n[1] * vorher[1] + n[2] * vorher[2] > 0.8, oben = neu.p[1] - tiefe(neu) > 0.035, note = braunVon(st.b, n) + (gleich ? 1 : 0) + (oben ? 0.3 : 0) + (Math.hypot(p.x, p.z) > 0.26 ? 2 : 0);
      if (!best || note < best.note) best = { stoss, note }; if (note < 0.3) break;
    }
    stossen(e.b, best.stoss);
  }
  ruhig(v = 0.02) { for (const { b } of this.koerper.values()) { const l = b.linvel(), a = b.angvel(); if (Math.hypot(l.x, l.y, l.z) > v || Math.hypot(a.x, a.y, a.z) > v * 12) return false; } return true; }
  lagen() { return [...this.koerper.values()].map(({ st }) => ({ i: st.i, p: st.p.map((x) => +x.toFixed(4)), q: st.q.map((x) => +x.toFixed(4)) })); }
  frei() { this.w.free(); this.koerper.clear(); }
}

/** Lässt Stücke nacheinander in ein Gefäss fallen und liefert, wie sie am Ende liegen. Dauert nur ein paar Millisekunden. art: wie die Station heisst, oder 'tablett' für das Tablett der Mensa */
export function setzen(art, teile, neue = teile) {
  if (!R) return null;
  const w = new Physik(art === 'pass' ? 'teller' : art), neu = new Set(neue.map((t) => t.i)), liste = teile.map((t) => ({ ...t, p: [...t.p], q: [...t.q] }));
  for (const t of liste) if (!neu.has(t.i)) w.dazu(t);
  let h = 0.04; for (const t of liste) if (neu.has(t.i)) { w.dazu(t, { p: [t.p[0], t.p[1] + h, t.p[2]] }); h += 0.06; for (let i = 0; i < 9 * WELT.lang; i++) { w.w.step(); } }
  for (let i = 0; i < 110 * WELT.lang; i++) { w.w.step(); if (art === 'brett' && i % 6 === 5) { for (const e of w.koerper.values()) { e.alter += 0.1; w.lage(e); } w.heraus(); } if (i > 30 * WELT.lang && i % 10 === 0 && w.ruhig()) break; }
  const daneben = ({ b }) => { const c = b.worldCom(); return c.y < -0.06 || Math.hypot(c.x, c.z) > 0.5; }, hinein = (e, y) => { const c = e.b.worldCom(), p = e.b.translation(); return { x: p.x - c.x * 0.8, y: p.y - c.y + y, z: p.z - c.z * 0.8 }; };      // gemessen an der Mitte des Stücks: Sein Ursprung (st.p) liegt bei einem Rand oft weit daneben oder unter dem Teller
  for (let mal = 0; mal < 3; mal++) {      // Was danebengefallen ist, fällt noch einmal, weiter innen
    const l = [...w.koerper.values()].filter(daneben); if (!l.length) break; l.forEach((e, n) => { e.b.setTranslation(hinein(e, 0.14 + n * 0.06), true); e.b.setLinvel({ x: 0, y: 0, z: 0 }, true); e.b.setAngvel({ x: 0, y: 0, z: 0 }, true); });
    for (let i = 0; i < 70 * WELT.lang; i++) { w.w.step(); if (i > 24 * WELT.lang && i % 10 === 0 && w.ruhig()) break; }
  }
  for (const e of w.koerper.values()) { if (daneben(e)) e.b.setTranslation(hinein(e, 0.03), true); w.lage(e); } const aus = w.lagen(); w.frei(); return aus;
}
/** Alles einmal üben, je Gefäss eine Arbeit: Beim ersten Mal muss der Browser die Physik noch übersetzen, und das dauert dreimal so lang wie später */
export const physikUeben = () => ['pfanne', 'teller', 'brett', 'topf', 'schuessel', 'spuele', 'tablett'].map((art) => () => { const w = new Physik(art); w.dazu(neuesStueck(1, 'kartoffel', 0), { p: [0, 0.05, 0] }); for (let i = 0; i < 12; i++) w.schritt(1 / 60); w.frei(); });

// ---------- Dasselbe im eigenen Thread (setzer.js) ----------
let setzer = null, nummer = 0; const wartet = new Map();
const setzerWeg = () => { setzer?.terminate(); setzer = null; const l = [...wartet.values()]; wartet.clear(); for (const f of l) f(null); };
/** Startet den Thread. Gelingt das nicht, rechnet setzenNebenan eben hier: Das stockt, stimmt aber */
export function setzerStarten(adresse, physik) {
  if (setzer || typeof Worker === 'undefined') return; try { setzer = new Worker(adresse, { type: 'module' }); } catch { return; }
  setzer.onerror = setzerWeg; setzer.onmessage = ({ data: m }) => { if (m.fehler) { setzerWeg(); return; } const f = wartet.get(m.nr); wartet.delete(m.nr); f?.(m.lagen); };
  setzer.postMessage({ physik, probe: neuesStueck(1, 'kartoffel', 0) }); setzer.physik = physik;
}
/** Wie setzen(), nur kommt die Antwort ein paar Bilder später, und solange steht nichts still */
export function setzenNebenan(art, teile, neue = teile) {
  const hier = () => setzen(art, teile, neue); if (!setzer) return Promise.resolve(hier());
  return new Promise((fertig) => { const nr = ++nummer; wartet.set(nr, (l) => fertig(l || hier())); setzer.postMessage({ nr, art, teile, neu: neue.map((t) => t.i), welt: { ...WELT }, physik: setzer.physik }); });
}
export { R as RAPIER };
