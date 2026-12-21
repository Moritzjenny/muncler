// Goldener Ochsen: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Die Glocke am Pass (und dieselbe von der Stube aus), die Stangen auf den Tischen, das Feuer im Kachelofen, die Jasskarten des Stammtischs.
import { Group, Mesh, MeshBasicMaterial, ConeGeometry } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { STATIONEN, THEKE, TISCH, PLAN } from '../../../gemeinsam/grundriss.js';
import { bauen } from '../../stoffe.js';
import { glocke, stange } from '../../geraete.js';

const GLASORT = [0.36, -0.16], KARTE = stoff(0xfaf5e8), ROT = stoff(0xc8332c), SCHWARZ = stoff(0x1f1c1c);      // GLASORT wie in welt.js: vom Platz aus rechts, etwas zum Gast hin
/** Ein Fächer Jasskarten, liegt auf y = 0: Die hält ein Stammgast vor sich, solange er nichts zu essen hat */
const faecher = () => bauen((b) => { for (let i = 0; i < 4; i++) b.bei(0, i * 0.003, 0, () => { b.drehY(-0.45 + i * 0.3); b.mit(KARTE).kasten(-0.03, 0, -0.085, 0.03, 0.003, 0, 0.001); b.mit(i % 2 ? ROT : SCHWARZ).kasten(-0.012, 0.003, -0.06, 0.012, 0.0036, -0.03, 0); }); });
/** Flammen hinter dem Türchen des Kachelofens: drei Zungen, die jede für sich flackern */
function feuer() { const g = new Group(); for (const [x, f, h] of [[-0.07, 0xff7a1c, 0.2], [0.0, 0xffc040, 0.27], [0.075, 0xff9a2a, 0.18]]) { const m = new Mesh(new ConeGeometry(0.055, h, 5).translate(0, h / 2, 0), new MeshBasicMaterial({ color: f })); m.position.x = x; m.userData.h = h; g.add(m); } return g; }

export const OCHSEN = {
  einrichten(w, k, s) {
    // Die Glocke steht am Ende des Passes; von der Stube aus sieht man dieselbe auf der Theke der Durchreiche
    const q = STATIONEN.glocke, D = PLAN.DURCHREICHE; w.glocken = [[k, q.x, THEKE, q.z], [s, D[2] - 0.13, 0.747, D[1] + 0.13]].map(([raum, x, y, z]) => { const g = glocke(); g.scale.setScalar(1.35); g.position.set(x, y, z); g.traverse((o) => { o.castShadow = true; }); raum.add(g); return g; }); w.glockeUhr = 9;
    // Auf jedem Platz ein Glas: leer weggestellt, bis jemand eine Stange bringt. Am Stammtisch bleibt es den ganzen Abend stehen
    w.stangen = {}; w.karten = {}; for (const id of PLAN.TISCHE) { const p = STATIONEN[id], g = stange(); g.scale.setScalar(1.12); g.position.set(p.x + GLASORT[0], TISCH + 0.001, p.z + GLASORT[1]); g.visible = false; g.traverse((o) => { o.castShadow = true; }); s.add(g); w.stangen[id] = { g, stand: '', klopft: 0 };
      if (p.stamm) { const f = faecher(); f.position.set(p.x - 0.02, TISCH + 0.002, p.z - 0.2); f.visible = false; s.add(f); w.karten[id] = f; } }
    // Das Feuer im Kachelofen
    const O = PLAN.OFEN; w.ofenfeuer = feuer(); w.ofenfeuer.position.set(O[0] - 0.005, 0.47, (O[1] + O[3]) / 2); w.ofenfeuer.rotation.y = -Math.PI / 2; s.add(w.ofenfeuer);
  },
  uebernehmen(w, z) {
    for (const id in w.stangen) { const t = z.tische[id], o = w.stangen[id], p = STATIONEN[id], g = t?.gast ? z.gaeste[t.gast] : null, da = !!t && (t.glas > 0.004 || (!!p.stamm && !!g && g.zustand !== 'kommt')), sig = da ? `${Math.round(t.glas * 50)}/${t.krone || 0}` : '';
      if (o.stand !== sig) { o.stand = sig; o.g.visible = da; if (da) o.g.userData.setze(t.glas * 0.92, t.glas > 0.04 ? Math.min(0.3, t.krone || 0) * Math.min(1, t.glas * 2.5) * 0.6 : 0); }
      if (w.karten[id]) w.karten[id].visible = !!g && g.zustand === 'stamm' && !t.dreckig; }
  },
  schritt(w, dt, z, t) {
    // Die Glocke zittert nach, wenn jemand draufgehauen hat
    w.glockeUhr += dt; const a = w.glockeUhr < 0.9 ? Math.sin(w.glockeUhr * 46) * 0.09 * (1 - w.glockeUhr / 0.9) : 0; for (const g of w.glocken) { g.rotation.z = a; g.scale.setScalar(1.35 * (1 + Math.abs(a) * 0.5)); }
    // Wer Durst hat, klopft mit dem leeren Glas auf den Tisch
    for (const id in w.stangen) { const o = w.stangen[id]; if (o.klopft > 0) { o.klopft -= dt; o.g.position.y = TISCH + 0.001 + Math.abs(Math.sin(o.klopft * 16)) * 0.05 * Math.min(1, o.klopft * 2); } else o.g.position.y = TISCH + 0.001; }
    if (w.raum !== 's') return;
    w.ofenfeuer.children.forEach((m, i) => { const f = 0.75 + 0.25 * Math.sin(t * (9 + i * 2.3) + i * 2) + 0.12 * Math.sin(t * 23 + i); m.scale.set(0.9 + 0.1 * Math.sin(t * 13 + i), f, 1); });
    if (w.ichSicht && w.teilchen.rate('ofen', 0.6, dt)) w.teilchen.rauch('ofen', PLAN.OFEN[0] + 0.45, 1.95, (PLAN.OFEN[1] + PLAN.OFEN[3]) / 2, 0.2, dt);
  },
  ereignis(w, m, stand) {
    const z = stand?.z, fest = (fn) => { for (const [id, f] of w.gaeste) if (z?.gaeste[id]?.fest) fn(f); };
    if (m.e === 'glocke') { w.glockeUhr = 0; const g = w.glocken[w.raum === 'k' ? 0 : 1]; w.teilchen.sterne(g.position.x, g.position.y + 0.25, g.position.z, m.gut ? 8 : 3); }
    if (m.e === 'stammdurst') { const id = z?.gaeste[m.g]?.tisch; if (id && w.stangen[id]) w.stangen[id].klopft = 1.3; }
    if (m.e === 'runde' || m.e === 'rundeDa') fest((f) => { f.freutBis = w.zeit + (m.e === 'rundeDa' ? 2.6 : 1.4); });
    if (m.e === 'laune' && m.n) fest((f) => { if (m.n > 0) f.freutBis = Math.max(f.freutBis || 0, w.zeit + 1.2); else f.sauerBis = w.zeit + 1.6; });
    if (m.e === 'deckel') { const f = w.gaeste.get(m.g); if (f?.visible && w.raum === 's') w.teilchen.sterne(f.position.x, 1.5, f.position.z, 8); }
  },
};
