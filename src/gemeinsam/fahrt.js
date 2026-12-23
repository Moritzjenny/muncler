// Speisewagen im Panoramazug: was die Fahrt an den Regeln ändert. Die Küche (kueche.js) ruft das nur an Orten mit daten.FAHRT.
//
// Der Fahrplan: Der Zug steht am Abfahrtsort, fährt von Halt zu Halt und endet an der Endstation. Gäste steigen nur an den Halten zu. Jeder hat ein Ziel
// (g.ziel, g.nach) und steigt dort aus, bedient oder nicht: Seine Geduld ist die Zeit bis zu seinem Halt.
// Kurven kündigen sich an (z.fahrt.kurve), dann zieht es drei Sekunden lang alles nach aussen: Was am Boden liegt, rutscht; ganze Tomaten und Brötli rollen
// vom Brett der Zeile, deren Kante aussen liegt, über die Messingreling; wer rennt, fällt. Die Suppe in der Tasse (teller.pegel) schwappt beim Tragen: Das rechnet
// der Browser dessen, der trägt, und meldet, was über den Rand ging (schwapp).
// Zweite Fahrt: die Torte unter der Glasglocke (ein Stück abschneiden, weder hauchdünn noch für den Kondukteur), der Kaffee aus der Kanne (am Tisch einschenken)
// und die Tunnels: sechs Sekunden dunkel, und wer dann serviert, dem schaut der Gast weniger genau auf den Teller.
// Kondukteur Pünktli geht nach Fahrplan durch die Küche und sieht, was am Boden liegt.
//
// Zustand: z.fahrt = { nr, halte, an, ab, halt, steht, kurve, tunnel }. halt: an diesem Halt steht der Zug oder dorthin fährt er. an, ab: Ankunft und Abfahrt je Halt (Spielzeit).
// kurve: { seite, ab, bis, an } (seite: dorthin zieht es, −1 nach links im Bild, 1 nach rechts). tunnel: { ab, bis, an }.
// z.gef.kuchen = { wer, rest, teile: [] } (so viel Grad Torte sind übrig), z.gef.kanne = { da }, z.gef.tasseN = { wer, voll, neben, fuer, teile: [] }.
import { STATIONEN, PLAN, EINGANG, freihalten, vorTuer } from './grundriss.js';
import { ORTE, datenVon, gaesteVon, regeln } from './orte/index.js';
import { FLINK } from './daten.js';
import { tortenstueck, koerper, TORTE_GRAD } from './form.js';
import { steht, MAX_TEILE } from './aktionen.js';
import { verkauft } from './feilschen.js';
import { hatLetzten, letzterDa } from './letzter.js';
import { beschaeftigt, leererTeller } from './flink.js';

ORTE.zug.plan.VORRAT.torte = 'kuchen';      // die Torte hat keinen Vorrat: Wer sie «holen» will, meint die Glasglocke (so stolpert kein Hinweis darüber, dass es sie nirgends zu nehmen gibt)

const R3 = (x) => Math.round(x * 1000) / 1000, A = (a, text) => ({ a, text }), SITZT = ['bestellen', 'wartet', 'schaut', 'isst'];
/** Ist es gerade dunkel (der Zug ist im Tunnel)? */
export const imTunnel = (z) => !!z.fahrt?.tunnel && z.t >= z.fahrt.tunnel.ab && z.t < z.fahrt.tunnel.bis;
/** Wohin zieht die Kurve gerade? −1, 1 oder 0 (keine, oder sie kündigt sich erst an) */
export const inKurve = (z) => { const K = z.fahrt?.kurve; return K && z.t >= K.ab && z.t < K.bis ? K.seite : 0; };
/** Ist auf diesem Teller Suppe (gekochte Tomate aus dem Topf)? */
export const istSuppe = (t) => !!t && t.art === 'teller' && !t.dreckig && t.teile.some((x) => x.z === 'tomate' && x.k > 0.3);
/** Wartet dieser Gast auf seinen Kaffee? */
export const willKaffee = (g) => !!g && !!g.durst && !g.glas && ['wartet', 'schaut', 'isst'].includes(g.zustand);
/** Wie breit ein Tortenstück geraten ist: 'duenn' (der Gast sieht kaum etwas), 'dick' (ein Stück für den Kondukteur) oder 'gut' */
export const tortenArt = (grad, T) => (grad < TORTE_GRAD * 0.35 ? 'duenn' : grad > T.dick ? 'dick' : 'gut');
const wo = (g) => (STATIONEN[g.tisch]?.nr ? `Tisch ${STATIONEN[g.tisch].nr}` : g.name);

// ---------- Fahrplan ----------
export function fahrtAufraeumen(k) {
  const z = k.z, F = datenVon(z.ort).FAHRT, nr = Math.max(1, Math.min(z.abend || 1, F.halte.length - 1)), halte = F.halte[nr], N = halte.length - 1, ab = [F.abfahrt], an = [0], los = [];
  for (let i = 1; i <= N; i++) { an[i] = ab[i - 1] + F.strecke; ab[i] = an[i] + F.halt; }
  for (let i = 0; i < N; i++) {
    for (const t of F.kurve.zeiten[nr][i] || []) los.push({ t: ab[i] + t + (k.r() * 2 - 1) * F.kurve.streuung - F.kurve.vor, art: 'kurve', seite: k.r() < 0.5 ? -1 : 1 });
    if (F.tunnel.strecken[nr].includes(i)) los.push({ t: ab[i] + F.tunnel.nach - F.tunnel.vor, art: 'tunnel' });
    if (F.kondukteur.strecken[nr].includes(i)) los.push({ t: ab[i] + F.kondukteur.nach, art: 'kondukteur' });
  }
  z.fahrt = { nr, halte, an, ab: ab.slice(0, N), halt: 0, steht: true, kurve: null, tunnel: null };
  k.fahrt = { los: los.sort((a, b) => a.t - b.t), ein: -1, amalie: nr === F.amalie.fahrt, nass: {}, giesst: {} };      // ein: bis zu diesem Halt ist schon zugestiegen. nass: so viel Suppe hat jeder seit der letzten Pfütze verschüttet. giesst: wer gerade an welcher Tasse einschenkt
  for (const id in STATIONEN) { const a = STATIONEN[id].art; if (a === 'kuchen') z.gef[id] = { wer: null, rest: F.torte.grad, teile: [] }; else if (a === 'kanne') z.gef[id] = { da: true }; else if (a === 'tasse') z.gef[id] = { wer: null, voll: 0, neben: 0, fuer: null, teile: [] }; }      // teile: leer, aber da (die Minispiele im Browser erwarten an jeder Station eine Liste)
}

export function fahrtSchritt(k, dt) {
  const z = k.z, f = z.fahrt, P = k.fahrt; if (!f || !P) return; const N = f.halte.length - 1;
  k.plan.gast = 5;      // Gäste kommen hier nur an den Halten: Die Uhr der Küche, die sonst einen hereinlässt, bleibt stehen
  if (f.steht && f.halt < N && z.t >= f.ab[f.halt]) { f.steht = false; f.halt++; k.neu('fahrt'); k.ereignis('abfahrt', { nach: f.halte[f.halt] }); }
  else if (!f.steht && z.t >= f.an[f.halt]) { f.steht = true; f.kurve = f.tunnel = null; k.neu('fahrt'); ankunft(k); }
  if (f.steht && P.ein < f.halt && z.t >= (f.halt ? f.an[f.halt] + 2 : 0)) { P.ein = f.halt; einsteigen(k); }      // erst steigt aus, wer hier wohnt, dann wird zugestiegen
  while (P.los.length && z.t >= P.los[0].t) { const e = P.los.shift(); if (f.steht) continue; if (e.art === 'kurve') kurveKommt(k, e); else if (e.art === 'tunnel') tunnelKommt(k); else kondukteurKommt(k); }
  kurve(k); tunnel(k); reisende(k); if (z.phase !== 'abend') return; suppe(k); kaffee(k);
}

function ankunft(k) {
  const z = k.z, f = z.fahrt, name = f.halte[f.halt], ende = f.halt === f.halte.length - 1;
  k.ereignis('halt', { i: f.halt, name, ende }); k.melden(ende ? `Endstation ${name}! Alle steigen aus.` : `${name}! Wer hier hinwill, steigt aus.`, 'info');
}

/** An einem Halt steigen neue Gäste zu. Jeder sagt, wohin er fährt: So lange hat die Küche Zeit */
function einsteigen(k) {
  const z = k.z, f = z.fahrt, P = k.fahrt, F = datenVon(z.ort).FAHRT, N = f.halte.length - 1, i = f.halt, karte = z.karte.filter((g) => F.weit[g] && Math.min(...F.weit[g]) <= N - i); if (!karte.length) return;
  let zuletzt = null; for (let n = F.einsteigen[k.leute]; n > 0; n--) {
    const vorher = new Set(Object.keys(z.gaeste)); if (!k.neuerGast()) break; const g = Object.values(z.gaeste).find((x) => !vorher.has(x.id)); if (!g) break;
    if (P.amalie && i >= F.amalie.halt && karte.includes(F.amalie.gericht)) { P.amalie = false; const W = gaesteVon(z.ort).find((x) => x.stamm === 'dame'); Object.assign(g, { name: W.name, figur: W.figur, zeichen: W.zeichen, gericht: F.amalie.gericht, dame: true }); }
    else if (!karte.includes(g.gericht)) g.gericht = k.wahl(karte);      // für die Suppe reicht die Strecke nicht mehr: Dann wird es Torte
    g.teile = k.rezeptFuer(g); g.wunsch = null;
    const weit = g.dame ? N : i === 0 ? Math.max(...F.weit[g.gericht]) : k.wahl(F.weit[g.gericht]); g.ziel = Math.min(N, i + weit); g.nach = f.halte[g.ziel]; g.fahrzeit = g.geduldMax = g.geduld = R3(f.an[g.ziel] - z.t); k.neu('gaeste/' + g.id);
    if (!g.dame) zuletzt = g; if (g.dame) k.sagt(g, k.wahl(F.sagt.amalie), 5); else if (k.r() < 0.5) k.sagt(g, k.wahl(F.sagt.einsteigen).replace('{halt}', g.nach), 3);
  }
  const nochEiner = (j) => j < N && (z.karte.some((g) => F.weit[g] && Math.min(...F.weit[g]) <= N - j) || nochEiner(j + 1));      // steigt später noch jemand zu? Auf der ersten Fahrt gibt es nur Suppe, und die braucht zwei Halte
  if (zuletzt && !nochEiner(i + 1) && hatLetzten(z)) letzterDa(k, zuletzt);
}

/** Die Gäste und ihr Halt: Die Geduld ist die Zeit bis dorthin. Wer angekommen ist, steigt aus: hungrig (das kostet), oder er isst rasch fertig und zahlt */
function reisende(k) {
  const z = k.z, f = z.fahrt, F = datenVon(z.ort).FAHRT;
  for (const g of Object.values(z.gaeste)) {
    if (g.dienst) { kondukteur(k, g); continue; } if (g.ziel === undefined || g.traeger || g.fliegt) continue;
    const sucht = g.zustand === 'bestellen' || g.zustand === 'wartet', name = f.halte[g.ziel];
    if (sucht) { g.geduldMax = g.fahrzeit; g.geduld = Math.max(0.5, f.an[g.ziel] - z.t); }
    if (g.zustand === 'wartet' && g.gericht === F.amalie.gericht && !g.durst) { g.durst = true; k.neu('gaeste/' + g.id); }      // zur Torte gehört der Kaffee
    if (g.zustand === 'isst' && willKaffee(g) && !g.wartetKaffee) { g.wartetKaffee = true; g.warten += F.kaffee.wartet; }      // er isst langsam und schaut nach der Kanne
    if (!(f.steht ? g.ziel <= f.halt : g.ziel < f.halt)) continue;
    if (sucht) {
      k.sagt(g, k.wahl(F.sagt.raus).replace('{halt}', name), 4); k.zahlen.gegangen++; k.notiz('gegangen', { gericht: g.gericht, bestellt: g.zustand === 'wartet', halt: true }); const warum = g.zustand === 'wartet' ? 'das Essen kam nicht' : 'niemand nahm die Bestellung auf', tisch = wo(g);
      k.gehen(g); k.ereignis('sauer', { g: g.id }); k.stern(F.verpasst, `${tisch} ist in ${name} hungrig ausgestiegen, ${warum}`); if (z.phase !== 'abend') return;
    } else if (g.feil && !g.feil.frage && !g.feil.faellt && !g.feil.liegt && !g.feil.auf && !g.feil.sieht && !(g.blind > z.t)) { k.sagt(g, k.wahl(F.sagt.schnell).replace('{halt}', name), 2.5); verkauft(k, g); if (z.phase !== 'abend') return;      // zum Feilschen bleibt keine Zeit mehr
    } else if (g.zustand === 'isst' && g.warten > F.schnell) { g.warten = F.schnell; k.sagt(g, k.wahl(F.sagt.schnell).replace('{halt}', name), 2.5); }
  }
}

// ---------- Kurven und Tunnels ----------
function kurveKommt(k, e) { const z = k.z, K = datenVon(z.ort).FAHRT.kurve; z.fahrt.kurve = { seite: e.seite, ab: R3(z.t + K.vor), bis: R3(z.t + K.vor + K.dauer), an: false }; k.neu('fahrt'); k.ereignis('kurve', { seite: e.seite, vor: K.vor }); }
function kurve(k) {
  const z = k.z, f = z.fahrt, K = f.kurve, C = datenVon(z.ort).FAHRT.kurve; if (!K) return;
  if (z.t >= K.bis) { f.kurve = null; k.neu('fahrt'); k.ereignis('kurveAus'); return; } if (z.t < K.ab) return;
  if (!K.an) {
    K.an = true; k.neu('fahrt');
    // Ganze Tomaten und Brötli auf einem unbewachten Brett rollen über die Reling, wenn die Kante ihrer Zeile aussen liegt
    for (const id of PLAN.BRETTER) {
      const st = STATIONEN[id], g = z.gef[id]; if (Math.sign(st.x) !== -K.seite || g.wer) continue; const weg = g.teile.filter((t) => !t.s.length && C.rollt.includes(t.z)); if (!weg.length) continue;
      g.teile = g.teile.filter((t) => !weg.includes(t)); k.neu('gef/' + id); const was = datenVon(z.ort).ZUTATEN[weg[0].z];
      weg.forEach((t, i) => { const p = freihalten('k', { x: st.x + K.seite * (0.8 + i * 0.22), z: st.z + (k.r() - 0.5) * 0.5 }, 0.14); k.aufBoden('k', p.x, p.z, { art: 'stuecke', teile: [t] }); });
      k.ereignis('rollt', { z: id, seite: K.seite, n: weg.length }); k.melden(`${weg.length > 1 ? `${weg.length} ${was.mehr} sind` : `${was.ein[0].toUpperCase()}${was.ein.slice(1)} ist`} in der Kurve vom Brett gerollt!`, 'schlecht');
    }
    // Was am Boden liegt, rutscht nach aussen, bis etwas im Weg steht
    const l = []; for (const b of Object.values(z.boden)) { const p = { x: b.x, z: b.z }; for (let weit = C.rutscht * C.dauer; weit > 0; weit -= 0.06) { const q = freihalten(b.raum, { x: p.x + K.seite * 0.06, z: p.z }, 0.14); if ((q.x - p.x) * K.seite < 0.02) break; p.x = q.x; p.z = q.z; } if (Math.abs(p.x - b.x) > 0.05) { l.push([b.id, b.x, b.z]); b.x = R3(p.x); b.z = R3(p.z); k.neu('boden/' + b.id); } }
    if (l.length) k.ereignis('rutscht', { l, seite: K.seite, dauer: C.dauer });
    const sitzen = Object.values(z.gaeste).filter((g) => SITZT.includes(g.zustand) && g.zustand !== 'schaut' && !g.dienst); if (sitzen.length && k.r() < 0.75) k.sagt(k.wahl(sitzen), k.wahl(datenVon(z.ort).FAHRT.sagt.kurve), 2.2);
  }
  for (const s of k.koeche) if (s.g === 2 && k.uhr - (s.spurt ?? -9) < 0.35 && !s.mini && !(s.liegt > 0) && !s.traeger && !s.fliegt && k.uhr - (s.steht ?? -9) > 1.6) { k.hinfallen(s, 'rutsch', K.seite * 1.6, 0); k.ereignis('kurvensturz', { wer: s.id }); }      // wer in der Kurve rennt, den trägt es hinaus
}
function tunnelKommt(k) { const z = k.z, T = datenVon(z.ort).FAHRT.tunnel; z.fahrt.tunnel = { ab: R3(z.t + T.vor), bis: R3(z.t + T.vor + T.dauer), an: false }; k.neu('fahrt'); k.ereignis('tunnel', { vor: T.vor, dauer: T.dauer }); }
function tunnel(k) {
  const z = k.z, f = z.fahrt, T = f.tunnel; if (!T) return;
  if (z.t >= T.bis) { f.tunnel = null; k.neu('fahrt'); k.ereignis('tunnelAus'); return; }
  if (z.t >= T.ab && !T.an) { T.an = true; k.neu('fahrt'); const sitzen = Object.values(z.gaeste).filter((g) => SITZT.includes(g.zustand) && g.zustand !== 'schaut' && !g.dienst); if (sitzen.length) k.sagt(k.wahl(sitzen), k.wahl(datenVon(z.ort).FAHRT.sagt.tunnel), 3); }
}

// ---------- Der Kondukteur ----------
// Er ist ein Gast ohne Tisch, der in die Küche will: Die Küche führt ihn wie bei einer Küchenbesichtigung (zurKueche, inKueche, umsehen). Hier steht nur, wann er kommt,
// welchen Weg er durch den Gang nimmt und dass er auf einem Gang nicht mehr als «funde» Dinge aufschreibt
function kondukteurKommt(k) {
  const z = k.z, F = datenVon(z.ort).FAHRT, W = gaesteVon(z.ort).find((g) => g.stamm === 'dienst'), id = k.id(), T = vorTuer('s', 0.45); if (!W || Object.values(z.gaeste).some((g) => g.dienst)) return;
  const g = (z.gaeste[id] = { id, name: W.name, figur: W.figur, zeichen: W.zeichen, dienst: true, tisch: null, gericht: null, zustand: 'zurKueche', raum: 's', x: EINGANG[0][0], z: EINGANG[0][1], w: 0, geduld: 100, geduldMax: 100, warten: 0, tempo: F.kondukteur.tempo, gesehen: {}, sah: {}, funde: 0, weg: [[...EINGANG.at(-1), F.kondukteur.wartet], [0.25, T.z - 1.8], [T.x, T.z]] });
  k.neu('gaeste/' + id); k.ereignis('gast', { g: id }); k.sagt(g, k.wahl(F.sagt.kontrolle), 5); k.ereignis('alarm', { g: id, name: g.name }); k.melden(`${g.name} macht seinen Kontrollgang: Gleich ist er in der Küche. Boden frei?`, 'warnung');
}
function kondukteur(k, g) {
  const F = datenVon(k.z.ort).FAHRT;
  if (g.zustand === 'inKueche') {
    if (!g.runde) { g.runde = true; g.weg = F.kondukteur.runde.map((q) => [...q]); g.tempo = F.kondukteur.tempo; }
    // Er schreibt eines nach dem andern auf (das, was er am längsten anschaut), und nach «funde» Dingen klappt er das Heft zu
    const offen = k.unordnung().filter(([, id]) => !g.gesehen[id]), erstes = offen.reduce((a, x) => (!a || (g.sah[x[1]] || 0) > (g.sah[a[1]] || 0) ? x : a), null);
    for (const [, id] of offen) if (g.funde >= F.kondukteur.funde) g.gesehen[id] = true; else if (id !== erstes[1]) g.sah[id] = Math.min(g.sah[id] || 0, 0.45);
  }
  else if (g.zustand === 'geht' && !g.fertig) { g.fertig = true; k.sagt(g, k.wahl(g.funde ? F.sagt.schmutzig : F.sagt.sauber), 4); }
}

// ---------- Suppe, Torte, Kaffee ----------
/** Was aus dem Topf auf den Teller kommt, ist hier Suppe: Die Tasse ist voll (pegel 1), bis etwas überschwappt */
function suppe(k) {
  const z = k.z; for (const s of k.koeche) { const h = s.hand; if (istSuppe(h) && h.pegel === undefined) { h.pegel = 1; h.bruehe = true; k.neu('sp/' + s.id); } }
  for (const id of PLAN.PASS) { const t = z.gef[id].teller; if (t && istSuppe({ ...t, art: 'teller' }) && t.pegel === undefined) { t.pegel = 1; t.bruehe = true; k.neu('gef/' + id); } }
}
/** Das Einschenken: Solange jemand an einer Tasse steht, gilt sein Zwischenstand. Ist das Minispiel zu, schaut der Gast in die Tasse */
function kaffee(k) {
  const z = k.z, P = k.fahrt;
  for (const id in P.giesst) { const s = z.sp[P.giesst[id].wer]; if (!s || s.mini !== id) kaffeeUrteil(k, id, s); }
  for (const s of k.koeche) { const st = STATIONEN[s.mini]; if (st?.art !== 'tasse') continue; giesst(k, s); if (!willKaffee(z.gaeste[z.tische[st.tisch].gast])) k.miniZu(s); }      // der Gast ist ausgestiegen
  for (const id in STATIONEN) { const st = STATIONEN[id]; if (st.art !== 'tasse') continue; const c = z.gef[id]; if (c.fuer && c.fuer !== z.tische[st.tisch].gast && !c.wer && !P.giesst[id]) { Object.assign(c, { voll: 0, neben: 0, fuer: null }); k.neu('gef/' + id); } }      // der nächste Gast bekommt eine frische Tasse
  for (const b of Object.values(z.boden)) if (b.ding.art === 'kanne' && b.ding.rest > 0) { b.ding.rest = 0; k.neu('boden/' + b.id); k.pfuetze(b.raum, b.x, b.z, 'kaffee'); }      // die Kanne ist gefallen: Der Kaffee ist draussen
}
function giesst(k, s) { const c = k.z.gef[s.mini]; return (k.fahrt.giesst[s.mini] ||= { wer: s.id, voll: c.voll, rest: s.hand?.rest || 0 }); }
function kaffeeUrteil(k, id, s) {
  const z = k.z, K = datenVon(z.ort).FAHRT.kaffee, c = z.gef[id], st = STATIONEN[id], G = k.fahrt.giesst[id], g = z.gaeste[z.tische[st.tisch].gast]; delete k.fahrt.giesst[id];
  const neu = c.voll - G.voll, sauerei = c.neben >= K.fleck; if (c.neben >= K.pfuetze) k.pfuetze('s', st.x - Math.sign(st.x) * 0.55, st.z + 0.1, 'kaffee'); c.neben = 0; k.neu('gef/' + id);
  if (!g || g.glas || !['wartet', 'schaut', 'isst'].includes(g.zustand) || (neu < 0.05 && !sauerei)) return;
  let art = 'fleck';
  if (neu >= 0.05) {
    g.glas = true; art = c.voll < K.knapp ? 'knapp' : c.voll < K.gut[0] ? 'recht' : c.voll <= K.gut[1] ? 'gut' : 'voll'; const fein = art === 'gut' && !sauerei, geld = Math.round(((g.durst ? K.preis * (art === 'knapp' ? 0.5 : 1) : 0) + (fein ? K.trinkgeld : 0)));
    g.weingeld = geld; if (g.zustand === 'isst') g.zahlt += geld; if (g.durst) k.zahlen.wein++; if (fein && s) k.zaehle(s.id, 'wein');
  }
  if (sauerei) g.abzug = (g.abzug || 0) + K.malheur;
  k.neu('gaeste/' + g.id); k.sagt(g, k.wahl(K.sagt[sauerei ? 'fleck' : art]), 3); k.ereignis('kaffeeDa', { g: g.id, wer: s?.id, art: sauerei ? 'fleck' : art }); k.notiz('kaffee', { art, voll: c.voll, daneben: sauerei });
}

/** Nachrichten der Fahrt: { t: 'fahrt', a: 'schwapp' | 'schnitt' | 'giessen', … }. true: Die Nachricht gehörte hierher */
export function fahrtBefehl(k, s, m) {
  if (m.t !== 'fahrt') return false; const z = k.z, F = datenVon(z.ort).FAHRT, h = s.hand; if (z.phase !== 'abend' || !z.fahrt) return true;
  const zahl = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a), st = STATIONEN[s.mini], g = z.gef[s.mini];
  switch (m.a) {
    case 'schwapp': {      // beim Tragen ist Suppe übergeschwappt: n = so viel von der Tasse
      if (!istSuppe(h) || h.pegel === undefined || s.mini || k.uhr - (s.schwappte ?? -9) < 0.2) return true; const n = Math.min(zahl(m.n, 0, F.suppe.hoechst), h.pegel); if (n < 0.005) return true;
      s.schwappte = k.uhr; h.pegel = R3(h.pegel - n); k.neu('sp/' + s.id); k.ereignis('schwapp', { wer: s.id, n: R3(n) }); const N = k.fahrt.nass; N[s.id] = (N[s.id] || 0) + n;
      if (N[s.id] >= F.suppe.pfuetze) { N[s.id] = 0; k.pfuetze(s.raum, s.x, s.z, 'sauce'); k.melden('Suppe am Boden! Da rutscht gleich jemand aus.', 'schlecht'); }
      return true;
    }
    case 'schnitt': {      // ein Stück von der Torte: grad = so breit
      if (st?.art !== 'kuchen' || g.wer !== s.id || h?.art !== 'teller' || h.dreckig || !Number.isFinite(m.grad)) return true;
      if (schnitt(k, s, zahl(m.grad, F.torte.mind, TORTE_GRAD))) k.miniZu(s); return true;
    }
    case 'giessen': {      // Zwischenstand vom Einschenken: voll (so voll ist die Tasse, 0 bis 1) und daneben (in Tassen)
      if (st?.art !== 'tasse' || g.wer !== s.id || h?.art !== 'kanne') return true; const G = giesst(k, s), voll = Math.min(zahl(m.voll, g.voll, 1), G.voll + G.rest), neben = Math.min(zahl(m.daneben, g.neben, F.kaffee.tassen), G.rest - (voll - G.voll));
      g.voll = R3(voll); g.neben = R3(Math.max(g.neben, neben)); g.fuer = z.tische[st.tisch].gast; h.rest = R3(Math.max(0, G.rest - (g.voll - G.voll) - g.neben)); k.neu('gef/' + s.mini); k.neu('sp/' + s.id);
      return true;
    }
  }
  return true;
}

/** Ein Stück von der Torte auf den Teller in der Hand, so breit (Grad). false: So wenig ist nicht mehr da */
function schnitt(k, s, breit) {
  const z = k.z, g = z.gef.kuchen, T = datenVon(z.ort).FAHRT.torte, grad = R3(Math.min(breit, g.rest)), art = tortenArt(grad, T); if (grad < T.mind) return false;
  g.rest = R3(g.rest - grad); k.aufTeller(s.hand, [tortenstueck(k.nr++, grad)]); k.neu('sp/' + s.id); k.ereignis('tortenstueck', { z: 'kuchen', wer: s.id, grad, art }); if (art === 'gut') k.zaehle(s.id, 'torte');
  if (g.rest < T.gut[0]) { g.rest = T.grad; z.geld = Math.max(0, z.geld - T.nachschub); k.neu('geld'); k.ereignis('torteNeu', { n: T.nachschub }); k.melden(`Die Torte ist alle: Eine frische kommt unter die Glocke, das macht ${T.nachschub} Franken.`, 'warnung'); } k.neu('gef/kuchen');      // dicke Stücke kosten: Die Torte ist schneller weg
  return true;
}

/** Was an einer Station des Speisewagens anders geht. true: erledigt */
export function fahrtTun(k, s, id, was, fertig) {
  const z = k.z, st = STATIONEN[id], F = datenVon(z.ort).FAHRT; if (!z.fahrt) return false;
  if (was === 'servieren') {      // im Tunnel sieht der Gast weniger genau hin
    const g = z.gaeste[z.tische[id].gast], t = s.hand, dunkel = imTunnel(z); k.servieren(g, s, dunkel);
    if (t.pegel !== undefined && t.pegel >= F.suppe.randvoll) k.zaehle(s.id, 'suppe'); if (g.makel.some((m) => m.sichtbar)) return true;      // er fragt schon nach dem, was er sieht
    const stueck = t.teile.find((x) => x.z === 'torte'); if (stueck && koerper(stueck).anteil * TORTE_GRAD > F.torte.dick) k.sagt(g, k.wahl(F.sagt.dick), 3.5); else if (dunkel) k.sagt(g, k.wahl(F.sagt.dunkel), 3);
    return true;
  }
  if (st?.art === 'kuchen' && was === 'hand') { k.stapeln(-1); s.hand = leererTeller(); fertig('klirr'); k.bMini(s, { z: id, an: true }); return true; }      // einen Teller vom Stapel und gleich das Messer in die Hand
  if (st?.art === 'kuchen' && was === 'abschneiden') { if (!s.hand) { k.stapeln(-1); s.hand = leererTeller(); } const [a, b] = F.torte.rasch; schnitt(k, s, a + k.r() * (b - a)); beschaeftigt(k, s, 'schneiden', id, FLINK.hieb); return true; }      // mit einem Druck: Ungefähr stimmt es
  if (st?.art !== 'kanne') return false;
  if (was === 'nehmen') { s.hand = { art: 'kanne', rest: F.kaffee.tassen }; z.gef[id].da = false; fertig('nimmt'); return true; }
  if (was === 'zurueck') { s.hand = null; z.gef[id].da = true; fertig('klirr'); return true; }
  return false;
}

/** Was man an den Stationen des Speisewagens tun kann. null: Es gilt das Übliche (aktionen.js) */
export function fahrtAktionen(z, sp, id, hier) {
  const F = datenVon(z.ort).FAHRT; if (!F || !z.fahrt || !hier) return null; const h = sp.hand, g = z.gef[id], besetzt = g?.wer && g.wer !== sp.id;
  if (hier.art === 'kuchen') {
    if (!steht(z, id) || besetzt) return []; if (!h) return z.stapel > 0 ? [A('abschneiden', 'Ein Stück Torte auf einen Teller'), ...(regeln(z.ort).flink ? [] : [A('hand', 'Von Hand abschneiden')])] : []; if (h.art !== 'teller' || h.dreckig) return []; const da = h.teile.filter((t) => t.z === 'torte').reduce((a, t) => a + koerper(t).anteil, 0); return da < 0.35 && h.teile.length < MAX_TEILE ? [A('abschneiden', da ? 'Noch ein Stück dazu (das erste ist zu dünn)' : 'Ein Stück Torte auf den Teller'), A('mini', 'Von Hand abschneiden')] : [];
  }      // ein hauchdünnes Stück lässt sich retten: noch eines dazu
  if (hier.art === 'kanne') { if (!steht(z, id)) return []; if (!h) return g.da ? [A('nehmen', 'Kaffeekanne nehmen')] : []; return h.art === 'kanne' ? [A('zurueck', h.rest < F.kaffee.tassen - 0.05 ? 'Kanne zurückstellen (wird aufgefüllt)' : 'Kanne zurückstellen')] : []; }
  if (hier.art === 'tasse') { const gast = z.gaeste[z.tische[hier.tisch]?.gast]; return steht(z, id) && !besetzt && h?.art === 'kanne' && h.rest > 0.05 && willKaffee(gast) ? [A('mini', `Kaffee einschenken für ${gast.name}`)] : []; }
  return null;
}

/**
 * Hinweise der Fahrt (hinweis.js ruft das zweimal: früh, und mit spaet am Schluss für das, was warten kann).
 * Die Suppe kocht nach den üblichen Hinweisen. Hier: der Kaffee (Kanne holen, einschenken, zurückstellen) und die Torte (mit dem Teller zur Glasglocke, dann gleich servieren)
 */
export function fahrtAufgaben(z, sp, plan, dazu, frei, spaet = false) {
  const F = datenVon(z.ort).FAHRT; if (!F || !z.fahrt) return; const h = sp.hand, nr = (g) => STATIONEN[g.tisch].nr, kanne = z.gef.kanne;
  const durstig = Object.values(z.gaeste).filter(willKaffee).sort((a, b) => (a.zustand === 'wartet') - (b.zustand === 'wartet') || a.ziel - b.ziel), traegt = Object.values(z.sp).some((s) => s.da && s.id !== sp.id && s.hand?.art === 'kanne');
  if (spaet) { if (!h && kanne?.da && durstig.length && !traegt) dazu('kanne', 'nehmen', `Kaffeekanne holen für Tisch ${nr(durstig[0])}`, 'wein'); return; }
  if (h?.art === 'kanne') { const g = h.rest >= F.kaffee.knapp ? durstig.find((x) => frei('tasse' + nr(x))) : null; if (g) dazu('tasse' + nr(g), 'mini', `Kaffee einschenken an Tisch ${nr(g)}`, 'wein'); else dazu('kanne', 'zurueck', h.rest >= F.kaffee.knapp ? 'Kanne zurück auf die Wärmeplatte' : 'Kanne leer: zurück auf die Wärmeplatte', 'weg'); return; }
  if (!h && kanne?.da && !traegt && durstig.some((g) => g.zustand !== 'wartet')) dazu('kanne', 'nehmen', `Kaffeekanne holen: Tisch ${nr(durstig[0])} sitzt schon vor der Torte`, 'wein');
  const meine = plan.teller.find((x) => x.wo === 'hand' && x.wer === sp.id)?.b, will = (b) => b.offen.some((o) => o.teil.z === 'torte');
  const leer = h?.art === 'teller' && !h.dreckig && h.teile.every((t) => t.z === 'torte') && !h.sauce.length && plan.best.some((b) => will(b) && (b.teller?.wo !== 'hand' || b.teller.wer === sp.id));      // leere Teller sind alle gleich (und einer mit einem hauchdünnen Stück ist fast leer): Wer einen trägt, schneidet damit die Torte, auf die sonst niemand einen Teller trägt, auch wenn der Plan ihm eine Suppe gäbe
  if (h?.art === 'teller' && !h.dreckig) { if (leer || (meine && will(meine))) dazu('kuchen', 'abschneiden', 'Ein Stück Torte abschneiden', 'schneiden'); else if (meine && !meine.offen.length && meine.r.teile.some((t) => t.z === 'torte')) dazu(meine.g.tisch, 'servieren', `Torte servieren an Tisch ${nr(meine.g)}`, 'servieren'); }
  if (!h && frei('kuchen')) for (const b of plan.best) if (b.teller && b.teller.wo !== 'hand' && frei(b.teller.wo) && will(b)) dazu(b.teller.wo, 'nehmen', 'Teller für die Torte nehmen', 'teller');      // ist die Glasglocke besetzt, bleibt der Teller stehen (sonst heisst es abwechselnd «nehmen» und «abstellen»)
}
