// Echte Physik (Rapier) für die Minispiele und fürs Ablegen von Stücken.
// Rapier ist gross (0,5 MB) und wird darum erst geladen, wenn die Titelseite schon da ist.
import { koerper, ecken, braunVon, dreheZurueck, tiefe, massstab, RIESE } from '../gemeinsam/form.js';

let R = null, laden = null;
export const physikDa = () => !!R;
export function ladePhysik(url) {
  laden ||= (async () => { const m = await import(/* @vite-ignore */ url); await m.bereit; R = m; return R; })();
  return laden;
}

// Was der Abend an der Physik ändert: g = Fallbeschleunigung (Vollmond), reibung (frisch gebohnert), bebt = 0 bis 1 (Nachtzug).
// hoch: so viel schneller oder langsamer springt etwas ab, lang: so viel länger ist es dann in der Luft
export const WELT = { g: 9.8, reibung: 1, hoch: 1, lang: 1, bebt: 0 };
export function abendPhysik(g = 9.8, reibung = 1) { const hoch = 0.4 + 0.6 * Math.sqrt(g / 9.8); Object.assign(WELT, { g, reibung, hoch, lang: (hoch * 9.8) / g }); }

const Z = (a, b) => a + Math.random() * (b - a), AB = [0, -1, 0], stossen = (k, s) => { k.setLinvel(s.v, true); k.setAngvel(s.w, true); };
const viertel = (achse, w) => { const s = Math.sin(w / 2), c = Math.cos(w / 2); return { x: achse === 'x' ? s : 0, y: achse === 'y' ? s : 0, z: achse === 'z' ? s : 0, w: c }; };
const mal = (a, b) => ({ w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z, x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y, y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x, z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w });

export class Physik {
  /** art: brett | pfanne | topf | teller | schuessel | spuele. Der Ursprung liegt auf dem Boden des Gefässes. */
  constructor(art) {
    this.w = new R.World({ x: 0, y: -WELT.g, z: 0 }); this.w.timestep = 1 / 60; this.w.integrationParameters.lengthUnit = 0.15; this.w.numSolverIterations = 6;
    this.koerper = new Map(); this.rest = 0; this.art = art;
    this.fest = this.w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());
    const k = (d, o = {}) => this.w.createCollider(d.setFriction((o.reibung ?? 0.65) * WELT.reibung).setRestitution(o.sprung ?? 0.12), this.fest);
    const boden = (r, h, o) => k(R.ColliderDesc.cylinder(h / 2, r).setTranslation(0, -h / 2, 0), o);
    const rand = (r, hoehe, schraeg, n, o) => { for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2, l = r * Math.tan(Math.PI / n) * 1.15, s = Math.sin(schraeg), c = Math.cos(schraeg), q = mal(viertel('y', -w), viertel('z', -schraeg)); k(R.ColliderDesc.cuboid(0.012, hoehe / 2, l).setTranslation(Math.cos(w) * (r + s * hoehe / 2 + 0.012 * c), (c * hoehe) / 2 - 0.012 * s, Math.sin(w) * (r + s * hoehe / 2 + 0.012 * c)).setRotation(q), o); } };
    if (art === 'brett') { k(R.ColliderDesc.cuboid(0.41, 0.025, 0.26).setTranslation(0, -0.025, 0), { reibung: 0.8 }); k(R.ColliderDesc.cuboid(0.75, 0.05, 0.5).setTranslation(0, -0.1, 0)); }
    if (art === 'pfanne') { boden(0.22, 0.05, { reibung: 0.35, sprung: 0.05 }); rand(0.215, 0.085, 0.5, 20, { reibung: 0.25 }); }
    if (art === 'topf') { boden(0.19, 0.05); rand(0.185, 0.3, 0, 18, { reibung: 0.2 }); }
    if (art === 'teller') { boden(0.18, 0.05, { reibung: 0.7 }); rand(0.172, 0.105, 1.36, 20, { reibung: 0.7 }); k(R.ColliderDesc.cuboid(0.6, 0.05, 0.5).setTranslation(0, -0.066, 0)); }
    if (art === 'schuessel') { boden(0.1, 0.05); rand(0.1, 0.17, 0.75, 14); }
    if (art === 'spuele') k(R.ColliderDesc.cuboid(0.4, 0.05, 0.28).setTranslation(0, -0.05, 0));
  }
  dazu(st, o = {}) {
    const d = R.RigidBodyDesc.dynamic().setTranslation(...(o.p || st.p)).setRotation({ x: st.q[0], y: st.q[1], z: st.q[2], w: st.q[3] }).setCcdEnabled(true).setLinearDamping(0.25).setAngularDamping(0.7);
    const b = this.w.createRigidBody(d), form = R.ColliderDesc.convexHull(ecken(koerper(st)));
    if (!form) { this.w.removeRigidBody(b); return null; }
    this.w.createCollider(form.setDensity(700).setFriction((o.reibung ?? 0.6) * WELT.reibung).setRestitution(o.sprung ?? 0.14), b); const gross = massstab(st.v); if (st.z === 'karotte' && !st.s.length) this.w.createCollider(R.ColliderDesc.cuboid(0.035 * gross, 0.016 * gross, 0.016 * gross).setTranslation((0.155 * [1, 0.9, 1.1][st.v % RIESE] + 0.035) * gross, 0, 0).setDensity(30).setFriction(0.4), b);      // das Kraut
    const e = { b, st, alter: 0 }; this.koerper.set(st.i, e); return e;
  }
  weg(i) { const e = this.koerper.get(i); if (e) { this.w.removeRigidBody(e.b); this.koerper.delete(i); } }
  lage(e) { const p = e.b.translation(), q = e.b.rotation(); e.st.p = [p.x, p.y, p.z]; e.st.q = [q.x, q.y, q.z, q.w]; return e.st; }
  /** Rechnet weiter, immer in gleich grossen Schritten. vor: wird vor jedem Schritt gerufen. */
  schritt(dt, vor) { this.rest = Math.min(this.rest + dt, 0.07); while (this.rest >= 1 / 60) { this.rest -= 1 / 60; vor?.(1 / 60); if (WELT.bebt) this.beben(WELT.bebt); this.w.step(); for (const e of this.koerper.values()) { e.alter += 1 / 60; this.lage(e); } } }
  /** Der Nachtzug fährt unten durch: Alles hüpft im selben Takt, jedes Stück ein wenig anders. Nachgemessen: Aus der Pfanne geht dabei etwa jedes dreissigste Stück verloren, vom Teller rutscht jedes sechste. */
  beben(k) { if (Math.random() > 0.2) return; k *= 0.5 * Math.sqrt(WELT.g / 9.8); const x = Z(-0.3, 0.3) * k, z = Z(-0.3, 0.3) * k, y = Z(0.2, 0.75) * k; for (const { b } of this.koerper.values()) { const v = b.linvel(), a = b.angvel(); if (v.y > 0.5 * k) continue; b.setLinvel({ x: v.x + x * Z(0.5, 1.5), y: v.y + y * Z(0.4, 1.3), z: v.z + z * Z(0.5, 1.5) }, true); b.setAngvel({ x: a.x + Z(-5, 5) * k, y: a.y + Z(-3, 3) * k, z: a.z + Z(-5, 5) * k }, true); } }
  /**
   * Wendet ein Stück in der Pfanne mit einem kleinen Wurf. Ein Keil fällt gern auf dieselbe Seite zurück, darum wird in einer Kopie der Welt vorausgerechnet:
   * Es gilt der erste Wurf, nach dem eine andere, hellere Seite auf dem Pfannenboden liegt, und klappt keiner, der beste. Dauert ein paar Millisekunden.
   */
  wenden(e) {
    const st = e.st, r = Math.hypot(st.p[0], st.p[2]) || 1, hoch = (1.45 + Math.min(0.35, koerper(st).dicke * 4)) * WELT.hoch, vorher = dreheZurueck(st.q, AB), t0 = performance.now(), foto = this.w.takeSnapshot(); let best = null;
    for (let i = 0; i < 8 && (i < 2 || performance.now() - t0 < 25); i++) {
      const a = Z(0, 6.28), b = Z(0, 6.28), wild = Math.min(1, i / 3), h = hoch * Z(1, 1 + 0.12 * wild), om = ((Math.PI * WELT.g) / (2 * h)) * Z(0.92 - 0.2 * wild, 1.06 + 0.3 * wild), v = Math.min(0.22, r) / WELT.lang, weg = Z(0, 0.3 * wild) / WELT.lang;      // klappt es nicht gleich, immer wilder
      const stoss = { v: { x: (-st.p[0] / r) * v + Math.cos(b) * weg, y: h, z: (-st.p[2] / r) * v + Math.sin(b) * weg }, w: { x: Math.cos(a) * om, y: Z(-0.6, 0.6), z: Math.sin(a) * om } };
      const w = R.World.restoreSnapshot(foto), k = w.getRigidBody(e.b.handle); stossen(k, stoss); for (let n = 0; n < 54 * WELT.lang; n++) w.step();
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

/** Lässt Stücke nacheinander in ein Gefäss fallen und liefert, wie sie am Ende liegen. Dauert nur ein paar Millisekunden. */
export function setzen(art, teile, neue = teile) {
  if (!R) return null;
  const w = new Physik(art === 'pass' ? 'teller' : art), neu = new Set(neue.map((t) => t.i)), liste = teile.map((t) => ({ ...t, p: [...t.p], q: [...t.q] }));
  for (const t of liste) if (!neu.has(t.i)) w.dazu(t);
  let h = 0.04; for (const t of liste) if (neu.has(t.i)) { w.dazu(t, { p: [t.p[0], t.p[1] + h, t.p[2]] }); h += 0.06; for (let i = 0; i < 9 * WELT.lang; i++) { w.w.step(); } }
  for (let i = 0; i < 110 * WELT.lang; i++) { w.w.step(); if (i > 30 * WELT.lang && i % 10 === 0 && w.ruhig()) break; }
  for (const e of w.koerper.values()) w.lage(e);
  const aus = w.lagen().map((l) => (l.p[1] < -0.06 || Math.hypot(l.p[0], l.p[2]) > 0.5 ? { ...l, p: [l.p[0] * 0.2, 0.06, l.p[2] * 0.2] } : l)); w.frei(); return aus;
}
export { R as RAPIER };
