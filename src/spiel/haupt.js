// Hier läuft alles zusammen: Laden, Menü, eigene Figur, Minispiele, Ereignisse.
import { koerper } from '../gemeinsam/form.js';
import { Welt } from './welt.js';
import { Stand, Allein, Zusammen } from './netz.js';
import { Oberflaeche, TASTEN, $, wunschText, woGast, nrGast, abendName } from './oberflaeche.js';
import { Abend } from './abend.js';
import { Eingabe } from './eingabe.js';
import { Ton } from './ton.js';
import { Titelszene, TITELORT } from './titelszene.js';
import { miniFuer } from './minispiele.js';
import { Haubenmini } from './haubenbild.js';
import { unterHaube } from '../gemeinsam/haube.js';
import { aufTabletts } from './essen.js';
import { ladePhysik, physikDa, physikUeben, setzenNebenan, setzerStarten } from './physik.js';
import { STATIONEN, RAUM, freihalten, vorTuer, hinterTuer, nebenTuer, PFANNEN, PLAN, amOrt } from '../gemeinsam/grundriss.js';
import { LEITER, ORTE, FINALE, stufe as stufeVon, naechsteStufe, regeln, hier, datenVon, kulisse } from '../gemeinsam/orte/index.js';
import { steht } from '../gemeinsam/aktionen.js';
import { FARBEN, RUFE, MAKEL, HERD, MOTTOS, KARTEN, STREICH, GERAETE, GERICHTE, ZUTATEN, WIRTE, ANZAHLUNG, FLINK } from '../gemeinsam/daten.js';
import { bestesZiel, packbar, plagbar, ortVon } from '../gemeinsam/aktionen.js';
import { Streiche, STREICHTEXT, ERWISCHT, STREICHKLANG } from './streiche.js';
import { HALTEN } from './haende.js';
import { FLINKKLANG, vorrat } from './flink.js';
import { ladeSammlung, sammlungDa } from './edel/dinge.js';
import { laubDa } from './laub.js';
import { ladeFlaeche } from './flaechen.js';
import { auspackerStarten } from './nebenan.js';
import { hinweis, aufgaben } from '../gemeinsam/hinweis.js';
import { heuteAuch, hummerDaheim, taugt } from '../gemeinsam/luxus.js';
import { HALLE, einsatz } from '../gemeinsam/lager.js';
import { danach, eigene, ersteStufe, franken, sparziel, vonFrueher } from '../gemeinsam/anzahlung.js';
import { FACH_VON } from '../gemeinsam/orte/lager.js';
import { Halle, postkarte, reiseVon, mannschaft } from './halle.js';
import { SparUhr, kassenzeile, wieWeiter } from './anzahlung.js';

const LOKAL = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname), SERVER = LOKAL ? `ws://${location.hostname}:${+location.port + 1}/kueche` : 'wss://play.muncler.ch/kueche', SERVER_HTTP = SERVER.replace(/^ws/, 'http');
const ladenLassen = (k, sonst) => { try { return JSON.parse(localStorage.getItem('mc.' + k)) ?? sonst; } catch { return sonst; } }, merken = (k, w) => { try { localStorage.setItem('mc.' + k, JSON.stringify(w)); } catch { /* privates Fenster */ } };
const ich_ = { name: ladenLassen('name', ''), farbe: ladenLassen('farbe', Math.floor(Math.random() * 4)), abend: ladenLassen('abend', 1), geraet: ladenLassen('geraet', null) || [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, '0')).join('') }; merken('geraet', ich_.geraet);
// Laufbahn: stufe = der höchste erreichte Abend, gezählt über alle Orte (orte/index.js), weiter = der gewählte. Wer vor Version 16 schon im Fünfsternhaus war, behält seine Abende dort
const FINALE_AB = LEITER.slice(0, -1).reduce((a, o) => a + o.abende, 0), stufenBis = (n) => { const l = []; for (let i = naechsteStufe(0); i <= n && l.length < 400; i = naechsteStufe(i)) l.push(i); return l.length ? l : [naechsteStufe(0)]; };
// Aufbauphase (Wunsch von Moritz, Dezember 2026): Alle gebauten Orte sind von Anfang an wählbar, niemand muss die Laufbahn erst durchspielen. Der erreichte Stand (stufe) bleibt dabei, wie er ist. Vor der Veröffentlichung auf false
const ALLES_OFFEN = true, offen = () => (ALLES_OFFEN ? Math.max(ich_.stufe, FINALE_AB + 1) : ich_.stufe);
ich_.stufe = stufenBis(Math.floor(+ladenLassen('stufe', 0)) || (ich_.abend >= 2 ? FINALE_AB + ich_.abend : 1)).at(-1);
// Anzahlungen (anzahlung.js): bezahlt = die Orte, die einem gehören, bleibt = { stufe, abend }: der wievielte Abend es wirklich ist, wenn man länger an einem Ort bleibt, weil der nächste noch nicht bezahlt ist
ich_.bezahlt = vonFrueher(ladenLassen('bezahlt', null), ich_.stufe); merken('bezahlt', ich_.bezahlt); ich_.bleibt = ladenLassen('bleibt', null);
addEventListener('storage', (e) => { if (e.key === 'mc.bezahlt') ich_.bezahlt = eigene([...ich_.bezahlt, ...[].concat(ladenLassen('bezahlt', []))]); });      // in einem anderen Fenster bezahlt: Sonst vergässe es dieses hier beim nächsten Merken wieder
/** Diese Abende der Laufbahn darf man wählen */
const waehlbar = () => { const l = stufenBis(offen()).filter((n) => ALLES_OFFEN || ich_.bezahlt.includes(stufeVon(n).ort)); return l.length ? l : [naechsteStufe(0)]; };
/** Der gewählte Abend, wie ihn die Küche bekommt (einsatz in lager.js) */
const gewaehlt = () => ({ stufe: ich_.weiter, abend: ich_.bleibt?.stufe === ich_.weiter ? ich_.bleibt.abend : undefined }), waehlen = (n, abend) => { ich_.weiter = n; merken('stufeWahl', n); if (Number.isFinite(abend)) merken('bleibt', (ich_.bleibt = { stufe: n, abend })); };
{ const l = waehlbar(), w = Math.floor(+ladenLassen('stufeWahl', 0)); ich_.weiter = l.includes(w) ? w : l[0]; }
const stufeText = () => { const e = einsatz(gewaehlt()); return `${ORTE[e.ort].name} · ${abendName(e.ort, e.abend)}`; };
const werte = { musik: 0.55, effekte: 0.8, hinweise: true, sicht: 'ich', maus: 0.5, ...ladenLassen('werte', {}) };      // sicht: 'ich' (aus den eigenen Augen) oder 'oben' (die ganze Küche im Bild)

const ton = new Ton(), welt = new Welt($('leinwand')), ui = new Oberflaeche(welt, ton), abend = new Abend(welt, ton, ui), streiche = new Streiche(welt, ton, ui); let stand = new Stand(), netz = null, code = null, mini = null, zu = null, titel = true, szene = null, ziel = null, packt = null, tipp = null, gedrueckt = null, haltUhr = 0;
Object.assign(ton.werte, { musik: werte.musik, effekte: werte.effekte });
// w: wohin die Figur schaut. blick und neig: wohin man in der Ich-Sicht schaut (frei, auch wenn man liegt oder getragen wird). y, lage: Flughöhe und ob man liegt (wie vom Server)
const ich = { id: null, raum: null, x: 0, z: 0, w: Math.PI, blick: Math.PI, neig: -0.1, y: 0, lage: 0, g: 0, vx: 0, vz: 0, spurt: 0, ruhe: 0, fremd: false, tuer: 0, ort: 0, schritt: 0 }; let maus = false, wieder = false;      // maus: Sobald es geht, die Maus wieder einfangen; wieder: auch in der Halle, wo sie sonst frei bleibt
const sichtSetzen = (art, sagen) => { werte.sicht = art === 'ich' ? 'ich' : 'oben'; merken('werte', werte); welt.sicht = werte.sicht === 'ich'; document.body.classList.toggle('ichsicht', welt.ichSicht); ich.blick = ich.w; ich.neig = -0.1; ui.tastenText(welt.ichSicht); if (welt.ichSicht) maus = true; else eingabe.entsperren(); if (sagen) ui.meldung(welt.ichSicht ? 'Ich-Sicht. Mit V zurück zum Blick von oben.' : 'Blick von oben. Mit V zurück in die Ich-Sicht.'); };
const sende = (m) => netz?.sende(m), jetzt = () => performance.now() / 1000;
welt.draht = { sende, ui, ton, ich };      // was eine Bühne (orte/<id>/buehne.js) ausser der Welt braucht: senden, Meldungen, Klänge, die eigene Figur

// ---------- Laden: zuerst das Menü, der Rest im Hintergrund ----------
performance.mark('Welt gebaut'); auspackerStarten('/auspacker.js');      // diese Marken liest test/browser/ladezeit.mjs
const fortschritt = { k: 0, s: 0, p: 0 }; const zeigeLaden = () => { $('laden').firstElementChild.style.width = `${(fortschritt.k * 0.36 + fortschritt.s * 0.36 + fortschritt.p * 0.28) * 100}%`; };
async function hole(adresse, was, versuch = 0) {
  try { const a = await fetch(adresse); if (!a.ok) throw new Error(a.status); if (!a.body) { const p = await a.arrayBuffer(); fortschritt[was] = 1; return p; } const l = [], r = a.body.getReader(); let n = 0; const erwartet = 2100000; for (;;) { const { done, value } = await r.read(); if (done) break; l.push(value); n += value.length; fortschritt[was] = Math.min(1, n / erwartet); zeigeLaden(); } const aus = new Uint8Array(n); let o = 0; for (const x of l) { aus.set(x, o); o += x.length; } fortschritt[was] = 1; zeigeLaden(); return aus.buffer; } catch (e) { if (versuch > 3) throw e; await new Promise((f) => setTimeout(f, 600 * (versuch + 1))); return hole(adresse, was, versuch + 1); }
}
// Die gebackenen Räume je Ort: Küche, Gästeraum, und was davon nur die Ich-Sicht sieht (Decke, Vorderwand, Rückseiten der Möbel).
// Die Namen stehen ausgeschrieben da, weil scripts/bau.mjs beim Packen ihren Fingerabdruck einsetzt
const RAEUME = { cuisine: ['/raum-kueche.bin', '/raum-saal.bin', '/raum-kueche-ich.bin', '/raum-saal-ich.bin'], ausfahrt: ['/raum-ausfahrt-kueche.bin', '/raum-ausfahrt-saal.bin', '/raum-ausfahrt-kueche-ich.bin', '/raum-ausfahrt-saal-ich.bin'], mensa: ['/raum-mensa-kueche.bin', '/raum-mensa-saal.bin', '/raum-mensa-kueche-ich.bin', '/raum-mensa-saal-ich.bin'], chilbi: ['/raum-chilbi-kueche.bin', '/raum-chilbi-saal.bin', '/raum-chilbi-kueche-ich.bin', '/raum-chilbi-saal-ich.bin'], ochsen: ['/raum-ochsen-kueche.bin', '/raum-ochsen-saal.bin', '/raum-ochsen-kueche-ich.bin', '/raum-ochsen-saal-ich.bin'],
  huette: ['/raum-huette-kueche.bin', '/raum-huette-saal.bin', '/raum-huette-kueche-ich.bin', '/raum-huette-saal-ich.bin'],
  hochzeit: ['/raum-hochzeit-kueche.bin', '/raum-hochzeit-saal.bin', '/raum-hochzeit-kueche-ich.bin', '/raum-hochzeit-saal-ich.bin'],
  zug: ['/raum-zug-kueche.bin', '/raum-zug-saal.bin', '/raum-zug-kueche-ich.bin', '/raum-zug-saal-ich.bin'],
  lager: ['/raum-lager-kueche.bin', null, '/raum-lager-kueche-ich.bin', null] }, dateien = {};      // Die Lagerhalle hat keinen Gästeraum
/** Ein Raum steht, seine Bilder sind vielleicht noch unterwegs. Was nur die Ich-Sicht sieht (2, 3), kommt nach dem Raum selbst */
const aufgestellt = {}, raumAufstellen = (ort, i, was) => (aufgestellt[RAEUME[ort][i]] ||= hole(RAEUME[ort][i], was).then(async (p) => { if (i > 1) await raumAufstellen(ort, i - 2, was); return welt.raumDazu(i % 2 ? 's' : 'k', p, ort, i > 1); }).catch((e) => { delete aufgestellt[RAEUME[ort][i]]; throw e; }));
const raumLaden = (ort, i, was = 'x') => (dateien[RAEUME[ort][i]] ||= raumAufstellen(ort, i, was).then((braucht) => Promise.all([...braucht.sammlungen.map(sammlungLaden), ...braucht.flaechen.map(flaecheLaden), laubDa()])).catch((e) => { delete dateien[RAEUME[ort][i]]; throw e; }));
// Die losen Dinge (edel/dinge.js): eine Sammlung für alle Orte, dazu die eigene eines Orts. Telefone und Tablets bekommen die Bilder in halber Grösse
const TASTSCHIRM = matchMedia('(pointer: coarse)').matches, sammlungen = {}, sammlungLaden = (name) => (sammlungen[name] ||= sammlungDa(name) ? Promise.resolve() : ladeSammlung(name, (a) => hole(a, 'x'), TASTSCHIRM).catch((e) => { delete sammlungen[name]; throw e; }));
/** Holz, Marmor, Putz … (flaechen.js): Jeder Raum holt die Oberflächen, die er zeigt */
const flaecheLaden = (name) => ladeFlaeche(name, (a) => hole(a, 'x'), TASTSCHIRM);
/** Die Sammlungen, die ein Ort immer braucht. Was seine Räume sonst noch verlangen (das Ländliche), holen sie selbst, sobald sie da sind */
const dingeLaden = (ort) => ['dinge', 'moebel', 'luxus', ort].map(sammlungLaden);
/** Alle Räume und Dinge eines Orts, jede Datei nur einmal. Ein Ort, den es noch nicht gibt, spielt im Fünfsternhaus */
const ortLaden = (ort) => { const id = RAEUME[ort] ? ort : FINALE; return Promise.all([...dingeLaden(id), ...[0, 1, 2, 3].filter((i) => RAEUME[id][i]).map((i) => raumLaden(id, i))]); };
/** Alles da, und die Grafikkarte kennt es schon (vorwaermen.js): Erst dann geht es an diesen Ort. So stockt nichts, wenn man dort zum ersten Mal durch eine Tür geht */
const bereiteOrte = {}, raumOrt = (ort) => (RAEUME[kulisse(ort)] ? kulisse(ort) : FINALE), ortBereit = (ort) => { const id = raumOrt(ort); if (!bereiteOrte[id]) { const p = (bereiteOrte[id] = ortLaden(id).then(() => { performance.mark(id + ' geladen'); return welt.waerme(id); }).then(() => { p.fertig = true; performance.mark(id + ' bereit'); welt.waermeRest(id).then(() => performance.mark(id + ' ganz fertig')); }, (e) => { delete bereiteOrte[id]; throw e; })); } return bereiteOrte[id]; };
const startOrt = () => { const o = stufeVon(ich_.weiter).ort; return RAEUME[o] ? o : FINALE; };
// Zuerst das Titelbild (der Gästebereich der Raststätte), daneben die Physik und der Ort, an dem es gleich losgeht. Das Menü geht sofort: Bis die Bühne steht, ist dort ein Standbild.
// Jeder andere Ort wird erst geholt, wenn man ihn wählt oder die Küche dorthin zieht
const titelDa = Promise.all([raumLaden(TITELORT, 1, 's'), ...dingeLaden(TITELORT)]).then(async () => {
  performance.mark('Titel geladen'); if (!titel) return; welt.ortWechseln(TITELORT); const s = new Titelszene(welt, ton); welt.titel = true; welt.zeigeRaum('s', true); s.schritt(0.001); welt.kameraZiel(null, 0.001); welt.schritt(0.001, s.stand, null);
  const sichtbar = []; welt.szene.traverseVisible((m) => { if (m.geometry) sichtbar.push(m); }); await welt.waermer.waerme(sichtbar); welt.waermer.eilig = false; welt.waermer.waerme(welt.szene); if (titel && !szene) { szene = s; document.body.classList.add('buehne'); performance.mark('Titel gezeigt'); }
});
setTimeout(() => ton.vorbereiten());      // solange die Dateien unterwegs sind
const bereit = Promise.all([titelDa.catch(() => {}), ladePhysik('/physik.js').then(() => { fortschritt.p = 1; zeigeLaden(); })]).then(() => { document.body.classList.remove('laedt'); });
bereit.catch(() => ui.verbindung('Das Laden hat nicht geklappt. Bitte die Seite neu laden.')); titelDa.catch(() => ui.verbindung('Das Laden hat nicht geklappt. Bitte die Seite neu laden.'));
bereit.then(() => { setzerStarten('/setzer.js', '/physik.js'); for (const f of [...physikUeben(), ...vorrat()]) welt.waermer.nebenbei(f); return ortBereit(HALLE).then(() => ortBereit(startOrt())); }).catch(() => {});      // Zuerst die Lagerhalle: Dort beginnt es immer. Der Ort der ersten Schicht kommt danach, meist ist er da, bevor man eingestiegen ist. Vom Ort des Titelbilds nur, was man im Menü sieht: Den Rest auszupacken, stockte sonst in den ersten Sekunden des Abends

// ---------- Menü ----------
const nameFeld = $('name'); nameFeld.value = ich_.name; nameFeld.oninput = () => { ich_.name = nameFeld.value.trim(); merken('name', ich_.name); };
FARBEN.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', f.name); b.setAttribute('aria-checked', i === ich_.farbe); b.style.setProperty('--f', '#' + f.schuerze.toString(16).padStart(6, '0')); const im = document.createElement('img'); im.alt = ''; b.append(im, document.createElement('i')); b.onclick = () => { ich_.farbe = i; merken('farbe', i); [...$('koeche').children].forEach((x, n) => x.setAttribute('aria-checked', n === i)); ton.start(); ton.rede('koch' + i, 'bonjour!', 'nah', 0.5); }; $('koeche').append(b); });
setTimeout(() => [...$('koeche').children].forEach((b, i) => { b.firstElementChild.src = ui.bild('koch' + i); }), 30);
const einladung = location.hash.slice(1).toUpperCase().match(/^[A-Z]{4}$/)?.[0]; const menueText = () => { const gast = einladung && !code; $('k-zusammen').textContent = gast ? `Küche ${einladung}` : 'Mit Freunden'; const l = waehlbar(), i = l.indexOf(ich_.weiter); $('abendwahl').hidden = gast || l.length < 2; $('a-zahl').textContent = stufeText(); $('a-minus').classList.toggle('aus', i <= 0); $('a-plus').classList.toggle('aus', i >= l.length - 1); neuKnopf(gast); };
// Von vorn anfangen: Kasse, Geräte, bezahlte Orte, Sterne und alles Gelernte sind weg. Name, Figur, Einstellungen, Titel und der teuerste Teller bleiben. Erst der zweite Druck gilt
const NEBENBEI = new Set(['nehmen', 'mini', 'hand', 'abstellen', 'tauschen']);      // was beim Feilschen auch ginge, aber nur das Gesicht verdeckte. Die Tasten gelten trotzdem
const NEU = ['abend', 'stufe', 'stufeWahl', 'sterne', 'kasse', 'besitz', 'wagen', 'bezahlt', 'bleibt', 'wirt', 'aufgemacht', 'feilGelernt', 'krebsGelernt', 'haubeGelernt', 'gelesen', 'hallenrundgang'], NEU_TEXT = 'Von vorn anfangen'; let neuUhr = 0;
function neuKnopf(gast) { const k = $('k-neu'); clearTimeout(neuUhr); k.classList.remove('sicher'); k.textContent = NEU_TEXT; k.hidden = gast || !(ich_.stufe > 1 || ich_.bezahlt.length > 1 || ladenLassen('kasse', 0) > 0 || ladenLassen('besitz', []).length); }
$('k-neu').onclick = () => { const k = $('k-neu'); ton.start(); ton.klang('klick'); if (!k.classList.contains('sicher')) { k.classList.add('sicher'); k.textContent = 'Kasse, Geräte und Orte sind dann weg. Wirklich?'; neuUhr = setTimeout(() => neuKnopf(false), 6000); return; } try { for (const n of NEU) localStorage.removeItem('mc.' + n); } catch { /* privates Fenster */ } location.reload(); };
menueText();
for (const [id, d] of [['a-minus', -1], ['a-plus', 1]]) $(id).onclick = () => { const l = waehlbar(); waehlen(l[Math.max(0, Math.min(l.length - 1, l.indexOf(ich_.weiter) + d))]); ton.start(); ton.klang('klick'); menueText(); ortBereit(startOrt()).catch(() => {}); };
$('karte').onsubmit = (e) => { e.preventDefault(); if ($('code').value.length === 4) $('k-code').click(); }; $('code').oninput = () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); };
const losgehen = async (fn, ort) => { ton.start(); ton.klang('ding'); for (const b of $('karte').querySelectorAll('button')) b.disabled = true; $('spruch').textContent = 'Einen Moment, das Silber wird poliert …'; try { await bereit; if (ort) { welt.waermer.eilig = true; await ortBereit(ort); } fn(); } finally { welt.waermer.eilig = false; for (const b of $('karte').querySelectorAll('button')) b.disabled = false; $('spruch').textContent = 'Gestern hat die ganze Küchenmannschaft gekündigt. Heute bist du dran.'; } };
// Nur beim Entwickeln: ?ort=ausfahrt&abend=2 spielt frei an einem Ort, ohne Laufbahn
const FREI = LOKAL ? { ort: new URLSearchParams(location.search).get('ort'), abend: +new URLSearchParams(location.search).get('abend') || 1 } : {}, wo = () => (ORTE[FREI.ort] ? { ort: FREI.ort, abend: FREI.abend } : gewaehlt());
$('k-allein').onclick = () => losgehen(() => { betreten(new Stand()); chef = true; merken('aufgemacht', null); netz = new Allein(stand, { name: ich_.name || 'Chef', farbe: ich_.farbe, ...wo(), gehabt: ladenLassen('gehabt', {}), kueche: meineKueche() }); }, HALLE);
/** Ist das die Küche, die man selbst aufgemacht hat? Wer die Seite neu lädt, kommt über ihren Code zurück, und das Geld darin gehört immer noch ihm. Wer inzwischen allein gespielt hat, hat eine andere Kasse und ist nur noch zu Gast */
const eigeneKueche = (raum) => { const a = ladenLassen('aufgemacht', null); return a?.code === raum && Date.now() - a.seit < 12 * 3600e3; };
const zusammen = (raum) => losgehen(() => {
  betreten(new Stand()); chef = !raum || eigeneKueche(raum); ui.verbindung('Die Küche wird aufgeschlossen …');
  netz = new Zusammen(stand, SERVER, { name: ich_.name || 'Koch', farbe: ich_.farbe, ...wo(), gehabt: ladenLassen('gehabt', {}), kueche: meineKueche(), geraet: ich_.geraet, raum: raum || null, plattform: ui.touch ? 'handy' : 'computer', sprache: navigator.language, bild: `${innerWidth}x${innerHeight}`, touch: ui.touch }, {
    raum: (m) => { code = m.code; if (chef) merken('aufgemacht', { code, seit: Date.now() }); history.replaceState(null, '', '#' + code); ui.verbindung(null); }, weg: () => ui.verbindung('Verbindung weg. Wir klopfen nochmals an …'),
    nein: (g) => { const t = { voll: 'Diese Küche ist schon voll (vier Köche).', unbekannt: 'Diese Küche gibt es nicht (mehr).', version: 'Es gibt eine neue Version. Die Seite lädt gleich neu.', weg: 'Keine Verbindung zum Server. Allein kochen geht trotzdem.' }[g] || 'Das hat nicht geklappt.'; ui.verbindung(null); verlassen(); if (g === 'version') setTimeout(() => location.reload(), 1500); ui.meldung(t, 'schlecht'); $('spruch').textContent = t; },
  });
}, HALLE);
$('k-zusammen').onclick = () => zusammen(einladung && !code ? einladung : null); $('k-code').onclick = () => { const c = $('code').value; if (c.length === 4) zusammen(c); else $('code').focus(); };
async function offene() { if (!titel) return; try { const l = await (await fetch(SERVER_HTTP + '/offen')).json(); $('offene').replaceChildren(...l.slice(0, 3).map((o) => { const b = document.createElement('button'); b.type = 'button'; const a = document.createElement('span'), c = document.createElement('span'); a.textContent = `Bei ${o.name} in der Küche`; c.textContent = `${o.koeche}/4 · ${o.lage}`; b.append(a, c); b.onclick = () => zusammen(o.code); return b; })); } catch { $('offene').replaceChildren(); } }
offene(); setInterval(offene, 8000);
const melde = (was, d = {}) => { if (!LOKAL) try { navigator.sendBeacon(SERVER_HTTP + '/notiz', JSON.stringify({ was, geraet: ich_.geraet, name: ich_.name, touch: ui.touch, ...d })); } catch { /* nur Statistik */ } };

function betreten(neu) {
  maus = true; wieder = false; titel = false; welt.titel = false; szene = null; stand = neu; ich.id = null; ich.raum = null; ziel = packt = tipp = zu = null; document.body.classList.remove('titel'); $('uhr').hidden = false; $('menueknopf').hidden = false; ui.tasten(true);
  for (const [, f] of welt.figuren) f.removeFromParent(); welt.figuren.clear(); for (const [, f] of welt.gaeste) f.removeFromParent(); welt.gaeste.clear(); verdrahten();
}
function verlassen() {
  miniZu(false); netz?.ende(); netz = null; welt.verhuellt = false; ui.karten(null); ui.fensterZu(); abend.setze([]); halle.schritt(null); vorhangAuf(true); ui.alarm(null); ui.hinweis(''); ui.verbindung(null); ui.knoepfe(null, []); ui.schilder_([]); ui.zettelSchritt({ gaeste: {}, gef: {}, sp: {} }); ui.tasten(false); ton.pause(false); ton.hektik = 0; ton.herd(0, 0); welt.pfeil.visible = welt.ring.visible = false; for (const [, f] of welt.figuren) f.removeFromParent(); welt.figuren.clear(); for (const [, f] of welt.gaeste) f.removeFromParent(); welt.gaeste.clear(); welt.panik = 0;
  titel = true; code = null; zeitungAb = 0; if (location.hash) history.replaceState(null, '', location.pathname); $('uhr').hidden = true; $('menueknopf').hidden = true; amOrt(TITELORT); welt.ortWechseln(TITELORT); szene = new Titelszene(welt, ton); welt.titel = true; welt.zeigeRaum('s', true); ton.raum('s'); document.body.classList.add('titel', 'buehne'); menueText(); offene();      // das Titelbild spielt immer an der Raststätte, wo die Laufbahn anfängt
}
const menue = () => { if (titel || (ui.offen && !ui.kartenE)) return; if (netz.allein) { netz.pause = true; ton.pause(true); } const zurueck = () => { ui.fensterZu(); netz.pause = false; ton.pause(false); }; ui.menue({ code, werte, weiter: zurueck, menue: () => { zurueck(); verlassen(); }, setze: (k, x) => { if (k === 'sicht') { sichtSetzen(x); ton.klang('klick'); return; } werte[k] = x; merken('werte', werte); if (k === 'musik' || k === 'effekte') { if (netz.allein) ton.pause(false); ton.setze(k, x); ton.klang('klick'); } } }); }; $('menueknopf').onclick = menue;
// Wer wegschaut, hält damit schon alles an: Im verdeckten Tab zeichnet der Browser keine Bilder, und nur mit den Bildern läuft die Zeit. Zu tun bleibt der Ton
document.addEventListener('visibilitychange', () => ton.pause(document.hidden));

// ---------- Eigene Figur ----------
/** Verlangt ein Versuch gerade, dass sich niemand rührt (welt.buehne.starr)? art: was die Person eben getan hat («taste», «blick»), das zählt dann als Zucken */
const starr = (art, wert) => !titel && !!welt.buehne?.starr?.(stand, art, wert);
const eingabe = new Eingabe($('leinwand'), {
  imMini: () => !!mini, zeiger: (a, x, y, e) => { ton.start(); mini?.zeiger(a, ...abend.zittern(a, x, y), e); }, rad: (d) => mini?.rad(d),
  // Ich-Sicht: Die Maus dreht den Blick, die linke Taste tut das Naheliegende (wie E), die rechte packt und wirft (wie Q). Escape gibt die Maus frei und macht Pause
  ichSicht: () => welt.ichSicht && !titel && !mini && !!stand.selbst, blick: (dx, dy) => { if (titel || mini || !welt.ichSicht || starr('blick', Math.hypot(dx, dy))) return; const k = 0.0008 + werte.maus * 0.0036; ich.blick -= dx * k; ich.neig = Math.max(-1.3, Math.min(1.15, ich.neig - dy * k)); },
  maus: (knopf, an) => { ton.start(); if (titel || mini || (ui.offen && !ui.frageTaste) || (an && starr('taste'))) return; if (an && stand.selbst?.traeger) { sende({ t: 'zappeln' }); ton.klang('wusch', 0.3); return; } if (knopf === 2) { if (an) packen(); } else if (knopf === 0) { if (an && !ziel && packt) packen(); else druecken(an ? ziel?.aktionen[0] : null, an); } },
  frei: () => { wieder = false; if (!titel && !mini && !ui.offen && stand.z?.phase === 'abend') { maus = true; menue(); } },      // In der Halle gibt Escape nur die Maus her: Dort gibt es genug anzuklicken
  taste: (k, an, e) => {
    ton.start(); if (titel) return; if (an && ui.frageTaste && /^Digit[1-7]$/.test(k)) { ui.frageTaste(+k[5] - 1); return; }
    if (an && k === 'Escape') { if (ui.kartenE) return; if (mini) zurueck(); else if (ui.offen && !ui.frageBis && ['abend', 'warten'].includes(stand.z?.phase) && !ui.frageTaste) { ui.fensterZu(); if (netz) netz.pause = false; ton.pause(false); } else menue(); return; }
    if (an && !ui.offen && starr('taste')) return; if (mini) { if (an && (k === 'KeyE' || k === 'Enter')) { if (e?.target?.tagName !== 'BUTTON') (k === 'Enter' || mini.knall ? fertig : zurueck)(); } else mini.taste(k, an); return; } if (an && k === 'KeyL' && halle.fenster === 'lade') { ui.fensterZu(); return; } if (an && halle.fenster === 'tafel' && e?.target?.tagName !== 'BUTTON') { if (k === 'Enter') { aufbrechen(); return; } if (k === 'KeyB' && halle.reicht()) { halle.anzahlen(); return; } } if (ui.offen && !ui.frageTaste) return;
    if (an && inHalle() && e?.target?.tagName !== 'BUTTON') { if (k === 'Enter') { aufbrechen(); return; } if (k === 'KeyL') { ton.klang('klick'); halle.lade(); return; } if (k === 'KeyB' && halle.reicht()) { halle.anzahlen(); return; } }
    const s = stand.selbst; if (an && s?.traeger) { sende({ t: 'zappeln' }); ton.klang('wusch', 0.3); return; }
    const n = TASTEN.indexOf(k.slice(3)); if (n >= 0 && k.startsWith('Key')) druecken(an ? ziel?.aktionen[n] : null, an); if (!an) return; if (k === 'KeyQ') packen(); if (k === 'Space' || k === 'ShiftLeft' || k === 'ShiftRight') spurten(); if (k === 'KeyT') rufen(); if (k === 'KeyV') sichtSetzen(welt.ichSicht ? 'oben' : 'ich', true);
  },
});
/** Allererste Schicht: Steht ein fertiger Teller da, zeigt der goldene Pfeil zuerst auf den Hummer, bis man ihn zweimal gebraucht hat. Nur im Bild: Die Blechköche spielen nach hinweis.js und kommen ohne ihn aus */
const hummerTipp = (z, s, t) => (t?.a === 'reichen' && z.leih && !s.hand && hummerDaheim(z) && ladenLassen('krebsGelernt', 0) < 2 && taugt(z.gef[t.ziel]?.teller) ? { ziel: 'luxus', a: 'hummer', text: 'Hol den Hummer: Er macht den Teller teurer' } : t);
function druecken(a, an) { if (!an) { gedrueckt = null; return; } if (a?.a === 'packen') { packen(); return; } if (a?.a === 'liste') { ton.klang('karte'); halle.lade(); return; } if (a?.a === 'tafel') { ton.klang('karte'); halle.tafel(); return; } if (a?.a.startsWith('anzahlen:')) { halle.anzahlen(a.a.slice(9)); return; } if (!a || !ziel || (a.a !== 'klack' && welt.zeit < welt.feil.sperre)) return; gedrueckt = { z: ziel.id, a: a.a }; haltUhr = 0.16; welt.haende?.greifen(a.a === 'klack' ? 'halt' : 'eine'); sende({ t: 'tun', ...gedrueckt }); }      // erst greifen, dann senden: Allein kommt die Antwort sofort, und ein Hieb ist mehr als ein Griff
ui.klick = (a, an) => druecken(a, an);
/** Q, rechte Maustaste oder der Knopf am Telefon: mit dem, was man trägt, jemanden plagen (steht jemand davor und taugt es dazu), sonst werfen. Mit leeren Händen packen */
function packen() { const s = stand.selbst; if (!s || s.liegt > 0) return; if (s.traeger) { sende({ t: 'zappeln' }); return; } const wem = packt && (packt.wen ? { wen: packt.wen } : { gast: packt.gast }), eben = jetzt() - (ich.plagte || 0) < STREICH.pause + 0.1; if (packt?.art) { if (eben) return; ich.plagte = jetzt(); sende({ t: 'plagen', ...wem }); welt.stossen(); } else if (s.hand) { if (eben) return; sende({ t: 'wurf', w: ich.w }); welt.haende?.greifen('wurf'); } else if (packt) { sende({ t: 'packen', ...wem }); welt.haende?.greifen('beide'); } }
function spurten() { if (ich.ruhe > 0 || ich.fremd) return; ich.spurt = 0.34; ich.ruhe = 1.1; ich.gerempelt = false; ton.klang('wusch', 0.5); sende({ t: 'o', r: ich.raum, x: ich.x, z: ich.z, w: ich.w, g: 2 }); }
function rufen() { if (ui.kartenE) return; if (!ui.frageTaste) ui.rufliste((i) => sende({ t: 'ruf', i })); else if (!ui.frageBis) { ui.fensterZu(); ui.frageTaste = null; } }
for (const [id, an, aus] of [['t-eins', () => druecken($('t-eins').was, true), () => druecken(null, false)], ['t-zwei', () => druecken($('t-zwei').was, true), () => druecken(null, false)], ['t-packen', () => packen()], ['t-spurt', () => { if (stand.selbst?.traeger) sende({ t: 'zappeln' }); else spurten(); }], ['t-ruf', () => rufen()]]) { const b = $(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); ton.start(); if (!starr()) an(); }); if (aus) for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, aus); }

function bewegen(dt) {
  const s = stand.selbst; if (!s || starr()) return; const o = stand.orte.sp.get(s.id); ich.id = s.id; ich.ruhe -= dt;
  if (s.raum !== ich.raum) { if (ich.raum === null) ich.vx = ich.vz = 0; ich.raum = s.raum; ich.x = s.x; ich.z = s.z; ich.w = ich.blick = s.w; ich.neig = -0.1; welt.zeigeRaum(s.raum, true); ton.raum(PLAN.HALLE ? 's' : s.raum); ich.tuer = jetzt(); }      // mit demselben Schwung weiter: Oben in der Küche geht es unten im Saal hinein
  ich.fremd = !!(s.traeger || s.fliegt || s.liegt > 0); if (ich.fremd) { if (o) { const p = stand.ort(o); ich.x = p.x; ich.z = p.z; ich.w = p.w; ich.y = p.y; ich.lage = o.l || 0; } ich.spurt = 0; ich.vx = ich.vz = 0; ich.g = 0; return; } ich.y = ich.lage = 0; const sicht = welt.ichSicht;
  if (mini || s.mini) { if (mini && !mini.bleibt && abend.ziehen(dt, stand, ich, true)) { zurueck(); ui.ruf('Mitgerissen!', 'schlecht'); ton.klang('boing'); return; } ich.g = 0; const m = STATIONEN[s.mini || mini.z]; ich.w = ich.blick = Math.atan2(m.x - ich.x, m.z - ich.z); ich.neig = -0.3; ich.vx = ich.vz = 0; } else {
    const steht = ui.offen && (!ui.frageTaste || ui.kartenE), roh = steht ? { x: 0, z: 0, l: 0 } : eingabe.richtung(sicht), [x, z] = steht ? [0, 0] : streiche.lenken(roh.x, roh.z), l = Math.max(roh.l, Math.hypot(x, z)), TEMPO = abend.tempo * abend.wachTempo * streiche.tempo;      // mit Schwips oder dem Hummer am Hintern läuft man nicht, wohin man will
    if (sicht) { if (!steht) ich.blick -= eingabe.drehung() * 2.5 * dt; if (Math.abs(ich.blick) > 40) ich.blick %= Math.PI * 2; ich.w = ich.blick; }      // die Figur schaut, wohin man schaut, und läuft von dort aus gesehen
    const traegt = (['koch', 'gast'].includes(s.hand?.art) ? 0.75 : 1) * (s.tut && !s.tut.je && s.tut.bis > stand.z.t ? FLINK.schwer : 1) * (welt.buehne?.tempo?.(stand.z, s) ?? 1) * (s.klebt > stand.z.t ? datenVon(stand.z.ort).FONDUE?.bremse ?? 1 : 1); let zx = (sicht ? -Math.sin(ich.w) * z - Math.cos(ich.w) * x : x) * TEMPO * traegt, zz = (sicht ? -Math.cos(ich.w) * z + Math.sin(ich.w) * x : z) * TEMPO * traegt; if (ich.spurt > 0) { ich.spurt -= dt; zx = Math.sin(ich.w) * 7.4; zz = Math.cos(ich.w) * 7.4; } else if (l > 0.08 && !sicht) { let d = ((Math.atan2(x, z) - ich.w + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; ich.w += d * Math.min(1, dt * 15); }
    const u = Math.min(1, dt * (ich.spurt > 0 ? 30 : abend.griff)); ich.vx += (zx - ich.vx) * u; ich.vz += (zz - ich.vz) * u; abend.ziehen(dt, stand, ich, false); ich.x += ich.vx * dt; ich.z += ich.vz * dt; const x0 = ich.x, z0 = ich.z, p = freihalten(ich.raum, ich), an = abend.abprallen(ich, x0, z0);
    if (an?.wucht > 5.2 && jetzt() - (ich.gestuerzt || 0) > 1.5) { ich.gestuerzt = jetzt(); sende({ t: 'sturz', x: an.x, z: an.z }); }
    for (const [id, a] of stand.orte.sp) { if (id === s.id || a.raum !== ich.raum || a.l === 2 || a.l >= 10 || !stand.z.sp[id]?.da || unterHaube(stand.z, id)) continue; const q = stand.ort(a), dx = ich.x - q.x, dz = ich.z - q.z, d = Math.hypot(dx, dz); if (ich.spurt > 0 && d < 0.62 && !ich.gerempelt) { ich.gerempelt = true; ich.spurt = 0.06; sende({ t: 'rempeln', wen: id }); } if (d < 0.56 && d > 0.001 && -(ich.vx * dx + ich.vz * dz) / d > abend.rempeltAb && jetzt() - (ich.stiess || 0) > 0.8) { ich.stiess = jetzt(); sende({ t: 'rempeln', wen: id }); ich.vx *= -0.4; ich.vz *= -0.4; } if (d > 0.46 || d < 0.001) continue;
      // Nicht durcheinander hindurchlaufen, sondern entlangrutschen. Wer steht, bleibt stehen: Sonst schieben sich zwei wegen der Netzverzögerung gegenseitig davon
      const nx = dx / d, nz = dz / d, gegen = ich.vx * nx + ich.vz * nz; if (gegen < 0) { ich.vx -= nx * gegen; ich.vz -= nz * gegen; p.x -= nx * gegen * dt; p.z -= nz * gegen * dt; } if (l > 0.08) { const k = Math.min(0.46 - d, dt); p.x += nx * k; p.z += nz * k; } else if (d < 0.32) p.x += (s.id < id ? -0.6 : 0.6) * dt; freihalten(ich.raum, ich); }
    if (ich.spurt > 0 && !ich.gerempelt) for (const [id, a] of stand.orte.ga) if (a.raum === ich.raum && (a.g || stand.z.gaeste[id]?.jagt) && !a.l) { const q = stand.ort(a); if (Math.hypot(ich.x - q.x, ich.z - q.z) < 0.6) { ich.gerempelt = true; sende({ t: 'rempeln', gast: id }); } }
    const v = Math.hypot(ich.vx, ich.vz); ich.g = ich.spurt > 0 ? 2 : v > 0.35 ? 1 : 0; if (ich.g && (ich.schritt += v * dt) > 0.95) { ich.schritt = 0; ton.klang('schritt'); }
    const w = RAUM[ich.raum]; if (Math.abs(nebenTuer(ich.raum, ich)) < w.tuerBreite * 0.5 && hinterTuer(ich.raum, ich) < 0.42 && (w.quer ? ich.vx : ich.vz) * w.hinein < -0.4 && jetzt() - ich.tuer > 0.45) { ich.tuer = jetzt(); sende({ t: 'o', r: ich.raum, x: ich.x, z: ich.z, w: ich.w, g: ich.g }); sende({ t: 'tuer' }); welt.haende?.greifen('beide'); }
  }
  if (!welt.ichSicht) ich.blick = ich.w;
  ich.ort += dt; const neig = welt.ichSicht ? Math.round(ich.neig * 10) / 10 : 0, sig = `${ich.x.toFixed(2)}${ich.z.toFixed(2)}${ich.w.toFixed(1)}${ich.g}${neig}`; if (ich.ort > 0.066 && (sig !== ich.sig || ich.ort > 0.7)) { ich.ort = 0; ich.sig = sig; sende({ t: 'o', r: ich.raum, x: ich.x, z: ich.z, w: ich.w, g: ich.g, n: neig }); }      // n: Kopf hoch oder runter, damit die anderen sehen, wohin man schaut
}

// ---------- Minispiele ----------
/** Was der Knopf «Herausnehmen» mitnimmt: alles, oder liegt Verschiedenes drin, nur die Sorte, die gerade gebraucht wird */
function mitnehmen(id) { const s = stand.selbst, a = s && aufgaben(stand.z, { ...s, mini: null, hand: null }).find((x) => x.ziel === id && x.a.startsWith('nehmen')); return a?.a || 'nehmen'; }
function miniZu(melden) {
  if (!mini) return; const id = mini.z, raus = melden === true && mini.raus ? mitnehmen(id) : null, fuer = mini.fuer; try { mini.ende(); } catch (e) { console.error(e); } mini = null; welt.mini = null; ui.miniZu(); stand.geaendert.add((STATIONEN[id]?.art === 'tisch' ? 'tische/' : 'gef/') + id);      // Zieht die Küche gerade um, gibt es die Station schon nicht mehr
  if (melden === 'weg') { zu = id; sende({ t: 'mini', an: false }); ton.klang('legt', 0.5); } else if (melden) { zu = id; sende({ t: 'mini', an: false, fertig: true, raus, fuer }); ton.klang(STATIONEN[id]?.art === 'pass' ? 'ding' : 'legt'); }
}
// fertig: Das Ergebnis gilt (in der Mensa geht das Tablett damit zum Gast). zurueck: Esc und E. Wo nur der Knopf abschliesst (nurKnopf), bleibt dabei alles liegen, und man kann wiederkommen
const fertig = () => (mini?.knall ? mini.knall() : miniZu(true)), zurueck = () => { if (!mini?.bleibt) miniZu(mini?.nurKnopf ? 'weg' : true); };      // knall, bleibt: unter der Silberhaube (haubenbild.js)
/** Ich-Sicht: Von welcher Seite steht man an der Station? In Vierteldrehungen: 0 von vorne (wie im Blick von oben), 1 von rechts, 2 von hinten, −1 von links. Es zählen nur Seiten, an denen man überhaupt stehen kann. */
function seiteVon(id) { const st = STATIONEN[id], a = Math.atan2(ich.x - st.x, ich.z - st.z); let best = 0, wert = 9; for (const v of [0, 1, 2, -1]) { const w = (v * Math.PI) / 2, p = { x: st.x + Math.sin(w) * 0.85, z: st.z + Math.cos(w) * 0.85 }, q = freihalten(st.raum, { ...p }); if (Math.hypot(q.x - p.x, q.z - p.z) > 0.25) continue; const d = Math.abs(((a - w + 9.42478) % 6.28319) - Math.PI); if (d < wert) { wert = d; best = v; } } return best; }
function miniPruefen() {
  const id = stand.selbst?.mini || null; if (!id) zu = null; if (mini && mini.z !== id) miniZu(false); if (!id || mini || zu === id) return; if (!physikDa()) return;
  mini = new (unterHaube(stand.z, ich.id) ? Haubenmini : miniFuer(STATIONEN[id].art))({ welt, stand, ui, ton, sende, fertig, von: welt.ichSicht ? seiteVon(id) : null }, id); welt.mini = mini; ui.miniAuf(mini, fertig, zurueck); ui.knoepfe(null, []); ui.hinweis(''); gedrueckt = null;
}
/** Was jemand abgelegt hat, fällt mit echter Physik ins Gefäss. Das rechnet der Browser der Person, die es abgelegt hat, in einem eigenen Thread (setzer.js): Bis die Antwort da ist, liegt es so, wie die Küche es hingelegt hat.
 *  Kommt inzwischen noch etwas dazu, gilt nur die neuste Antwort; hat jemand das Minispiel geöffnet, gilt gar keine mehr (dort fällt es selbst) */
const gebeten = {};
function setzenPruefen() {
  if (!physikDa()) return; for (const id in stand.z.gef) { const g = stand.z.gef[id]; if (g.setzen !== ich.id || g.gesetzt || g.wer) continue; g.gesetzt = true; const teile = (g.teller || g).teile; if (!teile.length) continue; const alt = welt.gef[id]?.lagen || {}, neu = teile.filter((t) => !alt[t.i]); const n = (gebeten[id] = (gebeten[id] || 0) + 1), st = stand; setzenNebenan(STATIONEN[id].art === 'pass' ? (g.teller?.tablett ? 'tablett' : 'teller') : STATIONEN[id].art, teile, neu.length ? neu : teile).then((l) => { const x = st === stand && gebeten[id] === n && st.z?.gef[id]; if (l && x && x.setzen === ich.id && !x.wer) sende({ t: 'stand', z: id, teile: l }); }); }
  for (const id in welt.gef) { const g = stand.z.gef[id]; if (g && !g.setzen) welt.gef[id].lagen = Object.fromEntries((g.teller || g).teile?.map((t) => [t.i, 1]) || []); }
}

// ---------- Ereignisse ----------
// Kasse, Orte und Küchengeräte merkt sich der Browser: Geräte und bezahlte Orte jeder, die Kasse nur, wer die Küche aufgemacht hat (chef). Wer dazukommt, behält seine eigene Kasse
let chef = false; const meineKueche = () => ({ kasse: ladenLassen('kasse', 0), besitz: ladenLassen('besitz', []), wagen: ladenLassen('wagen', []), bezahlt: ich_.bezahlt, wirt: ladenLassen('wirt', null), neuling: ladenLassen('krebsGelernt', 0) < 2 });      // neuling: Auch wer die Laufbahn schon kennt, aber noch keinen Hummer auf dem Teller hatte, bekommt einmal die falsch gelieferte Kiste
/** Was in dieser Küche bezahlt ist, gehört auch einem selbst: Dazu kommt es immer, weg nie. Und wo man bezahlt hat, da war man auch schon */
function orteMerken(z) { const neu = (z.bezahlt || []).filter((o) => !ich_.bezahlt.includes(o)); if (!neu.length) return; ich_.bezahlt = eigene([...ich_.bezahlt, ...neu]); merken('bezahlt', ich_.bezahlt); const n = Math.max(...neu.map(ersteStufe)); if (n > ich_.stufe) { ich_.stufe = n; merken('stufe', n); } }
function kuecheMerken(z) { if (!z || !Array.isArray(z.besitz)) return; orteMerken(z); const alt = ladenLassen('besitz', []), alle = Object.keys(GERAETE).filter((g) => z.besitz.includes(g) || alt.includes(g)); if (alle.length !== alt.length) merken('besitz', alle); if (chef && Number.isFinite(z.kasse)) { merken('kasse', z.kasse); merken('wirt', z.wirt || null); } if (Array.isArray(z.vorliebe) && (z.vorliebe.length || (chef && z.dabei))) merken('wagen', z.vorliebe); }      // wagen: Was zuletzt mitkam, steht das nächste Mal wieder auf dem Wagen. Ein leerer Wagen zählt nur beim Gastgeber, sonst leerte er den Gästen ihre eigene Liste
const KLANG = { steht: ['legt', 0.7], bereit: ['ding', 0.7], ziel: ['karte', 0.8], schneidet: ['saege'], spuelt: ['spuelt'], spuelerFertig: ['ding', 0.7], klappe: ['bonk'], fertig: ['ding'], nimmt: ['nimmt', 0.7], legt: ['legt', 0.7], klirr: ['klirr', 0.8], zisch: ['zisch', 0.8], platsch: ['platsch', 0.8], muell: ['muell'], loescht: ['schaum'], wischt: ['schrubb'], gefangen: ['gepackt'], scherben: ['scherben'], bonk: ['bonk'], rutsch: ['rutsch'], plumps: ['plumps'], umgehauen: ['bonk'], eimer: ['topfdeckel'], prall: ['bonk'], aufschlag: ['plumps'], treffer: ['bonk'], geworfen: ['hui'], gepackt: ['gepackt'], zappelt: ['wusch', 0.4], frei: ['hui', 0.6], poloesch: ['zisch'], feuer: ['feuer'], kochtUeber: ['zisch'], knabbert: ['knabber', 0.6], sauber: ['ding', 0.5], zahlt: ['geld'], serviert: ['ding', 0.6], wurf: ['wusch', 0.7], kreisch: ['kreisch', 0.6], hummer: ['topfdeckel'], alarm: ['alarm', 0.7], entkorkt: ['korken'], zwickAus: ['plumps', 0.5], kippt: ['wusch', 0.5], kesselGar: ['ding', 0.8], kesselUeber: ['platsch'], schoepft: ['legt', 0.5], ohneTablett: ['schlecht', 0.7], ...FLINKKLANG };
// ---------- Lagerhalle ----------
const inHalle = () => stand.z?.ort === HALLE && stand.z.phase === 'warten', VORHANG = 0.38; let vorhangUhr = 0, vorhangSeit = 0;
/** Zwischen zwei Orten: Der Vorhang fällt, darauf die Postkarte von dort, wohin es geht. Dahinter wird umgebaut. sofort: Es ist schon so weit, niemand hat es angekündigt */
function vorhangZu(ort, sofort = false, text = '') {
  const e = $('fahrt'), schon = document.body.classList.contains('fahrt'), o = ORTE[ort], halle_ = ort === HALLE, t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); if (!schon) vorhangSeit = jetzt();
  b.textContent = halle_ ? 'Zurück in die Halle' : o.name; s.textContent = text || (halle_ ? 'Feierabend' : `${o.art} · ${abendName(ort, stand.z?.abend || 1)}`); t.append(...(halle_ ? [] : [postkarte(ort)]), b, s); e.replaceChildren(t); e.classList.toggle('sofort', sofort && !schon); document.body.classList.add('fahrt');
}
/** Man soll lesen können, wohin es geht: Er bleibt mindestens eine Sekunde. gleich: sofort weg */
function vorhangAuf(gleich = false) { clearTimeout(vorhangUhr); if (!document.body.classList.contains('fahrt')) return; vorhangUhr = setTimeout(() => document.body.classList.remove('fahrt'), gleich ? 0 : Math.max(60, 1000 - (jetzt() - vorhangSeit) * 1000)); }
/** Wohin es als Nächstes geht, wird schon geholt, solange man in der Halle ist. Und die Startseite merkt es sich */
let zielUhr = 0, zielNr = 0, vorbereitet = null, laedtGesagt = false, zielHolen = null;      // Wer an der Tafel mehrere Karten hintereinander antippt, holt nur die letzte: Sonst teilen sich drei Orte die Leitung, und der richtige kommt zu spät
/** Holt den Ort des nächsten Einsatzes. Zusammen mit andern erfährt es auch der Wagen: Er fährt erst, wenn der Ort bei allen da ist */
function zielVorbereiten() {
  const z = stand.z; if (!inHalle()) return; const nr = ++zielNr, da = () => nr === zielNr && stand.z === z && inHalle(), sag = (an) => { if (!da() || netz?.allein || (!an && !laedtGesagt && !z.laedt?.[stand.ich])) return; laedtGesagt = an; sende({ t: 'laedt', an }); };
  sag(!bereiteOrte[raumOrt(z.ziel)]?.fertig); clearTimeout(zielUhr); zielHolen = () => { clearTimeout(zielUhr); zielHolen = null; ortBereit(HALLE).then(() => (da() ? ortBereit(z.ziel) : null)).catch(() => {}).then(() => sag(false)); }; zielUhr = setTimeout(zielHolen, vorbereitet === z ? 700 : 0); vorbereitet = z;      // Wer gleich losfährt, wartet diese Frist nicht ab (aufbrechen)
  if (z.stufe && waehlbar().includes(z.stufe)) waehlen(z.stufe, z.abend);
}
/** Der grosse Knopf (Enter): Allein geht es gleich los, mit andern heisst es «ich bin bereit», und nochmals: doch nicht */
function aufbrechen() {
  const st = stand, z = st.z; if (!inHalle() || z.ab || document.body.classList.contains('fahrt')) return; ton.klang('ding'); zielHolen?.(); if (halle.fenster) ui.fensterZu(); if (halle.leute?.length > 1) { sende({ t: 'bereit', an: !z.bereit[ich.id] }); return; }
  ton.klang('hupe', 0.8); vorhangZu(z.ziel); setTimeout(() => { if (st !== stand || !inHalle()) return; if (netz.pause) { vorhangAuf(true); return; } losgeschickt = true; sende({ t: 'start' }); }, VORHANG * 1000);
  setTimeout(() => { if (st === stand && losgeschickt && inHalle() && !st.z.ab && !st.z.laedt?.[st.ich]) { losgeschickt = false; vorhangAuf(true); } }, 6000);      // für alle Fälle: Hinter dem Vorhang bleibt niemand stecken
}
let losgeschickt = false;
/** «Schicht starten» ist beim Server angekommen, und der Wagen fährt doch nicht, weil gerade noch jemand dazugekommen ist: Dann geht der Vorhang wieder auf. Lädt nur der Ort noch, bleibt er zu */
function dochNicht() { if (!losgeschickt || !inHalle() || stand.z.ab || !stand.z.bereit?.[stand.ich] || mannschaft(stand, ich).every((s) => s.weg || s.bereit)) return; losgeschickt = false; vorhangAuf(true); }
reiseVon(() => ({ stufen: waehlbar(), sterne: ladenLassen('sterne', {}), offen: ALLES_OFFEN }));
const halle = new Halle(ui, { sende, los: aufbrechen, link: () => `${location.origin}/#${code}` }), sparUhr = new SparUhr(ui);

/** Der Zustand kommt ganz neu, vielleicht von einem anderen Ort: Dann wird die Bühne umgebaut, und fehlen die Räume noch, werden sie geholt */
function umziehen(st) {
  if (st.z.ort !== welt.planOrt) miniZu(false);      // zuerst: Danach gibt es seine Station nicht mehr
  const ort = amOrt(st.z.ort).id, reist = ort !== welt.planOrt && !document.body.classList.contains('fahrt') && ich.id; if (reist) vorhangZu(ort, true); if (welt.ortWechseln(ort)) { ich.raum = null; ui.zettelSchritt({ gaeste: {}, gef: {}, sp: {} }); } if (bereiteOrte[raumOrt(ort)]?.fertig) { vorhangAuf(); return; }
  vorhangZu(ort, true, 'Es wird eingerichtet …'); welt.waermer.eilig = welt.verhuellt = true; welt.schaerfe(true); ortBereit(ort).finally(() => { if (st === stand) welt.waermer.eilig = welt.verhuellt = false; }).then(() => { if (st !== stand) return; vorhangAuf(); ui.zettelSchritt({ gaeste: {}, gef: {}, sp: {} }); }, () => { if (netz?.allein) netz.pause = true; ui.verbindung('Das Laden hat nicht geklappt. Bitte die Seite neu laden.'); });
}
let zeitungAb = 0;      // Ab dann darf die Zeitung aufgehen (bild). Aufgehen kann sie erst, wenn auch das Ende selbst angekommen ist: Auf einem langsamen Rechner dauert ein einzelnes Bild manchmal länger als die kurze Pause davor
/** Die Schicht ist vorbei: Fortschritt, Rekord und Titel merken, dann die Zeitung. fremd: Man ist erst jetzt dazugekommen und liest nur mit, für die eigene Laufbahn zählt der Abend nicht */
function zeitungAuf(st, fremd = false) {
  const e = st.z.ende, Z = sparziel(st.z), bald = e.weiter || (Z?.fehlt === 0 ? Z.ort : null); ortBereit(HALLE).then(() => bald && ortBereit(bald)).catch(() => {});      // bald: Das Geld reicht, also geht es wohl gleich dorthin
  if (!e.zu && e.stufe && !fremd) { const { stufe: n, abend: a } = danach({ ...e, bezahlt: st.z.bezahlt }), S = ladenLassen('sterne', {}); if (!(S[e.stufe] >= e.sterne)) { S[e.stufe] = e.sterne; merken('sterne', S); } if (n > ich_.stufe && (!ALLES_OFFEN || e.stufe <= ich_.stufe)) { ich_.stufe = n; merken('stufe', n); } const l = waehlbar(); if (l.includes(n)) waehlen(n, a); else waehlen(l.filter((x) => x <= n).at(-1) ?? l[0]); }
  if (netz?.allein) melde('alleinEnde', { ort: e.ort, abend: e.abend, sterne: e.sterne, geld: e.geld, bedient: e.bedient, vertuscht: e.vertuscht, entdeckt: e.entdeckt, erfuellt: e.erfuellt, motto: (e.motto || []).join('+'), gegangen: e.gegangen, braende: e.braende, sekunden: Math.round(st.z.t) });
  const probe = !!ORTE[st.z.ort]?.probe, wo = probe ? 'rekord.' + st.z.ort : 'rekord', alt = ladenLassen(wo, 0), rekord = e.geld > alt && alt > 0 && !fremd; if (e.geld > alt && !fremd) merken(wo, e.geld);      // jeder Versuch hat seinen eigenen Rekord
  const mein = e.titel?.find((t) => t.von === st.ich), da = ladenLassen('titel', []), neu = !!mein && !da.includes(mein.id); if (neu) merken('titel', [...da, mein.id]); kuecheMerken(st.z);
  const teuer = { bester: ladenLassen('teuerster', 0) }; if (!fremd && e.teuerster?.preis > teuer.bester) { teuer.neu = true; merken('teuerster', e.teuerster.preis); }
  const hier = danach({ ...e, bezahlt: st.z.bezahlt }), neues = regeln(e.ort).laden.some((g) => !st.z.besitz.includes(g) && GERAETE[g].preis <= st.z.kasse), gleich = !probe && !e.zu && !e.weiter && hier.ort === e.ort && Z?.fehlt !== 0 && !neues;      // gleich: Am selben Ort geht es weiter, und in der Halle gäbe es nichts zu kaufen
  ui.zeitung(e, { teuer, gleich, kasse: probe ? null : kassenzeile(st.z, e, postkarte), dann: probe ? null : wieWeiter(st.z, e), rekord, bester: alt, sammlung: { mein, neu, da: neu ? [...da, mein.id] : da }, weiter: () => { if (st.z?.phase !== 'ende') { ui.fensterZu(); return; } vorhangZu(HALLE); setTimeout(() => { ui.fensterZu(); if (st === stand && st.z?.phase === 'ende') sende({ t: 'halle' }); }, VORHANG * 1000); }, menue: verlassen, dazu: welt.buehne?.zeitung?.(e), nochmals: probe || gleich ? () => { ui.fensterZu(); if (st === stand && st.z?.phase === 'ende') sende({ t: 'start' }); } : null });
}
function verdrahten() {
  const st = stand, ort = (m) => m.raum || STATIONEN[m.z]?.raum || st.z.sp[m.wer]?.raum || st.z.gaeste[m.g]?.raum || null; let sagtZuletzt = {};
  st.auf('d', (d) => { if (st !== stand) return; if (['kasse', 'besitz', 'bezahlt', 'vorliebe', 'wirt'].some((x) => x in d)) kuecheMerken(st.z); if ('ziel' in d) zielVorbereiten(); dochNicht(); });
  st.auf('alles', () => { if (st !== stand) return; losgeschickt = false; zeitungAb = 0; umziehen(st); kuecheMerken(st.z); ui.alteSterne = null; if (st.z.phase === 'abend') { ui.karten(null); ui.fensterZu(); if (netz?.allein) { netz.pause = false; ton.pause(document.hidden); } } if (st.z.phase === 'ende' && st.z.ende && !ui.offen) zeitungAuf(st, !st.z.ende.titel?.some((t) => t.von === st.ich)); if (inHalle()) { document.body.classList.add('halle'); ui.fensterZu(); ui.alarm(null); zielVorbereiten(); if (!ladenLassen('hallenrundgang', false)) { merken('hallenrundgang', true); ui.ansageText('Die Lagerhalle', 'Hier fängt jede Schicht an: Geräte auf den gelben Wagen, einsteigen, Geld verdienen. Damit zahlt ihr hier den nächsten Ort an.', 8); } } });
  st.auf('e', (m) => {
    if (st !== stand) return; welt.ereignis(m, st); const r = ort(m), k = KLANG[m.e]; if (k && !(mini && m.wer === ich.id && ['platsch', 'sauber', 'schoepft'].includes(m.e))) ton.klang(k[0], k[1] ?? 1, r && r !== ich.raum ? r : null);
    switch (m.e) {
      case 'tuer': ton.klang('tuer', m.wer === ich.id ? 1 : 0.7); if (m.wer !== ich.id) ton.tuerOffen(); break;
      case 'sagt': { const g = st.z.gaeste[m.g]; if (!g) break; sagtZuletzt[m.g] = m.text; ui.blase('g:' + m.g, m.text, m.zeit); ton.rede(g.figur, m.text, g.raum, 0.55); break; }
      case 'ruf': { const s = st.z.sp[m.wer]; if (!s) break; ui.blase('s:' + m.wer, RUFE[m.i], 2.4); if (s.raum !== ich.raum) ui.meldung(`${s.name}: ${RUFE[m.i]}`); ton.rede('koch' + s.farbe, RUFE[m.i], s.raum, 0.8); break; }
      case 'stern': ui.sternAendert(m.n > 0); ui.meldung(`${m.n > 0 ? '+' : '−'}${Math.abs(m.n) / 2 === 0.5 ? '½' : Math.abs(m.n) / 2} Stern${Math.abs(m.n) > 2 ? 'e' : ''}: ${m.warum}`, m.n > 0 ? 'gut' : 'schlecht'); ton.klang(m.n > 0 ? 'sternplus' : 'sternminus'); break;
      case 'meldung': ui.meldung(m.text, m.art); if (m.art === 'warnung') ton.klang('frage', 0.8); break; case 'sitzt': if (ich.raum === 'k') ton.klang('glas', 0.8); break; case 'bestellung': ton.klang('ding', 0.8); if (m.wunsch) { const g = st.z.gaeste[m.g]; if (g) ui.meldung(`${woGast(g) || g.name} wünscht sich: ${wunschText(g)}`, 'wunsch'); } break; case 'erfuellt': { const g = st.z.gaeste[m.g]; ton.klang('gut'); if (g) ui.meldung(`Wunsch erfüllt: ${wunschText(g)}. ${g.name} ist gerührt.`, 'gut'); break; } case 'zug': abend.zugKommt(m); break; case 'gast': ton.klang('glas', 0.5, 's'); break;
      case 'serviert': if (regeln(st.z.ort).feilschen && m.wer === ich.id && ladenLassen('feilGelernt', 0) < 2) feilTipp = m.g; if (m.vertuscht?.length) { ui.meldung(`Vertuscht: ${m.vertuscht.map((a) => hier().MAKEL[a].was).join(', ')}. Der Gast ahnt nichts.`, 'gut'); ton.klang('gut'); } break;
      case 'ueberzeugt': ton.klang('gut'); ui.ruf(m.frech ? 'Geschluckt!' : 'Aaah!'); break; case 'durchschaut': ton.klang('schlecht'); break;
      case 'entsetzt': { const g = st.z.gaeste[m.g]; ton.klang('kreisch', 0.5); if (g && m.wer !== ich.id) ui.meldung(`${g.name}${woGast(g) ? ` an ${woGast(g)}` : ''} ist entsetzt über den Teller.`, 'warnung'); break; }
      case 'gasttreffer': { const g = st.z.gaeste[m.g]; ton.klang('klatsch'); if (m.wer === ich.id) ui.ruf('Oha!', 'schlecht'); if (g) ui.meldung(`${st.z.sp[m.wer]?.name || 'Jemand'} trifft ${g.name}${woGast(g) ? ` an ${woGast(g)}` : ''}${m.wein ? ' mit der Weinflasche' : m.zutat ? ` mit ${ZUTATEN[m.zutat].ein.replace(/^eine /, 'einer ').replace(/^ein /, 'einem ')}` : ''}.`, 'warnung'); break; }
      case 'saalschreck': if (ich.raum === 's' || (st.z.gaeste[m.g] && welt.durch('s', st.z.gaeste[m.g]) !== null)) ton.klang(m.lacht ? 'lacher' : 'huch', (m.wie === 'nah' ? 0.6 : 0.9) * (ich.raum === 's' ? 1 : 0.6)); break; case 'durchreiche': ton.klang('hui', m.wer === ich.id ? 0.5 : 0.3); break; case 'sauer': ton.klang('schlecht'); break; case 'deckt': ui.meldung('Gut gedeckt! Der Gast sieht nur deinen Rücken.', 'gut'); break;      // saalschreck: Wer an der Durchreiche steht, den hört man auch in der Küche
      case 'zahlt': { const g = st.z.gaeste[m.g]; if (g?.raum === ich.raum && m.n > 0) ui.ruf(`+${m.n}`); break; }
      // Feilschen (feilbild.js zeigt es): Hier steht nur, was man dazu lesen soll
      case 'klack': if (m.wer === ich.id) merken('feilGelernt', Math.min(9, ladenLassen('feilGelernt', 0) + 1)); break; case 'heim': ui.meldung(m.wirt ? `${m.name} geht heim, und euer Geld geht mit.` : `${m.name} geht heim. Der Teller bleibt stehen.`, 'warnung'); break; case 'wirt': ton.klang('tusch', 0.5); ui.ansageText(`${m.name} kommt essen`, `In der Brusttasche: ${WIRTE[st.z.ort].weg ? `noch ${franken(m.geld)} von euren ${franken(ANZAHLUNG[st.z.ort])} Franken. ${WIRTE[st.z.ort].weg}` : `eure ${franken(m.geld)} Franken.`}`, 5); break; case 'verkauft': if (m.wirt) { if (m.n >= m.wirt) { ton.klang('tusch'); ui.ansageText(WIRTE[st.z.ort].weg ? 'Alles, was noch da war, ist wieder da!' : 'Die ganze Anzahlung ist wieder da!', `${m.name} geht zu Fuss heim.`, 5); } else ui.meldung(`${m.name} zahlt ${franken(m.n)} Franken. Es waren einmal eure.`, 'gut'); } else if (m.satt) ui.meldung(`${m.name} hat bezahlt und nichts gegessen.${m.teller ? ' Der Teller ist noch da!' : ''}`, 'gut'); break;
      case 'umgefallen': if (m.n) setTimeout(() => { if (st === stand) ui.ruf(m.n > 8 ? 'Die ganze Polonaise!' : m.n > 2 ? 'Alle neune!' : m.n > 1 ? 'Drei auf einen Streich!' : 'Doppelt!'); }, 700 + m.n * 170); break; case 'ladenschluss': ui.ansageText('Gleich ist Ladenschluss!', 'Jedes «Teurer!» zählt jetzt doppelt.', 3.6); break;
      // Luxus (luxusbild.js zeigt es)
      case 'lieferung': ui.ansageText('Falsche Lieferung!', 'Auf dem goldenen Wagen steht eine Kiste. Sie bewegt sich.', 4); break; case 'kisteAuf': ui.ansageText('1 Hummer, lebend', m.wer === ich.id ? 'Er mag dich. Setz ihn nachher auf einen vollen Teller!' : 'Setzt ihn auf einen vollen Teller, wenn er wieder loslässt!', 4.5); break;
      case 'krebs': if (m.wer === ich.id) { const n = ladenLassen('krebsGelernt', 0); if (n < 2) ui.meldung(n ? 'Ist der Teller leer, zahlt keiner mehr. Verkauf ihn vorher!' : 'Er frisst. Je weniger noch daliegt, desto teurer ist es.', 'gut'); merken('krebsGelernt', Math.min(9, n + 1)); } break;
      case 'leer': ui.meldung(m.kunst ? `${m.name} zahlt das Doppelte für einen leeren Teller. Es ist Kunst.` : m.name ? `Der Hummer hat alles aufgegessen. ${m.name} hat immer noch Hunger.` : 'Der Hummer hat den ganzen Teller aufgegessen.', m.kunst ? 'gut' : 'warnung'); if (m.kunst) ui.ruf('KUNST!'); break;
      case 'haubeNimmt': if (m.wer === ich.id && !ladenLassen('haubeGelernt', 0)) ui.ansageText('Die Silberhaube', 'Darunter passt genau ein Koch. Geh dorthin, wo ein Gast wartet, und servier dich selber.', 4); break; case 'selber': if (m.wer === ich.id && !ladenLassen('haubeGelernt', 0)) { merken('haubeGelernt', 1); ui.ansageText('Pst!', `Warte, bis alle schauen. Dann ${ui.touch ? 'BUH' : 'E'}, bevor er die Haube lüftet.`, 6); } break;
      // Goldener Ochsen: Rösti, Zapfhahn, Glocke, Stammtisch
      case 'roesti': if (!(mini && m.wer === ich.id) && ich.raum === 'k') { ton.klang('klopf', 0.8); ton.klang('zisch', 0.6); } break; case 'roestiNein': ton.klang('schlecht', 0.6); ui.ruf(m.grund === 'gross' ? 'Zu grob! Zurück aufs Brett: kleiner schneiden' : 'Zu wenig für eine Rösti: noch eine Kartoffel dazu'); break;
      case 'gezapft': if (ich.raum === 's') ton.klang('glas', 0.6); if (m.wer === ich.id) ui.ruf({ gut: 'Schöne Stange!', recht: 'Geht als Stange durch', knapp: 'Etwas knapp eingeschenkt', schaum: 'Mehr Schaum als Bier', schal: 'Ohne Krone' }[m.art] || 'Gezapft'); break;
      case 'glocke': if (regeln(st.z.ort).ausgabe === 'glocke') { ton.klang('kuhglocke', m.wer === ich.id ? 1 : 0.85); if (m.wer === ich.id) ui.ruf(!m.gut ? 'Bimbam!' : m.wen?.length > 1 ? `Bimbam! ${m.wen.length} Gäste kommen` : `Bimbam! ${st.z.gaeste[m.wen?.[0]]?.name || 'Der Gast'} kommt`); break; } ton.klang('ding', m.wer === ich.id ? 1 : 0.85); if (m.wer === ich.id) ui.ruf(m.gut ? 'Bim! Die Stube horcht auf' : 'Bim!'); break; case 'stammdurst': if (ich.raum === 's') ton.klang('klopf', 0.9); break; case 'rundeKommt': ton.klang('frage', 0.8); break;
      case 'runde': ton.klang('tusch', 0.8); ui.ruf(`Eine Runde! ${m.n} Stangen an den Stammtisch`); break; case 'rundeDa': ton.klang('gut'); break; case 'deckel': if (ich.raum === 's') { ton.klang('legt', 0.7); ui.ruf(`+${m.n} auf den Deckel`); } break; case 'laune': if (Math.abs(m.n) >= 3 && ich.raum === 's') ton.klang(m.n > 0 ? 'sternplus' : 'sternminus', 0.3); break; case 'entwarnung': ui.alarm(null); if (!m.funde && !m.getragen) ui.ruf('Blitzsauber!'); break;
      // Berghütte: Holzofen, Ei, Fondue, Gondel
      case 'gondel': ton.klang('gong', 0.9); ui.ruf(`Die Gondel kommt: in ${Math.round(m.in)} Sekunden ${m.n} Leute!`); break; case 'gondelDa': if (ich.raum === 's') ton.klang('tuer', 0.7); break; case 'gondelWeg': if (m.n && m.satt >= m.n) ton.klang('tusch', 0.7); break;
      case 'feuerAus': if (ich.raum === 'k') ton.klang('schlecht', 0.7); break; case 'feuerSchwach': if (ich.raum === 'k') ton.klang('frage', 0.7); break; case 'nachgelegt': if (ich.raum === 'k') ton.klang('feuer', 0.7); if (m.wer === ich.id) ui.ruf(['', 'Es zieht wieder', 'Das Feuer brennt gut', 'Der Ofen glüht!'][m.stufe] || ''); break;
      case 'ei': if (m.wer === ich.id) ui.ruf(m.kaputt ? 'Zu fest! Das Gelbe ist geplatzt, Schale im Ei' : 'Sauber aufgeschlagen!', m.kaputt ? 'schlecht' : 'gut'); if (!(mini && m.wer === ich.id) && ich.raum === 'k') ton.klang('knack', m.wer === ich.id ? 1 : 0.5); break; case 'eiNein': ui.ruf('Zu zaghaft: Die Schale hält'); break;
      case 'schwappt': if (r === ich.raum || !r) ton.klang('platsch', 0.6); break; case 'klebt': if (m.wer === ich.id) { ui.ruf('Käse am Schuh! Es zieht Fäden', 'schlecht'); ton.klang('schluerf', 0.9); } break;
      case 'geschieden': if (ich.raum === 'k') ton.klang('schlecht', 0.8); break; case 'fondueRuft': if (ich.raum === 'k') ton.klang('blubb', 0.9); break; case 'tellerZurueck': if (ich.raum === 'k') ton.klang('klirr', 0.5); break;
      case 'antrag': if (ich.raum === 's') ton.klang('frage', 0.9); break; case 'ja': ton.klang('tusch'); ui.ruf(`Sie hat Ja gesagt! +${m.n}`, 'gut'); break;
      case 'kommt': if (netz && !netz.allein) { ui.meldung(`${m.name} kommt in die Küche.`); ton.klang('frage'); } break; case 'geht': ui.meldung(`${m.name} ist gegangen.`); break;
      case 'schuld': {      // «Das war Ada!» (schuld.js): wer hat gepetzt, wen beschuldigt er
        const von = st.z.sp[m.wer], wen = st.z.sp[m.wen]; if (!von || !wen) break; ui.blase('s:' + m.wer, `Das war ${wen.name}!`, 2.4); ton.klang(m.wen === ich.id ? 'huch' : 'frage', 0.9);
        if (m.wen === ich.id) ui.ansageText('Weg da!', `${von.name} sagt, das warst du.`, 1.5); else if (m.wer === ich.id) ui.ansageText('Aus der Bahn!', `Es fliegt gleich zu ${wen.name}, und du stehst vielleicht im Weg.`, 1.5, null, true); else ui.meldung(`${von.name} schiebt es auf ${wen.name}.`); break;
      }
      case 'schuldtreffer': {
        const von = st.z.sp[m.wer], bock = st.z.sp[m.bock], wen = st.z.sp[m.wen], g = st.z.gaeste[m.g]; if (!von || !bock) break; const ich_ = (s) => s?.id === ich.id;
        if (m.wie === 'daneben') { ton.klang('wusch', 0.6); if (ich_(bock)) ui.ruf('Ausgewichen!', 'gut'); else ui.meldung(`${bock.name} weicht aus.`); } else if (m.wie === 'imWeg') { if (ich_(von)) ui.ruf('Wer petzt, muss sich ducken!', 'schlecht'); else ui.meldung(`${von.name} petzt und steht im Weg.`, 'gut'); }
        else if (m.wie === 'treffer') { if (ich_(von)) ui.ruf('Getroffen!', 'gut'); else if (!ich_(bock)) ui.meldung(`${g?.name || 'Der Gast'} trifft ${bock.name}.`); } else ui.meldung(ich_(wen) ? 'Du hattest damit gar nichts zu tun.' : `${wen?.name} hatte damit gar nichts zu tun.`); break;
      }
      case 'streich': {      // wer: wer es war (fehlt, wenn es ein Versehen war), wen: der Koch, den es trifft, g: der Gast
        const tat = st.z.sp[m.wer], o = st.z.sp[m.wen], gast = st.z.gaeste[m.g], mich = m.wen === ich.id; ton.klang(STREICHKLANG[m.art], mich || m.wer === ich.id ? 1 : 0.7, r && r !== ich.raum ? r : null);
        if (mich) { ui.ruf(ERWISCHT[m.art], 'schlecht'); if (mini && ['schreck', 'klatsch'].includes(m.art)) mini.ruck(); else if (m.art !== 'schaum') welt.wackel = Math.max(welt.wackel, 0.7); }
        if (tat && (o || gast) && m.art !== 'schreck' && (!mich || m.art === 'klatsch')) ui.meldung(`${tat.name} ${STREICHTEXT[m.art].replace('#', mich ? 'dich' : (o || gast).name)}.`, m.wer === ich.id ? 'gut' : '');
        break;
      }
      case 'zwickAus': if (m.wer === ich.id) ui.ruf('Er lässt los!'); break;
      case 'wecker': { const fr = STATIONEN[m.z]?.art === 'fritteuse', wo = fr ? (PLAN.FRITTEUSEN.length > 1 ? `Fritteuse ${PLAN.FRITTEUSEN.indexOf(m.z) + 1}` : 'Die Fritteuse') : STATIONEN[m.z]?.rost ? 'Der Rost' : `Pfanne ${PFANNEN.indexOf(m.z) + 1}`; ton.klang(fr ? 'pieps' : 'wecker', ich.raum === 'k' ? 1 : 0.6); ui.meldung(m.was === 'gut' ? `${wo} ist fertig: heraus damit!` : m.was === 'wenden' ? `Der Wecker klingelt: ${wo} wenden!` : `${wo}: schnell, gleich ist es schwarz!`, m.was === 'eilt' ? 'warnung' : ''); break; }
      case 'gekauft': ton.klang('kasse'); ui.meldung(`${st.z.sp[m.wer]?.name || 'Jemand'} kauft: ${GERAETE[m.was].name}. Steht jetzt in Fach ${FACH_VON[m.was].nr}.`, 'gut'); break;
      case 'angezahlt': halle.angezahlt(m.ort, m.wer !== ich.id ? st.z.sp[m.wer]?.name : null); break;
      case 'mitgebracht': ui.meldung(`Neu im Lager: ${m.was.map((g) => GERAETE[g].name).join(', ')} (mitgebracht).`, 'gut'); break;
      // Lagerhalle: aufladen, bereit sein, abfahren
      case 'geladen': ton.klang(m.wurf ? 'gut' : 'legt', 0.9); if (m.wurf && m.wer === ich.id) ui.ruf('Volltreffer!', 'gut'); break; case 'passtNicht': ton.klang('schlecht', 0.6); ui.ruf('Heute kein Platz in dieser Küche'); break; case 'wagenVoll': ton.klang('schlecht', 0.6); ui.ruf('Der Wagen ist voll'); break;
      case 'geraetBoden': { const [k, l] = { wecker: ['wecker', 0.8], spender: ['platsch', 0.8], schneider: ['klirr', 1], fritteuse: ['topfdeckel', 1], spueler: ['bonk', 1], hobel: ['klirr', 0.6], kiste: ['kreisch', 0.7] }[m.geraet] || ['plumps', 0.8]; ton.klang(k, l); break; }
      case 'bereit': if (m.wer !== ich.id) ui.meldung(`${st.z.sp[m.wer]?.name || 'Jemand'} ist bereit.`); break; case 'ziel': if (m.wer !== ich.id) ui.meldung(`${st.z.sp[m.wer]?.name || 'Jemand'} hängt um: ${ORTE[m.ort].name}, ${abendName(m.ort, m.abend)}.`); break;
      case 'wagenFaehrt': ton.klang('hupe', 0.8); vorhangUhr = setTimeout(() => { if (st === stand && st.z.ab) vorhangZu(st.z.ziel); }, Math.max(0, m.in - VORHANG) * 1000); break; case 'wagenWartet': clearTimeout(vorhangUhr); vorhangAuf(true); ton.klang('schlecht', 0.5); break;
      case 'spender': if (m.daneben) { ton.klang('platsch'); if (m.wer === ich.id) ui.ruf('Zu viel gepumpt!'); } break;
      case 'klappe': if (m.wer === ich.id) ui.ruf('Die Klappe!'); break;
      // Chilbi: Die Blasmusik zählt an (m.in Sekunden vorher), dann der Tusch. Wer gerade am Rost steht, spürt ihn im Minispiel
      case 'tusch': if (m.in) { ton.klang('anzaehlen', ich.raum === 's' ? 0.9 : 0.6); ui.meldung('Die Blasmusik zählt an: Gleich kommt der Tusch. Wer hält den Rost fest?', 'warnung'); } else { ton.klang('chilbiTusch', ich.raum === 's' ? 1 : 0.7); if (mini?.rost) mini.ruck(); else welt.wackel = Math.max(welt.wackel, 0.5); ui.ruf('TÄTÄRÄÄ!'); } break;
      case 'klappeSieht': ton.klang('huch', ich.raum === 's' ? 0.9 : 0.6); welt.wackel = Math.max(welt.wackel, 0.3); break;
      case 'eingeschenkt': { const g = st.z.gaeste[m.g]; if (!g || (m.wer !== ich.id && g.raum !== ich.raum && !m.kaffee)) break; if (m.bier) { ton.klang(m.art === 'gut' ? 'gut' : 'glas', 0.8); if (m.wer === ich.id) ui.ruf({ gut: m.stamm ? 'Prost! Der Stammtisch nickt' : m.geld ? `Prost! +${m.geld}` : 'Prost!', recht: m.geld ? `Wohl bekomms. +${m.geld}` : 'Wohl bekomms', knapp: 'Knapp eingeschenkt', schaum: 'Mehr Schaum als Bier!', schal: 'Keine Krone: schal' }[m.art] || 'Prost!'); break; } if (m.fleck) ton.klang('schlecht'); else if (m.art === 'gut') { ton.klang('gut'); if (m.wer === ich.id) ui.ruf(m.kaffee ? (m.geld ? `Wohl bekomms! +${m.geld}` : 'Wohl bekomms!') : m.geld ? `Zum Wohl! +${m.geld}` : 'Zum Wohl!'); } else ton.klang('glas', 0.7); break; }
      // Raststätte: Reisecar, Kaffeemaschine, Tabletts
      case 'car': ton.klang('hupe', ich.raum === 's' ? 1 : 0.7); ui.ansageText('Ein Reisecar biegt ein!', `In ${m.in} Sekunden wollen ${m.n} Leute: ${GERICHTE[m.gericht].name}. Jetzt vorkochen!`, 5); break;
      case 'carWeg': ton.klang(m.alle ? 'gut' : 'schlecht'); ton.klang('hupe', 0.5); ui.meldung(m.alle ? `Der Reisecar fährt weiter: alle ${m.n} satt. Der Chauffeur legt etwas drauf.` : `Der Reisecar fährt weiter: ${m.bedient} von ${m.n} satt.`, m.alle ? 'gut' : 'warnung'); break;
      case 'kaffeeAn': if (ich.raum === 'k') ton.klang('kaffee', 0.8); break; case 'kaffeeUeber': ton.klang('platsch', ich.raum === 'k' ? 0.9 : 0.4); break;
      case 'schluerf': ton.klang('schluerf', m.wer === ich.id ? 1 : 0.6); if (m.wer === ich.id) ui.ruf('Hellwach!'); break;
      case 'tablett': if (ich.raum === 's') ton.klang('legt', 0.5); break; case 'zwoelf': ton.klang('schulglocke'); ui.ansageText('Zwölf Uhr!', `Die gelbe Tür geht auf: ${m.n} haben Hunger.`, 4); break;
      case 'rueckgabe': ton.klang(aufTabletts() ? 'legt' : 'klirr', ich.raum === 'k' ? 0.6 : 0.3); if (ich.raum === 'k' && !aufTabletts()) ui.meldung(`${m.name || st.z.gaeste[m.g]?.name || 'Jemand'} hat draussen gegessen. Der Teller kommt durch die Rückgabe in die Spüle.`); break;
      case 'draussen': if (!aufTabletts()) ui.meldung(`${st.z.gaeste[m.g]?.name || 'Jemand'} findet keinen freien Tisch und isst draussen.`); break;
      case 'bonk': case 'umgehauen': if (m.wer === ich.id) ui.ruf('BONK!'); break; case 'eimer': if (m.wer === ich.id) ui.ruf('Deckel drauf!'); break; case 'poloesch': ui.ruf('Mit dem Po gelöscht!'); break; case 'start': { zeitungAb = 0; if (ORTE[st.z.ort]?.probe) ich.raum = null; const l = m.motto || [];      // «Nochmals» fängt wieder an denselben Plätzen an
        if (l.length) { const g = ladenLassen('gehabt', {}); for (const x of l) g[x] = Math.min(99, (g[x] || 0) + KARTEN.gespielt); merken('gehabt', g); } ton.klang('ende'); if (netz?.allein) melde('allein', { abend: m.abend, ort: st.z.ort });
        const ansagen = () => { if (l.length) ui.ansage(l[0], `${abendName(st.z.ort, m.abend)}: ${l.map((x) => MOTTOS[x].name).join(' + ')}`, l.map((x) => MOTTOS[x].text).join(' '), 4.2 + l.length); else if (m.abend === 1 && ORTE[st.z.ort]?.ankunft && (st.z.stufe || ORTE[st.z.ort].probe)) ui.ansageText(`${ORTE[st.z.ort].name} · ${abendName(st.z.ort, 1)}`, ORTE[st.z.ort].ankunft, ORTE[st.z.ort].probe ? 9 : 7); else ui.ruf(abendName(st.z.ort, m.abend)); if (m.karte?.length && !ORTE[st.z.ort]?.probe) ui.meldung(`Heute auf der Karte: ${m.karte.map((g) => GERICHTE[g].name).join(', ')}${heuteAuch(st.z) ? `. Alles auch mit ${heuteAuch(st.z)}!` : ''}`); };
        if (netz?.allein && !ladenLassen('gelesen', false)) { netz.pause = true; ui.anleitung(() => { merken('gelesen', true); ui.fensterZu(); if (netz) netz.pause = false; ansagen(); }); } else ortBereit(st.z.ort).catch(() => {}).then(() => { if (st === stand) ansagen(); }); break; }      // Beim allerersten Mal wartet die Schicht, bis man die Anleitung gelesen hat
      case 'ende': ton.klang('ende'); ui.alarm(null); welt.schaerfe(true); if (ui.frageTaste) { ui.fensterZu(); ui.frageTaste = null; } zeitungAb = performance.now() + 900; break;
    }
  });
  st.auf('frage', (m) => { ton.klang('frage'); ui.frage({ ...m, text: sagtZuletzt[m.g] }, st.z.gaeste[m.g]?.name || 'Der Gast', (i) => sende({ t: 'name', i })); });
}

// ---------- Anzeigen je Bild ----------
let langsam = 0, qualmt = [], brennt = [];
// Wen man in der Ich-Sicht selbst trägt, liegt unten im Bild (welt.js: getragen): Was er sagt, steht darüber
/** Das Bildchen über dem wartenden Gast: das Steak, wenn eines dabei ist, sonst die erste Zutat */
const gerichtBild = (g) => { const t = GERICHTE[g]?.teile || []; return (t.find((x) => x.z === 'steak') || t[0])?.z || 'teller'; };
const kopfOrt = (f, h = 1.62) => (!f?.visible ? welt.haube.darunter(f) : f.imHand ? { x: welt.b * 0.6, y: welt.h * 0.56 } : welt.schirm(f.position.x, f.position.y + h, f.position.z));
/** Beim ersten Feilschen steht da, was zu tun ist: sobald seine Hand kommt, nicht schon, während er noch fragt, was das sein soll */
let feilTipp = null; function feilErklaeren(z) { const g = z.gaeste[feilTipp]; if (!g || !['wartet', 'schaut'].includes(g.zustand)) feilTipp = null; else if (g.feil && !g.feil.frage && z.t > g.feil.seit - 0.5) { feilTipp = null; ui.ansageText('Da kommt die Hand!', `${ui.touch ? 'Tipp auf «Teurer!»' : 'Drück E'}, bevor sie am Teller ist: Dann kostet es mehr. Aber übertreib es nicht …`, 5, null, true); } }
function anzeigen(dt) {
  const z = stand.z, s = stand.selbst; if (!s) return; ui.schritt(); if (feilTipp) feilErklaeren(z); const hier = { ...s, raum: ich.raum, x: ich.x, z: ich.z, w: ich.w };
  if ((langsam -= dt) < 0) {
    langsam = 0.2; ui.kopf(z); sparUhr.schritt(z); for (const g of Object.values(z.gaeste)) { const o = stand.orte.ga.get(g.id); if (o?.ged !== undefined) g.rest = (o.ged / 100) * g.geduldMax; } ui.zettelSchritt(z); tipp = werte.hinweise && !mini && !s.mini ? hummerTipp(z, s, hinweis(z, hier, tipp)) : null; ui.hinweis(tipp?.text || ''); ui.karten(z.phase === 'wahl' && ui.fensterArt !== 'menue' ? z : null, s.id, (k) => sende({ t: 'stimme', k })); halle.schritt(stand, ich, netz && !netz.allein ? code : null);
    const gast = Object.values(z.gaeste).find((g) => ['zurKueche', 'inKueche'].includes(g.zustand)); if (gast) { const l = []; if (PLAN.HEISS.some((p) => z.gef[p]?.feuer > 0)) l.push('Feuer löschen'); if (Object.values(z.boden).some((b) => b.raum === 'k')) l.push('Boden aufräumen'); if (Object.values(z.pfuetzen).some((p) => p.raum === 'k')) l.push('Pfützen wischen'); if (z.hummer.los) l.push('Hummer fangen'); ui.alarm(gast.dienst ? (gast.zustand === 'inKueche' ? 'KONTROLLGANG!' : 'DER KONDUKTEUR KOMMT!') : gast.zustand === 'inKueche' ? 'KÜCHENBESICHTIGUNG!' : 'JEMAND WILL IN DIE KÜCHE!', l.length ? l.join(' · ') : 'Alles sauber. Lächeln!'); } else ui.alarm(null);
    qualmt = PFANNEN.concat(PLAN.FRITTEUSEN).filter((p) => steht(z, p) && z.gef[p].hitze && !z.gef[p].feuer && z.gef[p].teile.some((t) => Math.max(...t.b) > (STATIONEN[p].art === 'fritteuse' ? 1.9 : HERD.feuerAb))); brennt = PLAN.HEISS.filter((p) => z.gef[p]?.feuer > 0); const feuer = brennt.length, voll = PFANNEN.filter((p) => z.gef[p].teile.length).length; ton.herd(mini && STATIONEN[mini.z].art === 'pfanne' ? Math.max(0, voll - 1) : voll, feuer, qualmt.length); ton.hektik += (Math.min(1, (z.phase === 'abend' ? 0.15 : 0) + Object.keys(z.gaeste).length * 0.08 + feuer * 0.5 + (gast ? 0.45 : 0) + (z.hummer.los ? 0.2 : 0)) - ton.hektik) * 0.15;
  }
  if (['loeschen', 'kippen', 'unterstellen'].includes(gedrueckt?.a) && (haltUhr -= dt) < 0) { haltUhr = 0.16; if (gedrueckt.a === 'unterstellen') gedrueckt.a = 'kippen'; sende({ t: 'tun', ...gedrueckt }); }      // Mensa: Wer nach dem Unterstellen weiter hält, kippt gleich
  ziel = packt = null; if (!mini && !s.mini && !ich.fremd && !ui.kartenE && (!ui.offen || ui.frageTaste)) { ziel = z.phase === 'abend' || inHalle() ? bestesZiel(z, { ...hier, n: ich.neig }, welt.ichSicht) : null; packt = packbar(z, hier, welt.ichSicht) || plagbar(z, hier, welt.ichSicht); } welt.handBereit = !!(ziel || packt);      // packt.art: ein Streich mit dem, was man trägt
  const q = packt && { a: 'packen', text: `${packt.name} ${packt.art ? packt.text : 'packen'}`, taste: 'Q' };      // ein Streich steht auch dann da, wenn man gerade vor einem Gerät steht: Sonst findet ihn niemand
  const feilscht = ziel?.aktionen.some((a) => a.a === 'klack'), tun = ziel?.aktionen.map((a, i) => ({ ...a, taste: a.taste || TASTEN[i] })).filter((a) => a.a !== 'klack' && !(feilscht && NEBENBEI.has(a.a))), teurerTaste = TASTEN[ziel?.aktionen.findIndex((a) => a.a === 'klack')] || '';      // «Teurer!» steht schon auf dem Preiszettel und am Handy auf dem grossen Knopf
  if (ziel && tun.length) { const o = ortVon(z, ziel.id), st = STATIONEN[ziel.id]; ui.knoepfe(welt.schirm(...(welt.buehne?.knopf?.(welt, ziel.id) || [o.x, st ? st.h + (['tisch'].includes(st.art) ? 1.15 : 0.38) : ziel.id[0] === 'g' ? 1.8 : 0.5 + (o.y || 0), o.z])), packt?.art ? [...tun.slice(0, 3), q] : tun, packt?.art ? [...ziel.aktionen.slice(0, 3), q] : ziel.aktionen); } else if (packt) { const f = packt.wen ? welt.figuren.get(packt.wen) : welt.gaeste.get(packt.gast); ui.knoepfe(kopfOrt(f, 1.85), [q], [...(ziel?.aktionen || []), q]); } else ui.knoepfe(null, [], ziel?.aktionen);
  if (ui.touch) { const b = $('t-packen'), t = s.traeger ? 'Zappeln!' : packt?.art ? 'Plagen' : s.hand ? 'Werfen' : 'Packen'; if (b.textContent !== t) b.textContent = t; b.style.opacity = s.hand || packt || s.traeger ? 1 : 0.45; $('daumen').hidden = !!mini || (ui.offen && !ui.frageTaste); $('stick').hidden = !!mini; }
  { const p = packt && (packt.wen ? welt.figuren.get(packt.wen) : welt.gaeste.get(packt.gast)); welt.ring.visible = !!p; if (p) welt.ring.position.set(p.position.x, 0.02, p.position.z); }
  { const P = welt.pfeil; let o = null; if (tipp && !mini) { const t = ortVon(z, tipp.ziel), st = STATIONEN[tipp.ziel]; if (t) o = t.raum === ich.raum ? [t.x, (st ? st.h : 0.2) + (st?.art === 'tisch' ? 1.75 : 0.62), t.z] : ((halb) => { const p = vorTuer(ich.raum, halb ? -0.08 : 0.15); return [p.x, halb ? 1.5 : 2.25, p.z]; })(ich.raum === 's' && !RAUM.s.quer); if (o && ziel?.id === tipp.ziel) o = null; } P.visible = !!o; if (o) { P.position.set(o[0], o[1] + Math.sin(welt.zeit * 5) * 0.07, o[2]); P.rotation.y = welt.zeit * 2; }
    // Ich-Sicht: Liegt das Ziel nicht im Bild, zeigt ein Pfeil am Rand, wohin man sich drehen soll
    let seite = 0; if (o && welt.ichSicht) { const p = welt.schirm(o[0], o[1], o[2]); if (!p || p.x < 30 || p.x > welt.b - 30) { let d = ((Math.atan2(o[0] - ich.x, o[2] - ich.z) - ich.blick + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; seite = d > 0 ? -1 : 1; } } ui.wohin(seite); }
  const l = [];
  // Qualm und Feuer: in der Küche über der Pfanne, im Saal über der Schwingtür (allein merkt man es sonst zu spät)
  if (ich.raum === 'k') for (const p of qualmt) { const q = STATIONEN[p]; l.push({ id: 'q' + p, p: welt.schirm(q.x, q.h + 0.5, q.z), klasse: 'zeichen eilig', zeichen: 'qualm' }); } else if (qualmt.length || brennt.length) { const t = vorTuer('s', RAUM.s.quer ? 0.05 : -0.08, -0.91); l.push({ id: 'qs', p: welt.schirm(t.x, 1.14, t.z), klasse: 'zeichen eilig', zeichen: brennt.length ? 'feuer' : 'qualm' }); }
  for (const [id, f] of welt.figuren) if (id !== ich.id && f.visible && z.sp[id] && id !== packt?.wen && !(welt.ichSicht && s.hand?.art === 'koch' && s.hand.id === id)) l.push({ id: 'n' + id, p: kopfOrt(f, 1.72), klasse: 'namen', text: z.sp[id].name, f: '#' + FARBEN[z.sp[id].farbe].schuerze.toString(16).padStart(6, '0') });
  for (const [id, f] of welt.gaeste) { const g = z.gaeste[id]; if (!g || !f.visible || g.gafft || ui.blasen.some((b) => b.wer === 'g:' + id)) continue; const eilig = (stand.orte.ga.get(id)?.ged ?? 100) < 35 ? ' eilig' : ''; if (g.durst && (g.fest || !g.glas) && ['wartet', 'isst', 'stamm', 'bestellen'].includes(g.zustand)) { const p = kopfOrt(f, 1.7), dazu = ['wartet', 'bestellen'].includes(g.zustand); if (p) l.push({ id: 'd' + id, p: dazu ? { x: p.x + 40, y: p.y + 3 } : p, klasse: 'zeichen ruhig durst' + (g.zustand === 'stamm' ? eilig : ''), zeichen: { kaffee: 'kaffee', zapf: 'bier' }[regeln(z.ort).getraenk] || 'weinglas' }); }      // wartet noch auf den Wein
    if (g.zustand === 'bestellen') l.push({ id: 'g' + id, p: kopfOrt(f, 1.7), klasse: 'zeichen' + eilig, text: '!', nr: nrGast(g) }); else if (g.zustand === 'wartet') l.push({ id: 'g' + id, p: kopfOrt(f, 1.7), klasse: 'zeichen ruhig' + eilig, nr: nrGast(g), bild: gerichtBild(g.gericht) }); }
  if (!mini) welt.buehne?.schilder?.(welt, l, stand, kopfOrt);      // was ein Ort über seinen Gästen zeigt (Hochzeit: wer etwas vom Tablett will)
  if (!mini && z.phase === 'abend') { welt.luxus.schilder(l, z); welt.haube.schilder(l, z, kopfOrt); } welt.feil.schilder(z, !!mini || z.phase !== 'abend', ziel?.id, ui.touch, teurerTaste); ui.schilder_(mini ? mini.schilder() : l); ui.blasenSchritt((w) => { if (mini) return mini.blase?.(w) ?? null; const i = w.slice(2), f = w[0] === 'g' ? welt.gaeste.get(i) : welt.figuren.get(i); return kopfOrt(f, w[0] === 'g' && ziel?.id === z.gaeste[i]?.tisch ? 2.1 : 1.75); });
}

// ---------- Takt ----------
/** Ich-Sicht am Computer: Die Maus gehört dem Blick, ausser ein Fenster oder ein Minispiel braucht den Zeiger. Danach wird sie von selbst wieder eingefangen. */
function zeigerPruefen() {
  const will = welt.ichSicht && !ui.touch && !titel && !mini && !ui.offen && !!stand.selbst && document.hasFocus(); if (!will && eingabe.gesperrt) { eingabe.entsperren(); maus = wieder = true; } else if (will && maus && (stand.z?.phase === 'abend' || (wieder && inHalle())) && !eingabe.gesperrt) { maus = wieder = false; eingabe.sperren(); }      // In der Halle bleibt die Maus frei, bis jemand ins Bild klickt (Link kopieren, Ladeliste). wieder: Sie war gefangen, bis ein Fenster aufging
  const k = $('klickhin'), zeigen = will && !eingabe.gesperrt; if (k.hidden === zeigen) k.hidden = !zeigen;
}
let alt = performance.now(), bilder = 0;
function bild(t) {
  requestAnimationFrame(bild); welt.waermer.schritt(); const roh = (t - alt) / 1000, dt = Math.min(0.05, Math.max(0.001, roh)); alt = t; zeigerPruefen();
  if (titel) { streiche.aus(); if (szene) { szene.schritt(dt); welt.kameraZiel(null, dt); welt.schritt(dt, szene.stand, null); welt.bild(); } } else if (stand.z && stand.ich) { if (!netz) return; if (!(netz.allein && welt.verhuellt)) netz.schritt(dt); abend.setze(stand.z.phase === 'abend' ? stand.z.motto : []); abend.wach = stand.z.phase === 'abend' && (stand.selbst?.wach || 0) > stand.z.t; bewegen(dt); miniPruefen(); if (mini && abend.zeiger?.x !== undefined && abend.zittrig && !ui.touch) mini.zeiger('bewegt', ...abend.zittern('bewegt', abend.zeiger.x, abend.zeiger.y), {}); setzenPruefen(); if (!netz.pause) mini?.schritt(dt); welt.kameraZiel(ich, dt); welt.schritt(netz.pause ? 0.0001 : dt, stand, ich); abend.schritt(netz.pause ? 0.0001 : dt, stand, ich); streiche.schritt(netz.pause ? 0.0001 : dt, stand, ich); if (zeitungAb && stand.z.ende && performance.now() > zeitungAb) { zeitungAb = 0; zeitungAuf(stand); } if (!welt.fremdSicht) anzeigen(dt); if (!welt.verhuellt) welt.bild(); }
  // Läuft es nicht flüssig, wird das Bild etwas gröber statt ruckelig. Solange noch Programme eingerichtet werden, zählt es nicht
  bilder++; if (!welt.waermer.amWerk && welt.guete.bild(roh)) welt.gueteAn();
}
sichtSetzen(werte.sicht); requestAnimationFrame(bild);
if (LOKAL) Object.assign(window, { M: { welt, ui, ton, abend, ich, eingabe, get stand() { return stand; }, get netz() { return netz; }, get mini() { return mini; }, get tipp() { return tipp; }, get ziel() { return ziel; }, get packt() { return packt; }, streiche, HALTEN, get bilder() { return bilder; }, get tempo() { return welt.guete.mittel; }, get STATIONEN() { return STATIONEN; }, freihalten, ortVon, anteil: (t) => koerper(t).anteil } });
