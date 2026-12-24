// Was wäre als Nächstes sinnvoll? Daraus werden der goldene Pfeil und der Satz unten am Bildschirm.
// Die Prüfungen benutzen dasselbe, um ganze Abende automatisch durchzuspielen.
//
// Zwei Grundsätze, damit sich Hinweise nie gegenseitig aufheben:
// 1. planen() teilt Teller und Portionen den Bestellungen zu, und zwar für alle Köche gleich, egal wer gerade was trägt.
// 2. «Nimm das» heisst es nur, wenn klar ist, wohin damit (wohin() beantwortet beides).
import { HALLE, lagerHinweis } from './lager.js';
import { STATIONEN, PFANNEN, RAUM, PLAN, amOrt } from './grundriss.js';
import { ZUTATEN, GERICHTE, GAR, HERD, WEIN, KAFFEE, FLINK } from './daten.js';
import { koerper, braunVon, dreheZurueck, zuGross } from './form.js';
import { rezept } from './wuensche.js';
import { aktionen, ortVon, istGanz, passt, MAX_TEILE, spuelerFrei, steht, kaffeeVoll, kelleDrin, bierWill } from './aktionen.js';
import { eine, reicht, soweit, nochZuTun, draufText, griff, salzlos, schnittplatz, tablettVoll, HANDWEG, handHinweis } from './flink.js';
import { regeln, datenVon } from './orte/index.js';
import { huetteAufgaben } from './huette.js';
import { festAufgaben } from './fest.js';
import { fahrtAufgaben } from './fahrt.js';
import { hatHummer, hummerHeim, taugt as hummertauglich } from './luxus.js';
import { brennerAufgabe } from './brenner.js';
import { muehleAufgaben } from './muehle.js';

// Was zum Kochen bereitsteht, hängt vom Ort und vom Abend ab (PLAN in grundriss.js). Gekaufte Geräte zählen mit: Die Fritteuse ist ein
// weiterer Herd (brät von selbst), aus der Schneidemaschine nimmt man Geschnittenes wie vom Brett
const fritteusen = (z) => PLAN.FRITTEUSEN.filter((id) => steht(z, id)), hitze = (z) => [...PFANNEN, ...PLAN.TOEPFE, ...fritteusen(z)], brater = (z) => [...PFANNEN, ...fritteusen(z)];
const bretter = (z) => (STATIONEN.schneider && steht(z, 'schneider') ? [...PLAN.BRETTER, 'schneider'] : PLAN.BRETTER), istFritteuse = (id) => STATIONEN[id]?.art === 'fritteuse', istTopf = (id) => STATIONEN[id]?.art === 'topf';
const schiene = (z) => ['schiene', 'klappe'].includes(regeln(z.ort).ausgabe);      // der Gast steht selbst an der Durchreiche: Dort reicht man ihm den Teller hinüber
const menge = (l) => l.reduce((a, t) => a + koerper(t).anteil, 0), von = (l, z) => l.filter((t) => t.z === z), sorten = (l) => [...new Set(l.map((t) => t.z))], N = (z) => ZUTATEN[z].name;
/** Manches entsteht erst in der Pfanne aus etwas anderem (die Rösti aus klein geschnittener Kartoffel, ZUTATEN.roesti.aus). Die Vorstufe eines Rezeptteils: was man dafür holt und wie klein man es schneidet. Oder null */
export const vorstufe = (teil) => { const A = ZUTATEN[teil.z].aus; return A ? { z: A.z, art: teil.art, stuecke: A.stuecke, hoechst: A.hoechst, vor: teil.z } : null; };
/** Was an einem Teller noch zu tun ist. Wo der Hummer sitzt, fragt niemand nach der Sauce */
const zuTun = (z, t, g) => (t.krebs ? { was: [], hand: false } : nochZuTun(z, t, g));
/** Wie ein Gast in einem Hinweis heisst: am Tisch nach der Nummer, am Stammtisch beim Namen */
const beiWem = (g) => (STATIONEN[g.tisch]?.nr ? `an Tisch ${STATIONEN[g.tisch].nr}` : `für ${g.name}`);
export const istGar = (t, art) => (art === 'gekocht' ? t.k >= GAR.roh + 0.12 : t.k >= GAR.roh + 0.08);
/** Beim Braten, für jedes Stück: warten, wenden (Unterseite golden), eilt (gleich schwarz), gut (gar und braun, raus damit), schwarz */
export function bratStand(t) {
  const unten = braunVon(t.b, dreheZurueck(t.q, [0, -1, 0])), braun = Math.max(...t.b);
  if (unten > GAR.verbrannt) return 'schwarz'; if (unten > GAR.eilt) return 'eilt';
  if (istGar(t, 'gebraten') && braun > GAR.wenden) return 'gut'; return unten > GAR.wenden ? 'wenden' : 'warten';
}
/** Jetzt wenden? Ist es oben noch blass: Dünnes, sobald es unten golden ist, Dickes, wenn es halb gar ist. Dann reicht einmal. Sonst nur, wenn es unten schwarz zu werden droht und oben heller ist. Kleines muss nicht rundherum golden sein. dunkel: Wer das bekommt, mag es so */
export function wendet(t, dunkel) { const s = bratStand(t), [unten, oben] = [-1, 1].map((y) => braunVon(t.b, dreheZurueck(t.q, [0, y, 0]))); if (s === 'gut' && koerper(t).anteil < 0.4 && unten < 0.95) return false; return (s === 'eilt' && oben < unten - 0.15) || (oben < GAR.wenden * 0.8 && (dunkel ? unten > 1.05 : unten > 0.95 || (unten > GAR.wenden && t.k > GAR.roh * 0.5))); }
/** Alles gar (oder ohnehin schwarz): Es gibt keinen Grund mehr, etwas auf dem Herd zu lassen */
export const allesGar = (l, art) => l.length > 0 && l.every((t) => istGar(t, art) || Math.max(...t.b) > GAR.verbrannt);
const schwarz = (l) => l.some((t) => Math.max(...t.b) > 1.3), sauber = (h) => h?.art === 'teller' && !h.dreckig;
/** Darf das so auf den Teller? (Verbranntes auch: dafür gibt es Sauce.) */
const bereit = (l, teil) => !teil.vor && (teil.art === 'roh' ? !zuGross(l, teil) : l.every((t) => istGar(t, teil.art)) || schwarz(l));      // vor: eine Vorstufe ist nie fertig, die muss erst noch etwas werden
/** Was davon taugt für diesen Teil des Rezepts? Für eine Rösti nur rohe Kartoffel, und klein gehacktes rohes Steak ist für das Tatar, nicht für die Pfanne */
const taugt = (l, teil) => (teil.vor ? l.filter((t) => t.k < GAR.roh && Math.max(...t.b) < GAR.dunkel) : teil.stuecke > 1 ? l : l.filter((t) => koerper(t).anteil > 0.4 || t.k > GAR.roh));
/** Kann diese Portion jetzt auf den Teller? Was auf dem Herd liegt, soll dafür auch golden sein */
const dran = (z, o) => o.l.length > 0 && o.l.every((t) => soweit(t, o.teil, brater(z).includes(o.q.wo) && z.gef[o.q.wo].hitze > 0));
const herde = (teil, z) => (teil.art === 'gekocht' ? PLAN.TOEPFE : teil.art !== 'gebraten' ? [] : ZUTATEN[teil.z].fleisch ? PFANNEN : [...fritteusen(z), ...PFANNEN]);

// ---------- Der Plan: was gehört zu welcher Bestellung? ----------
/** fuer: aus der Sicht dieses Kochs. Was ein anderer in der Hand hat, der seit einer Weile nur dasteht (ruht), fehlt dann noch */
export function planen(z, fuer) {
  amOrt(z.ort);
  const koeche = Object.values(z.sp).filter((s) => s.da && (!fuer || !s.ruht || s.id === fuer.id)), best = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').sort((a, b) => (a.seit || 0) - (b.seit || 0)).map((g) => ({ g, r: g.egal ? { ...rezept(g), teile: GERICHTE[g.egal.statt].teile } : rezept(g), teller: null, offen: [] })), voll = (b) => !!b.g.egal && !!b.teller?.t.teile.length;      // egal: Der Letzte nimmt alles. Ist gar nichts da, kocht man ihm das Einfachste. voll: Für ihn ist ein Teller fertig, sobald etwas darauf liegt
  for (let i = best.length - 1; i >= 0; i--) if (GERICHTE[best[i].g.gericht].caquelon) best.splice(i, 1);      // Berghütte: Das Fondue kommt nicht auf einen Teller. Was dafür zu tun ist, sagt huetteAufgaben
  // Der Reisecar hat gehupt: Was seine Leute wollen, steht fest. So viele Plätze frei sind, so viel kocht man vor. bald: Er steht noch nicht da
  if (z.car) { const frei = PLAN.PASS.filter((id) => !z.gef[id].gast).length, kommt = z.car.n - z.car.da + Object.values(z.gaeste).filter((g) => g.car && ['kommt', 'ansteht'].includes(g.zustand) && !g.platz).length; for (let i = 0; i < Math.min(frei, kommt); i++) { const g = { id: 'car' + i, name: 'den Reisecar', gericht: z.car.gericht, bald: true }; best.push({ g, r: rezept(g), teller: null, offen: [] }); } }
  // Teller: die vollsten zuerst, bei gleich vollen zählt, wer länger wartet
  const hat = (t, teil) => menge(von(t.teile, teil.z)) >= 0.35, wert = (t, r) => { if (t.teile.some((x) => !r.teile.some((y) => y.z === x.z))) return -1; const da = r.teile.filter((x) => hat(t, x)), n = da.length; return (n === r.teile.length ? 9 : n) + (0.4 * da.filter((x) => bereit(von(t.teile, x.z), x)).length) / r.teile.length; };      // steht dieselbe Zutat in zwei Bestellungen (Steak Nature und Tatar), gehört der Teller zu der, für die sie richtig zubereitet ist
  const teller = [...PLAN.PASS.filter((id) => z.gef[id].teller).map((id) => ({ wo: id, wer: z.gef[id].wer, t: z.gef[id].teller })), ...koeche.filter((s) => sauber(s.hand)).map((s) => ({ wo: 'hand', wer: s.id, t: s.hand }))];
  const unterwegs = (p) => (p.wo === 'hand' ? (p.t.fertig ? 2 : 1) : 0), erstes = (t) => Math.min(Infinity, ...t.teile.map((x) => x.i)), aelter = (a, b) => (erstes(a.p.t) === erstes(b.p.t) ? 0 : erstes(a.p.t) - erstes(b.p.t));      // aelter: Zwei halbvolle Teller behalten ihre Bestellung, egal wer sie gerade aufnimmt oder abstellt
  const paare = teller.flatMap((p, j) => best.map((b, i) => { const w = wert(p.t, b.r); return { p, b, i, j, w: w + (p.t.fuer === b.g.id ? 0.5 : 0) + (w >= 9 && p.t.fertig ? 0.2 : 0) }; })).filter((x) => x.w >= 0).sort((a, b) => b.w - a.w || a.i - b.i || (a.w >= 9 && (unterwegs(b.p) === 2) - (unterwegs(a.p) === 2)) || aelter(a, b) || unterwegs(b.p) - unterwegs(a.p) || a.j - b.j);      // zwei gleiche Teller (Rösti nature und die Rösti, zu der noch die Wurst fehlt): Der angerichtete gehört zur Bestellung, die er erfüllt, und wer ihn schon trägt, behält sie
  for (const { p, b } of paare) if (!p.b && !b.teller) { p.b = b; b.teller = p; }
  for (const b of best) if (b.g.egal) { const p = !voll(b) && teller.find((q) => !q.b && q.t.teile.length); if (p) { if (b.teller) b.teller.b = null; p.b = b; b.teller = p; } if (voll(b)) b.r = { ...b.r, teile: [] }; }      // er bekommt, was sonst niemand bestellt hat
  // Portionen: was auf Herd, Brett und in Händen ist. Jede Bestellung nimmt sich dort, wo es am weitesten ist, genau so viele Stücke, wie sie braucht (l). Was übrig bleibt, ist für die nächste
  const quellen = [], quelle = (wo, wer, alle) => { const l = hitze(z).includes(wo) ? alle : alle.filter((t) => t.d < 0.1); for (const x of sorten(l)) { const teile = (hitze(z).includes(wo) ? [von(l, x)] : [von(l, x).filter((y) => y.k >= GAR.roh), von(l, x).filter((y) => !(y.k >= GAR.roh))]).filter((t) => t.length); for (const t of teile) quellen.push({ wo, wer, z: x, l: t, frei: t, einig: teile.length < 2 }); } };      // Was am Boden lag, zählt erst wieder, wenn es gewaschen ist. Neben dem Herd zählen Gares und Rohes getrennt: Eine Portion ist das eine oder das andere. In der Hand darf sie etwas knapp sein, aber nur, wenn alles gleich weit ist (einig), und Rohes nur, wenn es sonst nichts gibt
  for (const id of hitze(z)) if (!z.gef[id].feuer) quelle(id, z.gef[id].wer, z.gef[id].teile); for (const s of koeche) if (s.hand?.art === 'stuecke') quelle('hand', s.id, s.hand.teile); for (const id of bretter(z)) quelle(id, z.gef[id].wer, z.gef[id].teile);
  const rang = (q, teil, l) => { const herd = hitze(z).includes(q.wo); if (herd && !herde(teil, z).includes(q.wo)) return -1; if (dran(z, { q, teil, l })) return herd ? 6 : 5; return herd ? 4 : q.wo === 'hand' ? 3 : zuGross(l, teil) ? 1 : 2; };
  const suche = (teil, noch) => { let f = null; for (const q of quellen) { if (q.z !== teil.z) continue; const da = hitze(z).includes(q.wo) && !teil.vor ? q.frei : taugt(q.frei, teil); if (!da.length || (!reicht(da, teil) && !(q.wo === 'hand' && q.einig && !teil.vor && q.frei === q.l && menge(da) >= 0.2))) continue; const l = eine(da, teil, noch), r = rang(q, teil, l), w = r === 3 && !reicht(da, teil) ? 0.5 : r; if (w > (f ? f.w : -1)) f = { q, l, w }; } return f; };
  const braucht = (b, x) => b.r.teile.some((t) => (t.z === x || vorstufe(t)?.z === x) && !(b.teller && hat(b.teller.t, t)));
  for (const b of best) if (b.g.egal && b.r.teile.length) { const q = quellen.filter((x) => x.frei.length && !best.some((o) => o !== b && braucht(o, x.z)) && (!hitze(z).includes(x.wo) || allesGar(x.l, istTopf(x.wo) ? 'gekocht' : 'gebraten'))).sort((x, y) => menge(y.frei) - menge(x.frei))[0]; if (q && menge(q.frei) >= 0.35) b.r = { ...b.r, teile: [{ z: q.z, art: q.frei.every((x) => x.k >= GAR.roh) ? (istTopf(q.wo) ? 'gekocht' : 'gebraten') : 'roh', stuecke: q.frei.some((x) => koerper(x).anteil > 0.4) ? 1 : 2 }] }; }      // Zuerst, was herumliegt, ganz oder klein geschnitten
  for (const [i, b] of best.entries()) for (let teil of b.r.teile) {
    if (b.teller && (b.teller.t.krebs || hat(b.teller.t, teil))) continue; const noch = (x) => best.slice(i + 1).some((n) => braucht(n, x)); let f = suche(teil, noch(teil.z)); const v = !f && vorstufe(teil); if (v) { teil = v; f = suche(v, noch(v.z)); }      // noch keine Rösti da: Dann zählt, was an Kartoffel dafür unterwegs ist. Klein gehacktes rohes Steak ist für das Tatar, nicht für die Pfanne
    if (f) f.q.frei = f.q.frei.filter((x) => !f.l.includes(x)); b.offen.push({ teil, q: f?.q || null, l: f?.l || [] });
  }
  return { best, teller };
}

// ---------- Aufgaben ----------
const SONST = { portion: 'auflegen', holen: 'nehmen', tellern: 'nehmen' };      // Ist eine Portion alles, was da ist, heisst der Knopf einfach «Auf den Teller» oder «Nehmen»
/** Nur was der Knopf dort wirklich anbietet */
function geht(z, sp, l, plan) {
  const hand = !regeln(z.ort).flink, neu = [];
  for (const { sonst, ...x } of l) { if (!x.ziel) continue; const a = aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel, () => plan), y = [x.a, sonst || SONST[x.a], ...((hand && HANDWEG[x.a]) || [])].find((w) => w && a.some((b) => b.a === w)); if (y && !neu.some((n) => n.ziel === x.ziel && n.a === y)) neu.push({ ...x, a: y, text: handHinweis(z, x) }); }
  return neu;
}
/** Alle Aufgaben, wichtigste zuerst: { ziel, a, text, was } */
export function aufgaben(z, sp, plan = planen(z, sp)) {
  const l = [], h = sp.hand, dazu = (ziel, a, text, was, sonst) => l.push({ ziel, a, text, was, sonst }), frei = (id) => !z.gef[id].wer || z.gef[id].wer === sp.id;
  if (z.phase !== 'abend') return l; if (h?.art === 'koch' || h?.art === 'gast') return l;
  if (h?.art === 'muehle') return muehleAufgaben(z, dazu), l.filter((x) => aktionen(z, { ...sp, raum: ortVon(z, x.ziel)?.raum || sp.raum }, x.ziel).some((a) => a.a === x.a));
  if (h?.art === 'haube') { dazu('luxus', 'haubeheim', 'Selber servieren oder zurück auf den Wagen', 'haube'); return geht(z, sp, l, plan); }      // Der Pfeil zeigt immer zum Wagen: Ob und wo man sich serviert, entscheidet man selbst (haube.js)
  if (regeln(z.ort).ausgabe === 'fest') { festAufgaben(z, sp, dazu, frei); return geht(z, sp, l, plan); }      // Hochzeit am See (fest.js)
  if (regeln(z.ort).ausgabe === 'schoepftisch') { mensa(z, sp, dazu, frei); return geht(z, sp, l, plan); }
  huetteAufgaben(z, sp, dazu, frei, false, (id, n) => schnittplatz(z, id, n), () => bretterRaeumen(z, plan, dazu, frei));      // Berghütte: was drängt (das Feuer, das Fondue)
  const brand = hitze(z).find((id) => z.gef[id].feuer > 0);
  if (z.fahrt) fahrtAufgaben(z, sp, plan, dazu, frei);      // Speisewagen: Kaffee und Torte (fahrt.js)
  if (brand) { if (h?.art === 'loescher') dazu(brand, 'loeschen', 'Löschen! Knopf gedrückt halten', 'feuer'); else if (!h && z.geraete.loescher) dazu('loescher', 'nehmen', 'Feuerlöscher holen!', 'feuer'); else if (!h) for (const id in z.boden) { if (z.boden[id].ding.art === 'loescher') dazu('b:' + id, 'aufheben', 'Feuerlöscher holen!', 'feuer'); } else if (!Object.values(z.sp).some((s) => s.hand?.art === 'loescher')) dazu('loescher', 'hinwerfen', 'Es brennt! Alles fallen lassen und löschen', 'feuer'); }      // vielleicht hat ihn jemand irgendwo hingestellt
  if (h?.art === 'loescher' && !brand) dazu('loescher', 'zurueck', 'Löscher zurückhängen', 'weg');
  if (!h) for (const id of brater(z)) { const g = z.gef[id], s = sorten(g.teile), heiss = s.filter((x) => von(g.teile, x).some((t) => Math.max(...t.b) > 1.4)), wo = istFritteuse(id) ? 'aus der Fritteuse' : STATIONEN[id].rost ? 'vom Rost' : 'aus der Pfanne'; if (frei(id) && !g.feuer && heiss.length) dazu(id, heiss.length < s.length ? 'nehmen:' + heiss[0] : 'nehmen', g.hitze ? `Schnell ${wo}, da raucht es!` : `Verkohltes ${wo} nehmen`, 'retten'); }
  // Kaffee (Raststätte): Die Maschine füllt die Tasse von selbst. Ist sie voll, muss sie weg, sonst läuft sie über. Bestellt hat ihn, wer an der Durchreiche steht
  const R = regeln(z.ort), maschine = R.getraenk === 'kaffee' && steht(z, 'kaffee') ? z.gef.kaffee : null, kaffee = !maschine ? [] : Object.values(z.gaeste).filter((g) => g.durst && !g.glas && g.platz && ['wartet', 'schaut'].includes(g.zustand)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  if (maschine && !h && maschine.tasse && kaffeeVoll(maschine, z.t) >= KAFFEE.gut[0]) dazu('kaffee', 'nehmen', maschine.ueber ? 'Randvoll und übergelaufen: Tasse trotzdem nehmen' : 'Der Kaffee ist durch: Tasse nehmen, bevor sie überläuft', maschine.ueber ? 'wein' : 'retten');
  if (h?.art === 'kaffee') { if (kaffee.length) dazu(kaffee[0].platz, 'kaffee', `Kaffee für ${kaffee[0].name} hinstellen`, 'wein'); else dazu('kaffee', 'trinken', 'Den Kaffee will niemand mehr: selber trinken', 'weg'); }
  const besuch = Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche'].includes(g.zustand));
  const imWeg = Object.values(z.pfuetzen).some((p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) < 1.5);      // Pfütze vor der Schwingtür: da fällt jeder Teller
  if (besuch || (imWeg && (!h || h.art === 'mopp')) || (!h && Object.values(z.boden).filter((b) => b.ding.art !== 'muehle').length > 2)) putzen(z, sp, dazu, imWeg && !besuch);
  if (h?.art === 'hummer') { const g = Object.values(z.gaeste).find((x) => x.feil && !x.feil.kind && !x.feil.faellt && x.teller?.art === 'teller' && x.teller.teile.length && !x.teller.krebs); const p = hatHummer(z) && PLAN.PASS.find((id) => z.gef[id]?.teller?.fertig && hummertauglich(z.gef[id].teller)); if (g && hatHummer(z)) dazu(g.schiene && !g.sitzt ? g.platz : g.tisch, 'krebs', `Hummer auf den Teller von ${g.name}`, 'hummer'); else if (p) dazu(p, 'krebs', 'Hummer auf den Teller setzen', 'hummer'); else dazu(hummerHeim(), 'zurueck', hummerHeim() === 'becken' ? 'Hummer zurück ins Becken' : 'Hummer zurück in die Kiste', 'hummer'); }
  if (h?.art === 'brenner') brennerAufgabe(z, dazu);
  const will = Object.values(z.gaeste).filter((g) => g.zustand === 'bestellen').sort((a, b) => a.geduld - b.geduld), wartet = plan.best.length;
  const aufnehmen = () => { for (const g of will) dazu(g.tisch, 'bestellung', STATIONEN[g.tisch].nr ? `Bestellung an Tisch ${STATIONEN[g.tisch].nr} aufnehmen` : `Bestellung von ${g.name} am Stammtisch aufnehmen`, 'bestellung'); };
  const eilig = will.some((g) => g.geduld < g.geduldMax * 0.55); if (!wartet || (eilig && !h)) aufnehmen();
  if (h?.art === 'teller' && h.dreckig) { if (h.anzahl < 4 && wartet < 2) for (const id of naheBei(z, sp, abzuraeumen(z))) dazu(id, 'abraeumen', `${tischName(id)} gleich mitnehmen`, 'abwasch'); if (R.karton) dazu(Object.keys(STATIONEN).find((id) => STATIONEN[id].art === 'muell' && STATIONEN[id].raum === sp.raum) || 'muell', 'weg', 'Kartonteller in den Kübel', 'abwasch'); else dazu('spuele', 'abstellen', spuelerFrei(z, h.anzahl || 1) ? 'Schmutzige Teller in den Geschirrspüler' : 'Schmutzige Teller in die Spüle', 'abwasch'); }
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
  const ohneTeller = plan.best.filter((b) => !b.teller).length + will.length; if (!h && z.stapel < 1) abwasch(z, dazu, frei, ohneTeller);
  if (h?.art === 'stuecke') { for (const w of wohin(z, sp, plan, h.teile, frei)) dazu(...w); } else if (sauber(h)) mitTeller(z, sp, plan, dazu, frei); else if (!h) kochen(z, sp, plan, dazu, frei);
  if (wartet && !(eilig && !h)) aufnehmen();
  if (sp.raum !== 's') weinHolen(); if (zapf && sp.raum !== 's' && !dringend) zapfen();
  if (!h) abwasch(z, dazu, frei, ohneTeller); if (!besuch) putzen(z, sp, dazu);
  if (h?.art === 'scherben') dazu('muell', 'weg', 'Scherben in den Müll', 'weg');
  const drecks = h?.art === 'stuecke' && h.teile.some((t) => t.d >= 0.1); if (h?.art === 'stuecke' && (wartet || drecks)) { const heim = PLAN.VORRAT[h.teile[0].z], einer = z.dackel?.tut === 'bettelt'; if (istGanz(h) && !drecks && heim && steht(z, heim)) dazu(heim, 'zurueck', einer ? 'Das braucht gerade niemand. Ausser einem.' : 'Das braucht gerade niemand: zurücklegen', 'weg'); else dazu('muell', 'weg', einer ? `${zuViele(h.teile) ? 'So viel auf einmal braucht niemand' : 'Das braucht niemand mehr'}. Ausser einem.` : zuViele(h.teile) ? 'So viel auf einmal braucht niemand: in den Müll' : 'Das braucht niemand mehr: in den Müll', 'weg'); }
  if (z.fahrt) fahrtAufgaben(z, sp, plan, dazu, frei, true);      // Speisewagen: was warten kann (die Kanne holen, bevor die Torte am Tisch ist)
  if (h?.art === 'mopp' && !Object.keys(z.pfuetzen).length) dazu('mopp', 'zurueck', 'Mopp zurückhängen', 'weg'); if (h?.art === 'wein' && !(genug(h) && gleich)) dazu('wein', 'zurueck', genug(h) ? 'Wein zurückstellen' : h.rest > 0 ? 'Flasche fast leer: zurück zum Weinwagen' : 'Leere Flasche zurück zum Weinwagen', 'weg');      // schaut der durstige Gast gerade auf seinen Teller, wartet man kurz daneben
  huetteAufgaben(z, sp, dazu, frei, true);      // Berghütte: was Zeit hat (Holz von draussen, das leere Caquelon)
  return geht(z, sp, l, plan);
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
  if (h?.art === 'loescher') dazu('loescher', 'zurueck', 'Löscher zurückhängen', 'weg');
  if (h) return;
  // Zuerst, was gleich schiefgeht: Wer kippt, bleibt dabei, bis die Schale voll ist, und was ansetzt, brennt an
  const genug = (b) => b.n >= K.schale - K.fluss * 0.5;      // jetzt loslassen: Der Kessel läuft noch einen Moment nach
  for (const k of kessel) if (k.g.kippt && k.g.schale && !genug(k.g.schale)) dazu(k.id, 'kippen', `Kessel ${k.nr} weiter kippen (Taste halten), bis die Schale voll ist`, 'retten');
  for (const k of kessel) if (k.g.n > 0 && !k.g.gar && !k.g.kippt && k.g.ruhe > K.ansetzen[k.g.zutat] * 0.55) dazu(k.id, 'ruehren', `Kessel ${k.nr} umrühren, sonst setzt es an`, 'retten');
  // Eine Schale im Schöpftisch ist leer, und darunter steht die Reserve: heraufholen, das ist ein Griff
  for (const p of plaetze) if (!kelleDrin(p.b) && kelleDrin(p.r) && frei(p.id)) dazu(p.id, 'hoch', `Reserve ${N(p.r.zutat)} heraufholen`, 'retten');
  // Schöpfen: wer am längsten vor seinem Tablett steht. Fehlt etwas im Schöpftisch, wartet man damit, solange es noch kommt und der Gast Geduld hat
  const gaeste = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet' && g.platz && z.gef[g.platz].teller && frei(g.platz)).sort((a, b) => (a.seit || 0) - (b.seit || 0));
  const ohne = (g) => rezept(g).teile.filter((t) => !z.gef[g.platz].teller.teile.some((x) => x.z === t.z) && !amTisch(t.z)), eilt = (g) => g.geduld < g.geduldMax * 0.45 || ohne(g).every((t) => !imKessel(t.z) && inSchalen(t.z) < 0.6);
  const schoepfen = (alles) => { for (const g of gaeste) if (alles ? !ohne(g).length : eilt(g)) { if (tablettVoll(z, g.platz)) { dazu(g.platz, 'hinueber', `Tablett für ${g.name} hinüberschieben`, 'schoepfen'); continue; } dazu(g.platz, 'schoepfen', `Schöpfen für ${g.name}`, 'schoepfen'); dazu(g.platz, 'hinueber', `${g.name} hat lange genug gewartet: Tablett hinüberschieben`, 'schoepfen'); } };
  schoepfen(true);
  if (z.stapel < 2 && z.gef.spuele.schmutzig > 0 && frei('spuele')) dazu('spuele', 'waschen', 'Tabletts waschen: Der Stapel ist gleich leer', 'abwasch');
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
  // Abfüllen: Ein Kessel ist gar und hat keine Schale davor. Eine leere vom Regal bringt man gleich mit
  for (const k of kessel) if (gar(k.g) && !k.g.schale && !k.g.kippt && frei(k.id) && !getragen.some((b) => b && !kelleDrin(b)) && inSchalen(k.g.zutat) < K.schale * 1.5) dazu(k.id, 'unterstellen', `Schale unter Kessel ${k.nr} und kippen (Taste halten)`, 'schale');
  schoepfen(false);
  abwasch(z, dazu, frei, gaeste.length); putzen(z, sp, dazu);
}
const tischName = (id) => (STATIONEN[id].stamm ? 'Stammtisch' : `${STATIONEN[id].steh ? 'Stehtisch' : 'Tisch'} ${STATIONEN[id].nr}`);
/** Tische, auf denen nur noch schmutziges Geschirr steht. Am Stammtisch räumt man neben dem Gast ab */
const abzuraeumen = (z) => Object.keys(z.tische).filter((id) => z.tische[id].dreckig && (!z.tische[id].gast || z.gaeste[z.tische[id].gast]?.zustand === 'stamm'));
/** Abräumen und abwaschen. Ein Weg lohnt sich für mehrere Teller, und ein Druck wäscht den ganzen Stapel: Darum erst, wenn Plätze oder Teller knapp werden. An der Raststätte isst draussen, wer keinen Tisch findet. wartet: So viele Bestellungen haben noch keinen Teller */
function abwasch(z, dazu, frei, wartet) {
  const sp = z.gef.spuele, D = datenVon(z.ort), genug = Object.values(z.sp).filter((s) => s.da).length > 1 ? 2 : 1, knapp = z.stapel < (z.t < D.ABEND.dauer ? genug : wartet), eng = regeln(z.ort).ausgabe !== 'schiene' && PLAN.TISCHE.filter((t) => !STATIONEN[t].stamm && !z.tische[t].gast && !z.tische[t].dreckig).length < genug; if (sp.schmutzig > 0 && knapp && frei('spuele')) { if (sp.teile.length) dazu('spuele', sp.teile.some((t) => t.d > 0.05) ? 'waschen' : 'nehmen', `${N(sp.teile[0].z)} aus der Spüle nehmen: Dort warten die Teller`, 'abwasch'); else dazu('spuele', 'waschen', 'Abwaschen: Die Teller werden knapp', 'abwasch'); }
  for (const id of abzuraeumen(z)) if (eng || STATIONEN[id].stamm || (knapp && !sp.schmutzig)) dazu(id, 'abraeumen', `${tischName(id)} abräumen`, 'abwasch');
  if (sp.sauber > 0 && frei('spuele')) dazu('spuele', 'ausraeumen', 'Geschirrspüler ausräumen', 'abwasch'); if (sp.schmutzig > 2 && frei('spuele')) dazu('spuele', 'waschen', 'Den ganzen Stapel abwaschen', 'abwasch');
}
/** Es kommt Besuch: Was am Küchenboden liegt, zeigt der Pfeil auch dem, der gerade im Saal steht. Das Nächste zuerst, und mit Schmutzigem in der Hand gleich das Nächste dazu: So kommt alles in einem Gang weg */
function einsammeln(z, sp, dazu) {
  const h = sp.hand, noch = h?.art === 'stuecke' && h.teile.some((t) => t.d >= 0.1), nimmt = (b) => ['k', sp.raum].includes(b.raum) && (noch ? b.ding.art === 'stuecke' && passt(h.teile, b.ding.teile) : !h);
  for (const i of naheBei(z, sp, Object.values(z.boden).filter(nimmt).map((b) => 'b:' + b.id))) dazu(i, 'aufheben', noch ? 'Das auch noch aufheben, es kommt Besuch' : z.boden[i.slice(2)].ding.art === 'scherben' ? 'Scherben aufheben' : 'Vom Boden aufheben, es kommt Besuch', 'putzen');
}
function putzen(z, sp, dazu, nass) {
  const h = sp.hand, wischen = () => { const l = Object.values(z.pfuetzen), weit = (p) => Math.hypot(p.x - RAUM[p.raum].tuer, p.z - RAUM[p.raum].tuerZ) + (p.raum === sp.raum ? 0 : 1), p = l.sort((a, b) => weit(a) - weit(b))[0]; if (p) { if (h?.art === 'mopp') dazu('p:' + p.id, 'wischen', 'Pfütze aufwischen', 'putzen'); else if (!h && z.geraete.mopp) dazu('mopp', 'nehmen', 'Mopp holen, da ist es rutschig', 'putzen'); } };
  if (nass) { wischen(); return; }
  const besuch = Object.values(z.gaeste).some((g) => ['zurKueche', 'inKueche'].includes(g.zustand)), egal = (b) => besuch || (!z.fahrt && b.ding.art === 'stuecke' && menge(b.ding.teile) < 0.3 && (!regeln(z.ort).kontrolle || Object.keys(z.boden).length < 4));      // Ein Stäbchen, das vom Brett gesprungen ist, stört erst, wenn jemand in die Küche schaut (dann gilt einsammeln)
  if (besuch) einsammeln(z, sp, dazu);
  for (const b of Object.values(z.boden)) if (b.raum === sp.raum && !h && !egal(b) && b.ding.art !== 'muehle' && !b.ding.steht) dazu('b:' + b.id, 'aufheben', b.ding.art === 'scherben' ? 'Scherben aufheben' : 'Vom Boden aufheben (5-Sekunden-Regel)', 'putzen');
  if (z.hummer.los && !h && z.hummer.raum === sp.raum && regeln(z.ort).hummer && !z.hummer.heim) dazu('h', 'fangen', 'Hummer einfangen!', 'hummer'); wischen();
}

/** Die Plätze am Pass, auf denen gerade kein Teller steht */
const pass = (z, frei) => PLAN.PASS.filter((id) => !z.gef[id].teller && frei(id));
/** Ein freier Platz zum Anrichten. lieber: dieser, wenn er frei ist (an der Schiene der, vor dem der Gast steht) */
const passFrei = (z, frei, lieber) => (lieber && !z.gef[lieber].teller && frei(lieber) ? lieber : PLAN.PASS.find((id) => !z.gef[id].teller && frei(id)));
const platz = (z, frei, n) => { const l = PLAN.BRETTER.filter((id) => frei(id) && (!z.gef[id].teile.length || z.gef[id].teile.length + n < MAX_TEILE - 3)); return l.find((id) => !z.gef[id].teile.length) || l[0]; };
/** Sind beide Bretter so voll, dass nichts Neues mehr daraufpasst? dort, n: Und wenn noch n Stücke dorthin kämen? */
const voll = (z, dort, n) => PLAN.BRETTER.every((id) => z.gef[id].teile.length + (id === dort ? n : 0) + 10 >= MAX_TEILE - 3);
/** So viele Stücke, dass auch auf einem leeren Brett kein Schnitt mehr geht */
const zuViele = (l) => l.length >= MAX_TEILE - 3;
/** Liegt etwas, das noch einmal unters Messer muss, auf einem Brett, auf dem kein Schnitt mehr geht? */
const klemmt = (z, plan) => plan.best.some((b) => b.offen.some((o) => PLAN.BRETTER.includes(o.q?.wo) && zuGross(o.l, o.teil) && !schnittplatz(z, o.q.wo)));
/** Beide Bretter voll mit Resten: weg damit, was niemand bestellt hat, am liebsten von diesem Brett (hier), sonst der grösste Haufen */
const bretterRaeumen = (z, plan, dazu, frei, hier) => { const l = PLAN.BRETTER.filter(frei).flatMap((id) => sorten(z.gef[id].teile).filter((x) => !plan.best.some((b) => b.offen.some((o) => o.q?.wo === id && o.q.z === x))).map((x) => ({ id, x, n: von(z.gef[id].teile, x).length }))).sort((a, b) => (b.id === hier) - (a.id === hier) || b.n - a.n)[0]; if (l) dazu(l.id, 'nehmen' + nur(z, { wo: l.id, z: l.x }), `Die Bretter sind voll: ${N(l.x)} wegräumen`, 'nehmen'); };
/** Haben die Stücke l (oder eines, wenn es sie noch nicht gibt) in diesem Topf Platz? Was dem ersten angefangenen Gericht noch fehlt, muss danach auch noch hinein */
const topfPlatz = (z, plan, id, teil, l) => { const nochNicht = (o) => o.teil.art === 'gekocht' && o.q?.wo !== id, erster = plan.best.find((b) => b.offen.some((o) => o.q?.wo === id) && b.offen.some(nochNicht)); const so = (t, q) => (q?.length ? Math.min(q.length, eine(q, t).length || q.length) : 0); return z.gef[id].teile.length + (so(teil, l) || 1) + (erster?.offen || []).filter((o) => nochNicht(o) && o.teil.z !== teil.z).reduce((a, o) => a + (so(o.teil, o.l) || o.teil.stuecke), 0) <= MAX_TEILE; };      // so: Hinein kommt eine Portion, nicht der ganze Haufen
/** Ein Herd für diesen Teil des Rezepts. l: die Stücke, wenn es sie schon gibt. Zu Fertigem, auf das noch jemand wartet, kommt nichts Rohes: Sonst wird es schwarz */
export const herdFrei = (z, plan, frei, teil, l) => {
  const wartet = (id) => plan.best.some((b) => b.offen.some((o) => o.q?.wo === id && dran(z, o))), flach = (t) => { const k = koerper(t), [a, b] = [0, 1, 2].map((i) => k.max[i] - k.min[i]).sort((x, y) => y - x); return a * b; };
  const neu = !l && ZUTATEN[teil.z].fleisch ? flach({ z: teil.z, v: 0, s: [] }) : 0.04, k = herde(teil, z).filter((id) => { const g = z.gef[id]; if (!frei(id) || g.feuer || (!istTopf(id) && wartet(id))) return false; if (istFritteuse(id)) return g.teile.length + Math.min(l?.length || 1, teil.stuecke) <= datenVon(z.ort).GERAET.fritteuse.platz; if (istTopf(id)) return topfPlatz(z, plan, id, teil, l); return !g.teile.length || (!teil.vor && (l || []).concat(g.teile).reduce((a, t) => a + flach(t), l ? 0 : neu) <= FLINK.pfanne && passt(g.teile, l || [1])); });
  return k.find((id) => !z.gef[id].teile.length) || k[0];
};
const amPass = (b, frei) => b.teller && b.teller.wo !== 'hand' && frei(b.teller.wo);
const naheBei = (z, sp, l) => l.slice().sort((a, b) => weit(z, sp, a) - weit(z, sp, b)), ins = (id) => (istTopf(id) ? 'in den Topf' : istFritteuse(id) ? 'in die Fritteuse' : STATIONEN[id].rost ? 'auf den Rost' : 'in die Pfanne');

/** Reicht davon etwas für eine Portion von irgendetwas, das auf der Karte steht? */
const aufDerKarte = (z, l) => sorten(l).some((x) => z.karte.some((g) => GERICHTE[g].teile.some((t) => { const y = t.z === x ? t : vorstufe(t); return y?.z === x && reicht(von(l, x), y); })));
/** Wohin mit den Stücken, die man trägt? Lauter [ziel, a, text, was], das Naheliegende zuerst. Leer, wenn sie gerade niemand braucht */
function wohin(z, sp, plan, l, frei) {
  const s = sorten(l), aus = [], offen = plan.best.flatMap((b) => b.offen.filter((o) => s.includes(o.teil.z)).map((o) => { const mein = o.q?.wo === 'hand' && o.q.wer === sp.id; return { ...o, b, l: mein ? o.l : eine(taugt(l, o.teil), o.teil), mein }; })).filter((o) => o.l.length && (o.mein || reicht(o.l, o.teil)));
  if (l.some((t) => t.d >= 0.1)) { if (aufDerKarte(z, l) && !regeln(z.ort).karton && !schwarz(l)) aus.push(['spuele', 'waschen', `${N(s[0])} abwaschen: Hat ja keiner gesehen`, 'abwasch']); return aus; }
  // Für wen ist es gedacht? Für die Bestellung, der es der Plan gibt. Andere, die noch nichts Besseres haben, kommen erst dran, wenn niemand sonst darauf wartet
  const auch = offen.filter((o) => !o.mein && (!o.q || bretter(z).includes(o.q.wo))), fuer = offen.some((o) => o.mein) ? offen.filter((o) => o.mein) : auch, brett = platz(z, frei, l.length);
  if (fuer.length) {
    const gut = (o) => o.l.every((t) => soweit(t, o.teil)), da = fuer.find((o) => amPass(o.b, frei) && gut(o)); if (da) aus.push([da.b.teller.wo, 'portion', `${N(da.teil.z)} auf den Teller`, 'teller']);
    const neu = fuer.find((o) => !o.b.teller && gut(o)); if (neu && z.stapel > 0 && l.every((t) => neu.b.offen.some((o) => o.teil.z === t.z)) && menge(l) <= menge(neu.l) + 0.1) aus.push(['teller', 'auflegen', `${N(neu.teil.z)} auf einen Teller`, 'teller']);      // das ist genau eine Portion: gleich am Stapel einen Teller nehmen
    const werden = regeln(z.ort).flink ? [] : fuer.filter((o) => zuGross(o.l, o.teil)).map((o) => o.teil.stuecke), eng = (x, n) => z.gef[x].teile.length > 0 && z.gef[x].teile.length + n > MAX_TEILE, hacken = PLAN.BRETTER.filter((x) => frei(x) && schnittplatz(z, x, l.length) && !eng(x, werden[0] || 0)), grob = hacken.length > 0 && fuer.find((o) => zuGross(o.l, o.teil)); if (grob) for (const id of naheBei(z, sp, hacken).sort((a, b) => eng(a, werden.reduce((x, y) => x + y, 0)) - eng(b, werden.reduce((x, y) => x + y, 0)))) aus.push([id, 'zack', `ZACK! ${ZUTATEN[grob.teil.z].mehr || N(grob.teil.z)} schneiden`, 'schneiden'], [id, 'hand', `${N(grob.teil.z)} von Hand schneiden`, 'schneiden']);
    for (const o of [...fuer, ...auch.filter((x) => !fuer.includes(x) && !zuGross(x.l, x.teil))]) if (!grob && !zuGross(o.l, o.teil) && o.teil.art !== 'roh' && !gut(o)) { const k = herdFrei(z, plan, frei, o.teil, o.l); if (k) aus.push([k, 'ablegen', `${N(o.teil.z)} ${ins(k)}`, 'ablegen']); }
    if (z.stapel > 0) for (const id of naheBei(z, sp, PLAN.BRETTER.filter((x) => frei(x) && passt(z.gef[x].teile, l)))) if (fuer.some((o) => !o.b.teller && o.b.offen.every((x) => (x.q ? (x.q.wo === id || (x.q.wo === 'hand' && x.q.wer === sp.id)) && x.l.every((t) => soweit(t, x.teil)) : ZUTATEN[x.teil.z].fertig)))) aus.push([id, 'tellern', `${N(s[0])} gleich auf einen Teller`, 'teller']);      // Rohes ist nach dem Hieb fertig
    const dazu = brett && PLAN.BRETTER.find((id) => frei(id) && passt(z.gef[id].teile, l) && fuer.some((o) => gut(o) && o.b.offen.some((x) => x.q?.wo === id && bereit(x.l, x.teil)))); const ueber = brett && voll(z, brett, l.length) && fuer.every((o) => PLAN.BRETTER.some((id) => reicht(taugt(z.gef[id].teile, o.teil), o.teil))); if (brett && !ueber && !(zuViele(l) && fuer.every((o) => zuGross(o.l, o.teil)))) aus.push([dazu || brett, 'ablegen', `${N(s[0])} kurz aufs Brett legen`, 'ablegen']);      // dazu: zu dem, was auf denselben Teller kommt, dann ist es nachher ein Griff. ueber: Die Bretter sind voll, und davon liegt dort noch genug. Das hier ist der Rest, den man eben weggeräumt hat
    if (!brett && z.stapel > 0) { const o = fuer.find((x) => !x.b.teller && gut(x)), p = o && passFrei(z, frei); if (p) aus.push([p, 'tellern', `${N(o.teil.z)} auf einen Teller, am Pass`, 'teller']); }      // Die Bretter sind voll
  } else if (brett && plan.best.length && !istGanz({ art: 'stuecke', teile: l }) && !schwarz(l) && !ZUTATEN[s[0]].fertig && aufDerKarte(z, l) && !voll(z, brett, l.length) && !klemmt(z, plan)) aus.push([brett, 'ablegen', `${N(s[0])} aufs Brett: Das reicht für den Nächsten`, 'ablegen']);
  return aus;
}
/** Mit einem sauberen Teller in der Hand: reihum, bis alles darauf ist, dann zum Gast */
function mitTeller(z, sp, plan, dazu, frei) {
  const h = sp.hand, b = plan.teller.find((x) => x.wo === 'hand' && x.wer === sp.id)?.b, seiner = schiene(z) && b?.g.platz, p = passFrei(z, frei, seiner), glocke = regeln(z.ort).ausgabe === 'glocke';
  if (b && !b.offen.length) {
    const f = zuTun(z, h, b.g); if (f.hand && p) dazu(p, 'abstellen', 'Teller zum Anrichten abstellen', 'teller');
    if (!f.hand && f.was.length) for (const id of naheBei(z, sp, PLAN.PASS.filter(frei)).sort((x, y) => (y === seiner) - (x === seiner))) dazu(id, 'drauf', `${draufText(h, f.was)}, am Pass`, 'anrichten');
    const eng = !p && (f.hand || f.was.length) && 'Der Pass ist voll: Platz machen oder so servieren';      // es fehlt noch etwas, und nirgends lässt er sich hinstellen
    if (b.g.bald) { if (p) dazu(p, 'abstellen', 'Teller für den Reisecar bereitstellen', 'teller'); return; }
    if (glocke) { if (p) dazu(p, 'abstellen', 'Den fertigen Teller auf die Ausgabe stellen', 'teller'); } else if (schiene(z)) dazu(b.g.platz, 'reichen', eng || `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(b.g.tisch, 'servieren', eng || `Servieren ${beiWem(b.g)}`, 'servieren'); return;
  }
  if (b) {
    for (const o of b.offen) if (o.q && o.q.wo !== 'hand' && frei(o.q.wo) && dran(z, o)) dazu(o.q.wo, 'portion', `${N(o.teil.z)} auf den Teller`, 'teller');
    for (const { teil, q } of b.offen) if (!q && ZUTATEN[teil.z].fertig && (h.teile.length || p || b.offen.length < 2)) dazu(PLAN.VORRAT[teil.z], 'auflegen' + (teil.z === 'apfelmus' ? (b.g.wunsch === 'drauf' ? ':drauf' : ':daneben') : ''), `${N(teil.z)} dazu${teil.z === 'apfelmus' ? (b.g.wunsch === 'drauf' ? ', mitten drauf' : ', daneben') : ''}`, 'teller');
  }
  if (!b && h.teile.length && pass(z, frei).length < 2 && plan.best.some((x) => !x.teller)) dazu('muell', 'weg', 'Teller leeren, den braucht niemand mehr', 'weg');      // der letzte freie Platz am Pass gehört dem, worauf jemand wartet
  if (p) dazu(p, 'abstellen', 'Teller abstellen, Hände frei machen', 'teller'); else if (!h.teile.length) dazu('teller', 'zurueck', 'Teller zurückstellen', 'weg'); else if (plan.best.length) dazu('muell', 'weg', b ? 'Der Pass ist voll: Teller leeren' : 'Teller leeren, den braucht niemand mehr', 'weg');
}
/** Nimmt man das einfach aus dem Vorrat? (Die Torte im Speisewagen nicht: Von der schneidet man) */
const schale = (x) => STATIONEN[PLAN.VORRAT[x]]?.art === 'vorrat';
/** Alles nehmen, wenn alles dort dieselbe Sorte ist, sonst nur die eine */
const nur = (z, q) => (sorten(z.gef[q.wo].teile).length > 1 ? ':' + q.z : '');
/** Mit leeren Händen: kochen */
function kochen(z, sp, plan, dazu, frei) {
  const R = regeln(z.ort), glocke = R.ausgabe === 'glocke', schlag = (x) => ZUTATEN[x]?.aus?.schlag, zuletzt = [];      // glocke: In der Berghütte läutet man, statt zu servieren. schlag: Das entsteht in der Pfanne aus einem Ei, das man aufschlägt
  const ware = (o) => !o.q && ZUTATEN[o.teil.z].fertig && schale(o.teil.z), da = (o) => o.q && o.q.wo !== 'hand' && frei(o.q.wo) && dran(z, o), rang = (o) => (PFANNEN.includes(o.q.wo) ? 0 : istFritteuse(o.q.wo) ? 1 : istTopf(o.q.wo) ? 2 : 3);
  /** Was fertig ist, kommt auf einen Teller: Den nimmt man gleich dort vom Stapel. Steht er schon am Pass, geht man mit ihm reihum */
  const sammeln = (b, l) => { const o = l.sort((x, y) => rang(x) - rang(y))[0]; if (amPass(b, frei)) dazu(b.teller.wo, 'nehmen', `Teller nehmen: ${N(o.teil.z)} ist so weit`, 'teller'); else if (!b.teller && z.stapel > 0) dazu(o.q.wo, 'tellern', `${N(o.teil.z)} auf einen Teller`, 'teller', 'nehmen' + nur(z, o.q)); };      // Liegt in derselben Pfanne noch Rohes, nimmt man nur das Fertige heraus: Sonst trägt man das Rohe mit, legt es zurück, und das Fertige gleich wieder dazu
  const raeumen = () => bretterRaeumen(z, plan, dazu, frei);
  /** Der Topf ist so voll, dass das Fehlende (l) für die Bestellung b nicht mehr hineinpasst: heraus mit dem, was am ehesten warten kann */
  const entlasten = (teil, l, b) => { const zuerst = plan.best.slice(0, plan.best.indexOf(b) + 1); for (const id of PLAN.TOEPFE.filter(frei)) { const g = z.gef[id], x = g.feuer || topfPlatz(z, plan, id, teil, l) ? null : sorten(g.teile).map((y) => ({ y, n: von(g.teile, y).length - zuerst.flatMap((x) => x.offen).filter((o) => o.q?.wo === id && o.q.z === y).reduce((a, o) => a + o.l.length, 0) })).sort((a, b) => b.n - a.n)[0]; if (x?.n > 2) dazu(id, 'nehmen' + nur(z, { wo: id, z: x.y }), `Der Topf ist voll: ${N(x.y)} herausnehmen`, 'nehmen'); } };
  /** Kein Herd mehr frei, und in einer Pfanne liegt nur, was niemand braucht: heraus damit */
  const pfanneRaeumen = (teil) => { const id = herde(teil, z).find((x) => PFANNEN.includes(x) && frei(x) && !z.gef[x].feuer && z.gef[x].teile.length && z.gef[x].teile.every((t) => t.k > 0.5) && !plan.best.some((b) => b.offen.some((o) => o.q?.wo === x))); if (id) dazu(id, 'nehmen', `Den Rest aus der Pfanne nehmen: ${N(z.gef[id].teile[0].z)} braucht gerade niemand`, 'weg'); };
  if (pass(z, frei).length < 1 && plan.best.some((b) => !b.teller)) { const alt = plan.teller.find((p) => p.wo !== 'hand' && !p.b && frei(p.wo)); if (alt) dazu(alt.wo, 'nehmen', 'Den Teller will niemand: Der Pass ist voll', 'teller'); }
  for (const id of PLAN.TOEPFE) { const g = z.gef[id]; if (!g.teile.length || !frei(id) || g.ruhe <= HERD.ueberkochen * 0.62) continue; if (aufDerKarte(z, g.teile)) dazu(id, 'ruehren', 'Umrühren, sonst kocht es über!', 'kochen'); else dazu(id, 'nehmen', 'Den Rest aus dem Topf nehmen: Das reicht für niemanden', 'weg'); }
  for (const id of PFANNEN) { const g = z.gef[id], t = !g.feuer && g.hitze && frei(id) && g.teile.find((x) => x.z !== 'spiegelei' && wendet(x, plan.best.some((b) => b.g.wunsch === 'dunkel' && b.offen.some((o) => o.l.includes(x))))); if (t) dazu(id, 'wenden', `${N(t.z)} wenden: Unten ist es golden`, 'kochen'); }
  for (const b of plan.best) { const l = b.offen.filter((o) => da(o) && brater(z).includes(o.q.wo) && z.gef[o.q.wo].hitze && o.l.some((t) => Math.max(...t.b) > GAR.eilt)); if (l.length) sammeln(b, l); }      // Wird es gleich schwarz, wartet es nicht auf den Rest
  for (const b of plan.best) {
    if (!b.offen.length) {
      if (!amPass(b, frei) || b.teller.t.ruft !== undefined) continue; const t = b.teller.t, wo = b.teller.wo, f = zuTun(z, t, b.g);
      if (f.hand) dazu(wo, 'mini', b.g.wunsch ? `Von Hand anrichten: ${datenVon(z.ort).WUENSCHE[b.g.wunsch].tu}` : 'Von Hand anrichten: Pannen verstecken', 'anrichten'); else if (f.was.length) dazu(wo, 'drauf', draufText(t, f.was), 'anrichten');
      else if (b.g.bald) continue; else if (glocke) { if (t.fertig) dazu('glocke', 'laeuten', 'Läuten: Der Teller steht bereit, der Gast holt ihn selbst', 'servieren'); } else if (wo === b.g.platz) dazu(wo, 'reichen', `Teller für ${b.g.name} hinüberreichen`, 'servieren'); else dazu(wo, 'nehmen', 'Fertigen Teller nehmen', 'teller'); continue;
    }
    const teile = b.offen.filter((o) => !ware(o)), fertig = teile.filter(da);
    if (fertig.length === teile.length) { if (fertig.length) sammeln(b, fertig); else if (amPass(b, frei)) dazu(b.teller.wo, 'nehmen', `Teller nehmen: Es fehlt noch ${N(b.offen[0].teil.z)}`, 'teller'); else if (!b.teller) dazu('teller', 'nehmen', 'Teller holen', 'teller'); continue; }
    for (const o of teile.sort((x, y) => !!ZUTATEN[x.teil.z].fleisch - !!ZUTATEN[y.teil.z].fleisch)) {      // Was am längsten dauert, zuerst: Gemüse vor dem Fleisch. So wird alles miteinander fertig
      const { teil, q, l } = o; if (da(o) || q?.wo === 'hand') continue;
      if (!q && !schale(teil.z)) { if (!b.teller && z.stapel > 0 && frei(PLAN.VORRAT[teil.z])) dazu(PLAN.VORRAT[teil.z], 'abschneiden', 'Ein Stück Torte auf einen Teller', 'schneiden'); continue; }      // die Torte im Speisewagen steht unter der Glasglocke (fahrt.js)
      if (!q) { const Z = ZUTATEN[teil.z], n = griff(z, teil.z), h = teil.art === 'roh' || herdFrei(z, plan, frei, teil); if (teil.stuecke > 1 && !Z.fertig && !Z.portion) { if (voll(z)) { raeumen(); continue; } if (!R.flink && !platz(z, frei, Math.max(n, teil.stuecke))) continue; }      // Schneidet auf beiden Brettern schon jemand, holt man noch nichts
      const holen = () => dazu(PLAN.VORRAT[teil.z], 'nehmen', `${n > 1 ? Z.mehr : Z.name} holen`, 'holen'); if (h) holen(); else { if (teil.art === 'gebraten') pfanneRaeumen(teil); if (!Z.fleisch && platz(z, frei, 9)) zuletzt.push(holen); } continue; }      // Ist kein Herd frei, schneidet man schon einmal vor
      if (!frei(q.wo)) continue;      // da ist schon jemand dran
      const pfanne = PFANNEN.includes(q.wo); if (istTopf(q.wo)) { if (salzlos(z, z.gef[q.wo])) zuletzt.push(() => dazu(q.wo, 'ruehren', 'Umrühren und salzen', 'kochen')); } else if (istFritteuse(q.wo)) continue;      // beide kochen ohne Aufsicht
      else if (pfanne && schlag(teil.vor)) dazu(q.wo, 'schlagen', `${N(teil.vor)}: das Ei aufschlagen`, 'kochen');
      else if (pfanne && teil.vor) { if (!zuGross(l, teil)) dazu(q.wo, 'druecken', `${N(teil.vor)}: die Kartoffel zusammendrücken`, 'kochen'); else if (platz(z, frei, l.length)) dazu(q.wo, 'nehmen' + nur(z, q), `${N(teil.z)} ist zu grob für eine ${N(teil.vor)}: noch einmal schneiden`, 'nehmen'); }
      else if (pfanne) continue;      // gewendet wird oben
      else if (zuGross(l, teil) && q.wo !== 'schneider' && !schnittplatz(z, q.wo)) { if (zuViele(von(z.gef[q.wo].teile, q.z))) dazu(q.wo, 'nehmen' + nur(z, q), `${N(teil.z)}: So viele Stücke, da geht kein Schnitt mehr`, 'nehmen'); else if (PLAN.BRETTER.some((x) => x !== q.wo && frei(x) && (!z.gef[x].teile.length || schnittplatz(z, x, Math.max(von(z.gef[q.wo].teile, q.z).length, teil.stuecke))))) dazu(q.wo, 'nehmen' + nur(z, q), `Das Brett ist voll: ${N(teil.z)} aufs andere`, 'nehmen'); else bretterRaeumen(z, plan, dazu, frei, q.wo); }      // Auf dem Brett liegt so viel, dass kein Schnitt mehr geht
      else if (zuGross(l, teil) && (q.wo === 'schneider' || schnittplatz(z, q.wo))) { if (q.wo === 'schneider') dazu(q.wo, 'nehmen', `${N(teil.z)} aus der Schneidemaschine nehmen`, 'nehmen'); else dazu(q.wo, 'zack', `ZACK! ${N(teil.z)} schneiden`, 'schneiden'); dazu(q.wo, 'mini', `${N(teil.z)} von Hand schneiden`, 'schneiden'); }
      else if (teil.art !== 'roh' && herdFrei(z, plan, frei, teil, l)) dazu(q.wo, q.wo === 'schneider' ? 'nehmen' + nur(z, q) : 'holen', `${N(teil.z)} vom Brett nehmen`, 'nehmen', 'nehmen' + nur(z, q)); else if (teil.art === 'gekocht') entlasten(teil, l, b); else if (teil.art === 'gebraten') pfanneRaeumen(teil);
    }
    const heiss = fertig.filter((o) => brater(z).includes(o.q.wo)); if (heiss.length && teile.some((o) => o.teil.art === 'gebraten' && (!o.q || bretter(z).includes(o.q.wo)) && !herdFrei(z, plan, frei, o.teil, o.q ? o.l : undefined))) sammeln(b, heiss);      // Was schon fertig ist, versperrt dem Rest den Herd: Es kommt voraus auf den Teller
  }
  for (const f of zuletzt) f();
}

// ---------- Wer macht was? ----------
const weit = (z, s, ziel) => { const o = ortVon(z, ziel); return o ? Math.hypot(o.x - s.x, o.z - s.z) + (o.raum !== s.raum ? 6 : 0) : 2; };
/** Die passende Aufgabe für diesen Spieler. Bei mehreren Köchen bekommt jede Aufgabe, wer am nächsten steht. bisher: sein letzter Hinweis (dann springt der Pfeil nicht hin und her). */
/** Essensschlacht: An Arbeit ist nicht zu denken. Wer nichts zum Werfen hat, findet das Nächste am Boden oder in den Kisten */
function nachschub(z, sp) {
  if (z.schlacht.an !== 'los' || sp.hand) return null; const l = [...Object.values(z.boden).filter((b) => b.raum === sp.raum && b.ding.art === 'stuecke').map((b) => ({ ziel: 'b:' + b.id, a: 'aufheben', text: 'Nachschub! Aufheben und werfen' })), ...Object.entries(STATIONEN).filter(([, s]) => s.art === 'vorrat' && s.raum === sp.raum && !s.zu).map(([id]) => ({ ziel: id, a: 'nehmen', text: 'Nachschub holen und werfen' }))];
  return l.map((x) => [weit(z, sp, x.ziel), x]).sort((a, b) => a[0] - b[0])[0]?.[1] || null;
}
export function hinweis(z, sp, bisher = null) {
  amOrt(z.ort);
  if (z.ort === HALLE) return lagerHinweis(z, sp);
  { const v = regeln(z.ort).haken?.hinweis; if (v) return v(z, sp); }      // ein Versuch (proben/)
  if (z.schlacht?.an) return nachschub(z, sp);
  if (sp.tut?.je) return null;      // mitten im Abwasch oder beim Schöpfen: stehen bleiben, es geht von selbst weiter
  const plan = planen(z, sp), da = Object.values(z.sp).filter((s) => s.da && !s.traeger && (!s.ruht || s.id === sp.id)).map((s) => (s.id === sp.id ? sp : s)), weg = new Set(), frei = [];
  for (const s of da) { if (s.mini || s.tut?.je) { weg.add(s.mini || s.tut.z); continue; } if (!s.hand) { frei.push({ s, l: aufgaben(z, s, plan) }); continue; } const x = aufgaben(z, s, plan)[0]; if (s.id === sp.id) return x || null; if (x && !x.ziel.startsWith('pass')) weg.add(x.ziel); }
  const treu = (s, x) => (s.id === sp.id && bisher && x.ziel === bisher.ziel && x.a === bisher.a ? 1.2 : 0);
  while (frei.length) {
    let best = null; for (const f of frei) for (let i = 0, n = 0; i < f.l.length && n < 2; i++) { const x = f.l[i]; if (weg.has(x.ziel)) continue; n++; const t = treu(f.s, x); if (n > 1 && !t) continue; const d = weit(z, f.s, x.ziel) + i * 0.5 - t; if (!best || d < best.d) best = { f, x, d }; }
    if (!best) return null; if (best.f.s.id === sp.id) return best.x; weg.add(best.x.ziel); frei.splice(frei.indexOf(best.f), 1);
  }
  return null;
}
