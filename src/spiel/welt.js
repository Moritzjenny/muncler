// Die Bühne: zwei Räume, alles Bewegliche darin, Kamera und Licht.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, HemisphereLight, DirectionalLight, Color, Vector3, Vector4, Mesh, MeshBasicMaterial, PlaneGeometry, ShadowMaterial, PCFShadowMap, CylinderGeometry, RingGeometry, InstancedMesh, ConeGeometry, Object3D, Quaternion, Euler, SphereGeometry, Box3, BufferGeometry } from 'three';
import { STATIONEN, RAUM, THEKE, TISCH, PFANNEN, STUHL, FLUEGEL, PLAN, amOrt, planVon } from '../gemeinsam/grundriss.js';
import { hatGeraet, steht } from '../gemeinsam/aktionen.js';
import { regeln, datenVon, gaesteVon, FINALE, kulisse } from '../gemeinsam/orte/index.js';
import { buehneVon } from './orte/buehnen.js';
import { scheite } from './orte/huette/dinge.js';      // Berghütte
import { raumAusDatei, raumStoff, glanzlichter, feinheit, andereFeinheit } from './raum.js';
import { raumAuspacken } from './nebenan.js';
import { maschineVoraus } from './edel/schneider.js';
import { Guete } from './guete.js';
import { Vorwaermer } from './vorwaermen.js';
import { bildchenVoraus } from './bildchen.js';
import { LICHT, scheinAn } from './licht.js';
import { dunst } from './dunst.js';
import { dingeAnziehen, musterDing } from './edel/dinge.js';
import { Figur, Hummer, bodenschatten } from './figuren.js';
import { festDing, FEST_HAND } from './orte/hochzeit/dinge.js';
import { zugDing } from './orte/zug/dinge.js';
import { Haufen, TellerBild, tellerNetz, tablettNetz, aufTabletts, hatDressing, TELLERHOEHE } from './essen.js';
import { Teilchen, FARBE, versetze } from './teilchen.js';
import { Feilbild } from './feilbild.js';
import { Eckbild } from './eckbild.js'; import { Luftbild } from './luftbild.js'; import { Kundschaft } from './kundschaft.js';
import { Kartenbild } from './kartenbild.js';
import { Grussbild } from './grussbild.js';
import { Schlachtbild } from './schlachtbild.js';
import { Dackelbild } from './dackelbild.js';
import { Schuldbild } from './schuldbild.js';
import { Luxusbild } from './luxusbild.js';
import { Brennerbild } from './brennerbild.js';
import { brennerDing } from './flammen.js';
import { Muehlenbild, muehleBild } from './muehlenbild.js';
import { Nasenbild } from './nasenbild.js';
import { traegtMuehle } from '../gemeinsam/muehle.js';
import { Haubenbild, KLEIN } from './haubenbild.js';
import { Loescherbild } from './loescherbild.js';
import { HERD, WEIN, STREICH, ZUTATEN, GAR, KRITIKER } from '../gemeinsam/daten.js';
import * as G from './geraete.js';
import { Haende, HALTEN } from './haende.js';
import { Flink } from './flink.js';
import { STAPELHOEHE, TABLETT } from '../gemeinsam/tablett.js';
import { FARBEN } from '../gemeinsam/daten.js';

const hilf = new Object3D();
/** So hoch liegt der Boden an dieser Stelle: überall null, ausser auf der Rampe und im Lieferwagen der Lagerhalle */
const hoehe = (x, z) => PLAN.HOCH?.(x, z) || 0;
const gr = (eltern, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x, y, z); eltern.add(g); return g; };
export const PFANNE_H = 0.8;                       // Höhe des Pfannenbodens
const HINTERGRUND = 0x24140e, NACHT = 0x12152a;
// Ich-Sicht: Augenhöhe. Die Köche sind klein (Augen auf 1,1 m, darüber die Mütze): Von hier sieht man Kollegen und Gästen ins Gesicht und doch auf die Arbeitsfläche
const AUGE = 1.36;
/** Wo auf dem Tisch das Weinglas steht (vom Tisch aus: nach rechts, nach vorne) */
export const GLASORT = [0.36, -0.16];
// Ich-Sicht: Wen man trägt, liegt quer vor einem auf den Armen. Ort im Bild der Hände: nach rechts, nach oben, nach vorne (−z)
const TRAGEN = [-0.12, -0.46, -0.8];
// Ich-Sicht: wo das Getragene im Bild ist (rechts, unten, nach vorne)
const HAND = { kaffee: [0.17, -0.21, -0.56], bier: [0.18, -0.25, -0.56], stuecke: [0.15, -0.2, -0.56], teller: [0.13, -0.225, -0.56], loescher: [0.24, -0.16, -0.6], mopp: [0.27, -0.02, -0.7], wein: [0.21, -0.17, -0.62], hummer: [0.2, -0.2, -0.56], scherben: [0.15, -0.21, -0.56], sack: [0, -0.33, -0.62], schale: [0, -0.222, -0.67], tablett: [0, -0.235, -0.68],
  caquelon: [0.05, -0.25, -0.66], scheit: [0, -0.27, -0.62],      // Berghütte
  wecker: [0.17, -0.235, -0.56], spender: [0.17, -0.27, -0.58], hobel: [0.17, -0.2, -0.56], brenner: [0.2, -0.215, -0.56], kiste: [0, -0.31, -0.64], haube: [0, -0.16, -0.8], schneider: [0, -0.33, -0.66], fritteuse: [0, -0.34, -0.66], spueler: [0, -0.5, -0.78] };      // Lagerhalle: die Geräte
/** Ich-Sicht: Was man mit beiden Händen hält, bleibt auch im Hochformat zwischen ihnen. GROSS: so gross ist es im Bild (sonst 0.62) */
const BEIDE = new Set(['schale', 'tablett', 'caquelon', 'scheit', 'schneider', 'fritteuse', 'spueler', 'kiste', 'haube']), GROSS = { wein: 0.8, kaffee: 0.9, bier: 0.9, wecker: 0.74, spender: 0.7 };

const QA = new Quaternion(), QB = new Quaternion(), EU = new Euler();
/** Ich-Sicht: Die Flasche steht fest in der Faust (HALTEN.wein in haende.js). Dreht sich die Hand nach innen (kipp), dreht sie sich starr mit */
function flaschenlage(g, kipp = 0) { const p = HALTEN.wein.r; QA.setFromEuler(EU.set(p[3], p[4], p[5], 'YXZ')).invert().multiply(QB.setFromEuler(EU.set(HALTEN.wein.lehnt, p[4], 0, 'YXZ'))); g.quaternion.setFromEuler(EU.set(p[3], p[4], p[5] + kipp, 'YXZ')).multiply(QA); }

/** Woran man merkt, dass man etwas anderes in der Hand hat. Wie lange der Teller schon brennt (flamme) und wie viel Schaum darauf ist, ändert sich dauernd: Das malen brennerbild.js und loescherbild.js auf denselben Teller */
const sorte = (ding) => (ding.art === 'wein' ? 'wein' : JSON.stringify(ding, (k, x) => (k === 'flamme' || (ding.art === 'teller' && (k === 'schaum' || k === 'espuma')) ? undefined : x)));
/** Ein getragenes, geworfenes oder liegendes Ding */
export function dingBild(ding) {
  if (traegtMuehle(ding)) { const g = muehleBild(); g.userData.art = ding.art; return g; }      // Pfeffermühle (muehlenbild.js)
  const g = new Group(); g.userData.art = ding.art;
  if (ding.art === 'stuecke') { const h = new Haufen(); h.zeige(ding.teile); mitte(h); g.add(h); g.userData.zeige = (d) => { h.zeige(d.teile); mitte(h); }; } else if (ding.art === 'teller' || ding.art === 'caquelon') {      // caquelon (Berghütte): Das zeichnet das Tellerbild selbst
    if (ding.dreckig) { const n = ding.anzahl || 1, tab = aufTabletts(); for (let i = 0; i < n; i++) { const t = tab ? tablettNetz(i === n - 1) : tellerNetz(i === n - 1); t.position.y = i * (tab ? STAPELHOEHE : 0.028); g.add(t); } } else { const t = new TellerBild(); t.zeige(ding, hatDressing(ding.teile)); g.add(t); g.userData.zeige = (d) => t.zeige(d, hatDressing(d.teile)); }
  } else if (ding.art === 'loescher') { const o = G.loescher(); o.position.y = -0.2; o.rotation.y = -Math.PI / 2; g.add(o); } else if (ding.art === 'mopp') { const o = G.mopp(); o.position.set(0.12, -0.42, 0.1); o.rotation.x = 0.35; g.add(o); } else if (ding.art === 'wein') { const o = G.weinflasche(); o.position.y = -0.17; g.add(o); } else if (ding.art === 'scherben') g.add(G.scherben()); else if (ding.art === 'kaffee') { const o = G.kaffeetasse(ding.voll); o.position.y = -0.06; g.add(o); }
  else if (ding.art === 'hummer') { const h = new Hummer(); h.children[0].visible = false; g.userData.hummer = h; g.add(h); }
  else if (ding.art === 'sack') { const o = G.sackBild(ding.zutat); o.position.y = -0.1; g.add(o); } else if (ding.art === 'schale') { const o = G.gnSchale(); o.userData.setze(ding); o.position.y = 0.05; g.add(o); }      // Mensa
  else if (ding.art === 'bier') { const o = G.stange(ding.voll, ding.schaum); o.scale.setScalar(1.3); o.position.y = -0.09; g.add(o); }      // Goldener Ochsen
  else if (ding.art === 'scheit') { const o = scheite(ding.n); o.position.y = -0.05; g.add(o); }      // Berghütte
  else if (ding.art === 'brenner') g.add(brennerDing());      // Flambierbrenner
  else if (ding.art === 'geraet') { const o = G.geraetBild(ding.was); o.position.set(0, -0.12, G.GERAETETIEFE[ding.was] - 0.1); g.add(o); g.userData.anziehen = o.userData.anziehen; }      // Lagerhalle: ein Küchengerät
  else if (ding.art === 'haube') { const o = G.geraetBild('haube'); o.scale.setScalar(KLEIN); o.position.set(0, -0.14, 0.13); g.add(o); }      // die Silberhaube (haubenbild.js)
  festDing(ding, g);      // Hochzeit am See: Goldtablett, Tortenstock, Tortenmesser (orte/hochzeit/dinge.js)
  zugDing(ding, g);      // Speisewagen: die Kaffeekanne (orte/zug/dinge.js)
  return g;
}
// Was am Boden liegt, liegt flach und mit der Unterseite auf dem Boden: In der Hand hält man es anders (der Mopp steht dort senkrecht und hängt tief), darum steckte es vorher halb im Boden.
// Was fliegt, dreht sich um seine Mitte. LIEGT: so wird es hingelegt
const LIEGT = { mopp: [0, 0, Math.PI / 2], loescher: [0, 0, Math.PI / 2], brenner: [0, 0, Math.PI / 2], muehle: [0, 0, Math.PI / 2] }, KISTE = new Box3();
function hinlegen(ding, mittig) {
  const innen = dingBild(ding), g = new Group(), l = LIEGT[ding.art] || LIEGT[ding.was]; g.userData.art = ding.art; g.add(innen); if (l && !mittig && !ding.steht) innen.rotation.set(l[0], l[1], l[2]);
  innen.updateMatrixWorld(true); KISTE.setFromObject(innen); if (KISTE.isEmpty()) return g;
  innen.position.set(-(KISTE.min.x + KISTE.max.x) / 2, mittig ? -(KISTE.min.y + KISTE.max.y) / 2 : -KISTE.min.y, -(KISTE.min.z + KISTE.max.z) / 2); g.userData.zeige = innen.userData.zeige; g.userData.hummer = innen.userData.hummer; return g;
}
function ueberBoden(g, boden = 0.005, teil = g) { g.updateMatrixWorld(true); KISTE.setFromObject(teil); if (!KISTE.isEmpty() && KISTE.min.y < boden) g.position.y += boden - KISTE.min.y; }      // nichts taucht beim Drehen in den Boden
/** Gibt der Grafikkarte zurück, was eigens für g gebaut wurde. ab: Ältere Formen als diese (ihre Nummer) teilen sich mehrere, sie bleiben, ebenso alles aus den Sammlungen. Werkstoffe bleiben immer:
 *  Mit dem letzten seiner Art ginge auch sein Grafikprogramm, und das nächste Mal stockte es */
export function freigeben(g, ab) { g.traverse((o) => { const f = o.geometry; if (f && f.id > ab && !f.userData.geteilt) f.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
function mitte(h) { let x = 0, z = 0, n = 0; for (const m of h.netze.values()) { x += m.position.x; z += m.position.z; n++; } if (n) h.position.set(-x / n, 0, -z / n); }
/** Zeigt dieses Ding schon dasselbe wie vorher, nur etwas anders (Sauce dazu, ein Stück weniger)? Dann bleibt es stehen und wird nachgeführt, statt neu gebaut zu werden */
const nachgefuehrt = (g, ding) => { if (!g?.userData.zeige || !ding || ding.dreckig || g.userData.art !== ding.art) return false; g.userData.zeige(ding); return true; };

export class Welt {
  constructor(leinwand) {
    this.pixel = { value: 400 };      // halbe Bildhöhe in Bildpunkten: So gross zeichnet dunst.js den Staub
    const r = (this.r = new WebGLRenderer({ canvas: leinwand, antialias: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.shadowMap.autoUpdate = false; { const g = r.getContext(), i = g.getExtension('WEBGL_debug_renderer_info'), karte = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)), ohne = /swiftshader|llvmpipe|software|basic render/i.test(karte); this.guete = new Guete(window.devicePixelRatio, ohne); this.waermer = new Vorwaermer(r, ohne); leinwand.addEventListener('webglcontextrestored', () => this.waermer.nachladen()); } r.setPixelRatio(this.guete.wert); dingeAnziehen(r);
    this.szene = new Scene(); this.szene.background = new Color(HINTERGRUND); this.kamera = new PerspectiveCamera(40, 1, 0.05, 70);
    this.himmel = new HemisphereLight(0xffe6c8, 0x9a5c38, 2.1); this.sonne = new DirectionalLight(0xfff0d4, 2.3); this.sonne.castShadow = true; this.sonne.shadow.mapSize.set(1024, 1024); this.sonne.shadow.radius = 3.5; this.sonne.shadow.bias = -0.0008; this.sonne.shadow.normalBias = 0.004; Object.assign(this.sonne.shadow.camera, { left: -0.75, right: 0.75, top: 0.75, bottom: -0.75, near: 0.3, far: 5 }); this.sonne.shadow.intensity = 0; this.szene.add(this.himmel, this.sonne, this.sonne.target);
    this.raeume = { k: gr(this.szene), s: gr(this.szene) }; this.raeume.s.visible = false; this.stoff = { k: raumStoff(), s: raumStoff(RAUM.s.z1 + 0.16) }; for (const r of ['k', 's']) feinheit(this.stoff[r], !this.guete.schlicht); this.raum = 'k'; this.ort = this.planOrt = PLAN.id; this.bauten = {};      // ort: an welchem Ort die Bühne gerade steht. bauten: die gebackenen Räume je Ort
    this.teilchen = new Teilchen(); this.szene.add(this.teilchen); this.feil = new Feilbild(this); this.eckbild = new Eckbild(this); this.luftbild = new Luftbild(this); this.gruss = new Grussbild(this); this.schlacht = new Schlachtbild(this); this.dackel = new Dackelbild(this); this.kundschaft = new Kundschaft(this); this.speisekarten = new Kartenbild(this); this.schuld = new Schuldbild(this); this.luxus = new Luxusbild(this); this.brenner = new Brennerbild(this); this.muehle = new Muehlenbild(this); this.nase = new Nasenbild(this); this.haube = new Haubenbild(this); this.schaeumt = new Loescherbild(this);
    this.figuren = new Map(); this.gaeste = new Map(); this.tabletts = new Map(); this.flugbilder = new Map(); this.boeden = new Map(); this.hilfQ = new Quaternion(); this.angekommen = null; this.pfuetzen = new Map(); this.gef = {}; this.tische = {}; this.zeit = 0;
    this.kam = { von: new Vector3(0, 5.3, 8), nach: new Vector3(0, 0.6, -0.6), fov: 40, hart: 5 }; this.kamIst = { von: this.kam.von.clone(), nach: this.kam.nach.clone(), fov: 40 }; this.wackel = 0; this.mini = null; this.panik = 0; this.verrueckt = []; this.zuglicht = 0; this.sonnenschein = 1;
    // Ich-Sicht: Blick aus den eigenen Augen. Was man trägt, wird über das fertige Bild gezeichnet (eigene kleine Bühne), damit es nie in einer Wand steckt
    this.ichSicht = false; this.ichNah = 0; this.ichHoch = AUGE; this.ichRoll = 0; this.nurIch = {}; this.handSzene = new Scene(); this.handKamera = new PerspectiveCamera(52, 1, 0.02, 6); this.handHalter = gr(this.handSzene); this.handLicht = [new HemisphereLight(0xffe6c8, 0x9a5c38, 2.2), new DirectionalLight(0xfff0d4, 2.1)]; this.handLicht[1].position.set(-1, 2, 1.4); this.handLicht[1].castShadow = true; this.handLicht[1].shadow.intensity = 0; this.handSzene.add(...this.handLicht);      // dieselben Lichter wie im Raum (der Schatten bleibt unsichtbar): Dann passen dieselben Grafikprogramme, und wer zum ersten Mal einen Teller nimmt, wartet nicht auf neue
    this.einrichten(); this.groesse(); addEventListener('resize', () => this.groesse());
  }
  /** Die Datei eines gebackenen Raums ist da: auspacken (nebenan, siehe nebenan.js) und aufstellen. ort: wo er steht. ich: was man nur in der Ich-Sicht sieht (Decke, Vorderwand, Rückseiten der Möbel); das kommt
   *  erst nach dem Raum selbst, denn der weiss, wie das Licht fällt. Ins Bild kommt er, wenn die Bühne gerade an diesem Ort ist */
  async raumDazu(raum, puffer, ort = FINALE, ich = false) {
    const R = (planVon(ort) || PLAN).RAUM[raum], da = () => this.bauten[ort]?.[raum]?.userData.schein, teile = await raumAuspacken(puffer, { licht: ich && da() ? { sonne: da().sonne } : null, masse: { x0: R.x0, z0: R.z0, x1: R.x1, z1: R.z1 }, schrift: !ich && ort === FINALE && raum === 's' });
    const m = raumAusDatei(teile, this.stoff[raum]), { moebel, laub, schein, schrift } = m.userData; m.userData.dazu = [...moebel, laub, schein && dunst(schein, R, this.pixel)].filter(Boolean);      // dazu: die Möbel aus Blender, das Laub auf Bäumen und Hecken, Sonnenstrahlen, Lichtkegel und Staub
    (this.bauten[ort] ||= {})[ich ? 'ich' + raum : raum] = m; if (schrift) this.schriftSchalter = schrift; if (ort === this.ort) this.bautenAn(); return m.userData;
  }
  /** Die Bildgüte hat sich geändert (guete.js). Schlicht: für langsame Geräte, Räume ohne Relief, Glanzlichter, Sonnenflecken, Dunst und einzelne Blätter, dafür flüssig */
  gueteAn() {
    this.schaerfe(this.guete.schlicht); const S = [this.stoff.k, this.stoff.s], raum = this.bauten[this.ort]?.s || this.bauten[this.ort]?.k, wechseln = () => { for (const s of S) feinheit(s, !this.guete.schlicht); this.bautenAn(); };
    if (!raum || S.every((s) => s.fein === (this.guete.schlicht ? 0 : 1))) wechseln(); else this.waermer.waerme(...(this.andere = andereFeinheit(S, raum))).then(wechseln);      // die andere Fassung zuerst einrichten, sonst stockt es genau dort, wo es ohnehin schon zäh ist
  }
  /** Laub und Dunst eines Raums zeigen oder nicht. Schlicht: Vom Laub bleiben nur die ganzen Bäume, denn die bestehen allein aus ihrer Karte. Alles andere hat einen Kern, der auch ohne Blätter stimmt */
  dazuAn(m, an) { const s = this.guete.schlicht; for (const x of m.userData.dazu) { const { alle, baeume, fest } = x.userData; if (alle) x.geometry.instanceCount = s ? baeume : alle; x.visible = an && (!s || fest || baeume > 0); } }
  /** Hängt die gebackenen Räume des Orts ein, an dem die Bühne steht */
  bautenAn() { const B = this.bauten[this.ort] || {}; this.nurIch = {}; for (const r of ['k', 's']) { if (B[r]) glanzlichter(this.stoff[r], B[r].userData.lampen, B[r].userData.schein?.rundum); const dazu = (m) => { if (m.parent !== this.raeume[r]) this.raeume[r].add(m); for (const x of m.userData.dazu) if (x.parent !== this.raeume[r]) this.raeume[r].add(x); this.dazuAn(m, true); }; if (B[r]) dazu(B[r]); const i = B['ich' + r]; if (i) { dazu(i); this.nurIch[r] = i; } } this.wandschrift = this.ort === FINALE ? this.schriftSchalter : null; this.wandschrift?.(!this.istTitel); this.sichtAn(); }
  /** Bereitet alles vor, was an diesem Ort fest dasteht, und die losen Dinge, die es nur dort gibt. Eingelöst, wenn man ihn betreten kann, ohne dass etwas stockt (vorwaermen.js) */
  waerme(ort) { for (const f of this.leuteVoraus(ort)) this.waermer.nebenbei(f); return Promise.all([this.waermer.waermeVorrat(), this.waermer.waerme(Object.values(this.bauten[ort] || {}).flatMap((m) => [m, ...m.userData.dazu]), musterDing('dinge'), musterDing(ort), musterDing('luxus')), planVon(ort)?.HALLE && this.schneiderVoraus()]); }
  /** Die Schneidemaschine rechnet sich ihr Metall selbst und hat einen eigenen Werkstoff: Beides soll nicht erst entstehen, wenn man sie sieht */
  async schneiderVoraus() { await maschineVoraus(this.r); const o = G.geraetBild('schneider'); o.userData.anziehen(this.r); return this.waermer.waerme(o); }
  /** Wer an diesem Ort auftauchen kann, als Arbeiten: Jede baut die Formen einer Figur (figuren.js hebt sie auf). Sonst entstünden sie erst, wenn der Gast zur Tür hereinkommt, und dann stockt das Bild */
  leuteVoraus(ort) {
    if (planVon(ort)?.HALLE) return [0, 1, 2, 3].map((i) => () => { new Figur('koch' + i); });      // Lagerhalle: nur Köche
    const D = datenVon(ort); return [...new Set([...gaesteVon(ort).map((g) => g.figur), D.CAR?.figur, ort === FINALE && KRITIKER.figur, regeln(ort).dackel && D.DACKEL.figur, ...(D.FEST?.leute || []).map(([f]) => f)])].filter(Boolean).map((f) => () => { new Figur(f); }).concat(regeln(ort).dackel ? [() => { this.dackel.voraus(); }] : [], regeln(ort).schlacht ? this.muehle.kleckse() : [], regeln(ort).speisekarte ? this.speisekarten.voraus(ort) : []);
  }
  /** Danach in Ruhe, was erst später gebraucht wird: die Bildchen für die Zettel */
  waermeRest(ort) { for (const f of bildchenVoraus(this, ort)) this.waermer.nebenbei(f); return this.waermer.waerme(); }
  /** Der alte Ort geht: Was dort eigens gebaut wurde (Kulissen, Geräte, was am Boden liegt), wird jedes Mal neu gebaut und bliebe sonst auf der Grafikkarte liegen. Die gebackenen Räume bleiben */
  ausraeumen() { const B = new Set(Object.values(this.bauten[this.ort] || {}).flatMap((m) => [m, ...m.userData.dazu])); for (const r of ['k', 's']) { for (const x of this.raeume[r].children) if (!B.has(x)) freigeben(x, this.einzug); this.raeume[r].clear(); } }
  /** Umzug: Die Bühne steht ab jetzt an diesem Ort. Alles Eingerichtete wird nach dessen Grundriss neu gebaut, die gebackenen Räume kommen dazu (sobald sie geladen sind) */
  ortWechseln(ort) {
    const p = amOrt(ort); if (p.id === this.planOrt) return false; this.buehne?.weg?.(this); this.feil.leeren(); this.luxus.leeren(); this.brenner.leeren(); this.muehle.leeren(); this.haube.leeren(); this.schaeumt.leeren(); this.luftbild.leeren(); this.gruss.leeren(); this.schlacht.leeren(); this.dackel.leeren(); this.ausraeumen(); this.planOrt = p.id; this.ort = kulisse(p.id);      // ein Versuch spielt in den Räumen eines anderen Orts
    this.sonnenschein = 1; for (const o of this.boeden.values()) { o.h.removeFromParent(); freigeben(o.g, this.einzug); } this.boeden.clear(); this.pfuetzen.clear(); for (const b of this.flugbilder.values()) { this.szene.remove(b.g); freigeben(b.g, this.einzug); } this.flugbilder.clear(); for (const b of this.tabletts.values()) b.g.removeFromParent();
    this.stapelN = this.spuelerN = -1; this.mini = null; this.einrichten(); this.bautenAn(); this.zeigeRaum(this.raum, true); return true;
  }
  /** Ich-Sicht an oder aus: Decke und Vorderwand gibt es nur von innen, und die Saaltür ist dann mannshoch */
  set sicht(ich) { this.ichSicht = !!ich; this.ichNah = 0; this.sichtAn(); }
  /** Im Titelbild schaut man von vorne in den Saal wie im Blick von oben: also ohne Vorderwand und mit der halbhohen Tür */
  sichtAn() { const an = (this.ichSicht || !!this.fremd || !!this.mini?.ganz) && !this.istTitel, B = this.bauten[this.ort] || {}; this.licht(); for (const r in this.nurIch) { this.nurIch[r].visible = an; this.dazuAn(this.nurIch[r], an); } for (const r of ['k', 's']) for (const x of B[r]?.userData.dazu || []) for (const y of x.children) if (y.userData.ich) y.visible = an; this.hineinAn(); this.stoff.s.uniforms.vorne.value = an ? 99 : RAUM.s.z1 + 0.16; this.stoff.s.uniforms.mitte.value = RAUM.s.quer ? 999 : RAUM.s.tuer; const t = this.tuer.s; if (t) { for (const f of t.halb) f.visible = !an; for (const f of t.ganz) f.visible = an; } }
  /** Ich-Sicht im Gästebereich: Durch die offene Durchreiche (PLAN.DURCH) schaut man in die Küche. Gebacken ist dort nur, was immer gleich dasteht. Pfannen, Körbe, Bretter, der goldene Wagen, was am Boden liegt und wer dort arbeitet kommt aus der Küche selbst, um D.d verschoben (hinein).
   *  Ihre Wände bleiben dabei weg (Ebene 1 zeichnet niemand), und was es auf beiden Seiten gibt, ebenso (nurHier: der Teller am Pass, die Schwingtür). soll: false für das kleine Bild unter der Uhr, das die Küche selbst zeigt (eckbild.js) */
  hineinAn(soll = true) {
    const D = PLAN.DURCH, K = this.raeume.k, an = soll && !!D && !PLAN.HALLE && this.raum === 's' && (this.ichSicht || !!this.fremd) && !this.istTitel, war = this.hinein; this.hinein = an; if (!an && !war) return;
    K.visible = an || this.raum === 'k'; K.position.set(0, 0, 0); if (an) K.position[D.a] = -D.d; if (this.nurHier) this.nurHier.visible = !an; const B = this.bauten[this.ort] || {}, weg = an ? [B.k, B.ichk].filter(Boolean) : [], ebene = (m, n) => { for (const x of [m, ...m.userData.dazu]) x.traverse((y) => y.layers.set(n)); };
    for (const m of this.ausgeblendet || []) if (!weg.includes(m)) ebene(m, 0); for (const m of weg) ebene(m, 1); this.ausgeblendet = weg;      // Sie werden dort wieder gezeigt, wo sie ausgeblendet wurden: Inzwischen kann die Bühne an einem andern Ort stehen, und dann fehlte beim nächsten Besuch die ganze Küche
  }
  /** Sieht man diesen Kollegen von draussen durch die Öffnung? rand: so weit vom Rahmen weg. Zeigt ihn gerade das kleine Bild, steht er nicht verschoben (imEck) */
  durchsLoch(f, rand = 0) {
    const D = PLAN.DURCH, K = this.kamera.position; if (!D || !this.hinein) return false; const p = { x: f.position.x, y: f.position.y + 1.15, z: f.position.z }; if (f.imEck) p[D.a] -= D.d;
    const u = (D.rand - K[D.a]) / (p[D.a] - K[D.a] || 1e-6), b = K[D.b] + (p[D.b] - K[D.b]) * u, y = K.y + (p.y - K.y) * u; if (!(u > 0 && u < 1 && b > D.offen[0] + rand && b < D.offen[1] - rand && y > D.y[0] && y < D.y[1])) return false; const q = this.schirm(p.x, p.y, p.z); return !!q && q.x > 0 && q.x < this.b && q.y > 0 && q.y < this.h;
  }
  /** Für einen Moment durch fremde Augen schauen (proben/stille.js): { gast: wessen Augen (die Figur selbst sieht man dann nicht), von, nach, fov }. Danach wieder null: Es ist ein harter Schnitt, die Kamera fliegt nicht */
  set fremdSicht(v) { const neu = !v !== !this.fremd; this.fremd = v; if (neu) { this.schnitt = true; this.sichtAn(); } }
  get fremdSicht() { return this.fremd || null; }
  /** Titelbild: Dort steht das grosse Logo davor, also verschwindet derselbe Schriftzug an der Wand */
  set titel(an) { this.istTitel = an; this.wandschrift?.(!an); this.sichtAn(); }
  get titel() { return this.istTitel; }
  groesse() { const b = innerWidth, h = innerHeight; this.r.setSize(b, h, false); this.seite = b / h; this.kamera.aspect = this.seite; this.kamera.updateProjectionMatrix(); this.handKamera.aspect = this.seite; this.handKamera.updateProjectionMatrix(); this.b = b; this.h = h; this.schaerfe(); }
  /** So fein wird gezeichnet (guete.js). Eine neue Leinwand anzulegen hält das Bild eine Zehntelsekunde an. Darum bleibt sie, und gemalt wird nur noch auf einen Teil davon (unten links), den der Browser aufs
   *  ganze Fenster streckt. neu: Gerade schaut niemand hin (Umzug, Zeitung), oder das Gerät ist so langsam, dass sich auch die kleinere Leinwand lohnt */
  schaerfe(neu = false) {
    const r = this.r, g = this.guete; if (neu && Math.abs(r.getPixelRatio() - g.wert) > 0.01) r.setPixelRatio(g.wert);
    const d = r.getPixelRatio(), q = Math.min(1, g.wert / d), s = r.domElement.style, [b, h] = [this.b, this.h].map((x) => (q < 1 ? Math.ceil(x * q * d + 1) / d : x));      // ein Punkt mehr, damit am Rand kein Strich bleibt
    this.grob = q; this.flaeche = [b, h]; r.setViewport(0, 0, b, h); this.pixel.value = (h * d) / 2; s.transformOrigin = '0 100%'; s.transform = q < 1 ? `scale(${1 / q})` : '';      // grob, flaeche: Wer zwischendurch etwas Kleines auf die Leinwand zeichnet, rechnet damit und stellt danach flaeche wieder ein (eckbild.js)
  }

  /** Alles, was in den Räumen steht und sich bewegt oder ändert, nach dem Grundriss des Orts (PLAN). Bei jedem Umzug wird es neu gebaut */
  einrichten() {
    this.einzug = new BufferGeometry().id;      // Formen mit einer höheren Nummer sind erst seit dem Einzug entstanden (freigeben)
    const k = this.raeume.k, s = this.raeume.s, fein = !PLAN.SCHIENE, schatten = (x) => { x.castShadow = true; }; this.gef = {}; this.tische = {}; this.glaeser = {}; this.melder = {}; this.geraete = {}; this.tabletts = new Map(); this.buehne = buehneVon(PLAN.id); this.flink = new Flink(this);
    const melder = (id) => { const q = STATIONEN[id], m = new Mesh(new SphereGeometry(0.1, 16, 12), new MeshBasicMaterial({ color: 0xffa02a })), rand = new Mesh(new SphereGeometry(0.125, 16, 12), new MeshBasicMaterial({ color: 0x2a1512, side: 1 })); m.add(rand); m.position.set(q.x, 1.5, q.z); m.visible = false; k.add(m); this.melder[id] = m; };      // Meldelicht: In der Sicht von oben steht man vor dem Gerät und verdeckt es, das Licht schwebt über dem Kopf
    for (const id of PLAN.PFANNEN) { const q = STATIONEN[id], g = gr(k, q.x, PFANNE_H, q.z); const p = gr(g); if (q.rost) p.add(G.schwenkrost(), new Group()); else p.add(G.pfanne(), G.oel()); const h = new Haufen(); p.add(h); this.gef[id] = { g, p, h }; }      // Chilbi: ein Schwenkrost über der Glut, ohne Öl
    for (const id of PLAN.TOEPFE) { const q = STATIONEN[id], g = gr(k, q.x, PFANNE_H, q.z), h = new Haufen(), w = G.kochwasser(); g.add(G.kochtopf(), h, w); this.gef[id] = { g, p: g, h, w }; }
    this.gas = new InstancedMesh(new ConeGeometry(0.017, 0.1, 5).translate(0, 0.05, 0), new MeshBasicMaterial(), 64); this.gas.frustumCulled = false; for (let i = 0; i < 64; i++) this.gas.setColorAt(i, new Color(i % 2 ? 0x3d8bff : 0x8ed2ff)); this.gas.count = 0; k.add(this.gas);
    for (const id of PLAN.BRETTER) { const q = STATIONEN[id], g = gr(k, q.x, q.h + 0.001, q.z), h = new Haufen(), m = G.messer(); m.rotation.set(Math.PI / 2, 0, 0.12); m.position.set(0.16, 0.008, -0.2); g.add(h, m); this.gef[id] = { g, h, m }; }
    this.nurHier = gr(k); for (const id of PLAN.PASS) { const q = STATIONEN[id], l = Object.values(STATIONEN).find((x) => x.art === 'luke' && x.pass === id), a = new TellerBild(), b = new TellerBild(); a.position.set(q.x, fein ? THEKE + 0.002 : q.h + 0.002, q.z); b.position.set(l.x, fein ? 0.747 : l.h + 0.002, l.z); a.visible = b.visible = false; if (aufTabletts()) a.rotation.y = b.rotation.y = -Math.PI / 2; this.nurHier.add(a); s.add(b); this.gef[id] = { teller: a, spiegel: b, ort: q }; }      // Tabletts liegen quer: Die Seite, an der geschöpft wird, schaut zur Küche
    if (STATIONEN.spuele) { const q = STATIONEN.spuele, g = gr(k, q.x, 0.545, q.z), h = new Haufen(), t = gr(g); g.add(h); this.gef.spuele = { g, h, t, n: -1 }; }
    { const q = STATIONEN.teller, S = PLAN.SCHIENE?.stapel; this.stapel = q ? gr(k, q.x, fein ? THEKE : q.h - 0.008, q.z) : S ? gr(s, S[0], PLAN.SCHIENE.y, S[1]) : null; this.stapelN = -1; }      // Mensa: Statt Tellern liegen die gewaschenen Tabletts hinten auf der Rollenbahn
    // Fritteusen und Schneidemaschine: Sie stehen von Anfang an bereit und werden nur sichtbar geschaltet (gekauft, oder sie gehören zum Haus)
    for (const id of PLAN.FRITTEUSEN) { const q = STATIONEN[id], g = gr(k, q.x, THEKE, q.z), m = G.fritteuse(), h = new Haufen(); h.position.y = G.FRITT.korb * G.FRITT.mass; g.add(m, h); g.rotation.y = q.dreh || 0; g.visible = false; g.traverse(schatten); this.gef[id] = { g, h, m }; melder(id); }
    if (STATIONEN.schneider) { const q = STATIONEN.schneider, g = gr(k, q.x, THEKE, q.z), m = G.schneidemaschine(), h = new Haufen(); h.position.set(G.SCHNEID.mitte, G.SCHNEID.hoch, 0); g.add(m, h); g.visible = false; g.traverse(schatten); this.gef.schneider = { g, h, m }; melder('schneider'); }
    // Gekaufte Geräte ohne eigene Station (PLAN.STELLPLATZ): Geschirrspüler, Wecker, Saucenspender
    { const O = PLAN.STELLPLATZ || {}; if (O.spueler) { const m = G.geschirrspueler(tellerNetz); m.position.set(O.spueler[0], 0.1, O.spueler[1]); this.geraete.spueler = m; } if (O.wecker) { const m = G.kuechenwecker(); m.position.set(O.wecker[0], THEKE, O.wecker[1]); this.geraete.wecker = m; } if (O.spender) { const m = G.saucenspender(O.spender[3]); m.position.set(O.spender[0], THEKE, O.spender[1]); m.rotation.y = O.spender[2] || 0; this.geraete.spender = m; }
      this.klappe = 0; this.klingelt = 0; for (const o of Object.values(this.geraete)) { o.visible = false; o.traverse(schatten); k.add(o); } }
    const ort = (o, id, y) => { const q = STATIONEN[id]; if (!q) return null; o.position.set(q.x, y, q.z); k.add(o); return o; };
    this.loescher = ort(G.loescher(), 'loescher', 0.42); this.mopp = ort(G.mopp(), 'mopp', 0.05); this.mopp.rotation.x = -0.06; this.eimer = ort(G.muelleimer(PLAN.EIMER), 'muell', 0); this.becken = ort(G.becken(), 'becken', THEKE); this.beckenHummer = this.becken ? new Hummer() : null; if (this.becken) { this.beckenHummer.children[0].visible = false; this.becken.add(this.beckenHummer); }
    if (!this.hummer) { this.hummer = new Hummer(); this.szene.add(this.hummer); this.hummer.visible = false; }
    // Schwingtüren: in beiden Räumen dieselben zwei Flügel, schwingen mit Feder. Im Gästeraum stehen sie vorne im Bild und sind darum halbhoch
    { const T = PLAN.TUER || {}; this.glas = { k: new MeshBasicMaterial({ color: T.glas?.[0] ?? 0x7a2018 }), s: new MeshBasicMaterial({ color: T.glas?.[1] ?? 0xc99a58 }) }; this.tuer = {};
      for (const r of PLAN.HALLE ? [] : ['k', 's']) {      // halb: Die Tür steht vorne im Bild (Saal, von oben gesehen). Sitzt sie in einer Seitenwand (quer), ist sie immer ganz, und ihr Rahmen ist um eine Vierteldrehung gedreht
        const w = RAUM[r], b = w.tuerBreite / 2 - 0.006, halb = r === 's' && !w.quer, rahmen = gr(r === 'k' ? this.nurHier : this.raeume[r], w.tuer, 0, w.tuerZ), blatt = () => (halb ? G.halberFluegel(b, T) : G.tuerfluegel(b, 2.04, this.glas[r], T)), a = gr(rahmen, -w.tuerBreite / 2, 0, halb ? 0.08 : 0), c = gr(rahmen, w.tuerBreite / 2, 0, halb ? 0.08 : 0), e = blatt(), f = blatt(); if (w.quer) rahmen.rotation.y = Math.PI / 2; a.add(e); f.rotation.y = Math.PI; c.add(f); this.tuer[r] = { a, c, w: 0, v: 0, hin: w.hinein, halb: halb ? [e, f] : [], ganz: [] }; if (halb) { const g = G.tuerfluegel(b, 2.04, this.glas.s, T), h = G.tuerfluegel(b, 2.04, this.glas.s, T); h.rotation.y = Math.PI; g.visible = h.visible = false; a.add(g); c.add(h); this.tuer.s.ganz = [g, h]; } } }
    // Tische: der Teller vor dem Gast. An der Schiene steht er auf dem Tablett, und das bleibt mit dem leeren Teller stehen
    { const vor = fein ? 0.22 : 0.06; for (const id of PLAN.TISCHE) { const q = STATIONEN[id], t = new TellerBild(); t.position.set(q.x, TISCH + 0.004, q.z - vor); if (q.steh) t.position.set(q.x - 0.04, q.h + 0.002, q.z + 0.03); t.visible = false; s.add(t); this.tische[id] = t; if (!fein && !aufTabletts() && !q.steh && q.bank === undefined) { const b = G.schieneTablett(); b.rotation.y = Math.PI / 2; b.position.set(q.x, TISCH + 0.001, q.z - vor); t.position.y = TISCH + 0.001 + b.userData.hoch; b.visible = false; s.add(b); t.userData.tablett = b; } } }
    // Wo es Wein gibt, steht auf jedem Tisch ein Glas (GLASORT, vom Tisch aus). Wie voll es ist und was daneben ging, kommt aus dem Zustand
    if (regeln(PLAN.id).wein) for (const id of PLAN.TISCHE) { const q = STATIONEN[id], glas = G.tischglas(WEIN.gut[0], WEIN.gut[1]), fleck = G.pfuetzeBild('wein'); glas.position.set(q.x + GLASORT[0], TISCH + 0.001, q.z + GLASORT[1]); fleck.position.set(q.x + GLASORT[0] - 0.04, TISCH + 0.001, q.z + GLASORT[1] + 0.17); fleck.visible = false; s.add(glas, fleck); this.glaeser[id] = { glas, fleck, voll: -1, f: -1 }; }
    this.pianist = FLUEGEL ? new Figur('pianist') : null; if (this.pianist) s.add(this.pianist);
    // Vorne endet die Fensterwand. Daneben steht eine Blende im Dunkel des Hintergrunds, sonst sähe man auf breiten Bildschirmen aussen die Häuser
    { const w = RAUM.s, b = new Mesh(new PlaneGeometry(6, 5), new MeshBasicMaterial({ color: HINTERGRUND })); b.position.set(w.x0 - 3, 2.4, w.z1 + 0.16); b.visible = !PLAN.DRAUSSEN; s.add(b); this.blende = b; }      // DRAUSSEN: Auf einem Platz im Freien gibt es keine Kulisse zu verstecken
    if (regeln(PLAN.id).gruss) this.gruss.einrichten();
    if (!this.pfeil) {      // einmal für alle Orte: Pfeil, Ring und der Schatten im Minispiel
      this.pfeil = gr(this.szene); { const m = new MeshBasicMaterial({ color: 0xffc93c, depthTest: false, transparent: true }), a = new Mesh(new CylinderGeometry(0.16, 0, 0.26, 4), m), b = new Mesh(new CylinderGeometry(0.06, 0.06, 0.2, 4), m); b.position.y = 0.22; a.renderOrder = b.renderOrder = 9; this.pfeil.add(a, b); this.pfeil.visible = false; }
      this.ring = new Mesh(new RingGeometry(0.34, 0.4, 28), new MeshBasicMaterial({ color: 0xffe7a8, transparent: true, opacity: 0.85, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.02; this.ring.visible = false; this.szene.add(this.ring);
      this.schattenfang = new Mesh(new PlaneGeometry(3, 3), new ShadowMaterial({ color: 0x2a0f04, opacity: 0.5 })); this.schattenfang.rotation.x = -Math.PI / 2; this.schattenfang.receiveShadow = true; this.schattenfang.visible = false; this.schattenfang.renderOrder = 1; this.szene.add(this.schattenfang);
    }
    this.luxus.einrichten(k); this.brenner.einrichten(); this.muehle.einrichten(); this.haube.einrichten(); this.schaeumt.einrichten(); this.buehne?.einrichten(this, k, s);
  }
  zeigeRaum(raum, hart) {
    if (raum === this.raum && !hart) return; this.raum = raum; this.raeume.k.visible = raum === 'k'; this.raeume.s.visible = raum === 's'; this.hineinAn(); this.licht(); if (this.ichSicht && !this.titel) this.ichNah = 1;
    // Der Blick beginnt nah bei der Tür und geht dann auf
    if (raum === 's') { const x = RAUM.s.quer ? RAUM.s.tuer * 0.6 : RAUM.s.tuer; this.kamIst.von.set(x, 3.7, RAUM.s.z1 + 4.7); this.kamIst.nach.set(x, 0.8, RAUM.s.z1 - 2.6); } else { const w = RAUM.k; this.kamIst.von.set(w.tuer * 0.75, 3.4, w.z0 + 7.6); this.kamIst.nach.set(w.tuer * 0.8, 0.8, w.z0 + 1.2); }
    this.teilchen.matt.l = []; this.teilchen.hell.l = []; this.teilchen.dampf.l = [];      // auch der Dampf bleibt im Raum, aus dem man kommt
  }

  /** In «Das war nur der Zug» (Versuch 4) spielt die Welt verrückt (abend.js): Vollmond macht alles bläulich, nach fünf Espresso zittern alle */
  stimmung(verrueckt) { this.verrueckt = verrueckt; this.mond = verrueckt.includes('mond'); this.zuglicht = 0; this.licht(); }
  licht() {
    this.schein = this.bauten[this.ort]?.[this.raum]?.userData.schein; const proben = scheinAn(this.schein) && !this.guete.schlicht; if (this.guete.schlicht) LICHT.fensterZahl.value = 0;
    const k = this.raum === 'k', m = this.mond, L = PLAN.LICHT || {}; this.himmel.intensity = k ? 2.1 : 1.75; this.sonne.intensity = k ? 2.3 : 1.9; this.himmel.color.set(m ? 0xd6e2ff : L.himmel ?? 0xffe6c8); this.himmel.groundColor.set(m ? 0x5a5f96 : L.boden ?? 0x9a5c38); this.sonne.color.set(m ? 0xe6ecff : L.sonne ?? (k ? 0xfff0d4 : 0xffdcae));      // LICHT: An anderen Orten fällt anderes Licht auf Figuren und Essen (passend zum gebackenen Raum)
    // Köche, Gäste und lose Dinge nehmen das gebackene Licht ihres Standorts an (licht.js). Dunkel wird es nur im Tunnel (orte/zug/buehne.js)
    { const f = (a) => 0.3 * a.r + 0.55 * a.g + 0.15 * a.b; LICHT.duester.value = 0; this.probenKraft = !proben ? 0 : m ? 0.45 : 0.85; LICHT.sondenKraft.value = this.probenKraft * (this.mini && !this.mini.ganz ? 0.3 : 1); LICHT.sondenHell.value = this.himmel.intensity * (f(this.himmel.color) + f(this.himmel.groundColor)) * 0.5 * 1.12; this.sonneAn(); }
    this.handLicht[0].intensity = 2.2; this.handLicht[1].intensity = 2.1; this.handLicht[0].color.copy(this.himmel.color); this.handLicht[1].color.copy(this.sonne.color);
    const h = m ? NACHT : L.grund ?? HINTERGRUND; this.szene.background.set(m || !this.ichSicht || this.istTitel ? h : L.ferne ?? h); this.blende.material.color.set(h); for (const r of ['k', 's']) { const u = this.stoff[r].uniforms; u.dunkel.value = 0; u.grund.value.set((h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255); }      // ferne: Wer in der Ich-Sicht steil durchs Fenster hinaufschaut, sieht über die Kulisse hinaus: dort Himmel, nicht Schwarz
  }
  /** Wie stark die Sonne gerade durchs Fenster scheint: 1 wie gebacken, 0 gar nicht (im Tunnel) */
  sonneAn() { const so = this.schein?.sonne, k = so ? so.kraft * (this.sonnenschein ?? 1) * (this.mond ? 0.6 : 1) : 0; if (so) LICHT.sonneFarbe.value.fromArray(so.farbe).multiplyScalar(k); }

  // ---------- Zustand übernehmen ----------
  /** Zeigt, was in einem Gefäss ist: der Teller am Pass, die Stücke auf dem Brett, der Stapel in der Spüle */
  zeigeGef(id, g) {
    const b = this.gef[id]; if (!b || !g) return; if (b.teller) { for (const t of [b.teller, b.spiegel]) { t.visible = !!g.teller; if (g.teller) t.zeige(g.teller, hatDressing(g.teller.teile)); } } else if (this.mini?.z !== id) { b.h.sanft = STATIONEN[id]?.art === 'brett' ? (g.wer ? 2 : 1) : STATIONEN[id]?.art === 'pfanne' && g.wer ? 2 : 0; b.h.zeige(g.teile); }
    if (b.t && b.n !== g.schmutzig) { b.n = g.schmutzig; b.t.clear(); const tab = aufTabletts(); for (let i = 0; i < Math.min(6, g.schmutzig); i++) { const oben = i === Math.min(6, g.schmutzig) - 1, t = tab ? tablettNetz(oben) : tellerNetz(oben); t.scale.setScalar(0.82); t.position.set(i % 2 * 0.03, tab ? i * STAPELHOEHE * t.scale.y - 0.014 : 0.01 + i * 0.035, 0); if (tab) t.rotation.y = (i % 3 - 1) * 0.14; else t.rotation.set(0.06 * (i % 3 - 1), i * 2, 0.05 * (i % 2)); b.t.add(t); } }
  }
  uebernehmen(stand) {
    const z = stand.z, neu = stand.geaendert; if (!z || !neu.size) return; const alles = neu.has('*'), hat = (p) => alles || [...neu].some((x) => x === p || x.startsWith(p + '/'));
    for (const id in this.gef) if (hat('gef/' + id) || hat('gar/' + id)) {
      const g = z.gef[id]; if (!g) continue; if (this.mini?.z === id) { this.mini.neuerStand?.(g); if (!['pfanne', 'topf'].includes(STATIONEN[id].art)) continue; }
      this.zeigeGef(id, g);
    }
    for (const id in this.geraete) this.geraete[id].visible = hatGeraet(z, id); for (const id of PLAN.FRITTEUSEN) this.gef[id].g.visible = steht(z, id); if (this.gef.schneider) { const q = this.gef.schneider; q.g.visible = steht(z, 'schneider'); if (q.g.visible) q.m.userData.anziehen(this.r); }
    if (hat('gef/spuele') && this.geraete.spueler) { const g = z.gef.spuele, n = g.sauber || 0; if (this.spuelerN !== n) { this.spuelerN = n; if (n) this.geraete.spueler.userData.teller(n); } }
    if (this.stapel && hat('stapel') && this.stapelN !== z.stapel) { this.stapelN = z.stapel; this.stapel.clear(); const tab = aufTabletts(); for (let i = 0; i < z.stapel; i++) { const t = tab ? tablettNetz() : tellerNetz(); t.position.set((i * 37 % 7 - 3) * 0.002, i * (tab ? STAPELHOEHE : 0.03), (i * 23 % 5 - 2) * 0.002); if (tab) t.rotation.y = -Math.PI / 2 + (i * 37 % 5 - 2) * 0.012; this.stapel.add(t); } }
    this.loescher.visible = z.geraete.loescher; this.mopp.visible = z.geraete.mopp; if (this.beckenHummer) this.beckenHummer.visible = !z.hummer.los && !z.hummer.getragen;
    for (const [id, o] of this.boeden) if (!z.boden[id]) { o.h.removeFromParent(); freigeben(o.g, this.einzug); this.boeden.delete(id); }
    for (const id in z.boden) if (alles || !this.boeden.has(id) || neu.has('boden/' + id)) { const b = z.boden[id], alt = this.boeden.get(id); if (alt) { alt.h.removeFromParent(); freigeben(alt.g, this.einzug); } const g = hinlegen(b.ding), h = new Group(); g.position.set(b.x, 0.01 + hoehe(b.x, b.z) + (b.y || 0), b.z); g.rotation.y = b.w; g.add(bodenschatten(b.y ? 0.15 : 0.26)); h.add(g); this.raeume[b.raum].add(h); const o = { g, h, raum: b.raum, x: b.x, z: b.z, w: b.w, boden: 0.01 + hoehe(b.x, b.z) + (b.y || 0), seit: this.zeit }; this.boeden.set(id, o); if (!alt && !alles && !b.ding.steht) this.landen(o); }
    for (const [id, o] of this.pfuetzen) if (!z.pfuetzen[id]) { this.raeume[o.raum].remove(o.g); freigeben(o.g, this.einzug); this.pfuetzen.delete(id); }
    for (const id in z.pfuetzen) if (!this.pfuetzen.has(id)) { const p = z.pfuetzen[id], g = G.pfuetzeBild(p.art); g.position.set(p.x, hoehe(p.x, p.z), p.z); this.raeume[p.raum].add(g); this.pfuetzen.set(id, { g, raum: p.raum }); }
    for (const id in this.tische) { const t = z.tische[id], g = t.gast && z.gaeste[t.gast], b = this.tische[id]; if (g?.teller && ((g.sitzt ?? true) || (g.zustand === 'isst' && STATIONEN[id].steh))) { b.visible = true; b.zeige(g.teller, hatDressing(g.teller.teile)); } else { b.visible = t.dreckig; if (t.dreckig) b.zeige({ teile: [], sauce: [], gruen: [], dreckig: true, tablett: aufTabletts() }); } if (b.userData.tablett) { b.userData.tablett.visible = b.visible; b.userData.tablett.userData.tasse.visible = !!g?.glas && b.visible; } }      // sitzt: An der Schiene ist der Tisch schon vergeben, während der Gast sein Tablett noch hinträgt
    // Wer geht, hat ausgetrunken: Im Glas bleibt ein Rest, bis jemand abräumt. Wer gerade einschenkt, sieht sein eigenes Glas (das Minispiel zeichnet es)
    for (const id in this.glaeser) { const t = z.tische[id], G_ = this.glaeser[id], voll = t.dreckig && !t.gast ? Math.min(t.glas || 0, 0.07) : t.glas || 0, f = t.fleck || 0; if (G_.voll !== voll && this.mini?.z !== id) { G_.voll = voll; G_.glas.userData.setze(voll); } if (G_.f !== f) { G_.f = f; G_.fleck.visible = f > 0; G_.fleck.scale.setScalar(0.14 + 0.2 * Math.sqrt(f)); } }
    for (const [id, f] of this.figuren) if (!z.sp[id]) { f.removeFromParent(); this.figuren.delete(id); }
    for (const id in z.sp) { const s = z.sp[id]; let f = this.figuren.get(id); if (f && f.farbe !== s.farbe) { f.removeFromParent(); f = null; } if (!f) { f = new Figur('koch' + s.farbe); f.farbe = s.farbe; this.figuren.set(id, f); this.szene.add(f); } if (alles || neu.has('sp/' + id)) this.inHand(f, s.hand); }
    for (const [id, f] of this.gaeste) if (!z.gaeste[id]) { f.removeFromParent(); this.gaeste.delete(id); }
    for (const [id, b] of this.tabletts) if (!z.gaeste[id]) { b.g.removeFromParent(); this.tabletts.delete(id); }
    for (const id in z.gaeste) if (!this.gaeste.has(id)) { const f = new Figur(z.gaeste[id].figur); this.buehne?.gast?.(f); this.gaeste.set(id, f); this.szene.add(f); }
    this.buehne?.uebernehmen?.(this, z); neu.clear();
  }
  /** Schiene: Durch die Durchreiche sieht man, wer im anderen Raum davorsteht. Liefert, um wie viel die Figur im Bild verschoben wird, sonst null */
  /** Dasselbe für Geworfenes: 0 im eigenen Raum; drüben sieht man es nur hinter der eigenen Wand oder auf Breite der Öffnung (dort fliegt es gleich hindurch); sonst null */
  /** Etwas ist eben am Boden angekommen: Es prallt kurz auf, rollt ein Stück und bleibt dann flach liegen, wo die Küche es hingelegt hat. Kam es geflogen, geht es so weiter, wie es flog; sonst fällt es aus der Hand */
  landen(o) {
    const a = this.angekommen, frisch = a && a.raum === o.raum && this.zeit - a.seit < 0.8 && Math.hypot(a.x - o.x, a.z - o.z) < 1.2, z = Math.random() * 6.28;
    o.schatten = o.g.children.at(-1); o.schatten.visible = false;
    o.flug = { t: 0, p: frisch ? a.p.clone().setY(Math.max(0.05, a.p.y)) : new Vector3(o.x, 0.8, o.z), v: frisch ? a.v.clone().multiplyScalar(0.8) : new Vector3(0, -0.5, 0), q: frisch ? a.q.clone() : new Quaternion().setFromEuler(new Euler(0.5, o.w, 0.3)), achse: new Vector3(Math.cos(z), 0.4, Math.sin(z)).normalize(), dreh: frisch ? 7 : 3, ziel: new Quaternion().setFromEuler(new Euler(0, o.w, 0)) };
    if (frisch) this.angekommen = null;
  }
  liegenBleiben(o, dt) {
    const f = o.flug, g = o.g; f.t += dt; f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt); f.v.x *= Math.exp(-dt * 2); f.v.z *= Math.exp(-dt * 2);
    if (f.p.y < o.boden) { f.p.y = o.boden; if (f.v.y < 0) { f.v.y = Math.min(1.6, -f.v.y * 0.3); f.v.x *= 0.5; f.v.z *= 0.5; f.dreh *= 0.45; } }      // aufprallen: ein Hüpfer, der jedes Mal kleiner wird
    g.quaternion.copy(f.q); this.hilfQ.setFromAxisAngle(f.achse, f.dreh * dt); f.q.premultiply(this.hilfQ);
    const w = Math.min(1, Math.max(0, (f.t - 0.3) / 0.45)), s = w * w * (3 - 2 * w); g.position.set(f.p.x + (o.x - f.p.x) * s, f.p.y + (o.boden - f.p.y) * s, f.p.z + (o.z - f.p.z) * s); g.quaternion.slerpQuaternions(f.q, f.ziel, s); ueberBoden(g, o.boden, g.children[0]);
    if (f.t > 0.75) { o.flug = null; g.position.set(o.x, o.boden, o.z); g.rotation.set(0, o.w, 0); o.schatten.visible = true; }
  }
  durchFlug(raum, p) { if (raum === this.raum) return 0; const D = PLAN.DURCH; if (!D) return null; const a = D.a, zuK = raum === 's', d = zuK ? D.d : -D.d, v = p[a] + d, hinten = zuK ? D.vor * (v - D.k) > 0 : D.vor * (D.rand - v) > 0, offen = p[D.b] > D.offen[0] && p[D.b] < D.offen[1] && p.y > D.y[0] - 0.15; return (zuK ? this.ichSicht || D.vor * (p[a] - D.gast) < 0 : D.vor * (p[a] - D.koch) > 0) && (hinten || offen) ? d : null; }
  durch(raum, p, liegt = false) {      // PLAN.DURCH (grundriss.js) sagt, in welcher Richtung der andere Raum liegt (a: 'x' an der Raststätte, 'z' an der Chilbi) und wie weit (d)
    const D = PLAN.DURCH; if (!D || raum === this.raum) return null; const a = D.a, zuK = raum === 's', v = p[a] + (zuK ? D.d : -D.d);
    // nur wer hinter der eigenen Wand steht: Wer drüben gerade durch die Schwingtür kommt, stünde sonst hier im Raum. Chilbi: Neben dem Wagen sieht man die Gäste auch.
    // In den Wagen hinein sieht man nur in der Ich-Sicht: Von oben stünden die Köche vorne im Bild und verdeckten die Gäste an der Klappe
    // liegt: Wer beim Feilschen umfällt, rutscht weit nach hinten. Den will man auch von oben sehen
    if (zuK) return (this.ichSicht || D.vor * (p[a] - D.gast) < (liegt ? 1.6 : 0)) && (D.vor * (v - D.k) > 0.1 || (a === 'z' && (p.x < RAUM.k.x0 - 0.3 || p.x > RAUM.k.x1 + 0.3))) ? v - p[a] : null;
    return (a === 'x' || this.ichSicht || this.hinein) && (this.hinein ? this.nebenan !== 'k' : D.vor * (p[a] - D.koch) > 0) && D.vor * (D.rand - v) > 0.1 ? v - p[a] : null;      // Ich-Sicht: die ganze Küche, ausser das kleine Bild zeigt sie gerade
  }
  /** Den Ort um diese Verschiebung versetzt (null: unverändert) */
  versetzt(p, d) { return d === null ? p : { ...p, [PLAN.DURCH.a]: p[PLAN.DURCH.a] + d }; }
  /** Schiene: Wer ein Tablett hat, schiebt es vor sich her und trägt es an den Tisch. Dort steht es dann vor ihm (das zeichnet der Tisch selbst) */
  tablettVon(id, g, p, f, dx) {
    let b = this.tabletts.get(id); const tab = aufTabletts(); f.mitTablett = false;
    if (!PLAN.SCHIENE.tabletts) {      // Klappe (Chilbi): kein Tablett. Wer bezahlt hat, trägt seinen Kartonteller vor sich her, an den Stehtisch oder gleich davon. Berghütte (zurueckgeben): Er bringt den leeren Teller an die Ausgabe zurück
      const traegt = !!g.teller && f.visible && (g.zustand === 'zumPlatz' || g.zustand === 'zurueckgeben' || (g.zustand === 'geht' && g.mit)); if (!traegt) { if (b) b.g.visible = false; return; }
      if (!b) { const o = new Group(), t = new TellerBild(); o.add(t); b = { g: o, t, sig: null }; this.tabletts.set(id, b); this.szene.add(o); } const sig = JSON.stringify(g.teller); if (b.sig !== sig) { b.sig = sig; b.t.zeige(g.teller, hatDressing(g.teller.teile || [])); }
      // Im Wagen und auf dem Platz folgt der Kartonteller den Händen samt Grösse und Drehung.
      if (this.ort === 'chilbi') {
        if (b.g.parent !== f.hand) f.hand.add(b.g);
        f.mitTablett = b.g.visible = true; b.g.scale.setScalar(0.88); b.g.position.set(0, 0.047, -0.119); return;
      }
      const gr = f.d?.gross ?? 1, vor = 0.3 + 0.16 * gr; b.g.visible = true; f.mitTablett = true; b.g.scale.setScalar(0.8); b.g.position.set(p.x + Math.sin(p.w) * vor, 0.84 * (0.35 + 0.65 * gr), p.z + Math.cos(p.w) * vor); b.g.rotation.y = p.w; return;
    }
    if (!g.tablett || g.mit || g.zustand === 'geht' || g.sitzt || (tab && g.zustand === 'wartet')) { if (b) b.g.visible = false; return; }      // Mensa: Solange er auf sein Essen wartet, liegt sein Tablett auf dem Pass, und das zeichnet der Pass
    if (!b) { const o = new Group(), t = new TellerBild(), m = tab ? null : G.schieneTablett(); if (m) { t.position.y = m.userData.hoch; o.add(m); } t.visible = false; o.add(t); b = { g: o, t, k: m?.userData.tasse, sig: null }; this.tabletts.set(id, b); this.szene.add(o); }      // in der Mensa ist das Tablett selbst der Teller
    const sig = (g.teller ? (g.teller.leer ? 'L' : `T${g.teller.teile.length}${g.teller.krebs ? 'H' + g.teller.krebs.n : ''}F${Math.round((g.teller.flamme || 0) * 1.3)}P${g.teller.pfeffer || 0}`) : '') + (g.glas ? 'K' : ''); if (b.sig !== sig) { b.sig = sig; if (g.teller) b.t.zeige(g.teller.leer ? { ...g.teller, dreckig: true } : g.teller, hatDressing(g.teller.teile)); else if (tab) b.t.zeige({ teile: [], sauce: [], gruen: [], tablett: true }); if (b.k) b.k.visible = !!g.glas; }
    b.g.visible = f.visible; if (!f.visible) return; const S = PLAN.SCHIENE, traegt = g.zustand === 'zurueckgeben' || g.zustand === 'zumPlatz';      // Wer bezahlt hat, nimmt sein Tablett gleich in die Hände und trägt es an den Tisch (Moritz: nicht noch weiter über die Bahn schieben)
    b.t.visible = tab || !!g.teller; f.mitTablett = traegt; if (traegt) { const gr = f.d?.gross ?? 1, vor = 0.3 + 0.16 * gr; b.g.position.set(p.x + Math.sin(p.w) * vor, 0.84 * (0.35 + 0.65 * gr), p.z + Math.cos(p.w) * vor); b.g.rotation.y = p.w + (tab ? 0 : Math.PI / 2); const D = PLAN.DURCH; if (dx && D && !(p[D.b] > D.offen[0] - 0.1 && p[D.b] < D.offen[1] + 0.1)) b.g.visible = false; } else {      // Hinter der Wand neben der Durchreiche ragte es sonst in die Küche
      // Das oberste Tablett bleibt über dem Stapel, bis auch sein hinterer
      // Rand frei ist. Erst dann sinkt es auf die Rollen.
      let y = S.y;
      if (tab && this.stapelN > 0) {
        const frei = Math.abs(p.z - S.stapel[1]) - 2 * TABLETT.b - 0.012;
        y += this.stapelN * STAPELHOEHE * Math.max(0, Math.min(1, 1 - frei / 0.085));
      }
      const bis = tab && S.kasse ? S.kasse[1] - 0.05 : Infinity;      // Mensa: Das Tablett hält vor dem Kartenleser an. Es ist 60 cm lang, bis zur Mitte des Gasts geschoben steckte es mit dem vorderen Ende im Leser
      b.g.position.set(S.x + (dx || 0), y, Math.min(g.feil && S.platz[g.platz] ? S.platz[g.platz][1] : p.z, bis));      // feil: Fällt er um, bleibt der Teller stehen
      b.g.rotation.y = tab ? -Math.PI / 2 : 0;
    }      // Kinder tragen tiefer
    { const m = this.mini && STATIONEN[this.mini.z]; if (m?.art === 'pass' && g.platz !== this.mini.z && Math.hypot(b.g.position.x - m.x, b.g.position.z - m.z) < 0.75) b.g.visible = false; }      // Wer gerade anrichtet, sieht nur seinen eigenen Teller: Sonst glitte der des Nachbarn auf dem Weg zur Kasse mitten hindurch
  }
  inHand(f, ding) { const s = ding ? sorte(ding) : ''; if (f.handStand === s) return; f.handStand = s; if (nachgefuehrt(f.hand.children[0], ding)) return; for (const g of f.hand.children) freigeben(g, this.einzug); f.hand.clear(); f.traegt = ding ? (ding.art === 'koch' || ding.art === 'gast' ? 'koch' : ding.art) : null; if (ding && f.traegt !== 'koch') f.hand.add(dingBild(ding)); this.muehle.nimmt(f, ding); }

  /** Wer eben noch nirgends zu sehen war, wurde bis jetzt nicht bewegt, nur mitgeführt. Kommt er ins Bild (die Tür geht auf, das kleine Bild zeigt ihn), sitzt er sofort richtig da, auch wenn gerade alles stillsteht */
  stellen(f, dt, o) { if (f.frisch) { f.frisch = false; for (let i = 0; i < 10; i++) f.schritt(0.05, o); } f.schritt(dt, o); }
  // ---------- je Bild ----------
  schritt(dt, stand, ich) {
    this.zeit += dt; const z = (this.standZ = stand.z), t = this.zeit, echt = dt; if (this.halt) dt = 0;      // halt: Alles steht still, Figuren, Geworfenes und Funken. Nur die Kamera und die Bühne laufen weiter
    LICHT.zeit.value = t; this.uebernehmen(stand);
    if (z) { this.feil.uhr(z, dt);
      const brand = Object.values(z.gef).filter((g) => g.feuer > 0).length; this.panik += ((brand ? 1 : 0) - this.panik) * Math.min(1, dt * 2); const fl = 0.9 + 0.1 * Math.sin(t * 19) * Math.sin(t * 7.3); { const M = this.mond && !this.titel ? [0.66, 0.8, 1.2] : [1, 1, 1], L = 1 + this.zuglicht * 0.3; this.stoff.k.uniforms.toenung.value.setRGB(M[0] * L * (1 + this.panik * 0.12 * fl), M[1] * L * (1 - this.panik * 0.1 * fl), M[2] * L * (1 - this.panik * 0.2 * fl)); this.stoff.s.uniforms.toenung.value.setRGB(M[0] * L, M[1] * L, M[2] * L); }
      // Wohin die Augen schauen: zum nächsten Koch in der Nähe. In der Ich-Sicht schauen sie einem dabei wirklich ins Gesicht (Ort der Kamera)
      const leute = []; for (const [id, f] of this.figuren) { if (!f.imRaum || f.imHand) continue; const k = this.kamera.position; leute.push(id === ich?.id && this.ichSicht && !this.mini && !this.fremd ? [k.x, k.y, k.z, id] : [f.position.x, f.alles.position.y + f.huefte.position.y + 0.72, f.position.z, id]); }
      const nah = (x, zz, ausser, weit) => { let b = null; for (const q of leute) { if (q[3] === ausser) continue; const d = Math.hypot(q[0] - x, q[2] - zz); if (d < weit) { weit = d; b = q; } } return b; };
      for (const [id, f] of this.figuren) {
        const s = z.sp[id], o = stand.orte.sp.get(id); if (!s) { f.imRaum = false; continue; } const selbst = id === ich?.id; let p = o ? stand.ort(o) : { x: s.x, y: 0, z: s.z, w: s.w }, l = o?.l || 0, g = o?.g || 0, raum = o?.raum || s.raum; if (selbst && !ich.fremd) { p = { x: ich.x, y: 0, z: ich.z, w: ich.w }; g = ich.g; raum = s.raum; l = 0; }
        if (s.traeger) { const tr = this.figuren.get(s.traeger); if (tr) { p = this.getragen(tr, s.traeger, ich); l = 2; raum = z.sp[s.traeger]?.raum || raum; } } this.umhaengen(f, p.hand || 0);
        const ueber = l ? 0 : this.dackel.hoehe(raum, p.x, p.z), dx = this.durch(raum, p); p = this.versetzt(p, dx);      // ueber: Er steigt gerade über den Dackel. An der Durchreiche sieht man die Kollegen auch von der anderen Seite
        f.drueben = raum !== this.raum && dx !== null; f.imRaum = (raum === this.raum || dx !== null) && s.da; f.visible = f.imRaum && !(this.mini && selbst) && !(this.ichSicht && selbst && !this.fremd) && !(this.mini?.imWeg && !selbst && this.mini.imWeg(raum, p)); f.imEck = raum !== this.raum && dx === null && this.nebenan === raum;
        const H = this.haube.koch(id, s, p, raum, dx, z, f); if (H) { p = H.p; f.imRaum = H.da; f.visible = H.da && !H.eck && !(selbst && this.ichSicht); f.imEck = H.da && H.eck; }      // auf dem Tresen, unter der Silberhaube (haubenbild.js)
        if (!f.visible && raum !== this.raum && !f.imEck) continue;      // imEck: Man sieht ihn nur im kleinen Bild unter der Uhr (eckbild.js)
        this.zier(f, s.schaum > z.t, s.fleck?.bis > z.t ? s.fleck.art : null, z.hummer.an === id, dt); const hops = f.hopsBis > t; if (hops) f.hopsBis = 0;      // ein Hopser ist ein einzelner Stoss
        f.schritt(dt, { ...p, geht: g > 0, rennt: g === 2, traegt: f.traegt, liegt: l === 1 || l === 3, getragen: l === 2, fliegt: l >= 10 || l === 4, dreh: l === 4 ? 1.52 : t * 11, arbeitet: !!s.mini || s.tut?.bis > z.t, panik: f.panikBis > t || s.zwick > z.t, schwankt: s.schwips > z.t, huepf: hops, freut: f.freutBis > t, redet: f.redetBis > t, staunt: f.staunBis > t, mond: this.mond, zittert: this.verrueckt.includes('espresso') || s.wach > z.t, neig: selbst || l || s.mini ? 0 : o?.neig || 0, ziel: nah(p.x, p.z, id, 3.2), ...H?.o }); this.ducken(f, p, selbst || l ? null : ich, raum, z, dt); if (H?.o) this.haube.kochNach(f, z); if (l === 3) f.alles.position.y = 0.42; if (l === 4) this.dackel.haengt(f); if (l < 10 && !p.hand) f.position.y = hoehe(p.x, p.z) + ueber; this.muehle.koch(id, f, z, dt, ich); this.luftbild.koch(id, f, z, dt); this.gruss.koch(id, f, z, dt);
        if (g === 2 && this.teilchen.rate('s' + id, 14, dt)) this.teilchen.puff(p.x, 0.06, p.z, 1, FARBE.HELL, 0.5);
      }
      for (const [id, f] of this.gaeste) {
        const g = z.gaeste[id], o = stand.orte.ga.get(id); if (!g) continue; let p = o ? stand.ort(o) : g, l = o?.l || 0, raum = o?.raum || g.raum; if (g.traeger) { const tr = this.figuren.get(g.traeger); if (tr) { p = this.getragen(tr, g.traeger, ich); l = 2; raum = z.sp[g.traeger]?.raum || raum; } } this.umhaengen(f, p.hand || 0);
        const ueber = l || g.g === 0 ? 0 : this.dackel.hoehe(raum, p.x, p.z), dx = this.durch(raum, p, l === 1 || !!g.gafft); p = this.versetzt(p, dx ?? this.eckbild.versatz(raum)); f.visible = (raum === this.raum || dx !== null) && this.fremd?.gast !== id && !(raum === this.raum && this.dackel.streift(p)); f.drueben = raum !== this.raum && dx !== null; if (PLAN.SCHIENE) this.tablettVon(id, g, p, f, dx); f.imEck = raum !== this.raum && dx === null && this.nebenan === raum;
        if (!f.visible && !f.imEck) { if (g.feil) this.feil.stand(id); f.position.set(p.x, 0, p.z); f.rotation.y = f.w = p.w; f.frisch = true; continue; } const sitzt = g.schiene ? !!g.sitzt : ['bestellen', 'wartet', 'schaut', 'isst', 'stamm'].includes(g.zustand); this.zier(f, false, g.fleck?.bis > z.t ? g.fleck.art : null, false, dt);      // Schaum im Gesicht eines Gasts: loescherbild.js
        const steif = this.feil.still || this.schlacht.steht(g, z) ? 0 : dt; this.stellen(f, steif, { ...p, y: (p.y || 0) + (sitzt ? 0.44 * (1 - (f.d?.gross ?? 1)) : ueber), geht: (o?.g || 0) > 0, sitzt, tablett: !!f.mitTablett, ansteht: g.zustand === 'ansteht' || (!!g.schiene && g.zustand === 'wartet'), isst: g.zustand === 'isst', schaut: g.zustand === 'schaut', sauer: ((o?.ged ?? 100) < 35 && sitzt && g.zustand !== 'isst') || !!g.entsetzt || f.sauerBis > t, liegt: l === 1 || l === 3, getragen: l === 2, fliegt: l >= 10, dreh: t * 11, redet: f.redetBis > t, freut: f.freutBis > t, blick: p.blick ?? (g.zustand === 'inKueche' ? Math.sin(t * 2.4) * 0.8 : 0), staunt: f.staunBis > t, mond: this.mond, zittert: this.verrueckt.includes('espresso'), ziel: nah(p.x, p.z, null, 3), kopfMit: sitzt, ...(g.feil && this.feil.haltung(g, z)), ...this.speisekarten.haltung(g, z), ...this.schuld.haltung(g, p, sitzt), ...this.haube.haltung(g, p, sitzt, z), ...this.schaeumt.haltung(g), ...this.nase.haltung(g, z), ...this.gruss.haltung(g, z), ...this.schlacht.haltung(g, p, sitzt, z), ...this.dackel.haltung(g, p), ...this.buehne?.haltung?.(g) }); this.feil.nach(g, f, p, dx, this.feil.still ? 0 : dt, z); this.speisekarten.nach(g, f, this.feil.still ? 0 : dt, z); if (!this.feil.still) this.schuld.nach(g, f); this.muehle.gast(id, g, f, this.feil.still ? 0 : dt); this.nase.nach(g, f, this.feil.still ? 0 : dt, z); this.gruss.nach(g, f, this.feil.still ? 0 : dt, z); this.haube.nach(g, f, this.feil.still ? 0 : dt, z); this.schaeumt.nach(g, f, this.feil.still ? 0 : dt, z); this.schlacht.nach(g, f, steif, z); this.dackel.nach(g, f); f.alles.visible = !(this.ichSicht && !this.mini && !this.fremd && !l && o?.g > 0 && Math.hypot(p.x - this.kamera.position.x, p.z - this.kamera.position.z) < 0.42);      // feilbild.js: Er greift nach dem Teller. Wer in der Ich-Sicht mitten durch einen hindurchgeht, ist so lange nicht zu sehen: Sonst füllte sein Kopf von innen das ganze Bild
      }
      for (const [id, b] of this.flugbilder) { const o = stand.orte.f.get(id); if (!o) { if (t - b.seit > 0.35) { this.szene.remove(b.g); freigeben(b.g, this.einzug); this.flugbilder.delete(id); } continue; } if (this.schlacht.haelt(id, b, stand.ort(o))) continue; const dx = this.durchFlug(o.raum, stand.ort(o)), p = this.versetzt(stand.ort(o), dx || null); b.g.visible = dx !== null; if (dt > 0 && b.g.visible) b.v.set((p.x - b.g.position.x) / dt, (p.y - b.g.position.y) / dt, (p.z - b.g.position.z) / dt); b.g.position.set(p.x, p.y, p.z); b.g.rotation.x += dt * 9; b.g.rotation.z += dt * 4; ueberBoden(b.g); if ((b.wein || b.kaffee) && b.g.visible && Math.random() < dt * 34) this.teilchen.spritzer(p.x, p.y, p.z, b.wein ? 0x8a1a34 : 0x4a2a14, 1, 0.4); }
      for (const o of this.boeden.values()) { if (o.flug) this.liegenBleiben(o, dt); const d = this.durch(o.raum, o); if (o.d !== d) { o.d = d; (d === null ? this.raeume[o.raum] : this.szene).add(o.h); o.h.position.set(0, 0, 0); if (d !== null) o.h.position[PLAN.DURCH.a] = d; } }      // was drüben vor der Durchreiche fliegt, sieht man durch sie hindurch (um dx verschoben); die offene Flasche verliert im Flug Wein
      { const h = stand.orte.h, p = h && stand.ort(h), dx = h ? this.durch(h.raum, p) : null; this.hummer.visible = !!h && (h.raum === this.raum || dx !== null); if (this.hummer.visible) this.hummer.schritt(dt, { ...this.versetzt(p, dx), g: h.g }); }
      for (const f of this.figuren.values()) { const hu = f.hand.children[0]?.userData.hummer; if (hu) hu.schritt(dt, { x: 0, y: 0, z: 0, w: 1.5, g: 1 }); }
      this.ichHand(this.ichSicht && ich && (!this.mini || this.mini.haende) && !this.titel && !this.fremd ? z.sp[ich.id] : null, dt, ich);
      this.flink.schritt(dt, z); for (const id in this.gef) this.gef[id].h?.gleiten?.(dt); if (this.raum === 'k') this.herd(z, dt, t); else if (this.hinein) { versetze(PLAN.DURCH.a, -PLAN.DURCH.d); this.herd(z, dt, t); versetze(); }
      this.luxus.schritt(dt, z, stand); this.muehle.schritt(dt, z); this.haube.schritt(dt, z); this.luftbild.schritt(z); this.gruss.schritt(echt, stand); this.schlacht.schritt(echt, stand, ich); this.dackel.schritt(dt, stand, ich); this.eckbild.schritt(echt); this.kundschaft.schritt(z.t); this.speisekarten.schritt(dt, z); this.buehne?.schritt?.(this, echt, z, t, stand, ich);
    }
    if (this.raum === 's') { if (this.pianist) { const { x, z: fz, dreh, hocker } = FLUEGEL; this.pianist.schritt(dt, { x: x + Math.sin(dreh) * hocker, y: 0.08, z: fz + Math.cos(dreh) * hocker, w: dreh + Math.PI, sitzt: true, klavier: true, zu: Math.sin(t * 0.4) > -0.3, panik: false }); } } else this.beckenHummer?.schritt(dt, { x: Math.sin(t * 0.4) * 0.18, y: 0.02, z: 0, w: Math.sin(t * 0.4) > 0 ? 1.5 : -1.5, g: 0 });
    for (const r in this.tuer) { const d = this.tuer[r]; d.v += ((this.dackel.tuer(r) - d.w) * 42 - d.v * 2.6) * dt; d.w = Math.max(-1.9, Math.min(1.9, d.w + d.v * dt)); d.a.rotation.y = -d.w * d.hin; d.c.rotation.y = d.w * d.hin; }
    this.teilchen.schritt(dt, this.kamIst.von); this.kameraSchritt(echt); this.brenner.schritt(dt, z, stand, ich); this.schaeumt.schritt(dt, z, stand, ich);
  }
  herd(z, dt, t) {
    { let n = 0; for (const id of [...PFANNEN, ...PLAN.TOEPFE]) { const g = z.gef[id], q = STATIONEN[id], st = g.hitze, r = q.art === 'topf' ? 0.2 : 0.235; if (g.feuer > 0 || !st || q.rost || PLAN.HOLZOFEN || (!g.teile.length && this.mini?.z !== id)) continue; for (let i = 0; i < 16; i++) { const w = (i / 16) * Math.PI * 2; hilf.position.set(q.x + Math.cos(w) * r, PFANNE_H - 0.035, q.z + Math.sin(w) * r); hilf.rotation.set(0, -w, -0.75, 'YXZ'); const h = (0.5 + st * 0.3) * (0.82 + 0.2 * Math.sin(t * 23 + i * 5.1)); hilf.scale.set(1, h, 1); hilf.updateMatrix(); this.gas.setMatrixAt(n++, hilf.matrix); } } this.gas.count = n; this.gas.instanceMatrix.needsUpdate = true; }
    for (const id of PFANNEN) { const g = z.gef[id], b = this.gef[id], q = STATIONEN[id]; if (g.feuer > 0) { this.teilchen.flammen(id, q.x, PFANNE_H + 0.03, q.z, g.feuer, dt); continue; } if (!g.teile.length) continue; const heiss = Math.max(0, ...g.teile.flatMap((s) => s.b)); const qualm = g.hitze && heiss > HERD.feuerAb; if (g.hitze && this.mini?.z !== id && !q.rost) this.teilchen.blasen(id, q.x, PFANNE_H + 0.01, q.z, 0.2, 0.5, dt); this.teilchen.rauch(id, q.x, PFANNE_H + 0.06, q.z, !g.hitze ? 0.5 : qualm ? 3 : heiss > 1.6 ? 1.4 : 0.35, dt, heiss > 1.6); b.p.position.y = heiss > 1.4 && this.mini?.z !== id ? Math.random() * 0.004 : b.p.position.y; }
    for (const id of PLAN.FRITTEUSEN) {      // Lampe: aus, orange (es brät), grün (fertig), rot blinkend (gleich schwarz)
      if (!steht(z, id)) { this.melde(id, null); continue; } const g = z.gef[id], b = this.gef[id], q = STATIONEN[id], braun = Math.max(0, ...g.teile.flatMap((s) => s.b));
      if (g.feuer > 0) this.teilchen.flammen(id, q.x, THEKE + 0.2, q.z, g.feuer, dt, 0.16); else if (g.teile.length) { this.teilchen.blasen(id, q.x, THEKE + G.FRITT.oel * G.FRITT.mass + 0.004, q.z, 0.13, 0.9, dt); this.teilchen.rauch(id, q.x, THEKE + 0.24, q.z, braun > GAR.verbrannt ? 3 : braun > GAR.eilt ? 1.4 : 0.4, dt, braun > GAR.eilt); }
      const farbe = g.feuer > 0 || !g.teile.length ? null : braun > GAR.eilt ? (Math.sin(t * 14) > 0 ? 0xff3a22 : 0x4a1410) : braun > GAR.wenden ? 0x58e06a : 0xffa02a; b.m.userData.lampe(farbe ?? 0x2a1512); this.melde(id, farbe, t);
    }
    if (this.gef.schneider && hatGeraet(z, 'schneider')) { const g = z.gef.schneider, b = this.gef.schneider, an = g.laeuft > z.t; if (an) { b.m.userData.blatt.rotation.y -= dt * 38; if (this.teilchen.rate('sch', 9, dt)) this.teilchen.puff(STATIONEN.schneider.x - 0.12, THEKE + 0.1, STATIONEN.schneider.z + 0.02, 1, FARBE.HELL, 0.35); } b.h.position.x = G.SCHNEID.mitte + (an ? Math.sin(t * 70) * 0.003 : 0); this.melde('schneider', an ? (Math.sin(t * 12) > 0 ? 0xffa02a : 0x5a3a10) : g.teile.length ? 0x58e06a : null, t); } else this.melde('schneider', null);
    if (this.geraete.spueler && hatGeraet(z, 'spueler')) { const g = z.gef.spuele, m = this.geraete.spueler, ziel = g.sauber > 0 ? 1 : 0; this.klappe += (ziel - this.klappe) * Math.min(1, dt * 7); m.userData.auf(this.klappe); m.userData.lampe(g.drin > 0 ? (Math.sin(t * 5) > 0 ? 0x4aa8ff : 0x16304a) : g.sauber > 0 ? 0x58e06a : 0x1a1a1a); m.position.y = 0.1 + (g.drin > 0 ? Math.sin(t * 46) * 0.0015 : 0); }
    if (this.geraete.wecker) { const w = this.geraete.wecker, an = this.klingelt > t; w.rotation.z = an ? Math.sin(t * 62) * 0.16 : 0; w.position.y = THEKE + (an ? Math.abs(Math.sin(t * 31)) * 0.012 : 0); }
    for (const id of PLAN.TOEPFE) { const g = z.gef[id], b = this.gef[id], q = STATIONEN[id]; if (g.feuer > 0) this.teilchen.flammen(id, q.x, PFANNE_H + 0.25, q.z, g.feuer, dt); else { const l = g.teile.length ? Math.min(1, (g.ruhe || 0) / 30) : 0; b.w.position.y = G.TOPF_WASSER + l * 0.09; if (g.teile.length) { this.teilchen.blasen(id, q.x, PFANNE_H + b.w.position.y, q.z, 0.17, 0.7 + l, dt, FARBE.WEISS); this.teilchen.rauch(id, q.x, PFANNE_H + 0.3, q.z, 0.8 + l, dt); } } }
  }

  // ---------- Kamera ----------
  kameraZiel(ich, dt) {
    const k = this.kam; k.direkt = false; if (this.fremd) { k.von.set(...this.fremd.von); k.nach.set(...this.fremd.nach); k.fov = this.fremd.fov; k.nah = 0.07; k.hart = 14; k.direkt = true; return; } if (this.mini) { this.ichNah = 0; this.mini.kamera(k, this.seite); return; } const s = this.raum === 's', breit = this.seite, w = RAUM[this.raum], vor = s ? PLAN.KAMERA?.vor ?? 0.5 : 0; k.hart = 5; k.fov = s ? 43 : 40; k.nah = 0.1;      // KAMERA.vor: An der Chilbi steht vorne der Wagen, da gibt es unten im Bild nichts zu sehen
    if (this.ichSicht && ich?.id && !this.titel) {      // Ich-Sicht: Augenhöhe, Blick frei. Wer liegt, schaut schief vom Boden hoch; wer getragen wird oder fliegt, schaut von dort
      const L = ich.lage || 0, liegt = L === 1 || L === 3, hoch = liegt ? 0.42 : L === 2 ? 2.0 : L >= 10 || L === 4 ? 0.5 : AUGE;      // getragen: über der Mütze des Trägers, sonst steckt der Blick darin
      this.ichHoch += (hoch - this.ichHoch) * Math.min(1, dt * 9); this.ichRoll += ((liegt ? 0.4 : 0) - this.ichRoll) * Math.min(1, dt * 7);
      const gang = ich.g && !ich.fremd ? Math.sin(this.zeit * (ich.g === 2 ? 17 : 11.5)) * 0.014 : 0, y = Math.max(0.36, (L >= 10 ? ich.y || 0 : hoehe(ich.x, ich.z) + (L ? 0 : this.dackel.hoehe(ich.raum, ich.x, ich.z) * 0.6)) + this.ichHoch) + gang, c = Math.cos(ich.neig);
      const ort = (L === 4 && this.dackel.mitfahrt(ich)) || ich; k.von.set(ort.x, y, ort.z); k.nach.set(ort.x + Math.sin(ich.blick) * c, y + Math.sin(ich.neig), ort.z + Math.cos(ich.blick) * c); k.fov = Math.max(58, Math.min(92, (2 * Math.atan(1 / breit) * 180) / Math.PI)); k.nah = 0.07; k.hart = 14; this.ichNah = Math.min(1, this.ichNah + dt * 3.2); k.direkt = this.ichNah >= 1; this.dackel.weicht(k); this.feil.vorbeugen(k, ich, dt); return;
    }
    this.ichNah = 0;
    // Lagerhalle: Alles muss gleichzeitig zu sehen sein (beide Regalwände, Tor, Tafel, Wagen). Sie steht darum fest und schaut steiler von oben; nur auf dem Handy im Hochformat schwenkt sie ein wenig mit
    if (PLAN.HALLE) { const hoch = Math.max(0, Math.min(1, (0.95 - breit) / 0.4)), a = 0.7 + hoch * 0.2, halb = 5.2 - hoch * 1.1, d = Math.max(9.6, 1.55 + halb / (0.364 * breit)), x = hoch * Math.max(-1, Math.min(1, (ich?.x || 0) * 0.4)); k.fov = 40; k.von.set(x, 1.1 + Math.sin(a) * d, Math.cos(a) * d); k.nach.set(x, 1.1, 0); return; }
    // Im Saal weiter zurück und etwas weiter: Unten soll die Schwingtür ins Bild
    // Auf schmalen Bildschirmen passt nicht der ganze Raum ins Bild: dann fährt die Kamera mit
    const eng = Math.max(0, Math.min(1, (1.72 - breit) / 1.0)), px = ich ? ich.x : 0, pz = ich ? ich.z : 0, dist = 1 - eng * 0.2 + (breit < 0.8 ? 0.06 : 0), grenz = (s ? 5.6 : 4.8) - 3.9 * Math.min(1, breit / 1.9) * dist;
    const x = eng > 0.02 ? Math.max(-grenz, Math.min(grenz, px)) * (0.15 + 0.85 * eng) : px * 0.1, zz = pz * (0.06 + eng * 0.32); k.von.set(x, 5.3 * dist + eng * 0.25, (s ? 8.8 : 8.0) * dist + vor + zz); k.nach.set(x, 0.6, (s ? -0.4 : -0.6) + vor + zz);
    // Handy im Hochformat: weiter weg und steiler von oben, sonst sieht man nur einen Streifen der Küche
    const hoch = Math.max(0, Math.min(1, (0.95 - breit) / 0.4)); if (hoch > 0) { const halb = 13 * Math.tan(0.4) * breit, g = Math.max(0, (s ? 5.9 : 5.1) - halb), hx = Math.max(-g, Math.min(g, px)), hz = pz * 0.22, m = (a, b) => a + (b - a) * hoch; k.fov = m(k.fov, 45.8); k.von.set(m(k.von.x, hx), m(k.von.y, 9.9), m(k.von.z, (s ? 8.6 : 8) + hz)); k.nach.set(m(k.nach.x, hx), m(k.nach.y, 0.1), m(k.nach.z, (s ? -0.1 : -0.3) + hz)); }
    { const m = PLAN.KAMERA?.[this.raum]; if (m && !this.titel) k.von.sub(k.nach).multiplyScalar(m).add(k.nach); }      // kleinere Räume: näher heran
    if (w && this.titel && this.titelBlick) { const B = (breit < 1 && this.titelBlick.hoch) || this.titelBlick; k.von.set(B.von[0] + Math.sin(this.zeit * 0.12) * B.schwenk[0], B.von[1], B.von[2]); k.nach.set(B.nach[0] + Math.sin(this.zeit * 0.09) * B.schwenk[1], B.nach[1], B.nach[2]); k.fov = breit < 1 ? 62 : 44; k.hart = 2; }
  }
  kameraSchritt(dt) {
    this.muehle.blick(this.kam, dt); this.schaeumt.blick(this.kam, dt); const i = this.kamIst, k = this.kam, u = k.direkt || this.schnitt ? 1 : 1 - Math.exp(-k.hart * dt); this.schnitt = false; i.von.lerp(k.von, u); i.nach.lerp(k.nach, u); i.fov += (k.fov - i.fov) * u; i.nah = (i.nah ?? 0.1) + ((k.nah ?? 0.1) - (i.nah ?? 0.1)) * u; this.wackel = Math.max(0, this.wackel - dt * 1.6); const w = this.wackel ** 2 * 0.09, t = this.zeit; this.kamera.position.set(i.von.x + Math.sin(t * 41) * w, i.von.y + Math.sin(t * 53) * w, i.von.z); if (Math.abs(this.kamera.fov - i.fov) > 0.01 || Math.abs(this.kamera.near - i.nah) > 0.004) { this.kamera.near = i.nah; this.kamera.fov = i.fov; this.kamera.updateProjectionMatrix(); } this.kamera.lookAt(i.nach); if (this.ichSicht && this.ichRoll > 0.003 && !this.mini && !this.fremd) this.kamera.rotateZ(this.ichRoll * this.ichNah); if (this.schwank > 0.003 && !this.titel) this.kamera.rotateZ((Math.sin(t * 1.6) * 0.075 + Math.sin(t * 2.7) * 0.03) * this.schwank);      // Schwips: Das Bild wiegt sich
  }
  /** Wo jemand ist, der getragen wird. In der Ich-Sicht hält man ihn vor sich: Über dem Kopf wäre er mitten im Bild */
  /**
   * Wo ist, wen jemand trägt? Über dem Kopf des Trägers. Trägt man in der Ich-Sicht selbst, liegt die Person quer vor einem auf den Armen und schaut einen an.
   * Sie gehört dann ins Bild der Hände (hand: so gross, auf schmalen Bildschirmen kleiner): Dort bleibt sie im Blick, verdeckt die Hände und steckt nie in der Wand.
   */
  getragen(tr, traeger, ich) {
    if (this.ichSicht && !this.mini && !this.fremd && traeger === ich?.id) { const H = this.handHalter.position, k = Math.min(1, this.seite * 0.75); return { x: TRAGEN[0] * k + H.x, y: TRAGEN[1] * (0.4 + 0.6 * k) + H.y, z: TRAGEN[2], w: -Math.PI / 2, blick: 1.2, nick: 0.3, hand: k }; }
    return { x: tr.position.x, y: 1.28, z: tr.position.z, w: tr.w + Math.PI / 2 };
  }
  /** Ich-Sicht: Mit dem, was man trägt, stösst man kurz nach vorne (ein Streich). Die Weinflasche dreht man dabei nach innen, wie beim Einschenken */
  stossen() { this.stoss = 1; }
  /** Was einer Figur von den Streichen anhängt: Schaum auf dem Kopf, ein Fleck auf der Jacke (Art: Wein oder Zutat), der Hummer am Hintern */
  melde(id, farbe, t = 0) { const m = this.melder[id]; if (!m) return; m.visible = farbe !== null && !this.ichSicht; if (!m.visible) return; m.material.color.setHex(farbe); m.position.y = 1.5 + Math.sin(t * 3 + m.position.x) * 0.025; }
  zier(f, schaum, fleck, hummer, dt) {
    if (!!f.schaum !== !!schaum) { if (schaum) { f.schaum = G.schaumhaube(); f.kopf.add(f.schaum); } else { f.kopf.remove(f.schaum); f.schaum = null; } }
    if ((f.fleckArt || null) !== fleck) { if (f.fleck) f.rumpf.remove(f.fleck); f.fleckArt = fleck; f.fleck = fleck ? G.jackenfleck({ wein: 0x8a1a34, russ: 0x2b2522, rahm: 0xfff3e0 }[fleck] ?? ZUTATEN[fleck]?.schnitt ?? 0x7a3512) : null; if (f.fleck) f.rumpf.add(f.fleck); }
    if (!!f.zwicker !== !!hummer) { if (hummer) { const h = new Hummer(), g = new Group(); h.children[0].visible = false; g.add(h); g.position.set(0, 0.03, -0.52); g.rotation.x = -0.55; g.userData.hummer = h; f.huefte.add(g); f.zwicker = g; } else { f.huefte.remove(f.zwicker); f.zwicker = null; } }
    if (f.zwicker) { f.zwicker.userData.hummer.schritt(dt, { x: 0, y: 0, z: 0, w: 0, g: 1 }); f.zwicker.rotation.z = Math.sin(this.zeit * 15) * 0.35; }
  }
  /** Ich-Sicht: Steht ein Kollege einem vor der Nase, während man mit dem Gast dahinter feilscht, geht er in die Knie. Er selbst merkt davon nichts */
  ducken(f, p, ich, raum, z, dt) {
    let an = 0; if (ich && this.ichSicht && !this.mini && !this.fremd && raum === this.raum) { const dx = p.x - ich.x, dz = p.z - ich.z, d = Math.hypot(dx, dz) || 1, vor = (dx * Math.sin(ich.w) + dz * Math.cos(ich.w)) / d; if (d < 1.25 && vor > 0.72) for (const g of Object.values(z.gaeste)) { if (!g.feil || g.raum !== 's') continue; const q = STATIONEN[g.schiene && !g.sitzt ? g.platz : g.tisch]; if (q?.raum === raum && Math.hypot(q.x - ich.x, q.z - ich.z) < 2.4 && ((q.x - ich.x) * dx + (q.z - ich.z) * dz) / (Math.hypot(q.x - ich.x, q.z - ich.z) || 1) / d > 0.6) an = 1; } if (!an && d < 0.95 && vor > 0.5 && -(dx * Math.sin(p.w) + dz * Math.cos(p.w)) / d < 0.2) an = 0.8; }      // Steht einer dicht vor einem und schaut weg, füllte seine Mütze das halbe Bild
    f.duckt = (f.duckt || 0) + (an - (f.duckt || 0)) * Math.min(1, dt * 9); if (f.duckt > 0.01) f.alles.position.y -= f.duckt * 0.78 * f.d.gross;
    // Schaut er einen dabei an, bleibt er stehen, und nur die Mütze sackt zusammen: Sie ist genau auf Augenhöhe
    const nah = ich && !an && this.ichSicht && !this.mini && !this.fremd && raum === this.raum ? Math.min(1, Math.max(0, (1.1 - Math.hypot(p.x - ich.x, p.z - ich.z)) / 0.4)) : 0; f.sackt = (f.sackt || 0) + (nah - (f.sackt || 0)) * Math.min(1, dt * 10);
    if (f.hut && (f.sackt > 0.005 || f.hut.platt)) { const [b, h] = f.russ === 2 ? [1.05, 0.66] : [1, 1], w = b * (1 + 0.1 * f.sackt); f.hut.scale.set(w, h * (1 - 0.74 * f.sackt), w); f.hut.platt = f.sackt > 0.005; }
  }
  /** Figur ins Bild der Hände hängen (gross: so gross) oder zurück in den Raum */
  umhaengen(f, gross) { if ((f.imHand || 0) === gross) return; if (!f.imHand !== !gross) { (gross ? this.handSzene : this.szene).add(f); f.alt = null; } f.imHand = gross; f.scale.setScalar(gross || 1); }
  /** Ich-Sicht: Was man in der Hand hat, sieht man unten rechts im Bild */
  ichHand(selbst, dt, ich) {
    const H = this.handHalter, ding = selbst?.hand;
    const art = FEST_HAND[ding?.art] || (ding?.art === 'teller' && aufTabletts() ? 'tablett' : ding?.art === 'geraet' ? ding.was : ding?.art);
    const breit = BEIDE.has(art);
    const s = ding && !['koch', 'gast'].includes(ding.art) ? sorte(ding) : ''; this.handAn = !!selbst; if (this.handStand !== s) { this.handStand = s; if (!nachgefuehrt(H.children[0], s && ding)) { for (const g of H.children) freigeben(g, this.einzug); H.clear(); if (s) { const g = dingBild(ding), a = art; g.userData.ort = HAND[a] || HAND.stuecke; g.position.set(...g.userData.ort); g.scale.setScalar(GROSS[a] || 0.62); if (a === 'wein') flaschenlage(g); if (a === 'kaffee') g.rotation.y = Math.PI * 0.86; if (g.userData.art === 'brenner') g.rotation.set(0.12, 3.42, 0); if (a === 'teller') g.rotation.x = ding.dreckig ? 0.3 : 0.5; if (a === 'mopp') g.rotation.z = -0.25; H.add(g); } } }
    if (!selbst) { this.stoss = 0; return; } const g = H.children[0], hu = g?.userData.hummer; const N = this.nasig = hu ? (this.nasig || 0) + ((this.nasenah ? 1 : 0) - (this.nasig || 0)) * Math.min(1, dt * 9) : 0; if (hu) { hu.schritt(dt, { x: 0, y: 0, z: 0, w: 2.6 + 0.54 * N, g: 1 }); if (N > 0.05) { const q = (this.zeit * 1.9) % 1, auf = q < 0.72 ? Math.min(1, q * 4) : 0; hu.scheren.forEach((x, i) => { x.rotation.y += (i ? 1 : -1) * (0.75 * auf - 0.12) * N; }); if (q < (this.schnappUhr ?? 0)) this.draht.ton.klang('schnapp', 0.3 * N); this.schnappUhr = q; } }      // Der Hummer sieht eine Nase: Er dreht sich hin und schnappt danach
    if (g) { g.position.x = Math.min(g.userData.ort[0], 0.4877 * -g.userData.ort[2] * this.seite * 0.56); const a = this.stoss > 0 ? Math.sin((1 - this.stoss) * Math.PI) : 0, wein = g.userData.art === 'wein'; g.position.y = g.userData.ort[1] + a * (wein ? 0.1 : 0.06) - (wein ? (1 - Math.min(1, this.seite * 1.25)) * 0.12 : 0); g.position.z = g.userData.ort[2] - a * (wein ? 0.12 : 0.22) - 0.09 * (this.nasig || 0); this.handKipp = wein ? a * 1.45 : 0; if (wein) flaschenlage(g, this.handKipp); if (this.stoss > 0) this.stoss -= dt / (wein ? 0.6 : 0.42); } else this.handKipp = this.stoss = 0;      // im Hochformat rückt es zur Mitte, sonst wäre es nicht im Bild
    const pf = this.muehle.imBild(g, this.standZ, dt, ich);      // Pfeffermühle: auf der Schulter oder senkrecht über dem Teller
    // Die eigenen Hände, in der Hautfarbe des eigenen Kochs. Im Hochformat rücken sie zusammen
    if (this.haende?.farbe !== FARBEN[selbst.farbe]) { if (this.haende) this.handSzene.remove(this.haende); this.haende = new Haende(FARBEN[selbst.farbe] || FARBEN[0]); this.handSzene.add(this.haende); }
    // Griff und Gefäss zusammen ins Hochformat einpassen. Die Handgelenke
    // liegen ausserhalb der Seitenwände, die Daumen über dem Rand.
    this.haende.scale.x = Math.min(1, this.seite * 1.25);
    // Beim Goldtablett erst neigen, dann zusammen mit den Händen in die Bildbreite einpassen.
    const gold = ding?.art === 'gold';
    H.scale.x = gold ? this.haende.scale.x : 1;
    if (breit && g && !gold) g.scale.x = g.scale.y * this.haende.scale.x;
    this.haende.schritt(dt, { ding: this.mini?.haende || (pf || (gold ? 'gold' : this.schaeumt.griff(art)) || null), ort: g ? (({ x, y, z }) => [x / this.haende.scale.x, y, z])(pf ? this.muehle.griff : g.position) : [0, 0, 0], geht: ich.fremd ? 0 : ich.g, fremd: ich.fremd || this.brenner.rudert, haelt: ich.lage === 4 && (([x, y, z]) => [x / this.haende.scale.x, y, z])(this.dackel.griff(ich, this.kamera, 0.4877 / Math.tan((this.kamera.fov * Math.PI) / 360))), wild: this.brenner.rennt, bereit: this.handBereit, schritt: this.zeit * (ich.g === 2 ? 8.5 : 5.8), kipp: this.handKipp, straff: breit || this.stoss > 0 || (pf && pf !== 'muehle') });
    const geht = ich.g ? 1 : 0; this.handGang = (this.handGang || 0) + (geht - (this.handGang || 0)) * Math.min(1, dt * 8); H.position.set(Math.sin(this.zeit * 5.8) * 0.006 * this.handGang, Math.abs(Math.sin(this.zeit * 5.8)) * -0.012 * this.handGang - (this.mini ? 0 : 1 - this.ichNah) * 0.5, 0); this.haende.position.copy(H.position);
  }
  /** Punkt in der Welt → Bildschirm (in Pixeln); hinter der Kamera: null */
  schirm(x, y, z) { const v = (this.v ||= new Vector3()).set(x, y, z).project(this.kamera); return v.z > 1 ? null : { x: (v.x * 0.5 + 0.5) * this.b, y: (-v.y * 0.5 + 0.5) * this.h }; }
  /** Orte ohne Durchreiche: der Raum, der mitläuft, obwohl man ihn nicht sieht (für das kleine Bild unter der Uhr oder für ein Foto) */
  get nebenan() { return this.eckbild.raum || this.kundschaft.raum; }
  /** Das grosse Bild. roh: Sekunden seit dem letzten. Läuft es nicht flüssig, wird es etwas gröber statt ruckelig (guete.js), und zwar bevor gezeichnet wird: Eine neue Leinwand ist leer, und sonst sähe man dieses eine Bild lang nur den dunklen Hintergrund. Solange noch Programme eingerichtet werden, zählt es nicht */
  bild(roh = 0) {
    if (roh && !this.waermer.amWerk && this.guete.bild(roh)) this.gueteAn();
    if (this.vorBild) { const f = this.vorBild; this.vorBild = null; f(); }      // etwas, das vor dem grossen Bild gezeichnet und gleich abgenommen wird (kundschaft.js)
    this.r.render(this.szene, this.kamera); if (this.nachBild) { const f = this.nachBild, d = this.r.getPixelRatio(), v = this.r.getViewport(this.vier ||= new Vector4()), l = this.r.domElement; this.nachBild = null; f(l, 0, l.height - v.w * d, v.z * d, v.w * d); }      // nachBild(leinwand, x, y, breit, hoch): einmal ein Foto von dem, was eben gezeichnet wurde
    this.haendeZeichnen(); this.eckbild.zeichnen();
  }
  haendeZeichnen() {
    if (!this.handAn || !this.ichSicht || (this.mini && !this.mini.haende)) return;
    // Die eigenen Hände stehen auf ihrer eigenen kleinen Bühne: Damit auch sie das Licht des Raums bekommen, sagt zumRaum, wo diese Bühne im Raum steht (vor den Augen)
    LICHT.zumRaum.value.copy(this.kamera.matrixWorld); this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.handSzene, this.handKamera); this.r.autoClear = true; LICHT.zumRaum.value.identity();
  }

  // ---------- Licht und Schatten fürs Minispiel ----------
  miniLicht(x, y, z, [lx, lz] = [-0.75, 0.75]) { LICHT.sondenKraft.value = (this.probenKraft || 0) * 0.3; LICHT.luft.value = 0.25; this.sonne.position.set(x + lx, y + 1.9, z + lz); this.sonne.target.position.set(x, y, z); this.sonne.shadow.intensity = 1; this.r.shadowMap.autoUpdate = true; this.schattenfang.position.set(x, y + 0.003, z); this.schattenfang.visible = true; }
  weltLicht() { LICHT.luft.value = 1; this.licht(); this.sonne.position.set(-2.5, 4.5, 4); this.sonne.target.position.set(0, 0, 0); this.sonne.shadow.intensity = 0; this.r.shadowMap.autoUpdate = false; this.schattenfang.visible = false; }

  // ---------- Ereignisse ----------
  figur(m) { return m.wer ? this.figuren.get(m.wer) : m.g ? this.gaeste.get(m.g) : null; }
  ereignis(m, stand) {
    const t = this.zeit, T = this.teilchen, f = this.figur(m), q = STATIONEN[m.z], hier = q && q.raum === this.raum, y = q ? q.h + 0.05 : 0, p = f?.visible && !f.imHand ? f.position : null;
    this.buehne?.ereignis?.(this, m, stand); this.eckbild.ereignis(m, stand); this.luftbild.ereignis(m, stand); this.gruss.ereignis(m, stand); this.schlacht.ereignis(m, stand); this.dackel.ereignis(m, stand); this.kundschaft.ereignis(m, stand); this.speisekarten.ereignis(m, stand); this.schuld.ereignis(m, stand); this.feil.ereignis(m, stand); this.luxus.ereignis(m, stand); this.haube.ereignis(m, stand); this.flink.ereignis(m, stand); this.brenner.ereignis(m, stand); this.muehle.ereignis(m, stand); this.nase.ereignis(m); this.schaeumt.ereignis(m, stand);
    switch (m.e) {
      case 'tuer': for (const r in this.tuer) this.tuer[r].v += (m.raum === r ? 7.5 : -7.5) * (m.wucht || 1); break;
      case 'wurf': case 'schlachtDuckt': { const b = this.flugbilder.get(m.f.id); if (b) { b.seit = t; b.v.set(0, 0, 0); break; } } if (!['koch', 'gast'].includes(m.f.ding.art)) { const g = hinlegen(m.f.ding, true), dx = this.durchFlug(m.f.raum, m.f), p = this.versetzt(m.f, dx || null); g.position.set(p.x, m.f.y, p.z); g.visible = dx !== null; this.szene.add(g); this.flugbilder.set(m.f.id, { g, seit: t, raum: m.f.raum, v: new Vector3(m.f.vx, m.f.vy, m.f.vz), wein: m.f.ding.art === 'wein' && m.f.ding.rest > 0, kaffee: m.f.ding.art === 'kaffee' && m.f.ding.voll > 0.1 }); } break;
      case 'qualm': if (hier) T.puff(q.x, y + 0.1, q.z, 10, FARBE.GRAU, 1.2); break;
      case 'wecker': if (STATIONEN[m.z]?.art !== 'fritteuse') this.klingelt = t + 1.5; break;
      case 'klappe': this.wackel = Math.max(this.wackel, 0.4); break;
      case 'zisch': if (hier) T.puff(q.x, y, q.z, 7, FARBE.HELL, 0.7); break;
      case 'platsch': if (hier) T.spritzer(q.x, y + 0.15, q.z, FARBE.WASSER, m.gross ? 40 : 14, m.gross ? 2 : 1); break;
      case 'kochtUeber': if (this.raum === 'k' && PLAN.TOEPFE[0]) { const o = STATIONEN[PLAN.TOEPFE[0]]; T.spritzer(o.x, 1.1, o.z, FARBE.WEISS, 24, 1.1); } break;
      case 'feuer': if (hier) { T.puff(q.x, y + 0.1, q.z, 12, FARBE.ORANGE, 1.4); this.wackel = 0.7; } for (const g of this.figuren.values()) g.panikBis = t + 1.8; break;
      case 'loescht': if (p && hier) { const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; T.schaum(p.x + (dx / l) * 0.4, 0.85, p.z + (dz / l) * 0.4, dx / l, dz / l); if (m.aus) T.puff(q.x, y, q.z, 16, FARBE.WEISS, 1.3); } break;
      case 'poloesch': if (hier) { T.puff(q.x, y + 0.1, q.z, 22, FARBE.WEISS, 1.6); this.wackel = 0.8; } break;
      case 'bonk': case 'umgehauen': case 'rutsch': case 'plumps': case 'eimer': if (p) { T.sterne(p.x, 0.9, p.z, 9); T.puff(p.x, 0.1, p.z, 7, FARBE.HELL, 0.9); this.wackel = Math.max(this.wackel, 0.55); } break;
      case 'prall': if (m.raum === this.raum) { T.puff(m.x, m.y, m.z, 8, FARBE.HELL, 1); T.sterne(m.x, m.y + 0.3, m.z, 5); this.wackel = Math.max(this.wackel, 0.6); } break;
      case 'scherben': break;
      case 'aufschlag': { const b = this.flugbilder.get(m.f); if (b) { this.szene.remove(b.g); freigeben(b.g, this.einzug); this.flugbilder.delete(m.f); this.angekommen = { raum: m.raum, x: m.x, z: m.z, p: b.g.position.clone(), q: b.g.quaternion.clone(), v: b.v.clone(), seit: this.zeit }; for (const o of this.boeden.values()) if (o.raum === m.raum && this.zeit - o.seit < 0.4 && Math.hypot(o.x - m.x, o.z - m.z) < 0.9) { this.landen(o); break; } } }
        if (m.raum === this.raum) { T.puff(m.x, 0.08, m.z, 8, FARBE.HELL, 0.8); if (m.wein) { T.spritzer(m.x, 0.12, m.z, 0x8a1a34, 30, 1.5); this.wackel = Math.max(this.wackel, 0.3); } if (m.kaffee) T.spritzer(m.x, 0.1, m.z, 0x4a2a14, 26, 1.3); } break;
      case 'kommt': break;
      case 'serviert': if (p) T.sterne(p.x, 1.3, p.z, 8); break;
      case 'erfuellt': { const g = this.gaeste.get(m.g); if (g?.visible) { T.sterne(g.position.x, 1.6, g.position.z, 16, FARBE.ROT); g.freutBis = t + 2.4; } break; }
      case 'zahlt': { const g = this.gaeste.get(m.g); if (g?.visible) T.sterne(g.position.x, 1.5, g.position.z, 12); break; }
      case 'sauber': if (this.raum === 'k') T.sterne(STATIONEN.spuele.x, 1.0, STATIONEN.spuele.z, 8, FARBE.WEISS); break;
      case 'ueberzeugt': { const g = this.gaeste.get(m.g); if (g) g.freutBis = t + 1.6; if (f) f.freutBis = t + 1.2; break; }
      case 'durchschaut': { const g = this.figuren.get(m.wer); if (g) g.panikBis = t + 1.5; break; }
      case 'alarm': case 'hummer': for (const g of this.figuren.values()) g.panikBis = t + 1.6; break;
      case 'entdeckt': for (const g of this.figuren.values()) g.panikBis = t + 0.8; break;
      case 'sagt': { const g = this.gaeste.get(m.g); if (g) g.redetBis = t + Math.min(2.2, m.zeit || 2); break; }
      case 'ruf': if (f) f.redetBis = t + 1.2; break;
      case 'kreisch': for (const g of this.gaeste.values()) g.staunBis = t + 1.8; break;
      case 'entsetzt': { const g = this.gaeste.get(m.g); if (g?.visible) { g.staunBis = t + 2.8; T.sterne(g.position.x, 1.55, g.position.z, 8, FARBE.ROT); } break; }
      case 'gasttreffer': { const g = this.gaeste.get(m.g); if (g) g.staunBis = t + 1.6; if (this.raum === 's') { T.spritzer(m.x, m.y, m.z, m.wein ? 0x8a1a34 : ZUTATEN[m.zutat]?.schnitt ?? 0xfff3cf, m.wein ? 30 : 18, m.wein ? 1.4 : 1); T.sterne(m.x, m.y + 0.2, m.z, 7); this.wackel = Math.max(this.wackel, 0.35); } break; }
      case 'saalschreck': { const g = this.gaeste.get(m.g); if (g) { if (m.lacht) { g.freutBis = t + 1.8; g.sauerBis = 0; } else { g.staunBis = t + (m.wie === 'nah' ? 1.2 : 1.8); if (m.wie !== 'nah') g.sauerBis = t + 7; } } break; }      // wen es erwischt hat, der schaut noch eine Weile böse
      case 'durchreiche': if (!m.person && PLAN.DURCH) { const D = PLAN.DURCH, w = (this.raum === 'k' ? D.k : D.rand) + (this.raum === 'k' ? -0.04 : 0.04) * D.vor; if (D.a === 'x') T.puff(w, m.y, m.z, 4, FARBE.HELL, 0.5); else T.puff(m.x, m.y, w, 4, FARBE.HELL, 0.5); } break;      // in der eigenen Wand: Dort sitzt die Öffnung im Bild
      case 'gefangen': if (p) T.sterne(p.x, 1.1, p.z, 6); break;
      case 'zuwurf': { const b = this.flugbilder.get(m.f); if (b) { this.szene.remove(b.g); freigeben(b.g, this.einzug); this.flugbilder.delete(m.f); } break; }      // es gehört jetzt dem Brett (hepp.js)
      case 'streich': {      // wer: wer es war, wen (Koch) oder g (Gast): wen es trifft
        const o = m.wen ? this.figuren.get(m.wen) : m.g ? this.gaeste.get(m.g) : null, q2 = o?.visible && !o.imHand ? o.position : null, tat = m.wer ? this.figuren.get(m.wer) : null, pt = tat?.imRaum && !tat.imHand ? tat.position : null; if (m.raum !== this.raum) break;      // auch die eigene Figur, die man in der Ich-Sicht nicht sieht: Der Schaum kommt von dort, wo man steht
        if (m.art === 'schaum' && q2 && (stand.z.sp[m.wer]?.strahl ?? null) === null) { if (pt) { const dx = q2.x - pt.x, dz = q2.z - pt.z, l = Math.hypot(dx, dz) || 1; for (let i = 0; i < 3; i++) T.schaum(pt.x + (dx / l) * 0.4, 1.3, pt.z + (dz / l) * 0.4, dx / l, dz / l); } T.puff(q2.x, 1.45, q2.z, 14, FARBE.WEISS, 1.1); o.staunBis = t + 1.2; }
        else if (m.art === 'schwips' && q2) { T.spritzer(q2.x, 1.35, q2.z, 0x8a1a34, 8, 0.6); o.staunBis = t + 1; }
        else if (m.art === 'zwick' && q2) { T.sterne(q2.x, 0.7, q2.z, 10, FARBE.ROT); o.panikBis = t + STREICH.zwick; this.wackel = Math.max(this.wackel, 0.4); }
        else if (m.art === 'schreck' && q2) { T.sterne(q2.x, 1.55, q2.z, 8); o.staunBis = t + 1.1; o.hopsBis = t + 0.14; }
        else if (m.art === 'klatsch') { T.spritzer(m.x, m.y, m.z, m.ding === 'wein' ? 0x8a1a34 : ZUTATEN[m.zutat]?.schnitt ?? 0xfff3cf, 18, 1); T.sterne(m.x, m.y + 0.2, m.z, 6); if (o) o.staunBis = t + 1; this.wackel = Math.max(this.wackel, 0.35); }
        break;
      }
      case 'eingeschenkt': { const g = this.gaeste.get(m.g); if (!g?.visible) break; if (m.fleck) { g.staunBis = t + 1.8; T.spritzer(g.position.x, 1.0, g.position.z + 0.55, 0x8a1a34, 12, 0.8); } else if (m.art === 'gut') { g.freutBis = t + 1.8; T.sterne(g.position.x, 1.6, g.position.z, 12, FARBE.ROT); } break; }
    }
  }
}
export { STUHL, TELLERHOEHE };
