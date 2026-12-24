// Die Silberhaube im Bild (die Regeln stehen in gemeinsam/haube.js): Sie glänzt auf dem goldenen Wagen, sitzt riesengross auf dem Tresen und zittert, vorne im Spalt zwei weisse Augen. Davor die Traube mit langen
// Hälsen, dann die Hand am Knauf, und dann «BUH!»: Die Haube fliegt an die Decke, der Koch steht mit ausgebreiteten Armen und Petersilie auf dem Tresen, und kurz darauf kommt die Haube wieder herunter.
// Wo und wie der Koch dabei aussieht, sagt koch, was die Gäste tun, sagen haltung und nach (welt.js fragt für jede Figur). Alles rechnet sich jeder Browser selbst aus z.haube und der Spielzeit.
// Haubenmini: wie es darunter ist. In der Ich-Sicht bleibt von der Welt nur ein Spalt; das schwarze Metall darum herum ist HTML (Klassen hb- in spiel.css), im Spalt steht die echte Bühne.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3, Quaternion, Euler } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { FARBEN } from '../gemeinsam/daten.js';
import { PLAN, RAUM, STATIONEN, heraus, freihalten, vorTuer, wegweiser } from '../gemeinsam/grundriss.js';
import { datenVon } from '../gemeinsam/orte/index.js';
import { istKind } from '../gemeinsam/feilschen.js';
import { HAUBENSEITE, haubenOrt, haubenSeite, kleingeld } from '../gemeinsam/haube.js';
import { hatHummer, hummerHeim } from '../gemeinsam/luxus.js';
import { ding } from './edel/dinge.js';
import { petersilie } from './essen.js';
import { armLang } from './feilbild.js';
import { HALTEN, greifhand } from './haende.js';
import { bauen } from './stoffe.js';
import { FARBE } from './teilchen.js';
import { freigeben } from './welt.js';

/** So viel grösser als über einem Teller ist sie auf dem Wagen und in den Händen, und wenn einer darunter sitzt */
export const KLEIN = 1.25, GROSS = 2.05;
const RAND = 0.2845 * GROSS, KNAUF = 0.219, DECK = 0.802, SPALT = 0.17, FALL = 9, HOCH = 7.1, LANDET = 1.45, KOPF = 0.86;      // SPALT: so weit kippt er sie vorne auf. HOCH, FALL: so fliegt sie, und nach LANDET Sekunden ist sie wieder da, auf seinem Kopf (KOPF: so hoch sitzt dann ihr Rand)
// Von wo man zuschaut, gemessen von der Mitte der Haube: [zu den Gästen hin, zur Seite, hinauf, dazu wohin: zu den Gästen hin, hinauf, und das Blickfeld].
// Zuerst von der Seite, knapp über der Tresenkante: die Augen im Spalt und die Gesichter davor. Beim Sprung von vorne, damit alle im Bild sind, die umfallen
const BLICK = { drauf: [-0.08, 2.05, 0.86, 0.42, 0.18, 46], buh: [2.95, 1.2, 1.85, 0.46, 0.3, 57], auf: [0.55, 2.1, 1.0, 0.34, 0.44, 49] };
const TISCH = { ...BLICK, buh: [1.9, 2, 0.85, 0.46, 0.42, 58] }, KLAPPE = { drauf: [0.02, 2.05, 0.8, 0.42, 0.18, 46], buh: [2.2, 2.6, 1, 0.7, 0.2, 58], auf: [0.9, 1.95, 0.6, 0.34, 0.4, 49] };      // Am Tisch ist hinter den Gästen kein Platz. An der Klappe des Wurstwagens hängt die Markise davor: Dort schaut man darunter hindurch
/** So hoch ist es über dem Tresen: Im Wurstwagen reicht die Öffnung nicht höher, im Ochsen hängt über jedem Tisch eine Lampe. Der Koch macht sich dort kleiner */
const DACH = { chilbi: 1.95, ochsen: 2.04 };
const PI = Math.PI, v = new Vector3(), w = new Vector3(), q = new Quaternion(), eu = new Euler(), UNTEN = new Vector3(0, -1, 0), OBEN = new Vector3(0, 1, 0);
const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u, klemm = (x, a, b) => Math.max(a, Math.min(b, x)), oben = (h) => h?.s !== undefined;
const E = (art, klasse = '', text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const SCHWARZ = new MeshBasicMaterial({ color: 0x060404 }), WEISS = new MeshBasicMaterial({ color: 0xfffdf6 });
const schauen = (n) => (n === 1 ? '1 schaut' : `${n} schauen`);
/** Der Fleck in der Küche, von dem aus sie auf den Wagen hüpft */
const vorWagen = () => { const w = STATIONEN.luxus, d = w.dreh || 0; return heraus('k', { x: w.x + Math.sin(d) * 0.5, z: w.z + Math.cos(d) * 0.5 }); };
/** Baut etwas nur einmal, je Schlüssel */
const einmal = new Map(), je = (k, fn) => { if (!einmal.has(k)) einmal.set(k, fn()); return einmal.get(k); };

// ---------- Was es dafür zu bauen gibt ----------
/** Die Platte, auf der er sich serviert */
const platte = () => bauen((b) => b.mit(stoff(0xe2dccf, { art: 'metall', rau: 0.25 })).dreh([[0, 0.012], [0.5, 0.012], [0.575, 0.034], [0.63, 0.04], [0.638, 0.034], [0.63, 0.028], [0.585, 0.02], [0.51, 0], [0, 0]].reverse(), 40));
/** Er hat an alles gedacht: Salat, Tomaten und Zitrone rundherum */
const garnitur = () => bauen((b) => {
  const G = [0x6fae3c, 0x8cc152, 0x4f8f34], rund = (n, r, fn, ab = 0) => { for (let i = 0; i < n; i++) { const a = ab + (i / n) * PI * 2; b.bei(Math.sin(a) * r, 0.02, Math.cos(a) * r, () => { b.drehY(a); fn(i); }); } };
  rund(13, 0.44, (i) => { b.mit(stoff(G[i % 3])); b.drehX(-0.55 + (i % 2) * 0.25); b.mass(1.15, 0.3, 1); b.kugel(0.125, 1, 0.34, i + 2); }); rund(6, 0.53, () => { b.schieb(0, 0.035, 0); b.mit(stoff(0xd8351f, { art: 'glanz' })).kugel(0.047, 2, 0); }, 0.3);
  rund(4, 0.5, () => { b.drehX(-1.05); b.mit(stoff(0xf2c628)).dose(0.07, 0.016, 16, 0.004); b.schieb(0, 0.017, 0); b.mit(stoff(0xfbe98a)).zylinder(0.058, 0.058, 0.003, 16); }, 0.72);
});
/** Acht Finger, die sich vorne an der Platte festhalten */
const finger = (haut) => bauen((b) => { b.mit(stoff(haut)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (0.44 + i * 0.083); b.in(() => { b.drehY(a); b.rohr([[0, 0.052, RAND - 0.1], [0, 0.07, RAND - 0.02], [0, 0.062, RAND + 0.04], [0, 0.022, RAND + 0.062]], [0.024, 0.027, 0.026, 0.02], 7); }); } });
/** Hinten, zur Küche hin, passt er nicht ganz darunter */
const schuhe = () => bauen((b) => { for (const s of [-1, 1]) b.bei(s * 0.13, 0.075, -RAND - 0.03, () => { b.drehY(s * 0.3); b.mit(stoff(0x393542)).in(() => { b.mass(0.8, 0.8, 1.3); b.kugel(0.075, 2, 0); }); b.schieb(0, 0.005, -0.12); b.mit(stoff(0x2b2025, { art: 'glanz' })).mass(0.9, 0.85, 1.35); b.kugel(0.082, 2, 0); }); });

export class Haubenbild {
  constructor(welt) { this.welt = welt; this.l = new Map(); this.S = null; this.daheim = null; this.ab = null; this.rollt = null; this.zuletzt = null; this.geist = null; this.lacht = null; this.dreh = 0; }
  leeren() { for (const id of this.l.keys()) this.entspannt(this.welt.gaeste.get(id), this.l.get(id)); this.l.clear(); this.daheim = this.ab = this.rollt = this.zuletzt = this.lacht = this.kommt = null; if (this.S) this.S.visible = this.D.visible = this.S.imEck = this.D.imEck = false; }
  /** Nach jedem Umzug: Sie gehört auf den goldenen Wagen (wo genau: stellen) */
  einrichten() {
    const st = STATIONEN.luxus, W = this.welt.luxus.wagen; if (!st || !W) return; const H = (this.daheim = ding('luxus/haube')); H.visible = false; W.add(H); if (!this.S) this.bauen();
    for (const f of [vorWagen, () => wegweiser('k', st, vorWagen()), () => heraus('s', vorTuer('s')), () => wegweiser('s', vorTuer('s'), vorTuer('s', 0.1))]) this.welt.waermer?.nebenbei(() => { if (this.daheim === H) f(); });      // Ihr Heimweg braucht vier Karten, und jede rechnet einen Augenblick (feld in grundriss.js). Darum entstehen sie hinter dem Vorhang: Wer durch den Spalt schaut, merkt jedes Bild, das ausfällt
  }
  /** Auf dem Wagen steht sie rechts. Ist auch die Hummerkiste dabei, macht sie sich etwas kleiner, und auf dem schmalen Wagen der Chilbi lehnt sie an der Kiste */
  stellen(z) {
    const H = this.daheim, schmal = STATIONEN.luxus.breit, eng = hatHummer(z) && hummerHeim() === 'luxus', k = schmal ? 0.95 : eng ? 1.05 : KLEIN; if (H.scale.x === k && H.eng === eng) return; H.eng = eng; H.scale.setScalar(k);
    if (schmal && eng) { H.position.set(0.031, DECK + 0.265, 0); H.rotation.z = -1.37; this.kommt = null; } else { H.position.set(eng ? 0.19 : HAUBENSEITE, DECK, 0); H.rotation.z = 0; }
  }
  /** Sie fällt noch: So lange gibt es nichts zu nehmen */
  get inDerLuft() { return !!this.kommt && this.kommt.seit < 0.55; }
  /** Falsche Lieferung: Sie kommt von oben, scheppert auf den Wagen und dreht sich dort aus wie eine Münze (seit: ab wann) */
  fallen(dt) {
    const H = this.daheim, L = this.kommt; if (!L) return; const war = L.seit; L.seit += dt; const s = L.seit, hoch = Math.max(0, 1 - s / 0.42), aus = Math.max(0, s - 0.42), n = s > 0.42 ? 0.3 * Math.exp(-aus * 2.4) : 0; H.position.y = DECK + hoch * hoch * 1.9 + n * 0.12; H.rotation.x = Math.cos(aus * 16) * n; H.rotation.z = Math.sin(aus * 16) * n;
    if (war < 0.42 && s >= 0.42) { const W = this.welt, { ton } = W.draht, laut = W.raum === 'k' ? 1 : 0.45, g = H.getWorldPosition(v); ton.klang('haube', laut, null, 2); ton.klang('plumps', laut * 0.7); setTimeout(() => ton.klang('haubeAus', laut), 120); if (W.raum === 'k') { W.teilchen.puff(g.x, DECK, g.z, 16, FARBE.HELL, 1.1); W.teilchen.sterne(g.x, DECK + 0.4, g.z, 10); W.wackel = Math.max(W.wackel, 0.5); } } if (s > 2.6) { this.kommt = null; H.position.y = DECK; H.rotation.x = H.rotation.z = 0; }
  }
  bauen() {
    const S = (this.S = new Group()), D = (this.D = new Group()), auge = () => { const g = new Group(), p = new Mesh(new SphereGeometry(0.036, 12, 10), SCHWARZ), g2 = new Mesh(new SphereGeometry(0.011, 8, 6), WEISS); g.add(new Mesh(new SphereGeometry(0.074, 18, 14), WEISS), p); g2.position.set(0.012, 0.014, 0.031); p.add(g2); g.p = p; return g; };
    const dunkel = new Mesh(new SphereGeometry(RAND * 0.9, 24, 10, 0, PI * 2, 0, PI / 2), SCHWARZ); dunkel.scale.y = 0.62; this.innen = new Group(); this.augen = [-1, 1].map((s) => { const a = auge(); a.position.set(s * 0.088, 0.1, RAND * 0.83); return a; }); this.finger = new Group(); this.innen.add(dunkel, ...this.augen, this.finger, schuhe());
    this.platte = platte(); this.garnitur = garnitur(); S.add(this.platte, this.garnitur, this.innen); this.kipp = new Group(); this.netz = ding('luxus/haube'); this.netz.scale.setScalar(GROSS); this.kipp.add(this.netz); D.add(this.kipp); D.rotation.order = 'YXZ'; S.visible = D.visible = false; this.welt.szene.add(S, D); this.kraut = petersilie(); this.kraut.scale.setScalar(4.4); this.kraut.rotation.set(1.05, 0, 0.12); this.kraut.position.set(0.02, 0.31, 0.02); this.tomate = bauen((b) => { b.mit(stoff(0xd8351f, { art: 'glanz' })).kugel(0.062, 2, 0); b.bei(0, 0.045, 0.02, () => { b.mit(stoff(0x4f8f34)); b.mass(1, 0.3, 1); b.kugel(0.026, 1, 0.3); }); });
  }

  // ---------- Wo ----------
  /** Wo sie in dem Raum steht, den man gerade sieht: Die Durchreiche gehört zu beiden, und einen Tisch auf der Terrasse sieht man durch sie hindurch. null: Von hier aus sieht man sie nicht */
  ort(id, raum = this.welt.raum) {
    const o = haubenOrt(id), st = STATIONEN[id]; if (!o) return null; if (raum !== 's' && !o.pass) return this.drueben(o, this.welt.durch('s', o, true)); const k = raum === 's' ? o : { ...o, x: st.x, z: st.z, h: st.h };
    if (o.pass) { let nah = 9, weg = 0; for (const p of PLAN.PASS) if (p !== id) { const d = (st.x - STATIONEN[p].x) * o.a[1] - (st.z - STATIONEN[p].z) * o.a[0]; if (Math.abs(d) < nah) { nah = Math.abs(d); weg = Math.sign(d); } } if (nah < 0.8) { const s = weg * (0.8 - nah) * 0.7; return { ...k, x: k.x + o.a[1] * s, z: k.z - o.a[0] * s }; } }      // Chilbi: Der nächste Teller steht so nah, da rückt sie ein wenig zur Seite
    return k;
  }
  drueben(o, d) { return d === null ? null : { ...o, [PLAN.DURCH.a]: o[PLAN.DURCH.a] + d }; }
  /** Dasselbe, aber auch für den Raum, der nur im kleinen Bild unter der Uhr läuft */
  sicht(id) { const o = this.ort(id), e = this.welt.eckbild; return o ? { o } : e.raum === 's' ? { o: this.drueben(this.ort(id, 's'), e.versatz('s')) || this.ort(id, 's'), eck: true } : null; }
  /** Von wo man zuschaut (BLICK), eingepasst in den Gästebereich. weit: so viel weiter weg als sonst */
  blick(id, wo, weit = 1) {
    const o = this.ort(id, 's'), R = RAUM.s, q = [-o.a[1], o.a[0]], [vor, quer, hoch, av, ah, fov] = (!o.pass ? TISCH : PLAN.SCHIENE.schau ? KLAPPE : BLICK)[wo], voll = av + (vor - av) * weit, s = haubenSeite(id) * (wo === 'buh' ? this.daneben(id, o, voll, quer) : 1), vorne = wo === 'buh' && PLAN.RAGT ? [1, 0.8, 0.62, 0.45].map((u) => av + (vor - av) * weit * u).find((n) => !this.verstellt(o, n, s * quer * weit, av)) ?? voll : voll;
    let x = o.x + o.a[0] * vorne + q[0] * s * quer * weit, z = o.z + o.a[1] * vorne + q[1] * s * quer * weit; x = klemm(x, R.x0 + 0.2, R.x1 - 0.2); z = klemm(z, R.z0 + 0.2, R.z1 - 0.2); if (wo !== 'buh') { const fehlt = quer * weit - Math.abs((x - o.x) * q[0] + (z - o.z) * q[1]); if (fehlt > 0.5) { const m = Math.min(0.8, fehlt); x += o.a[0] * m; z += o.a[1] * m; } }      // am Rand der Terrasse ist zur Seite hin kein Platz: Dafür steht man weiter vorne
    if (wo === 'drauf' && o.pass && PLAN.SCHIENE.schau) x = klemm(x, PLAN.DURCH.offen[0] + 0.2, PLAN.DURCH.offen[1] - 0.2);      // im Wurstwagen steht man dafür in der Öffnung
    const nx = o.x + o.a[0] * av, nz = o.z + o.a[1] * av; if (o.h + hoch * weit < 1.75) for (let i = 0; i < 6 && this.imWeg(x, z); i++) { x += (nx - x) * 0.09; z += (nz - z) * 0.09; } const ist = Math.hypot(x - nx, z - nz), soll = Math.hypot(vor - av, quer) * weit; return { von: [x, o.h + ah + (hoch - ah) * weit, z], nach: [nx, o.h + ah, nz], fov: (Math.atan(Math.tan((fov * PI) / 360) * klemm(soll / Math.max(0.4, ist), 1, 1.8)) * 360) / PI };
  }
  seite(id) { return haubenSeite(id); }
  /** Stände von dort aus etwas Hohes im Bild (PLAN.RAGT: die Rosensträusse im Fünfsternhaus)? */
  verstellt(o, vorne, quer, av) { const x = o.x + o.a[0] * vorne - o.a[1] * quer, z = o.z + o.a[1] * vorne + o.a[0] * quer, w = Math.atan2(o.x + o.a[0] * av - x, o.z + o.a[1] * av - z); return PLAN.RAGT.some(([a, b, r]) => { const d = Math.hypot(a - x, b - z), u = Math.atan2(a - x, b - z) - w; return d < 2.6 && Math.abs(Math.atan2(Math.sin(u), Math.cos(u))) < 0.74 + Math.asin(Math.min(1, r / d)); }); }
  /** Kinder und alte Bekannte fallen beim Sprung nicht um und ständen sonst vor der Linse: Dann schaut man weiter von der Seite zu. Je Sprung einmal entschieden, damit das Bild nicht hüpft */
  daneben(id, o, vorne, quer) {
    const h = this.z?.haube, k = id + h?.wo + h?.t; if (this.wahl?.k === k) return this.wahl.m; const stehen = Object.values(this.z?.gaeste || {}).filter((g) => g.raum === 's' && !(g.liegt > 0) && !h?.um?.includes(g.id)), s = haubenSeite(id) * quer; let m = 1, wenig = 9;
    for (const n of !o.pass ? [1, 0.6, 1.3] : PLAN.SCHIENE.schau ? [1, 0.7, 0.4, 1.2] : [1, 1.6, 0.4, -1, -1.6, 2.2]) { const dx = o.a[0] * vorne - o.a[1] * s * n, dz = o.a[1] * vorne + o.a[0] * s * n, l = Math.hypot(dx, dz), x = o.x + dx, z = o.z + dz; if (x < RAUM.s.x0 || x > RAUM.s.x1 || z < RAUM.s.z0 || z > RAUM.s.z1) continue; const im = stehen.filter((g) => { const u = ((g.x - o.x) * dx + (g.z - o.z) * dz) / l; return u > (istKind(this.z, g) ? l - 1 : 0.2) && u < l + 0.3 && Math.abs((g.x - o.x) * dz - (g.z - o.z) * dx) / l < 0.42; }).length;      // über ein Kind sieht man hinweg, ausser es steht gleich vor der Linse
      if (im < wenig) { wenig = im; m = n; } }
    this.wahl = { k, m }; return m;
  }
  /** Steht dort gerade jemand mit dem Kopf vor der Linse? */
  imWeg(x, z) { const h = this.z?.haube; for (const g of Object.values(this.z?.gaeste || {})) if (g.raum === 's' && !(g.liegt > 0) && !h?.um?.includes(g.id) && Math.hypot(g.x - x, g.z - z) < 0.52) return true; return false; }
  /** So klein muss er sich machen, damit er samt Petersilie unter die Lampe passt */
  get passt() { return Math.min(1, ((DACH[this.welt.planOrt] || 9) - (this.weg?.y || 0)) / 1.68); }
  /** So weit dreht sie ihren Spalt zu dem hin, der gerade zuschaut (auch im kleinen Bild unter der Uhr): Die Augen sollen ihn sehen und er sie */
  drehen(dt, S, T) {
    const W = this.welt, o = S.o, e = W.eckbild, eck = e.an?.haube && e.an.w !== null ? e.kamera.position : null, winkel = (p) => { const u = Math.atan2(p.x - o.x, p.z - o.z) - Math.atan2(o.a[0], o.a[1]); return Math.atan2(Math.sin(u), Math.cos(u)); };
    const u = eck ? winkel(eck) : S.eck ? 0 : winkel(W.kamIst.von), ziel = Math.abs(u) > 2 ? 0 : klemm(u, -0.9, 0.9); this.dreh = T < 0.6 && this.vorher !== 'drauf' ? ziel : this.dreh + (ziel - this.dreh) * Math.min(1, dt * 6);
  }

  // ---------- Der Koch ----------
  /** Klettert er gerade hinauf, steht er da oben oder sitzt er ertappt auf seiner Platte? Dann { p: wo, da: sieht man ihn, o: was er tut }, sonst null. dx: So weit verschoben sieht man ihn durch die Durchreiche (null: gar nicht) */
  koch(id, s, p, raum, dx, z, f) {
    const h = z.haube, T = this.welt.feil.t - (h?.t || 0); if (!oben(h) || h.s !== id) return this.herunter(id, p, raum, dx, f);
    const S = this.sicht(h.z); if (!S) return { p, da: false }; const o = S.o, W = Math.atan2(o.a[0], o.a[1]), P = { x: o.x, y: o.h + 0.03, z: o.z, w: W }; this.wer = f;
    if (h.wo === 'drauf') {
      if (T > 0.6) { this.weg = { id, z: h.z, y: P.y }; return { p: P, da: false }; } const da = raum === this.welt.raum || dx !== null, u = da ? weich(0, 0.4, T) : 1, y = P.y * Math.min(1, u * 1.15) + Math.sin(u * PI) * 0.4; this.platt = weich(0.4, 0.6, T); this.traegt = { x: lerp(p.x, P.x, u), y: y + 1.2, z: lerp(p.z, P.z, u) };
      return { p: { x: this.traegt.x, y, z: this.traegt.z, w: W }, da: true, eck: S.eck, o: { traegt: 'koch', geht: false, arbeitet: false, neig: 0 } };
    }
    this.platt = 0; this.weg = { id, z: h.z, y: P.y }; P.w = W + this.dreh * 0.8;
    if (h.wo === 'buh') return { p: P, da: true, eck: S.eck, o: { geht: false, arbeitet: false, traegt: null, staunt: T < LANDET, zu: T > LANDET, schwankt: T > LANDET, neig: 0, ziel: null, huepf: !this.gehopst && (this.gehopst = true) } };
    const lacht = T > this.H(z).starrt * 0.42; return { p: { ...P, y: P.y - 0.02 }, da: true, eck: S.eck, o: { sitzt: true, geht: false, arbeitet: false, traegt: null, neig: 0, ziel: [o.x + o.a[0] * 1.2, o.h + 0.6, o.z + o.a[1] * 1.2], zittert: lacht } };
  }
  /** Eben war er noch auf dem Tresen: ein Satz hinunter (oder ein Purzelbaum) */
  herunter(id, p, raum, dx, f) {
    this.aufraeumen(f); const A = this.weg; if (!A || A.id !== id) return null; A.t = (A.t || 0) + this.dt; if (A.t > 0.34) { this.weg = null; return null; } const o = STATIONEN[A.z] && this.ort(A.z), u = A.t / 0.34; if (!o || (raum !== this.welt.raum && dx === null)) return null; return { p: { ...p, x: lerp(o.x, p.x, u), z: lerp(o.z, p.z, u), y: A.y * (1 - u * u) + Math.sin(u * PI) * 0.18 }, da: true, o: {} };
  }
  /** Nach dem Bild der Figur: die Arme weit ausgebreitet, die Petersilie auf der Mütze, oder platt gedrückt unter der Haube */
  kochNach(f, z) {
    const h = z.haube, T = this.welt.feil.t - h.t, g = f.d.gross * (h.wo === 'buh' ? this.passt : 1); this.kraut.visible = h.wo !== 'drauf'; if (this.kraut.parent !== f.hut) f.hut.add(this.kraut); if (this.tomate.parent !== f.kopf) f.kopf.add(this.tomate); this.tomate.position.set(0, 0.075, 0.275); this.tomate.visible = h.wo === 'auf'; f.geputzt = false;
    if (h.wo === 'drauf') { f.alles.scale.set(g * (1 + this.platt * 0.35), g * (1 - this.platt * 0.68), g * (1 + this.platt * 0.35)); return; }
    if (h.wo === 'buh') {
      const auf = T < LANDET, zu = T - LANDET, s = auf ? 1 + Math.exp(-T * 8) * Math.cos(T * 24) * 0.42 : 1 - Math.exp(-zu * 7) * Math.cos(zu * 26) * 0.3; f.alles.scale.set(g * (2 - s), g * s, g * (2 - s)); f.hut.visible = auf; f.rumpf.rotation.x = auf ? -0.08 : 0;
      for (let i = 0; i < 2; i++) { const k = i ? 1 : -1; f.arme[i].rotation.set(auf ? -0.25 : 0, 0, k * (auf ? 1.95 + Math.sin(T * 34 + i) * 0.1 : 0.32 + Math.sin(zu * 7) * 0.12)); f.beine[i].rotation.z = k * 0.24; } if (auf) f.augen.scale.y = 1.2; return;
    }
    { const u = weich(0.02, 0.3, T); f.alles.scale.set(g * lerp(1.3, 1.1, u), g * lerp(0.34, 0.7, u), g * lerp(1.3, 1.1, u)); } f.augen.scale.y = 1.15; for (let i = 0; i < 2; i++) f.arme[i].rotation.set(-0.5, 0, (i ? 1 : -1) * 0.42);
  }
  aufraeumen(f) { if (!f || f.geputzt !== false) return; f.geputzt = true; f.alles.scale.setScalar(f.d.gross); f.hut.visible = true; for (const b of f.beine) b.rotation.z = 0; this.tomate.visible = false; }      // die Petersilie behält er noch eine Weile

  // ---------- Die Gäste ----------
  H(z) { return datenVon(z.ort).HAUBE; }
  /** Ein einzelner Hopser, alle so viele Sekunden (jeder für sich) */
  hops(k, alle) { const t = this.welt.zeit; if (t < k.hops) return false; const war = t < k.hops + 1; k.hops = t + alle * (0.7 + Math.random() * 0.6); return war; }
  /** Schaut man gerade selber unter der Haube hervor? Dann kommt der Gast davor viel näher: Von aussen steckte er sonst im Silber */
  get innen_() { return !!this.welt.mini?.haube && this.welt.ichSicht; }
  gast(id) { let k = this.l.get(id); if (!k) this.l.set(id, (k = { hals: 0, vor: 0, ab: 0, quer: 0, tief: 0, platz: 0, weit: 0.8, lehnt: 0, arm: 0, seit: this.welt.zeit, eigen: Math.random() * 6, hops: this.welt.zeit + Math.random() * 2 })); return k; }
  /** Was ein Gast in der Traube tut, zusätzlich zu dem, was er als Gast ohnehin täte (figuren.js: schritt) */
  haltung(g, p, sitzt, z) {
    if (!g.gafft) return null; const h = z.haube, t = this.welt.zeit, k = this.gast(g.id), S = oben(h) && this.sicht(h.z), steht = g.gafft === 2 ? { sitzt: false, y: p.y || 0, rennt: !!g.vorbei } : { sitzt }; k.vorn = h?.g === g.id; if (g.liegt > 0) return { sitzt: false };
    const L = this.lacht, lacht = L && t > L.ab && t < L.bis && L.wer.has(g.id) ? 1 : 0; k.lacht = lacht; if (!S) return { ...steht, ansteht: false, isst: false, schaut: false, sauer: false, redet: !!lacht || (this.welt.gaeste.get(g.id)?.redetBis > t) };
    const o = S.o, T = this.welt.feil.t - h.t, da = h.da.includes(g.id), kind = istKind(z, g), still = { ...steht, ansteht: false, isst: false, schaut: false, sauer: false, kopfMit: true, freut: false, ziel: this.innen_ ? this.welt.kamIst.von.toArray() : [o.x + o.a[0] * 0.5, o.h + (h.wo === 'drauf' ? 0.1 : 0.75), o.z + o.a[1] * 0.5] };
    if (h.wo === 'buh') return kind ? { ...still, redet: T > 0.5, staunt: T < 0.4, huepf: T > 0.4 && this.hops(k, 0.55) } : g.kennt && !h.um.includes(g.id) ? { ...still, blick: Math.sin(T * 2.4) * 0.35 } : { ...still, panik: true, staunt: true };
    const weg = !k.vorn && g.gafft === 1 && o.pass && !this.innen_ ? k.platz : 0, zurueck = weg && { x: p.x + o.a[0] * weg, z: p.z + o.a[1] * weg }; if (h.wo === 'auf') return { ...still, ...zurueck, staunt: !lacht && T < 0.5, redet: !!lacht, huepf: !!lacht && this.hops(k, 0.5) };
    k.weit = (p.x - o.x) * o.a[0] + (p.z - o.z) * o.a[1]; return { ...still, ...zurueck, ...(k.vorn && { x: p.x + o.a[0] * k.ab - o.a[1] * k.quer, z: p.z + o.a[1] * k.ab + o.a[0] * k.quer }), y: (steht.y || 0) + k.tief + (g.gafft === 2 && !k.vorn ? 0.05 * Math.max(0, Math.sin(t * 2.2 + k.eigen)) : 0), staunt: !!h.hand && !k.vorn, huepf: !k.vorn && da && (kind || k.eigen < 2.4) && this.hops(k, 2.1) };
  }
  /** Nach dem Bild der Figur: sich vorbeugen, einen langen Hals machen, nach dem Knauf greifen, sich den Bauch halten */
  nach(g, f, dt, z) {
    const k = this.l.get(g.id); if (!k) return; const h = z.haube, an = !!g.gafft && oben(h) && !(g.liegt > 0), T = oben(h) ? this.welt.feil.t - h.t : 0, t = this.welt.zeit, neu = this.H(z), schaut = an && h.wo === 'drauf', zieht = (a, b, r) => a + (b - a) * Math.min(1, dt * r);
    const hand = schaut && h.hand && k.vorn ? this.welt.feil.t - h.hand : 0, eigen = Math.sin(t * 1.3 + k.eigen), innen = this.innen_, u = schaut && k.vorn ? weich(0.7, 5.5, T) : 0;      // u: Wer davorsteht, kommt immer näher
    k.hals = zieht(k.hals, !schaut ? 0 : k.vorn ? -0.05 * u : innen ? 0.03 : (g.gafft === 1 ? 0.2 : 0.09) * (0.85 + 0.15 * eigen), schaut ? 2.4 : 12); k.vor = zieht(k.vor, k.vorn && schaut ? 0.04 + (innen ? 0.1 : 0.2) * u : 0, schaut ? 3 : 14); k.ab = zieht(k.ab, !schaut || !k.vorn ? 0 : innen ? lerp(0.7, 0.52, u) + (hand > 0 ? 0.1 : 0) - k.weit : 0.08 + 0.2 * u, schaut ? 3 : 11); k.platz = zieht(k.platz, an && h.wo !== 'buh' && !k.vorn && !innen ? 0.36 : 0, schaut ? 2.5 : 11); k.quer = zieht(k.quer, schaut && k.vorn && !innen ? -0.26 * klemm(this.dreh * 2, -1, 1) : 0, schaut ? 3 : 11); k.lehnt = zieht(k.lehnt, schaut ? (k.vorn ? (innen ? 0.1 : 0.16 + 0.36 * u) : 0.12 + 0.05 * eigen) : 0, 4); if (!g.gafft && Math.abs(k.hals) < 0.004 && k.lehnt < 0.01 && !k.greift) { this.entspannt(f, k); this.l.delete(g.id); return; }
    if (g.liegt > 0) { this.entspannt(f, k); return; }
    if (innen && schaut && !k.vorn) { const C = this.welt.kamIst.von, N = this.welt.kamIst.nach, fern = Math.hypot(N.x - C.x, N.z - C.z) || 1; f.kopf.localToWorld(v.set(0, 0.225, 0.15)); const tiefe = ((v.x - C.x) * (N.x - C.x) + (v.z - C.z) * (N.z - C.z)) / fern; k.tief = zieht(k.tief, klemm(k.tief + C.y + ((N.y - C.y) / fern) * tiefe - v.y + 0.012 * Math.sin(t * 2.3 + k.eigen), -0.7, 0.6), 7); } else if (innen && schaut) { f.kopf.localToWorld(v.set(0, 0.235, 0.2)); const y = v.y - k.tief, C = this.welt.kamIst.von.y; k.tief = zieht(k.tief, klemm(klemm(y, C - 0.07, C + 0.1) - y, -0.5, 0.5), 6); } else k.tief = zieht(k.tief, 0, 9);      // Vor dem Spalt bücken sich die Grossen, und die Kleinen stellen sich auf die Zehen: Alle Augen sind auf einer Höhe
    if (dt > 0) { f.rumpf.rotation.x += k.lehnt; f.kopf.rotation.x -= k.lehnt * (k.vorn ? 0.8 : 0.5); if (schaut) f.kopf.rotation.z += (k.vorn ? Math.sin(t * 0.8 + k.eigen) * (innen ? 0.22 : 0.42) : eigen * 0.14); }
    f.kopf.position.set(0, 0.47 + k.hals, 0.02 + k.vor); if (k.hals > 0.02 || k.vor > 0.03) { const H = (f.hals ||= je('hals' + f.d.haut, () => bauen((b) => b.mit(stoff(f.d.haut)).dreh([[0.075, 0], [0.062, 0.3], [0.062, 0.7], [0.08, 1]], 10))).clone()); if (H.parent !== f.rumpf) f.rumpf.add(H); H.visible = true; H.position.set(0, 0.42, 0.01); v.set(0, k.hals + 0.07, k.vor + 0.01); H.scale.y = v.length() + 0.05; H.quaternion.setFromUnitVectors(OBEN, v.normalize()); } else if (f.hals) f.hals.visible = false;
    if (dt > 0 && an && h.wo === 'buh' && f.hut && h.um.includes(g.id)) f.hut.position.y += Math.max(0, Math.sin(Math.min(1, T / 0.7) * PI)) * 0.42;      // den Hut hebt es ihm vom Kopf
    if (k.lacht) { f.rumpf.rotation.x = -0.12 + Math.sin(t * 27 + k.eigen) * 0.07; f.kopf.rotation.x = -0.22; if (!k.vorn) for (let i = 0; i < 2; i++) f.arme[i].rotation.set(-0.95, 0, (i ? 1 : -1) * -0.42); }      // hält sich den Bauch
    if (an && h.wo === 'buh' && istKind(z, g) && T > 0.35) for (let i = 0; i < 2; i++) f.arme[i].rotation.set(-1.45, 0, (i ? 1 : -1) * (-0.16 + Math.sin(t * 30) * 0.24));      // klatscht
    // Die Hand am Knauf: Zuerst traut er sich nicht recht, dann doch
    const S = an && this.sicht(h.z), hoch = S && k.vorn && ((hand > 0 && !innen) || h.wo === 'auf'); if (k.vorn && innen && T > 1.2) this.greift(f, hand, S?.o, neu, t); k.arm = zieht(k.arm, hoch ? 1 : 0, 9); if (!hoch && k.arm < 0.02) { if (k.greift) { k.greift = false; this.armZu(f); } return; } if (!S) { if (k.greift) { k.greift = false; this.armZu(f); } return; }
    const o = S.o, i = 1, arm = f.arme[i], weit = h.wo === 'auf' ? 1 : hand < 0.55 ? 0.55 * weich(0, 0.22, hand) - 0.2 * weich(0.28, 0.5, hand) : 0.35 + 0.65 * weich(0.55, neu.hand, hand); k.greift = true; f.updateMatrixWorld(true);
    if (h.wo === 'auf') this.kipp.localToWorld(w.set(0, KNAUF * GROSS + 0.03, 0)); else { w.set(o.x, o.h + 0.03 + KNAUF * GROSS + 0.05, o.z); v.set(f.position.x + o.a[1] * 0.25, o.h + 0.5, f.position.z - o.a[0] * 0.25); w.lerp(v, 1 - weit); w.y += (1 - weit) * 0.12 + Math.sin(t * 41) * 0.012 * weit; }
    f.rumpf.worldToLocal(w); v.copy(w).sub(arm.position); const d = v.length(); q.setFromUnitVectors(UNTEN, v.multiplyScalar(1 / d)); arm.quaternion.slerp(q, h.wo === 'auf' ? 1 : weich(0, 0.16, hand)); arm.scale.y = 1 + (Math.max(1, d / armLang(f)) - 1) * (h.wo === 'auf' ? 1 : weich(0.05, 0.2, hand));
  }
  /** Von innen sieht man die Hand durch den Spalt: Neben seinem Gesicht kommt sie von unten ins Bild (am Handy hochkant davor: Daneben ist kein Platz), die Finger zappeln, sie zögert, und dann greift sie hinauf zum Knauf */
  greift(f, hand, o, H, t) {
    const P = this.pranke?.von === f.d ? this.pranke : this.neueHand(f); P.g.visible = hand > 0 && !!o; if (!P.g.visible) return; const C = this.welt.kamIst.von, N = this.welt.kamIst.nach, rauf = weich(0.62, H.hand, hand), zagt = weich(0.3, 0.42, hand) * (1 - weich(0.52, 0.66, hand)), vor = 0.31 - 0.04 * rauf, seit = Math.min(0.16, Math.tan((this.welt.kamIst.fov * PI) / 360) * this.welt.seite * 0.186) - 0.07 * rauf + 0.015 * zagt, y0 = C.y + ((N.y - C.y) / Math.max(0.2, Math.hypot(N.x - C.x, N.z - C.z))) * vor;
    P.g.position.set(C.x + o.a[0] * vor - o.a[1] * seit, y0 + lerp(-0.3, -0.085, weich(0, 0.2, hand)) - 0.035 * zagt + 0.135 * rauf + Math.sin(t * 34) * 0.003, C.z + o.a[1] * vor + o.a[0] * seit); P.g.rotation.set(PI / 2 + 0.25 - 0.5 * rauf, Math.atan2(o.a[0], o.a[1]) + PI, 0.12 + Math.sin(t * 7) * 0.05); P.biegen(rauf > 0.4 ? 0.5 : 0.16 + 0.14 * Math.sin(t * 17), 0.1, 0);
  }
  /** Seine Hand, in seiner Haut und seinem Ärmel. Sie entsteht, solange er noch schaut: Wenn er zugreift, darf nichts stocken */
  neueHand(f) {
    const n = f.arme[1].children[0]?.geometry.attributes, i = n?.color ? Array.from({ length: n.position.count }, (_, i) => i).reduce((a, b) => (n.position.getY(b) > n.position.getY(a) ? b : a), 0) : -1, S = this.welt.szene; if (this.pranke) { S.remove(this.pranke.g); freigeben(this.pranke.g, 0); }
    this.pranke = { ...greifhand(f.d.haut, i < 0 ? null : [n.color.getX(i), n.color.getY(i), n.color.getZ(i)]), von: f.d }; this.pranke.g.rotation.order = 'YXZ'; S.add(this.pranke.g); return this.pranke;
  }
  armZu(f) { if (!f) return; const a = f.arme[1]; a.scale.y = 1; eu.setFromQuaternion(a.quaternion); a.rotation.set(eu.x, 0, 0); }
  entspannt(f, k) { if (!f) return; f.kopf.position.set(0, 0.47, 0.02); if (f.hals) f.hals.visible = false; if (k?.greift) { k.greift = false; this.armZu(f); } }

  // ---------- Je Bild ----------
  schritt(dt, z) {
    this.dt = dt; this.z = z; const h = z.haube, W = this.welt; if (this.daheim) { this.daheim.visible = h?.wo === 'wagen'; this.stellen(z); this.fallen(dt); } if (!this.S) return; this.heimrollen(z); if (this.pranke && !(this.innen_ && h?.hand)) this.pranke.g.visible = false; if (!oben(h)) { if (this.S.visible || this.S.imEck) this.S.visible = this.D.visible = this.S.imEck = this.D.imEck = false; if (!this.rollt) this.D.visible = false; return; }
    const S = this.sicht(h.z), da = S && !S.eck, t = W.feil.t, T = t - h.t, ich = !!W.mini?.haube && W.ichSicht, n = h.da.length, D = this.D, K = this.kipp, N = this.netz; this.S.imEck = this.D.imEck = !!S?.eck; this.S.visible = !!da; D.visible = !!da; if (!S) return; this.drehen(dt, S, T); this.vorher = h.wo;
    const o = S.o, yaw = Math.atan2(o.a[0], o.a[1]) + this.dreh, y0 = o.h + 0.03; this.S.position.set(o.x, o.h, o.z); this.S.rotation.y = yaw; D.rotation.set(0, yaw, 0); K.rotation.set(0, 0, 0); K.position.set(0, 0, 0); K.scale.setScalar(1); N.position.set(0, 0, 0); N.scale.setScalar(GROSS); N.rotation.set(0, 0, 0);
    this.innen.visible = h.wo === 'drauf' && T > 0.6 && !ich; this.garnitur.visible = h.wo !== 'drauf'; { const u = h.wo === 'drauf' ? weich(0.38, 0.5, T) : 1; this.platte.scale.setScalar(Math.max(0.01, u)); this.platte.visible = u > 0.02 && !(ich && h.wo === 'drauf'); }
    if (h.wo === 'drauf') {
      if (T < 0.4) { const p = this.traegt || { x: o.x, y: y0 + 1.2, z: o.z }; D.position.set(p.x, p.y, p.z); N.scale.setScalar(lerp(KLEIN, GROSS, weich(0.05, 0.38, T))); D.visible = da && !ich; return; }
      if (T < 0.6) { const u = (T - 0.4) / 0.2; D.position.set(o.x, lerp(y0 + 1.2, y0, u * u), o.z); D.visible = da && !ich; return; }
      // Sie sitzt. Er kippt sie vorne ein wenig auf und schaut hinaus. Je mehr davorstehen, desto mehr zittert sie, und ab und zu rüttelt es heftig
      const s = T - 0.6, hand = h.hand ? t - h.hand : 0, stoss = Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 0.83 + 1)) ** 6, z_ = 0.0035 + n * 0.0016 + stoss * 0.03 + (hand > 0 ? 0.014 : 0), auf = SPALT * weich(0.35, 0.75, s) * (1 + 0.14 * Math.sin(t * 1.9)) * (hand > 0 ? 1 + 0.35 * weich(0, 0.3, hand) : 1);
      D.position.set(o.x + Math.sin(t * 47) * z_ * 0.4, y0, o.z + Math.sin(t * 53) * z_ * 0.4); K.position.z = -RAND; N.position.z = RAND; K.rotation.set(-auf, 0, Math.sin(t * 39) * z_); K.scale.y = 1 - Math.exp(-s * 9) * Math.cos(s * 34) * 0.24; D.visible = da && !ich; this.schauen(dt, h, z, t, s, hand, o);
    } else if (h.wo === 'buh') {
      if (T < LANDET) { D.position.set(o.x, y0 + 0.15 + HOCH * T - (FALL * T * T) / 2, o.z); K.position.y = 0.2; N.position.y = -0.2; K.rotation.set((-T / LANDET) * PI * 6, 0, Math.sin((T / LANDET) * PI) * 0.7); } else { const s = T - LANDET, f = this.wer, b = f ? f.alles.scale.y / f.d.gross : 1; D.position.set(o.x, y0 + KOPF * b, o.z); K.rotation.set(Math.cos(s * 8) * 0.1, s * 2.4 * Math.exp(-s * 2), Math.sin(s * 8) * 0.16); if (!this.gedongt) this.dong(o, da, ich); }
    } else { const u = weich(0, 0.28, T), a = this.H(z).starrt, nach = weich(a * 0.42, a * 0.6, T), auf = Math.min(0.96, (DACH[W.planOrt] || 9) - y0 - 0.44); if (ich) { D.position.set(o.x + (o.a[0] * 0.72 - o.a[1] * 0.62) * u, y0 + 0.74 * u + Math.sin(t * 3) * 0.012, o.z + (o.a[1] * 0.72 + o.a[0] * 0.62) * u); K.rotation.set(0.62 * u, 0, (Math.sin(T * 13) * 0.04 - 0.3) * u + Math.sin(t * 22) * 0.03 * nach); return; } D.position.set(o.x + o.a[0] * 0.2 * u, y0 + auf * u + Math.sin(t * 3) * 0.012 * u, o.z + o.a[1] * 0.24 * u); K.position.z = -RAND * (1 - u); N.position.z = RAND * (1 - u); K.rotation.set(-SPALT * (1 - u) - 0.24 * u, 0, (Math.sin(T * 13) * 0.05 + 0.1) * u + Math.sin(t * 22) * 0.03 * nach); }
  }
  /** Die Augen im Spalt: Sie huschen hin und her, blinzeln, und wenn die Hand kommt, werden sie riesig und schauen hinauf */
  schauen(dt, h, z, t, s, hand, o) {
    const w0 = Math.atan2(o.a[0], o.a[1]) + this.dreh, bx = Math.sin(w0), bz = Math.cos(w0), seit = (x, z) => klemm(((x - o.x) * bz - (z - o.z) * bx) * 1.3, -1, 1), A = (this.blicke ||= { x: 0, y: 0, zx: 0, zy: 0, uhr: 0, zu: 2 }), F = FARBEN[z.sp[h.s]?.farbe]?.haut ?? 0xf0c8a0; if (this.haut !== F) { this.haut = F; this.finger.clear(); this.finger.add(je('finger' + F, () => finger(F))); } A.zu -= dt; if (A.zu < -0.13) A.zu = 1.2 + Math.random() * 2.4; if ((A.uhr -= dt) < 0) { A.uhr = 0.35 + Math.random() * 0.75; const r = Math.random(), g = h.da.length && r < 0.55 ? z.gaeste[h.da[Math.floor(Math.random() * h.da.length)]] : null, K = this.welt.kamIst.von; A.zx = g ? seit(g.x, g.z) : r < 0.8 ? seit(K.x, K.z) : Math.random() * 2 - 1; A.zy = Math.random() * 0.5; }      // ab und zu schaut er geradewegs dich an
    if (hand > 0) { A.zx = -0.25; A.zy = 1; A.zu = 1; } const r = Math.min(1, dt * 17); A.x += (A.zx - A.x) * r; A.y += (A.zy - A.y) * r; const offen = weich(0.45, 0.6, s) * (A.zu < 0 ? 0.08 : 1), gross = hand > 0 ? 1.22 : 1, klein = hand > 0 ? 0.62 : 1; this.innen.visible &&= s > 0.02; this.finger.visible = s > 0.4;
    for (const a of this.augen) { a.scale.set(gross, gross * Math.max(0.04, offen), gross); a.p.position.set(A.x * 0.034, A.y * 0.03 - 0.004, 0.052); a.p.scale.setScalar(klein); }
  }
  dong(o, da, ich) { this.gedongt = true; const W = this.welt, { ton, ui } = W.draht; ton.klang('haube', da ? 1 : 0.5, null, 2); { const p = da && (ich ? [innerWidth / 2, innerHeight * 0.7] : this.mitte(o)); if (p) ui.ruf('DONG!', 'hb-ruf', p); } if (da && !ich) { W.teilchen.sterne(o.x, o.h + 1.35, o.z, 12); W.wackel = Math.max(W.wackel, 0.45); } }

  // ---------- Heimwärts ----------
  /** Sie springt vom Tresen, rollt auf ihrem Rand um die Möbel herum bis zum Wagen, hüpft hinauf und dreht sich dort aus wie eine Münze. Der Weg wird einmal gerechnet, wenn sie losrollt */
  heimrollen(z) {
    const h = z.haube, W = this.welt, D = this.D; if (h?.wo !== 'heim' || !this.daheim) { this.rollt = null; return; } if (this.rollt?.t !== h.t) this.rollt = this.strecke(h);
    const R = this.rollt, T = W.feil.t - h.t, N = this.netz, K = this.kipp, L = R.dauer, teil = R.teile.find((x) => T < x.bis) || R.teile.at(-1); N.rotation.set(0, 0, 0); N.position.set(0, 0, 0); K.position.set(0, 0, 0); K.scale.setScalar(1);
    let raum = teil.raum, x, y, zz, m = lerp(R.gross, KLEIN, weich(0.1, L - 0.8, T)) * (T > L - 0.8 ? this.daheim.scale.x / KLEIN : 1), r = 0.2845 * m;
    if (T < 0.3 && R.von[3] > 0.1) { const u = Math.max(0, T / 0.3), a = teil.weg[0]; raum = R.von[0]; x = lerp(R.von[1], a[0], u); zz = lerp(R.von[2], a[1], u); y = lerp(R.von[3], r, u * u) + Math.sin(u * PI) * 0.35; D.rotation.set(0, R.w0, 0); K.rotation.set(0, 0, u * PI / 2); }
    else if (T < L - 0.8) { const u = weich(teil.ab - 0.12, teil.bis + 0.1, T), s = u * teil.lang, [a, b, w0] = this.punkt(teil, s); x = a; zz = b; y = r + Math.abs(Math.sin(s * 5)) * 0.035; D.rotation.set(0, w0, 0); K.rotation.set(0, 0, PI / 2 + Math.sin(s * 3) * 0.16); N.rotation.y = -s / r; raum = teil.raum; }
    else { const g = this.daheim.getWorldPosition(v); raum = 'k'; const a = R.teile.at(-1).weg.at(-1), u = klemm((T - L + 0.8) / 0.36, 0, 1); if (u < 1) { x = lerp(a[0], g.x, u); zz = lerp(a[1], g.z, u); y = lerp(r, DECK, u) + Math.sin(u * PI) * 0.55; D.rotation.set(0, R.w1, 0); K.rotation.set(0, 0, (1 - u) * PI / 2); } else { const k = klemm((T - L + 0.44) / 0.44, 0, 1), n = (1 - k) * 0.42, a_ = k * 17; if (!R.oben) { R.oben = true; W.draht?.ton.klang('haubeAus', W.raum === 'k' ? 0.8 : 0.3); if (W.raum === 'k') W.teilchen.puff(g.x, DECK, g.z, 6, FARBE.HELL, 0.5); } x = g.x; zz = g.z; y = DECK + Math.sin(n) * r; D.rotation.set(0, 0, 0); K.rotation.set(Math.sin(a_) * n, STATIONEN.luxus.dreh || 0, Math.cos(a_) * n); } }
    const dx = raum === W.raum ? null : W.durch(raum, { x, z: zz }), C = W.kamIst.von; D.visible = (raum === W.raum || dx !== null) && !(W.ichSicht && Math.hypot(C.x - x, C.z - zz) < r + 0.22); D.imEck = false;      // Was so nah vorbeirollt, wäre nur noch eine graue Wand
    if (dx !== null) { if (PLAN.DURCH.a === 'x') x += dx; else zz += dx; } N.scale.setScalar(m); D.position.set(x, y, zz); if (D.visible && T > 0.3 && T < L - 0.8 && W.teilchen.rate('hbroll', 9, this.dt)) W.teilchen.puff(x, 0.05, zz, 1, FARBE.HELL, 0.4);
    if (raum !== teil.raumVorher && T < L - 0.8 && T > 0.3) { if (teil.raumVorher === undefined && R.teile.length > 1 && teil === R.teile[1]) for (const t in W.tuer) W.tuer[t].v += (t === 'k' ? 7 : -7); teil.raumVorher = raum; }
  }
  /** Wo sie vom Tresen springt: neben dem, der eben noch darunter sass, auf der Seite des Wagens. Sonst rollte sie mitten durch ihn hindurch, und in der Ich-Sicht sähe er nur noch Silber */
  landung(raum, x, z, hoch, vor) {
    const p = heraus(raum, { x, z }), l = Math.hypot(p.x - x, p.z - z), s = this.z.sp[this.weg?.id], wer = this.welt.draht.ich, leute = [s, wer].filter((o) => o?.raum === raum), frei = (q) => leute.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 0.9); if (hoch < 0.5 || l < 0.05 || frei(p)) return p;
    let best = p, wert = 1e9; for (const w of [1, -1]) for (const d of [0.7, 0.9, 1.1, 1.4]) { const q = { x: p.x - ((p.z - z) / l) * w * d, z: p.z + ((p.x - x) / l) * w * d }, f = freihalten(raum, { ...q }, 0.24), n = Math.hypot(q.x - vor.x, q.z - vor.z) + d * 0.3; if (Math.hypot(f.x - q.x, f.z - q.z) < 0.04 && frei(q) && n < wert) { wert = n; best = q; } } return best;
  }
  strecke(h) {
    const [raum, x, z, hoch] = h.von, wagen = STATIONEN.luxus, dauer = h.bis - h.t, vor = vorWagen(), linie = (r, von, nach) => { const l = [[von.x, von.z]], p = { x: von.x, z: von.z }; for (let i = 0; i < 110 && Math.hypot(nach.x - p.x, nach.z - p.z) > 0.16; i++) { const [a, b] = wegweiser(r, p, nach), n = Math.hypot(a, b) || 1; p.x += (a / n) * 0.12; p.z += (b / n) * 0.12; freihalten(r, p, 0.2); l.push([p.x, p.z]); } l.push([nach.x, nach.z]); return l; };
    const start = this.landung(raum, x, z, hoch, vor), teile = raum === 's' ? [{ raum: 's', weg: linie('s', start, vorTuer('s', 0.1)), ab: 0.3, bis: 1.2 }, { raum: 'k', weg: linie('k', vorTuer('k', 0.1), vor), ab: 1.2, bis: dauer - 0.8 }] : [{ raum: 'k', weg: linie('k', start, vor), ab: 0.3, bis: dauer - 0.8 }]; for (const t of teile) t.lang = t.weg.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - t.weg[i][0], p[1] - t.weg[i][1]), 0);
    return { t: h.t, dauer, von: h.von, teile, gross: hoch > 0.5 ? GROSS : KLEIN, w0: Math.atan2(start.x - x, start.z - z), w1: Math.atan2(wagen.x - vor.x, wagen.z - vor.z) };
  }
  punkt(teil, s) { const l = teil.weg; for (let i = 1; i < l.length; i++) { const dx = l[i][0] - l[i - 1][0], dz = l[i][1] - l[i - 1][1], d = Math.hypot(dx, dz); if (s <= d || i === l.length - 1) { const u = d ? Math.min(1, s / d) : 0; return [l[i - 1][0] + dx * u, l[i - 1][1] + dz * u, Math.atan2(dx, dz)]; } s -= d; } return [l[0][0], l[0][1], 0]; }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const W = this.welt, z = stand.z, t = W.zeit, T = W.teilchen, D = W.draht; if (!D || !z) return; const { ton, ui, ich } = D, mich = m.wer === ich.id, S = m.z && haubenOrt(m.z) ? this.ort(m.z) : null, nah = S ? 1 : 0.45, sp = z.sp[m.wer];
    switch (m.e) {
      case 'lieferung': if (m.was === 'haube' && this.daheim) { this.kommt = { seit: 0 }; this.stellen(z); } break;
      case 'haubeNimmt': if (this.kommt) { this.kommt = null; const H = this.daheim; H.position.y = DECK; H.rotation.x = H.rotation.z = 0; } ton.klang('haube', mich ? 0.5 : 0.3);      // Wer sie noch im Fallen erwischt: Nachher steht sie wieder auf dem Wagen, statt darüber zu schweben
        { const F = FARBEN[sp?.farbe]?.haut; if (F) je('finger' + F, () => finger(F)); } break; case 'haubeDa': if (m.wer) ton.klang('haube', mich ? 0.6 : 0.35); break;
      case 'selber': this.gedongt = this.gehopst = false; this.lacht = null; ton.klang('hui', nah * 0.7); setTimeout(() => { ton.klang('haube', nah * 0.9, null, 1); ton.klang('plumps', nah * 0.5); if (S && !W.mini?.haube) { T.puff(S.x, S.h + 0.05, S.z, 14, FARBE.HELL, 1); W.wackel = Math.max(W.wackel, 0.3); } }, 560); if (!mich) ui.meldung(`${sp?.name || 'Jemand'} serviert sich selber. Nicht hinschauen.`, 'gut'); break;
      case 'gafft': ton.klang('huch', nah * 0.28); if (m.n === 2) this.imEck(stand, 0); break;
      case 'vorbei': ton.klang('tuer', 0.5); break; case 'haubeHand': if (!mich) this.imEck(stand, 0); break;
      case 'buh': this.buh(m, stand, S, mich, nah); break;
      case 'kleingeld': this.muenzen(m, stand); break;
      case 'aufgedeckt': { const L = this.H(z).starrt * 0.42; this.lacht = { ab: t + L, bis: t + L + 2.2, wer: new Set([...(z.haube?.da || []), m.g]) }; ton.klang('haube', nah * 0.7, null, 1); for (const r of ['k', 's']) if (ton.c) ton.hin(ton.kanal[r].musik.gain, 0, 0.012); W.feil.musikIn(L * 1000 + 500); for (let i = 0; i < 3; i++) setTimeout(() => ton.klang('lacher', nah * (0.9 - i * 0.2)), L * 1000 + 60 + i * 420); this.imEck(stand, 2.6, `${m.name}: «Nur Personal»`); if (!mich) setTimeout(() => ui.meldung(`${m.name} schaut nach. Darunter: ${sp?.name || 'ein Koch'}.`), L * 1000); break; }
      case 'ausgelacht': ton.klang('hui', nah * 0.5); break; case 'haubeAus': ton.klang('haube', nah * 0.4); break;
      case 'haubeRollt': ton.klang('haubeRollt', m.raum === W.raum ? 0.8 : 0.35); break; case 'haubeDong': ton.klang('haube', nah, null, 2); if (S) { T.sterne(S.x, S.h + 0.6, S.z, 9); W.wackel = Math.max(W.wackel, 0.5); } break;
    }
  }
  /** BUH! Eine Zehntelsekunde lang stehen allen die Haare zu Berge, dann fallen sie der Reihe nach */
  buh(m, stand, S, mich, nah) {
    const W = this.welt, { ton, ui } = W.draht, T = W.teilchen, L = this.H(stand.z).rufe, n = m.um; this.gedongt = false; ton.klang('buh', nah * 1.1); ton.klang('haube', nah, null, 1); ton.klang('kreisch', nah * 0.7); for (const r of ['k', 's']) if (ton.c) ton.hin(ton.kanal[r].musik.gain, 0, 0.012); W.feil.musikIn(2600);
    if (S) { W.wackel = Math.max(W.wackel, 1); T.puff(S.x, S.h + 0.1, S.z, 22, FARBE.HELL, 1.7); T.spritzer(S.x, S.h + 0.5, S.z, 0x5da03a, 26, 1.7); T.spritzer(S.x, S.h + 0.4, S.z, 0xd8351f, 8, 1.5); T.sterne(S.x, S.h + 1.2, S.z, 16); }
    this.imEck(stand, 3.2, n > 1 ? `${stand.z.sp[m.wer]?.name}: BUH! ${n} liegen` : `${stand.z.sp[m.wer]?.name}: BUH!`); ui.ruf('BUH!', 'hb-buh', this.mitte(S)); if (S) for (const b of ui.blasen) if (b.wer[0] === 'g') b.bis = 0; if (n || mich) setTimeout(() => ui.ruf(L[Math.min(L.length - 1, n)] + (m.geld ? ` +${m.geld}` : ''), 'hb-ruf' + (n ? '' : ' schlecht') + (mich ? '' : ' hb-fern'), !W.mini?.haube ? null : W.ichSicht ? this.mitte(S) : [innerWidth / 2, innerHeight * (innerWidth > innerHeight ? 0.93 : 0.8)]), 720 + n * 150);
  }
  /** Wo es gross im Bild steht: In der Ich-Sicht oben in der Mitte, sonst neben seinem Kopf, nie darauf */
  mitte(S) { const W = this.welt, B = innerWidth, H = innerHeight; if (W.mini?.haube && W.ichSicht) return [B / 2, H * 0.24]; if (W.mini?.haube) return B > H ? [B * 0.72, H * 0.2] : [B / 2, H * 0.17]; const p = S && W.schirm(S.x, S.h + 1.2, S.z), weg = Math.min(330, B * 0.24); return p && p.x > 60 && p.x < B - 60 && p.y > 0 && p.y < H - 60 ? [p.x > B / 2 ? p.x - weg : p.x + weg, Math.max(H * 0.14, p.y)] : null; }
  /** Jeder verliert vor Schreck Kleingeld, und das fliegt in die Kasse */
  muenzen(m) {
    const W = this.welt, f = W.gaeste.get(m.g), ziel = document.getElementById('kasse')?.getBoundingClientRect(), K = document.getElementById('feil'); W.draht.ton.klang('geld', f?.visible ? 0.8 : 0.5, null, m.nr); if (!K || !ziel?.width) return; let p = null, klein = false; if (f?.visible) { f.kopf.getWorldPosition(v); p = W.schirm(v.x, v.y + 0.35, v.z); } if ((!p || p.x < 0 || p.x > W.b || p.y < 0 || p.y > W.h) && W.eckbild.an) { const o = W.eckbild.ort, k = W.eckbild.kamera; if (o && f) { f.kopf.getWorldPosition(v); v.y += 0.2; v.project(k); klein = true; p = { x: o.x + ((klemm(v.x, -0.8, 0.8) + 1) / 2) * o.b, y: o.y + ((1 - klemm(v.y, -0.7, 0.8)) / 2) * o.h }; } } if (!p) return;
    const x = klemm(p.x, 40, W.b - 40), y = klemm(p.y, 60, W.h - 60), plus = E('div', 'hb-plus' + (klein ? ' hb-klein' : ''), `+${m.n}`); plus.style.left = `${x}px`; plus.style.top = `${y}px`; K.append(plus); setTimeout(() => plus.remove(), 1100); const zx = ziel.left + ziel.width / 2, zy = ziel.top + ziel.height / 2;
    for (let i = 0; i < 4; i++) { const c = E('i', 'feil-muenze'); K.append(c); const a = x + (Math.random() - 0.5) * 60, b = y + (Math.random() - 0.5) * 30; c.animate([{ transform: `translate(${a}px, ${b}px) scale(0)`, offset: 0 }, { transform: `translate(${a + (Math.random() - 0.5) * 110}px, ${b - 40 - Math.random() * 60}px) scale(1.1)`, offset: 0.3, easing: 'ease-in' }, { transform: `translate(${zx}px, ${zy}px) scale(.55)`, offset: 1 }], { duration: 700 + i * 70, delay: i * 40, fill: 'both' }).onfinish = () => c.remove(); }
  }
  /** Wer woanders steht, sieht es im kleinen Bild unter der Uhr: von der Seite, damit die Augen im Spalt und die Traube davor darauf sind */
  imEck(stand, dauer, text = null) {
    const W = this.welt, h = stand.z.haube; if (!oben(h) || W.mini?.haube || h.s === W.draht.ich.id) return; const e = W.eckbild, name = stand.z.sp[h.s]?.name || 'Jemand'; if (e.an?.haube) { if (dauer) e.an.bis = Math.max(e.an.bis, W.zeit + dauer); if (text) { e.schrift.textContent = text; e.kasten.classList.add('ek-um'); } return; }
    if (!text && e.imBild(h.g)) return; e.zeigen(h.g, stand, text || `${name} unter der Haube`, dauer || 14); if (!e.an || e.an.g !== h.g) return; e.an.haube = h.z; const wohin = () => { e.an.fern = W.raum === 'k' && !PLAN.DURCH ? 's' : null; e.an.hinaus = !e.an.fern; }; wohin(); if (text) e.kasten.classList.add('ek-um'); let ist = null;
    e.an.blick = (k) => { wohin(); const H = stand.z.haube; if (!dauer && !oben(H)) e.an.bis = Math.min(e.an.bis, W.zeit + 0.6); if (oben(H) && H.wo === 'drauf' && e.imBild(h.g)) e.an.bis = Math.min(e.an.bis, W.zeit + 0.8); const B = this.blick(h.z, oben(H) && !(H.wo === 'drauf' && W.feil.t - H.t < 0.6) ? H.wo : 'buh', 0.92), D = e.versatz('s') !== null ? PLAN.DURCH : null, u = ist ? Math.min(1, (this.dt || 0) * 9) : 1; if (D) for (const p of [B.von, B.nach]) p[D.a === 'x' ? 0 : 2] += D.d; ist ||= { von: [0, 0, 0], nach: [0, 0, 0], fov: 50 }; for (let i = 0; i < 3; i++) { ist.von[i] += (B.von[i] - ist.von[i]) * u; ist.nach[i] += (B.nach[i] - ist.nach[i]) * u; } ist.fov += (B.fov - ist.fov) * u; k.position.set(...ist.von); k.lookAt(...ist.nach); if (Math.abs(k.fov - ist.fov) > 0.05) { k.fov = ist.fov; k.updateProjectionMatrix(); } k.updateMatrixWorld(); };
  }
  /** Über jedem, der schaut, ein Fragezeichen, und über der Haube, was ein Sprung jetzt brächte */
  schilder(l, z, kopf) {
    const h = z.haube; if (!oben(h) || h.wo !== 'drauf') return; const redet = this.welt.draht?.ui.blasen || []; for (const id of h.da) { const g = z.gaeste[id], f = this.welt.gaeste.get(id); if (g?.gafft && f?.visible && !(g.liegt > 0) && !redet.some((b) => b.wer === 'g:' + id)) l.push({ id: 'hb' + id, p: kopf(f, 1.72 + (this.l.get(id)?.hals || 0)), klasse: 'zeichen hb-frage' + (h.hand ? ' eilig' : ''), text: h.hand ? '!' : '?' }); }
    const o = this.ort(h.z), n = this.beute(z); if (o && n.geld && !this.welt.mini?.haube) l.push({ id: 'hbgeld', p: this.welt.schirm(o.x, o.h + 0.72, o.z), klasse: 'feil-mal hb-beute', text: `${schauen(n.schauen)}: ${n.geld}.–` });
  }
  /** Sitzt er darunter, ist dort sein Kopf: Was er ruft und «Q packen» stehen über dem Silber */
  darunter(f) { const h = this.z?.haube, o = f && oben(h) && f === this.welt.figuren.get(h.s) && this.ort(h.z); return o ? this.welt.schirm(o.x, o.h + 1.02, o.z) : null; }
  /** Was ein Sprung in diesem Augenblick brächte */
  beute(z) { const h = z.haube, da = (h?.da || []).map((id) => z.gaeste[id]).filter((g) => g && !(g.liegt > 0)), um = da.filter((g) => !istKind(z, g)).length; return { schauen: da.length, um, geld: um * kleingeld(z, da.length) }; }
}

// ---------- Unter der Haube ----------
/** Gehört dem Koch, der darunter sitzt: Kamera, Tasten und Finger. haube: Hier steht die echte Bühne im Bild, mit dem Licht des Raums */
export class Haubenmini {
  constructor(u, id) {
    Object.assign(this, u); this.z = id; this.haube = true; this.st = STATIONEN[id]; this.o = haubenOrt(id); this.g = new Group(); this.g.position.set(this.o.x, this.o.h, this.o.z); this.fertigText = 'BUH!'; this.nurKnopf = true; this.leiste = null; this.werkzeuge = null; this.werkzeug = null; this.maus = [0, 0]; this.sieht = [0, 0]; this.zeit = 0; this.atem = 0; this.herz = 0.4; this.wirbel = 0; this.daheim = this.welt.raum; this.auf_ = 0; this.steht = 0; this.n = -1; document.body.classList.add('hb-unter');
    this.auge = { x: this.welt.kamIst.von.x, y: this.welt.kamIst.von.y, z: this.welt.kamIst.von.z }; if (this.welt.ichSicht) this.dunkel(); else this.hinaus();
  }
  get h() { return this.stand.z?.haube; } get wo() { const h = this.h; return oben(h) ? h.wo : null; } get T() { return this.welt.feil.t - (this.h?.t || 0); }
  /** Die eigenen Hände in der Ich-Sicht: weit offen neben dem Gesicht, solange er dasteht */
  get haende() { if (this.wo !== 'buh' || this.T > LANDET || !this.welt.ichSicht) return null; HALTEN.buh.r[0] = Math.min(0.41, 0.22 * Math.max(0.5, this.welt.seite) / Math.min(1, this.welt.seite * 1.25)); return 'buh'; }
  /** Eben ist sie ihm auf den Kopf gefallen: In der Ich-Sicht ist es einen Augenblick lang stockdunkel */
  get finster() { const s = this.T - LANDET; return this.wo === 'buh' && this.welt.ichSicht && s > -0.06 && s < 0.7; }
  /** Solange er dasteht oder ertappt ist, gibt es kein Zurück */
  get bleibt() { return this.wo === 'buh' || this.wo === 'auf'; }
  /** Das Metall um den Spalt */
  dunkel() { const e = (this.e = E('div', 'hb-haube')); this.e1 = E('i', 'hb-oben'); this.e2 = E('i', 'hb-unten'); this.e3 = E('i', 'hb-hauch'); this.e4 = E('i', 'hb-spiegel'); this.e4.append(E('b'), E('b')); this.e5 = E('i', 'hb-blitz'); this.e6 = E('i', 'hb-sterne'); for (let i = 0; i < 5; i++) this.e6.append(E('b')); this.e1.append(this.e4, this.e3); e.append(this.e1, this.e2, this.e6, this.e5); document.getElementById('schirm').before(e); document.body.classList.add('hb-dunkel'); }
  /** Der Blick wechselt auf die andere Seite der Durchreiche: im Dunkeln, damit es niemand merkt */
  hinaus() { if (this.draussen) return; this.draussen = true; const w = this.welt; if (w.raum !== 's') { w.zeigeRaum('s', true); this.ton.raum('s'); } this.ganz = true; w.sichtAn(); this.ton.dumpf(w.ichSicht); }
  knall() { if (this.wo === 'drauf' && this.T > 0.75 && !(this.gedrueckt > this.zeit)) { this.gedrueckt = this.zeit + 0.4; this.sende({ t: 'buh' }); } }
  zeiger(art, x, y, e) { this.maus = [x, y]; if (art === 'runter' && this.zeit > 0.8 && !(e?.button > 0)) this.knall(); }
  taste(k, an) { if (an && k === 'Space') this.knall(); }
  rad() {} auf(x, y, h = 0) { return [0, h]; } ruck() { this.welt.wackel = Math.max(this.welt.wackel, 0.9); }
  /** Schilder und Sprechblasen: von oben wie immer; durch den Spalt steht über dem Kopf, was er sagt */
  schilder() { const l = []; if (!this.welt.ichSicht) this.welt.haube.schilder(l, this.stand.z, (f) => { f.kopf.getWorldPosition(v); return this.welt.schirm(v.x, v.y + 0.62, v.z); }); return l; }
  blase(wer) { const f = wer[0] === 'g' ? this.welt.gaeste.get(wer.slice(2)) : null; if (!f?.visible || this.finster) return null; if (!this.welt.ichSicht || this.wo !== 'drauf') { f.kopf.getWorldPosition(v); return this.welt.schirm(v.x, v.y + 0.5 * f.d.gross, v.z); } if (!this.draussen) return null; f.kopf.getWorldPosition(v); const p = this.welt.schirm(v.x, v.y + 0.2, v.z); const B = innerWidth, mitte = wer.slice(2) === this.h.g; return p && { x: mitte ? klemm(p.x, B * 0.4, B * 0.6) : p.x < B / 2 ? klemm(p.x, B * 0.2, B * 0.27) : klemm(p.x, B * 0.73, B * 0.8), y: innerHeight * 0.5 - (this.spalt || 0) + (mitte ? 10 : B < 700 ? -46 : 20) }; }

  kamera(k, seite) {
    const w = this.welt, h = this.h, T = this.T, hoch = Math.max(0, Math.min(1, (1.1 - seite) / 0.6)), M = this.sieht; k.direkt = true; k.nah = 0.05; if (!oben(h)) { k.direkt = false; return; } const o = w.haube.ort(this.z) || this.o, a = o.a;
    if (!w.ichSicht) { const B = w.haube.blick(this.z, h.wo === 'drauf' && T < 0.6 ? 'buh' : h.wo, 1 + hoch * 0.5); k.von.set(...B.von); k.nach.set(...B.nach); k.fov = B.fov + hoch * 13; k.direkt = false; k.hart = this.zeit < 0.05 ? 99 : h.wo === 'buh' ? 10 : 6; k.nah = 0.1; if (this.zeit < 0.05) w.schnitt = true; return; }
    const an = weich(0, 0.42, T), quer = [-a[1], a[0]], f = h.wo === 'buh' ? this.steht : 0, tief = -0.2 - hoch * 0.3, x = o.x + a[0] * (tief + 0.12 * f), z = o.z + a[1] * (tief + 0.12 * f), zit = h.hand ? 0.006 : 0.0015, y = o.h + lerp(0.33, 1.12, f), g = w.gaeste.get(h.g); { let hin = 0; if (g?.visible && h.wo === 'drauf' && this.draussen) { g.kopf.localToWorld(v.set(0, 0.235, 0.2)); hin = klemm((v.y - y) / Math.max(0.2, Math.hypot(v.x - x, v.z - z)), -0.35, 0.5); } this.hin = (this.hin || 0) + (hin - (this.hin || 0)) * (1 - Math.exp(-(this.dt || 0) * 7.7)); }
    let vx = x + Math.sin(this.zeit * 31) * zit, vy = y + Math.sin(this.zeit * 37) * zit + Math.sin(this.zeit * 1.7) * 0.004, vz = z; if (an < 1 && !this.draussen) { vx = lerp(this.auge.x, vx, an); vz = lerp(this.auge.z, vz, an); vy = lerp(this.auge.y, y + 0.2, an) + Math.sin(an * PI) * 0.3; }
    const gier = M[0] * 0.34, senk = M[1] * 0.1 + this.hin * (1 - f) - 0.34 * f, c = Math.cos(gier), s = Math.sin(gier); k.von.set(vx, vy, vz); k.nach.set(vx + a[0] * c + quer[0] * s, vy + senk, vz + a[1] * c + quer[1] * s); const breit = klemm((2 * Math.atan(Math.tan(0.86) / Math.max(0.3, seite)) * 180) / PI, 56, 100); k.fov = lerp(breit, Math.min(104, breit + 14), f);
  }
  schritt(dt) {
    this.dt = dt; this.zeit += dt; const w = this.welt, h = this.h, wo = this.wo, T = this.T, ton = this.ton, ich = w.ichSicht; if (!wo) return; const z = this.stand.z, H = datenVon(z.ort).HAUBE, B = w.haube.beute(z), hand = wo === 'drauf' && h.hand ? w.feil.t - h.hand : 0;
    { const [x, y] = this.maus, zx = x ? (x / innerWidth) * 2 - 1 : 0, zy = y ? 1 - (y / innerHeight) * 2 : 0; this.sieht[0] += (klemm(zx, -1, 1) - this.sieht[0]) * Math.min(1, dt * 5); this.sieht[1] += (klemm(zy, -1, 1) - this.sieht[1]) * Math.min(1, dt * 5); } if (!this.draussen && T > 0.6) this.hinaus(); if (!this.voll) { this.voll = true; w.sichtAn(); }
    this.ui.fertigKnopf('BUH!', wo !== 'drauf' ? '' : B.geld ? `${schauen(B.schauen)}: ${B.geld} Franken` : B.schauen ? schauen(B.schauen) : z.gaeste[h.g]?.kennt ? 'Der kennt das schon. Gleich kommen andere' : 'noch schaut niemand', hand > 0); if (this.wo_ !== wo) { this.wo_ = wo; document.body.classList.toggle('hb-frei', wo !== 'drauf'); document.getElementById('zurueck').hidden = wo !== 'drauf'; if (wo !== 'drauf' && ich) ton.dumpf(false); if (wo !== 'drauf') { document.body.classList.remove('hb-dunkel'); this.karteZu(); } }
    if (wo === 'buh') { const u = 1 - Math.exp(-T * 13) * Math.cos(T * 15); this.steht = T < LANDET ? u : 1 - Math.exp(-(T - LANDET) * 9) * Math.cos((T - LANDET) * 24) * 0.12; }
    // Der Trommelwirbel: Mit jedem, der dazukommt, setzt er eine Stufe höher an. Dazu das eigene Herz
    if (wo === 'drauf' && T > 0.9) { if ((this.wirbel -= dt) < 0) { this.wirbel = 0.5; if (B.schauen) ton.klang('wirbel', (0.22 + B.schauen * 0.07) * (hand > 0 ? 1.5 : 1), null, B.schauen); } if ((this.herz -= dt) < 0) { this.herz = hand > 0 ? 0.3 : 1 - B.schauen * 0.075; ton.klang('herz', 0.5 + B.schauen * 0.06); this.puls = 1; } }
    if (this.e) { const E = w.eckbild, o = E.an && E.ort, loch = o ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${o.x}px ${o.y}px, ${o.x}px ${o.y + o.h}px, ${o.x + o.b}px ${o.y + o.h}px, ${o.x + o.b}px ${o.y}px, ${o.x}px ${o.y}px)` : ''; if (loch !== this.loch) this.e.style.clipPath = this.loch = loch; }      // Das Dunkel liegt über der Leinwand: Fürs kleine Bild unter der Uhr bleibt darin ein Loch
    if (wo === 'buh' && ich && T > LANDET + 0.4) this.heim(); if (this.e) this.metall(dt, h, wo, T, hand, H);
  }
  /** Wie weit der Spalt offen ist, und wie das Metall wegfliegt */
  metall(dt, h, wo, T, hand, H) {
    const hoch = innerHeight, quer = innerWidth / hoch, halb = hoch * (quer < 0.8 ? 0.11 : 0.135), zu = hoch * 0.3; this.puls = Math.max(0, (this.puls || 0) - dt * 4); let o, u, do_ = 0, du = 0, hell = 0;
    if (wo === 'drauf') { const auf = weich(0.92, 1.4, T), da = weich(0.4, 0.6, T); this.spalt = halb * auf * (1 + 0.06 * Math.sin(this.zeit * 1.9) + this.puls * 0.05 + (hand > 0 ? 0.22 * weich(0, 0.4, hand) : 0)); o = T < 0.6 ? lerp(hoch * 1.3, -zu * 0.3, da * da) : lerp(-zu * 0.3, this.spalt, auf); u = T < 0.6 ? lerp(hoch * 1.3, 0, da) : lerp(-zu * 0.2, this.spalt, auf); do_ = Math.sin(this.zeit * 41) * (hand > 0 ? 0.35 : 0.06); }
    else if (wo === 'buh') { if (T < LANDET - 0.06) { const f = Math.min(1, T / 0.15); o = lerp(halb, hoch * 1.5, f * f); u = lerp(halb, hoch * 1.4, f * f); do_ = -26 * f; du = 14 * f; hell = Math.max(0, 1 - T / 0.42); } else { const s = T - LANDET, ab = Math.min(1, (s + 0.06) / 0.06), lueften = weich(0.62, 0.82, s); o = lerp(hoch * 1.3, -zu, ab) + lueften * hoch * 1.9; u = lerp(hoch * 1.3, -zu, ab) + lueften * hoch * 1.9; do_ = Math.sin(s * 38) * 3 * Math.exp(-s * 5); du = do_; this.e6.classList.toggle('hb-an', s > 0.02 && s < 0.7); } }
    else { const f = weich(0, 0.36, T); o = lerp(halb, hoch * 1.5, f); u = lerp(halb, hoch * 1.4, weich(0.05, 0.3, T)); do_ = -9 * f; hell = 0.55 * weich(0, 0.12, T) * (1 - weich(0.12, 0.55, T)); }
    this.e1.style.transform = `translateY(${(hoch * 0.15 - o).toFixed(1)}px) rotate(${do_.toFixed(2)}deg)`; this.e2.style.transform = `translateY(${u.toFixed(1)}px) rotate(${du.toFixed(2)}deg)`; this.e5.style.opacity = hell.toFixed(3); this.e4.classList.toggle('hb-gross', hand > 0);
  }
  /** Wer springt, braucht die Erklärung («Pst!») nicht mehr */
  karteZu() { const a = document.getElementById('ansage'); if (a?.textContent.trim().startsWith('Pst!')) a.hidden = true; }
  ende() {
    this.haube = this.ganz = false; if (this.wo_ === 'drauf') this.karteZu(); document.body.classList.remove('hb-unter', 'hb-frei', 'hb-dunkel'); const e = this.e; if (e) { e.classList.add('hb-aus'); setTimeout(() => e.remove(), 260); } this.ton.dumpf(false); this.heim(); this.welt.ichNah = 0; this.welt.sichtAn();
  }
  /** Zurück auf die eigene Seite der Durchreiche. Der Blick rückt mit, die Öffnung gehört ja zu beiden */
  heim() {
    const w = this.welt, da = w.draht.ich.raum || this.daheim, i = w.kamIst, D = PLAN.DURCH; if (w.raum === da) return; const von = i.von.clone(), nach = i.nach.clone(); w.zeigeRaum(da, true); this.ton.raum(da); w.sichtAn(); if (!w.ichSicht) { w.schnitt = true; return; } if (D && this.o.pass) { const d = da === 'k' ? D.d : -D.d; von[D.a] += d; nach[D.a] += d; i.von.copy(von); i.nach.copy(nach); }
  }
}
