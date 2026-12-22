// Alles, was nicht 3D ist: Zettel, Uhr, Knöpfe, Sprechblasen, Fragen, Zeitung. Texte von Spielern nur über textContent.
import { GERICHTE, ZUTATEN, FARBEN, RUFE, ABEND, MAX_SPIELER, MOTTOS, KARTEN, WUNSCH, TITEL, GERAETE } from '../gemeinsam/daten.js';
import { rezept } from '../gemeinsam/wuensche.js';
import { nenne } from '../gemeinsam/sicht.js';
import { STATIONEN, RAUM, PLAN } from '../gemeinsam/grundriss.js';
import { LEITER, ORTE, FINALE, regeln, datenVon, gerichteVon, hier, stunde } from '../gemeinsam/orte/index.js';
import { koerper } from '../gemeinsam/form.js';
import { bildchen, tellerFoto } from './bildchen.js';

const $ = (id) => document.getElementById(id);
const E = (art, klasse, text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };
const svg = (innen, box = '0 0 24 24') => `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${innen}</svg>`;
const MAUS = '<rect x="6" y="3" width="12" height="19" rx="6"/><path d="M12 3v7M6 10h12"/>';
const BILD = {
  maus: svg(MAUS), klick: svg(MAUS + '<path d="M6 10a6 6 0 0 1 6-7v7z" fill="currentColor"/><path d="M2 5l2 1M3 1l2 2"/>'), dreh: svg('<path d="M5 13a7 7 0 1 0 3-6.6"/><path d="M9 2L7.6 6.6 12 8"/>'), finger: svg('<path d="M9 12V4.5a1.8 1.8 0 0 1 3.6 0V11l5 1.1c1.4.3 2.2 1.5 2 2.9l-.8 4.4c-.2 1.2-1.2 2-2.4 2h-4.6c-.8 0-1.5-.3-2-.9L5 15.6c-.8-1-.5-2 .2-2.5.8-.5 1.7-.3 2.4.4L9 15z"/>'), hand: svg('<path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5V4a1.5 1.5 0 0 1 3 0v7m0-5.500a1.500 1.500 0 0 1 3 0V12m0-3.500a1.500 1.500 0 0 1 3 0V15a7 7 0 0 1-7 7c-3 0-4.600-1.400-6-3.600L4.200 15c-.6-1-.3-2 .5-2.400.8-.4 1.600-.2 2.300.6z"/>'), taste: svg('<rect x="2" y="8" width="20" height="9" rx="2"/><path d="M7 13v1h10v-1"/>'),
  haken: svg('<path d="M5 12.5l5 5L19.500 7" stroke-width="3.600"/>'), glocke: svg('<path d="M4 17h16M5.500 17a6.500 6.500 0 0 1 13 0" fill="#f1c84c" stroke="#6e4a12"/><path d="M12 10V7.500M10 7.500h4M3 20h18" stroke="#6e4a12"/>'),
  uhr: svg('<circle cx="12" cy="14.500" r="8" fill="#e0a030" stroke="#8a5a14"/><circle cx="12" cy="14.500" r="5.800" fill="#ffeec0" stroke="none"/><path d="M12 14.500l3-3M12 2.500v3M9.500 2.500h5" stroke="#4a2e0c"/>', '0 0 24 25'), flamme: svg('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 9 12 7 12 2z" fill="#5d8cff" stroke="#bcd0ff"/>'),
  feuer: svg('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 9 12 7 12 2z" fill="#f2761b" stroke="#a32a12"/><path d="M12 11c.6 2 3 2.800 3 5.200a3 3 0 0 1-6 0c0-1.600 1-2.200 1.300-3.400.8.5 1.700-.3 1.700-1.800z" fill="#ffd84a" stroke="none"/>'), qualm: svg('<path d="M2.500 15.500h13c0 3.300-2.200 5.500-5.500 5.500H8c-3.300 0-5.500-2.200-5.500-5.500z" fill="#33302f" stroke="#17120f"/><path d="M16 16.200l6-1.200" stroke="#7a3d1a" stroke-width="3"/><path d="M5.500 11.500c-1.700-1.800 1.500-2.900 0-4.900s.5-2.800.2-4.100M9.500 11.500c-1.700-1.800 1.500-2.900 0-4.900s.5-2.800.2-4.100M13.500 11.500c-1.700-1.800 1.500-2.900 0-4.900s.5-2.800.2-4.100"/>'),
  kaffee: svg('<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#f4ead8" stroke="#6e3413"/><path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2.300" stroke="#6e3413"/><path d="M5.500 10.500h9" stroke="#4a2610" stroke-width="2.600"/><path d="M8 6c0-1.200 1-1.200 1-2.500M12 6c0-1.200 1-1.200 1-2.500" stroke="#6e3413"/>'),
  weinglas: svg('<path d="M7 3h10c.3 5.500-1.700 9-5 9s-5.300-3.500-5-9z" fill="#a8243f" stroke="#5a0e22"/><path d="M12 12v8.500M8 21h8" stroke="#5a0e22" stroke-width="2.200"/>'),
  bier: svg('<path d="M6 7h10v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#e8a21e" stroke="#7a4a10"/><path d="M16 10h2.500a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H16" stroke="#7a4a10"/><path d="M5.500 7.500c-1-2 .500-4 2.500-3.500 1-2 4-2 5 0 2-.500 4 1 3.500 3.500z" fill="#fff6e0" stroke="#7a4a10"/>'),
  gebraten: svg('<circle cx="9" cy="13" r="6" fill="#33302f" stroke="#17120f"/><path d="M14 9l7-6" stroke="#7a3d1a" stroke-width="3"/>'), wunsch: svg('<path d="M12 20.500C5 15.500 3 12 3 8.800A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 9 1.800c0 3.200-2 6.700-9 11.700z" fill="currentColor" stroke="none"/>'), gekocht: svg('<path d="M4 9h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#c96f3a" stroke="#6e3413"/><path d="M2 12h2m16 0h2M9 5c0-1 1-1 1-2m4 2c0-1 1-1 1-2" stroke="#6e3413"/>'), roh: svg('<path d="M3 17L17 3c2 2 2 5 0 7l-5 5z" fill="#d7dde2" stroke="#5e6468"/><path d="M8 17l-4 4" stroke="#4a2716" stroke-width="3.500"/>'), ruf: svg('<path d="M4 5h16v11H11l-5 4v-4H4z" fill="currentColor"/>'),
};
const stern = (n) => `<svg class="stern" viewBox="0 0 24 24"><defs><linearGradient id="st${n}"><stop offset="${n * 50}%" stop-color="#f7c53c"/><stop offset="${n * 50}%" stop-color="#0a1c11"/></linearGradient></defs><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z" fill="url(#st${n})" stroke="#c98d22" stroke-width="1.200"/></svg>`;
const uhrzeit = (z) => { const m = Math.floor(stunde(z) * 60 + 1e-6); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };      // vier Stunden je Abend, in der Mensa von halb zwölf bis eins
const geld = (n) => `Fr. ${n}.–`;
/** Der Sonderwunsch in wenigen Worten, beim Monogramm mit dem Buchstaben */
/** Wo ein Gast bedient wird: «Tisch 3», an der Schiene «Platz 2» (sein Platz an der Durchreiche). Leer, wenn er weder sitzt noch ansteht */
/** Goldener Ochsen: die Laune des Stammtischs (0 bis 100) in einem Wort. Die Stufen sind die, nach denen er am Schluss zahlt */
export const stammWort = (laune) => { const S = hier().STAMM?.zahlt || []; return ['bestens', 'zufrieden', 'mürrisch', 'sauer'][Math.max(0, S.findIndex((x) => laune >= x[0]))] || 'sauer'; };
export const woGast = (g) => (!g ? '' : g.schiene && !g.sitzt ? (g.platz ? `Platz ${PLAN.PASS.indexOf(g.platz) + 1}` : '') : STATIONEN[g.tisch]?.nr ? `Tisch ${STATIONEN[g.tisch].nr}` : '');
/** Dasselbe als Zahl fürs Schild über dem Kopf */
export const nrGast = (g) => (g?.schiene && !g.sitzt ? (g.platz ? PLAN.PASS.indexOf(g.platz) + 1 : undefined) : STATIONEN[g?.tisch]?.nr);
/** Wie ein Abend an diesem Ort heisst: «Abend 3», an der Raststätte «Schicht 1» */
export const abendName = (ort, n) => `${ORTE[ort]?.abendHeisst || 'Abend'} ${n}`;
export const wunschText = (g) => `${hier().WUENSCHE[g.wunsch]?.kurz || 'etwas Besonderes'}${g.wunsch === 'monogramm' ? ` «${g.zeichen}»` : ''}`;
const mottoBild = (k) => 'm-' + k[0];
/** Was am nächsten Abend neu ist: Damit macht die Zeitung Lust auf morgen */
function vorschau(abend, ort = FINALE) {
  const R = regeln(ort), l = gerichteVon(ort).map((g) => GERICHTE[g]).filter((g) => g.ab === abend && !g.braucht).map((g) => `«${g.name}» kommt auf die Karte.`), n = R.karten ? Object.values(MOTTOS).filter((m) => m.ab === abend).length : 0; if (ORTE[ort]?.morgen?.[abend]) l.push(ORTE[ort].morgen[abend]); if (!R.karten) return l.join(' ');
  if (WUNSCH.chance[abend] && !WUNSCH.chance[abend - 1]) l.push('Die ersten Gäste haben Sonderwünsche.'); if (abend === KARTEN.ab) l.push('Und ihr wählt selbst, was anders ist.'); else if (n) l.push(`Dazu ${n > 1 ? `${n} neue Überraschungen` : 'eine neue Überraschung'} zur Wahl.`); if (abend === KARTEN.doppelt) l.push('Und alle Überraschungen gibt es im Doppelpack.'); return l.join(' ');
}
const ART = { gebraten: 'braten', gekocht: 'kochen', roh: '' };
export const TASTEN = ['E', 'F', 'G', 'H'];

export class Oberflaeche {
  constructor(welt, ton) {
    this.welt = welt; this.ton = ton; this.zettel = new Map(); this.schilder = new Map(); this.blasen = []; this.touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', this.touch); this.knopfSig = ''; this.miniSig = ''; this.klick = null;
    $('uhrbild').innerHTML = BILD.uhr; $('t-ruf').innerHTML = BILD.ruf; $('steuer').hidden = !this.touch;
    this.tastenText(false);
  }
  /** Die kleine Tastenhilfe unten links. ich: Ich-Sicht */
  tastenText(ich) { this.ichSicht = ich; if (this.touch) return; $('tasten').innerHTML = `<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>Laufen</span>${ich ? '<span><kbd>Maus</kbd>Umsehen, Klick: wie <kbd>E</kbd></span>' : ''}<span><kbd>Leertaste</kbd>Spurt und Rempeln</span><span><kbd>Q</kbd>Werfen / Kollegen packen oder plagen</span><span><kbd>T</kbd>Rufen</span><span><kbd>V</kbd>${ich ? 'Blick von oben' : 'Ich-Sicht'}</span>`; }
  /** Ich-Sicht: Pfeil am Bildrand, wenn das Ziel links (−1) oder rechts (1) ausserhalb liegt */
  wohin(seite) { if (this.wohinSeite === seite) return; this.wohinSeite = seite; const e = $('wohin'); e.hidden = !seite; e.className = seite < 0 ? 'links' : 'rechts'; }
  bild(name) { return bildchen(this.welt, name); }

  // ---------- Zettel mit den Bestellungen ----------
  zettelSchritt(z, alles) {
    const da = new Set(), l = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').sort((a, b) => (a.seit || 0) - (b.seit || 0)), will = Object.values(z.gaeste).filter((g) => g.zustand === 'bestellen'), teller = [...PLAN.PASS.map((p) => z.gef[p]?.teller), ...Object.values(z.sp).map((s) => (s.hand?.art === 'teller' && !s.hand.dreckig ? s.hand : null))].filter((t) => t?.teile.length), benutzt = new Set();
    for (const g of l) {
      da.add(g.id); let k = this.zettel.get(g.id); if (k && (k.gericht !== g.gericht || k.durst !== !!g.durst)) { k.e.remove(); k = null; } if (!k) { k = this.neuerZettel(g, z); k.gericht = g.gericht; k.durst = !!g.durst; this.zettel.set(g.id, k); $('zettel').append(k.e); if (this.zettel.size === 1 && z.abend === 1 && innerWidth > 900) k.e.classList.add('offen'); }
      const r = rezept(g), punkte = (t) => (t.teile.some((x) => !r.teile.some((y) => y.z === x.z)) ? -1 : r.teile.filter((y) => t.teile.some((x) => x.z === y.z)).length), t = teller.filter((x) => !benutzt.has(x)).sort((a, b) => punkte(b) - punkte(a))[0], gut = t && punkte(t) > 0 ? t : null; if (gut) benutzt.add(gut);
      r.teile.forEach((x, i) => { const ok = !!gut && gut.teile.some((y) => y.z === x.z); k.teile[i].classList.toggle('da', ok); k.li[i]?.classList.toggle('da', ok); }); k.wein?.classList.toggle('da', !!g.glas);
      const u = Math.max(0, (g.rest ?? g.geduld) / g.geduldMax); k.balken.style.transform = `scaleX(${u.toFixed(3)})`; k.e.classList.toggle('eilig', u < 0.25);
    }
    // Wer noch bestellen will, hat auch schon einen Zettel: In der Küche merkt man es sonst nicht, bis er wieder geht
    for (const g of will) { const id = 'w' + g.id; da.add(id); let k = this.zettel.get(id); if (!k) { const e = E('div', 'zettel will'), i = E('i'), ge = E('div', 'geduld'), h = E('h3', '', woGast(g) || (g.fest ? g.name : '')), s = E('div', 'sagt'); ge.append(i); s.innerHTML = BILD.glocke; s.append(E('span', '', 'will bestellen')); e.append(h, s, ge); k = { e, balken: i }; this.zettel.set(id, k); $('zettel').append(e); } const u = Math.max(0, (g.rest ?? g.geduld) / g.geduldMax); k.balken.style.transform = `scaleX(${u.toFixed(3)})`; k.e.classList.toggle('eilig', u < ABEND.ungeduldig); }
    for (const [id, k] of this.zettel) if (!da.has(id)) { this.zettel.delete(id); k.e.classList.add('weg'); setTimeout(() => k.e.remove(), 360); }
  }
  neuerZettel(g, z) {
    const r = rezept(g), R = regeln(z.ort), schoepf = R.ausgabe === 'schoepftisch', flasche = PLAN.TUNKE2 ? (r.tunke === 2 ? PLAN.TUNKE2 : PLAN.TUNKE) : null, tunke = flasche ? flasche.name : schoepf ? PLAN.TUNKE.name : R.ausgabe === 'schiene' ? 'Ketchup' : PLAN.SAUCE || 'Sauce',      // flasche: Wo zwei Flaschen stehen (Chilbi), sagt das Gericht, welche dazugehört
      kellen = (t) => { const n = Math.ceil(t.stuecke / (ZUTATEN[t.z].kelle || 1)); return n > 1 ? `${n} Kellen` : 'eine Kelle'; }, e = E('div', 'zettel'), h = E('h3', '', woGast(g) || g.name), b = E('div', 'bilder'), ge = E('div', 'geduld'), i = E('i'), ol = E('ol'), teile = [], li = []; h.append(E('small', '', r.name));
    for (const t of r.teile) { const s = E('div', 'zutat'), im = E('img'); im.src = this.bild(t.z); im.alt = ZUTATEN[t.z].name; s.append(im); if (t.stuecke > 1) s.append(E('b', '', t.stuecke + '×')); const u = E('u'); u.innerHTML = BILD[t.art]; s.append(u); b.append(s); teile.push(s); const aus = ZUTATEN[t.z].aus, p = E('li', '', schoepf ? `${ZUTATEN[t.z].name}: ${kellen(t)} schöpfen` : aus ? `${ZUTATEN[aus.z].name} in ${aus.stuecke} Stücke schneiden, in der Pfanne zur ${ZUTATEN[t.z].name} drücken, braten und mit Schwung wenden` : t.mind ? `Eine Handvoll ${ZUTATEN[t.z].name} kochen (mindestens ${t.mind} auf den Teller)` : `${ZUTATEN[t.z].name}${t.stuecke > 1 ? ` in ${t.stuecke} ${t.hoechst ? 'kleine ' : ''}Stücke schneiden` : ''}${ART[t.art] ? (t.stuecke > 1 ? ', dann ' : ' ') + ART[t.art] : ZUTATEN[t.z].fertig && !(t.stuecke > 1) ? ' dazulegen' : ''}`); ol.append(p); li.push(p); }
    const salat = !r.teile.some((t) => t.z === 'steak') && r.teile.some((t) => t.z === 'gurke' || t.z === 'tomate'); if (r.sauce || r.salz) { const s = E('div', 'zutat'), im = E('img'); im.src = this.bild(r.salz ? 'salz' : flasche ? flasche.art : salat ? 'dressing' : schoepf ? PLAN.TUNKE.art : tunke === 'Ketchup' ? 'ketchup' : 'sauce'); s.append(im); b.append(s); }
    ol.append(E('li', '', schoepf ? (g.wunsch ? hier().WUENSCHE[g.wunsch].tu : r.sauce ? `${tunke} und ${PLAN.STREU.name} drüber` : 'Jedes in sein Fach') : g.wunsch ? `${r.salz ? 'Salzen, dann anrichten' : 'Anrichten'}: ${hier().WUENSCHE[g.wunsch].tu}` : r.salz ? 'Salzen, anrichten, Pannen verstecken' : r.sauce ? `Anrichten: ${salat ? 'Dressing' : tunke} drüber, Pannen verstecken` : 'Anrichten, Pannen verstecken'), E('li', '', schoepf ? 'Tablett rüberschieben' : R.ausgabe === 'schiene' ? 'In die Durchreiche stellen, vor den Gast' : R.ausgabe === 'klappe' ? 'Unter die Klappe stellen, vor den Gast' : 'Servieren und lächeln')); ge.append(i); e.append(h, b); if (g.wunsch) { const w = E('div', 'will-auch'); w.innerHTML = BILD.wunsch; w.append(E('span', '', wunschText(g))); e.append(w); } let wein = null; if (g.durst) { const kaffee = R.getraenk === 'kaffee', bier = R.getraenk === 'zapf'; wein = E('div', 'will-auch wein'); wein.innerHTML = kaffee ? BILD.kaffee : bier ? BILD.bier : BILD.weinglas; wein.append(E('span', '', kaffee ? 'Kaffee dazu' : bier ? 'Stange dazu' : 'Wein dazu')); e.append(wein); ol.append(E('li', '', kaffee ? 'Kaffee: an der Maschine eine Tasse füllen, rechtzeitig nehmen, in der Durchreiche dazustellen' : bier ? 'Stange: am Buffet zapfen (schräg halten, zum Schluss aufrichten: zwei Finger Schaum) und an den Tisch bringen' : 'Wein: Flasche vom Weinwagen holen, am Tisch bis zwischen die goldenen Ringe einschenken')); } e.append(ge, ol); e.onclick = () => e.classList.toggle('offen'); return { e, balken: i, teile, li, wein };
  }
  kopf(z) {
    const t = uhrzeit(z); if (this.alteZeit !== t) { this.alteZeit = t; $('zeit').textContent = t; } if (this.alteSterne !== z.sterne) { this.alteSterne = z.sterne; $('sterne').innerHTML = [0, 1, 2, 3, 4].map((i) => stern(Math.max(0, Math.min(2, z.sterne - i * 2)))).join(''); } const k = `${abendName(z.ort, z.abend)} · ${geld(z.geld)}` + (z.kommen > 0 && z.phase === 'abend' ? (z.tuerAuf ? ` · noch ${z.kommen}` : ` · ${z.kommen} kommen`) : '') + (z.stamm && z.phase === 'abend' ? `\nStammtisch: ${stammWort(z.stamm.laune)}` : ''); if (this.alteKasse !== k) { this.alteKasse = k; $('kasse').textContent = k; } const m = z.phase === 'abend' ? z.motto.map((x) => MOTTOS[x].name).join(' + ') : ''; if (this.altesMotto !== m) { this.altesMotto = m; const e = $('motto'); e.hidden = !m; e.title = m; e.classList.toggle('zwei', z.motto.length > 1); e.replaceChildren(...(m ? z.motto.map((x) => { const i = E('img'); i.alt = ''; i.src = this.bild(mottoBild([x])); return i; }) : []), E('span', '', m)); }      // Goldener Ochsen: Die Laune des Stammtischs steht bei der Kasse
  }
  sternAendert(gut) { const u = $('uhr'); u.classList.remove('gut', 'schlecht'); void u.offsetWidth; u.classList.add(gut ? 'gut' : 'schlecht'); }
  meldung(text, art = '') { const e = E('div', 'meldung ' + art, text), m = $('meldungen'); m.append(e); while (m.children.length > 3) m.firstChild.remove(); setTimeout(() => e.remove(), ['gut', 'schlecht', 'warnung'].includes(art) ? 5200 : 3700); }
  ruf(text, art = '') { const e = E('div', art, text); $('rufe').append(e); setTimeout(() => e.remove(), 950); }
  alarm(b, text) { const a = $('alarm'); if (!b) { a.hidden = true; this.alarmSig = ''; return; } if (this.alarmSig === b + text) return; this.alarmSig = b + text; a.hidden = false; a.replaceChildren(E('b', '', b), E('span', '', text)); }
  /** Grosse Ansage in der Mitte: was heute gilt, oder dass gleich der Zug kommt */
  ansage(bild, titel, text, zeit = 3.6) { this.ansageText(titel, text, zeit, 'm-' + bild); }
  /** Grosse Ansage über dem Bild: was heute anders ist, oder was an einem Ort gerade geschieht (Ankunft, Reisecar). bild: ein Bildchen, wenn eines passt */
  ansageText(titel, text, zeit = 4, bild = null) { const a = $('ansage'), im = bild ? E('img') : null, d = E('div'); if (im) im.src = this.bild(bild); d.append(E('b', '', titel), E('span', '', text)); a.replaceChildren(...(im ? [im] : []), d); a.classList.toggle('ohne', !im); a.hidden = false; a.classList.remove('da'); void a.offsetWidth; a.classList.add('da'); a.style.setProperty('--zeit', zeit + 's'); clearTimeout(this.ansageUhr); this.ansageUhr = setTimeout(() => { a.hidden = true; }, zeit * 1000 + 350); }
  hinweis(text) { const h = $('hinweis'); if (this.hinweisText === text) return; this.hinweisText = text; h.hidden = !text; h.textContent = text || ''; }
  tasten(an) { if (!this.touch) $('tasten').hidden = !an; }

  // ---------- Knöpfe beim Ziel ----------
  knoepfe(p, aktionen) {
    const k = $('knoepfe'), sig = p ? aktionen.map((a) => a.a + a.text).join('|') : ''; if (sig !== this.knopfSig) { this.knopfSig = sig; k.classList.toggle('da', !!sig); if (sig) k.replaceChildren(...aktionen.slice(0, 4).map((a, i) => { const b = E('button'); b.append(E('kbd', '', a.taste || TASTEN[i]), E('span', '', a.text)); b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); this.klick?.(a, true); }; b.onpointerup = b.onpointerleave = () => this.klick?.(a, false); return b; })); }
    if (p) k.style.transform = `translate(-50%, -100%) translate(${Math.max(90, Math.min(innerWidth - 90, p.x)).toFixed(0)}px, ${Math.max(90, Math.min(innerHeight - 60, p.y)).toFixed(0)}px)`;
    if (this.touch) { const [a, b] = p ? aktionen : []; this.daumen('t-eins', a); this.daumen('t-zwei', b); }
  }
  daumen(id, a) { const b = $(id); b.hidden = !a; if (a && b.textContent !== a.text) b.textContent = a.text; b.was = a; }

  // ---------- Schilder über Köpfen: Namen, Zeichen, Sprechblasen ----------
  blase(wer, text, zeit = 3) { const alt = this.blasen.findIndex((b) => b.wer === wer); if (alt >= 0) { this.blasen[alt].e.remove(); this.blasen.splice(alt, 1); } if (this.touch) { zeit *= 0.75; while (this.blasen.length >= 2) this.blasen.shift().e.remove(); } const h = E('div'), e = E('div', 'blase', text); h.append(e); $('sprache').append(h); this.blasen.push({ wer, e: h, bis: performance.now() + zeit * 1000 }); }      // Handy: höchstens zwei Blasen und kürzer, sonst ist der kleine Bildschirm voll Text
  schilder_(liste) {                       // [{ id, p, klasse, text | bild | zeichen, f }]
    const da = new Set(); for (const s of liste) { if (!s.p) continue; da.add(s.id); let k = this.schilder.get(s.id); const sig = s.klasse + (s.text || '') + (s.bild || '') + (s.nr || ''); if (!k || k.sig !== sig) { k?.e.remove(); const h = E('div'), e = E('div', s.klasse, s.text); if (s.zeichen) e.innerHTML = BILD[s.zeichen]; if (s.bild) { const im = E('img'); im.src = this.bild(s.bild); e.append(im); } if (s.nr) e.append(E('b', 'nr', s.nr)); if (s.f !== undefined) e.style.setProperty('--f', s.f); h.append(e); $('sprache').append(h); k = { e: h, sig }; this.schilder.set(s.id, k); } k.e.style.transform = `translate(-50%, -100%) translate(${s.p.x.toFixed(1)}px, ${s.p.y.toFixed(1)}px)`; }
    for (const [id, k] of this.schilder) if (!da.has(id)) { k.e.remove(); this.schilder.delete(id); }
  }
  blasenSchritt(ort) { const jetzt = performance.now(); this.blasen = this.blasen.filter((b) => { if (jetzt > b.bis) { b.e.remove(); return false; } const p = ort(b.wer); b.e.style.display = p ? '' : 'none'; if (p) b.e.style.transform = `translate(-50%, -100%) translate(${Math.max(110, Math.min(innerWidth - 110, p.x)).toFixed(1)}px, ${Math.max(70, p.y).toFixed(1)}px)`; return true; }); }

  // ---------- Minispiel ----------
  miniAuf(m, fertig, zurueck) {
    this.m = m; $('mini').hidden = false; document.body.classList.add('imMini'); this.fertigKnopf(m.fertigText); $('fertig').onclick = fertig; { const b = $('zurueck'); b.hidden = !m.nurKnopf; b.onclick = zurueck; } this.leiste(m.leiste); $('werkzeuge').replaceChildren(...(m.werkzeuge || []).map((w) => { const b = E('button'); b.dataset.w = w.id; if (w.bild === 'hand') b.innerHTML = BILD.hand; else { const i = E('img'); i.src = this.bild(w.bild); b.append(i); } b.append(E('span', '', w.text)); b.onclick = () => { this.werkzeugSetzen(w.id); this.ton.klang('klick'); }; return b; })); this.werkzeugZeigen(m.werkzeug);
  }
  miniZu() { this.m = null; this.fertigSig = ''; this.hitzeRat(false); this.infoText = ''; $('mini').hidden = true; document.body.classList.remove('imMini'); $('werkzeuge').replaceChildren(); $('hitze').hidden = true; $('zusatz').hidden = true; $('zurueck').hidden = true; $('info').textContent = ''; $('schild').classList.remove('da'); this.kraft(0); }
  /** Der grosse Knopf im Minispiel. klein: was sonst passiert («brät weiter»), bereit: pulsiert */
  fertigKnopf(text, klein = '', bereit = false) { const b = $('fertig'), sig = text + klein + bereit; if (this.fertigSig === sig) return; this.fertigSig = sig; b.replaceChildren(E('span', '', text)); if (klein) b.append(E('small', '', klein)); b.classList.toggle('bereit', bereit); }
  hitzeRat(an) { if (this.ratAn === an) return; this.ratAn = an; $('hitze').classList.toggle('rat', an); }
  werkzeugSetzen(w) { this.m?.waehle?.(w); this.werkzeugZeigen(w); this.leiste(this.m?.leiste); }
  werkzeugZeigen(w) { for (const b of $('werkzeuge').children) b.setAttribute('aria-pressed', b.dataset.w === w); }
  leiste(l) { $('leiste').replaceChildren(...(l || []).map(([b, t]) => { const s = E('span'); s.innerHTML = BILD[this.touch && b === 'klick' ? 'finger' : b] || ''; s.append(t); return s; })); }
  info(text, html) { if (this.infoText === text) return; this.infoText = text; if (html) $('info').innerHTML = text; else $('info').textContent = text; }
  schildchen(p, text, art = '') { const s = $('schild'); s.className = p ? 'da ' + art : ''; if (p) { if (s.textContent !== text) s.textContent = text; s.style.transform = `translate(-50%, -100%) translate(${Math.max(120, Math.min(innerWidth - 120, p.x)).toFixed(0)}px, ${p.y.toFixed(0)}px)`; } }
  kraft(x) { $('kraft').classList.toggle('da', x > 0); $('kraft').firstChild.style.clipPath = `inset(0 ${100 - x * 100}% 0 0)`; }
  knopf(text, { halten }) { const b = $('zusatz'); b.hidden = false; b.className = 'gruen'; b.textContent = text; b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); halten(true); }; b.onpointerup = b.onpointercancel = () => halten(false); }
  hitze(s, fn) { const h = $('hitze'); h.hidden = false; h.replaceChildren(E('span', '', 'Hitze'), ...[1, 2, 3].map((i) => { const b = E('button'); b.innerHTML = BILD.flamme; b.firstChild.style.transform = `scale(${0.5 + i * 0.2})`; b.setAttribute('aria-label', ['klein', 'mittel', 'gross'][i - 1]); b.setAttribute('aria-pressed', i === s); b.onclick = () => this.hitzeSetzen(i); return b; })); this.hitzeFn = fn; }
  hitzeSetzen(i) { [...$('hitze').querySelectorAll('button')].forEach((b, n) => b.setAttribute('aria-pressed', n + 1 === i)); this.hitzeFn?.(i); }

  // ---------- Fenster ----------
  fenster(inhalt, durch = false, art = '') { const f = $('fenster'); this.fensterArt = art; if (art !== 'wahl') this.kartenE = null; f.hidden = false; f.className = durch ? 'durch' : ''; f.replaceChildren(inhalt); f.scrollTop = 0; return inhalt; }
  fensterZu() { $('fenster').hidden = true; $('fenster').replaceChildren(); this.frageBis = null; this.fensterArt = ''; }
  get offen() { return !$('fenster').hidden; }
  knopfE(klasse, text, fn) { const b = E('button', klasse, text); b.onclick = () => { this.ton.klang('klick'); fn(); }; return b; }

  frage(m, gast, antwort) {
    const k = E('div', 'karte papier frage'), b = E('div', 'balken'), i = E('i'), a = E('div', 'antworten'), nimm = (n) => { if (this.frageBis === null) return; this.fensterZu(); this.frageTaste = null; antwort(n); }; b.append(i);
    k.append(E('h2', '', `${gast}: «${m.text || 'Was ist denn DAS?'}»`), E('p', 'klein', m.entsetzt ? `${m.was}. ${gast} ist entsetzt: Der richtige Name rettet das nur noch mit viel Glück.` : `${m.zutat ? m.zutat + ': ' : ''}${m.was}. Welcher feine Name rettet das?`), a, b); m.namen.forEach((n, j) => { const q = E('button', 'creme'); q.append(E('kbd', '', String(j + 1)), E('span', '', n)); q.onclick = () => nimm(j); a.append(q); });
    this.fenster(k, true); this.frageBis = performance.now() + m.zeit * 1000; this.frageTaste = nimm; i.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: m.zeit * 1000, fill: 'forwards' });
  }
  schritt() { if (this.frageBis && performance.now() > this.frageBis) { this.fensterZu(); this.frageTaste = null; } }
  anleitung(los) {
    const k = E('div', 'karte papier'), s = E('div', 'schritte'); for (const [b, t] of [['teller', 'Bestellung aufnehmen'], ['messer', 'Schneiden, braten, kochen. Irgendwie.'], ['sauce', 'Anrichten: Pannen unter der Sauce verstecken'], ['gruen', 'Servieren, lächeln, lügen']]) { const d = E('div'), i = E('img'); i.src = this.bild(b); d.append(i, t); s.append(d); }
    k.append(E('h2', '', 'Der erste Abend'), E('p', '', 'Gestern hat die ganze Küchenmannschaft gekündigt. Heute bist du dran. Um 19 Uhr kommen die Gäste, und sie dürfen nichts merken: Es zählt nur, was sie sehen.'), s, E('p', 'klein', (this.touch ? (this.ichSicht ? 'Links laufen, rechts umsehen und die Knöpfe.' : 'Links laufen, rechts die Knöpfe.') : this.ichSicht ? 'Laufen mit WASD, umsehen mit der Maus, E oder Mausklick für alles Wichtige. Mit V schaust du von oben auf die Küche.' : 'Laufen mit WASD oder Pfeiltasten, E für alles Wichtige.') + ' Der goldene Pfeil zeigt, was als Nächstes sinnvoll ist.')); const r = E('div', 'reihe'); r.append(this.knopfE('gruen', 'An den Herd!', los)); k.append(r); this.fenster(k);
  }
  lobby(z, code, link, los) {
    document.body.classList.toggle('lobby', !!z); const sig = z ? Object.values(z.sp).map((s) => s.id + s.name + s.farbe + s.da).join() + code : ''; if (sig === this.lobbySig) return; this.lobbySig = sig; $('lobby')?.remove(); if (!z) return; const k = E('div', 'karte papier'); k.id = 'lobby'; const m = E('div', 'mannschaft'), l = Object.values(z.sp).filter((s) => s.da); for (let i = 0; i < MAX_SPIELER; i++) { const s = l[i], d = E('div', s ? '' : 'leer', s ? '' : 'frei'); if (s) { const im = E('img'); im.src = this.bild('koch' + s.farbe); d.append(im, E('span', '', s.name)); } m.append(d); }
    const c = this.knopfE('creme', 'Link kopieren', async () => { try { if (navigator.share && this.touch) await navigator.share({ title: 'Muncler Cuisine', text: 'Komm in die Küche! Es brennt.', url: link }); else { await navigator.clipboard.writeText(link); c.textContent = 'Kopiert!'; setTimeout(() => (c.textContent = 'Link kopieren'), 1500); } } catch { c.textContent = link; } });
    k.append(E('p', 'klein', 'Code für deine Freunde'), E('div', 'codefeld', code), c, m, E('p', 'klein', 'Bis alle da sind, könnt ihr euch schon mal herumwerfen.'), this.knopfE('gruen', l.length > 1 ? 'Türen auf!' : 'Alleine anfangen', los)); $('schirm').append(k);
  }
  /** Drei Karten: Was ist heute anders? Alle stimmen ab. fn(k): meine Stimme, Anzahl Karten = ganz normaler Abend */
  karten(z, ich, fn) {
    if (!z) { if (this.kartenE) { this.kartenE = null; this.frageTaste = null; this.fensterZu(); } return; }
    if (!this.kartenE || !this.kartenE.k.isConnected) {
      const k = E('div', 'wahlkarten'), l = E('div', 'reihe'), nimm = (n) => { if (this.kartenE?.fest || n > z.karten.length) return; this.ton.klang('karte'); fn(n); }, felder = z.karten.map((m, i) => { const b = E('button', 'motto'), im = E('img'); im.src = this.bild(mottoBild(m)); im.alt = ''; b.style.setProperty('--i', i); if (m.length > 1) { const zwei = E('img', 'zwei'); zwei.src = this.bild('m-' + m[1]); zwei.alt = ''; const d = E('div', 'beide'); d.append(im, zwei); b.append(d); } else b.append(im); b.append(E('h3', '', m.map((x) => MOTTOS[x].name).join(' + ')), E('p', '', m.map((x) => MOTTOS[x].text).join(' ')), E('em', '', `Die Gäste zahlen ${Math.round((m.reduce((a, x) => a * MOTTOS[x].lohn, 1) - 1) * 100)} % mehr`), E('div', 'stimmen')); if (!this.touch) b.prepend(E('kbd', '', String(i + 1))); b.onclick = () => nimm(i); l.append(b); return b; });
      const n = E('button', 'creme normal', 'Ein ganz normaler Abend, bitte'); n.append(E('div', 'stimmen')); n.onclick = () => nimm(z.karten.length); felder.push(n); const t = E('p', 'klein'); k.append(E('h2', '', `Abend ${z.abend}: Was ist heute anders?`), l, n, t); this.fenster(k, true, 'wahl'); this.kartenE = { k, felder, t, fest: false, sig: '' }; this.frageTaste = nimm; this.ton.klang('karte');
    }
    const K = this.kartenE, da = Object.values(z.sp).filter((s) => s.da), sig = JSON.stringify(z.stimmen) + z.gewaehlt + da.map((s) => s.id); if (K.sig === sig) return; K.sig = sig;
    K.felder.forEach((b, i) => { const w = b.querySelector('.stimmen'); w.replaceChildren(...da.filter((s) => z.stimmen[s.id] === i).map((s) => { const im = E('img'); im.src = this.bild('koch' + s.farbe); im.alt = s.name; return im; })); b.setAttribute('aria-pressed', z.stimmen[ich] === i); });
    const fehlt = da.filter((s) => !(s.id in z.stimmen)); K.t.textContent = da.length < 2 ? '' : z.gewaehlt !== null ? '' : fehlt.length === da.length ? 'Alle stimmen ab. Bei Gleichstand entscheidet das Los.' : `Es fehlt noch: ${fehlt.map((s) => s.name).join(', ')}`;
    if (z.gewaehlt !== null && !K.fest) {      // entschieden: Bei Gleichstand wandert das Licht zuerst ein paar Mal hin und her
      K.fest = true; const n = {}; for (const x of Object.values(z.stimmen)) n[x] = (n[x] || 0) + 1; const meist = Math.max(...Object.values(n)), vorne = Object.keys(n).filter((x) => n[x] === meist).map(Number), ende = () => { K.felder.forEach((b, i) => { b.classList.remove('licht'); b.classList.add(i === z.gewaehlt ? 'gewonnen' : 'verloren'); }); this.ton.klang('ding'); };
      if (vorne.length < 2) ende(); else { this.ton.klang('trommel'); const mal = 9 + ((vorne.indexOf(z.gewaehlt) - 9) % vorne.length + vorne.length) % vorne.length; for (let i = 0; i <= mal; i++) setTimeout(() => { K.felder.forEach((b, j) => b.classList.toggle('licht', j === vorne[i % vorne.length])); if (i === mal) ende(); }, 70 * i + 6 * i * i); }
    }
  }
  /** Ende des Abends. o: { weiter, menue, rekord: gerade gebrochen, bester: bisheriger Rekord, sammlung: { mein: mein Titel, neu, da: alle, die ich schon hatte } } */
  /** Der Küchenladen in der Zeitung: was es gibt, was es kostet und was schon in der Küche steht. Gekauft wird aus der gemeinsamen Kasse */
  ladenBauen() {
    const o = this.ladenO, z = o.z, kopf = E('div', 'ladenkopf'), l = E('div', 'geraete'); kopf.append(E('b', '', 'Küchenladen'), E('span', '', `In der Kasse: ${geld(z.kasse)}`));
    for (const [id, G] of Object.entries(GERAETE)) {
      if (!regeln(z.ort).laden.includes(id)) continue; const hat = z.besitz.includes(id), reicht = z.kasse >= G.preis, d = E('div', 'geraet' + (hat ? ' da' : '')), im = E('img'), t = E('div'); im.src = this.bild(id); im.alt = ''; t.append(E('b', '', G.name), E('span', '', G.text), E('i', '', G.macke)); if (G.bringt) t.append(E('em', '', `Bringt «${GERICHTE[G.bringt].name}» auf die Karte.`));
      const k = hat ? E('i', 'stempel', 'Steht in der Küche') : this.knopfE(reicht ? 'gruen' : 'creme', reicht ? `Kaufen · ${geld(G.preis)}` : `${geld(G.preis)} · es fehlen noch ${geld(G.preis - z.kasse)}`, () => o.kaufen(id)); if (!hat && !reicht) k.disabled = true; d.append(im, t, k); l.append(d);
    }
    this.ladenE.replaceChildren(kopf, l);
  }
  ladenNeu(z) { if (this.ladenE?.isConnected && this.ladenO) { this.ladenO.z = z; this.ladenBauen(); } }
  zeitung(e, o) {
    const k = E('div', 'zeitung'), h = E('header'), kl = E('small'); kl.append(E('span', '', 'Seit 1897'), E('span', '', `Ausgabe Nr. ${e.abend}`), E('span', '', 'Fr. 2.50')); h.append(E('b', '', e.ort && e.ort !== FINALE ? datenVon(e.ort).ZEILEN.zeitung : 'Le Muncler Matin'), kl); const s = E('div'); s.style.cssText = 'display:flex;justify-content:center;gap:4px;transform:scale(1.35);margin:4px 0'; s.innerHTML = [0, 1, 2, 3, 4].map((i) => stern(Math.max(0, Math.min(2, e.sterne - i * 2)))).join('');
    const zahlen = E('div', 'zahlen'); for (const [n, t] of [[geld(e.geld), 'Einnahmen'], [e.bedient, 'Gäste satt'], [e.gegangen, 'davongelaufen'], regeln(e.ort).wuensche ? [e.erfuellt, 'Wünsche erfüllt'] : [e.car || 0, 'aus dem Car satt'], [e.vertuscht, 'Pannen vertuscht'], [e.entdeckt, 'Pannen entdeckt'], [e.braende, 'Brände']]) { const d = E('div'); d.append(E('b', '', String(n)), t); zahlen.append(d); }
    if (e.fest) [[1, e.fest.happen, 'Häppchen gereicht'], [2, e.fest.torte, 'Tortenstücke verteilt'], [3, e.fest.ohne, 'gehen leer aus'], [6, e.fest.boden, 'am Boden gelandet']].forEach(([i, n, t]) => zahlen.children[i].replaceChildren(E('b', '', String(n)), t));      // Hochzeit am See: Dort zählt anderes als Teller und Brände
    const rek = E('div', 'titelliste'); for (const t of e.titel || []) { const d = E('div'), im = E('img'), x = E('div'); im.src = this.bild('koch' + t.farbe); x.append(E('small', '', t.name), E('b', '', TITEL[t.id].titel), E('span', '', TITEL[t.id].text(t.n))); d.append(im, x); if (o.sammlung?.neu && t === o.sammlung.mein) d.append(E('i', 'stempel', 'Neu!')); rek.append(d); }
    const S = o.sammlung, alle = Object.keys(TITEL), fehlt = S ? alle.filter((x) => !S.da.includes(x)).sort(() => Math.random() - 0.5).slice(0, 2).map((x) => `«${TITEL[x].titel}»`) : [], zieht = !e.zu && e.weiter ? ORTE[e.weiter] : null, folgt = LEITER[LEITER.indexOf(ORTE[e.ort]) + 1], morgen = e.zu ? '' : zieht ? ORTE[e.ort].abschied + (folgt && folgt !== zieht ? ` (Die Stationen dazwischen werden noch gebaut: Vorerst geht es direkt ins ${zieht.name}.)` : '') : vorschau(e.abend + 1, e.ort);
    const sam = S ? E('p', 'sammlung', fehlt.length ? `Deine Titelsammlung: ${S.da.length} von ${alle.length}. Dir fehlt zum Beispiel noch ${fehlt.join(' und ')}.` : `Deine Titelsammlung ist komplett: alle ${alle.length}! Die goldene Ente verneigt sich.`) : null;
    const al = E('div', 'album'); for (const a of e.album.slice().sort((x, y) => x.note - (x.wunsch ? 4 : 0) - y.note + (y.wunsch ? 4 : 0)).slice(0, 10)) { const f = E('figure'), im = E('img'); im.src = tellerFoto(this.welt, a.teller); f.append(im, E('figcaption', '', GERICHTE[a.gericht].name)); if (a.wunsch) f.append(E('em', a.erfuellt ? 'wunsch' : 'wunsch nicht', `Wunsch: ${datenVon(e.ort || FINALE).WUENSCHE[a.wunsch]?.kurz || 'etwas Besonderes'}`)); const offen = a.makel.filter((m) => m.sichtbar && !m.wunsch), zu = a.makel.filter((m) => !m.sichtbar); if (offen.length) f.append(E('em', '', offen.map(nenne).join(', '))); if (zu.length) f.append(E('em', 'vert', 'unter der Sauce: ' + zu.map(nenne).join(', '))); al.append(f); }
    const r = E('div', 'reihe'); r.append(this.knopfE('gruen', e.zu ? 'Nochmals versuchen' : zieht ? `Weiter: ${zieht.name}` : `${abendName(e.ort, e.abend + 1)} beginnen`, o.weiter), this.knopfE('creme', 'Zum Menü', o.menue)); if (o.rekord) zahlen.firstChild.append(E('i', 'stempel', 'Neuer Rekord!')); else if (o.bester) zahlen.firstChild.append(E('i', 'bester', `Rekord: ${geld(o.bester)}`));
    if (morgen) { const m = E('p', 'morgen'); m.append(E('b', '', zieht ? 'Und dann: ' : 'Morgen: '), morgen); r.prepend(m); } const laden = o.laden ? E('div', 'laden') : null; if (laden) { this.ladenE = laden; this.ladenO = o.laden; this.ladenBauen(); }
    k.append(h, E('h2', '', e.zeile), s, zahlen, ...(laden ? [laden] : []), ...(rek.children.length ? [rek] : []), ...(sam ? [sam] : []), al, r); this.fenster(k);
  }
  menue(o) {
    const k = E('div', 'karte papier'), g = E('div', 'regler'), regler = (t, w, fn) => { const i = E('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = w * 100; i.oninput = () => fn(i.value / 100); g.append(E('span', '', t), i); }, haken = (t, w, fn) => { const i = E('input'); i.type = 'checkbox'; i.checked = w; i.onchange = () => fn(i.checked); g.append(E('span', '', t), i); };
    regler('Musik', o.werte.musik, (x) => o.setze('musik', x)); regler('Geräusche', o.werte.effekte, (x) => o.setze('effekte', x)); haken('Hinweise zeigen', o.werte.hinweise, (x) => o.setze('hinweise', x)); haken(this.touch ? 'Ich-Sicht' : 'Ich-Sicht (Taste V)', o.werte.sicht === 'ich', (x) => o.setze('sicht', x ? 'ich' : 'oben')); regler(this.touch ? 'Blick-Tempo' : 'Maus-Tempo', o.werte.maus, (x) => o.setze('maus', x)); const r = E('div', 'reihe'); r.append(this.knopfE('gruen', 'Weiter kochen', o.weiter), this.knopfE('creme', 'Küche verlassen', o.menue)); k.append(E('h2', '', o.code ? `Küche ${o.code}` : 'Kurze Pause'), g, r); this.frageTaste = null; this.fenster(k, false, 'menue');
  }
  rufliste(fn) { const k = E('div', 'karte papier frage'), a = E('div', 'antworten'); RUFE.forEach((t, i) => { const b = E('button', 'creme'); b.append(E('kbd', '', String(i + 1)), E('span', '', t)); b.onclick = () => { this.fensterZu(); this.frageTaste = null; fn(i); }; a.append(b); }); k.append(a); this.fenster(k, true); this.frageTaste = (n) => { if (RUFE[n]) { this.fensterZu(); this.frageTaste = null; fn(n); } }; }
  verbindung(text) { let v = $('verbindung'); if (!text) { v?.remove(); return; } if (!v) { v = E('div', 'meldung schlecht'); v.id = 'verbindung'; v.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);animation:none;z-index:9;font-size:20px'; document.body.append(v); } v.textContent = text; }
}
export { $, E, BILD, FARBEN, RAUM, koerper };
