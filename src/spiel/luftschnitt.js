// Hochwerfen und in der Luft schneiden, soweit man es selber sieht, hört und lenkt (minispiele.js mischt es ins Schneiden). Gerechnet wird in luft.js, was die andern davon sehen, zeigt luftbild.js, und was davonsegelt, fliegt in der Küche weiter (src/gemeinsam/luft.js). Zahlen: LUFT in daten.js.
//
// Aus Versehen: Wer mit Schwung danebenhaut und nur Holz trifft, dem springt alles hoch. Mit Absicht: Leertaste oder Knopf halten holt aus, loslassen wirft. Solange etwas in der Luft ist, schneidet jeder Strich, was er im Bild kreuzt.
// Es ist nie Pflicht und bringt nichts ein: kein Zähler, kein Lob, kein Pfeil dorthin. Wer lieber ruhig auf dem Brett schneidet, ist genauso schnell.
import { Matrix4, Vector3 } from 'three';
import { Luft } from './luft.js';
import { ZUTATEN } from '../gemeinsam/daten.js';
import { datenVon, regeln } from '../gemeinsam/orte/index.js';

const R4 = (x) => Math.round(x * 10000) / 10000, klemm = (x, a, b) => Math.max(a, Math.min(b, x)), eins = (l) => l[Math.floor(Math.random() * l.length)], neueNr = () => 1000000 + Math.floor(Math.random() * 2000000000);
const M4 = new Matrix4(), VX = new Vector3(), VY = new Vector3(), VZ = new Vector3(), quer = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], einheit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

export const LUFTSCHNITT = {
  luftAnfang() {
    const z = this.stand.z; Object.assign(this, { luft: null, holt: 0, sicht: 0, gipfel: 0, mittel: 0, geteilte: 0, offen: false, schwung: 0, zeigt: [1, 0], klick: 0 }); if (!regeln(z.ort).luft) return;
    const L = (this.L = datenVon(z.ort).LUFT), leute = Object.values(z.sp).filter((s) => s.da).length;
    this.luft = new Luft({ P: this.welten, teile: this.teile, rahmen: this.rahmen, wand: this.wand, L, hoechstens: L.weg[leute > 1 ? 1 : 0], neueNr, strahlVon: (x, y) => this.strahlVon(x, y), geteilt: (...a) => this.luftGeteilt(...a), prallt: (st, voll) => this.luftPrallt(voll), gleich: () => this.offen && this.meldeSchnitt(), davon: (...a) => this.luftDavon(...a), gesicht: (st) => { this.sende({ t: 'verpasst', i: st.i }); this.welt.wackel = Math.max(this.welt.wackel, 0.9); }, gelandet: () => this.luftGelandet() });
    this.gelernt = this.welt.draht.ladenLassen('luftGelernt', 0); this.luft.geduld = this.gelernt < 2 ? 2.4 : 1; this.luft.finger = this.ui.touch; this.ui.knopf('Hochwerfen', { halten: (an) => this.ausholen(an) });
  },

  // ---------- Hinauf ----------
  ausholen(an) { if (an) { if (!this.holt && !this.luft.an && this.teile.length) this.holt = 0.001; return; } if (!this.holt) return; const k = Math.min(1, this.holt); this.holt = 0; this.ui.kraft(0); this.hochwerfen(k, null, true); },
  /** Kurz gedrückt ist die Leertaste ein gewöhnlicher Schnitt, gehalten holt sie aus */
  leertaste(an) {
    if (an) { this.leerSeit = this.zeit; this.ausholen(true); return; } if (this.luft.an || this.zeit - (this.leerSeit ?? -9) >= this.L.kurz) { this.ausholen(false); return; }
    this.holt = 0; this.ui.kraft(0); this.hacken(0.45);
  },
  /** k: 0 bis 1. von: [x, z], dort ist die Klinge aufs Holz geknallt. absicht: Er wollte das */
  hochwerfen(k, von = null, absicht = false) {
    if (!this.luft?.hoch(k, von)) return false; if (this.werkzeug === 'hand') this.ui.werkzeugSetzen('messer'); this.hand = null; if (this.gedrueckt) { this.gedrueckt = false; this.luft.zeiger('runter', ...this.maus); }
    if (this.gelernt < 2 && this.zeit > (this.rief ?? -9)) { this.ui.ruf('Jetzt schneiden!', 'lu'); this.rief = this.zeit + 0.6; } this.bewegt = true; this.ton.dumpf(true); this.ton.klang('klopf', 0.7 + k * 0.3); this.ton.klang('wusch', 0.5 + k * 0.5); this.welt.wackel = Math.max(this.welt.wackel, 0.25 + k * 0.4); this.sende({ t: 'hoch', k: R4(k), ...(absicht ? { absicht: 1 } : {}) }); return true;
  },

  /** «Hepp!»: Ein Kollege hat etwas herübergeworfen (hepp.js), und hier kommt es an. m: das Ereignis */
  zugeworfen(m) {
    const neu = this.luft ? m.teile.filter((t) => !this.teile.some((x) => x.i === t.i)).map((t) => ({ ...t, p: [...t.p], q: [...t.q], s: [...t.s], b: [...t.b] })) : []; if (!neu.length) return;
    this.teile.push(...neu); this.luft.herein(neu, m.r, this.vorn, m.hinten); if (this.holt) { this.holt = 0; this.ui.kraft(0); } if (this.werkzeug === 'hand') this.ui.werkzeugSetzen('messer'); this.hand = null; this.danach = null; if (this.gedrueckt) { this.gedrueckt = false; this.luft.zeiger('runter', ...this.maus); }
    this.bewegt = this.zeigen = true; this.ton.dumpf(true); this.ton.klang('hui', 0.9); if (this.gelernt < 2) { this.ui.ruf('Jetzt schneiden!', 'lu'); this.rief = this.zeit + 0.6; }
  },

  // ---------- Schneiden ----------
  luftZeiger(art, px, py, e) {
    const finger = (this.luft.finger = e?.pointerType === 'touch'), breit = this.L.breit[finger ? 1 : 0], dx = px - this.maus[0], dy = py - this.maus[1], l = Math.hypot(dx, dy), S = this.luft.zug; if (l > 3) { const x = this.zeigt[0] * 0.5 + dx / l, y = this.zeigt[1] * 0.5 + dy / l, q = Math.hypot(x, y); if (q > 0.1) this.zeigt = [x / q, y / q]; } this.maus = [px, py];
    if (art === 'hoch' && S && S.weit + l < 8) { this.klick = 0.0001; this.luft.hieb(px, py, this.zeigt, breit); return; } this.luft.zeiger(art, px, py, breit);      // nur geklickt: Auf dem Brett schneidet das ja auch
  },
  luftGeteilt(st, ort, n) { if (n === 1 && this.gelernt < 2) this.welt.draht.merken('luftGelernt', ++this.gelernt); this.geteilte++; this.offen = this.zeigen = true; this.ton.klang('hack', 0.9, null, n - 1); const g = this.g.position; this.welt.teilchen.spritzer(g.x + ort[0], g.y + ort[1], g.z + ort[2], ZUTATEN[st.z].schnitt ?? 0xf3e3a4, 6, 0.6, g.y); },
  luftPrallt(voll) { this.ton.klang('klopf', 0.6); if (voll && this.luft.an && !this.luft.an.voll) { this.luft.an.voll = true; this.ui.ruf('Das Brett ist voll!', 'schlecht lu'); } },
  luftDavon(st, ort, v) { if (this.hand?.st === st) this.hand = null; this.bild.h.weg(st.i); this.sende({ t: 'weg', i: st.i, p: ort.map(R4), v: v.map(R4) }); this.ton.klang('hui', 0.6); if (this.zeit - (this.rief ?? -9) > 0.5) { this.rief = this.zeit; this.ui.ruf(eins(datenVon(this.stand.z.ort).SPRUNG.ruft), 'schlecht lu'); } },
  luftGelandet() { this.ton.dumpf(false); if (this.offen) this.meldeSchnitt(); this.bewegt = true; this.bild.h.zeige(this.teile); this.zeigen = false; this.ton.klang('legt', 0.4); this.zaehle(); },
  /** Neue Formen müssen beim Server sein, bevor eines der Stücke davonfliegt: Sonst kennt er es nicht. oben: Es liegt noch nicht */
  meldeSchnitt() { this.offen = false; this.melden({ luft: this.geteilte, ...(this.luft.an ? { oben: 1 } : {}) }, true); this.geteilte = 0; for (const t of this.teile) delete t.von; },

  // ---------- je Bild ----------
  luftSchritt(dt) {
    if (this.holt) { this.holt += dt / this.L.holt; if (this.holt > this.L.kurz / this.L.holt) this.ui.kraft(Math.min(1, this.holt)); } if (!this.luft?.an) { this.sicht += (0 - this.sicht) * Math.min(1, dt * 7); return; }
    let hoch = 0.15, summe = 0; for (const { b } of this.welten.koerper.values()) { const y = b.worldCom().y; hoch = Math.max(hoch, y); summe += y; } const u = Math.min(1, dt * 7);
    this.gipfel += (hoch - this.gipfel) * u; this.mittel += (summe / Math.max(1, this.teile.length) - this.mittel) * u; this.sicht += ((this.luft.oben ? 1 : 0) - this.sicht) * Math.min(1, dt * 9);
    if (this.zeigen) { this.zeigen = false; this.bild.h.zeige(this.teile); } if (this.sendeUhr > this.L.meldet) { if (this.offen) this.meldeSchnitt(); else this.melden({ oben: 1 }); }
  },
  /** Solange etwas oben ist, geht das Bild mit: Es weicht zurück und schaut flacher */
  luftKamera(k, sonst) {
    const u = this.sicht; if (!(u > 0.001)) { sonst(); return; } const n = this.neigung, m = this.mitte, w = this.weit; this.neigung = n - 0.42 * u; this.mitte = [m[0], m[1] + Math.max(0.14, this.mittel * 0.8) * u, m[2]]; this.weit = [w[0] + 0.12 * u, w[1] + (0.12 + Math.min(1.2, this.gipfel) * 0.55) * u]; sonst(); this.neigung = n; this.mitte = m; this.weit = w; k.hart = 12; k.nah = Math.max(0.1, k.nah - 0.25 * u);
  },
  /** Das Messer schwingt mit dem Finger durch die Luft, so weit weg wie die Stücke, die gerade unter ihm sind: Schneide voraus, Spitze vom Gesicht weg */
  luftMesser(dt) {
    const S = this.luft.zug, [o, r0] = this.strahlVon(...this.maus); let t = 0, n = 0; for (const { b } of this.welten.koerper.values()) { const c = b.worldCom(), d = [c.x - o[0], c.y - o[1], c.z - o[2]], l = d[0] * r0[0] + d[1] * r0[1] + d[2] * r0[2], g = 1 / (0.01 + Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - l * l)); t += l * g; n += g; }
    const ziel = Math.max(0.4, n ? t / n : 1); this.tief = this.tief ? this.tief + (ziel - this.tief) * Math.min(1, dt * 14) : ziel; const tief = (px, py) => { const [, r] = this.strahlVon(px, py); return [[o[0] + r[0] * this.tief, o[1] + r[1] * this.tief, o[2] + r[2] * this.tief], r]; };
    const [p, r] = tief(...this.maus), v = (this.zieht ||= [this.rechts[0], 0, this.rechts[1]]); if (S?.r) { const [q] = tief(this.maus[0] + S.r[0] * 12, this.maus[1] + S.r[1] * 12), d = einheit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), u = Math.min(1, dt * 30); for (let i = 0; i < 3; i++) v[i] += (d[i] - v[i]) * u; }
    if (this.klick) { this.klick += dt * 7; const h = Math.sin(this.klick * Math.PI) * 0.09, [q] = tief(this.maus[0] + this.zeigt[0] * 12, this.maus[1] + this.zeigt[1] * 12), d = einheit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]); for (let i = 0; i < 3; i++) { v[i] = d[i]; p[i] += d[i] * h; } if (this.klick >= 1) this.klick = 0; }      // ein kurzer Hieb
    const T = einheit([r[0] * 0.8 - v[0] * 0.35, r[1] * 0.8 - v[1] * 0.35 + 0.3, r[2] * 0.8 - v[2] * 0.35]), vt = v[0] * T[0] + v[1] * T[1] + v[2] * T[2], E = einheit([v[0] - vt * T[0], v[1] - vt * T[1], v[2] - vt * T[2]]), X = T.map((x) => -x), Y = E.map((x) => -x);      // T: zur Spitze, E: dorthin zeigt die Schneide
    M4.makeBasis(VX.fromArray(X), VY.fromArray(Y), VZ.fromArray(quer(X, Y))); this.mGruppe.quaternion.setFromRotationMatrix(M4); this.mGruppe.position.fromArray(p); this.messer.rotation.set(0, 0, 0);
  },
  /** Aufgehört, solange etwas fliegt: Die Küche legt es tief (nochOben in src/gemeinsam/luft.js), und ein Browser lässt es fertig fallen */
  luftEnde() { this.holt = 0; if (!this.luft?.an) return; this.luft.schluss(); this.ton.dumpf(false); for (const e of document.querySelectorAll('#rufe .lu')) e.remove(); },
};
