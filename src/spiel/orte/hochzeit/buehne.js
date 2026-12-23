// Hochzeit am See: was sich dort bewegt und darum nicht im gebackenen Raum steckt. Die Goldtabletts auf den Belegplätzen, die Stöcke in
// den Kühlkisten, der Rolltisch mit der Torte (in der Küche, vor dem, der ihn schiebt, im Festzelt), das Tortenmesser.
// Dazu, was nur der Browser dessen rechnet, der trägt: wie Tablett und Torte wackeln (FEST.tablett, FEST.wagen), die Schwellen am Boden,
// der Wirbel der Tanzpaare, und dass man im Festzelt nicht durch die Gäste hindurchläuft. Die Regeln stehen in gemeinsam/fest.js.
import { Group } from 'three';
import { STATIONEN, PLAN, RAUM, freihalten, nebenTuer, hinterTuer } from '../../../gemeinsam/grundriss.js';
import { datenVon } from '../../../gemeinsam/orte/index.js';
import { sichtbar, stockDa, messerDa } from '../../../gemeinsam/fest.js';
import { FARBE } from '../../teilchen.js';
import * as D from './dinge.js';
import { Rechnungsbild, schunkeln, rechnungZeitung } from './rechnung.js';

const P2 = Math.PI / 2, AKT = ['', 'Apéro', 'Die Rede', 'Der Einzug', 'Die Rechnung'], zeit = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
/** Kreuzen sich die Strecken p→q und a→b? */
const kreuzt = (p, q, a, b) => { const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]); return d(p, q, a) * d(p, q, b) < 0 && d(a, b, p) * d(a, b, q) < 0; };

/** Die Anzeigen des Fests: der Akt mit seiner Zeit (im Kasten der Uhr) und die Wasserwaage für Tablett und Torte */
function anzeigen() {
  let akt = document.getElementById('fest-akt'), waage = document.getElementById('fest-waage');
  if (!akt) { akt = document.createElement('div'); akt.id = 'fest-akt'; akt.style.cssText = 'grid-column:1/-1;justify-self:stretch;text-align:center;font-size:13px;margin-top:4px;padding-top:4px;border-top:1px solid #e3ac3566;white-space:nowrap'; akt.hidden = true; document.getElementById('uhr')?.append(akt); }
  if (!waage) {
    waage = document.createElement('div'); waage.id = 'fest-waage'; waage.hidden = true; waage.style.cssText = 'position:absolute;left:50%;bottom:calc(64px + var(--unten, 0px));transform:translateX(-50%);pointer-events:none;text-align:center;font-size:13px;text-shadow:0 1px 3px #000';
    waage.innerHTML = '<svg width="92" height="92" viewBox="-46 -46 92 92"><circle r="42" fill="#12301fd0" stroke="#e3ac35" stroke-width="3"/><circle r="25" fill="none" stroke="#e3ac3566" stroke-width="1.5" stroke-dasharray="3 4"/><circle id="fest-blase" r="9" fill="#fff3cf" stroke="#0006"/></svg><div id="fest-waage-text"></div>';
    document.body.append(waage);
  }
  const H = { akt, waage, blase: waage.querySelector('#fest-blase'), text: waage.querySelector('#fest-waage-text'), zuletzt: 0 };
  // Verlässt man das Fest (Menü, Zeitung, anderer Ort), läuft die Bühne nicht mehr: Dann verschwinden die Anzeigen von selbst
  clearInterval(anzeigen.waechter); anzeigen.waechter = setInterval(() => { if (performance.now() - H.zuletzt > 600) H.akt.hidden = H.waage.hidden = true; }, 500);
  return H;
}

export const HOCHZEIT = {
  einrichten(w, k, s) {
    const f = (w.fest = { belege: {}, kisten: [], sig: '', kipp: { x: 0, z: 0, ox: 0, oz: 0, vx: 0, vz: 0, uhr: 0, px: null, pz: 0, raum: null, kippte: -9 }, wirbel: null, hud: anzeigen(), raeume: { k, s }, staub: 0 });
    for (const id in STATIONEN) {
      const st = STATIONEN[id];
      if (st.art === 'beleg') { const g = D.goldtablett(); g.position.set(st.x - 0.08, st.h + 0.004, st.z); g.rotation.y = P2; g.visible = false; k.add(g); f.belege[id] = { g, sig: '' }; }
      if (st.art === 'kiste') { const eis = D.eisbett(), g = D.stock(st.gr); eis.position.set(st.x, 0.2, st.z); g.position.set(st.x, 0.352, st.z); g.scale.setScalar(st.gr ? 1 : 0.94); k.add(eis, g); f.kisten.push({ g, gr: st.gr }); }
      if (st.art === 'messer') { const g = D.tortenmesser(); g.position.set(st.x, st.h + 0.028, st.z); g.rotation.y = P2; k.add(g); f.messer = g; }
      if (st.art === 'blech') { const g = D.goldtablett([0, 1, 2, 3, 4, 5].map((i) => ({ i, s: null }))); g.position.set(st.x - 0.05, st.h + 0.002, st.z); k.add(g); }      // das oberste Tablett auf dem Blechwagen: Davon nimmt man
    }
    f.rig = new Group(); f.tisch = D.rolltisch(); f.kuchen = new Group(); f.kuchen.position.y = D.ROLLTISCH_H; f.rig.add(f.tisch, f.kuchen); f.rig.visible = false; k.add(f.rig); f.rechnung = new Rechnungsbild(s);
  },
  uebernehmen(w, z) {
    const f = w.fest, T = z.torte; if (!f || !T) return; f.rechnung.uebernehmen(z);
    for (const id in f.belege) { const g = z.gef[id], b = f.belege[id]; if (!g) continue; b.da = !!g.da; const sig = JSON.stringify(g.happen); if (b.sig !== sig) { b.sig = sig; b.g.userData.setze(g.happen || []); } }
    for (const o of f.kisten) o.g.visible = T.stoecke.length <= o.gr && T.wo === 'k' && !stockDa(z, o.gr);
    if (f.messer) f.messer.visible = !T.geschnitten && !messerDa(z);
    const sig = JSON.stringify([T.stoecke, T.rosen, T.luecken, T.schnitte, T.geschnitten, T.rest.length]); if (f.sig !== sig) { f.sig = sig; f.kuchen.clear(); f.torte = D.torte(T); f.kuchen.add(f.torte); }
  },
  /** Gäste: Wer tanzt, tanzt; wer etwas vom Tablett will, tritt von einem Fuss auf den andern */
  haltung(g) { if (g.zustand === 'polonaise') return g.liegt > 0 || g.rolle === 'mutter' ? null : { traegt: true, kopfMit: true }; return g.zustand === 'tanzt' ? { tanzt: true } : g.will ? { ansteht: true } : null; },
  /** Schilder über den Köpfen: ein Ausrufezeichen bei allen, die etwas vom Tablett wollen; über der Torte, ob die Braut die Lücke sähe */
  schilder(w, l, stand, kopfOrt) {
    const z = stand.z, T = z?.torte; if (!T || z.phase !== 'abend') return;
    for (const [id, f] of w.gaeste) { const g = z.gaeste[id]; if (!g?.will || !f.visible) continue; const eilig = (stand.orte.ga.get(id)?.ged ?? 100) < 35 ? ' eilig' : ''; l.push({ id: 'f' + id, p: kopfOrt(f, 1.7), klasse: 'zeichen' + (g.will === 'torte' ? ' ruhig' : '') + eilig, text: '!' }); }
    if (T.wo === 'platz' && !T.geschnitten && w.raum === 's' && T.luecken.some((x) => !x.zu)) { const P = PLAN.FEST.platz, zeigt = sichtbar(z).length > 0; l.push({ id: 'luecke', p: w.schirm(P[0], 1.75, P[1]), klasse: 'namen', text: zeigt ? 'Die Braut sähe die Lücke!' : 'Lücke versteckt', f: zeigt ? '#c8372d' : '#3d8a4a' }); }
  },
  schritt(w, dt, z, t, stand, ich) {
    const f = w.fest, T = z.torte, F = datenVon(z.ort).FEST, H = f?.hud, draht = w.draht; if (!f || !T || !F) return;
    for (const id in f.belege) f.belege[id].g.visible = f.belege[id].da && w.mini?.z !== id;
    // Anzeige: welcher Akt, wie lange noch
    { const an = z.phase === 'abend' && !w.titel && !!z.fest, akt = z.fest?.akt || 1, bis = akt === 1 ? F.akt[0] : akt === 2 ? F.akt[1] : datenVon(z.ort).ABEND.dauer, text = an ? `${akt}. Akt · ${AKT[akt]}${akt === 4 ? '' : ' · '}${akt === 4 ? '' : akt === 3 && z.fest.stand ? 'Schluss in' : 'noch'} ${zeit(bis - z.t)}` : ''; if (H.akt.hidden === an) H.akt.hidden = !an; if (H.aktText !== text) { H.aktText = text; H.akt.textContent = text; } H.zuletzt = performance.now(); }
    // Der vierte Akt: Der Streifen wird länger, und die ganze Reihe schunkelt im Takt. Nur Rosmarie nicht: Sie rechnet
    f.rechnung.schritt(dt); if (z.rechnung && !w.feil.still) for (const [id, o] of w.gaeste) { const g = z.gaeste[id]; if (g?.zustand === 'polonaise' && o.visible && !(g.liegt > 0) && !g.feil) o.alles.rotation.z = schunkeln(w.zeit); }
    // Wo der Rolltisch steht: in der Küche, am Boden abgestellt, im Festzelt, oder vor dem, der ihn schiebt
    const s = ich?.id ? z.sp[ich.id] : null, selbst = !!s && !ich.fremd && !w.titel, P = PLAN.FEST; let ort = null, schieber = null;
    if (T.wo === 'k') { const st = STATIONEN.rolltisch; ort = ['k', st.x, st.z, 0]; } else if (T.wo === 'platz') ort = ['s', P.platz[0], P.platz[1], -P2];
    else if (T.wo === 'boden') { const b = Object.values(z.boden).find((x) => x.ding.art === 'rolltisch'); if (b) ort = [b.raum, b.x, b.z, b.w]; }
    else { schieber = Object.values(z.sp).find((x) => x.hand?.art === 'rolltisch'); if (schieber) { const o = stand.orte.sp.get(schieber.id), p = schieber.id === ich?.id && selbst ? ich : o ? stand.ort(o) : schieber, wi = schieber.id === ich?.id && selbst ? ich.w : p.w; ort = [schieber.raum, p.x + Math.sin(wi) * 0.8, p.z + Math.cos(wi) * 0.8, wi]; } }
    f.rig.visible = !!ort; if (ort) { const raum = f.raeume[ort[0]]; if (f.rig.parent !== raum) raum.add(f.rig); f.rig.position.set(ort[1], 0, ort[2]); f.rig.rotation.y = ort[3]; f.kuchen.rotation.y = T.wo === 'platz' ? T.dreh - ort[3] : 0; }
    if (!selbst || z.phase !== 'abend') { H.waage.hidden = true; return; }
    const K = f.kipp, h = s.hand, was = w.mini || s.mini ? null : h?.art === 'rolltisch' ? 'wagen' : h?.art === 'gold' && h.teile.length ? 'tablett' : null, C = was && F[was];
    // Im Festzelt läuft man nicht durch die Gäste, und nirgends durch den Rolltisch
    const weiche = (x, zz, r) => { const dx = ich.x - x, dz = ich.z - zz, d = Math.hypot(dx, dz); if (d >= r || d < 1e-4) return; const nx = dx / d, nz = dz / d, k = Math.min(r - d, dt * 4), gegen = ich.vx * nx + ich.vz * nz; ich.x += nx * k; ich.z += nz * k; if (gegen < 0) { ich.vx -= nx * gegen; ich.vz -= nz * gegen; } };
    if (ich.raum === 's') for (const [id, o] of stand.orte.ga) { if (o.raum !== 's' || o.l) continue; const p = stand.ort(o); weiche(p.x, p.z, z.gaeste[id]?.figur === 'kind' ? 0.34 : 0.42); }
    if (ort && ort[0] === ich.raum && schieber?.id !== ich.id) weiche(ort[1], ort[2], 0.66);
    // Der Wirbel: Ein Tanzpaar hat einen erwischt. Man dreht sich einmal um sich selbst und wird weggeschoben
    if (f.wirbel) { const W = f.wirbel, d = Math.hypot(ich.x - W.x, ich.z - W.z) || 1; W.t -= dt; ich.blick += W.dir * dt * 10.5; ich.w = ich.blick; ich.vx += ((ich.x - W.x) / d) * dt * 16; ich.vz += ((ich.z - W.z) / d) * dt * 16; if (W.t <= 0) f.wirbel = null; }
    // Wackeln: Tablett und Torte hinken der eigenen Beschleunigung nach (eine gedämpfte Feder). Wer einen Helfer am Rolltisch hat, hat es ruhiger
    if (!C) { K.x = K.z = K.ox = K.oz = 0; K.px = null; K.uhr = 0; f.ruck = null; H.waage.hidden = true; if (f.torte) for (const o of f.torte.userData.stoecke) o.rotation.set(0, 0, 0); return; }
    if (was === 'wagen') { const R = RAUM[ich.raum], r = { x: ich.x + Math.sin(ich.w) * 0.8, z: ich.z + Math.cos(ich.w) * 0.8 }, x0 = r.x, z0 = r.z; if (!(Math.abs(nebenTuer(ich.raum, r)) < R.tuerBreite * 0.5 && hinterTuer(ich.raum, r) < 1.1)) { freihalten(ich.raum, r, 0.42); const dx = r.x - x0, dz = r.z - z0, d = Math.hypot(dx, dz); if (d > 1e-4) { ich.x += dx; ich.z += dz; const gegen = (ich.vx * dx + ich.vz * dz) / d; if (gegen < 0) { ich.vx -= (dx / d) * gegen; ich.vz -= (dz / d) * gegen; } } } }      // der Rolltisch stösst an Möbel und Wände; nur durch die Tür passt er
    if (was === 'wagen' && !(ich.spurt > 0)) { const v = Math.hypot(ich.vx, ich.vz), max = 3.5 * C.tempo; if (v > max) { ich.vx *= max / v; ich.vz *= max / v; } }
    const hilft = was === 'wagen' && [...stand.orte.sp].some(([id, o]) => { if (id === ich.id || o.raum !== ich.raum || o.l) return false; const p = stand.ort(o); return Math.hypot(p.x - f.rig.position.x, p.z - f.rig.position.z) < C.nah; }), ruhig = hilft ? C.stuetze : 1;
    const neu = K.px === null || K.raum !== ich.raum, ax = neu ? 0 : Math.max(-80, Math.min(80, (ich.vx - K.vx) / dt)), az = neu ? 0 : Math.max(-80, Math.min(80, (ich.vz - K.vz) / dt)), schub = (C.schub * (ich.spurt > 0 ? C.spurt : 1)) / ruhig;
    const stoss = (wert, dx, dz) => { const l = Math.hypot(dx, dz) || 1, j = (wert * Math.sqrt(C.feder)) / 0.62 / ruhig; K.ox += (dx / l) * j; K.oz += (dz / l) * j; };
    if (f.ruck) { stoss(C[f.ruck[0]], f.ruck[1], f.ruck[2]); f.ruck = null; }
    if (!neu) for (const q of P.schwellen) if (q.raum === ich.raum && kreuzt([K.px, K.pz], [ich.x, ich.z], q.a, q.b)) { stoss(C.schwelle * Math.min(1, Math.hypot(ich.vx, ich.vz) / 2), -ich.vx, -ich.vz); w.wackel = Math.max(w.wackel, 0.25); draht?.ton.klang('klopf', 0.7); if (was === 'wagen') draht?.ui.ruf(q.was === 'Kabel' ? 'Rumpel!' : 'Holper!'); }
    K.ox += (-C.feder * K.x - C.daempf * K.ox - schub * ax) * dt; K.oz += (-C.feder * K.z - C.daempf * K.oz - schub * az) * dt; K.x += K.ox * dt; K.z += K.oz * dt; K.vx = ich.vx; K.vz = ich.vz; K.px = ich.x; K.pz = ich.z; K.raum = ich.raum;
    const m = Math.hypot(K.x, K.z), voll = m / C.rutscht;
    if (m > C.rutscht) {
      if (was === 'tablett') { if ((K.uhr -= dt) <= 0) { K.uhr = C.takt; draht?.sende({ t: 'fest', a: 'gerutscht', w: Math.atan2(K.x, K.z) }); } }
      else if (w.zeit - K.kippte > 2.2 && T.stoecke.length > 1) { K.kippte = w.zeit; draht?.sende({ t: 'fest', a: 'gekippt', w: Math.atan2(K.x, K.z) }); K.x *= 0.35; K.z *= 0.35; K.ox = K.oz = 0; }
    } else K.uhr = 0;
    // Die Wasserwaage: Die Blase läuft dorthin, wohin es kippt (in der Ich-Sicht von einem selbst aus gesehen)
    { const c = w.ichSicht ? Math.cos(ich.blick) : -1, si = w.ichSicht ? Math.sin(ich.blick) : 0, vor = K.x * si + K.z * c, rechts = -K.x * c + K.z * si, bx = Math.max(-1.15, Math.min(1.15, rechts / C.rutscht)) * 30, by = Math.max(-1.15, Math.min(1.15, -vor / C.rutscht)) * 30;
      H.waage.hidden = false; if (H.ichSicht !== w.ichSicht) { H.ichSicht = w.ichSicht; H.waage.style.left = w.ichSicht ? 'min(calc(50% + 310px), calc(100% - 64px))' : '50%'; } H.blase.setAttribute('cx', bx.toFixed(1)); H.blase.setAttribute('cy', by.toFixed(1)); H.blase.setAttribute('fill', voll > 1 ? '#e0483c' : voll > 0.72 ? '#f2b21f' : '#fff3cf');
      const text = was === 'wagen' ? (hilft ? 'gestützt' : voll > 0.72 ? 'Sachte!' : 'Torte') : voll > 0.8 ? 'Es rutscht!' : 'Tablett'; if (H.wText !== text) { H.wText = text; H.text.textContent = text; }
      // Das Tablett in den eigenen Händen neigt sich mit; die Stöcke der Torte schwanken, jeder etwas mehr als der darunter
      const hand = w.ichSicht ? w.handHalter?.children[0] : w.figuren.get(ich.id)?.hand.children[0]; if (was === 'tablett' && hand?.userData.art === 'gold') { const k = w.ichSicht ? -0.3 : 0.3; hand.rotation.x = Math.max(-0.5, Math.min(0.5, (vor / C.rutscht) * k)); hand.rotation.z = Math.max(-0.5, Math.min(0.5, (rechts / C.rutscht) * k));
        if (w.ichSicht) w.haende.mitNeigen(hand);
      }
      if (was === 'wagen' && f.torte) { const cw = Math.cos(f.rig.rotation.y), sw = Math.sin(f.rig.rotation.y), lx = K.x * cw - K.z * sw, lz = K.x * sw + K.z * cw; for (const o of f.torte.userData.stoecke) o.rotation.set(lz * 0.085, 0, -lx * 0.085); }
    }
  },
  zeitung(e) { return rechnungZeitung(e); },
  ereignis(w, m, stand) {
    const f = w.fest, d = w.draht; if (!f || !d) return; const { ui, ton, ich } = d, ich_ = m.wer === ich.id, T = w.teilchen, gast = m.g ? w.gaeste.get(m.g) : null;
    switch (m.e) {
      case 'akt': ton.klang(m.n === 2 ? 'glas' : 'tusch', 0.8); if (m.n === 4) ui.ansageText('4. Akt · Die Rechnung', 'Alle stehen zur Polonaise an, und Rosmarie will zahlen. Schnell zur Torte!', 4.5); else if (m.n === 2) { ton.klang('glas', 0.7); ui.ansageText('2. Akt · Die Rede', 'Ruhe im Zelt! Jetzt wird die Torte gebaut: drei Stöcke, acht Rosen.', 4.5); } else ui.ansageText('3. Akt · Der Einzug', 'Die Torte kommt! Sachte über Kabel und Kanten.', 4.5); break;
      case 'wirbel': ton.klang('hui', ich_ ? 1 : 0.5); if (w.raum === 's') T.sterne(m.x, 1.2, m.z, 8); if (ich_) { f.wirbel = { t: 0.6, x: m.x, z: m.z, dir: Math.random() < 0.5 ? -1 : 1 }; f.ruck = ['wirbel', ich.x - m.x, ich.z - m.z]; w.wackel = Math.max(w.wackel, 0.5); ui.ruf('Hoppla!', 'schlecht'); if (m.los) ui.meldung(`Herumgewirbelt: ${m.los} ${m.los > 1 ? 'Stücke fliegen' : 'Stück fliegt'} vom Tablett. Aufheben, bevor es die Brautmutter sieht!`, 'warnung'); } break;
      case 'gerutscht': ton.klang('plumps', ich_ ? 0.8 : 0.4, m.raum); if (ich_) ui.ruf('Ups!', 'schlecht'); break;
      case 'gekippt': ton.klang('platsch', 1, m.raum); w.wackel = Math.max(w.wackel, 0.7); if (ich_) ui.ruf('Der Stock!', 'schlecht'); if (w.raum === m.raum) T.puff(f.rig.position.x, 1.1, f.rig.position.z, 14, FARBE.WEISS, 1.2); break;
      case 'gereicht': ton.klang(m.torte ? 'glas' : 'nimmt', 0.6, 's'); if (gast) gast.freutBis = w.zeit + 1.3; break;
      case 'stibitzt': ton.klang('knabber', 0.8, 's'); if (ich_) ui.meldung(`Noldi stibitzt ${m.n > 1 ? 'gleich zwei Häppchen' : 'ein Häppchen'}. Einen Bogen um ihn machen!`, 'warnung'); break;
      case 'nascht': ton.klang('knabber', 1, 's'); ton.klang('huch', 0.5, 's'); if (w.raum === 's') T.puff(PLAN.FEST.platz[0], 0.95, PLAN.FEST.platz[1], 8, FARBE.GELB, 0.7); break;
      case 'daneben': if (ich_) { ton.klang('platsch', 0.5); ui.ruf('Daneben!', 'schlecht'); } break;
      case 'abgerutscht': if (ich_) { ton.klang('boing', 0.7); ui.ruf(STATIONEN[m.z]?.art === 'tortenplatz' ? 'Da ist schon geschnitten!' : 'Rutscht ab!', 'schlecht'); } break;
      case 'gesetzt': ton.klang('legt', 1, 'k'); if (ich_) ui.ruf('Sitzt!'); break;
      case 'rose': ton.klang('nimmt', 0.7); break;
      case 'schnitt': ton.klang('hack', 0.9, 's'); break;
      case 'angeschnitten': ton.klang('gut'); for (const g of w.gaeste.values()) g.freutBis = w.zeit + 2; break;
      case 'torteDa': ton.klang('tusch', 0.6, 's'); for (const g of w.gaeste.values()) g.staunBis = w.zeit + 1.6; break;
      case 'rechnung': ton.klang('ding', 0.9, 's'); ui.ansageText('Rosmarie will zahlen', `${ui.touch ? 'Tipp auf den Knopf' : 'Drück E'} und schreib noch etwas dazu, bevor sie nach der Rechnung greift. Aber übertreib es nicht …`, 5.5, null, true); f.rechnung.neuesFest(); break;
      case 'klack': if (w.fest?.rechnung.da && m.n > 1) ui.erklaert(); if (w.fest?.rechnung.da) for (let i = 0; i < 4; i++) setTimeout(() => ton.klang('klick', 0.5, 's'), 90 + i * 70); break;
      case 'umgefallen': if (stand?.z.rechnung?.wer === m.g && w.raum === 's') setTimeout(() => f.rechnung.fotografieren(w), 1150); break;      // so lange braucht der Umsturz, bis er in der Mitte der Reihe ist
      case 'verkauft': if (m.rechnung && !f.rechnung.hatFoto && w.raum === 's') setTimeout(() => f.rechnung.hatFoto || f.rechnung.fotografieren(w), 1500); break;
      case 'prost': ton.klang('glas', 0.9, 's'); ton.klang('lacher', 0.6, 's'); for (const g of w.gaeste.values()) g.freutBis = w.zeit + 3; break;
    }
  },
};
