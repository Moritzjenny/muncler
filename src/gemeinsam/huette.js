// Berghütte (Ort 5): alles, was nur dort gilt. Die Zahlen und Sprüche dazu stehen in orte/huette.js.
// - HUETTE_REGELN: Regeln für die Küche (kueche.js hängt sie an die Klasse Kueche und ruft sie an wenigen Stellen auf):
//   der Holzofen (seine Hitze ist das Feuer), die Glocke (der Gast holt den Teller selbst), die Gondel, das Ei, das Fondue und der klebrige Käse.
// - huetteAktionen: was man am Ofen, an der Scheiterbeige, am Caquelon und am Tisch tun kann (für aktionen.js).
// - huetteAufgaben: was als Nächstes sinnvoll ist (für hinweis.js, also auch für die Blechköche).
import { STATIONEN, PLAN, TISCHE, PFANNEN, EINGANG, freihalten } from './grundriss.js';
import { koerper, neuesStueck, tiefe, zuGross } from './form.js';
import { GERICHTE } from './daten.js';
import { makel } from './sicht.js';
import { haubeHaelt } from './haube.js';
import { regeln, datenVon, gaesteVon } from './orte/index.js';

const R3 = (x) => Math.round(x * 1000) / 1000, R4 = (x) => Math.round(x * 10000) / 10000, A = (a, text) => ({ a, text });
const zahl = (x, a, b) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a);
const MAX = 26;      // so viele Stücke haben in einem Gefäss Platz (wie MAX_TEILE in aktionen.js); das Körbchen mit dem Brot zählt für sich
/** Gilt hier die Glocke? (Nur in der Berghütte.) */
export const inHuette = (z) => regeln(z.ort).ausgabe === 'glocke';
/** Wie das Feuer im Holzofen steht: 0 aus, 1 schwach, 2 gut, 3 zu heiss. o: z.gef.ofen, O: OFEN, t: Spielzeit */
export const feuerStufe = (o, O, t) => (!(o.holz > 0) ? 0 : t < o.kalt || o.holz <= O.stufen[0] ? 1 : o.holz <= O.stufen[1] ? 2 : 3);
export const FEUER = ['aus', 'schwach', 'gut', 'zu heiss'];
/** So viele Scheite legt ein Druck nach: was dem Feuer guttut, mindestens eines */
const nachlegen = (o, h, O) => Math.max(1, Math.min(h.n, Math.floor(O.stufen[1] - o.holz)));
/** Wie weit der Käse im Caquelon geschmolzen ist (0 bis 1), nach Menge gewichtet */
export function geschmolzen(l, F) { let v = 0, s = 0; for (const t of l) { const a = koerper(t).volumen; v += a; s += a * Math.min(1, t.k / F.fertig); } return v ? s / v : 0; }
/** So weit neben dem Caquelon steht das Körbchen mit dem Brot (auch auf dem Tisch) */
export const KORB = 0.21;
/** Was die Küche in der Hütte zusätzlich versteht: Wunsch des Browsers → Regel */
export const HUETTE_BEFEHLE = { ei: 'huetteEi', acht: 'huetteAcht' };
const leeresCaquelon = () => ({ art: 'caquelon', leer: true, teile: [], sauce: [], gruen: [], salz: 0 });
const menge = (l, x) => l.reduce((a, t) => a + (t.z === x ? koerper(t).anteil : 0), 0), teilVon = (x) => GERICHTE.fondue.teile.find((t) => t.z === x);
/** Wer auf ein Fondue wartet, wer am längsten wartet zuerst */
const wirte = (z) => Object.values(z.gaeste).filter((g) => g.zustand === 'wartet' && GERICHTE[g.gericht].caquelon).sort((a, b) => (a.seit || 0) - (b.seit || 0));

// ---------- Regeln (Methoden der Küche) ----------
export const HUETTE_REGELN = {
  /** Vor jedem Tag: Das Feuer brennt, neben dem Ofen liegt eine Beige, das Caquelon ist leer, und die Gondel hat ihren Fahrplan */
  huetteAufraeumen() {
    const z = this.z, D = datenVon(z.ort), O = D.OFEN, G = D.GONDEL;
    z.gef.ofen = { holz: O.holz, kalt: 0, stufe: 2 }; z.gef.scheite = { n: O.beige }; z.gef.caquelon = { teile: [], brot: [], wer: null, hitze: 2, ruhe: 0, geschieden: false, rette: 0 }; z.gondel = null;
    for (const s of Object.values(z.sp)) s.klebt = 0;
    this.plan.gondel = (G.zeiten[Math.min(z.abend, G.zeiten.length - 1)] || []).map((t) => t + (this.r() * 2 - 1) * G.streuung); this.huette = { holz: O.holz, gesagt: {}, gondelAb: 0, garUhr: 0 };
  },
  huetteSitzFrei(t) { const x = this.z.tische[t]; return !x.gast && !x.dreckig && !x.topf; },
  /**
   * Ein neuer Gast. Er kommt nur, wenn auf der Terrasse ein Platz für ihn frei ist: Den merkt er sich (g.tisch), bestellt an der Ausgabe und setzt sich dann.
   * Ein Paar bestellt zusammen ein Fondue und braucht einen ganzen Tisch: Einer bestellt (und zahlt), der andere setzt sich gleich hin (g.bei).
   * gondel: Er steigt aus der Gondel. Ergebnis: wie viele gekommen sind (0, 1 oder 2)
   */
  huetteGast(gondel) {
    const z = this.z, D = datenVon(z.ort), n = this.leute, S = PLAN.SCHIENE, F = D.FONDUE, c = z.gondel;
    if (!gondel && c && z.t >= c.an - 8) return 0;      // die Gondel lädt gerade aus: So lange kommt sonst niemand
    const hier = Object.values(z.gaeste).filter((g) => g.zustand !== 'geht'); if (!gondel && hier.filter((g) => !g.gondel && !g.bei).length >= D.ABEND.tische[n]) return 0;
    const frei = TISCHE.filter((t) => this.huetteSitzFrei(t)); if (!frei.length) return 0;
    const fondue = z.karte.includes('fondue'), ganz = PLAN.BAENKE.map((_, i) => frei.filter((t) => STATIONEN[t].bank === i)).filter((l) => l.length > 1), wartet = hier.some((g) => g.zustand !== 'isst' && GERICHTE[g.gericht].caquelon && !g.bei);
    const letzte = gondel && !this.plan.gondel.length, paar = fondue && !this.letzterRuft && ganz.length > 0 && (gondel ? z.abend >= D.GONDEL.paar && c.da === 0 && c.n > 1 : !wartet && this.r() < F.chance[n]);
    // Der Skifahrer und die Skilehrerin kommen an Fondue-Tagen nur zusammen: mit der letzten Gondel (dort macht er ihr den Antrag)
    const alle = gaesteVon(z.ort), verliebt = fondue ? F.verliebt : [], da = (f) => Object.values(z.gaeste).some((x) => x.figur === f), paarDa = verliebt.map((f) => alle.find((g) => g.figur === f)).filter((g) => g && !da(g.figur));
    const andere = alle.filter((g) => !verliebt.includes(g.figur)), wer = () => { const neue = andere.filter((g) => !da(g.figur)); return this.wahl(neue.length ? neue : andere); };
    const antrag = paar && letzte && paarDa.length === 2, wirt = antrag ? paarDa[0] : (!paar && !gondel && this.wirtDran()) || wer(), karte = z.karte.filter((g) => !GERICHTE[g].caquelon), gericht = paar ? 'fondue' : karte.length ? this.wahl(karte) : 'roestiei';
    const halb = frei.filter((t) => !ganz.some((l) => l.includes(t))), sitze = paar ? this.wahl(ganz) : [this.wahl(halb.length ? halb : frei)], tisch = sitze[0],      // wer allein kommt, setzt sich lieber an einen Tisch, an dem schon jemand sitzt: So bleibt für ein Paar ein ganzer frei
    id = this.id(), geduld = D.ABEND.geduldBestellen[n]; this.zahlen.gaeste = (this.zahlen.gaeste || 0) + 1;
    const g = z.gaeste[id] = { id, name: wirt.name, figur: wirt.figur, zeichen: wirt.zeichen || 'A', gericht, schiene: true, car: false, gondel: !!gondel, sitzt: false, tablett: false, platz: null, tisch, zustand: 'kommt', raum: 's', x: EINGANG[0][0], z: EINGANG[0][1], w: -Math.PI / 2, geduld, geduldMax: geduld, weg: S.herein.map((q) => [...q]), tempo: 1.6 };
    z.tische[tisch].gast = id; this.neu('tische/' + tisch);
    if (!paar) { g.wunsch = this.wuenschtSich(g); const t = this.rezeptFuer(g); if (t) g.teile = t; }
    this.neu('gaeste/' + id); this.ereignis('gast', { g: id }); this.wirtDa(g, wirt);
    if (paar) {
      const id2 = this.id(), zweite = antrag ? paarDa[1] : (() => { let x = wer(); for (let i = 0; i < 6 && x.figur === wirt.figur; i++) x = wer(); return x; })(), [sx, sz] = this.sitzOrt(sitze[1]); g.begleitung = id2; if (antrag) g.verliebt = true;
      z.gaeste[id2] = { id: id2, name: zweite.name, figur: zweite.figur, zeichen: zweite.zeichen || 'A', gericht, schiene: true, car: false, gondel: !!gondel, bei: id, sitzt: false, tablett: false, platz: null, tisch: sitze[1], zustand: 'mit', raum: 's', x: EINGANG[0][0] + 0.7, z: EINGANG[0][1], w: -Math.PI / 2, geduld: 1, geduldMax: 1, warten: 0, weg: [], tempo: 1.5, lauf: [[...EINGANG[1]], ...S.direkt(sx, sz)] };
      z.tische[sitze[1]].gast = id2; this.neu('tische/' + sitze[1]); this.neu('gaeste/' + id2); this.ereignis('gast', { g: id2 });
    }
    const pass = PLAN.PASS.find((p) => !z.gef[p].gast), schlange = hier.some((x) => x.zustand === 'ansteht' || (x.zustand === 'kommt' && !x.platz)); if (pass && !schlange) this.anPlatz(g, pass);
    return paar ? 2 : 1;
  },
  /** Er geht (wieder) an seinen Platz auf der Terrasse */
  huetteZumSitz(g) { const [x, zz] = this.sitzOrt(g.tisch); g.lauf = PLAN.SCHIENE.zumSitz(x, zz).map((q) => [...q]); this.neu('gaeste/' + g.id); },
  /** Wer wartet, geht selbst: an seinen Platz, und wenn es läutet, an die Ausgabe. (Die Küche bewegt sonst nur, wer kommt und geht.) */
  huetteLaeuft(g, dt) {
    const z = this.z, p = g.lauf[0];
    if (p) {
      if (g.gerufen && g.lauf.length === 1) { const a = z.gef[g.gerufen]; if (a.gast && a.gast !== g.id) { g.g = 0; return; } if (!a.gast) { a.gast = g.id; g.platz = g.gerufen; this.neu('gef/' + g.gerufen); } }      // vor der Ausgabe steht noch jemand: So lange wartet er im Gang
      const dx = p[0] - g.x, dz = p[1] - g.z, d = Math.hypot(dx, dz), s = (g.tempo || 1.5) * dt; g.g = 1;
      if (d <= s) { g.x = p[0]; g.z = p[1]; g.lauf.shift(); } else { g.x = R3(g.x + (dx / d) * s); g.z = R3(g.z + (dz / d) * s); const w = Math.atan2(dx, dz), u = ((w - g.w + 9.42478) % 6.28319) - 3.14159; g.w = R3(g.w + u * Math.min(1, dt * 6)); }
      return;
    }
    g.lauf = null; g.g = 0; if (g.gerufen) { g.w = R3(PLAN.SCHIENE.blick); this.neu('gaeste/' + g.id); return; }
    const [x, zz] = this.sitzOrt(g.tisch); Object.assign(g, { x, z: zz, w: 0, sitzt: true }); this.neu('gaeste/' + g.id); this.ereignis('sitzt', { g: g.id });
  },
  /** Er steht an der Ausgabe, weil es geläutet hat: Er nimmt seinen Teller und schaut ihn an. Wer geläutet hat, steht ihm Red und Antwort */
  huetteAnAusgabe(g) {
    const z = this.z, H = datenVon(z.ort).HUETTE, id = g.gerufen, p = z.gef[id], t = p.teller; if (p.wer) return;      // dort richtet gerade noch jemand an
    if (!t || t.ruft !== g.id) { g.gerufen = null; this.platzFrei(g); g.platz = null; g.geduld = Math.max(1, g.geduld - H.keinTeller); this.sagt(g, this.wahl(H.sagt.keinTeller), 3.5); this.huetteZumSitz(g); return; }
    const s = (z.sp[t.laeutet]?.da ? z.sp[t.laeutet] : null) || this.koeche[0]; if (!s) return;
    p.teller = null; this.neu('gef/' + id); delete t.ruft; delete t.laeutet; g.gerufen = null; this.ereignis('geholt', { g: g.id, z: id });
    const alt = s.hand; s.hand = t; this.servieren(g, s); s.hand = alt; this.neu('sp/' + s.id);
  },
  /** Für wen ist dieser angerichtete Teller? Für den, dem er zugedacht ist; sonst für den, der am längsten wartet und dessen Wunsch er erfüllt */
  huetteWem(t) {
    const l = Object.values(this.z.gaeste).filter((g) => g.zustand === 'wartet' && !g.gerufen && !GERICHTE[g.gericht].caquelon).sort((a, b) => (a.seit || 0) - (b.seit || 0));
    return l.find((g) => g.id === t.fuer) || l.find((g) => !g.wunsch || makel(t, g).wunsch?.ok) || l[0] || null;
  },
  /** Die Glocke an der Ausgabe: Für jeden angerichteten Teller steht ein Gast auf und holt ihn. Wer umsonst läutet, macht die ganze Terrasse ungeduldig */
  huetteLaeuten(s) {
    const z = this.z, D = datenVon(z.ort), G = D.GLOCKE, H = D.HUETTE, S = PLAN.SCHIENE, wen = []; if (this.uhr - (s.gelaeutet ?? -9) < G.pause) return; s.gelaeutet = this.uhr;
    for (const id of PLAN.PASS) {
      const t = z.gef[id].teller; if (!t?.fertig || t.ruft !== undefined) continue; const g = this.huetteWem(t); if (!g) continue;
      t.ruft = g.id; t.laeutet = s.id; this.neu('gef/' + id); if (g.platz) { this.platzFrei(g); g.platz = null; }
      const [px, pz] = S.platz[id], vorn = g.x < S.gang + 0.3; Object.assign(g, { gerufen: id, sitzt: false, geduld: Math.max(g.geduld, H.gerufen), lauf: [...(vorn ? [] : S.vomSitz(g.x, g.z)), [S.gang, pz], [px, pz]].map((q) => [...q]) }); this.neu('gaeste/' + g.id); wen.push(g);
    }
    this.zaehle(s.id, 'glocke'); this.ereignis('glocke', { wer: s.id, gut: wen.length > 0, wen: wen.map((g) => g.id) });
    if (wen.length) { this.leerGelaeutet = 0; this.sagt(wen[0], this.wahl(G.sagt), 3); return; }
    if (PLAN.PASS.some((id) => z.gef[id].teller?.ruft !== undefined)) return;      // der Gerufene ist schon unterwegs: Das ist kein leeres Läuten
    if (PLAN.PASS.some((id) => { const t = z.gef[id].teller; return t && !t.fertig && t.teile.length; })) this.ereignis('meldung', { text: 'Die Glocke ruft nur, wenn ein Teller fertig angerichtet auf der Ausgabe steht.', art: 'info' }, s.id);
    if (++this.leerGelaeutet < G.zuviel) return; this.leerGelaeutet = 0;
    const l = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet'); for (const g of l) g.geduld = Math.max(1, g.geduld - G.aerger);
    if (l.length) { this.sagt(this.wahl(l), this.wahl(G.nervt), 3.5); this.melden('Die Glocke läutet umsonst: Auf der Terrasse werden alle ungeduldig.', 'warnung'); }
  },
  /** Nach dem Urteil hat er gezahlt (anKasse): Wer an der Ausgabe steht, trägt den Teller an seinen Platz. Wer am Tisch bedient wurde, bleibt sitzen */
  huetteZumPlatz(g) {
    const z = this.z, D = datenVon(z.ort), S = PLAN.SCHIENE, c = z.gondel;
    if (g.gondel && c) { const k = g.begleitung ? 2 : 1; c.satt += k; this.zahlen.car += k; this.neu('gondel'); }
    if (g.verliebt) g.antrag = R3(z.t + 3.5);
    if (g.sitzt) return;
    if (z.tische[g.tisch]?.gast !== g.id) { this.plan.draussen.push({ t: R3(z.t + D.ABEND.essen), g: g.id, name: g.name }); this.sagt(g, this.wahl(D.HUETTE.sagt.voll), 3); Object.assign(g, { zustand: 'geht', mit: true, tempo: 1.6, weg: S.mitnehmen.map((q) => [...q]) }); this.neu('gaeste/' + g.id); return; }      // sein Platz ist weg: Er isst im Stehen und bringt den Teller später
    Object.assign(g, { zustand: 'zumPlatz', tempo: 1.4, warten: 0.9, weg: S.zumSitz(...this.sitzOrt(g.tisch)).map((q) => [...q]) }); this.neu('gaeste/' + g.id);
  },
  /** Fertig gegessen: Den Teller bringt er selbst zurück an die Ausgabe. Das leere Caquelon bleibt auf dem Tisch stehen, bis es jemand holt */
  huetteFertig(g) {
    const z = this.z, D = datenVon(z.ort), S = PLAN.SCHIENE, t = z.tische[g.tisch]; if (g.bei) return this.gehen(g);
    this.sagt(g, this.wahl(D.ABSCHIED[g.note >= 7 ? 'gut' : g.note >= 4 ? 'mittel' : 'schlecht']));
    if (g.teller?.art === 'caquelon') { if (t) { t.topf = true; this.neu('tische/' + g.tisch); } g.teller = null; return this.gehen(g); }
    if (!g.teller) return this.gehen(g);
    if (t?.gast === g.id) { t.gast = null; this.neu('tische/' + g.tisch); }
    g.teller = { art: 'teller', teile: [], sauce: g.teller.sauce || [], salz: 0, gruen: [], leer: true, dreckig: true };
    Object.assign(g, { zustand: 'zurueckgeben', sitzt: false, tempo: 1.5, weg: [...S.vomSitz(g.x, g.z), [S.gang, S.zurueck[1]], S.zurueck].map((q) => [...q]) }); this.neu('gaeste/' + g.id);
  },
  /** Ein Gast ist dort angekommen, wo er hinwollte. true: Das war etwas, das nur die Hütte kennt (der Teller ist zurück an der Ausgabe und kommt in die Spüle) */
  huetteWeiter(g) {
    const z = this.z; if (g.zustand !== 'zurueckgeben') return false;
    g.teller = null; z.gef.spuele.schmutzig++; this.neu('gef/spuele'); this.ereignis('tellerZurueck', { g: g.id }); this.gehen(g); return true;
  },
  /** Das Ei am Pfannenrand aufschlagen. kraft (0 bis 1) misst das Minispiel: zu zaghaft, und die Schale hält; zu fest, und das Gelbe platzt und es liegt Schale im Ei */
  huetteEi(s, m) {
    const z = this.z, E = datenVon(z.ort).EI, id = s.mini, g = z.gef[id]; if (!g || STATIONEN[id].art !== 'pfanne' || g.feuer > 0) return;
    const ei = g.teile.find((t) => t.z === 'ei' && (m.i === undefined || t.i === m.i)); if (!ei) return; const kraft = zahl(m.kraft, 0, 1);
    if (kraft < E.zart) return this.ereignis('eiNein', { z: id }, s.id);
    const kaputt = kraft > E.fest, st = neuesStueck(this.nr++, 'spiegelei', kaputt ? 1 : 0); st.d = R4(Math.max(ei.d, kaputt ? E.schale : 0)); st.p = [R4(ei.p[0] * 0.6), R4(tiefe(st)), R4(ei.p[2] * 0.6)];
    g.teile = g.teile.map((t) => (t === ei ? st : t)); g.setzen = null; this.neu('gef/' + id); this.zaehle(s.id, kaputt ? 'eiKaputt' : 'ei'); this.ereignis('ei', { z: id, wer: s.id, i: st.i, kaputt });
  },
  /** Im Caquelon wurde eine Acht gerührt: Das Fondue bleibt glatt. schwapp: Es wurde zu wild gerührt, und ein Klecks Käse landet am Boden */
  huetteAcht(s, m) {
    const z = this.z, F = datenVon(z.ort).FONDUE, g = z.gef.caquelon, st = STATIONEN.caquelon; if (s.mini !== 'caquelon' || !g.teile.length) return;
    if (m.schwapp) { if (this.uhr - (s.geschwappt ?? -9) < 3) return; s.geschwappt = this.uhr; this.pfuetze('k', st.x + (this.r() - 0.5) * 0.7, st.z + 0.95, 'kaese'); this.ereignis('schwappt', { wer: s.id, z: 'caquelon' }); return; }
    if (this.uhr - (s.acht ?? -9) < F.pause) return; s.acht = this.uhr;
    g.ruhe = 0; if (g.hitze) for (const t of g.teile) t.k = Math.min(F.voll, R4(t.k + F.ruehrt)); this.zaehle(s.id, 'acht');
    if (g.geschieden && ++g.rette >= F.retten) { g.geschieden = false; g.rette = 0; this.melden('Das Fondue bindet wieder. Glück gehabt.', 'gut'); }
    this.neu('gef/caquelon'); this.ereignis('acht', { wer: s.id, geschieden: g.geschieden });
  },
  /** Was man am Ofen, an der Beige, am Caquelon und am Tisch tut. true: erledigt (sonst macht die Küche weiter wie überall) */
  huetteTun(s, id, was, nur) {
    const z = this.z, O = datenVon(z.ort).OFEN, st = STATIONEN[id], h = s.hand; if (!st) return false;
    const fertig = (e, d) => { this.neu('sp/' + s.id); if (z.gef[id]) this.neu('gef/' + id); if (e) this.ereignis(e, { z: id, wer: s.id, ...d }); return true; };
    switch (st.art) {
      case 'ofen': {
        if (was !== 'nachlegen') return false; const o = z.gef.ofen, vor = feuerStufe(o, O, z.t); if (!(o.holz > 0)) o.kalt = R3(z.t + O.kalt);      // war es aus, muss das Feuer erst wieder ziehen
        const b = z.gef.scheite, von = h || b, n = nachlegen(o, von, O); o.holz = R3(o.holz + n); von.n -= n; if (!h) this.neu('gef/scheite'); else if (h.n < 1) s.hand = null; o.stufe = feuerStufe(o, O, z.t); this.huette.holz = o.holz; this.zaehle(s.id, 'holz', n);
        if (o.stufe === 3 && vor < 3) this.melden('Zu viel Holz: Der Ofen glüht. Jetzt brennt alles schneller an!', 'warnung'); return fertig('nachgelegt', { stufe: o.stufe });
      }
      case 'scheite': { const b = z.gef.scheite; if (was === 'nehmen') { b.n--; s.hand = { art: 'scheit', n: 1 }; return fertig('nimmt'); } if (was === 'ablegen') { b.n += h.n; s.hand = null; return fertig('legt'); } return false; }
      case 'holz': if (was === 'nehmen') { s.hand = { art: 'scheit', n: O.arm }; return fertig('nimmt'); } if (was === 'zurueck') { s.hand = null; return fertig('legt'); } return false;
      case 'caquelon': {
        const g = z.gef.caquelon, leer = () => Object.assign(g, { teile: [], brot: [], ruhe: 0, geschieden: false, rette: 0 });
        if (was === 'ablegen') { const brot = h.teile.filter((t) => t.z === 'brot'), rest = h.teile.filter((t) => t.z !== 'brot'); s.hand = null; if (rest.length) { this.verteilen(rest, g.teile.length, 0.07); g.teile.push(...rest); g.von = s.id; } if (brot.length) { this.verteilen(brot, g.brot.length, 0.06); g.brot.push(...brot); } return fertig(rest.length ? 'platsch' : 'legt'); }
        if (was === 'nehmen' && nur) { const l = nur === 'brot' ? g.brot : g.teile.filter((t) => t.z === nur); if (!l.length) return true; if (nur === 'brot') g.brot = []; else g.teile = g.teile.filter((t) => t.z !== nur); if (!g.teile.length) Object.assign(g, { ruhe: 0, geschieden: false, rette: 0 }); s.hand = { art: 'stuecke', teile: l }; return fertig('nimmt'); }
        if (was === 'nehmen') { s.hand = { art: 'caquelon', teile: [...g.teile, ...g.brot.map((t) => ({ ...t, p: [R4(t.p[0] + KORB), t.p[1], t.p[2]] }))], sauce: [], gruen: [], salz: 0, geschieden: g.geschieden, von: s.id }; leer(); return fertig('klirr'); }      // das Brot kommt im Körbchen daneben mit
        if (was === 'zurueck') { s.hand = null; return fertig('klirr'); }
        if (was === 'abstellen') { leer(); g.teile = h.teile.filter((t) => t.z !== 'brot'); g.brot = h.teile.filter((t) => t.z === 'brot').map((t) => ({ ...t, p: [R4(t.p[0] - KORB), t.p[1], t.p[2]] })); g.geschieden = !!h.geschieden; s.hand = null; return fertig('klirr'); }
        return false;
      }
      case 'muell': if (h?.art !== 'caquelon' || was !== 'weg') return false; s.hand = leeresCaquelon(); return fertig('muell');
      case 'tisch': {
        const t = z.tische[id];
        if (was === 'abraeumen' && t.topf) { t.topf = false; this.neu('tische/' + id); s.hand = leeresCaquelon(); return fertig('klirr'); }
        if (was === 'servieren' && h?.art === 'caquelon') h.seite = st.x < PLAN.BAENKE[st.bank][0] ? 1 : -1;      // das Caquelon kommt in die Mitte des Tischs. Serviert wird es wie jeder Teller
        return false;
      }
    }
    return false;
  },
  /** Das Caquelon fällt zu Boden: Der Käse gibt eine klebrige Pfütze, das Brot liegt daneben, der Topf bleibt heil. true: erledigt */
  huetteFaellt(s, ding, x, z) {
    if (ding.art !== 'caquelon') return false; const p = freihalten(s.raum, { x, z }, 0.16);
    if (!ding.leer) { const brot = ding.teile.filter((t) => t.z === 'brot'); if (ding.teile.length > brot.length) this.pfuetze(s.raum, p.x, p.z, 'kaese'); if (brot.length) this.aufBoden(s.raum, p.x + 0.26, p.z + 0.12, { art: 'stuecke', teile: brot.map((t) => ({ ...t, p: [R4(t.p[0] - KORB), t.p[1], t.p[2]] })) }); this.ereignis('platsch', { boden: true, raum: s.raum }); this.zaehle(s.id, 'verschuettet'); }
    this.aufBoden(s.raum, p.x, p.z, leeresCaquelon()); return true;
  },
  /** Jeden Augenblick des Tages: das Feuer, das Fondue, die Gondel, die Gäste auf dem Weg zum Platz und zur Ausgabe, und wer im Käse klebt */
  huetteSchritt(dt) {
    const z = this.z, D = datenVon(z.ort), n = this.leute, H = D.HUETTE, O = D.OFEN, F = D.FONDUE, G = D.GONDEL, U = this.huette, o = z.gef.ofen, c = z.gef.caquelon;
    // Der Holzofen: Das Feuer brennt herunter. Seine Stufe ist die Hitze jeder Pfanne und des Caquelons (einen Drehknopf gibt es nicht)
    const vor = o.holz; o.holz = Math.max(0, o.holz - dt / O.brennt[n]);
    if (vor > 0 && !o.holz) { this.melden('Das Feuer ist aus! Ein Scheit nachlegen, sonst bleibt alles roh.', 'schlecht'); this.ereignis('feuerAus', {}); } else if (vor > O.warnung && o.holz <= O.warnung) { this.melden('Das Feuer wird schwach: ein Scheit nachlegen!', 'warnung'); this.ereignis('feuerSchwach', {}); }
    const stufe = feuerStufe(o, O, z.t); if (stufe !== o.stufe || Math.abs(o.holz - U.holz) >= 0.1) { o.stufe = stufe; U.holz = o.holz = R3(o.holz); this.neu('gef/ofen'); }
    for (const id of [...PFANNEN, 'caquelon']) { const g = z.gef[id]; const soll = g.warm === 2 ? 0 : stufe; if (g.hitze !== soll && !(g.feuer > 0)) { g.hitze = soll; this.neu('gef/' + id); } }      // was warm gehalten wird, steht neben dem Feuer
    // Das Fondue: Der Käse schmilzt (Würfel schnell, ein ganzer Keil kaum). Ist es halb geschmolzen und rührt niemand in Achten, scheidet es
    if (c.teile.length) {
      for (const t of c.teile) { const d = Math.max(0.012, koerper(t).dicke); t.k = Math.min(F.voll, t.k + dt * F.tempo * F.hitze[stufe] * Math.min(F.fein, (F.mass / d) ** 2)); }
      if (stufe && !c.geschieden && geschmolzen(c.teile, F) >= F.ab) {
        const grenze = F.scheiden[n], alt = c.ruhe; c.ruhe += dt * (stufe === 3 ? F.heiss : 1);
        if (alt <= grenze * F.warnung && c.ruhe > grenze * F.warnung) { this.ereignis('fondueRuft', {}); if (!c.wer) this.melden('Das Fondue will gerührt werden: in Achten, sonst scheidet es!', 'warnung'); }
        if (c.ruhe > grenze) { c.geschieden = true; c.rette = 0; this.neu('gef/caquelon'); this.ereignis('geschieden', {}); this.melden('Das Fondue hat sich geschieden! Kräftig in Achten rühren, bis es wieder bindet.', 'schlecht'); }
      }
      if ((U.garUhr += dt) >= 0.4) { U.garUhr = 0; this.senden(null, { t: 'gar', z: 'caquelon', f: 0, r: R3(c.ruhe), l: c.teile.map((t) => [t.i, Math.round(t.k * 100), ...t.b.map((x) => Math.round(x * 100))]) }); }
    }
    // Die Gondel: Man sieht sie steigen, dann steigt einer nach dem andern aus. Sind alle bedient oder gegangen, fährt sie talwärts
    const k = z.gondel, P = this.plan;
    if (!k && P.gondel.length && z.t >= P.gondel[0]) { P.gondel.shift(); if (z.t < D.ABEND.dauer - 20) { z.gondel = { an: R3(z.t + G.vor), n: G.leute[n], da: 0, satt: 0 }; this.neu('gondel'); this.ereignis('gondel', { in: G.vor, n: z.gondel.n }); } }
    else if (k && z.t >= k.an) {
      if (k.da < k.n) { if (z.t > D.ABEND.dauer + 30) k.n = k.da; else if (z.t >= U.gondelAb) { const da = this.huetteGast(true); k.da += da; U.gondelAb = z.t + (da ? G.abstand * da : 1.5); if (da) { this.neu('gondel'); if (k.da >= k.n) this.ereignis('gondelDa', { n: k.n }); } } }
      else if (!Object.values(z.gaeste).some((g) => g.gondel && ['kommt', 'ansteht', 'wartet', 'mit', 'schaut'].includes(g.zustand))) {
        if (k.n && k.satt >= k.n) { z.geld += G.dank; this.neu('geld'); this.melden(`Die ganze Gondel ist satt. Die Bergbahn legt ${G.dank} Franken drauf.`, 'gut'); this.stern(1, 'Die ganze Gondel ist satt'); } else if (k.n) this.melden(`Die Gondel fährt talwärts: ${k.satt} von ${k.n} satt.`, k.satt ? 'info' : 'schlecht');
        this.ereignis('gondelWeg', { satt: k.satt, n: k.n }); z.gondel = null; this.neu('gondel'); if (z.phase !== 'abend') return;
      }
    }
    // Die Gäste: Wer bestellt hat, setzt sich; wem geläutet wurde, der holt seinen Teller. Die Begleitung beim Fondue isst mit
    for (const g of Object.values(z.gaeste)) {
      if (g.antrag && z.t >= g.antrag) { delete g.antrag; const sie = z.gaeste[g.begleitung]; if (sie && g.note >= 6) { this.sagt(g, this.wahl(F.sagt.antrag), 4); sie.ja = R3(z.t + 3.4); this.ereignis('antrag', { g: g.id, mit: sie.id }); } else if (sie) this.sagt(g, this.wahl(F.sagt.spaeter), 4); }
      if (g.ja && z.t >= g.ja) { delete g.ja; this.sagt(g, this.wahl(F.sagt.ja), 4.5); z.geld += F.glueck; this.neu('geld'); this.ereignis('ja', { g: g.id, n: F.glueck }); this.melden(`${g.name} hat Ja gesagt! Vor lauter Glück gibt es ${F.glueck} Franken Trinkgeld.`, 'gut'); }
      if (g.traeger || g.fliegt || g.liegt > 0 || haubeHaelt(this, g, dt)) continue;      // haubeHaelt: Er schaut, was unter der Silberhaube ist
      if (g.zustand === 'wartet') {
        if (g.bestelltUm === undefined) { g.bestelltUm = z.t; if (g.gondel) { g.geduld *= G.geduld; g.geduldMax *= G.geduld; } }
        if (g.platz && !g.gerufen && !g.lauf) { if (z.t - g.bestelltUm >= H.bestellt) { this.platzFrei(g); g.platz = null; this.huetteZumSitz(g); if (this.r() < 0.4) this.sagt(g, this.wahl(H.sagt.platz), 2.5); } }
        else if (g.lauf) this.huetteLaeuft(g, dt); else if (g.gerufen) { this.huetteAnAusgabe(g); if (z.phase !== 'abend') return; }
      } else if (g.zustand === 'mit') {
        const wirt = z.gaeste[g.bei];
        if (!wirt || wirt.zustand === 'geht') { this.sagt(g, this.wahl(F.sagt.allein), 3); this.gehen(g); } else if (wirt.zustand === 'isst') { Object.assign(g, { zustand: 'isst', lauf: null, warten: R3((wirt.warten || 0) + 0.4) }); if (!g.sitzt) { const [x, zz] = this.sitzOrt(g.tisch); Object.assign(g, { x, z: zz, w: 0, sitzt: true }); } this.neu('gaeste/' + g.id); this.sagt(g, this.wahl(F.sagt.da), 3); } else if (g.lauf) this.huetteLaeuft(g, dt);
      }
    }
    // Ordnung: Ein Platz gehört nur dem, der noch da ist. Und ein Teller wartet nur auf den, der wirklich unterwegs ist
    for (const id of TISCHE) { const t = z.tische[id], g = t.gast && z.gaeste[t.gast]; if (t.gast && (!g || g.zustand === 'geht' || g.zustand === 'zurueckgeben')) { t.gast = null; this.neu('tische/' + id); } }
    for (const id of PLAN.PASS) { const t = z.gef[id].teller; if (t?.ruft === undefined) continue; const g = z.gaeste[t.ruft]; if (!g || g.zustand !== 'wartet' || g.gerufen !== id) { delete t.ruft; delete t.laeutet; this.neu('gef/' + id); } }
    // Der Käse: Wer mit dem vollen Caquelon rennt, kleckert. Und wer in Käse tritt, fällt nicht hin, sondern klebt: Eine Weile geht es nur zäh voran (das bremst der Browser dessen, der klebt)
    for (const s of this.koeche) {
      if (s.liegt || s.traeger || s.fliegt || s.mini) continue; const h = s.hand;
      if (h?.art === 'caquelon' && !h.leer && s.g === 2) { if ((s.schwappt = (s.schwappt || 0) + dt) > F.tropft) { s.schwappt = 0; this.pfuetze(s.raum, s.x - Math.sin(s.w) * 0.4, s.z - Math.cos(s.w) * 0.4, 'kaese'); this.ereignis('schwappt', { wer: s.id }); if (!U.gesagt.schwappt) { U.gesagt.schwappt = true; this.melden('Mit dem vollen Caquelon nicht rennen: Der Käse schwappt über!', 'warnung'); } } }
      if (s.g && h?.art !== 'mopp' && !(s.klebt > z.t)) for (const p of Object.values(z.pfuetzen)) if (p.art === 'kaese' && p.raum === s.raum && Math.hypot(p.x - s.x, p.z - s.z) < p.r * 0.8) { s.klebt = R3(z.t + F.klebt); this.neu('sp/' + s.id); this.zaehle(s.id, 'klebt'); this.ereignis('klebt', { wer: s.id }); break; }
    }
  },
};

// ---------- Was man dort tun kann ----------
/** Die Aktionen an den Stationen der Hütte. hier: die Station, g: ihr Gefäss, besetzt: Dort ist gerade ein Kollege zugange. null: Das regelt aktionen.js wie überall */
export function huetteAktionen(z, sp, id, hier, g, besetzt) {
  if (!inHuette(z)) return null;
  const h = sp.hand, D = datenVon(z.ort), O = D.OFEN, scheit = h?.art === 'scheit', topf = h?.art === 'caquelon';
  switch (hier.art) {
    case 'ofen': { const o = z.gef.ofen, b = z.gef.scheite, wie = FEUER[feuerStufe(o, O, z.t)]; if (!scheit && (h || b.n < 1 || o.holz + 1 > O.stufen[1])) return []; const n = nachlegen(o, h || b, O); return o.holz + 1 > O.voll ? [] : [A('nachlegen', `${n > 1 ? `${n} Scheite` : 'Scheit'} nachlegen (das Feuer ist ${wie})`)]; }      // Die Beige steht daneben: Mit leeren Händen nimmt man gleich eines von dort
    case 'scheite': { const b = z.gef.scheite; if (scheit) return b.n + h.n <= O.beigeVoll ? [A('ablegen', h.n > 1 ? 'Scheite auf die Beige legen' : 'Scheit zurück auf die Beige')] : []; return !h && b.n > 0 ? [A('nehmen', 'Ein Scheit nehmen')] : []; }
    case 'holz': return !h ? [A('nehmen', 'Einen Arm voll Scheite nehmen')] : scheit ? [A('zurueck', 'Zurücklegen')] : [];
    case 'caquelon': {
      if (besetzt) return []; const kaese = g.teile.length > 0, F = D.FONDUE;
      if (topf) return h.leer ? [A('zurueck', 'Caquelon zurück auf den Ofen')] : !kaese && !g.brot.length ? [A('abstellen', 'Zurück auf den Ofen stellen')] : [];
      if (h?.art === 'stuecke') return [g.teile, g.brot].every((l, i) => l.length + h.teile.filter((t) => (t.z === 'brot') === !!i).length <= MAX) ? [A('ablegen', h.teile.every((t) => t.z === 'brot') ? 'Brot ins Körbchen' : 'Ins Caquelon')] : [];
      if (h) return [];
      const glatt = kaese && !g.geschieden && geschmolzen(g.teile, F) >= 1, ruehren = kaese ? [A('mini', g.geschieden ? 'Rühren: Es ist geschieden!' : 'In Achten rühren')] : [], nehmen = kaese ? [A('nehmen', glatt ? 'Caquelon hinaustragen' : 'Caquelon nehmen (noch nicht glatt)')] : [];
      return [...(glatt ? [...nehmen, ...ruehren] : [...ruehren, ...nehmen]), ...(g.brot.length ? [A('nehmen:brot', 'Nur das Brot nehmen')] : []), ...(kaese ? [...new Set(g.teile.map((t) => t.z))].map((x) => A('nehmen:' + x, `${D.ZUTATEN[x].name} wieder herausnehmen`)) : [])];
    }
    case 'muell': return topf ? (h.leer ? [] : [A('weg', 'Caquelon ausleeren')]) : scheit ? [] : null;
    case 'tisch': {
      const t = z.tische[id], gast = t.gast && z.gaeste[t.gast], da = gast?.zustand === 'wartet' && gast.sitzt && !gast.gerufen, fondue = gast && GERICHTE[gast.gericht].caquelon;
      if (topf) return !h.leer && da && fondue ? [A('servieren', `Fondue für ${gast.name} hinstellen`)] : [];
      if (h?.art === 'teller' && !h.dreckig) return da && !fondue ? [A('servieren', 'Servieren')] : [];
      if (t.topf) return !h ? [A('abraeumen', 'Leeres Caquelon abräumen')] : [];
      return scheit ? [] : null;
    }
  }
  return scheit || topf ? [] : null;      // mit Holz oder dem Caquelon in der Hand geht sonst nirgends etwas
}

// ---------- Was als Nächstes sinnvoll ist ----------
/**
 * Die Aufgaben, die es nur in der Hütte gibt. hinweis.js ruft das zweimal: zuerst für alles, was drängt (das Feuer, das Fondue, was man mit Holz oder
 * dem Caquelon in der Hand tut), und am Schluss (spaet) für das, was Zeit hat (Holz von draussen holen, das leere Caquelon abräumen).
 * dazu(ziel, a, text, was): eine Aufgabe anfügen. frei(id): Dort ist kein Kollege zugange. platz(id, n): Lässt sich auf diesem Brett noch schneiden, auch wenn n Stücke
 * dazukommen? raeumen(): Reste von den vollen Brettern nehmen
 */
export function huetteAufgaben(z, sp, dazu, frei, spaet, platz = () => true, raeumen = () => {}) {
  if (!inHuette(z)) return;
  const D = datenVon(z.ort), O = D.OFEN, F = D.FONDUE, h = sp.hand, o = z.gef.ofen, beige = z.gef.scheite, c = z.gef.caquelon, koeche = Object.values(z.sp).filter((s) => s.da), n = Math.max(1, koeche.length);
  const brand = PLAN.HEISS.some((id) => z.gef[id].feuer > 0), holzKommt = koeche.some((s) => s.id !== sp.id && s.hand?.art === 'scheit'), gaeste = wirte(z);
  if (spaet) {
    if (h) return;
    if (c.teile.length && frei('caquelon') && o.stufe && c.ruhe > 4 && geschmolzen(c.teile, F) < 1) dazu('caquelon', 'mini', 'Fondue in Achten rühren, bis es glatt ist', 'kochen');
    for (const id of PLAN.TISCHE) if (z.tische[id].topf) dazu(id, 'abraeumen', 'Das leere Caquelon vom Tisch holen', 'abwasch');
    if (beige.n < 2 && !holzKommt) dazu('holz', 'nehmen', 'Die Beige ist fast leer: draussen im Schnee Holz holen', 'holen');
    return;
  }
  if (h?.art === 'scheit') {      // nachlegen, solange es dem Feuer guttut; der Rest kommt auf die Beige
    if (o.holz + 1 <= O.stufen[1]) dazu('ofen', 'nachlegen', o.holz > 0 ? 'Scheit nachlegen' : 'Scheit nachlegen: Das Feuer ist aus!', 'kochen'); else if (beige.n + h.n <= O.beigeVoll) dazu('scheite', 'ablegen', 'Scheite auf die Beige neben dem Ofen', 'ablegen'); else dazu('holz', 'zurueck', 'Zu viel Holz: zurück nach draussen', 'weg');
    return;
  }
  if (h?.art === 'caquelon') {
    const wirt = gaeste.find((g) => g.sitzt) || gaeste[0];
    if (h.leer) dazu('caquelon', 'zurueck', 'Leeres Caquelon zurück auf den Ofen', 'weg'); else if (wirt) dazu(wirt.tisch, 'servieren', `Fondue für ${wirt.name} an den Tisch tragen (nicht rennen!)`, 'servieren'); else dazu('muell', 'weg', 'Das Fondue will niemand mehr: ausleeren', 'weg');
    return;
  }
  if (!h && !brand && o.holz < O.nachlegen && !holzKommt) { if (beige.n > 0) dazu('ofen', 'nachlegen', o.holz > 0 ? 'Das Feuer wird schwach: ein Scheit nachlegen' : 'Das Feuer ist aus: ein Scheit nachlegen!', 'kochen'); else dazu('holz', 'nehmen', 'Kein Scheit mehr am Ofen: draussen im Schnee Holz holen', 'holen'); }
  if (!gaeste.length && !c.teile.length && !c.brot.length) return;      // heute will (noch) niemand Fondue
  if (h?.art === 'stuecke' && h.teile.every((t) => t.z === 'kaese' || t.z === 'brot')) {      // würfeln, dann hinein: der Käse ins Caquelon, das Brot ins Körbchen
    const grob = ['kaese', 'brot'].some((x) => { const l = h.teile.filter((t) => t.z === x); return l.length && zuGross(l, teilVon(x)); }), bretter = PLAN.BRETTER.filter((id) => frei(id) && platz(id, h.teile.length)), brett = bretter.find((id) => !z.gef[id].teile.length) || bretter[0], wort = D.ZUTATEN[h.teile[0].z].name;
    if (grob) { if (brett) dazu(brett, 'zack', `ZACK! ${wort} würfeln`, 'schneiden'); } else if (frei('caquelon')) dazu('caquelon', 'ablegen', h.teile[0].z === 'brot' ? 'Brotwürfel ins Körbchen beim Caquelon' : 'Käsewürfel ins Caquelon', 'ablegen');
    return;
  }
  if (h || brand) return;
  if (c.teile.length && frei('caquelon') && (c.geschieden || c.ruhe > F.scheiden[n] * F.ruehren)) dazu('caquelon', 'mini', c.geschieden ? 'Das Fondue ist geschieden: kräftig in Achten rühren!' : 'Fondue in Achten rühren, sonst scheidet es', 'kochen');
  if (!gaeste.length) return;
  if (frei('caquelon') && !c.geschieden && menge(c.teile, 'kaese') >= 0.85 && geschmolzen(c.teile, F) >= 1 && menge(c.brot, 'brot') >= 0.85) dazu('caquelon', 'nehmen', `Das Fondue ist glatt: für ${gaeste[0].name} hinaustragen`, 'servieren');
  for (const [x, wo] of [['kaese', c.teile], ['brot', c.brot]]) {
    const teil = teilVon(x), wort = D.ZUTATEN[x].name; if (menge(wo, x) >= 0.85 || koeche.some((s) => s.hand?.art === 'stuecke' && s.hand.teile.some((t) => t.z === x))) continue;
    const b = PLAN.BRETTER.map((id) => ({ id, l: z.gef[id].teile.filter((t) => t.z === x) })).find((q) => q.l.length);
    if (b) { if (!frei(b.id)) continue; const grob = b.l.length < teil.stuecke || zuGross(b.l, teil);
      if (grob && !platz(b.id)) { if (PLAN.BRETTER.some((id) => id !== b.id && frei(id) && (!z.gef[id].teile.length || platz(id, Math.max(b.l.length, teil.stuecke))))) dazu(b.id, 'nehmen:' + x, `Das Brett ist voll: ${wort} aufs andere`, 'nehmen'); else raeumen(); continue; }
      if (grob) dazu(b.id, 'zack', `ZACK! ${wort} würfeln`, 'schneiden'); else dazu(b.id, 'nehmen' + (z.gef[b.id].teile.every((t) => t.z === x) ? '' : ':' + x), `${wort}würfel nehmen`, 'nehmen'); continue; }
    if (PLAN.BRETTER.some((id) => frei(id) && z.gef[id].teile.length < MAX - 8 && platz(id, teil.stuecke))) dazu(PLAN.VORRAT[x], 'nehmen', x === 'kaese' ? 'Käse vom Rad holen' : 'Brot holen', 'holen'); else raeumen();
  }
}
