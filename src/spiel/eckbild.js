// Das Eckbild: Kippt ein Gast um, während man selbst am Herd steht, woanders hinschaut oder gerade schneidet, sieht man es trotzdem, live und im selben Augenblick wie alle andern, in einem kleinen Bild unter der Uhr.
// Gelacht wird nur über das, was alle sehen. Gezeichnet wird dieselbe Bühne ein zweites Mal, klein und mit einer eigenen Kamera neben dem Gast (welt.bild ruft nach dem grossen Bild zeichnen auf). Sieht man ihn ohnehin, bleibt es weg.
import { PerspectiveCamera, Vector3 } from 'three';
import { franken } from '../gemeinsam/anzahlung.js';
import { HINDERNISSE, PLAN, RAUM } from '../gemeinsam/grundriss.js';

const v = new Vector3(), weich = (u) => u * u * (3 - 2 * u), E = (art, klasse = '', text = '') => { const e = document.createElement(art); e.className = klasse; e.textContent = text; return e; };
const VERHAELTNIS = 1.45, AB = 0.1;      // AB: so viel muss auf dem Spiel stehen (u, siehe wucht in feilschen.js). Für ein paar Franken Pommes braucht niemand ein zweites Bild
export class Eckbild {
  constructor(welt) { this.welt = welt; this.an = null; this.kamera = new PerspectiveCamera(50, VERHAELTNIS, 0.05, 60); this.hin = new Vector3(); this.merke = []; }
  /** Der Raum, der dafür mitlaufen muss, obwohl man ihn von hier aus nicht sieht (Orte ohne Durchreiche) */
  get raum() { return this.an?.fern || null; }
  /** Sieht man es ohnehin? In einem Minispiel schaut man aufs Brett */
  gesehen(id) { const w = this.welt, f = w.gaeste.get(id); if (!f?.visible || w.mini) return false; f.kopf.getWorldPosition(v); const p = w.schirm(v.x, v.y, v.z); return !!p && p.x > 60 && p.x < w.b - 60 && p.y > 10 && p.y < w.h - 40; }
  /** Ein Gast tut gleich etwas, das alle sehen sollen. id: welcher, dauer: so lange (Sekunden), weit: so viele Grad mehr sieht man (wer ausholt, hat die Hand über dem Kopf), mit: Er geht, und die Kamera geht vor ihm her */
  zeigen(id, stand, text, dauer, weit = 0, mit = false) { const w = this.welt, g = stand.z?.gaeste[id]; if (!g || w.titel || w.guete.schlicht || w.fremdSicht || this.gesehen(id)) return; const f = w.gaeste.get(id); this.an = { g: id, seit: w.zeit, bis: w.zeit + dauer, u: 0, fern: g.raum !== w.raum && !f?.visible ? g.raum : null, w: null, um: 0, weit, mit }; this.kamera.fov = 46 + weit; this.kamera.updateProjectionMatrix(); this.rahmen(text); }
  ereignis(m, stand) {
    const w = this.welt; if (m.e === 'stille') { if (m.u >= AB) this.zeigen(m.g, stand, `${stand.z?.gaeste[m.g]?.name}: ${franken(m.preis)} Franken`, m.dauer + 2.6); return; }
    if (m.e === 'umgefallen' && this.an?.g === m.g) { this.an.um = w.zeit; this.an.bis = w.zeit + 2.3 + m.n * 0.3; this.schrift.textContent = m.n ? `${m.name} und ${m.n === 1 ? 'noch jemand' : m.n + ' andere'}` : `${m.name} liegt`; this.kasten.classList.add('ek-um'); }
  }
  rahmen(text) { if (!this.kasten) { this.kasten = E('div'); this.kasten.id = 'eckbild'; this.kasten.append((this.schrift = E('b'))); document.getElementById('schirm').append(this.kasten); } this.schrift.textContent = text; this.kasten.classList.remove('ek-um'); const eck = document.getElementById('eck').getBoundingClientRect(); this.kasten.style.top = `${Math.round(eck.bottom + 10)}px`; this.kasten.hidden = false; const r = this.kasten.getBoundingClientRect(), k = this.kasten.clientLeft; this.ort = { x: r.left + k, y: r.top + k, b: this.kasten.clientWidth, h: this.kasten.clientHeight - this.schrift.offsetHeight }; }
  schritt(dt) {
    const e = this.an; if (!e) return; const w = this.welt, f = w.gaeste.get(e.g); if (!f || w.zeit > e.bis || w.raum === e.fern || w.fremdSicht) { this.weg(); return; }
    if (e.um && w.zeit > e.um + 0.3 && this.gesehen(e.g)) e.bis = Math.min(e.bis, w.zeit + 0.2); e.u = Math.min(1, e.u + dt * 7); this.kasten.style.transform = `scale(${(0.6 + 0.4 * weich(e.u)).toFixed(3)})`; this.kasten.style.opacity = e.u.toFixed(2);
    // Die Kamera steht schräg neben ihm: So sieht man ihn der Länge nach umfallen. An der Durchreiche schaut sie durch die Öffnung hinaus
    if (e.w === null) {
      e.w = f.w; const p = f.position, o = this.standort(f, e.fern, e.mit ? 1.5 : undefined); e.s = o.s; this.kamera.position.set(o.x, 1.5, o.z); this.hin.set(p.x, 0.85 + e.weit * 0.017, p.z);
    } else if (e.mit && dt > 0) { const o = this.standort(f, e.fern, 1.5, [e.s]), u = Math.min(1, dt * 3.5); this.kamera.position.x += (o.x - this.kamera.position.x) * u; this.kamera.position.z += (o.z - this.kamera.position.z) * u; }
    const vx = Math.sin(e.w), vz = Math.cos(e.w), liegt = e.um && w.zeit > e.um + 0.1; v.set(f.position.x - (liegt ? vx * 0.7 : 0), liegt ? 0.3 : 0.85 + e.weit * 0.017, f.position.z - (liegt ? vz * 0.7 : 0)); this.hin.lerp(v, Math.min(1, dt * 7)); const nah = liegt ? 36 : 46 + e.weit; if (Math.abs(this.kamera.fov - nah) > 0.1) { this.kamera.fov += (nah - this.kamera.fov) * Math.min(1, dt * 6); this.kamera.updateProjectionMatrix(); } this.kamera.lookAt(this.hin); this.kamera.updateMatrixWorld();
  }
  /** Wo die zweite Kamera steht: schräg neben ihm, auf der Seite mit mehr Platz und nie hinter einem grossen Möbel (im Finale steht dort der Flügel). vor: so weit vor ihm; an der Durchreiche steht sie sonst gerade im Rahmen. seiten: welche in Frage kommen */
  standort(f, fern, vor, seiten = [1, -1]) {
    const w = this.welt, vx = Math.sin(f.w), vz = Math.cos(f.w), p = f.position, D = PLAN.DURCH, luke = D && !fern && w.raum === 'k' && D.offen, R = RAUM[fern || w.raum], rein = (x, a, b) => Math.max(a + 0.35, Math.min(b - 0.35, x)), q = vor ?? (luke ? 0.5 : 0.9); let best = null;
    for (const s of seiten) { let x = p.x + vx * q + vz * s * (luke ? 1.15 : 1.5), z = p.z + vz * q - vx * s * (luke ? 1.15 : 1.5); if (luke) { if (D.b === 'z') z = Math.max(D.offen[0] + 0.18, Math.min(D.offen[1] - 0.18, z)); else x = Math.max(D.offen[0] + 0.18, Math.min(D.offen[1] - 0.18, x)); } else { x = rein(x, R.x0, R.x1); z = rein(z, R.z0, R.z1); } const d = Math.hypot(x - p.x, z - p.z) - (HINDERNISSE[fern || w.raum].eckig.some(([a, b, c, e]) => (c - a) * (e - b) > 2 && x > a - 0.3 && x < c + 0.3 && z > b - 0.3 && z < e + 0.3) ? 5 : 0); if (!best || d > best.d) best = { d, x, z, s }; }
    return best;
  }
  weg() { this.an = null; if (this.kasten) this.kasten.hidden = true; }
  /** Nach dem grossen Bild: dieselbe Bühne noch einmal, nur in das kleine Fenster */
  zeichnen() {
    const e = this.an; if (!e || e.w === null || e.u < 0.35) return; const o = this.ort, u = 0.6 + 0.4 * weich(e.u), b = o.b * u, h = o.h * u, x = o.x + (o.b - b) / 2, y = o.y + (o.h - h) / 2 + (1 - u) * 10; this.malen(this.kamera, e.fern, x, y, b, h);
  }
  /** Die Bühne mit einer anderen Kamera in ein Rechteck der Leinwand (Punkte von links oben). fern: ein anderer Raum als der, in dem man steht */
  malen(kamera, fern, x, y, b, h) {
    const w = this.welt, r = w.r, S = w.szene, alt = w.raum, M = this.merke; M.length = 0;
    if (fern) { for (const c of S.children) if (!c.isLight) { const soll = c === w.raeume[fern] || !!c.imEck; if (c.visible !== soll) { M.push(c); c.visible = soll; } } w.raum = fern; w.licht(); }
    const schatten = r.shadowMap.autoUpdate, pfeil = w.pfeil.visible, ring = w.ring.visible; r.shadowMap.autoUpdate = false; w.pfeil.visible = w.ring.visible = false; r.setScissorTest(true); r.setScissor(x, w.h - y - h, b, h); r.setViewport(x, w.h - y - h, b, h); r.render(S, kamera);
    r.setScissorTest(false); r.setViewport(0, 0, w.b, w.h); r.shadowMap.autoUpdate = schatten; w.pfeil.visible = pfeil; w.ring.visible = ring; if (fern) { for (const c of M) c.visible = !c.visible; w.raum = alt; w.licht(); }
  }
}
