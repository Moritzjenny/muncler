// Sonderwünsche der Gäste: Was steht im Rezept, und hat der Teller, was gewünscht war?
// Der Browser zeigt damit beim Anrichten den Stand an, der Server urteilt damit beim Servieren. Beide rechnen genau gleich.
import { koerper, drehe, strahl, zuGross, braunVon, dreheZurueck, tiefe } from './form.js';
import { GERICHTE, WUNSCH } from './daten.js';

/** Das Rezept für diesen Gast: sein Gericht samt Änderungen durch Wunsch oder Motto (dann stehen die Teile bei ihm) */
export const rezept = (g) => (g.teile ? { ...GERICHTE[g.gericht], teile: g.teile } : GERICHTE[g.gericht]);

// ---------- Vorlagen zum Malen ----------
// Striche auf dem Teller, von der Küche aus gesehen: x nach rechts, z nach unten. Buchstaben stehen in einem Kasten von −1 bis 1 und −1.25 bis 1.25.
const BUCHSTABEN = {
  A: [[[-1, 1.25], [0, -1.25], [1, 1.25]], [[-0.55, 0.35], [0.55, 0.35]]],
  B: [[[0.3, -0.05], [-0.8, -0.05], [-0.8, 1.25], [0.4, 1.25], [0.95, 0.9], [0.95, 0.35], [0.3, -0.05], [0.8, -0.4], [0.8, -0.9], [0.3, -1.25], [-0.8, -1.25], [-0.8, -0.05]]],
  G: [[[0.9, -0.85], [0.3, -1.25], [-0.5, -1.2], [-1, -0.5], [-1, 0.5], [-0.5, 1.2], [0.4, 1.25], [1, 0.8], [1, 0.1], [0.2, 0.1]]],
  K: [[[-0.8, -1.25], [-0.8, 1.25]], [[0.9, -1.25], [-0.8, 0.1]], [[-0.2, -0.3], [0.95, 1.25]]],
  P: [[[-0.8, 1.25], [-0.8, -1.25], [0.3, -1.25], [0.9, -0.85], [0.9, -0.35], [0.3, 0.05], [-0.8, 0.05]]],
  S: [[[0.9, -0.9], [0.3, -1.25], [-0.5, -1.2], [-0.9, -0.75], [-0.5, -0.2], [0.5, 0.2], [0.9, 0.75], [0.5, 1.2], [-0.3, 1.25], [-0.9, 0.9]]],
  T: [[[-1, -1.25], [1, -1.25]], [[0, -1.25], [0, 1.25]]],
};
const herz = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * 2 * Math.PI; return [0.0083 * 16 * Math.sin(t) ** 3, -0.0083 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5)]; });
const mund = Array.from({ length: 13 }, (_, i) => { const w = ((24 + i * 11) * Math.PI) / 180; return [0.118 * Math.cos(w), -0.012 + 0.118 * Math.sin(w)]; });
const welle = Array.from({ length: 41 }, (_, i) => { const x = -0.15 + i * 0.0075; return [x, 0.034 * Math.sin((x + 0.15) * 31.4)]; });      // Chilbi: eine Schlangenlinie Senf quer über den Teller, anderthalb Wellen
const SCHRITT = 0.024;
function punkte(strich) { const aus = [[...strich[0]]]; let rest = SCHRITT; for (let i = 1; i < strich.length; i++) { const [ax, az] = strich[i - 1], [bx, bz] = strich[i], l = Math.hypot(bx - ax, bz - az); let s = rest; for (; s <= l; s += SCHRITT) aus.push([ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l]); rest = s - l; } return aus; }
const vorlagen = new Map();
/** Punkte, die bedeckt sein müssen: [x, z], bei Augen mit 1 dahinter (die müssen alle da sein). null: Für diesen Wunsch wird nichts gemalt */
export function vorlage(wunsch, zeichen) {
  const name = wunsch === 'monogramm' ? wunsch + zeichen : wunsch; if (vorlagen.has(name)) return vorlagen.get(name); let l = null;
  if (wunsch === 'herz') l = punkte(herz); else if (wunsch === 'welle') l = punkte(welle); else if (wunsch === 'gesicht') l = [[-0.076, -0.072, 1], [0.076, -0.072, 1], ...punkte(mund)]; else if (wunsch === 'monogramm') l = (BUCHSTABEN[zeichen] || BUCHSTABEN.A).flatMap((s) => punkte(s.map(([x, z]) => [x * 0.088, z * 0.102])));
  if (l) { const einzeln = []; for (const p of l) if (!einzeln.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < SCHRITT * 0.45)) einzeln.push(p); l = einzeln; } vorlagen.set(name, l); return l;
}
const imKlecks = (teller, x, z, mehr) => teller.sauce.some(([a, , c, r]) => Math.hypot(a / 1000 - x, c / 1000 - z) < r / 1000 + mehr);

// ---------- Umrisse von oben (berühren sich zwei Stücke?) ----------
function umriss(st) {
  const p = []; for (const f of koerper(st).flaechen) for (const e of f.p) { const q = drehe(st.q, e); p.push([q[0] + st.p[0], q[2] + st.p[2]]); } p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const halb = (l) => { const h = []; for (const c of l) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 1e-9) break; h.pop(); } h.push(c); } h.pop(); return h; }; return [...halb(p), ...halb(p.slice().reverse())];
}
/** Abstand zweier Umrisse: negativ, wenn sie sich überlappen */
function luft(a, b) { let best = -9; for (const [u, v] of [[a, b], [b, a]]) for (let i = 0; i < u.length; i++) { const p = u[i], q = u[(i + 1) % u.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l; let m = 9; for (const e of v) m = Math.min(m, (e[0] - p[0]) * nx + (e[1] - p[1]) * nz); if (m > best) best = m; } return best; }
/** Paare, die sich berühren: [[Stück, Stück], …] */
export function beruehren(teile) { const u = teile.map(umriss), l = []; for (let i = 0; i < teile.length; i++) for (let j = 0; j < i; j++) if (luft(u[i], u[j]) < WUNSCH.luft) l.push([teile[j], teile[i]]); return l; }
export const hoehe = (teile) => teile.reduce((m, st) => { for (const f of koerper(st).flaechen) for (const p of f.p) { const y = drehe(st.q, p)[1] + st.p[1]; if (y > m) m = y; } return m; }, 0);

/**
 * Ist der Wunsch erfüllt? { ok, text, punkte }: text sagt, wie weit man ist, punkte sind die Punkte der Vorlage [x, z, bedeckt].
 * saucenAnteil: so viel des Tellers sieht der Gast voller Sauce (aus sicht.js)
 */
export function pruefe(teller, g, saucenAnteil = 0) {
  const teile = teller.teile, W = WUNSCH;
  switch (g.wunsch) {
    case 'turm': { const h = hoehe(teile), soll = (GERICHTE[g.gericht].turm || 0.15) * (g.teile ? W.turmRiesen : 1); return { ok: h >= soll, text: `${Math.floor(h * 100)} von ${Math.ceil(soll * 100)} cm` }; }
    case 'abstand': { const n = beruehren(teile).length; return { ok: !n, text: n ? `${n === 1 ? 'ein Paar berührt' : n + ' Paare berühren'} sich` : 'alle allein' }; }
    case 'gruen': return { ok: teller.gruen.length >= W.gruen, text: `${teller.gruen.length} von ${W.gruen} Zweigen` };
    case 'see': return { ok: saucenAnteil >= W.see, text: `${Math.min(100, Math.round((saucenAnteil / W.see) * 100))} %` };
    case 'ohnesauce': return { ok: !teller.sauce.length, text: teller.sauce.length ? 'da ist Sauce!' : 'trocken' };
    case 'beides': { const zwei = teller.sauce.filter((k) => k[4]).length, eins = teller.sauce.length - zwei; return { ok: eins >= W.beides && zwei >= W.beides, text: eins >= W.beides && zwei >= W.beides ? 'beides drauf' : eins < W.beides && zwei < W.beides ? 'noch keines von beiden' : eins < W.beides ? 'der Senf fehlt' : 'der Ketchup fehlt' }; }      // Chilbi: aus beiden Flaschen
    case 'ohneerbsen': { const n = teile.filter((x) => x.z === 'erbse').length; return { ok: !n, text: n ? `${n} ${n === 1 ? 'Erbse liegt' : 'Erbsen liegen'} drauf!` : 'keine Erbse' }; }      // Mensa
    case 'doppelt': { const n = teile.filter((x) => x.z === 'stock').length; return { ok: n >= 2, text: `${Math.min(n, 2)} von 2 Kellen` }; }
    case 'ohnekaese': return { ok: !teller.gruen.length, text: teller.gruen.length ? 'da ist Käse!' : 'kein Käse' };
    // Goldener Ochsen: Die Rösti hat zwei Seiten, und es zählt die, die oben liegt. Das Apfelmus liegt auf den Magronen oder daneben auf dem Teller
    case 'hell': case 'dunkel': { const r = teile.find((x) => x.z === 'roesti'), hell = g.wunsch === 'hell'; if (!r) return { ok: false, text: 'keine Rösti da' }; const b = braunVon(r.b, dreheZurueck(r.q, [0, 1, 0])), [a, e] = W[g.wunsch]; return { ok: b >= a && b <= e, text: b < a ? (hell ? 'oben noch bleich' : 'oben zu hell: umdrehen?') : b > e ? (hell ? 'oben zu dunkel: umdrehen?' : 'oben verkohlt') : hell ? 'oben schön hell' : 'oben schön dunkel' }; }
    case 'drauf': case 'daneben': { const m = teile.filter((x) => x.z === 'apfelmus'), oben = m.filter((x) => x.p[1] - tiefe(x) > W.drauf).length, drauf = g.wunsch === 'drauf'; if (!m.length) return { ok: false, text: 'kein Apfelmus da' }; return drauf ? { ok: oben > 0, text: oben ? 'obendrauf' : 'das Mus liegt unten' } : { ok: !oben, text: oben ? 'das Mus liegt obendrauf' : 'schön daneben' }; }
    case 'fein': { const n = rezept(g).teile.reduce((a, t) => a + (t.stuecke > 1 ? teile.filter((x) => x.z === t.z && zuGross([x], t)).length : 0), 0); return { ok: !n, text: n ? `${n} ${n === 1 ? 'Stück ist' : 'Stücke sind'} zu gross` : 'alles winzig' }; }
  }
  const v0 = vorlage(g.wunsch, g.zeichen); if (!v0) return { ok: true, text: '' };
  // Ein Gesicht darf auch aus Gemüse sein, Herz und Monogramm nur aus Sauce (oder Petersilie)
  const belegt = (x, z) => imKlecks(teller, x, z, 0.011) || teller.gruen.some(([a, , c]) => Math.hypot(a / 1000 - x, c / 1000 - z) < 0.03) || (g.wunsch === 'gesicht' && teile.some((st) => strahl(st, [x, 1, z], [0, -1, 0])));
  // Der Teller ist rund: Das Bild darf in jede der vier Richtungen zeigen. So malt man es aufrecht, von welcher Seite man auch am Pass steht.
  // teller.dreh: die Richtung (in Vierteldrehungen), in der auf diesem Teller zu malen begonnen wurde. In ihr steht die Vorlage; fertig sein darf das Bild in jeder.
  const erst = Number.isInteger(teller.dreh) ? ((teller.dreh % 4) + 4) % 4 : 0; let best = null;
  for (let i = 0; i < 4; i++) {
    const r = (erst + i) % 4, c = [1, 0, -1, 0][r], s = [0, 1, 0, -1][r], v = r ? v0.map(([x, z, auge]) => [x * c + z * s, z * c - x * s, auge]) : v0;
    const p = v.map(([x, z, auge]) => [x, z, belegt(x, z), auge]), da = p.filter((q) => q[2]).length / p.length;
    // Alles zuzukleistern gilt nicht: Neben der Vorlage muss der Teller noch zu sehen sein
    let frei = 0, voll = 0; for (let x = -0.18; x <= 0.18; x += 0.036) for (let z = -0.18; z <= 0.18; z += 0.036) if (Math.hypot(x, z) < 0.2 && !v.some(([a, b]) => Math.hypot(a - x, b - z) < 0.046)) { frei++; if (imKlecks(teller, x, z, 0)) voll++; }
    const schmier = voll > frei * 0.4, e = { ok: da >= W.deckt && !schmier && p.every((q) => !q[3] || q[2]), text: schmier ? 'zu viel Sauce daneben' : `${Math.min(100, Math.round((da / W.deckt) * 100))} %`, punkte: p, dreh: r };
    if (e.ok || !best) best = e; if (e.ok) break;
  }
  return best;
}
