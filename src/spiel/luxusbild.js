// Luxus im Bild (die Regeln stehen in gemeinsam/luxus.js): der goldene Wagen mit der Hummerkiste, der Hummer, der auf dem Teller sitzt und frisst, der Trüffelhobel über allem, was schwarz geworden ist,
// und die kleinen goldenen Schilder, um wie viel es gerade teurer ist. Den Hummer am Teller zeichnet das Tellerbild selbst (essen.js, krebsAn): So sitzt er am Pass, in der Hand, vor dem Gast und in der Zeitung.
// Die Bühne (welt.js) ruft einrichten, schritt, ereignis und leeren, haupt.js ruft schilder.
import { Euler, Group, Quaternion, Vector3 } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { PLAN, STATIONEN } from '../gemeinsam/grundriss.js';
import { ZUTATEN } from '../gemeinsam/daten.js';
import { hatHaube } from '../gemeinsam/haube.js';
import { hatHummer, hummerDaheim, hummerHeim, luxusMal, trueffelMal, krebsSitz } from '../gemeinsam/luxus.js';
import { hatGeraet } from '../gemeinsam/aktionen.js';
import { regeln } from '../gemeinsam/orte/index.js';
import { Hummer } from './figuren.js';
import { KREBSE } from './essen.js';
import { bauen } from './stoffe.js';
import { ding } from './edel/dinge.js';
import { FARBE } from './teilchen.js';

const DECK = 0.802, STROH = 0.085, HAENGT = 1.62, v = new Vector3(), v2 = new Vector3(), q1 = new Quaternion(), q2 = new Quaternion(), e1 = new Euler(), mal = (m) => `× ${m.toFixed(1)}`;
/** Sieht man es gerade? (Es hängt irgendwo in der Bühne, und nichts darüber ist ausgeblendet) */
export const zuSehen = (o, szene) => { let x = o; for (; x.parent; x = x.parent) if (!x.visible) return false; return x === szene; };

export class Luxusbild {
  constructor(welt) { this.welt = welt; this.t = 0; this.fall = 0; this.takt = 0; this.wagen = this.hobel = null; }
  leeren() { KREBSE.clear(); this.wagen = this.hobel = this.kette = null; }
  /** Nach jedem Umzug: der Wagen, wo der Grundriss einen Platz dafür hat (STATIONEN.luxus), und der Hobel, wo es Fett und Pfannen gibt. PLAN.HOBEL sagt, wo er an seiner goldenen Kette über dem Herd hängt: [x, z, wie hoch die Kette festgemacht ist, 1: Er schaut nach rechts] */
  einrichten(k) {
    const q = STATIONEN.luxus;
    if (q) {
      const g = (this.wagen = new Group()), w = ding('luxus/wagen'), tier = (this.tier = new Hummer()); this.kiste = new Group(); this.kiste.position.y = DECK; tier.children[0].visible = false; tier.scale.setScalar(0.6); this.kiste.add(ding('luxus/kiste'), tier); this.kiste.visible = false;
      if (q.breit) w.scale.x = q.breit; g.position.set(q.x, 0, q.z); g.rotation.y = q.dreh || 0; g.add(w, this.kiste); k.add(g);
    }
    if (regeln(PLAN.id).laden.includes('hobel')) { const h = (this.hobel = new Group()); this.knolle = ding('luxus/trueffel'); h.add(ding('luxus/hobel'), this.knolle); h.visible = false; k.add(h); this.an = 0; const [hx, hz, oben] = PLAN.HOBEL, lang = oben - HAENGT - 0.17; this.kette = bauen((b) => { b.mit(stoff(0xe3ac35, { art: 'metall' })); for (let i = 0; i * 0.036 < lang; i++) b.bei(0, HAENGT + 0.17 + i * 0.036, 0, () => { b.drehY(i % 2 ? Math.PI / 2 : 0); b.rohr([[0, 0, 0], [0.009, 0.012, 0], [0.009, 0.032, 0], [0, 0.044, 0], [-0.009, 0.032, 0], [-0.009, 0.012, 0], [0, 0, 0]], 0.0032, 4, false); }); }, false); this.kette.position.set(hx, 0, hz); this.kette.visible = false; k.add(this.kette); }
  }
  schritt(dt, z, stand) {
    this.t += dt; const t = this.t, h = z.hummer;
    for (const b of KREBSE) { let x = b; while (x.parent) x = x.parent; if (!x.isScene) KREBSE.delete(b); else b.krebsSchritt(dt); }      // weggeräumte Teller vergessen
    if (this.wagen) {
      const zu = h.kiste > 0, da = hatHummer(z) && hummerHeim() === 'luxus' && (!zu || !!h.da), K = this.kiste, eng = hatHaube(z); if (da && !K.visible) this.fall = zu ? 1 : 0; K.visible = da; K.position.x = eng ? (STATIONEN.luxus.breit ? -0.11 : -0.27) : 0;      // Neben der Silberhaube steht sie quer: Sonst steckten die beiden ineinander
      if (da) { this.fall = Math.max(0, this.fall - dt * 2.6); const f = this.fall, u = zu ? Math.min(1, Math.max(0, 1 - (h.kiste - stand.z.t) / 8)) : 0, r = zu ? 0.35 + u : 0; K.position.y = DECK + f * f * 1.6 + Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 2.3)) * 0.035 * r; K.rotation.set(Math.sin(t * 31) * 0.03 * r, (eng ? -Math.PI / 2 : 0) + Math.sin(t * 7) * 0.05 * r, Math.sin(t * 27) * 0.05 * r); }
      this.tier.visible = da && (zu || hummerDaheim(z)); if (this.tier.visible) this.tier.schritt(dt, { x: 0, y: zu ? STROH - 0.055 : STROH, z: 0, w: 1.45 + Math.sin(t * 0.5) * 0.12, g: zu ? 1 : 0 });
    }
    if (this.hobel) this.hobeln(dt, z, t);
  }
  /** Der Hobel hängt an seiner goldenen Kette über dem Herd, damit jeder sieht, was er gekauft hat. Und er lebt: Sobald im Fett etwas schwarz ist, kommt er herbei und hobelt darüber */
  hobeln(dt, z, t) {
    if ((this.takt -= dt) < 0) { this.takt = 0.2; this.schwarz = null; if (hatGeraet(z, 'hobel') && this.welt.raum === 'k') for (const id of PLAN.HEISS) { const g = z.gef[id]; if (g?.teile?.length && !(g.feuer > 0) && this.welt.mini?.z !== id) { const m = trueffelMal(z, g.teile); if (m > 1 && !(this.schwarz?.m > m)) this.schwarz = { id, m }; } } }
    const S = this.schwarz, H = this.hobel; this.an += ((S ? 1 : 0) - this.an) * Math.min(1, dt * 7); H.visible = this.kette.visible = hatGeraet(z, 'hobel') && !this.welt.mini; if (!H.visible) return; if (S) { const q = STATIONEN[S.id]; this.wo = [q.x, q.h + 0.62, q.z]; } const [hx, hz, , rechts] = PLAN.HOBEL; this.wo ||= [hx, HAENGT, hz];
    const [x, y, zz] = this.wo, a = this.an, hin = Math.sin(t * 13) * a, weit = Math.sin(a * Math.PI) * 0.1; H.scale.setScalar(1.35 - 0.35 * a); H.position.set(hx, HAENGT, hz).lerp(v2.set(x, y + Math.sin(t * 2.6) * 0.025, zz), a); H.position.y += weit; q1.setFromEuler(e1.set(0, rechts ? Math.PI : Math.PI / 2, Math.PI / 2 + Math.sin(t * 1.7) * 0.05, 'YXZ')); q2.setFromEuler(e1.set(0.5, Math.sin(t * 1.1) * 0.3, 0.12, 'XYZ')); H.quaternion.slerpQuaternions(q1, q2, a); this.knolle.visible = a > 0.05; this.knolle.position.set(-0.065 + 0.03 * hin, 0.018, 0);      // über der Klinge, nicht über dem Griff
    this.knolle.rotation.y = t * 2;
    if (S && a > 0.6 && dt > 0 && this.welt.teilchen.rate('hobel', 9, dt)) this.welt.teilchen.spritzer(x + (Math.random() - 0.5) * 0.12, y - 0.06, zz + (Math.random() - 0.5) * 0.12, Math.random() < 0.5 ? 0x2b1d12 : 0xd8c39a, 1, 0.25);
  }
  /** Was in der Küche schon mehr wert ist, als es aussieht: am Pass und im Fett */
  schilder(l, z) {
    if (this.welt.raum !== 'k') return; const s = krebsSitz(false), da = (id, q, hoch, m, text = '', weg = 0) => l.push({ id: 'mal' + id, p: this.welt.schirm(q.x - s[0] * weg, q.h + hoch, q.z - s[1] * weg), klasse: 'feil-mal', text: text + mal(m) });
    for (const id of PLAN.PASS) { const t = z.gef[id]?.teller, q = STATIONEN[id]; if (t?.teile?.length) { const m = luxusMal(z, t); if (m > 1.001) da(id, q, 0.06, m, '', 0.36); } } if (this.schwarz) da(this.schwarz.id, STATIONEN[this.schwarz.id], 0.76, this.schwarz.m, 'Trüffel ');
  }
  ereignis(m) {
    const welt = this.welt, T = welt.teilchen, ton = welt.draht?.ton, q = STATIONEN[m.z]; if (!ton) return;
    switch (m.e) {
      case 'happs': case 'krebs': case 'umgestiegen': case 'leer': {
        let da = null; for (const b of KREBSE) { if (m.e === 'happs' && b.tier) b.tier.beisst = 1; if (!da && zuSehen(b, welt.szene)) da = b.getWorldPosition(v.clone()); } const laut = da ? 1 : 0.45;
        if (m.e === 'happs') { ton.klang('knabber', laut); if (m.gross) ton.klang('schnapp', laut * 0.7); if (da) T.spritzer(da.x, da.y + 0.1, da.z, ZUTATEN[m.was]?.gar ?? 0xe0b060, m.gross ? 16 : 9, 0.7); } else if (m.e === 'leer') { ton.klang('hicks', laut); if (m.kunst) ton.klang('gong', 0.8); } else { ton.klang('plumps', laut * 0.8); ton.klang('sternplus', 0.35); if (da) T.sterne(da.x, da.y + 0.3, da.z, 9); } break;
      }
      case 'gezwickt': { ton.klang('schnapp'); ton.klang('kreisch', 0.7); const f = welt.gaeste.get(m.g); if (f?.visible) { f.panikBis = welt.zeit + 1.3; T.sterne(f.position.x, 1.3, f.position.z, 12, FARBE.ROT); welt.wackel = Math.max(welt.wackel, 0.4); } break; }
      case 'lieferung': if (m.was === 'kiste') setTimeout(() => { ton.klang('plumps'); ton.klang('klopf', 0.8); if (welt.raum === 'k' && q) { T.puff(q.x, 0.85, q.z, 14, FARBE.HELL, 1); welt.wackel = Math.max(welt.wackel, 0.45); } }, 380); break;
      case 'kisteAuf': ton.klang('bonk'); if (welt.raum === 'k' && q) { T.puff(q.x, 1, q.z, 16, FARBE.HELL, 1.2); T.spritzer(q.x, 1, q.z, 0xe6cf9a, 26, 1.3); } break;
      case 'hummerHeim': ton.klang('legt', 0.6); break;
    }
  }
}
