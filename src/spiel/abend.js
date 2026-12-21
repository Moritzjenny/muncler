// Was heute anders ist (MOTTOS in daten.js), soweit es die eigene Figur, das Bild und den Ton betrifft:
// Schweben, Rutschen, Zittern, Gummiband, Nachtzug und Kerzenlicht. Die Regeln dazu stehen in kueche.js.
import { InstancedMesh, CylinderGeometry, MeshLambertMaterial, Object3D, Vector3 } from 'three';
import { MOND, ESPRESSO, BAND, TEMPO, KAFFEE } from '../gemeinsam/daten.js';
import { vorTuer, RAUM } from '../gemeinsam/grundriss.js';
import { abendPhysik, WELT } from './physik.js';
import { FARBE } from './teilchen.js';

const GLIEDER = 18, OBEN = new Vector3(0, 1, 0), hilf = new Object3D(), a3 = new Vector3(), b3 = new Vector3(), d3 = new Vector3(), Z = (a, b) => a + Math.random() * (b - a);
const weg = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);

export class Abend {
  constructor(welt, ton, ui) {
    Object.assign(this, { welt, ton, ui, t: 0, zug: null, gezogen: 0, boing: 0, zeiger: null, schein: document.getElementById('kerze') }); this.setze([]);
    this.baender = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6), new MeshLambertMaterial({ color: 0xe0455a, emissive: 0x4a1018 }), GLIEDER * 3); this.baender.count = 0; this.baender.frustumCulled = false; welt.szene.add(this.baender);
  }
  hat(m) { return this.mottos.includes(m); }
  /** Wer an der Raststätte selbst einen Kaffee getrunken hat (haupt.js setzt «wach»), geht schneller und zittert. Mit «Fünf Espresso» ist man es ohnehin */
  get wachTempo() { return this.wach && !this.hat('espresso') ? KAFFEE.tempo : 1; }
  get zittrig() { return this.hat('espresso') ? 1 : this.wach ? KAFFEE.zittern : 0; }
  /** Stellt alles auf diese Mottos ein. Darf in jedem Bild gerufen werden. */
  setze(mottos = []) {
    const sig = mottos.join('+'); if (this.sig === sig) return; this.sig = sig; this.mottos = mottos; const mond = this.hat('mond'), seife = this.hat('seife'), espresso = this.hat('espresso');
    abendPhysik(mond ? MOND : 9.8, seife ? 0.16 : 1); this.zug = null; WELT.bebt = 0;
    this.tempo = TEMPO * (espresso ? ESPRESSO.tempo : seife ? 1.1 : 1);      // Gehtempo
    this.griff = seife ? 2.3 : mond ? 4.2 : 13;                              // so schnell ist man auf Tempo und wieder gestoppt (je Sekunde)
    this.prall = seife ? 0.55 : mond ? 0.35 : 0;                             // so viel Schwung bleibt beim Anstossen
    this.rempeltAb = espresso ? 5 : seife ? 3.2 : this.hat('band') ? 4.2 : 99;      // ab diesem Tempo fällt ein Kollege auch ohne Spurt um
    this.welt.stimmung(mottos); this.ton.stimmung(espresso ? 1.3 : mond ? 0.84 : 1, mond ? 1.5 : espresso ? 1.18 : 1);
  }

  // ---------- eigene Figur ----------
  /** Nach dem Schieben aus den Möbeln (vorher war man bei x, z): mit Schwung abprallen. Liefert { wucht, x, z } oder null */
  abprallen(ich, x, z) {
    const kx = ich.x - x, kz = ich.z - z, k = Math.hypot(kx, kz); if (!this.prall || k < 1e-4) return null; const nx = kx / k, nz = kz / k, v = -(ich.vx * nx + ich.vz * nz); if (v <= 0) return null;
    ich.vx += nx * v * (1 + this.prall); ich.vz += nz * v * (1 + this.prall); if (v > 1.4) this.ton.klang(v > 4 ? 'bonk' : 'klopf', Math.min(1, v / 6)); return { wucht: v, x: nx * 2.6, z: nz * 2.6 };
  }
  /** Mit fünf Espresso zittert die Hand. Beim Drücken hält sie still, bis man zieht: Sonst wäre jeder Klick ein Strich. */
  zittern(art, x, y) {
    const stark = this.zittrig; if (!stark) return [x, y]; const t = this.t, z = (this.zeiger ||= {}); if (art === 'runter') Object.assign(z, { da: true, x0: x, y0: y, fest: z.d || [0, 0] }); z.x = x; z.y = y; if (z.fest && Math.hypot(x - z.x0, y - z.y0) > 7) z.fest = null;
    z.d = z.fest || [(Math.sin(t * 43) * 4.5 + Math.sin(t * 27.3) * 3.5) * stark, (Math.cos(t * 47) * 4.5 + Math.sin(t * 31.7) * 3.5) * stark]; const aus = [x + z.d[0], y + z.d[1]]; if (art === 'hoch') z.fest = null; return aus;
  }

  /** Stromausfall im Minispiel: Hell ist es nur um die eigene Hand, und die Kerze zieht etwas nach */
  kerzenschein(mini, dt) {
    const an = !!mini && this.hat('dunkel'); if (this.schein.hidden === an) this.schein.hidden = !an; if (!an) { this.ks = null; return; }
    const W = this.welt, [x, y] = mini.maus[0] || mini.maus[1] ? mini.maus : [W.b / 2, W.h / 2], k = (this.ks ||= [W.b / 2, W.h / 2]), u = Math.min(1, dt * 9); k[0] += (x - k[0]) * u; k[1] += (y - k[1]) * u;
    this.schein.style.transform = `translate(${k[0].toFixed(1)}px, ${k[1].toFixed(1)}px) scale(${((Math.max(W.b, W.h) * 3) / 512) * (1 + 0.035 * Math.sin(this.t * 13) * Math.sin(this.t * 7.1))})`;
  }

  // ---------- Verknotete Schürzen ----------
  /** Wer hängt an wem? Alle Köche der Reihe nach, jeder am nächsten */
  nachbarn(stand, ich) { const l = Object.values(stand.z.sp).filter((s) => s.da).map((s) => s.id).sort(), i = l.indexOf(ich.id); return i < 0 ? [] : [l[i - 1], l[i + 1]].filter(Boolean); }
  ortVon(stand, id, ich) { if (id === ich.id) return { raum: ich.raum, x: ich.x, z: ich.z }; const s = stand.z.sp[id], o = stand.orte.sp.get(s?.traeger || id); if (!s || !o) return null; const p = stand.ort(o); return { raum: o.raum, x: p.x, z: p.z }; }
  /** Wie weit ist das Band gedehnt, und wohin zieht es? Es geht mitten durch die Schwingtür. */
  dehnung(p, q) { if (p.raum === q.raum) return { l: weg(p, q) - BAND.lang, nach: q }; const t = vorTuer(p.raum, 0.1), u = vorTuer(q.raum, 0.1); return { l: weg(p, t) + weg(q, u) - BAND.lang, nach: t }; }
  /** Zieht an der eigenen Figur. true: Es hat einen gerade aus der Arbeit gerissen. */
  ziehen(dt, stand, ich, arbeitet) {
    if (!this.hat('band') || !ich.id) return false; const hier = this.ortVon(stand, ich.id, ich); let max = 0;
    for (const id of this.nachbarn(stand, ich)) {
      const q = this.ortVon(stand, id, ich); if (!q) continue; const { l, nach } = this.dehnung(hier, q); if (l <= 0) continue; max = Math.max(max, l); const dx = nach.x - hier.x, dz = nach.z - hier.z, d = Math.hypot(dx, dz) || 1, f = BAND.zug * Math.min(l, 4) * dt;
      if (!arbeitet) { ich.vx += (dx / d) * f; ich.vz += (dz / d) * f; }
    }
    if (max > 1.5 && this.boing <= 0) { this.boing = 1.1; this.ton.klang('boing', Math.min(1, max / 3)); } this.boing -= dt;
    this.gezogen = arbeitet && max > BAND.reisst ? this.gezogen + dt : 0; if (this.gezogen > 0.5) { this.gezogen = 0; return true; } return false;
  }
  zeigeBaender(stand, ich) {
    const B = this.baender; let n = 0; if (this.hat('band') && stand.z) {
      const l = Object.values(stand.z.sp).filter((s) => s.da).map((s) => s.id).sort();
      for (let i = 1; i < l.length; i++) {
        const p = this.ortVon(stand, l[i - 1], ich), q = this.ortVon(stand, l[i], ich); if (!p || !q || (p.raum !== this.welt.raum && q.raum !== this.welt.raum)) continue;
        const { l: s } = this.dehnung(p, q), tuer = vorTuer(this.welt.raum, -0.1), A = p.raum === this.welt.raum ? p : tuer, C = q.raum === this.welt.raum ? q : tuer, hang = Math.min(0.66, Math.max(0, -s) * 0.3), dick = 0.034 - Math.max(0, Math.min(0.018, s * 0.008)), bebt = Math.max(0, s) * 0.022;
        for (let k = 0; k < GLIEDER; k++) {
          const ort = (u, v) => { const bogen = 4 * u * (1 - u); v.set(A.x + (C.x - A.x) * u, Math.max(0.04, 0.72 - hang * bogen + Math.sin(this.t * 46 + u * 14) * bebt * bogen), A.z + (C.z - A.z) * u); }; ort(k / GLIEDER, a3); ort((k + 1) / GLIEDER, b3); d3.subVectors(b3, a3); const lang = d3.length() || 0.001;
          hilf.position.addVectors(a3, b3).multiplyScalar(0.5); hilf.quaternion.setFromUnitVectors(OBEN, d3.divideScalar(lang)); hilf.scale.set(dick, lang * 1.04, dick); hilf.updateMatrix(); B.setMatrixAt(n++, hilf.matrix);
        }
      }
    }
    B.count = n; if (n) B.instanceMatrix.needsUpdate = true;
  }

  // ---------- Nachtzug ----------
  zugKommt(m) { this.zug = { ab: this.t + m.in, bis: this.t + m.in + m.dauer, dauer: m.dauer }; this.ton.zug(m.in, m.dauer); this.ui.ansage('zug', 'Der Nachtzug kommt!', 'Stehen bleiben!', m.in + 0.4); }
  schritt(dt, stand, ich) {
    this.t += dt; const z = this.zug; if (z && this.t > z.bis) { this.zug = null; WELT.bebt = 0; this.welt.zuglicht = 0; }
    if (this.zug && this.t >= z.ab) {
      const u = (this.t - z.ab) / z.dauer, k = Math.min(1, u * 7, (1 - u) * 5), W = this.welt, w = RAUM[W.raum]; WELT.bebt = k; W.wackel = Math.max(W.wackel, 0.5 * k); W.zuglicht = k * Math.max(0, Math.sin(this.t * 21));
      for (let i = W.teilchen.rate('putz', 16 * k, dt); i > 0; i--) W.teilchen.matt.dazu({ x: Z(w.x0, w.x1), y: Z(2, 2.6), z: Z(w.z0, w.z1), vx: 0, vy: -0.2, vz: 0, g: -2.6, boden: 0.02, r: Z(0.008, 0.02), zeit: Z(0.7, 1.3), ab: 0.85, f: FARBE.HELL });
    }
    this.zeigeBaender(stand, ich); this.kerzenschein(this.welt.mini, dt);
  }
}
