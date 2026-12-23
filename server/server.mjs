// Spielserver der Muncler Cuisine: viele kleine Küchen (Räume) mit je bis zu vier Köchen.
//   ws://…/kueche          Spiel
//   GET  /kueche/offen     Liste der offenen Küchen fürs Menü
//   POST /kueche/notiz     Statistik vom Alleinspielen
// Gespeichert wird nur Statistik: Spitzname, zufällige Geräte-Kennung, Spielereignisse. Keine IP-Adressen.
import { createServer } from 'node:http';
import { appendFile, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { Kueche } from '../src/gemeinsam/kueche.js';
import { VERSION, MAX_SPIELER } from '../src/gemeinsam/daten.js';

const ERLAUBT = /^https:\/\/(www\.)?muncler\.ch$/, LOKAL = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;
const text = (x, n, sonst = '') => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, '').trim().slice(0, n) || sonst : sonst), zahl = (x, a, b, sonst) => (Number.isFinite(x) ? Math.max(a, Math.min(b, Math.round(x))) : sonst);
const kennung = (x) => (typeof x === 'string' && /^[0-9a-f]{8,32}$/.test(x) ? x : '');
const codeWuerfeln = () => { const b = randomBytes(4), K = 'BDFGHKLMNPRSTWZ', V = 'AEIOU'; return K[b[0] % 15] + V[b[1] % 5] + K[b[2] % 15] + V[b[3] % 5]; };

export function starte({ port, host = '127.0.0.1', statistik = null, lokal = false, abwesendZeit = 60, log = console.log } = {}) {
  const raeume = new Map(), sek = () => Math.floor(Date.now() / 1000); let verbunden = 0;
  if (statistik) mkdirSync(statistik, { recursive: true });
  const notiere = (e, d = {}) => { if (statistik) appendFile(`${statistik}/events-${port}.jsonl`, JSON.stringify({ t: sek(), e, office: port, ...d }) + '\n', () => {}); };

  class Raum {
    constructor(code, wo) {
      Object.assign(this, { code, leute: new Map(), offen: true, leer: 0, seit: Date.now(), nr: 1 });
      this.kueche = new Kueche({ senden: (an, m, ausser) => this.senden(an, m, ausser), notiz: (e, d) => notiere(e, { raum: code, ...d }) }); this.kueche.inDieHalle(wo); raeume.set(code, this);      // Jede Mannschaft trifft sich zuerst in der Lagerhalle
    }
    senden(an, m, ausser) { const s = JSON.stringify(m), egal = m.t === 'l' || m.t === 'gar'; for (const p of an ? [this.leute.get(an)] : this.leute.values()) if (p?.ws && p.id !== ausser && p.ws.readyState === 1) { if (p.ws.bufferedAmount > 120000) { if (egal) continue; if (p.ws.bufferedAmount > 2e6) { p.ws.terminate(); continue; } } p.ws.send(s); } }
    get da() { return [...this.leute.values()].filter((p) => p.ws); }
  }

  const http = createServer((q, a) => {
    const herkunft = q.headers.origin || '', ok = ERLAUBT.test(herkunft) || (lokal && LOKAL.test(herkunft)); if (ok) { a.setHeader('Access-Control-Allow-Origin', herkunft); a.setHeader('Vary', 'Origin'); } a.setHeader('Cache-Control', 'no-store');
    if (q.method === 'GET' && q.url === '/kueche/offen') { const l = [...raeume.values()].filter((r) => r.offen && r.da.length && r.kueche.z.phase !== 'ende' && Object.keys(r.kueche.z.sp).length < MAX_SPIELER).slice(0, 8).map((r) => ({ code: r.code, name: r.da[0].name, koeche: r.da.length, lage: r.kueche.z.phase === 'warten' ? 'wartet auf euch' : r.kueche.z.phase === 'wahl' ? `wählt Abend ${r.kueche.z.abend}` : `Abend ${r.kueche.z.abend} läuft` })); a.setHeader('Content-Type', 'application/json'); a.end(JSON.stringify(l)); return; }
    if (q.method === 'GET' && q.url === '/kueche/gesund') { a.end(`ok ${VERSION}`); return; }
    if (q.method === 'POST' && q.url === '/kueche/notiz' && ok) { let s = ''; q.setEncoding('utf8'); q.on('data', (d) => { if ((s += d).length > 1500) q.destroy(); }); q.on('end', () => { a.statusCode = 204; a.end(); try { const m = JSON.parse(s); if (!['allein', 'alleinEnde'].includes(m.was) || !kennung(m.geraet) || (merker.notizen = (merker.notizen || 0) + 1) > 600) return; notiere(m.was, { pid: m.geraet, name: text(m.name, 14, 'Chef'), touch: !!m.touch, abend: zahl(m.abend, 1, 999, 1), ...(m.was === 'alleinEnde' ? { sterne: zahl(m.sterne, 0, 10, 0), geld: zahl(m.geld, 0, 99999, 0), bedient: zahl(m.bedient, 0, 999, 0), vertuscht: zahl(m.vertuscht, 0, 999, 0), entdeckt: zahl(m.entdeckt, 0, 999, 0), gegangen: zahl(m.gegangen, 0, 999, 0), braende: zahl(m.braende, 0, 999, 0), sekunden: zahl(m.sekunden, 0, 9999, 0), erfuellt: zahl(m.erfuellt, 0, 999, 0), motto: /^[a-z+]{1,40}$/.test(m.motto) ? m.motto : '' } : {}) }); } catch { /* Unsinn */ } }); return; }
    a.statusCode = 404; a.end();
  }), merker = {};

  const wss = new WebSocketServer({ noServer: true, maxPayload: 40000, perMessageDeflate: { threshold: 900, zlibDeflateOptions: { level: 4, memLevel: 7 }, serverNoContextTakeover: true, clientNoContextTakeover: true, concurrencyLimit: 4 } });
  http.on('upgrade', (q, s, kopf) => { const h = q.headers.origin || ''; if (q.url !== '/kueche' || verbunden > 400 || !(ERLAUBT.test(h) || (lokal && (!h || LOKAL.test(h))))) { s.destroy(); return; } wss.handleUpgrade(q, s, kopf, (ws) => verbinde(ws)); });

  function verbinde(ws) {
    verbunden++; let raum = null, p = null, guthaben = 200, zuletzt = Date.now(); ws.lebt = true; ws.on('pong', () => { ws.lebt = true; }); const frist = setTimeout(() => { if (!p) ws.terminate(); }, 8000), nein = (grund) => { ws.send(JSON.stringify({ t: 'nein', grund })); ws.close(); };
    ws.on('message', (roh, binaer) => {
      const jetzt = Date.now(); guthaben = Math.min(240, guthaben + (jetzt - zuletzt) * 0.12); zuletzt = jetzt; if (binaer || --guthaben < 0) return; const s = roh.toString(); if (s.includes('__proto__')) return; let m; try { m = JSON.parse(s); } catch { return; } if (!m || typeof m !== 'object') return;
      if (p) { if (p.ws !== ws) return; if (m.t === 'offen') { raum.offen = !!m.an; return; } try { raum.kueche.befehl(p.id, m); } catch (e) { log('Fehler in Küche', raum.code, e); } return; }
      if (m.t !== 'hallo') return; if (m.v !== VERSION) { nein('version'); return; } const code = typeof m.raum === 'string' && /^[A-Z]{4}$/.test(m.raum) ? m.raum : null, schluessel = typeof m.schluessel === 'string' ? m.schluessel.slice(0, 40) : '';
      raum = code ? raeume.get(code) : null; if (code && !raum && !schluessel) { nein('unbekannt'); return; }
      if (!raum) { if (raeume.size > 200) { nein('voll'); return; } let c = code; while (!c || raeume.has(c)) c = codeWuerfeln(); raum = new Raum(c, { stufe: zahl(m.stufe, 0, 999, 0), ort: text(m.ort, 24), abend: zahl(m.abend, 1, 999, 1) }); raum.kueche.ausstatten(m.kueche); raum.chef = true; }
      const alt = schluessel && [...raum.leute.values()].find((x) => x.schluessel === schluessel), name = text(m.name, 14, 'Koch');
      if (alt) { p = alt; const w = p.ws; p.ws = ws; p.weg = 0; w?.terminate(); } else { const id = 'p' + raum.nr++; p = { id, schluessel: randomBytes(12).toString('hex'), ws, name, geraet: kennung(m.geraet), seit: jetzt, sid: randomBytes(6).toString('hex'), weg: 0 }; raum.leute.set(id, p); }
      ws.send(JSON.stringify({ t: 'raum', code: raum.code, schluessel: p.schluessel })); if (!raum.kueche.beitreten(p.id, name, zahl(m.farbe, 0, 3, 0))) { raum.leute.delete(p.id); p = null; nein('voll'); return; }
      clearTimeout(frist); raum.leer = 0; if (!alt) raum.kueche.erinnere(m.gehabt); if (!alt && !raum.chef) raum.kueche.ausstatten({ besitz: m.kueche?.besitz }, true); raum.chef = false; if (!alt) notiere('join', { sid: p.sid, pid: p.geraet, name, platform: text(m.plattform, 12), lang: text(m.sprache, 8), screen: text(m.bild, 12), touch: !!m.touch, version: VERSION, raum: raum.code });      // wer aufmacht, bringt Kasse und Geräte mit; wer dazukommt, nur seine Geräte
    });
    ws.on('close', () => { verbunden--; clearTimeout(frist); if (p && p.ws === ws) { p.ws = null; p.weg = Date.now(); raum.kueche.abwesend(p.id); } }); ws.on('error', () => ws.terminate());
  }
  const geht = (r, p) => { r.leute.delete(p.id); r.kueche.verlassen(p.id); notiere('leave', { sid: p.sid, pid: p.geraet, name: p.name, seconds: Math.round(((p.weg || Date.now()) - p.seit) / 1000), points: r.kueche.z.geld, raum: r.code }); };

  let vorher = performance.now(), rest = 0; const takt = setInterval(() => { const t = performance.now(); rest = Math.min(0.2, rest + (t - vorher) / 1000); vorher = t; while (rest >= 1 / 30) { rest -= 1 / 30; for (const r of raeume.values()) if (r.da.length) try { r.kueche.schritt(1 / 30); } catch (e) { log('Fehler in Küche', r.code, e); } } }, 16);
  const putzen = setInterval(() => { const t = Date.now(); for (const r of raeume.values()) { for (const p of [...r.leute.values()]) if (!p.ws && t - p.weg > abwesendZeit * 1000) geht(r, p); if (r.leute.size) r.leer = 0; else if (!r.leer) r.leer = t; else if (t - r.leer > 5000) raeume.delete(r.code); } }, 1000);
  const puls = setInterval(() => { for (const ws of wss.clients) { if (!ws.lebt) { ws.terminate(); continue; } ws.lebt = false; ws.ping(); } merker.notizen = 0; if (statistik) try { const f = `${statistik}/status-${port}.json`; writeFileSync(f + '.neu', JSON.stringify({ t: sek(), office: port, version: VERSION, kuechen: [...raeume.values()].filter((r) => r.da.length).map((r) => ({ code: r.code, seit: Math.floor(r.seit / 1000), phase: r.kueche.z.phase, abend: r.kueche.z.abend, sterne: r.kueche.z.sterne, geld: r.kueche.z.geld, leute: r.da.map((p) => ({ name: p.name, seit: Math.floor(p.seit / 1000) })) })) })); renameSync(f + '.neu', f); } catch (e) { log('Status', e.message); } }, 10000);
  notiere('server_start', { version: VERSION });
  return new Promise((fertig) => http.listen(port, host, () => { log(`Muncler Cuisine: Spielserver auf ${host}:${http.address().port}`); fertig({ port: http.address().port, raeume, zu: () => { clearInterval(takt); clearInterval(putzen); clearInterval(puls); for (const r of raeume.values()) for (const p of r.leute.values()) geht(r, p); for (const ws of wss.clients) ws.close(1012); return new Promise((f) => { http.close(() => f()); setTimeout(() => { http.closeAllConnections?.(); f(); }, 400); }); } }); }));
}

if (process.env.MUNCLER_PORT) {
  const s = await starte({ port: +process.env.MUNCLER_PORT, statistik: process.env.MUNCLER_STATS || null });
  for (const z of ['SIGTERM', 'SIGINT']) process.on(z, async () => { await s.zu(); process.exit(0); }); process.on('unhandledRejection', (e) => console.error(e));
}
