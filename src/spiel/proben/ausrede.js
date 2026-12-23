// Versuch 4 «Das war nur der Zug», der sichtbare Teil: die Frage mit den zwei Zetteln, der gewählte Zettel, der seinen Stempel bekommt und an die Tafel wandert, was dort gerade wahr und was
// abgeschafft ist, die Schilder an den Stationen, wie viele bedient sind, und am Schluss die Stille mit Röbis letzter Frage. Regeln: ../../gemeinsam/proben/ausrede.js
import { Group } from 'three';
import { AUSREDEN, ANTWORTEN, W, hungrig, pommes } from '../../gemeinsam/proben/ausrede.js';
import { FARBEN, MOTTOS } from '../../gemeinsam/daten.js';
import { STATIONEN, PLAN } from '../../gemeinsam/grundriss.js';
import { FARBE } from '../teilchen.js';
import { foto } from '../bildchen.js';
import { stueckNetz } from '../essen.js';
import { bauen } from '../stoffe.js';
import { stoff } from '../../gemeinsam/bau.js';
import { BILD } from '../oberflaeche.js';

const E = (art, klasse = '', text = '') => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
const STIL = `body.ausrede #uhr,body.ausrede #zettel,body.ausrede #alarm{display:none}body.ausrede #meldungen{top:auto;bottom:calc(16px + var(--unten,0px))}body.ausrede #ansage{top:calc(10px + var(--oben,0px))}body.ausrede #klickhin{top:67%}body.ausrede #sprache>div:has(.blase){z-index:1}
#ausr{position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden;font-size:clamp(12.5px,1.95vmin,23px);line-height:1.14;color:#fff4dc}#ausr[hidden]{display:none}
#ausr .ausr-zahl{position:absolute;left:calc(12px + var(--links,0px));top:calc(10px + var(--oben,0px));width:9.6em;padding:.3em .6em .75em;text-align:center;border:.18em solid #e3ac35;border-radius:.9em;background:linear-gradient(#1c4a31,#0f2a1b);box-shadow:0 4px 12px #0007}#ausr .ausr-zahl b{display:inline-block;font-size:2.9em;line-height:1;color:#ffd76a}#ausr .ausr-zahl span{display:block;font-size:.95em}#ausr .ausr-zahl i{position:absolute;left:.7em;right:.7em;bottom:.32em;height:.24em;border-radius:.2em;background:#e3ac35;transform-origin:0 0}#ausr .ausr-zahl.eilt i{background:#ff6a4a}#ausr .ausr-zahl b.hops{animation:ausr-hops .3s}
#ausr .ausr-tafel{position:absolute;left:calc(12px + var(--links,0px));top:calc(10px + 6.7em + var(--oben,0px));min-width:9.6em;max-width:17em;padding:.5em .75em .6em;border:.26em solid #a87a3e;border-radius:.4em;background:repeating-linear-gradient(#202226 0 .44em,#121316 .44em .52em);box-shadow:0 4px 12px #0008}#ausr .ausr-tafel h5{margin:.05em 0 .15em;font:inherit;font-size:.76em;letter-spacing:.05em;color:#f4e9cf;opacity:.72}#ausr .ausr-tafel .weg{margin-top:.5em}
#ausr .ausr-zeile{display:flex;gap:.36em;align-items:baseline;white-space:nowrap;font-size:1.02em;padding:.1em 0;transform-origin:0 50%;animation:ausr-klappt .34s cubic-bezier(.3,1.5,.6,1)}#ausr .ausr-zeile em{font-style:normal;color:var(--f)}#ausr .ausr-zeile b{margin-left:auto;padding-left:.5em;color:#ff9a80;font-size:.86em}#ausr .ausr-zeile s{text-decoration-thickness:.15em;text-decoration-color:#ef4334}#ausr .ausr-zeile.wackelt{animation:ausr-wackelt .5s}#ausr .ausr-zeile.ab{animation:ausr-faellt .5s forwards ease-in}
#ausr .ausr-karte{position:absolute;left:50%;top:calc(10px + var(--oben,0px));width:min(40vw,36em);transform:translate(-50%,-140%);visibility:hidden;transition:transform .2s cubic-bezier(.3,1.35,.5,1),visibility 0s .2s}#ausr .ausr-karte.da{transform:translate(-50%,0);visibility:visible;transition:transform .2s cubic-bezier(.3,1.35,.5,1)}#ausr .ausr-karte.fort{transition:none;opacity:0}
#ausr .ausr-frage{padding:.42em .9em .55em;text-align:center;background:#fffaea;color:#1b1206;border:.15em solid #cfa85f;border-radius:1em;box-shadow:0 .3em 1.3em #000a}#ausr .ausr-frage small{display:block;font-size:.84em;color:#8e1c3c}#ausr .ausr-frage b{display:block;margin:.05em 0 .1em;font-size:1.72em;line-height:1.06}#ausr .ausr-frage span{display:block;font-size:.88em;color:#6b5527}#ausr .ausr-frage span:empty{display:none}
#ausr .ausr-wahl{display:grid;grid-template-columns:1fr 1fr;gap:.7em;margin-top:.45em}#ausr .ausr-wahl.eins{grid-template-columns:1fr}
.ausr-zettel{position:relative;display:flex;align-items:center;gap:.6em;min-height:3.3em;padding:.4em .75em .55em .6em;font-size:1.08em;text-align:left;background:#ffe58a;color:#1b1206;border-radius:.16em;box-shadow:0 .25em .8em #0009;overflow:hidden}.ausr-zettel kbd{flex:none;width:1.45em;border:0;padding:0;font:inherit;font-size:1.75em;line-height:1.45em;text-align:center;border-radius:.28em;background:#17301f;color:#ffe58a;box-shadow:none}.ausr-zettel i{position:absolute;left:0;right:0;bottom:0;height:.26em;background:#c4262c;transform-origin:0 0}
#ausr .ausr-wahl .ausr-zettel{pointer-events:auto;cursor:pointer;rotate:-1deg;transition:filter .1s}#ausr .ausr-wahl .ausr-zettel+.ausr-zettel{rotate:1deg}#ausr .ausr-karte.zu .ausr-zettel{filter:grayscale(1) brightness(.74)}#ausr .ausr-karte.auf .ausr-zettel{animation:ausr-auf .25s}#ausr .ausr-zettel.gedrueckt{scale:.95}
#ausr .ausr-beleg{position:absolute;left:0;top:0;font-size:1em;will-change:transform;transform-origin:0 0;overflow:visible}#ausr .ausr-beleg u{position:absolute;right:-.5em;bottom:-.75em;padding:.12em .5em .18em;font-size:1.06em;text-decoration:none;border-radius:.3em;background:var(--f);color:#fff;box-shadow:0 .15em .5em #0008;rotate:-4deg;animation:ausr-stempel .18s}#ausr .ausr-beleg.wartet{animation:ausr-zittert .12s infinite alternate}
#ausr .ausr-wahr{position:absolute;left:50%;top:50%;padding:.02em .3em .08em;font-size:2.3em;line-height:1.1;color:#c4262c;border:.11em solid #c4262c;border-radius:.18em;background:#fff4dcd9;transform:translate(-50%,-50%) rotate(-9deg);animation:ausr-stempel .16s}
#ausr .ausr-faellt{position:absolute;left:0;top:0;animation:ausr-faellt .55s forwards ease-in}
.ausr-schilder{position:absolute;inset:0;font-size:clamp(12.5px,1.95vmin,23px);line-height:1.14}.ausr-schild{position:absolute;left:0;top:0;will-change:transform}.ausr-schild>div{position:absolute;transform:translate(-50%,-100%) rotate(-2deg);white-space:nowrap;padding:.2em .6em .3em;font-size:1.12em;background:#ffe58a;color:#1b1206;border-radius:.16em;box-shadow:0 .2em .7em #000a}.ausr-schild b{margin-right:.35em;font-size:1.35em;color:#8e1c3c}.ausr-schild.links>div{transform:translate(0,-50%) rotate(-2deg)}.ausr-schild.rechts>div{transform:translate(-100%,-50%) rotate(2deg)}.ausr-schild.links>div::before{content:'◀';margin-right:.5em;color:#8e1c3c}.ausr-schild.rechts>div::after{content:'▶';margin-left:.5em;color:#8e1c3c}.ausr-schild.aus>div{padding:.1em .45em .16em;background:#fff4dce6;color:#c4262c;border:.13em solid #c4262c;box-shadow:none}
#ausr .ausr-plus{position:absolute;left:0;top:0;margin:-1.2em 0 0 -1em;width:2em;text-align:center;font-size:1.5em;color:#fff4dc;-webkit-text-stroke:.16em #3a1a06;paint-order:stroke fill;opacity:0}#ausr .ausr-plus.zwei{font-size:2.7em;color:#ffd76a}#ausr .ausr-plus.da{animation:ausr-steigt .95s ease-out}
#ausr .ausr-rest{position:absolute;left:50%;top:calc(6px + var(--oben,0px));transform:translateX(-50%);font-size:5.2em;line-height:1;color:#ff8a5a;-webkit-text-stroke:.09em #2a0f04;paint-order:stroke fill;animation:ausr-hops .3s}
#ausr .ausr-ich{position:absolute;left:50%;bottom:24%;transform:translateX(-50%);padding:.35em .9em .45em;font-size:1.1em;background:#fffaea;color:#1b1206;border:2px solid #cfa85f;border-radius:1em;box-shadow:0 3px 10px #0006}
body.ausr-still :is(.ausr-schilder,#sprache,#knoepfe,#tasten,#steuer,#hinweis,#meldungen,#visier,#wohin,#klickhin){visibility:hidden}#ausr .ausr-stille{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,#0000 36%,#0c0502c8);opacity:0;transition:opacity .12s}#ausr.still .ausr-stille{opacity:1}#ausr.still .ausr-karte{top:17%;width:min(62vw,40em);font-size:1.16em}#ausr.still .ausr-zahl,#ausr.still .ausr-tafel{opacity:.35}
.ausr-blatt{columns:2;column-gap:20px;font-size:14.5px;line-height:1.22;text-align:left}.ausr-blatt p{margin:0 0 5px;break-inside:avoid}.ausr-blatt em{font-style:normal;color:#8a7448;white-space:nowrap}.ausr-blatt .ausr-schuld{column-span:all;margin:4px 0 0;padding-top:6px;border-top:1px solid #b9a67c;text-align:center;font-size:17px;color:#8e1c3c}
@media (max-width:760px){.ausr-blatt{columns:1;font-size:13px}}
@media (max-height:520px) and (min-aspect-ratio:1/1){#ausr .ausr-karte{width:min(54vw,36em)}#ausr.still .ausr-karte{top:4%}#ausr .ausr-beleg u{left:calc(100% - .6em);right:auto;bottom:.15em;white-space:nowrap}#ausr .ausr-tafel{top:calc(10px + 6em + var(--oben,0px));font-size:.92em}body.ausrede #ansage{margin-left:42px}}
@media (max-height:520px),(max-width:640px){#ausr .ausr-tafel{max-width:none}#ausr .ausr-tafel .voll{display:grid;grid-template-columns:auto auto;column-gap:1.2em}#ausr .voll .ausr-zeile em{display:none}#ausr.still .ausr-tafel{opacity:0}}
@media (max-aspect-ratio:4/5){body.ausrede #ansage{top:calc(62px + var(--oben,0px))}#ausr .ausr-karte{top:calc(62px + var(--oben,0px));width:calc(100vw - 18px)}#ausr .ausr-zahl{padding:.15em .6em .5em;width:auto;display:flex;align-items:baseline;gap:.4em}#ausr .ausr-zahl b{font-size:2.1em}#ausr .ausr-tafel{top:calc(62px + var(--oben,0px));font-size:.94em;transition:transform .2s}#ausr:has(.ausr-karte.da) .ausr-tafel{transform:translateY(12.2em)}body.ausrede:has(#ansage:not([hidden])) #ausr .ausr-tafel{transform:translateY(8.6em)}body.ausrede #meldungen{bottom:calc(232px + var(--unten,0px))}#ausr.still .ausr-karte{width:calc(100vw - 18px)}#ausr .ausr-rest{font-size:4.2em}}
@keyframes ausr-hops{35%{transform:scale(1.4)}}@keyframes ausr-klappt{from{transform:rotateX(90deg)}}@keyframes ausr-wackelt{20%,60%{transform:translateX(-.35em) rotate(-3deg)}40%,80%{transform:translateX(.35em) rotate(3deg)}}@keyframes ausr-faellt{to{translate:1.5em 34vh;rotate:38deg;opacity:0}}@keyframes ausr-auf{40%{scale:1.07}}@keyframes ausr-stempel{from{scale:2.6;opacity:0}}@keyframes ausr-zittert{from{rotate:-.7deg}to{rotate:.9deg}}@keyframes ausr-steigt{0%{opacity:0;translate:0 .5em;scale:.5}15%{opacity:1;translate:0 0;scale:1.15}70%{opacity:1}100%{opacity:0;translate:0 -2em}}`;

// ---------- Anzeige ----------
let kasten = null, K = {}, welt = null, zeit = 0, spielzeit = 0, L = null, STELLEN = {}, drueben = null;
const leer = () => ({ n: 0, seit: 0, verzug: 0, offen: false, zu: null, gewaehlt: false, krachUm: -9, schreckBis: -9, gehopst: new Set(), nicktBis: -9, bebtAb: 9e9, bebtBis: -9, zuege: 0, ansageWeg: false, tanztBis: -9, zeilen: new Map(), kommt: new Map(), naechste: 0, gelernt: false, geld: -1, rest: 0, zurueck: new Set(), plan: [], still: false, stillBis: 0, ichBis: 0, taste: null, fertig: 0, sperre: 1, frage: null, wen: null, motto: null });
const farbe = (f) => (f === null || f === undefined ? '#7a6a4a' : '#' + (FARBEN[f]?.schuerze ?? 0x7a6a4a).toString(16).padStart(6, '0'));
/** Dieselbe Farbe, aber heller: Auf der dunklen Tafel liest man das Blau sonst nicht */
const hell = (f) => { if (f === null || f === undefined) return '#d8c9a4'; const n = FARBEN[f]?.schuerze ?? 0xd8c9a4, m = (s) => Math.round(((n >> s) & 255) * 0.55 + 255 * 0.45); return `rgb(${m(16)},${m(8)},${m(0)})`; };
const spaeter = (in_, tu) => L.plan.push({ ab: zeit + in_, tu }), laut = (k, l = 1, r = null) => welt.draht.ton.klang(k, l, r);
function anzeigen() {
  if (kasten) return; const s = E('style'); s.textContent = STIL; kasten = E('div'); kasten.id = 'ausr'; K.zahl = E('div', 'ausr-zahl'); K.n = E('b', '', '0'); K.lauf = E('i'); K.zahl.append(K.n, E('span', '', 'bedient'), K.lauf);
  K.tafel = E('div', 'ausr-tafel'); K.welt = E('div'); K.arbeit = E('div'); K.weg = E('h5', 'weg', 'Abgeschafft'); K.jetzt = E('h5', '', 'Jetzt wahr'); K.tafel.append(K.jetzt, K.welt, K.weg, K.arbeit); K.karte = E('div', 'ausr-karte'); K.frage = E('div', 'ausr-frage'); K.wahl = E('div', 'ausr-wahl'); K.karte.append(K.frage, K.wahl); K.rest = E('div', 'ausr-rest'); K.ich = E('div', 'ausr-ich'); K.rest.hidden = K.ich.hidden = K.tafel.hidden = true;
  K.plus = Array.from({ length: 12 }, () => E('div', 'ausr-plus')); K.plusNr = 0; K.schilder = new Map(); K.unten = E('div', 'ausr-schilder'); document.getElementById('schirm').prepend(K.unten);      // die Schilder liegen unter allem anderen: Der Knopf an der Station und was jemand sagt sind wichtiger
  kasten.append(s, E('div', 'ausr-stille'), ...K.plus, K.zahl, K.tafel, K.rest, K.ich, K.karte); document.body.append(kasten);
}
/** Alles auf Anfang: neue Runde, oder die Küche zieht weiter */
function leeren() {
  if (!kasten) return; for (const e of kasten.querySelectorAll('.ausr-beleg,.ausr-faellt')) e.remove(); K.unten.replaceChildren(); K.schilder.clear(); K.welt.replaceChildren(); K.arbeit.replaceChildren(); K.karte.className = 'ausr-karte'; K.tafel.hidden = K.rest.hidden = K.ich.hidden = true; K.zahl.classList.remove('eilt'); if (L?.taste && welt?.draht.ui.frageTaste === L.taste) welt.draht.ui.frageTaste = null; laufen(); L = leer();
}
const zettelE = (nr, text) => { const e = E('div', 'ausr-zettel'); e.append(E('kbd', '', String(nr + 1)), E('span', '', text)); return e; };

// ---------- Die Frage ----------
function auf(z, f) {
  const { ton, ui } = welt.draht, g = z.gaeste[f.g]; Object.assign(L, { offen: true, gewaehlt: false, zu: null, frage: f, sperre: Math.max(0.1, f.ab - z.t) }); if (ui.offen && ui.frageTaste) ui.fensterZu();      // die Liste der Rufe benutzt dieselben Tasten
  K.frage.replaceChildren(E('small', '', f.name), E('b', '', f.text), E('span', '', f.grund)); K.zettel = f.l.map((x, i) => { const e = zettelE(i, (f.art === 'schluss' ? ANTWORTEN : AUSREDEN)[x].sagt); e.append(E('i')); e.onpointerdown = (ev) => { ev.preventDefault(); ev.stopPropagation(); waehlen(i); }; return e; }); K.wahl.replaceChildren(...K.zettel); K.wahl.classList.toggle('eins', f.l.length === 1); K.karte.className = 'ausr-karte zu'; void K.karte.offsetWidth; K.karte.classList.add('da');
  document.getElementById('ansage').hidden = true; laut('frage', 0.55); if (g) { ton.rede(g.figur, f.text, 'nah', f.art === 'schluss' ? 0.8 : 0.5); const a = welt.gaeste.get(g.id); if (a) a.redetBis = welt.zeit + 1.5; }
}
function waehlen(i) { const f = L?.frage; if (!L?.offen || L.gewaehlt || !f?.l[i]) return; if (spielzeit < f.ab) { laut('klick', 0.35); return; } if (L.gedrueckt === f.n && zeit < L.druckBis) return; L.gedrueckt = f.n; L.druckBis = zeit + 0.4; K.zettel.forEach((x, j) => x.classList.toggle('gedrueckt', j === i)); welt.draht.sende({ t: 'name', i }); }      // ging er unterwegs verloren, darf man nach einem Augenblick nochmals
function zu() { L.offen = false; L.frage = null; K.karte.classList.remove('da', 'zu', 'auf'); }
/** Jemand hat geantwortet: Der Zettel bekommt den Namen des Schwindlers und bleibt klein oben stehen, bis er wahr ist. Der andere fällt herunter */
function geantwortet(m, z) {
  const { ton, ui } = welt.draht, da = L.offen, r = ((da && K.zettel[m.i]) || K.karte).getBoundingClientRect(), andere = da ? K.zettel.filter((e, j) => j !== m.i) : []; L.fertig = m.n; L.nicktBis = zeit + 2; L.wen = m.g;
  if (m.wer) { const f = welt.figuren.get(m.wer); ui.blase('s:' + m.wer, m.text, 1.8); ton.rede('koch' + (m.farbe ?? 0), m.text, m.schluss ? 'nah' : z.sp[m.wer]?.raum || 'k', m.schluss ? 1.7 : 1); if (f) f.redetBis = welt.zeit + 1.6; laut('klopf', 0.9); }
  if (m.schluss) { L.gewaehlt = true; L.stillAb = Math.min(L.stillAb, zeit - SCHNITT); for (const e of andere) e.style.opacity = 0.2; spaeter(m.wer ? W.nachhall : 0, () => laut('schulglocke', 0.6)); return; }      // jetzt sieht man, wer das sagt und wie es um ihn herum aussieht. Erst dann läutet es
  for (const x of andere) { const q = x.getBoundingClientRect(), e = E('div', 'ausr-faellt'); e.append(x); Object.assign(e.style, { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px' }); kasten.append(e); spaeter(0.6, () => e.remove()); }
  const e = E('div', 'ausr-zettel'), b = Math.min(r.width || 260, innerWidth * 0.7), oben = parseFloat(getComputedStyle(K.karte).top) || 12; e.classList.add('ausr-beleg'); e.append(E('span', '', m.text), E('u', '', m.wer ? m.name : 'von selbst')); e.style.setProperty('--f', farbe(m.farbe)); e.style.width = b + 'px'; e.style.transform = `translate(${r.left}px,${r.top}px)`; K.beleg?.remove(); K.beleg = e; kasten.append(e);
  zu(); K.karte.classList.add('fort'); spaeter(0.3, () => K.karte.classList.remove('fort')); void e.offsetWidth; e.style.transition = 'transform .22s cubic-bezier(.3,1.2,.5,1)'; e.style.transform = `translate(${(innerWidth - b) / 2}px,${oben}px)`; spaeter(0.25, () => e.classList.add('wartet')); if (m.was !== 'zug') spaeter(0.5, () => laut('trommel', 0.75));      // beim Zug läutet es stattdessen schon
}
/** Es ist wahr: Stempel darauf, und ab damit an die Tafel */
function istWahr(m) {
  const e = K.beleg; K.beleg = null; if (m.was !== 'zug' && m.was !== 'blas') laut('gong', 0.8); laut('klopf', 1); welt.wackel = Math.max(welt.wackel, m.was === 'zug' ? 1.1 : 0.35); if (!e) return; L.kommt.set(m.was, zeit + 0.9); e.classList.remove('wartet'); e.append(E('div', 'ausr-wahr', 'WAHR'));
  spaeter(0.55, () => { const t = (K.tafel.hidden ? K.zahl : K.tafel).getBoundingClientRect(); e.style.transition = 'transform .34s cubic-bezier(.5,0,.8,.6),opacity .34s'; e.style.opacity = 0.25; e.style.transform = `translate(${t.left + 10}px,${t.top + (K.tafel.hidden ? t.height + 14 : 24)}px) scale(.34)`; laut('wusch', 0.5); }); spaeter(0.9, () => { e.remove(); laut('karte', 0.8); });
}

// ---------- Die Tafel ----------
function tafel(z) {
  const l = z.wahr || []; for (const w of l) {
    let r = L.zeilen.get(w.id); const a = AUSREDEN[w.id], wer = w.wer ? w.name : 'ein Gast';
    if (!r) { if (zeit < (L.kommt.get(w.id) ?? 0) || (z.finale && zeit < L.naechste)) continue; if (z.finale) { L.naechste = zeit + 0.35; laut('ding', 0.6); } const e = E('div', 'ausr-zeile'); if (a.welt) { const n = E('em', '', `(${wer})`), b = E('b'); n.style.setProperty('--f', hell(w.farbe)); e.append(E('span', '', a.tafel), n, b); r = { e, b, n: 0 }; K.welt.append(e); } else { e.append(E('s', '', a.tafel)); r = { e, n: 0 }; K.arbeit.append(e); } L.zeilen.set(w.id, r); }
    if (r.b && w.stuerze !== r.n) { r.n = w.stuerze; r.b.textContent = `${w.stuerze}×`; r.e.style.animation = 'none'; void r.e.offsetWidth; r.e.style.animation = ''; r.e.classList.add('wackelt'); }
  }
  for (const [id, r] of L.zeilen) if (!l.some((w) => w.id === id)) { L.zeilen.delete(id); r.e.className = 'ausr-zeile ab'; spaeter(0.5, () => r.e.remove()); } const n = L.zeilen.size; K.tafel.hidden = !n; K.jetzt.hidden = !K.welt.childElementCount; K.weg.hidden = !K.arbeit.childElementCount; K.welt.classList.toggle('voll', K.welt.childElementCount > 4); K.arbeit.classList.toggle('voll', K.arbeit.childElementCount > 4);
}

// ---------- Stille für die letzte Frage ----------
const SCHNITT = 1.5, koeche = (z, liegt) => [...welt.figuren].filter(([id]) => z.sp[id]?.raum === 'k' && z.sp[id].liegt > 0 === liegt).map(([id, f]) => (id === welt.draht.ich.id ? welt.draht.ich : f.position)), je = (quer, hoch) => (welt.seite < 1 ? hoch : quer);      // nach so vielen Sekunden sieht man, was Röbi sieht; je: quer oder im Hochformat
/** Zuerst sieht man Röbi, wie er mitten unter den Leuten aus dem Car steht und fragt: Sonst sähe ihn nur, wer gerade zur Durchreiche schaut. Steht einer von uns davor, geht es näher heran */
function zuRoebi(z, nah) { const g = z.gaeste[L.wen], q = g?.z ?? -0.56, vorn = nah || koeche(z, false).some((p) => p.x > 0.5 && Math.abs(p.z - q) < 0.75); return { gast: null, von: vorn ? [2.95, 1.62, q] : [1.2, 1.75, q], nach: [(g?.x ?? -2.35) + PLAN.DURCH.d, 1.05, q], fov: vorn ? je(56, 72) : je(42, 58) }; }
/** Dann durch seine Augen, was hier wirklich los ist, am liebsten einen, der liegt. Liegt er gleich unter der Theke, beugt er sich dafür herein. Oben hängt die Karte, darum schaut er etwas über ihn hinweg */
function durchRoebi(z) {
  const liegt = koeche(z, true), l = liegt.length ? liegt : koeche(z, false), nah = liegt.length > 0 && liegt.every((p) => p.x > 1.4), mitte = (a) => (l.length ? (welt.seite < 1 ? l[0][a] : l.reduce((s, p) => s + p[a], 0) / l.length) : a === 'x' ? 0.6 : -0.5), x = mitte('x'), q = mitte('z');
  const von = nah ? [3.58, 1.86, Math.max(-1.1, Math.min(0.8, q))] : [4.6, 1.6, -0.45], fov = nah ? je(60, 74) : je(50, 66), d = Math.hypot(x - von[0], q - von[2]), hoch = Math.atan2((liegt.length ? 0.3 : 0.75) - von[1], d) + fov * 0.003; return { gast: L.wen, von, nach: [x, von[1] + Math.tan(hoch) * d, q], fov };
}
function erstarren(z) {
  if (L.still) return; const { ton } = welt.draht, nah = welt.raum !== 'k'; Object.assign(L, { still: true, stillAb: zeit, zweites: false, wen: z.frage.g }); kasten.classList.add('still'); document.body.classList.add('ausr-still'); K.ich.hidden = true;
  if (ton.c) { for (const k of ['k', 's']) ton.hin(ton.kanal[k].musik.gain, 0, 0.012); ton.gemurmel = ton.geklapper = ton.c.currentTime + 99; } if (nah) welt.zeigeRaum('k', true); welt.fremdSicht = zuRoebi(z, nah); spaeter(0.24, () => laut('schluck', 0.8));      // wer gerade drüben ist, sieht dasselbe wie die andern
}
/** Erst einen Augenblick nach dem Schnitt steht alles still: Die eigene Figur war in der Ich-Sicht vielleicht noch nie im Bild und muss sich noch hinstellen */
function stille(z) { const t = zeit - L.stillAb; if (t > 0.09) welt.halt = true; if (t > SCHNITT && !L.zweites) { L.zweites = true; welt.fremdSicht = durchRoebi(z); } }
function laufen() { if (!L?.still) return; L.still = false; kasten.classList.remove('still'); document.body.classList.remove('ausr-still'); welt.halt = false; welt.fremdSicht = null; const r = welt.draht.ich.raum; if (r && r !== welt.raum) welt.zeigeRaum(r, true); const { ton } = welt.draht; ton.setze(); if (ton.c) ton.gemurmel = ton.geklapper = ton.c.currentTime + 1; }

/** Wo die Schilder hängen: an der Truhe, zwischen den Fritteusen, über den Tellern und vorne an der Theke (über der Durchreiche reden die Gäste). Von oben hängen sie tiefer, sonst verdecken sie den Gast dahinter */
const stellen = (ich) => { const S = STATIONEN, [a, b] = PLAN.FRITTEUSEN, k = S.kartoffel, t = S.teller; return { pommes: ich ? [k.x, k.h + 0.72, k.z] : [k.x + 0.75, 0.3, k.z + 0.1], fritt: [(S[a].x + S[b].x) / 2, S[a].h + (ich ? 0.78 : 0.5), S[a].z], teller: ich ? [t.x, t.h + 0.92, t.z] : [t.x - 0.4, 0.55, t.z + 0.25], luke: [S.pass2.x - 0.36, 0.6, S.pass2.z] }; };
/** Was sie alle wollen: eine Tüte Pommes. Einmal fotografiert, für die Zeichen über den Köpfen */
function tuete(w) { const g = new Group(); for (let i = 0; i < 7; i++) { const u = i - 3, m = stueckNetz(Object.assign(pommes(i, false), { k: 1, b: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8] })); m.position.set(u * 0.032, 0.06 - Math.abs(u) * 0.012 + (i % 2) * 0.022, (i % 2) * 0.03 - 0.015); m.rotation.z = Math.PI / 2 - u * 0.13; g.add(m); } g.add(bauen((b) => { b.mit(stoff(0xc4262c)).kasten(-0.105, -0.13, -0.045, 0.105, 0.035, 0.045, 0.012); b.mit(stoff(0xfff4dc)).kasten(-0.107, -0.075, -0.047, 0.107, -0.03, 0.047, 0.004); })); return foto(w, g, { von: [0.15, 0.25, 1], weit: 0.92 }); }
function stationen(w, z) {
  const jetzt = {}; if (w.raum === 'k' && z.phase === 'abend' && !L.still) {
    if (!L.gelernt) Object.assign(jetzt, { pommes: ['1', 'Pommes'], fritt: ['2', 'Frittieren'], teller: ['3', 'Teller'], luke: ['4', 'Hinüber'] }); const da = (id) => z.gesagt?.includes(id) && zeit >= (L.kommt.get(id) ?? 0);
    if (da('roh')) jetzt.fritt = ['', 'abgeschafft']; if (da('teller')) jetzt.teller = ['', 'abgeschafft']; if (da('selbst') && L.gelernt) jetzt.pommes = [' ', 'Selbstbedienung']; if (da('luftpost') && L.gelernt) jetzt.luke = [' ', w.draht.ui.touch ? 'Werfen' : 'Werfen: Q'];
  }
  const wo = STELLEN[w.ichSicht ? 'ich' : 'oben'], ich = w.draht.ich, rand = { links: 0, rechts: 0 }, voll = L.offen || K.beleg || !K.rest.hidden || !document.getElementById('ansage').hidden;      // voll: Oben hängt eine Karte oder die Uhr, darunter schaute ein Schild nur halb hervor
  for (const k in jetzt) { const [nr, text] = jetzt[k], sig = nr + text; let r = K.schilder.get(k); if (!r) { r = { e: E('div', 'ausr-schild'), d: E('div') }; r.e.append(r.d); K.unten.append(r.e); K.schilder.set(k, r); } if (r.sig !== sig) { r.sig = sig; r.seite = ''; r.e.className = 'ausr-schild' + (nr ? '' : ' aus'); r.d.replaceChildren(...(nr.trim() ? [E('b', '', nr)] : []), text); } const p = w.schirm(...wo[k]), da = p && p.x > 40 && p.x < innerWidth - 40, sicht = da && !(voll && p.y < innerHeight * 0.3 && Math.abs(p.x - innerWidth / 2) < innerWidth * 0.27 + 60); let seite = '';
    if (!da && !L.gelernt && w.ichSicht && ich) { let d = ((Math.atan2(wo[k][0] - ich.x, wo[k][2] - ich.z) - ich.blick + 9.42478) % 6.28319) - 3.14159; if (d < -3.14159) d += 6.28319; seite = d > 0 ? 'links' : 'rechts'; }      // Ich-Sicht: Was nicht im Bild ist, wartet am Rand, bis man sich dorthin dreht
    if (r.seite !== seite) { if (r.seite) r.e.classList.remove(r.seite); r.seite = seite; if (seite) r.e.classList.add(seite); } r.e.style.visibility = sicht || seite ? '' : 'hidden'; if (seite) r.e.style.transform = `translate(${seite === 'links' ? 14 : innerWidth - 14}px,${(innerHeight * (innerWidth < innerHeight * 0.8 ? 0.62 : 0.46) + rand[seite]++ * 46).toFixed(0)}px)`; else if (sicht) r.e.style.transform = `translate(${p.x.toFixed(1)}px,${Math.max(34, p.y).toFixed(1)}px)`; }      // auf dem hochkanten Telefon tiefer: Dort verdeckten sie die Gesichter
  for (const [k, r] of K.schilder) if (!jetzt[k]) { r.e.remove(); K.schilder.delete(k); }
}
function plus(g, n) { const f = welt.gaeste.get(g), p = f?.visible ? welt.schirm(f.position.x, f.position.y + (n > 1 ? 0.9 : 1.55), f.position.z) : null; if (!p) return; const e = K.plus[K.plusNr++ % K.plus.length]; e.textContent = '+' + n; e.className = 'ausr-plus' + (n > 1 ? ' zwei' : ''); e.style.transform = `translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px)`; void e.offsetWidth; e.classList.add('da'); }

/** Was aus einer Hand verschwindet, gibt die Grafikkarte wieder her. Sonst wechselt es dort selten, hier hundertmal in einer Runde: Jedes Stäbchen ist eine eigene Form */
const HAENDE = new Map();
function raeumen(w, bild) {
  const sehen = (wer, hand, stand) => { let r = HAENDE.get(wer); if (!r) HAENDE.set(wer, (r = { stand: '', formen: [] })); r.bild = bild; if (r.stand === stand) return; r.stand = stand; for (const f of r.formen) f.dispose(); r.formen = []; hand.traverse((o) => { if (o.userData.schluessel) r.formen.push(o.geometry); }); };
  if (w) { for (const f of w.figuren.values()) sehen(f, f.hand, f.handStand); for (const f of w.gaeste.values()) sehen(f, f.hand, f.handStand); sehen(w.handHalter, w.handHalter, w.handStand); } for (const [wer, r] of HAENDE) if (r.bild !== bild) { for (const f of r.formen) f.dispose(); HAENDE.delete(wer); }
}

export const AUSREDE = {
  einrichten(w, k, s) { welt = w; STELLEN = { ich: stellen(true), oben: stellen(false) }; drueben ??= PLAN.DURCH.gast; w.draht.ui.bild('m-zug');      // die Lokomotive auf der Ansage: jetzt fotografiert, nicht erst, wenn er kommt
    BILD.ausrPommes ||= `<img src="${tuete(w)}" alt="">`; anzeigen(); leeren(); kasten.hidden = false; document.body.classList.add('ausrede'); },
  weg(w) { leeren(); raeumen(null, -1); if (kasten) kasten.hidden = true; document.body.classList.remove('ausrede'); if (w?.draht) { document.getElementById('ansage').hidden = true; w.draht.ui.altesMotto = null; } },
  starr: (stand) => !!L?.still || (stand.z?.phase === 'abend' && stand.z.frage?.art === 'schluss'),
  schritt(w, dt, z, t) {
    welt = w; zeit = t; if (z.t < spielzeit - 1) leeren(); spielzeit = z.t; const ui = w.draht.ui;      // die Uhr springt zurück: Es ist eine neue Runde, auch wenn man den Anfang verpasst hat, weil die Verbindung weg war
    PLAN.DURCH.gast = w.ichSicht || L.still ? 9 : drueben;      // durch die Luke sieht man in der Ich-Sicht den ganzen Raum, von oben nur, wer davorsteht
    if (L.motto !== z.motto) { L.motto = z.motto; ui.altesMotto = z.motto.map((x) => MOTTOS[x].name).join(' + '); }      // #motto ist hier verborgen: Sonst fotografierte die Oberfläche dafür mitten im Spiel ein Bild
    for (const x of L.plan.filter((p) => t >= p.ab)) { L.plan.splice(L.plan.indexOf(x), 1); x.tu(); } if (L.still) stille(z); if (L.still && z.phase !== 'abend' && t > (L.stillBis ||= t + 0.95)) laufen(); kasten.hidden = !(z.phase === 'abend' || L.still); if (z.phase !== 'abend') { if (L.taste && ui.frageTaste === L.taste) ui.frageTaste = null; return; }
    // Die Karte: Nach einem Krach bleibt es einen Augenblick still, dann fragt er
    const f = z.frage; if (f && f.n !== L.n) { L.n = f.n; L.seit = t; L.verzug = f.art === 'schluss' ? 0.5 : t - L.krachUm < 0.35 ? Math.min(0.55, (f.ab - z.t) * 0.45) : 0; if (f.art === 'schluss') erstarren(z); }
    if (f && !L.offen && L.fertig !== f.n && t - L.seit >= L.verzug) auf(z, f); if (!f && L.offen && !L.gewaehlt) zu();
    if (f && L.offen) { const vorher = z.t < f.ab, u = vorher ? (f.ab - z.t) / L.sperre : (f.bis - z.t) / Math.max(0.1, f.bis - f.ab); if (vorher !== L.zu) { L.zu = vorher; K.karte.classList.toggle('zu', vorher); K.karte.classList.toggle('auf', !vorher); if (!vorher && f.art !== 'schluss') laut('ding', 0.8); } if (!L.gewaehlt) for (const e of K.zettel) e.lastChild.style.transform = `scaleX(${Math.max(0, Math.min(1, u)).toFixed(3)})`; if (!ui.offen) ui.frageTaste = L.taste ||= (i) => waehlen(i); }
    if ((!L.offen || ui.offen) && L.taste && ui.frageTaste === L.taste) ui.frageTaste = null;      // die Tasten 1 und 2 gehören der Karte, solange kein Fenster offen ist (Menü, Rufen)
    if (L.ansageWeg) { L.ansageWeg = false; document.getElementById('ansage').hidden = true; } if (L.ichBis && t > L.ichBis) { L.ichBis = 0; K.ich.hidden = true; }
    if (z.geld !== L.geld) { L.geld = z.geld; K.n.textContent = z.geld; K.n.classList.remove('hops'); void K.n.offsetWidth; K.n.classList.add('hops'); } const F = z.finale, u = F ? 1 - (z.t - F) / W.finale : 1 - z.t / W.dauer; K.lauf.style.transform = `scaleX(${Math.max(0, Math.min(1, u)).toFixed(3)})`; K.zahl.classList.toggle('eilt', F > 0);
    const rest = F ? Math.ceil(F + W.finale - z.t) : 99, zeigt = rest <= 10 && rest > 0 && !f; if (rest !== L.rest) { L.rest = rest; if (zeigt) { K.rest.textContent = rest; K.rest.style.animation = 'none'; void K.rest.offsetWidth; K.rest.style.animation = ''; laut(rest === 10 ? 'wecker' : 'klopf', rest === 10 ? 0.7 : 0.6); } } if (K.rest.hidden === zeigt) K.rest.hidden = !zeigt;
    tafel(z); if (!L.still) for (const [id, a] of w.gaeste) { const g = z.gaeste[id], hat = (g?.hat && (!z.finale || g.satt > z.t || g.zustand === 'geht') && g.hat) || null; if ((a.arHat || null) !== hat) { a.arHat = hat; w.inHand(a, hat); } } raeumen(w, t);
  },
  /** Was die Gäste tun, wenn es kracht, bebt, tuscht oder jemand schwindelt */
  haltung(g) {
    if (g.liegt > 0 || g.traeger || g.fliegt || !L) return null; const t = zeit, o = {}; if (t < L.schreckBis && g.raum === 's') { o.staunt = true; if (!L.gehopst.has(g.id)) { L.gehopst.add(g.id); o.huepf = true; } } if (t >= L.bebtAb && t < L.bebtBis) o.zittert = true;
    if (t < L.tanztBis && g.zustand !== 'geht') Object.assign(o, { tanzt: true, isst: false, freut: false, ansteht: false }); else if (g.fels) Object.assign(o, { isst: true, ziel: null }); else if (g.zustand === 'geht' || g.riege >= 0 && g.zustand === 'kommt') Object.assign(o, { rennt: true, freut: g.fertig && !g.hat }, g.hat ? { traegt: 'stuecke' } : null); else if (g.satt > spielzeit && g.hat && !g.nein) Object.assign(o, { isst: true, ziel: null }); else if (L.frage?.g === g.id) Object.assign(o, { nick: 0.05 + Math.sin(t * 4) * 0.05 }); else if (L.wen === g.id && t < L.nicktBis) o.nick = Math.max(0, Math.sin(t * 9)) * 0.3;
    return o;
  },
  ereignis(w, m, stand) {
    welt = w; const z = stand.z, { ui } = w.draht, T = w.teilchen, g = m.g !== undefined ? w.gaeste.get(m.g) : null, q = STATIONEN[m.z], jetzt = w.zeit; if (['scherben', 'umgehauen', 'rutsch', 'bonk', 'plumps', 'eimer', 'arStapel', 'arSpuckt'].includes(m.e)) L.krachUm = jetzt;
    switch (m.e) {
      case 'start': leeren(); L.krachUm = -9; break;
      case 'arStapel': { const s = STATIONEN.teller; laut('scherben', 2.4); laut('klopf', 1.3); spaeter(0.12, () => laut('klirr', 1.8)); spaeter(0.2, () => laut('scherben', 1)); spaeter(0.42, () => laut('klirr', 0.9)); w.wackel = Math.max(w.wackel, 1); if (w.raum === 'k') { T.spritzer(s.x, s.h + 0.35, s.z, FARBE.WEISS, 26, 1.5); T.puff(s.x, s.h + 0.1, s.z, 12, FARBE.HELL, 1.2); } L.schreckBis = jetzt + 1.3; L.gehopst.clear(); break; }
      case 'arAntwort': geantwortet(m, z); break;
      case 'arWahr': istWahr(m); break;
      case 'zug': L.bebtAb = jetzt + m.in; L.bebtBis = L.bebtAb + m.dauer; if (++L.zuege !== 2) L.ansageWeg = true; break;      // Beim ersten ist es eben erst gelogen, da hängt noch der Zettel. Beim zweiten steht, was man tun kann, danach weiss man es
      case 'arTusch': if (m.in) laut('anzaehlen', 0.8); else { laut('chilbiTusch', 1); L.tanztBis = jetzt + W.blas.tanzt; w.wackel = Math.max(w.wackel, 0.5); } break;
      case 'arSpuckt': if (q && w.raum === 'k') { T.spritzer(q.x, q.h + 0.2, q.z, 0xf0b93a, 26, 1.4); T.puff(q.x, q.h + 0.2, q.z, 10, FARBE.HELL, 1); } laut('zisch', 0.9, 'k'); break;
      case 'arGold': if (q && w.raum === 'k') T.sterne(q.x, q.h + 0.4, q.z, 9); laut('pieps', 0.7, 'k'); break;
      case 'arBedient': if (m.wie === 'hand' || m.wie === 'wurf') L.gelernt = true; plus(m.g, m.n); laut(m.n > 1 ? 'kasse' : 'geld', z.finale ? 0.35 : 0.55); if (g) { g.freutBis = jetzt + 0.7; if (g.visible) T.sterne(g.position.x, 1.3, g.position.z, m.n > 1 ? 10 : 5); } break;
      case 'wurf': if (m.f?.zurueck) L.zurueck.add(m.f.id); break;
      case 'arNein': laut('wusch', 1); laut('schlecht', 0.35); break;
      case 'aufschlag': if (L.zurueck.delete(m.f)) { laut('platsch', 0.8, m.raum); w.wackel = Math.max(w.wackel, 0.25); } break;
      case 'arTreff': laut('klatsch', 0.6, 's'); if (g) { g.staunBis = jetzt + 0.5; if (g.visible) T.spritzer(g.position.x, 1.25, g.position.z, 0xf3d36a, 9, 0.7); } break;
      case 'arKlatsch': laut('klatsch', m.wen === stand.ich ? 1 : 0.6, m.raum !== w.raum ? m.raum : null); w.ereignis({ ...m, e: 'streich' }, stand); break;      // getroffen, aber ohne Text: Es spritzt und wackelt nur
      case 'durchreiche': if (m.person) { laut('kreisch', 0.7); w.wackel = Math.max(w.wackel, 0.4); } break;
      case 'arKegel': ui.ruf(`${m.n} auf einen Streich!`); laut('sternplus', 0.9); break;
      case 'arSpruch': { const s = z.sp[m.wer]; w.draht.ton.rede('koch' + (s?.farbe ?? 0), m.text, s?.raum || 'k', 0.9); if (m.wer === stand.ich && w.ichSicht) { K.ich.textContent = m.text; K.ich.hidden = false; L.ichBis = jetzt + 1.9; } else ui.blase('s:' + m.wer, m.text, 1.8); break; }
      case 'arFinale': laut('hupe', 1); spaeter(0.45, () => laut('hupe', 1)); L.naechste = jetzt + 0.7; L.gelernt = true; w.wackel = Math.max(w.wackel, 0.4); ui.ansageText('Alles auf einmal!', 'Was ihr heute gesagt habt, ist jetzt wahr. Der Car ist da: Jede Pommes zählt!', 3.8); break;
    }
  },
  /** Über den Köpfen: ein Bild nur bei denen, die gerade etwas nehmen, ein Fragezeichen beim Fragenden. Dazu die Schilder an den Stationen */
  schilder(w, l, stand, kopfOrt) {
    const z = stand.z; if (!L || !z) return; stationen(w, z); if (z.phase !== 'abend' && !L.still) return; for (let i = l.length - 1; i >= 0; i--) if (l[i].id[0] === 'g') { const g = z.gaeste[l[i].id.slice(1)]; if (!g || L.still || !hungrig(z, g) || L.frage?.g === g.id) l.splice(i, 1); else { const p = l[i].p; l[i] = { id: l[i].id, p, klasse: 'zeichen ruhig', zeichen: 'ausrPommes' }; } }
    const f = L.offen && !L.gewaehlt ? w.gaeste.get(L.frage?.g) : null, p = f && kopfOrt(f, 1.72); if (p) l.push({ id: 'arFrage', p, klasse: 'zeichen eilig', text: '?' });
  },
  zeitung(e) {
    const d = E('div', 'ausr-blatt'); for (const a of e.ausreden || []) { const p = E('p', '', AUSREDEN[a.id].zeile + ' '); p.append(E('em', '', `(Quelle: ${a.name})`)); d.append(p); } if (e.schuld) d.append(E('p', 'ausr-schuld', `Schuld an allem: ${e.schuld.name} (${e.schuld.n} ${e.schuld.n === 1 ? 'Sturz' : 'Stürze'}).`)); return d;
  },
};
