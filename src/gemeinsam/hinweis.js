// Was wäre als Nächstes sinnvoll? Daraus werden der goldene Pfeil und der Satz unten am Bildschirm.
// Die Prüfungen benutzen dasselbe, um ganze Abende automatisch durchzuspielen.
import { STATIONEN, PFANNEN, RAUM } from './grundriss.js';
import { GERICHTE, ZUTATEN, GAR } from './daten.js';
import { koerper } from './form.js';
import { aktionen, ortVon, istGanz } from './aktionen.js';

const PASS = ['pass1', 'pass2', 'pass3'], BRETT = ['brett1', 'brett2'];
const menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0);
const zuGross = (l, teil) => teil.stuecke > 1 && l.some((t) => koerper(t).anteil > Math.max(0.5, 1.9 / teil.stuecke));
export const istGar = (t, art) => (art === 'gekocht' ? t.k >= GAR.roh + 0.12 : t.k >= GAR.roh + 0.08);
const sauber = (h) => h?.art === 'teller' && !h.dreckig;

/** Alle Aufgaben, wichtigste zuerst: { ziel, a, text, was } */
export function aufgaben(z, sp) {
  const l = [], h = sp.hand, dazu = (ziel, a, text, was) => l.push({ ziel, a, text, was }), frei = (id) => !z.gef[id].wer || z.gef[id].wer === sp.id;
  if (z.phase !== 'abend') return l; if (h?.art === 'koch' || h?.art === 'gast') return l;
  const brand = [...PFANNEN, 'topf'].find((id) => z.gef[id].feuer > 0);
  if (brand) { if (h?.art === 'loescher') dazu(brand, 'loeschen', 'Löschen! Knopf gedrückt halten', 'feuer'); else if (!h && z.geraete.loescher) dazu('loescher', 'nehmen', 'Feuerlöscher holen!', 'feuer'); }
  if (h?.art === 'loescher' && !brand) dazu('loescher', 'zurueck', 'Löscher zurückhängen', 'weg');
  if (!h) for (const id of PFANNEN) { const g = z.gef[id]; if (frei(id) && !g.feuer && g.teile.some((t) => Math.max(...t.b) > 1.4)) dazu(id, 'nehmen', 'Schnell aus der Pfanne, da raucht es!', 'retten'); }
  const besuch = Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche'].includes(g.zustand));
  const imWeg = Object.values(z.pfuetzen).some((p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].z0) < 1.5);      // Pfütze vor der Schwingtür: da fällt jeder Teller
  if (besuch || (imWeg && (!h || h.art === 'mopp')) || (!h && Object.keys(z.boden).length > 2)) putzen(z, sp, dazu, imWeg && !besuch);
  if (h?.art === 'hummer') dazu('becken', 'zurueck', 'Hummer zurück ins Becken', 'hummer');
  const gaeste = Object.values(z.gaeste), will = gaeste.filter((g) => g.zustand === 'bestellen').sort((a, b) => a.geduld - b.geduld), wartet = gaeste.filter((g) => g.zustand === 'wartet').sort((a, b) => (a.seit || 0) - (b.seit || 0));
  const nr = (g) => STATIONEN[g.tisch].nr, aufnehmen = () => { for (const g of will) dazu(g.tisch, 'bestellung', `Bestellung an Tisch ${nr(g)} aufnehmen`, 'bestellung'); };
  const eilig = will.some((g) => g.geduld < g.geduldMax * 0.55); if (!wartet.length || (eilig && !h)) aufnehmen();
  if (h?.art === 'teller' && h.dreckig) dazu('spuele', 'abstellen', 'Schmutzige Teller in die Spüle', 'abwasch');
  if (!h && z.stapel < 1) abwasch(z, dazu, frei);
  // Was andere gerade in der Hand oder in Arbeit haben, muss niemand nochmals holen
  const andere = Object.values(z.sp).filter((s) => s.da && s.id !== sp.id), kx = { belegt: new Set(), pool: [], teller: [] };
  for (const s of andere) { if (s.hand?.art === 'stuecke') kx.pool.push(...new Set(s.hand.teile.map((t) => t.z))); if (s.hand?.art === 'teller' && !s.hand.dreckig) kx.teller.push(s.hand); }
  for (const id in z.gef) { const g = z.gef[id]; if (!frei(id)) { if (g.teller) kx.teller.push(g.teller); else if (g.teile?.length) kx.pool.push(...new Set(g.teile.map((t) => t.z))); } }
  for (const g of wartet) bestellung(z, sp, g, dazu, frei, kx);
  if (wartet.length && !(eilig && !h)) aufnehmen();
  if (!h) abwasch(z, dazu, frei); if (!besuch) putzen(z, sp, dazu);
  if (h?.art === 'scherben') dazu('muell', 'weg', 'Scherben in den Müll', 'weg');
  if (h?.art === 'stuecke' && wartet.length) { if (istGanz(h)) dazu(h.teile[0].z === 'steak' ? 'kuehlschrank' : h.teile[0].z, 'zurueck', 'Das braucht gerade niemand: zurücklegen', 'weg'); else dazu('muell', 'weg', 'Das braucht niemand mehr: in den Müll', 'weg'); }
  if (h?.art === 'mopp' && !Object.keys(z.pfuetzen).length) dazu('mopp', 'zurueck', 'Mopp zurückhängen', 'weg'); if (h?.art === 'wein') dazu('wein', 'zurueck', 'Wein zurückstellen', 'weg');
  if (sauber(h)) { const p = PASS.find((id) => !z.gef[id].teller && frei(id)); if (p) dazu(p, 'abstellen', 'Teller zum Anrichten abstellen', 'teller'); else if (!h.teile.length) dazu('teller', 'zurueck', 'Teller zurückstellen', 'weg'); }
  return l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a));
}
function abwasch(z, dazu, frei) { for (const id in z.tische) if (z.tische[id].dreckig && !z.tische[id].gast) dazu(id, 'abraeumen', `Tisch ${STATIONEN[id].nr} abräumen`, 'abwasch'); if (z.gef.spuele.schmutzig > 0 && frei('spuele')) dazu('spuele', 'mini', 'Teller abwaschen', 'abwasch'); }
function putzen(z, sp, dazu, nass) {
  const h = sp.hand, wischen = () => { const l = Object.values(z.pfuetzen), weit = (p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].z0) + (p.raum === sp.raum ? 0 : 1), p = l.sort((a, b) => weit(a) - weit(b))[0]; if (p) { if (h?.art === 'mopp') dazu('p:' + p.id, 'wischen', 'Pfütze aufwischen', 'putzen'); else if (!h && z.geraete.mopp) dazu('mopp', 'nehmen', 'Mopp holen, da ist es rutschig', 'putzen'); } };
  if (nass) { wischen(); return; }
  for (const b of Object.values(z.boden)) if (b.raum === sp.raum && !h) dazu('b:' + b.id, 'aufheben', b.ding.art === 'scherben' ? 'Scherben aufheben' : 'Vom Boden aufheben (5-Sekunden-Regel)', 'putzen');
  if (z.hummer.los && !h && z.hummer.raum === sp.raum) dazu('h', 'fangen', 'Hummer einfangen!', 'hummer'); wischen();
}
function bestellung(z, sp, g, dazu, frei, kx) {
  const r = GERICHTE[g.gericht], h = sp.hand, hat = (t, teil) => menge(t.teile.filter((x) => x.z === teil.z)) >= 0.35, punkte = (t) => (t.teile.some((x) => !r.teile.some((y) => y.z === x.z)) ? -9 : r.teile.filter((x) => hat(t, x)).length);
  const bereit = kx.teller.findIndex((t) => r.teile.every((x) => hat(t, x)) && punkte(t) > 0); if (bereit >= 0) { kx.teller.splice(bereit, 1); return; }      // ein anderer bringt ihn schon
  const teller = [...(sauber(h) && !kx.belegt.has('hand') ? [{ wo: 'hand', t: h }] : []), ...PASS.filter((id) => z.gef[id].teller && frei(id) && !kx.belegt.has(id)).map((id) => ({ wo: id, t: z.gef[id].teller }))].filter((x) => punkte(x.t) >= 0).sort((a, b) => punkte(b.t) - punkte(a.t)), best = teller[0];
  if (best) kx.belegt.add(best.wo); const halb = !best && kx.teller.findIndex((t) => punkte(t) > 0), fremd = halb >= 0 && halb !== false ? kx.teller.splice(halb, 1)[0] : null, offen = r.teile.filter((x) => !(best && hat(best.t, x)) && !(fremd && hat(fremd, x)));
  const passFrei = PASS.find((id) => !z.gef[id].teller && frei(id)), T = STATIONEN[g.tisch].nr, N = (x) => ZUTATEN[x.z].name, leg = (b) => !z.gef[b].teile.length;
  if (!offen.length) {
    if (!best) return;
    if (best.wo === 'hand') { if (best.t.fertig || !passFrei) dazu(g.tisch, 'servieren', `Servieren an Tisch ${T}`, 'servieren'); else dazu(passFrei, 'abstellen', 'Teller zum Anrichten abstellen', 'teller'); } else if (!h) { if (best.t.fertig) dazu(best.wo, 'nehmen', 'Fertigen Teller nehmen', 'teller'); else dazu(best.wo, 'mini', r.sauce ? 'Anrichten: Sauce drüber, Pannen verstecken' : 'Anrichten: Pannen verstecken', 'anrichten'); }
    return;
  }
  const inHand = best?.wo === 'hand', spaeter = [];
  for (const teil of offen) {
    const in_ = (id) => z.gef[id].teile.filter((x) => x.z === teil.z), kocher = teil.art === 'gekocht' ? ['topf'] : teil.art === 'gebraten' ? PFANNEN : [], hand = h?.art === 'stuecke' && !kx.belegt.has('stuecke' + teil.z) ? h.teile.filter((x) => x.z === teil.z) : [];
    if (hand.length && menge(hand) >= 0.2) {
      kx.belegt.add('stuecke' + teil.z); const roh = teil.art === 'roh', gar = roh ? !zuGross(hand, teil) : hand.every((x) => istGar(x, teil.art)) || Math.max(...hand.flatMap((x) => x.b)) > 1.3, b = BRETT.find((id) => frei(id) && leg(id)) || BRETT.find((id) => frei(id));
      if (gar) { if (best && !inHand) dazu(best.wo, 'auflegen', `${N(teil)} auf den Teller`, 'teller'); else if (b) dazu(b, 'ablegen', `${N(teil)} kurz aufs Brett legen`, 'ablegen'); } else if (zuGross(hand, teil)) { if (b) dazu(b, 'ablegen', `${N(teil)} aufs Brett`, 'ablegen'); } else { const k = kocher.find((id) => frei(id) && leg(id) && !z.gef[id].feuer) || kocher.find((id) => frei(id) && !z.gef[id].feuer); if (k) dazu(k, 'ablegen', teil.art === 'gekocht' ? `${N(teil)} in den Topf` : `${N(teil)} in die Pfanne`, 'ablegen'); else if (b) dazu(b, 'ablegen', `${N(teil)} aufs Brett legen`, 'ablegen'); }
      continue;
    }
    const pi = kx.pool.indexOf(teil.z); if (pi >= 0) { kx.pool.splice(pi, 1); continue; }
    const da = kocher.find((id) => frei(id) && !kx.belegt.has(id + teil.z) && !z.gef[id].feuer && menge(in_(id)) >= 0.35), brett = BRETT.find((id) => frei(id) && !kx.belegt.has(id + teil.z) && menge(in_(id)) >= 0.35);
    const nur = (wo) => (z.gef[wo].teile.some((t) => t.z !== teil.z && !offen.some((o) => o.z === t.z && o.art === teil.art)) ? ':' + teil.z : '');      // liegt Fremdes dabei, nur das Richtige nehmen
    const holen = (wo) => { if (sauber(h) && inHand) dazu(wo, 'auflegen' + nur(wo), `${N(teil)} auf den Teller`, 'teller'); else if (!h) { if (best) dazu(wo, 'nehmen' + nur(wo), `${N(teil)} nehmen`, 'nehmen'); else if (!fremd) dazu('teller', 'nehmen', 'Teller holen', 'teller'); } };
    const ablegen = () => { if (sauber(h) && passFrei) dazu(passFrei, 'abstellen', 'Teller abstellen, Hände frei machen', 'teller'); };
    if (da) { kx.belegt.add(da + teil.z); const l = in_(da); if (l.every((x) => istGar(x, teil.art))) holen(da); else if (!h) dazu(da, 'mini', teil.art === 'gekocht' ? 'Umrühren, bis alles gar ist' : `${N(teil)} braten: wenden, nicht verbrennen`, 'kochen'); else ablegen(); continue; }
    if (brett) { kx.belegt.add(brett + teil.z); const l = in_(brett); if (zuGross(l, teil)) { if (!h) dazu(brett, 'mini', `${N(teil)} in ${teil.stuecke} Stücke schneiden`, 'schneiden'); else ablegen(); } else if (teil.art === 'roh' || l.every((x) => istGar(x, teil.art) || Math.max(...x.b) > 1.3)) holen(brett); else if (!h) dazu(brett, 'nehmen' + nur(brett), `${N(teil)} nehmen`, 'nehmen'); else ablegen(); continue; }
    if (!h) spaeter.push(() => dazu(teil.z === 'steak' ? 'kuehlschrank' : teil.z, 'nehmen', teil.z === 'steak' ? 'Steak aus dem Kühlschrank holen' : `${N(teil)} holen`, 'holen')); else ablegen();
  }
  spaeter.forEach((f) => f());
}
const weit = (z, s, ziel) => { const o = ortVon(z, ziel); return o ? Math.hypot(o.x - s.x, o.z - s.z) + (o.raum !== s.raum ? 6 : 0) : 2; };
/** Die passende Aufgabe für diesen Spieler. Bei mehreren Köchen bekommt jede Aufgabe, wer am nächsten steht. */
export function hinweis(z, sp) {
  const da = Object.values(z.sp).filter((s) => s.da && !s.traeger).map((s) => (s.id === sp.id ? sp : s)), weg = new Set(), frei = [];
  for (const s of da) { if (s.mini) { weg.add(s.mini); continue; } if (!s.hand) { frei.push({ s, l: aufgaben(z, s) }); continue; } const x = aufgaben(z, s)[0]; if (s.id === sp.id) return x || null; if (x && !x.ziel.startsWith('pass')) weg.add(x.ziel); }
  while (frei.length) {
    let best = null; for (const f of frei) { const i = f.l.findIndex((t) => !weg.has(t.ziel)); if (i < 0) continue; const d = weit(z, f.s, f.l[i].ziel) + i * 0.5; if (!best || d < best.d) best = { f, x: f.l[i], d }; }
    if (!best) return null; if (best.f.s.id === sp.id) return best.x; weg.add(best.x.ziel); frei.splice(frei.indexOf(best.f), 1);
  }
  return null;
}
