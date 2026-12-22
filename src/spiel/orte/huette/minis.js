// Berghütte: das Minispiel am Caquelon. Der Käse schmilzt von selbst, aber er will in Achten gerührt werden: Sonst scheidet er sich.
// Eine Acht ist: ein Bogen in die eine Richtung, dann einer in die andere. Wer nur im Kreis rührt, rührt umsonst; wer zu wild rührt, dem schwappt es über.
// (minispiele.js gibt seine Grundklasse herein: So braucht diese Datei jene nicht zu laden.)
import { InstancedMesh, CircleGeometry, MeshBasicMaterial, Object3D } from 'three';
import { PLAN } from '../../../gemeinsam/grundriss.js';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import { geschmolzen, KORB, FEUER } from '../../../gemeinsam/huette.js';
import { ruehrloeffel, CAQUELON } from './dinge.js';

const hilf = new Object3D(), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), tippen = () => matchMedia('(pointer: coarse)').matches;
const RAND = CAQUELON.innen - 0.022, SPUR = 70, BOGEN = [3.3, 9.5];      // so weit kommt der Löffel; so lang ist die Spur; so viel Drehung (in Bogenmass) hat ein Bogen der Acht mindestens und höchstens

export const fondue = (Mini) => class Fondue extends Mini {
  constructor(u, id) {
    super(u, id); this.titel = 'Fondue rühren'; this.weit = [0.6, 0.5]; this.mitte = [0.06, 0.05, 0.01]; this.neigung = 1.02; this.F = datenVon(PLAN.id).FONDUE; this.topf = this.bild.bild;
    this.loeffel = ruehrloeffel(); this.g.add(this.loeffel); this.kx = this.zx = 0.03; this.kz = this.zz = 0; this.kurs = null; this.sinn = 0; this.bogen = 0; this.gegen = 0; this.kette = 0; this.wild = 0; this.kreis = 0; this.achten = 0; this.blitz = 0;
    this.spur = new InstancedMesh(new CircleGeometry(0.012, 10).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.55, depthWrite: false }), SPUR);
    this.vorlage = new InstancedMesh(new CircleGeometry(0.0045, 8).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x8a5a1c, transparent: true, opacity: 0.5, depthWrite: false }), 40); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, [x, z] = this.lokal(Math.sin(a) * 0.07, Math.sin(2 * a) * 0.032); hilf.position.set(x, 0, z); hilf.scale.setScalar(1); hilf.rotation.set(0, 0, 0); hilf.updateMatrix(); this.vorlage.setMatrixAt(i, hilf.matrix); } this.vorlage.frustumCulled = false; this.g.add(this.vorlage);      // die Acht als Vorlage, bis man sie zweimal gerührt hat
    this.spur.count = 0; this.spur.frustumCulled = false; this.g.add(this.spur); this.punkte = [];
    this.leiste = [[tippen() ? 'finger' : 'maus', 'In Achten rühren']]; this.ui.feuer(this.stand.z.gef.ofen?.stufe ?? 0); this.welt.schattenfang.visible = false; this.zeige(); this.infos();
  }
  hoehe() { return 0.795; }      // dort stellt die Bühne das Caquelon auf den Ofen
  /** Die Käsestücke im Caquelon, das Brot daneben im Körbchen */
  zeige() { const c = this.stand.z.gef.caquelon; this.topf.zeige({ art: 'caquelon', teile: [...this.teile, ...c.brot.map((t) => ({ ...t, p: [t.p[0] + KORB, t.p[1], t.p[2]] }))], geschieden: c.geschieden }); }
  flaeche() { return this.topf.fluss.visible ? this.topf.fluss.position.y : CAQUELON.boden + 0.01; }
  zeiger(art, px, py) { const [x, z] = this.auf(px, py, this.flaeche()), k = Math.min(1, RAND / (Math.hypot(x, z) || 1)); this.maus = [px, py]; if (art === 'runter') this.gedrueckt = true; if (art === 'hoch') this.gedrueckt = false; this.zx = x * k; this.zz = z * k; }
  /** Der Löffel hat seine Richtung um d gedreht. Wechselt der Drehsinn nach einem ganzen Bogen, ist das eine halbe Acht */
  dreht(d) {
    const s = Math.sign(d), a = Math.abs(d); if (!s) return;
    if (s === this.sinn || !this.sinn) { this.sinn = s; this.bogen += a; this.gegen = Math.max(0, this.gegen - a * 0.5); if (this.bogen > BOGEN[1]) { this.kette = 0; if (this.kreis <= 0) { this.kreis = 4; this.ui.ruf('Im Kreis hilft nichts: in Achten!'); } } return; }
    this.gegen += a; if (this.gegen < 0.8) return;
    if (this.bogen >= BOGEN[0] && this.bogen <= BOGEN[1]) { if (++this.kette % 2 === 0) this.acht(); } else this.kette = 0;
    this.sinn = s; this.bogen = this.gegen; this.gegen = 0;
  }
  acht() { this.achten++; this.blitz = 0.5; this.sende({ t: 'acht' }); this.ton.klang('blubb', 0.7); const o = this.g.position; this.welt.teilchen.sterne(o.x + this.kx, o.y + this.flaeche() + 0.04, o.z + this.kz, 4); }
  infos() {
    const z = this.stand.z, c = z.gef.caquelon, F = this.F, st = z.gef.ofen?.stufe ?? 0, n = klemm(Object.keys(z.sp).length, 1, 4), da = this.teile.length > 0, g = da ? geschmolzen(this.teile, F) : 0, glatt = da && g >= 1 && !c.geschieden, gefahr = da && !c.geschieden && g >= F.ab ? (c.ruhe || 0) / F.scheiden[n] : 0;
    this.ui.feuer(st); this.ui.kraft(gefahr > 0.25 ? Math.min(1, gefahr) : 0);
    this.ui.info(!da ? 'Das Caquelon ist leer. Käse würfeln und hinein damit.' : !st ? `<b class="schlecht">Das Feuer ist ${FEUER[0]}!</b> Ohne Holz schmilzt nichts.` : c.geschieden ? `<b class="schlecht">Geschieden!</b> Kräftig in Achten rühren: noch ${Math.max(1, F.retten - (c.rette || 0))}` : gefahr > F.warnung ? '<b class="achtung">In Achten rühren, sonst scheidet es!</b>' : glatt ? '<b class="gut">Glatt und sämig.</b> Hinaustragen, solange es hält: Wer rührt, hält es glatt.' : g >= F.ab ? `Schmilzt … ${Math.round(g * 100)} %. Immer wieder eine Acht rühren.` : `Der Käse schmilzt … ${Math.round(g * 100)} %${st === 1 ? ' (das Feuer ist schwach)' : ''}`, true);
    this.ui.fertigKnopf(glatt ? 'Fertig' : da ? 'Kurz weg' : 'Fertig', glatt || !da ? '' : c.geschieden ? 'bleibt geschieden' : 'schmilzt weiter', glatt);
    const o = this.g.position; this.ui.schildchen(da ? this.welt.schirm(o.x - this.vorn[0] * 0.05, o.y + 0.2, o.z - this.vorn[1] * 0.05) : null, c.geschieden ? 'Geschieden!' : gefahr > F.warnung ? 'Rühren!' : glatt ? 'Glatt' : `${Math.round(g * 100)} % geschmolzen`, c.geschieden ? 'schlecht' : glatt ? 'gut' : '');
  }
  schritt(dt) {
    super.schritt(dt); const z = this.stand.z, st = z.gef.ofen?.stufe ?? 0, o = this.g.position, h = this.flaeche(); this.kreis -= dt;
    const ox = this.kx, oz = this.kz, u = Math.min(1, dt * 16); this.kx += (this.zx - this.kx) * u; this.kz += (this.zz - this.kz) * u; const vx = (this.kx - ox) / Math.max(dt, 0.004), vz = (this.kz - oz) / Math.max(dt, 0.004), v = Math.hypot(vx, vz);
    // Die Acht: wie sich die Richtung des Löffels dreht
    if (v > 0.09 && this.teile.length) { const w = Math.atan2(vz, vx); if (this.kurs !== null) this.dreht(klemm(((w - this.kurs + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -0.7, 0.7)); this.kurs = w; } else if (v < 0.02) this.kurs = null;
    if (v > 1.5 && this.teile.length) { if ((this.wild += dt) > 0.45) { this.wild = 0; this.sende({ t: 'acht', schwapp: true }); this.ui.ruf('Nicht so wild: Es schwappt über!', 'schlecht'); this.ton.klang('platsch', 0.8); this.welt.teilchen.spritzer(o.x + this.kx, o.y + h + 0.03, o.z + this.kz, 0xf0c850, 16, 0.8, o.y - 0.02); } } else this.wild = Math.max(0, this.wild - dt * 2);
    // Der Löffel schiebt die Würfel vor sich her; an der Wand ist Schluss
    for (const t of this.teile) { const dx = t.p[0] - this.kx, dz = t.p[2] - this.kz, d = Math.hypot(dx, dz), k = Math.exp(-((d / 0.05) ** 2)); t.p[0] += (vx * 0.8 * k + (d < 0.03 ? (dx / (d || 1)) * 0.2 : 0)) * dt; t.p[2] += (vz * 0.8 * k + (d < 0.03 ? (dz / (d || 1)) * 0.2 : 0)) * dt; const r = Math.hypot(t.p[0], t.p[2]), m = CAQUELON.innen - 0.03; if (r > m) { t.p[0] *= m / r; t.p[2] *= m / r; } }
    this.zeige();
    // Die Spur im Käse: Sie zeigt, was man gerührt hat
    if (v > 0.05 && this.topf.fluss.visible) { const l = this.punkte[this.punkte.length - 1]; if (!l || Math.hypot(l[0] - this.kx, l[1] - this.kz) > 0.008) this.punkte.push([this.kx, this.kz, 1]); } for (const p of this.punkte) p[2] -= dt / 2.4; this.vorlage.visible = this.achten < 2 && this.topf.fluss.visible; this.vorlage.position.y = h + 0.003; while (this.punkte.length && (this.punkte[0][2] <= 0 || this.punkte.length > SPUR)) this.punkte.shift();
    this.punkte.forEach((p, i) => { hilf.position.set(p[0], h + 0.004, p[1]); hilf.scale.setScalar(0.35 + 0.65 * p[2]); hilf.rotation.set(0, 0, 0); hilf.updateMatrix(); this.spur.setMatrixAt(i, hilf.matrix); }); this.spur.count = this.punkte.length; this.spur.instanceMatrix.needsUpdate = true; this.blitz -= dt; this.spur.material.color.setHex(this.blitz > 0 ? 0xffffff : 0xfff1b0);
    this.loeffel.position.set(this.kx, h - 0.03, this.kz); this.loeffel.rotation.set(0.28 * this.vorn[1] - vz * 0.25, 0, -0.28 * this.vorn[0] + vx * 0.25);
    if (st && this.topf.fluss.visible) this.welt.teilchen.blasen('fondue', o.x, o.y + h + 0.004, o.z, CAQUELON.innen - 0.02, 0.12 * st, dt, undefined);
    this.ton.kochen(this.teile.length && st ? 0.16 + 0.12 * st : 0); this.infos();
  }
  ende() { this.ui.kraft(0); this.ton.kochen(0); if (this.welt.huette) this.welt.huette.topfSig = null; super.ende(); }
};
