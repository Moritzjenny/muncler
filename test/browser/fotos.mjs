// Fotos aller Orte im echten Spiel: Küche und Gästebereich, je von oben und in der Ich-Sicht. Unsichtbar und stumm.
//   node scripts/bau.mjs --schnell && node test/browser/fotos.mjs build/fotos/vorher [ort …]
// Vier Orte gleichzeitig. Mit RUNDUM=1 stattdessen in der Ich-Sicht aus allen vier Ecken: So sieht man auch, was sonst im Rücken der Kamera liegt.
//   WEB=ordner nimmt eine andere gebaute Seite. Mit TEMPO=1 nacheinander und ohne Fotos: misst, wie lange die Grafikkarte an einem Bild rechnet.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { join, extname, resolve, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { LEITER, ORTE } from '../../src/gemeinsam/orte/index.js';
import { HALLE } from '../../src/gemeinsam/lager.js';
import { amOrt, RAUM, PLAN } from '../../src/gemeinsam/grundriss.js';
import { inDerHalle, zurSchicht } from './halle.mjs';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), WEB = resolve(process.env.WEB || join(W, 'build/web')), ZIEL = resolve(process.argv[2] || join(W, 'build/fotos')), nur = process.argv.slice(3); mkdirSync(ZIEL, { recursive: true });
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
const http = createServer(async (q, a) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\.])+/, '') || 'index.html'; try { const d = await readFile(join(WEB, p)); a.writeHead(200, { 'Content-Type': TYP[extname(p)] || 'application/octet-stream' }); a.end(d); } catch { a.writeHead(404); a.end(); } });
await new Promise((f) => http.listen(0, '127.0.0.1', f));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : [])] });
const TEMPO = !!process.env.TEMPO, arbeit = []; { let stufe = 1; for (const o of [...LEITER, ORTE[HALLE]]) { amOrt(o.id); if (!nur.length || nur.includes(o.id)) arbeit.push({ o, ab: o.id === HALLE ? 1 : stufe, R: JSON.parse(JSON.stringify(RAUM)), K: { ...(PLAN.KAMERA || {}) } }); stufe += o.abende || 0; } }
async function ort({ o, ab, R, K }) {
  const k = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1.5 }); await k.addInitScript((n) => { for (const [a, x] of Object.entries({ 'mc.gelesen': true, 'mc.name': 'Test 1', 'mc.stufe': n, 'mc.stufeWahl': n })) localStorage.setItem(a, JSON.stringify(x)); }, ab);
  const p = await k.newPage(); p.on('pageerror', (e) => console.log('  FEHLER', o.id, e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404|WebSocket/.test(m.text())) console.log('  Konsole', o.id, m.text().slice(0, 500)); });
  await p.goto(`http://127.0.0.1:${http.address().port}/`); await p.waitForFunction(() => !document.body.classList.contains('laedt'), null, { timeout: 25000 }); await p.click('#k-allein'); if (o.id === HALLE) await inDerHalle(p); else await zurSchicht(p); await p.waitForFunction(() => M.welt.waermer.ruht, null, { timeout: 60000 });
  await p.evaluate(() => { M.welt.guete.bild = () => false; });      // Die Güte bleibt, wie sie ist, auch wenn der Computer gerade viel zu tun hat
  await p.addStyleTag({ content: 'body > *:not(canvas), #hud, #klickhin { visibility: hidden !important } canvas { visibility: visible !important }' }); await p.waitForTimeout(2500);
  const raeume = R.s ? ['k', 's'] : ['k'];      // die Lagerhalle hat nur einen
  if (!TEMPO) for (const raum of raeume) for (const sicht of process.env.RUNDUM ? ['ecke1', 'ecke2', 'ecke3', 'ecke4'] : ['oben', 'ich']) {
    // Kamera selbst stellen: Von oben wie das Spiel, in der Ich-Sicht aus einer Ecke quer durch den Raum
    await p.evaluate(([raum, sicht, R, m]) => { const w = M.welt; if (!w.fotoRender) { w.fotoRender = w.r.render.bind(w.r); w.r.render = (s, c) => { if (s === w.szene) { w.fotoStellen?.(); w.fotoRender(s, c); } }; }
      w.zeigeRaum(raum, true); w.sicht = sicht !== 'oben'; w.fotoStellen = () => { const k = w.kamera; for (const r of ['k', 's']) w.raeume[r].visible = r === raum; if (sicht.startsWith('ecke')) { const i = +sicht[4] - 1, x = i % 2 ? R.x1 - 0.5 : R.x0 + 0.5, z = i > 1 ? R.z1 - 0.5 : R.z0 + 0.5; k.position.set(x, 1.6, z); k.fov = 74; k.near = 0.05; k.lookAt(R.x0 + R.x1 - x, 0.85, R.z0 + R.z1 - z); } else if (sicht === 'ich') { k.position.set(R.x0 + (R.x1 - R.x0) * 0.2, 1.5, R.z1 - 0.55); k.fov = 66; k.near = 0.05; k.lookAt(R.x0 + (R.x1 - R.x0) * 0.62, 0.95, R.z0 + 0.3); } else { const v = raum === 's' ? 0.5 : 0; k.position.set((R.x0 + R.x1) / 2, 0.6 + 4.9 * m, -0.6 + v + 8.6 * m); k.fov = 40; k.lookAt((R.x0 + R.x1) / 2, 0.6, -0.6 + v); } k.updateProjectionMatrix(); k.updateMatrixWorld(); }; }, [raum, sicht, R[raum], K[raum] ?? 1]);
    await p.waitForTimeout(1200); await p.screenshot({ path: join(ZIEL, `${o.id}-${raum === 'k' ? 'kueche' : 'saal'}-${sicht}.jpg`), type: 'jpeg', quality: 88 });
  }
  // Wie teuer ist ein Bild? Zeit für 60 volle Bilder, die Grafikkarte muss wirklich fertig werden
  if (TEMPO) for (const raum of raeume) {
    const [voll, schlicht, dreiecke] = await p.evaluate(async ([raum, R]) => {
      const w = M.welt, g = w.r.getContext(), px = new Uint8Array(4), k = w.kamera, stelle = () => { w.zeigeRaum(raum, true); w.sicht = true; k.position.set(R.x0 + 0.9, 1.5, R.z1 - 0.6); k.lookAt((R.x0 + R.x1) / 2, 0.8, R.z0 + 0.6); k.updateMatrixWorld(); };
      const miss = async (an) => { w.guete.schlicht = !an; w.gueteAn(); while (w.stoff.k.fein !== an) await new Promise((f) => setTimeout(f, 20)); stelle(); w.r.render(w.szene, k);      // umgeschaltet wird im Hintergrund (gueteAn)
        let best = 1e9; for (let mal = 0; mal < 5; mal++) { const t = performance.now(); for (let i = 0; i < 12; i++) { w.r.render(w.szene, k); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } best = Math.min(best, (performance.now() - t) / 12); } return best; };
      await miss(1); const b = await miss(0), a = await miss(1); return [a, b, w.r.info.render.triangles];
    }, [raum, R[raum]]);
    console.log(`${o.id} ${raum === 'k' ? 'Küche' : 'Gäste'}: ${voll.toFixed(2)} ms je Bild, ohne Relief und Glanz ${schlicht.toFixed(2)} ms, ${dreiecke} Dreiecke`);
  }
  await k.close();
}
const reihe = async () => { for (let a; (a = arbeit.shift());) await ort(a).catch((e) => { console.log('  FEHLER', a.o.id, e.message.split('\n')[0]); process.exitCode = 1; }); };
await Promise.all(Array.from({ length: TEMPO ? 1 : 4 }, reihe));
await browser.close(); http.close();
