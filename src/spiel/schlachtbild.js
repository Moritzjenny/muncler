// Essensschlacht im Bild (Regeln: src/gemeinsam/schlacht.js). Der Witz ist die Pause: Es klebt ihm im Gesicht, die Wurst quer unter der Nase wie ein Schnauz, die Karotte mitten darauf, und er rührt sich nicht.
// Dann wandern zuerst die Augen, dann der Kopf. Dann nimmt er es ab, holt aus, und wer das Ziel ist, sieht einen Ring, der immer enger wird: Ist er golden, heisst es fangen.
// Wer ihn gerade nicht sieht, sieht ihn im kleinen Bild (eckbild.js). In der Schlacht hüpft und wirft der ganze Saal, überall sind Flecken, und mit dem letzten Wurf ist alles wieder, als wäre nie etwas gewesen.
// Die Bühne (welt.js) ruft haltung und nach für jeden Gast, koch für jeden Koch, steht (ist er wie eingefroren?), haelt (hat er dieses Geworfene bei sich?), schritt in jedem Bild, ereignis und leeren. Was man fangen kann, fragt haupt.js mit faengt.
import { Box3, Group, Matrix4, Quaternion, Vector3 } from 'three';
import { PLAN, vorTuer } from '../gemeinsam/grundriss.js';
import { datenVon } from '../gemeinsam/orte/index.js';
import { stoff } from '../gemeinsam/bau.js';
import { kaempft } from '../gemeinsam/schlacht.js';
import { stueckNetz } from './essen.js';
import { bauen } from './stoffe.js';
import { Hummer } from './figuren.js';
import { armLang } from './feilbild.js';
import { greife, scheitel, stapel, weg, weich } from './grussbild.js';
import { gefaerbt, kopfZ } from './muehlenbild.js';
import { dingBild } from './welt.js';
import { FARBE } from './teilchen.js';

const A = new Vector3(), B = new Vector3(), H = new Vector3(), KISTE = new Box3(), klemme = (x, a, b) => Math.max(a, Math.min(b, x)), dreh = (w) => Math.atan2(Math.sin(w), Math.cos(w)), Z = (a, b) => a + Math.random() * (b - a);
// Was wo im Gesicht sitzt: die Wurst als Schnauz, die Karotte als Nase, das Schnitzel über alles, die Zwiebel im Auge, das Bürli im Mund
const WIE = { wurst: 'schnauz', gurke: 'schnauz', karotte: 'nase', schnitzel: 'flach', steak: 'flach', brot: 'flach', roesti: 'flach', kaese: 'flach', spiegelei: 'auge', zitrone: 'auge', zwiebel: 'auge', buerli: 'mund', broetli: 'mund' };
const ORT = { schnauz: [0, 0.122], nase: [0, 0.19], flach: [0, 0.2], auge: [0.094, 0.25], mund: [0, 0.092], mitte: [0, 0.18] }, TIEF = { mund: 0.4, flach: 0.25, mitte: 0.1, auge: 0.15, schnauz: 0.12, nase: 0.02 }, STREU = [[0.02, 0.27], [-0.13, 0.15], [0.14, 0.2], [0.03, 0.08], [-0.08, 0.35]];
const NASS = ['tomate', 'stock', 'kartoffelsalat', 'apfelmus', 'ei', 'spiegelei'], X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), VOR = new Vector3(0, 0, -1);
/** Dreht das Stück so, dass seine Achse l nach il zeigt und seine Achse m nach im */
function lage(l, m, il, im) { const a = []; a[l] = il; a[m] = im; a[3 - l - m] = new Vector3().crossVectors(il, im).multiplyScalar((m - l + 3) % 3 === 1 ? 1 : -1); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(...a)); }
/** Ein Stück an seinem Platz im Gesicht. ort: anderswo (bei mehreren) */
function klebt(st, ort) {
  const m = stueckNetz(st, true), h = new Group(), wie = ort ? 'mitte' : WIE[st.z] || 'mitte', [x, y] = ort || ORT[wie]; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, g = b.getSize(new Vector3()).toArray(), mitte = b.getCenter(new Vector3()), [l, q, k] = [0, 1, 2].sort((i, j) => g[j] - g[i]);
  const r = wie === 'nase' ? lage(l, q, VOR, X) : lage(l, q, X, Y); m.quaternion.copy(r); m.position.copy(mitte.applyQuaternion(r).negate()); h.add(m); const tief = wie === 'nase' ? g[l] : g[k]; h.position.set(x, y, kopfZ(x, y) + tief * (0.5 - (TIEF[wie] ?? 0.1))); if (ort) { h.rotation.set(-(y - 0.16) * 1.6, x * 2.6, Z(-1, 1)); h.position.z += 0.004; } return h;
}
/** Was er im Gesicht oder (kopf) auf dem Kopf hat, in den Massen seines Kopfs. rest: wo es ruht */
function amGast(ding, f, kopf) {
  const g = new Group(), t = ding.teile, gross = f.d?.gross ?? 1; let auf = kopf;
  if (ding.art === 'stuecke' && !kopf) t.slice(0, 5).forEach((st, i) => g.add(klebt(st, t.length > 1 ? STREU[i] : null)));
  else if (ding.art === 'stuecke') { const s = stapel(t.slice(0, 3), 1); g.add(s); } else if (ding.art === 'teller' && !kopf) { const s = dingBild(ding), h = new Group(); h.add(s); h.rotation.x = -Math.PI / 2; h.position.set(0, 0.19, kopfZ(0, 0.19) + 0.05); g.add(h); }      // der Teller, mit dem Gesicht voran
  else if (ding.art === 'hummer') { g.add(new Hummer()); auf = true; } else { const s = dingBild(ding); g.add(s); if (ding.art === 'wein') { s.rotation.z = 1.45; s.position.set(0.12, 0.05, 0); } auf = true; }
  g.scale.setScalar(1 / gross); if (auf) g.position.set(0, scheitel(f) - 0.015, 0); return { g, rest: g.position.clone(), auf };
}
const PUTZ = 1.05;      // So lange nach dem letzten Wurf stehen alle da, bis auch das Letzte gelandet ist. Dann wischen sie sich ab
const farbeVon = (z, zutat, wein) => (wein ? 0x8a1a34 : zutat === 'wurst' ? 0xe0a92c : datenVon(z.ort).ZUTATEN[zutat]?.schnitt ?? 0xfff3cf);      // eine Wurst fliegt mit Senf
let SERVIETTE = null; const serviette = () => (SERVIETTE ||= bauen((b) => { b.mit(stoff(0xfdfaf2)); b.kasten(-0.16, 0.16, -0.004, 0.16, 0.4, 0.004, 0.003); b.mit(stoff(0xb98a52)).zylinder(0.01, 0.01, 0.41, 6); }, true, false)).clone();
const E = (art, id, klasse = '', text = '') => { const e = document.createElement(art); if (id) e.id = id; e.className = klasse; e.textContent = text; return e; };

export class Schlachtbild {
  constructor(welt) { this.welt = welt; this.l = new Map(); this.dinge = new Map(); this.sanft = new Map(); this.kleckse = []; this.leer(); }
  leer() { const T = this.draht?.ton; if (T) { T.galopp(false); T.tubaZu = false; if (T.stumm) { T.schweigt(false); T.setze(); } } this.tuba = null; for (const e of this.l.values()) this.ab(e); this.l.clear(); this.dinge.clear(); this.sanft.clear(); for (const k of this.kleckse) k.g.removeFromParent(); this.kleckse.length = 0; this.fang = null; this.still = this.los = this.aus = null; this.naechstes = 0; if (this.ring) this.ring.hidden = true; globalThis.document?.body?.classList.remove('sl-still'); }
  leeren() { this.leer(); }
  get draht() { return this.welt.draht; }
  /** Was sonst noch zu einem Gast gehört: wann er sich geduckt hat (duckt), wann es ihn traf (traf), bis wann er sich ergibt (weiss), wohin er wirft (hin) */
  gast(id) { let s = this.sanft.get(id); if (!s) this.sanft.set(id, (s = { duckt: -9, traf: -9, weiss: 0, hin: null, takt: 0 })); return s; }
  ab(e) { if (e.o) { weg(e.o.g); e.o = null; } if (e.fig) e.fig.arme[1].scale.y = 1; }
  weg(id) { const e = this.l.get(id); if (e) { this.ab(e); this.l.delete(id); } }

  // ---------- Was geschieht ----------
  ereignis(m, stand) {
    const w = this.welt, D = this.draht, z = stand.z, ich = D?.ich; if (!ich || w.titel || !z) return; const t = w.zeit, g = z.gaeste[m.g], f = w.gaeste.get(m.g);
    if (m.e === 'wurf' || m.e === 'schlachtDuckt') {
      if (!['koch', 'gast'].includes(m.f.ding.art)) this.dinge.set(m.f.id, m.f.ding); if (m.e === 'schlachtDuckt') { this.gast(m.g).duckt = t; D.ton.klang('hui', 0.8); } if (m.f.bahn && m.f.bock === ich.id) this.kommt({ fliegt: true, f: m.f.id, g: m.gast, ab: t, dauer: m.f.dauer });
      if (m.gast && m.f.schlacht && m.e === 'wurf') { const e = this.l.get(m.gast); if (e) this.ab(e); this.l.set(m.gast, { f: null, ab: t, dauer: 0.5, tut: 'wirft', wem: m.f.opfer || m.f.bock || e?.wem, art: m.f.opfer ? 'g' : 'k', fig: w.gaeste.get(m.gast), froh: e?.froh }); this.gast(m.gast).hin = m.f.opfer ? 'g:' + m.f.opfer : m.f.bock ? 'k:' + m.f.bock : null; if (m.f.kampf && m.f.raum === w.raum) D.ton.klang('wusch', 0.35); }
      if (m.tuba) { this.tuba = null; D.ton.tubaZu = false; D.ton.klang('speit', w.raum === 's' ? 1 : 0.7); D.ton.klang('hupe', 0.25); w.wackel = Math.max(w.wackel, 0.4); if (w.chilbi) w.chilbi.puff = 1; const T = PLAN.TUBA, q = w.raum === 'k' ? PLAN.SCHIENE.durch.dz : 0; w.teilchen.puff(T.x, T.y + 0.1, T.z + q, 16, FARBE.HELL, 1.3); }
    } else if (m.e === 'gasttreffer') { this.gast(m.g).traf = t; if (z.schlacht?.an && f && (f.visible || f.imEck)) { const c = farbeVon(z, m.zutat, m.wein); if (t > (f.slBrei || 0)) { f.slBrei = t + 1.6; w.muehle.breiAuf(f, [c, c, c]); } if (w.raum === 's') this.klecks(m.x, m.z, c); } }
    else if (m.e === 'schlachtKlebt') {
      const alt = this.l.get(m.g), ding = this.dinge.get(m.f); if (m.nachher && alt) { Object.assign(alt, { tut: 'starrt', ab: t, dauer: m.dauer, nachher: true }); this.klein(stand, g, 'hat da noch etwas', m.dauer + 1.6); return; }
      this.weg(m.g); if (!ding) return; this.l.set(m.g, { f: m.f, ding, ab: t, dauer: m.dauer, tut: m.spaeter ? 'spaeter' : 'starrt', wem: m.wem?.slice(2), art: m.wem?.[0], n: m.n, seit: t }); if (!m.spaeter) this.klein(stand, g, m.n > 1 ? 'schon wieder' : 'hat etwas im Gesicht', m.dauer + 1.7);
    } else if (m.e === 'schlachtHolt') {
      let e = this.l.get(m.g); if (!e || m.hunger) { this.weg(m.g); this.l.set(m.g, (e = { f: m.f, ding: this.dinge.get(m.f), n: 1, seit: t, unten: true })); } Object.assign(e, { tut: 'holt', ab: t, dauer: m.dauer, wem: m.wem, art: z.gaeste[m.wem] ? 'g' : 'k', froh: m.froh }); if (m.hunger) this.klein(stand, g, 'hat Hunger', m.dauer + 1); if (m.dauer > 0.4) D.ton.klang('knarr', 0.4);
      if (m.wem === ich.id) this.kommt({ holt: true, g: m.g, ab: t, dauer: m.dauer });
    } else if (m.e === 'schuld' && m.wen === ich.id) this.kommt({ holt: true, g: m.g, ab: t, dauer: m.dauer });
    else if (m.e === 'gefangen' || m.e === 'schlachtSitzt' || m.e === 'schuldtreffer') { if (this.fang && (m.f === this.fang.f || (!m.f && (m.wen === ich.id || m.bock === ich.id)))) this.fang = null; if (m.e === 'gefangen' && m.wer !== ich.id && m.von === 'gast') { const o = w.figuren.get(m.wer); if (o) o.freutBis = t + 1; } }
    else if (m.e === 'streich' && m.art === 'klatsch' && !m.wer && m.zutat) { const c = farbeVon(z, m.zutat), o = w.figuren.get(m.wen); if (m.wen === ich.id && w.ichSicht && !w.mini) w.muehle.scheibe([c], m.kampf ? 2 : 5, m.kampf ? 0.62 : 0.85); else if (o?.visible) w.muehle.breiAuf(o, [c, c, c]); }
    else if (m.e === 'schlachtStille') this.stille(m, stand); else if (m.e === 'schlachtLos') this.beginnt(m, stand); else if (m.e === 'schlachtErgibt') this.gast(m.g).weiss = t + m.dauer;
    else if (m.e === 'schlachtPlatzt') { const b = w.flugbilder.get(m.f), c = farbeVon(z, m.zutat); if (b) b.seit = -9; if (m.raum === w.raum) { w.teilchen.spritzer(m.x, Math.max(0.1, m.y), m.z, c, 16, 1.1); this.klecks(m.x, m.z, c); } D.ton.klang('klatsch', m.raum === ich.raum ? 0.45 : 0.15); }
    else if (m.e === 'schlachtTuba') { this.tuba = { f: m.f, von: m.von, ab: t, dauer: m.dauer, bis: m.bis }; setTimeout(() => { D.ton.tubaZu = true; D.ton.klang('schluckt', w.raum === 's' ? 0.9 : 0.6); }, m.dauer * 1000); }
    else if (m.e === 'schlachtAus') this.schluss(m); else if (m.e === 'schlachtVorbei') { this.aus = null; document.body.classList.remove('sl-still'); D.ton.galopp(false); D.ton.schweigt(false); w.feil.musikIn(500); }
    else if (m.e === 'ende' || m.e === 'start') this.leer();
  }
  /** Ein Fleck am Boden. Es werden nie mehr als eine Handvoll: Der älteste macht Platz */
  klecks(x, z, farbe) { const w = this.welt, k = this.kleckse.length >= 18 ? this.kleckse.shift() : null; if (k) k.g.removeFromParent(); const g = gefaerbt('klecks' + (this.kleckse.length % 3), [farbe]); g.position.set(x + Z(-0.3, 0.3), 0.012, z + Z(-0.3, 0.3)); g.rotation.set(-Math.PI / 2, 0, Z(0, 6)); g.castShadow = false; w.raeume.s.add(g); this.kleckse.push({ g, gross: Z(1.6, 3), t: 0 }); }
  /** Das kleine Bild für alle, die ihn gerade nicht sehen */
  klein(stand, g, text, dauer) { const z = stand.z; if (!g || z.schlacht?.an) return; this.welt.eckbild.zeigen(g.id, stand, `${g.name} ${text}`, dauer, 16); }

  // ---------- Fangen ----------
  /** Etwas kommt auf einen zu: zuerst holt jemand aus, dann fliegt es */
  kommt(e) { const a = this.fang; if (a?.fliegt && !a.getan && e.holt) return; this.fang = { ...e, getan: false }; }
  /** Könnte man gerade fangen? Dann gehören E, die linke Maustaste und der grosse Knopf dem Fangen (haupt.js) */
  get faengt() { const e = this.fang; return e?.frei && !e.getan ? e : null; }
  greif() { const e = this.fang; if (!e?.fliegt || e.getan) return; e.getan = true; e.zeigt = this.welt.zeit + 0.3; this.welt.haende?.greifen('beide'); this.draht.sende({ t: 'fangen' }); }
  sieht(id) { const w = this.welt, f = w.gaeste.get(id); if (!f?.visible) return false; f.kopf.getWorldPosition(H); const p = w.schirm(H.x, H.y, H.z); return !!p && p.x > 40 && p.x < w.b - 40 && p.y > 0 && p.y < w.h - 20; }
  /** Der Ring um das, was da kommt. Er wird enger, und ist er golden, ist es Zeit */
  ringt(z, ich) {
    const w = this.welt, e = this.fang, s = z?.sp[ich?.id]; let R = this.ring; if (e && (w.zeit > e.ab + e.dauer + (e.holt ? 0.4 : 0.3) || z.phase !== 'abend')) this.fang = null; if (e) e.frei = !!s && !s.hand && !s.mini && !(s.liegt > 0) && !s.traeger && !s.fliegt && !(s.brennt > z.t);
    if (!this.fang || !e.frei || (e.getan && w.zeit > e.zeigt) || (e.holt && this.sieht(e.g))) { if (R && !R.hidden) { R.hidden = true; this.amRand = false; document.body.classList.remove('sl-ring'); } return; }      // Sieht man ihn ausholen, braucht es kein Wort dazu
    if (!R) { R = this.ring = E('div', 'sl-fang'); R.append(E('i'), (this.wort = E('b'))); document.getElementById('schirm').append(R); }
    const rest = e.dauer - (w.zeit - e.ab), jetzt = e.fliegt && rest <= datenVon(z.ort).SCHLACHT.fang, b = e.fliegt && w.flugbilder.get(e.f), f = w.gaeste.get(e.g); if (b?.g.visible) H.copy(b.g.position); else if (f?.visible) { f.kopf.getWorldPosition(H); H.y += 0.86 * (f.d?.gross ?? 1); } else { const t = vorTuer(ich.raum); H.set(t.x, 1.4, t.z); }
    let p = w.schirm(H.x, H.y, H.z), rand = 0; if (!p || p.x < 70 || p.x > w.b - 70) { let d = dreh(Math.atan2(H.x - ich.x, H.z - ich.z) - ich.blick); rand = w.ichSicht ? (d > 0 ? -1 : 1) : p && p.x > w.b / 2 ? 1 : -1; p = { x: rand < 0 ? 84 : w.b - 84, y: w.h * 0.42 }; } p.y = klemme(p.y, 90, w.h - 150);
    const gross = e.holt ? 1 : klemme(0.26 + 0.74 * (rest / e.dauer), 0.26, 1); R.hidden = false; if (this.amRand !== !!rand) document.body.classList.toggle('sl-ring', (this.amRand = !!rand)); R.className = e.getan ? 'getan' : jetzt ? 'jetzt' : e.holt ? 'gleich' : ''; R.dataset.rand = rand; R.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; R.firstChild.style.transform = `scale(${gross.toFixed(3)})`; const text = e.getan ? '' : jetzt ? (D_touch(this) ? 'Fangen!' : 'E Fangen!') : e.holt ? 'Gleich …' : ''; if (this.wort.textContent !== text) this.wort.textContent = text;
  }

  // ---------- Die Schlacht ----------
  stille(m, stand) {
    const w = this.welt, { ton, ui } = this.draht; this.still = { ab: w.zeit, dauer: m.dauer, g: m.g }; this.los = this.aus = null; ui.erklaert(); ton.schweigt(true); ton.klang('huch', 0.35); if (!this.balken) { this.balken = E('div', 'sl-balken'); document.getElementById('schirm').prepend(this.balken); void this.balken.offsetWidth; } document.body.classList.add('sl-still');
    const g = stand.z.gaeste[m.g]; if (g) w.eckbild.zeigen(m.g, stand, `${g.name} steht auf`, m.dauer + 2.2, 16);
  }
  beginnt(m, stand) {
    const w = this.welt, D = this.draht; this.still = null; this.los = { ab: w.zeit, dauer: m.dauer, g: m.g }; document.body.classList.remove('sl-still'); D.ton.galopp(true); D.ton.klang('gong', 0.5); D.ton.klang('tusch', 0.7); w.wackel = Math.max(w.wackel, 0.8); this.titel(datenVon(stand.z.ort).SCHLACHT.ruft); this.naechstes = w.zeit + 2.4;
  }
  /** Das Wort, Buchstabe um Buchstabe an die Scheibe geworfen */
  titel(text) { const e = E('div', 'sl-titel'); [...text].forEach((b, i) => { const s = E('span', '', '', b); s.style.setProperty('--n', i); s.style.setProperty('--d', `${(((i * 37) % 23) - 11).toFixed(0)}deg`); s.style.setProperty('--h', `${((i * 53) % 17) - 8}px`); e.append(s); }); document.getElementById('sl-titel')?.remove(); document.getElementById('rufe').append(e); setTimeout(() => e.remove(), 2300); }
  schluss(m) {
    const w = this.welt, { ton } = this.draht; this.los = this.still = null; this.aus = { ab: w.zeit, dauer: m.dauer, geputzt: false }; ton.galopp(false); ton.schweigt(true); for (const s of this.sanft.values()) { s.weiss = 0; s.hin = null; }
  }
  /** Wer nicht im Saal steht, sieht die Schlacht im kleinen Bild, von weit genug weg, dass man mehr als einen sieht */
  vonFern(stand) {
    const w = this.welt, z = stand.z, e = w.eckbild.an; if (w.zeit < this.naechstes) return; this.naechstes = w.zeit + 0.5; if (!this.los || w.raum === 's' || (e && !e.schlacht)) return; const da = Object.values(z.gaeste).filter((g) => kaempft(z, g)); if (!da.length || da.some((g) => w.eckbild.gesehen(g.id))) { if (e?.schlacht) w.eckbild.weg(); return; }
    if (e?.schlacht) { e.bis = w.zeit + 2.2; return; } const mitte = da.map((g) => [g, da.reduce((s, o) => s + Math.hypot(o.x - g.x, o.z - g.z), 0)]).sort((a, b) => a[1] - b[1])[0][0]; w.eckbild.zeigen(mitte.id, stand, 'Essensschlacht!', 2.2, 26, false, { vor: 2.1, quer: 0.8, hoch: 1.9, mitte: 1, platz: 0 }); if (w.eckbild.an?.g === mitte.id) w.eckbild.an.schlacht = true;
  }

  schritt(dt, stand, ich) {
    const w = this.welt, z = stand.z, t = w.zeit; this.ringt(z, ich); if (!z) return; const an = z.schlacht?.an, L = this.still || this.los || this.aus; if (L && !an && t > L.ab + 0.8 && !(this.aus && t < L.ab + L.dauer + 0.8)) this.leer(); this.vonFern(stand); if (this.dinge.size > 40) for (const id of this.dinge.keys()) if (!w.flugbilder.has(id)) this.dinge.delete(id);      // Man ist gegangen, oder die Küche ist umgezogen: Dann kam das letzte Ereignis nie an
    for (const [id, e] of this.l) if (!z.gaeste[id] || (e.tut === 'wirft' && t > e.ab + e.dauer) || (e.tut !== 'wirft' && !z.gaeste[id].rache && t > e.seit + 0.6)) this.weg(id);
    const putz = this.aus && t > this.aus.ab + PUTZ; for (const k of this.kleckse) { k.t += dt; const u = putz || (!this.los && !this.aus && !this.still) ? (k.w = Math.max(0, (k.w ?? 1) - dt * 3)) : 1; k.g.scale.setScalar(Math.max(0.001, k.gross * Math.min(1, k.t * 9) * u)); } if (this.kleckse[0]?.w === 0) { for (const k of this.kleckse) if (k.w === 0) k.g.removeFromParent(); this.kleckse = this.kleckse.filter((k) => k.w !== 0); }
    if (putz && !this.aus.geputzt) { this.aus.geputzt = true; for (const f of w.gaeste.values()) { f.pfBrei?.removeFromParent(); f.pfBrei = null; } this.draht.ton.klang('hust', 0.6); }
    const T = this.draht?.ton; if (T) { T.eile(this.los ? 1 + 0.3 * klemme((t - this.los.ab) / this.los.dauer, 0, 1) : z.phase === 'abend' ? 1 + 0.13 * Math.min(3, z.schlacht?.stufe || 0) : 1); }
  }
  /** Geworfenes, das gerade jemand im Gesicht oder in der Hand hat, zeigt diese Datei selbst */
  haelt(id, b, ort) {
    const w = this.welt, V = this.tuba; if (V?.f === id) { const u = (w.zeit - V.ab) / V.dauer; b.seit = w.zeit; if (u >= 1) { b.g.visible = false; return true; } const p = { x: V.von[0] + (ort.x - V.von[0]) * u, y: V.von[1] + (ort.y + 0.02 - V.von[1]) * u + Math.sin(u * Math.PI) * 0.4, z: V.von[2] + (ort.z - V.von[2]) * u }, dx = w.durchFlug('s', p); b.g.visible = dx !== null; const q = w.versetzt(p, dx || null); b.g.position.set(q.x, q.y, q.z); b.g.rotation.x += 0.2; b.g.scale.setScalar(1 - 0.5 * weich(0.7, 1, u)); return true; }      // hinein in die Tuba
    if (b.g.scale.x < 1) b.g.scale.setScalar(1); for (const e of this.l.values()) if (e.f === id && e.tut !== 'wirft') { b.g.visible = false; b.seit = w.zeit; return true; } return false;
  }

  // ---------- Die Gäste ----------
  /** Wohin er schaut: der Ort dessen, dem es gilt, so wie man ihn von hier aus sieht */
  hin(wem, art) { const w = this.welt, f = art === 'g' ? w.gaeste.get(wem) : w.figuren.get(wem); return f && (f.visible || f.imRaum) ? f.position : vorTuer('s'); }
  /** Er steht da wie auf einem Foto: in der Stille vor dem Sturm (ausser dem, der gleich ruft) und im Augenblick danach */
  steht(g, z) { const a = z.schlacht?.an; if (!a || !kaempft(z, g)) return false; return a === 'still' ? g.id !== z.schlacht.ruft : a === 'aus' && !!this.aus && this.welt.zeit < this.aus.ab + PUTZ - 0.1; }
  haltung(g, p, sitzt, z) {
    const w = this.welt, t = w.zeit, e = this.l.get(g.id), ruht = { ziel: null, kopfMit: false, schaut: false, freut: false, isst: false, panik: false, staunt: false, sauer: false }, S = this.sanft.get(g.id), dreht = (hin, da) => { const wy = dreh(Math.atan2(hin.x - p.x, hin.z - p.z) - p.w); return sitzt ? { blick: klemme(wy, -1.1, 1.1) * da || 0.001 } : { w: p.w + klemme(wy, -1.9, 1.9) * da, blick: 0.001 }; };
    const an = z.schlacht?.an, duckt = S && t < S.duckt + 0.62; if (duckt) return { ...ruht, nick: 0.35, blick: 0.001 };
    if (e && e.tut !== 'spaeter' && !(an && e.tut !== 'wirft')) { const u = (t - e.ab) / e.dauer, hin = this.hin(e.wem, e.art); if (e.tut === 'starrt') return { ...ruht, staunt: t < e.ab + 0.16 && !e.nachher, ...dreht(hin, weich(0.58, 0.86, u)) }; return { ...ruht, sauer: !e.froh && !an, freut: false, ...dreht(hin, 1) }; }
    if (!an || !kaempft(z, g)) return null; const u = this.still ? (t - this.still.ab) / this.still.dauer : 0; if (an === 'still') return { ...ruht, blick: u < 0.7 ? Math.sin(u * 8.5) * 0.85 || 0.001 : 0.001, y: 0 }; if (an === 'aus') return { ...ruht, blick: 0.001 };
    const wut = +g.id % 3 === 0, takt = Math.floor(t * 1.9 + +g.id * 0.37), huepf = S && S.takt !== takt; if (S) S.takt = takt; const hin = S?.hin ? this.hin(S.hin.slice(2), S.hin[0]) : null; if (S?.weiss > t) return { ...ruht, staunt: true, blick: 0.001 }; return { ...ruht, staunt: !!S && t < S.traf + 0.3, freut: !wut && !(S && t < S.traf + 0.3), sauer: wut, redet: wut, huepf, ...(hin && dreht(hin, 1)) };
  }
  /** Nach dem Bild der Figur: was im Gesicht klebt, der Arm, das Ducken, die Serviette. dt 0: Alle stehen da wie auf einem Foto. Nur die Augen wandern */
  nach(g, f, dt, z) {
    const w = this.welt, t = w.zeit, e = this.l.get(g.id), S = this.sanft.get(g.id), an = z.schlacht?.an; if (!(dt > 0)) { if (an === 'still' && this.still && kaempft(z, g)) { const x = Math.sin((t - this.still.ab) * 7 + +g.id) > 0 ? 0.013 : -0.013; f.pupillen.position.x += (x - f.pupillen.position.x) * 0.4; } return; } if (S && t < S.duckt + 0.62) { const u = t - S.duckt; f.alles.position.y -= 0.52 * (f.d?.gross ?? 1) * weich(0, 0.07, u) * (1 - weich(0.36, 0.6, u)); }
    const ergibt = an === 'los' && S?.weiss > t; if (ergibt) { if (!f.slWeiss) { f.slWeiss = new Group(); f.slWeiss.position.y = -armLang(f) - 0.02; f.slWeiss.rotation.x = Math.PI; f.slWeiss.add(serviette()); f.arme[1].add(f.slWeiss); } const a = f.arme[1]; a.rotation.x = -2.85; a.rotation.z = Math.sin(t * 10) * 0.42; } else if (f.slWeiss) { f.slWeiss.removeFromParent(); f.slWeiss = null; }
    if (an === 'still' && z.schlacht.ruft === g.id && this.still) { const u = (t - this.still.ab) / this.still.dauer, auf = weich(0.1, 0.55, u); f.alles.position.y += 0.09 * auf; const a = f.arme[1]; a.rotation.x += (-2.95 - a.rotation.x) * weich(0.62, 0.86, u); }      // Er erhebt sich, schaut nach links, schaut nach rechts, hebt die Hand
    if (an === 'aus' && this.aus) { const u = t - this.aus.ab, k = weich(PUTZ, PUTZ + 0.2, u) * (1 - weich(PUTZ + 0.7, PUTZ + 0.95, u)); if (k > 0 && kaempft(z, g)) for (const i of [0, 1]) { f.rumpf.localToWorld(H.set((i ? 1 : -1) * 0.05 + Math.sin(u * 15) * 0.012, 0.37, 0.2)); greife(f, H, k, i); f.slArm = true; } else if (f.slArm) { f.slArm = false; for (const a of f.arme) a.scale.y = 1; } } else if (f.slArm) { f.slArm = false; for (const a of f.arme) a.scale.y = 1; }
    if (!e) return; e.fig = f; const u = (t - e.ab) / e.dauer;
    if (e.tut === 'wirft') { const a = f.arme[1], v = t - e.ab; a.scale.y = 1; a.rotation.x += (-1.35 + 0.95 * weich(0.05, 0.3, v) - a.rotation.x) * (1 - weich(0.22, 0.48, v)); f.rumpf.rotation.x += 0.26 * (1 - weich(0.12, 0.4, v)); return; }
    if (!e.o && e.ding) { e.o = amGast(e.ding, f, e.tut === 'spaeter'); f.kopf.add(e.o.g); if (e.ding.art === 'teller' || NASS.includes(e.ding.teile?.[0]?.z)) { const l = (e.ding.teile || []).map((x) => farbeVon(z, x.z)); if (l.length) w.muehle.breiAuf(f, [l[0], l[1] ?? l[0], 0x7a3512]); } } if (!e.o) return; const o = e.o.g, rest = e.o.rest, seit = t - e.seit, k = 1 / (f.d?.gross ?? 1);
    const ruck = Math.exp(-7 * seit); f.kopf.rotation.x += (e.o.auf ? 0.3 : -0.42) * Math.exp(-5 * seit) * Math.cos(10 * seit); f.rumpf.rotation.x -= 0.14 * Math.exp(-6 * seit); if (!e.o.auf) o.scale.set(k * (1 + 0.3 * ruck), k * (1 + 0.3 * ruck), k * (1 - 0.45 * ruck * Math.cos(18 * seit))); o.position.copy(rest); o.rotation.set(0, 0, 0);
    if (e.o.auf) o.rotation.z = 0.12 + Math.sin(t * 1.9) * 0.03; else { const ab = weich(0.35, 1, Math.min(1, e.tut === 'starrt' ? u : 1)); o.position.y -= 0.035 * ab; o.rotation.z = 0.16 * ab; }
    if (e.tut === 'spaeter') return; if (e.tut === 'starrt') { const hin = weich(0.32, 0.45, u) * (1 - weich(0.72, 0.9, u)), wy = klemme(dreh(Math.atan2(this.hin(e.wem, e.art).x - f.position.x, this.hin(e.wem, e.art).z - f.position.z) - f.w), -1, 1); f.pupillen.position.x += 0.013 * wy * hin; f.glanz.position.x += 0.005 * wy * hin; const blinzelt = Math.abs(u - 0.24) < 0.045 || Math.abs(u - 0.16) < 0.03; if (blinzelt) f.augen.scale.y = 0.12; return; }      // Zuerst blinzelt er zweimal, dann wandern die Augen
    const hoch = weich(0, 0.2, u), zurueck = weich(0.26, 0.6, u), los = weich(0.88, 1, u); if (e.unten) o.position.lerp(B.set(0.3, -0.25, 0.12), 1 - zurueck); o.position.lerp(B.set(0.43, 0.43, -0.1), zurueck * (1 - los)); if (los) o.position.lerp(B.set(0.24, 0.32, 0.46), los); o.rotation.z += zurueck * 0.8 + (zurueck === 1 ? Math.sin(t * 46) * 0.05 : 0); f.rumpf.rotation.x += -0.24 * zurueck * (1 - los) + 0.32 * los; f.rumpf.rotation.y -= 0.42 * zurueck * (1 - los); o.scale.setScalar(k * (1 + 0.25 * zurueck)); if (hoch > 0) { o.getWorldPosition(H); if (o.children[0] && !e.o.auf) o.children[0].getWorldPosition(H); H.y -= 0.075 * zurueck; greife(f, H, hoch); }
  }
}
const D_touch = (s) => s.draht?.ui.touch;
