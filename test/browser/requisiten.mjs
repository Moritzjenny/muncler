// Kontaktbogen: alle beweglichen Dinge auf einen Blick, im Licht des Spiels. Unsichtbar und stumm.
//   node test/browser/requisiten.mjs build/fotos/requisiten.jpg [name …]      Mit einem Schrägstrich am Ende («moebel/») alle Modelle dieser Sammlung, auch die Möbel in den Räumen
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), [aus = join(W, 'build/fotos/requisiten.jpg'), ...nur] = process.argv.slice(2); mkdirSync(dirname(resolve(aus)), { recursive: true });
const seite = `
import * as T from 'three'; import * as G from './src/spiel/geraete.js'; import * as E from './src/spiel/essen.js'; import * as H from './src/spiel/orte/huette/dinge.js'; import * as F from './src/spiel/orte/hochzeit/dinge.js'; import * as Z from './src/spiel/orte/zug/dinge.js'; import { dingNamen, ding, ladeSammlung, dingeAnziehen } from './src/spiel/edel/dinge.js';
const SAMMLUNGEN = ['dinge', 'moebel', 'landhaus', 'gastro', 'cuisine', 'ochsen', 'ausfahrt', 'chilbi', 'mensa', 'huette', 'hochzeit', 'zug', 'lager', 'luxus'];
const D = { pfanne: G.pfanne, kochtopf: G.kochtopf, messer: G.messer, wender: G.wender, kelle: G.kelle, ketchup: G.ketchupflasche, sauciere: G.sauciere, salz: G.salzstreuer, muehle: G.muehle, schwamm: G.schwamm, loescher: G.loescher, muelleimer: G.muelleimer, weinflasche: G.weinflasche, tischglas: G.tischglas, stange: () => G.stange(0.8, 0.2), kaffeetasse: () => G.kaffeetasse(1),
  tablett: G.tablett, glocke: G.glocke, butter: G.butter, serviette: G.serviette, fritteuse: G.fritteuse, schneider: G.schneidemaschine, wecker: G.kuechenwecker, spender: G.saucenspender, spueler: () => G.geschirrspueler(E.tellerNetz), gnschale: G.gnSchale, schoepfkelle: G.schoepfkelle, reibe: G.kaesereibe, scherben: G.scherben, schwenkrost: G.schwenkrost, kuebel: () => G.muelleimer(0x2f6a8c), mopp: G.mopp, becken: G.becken, schiene: G.schieneTablett, karton: E.kartonNetz, sackErbse: () => G.sackBild('erbse'), sackStock: () => G.sackBild('stock'), sackPenne: () => G.sackBild('penne'), kiste: () => G.sackBild('hackball'), stange2: () => G.stange(0.8, 0.2), teller: E.tellerNetz, mensatablett: E.tablettNetz,
  caquelon: H.caquelon, rechaud: H.rechaud, brotkorb: H.brotkorb, kuhglocke: H.kuhglocke, gondel: H.gondel, kaeserad: H.kaeserad, brotlaib: H.brotlaib, scheite: () => H.scheite(3), goldtablett: F.goldtablett, rolltisch: F.rolltisch, stock: () => F.stock(0), rose: F.rose, kanne: Z.kanne, waermeplatte: Z.waermeplatte, staender: Z.tortenstaender, torte: () => Z.torte(6), glasglocke: Z.glasglocke, tasse: () => Z.tasse(1) };
window.bogen = async (nur, dateien) => {
  const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); const hole = async (a) => { if (!dateien[a]) throw new Error(a + ' fehlt'); return Uint8Array.from(atob(dateien[a]), (c) => c.charCodeAt(0)).buffer; }; dingeAnziehen(r); await Promise.all(SAMMLUNGEN.map((n) => ladeSammlung(n, hole)));      // die gebackenen Modelle aus web/
  const ganz = nur.filter((n) => n.endsWith('/')), l = [...Object.entries(D).filter(([n]) => !nur.length || nur.includes(n)), ...ganz.flatMap((n) => dingNamen(n.slice(0, -1)).map((x) => [n + x, () => ding(n + x, 0x3f8a62)])), ...nur.filter((n) => n.includes('/') && !n.endsWith('/')).map((n) => [n, () => ding(n, 0x3f8a62)])], sp = Math.min(8, Math.ceil(Math.sqrt(l.length * 1.6))), ze = Math.ceil(l.length / sp), q = Math.floor(Math.min(1900 / sp, 1200 / ze)); r.setPixelRatio(1); r.setSize(sp * q, ze * q); document.body.append(r.domElement); r.setScissorTest(true); const zahl = [];
  l.forEach(([name, f], i) => {
    const s = new T.Scene(); s.background = new T.Color(0xb98a5e); const licht = new T.DirectionalLight(0xfff0d4, 1.8); licht.position.set(-1, 2, 1.4); s.add(new T.HemisphereLight(0xffe6c8, 0x9a5c38, 1.6), licht); let o; try { o = f(); } catch (e) { console.log(name + ': ' + e.message); return; }
    o.userData.anziehen?.(r); s.add(o); o.updateMatrixWorld(true); const k = new T.Box3().setFromObject(o), m = k.getCenter(new T.Vector3()), d = k.getSize(new T.Vector3()).length() / 2 / Math.sin(0.2), c = new T.PerspectiveCamera(24, 1, d * 0.2, d * 3); c.position.copy(m).addScaledVector(new T.Vector3(0.6, 0.6, 1).normalize(), d); c.lookAt(m);
    const x = (i % sp) * q, y = (ze - 1 - Math.floor(i / sp)) * q; r.setViewport(x, y, q, q); r.setScissor(x, y, q, q); r.render(s, c); zahl.push(name + ' ' + r.info.render.triangles);
    const t = document.createElement('div'); t.textContent = name + ' · ' + r.info.render.triangles; t.style.cssText = 'position:absolute;font:12px sans-serif;color:#fff;left:' + (x + 6) + 'px;top:' + (Math.floor(i / sp) * q + 4) + 'px'; document.body.append(t);
  }); return { b: sp * q, h: ze * q, zahl };
};`;
const js = await build({ stdin: { contents: seite, resolveDir: W, loader: 'js' }, bundle: true, format: 'iife', write: false, logLevel: 'warning', loader: { '.wasm': 'empty' } });
const b = await chromium.launch({ headless: true, args: ['--mute-audio', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : [])] }), p = await b.newPage({ viewport: { width: 1900, height: 1200 } });
p.on('pageerror', (e) => { console.log('FEHLER', e.message); process.exitCode = 1; }); p.on('console', (m) => console.log(m.text().slice(0, 300)));
await p.setContent('<body style="margin:0;background:#222"></body>'); await p.addScriptTag({ content: js.outputFiles[0].text }); const dateien = Object.fromEntries(readdirSync(join(W, 'web')).filter((f) => /^[a-z]+(\.bin|-(farbe|relief|stoff)\.webp)$/.test(f)).map((f) => ['/' + f, readFileSync(join(W, 'web', f)).toString('base64')]));
const m = await p.evaluate(([n, d]) => window.bogen(n, d), [nur, dateien]);
writeFileSync(aus, await p.screenshot({ type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: m.b, height: m.h } })); await b.close();
