// Backt das Licht der Räume in die Farben der Dreiecke und schreibt web/raum-<name>.bin und web/raum-<name>-ich.bin.
// Zwei Sorten Dreiecke: was der Blick von oben sieht, und was nur die Ich-Sicht sieht (Decke, Vorderwand, Rückseiten der Möbel).
// Die zweite Sorte steht in der Datei «-ich». Das Spiel lädt sie nach dem Menü und zeichnet sie nur in der Ich-Sicht.
// Fürs Licht gibt es die Bauteile der Ich-Sicht nicht: So bleibt der Blick von oben, wie er war, und die Wände sind in beiden Sichten gleich hell.
//   node raum/backen.mjs              alle Räume aller Orte, gute Qualität (etwa eine Minute je Raum)
//   node raum/backen.mjs kueche 40    nur die Küche der Muncler Cuisine, schnelle Vorschau mit 40 Strahlen
//   node raum/backen.mjs ausfahrt zug  beide Räume dieser Orte (Namen: RAEUME in licht.mjs). Mehrere Räume backen gleichzeitig, drei aufs Mal
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { cpus } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { baum, macheSucher } from './strahlen.mjs';
import { licht, RAEUME } from './licht.mjs';
import './modelle.mjs';
import { Bau, MUSTER } from '../src/gemeinsam/bau.js';
import { kreuz, einheit, zufall } from '../src/gemeinsam/form.js';
import { RAUM } from '../src/gemeinsam/grundriss.js';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

const SPIEGEL = [128, 64];      // Grösse des Bilds, das sich in Metall spiegelt
// Wie die Zahlen in der Datei stehen: zuerst alle unteren Bytes, dann alle oberen. So findet das Packen mehr Gleiches
const ebene = (werte, bytes) => { const n = werte.length, aus = Buffer.alloc(n * bytes); for (let i = 0; i < n; i++) for (let b = 0; b < bytes; b++) aus[b * n + i] = (werte[i] >>> (8 * b)) & 255; return aus; };
const zick = (d, bits) => { const h = 1 << (bits - 1), m = (1 << bits) - 1; d = ((d + h) & m) - h; return (d << 1) ^ (d >> 31); };
/** Was sich aufeinander folgend nur wenig ändert, wird als Abstand zum vorigen Wert geschrieben: Das packt sich viel besser */
const spur = (werte, bits) => { let alt = 0; return ebene(werte.map((q) => { const d = zick(q - alt, bits) & ((1 << bits) - 1); alt = q; return d; }), bits / 8); };
const inFolge = (ind) => { let neuester = 0; return ebene(ind.map((i) => { const d = neuester - i; if (!d) neuester++; return d; }), 3); };

if (!isMainThread) arbeiter(); else await haupt();

async function haupt() {
  const wuensche = process.argv.slice(2).filter((x) => isNaN(x)), welche = !wuensche.length ? Object.keys(RAEUME) : wuensche.flatMap((w) => { const l = RAEUME[w] ? [w] : Object.keys(RAEUME).filter((n) => RAEUME[n].ort === w); if (!l.length) throw new Error(`Diesen Raum gibt es nicht: ${w}. Bekannt: ${Object.keys(RAEUME).join(', ')}`); return l; });
  const strahlen = Number(process.argv.find((x, i) => i > 1 && !isNaN(x)) || 220);
  // Mehrere Räume: jeder in einem eigenen Prozess, drei gleichzeitig. Vieles rechnet nur auf einem Kern, so sind trotzdem alle beschäftigt
  if (welche.length > 1) {
    const offen = welche.slice(), zugleich = Math.min(3, welche.length), kern = Math.max(1, Math.floor((cpus().length - 1) / zugleich)), reihe = async () => { for (let n; (n = offen.shift());) await new Promise((ok, f) => spawn(process.execPath, [fileURLToPath(import.meta.url), n, String(strahlen)], { stdio: 'inherit', env: { ...process.env, ARBEITER: String(kern) } }).on('error', f).on('exit', (c) => (c ? f(new Error(`${n} liess sich nicht backen`)) : ok()))); };
    await Promise.all(Array.from({ length: zugleich }, reihe)); return;
  }
  for (const name of welche) {
    const t0 = Date.now(), b = new Bau(), L = licht(name), mod = await import(`./${RAEUME[name].datei}.js`);      // licht() stellt den Grundriss des Orts ein, bevor die Datei des Raums ihn liest
    mod[RAEUME[name].baut](b);
    // Reihenfolge: erst das Gewöhnliche, dann die festen Bauteile der Ich-Sicht (nurIch 1), dann die Decken (nurIch 2, lassen das Licht durch), zuletzt die Kappe (fest: verdeckt nur den Blick von oben)
    const rang = (d) => (d[3].fest ? 3 : d[3].nurIch || 0), alle = b.dreiecke.slice().sort((x, y) => rang(x) - rang(y)), stoffe = [...new Set(alle.map((d) => d[3]))], nr = new Map(stoffe.map((s, i) => [s, i])), S = stoffe.length;
    const n1 = alle.filter((d) => !rang(d)).length, n2 = alle.filter((d) => rang(d) < 2).length, n3 = alle.filter((d) => rang(d) < 3).length, ichK = L.ich || [];
    // Stoffe stehen doppelt in der Liste: Nummer + S heisst «derselbe Stoff, aber nur in der Ich-Sicht zu sehen»
    const st = new Float32Array(new SharedArrayBuffer(S * 64));
    stoffe.forEach((s, i) => { for (const o of [i, i + S]) st.set([lin(s.f[0]), lin(s.f[1]), lin(s.f[2]), s.leucht, s.art === 'metall' ? 1 : s.art === 'glanz' ? 2 : 0, s.rau, s.nurIch || 0, s.fest ? 1 : s.bild ? 2 : 0], o * 8); });      // fest: bleibt genau in seiner Farbe, ohne Licht (die dunkle Kappe um einen Raum in der Farbe des Hintergrunds). bild (2): ein Modell aus Blender, von ihm zählt nur das Licht, das darauf fällt
    const nurIch = (s) => s >= S || !!stoffe[s].nurIch, nurIchStoff = (s) => !!s.nurIch;
    const von = new Uint16Array(new SharedArrayBuffer(alle.length * 2)); alle.forEach((d, i) => { von[i] = nr.get(d[3]); });
    const normale = (d) => einheit(kreuz([d[1][0] - d[0][0], d[1][1] - d[0][1], d[1][2] - d[0][2]], [d[2][0] - d[0][0], d[2][1] - d[0][1], d[2][2] - d[0][2]]));
    const nn = new Float32Array(new SharedArrayBuffer(alle.length * 12)); alle.forEach((d, i) => nn.set(normale(d), i * 3));
    // B: fürs Licht. BG: fürs Licht auf den Bauteilen der Ich-Sicht (sie werfen Schatten aufeinander). BI: was die Ich-Sicht sieht (mit Decke). BO: was den Blick von oben verdeckt (mit Kappe; sie wirft keinen Schatten und versperrt drinnen keinem die Sicht)
    const B = baum(alle.slice(0, n1)), BG = n2 > n1 ? baum(alle.slice(0, n2)) : B, BI = n3 > n2 ? baum(alle.slice(0, n3)) : BG, BO = alle.length > n3 ? baum([...alle.slice(0, n1), ...alle.slice(n3)]) : B;
    const arbeit = Array.from({ length: Math.max(1, Number(process.env.ARBEITER) || cpus().length - 1) }, () => new Worker(new URL(import.meta.url), { workerData: { B, BG, BI, BO, st, von, nn, name, strahlen } }));
    for (const w of arbeit) w.setMaxListeners(0); const alleArbeiter = (was) => Promise.all(arbeit.map((w) => new Promise((ok, f) => { w.once('message', ok); w.once('error', f); w.postMessage(was); })));
    // Nur behalten, was eine der Kameras überhaupt sehen kann (0: der Blick von oben sieht es. 1: nur die Ich-Sicht. −1: niemand). Das rechnen die Arbeiter, je 400 Dreiecke am Stück
    const sichten = async (l) => {
      const ein = new Float32Array(new SharedArrayBuffer(l.length * 52)), raus = new Int8Array(new SharedArrayBuffer(l.length)), zaehler = new Int32Array(new SharedArrayBuffer(4));
      l.forEach((t, i) => ein.set([...pos[t[0]], ...pos[t[1]], ...pos[t[2]], ...t[3], nurIch(t[4]) ? 1 : 0], i * 13)); await alleArbeiter({ sehen: true, ein, raus, zaehler, n: l.length }); return raus;
    };
    // Punkte sammeln; gleiche Stelle, gleiche Richtung, gleicher Stoff = ein Punkt
    const pos = [], nor = [], sto = [], mit = [], mehr = [], map = new Map(), farbe = [];
    // x: was eine Ecke eines Modells aus Blender sonst noch weiss (Ort im Atlas, Tangente, Farbton)
    const ecke = (p, n, s, m, x = null) => {
      const k = p.map((x) => Math.round(x * 4000)).join() + '|' + n.map((x) => Math.round(x * 60)).join() + '|' + s + (x ? '|' + x.uv.map((q) => Math.round(q * 65535)).join() + x.t[3] : '');
      let i = map.get(k); if (i === undefined) { i = pos.length; map.set(k, i); pos.push(p); nor.push(n); sto.push(s); mit.push(m); mehr.push(x); } return i;
    };
    // en: die Normale jeder Ecke. Bei Rundem (Tischtuch, Lampe, Stuhllehne) ist sie über die Nachbarflächen gemittelt, sonst die der Fläche
    const dreh = (d, n, s, en = [n, n, n], x = []) => { const m = [0, 1, 2].map((a) => (d[0][a] + d[1][a] + d[2][a]) / 3); return [ecke(d[0], en[0], s, m, x[0]), ecke(d[1], en[1], s, m, x[1]), ecke(d[2], en[2], s, m, x[2]), n, s]; };
    const flach = alle.map((d) => { const u = [0, 1, 2].map((a) => d[1][a] - d[0][a]), v = [0, 1, 2].map((a) => d[2][a] - d[0][a]), k = kreuz(u, v), g = Math.hypot(...k); return { d, n: normale(d), g }; }).filter((x) => isFinite(x.n[0])), RUND = Math.cos((62 * Math.PI) / 180), am = new Map(), ortId = (p) => p.map((x) => Math.round(x * 4000)).join();
    for (const x of flach) if (!x.d[4]) for (let e = 0; e < 3; e++) { const k = ortId(x.d[e]), l = am.get(k); if (l) l.push(x); else am.set(k, [x]); }
    const weichEcke = (x, e) => { let a = 0, b = 0, c = 0, viele = false; for (const y of am.get(ortId(x.d[e]))) { const w = y.n[0] * x.n[0] + y.n[1] * x.n[1] + y.n[2] * x.n[2]; if (w > RUND) { a += y.n[0] * y.g; b += y.n[1] * y.g; c += y.n[2] * y.g; if (w < 0.9999) viele = true; } } return viele ? einheit([a, b, c]) : x.n; };
    let netz = flach.map((x) => dreh(x.d, x.n, nr.get(x.d[3]), [0, 1, 2].map((e) => (x.d[4] ? x.d[4][e].n : weichEcke(x, e))), x.d[4]));      // Modelle aus Blender bringen ihre Normalen mit
    const weite = (a, c) => Math.hypot(pos[a][0] - pos[c][0], pos[a][1] - pos[c][1], pos[a][2] - pos[c][2]);
    // Nähen: Die Wand über einem Fenster stösst mitten an die Kante der Wand daneben. Ohne gemeinsamen Punkt rechnet jede Seite ihr eigenes Licht, und man sieht einen Strich. Darum wird die lange Kante dort geteilt (kurze nicht: In einer Schrift gäbe das Millionen Splitter)
    {
      const Z = 0.4, orte = new Map(), da = new Set(), gemerkt = new Map(), feld = (v) => Math.floor(v / Z); for (const t of netz) if (!mehr[t[0]]) for (let e = 0; e < 3; e++) if (!da.has(t[e])) { da.add(t[e]); const k = pos[t[e]].map(feld).join(); const l = orte.get(k); if (l) l.push(t[e]); else orte.set(k, [t[e]]); }
      const auf = (a, c, n, s) => {      // ein Punkt derselben Fläche, der auf der Strecke a–c liegt (der mittlere, wenn es mehrere sind)
        const k = a < c ? a + '/' + c : c + '/' + a; if (gemerkt.has(k)) return gemerkt.get(k);
        const A = pos[a], d = pos[c].map((v, i) => v - A[i]), l = Math.hypot(...d), treffer = [], felder = new Set(); if (l > 0.3) for (let w = 0; w <= l; w += 0.06) felder.add(A.map((v, i) => feld(v + (d[i] * w) / l)).join());
        for (const f of felder) for (const i of orte.get(f) || []) {
          if (sto[i] !== s || nor[i][0] * n[0] + nor[i][1] * n[1] + nor[i][2] * n[2] < 0.9999) continue; const q = pos[i].map((v, e) => v - A[e]), t = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l; if (t > 0.004 && t < l - 0.004 && Math.hypot(...q.map((v, e) => v - (d[e] * t) / l)) < 0.0006) treffer.push([t, i]);
        }
        const m = treffer.length ? treffer.sort((x, y) => x[0] - y[0])[treffer.length >> 1][1] : -1; gemerkt.set(k, m); return m;
      };
      // An langen, schmalen Streifen liegt auch einmal ein Punkt fast auf der Kante, der zur dritten Ecke gehört. Dort zu teilen ergäbe ein Dreieck ohne Fläche und danach wieder das erste: ohne Ende
      const duenn = (i, j, k) => { const [a, c, e] = [pos[i], pos[j], pos[k]], u = [0, 1, 2].map((x) => c[x] - a[x]), v = [0, 1, 2].map((x) => e[x] - a[x]); return Math.hypot(...kreuz(u, v)) < 0.0007 * Math.max(Math.hypot(...u), Math.hypot(...v), weite(j, k)); };
      const neu = [], rest = netz.slice().reverse(); while (rest.length) { const t = rest.pop(); let e = 0, p = -1; if (!mehr[t[0]] && !stoffe[t[4] % S].grob) for (; e < 3; e++) { const r = t[(e + 2) % 3]; if ((p = auf(t[e], t[(e + 1) % 3], t[3], t[4])) >= 0 && !duenn(p, t[(e + 1) % 3], r) && !duenn(t[e], p, r)) break; p = -1; } if (p < 0) neu.push(t); else rest.push([p, t[(e + 1) % 3], t[(e + 2) % 3], t[3], t[4]], [t[e], p, t[(e + 2) % 3], t[3], t[4]]); }
      if (neu.length > netz.length) console.log(`  ${name}: ${neu.length - netz.length} Dreiecke mehr beim Nähen`); netz = neu;
    }
    // Teilen: eine Kante wird überall geteilt, wo sie vorkommt (keine Ritzen)
    const kante = (a, c) => { const x = pos[a].map((v) => Math.round(v * 4000)).join(), y = pos[c].map((v) => Math.round(v * 4000)).join(); return x < y ? x + '/' + y : y + '/' + x; };
    const teile = (will, kurz = 0) => {
      const zu = new Set();
      for (const t of netz) for (let i = 0; i < 3; i++) { const a = t[i], c = t[(i + 1) % 3]; if (will(a, c, t)) zu.add(kante(a, c)); }
      if (!zu.size) return 0;
      // kurz: Wo ein Dreieck an zwei Kanten geteilt wird, wird es auch an der dritten geteilt (ausser sie ist kürzer als das). So entsteht am Rand eines Schattens ein gleichmässiges Netz, keine Fächer aus spitzen Zacken
      if (kurz) for (let mehr = true; mehr;) { mehr = false; for (const t of netz) { const k = [0, 1, 2].map((i) => kante(t[i], t[(i + 1) % 3])), offen = k.findIndex((x) => !zu.has(x)); if (offen >= 0 && k.filter((x) => zu.has(x)).length === 2 && weite(t[offen], t[(offen + 1) % 3]) > kurz) { zu.add(k[offen]); mehr = true; } } }
      const neu = [];
      for (const t of netz) {
        const [a, c, e, n, s] = t, mitte = (x, y) => x.map((q, k) => (q + y[k]) / 2), halb = (X, Y) => ({ p: mitte(X.p, Y.p), n: X.n === Y.n ? X.n : einheit(X.n.map((x, k) => x + Y.n[k])), x: X.x && { uv: mitte(X.x.uv, Y.x.uv), n: X.x.n, t: [...einheit(mitte(X.x.t, Y.x.t).slice(0, 3)), X.x.t[3]], f: X.x.f && mitte(X.x.f, Y.x.f || [1, 1, 1]) } });
        const ab = zu.has(kante(a, c)), bc = zu.has(kante(c, e)), ca = zu.has(kante(e, a)), D = (x, y, z) => neu.push(dreh([x.p, y.p, z.p], n, s, [x.n, y.n, z.n], [x.x, y.x, z.x]));
        const A = { p: pos[a], n: nor[a], x: mehr[a] }, C = { p: pos[c], n: nor[c], x: mehr[c] }, E = { p: pos[e], n: nor[e], x: mehr[e] }, z = ab + bc + ca;
        if (!z) { neu.push(t); continue; }
        if (z === 3) { const x = halb(A, C), y = halb(C, E), w = halb(E, A); D(A, x, w); D(x, C, y); D(w, y, E); D(x, y, w); continue; }
        const dreh3 = ab ? (ca && !bc ? [E, A, C] : [A, C, E]) : bc ? [C, E, A] : [E, A, C];   // erste Kante ist geteilt
        const [X, Y, Z] = dreh3, m1 = halb(X, Y);
        if (z === 1) { D(X, m1, Z); D(m1, Y, Z); } else { const m2 = halb(Y, Z); D(X, m1, Z); D(m1, m2, Z); D(m1, Y, m2); }
      }
      netz = neu; return zu.size;
    };
    const grob = (i) => { const q = stoffe[sto[i] % S]; return !!q.grob || q.muster === MUSTER.himmel; };      // grob: grosse, überall gleich dunkle Flächen (die Kappe um die Mensa) und der Himmel, der seine Farbe behält, brauchen kein feines Netz
    const W = RAUM[RAEUME[name].baut === 'saal' ? 's' : 'k'], draussen = (p) => Math.max(W.x0 - p[0], p[0] - W.x1, W.z0 - p[2], p[2] - W.z1) > 0.35;      // ausserhalb der eigenen vier Wände: hinter den Fenstern, und was man durch die Durchreiche vom anderen Raum sieht
    const hoechstens = (t) => (grob(t[0]) ? 12 : [0, 1, 2].every((i) => draussen(pos[t[i]])) ? 1.3 : 0.62);      // gilt für alle drei Kanten: Dürfte die längste ungeteilt bleiben, fände ein hauchdünnes Dreieck nie ein Ende
    while (teile((a, c, t) => weite(a, c) > hoechstens(t)));
    const gesehen = await sichten(netz), sichtbar = netz.map((t, i) => [t, gesehen[i]]).filter(([, a]) => a >= 0), obenZahl = sichtbar.filter(([, a]) => !a).length;
    { const neu = sichtbar.map(([t, a]) => [[pos[t[0]], pos[t[1]], pos[t[2]]], t[3], a && t[4] < S ? t[4] + S : t[4], [nor[t[0]], nor[t[1]], nor[t[2]]], [mehr[t[0]], mehr[t[1]], mehr[t[2]]]]); pos.length = nor.length = sto.length = mit.length = mehr.length = 0; map.clear(); netz = neu.map((x) => dreh(...x)); }
    // Licht messen. liste: [Schlüssel, Ort, Normale, Stoff, Mitte des Dreiecks]. Was gemessen ist, bleibt gemerkt: Wird die Mitte einer Kante später zur Ecke, ist ihr Licht schon da
    const gemessen = new Map(), stelle = (p, n, s) => p.map((x) => Math.round(x * 4000)).join() + '|' + n.map((x) => Math.round(x * 60)).join() + '|' + s;
    const messe = async (liste) => {
      const n = liste.length; if (!n) return; const ein = new Float32Array(new SharedArrayBuffer(n * 40)), raus = new Float32Array(new SharedArrayBuffer(n * 20)), zaehler = new Int32Array(new SharedArrayBuffer(4));
      liste.forEach(([, p, r, s, m], i) => ein.set([...p, ...r, s, ...m], i * 10)); await alleArbeiter({ ein, raus, zaehler, n });
      liste.forEach(([k], i) => gemessen.set(k, Array.from(raus.subarray(i * 5, i * 5 + 5))));      // Farbe, ob der Punkt in einem Möbel steckt, und wie frei die Sonne ihn trifft
    };
    const rechne = async () => {
      const a = farbe.length, fehlt = new Map(), wo = (i) => stelle(pos[i], nor[i], sto[i]);
      for (let i = a; i < pos.length; i++) { const k = wo(i); if (!gemessen.has(k) && !fehlt.has(k)) fehlt.set(k, [k, pos[i], nor[i], sto[i], mit[i]]); }
      await messe([...fehlt.values()]); for (let i = a; i < pos.length; i++) farbe.push(gemessen.get(wo(i)).slice());
      // Wo die Abwicklung eines Modells eine Naht hat, liegen mehrere Ecken an derselben Stelle. Jede hat ihr eigenes, leicht anderes Licht gemessen: Zusammen nehmen sie das Mittel, sonst sähe man die Naht
      const gleich = new Map(); for (let i = a; i < pos.length; i++) if (mehr[i] && !farbe[i][3]) { const k = ortId(pos[i]) + '|' + nor[i].map((x) => Math.round(x * 20)).join(); const l = gleich.get(k); if (l) l.push(i); else gleich.set(k, [i]); }
      for (const l of gleich.values()) if (l.length > 1) for (const e of [0, 1, 2, 4]) { const m = l.reduce((x, i) => x + farbe[i][e], 0) / l.length; for (const i of l) farbe[i][e] = m; }
    };
    await rechne();
    // Feiner teilen, aber nur, wo man es sieht. In der Mitte jeder Kante wird das Licht gemessen: Weicht es von dem ab, was die beiden Enden zusammen ergäben, läuft dort ein Schatten durch, und die Kante wird geteilt.
    // (Bis zur Version 16.9 entschied der Unterschied der Enden. Ein gleichmässiger Verlauf wurde so in lauter kleine Dreiecke zerlegt, die niemand sah)
    const wert = (q) => Math.sqrt(0.3 * q[0] + 0.6 * q[1] + 0.1 * q[2]);
    const BEWACHSEN = new Set(['laub', 'nadel', 'bluete', 'gras', 'rose', 'baum'].map((x) => MUSTER[x]));
    for (const min of [0.3, 0.15, 0.075]) {
      const kanten = new Map(), fehlt = new Map(), zu = new Set(), paar = (a, c) => (a < c ? a * 2 ** 26 + c : c * 2 ** 26 + a);
      for (const t of netz) for (let e = 0; e < 3; e++) {
        const a = t[e], c = t[(e + 1) % 3], l = weite(a, c), k = paar(a, c); if (l < min || grob(a)) continue;
        const u = pos[t[(e + 2) % 3]].map((v, i) => v - pos[a][i]), o = pos[c].map((v, i) => v - pos[a][i]), breit = Math.hypot(...kreuz(u, o)) / l, da = kanten.get(k); if (da !== undefined) { if (da) da.breit = Math.max(da.breit, breit); continue; }
        const x = farbe[a], y = farbe[c], q = stoffe[sto[a] % S], weg = draussen(pos[a]) && draussen(pos[c]), wild = BEWACHSEN.has(q.muster); kanten.set(k, null);
        // Wie genau? Was weiter weg liegt, was bewachsen ist und was nur die Ich-Sicht sieht, darf gröber bleiben. Bei Modellen: grosse glatte Bleche fein (sonst sieht man darauf die Dreiecke), Kleinteile gröber
        if (l < (wild ? 0.3 : weg ? 0.15 : 0) || (x[3] !== y[3] && l < 0.09)) continue;
        const fein = (L.fein || 0.06) * (nurIch(sto[a]) && nurIch(sto[c]) ? L.feinIch || 1.5 : 1) * (wild ? 2.5 : weg ? 1.6 : 1) / (!mehr[a] ? 1 : l > 0.25 ? 1.15 : l > 0.15 ? 0.75 : 0.45);
        if (l < 0.3 && x[3] === y[3] && Math.abs(wert(x) - wert(y)) < fein * 0.15 && Math.abs(x[4] - y[4]) < 0.1) continue;      // kurz und an beiden Enden gleich
        const m = [0, 1, 2].map((i) => (pos[t[0]][i] + pos[t[1]][i] + pos[t[2]][i]) / 3), n0 = nor[a], n1 = nor[c];
        const bei = (w) => { const p = pos[a].map((v, i) => v + (pos[c][i] - v) * w), n = n0 === n1 ? n0 : einheit(n0.map((v, i) => v + (n1[i] - v) * w)), o = stelle(p, n, sto[a]); if (!gemessen.has(o) && !fehlt.has(o)) fehlt.set(o, [o, p, n, sto[a], m]); return o; };
        kanten.set(k, { a, c, l, fein, breit, mitte: bei(0.5), nah: x[3] === y[3] ? null : bei(x[3] ? 0.25 : 0.75), frei: x[3] === y[3] ? null : bei(x[3] ? 0.75 : 0.25) });
      }
      await messe([...fehlt.values()]);
      for (const [k, q] of kanten) {
        if (!q) continue; if (q.breit < 0.06) q.fein *= q.breit < 0.03 ? 2 : 1.5;      // schmale Streifen (Rahmen, Leisten, Beine): Da fällt es nicht auf
        const x = farbe[q.a], y = farbe[q.c], m = gemessen.get(q.mitte), d = Math.abs(wert(x) - wert(y)); let ja;
        if (x[3] && y[3]) ja = !m[3];                                      // beide Enden stecken in einem Möbel, die Mitte ist frei
        else if (x[3] !== y[3]) {                                          // Ein Ende steckt: Wird es zum Möbel hin dunkler, soll man das sehen
          const f = x[3] ? y : x, letzte = [gemessen.get(q.nah), m, gemessen.get(q.frei)].find((e) => !e[3]); ja = letzte ? Math.abs(wert(letzte) - wert(f)) > q.fein * 0.5 || (letzte !== gemessen.get(q.nah) && q.l > 0.3) : false;
        } else ja = m[3] ? q.l > 0.15 : Math.abs(wert(m) - (wert(x) + wert(y)) / 2) > q.fein * 0.35 || (d > q.fein * 3.5 && q.l > 0.15) || (q.l > 0.11 && (Math.abs(x[4] - y[4]) > 0.3 || Math.abs(m[4] - (x[4] + y[4]) / 2) > 0.25));
        if (ja) zu.add(k);
      }
      teile((a, c) => zu.has(paar(a, c)), min * 0.6); await rechne();
    }
    // Punkte, die unter einem Möbel stecken, übernehmen die Farbe ihrer freien Nachbarn (sonst schwarze Zacken)
    { const steckt = (t) => farbe[t[0]][3] || farbe[t[1]][3] || farbe[t[2]][3], frei = netz.filter((t) => !steckt(t)), halb = netz.filter(steckt), zuSehen = await sichten(halb); netz = frei.concat(halb.filter((_, i) => zuSehen[i] >= 0)); }
    const schein = await lichtdaten(RAEUME[name].baut === 'saal' ? 's' : 'k', L, alle, nurIchStoff, alleArbeiter); arbeit.forEach((w) => w.terminate());
    for (let mal = 0; mal < 12; mal++) {
      const nachbar = new Map();
      for (const t of netz) for (let i = 0; i < 3; i++) if (farbe[t[i]][3]) { let q = nachbar.get(t[i]); if (!q) nachbar.set(t[i], (q = [])); for (let j = 1; j < 3; j++) { const c = farbe[t[(i + j) % 3]]; if (!c[3]) q.push(c); } }
      if (!nachbar.size) break;
      for (const [i, q] of nachbar) if (q.length) { const m = (a) => q.reduce((x, c) => x + c[a], 0) / q.length; farbe[i] = [m(0) * 0.97, m(1) * 0.97, m(2) * 0.97, 0, m(4)]; }      // kaum dunkler als die Nachbarn: Bei 0.82 ragten dunkle Zacken unter Bildern, Rahmen und Tafeln hervor (Moritz: «komische Dreiecke»)
    }
    // Glätten: Jeder Punkt nimmt etwas von seinen Nachbarn auf derselben Fläche an. Ein einzelner dunkler Punkt am Rand eines Bildes oder einer Tafel zog sonst
    // spitze dunkle Zacken über die Wand (Moritz: «komische Dreiecke», an Menüplan, Abzug und Fensterband). Zwei Durchgänge nehmen ihnen drei Viertel der Schärfe
    const glatt = L.glatt ?? 2, wand = stoffe.map((x) => x.muster === MUSTER.putz);      // Verputztes ist gross und leer: Dort sieht man jede Zacke im Schatten einer Lampe, darum wird es dreimal mehr geglättet
    for (let mal = 0; mal < glatt + 3; mal++) {
      const summe = new Map();
      for (const t of netz) if (mal < glatt || wand[t[4] % S]) for (let i = 0; i < 3; i++) { let q = summe.get(t[i]); if (!q) summe.set(t[i], (q = [0, 0, 0, 0, 0])); for (let j = 1; j < 3; j++) { const n = t[(i + j) % 3], c = farbe[n], w = 1 / (1 + (weite(t[i], n) / 0.22) ** 2); q[0] += c[0] * w; q[1] += c[1] * w; q[2] += c[2] * w; q[3] += w; q[4]++; } }
      for (const [i, q] of summe) { const f = farbe[i], a = (0.5 * q[3]) / q[4]; farbe[i] = [f[0] * (1 - a) + (q[0] / q[3]) * a, f[1] * (1 - a) + (q[1] / q[3]) * a, f[2] * (1 - a) + (q[2] / q[3]) * a, ...f.slice(3)]; }      // Wer weit weg liegt, zählt kaum: Sonst verlöre eine grosse Fläche, die mit wenigen Punkten auskommt, ihren Verlauf
    }
    // Beide Dateien teilen sich dasselbe Raster für die Orte: So passen ihre Kanten ohne Ritzen aneinander.
    // genau: Ein Ort im Freien ist viel grösser als eine Küche. Mit 14 Bit lägen die Punkte dort 2 mm auseinander, und Feines flimmert: Darum bekommt er 16
    const rand = { min: [9e9, 9e9, 9e9], max: [-9e9, -9e9, -9e9], stufen: RAEUME[name].genau ? 65535 : 16383 }; for (const t of netz) for (let i = 0; i < 3; i++) for (let a = 0; a < 3; a++) { const x = pos[t[i]][a]; if (x < rand.min[a]) rand.min[a] = x; if (x > rand.max[a]) rand.max[a] = x; }
    const bild = (t) => stoffe[t[4] % S].bild, moebel = (l) => moebelblock(l.filter(bild), bild, { pos, nor, farbe, mehr }, rand), einfach = (l) => l.filter((t) => !bild(t)), oben = netz.filter((t) => !nurIch(t[4])), ich = netz.filter((t) => nurIch(t[4]));
    schreibe(name, einfach(oben), pos, nor, farbe, sto, stoffe, rand, schein, moebel(oben)); schreibe(`${name}-ich`, einfach(ich), pos, nor, farbe, sto, stoffe, rand, null, moebel(ich));
    console.log(`${name}: ${alle.length} Dreiecke, davon ${obenZahl} von oben und ${sichtbar.length - obenZahl} nur in der Ich-Sicht zu sehen → ${netz.length} gebacken (${netz.filter((t) => nurIch(t[4])).length} nur Ich-Sicht) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}

/**
 * Was das Spiel ausser den Dreiecken über das Licht dieses Raums wissen muss: die vier stärksten Lampen (sie spiegeln sich in allem, was glänzt), die Sonne mit ihren Fenstern, die Lichtkegel,
 * die Lichthöfe (um alles, was leuchtet) und die Lichtproben: ein Raster von Punkten, an denen gemessen ist, wie viel Licht aus welcher Richtung kommt. Danach richten sich Köche, Gäste und alle losen Dinge
 */
async function lichtdaten(raum, L, alle, nurIch, alleArbeiter) {
  const R3 = (x) => Math.round(x * 1000) / 1000, W = RAUM[raum], zahl = (a, b) => Math.max(2, Math.round((b - a) / 0.6) + 1), von = [W.x0 + 0.25, 0.2, W.z0 + 0.25], bis = [W.x1 - 0.25, 1.8, W.z1 - 0.25], n = [zahl(von[0], bis[0]), 3, zahl(von[2], bis[2])], N = n[0] * n[1] * n[2];
  const ein = new Float32Array(new SharedArrayBuffer(N * 12)), raus = new Float32Array(new SharedArrayBuffer(N * 52)), zaehler = new Int32Array(new SharedArrayBuffer(4)), ort = (i) => { const x = i % n[0], y = Math.floor(i / n[0]) % n[1], z = Math.floor(i / (n[0] * n[1])); return [x, y, z]; };
  for (let i = 0; i < N; i++) ein.set(ort(i).map((q, a) => von[a] + ((bis[a] - von[a]) * q) / (n[a] - 1)), i * 3);
  await alleArbeiter({ sonden: true, ein, raus, zaehler, n: N });
  // Punkte, die in einem Möbel oder einer Wand stecken, übernehmen das Licht ihrer Nachbarn
  const gut = Array.from({ length: N }, (_, i) => raus[i * 13 + 12] < 0.22); for (let mal = 0; mal < 20 && gut.includes(false); mal++) { const neu = []; for (let i = 0; i < N; i++) if (!gut[i]) { const a = ort(i), q = []; for (let j = 0; j < N; j++) if (gut[j]) { const c = ort(j); if (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) === 1) q.push(j); } if (q.length) neu.push([i, q]); } if (!neu.length) break; for (const [i, q] of neu) { for (let k = 0; k < 12; k++) raus[i * 13 + k] = q.reduce((s, j) => s + raus[j * 13 + k], 0) / q.length; gut[i] = true; } }
  const mittel = [0, 4, 8].map((k) => { let s = 0; for (let i = 0; i < N; i++) s += raus[i * 13 + k]; return R3(s / N); }), proben = Buffer.alloc(N * 24); for (let i = 0; i < N; i++) for (let k = 0; k < 12; k++) proben.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(raus[i * 13 + k] * 4096))), (i * 12 + k) * 2);
  // Was sich im Metall der Möbel spiegelt: der Raum, von seiner Mitte aus rundum aufgenommen (Längen- und Breitengrade). Je Farbe die Wurzel der Helligkeit, 255 heisst vierfach
  const spiegel = new Uint8Array(new SharedArrayBuffer(SPIEGEL[0] * SPIEGEL[1] * 3)); await alleArbeiter({ spiegeln: [(W.x0 + W.x1) / 2, 1.5, (W.z0 + W.z1) / 2], raus: spiegel, zaehler: new Int32Array(new SharedArrayBuffer(4)) });
  // Lichthöfe: leuchtende Dreiecke, die nah beieinander liegen, sind eine Lampe. Himmel, Fernes und grosse leuchtende Flächen nicht
  const H = []; for (const d of alle) { const s = d[3]; if (s.leucht < 1.4 || s.fest) continue; const p = [0, 1, 2].map((a) => (d[0][a] + d[1][a] + d[2][a]) / 3); let h = H.find((h) => h.s === s && Math.hypot(h.p[0] - p[0], h.p[1] - p[1], h.p[2] - p[2]) < 0.3); if (!h) H.push((h = { s, n: 0, p, sum: [0, 0, 0], min: [9e9, 9e9, 9e9], max: [-9e9, -9e9, -9e9] })); h.n++; for (let a = 0; a < 3; a++) { h.sum[a] += p[a]; h.p[a] = h.sum[a] / h.n; for (let e = 0; e < 3; e++) { h.min[a] = Math.min(h.min[a], d[e][a]); h.max[a] = Math.max(h.max[a], d[e][a]); } } }
  const hof = H.map((h) => ({ ...h, g: Math.hypot(...h.max.map((x, a) => x - h.min[a])) })).filter((h) => h.g < 1 && Math.hypot(h.p[0], h.p[2]) < 13).map((h) => { const [x, , z] = h.p, o = h.max[1]; let decke = 99; for (const d of alle) { if (d[3] === h.s) continue; const y = Math.min(d[0][1], d[1][1], d[2][1]); if (y > o - 0.02 && y < Math.min(decke, o + 0.35) && Math.min(d[0][0], d[1][0], d[2][0]) <= x && Math.max(d[0][0], d[1][0], d[2][0]) >= x && Math.min(d[0][2], d[1][2], d[2][2]) <= z && Math.max(d[0][2], d[1][2], d[2][2]) >= z && Math.max(d[0][0], d[1][0], d[2][0]) - Math.min(d[0][0], d[1][0], d[2][0]) > 0.6) decke = y; }
    return [...h.p.map(R3), R3(0.18 + h.g * 0.75), R3(Math.min(1, h.s.leucht / 4) / (1 + 1.6 * Math.max(0, h.g - 0.12))), ...h.s.f.map(R3), nurIch(h.s) ? 1 : 0, R3(decke)]; });      // decke: Hängt die Lampe an ihr? Dann hört dort auch der Hof auf
  return { daten: { lampen: L.lampen.slice().sort((a, b) => b.staerke - a.staerke).slice(0, 4).map((l) => [...l.ort, l.staerke, ...l.farbe].map(R3)), sonne: L.sonne ? { ...L.sonne, zur: einheit(L.sonne.zur).map(R3) } : null, kegel: L.kegel || [], luft: L.luft || [], hof, sonden: { n, von: von.map(R3), bis: bis.map(R3), mittel }, spiegel: SPIEGEL }, proben, spiegel: Buffer.from(spiegel) };
}

/** Die Modelle aus Blender: je Sammlung ein eigenes Netz im selben Raster wie der Raum. Je Ecke Ort, UV, Normale und Sonne, Tangente, das Licht, das dort ankommt (Wurzel davon, 255 heisst vierfach), und die Farbe, mit der der Raum das Modell einfärbt.
 *  Uint32 Zahl der Netze, dann je Netz: Uint32 Länge des Namens, Name (auf 4 aufgefüllt), Uint32 Ecken, Uint32 Indizes, die Spuren. Gelesen in src/spiel/raum.js */
function moebelblock(netz, bild, { pos, nor, farbe, mehr }, { min, max, stufen }) {
  const teile = [], zahl = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; }, namen = [...new Set(netz.map(bild))].sort(); teile.push(zahl(namen.length));
  for (const name of namen) {
    const neu = new Map(), v = [], ind = []; for (const t of netz) if (bild(t) === name) for (let i = 0; i < 3; i++) {
      const p = pos[t[i]], x = mehr[t[i]], w = [...p.map((q, a) => Math.round(((q - min[a]) / (max[a] - min[a])) * stufen)), ...x.uv.map((q) => Math.round(q * 65535)), ...nor[t[i]].map((q) => Math.round(q * 127) & 255), Math.round(Math.max(0, Math.min(1, farbe[t[i]][4] ?? 1)) * 127), ...x.t.map((q) => Math.round(q * 127) & 255), ...[0, 1, 2].map((a) => Math.min(255, Math.round(Math.sqrt(Math.max(0, farbe[t[i]][a]) / 4) * 255))), ...(x.f || [1, 1, 1]).map((q) => Math.round(q * 255))];
      const k = w.slice(0, 13).join() + '|' + w.slice(13, 16).map((q) => q >> 2).join() + '|' + w.slice(16).join(); let j = neu.get(k); if (j === undefined) { j = v.length; neu.set(k, j); v.push(w); } ind.push(j);
    }
    const n = Buffer.from(name.padEnd(Math.ceil(name.length / 4) * 4)); teile.push(zahl(n.length), n, zahl(v.length), zahl(ind.length), inFolge(ind)); for (let a = 0; a < 19; a++) teile.push(spur(v.map((w) => w[a]), a < 5 ? 16 : 8));
    console.log(`  Möbel ${name}: ${ind.length / 3} Dreiecke, ${v.length} Ecken`);
  }
  return Buffer.concat(teile);
}

function schreibe(name, netz, pos, nor, farbe, sto, stoffe, { min, max, stufen }, schein = null, moebel = null) {
  const neu = new Map(), vp = [], vc = [], ind = [];
  for (const t of netz) for (let i = 0; i < 3; i++) {
    const p = pos[t[i]], w = nor[t[i]].map((x) => Math.round(x * 127) & 255), q = stoffe[sto[t[i]] % stoffe.length], c = q.muster === MUSTER.himmel ? q.f.map((x) => Math.round(x * 255)) : farbe[t[i]].slice(0, 3).map((x) => Math.max(0, Math.min(255, Math.round(srgb(x) * 255)))),      // Der Himmel leuchtet in den Raum, bleibt selbst aber in seiner Farbe: Sonst wäre er reinweiss
      m = q.muster + 64 * (q.leucht ? 3 : q.art === 'metall' ? 2 : q.art === 'glanz' ? 1 : 0), so = Math.round(Math.max(0, Math.min(1, farbe[t[i]][4] ?? 1)) * 127);      // Muster und Art in einer Zahl: So weiss die Grafikkarte, was glänzt. so: wie frei die Sonne diesen Punkt trifft
    const k = p.map((x) => Math.round(x * 2000)).join() + '|' + c.map((x) => x >> 2).join() + '|' + m + '|' + w + '|' + (so >> 2);       // fast gleiche Punkte zusammenlegen
    let j = neu.get(k); if (j === undefined) { j = vp.length; neu.set(k, j); vp.push(p); vc.push([...c, m, ...w, so]); }
    ind.push(j);
  }
  const nV = vp.length, nI = ind.length;
  const kopf = Buffer.alloc(40); kopf.writeUInt32LE(0x4d434e35, 0); kopf.writeUInt32LE(nV, 4); kopf.writeUInt32LE(nI, 8); kopf.writeUInt32LE(stufen, 12);
  for (let a = 0; a < 3; a++) { kopf.writeFloatLE(min[a], 16 + a * 4); kopf.writeFloatLE(max[a] - min[a], 28 + a * 4); }
  // Punkte stehen in der Reihenfolge ihres ersten Gebrauchs: der Abstand zum neuesten Punkt ist meist sehr klein
  const teile = [kopf, inFolge(ind)];
  for (let a = 0; a < 3; a++) teile.push(spur(vp.map((p) => Math.round(((p[a] - min[a]) / (max[a] - min[a])) * stufen)), 16));
  for (let a = 0; a < 8; a++) teile.push(spur(vc.map((c) => c[a]), 8));
  // Ganz hinten: die Lichtdaten als Text (davor seine Länge), dann die Lichtproben
  const text = Buffer.from(schein ? JSON.stringify(schein.daten) : ''), laenge = Buffer.alloc(4); laenge.writeUInt32LE(text.length); teile.push(laenge, text, ...(schein ? [schein.proben, schein.spiegel] : []), moebel || Buffer.alloc(4));      // zuletzt das Bild, das sich in Metall spiegelt, und die Möbel aus Blender
  const alles = Buffer.concat(teile);
  writeFileSync(new URL(`../web/raum-${name}.bin`, import.meta.url), alles);
  console.log(`  ${name}: ${nV} Punkte, ${(alles.length / 1024).toFixed(0)} KB, gepackt ${(gzipSync(alles, { level: 9 }).length / 1024).toFixed(0)} KB`);
}

// ---------- Rechnen (in mehreren Arbeitern gleichzeitig) ----------
function arbeiter() {
  const { B, BG, BI, BO, st, von, nn, name, strahlen } = workerData, L = licht(name), sucheB = macheSucher(B), sucheG = BG === B ? sucheB : macheSucher(BG), aus = [0, 0]; let suche = sucheB;
  // Zufall, aber für jeden Punkt derselbe (los(k) beginnt für jeden Strahl an seiner Stelle): Benachbarte Punkte messen so fast dasselbe, die Flächen bleiben ruhig, und zweimal gebacken gibt zweimal dasselbe
  const ZUFALL = Float32Array.from({ length: 65536 }, ((q) => () => q())(zufall(11))); let rz = 0; const r = () => ZUFALL[(rz = (rz + 1) & 65535)], los = (k) => { rz = (k * 61) & 65535; };
  const env = L.himmel, lampen = L.lampen.map((l) => ({ ...l }));
  // Licht, das direkt von den Lampen auf einen Punkt fällt
  const direkt = (px, py, pz, nx, ny, nz, proben, ziel) => {
    let R = 0, G = 0, C = 0;
    for (const l of lampen) {
      let s = 0;
      for (let i = 0; i < proben; i++) {
        let x = l.ort[0] - px + (r() - 0.5) * 2 * l.radius, y = l.ort[1] - py + (r() - 0.5) * 2 * l.radius, z = l.ort[2] - pz + (r() - 0.5) * 2 * l.radius;
        const d2 = x * x + y * y + z * z, d = Math.sqrt(d2), c = (x * nx + y * ny + z * nz) / d; if (c <= 0) continue;
        if (!suche(px, py, pz, x / d, y / d, z / d, d - (l.frei ?? 0.12), aus, true)) s += c / (d2 + (l.weich ?? 0.15));
      }
      s = (s / proben) * l.staerke; R += s * l.farbe[0]; G += s * l.farbe[1]; C += s * l.farbe[2];
    }
    ziel[0] = R; ziel[1] = G; ziel[2] = C;
  };
  const D = [0, 0, 0], H = [0, 0, 0];
  // Wie frei liegt der Punkt zur Sonne hin? Gesucht wird nur bis knapp vor das Fenster: Seine Form zeichnet das Spiel selbst, gestochen scharf. Hier zählen die Möbel, die im Weg stehen
  const SO = L.sonne && { ...L.sonne, zur: einheit(L.sonne.zur) }, sonnig = (px, py, pz, nx, ny, nz) => {
    if (!SO) return 1; const [lx, ly, lz] = SO.zur; if (nx * lx + ny * ly + nz * lz <= 0) return 1;
    for (const f of SO.fenster) {
      const x = f.achse === 'x', a = x ? lx : lz, t = (f.bei - (x ? px : pz)) / a; if (!(t > 0.05)) continue; const q = x ? pz + lz * t : px + lx * t, y = py + ly * t; if (q < f.von - 0.45 || q > f.bis + 0.45 || y < f.y[0] - 0.45 || y > f.y[1] + 0.45) continue;
      const weit = t - 0.15 / Math.abs(a); if (weit < 0.03) return 1; let frei = 0; for (let k = 0; k < 14; k++) { const dx = lx + (r() - 0.5) * 0.035, dy = ly + (r() - 0.5) * 0.035, dz = lz + (r() - 0.5) * 0.035, l = Math.hypot(dx, dy, dz); if (!suche(px, py, pz, dx / l, dy / l, dz / l, weit, aus, true)) frei++; } return frei / 14;
    }
    return 1;
  };
  // Wie hell ist es in Richtung d? (leucht: leuchtende Dinge mitzählen)
  const blick = (px, py, pz, dx, dy, dz, leucht, ziel) => {
    if (!suche(px, py, pz, dx, dy, dz, 60, aus, false)) { env(dx, dy, dz, ziel); return; }
    const t = aus[0], i = aus[1], s = von[i] * 8; let nx = nn[i * 3], ny = nn[i * 3 + 1], nz = nn[i * 3 + 2]; if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
    const hx = px + dx * t + nx * 0.003, hy = py + dy * t + ny * 0.003, hz = pz + dz * t + nz * 0.003;
    direkt(hx, hy, hz, nx, ny, nz, 1, H);
    const e = st[s + 3] * (leucht ? 1 : L.leuchtAnteil ?? 0.6), g = L.grund;
    for (let a = 0; a < 3; a++) ziel[a] = st[s + a] * (H[a] + g[a] * (0.75 + 0.25 * ny) + e * 2);
  };
  // Sieht eine der Kameras das Dreieck? Zehn Stellen, bei grösseren dazu ein Raster von 5 cm und die drei Kanten entlang alle 1.7 cm: Manche sieht man nur durch einen schmalen Spalt (zwischen zwei Ofentüren, unter dem Boden eines Regals hindurch), sonst fehlen sie dort, und der Himmel scheint durch
  const proben = [[0.34, 0.33, 0.33], [0.97, 0.015, 0.015], [0.015, 0.97, 0.015], [0.015, 0.015, 0.97], [0.49, 0.49, 0.02], [0.02, 0.49, 0.49], [0.49, 0.02, 0.49], [0.7, 0.15, 0.15], [0.15, 0.7, 0.15], [0.15, 0.15, 0.7]], raster = [];
  const stellen = (d) => {
    const l = (i, j) => Math.hypot(d[i] - d[j], d[i + 1] - d[j + 1], d[i + 2] - d[j + 2]), n = Math.min(12, Math.ceil(Math.max(l(0, 3), l(3, 6), l(6, 0)) / 0.05)); if (n < 3) return proben;
    if (!raster[n]) { raster[n] = proben.slice(); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const u = (i + 0.33) / n, v = (j + 0.33) / n; raster[n].push([1 - u - v, u, v]); } for (let i = 0, m = n * 3; i < m; i++) { const u = 0.01 + (0.98 * (i + 0.5)) / m, r = 0.99 - u; raster[n].push([0.01, u, r], [r, 0.01, u], [u, r, 0.01]); } } return raster[n];
  };
  let sucheO, sucheI; const zuletzt = new Map();          // Nachbarn sieht meist dieselbe Kamera: Die probieren wir zuerst
  const gesehen = (d, kameras, such) => {
    if (!isFinite(d[9])) return false;
    const vorn = kameras.filter((k) => (k[0] - d[0]) * d[9] + (k[1] - d[1]) * d[10] + (k[2] - d[2]) * d[11] > 0); if (!vorn.length) return false;
    const e = zuletzt.get(kameras), i = vorn.indexOf(e); if (i > 0) { vorn.splice(i, 1); vorn.unshift(e); }
    for (const g of stellen(d)) {
      const x = d[0] * g[0] + d[3] * g[1] + d[6] * g[2] + d[9] * 0.002, y = d[1] * g[0] + d[4] * g[1] + d[7] * g[2] + d[10] * 0.002, z = d[2] * g[0] + d[5] * g[1] + d[8] * g[2] + d[11] * 0.002;
      for (const k of vorn) if (!such(x, y, z, k[0] - x, k[1] - y, k[2] - z, 1, aus, true)) { zuletzt.set(kameras, k); return true; }
    }
    return false;
  };
  const ichK = L.ich || [], sehen = ({ ein, raus, zaehler, n }) => {
    sucheO ||= macheSucher(BO); sucheI ||= macheSucher(BI);
    for (let a; (a = Atomics.add(zaehler, 0, 400)) < n;) for (let i = a; i < Math.min(n, a + 400); i++) { const d = ein.subarray(i * 13, i * 13 + 13); raus[i] = !d[12] && gesehen(d, L.kameras, sucheO) ? 0 : gesehen(d, ichK, sucheI) ? 1 : -1; }
    parentPort.postMessage('fertig');
  };
  // Lichtproben: Aus 500 Richtungen wird gemessen, wie hell es ist, und in vier Zahlen je Farbe gefasst (Grundhelligkeit und wohin es heller wird). Dazu die Lampen, jede als Licht aus ihrer Richtung
  const messen = ({ ein, raus, zaehler, n }) => {
    suche = sucheB; const Z = [0, 0, 0], N = 500, g = Math.PI * (3 - Math.sqrt(5));
    for (let i; (i = Atomics.add(zaehler, 0, 1)) < n;) {
      const px = ein[i * 3], py = ein[i * 3 + 1], pz = ein[i * 3 + 2], e = new Float64Array(13); los(0);
      for (let k = 0; k < N; k++) {
        const y = 1 - (2 * (k + 0.5)) / N, q = Math.sqrt(1 - y * y), x = q * Math.cos(k * g), z = q * Math.sin(k * g);
        if (suche(px, py, pz, x, y, z, 0.7, aus, false)) { const j = aus[1] * 3; if (nn[j] * x + nn[j + 1] * y + nn[j + 2] * z > 0) e[12] += 1 / N; }      // von innen getroffen: Der Punkt steckt in etwas
        blick(px, py, pz, x, y, z, false, Z); for (let c = 0; c < 3; c++) { const v = Math.min(3, Z[c]) / N; e[c * 4] += v; e[c * 4 + 1] += 2 * v * x; e[c * 4 + 2] += 2 * v * y; e[c * 4 + 3] += 2 * v * z; }
      }
      for (const l of lampen) for (let k = 0; k < 16; k++) { let x = l.ort[0] - px + (r() - 0.5) * 2 * l.radius, y = l.ort[1] - py + (r() - 0.5) * 2 * l.radius, z = l.ort[2] - pz + (r() - 0.5) * 2 * l.radius; const d2 = x * x + y * y + z * z, d = Math.sqrt(d2), v = Math.min(3, l.staerke / (d2 + Math.max(0.3, l.weich ?? 0.15))) / 16; if (suche(px, py, pz, x / d, y / d, z / d, Math.max(0.01, d - (l.frei ?? 0.12)), aus, true)) continue; for (let c = 0; c < 3; c++) { const f = v * l.farbe[c]; e[c * 4] += f / 4; e[c * 4 + 1] += (f / 2) * (x / d); e[c * 4 + 2] += (f / 2) * (y / d); e[c * 4 + 3] += (f / 2) * (z / d); } }
      raus.set(e, i * 13);
    }
    parentPort.postMessage('fertig');
  };
  const spiegeln = ({ spiegeln: [px, py, pz], raus, zaehler }) => {
    suche = sucheB; const [b, h] = SPIEGEL, Z = [0, 0, 0], N = 32;
    for (let i; (i = Atomics.add(zaehler, 0, 1)) < b * h;) {
      const e = [0, 0, 0]; los(0); for (let k = 0; k < N; k++) { const a = ((i % b) + r()) / b * 2 * Math.PI - Math.PI, t = ((Math.floor(i / b) + r()) / h) * Math.PI, q = Math.sin(t); blick(px, py, pz, Math.cos(a) * q, Math.cos(t), Math.sin(a) * q, true, Z); for (let c = 0; c < 3; c++) e[c] += Math.min(4, Z[c] * L.belichtung) / N; }
      for (let c = 0; c < 3; c++) raus[i * 3 + c] = Math.min(255, Math.round(Math.sqrt(e[c] / 4) * 255));
    }
    parentPort.postMessage('fertig');
  };
  parentPort.on('message', (was) => {
    if (was.sehen) return sehen(was); if (was.sonden) return messen(was); if (was.spiegeln) return spiegeln(was);
    const { ein, raus, zaehler, n } = was;
    const Z = [0, 0, 0], g = (Math.sqrt(5) - 1) / 2;
    for (;;) {
      const a = Atomics.add(zaehler, 0, 64); if (a >= n) break;
      for (let i = a; i < Math.min(n, a + 64); i++) {
        const o = i * 10, nx = ein[o + 3], ny = ein[o + 4], nz = ein[o + 5], s = ein[o + 6] * 8; suche = st[s + 6] ? sucheG : sucheB;
        // ein Hauch zur Mitte des Dreiecks hin, damit der Punkt nicht in der Nachbarwand steckt
        const zx = ein[o + 7] - ein[o], zy = ein[o + 8] - ein[o + 1], zz = ein[o + 9] - ein[o + 2], zl = Math.hypot(zx, zy, zz) || 1, e = Math.min(0.012, zl * 0.2) / zl;
        const px = ein[o] + zx * e + nx * 0.004, py = ein[o + 1] + zy * e + ny * 0.004, pz = ein[o + 2] + zz * e + nz * 0.004;
        // Steckt der Punkt in etwas? Entweder stösst gleich davor etwas an, oder er sieht das nächste Hindernis von hinten: Dann liegt er mitten in einem Balken oder Schrank
        raus[i * 5 + 3] = zl > 0.05 && suche(px, py, pz, nx, ny, nz, 1.2, aus, false) && (aus[0] < 0.14 || nn[aus[1] * 3] * nx + nn[aus[1] * 3 + 1] * ny + nn[aus[1] * 3 + 2] * nz > 0.2) ? 1 : 0; los(900); raus[i * 5 + 4] = sonnig(px, py, pz, nx, ny, nz);
        if (st[s + 7] === 1) { raus[i * 5] = st[s]; raus[i * 5 + 1] = st[s + 1]; raus[i * 5 + 2] = st[s + 2]; raus[i * 5 + 3] = 0; continue; }
        const bild = st[s + 7] === 2, metall = !bild && st[s + 4] === 1, glanz = !bild && st[s + 4] === 2, leucht = st[s + 3]; if (bild) raus[i * 5 + 3] = 0;
        let tx = Math.abs(nx) < 0.8 ? 1 : 0, ty = tx ? 0 : 1, tz = 0, c = tx * nx + ty * ny; tx -= nx * c; ty -= ny * c; tz = -nz * c; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
        const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
        let E = [0, 0, 0];
        const N = metall ? Math.ceil(strahlen / 3) : strahlen; los(0); const r1 = r(), r2 = r();
        for (let k = 0; k < N; k++) {
          los(k + 1);
          const u = (((k + 0.5) / N) + r1) % 1, v = (k * g + r2) % 1, q = Math.sqrt(u), w = v * 2 * Math.PI, x = q * Math.cos(w), y = q * Math.sin(w), z = Math.sqrt(1 - u);
          blick(px, py, pz, tx * x + bx * y + nx * z, ty * x + by * y + ny * z, tz * x + bz * y + nz * z, false, Z);
          for (let h = 0; h < 3; h++) E[h] += Z[h] / N;
        }
        los(700); if (st[s + 6] === 2 && L.deckeOhneLampen) D[0] = D[1] = D[2] = 0; else direkt(px, py, pz, nx, ny, nz, metall ? 8 : 24, D);      // Küchendecke: Die Schirme der Hängelampen werfen sonst ein unruhiges Muster
        if (bild) { for (let h = 0; h < 3; h++) raus[i * 5 + h] = (E[h] + D[h] + leucht) * L.belichtung; continue; }      // Modell aus Blender: nur wie viel Licht ankommt. Farbe, Glanz und Spiegelung rechnet das Spiel mit seinem Bild
        const F = [0, 0, 0];
        if (metall || glanz) {                     // Spiegelung, so wie die feste Kamera sie sieht
          const K = L.auge, vx = px - K[0], vy = py - K[1], vz = pz - K[2], vl = Math.hypot(vx, vy, vz), ix = vx / vl, iy = vy / vl, iz = vz / vl, cn = ix * nx + iy * ny + iz * nz;
          // Zeigt die Fläche von der festen Kamera weg (Unterseiten, Rückseiten: Das sieht nur die Ich-Sicht), gibt es keine Spiegelung «wie die Kamera sie sieht»:
          // Dann spiegelt sich, was gerade vor der Fläche liegt. Sonst träfe kaum ein Strahl, und das Metall würde fleckig.
          const weg = cn > -0.04, rx = weg ? nx : ix - 2 * cn * nx, ry = weg ? ny : iy - 2 * cn * ny, rz = weg ? nz : iz - 2 * cn * nz, rau = metall ? st[s + 5] : 0.16, M = metall ? Math.max(24, strahlen >> 1) : Math.max(10, strahlen >> 3), S = [0, 0, 0]; let m = 0;
          for (let k = 0; k < M; k++) {
            los(k + 400); let x = rx + (r() + r() + r() - 1.5) * rau, y = ry + (r() + r() + r() - 1.5) * rau, z = rz + (r() + r() + r() - 1.5) * rau; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
            if (x * nx + y * ny + z * nz <= 0.01) continue;
            blick(px, py, pz, x, y, z, true, Z); m++; for (let h = 0; h < 3; h++) S[h] += Math.min(Z[h], 4);
          }
          const fr = metall ? 1 : 0.04 + 0.5 * (1 - Math.min(1, Math.abs(cn))) ** 5;
          for (let h = 0; h < 3; h++) F[h] = m ? (S[h] / m) * fr * (metall ? st[s + h] * 1.15 : 1) : 0;
        }
        for (let h = 0; h < 3; h++) {
          const alb = st[s + h], diff = (E[h] + D[h]) * alb * (metall ? 0.35 : 1);
          const x = (diff + F[h] + leucht * alb) * L.belichtung;
          raus[i * 5 + h] = x < 0.6 ? x : 0.6 + 0.4 * (1 - Math.exp(-(x - 0.6) / 0.4));       // Lichter weich auslaufen lassen
        }
      }
    }
    parentPort.postMessage('fertig');
  });
}
