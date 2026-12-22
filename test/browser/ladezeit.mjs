// Wie lange dauert das Laden, und wo ruckelt es? Spielt wie jemand, der die Seite zum ersten Mal öffnet (leerer Zwischenspeicher): Titelbild, Spiel beginnen, in den Gästebereich gehen, zurück.
//   node test/browser/ladezeit.mjs [ort] [ordner mit der gebauten Seite, sonst build/web]
// NETZ=20 bremst auf 20 Mbit/s. KALT=1 macht jedes Grafikprogramm einmalig, damit auch macOS nichts aus einem früheren Lauf kennt. PROFIL=1 nennt die teuersten Funktionen.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname, normalize, resolve } from 'node:path';
import { chromium } from 'playwright-core'; import { LEITER } from '../../src/gemeinsam/orte/index.js';

const ort = process.argv[2] || 'ausfahrt', WEB = resolve(process.argv[3] || 'build/web'), NETZ = +process.env.NETZ || 0, TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
const http = createServer(async (q, a) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\.])+/, '') || 'index.html'; try { const d = await readFile(join(WEB, p)); a.writeHead(200, { 'Content-Type': TYP[extname(p)] || 'application/octet-stream' }); a.end(d); } catch { a.writeHead(404); a.end(); } });
await new Promise((f) => http.listen(0, '127.0.0.1', f)); let ab = 1; for (const o of LEITER) { if (o.id === ort) break; ab += o.abende; }
const b = await chromium.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', '--use-angle=metal', '--enable-gpu', '--disable-gpu-shader-disk-cache'] });
const k = await b.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1.5 });
await k.addInitScript(([n, kalt, warm]) => {
  for (const [a, x] of Object.entries({ 'mc.gelesen': true, 'mc.name': 'T', 'mc.stufe': n, 'mc.stufeWahl': n })) localStorage.setItem(a, JSON.stringify(x));
  const T = (globalThis.LADEZEIT = { gl: {}, lang: [], bilder: [], programme: 0 }), G = WebGL2RenderingContext.prototype;
  for (const f of ['compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getShaderParameter', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'texImage2D', 'texStorage2D', 'texSubImage2D', 'generateMipmap', 'bufferData', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear', 'getParameter', 'readPixels', 'finish', 'renderbufferStorageMultisample']) { const alt = G[f]; if (alt) G[f] = function (...a) { const t = performance.now(), r = alt.apply(this, a), d = performance.now() - t, e = (T.gl[f] ||= [0, 0, 0]); e[0] += d; e[1]++; e[2] = Math.max(e[2], d); if (f === 'linkProgram') T.programme++; return r; }; }
  if (kalt) { const alt = G.shaderSource, z = 1 + Math.random(); let i = 0; G.shaderSource = function (s, q) { return alt.call(this, s, /gl_FragColor|pc_fragColor/.test(q) ? q.replace(/void\s+main\s*\(\s*(void)?\s*\)\s*\{/, (m) => `${m} if (gl_FragCoord.x < -${(z + i++).toFixed(7)}) discard;`) : q); }; }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) T.lang.push([e.startTime, e.duration]); }).observe({ entryTypes: ['longtask'] }); } catch { /* kennt der Browser nicht */ }
  let alt = 0; const schau = (t) => { if (alt) T.bilder.push([t, t - alt]); alt = t; requestAnimationFrame(schau); }; requestAnimationFrame(schau); void warm;
}, [ab, !!process.env.KALT]);
const p = await k.newPage(), cdp = await k.newCDPSession(p); p.on('pageerror', (e) => console.log('  FEHLER', e.message));
if (NETZ) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 25, downloadThroughput: (NETZ * 1e6) / 8, uploadThroughput: 1e6 }); }
if (process.env.PROFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); }
const jetzt = () => p.evaluate(() => performance.now()), warte = (ms) => p.waitForTimeout(ms); let von = 0, gl0 = {};
const ab_ = async () => { if (process.env.PROFIL) await cdp.send('Profiler.start'); von = await jetzt(); gl0 = await p.evaluate(() => JSON.parse(JSON.stringify(LADEZEIT.gl))); };
let gezeigt = 0, marken = 0;
async function bericht(name, t0 = von) {
  const { lang, bilder, gl, programme, bis } = await p.evaluate(() => ({ ...LADEZEIT, bis: performance.now() })), L = lang.filter((x) => x[0] + x[1] > t0), B = bilder.filter((x) => x[0] > t0 && x[1] > 50);
  console.log(`\n${name}: ${Math.round(bis - t0)} ms beobachtet, blockiert ${Math.round(L.reduce((s, x) => s + x[1], 0))} ms in ${L.length} Stücken, das längste ${Math.round(Math.max(0, ...L.map((x) => x[1])))} ms; Bilder über 50 ms: ${B.map((x) => Math.round(x[1])).join(', ') || 'keine'}; Programme bisher ${programme}`);
  const g = Object.entries(gl).map(([f, x]) => [f, x[0] - (gl0[f]?.[0] || 0), x[1] - (gl0[f]?.[1] || 0), x[2]]).filter((x) => x[1] > 3).sort((x, y) => y[1] - x[1]); console.log('  Grafik: ' + g.map((x) => `${x[0]} ${Math.round(x[1])} ms (${x[2]}×)`).join(', '));
  // Welche Programme kamen in diesem Abschnitt dazu? Nach dem Laden sollte hier nichts mehr stehen
  const neu = await p.evaluate((ab) => { const w = globalThis.M?.welt; if (!w) return []; const L = w.r.info.programs, wer = new Map(); for (const s of [w.szene, w.handSzene]) s.traverse((o) => { for (const m of [o.material].flat()) { if (!m) continue; const q = w.r.properties.get(m).currentProgram; if (q && !wer.has(q)) wer.set(q, `${m.type}${m.name ? ' ' + m.name : ''} an ${o.name || o.parent?.name || o.type}: ${['transparent', 'vertexColors', 'flatShading'].filter((k) => m[k]).join(' ')} Seite ${m.side} #${m.color?.getHexString?.() || ''}`); } }); return [L.length, L.slice(ab).map((q) => wer.get(q) || q.type + ' ' + q.name + ' (nirgends in der Szene)')]; }, gezeigt); if (neu.length) { if (neu[1].length) console.log(`  Neue Programme (${neu[1].length}): ` + neu[1].slice(0, gezeigt ? 20 : 0).join(' | ')); gezeigt = neu[0]; }
  const M_ = await p.evaluate(() => performance.getEntriesByType('mark').map((x) => [x.name, Math.round(x.startTime)])); if (M_.length > marken) { console.log('  Marken: ' + M_.slice(marken).map((x) => `${x[0]} ${x[1]}`).join(', ')); marken = M_.length; }
  if (process.env.PROFIL) {
    const { profile } = await cdp.send('Profiler.stop'), sum = new Map(), n = new Map(profile.nodes.map((x) => [x.id, x])), dt = profile.timeDeltas; profile.samples.forEach((s, i) => { const f = n.get(s).callFrame, key = `${f.functionName || '(ohne Namen)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}:${f.columnNumber}`; sum.set(key, (sum.get(key) || 0) + dt[i] / 1000); });
    const eltern = new Map(); for (const x of profile.nodes) for (const c of x.children || []) eltern.set(c, x.id); const ganz = new Map(); profile.samples.forEach((s, i) => { const da = new Set(); for (let x = s; x; x = eltern.get(x)) { const f = n.get(x).callFrame, key = `${f.functionName || '?'}:${f.lineNumber + 1}:${f.columnNumber}`; if (!da.has(key)) { da.add(key); ganz.set(key, (ganz.get(key) || 0) + dt[i] / 1000); } } });
    const top = (m, z) => [...m].filter((x) => !/^\((idle|program|root)/.test(x[0])).sort((x, y) => y[1] - x[1]).slice(0, z).map((x) => `${Math.round(x[1])} ${x[0]}`).join(' | '); console.log('  selbst: ' + top(sum, 14)); console.log('  samt Aufgerufenem: ' + top(ganz, 26));
  }
}
if (process.env.PROFIL) await cdp.send('Profiler.start'); await p.goto(`http://127.0.0.1:${http.address().port}/`); await p.waitForFunction(() => document.body.classList.contains('buehne'), null, { timeout: 60000 }); const titel = await jetzt(); await p.waitForFunction(() => !document.body.classList.contains('laedt'), null, { timeout: 60000 }); const da = await jetzt(); await warte(2500);
console.log(`${ort} aus ${WEB}${NETZ ? ` bei ${NETZ} Mbit/s` : ''}: Titelbild nach ${Math.round(titel)} ms, Menü nach ${Math.round(da)} ms`); await bericht('Laden bis 2.5 s nach dem Menü', 0);
await ab_(); await p.evaluate(() => document.querySelector('#k-allein').click()); await p.waitForFunction(() => globalThis.M?.stand?.z?.phase === 'abend' && M.stand.selbst, null, { timeout: 60000 }); const los = await jetzt(); await warte(2000); console.log(`\nVom Knopf bis in die Küche: ${Math.round(los - von)} ms`); await bericht('Beginn in der Küche');
const gehe = async (raum) => { await ab_(); await p.evaluate((r) => { M.welt.zeigeRaum(r, true); M.stand.selbst.raum = r; }, raum); await warte(1500); };
await gehe('s'); await bericht('In den Gästebereich (zum ersten Mal)'); await gehe('k'); await bericht('Zurück in die Küche'); await gehe('s'); await bericht('Noch einmal in den Gästebereich');
await p.evaluate(() => { M.welt.sicht = false; }); await ab_(); await warte(1200); await bericht('Blick von oben (zum ersten Mal)');
await b.close(); http.close();
