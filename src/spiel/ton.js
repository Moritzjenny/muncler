// Musik und Geräusche entstehen im Browser. An der Schwingtür wechseln die
// Perspektiven, die Band spielt im selben Takt weiter.
import { spieleTakt, setzeTempo, TAKT } from './musik.js';
import { PLAN } from '../gemeinsam/grundriss.js';
import { polka, SCHLAG, platzFrei, fanfare } from './orte/chilbi/eintracht.js';
import { galoppTakt } from './galopp.js';
import { ORTSFIGUREN } from './orte/figuren.js';
import { GAESTE } from '../gemeinsam/daten.js';

const Z = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)], hz = (n) => 440 * 2 ** ((n - 69) / 12);

const STIMME = {
  ...Object.fromEntries(Object.entries(ORTSFIGUREN).map(([id, g]) => [id, g.stimme])),
  baron: 92, madame: 225, direktor: 108, graefin: 250, monsieur: 135, tante: 190, professor: 118, signora: 270,
  kapitaen: 86, diva: 290, maestro: 155, baronin: 207, krokant: 127, lady: 172,
  kritiker: 100, koch0: 150, koch1: 178, koch2: 128, koch3: 205 };
const VOKAL = { a: [800, 1250], e: [420, 2000], i: [300, 2300], o: [450, 850], u: [330, 750], ö: [400, 1500], ü: [290, 1800], ä: [620, 1750] };

// Je Raum: Lautstärke, wenn man drin steht; Rest durch die geschlossene Tür; wie dumpf dieser Rest ist (Hz)
const DURCH = { k: [1.5, 0.21, 520], s: [1, 0.15, 420] };
/** Wie laut der Galopp in der Küche und im Saal ist, gemessen neben der gewöhnlichen Musik. An der Chilbi spielen Bläser, und die sind durch die Klappe ohnehin nah */
const GALOPP = [{ k: 0.62, s: 0.66 }, { k: 0.9, s: 0.85 }];

/** BÜÄÄRPS (n: 0 bis 1, je länger der Hund war): eine tiefe Stimme aus Sägezahn und Rauschen, die durch den Mund von Ü über Ä nach A wandert und dabei immer langsamer flattert. Vorne ein B, hinten ein PS */
function ruelps(T, t, k, n, z) {
  const c = T.c, d = 0.62 + n * 1.35, e = t + d, f0 = 112 - n * 30, mund = c.createGain(), aus = c.createGain(), wabbel = c.createOscillator(), hub = c.createGain(); aus.gain.setValueAtTime(0.0001, t); aus.gain.linearRampToValueAtTime(1.15 * k, t + 0.05); aus.gain.setValueAtTime(1.15 * k, t + d * 0.72); aus.gain.linearRampToValueAtTime(0.0001, e); aus.connect(z);
  mund.gain.value = 0.55; wabbel.type = 'sawtooth'; wabbel.frequency.setValueAtTime(41, t); wabbel.frequency.linearRampToValueAtTime(27, t + d * 0.6); wabbel.frequency.linearRampToValueAtTime(13, e); hub.gain.setValueAtTime(0.25, t); hub.gain.linearRampToValueAtTime(0.52, t + d * 0.5); wabbel.connect(hub).connect(mund.gain); wabbel.start(t); wabbel.stop(e + 0.05);
  for (const [art, m, l] of [['sawtooth', 1, 0.6], ['square', 0.5, 0.32], ['sawtooth', 1.012, 0.35]]) { const o = c.createOscillator(), g = c.createGain(); o.type = art; g.gain.value = l; o.frequency.setValueAtTime(f0 * 1.35 * m, t); o.frequency.exponentialRampToValueAtTime(f0 * m, t + d * 0.22); o.frequency.linearRampToValueAtTime(f0 * 1.08 * m, t + d * 0.5); o.frequency.exponentialRampToValueAtTime(f0 * 0.6 * m, e); o.connect(g).connect(mund); o.start(t); o.stop(e + 0.05); }
  { const s = c.createBufferSource(), g = c.createGain(); s.buffer = T.rausch; s.loop = true; g.gain.value = 0.3; s.connect(g).connect(mund); s.start(t); s.stop(e + 0.05); }
  for (const [weg, breit, l] of [[[290, 620, 760, 420], 4, 2.1], [[1650, 1500, 1180, 900], 6, 0.8], [[2500, 2450, 2500, 2300], 7, 0.25]]) { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = breit; b.frequency.setValueAtTime(weg[0], t); b.frequency.linearRampToValueAtTime(weg[1], t + d * 0.28); b.frequency.linearRampToValueAtTime(weg[2], t + d * 0.62); b.frequency.linearRampToValueAtTime(weg[3], e); g.gain.value = l; mund.connect(b).connect(g).connect(aus); }
  T.ton_(t, 170, 62, 0.09, 0.8 * k, 'sine', z); T.wisch(e - 0.03, 0.34 * k, z, 900, 0.05, 1); T.wisch(e + 0.02, 0.3 * k, z, 4600, 0.16, 0.9);
}
export class Ton {
  constructor() { this.c = null; this.werte = { musik: 0.55, effekte: 0.8 }; this.wo = 's'; this.hektik = 0; this.hoch = 1; this.tempo = 1; this.eilt = 1; this.stumm = false; this.rennt = null; this.tubaZu = false; this.an = true; this.spieler = { k: null, s: null }; }
  /** Erst nach dem ersten Klick oder Tastendruck erlaubt der Browser Ton */
  /** Bei jedem Klick und jeder Taste: Vorher darf der Browser keinen Ton machen */
  start() { this.aufbauen(); if (this.c?.state === 'suspended' && this.an) this.c.resume(); }
  aufbauen() {
    if (this.c) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = (this.c = new C({ latencyHint: 'interactive' })); this.haupt = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -9; k.knee.value = 8; k.ratio.value = 9; k.attack.value = 0.003; k.release.value = 0.14; const aus = (this.lautsprecher = c.createGain()); aus.gain.value = navigator.webdriver ? 0 : 1; this.haupt.connect(k).connect(aus).connect(c.destination);      // Spielt ein Testskript, bleibt es still, in jedem Browser: Am selben Rechner arbeitet jemand. Gerechnet wird der Ton trotzdem
    const puffer = (name) => { const l = this.gewuerfelt(name), b = c.createBuffer(l.length, l[0].length, c.sampleRate); l.forEach((x, i) => b.copyToChannel(x, i)); return b; }; this.rausch = puffer('rausch'); this.knister = puffer('knister');
    const raum = (hall, nass) => { const ein = c.createGain(), tief = c.createBiquadFilter(), aus = c.createGain(), v = c.createConvolver(), w = c.createGain(); v.buffer = puffer(hall); tief.type = 'lowpass'; tief.frequency.value = 18000; tief.Q.value = 0.3; w.gain.value = nass; ein.connect(tief); ein.connect(v); v.connect(w).connect(tief); tief.connect(aus).connect(this.haupt); const m = c.createGain(), f = c.createGain(); m.connect(ein); f.connect(ein); return { ein, tief, aus, musik: m, effekt: f }; };
    this.kanal = { k: raum('hallKueche', 0.35), s: raum('hallSaal', 0.5) }; this.nah = c.createGain(); this.nah.connect(this.haupt); const ui = c.createGain(); ui.gain.value = 0.25; this.nah.connect(ui).connect(this.kanal.k.ein);
    this.dauer = { braten: this.schleife(this.knister, 'bandpass', 5200, 0.5), fett: this.schleife(this.rausch, 'highpass', 6500, 0.4), herd: this.schleife(this.knister, 'bandpass', 4200, 0.6, this.kanal.k.effekt), feuer: this.schleife(this.knister, 'lowpass', 900, 0.6, this.kanal.k.effekt), abzug: this.schleife(this.rausch, 'lowpass', 150, 0.5, this.kanal.k.effekt), giessen: this.schleife(this.rausch, 'bandpass', 700, 2), zug: this.schleife(this.rausch, 'lowpass', 85, 0.8), schiene: this.schleife(this.rausch, 'bandpass', 1500, 0.4), saal: this.schleife(this.rausch, 'bandpass', 420, 0.7, this.kanal.s.effekt), duese: this.schleife(this.rausch, 'bandpass', 3600, 0.6), roehrt: this.schleife(this.rausch, 'lowpass', 430, 0.7), muetze: this.schleife(this.knister, 'lowpass', 1500, 0.6), schaum: this.schleife(this.rausch, 'bandpass', 1500, 0.4), faucht: this.schleife(this.rausch, 'highpass', 5600, 0.4) }; this.dauer.abzug.gain.value = 0.1; this.dauer.saal.gain.value = 0.012;
    for (const x of ['sawtooth', 'triangle', 'square']) c.createOscillator().type = x;      // Jede dieser Wellen rechnet der Browser beim ersten Mal: lieber jetzt als mitten im Spiel
    this.setze(); this.raum(this.wo, true); this.stufen = { kochen: 0 }; this.instrumente(); this.takt = { t: c.currentTime + 0.3, n: 0 };
    setInterval(() => this.vorausplanen(), 70); this.geklapper = c.currentTime + 2; this.gemurmel = c.currentTime + 1; this.blubb = 0;
  }
  /** Rauschen, Knistern und der Nachhall beider Räume, je einmal gewürfelt: eine Liste je Ohr. Gerechnet für 48000 Werte je Sekunde; spielt der Rechner anders, ist es nur etwas länger */
  gewuerfelt(name) {
    const S = 48000, w = () => Math.random() * 2 - 1, hall = (dauer, hell) => [0, 1].map(() => { const x = new Float32Array(Math.floor(S * dauer)), l = x.length; let t = 0; for (let i = 0; i < l; i++) { t += (w() - t) * hell; x[i] = t * (1 - i / l) ** 2.6; } return x; });
    return ((this.roh ||= {})[name] ||= { rausch: () => [new Float32Array(S * 2).map(w)], knister: () => { let h = 0; return [new Float32Array(S * 2).map(() => { if (Math.random() < 0.0016) h = Z(0.3, 1); const x = w() * (0.2 + h); h *= 0.993; return x; })]; }, hallKueche: () => hall(0.45, 0.5), hallSaal: () => hall(1.7, 0.28) }[name]());
  }
  /** Alles schon beim Laden aufbauen, stumm und Stück um Stück: Nur schon den Tonausgang zu öffnen, hält den Browser 0,1 bis 0,4 s auf. Das soll nicht erst beim Klick auf «Kochen» geschehen */
  async vorbereiten() { for (const n of ['rausch', 'knister', 'hallKueche', 'hallSaal']) { this.gewuerfelt(n); await new Promise((f) => setTimeout(f)); } this.aufbauen(); }
  schleife(puffer, art, f, q, ziel) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = puffer; s.loop = true; s.loopStart = Math.random(); b.type = art; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(ziel || this.nah); s.start(); return g; }
  hin(p, w, zeit = 0.06) { p.cancelScheduledValues(this.c.currentTime); p.setTargetAtTime(w, this.c.currentTime, zeit); }
  setze(was, x) { if (was) this.werte[was] = x; if (!this.c) return; for (const k of ['k', 's']) { this.hin(this.kanal[k].musik.gain, this.stumm ? 0 : this.werte.musik * (k === 'k' ? 0.5 : 0.85), this.stumm ? 0.012 : undefined); this.hin(this.kanal[k].effekt.gain, this.werte.effekte); } this.hin(this.nah.gain, this.werte.effekte); }
  pause(an) { this.an = !an; if (!this.c) return; if (an) this.c.suspend(); else this.c.resume(); }
  /** ZACK: in welchem Raum stehen die Ohren? */
  raum(r, sofort) { this.wo = r; if (!this.c) return; const z = sofort ? 0.001 : 0.035, k = this.kanal; for (const q of ['k', 's']) { const hier = q === r, [voll, rest, f] = DURCH[q]; this.hin(k[q].aus.gain, hier ? voll : rest, z); this.hin(k[q].tief.frequency, hier ? 18000 : f, z); } }

  /** Unter der Silberhaube: Alles klingt wie durch Metall. Nah ist nur noch das eigene Herz */
  dumpf(an) { if (!this.c || !!this.gedaempft === an) return; this.gedaempft = an; if (!an) { this.raum(this.wo); return; } for (const q of ['k', 's']) { this.hin(this.kanal[q].aus.gain, q === this.wo ? 0.5 : 0.08, 0.05); this.hin(this.kanal[q].tief.frequency, 330, 0.05); } }

  /** Die Schwingtür ist kurz offen: Der andere Raum schwappt herein */
  tuerOffen() { if (!this.c) return; const q = this.wo === 'k' ? 's' : 'k', k = this.kanal[q], t = this.c.currentTime, [, l, zu] = DURCH[q]; for (const [p, a, b] of [[k.tief.frequency, 3800, zu], [k.aus.gain, 0.75, l]]) { p.cancelScheduledValues(t); p.setTargetAtTime(a, t, 0.02); p.setTargetAtTime(b, t + 0.3, 0.12); } }

  /** Was der Abend am Ton ändert: wie schnell die Band spielt und wie hoch alle reden */
  stimmung(tempo, hoch) { this.tempo = tempo; setzeTempo(tempo * this.eilt); this.hoch = hoch; }
  /** Wie eilig es die Band hat, ab dem nächsten Takt: Liegt eine Essensschlacht in der Luft, wird sie schneller (schlachtbild.js) */
  eile(mal) { if (Math.abs(mal - this.eilt) < 0.008) return; this.eilt = mal; setzeTempo(this.tempo * mal); }
  /** Mitten im Takt ist sie still, und sie bleibt es, auch wenn nebenbei jemand umfällt und danach die Musik wieder hereinliesse (setze) */
  schweigt(an) { if (this.stumm === an) return; this.stumm = an; if (an) this.setze(); }
  /** Essensschlacht: Alle spielen den Galopp (galopp.js), bis Schluss ist. Er ist in beiden Räumen rund doppelt so laut wie die gewöhnliche Musik (gemessen). Mehr täte weh */
  galopp(an) {
    if (!this.c || !!this.rennt === an) return; const c = this.c; this.renner ||= Object.fromEntries(['k', 's'].map((q) => { const g = c.createGain(); g.gain.value = 0; g.connect(this.kanal[q].ein); return [q, g]; }));
    this.rennt = an ? { n: 0 } : null; for (const q of ['k', 's']) this.hin(this.renner[q].gain, an ? this.werte.musik * GALOPP[PLAN?.id === 'chilbi' ? 1 : 0][q] : 0, an ? 0.004 : 0.012); if (an) this.takt.t = c.currentTime + 0.03;
  }
  /** Nachtzug: zuerst läutet es, dann rumpelt er mit Pfiff unter dem Haus durch */
  zug(ab, dauer) {
    if (!this.c || this.c.state !== 'running') return; const c = this.c, t = c.currentTime + 0.02, z = this.nah, g = this.dauer.zug.gain, d = this.dauer.schiene.gain;
    for (let i = 0; i < ab / 0.28 - 1; i++) this.glocke(t + i * 0.28, i % 2 ? 1180 : 1320, 0.34, 0.15, z, [1, 2.1]);
    g.cancelScheduledValues(t); g.setTargetAtTime(0.35, t + ab * 0.4, 0.8); g.setTargetAtTime(1.7, t + ab, 0.2); g.setTargetAtTime(0, t + ab + dauer * 0.82, 0.45); d.cancelScheduledValues(t); d.setTargetAtTime(0.5, t + ab, 0.15); d.setTargetAtTime(0, t + ab + dauer * 0.8, 0.4);
    for (const [a, l] of [[0.1, 0.9], [1.15, 0.5]]) for (const [f, s] of [[311, 0.13], [370, 0.12], [466, 0.1]]) { this.ton_(t + ab + a, f, f * 0.985, l, s, 'sawtooth', z); this.ton_(t + ab + a + l * 0.9, f * 0.985, f * 0.9, 0.2, s * 0.5, 'sawtooth', z); }
    for (let i = 0; i < dauer / 0.34; i++) for (const [a, l] of [[0, 0.75], [0.1, 0.5]]) { this.wisch(t + ab + i * 0.34 + a, l, z, 480, 0.07, 1.2); this.ton_(t + ab + i * 0.34 + a, 95, 55, 0.08, l * 0.8, 'sine', z); }
  }

  // ---------- Musik ----------
  instrumente() {
    const c = this.c, sr = c.sampleRate;
    // Feste Positionen auf der Bühne statt eines Panoramareglers pro Note.
    const platz = (ziel, pan) => {
      if (!c.createStereoPanner) return ziel;
      const p = c.createStereoPanner();
      p.pan.value = pan; p.connect(ziel);
      return p;
    };
    this.band = {
      fluegel: platz(this.kanal.s.musik, -0.18), besen: platz(this.kanal.s.musik, 0.25),
      gitarre: platz(this.kanal.k.musik, 0.12),
    };
    this.probe = { klavier: [], bass: [], gitarre: [], holz: [] };
    // Die Teiltöne einmal pro Lage berechnen. Hohe Obertöne verschwinden
    // früher, der leichte Schwebungseffekt der Klaviersaiten bleibt stehen.
    const rechne = (was, note, dauer, teile, anschlag) => {
      const n = Math.floor(sr * dauer), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), f0 = hz(note);
      for (const [m, a, ab] of teile) {
        if (f0 * m > sr * 0.45) continue;
        const w = (2 * Math.PI * f0 * m) / sr, k = 2 * Math.cos(w), q = Math.exp(-ab / sr);
        let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), h = a;
        for (let i = 0; i < n; i++) {
          const y = k * y1 - y2;
          y2 = y1; y1 = y; d[i] += y * h; h *= q;
        }
      }
      const rauschen = this.rausch.getChannelData(0);
      let holz = 0;
      for (let i = 0; i < sr * 0.05; i++) {
        holz += 0.26 * (rauschen[i] - holz);
        d[i] += holz * anschlag * (1 - i / (sr * 0.05)) ** 4;
      }
      const an = sr * 0.003, aus = sr * 0.04;
      for (let i = 0; i < an; i++) d[i] *= i / an;
      for (let i = 0; i < aus; i++) d[n - 1 - i] *= i / aus;
      this.probe[was].push({ note, b });
    };
    const klavier = (n) => {
      const teile = [0.235, 0.126, 0.069, 0.033, 0.028, 0.014, 0.011, 0.006, 0.003].map((a, i) => {
        const m = i + 1;
        return [m * Math.sqrt(1 + 0.00018 * m * m), a, 0.85 + i * 0.62 + (n - 55) * 0.019];
      });
      teile.push([0.9986, 0.135, 1.45], [2.003, 0.063, 2.45], [4.98, 0.035, 28]);
      rechne('klavier', n, 2.25, teile, 0.072);
    };
    const gitarre = (n) => rechne('gitarre', n, 1.55,
      [[1, 0.35, 2], [2, 0.16, 3.6], [3, 0.08, 4.6], [4, 0.024, 8], [5, 0.03, 9], [7, 0.021, 15], [9, 0.012, 22]], 0.16);
    const arbeit = [
      () => klavier(67),
      () => rechne('bass', 39, 1.45, [[1, 0.41, 1.9], [2, 0.33, 3], [3, 0.22, 5], [4, 0.13, 7],
        [5, 0.08, 10], [6, 0.06, 15], [8, 0.04, 20], [11, 0.026, 29]], 0.23),
      // Kurzer Holzstab mit weichem Schlägel für die Küchenmelodie.
      () => rechne('holz', 71, 0.59, [[1, 0.53, 6.3], [3.96, 0.115, 25], [9.1, 0.024, 56]], 0.13),
      () => gitarre(62), () => klavier(55), () => klavier(77), () => gitarre(73),
    ];
    const weiter = () => { arbeit.shift()?.(); if (arbeit.length) setTimeout(weiter, 12); };
    weiter();
  }
  note(was, n, t, laut, ziel, dauer) {
    const l = this.probe[was];
    if (!l.length) return;
    let p = l[0];
    for (const x of l) if (Math.abs(x.note - n) < Math.abs(p.note - n)) p = x;
    const s = this.c.createBufferSource(), g = this.c.createGain();
    s.buffer = p.b; s.playbackRate.value = 2 ** ((n - p.note) / 12);
    g.gain.setValueAtTime(laut, t);
    s.connect(g).connect(ziel); s.start(t);
    if (dauer) {
      g.gain.setTargetAtTime(0, t + dauer, 0.052);
      s.stop(t + dauer + 0.32);
    }
  }
  wisch(t, laut, ziel, f = 5200, dauer = 0.09, q = 0.8) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rausch; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + dauer * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); s.connect(b).connect(g).connect(ziel); s.start(t, Math.random()); s.stop(t + dauer + 0.02); }
  vorausplanen() {
    const c = this.c;
    if (c.state !== 'running') return;
    const bis = c.currentTime + 0.28;
    // Nach einer Pause im Hintergrund keine verpassten Takte auf einmal nachholen.
    if (this.takt.t < c.currentTime) this.takt.t = c.currentTime + 0.05;
    while (this.takt.t < bis) {
      if (this.rennt) this.takt.t += galoppTakt(this, this.rennt.n++, this.takt.t, this.renner, this.eilt);
      else if (PLAN?.id === 'chilbi') {
        polka(this, this.takt.t, this.takt.chilbi ?? 0);
        this.takt.chilbi = (this.takt.chilbi ?? 0) + 1;
        this.takt.t += 4 * SCHLAG;
      } else {
        this.takt.chilbi = 0;
        spieleTakt(this, this.takt.n++, this.takt.t);
        this.takt.t += TAKT;
      }
    }
    if (this.geklapper < bis && !PLAN?.HALLE) {      // in der Lagerhalle kocht niemand
      this.klang(wahl(['klirr', 'topfdeckel', 'klopf', 'hack']), Z(0.1, 0.22) + this.hektik * 0.09, 'k');
      this.geklapper = c.currentTime + Z(1.7, 3.8) * (1 - this.hektik * 0.32);
    }
    // Rauchmelder: in der Küche nicht zu überhören, im Saal nur noch ein feines Piepsen hinter der Tür.
    // Wenn es erst qualmt, piepst er einzeln und langsamer: Dann ist noch Zeit
    if (this.brennt && this.piep < bis) { const t = Math.max(c.currentTime, this.piep || 0) + 0.02, feuer = this.brennt > 1; for (const d of feuer ? [0, 0.16, 0.32] : [0]) { this.ton_(t + d, 2090, 2090, 0.1, 0.078, 'triangle', this.kanal.k.effekt); if (this.wo === 's') this.ton_(t + d, 2090, 2090, 0.1, feuer ? 0.009 : 0.013, 'sine', this.kanal.s.effekt); } this.piep = t + (feuer ? 1.25 : 1.9); }
    if (this.gemurmel < bis && !PLAN?.HALLE) { if (Math.random() < 0.3) this.klang('glas', 0.14, 's'); else this.rede(wahl(GAESTE).figur, 'mamu la romi na wenu', 's', 0.05); this.gemurmel = c.currentTime + Z(1.2, 3.6); }
    const b = this.stufen.kochen; if (b > 0 && this.blubb < bis) { this.klang('blubb', b * Z(0.15, 0.4)); this.blubb = c.currentTime + Z(0.05, 0.28) / (0.4 + b); }
  }
  // ---------- Dauergeräusche ----------
  braten(x) { if (!this.c) return; this.hin(this.dauer.braten.gain, x * 0.5); this.hin(this.dauer.fett.gain, x * 0.05); }
  kochen(x) { if (this.c) this.stufen.kochen = x; }
  giessen(x) { if (this.c && this.giesst !== x) { this.giesst = x; this.hin(this.dauer.giessen.gain, x * 0.3, 0.03); } }
  /** Der Flambierbrenner zischt, und je länger er schon brennt (heiss, 0 bis 1), desto tiefer röhrt er. brand: Irgendwo brennt eine Mütze */
  brenner(x, heiss) { const s = x.toFixed(1) + heiss.toFixed(1); if (!this.c || s === this.brennSig) return; this.brennSig = s; this.hin(this.dauer.duese.gain, x * (0.12 + 0.1 * heiss), 0.03); this.hin(this.dauer.roehrt.gain, x * (0.12 + 1.1 * heiss), 0.04); }
  /** Der Feuerlöscher faucht, solange jemand spritzt */
  sprueht(x) { const s = x.toFixed(1); if (!this.c || s === this.sprueSig) return; this.sprueSig = s; this.hin(this.dauer.schaum.gain, x * 0.42, 0.03); this.hin(this.dauer.faucht.gain, x * 0.13, 0.03); }
  brand(x) { const s = x.toFixed(1); if (!this.c || s === this.brandSig) return; this.brandSig = s; this.hin(this.dauer.muetze.gain, x * 1.1, 0.08); }
  herd(pfannen, feuer, qualm = 0) { if (!this.c) return; const warnt = feuer ? 2 : qualm ? 1 : 0; if (warnt > (this.brennt || 0)) this.piep = this.c.currentTime + (feuer ? 1.6 : 0.3); this.brennt = warnt; const s = pfannen + '/' + feuer; if (s === this.herdSig) return; this.herdSig = s; this.hin(this.dauer.herd.gain, Math.min(0.34, pfannen * 0.13)); this.hin(this.dauer.feuer.gain, Math.min(1.4, feuer * 0.8)); }

  // ---------- einzelne Klänge ----------
  ton_(t, f0, f1, dauer, laut, art = 'sine', ziel) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = art; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.03); }
  glocke(t, f, dauer, laut, ziel, teile = [1, 2.76, 5.4, 8.9]) { teile.forEach((m, i) => this.ton_(t, f * m, f * m, dauer / (1 + i * 0.7), laut / (1 + i * 1.3), 'sine', ziel)); }
  klang(name, k = 1, raum = null, n = 0) {
    if (!this.c || this.c.state !== 'running' || k <= 0) return; const t = this.c.currentTime + 0.004, z = raum ? this.kanal[raum].effekt : this.nah, W = (dt, laut, f, d, q) => this.wisch(t + dt, laut * k, z, f, d, q);
    switch (name) {
      case 'klick': this.ton_(t, 900, 600, 0.04, 0.2, 'triangle', z); break;
      case 'hack': { const h = 1.06 ** Math.min(14, n); W(0, 0.9, 2300 * h, 0.05, 0.7); this.ton_(t, 260 * h, 90 * h, 0.11, 0.8 * k, 'triangle', z); this.ton_(t, 510 * h, 290 * h, 0.064, 0.24 * k, 'triangle', z); break; }      // n: In der Luft klingt jeder Treffer im selben Wurf ein wenig höher
      // Feilschen: die Etikettenzange (jedes Mal ein wenig höher), das Herz des Gasts, und wie er aufschlägt (n: der wievielte Kegel)
      case 'klack': { const h = 1.06 ** Math.min(14, n); W(0, 0.9, 3200, 0.025, 1.6); this.ton_(t, 1150 * h, 700 * h, 0.05, 0.3 * k, 'square', z); W(0.055, 0.7, 2100, 0.03, 1.4); this.glocke(t + 0.06, 880 * h, 0.35, 0.2 * k, z, [1, 2]); break; }
      case 'herz': this.ton_(t, 66, 44, 0.14, 0.9 * k, 'sine', z); this.ton_(t + 0.17, 58, 40, 0.16, 0.7 * k, 'sine', z); break;
      case 'umfall': { const h = 1 + n * 0.17; this.ton_(t, 150 * h, 48 * h, 0.24, k, 'sine', z); W(0, 0.9, 320 * h, 0.14, 0.8); if (n) this.ton_(t, 520 * h, 300 * h, 0.09, 0.45 * k, 'triangle', z); else W(0.05, 0.4, 1800, 0.2, 0.6); break; }
      case 'zack': W(0, 1, 2700, 0.045, 0.7); W(0.004, 0.7, 640, 0.09, 0.8); this.ton_(t, 330, 74, 0.13, 0.95 * k, 'triangle', z); this.ton_(t, 150, 52, 0.15, 0.8 * k, 'sine', z); this.glocke(t, 3350, 0.16, 0.07 * k, z, [1, 1.51]); break;      // ein Hieb mit dem schweren Messer: Klinge, Holz, und das Brett hüpft
      case 'spritz': W(0, 0.7, 1250, 0.2, 1.3); W(0.1, 0.5, 2300, 0.16, 1.6); this.ton_(t + 0.02, 150, 96, 0.17, 0.3 * k, 'sawtooth', z); W(0.27, 0.6, 700, 0.09, 0.9); break;      // aus der Flasche auf den Teller
      // Umfallen (sturz.js), n: so lange dauert es. Ein Baum knarrt immer schneller und höher, die Münze läuft aus, die Luft entweicht, die Diva seufzt
      case 'knarr': for (let a = 0, d = 0.13; a < n; a += d *= 0.9) { const u = a / n; W(a, 0.55 + u * 0.35, 260 + u * 420, 0.035, 5); this.ton_(t + a, 150 + u * 170, 90 + u * 90, 0.045, (0.14 + u * 0.12) * k, 'sawtooth', z); d = Math.max(0.028, d); } break;
      case 'kreisel': for (let a = 0, d = 0.16; a < n; a += d = Math.max(0.05, d * 0.86)) { W(a, 0.4, 900, 0.03, 2.5); this.glocke(t + a, 620, 0.09, 0.09 * k, z, [1, 1.5]); } break;
      case 'luftraus': W(0, 0.5, 2300, n, 0.8); for (let a = 0, i = 0; a < n; a += 0.052, i++) { const u = a / n; this.ton_(t + a, 880 - u * 560 + (i % 2) * 130, 700 - u * 480, 0.05, (0.15 - u * 0.07) * k, 'sawtooth', z); } break;
      case 'seufz': this.ton_(t + 0.06, 560, 700, 0.16, 0.2 * k, 'triangle', z); this.ton_(t + 0.2, 700, 290, Math.max(0.4, n * 0.9), 0.24 * k, 'triangle', z); this.ton_(t + 0.2, 1400, 580, Math.max(0.35, n * 0.8), 0.06 * k, 'sine', z); break;
      case 'pfft': { let u = 0; for (let i = 0; i < 11; i++) { u += Z(0.026, 0.052); this.ton_(t + u, Z(118, 176) - i * 5, 64, 0.045, (0.42 - i * 0.025) * k, 'sawtooth', z); W(u, 0.4 - i * 0.02, Z(700, 1100), 0.03, 0.9); } W(0, 0.3, 1900, 0.42, 0.6); break; }      // die Ketchupflasche ist leer
      // Pfeffermühle: Es knirscht (mit jeder Umdrehung ein wenig höher), die Nase zieht hoch, er holt Luft (n: so lange), HATSCHI (n: so laut, 0 bis 1), der Chor, und alle atmen auf
      case 'mahl': { const h = 1.025 ** Math.min(18, n); for (let i = 0; i < 6; i++) W(i * 0.045 + Z(0, 0.014), Z(0.4, 0.8), Z(1500, 2700) * h, 0.03, 2.4); this.ton_(t, 118 * h, 92 * h, 0.24, 0.13 * k, 'sawtooth', z); this.ton_(t + 0.25, 240 * h, 170 * h, 0.05, 0.3 * k, 'triangle', z); break; }
      case 'schnief': W(0, 0.45, 2300, 0.06, 2.4); W(0.1, 0.6, 3100, 0.07, 2.4); break;
      case 'haaa': { const d = n || 1.2; for (const [u, l, f] of [[0, 0.5, 300], [0.36, 0.75, 360], [0.66, 1, 430]]) { W(u * d, 0.3 * l, 1300 + 900 * u, 0.26 * d, 0.8); this.ton_(t + u * d, f, f * 1.5, 0.27 * d, 0.2 * l * k, 'triangle', z); this.ton_(t + u * d, f * 2, f * 3, 0.24 * d, 0.05 * l * k, 'sawtooth', z); } break; }
      case 'hatschi': W(0, 1, 4200, 0.05, 0.5); W(0.015, 1, 1500, 0.2, 0.45); W(0.05, 0.9, 3000, 0.34, 0.5); W(0.3, 0.4, 5600, 0.4, 0.6); this.ton_(t, 780, 150, 0.24, 0.55 * k, 'sawtooth', z); this.ton_(t, 1180, 240, 0.16, 0.2 * k, 'square', z); this.ton_(t, 170, 40, 0.32 + n * 0.3, k, 'sine', z); break;
      case 'chor': [[0, 0.16, [60, 64, 67]], [0.19, 0.17, [62, 65, 69]], [0.38, 0.6, [60, 64, 67, 72]]].forEach(([a, d, l]) => l.forEach((m) => { this.ton_(t + a, hz(m), hz(m) * 0.985, d, 0.11 * k, 'triangle', z); this.ton_(t + a, hz(m) * 1.006, hz(m), d, 0.05 * k, 'sawtooth', z); })); break;
      case 'puh': W(0, 0.4, 900, 0.55, 0.6); this.ton_(t, 400, 210, 0.5, 0.16 * k, 'triangle', z); break;
      case 'klopf': W(0, 0.4, 900, 0.05, 1); this.ton_(t, 200, 110, 0.09, 0.5 * k, 'triangle', z); break;
      case 'legt': W(0, 0.55, 700, 0.08, 0.8); this.ton_(t, 150, 80, 0.09, 0.45 * k, 'sine', z); break;
      case 'nimmt': this.ton_(t, 330, 520, 0.08, 0.36 * k, 'triangle', z); W(0, 0.2, 3000, 0.06); break;
      case 'klirr': case 'glas': this.glocke(t, Z(1900, 2600), 0.3, 0.16 * k, z, [1, 2.3, 4.2]); W(0, 0.12, 7000, 0.03); break;
      case 'topfdeckel': this.glocke(t, Z(480, 820), 0.45, 0.24 * k, z, [1, 1.52, 2.37, 3.9, 5.1]); W(0, 0.3, 3500, 0.04); break;
      case 'zisch': W(0, 0.6, 5200, 0.7 * Math.max(0.4, k), 0.5); W(0.05, 0.25, 3000, 0.4, 0.5); break;
      // Flambierbrenner: anzünden, husten, überspringen, ausgehen, und das Publikum (n: wie viele)
      case 'zuendet': W(0, 0.7, 4200, 0.02, 2); W(0.08, 0.7, 4600, 0.02, 2); W(0.11, 0.8, 480, 0.3, 0.6); this.ton_(t + 0.11, 135, 58, 0.24, 0.5 * k, 'sine', z); break;
      case 'hust': for (const d of [0, 0.12, 0.2]) { W(d, 0.9, 760, 0.06, 0.9); this.ton_(t + d, 190 - d * 200, 80, 0.07, 0.4 * k, 'square', z); } W(0.26, 0.5, 2600, 0.24, 0.6); break;
      case 'wuff': W(0, 1, 420, 0.45, 0.5); W(0.02, 0.7, 1500, 0.36, 0.6); this.ton_(t, 210, 46, 0.4, 0.9 * k, 'sine', z); break;
      case 'pff': W(0, 0.6, 2300, 0.22, 0.6); W(0.06, 0.35, 900, 0.18, 0.8); break;
      case 'applaus': for (let i = 0, l = 16 + Math.min(4, n) * 8; i < l; i++) { const u = i / l; W(u * 2.1 + Z(0, 0.06), Z(1, 1.9) * (u < 0.7 ? 1 : (1 - u) * 3.3), Z(900, 1900), 0.036, 0.9); } break;
      case 'platsch': W(0, 0.8, 620, 0.16, 0.9); W(0.03, 0.35, 1900, 0.12, 0.8); this.ton_(t, 340, 90, 0.16, 0.5 * k, 'sine', z); break;
      case 'wusch': W(0, 0.5, 900, 0.22, 1.1); W(0.05, 0.3, 1800, 0.18, 1.1); break;
      case 'schrubb': W(0, 0.35, Z(2200, 3400), 0.09, 1.4); break;
      case 'salz': for (let i = 0; i < 3; i++) W(i * 0.03, 0.2, 8200, 0.03, 1); break;
      case 'blubb': { const f = Z(160, 420); this.ton_(t, f, f * Z(1.6, 2.4), 0.07, 0.5 * k, 'sine', z); break; }
      case 'ding': this.glocke(t, 1870, 1.3, 0.32 * k, z); break;
      case 'kuhglocke': for (const [dt, l] of [[0, 1], [0.19, 0.75], [0.4, 0.5]]) { this.glocke(t + dt, 612, 0.7, 0.3 * l * k, z, [1, 1.52, 2.4, 3.76]); W(dt, 0.25 * l, 2600, 0.03, 1.2); } break;      // Berghütte: scheppert tiefer als die Tischglocke, und schwingt aus
      case 'gong': this.glocke(t, 660, 1.2, 0.3 * k, z); this.glocke(t + 0.45, 523, 1.7, 0.3 * k, z); break;      // die Bergbahn meldet eine Gondel
      case 'knack': W(0, 0.7, 3400, 0.03, 1.4); this.ton_(t, 1250, 420, 0.05, 0.3 * k, 'triangle', z); W(0.05, 0.3, 1800, 0.05, 0.8); break;      // ein Ei am Pfannenrand
      // Raststätte: Der Reisecar hupt zweistimmig (zweimal kurz, einmal lang), die Kaffeemaschine gurgelt, und wer den Kaffee selber trinkt, schlürft
      case 'hupe': for (const [dt, d] of [[0, 0.22], [0.3, 0.22], [0.6, 0.62]]) for (const f of [311, 392]) { this.ton_(t + dt, f, f * 0.985, d, 0.16 * k, 'sawtooth', z); this.ton_(t + dt, f * 2, f * 1.97, d, 0.05 * k, 'square', z); } break;
      case 'kaffee': for (let i = 0; i < 7; i++) { const f = Z(140, 260); this.ton_(t + i * 0.09 + Z(0, 0.03), f, f * Z(1.5, 2.1), 0.07, 0.3 * k, 'sine', z); } W(0, 0.25, 4200, 0.7, 0.6); break;
      case 'schluerf': W(0, 0.5, 1500, 0.34, 2.2); W(0.1, 0.4, 2600, 0.3, 2.6); this.ton_(t + 0.42, 220, 120, 0.12, 0.3 * k, 'sine', z); break;
      case 'tuer': W(0, 0.9, 260, 0.13, 0.7); this.ton_(t, 120, 55, 0.16, 0.9 * k, 'sine', z); for (const [d, l] of [[0.26, 0.5], [0.5, 0.3], [0.72, 0.16]]) { W(d, l, 320, 0.09, 0.8); this.ton_(t + d, 105, 60, 0.09, l * 0.6 * k, 'sine', z); } break;
      case 'bonk': this.ton_(t, 640, 190, 0.2, 0.7 * k, 'triangle', z); this.ton_(t, 180, 70, 0.18, 0.8 * k, 'sine', z); this.glocke(t + 0.03, 900, 0.5, 0.12 * k, z); break;
      // «Gruss aus der Küche» (grussbild.js): ein Stück schlägt im Blechrohr an (n: Tonhöhe), der Abzug schlürft, es pfeift herunter (n: so lange), er rattert (n: so lange), und dann hustet er alles heraus
      case 'rohr': { const h = Z(168, 226) * 1.045 ** Math.min(12, n); this.glocke(t, h, 0.42, 0.34 * k, z, [1, 1.47, 2.09, 2.9]); W(0, 0.55, 430, 0.05, 1.4); this.ton_(t, 104, 62, 0.13, 0.5 * k, 'sine', z); break; }
      case 'schlurf': [500, 800, 1300, 2000, 3000].forEach((f, i) => W(i * 0.045, 0.5 + i * 0.2, f, 0.07, 1.3)); this.ton_(t, 170, 940, 0.24, 0.3 * k, 'sawtooth', z); this.ton_(t + 0.25, 260, 1050, 0.045, 0.75 * k, 'sine', z); break;
      case 'pfeift': this.ton_(t, 1750, 560, n || 0.5, 0.13 * k, 'sine', z); this.ton_(t, 1762, 566, n || 0.5, 0.06 * k, 'triangle', z); break;
      case 'rattert': for (let a = 0; a < n; a += Z(0.05, 0.1)) { const u = a / n; this.glocke(t + a, Z(150, 330), 0.16, (0.1 + 0.2 * u) * k, z, [1, 1.47, 2.3]); W(a, 0.2 + 0.4 * u, Z(300, 700), 0.035, 1.6); } W(0, 0.35, 160, n, 0.7); break;
      case 'speit': W(0, 0.7, 420, 0.4, 0.55); W(0.02, 0.62, 1500, 0.22, 0.6); this.ton_(t, 210, 38, 0.4, 0.62 * k, 'sine', z); this.ton_(t, 150, 60, 0.16, 0.3 * k, 'sawtooth', z); W(0.3, 0.4, 700, 0.5, 0.6); break;
      // Wienerli (dackelbild.js): Er bellt (zweimal, kurz), winselt, schnuppert, schnappt zu, kaut. n: Der Bissen rumpelt so lange durch den ganzen Hund. Sein Bauch (n: 0 bis 1, wie voll), das Hinterteil saust heran (n: so lange) und schnalzt, er jault, und seine Füsse trippeln
      case 'bellt': for (const a of [0, 0.19]) { this.ton_(t + a, 470, 235, 0.1, 0.42 * k, 'sawtooth', z); this.ton_(t + a, 940, 520, 0.07, 0.14 * k, 'square', z); W(a, 0.6, 1350, 0.07, 1); } break;
      case 'winselt': this.ton_(t, 880, 1380, 0.17, 0.13 * k, 'triangle', z); this.ton_(t + 0.16, 1380, 1120, 0.16, 0.15 * k, 'triangle', z); this.ton_(t + 0.31, 1160, 690, 0.3, 0.14 * k, 'triangle', z); this.ton_(t + 0.16, 2760, 2240, 0.16, 0.03 * k, 'sine', z); break;
      case 'schnuppert': for (const [a, f] of [[0, 1500], [0.085, 2300], [0.2, 1500], [0.285, 2350], [0.37, 1600]]) W(a, 0.55, f, 0.05, 1.6); break;
      case 'happ': W(0, 0.85, 900, 0.045, 0.9); this.ton_(t, 430, 150, 0.08, 0.6 * k, 'triangle', z); W(0.03, 0.5, 2600, 0.03, 1.4); break;
      case 'mampft': for (let i = 0; i < 4; i++) { W(i * 0.1, 0.5, Z(620, 1000), 0.055, 1.3); W(i * 0.1 + 0.03, 0.2, 2300, 0.04, 1.2); } break;
      case 'rumpelt': for (let a = 0.05, i = 0; a < n - 0.12; a += Z(0.2, 0.3), i++) { const u = a / n, f = 92 + u * 70; this.ton_(t + a, f, f * 1.7, 0.11, 0.26 * k, 'sine', z); this.ton_(t + a + 0.02, f * 2.1, f * 3, 0.06, 0.05 * k, 'triangle', z); } break;
      case 'bauch': for (let a = 0, i = 0; a < 0.7 + n * 0.6; a += Z(0.07, 0.15), i++) { const f = Z(58, 96) + n * 18; this.ton_(t + a, f, f * Z(1.25, 2.1), Z(0.1, 0.2), (0.5 + 0.2 * n) * k, 'sine', z); this.ton_(t + a, f * 2, f * Z(2.2, 3.4), 0.09, 0.12 * k, 'sawtooth', z); W(a, 0.2, Z(180, 420), 0.09, 2.2); } break;
      case 'ruelps': ruelps(this, t, k, n, z); break;
      case 'saust': this.ton_(t, 210, 1500, n, 0.13 * k, 'sine', z); this.ton_(t, 316, 2260, n, 0.05 * k, 'triangle', z); for (let a = 0; a < n; a += 0.09) { const u = a / n; W(a, 0.1 + 0.5 * u * u, 500 + 2600 * u, 0.13, 1.1); } break;
      case 'schnalzt': W(0, 1, 2500, 0.035, 0.9); W(0.01, 0.8, 700, 0.1, 0.8); this.ton_(t, 760, 120, 0.13, 0.75 * k, 'triangle', z); break;
      case 'jault': this.ton_(t, 640, 1560, 0.11, 0.26 * k, 'triangle', z); this.ton_(t + 0.1, 1560, 1240, 0.12, 0.26 * k, 'triangle', z); this.ton_(t + 0.21, 1240, 560, 0.34, 0.2 * k, 'triangle', z); this.ton_(t + 0.1, 3120, 2480, 0.12, 0.05 * k, 'sine', z); break;
      case 'trippelt': for (const a of [0, 0.075, 0.15, 0.225]) W(a + Z(0, 0.012), Z(0.35, 0.55), Z(1900, 2700), 0.02, 2); break;
      case 'plumps': this.ton_(t, 130, 45, 0.22, 1 * k, 'sine', z); W(0, 0.6, 300, 0.12, 0.8); break;
      case 'schleift': W(0, 0.42, Z(620, 860), 0.34, 0.7); W(0.06, 0.16, Z(2100, 2700), 0.2, 1.3); break;
      case 'rutsch': this.ton_(t, 1250, 260, 0.42, 0.28 * k, 'sine', z); this.ton_(t + 0.4, 130, 50, 0.2, 0.9 * k, 'sine', z); break;
      case 'hui': this.ton_(t, 320, 1150, 0.42, 0.26 * k, 'sine', z); W(0, 0.3, 1200, 0.35, 1); break;
      case 'gepackt': this.ton_(t, 240, 480, 0.12, 0.35 * k, 'triangle', z); this.rede('koch1', 'hehe', raum || 'nah', 0.5); break;
      case 'scherben': for (let i = 0; i < 9; i++) this.glocke(t + Z(0, 0.28), Z(1800, 5200), Z(0.08, 0.3), Z(0.06, 0.2) * k, z, [1, 2.1]); W(0, 0.8, 5200, 0.25, 0.5); break;
      case 'feuer': W(0, 1, 260, 0.6, 0.5); W(0.05, 0.6, 1200, 0.5, 0.5); this.ton_(t, 90, 40, 0.5, 0.9 * k, 'sine', z); break;
      case 'schaum': W(0, 0.5, 2400, 0.2, 0.4); break;
      case 'sprueh': W(0, 0.7, 3400, 0.5, 0.5); W(0.04, 0.4, 1500, 0.45, 0.6); break;
      // Feuerlöscher: Er ist leer; der Schaum glitscht herunter; ein Auge geht auf (n: das wievielte); er findet den Zettel, und er schluckt
      case 'pfff': W(0, 0.6, 2600, 0.34, 0.5); for (const [dt, l] of [[0.36, 0.42], [0.48, 0.3], [0.62, 0.2], [0.8, 0.12]]) W(dt, l, Z(1300, 2100), 0.06, 0.9); this.ton_(t + 0.3, 190, 84, 0.42, 0.12 * k, 'sawtooth', z); break;
      case 'glitscht': W(0, 0.5, 820, 0.42, 1.8); W(0.16, 0.4, 1500, 0.3, 2.2); this.ton_(t, 610, 170, 0.5, 0.2 * k, 'triangle', z); break;
      case 'plopp': { const h = 1.26 ** n; this.ton_(t, 260 * h, 1080 * h, 0.06, 0.75 * k, 'sine', z); W(0, 0.35, 2300 * h, 0.025, 2); break; }
      case 'blickt': this.glocke(t, 1318, 0.55, 0.26 * k, z, [1, 2.01, 3.98]); this.ton_(t, 98, 92, 0.5, 0.35 * k, 'sine', z); break;
      case 'schluckt': this.ton_(t, 230, 92, 0.1, 0.6 * k, 'sine', z); this.ton_(t + 0.13, 120, 310, 0.09, 0.45 * k, 'sine', z); break;
      case 'korken': this.ton_(t, 380, 1500, 0.045, 0.7 * k, 'sine', z); W(0.01, 0.5, 1600, 0.05, 1.2); break;
      case 'hicks': this.ton_(t, 380, 980, 0.07, 0.4 * k, 'triangle', z); this.ton_(t + 0.1, 300, 220, 0.09, 0.2 * k, 'sine', z); break;
      case 'schnapp': W(0, 0.8, 3600, 0.03, 2); this.ton_(t, 1300, 420, 0.05, 0.5 * k, 'square', z); W(0.09, 0.6, 3000, 0.03, 2); this.ton_(t + 0.09, 1500, 500, 0.05, 0.4 * k, 'square', z); break;
      case 'klatsch': W(0, 1, 950, 0.09, 0.8); W(0.02, 0.5, 2700, 0.07, 0.8); this.ton_(t, 230, 70, 0.13, 0.7 * k, 'sine', z); break;
      case 'schluck': for (let i = 0; i < 3; i++) { const f = 210 + i * 40; this.ton_(t + i * 0.13, f, f * 2, 0.07, 0.45 * k, 'sine', z); } break;
      case 'buh': this.ton_(t, 210, 95, 0.42, 0.75 * k, 'sawtooth', z); this.ton_(t, 105, 60, 0.42, 0.6 * k, 'sine', z); W(0, 0.5, 500, 0.3, 0.6); break;
      // Silberhaube: Silber, das lange nachschwebt (n: 0 aufnehmen und abstellen, 1 sie sitzt oder fliegt, 2 «DONG!», auf einen Kopf); wie sie auf dem Rand rollt, wie sie auf dem Wagen austrudelt, und ein Stück Trommelwirbel (n: Je mehr zuschauen, desto höher)
      case 'haube': { const [f, d, l] = [[1290, 0.9, 0.1], [840, 2.3, 0.2], [370, 2.9, 0.36]][n] || [1290, 0.9, 0.1]; for (const m of [1, 1.007]) this.glocke(t, f * m, d, l * k, z, [1, 1.51, 2.43, 3.77]); W(0, n ? 0.5 : 0.2, 3600, 0.04); if (n > 1) this.ton_(t, 190, 72, 0.22, 0.9 * k, 'sine', z); break; }
      case 'haubeRollt': for (let i = 0; i < 13; i++) { const h = 0.5 + 0.5 * Math.sin(i * 1.9); this.glocke(t + i * 0.15, 960 + h * 140, 0.19, (0.045 + 0.055 * h) * k, z, [1, 1.51]); W(i * 0.15, 0.1 + 0.12 * h, 1500, 0.12, 1.4); } break;
      case 'haubeAus': { let a = 0; for (let i = 0; i < 13; i++) { this.glocke(t + a, 1180 + i * 22, 0.2, 0.12 * k * (1 - i * 0.045), z, [1, 1.51]); a += 0.1 * 0.8 ** i + 0.01; } this.glocke(t + a, 1290, 1.2, 0.12 * k, z, [1, 1.51, 2.43]); break; }
      case 'wirbel': for (let i = 0; i < 9; i++) W(i * 0.055 + Z(0, 0.012), 0.34 + 0.12 * (i % 2), 230 + n * 90, 0.06, 1.1); break;
      case 'muell': W(0, 0.5, 420, 0.14, 0.8); this.glocke(t + 0.06, 330, 0.3, 0.2 * k, z, [1, 1.6, 2.3]); break;
      case 'geld': this.glocke(t, 1568, 0.5, 0.2 * k, z, [1, 2]); this.glocke(t + 0.09, 2093, 0.7, 0.24 * k, z, [1, 2]); W(0, 0.2, 6000, 0.05); break;
      case 'sternplus': [76, 79, 83, 88].forEach((n, i) => this.glocke(t + i * 0.07, hz(n), 0.5, 0.2 * k, z, [1, 2])); break;
      case 'sternminus': [64, 63, 62, 57].forEach((n, i) => this.ton_(t + i * 0.16, hz(n), hz(n) * (i === 3 ? 0.9 : 0.99), i === 3 ? 0.6 : 0.16, 0.4 * k, 'sawtooth', z)); break;
      case 'alarm': for (let i = 0; i < 3; i++) { this.ton_(t + i * 0.3, 740, 740, 0.13, 0.22 * k, 'square', z); this.ton_(t + i * 0.3 + 0.14, 555, 555, 0.13, 0.22 * k, 'square', z); } break;
      case 'frage': this.ton_(t, 420, 620, 0.16, 0.22 * k, 'triangle', z); this.ton_(t + 0.17, 620, 900, 0.22, 0.22 * k, 'triangle', z); break;
      case 'gut': [72, 76, 79, 84].forEach((n, i) => this.note('klavier', n, t + i * 0.07, 0.4 * k, z)); break;
      case 'schlecht': [58, 57, 56].forEach((n, i) => this.note('klavier', n, t + i * 0.13, 0.5 * k, z)); break;
      case 'ende': [[60, 64, 67], [62, 65, 69], [64, 67, 72], [67, 72, 76, 84]].forEach((l, i) => l.forEach((n) => this.note('klavier', n, t + i * 0.2, 0.36, z))); break;
      case 'knabber': for (let i = 0; i < 4; i++) W(i * 0.09, 0.17, 3000, 0.035, 2); break;
      case 'papier': W(0, 0.85, 4200, 0.05, 0.9); W(0.035, 0.6, 2600, 0.07, 0.8); W(0.09, 0.45, 5200, 0.05, 1.1); this.ton_(t, 520, 190, 0.07, 0.3 * k, 'triangle', z); break;      // ein Stück Speisekarte
      case 'vergleicht': { const bild = n % 2 === 0, tief = 1.06 ** -Math.floor(n / 2), f = bild ? 1568 : 247 * tief; if (bild) { this.glocke(t, f, 0.5, 0.17 * k, z, [1, 2, 3]); this.ton_(t + 0.05, f * 1.26, f * 1.26, 0.3, 0.07 * k, 'sine', z); } else { this.ton_(t, f, f * 0.88, 0.26, 0.34 * k, 'triangle', z); this.ton_(t, f * 1.06, f * 0.9, 0.22, 0.14 * k, 'square', z); } break; }      // n: der wievielte Blick. Aufs Bild klingt es hell, auf den Teller schief, und jedes Mal etwas tiefer
      case 'boing': this.ton_(t, 150, 330, 0.1, 0.34 * k, 'triangle', z); for (let i = 0; i < 5; i++) this.ton_(t + 0.1 + i * 0.07, 330 - i * 22, 250 - i * 14, 0.07, (0.3 - i * 0.05) * k, 'triangle', z); break;
      case 'karte': W(0, 0.35, 2600, 0.07, 0.7); this.ton_(t + 0.03, 210, 130, 0.06, 0.3 * k, 'sine', z); break;
      case 'trommel': for (let i = 0; i < 16; i++) W(i * 0.075, 0.1 + i * 0.016, 900, 0.06, 1.2); this.glocke(t + 1.25, 1046, 0.9, 0.2 * k, z); break;
      case 'schritt': W(0, 0.06, Z(350, 520), 0.05, 1); break;
      case 'wecker': for (let i = 0; i < 22; i++) this.glocke(t + i * 0.06, i % 2 ? 2350 : 2120, 0.09, 0.2 * k, z, [1, 2.4, 3.1]); break;
      case 'schulglocke': for (let i = 0; i < 26; i++) this.glocke(t + i * 0.055, i % 2 ? 1560 : 1640, 0.1, 0.17 * k, z, [1, 2.4, 3.6]); break;
      // Chilbi: Der Trommler zählt vier Schläge vor, dann der Tusch (zwei kurze, ein langer Akkord, Pauke und Becken) und ein paar Takte Humpa hinterher
      case 'chilbiTusch': fanfare(this, t, k, z); break;
      case 'anzaehlen': platzFrei(this, t, 3.3); for (let i = 0; i < 4; i++) { W(i * 0.8, 0.5, 2600, 0.035, 3); this.ton_(t + i * 0.8, 1500, 900, 0.03, 0.3 * k, 'triangle', z); } break;
      case 'tusch': { const blech = (dt, n, d, l) => { const f = hz(n); this.ton_(t + dt, f * 0.97, f, d, l * k, 'sawtooth', z); this.ton_(t + dt, f * 2, f * 2, d * 0.8, l * 0.3 * k, 'square', z); this.ton_(t + dt, f * 1.005, f * 1.005, d, l * 0.5 * k, 'sawtooth', z); };
        for (const [dt, d] of [[0, 0.13], [0.2, 0.13], [0.4, 0.95]]) { for (const n of [53, 60, 65, 69, 72]) blech(dt, n, d, n === 72 ? 0.11 : 0.075); this.ton_(t + dt, 120, 48, 0.2, 0.8 * k, 'sine', z); } W(0.4, 0.55, 7600, 1.1, 0.4); W(0.4, 0.3, 4200, 0.7, 0.5);
        for (let i = 0; i < 6; i++) { const u = 1.5 + i * 0.3, leise = 1 - i * 0.13; if (i % 2) for (const n of [65, 69, 72]) blech(u, n, 0.1, 0.04 * leise); else { blech(u, i % 4 ? 48 : 41, 0.2, 0.13 * leise); this.ton_(t + u, 110, 50, 0.14, 0.4 * leise * k, 'sine', z); } } break; }
      case 'pieps': for (let i = 0; i < 3; i++) this.ton_(t + i * 0.22, 1760, 1760, 0.12, 0.2 * k, 'square', z); break;
      case 'saege': this.ton_(t, 130, 210, 2.1, 0.22 * k, 'sawtooth', z); W(0, 0.25, 4200, 2.1, 0.4); for (let i = 0; i < 8; i++) W(0.25 + i * 0.22, 0.5, 6200, 0.07, 1.6); break;
      case 'spuelt': W(0, 0.5, 900, 1.3, 0.5); W(0.1, 0.3, 2600, 1.1, 0.6); this.ton_(t, 70, 62, 1.3, 0.3 * k, 'sine', z); break;
      case 'kasse': this.glocke(t, 2637, 0.5, 0.22 * k, z, [1, 2]); W(0.05, 0.5, 1800, 0.09, 1); this.ton_(t + 0.1, 180, 90, 0.12, 0.4 * k, 'sine', z); this.glocke(t + 0.16, 3136, 0.9, 0.24 * k, z, [1, 2]); break;
      case 'pumpe': this.ton_(t, 190, 90, 0.11, 0.5 * k, 'triangle', z); W(0.08, 0.5, 1500, 0.2, 0.8); break;
      case 'huch': this.ton_(t, 420, 760, 0.16, 0.3 * k, 'triangle', z); this.ton_(t + 0.02, 630, 1140, 0.14, 0.14 * k, 'sine', z); break;
      case 'lacher': for (let i = 0; i < 4; i++) this.ton_(t + i * 0.13, 620 - i * 55, 470 - i * 45, 0.1, 0.26 * k, 'triangle', z); break;
      case 'kreisch': this.ton_(t, 900, 1500, 0.5, 0.2 * k, 'sawtooth', z); this.ton_(t + 0.04, 1120, 1750, 0.45, 0.15 * k, 'sawtooth', z); break;
    }

  }
  /** Gebrabbel: Die Leute sprechen ihren Text in Unsinnssilben, jede Figur mit eigener Stimme */
  rede(figur, text, raum = 's', laut = 0.5) {
    if (!this.c || this.c.state !== 'running') return; const c = this.c, z = raum === 'nah' ? this.nah : this.kanal[raum].effekt, f0 = (STIMME[figur] || 160) * this.hoch, v = (text.toLowerCase().match(/[aeiouöüä]+/g) || ['a']).slice(0, 13), frage = /\?\s*$/.test(text), laut_ = /!/.test(text) ? 1.25 : 1; let t = c.currentTime + 0.02; const g = c.createGain(); g.gain.value = laut * laut_ * 2.8; g.connect(z);
    v.forEach((s, i) => { const [a, b] = VOKAL[s[0]], d = Z(0.07, 0.11) * (f0 < 130 ? 1.2 : 1), o = c.createOscillator(), h = c.createGain(), u = i / v.length, f = f0 * laut_ * (1 + Math.sin(i * 2.1) * 0.12 + (frage ? u * 0.5 : 0.12 - u * 0.25)); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f * 1.05, t + d); for (const [fr, l] of [[a, 0.9], [b, 0.5]]) { const q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = fr * (f0 > 180 ? 1.12 : 1); q.Q.value = 6; const w = c.createGain(); w.gain.value = l; o.connect(q).connect(w).connect(h); } h.gain.setValueAtTime(0.0001, t); h.gain.linearRampToValueAtTime(1, t + 0.018); h.gain.setValueAtTime(1, t + d * 0.6); h.gain.linearRampToValueAtTime(0.0001, t + d); h.connect(g); o.start(t); o.stop(t + d + 0.02); t += d + (Math.random() < 0.2 ? 0.05 : 0.012); });
  }
}
