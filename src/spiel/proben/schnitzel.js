// Versuch 2 «Das Wanderschnitzel», der sichtbare Teil: wessen Augen zu sind, was der Nächste zahlt, die Speisekarten vor den Gesichtern, das Schnitzel in fremden Händen und auf Köpfen,
// und oben links, wie viele schon davon gegessen haben, was es eingebracht hat und wie viel noch übrig ist. Wenn einer die Augen aufmacht: stille.js.
import { BufferAttribute, BufferGeometry, Raycaster, Vector3 } from 'three';
import { W, istEs, liegt, hetzer, TELLERVOR } from '../../gemeinsam/proben/schnitzel.js';
import { STATIONEN } from '../../gemeinsam/grundriss.js';
import { stoff } from '../../gemeinsam/bau.js';
import { koerper } from '../../gemeinsam/form.js';
import { bauen } from '../stoffe.js';
import { stueckNetz } from '../essen.js';
import { STILLE_BILD } from './stille.js';

const E = (art, klasse = '', text = '') => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
const STIL = `body.wander #uhr,body.wander #zettel{display:none}#wander{position:fixed;inset:0;pointer-events:none;z-index:1;color:#fff4dc;font-family:inherit;overflow:hidden}
#wander .kopf{position:absolute;left:calc(12px + var(--links,0px));top:calc(10px + var(--oben,0px));display:grid;grid-template-columns:auto auto auto;align-items:center;gap:9px 22px;background:#1b2a20e6;border:3px solid #d9b25a;border-radius:16px;padding:8px 20px 9px;white-space:nowrap}
#wander .kopf b{font-size:34px;line-height:1;display:block;text-align:center}#wander .kopf small{display:block;font-size:12px;opacity:.85;text-align:center;margin-top:2px}#wander .kopf .geld b{color:#ffd76a;font-size:42px}#wander .kopf .hops{animation:wander-hops .4s}
#wander .rest{position:relative;width:112px;height:52px;margin-bottom:9px}#wander .rest svg{position:absolute;left:0;top:-4px;width:112px;height:58px;overflow:visible;filter:drop-shadow(0 2px 0 #0008)}#wander .rest .ganz{fill:#fff4dc22;stroke:#fff4dc66;stroke-width:.006;stroke-dasharray:.018 .012}#wander .rest .noch{fill:#dc9c3f;stroke:#8a4f16;stroke-width:.009;stroke-linejoin:round}#wander .rest.biss svg{animation:wander-biss .35s}#wander .rest small{position:absolute;left:0;right:0;bottom:-13px}#wander .rest.wenig small{color:#ff8a6a;opacity:1;font-weight:800}
body.wander #ansage{top:calc(62px + var(--oben,0px))}
#wander .wmarke{position:absolute;left:0;top:0;will-change:transform}#wander .wmarke>div{position:absolute;transform:translate(-50%,-100%);white-space:nowrap}
#wander .wpreis>div{background:#ffd76a;color:#2b1a07;font-weight:900;font-size:19px;line-height:1;border-radius:9px;padding:6px 10px 7px;box-shadow:0 3px 0 #8c6420,0 4px 12px #0009}#wander .wpreis>div::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:#8c6420;border-bottom:0}#wander .wpreis.wgross>div{font-size:25px;animation:wander-winkt .7s infinite alternate}
#wander .waugen>div{display:flex;gap:3px;filter:drop-shadow(0 2px 3px #000a)}#wander .waugen i{position:relative;width:23px;height:28px;border-radius:50%;background:#fff;border:3px solid #1b120a;overflow:hidden}#wander .waugen i::after{content:'';position:absolute;left:5px;top:8px;width:10px;height:11px;border-radius:50%;background:#1b120a}#wander .waugen i::before{content:'';position:absolute;z-index:1;left:-3px;right:-3px;top:-3px;height:0;background:#eebf94;border-bottom:3px solid #1b120a;transition:height .07s}#wander .waugen.wzu i::before{height:82%}#wander .waugen.wflattert i::before{animation:wander-lid .17s infinite alternate}#wander .waugen.wflattert>div{animation:wander-eilt .11s infinite alternate}
#wander .wwut>div{font-size:30px;animation:wander-eilt .13s infinite alternate}
#wander .wlinks::before,#wander .wrechts::before{content:'◀';position:absolute;left:-52px;top:-34px;font-size:27px;text-shadow:0 0 5px #000}#wander .wrechts::before{content:'▶';left:30px}
#wander .hier{position:absolute;left:0;top:0;margin:-34px 0 0 -40px;width:80px;text-align:center;font-weight:800;font-size:15px;color:#ffd76a;text-shadow:0 2px 3px #000,0 0 6px #000}#wander .hier::after{content:'▼';display:block;font-size:20px;line-height:.9}
#wander .glocke{position:absolute;left:0;top:0;font-size:15px;font-weight:800;text-align:center;white-space:nowrap}#wander .glocke>div{transform:translate(-50%,-100%);background:#1b2a20e6;border:2px solid #ffd76a;border-radius:10px;padding:5px 11px}
#wander .stempel{position:absolute;left:50%;top:15%;transform:translate(-50%,-50%) rotate(-5deg) scale(2.4);opacity:0;font-size:clamp(24px,5.4vmin,46px);font-weight:900;padding:.08em .4em .12em;border:.1em solid;border-radius:.2em;white-space:nowrap;text-align:center;line-height:1;transition:transform .16s cubic-bezier(.2,1.4,.5,1),opacity .1s}#wander .stempel.da{opacity:1;transform:translate(-50%,-50%) rotate(-5deg)}#wander .stempel small{display:block;font-size:.42em;margin-top:.35em;font-weight:700}#wander .gut{color:#8fe07a;background:#12301ddd}#wander .schlecht{color:#ff7a62;background:#3a0f0cdd}
@media (max-height:520px),(max-width:640px){#wander .kopf{transform:scale(.66);transform-origin:0 0}#wander .wmarke{zoom:.8}}
@keyframes wander-biss{40%{transform:scale(1.25) rotate(-5deg)}}@keyframes wander-hops{35%{transform:scale(1.45)}}@keyframes wander-lid{from{height:20%}to{height:82%}}@keyframes wander-winkt{from{transform:translate(-50%,-100%) scale(1)}to{transform:translate(-50%,-114%) scale(1.08)}}@keyframes wander-eilt{from{rotate:-7deg}to{rotate:7deg}}`;
let kasten = null, K = {}, marken = new Map(), stempelUhr = 0, zeit = 0, spielzeit = 0, tickUhr = 0, standAlt = '', tempoAlt = 1, bissenAlt = -1, geldAlt = 0, gesagt = {};
const SVG = 'http://www.w3.org/2000/svg';
/** Der Umriss des Schnitzels von oben, für die Anzeige */
function umriss(st) { let best = null, gross = 0; for (const f of koerper(st).flaechen) { if (f.n[1] < 0.9) continue; let a = 0; f.p.forEach((p, i) => { const q = f.p[(i + 1) % f.p.length]; a += p[0] * q[2] - q[0] * p[2]; }); if (Math.abs(a) > gross) { gross = Math.abs(a); best = f.p; } } return (best || []).map((p) => `${p[0].toFixed(4)},${p[2].toFixed(4)}`).join(' '); }
function anzeigen() {
  if (kasten) return; const s = E('style'); s.textContent = STIL; kasten = E('div'); kasten.id = 'wander';
  const feld = (k, t) => { const d = E('div', k), b = E('b'), u = E('small', '', t); d.append(b, u); K[k] = b; return d; }, kopf = E('div', 'kopf'), rest = E('div', 'rest'); K.rest = rest; K.restText = E('small'); K.svg = document.createElementNS(SVG, 'svg'); K.svg.setAttribute('viewBox', '-.285 -.15 .57 .3'); K.ganz = document.createElementNS(SVG, 'polygon'); K.ganz.setAttribute('class', 'ganz'); K.noch = document.createElementNS(SVG, 'polygon'); K.noch.setAttribute('class', 'noch'); K.svg.append(K.ganz, K.noch); rest.append(K.svg, K.restText);
  kopf.append(feld('geld', 'Franken'), rest, feld('satt', 'Gäste')); K.stempel = E('div', 'stempel'); K.hier = E('div', 'hier'); K.glocke = E('div', 'glocke'); K.glocke.append(E('div')); kasten.append(s, kopf, K.glocke, K.hier, K.stempel); document.body.append(kasten);
}
function stempeln(gut, gross, klein, zeit = 1300) { K.stempel.className = 'stempel ' + (gut ? 'gut' : 'schlecht'); K.stempel.replaceChildren(gross, ...(klein ? [E('small', '', klein)] : [])); void K.stempel.offsetWidth; K.stempel.classList.add('da'); clearTimeout(stempelUhr); stempelUhr = setTimeout(() => K.stempel.classList.remove('da'), zeit); }
/** Eine Erklärung, die nur die ersten Male nötig ist */
const erstmals = (was, mal = 1) => (gesagt[was] = (gesagt[was] || 0) + 1) <= mal;

// ---------- Was zu den Figuren dazukommt ----------
const KARTE = () => bauen((b) => { for (const s of [-1, 1]) b.bei(0, 0, 0, () => { b.drehY(s * 0.32); b.mit(stoff(0x7c1f2c)); b.kasten(s > 0 ? 0 : -0.21, -0.15, -0.006, s > 0 ? 0.21 : 0, 0.15, 0.006, 0.004); b.mit(stoff(0xd9b25a, { art: 'metall' })).kasten(s > 0 ? 0.05 : -0.16, -0.02, 0.006, s > 0 ? 0.16 : -0.05, 0.02, 0.009, 0.002); b.kasten(s > 0 ? 0.03 : -0.18, 0.1, 0.006, s > 0 ? 0.18 : -0.03, 0.108, 0.008, 0); b.kasten(s > 0 ? 0.03 : -0.18, -0.108, 0.006, s > 0 ? 0.18 : -0.03, -0.1, 0.008, 0); b.mit(stoff(0xfff6e2)).kasten(s > 0 ? 0.004 : -0.2, -0.142, -0.009, s > 0 ? 0.2 : -0.004, 0.142, -0.006, 0); }); });
let muster = null; const karte = () => { if (!muster) { muster = KARTE(); muster.traverse((m) => { if (m.geometry) m.geometry.userData.geteilt = true; }); } return muster.clone(); };
/** Das Schnitzel als Toupet: feiner unterteilt und über den Kopf gebogen, rundum hängt es ein wenig herunter. R: wie rund der Kopf (oder der Hut) oben ist */
function toupet(st, R) {
  const netz = stueckNetz({ ...st, p: [0, 0, 0], q: [0, 0, 0, 1] }), alt = netz.geometry, neu = new BufferGeometry(); let teile = Object.entries(alt.attributes).map(([name, a]) => [name, a.itemSize, a.array]);
  for (let i = 0; i < 2; i++) teile = teile.map(([name, n, q]) => { const l = []; for (let k = 0; k < q.length; k += n * 3) { const [a, b, c] = [0, 1, 2].map((e) => Array.from(q.slice(k + e * n, k + (e + 1) * n))), m = (u, v) => u.map((x, j) => (x + v[j]) / 2), ab = m(a, b), bc = m(b, c), ca = m(c, a); l.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca); } return [name, n, l]; });
  for (const [name, n, l] of teile) neu.setAttribute(name, new BufferAttribute(new Float32Array(l), n)); const p = neu.attributes.position, m = koerper(st).mitte; for (let i = 0; i < p.count; i++) { const x = p.getX(i) - m[0], z = p.getZ(i) - m[2], r = Math.min(R * 0.97, Math.hypot(x, z)); p.setXYZ(i, x, (p.getY(i) - m[1]) * 1.5 + Math.sqrt(R * R - r * r) - R, z); }
  neu.computeVertexNormals(); alt.dispose(); netz.geometry = neu; return netz;
}
const STRAHL = new Raycaster(), OBEN = new Vector3(), UNTEN = new Vector3();
/** Wie hoch der Kopf in der Mitte ist, mit allem, was schon darauf sitzt, und wie rund: { hoch, R } */
function scheitel(f) {
  f.updateMatrixWorld(true); const an = (x, z) => { OBEN.set(x, 1.2, z).applyMatrix4(f.kopf.matrixWorld); UNTEN.set(x, 0.2, z).applyMatrix4(f.kopf.matrixWorld).sub(OBEN).normalize(); STRAHL.set(OBEN, UNTEN); const t = STRAHL.intersectObject(f.kopf, true)[0]; return t ? f.kopf.worldToLocal(t.point.clone()).y : 0.3; };
  const m = an(0, 0.02), r = [[0.13, 0], [-0.13, 0], [0, 0.15], [0, -0.11]].map(([x, z]) => an(x, z + 0.02)).sort((a, b) => b - a), hoch = Math.max(m, r[0] - 0.01), ab = Math.max(0.006, hoch - r[1]); return { hoch, R: Math.max(0.235, Math.min(1.4, (0.0169 + ab * ab) / (2 * ab))) };
}
function anziehen(welt, f, g, dt) {
  const D = (f.userData.wander ||= { k: 0 }), will = g.iss?.art === 'karte' ? 1 : 0; D.k += (will - D.k) * Math.min(1, dt * 9); if (g.hat || f.handStand) welt.inHand(f, g.hat ? { art: 'stuecke', teile: [{ ...g.hat, p: [0, 0, 0], q: [0, 0, 0, 1] }] } : null);
  if (!D.karte && will) { D.karte = karte(); f.kopf.add(D.karte); } if (D.karte) { D.karte.visible = D.k > 0.03; D.karte.position.set(0, 0.255 - (1 - D.k) * 0.5, 0.36 + (1 - D.k) * 0.1); D.karte.rotation.set(-0.12 - (1 - D.k) * 0.9, 0, Math.sin(zeit * 1.3 + f.position.x) * 0.04); }
  const sig = g.hut ? g.hut.s.join() + g.hut.d : ''; if (D.hut !== sig) { D.hut = sig; if (D.netz) { D.netz.removeFromParent(); D.netz.geometry.dispose(); D.netz = null; } if (g.hut) { D.oben ??= scheitel(f); D.netz = toupet(g.hut, D.oben.R); D.netz.rotation.set(0.1, 0.7, 0.08); D.netz.position.set(0.01, D.oben.hoch + 0.012, 0.02); D.fest = 0; f.kopf.add(D.netz); } }
  if (D.netz) { D.fest += dt; const s = 1 + Math.exp(-D.fest * 5) * Math.cos(D.fest * 26) * 0.35; D.netz.scale.set(2 - s, s, 2 - s); }      // es schlottert noch ein wenig nach
}
const blinzelt = (I) => I.bis - spielzeit < W.flattert;

export const SCHNITZEL = {
  einrichten(welt) { anzeigen(); kasten.hidden = false; document.body.classList.add('wander'); standAlt = ''; gesagt = {}; STILLE_BILD.einrichten(welt); },
  weg(welt) { STILLE_BILD.weg(); if (kasten) kasten.hidden = true; document.body.classList.remove('wander'); for (const r of marken.values()) r.e.remove(); marken.clear(); welt?.draht?.ton?.stimmung(1, 1); tempoAlt = 1; },
  starr: (stand, art, wert) => STILLE_BILD.starr(stand, art, wert),
  tempo: (z, s) => (istEs(s.hand) ? W.traegt : 1),
  zeitung: () => STILLE_BILD.zeitung(),
  /** In der Ich-Sicht steht der Knopf über dem Teller, sonst verdeckt er, was der Gast sagt */
  knopf(welt, id) { const q = STATIONEN[id]; if (id.startsWith('g:')) { const f = welt.gaeste.get(id.slice(2)); return f ? [f.position.x + Math.sin(f.w) * 0.4, 0.95, f.position.z + Math.cos(f.w) * 0.4] : null; } return welt.ichSicht && q?.art === 'tisch' ? [q.x, q.h + 0.1, q.z - TELLERVOR] : null; },
  haltung(g) {
    const I = g.iss; if (!I || g.liegt > 0 || g.traeger || g.fliegt) return null; const traegt = g.hat ? 'stuecke' : null; if (g.zustand === 'geht') return { ziel: null };
    switch (I.art) {
      case 'karte': return { ziel: null };
      case 'schneidet': return { schaut: true, isst: false, ziel: null, nick: 0.12 };
      case 'kaut': return { zu: !blinzelt(I) || Math.sin(zeit * 34) > -0.2, isst: true, freut: !g.jagt, ziel: null, blick: Math.sin(zeit * 1.9 + g.x) * 0.28, nick: -0.08, ...(traegt ? { traegt } : {}) };
      case 'beisst': return { isst: true, schaut: true, ziel: null, traegt };
      case 'blickt': return { staunt: true, ziel: null };
      case 'jagt': return g.jagt.ruht > spielzeit ? { schaut: true, redet: true, nick: 0.3, ziel: null } : { rennt: true, panik: true, sauer: true, ziel: null };
      case 'satt': return { freut: true, isst: false, ...(traegt ? { traegt } : {}) };
    } return null;
  },
  schritt(welt, dt, z, t, stand, ich) {
    zeit = t; spielzeit = z.t; STILLE_BILD.schritt(welt, dt, z, t, stand, ich); kasten.hidden = z.phase !== 'abend' || !!welt.mini; const S = z.wander; if (z.phase !== 'abend' || !S) return; if (!welt.halt) for (const [id, f] of welt.gaeste) { const g = z.gaeste[id]; if (g) anziehen(welt, f, g, dt); }
    // Kurz bevor einer die Augen aufmacht und nichts daliegt, hört man es ticken
    let eilt = false; for (const g of Object.values(z.gaeste)) if (g.iss?.art === 'kaut' && !g.jagt && !liegt(g) && blinzelt(g.iss)) eilt = true; if (eilt && !z.stille && (tickUhr -= dt) <= 0) { tickUhr = 0.16; welt.draht.ton.klang('klick', 0.8); }
    const l = hetzer(z).length, lage = [S.n, S.rest, z.geld].join(); const tempo = 1 + Math.min(0.42, 0.11 * l + 0.012 * S.n); if (Math.abs(tempo - tempoAlt) > 0.02) { tempoAlt = tempo; welt.draht.ton.stimmung(tempo, 1); }      // je mehr hinter uns her sind, desto schneller spielt der Pianist
    if (lage === standAlt) return; standAlt = lage; K.satt.textContent = S.n; K.geld.textContent = z.geld; if (z.geld !== geldAlt) { geldAlt = z.geld; K.geld.classList.remove('hops'); void K.geld.offsetWidth; K.geld.classList.add('hops'); }
    if (S.stueck) { if (!S.bissen) K.ganz.setAttribute('points', umriss(S.stueck)); K.noch.setAttribute('points', S.rest ? umriss(S.stueck) : ''); if (S.bissen !== bissenAlt) { bissenAlt = S.bissen; K.rest.classList.remove('biss'); void K.rest.offsetWidth; K.rest.classList.add('biss'); } } K.rest.classList.toggle('wenig', S.rest < 0.25); K.restText.textContent = S.rest ? `noch ${Math.round(S.rest * 100)} %` : 'aufgegessen';
  },
  ereignis(welt, m, stand) {
    STILLE_BILD.ereignis(welt, m, stand); const { ton, ui } = welt.draht, T = welt.teilchen, z = stand.z, g = z.gaeste[m.g], q = g && STATIONEN[g.tisch], laut = (k, l = 1) => ton.klang(k, l), f = g && welt.gaeste.get(g.id);
    switch (m.e) {
      case 'start': STILLE_BILD.leeren(); gesagt = {}; geldAlt = 0; bissenAlt = -1; standAlt = ''; break;
      case 'bissen': { const o = q ? [q.x, q.h + 0.05, q.z - TELLERVOR] : f ? [f.position.x + Math.sin(f.w) * 0.4, 0.95, f.position.z + Math.cos(f.w) * 0.4] : null; if (o) T.spritzer(...o, 0xd9a441, m.letzte ? 22 : 9, 0.55, q ? q.h + 0.01 : 0.02); laut('knack', 0.8); if (m.letzte) { laut('schlecht'); stempeln(false, 'Aufgegessen!', `Den letzten Bissen hatte ${g?.name || 'jemand'}. Die Hälfte vom Geld ist weg.`, 2300); } break; }
      case 'schneidet': laut('saege', 0.3); break;
      case 'weggezogen': laut('wusch', 0.7); if (q) T.puff(q.x, q.h + 0.08, q.z - TELLERVOR, 4, undefined, 0.3); break;
      case 'weggerissen': laut('schnapp', 0.9); laut('wusch', 0.6); if (f) T.puff(f.position.x, 0.95, f.position.z, 5, undefined, 0.4); break;
      case 'liegtda': laut('legt', 0.8); if (m.geworfen) { laut('gut', 0.7); stempeln(true, 'Volltreffer!', '', 800); if (q) T.sterne(q.x, q.h + 0.2, q.z - TELLERVOR, 12); } break;
      case 'bedient': laut('kasse', 0.8); if (m.n >= 5 && m.n % 5 === 0) stempeln(true, `${m.n} Gäste!`, 'Von einem einzigen Schnitzel', 1300); break;
      case 'ausrede': ui.blase('s:' + m.wer, m.text, 2.4); ton.rede('koch' + (z.sp[m.wer]?.farbe ?? 0), m.text, 's', 0.8); laut('gut', 0.5); break;
      case 'jagt': laut('alarm', 0.5); if (erstmals('jagt')) stempeln(false, 'Lauft!', `${m.name} will das Schnitzel zurück`, 1900); else if (m.n >= 3 && erstmals('meute' + m.n)) stempeln(false, `${m.n} sind hinter euch her!`, '', 1200); break;
      case 'geschnappt': laut('gepackt', 0.9); if (erstmals('geschnappt', 2)) stempeln(false, 'Geschnappt!', `${m.name} beisst ab. Beim Kauen wegreissen!`, 1700); break;
      case 'kegel': laut('sternplus'); stempeln(true, m.n > 2 ? 'ALLE NEUNE!' : 'STRIKE!', '', 1100); break;
      case 'toupet': laut('klatsch'); laut('lacher', 0.9); stempeln(true, 'Sitzt!', `${m.name} trägt jetzt unser Schnitzel. Nehmt es wieder ab!`, 2100); break;
      case 'abgenommen': laut('schnapp', 0.8); break; case 'putzt': laut('schrubb', 0.7); break; case 'glocke': laut('ding'); laut('kasse'); break;
    }
  },
  /** Über den Köpfen: der Preis bei denen, die warten, ein Augenpaar bei denen, deren Schnitzel gerade fehlt, und Wut bei den Verfolgern. In der Ich-Sicht steht am Rand nur, was gleich brenzlig wird */
  schilder(welt, l, stand, kopfOrt) {
    const z = stand.z, da = new Set(), ich = welt.draht.ich, ichHab = istEs(stand.selbst?.hand), rand = { wlinks: 0, wrechts: 0 }; if (z.phase !== 'abend' || !z.wander) return; for (const [id, f] of welt.gaeste) {
      const g = z.gaeste[id], I = g?.iss; if (!I || g.zustand === 'geht' || !f.visible || g.traeger) continue; const art = I.art === 'karte' ? 'wpreis' : g.jagt ? (g.hat && I.art === 'kaut' ? (blinzelt(I) ? 'waugen wflattert' : 'waugen wzu') : I.art === 'jagt' && !(g.liegt > 0) ? 'wwut' : '') : I.art === 'kaut' && !liegt(g) ? (blinzelt(I) ? 'waugen wflattert' : 'waugen wzu') : ''; if (!art) continue; da.add(id);
      let r = marken.get(id); if (!r) { const e = E('div', 'wmarke'), d = E('div'); e.append(d); K.hier.before(e); r = { e, d }; marken.set(id, r); } const sorte = art.split(' ')[0]; if (r.sorte !== sorte) { r.sorte = sorte; r.d.replaceChildren(...(sorte === 'waugen' ? [E('i'), E('i')] : [sorte === 'wwut' ? '💢' : ''])); r.text = null; } if (sorte === 'wpreis') { const text = `+${W.preis * (z.wander.n + 1)} Fr.`; if (r.text !== text) r.d.textContent = r.text = text; }
      const p = kopfOrt(f, sorte === 'wpreis' ? 1.92 : 1.72); let seite = ''; if (!p || p.x < 24 || p.x > innerWidth - 24) { if (!welt.ichSicht || !ich || !(art === 'waugen wflattert' || (sorte === 'wpreis' && ichHab) || (sorte === 'wwut' && Math.hypot(g.x - ich.x, g.z - ich.z) < 2.4))) { r.e.style.visibility = 'hidden'; continue; } let d = ((Math.atan2(g.x - ich.x, g.z - ich.z) - ich.blick + 9.42478) % 6.28319) - 3.14159; if (d < -3.14159) d += 6.28319; seite = d > 0 ? 'wlinks' : 'wrechts'; }
      const klasse = `wmarke ${art}${sorte === 'wpreis' && ichHab ? ' wgross' : ''}${seite ? ' ' + seite : ''}`; if (r.e.className !== klasse) r.e.className = klasse; const redet = !seite && welt.draht.ui.blasen.some((b) => b.wer === 'g:' + id); if (redet && sorte === 'wpreis') { r.e.style.visibility = 'hidden'; continue; } r.e.style.visibility = ''; r.e.style.transform = seite ? `translate(${seite === 'wlinks' ? 92 : innerWidth - 92}px, ${Math.round(innerHeight * 0.4) + rand[seite]++ * 66}px)` : `translate(${p.x.toFixed(1)}px, ${Math.max(60, p.y - (redet ? 58 : 0)).toFixed(1)}px)`;      // solange er redet, stehen die Augen über seiner Sprechblase
    }
    for (const [id, r] of marken) if (!da.has(id)) { r.e.remove(); marken.delete(id); }
    // Wo ist es? Am Boden, in der Luft, auf einem Kopf, bei einem Verfolger oder bei jemand anderem
    let o = null, h = 0; for (const b of Object.values(z.boden)) if (istEs(b.ding) && b.raum === welt.raum) o = [b.x, 0.35 + (b.y || 0), b.z]; for (const g of Object.values(z.gaeste)) if (g.hut) { const f = welt.gaeste.get(g.id); if (f?.visible) { o = [f.position.x, g.zustand === 'geht' ? 1.95 : 1.75, f.position.z]; if (welt.draht.ui.blasen.some((b) => b.wer === 'g:' + g.id)) h = 62; } } for (const s of Object.values(z.sp)) if (istEs(s.hand) && s.id !== stand.ich) { const f = welt.figuren.get(s.id); if (f?.visible) o = [f.position.x, 2.05, f.position.z]; } if (!o) for (const [, b] of welt.flugbilder) if (b.g.visible) o = [b.g.position.x, b.g.position.y + 0.25, b.g.position.z];
    const p = o && welt.schirm(...o); K.hier.hidden = !p; if (p) { K.hier.textContent = 'Schnitzel'; K.hier.style.transform = `translate(${Math.max(44, Math.min(innerWidth - 44, p.x)).toFixed(1)}px, ${Math.max(40, p.y - h + Math.sin(zeit * 7) * 4).toFixed(1)}px)`; }
    const G = STATIONEN.luke2, b = ichHab && z.wander.n >= 4 ? welt.schirm(G.x, G.h + 0.55, G.z) : null; K.glocke.hidden = !b; if (b) { K.glocke.firstChild.textContent = `🔔 ${z.geld} Fr. nach Hause bringen?`; K.glocke.style.transform = `translate(${Math.max(130, Math.min(innerWidth - 130, b.x)).toFixed(1)}px, ${Math.min(innerHeight - 20, b.y).toFixed(1)}px)`; }
  },
};
