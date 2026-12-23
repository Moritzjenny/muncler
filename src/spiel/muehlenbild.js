// Die Pfeffermühle im Bild (die Regeln stehen in gemeinsam/muehle.js): 1,60 Meter Nussbaum quer über der Schulter, senkrecht über dem Teller, und jede Umdrehung knirscht und rieselt.
// Dazu die Nase, die zuckt, der Kopf im Nacken, die Stille, der Knall mit dem Essen im Gesicht, der Chor, der Pfeffer in der Luft, das Niesen der Köche und die Leiter-Nummer.
// Die Bühne (welt.js) ruft einrichten, schritt, koch und gast (nach dem Bild jeder Figur), imBild (was man in der Ich-Sicht selbst trägt), blick (Kamera), ereignis und leeren; haupt.js ruft schwenk und schilder.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, Quaternion, Vector3, Euler } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { PLAN, RAUM, STATIONEN } from '../gemeinsam/grundriss.js';
import { ZUTATEN } from '../gemeinsam/daten.js';
import { feilGast } from '../gemeinsam/feilschen.js';
import { muehleDa, muehleWo, traegtMuehle } from '../gemeinsam/muehle.js';
import { regeln } from '../gemeinsam/orte/index.js';
import { bodenschatten } from './figuren.js';
import { FARBE } from './teilchen.js';
import { bauen } from './stoffe.js';
import { ding } from './edel/dinge.js';

const LANG = 1.6, OBEN = new Vector3(0, 1, 0), UNTEN = new Vector3(0, -1, 0), v = new Vector3(), w = new Vector3(), a = new Vector3(), q = new Quaternion(), q2 = new Quaternion(), eu = new Euler();
const Z = (x, y) => x + Math.random() * (y - x), weich = (x, y, u) => { const t = Math.max(0, Math.min(1, (u - x) / (y - x))); return t * t * (3 - 2 * t); }, drehung = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const farbeVon = (z) => ZUTATEN[z]?.gar ?? ZUTATEN[z]?.schnitt ?? 0x8a4a1c, geteilt = (o) => { o.traverse((x) => { if (x.geometry) x.geometry.userData.geteilt = true; }); return o; };

/** Die Mühle, wie man sie trägt, wirft und hinlegt: der Ursprung in ihrer Mitte, die Krone oben. userData.muehle dreht sich um ihre eigene Achse */
export function muehleBild() { const g = new Group(), d = new Group(), m = ding('luxus/muehle'); m.position.y = -LANG / 2; d.add(m); g.add(d); g.userData.muehle = d; return g; }

// ---------- Pfeffer auf dem Teller ----------
const HAUFEN = [], STUFEN = 5, PFEFFER = [0x241f1b, 0x3a322b, 0x574b3e, 0x15120f];
/** Zuerst ein paar Körner, dann liegt da ein Berg. n: Umdrehungen. Gebaut wird jede Stufe nur einmal */
export function pfefferBild(n) {
  const s = Math.min(STUFEN, Math.ceil(n / 2.5)); HAUFEN[s] ||= geteilt(bauen((b) => {
    for (let i = 0; i < 26 + s * 26; i++) { const r = Math.sqrt((i * 0.618034) % 1) * 0.125, u = i * 2.39996, k = 0.0022 + ((i * 7) % 5) * 0.0005; b.bei(Math.cos(u) * r, 0.004 + Math.max(0, 0.05 - r * 0.5) * (i % 3 ? 1 : 0.4), Math.sin(u) * r, () => { b.drehY(i); b.mit(stoff(PFEFFER[i % 4])).kasten(-k, -k, -k, k, k, k, 0); }); }
    if (s > 1) b.bei(0.012, 0.012, 0.018, () => { const r = 0.024 + s * 0.0105, h = 0.014 + s * 0.0115; b.mit(stoff(0x3d352d)).dreh([[r, 0], [r * 0.84, h * 0.3], [r * 0.5, h * 0.72], [r * 0.2, h * 0.95], [0.001, h]], 14); for (let i = 0; i < 40; i++) { const e = i / 40, u = i * 2.4, R = r * Math.sqrt(1 - e) * 1.02; b.bei(Math.cos(u) * R, h * e * 0.98, Math.sin(u) * R, () => { b.drehY(i); b.mit(stoff(PFEFFER[i % 4])).kasten(-0.0026, -0.0026, -0.0026, 0.0026, 0.0026, 0.0026, 0); }); } });
  }, false)); return HAUFEN[s].clone();
}

// ---------- Gesicht ----------
const NASEN = new Map();
/** Seine Nase, noch einmal darübergesetzt: Die eigene gehört fest zum Kopf (figuren.js) und kann nicht zucken. rot: 0 bis 3, so sehr hat der Pfeffer schon gewirkt */
export function nase(d, rot) {
  const gr = d.gast && d.dame ? 0.78 : 1, s = `${d.haut}/${gr}/${rot}`; if (!NASEN.has(s)) { const [r, g, b] = stoff(d.haut).f, k = rot * 0.17; NASEN.set(s, geteilt(bauen((x) => x.mit(stoff([Math.min(1, r * (1.06 + k * 0.2)), g * 0.77 * (1 - k), b * 0.73 * (1 - k)])).mass(0.079 * gr, 0.064 * gr, 0.072 * gr).kugel(1, 2, 0), true, true))); }
  const n = new Group(); n.add(NASEN.get(s).clone()); n.position.set(0, 0.204, 0.248); n.stufe = rot; return n;
}
/** Kopf, Mund, Augen und Brauen beim Niesen. auf: So weit holt er Luft (0 bis 1, der Kopf geht in den Nacken), knall: 1 im Augenblick des Knalls, klingt dann ab. basis: wie der Kopf ohne das stünde */
function gesicht(f, [kx, rx, kz], auf, knall, t) {
  f.kopf.rotation.x = kx - 0.62 * auf - 0.2 * knall; f.rumpf.rotation.x = rx - 0.2 * auf + 0.16 * knall; f.kopf.scale.setScalar(1 + 0.05 * auf + 0.17 * knall); f.kopf.rotation.z = kz + Math.sin(t * 47) * 0.035 * auf; const offen = Math.max(auf * 1.5, knall * 1.9); if (offen > 0.08) { f.mund.visible = true; f.mund.scale.set(1 + offen * 0.32, offen, 1 + offen * 0.2); if (f.laecheln) f.laecheln.visible = false; }
  const zu = Math.max(weich(0.35, 0.8, auf), knall > 0.05 ? 1 : 0); f.augen.scale.y = Math.max(0.1, f.augen.scale.y * (1 - zu)); if (zu > 0) f.brauen.forEach((b, i) => { b.position.y = 0.309 + 0.022 * auf - 0.014 * knall; b.rotation.z = (i ? -1 : 1) * (f.braueZiel + 0.5 * auf - 0.4 * knall); });
}
/** Der Arm zeigt dorthin (in der Welt), so lang, wie es eben braucht. an: 0 (wie er von selbst hängt) bis 1 */
function armZu(f, i, ziel, an = 1) {
  const arm = f.arme[i], g = arm.children[0].geometry; if (!g.boundingBox) g.computeBoundingBox(); const lang = -g.boundingBox.min.y * 0.86; w.copy(ziel); f.rumpf.worldToLocal(w); w.sub(arm.position); const d = w.length() || 1; q.setFromUnitVectors(UNTEN, w.multiplyScalar(1 / d)); arm.quaternion.slerp(q, an); arm.scale.y = 1 + (Math.max(1, d / lang) - 1) * an; f.pfArm = true;
}
const armeLos = (f) => { if (!f.pfArm) return; f.pfArm = false; for (const x of f.arme) { x.scale.y = 1; eu.setFromQuaternion(x.quaternion); x.rotation.set(eu.x, 0, 0); } };
// ---------- Was auf dem Teller lag ----------
const SOSSE = 0x7a3512; export const kopfZ = (x, y) => 0.256 * Math.sqrt(Math.max(0.1, 1 - (x / 0.27) ** 2 - ((y - 0.16) / 0.25) ** 2));      // so weit vorne ist das Gesicht an dieser Stelle
/** Drei Kleckse für die Scheibe (flach, mit Spritzern rundherum und einem Tropfen, der schon läuft) und einer für das Gesicht eines Kochs. Rot, Grün und Blau sind Platzhalter: gefaerbt setzt dafür die Farben von heute ein */
const klecksBau = (i) => (b) => {
  b.mit(stoff([1, 0, 0], { art: 'glanz' })); const Q = (j, m) => ((j * 7 + i * 5) % m) / (m - 1), zacken = [0, 1, 2, 3, 4, 5, 6].map((j) => [j * 0.898 + Q(j, 5) * 0.45, 0.18 + Q(j, 4) * 0.4, 0.17 + Q(j, 3) * 0.09]); zacken.push([4.71 + (i - 1) * 0.2, 1.15, 0.15]);      // [Richtung, wie weit, wie breit], zuletzt der Tropfen nach unten
  const N = 72, rand = Array.from({ length: N }, (_, j) => { const u = (j / N) * Math.PI * 2; return 0.043 * (1 + 0.1 * Math.sin(u * 3 + i) + zacken.reduce((s, [z, l, br]) => s + l * Math.exp(-((drehung(u - z) / br) ** 2)), 0)); }), P = (j, r) => { const u = (j / N) * Math.PI * 2, R = rand[j % N] * r; return [Math.cos(u) * R, Math.sin(u) * R, 0.0075 * (1 - r ** 5)]; };
  for (let j = 0; j < N; j++) { [1, 0.93, 0.8, 0.5].reduce((r, s) => { b.flaeche([P(j, r), P(j + 1, r), P(j + 1, s), P(j, s)]); return s; }); b.flaeche([P(j, 0.5), P(j + 1, 0.5), [0, 0, 0.0075]]); }
  zacken.forEach(([u, l, br], j) => { const n = (weit, r, fein) => b.bei(Math.cos(u) * weit, Math.sin(u) * weit, 0, () => { b.mass(1, 1, 0.45); b.kugel(r, fein, 0); }); n(0.043 * (0.92 + l), 0.043 * br * (1 + l) * 0.95, 2); if (j % 3) n(0.043 * (1.45 + l * 1.15), 0.003 + br * 0.018, 1); });      // runde Enden, und davor noch ein paar Tropfen
};
const breiBau = (b) => { [[-0.13, 0.27, 0.05], [0.12, 0.13, 0.054], [-0.09, 0.08, 0.036], [0.17, 0.29, 0.034], [0.03, 0.37, 0.046], [0.02, 0.05, 0.03]].forEach(([x, y, r], i) => { b.bei(x, y, kopfZ(x, y), () => b.mit(stoff([i % 3 === 0 ? 1 : 0, i % 3 === 1 ? 1 : 0, i % 3 === 2 ? 1 : 0], { art: 'glanz' })).mass(1, 1.15, 0.4).kugel(r, 2, 0.1, i + 3)); }); };
const FORMEN = new Map(), GEFAERBT = new Map(), BAU = { klecks0: klecksBau(0), klecks1: klecksBau(1), klecks2: klecksBau(2), brei: breiBau };
/** Die Form dazu: Gebaut wird sie nur einmal, und zwar vor der Schicht (vorbauen), denn im Augenblick des Knalls darf nichts stocken */
const form = (was) => { if (!FORMEN.has(was)) FORMEN.set(was, geteilt(bauen(BAU[was], false, true))); return FORMEN.get(was); };
export function gefaerbt(was, farben) {
  const s = `${was}/${farben}`; if (GEFAERBT.has(s)) return GEFAERBT.get(s).clone(); const { geometry: alt, material } = form(was), g = new BufferGeometry(), c = alt.attributes.color, f = new Float32Array(c.count * 3), F = farben.map((x) => new Color(x)); g.setIndex(alt.index); for (const a of ['position', 'normal']) g.setAttribute(a, alt.attributes[a]);
  for (let i = 0; i < c.count; i++) F[c.getX(i) > 0.5 ? 0 : c.getY(i) > 0.5 ? 1 : 2].toArray(f, i * 3); g.setAttribute('color', new BufferAttribute(f, 3)); GEFAERBT.set(s, geteilt(new Mesh(g, material))); return GEFAERBT.get(s).clone();
}
const WO_GESICHT = [[0.02, 0.27], [-0.13, 0.15], [0.14, 0.2], [0.03, 0.08], [-0.08, 0.35]], CHOR = [[-78, 34], [92, 22], [-150, -14], [168, -26], [-60, -52], [70, -66], [0, 74]], WO_SCHEIBE = [[0.02, 0.05], [-0.5, 0.12], [0.55, 0.2], [-0.3, -0.35], [0.36, -0.22], [-0.68, -0.1], [0.75, -0.06]];      // Scheibe: Anteil des halben Bilds

export class Muehlenbild {
  constructor(welt) { this.welt = welt; this.g = new Map(); this.k = new Map(); this.chor = []; this.uhren = []; this.wolken = []; this.brocken = []; this.heim = null; this.selbst = null; this.stoss = 0; this.zoom = 0; this.dt = 0; this.ruhe = 0; }      // ruhe: bis dann stehen keine Knöpfe im Bild
  gastVon(id) { let k = this.g.get(id); if (!k) this.g.set(id, (k = { rot: 0, holt: null, knall: 0, phase: Math.random() * 9 })); return k; }
  kochVon(id) { let k = this.k.get(id); if (!k) this.k.set(id, (k = { mahlt: 0, dreh: 0, ist: 0, u: 0, lag: 0, v: 0, w: null, kitzel: null, knall: 0, phase: Math.random() * 9 })); return k; }
  /** Erst in s Sekunden, nach der Uhr der Bühne */
  spaeter(s, tu) { this.uhren.push({ ab: this.welt.zeit + s, tu }); }
  /** Beim Ortswechsel: nichts mehr vom letzten Ort */
  leeren() { this.uhren = []; this.chor = []; this.wolken = []; this.g.clear(); this.k.clear(); this.heim = this.selbst = null; this.stoss = this.zoom = 0; for (const o of this.brocken) this.weg(o); this.brocken = []; }

  // ---------- Wo sie steht ----------
  /** Nach jedem Umzug: Sie steht neben dem goldenen Wagen und ist grösser als er */
  einrichten() { this.heim = null; if (!STATIONEN.luxus || !regeln(PLAN.id).laden.includes('muehle')) return; const m = ding('luxus/muehle'); this.heim = new Group(); this.heim.add(m, bodenschatten(0.13)); this.heim.visible = false; this.wo = null; }
  hinstellen(wo) {
    const H = this.heim, st = STATIONEN[wo === true ? 'luxus' : wo]; if (!st) return; this.welt.raeume[st.raum].add(H); let x = st.x, z = st.z, zx = 0, zz = 0, neig = 0.1;      // zx, zz: dorthin lehnt sie
    if (wo === true) { const [dx, dz] = st.muehle || [0.52, -0.1], c = Math.cos(st.dreh || 0), s = Math.sin(st.dreh || 0); x += dx * c + dz * s; z += dz * c - dx * s; zx = -dx * c; zz = dx * s; neig = 0.045; }
    else if (st.art === 'tisch') { x += 0.5; z += 0.42; zx = -0.77; zz = -0.64; neig = 0.15; }
    else { const L = PLAN.DURCH, R = RAUM[st.raum], vor = L?.vor ?? (Math.sign(st.z - (R.z0 + R.z1) / 2) || -1); if (L?.a === 'x') { x -= vor * 0.46; z += 0.33; zx = vor; } else { z -= vor * 0.46; x += 0.33; zz = vor; } }
    const l = Math.hypot(zx, zz) || 1; H.position.set(x, 0, z); H.children[0].quaternion.setFromUnitVectors(OBEN, v.set((zx / l) * Math.sin(neig), Math.cos(neig), (zz / l) * Math.sin(neig)));
  }
  schritt(dt, z) {
    const t = this.welt.zeit; if (this.uhren.length) { const jetzt = this.uhren.filter((u) => t >= u.ab); if (jetzt.length) { this.uhren = this.uhren.filter((u) => t < u.ab); for (const u of jetzt) u.tu(); } } if (this.heim) { const wo = muehleDa(z) ? muehleWo(z) : false; if (wo !== this.wo) { if (wo) { this.hinstellen(wo); if (!this.wo) this.vorbauen(); } this.wo = wo; } this.heim.visible = !!wo; }
    for (const id of this.g.keys()) if (!z.gaeste[id]) this.g.delete(id); if (this.chor.length) this.chor = this.chor.filter((c) => t < c.bis);
    if (this.brocken.length && dt > 0) this.brocken = this.brocken.filter((o) => this.brockenSchritt(o, dt) || (this.weg(o), false));
    // Es bleibt in der Luft: eine feine graue Wolke über dem Teller
    if (this.wolken.length) { this.wolken = this.wolken.filter((o) => t < o.bis); for (const o of this.wolken) if (o.raum === this.welt.raum) for (let i = this.welt.teilchen.rate('pf' + o.id, 26, dt); i > 0; i--) this.welt.teilchen.matt.dazu({ x: o.x + Z(-0.2, 0.2), y: o.y + Z(-0.12, 0.24), z: o.z + Z(-0.2, 0.2), vx: Z(-0.05, 0.05), vy: Z(-0.05, 0.05), vz: Z(-0.05, 0.05), r: Z(0.0016, 0.004), ab: 0.7, zeit: Z(1.2, 2.4), f: i % 2 ? PFEFFERGRAU : FARBE.GRAU }); }
  }
  /** Was beim Mahlen und beim Knall zum ersten Mal zu sehen ist, entsteht schon, wenn sie dasteht: eines je Bild */
  vorbauen() { if (this.gebaut) return; this.gebaut = true; const W = this.welt.waermer; for (const was in BAU) W.nebenbei(() => form(was)); for (let i = 1; i <= STUFEN; i++) W.nebenbei(() => pfefferBild(i * 2.5)); }
  staub(x, y, z, n, k = 1) { for (let i = 0; i < n; i++) this.welt.teilchen.dampf.dazu({ x: x + Z(-0.05, 0.05), y: y + Z(-0.02, 0.05), z: z + Z(-0.05, 0.05), vx: Z(-0.09, 0.09) * k, vy: Z(0.01, 0.07) * k, vz: Z(-0.09, 0.09) * k, brems: 0.7, r: Z(0.012, 0.024), waechst: 1.9, ab: 0.35, zeit: Z(1.2, 2.2), f: GRAUB, f2: GRAUB }); }
  /** Der Teller, um den es geht: auf dem Tablett, auf dem Brett vor ihm oder auf dem Tisch. bild: was darauf liegt (TellerBild) */
  tellerVon(g, bild) { const W = this.welt, s = g?.schiene && !g.sitzt, t = s && PLAN.SCHIENE.tabletts ? W.tabletts.get(g.id) : null, k = s && !t ? W.feil.l.get(g.id) : null; return !g ? null : t ? (bild ? t.t : t.g) : s ? (bild ? k?.bild : k?.teller) : W.tische[g.tisch]; }
  /** Der Gast, vor dem man gerade mit der Mühle steht und mahlen kann */
  vorMir(z) { const g = this.welt.feil.vor && muehleDa(z) ? feilGast(z, this.welt.feil.vor) : null, f = g?.feil; return f && !f.liegt && !f.auf && !f.faellt && !f.frage && !f.kind ? g : null; }

  // ---------- Der Koch damit ----------
  /** Er hat etwas anderes in der Hand als eben. Die Mühle trägt niemand mit beiden Händen vor dem Bauch */
  nimmt(f, d) { f.muehle = traegtMuehle(d) ? f.hand.children[0] : null; if (f.muehle) f.traegt = null; }
  /** Nach dem Bild eines Kochs: quer über der Schulter, vorne die Krone, hinten der Fuss. Wer sich dreht, dem schwenkt sie hinterher. Zum Mahlen steht sie senkrecht über dem Teller */
  koch(id, f, z, dt, ich) {
    const k = this.kochVon(id), t = this.welt.zeit, m = f.muehle; const selbst = id === ich?.id; if (k.kitzel || k.knall > 0 || k.nase) this.kitzelt(f, k, dt, t); if (selbst && this.welt.ichSicht) return; if (!m) { armeLos(f); k.w = null; k.u = 0; return; }
    const g = z.gaeste[k.g], vor = (selbst ? this.vorMir(z) : null) || (t < k.mahlt && g?.feil ? g : null), o = this.tellerVon(vor), wo = (k.teller ||= new Vector3()); if (o) wo.setFromMatrixPosition(o.matrixWorld); k.u += ((o || t < k.bis ? 1 : 0) - k.u) * Math.min(1, dt * 9); k.ist += (k.dreh - k.ist) * Math.min(1, dt * 11); m.userData.muehle.rotation.y = k.ist;
    if (k.w !== null) this.schwung(k, drehung(f.w - k.w), dt); k.w = f.w; if (f.imHand || z.sp[id]?.liegt > 0) { armeLos(f); m.position.set(0, 0, 0); m.quaternion.identity(); return; }
    f.hand.updateWorldMatrix(true, false); const u = weich(0, 1, k.u), wippt = Math.sin(f.gang * 2) * 0.02 * f.lauf; m.position.set(-0.285, 0.2 + wippt, -0.42); m.quaternion.setFromEuler(eu.set(Math.PI / 2 - 0.13 + wippt * 1.5, 0.04 + k.lag, 0, 'YXZ')); f.kopf.rotation.z -= 0.1 * (1 - u);
    if (u > 0.01) {      // Lage in der Welt: der Fuss eine Handbreit über dem Teller, oben ein wenig zum Koch geneigt
      const dx = f.position.x - wo.x, dz = f.position.z - wo.z, l = Math.hypot(dx, dz) || 1, ruck = (k.dreh - k.ist) / 6.28; a.set((dx / l) * 0.13 + Math.sin(k.ist) * 0.02, 1, (dz / l) * 0.13 + Math.cos(k.ist) * 0.02).normalize(); v.copy(wo); v.y += 0.13 - ruck * 0.03; v.addScaledVector(a, LANG / 2); q.setFromUnitVectors(OBEN, a);
      f.hand.worldToLocal(v); f.hand.getWorldQuaternion(q2).invert(); q2.multiply(q); m.position.lerp(v, u); m.quaternion.slerp(q2, u); f.rumpf.rotation.y += Math.sin(k.ist) * 0.05 * u;
    }
    m.updateWorldMatrix(true, false); if (u > 0.5) { for (const [i, h] of [[0, -0.66], [1, -0.44]]) armZu(f, i, m.localToWorld(v.set(0, h, 0))); } else { armeLos(f); armZu(f, 0, m.localToWorld(v.set(0.02, 0.3, 0.05))); }      // auf der Schulter hält sie nur die eine Hand
  }
  /** Sie ist schwer: Dreht man sich, bleibt sie zuerst zurück und schwingt dann darüber hinaus */
  schwung(k, dw, dt, frei = 0.95, hart = 85) { k.lag = Math.max(-frei, Math.min(frei, k.lag - dw * 0.62)); k.v += (-k.lag * hart - k.v * 6.5) * dt; k.lag += k.v * dt; }
  /** Ein Koch, dem Pfeffer in die Nase gekommen ist */
  kitzelt(f, k, dt, t) {
    k.knall = Math.max(0, k.knall - dt * 2.2); const K = k.kitzel, auf = K && t < K.bis ? weich(Math.max(K.ab, K.bis - 1), K.bis - 0.1, t) : 0; if (K && t > K.bis + 1.5) k.kitzel = null; this.zucken(f, k, K && t < K.bis ? (auf > 0.05 ? 3 : 1) : 0, t); gesicht(f, [f.kopf.rotation.x, f.rumpf.rotation.x, f.kopf.rotation.z], auf, Math.min(1, k.knall * 1.4), t);
  }

  // ---------- Der Gast ----------
  /** Die Nase zuckt: selten, öfter, ununterbrochen. rot: 0 (gar nicht) bis 3 */
  zucken(f, k, rot, t) {
    if (!rot) { if (k.nase) { k.nase.removeFromParent(); k.nase = null; } return; } if (k.nase?.stufe !== rot) { k.nase?.removeFromParent(); k.nase = nase(f.d, rot); f.kopf.add(k.nase); }
    const n = k.nase, takt = [0, 1.25, 0.62, 0.2][rot], in_ = (t + k.phase) % takt, an = rot === 3 ? 1 : in_ < 0.3 ? Math.sin((in_ / 0.3) * Math.PI) : 0, s = 1.06 + rot * 0.07 + an * 0.14; n.scale.set(s * (1 + an * 0.1), s, s); n.rotation.z = Math.sin(t * 52) * 0.3 * an; n.position.x = Math.sin(t * 44) * 0.013 * an; n.position.y = 0.204 + an * 0.012;
  }
  /** Nach dem Bild eines Gasts (und nachdem feilbild.js seine Arme gestellt hat). dt ist null, solange alle den Atem anhalten: Dann zählt, wie er vorher stand */
  gast(id, g, f, dt) {
    const k = this.g.get(id); if (!k) return; const t = this.welt.zeit, H = k.holt; if (dt > 0 || !k.basis) k.basis = [f.kopf.rotation.x, f.rumpf.rotation.x, f.kopf.rotation.z]; k.knall = Math.max(0, k.knall - this.dt * 1.9); if (g.liegt > 0 || g.fliegt) { this.zucken(f, k, 0, t); if (g.fliegt) k.holt = null; f.kopf.scale.setScalar(1); armeLos(f); return; }
    // «Ha …», «Haaa …»: in zwei Zügen und mit jedem weiter in den Nacken
    let auf = 0; if (H) { const x = (t - H.ab) / H.dauer; auf = H.stein ? 0 : 0.3 * weich(0, 0.16, x) + 0.3 * weich(0.36, 0.52, x) + 0.4 * weich(0.66, 0.9, x); if (x > 1.6) k.holt = null; }
    this.zucken(f, k, H && !H.stein ? 3 : g.feil ? k.rot : 0, t); if (!(auf > 0) && !(k.knall > 0)) { if (H?.stein) f.augen.scale.y = 0.13; if (f.kopf.scale.x !== 1) f.kopf.scale.setScalar(1); armeLos(f); return; }
    gesicht(f, k.basis, auf, Math.min(1, k.knall * 1.5), t); const arme = Math.max(auf, Math.min(1, k.knall * 1.5)); for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, arm = f.arme[i]; q.setFromEuler(eu.set(k.knall > 0 ? 0.9 : -0.55, 0, s * (1.15 + auf * 0.4), 'XYZ')); arm.quaternion.slerp(q, arme); arm.scale.y += (1 - arm.scale.y) * arme; } f.pfArm = true;
  }
  /** Er hat geniest: Das Essen fliegt dorthin, wo der Koch steht (dx, dz) */
  knall(f, m) {
    const T = this.welt.teilchen, u = m.u, sx = -m.dz, sz = m.dx, essen = m.teile.map((x) => new Color(farbeVon(x))); f.kopf.localToWorld(v.set(0, 0.09, 0.3)); const { x, y, z } = v, stoss = (n, f0, r, tempo, mehr) => { for (let i = 0; i < n; i++) { const V = Z(...tempo), s = Z(-0.36, 0.36) * V; T.matt.dazu({ x, y, z, vx: m.dx * V + sx * s, vy: Z(-0.2, 1.7), vz: m.dz * V + sz * s, g: -6.5, brems: 0.9, r: Z(...r), ab: 0.75, zeit: Z(0.45, 0.95), boden: 0.02, f: f0(i), ...mehr }); } };
    stoss(26, () => FARBE.WASSER, [0.006, 0.017], [2.2, 6]); if (m.teile.length) stoss(16 + Math.round(u * 16), (i) => essen[i % essen.length], [0.008, 0.024], [2.6, 5.6]); stoss(16, () => PFEFFERGRAU, [0.004, 0.009], [1, 4], { g: -2 }); this.staub(x + m.dx * 0.3, y, z + m.dz * 0.3, 14, 5);
  }

  // ---------- Das Essen fliegt ----------
  /** Jedes Stück fliegt selbst, mit seinem eigenen Schnitt und so schwarz, wie es gebraten ist: dem Koch ins Gesicht (in der Ich-Sicht klebt es an der Scheibe), und ein paar gehen daneben */
  essen(m, g, ich) {
    const W = this.welt, bild = this.tellerVon(g, true), l = bild?.haufen ? [...bild.haufen.netze.values()].sort(() => Math.random() - 0.5).slice(0, 15) : []; let nr = 0;
    l.forEach((n, i) => {
      const x = new Mesh(n.geometry, n.material), h = new Group(), wem = m.wen.length && (i < 2 || i % 4) ? m.wen[i % m.wen.length] : null, f = wem && W.figuren.get(wem[0]), mich = wem?.[0] === ich.id && W.ichSicht; x.castShadow = true; for (const c of n.children) x.add(c.clone()); if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); x.position.copy(x.geometry.boundingSphere.center).multiplyScalar(-1); h.add(x);
      n.updateWorldMatrix(true, false); h.position.setFromMatrixPosition(n.matrixWorld); n.getWorldQuaternion(h.quaternion); W.szene.add(h); const o = { h, x, t: 0, wo: 'luft', v: new Vector3(), achse: v.set(Z(-1, 1), Z(-1, 1), Z(-1, 1)).normalize().clone(), dreh: Z(5, 14), in: Infinity, wem: null, nr: 0 };
      if (f && (mich || f.visible)) { o.in = wem[1] + Z(-0.02, 0.1); o.wem = wem[0]; o.nr = nr++; o.mich = mich; if (mich) { W.kamera.getWorldPosition(v); W.kamera.getWorldDirection(w); v.addScaledVector(w, 0.24); } else f.kopf.localToWorld(v.set(0, 0.2, 0.2)); o.v.subVectors(v, h.position).multiplyScalar(1 / o.in); o.v.y += 3.5 * o.in; }
      else { const V = Z(1.4, 3.4), q = Z(-0.45, 0.45) * V; o.v.set(m.dx * V - m.dz * q, Z(1, 2.6), m.dz * V + m.dx * q); } this.brocken.push(o);
    });
    const farbe = bild?.sauce?.count ? bild.sauce.material.color.getHex() : SOSSE; return [farbe, new Color(farbeVon(m.teile[0])).lerp(new Color(SOSSE), 0.4).getHex(), farbe];
  }
  /** Ein Bild weiter. Liefert false, wenn das Stück weg ist */
  brockenSchritt(o, dt) {
    const h = o.h, W = this.welt; o.t += dt;
    if (o.wo === 'luft') {
      o.v.y -= 7 * dt; h.position.addScaledVector(o.v, dt); h.rotateOnAxis(o.achse, o.dreh * dt); if (o.t >= o.in) { o.in = Infinity; this.klebt(o); return true; }
      if (h.position.y < 0.03) { h.position.y = 0.03; o.v.set(o.v.x * 0.4, -o.v.y * 0.25, o.v.z * 0.4); o.dreh *= 0.4; if (o.v.y < 0.4) { o.wo = 'boden'; o.t = 0; h.quaternion.setFromAxisAngle(OBEN, o.dreh); } }
    } else if (o.wo === 'boden') { h.scale.setScalar(Math.max(0.001, 1 - weich(1.6, 2.2, o.t))); return o.t < 2.2; }
    else if (o.wo === 'gesicht') { h.position.y -= o.t > o.haelt - 0.5 ? dt * 0.16 : 0; if (o.t > o.haelt) { W.szene.attach(h); o.wo = 'luft'; o.t = 0; o.v.set(Z(-0.3, 0.3), 0.2, Z(-0.3, 0.3)); o.dreh = Z(2, 5); } }
    else {      // an der Scheibe: platt gedrückt, dann rutscht es hinunter und dreht sich dabei
      const s = 1 - Math.exp(-o.t * 16) * Math.cos(o.t * 34) * 0.5; h.scale.set(o.gross * (2 - s), o.gross * (2 - s), o.gross * Math.max(0.2, s)); if (o.t > o.haelt) { o.v.y -= o.zieht * dt; h.position.y += o.v.y * dt; h.rotation.z += o.kipp * dt * Math.min(1, -o.v.y * 8); } return h.position.y > -0.4877 * -h.position.z - 0.2;
    } return true;
  }
  klebt(o) {
    const W = this.welt, h = o.h, f = W.figuren.get(o.wem); if (o.mich && W.ichSicht) { this.anScheibe(o, WO_SCHEIBE[o.nr % WO_SCHEIBE.length], 0.4 + (o.nr % 3) * 0.02, 1.05); return; } if (!f || o.nr >= WO_GESICHT.length) { o.v.multiplyScalar(-0.15); o.v.y = 0.6; return; }
    const [x, y] = WO_GESICHT[o.nr]; f.kopf.add(h); h.position.set(x, y, kopfZ(x, y) + 0.012); h.quaternion.setFromUnitVectors(OBEN, v.set(x * 2.2, (y - 0.16) * 1.6, 1).normalize()); h.rotateOnAxis(OBEN, Z(0, 6)); o.wo = 'gesicht'; o.t = 0; o.haelt = Z(1.8, 4);
  }
  /** x, y: Anteil des halben Bilds, tief: Abstand vom Auge. Die flache Seite zeigt zu einem */
  anScheibe(o, [x, y], tief, gross) {
    const W = this.welt, h = o.h, g = new Group(); W.handSzene.add(g); h.position.set(0, 0, 0); if (o.x) { h.quaternion.setFromAxisAngle(v.set(1, 0, 0), Math.PI / 2 + Z(-0.35, 0.35)); h.rotateOnAxis(OBEN, Z(0, 6)); } g.add(h); const H = 0.4877 * tief; g.position.set((x + Z(-0.06, 0.06)) * H * Math.max(0.75, W.seite * 0.86), (y + Z(-0.05, 0.05)) * H * 1.5, -tief); g.rotation.z = Z(-0.4, 0.4);
    Object.assign(o, { h: g, wo: 'scheibe', t: 0, gross: gross * Math.max(0.5, Math.min(1, W.seite * 0.9)), haelt: Z(0.5, 1.3), zieht: Z(0.05, 0.16), kipp: Z(-1.6, 1.6) }); o.v.set(0, 0, 0);
  }
  /** Man hat es selbst im Gesicht: Kleckse über dem halben Bild, davor die Stücke. n: so viele, klein: so gross und so lange */
  scheibe(farben, n = 6, klein = 1) { if (klein < 1) for (const o of this.brocken) if (o.wo === 'scheibe' && !o.x) { o.haelt = 0; o.zieht = Math.max(o.zieht, 0.5); } [[-0.62, 0.42, 1.5], [0.5, 0.05, 1.8], [-0.12, -0.42, 1.25], [0.85, 0.5, 1], [-0.9, -0.3, 0.9], [0.16, 0.6, 0.8]].slice(0, n).forEach(([x, y, gross], i) => { const o = { h: gefaerbt('klecks' + (i % 3), [farben[i % farben.length]]), x: null, v: new Vector3(), nr: i }; this.anScheibe(o, [x, y], 0.47 + i * 0.008, gross * klein * Z(0.85, 1.15)); o.haelt = Z(0.8, 1.7) * klein; o.zieht /= klein ** 5; this.brocken.push(o); }); }
  weg(o) { o.h.removeFromParent(); if (o.x) o.x.geometry.dispose(); }

  // ---------- Ich-Sicht ----------
  /** Die eigene Mühle auf der Bühne der Hände: Das vordere Ende ragt rechts ins Bild, und zum Mahlen steht sie links neben seinem Gesicht über dem Teller. Liefert die Haltung der Hände (haende.js) */
  imBild(g, z, dt, ich) {
    const D = g?.userData.muehle; if (!D) { this.selbst = null; return null; } const W = this.welt, S = (this.selbst ||= { u: 0, lag: 0, v: 0, w: ich.blick, ort: new Vector3(-0.13, -0.3, -0.95) }), k = this.kochVon(ich.id), vor = this.vorMir(z), o = this.tellerVon(vor) || (W.zeit < S.bis ? S.o : null), eng = Math.min(1, W.seite * 0.8);
    S.o = o; S.u += ((o ? 1 : 0) - S.u) * Math.min(1, dt * 8); this.schwung(S, drehung(ich.blick - S.w) * 1.5, dt, 1.9, 52); S.w = ich.blick; k.ist += (k.dreh - k.ist) * Math.min(1, dt * 11); D.rotation.y = k.ist; const u = weich(0, 1, S.u), stoss = W.stoss > 0 ? Math.sin((1 - W.stoss) * Math.PI) : 0;
    if (o) { o.getWorldPosition(v); v.y += 0.1; v.project(W.kamera); if (v.z < 1) S.ort.lerp(a.set((Math.max(-1, Math.min(1, v.x)) - 0.16) * 0.4877 * 0.95 * W.seite, Math.max(-0.95, Math.min(-0.56, v.y + 0.1)) * 0.4877 * 0.95, -0.95), Math.min(1, dt * 14)); }
    const gr = 0.62 - 0.11 * u, ruck = (k.dreh - k.ist) / 6.28, quer = weich(0.45, 1.5, Math.abs(S.lag)); g.scale.setScalar(gr); g.position.set(0.31 * eng, -0.2 - stoss * 0.02 + quer * 0.07, -0.17 - stoss * 0.2 - quer * 0.26);      // quer: Beim schnellen Umdrehen schwingt sie einem quer durchs Bild, und man sieht auch ihr anderes Ende
    g.quaternion.setFromEuler(eu.set(-Math.PI / 2 + 0.17, 0.1 + S.lag, 0, 'YXZ'));
    if (u > 0.001) { a.set(-0.42 * eng, 1, 0.3).normalize(); q.setFromUnitVectors(OBEN, a); v.copy(S.ort).addScaledVector(a, (LANG / 2) * gr); v.y -= ruck * 0.012; v.x += Math.sin(k.ist) * 0.006; g.position.lerp(v, u); g.quaternion.slerp(q, u); } const mahlt = u > 0.45; (this.griff ||= new Vector3()).copy(g.position); if (!mahlt) this.griff.add(v.set(0, 0.34 * gr, 0).applyQuaternion(g.quaternion)); return !mahlt ? 'muehle' : W.seite < 0.8 ? 'mahlenEng' : 'mahlen';
  }
  /** Die Kamera: Holt einer Luft, rückt das Bild langsam heran, beim Knall fährt es zurück. Und wenn man selbst niesen muss, hebt sich der Blick und schlägt dann nach unten */
  blick(k, dt) {
    this.dt = dt; const W = this.welt, D = W.draht, t = W.zeit; if (W.mini || W.fremd || W.titel || !D) return; let ziel = 0, f = null; for (const [id, s] of this.g) if (s.holt && !s.holt.stein && t < s.holt.ab + s.holt.dauer + 0.1) { const x = W.gaeste.get(id); if (x?.visible) { f = x; ziel = weich(0, 1, (t - s.holt.ab) / s.holt.dauer); } }
    this.zoom += (ziel - this.zoom) * Math.min(1, dt * (ziel ? 6 : 13)); this.stoss = Math.max(0, this.stoss - dt * 2.4); if (this.zoom > 0.004 || this.stoss > 0) { k.fov *= 1 - this.zoom * 0.14 + Math.sin(this.stoss * Math.PI) * 0.1; if (f) { f.kopf.getWorldPosition(v); const nah = W.ichSicht ? 0.12 : 0.3; if (!W.ichSicht || Math.hypot(v.x - k.von.x, v.z - k.von.z) < 3) { k.nach.lerp(v, nah * this.zoom * (W.ichSicht ? 0.6 : 1)); if (!W.ichSicht) k.von.lerp(v, 0.12 * this.zoom); } } }
    const S = this.k.get(D.ich.id), K = S?.kitzel; if (!W.ichSicht || !S || !(K || S.knall > 0)) return; const auf = K && t < K.bis ? weich(Math.max(K.ab, K.bis - 1), K.bis - 0.08, t) : 0, x = 0.34 * auf + Math.sin(t * 40) * 0.006 * auf - 0.75 * Math.min(1, S.knall * 1.3) * Math.min(1, S.knall * 1.3); k.nach.y += x; k.von.y += 0.05 * auf;
  }

  // ---------- Die Leiter-Nummer ----------
  /** Jedes Bild (haupt.js): Dreht man sich mit ihr schnell genug, fegt sie mit beiden Enden herum. Wen eines davon streift, den meldet der Browser, und die Küche prüft es */
  schwenk(dt, stand, ich) {
    const s = stand.selbst, S = (this.sw ||= { w: ich.w, weg: 0, zu: new Map() }), dw = drehung(ich.w - S.w), alt = S.w, r = Math.sign(S.weg) || 1; S.w = ich.w; if (!traegtMuehle(s?.hand) || ich.fremd || s.mini || dt <= 0) { S.weg = 0; return; }
    S.weg = S.weg * Math.exp(-dt * 6) + dw; if (Math.abs(S.weg) > 1.05 && !(this.welt.zeit < S.hui)) { S.hui = this.welt.zeit + 0.7; this.welt.draht.ton.klang('wusch', 0.9); } if (Math.abs(S.weg) < (this.welt.ichSicht ? 0.7 : 1)) return;      // weg: So weit hat man sich eben gedreht. Es verklingt rasch, darum zählt nur, wer es eilig hat. Von oben dreht man sich bei jedem Schritt um die Ecke mit einem Ruck: Da zählt erst, wer wirklich umkehrt
    const pruefe = (id, x, z, wen) => { const d = Math.hypot(x - ich.x, z - ich.z); if (d < 0.28 || d > 1.3 || this.welt.zeit < (S.zu.get(id) || 0)) return; const b = Math.atan2(x - ich.x, z - ich.z); for (const h of [0, Math.PI]) { const von = drehung(b - alt - h); if (dw > 0 ? von >= -0.12 && von <= dw + 0.12 : von <= 0.12 && von >= dw - 0.12) { S.zu.set(id, this.welt.zeit + 1); this.welt.draht.sende({ t: 'schwenk', ...wen, r }); return; } } };
    for (const [id, o] of stand.orte.sp) if (id !== s.id && o.raum === ich.raum && stand.z.sp[id]?.da && !o.l) { const p = stand.ort(o); pruefe(id, p.x, p.z, { wen: id }); } for (const [id, o] of stand.orte.ga) if (o.raum === ich.raum && !o.l && stand.z.gaeste[id]) { const p = stand.ort(o); pruefe(id, p.x, p.z, { gast: id }); }
  }

  // ---------- Worte ----------
  /** Wo der Knopf zum Mahlen steht: in der Ich-Sicht unten neben dem Schaft, von oben unter den Füssen des Kochs. Vor dem Gast verdeckte er die Nase */
  knopf() { const W = this.welt, S = this.selbst, i = W.draht.ich, p = W.ichSicht ? null : W.schirm(i.x, 0, i.z); return p ? { x: p.x, y: p.y + 40 } : W.ichSicht && S ? { x: Math.max(118, (S.ort.x / (0.4633 * W.seite) + 1) * 0.5 * W.b - W.h * 0.21), y: W.h * 0.9 } : null; }
  /** Was dabei in der Luft steht: «Ha …», «HATSCHI!» und der Chor (oberflaeche.js: schilder_) */
  schilder(l, z) {
    const W = this.welt, t = W.zeit, S = W.ichSicht, ueber = (f, h) => { if (!f?.visible || f.imHand) return null; f.kopf.getWorldPosition(v); return W.schirm(v.x, v.y + h * f.d.gross, v.z); }, rein = (x, breit) => (W.b < breit * 2 ? W.b / 2 : Math.max(breit, Math.min(W.b - breit, x))), eng = W.b < 700 || W.h < 520 ? 0.64 : 1,
      ha = (id, p, x, klein) => { if (!p) return; const s = x < 0.36 ? 1 : x < 0.68 ? 2 : 3; l.push({ id, p: { x: rein(p.x, klein ? 100 : 236 * eng), y: Math.max(90, p.y) }, klasse: `pf-ha pf-ha${s}${klein}`, text: ['', 'Ha …', 'Haaa …', 'HAAAAA …'][s] }); };
    for (const [id, k] of this.g) { const f = W.gaeste.get(id), H = k.holt, F = W.feil.l.get(id); if (H && !H.stein && t < H.ab + H.dauer) { const p = ueber(f, 0.56); if (p && F?.e && F.ort) p.y = Math.min(p.y, F.ort.y - F.hoch * F.nah * 0.5 - 10); ha('pfh' + id, p, (t - H.ab) / H.dauer, ''); } for (const b of W.draht.ui.blasen) if (b.wer === 'g:' + id) b.e.style.visibility = t < k.wort ? 'hidden' : ''; if (t < k.wort) { const p = k.wo && W.schirm(k.wo.x, k.wo.y, k.wo.z), i = l.findIndex((x) => x.id === 'g' + id); if (i >= 0) l.splice(i, 1); if (p) l.push({ id: 'pfk' + id, p: { x: rein(p.x, (S ? 270 : 175) * eng), y: Math.max((S ? 212 : 140) * eng, p.y) }, klasse: 'pf-hatschi' + (S ? '' : ' pf-oben'), text: 'HATSCHI!' }); } }
    const ich = W.draht.ich; for (const [id, k] of this.k) { const f = W.figuren.get(id), K = k.kitzel, mich = id === ich.id && S, p = mich ? { x: W.b / 2, y: W.h * (W.b < W.h ? 0.6 : 0.75) } : ueber(f, 0.6); if (K && t < K.bis && t > K.bis - 1) ha('pfh' + id, p, t - K.bis + 1, mich ? '' : ' pf-klein'); if (t < k.wort && p) l.push({ id: 'pfk' + id, p, klasse: 'pf-hatschi' + (mich ? '' : ' pf-klein'), text: 'HATSCHI!' }); }
    for (const c of this.chor) if (t > c.ab) { const f = c.gast ? W.gaeste.get(c.id) : W.figuren.get(c.id), q = f?.visible || !c.wo ? null : W.schirm(c.wo.x, c.wo.y, c.wo.z), [x, y] = CHOR[c.nr % CHOR.length], p = c.id === ich.id && S ? { x: W.b / 2, y: W.h - 96 } : q ? { x: Math.max(80, Math.min(W.b - 80, q.x + x * eng)), y: q.y + y * eng } : ueber(f, 0.52); if (p && p.x > 40 && p.x < W.b - 40) l.push({ id: 'pfc' + c.id, p: { x: Math.max(66, Math.min(W.b - 66, p.x)), y: Math.max(p.x < 210 ? 130 : 60, p.y - (q ? 0 : (c.nr % 3) * 24 * eng)) }, klasse: 'pf-wunsch' + (c.leise ? ' pf-spaet' : ''), text: c.leise ? '… Gesundheit.' : 'Gesundheit!' }); }
  }
  /** Sein Preiszettel fliegt mit: Das war einmal so viel Geld */
  zettel(id) {
    const k = this.welt.feil.l.get(id); if (!k?.e || !k.ort) return; const e = k.e.cloneNode(true), { x, y } = k.ort, n = k.nah, b = Math.min(innerWidth, 900), wie = (dx, dy, s, r) => `translate(${x + dx}px, ${y + dy}px) scale(${n * s}) rotate(${r}deg)`; k.e.style.visibility = 'hidden'; this.welt.feil.kasten.append(e);
    e.animate([{ transform: wie(0, 0, 1, 0) }, { transform: wie(b * 0.09, -b * 0.13, 1.35, 170), offset: 0.3 }, { transform: wie(b * 0.2, -b * 0.05, 1.7, 330), offset: 0.58, easing: 'ease-in' }, { transform: wie(b * 0.3, innerHeight - y + 260, 2, 560) }], { duration: 1500, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
  }
  /** «Gesundheit!»: Alle rufen es, jeder ein wenig versetzt und mit seiner eigenen Stimme */
  rufen(l, stand, klang, wo = null) {
    const W = this.welt, t = W.zeit, D = W.draht; if (klang && l.length > 1) this.spaeter(l[0][1], () => D.ton.klang('chor', Math.min(1, 0.4 + l.length * 0.1)));
    l.forEach(([id, in_, liegt], i) => { const g = stand.z.gaeste[id], s = stand.z.sp[id]; if (!g && !s) return; const spaet = liegt || (l.length > 2 && i === l.length - 1); this.chor.push({ id, gast: !!g, ab: t + in_, bis: t + in_ + 1.7, leise: spaet, wo, nr: i }); this.spaeter(in_, () => { const f = g ? W.gaeste.get(id) : W.figuren.get(id); if (f) f.redetBis = W.zeit + 0.9; D.ton.rede(g ? g.figur : 'koch' + s.farbe, spaet ? 'Gesundheit.' : 'Gesundheit!', g?.raum || s.raum, spaet ? 0.7 : 0.45); }); });
  }

  /** Wer gerade am Herd steht oder woanders hinschaut, sieht es im kleinen Bild unter der Uhr (eckbild.js, seit Version 21), im selben Augenblick wie alle andern. noch: so lange bleibt es stehen */
  ecke(id, text, noch) { const E = this.welt.eckbild; if (E?.an?.g !== id) return; E.schrift.textContent = text; E.an.bis = this.welt.zeit + noch; }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const W = this.welt, t = W.zeit, T = W.teilchen, D = W.draht, f = W.gaeste.get(m.g), mich = m.wer === D?.ich.id; if (!D) return;
    switch (m.e) {
      case 'nimmt': case 'legt': if (m.was === 'muehle') D.ton.klang('klopf', 0.8); break;
      case 'gemahlen': {
        const k = this.kochVon(m.wer), G = this.gastVon(m.g), o = this.tellerVon(stand.z.gaeste[m.g]); k.g = m.g; k.mahlt = t + 1; k.dreh += Math.PI * 2; G.rot = m.nase; if (mich && m.n > 2) D.ui.erklaert(); D.ton.klang('mahl', f?.visible ? 1 : 0.4, null, m.n); if (m.nase > 1 && f?.visible) D.ton.klang('schnief', 0.3 + m.nase * 0.15);
        if (!o || !f?.visible) break; o.getWorldPosition(v); const { x, y, z } = v; for (let i = 0; i < 16; i++) T.matt.dazu({ x: x + Z(-0.03, 0.03), y: y + Z(0.1, 0.2), z: z + Z(-0.03, 0.03), vx: Z(-0.16, 0.16), vy: Z(-0.5, 0.15), vz: Z(-0.16, 0.16), g: -3.2, boden: y + 0.02, r: Z(0.003, 0.0065), ab: 0.9, zeit: Z(0.35, 0.8), f: i % 3 ? PFEFFERGRAU : FARBE.SCHWARZ }); this.staub(x, y + 0.14, z, 2);
        { const c = this.wolken.find((c) => c.id === m.g); if (c) c.bis = t + 5 + m.n * 0.3; else this.wolken.push({ id: m.g, x, y: y + 0.2, z, raum: W.raum, bis: t + 5 }); } break;
      }
      case 'haaa': {      // Alle halten den Atem an, und die Musik hört auf
        const k = this.gastVon(m.g); k.holt = { ab: t, dauer: m.dauer, stein: m.stein, u: m.u }; D.ui.erklaert(); for (const b of D.ui.blasen) if (b.wer === 'g:' + m.g) b.bis = 0; if (m.stein) break; W.eckbild?.zeigen(m.g, stand, `${stand.z.gaeste[m.g]?.name}: «Haaa …»`, m.dauer + 2.6, 0, !!m.spaet); D.ton.klang('haaa', f?.visible ? 1 : 0.6, null, m.dauer); for (const [id, o] of W.gaeste) if (id !== m.g) o.staunBis = t + m.dauer + 0.6; if (m.spaet) break;      // er ist schon am Gehen: Dafür steht nichts still
        for (const r of ['k', 's']) if (D.ton.c) D.ton.hin(D.ton.kanal[r].musik.gain, 0, 0.03); W.feil.musikIn(m.dauer * 1000 + 2300); W.feil.stillAb = t + 0.2; W.feil.stillBis = t + m.dauer + 0.35; break;
      }
      case 'gehtwieder': { const k = this.gastVon(m.g); k.holt = null; k.rot = 0; W.feil.stillBis = 0; for (const o of W.gaeste.values()) o.staunBis = 0; this.ecke(m.g, 'Geht wieder.', 1.2); W.feil.musikIn(120); D.ton.klang('puh', f?.visible ? 1 : 0.5); break; }
      case 'hatschi': {
        const k = this.gastVon(m.g), hier = !!f?.visible, nass = !m.spaet && (mich || m.wen.some(([id]) => id === D.ich.id)); k.holt = null; k.rot = 0; k.knall = 1; k.wort = t + 1.05; k.wo = null; if (hier) { f.kopf.getWorldPosition((k.wo = new Vector3())); k.wo.y += (W.ichSicht ? 0.5 : 0.62) * f.d.gross; } if (!m.spaet) this.kochVon(m.wer).bis = t + 0.6; if (nass) { this.ruhe = t + 0.7; W.feil.sperre = Math.max(W.feil.sperre || 0, this.ruhe); } if (mich && this.selbst) this.selbst.bis = t + 0.6; W.feil.stillBis = 0; for (const [id, o] of W.gaeste) if (id !== m.g) o.staunBis = t + 0.9; D.ton.klang('hatschi', hier ? 1 : 0.55, null, m.u); W.feil.musikIn(2100); D.ui.erklaert(); this.ecke(m.g, m.kegel > 1 ? `HATSCHI! ${m.kegel} liegen` : 'HATSCHI!', 2.4);
        if (hier) { if (m.spaet) { m = { ...m, dx: Math.sin(f.w), dz: Math.cos(f.w) }; } this.knall(f, m); W.wackel = Math.max(W.wackel, 0.75 + m.u * 0.6); this.stoss = 1; this.zoom = 0; if (m.teile.length) D.ton.klang('platsch', 0.9); } else D.ui.ruf('Hatschi!'); this.wolken = this.wolken.filter((c) => c.id !== m.g); if (hier) this.zettel(m.g);
        if (m.teile.length) { const farben = this.essen(m, stand.z.gaeste[m.g], D.ich); for (const [id, in_] of m.wen) this.spaeter(in_, () => { const c = W.figuren.get(id); D.ton.klang('klatsch', id === D.ich.id ? 1 : 0.6); if (id === D.ich.id && W.ichSicht && !W.mini) this.scheibe(farben); if (c) this.breiAuf(c, farben); }); } this.rufen(m.chor, stand, true, hier ? k.wo : null); break;
      }
      case 'geniest': { const c = W.figuren.get(m.wer); if (c?.visible) { T.puff(c.position.x, 0.1, c.position.z, 9, FARBE.HELL, 1); T.sterne(c.position.x, 0.95, c.position.z, 8); } D.ton.klang('plumps', 0.8); break; }
      case 'kegel': if (m.stuhl && f?.visible) f.hopsBis = t + 0.1; break;
      case 'kitzelt': { const k = this.kochVon(m.wer); k.kitzel = { ab: t, bis: t + m.in }; if (mich) this.spaeter(Math.max(0, m.in - 1), () => D.ton.klang('haaa', 0.6, null, 0.9)); break; }
      case 'kochniest': {
        const k = this.kochVon(m.wer), c = W.figuren.get(m.wer), s = stand.z.sp[m.wer]; k.kitzel = null; k.knall = 1; k.wort = t + 0.8; if (!s) break; const da = mich || c?.visible; D.ton.klang('hatschi', da ? 0.75 : 0.35, null, 0.2);
        if (c?.visible || mich) { const W_ = mich ? D.ich.w : c.w, x = mich ? D.ich.x : c.position.x, zz = mich ? D.ich.z : c.position.z, dx = Math.sin(W_), dz = Math.cos(W_); for (let i = 0; i < 18; i++) { const V = Z(1.6, 4.5), q = Z(-0.4, 0.4) * V; T.matt.dazu({ x: x + dx * 0.4, y: 1.02, z: zz + dz * 0.4, vx: dx * V - dz * q, vy: Z(-0.2, 1.1), vz: dz * V + dx * q, g: -6, brems: 1, r: Z(0.006, 0.016), zeit: Z(0.3, 0.7), boden: 0.02, f: FARBE.WASSER }); } this.staub(x + dx * 0.6, 1, zz + dz * 0.6, 4, 3); if (c) c.hopsBis = t + 0.12; }
        if (mich) { const i = D.ich; if (W.mini) W.mini.ruck?.(); else if (!i.fremd) { i.vx -= Math.sin(i.w) * 5; i.vz -= Math.cos(i.w) * 5; } W.wackel = Math.max(W.wackel, 0.8); } this.rufen(m.chor, stand, false); break;
      }
      case 'leiter': { const o = m.g ? f : W.figuren.get(m.wen); D.ton.klang('bonk', m.raum === W.raum ? 1 : 0.5); D.ton.klang('klopf', 1); if (o?.visible) { T.sterne(o.position.x, 1.05, o.position.z, 12); W.wackel = Math.max(W.wackel, 0.4); } if (mich) D.ui.ruf('BONK!'); else if (m.wen === D.ich.id) D.ui.meldung(`${stand.z.sp[m.wer]?.name || 'Jemand'} hat sich umgedreht.`, 'schlecht'); const k = mich && this.selbst; if (k) k.v *= -0.8; break; }
      case 'streich': if (m.art === 'pfeffer') { const o = W.figuren.get(m.wen); if (o?.visible) { this.staub(o.position.x, 1.05, o.position.z, 10, 2.5); T.spritzer(o.position.x, 1.1, o.position.z, 0x2b2622, 16, 0.5); } } break;
    }
  }
  breiAuf(f, farben) { f.pfBrei?.removeFromParent(); const b = (f.pfBrei = gefaerbt('brei', farben)); f.kopf.add(b); this.spaeter(4.5, () => { b.removeFromParent(); if (f.pfBrei === b) f.pfBrei = null; }); }
}
const GRAUB = FARBE.GRAU.clone().lerp(FARBE.HELL, 0.35), PFEFFERGRAU = FARBE.GRAU.clone().lerp(FARBE.SCHWARZ, 0.6);
