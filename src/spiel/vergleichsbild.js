// «Bestellt» und «Bekommen», zwei Fotos nebeneinander: links das Hochglanzbild von der Karte, rechts der Teller, wie er wirklich dasteht, auf demselben Grund und aus demselben Winkel fotografiert.
// Vergleicht ein Gast, dem man den Teller selbst hingestellt hat, landen sie im Takt seiner Blicke am Bildschirmrand: aufs Bild, auf den Teller. Stellt er dann seine Frage, wächst das Fenster mit den
// Antworten darunter heraus (oberflaeche.js: frage). Es steht immer auf der Seite, auf der er die Karte nicht hat, damit man sein Gesicht sieht. Am Schluss druckt die Zeitung das Paar des Tages.
import { GRUND, fotoLaden, gerichtFoto } from './gerichtefoto.js';
import { tellerAbzug } from './bildchen.js';

const E = (art, klasse = '', text = '') => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
export const BREIT = 480, HOCH = 384;

/** Das Foto des Tellers auf dem Grund der Speisekarte, mit Schatten darunter */
export function tellerMalen(welt, teller, c, breit = BREIT) {
  const x = c.getContext('2d'), hoch = (breit * HOCH) / BREIT; c.width = breit; c.height = hoch; x.fillStyle = GRUND; x.fillRect(0, 0, breit, hoch); x.save(); x.translate(breit * 0.5, hoch * 0.6); x.scale(1, 0.62); const g = x.createRadialGradient(0, 0, breit * 0.3, 0, 0, breit * 0.47); g.addColorStop(0, '#8a6a4a66'); g.addColorStop(1, '#8a6a4a00'); x.fillStyle = g; x.fillRect(-breit / 2, -breit / 2, breit, breit); x.restore();
  x.drawImage(tellerAbzug(welt, teller, { gross: breit, von: [0, 0.87, 1], weit: 0.74, studio: true, hell: 0.85, porzellan: 0.72 }), 0, (breit - hoch) / 2, breit, hoch, 0, 0, breit, hoch);
}
/** Zwei Fotos mit Unterschrift, die rechte Leinwand noch leer. null: Von diesem Gericht gibt es kein Bild auf der Karte */
export function paar(gericht) {
  const ort = gerichtFoto(gericht); if (!ort) return null; const e = E('div', 'vg-paar'), im = E('img'), c = E('canvas'), teil = (text, bild) => { const f = E('figure', 'vg-foto'); f.append(bild, E('figcaption', '', text)); e.append(f); return f; }; im.src = ort; im.alt = ''; im.onerror = () => { im.style.visibility = 'hidden'; }; c.width = BREIT; c.height = HOCH; return { e, c, links: teil('Bestellt', im), rechts: teil('Bekommen', c) };
}

/** Nur das Bild von der Karte, gross neben dem Teller: Wer beim Anrichten mit den Augen des Gasts schaut (minispiele.js), vergleicht schon jetzt, was der gleich vergleicht. null: Es gibt keins */
export function vorbild(gericht) { const ort = gerichtFoto(gericht); if (!ort) return null; const e = E('figure', 'vg-foto vg-vorbild da'), im = E('img'); im.src = ort; im.alt = ''; im.onerror = () => e.remove(); e.append(im, E('figcaption', '', 'So steht es auf der Karte')); document.getElementById('mini').append(e); return e; }

const LESEN = 2.4;      // so lange bleiben die Fotos noch da, wenn er geht, statt zu fragen
export class Vergleichsbild {
  constructor(welt) { this.welt = welt; this.p = this.q = null; }
  /** Auf welcher Seite ist Platz? Dort, wo er die Karte nicht hat. karte: −1 links von ihm, 1 rechts */
  seite(g, karte) { const f = this.welt.gaeste.get(g.id), p = f?.visible && this.welt.schirm(f.position.x, 1, f.position.z), x = p ? p.x / innerWidth : 0.5; return x > 0.62 ? 'links' : x < 0.38 ? 'rechts' : karte > 0 ? 'links' : 'rechts'; }
  neu(g, karte) {
    const p = paar(g.gericht); if (!p || !g.teller) return null; const o = { ...p, id: g.id, ab: g.vergleich?.ab, seite: this.seite(g, karte), offen: JSON.parse(JSON.stringify(g.teller)), i: -1 }; if (this.p) this.weg(); return (this.p = o);
  }
  /** Jedes Bild. g: wer gerade vergleicht und seinen Teller von einem selbst hat, sonst null. b: wohin er dabei schaut (kartenbild.js: blick) */
  schritt(g, b, karte) {
    let p = this.p; if (g && p?.ab !== g.vergleich.ab && b.wo < 2) { p = this.neu(g, karte); if (p) { p.kasten = E('div', `vg-ort vg-schwebt ${p.seite}`); p.kasten.append(p.e); document.getElementById('schirm').append(p.kasten); } } if (!p) return;
    if (p.offen && !this.welt.vorBild) this.welt.vorBild = () => { if (p.offen) tellerMalen(this.welt, p.offen, p.c); p.offen = null; }; if (p.kasten && (!g || (g.zustand !== 'schaut' && this.welt.zeit > (p.zu ||= this.welt.zeit + LESEN)))) { this.weg(); return; } if (g) this.stempel(p, g.vergleich, 1); if (!g || p.i === b.i) return; p.i = b.i;
    if (b.i >= 0) p.links.classList.add('da'); if (b.i >= 1) p.rechts.classList.add('da'); p.links.classList.toggle('schaut', b.wo === 0 && b.i > 0); p.rechts.classList.toggle('schaut', b.wo === 1 && b.i > 1);
  }
  /** Es stimmt alles: Der Stempel knallt aufs Foto von seinem Teller. laut: Den Teller hat man selbst gebracht */
  stempel(p, V, laut) {
    if (!p?.rechts || p.gut || !V.gut || this.welt.feil.t < V.ab + V.dauer) return false; p.gut = E('b', 'vg-stempel', V.gut > 1 ? 'Noch besser!' : 'Genau so!'); for (const f of [p.links, p.rechts]) f.classList.add('da'); p.rechts.append(p.gut); const ton = this.welt.draht?.ton; ton?.klang('plumps', laut); ton?.klang('gut', 0.8 * laut); return true;
  }
  /** Er fragt: Die Fotos ziehen ins Fenster um. Hat er nicht verglichen (der Schaum ist gerade gerutscht), sind sie jetzt gleich da */
  nimm(g, karte) {
    if (!g) return {}; let p = this.p; if (p?.id !== g.id || !p.e.isConnected) p = this.neu(g, karte); if (!p) return { seite: this.seite(g, karte) }; for (const f of [p.links, p.rechts]) { f.classList.add('da'); f.classList.remove('schaut'); } const k = p.kasten; p.kasten = null; k?.remove(); return { paar: p.e, seite: p.seite };
  }
  /** Dasselbe für alle andern in der Küche, klein unter der Uhr: Gelacht wird nur über das, was beide sehen. g: wer gerade den Teller eines Kollegen vergleicht */
  mitsehen(g, b) {
    const w = this.welt, neu = g && this.q?.ab !== g.vergleich.ab && b.wo < 2 && g.teller && paar(g.gericht); if (neu && w.eckbild.fotos(g.id, neu.e, g.name, g.vergleich.dauer + (g.vergleich.gut ? 2.6 : 12))) this.q = { ...neu, id: g.id, ab: g.vergleich.ab, name: g.name, offen: JSON.parse(JSON.stringify(g.teller)), i: -1 };
    const q = this.q; if (!q?.e) return; if (w.eckbild.an?.fotos !== q.e) { this.q = { ab: q.ab }; return; } if (q.offen && !w.vorBild) w.vorBild = () => { if (q.offen) tellerMalen(w, q.offen, q.c, 240); q.offen = null; }; if ((!g || g.zustand !== 'schaut') && !q.sagt && !q.zu) { q.zu = true; w.eckbild.an.bis = Math.min(w.eckbild.an.bis, w.zeit + LESEN); }      // zu: Er fragt nicht mehr, oder er ist empört gegangen, ohne dass jemand geantwortet hat
    if (g) this.stempel(q, g.vergleich, 0.5); if (!g || q.i === b.i) return; q.i = b.i; if (b.i >= 0) q.links.classList.add('da'); if (b.i >= 1) q.rechts.classList.add('da');
  }
  /** Was der Gast dazu sagt, und was der Kollege geantwortet hat: Beides steht unter den kleinen Fotos. true: Man liest es dort */
  spruch(id, text) { const q = this.q; if (q?.id !== id) return false; if (q.frage) q.nachher = text; else q.frage = text; this.zeilen(q); return this.welt.eckbild.an?.fotos === q.e; }
  antwort(id, wer, text) { const q = this.q; if (q?.id !== id || !text) return; q.sagt = `${wer || 'Jemand'}: «${text}»`; this.zeilen(q); const an = this.welt.eckbild.an; if (an?.fotos === q.e) an.bis = this.welt.zeit + 3.6; }
  zeilen(q) { const E = this.welt.eckbild; if (E.an?.fotos === q.e) { for (const f of [q.links, q.rechts]) f.classList.add('da'); E.schrift.textContent = q.sagt ? [q.sagt, q.nachher && `«${q.nachher}»`].filter(Boolean).join('\n') : `${q.name}: «${q.frage}»`; } }
  weg() { const k = this.p?.kasten; this.p = null; if (!k) return; k.classList.add('weg'); setTimeout(() => k.remove(), 260); }
}

/** Das Bild zum Herzeigen: Schlagzeile, beide Fotos, der Stempel mit dem Preis, der Name des Lokals. Eingelöst mit einem JPEG */
export async function herzeigen(welt, e, zeile, preis, ort) {
  const c = E('canvas'), x = c.getContext('2d'), W = 1200, H = 860, foto = await fotoLaden(e.gericht), t = E('canvas'); c.width = W; c.height = H; tellerMalen(welt, e.teller, t, 640); if (document.fonts) await document.fonts.load('700 40px Bitter').catch(() => {});
  const S = (n) => (x.font = `700 ${n}px Bitter, Georgia, serif`), zeilen = (text, breit) => { const l = ['']; for (const w of text.split(' ')) { const neu = l.at(-1) ? l.at(-1) + ' ' + w : w; if (x.measureText(neu).width > breit && l.at(-1)) l.push(w); else l[l.length - 1] = neu; } return l; };
  x.fillStyle = '#f7efd9'; x.fillRect(0, 0, W, H); x.strokeStyle = '#231a10'; x.lineWidth = 3; x.strokeRect(18, 18, W - 36, H - 36); x.fillStyle = '#231a10'; x.textAlign = 'center'; x.textBaseline = 'middle'; let n = 52, l; do { S(n); l = zeilen(zeile, W - 130); n -= 3; } while (l.length > 2 && n > 26); l.forEach((s, i) => x.fillText(s, W / 2, 104 + (i - (l.length - 1) / 2) * (n + 11)));
  for (const [i, bild, text, w] of [[0, foto, 'Bestellt', -0.022], [1, t, 'Bekommen', 0.026]]) { x.save(); x.translate(W * (i ? 0.735 : 0.265), 452); x.rotate(w); x.shadowColor = '#0006'; x.shadowBlur = 26; x.shadowOffsetY = 9; x.fillStyle = '#fffdf6'; x.fillRect(-268, -232, 536, 500); x.shadowColor = 'transparent'; x.fillStyle = GRUND; x.fillRect(-250, -214, 500, 400); if (bild) x.drawImage(bild, -250, -214, 500, 400); x.fillStyle = i ? '#b3261c' : '#231a10'; S(40); x.fillText(text, 0, 226); x.restore(); }
  x.save(); x.translate(W / 2, 590); x.rotate(-0.07); S(46); const t2 = `Bezahlt: ${preis}`, b2 = x.measureText(t2).width / 2 + 30; x.fillStyle = '#f7efd9ee'; x.fillRect(-b2, -42, b2 * 2, 84); x.strokeStyle = x.fillStyle = '#b3261c'; x.lineWidth = 6; x.strokeRect(-b2 + 5, -37, b2 * 2 - 10, 74); x.fillText(t2, 0, 3); x.restore();
  x.fillStyle = '#231a10'; S(25); x.fillText(`${ort} · muncler.ch`, W / 2, H - 56); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
}
