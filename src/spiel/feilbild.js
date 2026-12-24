// Feilschen im Bild (die Regeln stehen in gemeinsam/feilschen.js): Der Gast streckt die Arme nach seinem Teller, bis die Finger daran ziehen; ein «Teurer!», und sie schnellen zurück.
// Dazu der Preiszettel über dem Teller, Schweiss und Zittern, die Stille, wenn es zu viel war, das Umfallen steif wie ein Brett, die Kegel dahinter und der Stempel «Verkauft!».
// Alles rechnet sich jeder Browser selbst aus g.feil und der Spielzeit: Vom Server kommt nur, was geschieht.
// Die Bühne (welt.js) ruft haltung vor und nach nach jedem Bild einer Figur, haupt.js ruft schilder; ereignis hängt an welt.ereignis.
import { Vector3, Quaternion, Euler, Group, Raycaster } from 'three';
import { stoff } from '../gemeinsam/bau.js';
import { franken } from '../gemeinsam/anzahlung.js';
import { PLAN, STATIONEN } from '../gemeinsam/grundriss.js';
import { schreck, griff, teurer, gesicht, sinkt, nochWert, droht } from '../gemeinsam/feilschen.js';
import { datenVon } from '../gemeinsam/orte/index.js';
import { GERICHTE } from '../gemeinsam/daten.js';
import { zusatz } from '../gemeinsam/luxus.js';
import { TellerBild, hatDressing } from './essen.js';
import { FARBE } from './teilchen.js';
import { ansetzen, danach, form, losgelassen, stuerzt, STURZ } from './sturz.js';
import { bauen } from './stoffe.js';

const E = (art, klasse = '', text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const v = new Vector3(), w = new Vector3(), UNTEN = new Vector3(0, -1, 0), q = new Quaternion(), eu = new Euler();
const weich = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Ein Preis, den man feiert: mindestens 60 Franken, und mindestens das Doppelte von dem, was auf der Karte steht */
const gross = (m) => (m.rechnung ? m.viel : m.n >= Math.max(60, 2 * GERICHTE[m.gericht].preis));
/** So lang ist sein Arm von der Schulter bis zur Hand (im Mass der Figur) */
export const armLang = (f) => (f.armLang ||= (() => { const g = f.arme[0].children[0].geometry; if (!g.boundingBox) g.computeBoundingBox(); return -g.boundingBox.min.y * 0.86; })());

/** An der Durchreiche und an der Theke ist der Sims höher als seine Schultern: Wer nach dem Teller greift, zieht sich daran hoch. So weit (in Metern) */
const simsHoch = (f) => { if (!f) return 0; f.schulter ||= f.arme[0].getWorldPosition(v).y - f.alles.position.y; return Math.max(0, (PLAN.SCHIENE?.durch?.y?.[0] ?? 0) + 0.17 - f.schulter); };

/** Der Verpächter hat euer Geld noch in der Brusttasche: ein Fächer Scheine, und jedes «Teurer!» zieht einen davon heraus */
const SCHEINE = [0xffdc4e, 0xf4785f, 0x7ecb84, 0x6fb4ea, 0xd6a066, 0xc297e0], schein = (i) => bauen((b) => { b.mit(stoff(SCHEINE[i])).kasten(-0.052, -0.095, -0.002, 0.052, 0.095, 0.002, 0); b.mit(stoff(0xfdf3da)).kasten(-0.032, -0.05, 0.002, 0.032, 0.062, 0.003, 0); }, false), strahl = new Raycaster();
function brusttasche(f) {
  const G = new Group(), r = f.rumpf.children[0]; f.updateMatrixWorld(true); f.rumpf.localToWorld(v.set(0.15, 0.3, 1.2)); f.rumpf.localToWorld(w.set(0.15, 0.3, 0)); strahl.set(v, w.sub(v).normalize()); const da = strahl.intersectObject(r, true)[0]; G.position.copy(da ? f.rumpf.worldToLocal(v.copy(da.point)) : v.set(0.15, 0.3, 0.18));
  G.scheine = SCHEINE.map((_, i) => { const s = schein(i), dreh = new Group(); dreh.rotation.z = (2.5 - i) * 0.24 - 0.32; dreh.rotation.x = 0.12; dreh.position.z = 0.008 + i * 0.005; s.position.y = 0.13; dreh.add(s); G.add(dreh); return dreh; });
  G.add(bauen((b) => { b.mit(stoff(0x3a2c26)).kasten(-0.066, -0.075, -0.01, 0.066, 0.018, 0.04, 0.006); b.mit(stoff(0xe3ac35)).kasten(-0.066, 0.002, 0.04, 0.066, 0.01, 0.043, 0); })); f.rumpf.add(G); return G;
}

export class Feilbild {
  constructor(welt) { this.welt = welt; this.flug = []; this.l = new Map(); this.t = 0; this.stillAb = this.stillBis = 0; this.kasten = null; this.sperre = 0; }
  /** Der Augenblick, bevor er umfällt: Kein Gast rührt sich mehr */
  get still() { return this.welt.zeit > this.stillAb && this.welt.zeit < this.stillBis; }
  /** Die Spielzeit, weich: Vom Server kommt sie nur alle 75 Millisekunden */
  uhr(z, dt) { if (this.flug.length) this.fluege(dt); this.t += dt; const d = z.t - this.t; if (Math.abs(d) > 0.4) this.t = z.t; else this.t += d * Math.min(1, dt * 6); }
  stand(id) { let k = this.l.get(id); if (!k) this.l.set(id, (k = { arm: 0, s: 0, ruck: 0, steif: 0, herz: 0 })); return k; }

  /** Was die Figur dabei tut, zusätzlich zu dem, was sie als Gast ohnehin tut (figuren.js: schritt) */
  haltung(g, z) {
    const f = g.feil, k = this.stand(g.id), P = datenVon(z.ort).FEILSCHEN, t = this.t; if (!f) return null; const art = gesicht(g.figur, P), wahr = schreck(f, t, P), zeigt = f.faellt ? 100 : art === 'stein' ? 0 : art === 'mimose' && f.n ? Math.max(80, wahr) : wahr, s = (k.s += ((f.gebannt !== undefined || f.tastet || f.sieht ? 0 : zeigt) - k.s) * 0.2);      // den Steinernen sieht man nichts an, den Mimosen viel zu viel
    if (f.liegt || f.auf || f.faellt) return { ...(f.liegt && g.liegt > 0 && { liegt: true }), sitzt: !!f.faellt && !g.schiene && !f.rechnung, schaut: false, isst: false, ansteht: false, zu: !!f.liegt, staunt: !!f.faellt, sauer: false };
    return { schaut: false, nick: k.ruck > 0 ? -0.12 : 0.05 + k.arm * 0.16, sauer: false, staunt: k.ruck > 0 || s > P.zittert || f.gebannt !== undefined, zittert: s > P.zittert, schwankt: f.um > 0, huepf: k.hops > 0 && !(k.hops = 0), ...(g.schiene && !g.sitzt && { y: (k.hebt = simsHoch(this.welt.gaeste.get(g.id)) * weich(0.04, 0.45, k.arm)) }) };
  }

  /** Nach dem Bild der Figur: die Arme zum Teller, der Teller zu ihm. dx: So weit verschoben steht der andere Raum (welt.durch) */
  nach(g, f, p, dx, dt, z) {
    if (g.letzter && dt > 0 && f.visible && g.zustand !== 'geht') for (let i = this.welt.teilchen.rate('letzter', 9, dt); i > 0; i--) this.welt.teilchen.hell.dazu({ x: p.x + (Math.random() - 0.5) * 0.9, y: 0.35 + Math.random() * 1.2, z: p.z + (Math.random() - 0.5) * 0.7, vx: 0, vy: 0.3, vz: 0, g: 0, r: 0.012 + Math.random() * 0.016, zeit: 0.6 + Math.random() * 0.6, f: FARBE.GOLD });      // um den Letzten glitzert es: Er zahlt das Doppelte
    if (g.wirt) { const B = (f.brust ||= brusttasche(f)); if (g.feil && !g.feil.liegt) B.noch = g.feil.preis >= g.feil.tasche ? 0 : Math.max(1, 6 - g.feil.n); B.scheine.forEach((s, i) => { s.visible = i < (B.noch ?? 6); }); }
    const k = this.l.get(g.id), F = g.feil, welt = this.welt, T = welt.teilchen; if (k && g.liegt > 0) this.brett(f, k, dt); if (k?.sturz && g.liegt > 0) { if (!k.sturz.los) { k.wie = null; losgelassen(f, k.sturz, welt.zeit); } danach(f, k.sturz, welt.zeit, k.steif > 0); }      // Das Ereignis kommt ein paar Bilder vor dem Zustand: Bis er wirklich liegt, bleibt er, wie er war
    if (f.platt !== undefined && !F?.faellt) { form(f, g.liegt > 0, dt); if (dt > 0 && f.pump === dt) welt.draht?.ton.klang('pumpe', f.visible ? 0.9 : 0.4); } if (!k) return;      // Wem die Luft ausgegangen ist (sturz.js)
    if (!F) { if (k.teller) k.teller.visible = false; this.loslassen(f, k); if (k.tisch) { k.tisch.position.copy(k.tisch.userData.heim); k.tisch = null; } if (!k.e && !k.steif) this.l.delete(g.id); if (!(g.liegt > 0)) { k.steif = 0; k.sturz = null; } return; }
    const u = F.liegt || F.auf || F.faellt || F.frage ? 0 : griff(F, this.t); k.ruck = Math.max(0, k.ruck - dt); k.arm += (u - k.arm) * Math.min(1, dt * (u < k.arm ? 26 : 14));
    // Wo der Teller steht: auf dem Tablett, auf dem Tisch oder, wo es beides nicht gibt, hier gezeichnet
    let o = null; const ab = g.schiene && !g.sitzt; if (!ab) { o = F.rechnung ? welt.fest?.rechnung.drucker : welt.tische[g.tisch]; if (o) { o.userData.heim ||= o.position.clone(); k.tisch = o; o.position.copy(o.userData.heim); } } else if (PLAN.SCHIENE.tabletts) o = welt.tabletts.get(g.id)?.g; else o = this.eigener(g, k, dx);
    if (!o) return; const ox = o.position.x, oy = o.position.y, oz = o.position.z, zx = p.x - ox, zz = p.z - oz, l = Math.hypot(zx, zz) || 1, zieht = weich(0.72, 1, k.arm) * (ab ? 0.24 : 0.1); if (!F.liegt && !F.auf) { o.position.x += (zx / l) * zieht; o.position.z += (zz / l) * zieht; if (k.arm > 0.72) o.position.y += Math.abs(Math.sin(this.t * 34)) * 0.006; }
    if (F.liegt || F.auf) { this.loslassen(f, k); if (F.auf) k.sturz = null; return; }
    // Die Arme: von dort, wo sie von selbst hängen, zum Teller. So lang, wie es eben braucht
    f.updateMatrixWorld(true); const lang = armLang(f), an = weich(0, 0.3, k.arm), weit = weich(0.05, 0.92, k.arm);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, arm = f.arme[i]; w.set(o.position.x - (zz / l) * 0.13 * s, oy + 0.05, o.position.z + (zx / l) * 0.13 * s); f.rumpf.worldToLocal(w); v.copy(w).sub(arm.position); const d = v.length(); q.setFromUnitVectors(UNTEN, v.multiplyScalar(1 / d)); arm.quaternion.slerp(q, an); arm.scale.y = 1 + (Math.max(1, d / lang) - 1) * weit; }
    k.greift = true; if (k.ruck <= 0 && !F.frage) { f.pupillen.position.y = -0.0065; f.glanz.position.y = -0.0024; } if (dt > 0) { f.rumpf.rotation.x += 0.16 * weit; if (ab && k.hebt > 0.02) for (let i = 0; i < 2; i++) f.beine[i].rotation.x = Math.sin(this.t * 10 + i * Math.PI) * Math.min(0.6, k.hebt * 2.4) + 0.25; }      // die Füsse strampeln in der Luft. Er schielt auf den Teller: Senkte er den Kopf, sähe man nur noch den Hut
    if (F.faellt && k.wie) { if (!k.sturz) k.sturz = ansetzen(k.wie.wie, f, { ...k.wie, sitzt: !ab && !F.rechnung, arm: lang, teller: o.position.clone() }); stuerzt(f, k.sturz, welt.zeit, this); return; }
    // Schweiss, und ganz am Schluss der Schreck in den Knien
    if (dt > 0 && k.s > 38 && f.visible && Math.random() < dt * (k.s - 30) * 0.16) { v.set(0, 0.36, 0); f.kopf.localToWorld(v); T.spritzer(v.x, v.y, v.z, 0xbfe6ff, 1, 0.55); }
    if (dt > 0 && k.s > 58 && (k.herz -= dt) < 0) { k.herz = 1.05 - k.s * 0.0066; if (f.visible) welt.draht?.ton.klang('herz', 0.35 + k.s * 0.006); }
  }
  /** Mit der Nase voran: Es spritzt aus dem Teller, in der Farbe der Sauce */
  platsch(f, s) { const o = s.teller, T = this.welt.teilchen; this.welt.draht?.ton.klang('platsch', f.visible ? 1 : 0.4); if (f.visible) { T.spritzer(o.x, o.y + 0.12, o.z, PLAN.TUNKE?.farbe ?? 0x6b3a1c, 16, 1.2); T.spritzer(o.x, o.y + 0.12, o.z, 0xe0a13a, 9, 1); this.welt.wackel = Math.max(this.welt.wackel, 0.25); } }
  /** Und beim Ballon zischt es unten heraus */
  duese(f, s, t) { if (!f.visible || t - (s.zisch || 0) < 0.035) return; s.zisch = t; f.huefte.getWorldPosition(v); const Z = (a) => (Math.random() - 0.5) * a; this.welt.teilchen.dampf.dazu({ x: v.x, y: v.y, z: v.z, vx: Z(0.9), vy: Z(0.7), vz: Z(0.9), brems: 3, r: 0.05 + Math.random() * 0.05, waechst: 1.2, zeit: 0.35 + Math.random() * 0.3, f: FARBE.HELL }); }
  loslassen(f, k) { if (!k.greift) return; k.greift = false; k.arm = 0; for (const a of f.arme) { a.scale.y = 1; eu.setFromQuaternion(a.quaternion); a.rotation.set(eu.x, 0, 0); } }
  /** Steif wie ein Brett: die ersten Augenblicke am Boden, bis er wieder zappelt */
  brett(f, k, dt) { if (!(k.steif > 0)) return; k.steif -= dt; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; f.arme[i].rotation.set(0, 0, s * 0.1); f.beine[i].rotation.x = 0; } f.kopf.rotation.set(0, 0, 0); }
  /** Klappe und Ausgabe ohne Tablett: Der Teller steht auf dem Brett vor ihm */
  eigener(g, k, dx) {
    const welt = this.welt, ort = welt.gef[g.platz]?.spiegel; if (!ort || !g.teller) return null; if (!k.teller) { k.teller = new Group(); k.bild = new TellerBild(); k.teller.add(k.bild); welt.szene.add(k.teller); }
    const sig = JSON.stringify(g.teller, (n, x) => (n === 'schaum' ? undefined : x)); if (k.sig !== sig) { k.sig = sig; k.bild.zeige(g.teller, hatDressing(g.teller.teile || [])); } k.teller.visible = true; k.teller.position.copy(ort.position); if (dx) k.teller.position[PLAN.DURCH.a] += dx; return k.teller;
  }

  // ---------- Was daneben steht ----------
  /** Er liegt, und mit jeder Sekunde vergisst er etwas vom Preis: Sein Zettel hängt noch dort, wo eben sein Gesicht war, und die Zahl darauf sinkt. Wer sich über die Theke beugt, sieht ihn über dem Kopf am Boden, wie einen Gedanken. Der Balken: So lange kann man ihn noch wecken */
  sinkend(k, g, F, z, ziel) {
    const welt = this.welt, P = datenVon(z.ort).FEILSCHEN, n = nochWert(F, this.t, P), f = welt.gaeste.get(g.id), beugt = welt.ichSicht && this.beuge?.g === g.id && this.beug > 0.3 && f?.visible; if (beugt) { f.kopf.getWorldPosition(w); w.y += 0.12; } else if (k.da && k.raum === welt.raum) { w.copy(k.da); w.y -= 0.3; } else { k.e.style.opacity = 0; k.mein = false; return; }
    const p = welt.schirm(w.x, w.y, w.z); if (!p || !k.breit) { k.e.style.opacity = 0; k.mein = false; return; } if (!k.liegt) k.fiel = welt.zeit; k.e.style.opacity = welt.ichSicht && f?.visible && !F.traum ? weich(1.25, 1.55, welt.zeit - k.fiel).toFixed(2) : '';
    if (!k.liegt) { k.liegt = true; k.z.classList.add('feil-liegt'); k.z.classList.remove('feil-klack'); k.st = null; k.z.dataset.st = 0; } const mein = !!ziel && (ziel === g.platz || ziel === g.tisch || STATIONEN[ziel]?.pass === g.platz); k.mein = mein; if (k.noch !== (mein ? -1 : -2)) { k.noch = mein ? -1 : -2; k.w.textContent = !mein ? 'Aufwecken!' : F.traum ? datenVon(z.ort).LOESCHER.traeumt : 'Vergisst den Preis!'; k.breit = k.z.offsetWidth; k.hoch = k.z.offsetHeight; }
    if (k.preis !== n) { k.n.textContent = franken(n); k.preis = n; } k.b.style.transform = `scaleX(${Math.max(0, Math.min(1, (F.liegt - this.t) / P.liegt)).toFixed(3)})`;
    const B = k.breit * k.nah, H = k.hoch * k.nah, r = beugt ? (welt.h * 0.2) / (Math.tan((welt.kamera.fov * Math.PI) / 360) * 2 * Math.max(0.5, welt.kamera.position.distanceTo(w))) : 0, H0 = beugt ? welt.schirm(...f.huefte.getWorldPosition(v).toArray()) : null, dx = H0 ? p.x - H0.x : 0, dy = H0 ? p.y - H0.y : -1, dl = Math.hypot(dx, dy) || 1, weit = r * 1.5 + (Math.abs(dx / dl) * B) / 2 + (Math.abs(dy / dl) * H) / 2, rechts = welt.draht?.ui.touch && innerWidth > innerHeight ? document.getElementById('t-ruf').getBoundingClientRect().left || innerWidth : innerWidth, x = Math.max(8, Math.min(rechts - B - 8, p.x - B / 2 + (beugt ? (dx / dl) * weit : 0))), y = Math.max(70 + (beugt ? H / 2 - 40 : 0), Math.min(innerHeight - H / 2 - 64, beugt ? p.y + (dy / dl) * weit : p.y)); k.beugt = beugt; if (k.ort && !beugt && welt.ichSicht && this.beuge?.g === g.id && !k.unten) { /* er kippt gerade: Der Zettel hängt noch einen Augenblick dort in der Luft, wo er war, und verdeckt ihn nicht */ } else if (k.ort && beugt) { k.unten = true; k.ort.x += (x - k.ort.x) * 0.3; k.ort.y += (y - k.ort.y) * 0.3; } else k.ort = { x, y }; k.e.style.transform = `translate(${k.ort.x.toFixed(1)}px, ${k.ort.y.toFixed(1)}px) scale(${k.nah.toFixed(3)})`;
  }
  /** Wo der Knopf zum Wecken steht: gleich unter dem sinkenden Preis. Beugt man sich über die Theke, auf seinem Bauch (dort, wo er sonst steht, wäre er hinter einem und man sähe ihn gar nicht) */
  knopf(z) { for (const [id, k] of this.l) if (k.mein && k.liegt && k.ort && z.gaeste[id]?.feil?.liegt) { if (!k.beugt) return { x: k.ort.x + (k.breit * k.nah) / 2, y: k.ort.y + (k.hoch * k.nah) / 2 + 54 }; this.welt.gaeste.get(id).huefte.getWorldPosition(w); const p = this.welt.schirm(w.x, w.y, w.z); return p && { x: p.x, y: Math.max(p.y + 20, k.ort.y + (k.hoch * k.nah) / 2 + 54) }; } return null; }
  /** Wo die andern Knöpfe stehen, solange an dieser Station jemand feilscht: unter seinem Zettel, nie darauf. hoch: so hoch ist der Stapel Knöpfe */
  unter(z, ziel, hoch) { for (const [id, k] of this.l) { const g = z.gaeste[id]; if (!k.e || !k.ort || !g?.feil || !(ziel === g.platz || ziel === g.tisch || STATIONEN[ziel]?.pass === g.platz)) continue; return { x: k.ort.x + (k.breit * k.nah) / 2, y: k.ort.y + (k.hoch * k.nah) / 2 + hoch + 14 }; } return null; }
  /** Die Preiszettel, jedes Bild: neben dem Gesicht, damit man es sieht. ziel: die Station, vor der man steht (dort steht auch, was der nächste Druck kostet). weg: Gerade läuft ein Minispiel */
  /** Die Farbe des Zettels sagt, wie gefährlich der nächste Druck ist (0 ruhig, 3 rot, 4 er fällt gerade): Bei Rot fällt er wahrscheinlich um, aber sicher ist es nie (launisch in daten.js). Den Steinernen (5) sieht man nichts an, auch am Zettel nicht. Hat er Schaum im Gesicht, sagt sie, wie hart es ihn trifft, wenn er wieder etwas sieht */
  farbe(z, g) { const F = g.feil, gefahr = F.gebannt !== undefined ? 0 : droht(z, F, this.t); return F.faellt ? 4 : gesicht(g.figur, datenVon(z.ort).FEILSCHEN) === 'stein' && !F.rechnung ? 5 : gefahr > 94 ? 3 : gefahr > 72 ? 2 : gefahr > 48 ? 1 : 0; }
  /** Zettel, die über dem Kopf hängen statt daneben (am Handy hochkant). Dort stehen auch Meldungen, Uhr und Sprechblasen: Die Blase weicht aus (blasenSchritt in oberflaeche.js), der Preis bleibt lesbar */
  ueberKopf(ui) { const aus = []; for (const k of this.l.values()) if (k.e && k.ort && !k.seite && !k.feuer && !k.liegt) aus.push({ x: k.ort.x + (k.breit * k.nah) / 2, y: k.ort.y + (k.hoch * k.nah) / 2, hoch: k.hoch * k.nah, breit: k.breit * k.nah }); if (aus.length) { const { l = 1e9, u = 0 } = ui.uhrEck || {}; aus.push({ x: innerWidth / 2, y: ui.meldUnten || 0, hoch: ui.meldUnten || 0, breit: 660 }, { x: l + 200, y: u, hoch: u, breit: 400 }); } return aus; }
  schilder(z, weg, ziel, touch, taste) {      // taste: die Taste für «Teurer!» (mit dem Hummer in der Hand ist es F)
    this.kasten ||= document.getElementById('feil'); this.vor = ziel; const da = new Set(), welt = this.welt, breit = innerWidth;
    if (!weg) for (const [id, k] of this.l) {
      const g = z.gaeste[id], F = g?.feil, f = welt.gaeste.get(id); if (F?.sieht && f?.visible && welt.draht && Math.hypot(f.position.x - welt.draht.ich.x, f.position.z - welt.draht.ich.z) < 2.6) this.sperre = Math.max(this.sperre, welt.zeit + 0.2); if (F && k.e && sinkt(F)) { da.add(id); this.sinkend(k, g, F, z, ziel); continue; } if (!F || !f?.visible || F.liegt || F.auf || F.frage || f.imHand || (F.sieht && welt.eckbild.an?.g === id)) continue; if (k.liegt) { k.liegt = k.unten = false; if (k.e) { k.z.classList.remove('feil-liegt'); k.noch = null; k.preis = null; k.breit = 0; k.e.style.opacity = ''; } }      // solange er fragt, was das sein soll, geht es noch nicht ums Geld. Und was er im kleinen Bild liest, hängt dort
     
      f.kopf.getWorldPosition(w); w.y += 0.14; if (!F.faellt) { (k.da ||= new Vector3()).copy(w); k.raum = welt.raum; } else if (k.da && k.raum === welt.raum) w.copy(k.da); const p = welt.schirm(w.x, w.y, w.z); if (!p) continue; da.add(id); const weit = welt.kamera.position.distanceTo(w), r = (welt.h * 0.3 * (f.d?.gross ?? 1)) / (Math.tan((welt.kamera.fov * Math.PI) / 360) * 2 * weit), nah = welt.ichSicht ? Math.max(0.72, Math.min(1.3, 2.3 / Math.max(0.6, weit))) : 0.86;
      if (!k.e) { k.e = E('div', 'feil-ort'); k.z = E('div', 'feil-zettel'); k.n = E('b'); k.g = E('small'); k.b = E('i'); k.w = E('span'); k.x = E('em'); k.z.append(k.g, k.x, k.n, k.w, k.b); if (welt.kundschaft.fehlt(g)) k.z.classList.add('kd-fehlt'); if (g.wirt) k.w.before(E('small', 'feil-dabei', `hat ${franken(g.wirt)} dabei`)); if (g.letzter) k.w.before(E('small', 'feil-dabei feil-mal2', 'zahlt doppelt')); if (!g.wirt && !F.rechnung && gesicht(g.figur, datenVon(z.ort).FEILSCHEN) === 'stein') k.w.before(E('small', 'feil-dabei feil-stein', 'Pokergesicht')); k.e.append(k.z); this.kasten.append(k.e); k.g.textContent = F.rechnung ? 'Die Rechnung' : datenVon(z.ort).GERICHTE[g.gericht].name; k.preis = k.noch = k.st = k.dazu = null; k.ort = null; }
      const dazu = zusatz(z, g.teller); if (k.dazu !== dazu) { k.dazu = dazu; k.x.textContent = dazu; k.breit = 0; }
      const mein = !touch && taste && ziel && (ziel === g.platz || ziel === g.tisch || STATIONEN[ziel]?.pass === g.platz || (F.rechnung && (ziel === 'tortenplatz' || ziel === 'g:' + id))) && !F.frage && !F.faellt && !F.kind && F.gebannt === undefined && !F.sieht ? teurer(z, F) : 0; if (k.noch !== mein || k.taste !== taste) { k.noch = mein; k.taste = taste; k.w.replaceChildren(...(mein ? [E('kbd', '', taste), F.rechnung ? ` + ${z.rechnung.naechster}` : ` ${franken(mein)}.–`] : [])); k.breit = 0; }
      const feuer = F.gebannt !== undefined; if (feuer) k.z.style.setProperty('--fl', Math.min(1, (g.teller?.flamme || 0) / 7).toFixed(2)); if (k.feuer !== feuer) { if (k.feuer && !feuer) k.preis = 0; k.feuer = feuer; k.z.classList.toggle('fl-heiss', feuer); k.e.style.zIndex = feuer ? 1 : ''; }      // Flambierbrenner: Der Preis klettert fliessend, und der Zettel glüht. Erst wenn die Flamme weg ist, rastet er ein. Und kein Zettel und keine Sprechblase von nebenan liegt darauf
      if (k.preis !== F.preis) { k.n.textContent = franken(F.preis); if (k.preis !== null && !feuer) { k.z.classList.remove('feil-klack'); void k.z.offsetWidth; k.z.classList.add('feil-klack'); } k.preis = F.preis; k.breit = 0; } if (!k.breit) { k.breit = k.z.offsetWidth; k.hoch = k.z.offsetHeight; }
      const st = this.farbe(z, g);
      if (k.st !== st) { k.st = st; k.z.dataset.st = st; } k.b.style.transform = `scaleX(${F.frage ? 0 : k.arm.toFixed(3)})`;
      // Neben das Gesicht, wo Platz ist, nie unter das kleine Bild (am Handy quer lieber links: rechts sind die Knöpfe). Ist es dafür zu schmal, über den Kopf
      const B = k.breit * nah, fl = feuer ? Math.min(1, (g.teller?.flamme || 0) / 7) : 0, wo = { r: p.x + r + 14, l: p.x - r - 14 - B }, O = welt.eckbild.an && welt.eckbild.ort, H2 = (k.hoch * nah) / 2, passt = (s) => wo[s] > 8 && wo[s] + B < breit - 8 && !(O && wo[s] < O.x + O.b + 6 && wo[s] + B > O.x - 6 && p.y - H2 < O.y + O.h + 34 && p.y + H2 > O.y - 6); if (!passt(k.seite)) k.seite = (touch && breit > innerHeight ? ['l', 'r'] : ['r', 'l']).find(passt); const x = Math.max(8, Math.min(breit - 8 - B * (1 + fl * 0.3), k.seite === 'l' ? wo.l - B * fl * 0.3 : k.seite ? wo.r : p.x - B / 2)), halb = k.hoch * nah / 2, y = Math.max(70, k.seite ? p.y : Math.max(p.y - r - 12 - halb, Math.min(p.y - r * 0.35 - halb, (welt.draht?.ui?.meldUnten || 0) + 8 + halb))); if (!k.ort || Math.hypot(k.ort.x - x, k.ort.y - y) > 160) k.ort = { x, y }; else { k.ort.x += (x - k.ort.x) * 0.3; k.ort.y += (y - k.ort.y) * 0.3; } k.nah = nah; k.e.style.transform = `translate(${k.ort.x.toFixed(1)}px, ${k.ort.y.toFixed(1)}px) scale(${nah.toFixed(3)})`;
      if (feuer) k.z.style.setProperty('--hub', Math.max(0.5, Math.min(1.32 + fl * 0.18, (k.ort.y - 8) / (k.hoch * nah) - fl * 0.15)).toFixed(3));      // hub: So weit steigt der glühende Zettel über das Gesicht, am Handy aber nie zum Bild hinaus. fl: Je länger es brennt, desto grösser wird er, und zwar vom Gesicht weg
    }
    for (const [id, k] of this.l) if (k.e && !da.has(id)) { k.e.remove(); k.e = null; }
  }
  /** Der Stempel, wenn er zugreift: gross der Preis, dann fliegt das Geld in die Kasse */
  stempel(k, m) {
    if (!k?.ort || !this.kasten) return; const e = E('div', 'feil-ort'), s = E('div', 'feil-stempel' + (m.mal > 1 ? ' feil-panik' : gross(m) ? ' feil-gross' : '')); s.append(E('small', '', m.wirt && m.n >= m.wirt ? 'Alles zurück!' : m.mal > 1 ? 'Vor Schreck verkauft!' : m.satt ? 'Bezahlt, nicht gegessen!' : m.rechnung ? 'Bezahlt!' : 'Verkauft!'), E('b', '', `${franken(m.n)} Fr.`)); e.style.transform = `translate(${k.ort.x.toFixed(1)}px, ${k.ort.y.toFixed(1)}px) scale(${k.nah.toFixed(2)})`; e.append(s); this.kasten.append(e); setTimeout(() => e.remove(), 1500);
    const ziel = document.getElementById('kasse')?.getBoundingClientRect(); if (!ziel?.width) return; const n = Math.min(m.wirt || m.rechnung ? 18 : 9, 2 + Math.round(m.n / 14)); for (let i = 0; i < n; i++) { const c = E('i', 'feil-muenze'); this.kasten.append(c); const x = k.ort.x + (Math.random() - 0.5) * 70, y = k.ort.y - 20 + (Math.random() - 0.5) * 40, zx = ziel.left + ziel.width / 2, zy = ziel.top + ziel.height / 2; c.animate([{ transform: `translate(${x}px, ${y}px) scale(0)`, offset: 0 }, { transform: `translate(${x + (Math.random() - 0.5) * 60}px, ${y - 50}px) scale(1)`, offset: 0.25, easing: 'ease-in' }, { transform: `translate(${zx}px, ${zy}px) scale(.55)`, offset: 1 }], { duration: 620 + i * 60, delay: i * 45, fill: 'both' }).onfinish = () => c.remove(); }
  }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const welt = this.welt, z = stand.z, t = welt.zeit, T = welt.teilchen, f = welt.gaeste.get(m.g), D = welt.draht, k = m.g !== undefined ? this.l.get(m.g) : null;
    switch (m.e) {
      case 'klack': if (k && !m.blind) { k.ruck = 0.42; k.hops = 1; } if (f?.visible) { v.set(0, 0.45, 0); f.kopf.localToWorld(v); if (!m.blind) T.spritzer(v.x, v.y, v.z, 0xbfe6ff, 3 + Math.min(7, m.n), 0.7); if (f.brust && m.n <= 6) this.scheinFlug(f, 6 - m.n); } D.ton.klang('klack', f?.visible ? 1 : 0.5, null, m.n); break;
      case 'stille': D.ui.erklaert(); D.ton.klang('huch', 0.7); if (k) { k.wie = { wie: STURZ[m.wie] ? m.wie : 'brett', ab: t + 0.12, dauer: Math.max(0.2, m.dauer - 0.12) }; k.sturz = null; const [was, laut] = STURZ[k.wie.wie].ton || []; if (was) setTimeout(() => D.ton.klang(was, f?.visible ? laut : laut * 0.4, null, k.wie?.dauer), 120); } if (f?.visible) D.ui.pointe(m.dauer + 0.4); if (m.u < 0.2) break; this.stillAb = t + 0.13; this.stillBis = t + m.dauer + 0.5; for (const r of ['k', 's']) if (D.ton.c) D.ton.hin(D.ton.kanal[r].musik.gain, 0, 0.012); this.musikIn(m.dauer * 1000 + 1400); break;      // für ein paar Franken hält niemand den Atem an
      case 'umgefallen': if (f?.visible) D.ui.pointe(2); this.stillBis = 0; for (const [id, o] of welt.gaeste) if (id !== m.g && m.u > 0.5) { o.staunBis = t + 1 + m.u; if (m.u > 0.85) this.stand(id).hops = 1; } if (k) k.steif = 1.5; else this.l.set(m.g, { arm: 0, s: 0, ruck: 0, steif: 1.5, herz: 0 }); this.aufschlag(m.g, 0.33, 0, true, m.u); if (m.schaut) setTimeout(() => { D.ton.klang('lacher', 0.45 + Math.min(0.4, m.schaut * 0.1), 's'); for (const [id, o] of welt.gaeste) if (id !== m.g && stand.z.gaeste[id] && !(stand.z.gaeste[id].liegt > 0) && ['ansteht', 'wartet', 'bestellen'].includes(stand.z.gaeste[id].zustand)) { o.staunBis = 0; o.freutBis = welt.zeit + 1.3; } }, 1250 + m.n * 170); if (m.u >= 0.2) this.musikIn(900 + m.n * 170); { const i = D.ich, q = f?.position; if (q && f.visible && Math.hypot(q.x - i.x, q.z - i.z) < 3.4 && welt.eckbild.an?.g !== m.g) this.beuge = { g: m.g, ab: t + 0.38, bis: t + 2.9 + m.n * 0.25, ziel: new Vector3().copy(q) }; } break;      // ab: Zuerst sieht man ihn wegkippen, dann beugt man sich über den Tresen und schaut nach
      case 'buhGast': D.ton.klang('huch', 0.6); if (k) { k.ruck = 0.5; k.hops = 1; } if (f) f.staunBis = t + 1.1; if (f?.visible) T.sterne(f.position.x, 1.6, f.position.z, 7); break;
      case 'kegel': this.stand(m.g).steif = 1; this.aufschlag(m.g, 0.3, m.nr); break;
      case 'verkauft': D.ui.erklaert(); { const g = z.gaeste[m.g]; if (this.vor && g && (this.vor === g.platz || this.vor === g.tisch || STATIONEN[this.vor]?.pass === g.platz)) this.sperre = t + 1; } if (m.wirt && m.n >= m.wirt && f?.brust) f.brust.noch = 0; this.stempel(k, m);      // sperre: Wer davorsteht und einen Augenblick zu spät drückt, soll nicht stattdessen etwas anderes tun (haupt.js)
        D.ton.klang('kasse', f?.visible ? 1 : 0.6); if (gross(m)) D.ton.klang('geld', 0.9); if (f?.visible) { T.sterne(f.position.x, 1.35, f.position.z, 8 + Math.min(16, m.n / 6)); if (m.mal > 1) f.panikBis = t + 1.6; else f.freutBis = t + 0.7; } break;
      case 'geweckt': D.ton.klang('klatsch'); D.ton.klang('platsch', 0.6); if (f?.visible) { T.spritzer(f.position.x + Math.sin(f.w) * -0.6, 0.35, f.position.z + Math.cos(f.w) * -0.6, z.gaeste[m.g]?.feil?.rechnung || z.gaeste[m.g]?.fleck?.art === 'rahm' ? 0xfff3e0 : 0xc4262c, 22, 1.1); f.staunBis = t + 1.2; } break;
      case 'ladenschluss': D.ton.klang('schulglocke', 0.6); break;
    }
  }
  /** Ich-Sicht: Wer danebensteht, beugt sich über die Theke und schaut ihm nach. Sonst fiele er hinter dem Fensterbrett um, und niemand sähe es. Wer losläuft, richtet sich gleich wieder auf */
  vorbeugen(k, ich, dt) {
    const B = this.beuge; if (!B) return; const f = this.welt.gaeste.get(B.g), da = this.welt.zeit > B.ab, an = da && f?.visible && this.welt.zeit < B.bis && !ich.g ? 1 : 0; this.beug = (this.beug || 0) + (an - (this.beug || 0)) * Math.min(1, dt * (an ? 6.5 : 5)); const u = this.beug; if (!an && u < 0.01) { if (da) this.beuge = null; this.beug = 0; return; }
    if (an) { f.kopf.getWorldPosition(w); B.ziel.lerp(w, Math.min(1, dt * 12)); } v.copy(k.nach).sub(k.von).normalize(); const zx = B.ziel.x - k.von.x, zz = B.ziel.z - k.von.z, l = Math.hypot(zx, zz) || 1, weit = Math.max(0, Math.min(1.35, l - 1.15)) * u; k.von.x += (zx / l) * weit; k.von.z += (zz / l) * weit; k.von.y += 0.14 * u;
    w.copy(B.ziel).sub(k.von).normalize(); v.lerp(w, u * 0.92).normalize(); k.nach.copy(k.von).add(v);
  }
  musikIn(ms) { clearTimeout(this.musikUhr); this.musikUhr = setTimeout(() => this.welt.draht.ton.setze(), ms); }
  /** Er schlägt auf: Staub, ein dumpfer Schlag, das Bild wackelt. Die Kegel klingen jeder etwas höher */
  aufschlag(id, zeit, nr, gross, u = 0.5) { setTimeout(() => { const f = this.welt.gaeste.get(id), D = this.welt.draht; D.ton.klang('umfall', gross ? 0.6 + u * 0.5 : 0.75, null, nr); if (gross && u > 0.6) D.ton.klang('klirr', u * 0.7); if (!f?.visible) return; const x = f.position.x - Math.sin(f.w) * 0.6, zz = f.position.z - Math.cos(f.w) * 0.6; this.welt.teilchen.puff(x, 0.1, zz, gross ? 8 + Math.round(u * 16) : 9, FARBE.HELL, gross ? 1 + u * 0.8 : 1); this.welt.wackel = Math.max(this.welt.wackel, gross ? 0.3 + u * 0.8 : 0.35); }, zeit * 1000); }
  /** Ein Schein aus der Brusttasche segelt auf die Theke, bleibt einen Augenblick liegen und ist dann in der Kasse */
  scheinFlug(f, i) { const s = schein(Math.max(0, Math.min(5, i))), von = f.brust.getWorldPosition(new Vector3()); von.y += 0.12; const q = Math.random() - 0.5, nach = new Vector3(f.position.x + Math.sin(f.w) * 0.5 + Math.cos(f.w) * (0.32 + q * 0.12), 0, f.position.z + Math.cos(f.w) * 0.5 - Math.sin(f.w) * (0.32 + q * 0.12)); nach.y = von.y - 0.34; this.welt.szene.add(s); this.flug.push({ s, von, nach, t: 0, dreh: q * 2 }); }
  fluege(dt) { this.flug = this.flug.filter((o) => { o.t += dt; const u = Math.min(1, o.t / 0.6); o.s.position.lerpVectors(o.von, o.nach, u); o.s.position.y += Math.sin(u * Math.PI) * 0.28; o.s.rotation.set(-Math.PI / 2 * u, o.dreh + (1 - u) * 6, Math.sin(u * 9) * (1 - u)); if (o.t < 2.6) return true; o.s.removeFromParent(); return false; }); }
  /** Beim Ortswechsel: nichts mehr vom letzten Ort */
  leeren() { for (const o of this.flug) o.s.removeFromParent(); this.flug = []; for (const k of this.l.values()) { k.e?.remove(); k.teller?.removeFromParent(); } this.l.clear(); this.stillBis = 0; this.kasten?.replaceChildren(); }
}
