// Die Umgebung für die edlen Geräte (MeshStandardMaterial). Sie gehört an den Werkstoff (envMap), nicht an die Szene: scene.environment würde auch alles Matte aufhellen.
import { BackSide, BoxGeometry, FrontSide, Mesh, MeshBasicMaterial, PMREMGenerator, Scene } from 'three';

let fertig = null;
/** Was sich im Metall spiegelt: eine warme kleine Küche aus acht Kästen. Einmal gerechnet, für alle Geräte dieselbe */
export function umgebung(r) {
  if (fertig) return fertig;
  const s = new Scene(), k = (x, y, z, b, h, t, f, st = 1, seite) => { const m = new Mesh(new BoxGeometry(b, h, t), new MeshBasicMaterial({ color: f, side: seite ?? FrontSide })); m.material.color.multiplyScalar(st); m.position.set(x, y, z); s.add(m); };
  k(0, 1.5, 0, 10, 7, 10, 0xd8cbb8, 0.62, BackSide); k(0, -1.9, 0, 9.8, 0.1, 9.8, 0xe6d8c2, 0.62); k(0, -1.8, -2.6, 9.8, 0.1, 0.5, 0x5a4636, 0.5);      // Decke und Wände creme, Boden hell mit dunkler Fuge
  k(-3.2, 2.6, -4.8, 2.6, 2.6, 0.2, 0xfff6ea, 4.2); k(1.2, 2.2, -4.8, 1.2, 3, 0.2, 0x5b4a3c, 0.6); k(3.4, 1.4, -4.8, 2, 1.6, 0.2, 0xffe6c4, 2.2);      // Fenster hinten, dunkles Regal dazwischen
  k(-4.8, 1.8, 1, 0.2, 3, 3.6, 0xffe6bd, 5); k(0, 4.7, 0.5, 5, 0.1, 0.7, 0xfff4e2, 9); k(4.7, 0.9, 0, 0.2, 2, 6, 0x4d6b58, 0.7); k(2.6, 2, 4.8, 1.4, 1.6, 0.2, 0xffd9a0, 3);
  const p = new PMREMGenerator(r), t = p.fromScene(s, 0.02).texture; p.dispose(); return (fertig = t);
}
