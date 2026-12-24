// Die Regeln der Lagerhalle: kaufen, laden, bereit sein, abfahren. Die Kueche ruft sie nur in der Halle (daten.LAGER). Konzept: docs/LAGERHALLE.md.
// Zustand: z.ziel (der Ort, an den es als Nächstes geht; z.stufe und z.abend sind schon die von dort), z.lager { Gerät: wo es steht: 'fach' in seinem Fach,
// 0 bis 2 auf diesem Platz des Wagens, 'weg' wenn es jemand trägt, wirft oder liegen lässt }, z.bereit { Koch: true } (Knopf), z.ab (so viele Sekunden noch
// bis zur Abfahrt, 0: niemand fährt), z.laedt { Koch: seit wann sein Browser den nächsten Ort holt }, z.vorliebe (was zuletzt mitkam), z.dabei (was heute in der Küche steht; null: alles, was man besitzt),
// z.bezahlt (die Orte, die euch gehören: anzahlung.js), z.wirt (an diesem Ort kommt am ersten Abend der Verpächter essen: kueche.js, wirtDran).
import { HINDERNISSE, PLAN, STATIONEN, freihalten } from './grundriss.js';
import { FINALE, LEITER, regeln, stufe, naechsteStufe, ORTE } from './orte/index.js';
import { FACH, FACH_VON, LADERAUM, LAGER, TOR, WAGEN } from './orte/lager.js';
import { GERAETE } from './daten.js';
import { eigene, ersteStufe, franken, gehoert, preis, sparziel } from './anzahlung.js';
import { neuesStueck } from './form.js';
import { REIHE } from './leihgabe.js';

const A = (a, text) => ({ a, text }), PLATZ = [0, 1, 2], R3 = (x) => Math.round(x * 1000) / 1000;
export const HALLE = 'lager';
/** So viele Geräte haben auf dem Wagen Platz: überall drei, egal, wohin es geht */
export const plaetze = () => PLATZ.length;
/** Hat dieses Gerät dort, wo es als Nächstes hingeht, einen Platz? */
export const passtHin = (z, g) => regeln(z.ziel).laden.includes(g);
/** Welches Gerät auf diesem Platz des Wagens steht */
export const aufPlatz = (z, i) => Object.keys(z.lager).find((g) => z.lager[g] === i) || null;
export const geladen = (z) => PLATZ.map((i) => aufPlatz(z, i)).filter(Boolean);
/** Der erste freie Platz auf dem Wagen, oder −1 */
export const freierPlatz = (z) => PLATZ.findIndex((i) => i < plaetze(z.ziel) && !aufPlatz(z, i));
/** Steht (oder liegt) jemand auf der Rampe oder schon im Lieferwagen? */
export const eingestiegen = (s) => s.raum === 'k' && s.z < TOR + 0.6 && Math.abs(s.x) < LADERAUM.halb + 0.05;
export const istBereit = (z, s) => !!z.bereit?.[s.id] || eingestiegen(s);
/** Wer dieses Gerät gerade in den Händen hat */
export const traegtWer = (z, g) => Object.values(z.sp).find((s) => s.hand?.art === 'geraet' && s.hand.was === g) || null;
/** Der nächste Einsatz als { stufe, ort, abend, gastOrt }. stufe: der n-te Abend der Laufbahn, 0 heisst freies Spiel an einem festen Ort. Ist es der letzte Abend an diesem Ort, darf abend weiterzählen: So lange bleibt man, bis der nächste Ort bezahlt ist (anzahlung.js) */
export function einsatz({ stufe: n, ort, abend } = {}) {
  // Freies Spiel an einem Ort, der noch nicht gebaut ist: Gekocht wird im Finale, aber es kommen schon die Gäste von dort (gastOrt)
  if (Number.isFinite(n) && n >= 1) { const nr = naechsteStufe(Math.min(999, Math.floor(n)) - 1), s = stufe(nr); return { stufe: nr, ort: s.ort, abend: s.letzter && Number.isFinite(abend) ? Math.max(s.abend, Math.min(999, Math.floor(abend))) : s.abend, gastOrt: null }; }
  const kennt = typeof ort === 'string' && Object.hasOwn(ORTE, ort) && !ORTE[ort].halle, da = kennt && ORTE[ort].gebaut;
  return { stufe: 0, ort: da ? ort : FINALE, abend: Number.isFinite(abend) ? Math.max(1, Math.min(999, Math.floor(abend))) : 1, gastOrt: kennt && !da ? ort : null };
}

// ---------- Was kann man wo tun? ----------
/** null: Das ist keine Sache der Halle, es gilt das Übliche (aktionen.js) */
export function lagerAktionen(z, sp, hier) {
  const h = sp.hand; if (z.ort !== HALLE || !hier) return null;
  if (hier.art === 'theke') return [A('liste', 'Katalog und Ladeliste'), A('kundschaft', 'Unsere Kundschaft')];
  if (hier.art === 'tafel') { const Z = zahlbar(z), l = [A('tafel', 'Einsätze anschauen')]; if (Z) l.splice(frisch(z) ? 1 : 0, 0, A('anzahlen:' + Z.ort, `${ORTE[Z.ort].name} anzahlen (${franken(Z.preis)} Franken)`)); return l; }
  if (hier.art === 'fach') {
    const l = hier.faecher.map((nr) => FACH[nr].geraet).filter(Boolean).flatMap((g) => {
      const G = GERAETE[g], wo = z.lager[g]; if (h) return h.art === 'geraet' && h.was === g ? [A('zurueck:' + g, 'Zurück ins Fach')] : [];
      if (!z.besitz.includes(g)) return z.kasse >= G.preis ? [A('kaufen:' + g, `${G.name} kaufen (${G.preis} Franken)`)] : [];
      return wo === 'fach' ? [A('nehmen:' + g, `${G.name} nehmen`)] : traegtWer(z, g) ? [] : [A('heim:' + g, `${G.name} zurückholen`)];      // Es steht auf dem Wagen, oder es liegt irgendwo am Boden: Von hier aus findet man es immer wieder
    });
    if (sp.n < -0.5) return l.reverse();      // Zwei Fächer liegen übereinander: Wer hinunterschaut (Ich-Sicht), meint zuerst das untere
    const rat = l.length > 1 ? lagerHinweis(z, sp) : null, rang = (x) => (rat && x.a === rat.a && STATIONEN[rat.ziel] === hier ? 0 : x.a.startsWith('heim') ? 2 : 1); return l.sort((x, y) => rang(x) - rang(y));      // Sonst kommt zuerst, was der goldene Pfeil meint, und Zurückholen zuletzt: Wer ihm folgt und E drückt, soll nicht aus Versehen etwas anderes kaufen oder den Wagen wieder ausräumen
  }
  if (hier.art === 'ladeplatz') {
    const drauf = aufPlatz(z, hier.i); if (hier.i >= plaetze(z.ziel)) return [];
    if (h?.art === 'geraet') return !passtHin(z, h.was) ? [A('nein', 'Heute kein Platz in dieser Küche')] : [drauf ? A('tauschen', `Gegen ${GERAETE[drauf].name} tauschen`) : A('laden', `${GERAETE[h.was].name} aufladen`)];
    return !h && drauf ? [A('nehmen', `${GERAETE[drauf].name} nehmen`)] : [];
  }
  return null;
}

/** An welcher Station das Fach dieses Geräts ist */
export const regalVon = (g) => Object.keys(STATIONEN).find((id) => STATIONEN[id].faecher?.includes(FACH_VON[g].nr));
/** Reicht die Kasse für den nächsten Ort? Dann { ort, preis, … } (sparziel), sonst null. Wer gerade einen Versuch gewählt hat, will nicht weiterziehen */
export const zahlbar = (z) => { const Z = ORTE[z.ziel]?.probe ? null : sparziel(z); return Z && !Z.fehlt ? Z : null; };
/** Steht der erste Abend an einem neuen Ort bevor? Dann wird zuerst dort gekocht: Der goldene Pfeil drängt nicht gleich zum übernächsten */
const frisch = (z) => z.abend === 1 && z.ziel !== LEITER[0].id;
/** Was in der Halle als Nächstes sinnvoll ist (goldener Pfeil): abstellen, was man trägt, dann holen, was in die nächste Küche passt, dann kaufen, dann den nächsten Ort anzahlen (ort: welchen), dann einsteigen.
    Zum Kaufen rät er nur, was mehr einbringt, als es kostet (GERAETE: lohnt), solange es weniger kostet als der nächste Ort. Alles andere erst, wenn das Geld danach noch für den Ort reicht: Sonst kaufte man sich nach dem Pfeil arm */
export function lagerHinweis(z, s) {
  const h = s.hand, frei = freierPlatz(z), l = regeln(z.ziel).laden, name = (g) => GERAETE[g].name, Z = zahlbar(z);
  if (h?.art === 'geraet') return frei >= 0 && passtHin(z, h.was) ? { ziel: `platz${frei + 1}`, a: 'laden', text: `${name(h.was)} auf den Wagen stellen` } : { ziel: regalVon(h.was), a: 'zurueck:' + h.was, text: `${passtHin(z, h.was) ? 'Der Wagen ist voll' : 'Passt heute nicht'}: zurück ins Fach ${FACH_VON[h.was].nr}` };
  if (h || istBereit(z, s)) return null;      // auch wer schon eingestiegen ist: Folgte er dem Pfeil, stiege er wieder aus
  if (frei >= 0) {
    const da = l.find((g) => z.lager[g] === 'fach'); if (da) return { ziel: regalVon(da), a: 'nehmen:' + da, text: `${name(da)} mitnehmen` };
    const spart = sparziel(z)?.preis ?? 0, rang = (g) => (REIHE.indexOf(g) + 99) % 99, rat = (g) => (GERAETE[g].lohnt ? !Z || GERAETE[g].preis < Z.preis : z.kasse - GERAETE[g].preis >= spart), neu = l.filter((g) => !z.besitz.includes(g) && z.kasse >= GERAETE[g].preis && rat(g)).sort((a, b) => rang(a) - rang(b))[0]; if (neu && Z && !frisch(z) && z.kasse - GERAETE[neu].preis < Z.preis) return { ziel: 'tafel', a: 'anzahlen:' + Z.ort, ort: Z.ort, text: `${name(neu)} oder ${ORTE[Z.ort].name}? Beides reicht nicht` }; if (neu) return { ziel: regalVon(neu), a: 'kaufen:' + neu, text: `${name(neu)} kaufen` };      // Reicht es für beides einzeln, aber nicht zusammen, sagt er das: Entscheiden sollen sie selbst
  }
  if (Z && !frisch(z)) return { ziel: 'tafel', a: 'anzahlen:' + Z.ort, ort: Z.ort, text: `${ORTE[Z.ort].name} anzahlen: ${franken(Z.preis)} Franken` };
  return { ziel: 'rampe', a: 'rampe', text: 'Einsteigen, dann geht es los' };
}

// ---------- Regeln (k: die Kueche) ----------
const stelle = (k, g, wo) => { k.z.lager[g] = wo; k.neu('lager'); };
const fliegtNoch = (k, g) => k.fluege.some((f) => f.ding.was === g);      // in der Luft gehört es niemandem: Sonst stünde es im Fach, und jemand finge es noch
const vomBoden = (k, g) => { for (const id in k.z.boden) { const d = k.z.boden[id].ding; if (d.art === 'geraet' && d.was === g) { delete k.z.boden[id]; k.neu('boden/' + id); } } };
/** Wer in die Halle kommt, findet alles an seinem Platz. Auf dem Wagen steht, was zuletzt mitkam, soweit es in die neue Küche passt */
export function lagerAufraeumen(k) {
  const z = k.z; z.lager = Object.fromEntries(z.besitz.map((g) => [g, 'fach'])); Object.assign(z, { bereit: {}, laedt: {}, ab: 0, dabei: null, t: 0 }); k.abBis = 0; aufladen(k);
  k.aufBoden('k', 1.05, 0.55, { art: 'stuecke', teile: [neuesStueck(k.nr++, 'kartoffel', 0)] });      // die eine Kartoffel, die immer herumliegt
}
/** Lädt auf, was man das letzte Mal dabeihatte und was heute passt, solange Platz ist */
function aufladen(k) { const z = k.z; for (const g of z.vorliebe) { const i = freierPlatz(z); if (i >= 0 && z.lager[g] === 'fach' && passtHin(z, g)) z.lager[g] = i; } k.neu('lager'); }
/** Es geht anderswohin: Was dort keinen Platz hat, kommt zurück ins Fach, der Rest rückt zusammen */
export function neuesZiel(k) { const z = k.z, l = geladen(z).filter((g) => passtHin(z, g)); for (const g of geladen(z)) z.lager[g] = 'fach'; l.slice(0, plaetze(z.ziel)).forEach((g, i) => { z.lager[g] = i; }); aufladen(k); }
/** Geräte sind dazugekommen (gekauft oder mitgebracht). laden: Was zuletzt mitkam, steht gleich auf dem Wagen */
export function insLager(k, l, laden) { const z = k.z; for (const g of l) if (!(g in z.lager)) z.lager[g] = 'fach'; if (laden) aufladen(k); k.neu('lager'); }

/** Eben noch da, noch nicht bereit und nur kurz weg (Handy gesperrt, Funkloch): Auf den wartet der Wagen ein paar Sekunden */
const kurzWeg = (k) => Object.values(k.z.sp).some((s) => !s.da && !istBereit(k.z, s) && k.uhr - (k.fort[s.id] ?? -99) < LAGER.daten.LAGER.wartet);
/** Holt jemand den nächsten Ort noch über eine langsame Leitung? Auch auf ihn wartet der Wagen, aber nicht ewig: Sonst finge die Schicht ohne ihn an */
const laedtNoch = (k) => k.koeche.some((s) => k.uhr - (k.z.laedt[s.id] ?? -99) < LAGER.daten.LAGER.laedt);
/** Eine Handlung in der Halle. true: erledigt */
export function lagerTun(k, s, st, was, g, sag) {
  const z = k.z, h = s.hand; if (!['fach', 'ladeplatz', 'theke', 'tafel'].includes(st?.art)) return false;
  const i = st.i, drauf = st.art === 'ladeplatz' ? aufPlatz(z, i) : null;
  if (was === 'kaufen') k.bKaufen(s, { was: g });
  else if (was === 'nehmen') { const d = g || drauf; s.hand = { art: 'geraet', was: d }; stelle(k, d, 'weg'); sag('nimmt', { geraet: d }); }
  else if (was === 'zurueck') { s.hand = null; stelle(k, g, 'fach'); sag('steht', { geraet: g }); }
  else if (was === 'heim') { if (fliegtNoch(k, g)) return true; vomBoden(k, g); stelle(k, g, 'fach'); sag('steht', { geraet: g }); }
  else if (was === 'laden') { s.hand = null; stelle(k, h.was, i); sag('geladen', { geraet: h.was, i }); }
  else if (was === 'tauschen') { stelle(k, h.was, i); stelle(k, drauf, 'weg'); s.hand = { art: 'geraet', was: drauf }; sag('geladen', { geraet: h.was, i }); }
  else if (was === 'anzahlen') anzahlen(k, s, g);
  else if (was === 'nein') k.ereignis('passtNicht', { geraet: h.was }, s.id);
  return true;
}
/** Der nächste Einsatz ist ein anderer. Wer schon bereit war, war es für etwas anderes */
function umhaengen(k, e) {
  const z = k.z; if ((e.ort !== z.ziel || e.stufe !== z.stufe || e.abend !== z.abend) && Object.keys(z.bereit).length) { z.bereit = {}; k.neu('bereit'); }
  Object.assign(z, { ziel: e.ort, stufe: e.stufe, abend: e.abend, gastOrt: e.gastOrt }); neuesZiel(k); for (const p of ['ziel', 'stufe', 'abend', 'gastOrt']) k.neu(p);
}
/** Einen Ort anzahlen (anzahlung.js): Reicht die Kasse, gehört er euch, und der nächste Einsatz ist sein erster Abend. Fährt der Wagen gerade ab, ist es zu spät */
function anzahlen(k, s, ort) {
  const z = k.z, p = preis(ort); if (!p || z.ab || gehoert(z, ort) || z.kasse < p) return;
  z.kasse -= p; z.bezahlt = eigene([...z.bezahlt, ort]); z.wirt = ort; k.neu('kasse'); k.neu('bezahlt'); k.neu('wirt'); k.ereignis('angezahlt', { ort, wer: s.id }); k.notiz('angezahlt', { ort, preis: p, von: z.ziel, abend: z.abend, name: s.name }); umhaengen(k, einsatz({ stufe: ersteStufe(ort) }));
}
/** Nachrichten, die es nur in der Halle gibt. true: erledigt */
export function lagerBefehl(k, s, m) {
  const z = k.z;
  if (m.t === 'start') { z.bereit[s.id] = true; k.neu('bereit'); if (k.koeche.length === 1 && !kurzWeg(k) && !laedtNoch(k)) abfahren(k); return true; }      // «Schicht starten»: Allein geht es sofort los, sonst heisst es «ich bin bereit»
  if (m.t === 'bereit') { if (m.an) z.bereit[s.id] = true; else delete z.bereit[s.id]; k.neu('bereit'); if (m.an) k.ereignis('bereit', { wer: s.id }); return true; }
  if (m.t === 'laedt') { if (m.an) z.laedt[s.id] = k.uhr; else delete z.laedt[s.id]; k.neu('laedt'); return true; }      // sagt der Browser von selbst
  if (m.t === 'ziel') {
    const e = einsatz(m); if (z.ab) return true; umhaengen(k, e); k.ereignis('ziel', { wer: s.id, ort: e.ort, abend: e.abend }); return true;
  }
  if (m.t === 'anzahlen') { anzahlen(k, s, m.ort); return true; }
  if (m.t === 'laden') {      // die Ladeliste: aufladen oder zurücklegen, ohne zu laufen. Was jemand in den Händen hat, bleibt bei ihm
    const g = m.was; if (!Object.hasOwn(z.lager, g) || (traegtWer(z, g) && traegtWer(z, g) !== s)) return true; if (fliegtNoch(k, g)) return true;
    const i = freierPlatz(z), weg = () => { vomBoden(k, g); if (s.hand?.was === g) { s.hand = null; k.neu('sp/' + s.id); } };
    if (!m.an) { weg(); stelle(k, g, 'fach'); k.ereignis('steht', { geraet: g, wer: s.id }); } else if (!passtHin(z, g)) k.ereignis('passtNicht', { geraet: g }, s.id); else if (Number.isInteger(z.lager[g])) return true; else if (i < 0) k.ereignis('wagenVoll', {}, s.id); else { weg(); stelle(k, g, i); k.ereignis('geladen', { geraet: g, i, wer: s.id }); }
    return true;
  }
  return false;
}

/** Sind alle bereit? Dann zählt es herunter, und der Wagen fährt ab */
export function lagerSchritt(k, dt, L) {
  const z = k.z, l = k.koeche; z.t += dt; k.ausrutschen();      // die Zeit läuft auch hier: Flecken trocknen, Schaum vergeht, und die Pfütze vom Saucenspender ist so glatt wie jede andere
  const alle = l.length > 0 && l.every((s) => istBereit(z, s)) && !kurzWeg(k) && !laedtNoch(k), dauer = L.abfahrt[Math.min(l.length, L.abfahrt.length - 1)];
  if (!alle) { if (z.ab) { z.ab = 0; k.abBis = 0; k.neu('ab'); k.ereignis('wagenWartet', {}); } return; }
  if (!k.abBis) { k.abBis = k.uhr + dauer; k.ereignis('wagenFaehrt', { in: dauer }); }
  const rest = k.abBis - k.uhr; if (rest <= 0) return abfahren(k); const n = Math.ceil(rest); if (n !== z.ab) { z.ab = n; k.neu('ab'); }
}
/** Türen zu, los. Was auf dem Wagen steht, kommt mit. Was noch jemand in den Händen hält oder was im Lieferwagen am Boden liegt, auch, wenn dafür Platz ist */
function abfahren(k) {
  const z = k.z, ort = z.ziel;
  for (const g of [...k.koeche.filter((s) => s.hand?.art === 'geraet').map((s) => s.hand.was), ...Object.values(z.boden).filter((b) => b.ding.art === 'geraet' && b.z < TOR && Math.abs(b.x) < LADERAUM.halb).map((b) => b.ding.was)]) if (passtHin(z, g)) { const i = freierPlatz(z); if (i >= 0) z.lager[g] = i; }
  const dabei = geladen(z); z.vorliebe = [...dabei, ...z.vorliebe.filter((g) => !dabei.includes(g) && !passtHin(z, g))]; z.dabei = dabei;      // was hier nicht hineinpasst, ist nicht abgewählt: Beim übernächsten Ort steht es wieder auf dem Wagen
  Object.assign(z, { bereit: {}, laedt: {}, ab: 0, ziel: null }); k.abBis = 0; k.umziehen(ort); k.los();
}

// ---------- Fliegen ----------
/** Die Rückwand hat nur das Tor als Öffnung, und dahinter steht der Lieferwagen: Prallt etwas Fliegendes daran ab? r: so gross ist es */
export function hallenwand(f, r) {
  const nah = f.z < TOR + r, seite = LADERAUM.halb - r; if (f.drin === undefined && f.z < TOR) f.drin = true;      // wer im Laderaum losfliegt, ist schon drin
  if (!nah) { f.drin = false; return false; }
  if (!f.drin) { if (Math.abs(f.x) < seite && f.y < LADERAUM.decke) { f.drin = true; return false; } f.z = TOR + r; f.vz = Math.abs(f.vz) * 0.4; return true; }
  if (Math.abs(f.x) <= seite) return false; f.x = Math.sign(f.x) * seite; f.vx *= -0.4; return true;
}
/** Ein geworfenes Gerät: Landet es auf dem Ladewagen oder im Lieferwagen, ist es geladen. true: Es ist versorgt */
export function geraetFliegt(k, f) {
  const z = k.z, g = f.ding.was, wagen = f.vy < 0 && f.y < 0.8 && Math.abs(f.x - WAGEN.x[1]) < WAGEN.breite / 2 && Math.abs(f.z - WAGEN.z) < WAGEN.tiefe / 2 + 0.1; if (!wagen && !(f.drin && f.y < 0.5)) return false;
  const frei = PLATZ.filter((i) => i < plaetze(z.ziel) && !aufPlatz(z, i)).sort((a, b) => Math.abs(WAGEN.x[a] - f.x) - Math.abs(WAGEN.x[b] - f.x))[0];
  if (frei === undefined || !passtHin(z, g)) { if (!wagen) Object.assign(f, { x: 0, z: TOR + 1.1, drin: false }); return false; }      // kein Platz: Vom Wagen rutscht es daneben hinunter, aus dem Lieferwagen rollt es über die Rampe zurück
  stelle(k, g, frei); k.ereignis('geladen', { geraet: g, i: frei, wer: f.von, wurf: true, f: f.id }); return true;
}
/** Ein Gerät kommt am Boden an. Kaputt geht nichts, aber der Wecker klingelt, und der Spender spuckt */
export function geraetFaellt(k, s, d, x, z) {
  const p = freihalten(s.raum, { x, z }, 0.3); k.aufBoden(s.raum, R3(p.x), R3(p.z), { art: 'geraet', was: d.was }); k.ereignis('geraetBoden', { geraet: d.was, x: R3(p.x), z: R3(p.z) });
  if (d.was === 'spender') k.pfuetze(s.raum, p.x + (k.r() - 0.5) * 0.9, p.z + 0.35, 'sauce');
}
/** Steht das am Boden Liegende im Weg? Nur für Prüfungen: ob ein Punkt in einem Hindernis der Halle liegt */
export const imWeg = (x, z) => HINDERNISSE.k.eckig.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) || HINDERNISSE.k.rund.some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
/** Wo die Fächer der Geräte sind: fürs Bild und für die Prüfungen */
export { FACH, FACH_VON, WAGEN, LADERAUM, TOR, PLAN };
