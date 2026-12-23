// Der vierte Akt der Hochzeit im Bild (die Regeln stehen in gemeinsam/rechnung.js): der Rechnungsdrucker auf dem Rolltisch und der Papierstreifen, der mit jedem Posten länger wird und
// neben der Polonaise quer über das Parkett läuft; das Schunkeln; und das Bild vom Umfallen, das am Schluss in der Zeitung steht.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshLambertMaterial, SRGBColorSpace } from 'three';
import { stoff } from '../../../gemeinsam/bau.js';
import { PLAN } from '../../../gemeinsam/grundriss.js';
import { franken } from '../../../gemeinsam/anzahlung.js';
import { bauen } from '../../stoffe.js';

// Die Leinwand: oben der Kopf, darunter Posten um Posten. Auf dem Streifen liegt das Neuste beim Drucker, der Kopf ist am weitesten draussen
const B = 384, H = 3072, BREIT = 0.6, JE_M = B / BREIT, LANG = H / JE_M, KOPF = 300, POSTEN = 220, PLATZ = Math.floor((H - KOPF) / POSTEN), SCHRITT = 0.05;
const E = (art, klasse = '', text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const schrift = (x, text, breite, gross) => { for (let g = gross; g > 14; g -= 2) { x.font = `700 ${g}px Bitter, Georgia, serif`; if (x.measureText(text).width <= breite) break; } };

/** Wo der Streifen liegt: vom Drucker über die Tischkante hinunter und dann neben der Polonaise her, quer durchs Zelt */
function lauf() {
  const { weg, kopf } = PLAN.FEST.polonaise, [px, pz] = PLAN.FEST.platz, l = [[px + 0.36, 0.845, pz + 0.2], [px + 0.5, 0.845, pz + 0.3], [px + 0.62, 0.05, pz + 0.52]];
  for (let i = kopf; i > 0; i--) { const a = weg[i], b = weg[i - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d; if (i === kopf) l.push([a[0] + 0.25 + nx * 0.62, 0.03, a[1] + nz * 0.62]); l.push([b[0] + nx * 0.62, 0.03, b[1] + nz * 0.62]); }
  return l;
}
/** Ein Band entlang des Laufs, BREIT breit, mit Bildkoordinaten: v wächst mit der Entfernung vom Drucker */
function band() {
  const l = lauf(), P = [], N = [], U = [], I = [], mitte = []; let s = 0;
  for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); for (let u = 0; u < d; u += SCHRITT) mitte.push([a[0] + ((b[0] - a[0]) * u) / d, a[1] + ((b[1] - a[1]) * u) / d, a[2] + ((b[2] - a[2]) * u) / d]); }
  // Die Ecken weich: Papier knickt nicht
  for (let n = 0; n < 5; n++) for (let i = 1; i < mitte.length - 1; i++) for (const k of [0, 2]) mitte[i][k] = (mitte[i - 1][k] + mitte[i][k] * 2 + mitte[i + 1][k]) / 4;
  const n = Math.min(mitte.length, Math.ceil(LANG / SCHRITT) + 1); let sx = 0, sz = 1;
  for (let i = 0; i < n; i++) {
    const m = mitte[i], a = mitte[Math.max(0, i - 1)], b = mitte[Math.min(mitte.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[2] - a[2]); if (h > 0.01) { const q = 0.35; sx += (-(b[2] - a[2]) / h - sx) * (i ? q : 1); sz += ((b[0] - a[0]) / h - sz) * (i ? q : 1); }
    const g = Math.hypot(sx, sz) || 1, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], e = Math.hypot(dx, dy, dz) || 1, rx = sx / g, rz = sz / g, y = m[1] + (m[1] < 0.06 ? Math.sin(i * 0.55) * 0.005 : 0);
    const nx = (rz * -dy) / e, ny = (rz * dx - rx * dz) / e, nz = (rx * dy) / e;      // nach oben, und dort, wo es hinunterhängt, nach aussen
    for (const k of [-0.5, 0.5]) { P.push(m[0] + rx * BREIT * k, y, m[2] + rz * BREIT * k); N.push(nx, ny, nz); U.push(k + 0.5, s / LANG); }
    if (i) { const j = i * 2; I.push(j - 2, j - 1, j, j - 1, j + 1, j); } s += SCHRITT;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); return { g, mitte };
}

/** Das Bild vom Umfallen (oder vom Losziehen), so wie man es selbst gesehen hat: für die Zeitung */
const foto = { bild: null };

export class Rechnungsbild {
  constructor(raum) {
    this.c = document.createElement('canvas'); this.c.width = B; this.c.height = H; this.bild = new CanvasTexture(this.c); this.bild.colorSpace = SRGBColorSpace; this.bild.anisotropy = 4;
    const { g, mitte } = band(); this.mitte = mitte; this.streifen = new Mesh(g, new MeshLambertMaterial({ map: this.bild, side: DoubleSide })); this.streifen.frustumCulled = false; this.streifen.receiveShadow = true; this.streifen.visible = false; raum.add(this.streifen);
    // Der Drucker: ein Holzkasten mit Messingschlitz und Kurbel. Daran zieht Rosmarie. Dazu die Rolle, die sich am Ende des Streifens abwickelt
    this.drucker = bauen((b) => { b.mit(stoff(0x6b3a22)).kasten(-0.1, 0, -0.075, 0.1, 0.115, 0.075, 0.012); b.mit(stoff(0xe3ac35)).kasten(-0.085, 0.045, 0.074, 0.085, 0.062, 0.082, 0.003); b.mit(stoff(0xfdf3da)).bei(0, 0.128, 0, () => { b.drehZ(Math.PI / 2); b.dose(0.045, 0.15, 14, 0.004); }); });
    this.kurbel = bauen((b) => { b.mit(stoff(0xe3ac35)).kasten(0, -0.007, -0.007, 0.03, 0.007, 0.007, 0.002); b.kasten(0.022, -0.007, -0.007, 0.034, 0.06, 0.007, 0.002); b.mit(stoff(0x9c2b34)).kasten(0.03, 0.048, -0.01, 0.075, 0.068, 0.01, 0.006); }); this.kurbel.position.set(0.1, 0.07, 0); this.drucker.add(this.kurbel);
    const m = mitte[0]; this.drucker.position.set(m[0], 0.83, m[2]); this.drucker.rotation.y = Math.atan2(mitte[3][0] - m[0], mitte[3][2] - m[2]); this.drucker.visible = false; raum.add(this.drucker);
    this.rolle = bauen((b) => { b.mit(stoff(0xfdf3da)).bei(-BREIT / 2, 0, 0, () => { b.drehZ(-Math.PI / 2); b.dose(0.036, BREIT, 14, 0.003); }); }); this.rolle.visible = false; raum.add(this.rolle);
    this.jetzt = this.soll = 0; this.sig = ''; this.malen({ posten: [], summe: 0 });
  }
  /** Alles neu malen: der Kopf und die letzten Posten, nach jedem das Total. Das alte Total ist durchgestrichen */
  malen(R) {
    const x = this.c.getContext('2d'), l = R.posten.slice(-PLATZ), mitKopf = l.length === R.posten.length; let y = 0, total = R.posten.slice(0, R.posten.length - l.length).reduce((a, p) => a + p.n, 0); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, B, H); x.textBaseline = 'middle';
    if (mitKopf) { x.fillStyle = '#17402f'; x.fillRect(0, 0, B, 96); x.fillStyle = '#f8ecd0'; x.textAlign = 'center'; schrift(x, 'RECHNUNG', B - 60, 62); x.fillText('RECHNUNG', B / 2, 51); x.fillStyle = '#17402f'; schrift(x, 'Muncler Cuisine', B - 60, 40); x.fillText('Muncler Cuisine', B / 2, 142); x.font = '600 27px Bitter, Georgia, serif'; x.fillText('Feste, Torten, Diskretion', B / 2, 188); x.fillRect(24, 226, B - 48, 4); x.fillRect(24, 236, B - 48, 2); y = KOPF - 40; }
    for (const [i, p] of l.entries()) {
      total += p.n; const letzter = i === l.length - 1; x.fillStyle = '#2b2620'; x.textAlign = 'left'; const t = i || !mitKopf ? '+ ' + p.t : p.t; schrift(x, t, B - 40, 46); x.fillText(t, 20, y + 34); x.textAlign = 'right'; x.font = '700 44px Bitter, Georgia, serif'; x.fillText(franken(p.n) + '.–', B - 20, y + 90);
      x.fillStyle = letzter ? '#b3202c' : '#8a7f70'; x.font = `700 ${letzter ? 58 : 42}px Bitter, Georgia, serif`; const w = `Total ${franken(total)}.–`; x.fillText(w, B - 20, y + 154); if (!letzter) { const b = x.measureText(w).width; x.fillStyle = '#b3202c'; x.save(); x.translate(B - 20 - b / 2, y + 154); x.rotate(-0.04); x.fillRect(-b / 2 - 6, -3, b + 12, 6); x.restore(); }
      x.fillStyle = '#d8ccb4'; for (let k = 22; k < B - 22; k += 18) x.fillRect(k, y + 198, 9, 3); y += POSTEN;
    }
    this.bild.needsUpdate = true; this.soll = l.length ? Math.min(LANG - 0.02, (y + 14) / JE_M) : 0;
  }
  uebernehmen(z) {
    const R = z.rechnung, da = !!R && R.lage !== 'stellt'; this.da = da; if (!da) { this.jetzt = this.soll = 0; this.sig = ''; return; } const sig = R.posten.length + '/' + R.summe; if (this.sig === sig) return;
    const weniger = this.sig && +this.sig.split('/')[0] > R.posten.length; this.sig = sig; this.malen(R); if (weniger) this.jetzt = Math.min(this.jetzt, this.soll); else this.druckt = 0.4;
  }
  schritt(dt) {
    this.streifen.visible = this.drucker.visible = this.rolle.visible = !!this.da; if (!this.da) return; if (Math.abs(this.soll - this.jetzt) > 0.001) this.jetzt += (this.soll - this.jetzt) * Math.min(1, dt * 7); if (this.druckt > 0) { this.druckt -= dt; this.kurbel.rotation.x -= dt * 24; }
    const n = Math.max(1, Math.min(Math.floor(this.jetzt / SCHRITT), this.streifen.geometry.attributes.position.count / 2 - 2)); this.streifen.geometry.setDrawRange(0, n * 6); this.bild.offset.y = 1 - this.jetzt / LANG;
    const m = this.mitte[n], v = this.mitte[Math.max(0, n - 2)]; this.rolle.position.set(m[0], m[1] + 0.03, m[2]); this.rolle.rotation.set(0, Math.atan2(m[0] - v[0], m[2] - v[2]), 0);
  }
  /** Was man selbst gerade sieht, in klein: für die Zeitung */
  fotografieren(welt) { const c = document.createElement('canvas'); c.width = 640; c.height = 400; welt.nachBild = (l, x, y, b, h) => { const m = Math.min(b / 640, h / 400); c.getContext('2d').drawImage(l, x + (b - 640 * m) / 2, y + (h - 400 * m) / 2, 640 * m, 400 * m, 0, 0, 640, 400); foto.bild = c.toDataURL('image/jpeg', 0.85); }; }
  get hatFoto() { return !!foto.bild; }
  neuesFest() { foto.bild = null; }
}

/** Alle schunkeln im selben Takt, die Hände auf den Schultern des Vordermanns */
export const schunkeln = (t) => Math.sin(t * 2.7) * 0.13;

/** Für die Zeitung: das Bild und die Rechnung, so wie sie bezahlt wurde */
export function rechnungZeitung(e) {
  const R = e.fest?.rechnung, { bild } = foto; if (!R) return null; const k = E('div', 're-zeitung'), z = E('div', 're-zettel'); z.append(E('b', 're-kopf', 'Rechnung')); const l = R.posten.length > 9 ? [...R.posten.slice(0, 4), null, ...R.posten.slice(-4)] : R.posten;
  for (const p of l) { const d = E('div', 're-posten'); if (p) d.append(E('span', '', p.t), E('i', '', franken(p.n) + '.–')); else d.append(E('span', '', `… und ${R.posten.length - 8} weitere Posten`)); z.append(d); } { const d = E('div', 're-posten re-total'); d.append(E('span', '', 'Total'), E('i', '', franken(R.summe) + '.–')); z.append(d); }
  z.append(E('small', '', R.von?.startsWith('Brautmutter') ? (R.um ? `Bezahlt hat ${R.von}, beim ${R.um + 1}. Anlauf.` : `Bezahlt hat ${R.von}.`) : `Bezahlt hat ${R.von}. Rosmarie schlief schon.`));
  if (bild) { const f = E('figure'), im = E('img'); im.src = bild; f.append(im, E('figcaption', '', R.um ? 'Die Polonaise, kurz nach der Rechnung' : 'Die Polonaise, bevor es an die Bar ging')); k.append(f); } k.append(z); return k;
}
