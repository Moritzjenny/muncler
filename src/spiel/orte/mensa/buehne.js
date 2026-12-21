// Mensa der Berufsschule: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Die drei Kippkessel mit dem, was darin kocht, die Schalen davor und im Schöpftisch (samt der Reserve im Fach darunter),
// die Zeiger der Uhren und die gelbe Tür zum Pausenhof, die um zwölf aufgeht.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry, BoxGeometry, Color } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { STATIONEN, RAUM, PLAN } from '../../../gemeinsam/grundriss.js';
import { steht } from '../../../gemeinsam/aktionen.js';
import { stunde, datenVon } from '../../../gemeinsam/orte/index.js';
import { bauen } from '../../stoffe.js';
import * as G from '../../geraete.js';
import { zettel } from '../ausfahrt/buehne.js';

const P2 = Math.PI / 2, STAHL = stoff(0xb6afa4, { art: 'metall', rau: 0.45 }), STAHL2 = stoff(0x8d8780, { art: 'metall', rau: 0.6 }), SCHWARZ = stoff(0x1f1c1c, { art: 'glanz' }), KIPP = 1.3;      // so weit kippt ein Kessel

/** Der Topf eines Kippkessels. Der Ursprung liegt auf der Achse, um die er kippt (PLAN.KESSEL.achse); vorne (+z) hat er eine Schnauze. userData.inhalt: was darin liegt */
function kesseltopf() {
  const K = PLAN.KESSEL, r = K.r, yb = K.boden - K.achse[0], yr = K.rand - K.achse[0], z0 = K.z - K.achse[1], g = new Group(), i = G.inhalt(r - 0.022); i.position.set(0, yb + 0.032, z0);
  g.add(bauen((b) => {
    b.bei(0, 0, z0, () => {
      b.mit(STAHL).dreh([[0, yb], [r * 0.6, yb], [r * 0.93, yb + 0.07], [r, yb + 0.2], [r, yr], [r + 0.028, yr + 0.014], [r + 0.028, yr + 0.034], [r - 0.014, yr + 0.034], [r - 0.014, yb + 0.2], [r * 0.9, yb + 0.085], [r * 0.56, yb + 0.03], [0, yb + 0.03]], 28);
      b.mit(STAHL2).dreh([[r + 0.004, yr - 0.14], [r + 0.012, yr - 0.13], [r + 0.012, yr - 0.1], [r + 0.004, yr - 0.09]], 28);      // Zierring
      b.in(() => { b.drehX(P2); b.mit(STAHL).prisma([[-0.09, r - 0.02], [0.09, r - 0.02], [0.045, r + 0.075], [-0.045, r + 0.075]], -(yr + 0.03), -(yr + 0.004), 0.004); });      // die Schnauze
    });
    for (const s of [-1, 1]) b.bei(s * (r + 0.02), 0, 0, () => { b.drehZ(s * -P2); b.mit(STAHL2).bei(0, -0.03, 0, () => b.dose(0.05, 0.07, 10, 0.008)); });      // die Zapfen in den Ständern
  }), i); g.userData.inhalt = i; return g;
}
/** Deckel aus Blech für das vierte Becken im Schöpftisch, solange es Menü 2 noch nicht gibt */
const deckel = () => bauen((b) => { b.mit(STAHL).kasten(-0.2, 0, -0.25, 0.2, 0.012, 0.25, 0.006); b.mit(SCHWARZ).rohr([[-0.06, 0.012, 0], [-0.06, 0.05, 0], [0.06, 0.05, 0], [0.06, 0.012, 0]], 0.008, 6); });
/** Die beiden Zeiger einer Uhr: Sie schaut nach +z, der Ursprung liegt in ihrer Mitte */
function zeiger() { const g = new Group(), m = new MeshBasicMaterial({ color: 0x1f1c1c }), st = new Mesh(new BoxGeometry(0.02, 0.13, 0.004).translate(0, 0.05, 0), m), mi = new Mesh(new BoxGeometry(0.013, 0.2, 0.004).translate(0, 0.08, 0.005), m), k = new Mesh(new SphereGeometry(0.016, 10, 8), new MeshBasicMaterial({ color: 0xf2b21f })); g.add(st, mi, k); g.userData.stelle = (h) => { st.rotation.z = -((h % 12) / 12) * Math.PI * 2; mi.rotation.z = -(h % 1) * Math.PI * 2; }; return g; }
/** Meldelicht eines Kessels: orange blinkend = umrühren, grün = gar */
function licht() { const m = new Mesh(new SphereGeometry(0.045, 12, 10), new MeshBasicMaterial({ color: 0x2a1512 })), rand = new Mesh(new SphereGeometry(0.058, 12, 10), new MeshBasicMaterial({ color: 0x2a1512, side: 1 })); m.add(rand); return m; }

export const MENSA = {
  einrichten(w, k, s) {
    const K = PLAN.KESSEL, W = PLAN.SCHOEPF, dx = RAUM.k.x1 - RAUM.s.x0, voll = datenVon(PLAN.id).KESSEL;
    w.kessel = {}; PLAN.KESSEL_ORTE.forEach((id, i) => {
      const g = kesseltopf(), schale = G.gnSchale(), l = licht(); g.position.set(K.x[i], K.achse[0], K.achse[1]); schale.position.set(K.x[i], K.hoch + 0.002, K.schale); schale.visible = false; l.position.set(K.x[i] + K.r + 0.115, K.achse[0] + 0.17, K.z + 0.22);
      for (const o of [g, schale]) o.traverse((x) => { x.castShadow = true; }); k.add(g, schale, l); w.kessel[id] = { g, schale, l, kipp: 0, x: K.x[i], sack: voll.sack, fasst: voll.schale };
    });
    // Schöpftisch: je Becken die Schale oben und die Reserve im Fach darunter. Vom Gästebereich her sieht man dieselben durch die Durchreiche
    w.schalen = {}; for (const id of PLAN.SCHALEN) {
      const st = STATIONEN[id], paar = (raum, x) => { const a = G.gnSchale(), b = G.gnSchale(), d = deckel(); a.position.set(x, st.h + 0.002, st.z); b.position.set(x, W.reserve, st.z); d.position.set(x, st.h + 0.001, st.z); a.visible = b.visible = d.visible = false; raum.add(a, b, d); return { a, b, d }; };
      w.schalen[id] = { hier: paar(k, st.x), drueben: paar(s, st.x - dx), fasst: voll.schale };
    }
    // Was es erst am zweiten Mittag gibt, trägt bis dahin einen Zettel
    w.zettel = {}; { const st = STATIONEN.penne, z = zettel(['MENÜ 2', 'ab morgen']); z.position.set(st.x + 0.42, 0.78, st.z); z.rotation.y = P2; z.scale.setScalar(1.25); k.add(z); w.zettel.penne = z; }
    w.uhren = [[k, PLAN.UHR.k], [s, PLAN.UHR.s]].map(([raum, p]) => { const z = zeiger(); z.position.set(p[0], p[1], p[2] + 0.034); raum.add(z); return z; });
    // Die gelbe Tür zum Pausenhof: zwei Flügel, die nach aussen aufgehen
    { const H = PLAN.HOF, breit = H.z[1] - H.z[0], rahmen = new Group(), a = new Group(), c = new Group(), e = G.tuerfluegel(breit / 2 - 0.006, H.hoch - 0.06, w.glas.s, PLAN.TUER), f = G.tuerfluegel(breit / 2 - 0.006, H.hoch - 0.06, w.glas.s, PLAN.TUER);
      rahmen.position.set(H.x, 0, (H.z[0] + H.z[1]) / 2); rahmen.rotation.y = P2; a.position.x = -breit / 2; c.position.x = breit / 2; f.rotation.y = Math.PI; a.add(e); c.add(f); rahmen.add(a, c); s.add(rahmen); w.hof = { a, c, w: 0 }; }
  },
  uebernehmen(w, z) {
    for (const id in w.kessel) { const g = z.gef[id], b = w.kessel[id]; if (!g) continue; b.g.userData.inhalt.userData.setze(g.zutat, g.n, b.sack, PLAN.KESSEL.rand - PLAN.KESSEL.boden - 0.09, g.k, g.b); b.schale.visible = !!g.schale; if (g.schale) b.schale.userData.setze(g.schale, b.fasst); }
    for (const id in w.schalen) { const g = z.gef[id], b = w.schalen[id], da = steht(z, id); if (!g) continue; for (const p of [b.hier, b.drueben]) { p.a.visible = da && !!g.schale; p.b.visible = da && !!g.reserve; p.d.visible = !da; if (g.schale) p.a.userData.setze(g.schale, b.fasst); if (g.reserve) p.b.userData.setze(g.reserve, b.fasst); } }
    for (const id in w.zettel) w.zettel[id].visible = !steht(z, id);
  },
  schritt(w, dt, z, t) {
    const h = stunde(z); for (const u of w.uhren) u.userData.stelle(h);
    { const d = w.hof, ziel = z.tuerAuf ? 1.42 : 0; d.w += (ziel - d.w) * Math.min(1, dt * 2.6); d.a.rotation.y = -d.w; d.c.rotation.y = d.w; }
    const K = PLAN.KESSEL, T = w.teilchen, kueche = w.raum === 'k';
    for (const id in w.kessel) {
      const g = z.gef[id], b = w.kessel[id]; if (!g) continue; b.kipp += ((g.kippt ? 1 : 0) - b.kipp) * Math.min(1, dt * (g.kippt ? 5 : 3.2)); b.g.rotation.x = b.kipp * KIPP;
      const an = g.n > 0 && !g.gar && g.setztAn; b.l.material.color.setHex(an ? (Math.sin(t * 12) > 0 ? 0xffa02a : 0x5a2a10) : g.n > 0 && g.gar ? 0x58e06a : 0x2a1512);
      if (!kueche || !(g.n > 0)) continue; const farbe = G.inhaltFarbe(g.zutat, g.k, g.b);
      if (b.kipp < 0.3) T.rauch(id, b.x, K.rand + 0.05, K.z, g.schwarz ? 1.3 : g.gar ? 0.35 : 0.8, dt, g.schwarz ? 1 : 0);      // es dampft, und was angebrannt ist, qualmt
      if (g.kippt && b.kipp > 0.55) for (let i = T.rate('k' + id, 46, dt); i > 0; i--) T.matt.dazu({ x: b.x + (Math.random() - 0.5) * 0.1, y: 0.6, z: K.achse[1] + 0.36, vx: (Math.random() - 0.5) * 0.2, vy: -0.3, vz: 0.35 + Math.random() * 0.3, g: -9, r: g.zutat === 'stock' ? 0.032 : 0.02, zeit: 0.42, ab: 0.9, boden: g.schale ? K.hoch - 0.06 : 0.02, f: farbe });
    }
  },
  ereignis(w, m) {
    const b = w.kessel[m.z]; if (!b) return; const K = PLAN.KESSEL;
    if (m.e === 'kesselUeber' && w.raum === 'k') w.teilchen.spritzer(b.x, K.hoch + 0.05, K.schale, new Color(0xe6d08a), 18, 1.1, 0.02);
    if (m.e === 'kesselGar' && w.raum === 'k') w.teilchen.sterne(b.x, K.rand + 0.2, K.z, 8);
  },
};
