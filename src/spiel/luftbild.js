// Was die andern davon sehen und hören, wenn einer am Brett alles in die Luft wirft (luftschnitt.js), und was der am Brett davon sieht, wo sein Stück landet: Aus der Nähe bekäme er es nicht mit.
// Darum geht unter der Uhr das kleine Bild auf (eckbild.js), sobald etwas auf einen Kollegen zufliegt: Gelacht wird nur über das, was beide sehen. Regeln dazu: src/gemeinsam/luft.js.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { STATIONEN } from '../gemeinsam/grundriss.js';
import { ZUTATEN } from '../gemeinsam/daten.js';
import { armLang } from './feilbild.js';

const M = new Vector3(), H = new Vector3(), E = new Vector3(), R = new Vector3(), D = new Vector3(), T = new Vector3(), X = new Vector3(), Y = new Vector3(), Q = new Vector3(), q = new Quaternion(), m4 = new Matrix4(), OBEN = new Vector3(0, 1, 0), UNTEN = new Vector3(0, -1, 0);
const LIEGT = new Vector3(0.16, 0.008, -0.2), weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export class Luftbild {
  constructor(welt) { this.welt = welt; this.ziel = null; this.hiebe = new Map(); }
  leeren() { this.ziel = null; for (const id of [...this.hiebe.keys()]) this.hinlegen(id); }
  /** Das Messer liegt wieder neben dem Brett */
  hinlegen(id) { const { b, arm } = this.hiebe.get(id); arm.scale.y = 1; b.m.position.copy(LIEGT); b.m.rotation.set(Math.PI / 2, 0, 0.12); this.hiebe.delete(id); }
  ereignis(m, stand) {
    const w = this.welt, D = w.draht, ich = D?.ich, z = stand.z, st = STATIONEN[m.z], fern = st && st.raum !== ich?.raum ? st.raum : null; if (!ich || w.titel) return;
    if (m.e === 'hoch' && m.wer !== ich.id) {
      D.ton.klang('klopf', 0.5 + m.k * 0.4, fern); D.ton.klang('wusch', 0.3 + m.k * 0.4, fern);
      const hier = STATIONEN[w.mini?.z]; if (hier?.raum === st.raum && m.k >= 0.7 && Math.hypot(hier.x - st.x, hier.z - st.z) < 1.4) w.mini.ruck(null, 0.5);      // und nebenan hüpft alles mit
    } else if (m.e === 'hackt' && m.wer !== ich.id) {
      const h = this.hiebe.get(m.wer); if (h) { h.noch = Math.min(3, m.n); if (h.hieb > 1) h.hieb = 9; }
      for (let i = 0; i < Math.min(4, m.n); i++) setTimeout(() => D.ton.klang('hack', 0.7, fern, i + 2), i * 55); if (fern || st.raum !== w.raum) return;
      const l = z.gef[m.z]?.teile.filter((t) => t.p[1] > 0.12) || []; for (const t of l.slice(0, 3)) w.teilchen.spritzer(st.x + t.p[0], st.h + t.p[1], st.z + t.p[2], ZUTATEN[t.z].schnitt ?? 0xf3e3a4, 4, 0.6, st.h);
    } else if (m.e === 'wurf' && m.f.wen && m.wer === ich.id && m.f.wen !== ich.id && z.sp[m.f.wen] && !this.vorMir(m.f.wen)) this.ziel = { id: m.f.wen, f: m.f.id, bis: w.zeit + 1.7, text: `Achtung, ${z.sp[m.f.wen].name}!` };
    else if (this.ziel && m.e === 'streich' && m.art === 'klatsch' && m.wen === this.ziel.id) Object.assign(this.ziel, { bis: w.zeit + 1.3, text: `${z.sp[m.wen]?.name}: Platsch!` });
    else if (this.ziel && m.e === 'gefangen' && m.wer === this.ziel.id) Object.assign(this.ziel, { bis: w.zeit + 1.3, text: `${z.sp[m.wer]?.name}: Danke!` });
    else if (this.ziel && ['aufschlag', 'treffer'].includes(m.e) && m.f === this.ziel.f) Object.assign(this.ziel, { bis: w.zeit + 1, text: 'Daneben!' });
  }
  /** Steht er einem ohnehin gegenüber, mitten im Bild? Dann braucht es kein kleines */
  vorMir(id) { const w = this.welt, f = w.figuren.get(id); if (!f?.visible) return false; f.kopf.getWorldPosition(M); const p = w.schirm(M.x, M.y, M.z); return !!p && p.x > w.b * 0.06 && p.x < w.b * 0.94 && p.y > w.h * 0.02 && p.y < w.h * 0.75; }
  schritt(z) { for (const [id, h] of this.hiebe) if (this.welt.zeit - h.seit > 0.25) this.hinlegen(id); const q = this.ziel; if (!q) return;      // den Koch sieht man gerade nicht mehr
    const s = z.sp[q.id]; if (!s || this.welt.zeit > q.bis || z.phase !== 'abend') { this.ziel = null; return; } this.welt.eckbild.koch(q.id, s.raum, q.text); }

  /** Der Kollege am Brett, solange bei ihm etwas in der Luft ist: Er schaut hinauf, das Messer ist in seiner Hand, und bei jedem Treffer schlägt er zu. Wohin er im Bild gezogen hat, weiss hier niemand, darum immer wieder anders */
  koch(id, f, z, dt) {
    const s = z.sp[id], st = STATIONEN[s.mini], b = st?.art === 'brett' ? this.welt.gef[s.mini] : null; let h = this.hiebe.get(id), n = 0, hoch = 0; M.set(0, 0, 0); if (b) for (const m of b.h.netze.values()) { M.add(m.position); n++; hoch = Math.max(hoch, m.position.y); }
    const an = n > 0 && hoch > 0.15; if (h && b && h.b !== b) { this.hinlegen(id); h = null; } if (!h) { if (!an) return; this.hiebe.set(id, (h = { u: 0, hieb: 9, w: 0.4, noch: 0, b, arm: f.arme.find((a) => a.position.x < 0) || f.arme[1], mitte: M.clone().multiplyScalar(1 / n) })); } h.seit = this.welt.zeit; if (!(dt > 0)) return;
    h.u += ((an ? 1 : 0) - h.u) * Math.min(1, dt * (an ? 11 : 8)); h.hieb += dt * 5.5; if (h.noch > 0 && h.hieb >= 1) { h.noch--; h.hieb = 0; h.w = (h.w + 1) % 4; } const messer = h.b.m, arm = h.arm;
    if (!an && h.u < 0.02) { this.hinlegen(id); return; }
    if (an) h.mitte.lerp(M.multiplyScalar(1 / n), Math.min(1, dt * 12)); const o = h.b.g.position; E.set(f.position.x - o.x, 0, f.position.z - o.z).normalize(); R.set(E.z, 0, -E.x);
    const schief = [0.5, -0.75, -0.3, 0.8][Math.floor(h.w)], ab = h.w % 2 < 1 ? -1 : 1; D.copy(OBEN).multiplyScalar(ab).addScaledVector(R, schief).normalize(); const weg = h.hieb < 1 ? -0.26 + 0.52 * weich(0, 1, h.hieb) : 0.26 * (1 - weich(1, 1.9, h.hieb));      // hinüber und wieder zurück
    H.copy(h.mitte).addScaledVector(E, 0.14).addScaledVector(R, 0.27).addScaledVector(D, weg); H.y = Math.max(0.12, H.y);      // hier ist die Hand: rechts neben den Stücken, die Klinge quer davor, damit man sie von überall sieht
    T.copy(R).multiplyScalar(-0.88).addScaledVector(E, -0.32).addScaledVector(OBEN, 0.22).addScaledVector(D, weg * 0.9).normalize(); Q.copy(D).addScaledVector(T, -D.dot(T)).normalize(); X.copy(T).negate(); Y.copy(Q).negate(); m4.makeBasis(X, Y, Q.crossVectors(X, Y)); q.setFromRotationMatrix(m4);      // T: zur Spitze, D: dorthin schaut die Schneide
    messer.rotation.set(Math.PI / 2, 0, 0.12); messer.quaternion.slerp(q, h.u); messer.position.copy(LIEGT).lerp(Q.copy(H).addScaledVector(T, 0.2), h.u);
    f.kopf.rotation.x -= 0.34 * h.u; f.rumpf.rotation.x -= 0.16 * h.u; f.updateMatrixWorld(true); h.b.g.localToWorld(H); f.rumpf.worldToLocal(H).sub(arm.position); const d = H.length(); q.setFromUnitVectors(UNTEN, H.multiplyScalar(1 / d)); arm.quaternion.slerp(q, h.u); arm.scale.y = 1 + (Math.max(1, Math.min(2.7, d / armLang(f))) - 1) * h.u;
  }
}
