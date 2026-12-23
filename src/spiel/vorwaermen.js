// Damit nichts stockt, wenn man zum ersten Mal durch eine Tür geht. Was die Grafikkarte noch nie gezeichnet hat, muss sie zuerst übersetzen (ein Programm je Art von Werkstoff), einrichten und
// hochladen (Bilder, Ecken). Von selbst geschieht das genau in dem Moment, in dem man es sehen will: Dann steht alles still, auf einem Rechner, der die Seite zum ersten Mal öffnet, sekundenlang.
// Darum geschieht es hier im Voraus, solange man im Menü ist, in kleinen Stücken zwischen zwei Bildern:
//   1. Übersetzen. Das tut der Browser in eigenen Threads, solange niemand auf das Ergebnis wartet. Darum wird nur angestossen und später nachgesehen, ob es fertig ist
//   2. Bilder hochladen, eines nach dem anderen und die grossen in Streifen
//   3. Jedes Programm einmal zeichnen, auf einen einzigen Bildpunkt in der Ecke, den das richtige Bild gleich danach überdeckt. Erst dabei richtet die Grafikkarte es fertig ein
// Wie viel das bringt, misst test/browser/ladezeit.mjs; ob mitten im Spiel doch noch etwas stockt, test/browser/ruckler.mjs.
import { BackSide, BoxGeometry, BufferAttribute, Color, DataTexture, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, PerspectiveCamera, Points, Scene, Vector4 } from 'three';
import { STOFF, glas, weicher } from './stoffe.js';
import { ESSEN } from './essen.js';
import { draussen } from './licht.js';
import { Flammen } from './flammen.js';

const BLICK = new Vector4(), GROSS = 60000, STREIFEN = 4 << 20;      // so viele Bytes Ecken sind für sich allein ein Stück Arbeit, und so viele Bytes eines Bilds
/** Wie die Ecken eines Netzes daliegen: Auch davon hängt ab, was die Grafikkarte einrichten muss. nur: Es zählt bloss, was das Programm davon liest */
const lage = (g, nur) => Object.entries(g.attributes).filter(([n]) => !nur || n in nur).map(([n, a]) => n + a.itemSize + (a.array || a.data.array).constructor.name + (a.normalized ? 'n' : '')).sort().join();
const art = (m) => (m.isInstancedMesh ? (m.instanceColor ? 'iC' : 'i') : m.isPoints ? 'p' : '');
/** Alle Bilder, die ein Werkstoff braucht */
const bilderVon = (s) => (s.uniforms ? Object.values(s.uniforms).map((u) => u.value) : [s.map, s.normalMap, s.roughnessMap, s.metalnessMap, s.aoMap, s.envMap, s.matcap, s.alphaMap]).filter((t) => t?.isTexture && !t.isRenderTargetTexture && t.version > 0);

/** Was im Menü noch nirgends zu sehen ist, im Spiel aber irgendwann: die eigenen Hände, Öl und Wasser, der leuchtende Rand um ein Stück Fleisch … Es zählt nur die Art des Werkstoffs, nicht die Farbe.
 *  Fehlt hier eine, stockt es, wenn sie zum ersten Mal auftaucht. test/browser/ruckler.mjs findet solche: Dort spielt der Blechkoch ganze Abende */
function vorrat() {
  const bild = new DataTexture(new Uint8Array(4), 1, 1), form = new BoxGeometry(0.1, 0.1, 0.1), g = new Group(); bild.needsUpdate = true; form.setAttribute('color', new BufferAttribute(new Float32Array(72), 3));
  const L = [new MeshBasicMaterial(), new MeshBasicMaterial({ side: BackSide }), new MeshBasicMaterial({ side: DoubleSide }), new MeshBasicMaterial({ transparent: true }), new MeshBasicMaterial({ transparent: true, side: DoubleSide }), new MeshBasicMaterial({ map: bild }), new MeshBasicMaterial({ map: bild, transparent: true }),
    new MeshLambertMaterial(), new MeshLambertMaterial({ map: bild, alphaTest: 0.5, vertexColors: true }), new MeshLambertMaterial({ map: bild, side: DoubleSide }), new MeshPhongMaterial(), new MeshPhongMaterial({ flatShading: true }), new MeshPhongMaterial({ transparent: true }), new MeshPhongMaterial({ transparent: true, flatShading: true }), glas(), glas(0xffffff, 0.1, { side: DoubleSide }), ESSEN, ...Object.values(STOFF), ...Object.values(STOFF).map(weicher)];      // weicher: die Figuren der Gäste
  for (const s of L) { const m = new Mesh(form, s); m.castShadow = m.receiveShadow = true; g.add(m); }
  { const d = new Group(); for (const s of [STOFF.matt, STOFF.glanz, STOFF.metall]) d.add(new Mesh(form, s)); g.add(draussen(d)); }      // was vor den Fenstern vorbeizieht
  // Viele gleiche auf einmal, mit und ohne eigene Farbe je Stück (Erbsen am Boden, Kartoffeln im Kessel, ein Strahl Wein, gemalte Punkte): Auch das ist je ein eigenes Programm
  for (const [s, bunt] of [[new MeshPhongMaterial()], [new MeshLambertMaterial()], [new MeshBasicMaterial()], [new MeshBasicMaterial({ transparent: true })], [new MeshBasicMaterial({ transparent: true }), true], [ESSEN]]) { const m = new InstancedMesh(form, s, 1); if (bunt) m.setColorAt(0, new Color()); g.add(m); }
  { const f = new Flammen(1); f.zunge(0, 0, 0, 0.1, 0.1, 1); f.fertig(); g.add(f); } return g;      // Flambierbrenner
}

export class Vorwaermer {
  /** ohneKarte: Das Bild rechnet der Prozessor. Dann stockt es ohnehin, und das Vorwärmen hielte den Anfang nur auf: Auf einem langsamen Rechner dauerte es über eine Minute, bis der Abend begann */
  constructor(r, ohneKarte = false) {
    this.r = r; this.ohneKarte = ohneKarte; this.gl = r.getContext(); this.szene = new Scene(); this.halter = new Group(); this.kamera = new PerspectiveCamera(40, 1, 0.05, 70);
    const l = new DirectionalLight(); l.castShadow = true; l.shadow.intensity = 0; l.shadow.autoUpdate = false; l.shadow.mapSize.set(16, 16); this.licht = l; this.szene.add(new HemisphereLight(), l, l.target, this.halter);      // dieselben Lichter wie im Spiel (welt.js), sonst wären es andere Programme
    this.schlange = []; this.leer = new Set(); this.gesehen = new Set(); this.eingerichtet = new Set(); this.zaun = null; this.geduld = 0; this.amWerk = false; this.eilig = true;      // eilig: Noch schaut niemand zu, da darf ein Bild auch einmal länger dauern
  }
  /** Ist gerade nichts zu tun? (amWerk dagegen: Werden gerade Programme eingerichtet? Dann sagt die Bildzeit nichts über das Gerät) */
  get ruht() { return !this.schlange.length && !this.zaun; }
  /** Bereitet alles vor, was in diesen Dingen steckt, auch das Unsichtbare. Eingelöst, sobald es ohne Stocken gezeichnet werden kann */
  waerme(...dinge) {
    if (this.ohneKarte) return Promise.resolve();
    const proben = []; for (const d of dinge.flat()) d?.traverse((m) => this.sammle(m, proben)); if (!proben.length) return new Promise((fertig) => { if (this.ruht) fertig(); else this.schlange.push(() => { fertig(); }); });
    this.schlange.push(() => { this.amWerk = true; });
    // Anstossen: ein paar je Bild, denn schon das Zusammensetzen des Texts braucht je bis zu einer Tausendstelsekunde
    for (let i = 0; i < proben.length; i += 6) this.schlange.push(() => { for (const p of proben.slice(i, i + 6)) { this.r.compile(p.netz, this.kamera, this.szene); p.programme = [...(this.r.properties.get(p.netz.material).programs?.values() || [])]; } });      // durchsichtig und von beiden Seiten: Das sind zwei Programme
    let seit = 0; this.schlange.push(() => { seit ||= performance.now(); return performance.now() - seit > 8000 || proben.every((p) => p.programme.every((q) => q.isReady())) ? undefined : 'warten'; });      // Meldet sich eine Grafikkarte nie, geht es nach acht Sekunden trotzdem weiter: lieber einmal stocken als gar nicht spielen
    // Nach den Angaben jedes Programms fragen, solange die Grafikkarte nichts anderes tut: Jede Frage wartet auf die Antwort, und später stünde sie hinten an
    for (const p of proben) this.schlange.push(() => { for (const q of p.programme) { q.getUniforms(); q.getAttributes(); } });
    const texturen = new Set(proben.flatMap((p) => bilderVon(p.netz.material))); for (const t of texturen) this.schlange.push(this.hochladen(t));
    for (const p of proben) this.schlange.push(() => { const s = p.netz.material, k = `${p.programme.map((q) => q.id)}|${p.lage}|${lage(p.netz.geometry, p.programme[0]?.getAttributes())}|${s.blending}|${s.transparent}|${s.alphaToCoverage}`, neu = !this.eingerichtet.has(k); if (!neu && !p.gross) return undefined; this.eingerichtet.add(k); this.punkt(p); return 'schwer'; });
    return new Promise((fertig) => this.schlange.push(() => { this.amWerk = false; fertig(); }));
  }
  /** Bringt ein Bild auf die Grafikkarte. Ein grosses, das schon ausgepackt daliegt (nebenan.js), in Streifen: Am Stück hielte es das Spiel bis zu 30 ms auf. Zuerst nur der Platz dafür, am Schluss die
   *  kleineren Stufen. Danach braucht der Browser es nicht mehr: Sechzehn Megabyte je Bild werden frei */
  hochladen(t) {
    const { r, gl } = this; let y = -1; return () => {
      const p = r.properties.get(t), { data, width: b, height: h } = t.image || {}; if (y < 0) { if (p.__version === t.version) return undefined; if (!t.isDataTexture || !data || b < 200) { r.initTexture(t); return b > 200 ? 'schwer' : undefined; } t.source.dataReady = false; try { r.initTexture(t); } finally { t.source.dataReady = true; } y = 0; }
      if (!p.__webglTexture) { y = -1; return 'mehr'; }      // Die Grafikkarte war kurz weg (nachladen): von vorn
      const n = Math.min(h - y, this.eilig ? h : Math.max(1, Math.floor(STREIFEN / (b * 4)))), s = r.state; s.bindTexture(gl.TEXTURE_2D, p.__webglTexture); s.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); s.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); s.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, b, n, gl.RGBA, gl.UNSIGNED_BYTE, data, y * b * 4); y += n; if (y < h) return 'mehr'; gl.generateMipmap(gl.TEXTURE_2D); if (t.userData.nochmal) { t.image = { data: null, width: b, height: h, complete: false }; this.leer.add(t); } return 'schwer';
    };
  }
  /** Der Browser hat uns die Grafikkarte weggenommen und wieder gegeben (das Telefon war im Hosensack): Three.js richtet alles neu ein, aber die grossen Bilder muss man noch einmal auspacken */
  nachladen() { this.zaun = null; for (const t of this.leer) t.userData.nochmal().then((bild) => { t.image = bild; t.needsUpdate = true; }, () => {}); this.leer.clear(); }
  /** Eine andere Arbeit, die sonst mitten im Spiel aufhielte: höchstens eine je Bild */
  nebenbei(fn) { this.schlange.push(() => { fn(); return 'schwer'; }); }
  /** Alles, was später im Spiel auftaucht, dazu die Schatten in den Minispielen: Sie haben ihr eigenes kleines Programm */
  waermeVorrat() {
    this.vorrat ||= vorrat(); const alles = this.waerme(this.vorrat); if (!this.schattenDa) { this.schattenDa = true; const m = this.vorrat.children[0].clone(); this.schlange.push(() => { this.r.shadowMap.needsUpdate = this.licht.shadow.needsUpdate = true; this.punkt({ netz: m, ab: 0 }); return 'schwer'; }); } return alles;
  }
  /** Ein Stellvertreter für jeden Werkstoff eines Netzes, den es in dieser Form noch nicht gab. Er teilt sich Ecken und Werkstoff mit dem Original */
  sammle(m, proben) {
    const g = m.geometry; if (!g?.attributes?.position || !m.material || m.isSprite || m.isLine) return; const M = [m.material].flat(), L = lage(g), gross = !this.gesehen.has(g.uuid) && Object.values(g.attributes).reduce((n, a) => n + (a.array?.byteLength || 0), 0) > GROSS; this.gesehen.add(g.uuid);
    M.forEach((s, i) => {
      const k = `${s.uuid}|${s.version}|${art(m)}|${L}`, neu = !this.gesehen.has(k); if (!neu && !(gross && !i)) return; this.gesehen.add(k);
      const n = m.isInstancedMesh ? new InstancedMesh(g, s, 1) : m.isPoints ? new Points(g, s) : new Mesh(g, s); if (m.isInstancedMesh && m.instanceColor) n.instanceColor = new InstancedBufferAttribute(new Float32Array(3), 3); n.frustumCulled = false; n.receiveShadow = m.receiveShadow; n.castShadow = m.castShadow;
      proben.push({ netz: n, lage: art(m), gross: gross && !i, ab: M.length > 1 ? g.groups.find((q) => q.materialIndex === i)?.start || 0 : 0 });
    });
  }
  /** Zeichnet ein einziges Dreieck davon auf einen einzigen Bildpunkt */
  punkt({ netz, ab }) {
    const r = this.r, g = netz.geometry, { start, count } = g.drawRange, zahl = g.instanceCount, klar = r.autoClear; g.setDrawRange(ab, 3); if (zahl !== undefined) g.instanceCount = Math.min(zahl, 1);
    this.halter.add(netz); r.getViewport(BLICK); r.autoClear = false; r.setScissorTest(true); r.setScissor(0, 0, 1, 1); r.setViewport(0, 0, 1, 1); try { r.render(this.szene, this.kamera); } finally {
      r.setScissorTest(false); r.setViewport(BLICK); r.autoClear = klar; this.halter.remove(netz); g.setDrawRange(start, count); if (zahl !== undefined) g.instanceCount = zahl; }
  }
  /** Vor jedem Bild ein Stück. Nach jeder schweren Arbeit wartet die Schlange, bis die Grafikkarte sie wirklich hinter sich hat: Sonst staut sich alles, und das nächste Bild kommt doch zu spät */
  schritt() {
    if (this.zaun) { const gl = this.gl; if (gl.getSyncParameter(this.zaun, gl.SYNC_STATUS) !== gl.SIGNALED && ++this.geduld < 60) return; gl.deleteSync(this.zaun); this.zaun = null; }
    const ende = performance.now() + (this.eilig ? 40 : 5); let schwer = 0;
    while (this.schlange.length && performance.now() < ende) {
      let was; try { was = this.schlange[0](); } catch (e) { console.error('Vorwärmen:', e); } if (was === 'warten') return; if (was !== 'mehr') this.schlange.shift();      // Geht eine Arbeit schief, stockt es dort später vielleicht. Das Spiel darf daran nicht hängen bleiben
      if ((was === 'schwer' || was === 'mehr') && ++schwer >= (this.eilig ? 8 : 1)) { this.zaun = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0); this.gl.flush(); this.geduld = 0; return; }
    }
  }
}
