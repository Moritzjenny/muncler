// Der Blechkoch an der Hochzeit am See: Er spielt die drei Minispiele des Fests vereinfacht nach (Belegen, Torte bauen, Anschneiden).
// Das Wackeln von Tablett und Torte rechnet sonst der Browser; ein Blechkoch geht so ruhig, dass nichts rutscht.
import { STATIONEN } from '../../src/gemeinsam/grundriss.js';
import { datenVon } from '../../src/gemeinsam/orte/index.js';

/** true: Das Minispiel gehört zum Fest und ist für diesen Schritt erledigt */
export function festMini(robo, s, z, zu) {
  const art = STATIONEN[s.mini]?.art, T = z.torte, F = datenVon(z.ort).FEST; if (!T || !['beleg', 'torte', 'tortenplatz'].includes(art)) return false;
  const takt = robo.schlampig ? 0.5 : 0.8, daneben = () => (robo.k.r() - 0.5) * (robo.schlampig ? 0.07 : 0.02); if (robo.miniZeit < takt) return true; robo.miniZeit = 0;
  if (art === 'beleg') { const p = z.gef[s.mini].happen.find((x) => x.s == null); if (!p) { zu(true); return true; } robo.tu({ t: 'fest', a: 'belegt', i: p.i, s: p.i % 3, dx: daneben(), dz: daneben() }); return true; }
  if (art === 'torte') {
    if (s.hand?.art === 'stock') { robo.tu({ t: 'fest', a: 'gesetzt', dx: daneben(), dz: daneben() }); if (!robo.s.hand && T.stoecke.length < 3) zu(true); return true; }
    if (T.stoecke.length === 3 && T.rosen.length < F.rosen) { const i = T.rosen.length; robo.tu({ t: 'fest', a: 'rose', st: i % 3, w: i * 2.4 }); return true; }
    zu(true); return true;
  }
  if (!T.urteil) return true;      // die Braut schaut erst hin
  if (T.geschnitten) { zu(true); return true; }
  robo.tu({ t: 'fest', a: 'schnitt', w: (T.schnitte.length / T.n) * Math.PI * 2 + daneben() * (robo.schlampig ? 6 : 1) }); if (z.torte.geschnitten) zu(true); return true;
}

/** Um die Tanzpaare macht der Blechkoch einen Bogen (wie um Pfützen): Orte, die die Wegsuche meidet */
export function festMeiden(z, s) {
  if (!z.fest || s.raum !== 's') return []; const l = [];
  for (const p of z.fest.paare) { const a = z.gaeste[p.a], b = z.gaeste[p.b]; if (a?.zustand !== 'tanzt' || b?.zustand !== 'tanzt') continue; const x = (a.x + b.x) / 2, zz = (a.z + b.z) / 2; for (const [dx, dz] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) l.push({ x: x + dx, z: zz + dz }); }
  return l;
}
