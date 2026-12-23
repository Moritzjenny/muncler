// Wie sich die flinke Küche anfühlt (die Regeln dazu stehen in gemeinsam/flink.js). Zu jedem Handgriff gehört ein Schlag, ein Klang und etwas, das fliegt: Das Messer saust aufs Brett, die Pfanne
// wirft alles in die Luft, die Flasche spritzt, über der Spüle schäumt es, und was man nimmt oder hinlegt, fliegt den Weg, statt plötzlich dort zu sein.
// Entschieden wird hier nichts: Wo etwas liegt, sagt der Zustand. Das hier ist nur der Weg dorthin, und er kostet je Bild ein paar Rechnungen.
import { Group, Quaternion, Vector3 } from 'three';
import { STATIONEN, PLAN } from '../gemeinsam/grundriss.js';
import { ZUTATEN, FLINK } from '../gemeinsam/daten.js';
import { vorrechnen, hatDressing } from '../gemeinsam/flink.js';
import { neuesStueck } from '../gemeinsam/form.js';
import { LEITER, regeln } from '../gemeinsam/orte/index.js';
import { stueckNetz, tellerNetz, tablettNetz, aufTabletts } from './essen.js';
import { FARBE } from './teilchen.js';
import * as G from './geraete.js';

/** Der Klang dazu: Ereignis → [Klang, laut]. Was dabei noch klingt (das Zischen, wenn alles wieder in der Pfanne landet), kommt aus ereignis() */
export const FLINKKLANG = { zack: ['zack', 0.8], wendet: ['wusch', 1.6], ruehrt: ['blubb'], portion: ['legt', 0.8], drauf: ['spritz', 1.3], abwasch: ['platsch', 0.6], belegt: ['legt', 0.35] };
/** Was ein Hieb braucht, im Voraus gerechnet: je Zutat und Sorte ein Stück Arbeit für vorwaermen.js. Sonst stockte das Bild beim ersten ZACK mit jeder Kartoffelsorte. Wird überall von Hand geschnitten, braucht es das nicht */
export const vorrat = () => !LEITER.some((o) => regeln(o.id).flink) ? [] : vorrechnen((z, v, teile) => { stueckNetz(neuesStueck(0, z, v), true); for (const s of teile || []) stueckNetz({ ...neuesStueck(0, z, v), s: [...s] }, true); });

/** So lange (Sekunden) sind die Knöpfe nach dem eigenen Handgriff blass: Genau dort, wo sie stehen, fliegt jetzt etwas */
const FREI = { zack: 0.45, wendet: 0.55, ruehrt: 0.5, portion: 0.32, zisch: 0.3, platsch: 0.3, drauf: 0.42, schoepft: 0.3, belegt: 0.25, tortenstueck: 0.45, roesti: 0.3 };
const OEL = 0xe8c46a, GLUT = 0xff9a2a, P = new Vector3(), V = new Vector3(), Q1 = new Quaternion(), Q2 = new Quaternion(), HOCH = new Vector3(0, 1, 0), VORN = new Vector3(0, 0, 1), STIEL = [0.42, 0.125, 0.3];      // STIEL: dort packt man den Pfannenstiel
const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), weich = (x) => { const u = klemm(x, 0, 1); return u * u * (3 - 2 * u); }, Z = (a, b) => a + Math.random() * (b - a);
/** Durch diese Stellen: [[Zeit, Wert], …] */
const kurve = (l, u) => { let i = 1; while (i < l.length - 1 && l[i][0] < u) i++; const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * weich((u - a[0]) / (b[0] - a[0])); };
const lagen = (...haufen) => new Map(haufen.flatMap((h) => [...h.netze].map(([i, m]) => [i, { p: [...m.userData.p], q: [...m.userData.q] }])));      // so liegt jetzt alles: Der neue Zustand kommt erst mit dem nächsten Bild
/** Was da drauf muss: Farbe, Werkzeug und wo man es hält */
const DRAUF = { salz: { bau: () => G.salzstreuer(), griff: [0, 0.05, 0], farbe: 0xffffff, korn: 0.005 }, kaese: { bau: () => G.kaesereibe(), griff: [0, 0.1, 0.02], farbe: 0xf6e3a1, korn: 0.008 } };
const sauceVon = (was, teile) => { const f = was === 'sauce2' ? PLAN.TUNKE2.farbe : PLAN.TUNKE?.farbe ?? (hatDressing(teile) ? 0xe9cf7a : 0x6e2d0c); return PLAN.TUNKE ? { bau: () => G.ketchupflasche(f), griff: [-0.02, 0.19, 0], farbe: f, korn: 0.012 } : { bau: () => G.sauciere(f), griff: [0.17, 0.1, 0], farbe: f, korn: 0.012 }; };

export class Flink {
  constructor(welt) { this.welt = welt; this.l = []; }
  /** Etwas, das kurz läuft: fn(u) in jedem Bild, u von 0 bis 1, die 1 kommt immer. Läuft unter diesem Namen schon etwas, ist es damit zu Ende. ab: erst in so vielen Sekunden */
  lauf(name, dauer, fn, ab = 0) { const i = this.l.findIndex((x) => x.name === name); if (i >= 0) this.l.splice(i, 1)[0].fn(1); this.l.push({ name, dauer, fn, t: -ab }); }
  nach(sek, fn) { this.lauf({}, 0.001, (u) => { if (u >= 1) fn(); }, sek); }
  klang(name, laut, raum) { const D = this.welt.draht; D?.ton.klang(name, laut, raum && raum !== this.welt.raum ? raum : null); }

  nah(wer) { const W = this.welt; return W.ichSicht && wer === W.draht?.ich.id; }
  /** Wo dieser Punkt im Bild der eigenen Hände liegt: am selben Fleck auf dem Schirm, aber in Griffweite (sie haben ihre eigene Kamera) */
  imBild(p, tief = 0.6) { const W = this.welt, K = W.kamera; V.copy(p); K.updateMatrixWorld(); K.worldToLocal(V); const l = tief / Math.max(0.35, -V.z), f = l * Math.tan(W.handKamera.fov * Math.PI / 360) / Math.tan(K.fov * Math.PI / 360); return [klemm(V.x * f, -0.2, 0.36) / (W.haende?.scale.x || 1), klemm(V.y * f, -0.3, 0.14), -tief]; }
  greift(art, q, hoch = 0.03, tief = 0.6) { this.welt.haende?.greifen(art, this.imBild(new Vector3(q.x, q.h + hoch, q.z), tief)); }
  /** Wo die Hände dieses Kochs in der Welt sind. In der Ich-Sicht: dort, wo man die eigenen sieht */
  haendeVon(wer, o = new Vector3()) { const W = this.welt, f = W.figuren.get(wer); if (this.nah(wer)) { W.kamera.updateMatrixWorld(); return W.kamera.localToWorld(o.set(0.1, -0.24, -0.55)); } return f ? f.hand.getWorldPosition(o) : null; }
  /** Die Haufen in den Händen dieses Kochs: bei der Figur, und ist man es selbst, auch im Bild der eigenen Hände. [Haufen, Tellerbild oder null, liegt vor der Kamera] */
  tragend(wer) { const W = this.welt, l = []; for (const [g, eigen] of [[W.figuren.get(wer)?.hand.children[0], false], [this.nah(wer) ? W.handHalter.children[0] : null, true]]) for (const x of g?.children || []) if (x.haufen || x.netze) l.push([x.haufen || x, x.haufen ? x : null, eigen]); return l; }

  /** Was dieser Koch jetzt in den Händen hat, kam eben von dort: Es fliegt ihm in die Hände. Was er schon hatte, hüpft ein wenig */
  indieHand(wer, q, dauer, { hoch = 0.12, ab = 0, lose = false } = {}) {
    const von = lagen(...this.tragend(wer).map((x) => x[0]));
    this.lauf('hand' + wer, dauer, (u) => { for (const [h, teller, eigen] of this.tragend(wer)) { if (lose && teller) continue; P.set(q.x, (q.h || 0.9) + 0.05, q.z); if (eigen) P.fromArray(this.imBild(P, 0.8)); h.updateWorldMatrix(true, false); h.worldToLocal(P); h.huepft(u, { hoch, her: P.toArray(), von, alt: 0.25 }); } }, ab);
  }
  /** Was neu in diesem Gefäss ist, kam aus den Händen dieses Kochs. Was schon drin lag, hüpft ein wenig */
  insGefaess(id, wer, dauer, hoch = 0.12) {
    const h = this.welt.gef[id]?.h; if (!h || this.welt.mini?.z === id) return; const von = lagen(h), o = this.haendeVon(wer, P), her = o ? h.worldToLocal(o).toArray() : [0, 0.3, 0.2];
    this.lauf('gef' + id, dauer, (u) => h.huepft(u, { hoch, her, von, alt: 0.25 }));
  }
  /** In der Sicht von oben steht man meist selbst davor: Dort muss alles höher fliegen, damit es über der Kochmütze zu sehen ist */
  hoch(ich, oben) { return this.welt.ichSicht ? ich : oben; }
  /** Splitter: von oben gesehen höher und grösser */
  splitter(q, y, farbe, n, kraft = 1) { const oben = this.welt.ichSicht ? 1 : 1.45, f = (this.farben ||= {})[farbe] ||= FARBE.WEISS.clone().set(farbe); for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, v = Z(0.25, 1.25) * kraft; this.welt.teilchen.matt.dazu({ x: q.x, y, z: q.z, vx: Math.cos(w) * v, vy: Z(1.1, 2.5) * kraft * oben, vz: Math.sin(w) * v, g: -9, boden: q.h + 0.005, r: Z(0.007, 0.019) * oben, ab: 0.75, zeit: Z(0.45, 0.85), f }); } }

  ereignis(m, stand) {
    const W = this.welt, T = W.teilchen, q = STATIONEN[m.z]; if (!q || q.raum !== W.raum) return;
    const ich = m.wer === stand.ich, nah = this.nah(m.wer), f = W.figuren.get(m.wer), y = q.h + 0.05, heiss = q.rost ? GLUT : OEL, B = W.gef[m.z];
    const ruck = (selbst, andere = 0) => { W.wackel = Math.max(W.wackel, (ich ? selbst : andere) * (W.ichSicht ? 1 : 1.8)); };      // von oben ist man weiter weg: Dort muss es mehr wackeln, damit man es merkt
    if (ich && FREI[m.e] && !W.mini) this.frei = FREI[m.e];
    switch (m.e) {
      case 'zack': {
        const farben = (m.zutaten || []).map((x) => ZUTATEN[x]), n = Math.min(28, 10 + m.n); if (nah) this.greift('hieb', q); if (B?.m) this.lauf('messer' + m.z, 0.46, (u) => { B.m.visible = !nah || u >= 1; this.messer(B.m, u, q, f?.position, this.hoch(0.4, 0.8)); });
        this.nach(0.055, () => { for (const z of farben) { this.splitter(q, y, z.schnitt, Math.ceil(n / farben.length), 1.1); this.splitter(q, y, z.haut, 6, 0.9); } T.puff(q.x, y, q.z, 4, FARBE.HELL, 0.5); ruck(0.42, 0.12); }); this.indieHand(m.wer, q, this.hoch(0.38, 0.5), { hoch: this.hoch(0.2, 0.8), ab: 0.05 }); if (ich) this.ruf('zack', q); break;
      }
      case 'wendet': {
        if (!B || W.mini?.z === m.z) break; const von = lagen(B.h), p = B.p; if (nah) this.greift(q.rost ? 'wenden' : 'schwenken', q); this.splitter(q, y, heiss, 8, 0.6);
        // Die Pfanne: vorne herunter, dann ein Ruck hoch und zurück, und alles darin überschlägt sich. Auf dem Rost geht es mit dem Wender
        const D = this.hoch(0.5, 0.64), hoch = this.hoch(q.rost ? 0.2 : 0.3, 0.8); this.lauf('gef' + m.z, D, (u) => {
          B.h.huepft(klemm((u - 0.12) / 0.78, 0, 1), { hoch, von }); if (q.rost) return; const vor = f && f.position.z < q.z ? -1 : 1;
          p.rotation.x = vor * kurve([[0, 0], [0.14, -0.2], [0.36, 0.34], [0.75, -0.05], [1, 0]], u); p.position.set(0, kurve([[0, 0], [0.14, 0.02], [0.36, 0.13], [0.72, 0], [0.84, 0.012], [1, 0]], u), vor * kurve([[0, 0], [0.14, -0.05], [0.36, 0.06], [0.8, 0], [1, 0]], u));
          if (nah && W.haende) { p.updateWorldMatrix(true, false); W.haende.ziel = this.imBild(p.localToWorld(P.fromArray(STIEL)), 0.56); }
        });
        this.nach(D * 0.76, () => { this.splitter(q, y, heiss, 18, 0.9); T.puff(q.x, y, q.z, 8, FARBE.HELL, 0.75); this.klang('zisch', 0.9, q.raum); ruck(0.22, 0.06); }); break;
      }
      case 'ruehrt': {
        if (!B) break; if (nah) this.greift('ruehren', q, 0.31); else this.zeug('kelle' + m.z, G.kelle, 0.6, W.szene, (g, u) => { const w = u * 10; g.position.set(q.x + Math.cos(w) * 0.07, q.h + 0.12, q.z + Math.sin(w) * 0.07); g.rotation.set(0.12, 0, 0.1); g.scale.setScalar(0.9); });
        this.lauf('gef' + m.z, 0.62, (u) => { B.h.rotation.y = u >= 1 ? 0 : weich(u) * Math.PI * 2; }); for (const d of [0.12, 0.26, 0.4]) this.nach(d, () => { this.splitter(q, y + 0.12, 0xbfe6ff, 4, 0.5); this.klang('blubb', 0.8, q.raum); }); if (m.salz) this.nach(0.2, () => { this.splitter(q, y + 0.25, 0xffffff, 14, 0.5); this.klang('salz', 1, q.raum); }); break;
      }
      case 'portion': {
        this.indieHand(m.wer, q, m.vorbei ? 0.42 : this.hoch(0.36, 0.46), { hoch: this.hoch(m.vorbei ? 0.3 : 0.18, 0.62) }); if (m.vorbei) { this.klang('nimmt', 0.8, q.raum); T.sterne(q.x, y + 0.1, q.z, 5); } else if (['pfanne', 'topf', 'fritteuse'].includes(q.art)) T.puff(q.x, y + 0.05, q.z, 5, FARBE.HELL, 0.6);
        for (const id of m.mit || []) { const o = STATIONEN[id]; if (o?.raum === W.raum) T.puff(o.x, o.h + 0.1, o.z, 5, FARBE.HELL, 0.6); } break;      // mit: Auch dort hat er eben etwas herausgenommen
      }
      case 'nimmt': if (q.art !== 'boden') this.indieHand(m.wer, q, this.hoch(0.28, 0.36), { hoch: this.hoch(0.08, 0.4), lose: true }); break;
      case 'zisch': case 'platsch': this.insGefaess(m.z, m.wer, 0.32, this.hoch(0.12, 0.5)); this.nach(0.2, () => { if (m.e === 'zisch') { this.splitter(q, y + (q.art === 'fritteuse' ? 0.12 : 0), heiss, 14, 0.75); ruck(0.12); } else this.splitter(q, y + 0.14, 0xbfe6ff, 12, 0.7); }); break;
      case 'klirr': {      // vom Tisch auf den Stapel in der Hand
        if (m.vorbei) T.sterne(q.x, y + 0.1, q.z, 5); (m.tische || []).forEach((id, i) => { const o = STATIONEN[id], hoch = this.hoch(0.16, 0.75); this.zeug('geschirr' + id, aufTabletts() ? tablettNetz : tellerNetz, this.hoch(0.3, 0.44), W.szene, (g, u) => { const h = this.haendeVon(m.wer, P); if (!h) return; const v = weich(u); g.position.set(o.x + (h.x - o.x) * v, o.h + 0.02 + (h.y - o.h) * v + Math.sin(Math.PI * u) * hoch, o.z + (h.z - o.z) * v); g.rotation.x = Math.sin(Math.PI * u) * 0.7; }, i * 0.07); }); break;
      }
      case 'legt': if (q.art === 'brett') this.insGefaess(m.z, m.wer, 0.26, 0.08); break;
      case 'drauf': if (!m.spender) this.giessen(m, stand, q); break;
      case 'schoepft': { const h = B?.teller?.haufen; if (h) { const von = lagen(h); this.lauf('gef' + m.z, 0.3, (u) => h.huepft(u, { hoch: 0.02, her: [0, 0.22, 0], von })); } if (nah) this.greift('ruehren', q, 0.12); this.splitter(q, y, ZUTATEN[m.zutat]?.schnitt ?? 0xfff3cf, 6, 0.5); break; }
      case 'belegt': if (nah) this.greift('eine', q); this.splitter(q, y, m.gut ? 0xffd76a : 0xfff3cf, 6, 0.55); break;
      case 'tortenstueck': if (W.mini?.z === m.z) break; if (nah) this.greift('hieb', q, 0.1); this.nach(0.055, () => { this.splitter(q, y + 0.12, ZUTATEN.torte.schnitt, 14, 0.7); ruck(0.2); }); this.indieHand(m.wer, q, this.hoch(0.38, 0.5), { hoch: this.hoch(0.12, 0.6), ab: 0.05 }); break;
      case 'roesti': if (W.mini?.z === m.z) break; if (nah) this.greift('wenden', q); if (B?.h) { const von = lagen(B.h); this.lauf('gef' + m.z, 0.3, (u) => B.h.huepft(u, { hoch: this.hoch(0.05, 0.4), her: [0, 0.12, 0], von })); } this.splitter(q, y, OEL, 14, 0.8); ruck(0.2); break;
    }
  }
  /** Ein Zuruf in grossen Buchstaben, dort, wo es knallt (neben den Knöpfen, nicht darüber), und nicht jedes Mal derselbe */
  ruf(was, q) { const W = this.welt, l = FLINK.rufe[was], o = W.ichSicht ? null : W.schirm(q.x, q.h, q.z), breit = W.b; W.draht?.ui.ruf(l[(this.nr = (this.nr ?? -1) + 1) % l.length], 'fk', o ? [klemm(o.x + breit * 0.1, 90, breit - 90), o.y + 6] : [breit * 0.37, W.h * 0.47]); }

  /** Das Messer, das sonst hinten auf dem Brett liegt: hoch, herunter, einen Augenblick im Holz zittern, zurück. Der Griff zeigt zu dem, der es führt. Oben ist es sofort: Der Druck auf die Taste war schon das Ausholen */
  messer(m, u, q, wer, h) {
    const R = (m.userData.ruhe ||= { p: m.position.clone(), q: m.quaternion.clone() }); if (u >= 1) { m.position.copy(R.p); m.quaternion.copy(R.q); return; }
    const w = wer ? Math.atan2(q.z - wer.z, wer.x - q.x) + 0.3 : -1.6, hoch = u < 0.05 ? 1 : u < 0.13 ? 1 - ((u - 0.05) / 0.08) ** 2 : 0, weg = 1 - weich((u - 0.62) / 0.38), zittern = u > 0.13 && u < 0.45 ? Math.sin(u * 190) * 0.05 * (1 - (u - 0.13) / 0.32) : 0;
    Q1.setFromAxisAngle(HOCH, w).multiply(Q2.setFromAxisAngle(VORN, -0.75 * hoch + zittern)); m.quaternion.copy(R.q).slerp(Q1, weg); P.set(Math.cos(w) * 0.07, 0.006 + hoch * h, -Math.sin(w) * 0.07); m.position.copy(R.p).lerp(P, weg);
  }
  /** Ein Werkzeug, das nur für diesen Handgriff im Bild ist */
  zeug(name, bau, dauer, eltern, fn, ab = 0) { let g = null; this.lauf('zeug' + name, dauer, (u) => { if (u >= 1) { g?.removeFromParent(); return; } if (!g) { g = new Group(); g.add(bau()); eltern.add(g); } fn(g, u); }, ab); }
  /** Sauce, Salz und Käse: Die Flasche kreist über dem Teller, und wo sie war, bleibt etwas liegen. Der Teller steht auf dem Pass, oder jemand hält ihn */
  giessen(m, stand, q) {
    const W = this.welt, T = W.teilchen, s = stand.z.sp[m.wer], hand = s?.hand?.art === 'teller', eigen = hand && this.nah(m.wer), l = m.was.filter((x) => x !== 'drehen'), D = 0.44 / (l.length || 1), C = new Vector3(), teile = (hand ? s.hand : stand.z.gef[m.z]?.teller)?.teile || [];
    const wo = () => { if (eigen) return C.copy(W.handHalter.children[0]?.position || P.set(0, -0.2, -0.52)); if (hand) return W.figuren.get(m.wer)?.hand.getWorldPosition(C) || C.set(q.x, q.h, q.z); return C.copy(W.gef[m.z].teller.position); };
    const teller = () => [...this.tragend(m.wer).map((x) => x[1]), hand ? null : W.gef[m.z]?.teller].filter(Boolean);
    l.forEach((x, i) => {
      const A = DRAUF[x] || sauceVon(x, teile), sauce = x.startsWith('sauce'), k = eigen ? 0.62 : 1, farbe = (this.farben ||= {})[A.farbe] ||= FARBE.WEISS.clone().set(A.farbe);
      this.zeug(m.wer + x, A.bau, D, eigen ? W.handSzene : W.szene, (g, u) => {
        const o = wo(), w = u * 11, r = 0.06 * k, cx = Math.cos(w) * r, cz = Math.sin(w) * r, tief = weich(u * 6) * weich((1 - u) * 6); g.scale.setScalar(k);
        if (sauce) { g.rotation.set(0, -0.35, 0.2 + 0.62 * tief); g.position.set(o.x + cx + 0.175 * k, o.y + (0.16 + 0.05 * tief) * k, o.z + cz + 0.065 * k); } else { g.rotation.set(0, 0, 2.6); g.position.set(o.x + cx, o.y + (0.3 + Math.sin(u * 60) * 0.02) * k, o.z + cz); }
        if (eigen) { g.updateMatrixWorld(); if (W.haende) { W.haende.ziel = g.localToWorld(P.fromArray(A.griff)).toArray(); W.haende.ziel[0] /= W.haende.scale.x; } return; }
        for (let n = T.rate('drauf' + m.wer, 70, 1 / 60); n > 0; n--) T.matt.dazu({ x: o.x + cx, y: o.y + 0.16, z: o.z + cz, vx: 0, vy: -0.6, vz: 0, g: -9, r: A.korn, hoch: sauce ? 2.2 : 1, zeit: 0.18, ab: 0.95, f: farbe });
      }, i * D);
      if (sauce) this.lauf('sauce' + x + m.wer, D, (u) => { for (const t of teller()) { const s = t[x]; if (s) s.count = Math.ceil((s.alle ?? s.count) * Math.min(1, u * 1.15)); } }, i * D);
      else if (x === 'salz') this.nach(i * D + 0.05, () => this.klang('salz', 1, q.raum));
      this.nach((i + 1) * D - 0.04, () => { if (eigen) return; const o = wo(); this.splitter({ x: o.x, z: o.z, h: o.y }, o.y + 0.03, A.farbe, 7, 0.5); });
    });
    if (eigen) W.haende?.greifen('giessen');
  }

  /** Jedes Bild: was gerade läuft, und wer am Schrubben ist */
  schritt(dt, z) {
    const W = this.welt, T = W.teilchen, blass = (this.frei = (this.frei || 0) - dt) > 0; if (blass !== this.blass) { this.blass = blass; W.draht?.ui.blass(blass); } for (const x of [...this.l]) { x.t += dt; if (x.t < 0) continue; const u = Math.min(1, x.t / x.dauer); if (u >= 1) { const i = this.l.indexOf(x); if (i < 0) continue; this.l.splice(i, 1); } x.fn(u); }
    for (const id in z.sp) {
      const s = z.sp[id], t = s.tut; if (!t || !['waschen', 'abspuelen'].includes(t.art) || !(z.t < t.bis + 0.1)) continue; const q = STATIONEN[t.z]; if (q?.raum !== W.raum) continue;
      for (let n = T.rate('schaum' + id, 34, dt); n > 0; n--) T.matt.dazu({ x: q.x + Z(-0.21, 0.21), y: q.h + 0.02, z: q.z + Z(-0.15, 0.15), vx: Z(-0.25, 0.25), vy: Z(0.5, 1.4), vz: Z(-0.25, 0.25), g: -3.2, r: Z(0.02, 0.052), waechst: 0.4, zeit: 0.55, f: Math.random() < 0.3 ? FARBE.WASSER : FARBE.WEISS });
      if (T.rate('schrubb' + id, 5.5, dt)) this.klang('schrubb', 2.2, q.raum); if (this.nah(id)) W.haende?.arbeite('waschen', this.imBild(P.set(q.x, q.h + 0.02, q.z), 0.62));
    }
  }
}
