// Hochzeit am See: die drei Minispiele des Fests. Belegen (am Belegplatz), Torte bauen (am Rolltisch: Stöcke aufsetzen, Rosen aufstecken)
// und Anschneiden (im Festzelt). Gerechnet wird beim Spieler; an den Server geht nur das Ergebnis ({ t: 'fest', a: 'belegt' | 'gesetzt' | 'rose' | 'schnitt' }).
// festMinis(Mini) bekommt die Grundklasse aus minispiele.js gereicht (so entsteht kein Kreis in den Importen).
import { Group, Mesh, MeshBasicMaterial, CircleGeometry, RingGeometry, BoxGeometry, SphereGeometry } from 'three';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import * as D from './dinge.js';

const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), tippen = () => matchMedia('(pointer: coarse)').matches, TAU = Math.PI * 2;
const BELAG = ['Lachsrose', 'Käse mit Tomate', 'Cremetupfer'];

export function festMinis(Mini) {
  /** Gemeinsames: Was das Minispiel zeigt, hängt in «inhalt» und ist so gedreht, dass x im Bild nach rechts und z zu einem hin zeigt, von welcher Seite man auch steht */
  class FestMini extends Mini {
    constructor(u, id) { super(u, id); this.F = datenVon(this.stand.z.ort).FEST; this.inhalt = new Group(); this.inhalt.rotation.y = this.dreh; this.g.add(this.inhalt); this.zx = this.zz = 0; }
    /** Zeiger → Ort im Bild (x nach rechts, z zu einem hin), auf der Höhe h über der Station */
    bildOrt(px, py, h = 0) { const [x, z] = this.auf(px, py, h); return [x * this.rechts[0] + z * this.rechts[1], x * this.vorn[0] + z * this.vorn[1]]; }
    neuerStand() {}
    /** Ein Pendel: Was man hält, hinkt dem Zeiger nach und schwingt aus. p: { x, z, vx, vz } */
    pendel(p, feder, daempf, dt) { p.vx += ((this.zx - p.x) * feder - p.vx * daempf) * dt; p.vz += ((this.zz - p.z) * feder - p.vz * daempf) * dt; p.x += p.vx * dt; p.z += p.vz * dt; }
  }

  // ---------- Belegen ----------
  // Sechs Böden auf dem Goldtablett. Der Belag pendelt unter dem Zeiger; ein Klick lässt ihn fallen, und er fällt mit dem Schwung, den er gerade hat.
  class Belegen extends FestMini {
    constructor(u, id) {
      super(u, id); this.titel = 'Häppchen belegen'; this.weit = [0.74, 0.52]; this.mitte = [0, 0.03, 0]; this.neigung = 1.02; this.leiste = [[tippen() ? 'finger' : 'maus', 'Zielen'], ['klick', 'Belag fallen lassen']];
      this.tab = D.goldtablett([]); this.inhalt.add(this.tab); this.sig = ''; this.sorte = 0; this.p = { x: 0, z: 0, vx: 0, vz: 0 }; this.hoch = 0.17; this.faellt = null; this.kleckse = []; this.warte = 0.4; this.vor = {};
      this.punkt = new Mesh(new CircleGeometry(0.02, 16), new MeshBasicMaterial({ color: 0x3a2a12, transparent: true, opacity: 0.35, depthWrite: false })); this.punkt.rotation.x = -Math.PI / 2; this.punkt.position.y = D.TABLETT_H + 0.016; this.inhalt.add(this.punkt); this.neuerBelag();
    }
    get happen() { return this.stand.z.gef[this.z]?.happen || []; }
    neuerBelag() { if (this.bild3) this.inhalt.remove(this.bild3); this.bild3 = D.belag(this.sorte); this.inhalt.add(this.bild3); }
    zeiger(art, px, py) { const [x, z] = this.bildOrt(px, py, D.TABLETT_H + 0.02); this.maus = [px, py]; this.zx = klemm(x, -0.3, 0.3); this.zz = klemm(z, -0.21, 0.21); if (art === (tippen() ? 'hoch' : 'runter')) this.los(); }
    taste(k, an) { if (an && k === 'Space') this.los(); }
    los() {
      if (this.faellt || this.warte > 0 || !this.happen.some((x) => x.s == null && !this.vor[x.i])) return; const t = Math.sqrt((2 * this.hoch) / 9.8);
      this.faellt = { t: 0, bis: t, x0: this.p.x, z0: this.p.z, x: this.p.x + this.p.vx * t, z: this.p.z + this.p.vz * t, s: this.sorte }; this.ton.klang('wusch', 0.25);
    }
    landen() {
      const f = this.faellt, F = this.F, frei = this.happen.filter((x) => x.s == null && !this.vor[x.i]); let best = null, bd = 9; this.faellt = null;
      for (const q of frei) { const [x, z] = D.platz(q.i), d = Math.hypot(f.x - x, f.z - z); if (d < bd) { bd = d; best = q; } }
      if (best) { const [x, z] = D.platz(best.i), [dx, dz] = [f.x - x, f.z - z]; this.sende({ t: 'fest', a: 'belegt', i: best.i, s: f.s, dx, dz }); if (bd <= F.daneben) { this.vor[best.i] = { s: f.s, dx, dz, gut: bd <= F.genau }; this.ton.klang('legt', 0.8); if (bd <= F.genau) this.ui.ruf('Schön!'); } else { const o = D.belag(f.s); o.position.set(klemm(f.x, -0.24, 0.24), D.TABLETT_H, klemm(f.z, -0.16, 0.16)); o.rotation.z = 0.9; this.inhalt.add(o); this.kleckse.push(o); } }
      this.sorte = (this.sorte + 1) % 3; this.neuerBelag(); this.warte = 0.22; this.p.vx *= 0.3; this.p.vz *= 0.3;
    }
    schritt(dt) {
      super.schritt(dt); this.warte -= dt; this.pendel(this.p, 62, 3.4, dt);
      const l = this.happen.map((x) => (x.s == null && this.vor[x.i] ? { ...x, ...this.vor[x.i] } : x)), sig = JSON.stringify(l); if (sig !== this.sig) { this.sig = sig; this.tab.userData.setze(l); }
      const f = this.faellt, y0 = D.TABLETT_H + 0.012;
      if (f) { f.t += dt; const k = Math.min(1, f.t / f.bis); this.bild3.position.set(f.x0 + (f.x - f.x0) * k, y0 + this.hoch * (1 - k * k), f.z0 + (f.z - f.z0) * k); if (k >= 1) this.landen(); }
      else { this.bild3.position.set(this.p.x, y0 + this.hoch, this.p.z); this.bild3.rotation.set(klemm(this.p.vz * 0.5, -0.5, 0.5), 0, klemm(-this.p.vx * 0.5, -0.5, 0.5)); }
      this.punkt.position.x = f ? f.x : this.p.x; this.punkt.position.z = f ? f.z : this.p.z;
      const offen = this.happen.filter((x) => x.s == null).length; this.ui.info(offen ? `Noch ${offen} ${offen > 1 ? 'Böden' : 'Boden'} · jetzt: ${BELAG[this.sorte]}. Ruhige Hand, der Belag pendelt!` : 'Alle belegt. Hinaus damit!');
      if (!offen && !f && !this.zu) { this.zu = true; setTimeout(() => this.fertig(), 450); }
    }
  }

  // ---------- Torte bauen ----------
  // Mit einem Stock in den Händen: Er hängt schwer über der Torte und pendelt; ein Klick setzt ihn ab. Sitzt er zu weit neben der Mitte,
  // rutscht er wieder ab. Stehen alle drei, steckt jeder Klick auf die Torte eine Rose an diese Stelle.
  class TorteBauen extends FestMini {
    constructor(u, id) {
      super(u, id); this.titel = 'Die Rosentorte'; this.weit = [1.05, 1.12]; this.mitte = [0, 0.33, 0]; this.neigung = 0.84; this.p = { x: 0.25, z: 0.05, vx: 0, vz: 0 }; this.gesetzt = 0; this.warte = 0.3;
      const h = this.stand.selbst?.hand; this.stock = h?.art === 'stock' ? h.gr : null; if (this.stock !== null) { this.bild3 = D.stock(this.stock, false, !!h.d); this.inhalt.add(this.bild3); }
      // Zielhilfe: ein goldener Ring über der Mitte der Torte und ein Punkt auf dem Stock, beide auf gleicher Höhe und immer sichtbar. Liegt der Punkt im Ring, sitzt der Stock
      { const vorn = (farbe, geo) => { const m = new Mesh(geo, new MeshBasicMaterial({ color: farbe, depthTest: false, transparent: true, opacity: 0.95 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 9; m.visible = false; return m; }; this.ring = vorn(0xf2b21f, new RingGeometry(this.F.versatz - 0.008, this.F.versatz, 40)); this.punkt = vorn(0x7a2331, new CircleGeometry(0.016, 20)); this.g.add(this.ring); this.inhalt.add(this.punkt); } this.rose = D.rose(1.1); this.rose.visible = false; this.g.add(this.rose); this.leisteSetzen();
    }
    get T() { return this.stand.z.torte; }
    leisteSetzen() { this.leiste = this.stock !== null ? [[tippen() ? 'finger' : 'maus', 'Über die Mitte'], ['klick', 'Absetzen']] : [['klick', 'Rose aufstecken']]; this.ui.leiste?.(this.leiste); }
    /** Mitte des obersten Stocks, im Raster der Station (die Versätze summieren sich) */
    mitteBis(n) { let x = 0, z = 0; for (let i = 0; i < n; i++) { x += this.T.stoecke[i]?.dx || 0; z += this.T.stoecke[i]?.dz || 0; } return [x, z]; }
    zeiger(art, px, py) {
      this.maus = [px, py]; const n = this.T.stoecke.length;
      if (this.stock !== null) { const [x, z] = this.bildOrt(px, py, n * D.STOCK_H + 0.2); this.zx = klemm(x, -0.42, 0.42); this.zz = klemm(z, -0.36, 0.36); if (art === (tippen() ? 'hoch' : 'runter') && this.warte <= 0 && !this.gesetzt) this.absetzen(); return; }
      // Rosen: von oben nach unten schauen, auf welchem Stock der Zeiger liegt
      this.ziel = null; for (let st = n - 1; st >= 0 && !this.ziel; st--) { const [x, z] = this.auf(px, py, (st + 1) * D.STOCK_H), [cx, cz] = this.mitteBis(st + 1), r = Math.hypot(x - cx, z - cz); if (r <= D.STOCK_R[st] + 0.03) this.ziel = { st, w: Math.atan2(x - cx, z - cz), cx, cz }; }
      if (art === (tippen() ? 'hoch' : 'runter') && this.ziel && n === 3 && this.T.rosen.length < this.F.rosen && this.warte <= 0) { this.warte = 0.12; this.sende({ t: 'fest', a: 'rose', st: this.ziel.st, w: this.ziel.w }); }
    }
    absetzen() {
      const n = this.T.stoecke.length, [sx, sz] = [this.p.x + this.p.vx * 0.1, this.p.z + this.p.vz * 0.1], [x, z] = this.lokal(sx, sz), [cx, cz] = this.mitteBis(n);
      this.gesetzt = 0.55; this.soll = n + 1; this.ab = [sx, sz]; this.sende({ t: 'fest', a: 'gesetzt', dx: x - cx, dz: z - cz }); this.ton.klang('wusch', 0.3);
    }
    schritt(dt) {
      super.schritt(dt); this.warte -= dt; const T = this.T, n = T.stoecke.length, F = this.F;
      if (this.stock !== null) {
        this.pendel(this.p, 30, 2.1, dt); const y = n * D.STOCK_H + 0.22; { const [cx, cz] = this.mitteBis(n), oben = y + D.STOCK_H + 0.012, b = this.bild3.position; this.ring.visible = this.punkt.visible = true; this.ring.position.set(cx, oben, cz); this.punkt.position.set(b.x, oben, b.z); }
        if (this.gesetzt > 0) {
          this.gesetzt -= dt; const k = 1 - Math.max(0, this.gesetzt - 0.35) / 0.2; this.bild3.position.set(this.ab[0], y - 0.22 * Math.min(1, k), this.ab[1]);
          if (n >= this.soll) { this.inhalt.remove(this.bild3); this.ring.visible = this.punkt.visible = false; this.stock = null; this.gesetzt = 0; if (n < 3) { if (!this.zu) { this.zu = true; setTimeout(() => this.fertig(), 350); } } else { this.warte = 0.4; this.leisteSetzen(); } }
          else if (this.gesetzt <= 0) { this.p.x = this.ab[0] + (this.ab[0] > 0 ? 0.12 : -0.12); this.p.z = this.ab[1]; this.p.vx = this.ab[0] > 0 ? 0.9 : -0.9; this.p.vz = 0.4; this.warte = 0.5; }      // abgerutscht: Er hängt wieder in den Händen und schaukelt
        } else { this.bild3.position.set(this.p.x, y + Math.sin(this.zeit * 2.2) * 0.008, this.p.z); this.bild3.rotation.set(klemm(this.p.vz * 0.22, -0.3, 0.3), 0, klemm(-this.p.vx * 0.22, -0.3, 0.3)); }
        const [cx, cz] = this.mitteBis(n), [lx, lz] = this.lokal(this.p.x, this.p.z), d = Math.hypot(lx - cx, lz - cz); this.ui.info(d <= F.versatz ? 'Jetzt! Klicken und absetzen.' : `Der ${['grosse', 'mittlere', 'kleine'][this.stock ?? 0]} Stock pendelt: über die Mitte bringen, dann klicken.`);
        return;
      }
      const noch = F.rosen - T.rosen.length; this.rose.visible = !!this.ziel && n === 3 && noch > 0;
      if (this.ziel && this.rose.visible) { const [x, y, z] = D.rosenOrt(this.ziel.st, this.ziel.w, n); this.rose.position.set(this.ziel.cx + x, y, this.ziel.cz + z); this.rose.rotation.y = this.ziel.w; }
      this.ui.info(n < 3 ? 'Es fehlen noch Stöcke: Sie liegen in den Kühlkisten.' : noch > 0 ? `Rosen aufstecken: noch ${noch} von ${F.rosen}. Klick auf die Torte.` : 'Fertig. Eine Torte wie aus dem Heft!');
      if ((n < 3 || noch <= 0) && !this.zu && this.warte <= 0) { this.zu = true; setTimeout(() => this.fertig(), noch <= 0 && n === 3 ? 600 : 900); }
    }
  }

  // ---------- Anschneiden ----------
  // Das Messer kreist über der Torte. Jeder Klick ist ein Schnitt von der Mitte zum Rand. Nach dem ersten zeigen goldene Punkte am Rand,
  // wo die übrigen hingehören, damit alle Stücke gleich gross werden.
  class Anschneiden extends FestMini {
    constructor(u, id) {
      super(u, id); this.titel = 'Die Torte anschneiden'; this.weit = [0.98, 0.92]; this.mitte = [0, 0.3, 0]; this.neigung = 1.18; this.leiste = [['klick', 'Schneiden']]; this.w = 0; this.tempo = 1.25; this.warte = 1.4; this.hieb = 0;
      this.messer = new Group(); const klinge = D.tortenmesser(), m = new Group(); klinge.rotation.x = 0.95; m.add(klinge); m.rotation.y = Math.PI / 2; m.position.set(0, 0, D.STOCK_R[0] + 0.07); m.scale.setScalar(1.35); this.messer.add(m);      // die Klinge hochkant, der Griff aussen
      const strich = new Mesh(new BoxGeometry(0.006, 0.002, D.STOCK_R[0]), new MeshBasicMaterial({ color: 0xcd963e })); strich.position.set(0, -0.045, D.STOCK_R[0] / 2); this.messer.add(strich); this.g.add(this.messer);
      this.punkte = new Group(); this.g.add(this.punkte); this.gezeigt = -1;
    }
    get T() { return this.stand.z.torte; }
    zeiger(art, px, py) { this.maus = [px, py]; if (art === (tippen() ? 'hoch' : 'runter')) this.schnitt(); }
    taste(k, an) { if (an && k === 'Space') this.schnitt(); }
    schnitt() { const T = this.T; if (this.warte > 0 || !T.urteil || T.geschnitten) return; this.warte = 0.28; this.hieb = 0.2; this.sende({ t: 'fest', a: 'schnitt', w: this.w - T.dreh }); }
    schritt(dt) {
      super.schritt(dt); const T = this.T, n = T.stoecke.length, y = n * D.STOCK_H + 0.07; if (T.urteil) this.warte -= dt; this.hieb = Math.max(0, this.hieb - dt); if (this.hieb <= 0 && T.urteil) this.w = (this.w + this.tempo * dt) % TAU;
      this.messer.position.y = y - (this.hieb > 0 ? 0.05 : 0); this.messer.rotation.y = this.w; this.messer.visible = !!T.urteil && !T.geschnitten;
      if (this.gezeigt !== T.schnitte.length) { this.gezeigt = T.schnitte.length; this.punkte.clear(); if (T.schnitte.length && !T.geschnitten) for (let i = 1; i < T.n; i++) { const w = T.schnitte[0] + T.dreh + (i / T.n) * TAU; if (T.schnitte.some((x) => Math.abs(((x + T.dreh - w + Math.PI * 3) % TAU + TAU) % TAU - Math.PI) < 0.1)) continue; const p = new Mesh(new SphereGeometry(0.014, 10, 8), new MeshBasicMaterial({ color: 0xf2b21f })); p.position.set(Math.sin(w) * (D.STOCK_R[0] + 0.035), 0.02, Math.cos(w) * (D.STOCK_R[0] + 0.035)); this.punkte.add(p); } }
      this.ui.info(!T.urteil ? 'Die Braut schaut hin …' : T.geschnitten ? 'Angeschnitten!' : this.warte > 0 && !T.schnitte.length ? (T.urteil === 'luecke' ? 'Sie hat die Lücke gesehen. Tapfer weiterschneiden!' : 'Sie strahlt. Und jetzt: schneiden!') : `Schnitt ${T.schnitte.length + 1} von ${T.n}: klicken, wenn das Messer richtig steht${T.schnitte.length ? ' (bei den goldenen Punkten)' : ''}.`);
      if (T.geschnitten && !this.zu) { this.zu = true; setTimeout(() => this.fertig(), 700); }
    }
  }
  return { beleg: Belegen, torte: TorteBauen, tortenplatz: Anschneiden };
}
