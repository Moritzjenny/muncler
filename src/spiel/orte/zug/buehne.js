// Speisewagen im Panoramazug: was sich dort bewegt und darum nicht im gebackenen Raum steckt.
// Die Landschaft vor den Panoramafenstern (sie zieht so schnell vorbei, wie der Zug fährt), der Perron an jedem Halt, der Tunnel (sechs Sekunden dunkel),
// die Kurve (draussen neigt sich alles, man selbst wird nach aussen gezogen, auf dem Brett rutscht es), die Suppe, die beim Tragen im Teller schwappt,
// die Kaffeekanne auf der Wärmeplatte, die Torte unter der Glasglocke, die Tassen auf den Tischen und die Anzeige des Fahrplans.
// Von oben sieht man nur, was unter der dunklen Kappe des Raums liegt (raum/zug.js: aussen): Darum ist die Landschaft in Abschnitte geteilt, und was über die
// Kappe hinausragte (Berge, Sonne, die weite Wiese), zeigt nur die Ich-Sicht.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, CircleGeometry, CylinderGeometry, BoxGeometry, CanvasTexture, SRGBColorSpace, Color } from 'three';
import { stoff, MUSTER } from '../../../gemeinsam/bau.js';
import { zufall } from '../../../gemeinsam/form.js';
import { STATIONEN, THEKE, TISCH, RAUM, PLAN } from '../../../gemeinsam/grundriss.js';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import { steht } from '../../../gemeinsam/aktionen.js';
import { inKurve, imTunnel, istSuppe, willKaffee } from '../../../gemeinsam/fahrt.js';
import { WELT } from '../../physik.js';
import { bauen } from '../../stoffe.js';
import { baum as baumkarte, bauenMitLaub } from '../../laub.js';
import { LICHT, draussen } from '../../licht.js';
import { FARBE } from '../../teilchen.js';
import * as D from './dinge.js';

const P2 = Math.PI / 2, klemm = (x, a, b) => Math.max(a, Math.min(b, x)), weich = (x) => { const k = klemm(x, 0, 1); return k * k * (3 - 2 * k); }, Z = (a, b) => a + Math.random() * (b - a), R3 = (x) => Math.round(x * 1000) / 1000;
const zeit = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const TEMPO = 9, AN = 6, BREMST = 7;      // Reisetempo (m/s); so lange fährt der Zug an, so lange bremst er
const NAH = 70, WEIT = 460, FERN = 330;      // so weit sieht die Kamera sonst (welt.js), so weit in der Ich-Sicht des Zugs; so weit weg steht der Himmel
const KAPPE = 2.5;      // so hoch liegt die dunkle Kappe um den Wagen (raum/zug.js: OBEN)
const G0 = -0.5, LANG = 96, STUECK = 4, ZURUECK = 6.3, VORNE = 3.4, VERSATZ = 6.8;      // Boden draussen; die Strecke wiederholt sich nach LANG Metern und ist in Abschnitte geteilt. Von oben reicht die Landschaft von ZURUECK hinter dem Raum bis VORNE. VERSATZ: so weit liegt die Küche hinter dem Speiseraum
const WIESE = stoff(0xa7b75d), WIESE2 = stoff(0x98a946), WIESE3 = stoff(0xc8c862), WEG = stoff(0xb89a6a), SCHOTTER = stoff(0x857466), SCHWELLE = stoff(0x4a3626), SCHIENE = stoff(0xa9a49d, { art: 'metall', rau: 0.5 }), MAST = stoff(0x4c4e50), BUSCH = stoff(0x4f7a34, { muster: MUSTER.laub }), BUSCH2 = stoff(0x6a8f3c, { muster: MUSTER.laub }), STAMM = stoff(0x5a3c26), TANNE = stoff(0x2f5a3a), TANNE2 = stoff(0x3c6c40);
const GELB = stoff(0xf4d04a), ROT = stoff(0xe2584a), WEISS = stoff(0xf6efe2), ZAUN = stoff(0x8a6a48), HOLZ = stoff(0x7a4a2c), HOLZ2 = stoff(0x5e3820), DACH = stoff(0x4a3028), FENSTER = stoff(0xffd98a, { leucht: 1.4 }), FELS = stoff(0x8a8086), HEU = stoff(0xd9b860), FELL = stoff(0xf2e8d8), FLECK = stoff(0x6a4028), ROSA = stoff(0xe8a59a), GLOCKE = stoff(0xd79c42, { art: 'metall', rau: 0.4 });
const BETON = stoff(0xb9b0a2), KANTE = stoff(0xe6dfd0), LINIE = stoff(0xf2c230), PUTZ = stoff(0xead9b8), LATERNE = stoff(0xffe2a8, { leucht: 1.6 }), BLAU = stoff(0x23334b);
const HUEGEL = stoff(0x779754), HUEGEL2 = stoff(0x729251), HIMMEL = [0xffe2ae, 0xfdd29a, 0xf9c188, 0xf5b47a, 0xf3ab72].map((f) => stoff(f, { leucht: 1 }));
const hoch = (b, s, p) => b.mit(s).weg(p, [p[0][0], -99, p[0][2]]);      // eine Fläche, die nach oben schaut

// ---------- Was draussen steht ----------
function kuh(b) {
  b.mit(FELL).kasten(-0.5, 0.52, -0.2, 0.5, 1.08, 0.2, 0.07); b.kasten(0.44, 0.78, -0.13, 0.86, 1.16, 0.13, 0.05); for (const [x, z] of [[-0.38, -0.13], [-0.38, 0.13], [0.36, -0.13], [0.36, 0.13]]) b.kasten(x - 0.055, 0, z - 0.055, x + 0.055, 0.56, z + 0.055, 0.015);
  b.mit(FLECK).kasten(-0.3, 0.7, -0.205, 0.05, 1.085, 0.205, 0.04); b.kasten(0.2, 0.86, -0.205, 0.4, 1.085, 0.0, 0.03); b.kasten(0.6, 0.98, -0.135, 0.8, 1.165, 0.135, 0.03); b.mit(ROSA).kasten(0.82, 0.8, -0.1, 0.9, 0.96, 0.1, 0.03); b.kasten(-0.2, 0.44, -0.09, 0.02, 0.54, 0.09, 0.03);
  b.mit(WEISS).kasten(0.52, 1.14, -0.17, 0.57, 1.26, -0.13, 0.01); b.kasten(0.52, 1.14, 0.13, 0.57, 1.26, 0.17, 0.01); b.mit(GLOCKE).kasten(0.5, 0.62, -0.06, 0.6, 0.76, 0.06, 0.02); b.mit(FLECK).kasten(-0.56, 0.5, -0.02, -0.5, 1.0, 0.02, 0.01);
}
function tanne(b, h, s = TANNE) { b.mit(STAMM).zylinder(0.07, 0.05, h * 0.2, 6); baumkarte(b, h * 1.04, h * 0.37, s); }
function busch(b, r, samen) { b.in(() => { b.mass(1, 0.75, 1); b.bei(0, r * 0.6, 0, () => b.mit(samen % 2 ? BUSCH : BUSCH2).kugel(r, 1, 0.16, samen)); }); }
function mast(b) { b.mit(MAST).zylinder(0.07, 0.05, 2.86, 6); b.kasten(-0.95, 2.72, -0.03, 0.03, 2.78, 0.03, 0.008); b.kasten(-0.5, 2.4, -0.02, 0.0, 2.44, 0.02, 0.006); b.mit(WEISS).kasten(-0.09, 1.2, -0.075, 0.09, 1.5, -0.068, 0); }
function zaun(b, l) { for (let z = 0; z < l + 0.01; z += l / 2) b.mit(ZAUN).kasten(-0.04, 0, z - 0.04, 0.04, 0.85, z + 0.04, 0.008); for (const y of [0.35, 0.68]) b.mit(ZAUN).kasten(-0.02, y, 0, 0.02, y + 0.07, l, 0.006); }
function huette(b) {
  b.mit(HOLZ).kasten(-0.9, 0, -0.7, 0.9, 1.25, 0.7, 0.01); b.mit(HOLZ2).kasten(-0.92, 0, -0.72, 0.92, 0.25, 0.72, 0.01); b.mit(FENSTER).kasten(-0.905, 0.6, -0.3, -0.9, 0.95, 0.1, 0); b.mit(HOLZ2).kasten(-0.908, 0.2, 0.25, -0.9, 1.0, 0.6, 0);
  b.mit(DACH); for (const s of [-1, 1]) b.weg([[s * 1.1, 1.15, -0.85], [s * 1.1, 1.15, 0.85], [0, 1.95, 0.85], [0, 1.95, -0.85]], [0, 0, 0]); for (const z of [-0.7, 0.7]) b.mit(HOLZ).weg([[-0.9, 1.25, z], [0.9, 1.25, z], [0, 1.9, z]], [0, 1, 0]); b.mit(FELS).kasten(0.3, 1.6, -0.1, 0.5, 2.1, 0.1, 0.01);
}
const heu = (b) => b.in(() => { b.schieb(0, 0.42, 0); b.drehX(P2); b.schieb(0, -0.4, 0); b.mit(HEU).dose(0.42, 0.8, 10, 0.04); });
const stein = (b, r, samen) => b.in(() => { b.mass(1.2, 0.6, 0.9); b.bei(0, r * 0.5, 0, () => b.mit(FELS).kugel(r, 1, 0.22, samen)); });
function blumen(b, r, x, z) { for (let i = 0; i < 5; i++) { const a = x + (r() - 0.5) * 0.7, c = z + (r() - 0.5) * 0.7, g = 0.035 + r() * 0.03; hoch(b, [GELB, ROT, WEISS][Math.floor(r() * 3)], [[a - g, G0 + 0.012, c - g], [a + g, G0 + 0.012, c - g], [a + g, G0 + 0.012, c + g], [a - g, G0 + 0.012, c + g]]); } }

/** Ein Abschnitt der Strecke, STUECK Meter lang (z von 0 bis STUECK). Links das Nachbargleis, rechts der Weg; alles bleibt unter der Kappe des Raums */
function abschnitt(i) {
  const r = zufall(31 + i * 7), x0 = RAUM.k.x0, x1 = RAUM.k.x1;
  return bauenMitLaub((b) => {
    for (let z = 0.15; z < STUECK; z += 0.667) b.mit(SCHWELLE).kasten(x0 - 2.8, G0 + 0.02, z, x0 - 1.1, G0 + 0.085, z + 0.23, 0.01);      // die Schwellen des Nachbargleises: An ihnen sieht man, wie schnell es geht
    for (let z = 0.4; z < STUECK; z += 1.333) hoch(b, KANTE, [[x1 + 1.5, G0 + 0.012, z], [x1 + 1.62, G0 + 0.012, z], [x1 + 1.62, G0 + 0.012, z + 0.5], [x1 + 1.5, G0 + 0.012, z + 0.5]]);      // helle Randsteine am Weg
    if (i % 3 === 0) b.bei(x1 + 1.0, G0, 2, () => mast(b));
    for (let k = 0; k < 4; k++) { const s = r() < 0.5 ? -1 : 1, x = s < 0 ? x0 - 3.4 - r() * 3 : x1 + 2.9 + r() * 3.4, z = 0.4 + r() * (STUECK - 0.8), g = 0.5 + r() * 0.7; hoch(b, r() < 0.5 ? WIESE2 : WIESE3, [[x - g, G0 + 0.006, z - g * 0.6], [x + g, G0 + 0.006, z - g * 0.6], [x + g * 0.7, G0 + 0.006, z + g * 0.6], [x - g * 0.8, G0 + 0.006, z + g * 0.5]]); if (r() < 0.7) blumen(b, r, x, z); }
    blumen(b, r, x1 + 2.0, 1 + r() * 2); blumen(b, r, x0 - 3.3, 1 + r() * 2);
    const s = i % 2 ? -1 : 1, nah = s < 0 ? x0 - 3.6 : x1 + 3.0, was = ['kuh', 'busch', 'zaun', 'tanne', 'heu', 'busch', 'stein', 'kuh', 'huette', 'tanne', 'zaun', 'busch'][i % 12];
    if (was === 'kuh') { b.bei(nah + s * (0.3 + r() * 1.2), G0, 2, () => { b.drehY(r() * 6.3); kuh(b); }); if (r() < 0.5) b.bei(nah + s * 3.2, G0, 0.8 + r() * 2, () => { b.drehY(r() * 6.3); kuh(b); }); }
    if (was === 'busch') { for (let k = 0; k < 3; k++) b.bei(nah + s * r() * 3.5, G0, 0.6 + r() * 2.8, () => busch(b, 0.35 + r() * 0.4, i * 3 + k)); }
    if (was === 'zaun') b.bei(nah + s * 0.4, G0, 0, () => zaun(b, STUECK));
    if (was === 'tanne') for (let k = 0; k < 2; k++) b.bei(nah + s * (0.6 + r() * 3.6), G0, 0.6 + r() * 2.8, () => tanne(b, 2.1 + r() * 0.7));
    if (was === 'heu') for (let k = 0; k < 2; k++) b.bei(nah + s * (0.5 + k * 1.5 + r()), G0, 1 + r() * 2, () => { b.drehY(r() * 3); heu(b); });
    if (was === 'stein') for (let k = 0; k < 3; k++) b.bei(nah + s * r() * 3.6, G0, 0.5 + r() * 3, () => stein(b, 0.25 + r() * 0.35, i + k));
    if (was === 'huette') b.bei(nah + s * 2.6, G0, 2, () => { b.drehY(s < 0 ? Math.PI : 0); huette(b); });
  }, false);
}
/** Der Boden neben dem Zug, soweit ihn die Kappe deckt: Schotter, das Nachbargleis, die Wiese, der Weg */
function bodenNah() {
  const x0 = RAUM.k.x0, x1 = RAUM.k.x1, z0 = Math.min(RAUM.k.z0, RAUM.s.z0) - ZURUECK - 0.2, z1 = VORNE, q = (a, c, y) => [[a, y, z0], [c, y, z0], [c, y, z1], [a, y, z1]];
  return bauen((b) => {
    hoch(b, WIESE, q(x0 - 6.9, x0, G0)); hoch(b, WIESE, q(x1, x1 + 6.9, G0)); hoch(b, SCHOTTER, q(x0 - 3.05, x0, G0 + 0.01)); hoch(b, SCHOTTER, q(x1, x1 + 1.45, G0 + 0.01)); hoch(b, WEG, q(x1 + 1.62, x1 + 2.55, G0 + 0.008));
    for (const x of [x0 - 2.7, x0 - 1.27]) b.mit(SCHIENE).kasten(x, G0 + 0.085, z0, x + 0.07, G0 + 0.16, z1, 0);
  }, false);
}
/** Die weite Wiese, die Hügel und die Berge: Sie ragen über die Kappe hinaus, darum sieht sie nur die Ich-Sicht */
function wieseFern() { return bauen((b) => { hoch(b, WIESE, [[-260, G0 - 0.02, -260], [260, G0 - 0.02, -260], [260, G0 - 0.02, 260], [-260, G0 - 0.02, 260]]); for (const x of [RAUM.k.x0 - 2.7, RAUM.k.x0 - 1.27]) b.mit(SCHIENE).kasten(x, G0 + 0.085, -200, x + 0.07, G0 + 0.16, 200, 0); hoch(b, SCHOTTER, [[RAUM.k.x0 - 3.05, G0 + 0.005, -200], [RAUM.k.x1 + 1.45, G0 + 0.005, -200], [RAUM.k.x1 + 1.45, G0 + 0.005, 200], [RAUM.k.x0 - 3.05, G0 + 0.005, 200]]); hoch(b, WEG, [[RAUM.k.x1 + 1.62, G0 + 0.003, -200], [RAUM.k.x1 + 2.55, G0 + 0.003, -200], [RAUM.k.x1 + 2.55, G0 + 0.003, 200], [RAUM.k.x1 + 1.62, G0 + 0.003, 200]]); }, false); }
/** Die 96 m am Gleis wiederholen sich. Beide Enden haben dieselbe Uferlinie.
 * Links am Zug ein See mit Weiden, rechts Felder und Obstwiesen. */
function huegel() {
  const r = zufall(77), see = stoff(0x72a3af), reflex = stoff(0xeed7ac, { leucht: 0.8 });
  const felder = [0x8eab59,0xc7b45c,0x87a756,0xd9b661,0xa2b956,0xe2c673].map(f => stoff(f));
  const laub = [0x759940,0xa6b84d,0x597f40,0x89a849].map(f=>stoff(f));
  const ufer = z => -14.7 - 1.7*Math.sin(z*Math.PI/24) - Math.cos(z*Math.PI/8);
  return bauenMitLaub((b) => {
    const streifen = (x0,x1,z,l,y,f) => hoch(b,f,[[x0,y,z],[x1,y,z],[x1,y,z+l],[x0,y,z+l]]);
    const baum = (x,z,h) => b.bei(x,G0,z,()=>{
      b.mit(STAMM).zylinder(0.055*h,0.03*h,h*0.64,6);
      b.bei(0,h*0.32,0,()=>baumkarte(b,h*0.86,h*0.47,laub[Math.floor(r()*4)],true));
    });
    for (let z=0; z<LANG; z+=4) {
      const a = ufer(z), c = ufer(z+4), y = G0+0.018;
      hoch(b,see,[[-36,y,z],[a,y,z],[c,y,z+4],[-36,y,z+4]]);
      hoch(b,WEG,[[a,y,z],[a+0.65,y+0.15,z],[c+0.65,y+0.15,z+4],[c,y,z+4]]);
      hoch(b,WIESE2,[[a+0.65,y+0.15,z],[-9.45,G0,z],[-9.45,G0,z+4],[c+0.65,y+0.15,z+4]]);
      for (let j=0;j<6;j++) {
        const x = -19-r()*14;
        streifen(x,x+0.16+r()*0.7,z+j*0.64,0.29+r()*1.3,y+0.014,reflex);
      }
      if (z%16===0) baum(a+2.4,z+1.2,2.6+r()*1.7);
      for(let j=0;j<3;j++) b.bei(a+1.65+r(),y+0.08,z+1+j*0.81,()=>busch(b,0.25+r()*0.5,j+2));
      const f = Math.floor(z/16);
      streifen(10.2,28,z,4,y,felder[f]);
      for(let j=0;j<4;j++) streifen(10.4,27,z+j+0.12,0.21,y+0.009,felder[(f+2)%6]);
      if (z%16<8) baum(11.1,z+1.1,2.3+r()*1.6);
      else b.bei(11,G0,z+0.8,()=>heu(b));
      if (z%16===0) for(let j=0;j<4;j++) b.bei(13+2*j,G0,z+0.8,()=>busch(b,0.75+r()*0.53,j+7));
    }
    // Uferdörfer und bewaldete Hänge. Die Bäume folgen dem Hang statt darin zu versinken.
    for (const s of [-1,1]) {
      const x = s<0 ? -36 : 23, h = z => 4.8 + 1.96*Math.cos(z*Math.PI/24) + 0.91*Math.sin(z*Math.PI/12);
      for (let z=0;z<LANG;z+=4) {
        const p = (v,d) => [x+s*d, G0+d/24*h(v), v];
        hoch(b,z%12 ? HUEGEL : HUEGEL2,[p(z,0),p(z+4,0),p(z+4,24),p(z,24)]);
        for (let j=0;j<4;j++) {
          const d = 7+r()*16;
          b.bei(...p(z+j,d),()=>tanne(b,2.1+r()*4.1,j%2 ? TANNE : BUSCH));
        }
        if (z%32===8 || z%32===12) b.bei(...p(z+2,2),()=>{
          b.drehY(s<0 ? Math.PI : 0); b.mass(1.65); huette(b);
        });
      }
    }
  }, false);
}

/** Drei langsam wandernde Gebirgsketten. Durchgehende Grate statt einzelner Kegel.
 * Die Schattentöne werden mit der Entfernung wärmer und heller. */
function berge() {
  const r = zufall(5), farbe = f => stoff(f, { leucht: 1 });
  const felsen = [[0x686985,0x87809a,0xa7898f], [0x96829a,0xc2918d,0xdba38e], [0xcfa59f,0xe8aea0,0xeeb899]];
  const eis = [0xe8cad0,0xffe6d1,0xfff1d9].map(farbe);
  return bauen((b)=>{
    for (const s of [-1,1]) for (let j=0;j<3;j++) {
      const x = s*[72,118,166][j], hoehe = [14,30,43][j], fels = felsen[j].map(farbe);
      const reihe = [], n = 50;
      for(let i=0; i<n; i++) {
        const z = i*200/n, h = hoehe*(0.77+0.16*Math.sin(i*0.88+j)+0.12*Math.cos(i*0.38)+0.36*r());
        const u = x + s*r()*7, k = (0.53+0.34*r())*hoehe;
        reihe.push([[u,h,z],[u-s*5,Math.min(k,h-0.6),z],[u-s*(10+r()*8),h*0.32,z],[x-s*21,-2,z]]);
      }
      reihe.push(reihe[0].map(([u,y])=>[u,y,200]));
      for (let i=0;i<n;i++) {
        const a=reihe[i], c=reihe[i+1], l=c[0][1]>a[0][1] ? 0 : 2;
        for(let k=0;k<3;k++) {
          const schicht = !k && j && a[0][1]>hoehe*0.78 ? eis : fels;
          b.mit(schicht[l]).weg([a[k],c[k],a[k+1]],[x*2,0,0]);
          b.mit(schicht[1]).weg([a[k+1],c[k],c[k+1]],[x*2,0,0]);
        }
      }
    }
  },false);
}
/** Der Abendhimmel hinter den Bergen: ein Rund um den Wagen, unten hell, nach oben wie der Hintergrund der Szene (PLAN.LICHT.ferne) */
function himmel() { return bauen((b) => { const y = [-8, 30, 60, 95, 140, 200], n = 40, p = (i) => [Math.cos((i / n) * Math.PI * 2) * FERN, Math.sin((i / n) * Math.PI * 2) * FERN]; for (let k = 0; k < n; k++) { const [x0, z0] = p(k), [x1, z1] = p(k + 1); for (let i = 0; i < 5; i++) b.mit(HIMMEL[i]).weg([[x0, y[i], z0], [x1, y[i], z1], [x1, y[i + 1], z1], [x0, y[i + 1], z0]], [x0 * 3, 0, z0 * 3]); } }, false); }

// ---------- Der Perron ----------
/** Ein Abschnitt des Perrons rechts vom Zug. j wählt, was darauf steht: Laterne, Bank, das Stationshaus */
function perronStueck(j) {
  const x = RAUM.k.x1;
  return bauenMitLaub((b) => {
    b.mit(BETON).kasten(x + 0.07, G0, 0, x + 3.9, -0.1, STUECK, 0); b.mit(KANTE).kasten(x + 0.07, -0.16, 0, x + 0.3, -0.097, STUECK, 0); hoch(b, LINIE, [[x + 0.85, -0.097, 0], [x + 1.0, -0.097, 0], [x + 1.0, -0.097, STUECK], [x + 0.85, -0.097, STUECK]]);
    if (j % 2 === 0) b.bei(x + 3.3, -0.1, 0.6, () => { b.mit(MAST).zylinder(0.05, 0.035, 2.1, 6); b.bei(0, 2.1, 0, () => { b.mit(LATERNE).kugel(0.13, 1, 0); b.mit(MAST).dreh([[0.15, 0.06], [0.04, 0.17], [0, 0.18]], 8); }); });
    if (j % 2 === 1) b.bei(x + 3.2, -0.1, 2, () => { b.mit(HOLZ).kasten(-0.2, 0.4, -0.75, 0.2, 0.45, 0.75, 0.01); b.kasten(0.15, 0.45, -0.75, 0.2, 0.85, 0.75, 0.01); for (const z of [-0.6, 0.6]) b.mit(MAST).kasten(-0.18, 0, z - 0.03, 0.18, 0.4, z + 0.03, 0.006); });
    if (j === 2 || j === 3) { b.mit(PUTZ).kasten(x + 3.9, G0, 0, x + 6.2, 2.36, STUECK, 0); b.mit(HOLZ2).kasten(x + 3.86, -0.1, 0, x + 3.9, 0.35, STUECK, 0); for (const z of [0.5, 2.3]) { b.mit(FENSTER).kasten(x + 3.885, 0.75, z, x + 3.9, 1.75, z + 1.2, 0); b.mit(HOLZ2).kasten(x + 3.87, 0.7, z - 0.06, x + 3.9, 0.75, z + 1.26, 0); b.kasten(x + 3.87, 1.75, z - 0.06, x + 3.9, 1.8, z + 1.26, 0); } }
    else { b.mit(ZAUN); for (let z = 0.2; z < STUECK; z += 0.4) b.kasten(x + 3.84, -0.1, z, x + 3.88, 0.95, z + 0.12, 0.004); b.kasten(x + 3.83, 0.3, 0, x + 3.89, 0.37, STUECK, 0); b.kasten(x + 3.83, 0.7, 0, x + 3.89, 0.77, STUECK, 0); for (let k = 0; k < 2; k++) b.bei(x + 4.6 + k * 0.9, G0, 1 + k * 1.8, () => busch(b, 0.7, j + k)); }
    if (j % 2 === 1) for (const z of [0.95, 3.05]) b.mit(MAST).kasten(x + 2.48, -0.1, z - 0.03, x + 2.54, 1.72, z + 0.03, 0.006);      // die Pfosten des Stationsschilds
  }, false);
}
/** Das Stationsschild: weiss auf Blau, wie es an jedem Perron hängt. zeichne(name) schreibt den Namen des Halts darauf */
function schildBild() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d'), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  const zeichne = (name) => { g.fillStyle = '#1f3a5c'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#fff3cf'; g.lineWidth = 6; g.strokeRect(7, 7, 498, 98); g.fillStyle = '#fff8e8'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 60; do { g.font = `700 ${px}px Georgia, serif`; px -= 4; } while (g.measureText(name).width > 460 && px > 20); g.fillText(name, 256, 60); t.needsUpdate = true; };
  return { t, zeichne };
}

// ---------- Die Anzeigen ----------
/** Der Fahrplan (im Kasten der Uhr), die Ansage von Kurve und Tunnel (oben in der Mitte) und der Suppenteller, an dem man sieht, wie es schwappt */
function anzeigen() {
  let plan = document.getElementById('zug-plan'), ansage = document.getElementById('zug-ansage'), teller = document.getElementById('zug-teller');
  if (!plan) { plan = document.createElement('div'); plan.id = 'zug-plan'; plan.style.cssText = 'grid-column:1/-1;justify-self:stretch;text-align:center;font-size:13px;margin-top:4px;padding-top:4px;border-top:1px solid #e3ac3566;white-space:nowrap'; plan.hidden = true; document.getElementById('uhr')?.append(plan); }
  if (!ansage) { ansage = document.createElement('div'); ansage.id = 'zug-ansage'; ansage.hidden = true; ansage.style.cssText = 'position:absolute;left:50%;top:calc(104px + var(--oben, 0px));transform:translateX(-50%);pointer-events:none;text-align:center;font-size:21px;font-weight:700;padding:7px 18px;border-radius:14px;border:2px solid #e3ac35;color:#fff3cf;background:#12301fe0;white-space:nowrap;text-shadow:0 1px 3px #000;z-index:5'; document.body.append(ansage); }
  if (!teller) {
    teller = document.createElement('div'); teller.id = 'zug-teller'; teller.hidden = true; teller.style.cssText = 'position:absolute;left:50%;bottom:calc(92px + var(--unten, 0px));transform:translateX(-50%);pointer-events:none;text-align:center;font-size:13px;text-shadow:0 1px 3px #000';
    teller.innerHTML = '<svg width="132" height="70" viewBox="-66 -32 132 70"><defs><clipPath id="zug-schale"><path d="M-52 -14 Q-46 24 0 24 Q46 24 52 -14 Z"/></clipPath></defs><path d="M-60 -16 Q-52 30 0 30 Q52 30 60 -16 L52 -14 Q46 24 0 24 Q-46 24 -52 -14 Z" fill="#fbf6ee" stroke="#0007" stroke-width="1.5"/><path d="M-52 -14 Q-46 24 0 24 Q46 24 52 -14 Z" fill="#12301fd0"/><polygon id="zug-suppe" clip-path="url(#zug-schale)" fill="#cf3d1c"/><line id="zug-rand" x1="-58" x2="58" y1="-15" y2="-15" stroke="#e3ac35" stroke-width="2" stroke-dasharray="4 4"/></svg><div id="zug-teller-text"></div>';
    document.body.append(teller);
  }
  const H = { plan, ansage, teller, suppe: teller.querySelector('#zug-suppe'), text: teller.querySelector('#zug-teller-text'), zuletzt: 0, an: false, kamera: null, lief: 0, planText: '', ansageText: '' };
  // Verlässt man den Zug (Menü, anderer Ort), läuft die Bühne nicht mehr: Dann verschwinden die Anzeigen von selbst, und nichts rüttelt weiter
  clearInterval(anzeigen.waechter); anzeigen.waechter = setInterval(() => { if (H.an && performance.now() - H.zuletzt > 600) { H.an = false; H.plan.hidden = H.ansage.hidden = H.teller.hidden = true; WELT.bebt = 0; WELT.schub = 0; } if (H.kamera && performance.now() - H.lief > 600 && H.kamera.far !== NAH) { H.kamera.far = NAH; H.kamera.updateProjectionMatrix(); } }, 500);
  return H;
}

/** Wo der Zug ist: pos = Strecke seit dem Abfahrtsort (Meter), v = Tempo (m/s), weit = von Halt zu Halt */
function fahrt(f, t, F) {
  const T = F.strecke, weit = TEMPO * (T - AN / 2 - BREMST / 2); if (f.steht) return { pos: f.halt * weit, v: 0, weit };
  const u = klemm(t - f.ab[f.halt - 1], 0, T), von = (f.halt - 1) * weit;
  if (u < AN) return { pos: von + (TEMPO * u * u) / (2 * AN), v: (TEMPO * u) / AN, weit };
  if (u > T - BREMST) { const r = T - u; return { pos: von + weit - (TEMPO * r * r) / (2 * BREMST), v: (TEMPO * r) / BREMST, weit }; }
  return { pos: von + TEMPO * (u - AN / 2), v: TEMPO, weit };
}
const mod = (x, n) => ((x % n) + n) % n;

export const ZUG = {
  einrichten(w, k, s) {
    const x0 = RAUM.k.x0, x1 = RAUM.k.x1, land = new Group(), nah = new Group(), fern = new Group(), tunnel = new Group(), perron = new Group(), L = PLAN.LICHT;
    // Die Landschaft hängt immer in dem Raum, in dem man gerade ist (schritt hängt sie um)
    const stuecke = Array.from({ length: LANG / STUECK }, (_, i) => { const g = abschnitt(i); nah.add(g); return { g, c: i * STUECK }; }); nah.add(bodenNah());
    const wiese = wieseFern(), hang = huegel(), grat = berge();
    const hg = [0, 1].map(() => { const g = hang.clone(); fern.add(g); return g; }), bg = [0, 1, 2, 3].map(() => { const g = grat.clone(); fern.add(g); return g; }); fern.add(wiese, himmel());
    { const so = new Mesh(new CircleGeometry(9, 28), new MeshBasicMaterial({ color: 0xfff6d8 })), hof = new Mesh(new CircleGeometry(26, 28), new MeshBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: 0.4, depthWrite: false })); for (const m of [hof, so]) { m.rotation.y = P2; m.position.set(-300, 58, -70); fern.add(m); } so.position.x += 1; }
    // Der Tunnel: schwarze Wände dicht vor den Fenstern, daran ziehen Lampen vorbei
    const z0 = Math.min(RAUM.k.z0, RAUM.s.z0) - ZURUECK, schwarz = new MeshBasicMaterial({ color: 0x0b0908 }), gelb = new MeshBasicMaterial({ color: 0xffc66a }), lichter = [];
    for (const sx of [-1, 1]) { const m = new Mesh(new BoxGeometry(0.3, 3.2, VORNE - z0), schwarz); m.position.set(sx * (x1 + 0.95), 0.9, (VORNE + z0) / 2); tunnel.add(m); const bo = new Mesh(new BoxGeometry(1.0, 0.1, VORNE - z0), schwarz); bo.position.set(sx * (x1 + 0.45), G0, (VORNE + z0) / 2); tunnel.add(bo); for (let i = 0; i < 3; i++) { const l = new Mesh(new BoxGeometry(0.05, 0.12, 0.5), gelb); l.position.set(sx * (x1 + 0.78), 1.55, 0); tunnel.add(l); lichter.push({ m: l, c: i * 4.4 + (sx > 0 ? 2.2 : 0) }); } }
    tunnel.visible = false;
    // Der Perron mit dem Stationsschild
    const schild = schildBild(), teile = Array.from({ length: 6 }, (_, j) => { const g = perronStueck(j); if (j % 2 === 1) { const m = new Mesh(new PlaneGeometry(1.9, 0.42), new MeshBasicMaterial({ map: schild.t })); m.position.set(x1 + 2.5, 1.5, 2); m.rotation.y = -P2; g.add(m); const h = m.clone(); h.rotation.y = P2; h.position.x += 0.01; g.add(h); } perron.add(g); return { g, c: -10 + j * STUECK }; });
    // Blenden: Von oben sähe man vorne neben dem Wagen unter die Kappe. Die Ich-Sicht braucht sie nicht
    const blenden = [-1, 1].map((sx) => { const m = new Mesh(new PlaneGeometry(7.2, 3.4), new MeshBasicMaterial({ color: L.grund })); m.position.set(sx * (x1 + 3.6), 0.85, VORNE + 0.02); land.add(m); return m; });
    // Im Tunnel scheinen die Lampen auch auf die Kappe um den Wagen: Von oben liegt dann ein Tuch in der Farbe des Hintergrunds darüber
    const tuch = [0, 1, 2].map(() => { const m = new Mesh(new PlaneGeometry(1, 1), blenden[0].material); m.rotation.x = -P2; m.visible = false; land.add(m); return m; });
    land.add(nah, fern, tunnel, perron); k.add(draussen(land));
    // Was auf den Theken steht und sich ändert: Kanne, Torte, Tassen (zweite Fahrt)
    const dinge = { tassen: {} }; { const q = STATIONEN.kanne; if (q) { const p = D.waermeplatte(), g = D.kanne(); p.position.set(q.x, THEKE + 0.001, q.z); g.position.set(q.x, THEKE + D.PLATTE, q.z); g.rotation.y = -0.6; k.add(p, g); dinge.platte = p; dinge.kanne = g; } }
    { const q = STATIONEN.kuchen; if (q) { const st = D.tortenstaender(), gl = D.glasglocke(), halter = new Group(); st.position.set(q.x, THEKE + 0.001, q.z); halter.position.set(q.x, THEKE + D.STAENDER, q.z); gl.position.set(q.x, THEKE + D.STAENDER - 0.003, q.z); k.add(st, halter, gl); Object.assign(dinge, { staender: st, torte: halter, glocke: gl, rest: -1, hebt: 0 }); } }
    for (const id in STATIONEN) { const q = STATIONEN[id]; if (q.art !== 'tasse') continue; const g = D.tasse(0); g.position.set(q.x, TISCH + 0.004, q.z); g.rotation.y = q.x > 0 ? 2.4 : 0.7; g.visible = false; s.add(g); dinge.tassen[id] = { g, sig: '' }; }
    // Im Tunnel leuchten nur die Lampen
    const glut = new MeshBasicMaterial({ color: 0xffd58a }), lampen = []; for (const q of Object.values(STATIONEN)) if (q.art === 'tisch') { const m = new Mesh(new CylinderGeometry(0.0585, 0.0975, 0.117, 14), glut); m.position.set(Math.sign(q.x) * (x1 - 0.13), TISCH + 0.2475, q.z + 0.24); m.visible = false; s.add(m); lampen.push(m); }
    w.zug = { land, nah, fern, tunnel, perron, stuecke, teile, hg, bg, wiese, lichter, blenden, tuch, schild, schildName: '', dinge, lampen, hud: anzeigen(), raum: 'k', t: null, pos: 0, v: 0, stossNr: 0, bisStoss: 1, puls: 0, dunkel: 0, neigung: 0, rutscht: [], farbe: new Color(), tassen: dinge.tassen, suppe: { px: 0, pz: 0, vx: 0, vz: 0, lvx: 0, lvz: 0, raus: 0, uhr: 0, ruf: 0 }, klang: 0 };
  },
  uebernehmen(w, z) {
    const Q = w.zug?.dinge; if (!Q || !z) return;
    if (Q.platte) { const da = steht(z, 'kanne'); Q.platte.visible = da; Q.kanne.visible = da && !!z.gef.kanne?.da; }
    if (Q.staender) {
      const da = steht(z, 'kuchen'), g = z.gef.kuchen, rest = da && g ? Math.round(g.rest) : 0; Q.staender.visible = Q.torte.visible = Q.glocke.visible = da; Q.offen = !!g?.wer;
      if (da && rest !== Q.rest) { Q.rest = rest; for (const o of [...Q.torte.children]) { Q.torte.remove(o); o.traverse((m) => m.geometry?.dispose()); } Q.torte.add(D.torte(rest)); }
    }
    for (const id in Q.tassen) { const o = Q.tassen[id], c = z.gef[id], gast = z.gaeste[z.tische[STATIONEN[id].tisch]?.gast], da = steht(z, id) && !!c && (c.voll > 0.03 || !!c.wer || (!!gast?.durst && ['wartet', 'schaut', 'isst'].includes(gast.zustand))), sig = da ? `${Math.round(c.voll * 100)}` : ''; if (sig !== o.sig) { o.sig = sig; o.g.visible = da; if (da && w.mini?.z !== id) o.g.userData.setze(c.voll); } }
  },
  /** Über den Gästen steht, wohin sie fahren: Wer am nächsten Halt aussteigt, leuchtet */
  schilder(w, l, stand, kopfOrt) {
    const z = stand.z, f = z?.fahrt; if (!f || z.phase !== 'abend' || w.raum !== 's') return;
    for (const [id, fig] of w.gaeste) { const g = z.gaeste[id]; if (!g || g.ziel === undefined || !fig.visible || !['bestellen', 'wartet', 'schaut', 'isst'].includes(g.zustand)) continue; const p = kopfOrt(fig, 1.7), bald = g.ziel <= f.halt + (f.steht ? 1 : 0); if (p) l.push({ id: 'z' + id, p: { x: p.x, y: p.y - 40 }, klasse: 'namen', text: `${bald ? 'nächster Halt' : 'bis'} ${g.nach}`, f: bald ? '#c8372d' : '#2f6f80' }); }
  },
  schritt(w, dt, z, t, stand, ich) {
    const Q = w.zug, f = z?.fahrt, F = datenVon(z.ort).FAHRT, d = w.draht; if (!Q || !F) return; const H = Q.hud, selbst = stand?.selbst, abend = z.phase === 'abend' && !w.titel;
    // Die eigene Uhr läuft weich mit der Spielzeit mit (die kommt übers Netz in Schritten)
    if (Q.t === null || Math.abs(z.t - Q.t) > 1) Q.t = z.t; else Q.t += dt + (z.t - Q.t - dt) * Math.min(1, dt * 3);
    const wo = f ? fahrt(f, Q.t, F) : { pos: 0, v: 0, weit: 400 }; Q.v = wo.v; Q.pos = wo.pos; const schnell = wo.v / TEMPO, kurve = f ? inKurve(z) : 0, dunkel = !!f && imTunnel(z);
    if (Q.raum !== w.raum || Q.land.parent !== w.raeume[w.raum]) { Q.raum = w.raum; w.raeume[w.raum].add(Q.land); }
    // Draussen: Jeder Abschnitt zieht vorbei und kommt nach LANG Metern wieder. Von oben zeigt sich nur, was unter der Kappe liegt
    { const weit = w.ichSicht && !w.titel ? WEIT : NAH; H.kamera = w.kamera; H.lief = performance.now(); if (w.kamera.far !== weit) { w.kamera.far = weit; w.kamera.updateProjectionMatrix(); } }      // Berge, Himmel und Sonne stehen weiter weg, als die Kamera sonst sieht
    const R = RAUM[w.raum], ichSicht = w.ichSicht && !w.titel, versatz = w.raum === 'k' ? -VERSATZ : 0, hinten = R.z0 - ZURUECK, anfang = hinten - (ichSicht ? 30 : 0);
    Q.nah.visible = !dunkel; Q.fern.visible = ichSicht && !dunkel; Q.tunnel.visible = dunkel; for (const m of Q.blenden) m.visible = !ichSicht; if (w.blende) w.blende.visible = !ichSicht;
    if (!dunkel) for (const o of Q.stuecke) { const zz = anfang + mod(o.c + wo.pos + versatz, LANG); o.g.position.z = zz; o.g.visible = ichSicht ? zz < R.z1 + 40 : zz >= hinten && zz + STUECK <= VORNE; }
    if (ichSicht && !dunkel) { Q.hg.forEach((g, i) => { g.position.z = -LANG + mod(wo.pos + versatz, LANG) + (i - 1) * LANG + LANG / 2; }); Q.bg.forEach((g, i) => { g.position.z = mod((wo.pos + versatz) * 0.07, 200) + (i - 2) * 200; }); }
    // Die Abendsonne scheint von links herein. Ziehen Bäume und Masten vorbei, flackert sie über Tische und Gesichter; im Tunnel ist sie weg
    { const p = wo.pos / 5.3, i = Math.floor(p), h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, frei = dunkel ? 0 : h > 0.42 && Math.abs(p - i - 0.5) < 0.1 + h * 0.16 ? 0.28 : 1; w.sonnenschein += (frei - w.sonnenschein) * Math.min(1, dt * (dunkel ? 9 : 16)); w.sonneAn(); }
    if (dunkel) for (const o of Q.lichter) o.m.position.z = hinten + mod(o.c + wo.pos, VORNE - hinten - 0.6) + 0.3;
    // Der Perron des Halts, der am nächsten liegt
    { const i = klemm(Math.round(wo.pos / wo.weit), 0, (f?.halte.length || 1) - 1), rel = wo.pos - i * wo.weit, name = f?.halte[i] || ''; Q.perron.visible = !dunkel && Math.abs(rel) < 60;
      if (Q.perron.visible) { if (name !== Q.schildName) { Q.schildName = name; Q.schild.zeichne(name); } for (const o of Q.teile) { const zz = o.c + rel + versatz; o.g.position.z = zz; o.g.visible = ichSicht || (zz >= hinten && zz + STUECK <= VORNE); } } }
    // Die Kurve: Draussen neigt sich die Welt, und es zieht einen nach aussen
    const K = f?.kurve, kraft = K ? weich((z.t - K.ab) / 0.5) * weich((K.bis - z.t) / 0.4) : 0; Q.neigung += (kurve * kraft * 0.075 - Q.neigung) * Math.min(1, dt * 5); Q.land.rotation.z = ichSicht ? Q.neigung : 0; Q.land.position.y = ichSicht ? -Math.abs(Q.neigung) * 0.6 : 0;      // von oben bliebe die geneigte Landschaft nicht unter der Kappe
    if (abend && kurve && ich && !ich.fremd && !w.mini && selbst && !selbst.mini) ich.vx += kurve * kraft * F.kurve.schub * dt;
    // Schienenstösse: Im Takt rüttelt es (die Minispiele zählen mit: stossNr), und auf dem Brett hüpft alles ein wenig
    Q.puls = Math.max(0, Q.puls - dt * 6); if (abend && wo.v > 0.6) { Q.bisStoss -= dt * Math.max(0.25, schnell); if (Q.bisStoss <= 0) { Q.bisStoss = F.torte.takt * Z(0.9, 1.1); Q.stossNr++; Q.puls = 1; d?.ton.klang('klopf', 0.07 + 0.05 * schnell); Q.klang = 0.11; if (w.mini) w.wackel = Math.max(w.wackel, 0.12); } } else Q.bisStoss = 0.6;
    if (Q.klang > 0 && (Q.klang -= dt) <= 0) d?.ton.klang('klopf', 0.05 + 0.04 * schnell);
    if (abend) { WELT.bebt = 0.07 * schnell + 0.3 * Q.puls + 0.12 * Math.abs(kurve) * kraft; WELT.schub = kurve * kraft * F.kurve.mini; H.an = true; H.zuletzt = performance.now(); } else if (H.an) { WELT.bebt = 0; WELT.schub = 0; }
    // Der Tunnel: Das Licht geht aus, nur die Lampen glimmen
    const zielD = dunkel ? 1 : 0; if (Q.dunkel !== zielD || zielD) {
      Q.dunkel += (zielD - Q.dunkel) * Math.min(1, dt * 7); if (Math.abs(Q.dunkel - zielD) < 0.01) Q.dunkel = zielD; const k = Q.dunkel, g = PLAN.LICHT.grund; w.licht(); LICHT.duester.value = k;
      // Der Raum selbst wird dunkel wie beim Stromausfall (raum.js): hell bleibt es nur um die Lampen. Kappe, Blenden und Hintergrund müssen gleich dunkel werden
      Q.farbe.setRGB((((g >> 16) & 255) / 255) * (1 - 0.885 * k), (((g >> 8) & 255) / 255) * (1 - 0.89 * k), ((g & 255) / 255) * (1 - 0.845 * k), SRGBColorSpace); if (ichSicht) w.szene.background.multiplyScalar(1 - k); else w.szene.background.copy(Q.farbe); for (const m of Q.blenden) m.material.color.copy(Q.farbe); w.blende?.material.color.copy(Q.farbe);
      { const zu = !ichSicht && k > 0.02, R = RAUM[w.raum], vorn = R.z1 + (w.raum === 'k' ? 0.9 : 2.4), lage = [[(R.x0 + R.x1) / 2, R.z0 - 3.5, R.x1 - R.x0 + 14, 7], [R.x0 - 3.5, (R.z0 + vorn) / 2, 7, vorn - R.z0], [R.x1 + 3.5, (R.z0 + vorn) / 2, 7, vorn - R.z0]]; Q.tuch.forEach((m, i) => { m.visible = zu; m.position.set(lage[i][0], KAPPE + 0.012, lage[i][1]); m.scale.set(lage[i][2], lage[i][3], 1); }); }
      const l = [], fl = (i) => 0.9 + 0.1 * Math.sin(t * 11 + i * 2.3) * Math.sin(t * 6.1 + i), W = PLAN.WAGEN; if (w.mini) l.push([w.mini.g.position.x, w.mini.g.position.y + 0.4, w.mini.g.position.z, 0.5]);
      if (w.raum === 's') { for (const m of Q.lampen) l.push([m.position.x, m.position.y + 0.05, m.position.z, 0.4 * fl(l.length)]); for (const z of W.lampen.s) l.push([0, 2.25, z, 0.22]); } else { for (const z of W.lampen.k) l.push([0, 2.25, z, 0.3]); for (const id of PLAN.TOEPFE) l.push([STATIONEN[id].x - 0.2, 0.95, STATIONEN[id].z, 0.2 * fl(l.length)]); l.push([0, 1.3, RAUM.k.z0 + 0.4, 0.28]); }
      for (const r of ['k', 's']) { const u = w.stoff[r].uniforms; u.dunkel.value = k; if (r === w.raum) for (let n = 0; n < 10; n++) u.lampen.value[n].set(...(l[n] || [0, -9, 0, 0])); }
    }
    for (const m of Q.lampen) m.visible = Q.dunkel > 0.3;
    // Die Glasglocke hebt sich, solange jemand schneidet
    { const G = Q.dinge; if (G.glocke) { G.hebt += ((G.offen ? 1 : 0) - G.hebt) * Math.min(1, dt * 8); G.glocke.position.y = THEKE + (1 - G.hebt) * (D.STAENDER - 0.003) + 0.002 * G.hebt + Math.sin(G.hebt * Math.PI) * 0.16; G.glocke.position.z = STATIONEN.kuchen.z + G.hebt * 0.44; } }      // sie steht dann daneben auf der Theke
    // Was in der Kurve über den Boden rutscht
    if (Q.rutscht.length) { for (const r of Q.rutscht) { const o = w.boeden.get(r.id), k = weich((w.zeit - r.t0) / r.dauer); if (o) { o.g.position.x = r.x0 + (o.x - r.x0) * k; o.g.position.z = r.z0 + (o.z - r.z0) * k; o.g.rotation.y = o.w + (1 - k) * 2.5 * r.seite; } } Q.rutscht = Q.rutscht.filter((r) => w.zeit - r.t0 < r.dauer); }
    if (!f || !abend) { H.plan.hidden = H.ansage.hidden = H.teller.hidden = true; return; }
    // Der Fahrplan im Kasten der Uhr: wohin es geht, wann man dort ist und wer aussteigt
    { const N = f.halte.length - 1, naechster = f.steht ? f.halt + 1 : f.halt, raus = Object.values(z.gaeste).filter((g) => g.ziel === naechster && ['bestellen', 'wartet', 'schaut', 'isst'].includes(g.zustand)).map((g) => STATIONEN[g.tisch]?.nr).filter(Boolean).sort((a, b) => a - b);
      const text = (f.steht ? (f.halt < N ? `<b>${f.halte[f.halt]}</b> · Abfahrt in ${zeit(f.ab[f.halt] - z.t + 0.9)}` : `<b>Endstation ${f.halte[N]}</b>`) : `Nächster Halt: <b>${f.halte[f.halt]}</b> in ${zeit(f.an[f.halt] - z.t + 0.9)}`) + (naechster <= N && raus.length ? `<br><span style="color:#ffb199">${raus.length > 1 ? 'Tische' : 'Tisch'} ${raus.join(', ')} ${raus.length > 1 ? 'steigen' : 'steigt'} in ${f.halte[naechster]} aus</span>` : '');
      if (text !== H.planText) { H.planText = text; H.plan.innerHTML = text; } H.plan.hidden = false; }
    // Die Ansage: Kurve und Tunnel kündigen sich an
    { const T = f.tunnel, l = []; let rot = false;
      if (K) { const sx = ichSicht ? -Math.cos(ich?.w ?? Math.PI) * K.seite : K.seite, sz = ichSicht ? Math.sin(ich?.w ?? Math.PI) * K.seite : 0, hin = Math.abs(sx) >= Math.abs(sz) ? (sx < 0 ? 'nach links' : 'nach rechts') : sz > 0 ? 'nach vorn' : 'nach hinten', pfeil = Math.abs(sx) >= Math.abs(sz) ? (sx < 0 ? '◀◀ ' : '') : '', pfeil2 = Math.abs(sx) >= Math.abs(sz) && sx > 0 ? ' ▶▶' : ''; if (z.t < K.ab) l.push(`${pfeil}Kurve in ${Math.ceil(K.ab - z.t)} · gleich zieht es alles ${hin}${pfeil2}`); else { rot = true; l.push(`${pfeil}Kurve! Es zieht alles ${hin}${pfeil2}`); } }
      if (T) l.push(z.t < T.ab ? `Tunnel in ${Math.ceil(T.ab - z.t)} · gleich wird es dunkel` : `Tunnel · noch ${Math.ceil(T.bis - z.t)} s`);
      const text = l.join('  ·  '); if (text !== H.ansageText) { H.ansageText = text; H.ansage.textContent = text; } H.ansage.hidden = !text || !!w.mini; H.ansage.style.background = rot ? '#7a1f14e8' : '#12301fe0'; }
    // Die Suppe im Teller: Sie will bleiben, wo sie ist. Wer losrennt, bremst oder in der Kurve geht, dem schwappt sie über den Rand
    const h = selbst?.hand, S = Q.suppe, traegt = istSuppe(h) && h.pegel !== undefined && !w.mini && !!ich && !ich.fremd; S.ruf -= dt;
    if (!traegt) { S.px = S.pz = S.vx = S.vz = S.raus = 0; S.lvx = ich?.vx || 0; S.lvz = ich?.vz || 0; H.teller.hidden = true; return; }
    const C = F.suppe, ax = klemm((ich.vx - S.lvx) / Math.max(dt, 0.004), -70, 70), az = klemm((ich.vz - S.lvz) / Math.max(dt, 0.004), -70, 70); S.lvx = ich.vx; S.lvz = ich.vz; if (Q.puls === 1) { S.vx += Z(-0.6, 0.6); S.vz += Z(-0.6, 0.6); }
    for (let n = Math.max(1, Math.ceil(dt / 0.008)), e = dt / n, i = 0; i < n; i++) { S.vx += (-C.feder * S.px - C.daempf * S.vx - C.schub * C.feder * ax + C.kurve * C.feder * kurve * kraft) * e; S.vz += (-C.feder * S.pz - C.daempf * S.vz - C.schub * C.feder * az) * e; S.px += S.vx * e; S.pz += S.vz * e; }
    const aus = Math.hypot(S.px, S.pz), grenze = C.rand + C.frei * (1 - h.pegel); if (aus > grenze) { S.raus += C.fluss * (aus - grenze) * dt; const k = Math.exp(-dt * 5); S.vx *= k; S.vz *= k; }
    S.uhr += dt; if (S.raus >= 0.012 && S.uhr > 0.25) { const n = Math.min(S.raus, C.hoechst); S.raus = 0; S.uhr = 0; d?.sende({ t: 'fahrt', a: 'schwapp', n: R3(n) }); if (S.ruf <= 0) { S.ruf = 1.6; d?.ui.ruf(n > 0.08 ? 'Die halbe Suppe!' : 'Es schwappt!', 'schlecht'); } w.wackel = Math.max(w.wackel, 0.2); }
    // Die Anzeige: der Teller von der Seite. Die gestrichelte Linie ist der Rand
    { const sx = ichSicht ? -Math.cos(ich.w) * S.px + Math.sin(ich.w) * S.pz : S.px, kipp = klemm(sx / grenze, -1.3, 1.3) * (10 + 8 * h.pegel), mitte = 20 - 34 * h.pegel, knapp = aus > grenze * 0.75; H.suppe.setAttribute('points', `-60,${R3(mitte + kipp)} 60,${R3(mitte - kipp)} 60,40 -60,40`); H.suppe.setAttribute('fill', aus > grenze ? '#ff8a5a' : '#cf3d1c');
      const text = `Suppe ${Math.round(h.pegel * 100)} %${aus > grenze ? ' · sie schwappt über!' : knapp ? ' · sachte!' : ''}`; if (H.text.textContent !== text) H.text.textContent = text; H.text.style.color = knapp ? '#ffb199' : '#fff3cf'; H.teller.hidden = false; }
  },
  ereignis(w, m, stand) {
    const Q = w.zug, d = w.draht; if (!Q || !d) return; const { ui, ton, ich } = d, z = stand?.z, selbst = m.wer === ich.id, T = w.teilchen;
    switch (m.e) {
      case 'abfahrt': ton.klang('pieps', 0.5); ton.klang('hupe', 0.35); ui.ansageText('Abfahrt!', `Nächster Halt: ${m.nach}`, 2.6); break;
      case 'halt': ton.klang('zisch', 0.5); ton.klang('ding', 0.6); ui.ansageText(m.ende ? `Endstation ${m.name}` : m.name, m.ende ? 'Alle steigen aus. Die Fahrt ist zu Ende.' : 'Wer hier hinwill, steigt aus. Neue Gäste steigen zu.', 3); break;
      case 'kurve': ton.klang('hui', 0.45); ton.klang('pieps', 0.4); break;
      case 'kurveAus': break;
      case 'tunnel': ton.klang('pieps', 0.4); break;
      case 'tunnelAus': ton.klang('wusch', 0.4); break;
      case 'rollt': ton.klang('plumps', 0.6, 'k'); if (w.raum === 'k') { const q = STATIONEN[m.z]; T.puff(q.x + m.seite * 0.5, 0.75, q.z, 4, FARBE.HELL, 0.5); ui.ruf('Über die Reling!', 'schlecht'); } break;
      case 'rutscht': ton.klang('rutsch', 0.5); for (const [id, x0, z0] of m.l) Q.rutscht.push({ id, x0, z0, t0: w.zeit, dauer: Math.min(m.dauer, 1.6), seite: m.seite }); break;
      case 'kurvensturz': ton.klang('plumps', selbst ? 0.8 : 0.4); if (selbst) ui.ruf('In der Kurve rennt man nicht!', 'schlecht'); break;
      case 'schwapp': { ton.klang('platsch', selbst ? 0.4 : 0.2); const fig = w.figuren.get(m.wer), s = z?.sp[m.wer], p = selbst ? ich : fig?.visible ? fig.position : null; if (p && s?.raum === w.raum) T.spritzer(p.x + Math.sin(selbst ? ich.w : s.w) * 0.35, 1.0, p.z + Math.cos(selbst ? ich.w : s.w) * 0.35, PLAN.BRUEHE[0], 3 + Math.round(m.n * 30), 0.7); break; }
      case 'tortenstueck': ton.klang(m.art === 'gut' ? 'gut' : 'legt', 0.6, 'k'); if (selbst) ui.ruf(m.art === 'duenn' ? 'Hauchdünn!' : m.art === 'dick' ? 'Ein Stück für den Kondukteur!' : 'Ein rechtes Stück!', m.art === 'gut' ? 'gut' : 'schlecht'); break;
      case 'torteNeu': ton.klang('kasse', 0.5, 'k'); if (w.raum === 'k') T.sterne(STATIONEN.kuchen.x, 1.1, STATIONEN.kuchen.z, 5); break;
      case 'kaffeeDa': { const g = w.gaeste.get(m.g); ton.klang(m.art === 'gut' ? 'schluerf' : m.art === 'fleck' ? 'buh' : 'schluck', 0.5, 's'); if (g?.visible && m.art === 'gut') { g.freutBis = w.zeit + 1.6; T.sterne(g.position.x, 1.4, g.position.z, 5); } else if (g?.visible && m.art === 'fleck') g.sauerBis = w.zeit + 1.8; break; }
    }
  },
};
