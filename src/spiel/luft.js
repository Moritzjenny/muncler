// Hochwerfen und in der Luft schneiden: die Rechnung. Ohne Bild und Oberfläche, damit man sie auch in Node prüfen kann (test/luft.test.mjs). Was man davon sieht und hört: luftschnitt.js. Zahlen: LUFT in daten.js.
//
// Auf dem Brett schneidet die Klinge senkrecht nach unten. In der Luft gilt genau der Strich, den man im Bild zieht: Geteilt wird in der Ebene durch das Auge und durch die zwei Punkte, an denen der Strich ins Stück hinein- und wieder herausging.
// Beide Punkte merkt sich das Stück selbst. So sitzt der Schnitt dort, wo man ihn gesehen hat, auch wenn es inzwischen weitergeflogen ist.
// Solange man schneidet, vergeht über dem Brett die Zeit langsamer (mass in physik.js), mit jedem Treffer etwas weniger langsam. Jeder Schnitt stösst die Hälften auseinander, je kleiner sie werden, desto weiter: Wer immer noch einen Strich wagt, dem segelt etwas davon.
// Grundregel: Wer nur hochwirft und nicht schneidet, verliert nie etwas. Erst der erste Treffer öffnet den Zaun rund ums Brett (obenAuf), und sind ein paar Stücke weg, geht er wieder zu.
import { koerper, strahl, zerteilen, drehe, dreheZurueck, ecken, MAX_SCHNITTE } from '../gemeinsam/form.js';
import { MAX_TEILE } from '../gemeinsam/aktionen.js';
import { WELT } from './physik.js';

const Z = (a, b) => a + Math.random() * (b - a), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), zwischen = ([a, b], u) => a + (b - a) * u;
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lang = (a) => Math.hypot(a[0], a[1], a[2]);
/** Die Mitte eines Stücks. st.p ist nur der Ursprung der ganzen Zutat: Bei einer Scheibe vom Rand liegt er weit daneben */
export const schwerpunkt = (st) => { const m = drehe(st.q, koerper(st).mitte); return [st.p[0] + m[0], st.p[1] + m[1], st.p[2] + m[2]]; };
/** So weit reicht es von seiner Mitte weg */
const reicht = (st) => { const k = koerper(st); if (k.umkreis === undefined) { const E = ecken(k); let r = 0; for (let i = 0; i < E.length; i += 3) r = Math.max(r, Math.hypot(E[i] - k.mitte[0], E[i + 1] - k.mitte[1], E[i + 2] - k.mitte[2])); k.umkreis = r; } return k.umkreis; };

export class Luft {
  /**
   * P: die Physik des Bretts. teile: die Stücke, dieselbe Liste wie im Minispiel. rahmen: [[x0, x1], [z0, z1]], so weit sieht man. L: LUFT. hoechstens: so viele dürfen je Wurf davonsegeln. neueNr(): Nummer für ein neues Stück.
   * strahlVon(px, py): [Auge, Richtung] vom Brett aus gemessen. wand: [links, rechts, hinten, vorn], dort steht eine Wand, da geht nichts hinaus. Gemeldet wird: geteilt(altes Stück, Ort, wie viele Treffer), prallt(Stück, voll), gleich() (gleich fliegt etwas davon), davon(Stück, Ort, Tempo), gesicht(Stück) (ein herübergeworfenes ist nicht aufgehalten worden), gelandet()
   */
  constructor(o) { Object.assign(this, { wand: [] }, o); this.an = null; this.zug = null; this.zeit = 0; this.starr = 0; this.tempo = 1; this.oben = 0; this.schlange = []; this.finger = false; this.geduld = 1; this.fremd = new Map(); }      // geduld: Wer es zum ersten Mal macht, bekommt mehr Zeit

  /** Alles, was ruhig daliegt, springt hoch. k: 0 bis 1. von: [x, z], dort ist die Klinge aufs Holz geknallt (davon weg). Gibt zurück, wie viele es sind */
  hoch(k, von = null) {
    const L = this.L, auf = zwischen(L.hoch, k) * WELT.hoch, dreht = zwischen(L.dreht, k); let n = 0;
    for (const { b } of this.P.koerper.values()) {
      const v = b.linvel(); if (Math.hypot(v.x, v.y, v.z) > L.ruht) continue; const p = b.worldCom(), dx = von ? p.x - von[0] : 0, dz = von ? p.z - von[1] : 0, d = Math.hypot(dx, dz) || 1; n++;
      b.setLinvel({ x: -p.x * L.mitte + (dx / d) * L.weicht * k + Z(-L.streut, L.streut), y: auf * Z(0.92, 1.08), z: -p.z * L.mitte + (dz / d) * L.weicht * k + Z(-L.streut, L.streut) }, true); b.setAngvel({ x: Z(-dreht, dreht), y: Z(-dreht, dreht) * 0.6, z: Z(-dreht, dreht) }, true);
    }
    if (!n) return 0; this.an ||= { seit: 0, frist: 0, lupe: L.lupe, treffer: 0, schnitte: 0, weg: 0, letzter: -9, mal: new Map() }; this.an.frist = this.an.seit + L.frist[this.finger ? 1 : 0] * this.geduld; return n;
  }

  /**
   * «Hepp!»: Ein Kollege wirft etwas herüber (l: die Stücke, in der Physik sind sie noch nicht). r: [x, z], aus dieser Richtung kommt es, vorn: [x, z], dort steht man selber. Es segelt im Bogen übers Brett auf einen zu: Wer es nicht zerschneidet, hat es im Gesicht (gesicht).
   * kopf: Es hat einen von hinten am Kopf erwischt und fällt von dort aufs Brett. Auch was über die Schulter kommt, fliegt einem nicht mehr ins Gesicht
   */
  herein(l, r, vorn, kopf) {
    const L = this.L, H = L.hepp, g = WELT.g; kopf ||= r[0] * vorn[0] + r[1] * vorn[1] > 0.15; const rand = (a, b) => { const [X, Y] = this.rahmen, q = (c, [u, v]) => (Math.abs(c) < 0.01 ? 9 : (c > 0 ? v : u) / c); return Math.min(q(a, X), q(b, Y)); }, weg = rand(...r) - 0.09, bis = rand(...vorn) - 0.04;
    l.forEach((st, i) => {
      const quer = (i - (l.length - 1) / 2) * 0.15, T = H.dauer * (1 + 0.22 * i), s = [r[0] * weg - r[1] * quer, (kopf ? H.gesicht : H.von) + i * 0.05, r[1] * weg + r[0] * quer], z = kopf ? [-r[0] * 0.08 - r[1] * quer, 0.05, -r[1] * 0.08 + r[0] * quer] : [vorn[0] * bis - vorn[1] * quer * 0.6, H.gesicht, vorn[1] * bis + vorn[0] * quer * 0.6];
      const nah = s[0] * vorn[0] + s[2] * vorn[1] + 0.06; if (!kopf && nah > 0) { s[0] -= vorn[0] * nah; s[2] -= vorn[1] * nah; }      // von der Seite: nicht gleich vor der Nase
      const e = this.P.dazu(st, { p: s }); if (!e) return; e.b.setLinvel({ x: (z[0] - s[0]) / T, y: (z[1] - s[1]) / T + 0.5 * g * T, z: (z[2] - s[2]) / T }, true); const w = Z(...H.dreht); e.b.setAngvel({ x: -r[1] * w, y: Z(-1, 1), z: r[0] * w }, true); this.fremd.set(st.i, { vorn, bis, kopf });
    });
    this.an ||= { seit: 0, frist: 0, lupe: 0, treffer: 0, schnitte: 0, weg: 0, letzter: -9, mal: new Map() }; this.an.lupe = H.lupe; this.an.frist = this.an.seit + H.frist; this.tempo = Math.min(this.tempo, 0.6);
  }

  // ---------- Der Strich ----------
  /** art: runter, bewegt, hoch. Alle paar Bildpunkte wird geschaut, was unter dem Strich liegt: Ist er auf der andern Seite wieder draussen, ist es entzwei. breit: so genau muss man treffen (Bildpunkte) */
  zeiger(art, px, py, breit = this.L.breit[0]) {
    if (art === 'runter') { this.zug = { alt: [px, py], drin: new Map(), r: null, breit, regt: this.zeit, strahl: null, hat: false, weit: 0 }; return; } let S = this.zug; if (!S) return;
    const [ax, ay] = S.alt, dx = px - ax, dy = py - ay, l = Math.hypot(dx, dy); S.weit += l; if (l > 2) { const r = [dx / l, dy / l]; if (S.r && S.r[0] * r[0] + S.r[1] * r[1] < -0.2) S = this.zug = { ...S, hat: false }; S.r = r; S.regt = this.zeit; }      // hin und her sind zwei Striche
    if (l > 0 && this.an) { const n = Math.ceil(l / 10); for (let i = 1; i <= n; i++) this.tasten(S, ax + (dx * i) / n, ay + (dy * i) / n); } S.alt = [px, py]; if (art !== 'hoch') return;
    for (const [i, d] of S.drin) { const st = this.teile.find((t) => t.i === i); if (st && this.gekreuzt(st, d) >= 0.4) this.schlange.push({ i, ...d, S }); } this.zug = null;      // mitten im Stück losgelassen: Es zählt, wenn der Strich weit genug hindurch ist (dieselbe Regel wie auf dem Brett)
  }
  /** Nur geklickt, nicht gezogen: ein kurzer Hieb mitten durch diesen Punkt, dorthin, wohin die Klinge schaut (r) */
  hieb(px, py, r, breit) { const h = this.L.klick; this.zeiger('runter', px - r[0] * h, py - r[1] * h, breit); this.zeiger('hoch', px + r[0] * h, py + r[1] * h); }
  tasten(S, x, y) {
    const R = [this.strahlVon(x, y)], [o, r] = R[0]; if (S.r) for (const s of [-1, 1]) R.push(this.strahlVon(x - S.r[1] * S.breit * s, y + S.r[0] * S.breit * s)); const w = S.strahl ? minus(r, S.strahl) : null; S.strahl = r;
    for (const st of this.teile) {
      const p = this.wo(st, R), d = S.drin.get(st.i); if (p) { if (d) d.b = p; else S.drin.set(st.i, { a: p, b: p, w }); } else if (d) { S.drin.delete(st.i); d.w ||= w; this.schlange.push({ i: st.i, ...d, S }); }
    }
  }
  /** Wo einer der Strahlen das Stück berührt, in dessen eigenen Massen, oder null */
  wo(st, R) {
    const m = schwerpunkt(st), g = reicht(st); for (const [o, r] of R) { const d = minus(m, o), t = punkt(d, r); if (t <= 0 || punkt(d, d) - t * t > g * g) continue; const da = strahl(st, o, r); if (da && da.t > 0) return dreheZurueck(st.q, [o[0] + r[0] * da.t - st.p[0], o[1] + r[1] * da.t - st.p[1], o[2] + r[2] * da.t - st.p[2]]); }
    return null;
  }
  /** Welcher Teil seiner Breite ist gekreuzt? */
  gekreuzt(st, { a, b }) { const d = minus(b, a), l = lang(d); if (l < 0.004) return 0; const E = ecken(koerper(st)); let lo = 9, hi = -9; for (let i = 0; i < E.length; i += 3) { const q = (E[i] * d[0] + E[i + 1] * d[1] + E[i + 2] * d[2]) / l; lo = Math.min(lo, q); hi = Math.max(hi, q); } return l / (hi - lo); }

  /** Die Klinge geht durch: Zwei Hälften, die das Tempo des Ganzen erben und auseinandergehen */
  schneide(st, { a, b, w, S }) {
    const L = this.L, A = this.an, e = this.P.koerper.get(st.i); if (!e) return; const welt = (p) => { const q = drehe(st.q, p); return [q[0] + st.p[0], q[1] + st.p[1], q[2] + st.p[2]]; }, [o] = this.strahlVon(0, 0), p = welt(a); let d = minus(welt(b), p); if (lang(d) < 0.01) { if (!w) return; d = w; }
    const n = kreuz(minus(p, o), d), l = lang(n), dl = lang(d); if (l < 1e-7 || dl < 1e-7) return; for (let i = 0; i < 3; i++) { n[i] /= l; d[i] /= dl; }
    const voll = this.teile.length >= MAX_TEILE, z = voll || st.s.length / 4 >= MAX_SCHNITTE ? null : zerteilen(st, n, punkt(n, o), L.span), v = { ...xyz(e.b.linvel()) }, om = { ...xyz(e.b.angvel()) }; if (this.fremd.delete(st.i)) { v.x *= L.hepp.bremst; v.z *= L.hepp.bremst; } A.letzter = this.zeit; if (!S.hat) { S.hat = true; A.treffer++; A.lupe = Math.min(L.lupeMax, A.lupe + L.eilt); }
    if (!z) { e.b.setLinvel({ x: v.x * 0.5 + d[0] * L.prallt, y: Math.max(v.y, 0) + 0.3 + Math.max(0, d[1]) * L.prallt, z: v.z * 0.5 + d[2] * L.prallt }, true); e.b.setAngvel({ x: Z(-12, 12), y: Z(-8, 8), z: Z(-12, 12) }, true); this.starr = L.halt * 0.6; this.prallt(st, voll); return; }      // zu klein oder kein Platz mehr: Die Klinge schlägt es nur weg
    const [x, y] = z, g = (A.mal.get(st.i) || 0) + 1, ort = schwerpunkt(st); y.i = this.neueNr(); x.von = st.von ?? st.i; y.von = x.von; this.P.weg(st.i); this.teile.splice(this.teile.indexOf(st), 1, x, y);
    for (const [t, s] of [[x, -1], [y, 1]]) {
      t.q = [...st.q]; t.p = st.p.map((q, i) => q + n[i] * s * 0.003); A.mal.set(t.i, g); const f = this.P.dazu(t); if (!f) continue; const k = s * (L.stoss[0] + L.stoss[1] * g) * Z(0.85, 1.15), r = s * Z(...L.wirbelt);
      f.b.setLinvel({ x: v.x + n[0] * k, y: Math.max(0.4 * v.y, 0) + L.hebt + L.kippt * n[1] * s, z: v.z + n[2] * k }, true); f.b.setAngvel({ x: om.x * 0.5 + d[0] * r, y: om.y * 0.5 + d[1] * r, z: om.z * 0.5 + d[2] * r }, true);
    }
    A.schnitte++; if (A.schnitte === 1 && this.hoechstens > 0) this.P.obenAuf(true); this.starr = L.halt; this.geteilt(st, ort, A.schnitte);
  }
  /** Teilen kostet: höchstens drei Stücke je Bild, der Rest kommt ein Bild später dran */
  arbeite(n) { while (n-- > 0 && this.schlange.length) { const q = this.schlange.shift(), st = this.teile.find((t) => t.i === q.i); if (st) this.schneide(st, q); } }

  // ---------- Davon ----------
  /** Was in der Luft über den Rand des Bilds hinaus ist, gehört nicht mehr zum Brett */
  hinaus() {
    const A = this.an, [X, Y] = this.rahmen; let gesagt = false;
    for (const [i, q] of this.fremd) {      // herübergeworfen und nicht erwischt: Gleich ist es da, wo man selber ist
      const st = this.teile.find((t) => t.i === i), m = st && schwerpunkt(st); if (!st) { this.fremd.delete(i); continue; } if (q.kopf || m[1] < this.L.zaun) continue; const { b } = this.P.koerper.get(i), nah = m[0] * q.vorn[0] + m[2] * q.vorn[1] - q.bis, v = b.linvel(); if (nah < -0.06 && (nah < -0.14 || v.x * q.vorn[0] + v.z * q.vorn[1] > 0.4)) continue;      // oder es ist mit der Spitze schon angestossen
      q.kopf = true; const k = this.L.hepp.prallt; b.setLinvel({ x: -q.vorn[0] * k + Z(-0.15, 0.15), y: 1.3, z: -q.vorn[1] * k + Z(-0.15, 0.15) }, true); b.setAngvel({ x: Z(-6, 6), y: Z(-4, 4), z: Z(-6, 6) }, true); this.gesicht?.(st, m);
    }
    for (const st of [...this.teile]) {
      const m = schwerpunkt(st); if (m[1] < this.L.zaun || (m[0] > X[0] && m[0] < X[1] && m[2] > Y[0] && m[2] < Y[1])) continue; const { b } = this.P.koerper.get(st.i), v = xyz(b.linvel()), W = this.wand, mauer = (W[0] && m[0] <= X[0]) || (W[1] && m[0] >= X[1]) || (W[2] && m[2] <= Y[0]) || (W[3] && m[2] >= Y[1]);
      if (A.schnitte && A.weg < this.hoechstens && !mauer) { if (!gesagt) { gesagt = true; this.gleich(); } A.weg++; this.P.weg(st.i); this.teile.splice(this.teile.indexOf(st), 1); if (A.weg >= this.hoechstens) this.P.obenAuf(false); this.davon(st, m, [v.x, v.y, v.z]); continue; }
      const dx = klemm(m[0], X[0] + 0.04, X[1] - 0.04) - m[0], dz = klemm(m[2], Y[0] + 0.04, Y[1] - 0.04) - m[2], p = b.translation(); b.setTranslation({ x: p.x + dx, y: p.y, z: p.z + dz }, true); b.setLinvel({ x: dx ? Math.sign(dx) * Math.abs(v.x) * 0.4 : v.x, y: v.y, z: dz ? Math.sign(dz) * Math.abs(v.z) * 0.4 : v.z }, true);      // mehr geht je Wurf nicht verloren
    }
  }

  // ---------- je Bild ----------
  schritt(dt, vor) {
    this.zeit += dt; const A = this.an, L = this.L, P = this.P; if (!A) { P.schritt(dt, vor); return; }
    A.seit += dt; this.arbeite(3); if (this.starr > 0) { this.starr -= dt; return; }      // getroffen: Einen Augenblick lang steht alles
    const langsam = A.seit < L.hoechstens && (A.seit < A.frist || (this.zug && this.zeit - this.zug.regt < 0.35) || this.zeit - A.letzter < L.danach), ziel = langsam ? A.lupe : 1; this.tempo += klemm(ziel - this.tempo, -dt * 9, dt * 2.9);
    P.mass = this.tempo; P.schritt(dt, vor); this.hinaus(); this.oben = 0; for (const { b } of P.koerper.values()) if (b.worldCom().y > 0.24 || Math.abs(b.linvel().y) > 0.3) this.oben++;
    if ((!this.oben && A.seit > 0.3) || A.seit > L.hoechstens + 2) { this.schluss(); this.gelandet(); }
  }
  /** Es liegt alles wieder, oder jemand hat aufgehört */
  schluss() { this.an = null; this.zug = null; this.fremd.clear(); this.schlange.length = 0; this.starr = 0; this.oben = 0; this.tempo = this.P.mass = 1; this.P.obenAuf(false); }
}
/** Rapier gibt bei jedem Zugriff dasselbe Ding zurück: abschreiben */
const xyz = (v) => ({ x: v.x, y: v.y, z: v.z });
