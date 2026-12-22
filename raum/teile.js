// Bauteile, die in beiden Räumen vorkommen: Schränke, Ente, Lampen, Rosen, Vorhänge …
import { stoff, MUSTER } from '../src/gemeinsam/bau.js';
import { grundform, zufall } from '../src/gemeinsam/form.js';
import { PLAN } from '../src/gemeinsam/grundriss.js';
import { F } from './farben.js';
import { TABLETT as FT, SCHALE } from '../src/gemeinsam/tablett.js';

export const ZUTATFARBE = { kartoffel: 0xc98c42, karotte: 0xf07f22, tomate: 0xd92f20, gurke: 0x3f7d33, zwiebel: 0xd39a4a, steak: 0xb5322c, schnitzel: 0xd9a05a, wurst: 0xc98a6a, zitrone: 0xf2d23c, kartoffelsalat: 0xe8cf7a, buerli: 0xc48a44 };
const P2 = Math.PI * 2, GEMUESE = ['kartoffel', 'karotte', 'tomate', 'gurke', 'zwiebel'];

/** Ente mit Kochmütze und Lorbeer aus Messing, das Wappen des Hauses. Blickt nach links, Breite etwa 1 */
export function ente(b) { b.modell('moebel/ente'); }

/** Der grüne Lack der Küche */
export const LACK = 0x37805a;
/** Schrankfront: Rückseite bei z=0, Vorderseite bei z=tiefe, von x0 bis x1. */
export function schraenke(b, x0, x1, tiefe, h = 0.69, o = {}) {
  const z = tiefe - 0.05, n = Math.max(1, Math.round((x1 - x0) / 0.66)), w = (x1 - x0) / n, br = w - 0.07, oben = Math.min(0.65, h - 0.035);
  b.mit(F.gruenDunkel).kasten(x0, 0, 0, x1, 0.07, z - 0.05, 0);
  b.mit(F.gruen).kasten(x0, 0.07, 0, x1, h, z, 0.004, '-y');
  b.mit(F.goldMatt).kasten(x0, 0.07, z, x1, 0.095, z + 0.012, 0.003);
  for (let i = 0; i < n; i++) {
    const m = x0 + (i + 0.5) * w;
    if (o.schubladen && i % 2 === 0) for (const u of [0.13, 0.4]) b.bei(m, u, z, () => b.modell('moebel/lade', { ton: LACK, auf: { x: br, rand: 0.1 } }));
    else b.bei(m, 0.13, z, () => { if (i % 2) b.mass(-1, 1, 1); b.modell('moebel/tuer', { ton: LACK, auf: { x: br, y: oben - 0.13, rand: 0.14 } }); });      // jede zweite Tür schlägt andersherum auf
  }
}
/** Rahmen aus Messing um eine Öffnung von x0 bis x1 und bis y1 in der Wand bei z = 0. Ohne y0 ist es eine Tür: Der untere Balken verschwindet im Boden */
export function tuerrahmen(b, x0, x1, y1, y0 = null) { const r = 0.11, u = y0 == null ? -0.13 : y0 - r; b.bei((x0 + x1) / 2, u + 0.5, 0, () => b.modell('moebel/rahmen', { auf: { x: x1 - x0 + 2 * r, y: y1 + r - u, rand: 0.12 } })); }
/** Schmaler Messingrahmen um ein Bild oder Schild (Aussenmass). g: wie kräftig er ist, 1 = 11 cm */
export function bilderrahmen(b, x0, y0, x1, y1, g = 0.6) { b.bei((x0 + x1) / 2, y0 + 0.5 * g, 0, () => { b.mass(g); b.modell('moebel/rahmen', { auf: { x: (x1 - x0) / g, y: (y1 - y0) / g, rand: 0.12 } }); }); }
/** Lackierte Füllungen mit Goldleiste nebeneinander, auf einer Front bei z */
export function fuellungen(b, x0, x1, y0, y1, z, n, ton = LACK) { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, y0, z, () => b.modell('moebel/fuellung', { ton, auf: { x: w - 0.05, y: y1 - y0, rand: 0.12 } })); }
/** Ein geschlossener Flügel mit Bullauge, wie die Schwingtüren (geraete.js): Scharnier bei x = 0, schaut nach +z */
export function tuerblatt(b, breite, glas, ton = 0x2f7050) { b.modell('moebel/schwingtuer', { ton, auf: { x: breite, links: true, rand: [0.1, 0.8], kern: 0.25 } }); b.bei(breite / 2, 1.47, 0.0265, () => { b.drehX(Math.PI / 2); b.mit(glas).dreh([[0.207, 0], [0, 0]], 24); }); }
// ---------- Aus Holz (Sammlung «landhaus»): für alle Orte, an denen ein Dorfschreiner gebaut hat. ton: die Farbe ----------
/** Holzrahmen um die Öffnung von x0, y0 bis x1, y1 in der Wand bei z = 0. g: wie kräftig er ist, 1 = 10 cm. Ohne y0 ist es eine Tür: Der untere Balken verschwindet im Boden */
export function holzrahmen(b, x0, y0, x1, y1, ton, g = 1) { const r = 0.1 * g, u = y0 == null ? -0.12 * g : y0 - r; b.bei((x0 + x1) / 2, u + 0.5 * g, 0, () => { b.mass(g); b.modell('landhaus/holzrahmen', { ton, auf: { x: (x1 - x0 + 2 * r) / g, y: (y1 + r - u) / g, rand: 0.12 } }); }); }
/** Felder aus Rahmen und Füllung nebeneinander auf einer Front bei z. luft: so viel Platz bleibt zwischen zweien */
export function holzfelder(b, x0, x1, y0, y1, z, n, ton, luft = 0.05) { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, y0 + 0.5, z, () => b.modell('landhaus/holzfeld', { ton, auf: { x: w - luft, y: y1 - y0, rand: 0.16 } })); }
/** Platte aus breiten Brettern: von x0, z0 bis x1, z1, die Oberkante bei y, so dick wie d. quer: Die Bretter laufen entlang z */
export function bretterplatte(b, x0, z0, x1, z1, y, d, ton, quer = false) {
  const l = quer ? z1 - z0 : x1 - x0, t = quer ? x1 - x0 : z1 - z0; b.bei((x0 + x1) / 2, y - d, (z0 + z1) / 2, () => { b.drehX(-Math.PI / 2); if (quer) b.drehZ(Math.PI / 2); b.schieb(0, 0.4 - t / 2, 0); b.mass(1, 1, d / 0.045); b.modell('landhaus/holzplatte', { ton, auf: { x: l, y: t, rand: 0.1 } }); });
}
/** Ein Stück Leiste oder Balken aus Blender (ein Meter lang) entlang der Wand bei z = 0 von x0 bis x1. Jedes zweite ist gespiegelt, so läuft die Maser weiter */
export function laufmeter(b, name, x0, x1, ton, y = 0) { const n = Math.max(1, Math.round((x1 - x0) / 1.15)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, y, 0, () => { b.mass(i % 2 ? -w : w, 1, 1); b.modell(name, { ton }); }); }
/** Balken unter einer Decke bei y, von z0 bis z1, die Mitte bei x */
export function deckenbalken(b, x, y, z0, z1, ton) { b.bei(x, y, 0, () => { b.drehY(Math.PI / 2); laufmeter(b, 'landhaus/deckenbalken', -z1, -z0, ton); }); }
/** Gestrichener Schrank: Rückseite bei z = 0, von x0 bis x1, die Türen bei tiefe. korpus, sockel: Stoffe des Kastens. Hohe Schränke haben oben Schubladen. fronten: Schublade und Tür */
export function landschrank(b, x0, x1, tiefe, h, ton, korpus, sockel, laden = h > 0.55, fronten = ['landhaus/ladeland', 'landhaus/tuerland']) {
  const z = tiefe - 0.03, n = Math.max(1, Math.round((x1 - x0) / 0.6)), w = (x1 - x0) / n, br = w - 0.05, oben = laden ? h - 0.225 : h - 0.045, zeilen = laden ? [0.07, 0.11, h - 0.24, h - 0.2, h - 0.055, h] : [0.07, 0.11, h - 0.055, h];
  b.mit(sockel).kasten(x0, 0, 0.004, x1, 0.07, z - 0.05, 0); b.mit(korpus).kasten(x0, 0.07, 0.004, x1, h, z, 0, '-y+z');
  for (let i = 0; i < n; i++) {
    const l = x0 + i * w, r = l + w, sp = [l, l + 0.035, r - 0.035, r];      // die Front in schmalen Stücken: Auf einem grossen Dreieck lägen alle Proben hinter den Türen, und der Bäcker nähme es weg
    b.mit(korpus); for (let j = 1; j < zeilen.length; j++) for (let k = 1; k < 4; k++) b.flaeche([[sp[k - 1], zeilen[j - 1], z], [sp[k], zeilen[j - 1], z], [sp[k], zeilen[j], z], [sp[k - 1], zeilen[j], z]]);
    if (laden) b.bei(l + w / 2, h - 0.2, z, () => b.modell(fronten[0], { ton, auf: { x: br, y: 0.165, rand: [0.1, 0.05] } }));
    b.bei(l + w / 2, 0.1, z, () => { if (i % 2) b.mass(-1, 1, 1); b.modell(fronten[1], { ton, auf: { x: br, y: oben - 0.1, rand: [0.1, 0.17] } }); });
  }
}
/** Kariertes Küchentuch über der Stange, deren Mitte im Ursprung liegt. breit: 1 = 25 cm */
export function karotuch(b, breit = 1, hoch = 1) { b.bei(0, 0, -0.026, () => { b.mass(breit, hoch, 1); b.modell('landhaus/karotuch'); }); }
/** Runder Blumentopf mit Erde, der Halbmesser oben ist r */
export function blumentopf(b, r = 0.13) { b.in(() => { b.mass(r / 0.13); b.modell('moebel/blumentopf'); }); }

// ---------- Aus Stahl und Kunststoff (Sammlung «gastro»): Raststätte, Mensa, Lagerhalle ----------
const DICK = { stahlplatte: 0.045, tischplatte: 0.034, birkenplatte: 0.036, 'landhaus/holzplatte': 0.045 }, ROEHRE = stoff(0xfff2d2, { leucht: 3.6 });
/** Eine liegende Platte von x0, z0 bis x1, z1, die Oberkante bei y. In der Sammlung stehen sie senkrecht, damit sie sich in Breite und Tiefe strecken lassen, ohne dass ihre Kante breiter wird (die aus dem Landhaus hat ihren Ursprung in der Mitte, die andern unten). Die längere Seite ist die, der entlang sie gebürstet ist */
export function liegend(b, name, x0, z0, x1, z1, y, ton = null, rand = 0.1) {
  const quer = z1 - z0 > x1 - x0, l = quer ? z1 - z0 : x1 - x0, t = quer ? x1 - x0 : z1 - z0;
  b.bei((x0 + x1) / 2, y - DICK[name], (z0 + z1) / 2, () => { if (quer) b.drehY(Math.PI / 2); b.drehX(-Math.PI / 2); b.schieb(0, (name === 'landhaus/holzplatte' ? 0.4 : 0) - t / 2, 0); b.modell(name.includes('/') ? name : 'gastro/' + name, { ton, auf: { x: l, y: t, rand } }); });
}
/** Lackierter Metallrahmen um die Öffnung von x0, y0 bis x1, y1 in der Wand bei z = 0. Ohne y0 ist es eine Tür: Der untere Balken verschwindet im Boden. tief: so weit reicht die Laibung hinter die Wand */
export function profil(b, x0, y0, x1, y1, ton, tief = 0) {
  const r = 0.09, u = y0 == null ? -0.12 : y0 - r, y = y0 ?? 0; b.bei((x0 + x1) / 2, u + 0.5, 0, () => b.modell('gastro/profilrahmen', { ton, auf: { x: x1 - x0 + 2 * r, y: y1 + r - u, rand: 0.12 } }));
  if (tief <= 0.06) return; const v = -0.055, h = -tief; b.mit(stoff(ton, { art: 'glanz' }));
  for (const [x, w] of [[x0, -99], [x1, 99]]) b.weg([[x, y, v], [x, y, h], [x, y1, h], [x, y1, v]], [w, y, v]); b.weg([[x0, y1, v], [x1, y1, v], [x1, y1, h], [x0, y1, h]], [x0, 99, v]); if (y0 != null) b.weg([[x0, y, v], [x1, y, v], [x1, y, h], [x0, y, h]], [x0, -99, v]);
}
/** Eine Wand mit Öffnungen, in denen solche Rahmen sitzen: Gebaut wird nur, was man sieht. Hinter einem Rahmen ist es dunkel, und ein schmales Stück Wand zwischen zweien würde ganz schwarz.
 *  Die Wand läuft von a nach c und ist h hoch. loecher: [[von, bis, unten, oben], …] der Reihe nach. male(von, bis, y0, y1) zeichnet ein Stück */
export function umRahmen(a, c, h, loecher, male) {
  const r = 0.0895, d = Math.sign(c - a), vor = (p, q) => (q - p) * d > 0.001; let p = a;
  for (const [u, v, y0, y1] of loecher) { const s = u - r * d, e = v + r * d; if (vor(p, s)) male(p, s, 0, h); if (y0 > r) male(s, e, 0, y0 - r); if (h > y1 + r) male(s, e, y1 + r, h); p = e; }
  if (vor(p, c)) male(p, c, 0, h);
}
/** Gestell aus Edelstahl von x0, z0 bis x1, z1: Beine an den Ecken (und bei den z in mitte), Tablare auf den Höhen ys. rollen: Es fährt */
export function gestell(b, x0, z0, x1, z1, h, ys, { rollen = false, mitte = [] } = {}) {
  const u = rollen ? 0.098 : 0; for (const x of [x0 + 0.03, x1 - 0.03]) for (const z of [z0 + 0.03, ...mitte, z1 - 0.03]) b.bei(x, 0, z, () => { if (rollen) b.modell('gastro/rolle'); b.bei(0, u, 0, () => b.modell('gastro/stahlbein', { auf: { y: h - u, rand: 0.12 } })); });
  for (const y of ys) liegend(b, 'stahlplatte', x0, z0, x1, z1, y);
}
/** Front eines Stahlmöbels bei z = 0, von x0 bis x1 und y0 bis y1: n Türen aus Blech, s ist der Korpus dahinter. blende: so hoch ist oben der Streifen, auf dem die Regler sitzen.
 *  Vom Korpus gibt es nur die Fugen: Auf einer grossen Fläche lägen alle Lichtproben hinter den Türen, und der Bäcker nähme sie weg */
export function stahlfront(b, x0, x1, y0, y1, n, s, blende = 0) {
  const w = (x1 - x0) / n, u = y0 + 0.02, o = y1 - (blende ? blende + 0.015 : 0.01), r = 0.012, e = 0.012, q = (a, c, d, f) => b.mit(s).flaeche([[a, c, 0], [d, c, 0], [d, f, 0], [a, f, 0]]);
  q(x0, y0, x1, u + e); q(x0, o - e, x1, y1); for (let i = 0; i <= n; i++) q(Math.max(x0, x0 + i * w - r - e), u + e, Math.min(x1, x0 + i * w + r + e), o - e);
  for (let i = 0; i < n; i++) b.bei(x0 + (i + 0.5) * w, u, 0, () => b.modell('moebel/tuerstahl', { auf: { x: w - 2 * r, y: o - u, rand: [0.1, 0.14] } }));
  if (blende) b.bei((x0 + x1) / 2, y1 - blende, -0.036, () => b.modell('gastro/stahlplatte', { auf: { x: x1 - x0 - 0.012, y: blende, rand: 0.05 } }));
}
/** Leuchtstoffröhre in ihrer Fassung, entlang x, hängt bei y = 0. oben: so weit reichen die Drähte hinauf */
export function neonroehre(b, lang, oben = 0) {
  b.modell('gastro/roehre', { auf: { x: lang, rand: 0.12 } }); const l = lang / 2 - 0.075; b.mit(ROEHRE).bei(-l, -0.088, 0, () => { b.drehZ(-Math.PI / 2); b.zylinder(0.021, 0.021, l * 2, 8); });
  if (oben) b.mit(stoff(0x2a2624)).in(() => { for (const x of [-lang * 0.36, lang * 0.36]) b.bei(x, 0, 0, () => b.zylinder(0.006, 0.006, oben, 4)); });
}

/** Zierknopf aus Messing auf einer Front bei z, schaut nach +z */
export function knauf(b, x, y, z, r = 0.024) { b.bei(x, y, z, () => { b.mass(r / 0.034); b.modell('moebel/ziernagel'); }); }
/** Regalträger aus Messing: Das Brett liegt bei y = 0, die Wand bei z = 0 */
export function konsole(b, x, y, tief = 0.31) { b.bei(x, y, 0, () => { b.mass(1, 1, tief / 0.31); b.modell('moebel/konsole'); }); }

export function platte(b, x0, z0, x1, z1, s = F.stein, y = 0.69, d = 0.05) { b.mit(s).kasten(x0, y, z0, x1, y + d, z1, 0.012); }

/** Die vier Innenwände eines offenen Kastens (kasten zeichnet nur die Aussenseite: Wer hineinschaut, sähe sonst durch ihn hindurch) */
export function innenwaende(b, x0, y0, z0, x1, y1, z1) {
  for (const x of [x0, x1]) b.weg([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [x === x0 ? -99 : 99, y0, z0]);
  for (const z of [z0, z1]) b.weg([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [x0, y0, z === z0 ? -99 : 99]);
}
/** Ein Haufen Gemüse, gestapelt in einer schrägen Kiste. Vorderseite +z. */
export function kiste(b, zutat, breite = 0.6, tiefe = 0.56, samen = 1) {
  const r = zufall(samen * 31 + 5);
  b.in(() => {
    b.schieb(0, 0.02, 0); b.drehX(0.3);
    b.in(() => { b.mass(breite / 0.6, 1, tiefe / 0.56); b.modell('moebel/kiste'); });
    const lang = zutat === 'karotte' || zutat === 'gurke';
    for (let lage = 0; lage < 2; lage++) {
      const nx = lang ? 2 : 3, nz = lang ? 4 - lage : 3 - lage;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.in(() => {
        b.schieb(((i + 0.5) / nx - 0.5) * (breite - 0.06) + (r() - 0.5) * 0.02, 0.1 + lage * 0.085, ((j + 0.5) / nz - 0.5) * (tiefe - 0.08) + (r() - 0.5) * 0.02);
        if (lang) { b.drehY((r() - 0.5) * 0.35 + (i ? Math.PI : 0)); b.mass(0.82); } else { b.drehY(r() * 6); b.drehZ((r() - 0.5) * 0.7); b.mass(zutat === 'kartoffel' ? 0.82 : 0.95); }
        gemuese(b, zutat, Math.floor(r() * 2), r);
      });
    }
  });
}
export function gemuese(b, zutat, v = 0, r = Math.random) {
  if (GEMUESE.includes(zutat)) { b.in(() => { if (v) b.drehX(2.1); b.mass(0.94 + r() * 0.12); b.modell('moebel/' + zutat); }); return; }
  const f = stoff(ZUTATFARBE[zutat]).f, h = 0.92 + r() * 0.16; b.mit(stoff([f[0] * h, f[1] * h, f[2] * h])); for (const fl of grundform(zutat, v).flaechen) b.flaeche(fl.p);
}
/** Karottenkraut, wächst nach +x */
export function gruenzeug(b) {
  for (let i = 0; i < 6; i++) b.in(() => { b.drehX(i * 1.05); b.drehZ(0.35 + (i % 2) * 0.2); b.mit(i % 2 ? F.blatt : F.blattDunkel); b.schieb(0.06, 0, 0); b.mass(1, 0.28, 0.4); b.kugel(0.065, 0, 0.1, i + 1); });
}
export function stern(b) {
  b.mit(F.blatt);
  for (let i = 0; i < 5; i++) b.in(() => { b.drehY((i / 5) * P2); b.weg([[0.004, 0.012, 0.012], [0.055, 0.0, 0], [0.004, 0.012, -0.012]], [0, -1, 0]); });
  b.zylinder(0.006, 0.005, 0.03, 5);
}

export function topf(b, r = 0.2, h = 0.2) { b.in(() => { b.mass(r / 0.17, h / 0.17, r / 0.17); b.modell('moebel/kupfertopf'); }); }
/** Kupferpfanne an der Wand, hängt an einem Haken bei 0,0,0 */
export function haengepfanne(b, r) { b.in(() => { b.mass(r / 0.2); b.modell('moebel/haengepfanne'); }); }
export function teller(b, r = 0.2) { b.mit(F.porzellan).dreh([[0, 0], [r * 0.55, 0], [r, 0.028], [r * 0.98, 0.034], [r * 0.62, 0.01], [0, 0.01]], 16); }
export function tellerstapel(b, n, r = 0.2) { for (let i = 0; i < n; i++) b.bei((i * 37 % 7 - 3) * 0.0015, i * 0.021, (i * 23 % 5 - 2) * 0.0015, () => { b.drehY(i * 1.3); b.mass(r / 0.277); b.modell('teller'); }); }
export function pfeffermuehle(b, h = 0.3) {
  b.in(() => { b.mass(h / 0.3); b.modell('muehle'); });
}
/** Emaillampe: Aufhängung oben bei y = 0, Schirm bei y0 (negativ) */
export function haengelampe(b, y0, r = 0.36, ton = LACK) {
  b.mit(F.goldMatt).zylinder(0.012, 0.012, y0, 6); b.bei(0, y0, 0, () => { b.mass(r / 0.4); b.modell('moebel/haengelampe', { ton }); b.mit(F.licht); b.bei(0, -0.15, 0, () => b.kugel(0.08, 2, 0)); });
}
/** Ein Strauss Rosen über einem Kranz aus Laub. Im Raum steht nur der Kern, die Blüten und Blätter wachsen im Spiel darauf (src/spiel/laub.js) */
export function rosen(b, r = 0.22, samen = 2) {
  const w0 = samen * 1.7; b.bei(0, r * 0.1, 0, () => { b.mass(1, 0.9, 1); b.mit(F.rosen).kugel(r, 2, 0.03, samen); });
  b.mit(F.laub); for (let i = 0; i < 7; i++) { const w = w0 + (i / 7) * P2; b.bei(Math.cos(w) * r * 0.72, -r * 0.62, Math.sin(w) * r * 0.72, () => { b.mass(1, 0.7, 1); b.kugel(r * 0.34, 1, 0.1, i + samen); }); }
}
export function vase(b, h = 0.3, r = 0.13) { b.in(() => { b.mass(r / 0.15, h / 0.34, r / 0.15); b.modell('moebel/vase'); }); }
/** Wandleuchter mit drei Kerzen, Wand bei z=0 */
export function leuchter(b) { b.modell('moebel/leuchter'); for (const [x, y] of [[-0.16, 0.17], [0, 0.25], [0.16, 0.17]]) b.bei(x, y, 0.12, () => flamme(b)); }
export function kerze(b, h = 0.14) { b.in(() => { b.mass(1, h / 0.14, 1); b.modell('moebel/kerze'); }); b.bei(0, h * 1.1, 0, () => flamme(b)); }
/** Eine Flamme über dem Docht im Ursprung */
export function flamme(b) { b.mit(F.flamme).dreh([[0, 0.004], [0.011, 0.022], [0.0135, 0.036], [0.009, 0.062], [0, 0.098]], 8); }
/** Eine Flasche fürs Regal, 32 cm hoch. ton: Farbe des Glases */
export function flasche(b, ton, g = 1) { b.in(() => { b.mass(g); b.modell('moebel/flasche', { ton }); }); }
/** Geraffter Samtvorhang von x0 bis x1 (Wand bei z=0), oben y1, unten y0; zu: Seite, zu der er gezogen ist (−1 links, 1 rechts) */
export function vorhang(b, x0, x1, y0, y1, zu) { b.bei(zu < 0 ? x0 : x1, y0, 0.02, () => { b.mass(((x1 - x0) / 1.12) * (zu < 0 ? 1 : -1), (y1 - y0) / 3, 1); b.modell('cuisine/vorhang'); }); }

/** Rotes Tablett der Selbstbedienung, liegt auf y = 0, lang in z. Es ist so gross, dass ein Teller (Durchmesser 54 cm) in die Mitte passt und eine Tasse in die Ecke: TABLETT = halbe Breite, halbe Länge, Höhe der Fläche */
export const TABLETT = [0.3, 0.37, 0.008];
export function schienentablett(b, s = stoff(0xb53622, { art: 'glanz' })) { const [x, z, d] = TABLETT, r = 0.016, h = 0.022; b.mit(s).kasten(-x, 0, -z, x, d, z, 0.004); b.kasten(-x, d, -z, -x + r, h, z, 0.004); b.kasten(x - r, d, -z, x, h, z, 0.004); b.kasten(-x, d, -z, x, h, -z + r, 0.004); b.kasten(-x, d, z - r, x, h, z, 0.004); }

const GEIST = new Map();
/** Alles, was fn baut, sieht man nur in der Ich-Sicht (Decke, Vorderwand): Von oben schaut man dort hindurch.
 *  art 1: fest. art 2: lässt beim Backen das Licht von oben durch (Decken), damit die Wände so hell bleiben wie im Blick von oben. */
export function nurIch(b, art, fn) {
  const n = b.dreiecke.length; fn(b);
  for (let i = n; i < b.dreiecke.length; i++) { const d = b.dreiecke[i], k = d[3]; let q = GEIST.get(k); if (!q) GEIST.set(k, (q = {})); d[3] = q[art] || (q[art] = { ...k, nurIch: art }); }
}
/**
 * Die Kappe: eine dunkle Fläche aussen um die Wände (links, rechts und hinten so weit, wie die Kulisse reicht). Von oben sieht man so nicht dahinter. h: die Oberkante der Wände, vorne: bis hierher reichen die Seiten.
 * Sie greift 3 cm über die Wände (sonst sähe man durch die gerundete Kante der Deckleiste hinaus) und liegt einen Hauch höher als sie: Die Wände des Nachbarraums sind gleich hoch und schimmerten sonst als Strich durch.
 * schuerze: Vorne hängt links und rechts eine Fläche bis zum Boden, damit man um die Wandenden herum nicht auf den Boden des Nachbarraums sieht. farbe: der Hintergrund des Orts (LICHT.grund)
 */
export function kappe(b, R, h, { links = 7, rechts = 7, hinten = 7, vorne, vorneRechts = vorne, farbe = PLAN?.LICHT?.grund ?? 0x24140e, schuerze = false }) {
  const y = h + 0.004, e = 0.03, a = R.x0 - links, c = R.x1 + rechts, x0 = R.x0 + e, x1 = R.x1 - e, z = R.z0 + e; b.mit(stoff(farbe, { grob: true, fest: true }));
  b.flaeche([[a, y, z], [c, y, z], [c, y, R.z0 - hinten], [a, y, R.z0 - hinten]]); b.flaeche([[a, y, vorne], [x0, y, vorne], [x0, y, z], [a, y, z]]); b.flaeche([[x1, y, vorneRechts], [c, y, vorneRechts], [c, y, z], [x1, y, z]]);
  if (schuerze) { b.weg([[a, -1, vorne], [R.x0, -1, vorne], [R.x0, y, vorne], [a, y, vorne]], [0, 1, vorne - 9]); b.weg([[R.x1, -1, vorneRechts], [c, -1, vorneRechts], [c, y, vorneRechts], [R.x1, y, vorneRechts]], [0, 1, vorneRechts - 9]); }
}

/** Das Tablett der Mensa mit drei Fächern (Masse: tablett.js). Der Boden der Fächer liegt auf y = dick, das Tablett steht auf y = 0 */
export function faechertablett(b, s = stoff(0x517eb0, { art: 'glanz' })) {
  const { b: x, t: z, innenB: ix, innenT: iz, rand, steg, stegX, dick: d } = FT, e = 0.006;
  b.mit(s).kasten(-x, 0, -z, x, d, z, 0.006); b.kasten(-x, d, -z, -ix, d + rand, z, 0.005); b.kasten(ix, d, -z, x, d + rand, z, 0.005); b.kasten(-ix, d, -z, ix, d + rand, -iz, 0.005); b.kasten(-ix, d, iz, ix, d + rand, z, 0.005);
  b.kasten(stegX - e, d, -iz, stegX + e, d + steg, iz, 0.004); b.kasten(stegX + e, d, -e, ix, d + steg, e, 0.004);
}
/** Einsatzschale aus Blech, innen hohl. Der Ursprung liegt in der Mitte auf der Höhe ihres Rands */
export function gnschale(b, s = F.stahl) {
  // Eine zusammenhängende Blechhaut. Der Einzug lässt bei 28 mm Stapelabstand
  // gut 4 mm für die 3 mm starke Wand der nächsten Schale.
  const { b: x, t: z, h, rand: r, einzug: u, blech: d } = SCHALE;
  const ring = (a, y) => [[-x - a, y, z + a], [x + a, y, z + a], [x + a, y, -z - a], [-x - a, y, -z - a]];
  const profil = [ring(-u, -h), ring(0, -0.006), ring(r, -0.006), ring(r, -0.002), ring(r - 0.002, 0), ring(-d, 0), ring(-u - d, -h + d)];
  b.mit(s).flaeche(profil[0].slice().reverse());
  for (let i = 1; i < profil.length; i++) {
    const unten = profil[i - 1], oben = profil[i];
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      b.flaeche([unten[j], unten[k], oben[k], oben[j]]);
    }
  }
  b.flaeche(profil.at(-1));
}

/** Himmel hinter einem Fenster, von p nach q (x, z): stufen [[Höhe, Farbe], …], dazwischen fein abgestuft (alle «fein» Meter). Wolken zeichnet das Spiel darauf (MUSTER.himmel). hinter: ein Punkt auf der Rückseite */
const HIMMEL = new Map(), himmelston = (f, leucht) => { const k = f.map((x) => Math.round(x * 255)).join() + leucht; let s = HIMMEL.get(k); if (!s) HIMMEL.set(k, (s = stoff(f, { leucht, muster: MUSTER.himmel }))); return s; };
export function himmelsband(b, p, q, hinter, stufen, leucht = 1, fein = 0.16) {
  for (let i = 0; i + 1 < stufen.length; i++) {
    const [y0, a] = stufen[i], [y1, c] = stufen[i + 1], n = Math.max(1, Math.round((y1 - y0) / fein));
    for (let k = 0; k < Math.min(n, 12); k++) { const m = Math.min(n, 12), t = (k + 0.5) / m, f = [16, 8, 0].map((s) => (((a >> s) & 255) + (((c >> s) & 255) - ((a >> s) & 255)) * t) / 255), u = y0 + ((y1 - y0) * k) / m, v = y0 + ((y1 - y0) * (k + 1)) / m; b.mit(himmelston(f, leucht)).weg([[p[0], u, p[1]], [q[0], u, q[1]], [q[0], v, q[1]], [p[0], v, p[1]]], hinter); }
  }
}
/** Himmel rundum: von links über hinten (z0) nach rechts, ein Rechteck mit runden Ecken statt harter Kanten, in denen man die Kulisse erkennt. Der Boden darunter reicht bis in die Ecken des Rechtecks */
const bogenort = ([x0, z0, x1, z1], t) => { const w = Math.PI * (1 - t), k = Math.cos(w); return [(x0 + x1) / 2 + ((x1 - x0) / 2) * Math.sign(k) * Math.abs(k) ** 0.5, z1 - (z1 - z0) * Math.max(0, Math.sin(w)) ** 0.5]; };
export function himmelsbogen(b, flaeche, stufen, { leucht = 1, n = 14, fein = 0.42 } = {}) {
  const [x0, , x1, z1] = flaeche, m = (x0 + x1) / 2;
  for (let i = 0; i < n; i++) { const p = bogenort(flaeche, i / n), q = bogenort(flaeche, (i + 1) / n); himmelsband(b, p, q, [p[0] + q[0] - m, 1, p[1] + q[1] - z1 - 1], stufen, leucht, fein); }
}
/** Punkte [x, z] entlang dieses Himmels, alle «schritt» Meter einer, um «innen» Meter davor: für Wald, Hügel und Berge am Horizont */
export function himmelsweg([x0, z0, x1, z1], schritt, innen = 0.15) {
  const f = [x0 + innen, z0 + innen, x1 - innen, z1], fein = Array.from({ length: 401 }, (_, i) => bogenort(f, i / 400)), weg = [fein[0]]; let rest = schritt;
  for (let i = 1; i < fein.length; i++) { let [p, q] = [fein[i - 1], fein[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); while (l >= rest) { p = [p[0] + ((q[0] - p[0]) * rest) / l, p[1] + ((q[1] - p[1]) * rest) / l]; weg.push(p); l -= rest; rest = schritt; } rest -= l; }
  return weg;
}
