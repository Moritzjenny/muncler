// Was kann jemand gerade womit tun? Reine Funktion über den Zustand: der Browser zeigt damit die Knöpfe,
// der Server prüft damit, ob ein Wunsch erlaubt ist.
import { STATIONEN, amOrt } from './grundriss.js';
import { ZUTATEN, STREICHE, GERAET, GERAETE, GAR, KAFFEE } from './daten.js';
import { regeln, datenVon } from './orte/index.js';
import { huetteAktionen } from './huette.js';
import { festAktionen } from './fest.js';
import { fahrtAktionen } from './fahrt.js';
import { lagerAktionen, HALLE } from './lager.js';
import { feilKnopf, feilGast } from './feilschen.js';
import { luxusAktionen, wagenSteht } from './luxus.js';
import { haubeAktionen } from './haube.js';
import { flinkAktionen, flinkPass, handarbeit } from './flink.js';
import { planen } from './hinweis.js';
import { brennerAktionen, brennendAktionen, brennt } from './brenner.js';
import { muehleAktionen } from './muehle.js';
import { loescherAktionen } from './loescher.js';

export const MAX_TEILE = 26;
/** Auf einem Teller hat mehr Platz: drei Zutaten, jede so fein geschnitten, wie ein Brett es zulässt (eine Portion davon sind höchstens PORTION Stücke) */
export const PORTION = 13, TELLER_TEILE = 3 * PORTION + 1;
export const REICHWEITE = 1.15;

const heil = (t) => t.s.length === 0;
/** Steht dieses Gerät in der Küche? (GERAETE in daten.js.) Es muss mitgekommen (z.dabei, lager.js; ohne Lagerhalle: gekauft) oder heute geliehen sein (z.leih, leihgabe.js), und es braucht an diesem Ort einen Platz */
export const hatGeraet = (z, g) => (!!(z.dabei || z.besitz)?.includes(g) || !!z.leih?.includes(g)) && regeln(z.ort).laden.includes(g);
/** Wird hier gerade Unfug getrieben? Am Abend und in der Lagerhalle: plagen, treffen, erschrecken */
export const unfug = (z) => z.phase === 'abend' || z.ort === HALLE;
/** Gibt es diese Station heute? Manche muss man erst kaufen (geraet), manche kommen an einem Ort erst an einem späteren Abend dazu (ab) */
export const steht = (z, id) => { const s = STATIONEN[id]; return !!s && (!s.geraet || hatGeraet(z, s.geraet)) && (s.art !== 'luxus' || wagenSteht(z) || hatGeraet(z, 'muehle')) && (s.ab || 1) <= z.abend; };
/** So voll ist die Tasse unter der Kaffeemaschine gerade (1 = voll, mehr läuft über) */
export const kaffeeVoll = (g, t) => (g?.tasse ? Math.max(0, Math.min(KAFFEE.ueber, (t - g.seit) / KAFFEE.dauer)) : 0);
/** Wie eine Stange ankommt (h: { voll, schaum }, B: BIER am Ort): gut (zwei Finger Schaum), recht, knapp (halb leer), schaum (mehr Hut als Bier), schal (keine Krone) */
export const bierArt = (h, B) => { const v = h.voll || 0, k = h.schaum || 0; return v + k < B.knapp ? 'knapp' : k > B.schaumig ? 'schaum' : k < B.schal ? 'schal' : k >= B.gut[0] && k <= B.gut[1] && v >= B.bier ? 'gut' : 'recht'; };
/** Will an diesem Tisch gerade jemand eine Stange? Am kleinen Tisch, wer eine bestellt hat. Am Stammtisch jeder, dessen Glas (fast) leer ist */
export const bierWill = (z, id) => { const t = z.tische[id], g = t?.gast && z.gaeste[t.gast]; if (!g) return false; return g.fest ? ['stamm', 'bestellen', 'wartet', 'isst'].includes(g.zustand) && t.glas < datenVon(z.ort).STAMM.fast : !!g.durst && !g.glas && ['wartet', 'isst'].includes(g.zustand); };
/** Mensa: Wie steht es um das, was im Kessel ist? roh, gar, verkocht; dazu «setzt an» und «angebrannt» */
export const kesselStand = (g, K) => { if (!(g?.n > 0)) return ''; const a = g.b > GAR.verbrannt ? 'angebrannt' : !g.gar && g.ruhe > K.ansetzen[g.zutat] * 0.7 ? 'setzt an' : ''; return (g.k < GAR.roh + 0.12 ? 'noch roh' : g.k > GAR.matsch ? 'verkocht' : 'gar') + (a ? ', ' + a : ''); };
/** Ist in dieser Schale noch eine Kelle drin? */
export const kelleDrin = (b) => !!b && b.n >= 0.6;
/** Lauter ganze, rohe, saubere Stücke derselben Zutat? Das darf zurück in den Vorrat */
export const istGanz = (ding) => ding?.art === 'stuecke' && ding.teile.length > 0 && !ZUTATEN[ding.teile[0].z]?.aus && ding.teile.every((t) => t.z === ding.teile[0].z && heil(t) && t.k < 0.05 && t.d < 0.05 && Math.max(...t.b) < 0.05);
export const passt = (a, b) => a.length + b.length <= MAX_TEILE, passtAuf = (teller, b) => teller.length + b.length <= TELLER_TEILE;
const A = (a, text) => ({ a, text });

/** Welcher Teller gehört zu wem, und was fehlt ihm noch? (planen in hinweis.js) Erst rechnen, wenn es jemand wissen will, und dann nur einmal */
export const zuteilung = (z, sp) => { let p = null; return () => (p ||= planen(z, sp)); };
/** Liste möglicher Aktionen (die erste ist die naheliegende). z: Zustand, sp: Spieler, id: Ziel. Steht dort gerade ein Gast vor seinem Teller, kommt zuerst das Feilschen. plan: wer nach mehreren Zielen fragt, gibt dieselbe zuteilung(z) mit */
export function aktionen(z, sp, id, plan = zuteilung(z, sp)) {
  amOrt(z.ort); const l = handarbeit(z, id, flinkPass(z, sp, id, alle(z, sp, id, plan), plan)), f = feilKnopf(z, id); if (sp.liegt > 0 || sp.traeger || sp.fliegt || sp.zwick > z.t) return l; if (brennt(sp, z.t)) return brennendAktionen(sp, l, f, z);
  const m = loescherAktionen(z, sp, id, haubeAktionen(z, sp, id, muehleAktionen(z, sp, id, brennerAktionen(z, sp, id, luxusAktionen(z, sp, id, l))))); return !f ? m : ['krebs', 'flammen', 'mahlen', 'pfefferwecken'].includes(m[0]?.a) ? [m[0], f, ...m.slice(1)] : [f, ...m];      // wer den Hummer, den Brenner oder die Mühle schon in der Hand hat, will zuerst damit etwas anstellen
}
function alle(z, sp, id, plan) {
  const h = sp.hand, hier = STATIONEN[id];
  if (sp.liegt > 0 || sp.traeger || sp.fliegt || sp.zwick > z.t) return [];      // mit dem Hummer am Hintern hat man andere Sorgen
  { const f = festAktionen(z, sp, id, hier); if (f) return f; }      // Hochzeit am See: eigene Stationen (fest.js); null heisst: es gilt das Übliche
  { const f = fahrtAktionen(z, sp, id, hier); if (f) return f; }      // Speisewagen: Torte, Kanne und Tassen (fahrt.js)
  { const l = lagerAktionen(z, sp, hier); if (l) return l; }      // Lagerhalle: Fächer, Ladewagen, Theke und Einsatztafel (lager.js)
  { const v = regeln(z.ort).haken?.aktionen?.(z, sp, id, hier); if (v) return v; }      // ein Versuch (proben/)
  if (!hier) return lose(z, sp, id);
  if (!steht(z, id)) return [];      // noch nicht gekauft, oder das gibt es hier erst später
  const g = z.gef[hier.pass || id], besetzt = g?.wer && g.wer !== sp.id;
  const stuecke = h?.art === 'stuecke', teller = h?.art === 'teller' && !h.dreckig;
  { const l = huetteAktionen(z, sp, id, hier, g, besetzt); if (l) return l; }      // Berghütte: Holzofen, Scheiterbeige, Caquelon und der Tisch, an den das Fondue kommt (huette.js)
  { const f = flinkAktionen(z, sp, id, hier, g, besetzt, plan); if (f) return f; }      // Vorrat, Brett, Pfanne, Topf, Fritteuse, Schneidemaschine und Spüle (flink.js)
  switch (hier.art) {
    case 'vorrat':      // Säcke in der Mensa. Alles andere: flink.js
      return !h ? [A('nehmen', `${ZUTATEN[hier.zutat].sack} nehmen`)] : h.art === 'sack' && h.zutat === hier.zutat ? [A('zurueck', 'Zurückstellen')] : [];
    case 'kessel': {      // Mensa: kocht von selbst. Umrühren, damit nichts ansetzt; zum Abfüllen eine Schale davorstellen und kippen (und wieder zurückdrehen!)
      const K = datenVon(z.ort).KESSEL, b = g.schale, N = g.zutat && ZUTATEN[g.zutat].name, stand = kesselStand(g, K), ruehren = g.n > 0 ? [A('ruehren', `${N} umrühren (${stand})`)] : [];
      if (h?.art === 'sack') return g.n > 0 ? [] : [A('einfuellen', `${ZUTATEN[h.zutat].name} in den Kessel`)];
      if (h?.art === 'schale') return !b && !g.kippt && (!kelleDrin(h) || !(g.n > 0) || h.zutat === g.zutat) ? [A('unterstellen', 'Schale unter den Kessel stellen')] : [];
      if (h) return [];
      if (b) {      // gekippt wird, solange man die Taste hält. Wer zu lange hält, hat den Rest am Boden
        const voll = b.n >= K.schale - 0.05, nehmen = A('nehmen', kelleDrin(b) ? `Schale nehmen (${Math.floor(b.n + 0.05)} von ${K.schale} ${ZUTATEN[b.zutat].name})` : 'Leere Schale nehmen'), kippen = g.n > 0 && (!kelleDrin(b) || b.zutat === g.zutat) ? [A('kippen', voll ? 'Weiter kippen (die Schale ist voll!)' : `Kippen, gedrückt halten: ${Math.floor(b.n + 0.05)} von ${K.schale} (${stand})`)] : [];
        return voll && !g.kippt ? [nehmen, ...kippen, ...ruehren] : [...kippen, nehmen, ...ruehren];
      }
      if (!(g.n > 0)) return []; const drunter = g.kippt ? [] : [A('unterstellen', g.gar ? 'Schale darunter und kippen, gedrückt halten' : 'Leere Schale darunterstellen')]; return [...(g.gar ? drunter : ruehren), ...(g.gar ? ruehren : drunter), A('leeren', 'Kessel ausleeren (alles weg)')];      // die leere Schale vom Regal bringt man gleich mit, wie den Teller vom Stapel
    }
    case 'schale': {      // ein Platz im Schöpftisch: oben die Schale, aus der geschöpft wird, im Fach darunter eine Reserve
      const b = g.schale, r = g.reserve; if (besetzt) return [];
      if (h?.art === 'schale') {
        if (!b) return [A('abstellen', 'Schale in den Schöpftisch')];
        const tauschen = kelleDrin(b) && !kelleDrin(h) ? [] : [A('tauschen', kelleDrin(b) ? 'Schalen tauschen' : 'Gegen die leere Schale tauschen')], reserve = !r && kelleDrin(h) ? [A('reserve', 'Als Reserve ins Fach darunter')] : [];
        return kelleDrin(b) ? [...reserve, ...tauschen] : [...tauschen, ...reserve];
      }
      if (h) return [];
      const hoch = kelleDrin(r) && !kelleDrin(b) ? [A('hoch', `Reserve heraufholen (${ZUTATEN[r.zutat].name})`)] : [], leer = (b && !kelleDrin(b)) || (r && !kelleDrin(r));
      return [...hoch, ...(leer ? [A('nehmen', 'Leere Schale herausnehmen')] : [])];
    }
    case 'schalen':
      if (!h) return [A('nehmen', 'Leere Schale nehmen')];
      return h.art === 'schale' && !kelleDrin(h) ? [A('zurueck', 'Schale zurückstellen')] : [];
    case 'pass': case 'luke': {
      if (regeln(z.ort).ausgabe === 'schoepftisch') {      // Mensa: Das Tablett gehört dem, der davorsteht. Man füllt es, und beim Fertigmelden geht es hinüber
        if (hier.art !== 'pass' || besetzt || !g.teller) return [];
        if (stuecke) return passt(g.teller.teile, h.teile) ? [A('auflegen', 'Aufs Tablett')] : [];
        return h ? [] : [A('mini', 'Schöpfen')];
      }
      // Tablettschiene: Auf der anderen Seite der Durchreiche steht der Gast (g.gast). Ihm reicht man den Teller hinüber, und den Kaffee
      const da = hier.art === 'pass' && g.gast ? z.gaeste[g.gast] : null, kunde = da?.zustand === 'wartet' ? da : null, reichen = kunde && A('reichen', `Teller für ${kunde.name} hinüberreichen`);
      if (h?.art === 'kaffee') return da?.durst && !da.glas && ['wartet', 'schaut'].includes(da.zustand) ? [A('kaffee', `Kaffee für ${da.name} hinstellen`)] : [];
      if (besetzt) return [];
      if (!g.teller) { if (!teller) return []; const ab = A('abstellen', hier.art === 'pass' ? 'Zum Anrichten abstellen' : 'Abstellen'); return !kunde ? [ab] : h.fertig ? [reichen, ab] : [ab, reichen]; }
      if (!h) { if (hier.art === 'luke') return [A('nehmen', 'Teller nehmen')]; const l = g.teller.fertig ? [A('nehmen', 'Teller nehmen'), A('mini', 'Anrichten')] : [A('mini', 'Anrichten'), A('nehmen', 'Teller nehmen')]; return !kunde ? l : g.teller.fertig ? [reichen, ...l] : [...l, reichen]; }
      if (teller && kunde) return [reichen];      // hier steht schon ein anderer Teller: den eigenen gleich aus der Hand hinüber
      return stuecke && passtAuf(g.teller.teile, h.teile) ? [A('auflegen', 'Auf den Teller')] : [];
    }
    case 'zapf':      // der Zapfhahn in der Stube: Gezapft wird in einem Minispiel, heraus kommt eine Stange in der Hand
      if (h?.art === 'bier') return [A('weg', 'Ins Tropfblech leeren')];
      return h || besetzt ? [] : [A('mini', 'Eine Stange zapfen')];
    case 'glocke': return [A('laeuten', 'Läuten')];      // die Glocke am Pass: Man hört sie in beiden Räumen
    case 'kaffee':      // füllt eine Tasse von selbst. Wer sie stehen lässt, hat eine Pfütze
      if (h?.art === 'kaffee') return [A('trinken', 'Selber trinken (macht wach und zittrig)')];
      if (h) return [];
      if (!g.tasse) return [A('starten', 'Kaffee machen')];
      { const v = kaffeeVoll(g, z.t); return v < KAFFEE.nehmen ? [] : [A('nehmen', v > KAFFEE.gut[1] ? 'Tasse nehmen (randvoll)' : v >= KAFFEE.gut[0] ? 'Tasse nehmen: genau richtig!' : 'Tasse nehmen (erst halb voll)')]; }
    case 'teller':
      if (!h) return z.stapel > 0 ? [A('nehmen', regeln(z.ort).karton ? 'Kartonteller nehmen' : 'Teller nehmen')] : [];
      if (stuecke) return z.stapel > 0 && (!istGanz(h) || ZUTATEN[h.teile[0].z]?.fertig || Object.values(z.gaeste).some((g) => g.egal && ['ansteht', 'bestellen', 'wartet'].includes(g.zustand))) ? [A('auflegen', regeln(z.ort).karton ? 'Auf einen Kartonteller legen' : 'Auf einen Teller legen')] : [];      // Was fertig aus dem Vorrat kommt (Kartoffelsalat, Bürli, Zitrone), darf ganz auf den Teller. Und für den letzten Gast des Abends auch eine ganze rohe Kartoffel (egal, letzter.js)
      return teller && !h.teile.length && !h.sauce.length ? [A('zurueck', 'Zurückstellen')] : [];
    case 'muell':
      if (stuecke || h?.art === 'scherben') return [A('weg', 'Wegwerfen')];
      if (h?.art === 'kaffee') return [A('weg', 'Kaffee wegschütten')];
      if (h?.art === 'bier') return [A('weg', 'Bier wegschütten')];
      if (h?.art === 'schale') return kelleDrin(h) || h.n > 0 ? [A('weg', 'Schale ausleeren')] : [];
      if (h?.art === 'sack') return [A('weg', 'Wegwerfen')];
      if (h?.art === 'teller' && regeln(z.ort).karton) return h.dreckig || h.teile.length || h.sauce?.length ? [A('weg', h.dreckig ? 'Kartonteller wegwerfen' : 'Alles in den Kübel')] : [];
      return h?.art === 'teller' && (h.teile.length || h.sauce?.length) ? [A('weg', 'Teller leeren')] : [];
    case 'becken': return h?.art === 'hummer' ? [A('zurueck', 'Zurück ins Becken')] : [];
    case 'loescher': case 'mopp':
      if (!h) return z.geraete[hier.art] ? [A('nehmen', hier.art === 'mopp' ? 'Mopp nehmen' : 'Feuerlöscher nehmen')] : [];
      return h.art === hier.art ? (h.art === 'loescher' && brennts(z) ? [] : [A('zurueck', 'Zurückhängen')]) : hier.art === 'loescher' && z.geraete.loescher && brennts(z) && !['koch', 'gast', 'haube'].includes(h.art) ? [A('hinwerfen', 'Alles fallen lassen, Löscher nehmen')] : [];
    case 'wein':
      if (!h) return [A('nehmen', 'Weinflasche nehmen')];
      return h.art === 'wein' ? [A('zurueck', h.rest > 0 ? 'Zurückstellen' : 'Leere Flasche abstellen')] : [];
    case 'tisch': {
      const t = z.tische[id], gast = t.gast && z.gaeste[t.gast], wein = h?.art === 'wein' && h.rest > 0 && gast && !gast.glas && !t.wer;      // jeder Gast bekommt ein Glas
      if (h?.art === 'bier') return bierWill(z, id) ? [A('bier', gast.fest ? `Stange für ${gast.name}` : 'Stange hinstellen')] : [];
      if (gast?.zustand === 'bestellen') return [A('bestellung', 'Bestellung aufnehmen')];
      if (gast?.zustand === 'wartet') {
        if (h?.art === 'teller' && !h.dreckig) return [A('servieren', 'Servieren')];
        return wein ? [A('wein', 'Wein einschenken')] : [];
      }
      if (gast?.zustand === 'isst' && gast.durst && wein) return [A('wein', 'Wein einschenken')];      // der bestellte Wein darf auch noch zum Essen kommen
      if (t.dreckig && (!gast || gast.zustand === 'stamm')) return !h || (h.art === 'teller' && h.dreckig && h.anzahl < 4) ? [A('abraeumen', 'Abräumen')] : [];      // am Stammtisch bleibt man sitzen: Dort räumt man neben dem Gast ab
      return [];
    }
  }
  return [];
}

/** Passen n schmutzige Teller gerade in den Geschirrspüler? (Er muss gekauft und ausgeräumt sein.) */
export const spuelerFrei = (z, n = 1) => hatGeraet(z, 'spueler') && !z.gef.spuele.sauber && z.gef.spuele.drin + n <= GERAET.spueler.platz;

function lose(z, sp, id) {                  // Dinge ohne festen Platz: b: Boden, p: Pfütze, g: Gast unterwegs, h: Hummer
  const h = sp.hand, art = id[0], nr = id.slice(2);
  if (art === 'b') {
    const b = z.boden[nr]; if (!b || b.raum !== sp.raum) return [];
    if (!h) return [A('aufheben', b.ding.art === 'scherben' ? 'Scherben aufheben' : b.ding.art === 'loescher' ? 'Feuerlöscher nehmen' : GERAETE[b.ding.was || b.ding.art] ? `${GERAETE[b.ding.was || b.ding.art].name} aufheben` : 'Aufheben')];
    if (b.ding.art !== 'stuecke') return [];
    if (h.art === 'stuecke' && passt(h.teile, b.ding.teile)) return [A('aufheben', 'Auch aufheben')];
    return h.art === 'teller' && !h.dreckig && passtAuf(h.teile, b.ding.teile) ? [A('aufheben', 'Auf den Teller (sieht ja keiner)')] : [];
  }
  if (art === 'p') return z.pfuetzen[nr]?.raum === sp.raum && h?.art === 'mopp' ? [A('wischen', 'Aufwischen')] : [];
  if (art === 'g') return z.gaeste[nr]?.zustand === 'zurKueche' && z.gaeste[nr].raum === sp.raum && !z.gaeste[nr].liegt && h?.art === 'wein' && h.rest > 0 && !z.gaeste[nr].wein ? [A('ablenken', 'Wein anbieten und plaudern')] : [];
  if (art === 'h') return z.hummer.los && z.hummer.raum === sp.raum && !h ? [A('fangen', 'Hummer fangen')] : [];
  return [];
}

/** Ort eines Ziels: {raum, x, z} oder null */
export function ortVon(z, id) {
  amOrt(z.ort);
  const s = STATIONEN[id]; if (s) return s;
  const nr = id.slice(2), o = { b: z.boden, p: z.pfuetzen, g: z.gaeste }[id[0]];
  return id[0] === 'h' ? z.hummer : o?.[nr] || null;
}
/** Abstand vom Spieler zum Rand des Ziels */
export function abstand(z, sp, id) {
  const o = ortVon(z, id); if (!o || o.raum !== sp.raum) return 99;
  const breit = { tisch: 0.62, brett: 0.4, vorrat: 0.36, spuele: 0.4, becken: 0.35, kessel: 0.55, fach: 0.4, theke: 0.75, tafel: 0.95 }[o.art] ?? 0.3;
  return Math.max(0, Math.hypot(o.x - sp.x, o.z - sp.z) - breit);
}
/** Das beste Ziel vor der Nase: { id, aktionen }. blick: In der Ich-Sicht zählt nur, wohin man schaut */
export function bestesZiel(z, sp, blick = false) {
  amOrt(z.ort);
  let best = null, wert = 1e9; const plan = zuteilung(z, sp);
  const pruefe = (id, bonus) => {
    const o = ortVon(z, id); if (!o || o.raum !== sp.raum) return;
    const d = abstand(z, sp, id); if (d > REICHWEITE) return;
    const dx = o.x - sp.x, dz = o.z - sp.z, l = Math.hypot(dx, dz) || 1, vorne = (dx * Math.sin(sp.w) + dz * Math.cos(sp.w)) / l;
    if (blick && vorne < 0.25 && l > 0.3) return; const w = d + (1 - vorne) * (blick ? 2.2 : 0.55) - bonus; if (w >= wert) return;
    const a = aktionen(z, sp, id, plan); if (a.length) { wert = w; best = { id, aktionen: a }; }
  };
  const h = sp.hand, gut = h && !h.dreckig && (h.art === 'kaffee' || h.art === 'wein' || (h.teile?.length > 0 && !h.teile.some((t) => t.d > 0.1 || Math.max(...t.b) > GAR.verbrannt)));      // Was noch jemand haben will, landet nicht aus Versehen im Abfall oder im Abfluss
  for (const id in STATIONEN) if (STATIONEN[id].raum === sp.raum) pruefe(id, feilGast(z, id) ? 0.5 : gut && ['muell', 'spuele'].includes(STATIONEN[id].art) ? -0.4 : 0);      // Steht einer vor seinem Teller, gehört die Taste ihm und nicht dem Löscher, der davor am Boden liegt
  for (const id in z.boden) pruefe('b:' + id, z.boden[id].ding.art === 'muehle' || z.boden[id].ding.steht ? -0.4 : blick && sp.n > -0.32 ? -0.3 : 0.12);      // Wer geradeaus schaut, meint nicht, was vor seinen Füssen liegt. Und die Pfeffermühle liegt nach jedem Hatschi im Weg: Wer vor dem Teller steht, will anrichten und nicht sie aufheben. Beim Löscher, den jemand hingestellt hat (steht), ebenso
  for (const id in z.pfuetzen) pruefe('p:' + id, 0.3);
  for (const id in z.gaeste) pruefe('g:' + id, 0.8);
  if (z.hummer.los) pruefe('h', 0.5);
  return best;
}

/** Steht irgendwo etwas in Flammen? */
const brennts = (z) => Object.values(z.gef).some((g) => g.feuer > 0);
const ARMLANG = 1.4;      // Zwei, die sich gegenüberstehen, haben schnell einen guten Meter zwischen sich
/** Wer steht einem vor der Nase? { wen, name } oder { gast, name } oder null. koch(o), gast(g): wer überhaupt in Frage kommt */
function nebenan(z, sp, blick, koch, gast) {
  let best = null, nah = ARMLANG;
  const pruefe = (o, was) => { if (o.raum !== sp.raum || o.traeger || o.fliegt) return; const dx = o.x - sp.x, dz = o.z - sp.z, d = Math.hypot(dx, dz), vorne = (dx * Math.sin(sp.w) + dz * Math.cos(sp.w)) / (d || 1), w = d + (1 - vorne) * (blick ? 1.2 : 0.25); if (blick && vorne < 0.35) return; if (d < ARMLANG && w < nah + 0.3) { nah = w; best = { ...was, name: o.name }; } };
  for (const o of Object.values(z.sp)) if (o.id !== sp.id && o.da && koch(o)) pruefe(o, { wen: o.id });
  if (gast) for (const g of Object.values(z.gaeste)) if ((['zurKueche', 'inKueche'].includes(g.zustand) || g.jagt) && gast(g)) pruefe(g, { gast: g.id });
  return best;
}
/** Wen könnte man packen? { wen } oder { gast } oder null */
export function packbar(z, sp, blick = false) { return sp.hand || sp.mini || sp.liegt > 0 || sp.traeger || sp.fliegt || brennt(sp, z.t) ? null : nebenan(z, sp, blick, () => true, () => true); }
/** Wem könnte man mit dem, was man trägt, einen Streich spielen? { wen | gast, name, art, text } oder null (STREICHE in daten.js) */
export function plagbar(z, sp, blick = false) {
  const S = STREICHE[sp.hand?.art]; if (!S || !unfug(z) || sp.mini || sp.liegt > 0 || sp.traeger || sp.fliegt || brennt(sp, z.t) || (S.art === 'schwips' && !(sp.hand.rest > 0)) || (S.art === 'zwick' && z.hummer.an)) return null;
  const o = nebenan(z, sp, blick, (k) => (!(k.schonung?.[S.art] > z.t) || (S.art === 'schaum' && brennt(k, z.t))) && (!['wisch', 'brand'].includes(S.art) || !(k.liegt > 0)), S.art === 'schaum' ? (g) => !(g.blind > z.t) && !(g.geschaeumt > 1) : null); return o && { ...o, art: S.art, text: S.text };
}
