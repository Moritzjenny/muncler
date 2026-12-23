// Lagerhalle (Version 17): was sich dort ändert und darum nicht im gebackenen Raum steckt: die Geräte in ihren Fächern und auf dem Wagen, die Tafeln mit Umriss und
// Preis, die leuchtenden Felder auf dem Wagen, die Postkarten (mit Preisschild oder Stempel) und die vier Lampen der Einsatztafel. Regeln: gemeinsam/lager.js, Raum: raum/lager.js.
import { Color, Group, Matrix4, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace, TextureLoader } from 'three';
import { FARBEN, GERAETE } from '../../../gemeinsam/daten.js';
import { LEITER } from '../../../gemeinsam/orte/index.js';
import { BRETT_X, FAECHER, FACH_VON, WAGEN, TOR, geraetOrt, tafelOrt } from '../../../gemeinsam/orte/lager.js';
import { aufPlatz, passtHin } from '../../../gemeinsam/lager.js';
import { gehoert, preis } from '../../../gemeinsam/anzahlung.js';
import { geraetBild } from '../../geraete.js';
import { ding } from '../../edel/dinge.js';
import { FARBE } from '../../teilchen.js';
import { mannschaft } from '../../halle.js';
import { Blatt, FELD, blattBild, druck } from './blatt.js';
import { WAND, pinnwand, wandBild } from '../../kundschaft.js';
import { stoff } from '../../../gemeinsam/bau.js';
import { bauen } from '../../stoffe.js';

const lage = new Object3D(), HILF = new Matrix4(), HELL = new Color(1, 1, 1), BLASS = new Color(0.62, 0.6, 0.56), GOLDEN = new Color(1, 0.8, 0.3), GEDRUCKT = new Color(0.86, 0.84, 0.8), FREMD = new Color(0.5, 0.5, 0.48);
/** Lage eines Schilds als Matrix: Ort, Drehung um die Hochachse, nach hinten geneigt; dx, dy, dz: von dort aus verschoben (in seiner eigenen Richtung) */
function schild(x, y, z, dreh = 0, neig = 0, dx = 0, dy = 0, dz = 0) { lage.position.set(x, y, z); lage.rotation.set(-neig, dreh, 0, 'YXZ'); lage.updateMatrix(); return new Matrix4().copy(lage.matrix).multiply(HILF.makeTranslation(dx, dy, dz)); }
/** Tafel: so gross ist das Bild darauf, und so hoch liegt seine Mitte über der Unterkante */
const TAFEL = [0.54, 0.324], MITTE = 0.19;
/** Einsatztafel: Mitte und Grösse der acht Postkarten (vier nebeneinander, zwei übereinander), davor die vier Lampen */
const BRETT = { x: BRETT_X, z: TOR + 0.036, b: 0.46, h: 0.3, feld: (i) => [BRETT.x + ((i % 4) - 1.5) * 0.535, i < 4 ? 1.555 : 1.165], lampen: 0.83 };
let postkarten = null;
/** Die acht Postkarten. Was euch gehört, trägt den Stempel, am Rest hängt ein Preisschild, und es leuchtet, sobald das Geld reicht. H.knall: Ein Stempel ist noch in der Luft (1: weit über der Karte, 0: drauf) */
function karten(H, z) {
  LEITER.forEach((o, i) => {
    const [x, y] = BRETT.feld(i), jetzt = o.id === z.ziel, unser = gehoert(z, o.id), g = jetzt ? 1.16 : 1, vorn = BRETT.z + (jetzt ? 0.022 : 0.006), luft = unser && H.knall?.ort === o.id ? H.knall.t : 0, m = schild(x, y, vorn).multiply(HILF.makeRotationZ(jetzt ? 0 : ((i * 37) % 5 - 2) * 0.012)); H.post.setze(o.id, m, BRETT.b * g, BRETT.h * g, [i % 4, i < 4 ? 0 : 1, 1, 1], jetzt ? HELL : unser ? GEDRUCKT : FREMD);
    const s = (1 + luft * 1.8) * g, q = unser ? schild(x + 0.06 * g, y + 0.055 * g, vorn + 0.008 + luft * 0.25).multiply(HILF.makeRotationZ(0.19 + luft * 0.4)) : schild(x + 0.1 * g, y - 0.095 * g, vorn + 0.008).multiply(HILF.makeRotationZ(-0.05)); H.blatt.setze('f' + i, q, (unser ? 0.32 : 0.25) * s, (unser ? 0.102 : 0.095) * s, unser ? FELD.unser : FELD['a' + o.id], unser || z.kasse >= preis(o.id) ? HELL : BLASS);
  }); H.post.fertig(); H.blatt.fertig();
}

export const LAGER = {
  einrichten(w, k) {
    const H = (w.halle = { stueck: {}, tafel: {}, sig: '', karten: '', lampen: [], felder: [], leer: null, knall: null });
    for (const g in FACH_VON) { const o = geraetBild(g); o.userData.anziehen?.(w.r); o.visible = false; o.traverse((x) => { x.castShadow = true; }); k.add(o); H.stueck[g] = { o, wo: undefined, fall: 0 }; }
    // Gedrucktes: die 18 Tafeln, Preisschilder, Nummern mit Haken, goldene Wagennummern. Die Tafel unter dem Umriss (Emaille mit vier Schrauben) ist ein Ding; steht das Gerät da, ist sie weg
    H.blatt = new Blatt(druck(blattBild(matchMedia('(pointer: coarse)').matches)), 96); k.add(H.blatt);
    for (const f of FAECHER) { const T = tafelOrt(f); if (f.imRaum) H.tafel[f.geraet] = {}; else if (f.geraet && !f.lehnt) { const t = ding('lager/schild'); t.position.set(T.x, T.y, T.z); t.rotation.set(-T.neig, T.dreh, 0, 'YXZ'); k.add(t); H.tafel[f.geraet] = t; } else H.blatt.setze('t' + f.nr, schild(T.x, T.y, T.z, T.dreh, T.neig, 0, MITTE, 0.013), ...TAFEL, FELD['t' + f.nr]); }
    WAGEN.x.forEach((x, i) => H.blatt.setze('w' + i, schild(x, WAGEN.deck - 0.055, WAGEN.z + WAGEN.tiefe / 2 + 0.012), 0.1, 0.1, FELD['g' + (i + 1)]));
    // Leuchtende Felder: dahin darf, was man gerade trägt
    for (const x of WAGEN.x) { const f = new Group(), m = new MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.8, depthWrite: false }); for (const [a, b, c, d] of [[0, -0.31, 0.7, 0.045], [0, 0.31, 0.7, 0.045], [-0.33, 0, 0.045, 0.6], [0.33, 0, 0.045, 0.6]]) { const q = new Mesh(new PlaneGeometry(c, d), m); q.rotation.x = -Math.PI / 2; q.position.set(a, 0, b); f.add(q); } f.position.set(x, WAGEN.deck + 0.008, WAGEN.z); f.visible = false; k.add(f); H.felder.push(f); }
    // Einsatztafel: Postkarten (ein Bild mit allen acht) und Lampen
    postkarten ||= new TextureLoader().load('/postkarten.webp', (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; }); postkarten.colorSpace = SRGBColorSpace;
    H.post = new Blatt(druck(postkarten), LEITER.length); H.post.masse = [4, 2]; k.add(H.post);
    for (let i = 0; i < 4; i++) { const l = new Mesh(new SphereGeometry(0.052, 18, 12), new MeshBasicMaterial({ color: 0x3a3a30 })); l.position.set(BRETT.x + (i - 1.5) * 0.24, BRETT.lampen, BRETT.z + 0.02); k.add(l); H.lampen.push(l); }
    // Hinter der Theke hängt die Kundschaft: alle, die beim Feilschen einmal umgefallen sind. Die Bilder liegen im Browser und kommen gleich nach
    const wand = new Blatt(druck(wandBild()), 1), W = [3.3, 1.43, TOR + 0.045], leiste = bauen((b) => b.mit(stoff(0x6b3d1c)).rahmen(-WAND.b / 2 - 0.032, -WAND.h / 2 - 0.032, WAND.b / 2 + 0.032, WAND.h / 2 + 0.032, 0, 0.045, 0.035)); wand.masse = [1, 1]; wand.setze('wand', schild(...W), WAND.b, WAND.h, [0, 0, 1, 1]); wand.fertig(); leiste.position.set(...W); k.add(wand, leiste); pinnwand(w.kundschaft, wandBild());
  },
  uebernehmen(w, z) {
    const H = w.halle, L = z.lager; if (!L) return; const B = H.blatt;
    for (const g in H.stueck) {
      const q = H.stueck[g], f = FACH_VON[g], wo = L[g], T = tafelOrt(f), G = geraetOrt(f); if (H.tafel[g]) H.tafel[g].visible = wo !== 'fach';
      if (wo !== q.wo) { const da = wo === 'fach' || Number.isInteger(wo); if (da && q.wo !== undefined) q.fall = 0.34; q.wo = wo; q.o.visible = da; if (wo === 'fach') { q.o.position.set(G.x, G.y, G.z); q.o.rotation.set(0, G.dreh, -(G.neig || 0), 'ZYX'); } else if (da) { q.o.position.set(WAGEN.x[wo], WAGEN.deck + 0.004, WAGEN.z); q.o.rotation.set(0, 0, 0); } q.boden = q.o.position.y; }
      // Tafel mit Umriss, solange das Gerät nicht dasteht; ist es heute dabei, hängt daran die goldene Nummer seines Platzes. Am Brett darunter: der Preis, und wenn es da steht, Nummer und grüner Haken
      const da = wo === 'fach', regal = f.y > 0.2, kante = schild(Math.sign(f.x) * (regal ? 3.87 : 3.925), regal ? f.y - 0.052 : f.y - 0.06, f.z, -Math.sign(f.x) * Math.PI / 2, 0.25); B.setze('t' + f.nr, schild(T.x, T.y, T.z, T.dreh, T.neig, 0, MITTE, 0.013), ...TAFEL, da && !f.lehnt ? null : FELD['t' + f.nr], wo === undefined ? HELL : BLASS);
      B.setze('p' + f.nr, kante, 0.33, 0.126, wo === undefined ? FELD['p' + f.nr] : null, z.kasse >= GERAETE[g].preis ? HELL : BLASS);
      B.setze('g' + f.nr, schild(T.x, T.y, T.z, T.dreh, T.neig, 0.17, 0.1, 0.03), 0.2, 0.2, Number.isInteger(wo) ? FELD['g' + (wo + 1)] : null);
      B.setze('n' + f.nr, kante, 0.21, 0.11, da ? FELD['n' + f.nr] : null);
    }
    B.fertig(); { const sig = [z.ziel, z.bezahlt, ...LEITER.map((o) => z.kasse >= preis(o.id))].join(); if (sig !== H.karten) { H.karten = sig; karten(H, z); } }
  },
  schritt(w, dt, z, t, stand, ich) {
    const H = w.halle; if (!z.lager) return; if (H.knall && gehoert(z, H.knall.ort)) { H.knall.t = Math.max(0, H.knall.t - dt * 4); karten(H, z); if (!H.knall.t) H.knall = null; }
    for (const g in H.stueck) { const q = H.stueck[g]; if (q.fall <= 0) continue; q.fall = Math.max(0, q.fall - dt); const u = q.fall / 0.34; q.o.position.y = q.boden + (u > 0.35 ? ((u - 0.35) / 0.65) ** 2 * 0.22 : Math.sin((u / 0.35) * Math.PI) * 0.03); }      // es wird hingestellt: das letzte Stück fällt es und federt nach
    const h = stand.selbst?.hand, traegt = h?.art === 'geraet' && passtHin(z, h.was); H.felder.forEach((f, i) => { f.visible = traegt && !aufPlatz(z, i); if (f.visible) f.children[0].material.opacity = 0.55 + 0.4 * Math.sin(t * 5 + i * 0.5); });
    const l = mannschaft(stand, ich); H.lampen.forEach((m, i) => { const s = l[i]; m.visible = !!s; if (s) { m.material.color.setHex(FARBEN[s.farbe].schuerze); if (s.bereit) m.material.color.lerp(GOLDEN, 0.25 + 0.2 * Math.sin(t * 4)).multiplyScalar(1.5); else m.material.color.multiplyScalar(0.28); } });
  },
  ereignis(w, m) {
    const H = w.halle, T = w.teilchen, q = H?.stueck[m.geraet || m.was];
    if ((m.e === 'geladen' || m.e === 'steht' || m.e === 'gekauft') && q) { const p = m.e === 'geladen' ? { x: WAGEN.x[m.i], y: WAGEN.deck, z: WAGEN.z } : geraetOrt(FACH_VON[m.geraet || m.was]); T.puff(p.x, p.y + 0.05, p.z, m.wurf ? 14 : 6, FARBE.HELL, m.wurf ? 1 : 0.6); if (m.e === 'gekauft') T.spritzer(p.x, p.y + 0.3, p.z, 0xf6c33a, 18, 1); if (m.wurf) w.wackel = Math.max(w.wackel, 0.25); }
    if (m.e === 'angezahlt' && H) { const [x, y] = BRETT.feld(LEITER.findIndex((o) => o.id === m.ort)); H.knall = { ort: m.ort, t: 1 }; T.puff(x, y, BRETT.z + 0.1, 10, FARBE.HELL, 0.8); T.spritzer(x, y, BRETT.z + 0.12, 0xf6c33a, 34, 1.3); w.wackel = Math.max(w.wackel, 0.2); }
    if (m.e === 'geraetBoden') { T.puff(m.x, 0.06, m.z, 12, FARBE.HELL, 0.9); w.wackel = Math.max(w.wackel, 0.2); }
  },
  /** Über wem ein Haken schwebt, der ist bereit */
  schilder(w, l, stand, kopfOrt) { if (stand.z.phase !== 'warten') return; for (const s of mannschaft(stand, w.draht.ich)) { const f = w.figuren.get(s.id); if (!s.bereit || !f?.visible || s.id === w.draht.ich.id) continue; const p = kopfOrt(f, 2.05); if (p) l.push({ id: 'b' + s.id, p, klasse: 'zeichen ruhig', zeichen: 'haken' }); } },
};
