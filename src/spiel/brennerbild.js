// Der Flambierbrenner im Bild (die Regeln stehen in gemeinsam/brenner.js): die Flamme aus der Düse und auf dem Teller, der Koch, dem die Mütze brennt, was er danach für ein Gesicht macht,
// das Publikum, das klatscht, und wie es ist, wenn man selbst brennt. Jeder Browser rechnet sich das selbst aus z.flamme, s.brennt, s.raucht und s.fleck; vom Server kommt nur, was geschieht.
// Die Bühne (welt.js) ruft einrichten, schritt (ganz am Schluss jedes Bilds, wenn Figuren, Hände und Kamera stehen), ereignis und leeren. haupt.js ruft schilder und brennerTipp, streiche.js fragt rennt und lenken.
import { BufferAttribute, BufferGeometry, Color, Euler, Group, Matrix4, Quaternion, Raycaster, Vector3 } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { PLAN, RAUM, STATIONEN, hinterTuer, nebenTuer } from '../gemeinsam/grundriss.js';
import { datenVon, regeln } from '../gemeinsam/orte/index.js';
import { hatBrenner, brennt, ahnungslos, flammMal } from '../gemeinsam/brenner.js';
import { feilGast } from '../gemeinsam/feilschen.js';
import { hinweis } from '../gemeinsam/hinweis.js';
import { ding } from './edel/dinge.js';
import { bauen } from './stoffe.js';
import { Flammen, DUESE, ZIELT, MASS } from './flammen.js';
import { FARBE } from './teilchen.js';
import { zuSehen } from './luxusbild.js';
import { scheitel } from './grussbild.js';

const a = new Vector3(), b = new Vector3(), c = new Vector3(), UNTEN = new Vector3(0, -1, 0), q = new Quaternion(), eu = new Euler(), RAUS = ['servieren', 'reichen'];
const eng = (x, u = 0, o = 1) => Math.max(u, Math.min(o, x)), wahl = (l, n) => l[Math.abs(Math.floor(n)) % l.length], quer = (id) => [...String(id)].reduce((n, x) => n + x.charCodeAt(0), 0);
/** Steht an dieser Station gerade ein Gast vor einem? */
const davor = (z, id) => { const st = STATIONEN[id]; return !!(st && (st.art === 'pass' || st.art === 'luke' ? z.gaeste[z.gef[st.pass || id]?.gast] : st.art === 'tisch' ? z.gaeste[z.tische[id]?.gast] : feilGast(z, id))); };
const E = (art, klasse = '', text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };

/** Wer brennt, sucht Wasser: Der goldene Pfeil zeigt ihm, wo es welches gibt. Trägt er einen Teller, den jemand bestellt hat, bringt er ihn zuerst hin. Nur im Bild: Die Blechköche spielen nach hinweis.js */
export const brennerTipp = (z, s, t, touch) => (!brennt(s, z.t) || ahnungslos(s, z.t, datenVon(z.ort).BRENNER) ? t : s.hand?.art === 'teller' && RAUS.includes(t?.a) ? { ...t, text: touch ? 'Renn am Gast vorbei!' : `${t.text}: E halten und vorbeirennen` } : { ziel: STATIONEN.spuele ? 'spuele' : 'becken', a: 'zisch', text: 'Wasser! Ab in die Spüle!' });

// ---------- Russ ----------
/** Derselbe Werkstoff, nur geschwärzt: Es ist dasselbe Programm mit einer anderen Farbe, darum stockt nichts */
const KOHLE = new Map(), geschwaerzt = (m, farbe) => { const k = m.uuid + farbe; if (!KOHLE.has(k)) { const n = m.clone(); n.color.multiply(new Color(farbe)); KOHLE.set(k, n); } return KOHLE.get(k); };
const schwaerze = (teil, farbe) => teil.traverse((m) => { if (!m.isMesh) return; m.userData.sauber ||= m.material; m.material = farbe ? geschwaerzt(m.userData.sauber, farbe) : m.userData.sauber; });
/** Ein Klecks Russ: ein grosser Fleck und fünf Spritzer, flach wie Papier. Einmal gebaut (beim Einzug, hinter dem Vorhang), danach wird er nur noch aufgelegt: Mitten in der Schicht darf es nichts kosten */
let klecks = null; const einKlecks = () => (klecks ||= bauen((k) => { k.mit(stoff(0x35302d)); [[0, 0, 1], [0.95, 0.25, 0.5], [-0.7, 0.62, 0.42], [-0.35, -0.85, 0.46], [1.45, -0.3, 0.2], [-1.3, 0.1, 0.17]].forEach(([u, v, g], i) => k.bei(u, v * 0.8, -0.1 * (u * u + v * v), () => { k.mass(g, g * 0.78, 0.2 + g * 0.05); k.kugel(1, i ? 1 : 2, 0.07, i * 7 + 3); })); }));
/** Wohin damit: Stirn, Backen, Kinn und Nasenspitze: [rechts, hoch, gross]. Ein Strahl von vorn findet, wo die Haut dort ist. Je Koch einmal gerechnet, gleich beim ersten Bild der Schicht */
const FLECKEN = [[-0.155, 0.2, 0.05], [0.17, 0.185, 0.056], [0.005, 0.205, 0.034], [0.085, 0.325, 0.046], [-0.105, 0.318, 0.036], [0.1, 0.075, 0.04], [-0.12, 0.09, 0.03], [-0.215, 0.27, 0.036]], RUSS = new Map(), sucher = new Raycaster(), M4 = new Matrix4();
function russ(f) {
  if (RUSS.has(f.farbe)) return RUSS.get(f.farbe).clone(); const K = einKlecks(), l = []; f.updateMatrixWorld(true); FLECKEN.forEach(([x, y, r], i) => { f.kopf.localToWorld(a.set(x, y, 1)); f.kopf.localToWorld(b.set(x, y, 0)); sucher.set(a, b.sub(a).normalize()); const da = sucher.intersectObject(f.kopf.children[0], true)[0], n = da?.face.normal; if (n) l.push(K.geometry.clone().applyMatrix4(M4.compose(f.kopf.worldToLocal(da.point.clone()), q.setFromEuler(eu.set(-Math.asin(eng(n.y, -1)), Math.atan2(n.x, n.z), i * 1.7, 'YXZ')), c.setScalar(r)))); });
  const g = new BufferGeometry(); for (const k in K.geometry.attributes) { const A = K.geometry.attributes[k], z = new Float32Array(A.array.length * l.length); l.forEach((x, i) => z.set(x.attributes[k].array, i * A.array.length)); g.setAttribute(k, new BufferAttribute(z, A.itemSize)); } g.userData.geteilt = true; const o = K.clone(); o.geometry = g; RUSS.set(f.farbe, o); return o.clone();
}
let augenweiss = null; const weiss = () => { if (!augenweiss) { augenweiss = bauen((k) => { k.mit(stoff(0xfffdf6)); for (const s of [-1, 1]) k.bei(s * 0.092, 0.001, 0.212, () => { k.mass(0.05, 0.062, 0.026); k.kugel(1, 2, 0); }); }, false); augenweiss.geometry.userData.geteilt = true; } return augenweiss.clone(); };
/** Danach: Die Mütze ist verkohlt und in sich zusammengesunken, die Augenbrauen sind weg, im Gesicht ist Russ. stufe: 0 sauber, 1 die Mütze wird braun, 2 durchgebrannt. starrt: Solange es noch raucht, reisst er die Augen auf */
export function verrussen(f, stufe, starrt) {
  if (f.starrt !== !!starrt) { f.starrt = !!starrt; if (starrt && !f.weiss) f.augen.add((f.weiss = weiss())); if (f.weiss) f.weiss.visible = f.starrt; } if ((f.russ || 0) === stufe) return;
  f.russ = stufe; const zu = stufe === 2; schwaerze(f.hut, stufe ? (zu ? 0x38312d : 0xa88460) : 0); f.hut.scale.set(zu ? 1.05 : 1, zu ? 0.66 : 1, zu ? 1.05 : 1); for (const x of f.brauen) x.visible = !zu; if (zu && !f.flecken) f.kopf.add((f.flecken = russ(f))); if (f.flecken) f.flecken.visible = zu;
}

export class Brennerbild {
  constructor(welt) { Object.assign(this, { welt, t: 0, heiss: 0, hust: 0, reicht: 0, lauf: 0, prall: 0, feuer: new Map(), klatscht: new Map(), sprung: null, halter: null, rand: null, randU: 0, rennt: false, rudert: false, hatte: false, ort: [0, 0, 0] }); }
  leeren() { this.feuer.clear(); this.klatscht.clear(); this.sprung = this.halter = this.ring = null; this.aus(); }
  /** Zurück im Titel oder an einem Ort ohne ihn: nichts davon bleibt hängen */
  aus() { this.rennt = this.rudert = false; this.laut = 0; this.selbst(false); this.randAn(0); const t = this.welt.draht?.ton; t?.brenner(0, 0); t?.brand(0); }
  /** Nach jedem Umzug: Er hängt links am goldenen Wagen in zwei Ringen, das Etikett nach vorn, die Düse über dem Tablett */
  einrichten() {
    const w = this.welt; if (!this.F) { this.F = new Flammen(110); w.szene.add(this.F); this.H = new Flammen(30); w.handSzene.add(this.H); if (w.eckbild) { this.E = new Flammen(40); this.E.visible = false; this.E.imEck = true; w.szene.add(this.E); } }
    if (!regeln(PLAN.id).laden.includes('brenner')) return; einKlecks(); weiss(); if (!w.luxus.wagen) return; const h = (this.halter = new Group()), o = ding('luxus/brenner'); o.scale.setScalar(MASS); h.add(o); h.position.set(-0.45 * (STATIONEN.luxus.breit || 1) - 0.058, 0.71, 0.05); h.visible = false; w.luxus.wagen.add(h);
    const ring = bauen((k) => { k.mit(stoff(0xe3ac35, { art: 'metall' })); for (const y of [0.03, 0.12]) k.rohr(Array.from({ length: 15 }, (_, i) => [Math.cos((i / 14) * 6.2832) * 0.051, y, Math.sin((i / 14) * 6.2832) * 0.051]), 0.006, 5); for (const y of [0.05, 0.1]) k.rohr([[0.05, y, 0], [0.075, y, 0]], 0.008, 5); }); ring.position.copy(h.position); ring.visible = false; w.luxus.wagen.add(ring); this.ring = ring;
  }

  // ---------- Jedes Bild ----------
  schritt(dt, z, stand, ich) {
    const { F, H, E: Eck } = this; if (!F) return; if (this.halter) this.halter.visible = this.ring.visible = !!z?.geraete?.brenner; F.leeren(); H.leeren(); Eck?.leeren(); this.t += dt; if (z && ich && !this.welt.titel && hatBrenner(z)) this.bild(dt, z, stand, ich); else if (this.rennt || this.randU || this.laut) this.aus(); F.fertig(); H.fertig(); if (Eck) { Eck.fertig(); Eck.visible = false; }      // Das zeigt nur eckbild.js, während es sein kleines Bild zeichnet
  }
  bild(dt, z, stand, ich) {
    const w = this.welt, t = w.feil.t, B = datenVon(z.ort).BRENNER, Z = z.flamme, F = this.F, s = z.sp[ich.id], ton = w.draht.ton; this.hust = Math.max(0, this.hust - dt);
    const ziel = Z ? eng((Z.heiss + t - Z.seit) / 8) : 0; this.heiss += (ziel - this.heiss) * Math.min(1, dt * (Z ? 7 : 3)); const faucht = this.hust > 0 ? Math.abs(Math.sin(this.t * 47)) : 0, heiss = eng(this.heiss + faucht * 0.55);
    // Wo es brennt: Der Teller unter der Flamme und jeder Teller, den ein brennender Koch trägt. Danach züngelt es noch zwei Sekunden
    if (Z) this.brennend(this.tellerBild(z, Z.z), heiss); let brand = 0;
    for (const [id, f] of w.figuren) { const x = z.sp[id]; if (!RUSS.has(f.farbe)) russ(f); if (x?.da) brand = Math.max(brand, this.koch(dt, z, t, B, id, x, f, id === ich.id, ich)); if (x?.da && id !== ich.id) this.ecke(id, x, f, t, B); }
    for (const [o, x] of this.feuer) { const rest = x.bis - this.t; if (rest <= 0) { this.feuer.delete(o); continue; } x.an = Math.min(1, x.an + dt * 3.5); const T = o.haufen ? o : o.children.find((y) => y.haufen); if (T && zuSehen(o, w.szene)) this.tanz(F, T, x.an * Math.min(1, rest / 0.9), x.heiss, 1); }
    // Der Strahl aus der Düse, bei jedem, der ihn in der Hand hat. Brennt er gerade nicht, steht nur ein blaues Flämmchen davor
    let laut = 0; for (const id in z.sp) { const x = z.sp[id]; if (!x.da || x.hand?.art !== 'brenner') continue; const an = Z?.wer === id, f = w.figuren.get(id), eigen = id === ich.id && w.ichSicht && !w.fremdSicht; if (an && f) laut = Math.max(laut, x.raum === w.raum ? (id === ich.id ? 1 : 0.9 / (1 + 0.35 * Math.hypot(x.x - ich.x, x.z - ich.z))) : 0); if (eigen) this.eigener(z, an, heiss, faucht); else if (f?.visible) { f.updateMatrixWorld(true); this.strahl(F, f.hand.children[0]?.children[0], an ? this.tellerBild(z, Z.z) : null, heiss, faucht); } }
    this.reicht += ((Z?.wer === ich.id ? 1 : 0) - this.reicht) * Math.min(1, dt * 9); for (const o of w.flugbilder.values()) if (o.g.userData.art === 'brenner' && o.g.visible) { o.g.updateMatrixWorld(true); this.strahl(F, o.g.children[0]?.children[0], null, 0.8, 0, 3); } else if (o.g.userData.art === 'hummer' && o.g.visible && this.t < this.krebsBis && dt > 0) for (let i = w.teilchen.rate('flk', 40, dt); i > 0; i--) { const p = o.g.position; w.teilchen.matt.dazu({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - 0.5) * 0.2, vy: 0.2 + Math.random() * 0.3, vz: (Math.random() - 0.5) * 0.2, r: 0.02 + Math.random() * 0.025, waechst: 1.8, zeit: 0.7 + Math.random() * 0.6, f: FARBE.SCHWARZ, f2: FARBE.GRAU }); }      // auch im Flug brennt er. Und dem Hummer raucht der Schwanz
    this.selbst(Z?.wer === ich.id); if (this.sprung) this.springen(dt); this.publikum(z); ton.brenner(laut * (faucht ? 0.4 + 0.9 * faucht : 1), heiss); ton.brand(brand); this.laut = laut || brand;
    const hat = s?.hand?.art === 'brenner'; if (hat && !this.hatte) this.erklaeren(); this.hatte = hat;
  }
  /** Das Tellerbild an dieser Station: der Teller, um den gerade gefeilscht wird, sonst der am Pass (von der Seite, auf der man steht) */
  tellerBild(z, id) {
    const w = this.welt, st = STATIONEN[id], g = feilGast(z, id); if (!st) return null; if (g) return !(g.schiene && !g.sitzt) ? w.tische[g.tisch] : PLAN.SCHIENE.tabletts ? w.tabletts.get(g.id)?.t : w.feil.l.get(g.id)?.teller;
    const P = w.gef[st.pass || id]; return P?.teller ? (w.raum === 'k' ? P.teller : P.spiegel) : null;
  }
  brennend(o, heiss) { if (!o) return; const x = this.feuer.get(o); if (x) { x.bis = this.t + 2; x.heiss = heiss; } else this.feuer.set(o, { an: 0, heiss, bis: this.t + 2 }); }
  /** Kleine Flammen tanzen auf dem Essen. mass: auf der kleinen Bühne der Hände ist alles kleiner */
  tanz(F, T, an, heiss, mass) {
    const L = [...T.haufen.netze.values()], n = L.length; if (!n || an < 0.02) return; const t = this.t; T.updateWorldMatrix(true, true);
    for (let i = 0; i < 7; i++) { const m = L[(i * 5) % n], w = i * 2.4, k = (0.66 + 0.34 * Math.sin(t * 3.3 + i * 1.9)) * an * mass, gross = i ? 1 : 1.45; a.copy(m.position); if (i >= n) { a.x += Math.cos(w) * 0.055; a.z += Math.sin(w) * 0.055; } T.haufen.localToWorld(a); F.zunge(a.x, a.y - 0.01, a.z, (0.08 + heiss * 0.2) * k * gross, (0.03 + heiss * 0.044) * (0.6 + 0.4 * k) * gross, heiss, Math.sin(t * 2.1 + i) * 0.03 * mass, 0, i * 0.31 + 0.13); }
    T.getWorldPosition(b); F.hof(b.x, b.y + 0.07 * mass, b.z, (0.2 + 0.26 * heiss) * mass, heiss, 0.5 * an);
  }
  /** Der Strahl aus der Düse dieses Brenners (o: das Modell) bis auf den Teller T */
  strahl(F, o, T, heiss, faucht, gross = 1) {
    if (!o) return; o.localToWorld(a.copy(DUESE)); if (T) { T.getWorldPosition(b); b.y += 0.035; } else { o.localToWorld(b.copy(ZIELT).multiplyScalar(0.034 * gross).add(DUESE)); F.strahl(a.x, a.y, a.z, b.x, b.y, b.z, 0.013 * gross, gross > 1 ? heiss : 0); return; }
    b.lerp(a, -0.12 * heiss); F.strahl(a.x, a.y, a.z, b.x, b.y, b.z, (0.05 + 0.1 * heiss) * (1 - 0.45 * faucht), heiss); F.hof(a.x, a.y, a.z, 0.12, heiss * 0.5, 0.5);
  }
  /** Ich-Sicht, der eigene Brenner: Er steht auf der kleinen Bühne der Hände, der Teller im Raum. Der Strahl geht dorthin, wo man den Teller auf dem Bildschirm sieht */
  eigener(z, an, heiss, faucht) {
    const w = this.welt, g = w.handHalter.children[0], H = this.H, r = this.reicht; if (!w.handAn || g?.userData.art !== 'brenner') return; const O = this.ort, wild = r * (0.002 + heiss * 0.006 + faucht * 0.012);
    O[0] = 0.215 - r * 0.02 + Math.sin(this.t * 53) * wild; O[1] = -0.235 + r * 0.05 + Math.sin(this.t * 61) * wild; O[2] = -0.56 - r * 0.05; g.userData.ort = O; w.handHalter.updateMatrixWorld(true); const o = g.children[0]; o.localToWorld(a.copy(DUESE)); const T = an ? this.tellerBild(z, z.flamme.z) : null; if (!T) { this.strahl(H, o, null, 0, 0); return; }
    T.getWorldPosition(b); b.y += 0.04; if (!this.insHandbild(b, 0.95)) { this.strahl(H, o, null, 0, 0); return; } H.strahl(a.x, a.y, a.z, b.x, b.y, b.z, (0.032 + 0.075 * heiss) * (1 - 0.45 * faucht), heiss); H.hof(a.x, a.y, a.z, 0.07, heiss * 0.4, 0.55);
  }
  /** Dieser Gast hat eben erst etwas dazu gesagt: Dann steht der Knopf eine Weile nicht da */
  schonWarm(id) { return this.warm?.get(id) > this.t; }
  /** Worauf zeigt er, solange man drückt? Auf den Teller von eben, solange man ihn noch vor sich hat, sonst auf den, der jetzt vor einem steht: So streicht man mit der Flamme vom einen zum nächsten. null: Man schaut weg, da brennt nichts */
  worauf(id, z, ziel) {
    const w = this.welt, i = w.draht.ich, T = this.tellerBild(z, id), neu = ziel?.aktionen.some((x) => x.a === 'flammen') ? ziel.id : null, anderer = neu && neu !== id;
    if (T) { T.getWorldPosition(a); const dx = a.x - i.x, dz = a.z - i.z, l = Math.hypot(dx, dz) || 1; if (w.ichSicht ? (dx * Math.sin(i.blick) + dz * Math.cos(i.blick)) / l > (anderer ? 0.8 : 0.55) : l < (anderer ? 1 : 1.7)) return id; } return neu;
  }
  /** Derselbe Punkt auf dem Bildschirm, aber auf der kleinen Bühne der Hände, so viele Meter vor den Augen */
  insHandbild(p, tief) { const k = this.welt.kamera; k.updateMatrixWorld(); p.applyMatrix4(k.matrixWorldInverse); if (p.z > -0.05) return false; const m = (tief / -p.z) * Math.tan((26 * Math.PI) / 180) / Math.tan((k.fov * Math.PI) / 360); p.set(p.x * m, p.y * m, -tief); return true; }

  // ---------- Wer brennt ----------
  /** Ein Koch: brennt er, raucht er, ist er noch russig? Liefert, wie laut man es hört */
  koch(dt, z, t, B, id, s, f, selbst, ich) {
    const w = this.welt, T = w.teilchen, da = brennt(s, t), ahnt = !da || ahnungslos(s, t, B), seit = t - s.brennt + B.brennt, K = (f.fl ||= { an: 0, v: 0, ruf: 0, n: 0, teller: 0 }), eigen = selbst && w.ichSicht && !w.fremdSicht;
    // Zuerst ein Flämmchen, von dem er nichts weiss. Merkt er es, schlägt es hoch
    const ziel = !da ? 0 : ahnt ? 0.3 + 0.2 * eng(seit / B.merkt) : 1; K.v += ((ziel - K.an) * 130 - K.v * 11) * dt; K.an = Math.max(0, K.an + K.v * dt); if (!da && K.an < 0.03) K.an = K.v = 0;
    const russig = s.fleck?.art === 'russ' && s.fleck.bis > t; verrussen(f, russig && !da ? 2 : da && seit > 2 ? 1 : 0, !da && s.raucht > t); if (da && !ahnt) f.panikBis = Math.max(f.panikBis || 0, w.zeit + 0.12);
    if (selbst) { const los = da && !ahnt && !ich.fremd; if (los && !this.rennt) { this.lauf = ich.w; this.vorher = null; this.tempo = B.tempo; } this.rennt = los; this.rudert = los && !s.hand; if (los) { w.wackel = Math.max(w.wackel, 0.36); this.prallen(dt, ich); } this.randAn(eigen ? (da ? (ahnt ? 0.16 : 0.85) : 0) : 0); if (eigen && K.an > 0.05) this.vorAugen(K.an, ich); }
    const hier = s.raum === w.raum; if (f.visible && !f.imHand && (K.an > 0 || s.raucht > t)) {
      f.updateMatrixWorld(true); f.hut.getWorldPosition(a); const x = a.x, y = a.y, zz = a.z, fern = w.kamera.position.distanceTo(a), dicht = w.ichSicht ? eng((fern - 0.3) / 1.3, 0.3) : 1, vx = f.vel[0] * -0.075, vz = f.vel[2] * -0.075; if (K.an > 0) this.muetze(x, y, zz, K.an, vx, vz, f.position, w.ichSicht ? eng((fern - 0.45) / 0.5, 0.12) : 1);      // steht er einem vor der Nase, sieht man durch die Flammen hindurch
      if (dt > 0) { const n = da && !ahnt ? 15 : da ? 4 : 11; for (let i = T.rate('fl' + id, n, dt); i > 0; i--) T.matt.dazu({ x: x + vx * 0.6 + (Math.random() - 0.5) * 0.16, y: y + (da ? 0.75 * K.an : 0.2), z: zz + vz * 0.6 + (Math.random() - 0.5) * 0.16, vx: vx * 1.2, vy: 0.55 + Math.random() * 0.5, vz: vz * 1.2, r: (da ? 0.055 : 0.032) * (0.7 + Math.random() * 0.7) * dicht, waechst: 1.6, zeit: 0.9 + Math.random() * 0.9, f: FARBE.SCHWARZ, f2: FARBE.GRAU }); if (da && T.rate('fg' + id, 16 * K.an, dt)) T.hell.dazu({ x: x + (Math.random() - 0.5) * 0.4, y: y + 0.3, z: zz + (Math.random() - 0.5) * 0.4, vx: vx * 2 + (Math.random() - 0.5) * 0.8, vy: 0.8 + Math.random() * 1.2, vz: vz * 2 + (Math.random() - 0.5) * 0.8, g: -0.6, r: 0.008 + Math.random() * 0.012, zeit: 0.4 + Math.random() * 0.6, f: FARBE.GELB, f2: FARBE.ROT }); }      // Rauchfahne und Funken
    }
    // Nur im kleinen Bild unter der Uhr zu sehen: Dafür hat das Feuer sein eigenes Netz, sonst stünde es auch hier im Raum in der Luft
    if (f.imEck && this.E && K.an > 0) { f.updateMatrixWorld(true); f.hut.getWorldPosition(a); this.muetze(a.x, a.y, a.z, K.an, f.vel[0] * -0.075, f.vel[2] * -0.075, f.position, 1, this.E); const T = s.hand?.flamme > 0 && f.hand.children[0]?.children[0]; if (T?.haufen) this.tanz(this.E, T, Math.min(1, K.an), eng(0.35 + s.hand.flamme / 8), 1); }
    // Was er trägt, brennt mit. Alle paar Augenblicke sieht man es dem Essen auch an, ohne dass der Teller jedes Mal neu gebaut wird
    const h = s.hand?.art === 'teller' && !s.hand.dreckig ? s.hand : null, o = !h ? null : eigen ? w.handHalter.children[0] : f.hand.children[0]; if (o && da) { const T = o.children[0]; if (eigen && w.handAn && T?.haufen) { w.handHalter.updateMatrixWorld(true); this.tanz(this.H, T, Math.min(1, K.an), eng(0.35 + h.flamme / 8), 0.6); } else if (f.visible) this.brennend(o, eng(0.35 + h.flamme / 8)); } if (o) { const stufe = Math.round((h.flamme || 0) * 1.3); if (o.userData.stufe !== stufe) { if (o.userData.stufe !== undefined) o.userData.zeige?.(h); o.userData.stufe = stufe; } }
    if (!da || ahnt) { K.ruf = 0; if (!da) K.n = 0; return da && hier ? 0.25 : 0; }
    if ((K.ruf -= dt) <= 0) { K.ruf = 1.35; const text = K.n ? wahl(B.schreit, quer(id) + K.n) : B.schreit[0], D = w.draht; if (eigen) { if (K.n % 2 === 0) D.ui.ruf(text, 'fl-schrei'); } else D.ui.blase('s:' + id, text, 1.15); D.ton.rede('koch' + s.farbe, K.n % 2 ? 'uaaa aaa ooo aaa!' : 'aaaa uaaa aaa!', hier ? 'nah' : s.raum, selbst ? 0.45 : 0.6); K.n++; }
    return !hier ? 0 : selbst ? 1 : 1 / (1 + 0.3 * Math.hypot(s.x - ich.x, s.z - ich.z));
  }
  /** Die brennende Mütze: eine grosse Flamme, ringsum kleine, und alles weht nach hinten weg. an: so gross (über 1: Sie schlägt gerade hoch) */
  muetze(x, y, z, an, wx, wz, fuss, deckt = 1, F = this.F) {
    const r = 0.24 * (0.35 + 0.65 * Math.min(1, an)), k = Math.min(1, Math.max(0, an - 0.25) * 2.2), tief = 0.13 + 0.14 * (1 - k); F.hof(x, y + 0.35, z, 1.05 * an, 1, 0.5 * deckt); F.boden(fuss.x, 0.025, fuss.z, 1.5 * an, 1, 0.5); F.zunge(x, y + tief, z, 0.98 * an, 0.44 * an, 1, wx * 1.5, wz * 1.5, 0.77, deckt);
    if (k > 0.05) for (let i = 0; i < 7; i++) { const w = i * 0.898 + 0.4, cx = Math.cos(w), cz = Math.sin(w); F.zunge(x + cx * r, y + 0.03 + (i % 2) * 0.05, z + cz * r, (0.44 + (i % 3) * 0.1) * an * k, 0.2 * an, 1, cx * 0.08 + wx, cz * 0.08 + wz, i * 0.37 + 0.2, deckt); }
  }
  /** Man selbst brennt, in der Ich-Sicht: Von oben züngelt es ins Bild, am Rand mehr als in der Mitte, und der Boden rundherum leuchtet */
  vorAugen(an, ich) {
    const H = this.H, tief = 0.5, h = Math.tan((26 * Math.PI) / 180) * tief, b_ = h * this.welt.seite, n = this.welt.seite > 1.2 ? 17 : 9; this.F.boden(ich.x, 0.025, ich.z, 1.7 * an, 1, 0.6);
    for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1, x = u * b_ * 1.02, lang = h * (0.17 + (i % 2) * 0.13 + (0.16 + 0.42 * Math.abs(u) ** 3) * (0.7 + 0.3 * Math.sin(this.t * 5.3 + i * 2.1))) * an; H.zunge(x, h * 1.07, -tief, -lang - h * 0.06, h * (0.2 + 0.06 * (i % 3)), 1, Math.sin(this.t * 4.1 + i) * h * 0.05, 0, i * 0.23 + 0.11, 0.95); }
  }
  /** Solange man selbst flambiert, verschwinden Knopf und Hinweis: Man drückt ja schon, und dahinter ist das Gesicht des Gasts */
  selbst(an) { if (an === !!this.flammt) return; this.flammt = an; document.body.classList.toggle('fl-flammt', an); }
  randAn(u) { if (u === this.randU) return; this.randU = u; if (!this.rand) { this.rand = E('div'); this.rand.id = 'fl-rand'; document.getElementById('schaum')?.after(this.rand); } this.rand.style.opacity = u; this.rand.classList.toggle('fl-an', u > 0); }
  /** Wer brennt, kann nicht stehen bleiben, nur lenken. Ich-Sicht: immer dorthin, wohin man schaut. Von oben: wohin man zuletzt wollte */
  lenken(x, z) { const zick = Math.sin(this.t * 8.5) * 0.28; if (this.welt.ichSicht) return [x * 0.6 + zick, -1]; if (Math.hypot(x, z) > 0.25) this.lauf = Math.atan2(x, z); return [Math.sin(this.lauf + zick), Math.cos(this.lauf + zick)]; }
  /** Wer brennt, ist am Tisch vorbei, bevor er drücken kann. Darum gilt E auch, wenn man es schon einen Augenblick vorher drückt oder festhält, und am Handy geht es von selbst. Liefert, was jetzt zu drücken ist, aber nur bei einem, der genau das bestellt hat: Am falschen Tisch muss man schon selbst drücken */
  imVorbei(z, s, eingabe, ziel, touch) {
    if (!this.rennt) { this.will = 0; return null; } if (eingabe.tasten.has('KeyE') || eingabe.knopf === 0 || touch) this.will = this.t + 0.4; const a = ziel?.aktionen[0]; if (!RAUS.includes(a?.a) || this.t > this.will || this.t < (this.gereicht || 0)) return null; this.gereicht = this.t + 0.25;
    const g = Object.values(z.gaeste).find((x) => x.zustand === 'wartet' && (x.tisch === ziel.id || x.platz === ziel.id)), t = g && hinweis({ ...z, gaeste: { [g.id]: g } }, s); return t?.ziel === ziel.id && t.a === a.a ? a : null;
  }
  /** Kommt er nicht vom Fleck, ist da eine Wand oder ein Tisch: Er prallt ab. Von oben gesehen dreht er dabei um */
  prallen(dt, ich) {
    const v = this.vorher, w = this.welt; this.prall = Math.max(0, this.prall - dt); if (this.raumWar !== ich.raum) { this.raumWar = ich.raum; this.prall = Math.max(this.prall, 0.6); this.steckt = 0; }      // eben erst durch die Schwingtür: nicht gleich rückwärts wieder hinaus
    const T = RAUM[ich.raum], seit = nebenTuer(ich.raum, ich), rand = Math.abs(seit) - T.tuerBreite * 0.5; if (hinterTuer(ich.raum, ich) < 0.75 && rand > -0.2 && rand < 0.45) { ich[T.quer ? 'z' : 'x'] -= Math.sign(seit) * dt * 2.6; this.steckt = 0; }      // am Türrahmen bleibt niemand hängen: Er rutscht daran entlang hinein
    if (v && dt > 0.002) { const weg = Math.hypot(ich.x - v[0], ich.z - v[1]) / dt; this.steckt = weg < 1.5 ? (this.steckt || 0) + dt : 0; if (this.steckt > 0.12 && !this.prall && Math.hypot(ich.vx, ich.vz) > 1.5) { this.prall = 0.5; this.steckt = 0; ich.tuer = performance.now() / 1000; const u = Math.atan2(ich.vx, ich.vz); ich.vx = Math.sin(u) * -4.2; ich.vz = Math.cos(u) * -4.2; if (!w.ichSicht) this.lauf = u + Math.PI + (Math.random() - 0.5) * 1.8; w.draht.ton.klang('bonk', 0.45); w.wackel = Math.max(w.wackel, 0.6); if (!w.ichSicht) w.teilchen.sterne(ich.x + Math.sin(u) * 0.3, 1.2, ich.z + Math.cos(u) * 0.3, 4); } } this.vorher = [ich.x, ich.z];
  }
  /** Der Augenblick, in dem sie überspringt: eine Feuerzunge vom Teller zur Mütze */
  springen(dt) {
    const S = this.sprung, w = this.welt, f = w.figuren.get(S.wen), eigen = S.wen === w.draht.ich.id && w.ichSicht, u = (S.t += dt) / 0.34; if (u >= 1 || !(f?.visible || eigen)) { this.sprung = null; return; } if (eigen) { const k = w.kamera.position; b.set(k.x, k.y + 0.45, k.z); } else { f.hut.getWorldPosition(b); b.y += 0.25; }
    const vorn = Math.min(1, u * 2.1), hinten = Math.max(0, u * 1.7 - 0.7); a.copy(S.von).lerp(b, hinten); c.copy(S.von).lerp(b, vorn); a.y += Math.sin(hinten * Math.PI) * 0.22; c.y += Math.sin(vorn * Math.PI) * 0.22; this.F.strahl(a.x, a.y, a.z, c.x, c.y, c.z, 0.2, 1); this.F.hof(c.x, c.y, c.z, 0.5, 1, 0.7);
  }

  // ---------- Das Publikum ----------
  /** Sie klatschen: die Hände vor der Brust auseinander und zusammen, jeder in seinem Takt. Wer gerade nach seinem Teller greift, hat keine frei */
  publikum(z) {
    const w = this.welt; for (const [id, bis] of this.klatscht) {
      const f = w.gaeste.get(id), g = z.gaeste[id], an = f && g && w.zeit < bis && !g.feil && !(g.liegt > 0) && !g.traeger && !g.fliegt && g.zustand !== 'geht'; if (!an) { this.klatscht.delete(id); if (f) for (const x of f.arme) { x.scale.y = 1; eu.setFromQuaternion(x.quaternion); x.rotation.set(eu.x, 0, 0); } continue; }
      if (!f.visible) continue; const u = Math.abs(Math.sin(this.t * 10.5 + quer(id))) ** 0.7, offen = 0.035 + u * 0.15; f.lang ||= (() => { const o = f.arme[0].children[0].geometry; if (!o.boundingBox) o.computeBoundingBox(); return -o.boundingBox.min.y * 0.86; })();
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, arm = f.arme[i]; c.set(s * offen, 0.43, 0.37).sub(arm.position); const d = c.length(); arm.quaternion.setFromUnitVectors(UNTEN, c.multiplyScalar(1 / d)); arm.scale.y = Math.max(1, d / f.lang); }
    }
  }
  /** Was sie werfen, fliegt in die Kasse */
  batzen(l, n) {
    const w = this.welt, k = (w.feil.kasten ||= document.getElementById('feil')), ziel = document.getElementById('kasse')?.getBoundingClientRect(), wo = l.map((id) => w.gaeste.get(id)).filter((f) => f?.visible).map((f) => { f.kopf.getWorldPosition(a); return w.schirm(a.x, a.y + 0.1, a.z); }).filter(Boolean); if (!k || !wo.length) return;
    const p = wo[0], e = E('div', 'feil-ort'), s = E('div', 'fl-batzen', `+${n}`); e.style.transform = `translate(${eng(p.x, 60, w.b - 60).toFixed(0)}px, ${eng(p.y, 90, w.h - 90).toFixed(0)}px)`; e.append(s); k.append(e); setTimeout(() => e.remove(), 1500); if (!ziel?.width) return; const zx = ziel.left + ziel.width / 2, zy = ziel.top + ziel.height / 2;
    for (let i = 0; i < Math.min(12, Math.max(wo.length * 2, n / 2)); i++) { const { x, y } = wo[i % wo.length], m = E('i', 'feil-muenze'), dx = (Math.random() - 0.5) * 120; k.append(m); m.animate([{ transform: `translate(${x}px, ${y}px) scale(0)`, offset: 0 }, { transform: `translate(${x + dx}px, ${y - 90 - Math.random() * 60}px) scale(1.2)`, offset: 0.35, easing: 'ease-in' }, { transform: `translate(${zx}px, ${zy}px) scale(.55)`, offset: 1 }], { duration: 760 + i * 50, delay: i * 60, fill: 'both' }).onfinish = () => m.remove(); }
  }
  /** Solange er brennt, steht am Teller, den er trägt, was das Feuer schon ausmacht. Und flambiert jemand am Pass, wo noch kein Preis steht, wächst dasselbe Schild gross über der Flamme */
  schilder(l, z) {
    this.ansage(z); this.wo(l, z); const w = this.welt; if (!hatBrenner(z)) return;
    const an = z.flamme && !feilGast(z, z.flamme.z) && (STATIONEN[z.flamme.z]?.pass || z.flamme.z), M = an && l.find((x) => x.id === 'mal' + an), Q = STATIONEN[an], P = M && w.schirm(Q.x, Q.h + 0.44, Q.z); if (P && P.x > -60 && P.x < w.b + 60) Object.assign(M, { klasse: 'feil-mal fl-mal fl-gross', p: this.frei(P, an) }); else this.neben = null;      // Wer anderswohin schaut, dem klebt es nicht am Bildrand
    for (const [id, f] of w.figuren) { const s = z.sp[id], t = s?.hand; if (t?.art !== 'teller' || !(t.flamme > 0.3) || !brennt(s, z.t)) continue; let p = null; if (f.visible) { f.hand.getWorldPosition(a); p = w.schirm(a.x, a.y - 0.12, a.z); } else if (id === w.draht.ich.id && w.ichSicht) p = { x: w.b * 0.62, y: w.h * 0.66 }; l.push({ id: 'fl' + id, p, klasse: 'feil-mal fl-mal', text: `× ${flammMal(z, t).toFixed(1)}` }); }
  }
  /** Ein Reisecar biegt ein, und die Ansage läge mitten im Gesicht: Steht man gerade vor einem Gast, der feilscht, oder flambiert man, rückt sie neben ihn und bleibt dort */
  ansage(z) {
    const w = this.welt, e = (this.karte ||= document.getElementById('ansage')), an = !e.hidden && (this.rueckt || (w.ichSicht && (z.flamme?.wer === w.draht.ich.id || davor(z, w.feil.vor)))); if (an !== !!this.rueckt) e.classList.toggle('fl-neben', (this.rueckt = an));
  }
  /** Wohin das grosse Schild kommt (seine untere Mitte): über die Flamme, aber auf kein Gesicht und auf keinen Preiszettel. Es rückt nur so weit zur Seite wie nötig und bleibt dann dort, solange es geht */
  frei(P, an) {
    const w = this.welt, S = eng(Math.min(w.b, w.h) * 0.064, 30, 58), hb = 22 + S * 0.93, hh = 8 + S * 0.55, y = Math.max(120, P.y), re = w.draht.ui.touch && w.b > w.h ? w.b * 0.72 : w.b, dort = (o) => eng(P.x + o, hb + 8, re - hb - 8), k = [];      // am Handy quer sind rechts die Knöpfe
    for (const f of w.gaeste.values()) if (f.visible) { f.kopf.getWorldPosition(a); a.y += 0.17; const p = w.schirm(a.x, a.y, a.z), r = (w.h * 0.25 * (f.d?.gross ?? 1)) / (Math.tan((w.kamera.fov * Math.PI) / 360) * 2 * w.kamera.position.distanceTo(a)); if (p) k.push([p.x, p.y, 0, 0, r]); }
    for (const q of w.feil.l.values()) if (q.e && q.ort) k.push([q.ort.x + (q.breit * q.nah) / 2, q.ort.y, (q.breit * q.nah) / 2, (q.hoch * q.nah) / 2, 8]);
    const alt = this.neben?.an === an ? this.neben : null, teuer = (o) => Math.abs(o) + (alt && Math.abs(o - alt.o) > 24 ? 60 : 0) + k.reduce((n, [x, h, kb, kh, r]) => n + Math.max(0, r - Math.hypot(Math.max(0, Math.abs(x - dort(o)) - hb - kb), Math.max(0, Math.abs(h - y + hh) - hh - kh))), 0) * 9;
    let o = alt?.o ?? 0, t = teuer(o); for (let i = 0; i < w.b * 0.6; i += 16) for (const s of [i, -i]) { const u = teuer(s); if (u < t) { t = u; o = s; } } const x = dort(o); this.neben = { an, o, x: alt ? alt.x + (x - alt.x) * 0.25 : x }; return { x: this.neben.x, y };
  }
  /** Brennt er in einem anderen Raum oder hinter einem, sieht man ihn im kleinen Bild unter der Uhr (eckbild.js), bis er wieder etwas sagt: Gelacht wird nur über das, was alle sehen */
  ecke(id, s, f, t, B) {
    const w = this.welt; if (!w.eckbild?.koch) return; const da = brennt(s, t); if (!da && !(s.raucht > t + B.raucht - 1.9)) return; let l = '', r = ''; if (s.raum === w.raum && w.ichSicht) { a.copy(f.position).applyMatrix4(w.kamera.matrixWorldInverse); if (a.x > 0) r = ' ▶'; else l = '◀ '; }
    w.eckbild.koch(id, s.raum, l + (!da ? f.fl.sagt || `${s.name} raucht` : ahnungslos(s, t, B) ? `${s.name} merkt noch nichts` : `${s.name} brennt!`) + r);
  }
  /** Ich-Sicht: Brennt ein Kollege neben oder hinter einem, steht am Bildrand, wohin man schauen soll. Sonst verpasst man das Beste */
  wo(l, z) {
    const w = this.welt; if (!w.ichSicht) return; for (const [id, f] of w.figuren) { const s = z.sp[id]; if (id === w.draht.ich.id || !f.visible || !brennt(s, z.t) || w.eckbild?.an?.koch === id) continue; const p = w.schirm(f.position.x, 1.5, f.position.z); if (p && p.x > 20 && p.x < w.b - 20) continue; a.copy(f.position).applyMatrix4(w.kamera.matrixWorldInverse); const re = a.x > 0, quer = w.b > w.h; l.push({ id: 'flw' + id, p: w.draht.ui.touch ? { x: re ? w.b * (quer ? 0.71 : 0.72) : 90, y: w.h * (quer ? 0.22 : 0.66) } : { x: re ? w.b - 120 : 120, y: w.h * 0.42 }, klasse: 'fl-wo' + (re ? ' fl-re' : ''), text: `${s.name} brennt!` }); }
  }
  /** Wo «Flambieren» steht: in der Ich-Sicht am Teller, von oben unter den Füssen. Sonst läge der Knopf über dem Gesicht des Gasts oder über dem Preis. Am Handy steht es schon auf dem grossen Knopf */
  knopf(z, id) { const w = this.welt, i = w.draht.ich; if (w.draht.ui.touch && w.ichSicht) return { x: 0, y: 0, weg: true }; const T = w.ichSicht && this.tellerBild(z, id); if (T) T.getWorldPosition(a); const p = !w.ichSicht ? w.schirm(i.x, 0, i.z) : T && w.schirm(a.x, a.y + 0.05, a.z); return p && { x: eng(p.x, 165, w.b - 165), y: w.ichSicht ? eng(p.y, w.h * 0.5, w.h * 0.88) : Math.min(p.y + 44, w.h - 60) }; }
  /** Das erste Mal, danach nie wieder */
  erklaeren() { const { ui, ladenLassen, merken } = this.welt.draht; if (ladenLassen('brennerGelernt', 0)) return; merken('brennerGelernt', 1); ui.ansageText('Der Flambierbrenner', `Vor einem Teller ${ui.touch ? 'den grossen Knopf' : 'E'} gedrückt halten: Er wird immer teurer. Irgendwann brennt dann jemand.`, 7, null, true); }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const w = this.welt, D = w.draht, z = stand.z; if (!D || !z?.sp) return; const { ton, ui, ich } = D, T = w.teilchen, name = (id) => z.sp[id]?.name || 'Jemand', drueben = (r) => (r && r !== w.raum ? r : null), f = w.figuren.get(m.wen ?? m.wer), mich = m.wen === ich.id, raum = m.raum || z.sp[m.wer]?.raum, eigen = w.ichSicht && !w.fremdSicht;
    switch (m.e) {
      case 'flamme': ton.klang('zuendet', m.wer === ich.id ? 0.9 : 0.6, drueben(raum)); if (m.wer === ich.id && ui.touch) ui.erklaert(); break;      // Am Handy liegt die Erklärkarte sonst über dem Preis
      case 'flammeAus': if (!drueben(raum)) ton.klang('pff', 0.4); break;
      case 'hustet': this.hust = 0.45; ton.klang('hust', m.wer === ich.id ? 1 : 0.7, drueben(raum)); if (m.wer === ich.id) w.wackel = Math.max(w.wackel, 0.24); break;
      case 'krebsHeiss': this.krebsBis = this.t + 2.2; ton.klang('zisch', 0.6); ton.klang('kreisch', 0.5); ui.meldung('Dem Hummer wird es zu heiss. Er rennt heim.', 'warnung'); break;
      case 'brand': {
        const selbst = m.wen === m.wer, B = datenVon(z.ort).BRENNER; ui.erklaert(); ton.klang('wuff', mich || m.wer === ich.id ? 1 : 0.75, drueben(m.raum));
        if (m.wie === 'springt') { const o = this.duese(m.wer, a); if (o) this.sprung = { t: 0, wen: m.wen, von: a.clone() }; } else if (f?.visible) { f.hut.getWorldPosition(a); T.puff(a.x, a.y + 0.2, a.z, 7, FARBE.ORANGE, 0.9); }
        const text = selbst ? `${name(m.wen)} flambiert sich selbst.` : { springt: `Die Flamme springt über: ${name(m.wen)} brennt.`, streich: `${name(m.wer)} flambiert ${name(m.wen)}.`, wurf: `${name(m.wer)} trifft ${name(m.wen)} mit dem Brenner.`, weiter: `${name(m.wer)} gibt das Feuer weiter an ${name(m.wen)}.` }[m.wie];
        if (!mich) ui.meldung(text, m.wer === ich.id ? 'gut' : ''); else setTimeout(() => { if (brennt(stand.selbst, stand.z?.t)) ui.meldung(Object.values(z.sp).filter((x) => x.da).length > 1 ? 'Deine Mütze brennt! Wasser löscht sie, oder gib das Feuer weiter.' : 'Deine Mütze brennt! Wasser löscht sie.', 'schlecht'), (this.warnung = document.getElementById('meldungen')?.lastChild); }, B.merkt * 1000 + 250); break;      // Wer brennt, erfährt es als Letzter
      }
      case 'brandAus': {
        const st = STATIONEN[m.z], ort = st || (m.x !== undefined ? m : f?.position), nass = m.wie === 'spuele' || m.wie === 'pfuetze', r = drueben(m.raum); ton.klang(m.wie === 'zeit' ? 'pff' : m.wie === 'weiter' ? 'klatsch' : 'zisch', m.wie === 'weiter' ? 0.5 : 1, r); if (nass) ton.klang('platsch', 1, r);
        if (!r && ort) { const y = st ? st.h + 0.1 : 0.25; if (nass) T.spritzer(ort.x, y, ort.z, FARBE.WASSER, 42, 1.9); if (m.wie !== 'weiter') for (let i = 0; i < (nass ? 26 : 12); i++) { const u = Math.random() * 6.28, p = f?.position || ort; T.dampf.dazu({ x: p.x + Math.cos(u) * 0.14, y: 1.35 + Math.random() * 0.3, z: p.z + Math.sin(u) * 0.14, vx: Math.cos(u) * (0.2 + Math.random() * 0.7), vy: 0.5 + Math.random() * 1.1, vz: Math.sin(u) * (0.2 + Math.random() * 0.7), brems: 1.6, r: 0.06 + Math.random() * 0.09, waechst: 1.7, zeit: 0.8 + Math.random() * 1.1, f: FARBE.WEISS, f2: FARBE.HELL }); } }
        if (f) { f.panikBis = 0; f.staunBis = w.zeit + 1.1; if (f.fl) f.fl.sagt = m.text ? `${name(m.wen)}: «${m.text}»` : ''; } if (mich) { this.warnung?.remove(); this.warnung = null; if (nass || m.wie === 'zeit') ui.ruf(nass ? 'Zisch!' : 'Aus.'); if (nass) w.wackel = Math.max(w.wackel, 0.5); } if (m.text) setTimeout(() => { ui.blase('s:' + m.wen, m.text, 2.4); if (mich && eigen) ui.meldung(`Du: «${m.text}»`); ton.rede('koch' + (z.sp[m.wen]?.farbe ?? 0), m.text, r || 'nah', 0.5); }, 550); break;
      }
      case 'angewaermt': { const g = w.gaeste.get(m.g), o = this.duese(m.wer, a); (this.warm ||= new Map()).set(m.g, this.t + datenVon(z.ort).BRENNER.gastRuhe); ton.klang('zuendet', m.wer === ich.id ? 0.9 : 0.5, drueben(raum)); if (!g?.visible) break; g.staunBis = w.zeit + 1.3; g.hopsBis = w.zeit + 0.1; g.kopf.getWorldPosition(b); b.y += scheitel(g) * 0.8; if (o) for (let i = 0; i < 16; i++) { const u = Math.random(), s = (x) => x + (Math.random() - 0.5) * 0.09; T.matt.dazu({ x: s(o.x), y: s(o.y), z: s(o.z), vx: (b.x - o.x) * (2.6 + u), vy: (b.y - o.y) * (2.6 + u), vz: (b.z - o.z) * (2.6 + u), r: 0.03 + Math.random() * 0.035, waechst: 1.6, zeit: 0.34, f: i % 3 ? FARBE.ORANGE : FARBE.GELB, f2: FARBE.ROT }); } setTimeout(() => { if (!g.visible) return; ton.klang('pff', 0.5); for (let i = 0; i < 9; i++) T.matt.dazu({ x: b.x + (Math.random() - 0.5) * 0.16, y: b.y, z: b.z + (Math.random() - 0.5) * 0.16, vx: (Math.random() - 0.5) * 0.2, vy: 0.3 + Math.random() * 0.4, vz: (Math.random() - 0.5) * 0.2, r: 0.025 + Math.random() * 0.03, waechst: 1.9, zeit: 0.8 + Math.random() * 0.7, f: FARBE.GRAU, f2: FARBE.HELL }); }, 260); break; }
      case 'brandBringt': ton.klang('gut', 0.8); if (mich) ui.ruf('Flambiert serviert!'); { const g = w.gaeste.get(m.g); if (g?.visible) T.sterne(g.position.x, 1.5, g.position.z, 14); } break;
      case 'applaus': ton.klang('applaus', 0.9, drueben(m.raum), m.g.length); if (m.n) { ton.klang('geld', 0.7); this.batzen(m.g, m.n); } m.g.forEach((id, i) => { this.klatscht.set(id, w.zeit + 2.3 + (i % 3) * 0.4); const g = w.gaeste.get(id); if (g) { g.staunBis = 0; g.freutBis = w.zeit + 2.3; } }); break;
      // «Wer braucht schon Augenbrauen.» Er nicht mehr
      case 'sagt': { const g = w.gaeste.get(m.g), B = datenVon(z.ort).BRENNER; if (!g || m.text !== B.staunt.at(-1)) break; setTimeout(() => { for (const x of g.brauen) { if (g.visible && x.visible) { x.getWorldPosition(a); for (let i = 0; i < 4; i++) T.matt.dazu({ x: a.x, y: a.y, z: a.z, vx: (Math.random() - 0.5) * 0.3, vy: 0.3 + Math.random() * 0.3, vz: (Math.random() - 0.5) * 0.3, r: 0.012 + Math.random() * 0.014, waechst: 1.5, zeit: 0.7 + Math.random() * 0.5, f: FARBE.SCHWARZ, f2: FARBE.GRAU }); } x.visible = false; } ton.klang('pff', 0.7); }, 700); break; }
    }
  }
  /** Wo die Düse dieses Kochs im Raum ist. In der eigenen Hand (Ich-Sicht): kurz vor den Augen */
  duese(id, aus) {
    const w = this.welt, D = w.draht, f = w.figuren.get(id); if (id === D.ich.id && w.ichSicht) { const i = D.ich; return aus.set(i.x + Math.sin(i.w) * 0.75, 1.05, i.z + Math.cos(i.w) * 0.75); } const o = f?.visible && f.hand.children[0]; if (!o) return null; f.updateMatrixWorld(true); return (o.children[0] || o).localToWorld(aus.copy(DUESE));
  }
}
