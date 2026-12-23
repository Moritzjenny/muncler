// Unsere Kundschaft: Wer beim Feilschen umfällt, wird dabei fotografiert und hängt danach in der Lagerhalle an der Wand hinter der Theke (Taste K). Kurz sieht man das Bild schon im Spiel, in der
// Zeitung steht, wer heute neu dazukam und wer an diesem Ort noch fehlt, und am Preiszettel klebt eine kleine Kamera, solange man den Gast noch nicht hat.
// Jeder Browser sammelt für sich: mc.kundschaft = { figur: { n: wie oft, preis: beim teuersten Mal } }, das Bild dazu (ein paar Kilobyte) unter mc.bild.<figur>. Das Foto macht die zweite Kamera
// (eckbild.js), bevor das grosse Bild gezeichnet wird: Auf dem Schirm sieht man davon nichts.
import { CanvasTexture, PerspectiveCamera, SRGBColorSpace, Vector3 } from 'three';
import { KRITIKER } from '../gemeinsam/daten.js';
import { PLAN } from '../gemeinsam/grundriss.js';
import { FINALE, LEITER, ORTE, datenVon } from '../gemeinsam/orte/index.js';
import { gehoert, franken } from '../gemeinsam/anzahlung.js';

// Feilschen nie: das Brautpaar, der Kondukteur, drei vom Stammtisch im Ochsen, und die Skilehrerin sitzt immer neben jemandem, der bestellt. Schieber-Sepp tut es nur oben in der Hütte
const NIE = ['braut', 'braeutigam', 'kondukteur', 'jasserin', 'bauer', 'poestlerin', 'skilehrerin'], WOANDERS = { jasser: 'huette' };
/** Alle, die umfallen können: { ort, figur, name }, in der Reihenfolge der Laufbahn */
export const KUNDEN = LEITER.flatMap((o) => [...o.gaeste, ...(o.id === FINALE ? [KRITIKER] : [])].filter((g) => !NIE.includes(g.figur) && !datenVon(o.id).FEILSCHEN.kinder.includes(g.figur)).map((g) => ({ ort: WOANDERS[g.figur] || o.id, figur: g.figur, name: g.name })));

const E = (art, klasse = '', text = '') => { const e = document.createElement(art); e.className = klasse; e.textContent = text; return e; }, v = new Vector3();
const lies = (k) => { try { return localStorage.getItem('mc.' + k); } catch { return null; } }, schreib = (k, w) => { try { localStorage.setItem('mc.' + k, w); } catch { /* voll, oder ein privates Fenster: Dann zählt es, nur das Bild fehlt */ } };
const PUNKTE = 232, NACH = 0.2, HER = 1.15;      // PUNKTE: so gross ist ein Bild. NACH: so lange nach dem Kippen wird abgedrückt (Mund offen, Beine noch am Boden), HER: So viel später fliegt das fertige Bild herein
const und = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`);

export class Kundschaft {
  constructor(welt) { this.welt = welt; try { this.da = JSON.parse(lies('kundschaft')) || {}; } catch { this.da = {}; } this.film = []; this.heute = []; this.t = 0; this.raum = null; this.kamera = new PerspectiveCamera(34, 1, 0.05, 40); }
  /** Wer das im Album ist. Der Verpächter kommt unter fremdem Namen: Der zählt nicht */
  kunde(g) { const k = KUNDEN.find((x) => x.figur === g?.figur); return !k || (g.wirt && g.name !== k.name) ? null : k; }
  /** Hängt dieser Gast noch nicht an der Wand? */
  fehlt(g) { const k = this.kunde(g); return !!k && !this.da[k.figur]; }
  zahl(ort) { const l = ort ? KUNDEN.filter((k) => k.ort === ort) : KUNDEN; return { hat: l.filter((k) => this.da[k.figur]).length, von: l.length, fehlt: l.filter((k) => !this.da[k.figur]) }; }
  bild(figur) { return lies('bild.' + figur); }

  // ---------- Fotografieren ----------
  ereignis(m, stand) {
    const w = this.welt, g = stand.z?.gaeste[m.g];
    if (m.e === 'stille') { this.raum = g && g.raum !== w.raum && !w.gaeste.get(m.g)?.visible ? g.raum : null; return; }      // Orte ohne Durchreiche: Sein Raum muss für das Foto mitlaufen
    if (m.e !== 'umgefallen') return; const k = this.kunde(g); if (!k) { this.raum = null; return; }
    const alt = this.da[k.figur], neu = !alt; this.da[k.figur] = { n: (alt?.n || 0) + 1, preis: Math.max(alt?.preis || 0, m.preis) }; schreib('kundschaft', JSON.stringify(this.da)); if (neu) this.heute.push(k);
    if (neu || m.preis > alt.preis || !this.bild(k.figur)) this.film.push({ g: m.g, k, name: g?.car ? g.name : k.name, preis: m.preis, neu, ab: w.zeit + NACH, zahl: this.zahl().hat, voll: neu && !this.zahl(k.ort).fehlt.length }); else this.raum = null;
  }
  schritt(t) {
    if (t < this.t) this.heute = []; this.t = t; const w = this.welt, q = this.film[0]; if (!q || w.zeit < q.ab || w.vorBild) return; this.film.shift();
    w.vorBild = () => { q.c = w.zeit < q.ab + 0.5 && !w.titel ? this.knipsen(q) : null; this.raum = this.film.length ? this.raum : null; if (q.c) q.c.toBlob((b) => { if (!b) return; const l = new FileReader(); l.onload = () => schreib('bild.' + q.k.figur, l.result); l.readAsDataURL(b); }, 'image/jpeg', 0.84); if (q.neu) this.bald(q, HER * 1000); };
  }
  /** Ein Bild von ihm, während er kippt: klein in eine Ecke der grossen Leinwand gezeichnet und abgenommen, bevor das eigentliche Bild darüberkommt */
  knipsen(q) {
    const w = this.welt, f = w.gaeste.get(q.g); if (!f) return null; const K = this.kamera, d = w.r.getPixelRatio(), n = Math.floor(Math.min(PUNKTE, w.b, w.h)), p = w.eckbild.standort(f, this.raum, PLAN.DURCH && !this.raum ? 0.12 : undefined);      // an der Durchreiche einen Schritt weiter drüben, sonst ist der Sims im Bild
    f.kopf.localToWorld(v.set(0, 0.22, 0)); K.position.set(p.x, 1.45, p.z); K.fov = Math.min(66, (2 * Math.atan(0.6 / Math.max(0.6, K.position.distanceTo(v))) * 180) / Math.PI); K.lookAt(v.x, v.y - 0.04, v.z); K.updateProjectionMatrix(); K.updateMatrixWorld();
    // Wer genau zwischen Kamera und Gesicht steht, Gast oder Koch, ist auf diesem einen Bild nicht da. Alle andern dürfen im Hintergrund erschrecken
    const im = []; for (const o of [...w.gaeste.values(), ...w.figuren.values()]) { if (o === f || !(o.visible || o.imEck)) continue; const ax = v.x - p.x, az = v.z - p.z, u = Math.max(0, Math.min(1, ((o.position.x - p.x) * ax + (o.position.z - p.z) * az) / (ax * ax + az * az || 1))); if (Math.hypot(o.position.x - p.x - ax * u, o.position.z - p.z - az * u) < 0.5) im.push([o, o.visible, o.imEck]); }
    for (const [o] of im) o.visible = o.imEck = false; w.eckbild.malen(K, this.raum, 0, 0, n, n); for (const [o, a, b] of im) { o.visible = a; o.imEck = b; } const c = document.createElement('canvas'); c.width = c.height = PUNKTE; c.getContext('2d').drawImage(w.r.domElement, 0, 0, n * d, n * d, 0, 0, PUNKTE, PUNKTE); return c;
  }
  /** Dort, wo das Bild hinkommt, läuft vielleicht noch das kleine Bild unter der Uhr: Dann wartet es, bis das vorbei ist */
  bald(q, ms) { setTimeout(() => (this.welt.eckbild.an ? this.bald(q, 250) : this.zeigen(q)), ms); }
  /** Das erste Mal umgefallen: Das Bild fliegt herein, noch dunkel, und entwickelt sich */
  zeigen(q) {
    const { ui, ton } = this.welt.draht; if (this.welt.titel || ui.offen) return; const e = E('div', 'kd-neu'), t = E('div'); this.neu?.remove(); this.neu = e; if (q.c) e.append(q.c); t.append(E('b', '', q.name), E('span', '', `bei ${franken(q.preis)} Franken`)); e.append(t, E('i', '', `${q.zahl} von ${KUNDEN.length}`)); document.getElementById('schirm').append(e); if (this.welt.eckbild.links) { e.classList.add('kd-links'); e.style.top = `${Math.round(Math.min(innerHeight - e.offsetHeight - 12, Math.max(innerHeight * 0.3, document.getElementById('zettel').getBoundingClientRect().bottom + 14)))}px`; } ton.klang('karte'); setTimeout(() => e.remove(), 4200);
    if (q.voll && this.zahl(q.k.ort).von > 2) setTimeout(() => { ton.klang('tusch'); ui.ansageText(`${ORTE[q.k.ort].name}: alle umgefallen!`, 'Die ganze Kundschaft hängt an der Wand.', 4); }, 900);
  }

  // ---------- Ansehen ----------
  /** Ein Bild mit weissem Rand. Wer noch fehlt, ist ein leerer Rahmen mit Namen */
  rahmen(k) {
    const a = this.da[k.figur], e = E('figure', 'kd-bild' + (a ? '' : ' kd-leer')), b = a && this.bild(k.figur); if (b) { const im = E('img'); im.src = b; im.alt = ''; e.append(im); } else e.append(E('span', '', a ? '' : '?'));
    const n = E('figcaption', '', k.name); if (a) n.append(E('small', '', `bei ${franken(a.preis)}.–${a.n > 1 ? ` · ${a.n}×` : ''}`)); e.append(n); return e;
  }
  /** Das ganze Album: je Ort eine Reihe. Wo man noch nie war, sieht man nur, wie viele es sind */
  karte(z, zu) {
    const k = E('div', 'karte kd-wand'), kopf = E('header'), t = E('div'), { hat, von } = this.zahl(); t.append(E('h2', '', 'Unsere Kundschaft'), E('p', '', 'Alle, denen es einmal zu teuer war. Klebt am Preiszettel eine kleine Kamera, fehlt der Gast hier noch.')); kopf.append(t, E('b', 'kd-zahl', `${hat} von ${von}`)); k.append(kopf);
    for (const o of LEITER) { const l = KUNDEN.filter((x) => x.ort === o.id), s = this.zahl(o.id); if (!l.length) continue; const r = E('section'), h = E('h3', '', o.name), war = gehoert(z, o.id) || s.hat > 0, g = E('div', war ? 'kd-reihe' : 'kd-reihe kd-fremd'); h.append(E('small', '', `${s.hat} von ${s.von}`)); if (!s.fehlt.length) h.append(E('i', 'stempel', 'Alle umgefallen')); for (const x of l) g.append(war ? this.rahmen(x) : E('span', '', '?')); r.append(h, g); k.append(r); }
    const u = E('div', 'reihe'); u.append(zu); k.append(u); return k;
  }
  /** In der Zeitung: wer heute dazukam, und wer hier noch fehlt. null: Es gibt nichts zu sagen */
  zeitung(ort) {
    const s = this.zahl(ort), l = this.heute; if (!s.hat && !l.length) return null; const e = E('div', 'kd-heute'), t = E('p'); for (const k of l.slice(-5)) { const b = this.bild(k.figur); if (b) { const im = E('img'); im.src = b; im.alt = k.name; im.title = k.name; e.append(im); } }
    t.append(E('b', '', l.length ? `Neu an der Wand: ${l.length > 3 ? `${l.length} Leute` : und(l.map((k) => k.name))}` : 'Die Wand der Kundschaft'), E('span', '', s.fehlt.length ? `Hier ${s.fehlt.length > 1 ? 'fehlen' : 'fehlt'} noch: ${s.fehlt.length > 3 ? `${s.fehlt.length} Leute` : und(s.fehlt.map((k) => k.name))}.` : 'Hier ist jeder schon einmal umgefallen.')); e.append(t); return e;
  }
  /** Rechts oben in der Halle: das letzte Bild als Knopf. null: noch niemand umgefallen */
  knopf(auf, taste) { const l = Object.keys(this.da), n = this.zahl(); if (!l.length) return null; const b = E('button', 'kd-knopf'), im = E('img'), t = E('span', '', `${n.hat} von ${n.von}`), f = this.heute.at(-1)?.figur || l.at(-1); b.type = 'button'; b.title = 'Unsere Kundschaft'; im.src = this.bild(f) || ''; im.alt = ''; if (taste) t.append(E('kbd', '', taste)); b.append(im, t); b.onclick = auf; return b; }
}

// ---------- Die Wand in der Halle ----------
const SPALTEN = 14, BX = 1680, BY = 528, OBEN = 78;
/** Die ganze Pinnwand auf einer Leinwand. Die Bilder kommen aus dem Speicher des Browsers und werden nebenbei ausgepackt: Zuerst hängen leere Rahmen da */
export async function pinnwand(K, textur) {
  const x = textur.image.getContext('2d'), zeilen = Math.ceil(KUNDEN.length / SPALTEN), bb = (BX - 40) / SPALTEN, hh = (BY - OBEN - 16) / zeilen, s = Math.min(bb - 14, hh - 26);
  const bilder = await Promise.all(KUNDEN.map(async (k) => { const b = K.da[k.figur] && K.bild(k.figur); if (!b) return null; const im = new Image(); im.src = b; try { await im.decode(); return im; } catch { return null; } }));
  x.fillStyle = '#b98b58'; x.fillRect(0, 0, BX, BY); let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? '#a5783f55' : '#d2a87255'; x.fillRect(r() * BX, r() * BY, 2 + r() * 7, 2 + r() * 5); }      // Kork
  x.fillStyle = '#f8ecd0'; x.save(); x.translate(BX / 2, OBEN / 2 + 5); x.rotate(-0.006); x.fillRect(-330, -30, 660, 60); x.fillStyle = '#17402f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 50px Bitter, Georgia, serif'; x.fillText('UNSERE KUNDSCHAFT', 0, 3); x.restore();
  KUNDEN.forEach((k, i) => {
    const a = 20 + (i % SPALTEN) * bb + bb / 2, b = OBEN + Math.floor(i / SPALTEN) * hh + hh / 2, im = bilder[i]; x.save(); x.translate(a, b); x.rotate((((i * 37) % 9) - 4) * 0.016);
    if (!K.da[k.figur]) { x.fillStyle = '#00000018'; x.fillRect(-s / 2 - 5, -s / 2 - 9, s + 10, s + 22); x.fillStyle = '#7a532a90'; x.font = '700 44px Bitter, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, 0); x.restore(); return; }
    x.fillStyle = '#00000040'; x.fillRect(-s / 2 - 2, -s / 2 - 5, s + 11, s + 24); x.fillStyle = '#fffdf6'; x.fillRect(-s / 2 - 5, -s / 2 - 9, s + 10, s + 22); if (im) x.drawImage(im, -s / 2, -s / 2 - 4, s, s); else { x.fillStyle = '#3a2a1e'; x.fillRect(-s / 2, -s / 2 - 4, s, s); }
    x.fillStyle = '#c4262c'; x.beginPath(); x.arc(0, -s / 2 - 6, 5.5, 0, 7); x.fill(); x.restore();
  }); textur.needsUpdate = true;
}
/** Die Leinwand dazu, einmal für immer */
let leinwand = null; export const wandBild = () => { if (!leinwand) { const c = document.createElement('canvas'); c.width = BX; c.height = BY; leinwand = new CanvasTexture(c); leinwand.colorSpace = SRGBColorSpace; leinwand.anisotropy = 8; } return leinwand; };
export const WAND = { b: 2.52, h: 0.792 };
