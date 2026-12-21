// Raststätte «Letzte Ausfahrt»: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Kaffeemaschine mit Tasse, die Zettel «ab morgen», der Reisecar vor dem Fenster und der Regen auf dem Parkplatz.
import { Group, Mesh, MeshBasicMaterial, MeshPhongMaterial, PlaneGeometry, CanvasTexture, InstancedMesh, BoxGeometry, CylinderGeometry, Object3D, SRGBColorSpace } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { STATIONEN, THEKE, RAUM } from '../../../gemeinsam/grundriss.js';
import { kaffeeVoll, steht } from '../../../gemeinsam/aktionen.js';
import { KAFFEE } from '../../../gemeinsam/daten.js';
import { bauen } from '../../stoffe.js';
import { kaffeetasse } from '../../geraete.js';
import { FARBE } from '../../teilchen.js';

const P2 = Math.PI / 2, STAHL = stoff(0xb9b4ad, { art: 'metall' }), DUNKEL = stoff(0x2a2624, { art: 'glanz' }), ROT = stoff(0xb53622, { art: 'glanz' }), WEISS = stoff(0xf1ede6, { art: 'glanz' }), GLAS = stoff(0x39515e, { art: 'glanz' }), REIFEN = stoff(0x1f1f22), hilf = new Object3D();
const KAFFEEBRAUN = 0x3a1f10;

/** Kaffeemaschine: Die Tasse steht unter dem Auslauf. userData: tasse (setze(voll)), lampe(farbe) */
function kaffeemaschine() {
  const g = new Group(); g.add(bauen((b) => {
    b.mit(STAHL).kasten(-0.21, 0, -0.17, 0.21, 0.045, 0.21, 0.01); b.mit(DUNKEL).kasten(-0.16, 0.045, 0.0, 0.16, 0.052, 0.19, 0); for (let i = 0; i < 6; i++) b.mit(STAHL).kasten(-0.15 + i * 0.055, 0.052, 0.01, -0.13 + i * 0.055, 0.056, 0.18, 0);
    b.mit(STAHL).kasten(-0.21, 0.045, -0.17, 0.21, 0.52, -0.02, 0.014); b.kasten(-0.21, 0.36, -0.17, 0.21, 0.52, 0.17, 0.016); b.mit(DUNKEL).kasten(-0.17, 0.4, 0.17, 0.17, 0.48, 0.176, 0.004);
    b.mit(STAHL).bei(0, 0.3, 0.09, () => b.zylinder(0.016, 0.022, 0.06, 8)); b.mit(ROT).bei(-0.11, 0.44, 0.176, () => { b.drehX(P2); b.dose(0.022, 0.018, 10, 0.005); });
    b.mit(WEISS).bei(0.14, 0.52, -0.06, () => { b.dose(0.05, 0.07, 10, 0.008); b.bei(0, 0.07, 0, () => b.dose(0.05, 0.07, 10, 0.008)); });      // Becher obendrauf, falls die Tasse fehlt (sie fehlt nie)
  }));
  const tasse = kaffeetasse(0), strahl = new Mesh(new BoxGeometry(0.012, 0.19, 0.012), new MeshBasicMaterial({ color: KAFFEEBRAUN })), l = new Mesh(new BoxGeometry(0.03, 0.03, 0.008), new MeshBasicMaterial({ color: 0x2a1512 }));
  tasse.position.set(0, 0.056, 0.09); tasse.rotation.y = -0.6; strahl.position.set(0, 0.2, 0.09); l.position.set(0.1, 0.44, 0.18); g.add(tasse, strahl, l); g.scale.setScalar(1.12);
  // Überlaufen: Ist die Tasse voll und läuft die Maschine weiter, rinnt Kaffee aussen an der Tasse hinunter, die Lache auf dem Tropfblech wird grösser und läuft vorne über auf die Theke
  const nass = new MeshPhongMaterial({ color: KAFFEEBRAUN, shininess: 140, specular: 0xb08a60 }), rinnsale = [0.2, 1.9, 3.3, 4.6].map((a, i) => { const d = new Group(), r = new Mesh(new BoxGeometry(0.011 + (i % 2) * 0.004, 1, 0.004).translate(0, -0.5, 0), nass); r.position.set(0, 0, 0.059); r.rotation.x = 0.065; d.add(r); d.rotation.y = a; d.position.set(0, 0.056 + 0.106, 0.09); d.visible = false; g.add(d); return r; });
  const lache = new Mesh(new CylinderGeometry(1, 1, 0.003, 22), nass), theke = new Mesh(new CylinderGeometry(1, 1, 0.003, 22), nass); lache.position.set(0, 0.057, 0.09); theke.position.set(0.02, 0.002, 0.27); theke.scale.set(1, 1, 0.75); lache.visible = theke.visible = false; g.add(lache, theke);
  const ueber = (v) => { const u = Math.max(0, Math.min(1, (v - 1) / (KAFFEE.ueber - 1))); rinnsale.forEach((r, i) => { r.parent.visible = u > i * 0.08; r.scale.y = Math.min(0.105, 0.02 + u * (0.32 - i * 0.05)); }); lache.visible = u > 0.05; lache.scale.set(0.06 + u * 0.12, 1, 0.06 + u * 0.1); const t = Math.max(0, (u - 0.45) / 0.55); theke.visible = t > 0; theke.scale.set(0.04 + t * 0.2, 1, 0.03 + t * 0.15); return u; };
  Object.assign(g.userData, { tasse, strahl, ueber, lampe: (f) => l.material.color.setHex(f) }); return g;
}
/** Handgeschriebener Zettel als Aufsteller, von beiden Seiten zu lesen */
export function zettel(zeilen) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const x = c.getContext('2d'); x.fillStyle = '#f5edd6'; x.fillRect(0, 0, 256, 144); x.strokeStyle = '#b53622'; x.lineWidth = 8; x.strokeRect(6, 6, 244, 132);
  x.fillStyle = '#8e2a1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 46px Georgia, serif'; x.fillText(zeilen[0], 128, 52); x.fillStyle = '#3a2a22'; x.font = '600 26px Georgia, serif'; x.fillText(zeilen[1], 128, 104);
  const bild = new CanvasTexture(c); bild.colorSpace = SRGBColorSpace; const m = new MeshBasicMaterial({ map: bild }), g = new Group();
  for (const s of [1, -1]) { const p = new Mesh(new PlaneGeometry(0.34, 0.19), m); p.position.set(0, 0.092, s * 0.035); p.rotation.set(s * -0.32, s > 0 ? 0 : Math.PI, 0, 'YXZ'); g.add(p); } return g;
}
/** Der Reisecar: weiss mit rotem Streifen, Nase nach −x. Er steht hinter dem Fenster und ist darum grob gebaut */
function reisecar() {
  const m = bauen((b) => {
    b.mit(WEISS).kasten(-4.4, 0.55, -1.2, 4.4, 3.25, 1.2, 0.16); b.mit(ROT).kasten(-4.42, 1.2, 1.2, 4.42, 1.5, 1.215, 0); b.kasten(-4.42, 0.55, 1.2, 4.42, 0.75, 1.215, 0);
    b.mit(GLAS).kasten(-4.2, 1.75, 1.2, 3.6, 2.85, 1.215, 0); b.kasten(-4.41, 1.6, -1.05, -4.39, 2.9, 1.05, 0); b.mit(WEISS); for (let i = 0; i < 7; i++) b.kasten(-3.2 + i * 1.05, 1.75, 1.214, -3.1 + i * 1.05, 2.85, 1.222, 0);
    b.mit(DUNKEL).kasten(3.7, 0.7, 1.2, 4.25, 2.9, 1.214, 0);      // Tür
    for (const x of [-3.0, 2.6, 3.4]) b.bei(x, 0.5, 0.95, () => { b.drehX(P2); b.mit(REIFEN).dose(0.5, 0.34, 12, 0.06); b.mit(STAHL).bei(0, 0.34, 0, () => b.dose(0.22, 0.02, 8, 0.004)); });
    for (const z of [-0.8, 0.8]) b.mit(stoff(0xfff1c0)).bei(-4.41, 0.95, z, () => { b.mass(0.2, 1, 1.6); b.kugel(0.11, 1, 0); });
  });
  for (const x of m.isGroup ? m.children : [m]) if (x.material) { x.material = x.material.clone(); x.material.emissive?.setHex(0x30363c); }      // draussen ist es grau und hell: Der Car leuchtet darum leicht von selbst
  return m;
}

const REGEN = 260;
export const AUSFAHRT = {
  einrichten(w, k, s) {
    const q = STATIONEN.kaffee, m = kaffeemaschine(); m.position.set(q.x, THEKE, q.z - 0.1); k.add(m); w.kaffee = m;
    // Was es erst ab der zweiten Schicht gibt, trägt bis dahin einen Zettel
    w.zettel = {}; for (const [id, text, dx, dz, dreh, y] of [['kaffee', ['DEFEKT', 'Techniker kommt morgen'], 0, 0.14, 0, THEKE + 0.01], ['wurst', ['LEER', 'Lieferung morgen'], 0.2, 0, P2, 0.865], ['kartoffelsalat', ['AUS', 'morgen wieder'], 0, 0, 0, 0.86]]) { const st = STATIONEN[id], z = zettel(text); z.position.set(st.x + dx, y, st.z + dz); z.rotation.y = dreh; k.add(z); w.zettel[id] = z; }
    // Der Reisecar wartet rechts ausser Sicht und fährt vor, wenn er angekündigt ist
    w.car = reisecar(); w.car.position.set(22, -0.02, RAUM.s.z0 - 5.6); s.add(w.car); w.carTempo = 0;
    w.regen = new InstancedMesh(new BoxGeometry(0.012, 0.34, 0.012), new MeshBasicMaterial({ color: 0xc9d8e2, transparent: true, opacity: 0.5 }), REGEN); w.regen.frustumCulled = false; s.add(w.regen);
    w.tropfen = Array.from({ length: REGEN }, (_, i) => ({ x: -9 + ((i * 7.31) % 20), z: RAUM.s.z0 - 0.5 - ((i * 3.77) % 9), y: (i * 1.93) % 4.2, v: 7.5 + (i % 5) * 0.6 }));
    // Titelbild: Dort schaut man von vorne über die Wände hinweg in den Raum. Eine Decke schliesst ihn, knapp unter der Oberkante der Wände (in der Ich-Sicht ist sie gebacken, im Blick von oben wäre sie im Weg)
    w.titelDecke = new Mesh(new PlaneGeometry(RAUM.s.x1 - RAUM.s.x0 + 1.2, 12), new MeshBasicMaterial({ color: 0xcdc1a8 })); w.titelDecke.rotation.x = P2; w.titelDecke.position.set((RAUM.s.x0 + RAUM.s.x1) / 2, 3.11, RAUM.s.z0 + 5.4); w.titelDecke.visible = false; s.add(w.titelDecke);
  },
  uebernehmen(w, z) { for (const id in w.zettel) w.zettel[id].visible = !steht(z, id); },
  schritt(w, dt, z, t) {
    const g = z.gef.kaffee, m = w.kaffee, da = steht(z, 'kaffee'); m.userData.tasse.visible = da && !!g?.tasse; const voll = da && g?.tasse ? kaffeeVoll(g, z.t) : 0, laeuft = voll > 0 && !g.ueber && voll < KAFFEE.ueber;
    if (m.userData.tasse.visible) m.userData.tasse.userData.setze(voll); m.userData.strahl.visible = laeuft; m.userData.lampe(!da ? 0x2a1512 : !g?.tasse ? 0x58e06a : voll > KAFFEE.gut[1] ? (Math.sin(t * 14) > 0 ? 0xff3a22 : 0x4a1410) : voll >= KAFFEE.gut[0] ? 0x58e06a : 0xffa02a);
    if (w.raum === 'k' && laeuft && w.teilchen.rate('kaffee', 5, dt)) w.teilchen.rauch('kaffee', m.position.x, THEKE + 0.2, m.position.z + 0.1, 0.5, dt);
    const u = m.userData.ueber(voll); if (w.raum === 'k' && u > 0 && laeuft && w.teilchen.rate('kaffeeRinnt', 7, dt)) w.teilchen.spritzer(m.position.x + (Math.random() - 0.5) * 0.12, THEKE + 0.17, m.position.z + 0.06 + Math.random() * 0.08, KAFFEEBRAUN, 1, 0.25);      // es tropft über den Rand
    if (w.raum !== 's') return; w.titelDecke.visible = !!w.titel;
    // Reisecar: fährt von rechts vor, bleibt, solange jemand von ihm im Haus ist, und fährt nach links weg
    const c = w.car, ziel = z.car ? 3.4 : w.carWar ? -34 : 22; if (z.car) w.carWar = true; else if (c.position.x <= -30) { w.carWar = false; c.position.x = 22; }
    const weg = ziel - c.position.x, soll = Math.max(-9, Math.min(9, weg * 1.4)); w.carTempo += (soll - w.carTempo) * Math.min(1, dt * 2.2); c.position.x += w.carTempo * dt; c.position.y = -0.02 + (Math.abs(w.carTempo) < 0.3 ? Math.sin(t * 9) * 0.006 : 0); c.visible = c.position.x < 21 && c.position.x > -29;
    // Regen
    const R = w.regen; for (let i = 0; i < REGEN; i++) { const p = w.tropfen[i]; p.y -= p.v * dt; if (p.y < 0) p.y += 4.2; hilf.position.set(p.x + p.y * 0.06, p.y, p.z); hilf.rotation.z = -0.06; hilf.updateMatrix(); R.setMatrixAt(i, hilf.matrix); } R.instanceMatrix.needsUpdate = true;
  },
  ereignis(w, m) {
    const q = STATIONEN.kaffee, T = w.teilchen;
    if (m.e === 'kaffeeUeber' && w.raum === 'k') T.spritzer(q.x, THEKE + 0.12, q.z + 0.05, KAFFEEBRAUN, 16, 0.7);
    if (m.e === 'schluerf') { const f = w.figuren.get(m.wer); if (f) f.freutBis = w.zeit + 1.4; }
    if (m.e === 'car') w.wackel = Math.max(w.wackel, 0.25);
    void FARBE;
  },
};
