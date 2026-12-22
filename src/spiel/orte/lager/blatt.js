// Lagerhalle: alles Gedruckte. Tafeln mit Umriss und Namen, Preisschilder, Nummern und Haken stehen auf EINER Leinwand (einmal gemalt, wenn die Halle eingerichtet wird),
// und alle Schilder zusammen sind EIN Netz. Ändert sich etwas (gekauft, aufgeladen), werden nur die Ecken neu gelegt, nie neu gemalt.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, Matrix4, Mesh, MeshLambertMaterial, SRGBColorSpace, Vector3 } from 'three';
import { FAECHER } from '../../../gemeinsam/orte/lager.js';
import { ANZAHLUNG, GERAETE } from '../../../gemeinsam/daten.js';
import { franken } from '../../../gemeinsam/anzahlung.js';
import { UMRISS } from './umrisse.js';

const B = 2048, GRUEN = '#17402f', CREME = '#f8ecd0', v = new Vector3(), EINS = new Matrix4(), WEISS = new Color(1, 1, 1);
/** Felder auf der Leinwand: { Name: [x, y, Breite, Höhe] }. So hoch wie nötig wird die Leinwand von selbst */
export const FELD = {};
let H = 0; { let x = 4, y = 4, hoch = 0; const feld = (name, b, h) => { if (x + b > B) { x = 4; y += hoch + 6; hoch = 0; } FELD[name] = [x, y, b, h]; x += b + 6; hoch = Math.max(hoch, h); };
  for (const f of FAECHER) feld('t' + f.nr, 400, 240); for (const o in ANZAHLUNG) feld('a' + o, 330, 126); feld('unser', 470, 150); for (const f of FAECHER) if (f.geraet) feld('p' + f.nr, 330, 126); for (const f of FAECHER) if (f.geraet) feld('n' + f.nr, 210, 110); for (const n of [1, 2, 3]) feld('g' + n, 128, 128); H = Math.ceil((y + hoch + 4) / 8) * 8; }

function rund(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function passend(x, text, breite, gross, art = '700') { for (let g = gross; g > 12; g -= 2) { x.font = `${art} ${g}px Bitter, Georgia, serif`; if (x.measureText(text).width <= breite) break; } }
/** Ein gelbes Preisschild mit abgeschnittenen Ecken: an den Fächern und an den Postkarten, die noch niemand bezahlt hat */
function preisschild(x, [a, b, w, h], preis, k = 30) {
  x.beginPath(); for (const [i, p, q] of [[0, k, 4], [1, w - k, 4], [1, w - 4, k], [1, w - 4, h - k], [1, w - k, h - 4], [1, k, h - 4], [1, 4, h - k], [1, 4, k]]) x[i ? 'lineTo' : 'moveTo'](a + p, b + q); x.closePath(); x.fillStyle = '#f6bb2c'; x.fill(); x.strokeStyle = '#c98a10'; x.lineWidth = 5; x.stroke();
  x.fillStyle = '#2b2008'; x.textAlign = 'center'; const t = `Fr. ${preis}.–`; passend(x, t, w - 50, 78); x.fillText(t, a + w / 2, b + h / 2 + 5);
}
function malen(x) {
  x.clearRect(0, 0, B, H); x.textBaseline = 'middle'; x.lineJoin = x.lineCap = 'round';
  for (const f of FAECHER) {
    const [a, b, w, h] = FELD['t' + f.nr], reserve = f.name === 'Reserve'; x.save(); x.translate(a, b); x.fillStyle = CREME; x.fillRect(-2, -2, w + 4, h + 4);
    // links oben die Nummer, unten der Name, dazwischen der Umriss. Nur ein Umriss ohne Namen: Das gibt es vielleicht einmal
    x.fillStyle = f.geraet ? GRUEN : f.text ? '#b6432e' : '#6f7f8e'; rund(x, 14, 14, 78, 54, 10); x.fill(); x.fillStyle = CREME; x.textAlign = 'center'; x.font = '700 38px Bitter, Georgia, serif'; x.fillText(f.nr, 53, 43);
    x.save(); x.strokeStyle = f.geraet || f.text ? GRUEN : '#8d9a92'; if (UMRISS[f.nr]) { x.translate(w / 2 + 14, f.text || f.geraet ? 92 : 122); x.scale(3.1, 3.1); x.translate(-32, -25); x.lineWidth = 2.5; x.stroke(new Path2D(UMRISS[f.nr])); } else { x.lineWidth = 7; x.setLineDash([18, 15]); rund(x, w / 2 - 62, 60, 124, 124, 14); x.stroke(); } x.restore();
    if (f.geraet || f.text) { x.fillStyle = GRUEN; passend(x, f.name, w - 34, 44); x.fillText(f.name, w / 2, h - 31); } else if (reserve) { x.fillStyle = '#8d9a92'; x.font = '700 28px Bitter, Georgia, serif'; x.fillText('frei', w / 2, 122); } x.restore();
  }
  for (const o in ANZAHLUNG) preisschild(x, FELD['a' + o], franken(ANZAHLUNG[o]));      // Postkarten: Was noch jemandem gehört, hat ein Preisschild, was euch gehört, den Stempel
  { const [a, b, w, h] = FELD.unser; x.fillStyle = '#fff7e6'; rund(x, a + 2, b + 2, w - 4, h - 4, 20); x.fill(); x.strokeStyle = x.fillStyle = '#c4262c'; x.lineWidth = 7; rund(x, a + 11, b + 11, w - 22, h - 22, 14); x.stroke(); x.lineWidth = 4; rund(x, a + 23, b + 23, w - 46, h - 46, 8); x.stroke(); x.textAlign = 'center'; passend(x, 'GEHÖRT UNS', w - 76, 72); x.fillText('GEHÖRT UNS', a + w / 2, b + h / 2 + 5); }
  for (const f of FAECHER) if (f.geraet) {
    preisschild(x, FELD['p' + f.nr], GERAETE[f.geraet].preis);
    { const [a, b, w, h] = FELD['n' + f.nr]; x.fillStyle = CREME; rund(x, a + 2, b + 2, w - 4, h - 4, 16); x.fill(); x.fillStyle = GRUEN; x.textAlign = 'center'; x.font = '700 62px Bitter, Georgia, serif'; x.fillText(f.nr, a + 58, b + h / 2 + 4); x.fillStyle = '#2f8f4e'; x.beginPath(); x.arc(a + 152, b + h / 2, 42, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.moveTo(a + 133, b + 56); x.lineTo(a + 147, b + 71); x.lineTo(a + 173, b + 40); x.stroke(); }
  }
  for (const n of [1, 2, 3]) { const [a, b, w] = FELD['g' + n]; x.fillStyle = '#c98a10'; x.beginPath(); x.arc(a + w / 2, b + w / 2, 62, 0, 7); x.fill(); x.fillStyle = '#f7c53c'; x.beginPath(); x.arc(a + w / 2, b + w / 2, 53, 0, 7); x.fill(); x.fillStyle = '#2b2008'; x.textAlign = 'center'; x.font = '700 84px Bitter, Georgia, serif'; x.fillText(String(n), a + w / 2, b + w / 2 + 5); }
}
let bild = null;
/** Das Bild mit allem Gedruckten, einmal für immer. halb: für Telefone in halber Grösse */
export function blattBild(halb = false) {
  if (bild) return bild; const c = document.createElement('canvas'), k = halb ? 0.5 : 1; c.width = B * k; c.height = H * k; const x = c.getContext('2d'); x.scale(k, k); malen(x);
  bild = new CanvasTexture(c); bild.colorSpace = SRGBColorSpace; bild.anisotropy = 8; if (!document.fonts?.check('700 40px Bitter')) document.fonts?.load('700 40px Bitter').then(() => { malen(x); bild.needsUpdate = true; }, () => {}); return bild;      // Kommt die Schrift erst nachher, wird noch einmal gemalt
}
export const druck = (map) => new MeshLambertMaterial({ map, alphaTest: 0.5, vertexColors: true });

/** Viele Schilder in einem Netz. setze legt eines hin (oder nimmt es mit feld = null weg), fertig schickt die Änderungen an die Grafikkarte */
export class Blatt extends Mesh {
  constructor(stoff, platz) {
    const g = new BufferGeometry(), ind = []; for (let i = 0; i < platz; i++) ind.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) g.setAttribute(n, new BufferAttribute(new Float32Array(platz * 4 * k), k)); g.setIndex(ind); super(g, stoff); this.frustumCulled = false; this.nr = new Map(); this.neu = false; this.masse = [B, H];
  }
  /** wo: Lage der Mitte, Vorderseite nach +z. feld: [x, y, b, h] auf dem Bild (masse: so gross ist es), farbe: dunkler oder heller */
  setze(name, wo, b, h, feld, farbe = WEISS) {
    let i = this.nr.get(name); if (i === undefined) this.nr.set(name, (i = this.nr.size)); const { position: P, normal: N, uv: U, color: C } = this.geometry.attributes, [B, H] = this.masse; this.neu = true;
    for (const [j, x, y] of [[0, -0.5, -0.5], [1, 0.5, -0.5], [2, 0.5, 0.5], [3, -0.5, 0.5]]) { const n = i * 4 + j; if (!feld) { P.setXYZ(n, 0, -9, 0); continue; } v.set(x * b, y * h, 0).applyMatrix4(wo || EINS); P.setXYZ(n, v.x, v.y, v.z); v.set(0, 0, 1).transformDirection(wo || EINS); N.setXYZ(n, v.x, v.y, v.z); U.setXY(n, (feld[0] + (x + 0.5) * feld[2]) / B, 1 - (feld[1] + (0.5 - y) * feld[3]) / H); C.setXYZ(n, farbe.r, farbe.g, farbe.b); }
  }
  fertig() { if (!this.neu) return; this.neu = false; for (const a of Object.values(this.geometry.attributes)) a.needsUpdate = true; }
}
