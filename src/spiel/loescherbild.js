// Der Feuerlöscher im Bild (die Regeln stehen in gemeinsam/loescher.js): ein dicker weisser Strahl, der Schaumberg auf dem Teller, der Gast mit Haube und Bart, der ins Leere tastet. Und vor allem, was danach kommt:
// Der Schaum rutscht herunter, ein Auge geht auf, dann das andere, sie schauen einen an, sie finden den Zettel, und eine halbe Sekunde lang geschieht gar nichts. Alle wissen, was gleich kommt, nur er nicht.
// Jeder Browser rechnet sich das selbst aus z.tank, s.strahl, g.blind, g.bart, g.wehrt, g.feil und teller.schaum; vom Server kommt nur, was geschieht. Alles Weisse sind Klumpen in vier Netzen, je ein Zeichenaufruf.
// Die Bühne (welt.js) ruft einrichten, haltung und nach (für jeden Gast), griff (die eigenen Hände), blick (die Kamera), schritt (ganz am Schluss jedes Bilds, wenn alles steht), ereignis und leeren. haupt.js ruft drueckt (die Taste geht hinunter), schieben und knopf.
import { CatmullRomCurve3, DynamicDrawUsage, Euler, Group, IcosahedronGeometry, InstancedMesh, MeshPhongMaterial, Object3D, Quaternion, Vector3 } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { PLAN, RAUM, STATIONEN, freihalten } from '../gemeinsam/grundriss.js';
import { datenVon, regeln } from '../gemeinsam/orte/index.js';
import { abstand, REICHWEITE } from '../gemeinsam/aktionen.js';
import { feilGast } from '../gemeinsam/feilschen.js';
import { kannSpritzen, tank } from '../gemeinsam/loescher.js';
import { KUGELN, schaumKugeln } from '../gemeinsam/schaum.js';
import { franken } from '../gemeinsam/anzahlung.js';
import { armLang } from './feilbild.js';
import { zuSehen } from './luxusbild.js';
import { bauen } from './stoffe.js';

const PI = Math.PI, a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), q = new Quaternion(), eu = new Euler(), hilf = new Object3D(), UNTEN = new Vector3(0, -1, 0), VORN = new Vector3(0, 0, 1);
const eng = (x, u = 0, o = 1) => Math.max(u, Math.min(o, x)), weich = (von, bis, x) => { const u = eng((x - von) / (bis - von)); return u * u * (3 - 2 * u); }, Z = (u, o) => u + Math.random() * (o - u), quer = (id) => [...String(id)].reduce((n, x) => n + x.charCodeAt(0), 0) % 17;
/** Es springt hervor, ein wenig zu gross, und setzt sich */
const plopp = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);

// ---------- Woraus er besteht ----------
export const SCHAUM = new MeshPhongMaterial({ color: 0xfbfaf6, emissive: 0x6f7276, specular: 0x202020, shininess: 14 });      // leuchtet etwas von selbst: Auch in der dunklen Stube bleibt er weiss
/** Ein Klumpen: eine Kugel mit weichen Beulen, im Mittel so gross wie eine glatte. Zu jedem Punkt wird gleich seine Normale gerechnet, sonst sähe man die Dreiecke */
function klumpen(stufe, zahl, hoch) {
  const g = new IcosahedronGeometry(1, stufe), P = g.attributes.position, N = g.attributes.normal, B = Array.from({ length: zahl }, (_, i) => { const y = 1 - (2 * i + 1) / zahl, r = Math.sqrt(1 - y * y), w = i * 2.39996; return [Math.cos(w) * r, y, Math.sin(w) * r, hoch * (0.6 + ((i * 7) % 5) * 0.2)]; });
  const wo = (v, aus) => { let r = 1 - hoch * 0.45; for (const [x, y, z, h] of B) r += h * Math.exp((v.x * x + v.y * y + v.z * z - 1) * 10); return aus.copy(v).multiplyScalar(r); }, n = new Vector3(), s = new Vector3(), t = new Vector3(), v = new Vector3(), h = 0.03, ab = (r, aus) => { v.copy(n).addScaledVector(r, h).normalize(); wo(v, aus); v.copy(n).addScaledVector(r, -h).normalize(); return aus.sub(wo(v, c)); };
  for (let i = 0; i < P.count; i++) { n.fromBufferAttribute(P, i).normalize(); s.set(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(); t.crossVectors(n, s); ab(s, a); ab(t, b); a.cross(b).normalize(); N.setXYZ(i, a.x, a.y, a.z); wo(n, a); P.setXYZ(i, a.x, a.y, a.z); }
  g.userData.geteilt = true; return g;
}
const FORM = klumpen(2, 11, 0.17), GLATT = klumpen(2, 14, 0.07);

/** Viele Klumpen in einem Zeichenaufruf. Jedes Bild wird neu eingetragen, was es gerade gibt */
class Netz extends InstancedMesh {
  constructor(form, n) { super(form, SCHAUM, n); this.n = n; this.j = 0; this.count = 0; this.visible = false; this.frustumCulled = false; this.instanceMatrix.setUsage(DynamicDrawUsage); }
  leeren() { this.j = 0; }
  setze() { if (this.j < this.n) this.setMatrixAt(this.j++, hilf.matrix); }
  dazu(x, y, z, r, dreh, hoch = 1) { if (r < 0.003) return; hilf.position.set(x, y, z); hilf.rotation.set(dreh * 1.3, dreh * 2.1, 0); hilf.scale.set(r, r * hoch, r); hilf.updateMatrix(); this.setze(); }
  fertig() { this.count = this.j; this.visible = this.j > 0; if (this.j) this.instanceMatrix.needsUpdate = true; }
}
/** Was fliegt: Es kommt klein und lang aus der Düse, wird unterwegs rund und gross und klatscht entweder auf jemanden oder fällt zu Boden und bleibt kurz liegen */
class Flocken extends Netz {
  constructor(n) { super(FORM, n); this.i = 0; this.wach = 0; this.l = Array.from({ length: n }, (_, i) => ({ da: false, alt: 0, flug: 0, r: 0, rest: 0, boden: 0, dreh: i * 1.7, von: new Vector3(), nach: new Vector3(), p: new Vector3(), v: new Vector3(), q: new Quaternion() })); }
  naechste() { const o = this.l[this.i]; this.i = (this.i + 1) % this.n; o.da = true; o.auf = o.liegt = false; this.wach = 3; return o; }
  /** richtung: So liegt er im Strahl. klatscht: Er trifft auf etwas und zerstiebt */
  los(von, nach, flug, r, klatscht, boden, alt, richtung) { const o = this.naechste(); o.von.copy(von); o.nach.copy(nach); o.q.copy(richtung); o.flug = flug; o.r = r; o.klatscht = klatscht; o.boden = boden; o.alt = alt; }
  /** Ein Stück, das nur noch fällt */
  faellt(p, vx, vy, vz, r, boden, bleibt = 0.5) { const o = this.naechste(); o.flug = 0; o.alt = 0; o.auf = true; o.p.copy(p); o.v.set(vx, vy, vz); o.r = r; o.boden = boden; o.rest = bleibt; o.klatscht = true; }
  still() { for (const o of this.l) o.da = false; }
  schritt(dt) {
    this.leeren(); if (this.wach > 0) { this.wach = 0; for (const o of this.l) {
      if (!o.da) continue; this.wach = 1; o.alt += dt; let r = o.r;
      if (o.alt < o.flug) { const u = o.alt / o.flug; hilf.position.lerpVectors(o.von, o.nach, u); hilf.position.y += Math.sin(u * PI) * 0.03; r *= 0.3 + 0.7 * u ** 0.8; hilf.quaternion.copy(o.q); hilf.scale.set(r, r, r * (1 + 2.6 * (1 - u))); hilf.updateMatrix(); this.setze(); continue; }
      if (!o.auf) { o.auf = true; o.p.copy(o.nach); o.v.copy(o.nach).sub(o.von).multiplyScalar(1 / o.flug); if (o.klatscht) { o.v.multiplyScalar(-0.06); o.v.x += Z(-0.9, 0.9); o.v.y += Z(-0.3, 1.1); o.v.z += Z(-0.9, 0.9); o.r *= Z(0.25, 0.62); o.rest = Z(0.12, 0.5); } else { o.v.multiplyScalar(0.34); o.bleibt = Math.random() < 0.3; o.rest = o.bleibt ? 1.3 : Z(0.15, 0.5); } r = o.r; }
      if (!o.liegt) { o.v.y -= 6.5 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < o.boden) { o.p.y = o.boden; o.liegt = true; o.rest = o.klatscht ? Math.max(o.rest, 0.7) : o.bleibt ? Z(1.6, 3) : Math.min(o.rest, 0.3); } }
      if ((o.rest -= dt) <= 0) { o.da = false; continue; } r *= Math.min(1, o.rest / 0.45); hilf.position.copy(o.p); hilf.rotation.set(o.dreh, o.dreh * 1.7, 0); if (o.liegt) hilf.position.y += r * 0.25; hilf.scale.set(r, r * (o.liegt ? 0.6 : 1), r); hilf.updateMatrix(); this.setze();
    } } this.fertig();
  }
}

/** Schaum im Gesicht, im Mass des Kopfs (figuren.js: seine Mitte liegt auf 0.16, Halbmesser gut 0.25): [rechts, hoch, vorn, Radius]. MASKE: Die ersten zwei liegen auf den Augen, der Rest ringsum, und alles davon rutscht herunter. Der BART bleibt */
const MASKE = [[-0.1, 0.258, 0.222, 0.1], [0.102, 0.262, 0.22, 0.102], [0, 0.292, 0.228, 0.092], [0.004, 0.198, 0.262, 0.074], [-0.198, 0.262, 0.128, 0.082], [0.2, 0.255, 0.126, 0.084], [-0.068, 0.358, 0.178, 0.086], [0.074, 0.356, 0.174, 0.088], [0.162, 0.34, 0.112, 0.074], [-0.16, 0.342, 0.112, 0.072], [0.004, 0.412, 0.116, 0.08]];
const BART = [[-0.056, 0.128, 0.262, 0.05], [0.058, 0.13, 0.26, 0.052], [-0.118, 0.112, 0.232, 0.054], [0.122, 0.114, 0.23, 0.054], [-0.192, 0.15, 0.158, 0.066], [0.194, 0.152, 0.156, 0.066], [-0.226, 0.214, 0.07, 0.052], [0.228, 0.214, 0.068, 0.052], [-0.158, 0.056, 0.184, 0.076], [0.16, 0.058, 0.182, 0.076], [-0.084, 0.01, 0.222, 0.082], [0.088, 0.012, 0.22, 0.082], [0.002, -0.012, 0.244, 0.086], [-0.054, -0.07, 0.232, 0.074], [0.058, -0.068, 0.23, 0.074], [0.002, -0.128, 0.236, 0.064], [0.016, -0.186, 0.232, 0.042]];
/** Wie es herunterrutscht, in Sekunden: das erste Auge, das zweite, und wann er den Zettel findet. LEISE: Es gibt nichts zu erschrecken */
const AUF = [0.46, 0.7, 1.04], LEISE = [0.3, 0.4, 9];
/** Die grossen Augen: weisse Kugeln, davor eine Pupille, die weit zur Seite geht und vor Schreck klein wird */
const einAuge = () => { const g = new Group(), teil = (fn) => { const o = bauen(fn, false); o.geometry.userData.geteilt = true; return o; }; g.add(teil((k) => { k.mit(stoff(0xfffdf6)); k.mass(0.057, 0.071, 0.028); k.kugel(1, 2, 0); }), teil((k) => { k.mit(stoff(0x1c1514)).in(() => { k.mass(0.033, 0.042, 0.013); k.kugel(1, 2, 0); }); k.mit(stoff(0xffffff)).bei(0.012, 0.017, 0.01, () => { k.mass(0.0095, 0.0115, 0.006); k.kugel(1, 1, 0); }); })); return g; };

/** Schlauch und Düse. ich: in den eigenen Händen (die linke hält die Düse vor die Brust), sonst bei einer Figur. Der Ursprung ist das Ventil. MUND: dort kommt es heraus */
const MUND = { ich: new Vector3(-0.435, -0.2, -0.36), figur: new Vector3(-0.02, -0.03, 0.42) };
function rohr(ich) {
  const g = new Group(), o = bauen((k) => {
    const l = new CatmullRomCurve3((ich ? [[0, 0, 0], [-0.07, 0.055, 0.0], [-0.18, 0.02, 0.05], [-0.29, -0.14, 0.09], [-0.355, -0.29, 0.06], [-0.39, -0.33, -0.05]] : [[0, 0, 0], [-0.05, 0.05, 0.05], [-0.07, 0.04, 0.14], [-0.04, -0.01, 0.2], [-0.025, -0.03, 0.25]]).map((p) => new Vector3(...p))).getPoints(18).map((p) => p.toArray());
    k.mit(stoff(0x23211f)).rohr(l, ich ? 0.021 : 0.018, 8); const e = l.at(-1), m = ich ? MUND.ich : MUND.figur; k.bei(...e, () => { const x = m.x - e[0], y = m.y - e[1], z = m.z - e[2], n = Math.hypot(x, y, z); k.drehY(Math.atan2(x, z)); k.drehX(PI / 2 - Math.asin(y / n)); k.mit(stoff(0x2b2825)).dreh([[0.026, -0.02], [0.03, 0], [0.03, n * 0.42], [0.024, n * 0.46], [0.056, n * 0.94], [0.061, n]], 16, { boden: true }); k.mit(stoff(0xc4262c)).dreh([[0.034, n * 0.1], [0.034, n * 0.24]], 14, { boden: true, deckel: true }); k.mit(stoff(0x0f0e0d)).dreh([[0.053, n * 0.9], [0.0, n * 0.7]], 14); });
  }); o.geometry.userData.geteilt = true; g.add(o); return g;
}
/** Das Zifferblatt oben am eigenen Löscher: rot, wenn fast nichts mehr drin ist. Der Zeiger dreht sich (zeiger.rotation.z) */
function anzeige() {
  const g = new Group(), blatt = bauen((k) => {
    k.mit(stoff(0xd9a63a)).in(() => { k.drehX(PI / 2); k.zylinder(0.05, 0.046, 0.016, 20); }); k.mit(stoff(0xfffbef)).in(() => { k.schieb(0, 0, 0.0162); k.drehX(PI / 2); k.zylinder(0.04, 0.04, 0.001, 20); });
    for (let i = 0; i < 13; i++) { const w = -2.1 + (i / 12) * 4.2; k.mit(stoff(i < 4 ? 0xd2222a : i < 6 ? 0xf0b429 : 0x2f9a4c)); k.bei(Math.sin(w) * 0.031, Math.cos(w) * 0.031, 0.018, () => { k.drehZ(-w); k.kasten(-0.0068, -0.005, 0, 0.0068, 0.005, 0.001, 0); }); }
  }, false), zeiger = bauen((k) => { k.mit(stoff(0x201a16)).kasten(-0.003, -0.008, 0.0195, 0.003, 0.034, 0.022, 0); k.in(() => { k.schieb(0, 0, 0.0185); k.drehX(PI / 2); k.zylinder(0.007, 0.007, 0.004, 10); }); }, false);
  for (const o of [blatt, zeiger]) o.geometry.userData.geteilt = true; g.add(blatt, zeiger); g.zeiger = zeiger; return g;
}

export class Loescherbild {
  constructor(welt) { Object.assign(this, { w: welt, t: 0, l: new Map(), g: new Map(), zoom: 0, reicht: 0, hatte: false, spritzt: false, hat: false, zuletzt: -9, ab: -9, voll: 1, ort: [0.24, -0.16, -0.6], lief: false, spielt: 0 }); }
  /** Nach jedem Umzug. Gebaut wird nur einmal, hinter dem Vorhang: Mitten in der Schicht darf nichts davon entstehen */
  einrichten() { const w = this.w; if (this.F) return; this.F = new Flocken(300); this.B = new Netz(GLATT, 240); this.H = new Netz(GLATT, 20); w.szene.add(this.F, this.B); w.handSzene.add(this.H); this.rohre = { ich: rohr(true), figur: rohr(false) }; this.blatt = anzeige(); this.auge = einAuge(); }
  leeren() { this.l.clear(); for (const K of this.g.values()) this.weg(K); this.g.clear(); this.F?.still(); this.aus(); }
  /** Zurück im Titel: nichts davon bleibt hängen */
  aus() { this.still(false); this.lief = false; this.w.draht?.ton.sprueht(0); this.klasse(false, false); this.zoom = 0; }
  weg(K) { K.netz.removeFromParent(); K.netz.dispose(); for (const o of K.weiss) o.removeFromParent(); K.f.pupillen.visible = K.f.glanz.visible = true; this.schildWeg(K); }

  // ---------- Jedes Bild ----------
  schritt(dt, z, stand, ich) {
    const { F, B, H } = this; if (!F) return; this.t += dt; B.leeren(); H.leeren(); if (z && ich && !this.w.titel) this.bild(dt, z, stand, ich); else if (this.lief) this.aus(); F.schritt(dt); B.fertig(); H.fertig();
  }
  bild(dt, z, stand, ich) {
    const w = this.w, s = z.sp[ich.id], ton = w.draht.ton; let laut = 0; this.lief = true;
    for (const id in z.sp) {
      const x = z.sp[id]; if (!x.da || x.hand?.art !== 'loescher') continue; const an = (x.strahl ?? null) !== null || (id === ich.id && this.t - this.ab < datenVon(z.ort).LOESCHER.kurz && kannSpritzen(z, x) && tank(z) > 0), f = w.figuren.get(id); if (id === ich.id && w.ichSicht && !w.fremdSicht) this.eigener(dt, z, x, an); else if (f?.visible) this.fremder(dt, z, x, an, f, stand.orte.sp.get(id)?.neig || 0);
      if (an) laut = Math.max(laut, id === ich.id ? 1 : x.raum === w.raum ? 0.95 / (1 + 0.3 * Math.hypot(x.x - ich.x, x.z - ich.z)) : 0.16);
    }
    ton.sprueht(laut); this.teller(dt, z, ich); this.uhren(z); for (const [id, K] of this.g) if (!z.gaeste[id] || w.gaeste.get(id) !== K.f) { this.weg(K); this.g.delete(id); }
    // Der Balken am Knopf und der Zeiger am Löscher: weich, vom Server kommt es nur ein paar Mal in der Sekunde
    const hat = kannSpritzen(z, s), spritzt = hat && (s.strahl ?? null) !== null; this.voll += (tank(z) - this.voll) * Math.min(1, dt * 9); this.klasse(hat, spritzt); if (hat) { const n = this.voll.toFixed(2); if (n !== this.vollSig) { this.vollSig = n; for (const x of (this.balken ||= ['knoepfe', 't-eins'].map((x) => document.getElementById(x)))) { x.style.setProperty('--ls-tank', n); x.classList.toggle('ls-leer', this.voll < 0.22); } } } if (spritzt) w.wackel = Math.max(w.wackel, 0.16);
    const da = s?.hand?.art === 'loescher'; if (da && (!this.hatte || spritzt)) { this.spielt = this.t + 12; this.zuletzt = this.t; } if (da && !this.hatte && z.phase === 'abend' && regeln(z.ort).feilschen && !PLAN.HEISS.some((p) => z.gef[p]?.feuer > 0)) this.erklaeren(z); this.hatte = da;
  }
  /** Gerade erst genommen oder gerade noch gespritzt, und es ist noch etwas drin: Dann heisst E auch vor dem Haken «Schaum marsch!» (spritzKnopf) */
  eben(z) { return this.t - this.zuletzt < 2.5 && tank(z) > 0.05; }
  klasse(hat, spritzt) { const k = document.body.classList; if (hat !== this.hat) k.toggle('ls-hat', (this.hat = hat)); if (spritzt !== this.spritzt) k.toggle('ls-spritzt', (this.spritzt = spritzt)); }
  /** Der goldene Pfeil: Wer den Löscher eben erst genommen hat oder damit spielt, dem sagt niemand, er solle ihn zurückhängen. Und steht das erste Mal ein Blinder vor ihm, steht da, was jetzt geht */
  tipp(z, s, t, ich) {
    if (!kannSpritzen(z, s)) return t; const w = this.w, L = datenVon(z.ort).LOESCHER, g = Object.values(z.gaeste).find((g) => { const f = w.gaeste.get(g.id); return g.feil?.tastet && f?.visible && Math.hypot(f.position.x - ich.x, f.position.z - ich.z) < 1.9; });
    if (g && w.draht.ladenLassen('schaumGelernt', 0) < 3) return { ziel: g.schiene && !g.sitzt ? g.platz : g.tisch, a: 'klack', text: L.tipp }; return t?.a === 'zurueck' && this.t < this.spielt ? null : t;
  }
  /** Das erste Mal, danach nie wieder */
  erklaeren(z) { const { ui, ladenLassen, merken } = this.w.draht; if (ladenLassen('schaumGelernt', 0)) return; merken('schaumGelernt', 1); ui.ansageText(...datenVon(z.ort).LOESCHER.karte, 6, null, true); }

  // ---------- Der Strahl ----------
  /** Ein Ort in einem Raum, dort, wo man ihn von hier aus sieht: Durch die Durchreiche steht der andere Raum verschoben da. null: Man sieht ihn nicht */
  hier(raum, x, y, z, aus) { const D = PLAN.DURCH; aus.set(x, y, z); if (raum !== this.w.raum) { if (!D) return null; aus[D.a] += raum === 's' ? D.d : -D.d; } return aus; }
  /** Der Teller eines Gasts: auf dem Tablett, auf dem Brett vor ihm oder auf seinem Tisch */
  tellerVon(g) { const w = this.w, T = w.tabletts.get(g.id), k = w.feil.l.get(g.id); return T?.g.visible && T.t.visible ? T.t : k?.teller?.visible && g.feil ? k.bild : !g.schiene || g.sitzt ? w.tische[g.tisch] : null; }
  /** Wohin er geht: s.strahl sagt, was er trifft (siehe loescher.js). null: in die Luft, oder man sieht es von hier aus nicht */
  ziel(was, z, aus) {
    const w = this.w, id = was.slice(2), kopf = (f) => (f?.visible ? f.kopf.localToWorld(aus.set(0, 0.17, 0.12)) : null), T = (o) => (o && zuSehen(o, w.szene) ? o.getWorldPosition(aus).setY(aus.y + 0.05) : null); if (was === 'h') return w.hummer.visible ? aus.copy(w.hummer.position).setY(0.1) : null;
    if (was[0] === 'f') { const q = STATIONEN[id]; return q ? this.hier(q.raum, q.x, q.h + 0.14, q.z, aus) : null; } if (was[0] === 'g') return kopf(w.gaeste.get(id));
    if (was[0] === 'k') return id === w.draht.ich.id && w.ichSicht ? aus.copy(w.kamera.position).setY(aus.y - 0.06) : kopf(w.figuren.get(id));
    if (was[0] !== 't') return null; if (id[0] === 'g' && z.gaeste[id.slice(1)]) return T(this.tellerVon(z.gaeste[id.slice(1)])); if (id[0] === 'k' && z.sp[id.slice(1)]) { const f = w.figuren.get(id.slice(1)); return f?.visible ? f.hand.getWorldPosition(aus) : null; } const P = w.gef[id]; return T(P && (w.raum === 'k' ? P.teller : P.spiegel));
  }
  /** von: die Düse, nach: wo es ankommt. trifft: auf jemanden oder etwas, sonst fällt es dort zu Boden */
  strahl(id, von, nach, trifft, dt) {
    if (dt <= 0) return; const F = this.F, T = this.w.teilchen, weit = Math.max(0.2, von.distanceTo(nach)), flug = weit / 8.2, breit = 0.025 + weit * 0.05; c.copy(nach).sub(von).divideScalar(weit); q.setFromUnitVectors(VORN, c); const boden = trifft && nach.y > 0.5 ? nach.y - 0.32 : 0.02;
    for (let i = T.rate('ls' + id, 116, dt); i > 0; i--) { const fein = Math.random() < 0.24, w = Math.random() * 6.283, r = Math.sqrt(Math.random()) * breit * (fein ? 2 : 1); d.set(nach.x + Math.cos(w) * r, nach.y + Math.sin(w) * r * 0.9, nach.z + Math.sin(w * 1.7) * r); F.los(von, d, flug * Z(0.94, 1.08), fein ? Z(0.012, 0.03) : Z(0.055, 0.092) * (0.72 + weit * 0.2), trifft, boden, Math.random() * dt, q); }
  }
  /** Im Freien: So weit er reicht, höchstens bis an die Wand, und nie in den Boden */
  insFreie(raum, x, z) { const R = RAUM[raum]; b.x = eng(b.x, Math.min(x, R.x0 + 0.1), Math.max(x, R.x1 - 0.1)); b.z = eng(b.z, Math.min(z, R.z0 + 0.1), Math.max(z, R.z1 - 0.1)); b.y = Math.max(0.03, b.y); return b; }
  /** Ein Koch, den man sieht: Er hält die Düse nach vorn, solange er spritzt */
  fremder(dt, z, s, an, f, neig) {
    const g = f.hand.children[0]; if (!g) return; let N = g.userData.rohr; if (!N) { if (!an) return; N = g.userData.rohr = this.rohre.figur.clone(); N.position.set(0, 0.21, 0); N.auf = 0; g.add(N); } N.auf += ((an ? 1 : 0) - N.auf) * Math.min(1, dt * 15); N.visible = N.auf > 0.04; N.rotation.x = (1 - N.auf) * 1.3; if (!an) return;
    f.updateMatrixWorld(true); N.localToWorld(a.copy(MUND.figur)); const T = this.ziel(s.strahl || '', z, b); if (!T) { const k = Math.cos(neig) * 2.1; b.set(a.x + Math.sin(f.w) * k, a.y + Math.sin(neig) * 2.1 - 0.25, a.z + Math.cos(f.w) * k); this.insFreie(s.raum === this.w.raum ? s.raum : this.w.raum, a.x, a.z); } else if (this.w.ichSicht && s.strahl === 'k:' + this.w.draht.ich.id) b.lerp(a, Math.min(0.5, 0.45 / b.distanceTo(a)));      // Einem selbst klatscht es vor die Augen und nicht hinein
    this.strahl(s.id, a, b, !!T, dt);
  }
  /** Ich-Sicht, der eigene: Er steht auf der kleinen Bühne der Hände. Die linke Hand hält die Düse, und es geht dorthin, wo das Fadenkreuz hinzeigt */
  eigener(dt, z, s, an) {
    const w = this.w, g = w.handHalter.children[0]; if (!w.handAn || g?.userData.art !== 'loescher') return; const r = (this.reicht += ((an ? 1 : 0) - this.reicht) * Math.min(1, dt * 16)), O = this.ort, schmal = w.haende?.scale.x ?? 1, wild = an ? 0.0035 : 0;
    if (!g.userData.rohr) { const N = (g.userData.rohr = this.rohre.ich.clone()); N.position.set(0, 0.21, 0); g.add(N); const A = (g.userData.blatt = this.blatt.clone()); A.zeiger = A.children[1]; A.position.set(-0.004, 0.235, 0.062); A.rotation.set(-0.5, -0.18, 0); g.add(A); } const N = g.userData.rohr, A = g.userData.blatt;
    O[0] = 0.24 + r * 0.03 + Math.sin(this.t * 71) * wild; O[1] = -0.16 - r * 0.035 + Math.sin(this.t * 83) * wild; O[2] = -0.6 + r * 0.02 + Math.sin(this.t * 97) * wild; g.userData.ort = O; N.visible = r > 0.04; N.rotation.x = (1 - r) * 1.2; N.scale.set(schmal, 1, 1); A.zeiger.rotation.z = 2.1 - this.voll * 4.2 + (an ? Math.sin(this.t * 40) * 0.05 : 0);
    if (!an) return; w.handHalter.updateMatrixWorld(true); N.localToWorld(a.copy(MUND.ich)); this.ausHandbild(a, 0.5); const K = w.kamera, T = this.ziel(s.strahl || '', z, b); K.getWorldDirection(d); if (T) { const weit = c.copy(b).sub(K.position).dot(d); c.copy(K.position).addScaledVector(d, Math.max(0.5, weit)); b.lerp(c, 0.3); } else { const weit = Math.min(2.6, d.y < -0.05 ? (K.position.y - 0.03) / -d.y : 9); b.copy(K.position).addScaledVector(d, weit); this.insFreie(w.raum, K.position.x, K.position.z); }
    this.strahl(s.id, a, b, !!T, dt);
  }
  /** Von der kleinen Bühne der Hände in den Raum: derselbe Punkt auf dem Bildschirm, so viele Meter vor den Augen */
  ausHandbild(p, tief) { const k = this.w.kamera, m = (tief / -p.z) * Math.tan((k.fov * PI) / 360) / Math.tan((26 * PI) / 180); k.updateMatrixWorld(); p.set(p.x * m, p.y * m, -tief).applyMatrix4(k.matrixWorld); return p; }
  /** Welche Haltung die eigenen Hände haben (haende.js) */
  griff(art) { return art === 'loescher' && this.reicht > 0.25 ? 'loescherAn' : art; }
  /** Die Taste geht hinunter: Es kommt sofort etwas heraus, die Antwort der Küche trifft einen Augenblick später ein. Und von oben zielt niemand genau: Wer vor einem Gast steht, dreht sich zu ihm (oder zu seinem Teller, wenn der an der Reihe ist), ausser er hat schon jemanden vor der Düse. ziel: wovor er steht */
  drueckt(z, ich, ziel) {
    this.ab = this.t; const w = this.w, st = STATIONEN[ziel?.id], p = st && (st.art === 'tisch' ? z.tische[ziel.id] : z.gef[st.pass || ziel.id]), g = p && z.gaeste[p.gast]; if (w.ichSicht || !g || !regeln(z.ort).feilschen) return; const teller = g.feil ? g.blind > z.t || g.geschaeumt : !!p.teller, o = teller ? this.hier(st.raum, st.x, 0, st.z, a) : this.hier(g.raum, g.x, 0, g.z, a); if (!o || Math.hypot(o.x - ich.x, o.z - ich.z) > 2.5) return;
    const hin = Math.atan2(o.x - ich.x, o.z - ich.z); for (const l of [w.figuren, w.gaeste]) for (const [id, f] of l) { const x = f.position.x - ich.x, y = f.position.z - ich.z, v = Math.atan2(x, y) - ich.w; if (id !== ich.id && f.visible && Math.hypot(x, y) < 2.4 && Math.abs(Math.atan2(Math.sin(v), Math.cos(v))) < 0.32 && !(teller && id === g.id)) return; } ich.w = hin;
  }
  /** Rückstoss, und wen ein anderer trifft, den schiebt es weg. Beides rechnet der Browser dessen, den es bewegt (haupt.js), und nie durch Möbel. Von einem Gast, mit dem man feilscht, trägt es einen nicht aus der Reichweite: Gleich will man «Teurer!» sagen */
  schieben(dt, stand, ich) {
    const z = stand.z, s = stand.selbst; if (!s || s.mini || ich.fremd || dt <= 0 || !z?.sp) return; const L = datenVon(z.ort).LOESCHER; let x = 0, y = 0; this.druck = (s.strahl ?? null) !== null ? Math.min(1, (this.druck || 0) + dt / 1.5) : 0; let r = L.rueck * this.druck; const g = r && z.gaeste[s.strahl.slice(2)]; if (g?.feil) { const weit = Math.min(...Object.keys(STATIONEN).filter((id) => feilGast(z, id) === g).map((id) => abstand(z, ich, id))); if (weit < REICHWEITE) r *= eng((REICHWEITE - 0.08 - weit) / 0.3); } x -= Math.sin(ich.w) * r; y -= Math.cos(ich.w) * r;
    for (const id in z.sp) if (id !== s.id && z.sp[id].strahl === 'k:' + s.id) { const f = this.w.figuren.get(id); if (!f?.visible) continue; const dx = ich.x - f.position.x, dz = ich.z - f.position.z, n = Math.hypot(dx, dz) || 1; x += (dx / n) * L.schub; y += (dz / n) * L.schub; } if (!x && !y) return; ich.x += x * dt; ich.z += y * dt; freihalten(ich.raum, ich);
  }

  // ---------- Schaum auf dem Teller ----------
  /** Auf jedem Teller, der welchen hat, genau die Kugeln, mit denen auch der Blick des Gasts rechnet (sicht.js) */
  teller(dt, z, ich) {
    const w = this.w; let n = 0; const auf = (key, t, o, M = this.B) => { const soll = t?.schaum || 0; let k = this.l.get(key); if (!k) { if (!soll) return; this.l.set(key, (k = { s: soll > 0.15 ? soll : 0 })); } k.nr = this.nr; const mehr = soll > k.s + 0.004; k.s += (soll - k.s) * Math.min(1, dt * 8); if (!soll && k.s < 0.01) { this.l.delete(key); return; } if (o && k.s > 0.004) { n++; this.berg(M, o, k.s, mehr); } }, da = (o) => (o && zuSehen(o, w.szene) ? o : null); this.nr = (this.nr || 0) + 1;
    for (const id of PLAN.PASS) { const g = w.gef[id]; if (g?.teller) auf('p' + id, z.gef[id]?.teller, da(w.raum === 'k' ? g.teller : g.spiegel)); }
    for (const id in z.sp) { const s = z.sp[id]; if (s.hand?.art !== 'teller' && !this.l.has('k' + id)) continue; const eigen = id === ich.id && w.ichSicht && !w.fremdSicht, t = s.hand?.art === 'teller' ? s.hand : null, o = eigen ? w.handHalter.children[0]?.children[0] : w.figuren.get(id)?.hand.children[0]?.children[0]; auf('k' + id, t, o?.haufen && (eigen ? w.handAn : da(o)) ? o : null, eigen ? this.H : this.B); }
    for (const id in z.gaeste) { const g = z.gaeste[id]; if (g.teller?.schaum || this.l.has('g' + id)) auf('g' + id, g.teller, da(this.tellerVon(g))); } if (this.l.size) for (const [k, x] of this.l) if (x.nr !== this.nr) this.l.delete(k);
  }
  berg(M, T, s, wabbelt) { T.updateWorldMatrix(true, false); const K = schaumKugeln(s); for (let i = 0; i < KUGELN.length; i++) { const r = K[i * 4 + 3]; if (r < 0.004) continue; hilf.position.set(K[i * 4], K[i * 4 + 1] + T.hoch, K[i * 4 + 2]); hilf.rotation.set(i * 1.3, i * 2.1, 0); hilf.scale.setScalar(r * (wabbelt ? 1 + Math.sin(this.t * 31 + i * 2) * 0.03 : 1)); hilf.updateMatrix(); hilf.matrix.premultiply(T.matrixWorld); M.setze(); } }

  // ---------- Der Gast ----------
  kopf(g, f) { let K = this.g.get(g.id); if (K && K.f !== f) { this.weg(K); K = null; } if (!K) { K = { f, netz: new Netz(FORM, MASKE.length + BART.length), weiss: [-1, 1].map((s) => { const o = this.auge.clone(); o.position.set(s * 0.094, 0.002, 0.212); o.visible = false; f.augen.add(o); return o; }), ab: -9, rut: null, zeiten: LEISE, n: 0, takt: 9, tast: 0, wehrt: 0, nickt: 0, bis: -9, blind: false, q: quer(g.id) }; f.kopf.add(K.netz); this.g.set(g.id, K); } return K; }
  /** Wie weit er ist: 'blind' (die Maske sitzt), 'rutscht' (sie geht herunter), 'liest' (er hat den Zettel gefunden) oder null */
  lage(K) { if (K.blind) return 'blind'; if (K.rut === null) return null; const u = this.t - K.rut; return u < K.zeiten[1] ? 'rutscht' : u < K.dauer ? (u < K.zeiten[2] ? 'schaut' : 'liest') : null; }
  /** Was die Figur dabei tut (figuren.js: schritt) */
  haltung(g) {
    const K = this.g.get(g.id), f = g.feil; if (!K || f?.faellt || f?.liegt || f?.auf || g.liegt > 0 || g.traeger || g.fliegt) return null; const t = this.t, L = this.lage(K), nick = K.nickt > 0 ? Math.sin((0.55 - K.nickt) * 23) * 0.22 : 0; K.nickt = Math.max(0, K.nickt - (this.dt || 0));
    if (g.wehrt > this.w.feil.t) return { zu: true, schaut: false, isst: false, sauer: false, freut: false, staunt: true, nick: 0.24, blick: K.q % 2 ? 0.5 : -0.5 };
    if (L === 'blind') return { zu: true, schaut: false, sauer: false, freut: false, ansteht: false, zittert: false, nick: -0.13 + nick, blick: Math.sin(t * 1.35 + K.q) * 0.46 };      // Er lauscht, wo es wohl herkommt
    if (L === 'rutscht') return { zu: t - K.rut < K.zeiten[0], schaut: false, sauer: false, freut: false, staunt: false, zittert: false, nick: -0.06, blick: 0.001 };
    if (L === 'schaut') return { zu: K.n > 0 && t - K.rut > K.zeiten[1] + 0.13 && t - K.rut < K.zeiten[1] + 0.21, schaut: false, sauer: false, staunt: false, zittert: false, nick: -0.03 };      // Er schaut einen an. Noch weiss er von nichts
    if (L === 'liest') { const ziel = this.zettel(g, K); return { schaut: false, sauer: false, staunt: false, redet: false, zittert: false, freut: false, nick: K.hinauf ? -0.15 : 0.02, ziel, kopfMit: false, blick: t - K.rut > K.zeiten[2] + 0.26 ? this.wende(K.f, ziel) : 0.001 }; }
    if (t < K.bis) { const ziel = this.zettel(g, K); return { schaut: false, sauer: false, ziel, kopfMit: false, blick: this.wende(K.f, ziel) }; } return null;
  }
  /** Wie er zu einer Kamera steht. zu: 1, er schaut hinein, -1, man sieht seinen Rücken. rechts: 1, er schaut nach rechts aus dem Bild */
  stehtZu(f, k) { const m = k.matrixWorld.elements, vx = Math.sin(f.w), vz = Math.cos(f.w), n = Math.hypot(m[8], m[10]) || 1; return { m, n, zu: (vx * m[8] + vz * m[10]) / n, rechts: vx * m[0] + vz * m[2] }; }
  /** Wo sein Preiszettel hängt, als Ort im Raum: neben dem Gesicht, auf der Seite, auf der man ihn sieht. Dorthin gehen die Augen. Steht er seitlich da, dreht er den Kopf ein wenig zu einem her */
  zettel(g, K) {
    const w = this.w, E = w.eckbild, eck = E?.an?.g === g.id && !E.an.koch, { m, n, zu, rechts } = this.stehtZu(K.f, eck ? E.kamera : w.kamera), seitlich = Math.abs(zu) < 0.62, q = w.feil.l.get(g.id), s = eck ? this.eckSeite(rechts) : q?.seite === 'l' ? -1 : 1; K.hinauf = !eck && !!q?.e && !q.seite; const A = K.hinauf ? 0 : (seitlich ? 0.5 : 0.75) * s, B = (K.hinauf ? 0.6 : seitlich ? 0.55 : 0.35) / n;
    K.f.kopf.getWorldPosition(a); (K.wo ||= [0, 0, 0])[0] = a.x + m[0] * A + m[8] * B; K.wo[1] = a.y + (K.hinauf ? 0.8 : 0.1); K.wo[2] = a.z + m[2] * A + m[10] * B; return K.wo;      // hinauf: Am Handy hochkant hängt er über dem Kopf
  }
  /** So weit dreht er den Kopf mit */
  wende(f, ziel) { const x = ziel[0] - f.position.x, z = ziel[2] - f.position.z, s = Math.sin(f.w), c = Math.cos(f.w); return eng(Math.atan2(x * c - z * s, x * s + z * c) * 0.36, -0.36, 0.36) || 0.001; }
  eckSeite(rechts) { return rechts < -0.12 ? -1 : 1; }
  /** Nach dem Bild der Figur: der Schaum im Gesicht, die Augen, die Hände. dt ist 0, solange alle den Atem anhalten */
  nach(g, f, dt, z) {
    const w = this.w, t = w.feil.t; let K = this.g.get(g.id); const blind = g.blind > t && g.blind !== K?.vorbei, bart = g.bart > t, wehrt = g.wehrt > t; this.dt = dt; if (!K && !blind && !bart && !wehrt) return; const neu = !K || K.f !== f; K = this.kopf(g, f);
    if (neu && bart && !blind && g.bart < t + datenVon(z.ort).LOESCHER.bart - 1) K.ab = -9; else if (bart && !(K.bart > g.bart - 0.5)) K.ab = this.t; if (bart) K.bart = g.bart;      // wer erst jetzt dazukommt, sieht ihn schon damit
    if (blind && !K.blind) { K.blind = true; K.rut = null; } else if (!blind && K.blind) { K.blind = false; if (K.rut === null) this.rutscht(K, 0, 0.9); }
    { const k = w.feil.l.get(g.id), an = !!(k?.z && g.feil?.tastet && g.feil.blinde > 0); if (k?.z && k.ungelesen !== an) { k.ungelesen = an; k.z.dataset.ls = datenVon(z.ort).LOESCHER.ungelesen; k.z.classList.toggle('ls-blind', an); k.breit = 0; } }
    this.gesicht(g, K, t); this.augen(K); this.haende(g, f, K, dt, blind, wehrt, z); if (!bart && !K.blind && K.rut === null && !wehrt && K.tast < 0.02 && this.t > K.bis) { this.loslassen(f, K); this.weg(K); this.g.delete(g.id); }
  }
  rutscht(K, n, dauer) { Object.assign(K, { rut: this.t, n, dauer, zeiten: n ? AUF : LEISE, takt: 0, bis: this.t + dauer + (n ? 0.9 : 0.25) }); }
  gesicht(g, K, t) {
    const M = K.netz, seit = this.t - K.ab, u = K.rut === null ? -1 : this.t - K.rut, A = K.zeiten, voll = g.bart > t ? eng((g.bart - t) / 9) ** 0.6 : 0; M.leeren();
    if (K.blind || (u >= 0 && u < A[1] + 0.8)) for (let i = 0; i < MASKE.length; i++) {
      const [x, y, zz, r] = MASKE[i], p = plopp((seit - (i % 5) * 0.035) / 0.24), los = i < 2 ? A[K.q % 2 ? i : 1 - i] - 0.16 : 0.14 + ((i * 5) % 7) * 0.05 + (i > 5 ? 0 : 0.2), s = u < 0 ? 0 : eng((u - los) / (i < 2 ? 0.3 : 0.62)); if (s >= 1) { if (!((K.weg >> i) & 1)) { K.weg |= 1 << i; this.tropfen(K.f, x * 0.5, r); } continue; } if (s === 0) K.weg &= ~(1 << i);
      // Zuerst sackt alles ein wenig durch, dann läuft es über die Wangen in den Bart und tropft vom Kinn
      const sackt = (K.blind ? 0.012 * weich(1, 6, seit) : 0.012) + (u > 0 ? 0.02 * weich(0, 0.4, u) : 0), h = y - sackt - 0.36 * s * s, innen = Math.max(0.06, 1 - (x / 0.29) ** 2 - ((Math.max(h, -0.02) - 0.16) / 0.26) ** 2); M.dazu(x * (1 - 0.25 * s), h, s > 0 ? Math.max(zz * (1 - s) + s * 0.27 * Math.sqrt(innen), 0.27 * Math.sqrt(innen) - 0.02) : zz, r * p * (1 - 0.45 * s), i + 1);
    } else K.weg = 0;
    if (voll > 0) for (let i = 0; i < BART.length; i++) { const [x, y, zz, r] = BART[i], p = plopp((seit - 0.06 - (i % 6) * 0.03) / 0.26), dick = u >= 0 && u < 3 ? 1 + 0.12 * weich(0.2, 0.9, u) : 1; M.dazu(x, y - 0.02 * (1 - voll), zz, r * p * voll * dick, i + 20); } M.fertig(); if (u >= A[1] + 0.8 && u > K.dauer) K.rut = null;
  }
  tropfen(f, x, r) { if (!f.visible) return; f.kopf.localToWorld(a.set(x, -0.08, 0.26)); this.F.faellt(a, Z(-0.1, 0.1), 0, Z(-0.1, 0.1), r * 0.55, Math.max(0.02, a.y - 0.42), 0.6); }
  /** Zuerst das eine Auge, dann das andere, und beide zu gross. Hat er den Zettel gefunden, werden die Pupillen klein. Danach ist alles wieder wie vorher */
  augen(K) {
    const f = K.f, u = K.rut === null ? 99 : this.t - K.rut, an = K.rut !== null || this.t < K.bis, A = K.zeiten, klein = K.n && an ? 1 - 0.48 * weich(A[2] + 0.12, A[2] + 0.26, u) : 1; let da = false;
    for (let i = 0; i < 2; i++) { const o = K.weiss[i], s = !an ? 0 : plopp((u - A[K.q % 2 ? i : 1 - i]) / 0.2) * (K.n ? 1 : 0.86) * weich(K.bis, K.bis - 0.15, this.t), P = o.children[1]; o.visible = s > 0.05; if (!o.visible) continue; da = true; o.scale.setScalar(s); P.position.set(f.aug[0] * 0.026, f.aug[1] * 0.02, 0.026 - Math.abs(f.aug[0]) * 0.004); P.scale.setScalar(klein); if (K.n) { const B = f.brauen[i], y = 0.309 + 0.028 * Math.min(1, s) + 0.022 * weich(A[2], A[2] + 0.1, u) * (u < 90 ? 1 : 0); B.position.y = y; B.position.z = 0.256 * Math.sqrt(1 - (0.09 / 0.27) ** 2 - ((y - 0.16) / 0.25) ** 2); } }
    f.pupillen.visible = f.glanz.visible = !da; if (da && u < 90) f.blinzel = 1.5;      // kein Lidschlag im falschen Augenblick
  }
  /** Blind tastet er neben den Teller, und wo keiner ist, in die Luft. Beim zweiten Mal hält er sich die Hände vors Gesicht */
  haende(g, f, K, dt, blind, wehrt, z) {
    const F = g.feil, frei = !(F?.faellt || F?.liegt || F?.auf) && !(g.liegt > 0) && !g.traeger && !g.fliegt && !f.mitTablett, still = K.rut !== null && F?.sieht, soll = frei && (wehrt || (blind && g.zustand !== 'isst') || still) ? 1 : 0; K.tast += (soll - K.tast) * Math.min(1, dt * (soll ? 9 : 7)); if (!frei) K.tast = 0; if (K.tast < 0.02) { if (K.arme) this.loslassen(f, K); return; } if (!still) K.uhr = (K.uhr || 0) + dt; const t = (K.uhr || 0) + K.q, w = this.w, T = !wehrt && F ? this.tellerVon(g) : null; K.arme = true; f.updateMatrixWorld(true); const lang = armLang(f), steht = g.schiene && !g.sitzt;      // an der Durchreiche: über den Rahmen hinweg
    if (T) T.getWorldPosition(b); for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, arm = f.arme[i]; if (wehrt) a.set(s * -0.03 + Math.sin(t * 31 + i) * 0.006, 0.66 - i * 0.05, 0.46 + i * 0.03); else if (T) { const vx = Math.sin(f.w), vz = Math.cos(f.w), zur = s * (0.36 + 0.09 * Math.sin(t * 2.3 + i * 2.2)), vor = -0.03 + 0.12 * Math.sin(t * 1.9 + i * 1.4), hoch = 0.03 + Math.max(0, Math.sin(t * 7.4 + i * PI)) * 0.075; a.set(b.x + vz * zur + vx * vor, b.y + hoch, b.z - vx * zur + vz * vor); f.rumpf.worldToLocal(a); }
      else a.set(s * (steht ? 0.34 : 0.22) + s * 0.12 * Math.sin(t * 2.1 + i * 2.4), (steht ? 0.6 : 0.32) + 0.13 * Math.sin(t * 2.7 + i * 1.3), 0.52 + 0.05 * Math.sin(t * 3.3 + i * 2)); a.sub(arm.position); const n = a.length(); q.setFromUnitVectors(UNTEN, a.multiplyScalar(1 / n)); arm.quaternion.slerp(q, K.tast); arm.scale.y += (Math.max(1, n / lang) - arm.scale.y) * K.tast;
    }
  }
  loslassen(f, K) { if (!K.arme) return; K.arme = false; for (const x of f.arme) { x.scale.y = 1; eu.setFromQuaternion(x.quaternion); x.rotation.set(eu.x, 0, 0); } }

  // ---------- Der Augenblick ----------
  /** Was dabei der Reihe nach geschieht, bei jedem gleich: plopp, plopp, dann findet er den Zettel, und es wird still. Es läuft auch, wenn man ihn gar nicht sieht: Dann hört man es */
  uhren(z) {
    const w = this.w, D = w.draht; for (const [id, K] of this.g) {
      if (K.rut === null || K.takt > 3) continue; const u = this.t - K.rut, g = z.gaeste[id], nah = K.f.visible ? 1 : 0.5; if (K.takt < 2 && u >= K.zeiten[K.takt]) { D.ton.klang('plopp', nah * (K.n ? 1 : 0.5), null, K.takt); K.takt++; } if (K.takt !== 2 && K.takt !== 3) continue; if (!K.n || !g?.feil?.sieht) { if (!K.n) K.takt = 9; continue; }
      if (K.takt === 2 && u >= K.zeiten[2]) { K.takt = 3; if (D.ton.c) for (const r of ['k', 's']) D.ton.hin(D.ton.kanal[r].musik.gain, 0, 0.012); w.feil.musikIn((K.dauer - u) * 1000 + 650); D.ton.klang('blickt', nah); const k = w.feil.l.get(id), E = w.eckbild; if (k?.z && k.ort) this.vorhalten(K, k); if (E.an?.g === id) { const e = (K.eck = document.createElement('div')); e.className = 'ls-eck' + (this.eckSeite(this.stehtZu(K.f, E.kamera).rechts) < 0 ? ' ls-links' : ''); e.textContent = franken(g.feil.preis); e.dataset.st = w.feil.farbe(z, g); E.kasten.append(e); } }
      if (K.takt === 3 && u >= K.zeiten[2] + 0.4) { K.takt = 4; D.ton.klang('schluckt', nah); }
    }
  }
  /** Der Zettel springt hervor, so gross, wie daneben Platz ist, und immer vom Gesicht weg. Hängt er über dem Kopf (Handy, hoch), wächst er nach oben */
  vorhalten(K, k) {
    const Z = (K.schild = k.z), B = k.breit * k.nah, x = k.ort.x, l = k.seite === 'l', frei = l ? x + B - 24 : k.seite ? innerWidth - 18 - x : 2 * Math.min(x + B / 2, innerWidth - x - B / 2) - 16; Z.style.transformOrigin = l ? '100% 50%' : k.seite ? '0 50%' : '50% 90%';
    Z.style.setProperty('--ls-gross', eng(frei / B, 1.1, 1.5).toFixed(2)); Z.style.setProperty('--ls-weg', l ? '-16px' : k.seite ? '10px' : '0px'); Z.classList.add('ls-liest');
  }
  schildWeg(K) { K.schild?.classList.remove('ls-liest'); K.schild = null; if (K.umgehaengt) K.umgehaengt.seite = null; K.umgehaengt = null; K.eck?.remove(); K.eck = null; }
  /** Die Kamera rückt heran, sobald das erste Auge aufgeht: In der Ich-Sicht ein wenig, von oben so weit, dass man ihm ins Gesicht sieht. Nur bei dem, vor dem man steht */
  blick(k, dt) {
    const w = this.w, i = w.draht?.ich; if (!i || w.mini || w.fremd || w.titel) { this.zoom = 0; this.still(false); return; } let da = null; for (const K of this.g.values()) if (K.rut !== null && K.n && this.t > K.rut + 0.2 && this.t < K.rut + K.dauer + 0.45 && K.f.visible && Math.hypot(K.f.position.x - i.x, K.f.position.z - i.z) < 2.6 && !w.eckbild.an) da = K.f; this.zoom += ((da ? 1 : 0) - this.zoom) * Math.min(1, dt * (da ? 5.5 : 7)); this.still(!!da); if (da) this.auf = da; if (this.zoom < 0.004 || !this.auf?.parent) return;
    const u = this.zoom; this.auf.kopf.getWorldPosition(a); a.y += 0.12; if (w.ichSicht) { k.fov *= 1 - 0.2 * u; k.nach.lerp(a, 0.35 * u); } else { k.fov *= 1 - 0.42 * u; k.nach.lerp(a, 0.86 * u); k.von.lerp(a, 0.28 * u); }
  }
  /** So lange steht nichts vor seinem Gesicht: kein Name, kein Knopf, kein Hinweis */
  still(an) { if (an !== !!this.ruhig) document.body.classList.toggle('ls-still', (this.ruhig = an)); }

  // ---------- Worte ----------
  /** Wo «Schaum marsch!» steht: in der Ich-Sicht unter dem Fadenkreuz, von oben unter den Füssen. Am Handy steht es schon auf dem grossen Knopf */
  knopf() { const w = this.w, i = w.draht.ich; if (w.draht.ui.touch) return { x: 0, y: 0, weg: true }; if (w.ichSicht) return { x: w.b / 2, y: w.h * 0.893 }; const p = w.schirm(i.x, 0, i.z); return p && { x: eng(p.x, 165, w.b - 165), y: Math.min(p.y + 44, w.h - 60) }; }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const w = this.w, D = w.draht, z = stand.z; if (!D || !z?.sp) return; const { ton, ui, ich } = D, T = w.teilchen, f = m.g !== undefined ? w.gaeste.get(m.g) : null, K = m.g !== undefined ? this.g.get(m.g) : null, mich = m.wer === ich.id;
    switch (m.e) {
      case 'leerspritz': ton.klang('pfff', mich ? 1 : 0.5, z.sp[m.wer]?.raum !== w.raum ? z.sp[m.wer]?.raum : null); if (mich) ui.ruf(m.text, 'ls-pfff'); else ui.blase('s:' + m.wer, m.text, 1.6); break;
      case 'schaumweg': { const g = z.gaeste[m.g]; if (!f || !g) break; if (m.n && f.visible) ui.pointe(m.dauer + 1); const k = this.kopf(g, f); k.blind = false; k.vorbei = g.blind; this.rutscht(k, m.n, m.dauer); ton.klang('glitscht', f.visible ? 1 : 0.4); if (m.n) { const { zu, rechts } = this.stehtZu(f, w.kamera), q = w.feil.l.get(m.g); if (q && Math.abs(zu) < 0.62) { q.seite = rechts < 0 ? 'l' : 'r'; k.umgehaengt = q; } const immer = zu < -0.3 || Math.hypot(f.position.x - ich.x, f.position.z - ich.z) > 2.6; if (immer || !w.eckbild.imBild(m.g)) w.eckbild.zeigen(m.g, stand, datenVon(z.ort).LOESCHER.ecke[0].replace('{name}', g.name), m.dauer + 2.2, -17, false, { immer, vor: 1.3, quer: 0.62, hoch: 1.2, mitte: 0.98, platz: 0.19 }); } break; }      // Wer davorsteht und sein Gesicht im Bild hat, braucht kein kleines: Dem rückt die Kamera heran (blick)
      case 'schaumpreis': if (K) { this.schildWeg(K); K.bis = this.t + 0.8; } if (w.eckbild.an?.g === m.g) w.eckbild.schrift.textContent = datenVon(z.ort).LOESCHER.ecke[1].replace('{name}', z.gaeste[m.g]?.name); ton.klang('puh', 0.8); if (f?.visible) { f.kopf.localToWorld(a.set(0, 0.36, 0.1)); T.spritzer(a.x, a.y, a.z, 0xbfe6ff, 7, 0.8); } break;
      case 'stille': if (m.schaum && K) { this.schildWeg(K); K.bis = this.t + 9; K.rut = null; } break;
      case 'umgefallen': case 'geht': if (K) K.bis = this.t; break;
      case 'klack': if (m.blind && K) { K.nickt = 0.55; const n = D.ladenLassen('schaumGelernt', 0); if (n < 3 && !K.gelernt && z.sp[ich.id]?.hand?.art === 'loescher') { K.gelernt = true; D.merken('schaumGelernt', n + 1); } } break;
      case 'streich': if (m.art !== 'schaum') break; if (f?.visible) ui.pointe(2.4); if (m.wen && w.figuren.get(m.wen)) w.figuren.get(m.wen).staunBis = w.zeit + 1.2; if (m.g !== undefined && mich && ui.touch) ui.erklaert(); break;      // Am Handy läge die Karte genau auf dem Zettel
      case 'wehrt': ton.klang('klatsch', 0.6); if (f?.visible) { f.kopf.localToWorld(a.set(0, 0.14, 0.42)); for (let i = 0; i < 16; i++) this.F.faellt(a, Z(-1.4, 1.4), Z(0.2, 1.8), Z(-1.4, 1.4), Z(0.02, 0.055), 0.02, Z(0.3, 0.6)); } break;
      case 'zischt': ton.klang('pff', 0.8); break;
      case 'krebsSchaum': ton.klang('pff', 0.5); { const g = m.g !== undefined && z.gaeste[m.g], o = g ? this.tellerVon(g) : m.wo ? w.gef[m.wo.slice(4)]?.[w.raum === 'k' ? 'teller' : 'spiegel'] : w.hummer.visible && m.raum === w.raum ? w.hummer : null; if (o && zuSehen(o, w.szene)) { o.getWorldPosition(a); a.y += 0.1; for (let i = 0; i < 12; i++) this.F.faellt(a, Z(-1.3, 1.3), Z(0.8, 2), Z(-1.3, 1.3), Z(0.012, 0.03), 0.02, Z(0.3, 0.5)); } } break;
      case 'vorschein': ton.klang('huch', 0.7); if (f) f.hopsBis = w.zeit + 0.14; break;
    }
  }
}
/** Ein Schaumberg fürs Album der Zeitung (bildchen.js) */
export function fotoSchaum(t, s) { const M = new Netz(GLATT, KUGELN.length), K = schaumKugeln(s); for (let i = 0; i < KUGELN.length; i++) M.dazu(K[i * 4], K[i * 4 + 1] + t.hoch, K[i * 4 + 2], K[i * 4 + 3], i); M.fertig(); t.add(M); }
