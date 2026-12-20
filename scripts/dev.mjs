// Zum Ausprobieren auf dem eigenen Computer: «npm run dev» und dann http://localhost:8120 öffnen.
// Baut bei jeder Änderung neu und startet gleich einen eigenen Spielserver (Port + 1). Andere Geräte im WLAN: --wlan
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readdirSync, statSync } from 'node:fs';
import { join, extname, resolve, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { baueWeb } from './bau.mjs';
import { starte } from '../server/server.mjs';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '..'), PORT = +(process.env.PORT || 8120), host = process.argv.includes('--wlan') ? '0.0.0.0' : '127.0.0.1';
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.txt': 'text/plain' };
let laeuft = baueWeb({ schnell: !process.argv.includes('--klein') }); await laeuft;
createServer(async (q, a) => { await laeuft.catch(() => {}); const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\.])+/, '') || 'index.html'; try { const d = await readFile(join(W, 'build/web', p)); a.writeHead(200, { 'Content-Type': TYP[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); a.end(d); } catch { a.writeHead(404); a.end('gibt es nicht'); } }).listen(PORT, host, () => console.log(`http://localhost:${PORT}`));
await starte({ port: PORT + 1, host, lokal: true, abwesendZeit: 20 });
// Einmal pro Sekunde nachschauen, ob sich etwas geändert hat (fs.watch ist nicht überall verlässlich)
const stand = () => ['src', 'web'].flatMap((d) => readdirSync(join(W, d), { recursive: true }).map((f) => statSync(join(W, d, f)).mtimeMs)).reduce((a, b) => Math.max(a, b), 0);
let zuletzt = stand(); if (!process.argv.includes('--starr')) setInterval(() => { const s = stand(); if (s === zuletzt) return; zuletzt = s; laeuft = baueWeb({ schnell: true }).then(() => console.log(new Date().toLocaleTimeString('de-CH'), 'neu gebaut'), (e) => console.error(e.message)); }, 1000);
