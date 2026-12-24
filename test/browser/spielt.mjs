// Probe im Browser: Lädt die frisch gebaute Seite (build/web) wirklich, und kann man damit spielen? Einmal allein (wer neu ist,
// beginnt am ersten Ort der Laufbahn), einmal zu zweit mit Code über den gepackten Spielserver (build/server), so wie er hochgeladen
// wird: Dort lädt die Gastgeberin ins Finale ein, und wer dazukommt, muss erst dorthin umziehen. Jede Schicht fängt in der Lagerhalle an.
// Läuft unsichtbar und stumm.
//   npm run bau && npm run probe
//   PROBE_OHNE_GRAFIKKARTE=1 npm run probe     rechnet das Bild wie auf GitHub ohne Grafikkarte (langsam): so lässt sich nachstellen, was nur dort rot wird
// Braucht einen Browser von Playwright (einmalig: npx playwright-core install chromium).
// Läuft vor jedem Hochladen (scripts/pruefen.sh) und bei jedem Push auf GitHub (.github/workflows/pruefen.yml).
import { createServer } from 'node:http';
import { createServer as freierPort } from 'node:net';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname, resolve, dirname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { ANZAHLUNG, VERSION } from '../../src/gemeinsam/daten.js';
import { orteBis } from '../../src/gemeinsam/anzahlung.js';
import { LEITER, FINALE, regeln, datenVon } from '../../src/gemeinsam/orte/index.js';
import { MUSTER } from '../../src/gemeinsam/bau.js';
import { PROBEN } from '../../src/gemeinsam/proben/index.js';
import { inDerHalle, losfahren } from './halle.mjs';
import { teller } from '../hilfe/teller.mjs';

const W = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), WEB = join(W, 'build/web'), PAKET = join(W, 'build/server/muncler-server.mjs');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
const warte = (ms) => new Promise((f) => setTimeout(f, ms)), fehler = [], aufraeumen = [], ERSTER = LEITER.find((o) => o.gebaut), FINALE_AB = LEITER.slice(0, -1).reduce((s, o) => s + o.abende, 0) + 1, ALLE = LEITER.map((o, i) => [o, LEITER.slice(0, i).reduce((s, x) => s + x.abende, 0) + 1]).filter(([o]) => o.gebaut);
const gut = (text) => console.log('  ✓ ' + text), pruefe = (ok, text) => { if (!ok) throw new Error(text); gut(text); };
/** Wartet auf etwas im Browser, gibt aber sofort auf, wenn die Seite inzwischen einen Fehler gemeldet hat */
const bis = (v, was) => { let i; return Promise.race([v, new Promise((_, nein) => { i = setInterval(() => { if (fehler.length) nein(new Error('Fehler auf der Seite')); }, 200); })]).catch((e) => { throw new Error(`${was}: ${e.message.split('\n')[0]}`); }).finally(() => clearInterval(i)); };
if (!existsSync(join(WEB, 'index.html')) || !existsSync(PAKET)) { console.error('Zuerst «npm run bau» ausführen: build/web oder build/server fehlt.'); process.exit(2); }
const frist = setTimeout(() => { console.error('Die Probe hängt (länger als fünfundzwanzig Minuten).'); process.exit(1); }, 1500000); frist.unref();      // Auf GitHub dauert sie je nach Rechner 9 bis 15 Minuten: acht Orte und fünf Versuche zu je rund 40 s, dann noch zu zweit

/** Der gepackte Server, gestartet wie auf dem richtigen Server (systemd setzt nur MUNCLER_PORT): Er muss «ok <Version>» sagen */
async function paketStartet() {
  const port = await new Promise((f) => { const s = freierPort().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => f(p)); }); });
  const k = spawn(process.execPath, [PAKET], { env: { ...process.env, MUNCLER_PORT: String(port), MUNCLER_STATS: '' }, stdio: ['ignore', 'ignore', 'pipe'] }); let laut = ''; k.stderr.on('data', (d) => (laut += d)); aufraeumen.push(() => k.kill());
  let antwort = ''; for (let i = 0; i < 50 && !antwort && k.exitCode === null; i++) { await warte(200); try { antwort = await (await fetch(`http://127.0.0.1:${port}/kueche/gesund`)).text(); } catch { /* noch nicht da */ } }
  k.kill(); pruefe(antwort === `ok ${VERSION}`, `Der gepackte Spielserver startet und sagt «ok ${VERSION}»` + (antwort === `ok ${VERSION}` ? '' : ` (Antwort: «${antwort}» ${laut.slice(0, 400)})`));
}

/** Seite und Spielserver auf zwei Ports nebeneinander: Die Seite sucht den Spielserver lokal auf ihrem Port + 1. dienst: der Spielserver, um mitten hineinzugreifen */
let dienst = null;
async function bedienen() {
  const { starte } = await import(pathToFileURL(PAKET).href);
  for (let n = 0; n < 12; n++) {
    const S = await starte({ port: 0, lokal: true, log() {} });
    const http = createServer(async (q, a) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\.])+/, '') || 'index.html'; try { const d = await readFile(join(WEB, p)); a.writeHead(200, { 'Content-Type': TYP[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); a.end(d); } catch { a.writeHead(404); a.end('gibt es nicht'); } });
    const frei = await new Promise((f) => { http.once('error', () => f(false)); http.listen(S.port - 1, '127.0.0.1', () => f(true)); });
    if (frei) { dienst = S; aufraeumen.push(() => S.zu(), () => new Promise((f) => { http.close(() => f()); http.closeAllConnections?.(); })); return `http://127.0.0.1:${S.port - 1}/`; }
    await S.zu();
  }
  throw new Error('Keine zwei freien Ports nebeneinander gefunden.');
}

async function seite(browser, name, adresse, mehr = {}) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await k.addInitScript(([n, mehr]) => { for (const [a, x] of Object.entries({ 'mc.gelesen': true, 'mc.name': n, 'mc.farbe': n === 'Ada' ? 2 : 1, ...mehr })) if (localStorage.getItem(a) === null) localStorage.setItem(a, JSON.stringify(x)); const fangen = Element.prototype.requestPointerLock; globalThis.gefangen = 0; Element.prototype.requestPointerLock = function (...r) { globalThis.gefangen++; return fangen?.apply(this, r); }; }, [name, mehr]);      // gefangen: Wie oft das Spiel die Maus einfangen wollte. Der unsichtbare Browser lehnt es ab, darum zählt der Versuch
  const p = await k.newPage(); p.on('pageerror', (e) => fehler.push(`${name}: ${e.message} ${(e.stack || '').split('\n').slice(1, 3).join(' | ')}`)); p.on('console', (m) => { if (m.type() === 'error') fehler.push(`${name} (Konsole): ${m.text().slice(0, 300)}`); });
  await p.goto(adresse); await bis(p.waitForFunction(() => !document.body.classList.contains('laedt'), null, { timeout: 90000 }), `${name}: Die Seite lädt nicht`); return p;
}
const imAbend = (p) => bis(p.waitForFunction(() => globalThis.M?.stand?.z?.phase === 'abend' && M.stand.selbst && M.welt.planOrt === M.stand.z.ort, null, { timeout: 60000 }), 'Der Abend beginnt nicht');
const halle = (p) => bis(inDerHalle(p, 60000), 'Die Lagerhalle erscheint nicht');
const lage = (p) => p.evaluate(() => ({ t: M.stand.z.t, bilder: M.welt.r.info.render.frame, ich: M.stand.selbst.id, ort: M.stand.z.ort, bild: M.welt.planOrt }));
/** Ist der Raum, in dem man steht, ganz zu sehen? Von draussen durch die Durchreiche gesehen wird die gebackene Küche ausgeblendet (hineinAn in welt.js), und das darf nirgends hängen bleiben */
const raumDa = (p) => p.evaluate(() => { const w = M.welt, B = w.bauten[w.ort] || {}, r = w.raum; return !!w.raeume[r].visible && [B[r], B['ich' + r]].every((m) => !!m && [m, ...m.userData.dazu].every((x) => x.parent === w.raeume[r] && (x.layers.mask & 1) === 1)); });
/** Stellt die eigene Figur vor den Tellerstapel und nimmt mit der echten Taste einen Teller. Vor jedem Versuch neu hinstellen und ausrichten:
 *  Wo der Browser die Maus einfängt (Linux), kann eine Mausbewegung den Blick inzwischen verdreht haben. Gibt true zurück, sonst, woran es lag */
async function tellerNehmen(p) {
  const hin = () => p.evaluate(() => { const k = document.getElementById('klickhin'); if (k) k.style.display = 'none'; const o = M.ortVon(M.stand.z, 'teller'); let best = null; for (let d = 0.35; d < 1.2; d += 0.1) for (let a = 0; a < 6.28; a += 0.26) { const x = o.x + Math.sin(a) * d, z = o.z + Math.cos(a) * d, q = { x, z }; M.freihalten(o.raum, q); const w = Math.hypot(q.x - x, q.z - z) * 5 + d; if (!best || w < best.w) best = { ...q, w }; } M.ich.x = best.x; M.ich.z = best.z; M.ich.vx = M.ich.vz = 0; M.ich.w = M.ich.blick = Math.atan2(o.x - best.x, o.z - best.z); M.ich.neig = -0.3; });
  // Erst drücken, wenn das Spiel wirklich den Tellerstapel anpeilt: Wo das Bild langsam gerechnet wird (GitHub), gilt sonst noch das Ziel vom Platz davor,
  // und an der Raststätte ist das die Zitronenschale. Wer die Hand schon voll hat, bekommt keinen Teller mehr
  for (let i = 0; i < 6; i++) { await hin(); await warte(400); await hin(); if (!(await p.waitForFunction(() => M.ziel?.id === 'teller', null, { timeout: 5000 }).then(() => true, () => false))) continue; await p.keyboard.press('KeyE', { delay: 70 }); if (await p.waitForFunction(() => M.stand.selbst?.hand?.art === 'teller', null, { timeout: 3000 }).then(() => true, () => false)) return true; }
  return p.evaluate(() => { const r = (x) => Math.round(x * 100) / 100, f = document.getElementById('fenster'); return JSON.stringify({ ziel: M.ziel?.id ?? null, aktionen: M.ziel?.aktionen.map((a) => a.a), fenster: f && !f.hidden ? f.textContent.replace(/\s+/g, ' ').slice(0, 60) : null, mausGefangen: !!document.pointerLockElement, fokus: document.hasFocus(), ichSicht: M.welt.ichSicht, raum: M.ich.raum, x: r(M.ich.x), z: r(M.ich.z), w: r(M.ich.w), blick: r(M.ich.blick), hand: M.stand.selbst?.hand?.art ?? null, mini: !!M.mini, phase: M.stand.z.phase, pause: !!M.netz?.pause, t: r(M.stand.z.t) }); });
}

/** Feilschen, bis der Gast umfällt, ihn wecken, und weiter geht es: Zettel, sinkender Preis, Album und kleines Bild haben je ihren eigenen Teil im Bild, und jeder davon könnte einen Fehler werfen.
 *  Der Teller kommt fertig aus der Hand, sonst dauerte es zu lange. Gibt true zurück, sonst, woran es lag */
async function feilschen(p) {
  const T = { ...teller('portion'), sauce: [[0, 60, 0, 40], [40, 55, 20, 34], [-40, 55, -20, 34]] }, da = (f, was) => bis(p.waitForFunction(f, null, { timeout: 60000 }), 'Feilschen: ' + was), feil = "Object.values(M.netz.kueche.z.gaeste).find((q) => q.probe)?.feil";
  await p.evaluate(() => { const K = M.netz.kueche; for (let i = 0; i < 1200 && !Object.values(K.z.gaeste).some((g) => g.zustand === 'wartet' && !g.feil); i++) K.schritt(0.05); });      // nicht warten, bis er gegangen ist: Wo ohne Grafikkarte gezeichnet wird (GitHub), steht die Küche fast still
  await da(() => Object.values(M.netz.kueche.z.gaeste).some((g) => g.zustand === 'wartet' && !g.feil), 'Es kommt kein Gast');
  await p.evaluate((T) => { const K = M.netz.kueche, z = K.z, s = z.sp.ich, g = Object.values(z.gaeste).find((q) => q.zustand === 'wartet' && !q.feil), st = M.STATIONEN[g.platz]; K.plan.gast = 1e9; K.r = () => 0.5; g.probe = true; g.gericht = 'portion'; delete g.wunsch; Object.assign(M.ich, { raum: 'k', x: st.x - 0.8, z: st.z, w: Math.PI / 2, blick: Math.PI / 2, neig: 0 }); Object.assign(s, { raum: 'k', x: st.x - 0.8, z: st.z, hand: T }); K.neu('sp/ich'); K.servieren(g, s); Object.assign(g.feil, { nerven: 1, schreck: 99, am: z.t + 99, dauer: 99 }); K.neu('gaeste/' + g.id); }, T);
  await da(() => !!document.querySelector('.feil-zettel'), 'Kein Preiszettel'); const tun = (a) => p.evaluate((a) => { const K = M.netz.kueche, g = Object.values(K.z.gaeste).find((q) => q.probe); K.befehl('ich', { t: 'tun', z: g.platz, a }); }, a);
  await tun('klack'); await da(`!!(${feil})?.liegt && !!document.querySelector('.feil-liegt')`, 'Er fällt nicht um'); await p.evaluate(() => { const K = M.netz.kueche, g = Object.values(K.z.gaeste).find((q) => q.probe); g.feil.liegt = K.z.t + 5; }); await tun('wecken');
  await da(`!!(${feil}) && !(${feil}).liegt && !(${feil}).auf && !!document.querySelector('.feil-zettel') && !document.querySelector('.feil-liegt')`, 'Er steht nicht wieder da'); return p.evaluate(() => M.welt.kundschaft && Object.values(M.netz.kueche.z.gaeste).find((q) => q.probe).feil.um === 1);
}

/** Zahlt mit dem goldenen Knopf links oben den nächsten Ort an: Die Tafel geht auf, der Stempel knallt auf die Karte, der nächste Einsatz ist dort, und der Browser merkt es sich */
async function anzahlen(p, o) {
  const lies = () => p.evaluate((id) => ({ ziel: M.stand.z.ziel, abend: M.stand.z.abend, kasse: M.stand.z.kasse, bezahlt: M.stand.z.bezahlt.includes(id), gemerkt: (JSON.parse(localStorage.getItem('mc.bezahlt')) || []).includes(id), zettel: !!document.querySelector(`.post[data-ort="${id}"] .az-zettel button`) }), o.id), vor = await lies();
  pruefe(!vor.bezahlt && !vor.gemerkt && vor.ziel === ERSTER.id, `${o.name}: Wer neu ist, hat sie noch nicht bezahlt und kocht am ersten Ort`);
  // Das Geld reicht gleich noch einmal, und die Taste B zahlt den nächsten Ort: Wer sie im Eifer zweimal drückt, zahlt trotzdem nur einen. Der zweite Druck kommt im selben Augenblick wie der Stempel. Nicht erst
  // im nächsten Bild: Auf GitHub dauert eines auch einmal drei Sekunden. Darum zählt die Ruhe nach dem Zahlen die gesehenen Bilder und nicht die Uhr (RUHE in halle.js)
  await p.evaluate((id) => { window.nochmalB = false; const w = new MutationObserver(() => { if (!document.querySelector(`.post[data-ort="${id}"] .az-stempel`)) return; w.disconnect(); for (const art of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(art, { code: 'KeyB', key: 'b', bubbles: true })); window.nochmalB = true; }); w.observe(document.body, { childList: true, subtree: true }); }, o.id); await bis(p.click('#einsatz .az-zahlen', { timeout: 15000 }), `${o.name}: Der goldene Knopf zum Anzahlen fehlt`);
  await bis(p.waitForFunction((id) => window.nochmalB && M.stand.z.bezahlt.includes(id), o.id, { timeout: 15000 }), `${o.name}: Nach dem Zahlen kein Stempel an der Einsatztafel`); await warte(400); const nach = await lies(), gut = nach.ziel === o.id && nach.abend === 1 && nach.gemerkt && nach.kasse === vor.kasse - ANZAHLUNG[o.id];
  pruefe(gut, `${o.name}: Angezahlt mit ${ANZAHLUNG[o.id]} Franken aus der Kasse, der nächste Einsatz ist dort` + (gut ? '' : ' ' + JSON.stringify(nach)));
  await warte(900); const dann = { ...await lies(), kasse: await p.evaluate(() => M.netz.kueche.z.kasse) }; pruefe(dann.kasse === nach.kasse && dann.ziel === o.id,      // die Kasse in der Küche selbst: Was man davon sieht, kommt erst mit dem nächsten Bild
    `${o.name}: Ein zweiter Druck auf B gleich danach zahlt nicht noch einen Ort` + (dann.kasse === nach.kasse ? '' : ' ' + JSON.stringify(dann))); await p.evaluate(() => { const K = M.netz.kueche; K.z.kasse = 41; K.neu('kasse'); });      // danach ist die Kasse fast leer
}

try {
  console.log(`Probe im Browser (Version ${VERSION})`);
  await paketStartet();
  const adresse = await bedienen();
  const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' && !process.env.PROBE_OHNE_GRAFIKKARTE ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] }).catch((e) => { console.error('Kein Browser für die Probe: npx playwright-core install chromium\n' + e.message.split('\n')[0]); process.exit(2); });
  aufraeumen.push(() => browser.close());

  // Allein: Die Seite lädt, der Abend beginnt, die Zeit läuft, es wird gezeichnet, und eine Taste bewirkt etwas
  const a = await seite(browser, 'Chef', adresse); gut('Die Seite lädt');
  await bis(a.waitForFunction((id) => !!M.welt.bauten[id]?.ichk, ERSTER.id, { timeout: 90000 }), 'Im Menü lädt die erste Küche nicht');      // wie jemand, der zuerst das Menü liest: Dann ist die Küche schon da, wenn das Titelbild geht
  await a.click('#k-allein'); await halle(a); gut('Allein: Zuerst steht man in der Lagerhalle'); await losfahren(a); await imAbend(a); const vor = await lage(a); pruefe(vor.ort === ERSTER.id && vor.bild === ERSTER.id, `Allein: Der Abend beginnt am ersten Ort der Laufbahn («${ERSTER.name}»)` + (vor.ort === ERSTER.id && vor.bild === ERSTER.id ? '' : ` Regeln: ${vor.ort}, Bild: ${vor.bild}`));
  pruefe(await raumDa(a), 'Allein: Die Küche ist ganz zu sehen, auch wenn man vorher lange im Menü war');
  let nahm = await tellerNehmen(a); pruefe(nahm === true, 'Allein: Mit der Taste E einen Teller vom Stapel genommen' + (nahm === true ? '' : ' ' + nahm));
  pruefe(await a.evaluate(() => M.ton.lautsprecher?.gain.value === 0), 'Allein: Von einem Testskript gespielt, bleibt der Lautsprecher stumm');
  // Nicht eine feste Frist abwarten: Wo das Bild ohne Grafikkarte gerechnet wird (GitHub), dauern die ersten Bilder lange, und die Spielzeit läuft nur mit den Bildern
  const laeuft = await a.waitForFunction(([t, n]) => M.stand.z.t > t + 0.5 && M.welt.r.info.render.frame > n + 6, [vor.t, vor.bilder], { timeout: 30000 }).then(() => true, () => false), nach = await lage(a); pruefe(laeuft, `Allein: Die Zeit läuft und es wird gezeichnet (${(nach.t - vor.t).toFixed(1)} s, ${nach.bilder - vor.bilder} Bilder)`);
  // Jedes Raumprogramm muss sich in beiden Fassungen übersetzen lassen: mit Relief und schlicht (für langsame Geräte). Sonst fiele ein Fehler in der schlichten erst dem auf, dessen Bild dann schwarz bleibt
  const kaputt = await a.evaluate((muster) => {
    const w = M.welt, s = w.stoff.k, gl = w.r.getContext(), f = w.schattenfang, buehne = new w.szene.constructor(), alle = [];
    for (const fein of [0, 1]) for (const q of [...muster.map((n) => s.fuer(n, true)), s.bild('moebel', true)]) { const m = q.clone(); m.defines = { ...q.defines, FEIN: fein, SONNE: fein }; buehne.add(new f.constructor(f.geometry, m)); alle.push([m, `Muster ${m.defines.MUSTER}${fein ? '' : ' schlicht'}`]); }
    w.r.compile(buehne, w.kamera); const aus = alle.filter(([m]) => !gl.getProgramParameter(w.r.properties.get(m).currentProgram.program, gl.LINK_STATUS)).map((x) => x[1]); for (const [m] of alle) m.dispose(); return aus;
  }, Object.values(MUSTER)); pruefe(!kaputt.length, `Jedes Raumprogramm lässt sich übersetzen, mit Relief und schlicht${kaputt.length ? ': nicht ' + kaputt.join(', ') : ''}`);
  pruefe(await feilschen(a) && !fehler.length, 'Allein: Mit dem ersten Gast gefeilscht, bis er umfiel, ihn geweckt, und er feilscht weiter');
  // Zurück ins Menü: Das Titelbild spielt im Finale, dorthin muss das Bild vom ersten Ort zurückwechseln
  // Ist die Maus eingefangen (Linux), kommt kein Klick beim Menüknopf an: Dann gibt man sie frei wie mit Escape, und das Spiel macht das Menü selbst auf
  const verlassen = a.locator('#fenster button:has-text("Küche verlassen")'), warFrei = await a.evaluate(() => { if (!document.pointerLockElement) return true; document.exitPointerLock(); return false; });
  if (warFrei) await a.click('#menueknopf'); if (!(await verlassen.waitFor({ timeout: 8000 }).then(() => true, () => false))) await a.evaluate(() => document.getElementById('menueknopf').click());
  await verlassen.click(); const zurueck = await a.waitForFunction((f) => document.body.classList.contains('titel') && M.welt.ort === f && M.welt.titel && M.welt.gaeste.size >= 3, ERSTER.id, { timeout: 30000 }).then(() => true, () => false); pruefe(zurueck, 'Allein: Über das Menü zurück zum Titelbild (es spielt am ersten Ort der Laufbahn, mit Gästen)');
  pruefe(!fehler.length, 'Allein: keine Fehler auf der Seite'); await a.context().close();
  // Jeder gebaute Ort für sich: mit gewählter Stufe allein hinein. Seine Räume werden erst jetzt geladen; die Zeit muss laufen, es muss gezeichnet werden,
  // und am Schluss muss die Zeitung erscheinen (sie ist das Einzige, was aus dem Ende einer Schicht wieder hinausführt), auch mit einem Sonderwunsch im Album.
  // Ohne Grafikkarte (GitHub) dauert das: Die Zeitung zeichnet Teller und Geräte, und jedes neue Material wird dort langsam übersetzt. Der Lauf zu 54dbac2 riss
  // in der Mensa die Frist von 20 Sekunden. Darum 60, und wenn es doch nicht klappt, steht dabei, wie weit die Seite kam
  // An den zweiten Ort kommt die Probe wie ein Mensch: Sie fängt vorne an und zahlt ihn an. Alle andern sind Spielstände aus der Zeit vor den Anzahlungen: Was dort schon erspielt war, gilt als bezahlt
  for (const [o, ab] of [...ALLE, ...PROBEN.map((o) => [o, 1])]) {      // auch jeden Versuch aus der Versuchsküche: Den wählt man an der Einsatztafel
    const zahlt = o === ALLE[1][0], p = await seite(browser, 'Bruno', adresse, zahlt ? { 'mc.stufe': 1, 'mc.stufeWahl': 1, 'mc.kasse': ANZAHLUNG[o.id] + ANZAHLUNG[ALLE[2][0].id] + 41 } : { 'mc.stufe': ab, 'mc.stufeWahl': ab, ...(o.probe ? { 'mc.kasse': ANZAHLUNG[ALLE[1][0].id] + 41 } : {}) }); await p.click('#k-allein'); await halle(p);
    if (zahlt) await anzahlen(p, o); else { const b = await p.evaluate(() => M.stand.z.bezahlt); if (b.join() !== orteBis(ab).join()) throw new Error(`${o.name}: Ein alter Spielstand auf Stufe ${ab} hat nicht alles bis hierher bezahlt, sondern ${b.join(', ')}`); }
    if (o.probe) { await p.evaluate((id) => M.netz.sende({ t: 'ziel', ort: id, abend: 1 }), o.id); await bis(p.waitForFunction((id) => M.stand.z.ziel === id, o.id, { timeout: 15000 }), `${o.name}: Der Versuch lässt sich nicht wählen`); await bis(p.waitForFunction(() => !!document.querySelector('#einsatz .az-spart') && !document.querySelector('#einsatz .az-zahlen'), null, { timeout: 15000 }), `${o.name}: Vor einem Versuch drängt der goldene Knopf zum Weiterziehen`); } await losfahren(p); await imAbend(p); const v = await lage(p), dort = v.ort === o.id && v.bild === o.id; pruefe(dort, `${o.name}: Der Einsatz beginnt dort, wenn man ${o.probe ? 'den Versuch' : 'die Stufe ' + ab} wählt` + (dort ? '' : ` Regeln: ${v.ort}, Bild: ${v.bild}`));
    const geht = await p.waitForFunction(([t, n]) => M.stand.z.t > t + 0.5 && M.welt.r.info.render.frame > n + 6, [v.t, v.bilder], { timeout: 30000 }).then(() => true, () => false); pruefe(geht, `${o.name}: Die Zeit läuft und es wird gezeichnet`);
    const wunsch = regeln(o.id).wuensche ? Object.keys(datenVon(o.id).WUENSCHE).at(-1) : null; const titel = Object.keys(datenVon(o.id).TITEL); await p.evaluate(([w, titel]) => { const K = M.netz.kueche; K.titel = () => titel.map((id, i) => ({ von: 'ich', name: 'Probe', farbe: i % 4, id, n: 3 })); if (K.z.karte[0]) K.album.push({ teller: { art: 'teller', teile: [], sauce: [], salz: 0, gruen: [] }, gericht: K.z.karte[0], gast: 'Probe', note: 4, makel: [], wunsch: w, erfuellt: true }); K.beenden(false); }, [wunsch, titel]);
    const zeitung = await bis(p.waitForFunction(() => { const f = document.getElementById('fenster'); return f && !f.hidden && !!f.querySelector('.zeitung'); }, null, { timeout: 60000 }), `${o.name}: Die Zeitung erscheint nicht`).then(() => true, async (e) => { throw new Error(e.message + ' ' + (await p.evaluate(() => JSON.stringify({ phase: M.stand.z.phase, ende: !!M.stand.z.ende, fenster: !document.getElementById('fenster').hidden, inhalt: document.getElementById('fenster').textContent.slice(0, 80), bilder: M.welt.r.info.render.frame, t: Math.round(M.stand.z.t) })).catch(() => '(die Seite antwortet nicht)')) + (fehler.length ? ' Fehler auf der Seite: ' + fehler.slice(-3).join(' | ') : ' (keine Fehler auf der Seite)')); }); pruefe(zeitung, `${o.name}: Am Schluss erscheint die Zeitung` + (wunsch ? ` (mit dem Wunsch «${datenVon(o.id).WUENSCHE[wunsch].kurz}» im Album)` : ''));
    const steht = await p.evaluate(() => document.querySelectorAll('.zeitung .titelliste > div').length); pruefe(steht === titel.length, `${o.name}: Jeder Titel, den es hier gibt, steht in der Zeitung (${steht} von ${titel.length})`);      // bis Version 21 ging sie im Ochsen, in der Hütte und im Zug bei deren eigenen Titeln nicht auf
    if (zahlt) { const t = await p.evaluate(() => document.querySelector('.zeitung .az-kasse')?.textContent || ''), Z = ALLE[2][0]; pruefe(t.includes(Z.name) && t.includes('In der Kasse'), `${o.name}: Die Zeitung rechnet vor, was bis «${Z.name}» noch fehlt` + (t.includes(Z.name) ? '' : `: «${t}»`)); }
    pruefe(!fehler.length, `${o.name}: keine Fehler auf der Seite`); await p.context().close();
  }

  const GEDULD = 60000;      // zwei Seiten auf einmal, auf GitHub ohne Grafikkarte: Dort dauert ein Bild auch einmal eine Sekunde
  // Zu zweit: Küche aufmachen, mit dem Einladungslink dazukommen, Türen auf, und was die eine tut, sieht der andere
  const b = await seite(browser, 'Bruno', adresse, { 'mc.stufe': FINALE_AB, 'mc.stufeWahl': FINALE_AB }); await b.click('#k-zusammen'); await halle(b); await b.waitForSelector('#team .einladen b', { timeout: GEDULD }); const code = (await b.textContent('#team .einladen b')).trim();
  pruefe(/^[A-Z]{4}$/.test(code), `Zu zweit: Küche mit Code ${code} geöffnet`);
  const c = await seite(browser, 'Ada', adresse + '#' + code); await c.click('#k-zusammen'); await halle(c);
  await b.waitForFunction(() => Object.values(M.stand.z.sp).filter((s) => s.da).length === 2, null, { timeout: GEDULD }); gut('Zu zweit: Die zweite Person ist über den Link dazugekommen');
  { await warte(500); const vorher = await b.evaluate(() => [M.welt.ichSicht, document.pointerLockElement === null, gefangen]); await b.mouse.click(640, 560); await warte(200); const danach = await b.evaluate(() => gefangen), frei = vorher[0] && vorher[1] && !vorher[2] && danach > 0; pruefe(frei, 'Zu zweit: In der Halle bleibt die Maus frei, bis jemand ins Bild klickt' + (frei ? '' : ' ' + JSON.stringify([...vorher, danach]))); }
  // Bruno drückt den Knopf, Ada steigt ein: Dann sind beide bereit, und der Wagen fährt ab
  await losfahren(b); await b.waitForFunction(() => M.stand.z.bereit[M.stand.selbst.id], null, { timeout: GEDULD }); gut('Zu zweit: Bruno ist bereit, der Wagen wartet auf Ada'); await c.evaluate(() => { M.ich.x = 0; M.ich.z = -4; }); await Promise.all([imAbend(b), imAbend(c)]); const wo = [await lage(b), await lage(c)], imFinale = wo.every((x) => x.ort === FINALE && x.bild === FINALE); pruefe(imFinale, 'Zu zweit: Der Abend beginnt bei beiden im Finale, auch bei Ada, die an einem anderen Ort angefangen hätte' + (imFinale ? '' : ' ' + JSON.stringify(wo.map((x) => [x.ort, x.bild]))));
  // Der Umzug und der Schichtbeginn kommen als zwei Nachrichten: Auch wenn dazwischen ein Bild gezeichnet wird, muss Ada am Schluss dort stehen und dorthin schauen, wo die Regeln sie hinstellen
  { await bis(c.waitForFunction(() => M.ich.raum === 'k', null, { timeout: GEDULD }), 'Ada steht nicht in der Küche'); const blick = () => { const o = M.ortVon(M.stand.z, 'luxus'), w = Math.atan2(o.x - M.ich.x, o.z - M.ich.z); return { leih: M.stand.z.leih.join(), daneben: Math.round(Math.abs(Math.sin((w - M.ich.blick) / 2)) * 100) / 100 }; }, hin = await c.waitForFunction(`(() => { const s = (${blick})(); return !!s.leih && s.daneben < 0.1; })()`, null, { timeout: GEDULD }).then(() => true, () => false);      // Zwischen den beiden Nachrichten kann ein Bild liegen, und auf GitHub dauert eines eine Sekunde. Schaut sie falsch, tut sie das auch später noch
    pruefe(hin, 'Zu zweit: Ada schaut zuerst zum goldenen Wagen, wo das geliehene Gerät steht' + (hin ? '' : ' ' + JSON.stringify(await c.evaluate(blick)))); }
  const ada = (await lage(c)).ich; nahm = await tellerNehmen(c); pruefe(nahm === true, 'Zu zweit: Ada nimmt einen Teller' + (nahm === true ? '' : ' ' + nahm));
  await b.waitForFunction((id) => M.stand.z.sp[id]?.hand?.art === 'teller', ada, { timeout: GEDULD }); gut('Zu zweit: Bruno sieht den Teller in Adas Hand');
  // Ada schneidet, da reisst ihre Verbindung ab. Bis sie wieder da ist, ist die Schicht vorbei, und Bruno hat schon zurück in die Halle geblättert. Dort gibt es kein Schneidebrett: Ihr Minispiel muss trotzdem heil zugehen
  { const r = [...dienst.raeume.values()].find((x) => x.code === code), k = r.kueche, s = k.z.sp[ada]; s.hand = null; s.mini = 'brett1'; k.z.gef.brett1.wer = ada; k.neu('sp/' + ada); k.neu('gef/brett1'); await bis(c.waitForFunction(() => !!M.mini, null, { timeout: GEDULD }), 'Adas Minispiel geht nicht auf');
    [...r.leute.values()].find((x) => x.id === ada).ws.terminate(); k.beenden(false); k.inDieHalle(); await Promise.all([halle(b), halle(c)]); const heil = await c.waitForFunction(() => !M.mini && !document.body.classList.contains('fahrt'), null, { timeout: GEDULD }).then(() => true, () => false); pruefe(heil, 'Zu zweit: Die Verbindung reisst mitten im Minispiel ab, und Ada steht danach trotzdem in der Halle'); }
  pruefe(!fehler.length, 'Keine Fehler auf der Seite');
  console.log('Probe bestanden.');
} catch (e) {
  console.error('\nProbe NICHT bestanden: ' + e.message); for (const f of fehler) console.error('  Fehler auf der Seite: ' + f); process.exitCode = 1;
} finally {
  for (const f of aufraeumen.reverse()) await Promise.resolve().then(f).catch(() => {});
  clearTimeout(frist);
}
