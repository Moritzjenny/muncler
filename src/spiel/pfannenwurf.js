// Viel zu fest schwenken (Version 27): Wer den Knopf länger hält, als gut ist, dem fliegt alles bis zum Dunstabzug hinauf. Der schluckt ein paar Stücke, der Rest prallt ab und kommt wieder herunter, und die Pfanne fängt ihn auf, wenn man sie darunterschiebt.
// Hier steht, was in der Pfanne geschieht: Hochwurf rechnet (ohne Three.js, läuft auch in Node), PFANNENWURF mischt minispiele.js ins Braten. Was danach mit dem Verschluckten passiert: src/gemeinsam/gruss.js und grussbild.js. Zahlen: GRUSS in daten.js.
//
// Es ist nie Pflicht und bringt nichts ein. Bis der Balken voll ist, ist alles wie immer. Erst wer weiter hält, sieht ihn über den Rand laufen, und die Kamera fährt zurück, bis der Abzug ins Bild kommt.
import { Color } from 'three';
import { WELT } from './physik.js';
import { PLAN, RAUM } from '../gemeinsam/grundriss.js';
import { datenVon, regeln } from '../gemeinsam/orte/index.js';

const Z = (a, b) => a + Math.random() * (b - a), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), R4 = (x) => Math.round(x * 10000) / 10000, eins = (l) => l[Math.floor(Math.random() * l.length)], weich = (u) => u * u * (3 - 2 * u);
const OBEN = 0.2, LUPE = 0.3, LUPE_LANG = 0.62;      // OBEN: höher als das über dem Pfannenboden ist es in der Luft. LUPE: so langsam ist es unter dem Abzug, LUPE_LANG: so viele Sekunden lang

/** Was da fliegt. P: die Physik der Pfanne, h: so hoch über ihrem Boden hängt der Abzug (m), rechts: was im Bild nach rechts zeigt ([x, z]). schluckt(st, ort, v): Er hat eines, prallt(ort): Eines schlägt an */
export class Hochwurf {
  constructor({ P, h, G, rechts = [1, 0], schluckt, prallt }) { Object.assign(this, { P, h, G, rechts, schluckt, prallt, an: false, dran: new Set(), t: 0, lupe: 0, ruht: 0 }); }
  /** So viele von n schluckt er bei der Kraft k. Unter ab keines, eines allein von sicher an ganz bestimmt */
  wieViele(n, k) {
    const G = this.G; if (k < G.ab || !n) return 0; const u = klemm((k - G.ab) / (G.sicher - G.ab), 0, 1), a = G.anteil[0] + (G.anteil[1] - G.anteil[0]) * klemm((k - G.ab) / (G.bis - G.ab), 0, 1), wohl = Math.random() < 0.35 + 0.65 * u ? 1 : 0;
    return Math.min(n, G.hoechstens, n === 1 ? wohl : Math.max(wohl, Math.round(n * a * Z(0.7, 1.3))));
  }
  /** Alles fliegt hinauf. k: 1 bis G.bis. Bis ab reicht es knapp nicht, darüber knallt es dagegen. Alles driftet in dieselbe Richtung: Dorthin muss die Pfanne */
  los(k) {
    const { P, G, h, rechts: r } = this, l = [...P.koerper.values()], sonst = 3.45 * WELT.hoch, bisOben = Math.sqrt(2 * WELT.g * h) * 1.13, v = sonst + Math.max(0, bisOben - sonst) * klemm((k - 1) / (G.ab - 1), 0, 1) + Math.max(0, k - G.ab) * 1.4, n = this.wieViele(l.length, k), seite = ((Math.random() < 0.5 ? -1 : 1) * Z(0.22, 0.42)) / ((1.7 * v) / WELT.g);      // so weit daneben kommt es herunter
   
    this.dran = new Set(l.map((e) => [e.st.i, Math.random()]).sort((a, b) => a[1] - b[1]).slice(0, n).map(([i]) => i)); Object.assign(this, { an: true, t: 0, lupe: 0, ruht: 0, k });
    for (const { b, st } of l) {
      const c = b.worldCom(), q = seite + Z(-0.05, 0.05), quer = Z(-0.05, 0.05), hoch = v * (this.dran.has(st.i) ? Z(1, 1.05) : Z(0.93, 1.04)); b.setLinvel({ x: -c.x * 0.6 + r[0] * q - r[1] * quer, y: hoch, z: -c.z * 0.6 + r[1] * q + r[0] * quer }, true);
      const w = Z(0, 6.28), om = Z(7, 15); b.setAngvel({ x: Math.cos(w) * om, y: Z(-3, 3), z: Math.sin(w) * om }, true);
    }
  }
  /** Je Bild, nach der Physik */
  schritt(dt) {
    if (!this.an) return; const { P, h } = this; this.t += dt; let hoechst = 0, oben = 0;
    for (const e of [...P.koerper.values()]) {
      const c = e.b.worldCom(), v = e.b.linvel(); if (v.y > 0 && c.y > h - 0.06) {
        if (this.dran.delete(e.st.i)) { this.schluckt(e.st, [c.x, c.y, c.z], [v.x, v.y, v.z]); continue; } e.b.setLinvel({ x: v.x, y: -0.25 * v.y - 0.15, z: v.z }, true); this.prallt([c.x, h, c.z]);
      }
      hoechst = Math.max(hoechst, c.y); if (c.y > OBEN) oben++;
    }
    if (!this.lupe && hoechst > h * 0.74) this.lupe = 0.001; if (this.lupe) this.lupe += dt; const ziel = this.lupe && this.lupe < LUPE_LANG ? LUPE : 1; P.mass += (ziel - P.mass) * Math.min(1, dt * (ziel < 1 ? 22 : 9)); if (ziel === 1 && P.mass > 0.97) P.mass = 1;
    this.ruht = oben ? 0 : this.ruht + dt; if ((this.t > 0.25 && this.ruht > 0.12) || this.t > 5) this.schluss();
  }
  /** Wo es herunterkommt: die Mitte von allem, was in der Luft ist, das Tiefste zählt am meisten ([x, z] oder null) */
  get wohin() { let x = 0, z = 0, n = 0; for (const { b } of this.P.koerper.values()) { const c = b.worldCom(); if (c.y < OBEN) continue; const g = 1 / (0.1 + c.y); x += c.x * g; z += c.z * g; n += g; } return n ? [x / n, z / n] : null; }
  schluss() { this.an = false; this.dran.clear(); this.P.mass = 1; }
}

/** Fürs Braten (minispiele.js). Felder: abzug (null: Hier gibt es keinen), flug (der Hochwurf), sicht (so weit ist die Kamera zurückgefahren, 0 bis 1), hebt (die Pfanne ist angehoben) */
export const PFANNENWURF = {
  wurfAnfang() {
    Object.assign(this, { abzug: null, flug: null, sicht: 0, hebt: 0, gewarnt: 0, geschluckt: 0, schlag: 0 }); const A = PLAN.ABZUG, z = this.stand.z; if (!A || !regeln(z.ort).gruss) return; const G = datenVon(z.ort).GRUSS;
    this.abzug = { G, h: A.y - this.hoehe() }; this.gefangen = this.welt.draht.ladenLassen('fangGelernt', 0);
    this.flug = new Hochwurf({ P: this.welten, h: this.abzug.h, G, rechts: this.rechts, schluckt: (...a) => this.verschluckt(...a), prallt: (ort) => this.anschlag(ort) });
  },
  /** So viel Kraft ist nach dt im Balken. Ist er voll, geht es langsamer weiter, und wer nicht loslässt, ist gewarnt */
  zuFest(dt) {
    const l = this.laden, A = this.abzug; if (l < 1 || !A || !this.teile.length) return Math.min(1, l + dt / 0.9); const { G } = A, neu = Math.min(G.bis, l + (dt * (G.bis - 1)) / G.laedt);
    if (l === 1) this.ton.klang('knarr', 0.7, null, G.laedt); if (neu >= [1.04, 1.26, 1.52][this.gewarnt]) { this.ui.zuviel(G.warnt[this.gewarnt++]); this.ton.klang('klopf', 0.4 + this.gewarnt * 0.2); }
    this.welt.wackel = Math.max(this.welt.wackel, (neu - 1) * 0.35); if (Math.random() < dt * 30 * (neu - 1)) for (const { b } of this.welten.koerper.values()) b.applyImpulse({ x: 0, y: b.mass() * Z(0, 0.5), z: 0 }, true); return neu;
  },
  /** Losgelassen, und zwar viel zu spät */
  hochwurf(k) {
    const o = this.g.position, T = this.welt.teilchen; this.gewarnt = this.geschluckt = this.schlag = 0; this.hand = this.pfanne = null; this.gedrueckt = false; this.bewegt = true; this.ui.kraft(0); this.flug.los(k); this.ton.klang('zisch', 1); this.ton.klang('wusch', 1); this.ton.klang('hui', 0.7); const f = new Color(this.rost ? 0xff9a2a : 0xe8c46a); for (let i = 0; i < 30; i++) { const a = Z(0, 6.28), v = Z(0.3, 1.1); T.matt.dazu({ x: o.x + Math.cos(a) * 0.12, y: o.y + 0.04, z: o.z + Math.sin(a) * 0.12, vx: Math.cos(a) * v, vy: Z(1.4, 2.1 + k), vz: Math.sin(a) * v, g: -9, boden: o.y - 0.02, r: Z(0.004, 0.012), zeit: Z(0.7, 1.2), ab: 0.8, f }); }      // Fett (am Rost Glut), fein: Die Kamera ist gleich ganz nah
    this.welt.wackel = Math.max(this.welt.wackel, 0.4 * k);
  },
  verschluckt(st, ort, v) {
    const o = this.g.position, i = st.i; this.welt.gruss.schlucken([o.x + ort[0], o.y + ort[1], o.z + ort[2]], st, v); if (this.hand?.st === st) this.hand = null; (this.fort ||= new Set()).add(i); this.teile.splice(this.teile.indexOf(st), 1); this.welten.weg(i); this.bild.h.weg(i); this.sende({ t: 'weg', i, x: R4(ort[0]), zz: R4(ort[2] + 0.8), hoch: true });
    this.ton.dumpf(true); if (!this.geschluckt++) { const [rx, rz] = this.rechts, s = this.welt.schirm(o.x - rx * 0.46, o.y + this.abzug.h - 0.2, o.z - rz * 0.46); this.ui.ruf(eins(this.abzug.G.weg), 'schlecht pw-weg', s && [Math.max(this.welt.b * 0.27, s.x), s.y]); }      // links daneben: In der Mitte fällt, was man auffangen soll
  },
  /** Ein Stück knallt gegen den Abzug. Was ganz oben ist, sieht man in Zeitlupe */
  anschlag(ort) { const o = this.g.position; if (this.schlag++ < 4) { this.ton.klang('rohr', 1 - this.schlag * 0.12, null, this.schlag * 2); this.welt.teilchen.puff(o.x + ort[0], o.y + ort[1] - 0.02, o.z + ort[2], 4, undefined, 0.5); } this.welt.wackel = Math.max(this.welt.wackel, 0.3); },
  /** Solange etwas oben ist, folgt die Pfanne dem Zeiger nach links und rechts, ohne zu drücken. Nach vorn und hinten hilft sie von selbst nach: Das sieht man aus dieser Sicht nicht */
  wurfZeiger(art, px, py) {
    if (!this.flug?.an) return false; const w = this.welt, dx = (px - this.maus[0]) * (this.jePunkt || 0.002) * 1.25; this.maus = [px, py]; if (art !== 'bewegt') { this.gedrueckt = art === 'runter'; return true; }
    this.fang = klemm((this.fang || 0) + dx, -0.36, 0.36); return true;
  },
  wurfSchritt(dt) {
    const F = this.flug; if (!F) return; const war = F.an, lupe = F.lupe; F.schritt(dt); if (F.an && !lupe && F.lupe && this.gefangen < 2 && this.teile.length > F.dran.size) this.ui.ruf('Auffangen!', 'pw-fang');
    if (F.an) { const o = F.wohin, [rx, rz] = this.rechts, [vx, vz] = this.vorn, tief = o ? klemm(o[0] * vx + o[1] * vz, -0.13, 0.2) : 0; this.ziel.x = rx * (this.fang || 0) + vx * tief; this.ziel.z = rz * (this.fang || 0) + vz * tief; if (F.lupe > LUPE_LANG) this.ton.dumpf(false); }
    if (war && !F.an) { this.ton.dumpf(false); this.fang = 0; this.ziel.x = this.ziel.z = 0; this.maus = [...this.maus]; if (this.teile.length) { this.ton.klang('zisch', 0.7); if (this.gefangen < 2) this.welt.draht.merken('fangGelernt', ++this.gefangen); } this.nachher = 0.55; this.sachte = 0.9; }
    this.sachte = Math.max(0, (this.sachte || 0) - dt); this.nachher = Math.max(0, (this.nachher || 0) - dt); this.hebt += ((F.an && F.t > 0.3 ? 0.13 : 0) - this.hebt) * Math.min(1, dt * 9); const zu = F.an || this.nachher ? 1 : klemm((this.laden - 1) / 0.6, 0, 1) * 0.6; this.sicht += (zu - this.sicht) * Math.min(1, dt * (zu > this.sicht ? 7 : 4)); if (this.sicht < 0.004 && !zu) this.sicht = 0;
    if (!!this.ganz !== this.sicht > 0.03) { this.ganz = this.sicht > 0.03; this.welt.sichtAn(); document.body.classList.toggle('pw-oben', this.ganz); }      // im Blick von oben fehlt der Abzug sonst
  },
  /** Die Kamera weicht zurück und schaut flacher, bis Pfanne und Abzug beide im Bild sind: die Pfanne im untersten Fünftel, der Abzug knapp unter dem oberen Rand. Dabei wird das Bild weit (wie ein Weitwinkel). So bleibt sie im Raum, auch wo die Decke hoch ist */
  wurfKamera(k, sonst) {
    const u = weich(klemm(this.sicht || 0, 0, 1)), w = this.welt; if (u) {
      const n = this.neigung, m = this.mitte, b = this.weit, hoch = this.abzug.h / 0.7; this.neigung = n + (0.05 - n) * u; this.mitte = [m[0] * (1 - u), m[1] + (hoch * 0.3 - m[1]) * u, m[2]]; this.weit = [b[0] + 0.3 * u, b[1] + (hoch - b[1]) * u]; sonst(); Object.assign(this, { neigung: n, mitte: m, weit: b });
      const f = 34 + 22 * u, R = RAUM[this.st.raum], v = k.von; v.sub(k.nach).multiplyScalar(Math.tan((34 * Math.PI) / 360) / Math.tan((f * Math.PI) / 360)).add(k.nach); k.fov = f; k.hart = 10; const drin = v.x > R.x0 + 0.1 && v.x < R.x1 - 0.1 && v.z > R.z0 + 0.1 && v.z < R.z1 - 0.1, soll = drin ? 0.15 : Math.max(0.1, v.distanceTo(k.nach) - 0.62); k.nah += (soll - k.nah) * u;      // Steht sie draussen, wird abgeschnitten, was davor ist
    } else sonst(); this.jePunkt = (2 * k.von.distanceTo(k.nach) * Math.tan((k.fov * Math.PI) / 360)) / w.h;
  },
  wurfEnde() { if (!this.flug) return; this.flug.schluss(); this.ton.dumpf(false); this.hebt = 0; if (this.ganz) { this.ganz = false; this.welt.sichtAn(); } document.body.classList.remove('pw-oben'); },
};
