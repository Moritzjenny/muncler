// Versuch 2 «Das Wanderschnitzel»: Es gibt ein einziges Schnitzel, und jeder im Saal hat Schnitzel bestellt.
// Der Gast schneidet sich ein Stück ab und kaut es mit geschlossenen Augen. So lange gehört das Schnitzel uns: wegziehen, werfen, dem Nächsten geben. Geld gibt es nur für jeden neuen Gast, und für jeden mehr.
// Macht einer die Augen auf, und sein Teller ist leer, wird es still (stille.js): Alle erstarren. Hält er das Bild für Kunst, geht er zufrieden. Sonst springt er auf und rennt dem Schnitzel nach.
// Wer es erwischt, beisst ab, kaut mit geschlossenen Augen und lässt es sich wieder wegreissen. Jeder Bissen macht es kleiner. Wer es in der Hand hat, kann läuten: Dann ist Schluss, und das Geld gehört uns. Ist es vorher aufgegessen, nur die Hälfte.
import { CUISINE } from '../orte/cuisine.js';
import { GERICHTE, ABEND, GETRAGEN } from '../daten.js';
import { STATIONEN, TISCHE, freihalten, wegweiser } from '../grundriss.js';
import { koerper, neuesStueck, N_TEILER, D_TEILER } from '../form.js';
import { versuch } from './bauen.js';
import { STILLE_HAKEN, stilleBeginnen, stilleLeeren, tableau } from './stille.js';

/** Alle Zahlen des Versuchs. Zeiten in Sekunden, Listen nach Anzahl Köche */
export const W = {
  bissen: [0.03, 0.06, 0.12],            // so viel vom ganzen Schnitzel nimmt der erste, der zweite, der dritte Bissen eines Gasts. Dann ist er satt
  schnitt: 1.5, kaut: 5.2, flattert: 1.4, satt: 1.8,      // so lange schneidet er (Augen offen), so lange kaut er (Augen zu), so lange vorher flattern die Lider, so lange bleibt er satt noch sitzen
  preis: 10,                             // Franken für den ersten Gast, für den zweiten das Doppelte, für den dritten das Dreifache …
  gast: [0, 11, 7.5, 6, 5], geduld: [0, 55, 40, 36, 32], tische: [[0, 2], [2, 3], [4, 4]],      // alle so viele Sekunden kommt jemand, so lange wartet er, ab so vielen Bedienten sind so viele Tische offen
  tempo: [0, 2.2, 2.4, 2.5, 2.6], greift: 0.52, eng: 0.36, langt: 1.12, beisst: 0.4, meute: 5,      // so schnell rennt ein Verfolger, so nah schnappt er zu (im Gedränge später), so weit langt er auf einen Tisch, so viele rennen höchstens
  puste: 15, ruht: 3, liegt: 2.2, strampelt: 4.5,      // so lange rennt er, dann hat er Seitenstechen; umgerannt liegt er; getragen strampelt er sich los
  pause: 9,                              // mindestens so lange liegt zwischen zwei Stillen. Macht vorher noch einer die Augen auf, springt er gleich auf
  traegt: 0.86, putzen: 0.5,             // so viel langsamer läuft man mit dem Schnitzel, so lange wischt man es ab
  fertig: 0.012, nah: 1.75,              // kleiner ist es kein Schnitzel mehr. So nah am Tisch legt man es im letzten Moment noch zurück
  fang: 0.85, schnappt: 0.45, teller: 0.46, weit: 7.4, winkel: 0.62,      // so nah fängt ein Koch, so nah schnappt ein Verfolger, so nah am Teller landet es darauf, so weit und so schräg zielt ein Wurf
};
const R3 = (x) => Math.round(x * 1000) / 1000, VOR = 0.22, weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);      // VOR: So weit vor der Tischmitte steht der Teller (wie im Bild)
GERICHTE.wa_schnitzel = { ort: 'probe-schnitzel', ab: 1, einfach: true, name: 'Das Schnitzel', zusatz: 'unser einziges', preis: 10, teile: [{ z: 'schnitzel', art: 'gebraten', stuecke: 1 }] };

// ---------- Das Schnitzel ----------
export const istEs = (d) => d?.art === 'stuecke' && d.teile.some((t) => t.z === 'schnitzel');
/** Liegt es bei diesem Gast auf dem Teller? */
export const liegt = (g) => !!g?.teller?.teile?.length;
const ding = (t) => ({ art: 'stuecke', teile: [t] }), neues = (k) => Object.assign(neuesStueck(k.nr++, 'schnitzel', 11), { b: [1, 1, 1.05, 1, 1, 1], k: 1 });      // goldbraun, durch und anderthalbmal so gross wie sonst (11)
/** Ein Bissen: ein gerader Schnitt am Rand, der diesen Teil vom Rest wegnimmt. Schnitte, die man nicht mehr sieht, fallen weg */
export function abbeissen(st, teil, w) {
  const n = [Math.cos(w), 0, Math.sin(w)], alt = koerper(st), mit = (d) => ({ ...st, s: [...st.s, Math.round(n[0] * N_TEILER), 0, Math.round(n[2] * N_TEILER), Math.round(d * D_TEILER)] });
  let a = -0.4, b = 0.4; for (let i = 0; i < 17; i++) { const m = (a + b) / 2; let v = 0; try { v = koerper(mit(m)).volumen || 0; } catch { v = 0; } if (v > alt.volumen * (1 - teil)) b = m; else a = m; }
  let neu = mit(b); for (let i = neu.s.length - 8; i >= 0; i -= 4) { const s = [...neu.s.slice(0, i), ...neu.s.slice(i + 4)]; if (Math.abs(koerper({ ...neu, s }).volumen - koerper(neu).volumen) < koerper(neu).volumen * 1e-6) neu = { ...neu, s }; }
  return mittig(neu);
}
const mittig = (st) => { const m = koerper(st).mitte; return { ...st, p: [-m[0], 0.012, -m[2]], q: [0, 0, 0, 1] }; };      // es liegt in der Mitte des Tellers
/** Wo ist es? { art, x, z, y, s | g | b | f } oder null. Ein Schnitzel gibt es immer nur an einem Ort */
export function woIstEs(k) {
  const z = k.z; for (const s of Object.values(z.sp)) if (istEs(s.hand)) return { art: 'hand', x: s.x, z: s.z, s }; for (const g of Object.values(z.gaeste)) { if (g.hat) return { art: 'gast', x: g.x, z: g.z, g }; if (g.hut) return { art: 'kopf', x: g.x, z: g.z, g }; if (liegt(g)) { const q = STATIONEN[g.tisch]; return { art: 'teller', x: q.x, z: q.z, g }; } }
  for (const f of k.fluege) if (istEs(f.ding)) return { art: 'luft', x: f.x, z: f.z, f }; for (const b of Object.values(z.boden)) if (istEs(b.ding)) return { art: 'boden', x: b.x, z: b.z, b }; return null;
}

// ---------- Was sie sagen ----------
const SAGT = {
  bestellt: ['Das Schnitzel, bitte!', 'Einmal das berühmte Schnitzel!', 'Man hat mir vom Schnitzel erzählt.', 'Ich nehme, was alle nehmen.', 'Schnitzel. Aber ein grosses!', 'Gibt es noch Schnitzel?'],
  gross: ['Prachtvoll! So gross!', 'Das reicht ja für zwei!', 'Endlich ein ehrliches Stück!'], mittel: ['Genau die richtige Grösse.', 'Fein geschnitten!', 'Nicht so ein Klotz wie anderswo.'], klein: ['Ah! Nouvelle Cuisine!', 'Klein, aber was für ein Schnitzel!', 'Weniger ist mehr.'],
  winzig: ['Ein Hauch von Schnitzel!', 'So konzentriert!', 'Man schmeckt die Idee eines Schnitzels.', 'Mutig. Sehr mutig.'], staub: ['Ist das … Schnitzelstaub? Exquisit!', 'Ich sehe nichts. Ich schmecke ALLES.', 'Das ist kein Essen mehr. Das ist Kunst.'],
  dreck: ['So schön gepfeffert!', 'Ist das Trüffel?', 'Kräuterkruste! Herrlich!', 'Es knirscht. Meersalz?'], steht: ['Oh, es steht schon da! Was für ein Service!'],
  kaut: ['Mmmmh …', 'Mmmh! Zum Augenschliessen!', 'Ooooh …', 'Hmmm, ja …', 'Mmmh-mmh-mmh.'], satt: ['Köstlich! Und so viel!', 'Ich platze gleich.', 'Das beste Schnitzel meines Lebens!', 'Ich komme wieder. Mit dem ganzen Verein!'],
  los: ['MOMENT MAL! MEIN SCHNITZEL!', 'HE! DAS IST MEINS!', 'SCHNITZELDIEBE!', 'STEHEN BLEIBEN!', 'HER DAMIT!', 'DA LÄUFT MEIN ESSEN!'], dort: ['DER DA ISST MEIN SCHNITZEL!', 'WARUM HAT DER MEINS?!'], kopie: ['Das hatten wir schon. UND WO IST MEIN SCHNITZEL?', 'Eine Kopie! SCHNITZEL HER!'],
  kunst: ['Ah! Eine Skulptur!', 'Ist das ein echter Muncler?', 'So lebensecht! Diese Verzweiflung!', 'Was will uns das sagen? Grossartig!', 'Zeitgenössisch. Mutig.', 'Das hätte mein Kind auch gekonnt. Bravo!', 'Ich bin satt. Satt an Schönheit!'],
  schnappt: ['HAB ICH DICH!', 'MEINS!', 'HA!'], wieder: ['SCHON WIEDER?!', 'EBEN HATTE ICH ES NOCH!', 'NICHT NOCHMALS!'], boden: ['Fünf-Sekunden-Regel!', 'Dreck reinigt den Magen!'], puste: ['Moment … Seitenstechen …', 'Ich … kann … nicht …', 'Kurz … verschnaufen …'], genug: ['Ich gebe auf. Ich gehe zum Italiener.', 'Mir reichts! Ich bin satt vom Rennen.'],
  frisur: ['Halten Sie still, Sie haben da was!', 'GUTEN APPETIT, HERR NACHBAR!'], hunger: ['Dann esse ich eben daheim.', 'Ich gehe zum Italiener.', 'Gibt es hier überhaupt ein Schnitzel?'], hut: ['Mir ist so warm obenrum.', 'Riecht es hier nach Schnitzel?', 'Es zieht gar nicht mehr am Kopf.'], umgerannt: ['UFF!', 'Meine Brille!', 'FOUL!', 'Mein Rücken!'],
  ausrede: ['Nur kurz gewendet!', 'Ich habe es warm gehalten!', 'Gewicht geprüft. Alles in Ordnung!', 'Es wollte sich die Beine vertreten.', 'Qualitätskontrolle!', 'Es hatte Heimweh. Hier ist es wieder.', 'Nur nachgesalzen!', 'Ich habe ihm etwas vorgelesen.'],
};
const groesse = (r) => (r > 0.6 ? 'gross' : r > 0.33 ? 'mittel' : r > 0.15 ? 'klein' : r > 0.05 ? 'winzig' : 'staub');

// ---------- Am Tisch ----------
export const hetzer = (z) => Object.values(z.gaeste).filter((g) => g.jagt);
const neu = (k, g) => k.neu('gaeste/' + g.id), sitzt = (g) => g.iss && !g.jagt && g.zustand !== 'geht', tischeJetzt = (k) => { let n = 2; for (const [ab, t] of W.tische) if (k.z.wander.n >= ab) n = t; return k.leute < 2 ? Math.min(3, n) : n; };
function tut(k, g, art, dauer) { Object.assign(g.iss, { art, seit: R3(k.z.t), bis: dauer === undefined ? 0 : R3(k.z.t + dauer) }); g.zustand = g.jagt ? 'jagt' : ['schneidet', 'kaut'].includes(art) ? 'isst' : 'stamm'; g.warten = 1e9; neu(k, g); }      // «stamm» heisst: Er sitzt einfach da, und keine gewöhnliche Regel rührt ihn an. «jagt» kennt auch keine
/** Ein Gast hat Platz genommen */
function setzen(k, g, erster) {
  g.iss = { art: 'karte', n: 0, seit: 0, bis: 0 }; g.teller = { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }; tut(k, g, 'karte', W.geduld[k.leute] * (k.z.wander.n < 2 ? 1.5 : 1)); const da = Object.values(k.z.boden).find((b) => b.tisch === g.tisch && istEs(b.ding));
  if (erster) return; if (da) { delete k.z.boden[da.id]; k.neu('boden/' + da.id); k.sagt(g, SAGT.steht[0], 2.6); hinlegen(k, g, da.ding); } else k.sagt(g, k.wahl(SAGT.bestellt), 2.6);
}
/** Das Schnitzel kommt auf seinen Teller. Für einen neuen Gast gibt es sofort Geld */
function hinlegen(k, g, d, wer, geworfen) {
  const z = k.z, S = z.wander, t = d.teile.find((x) => x.z === 'schnitzel'), I = g.iss; g.teller.teile = [mittig(t)]; k.ereignis('liegtda', { g: g.id, wer, geworfen: !!geworfen }); if (wer !== undefined && wer !== null) k.zaehle(wer, 'serviert');
  if (I.art !== 'karte') { neu(k, g); return; }      // beim Kauen merkt er nichts
  S.n++; const geld = W.preis * S.n; z.geld += geld; k.neu('geld'); k.neu('wander'); k.zahlen.bedient = S.n; k.album.push({ teller: { art: 'teller', teile: [{ ...S.stueck }], sauce: [], gruen: [] }, gericht: 'wa_schnitzel', gast: g.name, note: S.n, makel: [], zeile: `Gast ${S.n}: ${g.name}, ${geld} Fr.` });
  k.ereignis('zahlt', { g: g.id, n: geld }); k.ereignis('bedient', { g: g.id, n: S.n, geld, wer }); if (S.n > 1) k.sagt(g, k.wahl(t.d > 0.3 ? SAGT.dreck : SAGT[groesse(S.rest)]), 2.4); schneiden(k, g);
}
function schneiden(k, g) { tut(k, g, 'schneidet', W.schnitt); k.ereignis('schneidet', { g: g.id }); }
/** Er beisst ab. Gibt das Stück zurück, das übrig bleibt, oder null: Das war das letzte */
function beissen(k, g, t) {
  const S = k.z.wander, I = g.iss, weg = W.bissen[Math.min(I.n, W.bissen.length - 1)], letzte = S.rest - weg < W.fertig, st = letzte ? null : abbeissen(t, weg / S.rest, k.r() * Math.PI * 2); I.n++; S.bissen++; S.rest = letzte ? 0 : R3(S.rest - weg); if (st) S.stueck = st; k.neu('wander'); k.ereignis('bissen', { g: g.id, n: I.n, rest: S.rest, letzte });
  if (letzte) { k.schlussmit = 'alle'; k.werHatEs = g.name; k.schlussAb = k.uhr + 2.4; } return st;
}
/** Seine Zeit ist um */
function weiter(k, g) {
  const z = k.z, I = g.iss, S = z.wander; if (g.jagt) return weiterJagen(k, g);
  switch (I.art) {
    case 'karte': k.zahlen.gegangen++; k.sagt(g, k.wahl(SAGT.hunger), 3); return aufstehen(k, g);
    case 'schneidet': { const t = g.teller.teile[0]; if (!t) return tut(k, g, 'kaut', 0.4); const st = beissen(k, g, t); g.teller.teile = st ? [st] : []; if (!st) return tut(k, g, 'satt', 9); if (I.n >= W.bissen.length) { k.sagt(g, k.wahl(SAGT.satt), 2.6); return tut(k, g, 'satt', W.satt); } if (k.r() < 0.6) k.sagt(g, k.wahl(SAGT.kaut), 2.2); return tut(k, g, 'kaut', W.kaut * (0.92 + k.r() * 0.16)); }
    case 'kaut': {      // Augen auf!
      if (liegt(g)) return schneiden(k, g); const q = STATIONEN[g.tisch], s = k.koeche.find((o) => o.raum === 's' && istEs(o.hand) && !o.liegt && !o.traeger && !o.fliegt && weit(o, q) < W.nah);
      if (s) { const d = s.hand; s.hand = null; k.neu('sp/' + s.id); k.zahlen.knapp = (k.zahlen.knapp || 0) + 1; k.ereignis('ausrede', { wer: s.id, text: k.wahl(SAGT.ausrede) }); hinlegen(k, g, d, s.id); return schneiden(k, g); }      // wer damit gerade am Tisch steht, legt es mit einer dummen Ausrede hin
      return z.t < S.ruheBis ? losrennen(k, g, woIstEs(k)?.art === 'teller' ? 'dort' : 'los') : augenAuf(k, g);
    }
    case 'satt': return aufstehen(k, g);
  }
}
/** Er geht. Was auf seinem Teller liegt, bleibt auf dem Tisch */
function aufstehen(k, g) { tellerWeg(k, g); g.warten = 0; k.gehen(g); }
function tellerWeg(k, g) { const q = STATIONEN[g.tisch]; if (liegt(g)) { const id = k.aufBoden('s', q.x, q.z - VOR, ding(g.teller.teile[0]), 'tisch'); if (id) { k.z.boden[id].y = q.h; k.z.boden[id].tisch = g.tisch; } } g.teller = null; }

// ---------- Augen auf, und der Teller ist leer ----------
function augenAuf(k, g) {
  const z = k.z, q = STATIONEN[g.tisch], o = woIstEs(k), l = hetzer(z).filter((x) => !(x.liegt > 0)); tut(k, g, 'blickt');
  const bild = tableau(k, { dings: (h) => (istEs(h) ? 'Schnitzel' : h?.art === 'wein' ? 'Flasche' : h?.art === 'loescher' ? 'Feuerlöscher' : null), mehr: o?.art === 'luft' ? 'luft' : '', hetzt: l.map((x) => x.name) }), wer = z.sp[bild.wer] || o || q;
  stilleBeginnen(k, g, { ziel: [R3(wer.x), R3(wer.z)], teller: [q.x, q.h, R3(q.z - VOR)], bild }, (urteil) => {
    const S = z.wander; S.ruheBis = R3(z.t + W.pause); if (!z.gaeste[g.id]) return; if (urteil === 'kunst') { S.kunst++; k.neu('wander'); k.sagt(g, k.wahl(SAGT.kunst), 3.4); tut(k, g, 'satt', W.satt); for (const x of Object.values(z.gaeste)) if (sitzt(x) && x.iss.art === 'karte') { x.iss.bis = R3(x.iss.bis + 8); neu(k, x); } return; }      // wer wartet, hat etwas zu schauen
    losrennen(k, g, urteil === 'kopie' ? 'kopie' : o?.art === 'teller' ? 'dort' : 'los');
  });
}

// ---------- Die Jagd ----------
function losrennen(k, g, spruch) {
  const z = k.z, S = z.wander, t = z.tische[g.tisch]; tellerWeg(k, g); if (t?.gast === g.id) { t.gast = null; k.neu('tische/' + g.tisch); } g.jagt = { puste: R3(W.puste * (0.8 + k.r() * 0.5)), ruht: 0 }; g.tisch = null; g.sitzt = false; g.weg = []; { const p = freihalten('s', { x: g.x, z: g.z - 0.35 }, 0.2); g.x = R3(p.x); g.z = R3(p.z); } tut(k, g, 'jagt'); k.sagt(g, k.wahl(SAGT[spruch]), 3); const l = hetzer(z); S.meute = Math.max(S.meute, l.length); k.neu('wander'); k.ereignis('jagt', { g: g.id, name: g.name, n: l.length });
  if (l.length > W.meute) { const m = l.filter((x) => x !== g && !x.hat && !x.traeger && !x.fliegt).sort((a, b) => b.iss.n - a.iss.n)[0]; if (m) { k.sagt(m, k.wahl(SAGT.genug), 3); fertigGejagt(k, m); } }
}
function fertigGejagt(k, g) { g.jagt = null; g.iss.art = 'geht'; g.warten = 0; k.gehen(g); }
/** Er stand da, biss oder kaute, und jetzt ist die Zeit um */
function weiterJagen(k, g) {
  const I = g.iss; if (I.art === 'beisst') { if (!g.hat) return tut(k, g, 'jagt'); const st = beissen(k, g, g.hat); g.hat = st; if (!st) return tut(k, g, 'satt', 9); if (I.n >= W.bissen.length) { k.sagt(g, k.wahl(SAGT.satt), 2.8); return tut(k, g, 'satt', 1.4); } k.sagt(g, k.wahl(SAGT.kaut), 2.2); return tut(k, g, 'kaut', W.kaut); }
  if (I.art === 'kaut') { if (g.hat) return tut(k, g, 'beisst', W.beisst); k.sagt(g, k.wahl(SAGT.wieder), 2.4); return tut(k, g, 'jagt'); }
  if (I.art === 'satt') { if (g.hat) { const h = g.hat; g.hat = null; k.aufBoden('s', g.x + Math.sin(g.w) * 0.5, g.z + Math.cos(g.w) * 0.5, ding(h)); } fertigGejagt(k, g); }      // satt und zufrieden lässt er es einfach fallen
}
/** Freie Sicht zwischen zwei Punkten? Dann rennt er geradeaus, sonst um die Tische herum */
function frei(a, b) { const d = weit(a, b), n = Math.ceil(d / 0.16); for (let i = 1; i < n; i++) { const p = { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, q = freihalten('s', { ...p }, 0.2); if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 0.03) return false; } return true; }
const raster = (x) => Math.round(x / 0.6) * 0.6;      // der Wegweiser rechnet für jedes Ziel einmal den ganzen Saal aus: Darum gibt es nur alle 60 cm eines
function rennen(k, g, dt) {
  const z = k.z, J = g.jagt, I = g.iss; g.g = 0; if (g.traeger || g.fliegt || g.liegt > 0 || I.art !== 'jagt') return; if (J.ruht > z.t) return;
  const o = woIstEs(k); if (!o || k.schlussmit) return; if ((J.puste -= dt) < 0) { J.puste = R3(W.puste * (0.8 + k.r() * 0.5)); J.ruht = R3(z.t + W.ruht); k.sagt(g, k.wahl(SAGT.puste), 2.6); neu(k, g); return; }
  for (const p of Object.values(z.pfuetzen)) if (p.raum === 's' && weit(p, g) < p.r * 0.8) { delete z.pfuetzen[p.id]; k.neu('pfuetzen/' + p.id); k.ereignis('rutsch', { g: g.id, raum: 's' }); umwerfen(k, g, Math.sin(g.w), Math.cos(g.w)); return; }      // eine zerbrochene Weinflasche bremst jeden Gourmet
  const d = weit(o, g), tisch = o.art === 'teller' || (o.art === 'kopf' && sitzt(o.g)) || (o.b?.tisch), eng = hetzer(z).filter((x) => x !== g && weit(x, o) < 1.2).length > 2;
  if (d < (tisch ? W.langt : eng ? W.eng : W.greift) && o.art !== 'luft' && o.art !== 'gast' && !(o.art === 'teller' && o.g.iss.art === 'schneidet') && !(o.art === 'hand' && (o.s.traeger || o.s.fliegt))) return zupacken(k, g, o);
  if (o.art === 'gast' && d < 0.95) { g.w = R3(Math.atan2(o.x - g.x, o.z - g.z)); return; }      // einer von ihnen hat es schon: Sie stehen um ihn herum und schauen ihm in den Mund
  let ziel = o.art === 'luft' ? { x: o.x + o.f.vx * 0.35, z: o.z + o.f.vz * 0.35 } : o; if (tisch) ziel = freihalten('s', { x: o.x + ((g.x - o.x) / d) * 0.95, z: o.z + ((g.z - o.z) / d) * 0.95 }, 0.2); if (tisch && weit(ziel, g) < 0.12) { g.w = R3(Math.atan2(o.x - g.x, o.z - g.z)); return; }
  let [dx, dz] = frei(g, ziel) ? [ziel.x - g.x, ziel.z - g.z] : wegweiser('s', g, freihalten('s', { x: raster(ziel.x), z: raster(ziel.z) }, 0.2)); const l = Math.hypot(dx, dz) || 1, v = W.tempo[k.leute] * dt; dx = (dx / l) * v; dz = (dz / l) * v;
  for (const x of hetzer(z)) if (x !== g && !x.traeger && !x.fliegt) { const e = weit(x, g); if (e < 0.5 && e > 0.001) { dx += ((g.x - x.x) / e) * v * 0.7; dz += ((g.z - x.z) / e) * v * 0.7; } }      // sie drängeln, stehen aber nicht ineinander
  const p = freihalten('s', { x: g.x + dx, z: g.z + dz }, 0.2), w = Math.atan2(dx, dz); let u = ((w - g.w + 9.42478) % 6.28319) - 3.14159; if (u < -3.14159) u += 6.28319; g.w = R3(g.w + u * Math.min(1, dt * 9)); g.g = 1; g.x = R3(p.x); g.z = R3(p.z);
}
/** Er hat es! Aus der Hand, vom Teller, vom Kopf oder vom Boden */
function zupacken(k, g, o) {
  const z = k.z; if (o.art === 'hand') { g.hat = o.s.hand.teile[0]; o.s.hand = null; k.neu('sp/' + o.s.id); k.sagt(g, k.wahl(SAGT.schnappt), 1.8); } else if (o.art === 'teller') { g.hat = o.g.teller.teile[0]; o.g.teller.teile = []; neu(k, o.g); k.sagt(g, k.wahl(SAGT.schnappt), 1.8); } else if (o.art === 'kopf') { g.hat = o.g.hut; o.g.hut = null; neu(k, o.g); k.sagt(g, k.wahl(SAGT.frisur), 2.4); } else { g.hat = o.b.ding.teile[0]; delete z.boden[o.b.id]; k.neu('boden/' + o.b.id); k.sagt(g, k.wahl(SAGT.boden), 2); }
  g.w = R3(Math.atan2(o.x - g.x, o.z - g.z) || g.w); k.ereignis('geschnappt', { g: g.id, wer: o.s?.id, name: g.name }); tut(k, g, 'beisst', W.beisst);
}
/** Er fällt hin, und was er hält, fliegt davon */
function umwerfen(k, g, dx, dz) {
  if (g.liegt > 0) return; g.liegt = W.liegt; k.sagt(g, k.wahl(SAGT.umgerannt), 1.8); k.ereignis('umgehauen', { g: g.id, raum: 's' }); if (g.hat) { const h = g.hat; g.hat = null; davonfliegen(k, h, g.x, g.z, dx * 2.4, dz * 2.4); } if (['beisst', 'kaut'].includes(g.iss.art)) tut(k, g, 'jagt'); else neu(k, g);
}
function davonfliegen(k, t, x, z, vx, vz) { const f = { id: k.id(), ding: ding(t), raum: 's', x, y: 1, z, vx, vy: 3.4, vz, von: null, t: 0 }; k.fluege.push(f); k.ereignis('wurf', { f: { ...f }, wer: null }); }

const HAKEN = {
  ...STILLE_HAKEN,
  /** Am Tisch: hinlegen, wegziehen, vom Kopf nehmen. Einem Verfolger reisst man es weg, solange er kaut. An der Durchreiche hängt die Glocke, am Weinwagen gibt es Flaschen. Alles andere braucht hier niemand */
  aktionen(z, sp, id, hier) {
    const h = sp.hand, A = (a, text) => [{ a, text }], putzt = sp.putzt > z.t;
    if (id.startsWith('g:')) { const g = z.gaeste[id.slice(2)]; if (!g || h) return []; return g.hat && g.iss.art === 'kaut' ? A('wegreissen', 'Wegreissen!') : g.hut && g.zustand === 'geht' ? A('abnehmen', 'Schnitzel vom Kopf reissen!') : []; }
    if (id.startsWith('b:')) { const b = z.boden[id.slice(2)]; return b && istEs(b.ding) && !h && b.raum === sp.raum ? A('aufheben', 'Schnitzel nehmen') : null; }
    if (!hier) return null;
    if (hier.art === 'tisch') {
      const g = z.gaeste[z.tische[id]?.gast]; if (!g?.iss || g.zustand === 'geht') return []; if (g.hut && !h) return A('abnehmen', 'Schnitzel vom Kopf nehmen');
      if (istEs(h)) return putzt || liegt(g) || !['karte', 'kaut'].includes(g.iss.art) ? [] : A('hinlegen', g.iss.art === 'karte' ? `Servieren (+${W.preis * (z.wander.n + 1)} Fr.)` : 'Zurücklegen');
      return !h && liegt(g) && ['kaut', 'satt'].includes(g.iss.art) ? A('wegziehen', 'Wegziehen!') : [];
    }
    if (hier.art === 'luke') return istEs(h) && z.wander?.n > 1 ? A('laeuten', `Läuten: ${z.geld} Fr. nach Hause bringen`) : [];
    if (hier.art === 'wein') return h ? [] : A('nehmen', 'Flasche nehmen'); return [];
  },
  hinweis: () => null,
  aufraeumen(alt) {
    alt(); const z = this.z; stilleLeeren(this); z.wander = { rest: 1, n: 0, bissen: 0, kunst: 0, meute: 0, boden: 0, ruheBis: 0, stueck: neues(this) }; this.plan.gast = 0; Object.assign(this, { schlussmit: null, schlussAb: 0, gekommen: 0, werHatEs: '' }); let i = 0;
    for (const s of Object.values(z.sp)) { Object.assign(s, { raum: 's', x: [-1.5, 1.4, -0.2, 1.5][i] ?? 0, z: [-0.6, -0.1, 1.5, 1.7][i] ?? 1, w: [-2.24, -1.7, Math.PI, Math.PI][i] ?? 0, putzt: 0, hand: null }); i++; }
  },
  /** Die Küche bleibt zu: Alles spielt im Saal */
  bTuer() {},
  bisNaechster() { return this.gekommen < 2 ? 0 : W.gast[this.leute] * (0.8 + this.r() * 0.4); },
  /** Die ersten zwei sitzen schon da, und einer hat das Schnitzel: Der erste Koch steht gleich daneben. Danach kommt man immer an den freien Tisch, der am weitesten vom Schnitzel weg ist */
  neuerGast(alt) {
    const z = this.z; if (this.schlussmit || Object.values(z.gaeste).filter((g) => !g.jagt && g.zustand !== 'geht').length >= tischeJetzt(this)) return false; const offen = TISCHE.filter((t) => !z.tische[t].gast), o = woIstEs(this) || { x: 0, z: 0 }; if (!offen.length) return false;
    const t = this.gekommen < 2 ? ['tisch1', 'tisch2'][this.gekommen] : offen.map((id) => [weit(STATIONEN[id], o) + this.r() * 0.8, id]).sort((a, b) => b[0] - a[0])[0][1], zu = offen.filter((x) => x !== t), vorher = new Set(Object.keys(z.gaeste)); for (const x of zu) z.tische[x].gast = 'zu'; const ok = alt(); for (const x of zu) z.tische[x].gast = null; if (!ok) return false;
    const g = Object.values(z.gaeste).find((x) => !vorher.has(x.id)), q = STATIONEN[t]; g.tempo = 3; g.gericht = 'wa_schnitzel'; if (this.gekommen++ < 2) { Object.assign(g, { x: q.x, z: q.z - 0.74, w: 0, weg: [] }); setzen(this, g, this.gekommen === 1); if (this.gekommen === 1) hinlegen(this, g, ding(z.wander.stueck)); } return true;
  },
  gaesteSchritt(alt, dt) {
    const z = this.z, mitHut = Object.values(z.gaeste).filter((g) => g.hut); alt(dt); if (z.phase !== 'abend') return;
    for (const g of mitHut) if (!z.gaeste[g.id]) { this.schlussmit = 'fort'; this.werHatEs = g.name; this.beenden(false); return; }      // er ist zur Tür hinaus, mit unserem Schnitzel auf dem Kopf
    for (const g of Object.values(z.gaeste)) {
      if (g.zustand === 'bestellen') setzen(this, g); if (g.jagt) { if (g.traeger) { if (z.t > g.jagt.frei) { const s = z.sp[g.traeger]; if (s) { s.hand = null; this.neu('sp/' + s.id); } g.traeger = null; Object.assign(g, freihalten('s', { x: g.x + 0.5, z: g.z + 0.2 }, 0.2)); this.ereignis('frei', { g: g.id }); tut(this, g, 'jagt'); } } else rennen(this, g, dt); }
      if (g.iss && g.zustand !== 'geht' && !g.traeger && !g.fliegt && !(g.liegt > 0) && g.iss.bis && z.t >= g.iss.bis) weiter(this, g); if (z.stille) return;      // jemand hat die Augen aufgemacht: Ab jetzt steht alles still
      if (g.hut && !(g.hutSagt > z.t)) { g.hutSagt = z.t + 7; this.sagt(g, this.wahl(SAGT.hut), 2.6); }
    }
    if (this.schlussmit && this.uhr > this.schlussAb) { this.beenden(false); return; }
    if (this.gekommen && !(z.t < this.sucheAb && this.sucheAb <= z.t + 1)) { this.sucheAb = z.t + 1; if (!this.schlussmit && !woIstEs(this)) { this.aufBoden('s', 0, 0.4, ding(z.wander.stueck)); this.melden('Das Schnitzel ist wieder aufgetaucht!', 'gut'); } }      // was auch immer damit geschah: Ohne Schnitzel gibt es kein Spiel
  },
  bTun(alt, s, m) {
    const z = this.z, id = String(m.z || ''), h = s.hand, o = id.startsWith('g:') ? z.gaeste[id.slice(2)] : STATIONEN[id], g = id.startsWith('g:') ? o : z.gaeste[z.tische[id]?.gast];
    if (!['hinlegen', 'wegziehen', 'wegreissen', 'abnehmen', 'laeuten'].includes(m.a)) { alt(s, m); if (!h && istEs(s.hand)) { s.putzt = m.a === 'aufheben' ? R3(z.t + W.putzen) : 0; this.neu('sp/' + s.id); if (s.putzt) this.ereignis('putzt', { wer: s.id }); } return; }
    if (!o || s.mini || s.traeger || s.fliegt || s.liegt > 0 || o.raum !== s.raum || weit(o, s) > 2.6 || !(HAKEN.aktionen(z, s, id, STATIONEN[id]) || []).some((a) => a.a === m.a)) return;
    if (m.a === 'laeuten') { this.ereignis('glocke', { wer: s.id }); this.schlussmit = 'glocke'; this.werHatEs = s.name; this.beenden(false); return; }
    if (m.a === 'hinlegen') { s.hand = null; this.neu('sp/' + s.id); hinlegen(this, g, h, s.id); return; }
    if (m.a === 'wegreissen') { s.hand = ding(g.hat); g.hat = null; this.zaehle(s.id, 'geklaut'); this.ereignis('weggerissen', { g: g.id, wer: s.id }); } else if (m.a === 'abnehmen') { s.hand = ding(g.hut); g.hut = null; this.ereignis('abgenommen', { g: g.id, wer: s.id }); } else { s.hand = ding(g.teller.teile[0]); g.teller.teile = []; this.zaehle(s.id, 'geklaut'); this.ereignis('weggezogen', { g: g.id, wer: s.id }); }
    s.putzt = 0; this.neu('sp/' + s.id); neu(this, g);
  },
  /** Geworfen wird das Schnitzel mit Gefühl: zum Kollegen mit freien Händen oder auf einen Teller, der es braucht, wenn einer davon ungefähr in der Richtung liegt */
  bWurf(alt, s, m) {
    if (!istEs(s.hand) || s.raum !== 's' || !Number.isFinite(m.w)) return alt(s, m); const vorher = new Set(this.fluege.map((f) => f.id)); alt(s, m); const f = this.fluege.find((x) => !vorher.has(x.id)); if (!f) return;
    let best = null; const pruefe = (x, z, y, gut) => { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); const q = Math.atan2(dx, dz) - m.w; let w = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); if (d < 1 || d > W.weit || w > W.winkel) return; w += d * 0.03 - gut; if (!best || w < best.w) best = { w, dx, dz, d, y }; };
    for (const o of this.koeche) if (o.id !== s.id && o.raum === 's' && !o.hand && !o.liegt && !o.traeger && !o.fliegt) pruefe(o.x, o.z, 1.05, 0.12); for (const g of Object.values(this.z.gaeste)) if (sitzt(g) && !liegt(g) && ['karte', 'kaut'].includes(g.iss.art)) { const q = STATIONEN[g.tisch]; pruefe(q.x, q.z - VOR, q.h + 0.05, g.iss.art === 'karte' ? 0.06 : 0); }
    if (best) { const T = 0.42 + best.d * 0.085; f.vx = best.dx / T; f.vz = best.dz / T; f.vy = (best.y - f.y + 4.9 * T * T) / T; f.ziel = true; this.ereignis('gezielt', { f: f.id, vx: f.vx, vy: f.vy, vz: f.vz }); }
  },
  fliegen(alt, dt) {
    const z = this.z; for (const f of [...this.fluege]) {
      if (f.raum !== 's') continue; const x = f.x + f.vx * dt, zz = f.z + f.vz * dt, y = f.y + f.vy * dt, weg = () => { this.fluege.splice(this.fluege.indexOf(f), 1); }, nah = (o) => Math.hypot(o.x - x, o.z - zz);
      if (['koch', 'gast'].includes(f.ding.art)) { for (const g of hetzer(z)) if (g.id !== f.ding.id && !g.traeger && !g.fliegt && !(g.liegt > 0) && y < 1.4 && nah(g) < 0.62) { f.kegel = (f.kegel || 0) + 1; umwerfen(this, g, f.vx / 4, f.vz / 4); if (f.kegel > 1) this.ereignis('kegel', { n: f.kegel, wer: f.von }); } continue; }      // wer fliegt, räumt ab
      if (!istEs(f.ding)) continue; const fang = f.t > 0.12 && y < 1.7 && this.koeche.find((o) => o.raum === 's' && !o.hand && !o.liegt && !o.traeger && !o.fliegt && (o.id !== f.von || f.t > 0.6) && nah(o) < W.fang); if (fang) { weg(); fang.hand = f.ding; fang.putzt = 0; this.neu('sp/' + fang.id); this.zaehle(fang.id, 'gefangen'); this.ereignis('gefangen', { wer: fang.id, f: f.id, wurf: true }); continue; }
      const dieb = f.t > 0.25 && y < 1.5 && hetzer(z).find((g) => g.iss.art === 'jagt' && !g.traeger && !g.fliegt && !(g.liegt > 0) && nah(g) < W.schnappt); if (dieb) { weg(); dieb.hat = f.ding.teile[0]; this.sagt(dieb, this.wahl(SAGT.schnappt), 1.8); this.ereignis('geschnappt', { g: dieb.id, f: f.id, name: dieb.name, luft: true }); tut(this, dieb, 'beisst', W.beisst); continue; }
      if (f.vy < 0) for (const g of Object.values(z.gaeste)) { if (!sitzt(g) || liegt(g) || !['karte', 'kaut'].includes(g.iss.art)) continue; const q = STATIONEN[g.tisch]; if (y < q.h + 0.3 && y > q.h - 0.2 && Math.hypot(q.x - x, q.z - VOR - zz) < W.teller) { weg(); this.ereignis('treffer', { z: g.tisch, f: f.id, wer: f.von }); hinlegen(this, g, f.ding, f.von, true); break; } }
    }
    alt(dt);
  },
  /** Es trifft einen Gast: Dann hat er es auf dem Kopf und merkt nichts */
  gastGetroffen(alt, f, g) {
    if (!istEs(f.ding) || g.hut) return alt(f, g); f.weg = true; g.hut = f.ding.teile.find((t) => t.z === 'schnitzel'); g.hutSagt = this.z.t + 3; neu(this, g); if (f.von) this.zaehle(f.von, 'gasttreffer'); this.ereignis('toupet', { g: g.id, f: f.id, wer: f.von, name: g.name });
  },
  saalSieht() {},      // sie haben die Augen zu oder die Karte vor dem Gesicht
  staunen() {},
  aufBoden(alt, raum, x, z, d, wo) { const id = alt(raum, x, z, d); if (istEs(d) && wo !== 'tisch') { const S = this.z.wander; S.boden++; for (const t of d.teile) t.d = Math.min(1, 0.35 * S.boden); S.stueck = d.teile[0]; } return id; },
  /** Einen Verfolger rennt man mit einem Spurt um, hebt man hoch oder wirft man */
  bRempeln(alt, s, m) {
    const g = this.z.gaeste[m.gast]; if (!g?.jagt) return alt(s, m); if (s.liegt > 0 || s.traeger || s.mini || g.liegt > 0 || g.traeger || g.fliegt || this.uhr - (s.rempel ?? -9) < 0.4 || this.uhr - (s.spurt ?? -9) > 0.6) return; const dx = g.x - s.x, dz = g.z - s.z, d = Math.hypot(dx, dz) || 1; if (d > 1.3) return; s.rempel = this.uhr; this.zaehle(s.id, 'rempelt'); umwerfen(this, g, dx / d, dz / d);
  },
  bPacken(alt, s, m) {
    const g = this.z.gaeste[m.gast]; if (!g?.jagt) return alt(s, m); if (s.hand || s.mini || s.liegt > 0 || s.traeger || s.fliegt || g.traeger || g.fliegt || weit(g, s) > 1.5) return;
    if (g.hat) { const h = g.hat; g.hat = null; davonfliegen(this, h, g.x, g.z, Math.sin(s.w) * 1.4, Math.cos(s.w) * 1.4); } g.liegt = 0; g.traeger = s.id; g.jagt.frei = R3(this.z.t + W.strampelt); s.hand = { art: 'gast', id: g.id }; tut(this, g, 'jagt'); this.neu('sp/' + s.id); this.ereignis('gepackt', { wer: s.id, gast: g.id }); this.sagt(g, this.wahl(GETRAGEN), 2.6);
  },
  absetzen(alt, d, ...r) { const g = d.art === 'gast' ? this.z.gaeste[d.id] : null, j = g?.jagt; alt(d, ...r); if (j) { g.jagt = j; g.weg = []; g.liegt = W.liegt; tut(this, g, 'jagt'); } },
  beenden(alt, zu) {
    const z = this.z, S = z.wander, n = S.n, art = this.schlussmit; stilleLeeren(this); this.neu('stille'); if (art !== 'glocke') z.geld = Math.round(z.geld / 2); if (this.album.length > 10) { const l = this.album; this.album = Array.from({ length: 10 }, (_, i) => l[Math.round((i / 9) * (l.length - 1))]); } alt(zu); const e = z.ende;
    Object.assign(e, { rest: S.rest, kunst: S.kunst, meute: S.meute, wie: art, knapp: this.zahlen.knapp || 0 }); e.zeile = art === 'fort' ? `${this.werHatEs} verlässt das Lokal mit unserem Schnitzel auf dem Kopf.` : art === 'alle' ? `${n} Gäste, ein Schnitzel. Den letzten Bissen nahm ${this.werHatEs}.` : `Ein Schnitzel macht ${n} ${n === 1 ? 'Gast' : 'Gäste'} glücklich. ${Math.round(S.rest * 100)} Prozent sind noch da.`; this.neu('ende');
  },
  zahlen: (e, geld) => [[geld(e.geld), e.wie === 'glocke' ? 'nach Hause gebracht' : 'gerettet (die Hälfte)'], [e.bedient, 'Gäste, ein Schnitzel'], [`${Math.round((e.rest || 0) * 100)} %`, 'vom Schnitzel übrig'], [e.kunst || 0, 'mal für Kunst gehalten'], [e.meute || 0, 'Verfolger zugleich']],
};

export const SCHNITZEL = versuch(CUISINE, {
  id: 'probe-schnitzel', name: 'Das Wanderschnitzel', art: 'Versuch 2', kurz: 'Ein einziges Schnitzel, und alle wollen es. Wer kaut, hat die Augen zu: wegziehen, werfen, weiterverkaufen!', speisen: ['wa_schnitzel'], haken: HAKEN,
  ankunft: 'Es ist unser einziges Schnitzel. Wer kaut, hat die Augen zu.',
  regeln: { sterne: false, karten: false, wuensche: false, kritiker: false, hummer: false, kontrolle: false, wein: false, laden: [] },
  daten: { ABEND: { ...ABEND, dauer: 3600, tische: [0, 14, 14, 14, 14] } },
});
export const TELLERVOR = VOR;
