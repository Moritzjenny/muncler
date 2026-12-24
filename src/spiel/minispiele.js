// Die Minispiele. Jedes spielt am echten Ort in der Welt, mit echter Physik (physik.js). Was herauskommt, ist genau
// das, was danach alle sehen: Form und Lage jedes Stücks gehen laufend an die anderen.
import { Group, Mesh, InstancedMesh, BoxGeometry, MeshBasicMaterial, Object3D, Vector3, BackSide, IcosahedronGeometry, MeshPhongMaterial, CircleGeometry } from 'three';
import { STATIONEN, THEKE, PLAN, RAUM } from '../gemeinsam/grundriss.js';
import { woGast } from './oberflaeche.js';
import { koerper, strahl, zerteilen, drehe, dreheZurueck, braunVon, MAX_SCHNITTE, drehMal, drehungUm, zuGross, neuesStueck, SORTEN } from '../gemeinsam/form.js';
import { ZUTATEN, GAR, WEIN, GERICHTE } from '../gemeinsam/daten.js';
import { hier, gerichteVon, regeln, datenVon } from '../gemeinsam/orte/index.js';
import { TABLETT, SCHALE } from '../gemeinsam/tablett.js';
import { rezept, vorlage } from '../gemeinsam/wuensche.js';
import { MAX_TEILE, hatGeraet, steht, bierArt } from '../gemeinsam/aktionen.js';
import { makel, nenne } from '../gemeinsam/sicht.js';
import { bratStand, allesGar, vorstufe } from '../gemeinsam/hinweis.js';
import { trueffelMal } from '../gemeinsam/luxus.js';
import { Physik, WELT } from './physik.js';
import { PFANNE_H, GLASORT } from './welt.js';
import { TELLERHOEHE, hatDressing, SauceNetz, saucenArt, zweiSaucen, petersilie, tellerNetz, stueckNetz, faerben, tablettNetz, aufTabletts, reibkaese } from './essen.js';
import { FARBE } from './teilchen.js';
import * as G from './geraete.js';
import { Color } from 'three';
import { fondue } from './orte/huette/minis.js';      // Berghütte: das Rühren im Caquelon
import { festMinis } from './orte/hochzeit/minis.js';
import { zugMinis } from './orte/zug/minis.js';
import { LUFTSCHNITT } from './luftschnitt.js';
import { PFANNENWURF } from './pfannenwurf.js';
import { schwerpunkt } from './luft.js';
import { hatKarte } from '../gemeinsam/speisekarte.js';
import { vorbild } from './vergleichsbild.js';

const hilf = new Object3D(), R4 = (x) => Math.round(x * 10000) / 10000, Z = (a, b) => a + Math.random() * (b - a), klemm = (x, a, b) => Math.max(a, Math.min(b, x));
const neueNr = () => 1000000 + Math.floor(Math.random() * 2000000000);
const tippen = () => matchMedia('(pointer: coarse)').matches;
export const garText = (st) => (st.k < 0.3 ? 'innen roh' : st.k < GAR.roh ? 'innen fast roh' : st.k < (st.z === 'steak' ? GAR.trocken : 1.5) ? 'innen gut' : st.k < GAR.matsch ? 'etwas zu lange' : st.z === 'steak' ? 'zäh wie Leder' : 'verkocht');
export const braunText = (b) => (b < GAR.blass ? 'blass' : b < 0.75 ? 'angebraten' : b < GAR.dunkel ? 'goldbraun' : b < GAR.verbrannt ? 'dunkel!' : 'verbrannt!');

class Mini {
  constructor(u, id) {
    Object.assign(this, u); this.z = id; this.st = STATIONEN[id]; this.bild = this.welt.gef[id]; this.gef = this.stand.z.gef[id]; this.fertigText = 'Fertig'; this.zeit = 0; this.sendeUhr = 0; this.bewegt = false; this.maus = [0, 0]; this.gedrueckt = false; this.werkzeug = null; this.werkzeuge = null;
    this.teile = this.gef ? (this.gef.teller || this.gef).teile.map((t) => ({ ...t, s: [...t.s], b: [...t.b], p: [...t.p], q: [...t.q] })) : [];      // am Tisch (Einschenken) liegt nichts
    this.g = new Group(); this.g.position.set(this.st.x, this.hoehe(), this.st.z); this.welt.raeume[this.st.raum].add(this.g); this.weit = [0.95, 0.66]; this.mitte = [0, 0.02, 0]; this.neigung = 0.96; this.dreh = 0;
    // Ich-Sicht: Die Kamera schaut von der Seite, an der man steht (von: in Vierteldrehungen, 0 = von vorne wie im Blick von oben). rechts und vorn: was dann im Bild nach rechts und zu einem hin zeigt
    this.viertel = this.von ?? 0; if (this.von != null) this.dreh = (this.viertel * Math.PI) / 2; { const i = (this.viertel + 4) % 4, c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i]; this.rechts = [c, -s]; this.vorn = [s, c]; }
    this.rand = new Mesh(undefined, new MeshBasicMaterial({ color: 0xfff3cf, side: BackSide })); this.rand.visible = false; this.g.add(this.rand); this.welt.miniLicht(this.st.x, this.hoehe(), this.st.z, this.lokal(-0.75, 0.75));
  }
  hoehe() { return this.st.h + 0.001; }
  /** Vom Bild aus gedacht (x nach rechts, z zu einem hin) → Ort an der Station */
  lokal(x, z) { return [x * this.rechts[0] + z * this.vorn[0], x * this.rechts[1] + z * this.vorn[1]]; }
  kamera(k, seite) {
    // fest: Was man sieht, liegt fest in der Welt (das Brett). Von der Schmalseite aus muss dann die lange Seite in die Höhe des Bildes passen
    const H = this.hundAn > 0 ? this.hundAn * this.hundAn * (3 - 2 * this.hundAn) : 0, wo = this.hundOrt || { x: 0, z: 0 }, hr = Math.sign(wo.x * this.rechts[0] + wo.z * this.rechts[1]), drueben = wo.x * this.vorn[0] + wo.z * this.vorn[1] < 0, sr = drueben ? 0 : hr * 0.15 * H, sv = (drueben ? -0.17 : 0.13) * H;      // H: Wienerli schaut zu
    const quer = this.fest && this.viertel % 2 !== 0, breit = (quer ? this.weit[1] / 0.82 : this.weit[0]) + H * (drueben ? 0.2 : 0.42), tief = (quer ? this.weit[0] * 0.82 : this.weit[1]) + H * (drueben ? 0.34 : 0.3), neigung = this.neigung - H * (drueben ? 0.14 : 0.05);
    k.fov = 34; const t = Math.tan((34 * Math.PI) / 360), hoch = seite < 0.9 ? 1.25 : 1, d = Math.max(tief * hoch / 2 / t, breit / 2 / t / seite), [x, y, z] = this.mitte, o = this.g.position; k.hart = H > 0 && H < 1 ? 5 : 7; k.nah = Math.max(0.1, d - 0.8 - (drueben ? 0 : 0.3 * H));      // was zwischen Kamera und Geschehen hängt (Haube, Lampen), wird abgeschnitten
    if (this.gastBlick) { const m = Math.max(1, 0.62 / (0.83 * seite)), h = m > 1 ? 0.12 * m : 0; k.von.set(o.x, o.y + 0.83 * 0.95 * m, o.z + h - 0.558 * 0.95 * 1.1 * m); k.nach.set(o.x, o.y, o.z + h); k.fov = 46; k.nah = 0.98 * m - 0.7; return; }      // hochkant weiter weg: Der ganze Teller hat Platz, und darüber das Bild von der Karte. nah: Sonst schneidet sie hier, viel näher dran, den Teller selbst weg
    const c = Math.cos(neigung) * d, nah = seite < 0.9 ? 0.05 : 0.015, mx = o.x + x + this.vorn[0] * sv + this.rechts[0] * sr, mz = o.z + z + this.vorn[1] * sv + this.rechts[1] * sr; k.nach.set(mx + this.vorn[0] * nah, o.y + y, mz + this.vorn[1] * nah); k.von.set(mx + Math.sin(this.dreh) * c, o.y + y + Math.sin(neigung) * d, mz + Math.cos(this.dreh) * c);
  }
  strahlVon(px, py) { const w = this.welt, v = new Vector3((px / w.b) * 2 - 1, 1 - (py / w.h) * 2, 0.5).unproject(w.kamera), k = w.kamera.position, o = this.g.position, r = v.sub(k).normalize(); return [[k.x - o.x, k.y - o.y, k.z - o.z], [r.x, r.y, r.z]]; }
  auf(px, py, h = 0) { const [o, r] = this.strahlVon(px, py), t = (h - o[1]) / r[1]; return [o[0] + r[0] * t, o[2] + r[2] * t]; }
  treffer(px, py) { const [o, r] = this.strahlVon(px, py); let best = null; for (const st of this.teile) { const t = strahl(st, o, r); if (t && t.t > 0 && (!best || t.t < best.t)) best = { st, ...t }; } return best; }
  oben(x, z, ohne) { let h = this.grundHoehe?.(x, z) ?? 0, n = null, wer = null; for (const st of this.teile) { if (st === ohne) continue; const t = strahl(st, [x, 1, z], [0, -1, 0]); if (t && 1 - t.t > h) { h = 1 - t.t; n = drehe(st.q, t.n); wer = st; } } return { h, n, wer }; }
  umrande(st, r = this.rand, k = 1.045) { if (!st) { r.visible = false; return; } const m = this.bild.h?.netze.get(st.i) || this.haufen?.netze.get(st.i); if (!m) return; r.geometry = m.geometry; r.visible = true; const c = koerper(st).mitte, v = drehe(st.q, c); r.scale.setScalar(k); r.position.set(st.p[0] + v[0] * (1 - k), st.p[1] + v[1] * (1 - k), st.p[2] + v[2] * (1 - k)); r.quaternion.fromArray(st.q); }
  /** Schickt Formen und Lagen an alle */
  melden(mehr = {}, voll = false) { this.sende({ t: 'stand', z: this.z, teile: this.teile.map((t) => ({ i: t.i, p: t.p.map(R4), q: t.q.map(R4), ...(voll ? { s: t.s, von: t.von ?? t.i } : {}) })), ...(voll ? { schnitt: true } : {}), ...mehr }); this.sendeUhr = 0; this.bewegt = false; }
  zeigeTeile() { const h = this.bild.h || this.haufen; for (const st of this.teile) { const m = h.netze.get(st.i); if (m) { m.position.fromArray(st.p); m.quaternion.fromArray(st.q); } } }
  neuerStand(g) { const neu = new Map((g.teller || g).teile.map((t) => [t.i, t])); for (const t of this.teile) { const n = neu.get(t.i); if (n) { t.k = n.k; t.b = n.b; t.d = n.d; } } const h = this.bild.h || this.haufen; for (const st of this.teile) { const m = h?.netze.get(st.i); if (m) faerben(m, st); } }
  /** Bis die Küche es auch weiss, steht es noch in ihrem Stand. fort: Diese Stücke kommen nicht wieder (neuerStand beim Braten) */
  verloren(st, x, z) { if (this.offen) this.meldeSchnitt(); (this.fort ||= new Set()).add(st.i); this.teile.splice(this.teile.indexOf(st), 1); this.welten?.weg(st.i); (this.bild.h || this.haufen).weg(st.i); this.sende({ t: 'weg', i: st.i, x: R4(x), zz: R4(z) }); this.ton.klang('platsch'); this.ui.ruf('Ups!', 'schlecht'); if (this.hand?.st === st) this.hand = null; }
  zeiger() {} taste() {} rad() {}
  /** Ein Streich trifft einen mitten in der Arbeit (erschreckt, getroffen, eingeschäumt): Es wackelt, und je nach Minispiel passiert ein Missgeschick. art: welcher, k: wie stark (nebenan wirft einer alles hoch: halb so stark) */
  ruck(art, k = 1) { this.welt.wackel = Math.max(this.welt.wackel, 0.9 * k); if (!this.welten) return; for (const e of this.welten.koerper.values()) { const m = e.b.mass() * k; e.b.applyImpulse({ x: Z(-0.45, 0.45) * m, y: Z(0.9, 1.4) * m, z: Z(-0.45, 0.45) * m }, true); } this.bewegt = true; }      // alles hüpft: Was am Rand lag, ist weg
  /** Wer zwischen der Kamera und der Arbeit steht, verdeckte sie mit seiner Kochmütze: Solange man daran ist, sieht man ihn nicht */
  imWeg(raum, p) { if (raum !== this.st.raum) return false; const o = this.g.position, k = this.welt.kam.von, dx = k.x - o.x, dz = k.z - o.z, l = dx * dx + dz * dz, t = l > 0 ? klemm(((p.x - o.x) * dx + (p.z - o.z) * dz) / l, 0, 1) : 0; return Math.hypot(p.x - o.x - dx * t, p.z - o.z - dz * t) < 0.75; }
  /** Beim Zumachen ist vielleicht noch etwas in der Luft: Es fällt fertig hin. Dafür genügt es grob, denn das rechnet alles in einem einzigen Bild */
  hinlegen() { if (!this.welten || this.welten.ruhig(0.3)) return; this.hand = null; this.welten.grob = true; for (let i = 0; i < 80 && !this.welten.ruhig(0.05); i++) this.welten.schritt(1 / 60); this.daneben(); }
  daneben() {}
  /** «Blick des Gastes»: Solange man drückt, sieht man den Teller mit seinen Augen, und wer nur tippt, zwei Sekunden lang. Daneben liegt das Bild von der Karte, die er in der Hand hat */
  gastSchaut(an) {
    if (!an) { if (this.gastBlick) this.gastBis = this.zeit - this.gastAb < 0.35 ? this.gastAb + 2.4 : 0; return; } this.gastBis = Infinity; if (this.gastBlick) return; this.gastBlick = true; this.gastAb = this.zeit;
    const z = this.stand.z, g = z.gaeste[this.fuer ?? this.gef?.gast]; if (g && hatKarte(z, g)) { this.gastFoto = vorbild(g.gericht); this.ton.klang('karte', 0.7); }
  }
  gastFort() { this.gastBlick = false; this.gastFoto?.remove(); this.gastFoto = null; }
  /** Schilder im Bild: [{ id, p, klasse, zeichen }] */
  schilder() { return []; }
  schritt(dt) { this.zeit += dt; this.sendeUhr += dt; if (this.gastBlick && this.zeit > this.gastBis) this.gastFort(); if (this.st.art === 'brett' || this.st.art === 'pfanne') { const a = this.welt.dackel.amTisch(this.z); if (a) this.hundOrt = a; this.hundAn = klemm((this.hundAn || 0) + (a ? dt : -dt) * 1.5, 0, 1); const s = !a && this.teile.length > 1 && this.welt.dackel.nimmt(this.st); this.wartet = s && Math.hypot(s.x, s.z) < 1.2 ? (this.wartet || 0) + dt : 0; if (this.hundAn >= 1 && this.teile.length > 1) this.welt.dackel.lernt(); else if (this.wartet > 1.5) this.welt.dackel.lernt(this.st.art); } }      // Bettelt Wienerli hier, rückt die Kamera so weit weg, dass man sein Gesicht sieht
  /** Was man von Hand zu Wienerli schiebt, gehört ihm: vor die Schnauze, wenn er das Kinn auf der Kante hat, sonst einfach über den Rand, dorthin, wo er steht (dackelVomBrett in dackel.js) */
  fuettert() {
    const h = this.hand, s = h && (this.gezogen ?? true) && this.welt.dackel.nimmt(this.st); if (!s) return; const st = h.st, c = schwerpunkt(st), n = Math.hypot(c[0] - s.x, c[2] - s.z); if (n > 0.14 && !(n < 0.3 && Math.hypot(h.x - s.x, h.z - s.z) < 0.16) && !this.drueber(h, c, s)) return;
    if (this.offen) this.meldeSchnitt(); (this.fort ||= new Set()).add(st.i); this.teile.splice(this.teile.indexOf(st), 1); this.welten.weg(st.i); this.bild.h.weg(st.i); this.hand = null; this.sende({ t: 'weg', i: st.i, x: R4(s.x), zz: R4(s.z), hund: true }); this.welt.draht.merken('hundGelernt', 1); this.zaehle?.();
  }
  ende() { this.gastFort(); this.welten?.frei(); this.welt.raeume[this.st.raum].remove(this.g); this.welt.weltLicht(); this.rand.material.dispose(); }
}

// ---------- Schneiden ----------
class Schneiden extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Schneiden'; this.weit = [0.98, 0.6]; this.mitte = [0, 0.03, 0.0]; this.fest = true; this.welten = new Physik('brett'); this.einzaeunen(); for (const t of this.teile) this.welten.dazu(t, { p: this.herein(t.p) }); this.bild.h.zeige(this.teile); this.bild.m.visible = false;
    this.messer = G.messer(); this.mGruppe = new Group(); this.mGruppe.add(this.messer); this.messer.position.x = 0.055; this.g.add(this.mGruppe); this.messer.traverse((o) => { o.castShadow = true; });
    this.x = 0.02; this.zz = 0.02; this.w = Math.PI - 1.25 - this.dreh;      // der Griff zeigt zu einem hin und etwas nach rechts, von welcher Seite man auch ans Brett tritt: So hält man ein Messer
    this.zx = this.x; this.zz2 = this.zz; this.hieb = 0; this.kraft = 0; this.still = 0; this.werkzeuge = [{ id: 'messer', text: 'Messer', bild: 'messer' }, { id: 'hand', text: 'Hand', bild: 'hand' }]; this.werkzeug = 'messer';
    this.luftAnfang(); this.leiste = this.messerLeiste(); this.zaehle();
  }
  messerLeiste() { return tippen() ? [['finger', 'Strich ziehen = Schnitt']] : [...(this.luft ? [] : [['maus', 'Bewegen']]), ['klick', 'Schneiden'], ['dreh', 'Rad: Drehen'], ...(this.luft ? [['taste', 'Leertaste halten: Hochwerfen']] : [])]; }
  kamera(k, seite) { if (this.luft) this.luftKamera(k, () => super.kamera(k, seite)); else super.kamera(k, seite); }
  /** Rund ums Brett hört das Bild auf, und zu einem hin schon an seiner Kante. Was wegrutscht, bleibt darum davor liegen: Dort kommt die Klinge noch hin. Davonfliegen darf nur, was springt(), und was man selber in die Luft wirft (luft.js) */
  einzaeunen() {
    const [vx, vz] = this.vorn, X = Math.abs(vx) ? (vx > 0 ? [-0.5, 0.42] : [-0.42, 0.5]) : [-0.455, 0.455], Y = Math.abs(vz) ? (vz > 0 ? [-0.38, 0.275] : [-0.275, 0.38]) : [-0.32, 0.32], d = 0.4, { x, z } = this.st, R = RAUM[this.st.raum], w = 0.015, wand = [R.x0 + w - x, R.x1 - w - x, R.z0 + w - z, R.z1 - w - z], da = [wand[0] > X[0], wand[1] < X[1], wand[2] > Y[0], wand[3] < Y[1]]; this.rahmen = [X, Y]; this.wand = da;
    if (da[0]) X[0] = wand[0]; if (da[1]) X[1] = wand[1]; if (da[2]) Y[0] = wand[2]; if (da[3]) Y[1] = wand[3];      // Speisewagen, Chilbi: Gleich neben dem Brett steht eine Wand. Davor ist Schluss, auch in der Luft
    this.welten.zaun([[X[0] - d, X[0], -1, 1, da[0]], [X[1], X[1] + d, -1, 1, da[1]], [-1, 1, Y[0] - d, Y[0], da[2]], [-1, 1, Y[1], Y[1] + d, da[3]]], regeln(this.stand.z.ort).luft ? datenVon(this.stand.z.ort).LUFT.zaun : 0);
  }
  herein([x, y, z]) { const [X, Y] = this.rahmen, a = klemm(x, X[0] + 0.05, X[1] - 0.05), b = klemm(z, Y[0] + 0.05, Y[1] - 0.05); return a === x && b === z ? [x, y, z] : [a, Math.max(y, 0) + 0.06, b]; }
  zaehle() {
    const n = {}; for (const t of this.teile) n[t.z] = (n[t.z] || 0) + 1; const z = this.stand.z, will = {}; for (const g of Object.values(z.gaeste)) if (g.zustand === 'wartet') for (const x of rezept(g).teile) { const t = vorstufe(x) || x; if (t.stuecke > 1 && !(will[t.z]?.stuecke >= t.stuecke)) will[t.z] = t; }
    this.dick = this.teile.filter((t) => n[t.z] > 1 && will[t.z] && zuGross([t], will[t.z])).sort((a, b) => koerper(b).anteil - koerper(a).anteil); this.ui.info(Object.entries(n).map(([k, v]) => `${v === 1 ? '1 ' + ZUTATEN[k].name : v + ' Stück ' + ZUTATEN[k].name}${will[k] ? ` (Wunsch: ${will[k].stuecke}${will[k].hoechst ? ', alle klein' : ''})` : ''}${v > 1 && will[k] ? this.grosse(k, will[k]) : ''}`).join(' · '), true);
  }
  grosse(k, teil) { const n = this.teile.filter((t) => t.z === k && zuGross([t], teil)).length; return n ? ` · <span class="schlecht">${n === 1 ? 'eins ist' : n + ' sind'} noch zu gross</span>` : ''; }
  /** Was noch zu gross ist, trägt ein Schild: Von Auge sieht man es nicht. Sind es viele, die drei grössten */
  schilder() { if (this.luft?.an) return []; const o = this.g.position; return (this.dick || []).filter((t) => this.teile.includes(t)).slice(0, 3).map((t) => { const m = drehe(t.q, koerper(t).mitte); return { id: 'zg' + t.i, p: this.welt.schirm(o.x + t.p[0] + m[0], o.y + t.p[1] + m[1] + 0.045, o.z + t.p[2] + m[2]), klasse: 'zugross', text: 'zu gross' }; }); }
  zeiger(art, px, py, e) {
    if (this.luft?.an) { this.luftZeiger(art, px, py, e); return; } const [x, z] = this.auf(px, py, 0.05), hand = this.werkzeug === 'hand' || e.button === 2 || this.hand; this.maus = [px, py];
    if (art === 'runter') { if (hand) { const t = this.treffer(px, py); if (t) this.hand = { st: t.st, dx: t.st.p[0] - x, dz: t.st.p[2] - z, x, z }; this.gedrueckt = false; return; } this.gedrueckt = true; this.start = [x, z, performance.now(), px, py]; this.zx = x; this.zz2 = z; this.linie = false; } else if (art === 'bewegt') {
      if (this.hand) { this.hand.x = x; this.hand.z = z; return; } if (this.gedrueckt) { const dx = x - this.start[0], dz = z - this.start[1]; if (Math.hypot(px - this.start[3], py - this.start[4]) > 26) this.linie = true; if (this.linie) { this.wZiel = Math.atan2(dz, dx); if (Math.abs(this.drehWeg(this.wZiel)) > Math.PI / 2) this.wZiel += Math.PI; this.zx = (x + this.start[0]) / 2; this.zz2 = (z + this.start[1]) / 2; } } else { this.zx = x; this.zz2 = z; } } else if (art === 'hoch') {
      if (this.hand) { this.hand = null; return; } if (!this.gedrueckt) return; this.gedrueckt = false; const l = Math.hypot(x - this.start[0], z - this.start[1]), t = (performance.now() - this.start[2]) / 1000, v = l / Math.max(0.05, t); if (this.linie) this.hacken(klemm(v / 3.2, 0.1, 1), v); else this.hacken(0.4);
    }
  }
  drehWeg(w) { let d = ((w - this.w + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return d; }
  rad(d) { this.wZiel = (this.wZiel ?? this.w) + d * 0.0022; }
  taste(k, an) { if (k === 'Space') { if (this.luft) this.leertaste(an); else if (an) this.hacken(0.45); return; } if (!an) return; if (k === 'KeyQ') this.rad(-70); if (k === 'KeyR') this.rad(70); }
  waehle(w) { this.werkzeug = w; this.leiste = w === 'hand' ? [['hand', 'Stücke schieben']] : this.messerLeiste(); }
  /** kraft: 0 bis 1, schwung: so schnell war der Strich (m/s). Ist die Klinge noch unterwegs, merkt sie sich genau einen Hieb: Wer schnell klickt, hackt schnell */
  hacken(kraft, schwung = 0) { if (this.luft?.an) return; const q = { x: this.zx, z: this.zz2, w: this.wZiel, kraft, schwung }; if (this.hieb > 0) this.danach = q; else this.zuschlagen(q, 0.0001); }
  zuschlagen(q, ab) { this.hieb = ab; this.getan = false; this.danach = null; this.kraft = q.kraft; this.schwung = q.schwung; if (q.w !== undefined) this.w += this.drehWeg(q.w); this.x = q.x; this.zz = q.z; }
  schnitt() {
    const c = Math.cos(this.w), s = Math.sin(this.w), n = [-s, 0, c], d = n[0] * this.x + n[2] * this.zz, kr = this.kraft; let geschnitten = 0, voll = false;
    for (const st of [...this.teile]) {
      if (st.s.length / 4 >= MAX_SCHNITTE) continue; let uMin = 9, uMax = -9, sMin = 9, sMax = -9;
      for (const f of koerper(st).flaechen) for (const p of f.p) { const q = drehe(st.q, p), x = q[0] + st.p[0], z = q[2] + st.p[2], u = (x - this.x) * c + (z - this.zz) * s, a = n[0] * x + n[2] * z - d; uMin = Math.min(uMin, u); uMax = Math.max(uMax, u); sMin = Math.min(sMin, a); sMax = Math.max(sMax, a); }
      if (sMin > -0.002 || sMax < 0.002 || Math.min(uMax, 0.2) - Math.max(uMin, -0.2) < (uMax - uMin) * 0.4) continue; if (this.teile.length >= MAX_TEILE) { voll = true; continue; } const z = zerteilen(st, n, d); if (!z) continue;
      const [a, b] = z; b.i = neueNr(); a.von = st.von ?? st.i; b.von = a.von; a.p = [...st.p]; a.q = [...st.q]; b.p = [...st.p]; b.q = [...st.q]; this.welten.weg(st.i); this.teile.splice(this.teile.indexOf(st), 1, a, b); geschnitten++;
      for (const [t, r] of [[a, -1], [b, 1]]) { const e = this.welten.dazu(t); if (!e) continue; const v = r * (0.1 + kr * 0.55) * Z(0.8, 1.2), duenn = koerper(t).anteil < 0.25 ? 1.5 : 1; e.b.setLinvel({ x: n[0] * v * duenn, y: kr * Z(0.1, 0.7), z: n[2] * v * duenn }, true); e.b.setAngvel({ x: c * r * (0.5 + kr * 5), y: Z(-1, 1) * kr * 4, z: s * r * (0.5 + kr * 5) }, true); }
    }
    if (!geschnitten && !voll && this.luft && this.schwung >= this.L.hieb[0]) { const { hieb, aus } = this.L; if (this.hochwerfen(aus[0] + (aus[1] - aus[0]) * klemm((this.schwung - hieb[0]) / (hieb[1] - hieb[0]), 0, 1), [this.x, this.zz])) { this.danach = null; return; } }      // mit Schwung daneben: nur Holz, und alles springt hoch
    if (kr > 0.5) for (const e of this.welten.koerper.values()) { const v = e.b.linvel(); e.b.setLinvel({ x: v.x + Z(-0.1, 0.1), y: v.y + (kr - 0.4) * 1.5, z: v.z + Z(-0.1, 0.1) }, true); }
    this.ton.klang(geschnitten ? 'hack' : 'klopf', kr); this.welt.wackel = Math.max(this.welt.wackel, kr * 0.45); if (voll && !geschnitten) this.ui.ruf('Das Brett ist voll!', 'schlecht'); else if (kr > 0.75 && geschnitten) this.ui.ruf('ZACK!'); if (geschnitten) { this.bild.h.zeige(this.teile); this.melden({}, true); for (const t of this.teile) delete t.von; const S = datenVon(this.stand.z.ort).SPRUNG; if (kr >= S.kraft && this.teile.length >= S.ab && Math.random() < S.chance) this.springt(S); this.zaehle(); }
  }
  /** Mit voller Wucht geschnitten: Das kleinste Stück springt davon. Wohin, lost der Server aus (abspringen in flink.js) */
  springt(S) {
    const st = this.teile.reduce((a, b) => (koerper(b).anteil < koerper(a).anteil ? b : a)); this.teile.splice(this.teile.indexOf(st), 1); this.welten.weg(st.i); this.bild.h.weg(st.i); if (this.hand?.st === st) this.hand = null;
    this.sende({ t: 'weg', i: st.i, springt: true }); this.ton.klang('boing', 0.7); this.ui.ruf(S.ruft[Math.floor(Math.random() * S.ruft.length)], 'schlecht');
  }
  schritt(dt) {
    super.schritt(dt); if (this.hieb > 0) { this.hieb += dt / (0.34 - this.kraft * 0.12); if (this.hieb > 0.4 && !this.getan) { this.getan = true; this.schnitt(); } if (this.hieb > 0.55 && this.getan && this.danach) this.zuschlagen(this.danach, 0.28); else if (this.hieb >= 1) this.hieb = 0; }      // gleich noch einer: aus halber Höhe
    else { const u = Math.min(1, dt * 24); this.x += (this.zx - this.x) * u; this.zz += (this.zz2 - this.zz) * u; if (this.wZiel !== undefined) this.w += this.drehWeg(this.wZiel) * Math.min(1, dt * 18); }
    (this.luft || this.welten).schritt(dt, () => { const h = this.hand; if (!h) return; const e = this.welten.koerper.get(h.st.i); if (!e) return; const p = e.b.translation(); e.b.setLinvel({ x: klemm((h.x + h.dx - p.x) * 14, -2, 2), y: e.b.linvel().y, z: klemm((h.z + h.dz - p.z) * 14, -2, 2) }, true); });
    this.fuettert(); this.daneben(); if (this.luft) this.luftSchritt(dt); const oben = !!this.luft?.an;
    const ruhig = this.welten.ruhig(); if (!ruhig) this.bewegt = true; if (!oben && this.bewegt && this.sendeUhr > (ruhig ? 0.05 : 0.3)) this.melden(); this.zeigeTeile();
    // Messer: Klinge fast senkrecht nach unten, dicht über dem, was darunter liegt. So sieht man an der Schneide selbst, wo der Schnitt hinkommt (früher lag es schräg, und eine gestrichelte Linie zeigte den Schnitt)
    const t = this.hieb, runter = t <= 0 ? 0 : t < 0.4 ? (t / 0.4) ** 2 : 1 - (t - 0.4) / 0.6, hoch = t > 0 && t < 0.2 ? 0.05 : 0, c = Math.cos(this.w), s = Math.sin(this.w); this.mGruppe.visible = this.werkzeug !== 'hand';
    if (t === 0) { let h = 0; for (const u of [-0.15, -0.075, 0, 0.075, 0.15]) h = Math.max(h, this.oben(this.x + c * u, this.zz + s * u).h); this.frei = (this.frei ?? 0.03) + (h + 0.024 - (this.frei ?? 0.03)) * Math.min(1, dt * 14); }
    this.mGruppe.position.set(this.x, this.frei + hoch - runter * (this.frei - 0.002), this.zz); this.mGruppe.rotation.set(0, -this.w, 0); this.messer.rotation.set(-0.13 * (1 - runter), 0, -0.1 * (1 - runter)); this.umrande(this.hand?.st); if (oben) this.luftMesser(dt);
  }
  /** Erschreckt oder getroffen: Es ist nicht nur ein Hüpfer, alles fliegt hoch. Der Schreck ist eine Gelegenheit */
  ruck(art, k) { const w = { schreck: 0.6, klatsch: 0.4 }[art]; if (!w || !this.hochwerfen(w)) super.ruck(art, k); }
  /** Das Stück liegt am Rand des Bretts, und der Zeiger will weiter, ungefähr zu ihm hin */
  drueber(h, c, s) { const [X, Y] = this.rahmen, x = h.x + h.dx, z = h.z + h.dz, ueber = [X[0] - x, x - X[1], Y[0] - z, z - Y[1]], k = ueber.indexOf(Math.max(...ueber)); return ueber[k] > 0.01 && [c[0] - X[0], X[1] - c[0], c[2] - Y[0], Y[1] - c[2]][k] < 0.13 && x * s.x + z * s.z > 0.2 * Math.hypot(x, z) * Math.hypot(s.x, s.z); }
  daneben() { for (const st of [...this.teile]) if (st.p[1] < -0.28 || Math.abs(st.p[0]) > 0.95 || Math.abs(st.p[2]) > 0.75) this.verloren(st, st.p[0], (Math.abs(st.p[2]) > 0.3 ? Math.sign(st.p[2]) : this.vorn[1] < 0 ? -1 : 1) * Math.max(0.75, Math.abs(st.p[2]))); }      // es fällt dort hinunter, wo es hinausgerutscht ist, sonst vor die eigenen Füsse
  ende() { const oben = !!this.luft?.an; this.luftEnde(); if (!oben) this.hinlegen(); this.melden(oben ? { oben: 1 } : {}, this.offen); super.ende(); this.bild.m.visible = true; }
}
Object.assign(Schneiden.prototype, LUFTSCHNITT);

// ---------- Braten ----------
class Braten extends Mini {
  constructor(u, id) {
    super(u, id); this.rost = !!STATIONEN[id].rost; this.titel = this.rost ? 'Grillieren' : 'Braten'; this.weit = [0.98, 0.76]; this.mitte = [0.02, 0.03, 0.02]; this.welten = new Physik('pfanne'); for (const t of this.teile) this.welten.dazu(t, { reibung: 0.4, sprung: 0.05 }); this.bild.h.zeige(this.teile); this.welt.schattenfang.visible = false;
    this.wender = G.wender(); this.g.add(this.wender); this.wender.traverse((o) => { o.castShadow = true; }); this.pf = { x: 0, y: 0, z: 0, kx: 0, kz: 0 }; this.ziel = { x: 0, z: 0 }; this.laden = 0; this.wurf = -1; this.zisch = 0; this.hitze = this.gef.hitze; this.holz = !!PLAN.HOLZOFEN; this.eiKraft = 0;      // holz (Berghütte): kein Drehknopf, die Hitze ist das Feuer im Ofen
    if (this.holz) this.ui.feuer(this.hitze); else this.ui.hitze(this.hitze, (s) => { this.hitze = s; this.sende({ t: 'hitze', z: this.z, s }); this.ton.klang('klick'); });
    this.leiste = tippen() ? [['finger', 'Tippen = wenden'], ['hand', 'Ziehen = schieben']] : [['klick', 'Wenden'], ['maus', 'Ziehen: schieben'], ['taste', 'Leertaste: schwenken']]; this.ui.knopf('Schwenken', { halten: (an) => this.schwenken(an) });
    this.leucht = { wenden: new MeshBasicMaterial({ color: 0xffbe1c, side: BackSide }), eilt: new MeshBasicMaterial({ color: 0xff2d12, side: BackSide }), gut: new MeshBasicMaterial({ color: 0x66c36a, side: BackSide }) }; this.raender = new Map(); this.staende = new Map(); this.pingUhr = 0;
    this.wurfAnfang(); this.roesti = !!regeln(PLAN.id).roesti; this.knopfArt = 'schwenk'; this.druckUhr = 0; if (this.roesti) this.leiste = tippen() ? [['finger', 'Tippen = wenden'], ['hand', 'Ziehen = schieben']] : [['klick', 'Wenden'], ['maus', 'Ziehen: schieben'], ['taste', 'Leertaste: schwenken'], ['taste', 'R: Rösti drücken']];
  }
  // ---------- Goldener Ochsen: die Rösti ----------
  /** Die rohe Kartoffel, aus der hier eine Rösti werden kann, und die Rösti, die es schon sind */
  roh() { return this.roesti ? this.teile.filter((t) => t.z === ZUTATEN.roesti.aus.z) : []; }
  kuchen() { return this.roesti ? this.teile.filter((t) => t.z === 'roesti') : []; }
  /** Liegt klein geschnittene Kartoffel in der Pfanne, drückt der Knopf sie zusammen; sonst schwenkt er */
  knopfWahl() { const art = this.roh().length ? 'druck' : this.eier().length ? 'ei' : 'schwenk'; if (art === this.knopfArt) return; this.knopfArt = art; if (art === 'druck') this.ui.knopf('Zusammendrücken', { halten: (an) => { if (an) this.druecken(); } }); else if (art === 'ei') this.ui.knopf('Ei aufschlagen', { halten: (an) => this.schlagen(an) }); else this.ui.knopf('Schwenken', { halten: (an) => this.schwenken(an) }); }
  // ---------- Berghütte: das Ei ----------
  /** Rohe Eier in der Pfanne: Die schlägt man am Rand auf */
  eier() { return this.holz ? this.teile.filter((t) => t.z === 'ei') : []; }
  /** Halten holt aus, loslassen schlägt zu. Wie fest, entscheidet: zu zaghaft hält die Schale, zu fest platzt das Gelbe (EI in orte/huette.js; ob es gelingt, sagt die Küche) */
  schlagen(an) {
    const ei = this.eier()[0]; if (an) { if (ei && !this.eiKraft) this.eiKraft = 0.001; return; } if (!this.eiKraft) return; const kraft = this.eiKraft; this.eiKraft = 0; this.ui.kraft(0); if (!ei) return;
    this.melden(); this.sende({ t: 'ei', i: ei.i, kraft: R4(kraft) }); this.ton.klang('knack', 0.5 + kraft * 0.5); this.wendeUhr = 0.28; this.wOrt = [ei.p[0], ei.p[2]]; const e = this.welten.koerper.get(ei.i); if (e) e.b.applyImpulse({ x: 0, y: e.b.mass() * (0.6 + kraft), z: 0 }, true); this.bewegt = true;
  }
  /** Zusammendrücken: Ob es hält, entscheidet die Küche (zu grobe Stücke oder zu wenig: ROESTI_NEIN). Der Wender klopft dazu auf die Pfanne */
  druecken() { if (this.druckUhr > 0 || !this.roh().length) return; this.druckUhr = 0.7; this.melden(); this.sende({ t: 'roesti' }); this.ton.klang('klopf', 0.8); this.wendeUhr = 0.28; this.wOrt = [this.pf.x, this.pf.z]; }
  /** Die Küche hat aus den Stücken einen Kuchen gemacht (aus zwei Kartoffeln zwei): Die Stücke verschwinden, die Rösti liegt in der Pfanne */
  neuerStand(g) {
    const da = (t) => this.fort?.has(t.i) || this.teile.some((x) => x.i === t.i), neue = this.roesti ? g.teile.filter((t) => t.z === 'roesti' && !da(t)) : [];
    for (const ei of this.holz ? g.teile.filter((t) => t.z === 'spiegelei' && !da(t)) : []) {      // Berghütte: Aus dem Ei ist ein Spiegelei geworden
      const alt = this.teile.find((x) => x.z === 'ei' && !g.teile.some((y) => y.i === x.i)); if (alt) { this.welten.weg(alt.i); this.teile.splice(this.teile.indexOf(alt), 1); } const st = { ...ei, s: [...ei.s], b: [...ei.b], p: [this.pf.x + ei.p[0], ei.p[1] + 0.012, this.pf.z + ei.p[2]], q: [...ei.q] }; this.teile.push(st); this.welten.dazu(st, { reibung: 0.5, sprung: 0.02 }); this.bild.h.zeige(this.teile); this.hand = null; this.bewegt = true; this.ton.klang('zisch', 0.8);
    }
    if (neue.length) {
      for (const t of this.teile.filter((x) => !g.teile.some((y) => y.i === x.i))) { this.welten.weg(t.i); this.teile.splice(this.teile.indexOf(t), 1); } for (const neu of neue) { const st = { ...neu, s: [...neu.s], b: [...neu.b], p: [this.pf.x + neu.p[0], neu.p[1] + 0.012, this.pf.z + neu.p[2]], q: [...neu.q] }; this.teile.push(st); this.welten.dazu(st, { reibung: 0.5, sprung: 0.02 }); } this.bild.h.zeige(this.teile); this.hand = null; this.bewegt = true;
      const o = this.g.position; this.welt.teilchen.spritzer(o.x + this.pf.x, o.y + 0.03, o.z + this.pf.z, 0xf3dc8c, 14, 0.8, o.y + 0.005); this.ton.klang('zisch', 0.9); this.ton.klang('legt', 0.9); this.ui.ruf(neue.length > 1 ? 'Zwei Rösti!' : 'Rösti!', 'gut'); this.welt.wackel = Math.max(this.welt.wackel, 0.25);
    }
    super.neuerStand(g);
  }
  /** Was mit jedem Stück zu tun ist: Rand in Gold (wenden), Rot (gleich schwarz) oder Grün (gar), dazu ein Satz oben und der passende Knopf. Die Unterseite sieht man ja nicht. */
  lage(dt) {
    const zahl = { warten: 0, wenden: 0, eilt: 0, gut: 0, schwarz: 0 }; this.pingUhr -= dt;
    for (const st of this.teile) {
      let s = bratStand(st); if (this.holz && (st.z === 'ei' || (st.z === 'spiegelei' && s === 'wenden'))) s = 'warten';      // Berghütte: Ein Spiegelei wendet man nicht
      const alt = this.staende.get(st.i); zahl[s]++; this.staende.set(st.i, s); let r = this.raender.get(st.i);
      if (s !== alt && alt && this.pingUhr < 0 && (s === 'wenden' || s === 'eilt')) { this.pingUhr = 0.5; this.ton.klang(s === 'eilt' ? 'frage' : 'glas', s === 'eilt' ? 0.5 : 0.7); }
      if (!this.leucht[s]) { if (r) r.visible = false; continue; } if (!r) { r = new Mesh(undefined, this.leucht[s]); this.raender.set(st.i, r); this.g.add(r); } r.material = this.leucht[s]; this.umrande(st, r, s === 'gut' ? 1.07 : 1.1 + Math.sin(this.zeit * (s === 'eilt' ? 13 : 6)) * 0.025);
    }
    for (const [i, r] of this.raender) if (!this.teile.some((t) => t.i === i)) { this.g.remove(r); this.raender.delete(i); this.staende.delete(i); }
    const roh = this.roh().length > 0, kuchen = this.kuchen(); this.knopfWahl(); this.druckUhr -= dt;
    const eier = this.eier().length > 0, gar = !roh && !eier && allesGar(this.teile, 'gebraten'); if (this.holz) { this.hitze = this.stand.z.gef.ofen?.stufe ?? 0; this.ui.feuer(this.hitze); } if (gar && !this.raus && this.zeit > 0.5) this.ton.klang('ding', 0.6); this.raus = gar; this.ui.fertigKnopf(gar ? 'Herausnehmen' : this.teile.length ? 'Kurz weg' : 'Fertig', gar || !this.teile.length ? '' : 'brät weiter', gar);
    if (roh) { this.ui.info('Kartoffel in der Pfanne: <b class="achtung">zusammendrücken</b>, dann wird es eine Rösti.', true); this.ui.hitzeRat(false); return; }
    if (eier) { this.ui.info('<b class="achtung">Ei aufschlagen:</b> halten und <b>in der Mitte</b> loslassen. Zu zaghaft hält die Schale, zu fest platzt das Gelbe.', true); this.ui.hitzeRat(false); return; }
    if (this.holz && !this.hitze && this.teile.length) { this.ui.info('<b class="schlecht">Das Feuer ist aus!</b> Ein Scheit nachlegen, sonst bleibt alles roh.', true); return; }
    if (this.holz && !gar && !zahl.eilt && !zahl.wenden && this.teile.some((t) => t.z === 'spiegelei') && !kuchen.length) { this.ui.info('Das Spiegelei brät … <b>nicht wenden</b>. Fertig ist es, wenn das Eiweiss fest ist.', true); return; }
    if (kuchen.length && !zahl.eilt && !gar) { const dran = kuchen.some((x) => this.staende.get(x.i) === 'wenden'); this.ui.info(dran ? '<b class="achtung">Unten goldbraun: schwenken!</b> Halten, loslassen: halbe Kraft wendet sie genau einmal.' : 'Die Rösti brät … Gewendet wird mit Schwung, als Ganzes.', true); this.ui.hitzeRat(false); return; }
    if (zahl.schwarz || zahl.eilt) { const m = trueffelMal(this.stand.z, this.teile); if (m > 1) { this.ui.info(`Das ist nicht verbrannt. Das ist <b class="gut">Trüffel × ${m.toFixed(1)}</b>. Je schwärzer, desto teurer, bis es brennt.`, true); this.ui.hitzeRat(false); return; } if (hatGeraet(this.stand.z, 'hobel') && zahl.eilt) { this.ui.info('<b class="achtung">Gleich schwarz …</b> Mit dem Trüffelhobel heisst das Trüffel.', true); this.ui.hitzeRat(false); return; } }
    this.ui.info(!this.teile.length ? (this.rost ? 'Der Rost ist leer.' : 'Die Pfanne ist leer.') : zahl.eilt ? `<b class="schlecht">Gleich schwarz! ${gar ? 'Raus damit!' : this.holz ? (this.hitze > 2 ? 'Der Ofen glüht: raus damit oder wenden!' : 'Schnell wenden!') : this.hitze > 1 ? 'Wenden oder Hitze kleiner' : 'Schnell wenden!'}</b>` : gar ? `<b class="gut">Alles gar: ${this.rost ? 'runter vom Rost' : 'raus aus der Pfanne'}!</b>` : zahl.wenden ? '<b class="achtung">Unten goldbraun: jetzt wenden!</b>' : 'Brutzelt … Sobald es golden leuchtet: wenden', true); this.ui.hitzeRat(zahl.eilt && !gar && this.hitze > 1 && !this.holz);
  }
  imBild(st) { const o = this.g.position, c = drehe(st.q, koerper(st).mitte); return this.welt.schirm(o.x + st.p[0] + c[0], o.y + st.p[1] + c[1], o.z + st.p[2] + c[2]); }
  schilder() { if (this.teile.length > 9 || this.sicht > 0.1) return []; return this.teile.flatMap((st) => { const s = this.staende.get(st.i), a = { wenden: 'dreh', eilt: 'dreh', gut: 'haken' }[s]; if (!a || this.hand?.st === st) return []; const p = this.imBild(st); return p ? [{ id: 'm' + st.i, p: { x: p.x, y: p.y + 17 }, klasse: 'marke ' + s, zeichen: a }] : []; }); }
  /** Ein Zeichen zum Wenden gehört immer zu seinem Stück, auch wenn ein anderes davorliegt. Trifft man knapp daneben, gilt das nächste Stück (kleine Scheiben, dicke Finger) */
  treffer(px, py) {
    const nah = (r, nurZeichen) => { let best = null; for (const st of this.teile) { if (nurZeichen && !['wenden', 'eilt'].includes(this.staende.get(st.i))) continue; const p = this.imBild(st), d = p ? Math.hypot(p.x - px, p.y - py) : 99; if (d < r) { r = d; best = { st }; } } return best; };
    return nah(tippen() ? 26 : 19, true) || super.treffer(px, py) || nah(tippen() ? 34 : 14);
  }
  hoehe() { return PFANNE_H; }
  kamera(k, seite) { this.wurfKamera(k, () => super.kamera(k, seite)); }
  zeiger(art, px, py) {
    if (this.wurfZeiger(art, px, py)) return; this.maus = [px, py]; if (art === 'runter') { this.gedrueckt = true; const t = this.treffer(px, py), [x, z] = this.auf(px, py, 0.03); this.start = [x, z, performance.now(), px, py]; this.gezogen = false; if (t) this.hand = { st: t.st, dx: t.st.p[0] - x, dz: t.st.p[2] - z, x, z }; else { this.pfanne = [x - this.ziel.x, z - this.ziel.z]; } } else if (art === 'bewegt') {
      const [x, z] = this.auf(px, py, 0.03); if (!this.gedrueckt || !this.start) return; if (Math.hypot(px - this.start[3], py - this.start[4]) > 12) this.gezogen = true; if (this.hand) { this.hand.x = x; this.hand.z = z; } else if (this.pfanne) { this.ziel.x = klemm(x - this.pfanne[0], -0.16, 0.16); this.ziel.z = klemm(z - this.pfanne[1], -0.13, 0.16); } } else if (art === 'hoch') { this.gedrueckt = false; if (this.hand && !this.gezogen) this.wenden(this.hand.st); this.hand = null; if (this.pfanne) { this.pfanne = null; this.ziel.x = this.ziel.z = 0; } }
  }
  taste(k, an) { if (k === 'Space') { if (this.knopfArt === 'ei' || this.eiKraft) this.schlagen(an); else this.schwenken(an); } if (an && k === 'KeyR') this.druecken(); if (an && !this.holz && /^Digit[123]$/.test(k)) this.ui.hitzeSetzen(+k[5]); }
  wenden(st) {
    if (this.holz && (st.z === 'ei' || st.z === 'spiegelei')) { this.ui.ruf(st.z === 'ei' ? 'Erst aufschlagen!' : 'Ein Spiegelei wendet man nicht!'); this.ton.klang('klopf', 0.5); return; }
    if (st.z === 'roesti') { this.ui.ruf('Zu gross für den Wender: schwenken!'); this.ton.klang('klopf', 0.5); this.wendeUhr = 0.2; this.wOrt = [st.p[0], st.p[2]]; return; }      // die Rösti wendet man als Ganzes, mit Schwung
    const e = this.welten.koerper.get(st.i); if (!e) return; this.wendeUhr = 0.28; this.wOrt = [st.p[0], st.p[2]]; this.welten.wenden(e); this.ton.klang('zisch', 0.6); this.bewegt = true; this.letzt = st; this.letztUhr = 3;
    const o = this.g.position; this.welt.teilchen.spritzer(o.x + st.p[0], o.y + 0.02, o.z + st.p[2], this.rost ? 0xff9a2a : 0xe8c46a, this.rost ? 5 : 9, 0.7, o.y + 0.005);      // am Rost stieben Funken statt Fett
  }
  schwenken(an) { if (an && this.wurf < 0 && !this.laden && !this.flug?.an) { this.laden = 0.001; this.gewarnt = 0; } else if (!an && this.laden) { this.kraft = this.laden; this.laden = 0; this.wurf = 0; } }
  werfen() {
    if (this.kraft > 1 && this.flug) { this.hochwurf(this.kraft); return; }      // viel zu fest: bis zum Abzug hinauf (pfannenwurf.js)
    const k = this.kraft, o = this.g.position, kuchen = this.kuchen(); for (const [i, e] of this.welten.koerper) { const p = e.b.translation(), r = 0.05 + k * k * 0.75, l = WELT.lang;
      if (kuchen.some((x) => x.i === i)) { const zu = kuchen.length > 1 ? 0 : 0.8, vy = (1.5 + k * 2.0) * WELT.hoch, flug = (2 * vy) / WELT.g, om = (Math.PI * (k / 0.62) * Z(0.95, 1.05)) / flug, weit = k > 0.9 ? (k - 0.9) * 6 : 0; e.b.setLinvel({ x: (-p.x * zu + Z(-1, 1) * (0.03 + weit)) / l, y: vy, z: (-p.z * 0.8 + Z(-1, 1) * (0.03 + weit)) / l }, true); e.b.setAngvel({ x: -om, y: Z(-0.4, 0.4), z: Z(-0.25, 0.25) }, true); continue; }      // die Rösti dreht sich um so weiter, je mehr Schwung: halbe Kraft ist eine halbe Drehung, volle Kraft dreht sie wieder auf die alte Seite, und sie fliegt weit. Eine allein kommt zur Mitte zurück, zwei bleiben nebeneinander
      e.b.setLinvel({ x: (-p.x * 0.7 + Z(-r, r)) / l, y: (1.35 + k * 2.1 + Z(-0.2, 0.2)) * WELT.hoch, z: (-p.z * 0.7 + Z(-r, r) * 0.8) / l }, true); const w = Z(-0.6, 0.6), om = ((5 + k * 9) * Z(0.7, 1.2)) / l; e.b.setAngvel({ x: -Math.cos(w) * om, y: Z(-2, 2), z: Math.sin(w) * om }, true); }
    this.bewegt = true; this.ton.klang('zisch', 1); this.ton.klang('wusch', k); this.welt.teilchen.spritzer(o.x, o.y + 0.05, o.z, this.rost ? 0xff9a2a : 0xe8c46a, this.rost ? 9 : 16, 1 + k, o.y); if (k > 0.8) this.ui.ruf('HUI!'); this.welt.wackel = Math.max(this.welt.wackel, k * 0.5);
  }
  /** Bewegt die Pfanne um einen Rechenschritt, immer gleich lang und nie zu weit: Springt sie bei einem Ruckler in einem Satz ans Ziel, fährt sie durch das Essen hindurch */
  ruecken(dt) {
    const pf = this.pf, vx = pf.x, vz = pf.z, weit = (this.sachte ? 0.6 : 1.8) * dt; let y = this.laden ? -0.01 + Math.sin(this.zeit * 50) * (0.003 * this.laden + Math.max(0, this.laden - 1) * 0.014) : this.hebt, kipp = this.laden * -0.1;
    if (this.wurf >= 0) { const alt = this.wurf; this.wurf += dt / 0.36; if (alt < 0.3 && this.wurf >= 0.3) this.werfen(); const t = Math.min(1, this.wurf); y = t < 0.3 ? -0.03 * (t / 0.3) : 0.1 * Math.sin(((t - 0.3) / 0.7) * Math.PI) * (0.4 + this.kraft); kipp = -0.1 + Math.sin(t * Math.PI) * 0.35 * (0.4 + this.kraft * 0.6); if (this.wurf >= 1) { this.wurf = -1; this.ui.kraft(0); } }
    const u = Math.min(1, dt * 16); pf.x += klemm((this.ziel.x - pf.x) * u, -weit, weit); pf.z += klemm((this.ziel.z - pf.z) * u, -weit, weit); pf.y += (y - pf.y) * Math.min(1, dt * 30); pf.kx += (klemm((pf.z - vz) / Math.max(dt, 0.004) * 0.1, -0.3, 0.3) + kipp - pf.kx) * Math.min(1, dt * 14); pf.kz += (klemm(-(pf.x - vx) / Math.max(dt, 0.004) * 0.1, -0.3, 0.3) - pf.kz) * Math.min(1, dt * 14);
    hilf.rotation.set(pf.kx, 0, pf.kz); hilf.updateMatrix(); const q = hilf.quaternion; this.welten.fest.setNextKinematicTranslation({ x: pf.x, y: pf.y, z: pf.z }); this.welten.fest.setNextKinematicRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
  }
  /** Der Wender schiebt ein Stück, aber nicht über den Rand hinaus */
  schieben() {
    const h = this.hand, e = h && this.gezogen && this.welten.koerper.get(h.st.i); if (!e) return; const p = e.b.translation(), v = e.b.linvel(), pf = this.pf, x = h.x + h.dx - pf.x, z = h.z + h.dz - pf.z, k = Math.min(1, 0.19 / (Math.hypot(x, z) || 1));
    e.b.setLinvel({ x: klemm((pf.x + x * k - p.x) * 13, -1.6, 1.6), y: Math.min(0.4, v.y), z: klemm((pf.z + z * k - p.z) * 13, -1.6, 1.6) }, true);
  }
  /** Über den Pfannenrand gezogen, ungefähr zu ihm hin */
  drueber(h, c, s) { const pf = this.pf, x = h.x + h.dx - pf.x, z = h.z + h.dz - pf.z, r = Math.hypot(x, z); return r > 0.24 && Math.hypot(c[0] - pf.x, c[2] - pf.z) > 0.1 && x * s.x + z * s.z > 0.4 * r * Math.hypot(s.x, s.z); }
  schritt(dt) {
    super.schritt(dt); const pf = this.pf; if (this.laden) { this.laden = this.zuFest(dt); this.ui.kraft(this.laden); }
    if (this.eiKraft) { this.eiKraft = Math.min(1, this.eiKraft + dt / (datenVon(PLAN.id).EI?.dauer || 1.15)); this.ui.kraft(this.eiKraft); }
    this.welten.schritt(dt, (h) => { this.ruecken(h); this.schieben(); }); hilf.rotation.set(pf.kx, 0, pf.kz); const q = hilf.quaternion; for (const c of [this.bild.p.children[0], this.bild.p.children[1]]) { c.position.set(pf.x, pf.y + (c === this.bild.p.children[1] ? 0.003 : 0), pf.z); c.quaternion.copy(q); }
    this.fuettert(); this.wurfSchritt(dt); this.daneben(); const ruhig = this.welten.ruhig(0.03); if (!ruhig) this.bewegt = true; if (this.bewegt && this.sendeUhr > (ruhig ? 0.05 : this.flug?.an ? 0.09 : 0.22)) this.melden(); this.zeigeTeile(); this.welt.sonne.target.updateMatrixWorld();
    const o = this.g.position; let heiss = 0; for (const st of this.teile) { const b = Math.max(...st.b); heiss = Math.max(heiss, b); if (this.welt.teilchen.rate('x' + st.i, 9 * [0, 0.5, 1, 1.8][this.hitze], dt)) { const k = koerper(st), g = Math.cbrt(k.volumen) * 0.62, w = Math.random() * 6.28; if (!this.rost) this.welt.teilchen.blasen('y', o.x + st.p[0] + Math.cos(w) * g, o.y + 0.006, o.z + st.p[2] + Math.sin(w) * g, 0.012, 3, 0.05); } if (b > 1.25) this.welt.teilchen.rauch('z' + st.i, o.x + st.p[0], o.y + st.p[1] + 0.05, o.z + st.p[2], b > GAR.verbrannt ? 0.5 : 0.3, dt, b > GAR.verbrannt); } this.lage(dt);
    if (!this.rost) this.welt.teilchen.blasen('oel', o.x + pf.x, o.y + 0.005, o.z + pf.z, 0.21, this.teile.length ? 0.35 * this.hitze : 0.1, dt); else if (this.hitze && this.welt.teilchen.rate('glut', 2 + this.hitze * 2, dt)) this.welt.teilchen.spritzer(o.x + Z(-0.16, 0.16), o.y - 0.03, o.z + Z(-0.16, 0.16), 0xff8a2a, 1, 0.5, o.y - 0.06);
    this.ton.braten(this.teile.length ? 0.35 + 0.25 * this.hitze + (heiss > 1.5 ? 0.3 : 0) : 0.05);
    // Wender folgt dem Zeiger, hebt beim Wenden an
    const fliegt = this.sicht > 0.1, unter = fliegt ? null : this.hand?.st || this.treffer(...this.maus)?.st; if (unter) { this.letzt = unter; this.letztUhr = 2.2; } this.letztUhr -= dt; if (this.letztUhr < 0 || !this.teile.includes(this.letzt)) this.letzt = null; this.umrande(unter); const [mx, mz] = this.wendeUhr > 0 ? this.wOrt : this.auf(...this.maus, 0.02); this.wendeUhr -= dt; const W = this.wender; W.visible = !fliegt && Math.hypot(mx, mz) < 0.6 && (!tippen() || this.gedrueckt || this.wendeUhr > 0); const hebt = this.wendeUhr > 0 ? Math.sin((1 - this.wendeUhr / 0.28) * Math.PI) : 0; W.position.x += (klemm(mx, -0.3, 0.3) - 0.01 - W.position.x) * Math.min(1, dt * 26); W.position.z += (klemm(mz, -0.26, 0.3) + 0.06 - W.position.z) * Math.min(1, dt * 26); W.position.y = 0.012 + hebt * 0.1 + Math.max(0, Math.hypot(mx, mz) - 0.2) * 0.5; W.rotation.set(-0.1 - hebt * 0.7, 0.75, 0);
    if (this.letzt) { const st = this.letzt, un = braunVon(st.b, dreheZurueck(st.q, [0, -1, 0])); this.ui.schildchen(this.welt.schirm(o.x + st.p[0], o.y + st.p[1] + 0.13, o.z + st.p[2]), `${ZUTATEN[st.z].name}: ${garText(st)} · unten ${braunText(un)}`, un > GAR.eilt || st.k > GAR.matsch ? 'schlecht' : st.k > GAR.roh && un > GAR.blass ? 'gut' : ''); } else this.ui.schildchen(null);
  }
  daneben() { const pf = this.pf; for (const st of [...this.teile]) { const r = Math.hypot(st.p[0] - pf.x, st.p[2] - pf.z); if (st.p[1] < -0.12 || r > 0.75 || (r > 0.42 && st.p[1] < 0.03)) this.verloren(st, st.p[0], st.p[2] + 0.9); } }
  /** Pfanne zurück auf die Flamme und warten, bis alles liegt: Sonst hinge für die anderen ein Stück in der Luft */
  absetzen() { this.hand = null; this.ziel.x = this.ziel.z = this.laden = 0; this.wurf = -1; for (let i = 0; i < 80 && (i < 10 || !this.welten.ruhig(0.05)); i++) { this.welten.grob = i >= 10; this.welten.schritt(1 / 60, (h) => this.ruecken(h)); } this.daneben(); }      // Steht die Pfanne wieder, genügt es grob: Das rechnet alles in einem einzigen Bild, und fein stockte es
  ende() { this.wurfEnde(); this.absetzen(); this.melden(); super.ende(); for (const m of Object.values(this.leucht)) m.dispose(); this.ton.braten(0); for (const c of [this.bild.p.children[0], this.bild.p.children[1]]) { c.position.set(0, c === this.bild.p.children[1] ? 0.003 : 0, 0); c.rotation.set(0, 0, 0); } }
}
Object.assign(Braten.prototype, PFANNENWURF);

// ---------- Topf ----------
class Ruehren extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Kochen'; this.weit = [0.8, 0.62]; this.mitte = [0, 0.13, 0]; this.neigung = 0.98; this.welten = new Physik('topf'); for (const t of this.teile) this.welten.dazu(t, { reibung: 0.2 }); this.bild.h.zeige(this.teile); this.welt.schattenfang.visible = false; this.kelle = G.kelle(); this.g.add(this.kelle); this.dreht = 0; this.kx = 0.08; this.kz = 0.02; this.zx = 0.08; this.zz = 0.02; this.salz = this.gef.salz; this.geruehrt = 0; this.hitze = this.gef.hitze;
    this.ui.hitze(this.hitze, (s) => { this.hitze = s; this.sende({ t: 'hitze', z: this.z, s }); this.ton.klang('klick'); }); this.leiste = [[tippen() ? 'finger' : 'maus', 'Im Kreis rühren']]; this.ui.knopf('Salzen', { halten: (an) => { this.salzt = an; if (!an) this.salzUhr = 0; } }); this.streuer = G.salzstreuer(); this.streuer.visible = false; this.g.add(this.streuer); this.salzUhr = 0; this.infos();
  }
  hoehe() { return PFANNE_H; }
  zeiger(art, px, py) { const [x, z] = this.auf(px, py, 0.17), r = Math.hypot(x, z), k = Math.min(1, 0.15 / (r || 1)); this.maus = [px, py]; if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; this.zx = x * k; this.zz = z * k; }
  taste(k, an) { if (k === 'Space') { this.salzt = an; if (!an) this.salzUhr = 0; } if (an && /^Digit[123]$/.test(k)) this.ui.hitzeSetzen(+k[5]); }
  infos() { const s = this.salz, fehlt = s < 4 && Object.values(this.stand.z.gaeste).some((g) => g.zustand === 'wartet' && rezept(g).salz); if (fehlt) { this.ui.info('<b class="achtung">Da fehlt noch Salz!</b>', true); return; } this.ui.info(`Salz: ${s < 4 ? 'keins' : s < 12 ? 'eine Prise' : s < 30 ? 'gut gewürzt' : s < 47 ? 'sehr mutig' : 'das Tote Meer'}`); }
  schritt(dt) {
    super.schritt(dt); const ox = this.kx, oz = this.kz, u = Math.min(1, dt * 18); this.kx += (this.zx - this.kx) * u; this.kz += (this.zz - this.kz) * u; const vx = (this.kx - ox) / Math.max(dt, 0.004), vz = (this.kz - oz) / Math.max(dt, 0.004), dreh = this.kx * vz - this.kz * vx; this.dreht += dreh * dt * 260; this.dreht *= Math.exp(-dt * 0.9); this.dreht = klemm(this.dreht, -16, 16); this.geruehrt += Math.abs(dreh) * dt * 60; const om = this.dreht, hW = G.TOPF_WASSER + Math.min(1, (this.gef.ruhe || 0) / 30) * 0.06;
    this.welten.schritt(dt, (h) => { for (const e of this.welten.koerper.values()) { const p = e.b.translation(), v = e.b.linvel(), m = e.b.mass(), g = Math.cbrt(koerper(e.st).volumen) * 0.6, tief = klemm((hW - p.y + g) / (2 * g), 0, 1); if (tief <= 0) continue; const auf = (0.86 + 0.3 * klemm((e.st.k - 0.3) / 0.5, 0, 1)) * WELT.g * 1.02 * tief, w = this.zeit * 2.4 + e.st.i, zx = -p.z * om + (p.x > this.kx - 0.08 && p.x < this.kx + 0.08 && Math.abs(p.z - this.kz) < 0.08 ? vx * 0.5 : 0) + Math.cos(w) * 0.05 * this.hitze, zz = p.x * om + Math.sin(w * 1.3) * 0.05 * this.hitze; e.b.applyImpulse({ x: (zx - v.x) * 3.4 * tief * m * h, y: (auf + (0 - v.y) * 4 * tief + Math.sin(w * 2.1) * 0.5 * this.hitze) * m * h, z: (zz - v.z) * 3.4 * tief * m * h }, true); if (Math.abs(om) > 12.5 && p.y > hW - 0.04 && Math.random() < h * 2.5) { const r = Math.hypot(p.x, p.z) || 1; e.b.setLinvel({ x: (p.x / r) * 1.3, y: 2.6, z: (p.z / r) * 1.3 }, true); this.ui.ruf('Nicht so wild!', 'schlecht'); } } });
    for (const st of [...this.teile]) if (Math.hypot(st.p[0], st.p[2]) > 0.34 || st.p[1] < -0.2) this.verloren(st, st.p[0], st.p[2] + 0.9);
    if (this.geruehrt > 1.6) { this.geruehrt = 0; this.melden({ ruehrt: true, salz: this.salz }); this.ton.klang('blubb', 0.6); } this.zeigeTeile(); const o = this.g.position; this.bild.w.rotation.y -= om * dt * 0.6; if (Math.abs(om) > 7 && this.welt.teilchen.rate('tw', 8, dt)) this.welt.teilchen.spritzer(o.x + Math.cos(this.zeit * 9) * 0.18, o.y + hW, o.z + Math.sin(this.zeit * 9) * 0.18, 0xf2d79a, 4, 0.7);
    this.kelle.position.set(this.kx, hW - 0.1, this.kz); this.kelle.rotation.set(0.1, Math.atan2(this.kx, this.kz) * 0.25 + 0.5 + this.dreh, 0);
    if (this.salzt) { this.salzUhr += dt; this.salz += dt * (this.ab ? 0 : 14); if (this.salzUhr > 2.3 && !this.ab) { this.ab = true; this.salz += 55; this.ui.ruf('Der Deckel ist ab!', 'schlecht'); this.ton.klang('platsch'); this.welt.teilchen.spritzer(o.x, o.y + 0.3, o.z, FARBE.WEISS, 50, 0.7); } if (this.welt.teilchen.rate('sz', 60, dt)) for (let i = 0; i < 2; i++) this.welt.teilchen.matt.dazu({ x: o.x + Z(-0.05, 0.05), y: o.y + 0.34, z: o.z + Z(-0.04, 0.04), vx: 0, vy: -0.4, vz: 0, g: -4, r: 0.004, zeit: 0.3, ab: 0.9, f: FARBE.WEISS }); if (this.welt.teilchen.rate('st', 5, dt)) this.ton.klang('salz'); this.infos(); } else if (this.salzen) this.melden({ salz: this.salz }); this.salzen = this.salzt; this.streuer.visible = !!this.salzt; this.streuer.position.set(0.02, 0.42 + Math.sin(this.zeit * 34) * 0.02, 0); this.streuer.rotation.set(0, this.dreh, 2.6);
    this.raus = allesGar(this.teile, 'gekocht'); this.ui.fertigKnopf(this.raus ? 'Herausnehmen' : this.teile.length ? 'Kurz weg' : 'Fertig', this.raus || !this.teile.length ? '' : 'kocht weiter', this.raus); this.ton.braten(0.1); this.ton.kochen(this.teile.length ? 0.3 + 0.25 * this.hitze : 0.1); const st = this.treffer(...this.maus)?.st; if (st) { this.letzt = st; this.lu = 2.5; } this.lu -= dt; if (this.lu > 0 && this.teile.includes(this.letzt)) this.ui.schildchen(this.welt.schirm(o.x + this.letzt.p[0], o.y + this.letzt.p[1] + 0.1, o.z + this.letzt.p[2]), `${ZUTATEN[this.letzt.z].name}: ${garText(this.letzt)}`, this.letzt.k > GAR.matsch || this.letzt.k < GAR.roh ? '' : 'gut'); else { const roh = this.teile.filter((t) => t.k < GAR.roh).length; this.ui.schildchen(this.teile.length ? this.welt.schirm(o.x - this.vorn[0] * 0.2, o.y + 0.36, o.z - this.vorn[1] * 0.2) : null, roh ? `${roh} von ${this.teile.length} Stück noch roh. Was schwimmt, ist gar.` : 'Alles gar!', roh ? '' : 'gut'); }
  }
  ende() { this.melden({ salz: this.salz }); super.ende(); this.ton.braten(0); this.ton.kochen(0); }
}

// ---------- Anrichten ----------
/** Zu welcher Bestellung passt dieser Teller am besten? */
/** Für wen dieser Teller ist: für den, dessen Bestellung am besten dazu passt; passt er zu mehreren gleich gut, für den, der davor steht (platz) */
export function passend(z, teile, platz = null) { let best = null, wert = -9; for (const g of Object.values(z.gaeste)) if (g.zustand === 'wartet') { const r = rezept(g); let w = -0.002 * g.geduld / Math.max(1, g.geduldMax) + (platz && g.platz === platz ? 0.4 : 0); for (const t of r.teile) w += teile.some((x) => x.z === t.z) ? 2 : -0.5; for (const x of new Set(teile.map((y) => y.z))) if (!r.teile.some((t) => t.z === x)) w -= 1.5; if (w > wert) { wert = w; best = g; } } return best; }
class Anrichten extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Anrichten'; this.weit = [1.0, 0.68]; this.mitte = [0, 0.02, 0.01]; this.fertigText = 'Anrichten fertig'; this.nurKnopf = true; this.teller = this.gef.teller; this.haufen = this.bild.teller.haufen; this.welten = new Physik('teller'); for (const t of this.teile) this.welten.dazu(t); this.haufen.zeige(this.teile); this.sauce = this.teller.sauce.map((x) => [...x]); this.gruen = this.teller.gruen.map((x) => [...x]); this.salz = this.teller.salz; this.netz = null; this.dressing = hatDressing(this.teile); this.malDreh = Number.isInteger(this.teller.dreh) ? this.teller.dreh : (this.viertel + 4) % 4;      // gemalt wird so, dass es von hier aus aufrecht steht; hat jemand schon angefangen, in dessen Richtung weiter
    this.tunke = PLAN.TUNKE?.name || (this.dressing ? 'Dressing' : PLAN.SAUCE || 'Sauce'); this.boot = PLAN.TUNKE ? G.ketchupflasche(PLAN.TUNKE.farbe) : G.sauciere(this.dressing ? 0xe9cf7a : 0x6e2d0c); this.boot2 = PLAN.TUNKE2 ? G.ketchupflasche(PLAN.TUNKE2.farbe) : new Group(); this.tropf = [new Color(PLAN.TUNKE ? PLAN.TUNKE.farbe : this.dressing ? 0xe9cf7a : 0x7a3512), new Color(PLAN.TUNKE2?.farbe ?? 0)]; this.zweig = petersilie(); this.streuer = G.salzstreuer(); for (const o of [this.boot, this.boot2, this.zweig, this.streuer]) {      // TUNKE2: Wo zwei Flaschen stehen (Chilbi: Senf und Ketchup), gibt es zwei Werkzeuge. Ein Klecks aus der zweiten trägt eine 1 als fünften Wert
    this.g.add(o); o.visible = false; o.traverse((x) => { x.castShadow = true; }); } const deko = (o, x, z, w = 0) => { const [lx, lz] = this.lokal(x, z); o.position.set(lx, -TELLERHOEHE, lz); o.rotation.y = w + this.dreh; this.g.add(o); o.traverse((y) => { y.castShadow = true; }); };
    // Von der Küche her gesehen ist die Theke nur 75 cm tief: Dort rückt alles etwas zusammen, sonst hinge die Serviette über die Kante
    if (regeln(PLAN.id).karton) { /* am Imbisswagen stehen die Bleche dicht an dicht: keine Butter, keine Glocke, keine Stoffserviette */ } else if (this.von != null) { deko(G.butter(), -0.42, -0.12, 0.2); deko(G.serviette(), -0.42, 0.17, 0.15); deko(G.glocke(), 0.4, -0.2); } else { deko(G.butter(), -0.41, 0.05, 0.2); deko(G.serviette(), -0.41, 0.28, 0.15); deko(G.glocke(), 0.38, -0.2); }      // am Imbisswagen gibt es weder Butter noch Glocke
    this.werkzeuge = [{ id: 'hand', text: 'Hand', bild: 'hand' }, { id: 'sauce', text: this.tunke, bild: PLAN.TUNKE?.art || 'sauce' }, PLAN.TUNKE2 ? { id: 'sauce2', text: PLAN.TUNKE2.name, bild: PLAN.TUNKE2.art } : { id: 'gruen', text: 'Petersilie', bild: 'gruen' }, { id: 'salz', text: 'Salz', bild: 'salz' }, ...(hatGeraet(this.stand.z, 'spender') ? [{ id: 'spender', text: 'Spender', bild: 'spender' }] : [])]; this.pumpe = G.saucenspender(PLAN.TUNKE?.farbe ?? (this.dressing ? 0xe9cf7a : 0x6e2d0c)); this.pumpe.visible = false; this.g.add(this.pumpe); this.gepumpt = 0; this.waehle('hand'); this.uhr = 0; this.zeigeSauce(); this.zeigeGruen(); this.ui.knopf('Blick des Gastes', { halten: (an) => this.gastSchaut(an) });
  }
  hoehe() { return (PLAN.SCHIENE ? this.st.h : THEKE) + 0.002 + TELLERHOEHE; }      // genau dort, wo welt.js den Teller hinstellt: An der Durchreiche und an der Klappe steht er auf seinem Blech
  grundHoehe(x, z) { const r = Math.hypot(x, z); return r < 0.172 ? 0 : r < 0.277 ? (r - 0.172) * 0.21 : -TELLERHOEHE; }
  waehle(w) { this.werkzeug = w; this.giesst = false; this.hand = null; const t = tippen(); this.leiste = { hand: [[t ? 'finger' : 'maus', 'Verschieben'], ['dreh', t ? 'Tippen: umdrehen' : 'Klick: umdrehen']], sauce: [['klick', 'Halten: giessen']], sauce2: [['klick', 'Halten: giessen']], gruen: [['klick', 'Hinlegen']], salz: [['klick', 'Halten: salzen']], spender: [['klick', 'Einmal drücken: eine Portion. Nur einmal!']] }[w]; this.ui.leiste(this.leiste); }
  /** Saucenspender: Der erste Druck legt eine saubere Portion genau dorthin, jeder weitere spritzt daneben (die Pfütze macht der Server) */
  pumpen(x, z) { this.sende({ t: 'spender' }); this.ton.klang('pumpe'); this.druck = 1; if (this.gepumpt++) return; for (let i = 0; i < 16; i++) { const w = i * 2.4, r = 0.011 * Math.sqrt(i); this.tropfen(x + Math.cos(w) * r, z + Math.sin(w) * r); } this.zeigeSauce(); this.speichern(); }
  taste(k, an) { if (!an) { if (k === 'KeyG') this.gastSchaut(false); return; } if (/^Digit[1-5]$/.test(k) && this.werkzeuge[+k[5] - 1]) this.ui.werkzeugSetzen(this.werkzeuge[+k[5] - 1].id); if (k === 'KeyG') this.gastSchaut(true); if (this.hand && (k === 'KeyQ' || k === 'KeyR')) this.hand.dreh = (this.hand.dreh || 0) + (k === 'KeyQ' ? -0.5 : 0.5); }
  rad(d) { if (this.hand) this.hand.dreh = (this.hand.dreh || 0) + d * 0.004; }
  zeiger(art, px, py) {
    this.maus = [px, py]; if (art === 'runter') { this.gedrueckt = true; this.start = [px, py, performance.now()]; if (this.werkzeug === 'hand') { const t = this.treffer(px, py); if (t) { const [x, z] = this.auf(px, py, t.st.p[1] + 0.05); this.hand = { st: t.st, dx: t.st.p[0] - x, dz: t.st.p[2] - z, x, z, zug: false }; } else { const g = this.gruen.findIndex(([gx, gy, gz]) => { const [x, z] = this.auf(px, py, gy / 1000 + 0.01); return Math.hypot(x - gx / 1000, z - gz / 1000) < 0.045; }); if (g >= 0) { this.gruen.splice(g, 1); this.zeigeGruen(); this.speichern(); } } } else if (this.werkzeug === 'gruen') { const [x, z] = this.zielPunkt(px, py); if (this.gruen.length < 14 && Math.hypot(x, z) < 0.3) { const o = this.oben(x, z); this.gruen.push([x, o.h + 0.002, z].map((v) => Math.round(v * 1000)).concat(Math.round(Math.random() * 628))); this.zeigeGruen(); this.ton.klang('legt'); this.speichern(); } } else if (this.werkzeug === 'spender') { const [x, z] = this.zielPunkt(px, py); if (Math.hypot(x, z) < 0.3) this.pumpen(x, z); } else this.giesst = true; } else if (art === 'bewegt') { if (this.hand) { if (Math.hypot(px - this.start[0], py - this.start[1]) > 9) this.hand.zug = true; const [x, z] = this.auf(px, py, 0.09); this.hand.x = x; this.hand.z = z; } } else if (art === 'hoch') { this.gedrueckt = false; if (this.hand && !this.hand.zug) this.umdrehen(this.hand.st); if (this.hand?.zug) this.nachsauce = 0.5; this.hand = null; if (this.giesst) { this.giesst = false; this.speichern(); } }
  }
  zielPunkt(px, py) { const t = this.treffer(px, py); if (t) { const [o, r] = this.strahlVon(px, py); return [o[0] + r[0] * t.t, o[2] + r[2] * t.t]; } return this.auf(px, py, 0); }
  umdrehen(st) { const e = this.welten.koerper.get(st.i); if (!e) return; const p = e.b.translation(), h = 1.35 * WELT.hoch, t = (2 * h) / WELT.g, w = Math.random() * 6.28; e.b.setTranslation({ x: p.x, y: p.y + 0.015, z: p.z }, true); e.b.setLinvel({ x: (-p.x * 0.3) / WELT.lang, y: h, z: (-p.z * 0.3) / WELT.lang }, true); e.b.setAngvel({ x: Math.cos(w) * (Math.PI / t), y: 0, z: Math.sin(w) * (Math.PI / t) }, true); this.ton.klang('wusch', 0.3); this.bewegt = true; this.nachsauce = 0.7; }
  /** Ein Tropfen landet, läuft auf schrägen Flächen hinunter und bleibt liegen */
  tropfen(x, z) {
    let o = this.oben(x, z), r = Z(17, 25); for (let i = 0; i < 9 && o.n && o.n[1] < 0.93; i++) { if (i % 2 === 0) this.klecks(x, o.h, z, r * 0.62); x += o.n[0] * 0.013; z += o.n[2] * 0.013; const n = this.oben(x, z); if (n.h > o.h + 0.004) break; o = n; r *= 0.97; } if (Math.hypot(x, z) < 0.31) this.klecks(x, o.h, z, r);
  }
  klecks(x, y, z, r) { const zwei = this.werkzeug === 'sauce2', q = [x * 1000, y * 1000, z * 1000], da = this.sauce.find((s) => !s[4] === !zwei && Math.hypot(s[0] - q[0], (s[1] - q[1]) * 1.5, s[2] - q[2]) < 11); if (da) { da[3] = Math.min(40, da[3] + 1.1); return; } if (this.sauce.length < 90) this.sauce.push([...q.map(Math.round), Math.round(r), ...(zwei ? [1] : [])]); else { if (!(this.zeit - this.leer < 1.3)) { this.leer = this.zeit; this.ton.klang('pfft'); this.ui.ruf(['Pffft!', 'Prööt!', 'Die Flasche kann nicht mehr!'][this.leerMal = ((this.leerMal ?? -1) + 1) % 3]); } const l = this.sauce.filter((s) => !s[4] === !zwei); if (l.length) l[Math.floor(Math.random() * l.length)][3] = Math.min(44, r + 8); } }
  zeigeSauce() { if (!this.netz) { this.bild.teller.sauce?.zeige([]); this.bild.teller.sauce2?.zeige([]); this.netz = new SauceNetz(saucenArt(this.dressing), 130); this.g.add(this.netz); if (PLAN.TUNKE2) { this.netz2 = new SauceNetz(PLAN.TUNKE2.art, 130); this.g.add(this.netz2); } } const [eins, zwei] = zweiSaucen(this.sauce); this.netz.zeige(eins); this.netz2?.zeige(zwei); }
  zeigeGruen() { this.gBild ||= (() => { const g = new Group(); this.g.add(g); return g; })(); this.bild.teller.gruen.visible = false; this.gBild.clear(); for (const [x, y, z, w] of this.gruen) { const p = petersilie(); p.position.set(x / 1000, y / 1000, z / 1000); p.rotation.y = w / 100; this.gBild.add(p); } }
  speichern() { this.melden({ sauce: this.sauce, gruen: this.gruen, salz: Math.round(this.salz), ...(this.sauce.length || this.gruen.length ? { dreh: this.malDreh } : {}) }); this.uhr = 9; }
  schritt(dt) {
    super.schritt(dt); this.welten.schritt(dt, () => { const h = this.hand; if (!h || !h.zug) return; const e = this.welten.koerper.get(h.st.i); if (!e) return; const p = e.b.translation(), u = this.oben(p.x, p.z, h.st).h + Math.cbrt(koerper(h.st).volumen) * 0.75 + 0.03; e.b.setLinvel({ x: klemm((h.x + h.dx - p.x) * 15, -2.6, 2.6), y: klemm((u - p.y) * 13, -2, 2), z: klemm((h.z + h.dz - p.z) * 15, -2.6, 2.6) }, true); const a = e.b.angvel(); e.b.setAngvel({ x: a.x * 0.85, y: h.dreh ? h.dreh * 14 : a.y * 0.8, z: a.z * 0.85 }, true); if (h.dreh) h.dreh = Math.abs(h.dreh) < 0.04 ? 0 : h.dreh * 0.8; });
    this.daneben(); const ruhig = this.welten.ruhig(); if (!ruhig) this.bewegt = true;
    if (this.nachsauce > 0 && (this.nachsauce -= dt) <= 0) { this.saucenHoehe(); this.zeigeSauce(); this.zeigeGruen(); this.speichern(); } else if (this.bewegt && this.sendeUhr > (ruhig ? 0.05 : 0.3)) this.melden();
    const h = this.haufen; for (const st of this.teile) { const m = h.netze.get(st.i); if (m) { m.position.fromArray(st.p); m.quaternion.fromArray(st.q); } } this.umrande(this.hand?.st || (this.werkzeug === 'hand' && !tippen() ? this.treffer(...this.maus)?.st : null));
    const [x, z] = this.zielPunkt(...this.maus), w = this.werkzeug, zeigen = !tippen() || this.gedrueckt, giess = w === 'sauce' || w === 'sauce2', B = w === 'sauce2' ? this.boot2 : this.boot, o = this.g.position; this.boot.visible = this.boot2.visible = false; B.visible = giess && zeigen; this.zweig.visible = w === 'gruen' && zeigen; this.streuer.visible = w === 'salz' && zeigen; this.kippen = (this.kippen || 0) + ((this.giesst ? 1 : 0) - (this.kippen || 0)) * Math.min(1, dt * 12);
    if (giess) { const s = this.malt ? 0.62 : 1, [bx, bz] = this.lokal(0.175 * s, 0.065 * s); B.scale.setScalar(s); B.rotation.set(0, -0.35 + this.dreh, 0.12 + this.kippen * 0.62); B.position.set(x + bx, (0.17 + this.kippen * 0.05) * (0.4 + 0.6 * s), z + bz); if (this.giesst && this.kippen > 0.6) { this.ton.giessen(1); for (let i = this.welt.teilchen.rate('sc', 26, dt); i > 0; i--) { this.tropfen(x + Z(-0.009, 0.009), z + Z(-0.009, 0.009)); this.welt.teilchen.matt.dazu({ x: o.x + x + this.rechts[0] * 0.012, y: o.y + 0.2, z: o.z + z + this.rechts[1] * 0.012, vx: -0.05 * this.rechts[0], vy: -0.6, vz: -0.05 * this.rechts[1], g: -9, r: 0.011, hoch: 2.4, zeit: 0.16, ab: 0.95, f: this.tropf[w === 'sauce2' ? 1 : 0] }); } this.zeigeSauce(); } else this.ton.giessen(0); } else this.ton.giessen(0);
    this.pumpe.visible = w === 'spender' && zeigen; if (w === 'spender') { this.druck = Math.max(0, (this.druck || 0) - dt * 5); const [bx, bz] = this.lokal(0.1, 0); this.pumpe.rotation.y = this.dreh; this.pumpe.scale.set(1, 1 - this.druck * 0.1, 1); this.pumpe.position.set(x + bx, 0.012, z + bz); }
    if (w === 'gruen') this.zweig.position.set(x, 0.1 + Math.sin(this.zeit * 4) * 0.006, z); if (w === 'salz') { this.streuer.position.set(x, 0.3 + (this.giesst ? Math.sin(this.zeit * 34) * 0.02 : 0), z); this.streuer.rotation.set(0, this.dreh, this.giesst ? 2.6 : 0.3); if (this.giesst) { this.salz = Math.min(200, this.salz + dt * 14); if (this.welt.teilchen.rate('s2', 5, dt)) this.ton.klang('salz'); for (let i = this.welt.teilchen.rate('s3', 70, dt); i > 0; i--) this.welt.teilchen.matt.dazu({ x: o.x + x + Z(-0.03, 0.03), y: o.y + 0.2, z: o.z + z + Z(-0.03, 0.03), vx: 0, vy: -0.3, vz: 0, g: -5, r: 0.0034, zeit: 0.5, ab: 0.95, boden: o.y + 0.004, f: FARBE.WEISS }); } }
    if ((this.uhr += dt) > 0.45 && (ruhig || this.zeit - (this.geurteilt || 0) > 1)) { this.uhr = 0; this.geurteilt = this.zeit; this.urteil(); }      // auch wenn noch etwas wackelt, spätestens jede Sekunde
  }
  /** Goldene Punkte auf dem Teller zeigen, was der Gast gemalt haben möchte. Was schon bedeckt ist, wird grün. */
  zeigeVorlage(g, punkte) {
    const v = punkte || (g?.wunsch && vorlage(g.wunsch, g.zeichen)?.map((p) => [p[0], p[1], false])) || []; this.malt = v.length > 0; if (!v.length && !this.punkte) return;
    this.punkte ||= (() => { const m = new InstancedMesh(new CircleGeometry(0.0072, 14).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false, depthTest: false }), 90); m.frustumCulled = false; m.renderOrder = 9; this.g.add(m); return m; })();
    this.punkte.count = Math.min(90, v.length); v.slice(0, 90).forEach(([x, z, da], i) => { hilf.position.set(x, this.oben(x, z).h + 0.0035, z); hilf.rotation.set(0, 0, 0); hilf.scale.setScalar(da ? 0.62 : 1); hilf.updateMatrix(); this.punkte.setMatrixAt(i, hilf.matrix); this.punkte.setColorAt(i, da ? PUNKT_DA : PUNKT); }); this.punkte.instanceMatrix.needsUpdate = true; if (this.punkte.instanceColor) this.punkte.instanceColor.needsUpdate = true;
  }
  urteil() {
    const g = passend(this.stand.z, this.teile, this.z), t = { teile: this.teile, sauce: this.sauce, gruen: this.gruen, salz: this.salz, dreh: this.malDreh }; this.fuer = g?.id; if (!g) { this.zeigeVorlage(null); this.ui.info('Keine Bestellung wartet auf diesen Teller.'); return; } const l = makel(t, g), offen = l.filter((m) => m.sichtbar && !m.wunsch), zu = l.filter((m) => !m.sichtbar), rat = offen.some((m) => ['verbrannt', 'dreck', 'falsch'].includes(m.art)) ? 'Umdrehen oder etwas drüber!' : offen.some((m) => m.art === 'trockenteller' || m.art === 'falschetunke') ? `${PLAN.TUNKE2 && GERICHTE[g.gericht]?.tunke === 2 ? PLAN.TUNKE2.name : this.tunke} drüber!` : '';
    const w = l.wunsch, W = hier().WUENSCHE[g.wunsch]; this.zeigeVorlage(g, w?.punkte); if (w?.ok && !this.warOk && this.zeit > 1) this.ton.klang('ding', 0.7); this.warOk = !!w?.ok;
    // Noch ist nichts passiert: Es zählt erst, wenn der Teller vor dem Gast steht
    this.ui.info(`${woGast(g) || g.name}: ` + (w ? `<span class="wunsch${w.ok ? ' ok' : ''}">${W.kurz}${g.wunsch === 'monogramm' ? ` «${g.zeichen}»` : ''}${w.text ? ` · ${w.text}` : ''}</span>` : '') + (offen.length ? `<b class="achtung">Das fällt noch auf: ${offen.map(nenne).join(', ')}.</b> ${rat}` : w && !w.ok ? '<b class="achtung">Jetzt fehlt nur noch der Wunsch.</b>' : '<b class="gut">Der Gast wird nichts merken!</b>') + (zu.length ? ` <i>Vertuscht: ${zu.map(nenne).join(', ')}</i>` : ''), true);
  }
  /** Sauce und Petersilie liegen wieder auf dem, was jetzt darunter ist */
  saucenHoehe() { for (const s of this.sauce) s[1] = Math.round(this.oben(s[0] / 1000, s[2] / 1000).h * 1000); for (const s of this.gruen) s[1] = Math.round(this.oben(s[0] / 1000, s[2] / 1000).h * 1000) + 2; }
  daneben() { for (const st of [...this.teile]) if (st.p[1] < -0.1 || Math.abs(st.p[0]) > 0.62 || Math.abs(st.p[2]) > 0.5) this.verloren(st, -0.8, st.p[2]); }
  ende() { this.hinlegen(); if (this.nachsauce > 0) this.saucenHoehe(); this.speichern(); this.ton.giessen(0); super.ende(); this.bild.teller.gruen.visible = true; this.bild.teller.sauceStand = null; }
}
const PUNKT = new Color(0xffb520), PUNKT_DA = new Color(0x63c96c);

// ---------- Schöpfen (Mensa) ----------
// Am Schöpftisch, immer von der Küche her gesehen: vorne die Schalen, dahinter auf dem Pass das Tablett des Gasts mit seinen drei Fächern.
// Je Zutat eine Kelle. Ein Klick kippt sie dort aus, wo der Zeiger gerade ist: Was herausfällt, fällt wirklich, rollt und hüpft über die Stege.
// Hier drin zeigt x nach rechts (in der Welt +z) und z zu einem hin (in der Welt −x): so, wie das Tablett selbst misst (tablett.js).
const KELLE_Y = 0.15, SAUCE4 = new Color(0xc2371c), KAESE = new Color(0xf6e3a1);
class Schoepfen extends Mini {
  constructor(u, id) {
    super({ ...u, von: 3 }, id); this.g.rotation.y = -Math.PI / 2; this.rechts = [1, 0]; this.vorn = [0, 1]; this.titel = 'Schöpfen'; this.fertigText = 'Tablett rüberschieben'; this.nurKnopf = true; this.offen = []; this.neigung = 0.98;
    const z = this.stand.z, karte = (z.karte.length ? z.karte : gerichteVon(z.ort).slice(0, 1)).map((g) => hier().GERICHTE[g]), zutaten = [...new Set(karte.flatMap((g) => g.teile.map((t) => t.z)))], mitSauce = karte.some((g) => g.sauce);
    this.teller = this.gef.teller; this.haufen = this.bild.teller.haufen; this.welten = new Physik('tablett'); for (const t of this.teile) this.welten.dazu(t); this.haufen.zeige(this.teile);
    this.sauce = this.teller.sauce.map((x) => [...x]); this.gruen = this.teller.gruen.map((x) => [...x]); this.netz = null; this.merk = {}; this.tempo = [0, 0]; this.kipp = 0; this.uhr = 0; this.ziel = [0, 0]; this.alt = [0, 0];
    this.kelle = G.schoepfkelle(); this.saucenkelle = G.schoepfkelle(); this.saucenkelle.userData.lade(PLAN.TUNKE.farbe); this.reibe = G.kaesereibe(); for (const o of [this.kelle, this.saucenkelle, this.reibe]) { o.visible = false; o.traverse((x) => { x.castShadow = true; }); this.g.add(o); }
    this.werkzeuge = [{ id: 'hand', text: 'Hand', bild: 'hand' }, ...zutaten.map((x) => ({ id: 'k:' + x, text: ZUTATEN[x].name, bild: x })), ...(mitSauce ? [{ id: 'sauce', text: PLAN.TUNKE.name, bild: PLAN.TUNKE.art }, { id: 'gruen', text: PLAN.STREU.name, bild: PLAN.STREU.art }] : [])];
    this.waehle(this.vorschlag() || 'hand'); this.zeigeSauce(); this.zeigeGruen(); this.ui.knopf('Blick des Gastes', { halten: (an) => this.gastSchaut(an) });
  }
  hoehe() { return this.st.h + 0.002 + TABLETT.dick; }
  grundHoehe(x, z) { const T = TABLETT; if (Math.abs(x) > T.b || Math.abs(z) > T.t) return -T.dick; if (Math.abs(x) > T.innenB || Math.abs(z) > T.innenT) return T.rand; return Math.abs(x - T.stegX) < 0.007 || (x > T.stegX && Math.abs(z) < 0.007) ? T.steg : 0; }
  drauf(x, z) { return Math.abs(x) < TABLETT.innenB && Math.abs(z) < TABLETT.innenT; }
  /** Ort hier drin → Ort in der Welt (für Teilchen) */
  wo(x, y, z) { const o = this.g.position; return { x: o.x - z, y: o.y + y, z: o.z + x }; }
  strahlVon(px, py) { const [o, r] = super.strahlVon(px, py); return [[o[2], o[1], -o[0]], [r[2], r[1], -r[0]]]; }
  /** Im Querformat sieht man den ganzen Schöpftisch mit allen Schalen, im Hochformat das eigene Tablett und was davor steht (die Kellen wählt man dann unten) */
  kamera(k, seite) {
    const hoch = seite < 0.9, W = PLAN.SCHOEPF, o = this.g.position, breit = hoch ? 0.98 : 2.72, tief = hoch ? 1.2 : 0.95, t = Math.tan((34 * Math.PI) / 360), d = Math.max(tief / 2 / t, breit / 2 / t / seite), c = Math.cos(this.neigung) * d, x = hoch ? o.x - 0.17 : W.mitte[0], z = hoch ? o.z : W.mitte[1] - 0.2; k.fov = 34; k.hart = 7; k.nah = Math.max(0.1, d - 0.9);
    if (this.gastBlick) { const m = Math.max(1, 0.56 / (0.757 * seite)), h = m > 1 ? 0.1 * m : 0; k.von.set(o.x - h + 0.6 * m, o.y + 0.66 * m, o.z); k.nach.set(o.x - h, o.y, o.z); k.fov = 46; k.nah = 0.1; return; }
    k.nach.set(x, o.y + 0.02, z); k.von.set(x - c, o.y + 0.02 + Math.sin(this.neigung) * d, z);
  }
  /** Was dem Gast noch fehlt: Diese Kelle liegt als nächste in der Hand */
  vorschlag() {
    const g = this.stand.z.gaeste[this.gef.gast]; if (!g) return null; const r = rezept(g), hat = (w) => this.werkzeuge.some((x) => x.id === w);
    for (const t of r.teile) if (this.teile.filter((x) => x.z === t.z).length < (t.mind || 1) && hat('k:' + t.z)) return 'k:' + t.z;
    if (r.sauce && !this.sauce.length && hat('sauce')) return 'sauce'; if (r.kaese && this.gruen.length < r.kaese && g.wunsch !== 'ohnekaese' && hat('gruen')) return 'gruen'; return null;
  }
  /** Die Schale im Schöpftisch, aus der diese Zutat gerade kommt: [Platz, so viele Kellen sind noch drin]. Was schon geschöpft, aber vom Server noch nicht bestätigt ist, zählt mit (merk) */
  quelle(zutat) { for (const id of PLAN.SCHALEN) { const b = this.stand.z.gef[id]?.schale; if (!b || b.zutat !== zutat || !steht(this.stand.z, id)) continue; const m = this.merk[id], n = !m || m.zutat !== b.zutat || b.n > m.n0 + 0.01 ? b.n : Math.min(b.n, m.rest); if (n >= 0.6) return [id, n]; } return null; }
  /** Auf welche Schale zeigt der Zeiger? */
  schaleBei(px, py) { const [x, z] = this.auf(px, py, 0), W = PLAN.SCHOEPF; if (Math.abs(z - (this.st.x - W.x)) > SCHALE.b + 0.02) return null; const i = W.z.findIndex((q) => Math.abs(x - (q - this.st.z)) < SCHALE.t + 0.02); return i < 0 ? null : PLAN.SCHALEN[i]; }
  waehle(w) { this.werkzeug = w; this.giesst = false; this.hand = null; const t = tippen(); this.leiste = w === 'hand' ? [[t ? 'finger' : 'maus', 'Verschieben']] : w === 'sauce' ? [['klick', 'Halten: Sauce drüber']] : w === 'gruen' ? [['klick', 'Käse reiben']] : [['klick', 'Kelle auskippen'], ...(t ? [] : [['maus', 'Schale anklicken: andere Kelle']])]; this.ui.leiste(this.leiste); }
  taste(k, an) { if (!an) { if (k === 'KeyG') this.gastSchaut(false); return; } if (/^Digit[1-9]$/.test(k) && this.werkzeuge[+k[5] - 1]) this.ui.werkzeugSetzen(this.werkzeuge[+k[5] - 1].id); if (k === 'KeyG') this.gastSchaut(true); }
  zeiger(art, px, py) {
    this.maus = [px, py]; const w = this.werkzeug;
    if (art === 'runter') {
      this.gedrueckt = true; const s = this.schaleBei(px, py), b = s && this.stand.z.gef[s]?.schale;
      if (b?.zutat && b.n > 0 && this.werkzeuge.some((x) => x.id === 'k:' + b.zutat)) { this.ui.werkzeugSetzen('k:' + b.zutat); this.ton.klang('klick'); return; }      // auf eine Schale geklickt: ihre Kelle nehmen
      if (w === 'hand') { const t = this.treffer(px, py); if (t) { const [x, z] = this.auf(px, py, t.st.p[1] + 0.03); this.hand = { st: t.st, dx: t.st.p[0] - x, dz: t.st.p[2] - z, x, z }; } else { const g = this.gruen.findIndex(([gx, gy, gz]) => { const [x, z] = this.auf(px, py, gy / 1000 + 0.005); return Math.hypot(x - gx / 1000, z - gz / 1000) < 0.035; }); if (g >= 0) { this.gruen.splice(g, 1); this.zeigeGruen(); this.speichern(); } } }
      else if (w === 'sauce') this.giesst = true; else if (w === 'gruen') this.reiben(); else { this.zielen(); this.kippen(w.slice(2)); }
    } else if (art === 'bewegt') { if (this.hand) { const [x, z] = this.auf(px, py, 0.06); this.hand.x = x; this.hand.z = z; } }
    else if (art === 'hoch') { this.gedrueckt = false; if (this.hand) this.nachsauce = 0.5; this.hand = null; if (this.giesst) { this.giesst = false; this.speichern(); } }
  }
  /** Wer neben einem am Schöpftisch steht, stünde mit dem Rücken mitten im Bild und verdeckte die Schalen: Solange man schöpft, sieht man ihn nicht */
  imWeg(raum, p) { const q = STATIONEN[this.z]; return raum === q.raum && Math.hypot(p.x - q.x, p.z - q.z) < 1.9; }
  /** Wohin die Kelle zeigt: der Punkt unter dem Zeiger, aber nie weiter weg als der Tisch reicht */
  zielen() { const [x, z] = this.auf(...this.maus, 0.02); this.ziel = [klemm(x, -1.0, 1.0), klemm(z, -0.3, 0.5)]; return this.ziel; }
  /** Eine Kelle voll fällt aufs Tablett. Wer die Kelle dabei schnell bewegt, schleudert es */
  kippen(zutat) {
    const q = this.quelle(zutat), Zt = ZUTATEN[zutat]; if (!q) { this.ui.ruf(`${Zt.name}: leer!`, 'schlecht'); this.ton.klang('frage', 0.6); return; } if (this.teile.length + Zt.kelle > MAX_TEILE) { this.ui.ruf('Das Tablett ist voll!', 'schlecht'); return; }
    const [sid, n] = q, b = this.stand.z.gef[sid].schale, [x, z] = this.ziel, neu = []; this.merk[sid] = { zutat, n0: b.n, rest: n - 1 };
    for (let i = 0; i < Zt.kelle; i++) {
      const w = i * 2.4 + Z(0, 1), r = Zt.kelle > 1 ? Math.sqrt(i + 0.5) * (zutat === 'hackball' ? 0.03 : zutat === 'penne' ? 0.018 : 0.014) : 0, st = { ...neuesStueck(neueNr(), zutat, Math.floor(Math.random() * SORTEN[zutat])), k: b.k, b: [0, 0, 0, 0, 0, 0].map(() => b.b), p: [x + Math.cos(w) * r, KELLE_Y - 0.03 + i * 0.012, z + Math.sin(w) * r], q: zutat === 'stock' ? drehungUm([0, 1, 0], Z(0, 6.28)) : drehungUm([Z(-1, 1), Z(-1, 1), Z(-1, 1.01)], Z(0, 6.28)) };
      this.teile.push(st); const e = this.welten.dazu(st); e?.b.setLinvel({ x: this.tempo[0] * 0.45 + Z(-0.14, 0.14), y: -0.6, z: this.tempo[1] * 0.45 + Z(-0.14, 0.14) }, true); neu.push({ i: st.i, v: st.v, p: st.p.map(R4), q: st.q.map(R4) });
    }
    this.haufen.zeige(this.teile); this.sende({ t: 'schoepfen', z: sid, teile: neu }); this.offen.push({ nr: neu.map((n) => n.i), zutat, zeit: 1.2 }); this.kipp = 1; this.bewegt = true; this.nachsauce = 0.9; this.weiter = 0.55; this.ton.klang(zutat === 'stock' ? 'platsch' : 'legt', 0.8);
  }
  /** Hat der Server die Kelle angenommen? Zwei schöpfen aus denselben Schalen: War sie inzwischen leer oder getauscht, gibt es die Stücke nicht (oder es sind andere). Dann weg damit, bevor der Gast etwas anderes bekommt, als man sieht */
  abgleich(dt) {
    const tablett = this.stand.z.gef[this.z]?.teller; if (!tablett) return; const da = new Map(tablett.teile.map((t) => [t.i, t])), bleibt = [], lokal = (i) => this.teile.some((t) => t.i === i), her = (n) => { const st = JSON.parse(JSON.stringify(n)); this.welten.dazu(st); return st; };
    for (const o of this.offen) {
      if (o.weg) { const spaet = o.nr.filter((i) => da.has(i) && !lokal(i)); for (const i of spaet) this.teile.push(her(da.get(i))); if (spaet.length) this.haufen.zeige(this.teile); else if ((o.zeit -= dt) > 0) bleibt.push(o); continue; }      // schon abgeschrieben, und die Bestätigung kommt doch noch (lahme Leitung): Dann sind die Stücke wieder da
      if (o.nr.every((i) => da.get(i)?.z === o.zutat || !lokal(i))) continue; if ((o.zeit -= dt) > 0) { bleibt.push(o); continue; }
      let anders = 0; for (const i of o.nr) { const k = this.teile.findIndex((t) => t.i === i), n = da.get(i); if (k < 0 || n?.z === o.zutat) continue; this.welten.weg(i); if (this.hand?.st === this.teile[k]) this.hand = null; if (n) { this.teile[k] = her(n); anders++; } else this.teile.splice(k, 1); }
      this.haufen.zeige(this.teile); for (const id in this.merk) if (this.merk[id].zutat === o.zutat) delete this.merk[id]; this.ui.ruf(anders ? 'Die Schale wurde getauscht!' : `${ZUTATEN[o.zutat].name}: Die Schale war schon leer!`, 'schlecht'); this.ton.klang('frage', 0.6); this.weiter = 0.1; if (!anders) bleibt.push({ ...o, weg: true, zeit: 8 });      // und die Kelle geht zurück zu dem, was jetzt wieder fehlt
    }
    this.offen = bleibt;
  }
  reiben() { const [x, z] = this.zielen(); this.kipp = 1; if (!this.drauf(x, z) || this.gruen.length >= 14) return; const o = this.oben(x, z); this.gruen.push([x, o.h + 0.001, z].map((v) => Math.round(v * 1000)).concat(Math.round(Math.random() * 628))); this.zeigeGruen(); this.ton.klang('salz'); this.speichern(); const p = this.wo(x, 0.12, z); for (let i = 0; i < 7; i++) this.welt.teilchen.matt.dazu({ x: p.x + Z(-0.02, 0.02), y: p.y, z: p.z + Z(-0.02, 0.02), vx: 0, vy: -0.3, vz: 0, g: -5, r: 0.005, zeit: 0.4, ab: 0.95, f: KAESE }); this.weiter = 0.4; }
  /** Ein Tropfen Sauce landet, läuft auf schrägen Flächen hinunter und bleibt liegen. Neben dem Tablett bleibt nichts */
  tropfen(x, z) { let o = this.oben(x, z), r = Z(17, 25); for (let i = 0; i < 9 && o.n && o.n[1] < 0.93; i++) { if (i % 2 === 0 && this.drauf(x, z)) this.klecks(x, o.h, z, r * 0.62); x += o.n[0] * 0.013; z += o.n[2] * 0.013; const n = this.oben(x, z); if (n.h > o.h + 0.004) break; o = n; r *= 0.97; } if (this.drauf(x, z)) this.klecks(x, o.h, z, r); }
  zeigeSauce() { if (!this.netz) { this.bild.teller.sauce?.zeige([]); this.netz = new SauceNetz(saucenArt(false), 130); this.g.add(this.netz); } this.netz.zeige(this.sauce); }
  zeigeGruen() { this.gBild ||= (() => { const g = new Group(); this.g.add(g); return g; })(); this.bild.teller.gruen.visible = false; this.gBild.clear(); for (const [x, y, z, w] of this.gruen) { const p = reibkaese(); p.position.set(x / 1000, y / 1000, z / 1000); p.rotation.y = w / 100; this.gBild.add(p); } }
  speichern() { this.melden({ sauce: this.sauce, gruen: this.gruen }); this.uhr = 9; }
  schritt(dt) {
    super.schritt(dt); if (this.offen.length) this.abgleich(dt); const T = TABLETT, alt = this.ziel.slice(), [x, z] = this.zielen(); this.tempo = [this.tempo[0] * 0.8 + klemm((x - alt[0]) / Math.max(dt, 0.004), -2.5, 2.5) * 0.2, this.tempo[1] * 0.8 + klemm((z - alt[1]) / Math.max(dt, 0.004), -2.5, 2.5) * 0.2];
    this.welten.schritt(dt, () => { const h = this.hand; if (!h) return; const e = this.welten.koerper.get(h.st.i); if (!e) return; const p = e.b.translation(), u = this.oben(p.x, p.z, h.st).h + Math.cbrt(koerper(h.st).volumen) * 0.75 + 0.03; e.b.setLinvel({ x: klemm((h.x + h.dx - p.x) * 15, -2.6, 2.6), y: klemm((u - p.y) * 13, -2, 2), z: klemm((h.z + h.dz - p.z) * 15, -2.6, 2.6) }, true); const a = e.b.angvel(); e.b.setAngvel({ x: a.x * 0.85, y: a.y * 0.8, z: a.z * 0.85 }, true); });
    this.daneben();
    const ruhig = this.welten.ruhig(); if (!ruhig) this.bewegt = true;
    if (this.nachsauce > 0 && (this.nachsauce -= dt) <= 0) { for (const s of this.sauce) s[1] = Math.round(this.oben(s[0] / 1000, s[2] / 1000).h * 1000); for (const s of this.gruen) s[1] = Math.round(this.oben(s[0] / 1000, s[2] / 1000).h * 1000) + 1; this.zeigeSauce(); this.zeigeGruen(); this.speichern(); } else if (this.bewegt && this.sendeUhr > (ruhig ? 0.05 : 0.3)) this.melden();
    this.zeigeTeile(); const w = this.werkzeug, kelle = w.startsWith('k:'), zeigen = !tippen() || this.gedrueckt || this.kipp > 0.05; this.umrande(this.hand?.st || (w === 'hand' && !tippen() ? this.treffer(...this.maus)?.st : null));
    this.kipp = Math.max(0, this.kipp - dt * 2.6); this.giessen = (this.giessen || 0) + ((this.giesst ? 1 : 0) - (this.giessen || 0)) * Math.min(1, dt * 12);
    // Die Kelle folgt dem Zeiger. Ihr Stiel zeigt zu einem hin; beim Auskippen dreht sie sich um ihn
    const K = this.kelle, S = this.saucenkelle, B = this.reibe; K.visible = kelle && zeigen; S.visible = w === 'sauce' && zeigen; B.visible = w === 'gruen' && zeigen;
    if (kelle) { const zt = w.slice(2), q = this.quelle(zt), b = q && this.stand.z.gef[q[0]].schale, a = Math.sin(Math.min(1, this.kipp) * Math.PI); K.userData.lade(q && this.kipp < 0.5 ? zt : null, b?.k, b?.b); K.position.set(x, KELLE_Y + 0.02, z); K.rotation.set(a * 2.1, -Math.PI / 2, 0, 'YXZ'); }
    if (w === 'sauce') { S.position.set(x, KELLE_Y + 0.03, z); S.rotation.set(this.giessen * 1.25, -Math.PI / 2, 0, 'YXZ'); if (this.giesst && this.giessen > 0.6) { this.ton.giessen(1); for (let i = this.welt.teilchen.rate('sc', 26, dt); i > 0; i--) { this.tropfen(x + Z(-0.012, 0.012), z + Z(-0.012, 0.012)); this.welt.teilchen.matt.dazu({ ...this.wo(x, KELLE_Y, z), vx: 0, vy: -0.6, vz: 0, g: -9, r: 0.011, hoch: 2.4, zeit: 0.16, ab: 0.95, f: SAUCE4 }); } this.zeigeSauce(); } else this.ton.giessen(0); } else this.ton.giessen(0);
    if (w === 'gruen') { B.position.set(x + 0.02, 0.1 + Math.sin(this.kipp * 30) * 0.012 * this.kipp, z); B.rotation.set(-0.5, 0.3, 0); }
    // Liegt die Kelle voll auf dem Tablett, kommt die nächste von selbst in die Hand
    if (this.weiter > 0 && (this.weiter -= dt) <= 0 && !this.gedrueckt) { const v = this.vorschlag(); if (v && v !== this.werkzeug && this.werkzeug !== 'hand') this.ui.werkzeugSetzen(v); }
    if ((this.uhr += dt) > 0.45 && (ruhig || this.zeit - (this.geurteilt || 0) > 1)) { this.uhr = 0; this.geurteilt = this.zeit; this.urteil(); }
  }
  urteil() {
    const g = this.stand.z.gaeste[this.gef.gast]; this.fuer = g?.id; if (!g) { this.ui.info('An diesem Platz wartet niemand mehr.'); return; }
    const t = { teile: this.teile, sauce: this.sauce, gruen: this.gruen, salz: this.teller.salz || 0, tablett: true }, l = makel(t, g, false), offen = l.filter((m) => m.sichtbar && !m.wunsch), zu = l.filter((m) => !m.sichtbar), w = l.wunsch, W = hier().WUENSCHE[g.wunsch], G_ = hier().GERICHTE[g.gericht];
    if (w?.ok && !this.warOk && this.zeit > 1) this.ton.klang('ding', 0.7); this.warOk = !!w?.ok;
    this.ui.info(`${g.name}: ${G_.name} ` + (w ? `<span class="wunsch${w.ok ? ' ok' : ''}">${W.kurz}${w.text ? ` · ${w.text}` : ''}</span>` : '') + (offen.length ? `<b class="achtung">Das fällt noch auf: ${offen.map(nenne).join(', ')}.</b>` : w && !w.ok ? '<b class="achtung">Jetzt fehlt nur noch der Wunsch.</b>' : '<b class="gut">Passt. Rüber damit!</b>') + (zu.length ? ` <i>Vertuscht: ${zu.map(nenne).join(', ')}</i>` : ''), true);
  }
  daneben() { const T = TABLETT; for (const st of [...this.teile]) if (st.p[1] < -0.2 || ((Math.abs(st.p[0]) > T.b + 0.04 || Math.abs(st.p[2]) > T.t + 0.04) && st.p[1] < 0.05 && this.hand?.st !== st)) this.verloren(st, -0.95, st.p[0]); }      // was neben dem Tablett liegt, wischt der nächste Ärmel zu Boden
  ende() { this.hinlegen(); this.speichern(); this.ton.giessen(0); super.ende(); this.bild.teller.gruen.visible = true; this.bild.teller.sauceStand = null; }
}
Schoepfen.prototype.klecks = Anrichten.prototype.klecks;

// ---------- Abwaschen ----------
class Abwaschen extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Abwaschen'; this.weit = [0.84, 0.62]; this.mitte = [0, 0.03, 0]; if (this.von == null) this.dreh = -0.55; this.neigung = 1.02; this.schwamm = G.schwamm(); this.g.add(this.schwamm); this.schwamm.traverse((o) => { o.castShadow = true; }); this.sx = 0.1; this.sz = 0; this.zx = 0.1; this.zz = 0; this.weg = 0; this.leiste = [[tippen() ? 'finger' : 'maus', 'Schrubben!']]; this.bild.h.visible = false; this.bild.t.visible = false; this.essen = this.teile.length > 0;
    if (this.essen) { this.haufen = { netze: new Map(), weg: (i) => { const m = this.haufen.netze.get(i); if (m) { this.g.remove(m); this.haufen.netze.delete(i); } } }; this.welten = new Physik('spuele'); for (const t of this.teile) { this.welten.dazu(t, { p: [t.p[0], Math.max(0.05, t.p[1]), t.p[2]] }); const m = stueckNetz(t); this.haufen.netze.set(t.i, m); this.g.add(m); } this.bild = { ...this.bild, h: this.haufen }; } else this.naechster();
  }
  hoehe() { return 0.55; }
  naechster() {
    const tab = aufTabletts(); this.teller = new Group(); this.teller.add(tab ? tablettNetz(false) : tellerNetz(false)); this.flecken = []; const f = [0x6e2d0c, 0x8a6a2a, 0x7a2a1c, 0x50702c], s = new IcosahedronGeometry(1, 1); for (let i = 0; i < 8; i++) { const w = i * 2.4 + Math.random(), r = 0.03 + Math.sqrt(i / 8) * 0.17, m = new Mesh(s, new MeshPhongMaterial({ color: f[i % 4], shininess: 70, flatShading: true })); m.position.set(Math.cos(w) * r * (tab ? 1.2 : 1), (tab ? TABLETT.dick : TELLERHOEHE) + 0.002, Math.sin(w) * r * (tab ? 0.85 : 1)); const g = Z(0.022, 0.04); m.scale.set(g, g * 0.28, g * 0.85); m.rotation.y = w; this.teller.add(m); this.flecken.push({ m, rest: 1, g }); } this.teller.scale.setScalar(0.86); this.teller.position.set(-0.7 * this.rechts[0], 0, -0.7 * this.rechts[1]); this.tp = [0, 0]; this.tv = [0, 0]; this.tw = 0; this.g.add(this.teller); this.phase = 'rein'; this.pu = 0; { const n = this.stand.z.gef.spuele.schmutzig; this.ui.info(n === 1 ? (tab ? 'Noch ein schmutziges Tablett' : 'Noch ein schmutziger Teller') : `Noch ${n} schmutzige ${tab ? 'Tabletts' : 'Teller'}`); }
  }
  zeiger(art, px, py) { const [x, z] = this.auf(px, py, 0.03), q = this.viertel % 2 !== 0 && !this.essen; this.maus = [px, py]; this.zx = klemm(x, q ? -0.25 : -0.36, q ? 0.25 : 0.36); this.zz = klemm(z, q ? -0.36 : -0.25, q ? 0.36 : 0.25); if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; }
  schritt(dt) {
    super.schritt(dt); const ox = this.sx, oz = this.sz, u = Math.min(1, dt * 26); this.sx += (this.zx - this.sx) * u; this.sz += (this.zz - this.sz) * u; const dx = this.sx - ox, dz = this.sz - oz, l = Math.hypot(dx, dz), o = this.g.position, T = this.welt.teilchen; this.weg += l; if (this.weg > 0.16) { this.weg = 0; this.ton.klang('schrubb'); } if (l > 0.003) for (let i = T.rate('sch', 26, dt); i > 0; i--) T.matt.dazu({ x: o.x + this.sx + Z(-0.06, 0.06), y: o.y + 0.05, z: o.z + this.sz + Z(-0.05, 0.05), vx: Z(-0.1, 0.1), vy: Z(0.05, 0.25), vz: Z(-0.1, 0.1), r: Z(0.008, 0.022), zeit: Z(0.4, 0.9), f: FARBE.WEISS });
    this.schwamm.position.set(this.sx, 0.03 + Math.sin(this.zeit * 30) * Math.min(0.004, l), this.sz); this.schwamm.rotation.y = (this.viertel * Math.PI) / 2 + klemm((dx * this.rechts[0] + dz * this.rechts[1]) * 18, -0.5, 0.5);
    if (this.essen) {
      this.welten.schritt(dt, () => { for (const e of this.welten.koerper.values()) { const p = e.b.translation(), q = Math.hypot(p.x - this.sx, p.z - this.sz), v = e.b.linvel(); if (q < 0.12 && l > 0.0005) e.b.setLinvel({ x: v.x + dx * 9, y: v.y, z: v.z + dz * 9 }, true); if (Math.abs(p.x) > 0.36 || Math.abs(p.z) > 0.24) e.b.setLinvel({ x: -p.x * 2, y: 0.2, z: -p.z * 2 }, true); } });
      let noch = 0; for (const st of this.teile) { if (Math.hypot(st.p[0] - this.sx, st.p[2] - this.sz) < 0.13) st.d = Math.max(0, st.d - l * 0.9); if (st.d > 0.05) noch++; faerben(this.haufen.netze.get(st.i), st); } this.zeigeTeile(); this.ui.info(noch ? `Noch ${noch} Stück mit Bodenkruste` : 'Sauber! Fast wie neu.'); if (!noch && !this.gemeldet) { this.gemeldet = true; this.sende({ t: 'sauber', teile: true }); this.ton.klang('ding'); this.melden(); setTimeout(() => this.fertig(), 500); } return;
    }
    const t = this.teller; this.pu = Math.min(1, this.pu + dt * (this.phase === 'raus' ? 3.2 : 4)); if (this.phase === 'rein') { const a = -0.7 * (1 - this.pu) ** 2; t.position.set(a * this.rechts[0], 0, a * this.rechts[1]); if (this.pu >= 1) this.phase = 'da'; } else if (this.phase === 'raus') { const a = this.pu ** 2 * 0.85; t.position.set(this.tp[0] + a * this.rechts[0], 0, this.tp[1] + a * this.rechts[1]); t.rotation.y += dt * 9; if (this.pu >= 1) { this.g.remove(t); if (this.rest > 0) this.naechster(); else { this.phase = 'ende'; this.fertig(); } } } else if (this.phase === 'da') {
      const rx = this.sx - this.tp[0], rz = this.sz - this.tp[1], nah = Math.hypot(rx, rz) < 0.3; if (nah) { this.tv[0] += dx * 5; this.tv[1] += dz * 5; this.tw += (rx * dz - rz * dx) * -42; } const b = Math.exp(-dt * 5); this.tv = [(this.tv[0] - this.tp[0] * dt * 22) * b, (this.tv[1] - this.tp[1] * dt * 22) * b]; this.tw *= Math.exp(-dt * 2.5); this.tp = [klemm(this.tp[0] + this.tv[0] * dt, -0.1, 0.1), klemm(this.tp[1] + this.tv[1] * dt, -0.05, 0.05)]; t.position.set(this.tp[0], 0, this.tp[1]); t.rotation.y += this.tw * dt; let noch = 0;
      for (const f of this.flecken) { if (f.rest <= 0) continue; const c = Math.cos(t.rotation.y) * 0.86, s = Math.sin(t.rotation.y) * 0.86, x = this.tp[0] + f.m.position.x * c + f.m.position.z * s, z = this.tp[1] - f.m.position.x * s + f.m.position.z * c; if (Math.hypot(x - this.sx, z - this.sz) < 0.1) f.rest -= l * 4; if (f.rest <= 0) f.m.visible = false; else { noch++; const g = f.g * (0.45 + 0.55 * f.rest); f.m.scale.set(g, g * 0.28, g * 0.85); } } if (!noch) { this.rest = this.stand.z.gef.spuele.schmutzig - 1; this.sende({ t: 'sauber' }); this.ton.klang('ding'); this.phase = 'raus'; this.pu = 0; }
    }
  }
  neuerStand() {}
  ende() { super.ende(); const b = this.welt.gef[this.z]; b.h.visible = true; b.t.visible = true; }
}

// ---------- Einschenken ----------
// Am Tisch, von der Seite gesehen: Die Flasche folgt dem Zeiger, beim Halten kippt sie. Der Wein fällt wirklich (Tropfen mit Schwerkraft):
// Ein dünner Strahl fällt fast senkrecht, ein kräftiger schiesst weit über das Glas hinaus. Was ins Glas trifft, füllt es; was daneben
// geht oder überläuft, landet auf dem Tischtuch. Gezählt wird in Gläsern: «voll» (0 bis 1) und «daneben» gehen laufend an den Server.
const TROPFEN = 150, RUHE = 0.5, WEINROT = new MeshPhongMaterial({ color: 0x8e1230, shininess: 110, specular: 0x66303c }), FLECKSTOFF = new MeshBasicMaterial({ color: 0x7c1630, transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), HOCH = new Vector3(0, 1, 0), v3 = new Vector3(), WEINFARBE = new Color(0x8a1a34);
const flaschenText = (x) => (x < 0.03 ? 'leer' : x < 0.3 ? 'nur noch ein Rest' : `noch für ${{ 0.5: 'ein halbes Glas', 1: 'ein Glas', 1.5: 'anderthalb Gläser', 2: 'zwei Gläser', 2.5: 'zweieinhalb Gläser', 3: 'drei Gläser' }[Math.round(x * 2) / 2] || 'viele Gläser'}`);
class Einschenken extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Einschenken'; this.g.position.x += GLASORT[0]; this.g.position.z += GLASORT[1];      // Ursprung: der Fuss des Glases
    const t = this.stand.z.tische[id], h = this.stand.selbst?.hand; this.glas0 = t.glas || 0; this.voll = this.glas0; this.neben = 0; this.raus = 0; this.rest0 = h?.art === 'wein' ? h.rest : 0; this.gemeldet = '';
    this.weit = [0.96, 0.8]; this.neigung = 0.2; { const [x, z] = this.lokal(0.07, 0); this.mitte = [x, 0.29, z]; }      // so weit, dass man dem Gast dabei ins Gesicht sieht und die Flasche rechts im Bild bleibt
    // Alles Eigene liegt in «sicht»: x im Bild nach rechts, y hoch, z zu einem hin. Die Flasche hängt an ihrer Mündung
    this.sicht = new Group(); this.sicht.rotation.y = this.dreh; this.g.add(this.sicht); this.flasche = new Group(); { const f = G.weinflasche(); f.position.y = -G.FLASCHE; this.flasche.add(f); } this.sicht.add(this.flasche);
    this.strahl = new InstancedMesh(new IcosahedronGeometry(1, 1), WEINROT, TROPFEN); this.strahl.count = 0; this.strahl.frustumCulled = false; this.sicht.add(this.strahl); this.tropfen = []; this.flecken = [];
    this.fx = this.zx = 0.2; this.fy = this.zy = 0.36; this.kipp = RUHE; this.fluss = 0; this.aus = 0; this.ruckUhr = 0; this.platschUhr = 0; this.gluckUhr = 0; this.rufUhr = 0;
    this.leiste = [[tippen() ? 'finger' : 'maus', 'Flasche führen'], ['klick', 'Halten: kippen']]; this.ui.knopf('Kippen', { halten: (an) => { this.knopfAn = an; } });
  }
  /** Zeiger → Ort in der Bildebene durch das Glas: [nach rechts, hoch] */
  ebene(px, py) { const [o, r] = this.strahlVon(px, py), oz = o[0] * this.vorn[0] + o[2] * this.vorn[1], rz = r[0] * this.vorn[0] + r[2] * this.vorn[1], t = Math.abs(rz) > 1e-5 ? -oz / rz : 0; return [(o[0] + r[0] * t) * this.rechts[0] + (o[2] + r[2] * t) * this.rechts[1], o[1] + r[1] * t]; }
  zeiger(art, px, py) { this.maus = [px, py]; if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; const [x, y] = this.ebene(px, py); this.zx = klemm(x, -0.12, 0.38); this.zy = klemm(y + (tippen() ? 0.05 : 0), G.GLAS.rand + 0.025, 0.52); }
  taste(k, an) { if (k === 'Space') this.tasteAn = an; }
  /** Erschrocken oder getroffen: Die Flasche kippt einen Augenblick ganz */
  ruck(...a) { super.ruck(...a); this.ruckUhr = 0.4; this.zx = klemm(this.zx + Z(-0.08, 0.08), -0.12, 0.38); }
  /** Ort im Bild → Ort in der Welt */
  ort(x, y, z) { const [a, b] = this.lokal(x, z), o = this.g.position; return [o.x + a, o.y + y, o.z + b]; }
  /** Das ging daneben: aufs Tischtuch (dort bleibt ein Fleck) oder über den Rand hinunter auf den Boden */
  daneben(t, aufTisch) {
    this.neben += t.v; const T = this.welt.teilchen; if (T.rate('wn', 26, 0.016)) T.spritzer(...this.ort(t.x, Math.max(0.01, t.y), t.z), 0x8a1a34, 2, 0.5);
    if (aufTisch) { let f = this.flecken.find((f) => Math.hypot(f.x - t.x, f.z - t.z) < 0.05); if (!f && this.flecken.length < 16) { f = { x: t.x, z: t.z, v: 0, m: new Mesh(new CircleGeometry(1, 14), FLECKSTOFF) }; f.m.rotation.x = -Math.PI / 2; f.m.position.set(t.x, 0.003 + this.flecken.length * 0.0002, t.z); f.m.renderOrder = 2; this.sicht.add(f.m); this.flecken.push(f); } f ||= this.flecken[this.flecken.length - 1]; f.v += t.v; f.m.scale.setScalar(0.012 + 0.125 * Math.sqrt(f.v)); }
    if (this.platschUhr <= 0) { this.platschUhr = 0.22; this.ton.klang('platsch', 0.3); } if (this.rufUhr <= 0 && this.neben > 0.04) { this.rufUhr = 2.4; this.ui.ruf(this.neben >= WEIN.pfuetze ? 'Der Gast schwimmt!' : this.neben >= WEIN.fleck ? 'Das gibt einen Fleck!' : 'Daneben!', 'schlecht'); this.welt.wackel = Math.max(this.welt.wackel, 0.35); }
  }
  schritt(dt) {
    super.schritt(dt); const W = WEIN, T = this.welt.teilchen, GL = G.GLAS, R = GL.r, z = this.stand.z, drin = Math.max(0, this.rest0 - this.raus); this.ruckUhr -= dt; this.platschUhr -= dt; this.rufUhr -= dt; this.gluckUhr -= dt;
    // Die Hand ist nicht aus Stein: Die Flasche folgt dem Zeiger weich. Wer einen Schwips hat, schwankt
    const an = this.gedrueckt || this.knopfAn || this.tasteAn || this.ruckUhr > 0, schwips = this.stand.selbst?.schwips > z.t ? 1 : 0, u = Math.min(1, dt * 13), ax = this.fx, ay = this.fy;
    this.fx += (this.zx + schwips * Math.sin(this.zeit * 2.3) * 0.07 - this.fx) * u; this.fy += (this.zy + schwips * Math.sin(this.zeit * 3.1) * 0.03 - this.fy) * u;
    // Kippen: zügig bis kurz vor dem Punkt, an dem es läuft, dann langsam weiter. Eine volle Flasche läuft früher. Loslassen richtet sie rasch auf
    const ab = 1.42 + 0.5 * (1 - drin / W.glaeser); const ruhe = Math.max(RUHE, Math.acos(klemm((this.fy - G.BAUCH - 0.01) / G.FLASCHE, -1, 1))); this.kipp = klemm(this.kipp + (an ? (this.ruckUhr > 0 ? 9 : this.kipp < ab - 0.06 ? 3.4 : 0.42) : -4.6) * dt, ruhe, ab + 0.72);      // ruhe: Der Flaschenboden bleibt über dem Tischtuch
    const fluss = drin > 0 ? klemm((this.kipp - ab) * 1.25, 0, 0.6) * (1 + 0.2 * Math.sin(this.zeit * 13) * klemm((this.kipp - ab) * 3, 0, 1)) : 0; this.fluss = fluss; this.flasche.position.set(this.fx, this.fy, 0); this.flasche.rotation.z = this.kipp;
    // Tropfen verlassen die Mündung in Richtung des Halses, umso schneller, je kräftiger es läuft, und nehmen den Schwung der Hand mit
    if (fluss > 0) { const hx = -Math.sin(this.kipp), hy = Math.cos(this.kipp), tempo = 0.3 + 1.5 * fluss, vx = klemm((this.fx - ax) / Math.max(dt, 0.004), -3, 3) * 0.6, vy = klemm((this.fy - ay) / Math.max(dt, 0.004), -3, 3) * 0.6; this.aus += dt * 90; while (this.aus >= 1 && this.tropfen.length < TROPFEN) { this.aus -= 1; const v = Math.min(fluss / 90, this.rest0 - this.raus), k = Z(0.95, 1.05) * tempo, vor = Math.random() * dt; if (v <= 0) break; this.raus += v; this.tropfen.push({ x: this.fx + hx * (0.004 + k * vor), y: this.fy + hy * (0.004 + k * vor), z: Z(-0.004, 0.004), vx: hx * k + vx, vy: hy * k + vy, vz: Z(-0.03, 0.03), v }); } } else this.aus = 0;
    if (drin <= 0.001 && an && !this.leerGesagt) { this.leerGesagt = true; this.ui.ruf('Die Flasche ist leer!', 'schlecht'); }
    // Flug: durch die Öffnung ins Glas, aussen ans Glas, aufs Tischtuch oder über den Tischrand hinunter
    const g = WELT.g, spiegel = G.weinHoehe(this.voll); let n = 0, drinnen = 0;
    for (const t of this.tropfen) {
      const x0 = t.x, y0 = t.y, z0 = t.z; t.vy -= g * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt;
      if (!t.in && y0 >= GL.rand && t.y < GL.rand) { const k = (y0 - GL.rand) / (y0 - t.y); if (Math.hypot(x0 + (t.x - x0) * k, z0 + (t.z - z0) * k) < R - 0.004) t.in = true; }
      if (t.in) { if (t.y <= spiegel) { this.voll += t.v; drinnen += t.v; continue; } const r = Math.hypot(t.x, t.z), grenze = (t.y < GL.kegel ? 0.006 + (R - 0.006) * Math.max(0, (t.y - GL.boden) / (GL.kegel - GL.boden)) : R) - 0.005; if (r > grenze && r > 1e-4) { t.x *= grenze / r; t.z *= grenze / r; t.vx *= 0.3; t.vz *= 0.3; } }
      else if (t.y < GL.rand && t.y > GL.boden && Math.hypot(t.x, t.z) < (t.y < GL.kegel ? 0.006 + (R - 0.006) * (t.y - GL.boden) / (GL.kegel - GL.boden) : R) + 0.003) { this.daneben(t, true); continue; }
      else if (t.y <= 0.004) { const [a, b] = this.lokal(t.x, t.z), auf = Math.hypot(a + GLASORT[0], b + GLASORT[1]) < 0.58; if (auf || t.y < -this.st.h) { this.daneben(t, auf); continue; } }
      this.tropfen[n++] = t;
    }
    this.tropfen.length = n; if (drinnen > 0 && T.rate('wi', 30, dt)) T.spritzer(...this.ort(Z(-0.015, 0.015), spiegel + 0.004, Z(-0.015, 0.015)), 0xb03050, 1, 0.25);
    // Mehr als voll geht nicht: Der Rest läuft aussen hinunter
    if (this.voll > 1) { const zu = this.voll - 1; this.voll = 1; const w = Z(0, 6.28); this.daneben({ v: zu, x: Math.cos(w) * (R + 0.012), y: 0.004, z: Math.sin(w) * (R + 0.012) }, true); if (T.rate('wu', 40, dt)) { const [x, y, zz] = this.ort(Math.cos(w) * R, GL.rand, Math.sin(w) * R); T.matt.dazu({ x, y, z: zz, vx: Math.cos(w) * 0.12, vy: 0, vz: Math.sin(w) * 0.12, g: -5, r: 0.007, zeit: 0.22, f: WEINFARBE }); } }
    n = 0; for (const t of this.tropfen) { const v = Math.hypot(t.vx, t.vy, t.vz) || 1, r = 0.0032 + Math.cbrt(t.v) * 0.022; hilf.position.set(t.x, t.y, t.z); hilf.quaternion.setFromUnitVectors(HOCH, v3.set(t.vx / v, t.vy / v, t.vz / v)); hilf.scale.set(r, Math.max(r, v * 0.011), r); hilf.updateMatrix(); this.strahl.setMatrixAt(n++, hilf.matrix); } this.strahl.count = n; this.strahl.instanceMatrix.needsUpdate = true;
    this.welt.glaeser[this.z].glas.userData.setze(this.voll);
    // Ton und Anzeigen
    this.ton.giessen(fluss > 0.01 ? 0.5 + fluss * 1.6 : 0); if (fluss > 0.1 && this.gluckUhr <= 0) { this.gluckUhr = 0.15 + (0.6 - fluss) * 0.25; this.ton.klang('blubb', 0.16 + fluss * 0.3); }
    const v = this.voll, gut = v >= W.gut[0] && v <= W.gut[1]; this.ui.schildchen(this.welt.schirm(...this.ort(-0.13, GL.rand - 0.02, 0)), v < 0.05 ? 'leer' : v < W.knapp ? 'ein Fingerhut' : v < W.gut[0] ? 'noch etwas mehr' : gut ? 'genau richtig!' : v < 0.985 ? 'sehr voll!' : 'randvoll!', gut ? 'gut' : '');
    this.ui.info(`Flasche: ${flaschenText(drin)}` + (this.neben >= 0.04 ? ` · <b class="achtung">${this.neben >= W.fleck ? 'Fleck auf dem Tischtuch' : 'ein paar Tropfen daneben'}</b>` : ''), true); this.ui.fertigKnopf('Fertig', gut ? 'bis zum goldenen Ring: genau richtig' : v < W.gut[0] ? 'ein Kenner füllt bis zwischen die goldenen Ringe' : '', gut);
    const sig = `${R4(this.voll)}/${R4(this.neben)}`; if (this.sendeUhr > 0.2 && sig !== this.gemeldet) this.sagen(sig);
  }
  sagen(sig) { this.gemeldet = sig; this.sendeUhr = 0; this.sende({ t: 'schenken', voll: R4(this.voll), daneben: R4(this.neben) }); }
  ende() { this.sagen(''); this.ton.giessen(0); this.welt.glaeser[this.z].voll = -1; for (const f of this.flecken) f.m.geometry.dispose(); this.strahl.geometry.dispose(); super.ende(); }
}

// ---------- Zapfen (Goldener Ochsen) ----------
// Eine Stange vom Hahn. Halten öffnet den Hahn, links und rechts neigt das Glas. Schräg läuft das Bier der Wand entlang und schäumt kaum, gerade schiesst es auf den Boden
// und schäumt gewaltig. Ein schräges Glas fasst weniger: Wer es nicht aufrichtet, giesst daneben. Schaum fällt langsam zusammen. Ergebnis: voll (Bier), schaum, daneben
const ZAPF = { fluss: 0.34, schraeg: 0.72, duenn: 0.1, dick: 0.74, luft: 2.2, faellt: 0.03, hahn: 0.3 };      // fluss: Gläser je Sekunde. schraeg: so weit neigt man höchstens (Bogenmass). duenn, dick: Anteil Schaum am Strahl, ganz schräg und ganz gerade. luft: So viel mehr Platz braucht Schaum. faellt: So viel Schaum fällt je Sekunde zusammen. hahn: so hoch über dem Tropfblech endet der Hahn
const STRAHLSTOFF = new MeshBasicMaterial({ color: 0xf0b53a });
class Zapfen extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Zapfen'; this.B = datenVon(PLAN.id).BIER; this.voll = 0; this.schaum = 0; this.neben = 0; this.kipp = 1; this.zielKipp = 1; this.fluss = 0; this.rufUhr = 0; this.platschUhr = 0; this.gesendet = false;
    this.weit = [0.5, 0.56]; this.neigung = 0.14; this.mitte = [0, 0.2, 0];
    // Alles Eigene liegt in «sicht»: x im Bild nach rechts, y hoch, z zu einem hin. Das Glas steht mit dem Fuss auf dem Tropfblech und neigt sich nach rechts, dem Hahn entgegen
    this.sicht = new Group(); this.sicht.rotation.y = this.dreh; this.g.add(this.sicht); this.glas = G.stange(0, 0); this.glas.scale.setScalar(1.35); this.sicht.add(this.glas);
    this.strahl = new Mesh(new BoxGeometry(0.012, 1, 0.012).translate(0, -0.5, 0), STRAHLSTOFF); this.strahl.position.set(0, ZAPF.hahn, 0); this.strahl.visible = false; this.sicht.add(this.strahl);
    this.marke = new Mesh(new BoxGeometry(0.05, 0.003, 0.003), new MeshBasicMaterial({ color: 0xfff3cf })); this.glas.add(this.marke); this.marke.position.set(0, G.STANGE.boden + (G.STANGE.h - G.STANGE.boden) * (1 - this.B.gut[1] + 0.03), G.STANGE.r + 0.006);      // der Eichstrich: bis hierher Bier, darüber die Krone
    this.leiste = tippen() ? [['finger', 'Halten: zapfen'], ['hand', 'Ziehen: Glas neigen']] : [['klick', 'Halten: zapfen'], ['maus', 'Links, rechts: Glas neigen'], ['taste', 'Leertaste: zapfen']]; this.ui.knopf('Zapfen', { halten: (an) => { this.knopfAn = an; } }); this.ui.fertigKnopf('Fertig', 'Stange mitnehmen', false);
  }
  hoehe() { return this.st.h + 0.008; }      // das Glas steht auf dem Gitter des Tropfblechs
  zeiger(art, px, py) { this.maus = [px, py]; if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; this.zielKipp = klemm(1.25 - (px / this.welt.b) * 1.9, 0, 1); }      // links im Bild: ganz schräg. Rechts: gerade
  taste(k, an) { if (k === 'Space') this.tasteAn = an; if (k === 'KeyA' || k === 'ArrowLeft') this.links = an; if (k === 'KeyD' || k === 'ArrowRight') this.rechtsAn = an; }
  ruck(...a) { super.ruck(...a); this.zielKipp = Math.random(); this.neben += 0.1; }
  /** So viel passt ins Glas, wenn es so schräg steht (1 = aufrecht) */
  fasst() { return 1 - (G.STANGE.r / G.STANGE.h) * 1.6 * Math.tan(this.kipp * ZAPF.schraeg); }
  schritt(dt) {
    super.schritt(dt); const Z_ = ZAPF, T = this.welt.teilchen, B = this.B; this.rufUhr -= dt; this.platschUhr -= dt;
    if (this.links) this.zielKipp = Math.min(1, this.zielKipp + dt * 1.6); if (this.rechtsAn) this.zielKipp = Math.max(0, this.zielKipp - dt * 1.6); this.kipp += (this.zielKipp - this.kipp) * Math.min(1, dt * 9);
    const an = this.gedrueckt || this.knopfAn || this.tasteAn; this.fluss += ((an ? 1 : 0) - this.fluss) * Math.min(1, dt * 12); const dv = Z_.fluss * this.fluss * dt, anteil = Z_.duenn + (Z_.dick - Z_.duenn) * Math.pow(1 - this.kipp, 1.3);
    this.voll += dv * (1 - anteil); this.schaum += dv * anteil * Z_.luft; const ab = Math.min(this.schaum, Z_.faellt * dt); this.schaum -= ab; this.voll += ab / Z_.luft;      // Schaum fällt zusammen und wird wieder Bier
    const zuviel = this.voll + this.schaum - this.fasst(); if (zuviel > 0) { const s = Math.min(this.schaum, zuviel); this.schaum -= s; this.voll -= zuviel - s; this.neben += (zuviel - s) + s / Z_.luft; if (this.platschUhr <= 0 && this.fluss > 0.3) { this.platschUhr = 0.25; this.ton.klang('platsch', 0.3); } if (this.rufUhr <= 0 && this.neben > 0.05) { this.rufUhr = 2.2; this.ui.ruf(this.neben >= B.pfuetze ? 'Das Buffet schwimmt!' : 'Es läuft über!', 'schlecht'); } }
    // Bild: Das Glas neigt sich um seinen Fuss, der Strahl fällt vom Hahn bis auf das Bier
    const w = this.kipp * Z_.schraeg, S = G.STANGE, m = 1.35, hoch = (this.voll + this.schaum) * (S.h - S.boden) * m * Math.cos(w); this.glas.rotation.z = -w; this.glas.position.set(-Math.sin(w) * S.h * m * 0.62, 0.004, 0); this.glas.userData.setze(this.voll, this.schaum);
    this.strahl.visible = this.fluss > 0.05; this.strahl.scale.set(0.6 + this.fluss * 0.5, Math.max(0.02, Z_.hahn - 0.02 - hoch), 0.6 + this.fluss * 0.5); this.ton.giessen(this.fluss > 0.05 ? 0.5 + this.fluss * 0.4 : 0);
    if (this.fluss > 0.3 && T.rate('zapf', 14 * (anteil + 0.2), dt)) { const o = this.g.position, [x, z] = this.lokal(0, 0); T.spritzer(o.x + x, o.y + hoch + 0.03, o.z + z, 0xfff3c4, 1, 0.25, o.y); }
    const art = bierArt({ voll: this.voll, schaum: this.schaum }, B), leer = this.voll + this.schaum < 0.08, text = { gut: 'Zwei Finger Schaum: so muss eine Stange!', recht: this.schaum > B.gut[1] ? 'Etwas viel Schaum: kurz warten, er fällt zusammen' : this.schaum < B.gut[0] ? 'Fast ohne Krone: zum Schluss gerade halten' : 'Da geht noch ein Schluck hinein', knapp: 'Halten: zapfen. Glas schräg halten, zum Schluss aufrichten', schaum: 'Mehr Schaum als Bier! Warten, bis er zusammenfällt, dann nachfüllen', schal: 'Keine Krone: zum Schluss gerade halten, dann schäumt es' }[art];
    this.ui.info(`<b class="${art === 'gut' ? 'gut' : art === 'schaum' ? 'schlecht' : 'achtung'}">${text}</b>`, true); this.ui.fertigKnopf(leer ? 'Zurück' : 'Fertig', leer ? '' : art === 'gut' ? 'schöne Stange' : 'Stange mitnehmen', art === 'gut'); this.ui.kraft(leer ? 0 : Math.min(1, this.voll + this.schaum));
    const p = this.welt.schirm(...this.ort(0.16, 0.2, 0)); this.ui.schildchen(leer ? null : p, `Bier ${Math.round(this.voll * 100)} % · Schaum ${Math.round(this.schaum * 100)} %`, art === 'gut' ? 'gut' : art === 'schaum' || art === 'schal' ? 'schlecht' : '');
  }
  ort(x, y, z) { const [a, b] = this.lokal(x, z), o = this.g.position; return [o.x + a, o.y + y, o.z + b]; }
  /** Beim Schliessen geht die Stange mit: Die Küche macht daraus, was man in der Hand hat (und die Pfütze, wenn viel daneben ging) */
  ende() { if (!this.gesendet) { this.gesendet = true; this.sende({ t: 'zapfen', voll: R4(Math.max(0, this.voll)), schaum: R4(Math.max(0, this.schaum)), daneben: R4(this.neben) }); } this.ton.giessen(0); this.ui.kraft(0); this.ui.schildchen(null); super.ende(); this.marke.material.dispose(); }
}

export const MINIS = { brett: Schneiden, pfanne: Braten, topf: Ruehren, pass: Anrichten, spuele: Abwaschen, tisch: Einschenken, zapf: Zapfen, caquelon: fondue(Mini) };
Object.assign(MINIS, festMinis(Mini));      // Hochzeit am See: Belegen, Torte bauen, Anschneiden (orte/hochzeit/minis.js)
Object.assign(MINIS, zugMinis(Mini));      // Speisewagen: Torte schneiden, Kaffee einschenken (orte/zug/minis.js)
/** Das Minispiel einer Station. In der Mensa wird am Pass geschöpft statt angerichtet */
export const miniFuer = (art) => (art === 'pass' && aufTabletts() ? Schoepfen : MINIS[art]);
export { drehMal, drehungUm };
