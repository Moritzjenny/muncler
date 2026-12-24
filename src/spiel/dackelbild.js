// Wienerli im Bild (Regeln: src/gemeinsam/dackel.js): Wo sein Kopf ist, sagt die Küche, und der Körper legt sich hinter ihm auf den Weg, den der Kopf gegangen ist (spur.js).
// Was er schluckt, wandert als Beule durch den ganzen Hund, und erst hinten macht es PLOPP: Dann federt er in seine neue Länge. Rülpst er, saust das Hinterteil den ganzen Weg nach vorn.
// Sieht man ihn gerade nicht, geht unter der Uhr das kleine Bild auf (eckbild.js): wenn Frau Tüpfli ihn bringt (da liest man das Schild), sobald es ihm zu viel wird, und wenn sie ihn wieder abholt.
// Die Bühne (welt.js) ruft schritt in jedem Bild, haltung für jeden Gast, nach für jeden Koch, hoehe (wer über ihn steigt, macht einen Hüpfer), tuer (solange er durch die Schwingtür liegt, bleibt sie offen), ereignis, voraus und leeren.
import { Group, Vector3 } from 'three';
import { LEIB, Spur, hinten } from '../gemeinsam/spur.js';
import { HINDERNISSE, PLAN, RAUM, STATIONEN, freihalten, vorTuer } from '../gemeinsam/grundriss.js';
import { datenVon } from '../gemeinsam/orte/index.js';
import { fressbar, meter, meterText } from '../gemeinsam/dackel.js';
import { ZUTATEN } from '../gemeinsam/daten.js';
import { stoff } from '../gemeinsam/bau.js';
import { bauen } from './stoffe.js';
import { Dackel, beschriften, DICK, HOCH } from './dackelmodell.js';
import { armLang } from './feilbild.js';
import { schwerpunkt } from './luft.js';
import { drueben, greife, klemme, weich, Z } from './grussbild.js';
import { FARBE } from './teilchen.js';

const A = new Vector3(), B = new Vector3(), M = new Vector3(), ZUG = new Vector3(), HOCHAUF = new Vector3(0, 1, 0), dreh = (w) => Math.atan2(Math.sin(w), Math.cos(w)), mische = (a, b, u) => a + (b - a) * u, wahl = (l) => l[Math.floor(Math.random() * l.length)];
const BOGEN = LEIB.bogen, UNTEN = LEIB.unten, KNAPP = UNTEN + BOGEN - HOCH, VIERTEL = (BOGEN * Math.PI) / 2, KOPF = 0.28;      // BOGEN: So eng biegt er sich nach oben, KNAPP: Ab dieser Höhe steht der Oberkörper ganz senkrecht, VIERTEL: So viel Leib braucht der Bogen, KOPF: So viel über der Brust sitzt der Kopf
const HUNGRIG = ['bummelt', 'hin', 'schnuppert', 'bettelt', 'schaut', 'knurrt'], FEDER = [95, 6.5], FLUG = 0.26, DUNST = [FARBE.HELL.clone().setHex(0xcfd68a), FARBE.HELL.clone().setHex(0xa9b765), FARBE.HELL.clone().setHex(0xe8e6b4)], LEINE = 7;
let faden = null, brocken = null;

export class Dackelbild {
  constructor(welt) { this.welt = welt; this.h = null; this.fest = null; this.t = 0; this.leeren(); }
  leeren() { this.spur = new Spur(); this.beulen = []; this.gibt = []; this.da = false; this.raum = null; this.l = 0.6; this.lv = 0; this.soll = 0.6; this.sollBis = 0; this.saust = null; this.ab1 = 0; this.auf = 0; this.v = 0; this.w = 0; this.tat = null; this.seit = 0; this.froh = this.jault = 0; this.steht = 0; this.klopft = 0; this.wuergt = null; this.leineAn = false; this.kVon = new Vector3(); this.kNach = new Vector3(); this.kam = null; this.sieSteht = this.kautBis = this.schlurft = 0; this.flog = this.bissen = this.schau = null; this.aus(); }
  /** In Ruhe gebaut, bevor er zum ersten Mal kommt (welt.js: leuteVoraus) */
  voraus() { if (this.h) return this.h; const h = (this.h = new Dackel()), l = (this.leine = new Group()); faden ||= bauen((b) => b.mit(stoff(0xb3231d)).rohr([[0, 0, 0], [0, 1, 0]], 0.0085, 5), false); for (let i = 0; i < LEINE; i++) l.add(faden.clone()); brocken ||= bauen((b) => b.mit(stoff(0xffffff)).kugel(0.034, 1, 0), true, true); this.teile = [...h.teile, l]; for (const o of this.teile) { o.visible = false; this.welt.szene.add(o); } return h; }
  aus() { if (!this.h) return; if (this.teile[0].parent) for (const o of this.teile) { o.visible = o.imEck = false; } for (const e of this.gibt) { e.m.removeFromParent(); e.m.geometry.dispose(); } this.gibt.length = 0; this.da = false; if (this.welt.eckbild?.an?.g === 'dackel') this.welt.eckbild.weg(); }
  get draht() { return this.welt.draht; }

  // ---------- Der Leib ----------
  /** Wie dick und wie hoch er s Meter hinter dem Hals ist */
  dick(s, l) {
    let r = DICK * (1 - 0.07 * weich(0.1, 0.4, s) * weich(0.1, 0.4, l - s)); for (const b of this.beulen) { const d = (s - b.s) / 0.12; if (b.jetzt && d > -3 && d < 3) r += b.jetzt * Math.exp(-d * d); }
    if (this.wellen) { const mitte = weich(0.05, 0.3, s) * weich(0.05, 0.3, l - s); r += this.wellen * mitte * (0.6 * Math.sin(s * 13 - this.t * 21) + 0.4 * Math.sin(s * 23 + this.t * 33)); } if (this.wuergt) { const d = (s - this.wuergt.s) / 0.2; if (d > -3 && d < 3) r += this.wuergt.gross * Math.exp(-d * d); } return r;
  }
  hoch(s, l, r) { const sack = weich(0.08, 0.5, s) * weich(0.08, 0.5, l - s) * weich(0.62, 1.5, l); return Math.max(HOCH - (HOCH - UNTEN) * sack, r * 0.97); }
  /** Von wo aus man diesen Raum gerade sieht: hier, durch die Durchreiche, oder nur im kleinen Bild unter der Uhr (dann steht dort alles an seinem richtigen Platz) */
  art(raum) { const w = this.welt; return raum === w.raum ? 'hier' : w.eckbild.versatz(raum) !== null ? 'hinaus' : w.nebenan === raum ? 'eck' : 'durch'; }
  /** Der Ort s Meter hinter dem Hals auf seinem Weg. Nahe beim Kopf biegt sich der Leib dorthin, wohin der Kopf schaut: Auf der Stelle dreht er sich ja, ohne einen Schritt zu tun */
  weg(s, o) { const p = this.spur.bei(s, o), K = this.kopf, u = K && p.raum === K.raum ? weich(0.5 + 0.3 * this.steil, 0.02 + 0.25 * this.steil, s) : 0; if (u > 0) { p.x = mische(p.x, K.x - Math.sin(this.w) * s, u); p.z = mische(p.z, K.z - Math.cos(this.w) * s, u); } return p; }
  /** Dasselbe auf der Bühne: mit der Richtung, und so weit verschoben, wie man ihn durch die Durchreiche sieht. da: Man sieht dieses Stück */
  boden(s) {
    const w = this.welt, p = this.weg(s, {}), v = this.weg(Math.max(0, s - 0.07), {}), n = this.weg(s + 0.07, {}); if (v.raum === n.raum && v.raum === p.raum) { const x = v.x - n.x, z = v.z - n.z, d = Math.hypot(x, z); if (d > 0.01) { p.tx = x / d; p.tz = z / d; } }
    const art = this.arten[p.raum], dx = art === 'durch' ? w.durch(p.raum, p, true) : art === 'hinaus' ? w.eckbild.versatz(p.raum) : null; p.da = art !== 'durch' || dx !== null; return dx === null ? p : Object.assign(p, w.versetzt(p, dx));
  }
  /** Legt ihn hin: vorne, Schlauch, hinten. auf: So hoch hebt er die Brust. Was er dafür braucht, fehlt hinten: Das Hinterteil rutscht nach */
  legen(l, auf = 0) {
    const h = this.voraus(), w = this.w, fx = Math.sin(w), fz = Math.cos(w), steil = (this.steil = weich(0, KNAPP, auf)), V = Math.max(0, auf - KNAPP), wieg = Math.sin(this.t * 1.7) * 0.05 * Math.min(1, V / 0.5); this.arten = { k: this.art('k'), s: this.art('s') }; this.kopf = null; this.kopf = { ...this.spur.bei(0) }; const kopf = this.boden(0);
    const wo = (s) => {      // Mitte des Körpers s Meter hinter dem Hals: senkrecht hinauf, im Bogen, dann am Boden
      const flach = this.boden(s), r = this.dick(s, l), F = { ...flach, r, y: this.hoch(s, l, r), dx: -flach.tx, dy: 0, dz: -flach.tz, qx: flach.tz, qz: -flach.tx }; if (steil <= 0) return F;
      let o; if (s < V) { const u = (V - s) / Math.max(V, 0.01), k = wieg * u * u; o = { x: kopf.x + fz * k, y: UNTEN + BOGEN + V - s, z: kopf.z - fx * k, dx: 0, dy: -1, dz: 0, qx: fz, qz: -fx, raum: kopf.raum, da: kopf.da }; } else if (s < V + VIERTEL) { const a = (s - V) / BOGEN, c = Math.cos(a), d = Math.sin(a), n = BOGEN * (1 - c); o = { x: kopf.x - fx * n, y: UNTEN + BOGEN * (1 - d), z: kopf.z - fz * n, dx: -fx * d, dy: -c, dz: -fz * d, qx: fz, qz: -fx, raum: kopf.raum, da: kopf.da }; } else { const b = this.boden(BOGEN + s - V - VIERTEL), hin = weich(0.02, 0.4, l - s); o = { ...b, y: Math.max(r * 0.97, UNTEN + (HOCH - UNTEN) * (1 - hin)), dx: -b.tx, dy: 0, dz: -b.tz, qx: b.tz, qz: -b.tx }; }
      if (steil < 1) { for (const k of ['x', 'y', 'z', 'dx', 'dy', 'dz', 'qx', 'qz']) o[k] = F[k] + (o[k] - F[k]) * steil; const d = Math.hypot(o.dx, o.dy, o.dz) || 1; o.dx /= d; o.dy /= d; o.dz /= d; const n = Math.hypot(o.qx, o.qz) || 1; o.qx /= n; o.qz /= n; } return { ...o, r };
    };
    const n = Math.max(8, Math.min(120, Math.round(l / 0.07))), R = { k: [], s: [] }; let rv = this.dick(0, l); for (let i = 0; i <= n; i++) { const s = 0.02 + ((l - 0.04) * i) / n, p = wo(s), L = R[p.raum], andere = R[p.raum === 'k' ? 's' : 'k']; if (andere.length && andere[andere.length - 1]) andere.push(null); if (!p.da) { if (L.length && L[L.length - 1]) L.push(null); rv = p.r; continue; } p.rs = i ? ((p.r - rv) * n) / (l - 0.04) : 0; p.s = s; L.push(p); rv = p.r; }
    const zeigen = (o, raum, da) => { const eck = this.arten[raum] === 'eck' || (this.arten[raum] === 'hinaus' && !this.welt.ichSicht); o.visible = !!da && !eck; o.imEck = !!da && eck; o.drueben = raum !== this.welt.raum; };      // wie bei den Figuren: imEck sieht man nur im kleinen Bild
    for (const k of ['k', 's']) { h.schlauch[k].legen(R[k]); zeigen(h.schlauch[k], k, R[k].length); } const a = wo(0), b = wo(l); zeigen(h.vorn, a.raum, a.da && !this.ragt(a, fx, fz)); h.vorn.position.set(a.x, a.y - HOCH, a.z); h.schatten.position.y = -(a.y - HOCH) / h.vorn.scale.y + 0.012; h.vorn.rotation.y = w; zeigen(h.hinten, b.raum, b.da); h.hinten.position.set(b.x, 0, b.z); h.hinten.rotation.y = Math.atan2(-b.dx, -b.dz); return h;
  }
  /** Durch die Durchreiche gesehen: Steht er drüben dicht an der Wand, ragte seine Schnauze sonst hier durch sie hindurch, neben der Schwingtür. Schaut er durch die Öffnung, darf sie das */
  ragt(p, fx, fz) { const D = PLAN.DURCH; if (this.arten[p.raum] !== 'durch' || !D || p.y > D.y[0]) return false; const v = p[D.a] + (D.a === 'x' ? fx : fz) * 0.42; return D.vor * (p.raum === 's' ? v - D.k : D.rand - v) < 0; }
  /** Der Punkt des Leibs s Meter hinter dem Hals auf der Bühne (für die Kamera) */
  punkt(s, v) { const p = this.boden(s); return v.set(p.x, 0.2, p.z); }
  /** Seine Schnauze, in den Massen der Bühne */
  maul(v) { const h = this.h; return v.set(0, 0.17, 0.36).applyMatrix4(h.kopf.matrixWorld); }

  // ---------- Jedes Bild ----------
  schritt(dt, stand, ich) {
    this.t += dt; this.stand = stand; if (this.fest) { this.hinstellen(dt); return; } const w = this.welt, z = stand?.z, d = z?.dackel, o = stand?.orte.d; if (!d || !o || w.titel) { if (this.da) this.leeren(); return; }
    const P = datenVon(z.ort).DACKEL, p = stand.ort(o), t = w.zeit; if (!this.da) { this.da = true; this.voraus(); beschriften(P.schild[(d.satz || 0) % P.schild.length]); this.raum = o.raum; this.l = this.soll = d.l; this.lv = 0; this.w = p.w; this.p = { ...p }; this.spur.stellen(o.raum, p.x, p.z, p.w, d.l + 0.2); }
    if (d.weg) { this.spur = new Spur(); for (const x of d.weg) this.spur.kopf(...x); this.raum = d.weg.at(-1)?.[0] || o.raum; d.weg = null; }      // Man ist eben erst dazugekommen: Hier liegt er schon überall herum
    if (o.raum !== this.raum) { for (const r of [this.raum, o.raum]) { const v = vorTuer(r, -0.1); this.spur.kopf(r, v.x, v.z); } this.raum = o.raum; this.p = { ...p }; }
    const lief = Math.hypot(p.x - this.p.x, p.z - this.p.z); if (dt > 0) this.v += (Math.min(4, lief / dt) - this.v) * Math.min(1, dt * 9); this.p = { ...p }; this.w = p.w; this.spur.kopf(o.raum, p.x, p.z).kuerzen(this.l + 5); this.auf = p.y; if (this.tat !== d.tut) { this.tat = d.tut; this.seit = t; }
    // Wie lang er ist: Es federt. Beim Rülpsen saust es heim, zuerst langsam, dann immer schneller, genau wie in den Regeln
    if (t > this.sollBis) this.soll = d.l; const S = this.saust; if (S) { const u = klemme((t - S.ab) / S.dauer, 0, 1); this.l = S.von - (S.von - P.kurz) * u ** 1.7; this.lv = 0; if (u >= 1 && t > S.ab + S.dauer + 0.5) this.saust = null; } else if (dt > 0) { this.lv += ((this.soll - this.l) * FEDER[0] - this.lv * FEDER[1]) * dt; this.l = Math.max(0.36, this.l + this.lv * dt); }
    for (const b of this.beulen) { const u = (t - b.ab - b.kaut) / (b.dauer - b.kaut), n = Math.max(2, Math.round(this.l / 0.45)); b.s = this.l * klemme(u - (Math.sin(u * n * 2 * Math.PI) / (n * 2 * Math.PI)) * 0.8, 0, 1); b.jetzt = b.gross * weich(-0.12, 0.04, u) * weich(1.12, 1, u); } this.beulen = this.beulen.filter((b) => t < b.ab + b.dauer + 0.4);      // ruckweise, wie es halt rutscht
    const W = this.wuergt; if (W) { const u = klemme((t - W.ab) / W.dauer, 0, 1); W.s = this.l * (1 - weich(0, 1, u)) + 0.12 * u; W.gross = 0.05 + 0.055 * u; if (t > W.ab + W.dauer + 0.2) this.wuergt = null; } this.wellen = { knurrt: 0.014, voll: 0.017, zielt: 0.01 }[d.tut] || 0;
    if (d.tut === 'mit' && !this.sieSteht && this.seit) { const g = stand.orte.ga.get(d.zu?.slice(2)); if (g && !g.g && t > this.seit + 1) this.sieSteht = t; }
    const h = this.legen(this.l, this.auf); h.regen(dt, this.miene(dt, d, z, P, ich)); this.fuehrt(d, z); this.werfen(dt); this.toene(dt, d, z, ich); this.ecke(d, z, P); this.auge = null;      // setzt kameraZiel in jedem Bild neu, solange man in der Ich-Sicht mitfährt
  }
  /** Zum Anschauen von Hand hingestellt (Probeskripte): fest = { weg, l, auf, w, o, beulen } */
  hinstellen(dt) { const f = this.fest; if (f.weg) { this.spur = new Spur().stellen(...f.weg[0], 0.6); for (const x of f.weg.slice(1)) this.spur.kopf(...x); f.weg = null; } this.beulen = (f.beulen || []).map((b) => ({ s: b.s, jetzt: b.gross })); this.steil ||= 0; const k = this.spur.bei(0); this.w = f.w ?? Math.atan2(k.tx, k.tz); this.legen(f.l, f.auf || 0).regen(dt, { ...f.o, steil: this.steil }); }
  /** Wohin er schaut: { x, y, z } auf der Bühne, oder null */
  ziel(zu, z, ich) {
    if (!zu) return null; const w = this.welt, id = zu.slice(2); if (zu[0] === 'b') { const b = z.boden[id]; return b ? B.set(b.x, 0.04, b.z) : null; } if (zu[0] === 's' && id === ich?.id && w.ichSicht && !w.mini && !w.fremd) return B.copy(w.kamera.position);
    const f = (zu[0] === 's' ? w.figuren : w.gaeste).get(id); if (!f || !(f.visible || f.imEck || (id === ich?.id && f.imRaum))) return null; return f.kopf.getWorldPosition(B).setY(B.y + 0.1);
  }
  /** Bettelt er an der Station, an der man gerade arbeitet? Dann macht ihm die Kamera Platz (Mini in minispiele.js). Liefert seinen Kopf, von der Mitte der Station aus gemessen: { x, z }, sonst null */
  amTisch(id) { const w = this.welt, d = w.standZ?.dackel, st = STATIONEN[id]; if (!this.da || !d || !st || this.raum !== st.raum || this.auf < 0.1 || !['bettelt', 'zielt', 'ruelpst'].includes(d.tut)) return null; const x = this.p.x + Math.sin(this.w) * 0.16 - st.x, z = this.p.z + Math.cos(this.w) * 0.16 - st.z; return Math.hypot(x, z) < 0.95 ? { x, z } : null; }
  /** Am Brett steht er zum ersten Mal gegenüber: Dass man ihm auch von Hand etwas geben kann, muss man einmal gehört haben. unten: Er ist noch zu kurz für die Kante und steht neben einem, am Brett oder an der Pfanne */
  lernt(unten) { const D = this.draht; if (this.gezeigt || D.ladenLassen('hundGelernt', 0)) return; this.gezeigt = true; const mit = D.ui.touch ? 'Mit der «Hand»' : 'Mit der rechten Maustaste'; D.ui.meldung(unten === 'pfanne' ? 'Wienerli wartet neben dir. Zieh ihm ein Stück über den Pfannenrand!' : unten ? `Wienerli wartet unten. ${mit} schiebst du ihm ein Stück über die Kante.` : `${mit} kannst du ihm ein Stück hinschieben.`); }
  /** Nähme er jetzt etwas, das ihm jemand an dieser Station von Hand zuschiebt? Liefert seine Schnauze, von der Mitte der Station aus gemessen: { x, z }, sonst null */
  nimmt(st) { const d = this.welt.standZ?.dackel; if (!this.da || !d || this.kaut || this.raum !== st.raum || !HUNGRIG.includes(d.tut)) return null; const s = this.schnauze(st); return Math.hypot(s.x, s.z) < 1.8 ? s : null; }
  /** Seine Schnauze, von o aus gemessen */
  schnauze(o) { this.maul(ZUG); return { x: ZUG.x - o.x, z: ZUG.z - o.z }; }
  /** Er hat noch den Mund voll */
  get kaut() { return this.welt.zeit < this.kautBis; }
  /** Am Brett: Er schaut dem Stück nach, das man gerade schiebt oder in die Luft geworfen hat, sonst abwechselnd das Essen an und einem in die Augen */
  schautAm(m) {
    const o = m.g.position, setze = (st) => { const c = schwerpunkt(st); return B.set(o.x + c[0], o.y + c[1], o.z + c[2]); }; if (m.hand?.st) return setze(m.hand.st); if (m.luft?.an) { const l = m.teile.filter((x) => x.p[1] > 0.1); if (l.length) { B.set(0, 0, 0); for (const st of l) { const c = schwerpunkt(st); B.x += c[0] / l.length; B.y += c[1] / l.length; B.z += c[2] / l.length; } return B.add(o); } }
    if (this.t % 4.6 < 2.7 || !m.teile.length) return B.copy(this.welt.kamera.position); this.maul(M).sub(o); let best = null; for (const st of m.teile) { const n = Math.hypot(st.p[0] - M.x, st.p[2] - M.z); if (!best || n < best.n) best = { n, st }; } return setze(best.st);
  }
  /** Was er für ein Gesicht macht (Dackel.regen) */
  miene(dt, d, z, P, ich) {
    const t = this.t, w = this.welt, u = w.zeit - this.seit, h = this.h, o = { steil: this.steil, geht: this.v, wedelt: 0.3, maul: 0, kopfZu: 0, nick: 0, schief: 0, bettelt: 0, backen: 0, zittert: 0, flattert: 0, gehalten: d.haelt?.length > 0 }, tisch = d.tut === 'bettelt' && w.mini && this.amTisch(w.mini.z) ? w.mini : null, s = d.tut === 'bettelt' && z.sp[d.zu?.slice(2)], v = tisch?.teile ? this.schautAm(tisch) : this.ziel(d.zu, z, ich); this.riecht = !!s && fressbar(s.hand); if (this.riecht && v && !tisch && t % 3.4 < 2) v.y -= 0.42; if (v) { const p = h.vorn.position, dx = v.x - p.x, dz = v.z - p.z, l = Math.hypot(dx, dz), hoch = v.y - (p.y + HOCH + KOPF); o.kopfZu = klemme(dreh(Math.atan2(dx, dz) - this.w), -1.25, 1.25); o.nick = klemme(-Math.atan2(hoch, Math.max(0.25, l)), -0.85, 0.75); }
    if (tisch) o.nick = klemme(o.nick, -0.16, 0.6);      // das Kinn bleibt auf der Kante: Er schaut von unten herauf
    const legt = (n = 0.24, tempo = 0.75) => { o.schief = Math.sin(t * tempo) > 0 ? n : -n; };      // Er legt den Kopf schief, einmal links, einmal rechts
    switch (d.tut) {
      case 'mit': o.wedelt = 0.75; o.maul = 0.16 + 0.1 * Math.sin(t * 13); break;
      case 'bummelt': if (!v) { o.kopfZu = Math.sin(t * 0.8) * 0.5; o.nick = this.v < 0.2 ? 0.28 + 0.12 * Math.sin(t * 1.1) : 0.12; } break;
      case 'hin': o.wedelt = 0.9; break; case 'schnuppert': o.wedelt = 1; o.nick += 0.12 * Math.sin(t * 17); o.kopfZu += 0.16 * Math.sin(t * 2.6); break;
      case 'bettelt': o.bettelt = 1; o.wedelt = 0.9; legt(tisch?.hand ? 0.06 : 0.24); if (tisch?.hand?.st && v) { this.maul(A); const n = Math.hypot(v.x - A.x, v.z - A.z); o.maul = weich(0.5, 0.16, n); o.wedelt = 1.5; } else if (!tisch && this.riecht) { o.maul = 0.3 + 0.13 * Math.sin(t * 12); o.wedelt = 1.3; } this.sabbert(dt); break; case 'schaut': o.bettelt = 0.8; o.wedelt = 0.45; if (u > 3) legt(0.3, 0.5); break;
      case 'knurrt': o.bettelt = 0.7; o.zittert = 0.5; o.wedelt = 0; o.kopfZu = 1.5 * weich(0, 0.25, u) * (this.seite || 1); o.nick = 0.35; break;      // Er schaut sich nach seinem Bauch um
      case 'voll': o.backen = 0.75 * weich(0, 0.5, u); o.zittert = 0.6; o.bettelt = 0.9; o.wedelt = 0; break;
      case 'zielt': o.backen = 0.75 + 0.35 * weich(0.3, P.still, u); o.zittert = 0.3 + 0.9 * weich(0.5, P.still, u); o.bettelt = 0.5; o.wedelt = 0; o.nick -= 0.24 * weich(P.still - 0.7, P.still, u); break;
      case 'ruelpst': case 'staunt': if (this.saust || d.tut === 'ruelpst') { o.maul = 1.7; o.flattert = o.zittert = 1; o.nick = 0.02 + 0.07 * Math.sin(t * 31); o.wedelt = 0; } else { o.bettelt = 1; o.wedelt = 0; o.kopfZu = Math.sin(u * 3.4) * 0.7; o.nick = -0.1; o.maul = u > 0.75 && u < 0.9 ? 0.5 : 0; } break;
      case 'rennt': { const an = weich(0.35, 0.75, u); o.wedelt = 0; o.flattert = 0.5 * an; o.maul = 0.3 + 0.7 * an; o.bettelt = 1 - 0.5 * an; o.nick = 0.05 * Math.sin(t * 23) * an - 0.1 * an; o.kopfZu = u < 0.75 ? -1.45 * (1 - an) : -1.3 * weich(0.9, 1, Math.sin(t * 2.1)); break; }      // Zuerst schaut er, was da an ihm hängt, und unterwegs immer wieder
      case 'heim': o.wedelt = 1; break;
    }
    if (this.jault > w.zeit) { o.maul = 0.9; o.kopfZu = -1.5; o.nick = -0.2; } if (this.froh > w.zeit) { o.wedelt = 1.5; o.maul = 0.3; o.schief = Math.sin(t * 9) * 0.2; } if (this.bellt > w.zeit) o.maul = Math.sin((this.bellt - w.zeit) * 30) > 0 ? 1 : 0.1;
    const b = this.beulen.find((x) => w.zeit < x.ab + x.kaut + 0.15); if (b) { o.maul = w.zeit < b.ab + 0.08 ? 1 : 0.35 + 0.35 * Math.sin(t * 25); o.backen = Math.max(o.backen, 0.4); o.wedelt = 1.2; } return o;
  }
  /** Ihm läuft das Wasser im Maul zusammen */
  sabbert(dt) { const v = this.h.vorn; if (!(dt > 0) || !v.visible || this.auf < 0.12 || (this.tropf = (this.tropf ?? 1) - dt) > 0) return; this.tropf = Z(0.5, 1.5); this.maul(A); const s = Math.random() < 0.5 ? 1 : -1, x = A.x + Math.cos(this.w) * 0.05 * s, z = A.z - Math.sin(this.w) * 0.05 * s; this.welt.teilchen.matt.dazu({ x, y: A.y - 0.05, z, vx: 0, vy: 0, vz: 0, g: -5, boden: this.auf > 0.25 && this.welt.mini ? 0.8 : 0.01, r: 0.011, hoch: 1.5, ab: 0.9, zeit: 0.9, f: FARBE.WASSER }); }
  /** Die Leine, solange Frau Tüpfli ihn in der Hand hat: aus ihrer Hand in einem Bogen zu seinem Halsband */
  fuehrt(d, z) {
    const L = this.leine, g = Object.values(z.gaeste).find((x) => x.tuepfli), f = g && this.welt.gaeste.get(g.id), v = this.h.vorn; if (d.tut === 'heim' && f && !this.leineAn) this.leineAn = f.position.distanceTo(v.position) < 1.15 && this.seit && this.welt.zeit > this.seit + 1; const an = f && (d.tut === 'mit' || (d.tut === 'heim' && this.leineAn)) && !(g.liegt > 0) && (f.visible || f.imEck) && (v.visible || v.imEck); L.visible = !!an && v.visible; L.imEck = !!an && v.imEck; L.drueben = v.drueben; if (!an) return;
    v.updateMatrixWorld(true); this.h.kopf.localToWorld(A.set(0, 0.06, -0.06)); f.updateMatrixWorld(true); f.arme[1].localToWorld(B.set(0, -armLang(f), 0)); M.addVectors(A, B).multiplyScalar(0.5).setY(Math.min(A.y, B.y) + 0.06); const p = (u, o) => { const n = 1 - u; return o.set(n * n * B.x + 2 * n * u * M.x + u * u * A.x, n * n * B.y + 2 * n * u * M.y + u * u * A.y, n * n * B.z + 2 * n * u * M.z + u * u * A.z); };
    L.children.forEach((m, i) => { p(i / LEINE, m.position); const l = p((i + 1) / LEINE, ZUG).sub(m.position).length() || 1e-3; m.quaternion.setFromUnitVectors(HOCHAUF, ZUG.multiplyScalar(1 / l)); m.scale.set(1, l * 1.04, 1); });
  }
  /** Was ihm jemand heimlich zusteckt, fliegt in einem kleinen Bogen in sein Maul */
  werfen(dt) { const w = this.welt; for (const e of this.gibt) { const u = (w.zeit - e.ab) / e.dauer, f = w.gaeste.get(e.g); e.u = u; if (!f || u > 1.02 || !this.da) { e.m.removeFromParent(); e.m.geometry.dispose(); e.weg = true; continue; } this.maul(A); f.updateMatrixWorld(true); f.arme[1].localToWorld(B.set(0, -armLang(f), 0)); if (!e.von) { if (u < 0.35) { e.m.position.copy(B); e.m.visible = e.m.imEck = f.visible || f.imEck; e.m.visible = f.visible; e.m.imEck = !!f.imEck; continue; } e.von = B.clone(); } const v = weich(0.35, 1, u); e.m.position.lerpVectors(e.von, A, v); e.m.position.y += Math.sin(v * Math.PI) * 0.16; e.m.rotation.x += dt * 9; } if (this.gibt.some((e) => e.weg)) this.gibt = this.gibt.filter((e) => !e.weg); }

  // ---------- Was andere davon merken ----------
  /** Wer in seinem Blick steht, schaut zurück, und wer es ins Gesicht bekommt, den bläst es nach hinten */
  haltung(g, p) {
    const w = this.welt, d = w.standZ?.dackel; if (!d || !this.da) return null; if (d.tut === 'rennt' && !g.feil && !(g.liegt > 0) && w.standZ.sp[d.haelt[0]]?.raum === g.raum) { const q = w.figuren.get(d.haelt[0])?.position, a = q ? q.x - p.x : 9, b = q ? q.z - p.z : 9, n = Math.hypot(a, b); if (n < 3) return { blick: klemme(dreh(Math.atan2(a, b) - (p.w ?? g.w)), -1.2, 1.2) || 0.001, ziel: null, kopfMit: false, schaut: false, isst: false, staunt: n < 2.3, nick: 0.32 }; } if (g.tuepfli) return d.tut === 'mit' || d.tut === 'heim' ? { ziel: null } : null; if (d.zu !== 'g:' + g.id || g.feil || g.liegt > 0) return null; const t = w.zeit, u = t - this.seit, v = this.h.vorn.position, zu = klemme(dreh(Math.atan2(v.x - p.x, v.z - p.z) - (p.w ?? g.w)), -1.1, 1.1) || 0.001, y = v.y + HOCH + KOPF, tief = klemme((1.15 - y) * 0.7, -0.2, 0.6);
    if (d.tut === 'ruelpst' || (this.saust && t < this.saust.ab + this.saust.dauer)) return { blick: zu, ziel: null, kopfMit: false, staunt: true, isst: false, schaut: false, neig: 0.75, nick: 0, zittert: true, freut: false }; if (d.tut === 'zielt') return { blick: zu, ziel: null, kopfMit: false, staunt: u > 0.5, isst: false, schaut: false, nick: tief, neig: 0.12 * weich(0.6, 1.4, u) }; if (d.tut === 'schaut' && Math.hypot(v.x - p.x, v.z - p.z) < 1.5) return { blick: zu, ziel: null, kopfMit: false, schaut: false, nick: tief * weich(0, 0.6, u) }; return null;
  }
  /** Nach der Figur: der Arm, der ihm etwas zusteckt */
  nach(g, f) { const e = this.gibt.find((x) => x.g === g.id); if (e) { this.maul(A); const u = weich(0, 0.3, e.u || 0) * weich(1.02, 0.7, e.u || 0); f.getWorldPosition(B); A.x = mische(A.x, B.x, 0.35); A.z = mische(A.z, B.z, 0.35); A.y = Math.max(A.y + 0.12, 0.35); greife(f, A, u); } else if (f.dackelArm) { f.arme[1].scale.y = 1; } f.dackelArm = !!e; }
  /** Wer sich hinten festhält, liegt auf dem Bauch, den Kopf im Nacken, und lässt sich ziehen */
  haengt(f) { const v = Math.min(1, this.v / 3); f.kopf.rotation.x = -1.3 + 0.07 * v * Math.sin(this.t * 17 + 1); f.kopf.rotation.z = 0.12 * v * Math.sin(this.t * 13); for (const a of f.arme) a.rotation.set(-2.95, 0, 0); f.alles.position.z -= 1.02 * f.d.gross; f.alles.position.y += 0.02 * Math.sin(this.t * 19 + f.position.x * 3) * Math.min(1, this.v); f.alles.rotation.y = Math.sin(this.t * 5.3) * 0.1 * Math.min(1, this.v); }
  /** Ich-Sicht: Das Gesicht ist eine Armlänge hinter dem Schwanz. Liefert den Ort auf seinem Weg, oder null */
  mitfahrt(ich) { this.auge = null; const d = this.welt.standZ?.dackel, i = d?.haelt?.indexOf(ich.id) ?? -1; if (!this.da || i < 0) return null; const p = this.spur.bei(hinten(this.l, this.auf) + 0.9 + i * 0.75, {}); return p.raum === ich.raum ? (this.auge = freihalten(p.raum, p, 0.16)) : null; }      // am Anfang läge es sonst in einem Möbel oder draussen vor der Wand
  /** An wem man gerade so dicht vorbeisaust, dass man in ihm drin wäre */
  streift(p) { const a = this.auge; return !!a && Math.hypot(p.x - a.x, p.z - a.z) < 0.52; }
  /** Ich-Sicht: Er kommt einem gern nahe. Bevor die Kamera in seinem Kopf steckt, weicht sie zurück */
  weicht(k) {
    const h = this.h; if (!this.da || !h?.vorn.visible) return; A.set(0, 0.19, 0.04).applyMatrix4(h.kopf.matrixWorld); B.set(0, 0.15, 0.33).applyMatrix4(h.kopf.matrixWorld); const V = k.von, ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, u = klemme(((V.x - A.x) * ux + (V.y - A.y) * uy + (V.z - A.z) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); let x = V.x - A.x - ux * u, z = V.z - A.z - uz * u; const y = V.y - A.y - uy * u, l = Math.hypot(x, z), soll = Math.sqrt(Math.max(0, 0.36 * 0.36 - y * y)); if (l >= soll) return;
    if (l < 0.02) { x = V.x - k.nach.x; z = V.z - k.nach.z; } const n = Math.hypot(x, z) || 1, R = RAUM[this.welt.raum], nx = klemme(V.x + (x / n) * (soll - l), R.x0 + 0.12, R.x1 - 0.12) - V.x, nz = klemme(V.z + (z / n) * (soll - l), R.z0 + 0.12, R.z1 - 0.12) - V.z; V.x += nx; V.z += nz; k.nach.x += nx; k.nach.z += nz;
  }
  /** Und wo dabei sein Schwanz ist, im Bild der eigenen Hände: [x, y, z]. weit: So viel weiter schaut die grosse Kamera als die der Hände */
  griff(ich, K, weit) { const h = this.h?.schwanz; if (!h || this.welt.standZ?.dackel?.haelt?.[0] !== ich.id) return [0, -0.2, -0.5]; h.updateWorldMatrix(true, false); h.localToWorld(A.set(0, 0.17, -0.14)).applyMatrix4(K.matrixWorldInverse); if (A.z > -0.15) return [0, -0.28, -0.42]; const q = weit * klemme(-0.55 / A.z, 0, 1.6); return [klemme(A.x * q, -0.34, 0.34), klemme(A.y * q, -0.34, 0.1), klemme(A.z * (q / weit), -0.62, -0.36)]; }
  /** Wer über ihn steigt, macht einen Hüpfer. Wer auf ihm stehen bleibt, steht halt auf ihm */
  hoehe(raum, x, z) { if (!this.da || this.fest) return 0; const n = this.spur.naechster(raum, x, z, this.l + 0.1); return n && n.d < 0.55 ? 0.21 * weich(0.55, 0.12, n.d) : 0; }
  /** Liegt er gerade durch die Schwingtür? Dann bleibt sie so lange offen: 1 oder −1, je nachdem, wohin er ging */
  get offen() { if (!this.da) return 0; const L = this.spur.punkte; for (let i = L.length - 1; i > 0 && this.spur.weg - L[i][3] < this.l + 0.12; i--) if (L[i][0] !== L[i - 1][0]) return L[i][0] === 'k' ? 1 : -1; const t = vorTuer(this.raum, -0.1), a = t.x - this.p.x, b = t.z - this.p.z, n = Math.hypot(a, b); return this.v > 0.2 && n < 0.6 + this.v * 0.2 && (n < 0.3 || (a * Math.sin(this.w) + b * Math.cos(this.w)) / n > 0.86) ? (this.raum === 'k' ? -1 : 1) : 0; }
  /** Wie weit der Türflügel in diesem Raum aufstehen soll */
  tuer(r) { const o = this.offen; return o ? (r === 'k' ? o : -o) * 0.72 : 0; }

  // ---------- Was man hört ----------
  /** Ein Klang von einem Ort im Raum: in der Nähe laut, nebenan gedämpft */
  klang(name, k = 1, n = 0, o = this.hier()) { this.welt.gruss.klang(name, k, o, n); }
  /** Ist er im selben Raum, oder sieht man ihn durch die Durchreiche? */
  nahe() { return this.da && (this.raum === this.welt.raum || (!!this.p && this.welt.durch(this.raum, this.p, true) !== null)); }
  hier() { return { raum: this.raum || 's', x: this.p?.x ?? 0, z: this.p?.z ?? 0 }; }
  hinten() { const p = this.spur.bei(this.l); return p ? { raum: p.raum, x: p.x, z: p.z } : this.hier(); }
  /** Seine kleinen Füsse, das Schnuppern, das Winseln: Man hört ihn, bevor man ihn sieht */
  toene(dt, d, z, ich) {
    if (!ich || dt <= 0) return; const t = this.t; if (this.v > 0.25 && (this.klopft -= this.v * dt) < 0) { const r = this.v > 2.8; this.klopft = r ? 0.7 : 0.42; this.klang('trippelt', r ? 0.8 : 0.5); } if (d.haelt?.length && this.v > 0.8 && (this.schlurft -= dt) < 0) { this.schlurft = 0.33; this.klang('schleift', Math.min(1, this.v / 3.5), 0, this.hinten()); } if (d.tut === 'rennt' && this.v > 1.5 && this.h.hinten.visible && this.welt.teilchen.rate('zug', 13, dt)) this.welt.teilchen.puff(this.h.hinten.position.x, 0.06, this.h.hinten.position.z, 1, FARBE.HELL, 0.6);
    if (t < this.steht) return; if (d.tut === 'schnuppert') { this.steht = t + 0.75; this.klang('schnuppert', 0.8); } else if (d.tut === 'bettelt' && this.v < 0.3) { this.steht = t + Z(2.2, 4.2); this.klang('winselt', 0.55); } else if (d.tut === 'schaut' && this.v < 0.3 && this.auf < 0.3) { this.steht = t + Z(2, 3.5); this.klang('winselt', 0.6); } else this.steht = t + 0.3;
  }

  // ---------- Ereignisse ----------
  ereignis(m, stand) {
    if (!m.e.startsWith('dackel')) return; const w = this.welt, D = this.draht, z = stand.z, t = w.zeit, T = w.teilchen; if (!D?.ich || w.titel) return; const P = datenVon(z.ort).DACKEL, { ui, ton, ich } = D, sieht = this.da && this.h?.vorn.visible;
    switch (m.e) {
      case 'dackelKommt': this.leeren(); this.voraus(); this.mal = m.mal; setTimeout(() => { if (this.da) { this.bellt = w.zeit + 0.5; this.klang('bellt', 0.8); } }, 900); break;
      case 'dackelGuetzli': { const g = m.g && z.gaeste[m.g]; if (!g) break; const b = brocken.clone(), f = m.zutat ? ZUTATEN[m.zutat]?.schnitt ?? 0xb5703a : 0xb5703a; b.visible = false; w.szene.add(b); this.faerben(b, f); this.gibt.push({ g: m.g, m: b, ab: t, dauer: 0.62 }); break; }
      case 'dackelWinselt': this.klang('winselt', 0.9); break; case 'dackelHoert': this.froh = t + 0.45; setTimeout(() => { if (this.da) { this.bellt = w.zeit + 0.45; this.klang('bellt', 0.9); } }, 180); break;
      case 'dackelHapp': {
        const f = m.f && w.flugbilder.get(m.f); if (f) { w.szene.remove(f.g); w.flugbilder.delete(m.f); } this.kautBis = t + P.pause; this.beulen.push({ ab: t, kaut: P.kaut, dauer: m.dauer, gross: 0.045 + 0.06 * Math.min(1, m.m / P.bissen[3]), s: 0, jetzt: 0 }); this.klang('happ', 1); setTimeout(() => this.klang('mampft', 0.8), 110); setTimeout(() => this.klang('rumpelt', 0.6, m.dauer - P.kaut), P.kaut * 1000);
        if (this.h?.vorn.visible) { this.maul(A); T.spritzer(A.x, A.y, A.z, ZUTATEN[m.zutat]?.schnitt ?? 0xb5703a, 7, 0.7, 0.02); } if (m.wer === ich.id) this.bissen = { ab: t + P.kaut, bis: t + m.dauer + 1.1 }; if (m.sagt && z.sp[m.wer]) { ui.blase('s:' + m.wer, m.sagt, 2.2); ton.rede('koch' + z.sp[m.wer].farbe, m.sagt, z.sp[m.wer].raum, 0.5); } break;
      }
      case 'dackelPlopp': { this.soll = m.l; this.sollBis = t + 0.4; this.lv += 1.2 + m.m * 4; const o = this.hinten(); this.klang('plopp', 1, -klemme((m.l - 0.8) * 0.45, 0, 4), o); this.klang('boing', 0.5, 0, o); const h = this.h?.hinten; if (h?.visible) { T.puff(h.position.x, 0.15, h.position.z, 5, FARBE.HELL, 0.6); const p = w.schirm(h.position.x, 0.55, h.position.z); if (p && !w.mini && p.x > 40 && p.x < w.b - 40 && p.y > 60 && p.y < w.h - 20) ui.ruf('PLOPP!', 'dk-plopp', [p.x, p.y], 760); } break; }
      case 'dackelKnurrt': this.seite = Math.random() < 0.5 ? 1 : -1; this.klang('bauch', 1.1, klemme((m.l - 2) / 5, 0, 1)); break; case 'dackelGut': this.klang('puh', 0.35); break;
      case 'dackelVoll': this.klang('bauch', 1.3, 1); this.kam = null; ui.meldung('Wienerli ist voll bis oben. Er sucht jemanden.', 'warnung'); break;
      case 'dackelStill': if (this.nahe()) ui.pointe(P.still + 0.3); this.wuergt = { ab: t, dauer: P.still * 0.92, s: this.l, gross: 0 }; this.kam = null; this.klang('haaa', 0.8, P.still * 0.8); if (ton.c) for (const r of ['k', 's']) ton.hin(ton.kanal[r].musik.gain, 0, 0.03); w.feil.musikIn((P.still + 1.4) * 1000); break;
      case 'dackelRuelps': this.ruelpst(m, P, z, ich); break;
      case 'dackelDaheim': { this.saust = null; this.l = this.soll = P.kurz; this.sollBis = t + 0.4; this.lv = -3.4; this.beulen.length = 0; this.kam = null; this.klang('schnalzt', 1); this.klang('boing', 0.9); if (sieht) { const p = this.h.vorn.position; T.sterne(p.x, 0.5, p.z, 8); T.puff(p.x, 0.12, p.z, 8, FARBE.HELL, 0.9); } setTimeout(() => { if (this.da) this.klang('hicks', 1); }, 760); break; }
      case 'dackelFroh': this.froh = t + 0.9; this.klang('bellt', 0.6, 0); break; case 'dackelJault': this.jault = t + 0.55; this.klang('jault', 0.9); break;
      case 'dackelHaelt': if (m.wer === ich.id && !this.gelernt) { this.gelernt = true; ui.meldung(`Halt dich fest! ${ui.touch ? '«Loslassen»' : 'Q'} lässt wieder los.`); } this.klang('gepackt', 0.7, 0, this.hinten()); break;
      case 'dackelSchleudert': this.klang('hui', 0.9); break;
      case 'dackelRennt': { this.flog = null; const s = z.sp[m.wer]; setTimeout(() => { if (!s || this.tat !== 'rennt' || w.titel) return; if (m.wer === ich.id && w.ichSicht) ui.ruf(m.sagt, 'dk-halt', [w.b / 2, w.h * 0.27], 1500); else ui.blase('s:' + m.wer, m.sagt, 2.4); ton.rede('koch' + s.farbe, m.sagt, s.raum, 1); }, (m.in + 0.45) * 1000); break; }
      case 'dackelBremst': this.flog = m.wer.length ? { wer: m.wer[0], bis: t + 1.8 } : null; this.klang('rutsch', 0.8); setTimeout(() => { if (this.da && !w.titel) { this.bellt = w.zeit + 0.5; this.klang('bellt', 0.8); } }, 1100); break; case 'dackelHeim': this.klang('bellt', 0.7); this.bellt = t + 0.5; break;
      case 'dackelMeter': ton.klang('geld', 0.9); break;
    }
  }
  /** Das Netz ist klein und wird geteilt, darum bekommt jeder Brocken seine Farbe über eine eigene Kopie der Ecken */
  faerben(m, hex) { const g = m.geometry.clone(), c = g.attributes.color, f = FARBE.HELL.clone().setHex(hex); for (let i = 0; i < c.count; i++) c.setXYZ(i, f.r, f.g, f.b); m.geometry = g; }
  /** BÜÄÄRPS */
  ruelpst(m, P, z, ich) {
    const w = this.welt, D = this.draht, T = w.teilchen, t = w.zeit, n = klemme((m.l - 1.8) / 5, 0, 1), hier = m.raum === w.raum || w.durch(m.raum, m, true) !== null; if (hier) D.ui.pointe(2); this.saust = { ab: t, dauer: m.dauer, von: this.l }; this.wuergt = null; this.klang('ruelps', 1.3, n); this.klang('saust', 0.8, m.dauer, this.hinten());
    D.ui.ruf('B' + 'Ü' + 'Ä'.repeat(2 + Math.round(n * 5)) + 'RPS!', 'dk-ruelps', [w.b / 2, w.h * 0.77], 1300 + n * 900); if (w.raum === m.raum || hier) w.wackel = Math.max(w.wackel, 0.9 + n * 0.5); for (const [id, f] of w.gaeste) { const g = z.gaeste[id]; if (g && !g.tuepfli && !g.feil && g.raum === m.raum) f.staunBis = t + 1.8 + Math.random(); }
    if (!this.h || !(this.h.vorn.visible || this.h.vorn.imEck)) return; const s = this.h.vorn.imEck ? null : this.maul(A); if (!s) return; for (let i = 0; i < 26 + n * 22; i++) { const a = m.w + Z(-0.32, 0.32), v = Z(1.6, 5.2 + n * 2.5), y = Z(-0.12, 0.3); T.matt.dazu({ x: s.x, y: s.y, z: s.z, vx: Math.sin(a) * v, vy: y * v, vz: Math.cos(a) * v, brems: 2.6, r: Z(0.03, 0.085), waechst: 2.2, ab: 0.35, zeit: Z(0.45, 1.05 + n * 0.4), f: DUNST[i % 3] }); }
  }

  // ---------- Das kleine Bild ----------
  /** So weit steht er gerade verschoben auf der Bühne (null: gar nicht) */
  versatz() { const w = this.welt, r = this.raum; if (this.blick === 'schlitten') return null; const a = this.art(r); return a === 'hinaus' ? w.eckbild.versatz(r) : a === 'durch' && this.kopf ? w.durch(r, this.kopf, true) : null; }
  /** Sieht man diesen Ort durch die Öffnung der Durchreiche, oder ist die Wand davor? */
  offenDa(p) { const w = this.welt, D = PLAN.DURCH, K = w.kamera.position, u = ((w.raum === 'k' ? D.k : D.s) - K[D.a]) / (p[D.a] - K[D.a] || 1e-6), b = K[D.b] + (p[D.b] - K[D.b]) * u, y = K.y + (p.y - K.y) * u; return u > 0 && u < 1 && b > D.offen[0] && b < D.offen[1] && y > D.y[0] && y < D.y[1]; }
  /** Sieht man seinen Kopf gerade im grossen Bild? */
  gesehen() { const w = this.welt, v = this.h.vorn; if (w.mini || !v.visible || (v.drueben && !w.ichSicht)) return false; M.copy(v.position); M.y += HOCH + KOPF; if (v.drueben && !this.offenDa(M)) return false; const p = w.schirm(M.x, M.y, M.z), r = Math.min(60, w.b * 0.08); return !!p && p.x > r && p.x < w.b - r && p.y > 10 && p.y < w.h - 40; }
  /** Was es gerade zu sehen gibt: [was darunter steht, wo die Kamera steht], oder null */
  gibtsWas(d, z, P) {
    const u = this.welt.zeit - this.seit, wen = d.zu && (d.zu[0] === 's' ? z.sp : z.gaeste)[d.zu.slice(2)]?.name, m = meterText(meter(z, d.l)); switch (d.tut) {
      case 'mit': { const s = this.sieSteht ? this.welt.zeit - this.sieSteht : -1, l = this.mal ? ['beide', 2.5, 'schild', 3.9, 'beide'] : ['beide', 2.5, 'schild', 5, 'gesicht', 6.5, 'beide']; if (s < 0.1) return null; let i = 0; while (i < l.length - 1 && s > l[i + 1]) i += 2; return [`${P.frau} bringt ${P.name}`, l[i]]; }      // Zu jedem Satz gehört ein Schnitt (BRINGT in den Regeln)
      case 'voll': return [`${P.name}: ${m} Meter, bis oben voll`, u < 0.9 + this.l * FLUG ? 'laenge' : 'gesicht']; case 'zielt': return [wen ? `${P.name} und ${wen}` : P.name, 'gesichter']; case 'ruelpst': return ['BÜÄÄRPS!', 'wumm'];
      case 'staunt': return [`${P.name} ist wieder der Alte`, 'klein']; case 'heim': { if (!this.leineAn) return null; this.ab1 ||= this.welt.zeit; return [`${P.name}: ${m} Meter`, this.welt.zeit < this.ab1 + 0.9 + this.l * FLUG ? 'laenge' : 'beide']; }
    } return null;
  }
  /** Hinten hängt jemand, und es geht quer durchs Lokal: Man sieht ihn von vorne, wie er am Boden mitrutscht. Das sehen alle, auch er selbst, und auch noch, wie der Hund bremst und er nicht */
  schlitten(d, z, P) { const F = this.flog, name = (id) => z.sp[id]?.name; if (F && this.welt.zeit < F.bis && z.sp[F.wer]) return [`${P.name} bremst. ${name(F.wer)} nicht.`, 'schlitten', F.wer]; const l = d.haelt.filter(name); return d.tut === 'rennt' && l.length ? [`${l.map(name).join(' und ')} ${l.length > 1 ? 'hängen' : 'hängt'} an ${P.name}`, 'schlitten', l[0]] : null; }
  /** Wer ihm eben etwas gegeben hat, steht vor seiner Schnauze und sieht nicht, was hinten geschieht: dem Bissen nach, bis es PLOPP macht und er länger ist */
  waechst(d, z, P) { const F = this.bissen, t = this.welt.zeit; return F && t > F.ab && t < F.bis && HUNGRIG.includes(d.tut) ? [`${P.name}: ${meterText(meter(z, this.soll))} Meter`, 'bissen'] : null; }
  /** Sieht man diesen Koch gerade im grossen Bild? */
  siehtKoch(id) { const w = this.welt, f = w.figuren.get(id), ich = this.draht?.ich; return !!f && !(id === ich?.id && w.ichSicht) && w.eckbild.gesehen(id, f) && (!f.drueben || this.offenDa(M.copy(f.position).setY(f.position.y + 0.35))); }
  /** Sieht man gut, wie er hinten länger wird? */
  siehtEnde() { const w = this.welt, h = this.h.hinten, p = !w.mini && h.visible && !h.drueben && w.schirm(h.position.x, 0.25, h.position.z), r = w.ichSicht ? 0.16 : 0.03; return !!p && p.x > w.b * r && p.x < w.b * (1 - r) && p.y > w.h * 0.12 && p.y < w.h * 0.8; }
  /** Wer ihn sieht, braucht kein zweites Bild, ausser für seine ganze Länge: Die sieht man nie von selbst */
  ecke(d, z, P) {
    const w = this.welt, E = w.eckbild, was = z.phase === 'abend' && (this.schlitten(d, z, P) || this.gibtsWas(d, z, P) || this.waechst(d, z, P)), art = was && was[1], da = E.an?.g === 'dackel', ich = d.zu === 's:' + this.draht?.ich?.id, sieht = was && (art === 'schlitten' ? this.siehtKoch(was[2]) : art === 'bissen' ? this.siehtEnde() : art !== 'laenge' && !(ich && d.tut === 'ruelpst') && this.gesehen()); if (!was || (da && sieht && w.zeit > this.zeigtBis)) { if (da) E.weg(); return; }
    if (!da) { if (sieht || !E.einzeln('dackel', was[0], (K, dt) => this.kamera(K, dt))) return; this.kam = null; this.zeigtBis = w.zeit + 1.2; } else if (E.schrift.textContent !== was[0]) E.schrift.textContent = was[0];
    // Wo er ist: hier, draussen vor der Durchreiche (dann rückt der ganze Saal ins Bild), drinnen am Pass vor einem Gast (dann durch die Öffnung), sonst einfach nebenan
    const mit = art === 'schlitten', r = mit ? z.sp[was[2]].raum : this.raum, L = PLAN.DURCH, amPass = !!L && !mit && r === 'k' && w.raum === 's' && d.zu?.[0] === 'g'; this.schau = mit ? was[2] : null; E.an.hinaus = !!L && !mit && r === 's' && w.raum === 'k'; E.an.fern = r === w.raum || E.an.hinaus || amPass ? null : r; E.an.bis = w.zeit + 0.35; this.blick = was[1];
  }
  /** Der beste Platz für die Kamera rund um den Ort o: so weit weg, wie es geht (höchstens weit), nahe bei einer der gewünschten Richtungen, nicht in einem Möbel, und nichts und niemand davor. ausser: wer gerade im Bild sein soll */
  platz(o, weit, richtungen, raum, [sx, sz], ausser = []) {
    const w = this.welt, Q = RAUM[raum], voll = (x, z) => HINDERNISSE[raum].eckig.some(([a, b, c, e]) => x - sx > a - 0.08 && x - sx < c + 0.08 && z - sz > b - 0.08 && z - sz < e + 0.08), selbst = w.ichSicht && w.raum === raum && w.figuren.get(this.draht?.ich?.id), leute = [...w.gaeste.values(), ...w.figuren.values()].filter((f) => (f.visible || f.imEck || (f === selbst && f.imRaum)) && !ausser.includes(f)); let best = null;
    for (const r of richtungen) for (const q of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
      const a = r + q, x = klemme(o.x + Math.sin(a) * weit, Q.x0 + sx + 0.2, Q.x1 + sx - 0.2), z = klemme(o.z + Math.cos(a) * weit, Q.z0 + sz + 0.2, Q.z1 + sz - 0.2), l = Math.hypot(x - o.x, z - o.z); let n = Math.min(weit, l) - Math.abs(q) * 0.3 - (voll(x, z) ? 1 : 0); for (let i = 1; i < 6; i++) if (voll(o.x + ((x - o.x) * i) / 6, o.z + ((z - o.z) * i) / 6)) { n -= 0.7; break; }
      for (const f of leute) { const p = f.position, u = klemme(((p.x - o.x) * (x - o.x) + (p.z - o.z) * (z - o.z)) / (l * l || 1), 0.15, 1); if (Math.hypot(o.x + (x - o.x) * u - p.x, o.z + (z - o.z) * u - p.z) < 0.34) { n -= 0.6; break; } } if (!best || n > best.n + 0.02) best = { n, x, z };
    } return best;
  }
  /** Einen Meter vor ihm und seitlich daneben, aber nicht in einem Möbel: Im engen Wagen an der Chilbi sah man sonst nur Schranktüren. Ist auf einer Seite zu wenig Platz, geht sie auf die andere */
  schraegVor(raum, R, p, a, b) {
    const C = this.kam, voll = (x, z) => HINDERNISSE[raum].eckig.some(([u, v, c, e]) => x > u && x < c && z > v && z < e), S = [C.seite || 1, -(C.seite || 1)].map((k) => { const x = p.x + a + b * 0.95 * k, z = p.z + b - a * 0.95 * k, q = freihalten(raum, { x: klemme(x, R.x0 + 0.3, R.x1 - 0.3), z: klemme(z, R.z0 + 0.3, R.z1 - 0.3) }, 0.16); let n = Math.hypot(q.x - x, q.z - z); for (let i = 1; i < 5; i++) if (voll(p.x + ((q.x - p.x) * i) / 5, p.z + ((q.z - p.z) * i) / 5)) n += 0.4; return { ...q, k, n }; }), q = S[0].n > S[1].n + 0.35 ? S[1] : S[0]; C.seite = q.k; return q;
  }
  /** Wo die zweite Kamera steht: vor den beiden, beim Schild, dicht vor seinem Gesicht, den ganzen Hund entlang, oder so, dass man zwei Gesichter von der Seite sieht */
  kamera(K, dt) {
    const w = this.welt, schau = this.blick === 'schlitten' && this.schau && this.stand.orte.sp.get(this.schau), raum = schau ? schau.raum : this.raum, v = this.h.vorn.position, t = w.zeit, L = PLAN.DURCH, sh = this.versatz() || 0, s = [L?.a === 'x' ? sh : 0, L?.a === 'z' ? sh : 0]; if (!this.kam || this.kam.art !== this.blick || this.kam.raum !== raum || this.kam.sh !== sh) this.kam = { art: this.blick, raum, sh, ab: t, neu: true };
    const C = this.kam, fx = Math.sin(this.w), fz = Math.cos(this.w), quer = (x, z) => [Math.atan2(z, -x), Math.atan2(-z, x)], hin = (weit, richtungen, hoch, ausser) => { const p = this.platz(A, weit, richtungen, raum, s, ausser), l = Math.hypot(p.x - A.x, p.z - A.z); C.a ??= Math.atan2(p.x - A.x, p.z - A.z); C.weit ??= l; B.set(A.x + Math.sin(C.a) * C.weit, hoch, A.z + Math.cos(C.a) * C.weit); }; let fov = 46;
    if (this.blick === 'schild') { A.set(v.x - fx * 0.2, 0.3, v.z - fz * 0.2); hin(0.88, quer(fx, fz), 0.52); }
    else if (this.blick === 'gesicht') { A.set(v.x + fx * 0.16, HOCH + KOPF + v.y - 0.03, v.z + fz * 0.16); hin(0.82, [this.w], 0.98 + v.y); fov = 40; }
    else if (this.blick === 'beide') { const g = [...w.gaeste].find(([id]) => w.standZ?.gaeste[id]?.tuepfli)?.[1], p = g?.position || v; A.set(mische(p.x, v.x, 0.5), 0.76, mische(p.z, v.z, 0.5)); hin(2.25, quer(v.x - p.x, v.z - p.z), 1.1, [g]); }
    else if (this.blick === 'schlitten' && schau) {      // Knapp über dem Boden vor ihm her, dem Blick des Kochs entgegen: Dahinter saust das Lokal davon. Lässt der Hund los, bleibt sie stehen und schaut ihm nach
      const p = this.stand.ort(schau), a = Math.sin(p.w), b = Math.cos(p.w), R = RAUM[raum], C0 = C.neu || !C.platz; if (this.flog) { if (C.flog !== this.flog) { C.flog = this.flog; C.neu = true; const wo = [1, -1].map((k) => [klemme(p.x + a * 1.5 + b * 1.9 * k, R.x0 + 0.3, R.x1 - 0.3), klemme(p.z + b * 1.5 - a * 1.9 * k, R.z0 + 0.3, R.z1 - 0.3), k]), weit = (q) => Math.abs((q[0] - p.x) * b - (q[1] - p.z) * a), q = weit(wo[0]) >= weit(wo[1]) ? wo[0] : wo[1]; (C.platz ||= new Vector3()).set(q[0], 1.05, q[1]); } A.set(p.x, 0.45 + (p.y || 0) * 0.7, p.z); B.copy(C.platz); fov = 60; } else { A.set(p.x - a * 0.3, 0.4, p.z - b * 0.3); const q = this.schraegVor(raum, R, p, a, b); B.set(q.x, 0.8, q.z); if (C0) C.neu = true; (C.platz ||= new Vector3()).copy(B); fov = 54; } C.hart = 13;
    }
    else if (this.blick === 'bissen') {      // Hinter der Beule her bis zum Schwanz
      if (C.ende === undefined || Math.abs(C.lang - this.l) > 0.02) { let l = this.l; while (l > 0.3 && this.spur.bei(l).raum !== raum) l -= 0.2; C.ende = l; C.lang = this.l; } const b = this.beulen.reduce((x, y) => (y.jetzt > 0.004 && y.s > x ? y.s : x), 0), u = (C.u = Math.max(C.u || 0, Math.min(b || (t > this.bissen.bis - 1.4 ? C.ende : 0), C.ende))), h = this.boden(u - 1.15), a = this.boden(Math.min(C.ende, u + 0.1)), R = RAUM[raum];
      B.set(klemme(h.x, R.x0 + s[0] + 0.35, R.x1 + s[0] - 0.35), 1.42 + v.y * 0.5, klemme(h.z, R.z0 + s[1] + 0.35, R.z1 + s[1] - 0.35)); A.set(a.x, 0.16, a.z); fov = 54;
    }
    else if (this.blick === 'klein') { A.set(v.x - fx * 0.1, 0.36, v.z - fz * 0.1); hin(1.15, [this.w + 0.75, this.w - 0.75], 0.72); }
    else if (this.blick === 'laenge') {      // Wie eine Drohne: von hinten über den ganzen Leib bis zum Kopf, um jede Ecke. Von oben, denn er liegt um die Möbel herum
      if (C.ende === undefined || C.lang < this.l - 0.3) { let l = this.l; while (l > 0.3 && this.spur.bei(l).raum !== raum) l -= 0.2; C.ende = l; C.lang = this.l; } const u = C.ende * (1 - weich(0.1, 0.6 + C.ende * FLUG, t - C.ab)), h = this.boden(Math.min(C.ende, u + 0.5)), a = this.boden(Math.max(0, u - 0.8)), oben = weich(0.9, 0, u);
      B.set(klemme(h.x - h.tx * 0.5, RAUM[raum].x0 + s[0] + 0.45, RAUM[raum].x1 + s[0] - 0.45), 1.72 + v.y * 0.4 * oben, klemme(h.z - h.tz * 0.5, RAUM[raum].z0 + s[1] + 0.45, RAUM[raum].z1 + s[1] - 0.45)); A.set(a.x, 0.15 + (v.y + 0.3) * oben, a.z); fov = 60;
    } else {
      const wen = w.standZ?.dackel?.zu, zu = this.ziel(wen, w.standZ, this.draht.ich), kx = v.x + fx * 0.16, ky = v.y + HOCH + KOPF, kz = v.z + fz * 0.16; if (zu) (C.fest ||= zu.clone()).lerp(zu, 0.1); if (C.fest) M.copy(C.fest); else M.set(kx + fx * 0.8, ky, kz + fz * 0.8); const dx = M.x - kx, dz = M.z - kz, l = Math.hypot(dx, dz) || 1, luke = !!L && raum === 'k' && wen?.[0] === 'g', wumm = this.blick === 'wumm' && !luke, weit = (0.95 + l * 0.75) * (wumm ? 1.45 : 1); A.set((kx + M.x) / 2, (ky + M.y) / 2 - (wumm ? 0.25 : 0.08), (kz + M.z) / 2); if (wumm) { C.von ??= A.clone().add(ZUG.set((dx / l) * 0.55, -0.12, (dz / l) * 0.55)); A.copy(C.von); }      // Beim Rülpser steht die Kamera still und weiter weg: Es bläst einen ja um
      if (luke) { C.seite ??= A[L.b] < (L.offen[0] + L.offen[1]) / 2 ? 1 : -1; B.copy(A); B[L.b] += C.seite * weit; B[L.a] = w.raum === 'k' ? L.k - L.vor * 0.34 : L.s + L.vor * 0.5; B.y = 1.42; } else { hin(weit, wumm && t < (this.zuletzt?.bis || 0) ? [this.zuletzt.a] : quer(dx, dz), A.y + (wumm ? 0.45 : 0.2), [(wen?.[0] === 's' ? w.figuren : w.gaeste).get(wen?.slice(2))]); this.zuletzt = { a: C.a, bis: t + 0.3 }; } fov = 50;
    }
    const z = C.neu ? 1 : 1 - Math.exp(-dt * (C.hart || (this.blick === 'laenge' || this.blick === 'bissen' ? 7 : 5))); C.neu = false; this.kVon.lerp(B, z); this.kNach.lerp(A, z); K.position.copy(this.kVon); if (Math.abs(K.fov - fov) > 0.1) { K.fov = fov; K.updateProjectionMatrix(); } K.lookAt(this.kNach); K.updateMatrixWorld();
  }
}
