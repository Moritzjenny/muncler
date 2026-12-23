// Was man von den Anzahlungen sieht: der Balken zum nächsten Ort (in der Halle, bei der Uhr und in der Zeitung), der Zettel des Verpächters an der Einsatztafel und der Stempel «Gehört uns».
// Die Regeln stehen in gemeinsam/anzahlung.js, Preise und Verpächter in gemeinsam/daten.js (ANZAHLUNG, WIRTE). Alle Klassen beginnen mit az- (spiel.css)
import { $, E, abendName, geld } from './oberflaeche.js';
import { GERAETE, WIRTE } from '../gemeinsam/daten.js';
import { LEITER, ORTE, regeln } from '../gemeinsam/orte/index.js';
import { danach, franken, preis, sparziel } from '../gemeinsam/anzahlung.js';
import { lockt } from '../gemeinsam/luxus.js';
import { REIHE } from '../gemeinsam/leihgabe.js';

/** «die Chilbi» am Satzanfang */
export const gross = (t) => t[0].toUpperCase() + t.slice(1);
/** Der Name des Orts, wo wenig Platz ist */
export const kurz = (ort) => WIRTE[ort].kurz || ORTE[ort].name;
/** Das Gesicht des Verpächters, für ui.bild (bildchen.js) */
export const gesicht = (ort) => 'wirt-' + WIRTE[ort].figur;
/** Ein Balken von 0 bis 1. war: So voll war er vorher, der Rest läuft vor den Augen ein. heute: So viel davon kam heute dazu (heller). text: steht darauf */
export function balken(voll, { war = voll, heute = 0, text = '' } = {}) {
  const e = E('span', 'az-balken'), i = E('i'), halt = (x) => Math.min(1, Math.max(0, x)), stelle = (x) => { i.style.width = `${(halt(x) * 100).toFixed(1)}%`; }; e.append(i); if (text) e.append(E('b', '', text)); stelle(war);
  if (heute > 0 && voll > 0) { const u = E('u'); u.style.width = `${(halt(heute / halt(voll)) * 100).toFixed(1)}%`; i.append(u); } if (war !== voll) requestAnimationFrame(() => requestAnimationFrame(() => stelle(voll))); return e;
}

// ---------- In der Halle ----------
/** Links oben: worauf gespart wird. karte: die kleine Postkarte, war: wie voll der Balken beim letzten Mal war */
export function sparReihe(Z, karte, war) { const b = E('button', 'az-spart'), t = E('span'); b.type = 'button'; b.title = 'Zur Einsatztafel'; t.append(E('small', '', `${kurz(Z.ort)} · Anzahlung`), balken(Z.hat / Z.preis, { war, text: `${franken(Z.hat)} / ${franken(Z.preis)} Franken` })); b.append(t, karte); return b; }
/** Der Zettel an einer Postkarte, die noch jemandem gehört: wem, was er dafür will, und der Knopf dazu. danke: Es ist eben bezahlt worden, wer: von jemand anderem */
export function zettel(ort, z, ui, zahlen, danke = false) {
  const V = WIRTE[ort], p = preis(ort), e = E('div', 'az-zettel' + (danke ? ' az-danke' : '')), im = E('img'), t = E('p'); im.src = ui.bild(gesicht(ort)); im.alt = ''; t.append(E('b', '', V.name), danke ? V.danke : V.will); e.append(im, t); if (danke) { if (danke.wer) e.append(E('small', '', `Bezahlt von ${danke.wer}`)); return e; }
  const reicht = z.kasse >= p, b = ui.knopfE(reicht ? 'gold' : 'az-noch', reicht ? 'Anzahlen' : `noch ${franken(p - z.kasse)} Franken`, zahlen); if (reicht) b.append(E('em', '', `${franken(p)} Franken`)); b.disabled = !reicht; e.append(b); return e;
}
/** Der Stempel auf einer bezahlten Karte. seit: vor so vielen Sekunden ist er heruntergeknallt, samt Papierschnipseln (die Tafel zeichnet sich mittendrin neu, der Knall soll dann nicht von vorn beginnen) */
export function stempel(seit = null) {
  const s = E('i', 'az-stempel', 'Gehört uns'); if (seit === null) return [s]; const k = E('span', 'az-schnipsel'); s.classList.add('az-knall'); for (const e of [s, k]) e.style.setProperty('--seit', `${-seit.toFixed(2)}s`);
  for (let i = 0; i < 18; i++) { const w = (i / 18) * Math.PI * 2 + (i % 3) * 0.2, r = 62 + ((i * 37) % 58), c = E('i'); c.style.cssText = `--x:${Math.round(Math.cos(w) * r * 1.3)}px;--y:${Math.round(Math.sin(w) * r * 0.8 - 20)}px;--w:${(i * 97) % 360}deg;--f:${['#f7d774', '#e3ac35', '#c4262c', '#fff6da', '#2f9150'][i % 5]}`; k.append(c); } return [s, k];
}

// ---------- In der Zeitung ----------
/** Was in der Kasse ist, und wohin es damit geht: Das Ziel steht vorne, dann die Geräte (zuerst die, die heute geliehen waren, in der Reihe, in der auch der Pfeil in der Halle sie empfiehlt; dann die, die sich an diesem Ort lohnen). Reicht es für eines davon, steht da, was es aus einem Teller macht: erst anlegen oder gleich weiterziehen? karte: die kleine Postkarte des Ziels */
export function kassenzeile(z, e, karte) {
  const Z = sparziel(z), reicht = !!Z && !Z.fehlt, ort = Z && WIRTE[Z.ort].der, da = `In der Kasse: ${franken(z.kasse)}\u00a0Franken.`, k = E('div', 'kassenzeile az-kasse' + (reicht ? ' az-reicht' : '')), t = E('div'), satz = E('p');
  if (reicht) satz.append(E('b', '', 'Das reicht:'), ` ${gross(ort)} gehört euch, sobald ihr in der Halle zahlt.`); else satz.append(E('b', '', da), Z ? ` Noch ${franken(Z.fehlt)}, dann gehört euch ${ort}.` : ' Es gehört euch schon alles, was man anzahlen kann.');
  const hier = regeln(e.ort).laden, lieh = (g) => (z.leih?.includes(g) ? REIHE.indexOf(g) : 99), fehlt = Object.keys(GERAETE).filter((g) => !z.besitz.includes(g)).sort((a, b) => lieh(a) - lieh(b) || (lockt(e.ort, b)?.bis || 0) - (lockt(e.ort, a)?.bis || 0) || hier.includes(b) - hier.includes(a) || !!GERAETE[b].lohnt - !!GERAETE[a].lohnt || GERAETE[a].preis - GERAETE[b].preis), kann = fehlt.filter((g) => GERAETE[g].preis <= z.kasse), nenne = (g) => `${GERAETE[g].name} (${geld(GERAETE[g].preis)})`, L = kann.length ? lockt(e.ort, kann[0]) : null;
  t.append(satz, ...(Z ? [balken(Z.hat / Z.preis, { war: (Z.hat - e.geld) / Z.preis, heute: e.geld / Z.preis, text: e.geld > 0 ? `heute +${franken(e.geld)} Franken` : `${franken(Z.hat)} / ${franken(Z.preis)}` })] : []));
  t.append(E('small', '', `${reicht ? da + ' ' : ''}${L ? `${reicht ? 'Oder zuerst' : 'Schon jetzt'} aus dem Regal: ${nenne(kann[0])}. ${L.sagt || `Aus «${L.name}» für ${L.preis} wird «${L.als}» für bis zu ${L.bis}.`}` : kann.length ? `Im Regal ginge auch: ${kann.slice(0, 3).map(nenne).join(', ')}${kann.length > 3 ? ' und mehr' : ''}.` : fehlt.length ? `Das nächste Gerät im Regal: ${nenne(fehlt[0])}.` : 'Im Regal steht schon alles, was es zu kaufen gibt.'}`)); if (Z && karte) k.append(karte(Z.ort, 'az-klein')); k.append(t); return k;
}
/** Was nur geliehen war, ist jetzt wieder weg, und warum man es vermissen wird. Der Hummer bleibt noch die zweite Schicht. null: Heute war alles bezahlt */
export function leihzettel(z) {
  const l = (z.leih || []).filter((g) => !(g === 'kiste' && z.stufe === 1)); if (!l.length) return null; const p = E('p', 'az-leih'), preise = l.map((g) => `${GERAETE[g].name} ${geld(GERAETE[g].preis)}`); p.append(l.map((g) => GERAETE[g].zurueck).join(' ') + ' ', E('b', '', `Im Regal: ${preise.join(', ')}`)); return p;
}
/** Wie es nach dieser Zeitung weitergeht: { ort, text }. ort: Dorthin geht es wohl (schon bezahlt, oder das Geld reicht jetzt dafür), sonst null. Der Abschied eines Orts erzählt vom Ort danach: Wer einen überspringt, bekommt ihn nicht zu lesen */
export function wieWeiter(z, e) {
  const nach = LEITER[LEITER.findIndex((o) => o.id === e.ort) + 1]?.id, Z = sparziel(z), ort = e.weiter || (nach && Z?.ort === nach && !Z.fehlt ? nach : null), d = danach({ ...e, bezahlt: z.bezahlt }); if (ort) return { ort, text: ort === nach ? ORTE[e.ort].abschied : `${ORTE[ort].name}, längst bezahlt.` };
  return { ort: null, text: Z && e.stufe && d.stufe === e.stufe ? `${abendName(d.ort, d.abend)}, wieder hier. Weiter geht es, sobald ${WIRTE[Z.ort].der} bezahlt ist.` : '' };
}

// ---------- Während der Schicht ----------
/** Unten in der Uhr: wie viel noch fehlt. Was heute schon hereinkam, zählt mit. Reicht es während der Schicht zum ersten Mal, sagt es eine Meldung, und zwar nur einmal: Im Speisewagen kostet eine neue Torte etwas, dann fehlt vielleicht wieder ein wenig */
export class SparUhr {
  constructor(ui) { this.ui = ui; this.sig = ''; this.fehlte = null; this.gesagt = false; this.e = E('div'); this.e.id = 'az-uhr'; this.e.hidden = true; this.e.append(E('i'), E('span')); $('uhr').append(this.e); }
  schritt(z) {
    const Z = z.phase === 'abend' && !ORTE[z.ort].probe ? sparziel(z) : null, sig = Z ? `${Z.ort} ${Z.hat}` : ''; if (sig === this.sig) return; this.sig = sig; this.e.hidden = !Z; $('uhr').classList.toggle('az-mit', !!Z); if (!Z) { this.fehlte = null; this.gesagt = false; return; }
    const name = kurz(Z.ort); this.e.firstChild.style.width = `${Math.min(100, (Z.hat / Z.preis) * 100).toFixed(1)}%`; this.e.lastChild.textContent = Z.fehlt ? `bis ${name}: ${franken(Z.fehlt)}` : `${name}: reicht!`; this.e.classList.toggle('az-voll', !Z.fehlt);
    if (!Z.fehlt && this.fehlte > 0 && !this.gesagt) { this.gesagt = true; this.ui.ton.klang('kasse'); this.ui.meldung(`Das Geld reicht! ${gross(WIRTE[Z.ort].der)} gehört euch, sobald ihr nachher in der Halle zahlt.`, 'gut'); } this.fehlte = Z.fehlt;
  }
}
