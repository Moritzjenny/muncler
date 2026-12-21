// Was wäre als Nächstes sinnvoll? Daraus werden der goldene Pfeil und der Satz unten am Bildschirm.
// Die Prüfungen benutzen dasselbe, um ganze Abende automatisch durchzuspielen.
//
// Zwei Grundsätze, damit sich Hinweise nie gegenseitig aufheben:
// 1. planen() teilt Teller und Portionen den Bestellungen zu, und zwar für alle Köche gleich, egal wer gerade was trägt.
// 2. «Nimm das» heisst es nur, wenn klar ist, wohin damit (wohin() beantwortet beides).
import { STATIONEN, PFANNEN, RAUM, PLAN, amOrt } from './grundriss.js';
import { ZUTATEN, GAR, HERD, WUENSCHE, WEIN, GERAET, KAFFEE } from './daten.js';
import { koerper, braunVon, dreheZurueck, zuGross } from './form.js';
import { rezept } from './wuensche.js';
import { aktionen, ortVon, istGanz, passt, MAX_TEILE, hatGeraet, spuelerFrei, steht, kaffeeVoll } from './aktionen.js';
import { regeln } from './orte/index.js';

// Was zum Kochen bereitsteht, hängt vom Ort und vom Abend ab (PLAN in grundriss.js). Gekaufte Geräte zählen mit: Die Fritteuse ist ein
// weiterer Herd (brät von selbst), aus der Schneidemaschine nimmt man Geschnittenes wie vom Brett
const fritteusen = (z) => PLAN.FRITTEUSEN.filter((id) => steht(z, id)), hitze = (z) => [...PFANNEN, ...PLAN.TOEPFE, ...fritteusen(z)], brater = (z) => [...PFANNEN, ...fritteusen(z)];
const bretter = (z) => (STATIONEN.schneider && steht(z, 'schneider') ? [...PLAN.BRETTER, 'schneider'] : PLAN.BRETTER), istFritteuse = (id) => STATIONEN[id]?.art === 'fritteuse', istTopf = (id) => STATIONEN[id]?.art === 'topf';
const schiene = (z) => regeln(z.ort).ausgabe === 'schiene';
const menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0), von = (l, z) => l.filter((t) => t.z === z), sorten = (l) => [...new Set(l.map((t) => t.z))], N = (z) => ZUTATEN[z].name;
export const istGar = (t, art) => (art === 'gekocht' ? t.k >= GAR.roh + 0.12 : t.k >= GAR.roh + 0.08);
/** Beim Braten, für jedes Stück: warten, wenden (Unterseite golden), eilt (gleich schwarz), gut (gar und braun, raus damit), schwarz */
export function bratStand(t) {
  const unten = braunVon(t.b, dreheZurueck(t.q, [0, -1, 0])), braun = Math.max(...t.b);
  if (unten > GAR.verbrannt) return 'schwarz'; if (unten > GAR.eilt) return 'eilt';
  if (istGar(t, 'gebraten') && braun > GAR.wenden) return 'gut'; return unten > GAR.wenden ? 'wenden' : 'warten';
}
/** Alles gar (oder ohnehin schwarz): Es gibt keinen Grund mehr, etwas auf dem Herd zu lassen */
export const allesGar = (l, art) => l.length > 0 && l.every((t) => istGar(t, art) || Math.max(...t.b) > GAR.verbrannt);
const schwarz = (l) => l.some((t) => Math.max(...t.b) > 1.3), sauber = (h) => h?.art === 'teller' && !h.dreckig;
/** Darf das so auf den Teller? (Verbranntes auch: dafür gibt es Sauce.) */
const bereit = (l, teil) => (teil.art === 'roh' ? !zuGross(l, teil) : l.every((t) => istGar(t, teil.art)) || schwarz(l));
const herde = (teil, z) => (teil.art === 'gekocht' ? PLAN.TOEPFE : teil.art !== 'gebraten' ? [] : ZUTATEN[teil.z].fleisch ? PFANNEN : [...fritteusen(z), ...PFANNEN]);

// ---------- Der Plan: was gehört zu welcher Bestellung? ----------
export function planen(z) {
  amOrt(z.ort);
  const koeche = Object.values(z.sp).filter((s) => s.da), best = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').sort((a, b) => (a.seit || 0) - (b.seit || 0)).map((g) => ({ g, r: rezept(g), teller: null, offen: [] }));
  // Teller: die vollsten zuerst, bei gleich vollen zählt, wer länger wartet
  const hat = (t, teil) => menge(von(t.teile, teil.z)) >= 0.35, wert = (t, r) => { if (t.teile.some((x) => !r.teile.some((y) => y.z === x.z))) return -1; const da = r.teile.filter((x) => hat(t, x)), n = da.length; return (n === r.teile.length ? 9 : n) + (0.4 * da.filter((x) => bereit(von(t.teile, x.z), x)).length) / r.teile.length; };      // steht dieselbe Zutat in zwei Bestellungen (Steak Nature und Tatar), gehört der Teller zu der, für die sie richtig zubereitet ist
  const teller = [...PLAN.PASS.filter((id) => z.gef[id].teller).map((id) => ({ wo: id, wer: z.gef[id].wer, t: z.gef[id].teller })), ...koeche.filter((s) => sauber(s.hand)).map((s) => ({ wo: 'hand', wer: s.id, t: s.hand }))];
  const paare = teller.flatMap((p, j) => best.map((b, i) => ({ p, b, i, j, w: wert(p.t, b.r) + (p.t.fuer === b.g.id ? 0.5 : 0) }))).filter((x) => x.w >= 0).sort((a, b) => b.w - a.w || a.i - b.i || a.j - b.j);
  for (const { p, b } of paare) if (!p.b && !b.teller) { p.b = b; b.teller = p; }
  // Portionen: was auf Herd, Brett und in Händen ist. Jede Bestellung nimmt sich die, die am weitesten ist.
  const quellen = [], quelle = (wo, wer, l) => { for (const x of sorten(l)) { const t = von(l, x), m = menge(t); if (m >= (wo === 'hand' ? 0.2 : 0.35)) quellen.push({ wo, wer, z: x, l: t, n: Math.max(1, Math.round(m)) }); } };
  for (const id of hitze(z)) if (!z.gef[id].feuer) quelle(id, z.gef[id].wer, z.gef[id].teile); for (const s of koeche) if (s.hand?.art === 'stuecke') quelle('hand', s.id, s.hand.teile); for (const id of bretter(z)) quelle(id, z.gef[id].wer, z.gef[id].teile);
  const rang = (q, teil) => { const herd = hitze(z).includes(q.wo); if (herd && !herde(teil, z).includes(q.wo)) return -1; if (bereit(q.l, teil)) return herd ? 6 : 5; return herd ? 4 : q.wo === 'hand' ? 3 : zuGross(q.l, teil) ? 1 : 2; };
  for (const b of best) for (const teil of b.r.teile) {
    if (b.teller && hat(b.teller.t, teil)) continue; let q = null, w = -1; for (const x of quellen) if (x.z === teil.z && x.n > 0) { const v = rang(x, teil); if (v > w) { w = v; q = x; } }
    if (q) q.n--; b.offen.push({ teil, q });
  }
  return { best, teller };
}

// ---------- Aufgaben ----------
/** Alle Aufgaben, wichtigste zuerst: { ziel, a, text, was } */
export function aufgaben(z, sp, plan = planen(z)) {
  const l = [], h = sp.hand, dazu = (ziel, a, text, was) => l.push({ ziel, a, text, was }), frei = (id) => !z.gef[id].wer || z.gef[id].wer === sp.id;
  if (z.phase !== 'abend') return l; if (h?.art === 'koch' || h?.art === 'gast') return l;
  const brand = hitze(z).find((id) => z.gef[id].feuer > 0);
  if (brand) { if (h?.art === 'loescher') dazu(brand, 'loeschen', 'Löschen! Knopf gedrückt halten', 'feuer'); else if (!h && z.geraete.loescher) dazu('loescher', 'nehmen', 'Feuerlöscher holen!', 'feuer'); }
  if (h?.art === 'loescher' && !brand) dazu('loescher', 'zurueck', 'Löscher zurückhängen', 'weg');
  if (!h) for (const id of brater(z)) { const g = z.gef[id], s = sorten(g.teile), heiss = s.filter((x) => von(g.teile, x).some((t) => Math.max(...t.b) > 1.4)), wo = istFritteuse(id) ? 'Fritteuse' : 'Pfanne'; if (frei(id) && !g.feuer && heiss.length) dazu(id, heiss.length < s.length ? 'nehmen:' + heiss[0] : 'nehmen', g.hitze ? `Schnell aus der ${wo}, da raucht es!` : `Verkohltes aus der ${wo} nehmen`, 'retten'); }
  // Kaffee (Raststätte): Die Maschine füllt die Tasse von selbst. Ist sie voll, muss sie weg, sonst läuft sie über. Bestellt hat ihn, wer an der Durchreiche steht
  const R = regeln(z.ort), maschine = R.getraenk === 'kaffee' && steht(z, 'kaffee') ? z.gef.kaffee : null, kaffee = !maschine ? [] : Object.values(z.gaeste).filter((g) => g.durst && !g.glas && g.platz && ['wartet', 'schaut'].includes(g.zustand)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  if (maschine && !h && maschine.tasse && kaffeeVoll(maschine, z.t) >= KAFFEE.gut[0]) dazu('kaffee', 'nehmen', 'Der Kaffee ist durch: Tasse nehmen, bevor sie überläuft', 'retten');
  if (h?.art === 'kaffee') { if (kaffee.length) dazu(kaffee[0].platz, 'kaffee', `Kaffee für ${kaffee[0].name} hinstellen`, 'wein'); else dazu('kaffee', 'trinken', 'Den Kaffee will niemand mehr: selber trinken', 'weg'); }
  const besuch = Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche'].includes(g.zustand));
  const imWeg = Object.values(z.pfuetzen).some((p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) < 1.5);      // Pfütze vor der Schwingtür: da fällt jeder Teller
  if (besuch || (imWeg && (!h || h.art === 'mopp')) || (!h && Object.keys(z.boden).length > 2)) putzen(z, sp, dazu, imWeg && !besuch);
  if (h?.art === 'hummer') dazu('becken', 'zurueck', 'Hummer zurück ins Becken', 'hummer');
  const will = Object.values(z.gaeste).filter((g) => g.zustand === 'bestellen').sort((a, b) => a.geduld - b.geduld), wartet = plan.best.length;
  const aufnehmen = () => { for (const g of will) dazu(g.tisch, 'bestellung', `Bestellung an Tisch ${STATIONEN[g.tisch].nr} aufnehmen`, 'bestellung'); };
  const eilig = will.some((g) => g.geduld < g.geduldMax * 0.55); if (!wartet || (eilig && !h)) aufnehmen();
  if (h?.art === 'teller' && h.dreckig) dazu('spuele', 'abstellen', spuelerFrei(z, h.anzahl || 1) ? 'Schmutzige Teller in den Geschirrspüler' : 'Schmutzige Teller in die Spüle', 'abwasch');
  // Wein: wer ihn bestellt hat und noch kein Glas hat. Mit der Flasche in der Hand gleich hin. Holen: wer ohnehin im Saal steht, sofort (der Wagen steht dort, und ein Glas schenkt dem Gast Geduld),
  // aus der Küche erst, wenn dort nichts drängt. Nie eine zweite Flasche, solange ein Kollege eine trägt, und nie mit einem Rest, der nur einen Fingerhut gibt
  const durst = !R.wein ? [] : Object.values(z.gaeste).filter((g) => g.durst && !g.glas && ['wartet', 'isst'].includes(g.zustand) && (!z.tische[g.tisch].wer || z.tische[g.tisch].wer === sp.id)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  const genug = (d) => d?.art === 'wein' && d.rest >= WEIN.gut[0], traegt = Object.values(z.sp).some((s) => s.da && s.id !== sp.id && genug(s.hand)), gleich = R.wein && Object.values(z.gaeste).some((g) => g.durst && !g.glas && g.zustand === 'schaut');
  const weinHolen = () => { if (!h && durst.length && !traegt) dazu('wein', 'nehmen', `Wein für Tisch ${STATIONEN[durst[0].tisch].nr} holen`, 'wein'); };
  if (genug(h)) for (const g of durst) dazu(g.tisch, 'wein', `Wein einschenken an Tisch ${STATIONEN[g.tisch].nr}`, 'wein');
  if (sp.raum === 's') weinHolen();
  if (maschine && !h && !maschine.tasse && kaffee.length > Object.values(z.sp).filter((s) => s.da && s.hand?.art === 'kaffee').length) dazu('kaffee', 'starten', `Kaffee für ${kaffee[0].name} machen`, 'wein');
  if (!h && z.stapel < 1) abwasch(z, dazu, frei);
  if (h?.art === 'stuecke') { const w = wohin(z, plan, h.teile, frei, sp.id); if (w) dazu(...w); } else if (sauber(h)) mitTeller(z, sp, plan, dazu, frei); else if (!h) kochen(z, plan, dazu, frei);
  if (wartet && !(eilig && !h)) aufnehmen();
  if (sp.raum !== 's') weinHolen();
  if (!h) abwasch(z, dazu, frei); if (!besuch) putzen(z, sp, dazu);
  if (h?.art === 'scherben') dazu('muell', 'weg', 'Scherben in den Müll', 'weg');
  if (h?.art === 'stuecke' && wartet) { if (istGanz(h)) dazu(PLAN.VORRAT[h.teile[0].z], 'zurueck', 'Das braucht gerade niemand: zurücklegen', 'weg'); else dazu('muell', 'weg', 'Das braucht niemand mehr: in den Müll', 'weg'); }
  if (h?.art === 'mopp' && !Object.keys(z.pfuetzen).length) dazu('mopp', 'zurueck', 'Mopp zurückhängen', 'weg'); if (h?.art === 'wein' && !(genug(h) && gleich)) dazu('wein', 'zurueck', genug(h) ? 'Wein zurückstellen' : h.rest > 0 ? 'Flasche fast leer: zurück zum Weinwagen' : 'Leere Flasche zurück zum Weinwagen', 'weg');      // schaut der durstige Gast gerade auf seinen Teller, wartet man kurz daneben
  return l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a));
}
function abwasch(z, dazu, frei) { for (const id in z.tische) if (z.tische[id].dreckig && !z.tische[id].gast) dazu(id, 'abraeumen', `Tisch ${STATIONEN[id].nr} abräumen`, 'abwasch'); if (z.gef.spuele.sauber > 0 && frei('spuele')) dazu('spuele', 'ausraeumen', 'Geschirrspüler ausräumen', 'abwasch'); if (z.gef.spuele.schmutzig > 0 && frei('spuele')) dazu('spuele', 'mini', 'Teller abwaschen', 'abwasch'); }
function putzen(z, sp, dazu, nass) {
  const h = sp.hand, wischen = () => { const l = Object.values(z.pfuetzen), weit = (p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) + (p.raum === sp.raum ? 0 : 1), p = l.sort((a, b) => weit(a) - weit(b))[0]; if (p) { if (h?.art === 'mopp') dazu('p:' + p.id, 'wischen', 'Pfütze aufwischen', 'putzen'); else if (!h && z.geraete.mopp) dazu('mopp', 'nehmen', 'Mopp holen, da ist es rutschig', 'putzen'); } };
  if (nass) { wischen(); return; }
  for (const b of Object.values(z.boden)) if (b.raum === sp.raum && !h) dazu('b:' + b.id, 'aufheben', b.ding.art === 'scherben' ? 'Scherben aufheben' : 'Vom Boden aufheben (5-Sekunden-Regel)', 'putzen');
  if (z.hummer.los && !h && z.hummer.raum === sp.raum) dazu('h', 'fangen', 'Hummer einfangen!', 'hummer'); wischen();
}

/** Ein freier Platz zum Anrichten. lieber: dieser, wenn er frei ist (an der Schiene der, vor dem der Gast steht) */
const passFrei = (z, frei, lieber) => (lieber && !z.gef[lieber].teller && frei(lieber) ? lieber : PLAN.PASS.find((id) => !z.gef[id].teller && frei(id)));
const platz = (z, frei, n) => { const l = PLAN.BRETTER.filter((id) => frei(id) && (!z.gef[id].teile.length || z.gef[id].teile.length + n < MAX_TEILE - 3)); return l.find((id) => !z.gef[id].teile.length) || l[0]; };
const herdFrei = (z, frei, teil, l) => { const k = herde(teil, z).filter((id) => !istFritteuse(id) || z.gef[id].teile.length + l.length <= GERAET.fritteuse.platz).filter((id) => frei(id) && !z.gef[id].feuer && passt(z.gef[id].teile, l)); return k.find((id) => !z.gef[id].teile.length) || k[0]; };
const amPass = (b, frei) => b.teller && b.teller.wo !== 'hand' && frei(b.teller.wo);

/** Wohin mit diesen Stücken? [ziel, a, text, was] oder null, wenn sie gerade niemand braucht. */
function wohin(z, plan, l, frei, wer) {
  const s = sorten(l), teil = (b, x) => b.r.teile.find((y) => y.z === x), offen = (b, x) => b.offen.find((o) => o.teil.z === x);
  const fertig = plan.best.find((b) => amPass(b, frei) && s.every((x) => teil(b, x) && bereit(von(l, x), teil(b, x))) && s.some((x) => offen(b, x)) && passt(b.teller.t.teile, l));
  if (fertig) return [fertig.teller.wo, 'auflegen', `${N(s[0])} auf den Teller`, 'teller'];
  // Noch kein Teller für diese Bestellung: gleich am Stapel einen nehmen und alles darauf legen
  const neu = z.stapel > 0 && plan.best.find((b) => !b.teller && s.every((x) => teil(b, x) && bereit(von(l, x), teil(b, x))) && s.some((x) => { const o = offen(b, x); return o && (!o.q || (o.q.wo === 'hand' && o.q.wer === wer)); }));
  if (neu) return ['teller', 'auflegen', `${N(s[0])} auf einen Teller`, 'teller'];
  // Für wen ist es gedacht? Für die Bestellung, der es der Plan gibt. Andere, die noch nichts Besseres haben, kommen erst dran, wenn dort kein Herd frei ist.
  // (Will ein anderer Gast dieselbe Zutat kleiner, darf das hier nicht stören: Sonst heisst es abwechselnd «nehmen» und «aufs Brett».)
  const alle = plan.best.flatMap((b) => b.offen.filter((o) => s.includes(o.teil.z)).map((o) => ({ ...o, l: von(l, o.teil.z) }))), meine = alle.filter((o) => o.q?.wo === 'hand' && o.q.wer === wer), auch = alle.filter((o) => !meine.includes(o) && (!o.q || bretter(z).includes(o.q.wo)));
  const brett = platz(z, frei, l.length), fuer = meine.length ? meine : auch, gross = fuer.find((o) => zuGross(o.l, o.teil)); if (!fuer.length || s.every((x) => ZUTATEN[x].fertig)) return null;      // was fertig aus der Schale kommt, legt niemand aufs Brett
  if (gross && hatGeraet(z, 'schneider') && frei('schneider') && !z.gef.schneider.teile.length && l.length <= GERAET.schneider.platz) return ['schneider', 'ablegen', `${N(gross.teil.z)} in die Schneidemaschine`, 'ablegen'];
  if (gross && brett) return [brett, 'ablegen', `${N(gross.teil.z)} aufs Brett`, 'ablegen'];
  if (!schwarz(l) && !fuer.every((o) => bereit(o.l, o.teil))) for (const o of [...fuer, ...auch.filter((o) => !zuGross(o.l, o.teil))]) if (o.teil.art !== 'roh' && !bereit(o.l, o.teil)) { const k = herdFrei(z, frei, o.teil, l); if (k) return [k, 'ablegen', `${N(o.teil.z)} ${istTopf(k) ? 'in den Topf' : istFritteuse(k) ? 'in die Fritteuse' : 'in die Pfanne'}`, 'ablegen']; }
  return brett ? [brett, 'ablegen', `${N(s[0])} kurz aufs Brett legen`, 'ablegen'] : null;
}
/** Mit einem sauberen Teller in der Hand */
function mitTeller(z, sp, plan, dazu, frei) {
  const h = sp.hand, b = plan.teller.find((x) => x.wo === 'hand' && x.wer === sp.id)?.b, p = passFrei(z, frei, schiene(z) && b?.g.platz);
  if (b && !b.offen.length) { if (!h.fertig && p) dazu(p, 'abstellen', 'Teller zum Anrichten abstellen', 'teller'); else if (schiene(z)) dazu(b.g.platz, 'reichen', `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(b.g.tisch, 'servieren', `Servieren an Tisch ${STATIONEN[b.g.tisch].nr}`, 'servieren'); return; }
  if (b) for (const { teil, q } of b.offen) if (q && q.wo !== 'hand' && frei(q.wo) && bereit(q.l, teil)) dazu(q.wo, 'auflegen' + nur(z, q, b, true), `${N(teil.z)} auf den Teller`, 'teller');
  if (p) dazu(p, 'abstellen', 'Teller abstellen, Hände frei machen', 'teller'); else if (!h.teile.length) dazu('teller', 'zurueck', 'Teller zurückstellen', 'weg'); else if (plan.best.length) dazu('muell', 'weg', 'Teller leeren, den braucht niemand mehr', 'weg');
}
/** Alles nehmen, wenn alles dort zur Bestellung passt, sonst nur die eine Sorte */
const nur = (z, q, b, fertig) => (sorten(z.gef[q.wo].teile).every((x) => { const o = b.offen.find((y) => y.teil.z === x), l = von(z.gef[q.wo].teile, x), art = b.offen.find((y) => y.teil.z === q.z).teil.art; return o && o.teil.art === art && bereit(l, o.teil) === fertig && (fertig || !zuGross(l, o.teil)); }) ? '' : ':' + q.z);
/** Mit leeren Händen: kochen */
function kochen(z, plan, dazu, frei) {
  const fertig = (o) => o.q && o.q.wo !== 'hand' && frei(o.q.wo) && bereit(o.q.l, o.teil), ohne = plan.best.find((b) => !b.teller), spaeter = [], zuletzt = [];
  const tellerHolen = () => { if (passFrei(z, frei) || ohne?.offen.some(fertig)) dazu('teller', 'nehmen', 'Teller holen', 'teller'); };
  const holen = (b, o) => { if (amPass(b, frei)) dazu(o.q.wo, 'nehmen' + nur(z, o.q, b, true), `${N(o.teil.z)} nehmen`, 'nehmen'); else if (!b.teller) tellerHolen(); };
  for (const id of PLAN.TOEPFE) if (z.gef[id].teile.length && z.gef[id].ruhe > HERD.ueberkochen * 0.62 && frei(id)) dazu(id, 'mini', 'Umrühren, sonst kocht es über!', 'kochen');
  for (const b of plan.best) for (const o of b.offen) if (fertig(o) && brater(z).includes(o.q.wo)) holen(b, o);      // Gares in der Pfanne wartet nicht
  for (const b of plan.best) {
    if (!b.offen.length) { if (!amPass(b, frei)) continue; if (b.teller.t.fertig) { if (b.teller.wo === b.g.platz) dazu(b.teller.wo, 'reichen', `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(b.teller.wo, 'nehmen', 'Fertigen Teller nehmen', 'teller'); } else dazu(b.teller.wo, 'mini', b.g.wunsch ? `Anrichten: ${WUENSCHE[b.g.wunsch].tu}` : b.r.sauce ? 'Anrichten: Sauce drüber, Pannen verstecken' : 'Anrichten: Pannen verstecken', 'anrichten'); continue; }
    for (const o of b.offen) {
      const { teil, q } = o; if (!q && ZUTATEN[teil.z].fertig) { if (amPass(b, frei)) spaeter.push(() => dazu(PLAN.VORRAT[teil.z], 'nehmen', `${N(teil.z)} holen`, 'holen')); else if (!b.teller) spaeter.push(tellerHolen); continue; }      // liegt fertig in der Schale: erst holen, wenn der Teller dasteht
      if (!q) { if (teil.z === 'steak' ? herdFrei(z, frei, teil, [1]) || platz(z, frei, 1) : platz(z, frei, 1)) spaeter.push(() => dazu(PLAN.VORRAT[teil.z], 'nehmen', teil.z === 'steak' ? 'Steak aus dem Kühlschrank holen' : `${N(teil.z)} holen`, 'holen')); continue; }
      if (q.wo === 'hand' || !frei(q.wo)) continue;      // da ist schon jemand dran
      if (fertig(o)) holen(b, o);
      else if (istTopf(q.wo)) zuletzt.push(() => dazu(q.wo, 'mini', b.r.salz && z.gef[q.wo].salz < 4 ? 'Umrühren und salzen, bis alles gar ist' : 'Umrühren, bis alles gar ist', 'kochen'));      // der Topf kocht auch ohne Aufsicht, die Pfanne nicht
      else if (istFritteuse(q.wo)) continue;      // die brät von selbst, bis sie klingelt
      else if (q.wo === 'schneider') { if (zuGross(q.l, teil) || herdFrei(z, frei, teil, q.l)) dazu(q.wo, 'nehmen' + nur(z, q, b, false), `${N(teil.z)} aus der Schneidemaschine nehmen`, 'nehmen'); }
      else if (PFANNEN.includes(q.wo)) dazu(q.wo, 'mini', `${N(teil.z)} braten: wenden, sobald es golden leuchtet`, 'kochen');
      else if (zuGross(q.l, teil) && z.gef[q.wo].teile.length < MAX_TEILE) dazu(q.wo, 'mini', q.l.length >= teil.stuecke ? `${N(teil.z)}: Ein Stück ist noch viel zu gross` : `${N(teil.z)} in ${teil.stuecke} Stücke schneiden`, 'schneiden');
      else if (herdFrei(z, frei, teil, q.l)) dazu(q.wo, 'nehmen' + nur(z, q, b, false), `${N(teil.z)} nehmen`, 'nehmen');
    }
    for (const f of spaeter.splice(0)) f();
  }
  for (const f of zuletzt) f();
}

// ---------- Wer macht was? ----------
const weit = (z, s, ziel) => { const o = ortVon(z, ziel); return o ? Math.hypot(o.x - s.x, o.z - s.z) + (o.raum !== s.raum ? 6 : 0) : 2; };
/** Die passende Aufgabe für diesen Spieler. Bei mehreren Köchen bekommt jede Aufgabe, wer am nächsten steht. bisher: sein letzter Hinweis (dann springt der Pfeil nicht hin und her). */
export function hinweis(z, sp, bisher = null) {
  amOrt(z.ort);
  const plan = planen(z), da = Object.values(z.sp).filter((s) => s.da && !s.traeger).map((s) => (s.id === sp.id ? sp : s)), weg = new Set(), frei = [];
  for (const s of da) { if (s.mini) { weg.add(s.mini); continue; } if (!s.hand) { frei.push({ s, l: aufgaben(z, s, plan) }); continue; } const x = aufgaben(z, s, plan)[0]; if (s.id === sp.id) return x || null; if (x && !x.ziel.startsWith('pass')) weg.add(x.ziel); }
  const treu = (s, x) => (s.id === sp.id && bisher && x.ziel === bisher.ziel && x.a === bisher.a ? 1.2 : 0);
  while (frei.length) {
    let best = null; for (const f of frei) for (let i = 0, n = 0; i < f.l.length && n < 2; i++) { const x = f.l[i]; if (weg.has(x.ziel)) continue; n++; const t = treu(f.s, x); if (n > 1 && !t) continue; const d = weit(z, f.s, x.ziel) + i * 0.5 - t; if (!best || d < best.d) best = { f, x, d }; }
    if (!best) return null; if (best.f.s.id === sp.id) return best.x; weg.add(best.x.ziel); frei.splice(frei.indexOf(best.f), 1);
  }
  return null;
}
