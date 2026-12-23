// «Gruss aus der Küche» im Bild (Regeln: src/gemeinsam/gruss.js): wie der Abzug schlürft, wie es über die Decke poltert und alle Köpfe mitgehen, nur einer nicht, wie es ihm auf den Kopf fällt und was er damit macht.
// Damit alle dasselbe im selben Augenblick sehen, geht unter der Uhr das kleine Bild auf (eckbild.js), sobald es still wird: Da sitzt er noch und ahnt nichts.
// Die Bühne (welt.js) ruft haltung und nach für jeden Gast, koch für jeden Koch, schritt in jedem Bild, ereignis und leeren; die Pfanne (pfannenwurf.js) ruft schlucken.
import { Box3, Group, Quaternion, Raycaster, Vector3 } from 'three';
import { PLAN, STATIONEN, vorTuer } from '../gemeinsam/grundriss.js';
import { datenVon } from '../gemeinsam/orte/index.js';
import { drehe, flach, koerper } from '../gemeinsam/form.js';
import { stueckNetz } from './essen.js';
import { abzugbild } from './abzugbild.js';
import { armLang } from './feilbild.js';
import { FARBE } from './teilchen.js';

// Was hier ausgeführt wird (export), braucht auch die Essensschlacht (schlachtbild.js).
const A = new Vector3(), B = new Vector3(), H = new Vector3(), q = new Quaternion(), UNTEN = new Vector3(0, -1, 0), KISTE = new Box3(), strahl = new Raycaster(), HALS = 0.47;      // HALS: so hoch sitzt der Kopf im Rumpf (figuren.js)
export const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, klemme = (x, a, b) => Math.max(a, Math.min(b, x)), dreh = (w) => Math.atan2(Math.sin(w), Math.cos(w)), Z = (a, b) => a + Math.random() * (b - a);
export const weg = (m) => { m.removeFromParent(); m.traverse((o) => { if (o.geometry && !o.geometry.userData.geteilt) o.geometry.dispose(); }); };
/** Der Ort nach dem Anteil u des Wegs, den es durchs Rohr nimmt */
function laengs(wege, u) { let s = klemme(u, 0, 1) * wege.reduce((a, w) => a + w.l, 0); for (const w of wege) { if (s <= w.l || w === wege.at(-1)) { const v = klemme(s / w.l, 0, 1); return { raum: w.raum, x: w.von[0] + (w.nach[0] - w.von[0]) * v, z: w.von[1] + (w.nach[1] - w.von[1]) * v }; } s -= w.l; } return null; }
/** Derselbe Ort in den Massen des anderen Raums: durch die Durchreiche versetzt, sonst ist es die Tür */
export const drueben = (o, raum) => { if (o.raum === raum) return o; const D = PLAN.DURCH; if (!D) return { ...vorTuer(raum), raum }; const d = raum === 's' ? -D.d : D.d; return { raum, x: o.x + (D.a === 'x' ? d : 0), z: o.z + (D.a === 'z' ? d : 0) }; };
/** So hoch ist sein Scheitel über dem Hals, mit Hut und Frisur (einmal gemessen) */
export function scheitel(f) {
  if (f.scheitel !== undefined) return f.scheitel; f.updateMatrixWorld(true); let y = 0.3; for (const [x, z] of [[0, 0], [0.07, 0], [-0.07, 0], [0, 0.07], [0, -0.07]]) { f.kopf.localToWorld(A.set(x, 1.6, z)); f.kopf.localToWorld(B.set(x, 0, z)); strahl.set(A, B.sub(A).normalize()); const da = strahl.intersectObject(f.kopf, true)[0]; if (da) y = Math.max(y, f.kopf.worldToLocal(H.copy(da.point)).y); } return (f.scheitel = y);
}
/** Auf der flachen Seite: Ein halber Erdapfel liegt auf der Schnittfläche, wie ein Hütchen */
function liegend(t) { const q = flach(t), k = koerper(t), m = drehe(q, k.mitte)[1], [a, b] = [Infinity, -Infinity].map((s, i) => { let y = s; for (const f of k.flaechen) for (const p of f.p) y = Math[i ? 'max' : 'min'](y, drehe(q, p)[1]); return y; }); return m > (a + b) / 2 + 0.001 ? new Quaternion(1, 0, 0, 0).multiply(new Quaternion(...q)) : new Quaternion(...q); }
/** Die Stücke aufeinandergelegt, zuunterst das erste. Ein Kind hat einen kleineren Kopf, das Schnitzel bleibt gleich gross */
export function stapel(teile, gross) {
  const G = new Group(); let y = 0; for (const [i, t] of teile.entries()) { const m = stueckNetz(t, true), h = new Group(); m.quaternion.copy(liegend(t)); h.add(m); h.rotation.y = i * 1.9 + 0.4; KISTE.setFromObject(m); m.position.set(-(KISTE.min.x + KISTE.max.x) / 2, -KISTE.min.y, -(KISTE.min.z + KISTE.max.z) / 2); h.position.set((i % 2 ? -1 : 1) * 0.012 * i, y, 0); h.rotation.z = i ? Z(-0.12, 0.12) : 0; y += (KISTE.max.y - KISTE.min.y) * 0.92; G.add(h); }
  G.scale.setScalar(1 / gross); G.userData.hoch = y / gross; return G;
}

/** Der Arm i greift an einen Ort im Raum (wo), u: wie sehr. Reicht er nicht, wird er länger */
export function greife(f, wo, u, i = 1) { const a = f.arme[i]; f.updateMatrixWorld(true); f.rumpf.worldToLocal(A.copy(wo)).sub(a.position); const d = A.length(); q.setFromUnitVectors(UNTEN, A.multiplyScalar(1 / d)); a.quaternion.slerp(q, u); a.scale.y = 1 + (klemme(d / armLang(f), 1, 2.4) - 1) * u; }

export class Grussbild {
  constructor(welt) { this.welt = welt; this.laeufe = []; this.schluerft = []; this.faellt = []; this.koepfe = new Map(); this.starrt = null; this.hustet = null; this.naechstes = 0; }
  /** Beim Einzug: der Zettel an der Wand und, wo es eine gibt, die Dachluke */
  einrichten() { const A = PLAN.ABZUG; this.luke = null; if (!A) return; const b = abzugbild(A, datenVon(PLAN.id).GRUSS.schild); for (const o of Object.values(b)) this.welt.raeume.k.add(o); this.luke = b.luke || null; }
  leeren() { for (const l of [this.schluerft, this.faellt]) { for (const e of l) weg(e.g); l.length = 0; } for (const [id, f] of this.koepfe) this.ab(id, f); this.laeufe.length = 0; this.starrt = this.hustet = null; }
  /** Hier ist nichts Besonderes mehr auf dem Kopf */
  ab(id, f) { if (f.gruss) { weg(f.gruss.g); f.gruss = null; } f.kopf.position.y = HALS; f.arme[1].scale.y = 1; this.koepfe.delete(id); }
  get draht() { return this.welt.draht; }
  /** Ein Klang von einem Ort im Raum: in der Nähe laut, nebenan gedämpft */
  klang(name, k, o, n = 0) { const D = this.draht, ich = D?.ich; if (!ich) return; const p = drueben(o, ich.raum), d = Math.hypot(p.x - ich.x, p.z - ich.z); D.ton.klang(name, k * klemme(1.2 - d * 0.09, 0.4, 1), o.raum === ich.raum ? null : o.raum, n); }

  // ---------- Am Herd ----------
  /** Der Abzug zieht ein Stück ein: Es wird lang und dünn und ist weg. ort: im Raum ([x, y, z]) */
  schlucken([x, y, z], st, v = [0, 3, 0]) {
    const w = this.welt, g = new Group(), m = stueckNetz(st, true), A_ = PLAN.ABZUG; m.quaternion.fromArray(st.q); KISTE.setFromObject(m); m.position.set(-(KISTE.min.x + KISTE.max.x) / 2, -(KISTE.min.y + KISTE.max.y) / 2, -(KISTE.min.z + KISTE.max.z) / 2); g.add(m); g.position.set(x, y, z); w.raeume.k.add(g);
    this.schluerft.push({ g, m, t: 0, von: [x, y, z], nach: [x + klemme(v[0], -1, 1) * 0.06, A_.y + 0.14, z], u: 0 }); this.draht.ton.klang('schlurf', 1, this.draht.ich.raum === 'k' ? null : 'k'); w.teilchen.puff(x, A_.y - 0.04, z, 5, FARBE.HELL, 0.45);
  }

  ereignis(m, stand) {
    if (!m.e.startsWith('gruss')) return; const w = this.welt, D = this.draht, z = stand.z, ich = D?.ich; if (!ich || w.titel) return; const G = datenVon(z.ort).GRUSS, St = STATIONEN[m.z], herd = St && { raum: 'k', x: St.x, z: St.z }, g = z.gaeste[m.g];
    if (m.e === 'grussWeg') { if (m.wer !== ich.id && w.raum === 'k') this.schlucken([St.x, PLAN.ABZUG.y - 0.25, St.z], m.teil); else if (m.wer !== ich.id) this.klang('schlurf', 0.8, herd); }
    else if (m.e === 'grussPoltert') this.laeufe.push({ ...m, seit: w.zeit, i: 0, gezeigt: false });
    else if (m.e === 'grussKlemmt') { this.klang('rohr', 0.8, { raum: 'k', x: St?.x ?? 0, z: St?.z ?? 0 }, 9); if (ich.raum === 'k') D.ui.meldung(G.klemmtSagt[m.n > 1 ? 1 : 0]); this.naechstes = w.zeit + 5; }
    else if (m.e === 'grussHustet') { this.hustet = { ab: w.zeit, bis: w.zeit + m.dauer, herd }; this.klang('rattert', 1, herd, m.dauer); D.ui.meldung(G.hustetSagt); if (ich.raum === 'k') w.wackel = Math.max(w.wackel, 0.5); }
    else if (m.e === 'grussLeer') { this.hustet = null; this.klang('speit', 1, herd); if (w.raum === 'k') { const y = PLAN.ABZUG.y - 0.05; for (let i = 0; i < 4; i++) w.teilchen.puff(herd.x + Z(-0.4, 0.4), y, PLAN.ABZUG.ende - 0.1, 9, i % 2 ? FARBE.SCHWARZ : FARBE.GRAU, 1.5); w.wackel = Math.max(w.wackel, 0.9); } if (m.russ?.includes(ich.id)) { D.ui.meldung(G.russSagt); if (w.ichSicht && !w.mini) { const p = w.kamera.position; for (let i = 0; i < 3; i++) w.teilchen.puff(p.x + Math.sin(ich.blick + Z(-0.5, 0.5)) * 0.8, p.y + Z(-0.1, 0.25), p.z + Math.cos(ich.blick + Z(-0.5, 0.5)) * 0.8, 5, FARBE.SCHWARZ, 0.6); } } }
    else if (m.e === 'grussFaellt') {
      const h = new Group(), n = stueckNetz(m.teil, true); KISTE.setFromObject(n); n.position.set(-(KISTE.min.x + KISTE.max.x) / 2, -(KISTE.min.y + KISTE.max.y) / 2, -(KISTE.min.z + KISTE.max.z) / 2); h.add(n); h.visible = false; w.szene.add(h); this.faellt.push({ ...m, g: h, wen: m.g, seit: w.zeit, om: [Z(4, 9), Z(-3, 3), Z(3, 7)] });
      const da = { raum: 's', x: m.nach[0], z: m.nach[1] }; this.klang('pfeift', 1, da, m.dauer); if (w.raum === 's' && !PLAN.KANTE) this.rieselt(m.von[0], m.von[2], 9); const an = w.eckbild.an?.g; if (g && an !== m.g && !this.faellt.some((e) => e.wen !== m.g && e.wen === an)) this.zeige(m.g, stand, g, m.dauer);      // Fallen mehrere zugleich, bleibt das Bild beim Ersten
    } else if (m.e === 'gruss') {
      const f = w.gaeste.get(m.g), o = g && { raum: 's', x: g.x, z: g.z }; if (!o) return; this.klang('bonk', m.n > 1 ? 0.8 : 1, o); this.starrt = { g: m.g, bis: w.zeit + G.starrt + 1.4 }; if (f?.visible) { f.kopf.localToWorld(H.set(0, scheitel(f) + 0.12, 0)); w.teilchen.sterne(H.x, H.y, H.z, 7); w.wackel = Math.max(w.wackel, 0.25); }
      const e = w.eckbild.an; if (e?.g === m.g) { e.bis = w.zeit + (m.auf ? 3.6 : G.starrt + G.spricht + (m.art === 'gut' ? G.isst : G.holt + 0.5)); w.eckbild.schrift.textContent = m.n > 1 ? `${['Zwei', 'Drei', 'Vier'][m.n - 2] || 'Lauter'} Grüsse aus der Küche` : { gut: 'Ein Gruss aus der Küche', roh: 'Ein roher Gruss aus der Küche', schwarz: 'Ein schwarzer Gruss aus der Küche' }[m.art]; }
    } else if (m.e === 'grussDaneben') { this.klang('klatsch', 0.8, { raum: 's', x: m.x, z: m.z }); if (w.raum === 's') w.teilchen.puff(m.x, 0.08, m.z, 6, FARBE.HELL, 0.7); for (const e of this.faellt) if (e.id === m.id) e.fertig = true; }
    else if (m.e === 'grussRetour') { const o = z.sp[m.wen]; if (m.wen === ich.id) D.ui.ansageText('Deckung!', `${g?.name || 'Der Gast'} schickt es zurück.`, 1.5); else if (o) D.ui.meldung(`${g?.name || 'Der Gast'} schickt es an ${o.name} zurück.`); }
    else if (m.e === 'grussSchmeckt') { const f = w.gaeste.get(m.g); if (f) f.freutBis = w.zeit + 1; }
  }
  /** Das kleine Bild, für alle, die ihn gerade nicht sehen */
  zeige(id, stand, g, dauer) { const f = this.welt.gaeste.get(id), y = f ? f.kopf.getWorldPosition(A).y : 0.8, klein = y < 0.72 && PLAN.SCHIENE; this.welt.eckbild.zeigen(id, stand, `${g.name} ahnt nichts`, dauer + 1.6, -2, false, klein ? { vor: 0.8, quer: 0.3, hoch: 1.75, mitte: y + 0.3, platz: 0 } : { vor: 1.35, quer: 0.5, hoch: y + 0.42, mitte: y + 0.33, platz: 0 }); }      // klein: Ein Kind steht hinter dem Tresen, das sieht man nur von oben
  /** Staub, der aus der Decke rieselt */
  rieselt(x, z, n = 5, y = PLAN.DECKE) { for (let i = 0; i < n; i++) this.welt.teilchen.matt.dazu({ x: x + Z(-0.1, 0.1), y: y - 0.03, z: z + Z(-0.1, 0.1), vx: Z(-0.1, 0.1), vy: 0, vz: Z(-0.1, 0.1), g: -4.5, boden: 0.02, r: Z(0.008, 0.02), ab: 0.8, zeit: Z(0.7, 1.1), f: FARBE.HELL }); }

  schritt(dt, stand) {
    const w = this.welt, t = w.zeit, z = stand.z; if (this.luke) this.luke.visible = !!(w.ichSicht || w.fremd || w.mini?.ganz);      // von oben gesehen läge sie vor der Pfanne
    for (const e of this.schluerft) {      // lang und dünn, dann ein Ruck, und weg
      e.t += dt; const u = Math.min(1, e.t / 0.3), v = weich(0, 1, u); e.g.position.set(e.von[0] + (e.nach[0] - e.von[0]) * v, e.von[1] + (e.nach[1] - e.von[1]) * v * v, e.von[2] + (e.nach[2] - e.von[2]) * v); const s = 1 - 0.9 * weich(0.25, 1, u); e.g.scale.set(s, 1 + Math.sin(u * Math.PI) * 1.5, s); if (u >= 1) { weg(e.g); e.fertig = true; }
    }
    if (this.schluerft.some((e) => e.fertig)) this.schluerft = this.schluerft.filter((e) => !e.fertig);
    this.laut = null;
    for (const e of this.laeufe) {
      const u = (t - e.seit) / e.dauer, s = (e.zurueck ? 1 - Math.abs(2 * u - 1) : u) * e.bis, o = laengs(e.wege, e.zurueck && u > 1 ? 0 : s); e.o = o; const holz = PLAN.ABZUG?.luke;
      while (e.i < e.klopft.length && e.klopft[e.i] <= u) { this.klang(holz ? 'klopf' : 'rohr', holz ? 1.3 : 0.9, o, e.i); e.i++; if (o.raum === w.raum && !(PLAN.KANTE && o.raum === 's')) this.rieselt(o.x, o.z, 3, o.raum === 'k' ? Math.min(PLAN.DECKE, 2.6) : PLAN.DECKE); }
      if (u > 1 && !e.gezeigt) { e.gezeigt = true; const g = e.wen && z?.gaeste[e.wen]; if (g) this.zeige(e.wen, stand, g, e.still + 0.5); } if (t < e.seit + e.dauer + e.still + 0.8 && (u < 1.15 || !e.zurueck)) this.laut = { ...o, y: PLAN.DECKE, nicht: e.wen, still: u > 1 }; else e.fertig = true;
    }
    if (this.laeufe.some((e) => e.fertig)) this.laeufe = this.laeufe.filter((e) => !e.fertig);
    if (this.hustet) { if (t > this.hustet.bis + 0.5) this.hustet = null; else { this.laut = { ...this.hustet.herd, y: 2.3 }; if (w.raum === 'k' && t < this.hustet.bis) w.wackel = Math.max(w.wackel, (w.mini ? 0.07 : 0.14) * (1 + 1.5 * klemme((t - this.hustet.ab) / (this.hustet.bis - this.hustet.ab), 0, 1)));      // er rüttelt, immer stärker
      if (w.raum === 'k' && w.teilchen.rate('husten', 26, dt)) w.teilchen.puff(this.hustet.herd.x + Z(-0.5, 0.5), PLAN.ABZUG.y - 0.03, PLAN.ABZUG.ende - 0.15, 1, FARBE.GRAU, 0.6); } }
    if (z?.abzug > 0 && t > this.naechstes && z.phase === 'abend') { this.naechstes = t + Z(6, 13); this.klang('rohr', 0.35, { raum: 'k', x: STATIONEN[PLAN.PFANNEN[0]]?.x ?? 0, z: STATIONEN[PLAN.PFANNEN[0]]?.z ?? 0 }, Z(4, 11)); }      // es klemmt noch etwas
    for (const e of this.faellt) this.fallen(e, dt, z); if (this.faellt.some((e) => e.fertig)) this.faellt = this.faellt.filter((e) => { if (e.fertig) weg(e.g); return !e.fertig; });
    if (this.starrt && t > this.starrt.bis) this.starrt = null;
  }
  /** Es fällt, und zwar genau auf den Scheitel, den man sieht. Geht der Gast ein paar Schritte, fliegt es ihm nach */
  fallen(e, dt, z) {
    const w = this.welt, f = w.gaeste.get(e.wen), t = w.zeit - e.seit, u = Math.min(1, t / e.dauer), g = e.g; if (t > e.dauer + 0.6) { e.fertig = true; return; } let x = e.nach[0], zz = e.nach[1], y = 1.4, ab = [e.von[0], e.von[2]];
    const da = f && (f.visible || f.imEck) && z?.gaeste[e.wen]; if (da) { f.kopf.localToWorld(H.set(0, scheitel(f), 0)); x = H.x; y = H.y; zz = H.z; const v = [f.position.x - e.nach[0], f.position.z - e.nach[1]], D = PLAN.DURCH; if (D && Math.abs((D.a === 'x' ? v[0] : v[1]) - D.d) < 1.5) ab = [ab[0] + (D.a === 'x' ? D.d : 0), ab[1] + (D.a === 'z' ? D.d : 0)]; }      // durch die Durchreiche gesehen steht er versetzt
    g.visible = w.raum === 's' || !!da; g.imEck = !!(da && f.imEck); const vy = (y - e.von[1]) / e.dauer + 4.9 * e.dauer, s = Math.min(t, e.dauer); g.position.set(ab[0] + (x - ab[0]) * u, e.von[1] + vy * s - 4.9 * s * s + 0.03, ab[1] + (zz - ab[1]) * u); if (u < 1) { g.rotation.x += e.om[0] * dt; g.rotation.y += e.om[1] * dt; g.rotation.z += e.om[2] * dt; }
  }

  // ---------- Die Gäste ----------
  /** Wohin gerade alle schauen, in den Massen des Raums r */
  schau(r) { const f = this.faellt[0], w = this.welt; if (f && w.zeit < f.seit + f.dauer) return { ...drueben({ raum: 's', x: f.nach[0], z: f.nach[1] }, r), y: 2.4, nicht: f.wen, staunt: true }; if (this.starrt) { const g = w.standZ?.gaeste[this.starrt.g]; if (g) return { ...drueben({ raum: 's', x: g.x, z: g.z }, r), y: 1.45, nicht: g.id, staunt: true }; } return this.laut ? { ...drueben(this.laut, r), y: this.laut.y, nicht: this.laut.nicht, staunt: this.laut.still } : null; }
  haltung(g, z) {
    const s = g.gruss; if (s) {
      const u = z.t - s.seit, ruht = { ziel: null, kopfMit: false, schaut: false, freut: false, isst: false }; if (g.feil) return null; if (u < datenVon(z.ort).GRUSS.starrt && !s.tut) return { ...ruht, staunt: true, sauer: false, redet: false, blick: 0.001 }; if (s.auf) return null;
      if (s.tut === 'isst') return { ...ruht, sauer: false, staunt: false, isst: this.welt.feil.t - s.ab > 0.75 }; if (s.tut === 'wirft') { const o = z.sp[s.von], hin = o ? (o.raum === g.raum ? o : { ...drueben({ raum: o.raum, x: o.x, z: o.z }, g.raum) }) : null; return { ...ruht, sauer: true, staunt: false, blick: hin ? klemme(dreh(Math.atan2(hin.x - g.x, hin.z - g.z) - g.w), -1.1, 1.1) || 0.001 : 0.001 }; } return { ...ruht, sauer: s.art !== 'gut', staunt: false };
    }
    if (g.raum !== 's' || g.feil || g.zustand === 'geht' || g.liegt > 0) return null; const S = this.schau('s'); if (!S || S.nicht === g.id) return null;
    const dx = S.x - g.x, dz = S.z - g.z, d = Math.hypot(dx, dz); return { ziel: null, kopfMit: false, schaut: false, freut: false, sauer: false, staunt: !!S.staunt, blick: klemme(dreh(Math.atan2(dx, dz) - g.w), -1.15, 1.15) || 0.001, nick: -klemme(Math.atan2(S.y - 1.3, d), 0, 0.8) };
  }
  /** Nach dem Bild der Figur: was auf seinem Kopf liegt, wie es dort landet, und wie er es isst oder ausholt */
  nach(g, f, dt, z) {
    const s = g.gruss; if (!s) { if (f.gruss) this.ab(g.id, f); return; } let e = f.gruss; const w = this.welt, gross = f.d?.gross ?? 1;
    if (!e || e.n !== s.teile.length) { const y = scheitel(f); if (e) weg(e.g); const o = stapel(s.teile, gross); o.position.set(0, y - 0.018, 0); f.kopf.add(o); e = f.gruss = { g: o, n: s.teile.length, y: y - 0.018, t: 0, biss: 0 }; this.koepfe.set(g.id, f); for (const x of this.faellt) if (x.wen === g.id && w.zeit > x.seit + x.dauer * 0.8) x.fertig = true; } e.t += dt;
    const t = e.t, G = datenVon(z.ort).GRUSS, ruck = Math.exp(-8 * t), k = 1 / gross, sch = 1 - 0.5 * ruck * Math.cos(21 * t), o = e.g; f.kopf.position.y = HALS - 0.085 * Math.exp(-7 * t) * Math.cos(9 * t); f.kopf.rotation.x += 0.34 * Math.exp(-5 * t) * Math.cos(11 * t); o.scale.set(k * (1 + 0.24 * ruck), k * sch, k * (1 + 0.24 * ruck));
    if (!s.tut && t < G.starrt + 0.6) { f.pupillen.position.y += 0.02 * weich(0.15, 0.4, t); f.glanz.position.y += 0.01 * weich(0.15, 0.4, t); }      // Er schaut hinauf, ohne den Kopf zu bewegen
    const ruht = () => { o.position.set(0, e.y, 0); o.rotation.set(Math.sin(w.zeit * 2.1) * 0.03, 0, 0.13 + Math.sin(w.zeit * 1.7) * 0.03); }; if (s.tut !== 'isst' && s.tut !== 'wirft') { ruht(); return; }
    const u = Math.max(0, w.feil.t - s.ab), hoch = weich(0, 0.32, u); ruht();
    if (s.tut === 'isst') {      // mit der Hand vom Kopf in den Mund, in drei Bissen
      const zu = weich(0.36, 0.78, u), biss = u < 0.95 ? 0 : u < 1.45 ? 1 : u < 1.95 ? 2 : 3; if (biss > e.biss) { e.biss = biss; if (f.visible) this.draht.ton.klang('knabber', f.drueben || w.raum === 's' ? 0.8 : 0.4); } o.position.lerp(B.set(0.05, 0.03 - e.g.userData.hoch * 0.2, 0.31), zu); o.rotation.x += zu * 1.25; const r = [1, 0.68, 0.36, 0.0001][biss]; o.scale.multiplyScalar(r);
      f.kopf.localToWorld(H.copy(o.position)); greife(f, H, hoch * (1 - weich(2.1, 2.5, u))); return;
    }
    const los = weich(G.holt - 0.16, G.holt + 0.05, u), weit = weich(0.34, 0.56, u); f.rumpf.rotation.x += -0.2 * weit * (1 - los) + 0.3 * los; o.position.lerp(B.set(0.24, e.y + 0.1, -0.22), weit * (1 - los)); if (los) o.position.lerp(B.set(0.2, e.y - 0.05, 0.42), los); f.kopf.localToWorld(H.copy(o.position)); greife(f, H, hoch);
  }
  /** Ein Koch schaut auch hinauf, wenn es über ihm poltert */
  koch(id, f, z, dt) {
    const s = z.sp[id], S = s && !s.mini && !(s.liegt > 0) && !s.traeger ? this.schau(s.raum) : null; f.guckt ||= 0; f.guckt += ((S ? 1 : 0) - f.guckt) * Math.min(1, dt * 5); if (f.guckt < 0.02) return; if (S) { const dx = S.x - f.position.x, dz = S.z - f.position.z; f.wohin = [klemme(dreh(Math.atan2(dx, dz) - f.w), -1.1, 1.1), klemme(Math.atan2(S.y - 1.3, Math.hypot(dx, dz)), 0, 0.75)]; }
    if (f.wohin) { f.kopf.rotation.x += (-f.wohin[1] - f.kopf.rotation.x) * f.guckt; f.kopf.rotation.y += (f.wohin[0] - f.kopf.rotation.y) * f.guckt; }
  }
}
