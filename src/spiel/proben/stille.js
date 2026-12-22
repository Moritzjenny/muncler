// Was man von der Stille sieht und hört (Regeln: gemeinsam/proben/stille.js): Die Musik bricht ab, alles erstarrt, und alle schauen durch die Augen des Gasts, dem sie aufgehen:
// zuerst auf seinen leeren Teller, dann zu dem, was die Köche gerade tun. Am Schluss hängt ein goldener Rahmen darum, oder es wird sehr schnell sehr laut.
// Eine Versuchsbühne ruft STILLE_BILD.einrichten, weg, schritt und ereignis aus ihren eigenen auf und reicht starr und zeitung weiter.
import { STILLE } from '../../gemeinsam/proben/stille.js';

const E = (art, klasse = '', text = '') => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; }, weich = (x) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const STIL = `#stille{position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden;color:#fff4dc}#stille .lider{position:absolute;inset:0;--ry:200vh;background:radial-gradient(ellipse 80vw var(--ry) at 50% 50%,#0000 96%,#0a0604 100%)}
body.stille #schirm>*,body.stille #steuer,body.stille #wander,body.stille #rufe{visibility:hidden!important}#stille .wort{position:absolute;left:0;right:0;bottom:11vh;text-align:center;font-weight:900;font-size:clamp(26px,6.4vmin,60px);line-height:1.05;-webkit-text-stroke:7px #1b0d06;paint-order:stroke fill;opacity:0;transition:opacity .12s}#stille .wort.da{opacity:1}#stille .wort.schlimm{color:#ff8a6a;animation:stille-ruck .3s}
#stille .rahmen{position:absolute;inset:4vmin 6vmin 12vmin;border:3.6vmin solid;border-image:linear-gradient(135deg,#f8e29a,#a06c1a 22%,#ffeeb4 45%,#8f5c12 66%,#f0cd70 85%,#b98428) 1;box-shadow:0 0 0 100vmax #4a1620f2,inset 0 0 0 .5vmin #5c3a0c,inset 0 0 4vmin #000b;transform:scale(1.5);opacity:0}#stille .rahmen.da{transform:none;opacity:1;transition:transform .16s cubic-bezier(.3,1.5,.6,1),opacity .06s}
#stille .schild{position:absolute;left:50%;bottom:2.4vmin;max-width:88vw;transform:translate(-50%,160%);background:linear-gradient(#f4dc98,#c79c48);color:#2b1a07;border-radius:4px;box-shadow:0 3px 10px #000a,inset 0 0 0 2px #8c6420;padding:1vmin 3vmin 1.2vmin;text-align:center;line-height:1.15}#stille .schild.da{transform:translate(-50%,0);transition:transform .22s .1s cubic-bezier(.3,1.4,.6,1)}#stille .schild b{display:block;font-size:clamp(15px,3vmin,27px)}#stille .schild small{font-size:clamp(11px,2vmin,17px);font-style:italic}
.polaroid{position:fixed;right:calc(16px + var(--rechts,0px));bottom:calc(18px + var(--unten,0px));z-index:3;pointer-events:none;background:#fffdf4;color:#241a10;padding:9px 9px 11px;width:236px;box-shadow:0 6px 22px #000a;transform:translateX(130%) rotate(9deg);transition:transform .35s cubic-bezier(.3,1.3,.6,1);text-align:center}.polaroid.da{transform:rotate(-3deg)}.polaroid canvas{display:block;width:100%}.polaroid b{display:block;font-size:13.5px;line-height:1.15;margin-top:7px}.polaroid small{font-size:11.5px;font-style:italic}body.touch .polaroid{bottom:auto;top:calc(76px + var(--oben,0px));width:170px}
.ausstellung{background:#4a1620;border-radius:4px;padding:10px 14px 14px;color:#fff4dc}.ausstellung h3{margin:0 0 8px;text-align:center;font-size:19px}.ausstellung>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;justify-items:center}.ausstellung figure{margin:0;max-width:250px;text-align:center}.ausstellung canvas{display:block;width:100%;box-sizing:border-box;border:6px solid;border-image:linear-gradient(135deg,#f8e29a,#a06c1a 30%,#ffeeb4 55%,#8f5c12) 1;box-shadow:0 3px 9px #0009}.ausstellung figcaption{display:inline-block;margin-top:6px;background:linear-gradient(#f4dc98,#c79c48);color:#2b1a07;border-radius:3px;padding:3px 9px 4px;font-size:12px;line-height:1.2}.ausstellung figcaption b{display:block;font-size:13px}
@keyframes stille-ruck{20%{transform:translateX(-14px) rotate(-2deg)}50%{transform:translateX(11px) rotate(1.5deg)}80%{transform:translateX(-5px)}}`;
let kasten = null, K = {}, lauf = null, werke = [], stand = null, welt = null, karte = null, kartenUhr = 0;
const ZU = 0.09, STELLEN = 0.09, FUER = 0.36, TELLER = 0.62, SCHWENK = 0.32;      // Sekunden: Lider zu, Figuren hinstellen, Lider auf, Blick auf den Teller, Schwenk

/** Wohin und wie weit er schaut, damit das Wichtigste den Rahmen füllt und möglichst viele andere auch im Bild sind: { yaw, tief, fov }. tief: wie viel tiefer der Blick je Meter geht */
function blickwinkel(von, haupt, andere, seite) {
  const T = (p) => { const x = p[0] - von[0], z = p[1] - von[2], d = Math.max(0.7, Math.hypot(x, z)); return { w: Math.atan2(x, z), d, r: Math.atan(0.62 / d) }; }, a = T(haupt), MAX = 2 * Math.atan(Math.tan(0.7) * seite); let lo = -a.r, hi = a.r, nah = a.d;
  for (const o of andere.map(T).map((o) => { let u = ((o.w - a.w + 9.42478) % 6.28319) - 3.14159; if (u < -3.14159) u += 6.28319; return { ...o, u }; }).sort((x, y) => Math.abs(x.u) - Math.abs(y.u))) { const l = Math.min(lo, o.u - o.r), h = Math.max(hi, o.u + o.r); if (h - l <= MAX) { lo = l; hi = h; nah = Math.min(nah, o.d); } }
  const fov = Math.max(2 * Math.atan((Math.tan((hi - lo) / 2) * 1.12) / seite), 2 * Math.atan(1.22 / nah)); return { yaw: a.w + (lo + hi) / 2, tief: (von[1] - 0.86) / Math.max(1.2, a.d), fov: Math.max(34, Math.min(80, (fov * 180) / Math.PI)) };
}
function beginnen(S) {
  const f = welt.gaeste.get(S.g); lauf = { S, n: S.n, t: 0, ende: 0, maus: 0, stutzig: 0, zuckt: new Map(), blick: null, f }; document.body.classList.add('stille'); K.wort.className = 'wort'; K.rahmen.className = 'rahmen'; K.schild.className = 'schild'; kasten.hidden = false; karte?.classList.remove('da');
  const { ton } = welt.draht; for (const k of ['k', 's']) if (ton.c) ton.hin(ton.kanal[k].musik.gain, 0, 0.012); welt.halt = true;      // kein Ton mehr, und nichts bewegt sich
}
function aufraeumen() { if (!lauf) return; lauf = null; welt.halt = false; if (welt.fremdSicht) welt.fremdSicht = null; kasten.hidden = true; document.body.classList.remove('stille'); welt.draht.ton.setze(); }
/** Ein kleines Bild von dem, was gerade zu sehen ist. Gemalt wird es gleich nach dem nächsten Bild, vorher ist die Leinwand leer */
function fotografieren(S, name) { const c = document.createElement('canvas'); c.width = 480; c.height = 300; welt.nachBild = (l, x, y, b, h) => { const m = Math.min(b / 480, h / 300); c.getContext('2d').drawImage(l, x + (b - 480 * m) / 2, y + (h - 300 * m) / 2, 480 * m, 300 * m, 0, 0, 480, 300); }; werke.push({ c, titel: S.bild.titel, dazu: S.bild.dazu, name }); if (werke.length > 12) werke.splice(1, 1); }
function kopie(c) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; }

export const STILLE_BILD = {
  einrichten(w) { welt = w; werke = []; if (!kasten) { const s = E('style'); s.textContent = STIL; kasten = E('div'); kasten.id = 'stille'; K = { lider: E('div', 'lider'), wort: E('div', 'wort'), rahmen: E('div', 'rahmen'), schild: E('div', 'schild') }; kasten.append(s, K.rahmen, K.schild, K.wort, K.lider); document.body.append(kasten); addEventListener('pointerdown', (e) => { if (lauf && e.pointerType !== 'mouse') STILLE_BILD.starr(stand, 'taste'); }, true); } kasten.hidden = true; },
  weg() { aufraeumen(); clearTimeout(kartenUhr); karte?.remove(); karte = null; },
  /** Eine neue Runde: Die Wände sind wieder leer */
  leeren() { werke = []; aufraeumen(); karte?.classList.remove('da'); },
  /** Steht gerade alles still? art: Was die Person eben getan hat («taste», «blick» mit so vielen Bildpunkten): Dann hat sie gezuckt */
  starr(st, art, wert = 0) {
    if (!lauf && !st?.z?.stille) return false; if (art && lauf && !lauf.ende && lauf.t > STILLE.zuerst + 0.12 && lauf.t < lauf.S.frei) { if (art === 'blick' && (lauf.maus += wert) < 46) return true; lauf.maus = 0; if (!(lauf.zuckte > lauf.t - STILLE.zweimal)) { lauf.zuckte = lauf.t; welt.draht.sende({ t: 'zuck' }); } } return true;
  },
  schritt(w, dt, z, t, st, ich) {
    stand = st; welt = w; const S = z.stille; if (S && (!lauf || lauf.n !== S.n)) beginnen(S); if (!lauf) return; const L = lauf, B = L.S; L.t += dt; L.maus *= Math.exp(-dt * 3.5); if (!S && !L.ende) L.ende = L.t;
    if (L.ende) {      // vorbei: Lider zu, zurück in die eigenen Augen, Lider auf
      const u = L.t - L.ende; if (u < ZU) { L.offen *= 1 - u / ZU; lider(L.offen); return; } if (welt.fremdSicht) { welt.fremdSicht = null; welt.halt = false; document.body.classList.remove('stille'); K.rahmen.className = 'rahmen'; K.schild.className = 'schild'; K.wort.className = 'wort'; welt.draht.ton.setze(); } const v = (u - ZU) / 0.13; lider(weich(v)); if (v >= 1) aufraeumen(); return;
    }
    if (L.t < ZU) { lider(1 - L.t / ZU); return; } const f = L.f, u = L.t - ZU; if (!f) return aufraeumen();
    // Durch seine Augen. Beim Hinstellen dürfen sich die Figuren noch einmal rühren: Die eigene stand vielleicht noch nie im Bild
    welt.halt = u > STELLEN; const von = L.von ||= [f.position.x, Math.max(0.9, f.alles.position.y + f.huefte.position.y + 0.72), f.position.z + 0.04]; if (!L.dort) L.dort = blickwinkel(von, B.ziel, [...Object.values(z.sp).filter((x) => x.da).map((x) => (x.id === ich?.id ? [ich.x, ich.z] : [x.x, x.z])), ...Object.values(z.gaeste).filter((x) => x.jagt).map((x) => [x.x, x.z])].filter((p) => Math.hypot(p[0] - B.ziel[0], p[1] - B.ziel[1]) > 0.1), welt.seite);
    const D = L.dort, auf = weich((u - STELLEN) / FUER), s = weich((u - STELLEN - TELLER) / SCHWENK), T = B.teller || [von[0], 0.6, von[2] + 0.5], fern = [von[0] + Math.sin(D.yaw) * 3, von[1] - D.tief * 3, von[2] + Math.cos(D.yaw) * 3];
    const frei = L.t - B.frei, kunst = B.bild.art === 'kunst', nah = !kunst && frei > 0 ? weich(frei / 0.8) : 0; L.stutzig += ((B2(z, L) ? 1 : 0) - L.stutzig) * Math.min(1, dt * 9);
    welt.fremdSicht = { gast: B.g, von, nach: [T[0] + (fern[0] - T[0]) * s, T[1] + (fern[1] - T[1]) * s, T[2] + (fern[2] - T[2]) * s], fov: (62 + (D.fov - 62) * s) * (1 - nah * 0.45) };
    const flattern = u < STELLEN + FUER ? 0.12 * Math.sin(u * 40) : 0; L.offen = Math.max(0, auf + flattern) * (1 - 0.62 * Math.max(L.stutzig * (kunst && frei > 0 ? 0 : 1), nah)); lider(L.offen);
    if (!L.wort && u > 0.3) { L.wort = true; if (L.n <= 4) { K.wort.textContent = L.n === 1 ? 'Er schaut. NICHT BEWEGEN!' : 'Nicht bewegen!'; K.wort.className = 'wort da'; } } if (!L.schluck && u > STELLEN + TELLER + SCHWENK + 0.35) { L.schluck = true; welt.draht.ton.klang('schluck', 0.5); }
    if (frei > 0 && !L.urteil) { L.urteil = true; const { ton } = welt.draht; K.wort.className = 'wort'; if (kunst) { fotografieren(B, z.gaeste[B.g]?.name || ''); K.schild.replaceChildren(E('b', '', B.bild.titel), E('small', '', B.bild.dazu)); K.rahmen.className = 'rahmen da'; K.schild.className = 'schild da'; ton.klang('klopf', 1); ton.klang('sternplus', 0.8); } else { ton.klang('frage', 0.7); K.wort.textContent = B.bild.art === 'kopie' ? 'Das hatten wir schon …' : 'Moment mal …'; K.wort.className = 'wort da schlimm'; } }
    // Wer gezuckt hat, zittert noch nach
    for (const [id, ab] of L.zuckt) { const g = welt.figuren.get(id); if (!g) continue; const v = L.t - ab; g.rotation.z = v < 0.3 ? Math.sin(v * 70) * 0.09 * (1 - v / 0.3) : 0; if (v > 0.3) L.zuckt.delete(id); }
  },
  ereignis(w, m, st) {
    const { ton, ich } = w.draht; if (m.e === 'zuck' && lauf) { lauf.zuckt.set(m.wer, lauf.t); ton.klang('knack', 1); K.wort.textContent = m.aus ? 'ERWISCHT!' : m.wer === ich.id ? 'DU hast gezuckt! Noch einmal, und es ist aus.' : `${m.name} hat gezuckt!`; K.wort.className = 'wort'; void K.wort.offsetWidth; K.wort.className = 'wort da schlimm'; }
    if (m.e === 'stilleAus') { if (m.urteil === 'kunst') { ton.klang('klatsch', 0.6); setTimeout(() => ton.klang('klatsch', 0.5), 160); setTimeout(() => ton.klang('klatsch', 0.4), 330); const x = werke.at(-1); if (x) { karte?.remove(); karte = E('div', 'polaroid'); karte.append(kopie(x.c), E('b', '', x.titel), E('small', '', x.dazu)); document.body.append(karte); void karte.offsetWidth; karte.classList.add('da'); clearTimeout(kartenUhr); const k = karte; kartenUhr = setTimeout(() => k.classList.remove('da'), 3600); } } else { ton.klang('kreisch', 0.6); w.wackel = Math.max(w.wackel, 0.7); } }
  },
  /** Für die Zeitung: alle Bilder des Abends in ihren Rahmen, oder nichts */
  zeitung() { if (!werke.length) return null; const e = E('div', 'ausstellung'), l = E('div'); for (const x of werke.slice(-6)) { const f = E('figure'), c = E('figcaption'); c.append(E('b', '', x.titel), x.dazu); f.append(kopie(x.c), c); l.append(f); } e.append(E('h3', '', werke.length === 1 ? 'Neu im Museum: ein Werk von heute Abend' : `Neu im Museum: ${werke.length} Werke von heute Abend`), l); return e; },
};
const B2 = (z, L) => (z.stille?.zuck?.length || 0) > 0 && !L.urteil;
function lider(x) { K.lider.style.setProperty('--ry', `${(Math.max(0, Math.min(1, x)) * 100).toFixed(1)}vh`); }
