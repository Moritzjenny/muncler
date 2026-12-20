// Die Statistik auf dem Server (Python): Testbesuche zählen nicht, alles andere schon.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const PY = 'import sys, json; sys.path.insert(0, "server"); import stats; c = stats.prepare(); stats.ingest_file(c, stats.os.path.join(stats.DIR, "events-1.jsonl")); print(json.dumps(stats.summary()))';

test('Testbesuche zählen nicht, echte Köche und ihre Überraschungen schon', (t) => {
  if (spawnSync('python3', ['--version']).status !== 0) return t.skip('kein Python da');
  const dir = mkdtempSync(join(tmpdir(), 'muncler-')), alt = Date.UTC(2026, 11, 20, 16) / 1000, neu = alt + 86400 * 3, leute = (raum, t0, ...namen) => namen.map((name, i) => ({ t: t0, e: 'join', sid: raum + i, pid: 'g' + name, name, raum, platform: 'handy', version: 13 })), ende = (raum, t0, motto) => ({ t: t0 + 400, e: 'abendEnde', raum, abend: 3, sterne: 9, geld: 500, bedient: 8, gegangen: 1, vertuscht: 2, erfuellt: 1, motto });
  const zeilen = [{ t: alt - 99, e: 'join', sid: 'x', pid: 'alt', name: 'Altes Spiel', raum: 'ALT' }, { t: alt, e: 'server_start', version: 13 },
    ...leute('AAAA', alt, 'Ada', 'Bruno'), { t: alt + 9, e: 'feuer', raum: 'AAAA' }, ende('AAAA', alt, 'mond'),                     // frühere Tests, nur an diesem Tag
    ...leute('BBBB', neu, 'Test 1', 'Test 2'), { t: neu + 9, e: 'feuer', raum: 'BBBB' }, ende('BBBB', neu, 'zug'), { t: neu, e: 'allein', name: 'Test 7', pid: 'gT', abend: 2 },
    ...leute('CCCC', neu, 'Ada', 'Testina'), { t: neu + 9, e: 'feuer', raum: 'CCCC' }, ende('CCCC', neu, 'mond+seife'), { ...ende('CCCC', neu + 500, ''), sterne: 10 }, { ...ende('CCCC', neu + 900), motto: undefined },
    { t: neu, e: 'allein', name: 'Chef', pid: 'gC', abend: 2 }, { t: neu + 300, e: 'alleinEnde', name: 'Chef', pid: 'gC', abend: 2, sterne: 8, geld: 300, bedient: 5, vertuscht: 0, motto: 'seife' }];
  writeFileSync(join(dir, 'events-1.jsonl'), zeilen.map((x) => JSON.stringify(x)).join('\n') + '\n');
  const p = spawnSync('python3', ['-c', PY], { env: { ...process.env, MUNCLER_STATS: dir, PYTHONDONTWRITEBYTECODE: '1' }, encoding: 'utf8' }); rmSync(dir, { recursive: true, force: true }); assert.equal(p.status, 0, p.stderr); const d = JSON.parse(p.stdout);
  assert.deepEqual(d.players.map((x) => x.name).sort(), ['Ada', 'Chef', 'Testina']); assert.equal(d.totals.fires, 1); assert.equal(d.totals.evenings, 4); assert.equal(d.totals.solo, 1);
  assert.deepEqual(Object.fromEntries(d.mottos.map((m) => [m.motto, [m.n, m.sterne]])), { seife: [2, 17], mond: [1, 9], normal: [1, 10] }); assert.equal(d.evenings.find((x) => x.motto === 'mond+seife').erfuellt, 1);
});
