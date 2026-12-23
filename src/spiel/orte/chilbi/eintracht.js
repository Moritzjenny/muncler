// «Noch ein Bürli» in B-Dur. Der Tusch bleibt ein eigenes Warnsignal, auch ohne Hintergrundmusik.
export const TUSCH = 0.35; export let SCHLAG = 0.5;      // SCHLAG: Haben sie es eilig, wird er mit dem nächsten Takt kürzer (ton.eile)
let uhr;
export function musikzeit() { return uhr ? uhr.c.currentTime - uhr.start : 0; }

// Pro Takt Grundton, Wechselbass und acht Achtel. Null hält den Ton, eine Lücke lässt Luft.
// Im zweiten Teil führt die Klarinette, im letzten Takt jeder Strophe wird abgesetzt.
const NOTEN = [
  [34,41, 62,65,70,0,69,67,65,62], [39,34, 63,0,67,70,72,0,70,67],
  [41,36, 65,69,72,0,75,72,69,65], [34,41, 70,0,0,,65,,62,65],
  [43,38, 67,0,70,74,72,70,67,0], [36,43, 63,67,72,0,70,67,63,60],
  [41,36, 65,,69,72,70,0,0,0], [34,41],
  [39,34, 67,70,75,0,74,75,70,67], [34,41, 65,0,62,65,70,0,0,],
  [36,43, 63,67,72,,72,70,67,63], [41,36, 65,0,69,72,75,0,72,69],
  [34,41, 70,0,74,0,77,74,70,65], [41,36, 69,72,75,0,72,,69,65],
  [34,41, 70,74,77,,70,0,0,0], [34,41],
];
const TERZ = {60:57,62:58,63:60,65:62,67:63,69:65,70:67,72:69,74:70,75:72,77:74};

function instrumente(ton) {
  const c = ton.c, musik = c.createGain(), wagen = c.createGain();
  musik.connect(ton.kanal.s.musik);
  // Die offene Klappe lässt mehr Höhen durch als eine geschlossene Küchentür.
  wagen.gain.value = 0.62; musik.connect(wagen).connect(ton.kanal.k.musik);
  const wellen = [
    [0,1,0.78,0.46,0.22,0.13,0.08,0.04], // Tuba
    [0,1,0.86,0.71,0.51,0.3,0.21,0.14,0.08,0.045,0.025], // Trompete
    [0,1,0.09,0.54,0.04,0.24,0.025,0.11,0.017,0.044], // Klarinette
  ].map((a) => c.createPeriodicWave(new Float32Array(a.length), new Float32Array(a)));
  const stimmen = [-0.32,-0.11,0.14,0.34].map((pan) => {
    if (!c.createStereoPanner) return musik;
    const p = c.createStereoPanner(); p.pan.value = pan; p.connect(musik); return p;
  });
  function note(i, n, t, d, pegel, ziel = stimmen[i]) {
    const o = c.createOscillator(), h = c.createGain(), g = h.gain;
    o.setPeriodicWave(wellen[i]); o.frequency.value = 440 * 2 ** ((n - 69) / 12);
    // Anblasen von leicht unten, dann erst Vibrato auf längeren Tönen.
    o.detune.setValueAtTime(i === 2 ? -9 : -28, t);
    o.detune.linearRampToValueAtTime(i === 1 ? 3 : -2, t + 0.047);
    for (let j = 0; 0.19 + j * 0.094 < d; j++)
      o.detune.linearRampToValueAtTime(j % 2 ? -6 : 6, t + 0.19 + j * 0.094);
    g.setValueAtTime(0, t); g.linearRampToValueAtTime(pegel, t + (i === 0 ? 0.038 : 0.021));
    g.linearRampToValueAtTime(pegel * 0.73, t + d * 0.68); g.linearRampToValueAtTime(pegel * 0.6, t + d);
    g.exponentialRampToValueAtTime(0.0001, t + d + 0.068);
    o.connect(h).connect(ziel); o.start(t); o.stop(t + d + 0.08);
  }
  return { note, musik, trommel: stimmen[3] };
}

/** Die Instrumente der Eintracht, auch für andere Stücke (galopp.js) */
export const blaeser = (ton) => (ton.eintracht ??= instrumente(ton));

export function polka(ton, t, nr) {
  SCHLAG = 0.5 / ton.eilt;
  if (!nr || !uhr || uhr.c !== ton.c || Math.abs(t - (uhr.start + nr * 4 * SCHLAG)) > 0.05)
    uhr = { c: ton.c, start: t - nr * 4 * SCHLAG };
  const { note, trommel } = ton.eintracht ??= instrumente(ton);
  const [bass, wechsel, ...folge] = NOTEN[nr % NOTEN.length];
  if (!folge.length) return;
  const solo = (Math.floor(nr / 8) + Math.floor(nr / 16)) % 2 ? 2 : 1;
  for (let i = 0; i < 4; i++) {
    const a = t + i * SCHLAG, schwer = !(i % 2);
    if (ton.tubaZu) ton.wisch(a, 0.12, trommel, 260, 0.14, 1.4); else note(0, schwer ? bass : wechsel, a, schwer ? 0.32 : 0.21, schwer ? 0.26 : 0.19);      // steckt etwas in der Tuba, kommt nur noch Luft
    if (schwer) ton.ton_(a, 136, 57, 0.22, 0.16, 'sine', trommel);
    else ton.wisch(a, 0.145, trommel, 1950, 0.135, 0.85);
    ton.wisch(a + SCHLAG / 2, 0.081, trommel, 6100, 0.09, 0.55);
  }
  for (let i = 0; i < folge.length; i++) {
    const n = folge[i]; if (!n) continue;
    let l = 1; while (folge[i + l] === 0) l++;
    const a = t + i * SCHLAG / 2 + (i % 2 ? 0.013 : 0), d = l * SCHLAG / 2 - 0.075;
    note(solo, n, a, d, i % 2 ? 0.102 : 0.142);
    if (l > 1 || i % 2) note(3 - solo, TERZ[n], a + 0.012, d * 0.91, 0.084);
  }
}

export function platzFrei(ton, t, dauer) {
  const { musik } = ton.eintracht ??= instrumente(ton);
  musik.gain.cancelScheduledValues(t);
  musik.gain.setTargetAtTime(0.015, t, 0.04);
  musik.gain.setTargetAtTime(1, t + dauer, 0.25);
}
export function fanfare(ton, t, k, ziel) {
  platzFrei(ton, t, 16 * TUSCH);
  const { note } = ton.eintracht;
  const melodie = [58,62,65,0,70,69,67,65, 63,67,72,0,69,65,62,65, 70,0,74,70,69,0,72,69, 70,,65,,70,0,0,0];
  for (let i = 0; i < melodie.length; i++) {
    const n = melodie[i]; if (!n) continue;
    let l = 1; while (melodie[i+l] === 0) l++;
    const a = t + i * TUSCH / 2, d = l * TUSCH / 2 - 0.055;
    note(1, n, a, d, (i % 2 ? 0.135 : 0.22) * k, ziel);
    note(2, (TERZ[n] ?? 55) + 12, a + 0.009, d, 0.095 * k, ziel);
  }
  [34,41,34,41,36,43,41,36,34,41,41,36,34,41,34].forEach((n, j) => {
    const a = t + j * TUSCH;
    note(0, n, a, j === 14 ? 0.62 : 0.19, 0.27 * k, ziel);
    if (j % 2) ton.wisch(a, 0.25*k, ziel, 2200, 0.13, 0.8);
    else ton.ton_(a, 144, 50, 0.26, 0.39*k, 'sine', ziel);
    if (!j || j === 14) ton.wisch(a, 0.32*k, ziel, 6550, 0.66, 0.5);
  });
}
