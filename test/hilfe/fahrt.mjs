// Der Blechkoch im Speisewagen: Er schneidet die Torte und schenkt den Kaffee ein, ohne das Minispiel zu spielen.
// Die Suppe trägt er so ruhig, dass nichts überschwappt (das Schwappen rechnet sonst der Browser dessen, der trägt).
import { STATIONEN } from '../../src/gemeinsam/grundriss.js';
import { datenVon } from '../../src/gemeinsam/orte/index.js';

/** true: Das Minispiel gehört zur Fahrt und ist für diesen Schritt erledigt */
export function fahrtMini(robo, s, z, zu) {
  const art = STATIONEN[s.mini]?.art, F = datenVon(z.ort).FAHRT; if (!F || !['kuchen', 'tasse'].includes(art)) return false;
  if (art === 'kuchen') { if (robo.miniZeit > 1.6) robo.tu({ t: 'fahrt', a: 'schnitt', grad: robo.schlampig ? (robo.k.r() < 0.5 ? 14 : 66) : 40 + robo.k.r() * 6 }); return true; }      // ein Schnitt: Die Küche macht das Minispiel danach selbst zu
  if (robo.miniZeit > 2.4) { robo.tu({ t: 'fahrt', a: 'giessen', voll: robo.schlampig ? 0.4 : 0.78, daneben: robo.schlampig ? 0.3 : 0 }); zu(); }
  return true;
}
