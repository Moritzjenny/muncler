// Versuch 1 «Schwamm drüber», der sichtbare Teil: Dinge, die als Essen durchgehen sollen, wie sehr sie danach aussehen, der prüfende Blick des Gasts und was es mit ihm macht.
import { Color, Group } from 'three';
import { KRAM, BLICK, schein, gleichtWem, braucht } from '../../gemeinsam/proben/schwamm.js';
import { STATIONEN } from '../../gemeinsam/grundriss.js';
import { stoff } from '../../gemeinsam/bau.js';
import { GERICHTE } from '../../gemeinsam/daten.js';
import { bauen } from '../stoffe.js';
import { ding } from '../edel/dinge.js';
import { MODELLE } from '../essen.js';
import { FARBE } from '../teilchen.js';

// ---------- Wie die Dinge aussehen, solange sie ganz sind ----------
const an = (o, x, y, z, s = 1, w = 0) => { const g = new Group(); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = w; g.add(o); return g; };
MODELLE.schwamm = () => an(ding('schwamm'), 0, -0.024, 0);
MODELLE.wecker = () => an(ding('wecker'), 0, -0.106, 0);
MODELLE.ente = () => an(ding('lager/badeente'), 0, -0.068, 0);
MODELLE.teddy = () => an(ding('chilbi/teddy'), 0, -0.13, 0, 0.42);
MODELLE.kerze = () => bauen((b) => { b.mit(stoff(0xf3e9cf, { art: 'glanz' })).bei(0, 0, 0, () => { b.drehZ(Math.PI / 2); b.zylinder(0.025, 0.025, 0.19, 14); }); b.mit(stoff(0x2b2625)).rohr([[-0.095, 0, 0], [-0.112, 0.003, 0], [-0.12, 0.008, 0]], 0.003, 5); });
MODELLE.tennisball = () => bauen((b) => { b.mit(stoff(0xc9dc3c)).kugel(0.056, 3, 0.002); b.mit(stoff(0xf6f3e4)); const l = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * 2 * Math.PI, a = 0.44, x = Math.cos(t) * (1 - a) + a * Math.cos(3 * t) * 0.6, y = Math.sin(t) * (1 - a) - a * Math.sin(3 * t) * 0.6, z = 2 * Math.sqrt(a * (1 - a)) * Math.sin(2 * t) * 0.8, m = 0.0565 / Math.hypot(x, y, z); return [x * m, y * m, z * m]; }); b.rohr(l, 0.0028, 5); });
MODELLE.karton = () => bauen((b) => { b.mit(stoff(0xc09a64)).kasten(-0.12, -0.0075, -0.088, 0.12, 0.0075, 0.088, 0.002); b.mit(stoff(0x9a7646)); for (let i = -5; i <= 5; i++) b.kasten(i * 0.021 - 0.003, -0.004, 0.0875, i * 0.021 + 0.003, 0.004, 0.0888, 0); b.mit(stoff(0xe9dcc0)).kasten(-0.12, 0.0072, -0.016, 0.12, 0.0084, 0.016, 0); });
MODELLE.ballon = () => bauen((b) => { b.mit(stoff(0xd8262a, { art: 'glanz' })); b.mass(1.02, 0.94, 1.02); b.kugel(0.076, 3, 0); b.mass(1 / 1.02, 1 / 0.94, 1 / 1.02); b.bei(0, -0.074, 0, () => b.dreh([[0.012, -0.012], [0.004, 0.002], [0, 0.006]], 8)); });
MODELLE.pingpong = () => bauen((b) => { b.mit(stoff(0xf6f0e0, { art: 'glanz' })).kugel(0.043, 3, 0); b.mit(stoff(0xb3261e, { art: 'glanz' })).bei(0, 0.0395, 0, () => b.dreh([[0.017, 0], [0.012, 0.0028], [0, 0.0042]], 14)); });
MODELLE.batterie = () => bauen((b) => { b.bei(0, 0, 0, () => { b.drehZ(Math.PI / 2); b.mit(stoff(0x2b2625, { art: 'glanz' })).bei(0, -0.02, 0, () => b.zylinder(0.026, 0.026, 0.086, 16)); b.mit(stoff(0xb4682a, { art: 'metall' })).bei(0, 0.043, 0, () => b.zylinder(0.0262, 0.0262, 0.042, 16)); b.mit(stoff(0xd9d2c4, { art: 'metall' })).bei(0, 0.068, 0, () => b.zylinder(0.009, 0.009, 0.01, 10)); }); });
MODELLE.leim = () => bauen((b) => { b.bei(0, 0, 0, () => { b.drehZ(Math.PI / 2); b.mit(stoff(0xf4f4ee, { art: 'glanz' })).bei(0, -0.016, 0, () => b.zylinder(0.021, 0.021, 0.1, 16)); b.mit(stoff(0x2a62b8, { art: 'glanz' })).bei(0, -0.012, 0, () => b.zylinder(0.0214, 0.0214, 0.052, 16)); b.mit(stoff(0xd8262a, { art: 'glanz' })).bei(0, 0.052, 0, () => b.zylinder(0.0225, 0.0225, 0.032, 16)); }); });
MODELLE.blumen = () => bauen((b) => { b.mit(stoff(0x3f7d33)); for (const [x, z] of [[-0.05, 0], [-0.045, 0.012], [-0.05, -0.012]]) b.rohr([[x - 0.045, -0.01, z * 0.4], [x + 0.03, 0, z], [x + 0.07, 0.012, z * 2]], 0.004, 5); b.mit(stoff(0x4f9a3b)).bei(0.01, 0, 0, () => { b.mass(1, 0.7, 0.9); b.kugel(0.05, 2, 0.2, 3); }); [[0.05, 0.03, 0.02, 0xe0455a], [0.03, 0.036, -0.03, 0xf7c93c], [0.066, 0.01, -0.02, 0xf4f1e8], [0.02, 0.04, 0.012, 0xb65fc0], [0.05, 0.02, 0.046, 0xf7c93c], [0.075, 0.022, 0.01, 0xe0455a]].forEach(([x, y, z, c]) => b.mit(stoff(c)).bei(x, y, z, () => b.kugel(0.017, 1, 0.25, 4))); });

// Jedes Ding wird einmal gebaut, danach nur noch abgezogen: Aufheben und Hinlegen geschieht mitten im Spiel
for (const k of Object.keys(MODELLE)) { const bau = MODELLE[k]; let muster = null; MODELLE[k] = () => { if (!muster) { muster = bau(); muster.traverse((m) => { if (m.geometry) m.geometry.userData.geteilt = true; }); } return muster.clone(); }; }

// ---------- Anzeige ----------
const E = (art, klasse = '', text = '') => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
const STIL = `#probe{position:fixed;inset:0;pointer-events:none;z-index:4;font-family:inherit;color:#fff4dc}#probe .hand{position:absolute;left:50%;bottom:calc(118px + var(--unten,0px));transform:translateX(-50%);display:flex;gap:8px;font-size:15px}#probe .hand div{background:#1b2a20d9;border:2px solid #d9b25a;border-radius:9px;padding:4px 11px;text-align:center;line-height:1.15}#probe .hand b{font-size:21px;display:block}#probe .hand small{opacity:.8}
#probe .blick{position:absolute;left:50%;bottom:calc(112px + var(--unten,0px));width:min(480px,86vw);transform:translateX(-50%) scale(.7);opacity:0;transition:opacity .18s,transform .25s cubic-bezier(.3,1.7,.5,1);text-align:center;background:#1b2a20ee;border:4px solid #d9b25a;border-radius:16px;padding:10px 18px 14px}#probe .blick.da{opacity:1;transform:translateX(-50%) scale(1)}#probe .blick h4{margin:0 0 7px;font-size:20px}#probe .balken{position:relative;height:26px;border-radius:13px;background:#0008;overflow:visible}#probe .balken i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:13px;background:linear-gradient(90deg,#c0392b,#e8a33a 45%,#58b368 75%)}#probe .balken u{position:absolute;top:-7px;bottom:-7px;width:4px;margin-left:-2px;background:#fff;border-radius:2px;box-shadow:0 0 6px #000}#probe .balken u::after{content:attr(title);position:absolute;top:100%;left:50%;transform:translateX(-50%);font-size:12px;white-space:nowrap;font-weight:700}#probe .teile{margin-top:32px;font-size:14px;opacity:.92}
#probe .stempel{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-7deg) scale(3);opacity:0;font-size:clamp(34px,7vw,76px);font-weight:900;padding:.08em .35em;border:.1em solid;border-radius:.18em;white-space:nowrap;text-align:center;line-height:1;transition:transform .2s cubic-bezier(.2,1.4,.5,1),opacity .12s}#probe .stempel.da{opacity:1;transform:translate(-50%,-50%) rotate(-7deg) scale(1)}#probe .stempel small{display:block;font-size:.38em;margin-top:.25em}#probe .gut{color:#8fe07a;background:#12301ddd}#probe .schlecht{color:#ff6a55;background:#3a0f0cdd}`;
let kasten = null, hand, blick, stempel, uhr = 0, wegUhr = 0, stempelUhr = 0, spielzeit = 0, handStand = '', handLage = '';
function anzeigen() { if (kasten) return; const s = E('style'); s.textContent = STIL; kasten = E('div'); kasten.id = 'probe'; hand = E('div', 'hand'); blick = E('div', 'blick'); stempel = E('div', 'stempel'); kasten.append(s, hand, blick, stempel); document.body.append(kasten); }
const prozent = (x) => Math.round(x * 100) + ' %';
/** Der Gast schaut hin: Der Balken läuft an, zögert und springt dann auf das, was er sieht */
function hinschauen(m) {
  const h = E('h4', '', `${m.name} schaut hin …`), b = E('div', 'balken'), i = E('i'), u = E('u'), t = E('div', 'teile', m.teile.map(([w, p, da]) => `${w}: ${da ? p + ' %' : 'fehlt'}`).join('  ·  ')); u.style.left = m.braucht * 100 + '%'; u.title = 'glaubt es ab hier'; b.append(i, u); blick.replaceChildren(h, b, t); blick.classList.add('da'); hand.style.visibility = 'hidden';      // unten in der Mitte: So sieht man das Gesicht des Gasts
  const Z = m.zeit * 1000; i.animate([{ width: '0%', offset: 0 }, { width: m.schein * 62 + '%', offset: 0.34, easing: 'ease-out' }, { width: m.schein * 58 + '%', offset: 0.5 }, { width: Math.min(100, m.schein * 108) + '%', offset: 0.68, easing: 'ease-in-out' }, { width: m.schein * 84 + '%', offset: 0.82 }, { width: m.schein * 100 + '%', offset: 1 }], { duration: Z, fill: 'forwards' }); clearTimeout(wegUhr); wegUhr = setTimeout(blickWeg, Z + 900);
}
function blickWeg() { blick.classList.remove('da'); hand.style.visibility = ''; }
function stempeln(gut, gross, klein) { stempel.className = 'stempel ' + (gut ? 'gut' : 'schlecht'); stempel.replaceChildren(gross, E('small', '', klein)); void stempel.offsetWidth; stempel.classList.add('da'); clearTimeout(stempelUhr); stempelUhr = setTimeout(() => stempel.classList.remove('da'), 1900); }

// ---------- Was es mit ihm macht ----------
const ROSA = new Color(0xff7aa8), GRUEN = new Color(0x9fc23a), BLASE = new Color(0xdff4ff), Z = (a, b) => a + Math.random() * (b - a), wirkt = (g) => g.wirkt && spielzeit >= g.wirktAb;
let zeit = 0;
const HALTUNG = {
  huepft: () => ({ y: Math.abs(Math.sin(zeit * 5)) * 0.55, freut: true }), tanzt: () => ({ tanzt: true, y: Math.abs(Math.sin(zeit * 9)) * 0.07 }), schwebt: (a) => ({ y: Math.min(1.35, a * 0.3) + Math.sin(zeit * 1.7) * 0.08, panik: true }), blubbert: () => ({ y: 0.05 + Math.sin(zeit * 3) * 0.05 }), klingelt: (a) => (a % 4 < 1.4 ? { zittert: true, panik: true } : null), blitzt: () => ({ zittert: true, panik: true }), speit: () => ({ panik: true }), liebt: () => ({ freut: true }), rollt: () => ({ fliegt: true, dreh: zeit * 5, y: 0.06 }), summt: () => ({ panik: true }), quakt: () => ({ freut: Math.sin(zeit * 2.4) > 0 }),
};
function wirken(welt, id, f, g, dt, ton) {
  const T = welt.teilchen, a = spielzeit - g.wirktAb, x = f.position.x, y = f.position.y + (f.alles?.position.y || 0), zz = f.position.z, w = f.w || 0, kopf = y + 1.15 * (f.d?.gross ?? 1), vor = [Math.sin(w), Math.cos(w)], takt = (n) => Math.floor(a / n) !== Math.floor((a - dt) / n), laut = (k, l = 0.6) => { if (f.visible) ton.klang(k, l, g.raum); };
  if (!f.visible) return;
  switch (g.wirkt) {
    case 'quillt': { const s = 1 + 0.85 * Math.min(1, a / 5) + 0.02 * Math.sin(zeit * 8); f.scale.set(s, 1 + (s - 1) * 0.55, s); if (T.rate('qu' + id, 7, dt)) T.spritzer(x + Z(-0.3, 0.3), y + Z(0.4, 0.9), zz + Z(-0.3, 0.3), 0xbfe6ee, 2, 0.5, 0); if (takt(2)) laut('blubb', 1); break; }
    case 'leuchtet': T.flammen('l' + id, x, kopf + 0.34, zz, 0.55, dt, 0.03); break;
    case 'huepft': if (takt(Math.PI / 5)) laut('boing', 0.7); break;
    case 'blubbert': for (let i = T.rate('bl' + id, 9, dt); i > 0; i--) T.dampf.dazu({ x: x + vor[0] * 0.25, y: kopf, z: zz + vor[1] * 0.25, vx: vor[0] * Z(0.1, 0.4) + Z(-0.15, 0.15), vy: Z(0.2, 0.5), vz: vor[1] * Z(0.1, 0.4) + Z(-0.15, 0.15), r: Z(0.02, 0.06), waechst: 0.4, ab: 0.9, zeit: Z(1, 2.2), f: BLASE }); if (takt(0.7)) laut('blubb', 0.8); break;
    case 'tanzt': if (takt(0.35)) laut('klopf', 0.7); break;
    case 'klingelt': if (takt(4)) laut('wecker', 0.8); break;
    case 'liebt': for (let i = T.rate('li' + id, 5, dt); i > 0; i--) T.hell.dazu({ x: x + Z(-0.25, 0.25), y: kopf + 0.2, z: zz + Z(-0.2, 0.2), vx: Z(-0.1, 0.1), vy: Z(0.3, 0.6), vz: 0, r: Z(0.025, 0.05), zeit: Z(0.9, 1.6), f: ROSA }); break;
    case 'speit': if (a % 2.4 < 1.3) { for (let i = T.rate('sp' + id, 60, dt); i > 0; i--) T.hell.dazu({ x: x + vor[0] * 0.28, y: kopf - 0.02, z: zz + vor[1] * 0.28, vx: vor[0] * Z(1.4, 2.8) + Z(-0.3, 0.3), vy: Z(-0.1, 0.5), vz: vor[1] * Z(1.4, 2.8) + Z(-0.3, 0.3), brems: 2, r: Z(0.04, 0.1), waechst: 1, zeit: Z(0.3, 0.6), ab: 0.2, f: Math.random() < 0.5 ? FARBE.GELB : FARBE.ORANGE, f2: FARBE.ROT }); } if (takt(2.4)) laut('feuer', 0.7); break;
    case 'stinkt': for (let i = T.rate('st' + id, 6, dt); i > 0; i--) T.dampf.dazu({ x: x + Z(-0.3, 0.3), y: y + Z(0.2, 1), z: zz + Z(-0.3, 0.3), vx: Z(-0.1, 0.1), vy: Z(0.15, 0.35), vz: 0, r: Z(0.05, 0.1), waechst: 1.4, zeit: Z(1, 1.8), f: GRUEN }); break;
    case 'blitzt': for (let i = T.rate('bz' + id, 12, dt); i > 0; i--) T.hell.dazu({ x: x + Z(-0.35, 0.35), y: y + Z(0.3, 1.5), z: zz + Z(-0.3, 0.3), vx: Z(-2, 2), vy: Z(-1, 2), vz: Z(-1, 1), r: Z(0.01, 0.025), zeit: Z(0.08, 0.2), f: FARBE.GELB }); if (takt(0.9)) laut('schnapp', 0.5); break;
    case 'summt': for (let i = 0; i < 4; i++) { const q = zeit * (5 + i) + i * 1.7; T.hell.dazu({ x: x + Math.cos(q) * 0.36, y: kopf + 0.12 + Math.sin(q * 1.7) * 0.16, z: zz + Math.sin(q) * 0.36, vx: 0, vy: 0, vz: 0, r: 0.016, zeit: 0.07, f: i % 2 ? FARBE.SCHWARZ : FARBE.GELB }); } break;
    case 'steif': if (T.rate('sf' + id, 3, dt)) T.puff(x, y + 1, zz, 1, FARBE.HELL, 0.4); break;
    case 'rollt': if (takt(1.2)) laut('klopf', 0.9); break;
  }
}

export const SCHWAMM = {
  einrichten(welt, k) { anzeigen(); kasten.hidden = false; this.deckel = {}; for (const s of ['wurst', 'buerli', 'kartoffel', 'zwiebel']) { const q = STATIONEN[s], o = bauen((b) => { b.mit(stoff(0xb58a54)).kasten(-0.36, 0, -0.27, 0.36, 0.02, 0.27, 0.004); b.mit(stoff(0x8a6236)).kasten(-0.36, 0.02, -0.03, 0.36, 0.026, 0.03, 0.002); }); o.position.set(q.x, q.h + 0.17, q.z); o.visible = false; k.add(o); this.deckel[s] = o; } },
  weg() { if (kasten) kasten.hidden = true; },
  haltung(g) { return wirkt(g) ? HALTUNG[g.wirkt]?.(spielzeit - g.wirktAb) : null; },
  schritt(welt, dt, z, t, stand, ich) {
    zeit = t; spielzeit = z.t; kasten.hidden = z.phase !== 'abend'; for (const s in this.deckel) this.deckel[s].visible = !(z.echt?.[s] > 0); if (z.phase !== 'abend') return;
    for (const [id, f] of welt.gaeste) { const g = z.gaeste[id]; if (g && wirkt(g)) wirken(welt, id, f, g, dt, welt.draht.ton); }
    if ((uhr -= dt) > 0 || !ich) return; uhr = 0.25; const s = z.sp[ich.id], h = s?.hand, G = welt.mini && z.gef[welt.mini.z], teile = welt.mini?.teile?.length ? welt.mini.teile : null, l = [];
    const auf = G?.teller ? { ...G.teller, teile: teile || G.teller.teile, sauce: welt.mini.sauce?.length ? welt.mini.sauce : G.teller.sauce, gruen: welt.mini.gruen?.length ? welt.mini.gruen : G.teller.gruen } : h?.art === 'teller' && !h.dreckig ? h : null, stuecke = auf ? auf.teile : teile || (h?.art === 'stuecke' ? h.teile : []);
    // gerechnet wird nur, wenn sich etwas geändert hat: Der Blick auf den Teller schickt neunhundert Strahlen
    const lage = stuecke.map((t) => [t.i, t.s.length, ...t.b.map((x) => Math.round(x * 5)), ...(auf ? t.p.map((x) => Math.round(x * 50)) : [])].join()).join('|') + '#' + (auf ? `${auf.sauce.length},${auf.gruen.length}` : '-') + '#' + Object.values(z.gaeste).filter((g) => ['wartet', 'kommt', 'ansteht'].includes(g.zustand)).map((g) => g.id + g.zustand).join() + z.verdacht; if (lage === handLage) return; handLage = lage;
    if (auf?.teile.length) teller(auf, z, l, G?.gast); else if (stuecke.length) for (const x of gleichtWem(stuecke, z).slice(0, 2)) l.push([`sieht aus wie ${x.wort}`, prozent(x.wert), '']);
    const neu = JSON.stringify(l); if (neu === handStand) return; handStand = neu; hand.replaceChildren(...l.map(([a, b, c]) => { const e = E('div'); e.append(E('small', '', a), E('b', '', b), ...(c ? [E('small', '', c)] : [])); return e; }));
  },
  ereignis(welt, m) {
    const ton = welt.draht.ton; if (m.e === 'schein') { hinschauen(m); ton.klang('trommel', 0.5); if (m.stutzt) { clearTimeout(wegUhr); wegUhr = setTimeout(blickWeg, m.zeit * 1000); } }      // stutzt er, geht gleich das Fenster mit den Ausreden auf
    if (m.e === 'geschluckt') { if (m.was.length) stempeln(true, 'Geschluckt!', `${m.name} isst ${m.was.map((x) => KRAM[x].wen).join(' und ')}. Frechheit ×${m.mal}: ${m.geld} Fr.`); else stempeln(true, 'Echt!', `${m.geld} Fr. Aber lustig war das nicht.`); ton.klang('sternplus', 0.9); }
    if (m.e === 'erwischt') { stempeln(false, 'Erwischt!', m.was ? `${m.name}: «Das ist ${KRAM[m.was].ein}!» Jetzt schauen alle genauer hin.` : `${m.name}: «Und wo ist das Essen?»`); ton.klang('buh', 1); }
  },
  schilder(welt, l, stand, kopfOrt) { const z = stand.z; for (const [id, f] of welt.gaeste) { const g = z.gaeste[id]; if (!g?.auge || !f.visible || !['kommt', 'ansteht', 'wartet', 'schaut'].includes(g.zustand)) continue; const p = kopfOrt(f, 1.7); if (p) l.push({ id: 'bl' + id, p: { x: p.x - 42, y: p.y + 3 }, klasse: 'zeichen ruhig', text: BLICK[g.auge].zeichen }); } },
};
function teller(t, z, l, gast) {
  const wer = Object.values(z.gaeste).filter((g) => g.zustand === 'wartet').map((g) => ({ g, s: schein(t, g.gericht) })).sort((a, b) => (b.g.id === gast) - (a.g.id === gast) || b.s.gesamt - a.s.gesamt)[0]; if (!wer) return;
  for (const x of wer.s.teile) l.push([x.wort, x.da ? prozent(x.wert) : 'fehlt', '']); l.push([`für ${wer.g.name}`, prozent(wer.s.gesamt), `${BLICK[wer.g.auge || 'normal'].zeichen} glaubt es ab ${prozent(braucht(wer.g, z))}`]);
}
