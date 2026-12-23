// Der echte Spielserver mit echten Verbindungen
import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { starte } from '../server/server.mjs';
import { ANZAHLUNG, GERAETE, VERSION } from '../src/gemeinsam/daten.js';
import { ersteStufe } from '../src/gemeinsam/anzahlung.js';
import { ORTE } from '../src/gemeinsam/orte/index.js';
import { Stand, Zusammen } from '../src/spiel/netz.js';

const ablage = mkdtempSync(join(tmpdir(), 'muncler-')), S = await starte({ port: 0, statistik: ablage, lokal: true, abwesendZeit: 1, log() {} }), U = `ws://127.0.0.1:${S.port}/kueche`, H = `http://127.0.0.1:${S.port}/kueche`;
const bis = async (f, was, ms = 3000) => { const t = Date.now(); for (;;) { const x = f(); if (x) return x; if (Date.now() - t > ms) throw new Error('nicht passiert: ' + was); await new Promise((r) => setTimeout(r, 15)); } };
const verbinde = async (hallo = {}, kopf = {}) => { const ws = new WebSocket(U, { origin: 'http://localhost:8120', ...kopf }), p = { ws, l: [], von: (t) => p.l.filter((m) => m.t === t), sende: (m) => ws.send(JSON.stringify(m)) }; ws.on('message', (d) => { const m = JSON.parse(d); p.l.push(m); if (m.t === 'alles') p.z = m.z; if (m.t === 'd' && p.z) for (const [k, w] of Object.entries(m.d)) { const s = k.split('/'), l = s.pop(); let o = p.z; for (const x of s) o = o[x]; if (w === null) delete o[l]; else o[l] = w; } }); ws.on('close', () => { p.zu = true; }); ws.on('error', () => { p.zu = true; }); await bis(() => ws.readyState === 1 || p.zu, 'verbunden'); if (!p.zu && hallo) p.sende({ t: 'hallo', v: VERSION, name: 'Test', farbe: 1, geraet: 'abcdef0123456789', ...hallo }); return p; };

test('Küche eröffnen, beitreten, zusammen starten, Stand bleibt gleich', async () => {
  const a = await verbinde({ name: 'Ada' }); const code = (await bis(() => a.von('raum')[0], 'raum')).code; assert.match(code, /^[A-Z]{4}$/); await bis(() => a.z, 'alles');
  const offen = await (await fetch(H + '/offen', { headers: { origin: 'https://muncler.ch' } })).json(); assert.deepEqual(offen.map((o) => [o.code, o.name, o.koeche]), [[code, 'Ada', 1]]);
  const b = await verbinde({ name: 'Bob\u202e<b>', raum: code }); await bis(() => b.z && Object.keys(b.z.sp).length === 2, 'beide drin'); await bis(() => Object.keys(a.z.sp).length === 2, 'a sieht b'); assert.ok(Object.values(a.z.sp).some((s) => s.name === 'Bob<b>'));
  // In der Lagerhalle: Beide müssen bereit sein, dann zählt es herunter und der Wagen fährt
  assert.equal(a.z.ort, 'lager'); a.sende({ t: 'start' }); await bis(() => Object.keys(b.z.bereit).length === 1, 'b sieht, dass a bereit ist'); assert.equal(b.z.phase, 'warten', 'einer allein fährt nicht los'); b.sende({ t: 'start' }); await bis(() => a.z.ab > 0, 'es zählt herunter');
  await bis(() => b.z.phase === 'abend' && a.z.phase === 'abend', 'Abend läuft', 6000); b.sende({ t: 'ruf', i: 1 }); await bis(() => a.l.some((m) => m.t === 'e' && JSON.stringify(m).includes('"ruf"')), 'Ruf kommt an'); await bis(() => b.von('l').length > 5, 'Lage kommt laufend');
  // Verbindung weg und wieder da: gleicher Platz, gleiche Hand
  const s = b.von('raum')[0].schluessel, id = b.von('alles')[0].id; b.ws.terminate(); await bis(() => a.z.sp[id]?.da === false, 'b ist kurz weg'); const c = await verbinde({ name: 'Bob', raum: code, schluessel: s }); assert.equal((await bis(() => c.von('alles')[0], 'wieder da')).id, id); await bis(() => a.z.sp[id]?.da, 'a sieht b wieder');
  c.ws.close(); await bis(() => !a.z.sp[id], 'nach der Frist ist der Platz frei', 4000); a.ws.close(); await bis(() => !S.raeume.size, 'leere Küche verschwindet', 9000);
  const zeilen = readFileSync(join(ablage, 'events-0.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x)); assert.ok(['server_start', 'join', 'leave'].every((e) => zeilen.some((z) => z.e === e))); assert.ok(!/127\.0\.0\.1|::1/.test(JSON.stringify(zeilen)), 'keine IP-Adressen');
});
test('Höchstens vier Köche, falscher Code, alte Version, fremde Herkunft', async () => {
  const a = await verbinde(); const code = (await bis(() => a.von('raum')[0], 'raum')).code, l = [a]; for (let i = 0; i < 3; i++) { const p = await verbinde({ raum: code, geraet: 'aa00000' + i }); await bis(() => p.z, 'drin'); l.push(p); } const f = await verbinde({ raum: code }); assert.equal((await bis(() => f.von('nein')[0], 'voll')).grund, 'voll');
  const u = await verbinde({ raum: 'ZZZZ' }); assert.equal((await bis(() => u.von('nein')[0], 'unbekannt')).grund, 'unbekannt'); const v = await verbinde({ v: 1 }); assert.equal((await bis(() => v.von('nein')[0], 'version')).grund, 'version'); const x = await verbinde(null, { origin: 'https://example.com' }); assert.ok(x.zu, 'fremde Seiten kommen nicht herein'); for (const p of l) p.ws.close();
});
test('Müll und Dauerfeuer legen den Server nicht lahm', async () => {
  const a = await verbinde(); await bis(() => a.z, 'drin'); for (const m of ['', '{', '[]', 'null', '"x"', '{"t":"tun","z":"__proto__"}', '{"t":"stand","z":"brett1","teile":[[[]]]}', '{"t":1}']) a.ws.send(m); a.ws.send(Buffer.from([1, 2, 3])); for (let i = 0; i < 3000; i++) a.sende({ t: 'o', r: 'k', x: i, z: i, w: 0, g: 1 });
  const b = await verbinde({ name: 'Danach' }); await bis(() => b.z, 'andere können weiter spielen'); const g = await verbinde(null); g.ws.send('x'.repeat(60000)); await bis(() => g.zu, 'zu grosse Nachricht trennt'); assert.equal(await (await fetch(H + '/gesund')).text(), `ok ${VERSION}`, 'daran erkennt das Hochladen, ob Server und Webseite zusammenpassen'); a.ws.close(); b.ws.close();
});
test('Startet der Server neu, geht nichts verloren: Einsatz, Kasse, Geräte und bezahlte Orte sind wieder so, wie sie zuletzt waren', async () => {
  globalThis.WebSocket = WebSocket; const start = (port) => starte({ port, lokal: true, log() {} }); let s = await start(0); const { port } = s, alle = [];
  const rein = async (name, mehr) => { const p = { stand: new Stand(), weg: 0 }; p.netz = new Zusammen(p.stand, `ws://127.0.0.1:${port}/kueche`, { name, stufe: 2, abend: 5, kueche: { kasse: 900, besitz: ['wecker'], wagen: ['wecker'], bezahlt: [] }, ...mehr }, { raum: (m) => { p.code = m.code; }, weg: () => { p.weg++; } }); alle.push(p); await bis(() => p.code && p.stand.z, `${name} ist drin`); return p; };
  const a = await rein('Ada'), b = await rein('Bruno', { stufe: 1, abend: 1, raum: a.code, kueche: { kasse: 5, besitz: [], wagen: [], bezahlt: ['mensa'] } }), kueche = () => s.raeume.get(a.code).kueche, wohin = (z) => [z.ziel, z.stufe, z.abend, z.kasse, z.bezahlt.join(), z.besitz.join()];
  const neuStart = async () => { const da = [a.weg, b.weg]; await s.zu(); await bis(() => a.weg > da[0] && b.weg > da[1], 'beide merken es'); s = await start(port); await bis(() => s.raeume.get(a.code)?.da.length === 2 && [a, b].every((p) => p.stand.z.phase === 'warten' && p.netz.ws.readyState === 1), 'beide sind wieder da', 9000); await new Promise((r) => setTimeout(r, 150)); };
  try {
    assert.deepEqual(wohin(kueche().z), ['ausfahrt', 2, 5, 900, 'ausfahrt', 'wecker'], 'die fünfte Schicht am selben Ort');
    // In der Halle: Bruno zahlt aus Adas Kasse, Ada kauft etwas
    b.netz.sende({ t: 'anzahlen', ort: 'chilbi' }); a.netz.sende({ t: 'kaufen', was: 'spender' }); const rest = 900 - ANZAHLUNG.chilbi - GERAETE.spender.preis; await bis(() => [a, b].every((p) => p.stand.z.kasse === rest), 'bezahlt und gekauft'); await neuStart();
    for (const z of [kueche().z, a.stand.z, b.stand.z]) assert.deepEqual(wohin(z), ['chilbi', ersteStufe('chilbi'), 1, rest, 'ausfahrt,chilbi', 'wecker,spender'], 'was in dieser Küche galt, nicht was jemand beim Aufmachen in der Tasche hatte');
    // Bei der Zeitung: Das Geld der Schicht ist schon in der Kasse, und es geht mit dem nächsten Abend weiter
    { const k = kueche(); k.z.kasse = 10; k.umziehen('chilbi'); k.anfangen(); k.z.geld = 50; k.beenden(false); await bis(() => [a, b].every((p) => p.stand.z.phase === 'ende' && p.stand.z.kasse === 60), 'beide lesen die Zeitung'); await neuStart(); assert.deepEqual(wohin(kueche().z).slice(0, 4), ['chilbi', ersteStufe('chilbi') + 1, 2, 60]); }
    // Mitten in der Schicht: Die Einnahmen von heute sind weg, der Abend beginnt noch einmal
    { const k = kueche(); k.umziehen('chilbi'); k.anfangen(); k.z.geld = 70; k.neu('geld'); await bis(() => [a, b].every((p) => p.stand.z.phase === 'abend' && p.stand.z.geld === 70), 'die Schicht läuft'); await neuStart(); assert.deepEqual(wohin(kueche().z).slice(0, 4), ['chilbi', ersteStufe('chilbi') + 1, 2, 60]); }
    // Auch ein Versuch mit einem langen Namen kommt wieder
    const lang = Object.keys(ORTE).filter((id) => ORTE[id].probe).sort((x, y) => y.length - x.length)[0]; if (lang) { a.netz.sende({ t: 'ziel', ort: lang, abend: 1 }); await bis(() => b.stand.z.ziel === lang, 'der Versuch ist gewählt'); await neuStart(); assert.deepEqual([kueche().z.ziel, kueche().z.stufe], [lang, 0]); }
  } finally { for (const p of alle) p.netz.ende(); await s.zu(); }
});
test.after(() => S.zu());
