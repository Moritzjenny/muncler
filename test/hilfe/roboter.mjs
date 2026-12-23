// Ein Spieler aus Blech: folgt den Hinweisen und spielt die Minispiele vereinfacht nach (ohne Bild und ohne Physik).
import { RAUM, STATIONEN, PLAN, freihalten, vorTuer } from '../../src/gemeinsam/grundriss.js';
import { hinweis, planen, bratStand, wendet, allesGar, vorstufe } from '../../src/gemeinsam/hinweis.js';
import { aktionen, ortVon, abstand, MAX_TEILE } from '../../src/gemeinsam/aktionen.js';
import { zerteilen, koerper, drehMal, drehungUm, zuGross, braunVon, dreheZurueck, tiefe } from '../../src/gemeinsam/form.js';
import { ABEND, ZUTATEN, GERICHTE, WUNSCH } from '../../src/gemeinsam/daten.js';
import { rezept, vorlage } from '../../src/gemeinsam/wuensche.js';
import { regeln } from '../../src/gemeinsam/orte/index.js';
import { fachMitte } from '../../src/gemeinsam/tablett.js';
import { HALLE, eingestiegen } from '../../src/gemeinsam/lager.js';
import { LADERAUM } from '../../src/gemeinsam/orte/lager.js';
import { festMini, festMeiden } from './fest.mjs';
import { fahrtMini } from './fahrt.mjs';

let nr = 5000000;
/** Wegsuche auf einem Raster; um Pfützen macht der Blechkoch einen Bogen */
const S = 0.16, raster = {};
function karte(raum) { const name = PLAN.id + raum; if (raster[name]) return raster[name]; const w = RAUM[raum], nx = Math.ceil((w.x1 - w.x0) / S) + 1, nz = Math.ceil((w.z1 - w.z0) / S) + 1, frei = new Uint8Array(nx * nz); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = w.x0 + i * S, z = w.z0 + j * S, p = freihalten(raum, { x, z }); frei[j * nx + i] = Math.hypot(p.x - x, p.z - z) < 0.02 ? 1 : 0; } return (raster[name] = { x0: w.x0, z0: w.z0, nx, nz, frei }); }
export function weg(raum, von, nach, pf) {
  const k = karte(raum), zelle = (p) => { const i = Math.round((p.x - k.x0) / S), j = Math.round((p.z - k.z0) / S); let best = -1, d = 1e9; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= k.nx || y >= k.nz || !k.frei[y * k.nx + x]) continue; const e = Math.hypot(k.x0 + x * S - p.x, k.z0 + y * S - p.z); if (e < d) { d = e; best = y * k.nx + x; } } return best; };
  const start = zelle(von), n = k.nx * k.nz, kosten = new Float32Array(n).fill(1e9), her = new Int32Array(n).fill(-1), ort = (c) => [k.x0 + (c % k.nx) * S, k.z0 + Math.floor(c / k.nx) * S]; if (start < 0) return null; kosten[start] = 0; let offen = [start], ziel = -1, zd = 1e9;
  while (offen.length) { const neu = []; for (const c of offen) { const x = c % k.nx, y = Math.floor(c / k.nx); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + a, Y = y + b, e = Y * k.nx + X; if (X < 0 || Y < 0 || X >= k.nx || Y >= k.nz || !k.frei[e]) continue; const [wx, wz] = ort(e), q = kosten[c] + Math.hypot(a, b) + (pf.some((p) => Math.hypot(p.x - wx, p.z - wz) < 0.44) ? 12 : 0); if (q < kosten[e] - 1e-4) { kosten[e] = q; her[e] = c; neu.push(e); } } } offen = [...new Set(neu)]; }
  for (let c = 0; c < n; c++) if (kosten[c] < 1e8) { const [x, z] = ort(c), d = Math.hypot(x - nach.x, z - nach.z) + kosten[c] * 0.002; if (d < zd) { zd = d; ziel = c; } } const l = []; for (let c = ziel; c >= 0 && c !== start; c = her[c]) l.unshift(ort(c)); return l;
}
/** Der zweite Knopf: dasselbe von Hand, im Minispiel */
const VON_HAND = { nehmen: ['nehmen:1'], zack: ['hand', 'mini'], wenden: ['mini'], ruehren: ['mini'], schlagen: ['mini'], druecken: ['mini'], ablegen: ['hand'], drauf: ['mini', 'abstellen'], waschen: ['mini'], schoepfen: ['mini'], belegen: ['mini', 'abstellen'], abschneiden: ['mini'] };
/** vonHand: spielt überall das Minispiel statt des einen Drucks. schlampig: haut daneben (und schlägt das Ei selbst auf) */
export class Roboter {
  constructor(kueche, id, o = {}) { Object.assign(this, { k: kueche, id, tempo: 3.2, pause: 0, schlampig: 0, log: [], ...o }); }
  get s() { return this.k.z.sp[this.id]; }
  tu(m) { this.k.befehl(this.id, m); }
  frage(m) { this.antwort = { zeit: 1.2, i: this.kennt ? this.k.fragen[this.id].richtig : Math.floor(this.k.r() * 3) }; }
  /** Was er dort wirklich drückt */
  knopf(z, s, h) { const l = this.vonHand ? VON_HAND[h.a] : this.schlampig && h.a === 'ablegen' && s.hand?.teile?.some((t) => t.z === 'ei') ? ['hand'] : null, da = l && aktionen(z, s, h.ziel).map((x) => x.a); return l?.find((a) => da.includes(a)) || h.a; }
  schritt(dt) {
    const s = this.s, z = this.k.z; if (s && z.ort === HALLE) return this.halle(s, z, dt); if (!s || z.phase !== 'abend') return; if (this.k.bebt && !s.mini) { this.tu({ t: 'o', r: s.raum, x: s.x, z: s.z, w: s.w, g: 0 }); return; } if (this.antwort && (this.antwort.zeit -= dt) < 0) { this.tu({ t: 'name', i: this.antwort.i }); this.antwort = null; } if ((this.pause -= dt) > 0 || s.liegt > 0 || s.traeger) return;
    if (s.mini) { this.mini(s, z, dt); return; } const h = hinweis(z, s, this.ziel); this.ziel = h; if (!h) { const t = vorTuer(s.raum, 0.35), a = vorTuer(s.raum, 1.5); if (!this.schlampig && Math.hypot(s.x - t.x, s.z - t.z) < 0.95) this.geh(a.x, a.z, dt); else this.tu({ t: 'o', r: s.raum, x: s.x, z: s.z, w: s.w, g: 0 }); return; }      // nichts zu tun: der Tür aus dem Weg
    const st = STATIONEN[h.ziel], raum = st?.raum || ortVon(z, h.ziel)?.raum || s.raum, o = ortVon(z, h.ziel); if (raum !== s.raum) { const t = vorTuer(s.raum), p = vorTuer(s.raum, 0.5); if (this.dahinter(raum) && Math.hypot(s.x - t.x, s.z - t.z) < 1.3 && (this.wartet = (this.wartet || 0) + dt) < 3) { const a = vorTuer(s.raum, 1.4); if (raum === 's') this.geh(a.x, a.z, dt); return; } if (Math.hypot(s.x - t.x, s.z - t.z) < 0.7) { this.wartet = 0; this.tu({ t: 'tuer' }); this.weg = null; } else this.geh(p.x, p.z, dt); return; }
    if (abstand(z, s, h.ziel) < 1.0) { this.log.push(`${z.t.toFixed(0)} ${h.text}`); this.tu({ t: 'tun', z: h.ziel, a: this.knopf(z, s, h) }); this.pause = h.a === 'loeschen' || h.a === 'kippen' ? 0.1 : 0.35; this.miniZeit = 0; } else this.geh(o.x, o.z, dt);
  }
  /** Ein Blick durchs Fenster der Schwingtür: Steht dort gerade ein Kollege, bekäme er sie ins Kreuz. Wer in der Küche steht, tritt zurück und lässt ihn herein. Die Schlampigen schauen nicht */
  dahinter(raum) { const t = vorTuer(raum, 0.35); return !this.schlampig && Object.values(this.k.z.sp).some((o) => o.da && o.id !== this.id && o.raum === raum && !(o.liegt > 0) && Math.hypot(o.x - t.x, o.z - t.z) < 0.75); }
  /** In der Lagerhalle: kaufen, aufladen, den nächsten Ort anzahlen (an der Tafel), einsteigen, wie es der goldene Pfeil sagt. Im Lieferwagen bleibt er stehen und wartet */
  halle(s, z, dt) {
    if ((this.pause -= dt) > 0 || s.liegt > 0 || s.traeger) return; const h = hinweis(z, s), o = h && ortVon(z, h.ziel); if (!h || eingestiegen(s)) { this.tu({ t: 'o', r: s.raum, x: s.x, z: s.z, w: s.w, g: 0 }); return; }
    if (h.ziel === 'rampe') this.geh(0, LADERAUM.tief + 0.8, dt); else if (abstand(z, s, h.ziel) < 1.0) { this.log.push(h.text); this.tu(h.ort ? { t: 'anzahlen', ort: h.ort } : { t: 'tun', z: h.ziel, a: h.a }); this.pause = 0.35; } else this.geh(o.x, o.z, dt);
  }
  geh(x, z, dt) {
    const s = this.s, pf = (s.hand?.art === 'mopp' ? [] : Object.values(this.k.z.pfuetzen).filter((p) => p.raum === s.raum)).concat(festMeiden(this.k.z, s)), sig = `${s.raum}${x.toFixed(1)}${z.toFixed(1)}${pf.length}`; if (sig !== this.sig || (this.wegUhr -= dt) < 0) { this.sig = sig; this.wegUhr = 1; this.pfad = weg(s.raum, s, { x, z }, pf) || []; }
    while (this.pfad.length && Math.hypot(this.pfad[0][0] - s.x, this.pfad[0][1] - s.z) < 0.13) this.pfad.shift(); const [tx, tz] = this.pfad[0] || [x, z], l = Math.hypot(tx - s.x, tz - s.z), v = Math.min(1, (this.tempo * (this.k.hat('espresso') ? 1.4 : 1) * dt) / (l || 1)), p = freihalten(s.raum, { x: s.x + (tx - s.x) * v, z: s.z + (tz - s.z) * v });
    this.tu({ t: 'o', r: s.raum, x: p.x, z: p.z, w: Math.atan2(x - s.x, z - s.z), g: 1 });
  }
  mini(s, z, dt) {
    this.miniZeit += dt; const id = s.mini, g = z.gef[id], art = STATIONEN[id].art, zu = (f) => { this.tu({ t: 'mini', an: false, fertig: f }); this.pause = 0.2; };
    if (art === 'caquelon') { if (this.miniZeit > 1.2) { this.tu({ t: 'acht' }); if (g.geschieden) this.miniZeit = 0.7; else zu(); } return; }      // Berghütte: eine Acht ins Fondue rühren (ist es geschieden: so viele, bis es wieder bindet)
    if (art === 'zapf') { if (this.miniZeit > 2.5) this.tu({ t: 'zapfen', voll: this.schlampig ? 0.5 : 0.76, schaum: this.schlampig ? 0.42 : 0.18, daneben: this.schlampig ? 0.4 : 0 }); return; }      // eine Stange: Die Küche macht das Minispiel danach selbst zu
    if (festMini(this, s, z, zu)) return;      // Hochzeit am See: Belegen, Torte bauen, Anschneiden (fest.mjs)
    if (fahrtMini(this, s, z, zu)) return;      // Speisewagen: Torte schneiden, Kaffee einschenken (fahrt.mjs)
    if (art === 'tisch') { if (this.miniZeit > 2.5) { this.tu({ t: 'schenken', voll: this.schlampig ? 0.45 : 0.7, daneben: this.schlampig ? 0.25 : 0 }); zu(); } return; }      // einschenken: ruhige Hand, ausser bei den Schlampigen
    if (art === 'brett') { if (this.miniZeit < 1) return; this.miniZeit = 0; const soll = Object.values(z.gaeste).filter((q) => q.zustand === 'wartet').flatMap((q) => rezept(q).teile).map((t) => vorstufe(t) || t).filter((t) => t.stuecke > 1), offen = soll.flatMap((t) => { const l = g.teile.filter((x) => x.z === t.z); return l.length && (l.length < t.stuecke || zuGross(l, t)) ? l : []; }), gross = offen.sort((a, b) => koerper(b).anteil - koerper(a).anteil), st = gross[0]; if (!st || g.teile.length >= MAX_TEILE) return zu(); const neu = [], hieb = (x) => { for (let i = 0; i < 6; i++) { const w = this.k.r() * 3.14, n = [Math.cos(w), 0, Math.sin(w)], m = koerper(x).mitte, t = zerteilen(x, n, n[0] * (x.p[0] + m[0]) + n[2] * (x.p[2] + m[2]) + (this.k.r() - 0.5) * 0.02); if (t) { t[1].i = nr++; neu.push({ x, t }); return; } } };      // Eine Klinge trifft, was darunter liegt: meistens zwei Stücke auf einmal
      for (const x of gross) { hieb(x); if (neu.length) break; } if (!neu.length) return zu();      // Kleiner geht es nicht mehr
      const zweites = gross.find((x) => x !== neu[0].x && x.z === st.z && koerper(x).anteil > 0.7 * koerper(st).anteil); if (zweites && g.teile.length < MAX_TEILE - 1) hieb(zweites);
      this.tu({ t: 'stand', z: id, schnitt: true, teile: [...g.teile.filter((x) => !neu.some((y) => y.x === x)).map((x) => [x, x.i]), ...neu.flatMap((y) => y.t.map((x) => [x, y.x.i]))].map(([x, von]) => ({ i: x.i, von, s: x.s, p: x.p, q: x.q })) }); return; }
    if (art === 'pfanne') {
      if (!g.teile.length) return zu(); if (this.druecken(g)) return; if (this.aufschlagen(g)) return; const r = g.teile.find((t) => t.z === 'roesti'), rest = g.teile.filter((t) => t !== r); let warten = false;
      if (r) { const [unten, oben] = seiten(r), dunkel = !this.schlampig && Object.values(z.gaeste).some((q) => q.zustand === 'wartet' && q.wunsch === 'dunkel'); if (unten >= (dunkel ? 1.12 : 0.72) && unten > oben + 0.15) this.tu({ t: 'stand', z: id, teile: [{ i: r.i, p: r.p, q: gewendet(r) }] }); warten = !(r.k > 0.72 && Math.min(unten, oben) >= 0.4) && Math.max(unten, oben) < 1.5; }      // die Rösti: jede Seite einmal, die erste so lange, wie der Gast sie will
      const max = Math.max(0, ...rest.map((t) => Math.max(...t.b))), blass = this.schlampig ? [] : rest.filter((t) => t.z !== 'spiegelei' && wendet(t)), gar = rest.every((t) => t.k > 0.72) && !warten && !blass.length, dran = this.schlampig ? rest : blass; if (gar || this.miniZeit > 60 || (!this.schlampig && !warten && !blass.length && this.miniZeit > 2.5)) return zu(); if (dran.length && this.miniZeit > (this.wende || 0) + (this.schlampig ? 14 : 0.6)) { this.wende = this.miniZeit; this.tu({ t: 'stand', z: id, teile: dran.filter((t) => t.z !== 'spiegelei').map((t) => ({ i: t.i, p: t.p, q: drehMal(drehungUm([this.k.r() - 0.5, 0, this.k.r() - 0.5], Math.PI * (ZUTATEN[t.z].fleisch ? 1 : 0.6)), t.q) })) }); if (max > 1.1) this.tu({ t: 'hitze', z: id, s: 1 }); } return; }
    this.wende = 0; if (art === 'topf') { if (g.teile.every((t) => t.k > 0.75)) { this.tu({ t: 'stand', z: id, teile: [], salz: 12, ruehrt: true }); return zu(); } if (this.miniZeit % 3 < dt) this.tu({ t: 'stand', z: id, teile: [], ruehrt: true }); return; }
    if (art === 'pass' && g.teller?.tablett) return this.schoepfen(z, g, zu);
    if (art === 'pass' && this.miniZeit >= 3) { const g0 = planen(z).teller.find((p) => p.wo === id)?.b?.g, w = g0?.wunsch && richteAn(g.teller, g0); if (w) { this.tu({ t: 'stand', z: id, salz: g.teller.salz, ...w }); this.tu({ t: 'mini', an: false, fertig: true, fuer: g0.id }); this.pause = 0.2; return; } }
    if (art === 'pass') { if (this.miniZeit < 3) return; const sauce = [], zwei = GERICHTE[planen(z).teller.find((p) => p.wo === id)?.b?.g.gericht]?.tunke === 2; const schlimm = g.teller.teile.filter((t) => Math.max(...t.b) > 1.5 || t.d > 0.1); for (const t of schlimm.length ? schlimm : g.teller.teile.slice(0, 1)) for (let i = 0; i < 12; i++) sauce.push([t.p[0] * 1000 + Math.cos(i * 2.4) * Math.sqrt(i) * 16, t.p[1] * 1000 + 26, t.p[2] * 1000 + Math.sin(i * 2.4) * Math.sqrt(i) * 16, 26, ...(zwei ? [1] : [])]); this.tu({ t: 'stand', z: id, teile: [], sauce, gruen: [[-110, 4, -70, 10]], salz: g.teller.salz }); return zu(true); }
    if (art === 'spuele') { if (this.miniZeit > 2.5) { this.miniZeit = 0; this.tu(g.teile.length ? { t: 'sauber', teile: true } : { t: 'sauber' }); if (g.teile.length || g.schmutzig < 1) zu(); } }
  }
  /** Berghütte: Liegt ein ganzes Ei in der Pfanne, wird es aufgeschlagen (die Schlampigen hauen manchmal zu fest zu). true: Das wurde eben getan */
  aufschlagen(g) { const ei = g.teile.find((t) => t.z === 'ei'); if (!ei) return false; this.tu({ t: 'ei', i: ei.i, kraft: this.schlampig && this.k.r() < 0.4 ? 0.95 : 0.55 }); return true; }
  /** Rösti: Liegt klein geschnittene Kartoffel in der Pfanne, wird sie zu einem Kuchen zusammengedrückt. true: Das wurde eben getan */
  druecken(g) { const A = ZUTATEN.roesti.aus, roh = g.teile.filter((t) => t.z === A.z); if (!regeln(this.k.z.ort).roesti || !roh.length || zuGross(roh, A) || roh.reduce((a, t) => a + koerper(t).anteil, 0) < A.menge) return false; this.tu({ t: 'roesti' }); return true; }
  /** Mensa: Kelle um Kelle ins richtige Fach (die Schlampigen treffen manchmal das falsche), bei Penne Sauce und Käse darüber, dann hinüberschieben */
  schoepfen(z, g, zu) {
    if (this.miniZeit < (this.schlampig ? 0.5 : 0.9)) return; this.miniZeit = 0; const gast = z.gaeste[g.gast], r = gast && rezept(gast), t = g.teller; if (!r) return zu(true);
    const quelle = (x) => PLAN.SCHALEN.find((id) => z.gef[id].schale?.zutat === x && z.gef[id].schale.n >= 0.6), offen = r.teile.find((x) => t.teile.filter((y) => y.z === x.z).length < x.stuecke && quelle(x.z));
    if (offen) { const n = ZUTATEN[offen.z].kelle, fach = this.schlampig && this.k.r() < 0.3 ? Math.floor(this.k.r() * 3) : { stock: 0, penne: 0, erbse: 1, hackball: 2 }[offen.z], [fx, fz] = fachMitte(fach), schon = t.teile.filter((y) => y.z === offen.z).length; this.tu({ t: 'schoepfen', z: quelle(offen.z), teile: Array.from({ length: n }, (_, i) => ({ i: nr++, v: i % 2, p: [fx + Math.cos((i + schon) * 2.4) * 0.07 * Math.sqrt((i + schon) / (n + schon)), 0.03, fz + Math.sin((i + schon) * 2.4) * 0.06 * Math.sqrt((i + schon) / (n + schon))], q: [0, 0, 0, 1] })) }); return; }
    if (r.sauce && !t.sauce.length && t.teile.length) { const [fx, fz] = fachMitte(0); this.tu({ t: 'stand', z: this.s.mini, teile: [], sauce: Array.from({ length: 10 }, (_, i) => [Math.round((fx + Math.cos(i * 2.4) * 0.05) * 1000), 40, Math.round((fz + Math.sin(i * 2.4) * 0.05) * 1000), 24]), gruen: gast.wunsch === 'ohnekaese' ? [] : Array.from({ length: r.kaese || 0 }, (_, i) => [Math.round((fx + i * 0.03 - 0.03) * 1000), 50, Math.round(fz * 1000), i * 100]), salz: 0 }); return; }
    zu(true);
  }
}

/** Die Rösti: wie braun sie unten und oben ist, und wie sie liegt, wenn man sie als Ganzes wendet */
const seiten = (r) => [braunVon(r.b, dreheZurueck(r.q, [0, -1, 0])), braunVon(r.b, dreheZurueck(r.q, [0, 1, 0]))], gewendet = (r) => drehMal(drehungUm([1, 0, 0], Math.PI), r.q);
/** Erfüllt einen Sonderwunsch so, wie es ein geschickter Mensch mit Physik auch könnte: neue Lage der Stücke, Sauce und Petersilie */
export function richteAn(teller, g) { const e = richte(teller, g), zwei = GERICHTE[g.gericht].tunke === 2; if (g.wunsch === 'beides') e.sauce = e.sauce.map((k, i) => (i % 2 ? [...k, 1] : k)); else if (zwei) e.sauce = e.sauce.map((k) => [...k, 1]); return e; }      // Chilbi: aus der richtigen Flasche, bei «beides» abwechselnd
function richte(teller, g) {
  const teile = teller.teile, rund = (n, r, h) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4) * Math.sqrt((i + 0.5) / n) * r, h, Math.sin(i * 2.4) * Math.sqrt((i + 0.5) / n) * r].map(Math.round)), gleich = teile.map((t) => ({ i: t.i, p: t.p, q: t.q })), normal = rund(12, 70, 40).map((p) => [...p, 24]), v = vorlage(g.wunsch, g.zeichen);
  if (v) return { teile: gleich, sauce: v.map(([x, z]) => [Math.round(x * 1000), 30, Math.round(z * 1000), 18]), gruen: [] };
  if (g.wunsch === 'hell' || g.wunsch === 'dunkel') { const r = teile.find((t) => t.z === 'roesti'), [a, e] = WUNSCH[g.wunsch], passt = (b) => b >= a && b <= e, [, oben] = r ? seiten(r) : [0, 0], um = r && !passt(oben) && passt(seiten(r)[0]); return { teile: teile.map((t) => ({ i: t.i, p: t.p, q: t === r && um ? gewendet(r) : t.q })), sauce: rund(8, 60, 40).map((p) => [p[0] + 150, p[1], p[2], 22]), gruen: [] }; }      // Ochsen: die Seite nach oben, die er will; die Sauce daneben
  if (g.wunsch === 'drauf' || g.wunsch === 'daneben') return { teile: teile.map((t) => (t.z !== 'apfelmus' ? { i: t.i, p: t.p, q: t.q } : { i: t.i, p: g.wunsch === 'drauf' ? [0, 0.06, 0] : [0.19, tiefe({ ...t, q: [0, 0, 0, 1] }) + 0.001, 0], q: [0, 0, 0, 1] })), sauce: [], gruen: [] };
  if (g.wunsch === 'gruen') return { teile: gleich, sauce: normal, gruen: rund(11, 150, 40).map((p) => [...p, 10]) };
  if (g.wunsch === 'see') return { teile: gleich, sauce: rund(85, 235, 45).map((p) => [...p, 36]), gruen: [] };
  if (g.wunsch === 'turm') { let y = 0; return { teile: teile.slice().sort((a, b) => koerper(b).volumen - koerper(a).volumen).map((t) => { const k = koerper(t), p = [-k.mitte[0], y - k.min[1], -k.mitte[2]]; y += k.max[1] - k.min[1]; return { i: t.i, p, q: [0, 0, 0, 1] }; }), sauce: normal, gruen: [] }; }
  if (g.wunsch === 'abstand') return { teile: teile.map((t, i) => { const m = koerper(t).mitte, w = (i / Math.max(1, teile.length - 1)) * 6.283, r = t.z === 'steak' || !i ? 0 : 0.21; return { i: t.i, p: [Math.cos(w) * r - m[0], 0.04, Math.sin(w) * r - m[2]], q: [0, 0, 0, 1] }; }), sauce: normal, gruen: [] };
  return { teile: gleich, sauce: g.wunsch === 'ohnesauce' ? [] : normal, gruen: [] };
}

/**
 * Jemand am ersten Abend: geht langsamer, braucht nach jedem Handgriff einen Moment, wendet ein Stück nach dem andern, sobald es golden
 * leuchtet, und richtet lange an. stur: kümmert sich um ein Gericht nach dem andern und geht erst zu neuen Gästen, wenn die Warnung kommt.
 */
export class Anfaenger extends Roboter {
  constructor(kueche, id, o = {}) { super(kueche, id, { tempo: 2.5, lang: o.stur ? 1.7 : 1, ...o }); }
  frage() { this.antwort = { zeit: 4.5, i: Math.floor(this.k.r() * 3) }; }
  schritt(dt) {
    const n = this.log.length, gaeste = Object.values(this.k.z.gaeste), weg = []; if (!this.s?.mini) this.drin = this.naechste = 0;
    if (this.stur && gaeste.some((g) => g.zustand === 'wartet')) for (const g of gaeste) if (g.zustand === 'bestellen' && g.geduld > g.geduldMax * ABEND.ungeduldig) { g.zustand = 'übersehen'; weg.push(g); }
    super.schritt(dt); for (const g of weg) g.zustand = 'bestellen'; if (this.log.length > n) this.pause = this.log.at(-1).includes('Löschen') ? 0.1 : 1.3 * this.lang;
  }
  mini(s, z, dt) {
    const id = s.mini, g = z.gef[id], art = STATIONEN[id].art; this.drin += dt;
    if (art === 'brett') { if (this.drin > 3 * this.lang) super.mini(s, z, (dt * 0.4) / this.lang); return; } if (art === 'spuele') { super.mini(s, z, dt * 0.5); return; }
    if (art === 'pass') { if (this.drin > (z.gaeste && Object.values(z.gaeste).some((x) => x.wunsch) ? 20 : 13) * this.lang) super.mini(s, z, 3); return; } if (art !== 'pfanne') { super.mini(s, z, dt); return; }
    if (this.drin < 2) return; if (this.druecken(g)) return; if (this.aufschlagen(g)) return; if (!g.teile.length || allesGar(g.teile, 'gebraten')) { this.tu({ t: 'mini', an: false, fertig: true, raus: g.teile.length ? 'nehmen' : null }); this.pause = 1; return; }
    const t = g.teile.find((x) => bratStand(x) === 'eilt') || g.teile.find((x) => bratStand(x) === 'wenden'); if (!t || this.drin < this.naechste) return; this.naechste = this.drin + 1;
    this.tu({ t: 'stand', z: id, teile: [{ i: t.i, p: t.p, q: t.z === 'roesti' ? gewendet(t) : drehMal(drehungUm([this.k.r() - 0.5, 0, this.k.r() - 0.5], Math.PI * (ZUTATEN[t.z].fleisch ? 1 : 0.6)), t.q) }] });
  }
}
