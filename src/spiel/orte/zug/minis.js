// Speisewagen: die zwei Minispiele der zweiten Fahrt. Ein Stück Torte abschneiden (unter der Glasglocke) und Kaffee einschenken (am Tisch, aus der Kanne).
// Gerechnet wird beim Spieler; an den Server geht nur das Ergebnis ({ t: 'fahrt', a: 'schnitt' | 'giessen' }). Der Wagen rüttelt mit: Bei jedem Schienenstoss
// schlägt das Messer aus und die Kanne ruckt (die Bühne zählt die Stösse: welt.zug), und in der Kurve zieht es beides zur Seite. Steht der Zug, ist es ruhig.
// zugMinis(Mini) bekommt die Grundklasse aus minispiele.js gereicht (so entsteht kein Kreis in den Importen).
import { Group, Mesh, MeshBasicMaterial, RingGeometry, InstancedMesh, IcosahedronGeometry, CircleGeometry, Object3D, DoubleSide } from 'three';
import { THEKE } from '../../../gemeinsam/grundriss.js';
import { TORTE, TORTE_GRAD } from '../../../gemeinsam/form.js';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import { tortenArt, inKurve } from '../../../gemeinsam/fahrt.js';
import { bauen } from '../../stoffe.js';
import { stoff } from '../../../gemeinsam/bau.js';
import * as D from './dinge.js';

const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), tippen = () => matchMedia('(pointer: coarse)').matches, GRAD = Math.PI / 180, R4 = (x) => Math.round(x * 10000) / 10000, Z = (a, b) => a + Math.random() * (b - a);
const TROPFEN = 90, KAFFEE = new MeshBasicMaterial({ color: 0x3a1f10 }), FLECK = new MeshBasicMaterial({ color: 0x5a3420, transparent: true, opacity: 0.75, depthWrite: false }), hilf = new Object3D();
const STAHL = stoff(0xd4d1cb, { art: 'metall', rau: 0.3 }), GRIFF = stoff(0x3a2418, { art: 'glanz' }), MESSING = stoff(0xd79c42, { art: 'metall', rau: 0.35 });
/** Das Tortenmesser von oben: Die Klinge liegt entlang +x (von der Mitte der Torte nach aussen), der Griff aussen */
const messer = (r) => bauen((b) => { b.mit(STAHL).kasten(0.004, 0, -0.0025, r + 0.02, 0.03, 0.0025, 0.001); b.mit(MESSING).kasten(r + 0.02, 0.002, -0.006, r + 0.035, 0.028, 0.006, 0.003); b.mit(GRIFF).kasten(r + 0.035, 0.004, -0.009, r + 0.13, 0.026, 0.009, 0.006); }, true);

export function zugMinis(Mini) {
  /** Gemeinsames: die Zahlen der Fahrt, und was der Wagen gerade tut (Schienenstoss, Kurve) */
  class ZugMini extends Mini {
    constructor(u, id) { super(u, id); this.F = datenVon(this.stand.z.ort).FAHRT; this.stossNr = this.welt.zug?.stossNr ?? 0; }
    /** true, wenn seit dem letzten Bild ein Schienenstoss kam */
    stoss() { const n = this.welt.zug?.stossNr ?? 0; if (n === this.stossNr) return false; this.stossNr = n; return true; }
    /** So lange dauert es noch bis zum nächsten Stoss (0 bis 1, 1 = gleich); steht der Zug, 0 */
    gleich() { const Z_ = this.welt.zug; return Z_ && Z_.v > 0.5 ? klemm(1 - Z_.bisStoss / 1.2, 0, 1) : 0; }
    /** Wohin die Kurve im Bild zieht: −1 nach links, 1 nach rechts, 0 */
    zug() { return inKurve(this.stand.z) * this.rechts[0]; }
  }

  // ---------- Ein Stück Torte abschneiden ----------
  // Die Torte liegt von 0 Grad (Anschnitt) bis «rest» Grad da. Das Messer schneidet vom Ende her: Der Zeiger führt es, aber es hinkt nach und schwingt wie ein Pendel.
  // Klick: Schnitt. Das Stück ist so breit, wie das Messer in dem Augenblick vom Ende der Torte entfernt ist
  class Tortenschnitt extends ZugMini {
    constructor(u, id) {
      super(u, id); const T = this.F.torte; this.titel = 'Ein Stück Torte abschneiden'; this.fertigText = 'Zurück'; this.weit = [0.56, 0.5]; this.neigung = 1.22; this.y0 = THEKE + D.STAENDER - this.hoehe(); this.mitte = [0, this.y0 + 0.03, 0];
      this.rest = this.gef.rest; this.ziel = this.grad = (T.gut[0] + T.gut[1]) / 2; this.ow = 0; this.hieb = 0; this.rufUhr = 0;
      this.messer = new Group(); this.messer.add(messer(TORTE.radius)); this.messer.position.y = this.y0 + TORTE.hoch + 0.004; this.g.add(this.messer);
      this.feld = new Mesh(new RingGeometry(0.01, 0.02, 8), new MeshBasicMaterial({ color: 0xfff3cf, transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false })); this.feld.rotation.x = -Math.PI / 2; this.feld.position.y = this.y0 + TORTE.hoch + 0.002; this.feld.renderOrder = 4; this.g.add(this.feld); this.feldGrad = -1;
      { const ende = this.rest >= 359.5 ? 360 : this.rest, a = Math.min(T.gut[1], this.rest), c = Math.min(T.gut[0], a); this.bogen = new Mesh(new RingGeometry(TORTE.radius + 0.01, TORTE.radius + 0.026, 20, 1, (ende - a) * GRAD, (a - c) * GRAD), new MeshBasicMaterial({ color: 0xffc93c, side: DoubleSide })); this.bogen.rotation.x = -Math.PI / 2; this.bogen.position.y = this.y0 + 0.004; this.g.add(this.bogen); }      // der goldene Bogen am Tortenrand: Steht das Messer darin, wird das Stück recht
      this.leiste = [[tippen() ? 'finger' : 'maus', 'Messer führen'], ['klick', 'Schneiden']];
    }
    /** Zeiger → Winkel um die Mitte der Torte (Grad, gegen den Uhrzeigersinn von oben, 0 = der Anschnitt) */
    winkel(px, py) { const [x, z] = this.auf(px, py, this.y0 + TORTE.hoch); return ((Math.atan2(-z, x) / GRAD) + 360) % 360; }
    zeiger(art, px, py) {
      this.maus = [px, py]; const T = this.F.torte, w = this.winkel(px, py), ende = this.rest >= 359.5 ? 360 : this.rest; let g = ende - w; if (g < 0) g += 360; if (g > 250) g = 0; else if (g > 100) g = 100;      // hinter dem Ende der Torte gibt es nichts zu schneiden, und mehr als ein Viertel nimmt das Messer nicht
      this.ziel = klemm(g, T.mind, Math.min(TORTE_GRAD + 14, this.rest)); if (art === (tippen() ? 'hoch' : 'runter')) this.schnitt();
    }
    taste(k, an) { if (an && k === 'Space') this.schnitt(); }
    ruck(...a) { super.ruck(...a); this.ow += Z(-1, 1) * 260; }
    schnitt() { if (this.geschnitten || this.zeit < 0.35) return; this.geschnitten = true; this.hieb = 0.25; const grad = klemm(this.grad, this.F.torte.mind, Math.min(TORTE_GRAD, this.rest)); this.ton.klang('hack', 0.8); this.sende({ t: 'fahrt', a: 'schnitt', grad: R4(grad) }); }
    schritt(dt) {
      super.schritt(dt); const T = this.F.torte, ende = this.rest >= 359.5 ? 360 : this.rest; this.rufUhr -= dt; this.hieb = Math.max(0, this.hieb - dt);
      // Das Messer ist ein Pendel: Es will zum Zeiger, schwingt aber darüber hinaus. Ein Schienenstoss schlägt es aus, die Kurve zieht es zur Seite
      if (this.stoss()) { this.ow += (Math.random() < 0.5 ? -1 : 1) * T.stoss * Z(0.7, 1.2); this.welt.wackel = Math.max(this.welt.wackel, 0.3); }
      if (!this.geschnitten) { const zieht = this.zug() * 14; this.ow += (T.pendel * (this.ziel + zieht - this.grad) - T.daempf * this.ow) * dt; this.grad = klemm(this.grad + this.ow * dt, 1, Math.min(TORTE_GRAD + 20, this.rest)); }
      const w = (ende - this.grad) * GRAD; this.messer.rotation.y = w; this.messer.position.y = this.y0 + TORTE.hoch + 0.004 - (this.hieb > 0 ? 0.03 : 0);
      const g = Math.round(klemm(this.grad, 0, TORTE_GRAD)); if (g !== this.feldGrad) { this.feldGrad = g; this.feld.geometry.dispose(); this.feld.geometry = new RingGeometry(0.004, TORTE.radius + 0.004, 16, 1, w, g * GRAD); }
      const art = this.grad > TORTE_GRAD ? 'dick' : tortenArt(this.grad, T), gut = art === 'gut' && this.grad >= T.gut[0] && this.grad <= T.gut[1]; this.feld.material.color.set(gut ? 0x9be08a : art === 'gut' ? 0xfff3cf : 0xff8a6a);
      const p = this.welt.schirm(this.g.position.x + Math.cos(w + g * GRAD * 0.5) * 0.2, this.g.position.y + this.y0 + 0.08, this.g.position.z - Math.sin(w + g * GRAD * 0.5) * 0.2);
      this.ui.schildchen(this.geschnitten ? null : p, art === 'duenn' ? 'hauchdünn!' : art === 'dick' ? 'ein Stück für den Kondukteur!' : gut ? 'ein rechtes Stück' : this.grad < T.gut[0] ? 'etwas schmal' : 'grosszügig', gut ? 'gut' : art === 'gut' ? '' : 'schlecht');
      this.ui.info(`<b class="${gut ? 'gut' : 'achtung'}">${gut ? 'Jetzt schneiden!' : 'Das Messer pendelt: schneiden, wenn es im goldenen Bogen steht'}</b>` + (this.welt.zug?.v > 0.5 ? '' : ' · Der Zug steht: Jetzt ist es ruhig'), true); this.ui.kraft(this.gleich());
    }
    ende() { this.ui.kraft(0); this.ui.schildchen(null); for (const m of [this.feld, this.bogen]) { m.geometry.dispose(); m.material.dispose(); } super.ende(); }
  }

  // ---------- Kaffee einschenken ----------
  // Von der Seite: Die Tasse steht auf dem Tisch, die Kanne folgt dem Zeiger (weich), Halten kippt sie. Der Strahl fällt aus dem Ausguss; was die Öffnung der Tasse trifft,
  // füllt sie, der Rest geht aufs Tischtuch. Bei jedem Schienenstoss ruckt die Kanne zur Seite: Wer zwischen zwei Stössen giesst (oder am Halt), trifft
  const TASSE = { r: 0.04, rand: 0.09, boden: 0.03 };      // die Tasse der Bühne (dinge.js, 0,78 der Kaffeetasse): Radius der Öffnung, Höhe des Rands und des Bodens innen
  class Eingiessen extends ZugMini {
    constructor(u, id) {
      super(u, id); const h = this.stand.selbst?.hand, c = this.gef; this.titel = 'Kaffee einschenken'; this.K = this.F.kaffee; this.voll0 = c.voll || 0; this.voll = this.voll0; this.neben = c.neben || 0; this.raus = 0; this.rest0 = h?.art === 'kanne' ? h.rest : 0; this.gemeldet = '';
      this.weit = [0.9, 0.74]; this.neigung = 0.26; { const [x, z] = this.lokal(-0.04, 0); this.mitte = [x, 0.27, z]; }      // so weit, dass man dem Gast dabei ins Gesicht sieht
      this.sicht = new Group(); this.sicht.rotation.y = this.dreh; this.g.add(this.sicht); this.kanne = new Group(); { const k = D.kanne(); k.position.set(D.KANNE.aus, -D.KANNE.hoch, 0); this.kanne.add(k); } this.sicht.add(this.kanne);      // die Kanne hängt an der Mündung ihres Ausgusses
      this.strahl = new InstancedMesh(new IcosahedronGeometry(1, 1), KAFFEE, TROPFEN); this.strahl.count = 0; this.strahl.frustumCulled = false; this.sicht.add(this.strahl); this.tropfen = []; this.flecken = [];
      this.fx = this.zx = 0.12; this.fy = this.zy = 0.24; this.jx = 0; this.kipp = 0; this.aus = 0; this.platschUhr = 0; this.rufUhr = 0; this.ruckUhr = 0;
      this.leiste = [[tippen() ? 'finger' : 'maus', 'Kanne führen'], ['klick', 'Halten: giessen']]; this.ui.knopf('Giessen', { halten: (an) => { this.knopfAn = an; } });
    }
    get tasse() { return this.welt.zug?.tassen?.[this.z]; }
    hoehe() { return this.st.h + 0.004; }
    /** Zeiger → Ort in der Bildebene durch die Tasse: [nach rechts, hoch] */
    ebene(px, py) { const [o, r] = this.strahlVon(px, py), oz = o[0] * this.vorn[0] + o[2] * this.vorn[1], rz = r[0] * this.vorn[0] + r[2] * this.vorn[1], t = Math.abs(rz) > 1e-5 ? -oz / rz : 0; return [(o[0] + r[0] * t) * this.rechts[0] + (o[2] + r[2] * t) * this.rechts[1], o[1] + r[1] * t]; }
    zeiger(art, px, py) { this.maus = [px, py]; if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; const [x, y] = this.ebene(px, py); this.zx = klemm(x, -0.1, 0.3); this.zy = klemm(y + (tippen() ? 0.05 : 0), TASSE.rand + 0.03, 0.4); }
    taste(k, an) { if (k === 'Space') this.tasteAn = an; }
    ruck(...a) { super.ruck(...a); this.ruckUhr = 0.4; this.jx += Z(-0.5, 0.5); }
    ort(x, y, z) { const [a, b] = this.lokal(x, z), o = this.g.position; return [o.x + a, o.y + y, o.z + b]; }
    daneben(t) {
      this.neben += t.v; const T = this.welt.teilchen; if (T.rate('kn', 22, 0.016)) T.spritzer(...this.ort(t.x, 0.012, t.z), 0x5a3420, 2, 0.4);
      let f = this.flecken.find((f) => Math.abs(f.x - t.x) < 0.04); if (!f && this.flecken.length < 12) { f = { x: t.x, v: 0, m: new Mesh(new CircleGeometry(1, 12), FLECK) }; f.m.rotation.x = -Math.PI / 2; f.m.position.set(t.x, 0.002 + this.flecken.length * 0.0002, t.z); f.m.renderOrder = 2; this.sicht.add(f.m); this.flecken.push(f); } f ||= this.flecken.at(-1); f.v += t.v; f.m.scale.setScalar(0.012 + 0.1 * Math.sqrt(f.v));
      if (this.platschUhr <= 0) { this.platschUhr = 0.22; this.ton.klang('platsch', 0.3); } if (this.rufUhr <= 0 && this.neben > 0.04) { this.rufUhr = 2.4; this.ui.ruf(this.neben >= this.K.pfuetze ? 'Der Tisch schwimmt!' : this.neben >= this.K.fleck ? 'Das gibt einen Fleck!' : 'Daneben!', 'schlecht'); this.welt.wackel = Math.max(this.welt.wackel, 0.3); }
    }
    schritt(dt) {
      super.schritt(dt); const K = this.K, drin = Math.max(0, this.rest0 - this.raus); this.platschUhr -= dt; this.rufUhr -= dt; this.ruckUhr -= dt;
      // Der Wagen: Ein Schienenstoss wirft die Kanne zur Seite (und ein wenig hoch), die Kurve zieht sie stetig
      if (this.stoss()) { this.jx += (Math.random() < 0.5 ? -1 : 1) * K.stoss * Z(0.7, 1.2); this.welt.wackel = Math.max(this.welt.wackel, 0.3); } this.jx *= Math.exp(-dt * 6.5); const zieht = this.zug();
      const an = this.gedrueckt || this.knopfAn || this.tasteAn || this.ruckUhr > 0, u = Math.min(1, dt * 11), ax = this.fx; this.fx += (this.zx - this.fx) * u + (this.jx + zieht * 0.16) * dt; this.fy += (this.zy - this.fy) * u;
      this.kipp = klemm(this.kipp + (an ? (this.kipp < 0.5 ? 3.2 : 0.5) : -4.4) * dt, 0, 1.15); const fluss = drin > 0 ? klemm((this.kipp - 0.55) * 2.2, 0, 1) : 0; this.kanne.position.set(this.fx, this.fy, 0); this.kanne.rotation.z = this.kipp;
      if (fluss > 0) { const vx = klemm((this.fx - ax) / Math.max(dt, 0.004), -2.5, 2.5) * 0.7; this.aus += dt * 70; while (this.aus >= 1 && this.tropfen.length < TROPFEN) { this.aus -= 1; const v = Math.min((K.fluss * fluss) / 70, this.rest0 - this.raus); if (v <= 0) break; this.raus += v; this.tropfen.push({ x: this.fx, y: this.fy, z: Z(-0.004, 0.004), vx: -0.12 - 0.25 * fluss + vx + Z(-0.02, 0.02), vy: -0.15, v }); } } else this.aus = 0;
      if (drin <= 0.001 && an && !this.leerGesagt) { this.leerGesagt = true; this.ui.ruf('Die Kanne ist leer!', 'schlecht'); }
      let n = 0, drinnen = 0; const spiegel = TASSE.boden + (TASSE.rand - TASSE.boden) * Math.min(1, this.voll);
      for (const t of this.tropfen) {
        const y0 = t.y, x0 = t.x; t.vy -= 9.8 * dt; t.vx += zieht * 1.6 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
        if (!t.in && y0 >= TASSE.rand && t.y < TASSE.rand) { const k = (y0 - TASSE.rand) / (y0 - t.y); if (Math.abs(x0 + (t.x - x0) * k) < TASSE.r - 0.004) t.in = true; }
        if (t.in) { if (t.y <= spiegel) { this.voll += t.v; drinnen += t.v; continue; } t.x = klemm(t.x, -TASSE.r + 0.006, TASSE.r - 0.006); } else if (t.y <= 0.004) { this.daneben(t); continue; }
        this.tropfen[n++] = t;
      }
      this.tropfen.length = n; if (this.voll > 1) { const zu = this.voll - 1; this.voll = 1; this.daneben({ v: zu, x: (Math.random() < 0.5 ? -1 : 1) * (TASSE.r + 0.02), z: 0 }); }
      n = 0; for (const t of this.tropfen) { const r = 0.003 + Math.cbrt(t.v) * 0.015; hilf.position.set(t.x, t.y, t.z); hilf.scale.set(r, r * 2.2, r); hilf.updateMatrix(); this.strahl.setMatrixAt(n++, hilf.matrix); } this.strahl.count = n; this.strahl.instanceMatrix.needsUpdate = true;
      this.tasse?.g.userData.setze(this.voll); if (drinnen > 0 && this.welt.teilchen.rate('ki', 24, dt)) this.welt.teilchen.spritzer(...this.ort(Z(-0.012, 0.012), spiegel + 0.004, 0), 0x6a4020, 1, 0.2);
      this.ton.giessen(fluss > 0.01 ? 0.4 + fluss * 0.8 : 0);
      const v = this.voll, gut = v >= K.gut[0] && v <= K.gut[1]; this.ui.schildchen(this.welt.schirm(...this.ort(-0.12, TASSE.rand + 0.02, 0)), v < 0.05 ? 'leer' : v < K.knapp ? 'ein Schluck' : v < K.gut[0] ? 'noch etwas mehr' : gut ? 'genau richtig!' : v < 0.985 ? 'sehr voll!' : 'randvoll!', gut ? 'gut' : '');
      this.ui.info(`Kanne: noch ${drin >= 0.95 ? Math.round(drin) + (Math.round(drin) === 1 ? ' Tasse' : ' Tassen') : drin > 0.05 ? 'ein Rest' : 'leer'}` + (this.neben >= 0.04 ? ` · <b class="achtung">${this.neben >= K.fleck ? 'Fleck auf dem Tischtuch' : 'ein paar Tropfen daneben'}</b>` : '') + (this.welt.zug?.v > 0.5 ? ' · zwischen zwei Schienenstössen giessen' : ' · Der Zug steht: Jetzt ist es ruhig'), true);
      this.ui.fertigKnopf('Fertig', gut ? 'schön eingeschenkt' : v < K.gut[0] ? 'eine gute Tasse ist gut halb voll' : '', gut); this.ui.kraft(this.gleich());
      const sig = `${R4(this.voll)}/${R4(this.neben)}`; if (this.sendeUhr > 0.2 && sig !== this.gemeldet) this.sagen(sig);
    }
    sagen(sig) { this.gemeldet = sig; this.sendeUhr = 0; this.sende({ t: 'fahrt', a: 'giessen', voll: R4(this.voll), daneben: R4(this.neben) }); }
    ende() { this.sagen(''); this.ton.giessen(0); this.ui.kraft(0); this.ui.schildchen(null); for (const f of this.flecken) f.m.geometry.dispose(); this.strahl.geometry.dispose(); super.ende(); }
  }
  return { kuchen: Tortenschnitt, tasse: Eingiessen };
}
