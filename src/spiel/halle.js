// Die Anzeige in der Lagerhalle (Version 17): links oben der nächste Einsatz mit dem Wagen, rechts die Mannschaft mit dem Code, dazu zwei Fenster:
// die Ladeliste (Katalog: kaufen, mitnehmen, zurücklegen, ohne zu laufen) und die Einsatztafel (acht Postkarten, wer weiter will, zahlt dort: anzahlung.js). Die Regeln stehen in gemeinsam/lager.js,
// was man in der Halle selbst sieht, in orte/lager/buehne.js. Alle sehen dasselbe: Jedes Fenster zeichnet sich neu, sobald jemand etwas ändert.
import { $, E, BILD, abendName, geld, stern } from './oberflaeche.js';
import { FARBEN, GERAETE, GERICHTE, MAX_SPIELER, WIRTE } from '../gemeinsam/daten.js';
import { LEITER, ORTE, stufe, kulisse } from '../gemeinsam/orte/index.js';
import { PROBEN } from '../gemeinsam/proben/index.js';
import { FAECHER, FACH_VON } from '../gemeinsam/orte/lager.js';
import { HALLE, aufPlatz, eingestiegen, freierPlatz, geladen, lagerHinweis, passtHin, plaetze, traegtWer, zahlbar } from '../gemeinsam/lager.js';
import { UMRISS } from './orte/lager/umrisse.js';
import { franken, gehoert, preis, sparziel } from '../gemeinsam/anzahlung.js';
import { lockt } from '../gemeinsam/luxus.js';
import { gross, kurz, sparReihe, stempel, zettel } from './anzahlung.js';

// ---------- Was auch die Bühne braucht ----------
/** Wie weit man selbst schon ist. stufen: alle Abende der Laufbahn, die man wählen darf, sterne: { Abend: beste Wertung in halben Sternen }, offen: Zum Ausprobieren sind alle Orte wählbar */
let reise = () => ({ stufen: [1], sterne: {}, offen: false });
export const reiseVon = (fn) => { reise = fn; };
/** Wer da ist, und ob er bereit ist (Knopf gedrückt oder eingestiegen). weg: Die Verbindung ist abgerissen, er kommt wohl gleich zurück. Wo jemand gerade steht, weiss nur der Stand (orte), nicht der Zustand */
export const mannschaft = (stand, ich) => Object.values(stand.z.sp).map((s) => {
  const o = stand.orte.sp.get(s.id), p = s.id === ich?.id && !ich.fremd ? ich : o ? stand.ort(o) : s, drin = eingestiegen({ raum: 'k', x: p.x, z: p.z }); return { id: s.id, name: s.name, farbe: s.farbe, hand: s.hand, weg: !s.da, laedt: !!stand.z.laedt?.[s.id], drin, bereit: drin || !!stand.z.bereit?.[s.id] };
});
/** Die Postkarte eines Orts: ein Feld aus dem einen Bild mit allen acht */
export function postkarte(ort, klasse = '') { const i = LEITER.findIndex((o) => o.id === kulisse(ort)), e = E('i', 'postkarte ' + klasse); e.style.backgroundImage = 'url(/postkarten.webp)'; e.style.backgroundPosition = `${((i % 4) / 3) * 100}% ${i < 4 ? 0 : 100}%`; return e; }

const umriss = (nr) => { const e = E('i', 'umriss'); e.innerHTML = `<svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${UMRISS[nr]}"/></svg>`; return e; };
const note = (n) => `${Math.floor(n / 2) || (n % 2 ? '' : 0)}${n % 2 ? '½' : ''}`, RUHE = 12;      // so viele Schritte zu 0,2 Sekunden nach dem Zahlen gilt die Taste B nicht. Gezählt wird, was man gesehen hat, nicht die Uhr: Auf einem langsamen Rechner dauert ein Bild auch einmal drei Sekunden, und dann steht der Stempel noch gar nicht da

export class Halle {
  /** o: { sende(m), los(): Schicht starten oder bereit sein, link(): Adresse für Freunde } */
  constructor(ui, o) { Object.assign(this, { ui, ...o, sig: '', z: null, frage: null, war: null, neu: null, zahlt: false, ruhe: 0, dank: null }); }      // war: wie voll der Balken der Anzahlung zuletzt war, neu: welcher Ort eben bezahlt wurde, ruhe: so viele Schritte lang zahlt B nichts mehr, dank: die Ansage dazu, sobald kein Fenster mehr offen ist
  get fenster() { return ['lade', 'tafel', 'kundschaft'].includes(this.ui.fensterArt) ? this.ui.fensterArt : null; }
  /** Alle 0,2 Sekunden. stand: null, wenn man nicht in der Halle ist. code: der Code der Küche, allein null */
  schritt(stand, ich, code) {
    const z = stand?.z?.ort === HALLE && stand.z.phase === 'warten' ? stand.z : null; document.body.classList.toggle('halle', !!z);
    if (!z) { this.dank = null; this.ruhe = 0; if (!this.z) return; this.z = null; this.sig = ''; $('einsatz')?.remove(); $('team')?.remove(); $('kd-stapel')?.remove(); if (this.fenster) this.ui.fensterZu(); return; }
    if (this.ruhe) this.ruhe--; if (this.dank && !this.ui.offen) { this.dank(); this.dank = null; }
    const l = mannschaft(stand, ich), sig = JSON.stringify([innerWidth, z.ziel, z.stufe, z.abend, z.lager, z.kasse, z.besitz, z.bezahlt, z.ab, code, l.map((s) => [s.id, s.name, s.farbe, s.drin, s.bereit, s.weg, s.laedt, s.hand?.was || 0])]); this.z = z; if (sig === this.sig) return;
    this.sig = sig; Object.assign(this, { leute: l, ich: l.find((s) => s.id === ich.id) || l[0], code }); this.einsatz(); this.team(); this.stapel(); this.masse(); if (this.fenster) this[this.fenster](true);
  }
  /** Auf dem Handy liegt alles untereinander, und der Einsatz ist je nach Lage verschieden hoch: Wo er aufhört und wo die Mannschaft darunter aufhört, braucht der Stil (spiel.css) */
  masse() { const S = document.body.style, unten = (id) => Math.round($(id)?.getBoundingClientRect().bottom || 0), e = unten('einsatz'); S.setProperty('--einsatz', `${e}px`); S.setProperty('--team', `${Math.max(e, unten('team'))}px`); }
  /** Ein Knopf mit seiner Taste */
  knopf(klasse, text, taste, fn) { const b = this.ui.knopfE(klasse, text, fn); if (taste && !this.ui.touch) b.append(E('kbd', '', taste)); return b; }
  /** Der grosse Knopf: allein geht es los, mit andern sagt man, dass man bereit ist */
  losKnopf() {
    const z = this.z, viele = this.leute.length > 1; if (z.ab) return E('b', 'abfahrt', `Abfahrt in ${z.ab} …`); if (!viele) return this.knopf('gold', 'Schicht starten', '⏎', this.los);
    return this.ich.drin ? E('b', 'abfahrt', 'Eingestiegen') : this.ich.bereit ? this.knopf('creme', 'Doch noch nicht', '⏎', this.los) : this.knopf('gold', 'Ich bin bereit', '⏎', this.los);
  }
  /** Auf wen der Wagen noch wartet. Sind alle bereit, und jemandes Browser holt den nächsten Ort noch, wartet er auch darauf */
  fehlt() {
    const w = this.leute.filter((s) => !s.bereit || s.laedt), l = w.map((s) => (s.id === this.ich.id ? 'du' : s.name) + (s.weg ? ' (kurz weg)' : s.bereit ? ' (lädt noch)' : ''));
    return this.leute.length < 2 || !l.length ? '' : l.length === 1 && w[0].id === this.ich.id ? (w[0].bereit ? 'Gleich geht es los: Bei dir lädt der Ort noch' : 'Nur du fehlst noch') : `Es ${l.length > 1 ? 'fehlen' : 'fehlt'} noch: ${l.join(', ')}`;
  }
  zielName() { return ORTE[this.z.gastOrt || this.z.ziel].name; }

  // ---------- Links oben: der nächste Einsatz ----------
  einsatz() {
    const z = this.z, k = E('div'), ziel = E('button', 'ziel'), t = E('span'), wagen = E('div', 'wagen'), unten = E('div', 'reihe'); k.id = 'einsatz'; ziel.type = 'button'; ziel.title = 'Zur Einsatztafel';
    t.append(E('small', '', 'Nächster Einsatz'), E('b', '', this.zielName()), E('em', '', abendName(z.ziel, z.abend))); ziel.append(postkarte(z.ziel), t); ziel.onclick = () => { this.ui.ton.klang('karte'); this.tafel(); };
    for (let i = 0; i < 3; i++) { const g = aufPlatz(z, i), b = E('button', 'platz' + (g ? ' voll' : '')); b.type = 'button'; b.title = g ? GERAETE[g].name : 'Hier ist noch Platz'; if (g) { const im = E('img'); im.src = this.ui.bild(g); im.alt = GERAETE[g].name; b.append(im); } b.append(E('i', '', String(i + 1))); b.onclick = () => { this.ui.ton.klang('klick'); this.lade(); }; wagen.append(b); }
    const liste = this.knopf('creme klein', 'Ladeliste', 'L', () => this.lade()); wagen.append(liste); unten.append(E('span', 'kasse', geld(z.kasse)), this.losKnopf()); k.append(ziel, ...this.sparen(), wagen, unten); { const f = this.fehlt(); if (f) k.append(E('p', 'fehlt', f)); }
    const alt = $('einsatz'); if (alt) alt.replaceWith(k); else $('schirm').append(k);
  }
  /** Worauf gespart wird: ein Balken, und sobald das Geld reicht, der goldene Knopf. Steht ein Versuch bevor, bleibt es beim Balken: Auch der goldene Pfeil drängt dann nicht weiter. Und solange der Pfeil etwas anderes rät, leuchtet der Knopf ruhig (az-ruhig) */
  sparen() {
    const Z = sparziel(this.z), karte = Z && postkarte(Z.ort, 'az-klein'), war = this.war?.ort === Z?.ort ? this.war?.voll : undefined; if (!Z) return []; this.war = { ort: Z.ort, voll: Z.hat / Z.preis };
    if (!zahlbar(this.z)) { const b = sparReihe(Z, karte, war); b.onclick = () => { this.ui.ton.klang('karte'); this.tafel(); this.zeige(Z.ort); }; return [b]; } const b = this.knopf('gold az-zahlen', '', 'B', () => this.reicht() && this.anzahlen(Z.ort)), t = E('span', '', `${kurz(Z.ort)} anzahlen`); t.append(E('small', '', `${franken(Z.preis)} Franken`)); b.prepend(karte, t); const s = this.z.sp[this.ich?.id]; if (!s || this.ich.bereit || lagerHinweis(this.z, s)?.ort !== Z.ort) b.classList.add('az-ruhig'); return [b];
  }
  /** Reicht die Kasse für den nächsten Ort? Hat eben jemand bezahlt, heisst es kurz nein: Wer im selben Moment auch drückt (oder noch einmal), meinte diesen Ort und nicht den übernächsten */
  reicht() { return !!this.z && !this.ruhe && !!zahlbar(this.z); }
  /** Die Karte dieses Orts an der offenen Tafel ins Bild holen (auf dem Handy hängen sie untereinander) */
  zeige(ort, block = 'center') { $('fenster').querySelector(`.post[data-ort="${ort}"]`)?.scrollIntoView({ block }); }
  /** Zahlen: Zuerst geht die Tafel auf, dann knallt der Stempel vor den Augen auf die Karte */
  anzahlen(ort = sparziel(this.z)?.ort) {
    if (!this.z || !ort || this.zahlt) return; if (this.z.ab) { this.ui.ruf('Der Wagen fährt schon an'); return; } const offen = this.fenster === 'tafel'; if (!offen) { this.ui.ton.klang('karte'); this.tafel(); } this.zeige(ort);
    this.zahlt = true; setTimeout(() => { this.zahlt = false; this.ruhe = RUHE; this.sende({ t: 'anzahlen', ort }); }, offen ? 0 : 600);
  }
  /** Bezahlt! Alle in der Halle feiern kurz mit: Kasse, Tusch, der Dank des Verpächters, und an der offenen Tafel der Stempel. Wer gerade die Ladeliste oder das Menü offen hat, liest es, sobald er es schliesst: Dahinter sähe er nichts. wer: wer bezahlt hat, wenn es ein anderer war */
  angezahlt(ort, wer) {
    const { ui } = this, W = WIRTE[ort], spaeter = ui.offen && this.fenster !== 'tafel', sag = () => { if (wer) ui.meldung(`${wer} zahlt ${franken(preis(ort))} Franken.`, 'gut'); }; this.ruhe = RUHE; ui.ton.klang('kasse'); if (!spaeter) sag();
    setTimeout(() => {      // der neue Stand kommt erst kurz nach dem Ereignis
      if (!this.z) return; this.ruhe = RUHE; const neu = (this.neu = { ort, wer, seit: performance.now() }); setTimeout(() => { if (this.neu === neu) { this.neu = null; this.sig = ''; } }, 8000); if (this.fenster === 'tafel') { this.tafel(true); this.zeige(ort, 'nearest'); ui.ton.klang('plumps'); } else this.dank = () => { if (spaeter) sag(); const p = E('i', 'az-karte'); p.append(postkarte(ort), ...stempel(-0.45)); ui.ansageText(`${gross(W.der)} gehört euch!`, `${W.name}: «${W.danke}»`, 7, p); setTimeout(() => ui.ton.klang('plumps'), 700); };      // Den Stempel sehen alle und nicht nur, wer gedrückt hat setTimeout(() => ui.ton.klang('tusch'), 260);
    }, 300);
  }
  // ---------- Rechts oben: die Mannschaft ----------
  team() {
    if (!this.code) { $('team')?.remove(); return; } const k = E('div', 'papier'), l = E('div', 'leute'); k.id = 'team';
    if (this.leute.length < MAX_SPIELER) { const link = this.link(), c = this.ui.knopfE('creme klein', 'Link kopieren', async () => { try { if (navigator.share && this.ui.touch) await navigator.share({ title: 'Muncler Cuisine', text: 'Komm in die Küche! Es brennt.', url: link }); else { await navigator.clipboard.writeText(link); c.textContent = 'Kopiert!'; setTimeout(() => (c.textContent = 'Link kopieren'), 1500); } } catch { c.textContent = link; } }), o = E('div', 'einladen'); o.append(E('small', '', 'Code für deine Freunde'), E('b', '', this.code), c); k.append(o); }
    for (let i = 0; i < MAX_SPIELER; i++) l.append(this.kopf(this.leute[i])); k.append(l); const alt = $('team'); if (alt) alt.replaceWith(k); else $('eck').append(k);
  }
  /** Unsere Kundschaft (kundschaft.js): rechts oben das letzte Bild, dahinter das ganze Album */
  stapel() { $('kd-stapel')?.remove(); const b = this.ui.welt.kundschaft.knopf(() => { this.ui.ton.klang('karte'); this.kundschaft(); }, this.ui.touch ? '' : 'K'); if (b) { b.id = 'kd-stapel'; $('eck').append(b); } }
  kundschaft(nochmals) { if (this.z) this.auf(this.ui.welt.kundschaft.karte(this.z, this.zu()), 'kundschaft', nochmals); }
  /** Ein Koch mit Namen, dazu ein Haken, sobald er bereit ist */
  kopf(s) { const d = E('div', s ? (s.weg ? 'da weg' : s.bereit ? 'da bereit' : 'da') : 'frei'); if (!s) { d.append(E('u', '', '+'), E('span', '', 'frei')); return d; } const im = E('img'), u = E('u'); im.src = this.ui.bild('koch' + s.farbe); im.alt = ''; d.style.setProperty('--f', '#' + FARBEN[s.farbe].schuerze.toString(16).padStart(6, '0')); if (s.bereit) u.innerHTML = BILD.haken; else u.textContent = '…'; d.append(im, u, E('span', '', s.name)); return d; }

  // ---------- Fenster ----------
  auf(k, art, nochmals) { document.activeElement?.blur?.(); const f = $('fenster'), oben = nochmals ? f.scrollTop : 0; if (nochmals) k.style.animation = 'none'; else this.frage = null; this.ui.fenster(k, false, art); f.scrollTop = oben; }
  zu() { return this.ui.knopfE('gruen', 'Zurück in die Halle', () => this.ui.fensterZu()); }
  /** Die Ladeliste ist auch der Katalog: jedes Gerät mit seinem Fach, was es kann, wo es steht, und was man damit tun kann */
  lade(nochmals) {
    if (!this.z) return; const z = this.z, n = plaetze(z.ziel), voll = freierPlatz(z) < 0, k = E('div', 'karte papier ladeliste'), kopf = E('header'), t = E('div'), l = E('div', 'postenliste'); t.append(E('h2', '', 'Ladeliste'), E('p', 'klein', `${this.zielName()}: ${geladen(z).length} von ${n} Plätzen belegt`)); kopf.append(postkarte(z.ziel), t, E('b', 'kasse', geld(z.kasse)));
    for (const f of FAECHER.filter((x) => x.geraet).sort((a, b) => passtHin(z, b.geraet) - passtHin(z, a.geraet) || !!GERAETE[b.geraet].lohnt - !!GERAETE[a.geraet].lohnt)) l.append(this.zeile(f, voll));      // zuerst, was hierher passt, und davon zuerst, was mehr einbringt, als es kostet
    const bald = E('div', 'bald'); for (const f of FAECHER.filter((x) => x.text)) { const d = E('div'), s = E('span'); s.append(E('b', '', f.name), E('em', '', f.macke)); d.append(umriss(f.nr), s); d.title = f.text; bald.append(d); }
    k.append(kopf, l, E('h3', '', 'Schon ausgemessen, noch nicht lieferbar'), bald, this.zu()); this.auf(k, 'lade', nochmals);
  }
  zeile(f, voll) {
    const z = this.z, g = f.geraet, G = GERAETE[g], hat = z.besitz.includes(g), wo = z.lager[g], drauf = Number.isInteger(wo), passt = passtHin(z, g), wer = traegtWer(z, g), d = E('div', 'posten' + (drauf ? ' dabei' : '') + (hat ? ' da' : '') + (passt ? '' : ' passtNicht')), im = E('img'), t = E('div'), r = E('div', 'tun');
    im.src = this.ui.bild(g); im.alt = ''; t.append(E('b', '', G.name), E('span', '', G.text), E('i', '', G.macke)); if (G.bringt) t.append(E('em', '', `Bringt «${GERICHTE[G.bringt].name}» auf die Karte.`)); const L = passt ? lockt(z.ziel, g) : null; if (L) t.append(E('em', '', L.sagt || `Aus «${L.name}» für ${L.preis} wird «${L.als}» für bis zu ${L.bis}. Und dann wird erst gefeilscht.`));
    const sagt = (x) => E('small', '', x), nimm = (an, was = g) => this.sende({ t: 'laden', was, an });
    if (!hat) { const reicht = z.kasse >= G.preis, b = this.ui.knopfE(reicht ? 'gruen' : 'creme', reicht ? `Kaufen · ${geld(G.preis)}` : geld(G.preis), () => this.sende({ t: 'kaufen', was: g })); b.disabled = !reicht; r.append(b); if (!reicht) r.append(sagt(`Es fehlen noch ${geld(G.preis - z.kasse)}`)); else if (!passt) r.append(sagt('Heute kein Platz in dieser Küche')); }
    else if (drauf) r.append(E('u', 'nummer', String(wo + 1)), this.ui.knopfE('creme', 'Zurücklegen', () => nimm(false)));
    else if (wer && wer.id !== this.ich.id) r.append(sagt(`${wer.name} trägt es gerade`));
    else if (!passt) r.append(sagt('Heute kein Platz in dieser Küche'));
    else if (voll && this.frage === g) { r.append(sagt('Was bleibt dafür hier?')); for (const x of geladen(z)) r.append(this.ui.knopfE('creme klein', GERAETE[x].name, () => { this.frage = null; nimm(false, x); nimm(true); })); }      // Der Wagen ist voll: zuerst sagen, was dafür dableibt
    else r.append(this.ui.knopfE('gruen', voll ? 'Tauschen' : 'Mitnehmen', () => { if (!voll) return nimm(true); this.frage = g; this.lade(true); }), ...(wer ? [sagt('Du trägst es gerade')] : wo === 'fach' ? [] : [sagt('Liegt am Boden')]));
    const nr = E('u', 'fach', f.nr); d.append(nr, im, t, r); return d;
  }
  /** Die Versuchsküche: Versuche zum Ausprobieren, sie zählen nicht zur Laufbahn (gemeinsam/proben/) */
  versuche() {
    if (!PROBEN.length) return []; const z = this.z, k = E('div', 'versuche'); k.append(E('small', '', 'Versuchsküche · zum Ausprobieren, zählt nicht'));
    for (const o of PROBEN) { const b = this.ui.knopfE('versuch' + (z.ziel === o.id ? ' an' : ''), '', () => this.sende({ t: 'ziel', ort: o.id, abend: 1 })); b.append(E('b', '', o.name), E('span', '', o.kurz || o.art)); k.append(b); } return [k];
  }
  /** Die Einsatztafel: wohin es geht, wer noch fehlt, und wo man schon war */
  tafel(nochmals) {
    if (!this.z) return; const z = this.z, R = reise(), k = E('div', 'karte einsatztafel'), kopf = E('header'), t = E('div'), m = E('div', 'leute'), raster = E('div', 'postkarten'), dran = sparziel(z)?.ort, nr = LEITER.findIndex((o) => o.id === z.ziel), da = this.leute.filter((s) => s.bereit).length;
    t.append(E('small', '', ORTE[z.ziel].probe ? 'Nächster Einsatz · Versuchsküche' : `Nächster Einsatz · ${String(nr + 1).padStart(2, '0')} von ${String(LEITER.length).padStart(2, '0')}`), E('h2', '', this.zielName()), E('p', '', `${ORTE[z.ziel].art} · ${abendName(z.ziel, z.abend)} · ${geladen(z).length ? `${geladen(z).length} ${geladen(z).length > 1 ? 'Geräte' : 'Gerät'} geladen` : 'nichts geladen'}`));
    if (this.leute.length > 1) { for (const s of this.leute) m.append(this.kopf(s)); m.prepend(E('small', '', `Team · ${da} von ${this.leute.length} bereit`)); } const kasse = E('div', 'az-stand'); kasse.append(E('small', '', 'In der Kasse'), E('b', '', `${franken(z.kasse)} Franken`)); kopf.append(t, m, kasse);
    LEITER.forEach((o, i) => {
      const unser = gehoert(z, o.id), neu = this.neu?.ort === o.id && unser ? (performance.now() - this.neu.seit) / 1000 : null, stufen = R.stufen.filter((n) => stufe(n).ort === o.id).slice(-4), d = E('div', 'post' + (o.id === z.ziel ? ' jetzt' : '') + (unser ? '' : ' az-fremd') + (o.id === dran ? ' az-dran' : '')), s = E('div', 'schichten'); d.dataset.ort = o.id; d.append(postkarte(o.id));
      const n = E('b', '', o.name); n.prepend(E('small', '', String(i + 1).padStart(2, '0'))); d.append(n, ...(unser ? stempel(neu) : []), ...(unser && neu === null ? [] : [zettel(o.id, z, this.ui, () => this.anzahlen(o.id), unser && { wer: this.neu.wer })]));
      for (const x of stufen) { const a = z.stufe === x ? z.abend : stufe(x).abend, b = this.ui.knopfE(z.stufe === x ? 'an' : '', String(a), () => this.sende({ t: 'ziel', stufe: x, abend: a })); b.title = abendName(o.id, a); if (R.sterne[x] !== undefined) { b.insertAdjacentHTML('beforeend', stern(2)); b.append(E('i', '', note(R.sterne[x]))); } s.append(b); } if (stufen.length) d.append(s); raster.append(d);
    });
    const unten = E('div', 'reihe'); unten.append(this.losKnopf(), this.zu()); const f = this.fehlt(); k.append(kopf, ...this.versuche(), raster, ...(R.offen && dran ? [E('p', 'klein', 'Zum Ausprobieren kann man im Moment auch dort kochen, wo noch nicht bezahlt ist: einfach einen Abend antippen.')] : []), ...(f ? [E('p', 'klein', f)] : []), unten); this.auf(k, 'tafel', nochmals);
  }
}
