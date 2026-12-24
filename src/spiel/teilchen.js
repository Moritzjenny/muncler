// Rauch, Flammen, Dampf, Spritzer, Sternchen: kantige Kügelchen, die am Ende schrumpfen. Zwei Zeichenaufrufe für alles.
import { InstancedMesh, IcosahedronGeometry, MeshLambertMaterial, MeshBasicMaterial, Object3D, Color, Group, DynamicDrawUsage } from 'three';
const hilf = new Object3D(), weiss = new Color();
const Z = (a, b) => a + Math.random() * (b - a);

let versatz = null;
/** Was ab jetzt entsteht, kommt um d verschoben (a: 'x' oder 'z'): Aus dem Gästebereich sieht man die Küche durch die Durchreiche (welt.js). Ohne d: wieder dort, wo es steht */
export const versetze = (a, d) => { versatz = d ? { a, d } : null; };

class Topf extends InstancedMesh {
  constructor(stoff, n) { super(new IcosahedronGeometry(1, 1), stoff, n); this.l = []; this.n = n; this.count = 0; this.frustumCulled = false; this.instanceMatrix.setUsage(DynamicDrawUsage); for (let i = 0; i < n; i++) this.setColorAt(i, weiss); }
  dazu(t) { if (versatz) t[versatz.a] += versatz.d; if (this.l.length >= this.n) this.l.shift(); t.alt = 0; t.dreh = Math.random() * 6; this.l.push(t); }
  schritt(dt, auge) {
    let j = 0; this.l = this.l.filter((t) => (t.alt += dt) < t.zeit);
    for (const t of this.l) {
      t.vy += (t.g || 0) * dt; const b = Math.exp(-(t.brems || 0) * dt); t.vx *= b; t.vy *= b; t.vz *= b; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; if (t.boden !== undefined && t.y < t.boden) { t.y = t.boden; t.vy *= -0.3; t.vx *= 0.6; t.vz *= 0.6; }
      const u = t.alt / t.zeit, g = t.r * (u < 0.15 ? u / 0.15 : 1 + (t.waechst || 0) * u) * (u > (t.ab ?? 0.5) ? 1 - (u - (t.ab ?? 0.5)) / (1 - (t.ab ?? 0.5)) : 1) * (auge ? Math.max(0, Math.min(1, (Math.hypot(t.x - auge.x, t.y - auge.y, t.z - auge.z) - 0.2) * 5)) : 1);      // dicht vor dem Auge wären es nur angeschnittene Scheiben
      hilf.position.set(t.x, t.y, t.z); hilf.rotation.set(t.dreh + t.alt * 2, t.dreh * 2, 0); hilf.scale.set(g, g * (t.hoch || 1), g); hilf.updateMatrix(); this.setMatrixAt(j, hilf.matrix); this.setColorAt(j, t.f2 ? t.f.clone().lerp(t.f2, u) : t.f); j++;
    }
    this.count = j; this.instanceMatrix.needsUpdate = true; if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
}
const C = (h) => new Color(h), GELB = C(0xffd24a), ORANGE = C(0xff7a1c), ROT = C(0xc9301a), GRAU = C(0x6f6660), HELL = C(0xd9d2ca), SCHWARZ = C(0x2b2625), WASSER = C(0xbfe6ee), WEISS = C(0xffffff), GOLD = C(0xffc93c);

export class Teilchen extends Group {
  constructor() { super(); this.matt = new Topf(new MeshLambertMaterial({ emissive: 0x3a2a20 }), 260); this.hell = new Topf(new MeshBasicMaterial(), 260); this.dampf = new Topf(new MeshLambertMaterial({ emissive: 0x4a3a30, transparent: true, opacity: 0.34, depthWrite: false }), 200); this.dampf.renderOrder = 3; this.add(this.matt, this.hell, this.dampf); this.rest = {}; }
  schritt(dt, auge) { this.matt.schritt(dt, auge); this.hell.schritt(dt, auge); this.dampf.schritt(dt, auge); }
  /** Dauerquelle: gibt zurück, wie viele Teilchen in diesem Bild fällig sind */
  rate(id, proSek, dt) { const r = (this.rest[id] || 0) + proSek * dt, n = Math.floor(r); this.rest[id] = r - n; return n; }
  flammen(id, x, y, z, staerke, dt, breit = 0.2) { for (let i = this.rate('f' + id, 46 * staerke, dt); i > 0; i--) this.hell.dazu({ x: x + Z(-breit, breit), y, z: z + Z(-breit, breit) * 0.8, vx: Z(-0.15, 0.15), vy: Z(0.7, 1.7), vz: Z(-0.1, 0.1), r: Z(0.05, 0.11) * (0.6 + staerke * 0.5), zeit: Z(0.3, 0.7), ab: 0.2, hoch: 1.8, f: Math.random() < 0.4 ? GELB : ORANGE, f2: ROT }); for (let i = this.rate('r' + id, 9 * staerke, dt); i > 0; i--) this.matt.dazu({ x: x + Z(-0.1, 0.1), y: y + 0.4, z, vx: Z(-0.1, 0.1), vy: Z(0.6, 1), vz: 0, r: Z(0.05, 0.1), waechst: 1.4, zeit: Z(1, 1.9), f: SCHWARZ, f2: GRAU }); }
  rauch(id, x, y, z, staerke, dt, dunkel = 0) { for (let i = this.rate('q' + id, 7 * staerke, dt); i > 0; i--) (dunkel ? this.matt : this.dampf).dazu({ x: x + Z(-0.02, 0.02), y, z: z + Z(-0.02, 0.02), vx: Z(-0.05, 0.05), vy: Z(0.18, 0.34), vz: 0, r: Z(0.014, 0.028) * (0.8 + staerke * 0.4), waechst: 1.6, zeit: Z(0.9, 1.6), f: dunkel ? GRAU : HELL, f2: dunkel ? GRAU : WEISS }); }
  puff(x, y, z, n = 8, f = HELL, kraft = 1) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.28; this.matt.dazu({ x, y, z, vx: Math.cos(w) * Z(0.4, 1.1) * kraft, vy: Z(0.2, 0.9) * kraft, vz: Math.sin(w) * Z(0.3, 0.9) * kraft, brems: 3, r: Z(0.04, 0.09) * kraft, waechst: 0.5, zeit: Z(0.35, 0.7), f }); } }
  spritzer(x, y, z, farbe = WASSER, n = 12, kraft = 1, boden) { const f = farbe.isColor ? farbe : C(farbe); for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, v = Z(0.3, 1.2) * kraft; this.matt.dazu({ x, y, z, vx: Math.cos(w) * v, vy: Z(0.8, 2.2) * kraft, vz: Math.sin(w) * v, g: -9, boden, r: Z(0.008, 0.022) * Math.sqrt(kraft), ab: 0.7, zeit: Z(0.4, 0.8), f }); } }
  sterne(x, y, z, n = 10, f = GOLD) { for (let i = 0; i < n; i++) { const w = (i / n) * 6.28; this.hell.dazu({ x, y, z, vx: Math.cos(w) * Z(0.5, 1.3), vy: Z(0.8, 2), vz: Math.sin(w) * Z(0.2, 0.6), g: -3, r: Z(0.018, 0.04), zeit: Z(0.5, 1), f }); } }
  schaum(x, y, z, rx, rz) { for (let i = 0; i < 5; i++) this.matt.dazu({ x, y, z, vx: rx * Z(2, 4) + Z(-0.5, 0.5), vy: Z(-0.5, 0.6), vz: rz * Z(2, 4) + Z(-0.5, 0.5), brems: 2, g: -1, r: Z(0.05, 0.11), waechst: 0.8, zeit: Z(0.4, 0.8), f: WEISS }); }
  blasen(id, x, y, z, r, staerke, dt, farbe = C(0xe8c46a)) { for (let i = this.rate('b' + id, 26 * staerke, dt); i > 0; i--) { const w = Math.random() * 6.28, q = r * Math.sqrt(Math.random()); this.matt.dazu({ x: x + Math.cos(w) * q, y, z: z + Math.sin(w) * q, vx: 0, vy: 0.012, vz: 0, r: Z(0.003, 0.009), waechst: 1, ab: 0.85, zeit: Z(0.2, 0.55), f: farbe }); } }
}
export const FARBE = { GELB, ORANGE, ROT, GRAU, HELL, SCHWARZ, WASSER, WEISS, GOLD };
