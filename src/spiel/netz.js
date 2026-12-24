// Verbindung zum Spiel: entweder eine eigene Küche im Browser (allein) oder der Server (zusammen).
// Beide liefern dieselben Nachrichten. Hier liegt auch die eigene Kopie des Zustands z.
import { Kueche } from '../gemeinsam/kueche.js';
import { amOrt } from '../gemeinsam/grundriss.js';
import { VERSION } from '../gemeinsam/daten.js';
import { danach } from '../gemeinsam/anzahlung.js';

export class Stand {
  constructor() { this.z = null; this.ich = null; this.hoerer = {}; this.orte = { sp: new Map(), ga: new Map(), f: new Map(), h: null, d: null }; this.geaendert = new Set(); this.spaeter = []; }
  auf(art, fn) { (this.hoerer[art] ||= []).push(fn); return this; }
  melde(art, m) { for (const fn of this.hoerer[art] || []) fn(m); }
  empfange(m) {
    if (m.verzoegert > 0 && this.z) { this.spaeter.push({ ab: this.z.t + m.verzoegert, m: { ...m, verzoegert: 0, spaet: true } }); return; }      // verzoegert: So viele Sekunden später geschieht es erst (er vergleicht noch, speisekarte.js). Das hat nichts mit «in» zu tun: So sagen Reisecar, Gondel und Blasmusik an, wann sie kommen
    if (this.spaeter.length && (m.t === 'frageWeg' || (m.t === 'e' && m.e === 'sagt'))) this.spaeter = this.spaeter.filter((q) => q.m.g !== m.g || (m.t === 'e' && q.m.e !== 'sagt'));      // Inzwischen sagt er etwas anderes, oder er will es nicht mehr wissen
    switch (m.t) {
      case 'alles': this.spaeter = []; if (m.id) this.ich = m.id; this.z = m.z; amOrt(m.z.ort); this.geaendert.add('*'); this.orte.ga.clear(); this.orte.f.clear(); this.orte.d = null; this.melde('alles', m); break;
      case 'd': if (!this.z) return; for (const [pfad, wert] of Object.entries(m.d)) { const p = pfad.split('/'); let o = this.z; for (let i = 0; i < p.length - 1; i++) o = o[p[i]] ||= {}; const k = p[p.length - 1]; if (wert === null && p.length > 1) delete o[k]; else o[k] = wert; this.geaendert.add(pfad); } if ('ort' in m.d) amOrt(this.z.ort); this.melde('d', m.d); break;
      case 'l': this.lagen(m); break;
      case 'gar': { const g = this.z?.gef[m.z]; if (!g) return; g.feuer = m.f; g.ruhe = m.r; for (const [i, k, ...b] of m.l) { const t = g.teile.find((x) => x.i === i); if (t) { t.k = k / 100; t.b = b.map((x) => x / 100); } } this.geaendert.add('gar/' + m.z); break; }
      default: this.melde(m.t, m); if (m.t === 'e') this.melde('e:' + m.e, m);
    }
  }
  /** Jedes Bild: was inzwischen dran ist */
  schritt() { if (!this.spaeter.length) return; const t = this.z.t, dran = this.spaeter.filter((q) => t >= q.ab); if (!dran.length) return; this.spaeter = this.spaeter.filter((q) => t < q.ab); for (const q of dran) this.empfange(q.m); }
  lagen(m) {
    if (!this.z) return; const jetzt = performance.now(); this.z.t = m.u;
    const merke = (karte, id, raum, x, y, z, w, mehr) => { let o = karte.get(id); if (!o || o.raum !== raum || Math.hypot(o.n.x - x, o.n.z - z) > 3) karte.set(id, (o = { raum, a: { x, y, z, w, t: jetzt - 70 }, n: { x, y, z, w, t: jetzt } })); else { o.a = o.n; o.n = { x, y, z, w, t: jetzt }; } Object.assign(o, mehr); };
    const da = new Set(); for (const [id, raum, x, z, w, g, l, neig] of m.sp) { merke(this.orte.sp, id, raum, x, l >= 10 ? l - 10 : 0, z, w, { g, l, neig: neig || 0 }); da.add(id); if (id !== this.ich && this.z.sp[id]) Object.assign(this.z.sp[id], { raum, x, z }); } for (const k of this.orte.sp.keys()) if (!da.has(k)) this.orte.sp.delete(k);
    da.clear(); for (const [id, raum, x, z, w, g, ged, l] of m.ga) { merke(this.orte.ga, id, raum, x, l >= 10 ? l - 10 : 0, z, w, { g, l, ged }); da.add(id); if (this.z.gaeste[id]) Object.assign(this.z.gaeste[id], { raum, x, z }); } for (const k of this.orte.ga.keys()) if (!da.has(k)) this.orte.ga.delete(k);
    da.clear(); for (const [id, raum, x, y, z] of m.f) { merke(this.orte.f, id, raum, x, y, z, 0); da.add(id); } for (const k of this.orte.f.keys()) if (!da.has(k)) this.orte.f.delete(k);
    if (m.h) { const k = new Map(this.orte.h ? [['h', this.orte.h]] : []); merke(k, 'h', m.h[0], m.h[1], 0, m.h[2], m.h[3], { g: m.h[4] }); this.orte.h = k.get('h'); Object.assign(this.z.hummer, { raum: m.h[0], x: m.h[1], z: m.h[2] }); } else this.orte.h = null;
    if (m.d) { const [raum, x, z, w, g, auf, ...e] = m.d, k = new Map(this.orte.d ? [['d', this.orte.d]] : []); merke(k, 'd', raum, x, auf, z, w, { g, e }); this.orte.d = k.get('d'); if (this.z.dackel) Object.assign(this.z.dackel, { raum, x, z, w, auf, e }); } else this.orte.d = null;      // Beim Dackel sagt y, wie hoch er die Brust hebt
  }
  /** Weich zwischen den letzten beiden Meldungen (etwa eine Zehntelsekunde in der Vergangenheit) */
  ort(o) { const spanne = Math.max(30, o.n.t - o.a.t), u = Math.min(1.25, (performance.now() - o.n.t) / spanne), m = (k) => o.a[k] + (o.n[k] - o.a[k]) * u; let d = ((o.n.w - o.a.w + 9.42478) % 6.28319) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return { x: m('x'), y: Math.max(0, m('y')), z: m('z'), w: o.a.w + d * Math.min(1, u) }; }
  get selbst() { return this.z?.sp[this.ich]; }
}

/** Allein: die Regeln laufen hier im Browser. */
export class Allein {
  constructor(stand, { name, farbe, stufe, abend, kueche, ort }) { this.kueche = new Kueche({ senden: (an, m, ausser) => { if (ausser !== 'ich') stand.empfange(JSON.parse(JSON.stringify(m))); } }); this.kueche.inDieHalle({ stufe, ort, abend }); this.kueche.ausstatten(kueche); this.allein = true; this.rest = 0; this.pause = false; this.kueche.beitreten('ich', name, farbe); }
  sende(m) { this.kueche.befehl('ich', JSON.parse(JSON.stringify(m))); }
  schritt(dt) { if (this.pause) return; this.rest = Math.min(0.25, this.rest + dt); while (this.rest >= 1 / 30) { this.rest -= 1 / 30; this.kueche.schritt(1 / 30); } }
  ende() {}
}

/** Zusammen: die Regeln laufen auf dem Server. Bricht die Verbindung ab, wird sie von selbst wieder aufgebaut. */
export class Zusammen {
  constructor(stand, adresse, hallo, rueck) { Object.assign(this, { stand, adresse, hallo, rueck, versuche: 0, zu: false }); this.verbinde(); }
  verbinde() {
    const ws = (this.ws = new WebSocket(this.adresse)); let offen = false;
    ws.onopen = () => { offen = true; ws.send(JSON.stringify({ t: 'hallo', v: VERSION, ...this.hallo, ...this.zuletzt() })); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } this.versuche = 0; if (m.t === 'raum') { this.hallo.raum = m.code; this.hallo.schluessel = m.schluessel; this.rueck.raum?.(m); } else if (m.t === 'nein') { this.zu = true; this.rueck.nein?.(m.grund); } else this.stand.empfange(m); };
    ws.onclose = () => { if (this.zu) return; if (this.versuche++ > 12) { this.zu = true; this.rueck.nein?.('weg'); return; } this.rueck.weg?.(); setTimeout(() => !this.zu && this.verbinde(), Math.min(4000, 300 * 1.5 ** this.versuche)); };
    ws.onerror = () => { if (!offen) ws.close(); };
  }
  /** Kommt man nach einem Abbruch zurück, gibt es die Küche vielleicht nicht mehr, weil der Server neu gestartet ist. Dann macht sie der Erste wieder auf, und zwar so, wie sie zuletzt war: Einsatz, Kasse, Geräte und bezahlte Orte. Gibt es sie noch, gilt, was der Server weiss */
  zuletzt() {
    const z = this.hallo.schluessel ? this.stand.z : null; if (!z) return {}; const k = this.hallo.kueche || {}, e = z.phase === 'ende' && !z.ende?.zu ? danach(z) : { stufe: z.stufe, ort: z.gastOrt || z.ziel || z.ort, abend: z.abend };
    return { stufe: e.stufe, ort: e.ort, abend: e.abend, kueche: { ...Object.fromEntries(Object.keys(k).map((w) => [w, w in z ? z[w] : k[w]])), wagen: z.vorliebe } };
  }
  sende(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  schritt() {}
  ende() { this.zu = true; this.ws.close(); }
}
