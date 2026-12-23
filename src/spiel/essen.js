// So sehen Zutaten, Sauce und Petersilie aus. Die Form kommt aus form.js, hier kommen Farbe, Bräune und Muster dazu.
import { raumlicht } from './licht.js';
import { BufferGeometry, BufferAttribute, Mesh, Group, MeshPhongMaterial, InstancedMesh, IcosahedronGeometry, Matrix4, Color, Object3D, MeshLambertMaterial, DoubleSide, Quaternion } from 'three';
import { koerper, braunVon, SCHNITT, massstab, RIESE, TORTE_GRAD } from '../gemeinsam/form.js';
import { ZUTATEN, RIESIG } from '../gemeinsam/daten.js';
import { DRECK_GITTER } from '../gemeinsam/sicht.js';
import { bauen } from './stoffe.js';
import { ding } from './edel/dinge.js';
import { F } from '../../raum/farben.js';
import { gruenzeug, stern } from '../../raum/teile.js';
import { TABLETT } from '../gemeinsam/tablett.js';
import { stoff as baustoff } from '../gemeinsam/bau.js';
import { PLAN } from '../gemeinsam/grundriss.js';
import { regeln, datenVon } from '../gemeinsam/orte/index.js';
import { krebsSitz } from '../gemeinsam/luxus.js';
import { pfefferBild } from './muehlenbild.js';
import { Hummer } from './figuren.js';
import { caquelon, brotkorb, kaesefluss, rechaud, fonduegabel, CAQUELON, RECHAUD, KORB } from './orte/huette/dinge.js';      // Berghütte
import { tortenzier } from './orte/zug/zier.js';

const TYP = { steak: 1, kartoffel: 2, karotte: 3, tomate: 4, gurke: 5, zwiebel: 6 };      // was hier fehlt (Schnitzel, Wurst …), hat kein eigenes Muster: nur Farbe und Bräune
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [lin((h >> 16) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)];
const C = Object.fromEntries(Object.entries(ZUTATEN).map(([k, z]) => [k, { haut: rgb(z.haut), schnitt: rgb(z.schnitt), gar: rgb(z.gar) }]));
const GOLD = rgb(0xc07a2c), DUNKEL = rgb(0x4a2610), KOHLE = rgb(0x17110e), FLEISCH = { roh: rgb(0xb8232a), rosa: rgb(0xd9706a), durch: rgb(0x9a6a50), kruste: rgb(0x8a4423) };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const glatt = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Im Muster steht typ für die Zutat, ab 10 ist es dieselbe als Riesengemüse: gleiches Muster, nur grösser
export const ESSEN = new MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 38, specular: 0x5a4636 });
ESSEN.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 info; varying vec4 vInfo; varying vec3 vOrt; varying vec3 vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInfo = info; vOrt = position; vNl = normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vInfo; varying vec3 vOrt; varying vec3 vNl;
uint eh(ivec3 c) { uint h = uint(c.x + 64) * 73856093u ^ uint(c.y + 64) * 19349663u ^ uint(c.z + 64) * 83492791u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
float er(vec3 p) { return float(eh(ivec3(floor(p))) % 1000u) / 1000.0; }
float en(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(er(i), er(i + vec3(1, 0, 0)), f.x), mix(er(i + vec3(0, 1, 0)), er(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(er(i + vec3(0, 0, 1)), er(i + vec3(1, 0, 1)), f.x), mix(er(i + vec3(0, 1, 1)), er(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float punkte(vec3 p, float g, float dichte, float r) { vec3 q = p / g, c = floor(q); if (er(c + 7.0) > dichte) return 0.0; vec3 m = c + 0.5 + (vec3(er(c + 11.0), er(c + 23.0), er(c + 37.0)) - 0.5) * 0.5; float d = length(q - m); return 1.0 - smoothstep(r * 0.75, r, d); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ int typ = int(vInfo.x + 0.5); float braun = vInfo.y, dreck = vInfo.z, schnitt = vInfo.w; vec3 o = vOrt, c = diffuseColor.rgb; float flach = abs(vNl.y); if (typ > 9) { typ -= 10; o /= ${RIESIG.mal.toFixed(2)}; }
  float rr = length(o.yz);
  if (typ == 1) { c *= 0.9 + 0.22 * en(o * 70.0); if (schnitt < 0.5 && braun < 0.5) { float m = en(o * vec3(38.0, 10.0, 22.0)); c = mix(c, vec3(0.86, 0.55, 0.5), smoothstep(0.66, 0.78, m) * 0.55 * (1.0 - braun)); }
    if (flach > 0.6 && schnitt < 0.5) { float a = abs(fract((o.x + o.z * 0.9) / 0.058) - 0.5), b = abs(fract((o.x - o.z * 0.9) / 0.058) - 0.5); float g = 1.0 - smoothstep(0.07, 0.12, min(a, b)); c = mix(c, vec3(0.045, 0.02, 0.012), g * smoothstep(0.35, 0.9, braun) * 0.82); } }
  else if (typ == 2) { if (schnitt < 0.5) { float p = max(punkte(o, 0.036, 0.55, 0.16), punkte(o + 0.5, 0.055, 0.5, 0.13)); c = mix(c, c * vec3(0.42, 0.34, 0.28), p); } else c *= 0.96 + 0.07 * en(o * 60.0); }
  else if (typ == 3) { if (schnitt < 0.5) { float l = smoothstep(0.82, 0.95, er(vec3(floor(o.x / 0.011), floor(atan(o.y, o.z) * 1.2), 3.0))); c = mix(c, c * 0.72, l * 0.8); } else { float k = smoothstep(0.016, 0.02, rr); c = mix(c * vec3(1.06, 1.12, 1.25), c, k); c *= 1.0 - 0.14 * (1.0 - smoothstep(0.0, 0.0025, abs(rr - 0.019))); } }
  else if (typ == 4 && schnitt > 0.5) { float w = atan(o.z, o.x) / 6.2832 * 5.0, f = abs(fract(w) - 0.5), r2 = length(vec3(o.x, o.y * 1.15, o.z)); float kammer = smoothstep(0.1, 0.16, f) * smoothstep(0.02, 0.026, r2) * (1.0 - smoothstep(0.058, 0.063, r2)); c = mix(c, vec3(0.72, 0.16, 0.05), kammer * 0.75); c = mix(c, vec3(0.95, 0.75, 0.3), kammer * punkte(o, 0.017, 0.7, 0.3)); }
  else if (typ == 5) { if (schnitt < 0.5) { float w = abs(fract(atan(o.y, o.z) / 6.2832 * 10.0) - 0.5); c = mix(c, c * vec3(1.5, 1.35, 1.2), smoothstep(0.36, 0.46, w) * 0.5); } else { c = mix(c, vec3(0.1, 0.3, 0.06), smoothstep(0.0405, 0.0435, rr)); float s = (1.0 - smoothstep(0.0, 0.009, abs(rr - 0.02))) * punkte(o, 0.0135, 0.8, 0.36); c = mix(c, vec3(0.86, 0.86, 0.5), s); c *= 1.0 - 0.08 * smoothstep(0.018, 0.0, rr); } }
  else if (typ == 6) { if (schnitt < 0.5) { float w = abs(fract(atan(o.z, o.x) / 6.2832 * 16.0) - 0.5); c *= 0.9 + 0.2 * smoothstep(0.1, 0.4, w); } else { float r3 = length(vec3(o.x, o.y * 0.85, o.z)); float l = abs(fract(r3 / 0.0115) - 0.5); c = mix(c, c * vec3(0.72, 0.6, 0.68), 1.0 - smoothstep(0.05, 0.13, l)); } }
  if (braun > 1.1) c *= mix(1.0, 0.55 + 0.75 * en(o * 120.0), smoothstep(1.1, 1.8, braun));
  if (braun > 0.25 && braun < 1.7 && typ != 1) c = mix(c, c * vec3(0.6, 0.42, 0.3), smoothstep(0.55, 0.8, en(o * 48.0)) * smoothstep(0.25, 1.0, braun) * 0.55);
  if (dreck > 0.02) { o = vOrt; vec3 z = floor(o / ${DRECK_GITTER}); float h = er(z); if (h < dreck * 0.42) { vec3 q = fract(o / ${DRECK_GITTER}) - 0.5; float d = 1.0 - smoothstep(0.26, 0.46, length(q.xz) * 0.8 + abs(q.y) * 0.5 + 0.12 * en(o * 300.0)); c = mix(c, h < dreck * 0.14 ? vec3(0.23, 0.22, 0.2) : vec3(0.1, 0.065, 0.04), d * 0.92); } }
  diffuseColor.rgb = c; }`);
  raumlicht(s);
};

/** Grundfarbe einer Facette */
function facette(st, f, braun) {
  const z = C[st.z]; let c;
  if (st.z === 'steak') {
    const innen = st.k < 0.8 ? mix(FLEISCH.roh, FLEISCH.rosa, glatt(0.35, 0.8, st.k)) : mix(FLEISCH.rosa, FLEISCH.durch, glatt(0.95, 1.5, st.k));
    c = f.art === SCHNITT ? innen : mix(mix(z.haut, FLEISCH.durch, glatt(0.3, 1.0, st.k) * (Math.abs(f.n[1]) > 0.6 ? 0.25 : 0.8)), FLEISCH.kruste, glatt(0.1, 0.9, braun));
  } else {
    c = f.art === SCHNITT ? mix(z.schnitt, z.gar, glatt(0.2, 1, st.k)) : mix(z.haut, z.gar, glatt(0.3, 1.4, st.k) * 0.35);
    c = mix(c, GOLD, glatt(0.1, 1, braun) * 0.72);
  }
  c = mix(c, DUNKEL, glatt(1.05, 1.6, braun) * 0.85); return mix(c, KOHLE, glatt(1.5, 2.05, braun));
}

/** Was ganz und ungebraten nicht als Körper, sondern als fertiges Modell dasteht (die Dinge der Versuche, proben/): Name → () => Object3D. Angeschnitten oder gebräunt sieht man wieder den Körper */
export const MODELLE = {};
const UNSICHTBAR = new MeshLambertMaterial({ visible: false });
// Was gleich geschnitten ist, teilt sich die Ecken: Ein Hieb macht aus drei Kartoffeln 24 Stäbe, aber nur acht verschiedene (koerper: oft). Solange sie roh und sauber sind, teilen sie sich auch die Farben,
// also das ganze Netz. Erst wenn eines braun wird, bekommt es eigene. So kostet ein ZACK die Grafikkarte nichts Neues, ausser beim ersten Mal, und das geschieht im Voraus (flink.js: vorrat)
const formen = new Map(), rohBlank = (st) => st.k < 0.005 && st.d < 0.005 && st.b.every((x) => x < 0.005);
function ecken(k) {
  let n = 0; for (const f of k.flaechen) n += (f.p.length - 2) * 3; const p = new Float32Array(n * 3), no = new Float32Array(n * 3); let i = 0;
  for (const f of k.flaechen) for (let j = 2; j < f.p.length; j++) for (const q of [f.p[0], f.p[j - 1], f.p[j]]) { p.set(q, i * 3); no.set(f.n, i * 3); i++; }
  return { n, ort: new BufferAttribute(p, 3), richtung: new BufferAttribute(no, 3), roh: null };
}
/** Eine Form mit eigenen Farben. teilt: Die Ecken gehören mehreren, sie bleiben also, wenn diese hier geht */
function farbForm(E, teilt) {
  const g = new BufferGeometry(); g.setAttribute('position', E.ort); g.setAttribute('normal', E.richtung); g.setAttribute('color', new BufferAttribute(new Float32Array(E.n * 3), 3)); g.setAttribute('info', new BufferAttribute(new Float32Array(E.n * 4), 4));
  if (teilt) { if (!E.kugel) { g.computeBoundingSphere(); E.kugel = g.boundingSphere; } g.boundingSphere = E.kugel; g.dispose = () => { g.deleteAttribute('position'); g.deleteAttribute('normal'); BufferGeometry.prototype.dispose.call(g); }; } return g;
}
/** Die gemeinsame Form aller rohen Stücke mit diesen Schnitten */
function roheForm(E, st, k) { if (!E.roh) { E.roh = farbForm(E, true); E.roh.userData.geteilt = true; malen(E.roh, st, k); } return E.roh; }
/** Ein Stück als Netz. Farben lassen sich nachträglich auffrischen (beim Braten). teilen: Es darf sich seine Form mit seinesgleichen teilen */
export function stueckNetz(st, teilen = false) {
  const k = koerper(st), geteilt = teilen && (k.oft || !st.s.length); let E = geteilt ? formen.get(k.schluessel) : null; if (!E) { E = ecken(k); if (geteilt) formen.set(k.schluessel, E); }
  const m = new Mesh(geteilt && rohBlank(st) ? roheForm(E, st, k) : farbForm(E, geteilt), ESSEN); m.castShadow = m.receiveShadow = true; m.userData = { k, schluessel: k.schluessel, ecken: geteilt ? E : null };
  if (!st.s.length && ['karotte', 'tomate'].includes(st.z)) { const a = st.z === 'karotte' ? anhang('karotte', (b) => gruenzeug(b)) : anhang('tomate', (b) => stern(b)), g = massstab(st.v); a.scale.setScalar(g); if (st.z === 'karotte') a.position.x = 0.155 * [1, 0.9, 1.1][st.v % RIESE] * g; else a.position.y = 0.066 * g; m.add(a); }
  if (st.z === 'spiegelei') m.add(anhang(st.v ? 'dotterKaputt' : 'dotter', (b) => dotter(b, st.v)));      // Berghütte: das Gelbe sitzt auf dem Eiweiss; ist es geplatzt, läuft es breit, und es liegt Schale darin
  if (st.z === 'torte') { const g = !st.s.length ? TORTE_GRAD : Math.max(2, Math.round((Math.atan2(-st.s[0], st.s[2]) * 180) / Math.PI + TORTE_GRAD / 2)); m.add(anhang('torte' + g, (b) => tortenzier(b, g))); }      // Speisewagen: So breit ist das Stück, das man abgeschnitten hat
  if (!st.s.length && MODELLE[st.z]) m.add((m.userData.modell = MODELLE[st.z]()));
  faerben(m, st); return m;
}
const DOTTER = baustoff(0xf7a81c, { art: 'glanz' }), SCHALE_EI = baustoff(0xe6c79c);
function dotter(b, kaputt) {
  if (!kaputt) { b.mit(DOTTER).bei(0.004, 0.0045, 0, () => { b.mass(1, 0.55, 1); b.kugel(0.024, 2, 0); }); return; }
  b.mit(DOTTER); for (const [x, z, r] of [[-0.012, 0.01, 0.026], [0.022, -0.012, 0.02], [0.004, 0.036, 0.014]]) b.bei(x, 0.0042, z, () => { b.mass(1, 0.1, 0.8); b.kugel(r, 1, 0.12, 3); });
  b.mit(SCHALE_EI); for (const [x, z, w] of [[0.03, 0.02, 0.4], [-0.034, -0.012, 1.7], [0.0, -0.03, 2.9]]) b.bei(x, 0.006, z, () => { b.drehY(w); b.drehX(0.3); b.flaeche([[-0.009, 0, 0.006], [0.008, 0, 0.007], [0.002, 0.003, -0.008]]); b.flaeche([[0.002, 0.003, -0.008], [0.008, 0, 0.007], [-0.009, 0, 0.006]]); });
}
const anhaenge = new Map(), QA = new Quaternion();
function anhang(name, fn) { if (!anhaenge.has(name)) anhaenge.set(name, bauen(fn)); const o = anhaenge.get(name).clone(); return o; }

function malen(g, st, k) {
  const c = g.attributes.color, o = g.attributes.info, t = (TYP[st.z] || 0) + (st.v >= RIESE ? 10 : 0); let i = 0;
  for (const f of k.flaechen) {
    const b = braunVon(st.b, f.n), q = facette(st, f, b), n = (f.p.length - 2) * 3;
    for (let j = 0; j < n; j++, i++) { c.array.set(q, i * 3); o.array[i * 4] = t; o.array[i * 4 + 1] = b; o.array[i * 4 + 2] = st.d; o.array[i * 4 + 3] = f.art; }
  }
  c.needsUpdate = o.needsUpdate = true;
}
export function faerben(m, st) {
  const u = m.userData, neu = st.k.toFixed(2) + st.b.map((x) => x.toFixed(2)).join() + st.d.toFixed(2); if (u.stand === neu) return; u.stand = neu; if (u.modell) { const echt = Math.max(...st.b) < 0.22; u.modell.visible = echt; m.material = echt ? UNSICHTBAR : ESSEN; }
  if (u.ecken) { const roh = rohBlank(st); if (roh !== !!m.geometry.userData.geteilt) { netzWeg(m); m.geometry = roh ? roheForm(u.ecken, st, u.k) : farbForm(u.ecken, true); } if (roh) return; }
  malen(m.geometry, st, u.k);
}
/** Gibt der Grafikkarte zurück, was nur diesem Netz gehört */
const netzWeg = (m) => { if (!m.geometry.userData.geteilt) m.geometry.dispose(); };

// ---------- Sauce, Petersilie, Salz ----------
const SAUCE_STOFF = { fleisch: new MeshPhongMaterial({ color: 0x6e2d0c, shininess: 130, specular: 0xd8b090 }), dressing: new MeshPhongMaterial({ color: 0xe9cf7a, shininess: 90, specular: 0xfff0c0 }), ketchup: new MeshPhongMaterial({ color: 0xb3261e, shininess: 110, specular: 0xf0b0a0 }), tomatensauce: new MeshPhongMaterial({ color: 0xc2371c, shininess: 70, specular: 0xe0a080 }), senf: new MeshPhongMaterial({ color: 0xd9a320, shininess: 100, specular: 0xfff0b0 }) };
/** Was über den Teller kommt: die Tunke des Orts (an der Raststätte Ketchup), sonst Dressing auf Salat und Sauce auf allem anderen */
export const saucenArt = (dressing) => PLAN.TUNKE?.art || (dressing ? 'dressing' : 'fleisch');
/** Wo zwei Flaschen stehen (Chilbi: Senf und Ketchup), trägt ein Klecks aus der zweiten eine 1 als fünften Wert. Liefert beide Sorten getrennt */
export const zweiSaucen = (liste) => (PLAN.TUNKE2 ? [liste.filter((x) => !x[4]), liste.filter((x) => x[4])] : [liste, []]);
const TROPFEN = new IcosahedronGeometry(1, 3), hilf = new Object3D();
export class SauceNetz extends InstancedMesh {
  constructor(art = 'fleisch', n = 130) { super(TROPFEN, SAUCE_STOFF[art], n); this.count = 0; this.castShadow = false; this.receiveShadow = true; this.frustumCulled = false; }
  /** liste: [x,y,z,r] in Millimetern */
  zeige(liste) {
    this.count = this.alle = Math.min(liste.length, this.instanceMatrix.count);
    for (let i = 0; i < this.count; i++) { const [x, y, z, r] = liste[i]; hilf.position.set(x / 1000, y / 1000, z / 1000); hilf.rotation.set(0, i * 1.7, 0); hilf.scale.set(r / 1000, (r / 1000) * 0.42, (r / 1000) * (0.9 + 0.1 * Math.sin(i))); hilf.updateMatrix(); this.setMatrixAt(i, hilf.matrix); }
    this.instanceMatrix.needsUpdate = true;
  }
}
export function petersilie() {
  const blatt = (b, g) => { const u = [[0, 0], [0.55, 0.12], [0.42, 0.42], [0.72, 0.6], [0.36, 0.78], [0, 1.15], [-0.36, 0.78], [-0.72, 0.6], [-0.42, 0.42], [-0.55, 0.12]].map(([x, y]) => [x * g, y * g]); for (let i = 1; i < u.length - 1; i++) { const h = (j) => [u[j][0], Math.abs(u[j][0]) * 0.35 + 0.002, -u[j][1]]; b.flaeche([h(0), h(i), h(i + 1)]); } };
  return bauen((b) => {
    b.mit(F.blatt); b.rohr([[0, 0.004, 0.055], [0.004, 0.008, 0.02], [0, 0.012, -0.005]], 0.0032, 5);
    for (const [x, z, w, g, f] of [[0, -0.005, 0, 0.034, 0], [0.006, 0.012, -1.0, 0.027, 1], [-0.006, 0.012, 1.0, 0.027, 1], [0.004, 0.03, -1.2, 0.019, 0], [-0.004, 0.03, 1.2, 0.019, 0]]) b.bei(x, 0.011, z, () => { b.mit(f ? F.blattDunkel : F.blatt); b.drehY(w); b.drehX(0.16); blatt(b, g); });
  });
}
export class SalzNetz extends InstancedMesh {
  constructor(n = 260) { super(new IcosahedronGeometry(0.0034, 0), new MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555 }), n); this.count = 0; this.frustumCulled = false; }
  /** Körner zufällig, aber immer gleich auf die Stücke verteilen; oben: Höhe an einer Stelle */
  zeige(menge, oben, radius = 0.17) {
    const n = Math.min(this.instanceMatrix.count, Math.round(menge * 3)); this.count = n;
    for (let i = 0; i < n; i++) { const w = i * 2.39996, r = radius * Math.sqrt((i * 0.618034) % 1), x = Math.cos(w) * r, z = Math.sin(w) * r; hilf.position.set(x, oben(x, z) + 0.002, z); hilf.rotation.set(i, i * 2, 0); hilf.scale.setScalar(1); hilf.updateMatrix(); this.setMatrixAt(i, hilf.matrix); }
    this.instanceMatrix.needsUpdate = true;
  }
}

// ---------- Geschirr ----------
export const TELLERHOEHE = 0.016;
/** Wo es Kartonteller gibt (Chilbi), ist jeder Teller einer */
export const karton = () => !!regeln(PLAN.id).karton;
const FETT = baustoff(0xb98f4a, { art: 'glanz' });
/** Kartonteller: gleich gross und gleich tief wie der Porzellanteller (dieselbe Physik), mit gewelltem Rand. Der schmutzige ist fleckig, und die Serviette liegt zerknüllt darauf */
export function kartonNetz(dreckig = false) {
  const t = ding('kartonteller'); if (dreckig) t.add(bauen((b) => {
    for (let i = 0; i < 7; i++) { const w = i * 2.4, r = 0.03 + (i % 5) * 0.028; b.bei(Math.cos(w) * r, TELLERHOEHE, Math.sin(w) * r, () => { b.mit(i % 3 ? FETT : baustoff(i % 2 ? 0xb3261e : 0xd9a320, { art: 'glanz' })); b.mass(1, 0.1, 0.8); b.kugel(0.02 + (i % 4) * 0.007, 1, 0.1, i); }); }
    b.mit(baustoff(0xf6efdc)).bei(0.06, TELLERHOEHE + 0.03, -0.05, () => { b.mass(1, 0.62, 0.9); b.kugel(0.055, 1, 0.3, 5); });
  })); return t;
}
export function tellerNetz(dreckig = false) {
  if (karton()) return kartonNetz(dreckig);
  const t = ding('teller'); if (dreckig) t.add(bauen((b) => { for (let i = 0; i < 9; i++) { const w = i * 2.4, r = 0.04 + (i % 5) * 0.03; b.bei(Math.cos(w) * r, TELLERHOEHE, Math.sin(w) * r, () => { b.mit(baustoff(i % 3 ? 0x6e2d0c : 0x8a6a2a, { art: 'glanz' })); b.mass(1, 0.12, 0.8); b.kugel(0.018 + (i % 4) * 0.006, 1, 0.1, i); }); } })); return t;
}
export function bruehe() { const [grund, augen] = PLAN.BRUEHE || [0xd98f2e, 0xf2bd52]; return bauen((b) => { b.mit(baustoff(grund, { art: 'glanz' })).dreh([[0.205, 0.0265], [0, 0.0268]], 28); for (let i = 0; i < 12; i++) b.bei(Math.cos(i * 2.4) * (0.03 + i * 0.013), 0.027, Math.sin(i * 2.4) * (0.03 + i * 0.013), () => { b.mit(baustoff(augen, { art: 'glanz' })); b.dreh([[0.008 + (i % 3) * 0.003, 0], [0, 0.0012]], 8); }); }, false); }      // PLAN.BRUEHE: Im Ochsen ist es der Rahm der Älplermagronen, hell statt goldbraun

/** Das Tablett der Mensa mit seinen drei Fächern (Masse: tablett.js). Der Boden der Fächer liegt bei y = TABLETT.dick */
export function tablettNetz(dreckig = false) {
  const t = ding('faechertablett'); if (dreckig) t.add(bauen((b) => { for (let i = 0; i < 10; i++) b.bei((((i * 0.618) % 1) - 0.5) * 0.5, TABLETT.dick, (((i * 0.377) % 1) - 0.5) * 0.34, () => { b.mit(baustoff([0x8a4f2c, 0x86b440, 0xf3df94, 0xc2371c][i % 4], { art: 'glanz' })); b.mass(1, 0.14, 0.8); b.kugel(0.016 + (i % 4) * 0.006, 1, 0.1, i); }); })); return t;
}
/** Reibkäse: ein Häufchen heller Späne */
export function reibkaese() { return bauen((b) => { b.mit(baustoff(0xf6e3a1)); for (let i = 0; i < 9; i++) b.bei(Math.cos(i * 2.4) * 0.0065 * Math.sqrt(i), 0.0015 + (i % 3) * 0.0024, Math.sin(i * 2.4) * 0.0065 * Math.sqrt(i), () => { b.drehY(i * 1.9); b.drehZ(((i % 3) - 1) * 0.25); b.kasten(-0.014, 0, -0.0018, 0.014, 0.003, 0.0018, 0); }); }, false); }
/** Liegt das Essen an diesem Ort auf Tabletts statt auf Tellern? */
export const aufTabletts = () => !!PLAN.SCHOEPF;

/** Zeigt eine Liste von Stücken und hält sie aktuell. */
const GLEITET = 0.18;
export class Haufen extends Group {
  constructor() { super(); this.netze = new Map(); }
  zeige(teile) {
    const da = new Set();
    for (const st of teile) {
      da.add(st.i); let m = this.netze.get(st.i); const k = koerper(st);
      if (!m || m.userData.schluessel !== k.schluessel) { if (m) this.weg(st.i); m = stueckNetz(st, true); this.netze.set(st.i, m); this.add(m); }
      faerben(m, st); const U = m.userData; U.p = st.p; U.q = st.q; if (U.da && (U.von || (this.sanft === 2 ? st.p[1] > 0.12 || m.position.y > 0.12 : this.sanft && m.position.y - st.p[1] > 0.1))) { Object.assign(U, { von: m.position.toArray(), vq: m.quaternion.toArray(), t: 0 }); this.gleitet = true; continue; } U.da = true; U.von = null; m.position.fromArray(st.p); m.quaternion.fromArray(st.q);
    }
    for (const i of [...this.netze.keys()]) if (!da.has(i)) this.weg(i);
  }
  weg(i) { const m = this.netze.get(i); if (m) { this.remove(m); netzWeg(m); this.netze.delete(i); } }
  /** sanft (am Brett, und an einer Pfanne, an der jemand steht): 2: Dort steht jemand, 1: Es fällt nur noch herunter. Was ein Kollege in die Luft geworfen hat (luft.js), meldet er zehn Mal je Sekunde. Dazwischen gleitet es gleichmässig weiter (sanft), knapp zwei Meldungen hinterher: Sonst ruckt es */
  gleiten(dt) { if (!this.gleitet) return; let noch = false; for (const m of this.netze.values()) { const U = m.userData; if (!U.von) continue; U.t += dt; const { von: a, vq, p, q } = U, u = Math.min(1, U.t / GLEITET); m.position.set(a[0] + (p[0] - a[0]) * u, a[1] + (p[1] - a[1]) * u, a[2] + (p[2] - a[2]) * u); m.quaternion.fromArray(vq).slerp(QA.fromArray(q), u); if (u < 1) noch = true; else U.von = null; } this.gleitet = noch; }
  /** Alles darin ist kurz in der Luft (flink.js). u: von 0 bis 1, hoch: so weit hinauf, von: Nummer → { p, q }, so lag es vorher (es dreht sich dabei in seine neue Lage), her: [x, y, z], von dort kommt alles andere geflogen, alt: so viel davon hüpft, was schon da war */
  huepft(u, { hoch = 0.1, her = null, von = null, alt = 1 } = {}) {
    for (const [i, m] of this.netze) {
      const { p, q } = m.userData, w = (i * 0.618034) % 1, v = Math.max(0, Math.min(1, u * 1.4 - w * 0.4)), rest = 1 - v * v * (3 - 2 * v), a = von?.get(i); m.position.fromArray(p); m.quaternion.fromArray(q); if (v >= 1) continue;      // nicht alle zugleich: Das eine springt sofort, das andere einen Augenblick später
      if (a) { QA.fromArray(a.q); m.quaternion.slerp(QA, rest); m.position.set(p[0] + (a.p[0] - p[0]) * rest, p[1] + (a.p[1] - p[1]) * rest, p[2] + (a.p[2] - p[2]) * rest); }
      else if (her) m.position.set(m.position.x + her[0] * rest, m.position.y + her[1] * rest, m.position.z + her[2] * rest); m.position.y += Math.sin(Math.PI * v) * hoch * (0.65 + 0.7 * w) * (a ? alt : 1);
    }
  }
  leeren() { for (const i of [...this.netze.keys()]) this.weg(i); }
}
/**
 * Berghütte: das Caquelon. Darin die Käsestücke (sie schmelzen weg) und was schon flüssig ist, daneben das Körbchen mit den Brotwürfeln.
 * t.seite (1 oder -1): Es steht auf dem Tisch, in dessen Mitte, auf dem Rechaud, und zwei Gabeln stecken darin.
 */
export class CaquelonBild extends Group {
  constructor() {
    super(); this.alles = new Group(); this.add(this.alles); this.topf = new Group(); this.kaese = new Haufen(); this.kaese.position.y = CAQUELON.boden; this.fluss = kaesefluss(); this.topf.add(caquelon(), this.fluss, this.kaese);
    this.korb = brotkorb(); this.korb.position.x = KORB; this.brot = new Haufen(); this.brot.position.y = 0.012; this.alles.add(this.topf, this.korb, this.brot); this.stand = '';
  }
  zeige(t) {
    const F = datenVon(PLAN.id).FONDUE || { fertig: 0.74 }, teile = t.teile || [], kaese = teile.filter((x) => x.z !== 'brot'), brot = teile.filter((x) => x.z === 'brot'), tisch = t.seite !== undefined;
    if (tisch !== !!this.rechaud) { if (this.rechaud) { this.topf.remove(this.rechaud, ...this.gabeln); this.rechaud = null; } else { this.rechaud = rechaud(); this.rechaud.position.y = -RECHAUD; this.gabeln = [0.5, 2.3].map((w) => { const g = fonduegabel(); g.position.set(Math.cos(w) * 0.03, CAQUELON.boden + 0.03, Math.sin(w) * 0.03); g.rotation.set(-0.95, -w + Math.PI / 2, 0, 'YXZ'); return g; }); this.topf.add(this.rechaud, ...this.gabeln); } }
    this.topf.position.y = tisch ? RECHAUD : 0; this.alles.position.x = tisch ? t.seite * 0.38 - KORB / 2 : 0; this.korb.visible = this.brot.visible = brot.length > 0 || tisch;
    this.kaese.zeige(kaese); this.brot.zeige(brot); let v = 0, fl = 0;
    for (const st of kaese) { const m = this.kaese.netze.get(st.i), f = Math.min(1, st.k / F.fertig), a = koerper(st).volumen; v += a; fl += a * f; if (m) { m.scale.setScalar(Math.max(0.001, 1 - f * f)); m.visible = f < 0.97; } }
    this.fluss.userData.setze(Math.min(1, fl / VOLL_KAESE), !!t.geschieden);
  }
}
const VOLL_KAESE = 0.00055;      // so viel Käse (in Kubikmetern) füllt das Caquelon bis zum Strich: etwa ein Keil vom Rad
/** Teller, an denen gerade ein Hummer sitzt (luxusbild.js bewegt ihn jedes Bild) */
export const KREBSE = new Set();
/** Der Flambierbrenner macht alles aussen dunkler, aber nie schwarz. In Stufen, damit nicht in jedem Augenblick neu gefärbt wird */
const angebrannt = (t) => { const d = Math.round(Math.min(7, t.flamme || 0) * 1.3) * 0.1; return d ? (t.teile || []).map((s) => ({ ...s, b: s.b.map((x) => (x < 1.4 ? Math.min(1.4, x + d) : x)) })) : t.teile || []; };
/** Ein Teller mit allem darauf. In der Mensa (t.tablett) ist es ein Tablett mit drei Fächern, und statt Petersilie liegt Reibkäse darauf */
export class TellerBild extends Group {
  constructor() { super(); this.haufen = new Haufen(); this.haufen.position.y = TELLERHOEHE; this.add(this.haufen); this.gruen = new Group(); this.gruen.position.y = TELLERHOEHE; this.add(this.gruen); this.hoch = TELLERHOEHE; }
  /** Der Hummer sitzt am Rand und frisst (luxus.js). Je mehr er hatte, desto runder ist er, und desto näher sitzt er an der Mitte */
  krebsAn(an) { if (!an) { this.remove(this.tier); this.tier = null; KREBSE.delete(this); return; } const h = (this.tier = new Hummer()); h.children[0].visible = false; h.rest = 1; h.satt = h.beisst = 0; h.scale.setScalar(0.66); this.add(h); KREBSE.add(this); this.krebsSchritt(0.001); }
  krebsSchritt(dt) {
    const h = this.tier, [sx, sz] = krebsSitz(this.tablett), u = (h.satt += (1 - h.rest - h.satt) * Math.min(1, dt * 5)), b = (h.beisst = Math.max(0, h.beisst - dt * 2.4)), vor = Math.sin(Math.min(1, b) * Math.PI), r = (this.tablett ? 0.33 : 0.36) - u * 0.13 - vor * 0.09, w = Math.atan2(-sx, -sz); if (dt < 0.01) h.w = w;
    h.schritt(dt, { x: sx * r, y: u * 0.012, z: sz * r, w, g: b > 0 ? 1 : 0 }); h.k.scale.set(1 + 0.5 * u, 1 + 0.55 * u, 1 + 0.1 * u); h.k.position.y = 0.07 + 0.03 * u + Math.abs(Math.sin(h.t * 8)) * 0.006; h.k.rotation.x = vor * 0.55 + Math.sin(h.t * 8) * 0.05;
  }
  zeige(t, dressing = false) {
    if (!!t.krebs !== !!this.tier) this.krebsAn(!!t.krebs); if (this.tier) this.tier.rest = t.krebs.rest;
    if ((t.art === 'caquelon') !== !!this.topf) { if (this.topf) { this.remove(this.topf); this.topf = null; this.haufen.visible = this.gruen.visible = true; } else { this.topf = new CaquelonBild(); this.add(this.topf); if (this.teller) { this.remove(this.teller); this.teller = null; } for (const s of [this.sauce, this.sauce2, this.suppe]) if (s) this.remove(s); this.sauce = this.sauce2 = this.suppe = null; this.sauceStand = this.gruenStand = null; this.haufen.leeren(); this.gruen.clear(); this.haufen.visible = this.gruen.visible = false; } }      // Berghütte: Statt eines Tellers steht da ein Caquelon
    if (this.topf) { this.topf.zeige(t); return; }
    const d = !!t.dreckig, tab = !!t.tablett, kt = karton(); if (!this.teller || this.dreckig !== d || this.tablett !== tab || this.karton !== kt) { if (this.teller) this.remove(this.teller); this.teller = tab ? tablettNetz(d) : tellerNetz(d); this.dreckig = d; this.tablett = tab; this.karton = kt; this.add(this.teller); this.hoch = tab ? TABLETT.dick : TELLERHOEHE; this.haufen.position.y = this.gruen.position.y = this.hoch; for (const s of [this.sauce, this.sauce2]) if (s) s.position.y = this.hoch; this.gruenStand = null; }
    this.haufen.zeige(angebrannt(t));
    if (!!t.bruehe !== !!this.suppe) { if (this.suppe) this.remove(this.suppe); this.suppe = t.bruehe ? bruehe() : null; if (this.suppe) this.add(this.suppe); }
    if (this.suppe && t.pegel !== undefined) { const p = Math.max(0, Math.min(1, t.pegel)); this.suppe.scale.set(0.62 + 0.38 * p, 0.45 + 0.55 * p, 0.62 + 0.38 * p); this.suppe.visible = p > 0.03; }      // Speisewagen: So viel Suppe ist noch im Teller
    const s = JSON.stringify(t.sauce || []); if (s !== this.sauceStand) { this.sauceStand = s; const art = saucenArt(dressing); if (this.sauce && this.sauceArt !== art) { this.remove(this.sauce); this.sauce = null; } if (!this.sauce && t.sauce?.length) { this.sauce = new SauceNetz(art); this.sauceArt = art; this.sauce.position.y = this.hoch; this.add(this.sauce); } const [eins, zwei] = zweiSaucen(t.sauce || []); this.sauce?.zeige(eins);
      if (zwei.length && this.sauce2?.art !== PLAN.TUNKE2?.art) { if (this.sauce2) this.remove(this.sauce2); this.sauce2 = new SauceNetz(PLAN.TUNKE2.art); this.sauce2.art = PLAN.TUNKE2.art; this.sauce2.position.y = this.hoch; this.add(this.sauce2); } this.sauce2?.zeige(zwei); }
    if ((t.pfeffer || 0) !== (this.pfefferN || 0)) { this.pfefferN = t.pfeffer || 0; if (this.pfeffer) this.remove(this.pfeffer); this.pfeffer = t.pfeffer ? pfefferBild(t.pfeffer) : null; if (this.pfeffer) { this.pfeffer.position.y = this.hoch; this.add(this.pfeffer); } }      // Pfeffermühle: zuerst ein paar Körner, dann ein Berg
    const g = JSON.stringify(t.gruen || []); if (g !== this.gruenStand) { this.gruenStand = g; this.gruen.clear(); for (const [x, y, z, w] of t.gruen || []) { const p = tab ? reibkaese() : petersilie(); p.position.set(x / 1000, y / 1000, z / 1000); p.rotation.y = w / 100; this.gruen.add(p); } }
  }
}
export { hatDressing } from '../gemeinsam/flink.js';
export { Matrix4, Color, DoubleSide };
