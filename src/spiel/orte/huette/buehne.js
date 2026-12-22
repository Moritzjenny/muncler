// Berghütte: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Das Feuer im Holzofen (so hoch, wie es wirklich brennt), die Scheite der Beige, das Caquelon auf dem Ofen und die leeren auf den Tischen,
// Käserad und Brot (erst am zweiten Tag), die Kuhglocke an der Ausgabe (von beiden Seiten) und die Gondel am Seil.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { STATIONEN, TISCH, PLAN, RAUM } from '../../../gemeinsam/grundriss.js';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import { CaquelonBild } from '../../essen.js';
import { beigenScheit, kuhglocke, gondel, kaeserad, brotlaib, flammen, flackern, KORB } from './dinge.js';

const GLUT = [0x000000, 0xb8440f, 0xff7a1c, 0xffb347], HOCH = [0, 0.5, 0.95, 1.55], schatten = (g) => { g.traverse((o) => { o.castShadow = true; }); return g; };
/** Wo die Gondel am Seil hängt: u = 0 tief unten links im Nebel, u = 1 in der Bergstation */
function amSeil(u) { const E = PLAN.SEIL, x0 = E.x[0] + 3, x1 = E.x[1] + 2.6, x = x0 + (x1 - x0) * u; return [x, E.y[0] + ((x - E.x[0]) / (E.x[1] - E.x[0])) * (E.y[1] - E.y[0]), E.z]; }

export const HUETTE = {
  einrichten(w, k, s) {
    const H = PLAN.HERD, o = STATIONEN.ofen, dx = STATIONEN.pass1.x - STATIONEN.luke1.x, B = PLAN.BEIGE;
    // Das Feuer: Flammen hinter dem Gitter der Feuertür, ein Schein davor, und wenn der Ofen glüht, schlagen sie oben um die Pfannen heraus
    const f = flammen(5, 0.4, 0.2); f.position.set(o.x, 0.31, H[3] + 0.012); k.add(f); const schein = new Mesh(new PlaneGeometry(0.5, 0.3), new MeshBasicMaterial({ color: 0xff7a1c, transparent: true, opacity: 0.5, depthWrite: false })); schein.position.set(o.x, 0.46, H[3] + 0.008); k.add(schein);
    const oben = ['pfanne1', 'pfanne2', 'caquelon'].filter((id) => STATIONEN[id]).map((id) => { const g = new Group(); for (let i = 0; i < 6; i++) { const z = flammen(1, 0, 0.2); z.position.set(Math.cos(i * 1.047) * 0.21, 0, Math.sin(i * 1.047) * 0.21); z.scale.setScalar(1.3); g.add(z); } g.position.set(STATIONEN[id].x, 0.795, STATIONEN[id].z); g.visible = false; k.add(g); return g; });
    w.huette = { saal: s, feuer: f, schein, oben, stufe: -1, scheite: [], kaese: null, brot: null, topf: null, toepfe: {}, glocken: [], glockeUhr: 9, gondeln: [], ab: -1, tag: -1 };
    // Die Scheite der Beige: unten vier, darauf drei, zuoberst zwei. Zu sehen sind so viele, wie da sind
    { let n = 0; for (const [reihe, zahl] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < zahl; i++) { const g = schatten(beigenScheit(n++)), mz = (B[1] + B[3]) / 2; g.position.set((B[0] + B[2]) / 2 - 0.02, 0.06 + 0.1 + reihe * 0.172, mz + (i - (zahl - 1) / 2) * 0.215); g.visible = false; k.add(g); w.huette.scheite.push(g); } }
    // Das Caquelon steht auf dem Ofen. Das Minispiel findet es wie jedes Gefäss (h: die Stücke darin)
    if (STATIONEN.caquelon) { const q = STATIONEN.caquelon, t = schatten(new CaquelonBild()); t.position.set(q.x, 0.795, q.z); k.add(t); w.huette.topf = t; w.gef.caquelon = { h: t.kaese, bild: t }; }
    if (STATIONEN.kaese) { const q = STATIONEN.kaese, g = schatten(kaeserad()); g.position.set(q.x, 0.752, q.z); g.rotation.y = 0.5; k.add(g); w.huette.kaese = g; }
    if (STATIONEN.brot) { const q = STATIONEN.brot, g = schatten(brotlaib()); g.position.set(q.x - 0.02, 0.752, q.z); g.rotation.y = -0.2; k.add(g); w.huette.brot = g; }
    // Die Kuhglocke: an einem Balken neben der Ausgabe. Von der Terrasse aus hängt sie auf der anderen Seite derselben Wand
    { const q = STATIONEN.glocke, a = kuhglocke(), b = kuhglocke(); a.position.set(RAUM.k.x1 - 0.004, q.h + 0.33, q.z); a.rotation.y = Math.PI; k.add(schatten(a)); b.position.set(RAUM.s.x0 + 0.004, q.h + 0.33, q.z); s.add(schatten(b)); w.huette.glocken = [a, b]; }
    // Die Gondel: eine auf der Terrasse, und dieselbe hinter den Fenstern der Küche (dort sieht sie nur, wer in der Ich-Sicht hinausschaut)
    for (const [raum, x] of [[s, 0], [k, dx]]) { const g = schatten(gondel()), h = new Group(); h.add(g); h.position.x = x; h.visible = false; raum.add(h); w.huette.gondeln.push({ h, g, kueche: raum === k }); }
  },
  uebernehmen(w, z) {
    const U = w.huette, o = z.gef.ofen; if (!U || !o) return;
    if (o.stufe !== U.stufe) { U.stufe = o.stufe; U.feuer.visible = o.stufe > 0; U.schein.visible = o.stufe > 0; U.schein.material.color.setHex(GLUT[o.stufe] || 0); U.schein.material.opacity = [0, 0.3, 0.5, 0.75][o.stufe]; for (const g of U.oben) g.visible = o.stufe === 3; }
    const n = z.gef.scheite?.n ?? 0; U.scheite.forEach((g, i) => { g.visible = i < n; });
    const fondue = z.karte?.includes('fondue') ?? true; if (U.kaese) U.kaese.visible = fondue; if (U.brot) U.brot.visible = fondue;
    if (U.topf) { const c = z.gef.caquelon; U.topf.visible = fondue && !!c; if (c && w.mini?.z !== 'caquelon') { const sig = JSON.stringify([c.teile, c.brot, c.geschieden]); if (U.topfSig !== sig) { U.topfSig = sig; U.topf.zeige({ art: 'caquelon', teile: [...c.teile, ...c.brot.map((t) => ({ ...t, p: [t.p[0] + KORB, t.p[1], t.p[2]] }))], geschieden: c.geschieden }); } } }
    // Leere Caquelons, die noch auf einem Tisch stehen
    for (const id of PLAN.TISCHE) { const t = z.tische[id], q = STATIONEN[id]; let b = U.toepfe[id]; if (!t?.topf) { if (b) b.visible = false; continue; } if (!b) { b = schatten(new CaquelonBild()); b.position.set(q.x, TISCH + 0.004, q.z - 0.06); b.zeige({ art: 'caquelon', teile: [], seite: q.x < PLAN.BAENKE[q.bank][0] ? 1 : -1 }); U.saal.add(b); U.toepfe[id] = b; } b.visible = true; }
  },
  schritt(w, dt, z, t) {
    const U = w.huette, G = datenVon(z.ort).GONDEL; if (!U) return;
    // Die Glocke schwingt aus
    U.glockeUhr += dt; const a = U.glockeUhr < 1.6 ? Math.sin(U.glockeUhr * 15) * 0.55 * (1 - U.glockeUhr / 1.6) : 0; for (const g of U.glocken) g.userData.glocke.rotation.z = a;
    // Die Gondel: Sie steigt aus dem Nebel (z.gondel.an: dann ist sie oben), bleibt in der Station und fährt wieder talwärts, wenn alle versorgt sind
    const c = z.gondel; let u = -1;
    if (c && G) u = Math.max(0, Math.min(1, 1 - (c.an - z.t) / G.vor)); else if (U.ab >= 0) { U.ab += dt / 15; u = 1 - U.ab; if (U.ab >= 1) U.ab = -1; }
    for (const o of U.gondeln) { o.h.visible = u >= 0 && (!o.kueche || w.ichSicht); if (!o.h.visible) continue; const [x, y, zz] = amSeil(u); o.g.position.set(x, y, zz); o.g.rotation.z = Math.sin(t * 1.3) * 0.035 + (u < 1 && u > 0 ? 0.03 : 0); o.g.rotation.x = Math.sin(t * 0.9 + 1) * 0.02; }
    if (w.raum !== 'k') return;
    // Das Feuer: je mehr Holz, desto höher. Glüht der Ofen, stieben Funken; geht es aus, raucht es nur noch
    const st = U.stufe; if (st > 0) { flackern(U.feuer, t, HOCH[st]); if (st === 3) { U.oben.forEach((g, i) => flackern(g, t + i, 1)); if (w.teilchen.rate('hfunken', 7, dt)) { const o = STATIONEN.ofen; w.teilchen.spritzer(o.x + (Math.random() - 0.5) * 0.4, 0.5, PLAN.HERD[3] + 0.06, 0xffa030, 1, 0.5, 0.02); } } }
    const o = STATIONEN.ofen; if (st === 0) w.teilchen.rauch('hofen', o.x, 0.62, PLAN.HERD[3] + 0.05, 0.25, dt); else if (st === 1 && w.teilchen.rate('hschwach', 0.5, dt)) w.teilchen.rauch('hofen', o.x, 0.62, PLAN.HERD[3] + 0.05, 0.5, dt);
    if (st === 3) w.teilchen.rauch('hheiss', o.x - 0.2, 0.85, o.z, 0.5, dt, true);
  },
  ereignis(w, m, stand) {
    const U = w.huette, z = stand?.z; if (!U) return;
    if (m.e === 'glocke') { U.glockeUhr = 0; const g = U.glocken[w.raum === 'k' ? 0 : 1], q = STATIONEN.glocke; w.teilchen.sterne(g.position.x + (w.raum === 'k' ? -0.24 : 0.24), q.h + 0.1, q.z, m.gut ? 8 : 3); }
    if (m.e === 'gondelWeg') U.ab = 0;
    if (m.e === 'nachgelegt' && w.raum === 'k') { const o = STATIONEN.ofen; w.teilchen.spritzer(o.x, 0.5, PLAN.HERD[3] + 0.06, 0xffa030, 14, 0.8, 0.02); }
    if (m.e === 'feuerAus' && w.raum === 'k') { const o = STATIONEN.ofen; w.teilchen.puff(o.x, 0.6, PLAN.HERD[3] + 0.1, 12); }
    if ((m.e === 'geschieden' || m.e === 'fondueRuft') && w.raum === 'k' && STATIONEN.caquelon) { const q = STATIONEN.caquelon; w.teilchen.puff(q.x, 0.95, q.z, m.e === 'geschieden' ? 10 : 4); }
    if (m.e === 'schwappt' || m.e === 'klebt') { const s = z?.sp[m.wer]; if (s && s.raum === w.raum) w.teilchen.spritzer(s.x, 0.25, s.z, 0xf0c850, m.e === 'klebt' ? 10 : 16, 0.7, 0.01); }
    if (m.e === 'ei' && w.raum === 'k' && STATIONEN[m.z]) { const q = STATIONEN[m.z]; w.teilchen.spritzer(q.x, 0.86, q.z, m.kaputt ? 0xf7a81c : 0xfbf7ea, m.kaputt ? 14 : 8, 0.6, 0.8); }
    if (m.e === 'antrag' || m.e === 'ja') { const f = w.gaeste.get(m.g); if (f?.visible && w.raum === 's') { if (m.e === 'ja') w.teilchen.sterne(f.position.x, 1.35, f.position.z, 16); else w.teilchen.spritzer(f.position.x, 1.3, f.position.z, 0xff6a8a, 12, 0.5, 0.9); } for (const id of [m.g, m.mit]) { const x = w.gaeste.get(id); if (x) x.freutBis = w.zeit + 3; } }
    if (m.e === 'gondelDa' && w.raum === 's') { const [x, y, zz] = amSeil(0.93); w.teilchen.sterne(x, y - 1.6, zz, 6); }
  },
};
