// Was wäre als Nächstes sinnvoll? Daraus werden der goldene Pfeil und der Satz unten am Bildschirm.
// Die Prüfungen benutzen dasselbe, um ganze Abende automatisch durchzuspielen.
//
// Zwei Grundsätze, damit sich Hinweise nie gegenseitig aufheben:
// 1. planen() teilt Teller und Portionen den Bestellungen zu, und zwar für alle Köche gleich, egal wer gerade was trägt.
// 2. «Nimm das» heisst es nur, wenn klar ist, wohin damit (wohin() beantwortet beides).
import { HALLE, lagerHinweis } from './lager.js';
import { STATIONEN, PFANNEN, RAUM, PLAN, amOrt } from './grundriss.js';
import { ZUTATEN, GERICHTE, GAR, HERD, WUENSCHE, WEIN, GERAET, KAFFEE } from './daten.js';
import { koerper, braunVon, dreheZurueck, zuGross } from './form.js';
import { rezept } from './wuensche.js';
import { aktionen, ortVon, istGanz, passt, MAX_TEILE, hatGeraet, spuelerFrei, steht, kaffeeVoll, kelleDrin, bierWill } from './aktionen.js';
import { regeln, datenVon } from './orte/index.js';
import { huetteAufgaben } from './huette.js';
import { festAufgaben } from './fest.js';
import { fahrtAufgaben } from './fahrt.js';
import { hatHummer, hummerHeim, taugt } from './luxus.js';
import { muehleAufgaben } from './muehle.js';

// Was zum Kochen bereitsteht, hängt vom Ort und vom Abend ab (PLAN in grundriss.js). Gekaufte Geräte zählen mit: Die Fritteuse ist ein
// weiterer Herd (brät von selbst), aus der Schneidemaschine nimmt man Geschnittenes wie vom Brett
const fritteusen = (z) => PLAN.FRITTEUSEN.filter((id) => steht(z, id)), hitze = (z) => [...PFANNEN, ...PLAN.TOEPFE, ...fritteusen(z)], brater = (z) => [...PFANNEN, ...fritteusen(z)];
const bretter = (z) => (STATIONEN.schneider && steht(z, 'schneider') ? [...PLAN.BRETTER, 'schneider'] : PLAN.BRETTER), istFritteuse = (id) => STATIONEN[id]?.art === 'fritteuse', istTopf = (id) => STATIONEN[id]?.art === 'topf';
const schiene = (z) => ['schiene', 'klappe'].includes(regeln(z.ort).ausgabe);      // der Gast steht selbst an der Durchreiche: Dort reicht man ihm den Teller hinüber
const menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0), von = (l, z) => l.filter((t) => t.z === z), sorten = (l) => [...new Set(l.map((t) => t.z))], N = (z) => ZUTATEN[z].name;
/** Manches entsteht erst in der Pfanne aus etwas anderem (die Rösti aus klein geschnittener Kartoffel, ZUTATEN.roesti.aus). Die Vorstufe eines Rezeptteils: was man dafür holt und wie klein man es schneidet. Oder null */
export const vorstufe = (teil) => { const A = ZUTATEN[teil.z].aus; return A ? { z: A.z, art: teil.art, stuecke: A.stuecke, hoechst: A.hoechst, vor: teil.z } : null; };
/** Wie ein Gast in einem Hinweis heisst: am Tisch nach der Nummer, am Stammtisch beim Namen */
const beiWem = (g) => (STATIONEN[g.tisch]?.nr ? `an Tisch ${STATIONEN[g.tisch].nr}` : `für ${g.name}`);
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
const bereit = (l, teil) => !teil.vor && (teil.art === 'roh' ? !zuGross(l, teil) : l.every((t) => istGar(t, teil.art)) || schwarz(l));      // vor: eine Vorstufe ist nie fertig, die muss erst noch etwas werden
const herde = (teil, z) => (teil.art === 'gekocht' ? PLAN.TOEPFE : teil.art !== 'gebraten' ? [] : ZUTATEN[teil.z].fleisch ? PFANNEN : [...fritteusen(z), ...PFANNEN]);

// ---------- Der Plan: was gehört zu welcher Bestellung? ----------
export function planen(z) {
  amOrt(z.ort);
  const koeche = Object.values(z.sp).filter((s) => s.da), best = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').sort((a, b) => (a.seit || 0) - (b.seit || 0)).map((g) => ({ g, r: rezept(g), teller: null, offen: [] }));
  for (let i = best.length - 1; i >= 0; i--) if (GERICHTE[best[i].g.gericht].caquelon) best.splice(i, 1);      // Berghütte: Das Fondue kommt nicht auf einen Teller. Was dafür zu tun ist, sagt huetteAufgaben
  // Teller: die vollsten zuerst, bei gleich vollen zählt, wer länger wartet
  const hat = (t, teil) => menge(von(t.teile, teil.z)) >= 0.35, wert = (t, r) => { if (t.teile.some((x) => !r.teile.some((y) => y.z === x.z))) return -1; const da = r.teile.filter((x) => hat(t, x)), n = da.length; return (n === r.teile.length ? 9 : n) + (0.4 * da.filter((x) => bereit(von(t.teile, x.z), x)).length) / r.teile.length; };      // steht dieselbe Zutat in zwei Bestellungen (Steak Nature und Tatar), gehört der Teller zu der, für die sie richtig zubereitet ist
  const teller = [...PLAN.PASS.filter((id) => z.gef[id].teller).map((id) => ({ wo: id, wer: z.gef[id].wer, t: z.gef[id].teller })), ...koeche.filter((s) => sauber(s.hand)).map((s) => ({ wo: 'hand', wer: s.id, t: s.hand }))];
  const unterwegs = (p) => (p.wo === 'hand' && p.t.fertig ? 1 : 0);
  const paare = teller.flatMap((p, j) => best.map((b, i) => { const w = wert(p.t, b.r); return { p, b, i, j, w: w + (p.t.fuer === b.g.id ? 0.5 : 0) + (w >= 9 && p.t.fertig ? 0.2 : 0) }; })).filter((x) => x.w >= 0).sort((a, b) => b.w - a.w || a.i - b.i || unterwegs(b.p) - unterwegs(a.p) || a.j - b.j);      // zwei gleiche Teller (Rösti nature und die Rösti, zu der noch die Wurst fehlt): Der angerichtete gehört zur Bestellung, die er erfüllt, und wer ihn schon trägt, behält sie
  for (const { p, b } of paare) if (!p.b && !b.teller) { p.b = b; b.teller = p; }
  // Portionen: was auf Herd, Brett und in Händen ist. Jede Bestellung nimmt sich die, die am weitesten ist.
  const quellen = [], quelle = (wo, wer, l) => { for (const x of sorten(l)) { const t = von(l, x), m = menge(t); if (m >= (wo === 'hand' ? 0.2 : 0.35)) quellen.push({ wo, wer, z: x, l: t, n: Math.max(1, Math.round(m / (ZUTATEN[x].hand || 1))) }); } };      // hand: Eine Handvoll Magronen ist eine Portion
  for (const id of hitze(z)) if (!z.gef[id].feuer) quelle(id, z.gef[id].wer, z.gef[id].teile); for (const s of koeche) if (s.hand?.art === 'stuecke') quelle('hand', s.id, s.hand.teile); for (const id of bretter(z)) quelle(id, z.gef[id].wer, z.gef[id].teile);
  const rang = (q, teil) => { const herd = hitze(z).includes(q.wo); if (herd && !herde(teil, z).includes(q.wo)) return -1; if (bereit(q.l, teil)) return herd ? 6 : 5; return herd ? 4 : q.wo === 'hand' ? 3 : zuGross(q.l, teil) ? 1 : 2; };
  for (const b of best) for (const teil of b.r.teile) {
    if (b.teller && hat(b.teller.t, teil)) continue; let q = null, w = -1; for (const x of quellen) if (x.z === teil.z && x.n > 0) { const v = rang(x, teil); if (v > w) { w = v; q = x; } }
    const v = !q && vorstufe(teil); if (v) { for (const x of quellen) if (x.z === v.z && x.n > 0) { const r = rang(x, v); if (r > w) { w = r; q = x; } } if (q) q.n--; b.offen.push({ teil: v, q }); continue; }      // noch keine Rösti da: Dann zählt, was an Kartoffel dafür unterwegs ist
    if (q) q.n--; b.offen.push({ teil, q });
  }
  return { best, teller };
}

// ---------- Aufgaben ----------
/** Alle Aufgaben, wichtigste zuerst: { ziel, a, text, was } */
export function aufgaben(z, sp, plan = planen(z)) {
  const l = [], h = sp.hand, dazu = (ziel, a, text, was) => l.push({ ziel, a, text, was }), frei = (id) => !z.gef[id].wer || z.gef[id].wer === sp.id;
  if (z.phase !== 'abend') return l; if (h?.art === 'koch' || h?.art === 'gast') return l;
  if (h?.art === 'muehle') return muehleAufgaben(z, dazu), l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a));
  if (regeln(z.ort).ausgabe === 'fest') { festAufgaben(z, sp, dazu, frei); return l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a)); }      // Hochzeit am See (fest.js)
  if (regeln(z.ort).ausgabe === 'schoepftisch') { mensa(z, sp, dazu, frei); return l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a)); }
  huetteAufgaben(z, sp, dazu, frei, false);      // Berghütte: was drängt (das Feuer, das Fondue)
  const brand = hitze(z).find((id) => z.gef[id].feuer > 0);
  if (z.fahrt) fahrtAufgaben(z, sp, plan, dazu, frei);      // Speisewagen: Kaffee und Torte (fahrt.js)
  if (brand) { if (h?.art === 'loescher') dazu(brand, 'loeschen', 'Löschen! Knopf gedrückt halten', 'feuer'); else if (!h && z.geraete.loescher) dazu('loescher', 'nehmen', 'Feuerlöscher holen!', 'feuer'); }
  if (h?.art === 'loescher' && !brand) dazu('loescher', 'zurueck', 'Löscher zurückhängen', 'weg');
  if (!h) for (const id of brater(z)) { const g = z.gef[id], s = sorten(g.teile), heiss = s.filter((x) => von(g.teile, x).some((t) => Math.max(...t.b) > 1.4)), wo = istFritteuse(id) ? 'aus der Fritteuse' : STATIONEN[id].rost ? 'vom Rost' : 'aus der Pfanne'; if (frei(id) && !g.feuer && heiss.length) dazu(id, heiss.length < s.length ? 'nehmen:' + heiss[0] : 'nehmen', g.hitze ? `Schnell ${wo}, da raucht es!` : `Verkohltes ${wo} nehmen`, 'retten'); }
  // Kaffee (Raststätte): Die Maschine füllt die Tasse von selbst. Ist sie voll, muss sie weg, sonst läuft sie über. Bestellt hat ihn, wer an der Durchreiche steht
  const R = regeln(z.ort), maschine = R.getraenk === 'kaffee' && steht(z, 'kaffee') ? z.gef.kaffee : null, kaffee = !maschine ? [] : Object.values(z.gaeste).filter((g) => g.durst && !g.glas && g.platz && ['wartet', 'schaut'].includes(g.zustand)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  if (maschine && !h && maschine.tasse && kaffeeVoll(maschine, z.t) >= KAFFEE.gut[0]) dazu('kaffee', 'nehmen', 'Der Kaffee ist durch: Tasse nehmen, bevor sie überläuft', 'retten');
  if (h?.art === 'kaffee') { if (kaffee.length) dazu(kaffee[0].platz, 'kaffee', `Kaffee für ${kaffee[0].name} hinstellen`, 'wein'); else dazu('kaffee', 'trinken', 'Den Kaffee will niemand mehr: selber trinken', 'weg'); }
  const besuch = Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche'].includes(g.zustand));
  const imWeg = Object.values(z.pfuetzen).some((p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) < 1.5);      // Pfütze vor der Schwingtür: da fällt jeder Teller
  if (besuch || (imWeg && (!h || h.art === 'mopp')) || (!h && Object.values(z.boden).filter((b) => b.ding.art !== 'muehle').length > 2)) putzen(z, sp, dazu, imWeg && !besuch);
  if (h?.art === 'hummer') { const g = Object.values(z.gaeste).find((x) => x.feil && !x.feil.kind && !x.feil.faellt && x.teller?.art === 'teller' && x.teller.teile.length && !x.teller.krebs); const p = hatHummer(z) && PLAN.PASS.find((id) => z.gef[id]?.teller?.fertig && taugt(z.gef[id].teller)); if (g && hatHummer(z)) dazu(g.schiene && !g.sitzt ? g.platz : g.tisch, 'krebs', `Hummer auf den Teller von ${g.name}`, 'hummer'); else if (p) dazu(p, 'krebs', 'Hummer auf den Teller setzen', 'hummer'); else dazu(hummerHeim(), 'zurueck', hummerHeim() === 'becken' ? 'Hummer zurück ins Becken' : 'Hummer zurück in die Kiste', 'hummer'); }
  const will = Object.values(z.gaeste).filter((g) => g.zustand === 'bestellen').sort((a, b) => a.geduld - b.geduld), wartet = plan.best.length;
  const aufnehmen = () => { for (const g of will) dazu(g.tisch, 'bestellung', STATIONEN[g.tisch].nr ? `Bestellung an Tisch ${STATIONEN[g.tisch].nr} aufnehmen` : `Bestellung von ${g.name} am Stammtisch aufnehmen`, 'bestellung'); };
  const eilig = will.some((g) => g.geduld < g.geduldMax * 0.55); if (!wartet || (eilig && !h)) aufnehmen();
  if (h?.art === 'teller' && h.dreckig) { if (R.karton) dazu(Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'muell' && STATIONEN[id].raum === sp.raum) || 'muell', 'weg', 'Kartonteller in den Kübel', 'abwasch'); else dazu('spuele', 'abstellen', spuelerFrei(z, h.anzahl || 1) ? 'Schmutzige Teller in den Geschirrspüler' : 'Schmutzige Teller in die Spüle', 'abwasch'); }
  // Wein: wer ihn bestellt hat und noch kein Glas hat. Mit der Flasche in der Hand gleich hin. Holen: wer ohnehin im Saal steht, sofort (der Wagen steht dort, und ein Glas schenkt dem Gast Geduld),
  // aus der Küche erst, wenn dort nichts drängt. Nie eine zweite Flasche, solange ein Kollege eine trägt, und nie mit einem Rest, der nur einen Fingerhut gibt
  const durst = !R.wein ? [] : Object.values(z.gaeste).filter((g) => g.durst && !g.glas && ['wartet', 'isst'].includes(g.zustand) && (!z.tische[g.tisch].wer || z.tische[g.tisch].wer === sp.id)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  const genug = (d) => d?.art === 'wein' && d.rest >= WEIN.gut[0], traegt = Object.values(z.sp).some((s) => s.da && s.id !== sp.id && genug(s.hand)), gleich = R.wein && Object.values(z.gaeste).some((g) => g.durst && !g.glas && g.zustand === 'schaut');
  const weinHolen = () => { if (!h && durst.length && !traegt) dazu('wein', 'nehmen', `Wein für Tisch ${STATIONEN[durst[0].tisch].nr} holen`, 'wein'); };
  if (genug(h)) for (const g of durst) dazu(g.tisch, 'wein', `Wein einschenken an Tisch ${STATIONEN[g.tisch].nr}`, 'wein');
  if (sp.raum === 's') weinHolen();
  // Bier (Goldener Ochsen): Gezapft wird in der Stube. Wer eine Stange trägt, bringt sie dem, der am längsten wartet; der Stammtisch zuerst, wenn er unruhig wird.
  // Holen: wer ohnehin in der Stube steht, sofort; aus der Küche erst, wenn dort nichts drängt, ausser am Stammtisch läuft die Geduld ab. Nie mehr Stangen unterwegs, als bestellt sind
  const zapf = R.getraenk === 'zapf' && steht(z, 'zapf'), trinker = !zapf ? [] : PLAN.TISCHE.filter((id) => bierWill(z, id)).map((id) => z.gaeste[z.tische[id].gast]).sort((a, b) => (a.fest && a.durst ? a.geduld : 200 + (a.seit || 0) * 0.01) - (b.fest && b.durst ? b.geduld : 200 + (b.seit || 0) * 0.01));
  const stangen = Object.values(z.sp).filter((s) => s.da && s.id !== sp.id && s.hand?.art === 'bier').length, dringend = trinker.some((g) => g.fest && g.durst && g.zustand === 'stamm' && g.geduld < g.geduldMax * 0.5);
  const zapfen = () => { if (!h && trinker.length > stangen && frei('zapf')) dazu('zapf', 'mini', `Eine Stange zapfen ${beiWem(trinker[stangen])}`, 'wein'); };
  if (h?.art === 'bier') { if (trinker.length) dazu(trinker[0].tisch, 'bier', `Stange ${beiWem(trinker[0])} hinstellen`, 'wein'); else dazu('zapf', 'weg', 'Die Stange will niemand mehr: ins Tropfblech leeren', 'weg'); }
  if (zapf && (sp.raum === 's' || dringend)) zapfen();
  if (maschine && !h && !maschine.tasse && kaffee.length > Object.values(z.sp).filter((s) => s.da && s.hand?.art === 'kaffee').length) dazu('kaffee', 'starten', `Kaffee für ${kaffee[0].name} machen`, 'wein');
  if (!h && z.stapel < 1) abwasch(z, dazu, frei);
  if (h?.art === 'stuecke') { const w = wohin(z, plan, h.teile, frei, sp.id); if (w) dazu(...w); } else if (sauber(h)) mitTeller(z, sp, plan, dazu, frei); else if (!h) kochen(z, plan, dazu, frei);
  if (wartet && !(eilig && !h)) aufnehmen();
  if (sp.raum !== 's') weinHolen(); if (zapf && sp.raum !== 's' && !dringend) zapfen();
  if (!h) abwasch(z, dazu, frei); if (!besuch) putzen(z, sp, dazu);
  if (h?.art === 'scherben') dazu('muell', 'weg', 'Scherben in den Müll', 'weg');
  if (h?.art === 'stuecke' && wartet) { if (istGanz(h)) dazu(PLAN.VORRAT[h.teile[0].z], 'zurueck', 'Das braucht gerade niemand: zurücklegen', 'weg'); else dazu('muell', 'weg', 'Das braucht niemand mehr: in den Müll', 'weg'); }
  if (z.fahrt) fahrtAufgaben(z, sp, plan, dazu, frei, true);      // Speisewagen: was warten kann (die Kanne holen, bevor die Torte am Tisch ist)
  if (h?.art === 'mopp' && !Object.keys(z.pfuetzen).length) dazu('mopp', 'zurueck', 'Mopp zurückhängen', 'weg'); if (h?.art === 'wein' && !(genug(h) && gleich)) dazu('wein', 'zurueck', genug(h) ? 'Wein zurückstellen' : h.rest > 0 ? 'Flasche fast leer: zurück zum Weinwagen' : 'Leere Flasche zurück zum Weinwagen', 'weg');      // schaut der durstige Gast gerade auf seinen Teller, wartet man kurz daneben
  huetteAufgaben(z, sp, dazu, frei, true);      // Berghütte: was Zeit hat (Holz von draussen, das leere Caquelon)
  return l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a));
}
// ---------- Mensa: Kessel, Schalen, Schöpftisch ----------
/** Was heute in die Kessel muss: alles, was auf der Karte steht */
export const mensaZutaten = (z) => [...new Set(z.karte.flatMap((g) => GERICHTE[g].teile.map((t) => t.z)))];
function mensa(z, sp, dazu, frei) {
  const h = sp.hand, K = datenVon(z.ort).KESSEL, kessel = PLAN.KESSEL_ORTE.map((id) => ({ id, g: z.gef[id], nr: STATIONEN[id].nr })), plaetze = PLAN.SCHALEN.filter((id) => steht(z, id)).map((id) => ({ id, b: z.gef[id].schale, r: z.gef[id].reserve }));      // b: die Schale, aus der geschöpft wird, r: die Reserve im Fach darunter
  const gar = (g) => g.n > 0 && g.k >= GAR.roh + 0.12, koeche = Object.values(z.sp).filter((s) => s.da), getragen = koeche.map((s) => (s.hand?.art === 'schale' ? s.hand : null));
  // so viele Kellen einer Zutat stehen im Schöpftisch bereit (0: Dort ist keine Kelle mehr zu holen), so viele sind überhaupt abgefüllt, und so viele kochen noch
  const amTisch = (x) => plaetze.filter((p) => p.b?.zutat === x && kelleDrin(p.b)).reduce((a, p) => a + p.b.n, 0), inSchalen = (x) => [...plaetze.flatMap((p) => [p.b, p.r]), ...kessel.map((k) => k.g.schale), ...getragen].filter((b) => b && b.zutat === x).reduce((a, b) => a + b.n, 0), imKessel = (x) => kessel.filter((k) => k.g.zutat === x).reduce((a, k) => a + k.g.n, 0);
  if (h?.art === 'teller' && h.dreckig) { dazu('spuele', 'abstellen', 'Schmutzige Tabletts in die Spüle', 'abwasch'); return; }
  if (h?.art === 'stuecke') { dazu('muell', 'weg', 'Das will keiner mehr: in den Müll', 'weg'); return; }
  if (h?.art === 'sack') { const k = kessel.find((x) => !(x.g.n > 0) && !x.g.kippt); if (k) dazu(k.id, 'einfuellen', `${N(h.zutat)} in Kessel ${k.nr}`, 'kochen'); else dazu(PLAN.VORRAT[h.zutat], 'zurueck', 'Kein Kessel frei: zurückstellen', 'weg'); return; }
  if (h?.art === 'schale') {
    if (kelleDrin(h)) {      // voll: in den Schöpftisch. Am liebsten gegen die leere Schale derselben Sorte, sonst auf einen freien Platz oder gegen irgendeine leere.
      // Steht diese Sorte dort schon bereit, kommt die Schale als Reserve ins Fach darunter. Ist auch das besetzt, wartet sie unter einem Kessel
      const p = plaetze.find((x) => x.b?.zutat === h.zutat && !kelleDrin(x.b)) || (!amTisch(h.zutat) && (plaetze.find((x) => !x.b) || plaetze.find((x) => x.b && !kelleDrin(x.b) && !kelleDrin(x.r)))), res = plaetze.find((x) => x.b?.zutat === h.zutat && kelleDrin(x.b) && !x.r), k = kessel.find((x) => !x.g.schale && !x.g.kippt && x.g.zutat === h.zutat) || kessel.find((x) => !x.g.schale && !(x.g.n > 0));
      if (p) dazu(p.id, p.b ? 'tauschen' : 'abstellen', p.b ? `Volle Schale ${N(h.zutat)} gegen die leere tauschen` : `Schale ${N(h.zutat)} in den Schöpftisch`, 'schale'); else if (res) dazu(res.id, 'reserve', `Schale ${N(h.zutat)} als Reserve ins Fach darunter`, 'schale'); else if (k) dazu(k.id, 'unterstellen', `Schale ${N(h.zutat)} bei Kessel ${k.nr} bereitstellen`, 'schale'); else dazu('muell', 'weg', 'Nirgends Platz für diese Schale: ausleeren', 'weg'); return;
    }
    const k = kessel.filter((x) => gar(x.g) && !x.g.schale && !x.g.kippt).sort((a, b) => amTisch(a.g.zutat) - amTisch(b.g.zutat))[0];
    if (k) dazu(k.id, 'unterstellen', `Leere Schale unter Kessel ${k.nr} stellen`, 'schale'); else if (h.n > 0) dazu('muell', 'weg', 'Den Rest ausleeren', 'weg'); else dazu('schalen', 'zurueck', 'Leere Schale zurück aufs Regal', 'weg');
    return;
  }
  if (h?.art === 'mopp') { putzen(z, sp, dazu, true); if (!Object.keys(z.pfuetzen).length) dazu('mopp', 'zurueck', 'Mopp zurückhängen', 'weg'); return; }
  if (h) return;
  // Zuerst, was gleich schiefgeht: Wer kippt, bleibt dabei, bis die Schale voll ist, und was ansetzt, brennt an
  const genug = (b) => b.n >= K.schale - K.fluss * 0.5;      // jetzt loslassen: Der Kessel läuft noch einen Moment nach
  for (const k of kessel) if (k.g.kippt && k.g.schale && !genug(k.g.schale)) dazu(k.id, 'kippen', `Kessel ${k.nr} weiter kippen (Taste halten), bis die Schale voll ist`, 'retten');
  for (const k of kessel) if (k.g.n > 0 && !k.g.gar && !k.g.kippt && k.g.ruhe > K.ansetzen[k.g.zutat] * 0.55) dazu(k.id, 'ruehren', `Kessel ${k.nr} umrühren, sonst setzt es an`, 'retten');
  // Eine Schale im Schöpftisch ist leer, und darunter steht die Reserve: heraufholen, das ist ein Griff
  for (const p of plaetze) if (!kelleDrin(p.b) && kelleDrin(p.r) && frei(p.id)) dazu(p.id, 'hoch', `Reserve ${N(p.r.zutat)} heraufholen`, 'retten');
  // Schöpfen: wer am längsten vor seinem Tablett steht. Fehlt etwas im Schöpftisch, wartet man damit, solange es noch kommt und der Gast Geduld hat
  const gaeste = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet' && g.platz && z.gef[g.platz].teller && frei(g.platz)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  const fehlt = (g) => rezept(g).teile.filter((t) => !z.gef[g.platz].teller.teile.some((x) => x.z === t.z) && !amTisch(t.z)), eilt = (g) => g.geduld < g.geduldMax * 0.45 || fehlt(g).every((t) => !imKessel(t.z) && inSchalen(t.z) < 0.6);
  const schoepfen = (alles) => { for (const g of gaeste) if (alles ? !fehlt(g).length : eilt(g)) dazu(g.platz, 'mini', `Schöpfen für ${g.name}`, 'schoepfen'); };
  schoepfen(true);
  if (z.stapel < 2 && z.gef.spuele.schmutzig > 0 && frei('spuele')) dazu('spuele', 'mini', 'Tabletts waschen: Der Stapel ist gleich leer', 'abwasch');
  // Eine Schale ist gefüllt oder der Kessel dahinter leer: in den Schöpftisch damit, wenn dort Platz ist oder diese Sorte zur Neige geht
  for (const k of kessel) {
    const b = k.g.schale; if (!b || k.g.kippt) continue; const voll = genug(b), will = !amTisch(b.zutat) || plaetze.some((p) => p.b?.zutat === b.zutat && !p.r), fremd = kelleDrin(b) && gar(k.g) && b.zutat !== k.g.zutat;      // will: Die Sorte ist am Schöpftisch ausgegangen (oder war noch nie dort), oder ihr Reservefach ist frei. fremd: Sie steht einem Kessel im Weg, der abgefüllt werden will
    if (fremd) dazu(k.id, 'nehmen', `Schale ${N(b.zutat)} wegstellen: Kessel ${k.nr} will abgefüllt werden`, 'schale'); else if (kelleDrin(b) && (voll || !(k.g.n > 0)) && will) dazu(k.id, 'nehmen', `Schale ${N(b.zutat)} zum Schöpftisch bringen`, 'schale'); else if (gar(k.g) && !voll && (!kelleDrin(b) || b.zutat === k.g.zutat)) dazu(k.id, 'kippen', `Kessel ${k.nr} kippen (Taste halten): ${N(k.g.zutat)} in die Schale`, 'schale'); else if (!kelleDrin(b) && !(k.g.n > 0) && kessel.some((x) => gar(x.g) && !x.g.schale)) dazu(k.id, 'nehmen', 'Die leere Schale braucht ein anderer Kessel', 'schale');
  }
  // Kochen: jede Zutat der Karte, von der nichts mehr kocht und weniger abgefüllt ist, als die noch essen wollen, die da sind oder noch kommen
  const hungrig = Object.values(z.gaeste).filter((g) => g.schiene && ['kommt', 'ansteht', 'wartet'].includes(g.zustand)), anteil = (x) => z.karte.filter((g) => GERICHTE[g].teile.some((t) => t.z === x)).length / Math.max(1, z.karte.length);
  const bedarf = (x) => hungrig.filter((g) => rezept(g).teile.some((t) => t.z === x) && !z.gef[g.platz]?.teller?.teile.some((t) => t.z === x)).length + (z.kommen || 0) * anteil(x) + 1;
  const leer = kessel.find((k) => !(k.g.n > 0) && !k.g.kippt), unterwegs = (x) => koeche.some((s) => s.hand?.art === 'sack' && s.hand.zutat === x);
  if (leer) for (const x of mensaZutaten(z).sort((a, b) => inSchalen(a) + imKessel(a) - inSchalen(b) - imKessel(b))) if (!imKessel(x) && !unterwegs(x) && inSchalen(x) < bedarf(x) && steht(z, PLAN.VORRAT[x])) dazu(PLAN.VORRAT[x], 'nehmen', `${ZUTATEN[x].sack} holen: ab in Kessel ${leer.nr}`, 'kochen');
  // Abfüllen: Ein Kessel ist gar und hat keine Schale davor. Die leere aus dem Schöpftisch holen, sonst eine vom Regal
  for (const k of kessel) if (gar(k.g) && !k.g.schale && !getragen.some((b) => b && !kelleDrin(b)) && inSchalen(k.g.zutat) < K.schale * 1.5) { const p = plaetze.find((x) => ((x.b && !kelleDrin(x.b) && !kelleDrin(x.r)) || (x.r && !kelleDrin(x.r))) && frei(x.id)); if (p) dazu(p.id, 'nehmen', `Leere Schale für Kessel ${k.nr} holen`, 'schale'); else dazu('schalen', 'nehmen', `Schale für Kessel ${k.nr} holen`, 'schale'); }
  schoepfen(false);
  abwasch(z, dazu, frei); putzen(z, sp, dazu);
}
function abwasch(z, dazu, frei) { for (const id in z.tische) if (z.tische[id].dreckig && (!z.tische[id].gast || z.gaeste[z.tische[id].gast]?.zustand === 'stamm')) dazu(id, 'abraeumen', STATIONEN[id].stamm ? 'Am Stammtisch abräumen' : `${STATIONEN[id].steh ? 'Stehtisch' : 'Tisch'} ${STATIONEN[id].nr} abräumen`, 'abwasch'); if (z.gef.spuele.sauber > 0 && frei('spuele')) dazu('spuele', 'ausraeumen', 'Geschirrspüler ausräumen', 'abwasch'); if (z.gef.spuele.schmutzig > 0 && frei('spuele')) dazu('spuele', 'mini', 'Teller abwaschen', 'abwasch'); }
function putzen(z, sp, dazu, nass) {
  const h = sp.hand, wischen = () => { const l = Object.values(z.pfuetzen), weit = (p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) + (p.raum === sp.raum ? 0 : 1), p = l.sort((a, b) => weit(a) - weit(b))[0]; if (p) { if (h?.art === 'mopp') dazu('p:' + p.id, 'wischen', 'Pfütze aufwischen', 'putzen'); else if (!h && z.geraete.mopp) dazu('mopp', 'nehmen', 'Mopp holen, da ist es rutschig', 'putzen'); } };
  if (nass) { wischen(); return; }
  for (const b of Object.values(z.boden)) if (b.raum === sp.raum && !h && b.ding.art !== 'muehle') dazu('b:' + b.id, 'aufheben', b.ding.art === 'scherben' ? 'Scherben aufheben' : 'Vom Boden aufheben (5-Sekunden-Regel)', 'putzen');
  if (z.hummer.los && !h && z.hummer.raum === sp.raum && regeln(z.ort).hummer && !z.hummer.heim) dazu('h', 'fangen', 'Hummer einfangen!', 'hummer'); wischen();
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
  if (!schwarz(l) && !fuer.every((o) => bereit(o.l, o.teil))) for (const o of [...fuer, ...auch.filter((o) => !zuGross(o.l, o.teil))]) if (o.teil.art !== 'roh' && !bereit(o.l, o.teil)) { const k = herdFrei(z, frei, o.teil, l); if (k) return [k, 'ablegen', `${N(o.teil.z)} ${istTopf(k) ? 'in den Topf' : istFritteuse(k) ? 'in die Fritteuse' : STATIONEN[k].rost ? 'auf den Rost' : 'in die Pfanne'}`, 'ablegen']; }
  return brett ? [brett, 'ablegen', `${N(s[0])} kurz aufs Brett legen`, 'ablegen'] : null;
}
/** Mit einem sauberen Teller in der Hand */
function mitTeller(z, sp, plan, dazu, frei) {
  const h = sp.hand, b = plan.teller.find((x) => x.wo === 'hand' && x.wer === sp.id)?.b, p = passFrei(z, frei, schiene(z) && b?.g.platz);
  if (b && !b.offen.length) { if (!h.fertig && p) dazu(p, 'abstellen', 'Teller zum Anrichten abstellen', 'teller'); else if (schiene(z)) dazu(b.g.platz, 'reichen', `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(b.g.tisch, 'servieren', `Servieren ${beiWem(b.g)}`, 'servieren'); return; }
  if (b) for (const { teil, q } of b.offen) if (q && q.wo !== 'hand' && frei(q.wo) && bereit(q.l, teil)) dazu(q.wo, 'auflegen' + nur(z, q, b, true), `${N(teil.z)} auf den Teller`, 'teller');
  if (p) dazu(p, 'abstellen', 'Teller abstellen, Hände frei machen', 'teller'); else if (!h.teile.length) dazu('teller', 'zurueck', 'Teller zurückstellen', 'weg'); else if (plan.best.length) dazu('muell', 'weg', 'Teller leeren, den braucht niemand mehr', 'weg');
}
/** Alles nehmen, wenn alles dort zur Bestellung passt, sonst nur die eine Sorte */
const nur = (z, q, b, fertig) => (sorten(z.gef[q.wo].teile).every((x) => { const o = b.offen.find((y) => y.teil.z === x), l = von(z.gef[q.wo].teile, x), art = b.offen.find((y) => y.teil.z === q.z).teil.art; return o && o.teil.art === art && bereit(l, o.teil) === fertig && (fertig || !zuGross(l, o.teil)); }) ? '' : ':' + q.z);
/** Mit leeren Händen: kochen */
function kochen(z, plan, dazu, frei) {
  const fertig = (o) => o.q && o.q.wo !== 'hand' && frei(o.q.wo) && bereit(o.q.l, o.teil), ohne = plan.best.find((b) => !b.teller), spaeter = [], zuletzt = [];
  const glocke = regeln(z.ort).ausgabe === 'glocke', schlag = (x) => ZUTATEN[x]?.aus?.schlag;      // Berghütte: Dort läutet man, statt zu servieren. schlag: Das entsteht in der Pfanne aus einem Ei, das man aufschlägt
  const tellerHolen = () => { if (passFrei(z, frei) || ohne?.offen.some(fertig)) dazu('teller', 'nehmen', 'Teller holen', 'teller'); };
  const holen = (b, o) => { if (amPass(b, frei)) dazu(o.q.wo, 'nehmen' + nur(z, o.q, b, true), `${N(o.teil.z)} nehmen`, 'nehmen'); else if (!b.teller) tellerHolen(); };
  for (const id of PLAN.TOEPFE) if (z.gef[id].teile.length && z.gef[id].ruhe > HERD.ueberkochen * 0.62 && frei(id)) dazu(id, 'mini', 'Umrühren, sonst kocht es über!', 'kochen');
  for (const b of plan.best) for (const o of b.offen) if (fertig(o) && brater(z).includes(o.q.wo)) holen(b, o);      // Gares in der Pfanne wartet nicht
  for (const b of plan.best) {
    if (glocke && !b.offen.length && amPass(b, frei) && b.teller.t.fertig) { if (b.teller.t.ruft === undefined) dazu('glocke', 'laeuten', 'Läuten: Der Teller steht bereit, der Gast holt ihn selbst', 'servieren'); continue; }      // Berghütte
    if (!b.offen.length) { if (!amPass(b, frei)) continue; if (b.teller.t.fertig) { if (b.teller.wo === b.g.platz) dazu(b.teller.wo, 'reichen', `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(b.teller.wo, 'nehmen', 'Fertigen Teller nehmen', 'teller'); } else dazu(b.teller.wo, 'mini', b.g.wunsch ? `Anrichten: ${datenVon(z.ort).WUENSCHE[b.g.wunsch].tu}` : b.r.sauce ? `Anrichten: ${PLAN.TUNKE2 ? (b.r.tunke === 2 ? PLAN.TUNKE2 : PLAN.TUNKE).name + ' drauf' : 'Sauce drüber'}, Pannen verstecken` : 'Anrichten: Pannen verstecken', 'anrichten'); continue; }
    for (const o of b.offen) {
      const { teil, q } = o; if (!q && ZUTATEN[teil.z].fertig) { if (amPass(b, frei)) spaeter.push(() => dazu(PLAN.VORRAT[teil.z], 'nehmen', `${N(teil.z)} holen`, 'holen')); else if (!b.teller) spaeter.push(tellerHolen); continue; }      // liegt fertig in der Schale: erst holen, wenn der Teller dasteht
      if (!q) { if (teil.z === 'steak' ? herdFrei(z, frei, teil, [1]) || platz(z, frei, 1) : platz(z, frei, 1)) spaeter.push(() => dazu(PLAN.VORRAT[teil.z], 'nehmen', teil.z === 'steak' ? 'Steak aus dem Kühlschrank holen' : `${N(teil.z)} holen`, 'holen')); continue; }
      if (q.wo === 'hand' || !frei(q.wo)) continue;      // da ist schon jemand dran
      if (fertig(o)) holen(b, o);
      else if (istTopf(q.wo)) zuletzt.push(() => dazu(q.wo, 'mini', b.r.salz && z.gef[q.wo].salz < 4 ? 'Umrühren und salzen, bis alles gar ist' : 'Umrühren, bis alles gar ist', 'kochen'));      // der Topf kocht auch ohne Aufsicht, die Pfanne nicht
      else if (istFritteuse(q.wo)) continue;      // die brät von selbst, bis sie klingelt
      else if (q.wo === 'schneider') { if (zuGross(q.l, teil) || herdFrei(z, frei, teil, q.l)) dazu(q.wo, 'nehmen' + nur(z, q, b, false), `${N(teil.z)} aus der Schneidemaschine nehmen`, 'nehmen'); }
      else if (PFANNEN.includes(q.wo) && schlag(teil.vor)) dazu(q.wo, 'mini', `${N(teil.vor)}: das Ei am Pfannenrand aufschlagen`, 'kochen');
      else if (PFANNEN.includes(q.wo) && schlag(teil.z)) dazu(q.wo, 'mini', `${N(teil.z)} braten, bis das Eiweiss fest ist (nicht wenden)`, 'kochen');
      else if (PFANNEN.includes(q.wo) && teil.vor) { if (!zuGross(q.l, teil)) dazu(q.wo, 'mini', `${N(teil.vor)}: die Kartoffel in der Pfanne zu einem Kuchen zusammendrücken`, 'kochen'); else if (platz(z, frei, q.l.length)) dazu(q.wo, 'nehmen' + nur(z, q, b, false), `${N(teil.z)} ist zu grob für eine ${N(teil.vor)}: zurück aufs Brett`, 'nehmen'); }
      else if (PFANNEN.includes(q.wo)) dazu(q.wo, 'mini', ZUTATEN[teil.z].aus ? `${N(teil.z)} braten: mit Schwung wenden, sobald sie golden leuchtet` : `${N(teil.z)} ${STATIONEN[q.wo].rost ? 'grillieren' : 'braten'}: wenden, sobald es golden leuchtet`, 'kochen');
      else if (zuGross(q.l, teil) && z.gef[q.wo].teile.length < MAX_TEILE) dazu(q.wo, 'mini', q.l.length >= teil.stuecke ? `${N(teil.z)}: Ein Stück ist noch viel zu gross` : `${N(teil.z)} in ${teil.stuecke} Stücke schneiden`, 'schneiden');
      else if (herdFrei(z, frei, teil, q.l)) dazu(q.wo, 'nehmen' + (nur(z, q, b, false) || (herdFrei(z, frei, teil, z.gef[q.wo].teile) ? '' : ':' + q.z)), `${N(teil.z)} nehmen`, 'nehmen');      // Hat im Topf nicht mehr alles Platz, was daliegt, dann nur die eine Sorte: Sonst legte man es gleich wieder hin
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
  if (z.ort === HALLE) return lagerHinweis(z, sp);
  { const v = regeln(z.ort).haken?.hinweis; if (v) return v(z, sp); }      // ein Versuch (proben/)
  const plan = planen(z), da = Object.values(z.sp).filter((s) => s.da && !s.traeger).map((s) => (s.id === sp.id ? sp : s)), weg = new Set(), frei = [];
  for (const s of da) { if (s.mini) { weg.add(s.mini); continue; } if (!s.hand) { frei.push({ s, l: aufgaben(z, s, plan) }); continue; } const x = aufgaben(z, s, plan)[0]; if (s.id === sp.id) return x || null; if (x && !x.ziel.startsWith('pass')) weg.add(x.ziel); }
  const treu = (s, x) => (s.id === sp.id && bisher && x.ziel === bisher.ziel && x.a === bisher.a ? 1.2 : 0);
  while (frei.length) {
    let best = null; for (const f of frei) for (let i = 0, n = 0; i < f.l.length && n < 2; i++) { const x = f.l[i]; if (weg.has(x.ziel)) continue; n++; const t = treu(f.s, x); if (n > 1 && !t) continue; const d = weit(z, f.s, x.ziel) + i * 0.5 - t; if (!best || d < best.d) best = { f, x, d }; }
    if (!best) return null; if (best.f.s.id === sp.id) return best.x; weg.add(best.x.ziel); frei.splice(frei.indexOf(best.f), 1);
  }
  return null;
}
