// Die Speisekarte in der Hand des Gasts (die Regeln stehen in gemeinsam/speisekarte.js). Er steckt die Nase hinein und lugt ab und zu darüber, hält sie einem beim Bestellen vors Gesicht, und solange er
// wartet, schaut man auf das Foto von dem, was er haben will. Kommt der Teller, hält er sie daneben: Bild, Teller, Bild, Teller. Dann dreht er sie um und zeigt, wie es hätte aussehen sollen. Hat er seine
// Antwort, fliegt sie über die Schulter, und ist er empört, zerknüllt er sie und wirft sie dem Koch an den Kopf. Wartet er zu lange, beisst er hinein, kaut, und schaut dabei ganz unschuldig weg.
// Eine Karte ist ein Netz mit einem Zeichenaufruf: vier Formen (0 bis 3 Bisse) für alle, und je Gericht ein Bild (vorne Foto, Name und Preis, hinten der Name des Lokals).
// Die Bühne (welt.js) ruft haltung vor und nach nach jedem Bild einer Figur, wie bei feilbild.js.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Euler, IcosahedronGeometry, Mesh, MeshLambertMaterial, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import { hatKarte } from '../gemeinsam/speisekarte.js';
import { ORTE, datenVon, gerichteVon } from '../gemeinsam/orte/index.js';
import { PLAN, STATIONEN } from '../gemeinsam/grundriss.js';
import { greife, klemme, weg, weich } from './grussbild.js';
import { GRUND, fotoLaden } from './gerichtefoto.js';
import { Vergleichsbild } from './vergleichsbild.js';

const B = 0.42, H = 0.525, DICK = 0.0035, SPALTEN = 60, ECKE = 0.022, BILD = [768, 640], VORN = 512;      // eine Karte in Metern, und wie gross ihr Bild ist: links die Vorderseite, rechts oben die Rückseite
const BISSE = [[0.155, 0.115], [-0.15, 0.13], [0.005, 0.165]];      // wo er hineinbeisst, von der Mitte aus, und wie gross der Biss ist. Der dritte nimmt ein, was dazwischen noch stand
/** Je Ort die Farbe, in der die Karte gedruckt ist, und die Schrift auf der Rückseite */
const DRUCK = { ausfahrt: ['#b53622', '#ffe9c6'], chilbi: ['#11766f', '#ffedc3'], mensa: ['#3f6a96', '#fff4d8'], ochsen: ['#23452d', '#f6dfbe'], huette: ['#a8322a', '#fff1dc'], zug: ['#174d5b', '#f0c36a'], cuisine: ['#104f35', '#e3ac3c'] };
/** So viel heller als alles andere ist sie an diesem Ort: Man soll sie auch nachts lesen können */
const HELL = { chilbi: 1.9, zug: 1.35 };
const MUND = 0.543, AUGEN = 0.72;      // so hoch über der Hüfte, im Mass der Figur
const v = new Vector3(), w = new Vector3(), q = new Quaternion(), eu = new Euler(), ZIEL = { p: new Vector3(), q: new Quaternion() };

/** Wie hoch die Karte an dieser Stelle noch ist: runde Ecken, und oben fehlen n Bisse mit Zahnabdrücken */
function oben(x, n) {
  const rand = Math.min(x + B / 2, B / 2 - x); let y = H / 2; if (rand < ECKE) y -= ECKE - Math.sqrt(Math.max(0, ECKE * ECKE - (ECKE - rand) ** 2)); const boden = y;
  for (const [bx, r] of BISSE.slice(0, n)) { const d = x - bx; if (Math.abs(d) < r) y = Math.min(y, H / 2 + 0.008 - Math.sqrt(r * r - d * d)); for (let i = 0; i < 5; i++) { const a = Math.PI * (1 + (i + 0.5) / 5), zahn = r * 0.34, e = x - bx - Math.cos(a) * r; if (Math.abs(e) < zahn) y = Math.min(y, H / 2 + 0.008 + Math.sin(a) * r - Math.sqrt(zahn * zahn - e * e)); } } return Math.min(boden, y);
}
const formen = [];
/** Die Karte mit n Bissen, die Mitte im Nullpunkt, das Foto nach +z. In der Mitte ist sie ein klein wenig nach vorn gewölbt, wie ein Blatt, das man mit beiden Händen hält */
function form(n) {
  if (formen[n]) return formen[n]; const P = [], N = [], U = [], I = [], X = Array.from({ length: SPALTEN + 1 }, (_, i) => -B / 2 + (B * i) / SPALTEN), k = 0.32;
  const ecke = (x, y, z, nx, ny, nz, s, t) => { P.push(x, y, z - k * x * x); N.push(nx, ny, nz); U.push(s, t); return P.length / 3 - 1; }, unten = (x) => { const rand = Math.min(x + B / 2, B / 2 - x); return -H / 2 + (rand < ECKE ? ECKE - Math.sqrt(Math.max(0, ECKE * ECKE - (ECKE - rand) ** 2)) : 0); };
  const vorn = VORN / BILD[0], hinten = 1 - vorn, rand = [vorn + hinten * 0.5, 0.2];
  for (const s of [1, -1]) { const a = P.length / 3; for (const x of X) for (const y of [unten(x), oben(x, n)]) { const l = Math.hypot(2 * k * x, 1); ecke(x, y, s * DICK, (s * 2 * k * x) / l, 0, s / l, s > 0 ? (x / B + 0.5) * vorn : vorn + (0.5 - x / B) * hinten, s > 0 ? y / H + 0.5 : 0.5 + (y / H + 0.5) * 0.5); } for (let i = 0; i < SPALTEN; i++) { const j = a + i * 2; if (s > 0) I.push(j, j + 2, j + 3, j, j + 3, j + 1); else I.push(j, j + 3, j + 2, j, j + 1, j + 3); } }
  for (const [f, s] of [[(x) => oben(x, n), 1], [unten, -1]]) { const a = P.length / 3; for (const x of X) { ecke(x, f(x), DICK, 0, s, 0, ...rand); ecke(x, f(x), -DICK, 0, s, 0, ...rand); } for (let i = 0; i < SPALTEN; i++) { const j = a + i * 2; if (s > 0) I.push(j, j + 2, j + 3, j, j + 3, j + 1); else I.push(j, j + 3, j + 2, j, j + 1, j + 3); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeBoundingSphere(); g.userData.geteilt = true; return (formen[n] = g);
}

let ball = null;
/** Eine zerknüllte Karte: eine Kugel voller Dellen, bedruckt wie die Karte */
function knaeuel() {
  if (ball) return ball; ball = new IcosahedronGeometry(1, 1); const P = ball.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const h = Math.sin(v.x * 12.9 + v.y * 78.2 + v.z * 37.7) * 43758.5, r = 0.085 * (0.7 + 0.42 * (h - Math.floor(h))); P.setXYZ(i, v.x * r, v.y * r, v.z * r); } ball.computeVertexNormals(); ball.computeBoundingSphere(); ball.userData.geteilt = true; return ball;
}

/** Vorne: der Name des Lokals, das Foto, das Gericht und sein Preis. Hinten: der Name noch einmal, gross */
function malen(x, ort, id, foto) {
  const [farbe, schrift] = DRUCK[ort] || DRUCK.cuisine, G = datenVon(ort).GERICHTE[id], S = (n, art = 700) => (x.font = `${art} ${n}px Bitter, Georgia, serif`), passt = (text, n, breit) => { S(n); while (n > 14 && x.measureText(text).width > breit) S(--n); return n; };
  const zeilen = (text, n, breit) => { S(n); const l = ['']; for (const t of text.split(' ')) { const neu = l.at(-1) ? l.at(-1) + ' ' + t : t; if (x.measureText(neu).width > breit && l.at(-1)) l.push(t); else l[l.length - 1] = neu; } return l; };
  x.fillStyle = GRUND; x.fillRect(0, 0, ...BILD); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = farbe; x.lineWidth = 5; x.strokeRect(14, 14, VORN - 28, BILD[1] - 28); x.lineWidth = 1.5; x.strokeRect(23, 23, VORN - 46, BILD[1] - 46);
  const m = VORN / 2, name = ORTE[ort].name.toUpperCase(); if (foto) x.drawImage(foto, m - 230, 62, 460, 368); x.fillStyle = farbe; passt(name, 25, 300); x.fillText(name, m, 52); const halb = x.measureText(name).width / 2 + 16; for (const s of [-1, 1]) x.fillRect(s < 0 ? 42 : m + halb, 51, m - halb - 42, 2);
  let l = zeilen(G.name, 50, 430); if (l.length > 1) l = zeilen(G.name, 43, 430); x.fillStyle = '#2b2018'; l.slice(0, 2).forEach((t, i) => { passt(t, l.length > 1 ? 43 : 50, 430); x.fillText(t, m, l.length > 1 ? 459 + i * 48 : 480); }); x.fillStyle = farbe; S(46); const preis = G.preis ? `${G.preis}.–` : '???'; x.fillText(preis, m, 574); const p = x.measureText(preis).width / 2 + 22; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(m + s * (p + i * 13), 577, 2.6, 0, 7); x.fill(); }
  // Hochglanz: Ein heller Streifen liegt schräg über dem Foto
  x.save(); x.beginPath(); x.rect(26, 26, VORN - 52, BILD[1] - 52); x.clip(); x.translate(120, 0); x.rotate(0.5); const g = x.createLinearGradient(0, 0, 150, 0); g.addColorStop(0, '#fff0'); g.addColorStop(0.35, '#ffffff4d'); g.addColorStop(0.6, '#ffffff4d'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, -300, 150, 1400); x.restore();
  const hx = VORN + (BILD[0] - VORN) / 2; x.fillStyle = farbe; x.fillRect(VORN, 0, BILD[0] - VORN, BILD[1] / 2); x.strokeStyle = schrift; x.lineWidth = 3; x.strokeRect(VORN + 12, 12, BILD[0] - VORN - 24, BILD[1] / 2 - 24); x.fillStyle = schrift; const r = zeilen(ORTE[ort].name, 42, 200); r.forEach((t, i) => { passt(t, 42, 200); x.fillText(t, hx, 142 + (i - (r.length - 1) / 2) * 46); }); S(19); x.fillText('Speisekarte', hx, 248); for (const y of [66, 218]) x.fillRect(hx - 44, y, 88, 2);
}

/** Dorthin schaut die Vorderseite: nx, ny, nz im Mass des Rumpfs. roll: verdreht */
const schau = (ziel, nx, ny, nz, roll = 0) => { const l = Math.hypot(nx, ny, nz); return ziel.setFromEuler(eu.set(-Math.asin(ny / l), Math.atan2(nx, nz), roll, 'YXZ')); };

export class Kartenbild {
  constructor(welt) { this.welt = welt; this.l = new Map(); this.stoffe = new Map(); this.flug = []; this.sig = ''; this.s = {}; this.paar = new Vergleichsbild(welt); }
  get draht() { return this.welt.draht; }
  /** Was dafür schon beim Einzug entsteht (welt.js: leuteVoraus): die vier Formen, und die Fotos kommen übers Netz */
  voraus(ort) { return [() => { for (let n = 0; n < 4; n++) form(n); knaeuel(); for (const id of gerichteVon(ort)) fotoLaden(id); fotoLaden('irgendetwas'); for (const k of this.stoffe.keys()) if (!k.startsWith(ort + '/') && !k.startsWith(this.welt.ort + '/')) { this.stoffe.get(k).map.dispose(); this.stoffe.delete(k); } }]; }
  /** Der Druck eines Gerichts, einmal für alle Gäste, die es bestellen */
  stoff(ort, id) {
    const name = ort + '/' + id; if (this.stoffe.has(name)) return this.stoffe.get(name); const k = matchMedia('(pointer: coarse)').matches ? 0.5 : 1, c = document.createElement('canvas'); c.width = BILD[0] * k; c.height = BILD[1] * k; const x = c.getContext('2d'); x.scale(k, k); let foto = null; malen(x, ort, id, foto);
    const t = new CanvasTexture(c), s = new MeshLambertMaterial({ map: t, side: DoubleSide, color: new Color().setScalar(HELL[ort] || 1.18) }), neu = () => this.welt.waermer.nebenbei(() => { malen(x, ort, id, foto); t.needsUpdate = true; this.welt.r.initTexture(t); }); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; this.stoffe.set(name, s); fotoLaden(id).then((b) => { if (b) { foto = b; neu(); } }); if (document.fonts && !document.fonts.check('700 40px Bitter')) document.fonts.load('700 40px Bitter').then(neu, () => {}); return s;
  }

  /** Was er gerade mit der Karte tut. null: Er hat keine in der Hand */
  tut(g, z, k) {
    if (!hatKarte(z, g) || g.liegt > 0 || g.traeger || g.fliegt || g.blind > z.t || g.nase > z.t || g.rache || g.gafft || g.gruss) return null; const t = this.welt.feil.t;
    const V = g.vergleich, noch = V && t < V.ab + V.dauer; if (noch || (V && !V.gut)) return noch ? 'vergleicht' : 'fragt'; if (g.zustand === 'schaut') return k?.noch > this.welt.zeit ? k.nochWie : null;
    if (g.zustand === 'bestellen') return 'liest'; if (g.zustand !== 'wartet') return null; const b = k?.biss && this.welt.zeit - k.biss.ab; return b < 0.62 ? 'beisst' : b < 2.8 ? 'kaut' : t < g.seit + 1.9 ? 'zeigt' : 'wartet';
  }
  /** An der Durchreiche: Auf welcher Seite er die Karte in die Höhe hält (−1: vom Koch aus links, 1: rechts), damit weder der Rahmen noch der Nachbar davor ist. 0: Es hat nirgends Platz, dann hält er sie vor die Brust */
  seiten(z) {
    this.s = {}; const D = PLAN.DURCH; if (!D) return; const l = Object.values(z.gaeste).filter((g) => g.schiene && !g.sitzt && STATIONEN[g.platz] && hatKarte(z, g) && ['wartet', 'schaut'].includes(g.zustand)).map((g) => ({ id: g.id, b: STATIONEN[g.platz][D.b] })).sort((a, b) => a.b - b.b); if (!l.length) return;
    const frei = [...l, null].map((o, i) => (i === 0 ? +(o.b - D.offen[0] > 0.47) : !o ? +(D.offen[1] - l.at(-1).b > 0.47) : Math.min(2, Math.floor((o.b - l[i - 1].b) / 0.6 - 0.4)))), wahl = (i) => (frei[i] > 0 ? 1 : 0) + (frei[i + 1] > 0 ? 1 : 0);
    for (const i of l.map((_, i) => i).sort((a, b) => wahl(a) - wahl(b))) { const s = frei[i] > 0 ? -1 : frei[i + 1] > 0 ? 1 : 0; if (s) frei[s < 0 ? i : i + 1]--; this.s[l[i].id] = s; }
  }
  /** Beim Vergleichen: Schaut er gerade aufs Bild (0) oder auf den Teller (1)? Und der wievielte Blick ist es */
  blick(V) { const P = datenVon(PLAN.id).SPEISEKARTE, u = this.welt.feil.t - V.ab - P.vor, i = Math.floor(u / (P.blick / 2)); return u < 0 ? { wo: 0, i: -1 } : i >= V.n * 2 ? { wo: 2, i } : { wo: i % 2, i }; }

  /** Was Kopf und Augen dabei tun (figuren.js: schritt) */
  haltung(g, z) {
    const k = this.l.get(g.id); if (!k?.tut) return null; const zeit = this.welt.zeit;
    switch (k.tut) {
      case 'liest': return k.lugt ? { nick: -0.04 } : { ziel: null, blick: 1e-3, nick: 0.2 };
      case 'beisst': return { ziel: null, blick: 1e-3, nick: 0.1 }; case 'kaut': return { ziel: null, blick: -0.65 * k.s, nick: -0.16 };      // Er? Er hat nichts gemacht
      case 'vergleicht': { const b = this.blick(g.vergleich).wo; return b === 1 ? { ziel: null, blick: 1e-3, nick: 0.42, zittert: false } : b ? { nick: 0, zittert: false } : { ziel: null, blick: 0.62 * k.s, nick: 0, zittert: false }; }
      case 'fragt': return { nick: 0.02, schaut: false, sauer: !!g.entsetzt }; case 'dreht': return { ziel: null, blick: 0.5 * k.s, nick: 0 }; default: return null;
    }
  }
  /** Bis auf welche Höhe ihn die Wand unter der Durchreiche verdeckt, im Mass des Rumpfs. 0: Er sitzt an einem Tisch, oder man steht ihm gegenüber */
  sims(g, f) { return g.schiene && !g.sitzt && PLAN.DURCH ? PLAN.DURCH.y[0] / f.d.gross - f.d.beine : 0; }
  /** Wo die Karte dabei ist (ZIEL, im Mass des Rumpfs), und wo die Hände sie halten: [links, rechts], je ein Punkt auf der Karte oder null */
  pose(g, k, f) {
    const sims = this.sims(g, f), zeit = this.welt.zeit, K = this.welt.kamera.position, P = ZIEL.p, Q = ZIEL.q;
    // Wo der Zuschauer steht, von ihm aus gesehen: Zeigt er die Karte, dann einem ins Gesicht
    const dx = K.x - f.position.x, dz = K.z - f.position.z, s = Math.sin(f.w), c = Math.cos(f.w), lx = dx * c - dz * s, lz = dx * s + dz * c, zu = klemme(Math.atan2(lx, Math.max(0.01, lz)), -0.75, 0.75) * (lz > 0 ? 1 : 0), hoch = klemme((K.y - f.position.y - f.d.beine - 0.55) / Math.max(0.6, Math.hypot(dx, dz)), 0.05, 0.85);
    const zeige = (staerke, roll) => schau(Q, Math.sin(zu * staerke), hoch * staerke, Math.cos(zu * staerke), roll), beide = [[-B / 2 + 0.012, -0.07], [B / 2 - 0.012, -0.07]], S = k.s, griff = [-S * (B / 2 - 0.05), -H / 2 + 0.03], eine = S < 0 ? [griff, null] : [null, griff];      // S: die Seite, auf der er sie hält
    const mitte = Math.max(0.375, sims + 0.3 - H / 2), schild = mitte + H / 2 > AUGEN - 0.02;      // schild: Hinter einer hohen Theke sähe man sie vor dem Bauch nicht. Dort hält er sie neben dem Kopf in die Höhe
    switch (k.tut) {
      case 'liest': P.set(0, (k.lugt ? Math.max(0.36, sims + 0.02) : Math.max(0.58, sims + 0.27)) + Math.sin(zeit * 1.3 + k.eigen) * 0.008, 0.335); schau(Q, 0, 0.22, -0.97, Math.sin(zeit * 0.9 + k.eigen) * 0.03); return beide.map(([x, y]) => [-x, y]);
      case 'zeigt': P.set(0.15 * S, Math.max(0.52, sims + 0.3), 0.5); zeige(0.9, -0.06 + Math.sin(zeit * 9) * 0.025); return beide;
      case 'beisst': { const [bx, r] = BISSE[Math.max(0, k.biss.n - 1)], u = zeit - k.biss.ab, ran = weich(0, 0.3, u) * (1 - weich(0.44, 0.6, u)); P.set(-bx * ran, mitte + (MUND + r * 0.55 - H / 2 - mitte) * ran - 0.05 * weich(0.42, 0.5, u) * ran, 0.33 + 0.02 * ran); schau(Q, 0, 0.12 + 0.3 * ran, 1, -bx * 1.2 * ran); return beide; }
      case 'vergleicht': case 'dreht': P.set(0.42 * S, 0.62 + Math.max(0, sims - 0.38), 0.32); schau(Q, -0.74 * S, 0.12, 0.6, k.tut === 'dreht' ? Math.PI * weich(0.1, 0.45, zeit - k.dreht) : -0.03 * S); return eine;      // so schräg, dass er und der Koch gegenüber beide das Foto sehen
      case 'fragt': P.set(0.43 * S, 0.62 + Math.max(0, sims - 0.38), 0.3); zeige(0.95, -0.05 * S + Math.sin(zeit * 2.2 + k.eigen) * 0.02); return eine;
      default: if (schild && !this.s[g.id]) { P.set(0, sims + 0.19, 0.43); schau(Q, Math.sin(zu * 0.4), 0.85, 0.75, Math.sin(zeit * 0.8 + k.eigen) * 0.02); return beide; }
        if (schild) { P.set(0.4 * S, sims + 0.3, 0.16); zeige(0.8, -0.06 * S + Math.sin(zeit * 1.7 + k.eigen) * 0.03); return eine; } P.set(0, mitte + Math.sin(zeit * 1.6 + k.eigen) * 0.006, 0.335); zeige(0.4, Math.sin(zeit * 0.8 + k.eigen) * 0.025); return beide;
    }
  }

  /** Nach dem Bild der Figur: die Karte an ihren Platz, die Hände daran */
  nach(g, f, dt, z) {
    let k = this.l.get(g.id); const welt = this.welt, zeit = welt.zeit, tut = this.tut(g, z, k); if (!tut && !k) return; if (!k) this.l.set(g.id, (k = { tut: null, m: null, n: g.bisse || 0, p: new Vector3(), q: new Quaternion(), eigen: (parseInt(g.id, 10) || 0) * 2.1, seh: 0, an: 0, s: -1 })); k.s = this.s[g.id] || k.s;
    const neu = zeit - k.seh > 0.4; k.seh = zeit; if (neu && k.tut && k.tut !== tut) { this.fort(k, f); k.tut = null; }      // Er war eine Weile nicht zu sehen: Was inzwischen geschah, wird nicht nachgespielt
    if (tut !== k.tut) this.wechselt(g, k, f, tut, neu); if (!k.tut) { this.schwung(k, f, dt); if (!k.wurf) this.l.delete(g.id); return; }
    if (k.m && k.gericht !== g.gericht) k.m.material = this.stoff(z.ort, (k.gericht = g.gericht)); if (!k.biss || k.biss.zu) { const n = Math.min(3, g.bisse || 0); if (n !== k.n) { k.n = n; if (k.m) k.m.geometry = form(n); } } if (!k.m) { k.gericht = g.gericht; k.m = new Mesh(form(k.n), this.stoff(z.ort, g.gericht)); k.m.castShadow = k.m.receiveShadow = false; f.rumpf.add(k.m); this.pose(g, k, f); k.p.copy(ZIEL.p); k.p.y -= neu ? 0 : 0.35; k.q.copy(ZIEL.q); k.an = neu ? 1 : 0; }
    if (k.tut === 'liest') { const c = Math.sin(zeit * 0.55 + k.eigen) + 0.5 * Math.sin(zeit * 1.31 + k.eigen * 3), nah = this.nah(f); k.lugt = nah ? c > -0.9 : c > 0.85; }      // Steht jemand da, der die Bestellung aufnehmen könnte, schaut er meist darüber
    if (k.tut === 'beisst' && !k.biss.zu && zeit - k.biss.ab > 0.4) this.zubeissen(k, f); if (k.tut === 'vergleicht') { const b = this.blick(g.vergleich); if (b.i !== k.i) { k.i = b.i; if (b.i >= 0 && b.wo < 2) this.draht?.ton.klang('vergleicht', f.visible ? (g.kellner === this.draht.ich?.id ? 0.9 : 0.5) : 0, null, b.i); } }
    const halten = this.pose(g, k, f), schnell = 1 - Math.exp(-dt * (k.tut === 'fragt' ? 17 : k.tut === 'beisst' ? 24 : 12)); k.p.lerp(ZIEL.p, schnell); k.q.slerp(ZIEL.q, schnell); k.m.position.copy(k.p); k.m.quaternion.copy(k.q); k.an = Math.min(1, k.an + dt * 6);
    if (dt <= 0) return; const sims = this.sims(g, f); for (let i = 0; i < 2; i++) { const a = f.arme[i], h = halten[i]; a.scale.y = 1; a.rotation.y = 0; if (h) { v.set(h[0], h[1], -DICK).applyQuaternion(k.q).add(k.p); greife(f, f.rumpf.localToWorld(v), k.an, i); } else if (k.tut === 'fragt') { const tipp = Math.max(0, Math.sin((zeit - k.seit) * 11)) * (1 - weich(1, 1.5, zeit - k.seit)); v.set(-0.1 * k.s, Math.max(0.3, sims + 0.14) - 0.05 * tipp, sims ? 0.64 : 0.52); greife(f, f.rumpf.localToWorld(v), 0.92, i); } } k.greift = true;
    // Wohin die Augen gehen, wenn niemand vor ihm steht: in die Karte, auf den Teller, unschuldig zur Seite
    const auge = (x, y) => { f.pupillen.position.set(x * 0.012, y * 0.008, 0); f.glanz.position.set(x * 0.0045, y * 0.003, 0); }; if (k.tut === 'liest' && !k.lugt) auge(Math.sin(zeit * 2.4 + k.eigen) * 0.5, -0.9); else if (k.tut === 'vergleicht' && k.i >= -1) { const b = this.blick(g.vergleich).wo; if (b < 2) auge(b ? 0 : 0.9 * k.s, b ? -1 : 0); } else if (k.tut === 'kaut') auge(-k.s, 0.6);
    if (k.tut === 'kaut') { const m = Math.max(0, Math.sin(zeit * 15)); f.mund.scale.set(0.9, 0.1 + m * 0.5, 1); f.mund.visible = true; if (f.laecheln) f.laecheln.visible = false; f.kopf.rotation.x += m * 0.03; } else if (k.tut === 'beisst') { const u = zeit - k.biss.ab, m = weich(0.05, 0.3, u) * (1 - weich(0.38, 0.42, u)); f.mund.scale.set(1.25, Math.max(0.05, m * 1.7), 1); f.mund.visible = m > 0.05; if (f.laecheln) f.laecheln.visible = false; } else if (k.tut === 'dreht') f.kopf.rotation.z -= 0.42 * k.s * weich(0.1, 0.45, zeit - k.dreht);
  }
  /** Er fängt etwas anderes damit an */
  wechselt(g, k, f, tut, neu) {
    const vor = k.tut, laut = f.visible ? 1 : 0, ton = this.draht?.ton; k.tut = tut; k.seit = this.welt.zeit; k.i = null; if (neu) return;
    if (tut === 'fragt' || (tut === 'zeigt' && vor)) ton?.klang('wusch', 0.3 * laut); else if (tut === 'vergleicht' || (tut === 'liest' && !vor)) ton?.klang('karte', 0.4 * laut);
    if (!tut && k.m && g.zustand === 'geht' && (vor === 'fragt' || vor === 'dreht')) { this.knuellt(g, k, f); return; } if (!tut && k.m) { if (g.zustand === 'geht' && g.bisse >= 3) { k.biss = { ab: this.welt.zeit - 0.4, n: 3, letzter: true }; this.zubeissen(k, f); this.fort(k, f); } else { const gut = g.zustand === 'schaut' && !!g.vergleich?.gut; if (gut) { f.freutBis = this.welt.zeit + 1.4; this.welt.feil.stand(g.id).hops = 1; } this.wirft(k, f, g.zustand === 'schaut' || g.zustand === 'geht', gut); } }      // gut: Es stimmt alles, er strahlt, und die Karte braucht er nicht mehr
  }
  /** Knurps: ein Stück fehlt */
  zubeissen(k, f) {
    k.biss.zu = true; k.n = Math.min(3, k.biss.n); if (k.m) k.m.geometry = form(k.n); if (!f.visible) return; const T = this.welt.teilchen; f.kopf.localToWorld(v.set(0, 0.075, 0.27)); T.spritzer(v.x, v.y, v.z, 0xfdf5e9, k.biss.letzter ? 16 : 8, 0.55); T.spritzer(v.x, v.y, v.z, 0xe0a13a, 4, 0.5); this.draht?.ton.klang(k.biss.letzter ? 'happ' : 'papier', 0.9); setTimeout(() => this.draht?.ton.klang('knabber', 0.5), 260);
  }
  /** Weg damit: über die Schulter, oder sie fällt ihm aus der Hand. hoch: vor lauter Freude, damit man es auch durch die Durchreiche sieht */
  wirft(k, f, schulter, hoch = false) {
    const m = k.m, s = Math.sin(f.w), c = Math.cos(f.w); if (!m) return; f.updateMatrixWorld(true); m.getWorldPosition(v); m.getWorldQuaternion(q); this.welt.szene.add(m); m.position.copy(v); m.quaternion.copy(q); m.scale.setScalar(f.d.gross); k.m = null; if (this.flug.length > 6) weg(this.flug.shift().m); const kraft = hoch ? 1.2 : 0.85 + Math.random() * 0.4, seit = (Math.random() * 0.4 + 0.45) * k.s;
    this.flug.push({ m, t: 0, raum: this.welt.raum, v: schulter ? new Vector3((-s * 1.15 + c * seit) * kraft, 3.2 * kraft, (-c * 1.15 - s * seit) * kraft) : new Vector3(s * 0.25, 0.5, c * 0.25), w: new Vector3(Math.random() - 0.2, Math.random() - 0.5, Math.random() - 0.5).normalize(), n: schulter ? 9 + Math.random() * 5 : 3 }); if (schulter) { k.wurf = this.welt.zeit; if (f.visible) this.draht?.ton.klang('wusch', 0.35); }
  }
  /** Empört: Er zerknüllt sie, und dann fliegt sie dem an den Kopf, der ihm das vorgesetzt hat */
  knuellt(g, k, f) {
    const m = new Mesh(knaeuel(), k.m.material), ton = this.draht?.ton, laut = f.visible ? 1 : 0; f.updateMatrixWorld(true); f.rumpf.localToWorld(v.set(0, Math.max(0.42, this.sims(g, f) + 0.16), 0.4)); this.fort(k); if (!f.visible) return; m.position.copy(v); this.welt.szene.add(m); if (this.flug.length > 6) weg(this.flug.shift().m);
    this.flug.push({ m, t: 0, raum: this.welt.raum, v: new Vector3(Math.sin(f.w) * 0.6, 1, Math.cos(f.w) * 0.6), w: new Vector3(Math.random() - 0.5, 0.3, Math.random() - 0.5).normalize(), n: 13, ball: true, noch: 0.36, zu: g.kellner }); for (const [ab, l] of [[0, 0.8], [130, 0.6], [240, 0.7]]) setTimeout(() => ton?.klang('papier', l * laut), ab);
  }
  /** Fertig geknüllt: Sie fliegt in einem Bogen genau dorthin, wo er gerade steht */
  zielt(o) {
    const W = this.welt, mich = o.zu === this.draht?.ich?.id, f = W.figuren.get(o.zu), K = W.kamera.position; if (mich && W.ichSicht) v.set(K.x, K.y - 0.03, K.z); else if (f?.visible) v.set(f.position.x, f.position.y + 1.3, f.position.z); else return; const d = v.distanceTo(o.m.position), T = klemme(d / 4.6, 0.3, 0.75); if (d > 5) return;
    o.v.copy(v).sub(o.m.position).multiplyScalar(1 / T); o.v.y += 3.25 * T; o.trifft = o.t + T; o.mich = mich; this.draht?.ton.klang('wusch', 0.5);
  }
  /** Der Arm schwingt ihr noch einen Augenblick nach */
  schwung(k, f, dt) {
    if (k.greift) for (const a of f.arme) { a.scale.y = 1; a.rotation.y = 0; } k.greift = false; if (!k.wurf || dt <= 0) return; const u = this.welt.zeit - k.wurf; if (u > 0.42) { k.wurf = 0; return; } const i = k.s < 0 ? 0 : 1; v.set(0.34 * k.s, 0.66, -0.2); greife(f, f.rumpf.localToWorld(v), 1 - weich(0.2, 0.42, u), i); f.arme[i].scale.y = 1; k.greift = true;
  }
  fort(k) { if (k.m) weg(k.m); k.m = null; }
  /** Steht ein Koch nahe genug, um die Bestellung aufzunehmen? */
  nah(f) { const K = this.welt.kamera.position; if (this.welt.ichSicht && Math.hypot(K.x - f.position.x, K.z - f.position.z) < 2.1) return true; for (const o of this.welt.figuren.values()) if (o.visible && Math.hypot(o.position.x - f.position.x, o.position.z - f.position.z) < 1.9) return true; return false; }

  /** Für das Fenster mit seiner Frage: die beiden Fotos, und auf welcher Seite Platz ist */
  frage(g) { return this.paar.nimm(g, this.l.get(g?.id)?.s); }
  ereignis(m, stand) {
    const w = this.welt, k = this.l.get(m.g); if (m.e === 'ueberzeugt' || m.e === 'durchschaut') this.paar.antwort(m.g, stand?.z?.sp[m.wer]?.name, m.sagt); if (m.e === 'karteBiss' && m.n > 2 && stand?.z?.gaeste[m.g]) w.eckbild?.zeigen(m.g, stand, `${stand.z.gaeste[m.g].name} isst die Speisekarte`, 3); if (!k) return; if (m.e === 'karteBiss') k.biss = { ab: w.zeit, n: m.n };
    else if (m.e === 'ueberzeugt' || m.e === 'durchschaut') { const dreht = m.neck === 1; k.dreht = w.zeit; k.nochWie = dreht ? 'dreht' : 'fragt'; k.noch = w.zeit + (dreht ? 1.15 : 0.3); if (dreht) this.draht?.ton.klang('wusch', 0.25); }
  }
  /** Jedes Bild: was durch die Luft fliegt. Und zu Beginn der Schicht wird gedruckt, was heute auf der Karte steht */
  schritt(dt, z) {
    const sig = z.phase === 'abend' ? z.ort + z.karte.join() : ''; if (sig && sig !== this.sig) for (const id of [...z.karte, ...(datenVon(z.ort).GERICHTE.irgendetwas ? ['irgendetwas'] : [])]) this.welt.waermer.nebenbei(() => { this.stoff(z.ort, id); }); this.sig = sig;
    for (const id of this.l.keys()) if (!z.gaeste[id]) this.l.delete(id); this.seiten(z); const ich = this.draht?.ich?.id, wer = Object.values(z.gaeste).filter((g) => g.vergleich), meiner = wer.find((g) => g.kellner === ich) || null, fremder = wer.find((g) => g.kellner !== ich) || null; this.paar.schritt(meiner, meiner && this.blick(meiner.vergleich), this.l.get(meiner?.id)?.s); this.paar.mitsehen(fremder, fremder && this.blick(fremder.vergleich));
    this.flug = this.flug.filter((o) => {
      const m = o.m; o.t += dt; if (o.raum !== this.welt.raum || !m.parent) { weg(m); return false; }
      if (o.noch > 0) { o.noch -= dt; m.scale.setScalar(1 + 1.5 * Math.max(0, o.noch) / 0.36 + 0.14 * Math.sin(o.t * 70)); m.quaternion.setFromAxisAngle(o.w, o.t * 9); if (o.noch <= 0) { m.scale.setScalar(1); this.zielt(o); } return true; }
      if (o.trifft && o.t >= o.trifft) { o.trifft = 0; o.v.multiplyScalar(-0.2); o.v.y = 1.2; this.draht?.ton.klang('plopp', 0.9); this.draht?.ton.klang('papier', 0.7); if (o.mich) this.welt.wackel = Math.max(this.welt.wackel, 0.55); }
      if (!o.liegt) { o.v.y -= 6.5 * dt; o.v.multiplyScalar(1 - 0.5 * dt); m.position.addScaledVector(o.v, dt); m.quaternion.premultiply(q.setFromAxisAngle(o.w, o.n * dt)); if (o.ball && m.position.y < 0.05) { m.position.y = 0.05; if (o.v.y < -0.7) { o.v.y *= -0.35; o.v.x *= 0.6; o.v.z *= 0.6; o.n *= 0.6; } else { o.liegt = o.t; o.flach = m.quaternion.clone(); } } else if (m.position.y < 0.012) { m.position.y = 0.012; o.liegt = o.t; o.flach = schau(new Quaternion(), 0.001, 1, 0.001, 0).premultiply(q.setFromAxisAngle(w.set(0, 1, 0), Math.random() * 6)); if (m.quaternion.clone().normalize() && Math.random() < 0.4) o.flach.multiply(q.setFromAxisAngle(w.set(0, 1, 0), Math.PI)); this.draht?.ton.klang('papier', 0.25); } return true; }
      const u = o.t - o.liegt; m.quaternion.slerp(o.flach, Math.min(1, dt * 16)); if (u > 3.4) m.scale.multiplyScalar(Math.max(0, 1 - dt * 5)); if (u > 4.2) { weg(m); return false; } return true;
    });
  }
}
