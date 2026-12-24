// Das Eckbild: Kippt ein Gast um, während man selbst am Herd steht, woanders hinschaut oder gerade schneidet, sieht man es trotzdem, live und im selben Augenblick wie alle andern, in einem kleinen Bild unter der Uhr.
// Gelacht wird nur über das, was alle sehen. Gezeichnet wird dieselbe Bühne ein zweites Mal, klein und mit einer eigenen Kamera neben dem Gast (welt.bild ruft nach dem grossen Bild zeichnen auf). Sieht man ihn ohnehin, bleibt es weg.
import { PerspectiveCamera, Vector3 } from 'three';
import { franken } from '../gemeinsam/anzahlung.js';
import { HINDERNISSE, PLAN, RAUM, STATIONEN } from '../gemeinsam/grundriss.js';

const v = new Vector3(), v2 = new Vector3(), weich = (u) => u * u * (3 - 2 * u), E = (art, klasse = '', text = '') => { const e = document.createElement(art); e.className = klasse; e.textContent = text; return e; };
const steht = (f) => f.kopf.getWorldPosition(v).y > 0.8;
const WEIT = { rakete: 12, ballon: 20, kreisel: 6, nase: 14 };      // so viele Grad mehr braucht das kleine Bild, wenn er in die Luft geht (sturz.js)
const VERHAELTNIS = 1.45, AB = 0.1;      // AB: so viel muss auf dem Spiel stehen (u, siehe wucht in feilschen.js). Für ein paar Franken Pommes braucht niemand ein zweites Bild
export class Eckbild {
  constructor(welt) { this.welt = welt; this.an = null; this.kamera = new PerspectiveCamera(50, VERHAELTNIS, 0.05, 60); this.hin = new Vector3(); this.merke = []; }
  /** Der Raum, der dafür mitlaufen muss, obwohl man ihn von hier aus nicht sieht (Orte ohne Durchreiche) */
  get raum() { return this.an?.fern || (this.versatz('s') !== null ? 's' : null); }
  /** hinaus: Man steht in der Küche und schaut im kleinen Bild von der Seite der Gäste her auf die Durchreiche. Alle stehen dann so weit verschoben, wie man sie durch die Öffnung sieht, auch wer dort eigentlich hinter der Wand verschwände */
  versatz(raum) { return this.an?.hinaus && raum === 's' && this.welt.raum === 'k' && PLAN.DURCH ? PLAN.DURCH.d : null; }
  /** Sieht man es ohnehin? Von oben steht an der Durchreiche die Wand davor (drueben): Wer dort umfällt, ist einfach weg */
  gesehen(id, f = this.welt.gaeste.get(id)) { return this.imBild(id, f) && !(f.drueben && !this.welt.ichSicht); }
  /** Steht er irgendwo im grossen Bild? In einem Minispiel schaut man aufs Brett */
  imBild(id, f = this.welt.gaeste.get(id)) { const w = this.welt; if (!f?.visible || w.mini) return false; f.kopf.getWorldPosition(v); const p = w.schirm(v.x, v.y, v.z); const rand = Math.min(60, w.b * 0.08); return !!p && p.x > rand && p.x < w.b - rand && p.y > 10 && p.y < w.h - 40; }
  /** Ein Gast tut gleich etwas, das alle sehen sollen. id: welcher, dauer: so lange (Sekunden), weit: so viele Grad mehr sieht man (wer ausholt, hat die Hand über dem Kopf), mit: Er geht, und die Kamera geht vor ihm her. nah: dicht vor sein Gesicht ({ vor, quer, hoch, mitte, platz: so viel Platz bleibt vor seiner Nase }), immer: auch wenn man ihn sieht, nur eben klein oder von hinten (loescherbild.js) */
  zeigen(id, stand, text, dauer, weit = 0, mit = false, nah = null) { const w = this.welt, g = stand.z?.gaeste[id]; if (!g || w.titel || w.guete.schlicht || w.fremdSicht || (!nah?.immer && this.gesehen(id))) return; const f = w.gaeste.get(id); this.an = { g: id, seit: w.zeit, bis: w.zeit + dauer, u: 0, fern: g.raum !== w.raum && !f?.visible ? g.raum : null, w: null, um: 0, weit, mit, nah }; this.kamera.fov = 46 + weit; this.kamera.updateProjectionMatrix(); this.rahmen(text); }
  /** Dasselbe für einen Koch, dem die Mütze brennt (brennerbild.js ruft es in jedem Bild, solange es etwas zu sehen gibt). Die Kamera läuft mit ihm mit, auch durch die Schwingtür. Was ein Gast tut, geht vor */
  koch(id, raum, text) {
    const w = this.welt, f = w.figuren.get(id), e = this.an, fern = raum !== w.raum ? raum : null; if (!f || w.titel || w.guete.schlicht || w.fremdSicht || (e && e.koch !== id)) return;
    if ((fern ? (w.hinein ? w.durchsLoch(f, e ? 0.2 : 0) : f.visible) : this.gesehen(id, f)) || (!e && w.kundschaft?.neu?.isConnected)) { if (e?.fern) this.weg(); return; }      // da ist er ja. Und wo gerade ein Bild hereinfliegt (kundschaft.js), kommt nichts darüber
    if (!e) { this.an = { g: id, koch: id, seit: w.zeit, bis: 0, u: 0, fern, w: null, um: 0, weit: 0 }; this.kamera.fov = 50; this.kamera.updateProjectionMatrix(); } if (!e || this.schrift.textContent !== text) { if (e) this.kasten.style.transform = ''; this.rahmen(text); } this.an.fern = fern; this.an.bis = w.zeit + 0.35;
  }
  /** Dasselbe für jemanden, der weder Gast noch Koch ist, mit eigener Kamera: blick(kamera, dt). Wer es zeigt (dackelbild.js), hält es offen (an.bis) und sagt, welcher Raum mitläuft (an.fern, an.hinaus). true: Es ist jetzt offen */
  einzeln(id, text, blick) { const w = this.welt; if (this.an || w.titel || w.guete.schlicht || w.fremdSicht || w.kundschaft?.neu?.isConnected) return false; this.an = { g: id, ding: true, blick, seit: w.zeit, bis: w.zeit + 0.35, u: 0, fern: null, w: 0, um: 0, weit: 0 }; this.kamera.fov = 46; this.kamera.updateProjectionMatrix(); this.rahmen(text); return true; }
  /** Zwei Fotos statt der Bühne (e: «Bestellt» und «Bekommen», vergleichsbild.js): Was ein Kollege gerade serviert hat, sehen alle. Gezeichnet wird dabei nichts. true: Es ist jetzt offen */
  fotos(id, e, text, dauer) { const w = this.welt; if (w.titel || w.fremdSicht || w.kundschaft?.neu?.isConnected) return false; this.an = { g: id, fotos: e, seit: w.zeit, bis: w.zeit + dauer, u: 0, fern: null, w: null, um: 0, weit: 0 }; this.rahmen(text, e); return true; }
  /** Das Gesicht eines Kochs, den es gerade erwischt hat: Wer ihn von hinten einschäumt, sieht sonst nur die Mütze. Schaut er einen ohnehin an, braucht es das nicht */
  gesicht(id, stand, text, dauer) {
    const w = this.welt, s = stand.z?.sp[id], f = w.figuren.get(id), K = w.kamera.position; if (!s || !f || (this.imBild(id, f) && !f.drueben && Math.sin(f.w) * (K.x - f.position.x) + Math.cos(f.w) * (K.z - f.position.z) > 0.35)) return; const fern = s.raum !== w.raum ? s.raum : null, R = RAUM[s.raum];
    if (!this.einzeln('gesicht', text, (k) => { const p = f.position, a = Math.sin(f.w), b = Math.cos(f.w), g = f.d.gross, rein = (x, u, o) => Math.max(u + 0.2, Math.min(o - 0.2, x)); if (!f.visible && !f.imEck && !f.imRaum) return; this.hin.set(p.x, 1.16 * g, p.z); k.position.set(rein(p.x + a * 1.05 + b * 0.32, R.x0, R.x1), 1.32 * g, rein(p.z + b * 1.05 - a * 0.32, R.z0, R.z1)); k.lookAt(this.hin); k.updateMatrixWorld(); })) return; this.an.fern = fern; this.an.bis = w.zeit + dauer;
  }
  /** Sich selber von hinten: In der Ich-Sicht weiss man sonst nicht, was einem am Rücken hängt */
  ruecken(id, text, dauer) {
    const w = this.welt, f = w.figuren.get(id); if (!f || !w.ichSicht || !this.einzeln('ruecken', text, (k) => { const p = f.position, R = RAUM[w.raum], a = Math.sin(f.w), b = Math.cos(f.w), rein = (x, u, o) => Math.max(u + 0.2, Math.min(o - 0.2, x)); this.hin.set(p.x, 0.62, p.z); k.position.set(rein(p.x - a * 1.5 + b * 0.85, R.x0, R.x1), 1.3, rein(p.z - b * 1.5 - a * 0.85, R.z0, R.z1)); k.lookAt(this.hin); k.updateMatrixWorld(); })) return; this.an.bis = w.zeit + dauer;
  }
  ereignis(m, stand) {
    const w = this.welt; if (m.e === 'stille') { if (m.schaum) { if (this.an?.g === m.g) this.an.bis = w.zeit + m.dauer + 2.6; } else if (m.u >= AB) this.zeigen(m.g, stand, `${stand.z?.gaeste[m.g]?.name}: ${franken(m.preis)} Franken`, m.dauer + 2.6, WEIT[m.wie] || 0); return; }
    if (m.e === 'umgefallen' && !this.an && m.u >= AB && stand.z?.gaeste[m.g]?.feil?.traum) this.zeigen(m.g, stand, m.name, 2.6);      // Er hat eben den Zettel gelesen (loescherbild.js), und die grosse Kamera war dafür nah bei ihm: Erst jetzt weiss man, wo Platz ist
    if (m.e === 'umgefallen' && this.an?.g === m.g && !this.an.fotos) { this.an.um = w.zeit; this.an.bis = w.zeit + 2.3 + m.n * 0.3; this.schrift.textContent = m.n ? `${m.name} und ${m.n === 1 ? 'noch jemand' : m.n + ' andere'}` : `${m.name} liegt`; this.kasten.classList.add('ek-um'); }
  }
  /** Von oben liegt die Durchreiche an manchen Orten rechts im Bild, genau dort, wo unter der Uhr das kleine Bild hinkäme. Dann kommt es nach links, unter die Bestellungen (die Fotos in kundschaft.js auch). Dasselbe, wenn dort gerade ein Gast etwas fragt */
  get links() { const w = this.welt, st = !w.ichSicht && !w.mini && w.raum === 'k' && PLAN.DURCH && innerWidth > innerHeight && STATIONEN.pass1, p = st && w.schirm(st.x, 1, st.z); return (!!p && p.x > innerWidth * 0.62) || !!document.querySelector('.vg-ort.rechts'); }
  /** Am Handy: Quer steht es neben der Uhr, denn darunter sind die Knöpfe, und so weit links, dass auch der für die Zurufe nichts davon verdeckt. Hochkant lässt es den Hinweis frei */
  rahmen(text, e = null) { if (!this.kasten) { this.kasten = E('div'); this.kasten.id = 'eckbild'; this.kasten.append((this.schrift = E('b'))); document.getElementById('schirm').append(this.kasten); } this.kasten.querySelector('.vg-paar')?.remove(); this.kasten.classList.toggle('ek-fotos', !!e); if (e) this.kasten.prepend(e); this.schrift.textContent = text; this.kasten.classList.remove('ek-um'); const [eck, q, ruf] = ['eck', 'hinweis', 't-ruf'].map((i) => document.getElementById(i).getBoundingClientRect()), flach = innerHeight <= 520 && innerWidth > innerHeight; const li = this.links ? document.getElementById('zettel').getBoundingClientRect() : null; this.kasten.style.left = li ? (flach ? `${Math.round(li.right + 10)}px` : 'calc(12px + var(--links))') : ''; this.kasten.style.right = li ? 'auto' : flach ? `${Math.round(innerWidth - (ruf.width ? Math.min(eck.left, ruf.left) : eck.left) + 10)}px` : ''; this.kasten.style.top = `${Math.round(flach ? 52 : li ? Math.min(innerHeight - this.kasten.offsetHeight - 12, Math.max(innerHeight * 0.3, li.bottom + 10)) : Math.max(eck.bottom + 10, q.height && q.top < eck.bottom + 40 ? q.bottom + 8 : 0))}px`; this.kasten.hidden = false; const r = this.kasten.getBoundingClientRect(), k = this.kasten.clientLeft; this.ort = { x: r.left + k, y: r.top + k, b: this.kasten.clientWidth, h: this.kasten.clientHeight - this.schrift.offsetHeight }; const ui = this.welt.draht?.ui; if (ui) ui.uhrEck = null; }
  schritt(dt) {
    const e = this.an; if (!e) return; const w = this.welt, f = e.ding || (e.koch ? w.figuren : w.gaeste).get(e.g); if (!f || w.zeit > e.bis || w.raum === e.fern || w.fremdSicht) { this.weg(); return; }
    if (e.um && w.zeit > e.um + 0.3 && this.gesehen(e.g)) e.bis = Math.min(e.bis, w.zeit + 0.2); e.u = Math.min(1, e.u + dt * 7); this.kasten.style.transform = `scale(${(0.6 + 0.4 * weich(e.u)).toFixed(3)})`; this.kasten.style.opacity = e.u.toFixed(2); if (e.koch) { this.mitlaufen(f, e, dt); return; } if (e.fotos) return; if (e.blick) { e.w ??= f.w; e.blick(this.kamera, dt); return; }      // blick: eine eigene Kamera (haubenbild.js)
    // Die Kamera steht schräg neben ihm: So sieht man ihn der Länge nach umfallen. Wer in die Luft geht (saust), dem schaut sie nach. An der Durchreiche schaut sie durch die Öffnung hinaus
    if (e.w === null) {
      e.w = f.w; const p = f.position, o = this.standort(f, e.fern, e.mit ? 1.5 : e.nah?.vor, undefined, e.nah?.quer); e.s = o.s; this.kamera.position.set(o.x, e.nah?.hoch ?? 1.5, o.z); this.hin.set(p.x, e.nah?.mitte ?? 0.85 + e.weit * 0.017, p.z);
    } else if (e.mit && dt > 0) { const o = this.standort(f, e.fern, 1.5, [e.s]), u = Math.min(1, dt * 3.5); this.kamera.position.x += (o.x - this.kamera.position.x) * u; this.kamera.position.z += (o.z - this.kamera.position.z) * u; }
    const vx = Math.sin(e.w), vz = Math.cos(e.w), liegt = e.um && w.zeit > e.um + 0.1; v.set(f.position.x - (liegt ? vx * 0.7 : 0), liegt ? 0.3 : e.nah?.mitte ?? 0.85 + e.weit * 0.017, f.position.z - (liegt ? vz * 0.7 : 0)); if (e.nah && !liegt) { v.x += vz * e.s * -e.nah.platz; v.z -= vx * e.s * -e.nah.platz; } const saust = !liegt && !e.nah && (f.platt !== undefined || f.alles.position.y > 0.2); if (saust) { f.huefte.getWorldPosition(v); v.lerp(f.kopf.getWorldPosition(v2), 0.5); } this.hin.lerp(v, Math.min(1, dt * (saust ? 14 : 7))); const nah = liegt ? 36 : 46 + e.weit; if (Math.abs(this.kamera.fov - nah) > 0.1) { this.kamera.fov += (nah - this.kamera.fov) * Math.min(1, dt * 6); this.kamera.updateProjectionMatrix(); } this.kamera.lookAt(this.hin); this.kamera.updateMatrixWorld();
  }
  /** Wer rennt, dem läuft sie nach, immer von der Mitte des Raums her: So steht nie eine Wand davor. Im Blick von oben fehlt die Vorderwand, dann schaut sie von vorne hinein wie die grosse Kamera. Um den Flügel macht sie einen Bogen */
  mitlaufen(f, e, dt) {
    const w = this.welt, p = f.position, raum = e.fern || w.raum, R = RAUM[raum], K = this.kamera.position, dx = (R.x0 + R.x1) / 2 - p.x, dz = (R.z0 + R.z1) / 2 - p.z, d = Math.hypot(dx, dz), neu = e.w === null || e.war !== e.fern, eng = (o) => { if (w.ichSicht) { o.x = Math.max(R.x0 + 0.3, Math.min(R.x1 - 0.3, o.x)); o.z = Math.max(R.z0 + 0.3, Math.min(R.z1 - 0.3, o.z)); } return o; };
    if (!w.ichSicht) e.aus = Math.max(-0.45, Math.min(0.45, dx * 0.2)); else if (neu || d > 1) e.aus = Math.atan2(dx, dz);
    const da = [0, 0.7, -0.7, 1.3, -1.3].find((q) => { const x = p.x + Math.sin(e.aus + q) * 2.3, z = p.z + Math.cos(e.aus + q) * 2.3; return raum === 'k' || !HINDERNISSE.s.eckig.some(([a, b, c, h]) => (c - a) * (h - b) > 2 && x > a - 0.3 && x < c + 0.3 && z > b - 0.3 && z < h + 0.3); }) || 0;
    eng(v.set(p.x + Math.sin(e.aus + da) * 2.3, 1.8, p.z + Math.cos(e.aus + da) * 2.3)); if (neu) { e.w = 0; e.war = e.fern; K.copy(v); this.hin.set(p.x, 1.26, p.z); } else { K.lerp(v, Math.min(1, dt * 3)); this.hin.lerp(v.set(p.x, 1.26, p.z), Math.min(1, dt * 11)); }
    const ax = K.x - p.x, az = K.z - p.z, a = Math.hypot(ax, az); if (a < 1.8 && a > 0.01) { K.x = p.x + (ax / a) * 1.8; K.z = p.z + (az / a) * 1.8; eng(K); } this.kamera.lookAt(this.hin); this.kamera.updateMatrixWorld();      // rennt er auf sie zu, weicht sie zurück
  }
  /** Wer zwischen der Kamera (x, z) und ihm steht: der Nachbar am Tresen, ein Koch. Wer selbst schon liegt, ist nie im Weg */
  davor(f, x, z, hin, fern) {
    const w = this.welt, ax = hin.x - x, az = hin.z - z, q = ax * ax + az * az || 1, l = [];
    for (const schar of [w.gaeste, w.figuren]) for (const o of schar.values()) { if (o === f || !(o.imEck || (!fern && o.visible))) continue; const p = o.position, u = Math.max(0, Math.min(1, ((p.x - x) * ax + (p.z - z) * az) / q)); if (Math.hypot(p.x - x - ax * u, p.z - z - az * u) < (u < 0.1 ? 0.85 : 0.68 - 0.18 * u) && steht(o)) l.push(o); }      // Je näher bei der Kamera, desto breiter macht er sich
    return l;
  }
  /** Wo die zweite Kamera steht: schräg neben ihm, auf der Seite, auf der niemand davorsteht und mehr Platz ist, und nie hinter einem grossen Möbel (im Finale steht dort der Flügel). vor: so weit vor ihm; an der Durchreiche steht sie sonst gerade im Rahmen. seiten: welche in Frage kommen. quer: so weit daneben */
  standort(f, fern, vor, seiten = [1, -1], quer) {
    const w = this.welt, vx = Math.sin(f.w), vz = Math.cos(f.w), p = f.position, D = PLAN.DURCH, luke = D && !fern && w.raum === 'k' && D.offen, R = RAUM[fern || w.raum], rein = (x, a, b) => Math.max(a + 0.35, Math.min(b - 0.35, x)), q = vor ?? (luke ? 0.5 : 0.9), n = quer ?? (luke ? 1.15 : 1.5); let best = null;
    for (const s of seiten) { let x = p.x + vx * q + vz * s * n, z = p.z + vz * q - vx * s * n; if (luke) { if (D.b === 'z') z = Math.max(D.offen[0] + 0.18, Math.min(D.offen[1] - 0.18, z)); else x = Math.max(D.offen[0] + 0.18, Math.min(D.offen[1] - 0.18, x)); } else { x = rein(x, R.x0, R.x1); z = rein(z, R.z0, R.z1); } const d = Math.hypot(x - p.x, z - p.z) - (HINDERNISSE[fern || w.raum].eckig.some(([a, b, c, e]) => (c - a) * (e - b) > 2 && x > a - 0.3 && x < c + 0.3 && z > b - 0.3 && z < e + 0.3) ? 5 : 0) - (seiten.length > 1 ? 2 * this.davor(f, x, z, { x: p.x - vx * 0.35, z: p.z - vz * 0.35 }, fern).length : 0); if (!best || d > best.d) best = { d, x, z, s }; }
    return best;
  }
  /** Die Kamera fliegt gerade mitten durch ihn hindurch */
  steckt(f, kamera) { const p = f.position, K = kamera.position; return Math.hypot(p.x - K.x, p.z - K.z) < 0.55 && steht(f); }
  weg() { this.an = null; if (this.kasten) this.kasten.hidden = true; const ui = this.welt.draht?.ui; if (ui) ui.uhrEck = null; }
  /** Nach dem grossen Bild: dieselbe Bühne noch einmal, nur in das kleine Fenster */
  zeichnen() {
    const e = this.an; if (!e || e.w === null || e.u < 0.35) return; const o = this.ort, u = 0.6 + 0.4 * weich(e.u), b = o.b * u, h = o.h * u, x = o.x + (o.b - b) / 2, y = o.y + (o.h - h) / 2 + (1 - u) * 10, K = this.kamera.position, im = [];
    if (!e.koch && !e.blick) { e.fort ||= new Set(); for (const f of this.davor(this.welt.gaeste.get(e.g), K.x, K.z, this.hin, e.fern)) e.fort.add(f); for (const f of e.fort) if ((f.visible || f.imEck) && steht(f)) { im.push([f, f.visible, f.imEck]); f.visible = f.imEck = false; } }      // Einmal davor, bleibt er weg, bis er selbst umfällt: Sonst blitzte er immer wieder auf
    if (e.ding) for (const schar of [this.welt.gaeste, this.welt.figuren]) for (const f of schar.values()) if ((f.visible || f.imEck) && this.steckt(f, this.kamera)) { im.push([f, f.visible, f.imEck]); f.visible = f.imEck = false; }
    this.malen(this.kamera, e.fern, x, y, b, h, this.welt.grob); for (const [f, da, eck] of im) { f.visible = da; f.imEck = eck; }
  }
  /** Die Bühne mit einer anderen Kamera in ein Rechteck der Leinwand (Punkte von links oben). fern: ein anderer Raum als der, in dem man steht. grob: Auf langsamen Computern füllt das grosse Bild nur einen Teil der Leinwand,
   *  und der Browser streckt sie (schaerfe in welt.js). Was am Bildschirm an seinem Platz sitzen soll, muss darum gleich viel kleiner darauf */
  malen(kamera, fern, x, y, b, h, grob = 1) {
    const w = this.welt, r = w.r, S = w.szene, alt = w.raum, M = this.merke; M.length = 0;
    const D = this.versatz('s') !== null ? PLAN.DURCH : null, G = w.raeume.s, K = w.raeume.k; if (D) { G.position[D.a] = D.d; G.visible = true; K.visible = false; for (const c of S.children) if (c.imEck && !c.visible) { M.push(c); c.visible = true; } }
    const hinein = fern && w.hinein; if (hinein) w.hineinAn(false); if (fern) { for (const c of S.children) if (!c.isLight) { const soll = c === w.raeume[fern] || !!c.imEck; if (c.visible !== soll) { M.push(c); c.visible = soll; } } w.raum = fern; w.licht(); }
    const Q = fern && PLAN.DURCH, heim = Q ? [...w.gaeste.values(), ...w.figuren.values()].filter((f) => f.drueben && !f.imEck && f.imHand !== true && f.parent === S && M.includes(f)) : []; for (const f of heim) { f.position[Q.a] -= fern === 's' ? Q.d : -Q.d; f.visible = true; }
    const selbst = this.an?.ding && !fern && w.figuren.get(w.draht?.ich?.id); if (selbst && !selbst.visible && selbst.imRaum && !this.steckt(selbst, kamera)) { M.push(selbst); selbst.visible = true; }      // Vielleicht trifft es gerade einen selbst: In der Ich-Sicht sieht man sich sonst nie
    const schatten = r.shadowMap.autoUpdate, pfeil = w.pfeil.visible, ring = w.ring.visible; r.shadowMap.autoUpdate = false; w.pfeil.visible = w.ring.visible = false; const R = [x, w.h - y - h, b, h].map((n) => n * grob); r.setScissorTest(true); r.setScissor(...R); r.setViewport(...R); r.render(S, kamera);
    r.setScissorTest(false); r.setViewport(0, 0, ...w.flaeche); r.shadowMap.autoUpdate = schatten; if (D) { G.position[D.a] = 0; G.visible = false; K.visible = true; } w.pfeil.visible = pfeil; w.ring.visible = ring; for (const f of heim) { f.position[Q.a] += fern === 's' ? Q.d : -Q.d; f.visible = false; } for (const c of M) c.visible = !c.visible; if (fern) { w.raum = alt; if (hinein) w.hineinAn(); w.licht(); }
  }
}
