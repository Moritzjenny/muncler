// Was zum Dunstabzug gehört und nicht im gebackenen Raum steckt: der Zettel des Chefs an der Wand zwischen Pfanne und Abzug (er verbietet genau das, was man danach tut),
// und wo kein Abzug hängt (Chilbi, Berghütte), die offene Dachluke über dem Herd. Beides malt sich ein einziges Bild. Gebaut wird es beim Einzug (welt.js: einrichten).
// Wo was ist, sagt PLAN.ABZUG: zettel [x, y, z, Vierteldrehungen], luke und ihre Masse, nacht (Sterne statt Schnee). Was auf dem Zettel steht: GRUSS.schild in daten.js.
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { bauen } from './stoffe.js';

const B = 512, H = 384;      // links der Zettel, rechts der Himmel hinter der Luke
function malen(x, [gross, klein, wer], A) {
  x.fillStyle = '#f7efd8'; x.fillRect(0, 0, 256, 192); x.fillStyle = '#e9dcb8'; for (let i = 0; i < 6; i++) x.fillRect(0, 44 + i * 27, 256, 1.5); x.fillStyle = '#c9302a'; x.fillRect(0, 0, 256, 7); x.textAlign = 'center'; x.textBaseline = 'middle';
  const satz = (t, y, g, f, breit = 232) => { x.fillStyle = f; x.font = `700 ${g}px Bitter, Georgia, serif`; const b = x.measureText(t).width; if (b > breit) x.font = `700 ${Math.floor((g * breit) / b)}px Bitter, Georgia, serif`; x.fillText(t, 128, y); };
  satz(gross, 42, 40, '#b3231d'); klein.forEach((t, i) => satz(t, 90 + i * 33, 30, '#33221a')); satz(wer, 168, 21, '#7a5a3c', 150); x.strokeStyle = '#b3231d'; x.lineWidth = 3; x.beginPath(); x.moveTo(78, 181); x.quadraticCurveTo(130, 175, 180, 182); x.stroke();
  if (!A.luke) return; const v = x.createLinearGradient(0, 0, 0, 192); if (A.nacht) { v.addColorStop(0, '#0f1838'); v.addColorStop(1, '#26336a'); } else { v.addColorStop(0, '#4f9ad8'); v.addColorStop(1, '#a9d6f4'); } x.fillStyle = v; x.fillRect(256, 0, 256, 192);
  if (A.nacht) for (let i = 0; i < 26; i++) { x.fillStyle = i % 4 ? '#dfe6ff' : '#fff2c0'; const r = i % 5 ? 1.6 : 3; x.beginPath(); x.arc(262 + ((i * 97) % 244), 8 + ((i * 61) % 176), r, 0, 7); x.fill(); } else { x.fillStyle = '#ffffff'; for (const [a, b, r] of [[330, 84, 20], [356, 76, 27], [386, 86, 20], [450, 132, 15], [470, 128, 19]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.beginPath(); x.moveTo(256, 192); for (let i = 0; i <= 8; i++) x.lineTo(256 + i * 32, 166 + ((i * 7) % 5) * 3); x.lineTo(512, 192); x.fill(); }      // unten am Rand liegt der Schnee vom Dach
  const s = x.createLinearGradient(256, 0, 256, 26); s.addColorStop(0, 'rgba(20,10,4,.75)'); s.addColorStop(1, 'rgba(20,10,4,0)'); x.fillStyle = s; x.fillRect(256, 0, 256, 26);
}
/** Ein Ausschnitt des Bilds auf einem Rechteck */
function stueck(b, h, m, [x, y, w, i]) { const g = new PlaneGeometry(b, h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (x + u.getX(k) * w) / B, 1 - (y + (1 - u.getY(k)) * i) / H); return new Mesh(g, m); }
/** Rahmen aus vier Balken um das Loch, und die Klappe hängt an ihren Bändern nach unten */
function rahmen([x0, x1], [z0, z1], y, A) {
  const holz = A.nacht ? 0x2f7a5c : 0x8a5a34, hell = A.nacht ? 0xe9d6a8 : 0xb98350, d = 0.055, lang = Math.min(0.42, z1 - z0);
  return bauen((k) => {
    k.mit(holz); k.kasten(x0 - d, y - 0.05, z0 - d, x1 + d, y + 0.02, z0); k.kasten(x0 - d, y - 0.05, z1, x1 + d, y + 0.02, z1 + d); k.kasten(x0 - d, y - 0.05, z0, x0, y + 0.02, z1); k.kasten(x1, y - 0.05, z0, x1 + d, y + 0.02, z1);
    k.bei((x0 + x1) / 2, y - 0.045, z0 + 0.012, () => { k.drehX(-0.22); const n = Math.max(3, Math.round((x1 - x0) / 0.17)), b = (x1 - x0) / n; for (let i = 0; i < n; i++) { k.mit(i % 2 ? hell : holz); k.kasten(x0 - (x0 + x1) / 2 + i * b + 0.004, -lang, -0.012, x0 - (x0 + x1) / 2 + (i + 1) * b - 0.004, 0, 0.012, 0.004); } k.mit(holz); for (const h of [-0.08, -lang + 0.08]) k.kasten(-(x1 - x0) / 2 + 0.03, h - 0.022, 0.012, (x1 - x0) / 2 - 0.03, h + 0.022, 0.028, 0.004); });
  }, false);
}
/** Gibt { zettel, luke } zurück, was es hier davon gibt. A: PLAN.ABZUG, worte: GRUSS.schild */
export function abzugbild(A, worte) {
  const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'); x.scale(1, 2); malen(x, worte, A); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; if (document.fonts && !document.fonts.check('700 40px Bitter')) document.fonts.load('700 40px Bitter').then(() => { malen(x, worte, A); t.needsUpdate = true; }, () => {});
  const m = new MeshBasicMaterial({ map: t, color: A.nacht ? 0xe6dcc6 : 0xf2ead8 }), bild = {};
  if (A.zettel) { const g = new Group(), [zx, zy, zz, viertel = 0] = A.zettel, dreh = new Group(), streif = bauen((k) => { k.mit(0xe8d9a0); for (const s of [-1, 1]) k.bei(s * 0.2, 0.148, 0.003, () => { k.drehZ(s * -0.7); k.kasten(-0.045, -0.012, 0, 0.045, 0.012, 0.002, 0.0005); }); }, false); dreh.add(stueck(0.44, 0.33, m, [0, 0, 256, 384]), streif); dreh.rotation.z = 0.035; g.add(dreh); g.position.set(zx, zy, zz); g.rotation.y = (viertel * Math.PI) / 2; bild.zettel = g; }
  if (A.luke) { const g = new Group(), q = stueck(A.x[1] - A.x[0], A.z[1] - A.z[0], m, [256, 0, 256, 384]); q.rotation.x = Math.PI / 2; q.position.set((A.x[0] + A.x[1]) / 2, A.y - 0.008, (A.z[0] + A.z[1]) / 2); g.add(q, rahmen(A.x, A.z, A.y, A)); bild.luke = g; }
  return bild;
}
