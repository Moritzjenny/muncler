// Farben der Einrichtung, nach den Konzeptbildern: Dunkelgrün, Gold, Kupfer, Creme, Weinrot.
import { stoff, MUSTER as M } from '../src/gemeinsam/bau.js';

export const F = {
  gruen: stoff(0x1f5138), gruenHell: stoff(0x2f6b4b), gruenDunkel: stoff(0x153a28),
  gold: stoff(0xf0b03c, { art: 'metall', rau: 0.34 }), goldMatt: stoff(0xd99a35, { art: 'metall', rau: 0.5 }),
  kupfer: stoff(0xd9733f, { art: 'metall', rau: 0.3 }), eisen: stoff(0x37302e, { art: 'metall', rau: 0.6 }), stahl: stoff(0xb9b7b4, { art: 'metall', rau: 0.35 }),
  creme: stoff(0xf3e4c8, { art: 'glanz' }), weiss: stoff(0xfbf3e6, { art: 'glanz' }), porzellan: stoff(0xfdf8ee, { art: 'glanz' }),
  stein: stoff(0xc7ad93, { art: 'glanz', muster: M.marmor }),
  bodenHell: stoff(0xefdab9, { art: 'glanz', muster: M.platten }), bodenGruen: stoff(0x3e7455, { art: 'glanz', muster: M.platten }),      // Schachbrett aus Marmorplatten; die Fugen zeichnet das Muster
  kachel: stoff(0xf2dcc6, { art: 'glanz', muster: M.kacheln }),
  holz: stoff(0x8a4a28, { muster: M.holzX }), holzZ: stoff(0x8a4a28, { muster: M.holzZ }), holzDunkel: stoff(0x5d2f1b, { muster: M.holzX }),
  holzHell: stoff(0xd8954f, { muster: M.holzX }), stirnholz: stoff(0xe0a35f, { muster: M.stirnholz }), brett: stoff(0xb9683a, { muster: M.holzX }), brettRille: stoff(0x9a5230, { muster: M.holzX }),
  kiste: stoff(0xd79a58, { muster: M.holzZ }), kisteDunkel: stoff(0xb87c42, { muster: M.holzZ }),
  blatt: stoff(0x4f9a3b), blattDunkel: stoff(0x3a7c33), rot: stoff(0xb3262d), rotDunkel: stoff(0x8a1a24), rose: stoff(0xd2232f),
  vorhang: stoff(0xa81f28, { muster: M.stoffbahn }), teppich: stoff(0xa3212f, { muster: M.teppich }), teppichGold: stoff(0xe2a63f),
  tuch: stoff(0xfaf0e2), schwarz: stoff(0x1d1a1c, { art: 'glanz' }), schwarzMatt: stoff(0x2b2526), nacht: stoff(0x3a3f86, { leucht: 0.55 }), nachtHaus: stoff(0x4a4a86, { leucht: 0.35 }),
  rosen: stoff(0xc9202e, { muster: M.rose }), laub: stoff(0x4c8f3a, { muster: M.laub }), efeu: stoff(0x43873a, { muster: M.laub }),      // darauf wachsen im Spiel Blüten und Blätter (src/spiel/laub.js)
  licht: stoff(0xffe2a0, { leucht: 3.2 }), lichtWeich: stoff(0xffe9bd, { leucht: 1.5 }), flamme: stoff(0xffc04a, { leucht: 4 }), fensterlicht: stoff(0xffc75e, { leucht: 1.6 }),
  wasser: stoff(0x8fd0d8, { art: 'glanz' }), dunkel: stoff(0x1a1210), saal: stoff(0x8f2a22, { leucht: 0.5 }),
};
