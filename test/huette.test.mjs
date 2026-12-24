// Ort 5, «Berghütte»: Gekocht wird auf dem Holzofen (die Hitze ist das Feuer), bestellt an der Ausgabe. Ist ein Teller angerichtet, läutet man, und der Gast
// holt ihn selbst. Die Gäste kommen auch gondelweise. Am zweiten Tag gibt es Fondue: ein Caquelon für zwei, in Achten gerührt und an den Tisch getragen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { GERICHTE, ZUTATEN, GAR, HERD } from '../src/gemeinsam/daten.js';
import { amOrt, STATIONEN, PLAN, RAUM, EINGANG, STUHL, HINDERNISSE, freihalten } from '../src/gemeinsam/grundriss.js';
import { aktionen, steht } from '../src/gemeinsam/aktionen.js';
import { FINALE, LEITER, ORTE, stufe, naechsteStufe, regeln, datenVon, gerichteVon, gaesteVon } from '../src/gemeinsam/orte/index.js';
import { neuesStueck, koerper, zerteilen, tiefe, braunVon, SORTEN } from '../src/gemeinsam/form.js';
import { makel } from '../src/gemeinsam/sicht.js';
import { hinweis } from '../src/gemeinsam/hinweis.js';
import { feuerStufe, geschmolzen, KORB } from '../src/gemeinsam/huette.js';
import { spiele, hinUndHer } from './hilfe/abende.mjs';
import { Roboter, Anfaenger } from './hilfe/roboter.mjs';

const zufall = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ERSTE = 10;      // die Stufe der Laufbahn, auf der die Hütte beginnt (Raststätte 1–2, Chilbi 3–4, Mensa 5–6, Ochsen 7–9, Hütte 10–11)
const D = datenVon('huette'), O = D.OFEN, G = D.GONDEL, F = D.FONDUE, E = D.EI, H = D.HUETTE, GL = D.GLOCKE;
/** Die Hütte mit n Köchen, Tag 1 oder 2. aus: alle Nachrichten (an: an wen). fest.r: steht dort eine Zahl, würfelt die Küche nur noch diese */
function huette(n = 1, tag = 1, samen = 7) {
  const aus = [], fest = { r: null }, zf = zufall(samen), k = new Kueche({ r: () => fest.r ?? zf(), senden: (an, m) => aus.push({ ...m, an }) });
  for (let i = 0; i < n; i++) k.beitreten('p' + i, 'Koch' + i, i); k.einstellen({ stufe: ERSTE - 1 + tag }); k.los(); return { k, z: k.z, aus, fest, s: k.z.sp.p0, e: (name) => aus.filter((m) => m.e === name) };
}
/** Heute kommt niemand (mehr): weder zu Fuss noch mit der Gondel */
const still = (k) => { k.plan.gast = 1e9; k.plan.gondel = []; };
const laufe = (k, sek, bis = () => false) => { for (let i = 0; i < sek * 30 && k.z.phase === 'abend' && !bis(); i++) k.schritt(1 / 30); };
const frei = (raum, x, z, r) => { const p = freihalten(raum, { x, z }, r); return Math.hypot(p.x - x, p.z - z) < 0.03; };
/** Den Koch vor eine Station stellen */
const hin = (k, id, wer = 'p0') => { const st = STATIONEN[id], s = k.z.sp[wer]; for (let a = 0; a < 6.3; a += 0.2) for (const d of [0.6, 0.8, 1.0, 1.2]) { const x = st.x + Math.sin(a) * d, z = st.z + Math.cos(a) * d; if (frei(st.raum, x, z, 0.27)) return Object.assign(s, { raum: st.raum, x, z }); } throw new Error('kein Platz vor ' + id); };
const bietet = (k, id, wer = 'p0') => { hin(k, id, wer); return aktionen(k.z, k.z.sp[wer], id).map((x) => x.a); };
const tu = (k, id, a, wer = 'p0') => { assert.ok(bietet(k, id, wer).includes(a), `${id}: «${a}» wird nicht angeboten (${aktionen(k.z, k.z.sp[wer], id).map((x) => x.a)})`); k.befehl(wer, { t: 'tun', z: id, a }); };
const sagte = (m, g) => m.aus.filter((x) => x.e === 'sagt' && x.g === g.id).at(-1)?.text;
let nr = 4e6;
const stueck = (zutat, o = {}) => { const t = { ...neuesStueck(nr++, zutat, o.v || 0), k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7], ...o }; if (!o.p) t.p = [0, tiefe(t) + 0.001, 0]; return t; };
/** Eine Zutat, in n etwa gleich grosse Stücke geschnitten (roh) */
function klein(zutat, n) {
  let l = [{ ...neuesStueck(nr++, zutat, 0), p: [0, 0.03, 0] }];
  while (l.length < n) { const st = l.sort((a, b) => koerper(b).anteil - koerper(a).anteil)[0], kp = koerper(st), w = l.length * 1.3, e = [Math.cos(w), 0, Math.sin(w)], t = zerteilen(st, e, e[0] * (st.p[0] + kp.mitte[0]) + e[2] * (st.p[2] + kp.mitte[2])); assert.ok(t, 'der Schnitt geht durch'); t[1].i = nr++; l = [...l.filter((x) => x !== st), ...t]; }
  return l;
}
const teller = (teile, o = {}) => ({ art: 'teller', teile, sauce: [], salz: 0, gruen: [], fertig: true, ...o });
/** Rösti mit Spiegelei, wie es sein soll: die Rösti unten, das Ei daneben */
const roestiei = (o = {}, ei = {}) => teller([stueck('roesti'), stueck('spiegelei', { b: [0, 0, 0, 0, 0, 0], p: [0.17, 0.006, 0], ...ei })], o);
/** Ein volles Caquelon, wie man es vom Ofen nimmt: sechs geschmolzene Käsewürfel, vier Brotwürfel im Körbchen daneben */
const fondue = (o = {}) => ({ art: 'caquelon', teile: [...klein('kaese', 6).map((t, i) => ({ ...t, k: 0.9, p: [Math.cos(i) * 0.06, 0.02, Math.sin(i) * 0.06] })), ...klein('brot', 4).map((t, i) => ({ ...t, p: [KORB + Math.cos(i * 1.6) * 0.05, 0.03, Math.sin(i * 1.6) * 0.05] }))], sauce: [], gruen: [], salz: 0, geschieden: false, ...o });
/** Ein Gast sitzt auf der Terrasse und wartet auf seine Rösti; sonst kommt heute niemand mehr */
function mitGast(tag = 1, o = {}) {
  const m = huette(o.n || 1, tag, o.samen || 7), { k, z } = m; k.plan.gondel = []; laufe(k, 80, () => Object.values(z.gaeste).some((g) => g.zustand === 'wartet' && g.sitzt)); const gast = Object.values(z.gaeste).find((g) => g.zustand === 'wartet' && g.sitzt); assert.ok(gast, 'ein Gast sitzt und wartet');
  still(k); for (const g of Object.values(z.gaeste)) if (g !== gast) { if (z.tische[g.tisch]?.gast === g.id) z.tische[g.tisch].gast = null; if (z.gef[g.platz]?.gast === g.id) z.gef[g.platz].gast = null; delete z.gaeste[g.id]; }
  Object.assign(gast, { gericht: 'roestiei', wunsch: o.wunsch || null }); delete gast.teile; z.gef.ofen.holz = 2; m.aus.length = 0; return { ...m, gast };
}
/** Ein Paar ist mit der Gondel gekommen: Einer hat Fondue bestellt, beide sitzen am selben Tisch. letzte: Es war die letzte Gondel des Tages (dann sind es die zwei Verliebten) */
function mitPaar(o = {}) {
  const m = huette(o.n || 1, 2, o.samen || 4), { k, z } = m; k.plan.gast = 1e9; k.plan.gondel = o.letzte === false ? [0.2, 9e9] : [0.2]; laufe(k, 90, () => Object.values(z.gaeste).some((g) => g.begleitung && g.sitzt && z.gaeste[g.begleitung]?.sitzt));
  const wirt = Object.values(z.gaeste).find((g) => g.begleitung), mit = wirt && z.gaeste[wirt.begleitung]; assert.ok(wirt?.sitzt && mit?.sitzt, 'das Paar sitzt');
  k.plan.gondel = []; for (const g of Object.values(z.gaeste)) if (g !== wirt && g !== mit) { if (z.tische[g.tisch]?.gast === g.id) z.tische[g.tisch].gast = null; if (z.gef[g.platz]?.gast === g.id) z.gef[g.platz].gast = null; delete z.gaeste[g.id]; }
  z.gef.ofen.holz = 2; m.aus.length = 0; return { ...m, wirt, mit };
}

test('Berghütte: Sie ist gebaut, kommt nach dem Ochsen und hat ihre eigenen Regeln, Gerichte und Gäste', () => {
  assert.equal(ORTE.huette.gebaut, true); assert.equal(LEITER[4].id, 'huette'); assert.equal(ORTE.huette.abende, 2); assert.equal(ORTE.huette.abendHeisst, 'Tag');
  assert.deepEqual([10, 11].map((n) => stufe(n)), [1, 2].map((abend) => ({ ort: 'huette', abend, von: 2, letzter: abend === 2 }))); assert.equal(naechsteStufe(9), 10); assert.equal(naechsteStufe(10), 11);
  const R = regeln('huette'); assert.equal(R.ausgabe, 'glocke'); assert.equal(R.roesti, true); assert.equal(R.getraenk, null); assert.equal(R.wein, false); assert.equal(R.hummer, false); assert.equal(R.kontrolle, false); assert.equal(R.kritiker, false);
  for (const wo of [FINALE, 'ausfahrt', 'chilbi', 'mensa', 'ochsen']) { assert.notEqual(regeln(wo).ausgabe, 'glocke'); assert.equal(datenVon(wo).HUETTE, undefined, `${wo}: Die Regeln der Hütte gelten nur dort`); }
  assert.deepEqual(gerichteVon('huette').sort(), ['fondue', 'roestiei']); for (const g of gerichteVon('huette')) for (const t of GERICHTE[g].teile) assert.ok(ZUTATEN[t.z] && SORTEN[t.z], `${g}: ${t.z}`);
  assert.equal(ZUTATEN.spiegelei.aus.z, 'ei'); assert.ok(ZUTATEN.spiegelei.aus.schlag); assert.ok(GERICHTE.fondue.caquelon); for (const x of ['ei', 'kaese', 'brot', 'kartoffel']) assert.ok(PLAN_HUETTE().VORRAT[x], `Vorrat ${x}`);
  const gaeste = gaesteVon('huette'); assert.equal(ORTE.huette.gaeste.length, 8); assert.ok(gaeste.length >= 8); assert.equal(new Set(gaeste.map((g) => g.figur)).size, gaeste.length); for (const f of F.verliebt) assert.ok(gaeste.some((g) => g.figur === f), f);
  // Am ersten Tag gibt es nur Rösti mit Spiegelei; Käse, Brot und das Caquelon kommen am zweiten dazu
  const a1 = huette(1, 1), a2 = huette(1, 2); assert.deepEqual([...a1.z.karte], ['roestiei']); assert.deepEqual([...a2.z.karte].sort(), ['fondue', 'roestiei']);
  for (const id of ['kaese', 'brot', 'caquelon']) { assert.ok(!steht(a1.z, id) && steht(a2.z, id), id); assert.deepEqual(bietet(a1.k, id), []); }
  assert.deepEqual([a1.z.ort, a1.z.stufe, a1.z.abend], ['huette', 10, 1]); assert.deepEqual([a2.z.stufe, a2.z.abend], [11, 2]);
  assert.deepEqual(a1.z.gef.ofen, { holz: O.holz, kalt: 0, stufe: 2 }); assert.deepEqual(a1.z.gef.scheite, { n: O.beige }); assert.equal(a1.z.gondel, null); assert.equal(a1.k.plan.gondel.length, G.zeiten[1].length); assert.equal(a2.k.plan.gondel.length, G.zeiten[2].length);
  amOrt(FINALE);
});
function PLAN_HUETTE() { amOrt('huette'); return PLAN; }

test('Berghütte: Jeder Spruch ist da, und nirgends steht ein scharfes S', () => {
  const alle = []; const sammle = (x) => { if (typeof x === 'string') alle.push(x); else if (Array.isArray(x)) x.forEach(sammle); else if (typeof x === 'function') { try { sammle(x(3, 'x')); } catch { /* braucht andere Angaben */ } } else if (x && typeof x === 'object') Object.values(x).forEach(sammle); };
  for (const k of ['HUETTE', 'GONDEL', 'FONDUE', 'GLOCKE', 'WUENSCHE', 'BESTELLT', 'LOB', 'TADEL', 'ABSCHIED', 'UNGEDULD', 'MAKEL', 'ENTSETZT', 'SAALWURF', 'ZEILEN', 'GETRAGEN', 'UMGERANNT', 'STAUNEN', 'DURCHSCHAUT', 'UEBERZEUGT']) { assert.ok(D[k], k); sammle(D[k]); }
  sammle(ORTE.huette.ankunft); sammle(ORTE.huette.abschied); sammle(ORTE.huette.morgen); sammle(ORTE.huette.gaeste); sammle(ORTE.huette.kniff);
  assert.ok(alle.length > 200, `${alle.length} Sprüche`); for (const t of alle) assert.ok(!t.includes('ß'), t);
  for (const k of ['keinTeller', 'platz', 'voll']) assert.ok(H.sagt[k].length >= 1, `HUETTE.sagt.${k}`); for (const k of ['allein', 'da', 'antrag', 'ja', 'spaeter']) assert.ok(F.sagt[k].length >= 1, `FONDUE.sagt.${k}`);
  assert.ok(GL.sagt.length >= 3 && GL.nervt.length >= 3 && G.sagt.length >= 2); for (const [id, W] of Object.entries(D.WUENSCHE)) for (const k of ['kurz', 'tu', 'sagt', 'danke', 'was', 'frage', 'namen']) assert.ok(W[k]?.length, `WUENSCHE.${id}.${k}`);
  for (const [art, M] of Object.entries(D.MAKEL)) { assert.ok(M.was && M.namen?.length >= 2, `MAKEL.${art}`); assert.ok(M.frage?.length, `MAKEL.${art}.frage`); } assert.ok(D.MAKEL.geschieden);
  for (const k of ['holz', 'acht', 'ei', 'roesti', 'glocke']) assert.ok(D.TITEL[k].titel && D.TITEL[k].text(3), `TITEL.${k}`);
  for (const k of ['zeitung', 'zu', 'leer', 'vertuscht', 'schlimm', 'braende', 'gut', 'car', 'satt']) assert.ok(D.ZEILEN[k], `ZEILEN.${k}`); assert.match(D.ZEILEN.car(4), /Gondel/);
});

test('Berghütte: Die Gäste gehen um Tische und Bänke herum an die Ausgabe, an ihren Platz und wieder hinaus; gesessen wird auf der Bank', () => {
  amOrt('huette'); const S = PLAN.SCHIENE, w = RAUM.s;
  const weg = (l, wer, ende = 0.75) => { for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1)); for (let j = 0; j <= n; j++) { const x = ax + ((bx - ax) * j) / n, z = az + ((bz - az) * j) / n; if (x > w.x1 - 0.2) continue; if (Math.min(Math.hypot(x - l.at(-1)[0], z - l.at(-1)[1]), Math.hypot(x - l[0][0], z - l[0][1])) < ende) continue; assert.ok(frei('s', x, z, 0.17), `${wer}: bei ${x.toFixed(2)}/${z.toFixed(2)} steht etwas im Weg`); } } };      // rechts vom Rand der Terrasse ist draussen. Das letzte Stück führt auf die Bank, das erste von ihr herunter
  assert.equal(PLAN.TISCHE.length, 8); assert.equal(PLAN.BAENKE.length, 4); assert.equal(PLAN.PASS.length, 3); assert.ok(EINGANG[0][0] > w.x1 + 1, 'man kommt von rechts, von der Bergstation');
  for (const p of PLAN.PASS) { const [x, z] = S.platz[p]; assert.ok(frei('s', x, z, 0.2), `${p}: Stehplatz`); assert.equal(z, STATIONEN[p].z); weg([...EINGANG.slice(1), ...S.herein.slice(1), [x, z]], p + ' hinein', 0.1); weg([[x, z], ...PLAN.hinaus(x, z)], p + ' hinaus', 0.1); }
  for (let i = 0; i < 7; i++) { const [x, z] = S.schlange(i); assert.ok(frei('s', x, z, 0.2), `Schlange ${i}`); } assert.ok(frei('s', ...S.zurueck, 0.2), 'Rückgabe'); for (const p of PLAN.PASS) assert.ok(Math.hypot(S.zurueck[0] - S.platz[p][0], S.zurueck[1] - S.platz[p][1]) > 0.5, 'wer den Teller zurückbringt, steht nicht im Bestellenden');
  for (const id of PLAN.TISCHE) {
    const s = STATIONEN[id], sitz = [s.x, s.z - STUHL + 0.06], [bx, bz] = PLAN.BAENKE[s.bank], B = PLAN.BANK; assert.ok(Math.abs(s.x - bx) < B.breit - 0.25 && sitz[1] > bz - B.tief && sitz[1] < bz - 0.4, `${id} sitzt auf der hinteren Bank`); assert.equal(s.z, bz);
    weg([S.platz.pass2, ...S.zumSitz(...sitz)], id + ' von der Ausgabe'); weg([sitz, ...S.vomSitz(...sitz), [S.gang, S.platz.pass1[1]], S.platz.pass1], id + ' zur Ausgabe'); weg([sitz, ...S.vomSitz(...sitz), [S.gang, S.zurueck[1]], S.zurueck], id + ' zur Rückgabe'); weg([sitz, ...PLAN.hinaus(...sitz)], id + ' hinaus'); weg([EINGANG[1], ...S.direkt(...sitz)], id + ' direkt vom Eingang');
  }
  assert.deepEqual(PLAN.TISCHE.map((id) => STATIONEN[id].bank), [0, 0, 1, 1, 2, 2, 3, 3]); assert.ok(new Set(PLAN.BAENKE.map(([, z]) => z)).size === 2 && new Set(PLAN.BAENKE.map(([x]) => x)).size === 4, 'zwei Reihen, versetzt');
  // Küche: Ofen, Pfannen und Caquelon stehen auf demselben Herd, die Beige gleich daneben; die Glocke hängt an der Ausgabe
  const [x0, z0, x1, z1] = PLAN.HERD; for (const id of ['ofen', 'pfanne1', 'pfanne2', 'caquelon']) { const s = STATIONEN[id]; assert.ok(s.x > x0 && s.x < x1 && s.z > z0 && s.z < z1, `${id} steht auf dem Holzofen`); }
  assert.ok(Math.hypot(STATIONEN.scheite.x - STATIONEN.ofen.x, STATIONEN.scheite.z - STATIONEN.ofen.z) < 1.5); assert.equal(STATIONEN.holz.raum, 's'); assert.equal(STATIONEN.glocke.raum, 'k'); assert.ok(PLAN.HOLZOFEN && PLAN.DRAUSSEN && PLAN.LICHT.ferne);
  assert.deepEqual(HINDERNISSE.k.eckig[PLAN.INSEL], PLAN.INSEL_ORT); amOrt(FINALE);
});

test('Berghütte: Der Gast bestellt an der Ausgabe und setzt sich; läutet es, holt er den Teller, zahlt, isst am Platz und bringt den Teller selbst zurück', () => {
  const { k, z, aus } = huette(1, 1, 5), robo = new Roboter(k, 'p0', { kennt: true }), weg = {}, geld = {}; k.plan.gondel = []; let zurueck = 0, glocke = 0; amOrt('huette'); const S = PLAN.SCHIENE;
  for (let i = 0; i < 30 * 260 && z.phase === 'abend' && !zurueck; i++) {
    k.schritt(1 / 30); robo.schritt(1 / 30);
    for (const m of aus.splice(0)) { if (m.t === 'frage') robo.frage(m); if (m.e === 'zahlt') geld[m.g] = (geld[m.g] || 0) + 1; if (m.e === 'bestellung') assert.equal(m.wer, undefined, 'niemand nimmt die Bestellung auf'); if (m.e === 'tellerZurueck') zurueck++; if (m.e === 'glocke' && m.gut && !geld[Object.keys(weg)[0]]) glocke++; }      // danach läutet es vielleicht schon für den Nächsten
    for (const g of Object.values(z.gaeste)) {
      const l = (weg[g.id] ||= []); if (l.at(-1) !== g.zustand) l.push(g.zustand); assert.equal(z.tische[g.tisch].gast === g.id, !['geht', 'zurueckgeben'].includes(g.zustand), `${g.zustand}: Sein Platz gehört ihm, bis er aufsteht`);
      if (g.zustand === 'wartet' && g.sitzt) { assert.deepEqual([g.x, g.z], k.sitzOrt(g.tisch)); assert.ok(!PLAN.PASS.some((p) => z.gef[p].gast === g.id), 'an der Ausgabe ist wieder frei'); }
      if (g.zustand === 'schaut') { assert.deepEqual([g.x, g.z], S.platz[g.platz]); assert.equal(g.sitzt, false); } if (g.zustand === 'isst') assert.ok(g.sitzt && g.teller, 'er isst an seinem Platz');
    }
  }
  const erster = Object.keys(weg)[0]; assert.deepEqual(weg[erster], ['kommt', 'wartet', 'schaut', 'zumPlatz', 'isst', 'zurueckgeben', 'geht']); assert.equal(geld[erster], 1, 'er zahlt genau einmal'); assert.equal(glocke, 1);
  assert.ok(z.geld > 0); assert.equal(z.gef.spuele.schmutzig, 1, 'der Teller ist in der Spüle'); assert.ok(!Object.values(z.tische).some((t) => t.dreckig), 'auf der Terrasse bleibt nichts stehen'); assert.equal(k.zahlen.bedient, 1); amOrt(FINALE);
});

test('Glocke: Für jeden angerichteten Teller steht ein Gast auf. Wer umsonst läutet, macht die Terrasse ungeduldig; ein Teller, der nicht angerichtet ist, ruft niemanden', () => {
  const m = mitGast(1), { k, z, gast, e, aus } = m; amOrt('huette'); const S = PLAN.SCHIENE;
  assert.deepEqual(bietet(k, 'glocke'), ['laeuten']); const g0 = gast.geduld;
  for (let i = 0; i < GL.zuviel; i++) { tu(k, 'glocke', 'laeuten'); laufe(k, GL.pause + 0.1); } assert.equal(e('glocke').length, GL.zuviel); assert.ok(e('glocke').every((x) => !x.gut)); assert.ok(gast.sitzt && !gast.gerufen, 'niemand steht auf');
  assert.ok(gast.geduld < g0 - GL.aerger && gast.geduld > g0 - GL.aerger - 8, 'dreimal umsonst kostet Geduld'); assert.ok(GL.nervt.includes(sagte(m, gast))); assert.ok(aus.some((x) => x.e === 'meldung' && /umsonst/.test(x.text)));
  tu(k, 'glocke', 'laeuten'); tu(k, 'glocke', 'laeuten'); assert.equal(e('glocke').length, GL.zuviel + 1, 'zweimal sofort hintereinander zählt einmal');
  // ein belegter, aber nicht angerichteter Teller: Das sagt die Küche nur dem, der läutet
  laufe(k, 2); aus.length = 0; z.gef.pass2.teller = roestiei({ fertig: false }); tu(k, 'glocke', 'laeuten'); assert.ok(!gast.gerufen); const hinweisNur = aus.filter((x) => x.e === 'meldung'); assert.equal(hinweisNur.length, 1); assert.equal(hinweisNur[0].an, 'p0'); assert.match(hinweisNur[0].text, /angerichtet/);
  // angerichtet: Der Gast steht auf, geht an die Ausgabe und nimmt ihn
  laufe(k, 2); z.gef.pass2.teller.fertig = true; gast.geduld = 5; tu(k, 'glocke', 'laeuten'); assert.equal(gast.gerufen, 'pass2'); assert.equal(gast.sitzt, false); assert.deepEqual(e('glocke').at(-1).wen, [gast.id]); assert.equal(z.gef.pass2.teller.ruft, gast.id); assert.ok(gast.geduld >= H.gerufen, 'wem es läutet, der geht nicht mehr weg');
  assert.ok(GL.sagt.includes(sagte(m, gast))); laufe(k, GL.pause + 0.1); tu(k, 'glocke', 'laeuten'); assert.equal(e('glocke').at(-1).gut, false); assert.equal(k.leerGelaeutet, 0, 'er ist unterwegs: Das zählt nicht als leeres Läuten');
  laufe(k, 20, () => gast.zustand !== 'wartet'); assert.equal(gast.zustand, 'schaut'); assert.deepEqual([gast.x, gast.z], S.platz.pass2); assert.equal(z.gef.pass2.teller, null); assert.equal(gast.teller.teile.length, 2); assert.equal(e('geholt').length, 1); assert.equal(e('serviert')[0].wer, 'p0');
  laufe(k, 30, () => gast.zustand === 'isst' && gast.sitzt); assert.ok(gast.sitzt, 'er trägt ihn an seinen Platz'); assert.equal(z.gef.pass2.gast, null); assert.equal(e('zahlt').length, 1); amOrt(FINALE);
});

test('Glocke: Wer geläutet hat, steht Red und Antwort; ist der Teller weg, kehrt der Gast verärgert um; und der Teller geht an den, dem er zugedacht ist', () => {
  // Schale im Ei: Der Gast fragt den, der geläutet hat
  const a = mitGast(1, { n: 2 }); a.z.gef.pass1.teller = roestiei({}, { v: 1, d: 0.6 }); hin(a.k, 'glocke', 'p1'); a.k.befehl('p1', { t: 'tun', z: 'glocke', a: 'laeuten' }); laufe(a.k, 20, () => a.gast.zustand === 'schaut');
  const frage = a.aus.find((x) => x.t === 'frage'); assert.ok(frage, 'er fragt nach'); assert.equal(frage.an, 'p1'); assert.equal(frage.art, 'dreck'); assert.equal(a.z.sp.p1.hand, null, 'wer läutet, behält die Hände frei');
  // Der Teller verschwindet, während der Gast unterwegs ist
  const b = mitGast(1); amOrt('huette'); b.z.gef.pass3.teller = roestiei(); tu(b.k, 'glocke', 'laeuten'); laufe(b.k, 1); const g0 = b.gast.geduld; b.z.gef.pass3.teller = null;
  laufe(b.k, 20, () => !b.gast.gerufen); assert.equal(b.gast.zustand, 'wartet'); assert.ok(H.sagt.keinTeller.includes(sagte(b, b.gast))); assert.ok(b.gast.geduld < g0 - H.keinTeller + 1); assert.equal(b.z.gef.pass3.gast, null);
  laufe(b.k, 20, () => b.gast.sitzt); assert.ok(b.gast.sitzt, 'er setzt sich wieder'); assert.deepEqual([b.gast.x, b.gast.z], b.k.sitzOrt(b.gast.tisch));
  // Geht der Gerufene, wartet der Teller auf den nächsten
  b.z.gef.pass3.teller = roestiei(); laufe(b.k, 2); tu(b.k, 'glocke', 'laeuten'); assert.equal(b.z.gef.pass3.teller.ruft, b.gast.id); b.k.gehen(b.gast); laufe(b.k, 0.2); assert.equal(b.z.gef.pass3.teller.ruft, undefined); assert.equal(b.z.tische[b.gast.tisch].gast, null, 'sein Platz ist wieder frei');
  // Zwei warten: Der Teller geht an den, für den er angerichtet wurde; sonst an den, der länger wartet. Wer «dunkel» wollte, bekommt keinen hellen, solange ein anderer wartet
  const c = mitGast(1), { k, z, gast } = c, zwei = { ...gast, id: 'x2', name: 'Zweiter', tisch: PLAN.TISCHE.find((t) => !z.tische[t].gast), seit: gast.seit + 5, geduld: 100, geduldMax: 100 }; z.gaeste.x2 = zwei; z.tische[zwei.tisch].gast = 'x2'; [zwei.x, zwei.z] = k.sitzOrt(zwei.tisch);
  assert.equal(k.huetteWem(roestiei()).id, gast.id); assert.equal(k.huetteWem(roestiei({ fuer: 'x2' })).id, 'x2'); gast.wunsch = 'dunkel'; assert.equal(k.huetteWem(roestiei()).id, 'x2', 'die helle Rösti passt dem Zweiten');
  const dunkel = teller([stueck('roesti', { b: [1.2, 1.2, 1.2, 1.2, 1.2, 1.2] }), stueck('spiegelei', { b: [0, 0, 0, 0, 0, 0], p: [0.17, 0.006, 0] })]); assert.equal(k.huetteWem(dunkel).id, gast.id);
  z.gef.pass1.teller = dunkel; z.gef.pass2.teller = roestiei(); tu(k, 'glocke', 'laeuten'); assert.deepEqual([gast.gerufen, zwei.gerufen], ['pass1', 'pass2'], 'ein Schlag ruft beide'); amOrt(FINALE);
});

test('Holzofen: Die Hitze ist das Feuer. Es brennt herunter, meldet sich, geht aus; ein Scheit hilft, zu viele verbrennen alles, und der Drehknopf tut nichts', () => {
  const { k, z, s, e, aus } = huette(1, 1); still(k); const o = z.gef.ofen, n = 1;
  laufe(k, 10); assert.ok(Math.abs(o.holz - (O.holz - 10 / O.brennt[n])) < 0.03, `ein Scheit hält ${O.brennt[n]} Sekunden`); assert.equal(o.stufe, 2);
  for (const [holz, stufe] of [[O.stufen[0] - 0.1, 1], [O.stufen[0] + 0.2, 2], [O.stufen[1] + 0.2, 3], [0.2, 1]]) { o.holz = holz; laufe(k, 0.1); assert.equal(o.stufe, stufe); for (const id of ['pfanne1', 'pfanne2', 'caquelon']) assert.equal(z.gef[id].hitze, stufe, `${id} bei ${holz} Scheiten`); assert.equal(feuerStufe(o, O, z.t), stufe); }
  // der Drehknopf: Was man im Minispiel einstellt, gilt nicht
  z.gef.pfanne1.teile = [stueck('ei', { k: 0, b: [0, 0, 0, 0, 0, 0] })]; o.holz = 2; laufe(k, 0.1); tu(k, 'pfanne1', 'mini'); k.befehl('p0', { t: 'hitze', z: 'pfanne1', s: 1 }); laufe(k, 0.1); assert.equal(z.gef.pfanne1.hitze, 2); k.befehl('p0', { t: 'mini', an: false });
  // es wird schwach und geht aus: Dann wird nichts mehr gar
  aus.length = 0; o.holz = O.warnung + 0.02; laufe(k, 3); assert.equal(e('feuerSchwach').length, 1); assert.ok(aus.some((x) => x.e === 'meldung' && /nachlegen/.test(x.text))); laufe(k, 5); assert.equal(e('feuerSchwach').length, 1, 'nur einmal');
  o.holz = 0.01; laufe(k, 2); assert.equal(o.holz, 0); assert.equal(o.stufe, 0); assert.equal(e('feuerAus').length, 1); assert.equal(z.gef.pfanne1.hitze, 0); const kalt = z.gef.pfanne1.teile[0].k; laufe(k, 6); assert.equal(z.gef.pfanne1.teile[0].k, kalt, 'ohne Feuer bleibt alles roh');
  // nachlegen: ein Scheit von der Beige. War es aus, zieht das Feuer erst nach einer Weile wieder
  z.gef.scheite.n = 0; assert.deepEqual(bietet(k, 'ofen'), [], 'ohne Holz geht am Ofen nichts'); z.gef.scheite.n = O.beige; assert.deepEqual(bietet(k, 'ofen'), ['nachlegen'], 'mit leeren Händen kommt das Scheit gleich von der Beige nebenan'); tu(k, 'scheite', 'nehmen'); assert.deepEqual(s.hand, { art: 'scheit', n: 1 }); assert.equal(z.gef.scheite.n, O.beige - 1);
  for (const id of ['kartoffel', 'teller', 'brett1', 'pfanne1', 'pass1', 'spuele', 'muell']) assert.deepEqual(bietet(k, id), [], `mit Holz in der Hand geht an ${id} nichts`);
  tu(k, 'ofen', 'nachlegen'); assert.equal(s.hand, null); assert.equal(o.holz, 1); assert.equal(e('nachgelegt').length, 1); tu(k, 'ofen', 'nachlegen'); assert.equal(o.holz, 2, 'mit leeren Händen ist es ein Griff'); assert.equal(z.gef.scheite.n, O.beige - 2); assert.equal(s.hand, null);
  assert.equal(o.stufe, 1, 'zwei Scheite, aber das Feuer muss erst ziehen'); laufe(k, O.kalt + 0.5); assert.equal(o.stufe, 2); assert.equal(z.gef.pfanne1.hitze, 2); laufe(k, 3); assert.ok(z.gef.pfanne1.teile[0].k > kalt);
  // zu viele: Der Ofen glüht, und es bräunt so schnell wie auf der grössten Flamme. Mehr als voll geht nicht hinein
  const braun = (holz) => { const m = huette(1, 1); still(m.k); m.z.gef.ofen.holz = holz; m.z.gef.pfanne1.teile = [stueck('roesti', { k: 0, b: [0, 0, 0, 0, 0, 0] })]; laufe(m.k, 6); return Math.max(...m.z.gef.pfanne1.teile[0].b); };
  const gut = braun(2), heiss = braun(3.4), schwach = braun(0.9); assert.ok(Math.abs(heiss / gut - HERD.stufen[3] / HERD.stufen[2]) < 0.15, `${heiss} zu ${gut}`); assert.ok(schwach < gut * 0.6);
  aus.length = 0; z.gef.scheite.n = 5; tu(k, 'scheite', 'nehmen'); tu(k, 'ofen', 'nachlegen'); assert.ok(o.holz > O.stufen[1]); assert.equal(o.stufe, 3); assert.ok(aus.some((x) => x.e === 'meldung' && /Zu viel Holz/.test(x.text)));
  o.holz = O.voll - 0.5; tu(k, 'scheite', 'nehmen'); assert.deepEqual(bietet(k, 'ofen'), [], 'der Ofen ist voll'); tu(k, 'scheite', 'ablegen'); assert.equal(s.hand, null);
  // die Beige ist leer: Nachschub liegt draussen im Schnee, einen Arm voll aufs Mal
  z.gef.scheite.n = 0; assert.deepEqual(bietet(k, 'scheite'), []); tu(k, 'holz', 'nehmen'); assert.deepEqual(s.hand, { art: 'scheit', n: O.arm }); o.holz = 1; tu(k, 'ofen', 'nachlegen'); assert.equal(s.hand.n, O.arm - 1); tu(k, 'scheite', 'ablegen'); assert.equal(z.gef.scheite.n, O.arm - 1); assert.equal(s.hand, null);
  z.gef.scheite.n = O.beigeVoll - 1; tu(k, 'holz', 'nehmen'); assert.deepEqual(bietet(k, 'scheite'), [], 'mehr hat neben dem Ofen nicht Platz'); tu(k, 'holz', 'zurueck'); assert.equal(s.hand, null); assert.equal(k.werke.p0.holz, 4);
});

test('Ei: Am Pfannenrand aufschlagen. Zu zaghaft hält die Schale, zu fest platzt das Gelbe; das Spiegelei brät ohne Wenden, und Schale im Ei sieht der Gast', (test) => {
  const { k, z, s, e, aus } = huette(1, 1), R = regeln('huette'); still(k); z.gef.ofen.holz = 2; laufe(k, 0.1);
  // mit einem Druck (nur mit der Regel flink): Beide Eier kommen heil hinein
  R.flink = true; test.after(() => (R.flink = false)); tu(k, 'ei', 'nehmen'); assert.deepEqual(s.hand.teile.map((t) => t.z), ['ei', 'ei']); tu(k, 'pfanne1', 'ablegen'); assert.deepEqual(z.gef.pfanne1.teile.map((t) => [t.z, t.v, t.d, t.k]), [['spiegelei', 0, 0, 0], ['spiegelei', 0, 0, 0]]); assert.equal(e('ei').length, 2); assert.equal(s.hand, null);
  R.flink = false;
  // von Hand: Da kommt es auf den Schwung an
  z.gef.pfanne1.teile = []; k.werke.p0.ei = 0; tu(k, 'ei', 'nehmen:1'); tu(k, 'pfanne1', 'hand'); assert.equal(s.mini, 'pfanne1'); k.befehl('p0', { t: 'mini', an: false }); aus.length = 0; k.befehl('p0', { t: 'ei', kraft: 0.5 }); assert.equal(z.gef.pfanne1.teile[0].z, 'ei', 'aufschlagen kann nur, wer an der Pfanne steht'); tu(k, 'pfanne1', 'mini');
  aus.length = 0; k.befehl('p0', { t: 'ei', kraft: E.zart - 0.05 }); assert.equal(z.gef.pfanne1.teile[0].z, 'ei'); assert.equal(e('eiNein').length, 1); assert.equal(e('eiNein')[0].an, 'p0');
  k.befehl('p0', { t: 'ei', kraft: (E.zart + E.fest) / 2 }); let ei = z.gef.pfanne1.teile[0]; assert.deepEqual([ei.z, ei.v, ei.d, ei.k], ['spiegelei', 0, 0, 0]); assert.equal(e('ei').length, 1); assert.equal(e('ei')[0].kaputt, false); assert.equal(k.werke.p0.ei, 1);
  k.befehl('p0', { t: 'ei', kraft: 0.5 }); assert.equal(e('ei').length, 1, 'ohne Ei in der Pfanne passiert nichts');
  // es brät von unten, in gut zehn Sekunden, und oben bleibt es weiss
  laufe(k, 9); assert.ok(ei.k < GAR.roh + 0.08, 'noch glibberig'); laufe(k, 4); assert.ok(ei.k >= GAR.roh + 0.08, `gar nach 13 Sekunden: ${ei.k}`); assert.ok(braunVon(ei.b, [0, 1, 0]) < 0.05); assert.ok(braunVon(ei.b, [0, -1, 0]) > 0.2 && braunVon(ei.b, [0, -1, 0]) < GAR.eilt * 0.7, 'unten wird es nur goldig, bis es gar ist: Wenden braucht es nicht');
  // zu fest: Das Gelbe ist geplatzt, und es liegt Schale drin
  k.befehl('p0', { t: 'mini', an: false }); z.gef.pfanne2.teile = [stueck('ei', { k: 0, b: [0, 0, 0, 0, 0, 0] })]; tu(k, 'pfanne2', 'mini'); k.befehl('p0', { t: 'ei', kraft: E.fest + 0.1 }); ei = z.gef.pfanne2.teile[0]; assert.deepEqual([ei.z, ei.v], ['spiegelei', 1]); assert.ok(ei.d >= E.schale); assert.equal(e('ei').at(-1).kaputt, true); assert.equal(k.werke.p0.eiKaputt, 1);
  for (const unsinn of [{ t: 'ei' }, { t: 'ei', kraft: 'fest' }, { t: 'ei', kraft: NaN, i: {} }, { t: 'ei', kraft: 9e9, i: -1 }]) k.befehl('p0', unsinn);
  // was der Gast sieht
  const arten = (t) => makel(t, 'roestiei').filter((m) => m.sichtbar).map((m) => m.art).sort(); amOrt('huette');
  assert.deepEqual(arten(roestiei()), []); assert.deepEqual(arten(roestiei({}, { v: 1, d: 0.6 })), ['dreck'], 'Schale im Ei'); assert.deepEqual(arten(roestiei({}, { k: 0.3 })), ['roh']); assert.deepEqual(arten(teller([stueck('roesti')])), ['fehlt']);
  assert.deepEqual(arten(teller([stueck('roesti'), stueck('ei', { p: [0.17, 0.03, 0] })])), ['falsch', 'fehlt'], 'ein ganzes Ei ist kein Spiegelei'); assert.deepEqual(arten(roestiei({}, { b: [2, 2, 2, 2, 2, 2] })), ['verbrannt']);
  // in anderen Küchen kennt man das nicht
  const anders = new Kueche({ r: zufall(3), senden() {} }); anders.beitreten('p0', 'A', 0); anders.los(); anders.befehl('p0', { t: 'ei', kraft: 0.5 }); anders.befehl('p0', { t: 'acht' }); assert.equal(anders.z.ort, FINALE); amOrt(FINALE);
});

test('Gondel: Man sieht sie zwanzig Sekunden vorher steigen, dann steigen alle aus. So lange kommt sonst niemand; sind alle satt, legt die Bergbahn etwas drauf', () => {
  const { k, z, aus, e } = huette(2, 1, 3), R = { p0: new Roboter(k, 'p0', { kennt: true }), p1: new Roboter(k, 'p1', { kennt: true }) }, n = G.leute[2]; k.plan.gondel = [12];
  const lauf = (sek, bis = () => false) => { for (let i = 0; i < sek * 30 && z.phase === 'abend' && !bis(); i++) { k.schritt(1 / 30); for (const m of aus) if (m.t === 'frage' && !m.gesehen) { m.gesehen = true; R[m.an]?.frage(m); } for (const r of Object.values(R)) r.schritt(1 / 30); } };
  lauf(12.2); assert.deepEqual(z.gondel, { an: z.gondel.an, n, da: 0, satt: 0 }); assert.ok(Math.abs(z.gondel.an - 12 - G.vor) < 0.2); assert.deepEqual(e('gondel').map((m) => [m.in, m.n]), [[G.vor, n]]);
  const an = z.gondel.an; lauf(G.vor - 1); assert.ok(!Object.values(z.gaeste).some((g) => g.gondel), 'noch ist sie nicht oben'); const zuFuss = k.zahlen.gaeste;
  lauf(2 + n * G.abstand + 1); const leute = Object.values(z.gaeste).filter((g) => g.gondel); assert.equal(leute.length, n); assert.equal(z.gondel.da, n); assert.equal(e('gondelDa').length, 1); assert.ok(leute.every((g) => g.gericht === 'roestiei' && !g.begleitung), 'am ersten Tag gibt es kein Fondue');
  assert.equal(k.zahlen.gaeste, zuFuss + n, 'solange sie auslädt, kommt sonst niemand'); assert.ok(z.t >= an);
  lauf(30, () => leute.every((g) => g.zustand === 'wartet')); const normal = D.ABEND.geduldEssen[2]; for (const g of leute) assert.ok(g.geduldMax > normal * G.geduld * 0.9, `wer mit der Gondel kommt, wartet länger: ${g.geduldMax}`);
  const geld = () => z.geld; lauf(400, () => { z.sterne = Math.min(z.sterne, 6); return e('gondelWeg').length > 0; }); assert.deepEqual(e('gondelWeg').map((m) => [m.satt, m.n]), [[n, n]]); assert.equal(z.gondel, null); assert.equal(k.zahlen.car, n); assert.ok(aus.some((m) => m.e === 'meldung' && /Bergbahn/.test(m.text)));      // z.sterne: damit der halbe Stern der Bergbahn noch Platz hat
  assert.ok(e('stern').some((m) => m.n === 1 && /Gondel/.test(m.warum)), 'und es gibt einen halben Stern'); assert.ok(geld() > G.dank); lauf(60, () => k.zahlen.gaeste > zuFuss + n); assert.ok(k.zahlen.gaeste > zuFuss + n, 'danach kommt wieder jemand zu Fuss');
  // geht einer hungrig, gibt es nichts dazu
  const b = huette(1, 1, 9); b.k.plan.gast = 1e9; b.k.plan.gondel = [1]; laufe(b.k, 60, () => b.z.gondel?.da === G.leute[1] && Object.values(b.z.gaeste).every((g) => g.zustand === 'wartet')); for (const g of Object.values(b.z.gaeste)) g.geduld = 0.5;
  laufe(b.k, 30, () => b.e('gondelWeg').length > 0); assert.deepEqual(b.e('gondelWeg').map((m) => m.satt), [0]); assert.ok(b.aus.some((m) => m.e === 'meldung' && /talwärts/.test(m.text))); assert.equal(b.z.gondel, null);
});

test('Fondue: Ein Paar braucht einen ganzen Tisch. Einer bestellt und zahlt, die andere setzt sich gleich; das Caquelon trägt der Koch hinaus, und es bleibt stehen, bis es jemand holt', () => {
  const m = mitPaar(), { k, z, s, wirt, mit, e, aus } = m; amOrt('huette');
  assert.equal(wirt.gericht, 'fondue'); assert.equal(wirt.zustand, 'wartet'); assert.equal(mit.zustand, 'mit'); assert.equal(mit.bei, wirt.id); assert.equal(STATIONEN[wirt.tisch].bank, STATIONEN[mit.tisch].bank, 'beide am selben Tisch'); assert.notEqual(wirt.tisch, mit.tisch);
  assert.ok(wirt.gondel && mit.gondel); assert.ok(!wirt.wunsch); assert.deepEqual([mit.x, mit.z], k.sitzOrt(mit.tisch));
  // Mit einem Teller kann man ihnen nichts bringen, und geläutet wird für ein Fondue nicht
  s.hand = roestiei(); assert.deepEqual(bietet(k, wirt.tisch), []); s.hand = null; z.gef.pass1.teller = roestiei(); tu(k, 'glocke', 'laeuten'); assert.ok(!wirt.gerufen && wirt.sitzt); z.gef.pass1.teller = null;
  // Das Caquelon: nur zu dem, der bestellt hat, und erst, wenn er sitzt
  s.hand = fondue(); assert.deepEqual(bietet(k, mit.tisch), [], 'die Begleitung hat nicht bestellt'); wirt.sitzt = false; assert.deepEqual(bietet(k, wirt.tisch), []); wirt.sitzt = true;
  for (const id of ['teller', 'brett1', 'pfanne1', 'pass1', 'spuele', 'ofen', 'scheite']) assert.deepEqual(bietet(k, id), [], `mit dem Caquelon geht an ${id} nichts`);
  tu(k, wirt.tisch, 'servieren'); assert.equal(s.hand, null); assert.equal(wirt.zustand, 'schaut'); assert.equal(wirt.teller.art, 'caquelon'); assert.equal(wirt.teller.seite, STATIONEN[wirt.tisch].x < STATIONEN[mit.tisch].x ? 1 : -1, 'es steht zwischen den beiden');
  laufe(k, 8, () => mit.zustand === 'isst'); assert.equal(wirt.zustand, 'isst'); assert.equal(mit.zustand, 'isst'); assert.ok(wirt.sitzt); assert.equal(wirt.note, 10); assert.ok(F.sagt.da.includes(sagte(m, mit))); assert.deepEqual(e('zahlt').map((x) => x.g), [wirt.id], 'einer zahlt');
  assert.ok(e('verkauft')[0].n >= GERICHTE.fondue.preis, 'den Preis zahlt er, wenn er zugreift, am Schluss nur noch das Trinkgeld'); laufe(k, D.ABEND.essen + 2, () => wirt.zustand === 'geht' && mit.zustand === 'geht'); assert.equal(wirt.zustand, 'geht'); assert.equal(mit.zustand, 'geht'); assert.equal(e('zahlt').length, 1); assert.equal(e('tellerZurueck').length, 0);
  // das leere Caquelon: Es versperrt den Platz, bis es abgeräumt und zurück auf dem Ofen ist
  const t = z.tische[wirt.tisch]; assert.equal(t.topf, true); assert.equal(t.gast, null); assert.equal(k.huetteSitzFrei(wirt.tisch), false); assert.equal(k.huetteSitzFrei(mit.tisch), true); assert.equal(z.gef.spuele.schmutzig, 0);
  s.hand = { art: 'scheit', n: 1 }; assert.deepEqual(bietet(k, wirt.tisch), []); s.hand = null; tu(k, wirt.tisch, 'abraeumen'); assert.equal(t.topf, false); assert.deepEqual(s.hand, { art: 'caquelon', leer: true, teile: [], sauce: [], gruen: [], salz: 0 }); assert.ok(k.huetteSitzFrei(wirt.tisch));
  assert.deepEqual(bietet(k, 'muell'), []); tu(k, 'caquelon', 'zurueck'); assert.equal(s.hand, null); void aus;
  // Geht der, der bestellt hat, geht die Begleitung mit; und ohne ganzen freien Tisch kommt kein Paar
  const b = mitPaar(); b.wirt.geduld = 0.3; laufe(b.k, 3, () => b.mit.zustand === 'geht'); assert.equal(b.wirt.zustand, 'geht'); assert.equal(b.mit.zustand, 'geht'); assert.ok(F.sagt.allein.includes(sagte(b, b.mit))); laufe(b.k, 0.2); assert.ok(PLAN.TISCHE.every((id) => !b.z.tische[id].gast));
  const c = huette(1, 2, 4); c.k.plan.gast = 1e9; c.k.plan.gondel = [0.2]; for (const id of ['tisch1', 'tisch3', 'tisch5', 'tisch7']) c.z.tische[id].topf = true; laufe(c.k, 40, () => c.z.gondel?.da >= G.leute[1]); assert.ok(Object.values(c.z.gaeste).length >= 1 && Object.values(c.z.gaeste).every((g) => g.gericht === 'roestiei' && !g.bei), 'an halben Tischen sitzen nur Einzelne');
  amOrt(FINALE);
});

test('Fondue: Käsewürfel schmelzen schnell, ein ganzer Keil kaum. Wer nicht in Achten rührt, dem scheidet es; kräftiges Rühren bindet es wieder', () => {
  const { k, z, s, e, aus } = huette(1, 2); still(k); const c = z.gef.caquelon, o = z.gef.ofen, grenze = F.scheiden[1]; o.holz = 2; laufe(k, 0.1);
  // hinein: der Käse ins Caquelon, das Brot ins Körbchen daneben
  tu(k, 'kaese', 'nehmen'); assert.equal(s.hand.teile[0].z, 'kaese'); tu(k, 'caquelon', 'ablegen'); assert.equal(c.teile.length, 1); assert.equal(c.brot.length, 0); assert.ok(bietet(k, 'caquelon').includes('nehmen:kaese')); tu(k, 'caquelon', 'nehmen:kaese'); assert.equal(c.teile.length, 0); assert.equal(s.hand.teile.length, 1); s.hand = null;
  s.hand = { art: 'stuecke', teile: [...klein('kaese', 6), ...klein('brot', 4)] }; tu(k, 'caquelon', 'ablegen'); assert.equal(c.teile.length, 6); assert.equal(c.brot.length, 4); assert.ok(c.teile.every((t) => t.z === 'kaese') && c.brot.every((t) => t.z === 'brot'));
  assert.deepEqual(bietet(k, 'caquelon').slice(0, 2), ['mini', 'nehmen'], 'erst rühren'); assert.equal(geschmolzen(c.teile, F), 0);
  // Würfel gegen Keil
  const ganz = huette(1, 2); still(ganz.k); ganz.z.gef.ofen.holz = 2; ganz.z.gef.caquelon.teile = [stueck('kaese', { k: 0, b: [0, 0, 0, 0, 0, 0] })]; laufe(ganz.k, 12); laufe(k, 12, () => false);
  const m6 = geschmolzen(c.teile, F), m1 = geschmolzen(ganz.z.gef.caquelon.teile, F); assert.ok(m6 > 0.45 && m6 < 0.95, `Würfel nach 12 Sekunden: ${m6}`); assert.ok(m1 < m6 * 0.5, `der Keil: ${m1}`);
  // ohne Feuer schmilzt nichts, bei schwachem langsam
  const lahm = huette(1, 2); still(lahm.k); lahm.z.gef.ofen.holz = 0.9; lahm.z.gef.caquelon.teile = klein('kaese', 6); laufe(lahm.k, 12); assert.ok(geschmolzen(lahm.z.gef.caquelon.teile, F) < m6 * 0.65);
  // es meldet sich, dann scheidet es
  c.ruhe = 0; aus.length = 0; laufe(k, grenze * F.warnung + 0.5); assert.equal(e('fondueRuft').length, 1); assert.ok(aus.some((x) => x.e === 'meldung' && /Achten/.test(x.text))); assert.ok(!c.geschieden);
  // eine Acht: nur im Minispiel, und nicht öfter als alle paar Zehntel
  k.befehl('p0', { t: 'acht' }); assert.ok(c.ruhe > 1, 'wer nicht am Caquelon steht, rührt nicht'); tu(k, 'caquelon', 'mini'); assert.equal(s.mini, 'caquelon'); const vorher = c.teile[0].k; k.befehl('p0', { t: 'acht' }); assert.equal(c.ruhe, 0); assert.ok(c.teile[0].k > vorher, 'Rühren hilft beim Schmelzen'); assert.equal(e('acht').length, 1);
  k.befehl('p0', { t: 'acht' }); assert.equal(e('acht').length, 1); assert.equal(k.werke.p0.acht, 1); k.befehl('p0', { t: 'mini', an: false }); laufe(k, 6);
  assert.ok(geschmolzen(c.teile, F) >= 1, 'jetzt ist es glatt'); assert.deepEqual(bietet(k, 'caquelon').slice(0, 2), ['nehmen', 'mini'], 'glatt: hinaus damit'); aus.length = 0; laufe(k, grenze + 1); assert.ok(c.geschieden, 'niemand hat gerührt'); assert.equal(e('geschieden').length, 1);
  // zu heisses Feuer: Es scheidet fast doppelt so schnell
  const heiss = huette(1, 2); still(heiss.k); heiss.z.gef.ofen.holz = 3.6; heiss.z.gef.caquelon.teile = klein('kaese', 6).map((t) => ({ ...t, k: 0.9 })); laufe(heiss.k, grenze / F.heiss + 1); assert.ok(heiss.z.gef.caquelon.geschieden);
  // retten: so viele Achten hintereinander
  assert.match(aktionen(z, s, 'caquelon')[0].text, /geschieden/); tu(k, 'caquelon', 'mini'); for (let i = 0; i < F.retten; i++) { assert.ok(c.geschieden); k.befehl('p0', { t: 'acht' }); laufe(k, F.pause + 0.05); } assert.equal(c.geschieden, false); assert.ok(aus.some((x) => x.e === 'meldung' && /bindet wieder/.test(x.text)));
  // zu wild gerührt: ein Klecks Käse am Boden vor dem Ofen
  k.befehl('p0', { t: 'acht', schwapp: true }); k.befehl('p0', { t: 'acht', schwapp: true }); const pf = Object.values(z.pfuetzen); assert.equal(pf.length, 1); assert.equal(pf[0].art, 'kaese'); assert.equal(pf[0].raum, 'k'); k.befehl('p0', { t: 'mini', an: false });
  // hinaustragen: Käse und Brot in einem, das Brot im Körbchen daneben. Was der Gast sieht
  tu(k, 'caquelon', 'nehmen'); assert.equal(s.hand.art, 'caquelon'); assert.equal(s.hand.teile.length, 10); assert.equal(c.teile.length + c.brot.length, 0); assert.ok(s.hand.teile.filter((t) => t.z === 'brot').every((t) => t.p[0] > KORB - 0.12)); amOrt('huette');
  const arten = (t) => makel(t, 'fondue').filter((x) => x.sichtbar).map((x) => x.art).sort(); assert.deepEqual(arten(s.hand), []); assert.deepEqual(arten(fondue()), []); assert.deepEqual(arten(fondue({ geschieden: true })), ['geschieden']);
  assert.deepEqual(arten({ ...fondue(), teile: fondue().teile.filter((t) => t.z !== 'brot') }), ['fehlt'], 'ohne Brot'); assert.deepEqual(arten({ ...fondue(), teile: fondue().teile.map((t) => (t.z === 'kaese' ? { ...t, k: 0.2 } : t)) }), ['roh'], 'nicht geschmolzen');
  assert.deepEqual(arten({ ...fondue(), teile: [stueck('kaese', { k: 0.9 }), ...fondue().teile.filter((t) => t.z === 'brot')] }), ['klotz'], 'ein ganzer Keil');
  // zurück auf den Ofen (noch nicht glatt), oder ausleeren
  tu(k, 'caquelon', 'abstellen'); assert.equal(s.hand, null); assert.equal(c.teile.length, 6); assert.equal(c.brot.length, 4); assert.ok(c.brot.every((t) => Math.abs(t.p[0]) < 0.12)); tu(k, 'caquelon', 'nehmen'); tu(k, 'muell', 'weg'); assert.equal(s.hand.leer, true); assert.equal(s.hand.teile.length, 0);
  amOrt(FINALE);
});

test('Käse klebt: Ein verschüttetes Caquelon gibt eine Pfütze, in der man nicht fällt, sondern kleben bleibt; wer mit dem vollen Caquelon rennt, kleckert', () => {
  const { k, z, s, e } = huette(1, 2); still(k); Object.assign(s, { raum: 'k', x: 0, z: 1.9, hand: fondue() });
  k.hinfallen(s, 'rutsch'); assert.equal(s.hand, null); const pf = Object.values(z.pfuetzen), boden = Object.values(z.boden); assert.deepEqual(pf.map((p) => p.art), ['kaese']); assert.deepEqual(boden.map((b) => b.ding.art).sort(), ['caquelon', 'stuecke']);
  assert.ok(boden.find((b) => b.ding.art === 'caquelon').ding.leer, 'der Topf bleibt heil'); assert.deepEqual(boden.find((b) => b.ding.art === 'stuecke').ding.teile.map((t) => t.z), ['brot', 'brot', 'brot', 'brot']); assert.equal(k.werke.p0.verschuettet, 1);
  laufe(k, 2); const geh = (x, zz) => { k.befehl('p0', { t: 'o', r: 'k', x, z: zz, w: 0, g: 1 }); laufe(k, 0.1); k.befehl('p0', { t: 'o', r: 'k', x, z: zz, w: 0, g: 0 }); };      // ein Schritt, dann steht er wieder
  // hineintreten: kleben statt fallen
  geh(pf[0].x, pf[0].z); assert.equal(s.liegt, 0, 'niemand fällt hin'); assert.ok(s.klebt > z.t && s.klebt <= z.t + F.klebt, 'aber man klebt'); assert.equal(e('klebt').length, 1); assert.equal(e('rutsch').length, 1, 'nur der Sturz von vorhin'); assert.equal(k.werke.p0.klebt, 1);
  geh(pf[0].x, pf[0].z); assert.equal(e('klebt').length, 1, 'solange man klebt, nicht noch einmal'); laufe(k, F.klebt + 0.2); geh(pf[0].x, pf[0].z); assert.equal(e('klebt').length, 2);
  // der Mopp: Wer wischt, klebt nicht, und danach ist es weg. In Wasser rutscht man weiterhin aus
  laufe(k, F.klebt + 0.2); s.hand = { art: 'mopp' }; geh(pf[0].x, pf[0].z); assert.equal(e('klebt').length, 2); k.befehl('p0', { t: 'tun', z: 'p:' + pf[0].id, a: 'wischen' }); assert.equal(Object.keys(z.pfuetzen).length, 0); s.hand = null;
  k.pfuetze('k', 1.2, 1.9, 'wasser'); laufe(k, 2); geh(1.2, 1.9); assert.ok(s.liegt > 0, 'Wasser ist Wasser'); laufe(k, 3);
  // rennen mit dem vollen Caquelon
  for (const id of Object.keys(z.pfuetzen)) delete z.pfuetzen[id]; s.hand = fondue(); const renn = (g, sek) => { for (let i = 0; i < sek * 30; i++) { k.befehl('p0', { t: 'o', r: 'k', x: -0.5 + (i % 40) * 0.05, z: 1.9, w: Math.PI / 2, g }); k.schritt(1 / 30); } };
  renn(1, F.tropft * 2); assert.equal(Object.keys(z.pfuetzen).length, 0, 'wer geht, verschüttet nichts'); renn(2, F.tropft + 0.3); assert.deepEqual(Object.values(z.pfuetzen).map((p) => p.art), ['kaese']); assert.equal(e('schwappt').length, 1);
  s.hand = { art: 'caquelon', leer: true, teile: [], sauce: [], gruen: [], salz: 0 }; for (const id of Object.keys(z.pfuetzen)) delete z.pfuetzen[id]; renn(2, F.tropft * 2); assert.equal(Object.keys(z.pfuetzen).length, 0, 'ein leeres kleckert nicht');
});

test('Fondue: Mit der letzten Gondel kommen der Skifahrer und die Skilehrerin. Schmeckt es, macht er ihr den Antrag; sonst fragt er ein andermal', () => {
  const m = mitPaar(), { k, z, s, wirt, mit, e } = m; assert.deepEqual([wirt.figur, mit.figur], F.verliebt); assert.ok(wirt.verliebt); const geld = z.geld;
  s.hand = fondue(); tu(k, wirt.tisch, 'servieren'); laufe(k, 15, () => e('ja').length > 0); assert.equal(e('antrag').length, 1); assert.deepEqual([e('antrag')[0].g, e('antrag')[0].mit], [wirt.id, mit.id]); assert.equal(e('ja').length, 1);
  assert.ok(F.sagt.ja.includes(sagte(m, mit))); assert.ok(z.geld >= geld + GERICHTE.fondue.preis + F.glueck, 'vor lauter Glück gibt es Trinkgeld'); assert.ok(m.aus.some((x) => x.e === 'meldung' && /Ja gesagt/.test(x.text)));
  // ein geschiedenes Fondue, das auffliegt: kein Antrag
  const b = mitPaar(); b.s.hand = fondue({ geschieden: true, teile: fondue().teile.filter((t) => t.z !== 'brot') }); tu(b.k, b.wirt.tisch, 'servieren'); b.k.befehl('p0', { t: 'name', i: (b.k.fragen.p0.richtig + 1) % 3 }); laufe(b.k, 25, () => b.wirt.zustand === 'geht');
  assert.ok(b.wirt.note < 6, `Note ${b.wirt.note}`); assert.equal(b.e('antrag').length, 0); assert.ok(b.aus.some((x) => x.e === 'sagt' && F.sagt.spaeter.includes(x.text)));
  // mit einer früheren Gondel kommt ein anderes Paar, und zu Fuss kommen die zwei an Fondue-Tagen nie
  const c = mitPaar({ letzte: false }); assert.ok(!F.verliebt.includes(c.wirt.figur) && !F.verliebt.includes(c.mit.figur)); assert.ok(!c.wirt.verliebt); assert.notEqual(c.wirt.figur, c.mit.figur);
  const d = huette(2, 2, 12); d.k.plan.gondel = []; const gesehen = new Set(); for (let i = 0; i < 30 * 200; i++) { d.k.schritt(1 / 30); for (const g of Object.values(d.z.gaeste)) gesehen.add(g.figur); } assert.ok(gesehen.size >= 3); for (const f of F.verliebt) assert.ok(!gesehen.has(f), f);
});

test('Berghütte: Der Hinweis führt vom Feuer über Kartoffel und Ei bis zur Glocke, und beim Fondue vom Käserad bis an den Tisch', () => {
  const m = mitGast(1), { k, z, s, gast } = m, o = z.gef.ofen; amOrt('huette'); Object.assign(s, { raum: 'k', x: 0, z: 1.8 }); const h = () => hinweis(z, s), ist = (ziel, a, text) => { const x = h(); assert.deepEqual([x?.ziel, x?.a], [ziel, a], x?.text); if (text) assert.match(x.text, text); return x; };
  // das Feuer geht vor. Mit leeren Händen kommt das Scheit gleich von der Beige, erst wenn die leer ist, holt man draussen Holz
  o.holz = O.nachlegen - 0.1; const beige = z.gef.scheite.n; ist('ofen', 'nachlegen', /Feuer/); tu(k, 'ofen', 'nachlegen'); assert.ok(o.holz > O.nachlegen); assert.equal(z.gef.scheite.n, beige - 1); z.gef.scheite.n = 0; o.holz = 0.5; ist('holz', 'nehmen', /draussen/);
  tu(k, 'holz', 'nehmen'); ist('ofen', 'nachlegen'); tu(k, 'ofen', 'nachlegen'); assert.equal(o.holz, 2.5, 'so viele auf einmal, wie dem Feuer guttun'); ist('scheite', 'ablegen', /Beige/); tu(k, 'scheite', 'ablegen'); assert.equal(z.gef.scheite.n, O.arm - 2);
  // Rösti: ein Griff, von Hand raffeln, in die Pfanne. Was übrig ist, wartet auf dem Brett. brett: das Minispiel, kurz gefasst
  const brett = (m, id, zutat, n) => { assert.equal(m.s.mini, id); m.z.gef[id].teile = klein(zutat, n); m.k.befehl('p0', { t: 'mini', an: false }); assert.equal(m.s.mini, null); };
  const weiter = (art, a, text) => { const y = h(); assert.deepEqual([STATIONEN[y?.ziel]?.art, y?.a], [art, a], y?.text); if (text) assert.match(y.text, text); tu(k, y.ziel, y.a); laufe(k, 0.5); o.holz = 2; return y.ziel; };
  weiter('vorrat', 'nehmen', /Kartoffel/); brett(m, weiter('brett', 'hand', /Kartoffel/), 'kartoffel', 8); weiter('brett', 'nehmen', /Kartoffel/); const pfanne = weiter('pfanne', 'hand', /Kartoffel/); assert.equal(s.mini, pfanne, 'andrücken muss man sie selbst'); k.befehl('p0', { t: 'roesti' }); k.befehl('p0', { t: 'mini', an: false }); assert.ok(z.gef[pfanne].teile.length && z.gef[pfanne].teile.every((t) => t.z === 'roesti')); if (s.hand) weiter('brett', 'ablegen', /reicht für den Nächsten/); assert.equal(s.hand, null);
  // das Ei: holen, in die Pfanne schlagen (nicht wenden)
  weiter('vorrat', 'nehmen', /Ei/); const p2 = weiter('pfanne', 'hand', /Ei/); assert.equal(s.mini, p2); for (let i = 0; i < 2; i++) k.befehl('p0', { t: 'ei', kraft: (E.zart + E.fest) / 2 }); k.befehl('p0', { t: 'mini', an: false }); assert.ok(z.gef[p2].teile.every((t) => t.z === 'spiegelei')); for (const t of z.gef[pfanne].teile) Object.assign(t, { k: 0.5, b: [0.3, 0.3, 0, 1, 0.3, 0.3] }); assert.equal(weiter('pfanne', 'mini', /Rösti wenden/), pfanne); k.befehl('p0', { t: 'mini', an: false }); for (const t of z.gef[pfanne].teile) t.b = [0.3, 0.3, 1, 1, 0.3, 0.3]; for (const t of z.gef[p2].teile) Object.assign(t, { k: 0.4, b: [0, 0, 0, 0.9, 0, 0] }); assert.equal(h(), null, 'ein Ei wendet man nicht');
  // beides auf einen Teller, und der auf die Ausgabe
  for (const t of z.gef[pfanne].teile) Object.assign(t, { k: 0.95, b: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7] }); for (const t of z.gef[p2].teile) t.k = 0.9; weiter('pfanne', 'tellern', /Teller/); assert.deepEqual(s.hand.teile.map((t) => t.z).sort(), ['roesti', 'spiegelei'], 'das Spiegelei aus der Pfanne daneben kommt gleich mit'); assert.equal(z.gef[p2].teile.length, 1, 'das zweite wartet warm auf den Nächsten'); assert.equal(z.gef[p2].warm, 2); assert.equal(s.hand.fertig, true, 'es fehlt nichts mehr'); const pass = weiter('pass', 'abstellen', /Ausgabe/);
  // läuten, einmal
  ist('glocke', 'laeuten', /Läuten/); tu(k, 'glocke', 'laeuten'); assert.equal(gast.gerufen, pass); assert.equal(h(), null, 'der Gast ist unterwegs: nichts zu tun'); laufe(k, 20, () => gast.zustand !== 'wartet'); assert.equal(gast.zustand, 'schaut');
  // Fondue
  const f = mitPaar(), ff = () => hinweis(f.z, f.s), soll = (ziel, a, text) => { const y = ff(); assert.deepEqual([y?.ziel, y?.a], [ziel, a], y?.text); if (text) assert.match(y.text, text); return y; }, c = f.z.gef.caquelon; amOrt('huette'); Object.assign(f.s, { raum: 'k', x: 0, z: 1.8 });
  for (const [zutat, wort, wohin] of [['kaese', /Käse/, /Caquelon/], ['brot', /Brot/, /Körbchen/]]) {      // holen, von Hand würfeln, hinein
    soll(zutat, 'nehmen', wort); tu(f.k, zutat, 'nehmen'); const y = ff(); assert.deepEqual([STATIONEN[y.ziel].art, y.a], ['brett', 'hand']); assert.match(y.text, /würfeln/); tu(f.k, y.ziel, 'hand'); brett(f, y.ziel, zutat, zutat === 'kaese' ? 6 : 4); soll(y.ziel, 'nehmen'); tu(f.k, y.ziel, 'nehmen'); f.z.gef.ofen.holz = 2; assert.ok(f.s.hand.teile.length >= 4 && f.s.hand.teile.every((t) => t.z === zutat)); soll('caquelon', 'ablegen', wohin); tu(f.k, 'caquelon', 'ablegen'); assert.equal(f.s.hand, null);
  }
  assert.equal(ff(), null, 'es schmilzt von selbst: erst einmal nichts zu tun'); c.ruhe = F.scheiden[1] * F.ruehren + 0.5; for (const t of c.teile) t.k = 0.5; soll('caquelon', 'mini', /Achten/); c.ruhe = 5; soll('caquelon', 'mini', /glatt/);
  for (const t of c.teile) t.k = 0.9; c.ruhe = 1; soll('caquelon', 'nehmen', /hinaustragen/); c.geschieden = true; soll('caquelon', 'mini', /geschieden/); c.geschieden = false; tu(f.k, 'caquelon', 'nehmen'); soll(f.wirt.tisch, 'servieren', /nicht rennen/); tu(f.k, f.wirt.tisch, 'servieren');
  laufe(f.k, D.ABEND.essen + 8, () => f.z.tische[f.wirt.tisch].topf); Object.assign(f.s, { raum: 'k', x: 0, z: 1.8 }); soll(f.wirt.tisch, 'abraeumen', /Caquelon/); tu(f.k, f.wirt.tisch, 'abraeumen'); soll('caquelon', 'zurueck'); tu(f.k, 'caquelon', 'zurueck');
  // Hat schon jemand gewürfelt, liegt es auf dem Brett und will abgeholt werden
  const n = mitPaar(); amOrt('huette'); Object.assign(n.s, { raum: 'k', x: 0, z: 1.8 }); n.z.gef.brett1.teile = klein('kaese', 6); const y = hinweis(n.z, n.s); assert.deepEqual([y.ziel, y.a], ['brett1', 'nehmen'], y.text); assert.match(y.text, /Käsewürfel/);
  // ein volles Caquelon, das niemand mehr will
  f.s.hand = fondue(); soll('muell', 'weg', /niemand/); amOrt(FINALE);
});

test('Fondue: Auch wer den Käse sehr fein schneidet, bringt das Brot noch ins Körbchen', () => {
  const { k, z, s } = huette(1, 2); still(k); const c = z.gef.caquelon; z.gef.ofen.holz = 2; laufe(k, 0.1);
  s.hand = { art: 'stuecke', teile: klein('kaese', 26) }; tu(k, 'caquelon', 'ablegen'); assert.equal(c.teile.length, 26);
  s.hand = { art: 'stuecke', teile: klein('kaese', 1) }; assert.deepEqual(bietet(k, 'caquelon'), [], 'mehr Käse hat nicht Platz');
  s.hand = { art: 'stuecke', teile: klein('brot', 8) }; tu(k, 'caquelon', 'ablegen'); assert.equal(c.brot.length, 8); assert.equal(s.hand, null);
  for (const x of c.teile) x.k = 0.95; tu(k, 'caquelon', 'nehmen'); assert.equal(s.hand.teile.length, 34); assert.equal(c.teile.length + c.brot.length, 0);
});

test('Berghütte: Nach dem zweiten Tag geht die Laufbahn weiter, die Zeitung heisst «Gipfel-Bote», und sie kündigt das Fondue an', () => {
  const dann = naechsteStufe(11), wo = stufe(dann); assert.ok(dann > 11 && ORTE[wo.ort].gebaut); const { k, z } = huette(1, 2); k.ausstatten({ bezahlt: [wo.ort] }); k.beenden(false); assert.equal(z.phase, 'ende'); assert.equal(z.ende.weiter, wo.ort); assert.equal(z.ende.ort, 'huette');
  assert.match(ORTE.huette.morgen[2], /Fondue/); assert.match(ORTE.huette.abschied, /Antrag/); assert.ok(ORTE.huette.ankunft.length > 60 && ORTE.huette.kniff); assert.equal(D.ZEILEN.zeitung, 'Gipfel-Bote');
  const a = huette(1, 1); a.k.beenden(false); assert.equal(a.z.ende.weiter ?? null, null, 'nach dem ersten Tag bleibt man oben'); a.k.befehl('p0', { t: 'start' }); assert.deepEqual([a.z.ort, a.z.stufe, a.z.abend, a.z.phase], ['huette', 11, 2, 'abend']); assert.ok(a.z.karte.includes('fondue'));
  assert.deepEqual(a.z.gef.ofen, { holz: O.holz, kalt: 0, stufe: 2 }, 'am Morgen brennt das Feuer wieder'); assert.equal(a.z.sp.p0.klebt, 0);
});

const MIN = [0, 4, 7, 10, 12];
for (const tag of [1, 2]) for (const n of [1, 2, 3, 4]) for (const samen of [101, 1078]) test(`Berghütte, Tag ${tag}: ${n} Blechkoch/-köche, Samen ${samen}`, () => {
  const { k, hang, ende, R } = spiele(n, 1, samen, Roboter, { stufe: ERSTE - 1 + tag }), werk = (was) => Object.values(k.werke).reduce((a, w) => a + (w[was] || 0), 0); assert.deepEqual(hang, [], 'niemand hängt fest'); const hin = hinUndHer(R); assert.ok(hin.length <= 4, 'Hinweise heben sich auf: ' + hin.slice(0, 5).join(', '));
  assert.equal(k.z.phase, 'ende'); assert.equal(ende.ort, 'huette'); assert.ok(ende.bedient >= MIN[n] && ende.bedient > ende.gegangen * 2, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 7, `halbe Sterne: ${ende.sterne}`);
  assert.ok(werk('holz') >= 4, `${werk('holz')} Scheite nachgelegt`); assert.equal(k.zahlen.braende, 0, 'niemand lässt den Ofen glühen'); assert.ok(werk('glocke') >= 3 && werk('ei') >= 3); assert.ok(k.zahlen.car >= G.leute[n], `${k.zahlen.car} aus der Gondel satt`);
  assert.ok(k.z.t < D.ABEND.dauer + 150, `der Tag zieht sich nicht: ${k.z.t.toFixed(0)} s`); assert.ok(k.z.gef.ofen.holz > 0, 'das Feuer brennt am Feierabend noch');
  if (tag === 2) { const f = k.album.filter((a) => a.gericht === 'fondue'); assert.ok(f.length >= 2 || werk('acht') >= 4, `${f.length} Fondues`); assert.ok(werk('acht') >= 2, `${werk('acht')} Achten`); assert.ok(f.every((a) => a.note >= 6), 'kein Fondue scheidet'); }
});

for (const tag of [1, 2]) for (const n of [1, 2, 4]) test(`Berghütte, Tag ${tag}: Auch Anfänger bringen den Tag zu Ende (${n})`, () => {
  const { k, hang, ende } = spiele(n, 1, 77 + tag, Anfaenger, { stufe: ERSTE - 1 + tag }); assert.deepEqual(hang, [], 'niemand hängt fest'); assert.equal(k.z.phase, 'ende'); assert.equal(ende.zu, false, 'die Hütte bleibt offen');
  assert.ok(ende.bedient >= [0, 3, 5, 7, 8][n], `bedient ${ende.bedient}`); assert.ok(ende.bedient > ende.gegangen, `bedient ${ende.bedient}, gegangen ${ende.gegangen}`); assert.ok(ende.sterne >= 5, `halbe Sterne: ${ende.sterne}`); assert.ok(k.z.t < D.ABEND.dauer + 400, `${k.z.t.toFixed(0)} s`);
});

test('Berghütte: Schlampige Blechköche hauen das Ei zu fest auf, und die Gäste finden die Schale', () => {
  const gut = spiele(2, 1, 303, Roboter, { stufe: ERSTE }), schlecht = spiele(2, 1, 303, Roboter, { stufe: ERSTE, schlampig: true }); assert.equal(schlecht.k.z.phase, 'ende'); assert.deepEqual(schlecht.hang, []);
  const kaputt = (x) => Object.values(x.k.werke).reduce((a, w) => a + (w.eiKaputt || 0), 0), dreck = (x) => x.k.album.filter((a) => a.makel.some((m) => m.art === 'dreck')).length;
  assert.equal(kaputt(gut), 0); assert.ok(kaputt(schlecht) >= 2, `${kaputt(schlecht)} Eier kaputt`); assert.ok(dreck(schlecht) >= 2 && dreck(gut) === 0, `${dreck(schlecht)} Teller mit Schale`);
});

test('Berghütte: Hält jemand eine fast rohe Rösti oder ein fast rohes Ei aus der Pfanne, das gerade niemand braucht, weiss der Pfeil trotzdem, wohin damit', () => {
  const { k, z, s } = mitGast(); amOrt('huette'); hin(k, 'brett1'); z.gef.pass2.teller = roestiei({ fertig: false });
  for (const x of ['roesti', 'spiegelei']) { s.hand = { art: 'stuecke', teile: [stueck(x, { k: 0.02, b: [0, 0, 0, 0.04, 0, 0] })] }; const h = hinweis(z, s); assert.ok(h && bietet(k, h.ziel).includes(h.a), `${x}: ${JSON.stringify(h)}`); }
  s.hand = { art: 'stuecke', teile: [neuesStueck(nr++, 'ei', 0)] }; assert.deepEqual([hinweis(z, s)?.ziel, hinweis(z, s)?.a], [PLAN.VORRAT.ei, 'zurueck'], 'ein ganzes Ei kommt zurück');
});
