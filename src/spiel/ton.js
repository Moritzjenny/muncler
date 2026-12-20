// Der ganze Ton, ohne eine einzige Audiodatei: Ein Jazz-Trio im Saal, ein hektischer Galopp in der Küche, dazu
// Brutzeln, Scheppern und Gebrabbel. Jeder Raum hat seinen eigenen Kanal. Wer im Saal steht, hört die Küche nur
// noch dumpf durch die Tür, und umgekehrt. An der Schwingtür wird hart umgeschaltet: ZACK, Jazz.
const Z = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)], hz = (n) => 440 * 2 ** ((n - 69) / 12);

const AKKORD = { maj7: [0, 4, 7, 11, 14], m7: [0, 3, 7, 10, 14], 7: [0, 4, 7, 10, 14], m6: [0, 3, 7, 9, 14] }, LEITER = { maj7: [0, 2, 4, 7, 9, 11], m7: [0, 2, 3, 5, 7, 10], 7: [0, 2, 4, 7, 9, 10], m6: [0, 2, 3, 5, 7, 9] };
// Sechzehn Takte für den Abend: [Grundton, Akkord] (zwei Einträge: halbe Takte)
const JAZZ = [[[41, 'maj7']], [[38, 'm7']], [[43, 'm7']], [[36, '7']], [[45, 'm7']], [[38, '7']], [[43, 'm7'], [36, '7']], [[41, 'maj7']], [[46, 'maj7']], [[46, 'm6']], [[45, 'm7']], [[38, '7']], [[43, 'm7']], [[36, '7']], [[41, 'maj7'], [38, '7']], [[43, 'm7'], [36, '7']]];
const MOTIVE = [[[0, 0], [1.5, 2], [2, 3], [3.5, 1]], [[0.5, 3], [1, 2], [1.5, 1], [3, 0]], [[1, 0], [1.5, 1], [2, 2], [2.5, 4], [3.5, 3]], [[0, 4], [2, 2]], [[2, 0], [2.5, 2], [3, 1]], []];
// Küchengalopp in a-Moll: Akkord je Takt und eine rennende Melodie (Halbtöne über a', null = Pause), acht Sechzehntel je Takt
const GALOPP = [['a', [0, 3, 7, 3, 12, 7, 3, 7]], ['a', [0, 3, 7, 3, 12, null, 11, 12]], ['e', [11, 8, 4, 8, 11, 8, 4, 2]], ['e', [4, 5, 6, 7, 8, 9, 10, 11]], ['a', [12, 11, 12, 7, 8, 7, 3, 2]], ['d', [5, 8, 12, 8, 17, 12, 8, 5]], ['e', [4, 8, 11, 16, 14, 11, 8, 4]], ['a', [0, null, 12, null, 0, null, null, null]], ['c', [3, 7, 10, 7, 15, 10, 7, 10]], ['g', [10, 14, 17, 14, 10, 5, 2, 5]], ['c', [3, 7, 15, 14, 15, 10, 7, 3]], ['e', [4, 8, 11, 14, 16, 14, 11, 8]], ['a', [0, 1, 2, 3, 4, 5, 6, 7]], ['d', [8, 7, 8, 5, 8, 7, 8, 12]], ['e', [11, null, 11, 11, 11, null, 8, 11]], ['a', [12, null, 12, null, 12, null, null, null]]];
const BASS = { a: [33, 28], e: [28, 35], d: [38, 33], c: [36, 31], g: [31, 38] }, GRIFF = { a: [57, 60, 64], e: [56, 59, 64], d: [57, 62, 65], c: [55, 60, 64], g: [55, 59, 65] };
const STIMME = { baron: 92, madame: 225, direktor: 108, graefin: 250, monsieur: 135, tante: 190, professor: 118, signora: 270, kritiker: 100, koch0: 150, koch1: 178, koch2: 128, koch3: 205 };
const VOKAL = { a: [800, 1250], e: [420, 2000], i: [300, 2300], o: [450, 850], u: [330, 750], ö: [400, 1500], ü: [290, 1800], ä: [620, 1750] };

// Je Raum: Lautstärke, wenn man drin steht; Rest durch die geschlossene Tür; wie dumpf dieser Rest ist (Hz)
const DURCH = { k: [1.5, 0.34, 520], s: [1, 0.2, 420] };

export class Ton {
  constructor() { this.c = null; this.werte = { musik: 0.55, effekte: 0.8 }; this.wo = 's'; this.hektik = 0; this.an = true; this.spieler = { k: null, s: null }; }
  /** Erst nach dem ersten Klick oder Tastendruck erlaubt der Browser Ton */
  start() {
    if (this.c) { if (this.c.state === 'suspended' && this.an) this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = (this.c = new C({ latencyHint: 'interactive' })); this.haupt = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -9; k.knee.value = 8; k.ratio.value = 9; k.attack.value = 0.003; k.release.value = 0.14; this.haupt.connect(k).connect(c.destination);
    const n = c.sampleRate * 2, r = (this.rausch = c.createBuffer(1, n, c.sampleRate)), d = r.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const kn = (this.knister = c.createBuffer(1, n, c.sampleRate)), e = kn.getChannelData(0); let h = 0; for (let i = 0; i < n; i++) { if (Math.random() < 0.0016) h = Z(0.3, 1); e[i] = (Math.random() * 2 - 1) * (0.2 + h); h *= 0.993; }
    const hall = (dauer, hell) => { const l = Math.floor(c.sampleRate * dauer), b = c.createBuffer(2, l, c.sampleRate); for (let q = 0; q < 2; q++) { const x = b.getChannelData(q); let t = 0; for (let i = 0; i < l; i++) { t += (Math.random() * 2 - 1 - t) * hell; x[i] = t * (1 - i / l) ** 2.6; } } const v = c.createConvolver(); v.buffer = b; return v; };
    const raum = (dauer, hell, nass) => { const ein = c.createGain(), tief = c.createBiquadFilter(), aus = c.createGain(), v = hall(dauer, hell), w = c.createGain(); tief.type = 'lowpass'; tief.frequency.value = 18000; tief.Q.value = 0.3; w.gain.value = nass; ein.connect(tief); ein.connect(v); v.connect(w).connect(tief); tief.connect(aus).connect(this.haupt); const m = c.createGain(), f = c.createGain(); m.connect(ein); f.connect(ein); return { ein, tief, aus, musik: m, effekt: f }; };
    this.kanal = { k: raum(0.45, 0.5, 0.35), s: raum(1.7, 0.28, 0.5) }; this.nah = c.createGain(); this.nah.connect(this.haupt); const ui = c.createGain(); ui.gain.value = 0.25; this.nah.connect(ui).connect(this.kanal.k.ein);
    this.dauer = { braten: this.schleife(this.knister, 'bandpass', 5200, 0.5), fett: this.schleife(this.rausch, 'highpass', 6500, 0.4), herd: this.schleife(this.knister, 'bandpass', 4200, 0.6, this.kanal.k.effekt), feuer: this.schleife(this.knister, 'lowpass', 900, 0.6, this.kanal.k.effekt), abzug: this.schleife(this.rausch, 'lowpass', 150, 0.5, this.kanal.k.effekt), giessen: this.schleife(this.rausch, 'bandpass', 700, 2), saal: this.schleife(this.rausch, 'bandpass', 420, 0.7, this.kanal.s.effekt) }; this.dauer.abzug.gain.value = 0.1; this.dauer.saal.gain.value = 0.012;
    this.setze(); this.raum(this.wo, true); this.stufen = { kochen: 0 }; this.instrumente(); this.takt = { k: { t: c.currentTime + 0.3, n: 0 }, s: { t: c.currentTime + 0.3, n: 0 } }; this.melodie = 72; setInterval(() => this.vorausplanen(), 70); this.geklapper = c.currentTime + 2; this.gemurmel = c.currentTime + 1; this.blubb = 0;
  }
  schleife(puffer, art, f, q, ziel) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = puffer; s.loop = true; s.loopStart = Math.random(); b.type = art; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(ziel || this.nah); s.start(); return g; }
  hin(p, w, zeit = 0.06) { p.cancelScheduledValues(this.c.currentTime); p.setTargetAtTime(w, this.c.currentTime, zeit); }
  setze(was, x) { if (was) this.werte[was] = x; if (!this.c) return; for (const k of ['k', 's']) { this.hin(this.kanal[k].musik.gain, this.werte.musik * (k === 'k' ? 0.5 : 0.85)); this.hin(this.kanal[k].effekt.gain, this.werte.effekte); } this.hin(this.nah.gain, this.werte.effekte); }
  pause(an) { this.an = !an; if (!this.c) return; if (an) this.c.suspend(); else this.c.resume(); }
  /** ZACK: in welchem Raum stehen die Ohren? */
  raum(r, sofort) { this.wo = r; if (!this.c) return; const z = sofort ? 0.001 : 0.035, k = this.kanal; for (const q of ['k', 's']) { const hier = q === r, [voll, rest, f] = DURCH[q]; this.hin(k[q].aus.gain, hier ? voll : rest, z); this.hin(k[q].tief.frequency, hier ? 18000 : f, z); } }

  /** Die Schwingtür ist kurz offen: Der andere Raum schwappt herein */
  tuerOffen() { if (!this.c) return; const q = this.wo === 'k' ? 's' : 'k', k = this.kanal[q], t = this.c.currentTime, [, l, zu] = DURCH[q]; for (const [p, a, b] of [[k.tief.frequency, 3800, zu], [k.aus.gain, 0.75, l]]) { p.cancelScheduledValues(t); p.setTargetAtTime(a, t, 0.02); p.setTargetAtTime(b, t + 0.3, 0.12); } }

  // ---------- Musik ----------
  instrumente() {                         // Klavier, Bass und Marimba einmal ausrechnen, danach nur noch abspielen
    const c = this.c, sr = c.sampleRate; this.probe = { klavier: [], bass: [], marimba: [] };
    const rechne = (note, dauer, teile) => { const n = Math.floor(sr * dauer), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), f0 = hz(note); for (const [m, a, ab] of teile) { const w = (2 * Math.PI * f0 * m) / sr; if (f0 * m > sr * 0.45) continue; const k = 2 * Math.cos(w); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), h = a; const q = Math.exp(-ab / sr); for (let i = 0; i < n; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; d[i] += y * h; h *= q; } } const an = sr * 0.003, aus = sr * 0.03; for (let i = 0; i < an; i++) d[i] *= i / an; for (let i = 0; i < aus; i++) d[n - 1 - i] *= i / aus; return { note, b }; };
    const arbeit = [...[43, 55, 67, 79].map((n) => () => this.probe.klavier.push(rechne(n, 2, Array.from({ length: 11 }, (_, i) => { const m = i + 1; return [m * Math.sqrt(1 + 0.0005 * m * m), 0.34 / m ** 1.35, 1.1 + m * 0.55 + (n - 43) * 0.03]; })))), () => this.probe.bass.push(rechne(33, 1.1, [[1, 0.34, 2.6], [2, 0.4, 3.6], [3, 0.32, 5], [4, 0.22, 7], [5, 0.14, 10], [6, 0.09, 13], [8, 0.05, 19], [11, 0.025, 28]])), () => this.probe.marimba.push(rechne(69, 0.5, [[1, 0.5, 11], [3.93, 0.2, 24], [9.2, 0.07, 50]]))];
    const weiter = () => { arbeit.shift()?.(); if (arbeit.length) setTimeout(weiter, 12); }; weiter();
  }
  note(was, n, t, laut, ziel, dauer) { const l = this.probe[was]; if (!l.length) return; let p = l[0]; for (const x of l) if (Math.abs(x.note - n) < Math.abs(p.note - n)) p = x; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = p.b; s.playbackRate.value = 2 ** ((n - p.note) / 12); g.gain.setValueAtTime(laut, t); if (dauer) g.gain.setTargetAtTime(0, t + dauer, 0.06); s.connect(g).connect(ziel); s.start(t); }
  wisch(t, laut, ziel, f = 5200, dauer = 0.09, q = 0.8) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rausch; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + dauer * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); s.connect(b).connect(g).connect(ziel); s.start(t, Math.random()); s.stop(t + dauer + 0.02); }
  vorausplanen() {
    const c = this.c; if (c.state !== 'running') return; const bis = c.currentTime + 0.28; for (const k of ['k', 's']) if (this.takt[k].t < c.currentTime - 0.3) this.takt[k].t = c.currentTime + 0.05;
    while (this.takt.s.t < bis + 0.6) this.jazz(this.takt.s); while (this.takt.k.t < bis) this.galopp(this.takt.k);
    if (this.geklapper < bis) { this.klang(wahl(['klirr', 'topfdeckel', 'klopf', 'hack', 'klirr', 'topfdeckel']), Z(0.14, 0.34) + this.hektik * 0.55, 'k'); this.geklapper = c.currentTime + Z(0.5, 2.6) * (1.2 - this.hektik * 0.95); }
    // Rauchmelder: in der Küche nicht zu überhören, im Saal nur noch ein feines Piepsen hinter der Tür
    if (this.brennt && this.piep < bis) { const t = Math.max(c.currentTime, this.piep || 0) + 0.02; for (const d of [0, 0.16, 0.32]) { this.ton_(t + d, 2960, 2960, 0.09, 0.11, 'triangle', this.kanal.k.effekt); if (this.wo === 's') this.ton_(t + d, 2960, 2960, 0.09, 0.011, 'sine', this.kanal.s.effekt); } this.piep = t + 1.25; }
    if (this.gemurmel < bis) { if (Math.random() < 0.3) this.klang('glas', 0.14, 's'); else this.rede(wahl(Object.keys(STIMME).slice(0, 8)), 'mamu la romi na wenu', 's', 0.05); this.gemurmel = c.currentTime + Z(1.2, 3.6); }
    const b = this.stufen.kochen; if (b > 0 && this.blubb < bis) { this.klang('blubb', b * Z(0.15, 0.4)); this.blubb = c.currentTime + Z(0.05, 0.28) / (0.4 + b); }
  }
  jazz(T) {                                // ein Takt: gehender Bass, Besen, Klavier
    const z = this.kanal.s.musik, beat = 60 / 104, sw = (b) => { const g = Math.floor(b), r = b - g; return T.t + (g + (r >= 0.5 ? 0.66 + (r - 0.5) * 0.68 : r * 1.32)) * beat; }, a = JAZZ[T.n % 16], n = JAZZ[(T.n + 1) % 16][0];
    for (let b = 0; b < 4; b++) { const [g, art] = a.length > 1 && b > 1 ? a[1] : a[0], ak = AKKORD[art], halb = a.length > 1, naechst = halb && b < 2 ? a[1][0] : n[0], ton = b === 0 || (halb && b === 2) ? g : b === 3 || (halb && b === 1) ? naechst + wahl([-1, 1, 7]) : g + wahl([ak[1], ak[2], ak[2], ak[3]]); this.note('bass', ton > 48 ? ton - 12 : ton, sw(b), 0.36, z, beat * 0.9); this.wisch(sw(b), b % 2 ? 0.11 : 0.06, z, 6800, b % 2 ? 0.16 : 0.1); if (b % 2) this.wisch(sw(b + 0.5), 0.05, z, 8200, 0.06); }
    for (let i = 0; i < a.length; i++) { const [g, art] = a[i], ak = AKKORD[art], h = [ak[1], ak[3], ak[4]].map((x) => { let y = g + x; while (y < 52) y += 12; while (y > 66) y -= 12; return y; }); for (const s of a.length > 1 ? [i * 2 + wahl([0, 0.5])] : wahl([[0.5, 2.5], [0, 1.5], [1.5], [0, 2.5]])) h.forEach((x) => this.note('klavier', x, sw(s) + Z(0, 0.012), 0.27, z, beat * Z(0.5, 1.6))); }
    if (T.n % 4 === 0 || Math.random() < 0.25) this.motiv = wahl(MOTIVE); if (T.n % 4 !== 3) { const [g, art] = a[0], l = LEITER[art], leiter = []; for (let o = 24; o < 60; o += 12) for (const x of l) leiter.push(g + o + x); const nah = leiter.reduce((p, x, i) => (Math.abs(x - this.melodie) < Math.abs(leiter[p] - this.melodie) ? i : p), 0); for (const [b, st] of this.motiv || []) { const x = leiter[Math.max(0, Math.min(leiter.length - 1, nah + st - 1))]; if (x > 60 && x < 86) { this.note('klavier', x, sw(b) + Z(0, 0.015), Z(0.42, 0.6), z, beat * 1.2); this.melodie = x; } } if (this.melodie > 80 || this.melodie < 66) this.melodie = 73; }
    T.t += beat * 4; T.n++;
  }
  galopp(T) {                              // ein Takt Küche: je mehr schiefgeht, desto schneller und voller
    const z = this.kanal.k.musik, h = this.hektik, s16 = 60 / (150 + h * 58) / 4, [ak, mel] = GALOPP[T.n % 16], hoch = h > 0.7 ? 1 : 0, spielt = h > 0.25 || Math.floor(T.n / 8) % 2 === 1;
    for (let i = 0; i < 2; i++) this.note('bass', BASS[ak][i] + hoch, T.t + i * 4 * s16, 0.42 + h * 0.12, z, s16 * 1.6); for (const i of [2, 6]) GRIFF[ak].forEach((n) => this.note('marimba', n + hoch, T.t + i * s16, 0.2 + h * 0.08, z)); for (let i = 0; i < 8; i++) { this.wisch(T.t + i * s16, i % 4 === 2 ? 0.07 : 0.02 + h * 0.02, z, i % 4 === 2 ? 2600 : 8600, i % 4 === 2 ? 0.07 : 0.03); if (spielt && mel[i] !== null) this.note('marimba', 69 + mel[i] + hoch, T.t + i * s16, 0.34, z); }
    if (h > 0.45) for (const i of [0, 3, 4, 7]) { this.wisch(T.t + i * s16, (i % 4 ? 0.1 : 0.2) * h, z, 1500, 0.05, 0.6); if (!(i % 4)) this.ton_(T.t + i * s16, 150, 52, 0.12, 0.34 * h, 'sine', z); }
    if (h > 0.6) for (let i = 0; i < 8; i++) if (mel[i] !== null && mel[i] !== undefined) this.note('marimba', 81 + mel[i] + hoch, T.t + i * s16, 0.2 * h, z);
    if (h > 0.75) for (const i of [2, 6]) GRIFF[ak].forEach((n) => this.ton_(T.t + i * s16, hz(n + 12 + hoch), hz(n + 12 + hoch), s16 * 0.9, 0.05, 'sawtooth', z)); T.t += s16 * 8; T.n++;
  }

  // ---------- Dauergeräusche ----------
  braten(x) { if (!this.c) return; this.hin(this.dauer.braten.gain, x * 0.5); this.hin(this.dauer.fett.gain, x * 0.05); }
  kochen(x) { if (this.c) this.stufen.kochen = x; }
  giessen(x) { if (this.c && this.giesst !== x) { this.giesst = x; this.hin(this.dauer.giessen.gain, x * 0.3, 0.03); } }
  herd(pfannen, feuer) { if (!this.c) return; if (feuer && !this.brennt) this.piep = this.c.currentTime + 1.6; this.brennt = feuer > 0; const s = pfannen + '/' + feuer; if (s === this.herdSig) return; this.herdSig = s; this.hin(this.dauer.herd.gain, Math.min(0.34, pfannen * 0.13)); this.hin(this.dauer.feuer.gain, Math.min(1.4, feuer * 0.8)); }

  // ---------- einzelne Klänge ----------
  ton_(t, f0, f1, dauer, laut, art = 'sine', ziel) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = art; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.03); }
  glocke(t, f, dauer, laut, ziel, teile = [1, 2.76, 5.4, 8.9]) { teile.forEach((m, i) => this.ton_(t, f * m, f * m, dauer / (1 + i * 0.7), laut / (1 + i * 1.3), 'sine', ziel)); }
  klang(name, k = 1, raum = null) {
    if (!this.c || this.c.state !== 'running' || k <= 0) return; const t = this.c.currentTime + 0.004, z = raum ? this.kanal[raum].effekt : this.nah, W = (dt, laut, f, d, q) => this.wisch(t + dt, laut * k, z, f, d, q);
    switch (name) {
      case 'klick': this.ton_(t, 900, 600, 0.04, 0.2, 'triangle', z); break;
      case 'hack': W(0, 0.9, 2300, 0.05, 0.7); this.ton_(t, 260, 90, 0.11, 0.8 * k, 'triangle', z); this.ton_(t, 520, 300, 0.05, 0.3 * k, 'square', z); break;
      case 'klopf': W(0, 0.4, 900, 0.05, 1); this.ton_(t, 200, 110, 0.09, 0.5 * k, 'triangle', z); break;
      case 'legt': W(0, 0.55, 700, 0.08, 0.8); this.ton_(t, 150, 80, 0.09, 0.45 * k, 'sine', z); break;
      case 'nimmt': this.ton_(t, 330, 520, 0.08, 0.36 * k, 'triangle', z); W(0, 0.2, 3000, 0.06); break;
      case 'klirr': case 'glas': this.glocke(t, Z(1900, 2600), 0.3, 0.16 * k, z, [1, 2.3, 4.2]); W(0, 0.12, 7000, 0.03); break;
      case 'topfdeckel': this.glocke(t, Z(480, 820), 0.45, 0.24 * k, z, [1, 1.52, 2.37, 3.9, 5.1]); W(0, 0.3, 3500, 0.04); break;
      case 'zisch': W(0, 0.6, 5200, 0.7 * Math.max(0.4, k), 0.5); W(0.05, 0.25, 3000, 0.4, 0.5); break;
      case 'platsch': W(0, 0.8, 620, 0.16, 0.9); W(0.03, 0.35, 1900, 0.12, 0.8); this.ton_(t, 340, 90, 0.16, 0.5 * k, 'sine', z); break;
      case 'wusch': W(0, 0.5, 900, 0.22, 1.1); W(0.05, 0.3, 1800, 0.18, 1.1); break;
      case 'schrubb': W(0, 0.35, Z(2200, 3400), 0.09, 1.4); break;
      case 'salz': for (let i = 0; i < 3; i++) W(i * 0.03, 0.2, 8200, 0.03, 1); break;
      case 'blubb': { const f = Z(160, 420); this.ton_(t, f, f * Z(1.6, 2.4), 0.07, 0.5 * k, 'sine', z); break; }
      case 'ding': this.glocke(t, 1870, 1.3, 0.32 * k, z); break;
      case 'tuer': W(0, 0.9, 260, 0.13, 0.7); this.ton_(t, 120, 55, 0.16, 0.9 * k, 'sine', z); for (const [d, l] of [[0.26, 0.5], [0.5, 0.3], [0.72, 0.16]]) { W(d, l, 320, 0.09, 0.8); this.ton_(t + d, 105, 60, 0.09, l * 0.6 * k, 'sine', z); } break;
      case 'bonk': this.ton_(t, 640, 190, 0.2, 0.7 * k, 'triangle', z); this.ton_(t, 180, 70, 0.18, 0.8 * k, 'sine', z); this.glocke(t + 0.03, 900, 0.5, 0.12 * k, z); break;
      case 'plumps': this.ton_(t, 130, 45, 0.22, 1 * k, 'sine', z); W(0, 0.6, 300, 0.12, 0.8); break;
      case 'rutsch': this.ton_(t, 1250, 260, 0.42, 0.28 * k, 'sine', z); this.ton_(t + 0.4, 130, 50, 0.2, 0.9 * k, 'sine', z); break;
      case 'hui': this.ton_(t, 320, 1150, 0.42, 0.26 * k, 'sine', z); W(0, 0.3, 1200, 0.35, 1); break;
      case 'gepackt': this.ton_(t, 240, 480, 0.12, 0.35 * k, 'triangle', z); this.rede('koch1', 'hehe', raum || 'nah', 0.5); break;
      case 'scherben': for (let i = 0; i < 9; i++) this.glocke(t + Z(0, 0.28), Z(1800, 5200), Z(0.08, 0.3), Z(0.06, 0.2) * k, z, [1, 2.1]); W(0, 0.8, 5200, 0.25, 0.5); break;
      case 'feuer': W(0, 1, 260, 0.6, 0.5); W(0.05, 0.6, 1200, 0.5, 0.5); this.ton_(t, 90, 40, 0.5, 0.9 * k, 'sine', z); break;
      case 'schaum': W(0, 0.5, 2400, 0.2, 0.4); break;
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
      case 'schritt': W(0, 0.06, Z(350, 520), 0.05, 1); break;
      case 'kreisch': this.ton_(t, 900, 1500, 0.5, 0.2 * k, 'sawtooth', z); this.ton_(t + 0.04, 1120, 1750, 0.45, 0.15 * k, 'sawtooth', z); break;
    }

  }
  /** Gebrabbel: Die Leute sprechen ihren Text in Unsinnssilben, jede Figur mit eigener Stimme */
  rede(figur, text, raum = 's', laut = 0.5) {
    if (!this.c || this.c.state !== 'running') return; const c = this.c, z = raum === 'nah' ? this.nah : this.kanal[raum].effekt, f0 = STIMME[figur] || 160, v = (text.toLowerCase().match(/[aeiouöüä]+/g) || ['a']).slice(0, 13), frage = /\?\s*$/.test(text), laut_ = /!/.test(text) ? 1.25 : 1; let t = c.currentTime + 0.02; const g = c.createGain(); g.gain.value = laut * laut_ * 2.8; g.connect(z);
    v.forEach((s, i) => { const [a, b] = VOKAL[s[0]], d = Z(0.07, 0.11) * (f0 < 130 ? 1.2 : 1), o = c.createOscillator(), h = c.createGain(), u = i / v.length, f = f0 * laut_ * (1 + Math.sin(i * 2.1) * 0.12 + (frage ? u * 0.5 : 0.12 - u * 0.25)); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f * 1.05, t + d); for (const [fr, l] of [[a, 0.9], [b, 0.5]]) { const q = c.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = fr * (f0 > 180 ? 1.12 : 1); q.Q.value = 6; const w = c.createGain(); w.gain.value = l; o.connect(q).connect(w).connect(h); } h.gain.setValueAtTime(0.0001, t); h.gain.linearRampToValueAtTime(1, t + 0.018); h.gain.setValueAtTime(1, t + d * 0.6); h.gain.linearRampToValueAtTime(0.0001, t + d); h.connect(g); o.start(t); o.stop(t + d + 0.02); t += d + (Math.random() < 0.2 ? 0.05 : 0.012); });
  }
}
