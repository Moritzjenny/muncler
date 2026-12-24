// Wienerli, der Dackel, als Modell: vorne Brust, Kopf und zwei Beine, hinten Hüfte, zwei Beine und der Schwanz, dazwischen ein Schlauch, so lang er halt gerade ist (je Raum einer: Er liegt auch durch die Schwingtür).
// Der Schlauch ist ein einziges Netz, das sich in jedem Bild neu auf den Weg legt, den der Kopf gegangen ist (src/gemeinsam/spur.js). Alles andere sitzt in Gruppen und wird nur bewegt.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { bauen, STOFF } from './stoffe.js';
import { bodenschatten } from './figuren.js';

const BRAUN = 0x9a5226, DUNKEL = 0x5b2d15, HELL = 0xdba766, NASE = stoff(0x1c1514, { art: 'glanz' }), WEISS = stoff(0xfffaf0), ZUNGE = stoff(0xe0675f), ROT = stoff(0xc4302a, { art: 'glanz' }), GOLD = stoff(0xe8a92c, { art: 'glanz' }), KARTON = stoff(0xc99a63);
const GR = 1.18, D = 0.108, H = 0.2;      // Masse des Modells, und um so viel grösser steht er im Raum
export const DICK = D * GR, HOCH = H * GR;      // so dick ist er, und so hoch liegt die Mitte des Körpers über den Beinen
const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, lin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const G = (eltern, x, y, z) => { const g = new Group(); g.position.set(x, y, z); eltern.add(g); return g; }, ei = (b, f, x, y, z, rx, ry, rz, stufe = 1) => b.bei(x, y, z, () => b.mit(f).mass(rx, ry, rz).kugel(1, stufe, 0));
const vorlagen = new Map(), teil = (name, fn) => { if (!vorlagen.has(name)) vorlagen.set(name, bauen(fn, true, true)); return vorlagen.get(name).clone(); };

// ---------- Der Schlauch ----------
const RINGE = 170, ECKEN = 12, F = { oben: lin(BRAUN), dunkel: lin(DUNKEL), unten: lin(HELL) }, RUND = Array.from({ length: ECKEN }, (_, i) => { const w = (i / ECKEN) * 2 * Math.PI; return [Math.cos(w), Math.sin(w)]; });
export class Schlauch extends Group {
  constructor() {
    super(); const n = RINGE * ECKEN, g = (this.g = new BufferGeometry()), l = []; for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new BufferAttribute(new Float32Array(n * 3), 3));
    for (let r = 0; r < RINGE - 1; r++) for (let e = 0; e < ECKEN; e++) { const f = (e + 1) % ECKEN, a = r * ECKEN + e, b = r * ECKEN + f, c = a + ECKEN, d = b + ECKEN; l.push(a, c, b, b, c, d); } g.setIndex(l);
    this.netz = new Mesh(g, STOFF.matt); this.netz.frustumCulled = false; this.netz.castShadow = this.netz.receiveShadow = true; this.add(this.netz);
    const s = (this.s = new BufferGeometry()), i = [], uv = new Float32Array(RINGE * 4); s.setAttribute('position', new BufferAttribute(new Float32Array(RINGE * 6), 3)); for (let r = 0; r < RINGE; r++) { uv.set([0, 0.5, 1, 0.5], r * 4); if (r) i.push(r * 2 - 2, r * 2 - 1, r * 2, r * 2 - 1, r * 2 + 1, r * 2); } s.setAttribute('uv', new BufferAttribute(uv, 2)); s.setIndex(i);
    this.schatten = new Mesh(s, bodenschatten(0.1).material); this.schatten.frustumCulled = false; this.schatten.renderOrder = 1; this.add(this.schatten);
  }
  /** ringe: [{ x, y, z, dx, dy, dz, qx, qz, r, rs, s }], von vorne nach hinten: Mitte, Richtung nach hinten, quer dazu (waagrecht), Dicke, wie schnell sie zunimmt, wie weit hinter dem Hals. null: Hier hört ein Stück auf (er geht durch die Tür), weiter hinten kommt das nächste */
  legen(ringe) {
    const p = this.g.attributes.position.array, n = this.g.attributes.normal.array, c = this.g.attributes.color.array, q = this.s.attributes.position.array; let i = 0, alt = null; const K = [null, null], rand = (k, x, z, dx, dz) => (K[k] && (x - K[k][0]) * dx + (z - K[k][1]) * dz < 0 ? K[k] : (K[k] = [x, z])), ring = (o, dick) => {
      if (i >= RINGE) return; const { dx, dy, dz, qx, qz } = o, ux = -qz * dy, uy = qz * dx - qx * dz, uz = qx * dy, r = o.r * dick, h = -o.rs, g = 1 / Math.hypot(1, h); for (let e = 0; e < ECKEN; e++) {
        const [co, si] = RUND[e], j = (i * ECKEN + e) * 3, x = qx * co + ux * si, y = uy * si, z = qz * co + uz * si; p[j] = o.x + x * r; p[j + 1] = o.y + y * r; p[j + 2] = o.z + z * r; n[j] = (x + dx * h) * g; n[j + 1] = (y + dy * h) * g; n[j + 2] = (z + dz * h) * g;
        const fleck = weich(0.25, 0.75, 0.5 + 0.5 * Math.sin(o.s * 9.1 + 1.7 * Math.sin(o.s * 2.3) + co * 1.1)) * weich(-0.1, 0.6, si) * 0.5, unten = weich(-0.25, -0.75, si); for (let k = 0; k < 3; k++) { const f = F.oben[k] + (F.dunkel[k] - F.oben[k]) * fleck; c[j + k] = f + (F.unten[k] - f) * unten; }
      }
      const b = 0.21 * dick * weich(0.9, 0.3, o.y), L = rand(0, o.x - qx * b, o.z - qz * b, dx, dz), M = rand(1, o.x + qx * b, o.z + qz * b, dx, dz); q.set([L[0], 0.013, L[1], M[0], 0.013, M[1]], i * 6); i++;      // rand: In einer engen Kurve liefe das Band des Schattens innen rückwärts. Dort bleibt es stehen, bis es weitergeht
    };
    for (const o of ringe) { if (!o) { if (alt) ring(alt, 0); alt = null; continue; } if (!alt) { K[0] = K[1] = null; ring(o, 0); } ring(o, 1); alt = o; } if (alt) ring(alt, 0); this.netz.visible = this.schatten.visible = i > 2;
    if (i > 2) { const e = Math.min(i, RINGE); this.g.setDrawRange(0, (e - 1) * ECKEN * 6); this.s.setDrawRange(0, (e - 1) * 6); for (const a of ['position', 'normal', 'color']) this.g.attributes[a].needsUpdate = true; this.s.attributes.position.needsUpdate = true; }
  }
}

// ---------- Das Schild ----------
let schildBild = null, satz = null; const malen = (x, [a, b]) => { x.fillStyle = '#d8ae78'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#c4965c'; for (let i = 0; i < 9; i++) x.fillRect(0, 18 + i * 36, 512, 3); x.strokeStyle = '#8a5f33'; x.lineWidth = 12; x.strokeRect(6, 6, 500, 308); x.textAlign = 'center'; x.textBaseline = 'middle'; const zeile = (t, y, g) => { x.font = `700 ${g}px Bitter, Georgia, serif`; const w = x.measureText(t).width; if (w > 456) x.font = `700 ${Math.floor((g * 456) / w)}px Bitter, Georgia, serif`; x.fillText(t, 256, y); }; x.fillStyle = '#3a1a10'; zeile(a, 98, 92); x.fillStyle = '#b3231d'; zeile(b, 214, 128); };
/** Bei jedem Besuch steht etwas anderes darauf */
export function beschriften(worte) { if (satz === worte) return; satz = worte; if (schildBild) { malen(schildBild.map.image.getContext('2d'), worte); schildBild.map.needsUpdate = true; } }
function schild() {
  if (!schildBild) { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); satz ||= ['Bitte nicht', 'FÜTTERN!']; malen(x, satz); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; if (document.fonts && !document.fonts.check('700 40px Bitter')) document.fonts.load('700 40px Bitter').then(() => { malen(x, satz); t.needsUpdate = true; }, () => {}); schildBild = new MeshBasicMaterial({ map: t, color: 0xf2ead8 }); }
  const g = new Group(); g.add(teil('gurt', (b) => { b.mit(ROT).rohr(Array.from({ length: 13 }, (_, i) => { const w = -0.35 + (i / 12) * (Math.PI + 0.7); return [Math.cos(w) * (D + 0.008), Math.sin(w) * (D + 0.008), 0]; }), 0.011, 5); }));
  const tafeln = [-1, 1].map((k) => { const t = G(g, k * (D + 0.01), 0.075, 0); t.add(teil('tafel', (b) => b.mit(KARTON).kasten(-0.006, -0.2, -0.17, 0.006, 0, 0.17, 0.003))); for (const s of [-1, 1]) { const m = new Mesh(schild.form ||= new PlaneGeometry(0.33, 0.194), schildBild); m.position.set(s * 0.0075, -0.1, 0); m.rotation.y = (s * Math.PI) / 2; t.add(m); } t.rotation.z = k * 0.2; return t; }); g.userData.tafeln = tafeln; return g;
}

// ---------- Vorne, hinten ----------
const bein = (b) => { b.mit(BRAUN).rohr([[0, 0.02, 0], [0, -0.07, 0.004], [0, -0.13, 0.012]], [0.05, 0.04, 0.03], 9); ei(b, stoff(HELL), 0, -0.148, 0.034, 0.041, 0.026, 0.056); };
export class Dackel {
  /** teile: Sie stehen einzeln auf der Bühne, denn vorne kann er in der Küche sein und hinten noch im Saal */
  constructor() {
    const v = (this.vorn = new Group()), h = (this.hinten = new Group()); v.scale.setScalar(GR); h.scale.setScalar(GR); this.schlauch = { k: new Schlauch(), s: new Schlauch() }; this.teile = [v, h, this.schlauch.k, this.schlauch.s]; this.t = Math.random() * 9; this.gang = 0; this.auf = 0;
    v.add((this.schatten = bodenschatten(0.24))); this.brust = G(v, 0, H, 0); this.brust.add(teil('brust', (b) => { ei(b, stoff(BRAUN), 0, 0, 0.015, D * 1.06, D * 1.08, 0.15, 2); ei(b, stoff(HELL), 0, -0.035, 0.09, 0.07, 0.075, 0.085); }));
    this.kopf = G(this.brust, 0, 0.055, 0.075); this.kopf.add(teil('dackelkopf', (b) => {
      b.mit(BRAUN).rohr([[0, -0.05, -0.04], [0, 0.04, 0.02], [0, 0.13, 0.075]], [0.088, 0.078, 0.072], 12); ei(b, stoff(BRAUN), 0, 0.175, 0.105, 0.124, 0.112, 0.128, 2); ei(b, stoff(BRAUN), 0, 0.152, 0.235, 0.061, 0.049, 0.135, 2); ei(b, stoff(HELL), 0, 0.133, 0.235, 0.058, 0.04, 0.126);
      ei(b, NASE, 0, 0.176, 0.366, 0.036, 0.029, 0.028); for (const k of [-1, 1]) { ei(b, NASE, k * 0.06, 0.213, 0.203, 0.024, 0.034, 0.02); ei(b, WEISS, k * 0.06 - 0.006, 0.225, 0.2215, 0.0075, 0.0085, 0.004); ei(b, WEISS, k * 0.06 + 0.007, 0.199, 0.2205, 0.0034, 0.004, 0.003, 0); } }));
    this.brauen = [-1, 1].map((k) => { const g = G(this.kopf, k * 0.054, 0.262, 0.19); g.add(teil('dackelbraue', (b) => ei(b, stoff(HELL), 0, 0, 0, 0.026, 0.0145, 0.016))); return g; });
    this.ohren = [-1, 1].map((k) => { const g = G(this.kopf, k * 0.098, 0.243, 0.083); g.add(teil('dackelohr', (b) => ei(b, stoff(DUNKEL), 0.012, -0.088, 0.004, 0.026, 0.115, 0.068, 2))); g.scale.x = k; return g; });
    this.kiefer = G(this.kopf, 0, 0.112, 0.15); this.kiefer.add(teil('dackelkiefer', (b) => { ei(b, stoff(HELL), 0, -0.006, 0.085, 0.043, 0.02, 0.1); ei(b, ZUNGE, 0, 0.01, 0.09, 0.03, 0.011, 0.088); }));
    this.backen = [-1, 1].map((k) => { const g = G(this.kopf, k * 0.066, 0.142, 0.2); g.add(teil('dackelbacke', (b) => ei(b, stoff(HELL), 0, 0, 0, 0.066, 0.058, 0.078, 2))); g.visible = false; return g; });      // was er nicht mehr hinunterbringt
    this.band = G(this.brust, 0, 0.055, 0.075); this.band.add(teil('halsband', (b) => { b.bei(0, 0.035, 0.017, () => { b.drehX(0.62); b.mit(ROT).rohr(Array.from({ length: 17 }, (_, i) => { const w = (i / 16) * 2 * Math.PI; return [Math.cos(w) * 0.083, 0, Math.sin(w) * 0.083]; }), 0.013, 6, false); ei(b, GOLD, 0, -0.022, 0.093, 0.02, 0.02, 0.008); }); }));
    this.schild = G(this.brust, 0, 0, -0.21); this.schild.add(schild()); this.tafeln = this.schild.children[0].userData.tafeln;
    h.add(bodenschatten(0.24)); this.huefte = G(h, 0, 0, 0); this.huefte.add(teil('huefte', (b) => ei(b, stoff(BRAUN), 0, H + 0.004, -0.015, D * 1.08, D * 1.1, 0.15, 2)));
    this.schwanz = G(this.huefte, 0, H + 0.06, -0.13); this.schwanz.add(teil('schwanz', (b) => b.mit(BRAUN).rohr([[0, 0, 0.03], [0, 0.035, -0.05], [0, 0.1, -0.12], [0, 0.19, -0.15], [0, 0.26, -0.145]], [0.04, 0.032, 0.024, 0.016, 0.005], 8)));
    this.beine = [[this.brust, -1, 0.045, -0.028], [this.brust, 1, 0.045, -0.028], [h, -1, -0.035, 0.172], [h, 1, -0.035, 0.172]].map(([o, k, z, y]) => { const g = G(o, k * 0.068, y, z); g.add(teil('dackelbein', bein)); return g; });
  }
  /** Ohren, Schwanz, Beine, Maul. o: { geht (m/s), steil 0..1 (so weit steht der Oberkörper senkrecht), kopfZu (Drehung), nick, schief, maul 0..1 (weiter auf: bis 1,6), wedelt 0..1, bettelt 0..1, backen 0..1 (volle Backen), flattert 0..1 (die Ohren im Wind), zittert 0..1, gehalten (jemand hängt am Schwanz) } */
  regen(dt, o) {
    this.t += dt; const t = this.t, v = o.geht || 0, st = o.steil || 0, phi = st * 1.36; this.gang += (v * dt * 13) / GR; const g = this.gang, lauf = Math.min(1, v / 0.9), zu = (k, ziel, tempo) => (this[k] = (this[k] ?? ziel) + (ziel - (this[k] ?? ziel)) * Math.min(1, dt * tempo)), be = zu('bitte', o.bettelt || 0, 6);
    this.beine.forEach((b, i) => { b.rotation.x = Math.sin(g + [0, Math.PI, Math.PI, 0][i]) * 0.62 * lauf * (i < 2 ? 1 - st : 1) + (i < 2 ? phi * 0.62 + st * Math.sin(t * 7 + i * 2.6) * 0.1 * (0.4 + be) : 0); });
    const zi = o.zittert || 0, fl = o.flattert || 0, ba = zu('voll', o.backen || 0, 7); this.backen.forEach((q, i) => { q.visible = ba > 0.03; const s = ba * (1 + zi * 0.06 * Math.sin(t * 41 + i)); q.scale.set(0.35 + s * 0.85, 0.35 + s * 0.8, 0.35 + s * 0.75); });
    this.brust.rotation.x = -phi; this.brust.position.x = Math.sin(t * 57) * 0.007 * zi; this.brust.position.y = H + Math.abs(Math.sin(g)) * 0.012 * lauf * (1 - st); this.huefte.position.y = Math.abs(Math.cos(g)) * 0.012 * lauf; this.huefte.rotation.z = Math.sin(g) * 0.06 * lauf;
    this.kopf.rotation.set(zu('nick', o.nick || 0, 9) + phi, zu('dreh', o.kopfZu || 0, 8), zu('neig', o.schief || 0, 6)); this.band.rotation.x = phi; this.kiefer.rotation.x = zu('maul', o.maul || 0, 26) * 0.62 + fl * Math.sin(t * 47) * 0.09;
    this.ohren.forEach((q, i) => { q.rotation.z = 0.12 + Math.abs(Math.sin(g * 0.5 + i)) * 0.16 * lauf + be * 0.05 + Math.min(1, o.maul || 0) * 0.35 + fl * (0.75 + 0.3 * Math.sin(t * 39 + i * 1.4)); q.rotation.x = Math.sin(g + i) * 0.14 * lauf + fl * 0.5; }); this.brauen.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (-0.1 - be * 0.65); q.position.y = 0.262 + be * 0.012; });
    const zieht = zu('gezogen', o.gehalten ? 1 : 0, 9); this.schwanz.rotation.x = -0.95 * zieht; this.schwanz.rotation.y = Math.sin(t * (9 + 9 * (o.wedelt || 0))) * (0.12 + 0.62 * (o.wedelt || 0)) * (1 - 0.92 * zieht); this.tafeln.forEach((q, i) => { q.rotation.set(phi + Math.sin(g + i * 2) * 0.05 * lauf, 0, (i ? 1 : -1) * (0.2 + Math.sin(g * 0.5 + i) * 0.07 * lauf)); });
  }
}
