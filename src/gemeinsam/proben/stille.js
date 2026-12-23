// Die Stille: Ein Gast macht die Augen auf, und alle halten mitten in der Bewegung still. Ein paar Sekunden lang sehen alle dasselbe: das, was er sieht.
// Wer eine Taste drückt, zuckt. Beim ersten Zucken wird der Gast stutzig, beim zweiten ist es aus. Rührt sich niemand, und gibt das Bild etwas her, das er noch nicht kennt, hält er es für Kunst.
// Ein Baustein für mehrere Versuche: STILLE_HAKEN zu den Haken legen, stilleLeeren(k) beim Aufräumen, dann stilleBeginnen(k, gast, …). Was man davon sieht und hört, macht src/spiel/proben/stille.js.
const R3 = (x) => Math.round(x * 1000) / 1000;
/** Alle Zeiten in Sekunden */
export const STILLE = {
  lang: [2.9, 3.3], mal: 4,      // so lange dauert die erste, und so lange jede ab der vierten
  zuerst: 0.45, zuletzt: 1,      // am Anfang (die Lider gehen auf) und am Schluss (das Urteil steht fest) zählt kein Zucken
  zweimal: 0.4,                  // so lange nach einem Zucken zählt das nächste nicht: Es ist dieselbe Hand
  darf: 2,                       // beim so vielten Zucken ist es aus
};
export function stilleLeeren(k) { k.z.stille = null; k.stilleN = 0; k.gesehen = []; k.stilleDann = null; }
/** g: wem die Augen aufgehen. ziel: [x, z], wohin er schaut. teller: [x, y, z], worauf zuerst. bild: was tableau(…) dazu sagt. dann(urteil, wer): «kunst», «langweilig» oder «ertappt» */
export function stilleBeginnen(k, g, { ziel, teller = null, bild }, dann) {
  const z = k.z, n = ++k.stilleN, lang = STILLE.lang[0] + (STILLE.lang[1] - STILLE.lang[0]) * Math.min(1, (n - 1) / (STILLE.mal - 1)); k.stilleAb = k.uhr; k.stilleDann = dann;
  z.stille = { g: g.id, n, lang: R3(lang), frei: R3(lang - STILLE.zuletzt), zuck: [], ziel, teller, bild: { titel: bild.titel, dazu: bild.dazu, wer: bild.wer, art: bild.art } }; if (bild.art === 'kunst') k.gesehen.push(bild.key); k.neu('stille'); k.ereignis('stilleAn', { g: g.id, n });      // «stille» ist beim Feilschen der Augenblick, bevor er umfällt
}
function stilleSchritt(k, dt) {
  k.uhr += dt; k.ortUhr += dt; if (k.ortUhr >= 0.075) { k.ortUhr = 0; k.verschicken(); } const S = k.z.stille; if (k.uhr - k.stilleAb >= S.lang) stilleEnde(k, S.bild.art);
}
function stilleEnde(k, urteil, wer) {
  const S = k.z.stille, dann = k.stilleDann; k.z.stille = null; k.stilleDann = null; k.neu('stille'); if (urteil === 'ertappt' && S.bild.art === 'kunst') k.gesehen.pop();      // das Bild hat er nie zu Ende angeschaut
  k.ereignis('stilleAus', { g: S.g, n: S.n, urteil, wer, titel: S.bild.titel, dazu: S.bild.dazu }); dann?.(urteil, wer);
}
function zucken(k, s) {
  const S = k.z.stille, seit = k.uhr - k.stilleAb; if (!s?.da || seit < STILLE.zuerst || seit > S.frei || k.uhr - (s.zuckte ?? -9) < STILLE.zweimal) return; s.zuckte = k.uhr; S.zuck.push(s.id); k.zaehle(s.id, 'zuckt'); k.neu('stille'); k.ereignis('zuck', { wer: s.id, name: s.name, n: S.zuck.length, aus: S.zuck.length >= STILLE.darf });
  if (S.zuck.length >= STILLE.darf) stilleEnde(k, 'ertappt', s.id);
}
export const STILLE_HAKEN = {
  schritt(alt, dt) { if (this.z.stille && this.z.phase === 'abend') stilleSchritt(this, dt); else alt(dt); },
  befehl(alt, id, m) { if (this.z.stille || m?.t === 'zuck') { if (this.z.stille && m?.t === 'zuck') zucken(this, this.z.sp[id]); return; } alt(id, m); },
};

// ---------- Was hängt da für ein Bild? ----------
const POSE = { fliegt: 'fliegend', traegt: 'tragend', getragen: 'getragen', liegt: 'liegend', rennt: 'rennend', steht: 'stehend' }, REIZ = { fliegt: 4, traegt: 3, getragen: 2, liegt: 2.5, rennt: 1, steht: 0 };
const DAZU = ['Öl auf Teppich, 1893', 'Panade auf Eiche, um 1910', 'Bronze. Bitte nicht berühren.', 'Installation, begehbar', 'Leihgabe des Fundbüros', 'Frühwerk, unverkäuflich', 'Haut, Knochen und Schnitzel', 'Mischtechnik mit Butter', 'Titel vom Künstler zurückgezogen', 'Privatbesitz, versichert', 'Kopie. Das Original wurde gegessen.', 'Dauerleihgabe der Gewerkschaft', 'Zweiter Preis, Olma 1971', 'Nur bis Sonntag'];
/** Was jemand gerade für eine Haltung macht */
export const pose = (s) => (s.fliegt ? 'fliegt' : s.traeger ? 'getragen' : s.liegt > 0 ? 'liegt' : ['koch', 'gast'].includes(s.hand?.art) ? 'traegt' : s.g ? 'rennt' : 'steht');
/** Beschreibt, was alle gerade tun, wie das Schildchen neben einem Bild. dings(hand): was jemand hält, z. B. «Schnitzel». mehr: was das Bild sonst noch neu macht. hetzt: Namen derer, die hinterherlaufen */
export function tableau(k, { dings = () => null, mehr = '', hetzt = [] } = {}) {
  const l = k.koeche.map((s) => { const p = pose(s), h = p === 'traegt' ? (s.hand.art === 'koch' ? k.z.sp[s.hand.id]?.name : k.z.gaeste[s.hand.id]?.name) : dings(s.hand); return { s, p, h, w: REIZ[p] + (h && p !== 'traegt' ? 1.2 : 0) }; }).sort((a, b) => b.w - a.w), a = l[0]; if (!a) return { key: '', art: 'langweilig', titel: '', dazu: '', wer: null };
  const satz = (x) => (x.p === 'traegt' ? `${x.s.name}, mit ${x.h} auf den Händen` : x.p === 'getragen' ? `${x.s.name}, getragen` : `${x.s.name}, ${POSE[x.p]}${x.h ? `, mit ${x.h}` : ''}`), b = l.slice(1).find((x) => x.w > 0 && !(a.p === 'traegt' && a.s.hand.id === x.s.id));
  const titel = satz(a) + (b ? ` und ${satz(b)}` : '') + (hetzt.length === 1 ? `, verfolgt von ${hetzt[0]}` : hetzt.length > 1 ? `, verfolgt von ${hetzt.length} Gästen` : ''), reiz = [...new Set(l.filter((x) => x.h || !['steht', 'rennt'].includes(x.p)).map((x) => x.p + (x.p === 'traegt' ? '' : x.h || '')))].sort(), key = (reiz.join('|') || (a.p === 'rennt' ? 'rennt' : 'steht')) + '/' + Math.min(2, hetzt.length) + '/' + mehr, neu = !(k.gesehen || []).includes(key);      // Wer nur herumläuft oder dasteht, macht ein Bild nicht neu
  return { key, titel, wer: a.s.id, art: neu && a.w + (hetzt.length ? 1 : 0) > 0.9 ? 'kunst' : neu ? 'langweilig' : 'kopie', dazu: a.p === 'fliegt' ? 'Ohne sichtbare Aufhängung' : DAZU[(k.stilleN * 5 + l.length * 3 + hetzt.length) % DAZU.length] };
}
